# Grimvale: shrinks a big textured prop (for example a Meshy export with a million faces) into a small .glb for the game:
#   blender -b -P build_props.py -- /path/to/prop.glb cart [faces] [piece] [level]
# It thins the mesh to about `faces` triangles (8000 if not given) and keeps only the color texture (1024, JPEG).
# When the file holds a row of several pieces side by side, `piece` (0 = first from the left) keeps just that one; add the word level to lay a tilted flat piece (a platform) flat. It stands the prop
# on the floor in the middle (0,0,0) and writes ../models/prop_<name>.glb. js/game.js sets the size and the team color.
import bpy, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:]
src, name, faces = args[0], args[1], int(args[2]) if len(args) > 2 else 8000
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
ms = [o for o in bpy.data.objects if o.type == 'MESH']
for o in [o for o in bpy.data.objects if o not in ms]: bpy.data.objects.remove(o)
bpy.context.view_layer.objects.active = ms[0]
for o in ms: o.select_set(True)
if len(ms) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
if len(args) > 3:   # keep one piece of a row: find the empty gaps along x, then delete every other piece
    import bmesh
    xs = sorted(v.co.x for v in o.data.vertices); w = xs[-1] - xs[0]; cuts = [xs[0] - 1] + [(a + b) / 2 for a, b in zip(xs, xs[1:]) if b - a > w * .01] + [xs[-1] + 1]
    a, b = cuts[int(args[3])], cuts[int(args[3]) + 1]
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not a < v.co.x < b], context='VERTS'); bm.to_mesh(o.data); bm.free()
    print('PIECES', len(cuts) - 1)
if 'level' in args:   # a flat piece drawn at a tilt: turn its thinnest direction straight up
    import numpy as np
    from mathutils import Matrix
    P = np.array([v.co[:] for v in o.data.vertices]); c = P.mean(0); w, V = np.linalg.eigh(np.cov((P - c).T)); up = Vector(V[:, 0]) * (1 if V[2, 0] > 0 else -1)
    R = up.rotation_difference(Vector((0, 0, 1))).to_matrix().to_4x4(); o.data.transform(Matrix.Translation(Vector(c)) @ R @ Matrix.Translation(-Vector(c)))
d = o.modifiers.new('thin', 'DECIMATE'); d.ratio = min(1, faces / max(1, len(o.data.polygons)))
bpy.ops.object.modifier_apply(modifier='thin')
vs = [v.co for v in o.data.vertices]
lo = Vector([min(v[i] for v in vs) for i in range(3)]); hi = Vector([max(v[i] for v in vs) for i in range(3)])
off = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
for v in o.data.vertices: v.co -= off
for m in o.data.materials:
    nt = m.node_tree; bsdf = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    keep = bsdf.inputs['Base Color'].links[0].from_node.name if bsdf.inputs['Base Color'].links else ''
    if keep and nt.nodes[keep].image: nt.nodes[keep].image.scale(1024, 1024)
    for inp in bsdf.inputs:
        if inp.name != 'Base Color':
            for l in list(inp.links): nt.links.remove(l)
    for nm in [n.name for n in nt.nodes if n.type in ('TEX_IMAGE', 'NORMAL_MAP', 'SEPARATE_COLOR') and n.name != keep]: nt.nodes.remove(nt.nodes[nm])
    bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = .8
o.name = 'prop'
bpy.ops.export_scene.gltf(filepath=os.path.join(HERE, '..', 'models', 'prop_' + name + '.glb'), export_format='GLB', export_image_format='JPEG', export_jpeg_quality=80, export_apply=True)
print('PROP', name, len(o.data.polygons), [round(x, 2) for x in hi - lo])
