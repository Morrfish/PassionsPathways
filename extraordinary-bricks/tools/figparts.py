# Run with: blender -b -P figparts.py -- out.json
# Models smoother brick-figure parts (bevelled edges, rounded head, shaped arms, C-hands, shoes)
# at the same sizes and pivots as the game's old box parts, then writes them as compact JSON.
import bpy, bmesh, sys, json, math
from mathutils import Vector, Matrix

out = sys.argv[sys.argv.index('--') + 1]

def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)

def new_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob

def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def bevel(ob, width, segs=3, angle=30):
    m = ob.modifiers.new('bev', 'BEVEL'); m.width = width; m.segments = segs
    m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle); m.harden_normals = False
    m.miter_outer = 'MITER_ARC'
    return m

def join(obs, name):
    for o in obs: apply_mods(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); obs[0].name = name; return obs[0]

# Blender is Z-up; the game is Y-up. We model in Blender coords then convert: three(x,y,z) = (bx, bz, -by)
# so "front" in the game (+z) is -y in Blender.

def box(name, cx, cy, cz, sx, sy, sz):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=bm.verts)
    return new_obj(name, bm)

def cyl(name, r1, r2, depth, cx, cy, cz, segs=32, axis='Z'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=depth)
    if axis == 'X': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
    if axis == 'Y': bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=bm.verts); return new_obj(name, bm)

parts = {}

def export(name, ob, groups=None, uvmode=None, smooth=40):
    """groups(face_center_three, normal_three) -> material index. uvmode: 'cyl' | 'front' | None"""
    apply_mods(ob)
    me = ob.data
    me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(smooth)
    for p in me.polygons: p.use_smooth = True
    me.calc_loop_triangles(); me.calc_normals_split()
    T = lambda v: (v[0], v[2], -v[1])
    ys = [T(v.co)[1] for v in me.vertices]; ymin, ymax = min(ys), max(ys)
    xs = [T(v.co)[0] for v in me.vertices]
    tris_by_g = {}
    verts = {}; pos = []; nor = []; uv = []
    for tri in me.loop_triangles:
        poly = me.polygons[tri.polygon_index]
        c = T(poly.center); n = T(poly.normal)
        g = groups(c, n) if groups else 0
        idx = []
        for li in tri.loops:
            loop = me.loops[li]; p = T(me.vertices[loop.vertex_index].co); nn = T(loop.normal)
            if uvmode == 'cyl':
                # three's CylinderGeometry convention: x = r sin(t), z = r cos(t), u = t / 2pi; v = 1 at top
                t = math.atan2(p[0], p[2]); u = (t / (2 * math.pi)) % 1.0
                if g == 0 and abs(u) < 1e-6 and c[0] < 0: u = 1.0
                if g == 0:
                    tc = math.atan2(c[0], c[2]) / (2 * math.pi) % 1.0
                    if tc > 0.75 and u < 0.25: u += 1.0
                    if tc < 0.25 and u > 0.75: u -= 1.0
                vv = (p[1] - ymin) / (ymax - ymin)
                t2 = (u, vv)
            elif uvmode == 'front':
                t2 = ((p[0] - FX0) / (FX1 - FX0), (p[1] - FY0) / (FY1 - FY0))
            else:
                t2 = (0, 0)
            key = (round(p[0], 4), round(p[1], 4), round(p[2], 4), round(nn[0], 3), round(nn[1], 3), round(nn[2], 3), round(t2[0], 4), round(t2[1], 4))
            if key not in verts:
                verts[key] = len(pos); pos.append(key[0:3]); nor.append(key[3:6]); uv.append(key[6:8])
            idx.append(verts[key])
        # Blender loop order is CCW seen from outside; the Z-up -> Y-up swap keeps handedness, so keep the order
        tris_by_g.setdefault(g, []).extend(idx)
    index = []; grp = []
    for g in sorted(tris_by_g):
        grp.append([len(index), len(tris_by_g[g]), g]); index.extend(tris_by_g[g])
    flat = lambda a, d: [round(x, d) for t in a for x in t]
    parts[name] = {'p': flat(pos, 4), 'n': flat(nor, 3), 'i': index, 'g': grp}
    if uvmode: parts[name]['u'] = flat(uv, 4)
    print(name, len(pos), 'verts', len(index) // 3, 'tris')

# ---------------- leg (pivot at hip joint, hangs down 0.42) ----------------
clear()
leg = box('leg', 0, 0, -0.21, 0.21, 0.25, 0.42); bevel(leg, 0.025, 3)
# a little seam where the leg meets the hip
seam = cyl('seam', 0.06, 0.06, 0.22, 0, 0.0, -0.04, 20, 'X'); bevel(seam, 0.01, 2)
export('leg', join([leg, seam], 'leg'))

clear()
shoe = box('foot', 0, -0.03, -0.47, 0.215, 0.31, 0.1); bevel(shoe, 0.03, 3)
export('foot', shoe)

# ---------------- hips ----------------
clear()
hip = box('hip', 0, 0, 0, 0.46, 0.25, 0.12); bevel(hip, 0.02, 3)
crotch = box('cr', 0, 0, -0.07, 0.05, 0.2, 0.06); bevel(crotch, 0.012, 2)
export('hip', join([hip, crotch], 'hip'))

# ---------------- torso: tapered, softly bevelled, front face is its own group for the print ----------------
clear()
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
bmesh.ops.scale(bm, vec=(0.46, 0.25, 0.5), verts=bm.verts)
for v in bm.verts:
    if v.co.z > 0: v.co.x *= 0.8
tor = new_obj('torso', bm); bevel(tor, 0.022, 3, 25)
FX0, FX1, FY0, FY1 = -0.23, 0.23, -0.25, 0.25
def torso_groups(c, n):
    return 4 if n[2] > 0.7 else 0
export('torso', tor, torso_groups, 'front', smooth=35)

# ---------------- arm: shoulder dome + sleeve that bends slightly forward ----------------
clear()
sh = bpy.data.objects.new('sh', bpy.data.meshes.new('sh'))
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=0.082)
bmesh.ops.scale(bm, vec=(0.9, 1.0, 0.85), verts=bm.verts); bmesh.ops.translate(bm, vec=(0.0, 0, -0.02), verts=bm.verts)
sh = new_obj('sh', bm)
bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.06, radius2=0.072, depth=0.26)
# bend: lower end leans forward (game +z = blender -y)
for v in bm.verts:
    t = (0.13 - v.co.z) / 0.26
    v.co.y -= 0.035 * t * t
