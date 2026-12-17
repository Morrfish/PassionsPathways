"""Sunclaw Squad: build the figure parts in Blender and write them to js/models.js.

Run:  blender -b --python sunclaw-squad/tools/build_models.py

Every hero, rat and moth shares these sculpted parts; the game colours them,
paints the faces on and adds hats, capes and gear in js/figs.js.
Coordinates below are the game's (three.js): +Y up, +Z is the front.
Blender is Z-up with the front at -Y, so we convert at the end.
"""
import bpy, bmesh, base64, struct, os, math
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'models.js')


def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for m in list(bpy.data.meshes):
        bpy.data.meshes.remove(m)


def b(x, y, z):
    """game coords -> blender coords"""
    return (x, -z, y)


def sphere(loc, r, seg=32, rings=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=1, location=b(*loc))
    o = bpy.context.object
    o.scale = (r[0], r[2], r[1]) if isinstance(r, tuple) else (r, r, r)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o


def box(loc, size, bevel=0.03, seg=3, taper_top=1.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.object
    me = o.data
    for v in me.vertices:
        x, y, z = v.co  # blender: z is up
        sx = taper_top if z > 0 else 1.0
        v.co = Vector((x * size[0] * sx, y * size[2], z * size[1]))
    o.location = b(*loc)
    bpy.ops.object.transform_apply(location=True)
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL')
        m.width = bevel
        m.segments = seg
        m.limit_method = 'NONE'
        bpy.ops.object.modifier_apply(modifier='bev')
    return o


def join(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    return bpy.context.object


def fuse(o, voxel=0.008, ratio=None, smooth=6):
    """melt joined blobs into one smooth sculpted surface"""
    m = o.modifiers.new('rm', 'REMESH')
    m.mode = 'VOXEL'
    m.voxel_size = voxel
    m.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier='rm')
    if smooth:
        s = o.modifiers.new('sm', 'LAPLACIANSMOOTH')
        s.iterations = smooth
        s.lambda_factor = 0.6
        bpy.ops.object.modifier_apply(modifier='sm')
    if ratio:
        d = o.modifiers.new('dec', 'DECIMATE')
        d.ratio = ratio
        bpy.ops.object.modifier_apply(modifier='dec')
    return o


def subsurf(o, lv=2):
    m = o.modifiers.new('ss', 'SUBSURF')
    m.levels = lv
    bpy.ops.object.modifier_apply(modifier='ss')
    return o


def export(o):
    """triangles + smooth normals, quantised: positions int16 over +-1, normals int8"""
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth()
    me = o.data
    me.calc_loop_triangles()
    pos, nor = [], []
    for v in me.vertices:
        x, y, z = v.co
        pos += [x, z, -y]
        nx, ny, nz = v.normal
        nor += [nx, nz, -ny]
    idx = []
    for t in me.loop_triangles:
        idx += list(t.vertices)
    q = lambda a, s, fmt: base64.b64encode(struct.pack('<%d%s' % (len(a), fmt), *[max(-s, min(s, round(c * s))) for c in a])).decode()
    big = len(me.vertices) > 65535
    return {
        'p': q(pos, 32767, 'h'),
        'n': q(nor, 127, 'b'),
        'i': base64.b64encode(struct.pack('<%d%s' % (len(idx), 'I' if big else 'H'), *idx)).decode(),
        'w': 1 if big else 0,
        'v': len(me.vertices), 't': len(idx) // 3,
    }


parts = {}

# ---------- cat head: round skull, chubby cheeks, a muzzle and a chin ----------
clear()
skull = sphere((0, 0.005, 0), (0.172, 0.152, 0.158), 48, 24)
for v in skull.data.vertices:  # flatten the crown a little, widen the jaw
    x, y, z = v.co  # blender coords
    if z > 0.08:
        v.co.z = 0.08 + (z - 0.08) * 0.8
    if z < -0.02:
        v.co.x *= 1.0 + min(0.08, (-0.02 - z) * 0.8)
cheeks = [sphere((sd * 0.072, -0.052, 0.098), (0.082, 0.066, 0.07)) for sd in (-1, 1)]
muz = [sphere((sd * 0.034, -0.052, 0.138), (0.048, 0.04, 0.036)) for sd in (-1, 1)]
chin = sphere((0, -0.086, 0.118), (0.045, 0.032, 0.035))
brow = sphere((0, 0.03, 0.1), (0.13, 0.06, 0.07))
head = fuse(join([skull, brow, chin] + cheeks + muz), voxel=0.006, ratio=0.22, smooth=4)
parts['head'] = export(head)

# ---------- ear: a curved, thick triangle, and its pink inside ----------
def ear(depth, scale, push):
    bm = bmesh.new()
    tri = [(-0.07, 0.0), (0.07, 0.0), (0.0, 0.15)]
    n = 6
    rows = []
    for j in range(n + 1):  # rows from base to tip, cupped towards the front
        t = j / n
        w = (1 - t) ** 0.85
        y = t * 0.15
        row = []
        for i in range(n + 1):
            s = i / n * 2 - 1
            x = s * 0.07 * w
            z = (1 - s * s) * 0.022 * w * push - t * t * 0.015
            row.append(bm.verts.new(b(x * scale, y * scale, z * scale + depth)))
        rows.append(row)
    for j in range(n):
        for i in range(n):
            bm.faces.new([rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]])
    me = bpy.data.meshes.new('ear')
    bm.to_mesh(me)
    o = bpy.data.objects.new('ear', me)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('sol', 'SOLIDIFY')
    sol.thickness = 0.022 * scale
    sol.offset = -1
    bpy.ops.object.modifier_apply(modifier='sol')
    subsurf(o, 1)
    return o

