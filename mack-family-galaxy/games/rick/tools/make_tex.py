#!/usr/bin/env python3
"""Paints the stand-in textures and far-away set pieces for RICK AND COURTNEE: THE SKETCHBOOK AWAKENS in code,
in the same flat, ink-outlined cartoon look as ChatGPT's textures. Every one is a 512 px tile that repeats
without a seam. tools/cut_art.py calls paint(name) for each texture that has no tex-<name>.png in the art
folder yet, so a painted picture from ChatGPT replaces the stand-in the next time the art is cut.
Run on its own to look at them:  python3 tools/make_tex.py <folder>"""
import math, random, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 512
INK = (43, 32, 38)

def noise(n=N, cells=8, seed=1, octaves=3):
    """Smooth noise 0..1 that wraps at the edges."""
    rs = np.random.RandomState(seed); out = np.zeros((n, n), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        k = cells * (2 ** o); g = (rs.rand(k, k) * 255).astype(np.uint8)
        im = Image.fromarray(np.tile(g, (3, 3))).resize((n * 3, n * 3), Image.BICUBIC).crop((n, n, n * 2, n * 2))
        out += np.asarray(im, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot

def wash(base, n=N, seed=1, amt=0.16, cells=6):
    """A flat colour with soft watercolour blotches."""
    v = (noise(n, cells, seed) - 0.5) * 2 * amt + 1
    a = np.clip(np.array(base, np.float32)[None, None, :] * v[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(a, "RGB")

class Wrap:
    """Draws every shape nine times so that it wraps around the tile."""
    def __init__(self, im): self.im = im; self.d = ImageDraw.Draw(im, "RGBA"); self.n = im.width
    def _each(self):
        n = self.n
        for dx in (-n, 0, n):
            for dy in (-n, 0, n): yield dx, dy
    def line(self, pts, fill, width=3):
        for dx, dy in self._each(): self.d.line([(x + dx, y + dy) for x, y in pts], fill=fill, width=width, joint="curve")
    def poly(self, pts, fill=None, outline=None, width=3):
        for dx, dy in self._each():
            q = [(x + dx, y + dy) for x, y in pts]
            if fill: self.d.polygon(q, fill=fill)
            if outline: self.d.line(q + [q[0]], fill=outline, width=width, joint="curve")
    def ell(self, box, fill=None, outline=None, width=3):
        for dx, dy in self._each(): self.d.ellipse((box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy), fill=fill, outline=outline, width=width)
    def rect(self, box, fill=None, outline=None, width=3, r=0):
        for dx, dy in self._each():
            b = (box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy)
            if r: self.d.rounded_rectangle(b, r, fill=fill, outline=outline, width=width)
            else: self.d.rectangle(b, fill=fill, outline=outline, width=width)

def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def wavy(x0, y0, x1, y1, amp, rnd, steps=10):
    pts = []; ph = rnd.random() * 6
    for i in range(steps + 1):
        u = i / steps; pts.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + math.sin(ph + u * 7) * amp))
    return pts

def t_wood(rnd):
    im = wash((214, 164, 104), seed=3, amt=0.12); w = Wrap(im); rows = 4; h = N // rows
    for r in range(rows):
        y = r * h; off = rnd.randrange(0, N); cuts = [off, off + N // 2 + rnd.randrange(-40, 40)]
        for i, cx in enumerate(cuts):
            x0, x1 = cx % N, (cuts[(i + 1) % 2] % N); col = shade((214, 164, 104), rnd.uniform(0.86, 1.08))
            if x1 <= x0: x1 += N
            w.rect((x0, y, x1, y + h), fill=col + (255,))
        for k in range(7):
            yy = y + 12 + k * (h - 24) / 6 + rnd.uniform(-4, 4); w.line(wavy(0, yy, N, yy, rnd.uniform(1, 5), rnd, 16), shade((214, 164, 104), 0.72) + (150,), 2)
        for cx in cuts:
            w.line([(cx % N, y), (cx % N, y + h)], INK + (255,), 4)
            for sx in (-14, 14): w.ell((cx % N + sx - 4, y + h / 2 - 4, cx % N + sx + 4, y + h / 2 + 4), fill=(96, 70, 52, 255))
        if rnd.random() < 0.8:
            kx, ky = rnd.randrange(N), y + h / 2 + rnd.uniform(-20, 20)
            for q in range(3): w.ell((kx - 20 + q * 6, ky - 9 + q * 3, kx + 20 - q * 6, ky + 9 - q * 3), outline=shade((214, 164, 104), 0.6) + (220,), width=2)
        w.line([(0, y), (N, y)], INK + (255,), 5); w.line([(0, y + 6), (N, y + 6)], (255, 236, 190, 110), 3)
    return im

def cells(rnd, n, jitter=0.8):
    """A wrapped grid of jittered points; returns the polygons of the cells between them (cheap Voronoi look)."""
    s = N / n; P = [[((i + 0.5 + rnd.uniform(-jitter, jitter) * 0.5) * s, (j + 0.5 + rnd.uniform(-jitter, jitter) * 0.5) * s) for i in range(n)] for j in range(n)]
    polys = []
    for j in range(n):
        for i in range(n):
            a = P[j][i]; b = P[j][(i + 1) % n]; c = P[(j + 1) % n][(i + 1) % n]; d = P[(j + 1) % n][i]
            b = (b[0] + (N if i == n - 1 else 0), b[1]); d = (d[0], d[1] + (N if j == n - 1 else 0)); c = (c[0] + (N if i == n - 1 else 0), c[1] + (N if j == n - 1 else 0))
            polys.append([a, b, c, d])
    return polys
def inset(poly, k):
    cx = sum(p[0] for p in poly) / len(poly); cy = sum(p[1] for p in poly) / len(poly)
    return [(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in poly]

def t_stone(rnd, base=(142, 148, 160), n=5):
    im = Image.new("RGB", (N, N), shade(base, 0.42)); w = Wrap(im)
    for poly in cells(rnd, n):
        col = shade(base, rnd.uniform(0.82, 1.12)); q = inset(poly, 0.9)
        w.poly(q, fill=col + (255,), outline=INK + (255,), width=4)
        hi = inset(poly, 0.72); w.line([hi[0], hi[1]], shade(col, 1.18) + (200,), 4); w.line([hi[0], hi[3]], shade(col, 1.12) + (160,), 3)
        w.line([hi[2], hi[3]], shade(col, 0.8) + (170,), 3)
        if rnd.random() < 0.6:
            cx = sum(p[0] for p in poly) / 4; cy = sum(p[1] for p in poly) / 4; a = rnd.random() * 6; L = rnd.uniform(10, 26)
            w.line([(cx, cy), (cx + math.cos(a) * L, cy + math.sin(a) * L), (cx + math.cos(a + 0.7) * L * 1.5, cy + math.sin(a + 0.7) * L * 1.5)], shade(col, 0.62) + (230,), 2)
    return mix(im, noise(N, 24, 9), 0.1)

def mix(im, nz, amt):
    a = np.asarray(im, np.float32) * ((nz - 0.5) * 2 * amt + 1)[:, :, None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB")

def t_brick(rnd, base=(214, 190, 150)):
    im = Image.new("RGB", (N, N), shade(base, 0.5)); w = Wrap(im); bh = 64; bw = 128
    for r in range(N // bh):
        off = (bw // 2) * (r % 2) + rnd.randrange(-6, 6)
        for c in range(N // bw):
            x = c * bw + off; y = r * bh; col = shade(base, rnd.uniform(0.84, 1.1))
            if rnd.random() < 0.15: col = shade((196, 150, 120), rnd.uniform(0.9, 1.05))
            w.rect((x + 4, y + 4, x + bw - 4, y + bh - 4), fill=col + (255,), outline=INK + (255,), width=3, r=7)
            w.line([(x + 12, y + 11), (x + bw - 14, y + 11)], shade(col, 1.16) + (220,), 3)
            w.line([(x + 12, y + bh - 11), (x + bw - 12, y + bh - 11)], shade(col, 0.82) + (200,), 3)
            if rnd.random() < 0.35:
                cx = x + rnd.randrange(24, bw - 24); w.line([(cx, y + 8), (cx + rnd.randrange(-8, 8), y + 26), (cx + rnd.randrange(-10, 10), y + 40)], shade(col, 0.6) + (220,), 2)
    return mix(im, noise(N, 20, 5), 0.08)

def t_water(rnd):
    nz = noise(N, 4, 21, 2); a = np.zeros((N, N, 3), np.float32)
    for i, (lo, hi) in enumerate(((52, 96), (140, 196), (214, 244))): a[:, :, i] = lo + (hi - lo) * nz
    im = Image.fromarray(a.astype(np.uint8), "RGB"); w = Wrap(im)
    for k in range(34):
        x = rnd.randrange(N); y = rnd.randrange(N); L = rnd.randrange(34, 90)
        pts = [(x + i * L / 8, y + math.sin(i * 0.9) * 5 - (4 - abs(i - 4)) * 1.2) for i in range(9)]
        w.line([(px, py + 4) for px, py in pts], (30, 96, 170, 150), 3); w.line(pts, (226, 246, 255, 235), 3)
    for k in range(16):
        x = rnd.randrange(N); y = rnd.randrange(N); w.ell((x, y, x + 7, y + 4), fill=(240, 252, 255, 220))
    return im

def t_sand(rnd, base=(226, 188, 132)):
    im = wash(base, seed=31, amt=0.1, cells=5); w = Wrap(im)
    for k in range(26):
        x = rnd.randrange(N); y = rnd.randrange(N); L = rnd.randrange(50, 130)
        pts = [(x + i * L / 8, y + math.sin(i * 0.8 + k) * 6) for i in range(9)]
        w.line(pts, shade(base, 0.76) + (170,), 3); w.line([(px, py + 4) for px, py in pts], shade(base, 1.12) + (150,), 2)
    for k in range(40):
        x = rnd.randrange(N); y = rnd.randrange(N); r = rnd.randrange(3, 9); col = shade(rnd.choice([(170, 130, 96), (200, 160, 120), (150, 120, 100)]), rnd.uniform(0.9, 1.1))
        w.ell((x, y, x + r * 2, y + r * 1.5), fill=col + (255,), outline=INK + (230,), width=2)
    return im

def t_metal(rnd, base=(132, 148, 170)):
    im = wash(base, seed=41, amt=0.07); w = Wrap(im); s = N // 2
    for j in range(2):
        for i in range(2):
            x = i * s + (s // 2 if j else 0); y = j * s; col = shade(base, rnd.uniform(0.88, 1.08))
            w.rect((x + 3, y + 3, x + s - 3, y + s - 3), fill=col + (255,), outline=INK + (255,), width=4, r=10)
            w.line([(x + 16, y + 14), (x + s - 18, y + 14)], shade(col, 1.22) + (220,), 4); w.line([(x + 14, y + 16), (x + 14, y + s - 18)], shade(col, 1.14) + (180,), 3)
            w.line([(x + 18, y + s - 14), (x + s - 16, y + s - 14)], shade(col, 0.74) + (220,), 4)
            for cx, cy in ((x + 22, y + 26), (x + s - 22, y + 26), (x + 22, y + s - 26), (x + s - 22, y + s - 26)):
                w.ell((cx - 7, cy - 7, cx + 7, cy + 7), fill=shade(col, 0.7) + (255,), outline=INK + (255,), width=2); w.ell((cx - 4, cy - 5, cx, cy - 1), fill=(236, 242, 250, 230))
            for q in range(4):
                sx = x + rnd.randrange(40, s - 60); sy = y + rnd.randrange(40, s - 40); L = rnd.randrange(14, 50)
                w.line([(sx, sy), (sx + L, sy - L * 0.5)], shade(col, 1.25) + (150,), 2)
            if rnd.random() < 0.5: w.rect((x + s * 0.3, y + s * 0.42, x + s * 0.7, y + s * 0.58), fill=shade(col, 0.6) + (255,), outline=INK + (255,), width=3, r=6)
    return im

def t_roof(rnd, base=(204, 82, 60)):
    im = Image.new("RGB", (N, N), shade(base, 0.5)); w = Wrap(im); rh = 64; tw = 64
    for r in range(N // rh - 1, -1, -1):          # lower rows first, each row overlaps the one below
        pass
    for r in range(N // rh):
        off = (tw // 2) * (r % 2); y = r * rh
        for c in range(N // tw):
            x = c * tw + off; col = shade(base, rnd.uniform(0.82, 1.1))
            w.rect((x + 1, y - 18, x + tw - 1, y + rh - 2), fill=col + (255,), outline=INK + (255,), width=3, r=20)
            w.line([(x + 14, y + 4), (x + 14, y + rh - 22)], shade(col, 1.2) + (190,), 3); w.line([(x + tw - 14, y + 8), (x + tw - 14, y + rh - 20)], shade(col, 0.78) + (170,), 3)
        w.rect((0, y - 22, N, y - 14), fill=shade(base, 0.45) + (140,))
    return mix(im, noise(N, 16, 7), 0.08)

def t_bark(rnd, base=(134, 92, 58)):
    im = wash(base, seed=51, amt=0.14); w = Wrap(im)
    for k in range(15):
        x = k * N / 15 + rnd.uniform(-8, 8); pts = [(x + math.sin(i / 16 * 6.2832 * 2 + k) * 9, i * N / 16) for i in range(17)]
        w.line(pts, INK + (235,), rnd.choice([3, 4, 5])); w.line([(px + 6, py) for px, py in pts], shade(base, 1.22) + (150,), 3)
    for k in range(5):
        x = rnd.randrange(N); y = rnd.randrange(N)
        for q in range(3): w.ell((x - 18 + q * 5, y - 28 + q * 8, x + 18 - q * 5, y + 28 - q * 8), outline=INK + (220,), width=2, fill=shade(base, 0.8 - q * 0.08) + (255,) if q == 0 else None)
    return im

def t_leaves(rnd, base=(72, 160, 66)):
    im = wash(shade(base, 0.6), seed=61, amt=0.12); w = Wrap(im)
    for k in range(190):
        x = rnd.randrange(N); y = rnd.randrange(N); a = rnd.random() * 6.3; L = rnd.randrange(22, 40); Wd = L * 0.42
        col = shade(base, rnd.uniform(0.72, 1.25)); ca, sa = math.cos(a), math.sin(a)
        pts = [(x + ca * L * t - sa * Wd * math.sin(t * math.pi) * s, y + sa * L * t + ca * Wd * math.sin(t * math.pi) * s) for s in (1, -1) for t in ([0, 0.2, 0.4, 0.6, 0.8, 1] if s == 1 else [1, 0.8, 0.6, 0.4, 0.2, 0])]
        w.poly(pts, fill=col + (255,), outline=INK + (235,), width=2); w.line([(x + ca * L * 0.1, y + sa * L * 0.1), (x + ca * L * 0.85, y + sa * L * 0.85)], shade(col, 1.25) + (200,), 2)
    return im

def t_coffee(rnd):
    nz = noise(N, 3, 71, 3); a = np.zeros((N, N, 3), np.float32)
    for i, (lo, hi) in enumerate(((84, 132), (50, 84), (30, 52))): a[:, :, i] = lo + (hi - lo) * nz
    im = Image.fromarray(a.astype(np.uint8), "RGB"); w = Wrap(im)
    for k in range(12):
        cx = rnd.randrange(N); cy = rnd.randrange(N); r0 = rnd.randrange(24, 70); pts = []
        for i in range(22): t = i / 21 * 4.2; pts.append((cx + math.cos(t) * (r0 - i * 1.6), cy + math.sin(t) * (r0 - i * 1.6) * 0.55))
        w.line(pts, (226, 190, 140, 170), 4); w.line([(px, py + 4) for px, py in pts], (50, 28, 16, 120), 2)
    for k in range(18):
        x = rnd.randrange(N); y = rnd.randrange(N); r = rnd.randrange(3, 8); w.ell((x, y, x + r * 2, y + r * 2), outline=(240, 214, 170, 200), width=2)
    return im

def t_pencil(rnd):
    im = wash((250, 247, 238), seed=81, amt=0.03); w = Wrap(im)
    for k in range(34):
        x = rnd.randrange(N); y = rnd.randrange(N); a = rnd.choice([0.7, 0.75, 0.8, 2.3]) + rnd.uniform(-0.06, 0.06); n = rnd.randrange(5, 10); L = rnd.randrange(34, 80)
        for i in range(n):
            ox = x + i * 7 * math.cos(a + 1.57); oy = y + i * 7 * math.sin(a + 1.57)
            w.line([(ox, oy), (ox + math.cos(a) * L * rnd.uniform(0.7, 1), oy + math.sin(a) * L * rnd.uniform(0.7, 1))], (96, 98, 112, rnd.randrange(50, 110)), 2)
    return im.filter(ImageFilter.GaussianBlur(0.5))

def t_road(rnd):
    """One tile is the whole width of a road: kerbs at both edges, a dashed line down the middle."""
    im = wash((98, 102, 112), seed=91, amt=0.08, cells=10); w = Wrap(im)
    for k in range(240):
        x = rnd.randrange(N); y = rnd.randrange(N); r = rnd.choice([1, 2, 2, 3]); w.ell((x, y, x + r * 2, y + r * 2), fill=rnd.choice([(70, 72, 82, 255), (132, 136, 146, 255), (58, 58, 66, 255)]))
    for k in range(8):
        x = rnd.randrange(60, N - 60); y = rnd.randrange(N); pts = [(x + rnd.randrange(-10, 10), y + i * 14) for i in range(5)]; w.line(pts, (52, 50, 60, 220), 2)
    d = ImageDraw.Draw(im)
    for x0, x1 in ((0, 26), (N - 26, N)):
        for j in range(8): d.rectangle((x0, j * 64, x1, j * 64 + 64), fill=(226, 80, 74) if j % 2 else (246, 240, 228)); d.line([(x0, j * 64), (x1, j * 64)], fill=INK, width=3)
    d.line([(27, 0), (27, N)], fill=INK, width=4); d.line([(N - 28, 0), (N - 28, N)], fill=INK, width=4)
    for j in range(2): d.rounded_rectangle((N // 2 - 9, j * 256 + 40, N // 2 + 9, j * 256 + 196), 6, fill=(250, 214, 70), outline=INK, width=3)
    return im

def t_canyon(rnd, base=(206, 112, 66)):
    im = Image.new("RGB", (N, N), base); w = Wrap(im); y = 0; bands = []
    while y < N:
        h = rnd.randrange(34, 78); bands.append((y, min(N, y + h))); y += h
    for (y0, y1) in bands:
        col = shade(rnd.choice([base, (226, 140, 84), (180, 90, 60), (232, 164, 104)]), rnd.uniform(0.9, 1.08))
        top = wavy(0, y0, N, y0, 5, rnd, 16); bot = wavy(0, y1, N, y1, 5, rnd, 16)
        w.poly(top + bot[::-1], fill=col + (255,))
        w.line(top, INK + (255,), 4); w.line([(px, py + 6) for px, py in top], shade(col, 1.2) + (190,), 3)
        for k in range(rnd.randrange(1, 4)):
            x = rnd.randrange(N); w.line([(x, y0 + 6), (x + rnd.randrange(-10, 10), (y0 + y1) / 2), (x + rnd.randrange(-14, 14), y1 - 4)], shade(col, 0.62) + (230,), 3)
    return mix(im, noise(N, 12, 13), 0.1)

def t_gridpaper(rnd):
    im = wash((250, 248, 240), seed=101, amt=0.025); d = ImageDraw.Draw(im, "RGBA")
    for i in range(0, N, 64):
        d.line([(i, 0), (i, N)], fill=(110, 170, 226, 120), width=2); d.line([(0, i), (N, i)], fill=(110, 170, 226, 120), width=2)
    for i in range(32, N, 64):
        d.line([(i, 0), (i, N)], fill=(110, 170, 226, 50), width=1); d.line([(0, i), (N, i)], fill=(110, 170, 226, 50), width=1)
    w = Wrap(im)
    for k in range(7):
        x = rnd.randrange(N); y = rnd.randrange(N); a = rnd.random() * 3.1; L = rnd.randrange(80, 200)
        w.line([(x, y), (x + math.cos(a) * L, y + math.sin(a) * L)], (120, 122, 136, 60), 2)
    for k in range(4):
        x = rnd.randrange(N); y = rnd.randrange(N); r = rnd.randrange(20, 50); w.ell((x - r, y - r, x + r, y + r), outline=(120, 122, 136, 55), width=2)
    return im

def t_pages(rnd):
    """The edge of a thick pad of paper: a stack of page lines."""
    im = wash((240, 230, 206), seed=111, amt=0.05); w = Wrap(im); y = 0
    while y < N:
        h = rnd.choice([6, 7, 8, 9, 11]); col = rnd.choice([(150, 132, 110, 200), (120, 104, 90, 230), (176, 160, 136, 170)])
        w.line(wavy(0, y, N, y, 1.2, rnd, 12), col, rnd.choice([1, 2, 2])); y += h
    for k in range(6):
        y = rnd.randrange(N); x = rnd.randrange(N); w.rect((x, y, x + rnd.randrange(30, 90), y + 7), fill=rnd.choice([(244, 196, 80, 230), (232, 110, 110, 220), (120, 180, 232, 220)]), outline=INK + (200,), width=2)
    return im

def t_plaster(rnd):
    im = wash((244, 232, 204), seed=121, amt=0.07, cells=5); w = Wrap(im)
    for k in range(60):
        x = rnd.randrange(N); y = rnd.randrange(N); L = rnd.randrange(8, 26); w.line([(x, y), (x + L, y + rnd.randrange(-3, 3))], (206, 186, 150, 150), 2)
    for k in range(5):
        x = rnd.randrange(N); y = rnd.randrange(N)
        for i in range(2):
            for j in range(2):
                bx = x + i * 44 + (22 if j else 0); by = y + j * 24; w.rect((bx, by, bx + 40, by + 20), fill=(214, 150, 110, 235), outline=INK + (220,), width=2, r=4)
    return im

PAINT = {"wood": t_wood, "stone": t_stone, "brick": t_brick, "water": t_water, "sand": t_sand, "metal": t_metal, "roof": t_roof, "bark": t_bark,
         "leaves": t_leaves, "coffee": t_coffee, "pencil": t_pencil, "road": t_road, "canyon": t_canyon, "gridpaper": t_gridpaper, "pages": t_pages, "plaster": t_plaster}
NAMES = list(PAINT)
def paint(name):
    random.seed(name); return PAINT[name](random.Random(name)).convert("RGB")

# ---------------------------------------------------------------- far-away set pieces (cut-outs with see-through edges)
def planet(rnd, size, base, ring=None, bands=5):
    S = size * 4; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = int(S * (0.3 if ring else 0.44)); c = S // 2
    body = Image.new("RGBA", (S, S), (0, 0, 0, 0)); bd = ImageDraw.Draw(body); y = c - r
    while y < c + r:
        h = rnd.randrange(r // bands, r // bands * 2); col = shade(base, rnd.uniform(0.75, 1.2)); pts = [(c - r + i * 2 * r / 12, y + math.sin(i + y) * r * 0.04) for i in range(13)]
        bd.polygon(pts + [(c + r, y + h + 40), (c - r, y + h + 40)], fill=col + (255,)); bd.line(pts, fill=shade(col, 0.7) + (255,), width=S // 110); y += h
    for k in range(4):
        x = c + rnd.randrange(-r // 2, r // 2); yy = c + rnd.randrange(-r // 2, r // 2); q = rnd.randrange(r // 10, r // 5); bd.ellipse((x - q * 2, yy - q, x + q * 2, yy + q), fill=shade(base, 1.3) + (255,), outline=INK + (255,), width=S // 160)
    mask = Image.new("L", (S, S), 0); ImageDraw.Draw(mask).ellipse((c - r, c - r, c + r, c + r), fill=255)
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ImageDraw.Draw(shadow).ellipse((c - r - r // 3, c - r - r // 3, c + r - r // 4, c + r - r // 4), fill=(0, 0, 0, 0))
    sh = Image.new("L", (S, S), 120); ImageDraw.Draw(sh).ellipse((c - r * 1.25, c - r * 1.25, c + r * 0.72, c + r * 0.72), fill=0); sh = sh.filter(ImageFilter.GaussianBlur(S // 60))
    body.paste(Image.new("RGBA", (S, S), (20, 10, 50, 255)), (0, 0), sh)
    if ring:
        box = (c - int(r * 1.62), c - int(r * 0.42), c + int(r * 1.62), c + int(r * 0.42))
        back = Image.new("RGBA", (S, S), (0, 0, 0, 0)); bk = ImageDraw.Draw(back)
        bk.ellipse(box, outline=INK + (255,), width=S // 22); bk.ellipse((box[0] + S // 90, box[1] + S // 90, box[2] - S // 90, box[3] - S // 90), outline=ring + (255,), width=S // 34)
        back = back.rotate(-18, resample=Image.BICUBIC); im.alpha_composite(back)
        im.paste(body, (0, 0), mask); ImageDraw.Draw(im).ellipse((c - r, c - r, c + r, c + r), outline=INK + (255,), width=S // 90)
        front = back.copy(); fm = Image.new("L", (S, S), 0); ImageDraw.Draw(fm).polygon([(0, c + r * 0.05), (S, c - r * 0.6), (S, S), (0, S)], fill=255)
        im.paste(front, (0, 0), Image.composite(front.getchannel("A"), Image.new("L", (S, S), 0), fm))
    else:
        im.paste(body, (0, 0), mask); d.ellipse((c - r, c - r, c + r, c + r), outline=INK + (255,), width=S // 90)
    return im.resize((size, size), Image.LANCZOS)

def rockpile(rnd, size, base):
    S = size * 4; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k in range(7):
        cx = rnd.randrange(S // 5, S * 4 // 5); cy = rnd.randrange(S // 4, S * 3 // 4); r = rnd.randrange(S // 16, S // 6); n = rnd.randrange(6, 9); col = shade(base, rnd.uniform(0.8, 1.2))
        pts = [(cx + math.cos(i / n * 6.283) * r * rnd.uniform(0.7, 1.1), cy + math.sin(i / n * 6.283) * r * rnd.uniform(0.6, 1)) for i in range(n)]
        d.polygon(pts, fill=col + (255,)); d.line(pts + [pts[0]], fill=INK + (255,), width=S // 100, joint="curve")
        d.line([(cx - r * 0.4, cy - r * 0.3), (cx + r * 0.1, cy - r * 0.45)], fill=shade(col, 1.3) + (255,), width=S // 120)
    return im.resize((size, size), Image.LANCZOS)

def mesa(rnd, size):
    """A far mesa for the canyon horizon."""
    S = size * 4; H = S // 2; im = Image.new("RGBA", (S, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = S * 0.06
    while x < S * 0.9:
        wd = rnd.uniform(S * 0.1, S * 0.24); h = rnd.uniform(H * 0.35, H * 0.9); col = shade(rnd.choice([(206, 112, 66), (190, 96, 70), (222, 140, 86)]), rnd.uniform(0.9, 1.1))
        pts = [(x, H), (x + wd * 0.08, H - h), (x + wd * 0.9, H - h * rnd.uniform(0.92, 1.02)), (x + wd, H)]
        d.polygon(pts, fill=col + (255,)); d.line(pts, fill=INK + (255,), width=S // 150, joint="curve")
        for k in range(1, 4): yy = H - h * k / 4; d.line([(x + wd * 0.06, yy), (x + wd * 0.95, yy + rnd.uniform(-6, 6))], fill=shade(col, 0.72) + (255,), width=S // 220)
        d.line([(x + wd * 0.12, H - h + S // 90), (x + wd * 0.8, H - h + S // 90)], fill=shade(col, 1.25) + (255,), width=S // 160)
        x += wd * rnd.uniform(0.8, 1.3)
    return im.resize((size, size // 2), Image.LANCZOS)

def hills(rnd, w, h, cols):
    """A row of soft watercolour hills with trees: a see-through layer that scrolls slowly behind a level."""
    S = 2; im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for li, col in enumerate(cols):
        base = h * S * (0.45 + li * 0.18); pts = [(0, h * S)]
        ph = rnd.random() * 6; k1 = rnd.choice([2, 3]); k2 = rnd.choice([5, 7])
        for i in range(0, w * S + 1, 16):
            u = i / (w * S) * 6.283; pts.append((i, base - (math.sin(u * k1 + ph) * 0.5 + 0.5) * h * S * 0.28 - (math.sin(u * k2 + ph * 2) * 0.5 + 0.5) * h * S * 0.1))
        pts.append((w * S, h * S)); d.polygon(pts, fill=col + (255,)); d.line(pts[1:-1], fill=INK + (200,), width=5, joint="curve")
        for k in range(10):
            i = rnd.randrange(1, len(pts) - 2); x, y = pts[i]; r = rnd.randrange(16, 34)
            d.line([(x, y), (x, y - r * 1.6)], fill=INK + (220,), width=5); d.ellipse((x - r, y - r * 3.2, x + r, y - r * 1.1), fill=shade(col, 0.82) + (255,), outline=INK + (220,), width=4)
    return im.resize((w, h), Image.LANCZOS)

def set_pieces():
    """name -> picture, for every stand-in cut-out (replaced by set-space.png / set-far.png pieces when they exist)."""
    r = random.Random(5)
    return {
        "sp-planet": planet(r, 256, (226, 150, 96), ring=(244, 214, 150)), "sp-planet2": planet(r, 256, (104, 170, 214), bands=7), "sp-moon": planet(r, 160, (186, 180, 200), bands=3),
        "sp-rocks": rockpile(r, 256, (138, 122, 143)), "sp-junk": rockpile(r, 256, (150, 110, 84)), "sp-mesa": mesa(r, 512),
    }
def layers():
    return {"par-hills": hills(random.Random(8), 1024, 256, [(170, 204, 196), (126, 184, 150), (96, 160, 118)])}

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    for n in NAMES: paint(n).save(os.path.join(out, "tex-%s.png" % n))
    for n, im in list(set_pieces().items()) + list(layers().items()): im.save(os.path.join(out, n + ".png"))
    print(len(NAMES), "textures")
