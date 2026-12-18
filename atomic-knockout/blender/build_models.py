# Atomic Knockout: builds the fighter model (shared body parts + one prop per element).
# Run from the repository root:
#   blender -b --factory-startup --python atomic-knockout/blender/build_models.py
# Writes atomic-knockout/models/fighter.glb. Stages are built by build_stages.py.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ak_lib import *

# ---------------------------------------------------------------- fighter
# Fighters are smooth humanoids sculpted from metaballs (blobs that melt together), so they look fluid.
# Four body builds are shared by the elements; the game paints each element's look (gas, metal, crystal...).
# Every part's origin is its joint: Torso = hips, Head = neck, Arm = shoulder, Leg = hip.
# The joint positions are written to models/rig.json for the game.
FAMILIES = {
    #        torso w, depth, waist, shoulder x, arm r, leg r, head r, hip x
    'slim':  dict(w=.26, d=.16, waist=.80, sh=.31, arm=.065, leg=.080, hr=.23, hx=.12),
    'avg':   dict(w=.31, d=.19, waist=.85, sh=.36, arm=.080, leg=.095, hr=.24, hx=.14),
    'round': dict(w=.37, d=.27, waist=1.15, sh=.38, arm=.078, leg=.090, hr=.26, hx=.15),
    'heavy': dict(w=.44, d=.27, waist=.95, sh=.47, arm=.120, leg=.125, hr=.24, hx=.17),
}
HIP_Y = 0.86      # hip height above the ground (game units)
NECK_Z = 0.60     # neck height above the hips
SH_Z = 0.52       # shoulder height above the hips
K = 1 / 0.575     # metaball radius -> visible radius


def meta(name, elems, res=0.028, faces=1800):
    """elems: (kind, center, visible radius, half-sizes or (axis, half-length) for capsules)"""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = res
    mb.threshold = 0.6
    o = bpy.data.objects.new(name, mb)
    bpy.context.collection.objects.link(o)
    for kind, co, r, extra in elems:
        e = mb.elements.new(type=kind)
        e.co = co
        e.radius = r * K
        if kind == 'ELLIPSOID':
            e.size_x, e.size_y, e.size_z = (extra[0] / r, extra[1] / r, extra[2] / r)
        elif kind == 'CAPSULE':
            axis, half = extra
            e.size_x = half
            if axis == 'z':
                e.rotation = (math.cos(math.pi / 4), 0, math.sin(math.pi / 4), 0)
            elif axis == 'y':
                e.rotation = (math.cos(math.pi / 4), 0, 0, math.sin(math.pi / 4))
    act(o)
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.active_object
    o.name = name
    n = len(o.data.polygons)
    if n > faces:
        md = o.modifiers.new('dec', 'DECIMATE')
        md.ratio = faces / n
        apply_all(o)
    smooth(o)
    box_uv(o, 0.6)
    return o


