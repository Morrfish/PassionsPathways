# RENAGADE: builds the shared human body (zombies, survivors, Sarah, the boss)
# Run: blender -b -P humanoid.py -- <out.glb>
# Body = Skin modifier over a stick skeleton, smoothed; head is an egg sphere.
# Rigged with an armature and auto weights. Animations: idle, walk, run, shamble,
# sprint (mini zombie), attack, hit, die, carry (holding a gun), hug.
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Quaternion

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/humanoid.glb'

bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

# ---------- skeleton points (Blender: Z up, character faces -Y) ----------
P = {
    'pelvis': (0, 0, 0.98), 'spine': (0, 0, 1.18), 'chest': (0, 0, 1.38), 'neck': (0, 0, 1.56),
    'hip.L': (0.10, 0, 0.94), 'knee.L': (0.115, -0.02, 0.52), 'ankle.L': (0.12, 0.01, 0.09), 'toe.L': (0.13, -0.15, 0.04),
    'sho.L': (0.19, 0, 1.47), 'elb.L': (0.40, 0.01, 1.26), 'wri.L': (0.58, -0.02, 1.07), 'fin.L': (0.65, -0.04, 1.00),
}
for k in list(P):
    if k.endswith('.L'):
        x, y, z = P[k]
        P[k[:-2] + '.R'] = (-x, y, z)
R = {'pelvis': 0.15, 'spine': 0.14, 'chest': 0.17, 'neck': 0.06,
     'hip': 0.085, 'knee': 0.06, 'ankle': 0.045, 'toe': 0.04,
     'sho': 0.065, 'elb': 0.045, 'wri': 0.035, 'fin': 0.03}
EDGES = [('pelvis', 'spine'), ('spine', 'chest'), ('chest', 'neck'),
         ('pelvis', 'hip.L'), ('hip.L', 'knee.L'), ('knee.L', 'ankle.L'), ('ankle.L', 'toe.L'),
         ('pelvis', 'hip.R'), ('hip.R', 'knee.R'), ('knee.R', 'ankle.R'), ('ankle.R', 'toe.R'),
         ('chest', 'sho.L'), ('sho.L', 'elb.L'), ('elb.L', 'wri.L'), ('wri.L', 'fin.L'),
         ('chest', 'sho.R'), ('sho.R', 'elb.R'), ('elb.R', 'wri.R'), ('wri.R', 'fin.R')]

names = list(P)
me = bpy.data.meshes.new('body')
me.from_pydata([P[n] for n in names], [(names.index(a), names.index(b)) for a, b in EDGES], [])
body = bpy.data.objects.new('Body', me)
scn.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
sk = body.modifiers.new('skin', 'SKIN')
sk.use_smooth_shade = True
for i, n in enumerate(names):
    base = n.split('.')[0]
    r = R[base]
    sv = me.skin_vertices[0].data[i]
    if base in ('pelvis',):
        sv.radius = (r * 1.15, r * 0.8)
    elif base in ('chest',):
        sv.radius = (r * 1.15, r * 0.75)
    elif base == 'spine':
        sv.radius = (r, r * 0.75)
    elif base == 'toe':
        sv.radius = (r * 0.9, r * 0.6)
    else:
        sv.radius = (r, r)
me.skin_vertices[0].data[names.index('pelvis')].use_root = True
sub = body.modifiers.new('sub', 'SUBSURF')
sub.levels = 1
bpy.ops.object.modifier_apply(modifier='skin')
bpy.ops.object.modifier_apply(modifier='sub')

# ---------- head ----------
bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.115, location=(0, -0.01, 1.70))
head = bpy.context.active_object
head.name = 'Head'
head.scale = (0.9, 1.0, 1.12)
bpy.ops.object.transform_apply(scale=True)
# nose + brow bump
bm = bmesh.new(); bm.from_mesh(head.data)
for v in bm.verts:
    if v.co.y < -0.08 and abs(v.co.x) < 0.03 and 1.66 < v.co.z < 1.72:
        v.co.y -= 0.018
    if v.co.y < -0.06 and 1.73 < v.co.z < 1.76:
        v.co.y -= 0.01
    if v.co.z < 1.62:  # jaw narrower
        v.co.x *= 0.88
bm.to_mesh(head.data); bm.free()
for f in head.data.polygons:
    f.use_smooth = True

# ---------- armature ----------
arm_data = bpy.data.armatures.new('Rig')
rig = bpy.data.objects.new('Rig', arm_data)
scn.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
def bone(name, a, b, parent=None, connect=False):
    bn = eb.new(name)
    bn.head = Vector(a); bn.tail = Vector(b)
    if parent:
        bn.parent = eb[parent]; bn.use_connect = connect
    return bn
