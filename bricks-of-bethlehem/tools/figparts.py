# Bethlehem Bricks: build the brick-figure parts in Blender and export them as compact JSON for three.js.
# Run from bricks-of-bethlehem/: blender -b --factory-startup --python tools/figparts.py -- js/figmodels.js
# Units and placement match figs.js (three.js units, y up, figure faces +z). Blender is z-up, so we model in
# Blender coordinates (x, y=-z3, z=y3) and convert at export.
import bpy, bmesh, math, json, sys
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1]
PARTS = {}

def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)

def T(x, y, z):  # three.js coords -> blender coords
    return Vector((x, -z, y))

def finish(obj, bevel=0.0, seg=3, subsurf=0, smooth_angle=50, solid=0.0, solid_off=-1.0, tris=0):
    bpy.context.view_layer.objects.active = obj; obj.select_set(True)
    if solid:
        m = obj.modifiers.new('sol', 'SOLIDIFY'); m.thickness = solid; m.offset = solid_off; m.use_even_offset = True
    if bevel:
        m = obj.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
    if subsurf:
        m = obj.modifiers.new('sub', 'SUBSURF'); m.levels = subsurf; m.render_levels = subsurf
    for mod in list(obj.modifiers): bpy.ops.object.modifier_apply(modifier=mod.name)
    if tris:
        n = sum(len(p.vertices) - 2 for p in obj.data.polygons)
        if n > tris:
            m = obj.modifiers.new('dec', 'DECIMATE'); m.ratio = tris / n
            bpy.ops.object.modifier_apply(modifier='dec')
    bpy.ops.object.shade_smooth()
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth_angle))
    except Exception:
        obj.data.use_auto_smooth = True; obj.data.auto_smooth_angle = math.radians(smooth_angle)
    obj.select_set(False)
    return obj

