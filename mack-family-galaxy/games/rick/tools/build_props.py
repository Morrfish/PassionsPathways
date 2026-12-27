"""Blender script: builds every 3D prop, vehicle, costume piece, dungeon piece and 3D boss for
RICK AND COURTNEE: THE SKETCHBOOK AWAKENS and exports them as one file, models/props.glb (each prop is a
named top-level node; the game clones them by name), plus models/pack.js (the same file as base64, used
only on file:// where fetch is blocked).
Run:  blender -b --python tools/build_props.py            (add  -- preview out.png  for a Cycles contact sheet)
Blender is Z-up with the prop's front toward -Y, so in the game (Y-up) the front faces +Z."""
import bpy, math, sys, os, base64
R = math.radians
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS, ROOTS = {}, []

def mat(c, glow=0):
    k = c + str(glow)
    if k not in MATS:
        m = bpy.data.materials.new('c' + k); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        rgb = [(int(c[i:i+2], 16)/255) ** 2.2 for i in (0, 2, 4)]
        b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = 0.85
        if glow:
            b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = glow
        MATS[k] = m
    return MATS[k]

def fin(c, bev=0, glow=0, scale=None):
    o = bpy.context.active_object
    if scale: o.scale = scale
    o.data.materials.append(mat(c, glow))
    for p in o.data.polygons: p.use_smooth = True
    o.data.use_auto_smooth = True; o.data.auto_smooth_angle = R(50)
    if bev:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 2; m.limit_method = 'ANGLE'
    return o
def box(s, loc, c, bev=0.04, rot=(0, 0, 0), glow=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); return fin(c, bev, glow, s)
def cyl(r, h, loc, c, v=14, rot=(0, 0, 0), r2=None, bev=0, glow=0):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot)
    return fin(c, bev, glow)
