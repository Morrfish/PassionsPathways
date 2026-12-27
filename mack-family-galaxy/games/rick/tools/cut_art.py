#!/usr/bin/env python3
"""Cut ChatGPT's art for RICK AND COURTNEE: THE SKETCHBOOK AWAKENS (Drive folder "2 Rick") into the webp
files the game loads.  Usage: python3 tools/cut_art.py <folder with the PNGs> <game folder>
Writes sprites/*.webp, tex/*.webp, sprites/have.js (list of pictures that exist) and tex/pack.js (the same
pictures that WebGL needs as data URIs, loaded only on file:// where textures from disk are blocked)."""
import sys, os, base64
from PIL import Image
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
        edges.append((best[0]+best[1])//2 if best else want)
    edges.append(size); return edges
def grid(name, cols, rows, names, height, square=False):
    im = load(name)
    if not im: print("MISSING", name); return
    im = clean(im); mask = im.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    ys = cuts(mask, rows, False)
    for r in range(rows):
        band = im.crop((0, ys[r], im.width, ys[r+1]))
        xs = cuts(band.getchannel("A").point(lambda a: 255 if a > 40 else 0), cols, True)
        for c in range(cols):
            n = names[r*cols+c] if r*cols+c < len(names) else None
            if not n: continue
            cell = band.crop((xs[c], 0, xs[c+1], band.height)); b = bbox(cell)
            if not b: print("EMPTY", name, n); continue
            cell = cell.crop(b)
            if square:
                s = max(cell.size); sq = Image.new("RGBA", (s, s), (0, 0, 0, 0))
                sq.paste(cell, ((s-cell.width)//2, (s-cell.height)//2)); cell = sq
            save(cell, os.path.join(SP, n+".webp"), height, pack=True)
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

with open(os.path.join(SP, "have.js"), "w") as f:
    f.write("// made by tools/cut_art.py: every picture that exists\nwindow.RICK_HAVE=" + repr(sorted(made)).replace("'", '"') + ";\n")
with open(os.path.join(TX, "pack.js"), "w") as f:
    f.write("// made by tools/cut_art.py: pictures WebGL needs, as data URIs, for file:// only\nwindow.RICK_PACK={\n")
    for rel in packed:
        b = base64.b64encode(open(os.path.join(out, rel), "rb").read()).decode()
        f.write('"%s":"data:image/webp;base64,%s",\n' % (rel[:-5], b))
    f.write("};\n")
print(len(made), "pictures")
