#!/usr/bin/env python3
"""Ink Dojo — slice transparent art sheets into the Parts library.

Input folder layout (the same as the Drive "Manga Character Reference Library"):
    <in>/<Style>/<part>/<sheet or single part>.png
    e.g. <in>/Shojo Romance/eyes/eyes-sheet-1.png

Every sheet is cut into separate pieces wherever there is clear transparent space
between them. Small bits that sit close to a bigger piece (eye highlights, sweat
drops, lashes) stay with it. Each piece is trimmed and saved with a thumbnail, and
<out>/manifest.json lists everything for the app.

    python3 slice_parts.py <in> <out ink-dojo/parts> [--gap 0.012] [--max 1200]

Needs numpy, scipy and Pillow.
"""
import argparse, json, os, re, sys, unicodedata
import numpy as np
from PIL import Image
from scipy import ndimage

# The 12 manga styles of Ink Dojo. Folder names are matched loosely.
STYLES = [
    ('shonen', 'Shōnen Action', r'sh[oō]u?nen'),
    ('shojo', 'Shōjo Romance', r'sh[oō]u?jo'),
    ('seinen', 'Seinen Grit', r'seinen'),
    ('gekiga', 'Gekiga Classic', r'gekiga'),
    ('horror', 'Horror', r'horror'),
    ('josei', 'Josei & Slice of Life', r'josei|slice'),
    ('fantasy', 'Fantasy & Isekai', r'fantasy|isekai'),
    ('mecha', 'Mecha & Sci-fi', r'mecha|sci'),
    ('sports', 'Sports', r'sport'),
    ('gag', 'Gag & Yonkoma', r'gag|yonkoma'),
    ('chibi', 'Chibi & Kodomo', r'chibi|kodomo'),
    ('webtoon', 'Webtoon Clean', r'webtoon'),
]
# Part folders, matched loosely; anything else keeps its own name.
CATS = [
    ('sleeves', r'sleeve'), ('brows', r'brow'), ('headwear', r'headwear|helmet|\bhats?\b|\bcaps?\b'), ('eyes', r'^eyes?$|eye'), ('noses', r'nose'), ('mouths', r'mouth|lip'),
    ('ears', r'ear'), ('heads', r'head|face'), ('hair', r'hair|bang'), ('expressions', r'express|emot'),
    ('hands', r'hand|fist|finger'), ('arms', r'arm'), ('legs', r'leg'), ('shoes', r'shoe|boot|sneaker'), ('feet', r'feet|foot'),
    ('poses', r'pose|figure'), ('chests', r'chest|pec'), ('abdomens', r'abdom|belly|stomach|\babs'), ('torsos', r'torso|body|bodies'), ('jackets', r'jacket|coat'), ('shirts', r'shirt|top|blouse'), ('skirts', r'skirt'), ('dresses', r'dress|gown'), ('pants', r'pant|trouser|jean|shorts'), ('effects', r'effect|fx|burst'), ('clothes', r'cloth|outfit'),
    ('accessories', r'access|glass|hat'),
]
TAGS = ['front', 'side', 'back', 'three-quarter', '34', 'left', 'right', 'up', 'down',
        'happy', 'smile', 'sad', 'cry', 'angry', 'mad', 'shock', 'surprise', 'scared', 'fear', 'worried',
        'shy', 'blush', 'love', 'calm', 'neutral', 'sleepy', 'tired', 'closed', 'wink', 'laugh', 'shout',
        'open', 'smirk', 'determined', 'serious', 'evil', 'pout', 'think', 'bored', 'disgust',
        'male', 'female', 'boy', 'girl', 'man', 'woman', 'child', 'old', 'young']

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-') or 'x'

def style_of(name):
    n = slug(name).replace('-', ' ')
    for sid, label, rx in STYLES:
        if re.search(rx, n): return sid, label
    return slug(name), name

def cat_of(name):
    n = slug(name)
    for cid, rx in CATS:
        if re.search(rx, n): return cid
    return n

def tags_of(name):
    words = set(re.split(r'[^a-z0-9]+', slug(name)))
    out = [t for t in TAGS if t in words]
    if '34' in out: out[out.index('34')] = 'three-quarter'
    return out

