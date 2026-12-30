#!/usr/bin/env python3
"""Cut the MackPad controller art into small webp files.

    python3 pad/tools/cut_art.py <folder with the 14 pad-*.png sheets>

Writes pad/art/*.webp (plus two small PNG icons). The source sheets are not kept in the repo.
    python3 pad/tools/cut_art.py --lanes <lane-buttons-extra.png> [colour ...]

The second form only adds lane buttons from a later sheet painted on a plain green background: one row, two
pictures per colour (up, lit), left to right. Colours default to: purple orange. Nothing else in pad/art is touched.

Sheets are cut on their stated grid (every sheet has clear empty gutters on that grid), each cell is trimmed
to what is drawn in it, and the two states of a button (up / pressed) are put on the same canvas so swapping them
does not make the button jump. Needs Pillow only.
"""
import os
import sys
from PIL import Image, ImageChops, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'art')
A_MIN = 24                      # alpha below this is treated as empty when trimming


def rgba(path):
    return Image.open(path).convert('RGBA')


def shrink(im, long_side):
    """Resize so the longer side is long_side (never enlarges). Premultiplied, so cut-outs get no fringe."""
    w, h = im.size
    k = long_side / float(max(w, h))
    if k >= 1:
        return im
    size = (max(1, round(w * k)), max(1, round(h * k)))
    if im.mode == 'RGBA':
        return im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    return im.resize(size, Image.LANCZOS)


def save(im, name, q=80, lossless_alpha=False):
    path = os.path.join(OUT, name + '.webp')
    if im.mode == 'RGBA':
        im.save(path, 'WEBP', quality=q, alpha_quality=90, method=6, exact=False)
    else:
        im.convert('RGB').save(path, 'WEBP', quality=q, method=6)
    return path


