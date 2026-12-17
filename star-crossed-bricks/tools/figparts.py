# Star-Crossed Bricks: builds the brick figure parts in Blender and writes them to js/figparts.js.
# Run:  blender -b -P star-crossed-bricks/tools/figparts.py
# Sizes match the game (metres, three.js axes: y up, +z towards the camera).
# Each part keeps the same pivot as the simple shapes it replaces, so animation code does not change.
import bpy, bmesh, math, json, os
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'figparts.js')

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def t2b(x, y, z):
    """three.js coordinates to Blender (z up)"""
    return Vector((x, -z, y))

def box_obj(name, x0, x1, y0, y1, z0, z1, taper_top=1.0):
    """box between three.js bounds; taper_top scales x at the top face"""
    bm = bmesh.new()
    vs = []
    for (x, y, z) in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]:
        if y == y1 and taper_top != 1.0:
            cx = (x0 + x1) / 2; x = cx + (x - cx) * taper_top
        vs.append(bm.verts.new(t2b(x, y, z)))
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    return ob

def cyl_obj(name, r_top, r_bot, h, segs, cy=0.0, wave=None):
    """vertical cylinder/cone centred at y = cy; wave(theta, t) scales the radius (t = 0 top .. 1 bottom)"""
    bm = bmesh.new()
    rings = 6 if wave else 1
    grid = []
    for k in range(rings + 1):
        t = k / rings; y = cy + h / 2 - h * t; r = r_top + (r_bot - r_top) * t
        row = []
        for i in range(segs):
            a = i / segs * math.pi * 2
            rr = r * (wave(a, t) if wave else 1.0)
            row.append(bm.verts.new(t2b(math.sin(a) * rr, y, math.cos(a) * rr)))
        grid.append(row)
    for k in range(rings):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new([grid[k][i], grid[k + 1][i], grid[k + 1][j], grid[k][j]])
    bm.faces.new(list(reversed(grid[0]))); bm.faces.new(grid[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    return ob

def bevel(ob, width, segs=3, limit='ANGLE', angle=40):
    m = ob.modifiers.new('bevel', 'BEVEL'); m.width = width; m.segments = segs
    m.limit_method = limit
    if limit == 'ANGLE': m.angle_limit = math.radians(angle)
    m.harden_normals = False
    return m

def smooth(ob, angle=50):
    ob.data.use_auto_smooth = True; ob.data.auto_smooth_angle = math.radians(angle)
    for p in ob.data.polygons: p.use_smooth = True

def join(obs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        bpy.context.view_layer.objects.active = o
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    for o in obs:  # bake each object's position and rotation into its mesh first
        o.data.transform(o.matrix_basis); o.matrix_basis.identity()
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join(); obs[0].name = name
    return obs[0]

def export(ob, mat_fn=None, uv_fn=None):
    """triangulated, modifiers applied; returns {p, n, uv, i, g}; positions in three.js axes"""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    me.use_auto_smooth = ob.data.use_auto_smooth; me.auto_smooth_angle = ob.data.auto_smooth_angle
    me.calc_loop_triangles(); me.calc_normals_split()
    tris = {}
    for lt in me.loop_triangles:
        poly = me.polygons[lt.polygon_index]
        pn = poly.normal; n3 = (pn.x, pn.z, -pn.y)
        corners = []
        for li in lt.loops:
            v = me.vertices[me.loops[li].vertex_index].co; n = me.loops[li].normal
            corners.append(((v.x, v.z, -v.y), (n.x, n.z, -n.y)))
        mat = mat_fn(n3, [c[0] for c in corners]) if mat_fn else 0
        uvs = uv_fn(mat, n3, [c[0] for c in corners]) if uv_fn else [(0, 0)] * 3
        tris.setdefault(mat, []).append([(c[0], c[1], uv) for c, uv in zip(corners, uvs)])
    P, N, UV, I, groups, index = [], [], [], [], [], {}
    for mat in sorted(tris):
        start = len(I)
        for tri in tris[mat]:
            for (p, n, uv) in tri:
                key = tuple(round(v, 4) for v in p + n + tuple(uv))
                if key not in index:
                    index[key] = len(P) // 3
                    P.extend(round(v, 4) for v in p); N.extend(round(v, 3) for v in n); UV.extend(round(v, 4) for v in uv)
                I.append(index[key])
        groups.append([start, len(I) - start, mat])
    bpy.data.meshes.remove(me)
    return {'p': P, 'n': N, 'uv': UV, 'i': I, 'g': groups}

parts = {}
reset()

# ---------- torso: tapered, with rounded edges; the front gets the costume print (material 4) ----------
HB, HT, TY, TZ = 0.23, 0.184, 0.25, 0.125
tor = box_obj('torso', -HB, HB, -TY, TY, -TZ, TZ, taper_top=HT / HB)
bevel(tor, 0.028, 3); smooth(tor)
def torso_uv(mat, n, ps):
    if mat != 4: return [(0, 0)] * 3
    out = []
    for (x, y, z) in ps:
        t = (y + TY) / (2 * TY); hw = HB + (HT - HB) * t
        out.append(((x + hw) / (2 * hw), t))
    return out
parts['torso'] = export(tor, lambda n, ps: 4 if n[2] > 0.95 else 0, torso_uv)

# ---------- hip ----------
hip = box_obj('hip', -0.23, 0.23, -0.06, 0.06, -0.125, 0.125)
bevel(hip, 0.016, 2); smooth(hip)
parts['hip'] = export(hip)

# ---------- leg (thigh and foot in one piece), pivot at the hip ----------
thigh = box_obj('thigh', -0.105, 0.105, -0.44, 0.0, -0.125, 0.125); bevel(thigh, 0.03, 3)
foot = box_obj('foot', -0.105, 0.105, -0.52, -0.40, -0.125, 0.19); bevel(foot, 0.025, 3)
joint = cyl_obj('joint', 0.07, 0.07, 0.2, 16); joint.rotation_euler = (0, math.radians(90), 0); joint.location = t2b(0, -0.07, 0)
bpy.context.view_layer.update()
leg = join([thigh, foot, joint], 'leg'); smooth(leg)
parts['leg'] = export(leg)

# ---------- arm: tapered, rounded, pivot at the shoulder ----------
arm = box_obj('arm', -0.062, 0.062, -0.31, 0.03, -0.072, 0.072, taper_top=1.0)
for v in arm.data.vertices:  # narrower towards the wrist, a little forward at the bottom
    y = v.co.z
    if y < -0.2:
        v.co.x *= 0.85; v.co.y *= 0.88; v.co.y -= 0.01
bevel(arm, 0.045, 4); smooth(arm, 60)
cuff = cyl_obj('cuff', 0.048, 0.048, 0.03, 18, cy=-0.305); cuff.location = t2b(0, 0, 0.0)
bevel(cuff, 0.008, 2)
bpy.context.view_layer.update()
armj = join([arm, cuff], 'arm'); smooth(armj, 60)
parts['arm'] = export(armj)

# ---------- hand: the classic C-shaped clip, open to the front ----------
bm = bmesh.new()
R, r, segs, tsegs, gap = 0.05, 0.022, 28, 10, math.radians(80)
rows = []
for i in range(segs + 1):
    a = gap / 2 + (2 * math.pi - gap) * i / segs
    cx, cz = math.sin(a) * R, math.cos(a) * R
    row = []
    for j in range(tsegs):
        b = j / tsegs * 2 * math.pi
        rr = R + math.cos(b) * r
        row.append(bm.verts.new(t2b(math.sin(a) * rr, math.sin(b) * r * 1.15, math.cos(a) * rr)))
    rows.append(row)
for i in range(segs):
    for j in range(tsegs):
        k = (j + 1) % tsegs
        bm.faces.new([rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j]])
bm.faces.new(list(reversed(rows[0]))); bm.faces.new(rows[-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new('clip'); bm.to_mesh(me); bm.free()
clip = bpy.data.objects.new('clip', me); bpy.context.collection.objects.link(clip)
clip.location = t2b(0, -0.375, 0.035)
wrist = cyl_obj('wrist', 0.03, 0.032, 0.05, 14, cy=-0.335); wrist.location = t2b(0, 0, 0.005)
bpy.context.view_layer.update()
hand = join([clip, wrist], 'hand'); smooth(hand, 70)
parts['hand'] = export(hand)

# ---------- head: rounded top and bottom edges; the sides carry the face print (material 0) ----------
head = cyl_obj('head', 0.155, 0.155, 0.27, 40)
bevel(head, 0.032, 4, angle=60); smooth(head, 40)
def head_mat(n, ps): return 0 if abs(n[1]) < 0.9 else 1
def head_uv(mat, n, ps):
    if mat != 0: return [(0, 0)] * 3
    out = []
    for (x, y, z) in ps:
        u = 0.5 + math.atan2(-x, -z) / (2 * math.pi)
        out.append([u, (y + 0.135) / 0.27])
    us = [o[0] for o in out]
    if max(us) - min(us) > 0.5:
        for o in out:
            if o[0] < 0.5: o[0] += 1.0
    return [tuple(o) for o in out]
parts['head'] = export(head, head_mat, head_uv)

stud = cyl_obj('stud', 0.085, 0.085, 0.05, 24); bevel(stud, 0.012, 2, angle=60); smooth(stud, 40)
parts['headStud'] = export(stud)
neck = cyl_obj('neck', 0.07, 0.07, 0.06, 18); smooth(neck, 40)
parts['neck'] = export(neck)

# ---------- skirt / robe: flared, with soft folds that grow towards the hem ----------
skirt = cyl_obj('skirt', 0.2, 0.31, 0.58, 40, wave=lambda a, t: 1 + 0.045 * t * math.sin(a * 9))
bevel(skirt, 0.02, 2, angle=60); smooth(skirt, 70)
parts['skirt'] = export(skirt)

with open(OUT, 'w') as f:
    f.write('/* Star-Crossed Bricks: figure parts modelled in Blender by tools/figparts.py (do not edit by hand). */\n')
    f.write('window.XB = window.XB || {};\nwindow.XB.FIGPARTS = ')
    json.dump(parts, f, separators=(',', ':'))
    f.write(';\n')
print('wrote', OUT, {k: len(v['i']) // 3 for k, v in parts.items()})