bone('hips', (0, 0, 0.98), (0, 0, 1.18))
bone('spine', (0, 0, 1.18), (0, 0, 1.38), 'hips', True)
bone('chest', (0, 0, 1.38), (0, 0, 1.56), 'spine', True)
bone('neck', (0, 0, 1.56), (0, 0, 1.62), 'chest', True)
bone('head', (0, 0, 1.62), (0, 0, 1.85), 'neck', True)
for s in ('L', 'R'):
    g = lambda k: P[k + '.' + s]
    bone('thigh.' + s, g('hip'), g('knee'), 'hips')
    bone('shin.' + s, g('knee'), g('ankle'), 'thigh.' + s, True)
    bone('foot.' + s, g('ankle'), g('toe'), 'shin.' + s, True)
    bone('upperarm.' + s, g('sho'), g('elb'), 'chest')
    bone('forearm.' + s, g('elb'), g('wri'), 'upperarm.' + s, True)
    bone('hand.' + s, g('wri'), g('fin'), 'forearm.' + s, True)
for b in eb:
    b.roll = 0
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- bind ----------
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
vg = head.vertex_groups.new(name='head')
vg.add([v.index for v in head.data.vertices], 1.0, 'REPLACE')
bpy.ops.object.select_all(action='DESELECT')
head.select_set(True); body.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
body.name = 'Human'

# ---------- materials by region ----------
mats = {}
for n, col in (('Skin', (0.25, 0.4, 0.2, 1)), ('Shirt', (0.4, 0.3, 0.2, 1)), ('Pants', (0.2, 0.22, 0.3, 1)), ('Shoes', (0.1, 0.08, 0.06, 1))):
    m = bpy.data.materials.new(n); m.diffuse_color = col
    m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = col
    mats[n] = m
    body.data.materials.append(m)
order = ['Skin', 'Shirt', 'Pants', 'Shoes']
for f in body.data.polygons:
    c = f.center
    ax = abs(c.x)
    if c.z > 1.585:
        k = 'Skin'
    elif c.z < 0.13:
        k = 'Shoes'
    elif c.z < 0.99 and ax < 0.25:
        k = 'Pants'
    elif ax > 0.5:
        k = 'Skin'  # forearms past the sleeve + hands
    else:
        k = 'Shirt'
    f.material_index = order.index(k)

# UVs (smart project, the textures are grime so seams don't matter)
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.02)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------- animation helpers ----------
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='POSE')
pb = rig.pose.bones
for p in pb:
    p.rotation_mode = 'QUATERNION'
REST = {b.name: b.matrix_local.to_3x3().to_quaternion() for b in arm_data.bones}
AX = {'x': Vector((1, 0, 0)), 'y': Vector((0, 1, 0)), 'z': Vector((0, 0, 1))}

def q(bname, rots):
    """rots: list of (axis, degrees) in armature (world) axes, applied in order."""
    Q = Quaternion()
    for ax, deg in rots:
        Q = Quaternion(AX[ax], math.radians(deg)) @ Q
    r = REST[bname]
    return r.inverted() @ Q @ r

def make_action(name, frames, length, cyclic=True):
    """frames: {frame: {bone: [(axis,deg),...], '_loc': (x,y,z) for hips}}"""
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    rig.animation_data_create()
    rig.animation_data.action = act
    for p in pb:
        p.rotation_quaternion = Quaternion(); p.location = Vector()
    for fr in sorted(frames):
        pose = frames[fr]
        for p in pb:
            p.rotation_quaternion = q(p.name, pose.get(p.name, []))
            p.keyframe_insert('rotation_quaternion', frame=fr)
        loc = pose.get('_loc', (0, 0, 0))
        # hips location is in bone space: Y is up along the bone, Z is -world Y
        pb['hips'].location = Vector((loc[0], loc[2], -loc[1]))
        pb['hips'].keyframe_insert('location', frame=fr)
    if cyclic:
        last = max(frames)
        if last < length:
            pose = frames[min(frames)]
            for p in pb:
                p.rotation_quaternion = q(p.name, pose.get(p.name, []))
                p.keyframe_insert('rotation_quaternion', frame=length)
            loc = pose.get('_loc', (0, 0, 0))
            pb['hips'].location = Vector((loc[0], loc[2], -loc[1]))
            pb['hips'].keyframe_insert('location', frame=length)
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
    return act

# arms rest pose points down-out ~45 deg; these bring them to the sides / forward
DOWN_L = [('y', 40)]; DOWN_R = [('y', -40)]
FWD_L = [('y', 40), ('x', -85)]; FWD_R = [('y', -40), ('x', -85)]
# signs (Blender, faces -Y): +x tips an UP bone forward and a DOWN bone backward
def merge(*ds):
    out = {}
    for d in ds:
        for k, v in d.items():
            out[k] = out.get(k, []) + list(v)
    return out

