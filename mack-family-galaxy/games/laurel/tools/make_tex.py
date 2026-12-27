#!/usr/bin/env python3
"""Paints the extra textures of Laurel's Mack Attack Taxi and packs the small ones into one sheet.
Usage: python3 tools/make_tex.py <folder with the PNGs> <game folder>      (tools/cut_art.py runs this at its end)

Writes into tex/:  atlas.webp (1024 px sheet of small pictures for the Blender kit: windows, doors, leaves, bark ...),
roads.webp (1024 x 512: four road strips side by side, each with its own painted lines), and the tiling textures
soy, wheat, plowed, pitch, wood, stone, plaster, metalroof, bank.  Then it rewrites sprites/have.js and tex/pack.js.

EVERY picture here is a stand-in painted in code. Drop a better one into the art folder and it is used instead:
  tex-<name>.png        a seamless square tile (any size) for: leaves pine bark wood stone metal hay shingle bricks
                        concrete plaster metalroof soy wheat plowed bank corrugated tar, or  tex-pitch.png (a whole
                        soccer field seen from above, 3:2), tex-road-patched.png (asphalt with tar patches)
  details-building.png  1536x1024 sheet, 4 x 2, see-through background: house window, shop window, school window,
                        arched church window / wooden door, glass double door, barn door, garage door
  details-car.png       1536x1024 sheet, 4 x 2, see-through background: grille, headlight, tail light, licence plate /
                        wheel from the side, hubcap, taxi roof light, lit window at night
"""
import sys, os, math, random, base64
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import atlas_layout as AL

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(px):
    try: return ImageFont.truetype(FONT, int(px))
    except Exception: return ImageFont.load_default()

def g(v, a=None, b=None):
    """a light grey (for pictures that the model's own colour is multiplied onto), optionally warm/cool shifted"""
    return (int(255*min(1, v*(1 if a is None else a))), int(255*min(1, v)), int(255*min(1, v*(1 if b is None else b))))
def mix(c0, c1, t): return tuple(int(c0[i] + (c1[i] - c0[i])*t) for i in range(3))
def dark(c, k=0.6): return tuple(int(v*k) for v in c)
def lite(c, k=0.35): return tuple(int(v + (255 - v)*k) for v in c)
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

class C:
    """A little canvas in 0..1 coordinates (y down), drawn 4x too big and shrunk, that can wrap round its edges."""
    def __init__(s, w, h=None, bg=(255, 255, 255), ss=4, wrap=True):
        s.w, s.h, s.ss, s.wrap = w, h or w, ss, wrap
        s.W, s.H = s.w*ss, s.h*ss
        s.im = Image.new("RGB", (s.W, s.H), bg); s.d = ImageDraw.Draw(s.im)
    def offs(s): return [(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)] if s.wrap else [(0, 0)]
    def lw(s, v): return max(1, int(round(v*s.W)))
    def poly(s, pts, fill, out=None, lw=0.0):
        for (ox, oy) in s.offs():
            P = [((x + ox)*s.W, (y + oy)*s.H) for (x, y) in pts]
            s.d.polygon(P, fill=fill)
            if out: s.d.line(P + [P[0]], fill=out, width=s.lw(lw), joint="curve")
    def rect(s, x0, y0, x1, y1, fill, out=None, lw=0.0, r=0.0):
        for (ox, oy) in s.offs():
            box = [(x0 + ox)*s.W, (y0 + oy)*s.H, (x1 + ox)*s.W - 1, (y1 + oy)*s.H - 1]
            if box[2] < box[0] or box[3] < box[1]: continue
            s.d.rounded_rectangle(box, radius=r*s.W, fill=fill, outline=out, width=s.lw(lw) if out else 0)
    def ell(s, cx, cy, rx, ry, fill, out=None, lw=0.0):
        for (ox, oy) in s.offs():
            s.d.ellipse([(cx - rx + ox)*s.W, (cy - ry + oy)*s.H, (cx + rx + ox)*s.W, (cy + ry + oy)*s.H], fill=fill, outline=out, width=s.lw(lw) if out else 0)
    def line(s, pts, fill, lw):
        for (ox, oy) in s.offs():
            s.d.line([((x + ox)*s.W, (y + oy)*s.H) for (x, y) in pts], fill=fill, width=s.lw(lw), joint="curve")
    def arc(s, cx, cy, rx, ry, a0, a1, fill, lw):
        for (ox, oy) in s.offs():
            s.d.arc([(cx - rx + ox)*s.W, (cy - ry + oy)*s.H, (cx + rx + ox)*s.W, (cy + ry + oy)*s.H], a0, a1, fill=fill, width=s.lw(lw))
    def text(s, x, y, t, px, fill, anchor="mm"):
        s.d.text((x*s.W, y*s.H), t, font=font(px*s.H), fill=fill, anchor=anchor)
    def done(s): return s.im.resize((s.w, s.h), Image.LANCZOS)

def tnoise(size, cells, seed):
    """soft tileable noise, 0..1"""
    r = np.random.RandomState(seed).rand(cells, cells).astype(np.float32)
    im = Image.fromarray((np.tile(r, (3, 3))*255).astype(np.uint8)).resize((size*3, size*3), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32)[size:size*2, size:size*2]/255
def shade(im, amount=0.12, cells=5, seed=1):
    """big soft light and dark patches so a flat picture looks hand painted"""
    a = np.asarray(im, dtype=np.float32); n = tnoise(im.size[0], cells, seed)
    if im.size[1] != im.size[0]: n = np.asarray(Image.fromarray((n*255).astype(np.uint8)).resize(im.size), dtype=np.float32)/255
    a = a*(1 + (n[..., None] - 0.5)*2*amount)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

# ------------------------------------------------------------------ painters: tiles that take the model's colour (light greys)
def p_leaves(n):
    R = random.Random(11); c = C(n, bg=g(0.74, 0.94, 1.0))
    L = [(R.random(), R.random(), 0.075 + R.random()*0.06) for i in range(46)]
    for (x, y, r) in sorted(L, key=lambda t: t[1]):
        v = 0.86 + R.random()*0.14
        c.ell(x, y + r*0.22, r, r*0.86, g(0.62, 0.92, 1.0))                       # soft shadow under each clump
        c.ell(x, y, r, r*0.86, g(v, 1.0, 0.93), g(0.6, 0.92, 1.0), 0.007)
        c.arc(x, y, r*0.66, r*0.52, 195, 300, g(1.0, 1.0, 0.84), 0.012)
        for k in range(3):
            a = R.random()*6.28; c.ell(x + math.cos(a)*r*0.45, y + math.sin(a)*r*0.4, r*0.16, r*0.12, g(v*0.9, 0.96, 1.0))
    return c.done()
def p_pine(n):
    R = random.Random(5); c = C(n, bg=g(0.62, 0.92, 1.0))
    rows = 8
    for j in range(rows + 1):
        y0 = j/rows
        for i in range(10):
            x = (i + (0.5 if j % 2 else 0) + R.random()*0.3)/10; w = 0.075; h = 1.25/rows
            v = 0.75 + R.random()*0.22
            c.poly([(x - w, y0), (x + w, y0), (x + w*0.2, y0 + h*0.75), (x, y0 + h), (x - w*0.2, y0 + h*0.75)], g(v, 1.0, 0.95), g(0.48, 0.9, 1.0), 0.007)
            c.line([(x, y0 + 0.01), (x, y0 + h*0.7)], g(v*0.8, 1.0, 0.95), 0.006)
    return c.done()
def p_bark(n):   # n wide, 2n high
    R = random.Random(3); c = C(n, n*2, bg=g(0.8, 1.02, 0.96))
    for i in range(9):
        x = (i + 0.5)/9; pts = []
        for k in range(13): pts.append((x + math.sin(k*1.7 + i)*0.025 + (R.random() - 0.5)*0.02, k/12))
        pts[-1] = (pts[0][0], 1.0)
        c.line(pts, g(0.48, 1.0, 0.92), 0.022)
        c.line([(px + 0.03, py) for (px, py) in pts], g(0.95), 0.012)
    for i in range(4):
        x, y = R.random(), R.random()
        c.ell(x, y, 0.07, 0.035, g(0.6), g(0.42), 0.012); c.ell(x, y, 0.03, 0.013, g(0.45))
    return c.done()
