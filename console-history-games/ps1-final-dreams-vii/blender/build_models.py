# Builds Duolc's low-poly body parts in Blender and writes them as JSON.
# Run:  blender -b -P build_models.py -- out.json
# Then: python3 inject.py   (pastes the JSON into ../index.html between the BLENDER markers)
# Coordinates match the game's rig: +z is forward, +x is Duolc's LEFT side, y is up.
# Each part is built around its own pivot (hip, neck, shoulder, hip joint).
import bpy, bmesh, json, sys, math
from mathutils import Vector

COL = {'NAVY':0,'WHITE':1,'SKIN':2,'GOLD':3,'STEEL':4,'GREY':5,'GREEN':6,'SLATE':7}
bpy.ops.wm.read_factory_settings(use_empty=True)

def obj_from_bm(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob

def box(c, s, taper_top=1.0, taper_x_top=None, shift_top=(0,0)):
    """box centred at c with size s; the top face can be scaled/shifted (tapered limbs, chests)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= s[0]; v.co.y *= s[1]; v.co.z *= s[2]
        if v.co.y > 0:
            v.co.x *= (taper_x_top if taper_x_top is not None else taper_top); v.co.z *= taper_top
            v.co.x += shift_top[0]; v.co.z += shift_top[1]
        v.co += Vector(c)
    return bm

def cyl(c, r_bot, r_top, h, n=6):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r_bot, radius2=r_top, depth=h)
    # Blender cones run along z; turn them to run along y
    for v in bm.verts:
        x,y,z = v.co; v.co = Vector((x, z, -y)) + Vector(c)
    return bm

def cone(base, tip, r, n=4):
    base, tip = Vector(base), Vector(tip)
    d = tip - base; L = d.length
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=0.0, depth=L)
    q = Vector((0,0,1)).rotation_difference(d.normalized())
    for v in bm.verts:
        v.co = q @ v.co + (base + tip) / 2
    return bm

def bevel(bm, w=0.02):
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=w, segments=1, affect='EDGES', profile=0.5)
    return bm

PARTS = {}
def add(part, bm, col, flags=0):
    ob = obj_from_bm(bm, part)
    me = ob.data; me.calc_loop_triangles() if hasattr(me,'calc_loop_triangles') else None
    out = PARTS.setdefault(part, [])
    for p in me.polygons:
        n = p.normal
        verts = []
        for i in p.vertices:
            co = me.vertices[i].co; verts += [round(co.x,3), round(co.y,3), round(co.z,3)]
        out.append([COL[col], flags, round(n.x,3), round(n.y,3), round(n.z,3)] + verts)

# ---- hips (pivot = hip centre, y 0.94 in the game) ----
add('hips', bevel(box((0,0,0),(0.42,0.24,0.28))), 'NAVY')
add('hips', box((0,0.09,0),(0.46,0.07,0.31)), 'GOLD')          # belt
add('hips', box((0,0.09,0.16),(0.1,0.08,0.03)), 'STEEL')       # buckle
# ---- torso (pivot = waist) : V-shaped chest, harness strap for the big sword ----
add('torso', bevel(box((0,0.29,0),(0.42,0.58,0.27), taper_x_top=1.32, taper_top=1.0, shift_top=(0,0.01)),0.025), 'SLATE')
add('torso', box((0,0.57,0),(0.22,0.07,0.2)), 'SLATE')         # collar
for z in (0.142,-0.142):                                        # diagonal harness, front and back
    bm = box((0,0.3,z),(0.62,0.07,0.012))
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0,0.3,z), matrix=__import__('mathutils').Matrix.Rotation(math.radians(38 if z>0 else -38),3,'Z'))
    add('torso', bm, 'GREY')
# left shoulder armour (+x is Duolc's left)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=0.15)
for v in bm.verts:
    v.co.y = max(v.co.y, -0.02); v.co.x *= 1.25; v.co += Vector((0.31,0.56,0))
add('torso', bm, 'STEEL')
# ---- hair (pivot = neck) : big blonde spikes ----
add('hair', bevel(box((0,0.41,-0.01),(0.38,0.12,0.4)),0.03), 'GOLD')
add('hair', box((0,0.24,-0.18),(0.38,0.36,0.06)), 'GOLD')
spikes = [((0,0.46,-0.03),(0.02,0.88,-0.22),0.11),((0.12,0.45,0),(0.4,0.74,-0.1),0.1),((-0.12,0.45,0),(-0.4,0.74,-0.1),0.1),
          ((0.07,0.42,-0.14),(0.2,0.62,-0.58),0.1),((-0.07,0.42,-0.14),(-0.22,0.6,-0.58),0.1),((0,0.3,-0.18),(0,0.1,-0.52),0.1),
          ((0.17,0.36,0),(0.37,0.22,0.08),0.08),((-0.17,0.36,0),(-0.37,0.22,0.08),0.08),
          ((0.08,0.42,0.14),(0.15,0.15,0.27),0.07),((-0.07,0.42,0.14),(-0.13,0.19,0.26),0.07),((0,0.45,0.12),(0.02,0.66,0.3),0.08)]
for b,t,r in spikes: add('hair', cone(b,t,r,5), 'GOLD')
# ---- arm (pivot = shoulder) ----
add('arm', cyl((0,-0.13,0),0.07,0.085,0.3,6), 'SLATE')
add('arm', cyl((0,-0.44,0),0.058,0.068,0.28,6), 'SKIN')
add('arm', bevel(box((0,-0.635,0.005),(0.15,0.13,0.15)),0.02), 'NAVY')
add('arm', cyl((0,-0.5,0),0.075,0.075,0.12,6), 'GREY')          # bracer
# ---- leg (pivot = hip joint) ----
add('leg', cyl((0,-0.2,0),0.085,0.1,0.42,6), 'NAVY')
add('leg', cyl((0,-0.54,0),0.07,0.085,0.3,6), 'NAVY')
add('leg', bevel(box((0,-0.78,0.03),(0.2,0.16,0.3), taper_top=0.85),0.025), 'GREY')

out = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'models.json'
with open(out,'w') as f: json.dump(PARTS, f, separators=(',',':'))
print('wrote', out, {k:len(v) for k,v in PARTS.items()})
