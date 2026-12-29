"""More scenery for tools/build_props.py: dino dig, pirate cove, volcano, blizzard, glow cave, robot factory,
launch pad, moon and the cosmic highway."""
import math
from blender_kit import *   # noqa

PI = math.pi
WOOD, WOOD2, BARK = '#a8733f', '#8a5a2c', '#7a5230'
LEAF, LEAF2, LEAF3 = '#3f9a3a', '#56b548', '#2f7d3a'
RED, BLUE, YEL, WHITE, DARK, GREY, STEEL = '#d11f3a', '#1f6fe0', '#f2c400', '#f4f4f4', '#2a2c30', '#8d96a4', '#b9bec6'
BONE, BONE2 = '#f0e8d0', '#d8ccb0'


def blob(r, seed=0, sub=2, amp=0.16, freq=None):
    return ico(r, sub).rough(r*amp, (freq or 1.4)/r, seed)


def rock(p, r, col, seed, sx=1.0, sy=0.7, sz=0.9, at=(0, 0, 0), sub=2, smooth=None):
    p.add(blob(r, seed, sub, 0.3, 1.1).sc(sx, sy, sz).at(at[0], at[1] + r*sy*0.55, at[2]), col, smooth)


# ------------------------------------------------------------------ dino dig
def dino():
    p = Prop('skull')   # a big long-snouted dinosaur skull lying on the sand, looking along +z; about 12 m long
    p.add(blob(3.0, 2, 2, 0.08).sc(1.05, 0.95, 1.2).at(0, 3.3, -1.2), BONE, 60)
    p.add(box(4.0, 2.4, 6.4, 0.7, 2).taper(0.6, 2, 0.55).at(0, 2.9, 3.2), BONE, 50)
    p.add(box(3.6, 1.0, 6.8, 0.3).taper(0.62, 2, 0.8).rot(8, 0, 0).at(0, 0.75, 2.8), BONE2, 50)
    for sx in (-1, 1):
        p.add(sph(1.0, 8, 6).sc(0.5, 1, 1.15).at(sx*2.5, 3.9, -0.6), '#3a2a22', 60)
        p.add(sph(0.36, 6, 4).sc(0.5, 1, 1).at(sx*1.1, 3.4, 5.9), '#3a2a22', 60)
        p.add(cone(0.6, 1.5, 6).rot(-30, 0, sx*-25).at(sx*1.4, 5.6, -2.4), BONE2, 50)
        for i in range(5):
            z = 1.0 + i*1.15
            w = 1.9 - i*0.2
            p.add(cone(0.3, 0.95, 5).rot(180, 0, 0).at(sx*w, 2.0, z), '#fff8e8', 50)
            p.add(cone(0.26, 0.8, 5).at(sx*(w - 0.1), 1.1 + i*0.07, z + 0.5), '#fff8e8', 50)
    p.add(tube([(0, 2.4, -3.4), (0, 1.6, -5.2), (0, 0.9, -6.6)], [1.0, 0.8, 0.6], 6), BONE2, 60)

    p = Prop('ribs')   # a piece of spine with three pairs of ribs standing out of the sand
    p.add(tube([(0, 1.0, -3.6), (0, 1.5, -1.2), (0, 1.5, 1.2), (0, 1.0, 3.6)], 0.62, 6), BONE, 60)
    for i in range(3):
        z = -2.4 + i*2.4
        p.add(sph(0.95, 7, 5).at(0, 1.5 if i == 1 else 1.3, z), BONE, 60)
        for sx in (-1, 1):
            pts = [(sx*(0.5 + math.sin(R(a))*2.6), 1.4 + (1 - math.cos(R(a)))*2.8 + math.sin(R(a))*1.0, z) for a in (0, 30, 60, 90, 125)]
            p.add(tube(pts, [0.42, 0.4, 0.36, 0.3, 0.18], 5), BONE2, 60)

    p = Prop('bone')   # one big bone, 5 m long, lying along x
    p.add(tube([(-2.2, 0.55, 0), (2.2, 0.55, 0)], 0.42, 6, False), BONE, 60)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(sph(0.72, 7, 5).at(sx*2.5, 0.62, sz*0.5), BONE, 60)

    p = Prop('tent')   # a dig tent with a table of finds
    C1, C2 = '#e8dcc0', '#c9b890'
    p.add(prism([(-3.4, 0), (3.4, 0), (0, 4.2)], 6.4).at(0, 0, 0), C1)
    p.add(prism([(-1.0, 0.02), (1.0, 0.02), (0, 2.9)], 0.2).at(0, 0, 3.2), '#5a4632')
    p.add(tube([(0, 4.2, -3.5), (0, 4.2, 3.5)], 0.12, 5), WOOD2)
    for sz in (-1, 1):
        p.add(cyl(0.1, 4.6, 5).at(0, 0, sz*3.45), WOOD2)
    for sx in (-1, 1):
        p.add(tube([(sx*3.4, 0.1, 3.2), (sx*5.2, 0, 4.6)], 0.04, 3), WHITE)
        p.add(tube([(sx*3.4, 0.1, -3.2), (sx*5.2, 0, -4.6)], 0.04, 3), WHITE)
    p.add(box(2.8, 0.16, 1.5, 0.04).at(5.4, 1.4, 0.5), WOOD)
    for (x, z) in ((4.2, -0.1), (6.6, -0.1), (4.2, 1.1), (6.6, 1.1)):
        p.add(box(0.16, 1.4, 0.16).at(x, 0.7, z), WOOD2)
    p.add(tube([(4.8, 1.62, 0.5), (5.9, 1.62, 0.7)], 0.13, 5), BONE, 60)
    p.add(box(0.7, 0.5, 0.5, 0.06).at(6.2, 1.73, 0.2), '#c8502e')
    p.add(tube([(7.6, 0, 1.6), (7.3, 2.2, 1.3)], 0.07, 4), WOOD2)
    p.add(box(0.6, 0.7, 0.08, 0.03).rot(0, 0, 8).at(7.63, 0.1, 1.62), STEEL)

    p = Prop('cactus')
    G1, G2 = '#4a9a4a', '#56a856'
    p.add(tube([(0, 0, 0), (0, 2.2, 0), (0, 3.9, 0), (0, 4.3, 0)], [0.62, 0.6, 0.52, 0.2], 8), G1, 60)
    p.add(tube([(0.5, 1.9, 0), (1.5, 2.0, 0), (1.6, 2.9, 0), (1.6, 3.4, 0)], [0.34, 0.36, 0.34, 0.14], 6), G2, 60)
    p.add(tube([(-0.5, 1.3, 0), (-1.3, 1.4, 0), (-1.4, 2.2, 0), (-1.4, 2.6, 0)], [0.3, 0.32, 0.3, 0.12], 6), G2, 60)
    p.add(sph(0.2, 5, 4).at(0, 4.35, 0), '#ff7ab8', 60)
    p.add(sph(0.16, 5, 4).at(1.6, 3.45, 0), '#ffd23a', 60)

    p = Prop('rock')   # a boulder; the game recolours it for other places
    rock(p, 1.5, '#c98f5a', 3)
    rock(p, 0.8, '#b98350', 7, at=(1.4, 0, 0.6))

    p = Prop('mesa')   # a flat-topped desert hill about 24 m across
    p.add(lathe([(13.0, -1), (12.2, 4), (11.0, 9), (10.4, 15), (10.0, 20), (0, 20.6)], 12).rough(1.4, 0.12, 2), '#c9783a')
    p.add(lathe([(11.7, 8.4), (11.3, 11.6)], 12).rough(1.2, 0.12, 2), '#a8552a')
    p.add(lathe([(10.9, 17.2), (10.6, 19.4), (10.5, 20.2), (0, 20.9)], 12).rough(1.0, 0.12, 2), '#e09a5a')

    p = Prop('digkit')   # crates, a lamp and a wheelbarrow
    p.add(box(1.8, 1.4, 1.4, 0.06).at(0, 0.7, 0), '#c98a4b')
    p.add(box(1.9, 0.2, 1.5).at(0, 0.7, 0), WOOD2)
    p.add(box(1.2, 1.0, 1.2, 0.06).rot(0, 25, 0).at(0.2, 1.9, 0), '#c98a4b')
    p.add(lathe([(0, 0.6), (0.7, 0.7), (0.95, 1.2), (0.85, 1.2), (0, 0.8)], 8).sc(1, 1, 1.4).at(2.6, 0, 0.4), '#c8502e', 60)
    p.add(cyl(0.4, 0.16, 8).rot(0, 0, 90).at(2.68, 0.4, 1.5), DARK, 50)
    for sx in (-1, 1):
        p.add(tube([(2.6 + sx*0.5, 1.0, -0.2), (2.6 + sx*0.6, 1.0, -1.6)], 0.05, 4), WOOD2)
    p.add(cyl(0.07, 2.6, 5).at(-1.8, 0, 0.6), DARK)
    p.add(sph(0.36, 7, 5).at(-1.8, 2.8, 0.6), 'G#ffe08a', 60)

    p = Prop('ammonite')   # a spiral fossil in a slab of rock
    p.add(box(4.4, 0.8, 3.8, 0.3).rough(0.12, 0.6).rot(0, 0, 10).at(0, 0.5, 0), '#b98350')
    sp = [(math.cos(t*0.55)*(0.25 + t*0.075), 1.08 + math.cos(t*0.55)*(0.25 + t*0.075)*0.176, math.sin(t*0.55)*(0.25 + t*0.075)) for t in range(20)]
    p.add(tube(sp, [0.1 + i*0.012 for i in range(20)], 5), BONE, 60)


