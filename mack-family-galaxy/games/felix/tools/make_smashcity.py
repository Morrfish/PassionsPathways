"""Felix's Cosmic Kart Cup - the code-made pictures of Smash City, the Smash Mode track (purple and green).

    python3 tools/make_smashcity.py        (needs Pillow + numpy; then run: python3 tools/pack_assets.py)

It writes
  tex/sky-smash.webp      1024 x 512: the sky all the way round (the horizon is the middle line): purple dusk, a green
                          glow, stars and a far city skyline
  tex/ground-smash.webp   256 x 256, seamless: cracked dark purple pavement
  tex/road-smash.webp     512 x 512, seamless: purple road with glowing green cracks (8 m x 8 m of road)
  tex/trim-smash.webp     768 x 192, seamless left to right: the wall beside the road (4 m of wall)
Each can be repainted by hand: keep the file name and size, then run pack_assets.py. The track's card picture
(tex/track-smash.webp, 512 x 341) is a picture of the game itself; see "Smash City" in tools/README.md.
A painted second ground can be added as tex/ground2-smash.webp (512 x 512, seamless), like the other tracks.
"""
import os, sys, math, random
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex')
PUR, GRN, LIME = (123, 47, 247), (61, 220, 74), (182, 240, 60)


def save(im, name, q=86):
    im.save(os.path.join(TEX, name), 'WEBP', quality=q, method=6)
    print(name, im.size)