def sph(r, loc, c, scale=(1, 1, 1), seg=14, glow=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(6, seg//2), radius=r, location=loc, rotation=rot)
    return fin(c, 0, glow, scale)
def tor(R1, r, loc, c, rot=(0, 0, 0), seg=16):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, major_segments=seg, minor_segments=6, location=loc, rotation=rot)
    return fin(c)
def ico(r, loc, c, scale=(1, 1, 1), sub=1, rot=(0, 0, 0), glow=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc, rotation=rot)
    o = fin(c, 0, glow, scale)
    for p in o.data.polygons: p.use_smooth = False
    return o

def join(name, parts, pivot=(0, 0, 0)):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.context.scene.cursor.location = pivot
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return o
def prop(name, parts):
    o = join(name, parts); ROOTS.append(o); return o
def group(name, kids):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for k in kids: k.parent = e
    ROOTS.append(e); return e
def eyes(x, y, z, r=0.08, gap=0.2, c='fffbe8'):
    out = []
    for s in (-1, 1):
        out.append(sph(r, (x + s*gap/2, y, z), c, seg=10)); out.append(sph(r*0.5, (x + s*gap/2, y - r*0.7, z), '1b1b22', seg=8))
    return out

# ---------------------------------------------------------------- hero props (attached to bones)
def pencil_parts(L, r, body='f2c21b', y=0, z0=0):
    return [cyl(r, L*0.78, (0, y, z0 + L*0.39 + L*0.08), body, v=6), cyl(r*1.05, L*0.05, (0, y, z0 + L*0.105), 'b9bcc4', v=10),
            cyl(r, L*0.08, (0, y, z0 + L*0.04), 'f08ea0', v=10), cyl(r, L*0.1, (0, y, z0 + L*0.91), 'e9c79a', v=10, r2=r*0.3),
            cyl(r*0.3, L*0.04, (0, y, z0 + L*0.98), '2a2a30', v=8, r2=0.004)]
prop('pencil_staff', pencil_parts(1.5, 0.05))
prop('lightsword', [cyl(0.03, 0.22, (0, 0, 0.0), '8a8f9c'), cyl(0.045, 0.04, (0, 0, 0.12), 'd9a13b'), cyl(0.026, 0.85, (0, 0, 0.56), '6fd0ff', glow=1.5),
                    sph(0.026, (0, 0, 0.985), '6fd0ff', glow=1.5, seg=8)])
prop('trunk_pack', [box((0.34, 0.16, 0.26), (0, 0, 0), '8a5a2b', 0.03), box((0.36, 0.17, 0.03), (0, 0, 0.06), 'd9a13b', 0.01),
                    box((0.06, 0.02, 0.06), (-0.08, -0.085, -0.04), 'e2504a', 0.01), box((0.07, 0.02, 0.05), (0.07, -0.085, 0.0), '3f8fd8', 0.01),
                    sph(0.03, (0.0, -0.085, -0.07), '6dc45a', (1, 0.3, 1), seg=8), box((0.05, 0.02, 0.05), (0.0, -0.085, 0.09), 'f2c21b', 0.01)])
prop('pot_helmet', [cyl(0.2, 0.2, (0, 0, 0.1), 'aab0ba', r2=0.19), sph(0.19, (0, 0, 0.2), 'aab0ba', (1, 1, 0.35)), cyl(0.02, 0.2, (0.28, 0, 0.16), '55585f', v=8, rot=(0, R(90), 0)),
                    sph(0.03, (0, 0, 0.275), '55585f', seg=8)])
prop('lid_shield', [cyl(0.26, 0.03, (0, 0, 0), 'b9bec8', v=18, rot=(R(90), 0, 0)), cyl(0.2, 0.035, (0, -0.005, 0), '9aa0ab', v=18, rot=(R(90), 0, 0)),
                    sph(0.05, (0, -0.03, 0), '55585f', seg=8)])
prop('robot_box', [box((0.52, 0.4, 0.5), (0, 0, 0), 'c8a06a', 0.03), box((0.24, 0.02, 0.14), (0, -0.2, 0.06), '2f6b5a', 0.01),
                   sph(0.03, (-0.07, -0.21, 0.06), 'ff5a4a', seg=8, glow=1), sph(0.03, (0.0, -0.21, 0.06), 'ffd84a', seg=8, glow=1), sph(0.03, (0.07, -0.21, 0.06), '6dff7a', seg=8, glow=1)])
prop('robot_dome', [sph(0.24, (0, 0, 0.05), 'b9bec8', (1, 1, 0.8)), cyl(0.01, 0.16, (0.08, 0, 0.3), '55585f', v=6), sph(0.03, (0.08, 0, 0.39), 'ff5a4a', seg=8, glow=1),
                    cyl(0.01, 0.16, (-0.08, 0, 0.3), '55585f', v=6), sph(0.03, (-0.08, 0, 0.39), 'ff5a4a', seg=8, glow=1)])
prop('jetpack', [cyl(0.08, 0.36, (-0.1, 0, 0), '4fa85a', v=12), cyl(0.08, 0.36, (0.1, 0, 0), '4fa85a', v=12), cyl(0.035, 0.08, (-0.1, 0, 0.22), 'e2504a', v=10),
                 cyl(0.035, 0.08, (0.1, 0, 0.22), 'e2504a', v=10), cyl(0.06, 0.08, (-0.1, 0, -0.22), '55585f', v=10, r2=0.09), cyl(0.06, 0.08, (0.1, 0, -0.22), '55585f', v=10, r2=0.09),
                 box((0.3, 0.04, 0.1), (0, -0.07, 0.02), '8a5a2b', 0.01)])
prop('hunter_helmet', [sph(0.22, (0, 0, 0.08), '4f8a4a', (1, 1, 0.9)), box((0.26, 0.04, 0.05), (0, -0.2, 0.08), '1b1b22', 0.01), box((0.05, 0.04, 0.16), (0, -0.2, 0.0), '1b1b22', 0.01),
                       cyl(0.012, 0.22, (0.2, 0, 0.26), 'c8a06a', v=6)])
prop('hunter_chest', [box((0.46, 0.3, 0.3), (0, 0, 0), '4f8a4a', 0.05), box((0.14, 0.02, 0.1), (-0.1, -0.15, 0.04), 'f2c21b', 0.01), box((0.14, 0.02, 0.1), (0.1, -0.15, 0.04), 'c8a06a', 0.01)])
prop('beret', [sph(0.2, (0.03, 0, 0.03), '1b1b22', (1.1, 1, 0.35)), sph(0.03, (0.03, 0, 0.1), '1b1b22', seg=8)])
prop('fur_belt', [box((0.1, 0.36, 0.62), (0, 0, 0), '6b3f1e', 0.02, rot=(0, R(38), 0)), box((0.11, 0.37, 0.06), (0.0, 0, 0.0), 'b9bec8', 0.01, rot=(0, R(38), 0))])
prop('crown', [cyl(0.12, 0.07, (0, 0, 0.035), 'f2c21b', v=12)] + [cyl(0.03, 0.08, (0.11*math.cos(a), 0.11*math.sin(a), 0.1), 'f2c21b', v=6, r2=0.002) for a in [i*math.pi*2/5 for i in range(5)]]
     + [sph(0.025, (0, -0.12, 0.04), 'e2504a', seg=8)])
prop('hood', [sph(0.25, (0, 0.03, 0.02), '6b4426', (1, 1.05, 1.05)), cyl(0.12, 0.2, (0, 0.2, 0.12), '6b4426', v=10, r2=0.01, rot=(R(-70), 0, 0))])

# ---------------------------------------------------------------- desk world
prop('pencil_log', [o for o in pencil_parts(6, 0.3)])  # giant pencil; the game lays it down
prop('pencil_red', pencil_parts(6, 0.3, 'd8433c'))
prop('pencil_blue', pencil_parts(6, 0.3, '3f7fd8'))
prop('mug', [cyl(1.5, 3.0, (0, 0, 1.5), 'f3efe6', v=20, r2=1.6), cyl(1.35, 0.1, (0, 0, 2.96), '5a3520', v=20), tor(0.8, 0.18, (1.9, 0, 1.5), 'f3efe6', rot=(R(90), 0, 0)),
             box((0.9, 0.05, 0.7), (0, -1.58, 1.6), 'e2504a', 0.02)])
prop('paintjar', [cyl(0.9, 1.6, (0, 0, 0.8), '9fd3e8', v=16), cyl(0.95, 0.25, (0, 0, 1.7), 'd9a13b', v=16), cyl(0.8, 0.1, (0, 0, 1.4), 'e2504a', v=16),
                  cyl(0.07, 1.6, (0.3, 0, 2.3), 'c8a06a', v=6, rot=(0, R(15), 0)), sph(0.14, (0.5, 0, 3.05), '3f7fd8', (1, 1, 1.6), seg=8)])
prop('inkjar', [box((1.4, 1.4, 1.3), (0, 0, 0.65), '23233a', 0.2), cyl(0.4, 0.4, (0, 0, 1.5), '23233a', v=12), cyl(0.45, 0.3, (0, 0, 1.8), 'c8a06a', v=12),
                box((0.8, 0.03, 0.5), (0, -0.71, 0.7), 'f3efe6', 0.01)])
prop('lamp', [cyl(1.2, 0.3, (0, 0, 0.15), 'c43d35', v=18), cyl(0.12, 4.0, (0, 0.6, 2.2), '8a8f9c', v=8, rot=(R(-17), 0, 0)), cyl(0.12, 3.0, (0, 0.2, 5.0), '8a8f9c', v=8, rot=(R(50), 0, 0)),
              cyl(0.5, 1.4, (0, -1.3, 5.6), 'c43d35', v=16, r2=1.3, rot=(R(140), 0, 0)), sph(0.5, (0, -1.6, 5.25), 'fff2b0', glow=2, seg=10), sph(0.2, (0, 1.2, 4.1), '55585f', seg=8)])
prop('books', [box((3.2, 2.2, 0.5), (0, 0, 0.25), '3f7fd8', 0.05), box((2.9, 2.0, 0.4), (0.1, 0, 0.7), 'e2504a', 0.05, rot=(0, 0, R(8))), box((2.6, 1.9, 0.45), (-0.1, 0, 1.12), '6dc45a', 0.05, rot=(0, 0, R(-6))),
               box((3.1, 2.1, 0.3), (0.02, 0.03, 0.27), 'f3efe6', 0.01)])
prop('sharpener', [box((1.2, 0.8, 0.7), (0, 0, 0.35), '3f8fd8', 0.1), cyl(0.2, 0.82, (0.2, 0, 0.4), '1b1b22', v=10, rot=(R(90), 0, 0)), box((0.5, 0.82, 0.06), (-0.25, 0, 0.62), 'b9bec8', 0.01, rot=(0, R(20), 0))])
prop('block', [box((1.8, 1.8, 1.8), (0, 0, 0.9), 'd9a35a', 0.12), box((1.2, 0.04, 1.2), (0, -0.9, 0.9), 'e2504a', 0.02), box((1.2, 0.04, 1.2), (0, 0.9, 0.9), '3f8fd8', 0.02),
               box((0.04, 1.2, 1.2), (0.9, 0, 0.9), '6dc45a', 0.02), box((0.04, 1.2, 1.2), (-0.9, 0, 0.9), 'f2c21b', 0.02), box((1.2, 1.2, 0.04), (0, 0, 1.8), '9b5fd0', 0.02)])
prop('stoneblock', [box((1.8, 1.8, 1.8), (0, 0, 0.9), '8d939c', 0.14), box((1.3, 1.3, 0.05), (0, 0, 1.8), '6f757f', 0.02), box((1.3, 0.05, 1.3), (0, -0.9, 0.9), '6f757f', 0.02)])
prop('switch', [cyl(0.85, 0.12, (0, 0, 0.06), '55585f', v=18), cyl(0.65, 0.12, (0, 0, 0.16), 'e2504a', v=18)])
prop('switch_on', [cyl(0.85, 0.12, (0, 0, 0.06), '55585f', v=18), cyl(0.65, 0.05, (0, 0, 0.12), '6dff7a', v=18, glow=1)])
prop('gate', [box((0.18, 0.18, 2.6), (x, 0, 1.3), 'd9a13b', 0.03) for x in (-0.8, -0.4, 0, 0.4, 0.8)] + [box((2.0, 0.22, 0.2), (0, 0, 2.5), '8a5a2b', 0.03), box((2.0, 0.22, 0.2), (0, 0, 0.5), '8a5a2b', 0.03)])
prop('inkwall', [sph(1.0, (0, 0, 1.0), '15151f', (1, 0.5, 1.15)), sph(0.5, (-0.6, 0, 0.5), '15151f', (1, 0.6, 1)), sph(0.5, (0.6, 0, 0.45), '15151f', (1, 0.6, 1))] + eyes(0, -0.48, 1.3, 0.14, 0.5))
prop('panel', [box((0.9, 0.3, 1.3), (0, 0, 0.65), '55585f', 0.05), box((0.7, 0.05, 0.5), (0, -0.16, 0.9), '2f6b5a', 0.02, glow=0.6), sph(0.07, (-0.2, -0.17, 0.45), 'ff5a4a', seg=8, glow=1),
               sph(0.07, (0, -0.17, 0.45), 'ffd84a', seg=8, glow=1), sph(0.07, (0.2, -0.17, 0.45), '6dff7a', seg=8, glow=1)])
prop('vent', [box((2.0, 2.0, 0.3), (0, 0, 1.15), '8a8f9c', 0.04), box((0.25, 2.0, 1.0), (-0.87, 0, 0.5), '8a8f9c', 0.04), box((0.25, 2.0, 1.0), (0.87, 0, 0.5), '8a8f9c', 0.04),
              box((2.0, 0.1, 0.12), (0, -1.0, 1.15), 'f2c21b', 0.02), box((2.0, 0.1, 0.12), (0, 1.0, 1.15), 'f2c21b', 0.02)])
prop('lever', [box((0.7, 0.5, 0.3), (0, 0, 0.15), '55585f', 0.04), cyl(0.06, 1.0, (0.15, 0, 0.7), 'b9bec8', v=8, rot=(0, R(20), 0)), sph(0.16, (0.33, 0, 1.17), 'e2504a', seg=10)])
prop('spring', [tor(0.55, 0.07, (0, 0, 0.1 + i*0.16), 'f2c21b', seg=14) for i in range(4)] + [cyl(0.7, 0.08, (0, 0, 0.74), 'f2c21b', v=14)])
prop('tack', [cyl(0.5, 0.15, (0, 0, 1.0), 'e2504a', v=12), cyl(0.3, 0.5, (0, 0, 0.7), 'e2504a', v=12, r2=0.4), cyl(0.05, 0.5, (0, 0, 0.25), 'b9bec8', v=6, r2=0.01, rot=(R(180), 0, 0))])
prop('flag', [cyl(0.07, 3.2, (0, 0, 1.6), 'f3efe6', v=8), box((1.3, 0.05, 0.8), (0.68, 0, 2.7), 'e2504a', 0.01), sph(0.13, (0, 0, 3.25), 'f2c21b', seg=8), cyl(0.6, 0.15, (0, 0, 0.07), 'f2c21b', v=14)])
prop('chase_eraser', [box((5.6, 2.6, 3.4), (0, 0, 1.7), 'f08ea0', 0.5), box((5.7, 2.7, 0.8), (0, 0, 1.2), '8a8f9c', 0.1), box((1.2, 0.1, 0.25), (-1.0, -1.32, 2.75), '3a1820', 0.02, rot=(0, R(20), 0)),
                      box((1.2, 0.1, 0.25), (1.0, -1.32, 2.75), '3a1820', 0.02, rot=(0, R(-20), 0)), box((2.2, 0.1, 0.5), (0, -1.32, 1.95), '3a1820', 0.05)] + eyes(0, -1.3, 2.4, 0.3, 2.0))

# ---------------------------------------------------------------- 3D bosses (jointed: the game moves the named parts)
b = join('eraserboss_body', [box((3.0, 1.8, 3.6), (0, 0, 2.6), 'f08ea0', 0.45), box((3.1, 1.9, 0.6), (0, 0, 1.6), '8a8f9c', 0.08), box((0.5, 0.2, 0.5), (0, -0.95, 1.6), 'b9bec8', 0.05),
                             box((0.9, 0.1, 0.22), (-0.6, -0.92, 3.7), '3a1820', 0.02, rot=(0, R(22), 0)), box((0.9, 0.1, 0.22), (0.6, -0.92, 3.7), '3a1820', 0.02, rot=(0, R(-22), 0)),
                             box((1.5, 0.1, 0.5), (0, -0.92, 2.75), '3a1820', 0.06), box((1.3, 0.12, 0.16), (0, -0.93, 2.92), 'fffbe8', 0.02),
                             box((0.9, 1.0, 1.0), (-0.75, 0, 0.5), 'e87a90', 0.2), box((0.9, 1.0, 1.0), (0.75, 0, 0.5), 'e87a90', 0.2)] + eyes(0, -0.9, 3.35, 0.24, 1.2))
aL = join('eraserboss_armL', [box((0.7, 0.7, 1.7), (-2.0, 0, 2.3), 'f08ea0', 0.25), box((1.1, 1.1, 1.0), (-2.0, 0, 1.3), 'e87a90', 0.3)], (-1.6, 0, 3.1))
aR = join('eraserboss_armR', [box((0.7, 0.7, 1.7), (2.0, 0, 2.3), 'f08ea0', 0.25), box((1.1, 1.1, 1.0), (2.0, 0, 1.3), 'e87a90', 0.3)], (1.6, 0, 3.1))
group('eraserboss', [b, aL, aR])

b = join('walker_body', [box((2.6, 2.2, 1.5), (0, 0, 3.4), '8d6a4a', 0.2), box((2.0, 0.2, 0.7), (0, -1.12, 3.5), '9fd3e8', 0.05), box((0.9, 0.9, 0.5), (0.7, 0.3, 4.3), 'c0552f', 0.08),
                         box((0.8, 0.7, 0.4), (-0.8, 0.2, 4.25), '7a8a94', 0.08), cyl(0.12, 1.3, (0.9, 0.6, 4.9), '55585f', v=8), sph(0.16, (0.9, 0.6, 5.6), 'ff5a4a', seg=8, glow=1),
                         cyl(0.3, 1.6, (-1.5, -0.6, 3.2), '55585f', v=10, rot=(R(90), 0, 0)), cyl(0.36, 0.3, (-1.5, -1.5, 3.2), 'd9a13b', v=10, rot=(R(90), 0, 0)),
                         box((0.7, 0.1, 0.5), (0.9, -1.12, 2.95), 'f2c21b', 0.02), sph(0.5, (0, -0.3, 4.35), 'c8553a', (1, 1, 0.9), seg=12), cyl(0.6, 0.12, (0, -0.3, 4.72), '3a2a4a', v=14),
                         cyl(0.35, 0.4, (0, -0.3, 4.95), '3a2a4a', v=12)] + eyes(0, -0.75, 4.42, 0.1, 0.34))
legs = []
for s, n in ((-1, 'L'), (1, 'R')):
    legs.append(join('walker_leg' + n, [box((0.45, 0.5, 1.5), (s*0.9, 0.2, 2.1), '7a8a94', 0.08, rot=(R(-18), 0, 0)), sph(0.32, (s*0.9, 0.45, 1.4), 'd9a13b', seg=10),
                                        box((0.4, 0.45, 1.4), (s*0.9, 0.15, 0.75), '8d6a4a', 0.08, rot=(R(20), 0, 0)), box((1.0, 1.5, 0.3), (s*0.9, -0.2, 0.15), '55585f', 0.08)], (s*0.9, 0, 2.8)))
group('walker', [b] + legs)

b = join('giant_body', [ico(1.9, (0, 0, 3.0), '8f968c', (1.1, 0.8, 1.1), 2), ico(1.3, (0, 0, 1.1), '7d8479', (1.2, 0.8, 0.85), 2), ico(1.0, (0, -0.2, 5.0), '9aa196', (1.0, 0.85, 0.9), 2),
                        sph(0.6, (-0.9, -0.5, 4.0), '5e9a4a', (1.2, 1, 0.5), seg=8), sph(0.7, (0.6, -0.3, 2.2), '5e9a4a', (1.2, 1, 0.5), seg=8), sph(0.5, (0.3, 0.1, 5.75), '5e9a4a', (1.4, 1.2, 0.4), seg=8),
                        box((0.8, 0.1, 0.16), (0, -0.98, 4.7), '2a2e2a', 0.02), box((0.5, 0.12, 0.14), (-0.42, -0.98, 5.38), '2a2e2a', 0.02, rot=(0, R(15), 0)),
                        box((0.5, 0.12, 0.14), (0.42, -0.98, 5.38), '2a2e2a', 0.02, rot=(0, R(-15), 0))] + eyes(0, -0.93, 5.15, 0.15, 0.8, 'ffe9a0'))
parts = [b]
for s, n in ((-1, 'L'), (1, 'R')):
    parts.append(join('giant_arm' + n, [ico(0.75, (s*2.6, 0, 3.2), '8f968c', (0.8, 0.8, 1.3), 2), ico(0.9, (s*2.8, -0.1, 1.7), '7d8479', (1, 1, 1), 2)], (s*2.2, 0, 4.0)))
    parts.append(join('giant_crystal' + n, [ico(0.55, (s*2.0, 0, 4.9), '6fd0ff' if s < 0 else 'c98bff', (0.7, 0.7, 1.5), 1, glow=1.2),
                                            ico(0.35, (s*2.4, 0.2, 4.6), '6fd0ff' if s < 0 else 'c98bff', (0.7, 0.7, 1.4), 1, rot=(0, R(s*25), 0), glow=1.2)], (s*2.0, 0, 4.4)))
group('giant', parts)

# ---------------------------------------------------------------- space, speeder, kart, van
prop('fighter', [sph(0.9, (0, 0, 0), 'e9e4d8', (1, 2.6, 0.75)), sph(0.55, (0, -0.5, 0.42), '8fd6f0', (0.9, 1.5, 0.8)), sph(0.5, (0, 0.5, 0.48), '8fd6f0', (0.9, 1.3, 0.8)),
                 box((3.6, 1.3, 0.14), (0, 0.6, -0.05), 'c43d35', 0.04), box((0.5, 1.3, 0.16), (-1.2, 0.6, -0.04), 'e9e4d8', 0.03), box((0.5, 1.3, 0.16), (1.2, 0.6, -0.04), 'e9e4d8', 0.03),
                 cyl(0.3, 1.2, (-0.65, 1.7, 0), '7a8a94', v=12, rot=(R(90), 0, 0)), cyl(0.3, 1.2, (0.65, 1.7, 0), '7a8a94', v=12, rot=(R(90), 0, 0)),
                 cyl(0.22, 0.1, (-0.65, 2.32, 0), '6fd0ff', v=12, rot=(R(90), 0, 0), glow=2), cyl(0.22, 0.1, (0.65, 2.32, 0), '6fd0ff', v=12, rot=(R(90), 0, 0), glow=2),
                 cyl(0.06, 1.4, (-1.7, -0.3, -0.05), '55585f', v=6, rot=(R(90), 0, 0)), cyl(0.06, 1.4, (1.7, -0.3, -0.05), '55585f', v=6, rot=(R(90), 0, 0)),
                 box((0.12, 0.9, 0.8), (0, 1.6, 0.6), 'c43d35', 0.03), box((0.5, 0.5, 0.05), (0, -1.6, 0.42), 'f2c21b', 0.01, rot=(R(-18), 0, 0)), box((0.7, 0.9, 0.3), (0, 1.1, -0.5), 'b06a3a', 0.05)])
prop('fighter_open', [sph(0.9, (0, 0, -0.1), 'e9e4d8', (1, 2.6, 0.6)), box((0.9, 2.2, 0.1), (0, 0, 0.18), '3a3a44', 0.02),
                 box((3.6, 1.3, 0.14), (0, 0.6, -0.05), 'c43d35', 0.04), box((0.5, 1.3, 0.16), (-1.2, 0.6, -0.04), 'e9e4d8', 0.03), box((0.5, 1.3, 0.16), (1.2, 0.6, -0.04), 'e9e4d8', 0.03),
                 cyl(0.3, 1.2, (-0.65, 1.7, 0), '7a8a94', v=12, rot=(R(90), 0, 0)), cyl(0.3, 1.2, (0.65, 1.7, 0), '7a8a94', v=12, rot=(R(90), 0, 0)),
                 cyl(0.22, 0.1, (-0.65, 2.32, 0), '6fd0ff', v=12, rot=(R(90), 0, 0), glow=2), cyl(0.22, 0.1, (0.65, 2.32, 0), '6fd0ff', v=12, rot=(R(90), 0, 0), glow=2),
                 cyl(0.06, 1.4, (-1.7, -0.3, -0.05), '55585f', v=6, rot=(R(90), 0, 0)), cyl(0.06, 1.4, (1.7, -0.3, -0.05), '55585f', v=6, rot=(R(90), 0, 0)),
                 box((0.12, 0.9, 0.8), (0, 1.6, 0.6), 'c43d35', 0.03), box((0.9, 0.08, 0.5), (0, -1.5, 0.4), '8fd6f0', 0.02, rot=(R(-35), 0, 0)), box((0.7, 0.9, 0.3), (0, 1.1, -0.5), 'b06a3a', 0.05)])
prop('enemyship', [sph(0.7, (0, 0, 0), '6a4a7a', (1, 1.8, 0.8)), sph(0.4, (0, -0.6, 0.25), 'c98bff', (1, 1.2, 0.7), glow=0.5), box((3.0, 0.8, 0.12), (0, 0.3, 0), 'b0492f', 0.03, rot=(0, 0, 0)),
                   box((0.9, 0.6, 0.14), (-1.3, -0.2, 0), '7a8a94', 0.03, rot=(0, 0, R(30))), box((0.9, 0.6, 0.14), (1.3, -0.2, 0), '7a8a94', 0.03, rot=(0, 0, R(-30)))]
     + [cyl(0.1, 0.6, (x, 0.2 + abs(x)*0.1, 0.25), 'd8d2c2', v=6, r2=0.005) for x in (-1.2, -0.7, 0.7, 1.2)] + [cyl(0.1, 0.9, (x, -1.1, 0), 'd8d2c2', v=6, r2=0.005, rot=(R(90), 0, 0)) for x in (-0.3, 0.3)])
prop('mine', [ico(0.8, (0, 0, 0), '7a7f88', sub=2), box((0.9, 0.1, 0.16), (0, -0.74, 0.28), '2a2e2a', 0.02)] + eyes(0, -0.72, 0.05, 0.14, 0.5, 'ffd84a')
     + [cyl(0.12, 0.5, (0.95*x, 0.95*y, 0.95*z), 'c0552f', v=6, rot=r) for (x, y, z, r) in ((1, 0, 0, (0, R(90), 0)), (-1, 0, 0, (0, R(90), 0)), (0, 1, 0, (R(90), 0, 0)), (0, 0, 1, (0, 0, 0)), (0, 0, -1, (0, 0, 0)))]
     + [sph(0.14, (1.2*x, 1.2*y, 1.2*z), 'ff5a4a', seg=8, glow=1.5) for (x, y, z) in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, 0, 1), (0, 0, -1))])
