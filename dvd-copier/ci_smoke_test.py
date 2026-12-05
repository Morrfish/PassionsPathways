"""Build check run by the Windows build: makes a small DVD image from the
given videos with the bundled tools, and checks it looks like a DVD."""
import os
import sys

import author

project = author.new_project()
project["menu"]["title"] = "Smoke Test"
for i, path in enumerate(sys.argv[1:]):
    duration, _ = author.probe(path)
    project["videos"].append({"path": os.path.abspath(path), "label": f"Video {i + 1}",
                              "key": f"v{i}", "duration": duration})
iso = os.path.abspath("smoke.iso")
author.build_dvd(project, iso, log=print)
data = open(iso, "rb").read(64 * 2048)
size = os.path.getsize(iso)
print("image size", size, "UDF:", b"NSR02" in data, "ISO9660:", b"CD001" in data)
assert size > 1_000_000 and b"NSR02" in data and b"CD001" in data and b"VIDEO_TS" in open(iso, "rb").read(1_000_000)
print("OK")
