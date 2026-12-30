"""Felix's Cosmic Kart Cup - the 12 kart bodies and the Smash Truck (number 12, Smash Mode only), made in Blender.

    blender -b -P tools/build_karts.py        (writes models/karts.glb, then run: python3 tools/pack_assets.py)

Game coordinates: x right, y up, z forward (the kart drives toward +z), metres. The wheels, the racer, the hat, the
stickers and the trail are still put on by the game (js/models.js), so every body keeps the old one's footprint:
  wheels at x = +-1.18, z = +1.0 and -1.05 (so the body is no wider than 0.95 there),
  the racer sits at (0, seat, -0.25) with the seat back at z = -0.72,
  the sticker spots (hood and rear) given by INFO in js/models.js.
Colour slots the game fills in:  PAINT (the player's paint), PAINT2 (a darker shade of it, white for Two-tone),
DARK (trim), STRIPE (white for the Stripe pattern, else the paint).  'G#rrggbb' glows.  Everything else is as named.
Parts can carry one of the small detail pictures of tex/kart-detail.webp (see CELLS; made by tools/make_textures.py).
"""
import sys, os, math
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blender_kit import *   # noqa

P1, P2, DK, ST = 'PAINT', 'PAINT2', 'DARK', 'STRIPE'
MET, CHROME, RUB = '#8d9399', '#c9ccd2', '#22262c'
HEAD, TAIL = 'G#ffe9a8', 'G#ff4a3a'
# tex/kart-detail.webp is 4 x 2 cells; (column, row from the bottom)
CELLS = {'plain': (0, 0), 'carbon': (1, 0), 'metal': (2, 0), 'checker': (3, 0), 'plate': (0, 1), 'tread': (1, 1), 'grille': (2, 1), 'hazard': (3, 1)}


def cell(name):
    cx, cy = CELLS[name]
    return (cx/4 + 0.012, cy/2 + 0.024, (cx + 1)/4 - 0.012, (cy + 1)/2 - 0.024)


class Kart:
    def __init__(self, i, seat=0.0):
        self.p = Prop('kart%d' % i, uv=True)
        self.seat = seat

    def a(self, part, col, smooth=None, tex=None, axes=(0, 2)):
        if tex:
            part.planar_uv(cell(tex), axes[0], axes[1])
        else:
            part.point_uv(0.125, 0.25)
        self.p.add(part, col, smooth)
        return self

    # ---- the bits every kart has
    def wheel(self):   # steering column and wheel, where the racer's hands are
        s = self.seat
        self.a(tube([(0, 0.78 + s, 0.28), (0, 1.2 + s, 0.7)], 0.045, 5), DK)
        self.a(torus(0.26, 0.05, 10, 5).rot(-55, 0, 0).at(0, 1.22 + s, 0.72), DK, 60)
        self.a(cyl(0.09, 0.05, 6).rot(35, 0, 0).at(0, 1.2 + s, 0.7), CHROME)

    def chair(self, y=0.95, z=-0.72, w=0.9, h=1.0, col=DK, tex='carbon'):   # the seat back, with side bolsters and a head rest
        self.a(box(w, h, 0.2, 0.07, 2).at(0, y, z), col, 50, tex, (0, 1))
        for sx in (-1, 1):
            self.a(box(0.14, h*0.5, 0.42, 0.05).at(sx*(w/2 - 0.02), y - h*0.2, z + 0.24), col, 50)
        self.a(box(w*0.5, 0.2, 0.24, 0.07, 2).at(0, y + h/2 + 0.02, z), col, 50)

    def pipes(self, y, z, x=0.4, r=0.13, n=0.6, col=CHROME):   # two exhaust pipes pointing back
        for sx in (-1, 1):
            self.a(tube([(sx*x, y, z + n), (sx*x, y, z + 0.1), (sx*x, y + 0.03, z)], [r*0.8, r, r*1.1], 8, False), col, 60, 'metal', (2, 1))
            self.a(cyl(r*0.86, 0.03, 8).rot(90, 0, 0).at(sx*x, y + 0.03, z + 0.05), '#16181d')

    def lamps(self, x, y, z, r=0.14, col=HEAD, back=False, rim=CHROME):
        for sx in (-1, 1):
            self.a(sph(r, 8, 5).sc(1, 1, 0.45).at(sx*x, y, z), col, 60)
            if rim:
                self.a(torus(r, r*0.22, 8, 3).rot(90, 0, 0).at(sx*x, y, z - (0.02 if not back else -0.02)), rim, 60)

    def plate(self, y, z, w=0.56, h=0.28):   # the number plate on the back
        self.a(box(w + 0.06, h + 0.06, 0.04, 0.01).at(0, y, z + 0.025), DK)
        self.p.add(quad(w, h).planar_uv(cell('plate'), 0, 1).rot(0, 180, 0).at(0, y, z), '#ffffff')

    def bar(self, pts, r=0.07, col=DK, n=6):
        self.a(tube(pts, r, n), col, 60)

    def stripe(self, y, z, w=0.3, l=1.1, tilt=0.0):   # the racing stripe on the hood (shows with the Stripe pattern)
        self.a(box(w, 0.035, l, 0.01).rot(-math.degrees(tilt), 0, 0).at(0, y + 0.012, z), ST)

    def line(self, sx, sy, sz, x, y, z, col='#16181d'):   # a panel line: a thin dark strip
        self.a(box(sx, sy, sz).at(x, y, z), col)