prop('junk', [ico(1.0, (0, 0, 0), '8d6a4a', (1.2, 0.9, 0.7), 1), box((1.2, 0.2, 0.9), (0.5, 0.3, 0.4), '7a8a94', 0.03, rot=(R(30), R(20), 0)), cyl(0.25, 1.4, (-0.5, 0, 0.3), 'c0552f', v=8, rot=(R(60), 0, R(40)))])
prop('asteroid', [ico(1.0, (0, 0, 0), '8a7a8f', (1.2, 1.0, 0.85), 2), ico(0.5, (0.7, 0.3, 0.3), '7a6a80', sub=1)])
prop('speeder', [box((0.7, 2.6, 0.45), (0, 0, 0.5), 'b06a3a', 0.15), box((0.6, 0.9, 0.2), (0, 0.3, 0.8), '6b3f1e', 0.08), cyl(0.3, 0.9, (0, -1.5, 0.5), '7a8a94', v=10, rot=(R(90), 0, 0)),
                 box((1.5, 0.08, 0.08), (0, -0.9, 1.0), '55585f', 0.02), cyl(0.05, 0.5, (0, -0.9, 0.8), '55585f', v=6), cyl(0.22, 0.6, (-0.5, 1.2, 0.45), '8a7a5a', v=10, rot=(R(90), 0, 0)),
                 cyl(0.22, 0.6, (0.5, 1.2, 0.45), '8a7a5a', v=10, rot=(R(90), 0, 0)), cyl(0.3, 0.12, (-0.4, -0.6, 0.2), '6fd0ff', v=12, glow=2), cyl(0.3, 0.12, (0.4, 0.8, 0.2), '6fd0ff', v=12, glow=2),
                 cyl(0.3, 0.12, (0.4, -0.6, 0.2), '6fd0ff', v=12, glow=2), cyl(0.3, 0.12, (-0.4, 0.8, 0.2), '6fd0ff', v=12, glow=2), sph(0.16, (0, -1.95, 0.5), 'ffd84a', seg=8, glow=1.5)])
