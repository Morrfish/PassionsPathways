#!/usr/bin/env python3
"""The maskable home-screen icon of the controller page, made from art/icon.webp.

    python3 pad/tools/make_icons.py        (needs Pillow)

Writes pad/art/icon-maskable-512.png only: the picture on a square navy tile with enough room around it that a round or
squircle mask (Android) never cuts it. The other icons (icon-48.png, icon-180.png, icon-192.png, icon-512.png) are not
made here; this script does not touch them.
"""
import os
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
NAVY = (18, 22, 58, 255)          # the tile colour of icon-180.png / icon-48.png

src = Image.open(os.path.join(ART, 'icon.webp')).convert('RGBA')
box = src.getbbox()
if box:
    src = src.crop(box)
size, fill = 512, 0.60
k = size * fill / max(src.size)
pic = src.resize((max(1, round(src.width * k)), max(1, round(src.height * k))), Image.LANCZOS)
out = Image.new('RGBA', (size, size), NAVY)
out.alpha_composite(pic, ((size - pic.width) // 2, (size - pic.height) // 2))
out.convert('RGB').save(os.path.join(ART, 'icon-maskable-512.png'), optimize=True)
print('wrote icon-maskable-512.png')
