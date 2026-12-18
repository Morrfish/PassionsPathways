# Atomic Knockout: builds every stage (one .glb each) from the layouts in js/stages.js.
# Run from the repository root:
#   blender -b --factory-startup --python atomic-knockout/blender/build_stages.py            (all stages)
#   blender -b --factory-startup --python atomic-knockout/blender/build_stages.py -- pool lab (just these)
#
# Each stage .glb holds:
#   the ground and scenery,
#   Plat0, Plat1, ... : the thin platforms, each with its origin at its top center (the game slides the moving ones),
#   Spin*  : spins slowly around the up axis.   SpinZ* : spins facing the camera.   Bob* : bobs up and down.
# Positions are written in GAME coordinates with G(x, y, z): x right, y up, z toward the camera.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ak_lib import *

STAGES = load_stages()
R = np.random.default_rng(11)


# ---------------------------------------------------------------- game-coordinate shapes
def gbox(name, c, s, m=None, bev=0.0, seg=3, uv=None):
    o = box(name, (s[0], s[2], s[1]), G(*c), m, bev, seg)
    if uv:
        box_uv(o, uv)
    return o


def gcyl(name, r, h, c, m=None, verts=24, r2=None, axis='y', uv=None):
    rot = {'y': None, 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    o = cyl(name, r, h, G(*c), m, verts, rot=rot, r2=r2)
    if uv:
        box_uv(o, uv)
    return o


def gball(name, r, c, m=None, seg=24, s=None, uv=None):
    o = ball(name, r, G(*c), m, seg, scale=(s[0], s[2], s[1]) if s else None)
    if uv:
        box_uv(o, uv)
    return o


def gtorus(name, R_, r, c, m=None, axis='y', seg=48, mseg=12):
    rot = {'y': None, 'x': (0, math.pi / 2, 0), 'z': (math.pi / 2, 0, 0)}[axis]
    return torus(name, R_, r, G(*c), m, rot=rot, seg=seg, mseg=mseg)


def rock(name, r, c, m, s=(1, 1, 1), amt=0.3, seed=1, lv=2, uv=2):
    o = gball(name, r, c, None, 16, s)
    md = o.modifiers.new('sub', 'SUBSURF')
    md.levels = lv
    apply_all(o)
    tex = bpy.data.textures.new('rk%d' % seed, 'CLOUDS')
    tex.noise_scale = 0.9
    md = o.modifiers.new('disp', 'DISPLACE')
    md.texture = tex
    md.strength = amt
    md.texture_coords = 'GLOBAL'
    apply_all(o)
    smooth(o)
    give(o, m)
    box_uv(o, uv)
    return o


def named(objs, name, origin=None):
    o = join(objs, name)
    if origin is not None:
        origin_at(o, G(*origin))
    return o


def plats(S, maker):
    """maker(cx, y, w) returns parts for one thin platform whose top is at y."""
    out = []
    for i, p in enumerate(S['plats']):
        cx, w = (p['x1'] + p['x2']) / 2, p['x2'] - p['x1']
        out.append(named(maker(cx, p['y'], w, i), 'Plat%d' % i, (cx, p['y'], 0)))
    return out


def ground(S, m, depth=5.0, thick=1.2, bev=0.18, uv=3):
    x1, x2 = S['main']['x1'], S['main']['x2']
    return gbox('Ground', ((x1 + x2) / 2, -thick / 2, 0), (x2 - x1, thick, depth), m, bev, 3, uv)


def W(S):
    return S['main']['x2'] - S['main']['x1']


def scatter(n, x=(-30, 30), y=(-4, 14), z=(-30, -12)):
    return [(R.uniform(*x), R.uniform(*y), R.uniform(*z)) for _ in range(n)]


# ---------------------------------------------------------------- 1. H: Solar Core
def st_solar(S, T):
    crust = textured('Crust', T, 'crust', rough=0.9, nkey='rock_n', nstr=1.0)
    lava = mat('LavaGlow', '#ffffff', 0, 0.6, '#ff7a18', 1.6, tex=T['lava'])
    sun = mat('SunSurf', '#ffffff', 0, 0.8, '#ff8c1a', 2.2, tex=T['sun'])
    flare = mat('Flare', '#fff3bf', 0, 0.5, '#ff6a00', 5)
    o = [ground(S, crust, 5, 1.0)]
    o.append(rock('Under', 1, (0, -3, 0), lava, (W(S) * 0.5, 2.6, 2.6), 0.5, 3))
    o.append(gball('Sun', 34, (0, -40, -70), sun, 64, uv=12))
    for i, (x, y, a) in enumerate([(-26, -10, 0.3), (18, -14, -0.4), (-6, -6, 0.1), (30, -24, -0.8)]):
        t = gtorus('FlareArc', 6 + i, 0.6, (x, y, -42), flare, 'z', 48, 10)
        bm = bmesh.new(); bm.from_mesh(t.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0], context='VERTS')
        bm.to_mesh(t.data); bm.free()
        origin_at(t, G(x, y, -42))
        t.rotation_euler = (0, a, 0)
        apply_all(t)
        o.append(t)
    for i, (x, y, z) in enumerate(scatter(10, (-30, 30), (-8, 12), (-30, -14))):
        o.append(rock('BobRock%d' % i, R.uniform(0.6, 1.8), (x, y, z), crust, (1, 0.7, 1), 0.35, 30 + i))

    def mk(cx, y, w, i):
        return [gbox('Slab', (cx, y - 0.25, 0), (w, 0.5, 2.6), crust, 0.12, 2, 2),
                rock('Chunk', 1, (cx, y - 0.9, 0), lava, (w * 0.42, 0.8, 1.1), 0.25, 50 + i)]
    return o + plats(S, mk)


# ---------------------------------------------------------------- 2. He: Balloon Festival
BALLOON = ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b', '#f783ac', '#22b8cf']


def balloon(name, r, c, color, basket=True, stripes=True):
    m = mat('Bal' + color, color, 0, 0.25)
    m2 = mat('BalW', '#ffffff', 0, 0.3)
    parts = [gball(name, r, c, m, 32, (1, 1.15, 1))]
    if stripes:
        parts.append(gtorus('Band', r * 1.0, r * 0.06, (c[0], c[1], c[2]), m2, 'y', 48, 8))
    parts.append(gcyl('Skirt', r * 0.35, r * 0.4, (c[0], c[1] - r * 1.15, c[2]), m, 16, r2=r * 0.18))
    if basket:
        wick = mat('Wicker', '#9c6b3c', 0, 0.8)
        parts.append(gbox('Basket', (c[0], c[1] - r * 1.9, c[2]), (r * 0.5, r * 0.4, r * 0.5), wick, r * 0.05, 2))
    return parts


def st_balloon(S, T):
    wood = textured('Wood', T, 'wood', rough=0.6, nkey='wood_n', nstr=0.5)
    cloud = mat('Cloud', '#ffffff', 0, 0.9, '#ffffff', 0.3)
    rope = mat('Rope', '#e6c88f', 0, 0.8)
    o = [ground(S, wood, 4.2, 0.4, 0.06, 2)]
    for i in range(int(W(S) / 0.9)):
        o.append(gball('Puff', R.uniform(1.0, 1.7), (S['main']['x1'] + 0.5 + i * 0.9, -1.0 - R.uniform(0, 0.6), R.uniform(-1.2, 1.2)), cloud, 20))
    for k, (x, y, z) in enumerate(scatter(14, (-40, 40), (-6, 22), (-45, -14))):
        o.append(named(balloon('B', R.uniform(1.5, 3.5), (x, y, z), BALLOON[k % 8]), 'BobBalloon%d' % k))
    for k in range(9):
        cx, cy, cz = R.uniform(-40, 40), R.uniform(-12, 18), R.uniform(-40, -18)
        o.append(named([gball('c', R.uniform(1.6, 3), (cx + R.uniform(-3, 3), cy, cz), cloud, 20) for _ in range(5)], 'Cloud%d' % k))

    def mk(cx, y, w, i):
        col = BALLOON[(i * 3 + 1) % 8]
        wick = mat('Wicker', '#9c6b3c', 0, 0.8)
        parts = [gbox('Rim', (cx, y - 0.1, 0), (w, 0.2, 2.2), wood, 0.06, 2, 2),
                 gbox('Basket', (cx, y - 0.8, 0), (w * 0.85, 1.2, 1.9), wick, 0.15, 3)]
        parts += balloon('Bal', 1.7, (cx, y + 4.4, -1.6), col, basket=False)
        for sx in (-1, 1):
            parts.append(gcyl('Rope', 0.03, 3.2, (cx + sx * w * 0.4, y + 1.5, -1.0), rope, 6))
        return parts
    return o + plats(S, mk)