# ------------------------------------------------------------------ pirate cove
def pirate():
    p = Prop('palm')   # a leaning palm tree with coconuts
    tr = [(0, 0, 0), (0.25, 1.6, 0), (0.7, 3.2, 0), (1.3, 4.6, 0), (1.9, 5.6, 0)]
    p.add(tube(tr, [0.42, 0.36, 0.32, 0.28, 0.24], 6), '#a8733f', 60)
    for i, (x, y, z) in enumerate(tr[1:4]):
        p.add(torus(0.36 - i*0.03, 0.06, 6, 3).rot(0, 0, -18).at(x, y, z), '#8a5a2c')
    for i in range(7):
        a = i*360/7 + 12
        leaf = prism([(0, -0.5), (1.6, -0.7), (3.4, -0.3), (4.2, 0), (3.4, 0.3), (1.6, 0.7), (0, 0.5)], 0.1).rot(90, 0, 0)
        leaf.bend(-70 if i % 2 else -52, 0, 1).rot(0, 0, 22).rot(0, a, 0).at(1.9, 5.6, 0)
        p.add(leaf, LEAF if i % 2 else LEAF2)
    for i in range(3):
        p.add(sph(0.3, 6, 4).at(1.9 + math.cos(i*2.1)*0.35, 5.3, math.sin(i*2.1)*0.35), '#6b4020', 60)

    p = Prop('barrel')
    p.add(lathe([(0, 0), (0.8, 0), (1.0, 0.6), (1.04, 1.1), (1.0, 1.6), (0.8, 2.2), (0.7, 2.2), (0.7, 2.1), (0, 2.1)], 10), '#8a5630', 60)
    for y, r in ((0.35, 0.93), (1.85, 0.93)):
        p.add(lathe([(r, y - 0.1), (r + 0.03, y + 0.1)], 10), '#3a3f48', 60)

    p = Prop('chest')   # an open treasure chest full of gold
    p.add(box(3.2, 1.6, 2.2, 0.1).at(0, 0.8, 0), '#8a5630')
    for x in (-1.2, 1.2):
        p.add(box(0.3, 1.66, 2.26).at(x, 0.8, 0), '#e8b020')
    lid = prism([(-1.1, 0)] + [(math.cos(R(a))*1.1, math.sin(R(a))*0.8) for a in range(0, 181, 30)], 3.2).rot(0, 90, 0)
    p.add(lid.rot(-70, 0, 0).at(0, 1.7, -1.3), '#8a5630')
    p.add(blob(1.2, 3, 2, 0.12).sc(1.2, 0.5, 0.8).at(0, 1.6, 0), 'G#ffd23a', 60)
    for i in range(6):
        p.add(cyl(0.22, 0.07, 6).rot(20*i, 0, 30).at(-1.2 + i*0.5, 1.95 + (i % 2)*0.12, 0.3 - (i % 3)*0.3), 'G#fff2a0')
    p.add(sph(0.26, 6, 4).at(0.4, 2.1, 0.5), 'G#ff5ca8', 60)
    p.add(box(0.5, 0.6, 0.12, 0.04).at(0, 1.0, 1.12), '#e8b020')

    p = Prop('cannon')
    p.add(tube([(0, 1.2, -1.2), (0, 1.5, 0.3), (0, 1.9, 2.2)], [0.62, 0.5, 0.38], 8), '#3a3f48', 60)
    p.add(torus(0.42, 0.1, 8, 4).rot(78, 0, 0).at(0, 1.92, 2.2), '#2a2c30', 60)
    p.add(sph(0.66, 8, 5).at(0, 1.18, -1.25), '#3a3f48', 60)
    p.add(box(1.5, 0.7, 2.6, 0.1).at(0, 0.75, -0.1), WOOD2)
    for sx in (-1, 1):
        for z in (-0.9, 0.8):
            p.add(cyl(0.48, 0.2, 8).rot(0, 0, 90).at(sx*0.85 + 0.1, 0.48, z), '#6b4020', 50)
    for i in range(3):
        p.add(sph(0.36, 6, 5).at(1.9 + (i % 2)*0.62, 0.36, 0.2 + i*0.4), '#2a2c30', 60)

    p = Prop('anchor')
    p.add(tube([(0, 0.5, 0), (0, 4.2, 0)], 0.2, 6), '#5a626c', 60)
    p.add(torus(0.42, 0.13, 8, 4).rot(90, 0, 0).at(0, 4.7, 0), '#5a626c', 60)
    p.add(tube([(-1.0, 3.6, 0), (1.0, 3.6, 0)], 0.16, 5), '#5a626c', 60)
    p.add(tube(arc_pts(0, 2.2, 0, 1.8, 200, 340, 8), 0.22, 6), '#5a626c', 60)
    for sx in (-1, 1):
        p.add(cone(0.42, 0.8, 4).rot(0, 0, sx*-35).at(sx*1.72, 1.5, 0), '#5a626c')
    Prop.all[-1].bm.verts.ensure_lookup_table()

    p = Prop('rowboat')
    hull = lathe([(0, 0.0), (0.9, 0.1), (1.3, 0.7), (1.36, 1.1), (1.24, 1.1), (1.16, 0.7), (0.8, 0.26), (0, 0.2)], 10).sc(1, 1, 2.3)
    p.add(hull, '#c8502e', 50)
    p.add(lathe([(1.3, 1.02), (1.4, 1.16)], 10).sc(1, 1, 2.3), WHITE, 50)
    for z in (-1.0, 0.9):
        p.add(box(2.3, 0.12, 0.5).at(0, 0.82, z), WOOD)
    for sx in (-1, 1):
        p.add(tube([(sx*0.4, 1.0, -0.4), (sx*2.6, 0.5, 0.6)], 0.06, 4), WOOD2)
        p.add(box(0.5, 0.06, 0.9, 0.02).rot(0, sx*-25, sx*-14).at(sx*2.9, 0.44, 0.75), WOOD2)

    p = Prop('ship')   # a small pirate ship at anchor: 22 m long, the masts 20 m high
    H1, H2 = '#7a4a26', '#5a3418'
    hull = lathe([(0, -0.6), (2.6, -0.4), (4.0, 1.4), (4.5, 3.6), (4.5, 4.4), (4.1, 4.4), (3.9, 3.4), (0, 3.4)], 12).sc(1, 1, 2.4)
    p.add(hull, H1, 50)
    p.add(lathe([(4.56, 3.2), (4.62, 3.7)], 12).sc(1, 1, 2.4), '#e8b020', 50)
    p.add(box(7.4, 3.0, 4.6, 0.2).at(0, 5.0, -8.0), H1)
    p.add(box(7.8, 0.4, 5.0).at(0, 6.6, -8.0), H2)
    for x in (-2.2, 0, 2.2):
        p.add(box(1.2, 1.2, 0.2).at(x, 5.2, -10.36), 'G#ffc24a')
    p.add(tube([(0, 3.6, 9.6), (0, 5.6, 13.6)], [0.3, 0.14], 5), H2, 60)
    for i, (z, h) in enumerate(((3.2, 19.0), (-3.6, 16.0))):
        p.add(cyl(0.34, h, 6, 0.2).at(0, 3.4, z), H2, 50)
        for j, (y, w, hh) in enumerate(((h*0.45 + 3.4, 9.0, 6.0), (h*0.8 + 3.4, 6.4, 4.0))):
            p.add(tube([(-w/2, y + hh/2, z), (w/2, y + hh/2, z)], 0.16, 4), H2)
            sail = box(w*0.94, hh, 0.2, 0.05)
            for v in sail.bm.verts:
                v.co.z += 0.9*(1 - (v.co.x/(w/2))**2)*(1 - (v.co.y/(hh/2))**2*0.6)
            p.add(sail.at(0, y, z + 0.1), '#f4ecd0' if (i + j) % 2 else '#e8dcc0', 40)
        p.add(cyl(1.0, 0.8, 8, 1.2).at(0, 3.4 + h*0.64, z), H1, 50)
    flag = box(2.4, 1.4, 0.06)
    p.add(flag.at(1.3, 23.0, 3.2), '#22262c')
    p.add(cyl(0.34, 0.07, 8).rot(90, 0, 0).at(1.3, 23.0, 3.26), WHITE)
    p.add(cyl(0.34, 0.07, 8).rot(-90, 0, 0).at(1.3, 23.0, 3.14), WHITE)
    p.add(cyl(0.08, 2.4, 4).at(0, 21.6, 3.2), H2)

    p = Prop('lighthouse')
    p.add(lathe([(4.6, -1), (4.2, 0), (3.0, 16), (3.4, 16), (3.4, 16.6), (0, 16.6)], 10), WHITE, 60)
    for y0, y1 in ((3.5, 6.5), (10, 13)):
        r0, r1 = 4.2 - y0*0.075 + 0.03, 4.2 - y1*0.075 + 0.03
        p.add(lathe([(r0, y0), (r1, y1)], 10), RED, 60)
    p.add(cyl(2.0, 2.6, 8).at(0, 16.6, 0), 'G#fff2a0', 50)
    p.add(cone(2.9, 2.4, 8).at(0, 19.2, 0), RED, 50)
    p.add(torus(3.3, 0.1, 10, 3).at(0, 17.6, 0), DARK)
    rock(p, 6.0, '#9a9da4', 4, 1.3, 0.5, 1.2, at=(0, -2.0, 0))


