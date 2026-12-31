#!/usr/bin/env python3
"""Turn the pictures from the Drive folder "Sketchy Behavior Art" into the files the game uses.

    python3 sketchy-behavior/tools/add_art.py <folder with the PNGs>
    cd sketchy-behavior && npm run build

The game uses whatever is in art/ (build.js lists the folder), so any picture can be missing: the game's own drawing or
plain colours are used instead. Needs Pillow and NumPy. The names are the ones in the Drive prompt docs:
    logo, winner, team-<name>                       transparent pictures
    game-<name>                                     the same, plus a small mini-<name> for the game lists
    <character>, pad-<character>                    portrait (square), phone background (2:3)
    magnets       4 x 2 sheet  -> mag-0 .. mag-7    ribbons  3 x 2 sheet -> ribbon-0 .. ribbon-5
    buttons-1..5  1 x 4 sheets -> btn-<character>   best-of-show, icon
    cover         -> ../arcade/covers/sketchy-behavior.jpg
The two sketchy-behavior-*.png pictures are for arcade/pad-art/tools/add_art.py.
"""
import os
import re
import sys
from collections import deque
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(HERE, 'art')
CHARS = re.findall(r"^\{ id: '([a-z-]+)'", open(os.path.join(HERE, 'src', 'characters.js')).read(), re.M)
if len(CHARS) != 20:
    sys.exit('Could not read the 20 characters from src/characters.js (found %d)' % len(CHARS))


def clean(im):
    """Clears faint leftovers and stray specks around a cut-out picture."""
    a = np.array(im.convert('RGBA'))
    solid = a[..., 3] >= 40
    seen = np.zeros(solid.shape, bool)
    keep = np.zeros(solid.shape, bool)
    small = max(30, solid.size // 6000)
    H, W = solid.shape
    for y, x in zip(*np.nonzero(solid)):
        if seen[y, x]:
            continue
        seen[y, x] = True
        q, got = deque([(y, x)]), []
        while q:
            p = q.popleft()
            got.append(p)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                v, u = p[0] + dy, p[1] + dx
                if 0 <= v < H and 0 <= u < W and solid[v, u] and not seen[v, u]:
                    seen[v, u] = True
                    q.append((v, u))
        if len(got) >= small:
            g = np.array(got)
            keep[g[:, 0], g[:, 1]] = True
    a[~keep] = 0
    return Image.fromarray(a)


def unwhite(im):
    """Makes a plain white background see-through: only white that touches the edge goes, so white inside the picture stays."""
    a = np.array(im.convert('RGBA'))
    if a[..., 3].min() < 200 or a[[0, 0, -1, -1], [0, -1, 0, -1], :3].min() < 240:
        return im
    low = a[..., :3].min(axis=2)
    H, W = low.shape
    out = np.zeros((H, W), bool)
    q = deque([(y, x) for y in range(H) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, H - 1)])
    while q:
        y, x = q.popleft()
        if 0 <= y < H and 0 <= x < W and not out[y, x] and low[y, x] > 200:
            out[y, x] = True
            q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    a[out, 3] = 0
    return Image.fromarray(a)


def cut(im, name, most):
    """Trim, shrink to fit `most` and save a transparent picture."""
    im = unwhite(im)
    if im.convert('RGBA').getextrema()[3][0] > 200:
        print('  !', name, 'has no transparent background: skipped')
        return
    if max(im.size) > most * 2:
        k = most * 2 / max(im.size)
        im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
    im = clean(im)
    im = im.crop(im.getbbox())
    k = min(1, most / max(im.size))
    im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
    save(im, name)


def fill(im, name, size):
    im = im.convert('RGB')
    k = max(size[0] / im.width, size[1] / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - size[0]) // 2, (im.height - size[1]) // 2
    im = im.crop((x, y, x + size[0], y + size[1]))
    if name:
        save(im, name)
    return im


