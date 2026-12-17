# SAVING THE NORTH POLE - 3D models and baked textures, built with Blender.
# Run:  blender -b -P northpole.py -- <out.glb>        (blender/build.sh does this)
#
# Models: Spirit / the evil elves (one jointed elf the game recolours), the big
# Christmas tree, candy-cane lamp posts, snowmen, presents with bows, crates, the
# wreath, the workshop key, the Golden Pencil, cookies & milk, a gold dust pile and
# the snow globe shard. Every model is smoothed with a Subdivision Surface modifier.
#
# Textures: painted red wood planks, cobblestones with snow in the cracks, sparkly
# snow, crate wood, bricks and elf fabric. Each is a procedural shader baked with
# Cycles into a colour map + a normal map. The shaders use "torus" coordinates in 4D
# noise so every texture tiles with no seams.
#
# Positions are written in game (three.js) space: x = right, y = up, z = toward the
# viewer (characters face +z). to_blender() converts to Blender's z-up space.
import bpy, bmesh, math, sys, random, os
from mathutils import Vector, Matrix

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/northpole.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
random.seed(7)
TAU = math.pi * 2
G2B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # game -> blender

# ------------------------------------------------------------------ materials
MATS = {}
def mat(name, col=(0.8, 0.8, 0.8), rough=0.7, metal=0.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    MATS[name] = m; return m

# ------------------------------------------------------------------ geometry helpers (game space)
def new_bm():
    bm = bmesh.new(); bm.loops.layers.uv.new(); return bm
def xf(bm, verts, M): bmesh.ops.transform(bm, matrix=M, verts=verts)
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def S(x, y=None, z=None): return Matrix.Diagonal((x, x if y is None else y, x if z is None else z, 1))
def R(axis, a): return Matrix.Rotation(a, 4, axis)

def sphere(bm, M, seg=16, ring=10):
    r = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1, calc_uvs=True); xf(bm, r['verts'], M); return r['verts']
def cyl(bm, M, r1=1, r2=1, h=1, seg=16, cap=True):
    # along y, from y=-h/2..h/2 (create_cone builds along blender z; rotate so it runs along game y)
    r = bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h, calc_uvs=True)
    xf(bm, r['verts'], M @ R('X', -math.pi / 2)); return r['verts']
def cube(bm, M):
    r = bmesh.ops.create_cube(bm, size=1, calc_uvs=True); xf(bm, r['verts'], M); return r['verts']
def torus(bm, M, R0=1, r0=0.25, seg=24, sides=10, arc=TAU):
    uv = bm.loops.layers.uv.active; grid = []
    full = abs(arc - TAU) < 1e-6; n = seg if full else seg + 1
    for i in range(n):
        a = arc * i / seg; row = []
        for j in range(sides):
            b = TAU * j / sides
            p = Vector(((R0 + r0 * math.cos(b)) * math.cos(a), (R0 + r0 * math.cos(b)) * math.sin(a), r0 * math.sin(b)))
            row.append(bm.verts.new(M @ p))
        grid.append(row)
    for i in range(seg):
        i2 = (i + 1) % n if full else i + 1
        for j in range(sides):
            j2 = (j + 1) % sides
            f = bm.faces.new((grid[i][j], grid[i2][j], grid[i2][j2], grid[i][j2]))
            for l, (u, v) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[uv].uv = (u / seg, v / sides)
    return [v for row in grid for v in row]
def lathe(bm, prof, seg=24, M=None):
    """prof = [(radius, y), ...] spun around the y axis; v = along the profile"""
    uv = bm.loops.layers.uv.active; M = M or Matrix()
    rings = [[bm.verts.new(M @ Vector((r * math.sin(TAU * i / seg), y, r * math.cos(TAU * i / seg)))) for i in range(seg)] for r, y in prof]
    for k in range(len(prof) - 1):
        for i in range(seg):
            i2 = (i + 1) % seg
            f = bm.faces.new((rings[k][i], rings[k][i2], rings[k + 1][i2], rings[k + 1][i]))
            for l, (u, v) in zip(f.loops, ((i, k), (i + 1, k), (i + 1, k + 1), (i, k + 1))): l[uv].uv = (u / seg, v / (len(prof) - 1))
    return rings
def tube(bm, pts, rad, sides=12, vscale=1.0, cap=True):
    """a tube along a path of game-space points; u around, v = length (so stripes spiral)"""
    uv = bm.loops.layers.uv.active; rings = []; L = 0; lens = [0]
    for i in range(1, len(pts)): L += (pts[i] - pts[i - 1]).length; lens.append(L)
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        up = Vector((0, 1, 0)) if abs(t.z) > 0.8 else Vector((0, 0, 1))
        n = up.cross(t); n = n.normalized() if n.length > 1e-6 else Vector((1, 0, 0)); b = t.cross(n)
        r = rad(i / (len(pts) - 1)) if callable(rad) else rad
        rings.append([bm.verts.new(p + (n * math.cos(TAU * j / sides) + b * math.sin(TAU * j / sides)) * r) for j in range(sides)])
    for i in range(len(pts) - 1):
        for j in range(sides):
            j2 = (j + 1) % sides
            f = bm.faces.new((rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]))
            for l, (u, v) in zip(f.loops, ((j, lens[i]), (j + 1, lens[i]), (j + 1, lens[i + 1]), (j, lens[i + 1]))): l[uv].uv = (u / sides, v * vscale)
    if cap:
        for ring in (rings[0], rings[-1]):
            c = bm.verts.new(sum((v.co for v in ring), Vector()) / len(ring))
            for j in range(sides): bm.faces.new((ring[j], ring[(j + 1) % sides], c))
    return rings