def classic():   # 0  the classic go-kart
    k = Kart(0)
    k.a(box(1.5, 0.2, 2.9, 0.06).at(0, 0.36, 0), DK, 50, 'carbon')
    k.a(box(0.9, 0.34, 1.1, 0.1, 2).taper(0.86, 2).at(0, 0.6, 1.0), P1, 50)
    k.a(box(0.86, 0.3, 0.72, 0.08, 2).rot(-29, 0, 0).at(0, 0.73, 0.52), P1, 50)
    k.a(box(0.6, 0.06, 0.3).rot(-29, 0, 0).at(0, 0.95, 0.28), '#9fe0ff')           # little screen
    k.bar([(-1.0, 0.36, 1.42), (-0.86, 0.36, 1.62), (0.86, 0.36, 1.62), (1.0, 0.36, 1.42)], 0.12, P2, 8)   # front bumper
    for sx in (-1, 1):
        k.a(box(0.34, 0.34, 1.3, 0.1, 2).at(sx*0.86, 0.5, 0.05), P1, 50)
        k.a(box(0.04, 0.12, 0.9).at(sx*1.035, 0.52, 0.05), P2)
        k.a(box(0.1, 0.24, 0.4, 0.02).at(sx*0.72, 0.56, 1.25), DK)                      # nose struts
    k.chair()
    k.a(box(0.9, 0.5, 0.6, 0.06).at(0, 0.6, -1.2), MET, 50, 'metal')
    for i in range(4):
        k.a(box(0.96, 0.05, 0.5).at(0, 0.5 + i*0.1, -1.2), '#5a626c')
    k.a(cyl(0.2, 0.3, 8).at(0.2, 0.86, -1.1), '#d11f3a', 50)                           # air filter
    k.pipes(0.5, -1.62, 0.3, 0.09, 0.3)
    k.a(box(1.5, 0.1, 0.42, 0.03).at(0, 1.5, -1.3), P1, None, 'checker')
    for sx in (-1, 1):
        k.a(box(0.08, 0.34, 0.5, 0.02).at(sx*0.77, 1.42, -1.3), P2)
        k.a(box(0.1, 0.56, 0.12).at(sx*0.5, 1.2, -1.3), DK)
    k.stripe(0.77, 1.05)
    k.lamps(0.3, 0.6, 1.56, 0.1)
    k.plate(0.36, -1.52, 0.5, 0.25)
    k.wheel()


def buggy():   # 1  moon buggy: a high tub, a roll cage with lights, a dish
    k = Kart(1)
    k.a(box(1.6, 0.6, 2.7, 0.14, 2).at(0, 0.72, 0), P1, 50)
    k.a(box(1.2, 0.3, 0.9, 0.1, 2).at(0, 1.1, 0.85), P1, 50)
    k.a(box(1.64, 0.12, 2.3).at(0, 0.56, 0), P2)
    k.a(box(1.0, 0.03, 0.4).at(0, 1.26, 1.05), DK, None, 'grille')
    k.bar([(-0.95, 0.6, 1.42), (-0.8, 0.6, 1.56), (0.8, 0.6, 1.56), (0.95, 0.6, 1.42)], 0.1, MET, 8)
    for (x, z) in ((-0.75, 0.2), (0.75, 0.2), (-0.75, -1.1), (0.75, -1.1)):
        k.bar([(x, 1.0, z), (x, 2.3, z)], 0.065, P2)
    k.bar([(-0.75, 2.3, 0.2), (0.75, 2.3, 0.2), (0.75, 2.3, -1.1), (-0.75, 2.3, -1.1), (-0.75, 2.3, 0.2)], 0.065, P2)
    for sx in (-1, 1):
        k.bar([(sx*0.75, 1.1, -1.1), (sx*0.75, 2.3, 0.2)], 0.045, P2, 5)
        k.a(box(0.1, 0.3, 0.9, 0.03).at(sx*0.82, 0.8, -0.3), '#ffffff', None, 'hazard', (2, 1))
    k.lamps(0.4, 2.48, 0.22, 0.17)
    k.a(box(0.5, 0.36, 0.5, 0.05).at(0, 1.2, -1.15), '#e8b020')                       # gold-foil box
    k.a(cyl(0.035, 0.7, 5).at(0, 2.3, -1.1), CHROME)
    k.a(lathe([(0, 0), (0.24, 0.06), (0.4, 0.2), (0.37, 0.22), (0, 0.06)], 10).rot(-20, 0, 0).at(0, 2.96, -1.1), '#e9edf2', 60)
    k.chair(1.2, -0.75, 0.9, 0.9)
    k.lamps(0.55, 0.8, -1.36, 0.1, TAIL, True, None)
    k.stripe(1.25, 0.85, 0.3, 0.7)
    k.plate(0.6, -1.36, 0.5, 0.25)
    k.wheel()


