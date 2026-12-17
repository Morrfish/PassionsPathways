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
    """obj: one object, or a list of (object, material index) pieces exported as one part.
    uvfn(p3, n3, fc3, fn3) -> (u, v) in three.js space; matfn(face centre, face normal) -> material index."""
    pieces = obj if isinstance(obj, list) else [(obj, None)]
    dg = bpy.context.evaluated_depsgraph_get()
    verts, index = {}, []
    P, N, U = [], [], []
    tris_by_mat = {}
    for ob, fixed in pieces:
        me = ob.evaluated_get(dg).to_mesh()
        me.calc_loop_triangles()
        try: me.calc_normals_split()
        except Exception: pass
        mw = ob.matrix_world
        for tri in me.loop_triangles:
            corners = []
            fn = (mw.to_3x3() @ tri.normal).normalized()
            fc = mw @ Vector(tri.center)
            fc3 = (fc.x, fc.z, -fc.y); fn3 = (fn.x, fn.z, -fn.y)
            mat = fixed if fixed is not None else (matfn(fc3, fn3) if matfn else 0)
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
        ob.evaluated_get(dg).to_mesh_clear()
    g = []
    for mat in sorted(tris_by_mat):
        start = len(index)
        for c in tris_by_mat[mat]: index.extend(c)
        g.append([start, len(index) - start, mat])
    # compact: positions in 1/10000ths, normals in 1/100ths, uvs in 1/1000ths (left out when a part has none)
    q = lambda arr, k: [int(round(v * k)) for t in arr for v in t]
    part = {'p': q(P, 10000), 'n': q(N, 100), 'i': index, 'g': g}
    if any(u != (0.0, 0.0) for u in U): part['uv'] = q(U, 1000)
    PARTS[name] = part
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