def pieces(img, gap_frac, min_frac):
    """Split an RGBA image into pieces. Returns a list of (x0, y0, x1, y1) boxes."""
    a = np.asarray(img.getchannel('A'))
    solid = a > 24
    if not solid.any(): return []
    h, w = a.shape
    gap = max(3, int(round(min(w, h)*gap_frac)))
    grown = ndimage.binary_dilation(solid, structure=np.ones((3, 3), bool), iterations=gap)
    lab, n = ndimage.label(grown)
    comps = []
    area_min = solid.sum()*min_frac
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl is None: continue
        m = np.zeros((h, w), bool); m[sl] = (lab[sl] == i) & solid[sl]
        a_ = int(m.sum())
        if a_ < max(30, area_min): continue
        ys, xs = np.nonzero(m[sl])
        comps.append({'box': [sl[1].start + xs.min(), sl[0].start + ys.min(), sl[1].start + xs.max() + 1, sl[0].start + ys.max() + 1], 'area': a_, 'm': m})
    # a small piece right next to a much bigger one belongs to it (a brow over its eye, a highlight, a tear)
    def dist(a, b):
        dx = max(0, max(a[0], b[0]) - min(a[2], b[2])); dy = max(0, max(a[1], b[1]) - min(a[3], b[3]))
        return (dx*dx + dy*dy)**.5
    changed = True
    while changed and len(comps) > 1:
        changed = False
        comps.sort(key=lambda c: c['area'])
        for c in comps:
            big = [d for d in comps if d is not c and d['area'] > c['area']*1.8]
            if not big: continue
            near = min(big, key=lambda d: dist(c['box'], d['box']))
            size = max(near['box'][2] - near['box'][0], near['box'][3] - near['box'][1])
            dd = dist(c['box'], near['box'])
            others = [dist(c['box'], d['box']) for d in comps if d is not c and d is not near]
            if dd < size*.35 and (not others or dd < min(others)*.6):
                near['m'] |= c['m']; near['area'] += c['area']
                near['box'] = [min(near['box'][0], c['box'][0]), min(near['box'][1], c['box'][1]), max(near['box'][2], c['box'][2]), max(near['box'][3], c['box'][3])]
                comps.remove(c); changed = True; break
    boxes = []
    for c in comps:
        x0, y0, x1, y1 = c['box']; sl = (slice(y0, y1), slice(x0, x1))
        boxes.append((x0, y0, x1, y1, c['m'][sl], sl))
    # reading order: rows top to bottom, then left to right
    if boxes:
        hmed = np.median([b[3] - b[1] for b in boxes])
        boxes.sort(key=lambda b: (round((b[1] + b[3])/2/max(1, hmed*.8)), b[0]))
    return boxes

# The eye sheets are a grid of 4 pairs across x 6 rows, the same expression in the same
# place in every style: rows 1-3 male eyes, rows 4-6 female (with lashes).
EYE_GRID = [
    [['neutral'], ['closed', 'calm'], ['serious'], ['angry']],
    [['surprise', 'shock'], ['sad'], ['bored', 'tired'], ['smirk', 'side']],
    [['calm'], ['angry', 'fierce'], ['closed', 'happy'], ['worried']],
    [['neutral'], ['closed', 'calm'], ['determined'], ['angry']],
    [['surprise', 'shock'], ['sad'], ['sleepy', 'tired'], ['smirk', 'side']],
    [['calm'], ['determined', 'serious'], ['closed', 'sleepy'], ['worried']],
]

# Nose sheets: 4 across (front, three-quarter, side, wide front) x 6 rows; rows 1-3 male, 4-6 female.
NOSE_COLS = [['front'], ['three-quarter'], ['side'], ['front', 'wide']]

# Mouth sheets: 4 x 6, the same expression layout in every style; rows 1-3 male, 4-6 female.
MOUTH_ROWS = [
    [['neutral', 'calm'], ['smile', 'happy', 'calm'], ['grin', 'happy'], ['laugh', 'happy']],
    [['shout'], ['surprise', 'shock'], ['sad', 'frown'], ['worried', 'pout']],
    [['angry', 'fierce'], ['smirk'], ['teeth', 'determined', 'serious'], ['bored', 'neutral']],
]
# Hand sheets: 4 x 6, rows 1-3 male, 4-6 female; the first row and the first two of the second
# row are the same gesture in every style.
HAND_TAGS = {(0, 0): ['open', 'palm', 'wave'], (0, 1): ['back'], (0, 2): ['fist'], (0, 3): ['relaxed'], (1, 0): ['point'], (1, 1): ['peace']}