OBJS = []
def obj(name, bm, material, parent=None, subd=1, smooth=True, loc=(0, 0, 0)):
    """finish a bmesh: game -> blender space, one material, smooth + subdivision surface"""
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.transform(bm, matrix=G2B, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(MATS[material] if isinstance(material, str) else material)
    o = bpy.data.objects.new(name, me); scn.collection.objects.link(o)
    if subd: o.modifiers.new('subd', 'SUBSURF').levels = subd; o.modifiers['subd'].render_levels = subd
    if parent: o.parent = parent
    o.location = G2B @ Vector(loc)
    OBJS.append(o); return o
def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); scn.collection.objects.link(e)
    if parent: e.parent = parent
    e.location = G2B @ Vector(loc); return e

# ------------------------------------------------------------------ materials (the game repaints most of them)
mat('TUNIC', (0.02, 0.25, 0.05), 0.9); mat('TRIM', (0.65, 0.02, 0.02), 0.85); mat('SKIN', (1, 0.66, 0.45), 0.55)
mat('BOOTS', (0.15, 0.05, 0.01), 0.45); mat('GOLD', (1, 0.65, 0.15), 0.25, 1.0); mat('HAT', (0.02, 0.25, 0.05), 0.95)
mat('BRIM', (0.65, 0.02, 0.02), 0.95); mat('POM', (1, 1, 1), 1.0); mat('LEGS', (1, 1, 1), 0.8); mat('BELT', (0.03, 0.015, 0.008), 0.5)
mat('NOSE', (1, 0.35, 0.3), 0.5)
mat('NEEDLES', (0.01, 0.12, 0.03), 0.9); mat('SNOW', (0.9, 0.94, 0.98), 0.85); mat('BARK', (0.07, 0.03, 0.01), 0.95)
mat('CANE', (1, 1, 1), 0.3); mat('LAMPGREEN', (0.01, 0.15, 0.04), 0.4, 0.5); mat('METAL', (0.05, 0.05, 0.05), 0.35, 0.9)
mat('COAL', (0.01, 0.01, 0.01), 0.6); mat('CARROT', (1, 0.25, 0.02), 0.6); mat('STICK', (0.12, 0.05, 0.02), 0.95)
mat('TOPHAT', (0.01, 0.01, 0.01), 0.5); mat('SCARF', (0.65, 0.02, 0.02), 0.95)
mat('WRAP', (1, 1, 1), 0.45); mat('RIBBON', (1, 0.7, 0.1), 0.3, 0.2); mat('CRATE', (1, 1, 1), 0.85)
mat('LEAF', (0.01, 0.15, 0.04), 0.8); mat('BERRY', (0.7, 0.01, 0.01), 0.25)
mat('PENCIL', (1, 0.62, 0.05), 0.25, 0.7); mat('WOODTIP', (0.85, 0.6, 0.35), 0.8); mat('LEAD', (0.02, 0.02, 0.02), 0.4)
mat('FERRULE', (0.75, 0.75, 0.75), 0.2, 1.0); mat('ERASER', (1, 0.4, 0.5), 0.8)
mat('PLATE', (1, 1, 1), 0.25); mat('COOKIE', (0.55, 0.3, 0.1), 0.85); mat('CHIP', (0.08, 0.03, 0.01), 0.6); mat('MILK', (1, 1, 0.97), 0.3)
mat('DUST', (1, 0.75, 0.15), 0.3, 0.6); mat('GLASS', (0.75, 0.9, 1), 0.05, 0.2)