# ================= crowns, turbans, helmets and tall hats (hat space: head centre y=-0.13, head top y=0.005) =================
def revolve(rows, segs=48, a0=0.0, a1=2 * math.pi, rfn=None, yfn=None, cap_top=None, cap_bottom=None):
    """A surface of revolution about the y axis. rows: [(radius, y)] bottom to top. Angles run from +z toward +x.
    rfn(theta, i) scales a row's radius; yfn(theta, i) moves a row's height. Returns the object (outward normals)."""
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6
    n = segs if full else segs + 1
    bm = bmesh.new(); ring = []
    for i, (r, y) in enumerate(rows):
        rr = []
        for j in range(n):
            th = a0 + (a1 - a0) * j / segs
            rad = r * (rfn(th, i) if rfn else 1.0)
            yy = y + (yfn(th, i) if yfn else 0.0)
            rr.append(bm.verts.new(T(rad * math.sin(th), yy, rad * math.cos(th))))
        ring.append(rr)
    for a, b in zip(ring, ring[1:]):
        for j in range(segs):
            k = (j + 1) % n
            bm.faces.new([a[j], a[k], b[k], b[j]])
    if cap_top is not None:
        c = bm.verts.new(T(0, cap_top, 0)); top = ring[-1]
        for j in range(segs): bm.faces.new([top[j], top[(j + 1) % n], c])
    if cap_bottom is not None:
        c = bm.verts.new(T(0, cap_bottom, 0)); bot = ring[0]
        for j in range(segs): bm.faces.new([bot[(j + 1) % n], bot[j], c])
    bm.normal_update()
    for f in bm.faces:  # point every face away from the axis (or up, for caps)
        c = f.calc_center_median(); out = Vector((c.x, c.y, 0))
        if out.length < 0.01: out = Vector((0, 0, 1 if c.z > 0 else -1))
        if f.normal.dot(out) < 0: f.normal_flip()
    me = bpy.data.meshes.new('rev'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('rev', me); bpy.context.collection.objects.link(o)
    return o

def ball(r, x, y, z, sy=1.0, sz=1.0, segs=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=max(6, segs // 2), radius=r, location=T(x, y, z))
    o = bpy.context.active_object; o.scale = (1, sz, sy); bpy.ops.object.transform_apply(scale=True)
    return finish(o, smooth_angle=80)

def ring(R, r, y, segs=48, minor=8, tilt=0.0, wobble=0.0, wfreq=8, phase=0.0):
    bpy.ops.mesh.primitive_torus_add(major_segments=segs, minor_segments=minor, major_radius=R, minor_radius=r, location=(0, 0, 0))
    o = bpy.context.active_object
    if wobble:  # twisted cloth: swell and pinch the tube around the ring
        for v in o.data.vertices:
            th = math.atan2(v.co.y, v.co.x); d = Vector((v.co.x, v.co.y, 0))
            ctr = d.normalized() * R if d.length > 1e-6 else Vector((0, 0, 0))
            off = v.co - ctr
            v.co = ctr + off * (1 + wobble * math.sin(th * wfreq + phase))
    o.rotation_euler = (tilt, 0, 0); o.location = T(0, y, 0)
    bpy.ops.object.transform_apply(location=True, rotation=True)
    return finish(o, smooth_angle=80)

# ---- crown: a gold band rising into eight ball-tipped points, set with gems, over a cap of hair ----
clear()
crown_hair = shell('ch', lambda p: p[1] > (0.03 if p[2] > 0.02 else -0.2), radius=0.17, thick=0.0,
                   cuts=[((0, 0.03, 0), (0, 1, 0)), ((0, -0.2, 0), (0, 1, 0)), ((0, 0, 0.02), (0, 0, 1))])
NP = 8
def spike(th):
    f = (th * NP / (2 * math.pi)) % 1.0
    return max(0.0, 1 - abs(f - 0.5) * 2) ** 1.6   # 0 between points, 1 at a tip
band = revolve([(0.18, -0.005), (0.183, 0.03), (0.188, 0.075), (0.193, 0.08)], segs=64,
               yfn=lambda th, i: (0.085 * spike(th + math.pi / NP) if i == 3 else 0.0))
band = finish(band, solid=0.016, solid_off=-1.0, smooth_angle=55)
tips, gems = [], []
for k in range(NP):
    th = 2 * math.pi * k / NP
    tips.append((ball(0.019, 0.196 * math.sin(th), 0.172, 0.196 * math.cos(th)), 0))
    gems.append((ball(0.021 if k else 0.028, 0.197 * math.sin(th), 0.038, 0.197 * math.cos(th), sz=1.0), 2 if k % 2 == 0 else 3))
rim = ring(0.19, 0.011, 0.0, segs=64)
export('crown', [(band, 0), (rim, 0), (crown_hair, 1)] + tips + gems)   # 0 gold, 1 hair, 2 red gems, 3 green gems

# ---- turban: a cloth dome wrapped in twisted layers, with a jewel at the front ----
clear()
dome = shell('td', lambda p: p[1] > -0.04, radius=0.17, center_y=0.0, thick=0.0, cuts=[((0, -0.04, 0), (0, 1, 0))])
wraps = [(ring(0.176, 0.04, -0.005, segs=40, tilt=0.09, wobble=0.07, wfreq=5, phase=0.0), 0),
         (ring(0.168, 0.04, 0.055, segs=40, tilt=-0.11, wobble=0.07, wfreq=5, phase=1.7), 0),
         (ring(0.143, 0.037, 0.11, segs=36, tilt=0.09, wobble=0.07, wfreq=5, phase=3.1), 0),
         (ring(0.098, 0.033, 0.152, segs=32, tilt=-0.07, wobble=0.06, wfreq=4, phase=4.4), 0)]
jewel = ball(0.034, 0, 0.065, 0.222, sz=0.55, segs=16)
setting = ring(0.036, 0.008, 0.0, segs=24, minor=6); setting.rotation_euler = (math.pi / 2, 0, 0); setting.location = T(0, 0.065, 0.214)
bpy.context.view_layer.objects.active = setting; setting.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True); setting.select_set(False)
export('turban', [(dome, 0)] + wraps + [(jewel, 1), (setting, 2)])   # 0 cloth, 1 jewel, 2 gold

# ---- Roman helmet: a domed bowl with a brow ridge, cheek guards, a flared neck guard and a crest holder ----
clear()
bowl = shell('hb', lambda p: p[1] > (-0.03 if p[2] > 0.05 else -0.1), radius=0.183, center_y=-0.02, thick=0.014,
             cuts=[((0, -0.03, 0), (0, 1, 0)), ((0, -0.1, 0), (0, 1, 0)), ((0, 0, 0.05), (0, 0, 1))])
brow = ring(0.19, 0.016, -0.035, segs=64)
neck = revolve([(0.188, -0.1), (0.198, -0.14), (0.226, -0.165)], segs=20, a0=math.pi * 0.7, a1=math.pi * 1.3)
neck = finish(neck, solid=0.012, solid_off=-1.0, bevel=0.004, seg=2, smooth_angle=60)
cheeks = []
for side in (-1, 1):  # curved plates hanging over the cheeks, rounded at the bottom front
    a0, a1 = (math.pi * 0.24, math.pi * 0.56) if side > 0 else (math.pi * 1.44, math.pi * 1.76)
    ch = revolve([(0.166, -0.215), (0.169, -0.17), (0.174, -0.1), (0.18, -0.04)], segs=12, a0=a0, a1=a1,
                 yfn=lambda th, i: (0.06 * max(0.0, math.cos(th)) ** 1.5 if i == 0 else 0.0))
    cheeks.append((finish(ch, solid=0.012, solid_off=-1.0, bevel=0.004, seg=2, smooth_angle=60), 0))
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.03, depth=0.04, location=T(0, 0.17, 0))
knob = finish(bpy.context.active_object, bevel=0.006, seg=2, smooth_angle=50)
export('roman', [(bowl, 0), (brow, 0), (neck, 0)] + cheeks + [(knob, 0)])   # 0 metal

# the crest: a brush arching front to back over the helmet (turned sideways in game for an officer)
clear()
bm = bmesh.new(); NS = 40; rows = []
for k in range(NS + 1):
    ph = -1.0 + 2.0 * k / NS                     # -1 front .. 1 back (radians)
    r0, r1 = 0.2, 0.275 + 0.005 * math.sin(k * 2.7)  # bristly top edge
    taper = 1 - 0.35 * abs(ph)
    pts = []
    for (rr, xx) in ((r0, -0.024), (r1 * (0.92 + 0.08 * taper), -0.024 * taper), (r1 * (0.92 + 0.08 * taper), 0.024 * taper), (r0, 0.024)):
        pts.append(bm.verts.new(T(xx, -0.02 + rr * math.cos(ph), rr * math.sin(ph))))
    rows.append(pts)
for a, b in zip(rows, rows[1:]):
    for j in range(4): bm.faces.new([a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j]])
bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('crest'); bm.to_mesh(me); bm.free()
crest = bpy.data.objects.new('crest', me); bpy.context.collection.objects.link(crest)
export('crest', finish(crest, bevel=0.008, seg=2, smooth_angle=50))

# ---- tall hat (Balthazar): a pleated, rounded-top hat on a gold band, with a gold finial ----
clear()
tall = revolve([(0.182, -0.04), (0.176, 0.05), (0.15, 0.17), (0.12, 0.24), (0.08, 0.275), (0.03, 0.288)], segs=64,
               rfn=lambda th, i: 1 + 0.03 * math.sin(th * 16) * (1 if 0 < i < 4 else 0.4), cap_top=0.29)
tall = finish(tall, solid=0.012, solid_off=-1.0, smooth_angle=70)
tband = ring(0.184, 0.026, -0.025, segs=64)
fin = ball(0.04, 0, 0.31, 0, segs=16)
bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.02, radius2=0.0, depth=0.07, location=T(0, 0.37, 0))
spikec = finish(bpy.context.active_object, smooth_angle=60)
export('tall', [(tall, 0), (tband, 1), (fin, 1), (spikec, 1)])   # 0 hat colour, 1 gold

# ---- priest's headdress: a wound cloth cap with a gold plate on the front ----
clear()
PR_ROWS = [(0.178 + 0.008 * (k / 18), -0.04 + 0.17 * (k / 18)) for k in range(19)] + [(0.175, 0.142), (0.15, 0.16), (0.06, 0.168)]
pr = revolve(PR_ROWS, segs=48, cap_top=0.17)
# wound look: ridges that run slightly diagonally around the cap
for v in pr.data.vertices:
    x3, y3, z3 = v.co.x, v.co.z, -v.co.y
    th = math.atan2(x3, z3)
    if y3 < 0.14:
        k = 1 + 0.05 * max(0.0, math.sin((y3 * 75) + th)) ** 2
        v.co.x *= k; v.co.y *= k
pr = finish(pr, solid=0.012, solid_off=-1.0, smooth_angle=60)
plate = revolve([(0.196, 0.045), (0.198, 0.1)], segs=8, a0=-0.36, a1=0.36)
plate = finish(plate, solid=0.008, solid_off=-1.0, bevel=0.003, seg=2, smooth_angle=40)
export('priest', [(pr, 0), (plate, 1)])   # 0 cloth, 1 gold

with open(OUT, 'w') as f:
    f.write('/* Bethlehem Bricks: brick-figure parts modeled in Blender (made by tools/figparts.py). Each part: positions p (x10000), normals n (x100), uvs uv (x1000, optional), triangle indices i, material groups g [start, count, material]. */\n')
    f.write('window.XB = window.XB || {}; window.XB.FIGPARTS = ' + json.dumps(PARTS, separators=(',', ':')) + ';\n')
print('wrote', OUT)
