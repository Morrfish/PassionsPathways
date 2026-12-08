"""Windows-only: finding DVD drives more thoroughly, and a plain-English
"Drive help" report for when Disc-O-Matic can't see the drive or the disc.

Everything here is careful never to raise: on any failure it just reports less.
"""

import ctypes
import json
import string
import subprocess
from ctypes import wintypes

GENERIC_READ = 0x80000000
FILE_SHARE_RW = 0x1 | 0x2
OPEN_EXISTING = 3
INVALID_HANDLE = ctypes.c_void_p(-1).value
IOCTL_STORAGE_CHECK_VERIFY2 = 0x2D0800     # "is there a disc in?" without needing read access
DRIVE_CDROM = 5
CDROM_CLASS = r"SYSTEM\CurrentControlSet\Control\Class\{4d36e965-e325-11ce-bfc1-08002be10318}"
NO_WINDOW = 0x08000000

_k32 = ctypes.WinDLL("kernel32", use_last_error=True)
_k32.GetDriveTypeW.argtypes = [wintypes.LPCWSTR]
_k32.GetDriveTypeW.restype = wintypes.UINT
_k32.GetVolumeInformationW.argtypes = [wintypes.LPCWSTR, wintypes.LPWSTR, wintypes.DWORD,
                                       ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p,
                                       wintypes.LPWSTR, wintypes.DWORD]
_k32.GetVolumeInformationW.restype = wintypes.BOOL
_k32.QueryDosDeviceW.argtypes = [wintypes.LPCWSTR, wintypes.LPWSTR, wintypes.DWORD]
_k32.QueryDosDeviceW.restype = wintypes.DWORD
_k32.CreateFileW.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD, ctypes.c_void_p,
                             wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
_k32.CreateFileW.restype = wintypes.HANDLE
_k32.DeviceIoControl.argtypes = [wintypes.HANDLE, wintypes.DWORD, ctypes.c_void_p, wintypes.DWORD,
                                 ctypes.c_void_p, wintypes.DWORD, ctypes.POINTER(wintypes.DWORD),
                                 ctypes.c_void_p]
_k32.DeviceIoControl.restype = wintypes.BOOL
_k32.CloseHandle.argtypes = [wintypes.HANDLE]
_k32.SetErrorMode.argtypes = [wintypes.UINT]
_k32.SetErrorMode.restype = wintypes.UINT


def _quiet_errors():
    """Stop Windows popping up 'There is no disc in the drive' boxes while we look."""
    try:
        _k32.SetErrorMode(0x0001 | 0x8000)   # SEM_FAILCRITICALERRORS | SEM_NOOPENFILEERRORBOX
    except Exception:
        pass


def _open(path, access=0):
    h = _k32.CreateFileW(path, access, FILE_SHARE_RW, None, OPEN_EXISTING, 0, None)
    return None if h in (None, INVALID_HANDLE) else h


def media_present(device):
    """True / False if Windows says a disc is (not) in the drive, None if it can't tell."""
    h = _open(device)
    if h is None:
        return None
    try:
        got = wintypes.DWORD(0)
        ok = _k32.DeviceIoControl(h, IOCTL_STORAGE_CHECK_VERIFY2, None, 0, None, 0, ctypes.byref(got), None)
        return bool(ok)
    finally:
        _k32.CloseHandle(h)


def can_read(device):
    """Can the start of the disc actually be read? (True / False)"""
    try:
        import os
        fd = os.open(device, os.O_RDONLY | getattr(os, "O_BINARY", 0))
        try:
            os.lseek(fd, 16 * 2048, 0)
            return len(os.read(fd, 2048)) == 2048
        finally:
            os.close(fd)
    except OSError:
        return False


def _volume_name(letter):
    name = ctypes.create_unicode_buffer(261)
    fs = ctypes.create_unicode_buffer(261)
    ok = _k32.GetVolumeInformationW(f"{letter}:\\", name, 261, None, None, None, fs, 261)
    return (name.value or "", fs.value or "") if ok else (None, None)


def _dos_device(name):
    buf = ctypes.create_unicode_buffer(1024)
    n = _k32.QueryDosDeviceW(name, buf, 1024)
    return buf.value if n else ""