def build_family(fam, P, skin):
    w, d, sh, a, lg, hr, hx = P['w'], P['d'], P['sh'], P['arm'], P['leg'], P['hr'], P['hx']
    torso = meta('Torso_' + fam, [
        ('ELLIPSOID', (0, 0, 0.06), 0.14, (w * 0.82, d * 0.9, 0.14)),
        ('ELLIPSOID', (0, 0, 0.24), 0.15, (w * 0.74 * P['waist'], d * 0.86 * max(1, P['waist']), 0.15)),
        ('ELLIPSOID', (0, -0.01, 0.42), 0.16, (w, d, 0.16)),
        ('BALL', (sh * 0.78, 0, SH_Z - 0.02), a * 1.55, None),
        ('BALL', (-sh * 0.78, 0, SH_Z - 0.02), a * 1.55, None),
        ('CAPSULE', (0, 0, NECK_Z - 0.04), 0.075, ('z', 0.05)),
    ])
    head = meta('Head_' + fam, [
        ('ELLIPSOID', (0, -0.01, 0.23), hr, (hr * 0.95, hr * 0.92, hr * 1.06)),
        ('BALL', (0, -0.06, 0.11), hr * 0.55, None),
        ('CAPSULE', (0, 0, 0.0), 0.07, ('z', 0.04)),
    ], res=0.022)
    arm = meta('Arm_' + fam, [
        ('BALL', (0, 0, 0), a * 1.35, None),
        ('CAPSULE', (0, -0.01, -0.14), a, ('z', 0.13)),
        ('CAPSULE', (0, -0.03, -0.41), a * 0.86, ('z', 0.12)),
        ('ELLIPSOID', (0, -0.03, -0.6), a, (a * 1.15, a * 0.85, a * 1.45)),
    ], res=0.02, faces=1200)
    leg = meta('Leg_' + fam, [
        ('BALL', (0, 0, 0), lg * 1.25, None),
        ('CAPSULE', (0, 0, -0.2), lg, ('z', 0.19)),
        ('CAPSULE', (0, 0.0, -0.57), lg * 0.82, ('z', 0.18)),
        ('ELLIPSOID', (0, -0.07, -0.8), lg, (lg * 1.05, lg * 1.75, lg * 0.62)),
    ], res=0.02, faces=1200)
    for o in (torso, head, arm, leg):
        give(o, skin)
        o.location = (0, 0, 0)
    # where the feet actually touch the ground
    foot = min((leg.matrix_world @ v.co).z for v in leg.data.vertices)
    return [torso, head, arm, leg], {'hipY': HIP_Y, 'neck': NECK_Z, 'shZ': SH_Z, 'sh': sh, 'hx': hx, 'hr': hr,
                                     'foot': round(foot, 3), 'headTop': round(0.23 + hr * 1.06, 3), 'w': w, 'd': d}