def rocket():   # 2  rocket racer: long, low and pointed, with fins
    k = Kart(2)
    k.a(box(1.5, 0.34, 2.6, 0.12, 2).at(0, 0.44, -0.2), P1, 50)
    k.a(lathe([(0.62, 0), (0.5, 0.7), (0.24, 1.3), (0, 1.5)], 12).sc(1, 1, 0.5).rot(90, 0, 0).at(0, 0.5, 1.0), P1, 60)
    k.a(lathe([(0.26, 1.26), (0, 1.52)], 12).sc(1.02, 1, 0.52).rot(90, 0, 0).at(0, 0.5, 1.0), P2, 60)
    k.a(box(1.1, 0.26, 1.2, 0.1, 2).rot(8, 0, 0).at(0, 0.66, 0.75), P1, 50)
    for sx in (-1, 1):
        k.a(box(0.3, 0.3, 1.6, 0.1, 2).at(sx*0.8, 0.62, -0.5), P1, 50)
        k.a(box(0.04, 0.1, 1.2).at(sx*0.955, 0.64, -0.5), P2)
        k.a(prism([(0, 0), (0.9, 0), (0.5, 0.75), (0.2, 0.75)], 0.1, 0.03).rot(0, -90, 0).at(sx*0.82, 0.72, -1.15), P2)
    k.a(prism([(0, 0), (0.8, 0), (0.45, 0.7), (0.2, 0.7)], 0.1, 0.03).rot(0, -90, 0).at(0, 0.84, -1.2), P2)
    k.chair(0.9, -0.72, 0.9, 0.8)
    for sx in (-1, 1):
        k.a(lathe([(0.2, 0), (0.28, 0.1), (0.28, 0.44), (0.18, 0.5)], 10).rot(-90, 0, 0).at(sx*0.4, 0.55, -1.35), '#3a3f4a', 60, 'metal', (0, 2))
        k.a(cyl(0.2, 0.04, 10).rot(90, 0, 0).at(sx*0.4, 0.55, -1.86), 'G#ff9a2e')
    k.stripe(0.8, 0.85, 0.3, 1.1, 0.14)
    k.a(box(0.5, 0.04, 0.3).rot(-30, 0, 0).at(0, 0.84, 0.3), '#9fe0ff')
    k.wheel()


def saucer():   # 3  flying saucer on wheels
    k = Kart(3, 0.05)
    k.a(lathe([(0, 0.34), (0.9, 0.38), (1.5, 0.62), (1.55, 0.7), (1.45, 0.8), (1.2, 0.9), (0, 0.9)], 16).sc(1, 1, 1.13), P1, 60)
    k.a(lathe([(1.2, 0.9), (1.2, 1.07), (1.05, 1.07), (1.05, 0.9)], 16).sc(1, 1, 1.13), P2, 60)
    k.a(lathe([(1.5, 0.63), (1.62, 0.7), (1.5, 0.77)], 16).sc(1, 1, 1.13), CHROME, 60, 'metal', (0, 2))
    for i in range(8):
        a = i*math.pi/4 + 0.4
        k.a(sph(0.13, 6, 4).at(math.sin(a)*1.5, 0.7, math.cos(a)*1.7), 'G#ffe24a' if i % 2 else 'G#5dd6ff', 60)
    k.a(cyl(0.03, 0.5, 5).at(0, 1.05, -1.25), CHROME)
    k.a(sph(0.11, 6, 4).at(0, 1.6, -1.25), 'G#ff5ca8', 60)
    k.chair(1.3, -0.72, 0.8, 0.6, P2, None)
    k.a(lathe([(0.3, 0), (0.36, 0.12), (0.22, 0.2)], 8).rot(-90, 0, 0).at(0, 0.6, -1.7), '#3a3f4a', 60)
    k.a(cyl(0.2, 0.03, 8).rot(90, 0, 0).at(0, 0.6, -1.9), 'G#5dd6ff')
    k.stripe(1.07, 0.95, 0.3, 0.6)
    k.wheel()