def walk(name, length, swing, armswing, lean, bob, arms='down', knee=35, extra=None):
    fr = {}
    for i, t in enumerate((0, 0.25, 0.5, 0.75)):
        ph = t * 2 * math.pi
        s = math.sin(ph); c = math.cos(ph)
        pose = {
            'thigh.L': [('x', swing * s)], 'thigh.R': [('x', -swing * s)],
            'shin.L': [('x', knee * max(0, -c) + 5)], 'shin.R': [('x', knee * max(0, c) + 5)],
            'spine': [('x', lean * 0.5), ('z', 4 * s)], 'chest': [('x', lean * 0.5)],
            '_loc': (0, 0, -bob * abs(c)),
        }
        if arms == 'down':
            pose['upperarm.L'] = DOWN_L + [('x', -armswing * s)]
            pose['upperarm.R'] = DOWN_R + [('x', armswing * s)]
            pose['forearm.L'] = [('x', -15)]
            pose['forearm.R'] = [('x', -15)]
        elif arms == 'zombie':
            pose['upperarm.L'] = FWD_L + [('x', -8 * s)]
            pose['upperarm.R'] = FWD_R + [('x', 8 * s)]
            pose['forearm.L'] = [('x', 10)]
            pose['forearm.R'] = [('x', 10)]
            pose['head'] = [('y', 12), ('x', 10 + 4 * s)]
        elif arms == 'gun':
            pose['upperarm.L'] = FWD_L + [('z', -25)]
            pose['upperarm.R'] = FWD_R + [('z', 10)]
            pose['forearm.L'] = [('y', 55)]
            pose['forearm.R'] = [('y', -20)]
        if extra:
            pose = merge(pose, extra(s, c))
        fr[1 + int(t * length)] = pose
    return make_action(name, fr, length + 1)

walk('walk', 32, 28, 22, 4, 0.02)
walk('run', 18, 42, 40, 14, 0.05, knee=70)
walk('shamble', 44, 20, 0, 18, 0.03, arms='zombie', knee=25,
     extra=lambda s, c: {'hips': [('z', 8 * s)], 'neck': [('z', 10 * c)]})
walk('sprint', 14, 50, 0, 28, 0.06, arms='zombie', knee=80)
walk('gunwalk', 30, 26, 0, 6, 0.02, arms='gun')

idle_base = {'upperarm.L': DOWN_L + [('x', -5)], 'upperarm.R': DOWN_R + [('x', -5)],
             'forearm.L': [('x', -12)], 'forearm.R': [('x', -12)]}
make_action('idle', {1: merge(idle_base, {'chest': [('x', 1)]}),
                     30: merge(idle_base, {'chest': [('x', -2)], 'head': [('z', 6)], '_loc': (0, 0, -0.008)})}, 60)
gun_idle = {'upperarm.L': FWD_L + [('z', -25)], 'upperarm.R': FWD_R + [('z', 10)],
            'forearm.L': [('y', 55)], 'forearm.R': [('y', -20)]}
make_action('gunidle', {1: gun_idle, 30: merge(gun_idle, {'chest': [('x', -2)], '_loc': (0, 0, -0.01)})}, 60)
z_idle = {'upperarm.L': FWD_L + [('x', 35)], 'upperarm.R': FWD_R + [('x', 45)],
          'forearm.L': [], 'forearm.R': [], 'spine': [('x', 15)], 'head': [('y', -15), ('x', 15)]}
