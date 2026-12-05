"""Makes a playable DVD (the kind a living-room DVD player reads) from
video files and a menu design.

Steps:
  1. Convert each video to DVD format (MPEG-2, 720 pixels wide) with ffmpeg,
     choosing a quality that makes everything fit on the disc.
  2. Draw the menu, turn it into a short still video, and add the button
     highlights with spumux.
  3. Build the DVD folder (VIDEO_TS) with dvdauthor: menu first, each
     button plays its video, then back to the menu.
  4. Pack the folder into a disc image (.iso) ready to burn.
"""

import json
import os
import re
import shutil
import subprocess
import tempfile
from xml.sax.saxutils import quoteattr

import menu_render
import tools
from disc import CopyError, SYSTEM

STANDARDS = {
    "NTSC": {"height": 480, "fps": "30000/1001", "target": "ntsc-dvd", "label": "NTSC (USA, Canada, Japan)"},
    "PAL": {"height": 576, "fps": "25", "target": "pal-dvd", "label": "PAL (UK, Europe, Australia)"},
}
CAPACITY = {"single": 4_300_000_000, "dual": 7_900_000_000}   # leave room for the file system
AUDIO_KBPS = 192
MAX_VIDEO_KBPS = 8000
MIN_GOOD_KBPS = 2500
MENU_SECONDS = 15


def new_project():
    return {
        "version": 1,
        "disc_title": "HOME_MOVIES",
        "standard": "NTSC",
        "aspect": "16:9",
        "disc_size": "single",
        "play_all": True,
        "after_video": "menu",          # "menu" or "next"
        "videos": [],                   # {"path", "label", "key", "duration"}
        "menu": menu_render.default_design(),
    }


def save_project(project, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(project, f, indent=2)


def load_project(path):
    with open(path, encoding="utf-8") as f:
        p = json.load(f)
    base = new_project()
    base.update(p)
    menu = menu_render.default_design()
    menu.update(p.get("menu", {}))
    base["menu"] = menu
    return base


def menu_labels(project):
    labels = [v["label"] for v in project["videos"]]
    keys = [v["key"] for v in project["videos"]]
    if project["play_all"] and len(labels) > 1:
        labels = ["Play All"] + labels
        keys = ["__play_all__"] + keys
    return labels, keys


def square_size(project):
    h = STANDARDS[project["standard"]]["height"]
    w = round(h * (16 / 9 if project["aspect"] == "16:9" else 4 / 3))
    return w + (w % 2), h


# --------------------------------------------------------------------------
# Video information
# --------------------------------------------------------------------------

def probe(path):
    """Return (duration_seconds, has_audio) for a video file."""
    try:
        r = tools.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type",
                       "-of", "json", path], capture_output=True, text=True, timeout=60)
        info = json.loads(r.stdout or "{}")
    except (FileNotFoundError, subprocess.TimeoutExpired, ValueError):
        raise CopyError(f"Couldn't read {os.path.basename(path)}. Is it a video file?")
    streams = [s.get("codec_type") for s in info.get("streams", [])]
    if "video" not in streams:
        raise CopyError(f"{os.path.basename(path)} doesn't have any video in it.")
    try:
        duration = float(info["format"]["duration"])
    except (KeyError, ValueError):
        duration = 0.0
    return duration, "audio" in streams


def plan_bitrate(project):
    """Video quality (kbit/s) that fits all the videos on the chosen disc."""
    seconds = sum(max(v.get("duration") or 0, 1) for v in project["videos"])
    if not seconds:
        return MAX_VIDEO_KBPS, 0
    room_bits = CAPACITY[project["disc_size"]] * 8
    kbps = room_bits / seconds / 1000 - AUDIO_KBPS - 60
    return int(min(MAX_VIDEO_KBPS, kbps)), seconds


def fit_report(project):
    """A sentence about how well the videos fit, and whether it's OK to go ahead."""
    kbps, seconds = plan_bitrate(project)
    if not seconds:
        return "Add some videos to get started.", False
    mins = seconds / 60
    length = f"{mins:.0f} minutes" if mins >= 1.5 else "Under 2 minutes"
    size = "single-layer (4.7 GB)" if project["disc_size"] == "single" else "dual-layer (8.5 GB)"
    if kbps < 1500:
        return (f"{length} of video is too much for one {size} DVD. "
                "Remove some videos" + (" or switch to a dual-layer disc." if project["disc_size"] == "single" else "."), False)
    quality = "best quality" if kbps >= 6000 else "good quality" if kbps >= MIN_GOOD_KBPS else "reduced quality (a lot of video)"
    return f"{length} of video – fits on a {size} DVD at {quality}.", True


