# RENAGADE: vehicles (car, suv, moto, quad, semi), guns (pistol, shotgun, rifle),
# props (trailer, bus). Each is a top-level empty with its parts as children.
# Wheels are named wheel_F*/wheel_R* so the game can spin and steer them.
# Fronts point to Blender -Y (glTF +Z). Run: blender -b -P vehicles.py -- out.glb
import bpy, bmesh, math, sys
from mathutils import Vector

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/vehicles.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene

MATS = {}
def mat(name, col, metal=0.0, rough=0.6):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = col
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    MATS[name] = m
    return m
mat('Paint', (0.5, 0.1, 0.1, 1), 0.3, 0.4)
mat('Glass', (0.05, 0.07, 0.08, 1), 0.0, 0.1)
mat('Tire', (0.03, 0.03, 0.03, 1), 0.0, 0.9)
mat('Chrome', (0.7, 0.7, 0.7, 1), 1.0, 0.25)
mat('Dark', (0.06, 0.06, 0.06, 1), 0.2, 0.7)
mat('Light', (1, 0.95, 0.8, 1))
mat('Tail', (0.6, 0.02, 0.02, 1))
mat('Seat', (0.08, 0.06, 0.05, 1), 0.0, 0.8)
mat('GunMetal', (0.09, 0.09, 0.1, 1), 0.8, 0.35)
mat('Wood', (0.3, 0.16, 0.07, 1), 0.0, 0.6)
mat('Rust', (0.35, 0.18, 0.08, 1), 0.2, 0.9)
mat('Trailer', (0.75, 0.75, 0.72, 1), 0.4, 0.5)
mat('BusYellow', (0.8, 0.55, 0.05, 1), 0.2, 0.6)

def root(name):
    e = bpy.data.objects.new(name, None)
    scn.collection.objects.link(e)
    return e

