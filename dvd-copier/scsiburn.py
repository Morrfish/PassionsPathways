"""Burns a disc image straight to a DVD burner, without Windows' own burning
support (IMAPI). Used when Windows' burner can't see a drive that can burn.

It talks to the drive with the standard MMC commands every DVD burner
understands (the same ones free tools like growisofs and cdrecord send):

  check the blank disc  ->  set up the recording  ->  write the data in
  64 KB pieces  ->  flush the drive's buffer  ->  close the disc so it plays
  in DVD players.

Supported blanks: DVD-R, DVD+R and their dual-layer versions (write-once
discs, which are also what DVD players read best).

The drive is reached through a "transport" object with one method,
command(cdb, data_in_length=0, data_out=None, timeout=60). WindowsTransport
does that with SCSI pass-through; tests use a pretend drive.
"""

import struct
import sys
import time

SECTOR = 2048
WRITE_SECTORS = 32                 # 64 KB per WRITE command
ECC_BLOCK = 16                     # DVDs are written in 16-sector blocks

PROFILES = {
    0x08: "CD-ROM", 0x09: "CD-R", 0x0A: "CD-RW", 0x10: "DVD-ROM", 0x11: "DVD-R",
    0x12: "DVD-RAM", 0x13: "DVD-RW", 0x14: "DVD-RW", 0x15: "DVD-R dual-layer",
    0x16: "DVD-R dual-layer", 0x1A: "DVD+RW", 0x1B: "DVD+R", 0x2B: "DVD+R dual-layer",
    0x40: "Blu-ray", 0x41: "BD-R", 0x43: "BD-RE",
}
DASH_R = (0x11, 0x15, 0x16)
PLUS_R = (0x1B, 0x2B)


class BurnError(Exception):
    """A problem to show the person, in plain words."""


class SenseError(Exception):
    def __init__(self, key, asc, ascq, op):
        self.key, self.asc, self.ascq, self.op = key, asc, ascq, op
        super().__init__(f"drive said {key:X}/{asc:02X}/{ascq:02X} to command {op:02X}")

    @property
    def busy(self):
        """'Not ready, operation in progress' / 'long write in progress'."""
        return self.key == 2 and self.asc == 0x04 and self.ascq in (0x01, 0x04, 0x07, 0x08)

    @property
    def no_disc(self):
        return self.key == 2 and self.asc == 0x3A


# ---------------------------------------------------------------------------
# The burner
# ---------------------------------------------------------------------------