# ================================================================== ELF (Spirit and the evil elves)
def build_elf():
    root = empty('elf')
    # legs: striped stockings, curly boots with gold bells
    for side, nm in ((-1, 'legL'), (1, 'legR')):
        j = empty('elf_' + nm, (side * 0.085, 0.36, 0), root)
        bm = new_bm(); cyl(bm, T(0, -0.15, 0), 0.06, 0.066, 0.3, 14, cap=False); obj('elf_' + nm + '_sock', bm, 'LEGS', j)
        bm = new_bm(); sphere(bm, T(0, -0.31, 0.035) @ S(0.085, 0.06, 0.15), 16, 10)
        toe = [Vector((0, -0.3 + 0.02 * t * t * 6, 0.15 + 0.09 * t)) for t in [i / 8 for i in range(9)]]
        tube(bm, toe, lambda t: 0.045 * (1 - t) + 0.008, 10, cap=True)
        obj('elf_' + nm + '_boot', bm, 'BOOTS', j)
        bm = new_bm(); sphere(bm, T(0, -0.3 + 0.12, 0.25) @ S(0.026), 10, 6); obj('elf_' + nm + '_bell', bm, 'GOLD', j, subd=0)
    # tunic: a smooth flared shape, scalloped hem
    bm = new_bm(); lathe(bm, [(0.0, 0.8), (0.13, 0.79), (0.165, 0.74), (0.19, 0.64), (0.225, 0.52), (0.26, 0.42), (0.285, 0.36), (0.27, 0.345)], 28)
    obj('elf_tunic', bm, 'TUNIC', root)
    bm = new_bm(); uv = bm.loops.layers.uv.active; n = 54; ring_t = []; ring_b = []; ring_i = []
    for i in range(n):
        a = TAU * i / n; dip = 0.055 * (0.5 + 0.5 * math.cos(a * 9))
        ring_t.append(bm.verts.new((0.272 * math.sin(a), 0.39, 0.272 * math.cos(a))))
        ring_b.append(bm.verts.new((0.3 * math.sin(a), 0.335 - dip, 0.3 * math.cos(a))))
        ring_i.append(bm.verts.new((0.265 * math.sin(a), 0.345 - dip, 0.265 * math.cos(a))))
    for i in range(n):
        i2 = (i + 1) % n
        bm.faces.new((ring_t[i], ring_t[i2], ring_b[i2], ring_b[i])); bm.faces.new((ring_b[i], ring_b[i2], ring_i[i2], ring_i[i]))
    obj('elf_hem', bm, 'TRIM', root)
    bm = new_bm(); torus(bm, T(0, 0.5, 0) @ R('X', math.pi / 2), 0.205, 0.03, 32, 8); obj('elf_belt', bm, 'BELT', root)
    bm = new_bm(); cube(bm, T(0, 0.5, 0.235) @ S(0.1, 0.075, 0.03))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.008, segments=2, affect='EDGES'); obj('elf_buckle', bm, 'GOLD', root, subd=0)
    # pointy collar: 8 petals
    bm = new_bm()
    for i in range(8):
        a = TAU * i / 8
        sphere(bm, T(0, 0.75, 0) @ R('Y', a) @ T(0, 0, 0.13) @ R('X', 0.75) @ S(0.075, 0.018, 0.12), 12, 6)
    obj('elf_collar', bm, 'TRIM', root)
    # head joint (the game adds the face sphere here), ears, nose, floppy hat
    head = empty('elf_head', (0, 0.9, 0), root)
    bm = new_bm()
    for side in (-1, 1):
        pts = [Vector((side * (0.15 + 0.2 * t), 0.01 + 0.09 * t * t, -0.01 - 0.03 * t)) for t in [i / 8 for i in range(9)]]
        tube(bm, pts, lambda t: 0.055 * (1 - t) ** 0.8 + 0.004, 10)
    obj('elf_ears', bm, 'SKIN', head)
    bm = new_bm(); sphere(bm, T(0, -0.01, 0.19) @ S(0.038, 0.034, 0.03), 12, 8); obj('elf_nose', bm, 'NOSE', head)
    hat = empty('elf_hat', (0, 0.12, 0), head)
    bm = new_bm(); torus(bm, R('X', math.pi / 2), 0.178, 0.045, 32, 10); obj('elf_brim', bm, 'BRIM', hat)
    # floppy cone that droops backward at the tip
    prof = []; K = 14
    for k in range(K + 1):
        t = k / K; prof.append((0.18 * (1 - t) ** 1.1 + 0.006, 0.5 * t))
    bm = new_bm(); rings = lathe(bm, prof, 24)
    for k, ring in enumerate(rings):
        t = k / K
        for v in ring:
            v.co.z -= 0.22 * t ** 2.2; v.co.y -= 0.12 * t ** 3
    obj('elf_hatcone', bm, 'HAT', hat)
    bm = new_bm(); sphere(bm, T(0, 0.5 - 0.12, -0.22) @ S(0.058), 14, 10); obj('elf_pom', bm, 'POM', hat)
    # arms: sleeves flared at the cuff, fuzzy cuffs, mitten hands
    for side, nm in ((-1, 'armL'), (1, 'armR')):
        j = empty('elf_' + nm, (side * 0.2, 0.7, 0), root)
        bm = new_bm(); lathe(bm, [(0.0, 0.03), (0.05, 0.02), (0.055, -0.05), (0.06, -0.15), (0.072, -0.25), (0.07, -0.265)], 16); obj('elf_' + nm + '_sleeve', bm, 'TUNIC', j)
        bm = new_bm(); torus(bm, T(0, -0.265, 0) @ R('X', math.pi / 2), 0.064, 0.026, 18, 8); obj('elf_' + nm + '_cuff', bm, 'TRIM', j)
        bm = new_bm(); sphere(bm, T(0, -0.33, 0.005) @ S(0.05, 0.058, 0.045), 14, 10); sphere(bm, T(side * -0.035, -0.31, 0.03) @ S(0.02, 0.028, 0.02), 10, 6)
        obj('elf_' + nm + '_hand', bm, 'SKIN', j)
build_elf()

# ================================================================== CHRISTMAS TREE (1 unit tall, the game scales it)
def build_tree():
    root = empty('tree', (60, 0, 0))
    bm = new_bm(); cyl(bm, T(0, 0.1, 0), 0.06, 0.04, 0.2, 14); obj('tree_trunk', bm, 'BARK', root, subd=0)
    tiers = 5
    for i in range(tiers):
        t = i / tiers; rad = 0.36 - t * 0.27; y = 0.16 + i * 0.16; ch = 0.32
        seg = 40
        prof = [(rad * 1.0, 0.0), (rad * 0.98, 0.02), (rad * 0.72, ch * 0.28), (rad * 0.42, ch * 0.6), (rad * 0.15, ch * 0.88), (0.005, ch)]
        bm = new_bm(); rings = lathe(bm, prof, seg, T(0, y, 0))
        for k, ring in enumerate(rings):
            for ii, v in enumerate(ring):
                a = TAU * ii / seg + i
                w = math.sin(a * 9) * (1.0 if k < 2 else 0.4)
                s = 1 + 0.07 * w; v.co.x *= s; v.co.z *= s
                if k < 2: v.co.y += -0.025 * (0.5 + 0.5 * math.cos(a * 9))
        obj('tree_tier%d' % i, bm, 'NEEDLES', root)
        # snow draped over the top of each tier with a wavy edge
        sp = [(rad * 0.62, ch * 0.38), (rad * 0.4, ch * 0.62), (rad * 0.16, ch * 0.89), (0.004, ch + 0.004)]
        bm = new_bm(); rings = lathe(bm, [(r * 1.04, yy + 0.006) for r, yy in sp], seg, T(0, y, 0))
        for ii, v in enumerate(rings[0]):
            a = TAU * ii / seg + i * 2.1
            v.co.y -= 0.035 * max(0, math.sin(a * 5) + 0.3 * math.sin(a * 13)); f = 1 + 0.06 * max(0, math.sin(a * 5)); v.co.x *= f; v.co.z *= f
        obj('tree_snow%d' % i, bm, 'SNOW', root)