# ---------------------------------------------------------------- 3. Li: Battery Pack
def battery(name, r, h, c, axis='y', color='#37b24d'):
    body = mat('Bat' + color, color, 0.3, 0.35)
    blk = mat('BatBlack', '#212529', 0.3, 0.4)
    stl = mat('BatSteel', '#dee2e6', 0.95, 0.2)
    x, y, z = c
    if axis == 'y':
        return [gcyl(name, r, h * 0.7, (x, y + h * 0.15, z), body, 32), gcyl('Bot', r, h * 0.3, (x, y - h * 0.35, z), blk, 32),
                gcyl('Cap', r * 0.35, h * 0.06, (x, y + h * 0.53, z), stl, 24), gcyl('Base', r * 0.98, h * 0.03, (x, y - h * 0.5, z), stl, 32)]
    return [gcyl(name, r, h * 0.7, (x + h * 0.15, y, z), body, 32, axis='x'), gcyl('Bot', r, h * 0.3, (x - h * 0.35, y, z), blk, 32, axis='x'),
            gcyl('Cap', r * 0.35, h * 0.06, (x + h * 0.53, y, z), stl, 24, axis='x')]


def st_battery(S, T):
    pcb = textured('PCB', T, 'pcb', rough=0.5, nkey='pcb_n', nstr=0.8)
    chip = mat('Chip', '#1a1b1e', 0.2, 0.4)
    pin = mat('Pin', '#ced4da', 0.95, 0.25)
    led = mat('LED', '#d3f9d8', 0, 0.2, '#40c057', 4)
    o = [ground(S, pcb, 6, 0.4, 0.05, 6)]
    for x in np.linspace(S['main']['x1'] + 1.5, S['main']['x2'] - 1.5, 5):
        o.append(gbox('Chip', (x, 0.2, -2.3), (1.6, 0.4, 1.0), chip, 0.03, 1))
        for k in range(6):
            o.append(gbox('Pin', (x - 0.65 + k * 0.26, 0.06, -1.75), (0.08, 0.12, 0.12), pin))
        o.append(gball('LED', 0.12, (x + 1.2, 0.12, -2.6), led, 12))
    for x in (-8, 8):
        o.append(gcyl('Standoff', 0.35, 4, (x, -2.2, 0), pin, 16))
    for i, x in enumerate(range(-36, 40, 8)):
        h = R.uniform(10, 18)
        o.append(named(battery('BigBat', 2.2, h, (x, h / 2 - 6, -24 - R.uniform(0, 8)), 'y', ['#37b24d', '#1c7ed6', '#f59f00'][i % 3]), 'BigBat%d' % i))
    back = gbox('Board', (0, -6, -34), (120, 0.6, 30), pcb, 0, 1, 12)
    back.rotation_euler = (math.radians(-80), 0, 0)
    apply_all(back)
    o.append(back)

    def mk(cx, y, w, i):
        return battery('Bat', 0.45, w, (cx, y - 0.45, 0), 'x', ['#1c7ed6', '#f59f00'][i % 2])
    return o + plats(S, mk)


# ---------------------------------------------------------------- 4. C: Diamond Mine
def st_mine(S, T):
    rk = textured('Rock', T, 'rock', color='#9a95a8', rough=0.85, nkey='rock_n', nstr=1.2)
    wood = textured('Wood', T, 'wood', rough=0.6, nkey='wood_n', nstr=0.5)
    stl = textured('Steel', T, 'steel', metal=0.9, rough=0.35)
    dia = mat('Crystal', '#c5f6fa', 0.1, 0.05, '#3bc9db', 1.6, alpha=0.85)
    lamp = mat('Lantern', '#fff3bf', 0, 0.3, '#ffa94d', 6)
    o = [ground(S, rk, 5, 1.4, 0.3, 3)]
    o.append(rock('Under', 1, (0, -3.2, 0), rk, (W(S) * 0.5, 2.2, 2.6), 0.6, 4))
    for z in (0.9, 1.5):
        o.append(gbox('Rail', (0, 0.05, z), (W(S) - 0.6, 0.08, 0.08), stl))
    for x in np.arange(S['main']['x1'] + 0.6, S['main']['x2'], 0.9):
        o.append(gbox('Tie', (x, 0.01, 1.2), (0.25, 0.06, 1.0), wood))
    # cave walls, ceiling spikes and crystals
    o.append(rock('CaveBack', 1, (0, 4, -20), rk, (46, 20, 4), 1.4, 5, 2, 6))
    for i, (x, y, z) in enumerate(scatter(16, (-34, 34), (12, 20), (-17, -6))):
        o.append(gcyl('Stalactite', R.uniform(0.5, 1.2), R.uniform(2, 5), (x, y, z), rk, 10, r2=0.0))
        o[-1].rotation_euler = (math.pi, 0, 0); apply_all(o[-1])
    for i, (x, y, z) in enumerate(scatter(14, (-30, 30), (-6, 10), (-17, -8))):
        cl = []
        for k in range(4):
            c = gcyl('Cr', 0.35, R.uniform(1.2, 2.6), (x + R.uniform(-0.6, 0.6), y, z), dia, 6)
            tip = gcyl('Tip', 0.35, 0.6, (x, y, z), dia, 6, r2=0)
            j = join([c, tip], 'cj')
            j.rotation_euler = (R.uniform(-0.5, 0.5), R.uniform(-0.5, 0.5), R.uniform(-0.6, 0.6)); apply_all(j)
            for p in j.data.polygons: p.use_smooth = False
            cl.append(j)
        o.append(named(cl, 'Crystals%d' % i))
    # mine cart
    cart = [gbox('Cart', (-5, 0.8, -1.8), (1.8, 1.0, 1.2), stl, 0.08, 2)]
    for sx in (-0.6, 0.6):
        cart.append(gcyl('Wheel', 0.25, 0.1, (-5 + sx, 0.25, -1.2), stl, 16, axis='z'))
    for k in range(5):
        cart.append(gball('Coal', 0.3, (-5.5 + k * 0.25, 1.35, -1.8 + R.uniform(-0.3, 0.3)), mat('Coal', '#212529', 0.2, 0.3), 10))
    o.append(named(cart, 'Cart'))

    def mk(cx, y, w, i):
        p = [gbox('Plank', (cx, y - 0.15, 0), (w, 0.3, 2.0), wood, 0.04, 2, 2)]
        for sx in (-1, 1):
            p.append(gbox('Brace', (cx + sx * (w / 2 - 0.3), y - 0.7, -0.7), (0.2, 1.1, 0.2), wood))
        p.append(gball('Lamp', 0.18, (cx, y - 0.6, 0.6), lamp, 12))
        p.append(gcyl('Wire', 0.015, 0.4, (cx, y - 0.32, 0.6), stl, 6))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 5. N: Cryo Lab
def st_cryo(S, T):
    ice = textured('Ice', T, 'ice', rough=0.12, nkey='ice_n', nstr=0.7)
    stl = textured('Steel', T, 'steel', metal=0.9, rough=0.3)
    glow = mat('CryoGlow', '#e7f5ff', 0, 0.2, '#74c0fc', 4)
    vapor = mat('Vapor', '#ffffff', 0, 1, '#e7f5ff', 0.4, alpha=0.35)
    o = [ground(S, ice, 5, 0.6, 0.12, 3), gbox('Base', (0, -1.6, 0), (W(S) - 1, 1.6, 4.4), stl, 0.15, 3, 2)]
    for x in (-6, 0, 6):
        o.append(gbox('Vent', (x, -1.6, 2.25), (1.6, 0.6, 0.1), glow))
    for i, x in enumerate(range(-30, 34, 7)):
        h = R.uniform(8, 14)
        tank = [gcyl('Tank', 2.2, h, (x, h / 2 - 4, -16), stl, 32), gball('Top', 2.2, (x, h - 4, -16), stl, 32, (1, 0.5, 1)),
                gbox('Window', (x, h / 2 - 3, -13.85), (1.0, h * 0.5, 0.1), glow)]
        for k in range(3):
            tank.append(gtorus('Frost', 2.25, 0.12, (x, -2 + k * h / 3, -16), ice, 'y', 48, 8))
        o.append(named(tank, 'Tank%d' % i))
    o.append(gcyl('Pipe', 0.4, 70, (0, 9, -14), stl, 16, axis='x'))
    o.append(gbox('Floor', (0, -10, -10), (100, 0.5, 60), ice, 0, 1, 6))
    for i, (x, y, z) in enumerate(scatter(10, (-30, 30), (-9, 0), (-14, -4))):
        o.append(named([gball('v', R.uniform(1, 2.2), (x + R.uniform(-1.5, 1.5), y, z), vapor, 16) for _ in range(3)], 'BobVapor%d' % i))

    def mk(cx, y, w, i):
        return [gbox('Floe', (cx, y - 0.3, 0), (w, 0.6, 2.4), ice, 0.2, 3, 2),
                gcyl('Icicle', 0.18, 0.7, (cx - w * 0.3, y - 0.9, 0.6), ice, 8, r2=0.0),
                gcyl('Icicle', 0.15, 0.5, (cx + w * 0.25, y - 0.8, 0.6), ice, 8, r2=0.0)]
    out = o + plats(S, mk)
    for ob in out:
        if ob.name.startswith('Plat'):
            for p in ob.data.polygons:
                pass
    return out