def build_extras():
    """Element details stuck on the torso (origin = hips, front = -Y). Named Extra_<symbol>."""
    E = []
    F = FAMILIES

    def done(parts, name):
        o = join(parts, name)
        origin_at(o, (0, 0, 0))
        o.location = (0, 0, 0)
        E.append(o)

    # C: a diamond core in the chest
    P = F['avg']
    dia = mat('DiamondCore', '#e3fafc', 0.0, 0.02, '#66d9e8', 1.2, alpha=0.85)
    top = cyl('c_t', 0.11, 0.05, (0, -P['d'] - 0.03, 0.47), dia, 8, r2=0.07)
    bot = cyl('c_b', 0.11, 0.14, (0, -P['d'] - 0.03, 0.375), dia, 8, r2=0.0, rot=(math.pi, 0, 0))
    for o in (top, bot):
        o.rotation_euler = (math.pi / 2 * 0, 0, 0)
        for p in o.data.polygons: p.use_smooth = False
    done([top, bot], 'Extra_C')

    # Fe: riveted shoulder armor and a chest plate
    P = F['heavy']
    iron = mat('IronPlate', '#5c5f66', 0.9, 0.45)
    riv = mat('Rivet', '#adb5bd', 1.0, 0.3)
    parts = []
    for s in (-1, 1):
        pa = ball('fe_pa', 0.19, (s * P['sh'] * 0.8, 0, SH_Z + 0.02), iron, 24, scale=(1.1, 1, 0.8))
        parts.append(pa)
        for k in range(4):
            a_ = k / 4 * math.pi - math.pi / 2
            parts.append(ball('fe_r', 0.022, (s * P['sh'] * 0.8 + math.sin(a_) * 0.18 * s, -math.cos(a_) * 0.17, SH_Z + 0.1), riv, 8))
    plate = box('fe_plate', (P['w'] * 1.3, 0.05, 0.26), (0, -P['d'] - 0.01, 0.42), iron, bev=0.02, seg=2)
    parts.append(plate)
    for x in (-0.2, 0.2):
        for z in (0.33, 0.51):
            parts.append(ball('fe_r', 0.022, (x, -P['d'] - 0.04, z), riv, 8))
    done(parts, 'Extra_Fe')

    # U: glowing crystal shards growing from the shoulders and back
    P = F['heavy']
    ug = mat('UShard', '#b2f2bb', 0.2, 0.2, '#2ee86b', 3)
    parts = []
    for (x, y, z, rx, ry, h) in [(0.32, 0.1, 0.6, -0.3, 0.5, 0.3), (0.42, 0.05, 0.55, 0, 0.9, 0.22), (-0.32, 0.1, 0.6, -0.3, -0.5, 0.28),
                                 (-0.42, 0.05, 0.55, 0, -0.9, 0.2), (0.0, 0.22, 0.5, -0.9, 0, 0.32), (0.12, 0.2, 0.38, -1.0, 0.3, 0.22)]:
        c = cyl('u_s', 0.05, h, (0, 0, h / 2), ug, 6)
        t = cyl('u_t', 0.05, 0.07, (0, 0, h + 0.035), ug, 6, r2=0)
        j = join([c, t], 'uj')
        origin_at(j, (0, 0, 0))
        j.rotation_euler = (rx, ry, 0)
        j.location = (x, y, z)
        apply_all(j)
        act(j); bpy.ops.object.transform_apply(location=True)
        for p in j.data.polygons: p.use_smooth = False
        parts.append(j)
    done(parts, 'Extra_U')

    # Na: salt crystal cubes on the shoulders
    P = F['avg']
    salt = mat('SaltCrystal', '#ffffff', 0, 0.2, '#fff4e6', 0.2, alpha=0.9)
    parts = []
    for s in (-1, 1):
        for (dx, dz, sz, r) in [(0, 0.1, 0.12, 0.4), (0.07, 0.03, 0.09, -0.3), (-0.05, 0.05, 0.08, 0.8)]:
            c = box('na_c', (sz, sz, sz), (s * (P['sh'] * 0.8 + dx), 0, SH_Z + dz), salt, bev=0.01, seg=1)
            c.rotation_euler = (r, r * 0.6, r * 0.8); apply_all(c)
            act(c); bpy.ops.object.transform_apply(location=True)
            for p in c.data.polygons: p.use_smooth = False
            parts.append(c)
    done(parts, 'Extra_Na')

    # Cu: coiled copper wire belt and a glowing power core
    P = F['avg']
    cop = mat('CopperWire', '#e8894a', 1.0, 0.25)
    zap = mat('ZapCore', '#e7f5ff', 0, 0.2, '#4dabf7', 4)
    parts = [torus('cu_b%d' % k, P['w'] * 0.78 + 0.01, 0.018, (0, 0, 0.17 + k * 0.045), cop, seg=40, mseg=8) for k in range(3)]
    for p in parts:
        p.scale = (1, P['d'] / P['w'] * 1.05, 1); apply_all(p)
    parts.append(ball('cu_core', 0.06, (0, -P['d'] - 0.01, 0.43), zap, 16))
    parts.append(torus('cu_ring', 0.075, 0.015, (0, -P['d'] - 0.01, 0.43), cop, rot=(math.pi / 2, 0, 0), seg=24, mseg=6))
    done(parts, 'Extra_Cu')

    # Ca: bony ribs on the chest
    P = F['avg']
    bone = mat('Rib', '#fff4d6', 0, 0.5)
    parts = []
    for k in range(3):
        t = torus('ca_r', P['w'] * 0.62 - k * 0.02, 0.022, (0, 0, 0), bone, rot=(math.pi / 2, 0, 0), seg=32, mseg=8)
        bm = bmesh.new(); bm.from_mesh(t.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > -0.02], context='VERTS')
        bm.to_mesh(t.data); bm.free()
        t.location = (0, -P['d'] - 0.005, 0.52 - k * 0.07)
        act(t); bpy.ops.object.transform_apply(location=True)
        parts.append(t)
    parts.append(cyl('ca_st', 0.025, 0.2, (0, -P['d'] - 0.01, 0.43), bone, 8))
    done(parts, 'Extra_Ca')

    # Li: a battery backpack with a glowing charge bar
    P = F['slim']
    parts = [cyl('li_b', 0.09, 0.34, (0, P['d'] + 0.08, 0.4), mat('BatGreen', '#37b24d', 0.3, 0.35), 24),
             cyl('li_t', 0.06, 0.04, (0, P['d'] + 0.08, 0.59), mat('BatSteel', '#dee2e6', 0.9, 0.25), 16),
             box('li_g', (0.05, 0.02, 0.22), (0, P['d'] + 0.17, 0.4), mat('Charge', '#ffffff', 0, 0.3, '#ff6b9e', 3))]
    done(parts, 'Extra_Li')

    # Au: a gold medallion with a ruby
    P = F['heavy']
    gold = mat('Medal', '#ffd43b', 1.0, 0.15)
    parts = [cyl('au_m', 0.09, 0.03, (0, -P['d'] - 0.02, 0.44), gold, 24, rot=(math.pi / 2, 0, 0)),
             ball('au_r', 0.04, (0, -P['d'] - 0.045, 0.44), mat('Ruby', '#ff6b6b', 0.1, 0.05, '#e03131', 0.6), 12),
             torus('au_c', 0.24, 0.012, (0, -0.05, 0.52), gold, rot=(0.6, 0, 0), seg=40, mseg=6)]
    done(parts, 'Extra_Au')
    return E