build_tree()

# ================================================================== CANDY-CANE LAMP POST
def build_lamp():
    root = empty('lamp', (62, 0, 0))
    pts = [Vector((0, y, 0)) for y in [i * 0.2 for i in range(17)]]
    for k in range(1, 17):
        a = math.pi * k / 16; pts.append(Vector((0.3 - 0.3 * math.cos(a), 3.2 + 0.3 * math.sin(a), 0)))
    pts.append(Vector((0.6, 3.12, 0)))
    bm = new_bm(); tube(bm, pts, 0.075, 16, vscale=0.6); obj('lamp_post', bm, 'CANE', root, subd=1)
    bm = new_bm(); cyl(bm, T(0, 0.04, 0), 0.16, 0.13, 0.08, 20); obj('lamp_base', bm, 'LAMPGREEN', root)
    # lantern: cap, bottom, four little bars
    bm = new_bm(); cyl(bm, T(0.6, 3.1, 0), 0.2, 0.03, 0.16, 16); cyl(bm, T(0.6, 2.72, 0), 0.08, 0.14, 0.05, 16)
    for i in range(4):
        a = TAU * i / 4 + math.pi / 4; cyl(bm, T(0.6 + 0.13 * math.cos(a), 2.91, 0.13 * math.sin(a)), 0.012, 0.012, 0.36, 6)
    obj('lamp_lantern', bm, 'LAMPGREEN', root, subd=0)
build_lamp()

# ================================================================== SNOWMAN
def build_snowman():
    root = empty('snowman', (64, 0, 0))
    bm = new_bm()
    for r, y in ((0.55, 0.5), (0.41, 1.24), (0.29, 1.8)):
        vs = sphere(bm, T(0, y, 0) @ S(r, r * 0.95, r), 24, 16)
        for v in vs:
            d = v.co - Vector((0, y, 0)); n = 1 + 0.03 * math.sin(d.x * 19 + d.z * 7) * math.cos(d.y * 15)
            v.co = Vector((0, y, 0)) + d * n
    obj('snowman_body', bm, 'SNOW', root)
    bm = new_bm()
    for sx in (-1, 1): sphere(bm, T(sx * 0.1, 1.88, 0.255) @ S(0.035), 10, 6)
    for y in (1.12, 1.27, 1.42, 0.62): sphere(bm, T(0, y, (0.41 if y > 1 else 0.55) * 0.98 - 0.005) @ S(0.04), 10, 6)
    for k in range(5):
        a = -0.55 + k * 0.275; sphere(bm, T(math.sin(a) * 0.15, 1.72 - math.cos(a) * 0.03 - 0.0, 0.26) @ S(0.022), 8, 6)
    obj('snowman_coal', bm, 'COAL', root, subd=0)
    bm = new_bm(); tube(bm, [Vector((0, 1.8, 0.27 + 0.05 * i)) + Vector((0, -0.01 * i * i, 0)) for i in range(7)], lambda t: 0.045 * (1 - t) + 0.004, 10); obj('snowman_nose', bm, 'CARROT', root)
    bm = new_bm()
    for sx in (-1, 1):
        a = [Vector((sx * (0.36 + 0.09 * i), 1.3 + 0.05 * i + 0.02 * math.sin(i), 0.02 * i)) for i in range(9)]
        tube(bm, a, 0.022, 6)
        tw = [a[5] + Vector((sx * 0.04 * i, 0.06 * i, 0)) for i in range(4)]; tube(bm, tw, 0.014, 6)
    obj('snowman_arms', bm, 'STICK', root, subd=0)
    bm = new_bm(); cyl(bm, T(0, 2.2, 0), 0.2, 0.21, 0.36, 24); cyl(bm, T(0, 2.03, 0), 0.32, 0.32, 0.035, 28); obj('snowman_hat', bm, 'TOPHAT', root, subd=0)
    bm = new_bm(); cyl(bm, T(0, 2.07, 0), 0.212, 0.212, 0.06, 24, cap=False); obj('snowman_band', bm, 'SCARF', root, subd=0)
    bm = new_bm(); torus(bm, T(0, 1.55, 0) @ R('X', math.pi / 2), 0.27, 0.075, 28, 10)
    tube(bm, [Vector((0.15, 1.52 - 0.08 * i, 0.27 + 0.03 * i)) for i in range(6)], lambda t: 0.06, 8)
    obj('snowman_scarf', bm, 'SCARF', root)
build_snowman()

# ================================================================== PRESENT (1x1x1 box from y=0..1; each face uses the whole wrap texture)
def build_present():
    root = empty('present', (66, 0, 0))
    bm = new_bm(); cube(bm, T(0, 0.5, 0))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.025, segments=3, affect='EDGES')
    uv = bm.loops.layers.uv.active
    for f in bm.faces:   # project each face so it shows the whole wrap pattern
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            c = l.vert.co; a, b = [(c.z, c.y), (c.x, c.y), (c.x, c.z)][ax]; l[uv].uv = (a + 0.5, b if ax != 1 else b + 0.5)
    obj('present_box', bm, 'WRAP', root, subd=0)
    bm = new_bm(); cube(bm, T(0, 0.5, 0) @ S(1.012, 1.012, 0.16)); cube(bm, T(0, 0.5, 0) @ S(0.16, 1.012, 1.012)); obj('present_ribbon', bm, 'RIBBON', root, subd=0)
    bow = empty('present_bow', (0, 1.0, 0), root)
    bm = new_bm()
    for s in (-1, 1):
        torus(bm, T(s * 0.13, 0.1, 0) @ R('Z', -s * 0.5) @ S(1, 1, 0.45), 0.12, 0.035, 20, 8)
        tube(bm, [Vector((s * 0.03 * i, -0.005 * i * i, 0.06 * i)) for i in range(5)], lambda t: 0.025, 6)
    sphere(bm, T(0, 0.03, 0) @ S(0.06, 0.045, 0.06), 12, 8)
    obj('present_bowmesh', bm, 'RIBBON', bow)