def pizza():   # 4  pizza slice: the point leads, the crust is at the back
    k = Kart(4)
    tri = [(-1.0, -1.5), (1.0, -1.5), (0.16, 1.65), (-0.16, 1.65)]
    k.a(prism(tri, 0.36, 0.05).rot(-90, 0, 0).sc(1, 1, -1).flip().at(0, 0.58, 0), P1)
    k.a(prism([(-0.93, -1.42), (0.93, -1.42), (0.13, 1.5), (-0.13, 1.5)], 0.08, 0.03).rot(-90, 0, 0).sc(1, 1, -1).flip().at(0, 0.8, 0), '#f2c84a')
    k.a(tube([(-1.08, 0.72, -1.6), (-0.5, 0.76, -1.64), (0.5, 0.76, -1.64), (1.08, 0.72, -1.6)], [0.3, 0.36, 0.36, 0.3], 8), '#d9a45a', 60)
    for i, (x, z) in enumerate(((-0.5, -0.9), (0.45, -0.5), (-0.1, 0.12), (0.2, 0.8), (0.6, -1.1), (-0.55, -0.2))):
        k.a(cyl(0.19, 0.06, 8).at(x, 0.84, z), '#c8281e', 50)
        k.a(cyl(0.05, 0.02, 5).at(x + 0.05, 0.9, z - 0.04), '#a81c16')
    for (x, z, c) in ((0.0, 1.2, '#3fae3a'), (-0.3, 0.45, '#3a2a22'), (0.42, 0.15, '#3fae3a'), (0.3, -0.95, '#3a2a22'), (-0.66, -1.2, '#3fae3a')):
        k.a(torus(0.09, 0.04, 6, 3).at(x, 0.86, z), c)
    k.a(box(0.26, 0.1, 0.2, 0.04).at(-0.25, 0.86, -0.5), '#f4ecd0')            # a mushroom slice
    k.chair(1.0, -0.78, 0.9, 0.7)
    k.pipes(0.5, -1.98, 0.6, 0.08, 0.3)
    k.wheel()


def cardboard():   # 5  cardboard box with drawn-on buttons and a flag
    k = Kart(5, 0.05)
    C3 = '#2a2c30'
    k.a(box(1.8, 0.16, 2.8).at(0, 0.44, 0), P1)
    for sx in (-1, 1):
        k.a(box(0.12, 0.9, 2.8, 0.02).at(sx*0.9, 0.9, 0), P1)
        k.a(box(0.1, 0.6, 2.6, 0.02).rot(0, 0, sx*-52).at(sx*1.16, 1.5, 0), P2)       # the flaps
        k.a(box(0.02, 0.06, 2.4).at(sx*0.965, 0.9, 0), '#f2e6c8')                    # packing tape
        k.a(prism([(0, 0), (0.4, 0), (0.2, 0.3)], 0.02).rot(0, 90, 0).at(sx*0.97, 1.0, 0.7), C3)   # "this way up" arrows
        k.a(box(0.02, 0.3, 0.1).at(sx*0.97, 0.86, 0.7), C3)
    k.a(box(1.8, 0.9, 0.12, 0.02).at(0, 0.9, 1.4), P1)
    k.a(box(1.8, 0.9, 0.12, 0.02).at(0, 0.9, -1.4), P1)
    k.a(box(0.3, 0.92, 0.02).at(0, 0.9, 1.465), '#f2e6c8')
    k.a(box(0.5, 0.26, 0.04).at(-0.5, 1.0, 1.47), C3)
    k.a(sph(0.12, 6, 4).sc(1, 1, 0.4).at(0.4, 1.02, 1.46), '#d11f3a', 60)
    k.a(sph(0.12, 6, 4).sc(1, 1, 0.4).at(0.68, 1.02, 1.46), '#3fae3a', 60)
    k.a(box(1.4, 0.06, 0.04).at(0, 0.62, 1.47), C3)
    for sx in (-1, 1):                                                                 # paper-plate headlights
        k.a(cyl(0.2, 0.04, 10).rot(90, 0, 0).at(sx*0.62, 0.72, 1.46), '#fff6c8', 50)
    k.a(cyl(0.04, 1.6, 5).at(-0.8, 1.2, -1.3), '#8a5a2c')
    k.a(prism([(0, 0), (0.7, 0.2), (0, 0.4)], 0.04).at(-0.78, 2.4, -1.3), '#f4f4f4')
    k.a(box(0.9, 0.7, 0.14, 0.03).at(0, 1.0, -0.74), '#c9a878')                     # a cardboard seat back
    k.a(box(1.0, 0.36, 0.02).at(0, 0.96, -1.47), '#f2e6c8')
    k.wheel()