def finish(o, parent, m, bevel=0.0, smooth=False, segs=2):
    o.parent = parent
    o.data.materials.clear(); o.data.materials.append(MATS[m])
    if bevel > 0:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = segs
        bv.limit_method = 'ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def box(name, parent, size, loc, m, bevel=0.03, taper=None, rot=None):
    """taper=(sx, sy) scales the top face (cabins, hoods)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if taper:
        bm = bmesh.new(); bm.from_mesh(o.data)
        top = max(v.co.z for v in bm.verts)
        for v in bm.verts:
            if abs(v.co.z - top) < 1e-4:
                v.co.x *= taper[0]; v.co.y = v.co.y * taper[1] + (taper[2] if len(taper) > 2 else 0)
        bm.to_mesh(o.data); bm.free()
    if rot:
        o.rotation_euler = rot
    return finish(o, parent, m, bevel)

def cyl(name, parent, r, depth, loc, m, axis='x', verts=20, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.active_object; o.name = name
    if axis == 'x': o.rotation_euler = (0, math.radians(90), 0)
    elif axis == 'y': o.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    return finish(o, parent, m, bevel, smooth=True)

def wheel(name, parent, r, w, loc, rim=0.55):
    # tire + rim joined into one object, centered on its own origin so it can spin
    bpy.ops.mesh.primitive_torus_add(major_radius=r - w * 0.35, minor_radius=w * 0.5, major_segments=24, minor_segments=10, location=(0, 0, 0))
    t = bpy.context.active_object
    t.rotation_euler = (0, math.radians(90), 0); t.scale = (1, 1, 1)
    bpy.ops.object.transform_apply(rotation=True)
    t.scale = (w / (w), 1, 1)
    t.data.materials.append(MATS['Tire'])
    for p in t.data.polygons: p.use_smooth = True
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r * rim, depth=w * 0.9, location=(0, 0, 0), rotation=(0, math.radians(90), 0))
    h = bpy.context.active_object
    h.data.materials.append(MATS['Chrome'])
    bpy.ops.object.select_all(action='DESELECT')
    h.select_set(True); t.select_set(True); bpy.context.view_layer.objects.active = t
    bpy.ops.object.join()
    t.name = name; t.location = loc; t.parent = parent
    return t

def lights(parent, w, y, z, back_y, back_z):
    for s in (-1, 1):
        box('headlight', parent, (0.28, 0.04, 0.14), (s * w, y, z), 'Light', 0.01)
        box('taillight', parent, (0.25, 0.04, 0.12), (s * w, back_y, back_z), 'Tail', 0.01)

# ---------------- car (sedan) ----------------
c = root('car')
box('body', c, (1.8, 4.4, 0.55), (0, 0, 0.62), 'Paint', 0.12)
box('cabin', c, (1.62, 2.3, 0.55), (0, 0.25, 1.15), 'Paint', 0.06, taper=(0.86, 0.68, 0.05))
box('glass', c, (1.66, 2.0, 0.42), (0, 0.25, 1.14), 'Glass', 0.04, taper=(0.86, 0.66, 0.05))
box('bumperF', c, (1.84, 0.2, 0.2), (0, -2.2, 0.45), 'Chrome', 0.05)
box('bumperR', c, (1.84, 0.2, 0.2), (0, 2.2, 0.45), 'Chrome', 0.05)
box('grille', c, (1.0, 0.03, 0.2), (0, -2.21, 0.68), 'Dark', 0.01)
lights(c, 0.62, -2.21, 0.72, 2.21, 0.75)
for nm, x, y in (('wheel_FL', 0.82, -1.35), ('wheel_FR', -0.82, -1.35), ('wheel_RL', 0.82, 1.35), ('wheel_RR', -0.82, 1.35)):
    wheel(nm, c, 0.34, 0.24, (x, y, 0.34))

# ---------------- suv ----------------
s = root('suv')
box('body', s, (1.95, 4.7, 0.85), (0, 0, 0.88), 'Paint', 0.1)
box('cabin', s, (1.85, 3.1, 0.7), (0, 0.45, 1.65), 'Paint', 0.06, taper=(0.95, 0.9, 0.1))
box('glass', s, (1.89, 2.9, 0.5), (0, 0.45, 1.68), 'Glass', 0.04, taper=(0.95, 0.88, 0.1))
box('rack', s, (1.5, 2.2, 0.06), (0, 0.6, 2.06), 'Dark', 0.02)
box('bumperF', s, (2.0, 0.25, 0.3), (0, -2.38, 0.6), 'Dark', 0.05)
box('bumperR', s, (2.0, 0.25, 0.3), (0, 2.38, 0.6), 'Dark', 0.05)
box('grille', s, (1.2, 0.03, 0.35), (0, -2.36, 1.0), 'Chrome', 0.01)
box('spare', s, (0.7, 0.25, 0.7), (0, 2.5, 1.2), 'Tire', 0.15)
lights(s, 0.72, -2.36, 1.05, 2.36, 1.1)
for nm, x, y in (('wheel_FL', 0.9, -1.5), ('wheel_FR', -0.9, -1.5), ('wheel_RL', 0.9, 1.5), ('wheel_RR', -0.9, 1.5)):
    wheel(nm, s, 0.42, 0.3, (x, y, 0.42))

# ---------------- motorcycle ----------------
m = root('moto')
wheel('wheel_F', m, 0.33, 0.13, (0, -0.72, 0.33), rim=0.75)
wheel('wheel_R', m, 0.33, 0.16, (0, 0.72, 0.33), rim=0.75)
box('frame', m, (0.14, 1.2, 0.12), (0, 0.05, 0.55), 'Dark', 0.03, rot=(math.radians(-8), 0, 0))
box('engine', m, (0.32, 0.5, 0.36), (0, 0.05, 0.42), 'Chrome', 0.06)
box('tank', m, (0.36, 0.55, 0.24), (0, -0.25, 0.85), 'Paint', 0.1, taper=(0.8, 0.85))
box('seat', m, (0.3, 0.7, 0.1), (0, 0.35, 0.86), 'Seat', 0.04)
box('tail', m, (0.22, 0.4, 0.12), (0, 0.75, 0.82), 'Paint', 0.04)
cyl('fork', m, 0.03, 0.75, (0, -0.62, 0.68), 'Chrome', axis='z').rotation_euler = (math.radians(-22), 0, 0)
cyl('bars', m, 0.022, 0.72, (0, -0.52, 1.05), 'Chrome', axis='x')
box('headlight', m, (0.16, 0.08, 0.14), (0, -0.78, 0.95), 'Light', 0.03)
cyl('exhaust', m, 0.045, 0.8, (0.2, 0.45, 0.35), 'Chrome', axis='y')

# ---------------- four-wheeler ----------------
q = root('quad')
box('body', q, (1.0, 1.7, 0.32), (0, 0, 0.62), 'Paint', 0.08)
box('fenderF', q, (1.25, 0.6, 0.12), (0, -0.62, 0.72), 'Paint', 0.05)
box('fenderR', q, (1.25, 0.6, 0.12), (0, 0.62, 0.72), 'Paint', 0.05)
box('seat', q, (0.4, 0.75, 0.14), (0, 0.15, 0.86), 'Seat', 0.05)
box('rackF', q, (0.9, 0.35, 0.04), (0, -0.75, 0.82), 'Dark', 0.01)
cyl('steer', q, 0.03, 0.4, (0, -0.42, 0.95), 'Dark', axis='z')
cyl('bars', q, 0.022, 0.75, (0, -0.42, 1.13), 'Chrome', axis='x')
box('headlight', q, (0.4, 0.05, 0.1), (0, -0.92, 0.7), 'Light', 0.02)
for nm, x, y in (('wheel_FL', 0.55, -0.62), ('wheel_FR', -0.55, -0.62), ('wheel_RL', 0.55, 0.62), ('wheel_RR', -0.55, 0.62)):
    wheel(nm, q, 0.3, 0.26, (x, y, 0.3), rim=0.5)

# ---------------- semi truck (cab) ----------------
t = root('semi')
box('chassis', t, (1.1, 6.2, 0.3), (0, 0.8, 0.75), 'Dark', 0.03)
box('cab', t, (2.45, 2.0, 1.9), (0, -1.0, 2.1), 'Paint', 0.1)
box('sleeper', t, (2.45, 1.3, 1.6), (0, 0.6, 2.0), 'Paint', 0.08)
box('hood', t, (2.1, 1.6, 0.95), (0, -2.75, 1.45), 'Paint', 0.12, taper=(0.92, 0.85, 0.08))
box('glass', t, (2.3, 0.05, 0.8), (0, -2.0, 2.55), 'Glass', 0.02)
box('grille', t, (1.3, 0.05, 0.9), (0, -3.55, 1.35), 'Chrome', 0.02)
box('bumperF', t, (2.4, 0.3, 0.35), (0, -3.65, 0.8), 'Chrome', 0.06)
box('fifth', t, (1.2, 1.2, 0.12), (0, 2.8, 1.0), 'Dark', 0.02)
for sx in (-1, 1):
    cyl('stack', t, 0.09, 2.4, (sx * 1.15, 0.05, 2.7), 'Chrome', axis='z')
    cyl('tank', t, 0.32, 1.1, (sx * 1.0, -0.6, 0.9), 'Chrome', axis='y')
    box('headlight', t, (0.3, 0.05, 0.16), (sx * 0.8, -3.56, 1.75), 'Light', 0.02)
for nm, x, y in (('wheel_FL', 1.05, -2.7), ('wheel_FR', -1.05, -2.7), ('wheel_RL', 1.05, 2.1), ('wheel_RR', -1.05, 2.1), ('wheel_RL2', 1.05, 3.3), ('wheel_RR2', -1.05, 3.3)):
    wheel(nm, t, 0.52, 0.36, (x, y, 0.52))

# ---------------- props ----------------
tr = root('trailer')
box('box', tr, (2.5, 12.0, 2.7), (0, 0, 2.55), 'Trailer', 0.04)
box('under', tr, (1.0, 11.0, 0.3), (0, 0, 1.0), 'Dark', 0.02)
for y in (3.8, 5.0):
    for x in (1.05, -1.05):
        wheel('w', tr, 0.52, 0.36, (x, y, 0.52))
bus = root('bus')
box('body', bus, (2.5, 11.0, 2.4), (0, 0, 1.75), 'BusYellow', 0.15)
for i in range(8):
    for sx in (-1, 1):
        box('win', bus, (0.04, 0.9, 0.7), (sx * 1.26, -4.2 + i * 1.15, 2.35), 'Glass', 0.01)
box('wind', bus, (2.2, 0.05, 1.0), (0, -5.51, 2.3), 'Glass', 0.02)
box('bumper', bus, (2.6, 0.3, 0.3), (0, -5.6, 0.7), 'Dark', 0.05)
for x, y in ((1.05, -3.6), (-1.05, -3.6), (1.05, 3.6), (-1.05, 3.6)):
    wheel('w', bus, 0.52, 0.34, (x, y, 0.52))

# ---------------- guns (barrel to -Y, origin at the grip) ----------------
p = root('pistol')
box('slide', p, (0.032, 0.19, 0.035), (0, -0.07, 0.065), 'GunMetal', 0.006)
box('frame', p, (0.03, 0.16, 0.025), (0, -0.06, 0.035), 'Dark', 0.005)
box('grip', p, (0.03, 0.05, 0.11), (0, 0.0, -0.02), 'Dark', 0.008, rot=(math.radians(-14), 0, 0))
cyl('barrel', p, 0.008, 0.02, (0, -0.17, 0.065), 'Chrome', axis='y')
box('guard', p, (0.01, 0.05, 0.02), (0, -0.04, 0.005), 'Dark', 0.004)

sg = root('shotgun')
cyl('barrel', sg, 0.016, 0.72, (0, -0.45, 0.07), 'GunMetal', axis='y')
cyl('tube', sg, 0.014, 0.55, (0, -0.37, 0.035), 'GunMetal', axis='y')
box('pump', sg, (0.045, 0.2, 0.04), (0, -0.38, 0.035), 'Wood', 0.012)
box('receiver', sg, (0.045, 0.22, 0.07), (0, -0.04, 0.055), 'GunMetal', 0.01)
box('grip', sg, (0.035, 0.06, 0.1), (0, 0.06, -0.01), 'Wood', 0.01, rot=(math.radians(-20), 0, 0))
box('stock', sg, (0.045, 0.34, 0.08), (0, 0.27, 0.03), 'Wood', 0.015, taper=(1, 1, 0), rot=(math.radians(6), 0, 0))
box('guard', sg, (0.01, 0.07, 0.02), (0, 0.0, 0.01), 'Dark', 0.004)

rf = root('rifle')
box('receiver', rf, (0.045, 0.36, 0.07), (0, -0.08, 0.06), 'GunMetal', 0.01)
box('handguard', rf, (0.05, 0.28, 0.06), (0, -0.4, 0.06), 'Dark', 0.012)
cyl('barrel', rf, 0.011, 0.3, (0, -0.68, 0.065), 'GunMetal', axis='y')
box('mag', rf, (0.03, 0.06, 0.16), (0, -0.14, -0.04), 'Dark', 0.008, rot=(math.radians(12), 0, 0))
box('grip', rf, (0.032, 0.05, 0.1), (0, 0.04, -0.01), 'Dark', 0.008, rot=(math.radians(-18), 0, 0))
box('stock', rf, (0.04, 0.26, 0.07), (0, 0.27, 0.04), 'Dark', 0.012)
box('sight', rf, (0.02, 0.1, 0.03), (0, -0.08, 0.11), 'GunMetal', 0.005)
box('carry', rf, (0.012, 0.03, 0.04), (0, -0.52, 0.11), 'GunMetal', 0.004)

# apply modifiers on export; keep empties as group nodes
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True,
                          export_yup=True, export_animations=False, export_materials='EXPORT')
print('EXPORTED', out)