def p_wood(n):   # vertical planks
    R = random.Random(8); c = C(n, bg=g(0.86, 1.0, 0.95)); k = 4
    for i in range(k):
        x0 = i/k; v = 0.8 + R.random()*0.16
        c.rect(x0, -0.01, x0 + 1/k, 1.01, g(v, 1.0, 0.95))
        for j in range(3):
            xx = x0 + (0.2 + 0.3*j + R.random()*0.1)/k
            c.line([(xx + math.sin(t*5 + i + j)*0.008, t/10) for t in range(11)], g(v*0.82), 0.007)
        if R.random() < 0.8:
            cx, cy = x0 + 0.5/k, R.random(); c.ell(cx, cy, 0.03, 0.045, g(v*0.8), g(v*0.62), 0.008)
        c.rect(x0 - 0.008, -0.01, x0 + 0.008, 1.01, g(0.42))
        c.rect(x0 + 0.008, -0.01, x0 + 0.02, 1.01, g(0.98))
        for yy in (0.06, 0.56): c.ell(x0 + 0.5/k, yy, 0.012, 0.012, g(0.4))
    return c.done()
def p_stone(n):
    R = random.Random(21); c = C(n, bg=g(0.5)); rows = 5; h = 1/rows
    for j in range(rows):
        x = R.random()*0.3
        x0 = x
        while x < x0 + 1 - 0.001:
            w = min(0.2 + R.random()*0.2, x0 + 1 - x)
            if x0 + 1 - (x + w) < 0.12: w = x0 + 1 - x
            v = 0.74 + R.random()*0.22
            c.rect(x + 0.012, j*h + 0.012, x + w - 0.012, (j + 1)*h - 0.012, g(v, 1.0 + (R.random() - 0.5)*0.06, 0.97), g(0.42), 0.008, r=0.02)
            c.line([(x + 0.035, j*h + 0.035), (x + w - 0.05, j*h + 0.035)], g(1.0), 0.008)
            if R.random() < 0.3: c.line([(x + w*0.4, j*h + h*0.4), (x + w*0.55, j*h + h*0.6), (x + w*0.5, j*h + h*0.8)], g(0.55), 0.006)
            x += w
    return c.done()
def p_metal(n):
    c = C(n, bg=g(0.88, 0.98, 1.02))
    for i in range(2):
        for j in range(2):
            x0, y0 = i/2, j/2
            c.rect(x0 + 0.012, y0 + 0.012, x0 + 0.488, y0 + 0.488, g(0.86 + 0.08*((i + j) % 2), 0.98, 1.02), g(0.55), 0.008)
            c.line([(x0 + 0.06, y0 + 0.4), (x0 + 0.3, y0 + 0.08)], g(1.0), 0.03)
            for (dx, dy) in ((0.05, 0.05), (0.45, 0.05), (0.05, 0.45), (0.45, 0.45)): c.ell(x0 + dx, y0 + dy, 0.014, 0.014, g(0.5))
    return c.done()
def p_hay(n):
    R = random.Random(2); c = C(n, bg=g(0.82, 1.03, 0.9))
    for i in range(420):
        x, y, a = R.random(), R.random(), (R.random() - 0.5)*0.9; l = 0.05 + R.random()*0.09; v = R.choice([0.55, 0.68, 0.98, 1.0, 0.9])
        c.line([(x, y), (x + math.cos(a)*l, y + math.sin(a)*l)], g(v, 1.04, 0.85), 0.012)
    return c.done()
def p_hayend(n):
    c = C(n, bg=g(0.86, 1.03, 0.9), wrap=False)
    pts = [(0.5 + math.cos(t*0.3)*t*0.0062, 0.5 + math.sin(t*0.3)*t*0.0062) for t in range(110)]
    c.line(pts, g(0.55, 1.04, 0.85), 0.03); c.line([(x + 0.012, y + 0.012) for (x, y) in pts], g(1.0, 1.02, 0.9), 0.012)
    return c.done()
def p_shingle(n):
    R = random.Random(4); c = C(n, bg=g(0.5)); rows = 6; h = 1/rows
    for j in range(rows + 1):
        for i in range(-1, 6):
            x = (i + (0.5 if j % 2 else 0))/5; v = 0.74 + R.random()*0.24
            c.rect(x + 0.008, j*h - h*0.15, x + 0.2 - 0.008, (j + 1)*h - 0.012, g(v), g(0.42), 0.008, r=0.02)
            c.line([(x + 0.03, (j + 1)*h - 0.04), (x + 0.17, (j + 1)*h - 0.04)], g(v*0.8), 0.008)
    return c.done()
def p_bricks(n):
    R = random.Random(6); c = C(n, bg=g(0.62, 1.0, 0.95)); rows = 8; h = 1/rows
    for j in range(rows):
        for i in range(-1, 5):
            x = (i + (0.5 if j % 2 else 0))/4; v = 0.78 + R.random()*0.2
            c.rect(x + 0.01, j*h + 0.01, x + 0.24, (j + 1)*h - 0.01, g(v, 1.0, 0.97), g(0.5), 0.006, r=0.012)
            c.line([(x + 0.03, j*h + 0.03), (x + 0.2, j*h + 0.03)], g(1.0), 0.008)
    return c.done()
def p_concrete(n):
    R = random.Random(9); c = C(n, bg=g(0.9))
    for i in range(60): c.ell(R.random(), R.random(), 0.008, 0.008, g(0.72))
    for i in range(30): c.ell(R.random(), R.random(), 0.012, 0.008, g(1.0))
    c.line([(0.1, 0.2), (0.25, 0.35), (0.3, 0.55)], g(0.66), 0.008); c.line([(0.7, 0.6), (0.8, 0.75), (0.95, 0.8)], g(0.66), 0.008)
    return shade(c.done(), 0.06, 4, 3)
def p_plaster(n):
    R = random.Random(13); c = C(n, bg=g(0.93))
    for j in range(2): c.rect(-0.01, j*0.5 - 0.006, 1.01, j*0.5 + 0.006, g(0.74)); c.rect(-0.01, j*0.5 + 0.006, 1.01, j*0.5 + 0.016, g(1.0))
    for i in range(2): c.rect(i*0.5 - 0.006, -0.01, i*0.5 + 0.006, 1.01, g(0.76))
    for i in range(26):
        x, y = R.random(), R.random(); c.line([(x, y), (x + 0.04, y + 0.004)], g(0.82), 0.006)
    return shade(c.done(), 0.07, 4, 7)
def p_metalroof(n):
    c = C(n, bg=g(0.86, 0.98, 1.02)); k = 6
    for i in range(k):
        x = i/k
        c.rect(x - 0.016, -0.01, x + 0.016, 1.01, g(0.6)); c.rect(x - 0.006, -0.01, x + 0.006, 1.01, g(1.0)); c.rect(x + 0.016, -0.01, x + 0.05, 1.01, g(0.76))
        for yy in (0.25, 0.75): c.ell(x + 0.085, yy, 0.012, 0.012, g(0.55))
    c.rect(-0.01, 0.49, 1.01, 0.5, g(0.7))
    return shade(c.done(), 0.05, 3, 2)
def p_corrugated(n):
    a = np.zeros((n, n, 3), np.float32); x = np.arange(n)/n
    w = 0.78 + 0.2*np.sin(x*2*math.pi*8); w[(np.sin(x*2*math.pi*8 + 2.0) > 0.92)] = 0.5
    a[:] = (w*255)[None, :, None]
    return Image.fromarray(a.astype(np.uint8))
def p_tar(n):
    R = random.Random(17); c = C(n, bg=g(0.82))
    for i in range(160): c.ell(R.random(), R.random(), 0.01, 0.01, g(R.choice([0.6, 0.68, 0.98])))
    c.line([(0, 0.5), (1, 0.5)], g(0.62), 0.012); c.line([(0.5, 0), (0.5, 1)], g(0.62), 0.012)
    return c.done()
