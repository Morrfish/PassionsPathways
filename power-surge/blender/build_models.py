"""POWER SURGE: builds the 3D enemy models with Blender.
Run:  blender -b -P power-surge/blender/build_models.py
Each model is made of named parts (head, armL, armR, legL, legR, rotor, core) so the game can swing them.
Front of every model is -Y (which becomes +Z in the game)."""
import bpy, bmesh, math, os
from mathutils import Matrix, Euler, Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
MATS = {}

def mat(name, col, emit=None, metal=0.3, rough=0.6):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.0
    MATS[name] = m; return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()

class Part:
    def __init__(self, name, pivot=(0, 0, 0), parent=None):
        self.name, self.pivot, self.parent = name, Vector(pivot), parent
        self.bm = bmesh.new(); self.mats = []
    def _mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def _fin(self, verts, m, smooth):
        i = self._mi(m)
        for f in set(f for v in verts for f in v.link_faces): f.material_index = i; f.smooth = smooth
        return self
    def _M(self, off, rot, scale=(1, 1, 1)):
        return Matrix.Translation(off) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    def box(self, size, off, m, rot=(0, 0, 0)):
        r = bmesh.ops.create_cube(self.bm, size=1, matrix=self._M(off, rot, size)); return self._fin(r['verts'], m, False)
    def cyl(self, r1, r2, depth, off, m, rot=(0, 0, 0), seg=12, smooth=True):
        r = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth, matrix=self._M(off, rot)); return self._fin(r['verts'], m, smooth and seg > 8)
    def sph(self, r, off, m, scale=(1, 1, 1), seg=14, smooth=True):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(4, seg // 2), radius=r, matrix=self._M(off, (0, 0, 0), scale)); return self._fin(res['verts'], m, smooth)
    def done(self):
        me = bpy.data.meshes.new(self.name); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(m)
        o = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(o)
        o.location = self.pivot - (self.parent.location if self.parent else Vector((0, 0, 0)))
        if self.parent: o.parent = self.parent
        return o

def export(name):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_yup=True, export_apply=True, use_selection=True)
    print('wrote', name)

H = math.pi / 2

def mech():
    """The HD-era robot soldier. 'armor' is recoloured by the game for brutes and online rivals."""
    reset()
    ar = mat('armor', (0.52, 0.55, 0.6), metal=0.3, rough=0.45); dk = mat('dark', (0.1, 0.11, 0.14), metal=0.25, rough=0.5)
    gl = mat('glow', (1, 0.1, 0.05), emit=(1, 0.12, 0.05)); ac = mat('accent', (0.95, 0.6, 0.1), metal=0.4, rough=0.5)
    b = Part('body')
    b.box((0.5, 0.3, 0.26), (0, 0, 0.97), dk).box((0.36, 0.26, 0.16), (0, 0, 1.14), dk)
    b.box((0.82, 0.48, 0.5), (0, 0, 1.44), ar).box((0.56, 0.12, 0.3), (0, -0.27, 1.5), ar, rot=(0.25, 0, 0))
    b.box((0.2, 0.05, 0.1), (0, -0.33, 1.38), ac).box((0.5, 0.26, 0.52), (0, 0.32, 1.42), dk)
    b.cyl(0.06, 0.06, 0.2, (-0.14, 0.47, 1.42), dk, rot=(H, 0, 0)).cyl(0.06, 0.06, 0.2, (0.14, 0.47, 1.42), dk, rot=(H, 0, 0))
    b.cyl(0.015, 0.015, 0.5, (0.2, 0.34, 1.9), dk, seg=6).sph(0.04, (0.2, 0.34, 2.16), gl, seg=8)
    for s in (-1, 1):
        b.box((0.34, 0.44, 0.26), (s * 0.56, 0, 1.64), ar, rot=(0, s * -0.25, 0)).box((0.36, 0.1, 0.06), (s * 0.56, -0.2, 1.72), ac, rot=(0, s * -0.25, 0))
    body = b.done()
    h = Part('head', (0, -0.04, 1.7), body)
    h.box((0.34, 0.36, 0.26), (0, 0, 0.13), ar).box((0.38, 0.1, 0.1), (0, -0.16, 0.13), dk).sph(0.085, (0, -0.2, 0.13), gl, seg=10)
    h.box((0.06, 0.2, 0.1), (0, 0.02, 0.3), ac).cyl(0.012, 0.012, 0.22, (-0.14, 0.1, 0.36), dk, seg=6)
    h.done()
    for s, n in ((-1, 'armL'), (1, 'armR')):
        a = Part(n, (s * 0.62, 0, 1.52), body)
        a.cyl(0.09, 0.08, 0.34, (0, 0, -0.17), dk).sph(0.11, (0, 0, -0.36), dk, seg=8)
        a.box((0.2, 0.24, 0.36), (0, 0, -0.58), ar).box((0.22, 0.06, 0.1), (0, -0.13, -0.56), ac)
        if s < 0:
            for k in (-0.07, 0, 0.07): a.box((0.045, 0.06, 0.16), (k, -0.04, -0.83), dk, rot=(0.3, 0, 0))
        else:
            a.box((0.14, 0.2, 0.3), (0, 0, -0.86), dk).cyl(0.045, 0.045, 0.34, (0, 0, -1.1), dk, seg=8).cyl(0.06, 0.06, 0.05, (0, 0, -1.26), gl, seg=8)
        a.done()
    for s, n in ((-1, 'legL'), (1, 'legR')):
        l = Part(n, (s * 0.2, 0, 0.9), body)
        l.box((0.22, 0.26, 0.42), (0, 0, -0.2), dk).box((0.2, 0.12, 0.2), (0, -0.14, -0.42), ar)
        l.box((0.24, 0.3, 0.38), (0, 0.02, -0.62), ar).box((0.27, 0.44, 0.12), (0, -0.06, -0.84), dk)
        l.done()
    export('mech')

