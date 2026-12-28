"""Preview pictures of Tollen. Run by build_tollen.py when it is given --render (uses its variables)."""
import addon_utils
addon_utils.enable('cycles')
scene.render.engine = 'CYCLES'; cy = scene.cycles
cy.samples = int(os.environ.get('SAMPLES', 48)); cy.use_adaptive_sampling = True; cy.max_bounces = 4
try: cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
except Exception: cy.use_denoising = False
scene.render.resolution_x, scene.render.resolution_y = 1600, 900
scene.render.resolution_percentage = int(os.environ.get('PCT', 100))
scene.render.image_settings.file_format = 'JPEG'; scene.render.image_settings.quality = 88
scene.view_settings.view_transform = 'Filmic'; scene.view_settings.look = 'Medium High Contrast'
w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True
N, L = w.node_tree.nodes, w.node_tree.links
tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB')
L.new(tc.outputs['Generated'], sp.inputs[0]); L.new(sp.outputs['Z'], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0])
e = rp.color_ramp.elements; e[0].position, e[0].color = 0.0, (0.80, 0.66, 0.47, 1); e[1].position, e[1].color = 0.45, (0.25, 0.36, 0.45, 1)
N['Background'].inputs[1].default_value = 0.75
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN')); scene.collection.objects.link(sun)
sun.data.energy = 4.2; sun.data.color = (1, .83, .62); sun.data.angle = .02; sun.rotation_euler = [math.radians(a) for a in (52, 0, 48)]

def simple(name, col):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 1; return m
def mist(m, near, far):
    """fade towards the sky colour with distance, standing in for fog"""
    t = m.node_tree; b = t.nodes['Principled BSDF']; o = t.nodes['Material Output']
    cam = t.nodes.new('ShaderNodeCameraData'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = near*CM, far*CM
    em = t.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.62, .55, .44, 1); mx = t.nodes.new('ShaderNodeMixShader')
    t.links.new(cam.outputs['View Distance'], mr.inputs[0]); t.links.new(mr.outputs[0], mx.inputs[0]); t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(em.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o.inputs[0])
g = simple('Ground', (.17, .15, .065)); mist(g, 45, 330)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=220, y_segments=220, size=420)
for v in bm.verts:
    d = v.co.length; v.co.z = .25*n3(v.co, .12, 41) - .12 + max(0, d - 70) * (.12 + .32*n3(v.co, .012, 42)) if d > 28 else 0
    v.co *= CM
for f in bm.faces: f.smooth = True
me = bpy.data.meshes.new('Ground'); bm.to_mesh(me); bm.free(); me.materials.append(g)
scene.collection.objects.link(bpy.data.objects.new('Ground', me))
bm = bmesh.new()                                          # grass on the ground
for _ in range(26000):
    a, r = R.uniform(0, 6.283), 60 * R.random() ** .6; p = V((r*math.cos(a), r*math.sin(a), 0)); h = R.uniform(.2, .65)
    q = V((R.uniform(-1, 1), R.uniform(-1, 1), 0)).normalized() * .05; t = p + V((R.uniform(-.2, .2), R.uniform(-.2, .2), h))
    bm.faces.new([bm.verts.new(x * CM) for x in (p - q, p + q, t)])
me = bpy.data.meshes.new('Grass'); bm.to_mesh(me); bm.free(); gm = simple('Grass', (.27, .22, .08)); me.materials.append(gm); mist(gm, 45, 330)
scene.collection.objects.link(bpy.data.objects.new('Grass', me))
def person(x, y):                                         # 1.7 m stand-in, for scale only
    for c, s, col in (((0, 0, .42), (.15, .12, .42), (.05, .05, .07)), ((0, 0, 1.08), (.22, .16, .36), (.52, .06, .04)), ((0, 0, 1.56), (.12, .13, .15), (.45, .28, .18)), ((.3, -.1, 1.1), (.025, .025, 1.1), (.55, .4, .12))):
        bm = bmesh.new(); blob(bm, c, s); bmesh.ops.transform(bm, matrix=Matrix.Scale(CM, 4) @ Matrix.Translation((x, y, 0)), verts=bm.verts)
        me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); me.materials.append(simple('p', col)); scene.collection.objects.link(bpy.data.objects.new('person', me))
person(3.0, -21); person(-14, 1)
cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); scene.collection.objects.link(cam); scene.camera = cam
cam.data.clip_start, cam.data.clip_end = 10, 1e6
def shot(name, clip, frame, eye, look, lens):
    arm.animation_data.action = bpy.data.actions[clip]; scene.frame_set(frame)
    cam.location = V(eye) * CM; cam.data.lens = lens; cam.rotation_euler = (V(look) - V(eye)).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = os.path.join(ROOT, 'renders', name + '.jpg'); bpy.ops.render.render(write_still=True)
SHOTS = {
    'tollen-hero':  ('Tollen_Walk', 20, (8.5, -36, 2.0), (0, -4, 10.3), 30),
    'tollen-side':  ('Tollen_Idle', 0, (-46, -3, 9), (0, -2, 11), 38),
    'tollen-back':  ('Tollen_Idle', 0, (-19, 27, 21), (0, -1, 12.5), 34),
    'tollen-slam':  ('Tollen_Slam', 46, (17, -34, 3), (0, -4, 11.5), 28),
    'tollen-shake': ('Tollen_Shake', 53, (24, -24, 13), (0, -2, 11.5), 32),
}
for n, a in SHOTS.items():
    if not os.environ.get('ONLY') or n in os.environ['ONLY'].split(','): shot(n, *a)
