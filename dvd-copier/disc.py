"""Disc reading, image handling and burning for Disc-O-Matic.

This module has no window code, so it can be tested on its own.

It copies unprotected discs (home-recorded DVDs, camcorder discs, data discs).
It does not decrypt or bypass copy protection: a protected disc fails to read
and the copy stops with a message saying so.
"""

import hashlib
import os
import platform
import shutil
import string
import subprocess
import time

SECTOR = 2048                 # bytes in one DVD/CD data sector
CHUNK_SECTORS = 512           # read 1 MiB at a time
MAX_BAD_SECTORS = 1024        # past this, give up (2 MB unreadable)

SYSTEM = platform.system()    # "Windows", "Darwin" (Mac) or "Linux"


class CopyError(Exception):
    """A problem worth showing to the person in plain words."""


# --------------------------------------------------------------------------
# Finding drives
# --------------------------------------------------------------------------

def list_drives():
    """Return a list of (label, device_path) for the computer's disc drives."""
    if SYSTEM == "Windows":
        return _windows_drives()
    if SYSTEM == "Darwin":
        return _mac_drives()
    return _linux_drives()


def _windows_drives():
    import winhelp          # Windows-only helper: finds lettered and letter-less drives
    return winhelp.list_drives()


def _mac_drives():
    try:
        out = subprocess.run(["drutil", "status"], capture_output=True, text=True, timeout=15).stdout
    except (OSError, subprocess.TimeoutExpired):
        return []
    drives = []
    for line in out.splitlines():
        if "Name:" in line and "/dev/" in line:
            dev = line.split("Name:")[1].strip().split()[0]
            drives.append((f"Disc drive ({dev})", dev.replace("/dev/disk", "/dev/rdisk")))
    if not drives and "Type:" in out:
        drives.append(("Disc drive (no disc)", ""))
    return drives


def _linux_drives():
    drives = []
    for i in range(8):
        dev = f"/dev/sr{i}"
        if os.path.exists(dev):
            drives.append((f"Disc drive {dev}", dev))
    return drives


def windows_letter(device):
    """'\\\\.\\D:' -> 'D:'"""
    return device.rstrip("\\")[-2:] if device else ""


# --------------------------------------------------------------------------
# Reading a disc into an image file (.iso)
# --------------------------------------------------------------------------

def _open_raw(device):
    flags = os.O_RDONLY | getattr(os, "O_BINARY", 0)
    try:
        return os.open(device, flags)
    except PermissionError:
        raise CopyError(
            "The computer would not let Disc-O-Matic read the drive.\n"
            "On a Mac, open Disk Utility and eject other programs' hold on the "
            "disc, or run Disc-O-Matic from Terminal with sudo.\n"
            "On Linux, add yourself to the 'cdrom' group.")
    except OSError as e:
        raise CopyError(f"Could not open the drive ({e}). Is a disc in it?")


def _read_at(fd, sector, count):
    os.lseek(fd, sector * SECTOR, os.SEEK_SET)
    return os.read(fd, count * SECTOR)


def wait_for_disc(device, cancelled=None, timeout=45, need_data=True):
    """Wait for a just-inserted disc to spin up (drives need a few seconds).

    With need_data, waits until the first sectors can be read; otherwise
    (a blank disc for burning) only waits a moment for the drive to settle.
    Returns True when ready, False on timeout or cancel.
    """
    cancelled = cancelled or (lambda: False)
    if not need_data:
        for _ in range(6):
            if cancelled():
                return False
            time.sleep(0.5)
        return True
    end = time.time() + timeout
    while time.time() < end:
        if cancelled():
            return False
        try:
            fd = os.open(device, os.O_RDONLY | getattr(os, "O_BINARY", 0))
            try:
                if len(_read_at(fd, 16, 1)) == SECTOR:
                    return True
            finally:
                os.close(fd)
        except OSError:
            pass
        time.sleep(1.5)
    return False


def disc_size_sectors(fd):
    """Size of the disc's data in sectors, from its volume descriptor.

    DVD-Video and data discs carry an ISO 9660 / UDF bridge whose Primary
    Volume Descriptor (sector 16) holds the total sector count. Returns
    None if it cannot be found; the copy then reads until the disc ends.
    """
    try:
        pvd = _read_at(fd, 16, 1)
    except OSError:
        return None
    if len(pvd) >= 88 and pvd[1:6] == b"CD001":
        size = int.from_bytes(pvd[80:84], "little")
        if size > 16:
            return size
    return None