def runs(v, minlen):
    r, s0 = [], None
    for i, x in enumerate(list(v) + [False]):
        if x and s0 is None: s0 = i
        if not x and s0 is not None:
            if i - s0 >= minlen: r.append((s0, i))
            s0 = None
    return r

def grid_cells(img):
    """If the sheet is laid out in a clean grid, return (rows, cols) of cell boxes, else None."""
    a = np.asarray(img.getchannel('A')) > 128
    h, w = a.shape
    cr, rr = runs(a.any(0), max(8, w//120)), runs(a.any(1), max(8, h//120))
    if len(cr)*len(rr) < 4 or len(cr) < 2 and len(rr) < 2: return None
    def cuts(rs, n):
        c = [0] + [(rs[i][1] + rs[i + 1][0])//2 for i in range(len(rs) - 1)] + [n]
        return list(zip(c[:-1], c[1:]))
    return cuts(rr, h), cuts(cr, w)

def even_4x4(grid):
    # a real 4x4 pose sheet has rows of the same height; a 6x4 sheet that merged rows does not
    if not grid or (len(grid[0]), len(grid[1])) != (4, 4): return False
    h = [b - a for a, b in grid[0]]
    return max(h) < 1.3 * min(h)


def fit_grid(img, nr, nc):
    """Force an nr x nc grid: cut where the least ink crosses, near where evenly spaced cuts would fall
    (for sheets whose drawings reach into the gaps, like long pointing fingers or two-part open mouths)."""
    a = (np.asarray(img.getchannel('A')) > 128).astype(float)
    def cuts(prof, n):
        ink = np.nonzero(prof > 0)[0]
        if len(ink) < 2: return None
        lo, hi = int(ink[0]), int(ink[-1]) + 1; step = (hi - lo)/n
        sm = np.convolve(prof, np.ones(5)/5, 'same')
        c = [0]
        for k in range(1, n):
            e = lo + k*step; w0, w1 = int(e - step*.35), int(e + step*.35) + 1
            seg = sm[w0:w1]; best = seg.min()
            cand = np.nonzero(seg <= best + 1e-9)[0] + w0
            c.append(int(cand[np.argmin(abs(cand - e))]))
        c.append(len(prof))
        return list(zip(c[:-1], c[1:]))
    rows, cols = cuts(a.sum(1), nr), cuts(a.sum(0), nc)
    return (rows, cols) if rows and cols else None

def own_drawing(cell):
    """Clear slivers of the neighbouring drawings that reach into a grid cell: keep the big inked
    shapes (and their soft glow), drop small pieces that only touch the cell's edge."""
    from scipy import ndimage
    al = np.asarray(cell.getchannel('A'))
    solid = ndimage.binary_dilation(al > 128, iterations=3)
    lab, n = ndimage.label(solid)
    if n < 2: return cell
    sizes = ndimage.sum(solid, lab, range(1, n + 1)); big = sizes.max()
    h, w = al.shape; keep = np.zeros_like(solid)
    for i in range(1, n + 1):
        m = lab == i
        edge = m[0].any() or m[-1].any() or m[:, 0].any() or m[:, -1].any()
        if sizes[i - 1] >= big*.25 or (not edge and sizes[i - 1] >= big*.01): keep |= m
    keep = ndimage.binary_dilation(keep, iterations=10)
    out = np.asarray(cell).copy(); out[..., 3] = np.where(keep, out[..., 3], 0)
    return Image.fromarray(out, 'RGBA')

def clear_halo(cell, dark=95, close=6):
    """Clear the white/grey haze that background removal leaves around a drawing: anything outside the
    drawing's dark outline (reached from the cell's edge without crossing ink) becomes transparent; the
    outline's own soft edge keeps an alpha that follows how dark it is. Fills inside the outline stay."""
    from scipy import ndimage
    a = np.asarray(cell).astype(np.float32)
    al = a[..., 3]; lum = a[..., :3] @ np.array([.299, .587, .114], np.float32)
    ink = (al > 128) & (lum < dark)
    if ink.sum() < 30: return cell
    wall = ndimage.binary_dilation(ink, iterations=close)
    lab, n = ndimage.label(~wall)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    band = ndimage.binary_dilation(outside, iterations=close + 1) & ~outside & ~ink
    out = a.copy()
    out[..., 3] = np.where(outside, 0, al)
    soft = np.clip((175 - lum)/120, 0, 1)*255
    out[..., 3] = np.where(band, np.minimum(out[..., 3], soft), out[..., 3])
    return Image.fromarray(out.round().astype(np.uint8), 'RGBA')

def white_frac(img, box):
    a = np.asarray(img.crop(box).convert('RGBA')).astype(int)
    m = (a[..., 3] > 200) & (a[..., :3].min(-1) > 215)
    return m.mean()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--gap', type=float, default=.012, help='gap that separates pieces, as a fraction of the sheet size')
    ap.add_argument('--min', type=float, default=.004, help='drop specks smaller than this fraction of the inked area')
    ap.add_argument('--max', type=int, default=1200, help='longest side of a saved piece')
    ap.add_argument('--thumb', type=int, default=128)
    ap.add_argument('--no-grid', action='store_true', help='always cut by gaps, never by rows and columns')
    ap.add_argument('--label', default='', help='marks the whole library (e.g. "test")')
    o = ap.parse_args()
    os.makedirs(o.out, exist_ok=True)
    styles = {}
    nonlocal_total = [0]
    for sdir in sorted(os.listdir(o.src)):
        sp = os.path.join(o.src, sdir)
        if not os.path.isdir(sp) or sdir.startswith('.'): continue
        sid, slabel = style_of(sdir)
        st = styles.setdefault(sid, {'id': sid, 'name': slabel, 'cats': {}})
        for root, dirs, files in os.walk(sp):
            dirs.sort()
            rel = os.path.relpath(root, sp)
            cat0 = cat_of(rel.split(os.sep)[0]) if rel != '.' else None
            for f in sorted(files):
                if not re.search(r'\.(png|webp)$', f, re.I): continue
                img = Image.open(os.path.join(root, f)).convert('RGBA')
                base = slug(os.path.splitext(f)[0])
                cat = cat0 or cat_of(base)
                tags = tags_of(f) + [t for t in tags_of(rel) if t not in tags_of(f)]
                lst = st['cats'].setdefault(cat, [])
                def save(piece, pid, t, extra=None):
                    nonlocal_total[0] += 1
                    if max(piece.size) > o.max:
                        k_ = o.max/max(piece.size); piece = piece.resize((max(1, round(piece.width*k_)), max(1, round(piece.height*k_))), Image.LANCZOS)
                    d = os.path.join(o.out, sid, cat); os.makedirs(os.path.join(d, 't'), exist_ok=True)
                    # full part: lossless WebP, every visible pixel exactly as sliced (about 40% smaller than PNG)
                    piece.save(os.path.join(d, pid + '.webp'), 'WEBP', lossless=True, quality=80, method=4)
                    # thumbnail is only the Parts-tab preview, so it can be small and lossy
                    th = piece.copy(); th.thumbnail((o.thumb, o.thumb), Image.LANCZOS); th.save(os.path.join(d, 't', pid + '.webp'), 'WEBP', quality=82, method=4)
                    lst.append({'id': pid, 'file': f'{sid}/{cat}/{pid}.webp', 'thumb': f'{sid}/{cat}/t/{pid}.webp', 'w': piece.width, 'h': piece.height, 'tags': t, **({'sample': True} if pid.startswith('sample') else {}), **(extra or {})})
                grid = None if o.no_grid else grid_cells(img)
                if not o.no_grid and cat in ('mouths', 'hands', 'ears', 'heads', 'hair', 'poses', 'chests', 'abdomens', 'legs', 'feet', 'shirts', 'shoes', 'arms', 'sleeves', 'accessories', 'jackets', 'pants', 'skirts', 'headwear', 'effects') and (not grid or (len(grid[0]), len(grid[1])) != (6, 4)) and not (cat == 'poses' and even_4x4(grid)):
                    grid = fit_grid(img, 6, 4)
                if not o.no_grid and cat == 'brows' and (not grid or (len(grid[0]), len(grid[1])) != (6, 8)):
                    grid = fit_grid(img, 6, 8)
                if not o.no_grid and cat == 'dresses' and (not grid or (len(grid[0]), len(grid[1])) not in ((6, 4), (6, 6))):
                    grid = fit_grid(img, 6, 4 if grid and len(grid[1]) <= 4 else 6)
                if grid:
                    rows, cols = grid
                    pair = cat in ('eyes', 'brows') and len(cols) % 2 == 0
                    if pair: cols = [(cols[i][0], cols[i + 1][1]) for i in range(0, len(cols), 2)]
                    eyegrid = pair and cat == 'eyes' and len(rows) == len(EYE_GRID) and len(cols) == len(EYE_GRID[0])
                    n = 0
                    for ri, (y0, y1) in enumerate(rows):
                        for ci, (x0, x1) in enumerate(cols):
                            cell = clear_halo(own_drawing(img.crop((x0, y0, x1, y1))))
                            al = np.asarray(cell.getchannel('A'))
                            ys, xs = np.nonzero(al > 10)
                            if len(xs) < 50 or (al > 128).sum() < 40: continue
                            piece = cell.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
                            t = list(tags)
                            if eyegrid:
                                t += [x for x in EYE_GRID[ri][ci] if x not in t]
                                t.append('male' if ri < 3 else 'female')
                                wf = white_frac(img, (x0, y0, x1, y1))
                                if 'closed' in t and wf > .01: t = [x for x in t if x != 'closed'] + ['soft']
                                if wf < .004 and 'closed' not in t: t.append('closed')
                            if cat == 'noses' and len(rows) == 6 and len(cols) == 4:
                                t += [x for x in NOSE_COLS[ci] if x not in t] + ['male' if ri < 3 else 'female']
                            if cat == 'mouths' and len(rows) == 6 and len(cols) == 4:
                                t += [x for x in MOUTH_ROWS[ri % 3][ci] if x not in t] + ['male' if ri < 3 else 'female']
                            if cat in ('ears', 'heads', 'hair', 'poses', 'chests', 'abdomens', 'legs', 'feet', 'shirts', 'shoes', 'arms', 'jackets', 'pants') and len(rows) in (4, 6) and len(cols) == 4:
                                t.append('male' if ri < len(rows) // 2 else 'female')
                            if cat == 'brows' and pair and len(rows) == 6 and len(cols) == 4:
                                t.append('male' if ri < 3 else 'female')
                            if cat == 'hands' and len(rows) == 6 and len(cols) == 4:
                                t += [x for x in HAND_TAGS.get((ri % 3, ci), []) if x not in t] + ['male' if ri < 3 else 'female']
                            pid = f'{base}-r{ri + 1}c{ci + 1}'
                            save(piece, pid, t, {'row': ri + 1, 'col': ci + 1, 'pair': pair})
                            n += 1
                    print(f'{sdir}/{rel}/{f}: grid {len(rows)}x{len(cols)}{" pairs" if pair else ""} -> {n} parts', file=sys.stderr)
                    continue
                boxes = pieces(img, o.gap, o.min)
                for k, (x0, y0, x1, y1, m, sl) in enumerate(boxes):
                    pad = 4
                    X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)
                    piece = img.crop((X0, Y0, X1, Y1))
                    # keep only this piece's pixels (a neighbour's bits can poke into the box)
                    keep = np.zeros((img.height, img.width), bool)
                    keep[sl] = m
                    alpha = np.asarray(piece.getchannel('A')).copy()
                    km = keep[Y0:Y1, X0:X1]
                    # soft edge pixels next to the piece are kept, others cleared
                    near = ndimage.binary_dilation(km, iterations=3)
                    alpha[~near] = 0
                    piece.putalpha(Image.fromarray(alpha))
                    piece = clear_halo(piece)
                    save(piece, f'{base}' + (f'-{k + 1:02d}' if len(boxes) > 1 else ''), tags)
                print(f'{sdir}/{rel}/{f}: {len(boxes)} pieces', file=sys.stderr)
    order = {s[0]: i for i, s in enumerate(STYLES)}
    man = {'app': 'ink-dojo-parts', 'version': 1, 'label': o.label,
           'styles': sorted([s for s in styles.values() if s['cats']], key=lambda s: order.get(s['id'], 99))}
    with open(os.path.join(o.out, 'manifest.json'), 'w') as fh: json.dump(man, fh, indent=1, ensure_ascii=False)
    print(f'{nonlocal_total[0]} parts in {len(man["styles"])} styles → {o.out}/manifest.json', file=sys.stderr)

if __name__ == '__main__':
    main()