def p_cloth(n):
    a = np.zeros((n, n), np.float32) + 0.9; i = np.arange(n)
    a[(i % 8) < 1, :] -= 0.14; a[:, (i % 8) < 1] -= 0.14
    return Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)).convert("RGB")
def p_rock(n):
    R = random.Random(31); c = C(n, bg=g(0.82))
    for i in range(9):
        x, y = R.random(), R.random(); r = 0.1 + R.random()*0.1
        c.poly([(x + math.cos(a)*r*(0.8 + 0.3*R.random()), y + math.sin(a)*r*(0.7 + 0.3*R.random())) for a in [k*math.pi/4 for k in range(8)]], g(0.8 + R.random()*0.18), g(0.52), 0.01)
    for i in range(30): c.ell(R.random(), R.random(), 0.01, 0.01, g(0.6))
    return c.done()
def p_fur(n):
    R = random.Random(19); c = C(n, bg=g(0.9))
    for i in range(260):
        x, y = R.random(), R.random(); c.line([(x, y), (x + 0.01, y + 0.05)], g(R.choice([0.7, 0.78, 1.0])), 0.008)
    return c.done()
def p_snowball(n):
    R = random.Random(23); c = C(n, bg=(238, 244, 252))
    for i in range(30): c.ell(R.random(), R.random(), 0.05, 0.035, (255, 255, 255))
    for i in range(22): c.arc(R.random(), R.random(), 0.05, 0.035, 20, 160, (196, 212, 236), 0.01)
    return c.done()
def p_panel(n):  # space-station hull panel
    c = C(n, bg=g(0.9, 0.98, 1.03))
    c.rect(0.02, 0.02, 0.98, 0.98, g(0.92, 0.98, 1.03), g(0.55), 0.012)
    c.rect(0.1, 0.12, 0.55, 0.42, g(0.8, 0.98, 1.05), g(0.55), 0.01); c.rect(0.64, 0.12, 0.9, 0.24, g(1.0), g(0.6), 0.008)
    for i in range(4): c.rect(0.14 + i*0.1, 0.6, 0.2 + i*0.1, 0.86, g(0.66), None)
    for (x, y) in ((0.06, 0.06), (0.94, 0.06), (0.06, 0.94), (0.94, 0.94), (0.5, 0.06), (0.5, 0.94)): c.ell(x, y, 0.016, 0.016, g(0.5))
    c.line([(0.62, 0.9), (0.9, 0.5)], g(1.0), 0.03)
    return c.done()
def p_chrome(n):
    a = np.zeros((n, n, 3), np.float32); y = np.arange(n)/n
    v = np.where(y < 0.35, 1.0, np.where(y < 0.5, 0.78, np.where(y < 0.8, 0.9, 0.62)))
    a[:] = (v*255)[:, None, None]; a[..., 2] = np.minimum(255, a[..., 2]*1.04)
    return Image.fromarray(a.astype(np.uint8))
def p_rings(n):
    c = C(n, bg=g(0.9, 1.02, 0.92), wrap=False)
    for i in range(6): c.ell(0.5 + i*0.006, 0.5, 0.46 - i*0.075, 0.46 - i*0.075, g(0.94 - 0.03*(i % 2), 1.02, 0.9), g(0.6), 0.012)
    c.line([(0.5, 0.5), (0.8, 0.3)], g(0.55), 0.01); c.line([(0.5, 0.5), (0.3, 0.75)], g(0.55), 0.01)
    return c.done()
def p_crate(n):
    c = C(n, bg=g(0.86, 1.02, 0.94), wrap=False)
    c.rect(0.02, 0.02, 0.98, 0.98, g(0.82, 1.02, 0.94), g(0.45), 0.02)
    for i in range(1, 4): c.line([(0.14, i*0.25), (0.86, i*0.25)], g(0.6), 0.012)
    c.rect(0.02, 0.02, 0.98, 0.14, g(0.96, 1.02, 0.94), g(0.45), 0.02); c.rect(0.02, 0.86, 0.98, 0.98, g(0.96, 1.02, 0.94), g(0.45), 0.02)
    c.rect(0.02, 0.02, 0.14, 0.98, g(0.96, 1.02, 0.94), g(0.45), 0.02); c.rect(0.86, 0.02, 0.98, 0.98, g(0.96, 1.02, 0.94), g(0.45), 0.02)
    c.line([(0.16, 0.16), (0.84, 0.84)], g(0.98), 0.07); c.line([(0.16, 0.16), (0.84, 0.84)], g(0.5), 0.012)
    return c.done()
def p_grass(n):
    R = random.Random(41); c = C(n, bg=g(0.86, 0.97, 1.0))
    for i in range(70):
        x, y = R.random(), R.random(); v = R.choice([0.62, 0.7, 1.0])
        for k in (-1, 0, 1): c.line([(x, y), (x + k*0.025, y - 0.05)], g(v, 0.98, 0.9), 0.01)
    return c.done()
def p_awning(n):   # stripes in the model's colour and cream, with a scalloped bottom edge
    c = C(n, bg=(255, 255, 255)); k = 5
    for i in range(k):
        x0 = i/k
        c.rect(x0 + 0.5/k, -0.01, x0 + 1/k, 1.01, (150, 150, 150))
        c.line([(x0, 0), (x0, 1)], (110, 110, 110), 0.008); c.line([(x0 + 0.5/k, 0), (x0 + 0.5/k, 1)], (120, 120, 120), 0.008)
    c.rect(-0.01, 0.0, 1.01, 0.06, (120, 120, 120))
    return c.done()
def p_vanside(n, van=True):   # n*2 wide, n high: door lines, handles and wheel arches on white, the paint colours it
    c = C(n*2, n, bg=g(1.0), wrap=False)
    c.rect(0, 0.0, 1, 0.1, g(0.9)); c.rect(0, 0.88, 1, 1, g(0.72))                      # shine on top, shadow under
    c.line([(0, 0.11), (1, 0.11)], g(0.74), 0.006)
    xs = (0.36, 0.6, 0.86) if van else (0.42, 0.68)
    for x in xs: c.line([(x, 0.06), (x, 0.84)], g(0.55), 0.007); c.line([(x + 0.006, 0.06), (x + 0.006, 0.84)], g(0.9), 0.004)
    for x in xs[:2]: c.rect(x + 0.02, 0.2, x + 0.075, 0.27, g(0.78), g(0.45), 0.004, r=0.01)
    for x in ((0.18, 0.82) if van else (0.19, 0.81)):                                       # wheel arches
        c.ell(x, 1.0, 0.125, 0.62, g(0.3), g(0.2), 0.008); c.arc(x, 1.0, 0.14, 0.7, 180, 360, g(0.6), 0.008)
    c.line([(0.02, 0.6), (0.98, 0.6)], g(0.8), 0.006)
    if van: c.ell(0.93, 0.42, 0.018, 0.07, g(0.82), g(0.5), 0.004)                       # petrol cap
    return c.done()
def p_carside(n): return p_vanside(n, False)

# ------------------------------------------------------------------ painters: full-colour pictures
OUT = (38, 34, 48)
def p_white(n): return Image.new("RGB", (n, n), (255, 255, 255))
def _glass(c, x0, y0, x1, y1, col=(126, 200, 240), lit=False):
    top, bot = (lite(col, 0.45), col) if not lit else ((255, 236, 150), (255, 200, 90))
    n = 8
    for i in range(n): c.rect(x0, y0 + (y1 - y0)*i/n, x1, y0 + (y1 - y0)*(i + 1)/n + 0.002, mix(top, bot, i/(n - 1)))
    w = x1 - x0
    if not lit:
        c.poly([(x0 + w*0.1, y1), (x0 + w*0.55, y0), (x0 + w*0.75, y0), (x0 + w*0.3, y1)], lite(col, 0.7))
        c.poly([(x0 + w*0.5, y1), (x0 + w*0.86, y0 + (y1 - y0)*0.2), (x0 + w*0.92, y0 + (y1 - y0)*0.2), (x0 + w*0.58, y1)], lite(col, 0.7))
