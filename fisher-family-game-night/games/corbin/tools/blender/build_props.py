"""Build the scenery, items, hats and wheels of Corbin's Kart Clash as smooth low-poly models.

Run:  blender -b -P tools/blender/build_props.py -- <game folder> [names]
Writes <game folder>/models/props.json: {v, props:{name:{pal, def, parts:{m}}}}.

Axes are the game's: x sideways, y up, z forward. Every prop stands on the ground at the origin, sized as the
code-built one it replaces (js/scenery.js, js/track.js, js/race.js, js/models.js), so the game can drop it in the
same place. Colours: a name such as 'c', 'wall' or 'roof' is filled in by the game (the default is in DEF);
anything starting with # is fixed.
"""
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kc_lib import Part

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'
ONLY = argv[1].split(',') if len(argv) > 1 else None
W, DK, GREY, CHROME, GLASS, WOOD, YEL = '#f4f4f4', '#2a2c30', '#8d9399', '#c9ccd2', '#9fd0ff', '#8a5a2c', '#f2c400'
SCAR, GRAY = '#ba0c2f', '#a7b1b7'
PROPS, DEF = {}, {}


def prop(name, **defaults):
    def reg(fn):
        PROPS[name] = fn; DEF[name] = defaults; return fn
    return reg


def shade(hx, f):
    return '#' + ''.join('%02x' % max(0, min(255, round(int(hx[i:i + 2], 16)*f))) for i in (1, 3, 5))


def ball(P, r, x, y, z, role, n=8, rings=5, sx=1, sy=1, sz=1):
    pr = [(0, -r)] + [(math.sin(PI*i/rings)*r, -math.cos(PI*i/rings)*r) for i in range(1, rings)] + [(0, r)]
    return P.lathe(pr, role, n=n, at=(x, y, z), scale=(sx, sy, sz))


# ---------------------------------------------------------------- plants and rocks
def _tree(P):
    P.lathe([(0.62, 0), (0.4, 0.4), (0.3, 1.5), (0.26, 2.6)], 't', n=6, caps=False)
    P.tube([(0.2, 1.7, 0), (0.75, 2.5, 0.2)], [0.13, 0.08], 't', sides=4, caps=False)
    P.blob([(0, 3.4, 0, 1.7), (-0.9, 3.7, -0.6, 1.15), (0.3, 3.1, 1.0, 1.1), (0.9, 3.4, -0.5, 1.0), (-0.6, 3.0, 0.8, 0.9)], 'a', res=0.5, faces=74)
    P.blob([(0.9, 4.35, 0.3, 1.15), (0.2, 4.8, -0.1, 0.8)], 'b', res=0.5, faces=26)


@prop('tree', t='#7a5230', a='#3f9a3a', b='#56b548')
def tree(P): _tree(P)


@prop('pine', top='#3f9a4a')
def pine(P):
    P.lathe([(0.42, 0), (0.3, 0.3), (0.24, 1.3)], '#6b4a2c', n=6, caps=False)
    for (yb, r, h, c) in ((0.9, 1.95, 2.6, '#2f7d3a'), (2.6, 1.45, 2.2, '#368a42'), (4.1, 0.95, 1.8, 'top')):
        P.lathe([(r*0.3, yb + 0.22), (r, yb), (r*0.52, yb + h*0.5), (0, yb + h)], c, n=8, lobes=lambda k: 1.0 if k % 2 else 0.84, caps=False)


@prop('bush', c='#3f9a3a')
def bush(P):
    P.blob([(0, 0.62, 0, 0.95), (0.6, 0.5, 0.3, 0.62), (-0.55, 0.48, -0.25, 0.66), (0.1, 0.5, -0.6, 0.55)], 'c', res=0.32, faces=44)


@prop('rock', c='#8d9096')
def rock(P): P.rock(1.0, 0, 0, 0, 'c', seed=7, sub=2, rough=0.2)


@prop('corn')
def corn(P):
    G1, G2 = '#5f9a2c', '#4c8424'
    P.lathe([(0.42, 0), (0.22, 2.8)], G1, n=4, rot=(0, 0.6, 0), caps=False)
    for (a, y) in ((0.4, 2.0), (3.4, 1.4)):
        ca, sa = math.cos(a), math.sin(a)
        P.tube([(ca*0.2, y - 0.5, sa*0.2), (ca*0.95, y + 0.3, sa*0.95)], [0.2, 0.03], G2, sides=3, caps=False)
    P.lathe([(0, 1.8), (0.24, 2.2), (0, 2.75)], '#f2c41e', n=3, at=(0.36, 0, 0.1), caps=False)


@prop('hay')
def hay(P):
    P.box(2.4, 1.4, 1.5, 0, 0.7, 0, '#e2b53a', bevel=0.16, seg=1)
    for x in (-0.6, 0.6): P.box(0.1, 1.44, 1.54, x, 0.7, 0, '#b8862a', bevel=0)
    P.box(2.3, 0.05, 1.3, 0, 1.4, 0, '#edc75a', bevel=0)


@prop('pumpkin')
def pumpkin(P):
    pr = [(0, 0.06), (0.62, 0.12), (0.9, 0.6), (0.62, 1.1), (0.14, 1.16)]
    P.lathe(pr, '#f07a1a', n=12, lobes=lambda k: 1.0 if k % 2 else 0.86, caps=False)
    P.tube([(0, 1.1, 0), (0.03, 1.38, 0), (0.16, 1.52, 0)], [0.13, 0.09, 0.07], '#4a7a2a', sides=5)


@prop('snowman')
def snowman(P):
    ball(P, 1.2, 0, 1.0, 0, '#ffffff', n=8, rings=5); ball(P, 0.85, 0, 2.5, 0, '#ffffff', n=8, rings=5); ball(P, 0.6, 0, 3.6, 0, '#ffffff', n=8, rings=5)
    P.cyl(0.13, 0.7, 0, 3.6, 0.85, '#ff7a1a', r2=0.0, rot=(PI/2, 0, 0), seg=6)
    P.lathe([(0.92, 3.0), (0.95, 3.14), (0.7, 3.2)], '#d11f3a', n=8, caps=False)                          # scarf
    P.box(0.3, 0.9, 0.12, 0.5, 2.7, 0.72, '#d11f3a', rot=(0.15, 0, -0.2), bevel=0)
    P.lathe([(0.95, 4.02), (0.95, 4.1), (0.62, 4.1), (0.6, 4.75), (0, 4.78)], ['#22262c', '#22262c', '#d11f3a', '#22262c'], n=8)   # top hat with a scarlet band
    for sd in (-1, 1):
        ball(P, 0.085, sd*0.22, 3.75, 0.54, '#22262c', n=4, rings=2)
        P.tube([(sd*0.75, 2.7, 0), (sd*1.5, 3.2, 0.1), (sd*1.8, 3.65, 0.1)], 0.06, '#6b4a2c', sides=3, caps=False)
    for y in (2.2, 2.6): ball(P, 0.09, 0, y, 0.82 if y > 2.4 else 0.78, '#22262c', n=4, rings=2)


@prop('lolly', c='#ff4f6a')
def lolly(P):
    P.lathe([(0.17, 0), (0.15, 3.4)], '#ffffff', n=6, caps=False)
    pr = [(0, -0.26), (1.3, -0.26), (1.6, -0.1), (1.6, 0.1), (1.3, 0.26), (0, 0.26)]
    P.lathe(pr, 'c', n=12, at=(0, 4.8, 0), rot=(PI/2, 0, 0))
    for sd in (-1, 1):                                                                                     # the white swirl on each face
        pts = [(math.cos(t*1.5)*(0.15 + t*0.175), 4.8 + math.sin(t*1.5)*(0.15 + t*0.175), sd*0.265) for t in range(8)]
        P.tube(pts, 0.1, '#ffffff', sides=3, caps=False)


