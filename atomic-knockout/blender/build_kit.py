# Atomic Knockout: the STAGE KIT. One .glb (models/stage_kit.glb) full of reusable pieces that the game
# puts together into the home stages of the 102 newer elements (recipes in js/stages2.js).
# Run from the repository root:
#   blender -b --factory-startup --python atomic-knockout/blender/build_kit.py
#
# Every piece is a separate object named Kit_<name>, with its origin at the bottom center.
# The game recolors the pieces for each stage by material name:
#   kA = main color, kB = second color, kG = glowing color, kM = metal, kD = dark trim, kW = white,
#   kGround / kPlat = the ground and platform tops (the game puts the stage's texture on them).
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ak_lib import *

R = np.random.default_rng(5)
reset()

A = mat('kA', '#cccccc', 0.0, 0.55)
B = mat('kB', '#999999', 0.0, 0.6)
GL = mat('kG', '#ffffff', 0.0, 0.4, '#ffffff', 1.5)
M = mat('kM', '#d0d4d8', 1.0, 0.28)
DK = mat('kD', '#2b2d33', 0.2, 0.6)
WH = mat('kW', '#f4f4f4', 0.0, 0.45)
GROUND = mat('kGround', '#ffffff', 0.0, 0.7)
PLAT = mat('kPlat', '#ffffff', 0.0, 0.6)
GLASS = mat('kGlass', '#dff3ff', 0.0, 0.05, None, 1.0, 0.35)

pieces = []


def gbox(name, c, s, m=None, bev=0.0, seg=3, uv=None):
    o = box(name, (s[0], s[2], s[1]), G(*c), m, bev, seg)
    if uv:
        box_uv(o, uv)
    return o