def wheels(xs, ys, r, w, z=None):
    return [cyl(r, w, (x, y, r if z is None else z), '26262c', v=14, rot=(0, R(90), 0)) for x in xs for y in ys] + [cyl(r*0.5, w + 0.02, (x, y, r if z is None else z), 'c8ccd4', v=10, rot=(0, R(90), 0)) for x in xs for y in ys]
prop('kart', [box((1.1, 2.3, 0.35), (0, 0, 0.42), 'e2504a', 0.12), box((1.5, 0.5, 0.12), (0, -1.2, 0.3), 'f2c21b', 0.04), box((1.4, 0.12, 0.5), (0, 1.15, 0.85), 'f2c21b', 0.04),
              box((0.9, 0.5, 0.5), (0, 0.75, 0.75), '3a3a44', 0.1), box((0.8, 0.5, 0.25), (0, -0.1, 0.62), '2a2a30', 0.06), cyl(0.2, 0.06, (0, -0.5, 0.85), '2a2a30', v=12, rot=(R(60), 0, 0))] + wheels((-0.72, 0.72), (-0.8, 0.8), 0.3, 0.28))
prop('van', [box((1.9, 4.2, 1.2), (0, 0, 0.95), '4f9ad8', 0.18), box((1.8, 3.0, 0.8), (0, 0.4, 1.9), '4f9ad8', 0.2), box((1.7, 0.1, 0.6), (0, -1.12, 1.85), 'bfe6f5', 0.03, rot=(R(-12), 0, 0)),
             box((1.92, 2.4, 0.5), (0, 0.5, 1.95), 'bfe6f5', 0.03), box((1.94, 0.25, 0.9), (0, -0.2, 1.9), '4f9ad8', 0.03), box((1.94, 0.25, 0.9), (0, 1.1, 1.9), '4f9ad8', 0.03),
             box((1.96, 4.24, 0.18), (0, 0, 0.75), 'f3efe6', 0.02), sph(0.16, (-0.65, -2.1, 0.9), 'fff2b0', seg=8, glow=1.5), sph(0.16, (0.65, -2.1, 0.9), 'fff2b0', seg=8, glow=1.5),
             box((1.5, 0.3, 0.25), (0, -2.1, 0.5), 'c8ccd4', 0.05), box((1.2, 1.6, 0.12), (0, 0.5, 2.36), 'c8a06a', 0.03)] + wheels((-0.9, 0.9), (-1.3, 1.3), 0.4, 0.3))