@prop('gumdrop', c='#ffb02e')
def gumdrop(P):
    P.lathe([(1.5, 0), (1.6, 0.25), (1.5, 0.9), (1.1, 1.6), (0.55, 1.95), (0, 2.02)], 'c', n=12)


@prop('mesa', top='#ff8fc2')
def mesa(P):
    lob = lambda k: (1.0, 0.93, 1.03, 0.96, 0.9, 1.02, 0.95, 1.04, 0.92, 0.98)[k % 10]
    P.lathe([(1.08, 0), (1.0, 0.12), (0.98, 0.38), (1.03, 0.4), (1.03, 0.6), (0.97, 0.62), (0.95, 0.92), (1.05, 0.96), (1.02, 1.03), (0.6, 1.07), (0, 1.07)],
            ['#c98f5a', '#c98f5a', '#8a4f2a', '#8a4f2a', '#8a4f2a', '#c98f5a', 'top', 'top', 'top', 'top'], n=10, lobes=lob)


@prop('planet', c='#3f7fe0')
def planet(P):
    ball(P, 1.0, 0, 0, 0, 'c', n=14, rings=9)


@prop('pring', ring='#c9b38a')
def pring(P):
    P.lathe([(1.35, 0), (1.7, 0.13), (2.05, 0), (1.7, -0.13), (1.35, 0)], 'ring', n=20, caps=False)


# ---------------------------------------------------------------- buildings
def plate(P, w, h, x, y, z, role, ry=0):
    """A flat one-sided panel facing +z (turned by ry): windows, doors and signs on walls cost 2 triangles instead of a box's 12."""
    c, sn = math.cos(ry), math.sin(ry)
    vs = [P.bm.verts.new((x + px*c, y + py, z - px*sn)) for (px, py) in ((-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2))]
    f = P.bm.faces.new(vs); P._paint([f], role); f.smooth = False


def window(P, x, y, z, w, h, c='#ffe9a0', face=1, frame=W, side=False):
    # x (side walls) or z (front and back walls) is given 0.1 out from the wall
    if side:
        plate(P, w + 0.4, h + 0.4, x - face*0.07, y, z, frame, face*PI/2); plate(P, w, h, x - face*0.04, y, z, c, face*PI/2)
    else:
        plate(P, w + 0.4, h + 0.4, x, y, z - face*0.07, frame, 0 if face > 0 else PI); plate(P, w, h, x, y, z - face*0.04, c, 0 if face > 0 else PI)


@prop('house', wall='#b8bcc2', roof='#c8102e')
def house(P):
    P.box(18, 7, 12, 0, 3.5, 0, 'wall', bevel=0)
    P.prism([(-9, 7), (9, 7), (0, 12.6)], -6, 6, 'wall')
    P.slab((-10.3, 5.0), (0, 13.0), -6.7, 6.7, 0.55, 'roof'); P.slab((0, 13.0), (10.3, 5.0), -6.7, 6.7, 0.55, 'roof')
    P.box(0.7, 0.5, 13.6, 0, 13.0, 0, 'roof', bevel=0.12, seg=1)
    P.box(1.7, 3.6, 1.7, 4.6, 11.4, -2.5, '#a8503f', bevel=0); P.box(2.0, 0.4, 2.0, 4.6, 13.2, -2.5, '#d8d2c4', bevel=0)
    P.box(1.8, 3.2, 0.3, 0, 1.6, 6.1, '#c8102e', bevel=0); P.box(2.5, 3.7, 0.2, 0, 1.75, 6.03, W, bevel=0)
    P.box(0.14, 0.14, 0.14, 0.6, 1.6, 6.3, YEL, bevel=0); P.box(3.4, 0.4, 1.6, 0, 0.2, 6.7, '#d8d2c4', bevel=0.1, seg=1)
    for sd in (-1, 1):
        window(P, sd*5, 4.0, 6.1, 2.4, 2.0)
        for s2 in (-1, 1): plate(P, 0.6, 2.2, sd*5 + s2*1.7, 4.0, 6.05, 'roof')
        window(P, sd*9.0, 4.0, -1.5, 2.2, 2.0, face=sd, side=True); window(P, sd*5, 4.0, -6.1, 2.4, 2.0, face=-1)
    window(P, 0, 9.3, 6.1, 1.6, 1.6)


@prop('barn')
def barn(P):
    R, RF = '#b3261e', '#3a3f4a'
    P.box(14, 8, 18, 0, 4, 0, R, bevel=0)
    out = [(-7, 8), (7, 8), (4.7, 10.9), (0, 12.6), (-4.7, 10.9)]
    P.prism(out, -9, 9, R)
    ro = [(-7.9, 7.3), (-4.9, 11.2), (0, 13.0), (4.9, 11.2), (7.9, 7.3)]
    for i in range(4): P.slab(ro[i], ro[i + 1], -9.7, 9.7, 0.5, RF)
    P.box(5, 5.5, 0.4, 0, 2.75, 9.1, '#f4f1e8', bevel=0)
    for sg in (-1, 1): P.box(0.4, 7.2, 0.12, 0, 2.75, 9.34, R, rot=(0, 0, sg*0.74), bevel=0)
    for sd in (-1, 1): P.box(0.5, 8, 0.3, sd*6.85, 4, 9.05, '#f4f1e8', bevel=0); P.box(0.3, 8, 0.5, sd*7.05, 4, -8.85, '#f4f1e8', bevel=0)
    P.box(6.2, 0.5, 0.3, 0, 5.75, 9.2, '#f4f1e8', bevel=0); window(P, 0, 9.4, 9.1, 1.8, 1.8, c='#2a2420', frame='#f4f1e8')
    P.lathe([(0.7, 13.0), (0.7, 14.0), (0, 14.9)], ['#f4f1e8', R], n=4, at=(0, 0, 0), rot=(0, PI/4, 0))   # cupola


@prop('silo')
def silo(P):
    P.lathe([(3.3, 0), (3.2, 0.4), (3.2, 11.2), (3.32, 11.2), (3.32, 12.0), (3.2, 12.0), (3.2, 13.0), (2.6, 14.5), (1.3, 15.4), (0, 15.6)],
            ['#8d9399', '#aeb3b8', '#c8102e', '#c8102e', '#c8102e', '#aeb3b8', '#8d9399', '#8d9399', '#8d9399'], n=14)
    for y in (3.5, 7.2): P.lathe([(3.24, y), (3.27, y + 0.12), (3.24, y + 0.24)], '#9aa0a6', n=14, caps=False)
    P.tube([(0, 0.2, 3.3), (0, 13, 3.3)], 0.14, '#6a6f76', sides=4)


def _shop(P, h):
    C = '#d8d2c4'
    P.box(12.5, h, 11, 0, h/2, 0, 'wall', bevel=0)
    P.box(13.1, 0.7, 11.6, 0, h + 0.35, 0, C, bevel=0.18, seg=1)
    plate(P, 5.0, 2.7, -2.7, 1.75, 5.53, C); plate(P, 4.6, 2.3, -2.7, 1.75, 5.56, GLASS)
    plate(P, 1.7, 2.7, 2.6, 1.35, 5.54, '#5a3a22'); plate(P, 1.0, 1.0, 2.6, 1.9, 5.57, GLASS)
    P.box(9.5, 0.9, 0.2, 0, 4.75, 5.56, '#f4f1e8', bevel=0); plate(P, 7.2, 0.3, 0, 4.75, 5.67, 'wall2')
    y = 7.2 if h < 10 else 6.9
    while y < h - 1.2:
        for i in (-1, 0, 1):
            plate(P, 2.3, 2.2, i*3.6, y, 5.53, C); plate(P, 1.9, 1.8, i*3.6, y, 5.56, '#2c3a4a')
        y += 3.0
    P.box(2.2, 1.0, 1.8, -3, h + 1.1, -2, GREY, bevel=0)