def dino():   # 6  dinosaur skull
    k = Kart(6)
    B1, B2 = '#f0e8d0', '#e8dfc4'
    k.a(box(1.5, 0.5, 2.0, 0.12, 2).at(0, 0.6, -0.5), P1, 50)
    k.a(sph(1.0, 12, 8).sc(0.95, 0.62, 1.15).at(0, 0.92, 0.9), B1, 60)
    k.a(box(1.5, 0.3, 1.2, 0.1, 2).taper(0.8, 2).at(0, 0.5, 1.1), B2, 50)
    for sx in (-1, 1):
        k.a(sph(0.24, 8, 5).sc(0.7, 1, 1).at(sx*0.62, 1.1, 1.2), '#3a2a22', 60)
        k.a(sph(0.08, 5, 4).at(sx*0.2, 0.98, 1.98), '#3a2a22', 60)
        k.a(cone(0.14, 0.4, 6).rot(-35, 0, sx*-20).at(sx*0.45, 1.36, 0.5), B2)
        for i in range(4):
            k.a(cone(0.16, 0.5, 6).rot(0, 0, sx*-40).at(sx*0.74, 0.8, -0.2 - i*0.4), P2)
    for i in range(-2, 3):
        k.a(cone(0.11, 0.34, 5).rot(180, 0, 0).at(i*0.3, 0.7, 1.74 - abs(i)*0.05), '#fff8e8')
    k.a(tube([(0, 0.9, -1.4), (0, 1.0, -1.75), (0, 1.25, -2.0)], [0.3, 0.2, 0.06], 6), P1, 60)    # a stubby tail
    k.chair(1.05, -0.78, 0.9, 0.9, '#7a3a22', None)
    k.wheel()


def pirate():   # 7  pirate ship with a small sail
    k = Kart(7, 0.08)
    W = '#6b4020'
    k.a(box(1.7, 0.7, 2.3, 0.16, 2).taper(0.9, 1, 1.0).sc(1, -1, 1).flip().at(0, 0.75, -0.3), P1, 50)
    k.a(lathe([(0.86, 0), (0.7, 0.6), (0.3, 1.15), (0, 1.3)], 10).sc(1, 1, 0.46).rot(90, 0, 0).at(0, 0.78, 0.8), P1, 60)
    k.a(box(1.8, 0.12, 2.4, 0.04).at(0, 1.14, -0.3), P2)
    k.a(box(1.5, 0.1, 2.1).at(0, 1.16, -0.3), W)
    for i in range(4):
        k.line(1.5, 0.11, 0.02, 0, 1.162, -1.1 + i*0.52, '#4a2c14')
    k.a(box(1.7, 0.5, 0.5, 0.06).at(0, 1.3, -1.4), P1)
    k.a(box(1.8, 0.1, 0.56, 0.03).at(0, 1.58, -1.4), P2)
    for sx in (-1, 1):
        for z in (-0.9, -0.2, 0.5):
            k.a(cyl(0.13, 0.05, 8).rot(0, 0, 90).at(sx*0.86 + 0.025, 0.8, z), '#16181d')      # portholes
            k.a(torus(0.13, 0.03, 8, 3).rot(0, 0, 90).at(sx*0.86, 0.8, z), '#e8b020')
        k.a(box(0.3, 0.3, 0.04).at(sx*0.5, 1.3, -1.66), 'G#ffc24a')
    k.a(cyl(0.06, 2.3, 6).at(0, 1.16, -1.2), W)
    sail = box(1.2, 0.9, 0.05)
    for v in sail.bm.verts:
        v.co.z += 0.14*(1 - (v.co.x/0.6)**2)
    k.a(sail.at(0, 2.6, -1.14), '#f4ecd0')
    k.a(box(1.3, 0.07, 0.07).at(0, 3.08, -1.2), W)
    k.a(box(0.5, 0.3, 0.04).at(0.28, 3.4, -1.2), '#22262c')
    k.a(sph(0.13, 6, 4).at(0, 0.9, 1.9), 'G#ffd23a', 60)
    k.bar([(0, 1.0, 1.7), (0, 1.3, 2.2)], [0.07, 0.03], W, 5)
    k.wheel()


