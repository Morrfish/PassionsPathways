# Grimvale: shrinks a big textured weapon model (for example a Meshy export) into a small .glb a hero can hold:
#   blender -b -P build_weapon.py -- /path/to/weapon.glb saffron 0.9 "0,0,90" "0.5,0.2,0.4" [faces]
# saffron  = the hero's id; writes ../models/saffron_weapon.glb (js/heroes.js uses it in place of the built weapon)
# 0.9      = how long the weapon is in the game, along its longest side
# "0,0,90" = turns in degrees around Blender's x, y, z so the business end points along +Y and the top along +Z
#            (in the game that is forward and up)
# "0.5,0.2,0.4" = where the hand grips it, as a fraction of its box after turning: left to right, back to front, bottom to top
# It thins the mesh to about `faces` triangles (4000 if not given) and keeps only the color texture (512, JPEG).
import bpy, os, sys
from math import radians
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__))
a = sys.argv[sys.argv.index('--') + 1:]
src, name, length = a[0], a[1], float(a[2]); rot = [radians(float(v)) for v in a[3].split(',')]; grip = [float(v) for v in a[4].split(',')]; faces = int(a[5]) if len(a) > 5 else 4000; part = a[6] if len(a) > 6 else 'gun'   # 'shield' writes <hero>_shield.glb
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.data.objects if o.type == 'MESH']
for o in [o for o in bpy.data.objects if o not in ms]: bpy.data.objects.remove(o)
bpy.context.view_layer.objects.active = ms[0]
for o in ms: o.select_set(True)
if len(ms) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
d = o.modifiers.new('thin', 'DECIMATE'); d.ratio = min(1, faces / max(1, len(o.data.polygons)))
bpy.ops.object.modifier_apply(modifier='thin')
o.data.transform(Euler(rot).to_matrix().to_4x4())
vs = [v.co for v in o.data.vertices]
lo = Vector([min(v[i] for v in vs) for i in range(3)]); hi = Vector([max(v[i] for v in vs) for i in range(3)]); k = length / max(hi - lo)
off = Vector([lo[i] + (hi[i] - lo[i]) * grip[i] for i in range(3)])
for v in o.data.vertices: v.co = (v.co - off) * k
for m in o.data.materials:
    nt = m.node_tree; bsdf = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    keep = bsdf.inputs['Base Color'].links[0].from_node.name if bsdf.inputs['Base Color'].links else ''
    if keep and nt.nodes[keep].image: nt.nodes[keep].image.scale(512, 512)
    for inp in bsdf.inputs:
        if inp.name != 'Base Color':
            for l in list(inp.links): nt.links.remove(l)
    for nm in [n.name for n in nt.nodes if n.type in ('TEX_IMAGE', 'NORMAL_MAP', 'SEPARATE_COLOR') and n.name != keep]: nt.nodes.remove(nt.nodes[nm])
    bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = .8
o.name = part
bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, '..', 'models', name + ('_weapon' if part == 'gun' else '_' + part) + '.glb'), export_format='GLB', export_image_format='JPEG', export_jpeg_quality=82, export_apply=True)
print('WEAPON', name, len(o.data.polygons), [round(x * k, 2) for x in hi - lo])