@prop('shop9', wall='#a8503f', wall2='#7a3a2e')
def shop9(P): _shop(P, 9)


@prop('shop12', wall='#a8503f', wall2='#7a3a2e')
def shop12(P): _shop(P, 12)


@prop('shop15', wall='#a8503f', wall2='#7a3a2e')
def shop15(P): _shop(P, 15)


@prop('awning', awn='#f2c400')
def awning(P):
    for i in range(5):
        P.box(2.0, 0.22, 2.3, (i - 2)*2.0, 3.35, 6.45, 'awn' if i % 2 == 0 else W, rot=(0.35, 0, 0), bevel=0)
        plate(P, 2.0, 0.5, (i - 2)*2.0, 2.78, 7.53, 'awn' if i % 2 == 0 else W); plate(P, 2.0, 0.5, (i - 2)*2.0, 2.78, 7.53, 'awn' if i % 2 == 0 else W, PI)


@prop('tower')
def tower(P):
    T1, T2, R = '#b8bec4', '#9aa0a6', '#c8102e'
    P.lathe([(0, 10.6), (3.4, 11.4), (5.2, 13.2), (5.5, 13.6), (5.5, 20.4), (5.7, 20.5), (6.3, 20.5), (3.4, 23.4), (0.5, 24.9), (0, 25.0)],
            [T2, T2, T2, T1, T1, R, R, R, R], n=12)
    P.lathe([(5.56, 16.2), (5.56, 17.8)], SCAR, n=12, caps=False)                                            # scarlet band round the tank
    P.lathe([(5.5, 13.9), (6.3, 13.9), (6.3, 14.2), (5.5, 14.2)], GREY, n=12, caps=False)                     # walkway
    for i in range(4):
        a = i*PI/2 + PI/4; x, z = math.cos(a)*5.4, math.sin(a)*5.4
        P.tube([(x*1.12, 0, z*1.12), (x, 13.8, z)], 0.36, GREY, sides=5)
        a2 = a + PI/2; x2, z2 = math.cos(a2)*5.4, math.sin(a2)*5.4
        for (y0, y1) in ((1.5, 6.5), (7.5, 12.5)): P.tube([(x*1.1, y0, z*1.1), (x2*1.02, y1, z2*1.02)], 0.12, GREY, sides=3, caps=False)
    P.lathe([(0.9, 0), (0.9, 10.8)], GREY, n=6, caps=False)
    P.cyl(0.12, 2.0, 0, 26, 0, DK, seg=4); ball(P, 0.3, 0, 27, 0, '#e02b2b', n=5, rings=3)


@prop('goal')
def goal(P):
    P.lathe([(0.5, 0), (0.3, 0.5), (0.25, 4.0)], YEL, n=6, caps=False)
    P.tube([(-3, 9, 0), (-3, 4.3, 0), (-2.7, 4, 0), (2.7, 4, 0), (3, 4.3, 0), (3, 9, 0)], 0.2, YEL, sides=5)
    P.cyl(0.55, 1.6, 0, 1.0, 0, SCAR, seg=6)


@prop('fpost', c='#9a6a3a')
def fpost(P):
    P.lathe([(0.3, 0), (0.3, 1.7), (0, 2.05)], 'c', n=4, rot=(0, PI/4, 0), caps=False)


@prop('garage')
def garage(P):
    P.box(8, 4.6, 9, 0, 2.3, 0, '#aeb3b8', bevel=0); P.slab((-4.5, 4.4), (0, 5.9), -4.8, 4.8, 0.4, '#c8102e'); P.slab((0, 5.9), (4.5, 4.4), -4.8, 4.8, 0.4, '#c8102e')
    P.prism([(-4, 4.6), (4, 4.6), (0, 5.8)], -4.5, 4.5, '#aeb3b8')
    P.box(5.4, 3, 0.3, 0, 1.6, 4.5, W, bevel=0)
    for i in range(3): P.box(5.2, 0.08, 0.34, 0, 0.9 + i*0.75, 4.5, CHROME, bevel=0)
    P.box(5.9, 3.4, 0.2, 0, 1.7, 4.44, '#d8d2c4', bevel=0)


@prop('deck')
def deck(P):
    P.box(9, 0.5, 7, 0, 0.55, 0, '#b98350', bevel=0.08, seg=1)
    for x in (-4, 4):
        for z in (-3, 3): P.box(0.4, 0.4, 0.4, x, 0.2, z, WOOD, bevel=0)
    P.lathe([(0.12, 0.8), (0.1, 3.9)], '#888888', n=5, caps=False)
    P.lathe([(2.7, 3.55), (1.4, 4.2), (0, 4.55)], YEL, n=8, lobes=lambda k: 1.0, caps=False)
    P.lathe([(2.7, 3.55), (2.72, 3.25)], SCAR, n=8, caps=False)
    P.lathe([(0.9, 0.8), (0.9, 1.75), (0, 1.75)], W, n=8, at=(2.6, 0, 1.6)); P.lathe([(0.12, 0.8), (0.12, 1.7)], GREY, n=4, at=(2.6, 0, 1.6), caps=False)


@prop('swing')
def swing(P):
    R, B = '#d11f3a', '#1f6fe0'
    for sx in (-4, 4):
        P.tube([(sx, 0, -1.9), (sx, 5.0, 0), (sx, 0, 1.9)], 0.17, R, sides=5)
    P.tube([(-4.2, 5.0, 0), (4.2, 5.0, 0)], 0.17, YEL, sides=5)
    for x in (-1.5, 1.5):
        P.box(1.2, 0.14, 0.5, x, 1.2, 0, B, bevel=0.05, seg=1)
        for s2 in (-0.5, 0.5): P.tube([(x + s2, 1.2, 0), (x + s2, 5.0, 0)], 0.035, CHROME, sides=3, caps=False)


@prop('castle')
def castle(P):
    S1, S2 = '#e6c98a', '#d9b872'
    P.lathe([(0.95, 0), (0.9, 1.2), (1.0, 1.25), (1.0, 1.5), (0.7, 1.5), (0.6, 2.3), (0, 2.45)], [S1, S1, S1, S2, S2, S2], n=8)
    P.tube([(0, 2.4, 0), (0, 3.1, 0)], 0.03, WOOD, sides=3); P.box(0.5, 0.3, 0.03, 0.26, 2.95, 0, SCAR, bevel=0)


@prop('dock')
def dock(P):
    P.box(8, 0.4, 5, 0, 0.5, 0, '#b98350', bevel=0.08, seg=1)
    for x in (-3.6, 3.6):
        for z in (-2.2, 2.2): P.lathe([(0.28, 0), (0.28, 1.0), (0, 1.1)], WOOD, n=5, at=(x, 0, z), caps=False)
    P.box(0.5, 2.6, 0.5, -3, 1.3, 0, WOOD, bevel=0.06, seg=1); P.box(4.5, 0.2, 1, -4.5, 2.6, 0, YEL, bevel=0.07, seg=1)
    P.tube([(2.5, 0.7, 2.3), (2.5, 1.9, 2.3), (3.3, 1.9, 2.3), (3.3, 0.7, 2.3)], 0.08, CHROME, sides=4)