def build_skins():
    """Patterned skins the game wraps around some elements (models/skin/*.png)."""
    N = 256
    skin = os.path.join(OUT, 'skin')
    os.makedirs(skin, exist_ok=True)

    def save(name, rgb):
        img = bpy.data.images.new(name, N, N, alpha=False)
        px = np.ones((N, N, 4), dtype=np.float32)
        px[:, :, :3] = np.clip(rgb, 0, 1)
        img.pixels.foreach_set(px.ravel())
        img.filepath_raw = os.path.join(skin, name + '.png')
        img.file_format = 'PNG'
        img.save()

    def cracks(seed, k):
        a = noise2(N, 5, seed)
        return np.clip(1 - np.abs(a - 0.5) * k, 0, 1)
    # rust patches on iron
    r = noise2(N, 6, 101)
    m = np.clip((r - 0.6) * 6, 0, 1)
    save('rust', colorize(noise2(N, 6, 102) * 0.4 + 0.5, '#6a6e78', '#b0b5bf') * (1 - m[:, :, None]) + colorize(noise2(N, 7, 103), '#6b2a0e', '#c25b22') * m[:, :, None])
    # green patina on copper
    r = noise2(N, 6, 104)
    m = np.clip((r - 0.62) * 5, 0, 1)
    save('patina', colorize(noise2(N, 5, 105) * 0.3 + 0.7, '#b8602b', '#f0a066') * (1 - m[:, :, None]) + colorize(noise2(N, 6, 106), '#3a9e8a', '#8ce0c8') * m[:, :, None])
    # uranium: dark rock with bright cracks (also used as the glow map)
    c = cracks(107, 12) ** 2
    save('urock', colorize(noise2(N, 7, 108) * 0.5, '#1a2a1e', '#4b5e4f') * (1 - c[:, :, None]) + np.array(lin('#7dff9e'))[None, None, :] * c[:, :, None])
    save('uglow', np.dstack([c * 0.4, c, c * 0.5]))
    # the same cracks in plain grey and white, so other radioactive elements can glow in their own color
    save('hotrock', colorize(noise2(N, 7, 111) * 0.5, '#5a5e63', '#9aa0a6') * (1 - c[:, :, None]) + c[:, :, None])
    save('hotglow', np.dstack([c, c, c]))
    # pale crystal facets for metalloids
    f = np.floor(noise2(N, 4, 112) * 7) / 7
    save('crystal', colorize(f * 0.7 + noise2(N, 8, 113) * 0.3, '#b9bec6', '#ffffff'))
    # chalk / bone
    save('chalk', colorize(noise2(N, 7, 109) * 0.5 + 0.5, '#d8ccb4', '#fffaf0'))
    # graphite: dark, flaky
    g = noise2(N, 7, 110)
    save('graphite', colorize(g, '#1c1e22', '#575c66'))
    # swirl for gases (alpha-like brightness)
    y, x = np.mgrid[0:N, 0:N] / N
    sw = np.sin((x * 3 + noise2(N, 4, 111) * 2.5) * math.pi * 2) * 0.5 + 0.5
    save('swirl', np.dstack([sw, sw, sw]) * 0.6 + 0.4)
    # salt-silver metal for sodium/lithium
    save('softmetal', colorize(noise2(N, 6, 112) * 0.5 + 0.5, '#a9adb5', '#eef0f3'))


