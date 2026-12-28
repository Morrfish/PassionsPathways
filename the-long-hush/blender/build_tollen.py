"""THE LONG HUSH: giant 1, "Old Tollen, the Walking Belfry" (blockout quality, rigged and animated).

Build:   blender -b -P the-long-hush/blender/build_tollen.py              -> models/SK_Tollen.fbx
Render:  add  -- --render                                                 -> renders/*.jpg too

Everything is generated here; nothing is downloaded. The shape is laid out in METRES, then scaled to
CENTIMETRES before animating, because Unreal works in centimetres.
Z is up, the giant faces -Y, its own left is +X.

CONTRACT WITH THE GAME (keep these names):
  bones      root pelvis spine chest neck head upperarm_ forearm_ hand_ thigh_ shin_ foot_ (_l/_r) tower bell
  materials  M_Climb_Heather = the player can hold on here.  M_Hide, M_Stone, M_Brick = no grip.
             M_Bell = the bell to ring.  M_Eye = glows.
  actions    Tollen_Idle, Tollen_Walk (in place, loops), Tollen_Shake, Tollen_Slam
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, Matrix, Euler, Quaternion, noise

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
RENDER = '--render' in sys.argv
CM = 100.0
FPS = 24
R = random.Random(7)
V = Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS

# ------------------------------------------------------------------ skeleton layout (metres)
# name: (parent, head, tail, thickness of the flesh around it)
BONES = {
    'root':   (None,     (0, 0, 0),        (0, 0, 1.5),     0),
    'pelvis': ('root',   (0, 7.0, 8.2),    (0, 3.8, 9.0),   3.7),
    'spine':  ('pelvis', (0, 3.8, 9.0),    (0, 0.2, 10.6),  4.2),
    'chest':  ('spine',  (0, 0.2, 10.6),   (0, -5.0, 11.8), 4.6),
    'neck':   ('chest',  (0, -5.0, 11.8),  (0, -8.4, 11.0), 2.5),
    'head':   ('neck',   (0, -8.4, 11.0),  (0, -12.4, 9.4), 2.2),
    'tower':  ('chest',  (0, -0.6, 14.6),  (0, -0.2, 21.5), 0),
    'bell':   ('tower',  (0, -0.3, 20.6),  (0, -0.35, 18.0), 0),
}
for s, x in (('l', 1), ('r', -1)):
    BONES.update({
        'upperarm_' + s: ('chest',         (5.0 * x, -4.0, 11.6), (7.4 * x, -3.2, 6.8), 2.5),
        'forearm_' + s:  ('upperarm_' + s, (7.4 * x, -3.2, 6.8),  (6.9 * x, -6.0, 2.4), 2.2),
        'hand_' + s:     ('forearm_' + s,  (6.9 * x, -6.0, 2.4),  (6.8 * x, -8.2, 1.2), 2.0),
        'thigh_' + s:    ('pelvis',        (3.4 * x, 6.8, 7.8),   (4.5 * x, 4.6, 4.3),  2.5),
        'shin_' + s:     ('thigh_' + s,    (4.5 * x, 4.6, 4.3),   (4.4 * x, 7.0, 1.6),  1.7),
        'foot_' + s:     ('shin_' + s,     (4.4 * x, 7.0, 1.6),   (4.4 * x, 4.2, 0.7),  1.4),
    })

# ------------------------------------------------------------------ materials (colour lives in vertex colours)
def material(name, rough=0.95, metal=0.0, glow=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    vc = m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    m.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color'])
    if glow:
        b.inputs['Emission Color'].default_value = (*glow, 1)
        b.inputs['Emission Strength'].default_value = 1.6
    return m

MATS = {n: material(n, **k) for n, k in {
    'M_Hide': {}, 'M_Climb_Heather': {}, 'M_Stone': {}, 'M_Brick': {},
    'M_Bell': dict(rough=0.45, metal=0.75), 'M_Eye': dict(glow=(1.0, 0.40, 0.06))}.items()}

def lerp(a, b, t):
    t = max(0, min(1, t)); return tuple(p + (q - p) * t for p, q in zip(a, b))

def n3(p, s, seed=0):
    return noise.fractal(V(p) * s + V((seed * 13.7, seed * 5.1, seed * 9.3)), 1.0, 2.0, 4)

def finish(name, bm, mat, colour, weights):
    """bmesh -> object with one material, vertex colours from colour(co, normal) and weights(co) -> {bone: w}"""
    bm.normal_update()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    if mat: me.materials.append(MATS[mat])
    col = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for v in me.vertices: col.data[v.index].color = (*colour(v.co, v.normal), 1)
    apply_weights(ob, weights)
    return ob

def apply_weights(ob, weights):
    for v in ob.data.vertices:
        for b, w in weights(v.co).items():
            g = ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)
            g.add([v.index], w, 'REPLACE')

# ------------------------------------------------------------------ flesh weights: nearest bones win
FLESH = [(n, V(h), V(t), r) for n, (p, h, t, r) in BONES.items() if r]

def seg_dist(p, a, b):
    d = b - a; t = max(0, min(1, (p - a).dot(d) / d.length_squared))
    return (p - (a + d * t)).length

def flesh_weights(p):
    c = []
    for n, a, b, r in FLESH:
        if n[-2:] == '_l' and p.x < -0.5 or n[-2:] == '_r' and p.x > 0.5: continue
        c.append((seg_dist(p, a, b) / r, n))
    c.sort(); lo = c[0][0]
    w = {n: math.exp(-((d - lo) / 0.28) ** 2) for d, n in c[:4]}
    w = {n: x for n, x in w.items() if x > 0.02}; s = sum(w.values())
    return {n: x / s for n, x in w.items()}

def rigid(bone): return lambda p: {bone: 1.0}

# ------------------------------------------------------------------ body: blobs -> one skin
def blob(bm, c, r, rot=None):
    m = Matrix.Translation(V(c)) @ (rot.to_matrix().to_4x4() if rot else Matrix()) @ Matrix.Diagonal((*r, 1))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=m)

def limb(bm, a, b, ra, rb, n=7):
    a, b = V(a), V(b)
    for i in range(n):
        t = i / (n - 1); r = ra + (rb - ra) * t; blob(bm, a.lerp(b, t), (r, r, r))

bm = bmesh.new()
blob(bm, (0, 6.6, 8.6), (3.9, 3.9, 3.6)); blob(bm, (0, 3.0, 9.2), (4.4, 4.6, 3.9))
blob(bm, (0, -2.4, 11.2), (5.5, 4.8, 4.4)); blob(bm, (0, -0.8, 13.6), (4.2, 4.6, 2.7))
limb(bm, (0, -5, 11.8), (0, -8.6, 11.0), 3.1, 2.3)
blob(bm, (0, -9.8, 10.7), (2.2, 2.5, 2.1)); blob(bm, (0, -11.8, 9.5), (1.6, 1.7, 1.25)); blob(bm, (0, -11.3, 8.6), (1.3, 1.5, 0.8))
for x in (1, -1):
    limb(bm, (5.0*x, -4, 11.6), (7.4*x, -3.2, 6.8), 2.9, 1.9); limb(bm, (7.4*x, -3.2, 6.8), (6.9*x, -6.0, 2.6), 2.1, 1.75)
    blob(bm, (6.9*x, -7.0, 1.7), (2.1, 2.1, 1.6))
    for i in range(4): blob(bm, ((5.6 + i*0.9)*x, -8.6 + abs(i-1.5)*0.25, 0.95), (0.55, 0.95, 0.9))
    limb(bm, (3.4*x, 6.8, 7.8), (4.5*x, 4.6, 4.3), 2.7, 1.8); limb(bm, (4.5*x, 4.6, 4.3), (4.4*x, 7.0, 1.6), 1.7, 1.25)
    blob(bm, (4.4*x, 5.6, 0.9), (1.6, 2.4, 0.95))
me = bpy.data.meshes.new('tmp'); bm.to_mesh(me); bm.free()
body = bpy.data.objects.new('tmp', me); scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body; body.select_set(True)
m = body.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = 0.3
m = body.modifiers.new('s', 'SMOOTH'); m.factor = 0.5; m.iterations = 7
for md in list(body.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
bm = bmesh.new(); bm.from_mesh(body.data); bpy.data.objects.remove(body); bm.normal_update()
for v in bm.verts:
    v.co += v.normal * (0.34 * n3(v.co, 0.35) + 0.10 * n3(v.co, 1.3, 2))
    v.co.z = max(v.co.z, 0)
bm.normal_update()

def climb_amount(p, n):
    """>0 where heather grows. One readable path: forearm -> shoulder -> back -> tower, and up the hind legs too."""
    k = -1.0
    out = 1 if p.x > 0 else -1
    if p.y < -1.2 and abs(p.x) > 4.2 and p.z < 12:                          # arms: outside and back, not the fists
        k = max(k, 0.9 * n.x * out + 0.6 * n.y - 0.1 if p.z > 2.9 else -1)
    if p.z > 11: k = max(k, 1.3 * n.z - 0.15)                               # shoulders, hump, neck top
    if p.y > 1 and p.z > 8: k = max(k, 1.2 * n.z - 0.2)                     # long back
    if p.y > 3 and 3 < p.z < 10: k = max(k, 0.9 * n.y - 0.25)               # rump and hind legs: the easy way up
    if p.y < -9.6: k = -1                                                   # face stays bare
    return k + 0.22 * n3(p, 0.5, 4)

def hide_col(p, n):
    c = lerp((0.085, 0.075, 0.062), (0.21, 0.19, 0.155), 0.5 + 0.7 * n3(p, 0.6, 1))
    c = lerp(c, (0.10, 0.13, 0.05), 0.9 * n.z + 0.5 * n3(p, 0.4, 3))
    return lerp(c, (0.045, 0.036, 0.03), 0.75 - p.z / 4)

bm.faces.ensure_lookup_table()
spots = []
for f in bm.faces:
    c, n = f.calc_center_median(), f.normal; f.smooth = True
    if climb_amount(c, n) > 0: f.material_index = 1; spots.append((c.copy(), n.copy(), f.calc_area()))
body_col = lambda p, n: lerp(hide_col(p, n), (0.12, 0.085, 0.045), climb_amount(p, n) * 5)
body = finish('Tollen_Body', bm, 'M_Hide', body_col, flesh_weights)
body.data.materials.append(MATS['M_Climb_Heather'])
parts = [body]

from mathutils.bvhtree import BVHTree
tree = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())

# ------------------------------------------------------------------ heather and long grass (the grip surface)
bm = bmesh.new(); tint = bm.verts.layers.float_color.new('t'); own = {}
GOLD, RUST, PLUM, GREEN = (0.50, 0.33, 0.10), (0.33, 0.15, 0.05), (0.23, 0.09, 0.19), (0.15, 0.17, 0.05)
def tuft(p, n, L, w, col):
    down = V((0, 0.35, -1)); lay = (down - n * down.dot(n))
    d = (n * 0.75 + lay * 0.8 + V((R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(-.2, .2)))).normalized()
    side = d.cross(n); side = side.normalized() if side.length > .05 else n.orthogonal().normalized()
    a, b, c = p + side*w, p - side*w, p - n*0.06 + d*w*0.7
    mid = p + d*L*0.55; tip = p + d*L*0.95 + V((0, 0, -0.32*L))
    vs = [bm.verts.new(q) for q in (a, b, c, mid + side*w*.7, mid - side*w*.7, mid + n*w*.6, tip)]
    for v, k in zip(vs, (.3, .3, .3, .8, .8, .85, 1.25)): v[tint] = (*[x*k for x in col], 1)
    for f in ((0,1,4,3), (1,2,5,4), (2,0,3,5), (3,4,6), (4,5,6), (5,3,6)): bm.faces.new([vs[i] for i in f])
for c, n, area in spots:
    for _ in range(3 if c.z < 12.6 or abs(c.x) > 2.6 or abs(c.y + .6) > 2.6 else 0):
        if R.random() > area / 0.075: continue
        p = c + V((R.uniform(-.17, .17), R.uniform(-.17, .17), R.uniform(-.17, .17)))
        hit = tree.find_nearest(p)
        if hit[0]: p = hit[0]
        k = n3(p, 0.28, 8)
        col = lerp(GOLD, RUST, 0.5 + 1.2 * n3(p, 0.45, 6)); col = lerp(col, GREEN, 0.35 + n3(p, 0.7, 9))
        if k > 0.12 and R.random() < 0.75: col = lerp(PLUM, (0.40, 0.21, 0.34), R.random())
        tuft(p, n, R.uniform(0.55, 1.15) * (1.25 if c.y < -4 and c.z > 11 else 1), R.uniform(0.07, 0.12), col)
tcols = [tuple(v[tint])[:3] for v in bm.verts]
it = iter(tcols)
parts.append(finish('Tollen_Heather', bm, 'M_Climb_Heather', lambda p, n: next(it), flesh_weights))

# ------------------------------------------------------------------ rock: outcrops growing out of the hide
def rock(bm, c, r, rot, seed, cuts=3):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=2)
    bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=cuts, use_grid_fill=True)
    m = Matrix.Translation(V(c)) @ rot.to_matrix().to_4x4()
    for v in b.verts:
        q = v.co.lerp(v.co.normalized() * 1.25, 0.42)
        q = V((q.x*r[0], q.y*r[1], q.z*r[2]))
        q += V((n3(q, .8, seed), n3(q, .8, seed+1), n3(q, .8, seed+2))) * 0.30 * min(r) ** .5
        v.co = m @ q
    t = bpy.data.meshes.new('rock'); b.to_mesh(t); b.free(); bm.from_mesh(t); bpy.data.meshes.remove(t)

def stone_col(p, n):
    c = lerp((0.17, 0.17, 0.16), (0.36, 0.35, 0.31), 0.5 + 0.8 * n3(p, 0.9, 11))
    c = lerp(c, (0.42, 0.33, 0.10), 3 * n3(p, 1.7, 12) - 0.9)               # lichen
    return lerp(c, (0.10, 0.15, 0.045), 1.5 * n.z - 0.9 + n3(p, 0.8, 13))   # moss on top

def rocks(name, bone, items):
    bm = bmesh.new()
    for i, (c, r, e) in enumerate(items): rock(bm, c, r, Euler([math.radians(q) for q in e]), i * 3 + len(name))
    parts.append(finish(name, bm, 'M_Stone', stone_col, rigid(bone)))

# face: a cracked standing-stone mask with a long split brow, no beard, no horns
rocks('Stone_Head', 'head', [((0, -11.6, 11.1), (1.75, .55, 1.5), (-38, 0, 4)), ((1.45, -11.3, 9.9), (.45, .95, 1.0), (-10, 12, 14)),
      ((-1.45, -11.3, 9.9), (.45, .95, 1.0), (-10, -12, -14)), ((0.1, -13.1, 9.7), (.85, .5, .75), (-20, 0, -6)), ((0, -12.1, 8.2), (1.05, .8, .4), (8, 0, 0))])
rocks('Stone_Chest', 'chest', [((1.9, -6.4, 9.6), (1.7, .7, 1.7), (28, 0, 22)), ((-2.0, -6.3, 9.3), (1.8, .7, 1.5), (28, 0, -24)), ((0, -4.9, 7.6), (1.8, 1.4, .7), (20, 0, 0)),
      ((3.7, 1.3, 14.0), (1.3, 1.0, .9), (10, 24, 30)), ((-3.8, .6, 14.1), (1.2, 1.4, .8), (0, -24, 10)), ((2.6, -4.2, 14.7), (1.0, .8, .9), (-16, 14, 40))])
rocks('Stone_Pelvis', 'pelvis', [((3.0, 8.2, 10.6), (1.2, 1.0, .8), (-20, 26, 0)), ((-2.6, 9.0, 10.5), (1.0, 1.1, .7), (-24, -20, 0))])
for s, x in (('l', 1), ('r', -1)):
    rocks('Stone_Hand_' + s, 'hand_' + s, [((6.9*x, -7.1, 3.0), (1.6, 1.4, .5), (-24, 0, 6*x)), ((8.3*x, -7.0, 1.9), (.5, 1.3, 1.0), (0, 14*x, 0))])
    rocks('Stone_Fore_' + s, 'forearm_' + s, [((7.1*x, -6.5, 4.9), (1.35, .6, 1.5), (-26, 0, 0))])
    rocks('Stone_Arm_' + s, 'upperarm_' + s, [((6.1*x, -6.4, 10.1), (1.5, .65, 1.6), (6, -14*x, 22*x))])
    rocks('Stone_Foot_' + s, 'foot_' + s, [((4.4*x, 4.0, 1.3), (1.3, .6, .7), (-20, 0, 0))])
    rocks('Stone_Shin_' + s, 'shin_' + s, [((4.7*x, 3.4, 4.2), (1.15, .5, 1.1), (10, 0, 8*x))])

bm = bmesh.new()
mask = BVHTree.FromObject(next(o for o in parts if o.name == 'Stone_Head'), bpy.context.evaluated_depsgraph_get())
for x in (1, -1):                                        # set into whatever stone is in front, found from outside
    hit = mask.ray_cast(V((0.8*x, -20, 10.55)), V((0, 1, 0)))[0]
    blob(bm, hit + V((0, .03, 0)), (.27, .14, .17))
parts.append(finish('Eyes', bm, 'M_Eye', lambda p, n: (1, .55, .16), rigid('head')))

# ------------------------------------------------------------------ the belfry
TWR = Matrix.Translation((0, -0.6, 14.9)) @ Euler((math.radians(-5), math.radians(6), math.radians(9))).to_matrix().to_4x4()
def brick_col(p, n):
    c = lerp((0.25, 0.20, 0.15), (0.46, 0.38, 0.28), 0.5 + 0.8 * n3(p, 1.1, 21) + 0.25 * n3(p, 5, 22))
    return lerp(c, (0.10, 0.14, 0.04), 1.3 * n.z - 0.8 + 0.9 * n3(p, .9, 23))
bm = bmesh.new()
def block(c, s, jitter=0.05, rz=0):
    m = TWR @ Matrix.Translation(V(c)) @ Matrix.Rotation(rz + R.uniform(-1, 1) * jitter, 4, 'Z') @ Matrix.Diagonal((*[q * (1 + R.uniform(-1, 1) * jitter) for q in s], 1))
    g = bmesh.ops.create_cube(bm, size=1, matrix=m)
    bmesh.ops.bevel(bm, geom=list({e for v in g['verts'] for e in v.link_edges}), offset=0.045, segments=1, affect='EDGES')
W = 2.05
for k in range(4):                                       # wall base, then corner piers, course by course
    z = -0.5 + k * 0.5
    for side in range(4):
        rot = side * math.pi / 2
        for i in range(4):
            q = Matrix.Rotation(rot, 3, 'Z') @ V((-W + (i + .5 + (.25 if k % 2 else -.0)) * (2*W/4), -W, z))
            block(q, (2*W/4 * .97, .62, .48), .04, rot)
TOPS = {(1, 1): 13, (1, -1): 11, (-1, 1): 12, (-1, -1): 6}   # one corner has fallen
for (sx, sy), top in TOPS.items():
    for k in range(top): block((sx*W*.93, sy*W*.93, 1.5 + k * .42), (.84, .84, .41), .07)
for k in range(5):                                       # ledges to stand and rest on
    block((-W + k * W / 2, -W - .32, 1.4), (1.0, .85, .26), .05); block((-W + k * W / 2, W + .32, 1.4), (1.0, .85, .26), .05)
    block((W + .32, -W + k * W / 2, 1.4), (.85, 1.0, .26), .05); block((-W - .32, -W + k * W / 2, 1.4), (.85, 1.0, .26), .05)
def arch(fixed, axis, lo=-1, hi=1, z0=5.0):
    for i in range(9):
        a = math.pi * i / 8; u = math.cos(a) * W * .72
        if not lo * W <= u <= hi * W: continue
        q = (u, fixed, z0 + math.sin(a) * 1.05) if axis == 'x' else (fixed, u, z0 + math.sin(a) * 1.05)
        block(q, (.62, .7, .55) if axis == 'x' else (.7, .62, .55), .08)
arch(W*.93, 'x'); arch(W*.93, 'y'); arch(-W*.93, 'x', lo=.05); arch(-W*.93, 'y', lo=.05)
for q, s in (((0, W*.93, 6.45), (4.3, .8, .42)), ((W*.93, 0, 6.45), (.8, 4.3, .42)), ((0, 0, 6.05), (.34, 4.2, .34)), ((.9, .9, 6.85), (2.2, 2.2, .3)), ((1.1, 1.1, 7.2), (1.4, 1.5, .4)), ((1.3, 1.2, 7.6), (.7, .8, .6))): block(q, s, .03)
parts.append(finish('Belfry', bm, 'M_Brick', brick_col, rigid('tower')))

rocks('Stone_TowerRoots', 'tower', [((2.6, -2.2, 15.0), (.9, .8, .6), (0, 20, 30)), ((-2.5, 1.8, 15.2), (1.0, .8, .6), (10, -10, 60)), ((-2.7, -2.5, 15.1), (.8, .9, .5), (0, 0, 20))])

bm = bmesh.new()                                         # the bell, a lathe
prof = [(0, 0), (.32, -.02), (.55, -.16), (.66, -.5), (.72, -1.0), (.84, -1.5), (1.08, -1.9), (1.2, -2.05), (1.1, -2.08), (.9, -1.8), (.62, -1.0), (.5, -.3), (0, -.2)]
rings = [[bm.verts.new(TWR @ V((r*math.cos(a*math.pi/14), r*math.sin(a*math.pi/14), 5.75 + z))) for a in range(28)] if r else [bm.verts.new(TWR @ V((0, 0, 5.75 + z)))] for r, z in prof]
for A, B in zip(rings, rings[1:]):
    for i in range(28):
        j = (i + 1) % 28
        q = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]
        q = list(dict.fromkeys(q)); bm.faces.new(q).smooth = True
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
limb(bm, TWR @ V((0, 0, 5.4)), TWR @ V((0, 0, 3.65)), .07, .2, 6)
bmesh.ops.create_cube(bm, size=1, matrix=TWR @ Matrix.Translation((0, 0, 5.9)) @ Matrix.Diagonal((.4, .4, .5, 1)))
parts.append(finish('Bell', bm, 'M_Bell', lambda p, n: lerp((0.55, 0.33, 0.11), (0.10, 0.34, 0.27), 0.45 + 1.6 * n3(p, 1.6, 31)), rigid('bell')))

# ------------------------------------------------------------------ join, rig, scale to centimetres
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
body.name = body.data.name = 'SK_Tollen'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.cube_project(cube_size=4.0)                   # 4 m tiles, ready for the ChatGPT textures
bpy.ops.object.mode_set(mode='OBJECT')
body.data.transform(Matrix.Scale(CM, 4))
arm_d = bpy.data.armatures.new('Tollen_Skeleton'); arm = bpy.data.objects.new('Tollen', arm_d); scene.collection.objects.link(arm)
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
for n, (p, h, t, r) in BONES.items():
    b = arm_d.edit_bones.new(n); b.head = V(h) * CM; b.tail = V(t) * CM
    if p: b.parent = arm_d.edit_bones[p]
LIMBS = [(a + s, b + s, c + s) for s in ('_l', '_r') for a, b, c in (('upperarm', 'forearm', 'hand'), ('thigh', 'shin', 'foot'))]
for _, lo, end in LIMBS:                                 # temporary hands-on-the-ground controls
    e = arm_d.edit_bones[end]; b = arm_d.edit_bones.new('IK_' + end)
    b.head, b.tail, b.roll, b.use_deform = e.head, e.tail, e.roll, False
bpy.ops.object.mode_set(mode='OBJECT')
body.parent = arm; body.modifiers.new('Armature', 'ARMATURE').object = arm
P = arm.pose.bones
for b in P: b.rotation_mode = 'QUATERNION'
def constrain():
    for _, lo, end in LIMBS:
        c = P[lo].constraints.new('IK'); c.target = arm; c.subtarget = 'IK_' + end; c.chain_count = 2
        c = P[end].constraints.new('COPY_ROTATION'); c.target = arm; c.subtarget = 'IK_' + end

# ------------------------------------------------------------------ animation, written as functions of time
def world_offset(b, off): b.location = b.bone.matrix_local.to_3x3().inverted() @ (V(off) * CM)
def world_turn(b, x=0, y=0, z=0):
    q = Euler([math.radians(a) for a in (x, y, z)]).to_quaternion(); m = b.bone.matrix_local.to_quaternion()
    b.rotation_quaternion = m.inverted() @ q @ m
S = lambda t, k=1, ph=0: math.sin(2 * math.pi * (k * t + ph))
ease = lambda t: (lambda u: u*u*(3 - 2*u))(max(0, min(1, t)))
def curve(t, keys):
    for (a, x), (b, y) in zip(keys, keys[1:]):
        if t <= b: return x + (y - x) * ease((t - a) / (b - a))
    return keys[-1][1]

def idle(t):
    world_offset(P['pelvis'], (0.12*S(t), 0, -.35 + .12*S(t, 2)))
    world_turn(P['spine'], x=1.0*S(t, 2, .1)); world_turn(P['chest'], x=1.3*S(t, 2, .2), y=1.0*S(t))
    world_turn(P['neck'], z=7*S(t, 1, .1), x=2*S(t, 2)); world_turn(P['head'], z=8*S(t, 1, .02), x=3*S(t, 2, .3)); world_turn(P['bell'], y=4*S(t, 2))
def walk(t):
    stride, duty = 3.4, .68
    for end, ph in (('foot_l', 0), ('hand_l', .22), ('foot_r', .5), ('hand_r', .72)):
        u = (t + ph) % 1
        if u < duty: y, z, a = stride * (u / duty - .5), 0, 0
        else:
            k = (u - duty) / (1 - duty); y = stride * (.5 - ease(k)); z = math.sin(math.pi * k) * (1.7 if 'hand' in end else 1.2); a = 24 * math.sin(math.pi * k)
        world_offset(P['IK_' + end], (0, y, z)); world_turn(P['IK_' + end], x=a)
    world_offset(P['pelvis'], (.35*S(t, 1, .1), 0, -.55 + .22*S(t, 2, .1)))
    world_turn(P['pelvis'], y=2.5*S(t, 1, .1), z=3*S(t, 1, .2)); world_turn(P['chest'], y=-3.5*S(t, 1, -.05), z=-4*S(t, 1, .2), x=1.5*S(t, 2, .3))
    world_turn(P['neck'], x=3*S(t, 2, .15), z=2*S(t)); world_turn(P['head'], x=3*S(t, 2, .05)); world_turn(P['bell'], y=11*S(t, 1, .2), x=5*S(t, 2))
def shake(t):                                            # a warning crouch, then a violent shudder: hold on
    k = curve(t, [(0, 0), (.22, 0), (.34, 1), (.72, 1), (.95, 0), (1, 0)]); w = S(t, 7) * k
    c = curve(t, [(0, 0), (.24, 1), (.75, .8), (1, 0)])
    world_offset(P['pelvis'], (.5*w, 0, -.35 - .9*c)); world_turn(P['pelvis'], y=4*w)
    world_turn(P['spine'], y=6*w); world_turn(P['chest'], y=9*w, z=4*w, x=-3*c)
    world_turn(P['neck'], z=-13*w, x=-8*c); world_turn(P['head'], z=-14*w, y=10*w); world_turn(P['bell'], y=-24*w)
def slam(t):                                             # right fist up, hangs, comes down: then a rest while you climb it
    up = curve(t, [(0, 0), (.34, 1), (.46, 1), (.54, 0), (1, 0)]); hit = curve(t, [(0, 0), (.50, 0), (.56, 1), (.82, 1), (1, 0)])
    fwd = curve(t, [(0, 0), (.4, -1.2), (.54, -3.2), (.82, -3.2), (1, 0)])
    world_offset(P['IK_hand_r'], (1.0*up, fwd, 7.0*up)); world_turn(P['IK_hand_r'], x=-50*up)
    world_offset(P['pelvis'], (.5*up, .5*up - .7*hit, -.35 - .5*hit)); world_turn(P['spine'], x=-6*up + 5*hit)
    world_turn(P['chest'], x=-9*up + 7*hit, z=7*up - 6*hit, y=-5*up); world_turn(P['neck'], x=6*up - 6*hit); world_turn(P['head'], x=8*up); world_turn(P['bell'], x=14*hit*S(t, 6))

CLIPS = [('Tollen_Idle', idle, 144, True), ('Tollen_Walk', walk, 72, True), ('Tollen_Shake', shake, 108, False), ('Tollen_Slam', slam, 108, False)]
bpy.ops.object.mode_set(mode='POSE')
for name, fn, length, loops in CLIPS:
    # pose with the controls, record the solved pose, then key it straight on the real bones
    if arm.animation_data: arm.animation_data.action = None   # or the last clip leaks into frame 0
    constrain(); bpy.context.view_layer.update(); solved = []
    for f in range(length + 1):
        for b in P: b.matrix_basis = Matrix()
        fn(f / length if not loops else (f % length) / length)
        bpy.context.view_layer.update()
        solved.append({b.name: b.matrix.copy() for b in P if not b.name.startswith('IK_')})
    for b in P:
        for c in list(b.constraints): b.constraints.remove(c)
    arm.animation_data_create(); act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act
    last = {}
    for f, pose in enumerate(solved):
        for n, m in pose.items():
            b = P[n]; rest = b.bone.matrix_local
            basis = rest.inverted() @ m if not b.parent else (b.parent.bone.matrix_local.inverted() @ rest).inverted() @ (pose[b.parent.name].inverted() @ m)
            loc, q, _ = basis.decompose()
            if n in last and last[n].dot(q) < 0: q.negate()
            last[n] = q; b.location, b.rotation_quaternion, b.scale = loc, q, (1, 1, 1)
            b.keyframe_insert('location', frame=f); b.keyframe_insert('rotation_quaternion', frame=f)
bpy.ops.object.mode_set(mode='EDIT')
for _, _, end in LIMBS: arm_d.edit_bones.remove(arm_d.edit_bones['IK_' + end])
bpy.ops.object.mode_set(mode='OBJECT')
tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
print(f'TOLLEN tris={tris} verts={len(body.data.vertices)} bones={len(arm_d.bones)} height={max(v.co.z for v in body.data.vertices)/CM:.1f} m')

# ------------------------------------------------------------------ export (scene is in centimetres)
scene.unit_settings.system = 'METRIC'; scene.unit_settings.scale_length = 0.01
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); body.select_set(True)
os.makedirs(os.path.join(ROOT, 'models'), exist_ok=True)
bpy.ops.export_scene.fbx(filepath=os.path.join(ROOT, 'models', 'SK_Tollen.fbx'), use_selection=True, object_types={'ARMATURE', 'MESH'},
    add_leaf_bones=False, bake_anim=True, bake_anim_use_all_actions=True, bake_anim_use_nla_strips=False, bake_anim_simplify_factor=0.3,
    mesh_smooth_type='FACE', colors_type='LINEAR', use_armature_deform_only=True, axis_forward='-Z', axis_up='Y')

# ------------------------------------------------------------------ pictures
if RENDER:
    exec(compile(open(os.path.join(HERE, 'render_tollen.py')).read(), 'render_tollen.py', 'exec'))