@prop('windmill')
def windmill(P):
    P.lathe([(0.55, 0), (0.3, 1.0), (0.24, 12)], '#3a3f4a', n=6, caps=False)
    for i in range(3): P.tube([(math.cos(i*2.1)*1.6, 0, math.sin(i*2.1)*1.6), (0, 7, 0)], 0.1, '#3a3f4a', sides=3, caps=False)
    for i in range(12):
        a = i*PI/6
        P.box(0.75, 2.6, 0.08, math.sin(a)*2.0, 12 + math.cos(a)*2.0, 0.45, GREY, rot=(0.25, 0, -a), bevel=0)
    P.lathe([(3.3, -0.05), (3.4, 0), (3.3, 0.05)], '#6a6f76', n=12, at=(0, 12, 0.45), rot=(PI/2, 0, 0), caps=False)
    ball(P, 0.4, 0, 12, 0.5, SCAR, n=6, rings=4); P.box(0.1, 1.6, 2.4, 0, 12.3, -1.8, SCAR, bevel=0)


@prop('toybox')
def toybox(P):
    P.box(34, 16, 26, 0, 8, 0, '#1f6fe0', bevel=1.2, seg=1); P.box(35, 1.2, 27, 0, 16.6, 0, '#ffd23a', bevel=0.5, seg=1)
    for sd in (-1, 1): P.box(0.6, 12, 22, sd*17.1, 8, 0, '#ffd23a', bevel=0)
    for i, c in enumerate(('#e02b2b', '#ffd23a', '#2fb84a')): P.star(2.6, 1.2, 0.4, (i - 1)*9, 8, 13.1, c)
    ball(P, 6, -6, 20, 0, '#f4f4f4', n=10, rings=6); P.lathe([(5.9, -1.0), (6.06, 0), (5.9, 1.0)], '#e02b2b', n=10, at=(-6, 20, 0), caps=False)
    ball(P, 5, 6, 19, 2, '#e07a22', n=10, rings=6)


@prop('bed')
def bed(P):
    P.box(90, 14, 60, 0, 7, 0, '#c8102e', bevel=2, seg=1); P.box(86, 6, 56, 0, 17, 0, '#1f6fe0', bevel=2.4, seg=2)
    P.box(30, 5, 18, -15, 22, -18, '#f4f4f4', bevel=2.2, seg=2); P.box(4, 30, 62, -46, 15, 0, '#8a5a2c', bevel=1, seg=1)
    for x in (-40, 40):
        for z in (-26, 26): P.lathe([(2.4, -3), (2.4, 0), (1.6, 0.1)], '#8a5a2c', n=6, at=(x, 0, z))


@prop('toyrocket')
def toyrocket(P):
    P.lathe([(2.0, 0.6), (3.0, 2.2), (3.0, 7.5), (2.2, 10.5), (0.9, 13.2), (0, 14.0)], ['#3a3f4a', '#f4f4f4', '#e02b2b', '#e02b2b', '#e02b2b'], n=12)
    for i in range(3):
        a = i*2.094; P.prism([(2.6, 0), (5.2, 0), (5.0, 1.2), (2.9, 5.0)], -0.18, 0.18, '#e02b2b', rot=(0, a, 0))
    P.lathe([(0, -0.3), (1.0, -0.2), (1.0, 0.2), (0, 0.3)], GLASS, n=10, at=(0, 6.5, 2.95), rot=(PI/2, 0, 0)); P.ring(1.05, 0.18, 0, 6.5, 3.0, CHROME, seg=10, sides=4)


@prop('hoop')
def hoop(P):
    P.tube([(0, 0, 0), (0, 5.2, 0), (0, 6.0, 0.5)], 0.2, DK, sides=5); P.cyl(0.9, 0.3, 0, 0.15, 0, DK, seg=8)
    P.box(3.2, 2.2, 0.2, 0, 6.4, 0.6, W, bevel=0.08, seg=1); P.box(1.2, 0.9, 0.22, 0, 6.0, 0.62, '#e02b2b', bevel=0); P.box(0.9, 0.6, 0.24, 0, 6.0, 0.62, W, bevel=0)
    P.lathe([(0.75, 0), (0.83, 0.07), (0.75, 0.14)], '#e07a22', n=12, at=(0, 5.55, 1.5), caps=False)
    P.lathe([(0.45, -1.0), (0.72, 0)], W, n=8, at=(0, 5.55, 1.5), caps=False)


@prop('flag')
def flag(P):
    P.tube([(0, 0, 0), (0, 3.1, 0)], 0.07, CHROME, sides=4); ball(P, 0.13, 0, 3.15, 0, YEL, n=5, rings=3)
    pts = [(0.05, 2.0), (0.7, 2.1), (1.4, 1.95), (2.05, 2.05), (2.05, 3.0), (1.4, 2.9), (0.7, 3.05), (0.05, 2.95)]
    P.prism(pts, -0.03, 0.03, SCAR); P.box(2.0, 0.22, 0.08, 1.05, 2.5, 0, GRAY, bevel=0)


@prop('seats', c=SCAR)
def seats(P):
    P.prism([(3.3, 0), (3.3, 1.1), (1.1, 1.1), (1.1, 0.8), (-1.1, 0.8), (-1.1, 0.5), (-3.3, 0.5), (-3.3, 0)], -0.5, 0.5, 'c', rot=(0, -PI/2, 0))


def _fan(P, up):
    P.lathe([(0.72, 0), (0.42, 1.08)], 'c', n=4, rot=(0, PI/4, 0), caps=False)
    ball(P, 0.43, 0, 1.4, 0, 'skin', n=4, rings=2)
    if up:
        for sd in (-1, 1): P.tube([(sd*0.5, 0.8, 0), (sd*0.95, 1.8, 0)], [0.17, 0.12], 'c', sides=3, caps=False)


@prop('fan', c='#c8102e', skin='#f2c29b')
def fan(P): _fan(P, False)


@prop('fan2', c='#c8102e', skin='#f2c29b')
def fan2(P): _fan(P, True)


@prop('floodlight')
def floodlight(P):
    P.lathe([(1.3, 0), (0.9, 1.5), (0.6, 30)], GREY, n=6, caps=False)
    P.box(10, 5, 0.6, 0, 33, -0.5, '#4a4f58', bevel=0.2, seg=1)
    for sd in (-1, 1): P.tube([(sd*3, 30.6, -0.6), (0, 28, 0)], 0.2, GREY, sides=3, caps=False)


@prop('awall', c='#e02b2b')
def awall(P):
    P.hull([(-0.5, 0.36, 0.1, 1.2, 4), (-0.47, 0.5, 0, 1.3, 5), (0.47, 0.5, 0, 1.3, 5), (0.5, 0.36, 0.1, 1.2, 4)], 'c', n=8)


@prop('car')
def car(P):
    B = '#1f6fe0'
    P.hull([(-3.8, 1.9, 0.6, 1.5, 4), (-3.3, 2.4, 0.45, 1.9, 5), (3.2, 2.4, 0.45, 1.8, 5), (3.8, 2.0, 0.6, 1.5, 4)], B, n=12)
    P.hull([(-2.3, 1.7, 1.7, 2.4, 4), (-1.7, 2.1, 1.7, 3.3, 4.5), (1.0, 2.1, 1.7, 3.3, 4.5), (2.0, 1.8, 1.7, 2.3, 4)], GLASS, n=12)
    P.box(4.0, 0.14, 2.6, 0, 3.32, -0.35, B, bevel=0.05, seg=1)
    for sx in (-1, 1):
        for z in (-2.4, 2.4): P.lathe([(0.8, -0.3), (0.85, 0), (0.8, 0.3), (0.4, 0.34), (0, 0.34)], [DK, DK, CHROME, CHROME], n=10, at=(sx*2.3, 0.85, z), rot=(0, 0, -sx*PI/2))
        ball(P, 0.28, sx*1.5, 1.25, 3.75, '#ffe08a', n=6, rings=4, sz=0.5); P.box(0.6, 0.3, 0.1, sx*1.6, 1.35, -3.8, '#e0202c', bevel=0)
    P.box(4.9, 0.4, 0.3, 0, 0.7, 3.85, CHROME, bevel=0.1, seg=1); P.box(4.9, 0.4, 0.3, 0, 0.7, -3.85, CHROME, bevel=0.1, seg=1)