def drone():
    reset()
    ar = mat('armor', (0.5, 0.52, 0.56), metal=0.3, rough=0.45); dk = mat('dark', (0.1, 0.1, 0.13), metal=0.25); gl = mat('glow', (1, 0.1, 0.05), emit=(1, 0.12, 0.05))
    b = Part('body')
    b.sph(0.26, (0, 0, 0.4), ar, scale=(1, 1.15, 0.85)).sph(0.13, (0, -0.24, 0.4), gl, seg=10).cyl(0.16, 0.16, 0.06, (0, -0.2, 0.4), dk, rot=(H, 0, 0))
    for s in (-1, 1):
        b.box((0.62, 0.3, 0.04), (s * 0.52, 0.02, 0.52), ar, rot=(0, s * -0.45, s * 0.2)).box((0.2, 0.34, 0.06), (s * 0.84, 0.05, 0.66), dk, rot=(0, s * -0.45, s * 0.2))
        b.cyl(0.03, 0.03, 0.3, (s * 0.14, -0.3, 0.26), dk, rot=(H, 0, 0), seg=6)
    b.box((0.05, 0.3, 0.22), (0, 0.36, 0.5), dk, rot=(-0.5, 0, 0))
    body = b.done()
    r = Part('rotor', (0, 0, 0.68), body)
    r.cyl(0.04, 0.04, 0.1, (0, 0, -0.03), dk, seg=6).box((0.95, 0.07, 0.015), (0, 0, 0.02), dk).box((0.07, 0.95, 0.015), (0, 0, 0.02), dk)
    r.done(); export('drone')