SMALL_SECTORS = 32            # 64 KB: some drives refuse big reads, so fall back to this


def read_disc(device, out_path, progress=None, cancelled=None, log=None):
    """Copy every sector of the disc in `device` into the file `out_path`.

    progress(done_bytes, total_bytes_or_None, message) is called often (at
    least every 64 KB, and every few sectors on a scratched patch), so the
    window never looks frozen. cancelled() returning True stops the copy.
    Unreadable sectors are retried, then filled with zeros; if too many fail
    the copy stops (usually a copy-protected or badly damaged disc).
    Returns a dict with sectors, bad_sectors and sha256.
    """
    progress = progress or (lambda *a: None)
    cancelled = cancelled or (lambda: False)
    log = log or (lambda line: None)

    progress(0, None, "Opening the disc…")
    fd = _open_raw(device)
    total = disc_size_sectors(fd)
    total_bytes = total * SECTOR if total else None
    if total:
        log(f"Disc holds {total_bytes / 1_073_741_824:.2f} GB.")
    else:
        log("Couldn't tell how big the disc is; reading until it ends.")
    sha = hashlib.sha256()
    state = {"bad": 0, "sector": 0}
    chunk = CHUNK_SECTORS
    big_failures = 0
    tmp_path = out_path + ".part"

    def report(note=""):
        msg = "Reading the disc…"
        if state["bad"]:
            msg += f"  ({state['bad']} scratched spots filled in)"
        if note:
            msg += "  " + note
        progress(state["sector"] * SECTOR, total_bytes, msg)

    def check_bad():
        if state["bad"] > MAX_BAD_SECTORS:
            raise CopyError(
                "Too much of this disc could not be read.\n\n"
                "This usually means the disc is copy-protected (most "
                "store-bought movies are), or it is badly scratched. "
                "Disc-O-Matic only copies unprotected discs, such as "
                "home-recorded DVDs.")

    def keep(data):
        out.write(data)
        sha.update(data)
        state["sector"] += len(data) // SECTOR

    try:
        with open(tmp_path, "wb") as out:
            while total is None or state["sector"] < total:
                if cancelled():
                    raise CopyError("Copy cancelled.")
                sector = state["sector"]
                count = chunk if total is None else min(chunk, total - sector)
                try:
                    data = _read_at(fd, sector, count)
                except OSError:
                    data = None
                if data == b"" and total is None:
                    break                                   # end of disc
                if data is not None and (len(data) == count * SECTOR or (total is None and data)):
                    keep(data)
                    big_failures = 0
                    report()
                    continue

                # The big read failed. Try the same stretch in small pieces.
                if chunk > SMALL_SECTORS:
                    big_failures += 1
                    if big_failures >= 3:
                        chunk = SMALL_SECTORS
                        log("This drive works better with small reads; switching to them.")
                ended = False
                for piece_start in range(sector, sector + count, SMALL_SECTORS):
                    if cancelled():
                        raise CopyError("Copy cancelled.")
                    n = min(SMALL_SECTORS, sector + count - piece_start)
                    try:
                        piece = _read_at(fd, piece_start, n)
                    except OSError:
                        piece = None
                    if piece is not None and len(piece) == n * SECTOR:
                        keep(piece)
                        report()
                        continue
                    if total is None and piece == b"":
                        ended = True
                        break
                    # A scratched patch: one sector at a time, with retries.
                    data, newly_bad, ended = _read_slowly(
                        fd, piece_start, n, total is None, state, report, cancelled)
                    keep(data)
                    state["bad"] += newly_bad
                    check_bad()
                    report("(reading a hard-to-read spot)")
                    if ended:
                        break
                if ended:
                    break
    except BaseException:
        os.close(fd)
        try:
            os.remove(tmp_path)
        except OSError:
            pass
        raise
    os.close(fd)

    if state["sector"] == 0:
        os.remove(tmp_path)
        raise CopyError("Nothing could be read from the disc. Is it blank, or still spinning up?")
    os.replace(tmp_path, out_path)
    return {"sectors": state["sector"], "bad_sectors": state["bad"], "sha256": sha.hexdigest()}