@prop('bin')
def bin_(P):
    G1, G2 = '#2f7d3a', '#3f9a4a'
    P.lathe([(1.55, 0), (1.8, 3.1), (1.98, 3.15), (1.98, 3.45), (1.2, 3.75), (0, 3.8)], [G1, G2, G2, G2, G2], n=10)
    P.tube([(-0.5, 3.75, 0), (-0.5, 4.05, 0), (0.5, 4.05, 0), (0.5, 3.75, 0)], 0.1, DK, sides=4)
    for sd in (-1, 1): P.lathe([(0.5, -0.15), (0.5, 0.15)], DK, n=8, at=(sd*1.5, 0.5, -1.0), rot=(0, 0, PI/2))


@prop('cooler')
def cooler(P):
    P.lathe([(1.9, 0), (2.1, 0.3), (2.1, 2.9), (2.22, 2.95), (2.22, 3.3), (1.6, 3.45), (0.6, 3.45), (0.6, 3.8), (0, 3.8)],
            ['#e07a22', '#e07a22', W, W, W, W, W, W], n=12)
    P.lathe([(2.13, 1.2), (2.13, 2.0)], W, n=12, caps=False)
    P.cyl(0.18, 0.6, 0, 0.7, 2.25, W, rot=(PI/2, 0, 0), seg=6)


@prop('crater')
def crater(P):
    P.lathe([(1.25, 0), (1.1, 0.22), (0.95, 0.3), (0.8, 0.16), (0.62, 0.2), (0.38, 0.34), (0, 0.4)], ['#9d9fab', '#9d9fab', '#8d8f98', '#7e808a', '#8d8f98', '#8d8f98'], n=14,
            lobes=lambda k: (1.0, 0.95, 1.04, 0.97, 1.02, 0.94, 1.0)[k % 7])


# ---------------------------------------------------------------- lights
@prop('lamp')
def lamp(P):
    P.lathe([(0.32, 0), (0.2, 0.5), (0.13, 0.7), (0.12, 4.2)], '#22262c', n=6, caps=False)
    P.lathe([(0.2, 4.2), (0.5, 4.35), (0.12, 5.25), (0, 5.3)], '#22262c', n=6, caps=False)


@prop('lampglow')
def lampglow(P):
    P.lathe([(0, 4.2), (0.44, 4.36), (0.42, 4.6), (0.3, 4.95), (0, 5.1)], '#ffe08a', n=8)


@prop('lantern')
def lantern(P):
    P.lathe([(0.26, 0), (0.17, 0.4), (0.15, 2.9)], '#4a3524', n=5, caps=False)
    P.lathe([(0.55, 2.82), (0.5, 2.9)], '#2a2420', n=4, rot=(0, PI/4, 0)); P.lathe([(0.62, 3.76), (0.2, 4.1), (0, 4.15)], '#2a2420', n=4, rot=(0, PI/4, 0))
    for i in range(4):
        a = i*PI/2 + PI/4; P.tube([(math.cos(a)*0.5, 2.9, math.sin(a)*0.5), (math.cos(a)*0.5, 3.78, math.sin(a)*0.5)], 0.045, '#2a2420', sides=3, caps=False)
    P.ring(0.14, 0.03, 0, 4.25, 0, '#2a2420', seg=6, sides=3)


@prop('lanternglow')
def lanternglow(P):
    P.lathe([(0.38, 2.9), (0.4, 3.76)], '#ffc24a', n=4, rot=(0, PI/4, 0))


# ---------------------------------------------------------------- toy blocks and books
@prop('brick', c='#e02b2b')
def brick(P): P.box(1, 1, 1, 0, 0.5, 0, 'c', bevel=0.07, seg=1)


@prop('stud', c='#e02b2b')
def stud(P): P.lathe([(0.42, -0.05), (0.42, 0.24), (0.36, 0.3), (0, 0.3)], 'c', n=8)


@prop('book', c='#e02b2b')
def book(P):
    P.box(9, 0.2, 6.5, 0, 0.1, 0, 'c', bevel=0); P.box(9, 0.2, 6.5, 0, 1.2, 0, 'c', bevel=0)
    P.lathe([(0.65, -3.25), (0.65, 3.25)], 'c', n=8, at=(-4.4, 0.65, 0), rot=(PI/2, 0, 0))
    P.box(8.5, 0.9, 6.2, 0.2, 0.65, 0, '#f4efe0', bevel=0)
    P.box(4.5, 0.03, 0.8, 0.3, 1.31, 1.2, '#f4efe0', bevel=0)


# ---------------------------------------------------------------- track furniture
@prop('gantry')
def gantry(P):
    # made for a road 17 wide (posts at x = +-10.1); the game stretches it sideways to fit other roads
    for sd in (-1, 1):
        P.lathe([(0.75, 0), (0.75, 0.5), (0.4, 0.8), (0.36, 6.4)], [GRAY, GRAY, SCAR], n=8, at=(sd*10.1, 0, 0), caps=False)
        ball(P, 0.5, sd*10.1, 8.3, 0, YEL, n=6, rings=4)
        P.lathe([(0.3, 7.8), (0.22, 8.0)], DK, n=6, at=(sd*10.1, 0, 0), caps=False)
    P.box(21, 1.7, 0.6, 0, 7, 0, '#20232a', bevel=0.16, seg=1)
    for sd in (-1, 1): P.tube([(-10.2, 6.1 + (0.0 if sd < 0 else 1.8), 0), (10.2, 6.1 + (0.0 if sd < 0 else 1.8), 0)], 0.12, SCAR, sides=4)
    for i in range(12):
        for r in (0, 1):
            if (i + r) % 2 == 0:
                for fz in (-0.31, 0.31): P.box(20.4/12, 0.72, 0.02, -10.2 + 20.4/12*(i + 0.5), 7 + (r - 0.5)*0.72, fz, W, bevel=0)


@prop('ramp')
def ramp(P):
    # unit width: the game stretches it across the road
    P.prism([(0.05, 0), (0.05, 1.15), (-0.2, 1.2), (-5.9, 0.05), (-5.9, 0)], -0.5, 0.5, '#c98a4b', rot=(0, -PI/2, 0))
    P.box(1.0, 0.24, 0.5, 0, 1.08, -0.1, '#8a5a2c', bevel=0)
    for sd in (-1, 1): P.prism([(0.1, 0), (0.1, 1.3), (-0.2, 1.35), (-5.9, 0.2), (-5.9, 0)], -0.012, 0.012, SCAR, at=(sd*0.5, 0, 0), rot=(0, -PI/2, 0))


@prop('arrow')
def arrow(P):
    P.prism([(-0.5, -0.55), (0.5, -0.55), (0.5, 0.0), (1.2, 0.0), (0, 0.55), (-1.2, 0.0), (-0.5, 0.0)], -0.03, 0.03, '#ffd23a', rot=(PI/2, 0, 0))