def snowmobile():   # 8
    k = Kart(8)
    k.a(box(1.2, 0.5, 2.9, 0.14, 2).at(0, 0.6, -0.1), P1, 50)
    k.a(box(1.1, 0.4, 1.3, 0.14, 2).rot(17, 0, 0).at(0, 0.9, 0.75), P1, 50)
    k.a(box(0.9, 0.5, 0.06, 0.02).rot(-29, 0, 0).at(0, 1.36, 0.55), '#9fe0ff')
    k.a(box(0.9, 0.3, 1.2, 0.08, 2).at(0, 0.95, -0.6), DK, 50, 'carbon')
    k.a(box(1.0, 0.6, 0.2, 0.06, 2).at(0, 1.15, -1.25), DK, 50)
    k.a(box(1.3, 0.12, 0.5, 0.04).at(0, 0.42, 1.55), P2)
    for sx in (-1, 1):
        ski = prism([(-0.75, 0), (0.6, 0), (0.85, 0.22), (0.78, 0.3), (0.55, 0.1), (-0.75, 0.1)], 0.3, 0.03).rot(0, -90, 0)
        k.a(ski.at(sx*0.95, 0.12, 1.2), P2)
        k.bar([(sx*0.95, 0.2, 1.1), (sx*0.6, 0.5, 1.0)], 0.05, MET, 5)
        k.a(box(0.04, 0.16, 1.6).at(sx*0.615, 0.66, -0.3), P2)
    k.a(box(1.24, 0.16, 1.2).at(0, 0.36, -0.9), RUB, None, 'tread', (0, 2))                # the track underneath
    k.lamps(0.32, 0.95, 1.38, 0.14)
    k.lamps(0.36, 0.7, -1.57, 0.09, TAIL, True, None)
    k.stripe(1.02, 0.95, 0.3, 0.9, 0.3)
    k.plate(0.5, -1.57, 0.44, 0.22)
    k.wheel()


def toaster():   # 9  toaster with two slices of toast
    k = Kart(9, 0.12)
    k.a(box(1.7, 1.0, 2.6, 0.2, 3).at(0, 0.95, -0.1), P1, 50, 'metal', (2, 1))
    k.a(box(1.76, 0.14, 2.66, 0.04).at(0, 0.5, -0.1), DK)
    for sx in (-1, 1):                                                                 # the two slots
        k.a(box(0.5, 0.06, 0.9, 0.02).at(sx*0.46, 1.44, 0.75), DK)
    for i, (z, c) in enumerate(((-0.9, '#d9a45a'), (-1.22, '#c98a4b'))):
        toast = prism([(-0.6, 0), (0.6, 0), (0.6, 0.6), (0.5, 0.8), (-0.5, 0.8), (-0.6, 0.6)], 0.22, 0.06)
        k.a(toast.at(0, 1.33 - i*0.05, z), c)
    k.a(box(1.0, 0.56, 0.04).at(0, 1.72, -0.78), '#f2d28a')
    k.a(box(0.1, 0.5, 0.12, 0.02).at(0.9, 1.0, 0.9), DK)
    k.a(sph(0.14, 6, 4).at(0.96, 1.2, 0.9), '#d11f3a', 60)
    k.a(cyl(0.16, 0.06, 8).rot(0, 0, 90).at(-0.84, 0.8, 0.8), DK, 50)                     # the dial
    k.a(box(0.02, 0.2, 0.05).at(-0.88, 0.84, 0.8), '#f4f4f4')
    k.lamps(0.6, 0.85, 1.2, 0.13, HEAD, False, CHROME)
    k.a(box(0.9, 0.08, 0.04).at(0, 0.7, 1.21), P2)
    k.a(box(0.9, 0.3, 0.03).at(0, 1.0, 1.205), DK, None, 'grille', (0, 1))
    k.bar([(0.3, 0.6, -1.4), (0.5, 0.5, -1.7), (0.3, 0.4, -1.95)], 0.04, RUB, 5)          # the cord and plug
    k.a(box(0.2, 0.14, 0.2, 0.03).at(0.3, 0.4, -2.0), '#f4f4f4')
    k.stripe(1.445, 0.75, 0.3, 0.6)
    k.wheel()


def banana():   # 10  banana: curved, with both ends turned up
    k = Kart(10, 0.12)
    pts, rs = [], []
    for i in range(9):
        u = (i - 4)/4.0
        pts.append((0, 0.66 + u*u*0.5, u*1.72))
        rs.append(0.86 - abs(u)*0.56 if abs(u) < 0.99 else 0.14)
    body = tube(pts, rs, 8)
    for v in body.bm.verts:   # flatten the top where the racer sits, squash the height
        v.co.y = 0.66 + (v.co.y - 0.66)*0.72 if abs(v.co.z) < 1.2 else v.co.y
    k.a(body, P1, 60)
    k.a(sph(0.14, 6, 4).sc(1, 1, 1.6).at(0, 1.3, 1.78), '#5a3a1a', 60)
    k.a(sph(0.16, 6, 4).sc(1, 1, 1.6).at(0, 1.3, -1.78), '#5a3a1a', 60)
    for sx in (-1, 1):
        k.a(box(0.05, 0.03, 2.0).at(sx*0.36, 1.17, 0.05), P2)                        # the ridges of the peel
    k.a(box(1.0, 0.1, 1.4, 0.04).at(0, 0.98, -0.2), '#8a5a2c')
    k.chair(1.2, -0.85, 0.9, 0.7, '#6b4020', None)
    k.a(cyl(0.2, 0.02, 10).rot(0, 0, 90).at(0.86, 0.72, 0.3), '#2a6fd8', 50)              # the little fruit sticker
    k.a(cyl(0.2, 0.02, 10).rot(0, 0, 90).at(-0.88, 0.72, 0.3), '#2a6fd8', 50)
    k.wheel()