build_present()

# ================================================================== CRATE (1x1x1 from y=0..1, real boards + snow on top)
def build_crate():
    root = empty('crate', (68, 0, 0))
    bm = new_bm(); cube(bm, T(0, 0.5, 0) @ S(0.94)); obj('crate_core', bm, 'CRATE', root, subd=0)
    bm = new_bm()
    def board(M):
        vs = cube(bm, M)
    for sx in (-1, 1):
        for sz in (-1, 1): board(T(sx * 0.46, 0.5, sz * 0.46) @ S(0.1, 1.0, 0.1))
        for y in (0.05, 0.95): board(T(sx * 0.46, y, 0) @ S(0.1, 0.1, 0.84)); board(T(0, y, sx * 0.46) @ S(0.84, 0.1, 0.1))
    for sz in (-1, 1): board(T(0, 0.5, sz * 0.48) @ R('Z', math.atan2(0.8, 0.8)) @ S(1.05, 0.09, 0.05))
    for sx in (-1, 1): board(T(sx * 0.48, 0.5, 0) @ R('X', math.atan2(0.8, 0.8)) @ S(0.05, 0.09, 1.05))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.012, segments=2, affect='EDGES')
    obj('crate_frame', bm, 'CRATE', root, subd=0)
    bm = new_bm(); vs = cube(bm, T(0, 1.02, 0) @ S(0.98, 0.07, 0.98))
    bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=4, use_grid_fill=True)
    for v in bm.verts:
        if v.co.y > 1.0: v.co.y += 0.03 * (math.sin(v.co.x * 9) * math.cos(v.co.z * 7) + 1)
    obj('crate_snow', bm, 'SNOW', root, subd=2)
build_crate()

# ================================================================== WREATH, KEY, PENCIL, COOKIES, DUST, GLOBE SHARD
def build_small():
    w = empty('wreath', (70, 0, 0))
    bm = new_bm(); torus(bm, Matrix(), 1.3, 0.34, 40, 10); obj('wreath_ring', bm, 'LEAF', w)
    bm = new_bm()
    for i in range(70):
        a = TAU * i / 70 + random.random() * 0.1; b = random.random() * TAU
        p = Vector(((1.3 + 0.36 * math.cos(b)) * math.cos(a), (1.3 + 0.36 * math.cos(b)) * math.sin(a), 0.36 * math.sin(b) + 0.1))
        sphere(bm, T(*p) @ R('Z', a + random.random()) @ R('X', random.random()) @ S(0.22, 0.07, 0.03), 8, 5)
    obj('wreath_leaves', bm, 'LEAF', w, subd=0)
    bm = new_bm()
    for i in range(14):
        a = TAU * i / 14 + 0.2; sphere(bm, T(1.3 * math.cos(a) + 0.1, 1.3 * math.sin(a), 0.42) @ S(0.1), 10, 6)
    obj('wreath_berries', bm, 'BERRY', w)
    bm = new_bm()
    for s in (-1, 1):
        torus(bm, T(s * 0.32, -1.3, 0.45) @ R('Z', -s * 0.4) @ S(1, 1, 0.4), 0.28, 0.08, 20, 8)
        tube(bm, [Vector((s * (0.05 + 0.08 * i), -1.38 - 0.18 * i, 0.45)) for i in range(5)], lambda t: 0.07, 6)
    sphere(bm, T(0, -1.3, 0.45) @ S(0.14, 0.12, 0.1), 12, 8); obj('wreath_bow', bm, 'SCARF', w)

    k = empty('key', (72, 0, 0))
    bm = new_bm(); torus(bm, T(0, 0.3, 0) @ R('X', math.pi / 2) @ R('X', math.pi / 2), 0.15, 0.045, 24, 10)
    cyl(bm, T(0, 0.02, 0), 0.035, 0.035, 0.5, 12)
    for y in (-0.14, -0.22): cube(bm, T(0.075, y, 0) @ S(0.12, 0.05, 0.04))
    torus(bm, T(0, 0.16, 0), 0.05, 0.02, 14, 6)
    obj('key_mesh', bm, 'GOLD', k, subd=0)

    p = empty('pencil', (74, 0, 0))
    bm = new_bm(); cyl(bm, Matrix(), 0.07, 0.07, 0.8, 6); obj('pencil_body', bm, 'PENCIL', p, subd=0)
    bm = new_bm(); cyl(bm, T(0, -0.5, 0) @ R('X', math.pi), 0.07, 0.022, 0.2, 6); obj('pencil_tip', bm, 'WOODTIP', p, subd=0)
    bm = new_bm(); cyl(bm, T(0, -0.635, 0) @ R('X', math.pi), 0.022, 0.002, 0.07, 6); obj('pencil_lead', bm, 'LEAD', p, subd=0)
    bm = new_bm(); cyl(bm, T(0, 0.45, 0), 0.075, 0.075, 0.1, 20)
    for y in (0.42, 0.48): torus(bm, T(0, y, 0) @ R('X', math.pi / 2), 0.076, 0.008, 20, 6)
    obj('pencil_ferrule', bm, 'FERRULE', p, subd=0)
    bm = new_bm(); lathe(bm, [(0, 0.5), (0.07, 0.5), (0.07, 0.58), (0.06, 0.615), (0, 0.62)], 20); obj('pencil_eraser', bm, 'ERASER', p)

    c = empty('cookies', (76, 0, 0))
    bm = new_bm(); lathe(bm, [(0, 0.005), (0.2, 0.005), (0.27, 0.03), (0.29, 0.04), (0.27, 0.035), (0.2, 0.015), (0, 0.015)], 32); obj('cookies_plate', bm, 'PLATE', c)
    bm = new_bm(); chips = new_bm()
    for i in range(4):
        a = i * 2.1; x, z, y = math.cos(a) * 0.1, math.sin(a) * 0.1, 0.035 + i * 0.026
        if i == 3: x, z = 0.02, -0.02
        sphere(bm, T(x, y, z) @ R('X', 0.15 * (i - 1.5)) @ S(0.09, 0.016, 0.09), 20, 8)
        for k2 in range(6): b = random.random() * TAU; rr = random.random() * 0.065; sphere(chips, T(x + math.cos(b) * rr, y + 0.014, z + math.sin(b) * rr) @ S(0.013, 0.008, 0.013), 6, 4)
    obj('cookies_cookies', bm, 'COOKIE', c); obj('cookies_chips', chips, 'CHIP', c, subd=0)
    bm = new_bm(); lathe(bm, [(0, 0.03), (0.05, 0.03), (0.062, 0.26), (0.058, 0.26), (0.046, 0.04), (0, 0.04)], 20, T(0.16, 0, -0.1)); obj('cookies_glass', bm, 'GLASS', c)
    bm = new_bm(); lathe(bm, [(0, 0.04), (0.046, 0.04), (0.057, 0.2), (0, 0.2)], 20, T(0.16, 0, -0.1)); obj('cookies_milk', bm, 'MILK', c)

    d = empty('dustpile', (78, 0, 0))
    bm = new_bm(); rings = lathe(bm, [(0, 0), (0.32, 0), (0.3, 0.03), (0.22, 0.1), (0.12, 0.17), (0.04, 0.21), (0, 0.22)], 24)
    for ring in rings:
        for v in ring: v.co.y *= 1 + 0.15 * math.sin(v.co.x * 23) * math.cos(v.co.z * 19)
    obj('dustpile_heap', bm, 'DUST', d)
    bm = new_bm()
    for i in range(14):
        a = random.random() * TAU; rr = random.random() * 0.22; y = 0.2 * (1 - rr / 0.3)
        r = bmesh.ops.create_icosphere(bm, subdivisions=0, radius=0.03, calc_uvs=True); xf(bm, r['verts'], T(math.cos(a) * rr, y, math.sin(a) * rr) @ R('X', random.random() * 3))
    obj('dustpile_gems', bm, 'GOLD', d, subd=0, smooth=False)

    g = empty('globeshard', (80, 0, 0))
    bm = new_bm(); r = bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=0.5, calc_uvs=True)
    for f in list(bm.faces):
        cc = f.calc_center_median()
        if not (cc.z > 0.05 and cc.x > -0.25 + 0.2 * math.sin(cc.y * 9) and cc.x < 0.3 and cc.y > -0.3): bm.faces.remove(f)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    sol = bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=0.03)
    xf(bm, bm.verts, T(0, 0.45, 0))
    obj('globeshard_glass', bm, 'GLASS', g, subd=0)