# --------------------------------------------------------------------------
# Building
# --------------------------------------------------------------------------

class Builder:
    def __init__(self, project, work_dir, progress=None, log=None, cancelled=None):
        self.p = project
        self.work = work_dir
        self.progress = progress or (lambda *a: None)
        self.log = log or (lambda line: None)
        self.cancelled = cancelled or (lambda: False)
        self.std = STANDARDS[project["standard"]]
        self.height = self.std["height"]

    def check(self, what):
        if self.cancelled():
            raise CopyError(f"Stopped while {what}.")

    # -- 1. videos --
    def convert_videos(self):
        kbps, total_secs = plan_bitrate(self.p)
        self.log(f"Video quality: {kbps} kbit/s")
        sw, sh = square_size(self.p)
        dar = "16/9" if self.p["aspect"] == "16:9" else "4/3"
        vf = (f"scale={sw}:{sh}:force_original_aspect_ratio=decrease:force_divisible_by=2,"
              f"pad={sw}:{sh}:(ow-iw)/2:(oh-ih)/2:black,scale=720:{self.height},setdar={dar}")
        done_secs = 0.0
        outputs = []
        for i, v in enumerate(self.p["videos"], 1):
            self.check("converting videos")
            out = os.path.join(self.work, f"title{i:02d}.mpg")
            duration, has_audio = probe(v["path"])
            cmd = ["ffmpeg", "-y", "-hide_banner", "-nostats", "-i", v["path"]]
            if not has_audio:
                cmd += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
            cmd += ["-map", "0:v:0", "-map", "0:a:0" if has_audio else "1:a:0"]
            if not has_audio:
                cmd += ["-shortest"]
            cmd += ["-target", self.std["target"], "-vf", vf, "-r", self.std["fps"],
                    "-b:v", f"{kbps}k", "-maxrate", "9000k", "-bufsize", "1835k",
                    "-c:a", "ac3", "-b:a", f"{AUDIO_KBPS}k", "-ar", "48000", "-ac", "2",
                    "-progress", "pipe:1", out]
            self.log(f"Converting {os.path.basename(v['path'])}…")
            self._ffmpeg(cmd, duration, done_secs, total_secs, f"Converting video {i} of {len(self.p['videos'])}")
            done_secs += max(duration, 1)
            outputs.append((out, duration))
        return outputs

    def _ffmpeg(self, cmd, duration, done_before, total, label):
        proc = tools.popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        err_lines = []
        import threading
        t = threading.Thread(target=lambda: err_lines.extend(proc.stderr), daemon=True)
        t.start()
        for line in proc.stdout:
            if self.cancelled():
                proc.kill()
                break
            m = re.match(r"out_time_(?:us|ms)=(\d+)", line.strip())
            if m and total:
                secs = int(m.group(1)) / 1_000_000
                self.progress(done_before + min(secs, duration), total, label)
        proc.wait()
        t.join(timeout=5)
        self.check("converting videos")
        if proc.returncode != 0:
            tail = "".join(err_lines[-6:]).strip()
            raise CopyError(f"ffmpeg couldn't convert a video.\n\n{tail}")

    # -- 2. menu --
    def make_menu(self):
        self.progress(0, None, "Drawing the menu…")
        labels, keys = menu_labels(self.p)
        sw, sh = square_size(self.p)
        picture, buttons = menu_render.render(self.p["menu"], labels, keys, sw, sh)
        hl, sel = menu_render.highlight_layers(self.p["menu"], buttons, sw, sh)
        size = (720, self.height)
        bg_path = os.path.join(self.work, "menu_bg.png")
        picture.resize(size, menu_render.Image.LANCZOS).save(bg_path)
        hl.resize(size, menu_render.Image.NEAREST).save(os.path.join(self.work, "menu_hl.png"))
        sel.resize(size, menu_render.Image.NEAREST).save(os.path.join(self.work, "menu_sel.png"))

        sx = 720 / sw
        sy = 1.0
        xml = ['<subpictures format="%s"><stream><spu force="yes" start="00:00:00.00" '
               'highlight="menu_hl.png" select="menu_sel.png">' % self.p["standard"]]
        for n, b in enumerate(buttons, 1):
            x0, y0, x1, y1 = b["box"]
            x0, x1 = int(x0 * sx) & ~1, (int(x1 * sx) + 1) & ~1
            y0, y1 = int(y0 * sy) & ~1, (int(y1 * sy) + 1) & ~1
            x0, y0 = max(x0, 0), max(y0, 0)
            x1, y1 = min(x1, 718), min(y1, self.height - 2)
            xml.append(f'<button name="b{n}" x0="{x0}" y0="{y0}" x1="{x1}" y1="{y1}"/>')
        xml.append("</spu></stream></subpictures>")
        with open(os.path.join(self.work, "menu.xml"), "w", encoding="utf-8") as f:
            f.write("\n".join(xml))

        plain = os.path.join(self.work, "menu_plain.mpg")
        dar = "16/9" if self.p["aspect"] == "16:9" else "4/3"
        r = tools.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                       "-loop", "1", "-framerate", self.std["fps"], "-i", bg_path,
                       "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                       "-t", str(MENU_SECONDS), "-target", self.std["target"],
                       "-vf", f"setdar={dar}", "-b:v", "6000k",
                       "-c:a", "ac3", "-b:a", "192k", "-shortest", plain],
                      capture_output=True, text=True)
        if r.returncode != 0:
            raise CopyError("Couldn't make the menu video.\n\n" + r.stderr[-600:])

        final = os.path.join(self.work, "menu.mpg")
        with open(plain, "rb") as src, open(final, "wb") as dst:
            r = tools.run(["spumux", "-m", "dvd", "menu.xml"], stdin=src, stdout=dst,
                          stderr=subprocess.PIPE, cwd=self.work)
        if r.returncode != 0:
            raise CopyError("Couldn't add the menu buttons.\n\n" + r.stderr.decode(errors="replace")[-600:])
        return final, keys

    # -- 3. DVD folder --
    def author(self, titles, menu_mpg, keys):
        self.progress(0, None, "Building the DVD…")
        fmt = self.p["standard"].lower()
        aspect = self.p["aspect"]
        wide = ' widescreen="nopanscan"' if aspect == "16:9" else ""
        video = f'<video format="{fmt}" aspect="{aspect}"{wide}/>'
        n = len(titles)

        buttons = []
        for i, key in enumerate(keys, 1):
            if key == "__play_all__":
                buttons.append(f'<button name="b{i}">g1=1; jump title 1;</button>')
            else:
                t = [v["key"] for v in self.p["videos"]].index(key) + 1
                buttons.append(f'<button name="b{i}">g1=0; jump title {t};</button>')

        pgcs = []
        for t, (path, duration) in enumerate(titles, 1):
            chapters = ",".join(_clock(s) for s in range(0, max(int(duration), 1), 300))
            if self.p["after_video"] == "next" and t < n:
                post = f"jump title {t + 1};"
            elif t < n:
                post = f"if (g1 == 1) jump title {t + 1}; call menu;"
            else:
                post = "g1=0; call menu;"
            pgcs.append(f'<pgc><vob file={quoteattr(path)} chapters="{chapters}"/>'
                        f'<post>{post}</post></pgc>')

        xml = f"""<dvdauthor dest={quoteattr(os.path.join(self.work, 'DVD'))}>
  <vmgm><fpc>g1=0; jump titleset 1 menu;</fpc><menus><video format="{fmt}"/></menus></vmgm>
  <titleset>
    <menus>{video}
      <pgc entry="root">
        {''.join(buttons)}
        <vob file={quoteattr(menu_mpg)} pause="inf"/>
      </pgc>
    </menus>
    <titles>{video}<audio format="ac3" lang="en"/>
      {''.join(pgcs)}
    </titles>
  </titleset>
</dvdauthor>"""
        xml_path = os.path.join(self.work, "dvd.xml")
        with open(xml_path, "w", encoding="utf-8") as f:
            f.write(xml)
        shutil.rmtree(os.path.join(self.work, "DVD"), ignore_errors=True)
        r = tools.run(["dvdauthor", "-x", xml_path], capture_output=True, text=True)
        if r.returncode != 0:
            raise CopyError("Couldn't build the DVD.\n\n" + (r.stderr or r.stdout)[-800:])
        return os.path.join(self.work, "DVD")

    # -- 4. image --
    def make_iso(self, dvd_dir, iso_path):
        """Pack the DVD folder into an image with the UDF 1.02 + ISO 9660
        file system that set-top DVD players expect."""
        self.progress(0, None, "Making the disc image…")
        label = re.sub(r"[^A-Z0-9_]", "_", self.p["disc_title"].upper())[:32] or "DVD"
        if SYSTEM == "Windows":
            r = _windows_iso(dvd_dir, iso_path, label, self.work)
        elif SYSTEM == "Darwin":
            r = subprocess.run(["hdiutil", "makehybrid", "-udf", "-udf-version", "1.02", "-iso",
                                "-default-volume-name", label, "-o", iso_path, dvd_dir],
                               capture_output=True, text=True)
        else:
            tool = "genisoimage" if tools.find("genisoimage") else "mkisofs"
            r = tools.run([tool, "-dvd-video", "-udf", "-V", label, "-quiet",
                           "-o", iso_path, dvd_dir], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(iso_path):
            raise CopyError("Couldn't make the disc image.\n\n" + ((r.stderr or "") + (r.stdout or ""))[-600:])
        return iso_path

    def build(self, iso_path):
        if not self.p["videos"]:
            raise CopyError("Add at least one video first.")
        need = tools.missing(("ffmpeg", "ffprobe", "dvdauthor", "spumux") +
                             (("genisoimage",) if SYSTEM == "Linux" and not tools.find("mkisofs") else ()))
        if need:
            hint = tools.INSTALL_HINT.get(SYSTEM, "")
            raise CopyError("Some helper programs are missing: " + ", ".join(need) +
                            (f"\n\nInstall them with:\n  {hint}" if hint else
                             "\n\nThey should be in the 'tools' folder next to DiscOMatic.exe. "
                             "Unzip the whole download, not just the .exe."))
        ok_msg, ok = fit_report(self.p)
        if not ok:
            raise CopyError(ok_msg)
        titles = self.convert_videos()
        menu_mpg, keys = self.make_menu()
        dvd_dir = self.author(titles, menu_mpg, keys)
        return self.make_iso(dvd_dir, iso_path)


def _clock(seconds):
    h, rem = divmod(int(seconds), 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}"


def build_dvd(project, iso_path, progress=None, log=None, cancelled=None):
    """Make `iso_path` from the project. Work files go in a temp folder that is removed after."""
    work = tempfile.mkdtemp(prefix="dvdmaker_", dir=os.path.dirname(os.path.abspath(iso_path)))
    try:
        return Builder(project, work, progress, log, cancelled).build(iso_path)
    finally:
        shutil.rmtree(work, ignore_errors=True)


# Windows has a disc-image maker built in (IMAPI, the same one File Explorer
# uses to burn discs). This small PowerShell script drives it.
_IMAPI_PS1 = r"""
param([string]$Source, [string]$Iso, [string]$Label)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
public static class DvdIsoWriter {
    public static void Save(object comStream, string path, int blockSize, int totalBlocks) {
        IStream s = (IStream)comStream;
        byte[] buf = new byte[blockSize * 512];
        IntPtr pRead = Marshal.AllocHGlobal(4);
        try {
            using (FileStream fs = File.Create(path)) {
                long left = (long)blockSize * totalBlocks;
                while (left > 0) {
                    int want = (int)Math.Min(buf.Length, left);
                    s.Read(buf, want, pRead);
                    int got = Marshal.ReadInt32(pRead);
                    if (got <= 0) break;
                    fs.Write(buf, 0, got);
                    left -= got;
                }
            }
        } finally { Marshal.FreeHGlobal(pRead); }
    }
}
'@
$fsi = New-Object -ComObject IMAPI2FS.MsftFileSystemImage
$fsi.ChooseImageDefaultsForMediaType(11)   # dual-layer DVD: allows up to 8.5 GB
$fsi.FileSystemsToCreate = 5               # ISO 9660 + UDF
$fsi.UDFRevision = 0x102                   # UDF 1.02, what DVD players read
$fsi.VolumeName = $Label
$fsi.Root.AddTree($Source, $false)
$result = $fsi.CreateResultImage()
[DvdIsoWriter]::Save($result.ImageStream, $Iso, $result.BlockSize, $result.TotalBlocks)
Write-Output "ok"
"""


def _windows_iso(dvd_dir, iso_path, label, work):
    script = os.path.join(work, "make_iso.ps1")
    with open(script, "w", encoding="utf-8") as f:
        f.write(_IMAPI_PS1)
    return subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script,
                           "-Source", dvd_dir, "-Iso", iso_path, "-Label", label],
                          capture_output=True, text=True, **tools.NO_WINDOW)
