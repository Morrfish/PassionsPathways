#!/usr/bin/env python3
"""Turn the phone-controller pictures from ChatGPT into the files the phone uses.

    python3 arcade/pad-art/tools/add_art.py <folder with the PNGs>

Looks in the folder for files named as in the Drive doc "START HERE - phone controller image prompts":
    <game>-pieces.png      4 x 2 transparent sheet: A, B, X, Y buttons / stick base, stick cap, pill, shoulder
    <game>-back.png        the controller body (3:2)
    <game>-wheel.png       steering wheel (transparent, square)          tilt games only
    <game>-wheel-back.png  background behind the wheel and pedals (3:2)  tilt games only
    arcade-join.png        the Morrfish Arcade join screen (2:3)
and writes arcade/pad-art/<game>/*.webp (and arcade/pad-art/arcade-join.webp). Any file can be missing.
Then add the game to the ART list in arcade/phone.js. Needs Pillow.
"""
import os
import re
import sys
from PIL import Image

OUT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A_MIN = 24
PIECES = [('btn-a', (192, 192)), ('btn-b', (192, 192)), ('btn-x', (192, 192)), ('btn-y', (192, 192)),
          ('stick-base', (256, 256)), ('stick-top', (192, 192)), ('pill', (192, 108)), ('shoulder', (256, 111))]


def trim(im, pad=3):
    a = im.split()[3].point(lambda v: 255 if v >= A_MIN else 0)
    box = a.getbbox()
    if not box:
        return None
    l, t, r, b = box
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))


def fit(im, size):
    """Scale to fit inside size (premultiplied, so no fringe) and centre it on a transparent canvas of that size."""
    w, h = im.size
    k = min(size[0] / w, size[1] / h)
    s = (max(1, round(w * k)), max(1, round(h * k)))
    im = im.convert('RGBa').resize(s, Image.LANCZOS).convert('RGBA')
    c = Image.new('RGBA', size, (0, 0, 0, 0))
    c.paste(im, ((size[0] - s[0]) // 2, (size[1] - s[1]) // 2), im)
    return c


def cover(im, size):
    """Scale and crop to fill size exactly (for full pictures)."""
    im = im.convert('RGB')
    w, h = im.size
    k = max(size[0] / w, size[1] / h)
    s = (round(w * k), round(h * k))
    im = im.resize(s, Image.LANCZOS)
    l, t = (s[0] - size[0]) // 2, (s[1] - size[1]) // 2
    return im.crop((l, t, l + size[0], t + size[1]))


def save(im, folder, name):
    os.makedirs(folder, exist_ok=True)
    p = os.path.join(folder, name + '.webp')
    if im.mode == 'RGBA':
        im.save(p, 'WEBP', quality=82, alpha_quality=90, method=6)
    else:
        im.save(p, 'WEBP', quality=80, method=6)
    print('  wrote', os.path.relpath(p))


def pieces(path, folder):
    im = Image.open(path).convert('RGBA')
    if im.getextrema()[3][0] > 200:
        print('  ! ' + os.path.basename(path) + ' has no transparent background: ask ChatGPT for a transparent PNG')
        return
    w, h = im.size
    for i, (name, size) in enumerate(PIECES):
        c, r = i % 4, i // 4
        cell = im.crop((c * w // 4, r * h // 2, (c + 1) * w // 4, (r + 1) * h // 2))
        t = trim(cell)
        if t is None:
            print('  ! cell %d (%s) is empty' % (i + 1, name))
            continue
        save(fit(t, size), folder, name)


def main(src):
    files = sorted(f for f in os.listdir(src) if f.lower().endswith('.png'))
    done = 0
    for f in files:
        p = os.path.join(src, f)
        m = re.match(r'^([a-z0-9-]+?)-(pieces|back|wheel|wheel-back)\.png$', f.lower())
        if f.lower() == 'arcade-join.png':
            print(f); save(cover(Image.open(p), (683, 1024)), OUT, 'arcade-join'); done += 1
        elif m:
            game, kind = m.groups()
            folder = os.path.join(OUT, game)
            print(f)
            if kind == 'pieces':
                pieces(p, folder)
            elif kind == 'back':
                save(cover(Image.open(p), (1024, 683)), folder, 'bg-pad')
            elif kind == 'wheel-back':
                save(cover(Image.open(p), (1024, 683)), folder, 'bg-wheel')
            else:
                t = trim(Image.open(p).convert('RGBA'))
                if t is not None:
                    save(fit(t, (448, 448)), folder, 'wheel')
            done += 1
    print('%d picture(s) done. Now add each game to the ART list in arcade/phone.js.' % done)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