def p_win_house(n):
    c = C(n, bg=(250, 248, 240), wrap=False)
    c.rect(0, 0, 1, 1, (250, 248, 240), OUT, 0.03)
    _glass(c, 0.1, 0.1, 0.9, 0.84)
    c.poly([(0.1, 0.1), (0.42, 0.1), (0.2, 0.6), (0.1, 0.66)], (255, 226, 190), dark((255, 226, 190), 0.7), 0.012)
    c.poly([(0.9, 0.1), (0.58, 0.1), (0.8, 0.6), (0.9, 0.66)], (255, 226, 190), dark((255, 226, 190), 0.7), 0.012)
    c.rect(0.47, 0.1, 0.53, 0.84, (250, 248, 240), OUT, 0.01); c.rect(0.1, 0.44, 0.9, 0.5, (250, 248, 240), OUT, 0.01)
    c.rect(0.1, 0.1, 0.9, 0.84, None, OUT, 0.02)
    c.rect(0.02, 0.84, 0.98, 0.98, (232, 226, 210), OUT, 0.02)
    c.rect(0.2, 0.74, 0.8, 0.86, (176, 96, 60), OUT, 0.015)
    for i in range(5): c.ell(0.26 + i*0.12, 0.72, 0.06, 0.06, (240, 90, 120) if i % 2 else (90, 190, 90), OUT, 0.01)
    return c.done()
def p_win_shop(n):
    c = C(n, bg=(240, 232, 214), wrap=False)
    c.rect(0, 0, 1, 1, (240, 232, 214), OUT, 0.03)
    _glass(c, 0.12, 0.14, 0.88, 0.88, (110, 170, 220))
    c.rect(0.12, 0.14, 0.88, 0.3, (70, 110, 90), OUT, 0.012)                 # a rolled blind
    c.rect(0.12, 0.5, 0.88, 0.55, (240, 232, 214), OUT, 0.01); c.rect(0.475, 0.14, 0.525, 0.88, (240, 232, 214), OUT, 0.01)
    c.rect(0.12, 0.14, 0.88, 0.88, None, OUT, 0.02)
    c.rect(0.03, 0.03, 0.97, 0.12, (214, 200, 170), OUT, 0.02); c.rect(0.03, 0.88, 0.97, 0.97, (214, 200, 170), OUT, 0.02)
    return c.done()
def p_win_school(n):
    c = C(n, bg=(244, 244, 238), wrap=False)
    c.rect(0, 0, 1, 1, (244, 244, 238), OUT, 0.03)
    _glass(c, 0.08, 0.1, 0.92, 0.9, (120, 190, 235))
    for i in range(1, 3): c.rect(0.08 + i*0.28 - 0.02, 0.1, 0.08 + i*0.28 + 0.02, 0.9, (244, 244, 238), OUT, 0.008)
    c.rect(0.08, 0.36, 0.92, 0.41, (244, 244, 238), OUT, 0.008)
    for i, col in enumerate([(255, 210, 60), (240, 90, 90), (90, 200, 120)]):                # paper cut-outs stuck inside
        c.ell(0.2 + i*0.28, 0.66, 0.07, 0.07, col, OUT, 0.01)
    c.rect(0.08, 0.1, 0.92, 0.9, None, OUT, 0.02)
    return c.done()
def p_win_arch(n):
    c = C(n, bg=(246, 244, 236), wrap=False)
    c.rect(0, 0, 1, 1, (246, 244, 236), OUT, 0.03)
    cols = [(240, 90, 90), (255, 200, 60), (90, 170, 240), (120, 210, 120), (190, 120, 230)]
    c.ell(0.5, 0.42, 0.36, 0.36, cols[2], OUT, 0.02); c.rect(0.14, 0.42, 0.86, 0.94, cols[2], None)
    for i in range(5): c.rect(0.14 + i*0.144, 0.42, 0.14 + (i + 1)*0.144, 0.94, cols[i], OUT, 0.012)
    for i in range(5):
        a0 = 180 + i*36; c.d.pieslice([0.14*c.W, 0.06*c.H, 0.86*c.W, 0.78*c.H], a0, a0 + 36, fill=cols[(i + 2) % 5], outline=OUT, width=c.lw(0.012))
    c.ell(0.5, 0.42, 0.1, 0.1, (255, 240, 170), OUT, 0.015)
    c.rect(0.1, 0.92, 0.9, 0.99, (220, 214, 200), OUT, 0.02)
    return c.done()
def p_win_lit(n):
    c = C(n, bg=(250, 240, 214), wrap=False)
    c.rect(0, 0, 1, 1, (250, 240, 214), OUT, 0.03); _glass(c, 0.1, 0.1, 0.9, 0.9, lit=True)
    c.rect(0.47, 0.1, 0.53, 0.9, (250, 240, 214), OUT, 0.01); c.rect(0.1, 0.47, 0.9, 0.53, (250, 240, 214), OUT, 0.01)
    c.rect(0.1, 0.1, 0.9, 0.9, None, OUT, 0.02)
    return c.done()
def p_door_wood(n):    # light, so the model's colour paints it
    c = C(n, bg=g(0.96), wrap=False)
    c.rect(0, 0, 1, 1, g(0.7), OUT, 0.03); c.rect(0.08, 0.06, 0.92, 1.0, g(0.98), OUT, 0.02)
    for (y0, y1) in ((0.12, 0.42), (0.5, 0.92)):
        for (x0, x1) in ((0.16, 0.46), (0.54, 0.84)):
            c.rect(x0, y0, x1, y1, g(0.86), g(0.55), 0.015); c.line([(x0 + 0.03, y0 + 0.03), (x1 - 0.03, y0 + 0.03)], g(1.0), 0.012)
    _glass(c, 0.18, 0.14, 0.44, 0.4); _glass(c, 0.56, 0.14, 0.82, 0.4)
    c.ell(0.84, 0.56, 0.04, 0.04, (255, 214, 80), OUT, 0.012)
    return c.done()
def p_door_glass(n):
    c = C(n, bg=(70, 80, 100), wrap=False)
    c.rect(0, 0, 1, 1, (70, 80, 100), OUT, 0.03)
    for (x0, x1) in ((0.07, 0.48), (0.52, 0.93)):
        _glass(c, x0, 0.08, x1, 0.94, (120, 196, 240)); c.rect(x0, 0.08, x1, 0.94, None, OUT, 0.02)
        c.rect(x0, 0.52, x1, 0.57, (70, 80, 100), None)
    c.rect(0.4, 0.44, 0.44, 0.66, (240, 240, 240), OUT, 0.008); c.rect(0.56, 0.44, 0.6, 0.66, (240, 240, 240), OUT, 0.008)
    return c.done()
def p_door_barn(n):    # red planks with a white frame and X brace
    red = (198, 50, 40); c = C(n, bg=red, wrap=False)
    for i in range(8): c.line([(i/8 + 0.06, 0), (i/8 + 0.06, 1)], dark(red, 0.72), 0.008)
    for (x0, x1) in ((0.0, 0.5), (0.5, 1.0)):
        c.line([(x0 + 0.05, 0.05), (x1 - 0.05, 0.95)], (252, 250, 244), 0.07); c.line([(x1 - 0.05, 0.05), (x0 + 0.05, 0.95)], (252, 250, 244), 0.07)
        c.rect(x0 + 0.015, 0.015, x1 - 0.015, 0.985, None, (252, 250, 244), 0.06)
        c.rect(x0, 0, x1, 1, None, OUT, 0.012)
    c.rect(0.45, 0.46, 0.55, 0.54, (60, 60, 70), OUT, 0.008)
    return c.done()
