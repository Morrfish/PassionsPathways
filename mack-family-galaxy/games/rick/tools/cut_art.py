#!/usr/bin/env python3
"""Cut ChatGPT's art for RICK AND COURTNEE: THE SKETCHBOOK AWAKENS (Drive folder "2 Rick") into the webp
files the game loads.  Usage: python3 tools/cut_art.py <folder with the PNGs> <game folder>
Writes sprites/*.webp, tex/*.webp, sprites/have.js (list of pictures that exist) and tex/pack.js (the same
pictures that WebGL needs as data URIs, loaded only on file:// where textures from disk are blocked)."""
import sys, os, base64
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_tex
src, out = sys.argv[1], sys.argv[2]
SP, TX = os.path.join(out, "sprites"), os.path.join(out, "tex")
made, packed = [], []

def load(name):
    p = os.path.join(src, name)
    return Image.open(p).convert("RGBA") if os.path.exists(p) else None
def clean(im, t=40):
    a = im.getchannel("A").point(lambda v: 0 if v < t else v); im = im.copy(); im.putalpha(a); return im
def bbox(im, t=40): return im.getchannel("A").point(lambda a: 255 if a > t else 0).getbbox()
def save(im, path, height=None, width=None, q=84, pack=False):
    if height and im.height > height: im = im.resize((max(1, round(im.width*height/im.height)), height), Image.LANCZOS)
    if width and im.width > width: im = im.resize((width, max(1, round(im.height*width/im.width))), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    rel = os.path.relpath(path, out).replace(os.sep, "/"); made.append(rel[:-5])
    if pack: packed.append(rel)
def cuts(mask, n, horizontal):
    size = mask.width if horizontal else mask.height
    used = []
    for i in range(size):
        strip = mask.crop((i, 0, i+1, mask.height)) if horizontal else mask.crop((0, i, mask.width, i+1))
        used.append(strip.getbbox() is not None)
    edges = [0]
    for k in range(1, n):
        want, win = size*k//n, size//(n*3); best, run = None, None
        hi = min(size-1, want+win)
        for i in range(max(1, want-win), hi+1):
            if not used[i] and run is None: run = i
            if (used[i] or i == hi) and run is not None:
                if best is None or i-run > best[1]-best[0]: best = (run, i)
                run = None
        if not best:      # no empty gap near the even split: cut through the thinnest place
            lo, hi2 = max(1, want-win), min(size-1, want+win)
            cnt = [(mask.crop((i, 0, i+1, mask.height)) if horizontal else mask.crop((0, i, mask.width, i+1))).histogram()[255] for i in range(lo, hi2+1)]
            best = (lo + cnt.index(min(cnt)),)*2
        edges.append((best[0]+best[1])//2)
    edges.append(size); return edges
def blobs(mask):
    """Connected blobs of paint in a mask, found on a half-size copy (runs of pixels joined row by row).
    Returns the label picture (0 = empty) at half size."""
    import numpy as np
    w, h = mask.size; sm = np.asarray(mask.resize((w // 2, h // 2), Image.BOX)) > 0
    H, Wd = sm.shape; lab = np.zeros(sm.shape, np.int32); parent = [0]
    def find(a):
        while parent[a] != a: parent[a] = parent[parent[a]]; a = parent[a]
        return a
    prev = []
    for y in range(H):
        row = np.concatenate(([0], sm[y].view(np.int8), [0])); d = np.diff(row); st = np.nonzero(d == 1)[0]; en = np.nonzero(d == -1)[0]; cur = []; j = 0
        for x0, x1 in zip(st.tolist(), en.tolist()):
            n = 0
            while j < len(prev) and prev[j][1] < x0: j += 1
            k = j
            while k < len(prev) and prev[k][0] <= x1:
                r = find(prev[k][2])
                if n == 0: n = r
                elif r != n: parent[max(r, n)] = min(r, n); n = min(r, n)
                k += 1
            if n == 0: n = len(parent); parent.append(n)
            cur.append((x0, x1, n)); lab[y, x0:x1] = n
        prev = cur
    root = np.array([find(i) for i in range(len(parent))], np.int32)
    return root[lab]
def grid(name, cols, rows, names, height, square=False):
    """Cut a sheet of cols x rows pictures. The pictures are rarely spaced evenly and a wide pose (an arm, a
    sword) often reaches into the next cell, so a cell is not cut as a box: every connected blob of paint
    goes to the cell its middle is in, and a picture is all the blobs of its cell, whole."""
    import numpy as np
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im); mask = im.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    ys = cuts(mask, rows, False); lab = blobs(mask); nxt = int(lab.max()) + 1; owner = {}; H2, W2 = lab.shape
    yy, xx = np.nonzero(lab); li = lab[yy, xx]; cnt = np.bincount(li, minlength=nxt); sx = np.bincount(li, xx, nxt); sy = np.bincount(li, yy, nxt)
    bx0 = np.full(nxt, W2); bx1 = np.zeros(nxt, int); np.minimum.at(bx0, li, xx); np.maximum.at(bx1, li, xx)
    for r in range(rows):
        y0, y1 = ys[r] // 2, min(H2, (ys[r+1] + 1) // 2); xs = [x // 2 for x in cuts(mask.crop((0, ys[r], im.width, ys[r+1])), cols, True)]; xs[-1] = W2
        # a blob belongs to the row and the cell that its middle is in
        for i in range(1, len(cnt)):
            if not cnt[i] or i in owner or not (y0 <= sy[i]/cnt[i] < y1): continue
            cx = sx[i]/cnt[i]; own = max(k for k in range(cols) if xs[k] <= cx)
            over = [k for k in range(cols) if k != own and bx0[i] < (xs[k] + xs[k+1]) / 2 < bx1[i]] if cnt[i] > 400 else []
            if over:      # two pictures that touch: one blob covers the middle of two cells, so cut it at the cell edges
                for k in range(cols):
                    sel = (lab == i); sel[:, :xs[k]] = False; sel[:, xs[k+1]:] = False
                    if sel.any(): lab[sel] = nxt; owner[nxt] = r*cols + k; nxt += 1
            else: owner[i] = r*cols + own
    size = np.bincount(lab.ravel(), minlength=nxt)
    for cell in range(rows*cols):
        n = names[cell] if cell < len(names) else None
        if not n: continue
        mine = [i for i in owner if owner[i] == cell]
        if mine:      # stray specks left by the background removal are dropped
            top = max(size[i] for i in mine); mine = [i for i in mine if size[i] >= max(6, top*0.0015)]
        if not mine: print("EMPTY", name, n); continue
        keep = np.isin(lab, mine); yy, xx = np.nonzero(keep)
        x0, y0, x1, y1 = int(xx.min())*2, int(yy.min())*2, min(im.width, int(xx.max())*2 + 2), min(im.height, int(yy.max())*2 + 2)
        km = Image.fromarray((keep[y0//2:(y1+1)//2, x0//2:(x1+1)//2]*255).astype("uint8")).resize((x1-x0, y1-y0), Image.NEAREST)
        piece = im.crop((x0, y0, x1, y1)); a = Image.composite(piece.getchannel("A"), Image.new("L", piece.size, 0), km); piece.putalpha(a)
        b = bbox(piece)
        if not b: print("EMPTY", name, n); continue
        piece = piece.crop(b)
        if square:
            s = max(piece.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
            sq.paste(piece, ((s-piece.width)//2, (s-piece.height)//2)); piece = sq
        save(piece, os.path.join(SP, n+".webp"), height, pack=True)
def whole(name, dest, width, q=78, pack=False, square=None):
    im = load(name)
    if not im: print("MISSING", name); return
    im = im.convert("RGB")
    if square: im = im.resize((square, square), Image.LANCZOS)
    save(im, dest, width=width, q=q, pack=pack)

logo = load("logo.png")
if logo: logo = clean(logo, 60); save(logo.crop(bbox(logo)), os.path.join(SP, "logo.webp"), width=760, q=88)
whole("banner.png", os.path.join(SP, "banner.webp"), 1024)
whole("bg-menu.png", os.path.join(SP, "bg-menu.webp"), 1024, q=74)
whole("map.png", os.path.join(SP, "map.webp"), 1024, q=80)
whole("ending.png", os.path.join(SP, "ending.webp"), 1024)
p = load("poster.png")
if p: save(p.convert("RGB"), os.path.join(SP, "cover.webp"), height=720, q=82)
for n in ["%02d" % i for i in range(1, 20)] + ["12b", "12c"]:
    whole("story-%s.png" % n, os.path.join(SP, "story-%s.webp" % n), 960, q=74)
for i in range(1, 9): whole("world-%02d.png" % i, os.path.join(SP, "world-%02d.webp" % i), 640, q=76, pack=(i in (1,2,3,4,5,6,7,8)))

grid("awards.png", 4, 2, ["award-highfive","award-pencil","award-hood","award-falls","award-heart","award-bolt","award-crown","award-book"], 160)
grid("blot.png", 3, 2, ["blot-puddle","blot-blob","blot-wave","blot-face","blot-crown","blot-shrink"], 360)
grid("bosses.png", 3, 2, ["boss-eraser","boss-baron","boss-giant","boss-diva","boss-king","boss-twin"], 380)
grid("comic-cast.png", 4, 2, ["cc-squire","cc-elder","cc-master","cc-mouse","cc-invader","cc-scout","cc-orb","cc-gate"], 300)
grid("courtnee-poses.png", 3, 2, ["c-trunk","c-run","c-jump","c-sword","c-laugh","c-bow"], 300)
grid("courtnee-powers.png", 3, 2, ["pow-knight","pow-fur","pow-robot","pow-hunter","pow-puppeteer","pow-pot"], 300)
grid("rick-poses.png", 3, 2, ["r-draw","r-run","r-jump","r-sword","r-laugh","r-think"], 300)
grid("rick-turnaround.png", 4, 1, ["r-stand"], 300)
grid("courtnee-turnaround.png", 4, 1, ["c-stand"], 300)
grid("team-moves.png", 3, 2, ["tm-highfive","tm-throw","tm-ladder","tm-back","tm-cockpit","tm-bow"], 300)
grid("draw-shapes.png", 4, 2, ["draw-bridge","draw-ladder","draw-box","draw-spring","draw-shield","draw-door","draw-balloon","draw-umbrella"], 160, square=True)
grid("faces.png", 4, 3, ["face-rick","face-rick-laugh","face-rick-grit","face-rick-shock","face-courtnee","face-courtnee-laugh","face-courtnee-sly","face-courtnee-shock",
                         "face-both","face-rick-crown","face-courtnee-crown","face-inked"], 200)
grid("family-sketches.png", 3, 2, ["sk-laurel","sk-karah","sk-eli","sk-oliver","sk-felix","sk-dog"], 280)
grid("hud.png", 4, 2, ["hud-speech","hud-thought","hud-caption","hud-badge-rick","hud-badge-courtnee","hud-burst","hud-hand","hud-board"], 200)
grid("ink-minions.png", 4, 2, ["ink-drop","ink-bat","ink-spider","ink-eraser","ink-tornado","ink-scissors","ink-bottle","ink-plane"], 200)
grid("items.png", 4, 3, ["it-ink","it-gold","it-heart","it-page","it-key","it-bomb","it-boomerang","it-bow","it-pie","it-sharpener","it-trunk","it-crown"], 128, square=True)
grid("kingdom-cast.png", 4, 2, ["k-slime","k-bat","k-mushroom","k-skeleton","k-hermit","k-fox","k-chest","k-fairy"], 220)
grid("pencils.png", 4, 2, ["pen-%d" % i for i in range(8)], 200)
grid("puppet-cast.png", 4, 2, ["p-manager","p-chicken","p-drummer","p-twins","p-mouse","p-rabbit","p-tomato","p-chef"], 300)
grid("space-cast.png", 4, 2, ["s-fighter","s-speeder","s-robot","s-trooper","s-enemy","s-alien","s-mine","s-sword"], 220)

for n in ["paper","desk","ink","scrap","grass","dungeon","stage","felt","halftone","crosshatch"]:
    whole("tex-%s.png" % n, os.path.join(TX, n+".webp"), 512, q=78, pack=True, square=512)
for n in ["studio","space","kingdom","comic","blank"]:
    whole("sky-%s.png" % n, os.path.join(TX, "sky-"+n+".webp"), 1536, q=74, pack=True)

# ---- more textures: ChatGPT's tex-<name>.png when it is there, a tile painted in code until then
standin = []
for n in make_tex.NAMES:
    if os.path.exists(os.path.join(src, "tex-%s.png" % n)): whole("tex-%s.png" % n, os.path.join(TX, n+".webp"), 512, q=78, pack=True, square=512)
    else: save(make_tex.paint(n), os.path.join(TX, n+".webp"), q=78, pack=True); standin.append("tex-"+n)
# ---- one atlas of 16 grey "surface" tiles (4 x 4, 256 px each) that is multiplied over the flat colours of the Blender props
LAYERS = ["pencil", "wood", "stone", "metal", "brick", "roof", "bark", "leaves", "plaster", "felt", "canyon", "scrap", "pages", "ink", "sand", "water"]
def grey_tile(n):
    import numpy as np
    a = np.asarray(Image.open(os.path.join(TX, n+".webp")).convert("L").resize((256, 256), Image.LANCZOS), np.float32) / 255
    a = (a - a.mean()) / (a.std() + 1e-5) * (0.05 if n in ("pencil", "plaster") else 0.085) + 0.86
    return Image.fromarray((np.clip(a, 0.5, 1.0) * 255).astype("uint8"), "L")
atlas = Image.new("RGB", (1024, 1024), (219, 219, 219))
for i, n in enumerate(LAYERS): atlas.paste(Image.merge("RGB", [grey_tile(n)]*3), ((i % 4)*256, (i // 4)*256))
save(atlas, os.path.join(TX, "prop-layers.webp"), q=82, pack=True)

# ---- far-away set pieces and scrolling layers: ChatGPT's sheets when they are there, painted in code until then
SETS = {"set-space.png": (3, 2, ["sp-planet", "sp-planet2", "sp-moon", "sp-rocks", "sp-junk", "sp-mesa"], 256)}
for sheet, (c, r, names, hgt) in SETS.items():
    if os.path.exists(os.path.join(src, sheet)): grid(sheet, c, r, names, hgt)
    else:
        pcs = make_tex.set_pieces(); standin.append(sheet[:-4])
        for n in names: save(pcs[n], os.path.join(SP, n+".webp"), pack=True)
if os.path.exists(os.path.join(src, "par-hills.png")):
    im = clean(load("par-hills.png")); save(im.crop(bbox(im)), os.path.join(SP, "par-hills.webp"), width=1024, q=80, pack=True)
else: save(make_tex.layers()["par-hills"], os.path.join(SP, "par-hills.webp"), q=80, pack=True); standin.append("par-hills")
# ---- pictures the game draws in code (or builds from Blender props) until ChatGPT's sheet arrives
ASK = {
    "comic-props.png": (4, 2, ["cp-vine", "cp-bush", "cp-rock", "cp-tree", "cp-grass", "cp-flower", "cp-mushroom", "cp-cloud"], 300, False),
    "set-desk.png": (4, 2, ["ds-books", "ds-plant", "ds-brushes", "ds-clock", "ds-tape", "ds-figure", "ds-glue", "ds-frame"], 320, True),
    "set-kingdom.png": (4, 2, ["kg-castle", "kg-windmill", "kg-oak", "kg-cottage", "kg-bridge", "kg-stall", "kg-well", "kg-banner"], 320, True),
    "set-town.png": (4, 2, ["tn-house1", "tn-house2", "tn-house3", "tn-shop", "tn-tree", "tn-mailbox", "tn-lamp", "tn-hedge"], 320, True),
}
for sheet, (c, r, names, hgt, pk) in ASK.items():
    if os.path.exists(os.path.join(src, sheet)): grid(sheet, c, r, names, hgt)     # grid() also packs them for file://
    else: standin.append(sheet[:-4])
for n in ["bg-theater", "bg-stadium", "bg-storybook"]:
    if os.path.exists(os.path.join(src, n+".png")): whole(n+".png", os.path.join(SP, n+".webp"), 1024, q=76)
    else: standin.append(n)
print("stand-ins still in use (no picture from ChatGPT yet):", ", ".join(standin))

# ---- round 3 (more textures and detail): tiles, skies, storytime backdrop, floor decals, edge strips. See add_art.py
import add_art
m3, p3 = add_art.run(src, out)
made = [k for k in made if k not in m3] + m3; packed = [k + ".webp" for k in dict.fromkeys([r[:-5] for r in packed if r[:-5] not in p3] + p3)]

with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// made by tools/cut_art.py: every picture that exists\nwindow.RICK_HAVE=" + repr(sorted(made)).replace("'", '"') + ";\n")
with open(os.path.join(TX, "pack.js"), "w") as f:
    f.write("// made by tools/cut_art.py: pictures WebGL needs, as data URIs, for file:// only\nwindow.RICK_PACK={\n")
    for rel in packed:
        b = base64.b64encode(open(os.path.join(out, rel), "rb").read()).decode()
        f.write('"%s":"data:image/webp;base64,%s",\n' % (rel[:-5], b))
    f.write("};\n")
print(len(made), "pictures")