build_small()

# ================================================================== BAKED TEXTURES
scn.render.engine = 'CYCLES'; scn.cycles.samples = 1; scn.cycles.device = 'CPU'; scn.cycles.use_denoising = False
scn.render.bake.margin = 0
class NB:
    """tiny shader-node builder"""
    def __init__(s, nt): s.nt = nt; s.x = 0
    def n(s, typ, *ins, **props):
        nd = s.nt.nodes.new(typ); s.x += 200; nd.location = (s.x, 0)
        for k, v in props.items(): setattr(nd, k, v)
        for i, v in enumerate(ins):
            if v is None: continue
            s.set(nd.inputs[i], v)
        return nd
    def set(s, sock, v):
        if isinstance(v, bpy.types.NodeSocket): s.nt.links.new(v, sock)
        elif isinstance(v, bpy.types.Node): s.nt.links.new(v.outputs[0], sock)
        else:
            dv = sock.default_value
            if hasattr(dv, '__len__'):
                n = len(dv)
                if not isinstance(v, (tuple, list)): v = (v,) * min(n, 3)
                v = tuple(v) + (1.0,) * (n - len(v)) if len(v) < n else tuple(v)[:n]
            sock.default_value = v
    def m(s, op, a, b=0.0, c=0.0): return s.n('ShaderNodeMath', a, b, c, operation=op).outputs[0]
    def smooth(s, v, a, b):  # smoothstep(a, b, v)
        return s.n('ShaderNodeMapRange', v, a, b, 0.0, 1.0, interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(s, f, a, b): return s.n('ShaderNodeMixRGB', f, a, b).outputs[0]
    def ramp(s, f, stops):
        nd = s.n('ShaderNodeValToRGB', f); el = nd.color_ramp.elements
        el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1); el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
        for p, c in stops[1:-1]: e = el.new(p); e.color = (*c, 1)
        return nd.outputs[0]
    def torus4(s, uv, ru, rv, off=0.0):
        """seamless coords: (ru cos 2pi u, ru sin 2pi u, rv cos 2pi v) + w = rv sin 2pi v"""
        sep = s.n('ShaderNodeSeparateXYZ', uv)
        au = s.m('MULTIPLY', sep.outputs[0], TAU); av = s.m('MULTIPLY', sep.outputs[1], TAU)
        x = s.m('ADD', s.m('MULTIPLY', s.m('COSINE', au), ru), off); y = s.m('MULTIPLY', s.m('SINE', au), ru)
        z = s.m('MULTIPLY', s.m('COSINE', av), rv); w = s.m('MULTIPLY', s.m('SINE', av), rv)
        return s.n('ShaderNodeCombineXYZ', x, y, z).outputs[0], w
    def noise4(s, uv, ru, rv, detail=4.0, rough=0.5, dist=0.0, off=0.0):
        v, w = s.torus4(uv, ru, rv, off)
        nd = s.n('ShaderNodeTexNoise', noise_dimensions='4D'); s.set(nd.inputs['Vector'], v); s.set(nd.inputs['W'], w)
        nd.inputs['Scale'].default_value = 1.0; nd.inputs['Detail'].default_value = detail; nd.inputs['Roughness'].default_value = rough; nd.inputs['Distortion'].default_value = dist
        return nd
    def voronoi4(s, uv, r, feature='F1'):
        v, w = s.torus4(uv, r, r)
        nd = s.n('ShaderNodeTexVoronoi', voronoi_dimensions='4D', feature=feature); s.set(nd.inputs['Vector'], v); s.set(nd.inputs['W'], w)
        nd.inputs['Scale'].default_value = 1.0; return nd