def p_door_garage(n):
    c = C(n, bg=(58, 52, 50), wrap=False)
    c.rect(0, 0, 1, 1, (36, 32, 34), OUT, 0.03)
    # a dark workshop seen through the open door: shelves, a tool board and a light
    c.rect(0.06, 0.2, 0.94, 1.0, (52, 46, 48)); c.poly([(0.3, 0.05), (0.7, 0.05), (0.94, 1.0), (0.06, 1.0)], (86, 76, 66))
    c.ell(0.5, 0.08, 0.1, 0.05, (255, 236, 150), OUT, 0.01)
    for y in (0.36, 0.56): c.rect(0.08, y, 0.36, y + 0.03, (150, 110, 70), OUT, 0.008)
    for i, col in enumerate([(216, 64, 46), (58, 120, 200), (255, 198, 26), (76, 175, 58)]): c.rect(0.1 + i*0.065, 0.27 + (i % 2)*0.03, 0.15 + i*0.065, 0.36, col, OUT, 0.006)
    c.rect(0.62, 0.3, 0.92, 0.62, (120, 126, 140), OUT, 0.01)
    for i in range(4): c.line([(0.67 + i*0.065, 0.36), (0.67 + i*0.065, 0.56)], (220, 224, 230), 0.014)
    c.ell(0.5, 0.92, 0.3, 0.07, (40, 36, 38))
    for i in range(1, 4): c.rect(0, 0.05*i - 0.05, 1, 0.05*i - 0.012, (190, 196, 204), OUT, 0.006)   # the rolled-up door
    return c.done()
def p_grille(n):
    c = C(n, bg=(34, 34, 42), wrap=False)
    c.rect(0, 0, 1, 1, (34, 34, 42), (200, 204, 212), 0.06, r=0.1)
    for i in range(1, 6): c.rect(0.1, i*0.155, 0.9, i*0.155 + 0.06, (190, 196, 206), OUT, 0.008)
    c.ell(0.5, 0.5, 0.14, 0.2, (255, 198, 26), OUT, 0.02)
    return c.done()
def p_headlight(n):
    c = C(n, bg=(255, 246, 200), wrap=False)
    c.rect(0, 0, 1, 1, (216, 220, 228), OUT, 0.04, r=0.2)
    c.ell(0.5, 0.5, 0.4, 0.4, (255, 250, 214), OUT, 0.03); c.ell(0.5, 0.5, 0.2, 0.2, (255, 255, 255), (255, 226, 130), 0.03)
    for a in range(0, 360, 45): c.line([(0.5 + math.cos(math.radians(a))*0.24, 0.5 + math.sin(math.radians(a))*0.24), (0.5 + math.cos(math.radians(a))*0.36, 0.5 + math.sin(math.radians(a))*0.36)], (255, 226, 130), 0.02)
    return c.done()
def p_taillight(n):
    c = C(n, bg=(210, 40, 36), wrap=False)
    c.rect(0, 0, 1, 1, (210, 40, 36), OUT, 0.05, r=0.15)
    c.rect(0.12, 0.12, 0.88, 0.5, (255, 96, 80), None, r=0.08); c.rect(0.12, 0.62, 0.88, 0.86, (255, 176, 60), OUT, 0.02, r=0.06)
    c.line([(0.2, 0.42), (0.5, 0.18)], (255, 190, 180), 0.05)
    return c.done()
def p_plate(n):
    c = C(n, bg=(250, 250, 244), wrap=False)
    c.rect(0, 0, 1, 1, (250, 250, 244), OUT, 0.05, r=0.1); c.rect(0.06, 0.08, 0.94, 0.3, (58, 120, 200), None, r=0.04)
    c.text(0.5, 0.19, "FAMILY TAXI", 0.085, (255, 255, 255)); c.text(0.5, 0.63, "MACK 1", 0.17, (40, 44, 70))
    return c.done()
def p_tire(n):
    c = C(n, bg=(30, 30, 36), wrap=False)
    c.ell(0.5, 0.5, 0.5, 0.5, (38, 38, 46), (16, 16, 20), 0.03)
    for a in range(0, 360, 20): c.line([(0.5 + math.cos(math.radians(a))*0.43, 0.5 + math.sin(math.radians(a))*0.43), (0.5 + math.cos(math.radians(a))*0.5, 0.5 + math.sin(math.radians(a))*0.5)], (16, 16, 20), 0.025)
    c.arc(0.5, 0.5, 0.4, 0.4, 0, 360, (70, 70, 82), 0.015)
    c.ell(0.5, 0.5, 0.3, 0.3, (60, 60, 70), (16, 16, 20), 0.02)
    return c.done()
def p_hub(n):          # light: the wheel colour from the garage paints it
    c = C(n, bg=g(0.3), wrap=False)
    c.ell(0.5, 0.5, 0.5, 0.5, g(0.96), g(0.35), 0.05)
    for a in range(0, 360, 72):
        r = math.radians(a + 36); c.ell(0.5 + math.cos(r)*0.27, 0.5 + math.sin(r)*0.27, 0.1, 0.1, g(0.28), g(0.2), 0.012)
    c.ell(0.5, 0.5, 0.11, 0.11, g(0.8), g(0.35), 0.03); c.arc(0.5, 0.5, 0.42, 0.42, 200, 290, g(1.0), 0.03)
    return c.done()
def p_tread(n):
    c = C(n, bg=(34, 34, 42))
    for i in range(8):
        y = i/8
        c.line([(0.0, y), (0.25, y + 0.06), (0.5, y), (0.75, y + 0.06), (1.0, y)], (14, 14, 18), 0.03)
    c.rect(-0.01, -0.01, 0.06, 1.01, (20, 20, 26)); c.rect(0.94, -0.01, 1.01, 1.01, (20, 20, 26))
    return c.done()