prop('canyonrock', [ico(1.0, (0, 0, 1.2), 'c0623a', (1.3, 1.2, 1.9), 2), ico(0.8, (0.9, 0.3, 0.6), 'a8502f', (1.1, 1, 1.2), 1), box((2.2, 2.0, 0.25), (0, 0, 1.6), 'd88a55', 0.08, rot=(R(6), R(-5), 0))])
prop('arch', [box((1.2, 1.2, 6), (-4.2, 0, 3), 'c0623a', 0.3), box((1.2, 1.2, 6), (4.2, 0, 3), 'c0623a', 0.3), box((9.6, 1.4, 1.2), (0, 0, 6.3), 'a8502f', 0.3), box((3.0, 0.1, 0.7), (0, -0.72, 6.3), 'f2c21b', 0.03)])
prop('cone', [cyl(0.4, 0.9, (0, 0, 0.5), 'ff8a2a', v=12, r2=0.06), box((0.9, 0.9, 0.08), (0, 0, 0.04), 'ff8a2a', 0.02), cyl(0.27, 0.16, (0, 0, 0.5), 'fffbe8', v=12, r2=0.2)])
prop('boostpad', [box((2.4, 3.0, 0.08), (0, 0, 0.04), '2a2a30', 0.02), box((1.4, 0.4, 0.1), (0, -0.6, 0.06), '6dff7a', 0.02, glow=1.2), box((1.4, 0.4, 0.1), (0, 0.3, 0.06), '6dff7a', 0.02, glow=1.2)])
prop('barrier', [box((2.6, 0.5, 0.9), (0, 0, 0.45), 'f3efe6', 0.08), box((0.6, 0.52, 0.92), (-0.7, 0, 0.45), 'e2504a', 0.05), box((0.6, 0.52, 0.92), (0.7, 0, 0.45), 'e2504a', 0.05)])