def starfighter():   # 11  a little starfighter of our own design, with stubby wings
    k = Kart(11, 0.12)
    k.a(lathe([(0, 0), (0.5, 0.04), (0.6, 0.3), (0.6, 2.1), (0.52, 2.4)], 12).rot(90, 0, 0).at(0, 0.8, -1.3), P1, 60)
    k.a(lathe([(0.52, 0), (0.44, 0.6), (0.2, 1.1), (0, 1.25)], 12).rot(90, 0, 0).at(0, 0.8, 1.1), '#e9edf2', 60)
    k.a(lathe([(0.61, 1.3), (0.61, 1.5)], 12).rot(90, 0, 0).at(0, 0.8, -1.3), P2, 60)
    k.a(sph(0.5, 10, 6).sc(1, 0.8, 1.8).at(0, 1.2, 0.5), '#9fe0ff', 60)
    for sx in (-1, 1):
        wing = prism([(0, -0.55), (1.3, -0.4), (1.3, 0.2), (0, 0.55)], 0.12, 0.03).rot(-90, 0, 0).sc(sx, 1, -1)
        if sx > 0:
            wing.flip()
        k.a(wing.at(sx*0.45, 0.8, -0.7), P2)
        k.a(box(0.12, 0.5, 0.9, 0.04).at(sx*1.72, 0.95, -0.85), P1)
        k.a(box(0.9, 0.02, 0.2).at(sx*1.1, 0.87, -0.7), '#ffffff', None, 'hazard')
        k.a(lathe([(0.2, 0), (0.3, 0.1), (0.3, 0.6), (0.22, 0.7)], 10).rot(-90, 0, 0).at(sx*0.45, 0.85, -1.15), '#3a3f4a', 60, 'metal', (0, 2))
        k.a(cyl(0.22, 0.04, 10).rot(90, 0, 0).at(sx*0.45, 0.85, -1.86), 'G#5dd6ff')
        k.a(sph(0.2, 6, 4).sc(1, 0.3, 1).at(sx*1.1, 0.9, -0.3), 'G#ff4a3a', 60)
        k.bar([(sx*1.72, 0.95, -0.4), (sx*1.72, 0.95, 0.3)], [0.05, 0.02], MET, 5)        # wing-tip prongs
    k.a(prism([(0, 0), (0.7, 0), (0.4, 0.75), (0.15, 0.75)], 0.1, 0.03).rot(0, -90, 0).at(0, 1.2, -1.05), P2)
    k.chair(1.15, -0.76, 0.8, 0.7)
    k.wheel()


