# Atomic Knockout: shared Blender helpers (materials, shapes, UVs, generated textures, glTF export).
# Used by build_models.py (fighter.glb) and build_stages.py (one .glb per stage).
#
# Blender coordinates: Z up, fighters face -Y. The glTF export turns that into the game's
# Y up with the front facing +Z (toward the camera). Game X = Blender X, game Y = Blender Z,
# game Z = -(Blender Y). Use G(x, y, z) to write a position in game coordinates.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'models'))
TEX = os.path.join(OUT, 'tex')
os.makedirs(TEX, exist_ok=True)
rng = np.random.default_rng(7)


def G(x, y, z=0.0):
    return (x, -z, y)


# ---------------------------------------------------------------- helpers
def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color='#ffffff', metal=0.0, rough=0.5, emit=None, strength=1.0, alpha=1.0, tex=None, normal=None, nstr=1.0):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*lin(emit), 1)
        b.inputs['Emission Strength'].default_value = strength
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        m.blend_method = 'BLEND'
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = tex
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if normal:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = normal
        normal.colorspace_settings.name = 'Non-Color'
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = nstr
        nt.links.new(t.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m


def act(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def apply_all(o):
    act(o)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for md in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=md.name)


def smooth(o, angle=None):
    for p in o.data.polygons:
        p.use_smooth = True
    if angle is not None:
        o.data.use_auto_smooth = True
        o.data.auto_smooth_angle = math.radians(angle)


def give(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)


def bevel(o, w, seg=4, angle=None):
    md = o.modifiers.new('bev', 'BEVEL')
    md.width = w
    md.segments = seg
    if angle:
        md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(angle)
    apply_all(o)


def subsurf(o, lv=2):
    md = o.modifiers.new('sub', 'SUBSURF')
    md.levels = lv
    md.render_levels = lv
    apply_all(o)


def box(name, size, loc=(0, 0, 0), m=None, bev=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    apply_all(o)
    if bev:
        bevel(o, bev, seg)
    smooth(o, 35)
    if m:
        give(o, m)
    return o


def cyl(name, r, depth, loc=(0, 0, 0), m=None, verts=24, rot=None, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc)
    o = bpy.context.active_object
    o.name = name
    if rot:
        o.rotation_euler = rot
    apply_all(o)
    smooth(o, 40)
    if m:
        give(o, m)
    return o


def ball(name, r, loc=(0, 0, 0), m=None, seg=32, scale=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    if scale:
        o.scale = scale
    apply_all(o)
    smooth(o)
    if m:
        give(o, m)
    return o


def torus(name, R, r, loc=(0, 0, 0), m=None, rot=None, seg=48, mseg=16):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=mseg, location=loc)
    o = bpy.context.active_object
    o.name = name
    if rot:
        o.rotation_euler = rot
    apply_all(o)
    smooth(o)
    if m:
        give(o, m)
    return o


def join(objs, name):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    return o


def origin_at(o, p):
    bpy.context.scene.cursor.location = p
    act(o)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.context.scene.cursor.location = (0, 0, 0)


def box_uv(o, scale=1.0):
    """Box-projects UVs in world units / scale, so textures tile evenly on any size of box."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    mw = o.matrix_world
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = mw @ l.vert.co
            if ax == 0:
                l[uv].uv = (p.y / scale, p.z / scale)
            elif ax == 1:
                l[uv].uv = (p.x / scale, p.z / scale)
            else:
                l[uv].uv = (p.x / scale, p.y / scale)
    bm.to_mesh(me)
    bm.free()


def front_face_uv(o, face_slot=1):
    """Faces pointing -Y (the front) get material slot face_slot and a 0..1 UV across the flat front."""
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    front = [f for f in bm.faces if f.normal.y < -0.98]
    xs = [v.co.x for f in front for v in f.verts]
    zs = [v.co.z for f in front for v in f.verts]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    for f in bm.faces:
        if f in front:
            f.material_index = face_slot
            for l in f.loops:
                l[uv].uv = ((l.vert.co.x - x0) / (x1 - x0), (l.vert.co.z - z0) / (z1 - z0))
        else:
            f.material_index = 0
            for l in f.loops:
                l[uv].uv = (0.5, 0.5)
    bm.to_mesh(me)
    bm.free()


def export(path, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_yup=True, export_image_format='AUTO')
    print('wrote', path, os.path.getsize(path) // 1024, 'KB')


# ---------------------------------------------------------------- textures (made with numpy)
def noise2(n, octaves=5, seed=0):
    r = np.random.default_rng(seed)
    out = np.zeros((n, n))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        cells = 4 * 2 ** o
        g = r.random((cells + 1, cells + 1))
        g[-1, :] = g[0, :]
        g[:, -1] = g[:, 0]
        t = np.linspace(0, cells, n, endpoint=False)
        i = t.astype(int)
        f = t - i
        f = f * f * (3 - 2 * f)
        a = g[i][:, i]
        b = g[i][:, i + 1]
        c = g[i + 1][:, i]
        d = g[i + 1][:, i + 1]
        fx = f[None, :]
        fy = f[:, None]
        out += amp * ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy)
        tot += amp
        amp *= 0.5
    return out / tot


def save_img(name, rgb, nonsrgb=False):
    n = rgb.shape[0]
    img = bpy.data.images.new(name, n, n, alpha=False)
    px = np.ones((n, n, 4), dtype=np.float32)
    px[:, :, :3] = np.clip(rgb, 0, 1)
    img.pixels.foreach_set(px.ravel())
    path = os.path.join(TEX, name + '.png')
    img.filepath_raw = path
    img.file_format = 'PNG'
    img.save()
    if nonsrgb:
        img.colorspace_settings.name = 'Non-Color'
    return img


def normal_from(h, strength=4.0):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = np.ones_like(h)
    l = np.sqrt(gx * gx + gy * gy + nz * nz)
    return np.dstack([(-gx / l) * 0.5 + 0.5, (-gy / l) * 0.5 + 0.5, (nz / l) * 0.5 + 0.5])


def colorize(h, c0, c1):
    a = np.array(lin(c0))
    b = np.array(lin(c1))
    return a[None, None, :] * (1 - h[:, :, None]) + b[None, None, :] * h[:, :, None]


def make_textures():
    N = 512
    T = {}
    # wood: stretched noise rings
    y, x = np.mgrid[0:N, 0:N] / N
    n = noise2(N, 5, 1)
    grain = (np.sin((y * 18 + n * 6) * math.pi * 2) * 0.5 + 0.5) ** 1.6
    h = 0.55 * grain + 0.45 * noise2(N, 6, 2)
    T['wood'] = save_img('wood', colorize(h, '#5a3216', '#b5773d'))
    T['wood_n'] = save_img('wood_n', normal_from(grain, 2.0), True)
    # rock
    h = noise2(N, 7, 3)
    h2 = np.abs(noise2(N, 4, 4) - 0.5) * 2
    rock = 0.6 * h + 0.4 * (1 - h2)
    T['rock'] = save_img('rock', colorize(rock, '#4a4256', '#a59cae'))
    T['rock_n'] = save_img('rock_n', normal_from(rock, 7.0), True)
    # grass/moss top
    h = noise2(N, 6, 5)
    T['moss'] = save_img('moss', colorize(h, '#2f7d32', '#8fd14f'))
    # metal grate: square holes
    gx = (x * 8) % 1
    gy = (y * 8) % 1
    hole = ((gx > 0.12) & (gx < 0.88) & (gy > 0.12) & (gy < 0.88)).astype(float)
    bars = 1 - hole
    scratch = noise2(N, 6, 6)
    plate = 0.35 + 0.5 * bars + 0.15 * scratch
    T['grate'] = save_img('grate', colorize(plate, '#20262e', '#9aa5b1'))
    T['grate_n'] = save_img('grate_n', normal_from(bars * 0.6 + scratch * 0.1, 6.0), True)
    # hazard stripes
    s = (((x + y) * 6) % 1) > 0.5
    T['hazard'] = save_img('hazard', np.where(s[:, :, None], np.array(lin('#ffcc00')), np.array(lin('#1a1a1a'))) * (0.85 + 0.15 * noise2(N, 5, 7))[:, :, None])
    # lab floor tiles
    t = (((np.floor(x * 8) + np.floor(y * 8)) % 2) == 0)
    edge = ((x * 8) % 1 < 0.03) | ((y * 8) % 1 < 0.03)
    floor = np.where(t[:, :, None], np.array(lin('#d9dee6')), np.array(lin('#33415c')))
    floor = np.where(edge[:, :, None], np.array(lin('#111827')), floor) * (0.9 + 0.1 * noise2(N, 5, 8))[:, :, None]
    T['floor'] = save_img('floor', floor)
    # wall tiles (subway)
    row = np.floor(y * 16)
    bx = (x * 8 + (row % 2) * 0.5) % 1
    by = (y * 16) % 1
    grout = (bx < 0.04) | (by < 0.08)
    wall = np.where(grout[:, :, None], np.array(lin('#56607a')), np.array(lin('#a9b8d6'))) * (0.92 + 0.08 * noise2(N, 4, 9))[:, :, None]
    T['wall'] = save_img('wall', wall)
    T['wall_n'] = save_img('wall_n', normal_from(1 - grout.astype(float), 3.0), True)
    # epoxy bench top: dark speckle
    sp = noise2(N, 7, 10)
    T['epoxy'] = save_img('epoxy', colorize(sp, '#0d0f14', '#2b3140'))
    # brushed steel
    b = noise2(N, 6, 11)
    streak = np.repeat(noise2(N, 3, 12)[:, :1], N, axis=1)
    T['steel'] = save_img('steel', colorize(0.6 * b * 0.3 + 0.7 * streak, '#7d8794', '#d6dde6'))
    # ---- textures for the element stages
    def cracks(seed, k=10):
        a = noise2(N, 5, seed)
        return np.clip(1 - np.abs(a - 0.5) * k, 0, 1)
    h = noise2(N, 6, 20)
    c = cracks(21, 14)
    T['ice'] = save_img('ice', colorize(0.55 * h + 0.45 * c, '#7ab8e8', '#f1f9ff'))
    T['ice_n'] = save_img('ice_n', normal_from(c, 3.0), True)
    c = cracks(22, 9)
    T['salt'] = save_img('salt', colorize(1 - 0.35 * c - 0.15 * noise2(N, 5, 23), '#d9c6d0', '#ffffff'))
    T['salt_n'] = save_img('salt_n', normal_from(1 - c, 3.0), True)
    w = noise2(N, 5, 24)
    caust = cracks(25, 7)
    T['water'] = save_img('water', colorize(0.6 * w + 0.4 * caust, '#1864ab', '#74c0fc'))
    c = cracks(26, 6)
    T['lava'] = save_img('lava', colorize(c ** 1.5, '#2b0a00', '#ffb347'))
    T['crust'] = save_img('crust', colorize(0.7 * noise2(N, 6, 27) + 0.3 * (1 - c), '#1a1412', '#5a4a44'))
    # circuit board: green with gold traces
    pcb = np.array(lin('#1b5e20'))[None, None, :] * (0.85 + 0.15 * noise2(N, 5, 28))[:, :, None]
    tr = np.zeros((N, N), bool)
    r2 = np.random.default_rng(29)
    for _ in range(60):
        x0, y0 = r2.integers(0, N, 2)
        L = r2.integers(40, 200)
        wdt = r2.integers(3, 7)
        if r2.random() < 0.5:
            tr[y0:y0 + wdt, x0:x0 + L] = True
        else:
            tr[y0:y0 + L, x0:x0 + wdt] = True
    for _ in range(40):
        x0, y0 = r2.integers(8, N - 8, 2)
        tr[y0 - 6:y0 + 6, x0 - 6:x0 + 6] = True
    pcb = np.where(tr[:, :, None], np.array(lin('#e0b84a')), pcb)
    T['pcb'] = save_img('pcb', pcb)
    T['pcb_n'] = save_img('pcb_n', normal_from(tr.astype(float), 2.0), True)
    # crater rock
    h = noise2(N, 7, 30)
    cr = np.zeros((N, N))
    yy, xx = np.mgrid[0:N, 0:N]
    for _ in range(26):
        cx, cy, rr = r2.integers(0, N), r2.integers(0, N), r2.integers(10, 60)
        d = np.sqrt(((xx - cx + N / 2) % N - N / 2) ** 2 + ((yy - cy + N / 2) % N - N / 2) ** 2) / rr
        cr += np.where(d < 1, -(1 - d ** 2) * 0.6, np.where(d < 1.25, (1.25 - d) * 1.2, 0))
    crater = np.clip(0.55 * h + 0.35 * cr + 0.35, 0, 1)
    T['crater'] = save_img('crater', colorize(crater, '#3d3a3a', '#b8b0a8'))
    T['crater_n'] = save_img('crater_n', normal_from(crater, 6.0), True)
    # bark and leaves
    bk = np.repeat(noise2(N, 4, 31)[:1, :], N, axis=0) * 0.6 + 0.4 * noise2(N, 6, 32)
    T['bark'] = save_img('bark', colorize(bk, '#3b2414', '#8a6240'))
    T['bark_n'] = save_img('bark_n', normal_from(bk, 6.0), True)
    T['leaf'] = save_img('leaf', colorize(noise2(N, 6, 33), '#1e6b23', '#69c34a'))
    # marble
    v = np.abs(np.sin((xx / N * 3 + noise2(N, 6, 34) * 4) * math.pi))
    T['marble'] = save_img('marble', colorize(1 - (1 - v) ** 8 * 0.6, '#9a958c', '#fbf8f2'))
    # brick
    row = np.floor(y * 12)
    bx = (x * 6 + (row % 2) * 0.5) % 1
    by = (y * 12) % 1
    mortar = (bx < 0.05) | (by < 0.1)
    brick = np.where(mortar[:, :, None], np.array(lin('#5c5452')), np.array(lin('#8f3b2b')) * (0.75 + 0.35 * noise2(N, 6, 35))[:, :, None])
    T['brick'] = save_img('brick', brick)
    T['brick_n'] = save_img('brick_n', normal_from(1 - mortar.astype(float), 3.0), True)
    # sun surface granules
    g = noise2(N, 7, 36)
    T['sun'] = save_img('sun', colorize(g ** 1.3, '#d9480f', '#fff3bf'))
    # concrete
    T['concrete'] = save_img('concrete', colorize(0.7 * noise2(N, 7, 37) + 0.3 * noise2(N, 3, 38), '#6c6f75', '#b4b8be'))
    # pool tiles
    pt = ((x * 16) % 1 < 0.06) | ((y * 16) % 1 < 0.06)
    T['pooltile'] = save_img('pooltile', np.where(pt[:, :, None], np.array(lin('#e7f5ff')), np.array(lin('#4dabf7')) * (0.85 + 0.15 * noise2(N, 4, 39))[:, :, None]))
    # porcelain
    T['porcelain'] = save_img('porcelain', colorize(noise2(N, 4, 40), '#e9ecef', '#ffffff'))
    # dirt / sand
    T['dirt'] = save_img('dirt', colorize(noise2(N, 7, 41), '#5c3d24', '#a07a52'))
    return T



TEXFILES = {}


def ensure_textures():
    """Makes the textures once (as PNG files), then reloads them after each scene reset."""
    global TEXFILES
    if not TEXFILES:
        T = make_textures()
        TEXFILES = {k: v.filepath_raw for k, v in T.items()}


def reload_textures():
    ensure_textures()
    out = {}
    for k, p in TEXFILES.items():
        img = bpy.data.images.load(p, check_existing=True)
        if k.endswith('_n'):
            img.colorspace_settings.name = 'Non-Color'
        out[k] = img
    return out


def textured(name, T, key, color='#ffffff', metal=0.0, rough=0.6, nkey=None, nstr=1.0):
    return mat(name, color, metal, rough, tex=T[key], normal=T[nkey] if nkey else None, nstr=nstr)


def load_stages():
    import json
    src = open(os.path.join(HERE, '..', 'js', 'stages.js')).read()
    return {s['id']: s for s in json.loads(src[src.rindex('PB.STAGES = ') + 12:].strip().rstrip(';'))}