# ---------------------------------------------------------------- Inkmoor kingdom and dungeons
prop('bush', [ico(0.75, (0, 0, 0.6), '4fae4a', (1.1, 1.1, 0.85), 2), ico(0.45, (0.5, -0.2, 0.45), '6dc45a', sub=1), ico(0.4, (-0.5, 0.2, 0.5), '3f9a3f', sub=1), sph(0.09, (0.2, -0.6, 0.8), 'ffb0c8', seg=6)])
prop('tree', [cyl(0.35, 1.8, (0, 0, 0.9), '8a5a2b', v=8, r2=0.25), ico(1.4, (0, 0, 2.6), '3f9a3f', (1, 1, 0.9), 2), ico(0.9, (0.7, 0.3, 3.4), '4fae4a', sub=1), ico(0.8, (-0.7, -0.2, 3.2), '5cc050', sub=1)])
prop('rock', [ico(0.9, (0, 0, 0.55), '8d939c', (1.1, 1, 0.75), 2), ico(0.5, (0.6, 0.3, 0.3), '7a808a', sub=1)])
prop('torch', [cyl(0.1, 1.5, (0, 0, 0.75), '8a5a2b', v=8), cyl(0.2, 0.25, (0, 0, 1.55), '55585f', v=8, r2=0.26), ico(0.24, (0, 0, 1.85), 'ffb03a', (1, 1, 1.5), 1, glow=2)])
prop('chest', [box((1.2, 0.8, 0.6), (0, 0, 0.3), 'b0492f', 0.06), cyl(0.4, 1.2, (0, 0, 0.6), 'c0552f', v=14, rot=(0, R(90), 0)), box((1.24, 0.84, 0.1), (0, 0, 0.58), 'f2c21b', 0.02),
               box((0.2, 0.1, 0.3), (0, -0.42, 0.5), 'f2c21b', 0.03), box((0.12, 0.84, 0.62), (-0.45, 0, 0.3), 'f2c21b', 0.02), box((0.12, 0.84, 0.62), (0.45, 0, 0.3), 'f2c21b', 0.02)])