def build_fighter(T):
    reset()
    import json
    skin = mat('Skin', '#cccccc', 0.1, 0.45)
    objs = []
    rig = {}
    for fam, P in FAMILIES.items():
        parts, info = build_family(fam, P, skin)
        objs += parts
        rig[fam] = info

    # Eye: white, pupil, shine. Origin = eye center, looks toward -Y.
    e1 = ball('e_w', 0.075, (0, 0, 0), mat('EyeWhite', '#ffffff', 0, 0.25), 28, scale=(1, 0.6, 1.2))
    e2 = ball('e_p', 0.045, (0, -0.035, -0.005), mat('Pupil', '#111111', 0, 0.15), 20, scale=(1, 0.5, 1.2))
    e3 = ball('e_s', 0.015, (0.018, -0.06, 0.022), mat('Shine', '#ffffff', 0, 0.1, '#ffffff', 2), 10)
    eye = join([e1, e2, e3], 'Eye')
    eye.location = (0, 0, 0)
    objs.append(eye)
    objs += build_extras()
    objs += build_props()
    build_skins()
    with open(os.path.join(OUT, 'rig.json'), 'w') as f:
        json.dump(rig, f, indent=1)
    export(os.path.join(OUT, 'fighter.glb'), objs)


def build_props():
    """One signature prop per element. Origin = top-center of the head; props sit at Z >= 0."""
    P = []

    def done(parts, name, loc=(0, 0, 0)):
        o = join(parts, name)
        origin_at(o, (0, 0, 0))
        o.location = (0, 0, 0)
        P.append(o)

    # H: a tiny sun (stars run on hydrogen)
    sun = mat('SunGlow', '#ffd43b', 0, 0.4, '#ffb000', 3)
    parts = [ball('h_c', 0.16, (0, 0, 0.3), sun, 24)]
    for i in range(10):
        a = i / 10 * math.tau
        c = cyl('h_r', 0.045, 0.13, (math.cos(a) * 0.24, 0, 0.3 + math.sin(a) * 0.24), sun, 12, rot=(0, -a + math.pi / 2, 0), r2=0.0)
        parts.append(c)
    done(parts, 'Acc_H')

    # He: party balloon on a string
    bal = mat('Balloon', '#e599f7', 0, 0.15)
    parts = [ball('he_b', 0.27, (0.15, 0, 0.95), bal, 32, scale=(1, 1, 1.2)),
             cyl('he_k', 0.05, 0.07, (0.15, 0, 0.6), bal, 12, r2=0.0, rot=(math.pi, 0, 0)),
             cyl('he_s', 0.008, 0.58, (0.075, 0, 0.3), mat('String', '#ffffff', 0, 0.6), 6, rot=(0, -0.25, 0))]
    done(parts, 'Acc_He')

    # Li: a battery
    parts = [cyl('li_b', 0.13, 0.34, (0, 0, 0.2), mat('BatGreen', '#37b24d', 0.3, 0.35), 32),
             cyl('li_t', 0.13, 0.06, (0, 0, 0.4), mat('BatSteel', '#dee2e6', 0.9, 0.25), 32),
             cyl('li_n', 0.05, 0.05, (0, 0, 0.455), mat('BatSteel'), 16),
             box('li_p1', (0.1, 0.02, 0.025), (0, -0.13, 0.25), mat('White', '#ffffff', 0, 0.5)),
             box('li_p2', (0.025, 0.02, 0.1), (0, -0.13, 0.25), mat('White'))]
    for o in parts: bpy.data.objects.remove(o)

    # C: a diamond
    dia = mat('Diamond', '#c5f6fa', 0.1, 0.03, '#66d9e8', 0.4, alpha=0.8)
    top = cyl('c_t', 0.22, 0.1, (0, 0, 0.5), dia, 8, r2=0.14)
    bot = cyl('c_b', 0.22, 0.3, (0, 0, 0.3), dia, 8, r2=0.0, rot=(math.pi, 0, 0))
    for o in (top, bot):
        for p in o.data.polygons:
            p.use_smooth = False
    for o in (top, bot): bpy.data.objects.remove(o)

    # N: snowflake (liquid nitrogen is super cold)
    ice = mat('Ice', '#d0ebff', 0.1, 0.1, '#74c0fc', 1.2)
    parts = []
    for i in range(3):
        a = i * math.pi / 3
        parts.append(box('n_a', (0.05, 0.04, 0.56), (0, 0, 0.38), ice))
        parts[-1].rotation_euler = (0, a, 0)
        apply_all(parts[-1])
        for s in (1, -1):
            for k in (0.17,):
                cx, cz = math.sin(a) * k * s, math.cos(a) * k * s
                for t in (1, -1):
                    br = box('n_br', (0.035, 0.03, 0.12), (cx, 0, 0.38 + cz), ice)
                    br.rotation_euler = (0, a + t * 0.7 + (math.pi if s < 0 else 0), 0)
                    apply_all(br)
                    parts.append(br)
    parts.append(ball('n_c', 0.06, (0, 0, 0.38), ice, 16))
    done(parts, 'Acc_N')

    # O: an O2 molecule
    red = mat('ORed', '#ff4d4d', 0, 0.2)
    parts = [ball('o_1', 0.14, (-0.13, 0, 0.3), red, 28), ball('o_2', 0.14, (0.13, 0, 0.3), red, 28),
             cyl('o_b1', 0.025, 0.2, (0, 0, 0.33), mat('Bond', '#f1f3f5', 0, 0.3), 10, rot=(0, math.pi / 2, 0)),
             cyl('o_b2', 0.025, 0.2, (0, 0, 0.27), mat('Bond'), 10, rot=(0, math.pi / 2, 0))]
    done(parts, 'Acc_O')

    # F: a flame (the most reactive element)
    fl = mat('Flame', '#e9fac8', 0, 0.4, '#c0eb75', 3)
    fl2 = mat('Flame2', '#fff3bf', 0, 0.4, '#ffe066', 4)
    parts = [ball('f_b', 0.18, (0, 0, 0.28), fl, 24),
             cyl('f_t', 0.17, 0.42, (0, 0, 0.55), fl, 24, r2=0.0),
             ball('f_i', 0.1, (0, -0.06, 0.26), fl2, 16),
             cyl('f_it', 0.095, 0.22, (0, -0.06, 0.42), fl2, 16, r2=0.0)]
    done(parts, 'Acc_F')

    # Ne: glowing neon halo
    neo = mat('NeonTube', '#ffc9c9', 0, 0.2, '#ff3b2f', 6)
    parts = [torus('ne_h', 0.34, 0.045, (0, 0, 0.28), neo, seg=64, mseg=12)]
    for i in range(2):
        parts.append(cyl('ne_post', 0.02, 0.26, ((i * 2 - 1) * 0.34, 0, 0.13), mat('Wire', '#495057', 0.8, 0.4), 8))
    done(parts, 'Acc_Ne')

    # Na: salt crystals (sodium chloride makes cubes)
    salt = mat('Salt', '#f8f9fa', 0, 0.25, '#ffffff', 0.15, alpha=0.92)
    parts = []
    for (x, z, s, r) in [(-0.12, 0.13, 0.2, 0.3), (0.1, 0.11, 0.17, -0.4), (0, 0.3, 0.16, 0.8)]:
        c = box('na_c', (s, s, s), (x, 0, z), salt, bev=0.015, seg=2)
        c.rotation_euler = (r, r * 0.5, r * 0.7)
        apply_all(c)
        parts.append(c)
    for o in parts: bpy.data.objects.remove(o)

    # Cl: pool goggles pushed up on the forehead (head top is Z=0, head radius about 0.26)
    strap = mat('Strap', '#1c7ed6', 0, 0.5)
    lens = mat('Lens', '#99e9f2', 0.2, 0.05, '#3bc9db', 0.6, alpha=0.75)
    parts = []
    for s in (-1, 1):
        parts.append(torus('cl_r', 0.065, 0.02, (s * 0.09, -0.235, -0.1), strap, rot=(math.pi / 2 - 0.35, 0, 0), seg=24, mseg=8))
        parts.append(cyl('cl_l', 0.06, 0.025, (s * 0.09, -0.235, -0.1), lens, 20, rot=(math.pi / 2 - 0.35, 0, 0)))
    band = torus('cl_band', 0.262, 0.018, (0, 0, -0.12), strap, seg=48, mseg=8)
    band.rotation_euler = (-0.35, 0, 0); band.scale = (1, 0.97, 1); apply_all(band)
    parts.append(band)
    done(parts, 'Acc_Cl')

    # Ca: a bone
    bone = mat('Bone', '#fff4d6', 0, 0.45)
    parts = [cyl('ca_s', 0.06, 0.5, (0, 0, 0.12), bone, 16, rot=(0, math.pi / 2, 0))]
    for x in (-0.26, 0.26):
        for z in (0.07, 0.17):
            parts.append(ball('ca_k', 0.08, (x, 0, z), bone, 20))
    done(parts, 'Acc_Ca')

    # Fe: horseshoe magnet
    mred = mat('MagRed', '#e03131', 0.3, 0.3)
    stl = mat('MagSteel', '#dee2e6', 0.9, 0.2)
    arc = torus('fe_a', 0.18, 0.07, (0, 0, 0.32), mred, rot=(math.pi / 2, 0, 0), seg=40, mseg=14)
    bm = bmesh.new()
    bm.from_mesh(arc.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.001], context='VERTS')
    bm.to_mesh(arc.data)
    bm.free()
    parts = [arc]
    for s in (-1, 1):
        parts.append(cyl('fe_leg', 0.07, 0.16, (s * 0.18, 0, 0.24), mred, 16))
        parts.append(cyl('fe_tip', 0.07, 0.1, (s * 0.18, 0, 0.11), stl, 16))
    done(parts, 'Acc_Fe')

    # Cu: lightning bolt
    pts = [(-0.05, 0.62), (0.16, 0.62), (0.05, 0.4), (0.17, 0.4), (-0.1, 0.05), (0.0, 0.32), (-0.13, 0.32)]
    me = bpy.data.meshes.new('bolt')
    bm = bmesh.new()
    vs = [bm.verts.new((x, 0, z)) for x, z in pts]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += 0.09
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, -0.045, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('cu_b', me)
    bpy.context.collection.objects.link(o)
    give(o, mat('Bolt', '#ffe8cc', 0.6, 0.25, '#74c0fc', 2.5))
    bevel(o, 0.015, 2)
    done([o], 'Acc_Cu')

    # Au: crown
    gold = mat('CrownGold', '#ffc61a', 1.0, 0.18)
    gem = mat('Gem', '#ff6b6b', 0.1, 0.05, '#e03131', 0.6)
    ring = cyl('au_r', 0.34, 0.16, (0, 0, 0.08), gold, 40)
    hole = cyl('au_h', 0.3, 0.4, (0, 0, 0.08), None, 40)
    md = ring.modifiers.new('cut', 'BOOLEAN')
    md.object = hole
    md.operation = 'DIFFERENCE'
    apply_all(ring)
    bpy.data.objects.remove(hole)
    parts = [ring]
    for i in range(5):
        a = i / 5 * math.tau + math.pi / 2
        x, y = math.cos(a) * 0.32, math.sin(a) * 0.32
        parts.append(cyl('au_s', 0.07, 0.18, (x, y, 0.25), gold, 4, r2=0.0, rot=(0, 0, a)))
        parts.append(ball('au_g', 0.035, (x, y, 0.35), gem, 12))
    parts.append(ball('au_f', 0.05, (0, -0.335, 0.08), gem, 16))
    done(parts, 'Acc_Au')

    # Hg: liquid-metal droplet
    chrome = mat('Chrome', '#f1f3f5', 1.0, 0.04)
    parts = [ball('hg_d', 0.17, (0, 0, 0.22), chrome, 32), cyl('hg_t', 0.155, 0.3, (0, 0, 0.47), chrome, 32, r2=0.0)]
    hg = join(parts, 'hg_j')
    subsurf(hg, 1)
    smooth(hg)
    done([hg], 'Acc_Hg')

    # U: glowing crystal rods
    ug = mat('UGlow', '#b2f2bb', 0.2, 0.2, '#2ee86b', 2.5)
    parts = []
    for (x, a, h) in [(-0.13, 0.35, 0.36), (0.02, 0.0, 0.48), (0.15, -0.4, 0.32)]:
        c = cyl('u_r', 0.07, h, (x, 0, h / 2), ug, 6)
        tip = cyl('u_t', 0.07, 0.09, (x, 0, h + 0.045), ug, 6, r2=0.0)
        j = join([c, tip], 'u_j')
        origin_at(j, (x, 0, 0))
        j.rotation_euler = (0, a, 0)
        apply_all(j)
        for p in j.data.polygons:
            p.use_smooth = False
        parts.append(j)
    done(parts, 'Acc_U')
    return P



if '--skins-only' in sys.argv:
    build_skins()
else:
    build_fighter(None)
print("ALL DONE")