# ---------------------------------------------------------------- 6. O: Rainforest Canopy
def tree(name, x, z, h, bark, leaf, r=1.2):
    p = [gcyl(name, r, h, (x, h / 2 - 14, z), bark, 20, r2=r * 0.7, uv=2)]
    for k in range(6):
        p.append(gball('Leaves', R.uniform(2.5, 4.5), (x + R.uniform(-4, 4), h - 14 + R.uniform(-1, 3), z + R.uniform(-2, 2)), leaf, 16, uv=3))
    return p


def st_canopy(S, T):
    bark = textured('Bark', T, 'bark', rough=0.9, nkey='bark_n', nstr=1.0)
    leaf = textured('Leaf', T, 'leaf', rough=0.8)
    wood = textured('Wood', T, 'wood', rough=0.6, nkey='wood_n', nstr=0.5)
    flower = mat('Flower', '#ff6b9e', 0, 0.4)
    vine = mat('Vine', '#2b8a3e', 0, 0.7)
    o = [ground(S, wood, 4.6, 0.4, 0.05, 2), gcyl('Branch', 1.0, W(S) + 6, (0, -1.3, 0), bark, 24, axis='x', uv=2)]
    for x in np.arange(S['main']['x1'] + 0.5, S['main']['x2'], 1.0):
        o.append(gbox('Plank', (x, -0.02, 0), (0.9, 0.06, 4.7), wood))
    for i, x in enumerate((-14, 14)):
        o.append(named(tree('Trunk', x, -3, 30, bark, leaf, 2.2), 'BigTree%d' % i))
    for i, (x, y, z) in enumerate(scatter(9, (-40, 40), (0, 0), (-40, -16))):
        o.append(named(tree('Tree', x, z, R.uniform(18, 28), bark, leaf, R.uniform(0.9, 1.6)), 'Tree%d' % i))
    for i, (x, y, z) in enumerate(scatter(14, (-24, 24), (-4, 12), (-8, -3))):
        o.append(gcyl('Vine', 0.06, R.uniform(4, 9), (x, y, z), vine, 6))
        o.append(gball('Flower', 0.35, (x, y - 2, z + 0.1), flower, 12))
    o.append(gball('Leaves', 6, (0, 15, -6), leaf, 20, (2.5, 0.6, 1), uv=4))

    def mk(cx, y, w, i):
        p = [gcyl('Br', 0.35, w + 0.4, (cx, y - 0.35, 0), bark, 16, axis='x', uv=2), gbox('Top', (cx, y - 0.06, 0), (w, 0.12, 0.9), wood)]
        for sx in (-1, 1):
            p.append(gball('Tuft', 0.8, (cx + sx * (w / 2 + 0.2), y - 0.2, -0.4), leaf, 14, uv=2))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 7. F: Bathroom Sink
def st_sink(S, T):
    marble = textured('Marble', T, 'marble', rough=0.2)
    porc = textured('Porcelain', T, 'porcelain', rough=0.15)
    chrome = mat('Chrome', '#f1f3f5', 1.0, 0.05)
    tile = textured('WallTile', T, 'wall', color='#e7f5ff', rough=0.3, nkey='wall_n', nstr=0.4)
    mirror = mat('Mirror', '#dbe4ff', 1.0, 0.02)
    o = [ground(S, marble, 6, 0.6, 0.1, 4), gbox('Cabinet', (0, -4, 0.2), (W(S) - 0.6, 6.8, 5.4), mat('CabWhite', '#f8f9fa', 0, 0.4), 0.1)]
    for x in (-5, 5):
        o.append(gbox('Door', (x, -4, 2.95), (W(S) / 2 - 1, 6, 0.1), mat('CabDoor', '#e9ecef', 0, 0.35), 0.05, 2))
        o.append(gcyl('Knob', 0.15, 0.2, (x * 0.2, -2, 3.05), chrome, 16, axis='z'))
    o.append(gbox('Basin', (0, 0.02, -1.4), (6, 0.05, 2.0), porc, 0.02, 1))
    o.append(gball('Drain', 0.3, (0, 0.03, -1.4), chrome, 16, (1, 0.1, 1)))
    # faucet
    o.append(named([gcyl('FStem', 0.3, 3, (0, 1.5, -2.6), chrome, 24), gtorus('FArc', 0.9, 0.3, (0, 3.0, -1.7), chrome, 'x', 32, 16),
                    gcyl('FHot', 0.25, 0.6, (-1.4, 0.3, -2.4), chrome, 16), gcyl('FCold', 0.25, 0.6, (1.4, 0.3, -2.4), chrome, 16),
                    gball('Red', 0.2, (-1.4, 0.7, -2.4), mat('Hot', '#ff6b6b', 0, 0.2), 12), gball('Blue', 0.2, (1.4, 0.7, -2.4), mat('Cold', '#4dabf7', 0, 0.2), 12)], 'Faucet'))
    o.append(gbox('Wall', (0, 10, -3.4), (80, 30, 0.4), tile, 0, 1, 2))
    o.append(gbox('Mirror', (0, 9.5, -3.1), (16, 9, 0.12), mirror, 0.05, 2))
    o.append(gbox('Frame', (0, 9.5, -3.2), (16.6, 9.6, 0.1), chrome))
    # toothpaste tube, cup, rubber duck on the counter
    o.append(named([gcyl('Cup', 0.7, 1.6, (-7.5, 0.8, -1.8), mat('CupBlue', '#74c0fc', 0, 0.2, alpha=0.8), 24),
                    gcyl('Brush2', 0.08, 2.6, (-7.4, 2.0, -1.8), mat('BrushPink', '#f783ac', 0, 0.3), 8)], 'Cup'))
    duck = mat('Duck', '#ffd43b', 0, 0.3)
    o.append(named([gball('DB', 0.7, (7.3, 0.6, -1.6), duck, 20, (1.2, 0.8, 1)), gball('DH', 0.45, (7.0, 1.35, -1.6), duck, 20),
                    gcyl('Beak', 0.18, 0.4, (6.6, 1.3, -1.6), mat('Beak', '#ff922b', 0, 0.3), 12, r2=0.05, axis='x')], 'Duck'))

    def mk(cx, y, w, i):
        if i == 0:  # giant toothbrush
            h = mat('Handle', '#4dabf7', 0, 0.2)
            br = mat('Bristle', '#ffffff', 0, 0.6)
            p = [gbox('Handle', (cx - 0.6, y - 0.2, 0), (w - 1.2, 0.4, 0.8), h, 0.18, 4),
                 gbox('Head', (cx + w / 2 - 0.9, y - 0.25, 0), (1.8, 0.3, 0.8), h, 0.12, 3)]
            for k in range(5):
                for j in range(2):
                    p.append(gbox('Tuft', (cx + w / 2 - 1.6 + k * 0.33, y + 0.05, -0.2 + j * 0.4), (0.22, 0.35, 0.22), br, 0.04, 1))
            p.append(gball('Paste', 0.5, (cx + w / 2 - 0.9, y + 0.35, 0), mat('Paste', '#e7f5ff', 0, 0.3), 16, (2.2, 0.6, 0.9)))
            return p
        if i == 1:  # soap dish with soap
            return [gbox('Dish', (cx, y - 0.2, 0), (w, 0.4, 2.0), porc, 0.18, 3), gbox('Soap', (cx, y - 0.05, -0.2), (w * 0.6, 0.12, 1.0), mat('Soap', '#ffc9e3', 0, 0.3), 0.05, 2)]
        tube = mat('Tube', '#ffffff', 0, 0.3)
        return [gcyl('Tube', 0.5, w - 0.6, (cx, y - 0.5, 0), tube, 24, axis='x', r2=0.35), gcyl('Cap', 0.3, 0.6, (cx + w / 2 - 0.2, y - 0.5, 0), mat('CapRed', '#fa5252', 0, 0.3), 16, axis='x'),
                gbox('Stripe', (cx - 0.3, y - 0.05, 0.38), (w * 0.4, 0.06, 0.1), mat('StripeBlue', '#339af0', 0, 0.3))]
    return o + plats(S, mk)