@prop('tramp')
def tramp(P):
    # radius 1, legs 5.2 tall: the game scales x and z by the radius
    P.lathe([(0.84, 5.0), (0.86, 5.12)], '#2a2f3a', n=20); P.lathe([(0.86, 4.95), (1.0, 4.95), (1.02, 5.2), (0.86, 5.3)], '#1f6fe0', n=20, caps=False)
    for k in range(6):
        a = k*PI/3 + PI/6; x, z = math.sin(a), math.cos(a)
        P.tube([(x*0.95, 0, z*0.95), (x*0.95, 5.0, z*0.95)], 0.028, YEL, sides=5, caps=False)
        P.tube([(x*0.98, 5.2, z*0.98), (x*1.0, 8.4, z*1.0)], 0.013, '#2a2f3a', sides=4, caps=False)
    P.lathe([(0.99, 6.8), (1.0, 6.84)], '#3a4150', n=20, caps=False); P.lathe([(1.0, 8.3), (1.01, 8.4)], '#1f6fe0', n=20, caps=False)


# ---------------------------------------------------------------- things on the road, pickups, items
@prop('otractor')
def otractor(P):
    R = '#c8102e'
    P.hull([(-0.5, 0.85, 0.9, 2.2, 4), (1.7, 0.8, 0.9, 2.2, 4), (1.95, 0.6, 1.0, 2.0, 3)], R, n=10)
    P.box(2.0, 1.7, 1.8, 0, 2.3, -1.2, R, bevel=0.15, seg=1); P.box(2.06, 0.9, 1.3, 0, 2.7, -1.15, GLASS, bevel=0)
    P.box(2.3, 0.16, 2.1, 0, 3.24, -1.2, W, bevel=0.06, seg=1)
    P.box(1.1, 0.8, 0.08, 0, 1.6, 1.97, DK, bevel=0)
    for sx in (-1, 1): ball(P, 0.16, sx*0.55, 1.95, 1.9, '#ffe08a', n=5, rings=3)
    P.lathe([(0.11, 2.2), (0.11, 3.4), (0.17, 3.4), (0.17, 3.7)], '#3a3f4a', n=6, at=(0.5, 0, 1.2))
    for (x, z, r) in ((-1.2, 1.3, 0.8), (1.2, 1.3, 0.8), (-1.3, -1.2, 1.4), (1.3, -1.2, 1.4)):
        sx = 1 if x > 0 else -1
        P.lathe([(r*0.5, -0.3), (r, -0.26), (r, 0.26), (r*0.5, 0.3), (r*0.45, 0.36), (0, 0.36)], [DK, DK, DK, YEL, YEL], n=10, at=(x, r, z), rot=(0, 0, -sx*PI/2))


@prop('oghost')
def oghost(P):
    C = '#eaf4ff'
    P.lathe([(1.0, 0.55), (1.15, 0.9), (1.12, 2.0), (0.95, 2.7), (0.55, 3.15), (0, 3.25)], C, n=12, lobes=lambda k: 1.0, caps=False)
    P.lathe([(1.0, 0.55), (0.95, 0.75)], C, n=12, lobes=lambda k: 1.12 if k % 2 else 0.8, caps=False)
    for sx in (-1, 1):
        ball(P, 0.17, sx*0.36, 2.2, 0.98, '#2a2a4a', n=6, rings=4, sy=1.4, sz=0.5)
        P.tube([(sx*1.0, 1.9, 0.2), (sx*1.55, 2.2, 0.5)], [0.25, 0.16], C, sides=5)
    ball(P, 0.2, 0, 1.75, 1.06, '#2a2a4a', n=6, rings=4, sy=0.8, sz=0.5)


@prop('ocone')
def ocone(P):
    O = '#ff7a1a'
    P.box(1.3, 0.14, 1.3, 0, 0.07, 0, O, bevel=0.05, seg=1)
    P.lathe([(0.56, 0.14), (0.4, 0.55), (0.3, 0.8), (0.2, 1.05), (0.09, 1.42), (0, 1.45)], [O, W, O, O, O], n=10)


@prop('token')
def token(P):
    P.lathe([(0, -0.12), (0.86, -0.12), (1.0, -0.06), (1.0, 0.06), (0.86, 0.12), (0, 0.12)], ['#ffd23a', '#e8b21e', '#e8b21e', '#e8b21e', '#ffd23a'], n=16, rot=(PI/2, 0, 0))
    for sd in (-1, 1): P.star(0.6, 0.27, 0.06, 0, 0, sd*0.13, '#fff2a0')


@prop('coin')
def coin(P):
    P.lathe([(0, -0.08), (0.6, -0.08), (0.7, -0.04), (0.7, 0.04), (0.6, 0.08), (0, 0.08)], ['#ffd23a', '#e8b21e', '#e8b21e', '#e8b21e', '#ffd23a'], n=12, rot=(PI/2, 0, 0))
    for sd in (-1, 1): P.lathe([(0.42, 0), (0.42, 0.04), (0, 0.04)], '#fff2a0', n=8, at=(0, 0, sd*0.085), rot=(sd*PI/2, 0, 0))


@prop('potato')
def potato(P):
    P.blob([(0, 0, -0.3, 0.6), (0.08, 0.04, 0.3, 0.52)], '#b07a3a', res=0.2, faces=90)
    for (x, y, z) in ((0.3, 0.3, 0.3), (-0.35, 0.1, -0.2), (0.1, -0.42, 0.5), (-0.1, 0.4, -0.5)): ball(P, 0.09, x, y, z, '#8a5a2c', n=4, rings=3)


@prop('pancake')
def pancake(P):
    for i in range(2): P.lathe([(0, 0), (1.15 - i*0.12, 0), (1.3 - i*0.12, 0.08), (1.15 - i*0.12, 0.16), (0, 0.16)], '#e8a84a', n=12, at=(i*0.06, 0.04 + i*0.15, 0))
    P.lathe([(1.05, 0.2), (1.0, 0.32), (0.7, 0.34), (0, 0.34)], '#b86a1e', n=9, lobes=lambda k: (1.0, 0.78, 1.05, 0.7, 0.95, 0.82, 1.08, 0.75, 0.9)[k], caps=False)
    P.box(0.5, 0.2, 0.5, 0, 0.44, 0, '#ffe066', rot=(0, 0.4, 0), bevel=0.06, seg=1)


@prop('bomb')
def bomb(P):
    # a buckeye nut with a fuse
    ball(P, 0.8, 0, 0.8, 0, '#6b2f16', n=10, rings=7)
    P.lathe([(0.52, 1.36), (0.3, 1.52), (0, 1.57)], '#d9b27a', n=10, caps=False)
    P.tube([(0, 1.55, 0), (0.04, 1.8, 0), (0.16, 1.98, 0)], 0.05, YEL, sides=4); ball(P, 0.1, 0.18, 2.02, 0, '#ff7a1a', n=4, rings=3)


@prop('chicken')
def chicken(P):
    Y = '#ffd23a'
    P.blob([(0, 1.0, -0.05, 0.62), (0, 1.75, 0.22, 0.42), (0, 1.15, -0.6, 0.36)], Y, res=0.22, faces=110)
    P.cyl(0.13, 0.42, 0, 1.85, 0.72, '#ff7a1a', r2=0.0, rot=(PI/2, 0, 0), seg=5)
    for (y, z) in ((2.2, 0.2), (2.25, 0.02), (2.15, 0.36)): ball(P, 0.11, 0, y, z, '#e8243a', n=5, rings=3)
    for sx in (-1, 1):
        ball(P, 0.06, sx*0.22, 1.9, 0.55, DK, n=4, rings=3); ball(P, 0.36, sx*0.55, 1.05, -0.1, '#f2b81e', n=6, rings=4, sx=0.35, sz=1.2)
        P.tube([(sx*0.2, 0.5, 0), (sx*0.2, 0.05, 0), (sx*0.2, 0.05, 0.3)], 0.05, '#ff7a1a', sides=3)
    ball(P, 0.1, 0, 1.62, 0.66, '#e8243a', n=4, rings=3)