def scan():
    """Every DVD/CD drive Windows knows about, lettered or not.

    Returns a list of dicts: device, letter, kernel ("\\Device\\CdRom0"),
    disc (True/False/None), readable, label, filesystem.
    """
    _quiet_errors()
    found, kernels = [], set()
    for letter in string.ascii_uppercase:
        try:
            if _k32.GetDriveTypeW(f"{letter}:\\") != DRIVE_CDROM:
                continue
        except Exception:
            continue
        device = f"\\\\.\\{letter}:"
        kernel = _dos_device(f"{letter}:")
        kernels.add(kernel.lower())
        label, fs = _volume_name(letter)
        disc = media_present(device)
        readable = can_read(device) if disc is not False else False
        found.append({"device": device, "letter": letter, "kernel": kernel, "disc": disc,
                      "readable": readable, "label": label, "filesystem": fs})
    # Drives that exist but have no drive letter (Disc-O-Matic can still read them).
    for n in range(10):
        device = f"\\\\.\\CdRom{n}"
        kernel = f"\\Device\\CdRom{n}"
        if kernel.lower() in kernels:
            continue
        h = _open(device)
        if h is None:
            continue
        _k32.CloseHandle(h)
        disc = media_present(device)
        found.append({"device": device, "letter": None, "kernel": kernel, "disc": disc,
                      "readable": can_read(device) if disc is not False else False,
                      "label": None, "filesystem": None})
    return found


def drive_label(d):
    where = f"{d['letter']}:" if d["letter"] else f"DVD drive with no letter (CdRom{d['kernel'][-1]})"
    if d["label"]:
        return f"{where}  {d['label']}"
    if d["disc"] is False:
        return f"{where}  (empty – put a disc in)"
    if d["readable"]:
        return f"{where}  (disc in)"
    if d["disc"]:
        return f"{where}  (disc in, but it can't be read)"
    return f"{where}  (no disc / can't tell)"


def list_drives():
    try:
        return [(drive_label(d), d["device"]) for d in scan()]
    except Exception:
        return []


# ---------------------------------------------------------------------------
# Drive help report
# ---------------------------------------------------------------------------

def _powershell_json(command):
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", command],
                           capture_output=True, text=True, timeout=40, creationflags=NO_WINDOW)
        out = (r.stdout or "").strip()
        if not out:
            return []
        data = json.loads(out)
        return data if isinstance(data, list) else [data]
    except Exception:
        return []


def _hardware():
    """One quick PowerShell query: DVD drives Windows knows, and any with problems."""
    command = (
        "$h = @(Get-CimInstance Win32_CDROMDrive | Select-Object Name,Drive,MediaLoaded,Status,ConfigManagerErrorCode);"
        "$p = @(Get-CimInstance Win32_PnPEntity -Filter \"PNPClass='CDROM'\" | "
        "Select-Object @{n='FriendlyName';e={$_.Name}},Status,Present,ConfigManagerErrorCode);"
        "@{h=$h;p=$p} | ConvertTo-Json -Compress -Depth 3")
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
                            "-Command", command], capture_output=True, text=True, timeout=30,
                           creationflags=NO_WINDOW, stdin=subprocess.DEVNULL)
        data = json.loads((r.stdout or "").strip() or "{}")
    except Exception:
        return [], []

    def as_list(x):
        if not x:
            return []
        return x if isinstance(x, list) else [x]
    return as_list(data.get("h")), as_list(data.get("p"))


def _filters_present():
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, CDROM_CLASS) as k:
            names = []
            for value in ("UpperFilters", "LowerFilters"):
                try:
                    winreg.QueryValueEx(k, value)
                    names.append(value)
                except OSError:
                    pass
            return names
    except Exception:
        return []


CODES = {
    10: "the device can't start",
    19: "its settings in the registry are damaged (a common DVD-drive problem)",
    22: "it has been turned off in Device Manager",
    24: "it's missing or not working properly",
    28: "its driver isn't installed",
    31: "its driver isn't working properly",
    32: "its driver has been turned off",
    39: "its driver is damaged or missing (a common DVD-drive problem)",
    41: "its driver loaded but Windows can't find the drive (a common DVD-drive problem)",
    43: "Windows stopped it because it reported a problem",
    45: "it isn't plugged in right now",
}