prop('lockdoor', [box((2.0, 0.5, 2.4), (0, 0, 1.2), '8a5a2b', 0.08), box((2.04, 0.54, 0.2), (0, 0, 0.5), '55585f', 0.02), box((2.04, 0.54, 0.2), (0, 0, 1.9), '55585f', 0.02),
                  cyl(0.28, 0.6, (0, 0, 1.2), 'f2c21b', v=12, rot=(R(90), 0, 0)), box((0.12, 0.62, 0.3), (0, 0, 1.0), '1b1b22', 0.02)])
prop('crystal', [ico(0.5, (0, 0, 0.8), '6fd0ff', (0.7, 0.7, 1.6), 1, glow=1.2), ico(0.3, (0.35, 0.1, 0.4), '9be2ff', (0.7, 0.7, 1.3), 1, rot=(0, R(25), 0), glow=1.2), cyl(0.6, 0.2, (0, 0, 0.1), '7a808a', v=8)])
prop('crystal_on', [ico(0.5, (0, 0, 0.8), 'ffd84a', (0.7, 0.7, 1.6), 1, glow=2), ico(0.3, (0.35, 0.1, 0.4), 'ffe98a', (0.7, 0.7, 1.3), 1, rot=(0, R(25), 0), glow=2), cyl(0.6, 0.2, (0, 0, 0.1), '7a808a', v=8)])
prop('pot', [sph(0.5, (0, 0, 0.45), 'c0764a', (1, 1, 0.9), seg=12), cyl(0.3, 0.2, (0, 0, 0.9), 'c0764a', v=12, r2=0.36), cyl(0.3, 0.04, (0, 0, 1.0), '5a3520', v=12)])
prop('house', [box((3.2, 3.0, 2.0), (0, 0, 1.0), 'f3e6c8', 0.06), cyl(2.6, 1.6, (0, 0, 2.8), 'c0552f', v=4, r2=0.1, rot=(0, 0, R(45))), box((0.8, 0.1, 1.3), (0, -1.5, 0.65), '8a5a2b', 0.03),
                box((0.7, 0.1, 0.6), (-1.0, -1.5, 1.3), '9fd3e8', 0.03), box((0.5, 0.5, 1.0), (0.9, 0.5, 3.0), '8d939c', 0.04)])