@prop('balloon', c='#e02b2b')
def balloon(P):
    P.lathe([(0, -0.62), (0.1, -0.56), (0.34, -0.3), (0.5, 0.1), (0.42, 0.42), (0.22, 0.58), (0, 0.62)], 'c', n=10)
    P.lathe([(0.1, -0.7), (0.03, -0.6)], 'c', n=5); P.tube([(0, -0.62, 0), (0, -1.85, 0)], 0.02, W, sides=3, caps=False)
    ball(P, 0.1, 0.2, 0.26, 0.33, W, n=4, rings=3, sx=0.6, sz=0.3)


@prop('turntable')
def turntable(P):
    P.lathe([(0, -0.3), (3.0, -0.3), (3.1, -0.24), (3.1, -0.06), (3.0, 0), (2.8, 0), (2.75, 0.02), (0, 0.02)], ['#2a2c30', YEL, YEL, YEL, YEL, '#3a3f48', '#3a3f48'], n=22)
    for i in range(10):
        a = i/10*math.tau; P.box(0.34, 0.02, 0.2, math.cos(a)*2.9, 0.005, math.sin(a)*2.9, SCAR if i % 2 else W, rot=(0, -a + PI/2, 0), bevel=0)


# ---------------------------------------------------------------- hats: head radius 1, the top of the head at y = 0
@prop('hat1', c='#f4f4f4')
def hat1(P):
    ball(P, 1.16, 0, -0.92, 0, 'c', n=12, rings=8)
    P.lathe([(1.0, -0.42), (1.2, -0.3), (1.2, 0.3), (1.0, 0.42)], '#22262c', n=12, at=(0, -0.82, 0.02), scale=(1, 1, 1), caps=False)
    P.ring(1.18, 0.07, 0, -0.92, 0, SCAR, rot=(0, PI/2, 0), seg=14, sides=4)
    P.box(0.5, 0.12, 0.1, 0, -1.6, 1.0, '#22262c', bevel=0)


@prop('hat2', c='#f4f4f4')
def hat2(P):
    P.dome(1.06, 0, -0.55, 0, 'c', sy=0.9, cut=0.0, seg=12, rings=8)
    P.hull([(1.0, 0.7, -0.56, -0.48, 2.5), (1.5, 0.62, -0.62, -0.54, 2.5), (1.82, 0.36, -0.68, -0.62, 2.2)], 'c', n=8)
    ball(P, 0.1, 0, 0.42, 0, 'c', n=5, rings=3, sy=0.5)


@prop('hat3')
def hat3(P):
    B = '#9a6234'
    P.lathe([(0.98, -0.3), (1.9, -0.36), (2.0, -0.2), (1.9, -0.12), (0.98, -0.2)], B, n=14, caps=False, lobes=lambda k: 1.0)
    P.lathe([(0.98, -0.25), (0.92, 0.45), (0.8, 0.58), (0.3, 0.42), (0, 0.4)], '#8a5630', n=14)
    P.lathe([(1.0, -0.2), (0.985, 0.0)], '#5a3418', n=14, caps=False)
    P.star(0.14, 0.07, 0.04, 0, -0.1, 1.0, YEL)


@prop('hat4')
def hat4(P):
    P.dome(1.05, 0, -0.5, 0, '#e02b2b', sy=0.86, cut=0.0, seg=12, rings=8)
    for a in (0, PI/2): P.ring(1.07, 0.05, 0, -0.5, 0, '#ffd23a', rot=(0, a, 0), seg=12, sides=3, sy=0.86, a0=0, a1=PI)
    ball(P, 0.12, 0, 0.42, 0, '#ffd23a', n=5, rings=3); P.cyl(0.04, 0.34, 0, 0.6, 0, '#e02b2b', seg=4)
    for sd in (-1, 1): P.hull([(0, 0.05, 0.78, 0.8, 2), (sd*0.45, 0.2, 0.77, 0.81, 2.5), (sd*0.9, 0.08, 0.78, 0.8, 2)], '#ffd23a' if sd > 0 else '#1f6fe0', n=6)


@prop('hat5')
def hat5(P):
    G = '#ffd23a'
    P.lathe([(0.9, -0.35), (0.92, 0.1), (0.86, 0.1), (0.84, -0.3)], G, n=14, caps=False)
    for i in range(5):
        a = i*math.tau/5; x, z = math.sin(a)*0.9, math.cos(a)*0.9
        P.lathe([(0.3, 0.05), (0, 0.6)], G, n=4, at=(x, 0, z), rot=(0, a, 0), scale=(1, 1, 0.3), caps=False); ball(P, 0.13, x, 0.66, z, '#e02b2b' if i % 2 else '#3aa0ff', n=5, rings=3)
    P.lathe([(0.85, -0.1), (0.6, 0.22), (0, 0.3)], '#c8102e', n=10, caps=False)
    P.lathe([(0.93, -0.36), (0.95, -0.24), (0.93, -0.12)], W, n=14, caps=False)


@prop('hat6')
def hat6(P):
    C = '#f8f8f8'
    P.lathe([(0.82, -0.42), (0.8, 0.4)], C, n=12, caps=False)
    P.blob([(0.45, 0.72, 0, 0.62), (-0.45, 0.72, 0, 0.62), (0, 0.72, 0.45, 0.62), (0, 0.72, -0.45, 0.62), (0, 1.0, 0, 0.6)], C, res=0.26, faces=130)


@prop('hat7')
def hat7(P):
    P.dome(1.08, 0, -0.55, 0, '#9a9da4', sy=0.93, cut=0.0, seg=12, rings=8)
    P.lathe([(1.1, -0.56), (1.13, -0.42), (1.08, -0.3)], '#e8b83a', n=12, caps=False)
    P.ring(1.09, 0.06, 0, -0.55, 0, '#e8b83a', rot=(0, PI/2, 0), seg=10, sides=3, sy=0.93, a0=0, a1=PI)
    for sd in (-1, 1): P.tube([(sd*0.95, -0.1, 0), (sd*1.4, 0.15, 0), (sd*1.6, 0.6, 0), (sd*1.5, 1.0, 0)], [0.26, 0.22, 0.13, 0.02], '#f4ecd0', sides=6)
    ball(P, 0.1, 0, 0.47, 0, '#e8b83a', n=5, rings=3)


@prop('hat8')
def hat8(P):
    # a buckeye nut cap with leaves round the brim
    P.dome(1.1, 0, -0.5, 0, '#6b2f16', cut=0.0, seg=12, rings=8)
    P.lathe([(0.62, 0.42), (0.4, 0.57), (0, 0.61)], '#d9b27a', n=10, caps=False)
    pr = [(0, -1)] + [(math.sin(PI*i/4), -math.cos(PI*i/4)) for i in range(1, 4)] + [(0, 1)]
    for k in range(5):
        a = k*math.tau/5 + 0.6
        P.lathe(pr, '#3f9a3a', n=6, at=(math.sin(a)*1.2, -0.47, math.cos(a)*1.2), rot=(0.12, a, 0), scale=(0.26, 0.05, 0.52))


# ---------------------------------------------------------------- wheels: the axle along x, the outside face at +x, as in js/models.js
def tyre(P, r, w, tire, rim, dish, n=12, rr=0.9):
    h = w/2
    pr = [(r*0.5, -h), (r*rr*0.92, -h), (r*rr, -h*0.6), (r*rr, h*0.6), (r*rr*0.92, h), (r*0.62, h + 0.02), (r*0.6, h + 0.035), (r*0.5, h + 0.02), (0, h + 0.05)]
    P.lathe(pr, [tire, tire, tire, tire, tire, rim, dish, dish], n=n, rot=(0, 0, -PI/2))


