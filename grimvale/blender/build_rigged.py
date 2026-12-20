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
# the right forearm and hand as a loose, unskinned piece called 'fparm', for the first-person view:
# wrist at 0,0,0, the forearm pointing forward (-z in the game), the back of the hand up, the fingers curled into a grip
from mathutils import Vector, Matrix
import bmesh
def bone_pos(n):
    b = [b for b in arm.data.bones if b.name.endswith(n)]; return arm.matrix_world @ b[0].head_local if b else None
elbow, wrist = bone_pos('RightForeArm'), bone_pos('RightHand')
FPARM = False   # the cut-out first-person arm is no longer used: the game shows the whole model from its eyes instead
if FPARM and elbow and wrist:
    ob = kids[0]; me = ob.data; names = {g.index: g.name for g in ob.vertex_groups}
    ad = arm.animation_data; act, nla = (ad.action, ad.use_nla) if ad else (None, False)
    if ad: ad.action = None; ad.use_nla = False
    for pb in arm.pose.bones: pb.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    fwd = (wrist - elbow).normalized()
    def curl(pb, ang, axis=None):                       # bend a finger bone toward the palm (down, in the rest pose)
        head, d = pb.head.copy(), (pb.tail - pb.head).normalized()
        a = d.cross(Vector((0, 0, 1))).normalized() if axis is None else axis
        if (Matrix.Rotation(.1, 3, a) @ d).z > d.z: a = -a
        pb.matrix = Matrix.Translation(head) @ Matrix.Rotation(ang, 4, a) @ Matrix.Translation(-head) @ pb.matrix; bpy.context.view_layer.update()
    for pb in arm.pose.bones:                            # parents come before children in this list
        n = pb.name
        if 'RightHand' not in n or n.endswith('RightHand'): continue
        if 'Thumb' in n: curl(pb, .55, fwd); curl(pb, .35)
        else: curl(pb, 1.25 if n.endswith('1') else 1.45)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); posed = ev.to_mesh()
    def is_arm(v):
        best = max(v.groups, key=lambda g: g.weight, default=None)
        return bool(best) and ('RightForeArm' in names[best.group] or 'RightHand' in names[best.group])
    bm = bmesh.new(); bm.from_mesh(posed); bm.verts.ensure_lookup_table(); ev.to_mesh_clear()
    keep = {v.index for v in me.vertices if is_arm(v)}
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(v.index in keep for v in f.verts)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    uvl = bm.loops.layers.uv.active; old = set(bm.faces)       # close the open elbow end so the arm is not a hollow tube
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    rim = next((l[uvl].uv.copy() for fc in old for l in fc.loops if l.edge.is_boundary or any(not (x in old) for x in l.vert.link_faces)), None) if uvl else None
    for fc in bm.faces:                                         # the added end is one plain color, taken from the rim
        if fc in old or rim is None: continue
        for l in fc.loops: l[uvl].uv = rim
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    f = (wrist - elbow).normalized(); u = Vector((0, 0, 1)); u = (u - f * u.dot(f)).normalized(); r = f.cross(u)
    for v in bm.verts:
        p = ob.matrix_world @ v.co - wrist; v.co = Vector((p.dot(r), p.dot(f), p.dot(u)))
    m2 = bpy.data.meshes.new('fparm'); bm.to_mesh(m2); bm.free()
    for m in me.materials: m2.materials.append(m)
    for pb in arm.pose.bones: pb.matrix_basis = Matrix.Identity(4)
    if ad: ad.action = act; ad.use_nla = nla
    o2 = bpy.data.objects.new('fparm', m2); bpy.context.scene.collection.objects.link(o2); print('fparm faces', len(m2.polygons))
for a in bpy.data.actions: a.name = a.name.split('_')[0]; print('animation', a.name, a.frame_range[:])
for o in bpy.data.objects: o.select_set(True)
out = os.path.normpath(os.path.join(HERE, '..', 'models', name + '.glb'))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=True, export_image_format='JPEG', export_jpeg_quality=82,
                          export_animation_mode='ACTIONS', export_optimize_animation_size=True, export_skins=True, export_materials='EXPORT')
print('wrote', name, os.path.getsize(out) // 1024, 'KB')
