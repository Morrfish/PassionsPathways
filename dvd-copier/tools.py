"""Finding the helper programs Disc-O-Matic uses to make DVDs.

The Windows download ships them in a "tools" folder next to DiscOMatic.exe.
On Mac/Linux they come from the system (Homebrew / apt).
"""

import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(sys.executable if getattr(sys, "frozen", False) else __file__))
SEARCH = [os.path.join(HERE, "tools"), os.path.join(HERE, "tools", "bin"), HERE]

INSTALL_HINT = {
    "Darwin": "brew install ffmpeg dvdauthor",
    "Linux": "sudo apt install ffmpeg dvdauthor genisoimage",
}

# Hide the black console window that would flash up for each tool on Windows.
NO_WINDOW = {"creationflags": 0x08000000} if os.name == "nt" else {}


def find(name):
    exe = name + (".exe" if os.name == "nt" else "")
    for d in SEARCH:
        p = os.path.join(d, exe)
        if os.path.isfile(p):
            return p
    return shutil.which(name)


def missing(names=("ffmpeg", "ffprobe", "dvdauthor", "spumux")):
    return [n for n in names if not find(n)]


def run(args, **kw):
    """subprocess.run with the tool looked up, its folder on PATH and no console window."""
    exe = find(args[0])
    if not exe:
        raise FileNotFoundError(args[0])
    env = dict(os.environ)
    env["PATH"] = os.path.dirname(exe) + os.pathsep + env.get("PATH", "")
    return subprocess.run([exe] + list(args[1:]), env=env, **NO_WINDOW, **kw)


def popen(args, **kw):
    exe = find(args[0])
    if not exe:
        raise FileNotFoundError(args[0])
    env = dict(os.environ)
    env["PATH"] = os.path.dirname(exe) + os.pathsep + env.get("PATH", "")
    return subprocess.Popen([exe] + list(args[1:]), env=env, **NO_WINDOW, **kw)