# ------------------------------------------------------------------ volcano
def volcano():
    p = Prop('volcano')   # the volcano in the middle of the track: 66 m radius, 62 m high
    D1, D2 = '#3a2a26', '#2a201c'
    cone_ = lathe([(68, -2), (56, 8), (40, 26), (28, 42), (21, 54), (18, 61), (15.5, 60), (14, 55), (0, 54)], 18).rough(3.0, 0.045, 3)
    p.add(cone_, D1, 70)
    p.add(cyl(15.2, 1.2, 14).at(0, 56.0, 0), 'G#ff7a1a', 50)
    p.add(blob(7.5, 2, 2, 0.2).sc(1, 0.6, 1).at(0, 58.5, 0), 'G#ffb02e', 60)
    for i in range(7):   # lava running down
        a = i*0.9 + 0.3
        pts = []
        for k in range(5):
            t = k/4.0
            rr = 17 + t*38 + math.sin(i + k)*1.2
            y = 60 - t*50 + (2.2 if k == 0 else 1.0)
            pts.append((math.sin(a + math.sin(k + i)*0.06)*rr, y - (2.5 if k == 4 else 0), math.cos(a + math.sin(k + i)*0.06)*rr))
        p.add(tube(pts, [1.5, 1.9, 2.3, 2.2, 1.0], 4), 'G#ff7a1a' if i % 2 else 'G#ffa02e')
    for i in range(5):
        a = i*1.3 + 0.9
        rock(p, 6 + i % 2*2, D2, i, 1, 0.8, 1, at=(math.sin(a)*52, 6, math.cos(a)*52))

    p = Prop('spire')   # a leaning rock needle
    p.add(lathe([(2.4, -0.5), (2.0, 2), (1.5, 6), (0.9, 10), (0.3, 13), (0, 13.6)], 7).rough(0.5, 0.3, 4).shear(0.08, 1, 0), '#4a3630')
    p.add(lathe([(1.6, -0.3), (1.2, 2), (0.6, 5), (0, 6.4)], 6).rough(0.3, 0.4, 2).at(2.4, 0, 1.0), '#3a2a26')
    p.add(lathe([(1.2, -0.3), (0.8, 1.6), (0, 3.6)], 5).rough(0.2, 0.5, 5).at(-2.0, 0, -1.2), '#2a201c')

    p = Prop('deadtree')
    C = '#2a201c'
    p.add(tube([(0, 0, 0), (0.2, 1.8, 0), (-0.1, 3.4, 0.1), (0.3, 5.0, 0)], [0.5, 0.38, 0.3, 0.16], 6), C, 60)
    p.add(tube([(0.1, 2.4, 0), (1.3, 3.4, 0.3), (1.9, 4.8, 0.2), (1.6, 5.6, 0.1)], [0.24, 0.2, 0.13, 0.05], 5), C, 60)
    p.add(tube([(0, 3.0, 0), (-1.2, 3.9, -0.3), (-1.5, 5.2, -0.2), (-2.2, 5.6, 0)], [0.22, 0.18, 0.12, 0.05], 5), C, 60)
    p.add(tube([(0.3, 5.0, 0), (0.2, 6.2, -0.5), (0.6, 7.0, -0.6)], [0.16, 0.1, 0.04], 4), C, 60)
    p.add(tube([(1.3, 3.4, 0.3), (2.3, 3.6, 0.9)], [0.12, 0.04], 4), C, 60)

    p = Prop('lavarock')
    rock(p, 1.8, '#3a2a26', 5)
    rock(p, 1.0, '#4a3630', 2, at=(1.7, 0, 0.5))
    rock(p, 0.7, '#2a201c', 8, at=(-1.5, 0, -0.8))

    p = Prop('lavapool')   # a bubbling pool with a rock rim, about 5 m across
    p.add(cyl(4.6, 0.3, 12).at(0, -0.1, 0), 'G#ff6a1a', 50)
    p.add(cyl(2.6, 0.34, 10).at(0.4, -0.1, 0.3), 'G#ffa02e', 50)
    for i in range(9):
        a = i*2*PI/9
        rock(p, 0.9 + (i % 3)*0.3, '#3a2a26' if i % 2 else '#2a201c', i, 1.2, 0.6, 0.9, at=(math.sin(a)*4.8, -0.2, math.cos(a)*4.8), sub=1)
    for (x, z, r) in ((1.2, -1.0, 0.5), (-1.5, 0.8, 0.36), (0.2, 2.0, 0.3)):
        p.add(sph(r, 6, 4).at(x, 0.2, z), 'G#ffd23a', 60)

    p = Prop('vent')   # a small smoking cone
    p.add(lathe([(2.6, -0.3), (1.8, 1.2), (1.0, 2.6), (0.7, 3.0), (0.5, 2.7), (0, 2.6)], 8).rough(0.25, 0.5, 2), '#4a3630', 60)
    p.add(cyl(0.6, 0.2, 8).at(0, 2.66, 0), 'G#ff7a1a', 50)
    for i in range(3):
        p.add(blob(0.7 + i*0.3, i, 2 if i == 2 else 1, 0.2).at(0.2*i, 3.8 + i*1.5, 0.1*i), '#b8aaa4', 70)

    p = Prop('shard')   # black glassy crystals
    for i, (x, z, h, r, lean) in enumerate(((0, 0, 4.6, 0.9, 6), (1.1, 0.4, 3.0, 0.7, -16), (-0.9, 0.5, 2.4, 0.6, 20), (0.2, -1.0, 1.8, 0.5, 8))):
        p.add(lathe([(r, -0.2), (r*0.9, h*0.7), (0, h)], 5).rot(0, i*40, lean).at(x, 0, z), '#1c1418' if i % 2 else '#2c2028')
    p.add(lathe([(0.3, 2.2), (0.32, 3.1)], 5).at(0.0, 0, 0.0).rot(0, 0, 6), 'G#ff5a2a')