def p_checker(n):      # 16 x 2 checks squeezed into the square (it is stretched along the van's side)
    a = np.zeros((n, n, 3), np.uint8); xs = (np.arange(n)*16//n); ys = (np.arange(n)*2//n)
    a[((xs[None, :] + ys[:, None]) % 2) == 0] = (250, 250, 246); a[((xs[None, :] + ys[:, None]) % 2) == 1] = (24, 24, 30)
    return Image.fromarray(a)
def p_carglass(n):
    c = C(n, bg=(40, 60, 96), wrap=False)
    _glass(c, 0, 0, 1, 1, (60, 96, 150)); c.rect(0, 0, 1, 1, None, (26, 30, 44), 0.05)
    return c.done()
def p_cowspots(n):
    R = random.Random(77); c = C(n, bg=(250, 248, 244))
    for i in range(7):
        x, y = R.random(), R.random(); r = 0.1 + R.random()*0.09
        c.poly([(x + math.cos(a)*r*(0.7 + 0.5*R.random()), y + math.sin(a)*r*(0.7 + 0.5*R.random())) for a in [k*math.pi/5 for k in range(10)]], (36, 34, 40))
    return c.done()
def p_hazard(n):       # light diagonal stripes
    a = np.zeros((n, n), np.float32); i = np.arange(n)
    a[:] = np.where(((i[None, :] + i[:, None])*4//n) % 2 == 0, 1.0, 0.25)
    return Image.fromarray((a*255).astype(np.uint8)).convert("RGB")
def p_net(n):
    c = C(n, bg=(196, 206, 218))
    for i in range(8): c.line([(i/8, 0), (i/8, 1)], (250, 250, 250), 0.02); c.line([(0, i/8), (1, i/8)], (250, 250, 250), 0.02)
    return c.done()
def p_zebra(n):        # crosswalk bars on asphalt (bars run along v)
    c = C(n, bg=(66, 68, 78))
    for i in range(4): c.rect(i/4 + 0.03, -0.01, i/4 + 0.15, 1.01, (240, 240, 236))
    R = random.Random(3)
    for i in range(50): c.ell(R.random(), R.random(), 0.012, 0.012, (66, 68, 78))
    return c.done()
def p_stopbar(n):
    c = C(n, bg=(240, 240, 236)); R = random.Random(9)
    for i in range(40): c.ell(R.random(), R.random(), 0.014, 0.014, (120, 122, 130))
    return c.done()
def p_pizza(n):
    R = random.Random(12); c = C(n, bg=(248, 196, 84))
    for i in range(9):
        x, y = R.random(), R.random(); c.ell(x, y, 0.09, 0.09, (206, 58, 44), (140, 30, 26), 0.015); c.ell(x - 0.03, y - 0.03, 0.02, 0.02, (236, 110, 90))
    for i in range(14): c.ell(R.random(), R.random(), 0.03, 0.02, (255, 226, 130))
    for i in range(8): c.ell(R.random(), R.random(), 0.02, 0.03, (90, 160, 70))
    return c.done()
def p_foam(n):
    R = random.Random(14); c = C(n, bg=(150, 214, 250))
    for i in range(14):
        x = R.random(); c.line([(x, 0), (x + 0.02, 0.5), (x, 1)], (236, 250, 255), 0.03)
    for i in range(10): x = R.random(); c.line([(x, 0), (x, 1)], (110, 186, 240), 0.012)
    return c.done()
def p_taxi(n):
    c = C(n, bg=(255, 225, 74), wrap=False)
    c.rect(0, 0, 1, 1, (255, 225, 74), (30, 30, 36), 0.06, r=0.1); c.text(0.5, 0.52, "TAXI", 0.33, (30, 30, 36))
    return c.done()
def p_busside(n):
    c = C(n, bg=(255, 255, 255), wrap=False)
    c.rect(0, 0.3, 1, 0.42, (40, 40, 46)); c.rect(0, 0.78, 1, 0.86, (40, 40, 46)); c.text(0.5, 0.6, "SCHOOL BUS", 0.125, (40, 40, 46))
    return c.done()
def p_vent(n):
    c = C(n, bg=(170, 178, 190), wrap=False)
    c.rect(0, 0, 1, 1, (170, 178, 190), OUT, 0.04)
    for i in range(5): c.rect(0.12, 0.14 + i*0.16, 0.88, 0.22 + i*0.16, (84, 90, 104), OUT, 0.01)
    return c.done()
def p_lamp(n):
    c = C(n, bg=(255, 243, 192), wrap=False)
    for i in range(4): c.line([(0.5 + (i - 1.5)*0.3, 0), (0.5 + (i - 1.5)*0.3, 1)], (60, 56, 60), 0.04)
    c.line([(0, 0.5), (1, 0.5)], (60, 56, 60), 0.04); c.ell(0.5, 0.5, 0.16, 0.16, (255, 255, 240))
    return c.done()

# ------------------------------------------------------------------ painters: bigger tiling ground textures
def p_soy(n):          # rows of low bushy plants on dark soil (rows run along v)
    R = random.Random(51); c = C(n, bg=(96, 66, 44)); rows = 6
    for i in range(160): c.ell(R.random(), R.random(), 0.012, 0.008, R.choice([(78, 52, 36), (120, 86, 58)]))
    for r in range(rows):
        x = (r + 0.5)/rows
        c.rect(x - 0.062, -0.01, x + 0.062, 1.01, (52, 122, 44))
        L = [(x + (R.random() - 0.5)*0.07, R.random(), 0.034 + R.random()*0.02) for i in range(46)]
        for (px, py, pr) in sorted(L, key=lambda t: t[1]):
            col = R.choice([(98, 184, 62), (120, 204, 74), (84, 166, 56)])
            c.ell(px, py, pr, pr*0.8, col, (40, 100, 40), 0.006); c.arc(px, py, pr*0.6, pr*0.45, 200, 300, (176, 232, 110), 0.007)
    return c.done()
def p_wheat(n):
    R = random.Random(52); c = C(n, bg=(226, 180, 72))
    for i in range(700):
        x, y = R.random(), R.random(); col = R.choice([(196, 148, 50), (240, 204, 96), (250, 222, 128), (206, 160, 60)])
        c.line([(x, y), (x + (R.random() - 0.5)*0.02, y - 0.05)], col, 0.008)
        if R.random() < 0.4: c.ell(x, y - 0.055, 0.007, 0.016, (255, 232, 150), (170, 124, 40), 0.004)
    return shade(c.done(), 0.08, 4, 5)
def p_plowed(n, dirt=None):
    R = random.Random(53); base = (150, 92, 58); c = C(n, bg=base); rows = 8
    for r in range(rows):
        x = r/rows
        c.rect(x, -0.01, x + 0.4/rows, 1.01, (104, 62, 40)); c.rect(x + 0.4/rows, -0.01, x + 0.55/rows, 1.01, (176, 116, 76))
        for i in range(14):
            y = R.random(); c.ell(x + (0.6 + R.random()*0.3)/rows, y, 0.012, 0.009, R.choice([(120, 74, 48), (188, 130, 88)]))
    return shade(c.done(), 0.08, 4, 9)
def p_bank(n):         # the sandy, pebbly edge of a creek
    R = random.Random(54); c = C(n, bg=(206, 178, 126))
    for i in range(90):
        x, y, r = R.random(), R.random(), 0.012 + R.random()*0.03; v = R.choice([(170, 164, 156), (196, 190, 180), (150, 140, 128), (222, 200, 150)])
        c.ell(x, y, r, r*0.75, v, dark(v, 0.6), 0.006); c.arc(x, y, r*0.6, r*0.4, 200, 300, lite(v, 0.5), 0.006)
    for i in range(18):
        x, y = R.random(), R.random()
        for k in (-1, 0, 1): c.line([(x, y), (x + k*0.02, y - 0.04)], (96, 170, 60), 0.008)
    return shade(c.done(), 0.07, 4, 4)
def p_pitch(n):        # a whole soccer field, n wide and n high (it is stretched over a 46 x 30 m field)
    c = C(n, bg=(88, 176, 64), wrap=False); k = 10
    for i in range(k):
        if i % 2: c.rect(i/k, 0, (i + 1)/k, 1, (104, 196, 76))
    Wt = (250, 250, 246); lw = 0.008
    c.rect(0.03, 0.045, 0.97, 0.955, None, Wt, lw); c.line([(0.5, 0.045), (0.5, 0.955)], Wt, lw)
    c.arc(0.5, 0.5, 0.09, 0.14, 0, 360, Wt, lw); c.ell(0.5, 0.5, 0.008, 0.012, Wt)
    for (x0, x1) in ((0.03, 0.16), (0.84, 0.97)):
        c.rect(x0, 0.27, x1, 0.73, None, Wt, lw)
    for (x0, x1) in ((0.03, 0.075), (0.925, 0.97)): c.rect(x0, 0.39, x1, 0.61, None, Wt, lw)
    return shade(c.done(), 0.05, 6, 8)

# ------------------------------------------------------------------ where each picture comes from
TINTED = set("leaves pine bark planks stone metal hay shingle bricks concrete corrugated tar fur rock tuft cloth panel".split())
PAINT = {'leaves': p_leaves, 'pine': p_pine, 'bark': p_bark, 'planks': p_wood, 'stone': p_stone, 'metal': p_metal, 'hay': p_hay, 'hayend': p_hayend, 'white': p_white,
         'win-house': p_win_house, 'win-shop': p_win_shop, 'win-school': p_win_school, 'win-arch': p_win_arch, 'door-wood': p_door_wood, 'door-glass': p_door_glass,
         'door-barn': p_door_barn, 'door-garage': p_door_garage, 'grille': p_grille, 'headlight': p_headlight, 'taillight': p_taillight, 'plate': p_plate, 'tire': p_tire,
         'hub': p_hub, 'tread': p_tread, 'checker': p_checker, 'vanside': p_vanside, 'carside': p_carside, 'carglass': p_carglass, 'awning': p_awning, 'concrete': p_concrete,
         'shingle': p_shingle, 'bricks': p_bricks, 'cowspots': p_cowspots, 'fur': p_fur, 'hazard': p_hazard, 'net': p_net, 'zebra': p_zebra, 'tar': p_tar,
         'corrugated': p_corrugated, 'pizza': p_pizza, 'foam': p_foam, 'panel': p_panel, 'chrome': p_chrome, 'rings': p_rings, 'taxi': p_taxi, 'win-lit': p_win_lit,
         'busside': p_busside, 'cloth': p_cloth, 'rock': p_rock, 'snowball': p_snowball, 'crate': p_crate, 'vent': p_vent, 'lamp': p_lamp, 'stopbar': p_stopbar, 'tuft': p_grass}
FILE = {'planks': 'wood'}                    # atlas tile -> the tex-<name>.png that replaces it
SHEETS = {'details-building.png': ['win-house', 'win-shop', 'win-school', 'win-arch', 'door-wood', 'door-glass', 'door-barn', 'door-garage'],
          'details-car.png': ['grille', 'headlight', 'taillight', 'plate', 'tire', 'hub', 'taxi', 'win-lit']}

def neutral(im):
    """a coloured tile from the art folder, turned into a light, nearly grey one so that the model's own colour can paint it
    (the drawn lines and shading stay, a little of the picture's own colour stays too)"""
    a = np.asarray(im.convert("RGB"), dtype=np.float32); n = a/a.reshape(-1, 3).mean(0)
    g = n.mean(2, keepdims=True); n = g + (n - g)*0.3
    return Image.fromarray(np.clip(n*212, 0, 255).astype(np.uint8))
def seamless(im, name=""):
    """ChatGPT's "seamless" tiles often are not quite: when the jump across the wrap-around edge is clearly bigger than
    between neighbours inside the picture, trim a strip off that side and cross-fade it into the opposite edge."""
    a = np.asarray(im, dtype=np.float32)
    for ax in (0, 1):
        inner = np.abs(np.diff(a, axis=ax)).mean()
        seam = np.abs(a.take(0, axis=ax) - a.take(-1, axis=ax)).mean()
        if seam > inner*1.7 + 0.5:
            n = a.shape[ax]; m = max(8, n//10)
            t = np.linspace(0, 1, m, dtype=np.float32).reshape((m, 1, 1) if ax == 0 else (1, m, 1))
            t = t*t*(3 - 2*t)
            head = a.take(range(0, m), axis=ax); tail = a.take(range(n - m, n), axis=ax); body = a.take(range(m, n - m), axis=ax)
            a = np.concatenate([head*t + tail*(1 - t), body], axis=ax)
            print("make_tex: tex-%s did not tile %s (edge %.1f, inside %.1f): blended" % (name, "top to bottom" if ax == 0 else "side to side", seam, inner))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def from_art(src, name):
    p = os.path.join(src, "tex-%s.png" % name)
    if not os.path.exists(p): return None
    im = Image.open(p).convert("RGB")
    if name != "pitch": im = im.crop((6, 6, im.width - 6, im.height - 6))        # ChatGPT sometimes leaves a pale line along an edge
    return im if name == "pitch" else seamless(im, name)
# the sheet pictures are whole little drawings on a see-through background; the kit wants each cell filled edge to edge:
# CROP keeps only part of a drawing (left, top, right, bottom as fractions of its outline), BG fills what is left see-through
CROP = {'door-barn': (0.06, 0.40, 0.94, 1.0), 'door-garage': (0.10, 0.36, 0.90, 1.0)}
BG = {'grille': (26, 28, 34), 'headlight': (196, 200, 206), 'taillight': (150, 22, 22), 'tire': (26, 26, 30), 'hub': (188, 192, 198), 'taxi': (250, 200, 40),
      'win-house': (244, 232, 206), 'win-school': (244, 232, 206), 'win-shop': (238, 226, 204), 'door-wood': (240, 228, 204)}
def from_sheet(src, tile):
    for fn, names in SHEETS.items():
        p = os.path.join(src, fn)
        if tile in names and os.path.exists(p):
            im = Image.open(p).convert("RGBA"); i = names.index(tile); cw, ch = im.width//4, im.height//2
            cell = im.crop(((i % 4)*cw, (i//4)*ch, (i % 4 + 1)*cw, (i//4 + 1)*ch))
            bb = cell.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
            if not bb: return None
            cell = cell.crop(bb)
            if tile in CROP:
                l, t, r, b = CROP[tile]; cell = cell.crop((int(l*cell.width), int(t*cell.height), int(r*cell.width), int(b*cell.height)))
            bg = Image.new("RGBA", cell.size, BG.get(tile, (255, 255, 255)) + (255,)); bg.alpha_composite(cell)
            return neutral(bg) if tile == 'door-wood' else bg.convert("RGB")      # the wooden door takes each building's own door colour
    return None

def build_atlas(src):
    S, CELL, PAD = AL.SIZE, AL.CELL, AL.PAD
    atlas = Image.new("RGB", (S, S), (255, 255, 255)); used = []
    for name, (cx, cy, cw, ch) in AL.TILES.items():
        w, h = cw*CELL - 2*PAD, ch*CELL - 2*PAD
        im = from_art(src, FILE.get(name, name)) or from_sheet(src, name)
        if im is not None:
            used.append(name)
            if name in TINTED: im = neutral(im)
            im = im.resize((w, h), Image.LANCZOS)
        else:
            fn = PAINT[name]; im = fn(CELL*ch if name == 'vanside' or name == 'carside' else CELL*cw)
            if im.size != (cw*CELL, ch*CELL) and im.size != (w, h): im = im.resize((cw*CELL, ch*CELL), Image.LANCZOS)
            im = im.resize((w, h), Image.LANCZOS)
        a = np.asarray(im)
        a = np.pad(a, ((PAD, PAD), (PAD, PAD), (0, 0)), mode="wrap" if (name in TINTED or name in ('tread', 'hay', 'awning', 'zebra', 'net', 'foam', 'pizza', 'cowspots', 'snowball', 'stopbar', 'hazard', 'checker', 'chrome')) else "edge")
        atlas.paste(Image.fromarray(a), (cx*CELL, cy*CELL))
    return atlas, used

def tile(src, name, px, painter, tint=False):
    im = from_art(src, name)
    if im is not None:
        if tint: im = neutral(im)
        return im.resize((px, px), Image.LANCZOS), True
    return painter(px), False

def asphalt(src):
    """the given road tile as a mid grey road that keeps its speckles (the strips and the crossings share it)"""
    asp = from_art(src, "road"); asp = (asp or Image.new("RGB", (512, 512), (52, 54, 62))).resize((256, 256), Image.LANCZOS)
    a = np.asarray(asp, dtype=np.float32); a = 74 + (a - a.mean())*1.1
    a[..., 2] += 6
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def build_roads(src):
    """1024 x 512: four strips side by side (main street, country road, highway, gravel road). Along the picture's height
    one strip covers 16 m of road and repeats; across, each strip covers the road and a bit of its edges."""
    W, H = 1024, 512
    asp = asphalt(src)
    grav = from_art(src, "gravel"); grav = (grav or Image.new("RGB", (512, 512), (185, 180, 168))).resize((256, 256), Image.LANCZOS)
    patched = from_art(src, "road-patched")
    out = Image.new("RGB", (W, H))
    def base(im):
        s = Image.new("RGB", (256, H)); [s.paste(im, (0, y)) for y in (0, 256)]; return s
    YEL, WHT = (242, 200, 60), (236, 236, 230)
    R = random.Random(5)
    def wear(d, x0, x1, y0, y1, n, col):
        for i in range(n):
            x, y = R.uniform(x0, x1), R.uniform(y0, y1); d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=col)
    # column 0: main street, 14 m wide = 256 px: kerb edges, a double yellow line, parking ticks
    s = base(asp); d = ImageDraw.Draw(s); m = 256/14
    d.rectangle([0, 0, 0.35*m, H], fill=(196, 194, 188)); d.rectangle([256 - 0.35*m, 0, 256, H], fill=(196, 194, 188))
    d.rectangle([0.35*m, 0, 0.5*m, H], fill=(120, 120, 124)); d.rectangle([256 - 0.5*m, 0, 256 - 0.35*m, H], fill=(120, 120, 124))
    for dx in (-0.22, 0.22): d.rectangle([128 + dx*m - 0.09*m, 0, 128 + dx*m + 0.09*m, H], fill=YEL)
    for y in range(0, H, H//3):                                    # parking bays every 5.3 m
        d.rectangle([0.5*m, y, 2.7*m, y + 4], fill=WHT); d.rectangle([256 - 2.7*m, y, 256 - 0.5*m, y + 4], fill=WHT)
    for x in (2.7*m, 256 - 2.7*m): d.rectangle([x - 2, 0, x + 2, H], fill=WHT)
    wear(d, 0, 256, 0, H, 500, (64, 66, 74)); out.paste(s, (0, 0))
    # column 1: country road, 11 m + 1.5 m of gravel shoulder each side = 14 m: dashed yellow, white edges, tar patches
    if patched:      # the given patched asphalt, brought to the same grey as the plain road so the crossings still match
        pa = np.asarray(patched.resize((256, 256), Image.LANCZOS), dtype=np.float32); pa = 74 + (pa - pa.mean())*1.0; pa[..., 2] += 6
        patched = Image.fromarray(np.clip(pa, 0, 255).astype(np.uint8))
    s = base(patched) if patched else base(asp); d = ImageDraw.Draw(s); m = 256/14
    if not patched:
        for i in range(7):
            x, y, w, h = R.uniform(1.8*m, 11*m), R.uniform(0, H), R.uniform(0.8*m, 2.4*m), R.uniform(20, 70)
            col = R.choice([(50, 52, 60), (82, 84, 92), (56, 58, 66)])
            for oy in (-H, 0, H): d.rounded_rectangle([x, y + oy, x + w, y + h + oy], radius=5, fill=col, outline=(40, 42, 48))
        for i in range(6):
            x, y = R.uniform(2*m, 12*m), R.uniform(0, H); pts = [(x, y)]
            for k in range(6): pts.append((pts[-1][0] + R.uniform(-9, 9), pts[-1][1] + R.uniform(8, 20)))
            d.line(pts, fill=(34, 36, 42), width=2)
    gs = base(grav)
    s.paste(gs.crop((0, 0, int(1.5*m), H)), (0, 0)); s.paste(gs.crop((100, 0, 100 + int(1.5*m), H)), (256 - int(1.5*m), 0)); d = ImageDraw.Draw(s)
    for x in (1.5*m + 0.45*m, 256 - 1.5*m - 0.45*m): d.rectangle([x - 0.08*m, 0, x + 0.08*m, H], fill=WHT)
    for y in (0, H//2): d.rectangle([128 - 0.09*m, y + 20, 128 + 0.09*m, y + 20 + H*3/16], fill=YEL)            # 3 m dashes, 8 m apart
    wear(d, 1.5*m, 256 - 1.5*m, 0, H, 500, (64, 66, 74)); out.paste(s, (256, 0))
    # column 2: highway, 22 m + 1.5 m shoulders = 25 m: double yellow, dashed white lane lines, white edges, rumble strips
    s = base(asp); d = ImageDraw.Draw(s); m = 256/25
    s.paste(gs.crop((0, 0, int(1.5*m), H)), (0, 0)); s.paste(gs.crop((100, 0, 100 + int(1.5*m), H)), (256 - int(1.5*m), 0)); d = ImageDraw.Draw(s)
    for dx in (-0.3, 0.3): d.rectangle([128 + dx*m - 0.12*m, 0, 128 + dx*m + 0.12*m, H], fill=YEL)
    for x in (1.5*m + 0.6*m, 256 - 1.5*m - 0.6*m): d.rectangle([x - 0.12*m, 0, x + 0.12*m, H], fill=WHT)
    for x in (128 - 5.5*m, 128 + 5.5*m):
        for y in (0, H//2): d.rectangle([x - 0.12*m, y + 20, x + 0.12*m, y + 20 + H*3/16], fill=WHT)
    for y in range(0, H, 16):
        for x in (1.5*m + 0.15*m, 256 - 1.5*m - 0.15*m): d.rectangle([x - 2, y, x + 2, y + 7], fill=(44, 46, 54))
    wear(d, 1.5*m, 256 - 1.5*m, 0, H, 400, (64, 66, 74)); out.paste(s, (512, 0))
    # column 3: gravel road, 7 m + 1 m of grassy edge each side = 9 m: two worn wheel tracks and a grassy middle
    s = base(grav); m = 256/9
    a = np.asarray(s, dtype=np.float32); x = np.arange(256)/m - 4.5
    track = np.exp(-((np.abs(x) - 1.3)/0.55)**2); mid = np.exp(-(x/0.35)**2); edge = np.clip((np.abs(x) - 3.2)/1.0, 0, 1)
    n = np.asarray(Image.fromarray((tnoise(256, 9, 3)*255).astype(np.uint8)).resize((256, H), Image.BICUBIC), dtype=np.float32)/255
    n2 = np.concatenate([tnoise(256, 24, 4)]*2, 0)
    a = a*(1 - 0.16*track[None, :, None]) + np.array([150, 120, 86], np.float32)*0.16*track[None, :, None]
    gm = np.clip((mid[None, :]*1.2 + edge[None, :]*1.5)*(0.5 + n) - 0.35 + (n2 - 0.5)*0.5, 0, 1)[..., None]
    a = a*(1 - gm*0.85) + np.array([98, 176, 58], np.float32)*gm*0.85
    out.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), (768, 0))
    return out

# ------------------------------------------------------------------ the lists the game reads
IN3D = ("tex/", "sprites/court-", "sprites/disg-", "sprites/sticker-", "sprites/pin-", "sprites/it-", "sprites/hud-arrow", "sprites/hud-ring", "sprites/face-")
def write_lists(out):
    made = []
    for folder in ("sprites", "tex"):
        for fn in sorted(os.listdir(os.path.join(out, folder))):
            if fn.endswith(".webp"): made.append(folder + "/" + fn[:-5])
    with open(os.path.join(out, "sprites", "have.js"), "w") as f:
        f.write("// written by tools/cut_art.py and tools/make_tex.py: every picture that exists, without \".webp\"\n")
        f.write("window.LT = window.LT || {}; LT.HAVE = {};\n")
        f.write("\"" + " ".join(sorted(made)) + "\".split(\" \").forEach(function(n){ LT.HAVE[n] = true; });\n")
    # a browser will not let WebGL use a picture opened straight from the disk (a file:// page), so the pictures that
    # go onto 3D things are also packed into one script as text. index.html loads it only when opened from the disk.
    with open(os.path.join(out, "tex", "pack.js"), "w") as f:
        f.write("// written by tools/cut_art.py and tools/make_tex.py: the 3D pictures as text, used only when the game is opened from the disk\n")
        f.write("window.LT = window.LT || {}; LT.PACK = {\n")
        for n in sorted(made):
            if n.startswith(IN3D):
                with open(os.path.join(out, n + ".webp"), "rb") as g_:
                    f.write("\"%s.webp\":\"data:image/webp;base64,%s\",\n" % (n, base64.b64encode(g_.read()).decode()))
        f.write("\"\":\"\"};\n")
    return made

def main(src, out, preview=None):
    TX = os.path.join(out, "tex"); os.makedirs(TX, exist_ok=True)
    atlas, used = build_atlas(src)
    atlas.save(os.path.join(TX, "atlas.webp"), "WEBP", quality=88, method=6)
    build_roads(src).save(os.path.join(TX, "roads.webp"), "WEBP", quality=84, method=6)
    asphalt(src).save(os.path.join(TX, "asphalt.webp"), "WEBP", quality=82, method=6)
    for name, px, fn, tint in [("soy", 512, p_soy, False), ("wheat", 256, p_wheat, False), ("plowed", 256, p_plowed, False), ("bank", 256, p_bank, False),
                               ("pitch", 512, p_pitch, False), ("wood", 256, p_wood, True), ("stone", 256, p_stone, True), ("plaster", 256, p_plaster, True),
                               ("metalroof", 256, p_metalroof, True)]:
        im, was = tile(src, name, px, fn, tint)
        if was: used.append(name)
        if was and name == "pitch": im = from_art(src, name).resize((1024, 512), Image.LANCZOS)     # a whole field: keep its lines sharp
        im.save(os.path.join(TX, name + ".webp"), "WEBP", quality=82, method=6)
    made = write_lists(out)
    print("make_tex:", len(made), "pictures listed; from the art folder:", ", ".join(used) or "none (all painted in code)")
    if preview: atlas.save(preview)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