bmesh.ops.translate(bm, vec=(0, 0, -0.15), verts=bm.verts)
sl = new_obj('sl', bm); bevel(sl, 0.012, 2)
cuff = cyl("cuff", 0.053, 0.053, 0.04, 0, -0.035, -0.3, 16); bevel(cuff, 0.008, 2)
export('arm', join([sl, sh, cuff], 'arm'))

# ---------------- hand: the classic C-shaped grip ----------------
clear()
bm = bmesh.new()
segs, rs = 28, 10
R, r = 0.048, 0.022
gap = math.radians(70)   # opening faces forward
rings = []
for i in range(segs + 1):
    a = gap / 2 + (2 * math.pi - gap) * i / segs
    ring = []
    for j in range(rs):
        b = 2 * math.pi * j / rs
        # torus lying in the X/Y plane of Blender (horizontal), opening toward -y (game front)
        x = (R + r * math.cos(b)) * math.sin(a)
        y = -(R + r * math.cos(b)) * math.cos(a)
        z = r * math.sin(b) * 1.15
        ring.append(bm.verts.new((x, y, z)))
    rings.append(ring)
for i in range(segs):
    for j in range(rs):
        bm.faces.new((rings[i][j], rings[i][(j + 1) % rs], rings[i + 1][(j + 1) % rs], rings[i + 1][j]))
for ring in (rings[0], rings[-1]):
    c = bm.verts.new(sum((v.co for v in ring), Vector()) / rs)
    for j in range(rs): bm.faces.new((ring[j], ring[(j + 1) % rs], c) if ring is rings[-1] else (ring[(j + 1) % rs], ring[j], c))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(-25), 3, 'X'))
bmesh.ops.translate(bm, vec=(0, -0.04, -0.37), verts=bm.verts)
hand = new_obj('hand', bm)
wrist = cyl('wr', 0.028, 0.028, 0.06, 0, -0.035, -0.32, 14)
export('hand', join([hand, wrist], 'hand'), smooth=60)

# ---------------- neck ----------------
clear()
nk = cyl('neck', 0.07, 0.07, 0.06, 0, 0, 0, 24); bevel(nk, 0.008, 2)
export('neck', nk)

# ---------------- head: rounded rims; side = group 0 (face), top = 1, bottom = 2 ----------------
clear()
hd = cyl('head', 0.155, 0.155, 0.27, 0, 0, 0, 40); bevel(hd, 0.035, 4, 30)
def head_groups(c, n):
    if n[1] > 0.6 and c[1] > 0.1: return 1
    if n[1] < -0.6 and c[1] < -0.1: return 2
    return 0
export('head', hd, head_groups, 'cyl', smooth=50)

clear()
st = cyl('stud', 0.085, 0.085, 0.05, 0, 0, 0, 24); bevel(st, 0.012, 3)
export('headStud', st)

# ---------------- skirt ----------------
clear()
sk = cyl('skirt', 0.31, 0.2, 0.58, 0, 0, 0, 28); bevel(sk, 0.03, 3)
# soft folds
for v in sk.data.vertices:
    a = math.atan2(v.co.y, v.co.x); k = 1 + 0.035 * math.sin(a * 8) * max(0, (0.29 - v.co.z) / 0.58)
    v.co.x *= k; v.co.y *= k
export('skirt', sk, smooth=50)

with open(out, 'w') as f: json.dump(parts, f, separators=(',', ':'))
print('wrote', out)