# ------------------------------------------------------------------ blizzard peak
def blizzard():
    p = Prop('pine')   # a snowy pine: three tiers with snow on each
    p.add(cyl(0.34, 1.6, 6, 0.26).at(0, 0, 0), '#6b4a2c', 50)
    for i, (r, h, y) in enumerate(((2.1, 2.6, 1.1), (1.6, 2.3, 2.7), (1.05, 2.1, 4.2))):
        p.add(lathe([(r*0.3, y - 0.05), (r, y), (r*0.52, y + h*0.52)], 8), ['#2f7d3a', '#368a42', '#3f9a4a'][i])
        p.add(lathe([(r*0.56, y + h*0.48), (r*0.3, y + h*0.76), (0, y + h)], 8), WHITE, 60)

    p = Prop('pinegreen')   # the same tree without snow (other themes)
    p.add(cyl(0.34, 1.6, 6, 0.26).at(0, 0, 0), '#6b4a2c', 50)
    for i, (r, h, y) in enumerate(((2.1, 2.6, 1.1), (1.6, 2.3, 2.7), (1.05, 2.1, 4.2))):
        p.add(lathe([(r*0.3, y - 0.05), (r, y), (0, y + h)], 8), ['#2f7d3a', '#368a42', '#3f9a4a'][i])

    p = Prop('cabin')   # a log cabin with snow on the roof and a lit window
    L1, L2 = '#8a5a2c', '#7a4a26'
    for i in range(6):
        for sz in (-1, 1):
            p.add(tube([(-4.4, 0.45 + i*0.8, sz*3.0), (4.4, 0.45 + i*0.8, sz*3.0)], 0.44, 6), L1 if i % 2 else L2, 60)
        for sx in (-1, 1):
            p.add(tube([(sx*4.0, 0.85 + i*0.8 - 0.4*(i == 5), -3.4), (sx*4.0, 0.85 + i*0.8 - 0.4*(i == 5), 3.4)], 0.44, 6), L2 if i % 2 else L1, 60)
    p.add(prism([(-3.4, 0), (3.4, 0), (0, 3.0)], 8.0).rot(0, 90, 0).at(0, 4.9, 0), L1)
    an = math.degrees(math.atan2(3.0, 3.4))
    sl = math.hypot(3.4, 3.0) + 1.0
    for sz in (-1, 1):
        p.add(box(9.6, 0.4, sl).rot(sz*an, 0, 0).at(0, 6.3, sz*2.05), '#5a3418')
        p.add(box(9.8, 0.5, sl*0.96, 0.2).rough(0.15, 0.5, sz).rot(sz*an, 0, 0).at(0, 6.72, sz*1.95), WHITE, 50)
    p.add(box(1.4, 3.4, 1.4).at(2.6, 7.4, -1.0), '#8a8f9a')
    p.add(box(1.7, 0.4, 1.7, 0.1).at(2.6, 9.2, -1.0), WHITE)
    p.add(box(1.7, 2.9, 0.2).at(-1.6, 1.6, 3.46), '#5a3418')
    p.add(box(2.0, 1.7, 0.2).at(1.8, 2.8, 3.46), WHITE)
    p.add(box(1.6, 1.3, 0.26).at(1.8, 2.8, 3.48), 'G#ffd98a')
    p.add(box(0.12, 1.3, 0.3).at(1.8, 2.8, 3.5), WHITE)
    p.add(box(1.6, 0.12, 0.3).at(1.8, 2.8, 3.5), WHITE)
    p.add(blob(1.6, 3, 1, 0.2).sc(1.6, 0.4, 0.8).at(1.8, 0.3, 4.4), WHITE, 60)

    p = Prop('snowman')
    for r, y in ((1.25, 1.05), (0.9, 2.6), (0.64, 3.75)):
        p.add(sph(r, 10, 7).at(0, y, 0), WHITE, 60)
    p.add(cone(0.15, 0.8, 6).rot(90, 0, 0).at(0, 3.75, 0.55), '#ff7a1a', 50)
    for sx in (-1, 1):
        p.add(sph(0.08, 5, 4).at(sx*0.24, 3.95, 0.56), DARK, 60)
        p.add(tube([(sx*0.8, 2.8, 0), (sx*1.7, 3.4, 0.2), (sx*2.0, 3.9, 0.2)], 0.06, 4), '#6b4020')
    p.add(torus(0.62, 0.17, 10, 4).at(0, 3.22, 0), RED, 60)
    p.add(box(0.3, 0.9, 0.14, 0.04).rot(0, 0, 10).at(0.5, 2.8, 0.66), RED)
    p.add(cyl(0.9, 0.1, 10).at(0, 4.24, 0), '#2a55c8', 50)
    p.add(cyl(0.56, 0.7, 10).at(0, 4.3, 0), '#2a55c8', 50)
    for i in range(3):
        p.add(sph(0.1, 5, 4).at(0, 2.3 + i*0.34, 0.88 - abs(i - 1)*0.06), DARK, 60)

    p = Prop('icespike')   # a cluster of ice crystals
    I1, I2 = '#bfe6ff', '#8fd0f8'
    for i, (x, z, h, r, lx, lz) in enumerate(((0, 0, 6.0, 1.1, 4, 0), (1.3, 0.5, 3.8, 0.8, -18, 6), (-1.2, 0.3, 3.2, 0.7, 20, -8), (0.3, -1.2, 2.6, 0.6, 5, -20), (-0.5, 1.2, 1.9, 0.5, 10, 22))):
        p.add(lathe([(r, -0.3), (r*0.86, h*0.72), (0, h)], 6).rot(lz, i*33, lx).at(x, 0, z), I1 if i % 2 else I2)
    p.add(blob(1.6, 2, 1, 0.2).sc(1.5, 0.3, 1.4).at(0, 0.1, 0), WHITE, 60)

    p = Prop('igloo')
    p.add(sph(4.6, 12, 8).sc(1, 0.9, 1).at(0, 0, 0), '#eef4fb', 60)
    p.add(tube([(0, 1.3, 3.6), (0, 1.3, 6.4)], 1.7, 8), '#dfe8f2', 60)
    p.add(cyl(1.25, 0.2, 8).rot(90, 0, 0).at(0, 1.3, 6.3), '#3a4a6a', 50)
    for y, n in ((1.2, 10), (2.3, 9), (3.3, 7)):
        rr = math.sqrt(max(0.1, 4.6**2 - (y/0.9)**2))
        p.add(torus(rr + 0.02, 0.05, 12, 3).at(0, y, 0), '#c9d8ea')

    p = Prop('snowrock')
    rock(p, 1.6, '#9aa4b4', 5)
    p.add(blob(1.3, 5, 2, 0.14).sc(1.05, 0.34, 0.9).at(0, 1.55, 0), WHITE, 60)
    rock(p, 0.8, '#aab4c4', 3, at=(1.6, 0, 0.5))

    p = Prop('sled')
    for sx in (-1, 1):
        p.add(tube([(sx*0.7, 0.1, -1.4), (sx*0.7, 0.1, 1.2), (sx*0.7, 0.5, 1.8), (sx*0.7, 1.0, 1.7)], 0.07, 4), RED)
        for z in (-1.0, 0.6):
            p.add(box(0.1, 0.6, 0.1).at(sx*0.7, 0.44, z), RED)
    for i in range(4):
        p.add(box(0.36, 0.1, 2.9, 0.03).at(-0.6 + i*0.4, 0.8, -0.1), WOOD)
    p.add(tube([(-0.7, 1.0, 1.7), (0.7, 1.0, 1.7)], 0.06, 4), RED)

    p = Prop('peak')   # a far-away mountain with a snow cap: 80 m radius, 100 m high
    body = lathe([(84, -4), (66, 14), (46, 40), (30, 62), (0, 100)], 10).rough(7, 0.03, 4)
    p.add(body, '#c9d4e4')
    cap = lathe([(31, 60.5), (19, 76), (9, 90), (0, 101)], 10).rough(7, 0.03, 4)
    for v in cap.bm.verts:
        v.co *= 1.03
    p.add(cap, WHITE)

    p = Prop('skisign')   # a trail sign
    p.add(cyl(0.12, 3.6, 5).at(0, 0, 0), WOOD2)
    p.add(prism([(-1.4, 2.4), (1.0, 2.4), (1.5, 2.8), (1.0, 3.2), (-1.4, 3.2)], 0.14).at(0, 0, 0.14), '#3fae3a')
    p.add(prism([(1.3, 1.4), (-1.0, 1.4), (-1.5, 1.8), (-1.0, 2.2), (1.3, 2.2)], 0.14).at(0, 0, 0.14), '#1f6fe0')
    p.add(blob(0.5, 1, 1, 0.1).sc(1, 0.4, 1).at(0, 3.65, 0), WHITE, 60)


# ------------------------------------------------------------------ glow cave
def cave():
    p = Prop('crystals')   # a cluster of glowing crystals
    for i, (x, z, h, r, lx, lz) in enumerate(((0, 0, 4.4, 0.8, 5, 0), (1.0, 0.4, 2.9, 0.62, -20, 8), (-0.9, 0.4, 2.4, 0.55, 24, -6), (0.2, -0.9, 2.0, 0.5, 4, -24), (-0.3, 1.0, 1.4, 0.4, 12, 26))):
        p.add(lathe([(r*0.8, -0.3), (r, h*0.66), (0, h)], 6).rot(lz, i*37, lx).at(x, 0, z), 'G#5dd6ff')
    rock(p, 1.3, '#3a2462', 4, 1.3, 0.4, 1.2, at=(0, -0.2, 0), sub=1)

    p = Prop('mushroom')   # a big glowing mushroom
    p.add(tube([(0, 0, 0), (0.15, 1.2, 0), (0, 2.5, 0)], [0.6, 0.42, 0.46], 7), '#e8e0f4', 60)
    p.add(lathe([(0.5, 2.2), (2.0, 2.3), (1.9, 2.9), (1.2, 3.5), (0, 3.8)], 10), 'G#b05cff', 60)
    p.add(lathe([(0.5, 2.24), (2.02, 2.32)], 10).flip(), '#e8e0f4')
    for i, (a, rr, y) in enumerate(((0.4, 1.2, 3.25), (2.2, 1.4, 3.1), (4.0, 0.9, 3.5), (5.2, 1.5, 3.0), (1.3, 0.4, 3.75))):
        p.add(sph(0.26, 6, 4).sc(1, 0.5, 1).at(math.sin(a)*rr, y, math.cos(a)*rr), 'G#ffffff', 60)

    p = Prop('mushrooms')   # three thin little ones
    for i, (x, z, h, r) in enumerate(((0, 0, 2.6, 0.9), (0.9, 0.5, 1.6, 0.6), (-0.7, 0.6, 1.1, 0.5))):
        p.add(tube([(x, 0, z), (x + 0.1, h*0.5, z), (x, h, z)], 0.16, 5), '#e8e0f4', 60)
        p.add(lathe([(r, h - 0.1), (r*0.8, h + 0.4), (0, h + 0.7)], 8).at(x, 0, z), 'G#5dff9a', 60)

    p = Prop('stalagmite')
    C1, C2, C3 = '#3a2462', '#4a2f7a', '#2f1c54'
    p.add(lathe([(2.4, -0.4), (1.9, 1.2), (1.5, 3.0), (1.0, 5.6), (0.5, 8.0), (0, 9.4)], 7).rough(0.3, 0.4, 3), C1)
    p.add(lathe([(1.5, -0.3), (1.1, 1.4), (0.6, 3.4), (0, 5.0)], 6).rough(0.2, 0.5, 6).at(2.0, 0, 0.8), C2)
    p.add(lathe([(1.1, -0.3), (0.7, 1.2), (0, 3.0)], 6).rough(0.15, 0.6, 9).at(-1.7, 0, -1.0), C3)

    p = Prop('stalactite')   # hangs down from y = 0
    p.add(lathe([(2.2, 0.4), (1.7, -1.4), (1.2, -3.6), (0.6, -6.4), (0, -8.6)], 7).rough(0.3, 0.4, 2), C1)
    p.add(lathe([(1.2, 0.3), (0.8, -1.4), (0, -4.0)], 6).rough(0.2, 0.5, 5).at(1.8, 0, 0.6), C2)
    p.add(lathe([(0.34, -3.4), (0.36, -5.0), (0, -6.2)], 5).at(-1.6, 0, -0.6), 'G#5dd6ff')
    p.add(lathe([(0.9, 0.3), (0.5, -1.6), (0.36, -3.4)], 5).at(-1.6, 0, -0.6), C3)

    p = Prop('cavewall')   # a big lump of cave wall, 46 m across, 60 high
    p.add(blob(30, 3, 2, 0.22, 0.9).sc(1.5, 2.0, 1.5).at(0, 10, 0), '#2f1c54')

    p = Prop('geode')   # a cracked-open rock full of crystal
    p.add(lathe([(0, 0), (1.5, 0.2), (2.4, 1.2), (2.6, 2.4), (2.2, 2.5), (1.9, 1.6), (0, 1.0)], 8).rough(0.2, 0.5, 4), '#4a2f7a')
    for i in range(7):
        a = i*0.9
        rr = 0 if i == 0 else 1.1
        p.add(lathe([(0.34, 0), (0.3, 1.0 + (i % 3)*0.3), (0, 1.5 + (i % 3)*0.4)], 5).rot((i % 3 - 1)*18, 0, (i % 2)*16 - 8).at(math.cos(a)*rr, 1.0, math.sin(a)*rr), 'G#ff5ca8')

    p = Prop('minecart')
    p.add(prism([(-1.3, 0.9), (1.3, 0.9), (1.7, 2.3), (-1.7, 2.3)], 2.0, 0.06).at(0, 0, 0), '#6a5a8a')
    p.add(box(3.5, 0.2, 2.1).at(0, 2.3, 0), '#4a3a6a')
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(cyl(0.5, 0.2, 8).rot(90, 0, 0).at(sx*0.9, 0.5, sz*1.05 + (0.1 if sz < 0 else -0.1)), '#3a3f48', 50)
    p.add(blob(1.0, 2, 1, 0.2).sc(1.4, 0.6, 0.8).at(0, 2.4, 0), 'G#5dd6ff')
    for sz in (-1, 1):
        p.add(box(6, 0.14, 0.14).at(0, 0.07, sz*0.95), '#8d96a4')
    for i in range(5):
        p.add(box(0.36, 0.1, 2.5).at(-2.4 + i*1.2, 0.03, 0), '#6b4020')

    p = Prop('lantern')   # a lantern on a crooked post
    p.add(tube([(0, 0, 0), (0.1, 2.0, 0), (0, 3.6, 0), (0.9, 4.0, 0)], 0.11, 5), '#6b4020')
    p.add(box(0.62, 0.8, 0.62, 0.08).at(0.9, 3.36, 0), 'G#ffd98a')
    p.add(cone(0.56, 0.36, 4).rot(0, 45, 0).at(0.9, 3.76, 0), '#3a3f48')
    p.add(box(0.7, 0.1, 0.7).at(0.9, 2.94, 0), '#3a3f48')