def gcyl(name, r, h, c, m=None, verts=24, r2=None, axis='y'):
    rot = {'y': None, 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    return cyl(name, r, h, G(*c), m, verts, rot=rot, r2=r2)


def gball(name, r, c, m=None, seg=24, s=None):
    return ball(name, r, G(*c), m, seg, scale=(s[0], s[2], s[1]) if s else None)


def gtorus(name, R_, r, c, m=None, axis='y', seg=48, mseg=12):
    rot = {'y': None, 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    return torus(name, R_, r, G(*c), m, rot=rot, seg=seg, mseg=mseg)


def rock(name, r, c, m, s=(1, 1, 1), amt=0.3, seed=1, lv=2):
    o = gball(name, r, c, None, 16, s)
    md = o.modifiers.new('sub', 'SUBSURF'); md.levels = lv
    apply_all(o)
    tex = bpy.data.textures.new('rk%d' % seed, 'CLOUDS'); tex.noise_scale = 0.9
    md = o.modifiers.new('disp', 'DISPLACE'); md.texture = tex; md.strength = amt; md.texture_coords = 'GLOBAL'
    apply_all(o)
    smooth(o)
    give(o, m)
    return o


def piece(name, objs):
    o = join(objs, 'Kit_' + name)
    origin_at(o, (0, 0, 0))
    o.location = (0, 0, 0)
    pieces.append(o)
    return o


# ---------------------------------------------------------------- grounds, platforms and what holds them up
for w in (14, 17, 18, 20):
    piece('ground%d' % w, [gbox('g', (0, -0.6, 0), (w, 1.2, 5), GROUND, 0.18, 3, 3)])
for w in (3, 3.5, 4, 5, 6):
    piece(('plat%g' % w).replace('.', '_'), [gbox('p', (0, -0.25, 0), (w, 0.5, 2.4), PLAT, 0.12, 2, 2)])
piece('under_rock', [rock('u', 1, (0, -1.4, 0), B, (0.5, 1.6, 1.4), 0.35, 3)])   # x scaled by the game to the ground width
piece('under_truss', [gbox('t', (0, -1.6, 0), (1, 0.25, 4), M)] + [gbox('l', (x, -1.6, 0), (0.08, 2.0, 0.08), M) for x in (-0.45, 0.45)]
      + [gcyl('leg', 0.35, 14, (s * 0.38, -8.5, 0), DK, 12) for s in (-1, 1)])
piece('under_pillar', [gcyl('c', 1.6, 16, (0, -9, 0), B, 32, 2.4), gcyl('cap', 2.0, 0.6, (0, -1.5, 0), A, 32)])
piece('under_crystal', [gcyl('c%d' % i, 0.9, 3.2, (x, -2.2, z), GL, 6, 0.0) for i, (x, z) in enumerate([(-0.3, 0), (0.25, 0.6), (0.1, -0.6)])]
      + [rock('base', 1, (0, -1.3, 0), B, (0.55, 0.9, 1.3), 0.25, 9)])
piece('platunder', [rock('pu', 1, (0, -0.85, 0), B, (0.45, 0.6, 0.9), 0.22, 11)])

# ---------------------------------------------------------------- nature
def pine():
    o = [gcyl('trunk', 0.25, 1.6, (0, 0.8, 0), DK, 10)]
    for i in range(4):
        o.append(gcyl('cone', 1.6 - i * 0.32, 1.6, (0, 1.6 + i * 0.95, 0), A, 14, 0.0))
    return o
piece('pine', pine())
piece('tree', [gcyl('trunk', 0.3, 2.6, (0, 1.3, 0), DK, 10)] + [gball('leaf', 1.4, (x, 3.4 + y, z), A, 16) for x, y, z in [(0, 0.4, 0), (-0.9, 0, 0.3), (0.9, -0.1, -0.2), (0.1, -0.3, 0.8)]])
piece('palm', [gcyl('t%d' % i, 0.22 - i * 0.02, 0.9, (i * 0.12, 0.45 + i * 0.85, 0), B, 10) for i in range(6)]
      + [gbox('f%d' % k, (0.7 + math.cos(k * 1.256) * 1.2, 5.0, math.sin(k * 1.256) * 1.2), (2.4, 0.12, 0.7), A) for k in range(5)])
piece('cactus', [gcyl('c', 0.5, 4, (0, 2, 0), A, 14), gball('top', 0.5, (0, 4, 0), A, 12),
                 gcyl('arm1', 0.32, 1.4, (-0.9, 2.4, 0), A, 12), gcyl('arm1b', 0.32, 0.8, (-0.55, 1.9, 0), A, 12, axis='x'),
                 gcyl('arm2', 0.32, 1.2, (0.9, 3.0, 0), A, 12), gcyl('arm2b', 0.32, 0.8, (0.55, 2.6, 0), A, 12, axis='x')])
piece('mushroom', [gcyl('stem', 0.45, 2.2, (0, 1.1, 0), WH, 14), gball('cap', 1.7, (0, 2.4, 0), A, 20, (1, 0.55, 1))]
      + [gball('dot', 0.25, (math.cos(a) * 1.0, 2.95, math.sin(a) * 1.0), WH, 8) for a in (0.3, 2.1, 3.9, 5.3)])
piece('bush', [gball('b', 0.9, (x, 0.6, z), A, 14) for x, z in [(0, 0), (-0.7, 0.2), (0.7, -0.1)]])
piece('rock', [rock('r', 1.2, (0, 0.8, 0), B, (1.2, 0.8, 1), 0.35, 21)])
piece('crystal', [gcyl('c%d' % i, 0.45 + (i % 2) * 0.2, 2.4 + i * 0.5, (math.cos(i * 1.3) * 0.6, 1.2 + i * 0.25, math.sin(i * 1.3) * 0.4), GL, 6, 0.05) for i in range(5)]
      + [rock('cb', 0.9, (0, 0.2, 0), B, (1.2, 0.4, 1), 0.2, 22)])
piece('iceberg', [rock('i', 2, (0, 1.6, 0), A, (1.4, 1.2, 1), 0.6, 23)])
piece('mountain', [gcyl('m', 6, 9, (0, 4.5, 0), B, 9, 0.4), gcyl('snow', 2.2, 2.4, (0, 7.9, 0), WH, 9, 0.2)])
piece('volcano', [gcyl('v', 6, 6, (0, 3, 0), B, 14, 1.5), gcyl('lava', 1.4, 0.4, (0, 6.05, 0), GL, 14)])
piece('cloud', [gball('c', s, (x, y, 0), WH, 14) for x, y, s in [(0, 0.8, 1.2), (-1.2, 0.5, 0.9), (1.2, 0.5, 0.95), (0.5, 1.4, 0.8)]])
piece('flower', [gcyl('st', 0.08, 1.6, (0, 0.8, 0), B, 6)] + [gball('pet', 0.32, (math.cos(a) * 0.38, 1.7, math.sin(a) * 0.38), A, 8) for a in np.linspace(0, 6, 6)] + [gball('mid', 0.25, (0, 1.7, 0), GL, 8)])
piece('coral', [gcyl('c%d' % i, 0.18, 1.6 + i * 0.3, (math.cos(i * 2) * 0.5, 0.8 + i * 0.15, math.sin(i * 2) * 0.3), A, 8) for i in range(6)])

# ---------------------------------------------------------------- buildings and machines
def windows(w, h, d, m):
    o = []
    for yy in np.arange(1.0, h - 0.4, 1.2):
        for xx in np.arange(-w / 2 + 0.6, w / 2 - 0.4, 0.9):
            o.append(gbox('win', (xx, yy, d / 2 + 0.02), (0.45, 0.6, 0.05), m))
    return o
piece('skyscraper', [gbox('s', (0, 5, 0), (3, 10, 3), A, 0.05)] + windows(3, 10, 3, GL) + [gcyl('ant', 0.06, 2, (0, 11, 0), M, 6)])
piece('building', [gbox('b', (0, 2.5, 0), (4, 5, 3), A, 0.05), gbox('roof', (0, 5.2, 0), (4.3, 0.4, 3.3), B)] + windows(4, 5, 3, GL))
piece('house', [gbox('h', (0, 1.2, 0), (2.6, 2.4, 2.2), A), gcyl('roof', 1.85, 2.4, (0, 2.8, 0), B, 4, 0.0), gbox('door', (0, 0.6, 1.11), (0.6, 1.2, 0.05), DK)])
piece('factory', [gbox('f', (0, 1.8, 0), (6, 3.6, 3), A)] + [gcyl('roofs%d' % i, 1.0, 3, (-2 + i * 2, 3.6, 0), B, 3, axis='z') for i in range(3)]
      + [gcyl('stack', 0.45, 5, (2.2, 5.5, -0.6), DK, 14)])
piece('smokestack', [gcyl('s', 0.9, 9, (0, 4.5, 0), A, 18, 0.7), gtorus('band', 0.86, 0.1, (0, 7.5, 0), B), gtorus('band2', 0.82, 0.1, (0, 8.4, 0), B)])
piece('tank', [gcyl('t', 1.6, 3.2, (0, 2.0, 0), A, 24), gball('top', 1.6, (0, 3.6, 0), A, 20, (1, 0.4, 1))] + [gcyl('leg', 0.12, 0.8, (math.cos(a) * 1.2, 0.4, math.sin(a) * 1.2), M, 6) for a in (0, 2.1, 4.2)])
piece('pipes', [gcyl('p', 0.45, 8, (0, 1.2, 0), M, 16, axis='x'), gcyl('p2', 0.35, 8, (0, 2.3, 0), A, 16, axis='x')] + [gcyl('v', 0.45, 2.4, (x, 2.4, 0), M, 16) for x in (-3.5, 3.5)])
piece('tower', [gcyl('leg%d' % i, 0.12, 12, (math.cos(i * 1.57) * 1.3, 6, math.sin(i * 1.57) * 1.3), M, 6, 0.08) for i in range(4)]
      + [gbox('x%d' % k, (0, 2 + k * 2.4, 0), (2.4 - k * 0.3, 0.12, 0.12), M) for k in range(5)] + [gball('light', 0.3, (0, 12.2, 0), GL, 10)])
piece('turbine', [gcyl('pole', 0.25, 10, (0, 5, 0), WH, 12, 0.15), gball('hub', 0.45, (0, 10, 0.3), WH, 12)])
piece('blades', [gbox('bl%d' % k, (math.cos(k * 2.094) * 2.2, math.sin(k * 2.094) * 2.2, 0), (4.4, 0.35, 0.08), WH) for k in range(3)])   # spins (SpinZ)
piece('solar', [gcyl('pole', 0.1, 1.4, (0, 0.7, 0), M, 8)] + [gbox('panel', (0, 1.5, 0), (3, 0.08, 1.8), DK)] + [gbox('cell', (-1.1 + i * 0.75, 1.55, -0.6 + j * 0.6), (0.65, 0.05, 0.5), GL) for i in range(4) for j in range(3)])
piece('dish', [gcyl('base', 0.3, 2, (0, 1, 0), M, 10), gball('d', 1.8, (0, 3.0, 0.4), WH, 24, (1, 1, 0.35)), gcyl('feed', 0.06, 1.4, (0, 3.0, 1.2), M, 6, axis='z')])
piece('lamp', [gcyl('post', 0.1, 4, (0, 2, 0), DK, 8), gbox('arm', (0.4, 4, 0), (0.9, 0.1, 0.1), DK), gball('bulb', 0.28, (0.8, 3.8, 0), GL, 10)])
piece('lighthouse', [gcyl('l', 1.2, 7, (0, 3.5, 0), WH, 18, 0.8), gtorus('stripe', 1.05, 0.25, (0, 2.5, 0), A, 'y', 24), gtorus('stripe2', 0.92, 0.25, (0, 5, 0), A, 'y', 24),
                     gcyl('lamp', 0.8, 1.0, (0, 7.5, 0), GL, 12), gcyl('cap', 1.0, 0.8, (0, 8.4, 0), A, 12, 0.0)])
piece('rocket', [gcyl('body', 0.8, 6, (0, 3.6, 0), WH, 20), gcyl('nose', 0.8, 1.8, (0, 7.5, 0), A, 20, 0.0), gbox('win', (0, 5, 0.78), (0.6, 0.6, 0.1), GL)]
      + [gbox('fin%d' % k, (math.cos(k * 2.09) * 0.9, 1.0, math.sin(k * 2.09) * 0.9), (0.15, 1.8, 0.9), A) for k in range(3)] + [gcyl('flame', 0.6, 1.2, (0, 0.2, 0), GL, 12, 0.0)])
piece('screen', [gbox('frame', (0, 2.2, 0), (4.4, 2.8, 0.3), DK), gbox('glow', (0, 2.2, 0.16), (4, 2.4, 0.05), GL), gcyl('stand', 0.15, 0.9, (0, 0.45, 0), DK, 8)])
piece('crate', [gbox('c', (0, 0.6, 0), (1.2, 1.2, 1.2), A, 0.04), gbox('band', (0, 0.6, 0), (1.25, 0.18, 1.25), B)])
piece('barrel', [gcyl('b', 0.55, 1.4, (0, 0.7, 0), A, 18), gtorus('r1', 0.56, 0.05, (0, 0.3, 0), DK), gtorus('r2', 0.56, 0.05, (0, 1.1, 0), DK), gcyl('lid', 0.4, 0.05, (0, 1.42, 0), GL, 12)])
piece('column', [gcyl('c', 0.6, 5, (0, 2.5, 0), WH, 16), gbox('top', (0, 5.1, 0), (1.6, 0.35, 1.6), WH), gbox('bot', (0, 0.15, 0), (1.6, 0.3, 1.6), WH)])
piece('dome', [gball('d', 3, (0, 0, 0), A, 32, (1, 0.9, 1)), gbox('door', (0, 0.8, 2.9), (1, 1.6, 0.2), DK)])
piece('pyramid', [gcyl('p', 5, 6, (0, 3, 0), A, 4, 0.0)])
piece('arch', [gcyl('l', 0.5, 5, (x, 2.5, 0), A, 12) for x in (-2.2, 2.2)] + [gtorus('top', 2.2, 0.5, (0, 5, 0), A, 'z', 24)])
piece('fence', [gbox('rail', (0, 0.9, 0), (5, 0.12, 0.08), B), gbox('rail2', (0, 0.4, 0), (5, 0.12, 0.08), B)] + [gbox('post', (x, 0.6, 0), (0.15, 1.2, 0.15), A) for x in np.linspace(-2.4, 2.4, 5)])

# ---------------------------------------------------------------- science things
piece('flask', [gball('f', 1.2, (0, 1.2, 0), GLASS, 20), gcyl('neck', 0.35, 1.4, (0, 2.6, 0), GLASS, 14), gball('liq', 1.0, (0, 1.0, 0), GL, 18, (1, 0.7, 1))])
piece('beaker', [gcyl('b', 0.9, 2.2, (0, 1.1, 0), GLASS, 20), gcyl('liq', 0.8, 1.2, (0, 0.65, 0), GL, 18)])
piece('tubes', [gbox('rack', (0, 0.9, 0), (2.6, 0.15, 0.7), A)] + [x for i in range(4) for x in (gcyl('t', 0.16, 1.6, (-0.9 + i * 0.6, 1.3, 0), GLASS, 10), gcyl('l', 0.13, 0.7 + i * 0.15, (-0.9 + i * 0.6, 0.85 + i * 0.07, 0), GL, 10))])
piece('atom', [gball('n', 0.7, (0, 0, 0), GL, 16)] + [torus('o%d' % k, 2.2, 0.06, (0, 0, 0), WH, rot=(1.15, k * 1.047, 0), seg=48, mseg=6) for k in range(3)])
piece('helix', [gball('h', 0.28, (math.cos(t) * 0.9 * s, t * 0.55, math.sin(t) * 0.9 * s), A if s > 0 else B, 8) for t in np.linspace(0, 12, 22) for s in (-1, 1)]
      + [gcyl('rung', 0.06, 1.8, (0, t * 0.55, 0), WH, 6, axis='x') for t in np.linspace(0, 12, 11)])
piece('magnet', [gtorus('m', 1.4, 0.55, (0, 2.2, 0), A, 'z', 32), gbox('tipL', (-1.4, 0.7, 0), (1.1, 1.4, 1.1), M), gbox('tipR', (1.4, 0.7, 0), (1.1, 1.4, 1.1), M)])
piece('battery', [gcyl('b', 1.1, 3.6, (0, 1.8, 0), A, 24), gcyl('top', 1.12, 0.9, (0, 3.2, 0), DK, 24), gcyl('nub', 0.4, 0.4, (0, 3.8, 0), M, 14)])
piece('bulb', [gball('g', 1.4, (0, 2.8, 0), GL, 20), gcyl('base', 0.7, 1.2, (0, 1.2, 0), M, 16), gcyl('tip', 0.35, 0.3, (0, 0.45, 0), DK, 12)])
piece('coins', [gcyl('c%d' % i, 0.8, 0.18, (R.uniform(-0.05, 0.05), 0.1 + i * 0.2, R.uniform(-0.05, 0.05)), M, 20) for i in range(8)]
      + [gcyl('c2%d' % i, 0.8, 0.18, (1.7, 0.1 + i * 0.2, 0.3), M, 20) for i in range(5)])
piece('ingots', [gbox('i%d' % i, ((i % 3) * 1.1 - 1.1, 0.25 + (i // 3) * 0.5, 0), (1.0, 0.5, 0.6), M, 0.05) for i in range(6)])
piece('gear', [gcyl('g', 2.0, 0.5, (0, 0, 0), M, 32, axis='z')] + [gbox('t%d' % k, (math.cos(k * 0.524) * 2.2, math.sin(k * 0.524) * 2.2, 0), (0.6, 0.6, 0.5), M) for k in range(12)] + [gcyl('hole', 0.5, 0.55, (0, 0, 0), DK, 16, axis='z')])
piece('can', [gcyl('c', 0.7, 2.2, (0, 1.1, 0), M, 20), gcyl('label', 0.72, 1.2, (0, 1.1, 0), A, 20), gcyl('top', 0.6, 0.1, (0, 2.25, 0), M, 20)])
piece('planet', [gball('p', 2.5, (0, 0, 0), A, 32), gtorus('ring', 4, 0.25, (0, 0, 0), B, 'y', 64, 6)])
piece('moon', [gball('m', 2, (0, 0, 0), WH, 28)] + [gball('cr', 0.4, (math.cos(a) * 1.4, math.sin(a) * 1.4, 1.2), B, 10, (1, 1, 0.3)) for a in (0.4, 2.0, 3.6, 5.0)])
piece('satellite', [gbox('body', (0, 0, 0), (1.2, 1.2, 1.2), M), gbox('wingL', (-2, 0, 0), (2.4, 0.06, 1), GL), gbox('wingR', (2, 0, 0), (2.4, 0.06, 1), GL)])
piece('ring', [gtorus('r', 3, 0.4, (0, 3.4, 0), A, 'z', 48, 12), gtorus('inner', 2.5, 0.12, (0, 3.4, 0), GL, 'z', 48, 6)])
piece('bone', [gcyl('b', 0.25, 2.4, (0, 0.3, 0), WH, 10, axis='x')] + [gball('k', 0.35, (s * 1.25, 0.3, t * 0.25), WH, 10) for s in (-1, 1) for t in (-1, 1)])
def banana():
    t = gtorus('b', 1.6, 0.45, (0, 1.8, 0), mat('kBanana', '#ffd43b', 0.0, 0.45), 'z', 32, 12)
    bm = bmesh.new(); bm.from_mesh(t.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > -0.25], context='VERTS')   # keep the bottom arc
    bm.to_mesh(t.data); bm.free()
    tips = [gcyl('tip', 0.16, 0.4, (s * 1.45, 1.8 - 0.55, 0), DK, 8) for s in (-1, 1)]
    return [t] + tips
piece('banana', banana())
piece('phone', [gbox('p', (0, 1.6, 0), (1.6, 3.2, 0.2), DK, 0.08), gbox('s', (0, 1.65, 0.11), (1.4, 2.7, 0.03), GL)])
piece('bottle', [gcyl('b', 0.6, 2, (0, 1, 0), GLASS, 16), gcyl('neck', 0.25, 0.8, (0, 2.4, 0), GLASS, 12), gcyl('liq', 0.52, 1.4, (0, 0.75, 0), GL, 16), gcyl('cap', 0.27, 0.25, (0, 2.9, 0), A, 12)])
piece('tooth', [gball('t', 1.0, (0, 1.6, 0), WH, 18, (1, 0.9, 0.8))] + [gcyl('root', 0.35, 1.2, (s * 0.45, 0.7, 0), WH, 10, 0.15) for s in (-1, 1)])
piece('trophy', [gcyl('cup', 1.0, 1.6, (0, 2.4, 0), M, 20, 0.5), gcyl('stem', 0.2, 0.8, (0, 1.2, 0), M, 10), gbox('base', (0, 0.4, 0), (1.4, 0.8, 1.4), DK)])

# ================================================================ v2: themed grounds, platforms and close-up environments
# More materials the game fills in for each stage:
#   kSide = the ground's front and sides (a second texture), kTrim = hazard stripes, kWall = back walls,
#   kRock = rock texture, kBark = bark texture, kLeaf = leaves, kGrass = grass, kRay = see-through light.
SIDE = mat('kSide', '#ffffff', 0.0, 0.7)
TRIM = mat('kTrim', '#ffd43b', 0.0, 0.5)
WALL = mat('kWall', '#ffffff', 0.0, 0.8)
ROCK = mat('kRock', '#8a8a8a', 0.0, 0.9)
BARK = mat('kBark', '#6b4a2b', 0.0, 0.9)
LEAF = mat('kLeaf', '#3a8a3a', 0.0, 0.7)
GRASS = mat('kGrass', '#5c940d', 0.0, 0.8)
RAY = mat('kRay', '#ffffff', 0.0, 0.5, '#ffffff', 0.6, 0.18)


def uvb(o, s=2):
    box_uv(o, s)
    return o


def ground_style(st, w):
    d, o = 5.0, []
    if st == 'grate':
        o += [uvb(gbox('top', (0, -0.2, 0), (w, 0.4, d), GROUND, 0.05, 2), 2), uvb(gbox('body', (0, -1.0, -0.1), (w - 0.3, 1.2, d - 0.4), SIDE, 0.03), 2),
              gbox('haz', (0, -0.55, d / 2 - 0.18), (w - 0.3, 0.3, 0.06), TRIM)]
        o += [gball('rv', 0.07, (x, -0.95, d / 2 - 0.08), DK, 6) for x in np.arange(-w / 2 + 0.5, w / 2 - 0.3, 0.9)]
        o += [gbox('leg', (x, -2.6, 0), (0.4, 2.2, 0.4), M) for x in (-w / 2 + 1, w / 2 - 1)]
    elif st == 'log':
        o += [uvb(gbox('deck', (0, -0.15, 0), (w, 0.3, d), GROUND, 0.04, 2), 2)]
        o += [uvb(gcyl('log', 0.7, w + 0.6, (0, -0.85, z), BARK, 18, axis='x'), 2) for z in (d / 2 - 0.7, -d / 2 + 0.7)]
        o += [gbox('lip', (0, 0.02, d / 2 - 0.12), (w + 0.2, 0.12, 0.3), GRASS)]
        o += [gcyl('tuft', 0.12, 0.35, (x, 0.15, d / 2 - 0.1 + R.uniform(-0.1, 0.1)), GRASS, 5, 0.0) for x in np.arange(-w / 2 + 0.2, w / 2, 0.35)]
        o += [gcyl('root', 0.05, L, (x, -1.4 - L / 2, d / 2 - 0.6), BARK, 5, 0.01) for x, L in [(R.uniform(-w / 2, w / 2), R.uniform(0.8, 2.2)) for _ in range(int(w))]]
        o += [gball('leafc', R.uniform(0.3, 0.55), (x, -1.4, d / 2 - 0.4), LEAF, 8) for x in np.linspace(-w / 2 + 0.5, w / 2 - 0.5, int(w / 2))]
    elif st == 'stone':
        o += [uvb(gbox('cap', (0, -0.18, 0), (w + 0.3, 0.36, d + 0.3), GROUND, 0.08, 2), 2)]
        for row in range(3):
            y = -0.6 - row * 0.5
            off = 0.5 if row % 2 else 0
            x = -w / 2 + off
            while x < w / 2 - 0.2:
                bw = min(1.0, w / 2 - x)
                o.append(uvb(gbox('blk', (x + bw / 2, y, d / 2 - 0.25), (bw - 0.06, 0.44, 0.5), SIDE, 0.05, 2), 1))
                x += bw
        o.append(uvb(gbox('core', (0, -1.1, -0.3), (w - 0.1, 1.5, d - 0.8), SIDE), 2))
    elif st == 'beam':
        o += [uvb(gbox('plate', (0, -0.15, 0), (w, 0.3, d), GROUND, 0.03, 2), 2),
              gbox('fl1', (0, -0.38, d / 2 - 0.2), (w, 0.12, 0.5), M), gbox('web', (0, -0.85, d / 2 - 0.2), (w, 0.85, 0.14), M), gbox('fl2', (0, -1.32, d / 2 - 0.2), (w, 0.12, 0.5), M),
              gbox('backb', (0, -0.85, -d / 2 + 0.3), (w, 0.9, 0.3), M)]
        o += [gbox('brace', (x, -0.85, 0), (0.12, 0.7, d - 0.6), DK) for x in np.arange(-w / 2 + 1, w / 2, 2)]
        o += [gball('bolt', 0.06, (x, -0.85, d / 2 - 0.12), DK, 6) for x in np.arange(-w / 2 + 0.4, w / 2, 0.8)]
    elif st == 'panel':
        o += [uvb(gbox('top', (0, -0.2, 0), (w, 0.4, d), GROUND, 0.06, 2), 2), uvb(gbox('body', (0, -1.0, 0), (w - 0.4, 1.3, d - 0.5), SIDE, 0.12, 3), 2),
              gbox('strip', (0, -0.55, d / 2 - 0.24), (w - 0.8, 0.12, 0.05), GL)]
        o += [gbox('vent', (x, -1.05, d / 2 - 0.24), (0.7, 0.35, 0.04), DK) for x in np.arange(-w / 2 + 1.5, w / 2 - 1, 3)]
        o += [gbox('lt', (x, -1.6, d / 2 - 0.3), (0.3, 0.08, 0.04), GL) for x in np.arange(-w / 2 + 1.5, w / 2 - 1, 3)]
    elif st == 'ice':
        o += [uvb(gbox('top', (0, -0.6, 0), (w, 1.2, d), GROUND, 0.25, 3), 2)]
        o += [gcyl('icicle', R.uniform(0.12, 0.25), L, (x, -1.2 - L / 2, d / 2 - 0.35), GLASS, 6, 0.0) for x, L in [(xx, R.uniform(0.5, 1.6)) for xx in np.arange(-w / 2 + 0.4, w / 2, 0.55)]]
        o += [gbox('snow', (0, 0.05, 0), (w - 0.2, 0.1, d - 0.2), WH, 0.05)]
    elif st == 'crystal':
        o += [uvb(gbox('top', (0, -0.3, 0), (w, 0.6, d), GROUND, 0.15, 3), 2), rock('body', 1, (0, -1.0, -0.2), ROCK, (w * 0.5, 0.9, 2.3), 0.3, 31)]
        o += [gcyl('cr', R.uniform(0.2, 0.4), R.uniform(0.8, 1.8), (x, -1.0, d / 2 - 0.3), GL, 6, 0.04) for x in np.arange(-w / 2 + 0.6, w / 2, 1.1)]
        for c in o[-int(w / 1.1):]:
            c.rotation_euler = (R.uniform(-0.6, 0.2), R.uniform(-0.3, 0.3), R.uniform(2.6, 3.6)); apply_all(c)
    elif st == 'wood':
        o += [uvb(gbox('deck', (0, -0.15, 0), (w, 0.3, d), GROUND, 0.03, 2), 2)]
        o += [uvb(gbox('plank', (0, -0.45 - i * 0.32, d / 2 - 0.12), (w - 0.1, 0.28, 0.12), SIDE, 0.03), 2) for i in range(4)]
        o += [uvb(gbox('post', (x, -0.9, d / 2 - 0.05), (0.3, 1.5, 0.3), SIDE, 0.04), 1) for x in np.arange(-w / 2 + 0.3, w / 2, 2.5)]
        o += [uvb(gbox('core', (0, -0.9, -0.2), (w - 0.2, 1.3, d - 0.6), SIDE), 2)]
    elif st == 'cloud':
        o += [uvb(gbox('top', (0, -0.2, 0), (w, 0.4, d - 0.6), GROUND, 0.2, 3), 2)]
        o += [gball('puff', R.uniform(0.7, 1.2), (x, -0.6 + R.uniform(-0.2, 0.1), z), WH, 12) for x in np.arange(-w / 2 + 0.4, w / 2, 0.9) for z in (d / 2 - 0.9, -d / 2 + 0.9, 0)]
    return o


def plat_style(st, w):
    o = []
    if st == 'grate':
        o += [uvb(gbox('p', (0, -0.15, 0), (w, 0.3, 2.4), GROUND, 0.04), 2), gbox('s', (0, -0.36, 1.1), (w - 0.2, 0.1, 0.06), GL), gbox('f', (0, -0.45, 0), (w - 0.4, 0.2, 2.0), M)]
    elif st == 'log':
        o += [uvb(gcyl('l', 0.38, w, (0, -0.33, 0), BARK, 16, axis='x'), 1.5), gbox('t', (0, -0.04, 0), (w - 0.2, 0.08, 0.7), GROUND)]
        o += [gball('lv', 0.45, (s * (w / 2 + 0.1), -0.2, 0), LEAF, 10) for s in (-1, 1)] + [gcyl('vine', 0.03, 1.2, (x, -1.0, 0.3), LEAF, 4) for x in (-w / 4, w / 5)]
    elif st == 'stone':
        o += [uvb(gbox('p', (0, -0.25, 0), (w, 0.5, 2.4), GROUND, 0.1), 2), rock('under', 1, (0, -0.75, 0), ROCK, (w * 0.42, 0.55, 0.9), 0.2, 61)]
    elif st == 'beam':
        o += [gbox('t', (0, -0.06, 0), (w, 0.12, 1.4), GROUND), gbox('web', (0, -0.36, 0), (w, 0.5, 0.14), M), gbox('b', (0, -0.66, 0), (w, 0.12, 1.4), M)]
        o += [gcyl('chain', 0.05, 12, (s * (w / 2 - 0.3), 6, 0), DK, 6) for s in (-1, 1)]
    elif st == 'panel':
        o += [uvb(gbox('p', (0, -0.18, 0), (w, 0.36, 2.2), GROUND, 0.12, 3), 2), gcyl('glow', w * 0.3, 0.06, (0, -0.4, 0), GL, 20)]
        o += [gbox('e', (s * (w / 2 - 0.1), -0.18, 0), (0.12, 0.3, 2.1), GL) for s in (-1, 1)]
    elif st == 'ice':
        o += [uvb(gbox('p', (0, -0.3, 0), (w, 0.6, 2.4), GROUND, 0.22, 3), 2), gbox('snow', (0, 0.03, 0), (w - 0.3, 0.06, 2.1), WH, 0.03)]
        o += [gcyl('ic', 0.12, R.uniform(0.4, 0.9), (x, -0.9, 0.9), GLASS, 6, 0.0) for x in np.linspace(-w / 2 + 0.4, w / 2 - 0.4, int(w * 1.4))]
    elif st == 'crystal':
        o += [uvb(gbox('p', (0, -0.25, 0), (w, 0.5, 2.4), GROUND, 0.1), 2)]
        o += [gcyl('c', 0.25, R.uniform(0.6, 1.2), (x, -0.9, 0), GL, 6, 0.0) for x in np.linspace(-w / 2 + 0.5, w / 2 - 0.5, int(w))]
        for c in o[1:]:
            c.rotation_euler = (math.pi, 0, R.uniform(-0.3, 0.3)); apply_all(c)
    elif st == 'wood':
        o += [uvb(gbox('p', (0, -0.12, 0), (w, 0.24, 2.2), GROUND, 0.03), 2), uvb(gbox('rim', (0, -0.34, 1.0), (w, 0.2, 0.15), SIDE), 2)]
        o += [uvb(gbox('br', (s * (w / 2 - 0.4), -0.6, 0), (0.18, 0.7, 1.6), SIDE), 1) for s in (-1, 1)]
    elif st == 'cloud':
        o += [gbox('p', (0, -0.15, 0), (w, 0.3, 2.0), GROUND, 0.12)] + [gball('pf', R.uniform(0.45, 0.7), (x, -0.45, R.uniform(-0.4, 0.4)), WH, 10) for x in np.linspace(-w / 2 + 0.3, w / 2 - 0.3, int(w * 1.3))]
    return o


for st in ('grate', 'log', 'stone', 'beam', 'panel', 'ice', 'crystal', 'cloud', 'wood'):
    for w in (14, 17, 18, 20):
        piece('g_%s_%d' % (st, w), ground_style(st, w))
    for w in (3, 3.5, 4, 5, 6):
        piece(('p_%s_%g' % (st, w)).replace('.', '_'), plat_style(st, w))

# ---------------------------------------------------------------- nature, close up
def bigtree():
    o = [uvb(gcyl('trunk', 0.9, 14, (0, 7, 0), BARK, 16, 0.6), 2)]
    o += [uvb(gcyl('root', 0.45, 2.4, (math.cos(a) * 0.9, 0.5, math.sin(a) * 0.9), BARK, 8, 0.1), 2) for a in np.linspace(0, 6, 5)]
    for r_ in o[-5:]:
        r_.rotation_euler = (R.uniform(-0.5, 0.5), R.uniform(-0.5, 0.5), 0); apply_all(r_)
    o += [uvb(gcyl('br%d' % i, 0.3, 4, (s * 1.6, 9 + i * 1.6, 0), BARK, 8, 0.15, axis='x'), 2) for i, s in enumerate((-1, 1, -1))]
    o += [gball('leaf', R.uniform(2.2, 3.2), (x, y, z), LEAF, 14) for x, y, z in [(0, 15, 0), (-3, 13, 0.5), (3, 13.5, -0.5), (-1.5, 16.5, -1), (2, 16, 1), (-3.5, 11, -1), (3.5, 11.5, 1)]]
    return o
piece('bigtree', bigtree())
piece('vine', [gball('v%d' % i, R.uniform(0.22, 0.35), (math.sin(i * 0.7) * 0.25, -i * 0.45, 0), LEAF, 7) for i in range(16)] + [gcyl('s', 0.04, 7.2, (0, -3.6, 0), BARK, 5)])  # hangs down from its origin
piece('stalactite', [gcyl('s', 0.9, 4, (0, -2, 0), ROCK, 7, 0.0)] + [gcyl('s2', 0.45, 2.2, (0.9, -1.1, 0.2), ROCK, 6, 0.0)])                                             # hangs down
piece('cavewall', [rock('w', 1, (0, 6, 0), ROCK, (7, 8, 2), 0.9, 41, 2)])
piece('rockarch', [rock('l', 1, (-3, 3, 0), ROCK, (1.2, 3.5, 1.2), 0.4, 42), rock('r', 1, (3, 3, 0), ROCK, (1.2, 3.5, 1.2), 0.4, 43), rock('t', 1, (0, 6.5, 0), ROCK, (4.4, 1.1, 1.2), 0.4, 44)])
piece('kelp', [gbox('k%d' % i, (math.sin(i * 0.6) * 0.35, 0.4 + i * 0.8, 0), (0.5, 0.85, 0.08), A, 0.03) for i in range(12)])
piece('lightray', [gcyl('r', 0.6, 30, (0, -15, 0), RAY, 12, 3.0)])                                                                                                        # hangs down
piece('hill', [gball('h', 1, (0, 0, 0), GRASS, 28, (14, 6, 8))])
piece('mesa', [gcyl('m', 5, 7, (0, 3.5, 0), B, 10, 5.8)] + [gtorus('band', 5.35 - i * 0.25, 0.18, (0, 1.5 + i * 2, 0), A, 'y', 24, 4) for i in range(3)])
piece('spire', [rock('s', 1, (0, 4, 0), ROCK, (1.4, 4.5, 1.4), 0.5, 45)])
piece('snowpine', [gcyl('trunk', 0.25, 1.6, (0, 0.8, 0), BARK, 10)] + [x for i in range(4) for x in (gcyl('cone', 1.6 - i * 0.32, 1.6, (0, 1.6 + i * 0.95, 0), A, 14, 0.0), gcyl('snow', 1.0 - i * 0.2, 0.6, (0, 2.3 + i * 0.95, 0), WH, 14, 0.0))])
piece('cloudbank', [gball('c', R.uniform(1.8, 3.2), (x, R.uniform(-0.5, 0.8), R.uniform(-1, 1)), WH, 14) for x in np.linspace(-9, 9, 10)])
piece('island', [rock('i', 1, (0, -1.6, 0), ROCK, (3, 2.2, 2.4), 0.5, 46), gcyl('top', 3.0, 0.4, (0, 0, 0), GRASS, 18)] + pine()[:3])
piece('tuft', [gcyl('t', 0.12, R.uniform(0.3, 0.6), (R.uniform(-0.4, 0.4), 0.2, R.uniform(-0.3, 0.3)), GRASS, 5, 0.0) for _ in range(9)])
piece('pebbles', [rock('p%d' % i, R.uniform(0.15, 0.35), (R.uniform(-0.8, 0.8), 0.1, R.uniform(-0.5, 0.5)), ROCK, (1, 0.6, 1), 0.08, 50 + i, 1) for i in range(5)])

# ---------------------------------------------------------------- walls and rooms, close up
piece('wallpanel', [uvb(gbox('w', (0, 7, 0), (8, 14, 0.5), WALL), 3), gbox('base', (0, 0.4, 0.3), (8, 0.8, 0.2), B), gbox('crown', (0, 13.6, 0.3), (8, 0.5, 0.3), B)]
      + [gbox('pil', (s * 3.85, 7, 0.35), (0.5, 14, 0.4), B) for s in (-1, 1)])
piece('window', [gbox('f', (0, 2.2, 0), (3.2, 4.4, 0.25), B), gbox('g', (0, 2.2, 0.08), (2.8, 4.0, 0.1), GL), gbox('m1', (0, 2.2, 0.16), (0.12, 4.0, 0.08), B), gbox('m2', (0, 2.2, 0.16), (2.8, 0.12, 0.08), B), gbox('sill', (0, 0.05, 0.25), (3.6, 0.15, 0.5), B)])
piece('shelf', [gbox('b%d' % i, (0, 0.05 + i * 1.3, 0), (4, 0.12, 0.8), B) for i in range(3)] + [gbox('side%d' % s, (s * 2, 1.3, 0), (0.12, 2.7, 0.8), B) for s in (-1, 1)]
      + [x for i in range(3) for j in range(5) for x in ([gcyl('bt', 0.16, R.uniform(0.4, 0.8), (-1.6 + j * 0.8, 0.45 + i * 1.3, 0), GL if (i + j) % 2 else GLASS, 10)])])
piece('cabinet', [gbox('c', (0, 1.4, 0), (2.4, 2.8, 1.0), A, 0.04), gbox('top', (0, 2.85, 0), (2.6, 0.1, 1.1), B), gbox('line', (0, 1.4, 0.51), (0.04, 2.6, 0.02), DK)]
      + [gball('h', 0.07, (s * 0.15, 1.5, 0.53), M, 6) for s in (-1, 1)])
piece('frame', [gbox('f', (0, 0, 0), (2.4, 1.8, 0.12), B), gbox('art', (0, 0, 0.05), (2.0, 1.4, 0.06), GL)])
piece('ceilinglamp', [gcyl('cord', 0.03, 3, (0, -1.5, 0), DK, 5), gcyl('shade', 0.9, 0.7, (0, -3.3, 0), A, 18, 0.3), gball('bulb', 0.3, (0, -3.6, 0), GL, 10)])   # hangs down
piece('chain', [gtorus('l%d' % i, 0.16, 0.04, (0, -i * 0.28, 0), DK, 'z' if i % 2 else 'x', 10, 5) for i in range(30)])                                            # hangs down
piece('girder', [gbox('f1', (-0.35, 7, 0), (0.1, 14, 0.8), M), gbox('f2', (0.35, 7, 0), (0.1, 14, 0.8), M), gbox('w', (0, 7, 0), (0.7, 14, 0.1), M)]
      + [gball('bolt', 0.06, (s * 0.42, y, 0.3), DK, 6) for s in (-1, 1) for y in np.arange(1, 14, 1.5)])
piece('hgirder', [gbox('f1', (0, 0.35, 0), (12, 0.1, 0.8), M), gbox('f2', (0, -0.35, 0), (12, 0.1, 0.8), M), gbox('w', (0, 0, 0), (12, 0.7, 0.1), M)])
piece('piperun', [gcyl('p', 0.35, 10, (0, 0, 0), A, 16, axis='x')] + [gcyl('fl', 0.45, 0.15, (x, 0, 0), M, 16, axis='x') for x in (-4, -1.5, 1.5, 4)]
      + [gcyl('d', 0.35, 3, (s * 5, -1.5, 0), A, 16) for s in (-1, 1)] + [gball('el', 0.35, (s * 5, 0, 0), A, 12) for s in (-1, 1)])
piece('catwalk', [gbox('floor', (0, 0, 0), (10, 0.12, 1.4), M), gbox('rail', (0, 1.0, 0.65), (10, 0.06, 0.06), TRIM)] + [gbox('post', (x, 0.5, 0.65), (0.06, 1.0, 0.06), M) for x in np.arange(-5, 5.1, 1.25)])
piece('streetlamp', [gcyl('p', 0.12, 5, (0, 2.5, 0), DK, 10), gcyl('base', 0.3, 0.6, (0, 0.3, 0), DK, 10), gcyl('cap', 0.5, 0.4, (0, 5.3, 0), DK, 10, 0.1), gball('g', 0.35, (0, 4.95, 0), GL, 10)])
piece('truss', [gbox('r%d' % i, (0, y, z), (12, 0.12, 0.12), M) for i, (y, z) in enumerate([(0, 0.5), (0, -0.5), (1, 0.5), (1, -0.5)])]
      + [gbox('x%d' % i, (x, 0.5, 0), (0.08, 1.0, 1.0), M) for i, x in enumerate(np.arange(-6, 6.1, 1.5))])
def facade(h, name):
    o = [uvb(gbox('b', (0, h / 2, 0), (6, h, 3), A, 0.05), 3), gbox('roof', (0, h + 0.2, 0), (6.3, 0.4, 3.3), B), gbox('door', (0, 0.9, 1.52), (1.2, 1.8, 0.06), DK)]
    for yy in np.arange(2.6, h - 0.8, 1.6):
        o += [gbox('ledge', (0, yy - 0.55, 1.55), (6.1, 0.12, 0.2), B)]
        o += [gbox('win', (xx, yy, 1.52), (0.9, 1.0, 0.06), GL if R.random() < 0.6 else DK) for xx in (-2, -0.7, 0.7, 2)]
    piece(name, o)
facade(10, 'facade_s'); facade(15, 'facade_m'); facade(21, 'facade_t')

export(os.path.join(OUT, 'stage_kit.glb'), pieces)
print('KIT DONE', len(pieces), 'pieces')