class Burner:
    def __init__(self, transport, progress=None, log=None, sleep=time.sleep):
        self.t = transport
        self.progress = progress or (lambda done, total, msg: None)
        self.log = log or (lambda line: None)
        self.sleep = sleep

    # -- small helpers --
    def cmd(self, cdb, data_in=0, data_out=None, timeout=60, retries=3):
        """Send one command; retry through 'unit attention' and short busy spells."""
        for attempt in range(retries + 1):
            try:
                return self.t.command(bytes(cdb), data_in, data_out, timeout)
            except SenseError as e:
                if attempt < retries and (e.key == 6 or e.busy):
                    self.sleep(0.5 if e.key == 6 else 0.2)
                    continue
                raise

    def wait_ready(self, seconds=120, what="the drive"):
        end = time.time() + seconds
        while True:
            try:
                self.t.command(bytes(6), 0, None, 30)          # TEST UNIT READY
                return
            except SenseError as e:
                if e.no_disc:
                    raise BurnError("There's no disc in the drive. Put in a blank DVD-R or DVD+R and try again.")
                if time.time() > end:
                    raise BurnError(f"Waited too long for {what} to be ready.")
                self.sleep(1.0)

    def wait_finished(self, seconds, label):
        """After a command sent with 'don't wait' (IMMED), poll until the drive is done."""
        end = time.time() + seconds
        start = time.time()
        while True:
            try:
                self.t.command(bytes(6), 0, None, 30)
                return
            except SenseError as e:
                if not (e.busy or e.key == 6):
                    raise
                if time.time() > end:
                    raise BurnError(f"The drive took too long {label}.")
                self.progress(1, 1, f"{label.capitalize()}… ({int(time.time() - start)} s)")
                self.sleep(2.0)

    def profile(self):
        data = self.cmd([0x46, 0x00, 0, 0, 0, 0, 0, 0x00, 0x08, 0], data_in=8)   # GET CONFIGURATION
        return struct.unpack(">H", data[6:8])[0]

    def disc_info(self):
        data = self.cmd([0x51, 0, 0, 0, 0, 0, 0, 0x00, 34, 0], data_in=34)       # READ DISC INFORMATION
        return {"status": data[2] & 0x03, "erasable": bool(data[2] & 0x10)}

    def track_info(self, track=1):
        cdb = [0x52, 0x01, 0, 0, (track >> 8) & 0xFF, track & 0xFF, 0, 0x00, 48, 0]
        data = self.cmd(cdb, data_in=48)                                          # READ TRACK INFORMATION
        start, nwa, free = struct.unpack(">III", data[8:20])
        return {"start": start, "nwa": nwa, "nwa_valid": bool(data[7] & 0x01), "free": free}

    # -- recording set-up --
    def setup_dash_r(self, sectors):
        """DVD-R: 'disc at once' recording of exactly the reserved size."""
        page = self.cmd([0x5A, 0x00, 0x05, 0, 0, 0, 0, 0x00, 0xFF, 0], data_in=0xFF)   # MODE SENSE(10)
        header_len = 8 + struct.unpack(">H", page[6:8])[0]
        p = bytearray(page[header_len:header_len + 2 + page[header_len + 1]])
        if not p or (p[0] & 0x3F) != 0x05:
            raise BurnError("The drive didn't report its recording settings.")
        p[0] &= 0x3F
        p[2] = (p[2] & 0x80) | 0x40 | 0x02     # buffer-underrun protection on, test write off, DAO
        p[3] = 0x05                            # one session, not multi-session; data track
        p[4] = 0x08                            # data block type: mode 1 (2048-byte sectors)
        p[8] = 0x00                            # session format
        data = bytes(8) + bytes(p)
        self.cmd([0x55, 0x10, 0, 0, 0, 0, 0, (len(data) >> 8) & 0xFF, len(data) & 0xFF, 0],
                 data_out=data)                                                   # MODE SELECT(10)
        self.cmd([0x53, 0, 0, 0, 0] + list(struct.pack(">I", sectors)) + [0])     # RESERVE TRACK

    # -- the whole job --
    def burn(self, image, image_sectors):
        """image: a file object positioned at the start. Returns sectors written."""
        self.progress(0, None, "Checking the blank disc…")
        self.wait_ready(90, "the disc")
        prof = self.profile()
        kind = PROFILES.get(prof, f"unknown disc type ({prof:#x})")
        self.log(f"Disc in the drive: {kind}")
        if prof in (0x10, 0x08):
            raise BurnError("The disc in the drive isn't a blank – it's an already-made DVD or CD. "
                            "Take it out and put in a blank DVD-R or DVD+R.")
        if prof not in DASH_R + PLUS_R:
            raise BurnError(f"The disc in the drive is a {kind}. Disc-O-Matic burns DVD-R and DVD+R blanks "
                            "(they also play best in DVD players). Please use one of those.")
        info = self.disc_info()
        if info["status"] != 0:
            raise BurnError("This disc isn't blank – something has already been recorded on it. "
                            "DVD-R and DVD+R discs can only be recorded once. Please use a new blank disc.")
        sectors = -(-image_sectors // ECC_BLOCK) * ECC_BLOCK          # round up to whole 16-sector blocks
        track = self.track_info(1)
        if track["free"] and sectors > track["free"]:
            need = "dual-layer" if prof not in (0x15, 0x16, 0x2B) else "bigger"
            raise BurnError(f"The copy is too big for this blank disc ({sectors * SECTOR / 1e9:.2f} GB, "
                            f"the disc holds {track['free'] * SECTOR / 1e9:.2f} GB). Use a {need} DVD.")
        start = track["nwa"] if track["nwa_valid"] else 0

        if prof in DASH_R:
            self.log("Setting up a DVD-R recording (disc at once).")
            self.setup_dash_r(sectors)
            track = self.track_info(1)
            start = track["nwa"] if track["nwa_valid"] else start

        # Write
        self.log(f"Writing {sectors} sectors starting at {start}.")
        done = 0
        began = time.time()
        while done < sectors:
            n = min(WRITE_SECTORS, sectors - done)
            data = image.read(n * SECTOR)
            if len(data) < n * SECTOR:
                data += bytes(n * SECTOR - len(data))                 # zero padding at the very end
            lba = start + done
            cdb = [0x2A, 0] + list(struct.pack(">I", lba)) + [0, (n >> 8) & 0xFF, n & 0xFF, 0]
            tries = 0
            while True:
                try:
                    self.t.command(bytes(cdb), 0, data, 60)            # WRITE(10)
                    break
                except SenseError as e:
                    tries += 1
                    if (e.busy or e.key == 6) and tries < 600:
                        self.sleep(0.05)
                        continue
                    if e.key == 3:
                        raise BurnError("The drive couldn't record on this disc (it may be faulty or "
                                        "low quality). Try another blank disc, ideally a good brand.")
                    raise BurnError(f"The drive stopped while writing ({e}).")
            done += n
            speed = done * SECTOR / max(time.time() - began, 0.01) / 1_048_576
            self.progress(done * SECTOR, sectors * SECTOR, f"Burning… {speed:.1f} MB/s")

        # Finish
        self.progress(1, 1, "Finishing the disc…")
        self._sync_cache()
        if prof in PLUS_R:
            self._close([0x01], track=1, label="closing the track")
            self._close([0x06, 0x05, 0x02], track=0, label="finishing the disc so it plays in DVD players")
        self.log("Burn finished.")
        return sectors

    def _sync_cache(self):
        try:
            self.cmd([0x35, 0x02, 0, 0, 0, 0, 0, 0, 0, 0])                    # SYNCHRONIZE CACHE, IMMED
            self.wait_finished(1800, "writing the last of the data")
        except SenseError as e:
            if e.key != 5:                                                    # 5 = drive doesn't take IMMED
                raise
            self.cmd([0x35, 0, 0, 0, 0, 0, 0, 0, 0, 0], timeout=1800)

    def _close(self, functions, track, label):
        last = None
        for fn in functions:
            try:
                self.cmd([0x5B, 0x01, fn, 0, (track >> 8) & 0xFF, track & 0xFF, 0, 0, 0, 0])   # CLOSE, IMMED
                self.wait_finished(1800, label)
                return
            except SenseError as e:
                last = e
                if e.key != 5:
                    raise
        raise BurnError(f"The drive wouldn't finish the disc ({last}).")


# ---------------------------------------------------------------------------
# Windows: SCSI pass-through to the drive
# ---------------------------------------------------------------------------

def spt_structs():
    """The Windows SCSI_PASS_THROUGH_DIRECT layout (56 bytes on 64-bit Windows)."""
    import ctypes

    class SPTD(ctypes.Structure):
        _fields_ = [("Length", ctypes.c_ushort), ("ScsiStatus", ctypes.c_ubyte),
                    ("PathId", ctypes.c_ubyte), ("TargetId", ctypes.c_ubyte), ("Lun", ctypes.c_ubyte),
                    ("CdbLength", ctypes.c_ubyte), ("SenseInfoLength", ctypes.c_ubyte),
                    ("DataIn", ctypes.c_ubyte), ("DataTransferLength", ctypes.c_ulong),
                    ("TimeOutValue", ctypes.c_ulong), ("DataBuffer", ctypes.c_void_p),
                    ("SenseInfoOffset", ctypes.c_ulong), ("Cdb", ctypes.c_ubyte * 16)]

    class SPTDWithSense(ctypes.Structure):
        _fields_ = [("sptd", SPTD), ("Filler", ctypes.c_ulong), ("Sense", ctypes.c_ubyte * 32)]
    return SPTD, SPTDWithSense


class WindowsTransport:
    IOCTL_SCSI_PASS_THROUGH_DIRECT = 0x4D014
    FSCTL_LOCK_VOLUME = 0x90018
    FSCTL_UNLOCK_VOLUME = 0x9001C

    def __init__(self, device):
        import ctypes
        from ctypes import wintypes
        self.ct, self.wt = ctypes, wintypes
        k = ctypes.WinDLL("kernel32", use_last_error=True)
        k.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, ctypes.c_void_p,
                                  wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
        k.CreateFileW.restype = wintypes.HANDLE
        k.DeviceIoControl.argtypes = [wintypes.HANDLE, wintypes.DWORD, ctypes.c_void_p, wintypes.DWORD,
                                      ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(wintypes.DWORD),
                                      ctypes.c_void_p]
        k.DeviceIoControl.restype = wintypes.BOOL
        k.VirtualAlloc.argtypes = [ctypes.c_void_p, ctypes.c_size_t, wintypes.DWORD, wintypes.DWORD]
        k.VirtualAlloc.restype = ctypes.c_void_p
        k.VirtualFree.argtypes = [ctypes.c_void_p, ctypes.c_size_t, wintypes.DWORD]
        k.CloseHandle.argtypes = [wintypes.HANDLE]
        self.k = k

        SPTD, SPTDWithSense = spt_structs()
        self.SPTD, self.SPTDWithSense = SPTD, SPTDWithSense
        h = k.CreateFileW(device, 0x80000000 | 0x40000000, 0x1 | 0x2, None, 3, 0, None)
        if h in (None, ctypes.c_void_p(-1).value):
            err = ctypes.get_last_error()
            if err == 5:
                raise PermissionError("access denied")
            raise BurnError(f"Couldn't open the DVD drive (Windows error {err}).")
        self.h = h
        self.buf_size = WRITE_SECTORS * SECTOR
        self.buf = k.VirtualAlloc(None, self.buf_size, 0x3000, 0x04)          # page-aligned buffer
        got = wintypes.DWORD(0)
        self.locked = bool(k.DeviceIoControl(h, self.FSCTL_LOCK_VOLUME, None, 0, None, 0,
                                             ctypes.byref(got), None))

    def command(self, cdb, data_in_length=0, data_out=None, timeout=60):
        ct = self.ct
        s = self.SPTDWithSense()
        s.sptd.Length = ct.sizeof(self.SPTD)
        s.sptd.CdbLength = len(cdb)
        s.sptd.SenseInfoLength = 32
        s.sptd.SenseInfoOffset = self.SPTDWithSense.Sense.offset
        s.sptd.TimeOutValue = timeout
        for i, b in enumerate(cdb):
            s.sptd.Cdb[i] = b
        if data_out is not None:
            ct.memmove(self.buf, data_out, len(data_out))
            s.sptd.DataIn, s.sptd.DataTransferLength = 0, len(data_out)        # data to the drive
        elif data_in_length:
            ct.memset(self.buf, 0, data_in_length)
            s.sptd.DataIn, s.sptd.DataTransferLength = 1, data_in_length       # data from the drive
        else:
            s.sptd.DataIn, s.sptd.DataTransferLength = 2, 0
        s.sptd.DataBuffer = self.buf
        got = self.wt.DWORD(0)
        ok = self.k.DeviceIoControl(self.h, self.IOCTL_SCSI_PASS_THROUGH_DIRECT, ct.byref(s), ct.sizeof(s),
                                    ct.byref(s), ct.sizeof(s), ct.byref(got), None)
        if not ok:
            err = ct.get_last_error()
            if err == 5:
                raise PermissionError("access denied")
            raise BurnError(f"Windows wouldn't pass the command to the drive (error {err}).")
        if s.sptd.ScsiStatus == 2:
            raise SenseError(s.Sense[2] & 0x0F, s.Sense[12], s.Sense[13], cdb[0])
        if data_in_length:
            return ct.string_at(self.buf, data_in_length)
        return b""

    def close(self):
        got = self.wt.DWORD(0)
        if self.locked:
            self.k.DeviceIoControl(self.h, self.FSCTL_UNLOCK_VOLUME, None, 0, None, 0, self.ct.byref(got), None)
        self.k.VirtualFree(self.buf, 0, 0x8000)
        self.k.CloseHandle(self.h)


# ---------------------------------------------------------------------------
# Running as a separate (administrator) helper process
# ---------------------------------------------------------------------------

def helper_main(device, image_path, status_path):
    """`DiscOMatic.exe --burn-helper DEVICE IMAGE STATUSFILE`: burn, reporting to STATUSFILE as JSON lines."""
    import json
    import os

    def say(**msg):
        with open(status_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(msg) + "\n")

    try:
        size = os.path.getsize(image_path)
        transport = WindowsTransport(device)
        try:
            with open(image_path, "rb") as img:
                Burner(transport,
                       progress=lambda d, t, m: say(kind="progress", done=d, total=t, msg=m),
                       log=lambda line: say(kind="log", line=line)).burn(img, -(-size // SECTOR))
        finally:
            transport.close()
        say(kind="done")
        return 0
    except PermissionError:
        say(kind="denied")
        return 5
    except BurnError as e:
        say(kind="error", msg=str(e))
        return 1
    except Exception as e:
        say(kind="error", msg=f"Burning stopped unexpectedly: {e!r}")
        return 1


def burn_windows(device, image_path, progress=None, log=None, cancelled=None):
    """Burn with the helper, asking Windows for administrator permission if needed."""
    import json
    import os
    import subprocess
    import tempfile
    progress = progress or (lambda *a: None)
    log = log or (lambda line: None)
    # A folder every account can write to, in case the administrator is a different user.
    folder = os.environ.get("PUBLIC") or tempfile.gettempdir()
    if os.path.isdir(os.path.join(folder, "Documents")):
        folder = os.path.join(folder, "Documents")
    status = os.path.join(folder, f"discomatic-burn-{os.getpid()}-{int(time.time())}.txt")
    open(status, "w").close()
    if getattr(sys, "frozen", False):
        exe, args = sys.executable, ["--burn-helper", device, image_path, status]
    else:
        exe, args = sys.executable, [os.path.abspath(sys.argv[0]), "--burn-helper", device, image_path, status]

    def run(elevated):
        if not elevated:
            p = subprocess.Popen([exe] + args, creationflags=0x08000000)
            return lambda: p.poll()
        return _run_elevated(exe, args)

    poll = run(elevated=False)
    elevated = False
    seen = 0
    try:
        while True:
            finished = poll()                      # check before reading, so no last words are missed
            with open(status, encoding="utf-8") as f:
                lines = f.read().splitlines()
            switched = False
            for line in lines[seen:]:
                m = json.loads(line)
                if m["kind"] == "progress":
                    progress(m["done"], m["total"], m["msg"])
                elif m["kind"] == "log":
                    log(m["line"])
                elif m["kind"] == "done":
                    return
                elif m["kind"] == "error":
                    raise BurnError(m["msg"])
                elif m["kind"] == "denied":
                    if elevated:
                        raise BurnError("Windows didn't allow Disc-O-Matic to use the burner, even with "
                                        "administrator permission. Something on this computer (often a "
                                        "school or work security setting) is blocking disc burning.")
                    log("Asking Windows for permission to use the burner directly…")
                    elevated, switched = True, True
            seen = len(lines)
            if switched:
                poll = run(elevated=True)
                continue
            if finished is not None:
                if finished == "cancelled":
                    raise BurnError("Burning straight to the drive needs administrator permission, and it "
                                    "wasn't given. Try again and click Yes on the Windows permission box.")
                raise BurnError(f"The burner stopped without saying why (code {finished}).")
            time.sleep(0.3)
    finally:
        try:
            os.remove(status)
        except OSError:
            pass


def _run_elevated(exe, args):
    """Start exe with the 'Run as administrator' prompt. Returns a poll() function."""
    import ctypes
    from ctypes import wintypes
    import subprocess

    class SHELLEXECUTEINFO(ctypes.Structure):
        _fields_ = [("cbSize", wintypes.DWORD), ("fMask", ctypes.c_ulong), ("hwnd", wintypes.HWND),
                    ("lpVerb", wintypes.LPCWSTR), ("lpFile", wintypes.LPCWSTR),
                    ("lpParameters", wintypes.LPCWSTR), ("lpDirectory", wintypes.LPCWSTR),
                    ("nShow", ctypes.c_int), ("hInstApp", wintypes.HINSTANCE), ("lpIDList", ctypes.c_void_p),
                    ("lpClass", wintypes.LPCWSTR), ("hkeyClass", wintypes.HKEY), ("dwHotKey", wintypes.DWORD),
                    ("hIconOrMonitor", wintypes.HANDLE), ("hProcess", wintypes.HANDLE)]

    info = SHELLEXECUTEINFO()
    info.cbSize = ctypes.sizeof(info)
    info.fMask = 0x00000040                                  # SEE_MASK_NOCLOSEPROCESS
    info.lpVerb = "runas"
    info.lpFile = exe
    info.lpParameters = subprocess.list2cmdline(args)
    info.nShow = 0
    shell32 = ctypes.WinDLL("shell32", use_last_error=True)
    shell32.ShellExecuteExW.argtypes = [ctypes.POINTER(SHELLEXECUTEINFO)]
    shell32.ShellExecuteExW.restype = wintypes.BOOL
    if not shell32.ShellExecuteExW(ctypes.byref(info)):
        return lambda: "cancelled"                            # the person clicked No
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    k.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]
    k.GetExitCodeProcess.argtypes = [wintypes.HANDLE, ctypes.POINTER(wintypes.DWORD)]
    handle = info.hProcess

    def poll():
        if k.WaitForSingleObject(handle, 0) != 0:
            return None
        code = wintypes.DWORD(0)
        k.GetExitCodeProcess(handle, ctypes.byref(code))
        return code.value
    return poll