# ------------------------------------------------------------------ robot factory
def factory():
    p = Prop('robot')   # a worker robot on treads
    C = '#e9edf2'
    for sx in (-1, 1):
        p.add(box(0.7, 0.8, 2.0, 0.3, 2).at(sx*0.8, 0.4, 0), '#3a3f4a', 50)
    p.add(box(1.7, 1.9, 1.3, 0.2, 2).at(0, 1.75, 0), C, 50)
    p.add(box(1.0, 0.7, 0.1).at(0, 1.95, 0.66), '#3a4660')
    for i, c in enumerate(('G#ff5a3a', 'G#9dff3b', 'G#ffd23a')):
        p.add(cyl(0.11, 0.08, 6).rot(90, 0, 0).at(-0.28 + i*0.28, 1.95, 0.72), c)
    p.add(cyl(0.3, 0.3, 8).at(0, 2.7, 0), '#5a626c', 50)
    p.add(box(1.5, 1.05, 1.2, 0.22, 2).at(0, 3.5, 0), '#c9ccd2', 50)
    p.add(box(1.0, 0.44, 0.1).at(0, 3.55, 0.6), 'G#5dd6ff')
    for sx in (-1, 1):
        p.add(cyl(0.16, 0.3, 6).rot(0, 0, sx*-90).at(sx*0.75, 3.5, 0), '#5a626c')
        p.add(tube([(sx*0.95, 2.4, 0), (sx*1.5, 1.9, 0.3), (sx*1.5, 1.5, 1.0)], 0.16, 5), '#8d96a4', 60)
        p.add(torus(0.22, 0.08, 6, 3, 270).rot(0, 0, 90).at(sx*1.5, 1.5, 1.25), YEL)
    p.add(cyl(0.04, 0.8, 4).at(0.3, 4.0, 0), '#8d9399')
    p.add(sph(0.16, 6, 4).at(0.3, 4.86, 0), 'G#ff7a1a', 60)
    p.add(box(1.72, 0.22, 1.32).at(0, 1.0, 0), YEL)

    p = Prop('robotarm')   # a factory arm with a claw
    p.add(cyl(1.5, 0.6, 10, 1.3).at(0, 0, 0), '#3a3f4a', 50)
    p.add(cyl(0.9, 0.9, 10).at(0, 0.6, 0), '#5a626c', 50)
    p.add(box(1.0, 5.0, 1.0, 0.16).rot(0, 0, 0).shear(-0.25, 1, 0).at(0, 3.9, 0), '#f2b800')
    p.add(cyl(0.8, 1.3, 10).rot(90, 0, 0).at(-1.25, 6.4, 0.65), '#3a3f4a', 50)
    p.add(box(4.4, 0.8, 0.8, 0.12).rot(0, 0, 22).at(0.75, 7.25, 0), '#f2b800')
    p.add(sph(0.56, 8, 5).at(2.8, 8.05, 0), '#3a3f4a', 60)
    p.add(cyl(0.2, 1.3, 6).at(2.8, 6.75, 0), '#8d96a4')
    for sx in (-1, 1):
        p.add(tube([(2.8, 6.8, 0), (2.8 + sx*0.7, 6.3, 0), (2.8 + sx*0.5, 5.6, 0)], 0.12, 4), '#5a626c')
    p.add(sph(0.3, 6, 4).at(2.8, 6.7, 0), 'G#5dd6ff', 60)
    for y in (2.2, 3.4, 4.6):
        p.add(box(1.06, 0.2, 1.06).shear(0, 1, 0).at(-0.25*(y - 1.4) + 0.62, y, 0), DARK)

    p = Prop('pipes')   # a run of pipes with a valve wheel: 14 m long
    for i, (z, r, c) in enumerate(((-0.9, 0.5, '#c8502e'), (0.2, 0.36, '#1f6fe0'), (1.0, 0.28, '#3fae3a'))):
        y = 1.6 + i*0.5
        p.add(tube([(-7, y, z), (3.6 - i, y, z), (4.4 - i, y + 0.3, z), (4.7 - i, y + 1.1, z), (4.7 - i, 6.0, z)], r, 7), c, 60)
        for x in (-6.4, -2.0, 2.0):
            p.add(torus(r + 0.06, 0.1, 7, 3).rot(0, 0, 90).at(x, y, z), '#8d96a4')
    for x in (-5, 0):
        p.add(box(0.3, 2.6, 2.8).at(x, 1.3, 0), '#5a626c')
        p.add(box(0.5, 0.2, 3.0).at(x, 0.1, 0), '#3a3f4a')
    p.add(cyl(0.08, 0.9, 5).rot(90, 0, 0).at(-3.4, 1.6, -0.9), '#8d96a4')
    p.add(torus(0.5, 0.08, 8, 4).rot(90, 0, 0).at(-3.4, 1.6, -1.8), RED, 60)

    p = Prop('gear')   # a big gear on a stand
    out = []
    n = 10
    for i in range(n):
        for da, rr in ((-0.32, 3.2), (-0.2, 4.1), (0.2, 4.1), (0.32, 3.2)):
            a = (i + da*1.0)*2*PI/n
            out.append((math.cos(a)*rr, math.sin(a)*rr))
    p.add(prism(out, 0.9, 0.08).at(0, 5.4, 0), '#8d96a4')
    p.add(cyl(1.5, 1.2, 10).rot(90, 0, 0).at(0, 5.4, -0.6), '#5a626c', 50)
    for i in range(5):
        a = i*2*PI/5
        p.add(cyl(0.42, 1.0, 6).rot(90, 0, 0).at(math.cos(a)*2.3, 5.4 + math.sin(a)*2.3, -0.5), '#3a4660')
    p.add(box(1.6, 5.6, 0.7, 0.1).taper(0.5, 1).at(0, 2.8, -0.8), '#5a626c')
    p.add(box(3.6, 0.5, 2.4, 0.1).at(0, 0.25, -0.4), '#3a3f4a')

    p = Prop('tank')   # a storage tank with a ladder and a gauge
    p.add(lathe([(0, 0.6), (2.6, 0.8), (3.0, 1.6), (3.0, 7.4), (2.6, 8.4), (0, 8.9)], 12), '#9fb4c8', 60)
    for y in (2.4, 4.6, 6.8):
        p.add(lathe([(3.04, y - 0.15), (3.04, y + 0.15)], 12), '#5a6a86', 60)
    for i in range(4):
        a = i*PI/2 + PI/4
        p.add(box(0.4, 1.6, 0.4).at(math.cos(a)*2.4, 0.5, math.sin(a)*2.4), '#3a3f4a')
    for sx in (-1, 1):
        p.add(tube([(sx*0.5, 0.2, 3.16), (sx*0.5, 8.2, 3.16), (sx*0.5, 8.6, 2.5)], 0.06, 4), YEL)
    for i in range(9):
        p.add(box(1.0, 0.08, 0.08).at(0, 0.8 + i*0.85, 3.16), YEL)
    p.add(cyl(0.6, 0.16, 8).rot(90, 0, 0).at(1.9, 3.6, 2.4).rot(0, 0, 0), WHITE, 50)
    p.add(box(0.07, 0.44, 0.06).rot(0, 0, -40).at(1.9, 3.6, 2.62), RED)
    p.add(cyl(0.5, 1.2, 8).at(0, 8.6, 0), '#5a6a86', 50)

    p = Prop('crate')   # a wooden crate; the game recolours it
    p.add(box(2, 2, 2, 0.06).at(0, 1, 0), '#c98a4b')
    for ry in (0, 90):
        for sy in (-1, 1):
            p.add(box(2.1, 0.3, 2.1).at(0, 1 + sy*0.8, 0), WOOD2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(box(0.3, 2.06, 0.3).at(sx*0.9, 1, sz*0.9), WOOD2)

    p = Prop('drum')   # an oil drum
    p.add(lathe([(0, 0), (0.92, 0), (0.96, 0.1), (0.96, 2.5), (0.92, 2.6), (0.8, 2.6), (0.8, 2.5), (0, 2.5)], 10), RED, 50)
    for y in (0.9, 1.7):
        p.add(lathe([(1.0, y - 0.07), (1.0, y + 0.07)], 10), '#8a1a26', 60)
    p.add(cyl(0.14, 0.1, 5).at(0.4, 2.5, 0.2), DARK)

    p = Prop('panel')   # a control desk with glowing buttons and a screen
    p.add(prism([(-1.0, 0), (1.0, 0), (1.0, 1.6), (0.2, 2.4), (-1.0, 2.4)], 3.4, 0.08).rot(0, -90, 0).at(0, 0, 0), '#5a6a86')
    p.add(box(2.6, 0.08, 0.9).rot(-45, 0, 0).at(0, 2.02, 0.6), '#2a3040')
    for i in range(6):
        c = ('G#ff5a3a', 'G#9dff3b', 'G#ffd23a', 'G#5dd6ff')[i % 4]
        p.add(cyl(0.14, 0.1, 6).rot(45, 0, 0).at(-1.0 + i*0.4, 2.08 - 0.0, 0.66), c)
    p.add(box(3.0, 1.8, 0.2, 0.06).at(0, 3.5, -0.8), '#2a3040')
    p.add(box(2.6, 1.4, 0.06).at(0, 3.5, -0.68), 'G#5dd6ff')
    p.add(box(0.3, 0.6, 0.3).at(0, 2.5, -0.8), '#3a3f4a')

    p = Prop('forklift')
    p.add(box(2.2, 1.3, 3.2, 0.2, 2).at(0, 1.25, -0.4), '#f2b800', 50)
    p.add(box(2.0, 0.5, 1.0, 0.1).at(0, 2.0, -1.5), '#3a3f4a')
    for sx in (-1, 1):
        for z in (-1.5, 0.7):
            p.add(cyl(0.6, 0.5, 9).rot(0, 0, 90).at(sx*1.1 + 0.25, 0.6, z), DARK, 50)
        p.add(cyl(0.08, 2.6, 4).at(sx*0.95, 1.9, -1.9), DARK)
        p.add(cyl(0.08, 2.7, 4).rot(-14, 0, 0).at(sx*0.95, 1.9, 0.9), DARK)
        p.add(box(0.2, 4.6, 0.26).at(sx*0.7, 2.5, 1.4), '#3a3f4a')
        p.add(box(0.3, 0.14, 2.4).at(sx*0.6, 0.5, 2.6), '#8d96a4')
    p.add(box(2.3, 0.14, 3.0).at(0, 4.5, -0.6), DARK)
    p.add(box(1.7, 0.9, 0.2).at(0, 1.2, 1.56), '#3a3f4a')
    p.add(box(1.4, 0.9, 0.9, 0.1).at(0, 2.35, -0.9), '#3a3f4a')
    p.add(box(2.0, 1.5, 1.6, 0.06).at(0, 1.4, 2.6), '#c98a4b')

    p = Prop('chimney')   # a tall striped chimney for far away
    p.add(lathe([(5, -1), (4.4, 6), (3.4, 40), (3.7, 40), (3.7, 42), (3.0, 42)], 10), '#b8603a', 60)
    for y in (24, 32):
        p.add(lathe([(3.9 - (y - 6)*0.0294 + 0.6, y), (3.9 - (y + 4 - 6)*0.0294 + 0.6, y + 4)], 10), WHITE, 60)


# ------------------------------------------------------------------ launch pad
def rocket_shape(p, s=1.0, body=WHITE, trim=RED):
    """a chunky rocket standing on its fins, about 15*s tall"""
    p.add(lathe([(0, 1.4), (1.2, 1.5), (1.7, 3.0), (1.75, 9.0), (1.5, 11.4)], 12).sc(s), body, 60)
    p.add(lathe([(1.5, 11.4), (0.8, 13.6), (0, 14.8)], 12).sc(s), trim, 60)
    p.add(lathe([(1.79, 8.2), (1.79, 9.0)], 12).sc(s), trim, 60)
    p.add(lathe([(1.76, 3.2), (1.79, 4.0)], 12).sc(s), trim, 60)
    p.add(lathe([(0.7, 0.3), (1.1, 0.5), (1.2, 1.5), (0, 1.5)], 10).sc(s), '#5a626c', 60)
    for i in range(3):
        a = i*120 + 60
        fin = prism([(1.6, 3.6), (3.3, 0.2), (3.3, 1.6), (1.7, 6.0)], 0.3, 0.06).rot(0, a, 0).sc(s)
        p.add(fin, trim)
    for y in (6.4, 8.0):
        p.add(sph(0.5, 8, 5).sc(1, 1, 0.4).at(0, y, 1.72).sc(s), 'G#5dd6ff', 60)
        p.add(torus(0.52, 0.09, 8, 3).rot(90, 0, 0).at(0, y, 1.74).sc(s), '#5a626c')


def launch():
    p = Prop('rocket')
    rocket_shape(p)

    p = Prop('gantry')   # the launch tower with its arms: 46 m high; the rocket stands at x = -9
    T1, T2 = '#c8502e', '#8d96a4'
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(box(0.5, 46, 0.5).at(sx*1.6, 23, sz*1.6), T1)
    for i in range(9):
        y = 2.5 + i*5
        for ry in (0, 90):
            for s2 in (-1, 1):
                p.add(box(3.6, 0.3, 0.3).rot(0, ry, 0).at(0 if ry == 0 else s2*1.6, y, s2*1.6 if ry == 0 else 0), T1)
        p.add(box(4.4, 0.24, 0.24).rot(0, 0, 48).at(0, y + 2.5, 1.62), T1)
        p.add(box(4.4, 0.24, 0.24).rot(0, 0, -48).at(0, y + 2.5, -1.62), T1)
    for i, y in enumerate((9, 18, 27, 36)):
        p.add(box(7.4, 0.5, 1.8).at(-5.0, y, 0), T2)
        p.add(box(0.8, 1.2, 2.2, 0.1).at(-8.4, y, 0), YEL)
        p.add(sph(0.4, 6, 4).at(1.9, y + 1, 1.9), 'G#ff5a3a', 60)
    p.add(box(4.6, 0.5, 4.6).at(0, 46.2, 0), T2)
    p.add(cyl(0.12, 6, 4).at(0, 46.4, 0), T2)
    p.add(sph(0.5, 6, 4).at(0, 52.6, 0), 'G#ff5a3a', 60)
    p.add(cyl(13, 1.2, 14, 12).at(-9, 0, 0), '#5a626c', 50)
    p.add(cyl(9, 0.3, 14).at(-9, 1.1, 0), '#3a3f48', 50)
    for i in range(4):
        a = i*PI/2 + PI/4
        p.add(box(1.6, 0.4, 5.6).rot(0, math.degrees(a), 0).at(-9 + math.sin(a)*9.6, 1.3, math.cos(a)*9.6), YEL)

    p = Prop('tower')   # the control tower
    p.add(lathe([(3.4, -0.5), (2.6, 1.0), (2.0, 14.0), (2.4, 14.6)], 10), '#e9edf2', 60)
    p.add(lathe([(2.4, 14.6), (4.6, 16.0), (4.9, 16.4), (4.9, 16.8), (0, 16.8)], 10), '#5a626c', 60)
    p.add(lathe([(4.7, 16.8), (5.3, 19.4)], 10), 'G#9fe8ff')
    p.add(lathe([(5.5, 19.4), (5.5, 19.9), (3.0, 20.8), (0, 21.0)], 10), '#e9edf2', 60)
    p.add(cyl(0.1, 4.0, 4).at(0, 21, 0), '#8d96a4')
    p.add(sph(0.36, 6, 4).at(0, 25.2, 0), 'G#ff5a3a', 60)
    for y in (5, 9):
        p.add(lathe([(2.0 + (14 - y)*0.046 + 0.05, y), (2.0 + (14 - y - 1.2)*0.046 + 0.05, y + 1.2)], 10), RED, 60)

    p = Prop('fueltank')   # a ball tank on legs and a long tank beside it
    p.add(sph(3.4, 12, 8).at(0, 5.0, 0), WHITE, 60)
    p.add(torus(3.44, 0.14, 12, 3).at(0, 5.0, 0), RED)
    for i in range(6):
        a = i*PI/3
        p.add(tube([(math.sin(a)*3.0, 4.2, math.cos(a)*3.0), (math.sin(a)*3.4, 0, math.cos(a)*3.4)], 0.16, 4), '#8d96a4')
    p.add(tube([(0, 8.3, 0), (0, 9.4, 0), (1.5, 9.4, 0)], 0.2, 5), '#8d96a4', 60)
    tank = lathe([(0, 0), (1.5, 0.5), (1.8, 1.4), (1.8, 7.6), (1.5, 8.5), (0, 9.0)], 10).rot(0, 0, 90).rot(0, 90, 0)
    p.add(tank.at(6.4, 2.6, 4.5), '#f2b800', 60)
    for z in (-2.8, 2.8):
        p.add(box(3.0, 1.4, 0.5).at(6.4, 0.7, z), '#5a626c')

    p = Prop('floodlight')   # a tall light mast
    p.add(cyl(0.7, 0.5, 8).at(0, 0, 0), '#5a626c', 50)
    p.add(cyl(0.24, 15, 6, 0.14).at(0, 0.4, 0), '#8d96a4', 50)
    p.add(box(3.6, 2.0, 0.5, 0.1).rot(20, 0, 0).at(0, 15.8, 0.2), '#3a3f48')
    for i in range(3):
        for j in range(2):
            p.add(box(0.9, 0.7, 0.2).rot(20, 0, 0).at(-1.1 + i*1.1, 15.4 + j*0.85, 0.5 - j*0.3), 'G#fff6c8')

    p = Prop('dish')   # a radar dish
    p.add(cyl(1.6, 1.0, 8, 1.2).at(0, 0, 0), '#5a626c', 50)
    p.add(cyl(0.5, 5.0, 6).at(0, 1.0, 0), '#8d96a4', 50)
    d = lathe([(0, 0), (2.0, 0.3), (3.6, 1.1), (4.6, 2.2), (4.5, 2.3), (3.5, 1.3), (1.9, 0.5), (0, 0.24)], 12)
    p.add(d.rot(55, 0, 0).at(0, 6.2, 0.4), '#e9edf2', 60)
    p.add(tube([(0, 6.3, 0.5), (0, 8.9, 4.2)], 0.08, 4), '#8d96a4')
    p.add(sph(0.36, 6, 4).at(0, 8.9, 4.2), 'G#ff5a3a', 60)

    p = Prop('hangar')   # a half-round hangar with a big door
    arch = [(-9, 0)] + [(math.cos(R(a))*9, math.sin(R(a))*8) for a in range(0, 181, 18)]
    p.add(prism(arch, 22).at(0, 0, 0), '#aeb9c8', 30)
    p.add(prism([(-7, 0)] + [(math.cos(R(a))*7, math.sin(R(a))*6.2) for a in range(0, 181, 18)], 0.4).at(0, 0, 11.1), '#3a4660')
    p.add(box(0.3, 6.2, 0.5).at(0, 3.1, 11.2), '#5a6a86')
    for z in (-7, 0, 7):
        p.add(prism([(-9.2, 0)] + [(math.cos(R(a))*9.2, math.sin(R(a))*8.2) for a in range(0, 181, 18)], 0.8).at(0, 0, z), '#8d96a4', 30)
    p.add(box(4, 0.3, 0.3).at(0, 6.8, 11.3), 'G#fff6c8')

    p = Prop('windsock')
    p.add(cyl(0.1, 6.5, 5).at(0, 0, 0), WHITE)
    for i in range(4):
        r0, r1 = 0.6 - i*0.1, 0.5 - i*0.1
        p.add(lathe([(r0, i*0.8), (r1, (i + 1)*0.8)], 7).rot(0, 0, -78).at(0.12, 6.3, 0), '#ff7a1a' if i % 2 == 0 else WHITE)


# ------------------------------------------------------------------ moon
def moon():
    p = Prop('lander')   # a moon lander of our own design on four legs
    GOLD, FOIL = '#e8b020', '#c9ccd2'
    oct_ = cyl(2.6, 2.0, 8).at(0, 2.4, 0)
    p.add(oct_, GOLD)
    p.add(cyl(2.7, 0.24, 8).at(0, 4.3, 0), '#5a626c')
    p.add(lathe([(2.0, 4.5), (2.2, 5.6), (1.6, 6.8), (0.8, 7.2), (0, 7.2)], 8), FOIL)
    p.add(cyl(0.7, 0.5, 8).at(0, 7.2, 0), '#5a626c', 50)
    p.add(sph(0.6, 8, 5).sc(1, 1, 0.4).at(0, 5.7, 2.05), 'G#5dd6ff', 60)
    p.add(lathe([(0.5, 2.4), (1.2, 1.3), (1.0, 1.3), (0.4, 2.3)], 8), '#3a3f48')
    for i in range(4):
        a = i*PI/2 + PI/4
        sx, sz = math.sin(a), math.cos(a)
        p.add(tube([(sx*2.3, 3.6, sz*2.3), (sx*4.6, 0.3, sz*4.6)], 0.12, 5), FOIL)
        p.add(tube([(sx*2.3, 2.5, sz*2.3), (sx*4.2, 1.0, sz*4.2)], 0.08, 4), FOIL)
        p.add(cyl(0.8, 0.2, 8).at(sx*4.6, 0.1, sz*4.6), GOLD, 50)
    for i in range(6):
        p.add(box(0.9, 0.07, 0.07).at(0, 0.7 + i*0.5, 3.0 + (2.9 - i*0.5)*0.34), FOIL)
    d = lathe([(0, 0), (0.8, 0.2), (1.2, 0.6), (1.1, 0.64), (0.7, 0.3), (0, 0.12)], 8)
    p.add(d.rot(0, 0, -40).at(1.6, 7.9, 0), WHITE, 60)
    p.add(cyl(0.05, 1.0, 4).at(1.2, 7.2, 0), FOIL)

    p = Prop('rover')   # a six-wheeled rover with a camera mast
    p.add(box(2.4, 0.7, 3.6, 0.14).at(0, 1.5, 0), WHITE)
    p.add(box(2.6, 0.1, 2.6).at(0, 1.96, -0.4), '#2a55c8')
    for i in range(4):
        p.add(box(2.6, 0.12, 0.06).at(0, 1.98, -1.4 + i*0.66), '#8fb4e8')
    for sx in (-1, 1):
        for z in (-1.5, 0, 1.5):
            p.add(cyl(0.6, 0.44, 8).rot(0, 0, 90).at(sx*1.55 + 0.22, 0.6, z), '#5a626c', 50)
            p.add(tube([(sx*1.1, 1.3, z*0.6), (sx*1.5, 0.7, z)], 0.07, 4), '#8d96a4')
    p.add(cyl(0.1, 2.0, 5).at(0.6, 1.9, 1.4), '#8d96a4')
    p.add(box(0.9, 0.44, 0.5, 0.08).at(0.6, 4.0, 1.5), WHITE)
    for sx in (-1, 1):
        p.add(cyl(0.14, 0.14, 6).rot(90, 0, 0).at(0.6 + sx*0.24, 4.0, 1.76), 'G#5dd6ff')
    d = lathe([(0, 0), (0.6, 0.16), (0.9, 0.46), (0, 0.1)], 8)
    p.add(d.rot(50, 0, 0).at(-0.7, 2.6, -1.2), '#e8b020', 60)
    p.add(cyl(0.05, 0.7, 4).at(-0.7, 1.9, -1.2), '#8d96a4')

    p = Prop('flag')   # a made-up flag: green with a white star and a yellow stripe
    p.add(cyl(0.1, 6.4, 5).at(0, 0, 0), '#e9edf2')
    p.add(sph(0.2, 6, 4).at(0, 6.5, 0), '#ffd23a', 60)
    fl = box(3.2, 2.0, 0.08)
    for v in fl.bm.verts:
        pass
    p.add(fl.at(1.7, 5.2, 0), '#3fae3a')
    p.add(box(3.24, 0.36, 0.12).at(1.7, 4.5, 0), '#ffd23a')
    star = []
    for i in range(10):
        a = PI/2 + i*PI/5
        rr = 0.56 if i % 2 == 0 else 0.24
        star.append((math.cos(a)*rr, math.sin(a)*rr))
    p.add(prism(star, 0.14).at(1.3, 5.5, 0), WHITE)
    p.add(tube([(0, 6.2, 0), (3.3, 6.2, 0)], 0.05, 4), '#e9edf2')

    p = Prop('dome')   # a moon-base dome with an airlock: 10 m radius
    p.add(lathe([(10.4, -0.3), (10.4, 1.2), (10.0, 1.2)], 14), '#8d96a4')
    p.add(sph(10, 14, 8).sc(1, 0.9, 1).at(0, 1.0, 0), '#cfe6f4', 60)
    for i in range(7):
        a = i*180/7
        p.add(torus(10.05, 0.14, 14, 3, 180).rot(0, 0, 90).sc(1, 0.9, 1).rot(0, a, 0).at(0, 1.0, 0), '#8fb4c8')
    p.add(torus(8.7, 0.14, 14, 3).at(0, 5.4, 0), '#8fb4c8')
    p.add(tube([(0, 1.9, 9.0), (0, 1.9, 12.6)], 2.1, 8), '#b9c4d2', 60)
    p.add(cyl(1.5, 0.2, 8).rot(90, 0, 0).at(0, 1.9, 12.6), 'G#9dff3b', 50)
    p.add(cyl(0.3, 1.8, 6).at(0, 9.8, 0), '#8d96a4')
    p.add(sph(0.5, 6, 4).at(0, 11.8, 0), 'G#ff5a3a', 60)

    p = Prop('crater')   # a crater ring, 5 m radius; flat enough to lie on the ground
    p.add(lathe([(6.4, -0.3), (5.2, 0.9), (4.4, 1.0), (3.6, 0.1), (0, 0.05)], 12).rough(0.2, 0.3, 2), '#a8abb8', 60)
    p.add(cyl(3.6, 0.1, 12).at(0, 0.04, 0), '#7a7c88', 50)

    p = Prop('moonrock')
    rock(p, 1.5, '#9d9fab', 9)
    rock(p, 0.7, '#8d8f98', 2, at=(1.4, 0, -0.5))

    p = Prop('solar')   # a row of solar panels
    for i in range(3):
        x = -4.4 + i*4.4
        p.add(cyl(0.14, 2.0, 5).at(x, 0, 0), '#8d96a4')
        p.add(box(4.0, 0.14, 2.6).rot(-32, 0, 0).at(x, 2.3, 0), '#2a55c8')
        for k in range(3):
            p.add(box(4.04, 0.16, 0.06).rot(-32, 0, 0).at(x, 2.3 + (k - 1)*0.44, (k - 1)*0.7), '#8fb4e8')
        p.add(box(0.06, 0.16, 2.64).rot(-32, 0, 0).at(x, 2.3, 0), '#8fb4e8')

    p = Prop('antenna')
    p.add(cyl(0.9, 0.6, 6, 0.6).at(0, 0, 0), '#5a626c')
    for i in range(3):
        a = i*2*PI/3
        p.add(tube([(math.sin(a)*1.2, 0.3, math.cos(a)*1.2), (0, 9.0, 0)], 0.07, 4), '#c9ccd2')
    for y in (3, 6):
        p.add(torus(1.2*(1 - y/9.0) + 0.05, 0.05, 6, 3).at(0, y, 0), '#c9ccd2')
    p.add(cyl(0.05, 3, 4).at(0, 9, 0), '#c9ccd2')
    p.add(sph(0.3, 6, 4).at(0, 12.1, 0), 'G#5dd6ff', 60)

    p = Prop('earth')   # the blue home world in the sky: radius 60
    p.add(sph(60, 20, 12).at(0, 0, 0), '#2a6fd8', 70)
    for i, (la, lo, r, sx, sz) in enumerate(((25, 20, 26, 1.2, 1.0), (-10, 75, 20, 0.8, 1.3), (40, -50, 22, 1.4, 0.8), (-35, -20, 16, 1, 1), (5, 150, 24, 1, 1.4), (60, 110, 14, 1.5, 0.8))):
        land = blob(r, i, 2, 0.25, 1.0).sc(sx, 0.16, sz).at(0, 59.4 - r*0.05, 0).rot(90 - la, 0, 0).rot(0, lo, 0)
        p.add(land, '#3fae3a' if i % 3 else '#56b548', 70)
    for i, (la, lo, r) in enumerate(((70, 0, 20), (-70, 60, 18), (15, -100, 13), (-20, 110, 12))):
        p.add(blob(r, i + 9, 1, 0.3).sc(1.6, 0.1, 0.9).at(0, 61.6, 0).rot(90 - la, 0, 0).rot(0, lo, 0), WHITE, 70)


# ------------------------------------------------------------------ cosmic highway
def cosmic():
    p = Prop('planet')   # a banded gas giant, radius 10: the game scales and recolours it
    bands = ['#e8a04a', '#d98a3a', '#f0b868', '#c9783a', '#e8a04a', '#f0c888', '#d98a3a']
    n = len(bands)
    for i in range(n):
        a0, a1 = -90 + 180*i/n, -90 + 180*(i + 1)/n
        prof = [(max(0, math.cos(R(a))*10), math.sin(R(a))*10) for a in (a0, (a0 + a1)/2, a1)]
        p.add(lathe(prof, 16), bands[i], 70)
    p.add(sph(1.6, 8, 5).sc(1.5, 0.7, 0.5).at(0, -2.0, 9.6), '#c8502e', 60)

    p = Prop('ringplanet')   # a ringed planet, radius 10 (rings out to 19)
    p.add(sph(10, 16, 10), '#c9b38a', 70)
    p.add(lathe([(10.0, -2.6), (10.0, -1.2)], 16).sc(0.998), '#b89a6a', 70)
    p.add(lathe([(9.3, 3.4), (9.0, 4.4)], 16).sc(1.004), '#d8c8a0', 70)
    for r0, r1, c in ((12.2, 14.6, '#e8d8b0'), (15.0, 17.0, '#c9a878'), (17.4, 19.0, '#f0e4c4')):
        ring = lathe([(r0, 0.1), (r1, 0.1), (r1, -0.1), (r0, -0.1), (r0, 0.1)], 24)
        p.add(ring, c)

    p = Prop('moonlet')   # a spotted little world, radius 10
    p.add(sph(10, 14, 9), '#9a6ad8', 70)
    for i, (la, lo, r) in enumerate(((30, 10, 3.6), (-20, 60, 2.6), (50, -70, 3.0), (-45, -30, 2.2), (0, 130, 3.4), (10, -150, 2.0), (-60, 160, 2.8))):
        p.add(sph(r, 8, 4).sc(1, 0.22, 1).at(0, 9.72, 0).rot(90 - la, 0, 0).rot(0, lo, 0), '#7a4ab8', 60)

    for k, name in enumerate(('asteroid', 'asteroid2')):
        p = Prop(name)   # floating rocks, about 4 m across, centred on the origin
        p.add(blob(2.0, 5 + k*4, 2, 0.34, 1.0).sc(1.3 - k*0.2, 0.9, 1.0 + k*0.3), '#7a7388')
        for i in range(3):
            a = i*2.1 + k
            p.add(sph(0.5, 6, 3).sc(1, 0.3, 1).at(0, 1.74, 0).rot(40 + i*50, 0, 0).rot(0, math.degrees(a), 0), '#5a5468', 60)

    p = Prop('station')   # a space station: a hub, a ring, solar wings; about 40 m across, centred on the origin
    p.add(lathe([(0, -7), (2.4, -6), (3.0, -3), (3.0, 3), (2.4, 6), (0, 7)], 10), '#cfd6e0', 60)
    p.add(torus(11, 1.5, 18, 6), '#aeb9c8', 60)
    for i in range(4):
        a = i*90
        p.add(tube([(0, 0, 3), (0, 0, 9.6)], 0.5, 5).rot(0, a, 0), '#8d96a4')
    for i in range(12):
        a = i*30 + 15
        p.add(box(1.2, 0.8, 0.2).at(0, 0.2, 12.52).rot(0, a, 0), 'G#9dff3b' if i % 2 else 'G#5dd6ff')
    for sy in (-1, 1):
        p.add(tube([(0, sy*6.6, 0), (0, sy*12, 0)], 0.3, 5), '#8d96a4')
        for sx in (-1, 1):
            p.add(box(9, 0.16, 3.6).at(sx*5.6, sy*11, 0), '#2a55c8')
            for k in range(4):
                p.add(box(0.1, 0.2, 3.64).at(sx*(1.8 + k*2.5), sy*11, 0), '#8fb4e8')
    p.add(sph(0.8, 8, 5).at(0, 7.6, 0), 'G#ff5a3a', 60)
    p.add(lathe([(0, 0), (2.4, 0.5), (3.4, 1.4), (0, 0.4)], 10).rot(180, 0, 0).at(0, -7.4, 0), '#e9edf2', 60)

    p = Prop('satellite')   # centred on the origin, 10 m across
    p.add(box(1.8, 2.4, 1.8, 0.2).at(0, 0, 0), '#e8b020')
    for sx in (-1, 1):
        p.add(tube([(sx*0.9, 0, 0), (sx*1.8, 0, 0)], 0.12, 4), '#8d96a4')
        p.add(box(3.6, 0.1, 1.8).rot(20, 0, 0).at(sx*3.6, 0, 0), '#2a55c8')
        for k in range(3):
            p.add(box(0.08, 0.14, 1.84).rot(20, 0, 0).at(sx*(2.4 + k*1.2), 0, 0), '#8fb4e8')
    d = lathe([(0, 0), (0.9, 0.2), (1.4, 0.7), (1.3, 0.74), (0, 0.14)], 10)
    p.add(d.rot(90, 0, 0).at(0, 0.2, 1.0), WHITE, 60)
    p.add(cyl(0.04, 1.4, 4).rot(90, 0, 0).at(0, 0.2, 1.0), '#8d96a4')
    p.add(sph(0.2, 5, 4).at(0, 0.2, 2.5), 'G#ff5a3a', 60)
    p.add(cyl(0.05, 1.6, 4).at(0.5, 1.2, -0.5), '#c9ccd2')

    p = Prop('comet')   # a glowing comet with a tail along -z, centred on the origin
    p.add(blob(1.6, 3, 2, 0.2), 'G#bff4ff', 60)
    p.add(lathe([(1.5, 0), (1.0, 5), (0.4, 11), (0, 16)], 8).rot(-90, 0, 0).at(0, 0, -0.4), 'G#5dd6ff')
    p.add(lathe([(0.9, 0), (0.5, 4), (0, 9)], 6).rot(-90, 0, 0).rot(0, 9, 0).at(0.9, 0.3, -0.4), 'G#b05cff')
    p.add(lathe([(0.8, 0), (0.4, 3), (0, 7)], 6).rot(-90, 0, 0).rot(0, -10, 0).at(-0.9, -0.3, -0.4), 'G#ffffff')

    p = Prop('star')   # a little glowing star, 1 m radius: the game recolours it
    pts = []
    for i in range(10):
        a = PI/2 + i*PI/5
        rr = 1.0 if i % 2 == 0 else 0.44
        pts.append((math.cos(a)*rr, math.sin(a)*rr))
    st = prism(pts, 0.1)
    for v in st.bm.verts:
        pass
    p.add(st, 'G#fff6a0')
    p.add(ico(0.42, 1).sc(1, 1, 0.9), 'G#fff6a0')

    p = Prop('ufo')   # a friendly flying saucer of our own design, centred on the origin, 8 m across
    p.add(lathe([(0, -0.9), (1.6, -0.8), (4.0, 0), (1.8, 0.7), (0, 0.8)], 14), '#b9bec6', 60)
    p.add(sph(1.7, 10, 6).sc(1, 0.8, 1).at(0, 0.7, 0), 'G#9fe8ff', 60)
    for i in range(8):
        a = i*PI/4
        p.add(sph(0.3, 5, 4).at(math.sin(a)*3.0, 0.05, math.cos(a)*3.0), 'G#ffe24a' if i % 2 else 'G#ff5ca8', 60)
    p.add(lathe([(0.9, -0.85), (1.2, -1.3), (0, -1.3)], 8), '#5a626c')


def more():
    dino(); pirate(); volcano(); blizzard(); cave(); factory(); launch(); moon(); cosmic()