def bake_texture(name, size, build):
    """build(nb, uv) -> (color socket, height socket). Bakes a colour map and a tangent-space normal map."""
    bpy.ops.mesh.primitive_plane_add(size=2); pl = bpy.context.active_object; pl.name = 'bake_' + name
    m = bpy.data.materials.new('bake_' + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); pl.data.materials.append(m)
    nb = NB(nt); uv = nb.n('ShaderNodeTexCoord').outputs['UV']
    col, height, bump = build(nb, uv)
    outn = nb.n('ShaderNodeOutputMaterial')
    imgs = {}
    for kind in ('color', 'normal'):
        img = bpy.data.images.new(name + '_' + kind, size, size, alpha=False)
        if kind == 'normal': img.colorspace_settings.name = 'Non-Color'
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img
        for nd in nt.nodes: nd.select = False
        tn.select = True; nt.nodes.active = tn
        if kind == 'color':
            em = nb.n('ShaderNodeEmission', col, 1.0); nt.links.new(em.outputs[0], outn.inputs['Surface'])
            bpy.ops.object.bake(type='EMIT')
        else:
            bp = nb.n('ShaderNodeBump', 1.0, bump, height)
            ps = nb.n('ShaderNodeBsdfPrincipled'); nt.links.new(bp.outputs[0], ps.inputs['Normal']); nt.links.new(ps.outputs[0], outn.inputs['Surface'])
            bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT')
        img.file_format = 'JPEG'
        if os.environ.get('SNP_TEXDIR'): img.save_render(os.path.join(os.environ['SNP_TEXDIR'], img.name + '.jpg'))
        img.pack()
        imgs[kind] = img
        nt.nodes.remove(tn)
    bpy.data.objects.remove(pl)
    # a swatch the game reads the two textures from
    sw = bpy.data.materials.new('TEX_' + name); sw.use_nodes = True; snt = sw.node_tree; bsdf = snt.nodes['Principled BSDF']
    ci = snt.nodes.new('ShaderNodeTexImage'); ci.image = imgs['color']; snt.links.new(ci.outputs[0], bsdf.inputs['Base Color'])
    ni = snt.nodes.new('ShaderNodeTexImage'); ni.image = imgs['normal']; nm = snt.nodes.new('ShaderNodeNormalMap'); snt.links.new(ni.outputs[0], nm.inputs['Color']); snt.links.new(nm.outputs[0], bsdf.inputs['Normal'])
    bm = new_bm(); cube(bm, S(0.1)); MATS['TEX_' + name] = sw; obj('tex_' + name, bm, 'TEX_' + name, subd=0, loc=(90 + len(MATS) * 0.3, 0, 0))
    print('NORTHPOLE baked', name)

def tex_redwood(nb, uv):
    sep = nb.n('ShaderNodeSeparateXYZ', uv); P = nb.m('MULTIPLY', sep.outputs[0], 8.0)
    pid = nb.m('FLOOR', P); f = nb.m('FRACT', P)
    gap = nb.m('MULTIPLY', nb.smooth(f, 0.0, 0.04), nb.smooth(nb.m('SUBTRACT', 1.0, f), 0.0, 0.04))   # 1 on the board, 0 in the gaps
    rnd = nb.n('ShaderNodeTexWhiteNoise', None, pid, noise_dimensions='1D')
    rv = rnd.inputs['W']; nb.set(rv, pid); pr = rnd.outputs['Value']
    grain = nb.noise4(uv, 26.0, 0.7, 5.0, 0.6, 1.5, off=0.0)
    rings = nb.m('FRACT', nb.m('MULTIPLY', grain.outputs['Fac'], 9.0))
    base = nb.ramp(rings, [(0.0, (0.30, 0.025, 0.02)), (0.5, (0.55, 0.05, 0.035)), (1.0, (0.36, 0.03, 0.02))])
    bright = nb.m('ADD', 0.8, nb.m('MULTIPLY', pr, 0.4))
    col = nb.n('ShaderNodeMixRGB', 1.0, base, nb.n('ShaderNodeCombineXYZ', bright, bright, bright).outputs[0], blend_type='MULTIPLY').outputs[0]
    wear = nb.smooth(nb.noise4(uv, 2.2, 2.2, 6.0, 0.65).outputs['Fac'], 0.6, 0.68)
    col = nb.mix(nb.m('MULTIPLY', wear, 0.85), col, (0.28, 0.16, 0.08))
    col = nb.mix(gap, (0.03, 0.005, 0.004), col)
    h = nb.m('ADD', nb.m('MULTIPLY', gap, 0.8), nb.m('MULTIPLY', rings, 0.06))
    h = nb.m('SUBTRACT', h, nb.m('MULTIPLY', wear, 0.08))
    return col, h, 0.025