clear(); parts['ear'] = export(ear(0.0, 1.0, -1))
clear(); parts['earIn'] = export(ear(0.012, 0.66, -1.4))

# ---------- rat ear: a round cupped disc ----------
clear()
re = sphere((0, 0, 0), (0.09, 0.09, 0.024), 24, 12)
parts['ratEar'] = export(re)

# ---------- torso: tapered and soft-edged, with a chest ----------
clear()
t = box((0, 0, 0), (0.46, 0.5, 0.25), bevel=0.045, seg=4, taper_top=0.8)
parts['torso'] = export(t)

# ---------- hips ----------
clear()
parts['hip'] = export(box((0, 0, 0), (0.46, 0.12, 0.25), bevel=0.03, seg=3))

# ---------- leg (pivot at the hip) and a paw foot with toes ----------
clear()
leg = box((0, -0.2, 0), (0.2, 0.42, 0.235), bevel=0.05, seg=4)
parts['leg'] = export(leg)

clear()
pad = sphere((0, -0.455, 0.04), (0.112, 0.075, 0.165), 32, 16)
for v in pad.data.vertices:  # flat sole
    if v.co.z < -0.48:
        v.co.z = -0.48
toes = [sphere((dx, -0.462, 0.168), (0.036, 0.04, 0.04)) for dx in (-0.058, 0, 0.058)]
foot = fuse(join([pad] + toes), voxel=0.008, ratio=0.22, smooth=3)
parts['foot'] = export(foot)

# ---------- arm: rounded sleeve with a shoulder ball (pivot at the shoulder) ----------
clear()
up = box((0, -0.15, 0), (0.125, 0.33, 0.145), bevel=0.05, seg=4)
sh = sphere((0, -0.01, 0), (0.078, 0.07, 0.085))
arm = fuse(join([up, sh]), voxel=0.008, ratio=0.2, smooth=3)
parts['arm'] = export(arm)

# ---------- paw hand: a mitten with three knuckle bumps ----------
clear()
palm = sphere((0, -0.355, 0.035), (0.066, 0.068, 0.064))
kn = [sphere((dx, -0.402, 0.07), (0.026, 0.026, 0.028)) for dx in (-0.032, 0, 0.032)]
thumb = sphere((0.05, -0.34, 0.075), (0.024, 0.03, 0.024))
hand = fuse(join([palm, thumb] + kn), voxel=0.006, ratio=0.25, smooth=3)
parts['hand'] = export(hand)

with open(OUT, 'w') as f:
    f.write('/* Sunclaw Squad figure parts, sculpted in Blender by tools/build_models.py. Do not edit by hand. */\n')
    f.write('window.XB = window.XB || {};\nwindow.XB.MODELS = {\n')
    for k, v in parts.items():
        f.write("  %s: { v: %d, t: %d, w: %d, p: '%s', n: '%s', i: '%s' },\n" % (k, v['v'], v['t'], v['w'], v['p'], v['n'], v['i']))
    f.write('};\n')
for k, v in parts.items():
    print('PART', k, v['v'], 'verts', v['t'], 'tris')
print('WROTE', os.path.getsize(OUT), 'bytes')