def zombie():
    """Low-poly on purpose: this one lives in 1996."""
    reset()
    sk = mat('skin', (0.5, 0.62, 0.42), rough=0.9); sh = mat('shirt', (0.42, 0.26, 0.2), rough=0.9); pn = mat('pants', (0.3, 0.22, 0.36), rough=0.9)
    gl = mat('glow', (1, 0.9, 0.1), emit=(1, 0.85, 0.1)); hr = mat('hair', (0.2, 0.25, 0.14), rough=0.9)
    b = Part('body')
    b.cyl(0.28, 0.4, 0.72, (0, 0.04, 1.27), sh, seg=6, rot=(0.12, 0, 0)).cyl(0.3, 0.27, 0.22, (0, 0, 0.9), pn, seg=6).cyl(0.1, 0.1, 0.12, (0, 0, 1.66), sk, seg=5)
    b.box((0.2, 0.02, 0.26), (0.1, -0.31, 1.2), sk, rot=(0.12, 0, 0.3))
    body = b.done()
    h = Part('head', (0, -0.04, 1.7), body)
    h.cyl(0.2, 0.26, 0.42, (0, 0, 0.22), sk, seg=6).box((0.3, 0.2, 0.1), (0, -0.14, 0.04), sk).box((0.24, 0.04, 0.05), (0, -0.25, 0.03), hr)
    h.cyl(0.24, 0.1, 0.12, (0, 0.02, 0.46), hr, seg=6)
    for s in (-1, 1): h.box((0.09, 0.04, 0.07), (s * 0.1, -0.22, 0.26), gl)
    h.done()
    for s, n in ((-1, 'armL'), (1, 'armR')):
        a = Part(n, (s * 0.46, 0, 1.54), body)
        a.cyl(0.11, 0.12, 0.28, (0, 0, -0.12), sh, seg=5).cyl(0.07, 0.1, 0.5, (0, 0, -0.5), sk, seg=5).box((0.13, 0.08, 0.16), (0, 0, -0.82), sk)
        a.done()
    for s, n in ((-1, 'legL'), (1, 'legR')):
        l = Part(n, (s * 0.17, 0, 0.84), body)
        l.cyl(0.1, 0.14, 0.76, (0, 0, -0.38), pn, seg=5).box((0.18, 0.36, 0.1), (0, -0.08, -0.79), hr)
        l.done()
    export('zombie')

def hound():
    reset()
    fu = mat('fur', (0.5, 0.2, 0.14), rough=0.9); dk = mat('dark', (0.2, 0.08, 0.07), rough=0.9); gl = mat('glow', (1, 0.9, 0.1), emit=(1, 0.85, 0.1)); bn = mat('bone', (0.85, 0.82, 0.7), rough=0.8)
    b = Part('body')
    b.cyl(0.24, 0.32, 1.1, (0, 0, 0.72), fu, rot=(H, 0, 0), seg=6).cyl(0.02, 0.1, 0.5, (0, 0.72, 0.86), dk, rot=(H + 0.5, 0, 0), seg=5)
    for i in range(4): b.cyl(0.07, 0.0, 0.22, (0, -0.36 + i * 0.26, 1.04), bn, seg=4)
    body = b.done()
    h = Part('head', (0, -0.55, 0.86), body)
    h.cyl(0.2, 0.26, 0.4, (0, -0.14, 0.06), fu, rot=(H, 0, 0), seg=6).cyl(0.1, 0.18, 0.32, (0, -0.46, 0.0), dk, rot=(H, 0, 0), seg=6)
    for s in (-1, 1):
        h.cyl(0.08, 0.0, 0.24, (s * 0.15, -0.02, 0.32), dk, seg=4).box((0.07, 0.04, 0.05), (s * 0.1, -0.33, 0.12), gl).cyl(0.025, 0.0, 0.1, (s * 0.07, -0.56, -0.1), bn, rot=(math.pi, 0, 0), seg=4)
    h.done()
    for n, x, y in (('armL', -0.2, -0.38), ('armR', 0.2, -0.38), ('legL', -0.2, 0.4), ('legR', 0.2, 0.4)):
        l = Part(n, (x, y, 0.52), body)
        l.cyl(0.06, 0.1, 0.44, (0, 0, -0.22), dk, seg=5).box((0.13, 0.2, 0.08), (0, -0.04, -0.48), fu)
        l.done()
    export('hound')

def reactor():
    reset()
    st = mat('armor', (0.3, 0.33, 0.38), metal=0.3, rough=0.45); dk = mat('dark', (0.08, 0.09, 0.11), metal=0.25); gl = mat('glow', (0.1, 1, 0.5), emit=(0.1, 1, 0.5)); yl = mat('accent', (0.95, 0.7, 0.1), rough=0.5)
    b = Part('body')
    b.cyl(1.2, 1.05, 0.5, (0, 0, 0.25), st, seg=16).cyl(1.25, 1.25, 0.08, (0, 0, 0.04), yl, seg=16).cyl(1.05, 1.15, 0.5, (0, 0, 2.6), st, seg=16).cyl(0.5, 0.3, 0.5, (0, 0, 3.0), dk, seg=10)
    for i in range(6):
        a = i * math.pi / 3; x, y = math.cos(a) * 0.98, math.sin(a) * 0.98
        b.box((0.14, 0.14, 2.0), (x, y, 1.5), st, rot=(0, 0, a)).box((0.2, 0.2, 0.12), (x, y, 1.5), yl, rot=(0, 0, a))
    for z in (0.8, 2.2): b.cyl(0.92, 0.92, 0.06, (0, 0, z), dk, seg=16)
    body = b.done()
    c = Part('core', (0, 0, 1.5), body); c.sph(0.68, (0, 0, 0), gl, seg=16).cyl(0.12, 0.12, 1.5, (0, 0, 0), gl, seg=8); c.done()
    export('reactor')