# ---------------------------------------------------------------- 8. Ne: Neon City
NEON = ['#ff3b5c', '#3bc9ff', '#c74bff', '#ffe03b', '#3bff8a', '#ff8a3b']


def st_neon(S, T):
    conc = textured('Concrete', T, 'concrete', rough=0.85)
    brick = textured('Brick', T, 'brick', rough=0.85, nkey='brick_n', nstr=0.8)
    dark = mat('DarkMetal', '#25262b', 0.6, 0.5)
    win = mat('Window', '#fff3bf', 0, 0.4, '#ffd8a8', 1.6)
    o = [ground(S, conc, 5, 1.2, 0.06, 3), gbox('Building', (0, -8, -1), (W(S) - 0.4, 14, 7), brick, 0, 1, 3)]
    o.append(gbox('Parapet', (0, 0.4, -2.4), (W(S), 0.8, 0.3), conc))
    for x in (-6, 4):
        o.append(named([gbox('AC', (x, 0.6, -1.7), (1.6, 1.2, 1.0), mat('ACGrey', '#adb5bd', 0.5, 0.4), 0.05, 2),
                        gcyl('Fan', 0.45, 0.1, (x, 1.22, -1.7), dark, 20)], 'AC%d' % x))
    o.append(named([gcyl('WaterTower', 1.5, 2.4, (8, 3.5, -2.2), mat('TowerWood', '#8a5a33', 0, 0.8), 24),
                    gcyl('Roof', 1.6, 1.0, (8, 5.2, -2.2), dark, 24, r2=0.1)] +
                   [gcyl('Leg', 0.08, 2.5, (8 + sx, 1.2, -2.2 + sz), dark, 6) for sx in (-1, 1) for sz in (-1, 1)], 'WaterTower'))
    for i in range(16):
        x = -44 + i * 6 + R.uniform(-1, 1)
        h = R.uniform(14, 34)
        z = -16 - R.uniform(0, 14)
        parts = [gbox('Tower', (x, h / 2 - 16, z), (5, h, 5), mat('Bld%d' % (i % 3), ['#2b2d42', '#3d2b56', '#1e3a4c'][i % 3], 0.2, 0.7))]
        for r in range(int(h / 2)):
            for c in range(3):
                if R.random() < 0.55:
                    parts.append(gbox('W', (x - 1.5 + c * 1.5, -15 + r * 2, z + 2.55), (0.8, 1.0, 0.05), win))
        sign = mat('Neon%d' % (i % 6), '#ffffff', 0, 0.3, NEON[i % 6], 5)
        parts.append(gbox('Strip', (x, h - 17, z + 2.6), (4.5, 0.25, 0.1), sign))
        o.append(named(parts, 'City%d' % i))

    def mk(cx, y, w, i):
        col = NEON[(i * 2) % 6]
        tube = mat('Tube%d' % i, '#ffffff', 0, 0.3, col, 6)
        p = [gbox('Bar', (cx, y - 0.12, 0), (w, 0.24, 0.6), dark, 0.05, 2), gbox('Panel', (cx, y - 1.2, -0.1), (w - 0.3, 1.8, 0.2), mat('Panel', '#141517', 0.3, 0.6), 0.05, 2)]
        for yy in (y - 0.45, y - 1.95):
            p.append(gcyl('T', 0.07, w - 0.5, (cx, yy, 0.05), tube, 8, axis='x'))
        for xx in (cx - w / 2 + 0.25, cx + w / 2 - 0.25):
            p.append(gcyl('T', 0.07, 1.5, (xx, y - 1.2, 0.05), tube, 8))
        # a little atom logo in the middle of the sign
        for a in range(3):
            t = gtorus('Orb', 0.45, 0.04, (cx, y - 1.2, 0.08), tube, 'z', 32, 6)
            t.rotation_euler = (0, a * math.pi / 3, 0)
            sx = t.scale; t.scale = (1, 1, 1)
            apply_all(t)
            p.append(t)
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 9. Na: Salt Flats
def st_saltflats(S, T):
    salt = textured('Salt', T, 'salt', rough=0.6, nkey='salt_n', nstr=0.8)
    water = mat('Water', '#ffffff', 0.1, 0.05, tex=T['water'], alpha=0.85)
    crystal = mat('SaltCube', '#ffffff', 0, 0.2, '#fff0f6', 0.2, alpha=0.9)
    pinkm = mat('PinkMount', '#e599b8', 0, 0.9)
    o = [ground(S, salt, 5, 1.0, 0.25, 3), rock('Under', 1, (0, -1.8, 0), salt, (W(S) * 0.55, 1.2, 3), 0.3, 6)]
    o.append(gbox('Lake', (0, -1.6, -20), (140, 0.1, 60), water, 0, 1, 10))
    for i, (x, y, z) in enumerate(scatter(18, (-40, 40), (-1.6, -1.6), (-40, -6))):
        n = int(R.integers(1, 4))
        cl = []
        for k in range(n):
            s = R.uniform(0.8, 2.6)
            c = gbox('Cube', (x + R.uniform(-1.5, 1.5), -1.6 + s / 2 - 0.3, z + R.uniform(-1, 1)), (s, s, s), crystal, 0.06, 2)
            c.rotation_euler = (R.uniform(-0.3, 0.3), R.uniform(-0.3, 0.3), R.uniform(0, 1)); apply_all(c)
            cl.append(c)
        o.append(named(cl, 'Cubes%d' % i))
    for i in range(8):
        o.append(gcyl('Mount', R.uniform(8, 16), R.uniform(6, 12), (-50 + i * 14, 2, -60), pinkm, 6, r2=R.uniform(0, 2)))

    def mk(cx, y, w, i):
        # a flat raft of salt crystals: a slab with smaller cubes poking out underneath
        p = [gbox('Slab', (cx, y - 0.35, 0), (w, 0.7, 2.2), crystal, 0.1, 2), gbox('Crust', (cx, y - 0.03, 0), (w * 0.98, 0.06, 2.1), salt, 0.02, 1, 2)]
        for k in range(3):
            s_ = R.uniform(0.5, 0.8)
            c = gbox('Cube', (cx - w / 3 + k * w / 3, y - 0.8, R.uniform(-0.4, 0.4)), (s_, s_, s_), crystal, 0.05, 1)
            c.rotation_euler = (R.uniform(-0.4, 0.4), R.uniform(0, 1), R.uniform(-0.4, 0.4)); apply_all(c)
            p.append(c)
        for ob in p:
            for f in ob.data.polygons: f.use_smooth = False
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 10. Cl: Swimming Pool
def st_pool(S, T):
    deck = textured('Concrete', T, 'concrete', color='#f1e8d8', rough=0.7)
    ptile = textured('PoolTile', T, 'pooltile', rough=0.2)
    water = mat('Water', '#ffffff', 0.05, 0.03, tex=T['water'], alpha=0.75)
    white = mat('White', '#f8f9fa', 0, 0.35)
    chrome = mat('Chrome', '#f1f3f5', 1.0, 0.05)
    o = [ground(S, deck, 5, 1.0, 0.08, 3), gbox('Coping', (0, -0.05, 2.6), (W(S) + 0.2, 0.3, 0.4), white, 0.08, 2)]
    o.append(gbox('PoolWall', (0, -2.6, 2.4), (W(S), 4, 0.2), ptile, 0, 1, 2))
    o.append(gbox('PoolFloor', (0, -4.5, 12), (60, 0.3, 20), ptile, 0, 1, 2))
    o.append(gbox('Water', (0, -1.2, 12), (60, 0.1, 20), water, 0, 1, 6))
    for z in (-1.6, 6, 14):
        o.append(named([gball('LaneF', 0.2, (x, -1.15, z + 4), mat('Lane%d' % (int(x) % 2), ['#ff6b6b', '#ffffff'][int(abs(x)) % 2], 0, 0.3), 10) for x in np.arange(-28, 28, 0.6)], 'Lane%d' % int(z)))
    for sx in (-1, 1):  # ladder
        o.append(gtorus('Ladder', 0.6, 0.06, (sx * 6 + 0.5 * sx, 0.3, 2.7), chrome, 'x', 24, 8))
    # far side: building, umbrellas, palm trees
    o.append(gbox('Clubhouse', (0, 3, -18), (40, 10, 6), textured('WallTile', T, 'wall', color='#fff4e6', rough=0.5), 0, 1, 3))
    for k in range(10):
        o.append(gbox('Win', (-18 + k * 4, 4, -14.9), (2, 3, 0.1), mat('Glass', '#a5d8ff', 0.3, 0.1)))
    for i, x in enumerate((-14, -6, 6, 14)):
        col = ['#ff6b6b', '#ffd43b', '#4dabf7', '#ff922b'][i]
        o.append(named([gcyl('Pole', 0.08, 4, (x, 1.5, -6), chrome, 8), gcyl('Shade', 2.2, 0.8, (x, 3.6, -6), mat('Umb%d' % i, col, 0, 0.5), 16, r2=0.1)], 'Umbrella%d' % i))
    bark = textured('Bark', T, 'bark', rough=0.9)
    leafm = mat('Palm', '#2f9e44', 0, 0.7)
    for i, x in enumerate((-24, 22)):
        p = [gcyl('Trunk', 0.5, 12, (x, 5, -9), bark, 12, r2=0.35)]
        for k in range(7):
            a = k / 7 * math.tau
            l = gbox('Frond', (x + math.cos(a) * 1.8, 11, -9 + math.sin(a) * 1.8), (3.6, 0.12, 0.9), leafm, 0.05, 1)
            l.rotation_euler = (0, -a, 0.35); apply_all(l)
            p.append(l)
        o.append(named(p, 'Palm%d' % i))

    def mk(cx, y, w, i):
        if i == 0:  # diving board on a stand
            return [gbox('Board', (cx, y - 0.12, 0), (w, 0.24, 1.2), mat('BoardBlue', '#228be6', 0, 0.4), 0.08, 3),
                    gbox('Stand', (cx - w / 2 + 0.6, y / 2 - 0.1, 0), (0.8, y, 1.0), white, 0.05, 2),
                    gtorus('Rail', 0.5, 0.05, (cx - w / 2 + 0.6, y + 0.3, -0.6), chrome, 'x', 24, 8)]
        if i == 1:  # lifeguard chair
            p = [gbox('Seat', (cx, y - 0.15, 0), (w, 0.3, 1.6), white, 0.08, 2), gbox('Back', (cx, y + 0.8, -0.8), (w, 1.6, 0.2), white, 0.06, 2)]
            for sx in (-1, 1):
                p.append(gcyl('Leg', 0.1, y, (cx + sx * (w / 2 - 0.2), y / 2 - 0.2, 0.4), white, 10))
            p.append(gbox('Sign', (cx, y - 1.2, 0.5), (w * 0.7, 0.6, 0.05), mat('Guard', '#fa5252', 0, 0.4)))
            return p
        return [gtorus('Float', 1.0, 0.38, (cx, y - 0.38, 0), mat('FloatPink', '#ff8fab', 0, 0.2), 'y', 40, 16),
                gbox('Deck', (cx, y - 0.03, 0), (w * 0.8, 0.06, 0.5), mat('FloatTop', '#ffdeeb', 0, 0.3), 0.02, 1)]
    return o + plats(S, mk)


