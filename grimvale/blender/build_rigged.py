# Grimvale: turns a rigged, textured, animated character (for example a Meshy export with Walking and Running) into a small
# .glb the game can play:   blender -b -P build_rigged.py -- /path/to/character.glb bulwark
# It keeps the skeleton, the mesh and every animation, drops helper objects, keeps only the color texture (shrunk to 1024, JPEG)
# and writes ../models/<name>.glb. js/heroes.js plays the animations (see RIGS there).
import bpy, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src, name = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for pb in arm.pose.bones: pb.custom_shape = None
kids = [o for o in bpy.data.objects if o.parent == arm]
for o in [o for o in bpy.data.objects if o != arm and o not in kids]: bpy.data.objects.remove(o)
for o in kids:
    for m in o.data.materials:
        nt = m.node_tree; bsdf = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
        keep = bsdf.inputs['Base Color'].links[0].from_node.name if bsdf.inputs['Base Color'].links else ''
        if keep and nt.nodes[keep].image: nt.nodes[keep].image.scale(1024, 1024)
        for inp in bsdf.inputs:
            if inp.name != 'Base Color':
                for l in list(inp.links): nt.links.remove(l)
        for nm in [n.name for n in nt.nodes if n.type in ('TEX_IMAGE', 'NORMAL_MAP', 'SEPARATE_COLOR') and n.name != keep]: nt.nodes.remove(nt.nodes[nm])
        bsdf = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]; bsdf.inputs['Metallic'].default_value = 0; bsdf.inputs['Roughness'].default_value = .8
for a in bpy.data.actions: a.name = a.name.split('_')[0]; print('animation', a.name, a.frame_range[:])
for o in bpy.data.objects: o.select_set(True)
out = os.path.normpath(os.path.join(HERE, '..', 'models', name + '.glb'))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=True, export_image_format='JPEG', export_jpeg_quality=82,
                          export_animation_mode='ACTIONS', export_optimize_animation_size=True, export_skins=True, export_materials='EXPORT')
print('wrote', name, os.path.getsize(out) // 1024, 'KB')
