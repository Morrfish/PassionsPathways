#!/usr/bin/env python3
"""Home-screen icons for the controller page ("Mack Pad"), made from art/icon.webp.

    python3 pad/tools/make_icons.py        (needs Pillow)

Writes into pad/art/:
  icon-192.png, icon-512.png     square navy tile, picture with a little room around it (manifest, purpose "any")
  icon-maskable-512.png          the same with more room, so a round or squircle mask never cuts the picture
  apple-touch-180.png            iPhone / iPad home screen (no see-through corners: iOS would paint them black)
"""
import os
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
NAVY = (18, 22, 58, 255)          # the tile colour of icon-180.png / icon-48.png

def tile(size, fill):
    src = Image.open(os.path.join(ART, 'icon.webp')).convert('RGBA')
    box = src.getbbox()
    if box:
        src = src.crop(box)
    side = int(round(size * fill))
    k = side / max(src.size)
    pic = src.resize((max(1, int(round(src.width * k))), max(1, int(round(src.height * k)))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size), NAVY)
    out.alpha_composite(pic, ((size - pic.width) // 2, (size - pic.height) // 2))
    return out.convert('RGB')

for name, size, fill in [('icon-192.png', 192, 0.80), ('icon-512.png', 512, 0.80),
                         ('icon-maskable-512.png', 512, 0.60), ('apple-touch-180.png', 180, 0.82)]:
    tile(size, fill).save(os.path.join(ART, name), optimize=True)
    print('wrote', name)