def smash_truck():   # 12  the Smash Truck (Smash Mode): a purple and green monster truck of our own design, high on big wheels
    # The game gives this body big wheels whatever wheel set is picked (INFO[12].wr in js/models.js): radius 0.78,
    # axles at y = 0.78, z = +1.0 and -1.05. Purple and green stay; the scoop, the wing and the stripe take the paint.
    k = Kart(12, 0.75)
    PUR, PUR2, GRN, GRN2 = '#7b2ff7', '#5a1fc0', '#3ddc4a', '#b6f03c'
    k.a(box(1.0, 0.16, 3.3, 0.04).at(0, 0.95, -0.02), DK, None, 'carbon')                   # the frame
    for z in (1.0, -1.05):
        k.a(tube([(-0.98, 0.78, z), (0.98, 0.78, z)], 0.075, 6), MET, 60, 'metal', (0, 2))   # axles
        k.a(sph(0.24, 8, 5).at(0, 0.78, z), MET, 60)
        for sx in (-1, 1):
            k.a(tube([(sx*0.46, 1.14, z), (sx*0.78, 0.82, z)], 0.085, 6), GRN, 60)           # shock absorbers
            k.a(tube([(sx*0.4, 1.2, z), (sx*0.5, 1.1, z)], 0.11, 6), CHROME, 60)
            arch = tube(arc_pts(0, 0.78, z, 0.93, 35, 145, 6, 'zy'), 0.085, 4).sc(4.6, 1, 1)   # fenders over the tyres
            k.a(arch.at(sx*1.27, 0, 0), PUR2, 40)
    k.a(box(1.72, 0.85, 3.3, 0.14, 2).at(0, 1.525, -0.03), PUR, 50)                         # the body
    k.a(box(1.76, 0.1, 3.34, 0.03).at(0, 1.2, -0.03), PUR2)
    k.a(box(1.36, 0.2, 0.95, 0.07, 2).at(0, 1.98, 1.12), PUR, 50)                           # hood bulge
    k.a(box(0.56, 0.24, 0.62, 0.06).at(0, 2.14, 1.08), P1, 50)                              # the scoop
    k.a(box(0.46, 0.14, 0.03).at(0, 2.15, 1.395), DK, None, 'grille', (0, 1))
    k.a(box(1.24, 0.42, 0.05).at(0, 1.58, 1.63), DK, None, 'grille', (0, 1))                # grille
    k.a(box(1.36, 0.06, 0.07).at(0, 1.82, 1.635), CHROME)
    k.bar([(-1.0, 1.2, 1.66), (-0.86, 1.2, 1.84), (0.86, 1.2, 1.84), (1.0, 1.2, 1.66)], 0.12, CHROME, 8)   # bumpers
    k.bar([(-0.98, 1.2, -1.7), (-0.86, 1.2, -1.84), (0.86, 1.2, -1.84), (0.98, 1.2, -1.7)], 0.11, CHROME, 8)
    for sx in (-1, 1):
        k.a(torus(0.1, 0.035, 8, 4, 200).rot(0, 0, 90).at(sx*0.4, 1.05, 1.86), GRN, 60)       # tow hooks
        # jagged green teeth along the top of each side, and three slashes on the doors
        for i in range(6):
            w = 0.5
            tooth = prism([(0, 0), (w, 0), (w*0.3, -0.3 - 0.08*(i % 2))], 0.04).rot(0, 90, 0)
            k.a(tooth.at(sx*0.875, 1.93, 1.4 - i*0.52), GRN)
        for i in range(3):
            k.a(box(0.04, 0.5, 0.09).rot(28, 0, 0).at(sx*0.88, 1.48, 0.12 - i*0.17), GRN2)
        k.a(box(0.1, 0.07, 3.0).at(sx*0.84, 1.96, -0.05), GRN)
        # roll bar and exhaust stacks behind the seat
        k.bar([(sx*0.72, 1.9, -0.78), (sx*0.66, 2.95, -1.0), (0, 3.0, -1.0)], 0.07, DK)
        k.bar([(sx*0.72, 1.9, -1.5), (sx*0.66, 2.95, -1.0)], 0.055, DK, 5)
        k.a(tube([(sx*0.62, 1.9, -1.3), (sx*0.62, 2.6, -1.3), (sx*0.62, 2.74, -1.36)], [0.11, 0.11, 0.13], 8, False), CHROME, 60, 'metal', (2, 1))
        k.a(cyl(0.1, 0.03, 8).at(sx*0.62, 2.6, -1.31), '#16181d')
    for i in range(4):                                                                       # lamps on the roll bar
        k.a(sph(0.14, 8, 5).sc(1, 1, 0.6).at(-0.42 + i*0.28, 3.14, -0.96), 'G#d8ff6a' if i % 2 else 'G#c58aff', 60)
        k.a(cyl(0.035, 0.1, 5).at(-0.42 + i*0.28, 3.0, -1.0), DK)
    k.a(box(1.66, 0.07, 0.5, 0.02).rot(-8, 0, 0).at(0, 2.42, -1.62), P1, None, 'checker')    # the wing on the tail
    for sx in (-1, 1):
        k.a(box(0.07, 0.5, 0.42, 0.02).at(sx*0.7, 2.18, -1.6), P2)
    k.a(box(1.5, 0.05, 1.1).at(0, 1.955, -1.1), '#2a1650', None, 'carbon')                   # the bed
    for i in range(4):                                                                       # the same teeth across the tailgate
        k.a(prism([(0, 0), (0.42, 0), (0.14, -0.34 - 0.08*(i % 2))], 0.04).at(-0.84 + i*0.42, 1.93, -1.69), GRN)
    k.a(box(1.72, 0.07, 0.1).at(0, 1.96, -1.66), GRN)
    k.chair(1.7, -0.72, 0.9, 1.0)
    k.lamps(0.6, 1.6, 1.64, 0.15)
    k.lamps(0.64, 1.55, -1.69, 0.11, TAIL, True, None)
    k.a(box(0.3, 0.035, 0.5, 0.01).at(0, 1.965, 0.48), ST)                                   # (the stripe runs under the scoop)
    k.a(box(0.3, 0.035, 0.3, 0.01).at(0, 2.09, 1.5), ST)
    k.plate(1.3, -1.69, 0.44, 0.22)
    k.wheel()


if __name__ == '__main__':
    reset()
    for f in (classic, buggy, rocket, saucer, pizza, cardboard, dino, pirate, snowmobile, toaster, banana, starfighter, smash_truck):
        f()
    n = 0
    for p in Prop.all:
        print('KART %-8s %5d tris' % (p.name, p.tris()))
        n += p.tris()
    print('KARTS %d, %d tris' % (len(Prop.all), n))
    export(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models', 'karts.glb'))
