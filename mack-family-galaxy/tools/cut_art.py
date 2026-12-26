#!/usr/bin/env python3
"""Cut ChatGPT's library art (from the Drive folder "Mack Family Galaxy Art") into the webp files the
page loads. Usage: python3 cut_art.py <folder with the PNGs> <art folder>.
The folder holds 1 Library Look's PNGs, plus each game's poster as poster-<id>.png.
Prints the MACK_ART list to paste into games.js."""
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
made = []

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None

def cells(im, cols, rows):
    w, h = im.width // cols, im.height // rows
    return [im.crop((c*w, r*h, (c+1)*w, (r+1)*h)) for r in range(rows) for c in range(cols)]

def bbox(im, thresh=24):
    return im.getchannel("A").point(lambda a: 255 if a > thresh else 0).getbbox()

def save(im, name, height=None, q=86):
    if height and im.height > height:
        im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    path = os.path.join(out, name + ".webp")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    made.append(name); print(name, im.size)

def whole(name, height, trim=True, as_name=None):
    im = load(name)
    if not im: return
    if trim:
        b = bbox(im)
        if b: im = im.crop(b)
    save(im, as_name or name[:-4], height)

def sheet(name, cols, rows, names, height):
    im = load(name)
    if not im: return
    for cell, n in zip(cells(im, cols, rows), names):
        b = bbox(cell)
        if b and n: save(cell.crop(b), n, height)

for n in ("logo", "title"): whole(n + ".png", 640)
for n in ("splash", "splash-phone", "shelf-bg"): whole(n + ".png", 1024, trim=False)
whole("shelf-plank.png", 96, as_name="plank")
whole("family-ship.png", 640)
whole("icon.png", 256, trim=False)
whole("coming-soon.png", 720, trim=False, as_name="covers/soon")
sheet("family.png", 3, 2, ["faces/rick", "faces/laurel", "faces/karah", "faces/eli", "faces/oliver", "faces/felix"], 320)
sheet("courtnee-ref.png", 3, 2, ["courtnee/plain-front", "courtnee/plain", "courtnee/plain-back", "courtnee/face", "courtnee/face-laugh", "courtnee/face-sneaky"], 300)
C = ["knight", "lord", "furry", "elder", "princess", "smuggler", "hunter", "goldbot", "canbot", "trooper", "scavenger", "pilot"]
sheet("courtnee-costumes-a.png", 3, 2, ["courtnee/" + c for c in C[:6]], 300)
sheet("courtnee-costumes-b.png", 3, 2, ["courtnee/" + c for c in C[6:]], 300)
for g in ("rick", "laurel", "karah", "eli", "oliver", "felix"):
    whole("poster-%s.png" % g, 720, trim=False, as_name="covers/" + g)
    whole("banner-%s.png" % g, 480, trim=False, as_name="banners/" + g)

print('\nwindow.MACK_ART = "%s";' % " ".join(made))