def spokes(P, r, w, hub, n=5, r1=0.52, th=0.15):
    for i in range(n):
        a = i/n*math.tau; m = r*r1/2
        P.box(0.05, r*r1, r*th, w/2 + 0.045, math.cos(a)*m, math.sin(a)*m, hub, rot=(a, 0, 0), bevel=0)
    ball(P, r*0.15, w/2 + 0.05, 0, 0, '#b9bec6', n=6, rings=4, sx=0.7)


@prop('wheel0')
def wheel0(P):
    r, w = 0.42, 0.4; tyre(P, r, w, '#26282c', '#f2c400', '#7a0f18'); spokes(P, r, w, '#e0202c')


@prop('wheel1')
def wheel1(P):
    r, w = 0.46, 0.42; tyre(P, r, w, '#3a3d42', '#f2c400', '#7a1418', n=12, rr=0.88); spokes(P, r, w, '#f2c400', th=0.13)
    for i in range(12):
        a = i/12*math.tau; P.box(w*0.46, r*0.2, r*0.3, (1 if i % 2 else -1)*w*0.27, math.cos(a)*r*0.92, math.sin(a)*r*0.92, '#4c5056', rot=(a, 0, 0), bevel=0)


@prop('wheel2')
def wheel2(P):
    r, w = 0.58, 0.46; tyre(P, r, w, '#34363a', '#f2c400', '#7a0f18', n=12, rr=0.88); spokes(P, r, w, '#e0202c', th=0.13)
    for i in range(10):
        a = i/10*math.tau; P.box(w*1.04, r*0.2, r*0.3, 0, math.cos(a)*r*0.92, math.sin(a)*r*0.92, '#3f4146', rot=(a, 0.5, 0), bevel=0)
    for i in range(8):
        a = i/8*math.tau + 0.2; ball(P, r*0.045, w/2 + 0.03, math.cos(a)*r*0.5, math.sin(a)*r*0.5, '#b9bec6', n=4, rings=3)


@prop('wheel3')
def wheel3(P):
    r, w = 0.52, 0.16
    P.ring(r*0.9, r*0.1, 0, 0, 0, '#2a2c30', rot=(0, PI/2, 0), seg=14, sides=5, sx=1, sy=1); P.ring(r*0.78, r*0.045, 0, 0, 0, '#e0202c', rot=(0, PI/2, 0), seg=14, sides=3)
    for i in range(8):
        a = i/8*PI; P.box(0.03, r*1.56, 0.03, 0, 0, 0, '#b9bec6', rot=(a, 0, 0), bevel=0)
    P.lathe([(0, -w/2 - 0.05), (r*0.1, -w/2 - 0.03), (r*0.1, w/2 + 0.03), (0, w/2 + 0.05)], '#b9bec6', n=6, rot=(0, 0, -PI/2))


@prop('wheel4')
def wheel4(P):
    r, w = 0.47, 0.2; h = w/2
    P.lathe([(0, -h), (r*0.95, -h), (r, -h*0.5), (r, h*0.6), (r*0.93, h + 0.03), (r*0.88, h + 0.02), (r*0.86, h + 0.012), (0, h + 0.015)],
            ['#c9853a', '#c9853a', '#c9853a', '#d9a05a', '#d6452e', '#d6452e', '#f2c84a'], n=14, rot=(0, 0, -PI/2))
    for i in range(6):
        a = i/6*math.tau; ball(P, r*0.17, h + 0.01, math.cos(a)*r*0.55, math.sin(a)*r*0.55, '#c8281e', n=6, rings=3, sx=0.3)
        if i % 2 == 0: ball(P, r*0.08, h + 0.02, math.cos(a + 0.55)*r*0.5, math.sin(a + 0.55)*r*0.5, '#3f9a3a', n=4, rings=3, sx=0.4)
    ball(P, r*0.16, h + 0.03, 0, 0, '#b9bec6', n=6, rings=4, sx=0.6)


@prop('wheel5')
def wheel5(P):
    r, w = 0.46, 0.38
    P.ring(r*0.8, r*0.2, 0, 0, 0, '#d9a45a', rot=(0, PI/2, 0), seg=14, sides=6, sx=1, sy=1)
    pts = [(w*0.12, math.cos(i/14*math.tau)*r*0.8, math.sin(i/14*math.tau)*r*0.8) for i in range(14)]
    P.tube(pts, r*0.185, '#ff5c8a', sides=5, closed=True)
    SPR = ['#ffffff', '#ffd23a', '#3aa0ff']
    for i in range(9):
        a = i/9*math.tau; q = r*(0.72 + (i % 3)*0.08); P.box(0.05, r*0.2, r*0.07, w*0.31, math.cos(a)*q, math.sin(a)*q, SPR[i % 3], rot=(a + 0.9*(1 if i % 2 else -1), 0, 0), bevel=0)
    P.lathe([(r*0.2, -w*0.25), (r*0.2, w*0.25), (0, w*0.3)], '#7a7f86', n=8, rot=(0, 0, -PI/2))


@prop('wheel6')
def wheel6(P):
    r, w = 0.52, 0.2
    P.ring(r*0.9, r*0.1, 0, 0, 0, '#8d9399', rot=(0, PI/2, 0), seg=14, sides=5); P.ring(r*0.76, r*0.085, 0, 0, 0, '#8a5a2c', rot=(0, PI/2, 0), seg=14, sides=4)
    for i in range(5):
        a = i/5*PI; P.box(w*0.5, r*1.5, r*0.13, 0, 0, 0, '#a8703a', rot=(a, 0, 0), bevel=0)
    P.lathe([(0, -w/2 - 0.06), (r*0.2, -w/2 - 0.04), (r*0.2, w/2 + 0.04), (r*0.12, w/2 + 0.09), (0, w/2 + 0.1)], ['#7a4a22', '#7a4a22', '#b9bec6', '#b9bec6'], n=8, rot=(0, 0, -PI/2))


@prop('wheel7')
def wheel7(P):
    r, w = 0.44, 0.36; h = w/2
    P.lathe([(r*0.5, -h), (r*0.94, -h), (r, -h*0.6), (r, h*0.6), (r*0.94, h), (r*0.56, h + 0.02), (r*0.54, h + 0.03), (r*0.32, h + 0.045), (0, h + 0.06)],
            ['#1c6fe0', '#c8f8ff', '#1c6fe0', '#c8f8ff', '#1c6fe0', '#ffd83a', '#ffd83a', '#8a9098'], n=14, rot=(0, 0, -PI/2))
    for i in range(6):
        a = i/6*math.tau; P.box(w*1.02, r*0.1, r*0.2, 0, math.cos(a)*r*0.97, math.sin(a)*r*0.97, '#eaffff', rot=(a, 0, 0), bevel=0)
        ball(P, r*0.07, h + 0.035, math.cos(a)*r*0.43, math.sin(a)*r*0.43, '#c89a10', n=4, rings=3)
    ball(P, r*0.14, h + 0.05, 0, 0, '#b9bec6', n=6, rings=4, sx=0.7)


def main():
    path = os.path.join(GAME, 'models', 'props.json')
    data = json.load(open(path)) if ONLY and os.path.exists(path) else {'v': 1, 'props': {}}
    total = 0
    for name in (ONLY or list(PROPS.keys())):
        P = Part('m'); PROPS[name](P)
        pal = list(P.roles); rec = {'pal': pal, 'def': DEF[name], 'parts': {'m': P.pack(pal)}}
        for r in pal: assert r.startswith('#') or r in DEF[name], (name, r)
        data['props'][name] = rec; total += rec['parts']['m']['tris']
        print('PROP %-12s %5d tris' % (name, rec['parts']['m']['tris']))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(path, 'w'), separators=(',', ':'))
    print('wrote', path, os.path.getsize(path), 'bytes,', len(data['props']), 'props', total, 'tris in this run')


main()