def wrap_paste(layer_fn, n, m=None):
    """draw with layer_fn(draw, ox, oy) nine times, shifted by the picture's size, so that everything wraps round"""
    m = m or n
    im = Image.new('RGBA', (n, m), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for ox in (-n, 0, n):
        for oy in (-m, 0, m):
            layer_fn(d, ox, oy)
    return im


def cracks(rnd, n, count, step, jit, m=None):
    """a few wandering crack lines with short branches, as lists of points"""
    m = m or n
    out = []
    for _ in range(count):
        x, y, a = rnd.random()*n, rnd.random()*m, rnd.random()*math.tau
        pts = [(x, y)]
        for k in range(rnd.randint(5, 11)):
            a += (rnd.random() - 0.5)*jit
            x += math.cos(a)*step*(0.6 + rnd.random()*0.8); y += math.sin(a)*step*(0.6 + rnd.random()*0.8)
            pts.append((x, y))
            if rnd.random() < 0.3:
                b = a + (1 if rnd.random() < 0.5 else -1)*(0.7 + rnd.random()*0.6)
                out.append([(x, y), (x + math.cos(b)*step*0.9, y + math.sin(b)*step*0.9), (x + math.cos(b + 0.4)*step*1.5, y + math.sin(b + 0.4)*step*1.5)])
        out.append(pts)
    return out


def speckle(n, base, amp, seed, m=None):
    m = m or n
    r = np.random.RandomState(seed)
    a = r.rand(m, n).astype(np.float32)
    im = Image.fromarray((a*255).astype(np.uint8))
    soft = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)/255 - 0.5
    # the blur does not wrap, so mix in a rolled copy near the edges
    big = np.asarray(Image.fromarray(np.roll(np.roll((a*255).astype(np.uint8), n//2, 1), m//2, 0)).filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32)/255 - 0.5
    big = np.roll(np.roll(big, -(n//2), 1), -(m//2), 0)
    yy, xx = np.mgrid[0:m, 0:n]
    edge = np.minimum(np.minimum(xx, n - 1 - xx), np.minimum(yy, m - 1 - yy)).astype(np.float32)
    t = np.clip(edge/6.0, 0, 1)
    soft = soft*t + big*(1 - t)
    out = np.zeros((m, n, 3), np.float32)
    for c in range(3):
        out[..., c] = base[c] + soft*amp*2
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def road():
    n, rnd = 512, random.Random(7)
    im = speckle(n, (62, 44, 104), 26, 3).convert('RGBA')
    # lighter worn patches
    def patches(d, ox, oy):
        r2 = random.Random(11)
        for _ in range(16):
            x, y, w, h = r2.random()*n, r2.random()*n, 30 + r2.random()*70, 20 + r2.random()*50
            d.ellipse([x - w + ox, y - h + oy, x + w + ox, y + h + oy], fill=(96, 74, 150, 28))
    im.alpha_composite(wrap_paste(patches, n).filter(ImageFilter.GaussianBlur(10)))
    cr = cracks(rnd, n, 9, 42, 1.5)
    def glow(d, ox, oy):
        for pts in cr:
            d.line([(x + ox, y + oy) for x, y in pts], fill=GRN + (150,), width=13, joint='curve')
    def dark(d, ox, oy):
        for pts in cr:
            d.line([(x + ox, y + oy) for x, y in pts], fill=(24, 12, 52, 255), width=7, joint='curve')
    def core(d, ox, oy):
        for pts in cr:
            d.line([(x + ox, y + oy) for x, y in pts], fill=LIME + (255,), width=3, joint='curve')
    g = wrap_paste(glow, n).filter(ImageFilter.GaussianBlur(6))
    im.alpha_composite(g); im.alpha_composite(wrap_paste(dark, n)); im.alpha_composite(wrap_paste(core, n).filter(ImageFilter.GaussianBlur(0.6)))
    # hairline cracks without glow
    hair = cracks(random.Random(23), n, 14, 26, 1.8)
    def hl(d, ox, oy):
        for pts in hair:
            d.line([(x + ox, y + oy) for x, y in pts], fill=(30, 18, 60, 200), width=2)
    im.alpha_composite(wrap_paste(hl, n))
    save(im.convert('RGB'), 'road-smash.webp')


def ground():
    N, rnd = 512, random.Random(5)
    im = speckle(N, (52, 40, 86), 22, 9).convert('RGBA')
    # big paving slabs with dark joints, some slabs lighter or darker
    def slabs(d, ox, oy):
        r2 = random.Random(3)
        for gy in range(4):
            for gx in range(4):
                x0, y0 = gx*128 + (64 if gy % 2 else 0), gy*128
                sh = r2.choice([(70, 56, 112, 40), (30, 22, 56, 50), (0, 0, 0, 0), (0, 0, 0, 0)])
                d.rectangle([x0 + ox + 3, y0 + oy + 3, x0 + ox + 125, y0 + oy + 125], fill=sh, outline=(26, 16, 50, 255), width=3)
    im.alpha_composite(wrap_paste(slabs, N))
    cr = cracks(rnd, N, 7, 40, 1.6)
    def dark(d, ox, oy):
        for pts in cr:
            d.line([(x + ox, y + oy) for x, y in pts], fill=(20, 10, 44, 255), width=5, joint='curve')
    def glow(d, ox, oy):
        for pts in cr[:3]:
            d.line([(x + ox, y + oy) for x, y in pts], fill=GRN + (120,), width=9, joint='curve')
    def core(d, ox, oy):
        for pts in cr[:3]:
            d.line([(x + ox, y + oy) for x, y in pts], fill=(120, 230, 90, 255), width=2)
    im.alpha_composite(wrap_paste(glow, N).filter(ImageFilter.GaussianBlur(5))); im.alpha_composite(wrap_paste(dark, N)); im.alpha_composite(wrap_paste(core, N))
    save(im.convert('RGB').resize((256, 256), Image.LANCZOS), 'ground-smash.webp')


def trim():
    w, h = 768, 192
    im = Image.new('RGB', (w, h), (58, 44, 100))
    d = ImageDraw.Draw(im)
    for i in range(4):   # four chunky blocks, alternately purple and green, each with a chevron
        x0 = i*192
        col, dk, lt = ((123, 47, 247), (84, 26, 190), (160, 110, 255)) if i % 2 == 0 else ((52, 190, 66), (30, 130, 44), (140, 240, 110))
        d.rectangle([x0 + 4, 26, x0 + 187, h - 14], fill=col)
        d.rectangle([x0 + 4, h - 44, x0 + 187, h - 14], fill=dk)
        d.rectangle([x0 + 4, 26, x0 + 187, 40], fill=lt)
        cx = x0 + 96
        d.polygon([(cx - 46, 62), (cx - 14, 62), (cx + 30, 100), (cx - 14, 138), (cx - 46, 138), (cx - 2, 100)], fill=(250, 250, 255))
        d.polygon([(cx + 4, 62), (cx + 36, 62), (cx + 80, 100), (cx + 36, 138), (cx + 4, 138), (cx + 48, 100)], fill=(24, 12, 52))
        d.rectangle([x0, 20, x0 + 3, h], fill=(24, 12, 52)); d.rectangle([x0 + 188, 20, x0 + 191, h], fill=(24, 12, 52))
    d.rectangle([0, 0, w, 22], fill=(34, 20, 70)); d.rectangle([0, 0, w, 6], fill=(182, 240, 60))
    d.rectangle([0, h - 12, w, h], fill=(24, 12, 52))
    rnd = random.Random(2)
    for _ in range(10):   # cracks down the blocks
        x, y = 12 + rnd.random()*(w - 24), 26
        pts = [(x, y)]
        for k in range(5):
            x += (rnd.random() - 0.5)*30; y += 14 + rnd.random()*18; pts.append((x, y))
        d.line(pts, fill=(24, 12, 52), width=3)
    save(im, 'trim-smash.webp')


def sky():
    w, h = 1024, 512
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]*np.ones((1, w), np.float32)
    xx = np.linspace(0, 1, w, endpoint=False, dtype=np.float32)[None, :]*np.ones((h, 1), np.float32)
    stops = [(0.0, (14, 6, 44)), (0.22, (40, 16, 104)), (0.38, (92, 36, 190)), (0.46, (150, 70, 230)), (0.5, (120, 210, 120)), (0.52, (36, 18, 80)), (1.0, (26, 12, 58))]
    img = np.zeros((h, w, 3), np.float32)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        t = np.clip((yy - a)/(b - a), 0, 1); m = (yy >= a) & (yy <= b)
        for c in range(3):
            img[..., c] = np.where(m, ca[c] + (cb[c] - ca[c])*t, img[..., c])
    # green ribbons of light (they wrap: whole numbers of waves round the sky)
    for k, (amp, fr, ph, y0, wd, st) in enumerate([(0.035, 3, 0.4, 0.24, 0.035, 0.42), (0.03, 2, 2.1, 0.33, 0.03, 0.36), (0.02, 5, 4.0, 0.15, 0.022, 0.25)]):
        yc = y0 + amp*np.sin(xx*math.tau*fr + ph) + amp*0.5*np.sin(xx*math.tau*(fr*2 + 1) + ph*2)
        g = np.exp(-((yy - yc)/wd)**2)*st*(0.65 + 0.35*np.sin(xx*math.tau*(fr + 2) + k))
        img[..., 0] += g*40; img[..., 1] += g*235; img[..., 2] += g*70
    # horizon glow
    g = np.exp(-((yy - 0.495)/0.05)**2)*0.5
    img[..., 0] += g*40; img[..., 1] += g*200; img[..., 2] += g*60
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
    d = ImageDraw.Draw(im)
    rnd = random.Random(8)
    for _ in range(420):   # stars, more of them higher up
        y = rnd.random()**1.6*0.44*h; x = rnd.random()*w; s = rnd.random()
        col = rnd.choice([(255, 255, 255), (200, 255, 200), (230, 200, 255)])
        d.point((x, y), fill=col + (int(110 + s*145),))
        if s > 0.93:
            d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=col + (255,))
    # a big pale green moon with a soft halo
    halo = Image.new('RGBA', (w, h), (0, 0, 0, 0)); hd = ImageDraw.Draw(halo)
    hd.ellipse([700 - 70, 120 - 70, 700 + 70, 120 + 70], fill=(120, 255, 140, 70)); im.alpha_composite(halo.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(im)
    d.ellipse([700 - 34, 120 - 34, 700 + 34, 120 + 34], fill=(206, 250, 190, 255)); d.ellipse([688, 104, 704, 120], fill=(176, 232, 164, 255)); d.ellipse([706, 126, 718, 138], fill=(176, 232, 164, 255)); d.ellipse([684, 130, 692, 138], fill=(180, 236, 168, 255))
    # the far skyline: two rows of dark buildings on the horizon, some with broken tops, with a few lit windows
    hz = h//2 + 6
    for row, (col, lo, hi, step) in enumerate([((58, 30, 120), 18, 62, 22), ((30, 15, 70), 10, 46, 17)]):
        x = -rnd.randint(0, 10)
        while x < w:
            bw = step + rnd.randint(-5, 9); bh = rnd.randint(lo, hi)
            if x + bw > w: bw = w - x
            top = hz - bh
            if rnd.random() < 0.3:   # a broken, slanted top
                d.polygon([(x, hz), (x, top + rnd.randint(4, 14)), (x + bw*0.4, top), (x + bw*0.6, top + rnd.randint(6, 16)), (x + bw, top + rnd.randint(2, 10)), (x + bw, hz)], fill=col + (255,))
            else:
                d.rectangle([x, top, x + bw, hz], fill=col + (255,))
                if rnd.random() < 0.25: d.line([(x + bw/2, top), (x + bw/2, top - rnd.randint(5, 12))], fill=col + (255,), width=1)
            for _ in range(int(bw*bh/70)):
                wx, wy = x + 2 + rnd.random()*(bw - 5), top + 5 + rnd.random()*max(1, bh - 9)
                d.rectangle([wx, wy, wx + 1.5, wy + 2], fill=rnd.choice([(120, 240, 120, 255), (255, 226, 140, 255), (190, 150, 255, 255)]))
            x += bw + rnd.randint(0, 3)
    d.rectangle([0, hz, w, h], fill=(26, 12, 58, 255))
    save(im.convert('RGB'), 'sky-smash.webp', 90)


if __name__ == '__main__':
    road(); ground(); trim(); sky()