def _read_slowly(fd, sector, count, until_end, state=None, report=None, cancelled=None):
    """Read sector by sector with retries. Returns (data, bad_count, reached_end)."""
    parts, bad, in_a_row = [], 0, 0
    for i, s in enumerate(range(sector, sector + count)):
        if cancelled and cancelled():
            raise CopyError("Copy cancelled.")
        got = None
        # After a long run of failures, stop retrying: the rest of this
        # stretch is very likely unreadable too (or protected).
        for attempt in range(1 if in_a_row >= 16 else 3):
            try:
                got = _read_at(fd, s, 1)
                if until_end and got == b"":
                    return b"".join(parts), bad, True
                if len(got) == SECTOR:
                    break
            except OSError:
                time.sleep(0.02 * (attempt + 1))
            got = None
        if got is None:
            bad += 1
            in_a_row += 1
            got = b"\0" * SECTOR
        else:
            in_a_row = 0
        parts.append(got)
        if report and i % 4 == 3:
            report(f"(reading a hard-to-read spot, {bad} unreadable so far)")
    return b"".join(parts), bad, False


def file_sha256(path, progress=None):
    sha = hashlib.sha256()
    total = os.path.getsize(path)
    done = 0
    with open(path, "rb") as f:
        while True:
            block = f.read(CHUNK_SECTORS * SECTOR)
            if not block:
                break
            sha.update(block)
            done += len(block)
            if progress:
                progress(done, total, "Checking image…")
    return sha.hexdigest()


def verify_disc(device, image_path, progress=None, cancelled=None):
    """Read the burned disc back and compare it to the image. Returns True if identical."""
    progress = progress or (lambda *a: None)
    cancelled = cancelled or (lambda: False)
    size = os.path.getsize(image_path)
    fd = _open_raw(device)
    done = 0
    try:
        with open(image_path, "rb") as img:
            while done < size:
                if cancelled():
                    raise CopyError("Check cancelled.")
                want = min(CHUNK_SECTORS * SECTOR, size - done)
                a = img.read(want)
                try:
                    b = _read_at(fd, done // SECTOR, want // SECTOR)
                except OSError:
                    return False
                if a != b:
                    return False
                done += want
                progress(done, size, "Checking the new disc against the original…")
    finally:
        os.close(fd)
    return True


# --------------------------------------------------------------------------
# Burning
# --------------------------------------------------------------------------

def burn_image(device, image_path, log=None, progress=None):
    """Burn `image_path` onto the blank disc in `device`.

    Windows: Disc-O-Matic's own burner (scsiburn.py), with Windows Disc Image
             Burner (isoburn.exe) as a back-up.
      Mac:     hdiutil burn
      Linux:   growisofs (package 'growisofs' / 'dvd+rw-tools')
    Raises CopyError on failure.
    """
    log = log or (lambda line: None)
    image_path = os.path.abspath(image_path)

    if SYSTEM == "Windows":
        log = _burn_log(log, image_path)
        writers_ok = False
        try:
            import winhelp
            writers_ok, why, details = winhelp.burner_check()
            log(details.replace("\n", " | "))
        except Exception as e:
            log(f"Burner check couldn't run: {e!r}")
        # Disc-O-Matic talks to the drive itself first. Windows' own burner (isoburn) is only a
        # back-up, because on some computers it can't see a drive that burns perfectly well.
        log("Disc-O-Matic is burning the disc itself, straight to the drive.")
        import scsiburn
        try:
            scsiburn.burn_windows(device, image_path, progress=progress, log=log)
        except scsiburn.BurnError as e:
            log(f"Direct burning stopped: {e}")
            can_fall_back = writers_ok and ("Couldn't open the DVD drive" in str(e)
                                            or "wouldn't pass the command" in str(e))
            if not can_fall_back:
                raise CopyError(str(e) + "\n\n(The copy file is saved in Documents\\Disc-O-Matic, "
                                "so nothing is lost. A report is in Documents\\Disc-O-Matic\\burn-log.txt.)")
            _isoburn(device, image_path, log)
            return
        # Check the new disc matches, since this didn't go through Windows' burner.
        log("Checking the new disc against the copy file…")
        if progress:
            progress(0, None, "Checking the new disc…")
        ready = wait_for_disc(device, timeout=30)
        if not ready:                       # some drives only notice the new disc after a reload
            eject(device)
            time.sleep(3)
            _close_tray(device)
            ready = wait_for_disc(device, timeout=90)
        if not ready:
            log("Couldn't re-read the new disc to check it; it may still be fine.")
            return
        if not verify_disc(device, image_path, progress):
            raise CopyError("The disc was burned, but reading it back didn't match the copy file. "
                            "Try another blank disc (a good brand of DVD-R or DVD+R).")
        log("The new disc matches the original perfectly.")
        return

    if SYSTEM == "Darwin":
        cmd = ["hdiutil", "burn", "-noverifyburn", "-noeject", image_path]
        if device:
            cmd[2:2] = ["-device", device.replace("/dev/rdisk", "/dev/disk")]
        _run_streaming(cmd, log)
        return

    tool = shutil.which("growisofs")
    if not tool:
        raise CopyError("growisofs is not installed. Install it with:\n"
                        "  sudo apt install growisofs     (Ubuntu/Debian)\n"
                        "  sudo dnf install dvd+rw-tools  (Fedora)")
    _run_streaming([tool, "-dvd-compat", "-Z", f"{device}={image_path}"], log)



def _burn_log(log, image_path):
    """Also write every burning message to Documents\\Disc-O-Matic\\burn-log.txt, so problems can be
    looked at afterwards."""
    path = os.path.join(os.path.expanduser("~"), "Documents", "Disc-O-Matic", "burn-log.txt")
    try:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(f"Burning {image_path}  ({time.strftime('%Y-%m-%d %H:%M:%S')})\n")
    except OSError:
        return log

    def both(line):
        log(line)
        try:
            with open(path, "a", encoding="utf-8") as f:
                f.write(f"{time.strftime('%H:%M:%S')}  {line}\n")
        except OSError:
            pass
    return both


def _isoburn(device, image_path, log):
    exe = os.path.join(os.environ.get("SystemRoot", r"C:\Windows"), "System32", "isoburn.exe")
    if not os.path.exists(exe):
        raise CopyError("Windows Disc Image Burner (isoburn.exe) was not found on this computer.")
    log("Opening Windows Disc Image Burner. Tick 'Verify disc after burning' if you like, then click Burn.")
    # /Q starts with the chosen drive selected; it waits until the window closes.
    result = subprocess.run([exe, "/Q", windows_letter(device), image_path])
    if result.returncode not in (0, None):
        raise CopyError(f"The burner closed with an error (code {result.returncode}).")

def _run_streaming(cmd, log):
    log("Running: " + " ".join(cmd))
    try:
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                text=True, bufsize=1)
    except OSError as e:
        raise CopyError(f"Could not start the burner: {e}")
    for line in proc.stdout:
        line = line.strip()
        if line:
            log(line)
    if proc.wait() != 0:
        raise CopyError("Burning failed. Check that a blank, writable DVD is in the drive "
                        "and that the image fits on it (single-layer DVDs hold 4.7 GB).")