def save(im, name):
    p = os.path.join(ART, name + '.webp')
    im.save(p, 'WEBP', quality=84, alpha_quality=92, method=6)
    print('  art/%s.webp  %dx%d  %d KB' % (name, im.width, im.height, os.path.getsize(p) // 1024))


def sheet(im, cols, rows, names, most):
    w, h = im.width / cols, im.height / rows
    for i, n in enumerate(names):
        c, r = i % cols, i // cols
        cut(im.crop((round(c * w), round(r * h), round((c + 1) * w), round((r + 1) * h))), n, most)


def ribbon(im, name):
    """Puts the ribbon on a 400 x 540 canvas with its cream middle 176 wide and centred at 200, 222 (.rib in page.html)."""
    im = clean(im)
    a = np.array(im).astype(int)
    cream = (a[..., 3] > 200) & (a[..., 0] > 225) & (a[..., 1] > 210) & (a[..., 2] > 170) & (a[..., 0] - a[..., 2] < 75)
    H, W = cream.shape
    # grow out from the middle of the picture: the longest cream run across and down through the ribbon's centre column
    box = im.getbbox()
    cx = (box[0] + box[2]) // 2
    col = [y for y in range(box[1], box[1] + (box[3] - box[1]) * 3 // 4) if cream[y, cx]]
    if len(col) < 40:
        print('  ! no blank middle found in', name)
        return
    cy = col[len(col) // 2]
    l, r = cx, cx
    while l > 0 and cream[cy, l]:
        l -= 1
    while r < W - 1 and cream[cy, r]:
        r += 1
    cx, k = (l + r) // 2, 176 / max(40, r - l)
    im = im.convert('RGBa').resize((round(W * k), round(H * k)), Image.LANCZOS).convert('RGBA')
    c = Image.new('RGBA', (400, 540), (0, 0, 0, 0))
    c.paste(im, (200 - round(cx * k), 222 - round(cy * k)), im)
    save(c, name)


def main(folder):
    os.makedirs(ART, exist_ok=True)
    for f in sorted(os.listdir(folder)):
        n, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.webp', '.jpg', '.jpeg') or n.startswith('sketchy-behavior-'):
            continue
        im = Image.open(os.path.join(folder, f))
        print(f)
        if n == 'logo':
            cut(im, n, 900)
        elif n == 'winner':
            cut(im, n, 640)
        elif n.startswith('game-'):
            cut(im, n, 640)
            cut(im, 'mini-' + n[5:], 176)
        elif n.startswith('team-'):
            cut(im, n, 320)
        elif n == 'magnets':
            sheet(im, 4, 2, ['mag-%d' % i for i in range(8)], 128)
        elif n == 'ribbons':
            for i in range(6):
                w, t = im.width / 3, im.height / 2
                ribbon(im.crop((round(i % 3 * w), round(i // 3 * t), round((i % 3 + 1) * w), round((i // 3 + 1) * t))), 'ribbon-%d' % i)
        elif re.match(r'buttons-[1-5]$', n):
            k = int(n[-1]) * 4 - 4
            sheet(im, 1, 4, ['btn-' + c for c in CHARS[k:k + 4]], 720)
        elif n in CHARS:
            fill(im, n, (512, 512))
        elif n.startswith('pad-') and n[4:] in CHARS:
            fill(im, n, (720, 1080))
        elif n == 'best-of-show':
            fill(im, n, (1600, 900))
        elif n == 'icon':
            fill(im, None, (180, 180)).save(os.path.join(ART, 'icon.png'), optimize=True)
        elif n == 'cover':
            fill(im, None, (600, 900)).save(os.path.join(HERE, '..', 'arcade', 'covers', 'sketchy-behavior.jpg'), quality=84, optimize=True, progressive=True)
        else:
            print('  ? no place for this name')


if len(sys.argv) != 2:
    sys.exit(__doc__)
main(sys.argv[1])