prop('tower', [cyl(1.5, 6.0, (0, 0, 3.0), 'b8bcc6', v=12, r2=1.3), cyl(1.9, 2.0, (0, 0, 7.0), '7a5ad0', v=12, r2=0.05), box((0.6, 0.1, 1.0), (0, -1.45, 0.5), '8a5a2b', 0.03),
               box((0.4, 0.1, 0.6), (0, -1.36, 4.2), '2a2a30', 0.03), cyl(0.04, 0.9, (0, 0, 8.4), 'f3efe6', v=6), box((0.5, 0.03, 0.3), (0.27, 0, 8.6), 'e2504a', 0.01)])
prop('sign', [cyl(0.07, 1.1, (0, 0, 0.55), '8a5a2b', v=6), box((1.1, 0.1, 0.6), (0, 0, 1.2), 'd9a35a', 0.03), box((0.7, 0.02, 0.08), (0, -0.06, 1.3), '5a3520', 0.01), box((0.5, 0.02, 0.08), (0, -0.06, 1.1), '5a3520', 0.01)])
prop('fence', [box((0.16, 0.16, 0.9), (x, 0, 0.45), 'd9a35a', 0.03) for x in (-0.8, 0, 0.8)] + [box((2.0, 0.08, 0.14), (0, 0, z), 'c8904a', 0.02) for z in (0.3, 0.7)])
prop('bomb', [sph(0.32, (0, 0, 0.32), '26262c', seg=12), cyl(0.07, 0.12, (0, 0, 0.66), '55585f', v=8), cyl(0.02, 0.18, (0.03, 0, 0.8), 'c8a06a', v=6, rot=(0, R(20), 0)), sph(0.06, (0.07, 0, 0.9), 'ffb03a', seg=6, glow=2)])
prop('arrow', [cyl(0.03, 0.9, (0, 0, 0), 'c8a06a', v=6, rot=(R(90), 0, 0)), cyl(0.08, 0.2, (0, -0.52, 0), 'b9bec8', v=6, r2=0.003, rot=(R(90), 0, 0)), box((0.2, 0.2, 0.02), (0, 0.4, 0), 'e2504a', 0.005)])
prop('boomerang', [box((0.6, 0.16, 0.06), (0.2, 0, 0), 'c8904a', 0.03, rot=(0, 0, R(35))), box((0.6, 0.16, 0.06), (-0.2, 0, 0), 'c8904a', 0.03, rot=(0, 0, R(-35))), box((0.16, 0.17, 0.065), (0.38, 0.13, 0), 'e2504a', 0.02, rot=(0, 0, R(35)))])
prop('pillar', [cyl(0.7, 0.3, (0, 0, 0.15), '6f757f', v=10), cyl(0.5, 2.6, (0, 0, 1.6), '8d939c', v=10), cyl(0.75, 0.3, (0, 0, 3.05), '6f757f', v=10)])
prop('pedestal', [cyl(0.9, 0.3, (0, 0, 0.15), '8d939c', v=10), cyl(0.5, 0.9, (0, 0, 0.75), 'a3a9b3', v=10), cyl(0.75, 0.2, (0, 0, 1.3), '8d939c', v=10)])
prop('water_lily', [cyl(0.8, 0.08, (0, 0, 0.04), '4fae4a', v=14), sph(0.2, (0.2, 0.1, 0.16), 'ffb0c8', (1, 1, 0.7), seg=8)])

# ---------------------------------------------------------------- export
out = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))
os.makedirs(out, exist_ok=True)
glb = os.path.join(out, 'props.glb')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=False, export_materials='EXPORT',
                          export_animations=False, export_cameras=False, export_lights=False)
with open(os.path.join(out, 'pack.js'), 'w') as f:
    f.write('// made by tools/build_props.py: props.glb as base64, for file:// only\nwindow.RICK_GLB="' + base64.b64encode(open(glb, 'rb').read()).decode() + '";\n')
tris = sum(len(o.data.loop_triangles) or (o.data.calc_loop_triangles() or len(o.data.loop_triangles)) for o in bpy.data.objects if o.type == 'MESH')
print('PROPS', len(ROOTS), 'triangles', tris, 'bytes', os.path.getsize(glb))

if '--' in sys.argv and 'preview' in sys.argv:
    png = sys.argv[sys.argv.index('preview') + 1]
    cols = 9
    for i, o in enumerate(ROOTS):
        o.location = ((i % cols)*8, 0, -(i//cols)*9)
    rows = (len(ROOTS) + cols - 1)//cols
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = cols*8 + 2
    co = bpy.data.objects.new('c', cam); bpy.context.scene.collection.objects.link(co)
    co.location = ((cols - 1)*4 + 18, -60, -(rows - 1)*4.5 + 3 + 22); co.rotation_euler = (R(70), 0, R(17))
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (R(50), 0, R(30)); bpy.context.scene.collection.objects.link(sun)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.5, 0.55, 0.65, 1); bpy.context.scene.world = w
    sc = bpy.context.scene; sc.camera = co; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False
    sc.render.resolution_x = 1500; sc.render.resolution_y = int(1500*rows*9/(cols*8)) + 100; sc.render.filepath = png
    bpy.ops.render.render(write_still=True)