def tex_cobble(nb, uv):
    vo = nb.voronoi4(uv, 1.25, 'F1'); ve = nb.voronoi4(uv, 1.25, 'DISTANCE_TO_EDGE')
    edge = ve.outputs['Distance']; stone = nb.smooth(edge, 0.03, 0.09)
    cellc = nb.n('ShaderNodeSeparateColor', vo.outputs['Color']).outputs[0]
    spk = nb.noise4(uv, 14.0, 14.0, 6.0, 0.6).outputs['Fac']
    tone = nb.m('ADD', nb.m('MULTIPLY', cellc, 0.18), nb.m('MULTIPLY', spk, 0.12))
    sc = nb.ramp(tone, [(0.0, (0.12, 0.13, 0.16)), (0.15, (0.2, 0.21, 0.25)), (0.3, (0.3, 0.29, 0.3))])
    dome = nb.smooth(edge, 0.0, 0.3)
    sc = nb.mix(nb.m('MULTIPLY', dome, 0.35), sc, (0.42, 0.43, 0.48))
    snowy = nb.smooth(nb.noise4(uv, 3.0, 3.0, 5.0, 0.6).outputs['Fac'], 0.48, 0.6)
    grout = nb.mix(snowy, (0.12, 0.12, 0.13), (0.82, 0.87, 0.94))
    col = nb.mix(stone, grout, sc)
    frost = nb.m('MULTIPLY', nb.smooth(nb.noise4(uv, 6.0, 6.0, 4.0, 0.6).outputs['Fac'], 0.58, 0.7), 0.7)
    col = nb.mix(frost, col, (0.86, 0.9, 0.96))
    h = nb.m('ADD', nb.m('MULTIPLY', stone, nb.m('ADD', 0.5, nb.m('MULTIPLY', dome, 0.5))), nb.m('MULTIPLY', spk, 0.05))
    return col, h, 0.06
def tex_snow(nb, uv):
    n1 = nb.noise4(uv, 3.0, 3.0, 6.0, 0.55).outputs['Fac']; n2 = nb.noise4(uv, 20.0, 20.0, 3.0, 0.5).outputs['Fac']
    col = nb.ramp(nb.m('ADD', nb.m('MULTIPLY', n1, 0.7), nb.m('MULTIPLY', n2, 0.3)), [(0.3, (0.7, 0.78, 0.9)), (0.55, (0.9, 0.93, 0.97)), (0.7, (0.97, 0.98, 1.0))])
    sp = nb.smooth(nb.noise4(uv, 90.0, 90.0, 0.0, 0.5).outputs['Fac'], 0.7, 0.75)
    col = nb.mix(sp, col, (1, 1, 1))
    h = nb.m('ADD', nb.m('MULTIPLY', n1, 1.0), nb.m('MULTIPLY', n2, 0.25))
    return col, h, 0.04
def tex_crate(nb, uv):
    sep = nb.n('ShaderNodeSeparateXYZ', uv); P = nb.m('MULTIPLY', sep.outputs[1], 5.0); f = nb.m('FRACT', P)
    gap = nb.m('MULTIPLY', nb.smooth(f, 0.0, 0.05), nb.smooth(nb.m('SUBTRACT', 1.0, f), 0.0, 0.05))
    grain = nb.noise4(uv, 0.8, 22.0, 5.0, 0.6, 1.2)
    rings = nb.m('FRACT', nb.m('MULTIPLY', grain.outputs['Fac'], 7.0))
    col = nb.ramp(rings, [(0.0, (0.25, 0.13, 0.05)), (0.5, (0.45, 0.26, 0.11)), (1.0, (0.3, 0.16, 0.06))])
    col = nb.mix(gap, (0.05, 0.025, 0.01), col)
    return col, nb.m('ADD', nb.m('MULTIPLY', gap, 0.7), nb.m('MULTIPLY', rings, 0.08)), 0.025
def tex_brick(nb, uv):
    br = nb.n('ShaderNodeTexBrick', uv, (0.42, 0.08, 0.05), (0.3, 0.06, 0.04), (0.78, 0.75, 0.7), 1.0, 0.012, 0.3, 0.0, 0.25, 0.125)
    n = nb.noise4(uv, 8.0, 8.0, 5.0, 0.6).outputs['Fac']
    col = nb.mix(nb.m('MULTIPLY', n, 0.35), br.outputs['Color'], (0.2, 0.05, 0.03))
    return col, nb.m('SUBTRACT', 1.0, br.outputs['Fac']), 0.03
def tex_fabric(nb, uv):
    sep = nb.n('ShaderNodeSeparateXYZ', uv)
    a = nb.m('SINE', nb.m('MULTIPLY', sep.outputs[0], TAU * 64)); b = nb.m('SINE', nb.m('MULTIPLY', sep.outputs[1], TAU * 64))
    weave = nb.m('MULTIPLY', nb.m('ADD', a, b), 0.25)
    fuzz = nb.noise4(uv, 30.0, 30.0, 6.0, 0.7).outputs['Fac']
    h = nb.m('ADD', weave, nb.m('MULTIPLY', fuzz, 0.5))
    col = nb.ramp(nb.m('ADD', 0.5, nb.m('MULTIPLY', nb.m('SUBTRACT', fuzz, 0.5), 0.8)), [(0.0, (0.82, 0.82, 0.82)), (1.0, (1, 1, 1))])
    return col, h, 0.012

for nm, size, fn in (('redwood', 1024, tex_redwood), ('cobble', 1024, tex_cobble), ('snow', 1024, tex_snow), ('crate', 512, tex_crate), ('brick', 512, tex_brick), ('fabric', 512, tex_fabric)):
    bake_texture(nm, size, fn)

# ------------------------------------------------------------------ export
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                          export_image_format='JPEG', export_materials='EXPORT', export_texcoords=True, export_normals=True)
print('NORTHPOLE wrote', out, len(OBJS), 'objects')