def cells(im, cols, rows):
    w, h = im.size
    return [[im.crop((c * w // cols, r * h // rows, (c + 1) * w // cols, (r + 1) * h // rows)) for c in range(cols)] for r in range(rows)]


def trim(im, pad=3):
    a = im.split()[3].point(lambda v: 255 if v >= A_MIN else 0)
    box = a.getbbox()
    if not box:
        return im
    l, t, r, b = box
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))


def same_canvas(ims, valign='bottom'):
    """Put trimmed images on equal canvases: centred across, bottom (or centre) aligned."""
    w = max(i.width for i in ims)
    h = max(i.height for i in ims)
    out = []
    for i in ims:
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        y = h - i.height if valign == 'bottom' else (h - i.height) // 2
        c.paste(i, ((w - i.width) // 2, y))
        out.append(c)
    return out


def square(im):
    s = max(im.size)
    c = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    c.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    return c


def key_green(im):
    """Green-screen sheet -> RGBA. How green a pixel is = g - max(r, b); that is 0 or less for every paint colour used
    on the buttons and full on the background. Edge pixels are a mix of button and background: the mix is undone
    (alpha from the greenness, the green taken back out of the colour), so no green or dark rim is left. Only pixels
    next to the background can turn see-through, so nothing inside a button is touched."""
    im = im.convert('RGB')
    r, g, b = im.split()
    e = ImageChops.subtract(g, ImageChops.lighter(r, b))            # greenness, 0..255
    w, h = im.size
    edge = sorted(e.crop(box).resize((1, 1), Image.BOX).getpixel((0, 0)) for box in
                  [(0, 0, w, 4), (0, h - 4, w, h), (0, 0, 4, h), (w - 4, 0, w, h)])
    bg_e = float(edge[1])                                           # the background's greenness
    if bg_e < 100:
        raise SystemExit('this sheet does not have a plain green background')
    bgc = im.crop((0, 0, w, 4)).resize((1, 1), Image.BOX).getpixel((0, 0))
    lo, hi = 0.10 * bg_e, 0.85 * bg_e                               # below lo: all button; above hi: all background
    near = e.point(lambda v: 255 if v >= hi else 0).filter(ImageFilter.MaxFilter(9))     # within 4 px of background
    alpha = e.point(lambda v: 255 if v <= lo else (0 if v >= hi else round(255 * (hi - v) / (hi - lo))))
    alpha = ImageChops.lighter(alpha, ImageChops.invert(near))
    out = im.convert('RGBA')
    out.putalpha(alpha)
    px, ap = out.load(), alpha.load()
    for y in range(h):
        for x in range(w):
            a = ap[x, y]
            if a == 255:
                continue
            if a == 0:
                px[x, y] = (0, 0, 0, 0)
                continue
            k = a / 255.0                                           # colour = k * button + (1 - k) * background
            c = [min(255, max(0, round((v - (1 - k) * q) / k))) for v, q in zip(px[x, y][:3], bgc)]
            c[1] = min(c[1], max(c[0], c[2]))                       # whatever green is still over: off
            px[x, y] = (c[0], c[1], c[2], a)
    return out


def blobs(im, n):
    """The n pictures of a one-row sheet, left to right: cut in the empty gaps between them."""
    cols = im.split()[3].point(lambda v: 255 if v >= A_MIN else 0).resize((im.width, 1), Image.BOX).load()
    runs, start = [], None
    for x in range(im.width + 1):
        on = x < im.width and cols[x, 0] > 0
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append([start, x])
            start = None
    while len(runs) > n:                                            # specks: drop the narrowest
        runs.remove(min(runs, key=lambda q: q[1] - q[0]))
    if len(runs) != n:
        raise SystemExit('expected %d pictures in a row, found %d' % (n, len(runs)))
    cuts = [0] + [(runs[i][1] + runs[i + 1][0]) // 2 for i in range(n - 1)] + [im.width]
    return [im.crop((cuts[i], 0, cuts[i + 1], im.height)) for i in range(n)]


LANE_SIZE, LANE_PAD = (252, 256), 2     # the canvas of the first four lane buttons, and the empty rim around them


def lanes_extra(sheet, names):
    """More lane buttons, on exactly the canvas of the first four: base on the same line, same width."""
    os.makedirs(OUT, exist_ok=True)
    parts = blobs(key_green(Image.open(sheet)), 2 * len(names))
    bw, bh = LANE_SIZE[0] - 2 * LANE_PAD, LANE_SIZE[1] - 2 * LANE_PAD
    for i, n in enumerate(names):
        for im, name in [(parts[2 * i], 'lane-' + n), (parts[2 * i + 1], 'lane-' + n + '-on')]:
            im = trim(im, 0)                                        # each state as wide as the canvas allows: the base
            k = min(bw / float(im.width), bh / float(im.height))    # is the widest part of both, so it does not jump
            size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
            im = im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
            c = Image.new('RGBA', LANE_SIZE, (0, 0, 0, 0))
            c.paste(im, ((LANE_SIZE[0] - size[0]) // 2, LANE_SIZE[1] - LANE_PAD - size[1]))
            path = save(c, name, 82)
            print('%8d  %s  %s' % (os.path.getsize(path), os.path.basename(path), c.size))


def main(src):
    os.makedirs(OUT, exist_ok=True)
    p = lambda n: os.path.join(src, n + '.png')

    # ---- backgrounds (opaque)
    for name, out, side, q in [('pad-bass-body', 'bg-bass', 1024, 74), ('pad-bass-body-tall', 'bg-bass-tall', 1024, 74),
                               ('pad-wheel-bg', 'bg-wheel', 1024, 72), ('pad-gamepad-bg', 'bg-pad', 1024, 76),
                               ('pad-connect-bg', 'bg-join', 1024, 72)]:
        save(shrink(Image.open(p(name)).convert('RGB'), side), out, q)

    # ---- bass skins: 3 x 2, each cell a whole picture. A few pixels are shaved off for the white grid lines.
    names = [['felix', 'oliver', 'eli'], ['laurel', 'rick', 'courtnee']]
    g = cells(Image.open(p('pad-bass-skins')).convert('RGB'), 3, 2)
    for r in range(2):
        for c in range(3):
            im = g[r][c]
            im = im.crop((6, 6, im.width - 6, im.height - 6))
            save(shrink(im, 512), 'skin-' + names[r][c], 74)        # neck to the left; pad.css turns it neck-up in portrait

    # ---- lane buttons: 4 x 2 (up, lit). Base stays put, the cap sinks: bottom aligned.
    g = cells(rgba(p('pad-lane-buttons')), 4, 2)
    for c, n in enumerate(['pink', 'cyan', 'gold', 'lime']):
        up, on = same_canvas([trim(g[0][c]), trim(g[1][c])], 'bottom')
        save(shrink(up, 256), 'lane-' + n, 82)
        save(shrink(on, 256), 'lane-' + n + '-on', 82)

    # ---- star power: dull, blazing
    g = cells(rgba(p('pad-star-power')), 2, 1)
    dull, blaze = same_canvas([trim(g[0][0]), trim(g[0][1])], 'centre')
    save(shrink(square(dull), 256), 'star', 84)
    save(shrink(square(blaze), 256), 'star-on', 84)

    # ---- wheel layout
    save(shrink(square(trim(rgba(p('pad-wheel')))), 448), 'wheel', 84)
    g = cells(rgba(p('pad-drive-buttons')), 4, 2)
    for c, (n, side) in enumerate([('gas', 288), ('brake', 288), ('item', 192), ('drift', 192)]):
        up, on = same_canvas([trim(g[0][c]), trim(g[1][c])], 'bottom')
        save(shrink(up, side), n, 84)
        save(shrink(on, side), n + '-on', 84)

    # ---- gamepad parts: 4 x 2
    g = cells(rgba(p('pad-gamepad-parts')), 4, 2)
    for (r, c, n, side) in [(0, 0, 'stick-base', 256), (0, 1, 'stick-top', 192), (0, 2, 'btn-a', 192), (0, 3, 'btn-b', 192),
                            (1, 0, 'btn-x', 192), (1, 1, 'btn-y', 192), (1, 2, 'pill', 192), (1, 3, 'shoulder', 256)]:
        t = trim(g[r][c])
        save(shrink(square(t) if n not in ('pill', 'shoulder') else t, side), n, 84)

    # ---- join screen helper: 3 across, feet on one line
    g = cells(rgba(p('pad-courtnee-connect')), 3, 1)
    trio = same_canvas([trim(x) for x in g[0]], 'bottom')
    for im, n in zip(trio, ['point', 'ok', 'huh']):
        save(shrink(im, 340), 'courtnee-' + n, 82)

    # ---- player badges: 4 across
    g = cells(rgba(p('pad-player-badges')), 4, 1)
    for im, n in zip(same_canvas([trim(x) for x in g[0]], 'centre'), ['pink', 'cyan', 'gold', 'lime']):
        save(shrink(square(im), 128), 'badge-' + n, 86)

    # ---- the "phone controller" icon; and home-screen / tab icons on a dark rounded tile
    icon = square(trim(rgba(p('pad-icon'))))
    save(shrink(icon, 256), 'icon', 84)
    for size, name in [(180, 'icon-180.png'), (48, 'icon-48.png')]:
        tile = Image.new('RGBA', (size * 4, size * 4), (0, 0, 0, 0))
        from PIL import ImageDraw
        d = ImageDraw.Draw(tile)
        d.rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), radius=size * 4 // 5, fill=(18, 22, 58, 255))
        inner = shrink(icon, int(size * 4 * 0.84))
        tile.alpha_composite(inner, ((tile.width - inner.width) // 2, (tile.height - inner.height) // 2))
        tile = tile.convert('RGBa').resize((size, size), Image.LANCZOS).convert('RGBA')
        tile.save(os.path.join(OUT, name), optimize=True)

    total = 0
    for f in sorted(os.listdir(OUT)):
        s = os.path.getsize(os.path.join(OUT, f))
        total += s
        print('%8d  %s  %s' % (s, f, Image.open(os.path.join(OUT, f)).size))
    print('%8d  total (%.2f MB)' % (total, total / 1048576.0))


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == '--lanes' and os.path.isfile(sys.argv[2]):
        lanes_extra(sys.argv[2], sys.argv[3:] or ['purple', 'orange'])
        sys.exit(0)
    if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]):
        sys.exit(__doc__)
    main(sys.argv[1])