# ---------------------------------------------------------------- 11. Ca: Fossil Museum
def bone_shape(name, L, c, m, axis='x', r=0.22):
    x, y, z = c
    p = [gcyl(name, r, L, c, m, 16, axis=axis)]
    for s in (-1, 1):
        for k in (-1, 1):
            off = (s * L / 2, k * r * 0.9, 0) if axis == 'x' else (k * r * 0.9, s * L / 2, 0)
            p.append(gball('Knob', r * 1.45, (x + off[0], y + off[1], z), m, 16))
    return p



def seg(name, a, b, r, m, r2=None, z=0.0, verts=12):
    """a bone from point a to point b (game x/y), at depth z"""
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy)
    o = cyl(name, r, L, G((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z), m, verts, rot=(0, math.atan2(dx, dy), 0), r2=r2)
    return o


def rbox(name, c, s, ang, m, bev=0.1):
    """a box turned by ang degrees (counter-clockwise as the camera sees it)"""
    o = box(name, (s[0], s[2], s[1]), G(*c), None, bev, 2)
    o.rotation_euler = (0, -math.radians(ang), 0)
    apply_all(o)
    give(o, m)
    return o


def lerp_path(pts, step):
    out = []
    for i in range(len(pts) - 1):
        (x1, y1, r1), (x2, y2, r2) = pts[i], pts[i + 1]
        n = max(1, int(math.hypot(x2 - x1, y2 - y1) / step))
        for k in range(n):
            t = k / n
            out.append((x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r1 + (r2 - r1) * t))
    out.append(pts[-1])
    return out


def trex(dz, bone, marble, T):
    dark = mat('DisplayWall', '#173b45', 0, 0.8)
    gold = mat('Plaque', '#e0b23a', 0.9, 0.3)
    hole = mat('Socket', '#151515', 0, 0.9)
    lamp = mat('Lamp', '#fff4d6', 0, 0.4, '#fff1c2', 3)
    o = []
    # display wall with a gold frame, lamps and a sign
    o.append(gbox('Backdrop', (0, 6.5, dz - 2.2), (36, 16, 0.4), dark, 0.05, 2))
    for (cx, cy, w, h) in ((0, 14.6, 36.8, 0.4), (0, -1.6, 36.8, 0.4), (-18.2, 6.5, 0.4, 16.4), (18.2, 6.5, 0.4, 16.4)):
        o.append(gbox('Frame', (cx, cy, dz - 2.0), (w, h, 0.3), gold, 0.05, 1))
    for x in (-12, 0, 12):
        o.append(gcyl('Lamp', 0.5, 0.3, (x, 14.2, dz - 1.6), lamp, 16, axis='z'))
    bpy.ops.object.text_add(location=G(0, 11.0, dz - 1.95))
    t = bpy.context.active_object
    t.data.body = 'TYRANNOSAURUS REX'
    t.data.align_x = 'CENTER'
    t.data.extrude = 0.06
    t.data.size = 1.5
    t.rotation_euler = (math.pi / 2, 0, 0)
    bpy.ops.object.convert(target='MESH')
    give(t, gold)
    o.append(t)
    sk = []
    # spine: tail tip to the base of the skull
    spine = lerp_path([(-14, 2.6, 0.14), (-9, 4.6, 0.26), (-4, 6.3, 0.38), (-1, 6.9, 0.44), (3, 6.8, 0.42),
                       (5.2, 7.2, 0.36), (6.6, 8.3, 0.32)], 0.62)
    for i, (x, y, r) in enumerate(spine):
        sk.append(gball('Vert', r, (x, y, dz), bone, 10))
        if -11 < x < 5:   # spikes on top of each bone of the back
            sk.append(seg('Spine', (x, y), (x - 0.15, y + r * 2.2), r * 0.32, bone, r2=r * 0.12, z=dz, verts=6))
        if x < -8:        # little bones under the tail
            sk.append(seg('Chevron', (x, y), (x + 0.1, y - r * 2.4), r * 0.28, bone, r2=r * 0.1, z=dz, verts=6))
    # ribs hang down from the back, longest in the middle
    for i in range(9):
        x = -0.6 + i * 0.5
        y = 6.75 + i * 0.02
        L = 3.2 - abs(i - 3.5) * 0.35
        for zz in (0.55, -0.55):
            a = (x, y - 0.2)
            b = (x + 0.45, y - L * 0.55)
            c = (x + 0.25, y - L)
            sk.append(seg('Rib', a, b, 0.11, bone, z=dz + zz, verts=8))
            sk.append(seg('Rib', b, c, 0.1, bone, r2=0.05, z=dz + zz, verts=8))
            sk.append(gball('RibJ', 0.11, (b[0], b[1], dz + zz), bone, 8))
    # hips
    sk.append(gball('Hip', 1.0, (-1.8, 6.6, dz), bone, 16, s=(1.9, 0.8, 0.35)))
    sk.append(seg('Pubis', (-1.4, 6.2), (0.6, 3.4), 0.22, bone, z=dz))
    sk.append(gball('PubisBoot', 0.5, (0.8, 3.3, dz), bone, 12, s=(1.6, 0.6, 0.6)))
    sk.append(seg('Ischium', (-2.2, 6.2), (-3.4, 4.2), 0.2, bone, r2=0.1, z=dz))
    # two big legs, one stepping forward
    for (zz, knee, ankle, foot, toe) in ((0.75, (-0.2, 3.6), (-1.6, 1.3), (-0.6, 0.3), (0.9, 0.12)),
                                         (-0.75, (-2.6, 3.5), (-3.9, 1.4), (-3.0, 0.3), (-1.5, 0.12))):
        hip = (-1.8, 6.0)
        sk.append(seg('Femur', hip, knee, 0.36, bone, r2=0.3, z=dz + zz))
        sk.append(seg('Shin', knee, ankle, 0.28, bone, r2=0.22, z=dz + zz))
        sk.append(seg('Foot', ankle, foot, 0.2, bone, r2=0.16, z=dz + zz))
        for j in (hip, knee, ankle, foot):
            sk.append(gball('Joint', 0.38 if j is hip else 0.32, (j[0], j[1], dz + zz), bone, 12))
        for dzz in (-0.25, 0, 0.25):
            sk.append(seg('Toe', foot, (toe[0] - abs(dzz) * 1.2, toe[1]), 0.11, bone, r2=0.04, z=dz + zz + dzz, verts=6))
    # tiny arms
    for zz in (0.5, -0.5):
        sh, el, hd = (5.0, 6.4), (5.6, 5.3), (6.5, 5.5)
        sk.append(seg('Arm', sh, el, 0.12, bone, z=dz + zz, verts=8))
        sk.append(seg('Arm', el, hd, 0.1, bone, z=dz + zz, verts=8))
        for k in (-0.15, 0.15):
            sk.append(seg('Claw', hd, (hd[0] + 0.45, hd[1] - 0.25 + k), 0.06, bone, r2=0.01, z=dz + zz, verts=6))
    # big skull with an open jaw, eye socket and teeth
    sk.append(gball('Cranium', 1.0, (7.6, 8.9, dz), bone, 18, s=(1.5, 1.25, 0.95)))
    sk.append(rbox('Snout', (9.6, 8.75, dz), (3.4, 1.35, 1.25), -6, bone, 0.4))
    sk.append(rbox('Brow', (8.3, 9.85, dz), (2.2, 0.45, 1.0), -4, bone, 0.2))
    sk.append(rbox('Jaw', (9.1, 7.35, dz), (3.8, 0.55, 1.05), -16, bone, 0.22))
    for zz in (0.5, -0.5):
        sk.append(gball('Eye', 0.42, (8.0, 9.25, dz + zz), hole, 12, s=(1.0, 1.0, 0.5)))
        sk.append(gball('Hole', 0.5, (9.4, 8.95, dz + zz * 1.06), hole, 12, s=(1.5, 0.75, 0.45)))
        sk.append(gball('Nose', 0.2, (10.9, 8.95, dz + zz * 0.9), hole, 8, s=(1.2, 0.8, 0.5)))
    tooth = mat('Tooth', '#fff9db', 0, 0.3)
    for k in range(8):
        x = 8.4 + k * 0.38
        y = 8.07 - k * 0.04
        sk.append(seg('Tooth', (x, y), (x + 0.05, y - 0.45), 0.08, tooth, r2=0.0, z=dz + 0.42, verts=6))
        sk.append(seg('Tooth', (x, y), (x + 0.05, y - 0.45), 0.08, tooth, r2=0.0, z=dz - 0.42, verts=6))
    for k in range(7):
        x = 7.9 + k * 0.42
        y = 7.68 - (x - 7.4) * 0.29
        sk.append(seg('Tooth', (x, y), (x - 0.03, y + 0.4), 0.07, tooth, r2=0.0, z=dz + 0.38, verts=6))
    sk.append(gbox('Plinth', (-2, -0.6, dz), (24, 1.2, 5), marble, 0.1, 2))
    sk.append(gbox('Plaque', (-2, -0.6, dz + 2.52), (5, 0.7, 0.06), gold, 0, 1))
    tr = named(sk, 'TRex', origin=(0, -1.2, dz))
    tr.scale = (0.8, 0.8, 0.8)
    apply_all(tr)
    o.append(tr)
    return o


def st_museum(S, T):
    marble = textured('Marble', T, 'marble', rough=0.25)
    bone = mat('Fossil', '#f4e8cc', 0, 0.5)
    rope = mat('RedRope', '#c92a2a', 0, 0.5)
    brass = mat('Brass', '#d4a72c', 0.9, 0.3)
    o = [ground(S, marble, 5, 0.8, 0.1, 3)]
    for k in range(3):
        o.append(gbox('Step', (0, -0.95 - k * 0.35, 2.7 + k * 0.5), (W(S) + 1 + k, 0.35, 0.6), marble))
    o.append(gbox('HallFloor', (0, -2, -12), (100, 0.4, 30), marble, 0, 1, 4))
    o.append(gbox('HallWall', (0, 12, -26), (100, 30, 1), textured('WallM', T, 'wall', color='#e9d8b8', rough=0.6), 0, 1, 4))
    for x in (-30, -22, 22, 30):
        o.append(named([gcyl('Column', 1.0, 22, (x, 9, -20), marble, 24), gbox('Cap', (x, 20.3, -20), (2.6, 0.6, 2.6), marble),
                        gbox('Base', (x, -1.5, -20), (2.6, 0.6, 2.6), marble)], 'Column%d' % x))
    # dinosaur skeleton on a dark display wall so the pale bones stand out
    o += trex(-17.0, bone, marble, T)
    for x in (-8, -3, 3, 8):
        o.append(gcyl('Post', 0.1, 1.4, (x, 0.7, 2.2), brass, 12))
    for x in (-5.5, 0, 5.5):
        o.append(gcyl('Rope', 0.06, 5, (x, 1.1, 2.2), rope, 8, axis='x'))

    def mk(cx, y, w, i):
        return bone_shape('Bone', w - 0.8, (cx, y - 0.33, 0), bone, 'x', 0.33)
    return o + plats(S, mk)


# ---------------------------------------------------------------- 12. Fe: Steel Foundry
def ibeam(name, cx, y, w, m):
    return [gbox(name, (cx, y - 0.08, 0), (w, 0.16, 1.2), m, 0.02, 1), gbox('Web', (cx, y - 0.55, 0), (w, 0.8, 0.18), m),
            gbox('Flange', (cx, y - 1.02, 0), (w, 0.16, 1.2), m, 0.02, 1)]


def st_foundry(S, T):
    stl = textured('Steel', T, 'steel', metal=0.85, rough=0.4)
    rusty = mat('Girder', '#b5502b', 0.6, 0.55)
    haz = textured('Hazard', T, 'hazard', rough=0.5)
    lava = mat('Molten', '#ffffff', 0, 0.5, '#ff6a00', 2.2, tex=T['lava'])
    brick = textured('Brick', T, 'brick', color='#bbbbbb', rough=0.85, nkey='brick_n')
    o = [ground(S, stl, 5, 0.8, 0.06, 2)]
    for s in (-1, 1):
        o.append(gbox('Edge', (s * (W(S) / 2 - 0.25), 0.01, 0), (0.5, 0.04, 5.02), haz, 0, 1, 1))
    o += ibeam('Under', 0, -0.8, W(S) - 1, rusty)
    o.append(gbox('Molten', (0, -7, -6), (120, 0.2, 50), lava, 0, 1, 8))
    o.append(named([gbox('Furnace', (0, 4, -24), (16, 22, 8), brick, 0.2, 2, 3), gbox('Mouth', (0, -1, -19.9), (6, 5, 0.2), mat('FireMouth', '#fff3bf', 0, 0.4, '#ff8c1a', 5))], 'Furnace'))
    for i, x in enumerate((-20, 20)):
        ld = [gcyl('Ladle', 3, 4, (x, 6, -14), stl, 32, r2=2.4), gcyl('Fill', 2.7, 0.2, (x, 7.9, -14), lava, 32)]
        for s in (-1, 1):
            ld.append(gcyl('Chain', 0.12, 16, (x + s * 2.5, 16, -14), stl, 6))
        o.append(named(ld, 'BobLadle%d' % i))
    for x in range(-36, 40, 9):
        o.append(named(ibeam('Col', x, 24, 1.2, rusty), 'ColTop%d' % x))
        o.append(gbox('Column', (x, 6, -10), (0.9, 36, 0.9), rusty))
    o.append(named(ibeam('Truss', 0, 22, 90, rusty), 'Truss'))

    def mk(cx, y, w, i):
        p = ibeam('Beam', cx, y, w, rusty)
        if S['plats'][i].get('move'):
            for s in (-1, 1):
                p.append(gcyl('Chain', 0.08, 18, (cx + s * w * 0.35, y + 9, 0), stl, 6))
        else:
            p.append(gbox('Post', (cx, y - 4, -0.8), (0.4, 6, 0.4), rusty))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 13. Cu: Power Station
def tower(x, z, h, m):
    p = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            l = gbox('Leg', (x + sx * 1.2, h / 2 - 10, z + sz * 1.2), (0.25, h, 0.25), m)
            l.rotation_euler = (sz * 0.06, 0, -sx * 0.06); apply_all(l)
            p.append(l)
    for k in range(int(h / 3)):
        p.append(gbox('Cross', (x, -9 + k * 3, z), (2.6 - k * 0.06, 0.15, 0.15), m))
    for yy in (h - 13, h - 11):
        p.append(gbox('Arm', (x, yy, z), (7, 0.3, 0.3), m))
    return p


def st_power(S, T):
    conc = textured('Concrete', T, 'concrete', rough=0.8)
    copper = mat('Copper', '#c87533', 1.0, 0.28)
    stl = mat('TowerSteel', '#868e96', 0.8, 0.45)
    zap = mat('Zap', '#e7f5ff', 0, 0.2, '#4dabf7', 6)
    ins = mat('Insulator', '#f1f3f5', 0, 0.2)
    o = [ground(S, conc, 5, 1.0, 0.08, 3)]
    tr = [gbox('Transformer', (0, 1.2, -2.0), (3, 2.4, 1.4), mat('TrGrey', '#495057', 0.5, 0.5), 0.1, 2)]
    for k in range(3):
        tr.append(gcyl('Bushing', 0.18, 1.0, (-1 + k, 2.9, -2.0), ins, 12))
        tr.append(gtorus('Coil', 0.25, 0.06, (-1 + k, 2.7, -2.0), copper, 'y', 20, 8))
    o.append(named(tr, 'Transformer'))
    for i, x in enumerate(range(-40, 44, 16)):
        o.append(named(tower(x, -20, 30, stl), 'Tower%d' % i))
    for yy in (17, 19):
        for dx in (-3.2, 3.2):
            o.append(gcyl('Wire', 0.06, 96, (dx * 0, yy, -20 + dx * 0.0), copper, 6, axis='x'))
    o.append(named([gcyl('TeslaBase', 1.2, 6, (16, -1, -8), stl, 24, r2=0.6), gtorus('Torus', 1.6, 0.5, (16, 2.4, -8), copper, 'y', 40, 14),
                    gball('Orb', 0.6, (16, 3.0, -8), zap, 20)], 'SpinTesla'))
    o.append(named([gcyl('TeslaBase', 1.2, 6, (-16, -1, -8), stl, 24, r2=0.6), gtorus('Torus', 1.6, 0.5, (-16, 2.4, -8), copper, 'y', 40, 14),
                    gball('Orb', 0.6, (-16, 3.0, -8), zap, 20)], 'SpinTesla2'))
    o.append(gbox('Field', (0, -6, -30), (140, 0.4, 60), mat('Grass', '#2b4a2b', 0, 0.95)))

    def mk(cx, y, w, i):
        wood = textured('Wood', T, 'wood', rough=0.6)
        p = [gcyl('Drum', 0.55, w - 0.4, (cx, y - 0.7, 0), copper, 32, axis='x')]
        for s in (-1, 1):
            p.append(gcyl('Flange', 0.7, 0.2, (cx + s * (w / 2 - 0.1), y - 0.7, 0), wood, 32, axis='x'))
        p.append(gbox('Top', (cx, y - 0.05, 0), (w, 0.1, 0.5), copper))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 14. Au: Gold Vault
def gold_bar(c, m, s=1.0):
    o = gcyl('Bar', 0.42 * s, 0.35 * s, c, m, 4, r2=0.32 * s)
    o.rotation_euler = (0, 0, math.pi / 4); o.scale = (1.9, 0.9, 1); apply_all(o)
    for p in o.data.polygons: p.use_smooth = False
    return o


def st_vault(S, T):
    stl = textured('Steel', T, 'steel', metal=0.9, rough=0.3)
    gold = mat('Gold', '#ffc61a', 1.0, 0.2)
    laser = mat('Laser', '#ffc9c9', 0, 0.3, '#ff2020', 6)
    o = [ground(S, stl, 5, 0.8, 0.08, 2), gbox('Vault', (0, 6, -14), (80, 30, 1), stl, 0, 1, 4), gbox('VFloor', (0, -2, -8), (80, 0.4, 14), stl, 0, 1, 3)]
    door = [gcyl('Door', 6, 1.0, (0, 5, -13), stl, 48, axis='z'), gtorus('DoorRim', 6, 0.35, (0, 5, -12.5), mat('Chrome', '#f1f3f5', 1, 0.05), 'z', 64, 12),
            gcyl('Hub', 1.2, 0.8, (0, 5, -12.2), mat('Chrome'), 32, axis='z')]
    for k in range(4):
        sp = gbox('Spoke', (0, 5, -12.0), (5, 0.3, 0.3), mat('Chrome'))
        sp.rotation_euler = (0, k * math.pi / 4, 0); apply_all(sp)
        door.append(sp)
    o.append(named(door, 'SpinZDoor', (0, 5, -12.5)))
    for x in (-18, -10, 10, 18):
        stack = []
        for r in range(4):
            for c in range(4 - r):
                stack.append(gold_bar((x - 1.4 + c * 0.95 + r * 0.47, -1.6 + r * 0.36, -9), gold))
        o.append(named(stack, 'Stack%d' % x))
    for i, (x, y, z) in enumerate(scatter(30, (-26, 26), (-1.75, -1.75), (-11, -4))):
        o.append(gcyl('Coin', 0.35, 0.08, (x, y + R.uniform(0, 0.6), z), gold, 20))
    for k in range(4):
        l = gcyl('Laser', 0.03, 50, (0, 2 + k * 2.5, -7), laser, 6, axis='x')
        l.rotation_euler = (0, (k - 1.5) * 0.12, 0); apply_all(l)
        o.append(l)

    def mk(cx, y, w, i):
        p = []
        n = max(2, int(w / 0.9))
        for k in range(n):
            for zz in (-0.45, 0.45):
                p.append(gold_bar((cx - w / 2 + 0.45 + k * (w - 0.9) / (n - 1), y - 0.18, zz), gold))
        p.append(gbox('Tray', (cx, y - 0.45, 0), (w, 0.2, 2.0), stl, 0.04, 1))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- 15. Hg: Planet Mercury
def st_planet(S, T):
    crat = textured('Crater', T, 'crater', rough=0.9, nkey='crater_n', nstr=1.4)
    sun = mat('SunSurf', '#ffffff', 0, 0.8, '#ffb347', 2.5, tex=T['sun'])
    star = mat('Star', '#ffffff', 0, 0.2, '#ffffff', 4)
    o = [ground(S, crat, 5, 1.0, 0.25, 3), rock('Under', 1, (0, -2.5, 0), crat, (W(S) * 0.52, 2, 2.8), 0.5, 7, 2, 3)]
    o.append(gbox('Surface', (0, -9, -20), (160, 0.5, 80), crat, 0, 1, 8))
    for i, (x, y, z) in enumerate(scatter(12, (-50, 50), (-9, -9), (-50, -10))):
        o.append(rock('Hill%d' % i, R.uniform(3, 8), (x, -9, z), crat, (1.4, 0.5, 1), 1.0, 70 + i, 2, 4))
    o.append(gball('Sun', 22, (-55, 18, -90), sun, 64, uv=10))
    pts = scatter(160, (-120, 120), (-10, 70), (-100, -80))
    o.append(named([gball('S', R.uniform(0.1, 0.3), p, star, 6) for p in pts], 'Stars'))

    def mk(cx, y, w, i):
        return [gbox('Top', (cx, y - 0.25, 0), (w, 0.5, 2.4), crat, 0.15, 2, 2), rock('Chunk', 1, (cx, y - 0.9, 0), crat, (w * 0.45, 0.8, 1.1), 0.3, 90 + i)]
    return o + plats(S, mk)


# ---------------------------------------------------------------- 16. U: Reactor Core
def st_reactor(S, T):
    grate = textured('Grate', T, 'grate', metal=0.8, rough=0.45, nkey='grate_n', nstr=1.0)
    haz = textured('Hazard', T, 'hazard', rough=0.5)
    stl = textured('Steel', T, 'steel', metal=0.9, rough=0.3)
    glow = mat('CoreGlow', '#c5f6fa', 0, 0.2, '#22d3ee', 5)
    glowg = mat('GreenGlow', '#d3f9d8', 0, 0.2, '#40c057', 4)
    dark = mat('DarkMetal', '#1f2430', 0.7, 0.5)
    o = [ground(S, grate, 5, 0.8, 0.05, 2)]
    for s in (-1, 1):
        o.append(gbox('Edge', (s * (W(S) / 2 + 0.15), -0.42, 0), (0.5, 0.9, 5.2), haz, 0.05, 2, 1.5))
    o.append(gbox('FrontEdge', (0, -0.42, 2.65), (W(S) + 0.6, 0.9, 0.3), haz, 0.04, 2, 1.5))
    o.append(gbox('Under', (0, -1.6, -0.3), (W(S) - 4, 1.6, 4), dark, 0.2))
    for x in (-5, 0, 5):
        o.append(gcyl('Thruster', 0.9, 1.4, (x, -2.9, 0), stl, 24, r2=0.6))
        o.append(gcyl('Flame', 0.55, 0.3, (x, -3.7, 0), glow, 24))
    c = (0, -11, -6)
    o.append(gball('Core', 3.2, c, glow, 48))
    for i, (rx, ry) in enumerate([(0.3, 0.2), (1.2, -0.4), (-0.7, 1.0)]):
        R_ = 5.6 + i * 0.9
        r = torus('Ring', R_, 0.12, (0, 0, 0), glowg if i == 1 else glow, seg=96, mseg=10)
        e = ball('Electron', 0.4, (R_, 0, 0), mat('Electron', '#fff3bf', 0, 0.2, '#ffd43b', 5), 20)
        rr = join([r, e], 'SpinRing%d' % (i + 1))
        rr.rotation_euler = (rx, ry, 0)
        rr.location = G(*c)
        apply_all(rr)
        origin_at(rr, G(*c))
        o.append(rr)
    for k in range(8):
        x = -35 + k * 10
        o.append(named([gbox('Pillar', (x, 2, -22), (2.2, 40, 2.2), dark, 0.15), gbox('Strip', (x, 2, -20.85), (0.25, 36, 0.1), glow if k % 2 else glowg)], 'Pillar%d' % k))
    o.append(gbox('BackWall', (0, 2, -24), (90, 50, 0.5), grate, 0, 1, 3))

    def mk(cx, y, w, i):
        return [gbox('Pad', (cx, y - 0.175, 0), (w, 0.35, 2.2), stl, 0.1, 3, 2), gbox('Stripe', (cx, y - 0.17, 1.1), (w + 0.05, 0.12, 0.15), haz, 0, 1, 1),
                gcyl('Jet', 0.5, 0.25, (cx, y - 0.45, 0), glow, 24, r2=0.25)]
    return o + plats(S, mk)


# ---------------------------------------------------------------- bonus: Chem Lab
def st_lab(S, T):
    wood = textured('Wood', T, 'wood', rough=0.55, nkey='wood_n', nstr=0.6)
    epoxy = textured('Epoxy', T, 'epoxy', rough=0.25)
    steel = textured('Steel', T, 'steel', metal=0.9, rough=0.3)
    glass = mat('Glass', '#e7f5ff', 0.0, 0.05, alpha=0.35)
    o = [gbox('BenchTop', (0, -0.2, 0), (W(S) + 0.4, 0.4, 6.4), epoxy, 0.08, 4, 4), gbox('Cabinet', (0, -2.2, -0.1), (W(S) - 0.4, 3.6, 5.8), wood, 0.06, 3, 3)]
    for i in range(6):
        x = -8.1 + i * 3.24
        for y in (-1.2, -2.9):
            o.append(gbox('Drawer', (x, y, 2.82), (3.0, 1.45, 0.12), wood, 0.04, 2, 3))
            o.append(gcyl('Handle', 0.06, 1.0, (x, y + 0.4, 2.95), steel, 12, axis='x'))
    o += [gbox('BackCounter', (0, -1.2, -8), (34, 0.4, 3), epoxy, 0.05, 3, 4), gbox('BackCab', (0, -4.4, -8.1), (33.6, 6, 2.8), wood, 0.05, 3, 3)]
    liquids = ['#ff6b6b', '#51cf66', '#339af0', '#fcc419', '#cc5de8', '#22b8cf', '#ff922b']
    x, k = -15.5, 0
    while x < 15.5:
        lq = mat('Liquid%d' % (k % 7), liquids[k % 7], 0, 0.15, liquids[k % 7], 1.4)
        kind = k % 3
        if kind == 0:
            o += [gcyl('Flask', 0.75, 1.5, (x, -0.25, -7.6), glass, 32, r2=0.18), gcyl('Neck', 0.18, 0.7, (x, 0.85, -7.6), glass, 24), gcyl('Liq', 0.66, 0.7, (x, -0.6, -7.6), lq, 32, r2=0.4)]
        elif kind == 1:
            o += [gcyl('Beaker', 0.6, 1.6, (x, -0.2, -7.6), glass, 32), gcyl('Liq', 0.55, 0.9, (x, -0.5, -7.6), lq, 32)]
        else:
            o += [gball('RFlask', 0.7, (x, 0.0, -7.6), glass, 32), gcyl('Neck', 0.16, 0.9, (x, 1.0, -7.6), glass, 20), gball('Liq', 0.6, (x, -0.05, -7.6), lq, 32, (1, 0.7, 1)),
                  gtorus('Ring', 0.55, 0.04, (x, -0.45, -7.6), steel)]
        x += 2.3 + (k % 2) * 0.7
        k += 1
    o.append(gbox('Wall', (0, 6, -14), (80, 40, 0.5), textured('WallTile', T, 'wall', rough=0.4, nkey='wall_n', nstr=0.5), 0, 1, 4))
    o.append(gbox('Floor', (0, -14, 0), (80, 0.5, 40), textured('FloorTile', T, 'floor', rough=0.35), 0, 1, 5))

    def mk(cx, y, w, i):
        p = [gbox('Shelf', (cx, y - 0.08, 0), (w + 0.1, 0.16, 2.2), glass, 0.05, 2), gbox('ShelfRim', (cx, y - 0.1, 1.12), (w + 0.2, 0.22, 0.08), steel, 0.03, 2)]
        for xx in (cx - w / 2 + 0.2, cx + w / 2 - 0.2):
            p.append(gcyl('Rod', 0.05, 14, (xx, y + 7, -0.95), steel, 10))
        return p
    return o + plats(S, mk)


# ---------------------------------------------------------------- bonus: Periodic Peaks
def st_peaks(S, T):
    rk = textured('Rock', T, 'rock', rough=0.85, nkey='rock_n', nstr=1.2)
    moss = textured('Moss', T, 'moss', rough=0.9)
    o = []
    cone = gcyl('MesaRock', W(S) / 2 + 0.6, 8, (0, -4.2, 0), None, 32, r2=1.0)
    cone.rotation_euler = (math.pi, 0, 0); cone.scale = (1, 0.42, 1); apply_all(cone)
    md = cone.modifiers.new('sub', 'SUBSURF'); md.levels = 2; apply_all(cone)
    tex = bpy.data.textures.new('mesa', 'CLOUDS'); tex.noise_scale = 1.2
    md = cone.modifiers.new('d', 'DISPLACE'); md.texture = tex; md.strength = 0.45; apply_all(cone)
    smooth(cone); give(cone, rk); box_uv(cone, 3)
    o.append(cone)
    cats = ['#ff7b7b', '#ffb067', '#ffd95e', '#9fd8c8', '#b9e07a', '#7be08b', '#5fd3e6', '#b89bff']
    tiles = []
    for i in range(int(W(S))):
        for j in range(3):
            c = cats[(i * 3 + j * 5) % 8]
            tiles.append(gbox('T', (S['main']['x1'] + 0.5 + i, -0.2, -1.2 + j * 1.2), (0.98, 0.4, 1.18), mat('Tile%s' % c, c, 0.05, 0.35), 0.06, 2))
    o.append(join(tiles, 'MesaTiles'))
    o.append(gbox('MesaLip', (0, -0.62, 0), (W(S) + 0.4, 0.6, 3.9), rk, 0.15, 3, 3))
    for k in range(9):
        x, y, z = -30 + k * 7.5 + R.uniform(-2, 2), R.uniform(-8, 9), -R.uniform(10, 26)
        s = R.uniform(1.2, 3.2)
        o.append(named([rock('FarRock', s, (x, y, z), rk, (1, 1.2, 1), 0.3, 10 + k), gcyl('FarMoss', s * 0.9, 0.25, (x, y + s * 1.1, z), moss, 24)], 'BobFar%d' % k))
    cloud = mat('Cloud', '#ffffff', 0, 0.9, '#ffffff', 0.25)
    for k in range(8):
        cx, cy, cz = R.uniform(-34, 34), R.uniform(-10, 14), -R.uniform(16, 30)
        o.append(named([gball('cl', R.uniform(1.2, 2.2), (cx + R.uniform(-2.5, 2.5), cy, cz), cloud, 20) for _ in range(5)], 'Cloud%d' % k))

    def mk(cx, y, w, i):
        t = gbox('PeakTile', (cx, y - 0.25, 0), (w, 0.5, 2.0), None, 0.12, 4)
        t.data.materials.append(mat('PeakSide', '#ffffff', 0.05, 0.35))
        t.data.materials.append(mat('PeakFace%d' % i, '#ffffff', 0.0, 0.45))
        front_face_uv(t, 1)
        return [t, rock('PeakRock', 1.0, (cx, y - 1.0, 0), rk, (w * 0.42, 0.8, 0.9), 0.25, 40 + i)]
    return o + plats(S, mk)


BUILD = {k[3:]: v for k, v in dict(globals()).items() if k.startswith('st_')}
want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else list(STAGES.keys())
for sid in want:
    reset()
    T = reload_textures()
    objs = BUILD[sid](STAGES[sid], T)
    export(os.path.join(OUT, 'stage_%s.glb' % sid), objs)
print('ALL DONE')