def export(name, obj, uvfn=None, matfn=None):
    """uvfn(p3, n3) -> (u, v) in three.js space; matfn(p3, n3) -> material index."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = obj.evaluated_get(dg).to_mesh()
    me.calc_loop_triangles()
    try: me.calc_normals_split()
    except Exception: pass
    mw = obj.matrix_world
    verts, index, groups = {}, [], {}
    P, N, U = [], [], []
    tris_by_mat = {}
    for tri in me.loop_triangles:
        corners = []
        fn = (mw.to_3x3() @ tri.normal).normalized()
        fc = mw @ Vector(tri.center)
        fc3 = (fc.x, fc.z, -fc.y); fn3 = (fn.x, fn.z, -fn.y)
        mat = matfn(fc3, fn3) if matfn else 0
        for li in tri.loops:
            lp = me.loops[li]
            co = mw @ me.vertices[lp.vertex_index].co
            no = (mw.to_3x3() @ Vector(lp.normal)).normalized()
            p3 = (co.x, co.z, -co.y); n3 = (no.x, no.z, -no.y)
            uv = uvfn(p3, n3, fc3, fn3) if uvfn else (0.0, 0.0)
            key = (round(p3[0], 4), round(p3[1], 4), round(p3[2], 4), round(n3[0], 2), round(n3[1], 2), round(n3[2], 2), round(uv[0], 3), round(uv[1], 3))
            if key not in verts:
                verts[key] = len(P); P.append(key[0:3]); N.append(key[3:6]); U.append(key[6:8])
            corners.append(verts[key])
        tris_by_mat.setdefault(mat, []).append(corners)
    g = []
    for mat in sorted(tris_by_mat):
        start = len(index)
        for c in tris_by_mat[mat]: index.extend(c)
        g.append([start, len(index) - start, mat])
    flat = lambda arr, k: [round(v, k) for t in arr for v in t]
    PARTS[name] = {'p': flat(P, 4), 'n': flat(N, 2), 'uv': flat(U, 3), 'i': index, 'g': g}
    obj.evaluated_get(dg).to_mesh_clear()
    print(name, 'verts', len(P), 'tris', len(index) // 3)

def cyl_uv(p, n, fc, fn, y0, y1):
    # same mapping as three.js CylinderGeometry: theta measured from +z toward +x, u = theta / 2pi, v bottom..top
    th = math.atan2(p[0], p[2])
    if th < 0: th += 2 * math.pi
    # keep the seam (at theta 0, the back after the head is turned) consistent per triangle
    fth = math.atan2(fc[0], fc[2])
    if fth < 0: fth += 2 * math.pi
    if fth > 1.5 * math.pi and th < 0.5 * math.pi: th += 2 * math.pi
    if fth < 0.5 * math.pi and th > 1.5 * math.pi: th -= 2 * math.pi
    return (th / (2 * math.pi), (p[1] - y0) / (y1 - y0))

# ---------------- head: a rounded brick-figure head (cylinder with soft top and bottom edges) ----------------
clear()
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.155, depth=0.27, location=(0, 0, 0))
head = finish(bpy.context.active_object, bevel=0.035, seg=4, smooth_angle=70)
export('head', head, uvfn=lambda p, n, fc, fn: cyl_uv(p, n, fc, fn, -0.135, 0.135),
       matfn=lambda c, n: 0 if abs(n[1]) < 0.75 else 1)   # group 0 = face picture (sides), 1 = plain skin (top/bottom)

# ---------------- torso: a tapered brick torso with soft edges ----------------
clear()
bpy.ops.mesh.primitive_cube_add(size=1)
t = bpy.context.active_object
t.scale = (0.46, 0.25, 0.5); bpy.ops.object.transform_apply(scale=True)
for v in t.data.vertices:
    if v.co.z > 0: v.co.x *= 0.8
torso = finish(t, bevel=0.022, seg=3, smooth_angle=35)
def torso_uv(p, n, fc, fn):
    half = 0.23 * (1 - 0.2 * ((p[1] + 0.25) / 0.5))
    return ((p[0] / half + 1) / 2, (p[1] + 0.25) / 0.5)
export('torso', torso, uvfn=torso_uv, matfn=lambda c, n: 1 if n[2] > 0.6 else 0)  # 1 = printed front

# ---------------- hips ----------------
clear()
bpy.ops.mesh.primitive_cube_add(size=1)
h = bpy.context.active_object; h.scale = (0.46, 0.25, 0.12); bpy.ops.object.transform_apply(scale=True)
export('hip', finish(h, bevel=0.018, seg=2, smooth_angle=35))

# ---------------- leg with its foot (one piece). Top of the leg at y=0, sole at y=-0.52 ----------------
clear()
bm = bmesh.new()
def box(bm, x0, x1, y0, y1, z0, z1):  # three.js coords
    vs = [bm.verts.new(T(x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    idx = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    for f in idx: bm.faces.new([vs[i] for i in f])
box(bm, -0.105, 0.105, -0.42, 0.0, -0.125, 0.125)
box(bm, -0.105, 0.105, -0.52, -0.40, -0.125, 0.185)
me = bpy.data.meshes.new('leg'); bm.normal_update(); bm.to_mesh(me); bm.free()
leg = bpy.data.objects.new('leg', me); bpy.context.collection.objects.link(leg)
bpy.context.view_layer.objects.active = leg; leg.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
# join the two boxes into one solid with a voxel remesh, then smooth it a little
m = leg.modifiers.new('rem', 'REMESH'); m.mode = 'SHARP'; m.octree_depth = 5; m.sharpness = 1.0
bpy.ops.object.modifier_apply(modifier='rem')
export('leg', finish(leg, smooth_angle=40, tris=500))

# ---------------- arm: a curved, tapering sleeve with a domed shoulder (lofted rings). Shoulder pivot at y=0 ----------------
clear()
bm = bmesh.new(); NS = 18; rings = []
def ring_at(y3, z3, rx, rz):
    return [bm.verts.new(T(rx * math.sin(2 * math.pi * j / NS), y3, z3 + rz * math.cos(2 * math.pi * j / NS))) for j in range(NS)]
R = 0.062
for i in range(1, 6):                       # shoulder dome
    ph = (i / 6) * math.pi / 2
    rings.append(ring_at(0.055 * math.cos(ph) - 0.0, 0, R * math.sin(ph), R * math.sin(ph) * 1.05))
for i in range(0, 13):                      # the sleeve, bending forward toward the wrist
    k = i / 12; y3 = -0.3 * k
    rings.append(ring_at(y3, 0.055 * k * k, R * (1 - 0.2 * k), R * 1.05 * (1 - 0.2 * k)))
top = bm.verts.new(T(0, 0.055, 0))
for j in range(NS): bm.faces.new([top, rings[0][j], rings[0][(j + 1) % NS]][::-1])
for a_, b_ in zip(rings, rings[1:]):
    for j in range(NS): bm.faces.new([a_[j], b_[j], b_[(j + 1) % NS], a_[(j + 1) % NS]][::-1])
bm.faces.new(rings[-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('arm'); bm.to_mesh(me); bm.free()
a = bpy.data.objects.new('arm', me); bpy.context.collection.objects.link(a)
export('arm', finish(a, smooth_angle=80))

# ---------------- hand: the C-shaped brick-figure hand on a little wrist. Centre of the C at y=-0.37, z=0.05 ----------------
clear()
bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=8, major_radius=0.042, minor_radius=0.021, location=(0, 0, 0))
c = bpy.context.active_object
bm = bmesh.new(); bm.from_mesh(c.data)
gone = [f for f in bm.faces if f.calc_center_median().y < -0.022 and abs(f.calc_center_median().x) < 0.03]  # open the C toward +z (blender -y)
bmesh.ops.delete(bm, geom=gone, context='FACES'); bm.to_mesh(c.data); bm.free()
c.location = T(0, -0.375, 0.045)
bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.032, depth=0.06, location=T(0, -0.33, 0.0))
w = bpy.context.active_object
c.select_set(True); bpy.context.view_layer.objects.active = c; bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True)
export('hand', finish(c, smooth_angle=60))

# ---------------- robe skirt: flared, with soft folds and a rounded hem. Centre at y=0, height 0.58 ----------------
clear()
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=0.58, end_fill_type='NGON')
r = bpy.context.active_object
bm = bmesh.new(); bm.from_mesh(r.data)
bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 0.1], cuts=6)
for v in bm.verts:
    k = (0.29 - v.co.z) / 0.58          # 0 top, 1 hem
    ang = math.atan2(v.co.y, v.co.x)
    rad = 0.2 + 0.11 * k
    rad += 0.012 * k * math.sin(ang * 8)    # folds that grow toward the hem
    l = math.hypot(v.co.x, v.co.y)
    if l > 1e-6: v.co.x, v.co.y = v.co.x / l * rad, v.co.y / l * rad
bm.to_mesh(r.data); bm.free()
export('skirt', finish(r, bevel=0.02, seg=3, smooth_angle=60))

# ---------------- hair and head coverings (in hat space: head centre is at y=-0.13) ----------------
HC = -0.13
def shell(name, keep, radius=0.176, center_y=-0.01, thick=0.018, shape=None, subs=0, tris=0, cuts=()):
    clear()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=radius, location=T(0, center_y, 0))
    o = bpy.context.active_object
    bpy.ops.object.transform_apply(location=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for co, no in cuts:  # slice along clean planes first so the openings get straight, tidy edges
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=T(*co), plane_no=T(*no))
    gone = []
    for f in bm.faces:
        c = f.calc_center_median(); p3 = (c.x, c.z, -c.y)
        if not keep(p3): gone.append(f)
    bmesh.ops.delete(bm, geom=gone, context='FACES')
    if shape:
        for v in bm.verts:
            p3 = shape((v.co.x, v.co.z, -v.co.y)); v.co = T(*p3)
    bm.to_mesh(o.data); bm.free()
    return finish(o, subsurf=subs, solid=thick, solid_off=1.0, smooth_angle=80, tris=tris)

# short hair: a cap over the top and back, with a fringe line across the forehead
def short_keep(p):
    x, y, z = p
    if z > 0.02: return y > 0.03     # front: a fringe across the forehead
    return y > -0.2                  # back and sides down toward the neck
export('hair', shell('hair', short_keep, radius=0.172, cuts=[((0, 0.03, 0), (0, 1, 0)), ((0, -0.2, 0), (0, 1, 0)), ((0, 0, 0.02), (0, 0, 1))]))

# long hair: like the short hair, but flowing down the back and over the shoulders, gently wavy
def long_keep(p):
    x, y, z = p
    if z > 0.03: return y > 0.03
    return True
def long_shape(p):
    x, y, z = p
    if y < -0.02:
        d = (-0.02 - y)
        x *= 1 + d * 1.6; z = z * (1 + d * 0.8) - d * 0.15
        y = -0.02 - d * 2.2
        x += 0.008 * math.sin(y * 60)
    return (x, y, z)
export('long', shell('long', long_keep, radius=0.178, shape=long_shape, cuts=[((0, 0.03, 0), (0, 1, 0)), ((0, 0, 0.03), (0, 0, 1))]))

# veil: a cloth covering the whole head, framing the face, falling to the shoulders and flaring out
def veil_keep(p):
    x, y, z = p
    if z > 0.06: return y > -0.012 or abs(x) > 0.13
    return True
def veil_shape(p):
    x, y, z = p
    if y < 0:
        d = -y
        x *= 1 + d * 2.0; z = z * (1 + d * 0.9) - d * 0.22
        y = -d * 2.6
    return (x, y, z)
VCUTS = [((0, -0.012, 0), (0, 1, 0)), ((0, 0, 0.06), (0, 0, 1)), ((0.13, 0, 0), (1, 0, 0)), ((-0.13, 0, 0), (1, 0, 0))]
export('veil', shell('veil', veil_keep, radius=0.188, shape=veil_shape, thick=0.016, cuts=VCUTS))

# headcloth: like the veil, a little shorter, with a band (material 1) around the head
clear()
hc = shell('headcloth', veil_keep, radius=0.188, shape=lambda p: (lambda x, y, z: (x * (1 + max(0, -y) * 1.6), y if y >= 0 else y * 2.1, z * (1 + max(0, -y) * 0.8) - max(0, -y) * 0.18))(*p), thick=0.016, cuts=VCUTS)
hc.name = 'hc'
bpy.ops.mesh.primitive_torus_add(major_segments=40, minor_segments=8, major_radius=0.206, minor_radius=0.02, location=T(0, 0.035, 0))
band = bpy.context.active_object
band.select_set(True); hc.select_set(True); bpy.context.view_layer.objects.active = hc; bpy.ops.object.join()
bpy.ops.object.shade_smooth()
export('headcloth', hc, matfn=lambda c, n: 1 if (abs(c[1] - 0.035) < 0.03 and math.hypot(c[0], c[2]) > 0.2) else 0)

with open(OUT, 'w') as f:
    f.write('/* Bethlehem Bricks: brick-figure parts modeled in Blender (made by tools/figparts.py). Each part: positions p, normals n, uvs uv, triangle indices i, material groups g [start, count, material]. */\n')
    f.write('window.XB = window.XB || {}; window.XB.FIGPARTS = ' + json.dumps(PARTS, separators=(',', ':')) + ';\n')
print('wrote', OUT)