def report():
    """A plain-English check-up of the DVD drive. Returns (summary, details)."""
    lines, advice = [], []
    try:
        drives = scan()
    except Exception as e:
        drives = []
        lines.append(f"Couldn't scan drive letters: {e}")
    hardware, problem_devices = _hardware()
    filters = _filters_present()

    lines.append("Drives Disc-O-Matic can use:")
    for d in drives:
        lines.append(f"  • {drive_label(d)}   [disc in: {d['disc']}, readable: {d['readable']}, "
                     f"file system: {d['filesystem'] or '-'}]")
    if not drives:
        lines.append("  • none")
    lines.append("")
    lines.append("DVD/CD hardware Windows reports:")
    for h in hardware:
        lines.append(f"  • {h.get('Name')}  letter={h.get('Drive')}  disc loaded={h.get('MediaLoaded')}  "
                     f"status={h.get('Status')}  error code={h.get('ConfigManagerErrorCode')}")
    for p in problem_devices:
        if p.get("Status") not in ("OK", None) or p.get("Present") is False:
            lines.append(f"  • {p.get('FriendlyName')}  status={p.get('Status')}  present={p.get('Present')}  "
                         f"error code={p.get('ConfigManagerErrorCode')}")
    if not hardware and not problem_devices:
        lines.append("  • none")
    if filters:
        lines.append("")
        lines.append("Registry: " + " and ".join(filters) + " entries are set on the DVD drive class.")

    # ---- turn that into advice ----
    codes = [int(x.get("ConfigManagerErrorCode") or 0) for x in hardware + problem_devices
             if str(x.get("ConfigManagerErrorCode") or "0").isdigit()]
    bad_codes = [c for c in codes if c]
    present_hw = [h for h in hardware] + [p for p in problem_devices if p.get("Present")]

    if bad_codes:
        c = bad_codes[0]
        advice.append(f"Windows can see the DVD drive, but {CODES.get(c, f'it has a problem (code {c})')}.")
        advice.append("Fix: open Device Manager (right-click Start → Device Manager), open "
                      "\"DVD/CD-ROM drives\", right-click the drive → Uninstall device, then restart "
                      "the computer. Windows puts the driver back by itself.")
        if filters:
            advice.append("If that doesn't fix it: there are leftover \"UpperFilters/LowerFilters\" settings "
                          "(often from old CD-burning software) that commonly cause this. A computer helper "
                          "can remove them in the Registry Editor; Microsoft's support article \"Your CD or "
                          "DVD drive isn't recognized by Windows\" explains how.")
    elif not drives and not present_hw:
        advice.append("Windows doesn't see any DVD drive at all, so no program can use it yet.")
        advice.append("If it's a plug-in (USB) DVD drive: plug it straight into the computer, not a hub "
                      "or keyboard; try a different USB port; if its cable has two USB plugs, plug in both "
                      "(it needs the extra power). Some drives also have a power adapter that must be plugged in.")
        advice.append("Then wait 30 seconds and click Refresh. You can check in File Explorer → This PC: "
                      "a DVD drive should appear there.")
    elif not drives:
        advice.append("Windows knows about the DVD drive but it's not ready to use. Unplug it and plug it "
                      "back in (or restart the computer), then click Refresh.")
    elif all(d["disc"] is False for d in drives):
        advice.append("The drive is working, but it says there's no disc in it.")
        advice.append("Put the DVD in shiny side down, close the tray, wait about 15 seconds for it to stop "
                      "spinning up, then click Refresh. If it still says empty, wipe the disc with a soft cloth "
                      "from the middle outward and try again.")
    elif any(d["disc"] and not d["readable"] for d in drives):
        advice.append("There's a disc in the drive, but it can't be read.")
        advice.append("If the DVD was recorded on a home DVD recorder or camcorder, it may never have been "
                      "\"finalized\". Until it is, only that recorder can play it, and computers can't read "
                      "it. Put it back in the recorder that made it and choose Finalize (often under Disc "
                      "Setup or Disc Settings). Then try again.")
        advice.append("Otherwise: it may be scratched or dirty (wipe it gently), or it may be a store-bought, "
                      "copy-protected movie, which Disc-O-Matic can't copy.")
    else:
        advice.append("The drive and the disc look fine. Choose the drive in the \"Disc drive\" list at the top "
                      "and click \"Copy this DVD\".")
    if any(d["letter"] is None for d in drives):
        advice.append("Note: a DVD drive has no drive letter. Disc-O-Matic can read from it, but Windows' "
                      "burner needs a letter. To give it one: right-click Start → Disk Management, right-click "
                      "the CD-ROM entry → Change Drive Letter and Paths → Add.")
    if drives:
        ok, why, burn_details = burner_check()
        lines.append("")
        lines.append(burn_details)
        if not ok:
            advice.append("About burning: " + why)
    return "\n\n".join(advice), "\n".join(lines)


# ---------------------------------------------------------------------------
# Can this computer burn? (Windows' burning support is called IMAPI.)
# ---------------------------------------------------------------------------

WRITE_PROFILES = {0x09: "CD-R", 0x0A: "CD-RW", 0x11: "DVD-R", 0x12: "DVD-RAM", 0x13: "DVD-RW",
                  0x14: "DVD-RW", 0x15: "DVD-R DL", 0x16: "DVD-R DL", 0x1A: "DVD+RW",
                  0x1B: "DVD+R", 0x2B: "DVD+R DL", 0x41: "BD-R", 0x43: "BD-RE"}