make_action('zidle', {1: z_idle, 35: merge(z_idle, {'head': [('y', 25)], 'chest': [('z', 8)]})}, 70)
# attack: both arms raise then swipe down
make_action('attack', {
    1: merge({'upperarm.L': FWD_L, 'upperarm.R': FWD_R, 'forearm.L': [], 'forearm.R': []}, {'spine': [('x', 5)]}),
    8: {'upperarm.L': FWD_L + [('x', -50)], 'upperarm.R': FWD_R + [('x', -50)], 'forearm.L': [('x', -30)], 'forearm.R': [('x', -30)], 'spine': [('x', -12)], 'head': [('x', -15)]},
    14: {'upperarm.L': FWD_L + [('x', 45), ('z', -20)], 'upperarm.R': FWD_R + [('x', 45), ('z', 20)], 'forearm.L': [('x', 20)], 'forearm.R': [('x', 20)], 'spine': [('x', 30)], 'chest': [('x', 10)], 'head': [('x', 20)]},
    24: merge({'upperarm.L': FWD_L, 'upperarm.R': FWD_R, 'forearm.L': [], 'forearm.R': []}, {'spine': [('x', 5)]}),
}, 24, cyclic=False)
make_action('hit', {
    1: {},
    4: {'spine': [('x', -18), ('z', 10)], 'chest': [('x', -10)], 'head': [('x', -25)], 'upperarm.L': DOWN_L + [('x', -30)], 'upperarm.R': DOWN_R + [('x', -30)], '_loc': (0, 0.06, 0)},
    14: {},
}, 14, cyclic=False)
make_action('die', {
    1: {},
    10: {'spine': [('x', -20)], 'head': [('x', -30)], 'thigh.L': [('x', -15)], 'shin.L': [('x', 40)], 'upperarm.L': DOWN_L + [('x', -60)], 'upperarm.R': DOWN_R + [('x', -70)], '_loc': (0, 0.15, -0.25)},
    22: {'hips': [('x', -88)], 'spine': [('x', -5)], 'head': [('x', -10), ('y', 30)], 'thigh.L': [('x', -8)], 'shin.L': [('x', 12)], 'upperarm.L': [('y', 80)], 'upperarm.R': [('y', -90)], '_loc': (0, 0.55, -0.82)},
    30: {'hips': [('x', -90)], 'head': [('y', 40)], 'thigh.L': [('x', -4)], 'shin.L': [('x', 10)], 'upperarm.L': [('y', 85)], 'upperarm.R': [('y', -95)], '_loc': (0, 0.6, -0.86)},
}, 30, cyclic=False)
hug = {'upperarm.L': FWD_L + [('z', -14), ('x', 8)], 'upperarm.R': FWD_R + [('z', 14), ('x', 8)],
       'forearm.L': [('y', 72)], 'forearm.R': [('y', -72)], 'spine': [('x', 6)], 'head': [('z', 20), ('x', 12)]}
make_action('hug', {1: hug, 40: merge(hug, {'chest': [('x', 4)]})}, 80)
# boss slam: arms high, then smash the ground
make_action('slam', {
    1: {'upperarm.L': FWD_L, 'upperarm.R': FWD_R, 'forearm.L': [], 'forearm.R': []},
    14: {'upperarm.L': FWD_L + [('x', -95)], 'upperarm.R': FWD_R + [('x', -95)], 'forearm.L': [('x', -40)], 'forearm.R': [('x', -40)], 'spine': [('x', -15)], 'chest': [('x', -10)], 'head': [('x', -20)], '_loc': (0, 0, 0.05)},
    22: {'upperarm.L': FWD_L + [('x', 40)], 'upperarm.R': FWD_R + [('x', 40)], 'forearm.L': [], 'forearm.R': [], 'spine': [('x', 45)], 'chest': [('x', 15)], 'thigh.L': [('x', -40)], 'thigh.R': [('x', -40)], 'shin.L': [('x', 70)], 'shin.R': [('x', 70)], '_loc': (0, -0.1, -0.3)},
    36: {'upperarm.L': FWD_L, 'upperarm.R': FWD_R, 'forearm.L': [], 'forearm.R': []},
}, 36, cyclic=False)
make_action('roar', {
    1: {'upperarm.L': FWD_L, 'upperarm.R': FWD_R},
    12: {'upperarm.L': DOWN_L + [('y', -60), ('x', -30)], 'upperarm.R': DOWN_R + [('y', 60), ('x', -30)], 'spine': [('x', -20)], 'chest': [('x', -15)], 'head': [('x', -35)]},
    40: {'upperarm.L': DOWN_L + [('y', -65), ('x', -35)], 'upperarm.R': DOWN_R + [('y', 65), ('x', -35)], 'spine': [('x', -22)], 'chest': [('x', -15)], 'head': [('x', -40), ('y', 8)]},
    50: {'upperarm.L': FWD_L, 'upperarm.R': FWD_R},
}, 50, cyclic=False)

sit = {'thigh.L': [('x', -82)], 'thigh.R': [('x', -82)], 'shin.L': [('x', 80)], 'shin.R': [('x', 80)],
       'spine': [('x', 14)], 'upperarm.L': FWD_L + [('x', 30), ('z', 8)], 'upperarm.R': FWD_R + [('x', 30), ('z', -8)],
       'forearm.L': [('x', -20)], 'forearm.R': [('x', -20)], '_loc': (0, 0.05, -0.02)}
make_action('sit', {1: sit, 30: merge(sit, {'head': [('z', 5)]})}, 60)

rig.animation_data.action = None
for p in pb:
    p.rotation_quaternion = Quaternion(); p.location = Vector()
bpy.ops.object.mode_set(mode='OBJECT')
scn.render.fps = 30

bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True); body.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True,
                          export_animations=True, export_animation_mode='ACTIONS',
                          export_force_sampling=True, export_frame_step=1,
                          export_apply=True, export_yup=True, export_skins=True,
                          export_texcoords=True, export_normals=True, export_materials='EXPORT')
print('EXPORTED', out)