def glitch():
    """The Glitch King: a battered old TV with a crown. The game draws his face on the screen."""
    reset()
    tv = mat('tv', (0.42, 0.4, 0.5), metal=0.2, rough=0.6); ru = mat('rust', (0.45, 0.22, 0.1), rough=0.9); dk = mat('dark', (0.05, 0.04, 0.07))
    go = mat('gold', (1.0, 0.72, 0.15), metal=0.25, rough=0.35); gm = mat('glow', (1, 0.15, 0.9), emit=(1, 0.15, 0.9)); cy = mat('cyan', (0.1, 0.9, 1), emit=(0.1, 0.9, 1))
    b = Part('body')
    b.box((3.4, 2.0, 2.6), (0, 0, 1.8), tv).box((3.0, 0.5, 2.2), (0, 1.1, 1.8), tv)
    b.box((3.6, 0.22, 0.28), (0, -1.05, 3.0), tv).box((3.6, 0.22, 0.28), (0, -1.05, 0.6), tv)
    b.box((0.3, 0.22, 2.6), (-1.65, -1.05, 1.8), tv).box((0.3, 0.22, 2.6), (1.65, -1.05, 1.8), tv)
    for p in ((-1.66, -1.06, 2.9), (1.5, -1.06, 0.62), (0.6, -1.06, 3.02), (-1.2, -1.06, 0.58)): b.box((0.4, 0.24, 0.24), p, ru)
    for z in (2.5, 1.9): b.cyl(0.2, 0.2, 0.16, (1.76, -0.4, z), dk, rot=(0, H, 0), seg=10).box((0.06, 0.06, 0.34), (1.86, -0.4, z), tv)
    for i in range(6): b.box((0.06, 0.6, 0.05), (1.72, -0.4, 1.3 - i * 0.12), dk)
    for i in range(7): b.box((0.9 - i * 0.1, 0.9 - i * 0.1, 0.12), (0, 0, 0.44 - i * 0.12), tv if i % 2 else dk)
    for s in (-1, 1): b.cyl(0.03, 0.03, 1.2, (s * 0.5, 0.6, 3.6), dk, rot=(0, s * 0.5, 0), seg=6).sph(0.08, (s * 0.78, 0.6, 4.12), cy, seg=8)
    body = b.done()
    c = Part('crown', (0, -0.1, 3.1), body)
    c.cyl(1.05, 0.95, 0.4, (0, 0, 0.2), go, seg=20).cyl(1.08, 1.08, 0.08, (0, 0, 0.06), go, seg=20)
    for i in range(7):
        a = i * 2 * math.pi / 7 - H; x, y = math.cos(a) * 0.95, math.sin(a) * 0.95; big = 1.0 if i % 2 == 0 else 0.7
        c.cyl(0.24, 0.0, 0.95 * big, (x, y, 0.4 + 0.47 * big), go, seg=4, rot=(0, 0, a)).sph(0.1, (x * 1.06, y * 1.06, 0.24), gm, seg=8)
    c.done()
    r = Part('rotor', (0, 0, 0.3), body)
    for i in range(10):
        a = i * 0.63; d = 1.4 + (i % 3) * 0.45; s = 0.18 + (i % 4) * 0.08
        r.box((s, s, s), (math.cos(a) * d, math.sin(a) * d, -0.2 + (i % 5) * 0.16), gm if i % 3 == 0 else tv, rot=(a, a * 0.7, 0))
    r.done(); export('glitch')

for f in (mech, drone, zombie, hound, reactor, glitch): f()