_BURNER_PS = r"""
$out = @{ policy = @(); recorders = @(); error = $null; drives = @() }
foreach ($root in 'HKCU:', 'HKLM:') {
  $v = (Get-ItemProperty "$root\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer" -Name NoCDBurning -ErrorAction SilentlyContinue).NoCDBurning
  if ($v) { $out.policy += "$root NoCDBurning=$v" }
}
try {
  $m = New-Object -ComObject IMAPI2.MsftDiscMaster2
  $out.supported = $m.IsSupportedEnvironment
  foreach ($id in $m) {
    $r = New-Object -ComObject IMAPI2.MsftDiscRecorder2
    $r.InitializeDiscRecorder($id)
    $f = New-Object -ComObject IMAPI2.MsftDiscFormat2Data
    $out.recorders += @{ vendor = $r.VendorId; product = $r.ProductId; paths = @($r.VolumePathNames);
                         profiles = @($r.SupportedProfiles); canWrite = $f.IsRecorderSupported($r) }
  }
} catch { $out.error = $_.Exception.Message }
$out.drives = @(Get-CimInstance Win32_CDROMDrive | Select-Object Caption,Drive,MediaType,@{n='Caps';e={@($_.Capabilities)}})
$out | ConvertTo-Json -Compress -Depth 4
"""


def burner_check():
    """Can Windows burn a DVD here? Returns (ok, explanation, details_text)."""
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
                            "-Command", _BURNER_PS], capture_output=True, text=True, timeout=40,
                           creationflags=NO_WINDOW, stdin=subprocess.DEVNULL)
        data = json.loads((r.stdout or "").strip() or "{}")
    except Exception as e:
        return True, "", f"Burner check couldn't run: {e}"   # don't block burning on a failed check

    def as_list(x):
        return [] if not x else (x if isinstance(x, list) else [x])

    recorders = as_list(data.get("recorders"))
    drives = as_list(data.get("drives"))
    policy = as_list(data.get("policy"))
    lines = ["Burner check:"]
    for d in drives:
        caps = as_list(d.get("Caps"))
        lines.append(f"  • drive {d.get('Drive')}: {d.get('Caption')}  type={d.get('MediaType')}  "
                     f"can write (Windows says)={4 in caps}")
    writers = []
    for rec in recorders:
        profiles = [int(p) for p in as_list(rec.get("profiles")) if str(p).lstrip('-').isdigit()]
        can = [WRITE_PROFILES[p] for p in profiles if p in WRITE_PROFILES]
        lines.append(f"  • burner {rec.get('vendor', '').strip()} {rec.get('product', '').strip()} "
                     f"at {', '.join(as_list(rec.get('paths'))) or 'no letter'}: writes {', '.join(can) or 'nothing'}; "
                     f"Windows burner can use it={rec.get('canWrite')}")
        if can and rec.get("canWrite"):
            writers.append(rec)
    if not recorders:
        lines.append("  • Windows' burning support (IMAPI) lists no drives at all.")
    if data.get("error"):
        lines.append(f"  • IMAPI error: {data['error']}")
    if policy:
        lines.append("  • Policy: " + "; ".join(policy))
    details = "\n".join(lines)

    if writers:
        return True, "", details
    if policy:
        return False, ("Disc burning is switched off on this computer by a setting (\"Remove CD burning "
                       "features\"). This is common on school and work computers. Whoever manages the "
                       "computer can turn it back on, or you can burn the saved copy file on a home "
                       "computer with Disc-O-Matic."), details
    any_writer_hw = any(4 in as_list(d.get("Caps")) for d in drives) or any(
        any(int(p) in WRITE_PROFILES for p in as_list(rec.get("profiles")) if str(p).lstrip('-').isdigit())
        for rec in recorders)
    if drives and not any_writer_hw:
        names = ", ".join(str(d.get("Caption")) for d in drives)
        return False, (f"Your DVD drive ({names}) can only read discs, not burn them. That's why it could "
                       "copy the DVD onto the computer but can't make the new disc.\n\nTo burn, you'll need "
                       "a DVD drive that says \"DVD-RW\", \"DVD Writer\" or \"DVD Burner\" (USB ones are "
                       "inexpensive). Your copy file is saved, so you can burn it as soon as you have one."), details
    if drives and not recorders:
        return False, ("Your DVD drive can burn, but Windows' burning support can't see it. This is usually "
                       "caused by old CD/DVD-burning software (or its leftovers) interfering, or by the "
                       "drive's driver needing a reset.\n\nTry: Device Manager → DVD/CD-ROM drives → "
                       "right-click the drive → Uninstall device → restart the computer. If that doesn't "
                       "fix it, click Drive help for more."), details
    return False, ("Windows can't find a drive it can burn with. If you're using a plug-in (USB) drive, "
                   "unplug it and plug it back in, wait 30 seconds, and try again."), details
