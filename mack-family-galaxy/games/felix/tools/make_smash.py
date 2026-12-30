"""Felix's Cosmic Kart Cup - the two code-made pictures of Smash Mode (the purple and green secret unlock).

    python3 tools/make_smash.py        (needs Pillow; then run: python3 tools/pack_assets.py)

It writes
  tex/kart-paint-8.webp    256 x 256, seamless: the "Smash" kart pattern (garage pattern 11), purple and green zigzags
  tex/sticker-smash.webp   256 x 256, transparent: the "Smash" sticker (garage sticker 25), a green starburst, no letters
Both can be repainted by hand: keep the file names and sizes. The two garage icons of Smash Mode
(tex/kart-icon-12.webp, the Smash Truck, and tex/wheel-icon-smash.webp, its wheels) are pictures of the game's own
3D models; see "Smash Mode" in tools/README.md.
"""
import os, sys, math
sys.dont_write_bytecode = True
from PIL import Image, ImageDraw, ImageFilter

TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tex')
PUR, PUR2, GRN, GRN2, INK = (123, 47, 247), (84, 26, 190), (61, 220, 74), (182, 240, 60), (30, 12, 64)
S = 4   # drawn four times too big, then shrunk, for smooth edges


def pattern():
    n = 256*S
    im = Image.new('RGB', (n, n), PUR)
    d = ImageDraw.Draw(im)
    period, amp, rows = n//4, n//9, 4        # four teeth across, four bands down: it repeats in both directions
    band = n//rows
    for r in range(-1, rows + 1):
        y0 = r*band
        pts_top, pts_bot = [], []
        for i in range(-1, 10):
            x = i*period//2
            up = (i % 2 == 0)
            pts_top.append((x, y0 + (0 if up else amp)))
            pts_bot.append((x, y0 + band//2 + (0 if up else amp)))
        d.polygon(pts_top + pts_bot[::-1], fill=GRN)
        d.line(pts_top, fill=INK, width=S*4, joint='curve')
        d.line(pts_bot, fill=INK, width=S*4, joint='curve')
        # a lighter flash inside the green band and a darker one inside the purple
        d.line([(x, y + band//5) for (x, y) in pts_top], fill=GRN2, width=S*5, joint='curve')
        d.line([(x, y + band//4) for (x, y) in pts_bot], fill=PUR2, width=S*5, joint='curve')
    im = im.resize((256, 256), Image.LANCZOS)
    im.save(os.path.join(TEX, 'kart-paint-8.webp'), quality=88, method=6)


def star(cx, cy, r_out, r_in, n, turn=0.0, wob=0.0):
    pts = []
    for i in range(n*2):
        a = turn + math.pi*i/n
        r = (r_out*(1 + wob*math.sin(i*2.3)) if i % 2 == 0 else r_in)
        pts.append((cx + math.sin(a)*r, cy - math.cos(a)*r))
    return pts


def sticker():
    n = 256*S
    c = n/2
    im = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon(star(c, c, n*0.49, n*0.3, 12, 0.13, 0.07), fill=INK + (255,))
    d.polygon(star(c, c, n*0.45, n*0.28, 12, 0.13, 0.07), fill=PUR + (255,))
    d.polygon(star(c, c, n*0.37, n*0.22, 12, 0.39, 0.09), fill=INK + (255,))
    d.polygon(star(c, c, n*0.345, n*0.2, 12, 0.39, 0.09), fill=GRN + (255,))
    d.polygon(star(c, c - n*0.01, n*0.2, n*0.105, 8, 0.2, 0.05), fill=GRN2 + (255,))
    d.polygon(star(c, c - n*0.01, n*0.09, n*0.045, 6, 0.0), fill=(255, 255, 255, 255))
    for (a, r) in ((0.5, 0.43), (2.2, 0.45), (3.9, 0.44), (5.4, 0.46)):   # little sparks flying off
        x, y = c + math.sin(a)*n*r, c - math.cos(a)*n*r
        d.polygon(star(x, y, n*0.035, n*0.014, 4, a), fill=GRN2 + (255,))
    im = im.resize((256, 256), Image.LANCZOS)
    im.save(os.path.join(TEX, 'sticker-smash.webp'), quality=90, method=6)


if __name__ == '__main__':
    pattern()
    sticker()
    print('wrote tex/kart-paint-8.webp, tex/sticker-smash.webp')