def _close_tray(device):
    """Pull the tray back in (Windows), so the new disc can be read back."""
    try:
        if SYSTEM == "Windows":
            import ctypes
            letter = windows_letter(device)
            w = ctypes.windll.winmm
            w.mciSendStringW(f"open {letter} type cdaudio alias dvdcopier_tray", None, 0, None)
            w.mciSendStringW("set dvdcopier_tray door closed", None, 0, None)
            w.mciSendStringW("close dvdcopier_tray", None, 0, None)
    except Exception:
        pass


def eject(device):
    try:
        if SYSTEM == "Windows":
            import ctypes
            letter = windows_letter(device)
            ctypes.windll.winmm.mciSendStringW(
                f"open {letter} type cdaudio alias dvdcopier_drive", None, 0, None)
            ctypes.windll.winmm.mciSendStringW("set dvdcopier_drive door open", None, 0, None)
            ctypes.windll.winmm.mciSendStringW("close dvdcopier_drive", None, 0, None)
        elif SYSTEM == "Darwin":
            subprocess.run(["drutil", "eject"], timeout=30)
        else:
            subprocess.run(["eject", device], timeout=30)
    except Exception:
        pass


SINGLE_LAYER = 4_700_372_992
DUAL_LAYER = 8_543_666_176


def disc_needed(image_bytes):
    if image_bytes <= SINGLE_LAYER:
        return "a blank single-layer DVD (DVD-R / DVD+R, 4.7 GB)"
    if image_bytes <= DUAL_LAYER:
        return "a blank DUAL-LAYER DVD (DVD+R DL / DVD-R DL, 8.5 GB)"
    return None
