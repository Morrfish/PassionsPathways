# TITAN WASTE LAND - every 3D model in the game, built with Blender.
# Run:  blender -b -P titan.py -- <out.glb>      (blender/build.sh does this)
#
# Mechs, Zyra, raiders, guns, the mech cockpit, the dropship and junkyard props.
# Models are rigid jointed parts (like real mech armour): each joint is an empty
# node the game rotates to animate walking, aiming and dying.
# Materials are named slots (P1, P2, AC, ARMOR, SUIT...) that the game repaints
# at run time so the player can customise Zyra and her Titan.
#
# All positions below are written in game (three.js) space: x = right, y = up,
# z = backwards (forward is -z). The helpers convert to Blender's z-up space.
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/titan.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
random.seed(42)

# ---------------------------------------------------------------- materials (named slots)
MATS = {}
def mat(name):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    MATS[name] = m
    return m

# ---------------------------------------------------------------- coordinate helpers
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # game -> blender
CI = C.inverted()
def v3(x, y, z): return Vector((x, -z, y))
def rot3(rx=0, ry=0, rz=0):
    # three.js Euler XYZ (matrix = Rx * Ry * Rz) expressed in blender space
    R = Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z')
    return C @ R @ CI

# ---------------------------------------------------------------- mesh accumulator: one mesh per joint
class Acc:
    def __init__(self, uvs=1.0):
        self.verts = []; self.faces = []; self.fmat = []; self.uv = []; self.smooth = []; self.mats = []; self.uvs = uvs
    def mi(self, name):
        if name not in self.mats: self.mats.append(name)
        return self.mats.index(name)
    def add(self, bm, matname, M, smooth=True):
        bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
        bm.normal_update()
        off = len(self.verts); idx = self.mi(matname)
        for v in bm.verts: self.verts.append(v.co.copy())
        bm.verts.index_update()
        s = 1.0 / self.uvs
        for f in bm.faces:
            self.faces.append([v.index + off for v in f.verts])
            n = f.normal; ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
            uvs = []
            for v in f.verts:
                c = v.co
                if az >= ax and az >= ay: uvs.append((c.x * s, c.y * s))
                elif ax >= ay: uvs.append((c.y * s, c.z * s))
                else: uvs.append((c.x * s, c.z * s))
            self.uv.append(uvs); self.fmat.append(idx); self.smooth.append(smooth)
        bm.free()
    def build(self, name, parent):
        if not self.faces: return None
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(v) for v in self.verts], [], self.faces)
        for mname in self.mats: me.materials.append(mat(mname))
        uvl = me.uv_layers.new(name='UVMap')
        li = 0
        for pi, p in enumerate(me.polygons):
            p.material_index = self.fmat[pi]; p.use_smooth = self.smooth[pi]
            for k in range(p.loop_total):
                uvl.data[p.loop_start + k].uv = self.uv[pi][k]
        try:
            me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(38)
        except Exception:
            pass
        me.validate(); me.update()
        ob = bpy.data.objects.new(name, me); scn.collection.objects.link(ob)
        ob.parent = parent
        return ob

# ---------------------------------------------------------------- node tree
NODES = []
class Node:
    def __init__(self, name, parent=None, pos=(0, 0, 0), uvs=1.0):
        self.name = name; self.parent = parent
        self.ob = bpy.data.objects.new(name, None); scn.collection.objects.link(self.ob)
        self.ob.empty_display_size = 0.1
        if parent: self.ob.parent = parent.ob
        self.ob.location = v3(*pos)
        self.acc = Acc(uvs if parent is None else parent.acc.uvs if uvs == 1.0 else uvs)
        NODES.append(self)
    def child(self, name, pos=(0, 0, 0)):
        return Node(name, self, pos, self.acc.uvs)
    def empty(self, name, pos):
        e = bpy.data.objects.new(name, None); scn.collection.objects.link(e); e.parent = self.ob; e.location = v3(*pos); return e
    # ---- shapes (sizes in game space: w = x, h = y, d = z) ----
    def box(self, w, h, d, x, y, z, m, rx=0, ry=0, rz=0, bev=None, seg=2, taper=None, smooth=True):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        S = Matrix.Diagonal((w, d, h, 1.0))
        bmesh.ops.transform(bm, matrix=S, verts=bm.verts)
        if taper:   # taper = (top x scale, top depth scale) narrows the top (+y game) face
            for v in bm.verts:
                if v.co.z > 0: v.co.x *= taper[0]; v.co.y *= taper[1]
        b = bev if bev is not None else min(w, h, d) * 0.12
        if b > 0.0005:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
        self.acc.add(bm, m, Matrix.Translation(v3(x, y, z)) @ rot3(rx, ry, rz), smooth)
    def cyl(self, r, h, x, y, z, m, rx=0, ry=0, rz=0, seg=16, bev=None, r2=None, axis='y'):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=(r2 if r2 is not None else r), depth=h)
        b = bev if bev is not None else min(r, h) * 0.15
        if b > 0.0005:
            rim = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5 and abs(abs(e.verts[0].co.z) - h / 2) < 1e-5]
            bmesh.ops.bevel(bm, geom=rim, offset=b, offset_type='OFFSET', segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
        # blender cone is along blender Z = game Y. Rotate for other axes.
        A = Matrix.Identity(4)
        if axis == 'x': A = rot3(0, 0, math.pi / 2)
        elif axis == 'z': A = rot3(math.pi / 2, 0, 0)
        self.acc.add(bm, m, Matrix.Translation(v3(x, y, z)) @ rot3(rx, ry, rz) @ A)
    def sph(self, r, x, y, z, m, sx=1, sy=1, sz=1, seg=18):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(8, seg * 2 // 3), radius=r)
        bmesh.ops.transform(bm, matrix=Matrix.Diagonal((sx, sz, sy, 1.0)), verts=bm.verts)
        self.acc.add(bm, m, Matrix.Translation(v3(x, y, z)))
    def capsule(self, r, h, x, y, z, m, rx=0, rz=0, sx=1, sz=1):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=14, radius1=r, radius2=r * 0.92, depth=h)
        rim = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
        bmesh.ops.bevel(bm, geom=rim, offset=min(r * 0.85, h * 0.45), offset_type='OFFSET', segments=4, profile=0.5, affect='EDGES', clamp_overlap=True)
        bmesh.ops.transform(bm, matrix=Matrix.Diagonal((sx, sz, 1, 1.0)), verts=bm.verts)
        self.acc.add(bm, m, Matrix.Translation(v3(x, y, z)) @ rot3(rx, 0, rz))
    def spike(self, x, y, z, dx, dy, dz, r, h, m):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=r, radius2=0.0, depth=h)
        bmesh.ops.translate(bm, vec=Vector((0, 0, h / 2)), verts=bm.verts)
        q = Vector((0, 0, 1)).rotation_difference(v3(dx, dy, dz).normalized())
        self.acc.add(bm, m, Matrix.Translation(v3(x, y, z)) @ q.to_matrix().to_4x4())
    def piston(self, x, y0, y1, z, r=0.07, m1='METAL', m2='D'):
        h = abs(y1 - y0); yc = (y0 + y1) / 2
        self.cyl(r * 1.5, h * 0.55, x, y0 - (h * 0.275 if y1 < y0 else -h * 0.275), z, m2, seg=10)
        self.cyl(r, h, x, yc, z, m1, seg=10, bev=0.002)
    def rivets(self, pts, m='D', r=0.035):
        for p in pts: self.cyl(r, r * 0.8, p[0], p[1], p[2], m, rx=math.pi / 2, seg=8, bev=r * 0.3)
    def vents(self, w, h, n, x, y, z, m='BL', depth=0.06):
        for i in range(n):
            self.box(w, h / n * 0.45, depth, x, y - h / 2 + (i + 0.5) * h / n, z, m, rx=-0.4, bev=0.003)
    def build(self):
        self.acc.build(self.name + '_g', self.ob)

def build_all():
    for n in NODES: n.build()

# =====================================================================================
# MECH (about 6 m tall). Joint names match TW.poseMech in js/models.js.
# =====================================================================================
def mech():
    R = Node('m_root', None, (0, 0, 0), uvs=1.6)
    pel = R.child('m_pelvis', (0, 2.6, 0))
    pel.box(1.5, 0.6, 1.0, 0, 0, 0, 'P2', bev=0.08)
    pel.box(0.62, 0.55, 0.5, 0, -0.12, -0.46, 'AC', taper=(1.2, 1.0), bev=0.06)
    pel.box(1.7, 0.18, 0.7, 0, 0.32, 0, 'BL', bev=0.04)
    for s in (-1, 1):
        pel.cyl(0.38, 0.32, s * 0.62, -0.05, 0, 'D', axis='x', seg=20)
        pel.box(0.12, 0.7, 0.9, s * 0.86, -0.15, 0, 'P1', rz=s * 0.12, bev=0.03)   # hip skirt
    pel.rivets([(sx * 0.6, 0.1, -0.51) for sx in (-1, -0.5, 0.5, 1)])
    for side, s in (('L', -1), ('R', 1)):
        th = pel.child('m_thigh' + side, (s * 0.62, -0.1, 0))
        th.cyl(0.35, 0.5, 0, 0, 0, 'BL', axis='x', seg=20)
        th.box(0.66, 1.25, 0.78, 0, -0.62, 0, 'P2', bev=0.07)
        th.box(0.76, 0.86, 0.3, s * 0.02, -0.5, -0.4, 'AC' if s < 0 else 'P1', taper=(1.08, 1.0), bev=0.07)
        th.box(0.5, 0.4, 0.12, 0, -0.75, -0.58, 'P2', bev=0.03)
        th.piston(s * 0.2, -0.15, -1.1, 0.44, r=0.06)
        th.piston(-s * 0.2, -0.15, -1.1, 0.44, r=0.06)
        th.rivets([(s * 0.02 + dx, -0.2, -0.56) for dx in (-0.28, 0.28)] + [(s * 0.02 + dx, -0.85, -0.56) for dx in (-0.28, 0.28)])
        sh = th.child('m_shin' + side, (0, -1.25, 0))
        sh.cyl(0.32, 0.55, 0, 0, 0, 'D', axis='x', seg=20)
        sh.box(0.64, 1.2, 0.7, 0, -0.62, 0.05, 'P2', bev=0.06)
        sh.box(0.74, 0.98, 0.34, 0, -0.58, -0.32, 'P1', taper=(1.12, 1.0), bev=0.07)
        sh.box(0.56, 0.5, 0.32, 0, -0.04, -0.4, 'AC' if s > 0 else 'P1', rx=-0.25, bev=0.07)   # knee cap
        sh.box(0.3, 0.2, 0.1, 0, -0.2, -0.58, 'BL', rx=-0.25)
        sh.vents(0.5, 0.45, 4, 0, -0.75, 0.42)
        sh.piston(0, -0.15, -1.05, 0.5, r=0.07)
        sh.rivets([(dx, -0.95, -0.5) for dx in (-0.25, 0, 0.25)])
        sh.child('m_foot' + side, (0, -1.2, 0))
    tor = pel.child('m_torso', (0, 0.35, 0))
    tw, th_ = 2.1, 1.6
    tor.box(tw * 0.78, th_ * 0.55, 1.15, 0, 0.35, 0, 'P2', bev=0.08)
    for i in range(3): tor.cyl(0.62 - i * 0.02, 0.1, 0, 0.12 + i * 0.16, 0, 'BL', seg=20, bev=0.02)
    tor.box(tw, th_, 1.6, 0, 1.3, 0, 'P1', taper=(1.06, 1.05), bev=0.14, seg=3)
    tor.box(tw * 0.46, th_ * 0.64, 0.3, -tw * 0.22, 1.35, -0.86, 'AC', taper=(1.05, 1), bev=0.07)
    tor.box(tw * 0.42, th_ * 0.64, 0.3, tw * 0.25, 1.35, -0.86, 'P1', taper=(1.05, 1), bev=0.07)
    tor.box(tw * 0.36, th_ * 0.5, 0.02, tw * 0.25, 1.38, -1.02, 'STENCIL', bev=0)
    tor.box(tw * 0.62, 0.5, 1.22, 0, 2.15, 0.15, 'P2', bev=0.08)
    tor.box(1.1, 1.2, 0.8, 0, 1.3, 1.0, 'D', bev=0.08)                       # reactor pack
    for s in (-1, 1):
        tor.cyl(0.18, 0.7, s * 0.35, 1.0, 1.42, 'BL', seg=14, r2=0.22)
        tor.cyl(0.13, 0.04, s * 0.35, 0.64, 1.42, 'GLOWO', seg=14, bev=0)
    tor.vents(0.8, 0.5, 5, 0, 1.55, 1.42)
    tor.cyl(0.05, 1.4, -0.6, 2.7, 0.6, 'BL', seg=8)
    tor.cyl(0.035, 0.9, -0.42, 2.5, 0.75, 'BL', seg=8)
    for v in range(3): tor.box(0.26, 0.24, 0.24, -0.35 + v * 0.35, 0.66, -0.62, 'BL', bev=0.03)
    for s in (-1, 1): tor.box(0.16, 0.08, 0.06, s * 0.88, 1.95, -0.83, 'EYE', bev=0.01)
    tor.rivets([(x, 2.0, -0.82) for x in (-0.9, -0.6, 0.6, 0.9)] + [(x, 0.62, -0.82) for x in (-0.9, 0.9)])
    hd = tor.child('m_head', (0, 2.45, -0.05))
    hd.box(0.95, 0.7, 0.95, 0, 0.3, 0, 'P1', taper=(0.92, 0.9), bev=0.1, seg=3)
    hd.box(0.82, 0.32, 0.22, 0, 0.32, -0.48, 'BL', bev=0.05)
    hd.box(0.62, 0.09, 0.06, 0, 0.33, -0.6, 'EYE', bev=0.01)
    hd.box(0.98, 0.18, 1.02, 0, 0.7, 0, 'AC', taper=(0.85, 0.9), bev=0.05)
    for s in (-1, 1):
        hd.cyl(0.13, 0.2, s * 0.55, 0.32, -0.1, 'D', axis='x', seg=12)
        hd.cyl(0.07, 0.04, s * 0.66, 0.32, -0.1, 'GLOWO', axis='x', seg=10, bev=0)
    hd.cyl(0.025, 0.8, 0.35, 1.1, 0.3, 'BL', seg=6)
    for side, s in (('L', -1), ('R', 1)):
        so = tor.child('m_shoulder' + side, (s * (tw / 2 + 0.55), 1.85, 0))
        so.cyl(0.32, 0.5, -s * 0.35, 0, 0, 'BL', axis='x', seg=18)
        so.box(1.2, 0.95, 1.3, 0, 0.12, 0, 'AC' if s < 0 else 'P1', taper=(0.9, 0.95), bev=0.1, seg=3)
        so.box(1.0, 0.3, 1.1, s * 0.05, 0.66, 0, 'P2', bev=0.06)
        so.box(0.08, 0.6, 0.9, s * 0.62, 0.05, 0, 'P2', bev=0.02)
        so.rivets([(s * 0.3, 0.45, z) for z in (-0.66,)] + [(-s * 0.3, 0.45, -0.66)])
        so.box(0.6, 1.2, 0.6, 0, -0.72, 0, 'P2', bev=0.06)
        so.box(0.66, 0.55, 0.36, 0, -0.55, -0.24, 'P1', bev=0.05)
        so.piston(s * 0.33, -0.2, -1.2, 0.1, r=0.05)
        el = so.child('m_elbow' + side, (0, -1.35, 0))
        el.cyl(0.3, 0.66, 0, 0, 0, 'D', axis='x', seg=18)
        el.box(0.62, 1.2, 0.7, 0, -0.62, 0, 'P1', bev=0.07)
        el.box(0.68, 0.62, 0.38, 0, -0.5, -0.3, 'AC' if s > 0 else 'P2', bev=0.06)
        el.vents(0.4, 0.35, 3, 0, -0.95, 0.37)
        el.child('m_hand' + side, (0, -1.25, 0))
    return R

def mech_parts():
    # arm parts attach to m_handL / m_handR. Guns point forward (-z); fists hang down.
    f = Node('a_fist', None, uvs=1.0)
    f.box(0.52, 0.45, 0.56, 0, -0.16, 0, 'BL', bev=0.06)
    f.box(0.56, 0.18, 0.6, 0, 0.02, 0, 'P2', bev=0.04)
    for i in range(3):
        f.box(0.13, 0.2, 0.14, -0.17 + i * 0.17, -0.48, -0.16, 'D', bev=0.025)
        f.box(0.12, 0.16, 0.13, -0.17 + i * 0.17, -0.64, -0.12, 'D', rx=0.3, bev=0.025)
    f.box(0.13, 0.28, 0.14, 0.3, -0.32, -0.12, 'D', rz=0.4, bev=0.025)
    m = Node('a_mace', None, uvs=1.0)
    m.box(0.52, 0.45, 0.56, 0, -0.16, 0, 'BL', bev=0.06)
    for i in range(4): m.cyl(0.08, 0.18, 0, -0.45 - i * 0.16, 0, 'METAL', rx=(i % 2) * math.pi / 2, seg=8)
    m.sph(0.46, 0, -1.2, 0, 'BL', seg=20)
    for a in range(10):
        th = a / 10 * math.pi * 2; ph = (a % 3 - 1) * 0.7
        dx, dy, dz = math.cos(th) * math.cos(ph), math.sin(ph), math.sin(th) * math.cos(ph)
        m.spike(dx * 0.42, -1.2 + dy * 0.42, dz * 0.42, dx, dy, dz, 0.1, 0.36, 'D')
    g = Node('a_mechRifle', None, uvs=1.0)
    g.box(0.5, 0.62, 2.4, 0, 0, -0.5, 'BL', bev=0.06)
    g.box(0.54, 0.3, 1.4, 0, 0.32, -0.35, 'AC', bev=0.05)
    g.cyl(0.16, 1.5, 0, 0.05, -2.35, 'D', axis='z', seg=16)
    for i in range(6): g.cyl(0.2, 0.06, 0, 0.05, -1.75 - i * 0.18, 'BL', axis='z', seg=16, bev=0.01)
    g.cyl(0.22, 0.35, 0, 0.05, -3.05, 'BL', axis='z', seg=8)        # muzzle brake
    g.box(0.3, 0.75, 0.42, 0, -0.55, -0.45, 'D', rx=0.15, bev=0.04)   # magazine
    g.box(0.18, 0.22, 0.7, 0, 0.58, -0.4, 'D', bev=0.03)               # scope
    g.cyl(0.08, 0.05, 0, 0.58, -0.77, 'GLOWB', axis='z', seg=10, bev=0)
    g.empty('a_mechRifle_muzzle', (0, 0.05, -3.25))
    p = Node('a_plasmaCannon', None, uvs=1.0)
    p.cyl(0.45, 1.9, 0, 0, -0.8, 'BL', axis='z', seg=6, bev=0.04)
    for i in range(3): p.cyl(0.5, 0.12, 0, 0, -0.4 - i * 0.5, 'GLOWB', axis='z', seg=6, bev=0)
    p.cyl(0.3, 0.3, 0, 0, -1.85, 'D', axis='z', seg=12)
    p.cyl(0.2, 0.05, 0, 0, -2.0, 'GLOWB', axis='z', seg=12, bev=0)
    p.box(0.72, 0.42, 0.85, 0, 0.47, 0, 'AC', bev=0.06)
    for s in (-1, 1): p.cyl(0.07, 1.4, s * 0.45, 0.25, -0.8, 'METAL', axis='z', seg=8)
    p.empty('a_plasmaCannon_muzzle', (0, 0, -2.05))
    mg = Node('a_minigun', None, uvs=1.0)
    mg.box(0.85, 0.85, 1.4, 0, 0, 0, 'AC', bev=0.08)
    for i in range(6): mg.cyl(0.08, 2.4, math.cos(i) * 0.22, math.sin(i) * 0.22, -1.8, 'BL', axis='z', seg=8)
    for zz in (-1.2, -2.6): mg.cyl(0.38, 0.18, 0, 0, zz, 'D', axis='z', seg=16)
    mg.empty('a_minigun_muzzle', (0, 0, -3.05))
    sw = Node('a_sword', None, uvs=1.0)
    sw.box(0.2, 0.5, 3.2, 0, 0, -1.8, 'BL', taper=None, bev=0.03)
    sw.box(0.06, 0.14, 3.2, 0, -0.29, -1.8, 'GLOWP', bev=0.01)
    sw.box(0.5, 0.7, 0.3, 0, 0, -0.1, 'D', bev=0.05)
    sw.empty('a_sword_muzzle', (0, 0, -3.4))
    # feet
    fs = Node('f_standard', None, uvs=1.0)
    fs.cyl(0.28, 0.6, 0, 0.05, 0, 'D', axis='x', seg=16)
    fs.box(0.86, 0.36, 1.35, 0, -0.08, -0.15, 'P2', bev=0.07)
    fs.box(0.92, 0.2, 0.56, 0, 0.1, -0.68, 'P1', taper=(0.9, 0.8), bev=0.06)
    fs.box(0.72, 0.26, 0.46, 0, -0.04, 0.55, 'D', bev=0.05)
    for s in (-1, 0, 1): fs.box(0.22, 0.14, 0.3, s * 0.3, -0.2, -0.92, 'BL', bev=0.03)
    fw = Node('f_wheels', None, uvs=1.0)
    fw.box(0.5, 0.28, 1.15, 0, 0.12, 0.05, 'P2', bev=0.05)
    for zz in (-0.3, 0.42):
        fw.cyl(0.38, 0.34, 0, -0.08, zz, 'BL', axis='x', seg=20, bev=0.06)
        fw.cyl(0.2, 0.36, 0, -0.08, zz, 'METAL', axis='x', seg=8)

# =====================================================================================
# PEOPLE: Zyra and the raiders (about 1.8 m). Joint names match TW.poseHuman.
# =====================================================================================
def human(prefix, zy):
    R = Node(prefix + 'root', None, uvs=0.45)
    hips = R.child(prefix + 'hips', (0, 0.98, 0))
    hips.box(0.34, 0.17, 0.22, 0, 0, 0, 'SUIT', bev=0.05)
    hips.box(0.37, 0.07, 0.25, 0, 0.05, 0, 'BL', bev=0.015)
    hips.box(0.08, 0.06, 0.04, 0, 0.05, -0.13, 'D', bev=0.01)
    for side, s in (('L', -1), ('R', 1)):
        if zy: hips.box(0.1, 0.12, 0.1, s * 0.2, -0.05, 0.02, 'D', bev=0.02)   # thigh pouch
        th = hips.child(prefix + 'thigh' + side, (s * 0.1, -0.04, 0))
        th.capsule(0.085, 0.5, 0, -0.23, 0, 'SUIT', sx=1, sz=1.05)
        if zy:
            th.box(0.13, 0.22, 0.06, 0, -0.18, -0.08, 'ARMOR', bev=0.02)
            th.box(0.05, 0.3, 0.04, s * 0.085, -0.2, 0, 'BL', bev=0.01)
        sh = th.child(prefix + 'shin' + side, (0, -0.46, 0))
        sh.capsule(0.07, 0.46, 0, -0.22, 0, 'SUIT' if zy else 'BL')
        sh.box(0.13, 0.24, 0.07, 0, -0.19, -0.07, 'ACCENT' if zy else 'D', taper=(1.1, 1), bev=0.02)
        sh.box(0.15, 0.13, 0.09, 0, -0.03, -0.08, 'ARMOR' if zy else 'D', bev=0.03)
        sh.box(0.14, 0.11, 0.28, 0, -0.45, -0.05, 'BL', bev=0.03)        # boot
        sh.box(0.15, 0.03, 0.3, 0, -0.5, -0.05, 'D', bev=0.008)            # sole
    ch = hips.child(prefix + 'chest', (0, 0.08, 0))
    ch.box(0.36, 0.5, 0.22, 0, 0.26, 0, 'SUIT', taper=(1.15, 1.05), bev=0.07, seg=3)
    if zy:
        ch.box(0.36, 0.3, 0.07, 0, 0.32, -0.12, 'ARMOR', taper=(1.05, 1), bev=0.025)
        ch.box(0.2, 0.17, 0.01, 0, 0.36, -0.161, 'STENCIL', bev=0)
        ch.box(0.42, 0.15, 0.27, 0, 0.08, 0, 'BL', bev=0.02)
        for p in (-1, 0, 1): ch.box(0.09, 0.1, 0.05, p * 0.12, 0.09, -0.15, 'D', bev=0.012)
        # jump pack
        ch.box(0.3, 0.36, 0.13, 0, 0.3, 0.18, 'D', bev=0.03)
        for s in (-1, 1):
            ch.cyl(0.055, 0.28, s * 0.1, 0.17, 0.27, 'BL', seg=12, r2=0.065)
            ch.cyl(0.04, 0.02, s * 0.1, 0.025, 0.27, 'VISOR', seg=12, bev=0)
        ch.vents(0.2, 0.14, 3, 0, 0.4, 0.25)
    else:
        ch.box(0.44, 0.56, 0.28, 0, 0.26, 0, 'COAT', taper=(1.12, 1.05), bev=0.06)
        ch.box(0.05, 0.55, 0.04, 0.08, 0.27, -0.15, 'D', rz=0.5, bev=0.01)
        for i in range(5): ch.box(0.035, 0.06, 0.03, -0.07 + i * 0.05, 0.12 + i * 0.07, -0.17, 'METAL', rz=0.5, bev=0.005)
        cj = hips.child(prefix + 'coat', (0, -0.02, 0.02))
        # long tattered coat skirt: a tapered tube with a torn hem
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=14, radius1=0.34, radius2=0.24, depth=0.72)
        for v in bm.verts:
            if v.co.z < 0: v.co.z -= random.random() * 0.12; v.co.x *= 1.05
        cj.acc.add(bm, 'COAT', Matrix.Translation(v3(0, -0.36, 0)) @ Matrix.Diagonal((1.0, 0.75, 1.0, 1.0)))
    ch.cyl(0.17, 0.17, 0, 0.55, 0, 'SCARF', seg=14, r2=0.15)
    ch.sph(0.16, 0, 0.5, 0.02, 'SCARF', sx=1.25, sy=0.5, sz=1.05)
    hd = ch.child(prefix + 'head', (0, 0.62, 0))
    if zy:
        hd.sph(0.145, 0, 0.13, 0, 'BL', sy=1.05, sz=1.08, seg=20)
        hd.box(0.27, 0.13, 0.12, 0, 0.13, -0.085, 'ARMOR', bev=0.04)
        hd.box(0.23, 0.035, 0.03, 0, 0.135, -0.152, 'VISOR', bev=0.006)
        hd.box(0.08, 0.08, 0.06, 0, 0.04, -0.13, 'D', bev=0.02)           # rebreather
        for s in (-1, 1):
            hd.cyl(0.055, 0.06, s * 0.15, 0.12, 0.01, 'D', axis='x', seg=14)
            hd.cyl(0.035, 0.065, s * 0.15, 0.12, 0.01, 'ARMOR', axis='x', seg=14)
        hd.cyl(0.011, 0.26, -0.16, 0.3, 0.04, 'BL', seg=6)
        hd.box(0.29, 0.06, 0.3, 0, 0.255, 0, 'ACCENT', taper=(0.85, 0.85), bev=0.02)
    else:
        hd.sph(0.125, 0, 0.12, 0, 'BL', seg=16)
        hd.box(0.2, 0.22, 0.06, 0, 0.11, -0.105, 'ARMOR', bev=0.02)         # mask
        hd.box(0.1, 0.22, 0.062, -0.05, 0.11, -0.107, 'ACCENT', bev=0.015)
        hd.box(0.17, 0.028, 0.03, 0, 0.145, -0.14, 'BL', bev=0.006)
    for side, s in (('L', -1), ('R', 1)):
        so = ch.child(prefix + 'shoulder' + side, (s * 0.26, 0.46, 0))
        so.capsule(0.06, 0.34, 0, -0.16, 0, 'SUIT' if zy else 'COAT')
        so.box(0.2, 0.14, 0.2, s * 0.02, 0.0, 0, 'ACCENT' if s < 0 else 'ARMOR', taper=(0.85, 0.9), bev=0.04)
        if zy: so.box(0.16, 0.1, 0.17, s * 0.04, -0.09, 0, 'ARMOR', bev=0.03)
        el = so.child(prefix + 'elbow' + side, (0, -0.32, 0))
        el.capsule(0.055, 0.32, 0, -0.15, 0, 'SUIT' if zy else 'COAT')
        el.box(0.12, 0.17, 0.13, 0, -0.14, 0, ('ACCENT' if s > 0 else 'ARMOR') if zy else 'ACCENT', taper=(0.9, 0.9), bev=0.025)
        el.box(0.09, 0.09, 0.11, 0, -0.33, 0, 'BL', bev=0.025)             # glove
        el.child(prefix + 'hand' + side, (0, -0.34, 0))
    return R

def hats():
    h = Node('h_brim', None, uvs=0.45)
    h.cyl(0.3, 0.025, 0, 0.27, 0, 'COAT', seg=20, bev=0.008)
    h.cyl(0.15, 0.14, 0, 0.34, 0, 'COAT', seg=16, r2=0.13)
    h.cyl(0.155, 0.03, 0, 0.29, 0, 'BL', seg=16, bev=0.005)
    h2 = Node('h_hood', None, uvs=0.45)
    h2.sph(0.165, 0, 0.16, 0.02, 'SCARF', sy=1.05, sz=1.1)
    h2.box(0.21, 0.055, 0.05, 0, 0.18, -0.15, 'GLOWO', bev=0.01)
    h2.box(0.23, 0.07, 0.04, 0, 0.18, -0.14, 'BL', bev=0.01)

# =====================================================================================
# GUNS (first-person and enemy weapons). Each has a <name>_muzzle node.
# =====================================================================================
def guns():
    g = Node('g_carbine', None, uvs=0.25)
    g.box(0.07, 0.11, 0.55, 0, 0, -0.1, 'BL', bev=0.012)
    g.box(0.075, 0.075, 0.32, 0, 0.055, -0.1, 'D', bev=0.012)
    g.box(0.077, 0.02, 0.2, 0, 0.075, -0.08, 'ACCENT', bev=0.005)
    for i in range(5): g.box(0.078, 0.012, 0.012, 0, 0.0, -0.02 - i * 0.03, 'BL', bev=0.002)
    g.box(0.08, 0.07, 0.26, 0, 0.0, -0.32, 'D', bev=0.01)             # handguard
    for i in range(4): g.box(0.082, 0.02, 0.03, 0, 0.01, -0.24 - i * 0.05, 'BL', bev=0.003)
    g.cyl(0.02, 0.32, 0, 0.02, -0.56, 'METAL', axis='z', seg=10)
    g.cyl(0.028, 0.07, 0, 0.02, -0.72, 'BL', axis='z', seg=8)
    g.box(0.05, 0.15, 0.07, 0, -0.12, 0.02, 'BL', rx=-0.3, bev=0.012)
    g.box(0.05, 0.2, 0.09, 0, -0.14, -0.17, 'D', rx=0.15, bev=0.01)
    g.box(0.06, 0.09, 0.24, 0, -0.01, 0.3, 'BL', bev=0.015)
    g.box(0.065, 0.05, 0.1, 0, 0.03, 0.4, 'ACCENT', bev=0.01)
    g.box(0.014, 0.03, 0.3, 0, 0.1, -0.12, 'D', bev=0.003)            # rail
    g.box(0.04, 0.05, 0.12, 0, 0.13, -0.05, 'D', bev=0.008)            # sight
    g.box(0.03, 0.006, 0.01, 0, 0.152, -0.11, 'GLOWB', bev=0)
    g.empty('g_carbine_muzzle', (0, 0.02, -0.76))
    p = Node('g_pistol', None, uvs=0.25)
    p.box(0.05, 0.075, 0.26, 0, 0.02, -0.05, 'BL', bev=0.01)
    p.box(0.055, 0.04, 0.2, 0, 0.065, -0.06, 'ACCENT', bev=0.008)
    for i in range(3): p.cyl(0.034, 0.025, 0, 0.02, -0.12 + i * 0.05, 'GLOWB', axis='z', seg=12, bev=0)
    p.cyl(0.018, 0.06, 0, 0.02, -0.2, 'METAL', axis='z', seg=10)
    p.box(0.045, 0.13, 0.06, 0, -0.08, 0.04, 'D', rx=-0.25, bev=0.01)
    p.empty('g_pistol_muzzle', (0, 0.02, -0.23))
    h = Node('g_hammer', None, uvs=0.25)
    h.box(0.05, 0.085, 0.16, 0, 0.03, 0.0, 'BL', bev=0.01)
    h.cyl(0.046, 0.08, 0, 0.03, -0.06, 'D', axis='z', seg=6, bev=0.006)
    for i in range(6): h.cyl(0.011, 0.082, math.cos(i * 1.047) * 0.028, 0.03 + math.sin(i * 1.047) * 0.028, -0.06, 'BL', axis='z', seg=6, bev=0)
    h.cyl(0.024, 0.32, 0, 0.05, -0.24, 'METAL', axis='z', seg=12)
    h.box(0.03, 0.03, 0.3, 0, 0.085, -0.22, 'ACCENT', bev=0.006)
    h.box(0.05, 0.14, 0.06, 0, -0.07, 0.07, 'RUST', rx=-0.4, bev=0.012)
    h.box(0.012, 0.03, 0.02, 0, 0.11, -0.36, 'D', bev=0.002)
    h.empty('g_hammer_muzzle', (0, 0.05, -0.41))
    r = Node('g_railgun', None, uvs=0.3)
    r.box(0.08, 0.12, 0.7, 0, 0, -0.05, 'BL', bev=0.015)
    for s in (-1, 1): r.box(0.03, 0.035, 0.9, s * 0.035, 0.02, -0.55, 'D', bev=0.006)
    for i in range(5): r.box(0.11, 0.05, 0.03, 0, 0.02, -0.25 - i * 0.14, 'GLOWB', bev=0.004)
    r.cyl(0.04, 0.24, 0, 0.135, -0.05, 'D', axis='z', seg=14)
    r.cyl(0.045, 0.02, 0, 0.135, 0.075, 'BL', axis='z', seg=14, bev=0)
    r.box(0.05, 0.16, 0.07, 0, -0.12, 0.05, 'BL', rx=-0.3, bev=0.012)
    r.box(0.06, 0.1, 0.26, 0, -0.01, 0.38, 'ACCENT', bev=0.015)
    r.empty('g_railgun_muzzle', (0, 0.02, -1.0))
    b = Node('g_bow', None, uvs=0.25)
    b.box(0.06, 0.07, 0.6, 0, 0, -0.05, 'BL', bev=0.012)
    for s in (-1, 1): b.box(0.36, 0.04, 0.05, s * 0.18, 0.02, -0.3, 'ACCENT', ry=s * 0.25, bev=0.01)
    b.box(0.04, 0.03, 0.42, 0, 0.06, -0.15, 'GLOWO', bev=0.006)
    b.box(0.05, 0.14, 0.06, 0, -0.1, 0.06, 'D', rx=-0.3, bev=0.012)
    b.empty('g_bow_muzzle', (0, 0.06, -0.4))
    k = Node('g_spork', None, uvs=0.2)
    k.cyl(0.018, 0.42, 0, 0, -0.12, 'METAL', axis='z', seg=10)
    k.sph(0.06, 0, 0, -0.36, 'METAL', sx=1.0, sy=0.3, sz=1.3)
    for i in (-1, 0, 1): k.box(0.012, 0.012, 0.08, i * 0.03, 0, -0.44, 'METAL', bev=0.002)
    k.box(0.04, 0.04, 0.14, 0, 0, 0.05, 'GRIP', bev=0.01)
    k.empty('g_spork_muzzle', (0, 0, -0.45))
    im = Node('g_imploder', None, uvs=0.2)
    im.sph(0.07, 0, 0, 0, 'BL', seg=16)
    im.sph(0.035, 0, 0, 0, 'GLOWP', seg=10, sx=1.6, sy=1.6, sz=1.6)
    for i in range(4): im.box(0.02, 0.16, 0.022, 0, 0, 0, 'D', rz=i * math.pi / 4, bev=0.004)
    im.empty('g_imploder_muzzle', (0, 0, 0))
    bh = Node('g_beehive', None, uvs=0.2)
    bh.cyl(0.07, 0.12, 0, 0, 0, 'AMBER', seg=6, bev=0.01)
    for i in range(6): bh.sph(0.02, math.cos(i) * 0.06, 0.05, math.sin(i) * 0.06, 'GLOWO', seg=8)
    bh.empty('g_beehive_muzzle', (0, 0, 0))

# =====================================================================================
# COCKPIT (first-person view inside the Titan), DROPSHIP, PROPS
# =====================================================================================
def cockpit():
    c = Node('c_root', None, uvs=0.8)
    for s in (-1, 1):
        c.box(0.07, 2.3, 0.1, s * 1.55, 0.4, -1.25, 'BL', rz=-s * 0.18, bev=0.02)
        c.box(0.9, 1.6, 0.4, s * 1.78, -0.2, -0.9, 'P1', ry=-s * 0.5, bev=0.08)
        c.box(0.5, 0.25, 0.3, s * 1.0, -0.55, -1.25, 'D', rx=-0.3, bev=0.03)
    c.box(3.6, 0.08, 0.1, 0, 1.3, -1.4, 'BL', bev=0.02)
    c.box(3.4, 0.5, 1.2, 0, -0.96, -1.2, 'D', rx=-0.25, bev=0.06)
    c.box(3.5, 0.08, 0.3, 0, -0.67, -1.62, 'AC', rx=-0.25, bev=0.02)
    for s in (-1, 1):
        c.box(0.74, 0.36, 0.05, s * 0.76, -0.62, -1.42, 'BL', rx=-0.45, bev=0.02)
        c.box(0.68, 0.3, 0.03, s * 0.76, -0.615, -1.445, 'SCREEN', rx=-0.45, bev=0)
    for i in range(6): c.box(0.08, 0.04, 0.04, -0.3 + i * 0.12, -0.66, -1.36, 'GLOWB' if i % 2 else 'GLOWO', rx=-0.45, bev=0.005)
    for i in range(4): c.cyl(0.03, 0.06, -0.2 + i * 0.13, -0.76, -1.24, 'METAL', rx=-0.45 + math.pi / 2, seg=8)
    c.box(0.06, 0.5, 0.06, 0.55, -0.85, -0.9, 'BL', rx=0.4, bev=0.02)   # control stick
    c.sph(0.06, 0.55, -0.62, -1.0, 'D')

def dropship():
    d = Node('d_root', None, uvs=2.0)
    d.box(5, 3, 14, 0, 0, 0, 'P2', taper=(0.85, 0.95), bev=0.4, seg=3)
    d.box(4.4, 2, 5, 0, 1.6, -3, 'P1', taper=(0.8, 0.8), bev=0.3)
    d.box(3, 1.3, 2.2, 0, 0.9, -6.9, 'GLOWB', rx=0.3, bev=0.2)
    d.box(18, 0.6, 4, 0, 0.6, 1, 'P2', taper=(1, 0.8), bev=0.2)
    for s in (-1, 1):
        d.cyl(1.3, 3, s * 8, 0, 1, 'D', seg=20, bev=0.2)
        d.cyl(1.0, 0.2, s * 8, -1.6, 1, 'GLOWB', seg=20, bev=0)
        d.box(0.5, 3, 4, s * 1.5, 2.6, 6, 'P1', rz=s * 0.3, bev=0.12)
        d.box(0.3, 1.6, 0.3, s * 1.6, -2.1, -3, 'BL'); d.box(0.3, 1.6, 0.3, s * 1.6, -2.1, 4, 'BL')
    d.box(4.2, 0.3, 3.5, 0, -1.4, 4.5, 'BL', bev=0.1)

def gantry():
    # Zyra's mech-building gantry: two lattice towers, top beam, catwalk, flood lights
    g = Node('p_gantry', None, uvs=1.2)
    g.cyl(4.6, 0.3, 0, 0.15, 0, 'D', seg=32, bev=0.05)
    g.cyl(4.7, 0.06, 0, 0.32, 0, 'CRATE', seg=32, bev=0)
    for s in (-1, 1):
        x0 = s * 4.4
        for cx in (-0.6, 0.6):
            for cz in (1.9, 3.1): g.box(0.18, 9.4, 0.18, x0 + cx, 4.7, cz, 'D', bev=0.02)
        for yy in range(1, 10, 2):
            g.box(1.3, 0.12, 0.12, x0, yy, 1.9, 'RUST', bev=0.01); g.box(1.3, 0.12, 0.12, x0, yy, 3.1, 'RUST', bev=0.01)
            g.box(0.12, 0.12, 1.3, x0 - 0.6, yy, 2.5, 'RUST', bev=0.01); g.box(0.12, 0.12, 1.3, x0 + 0.6, yy, 2.5, 'RUST', bev=0.01)
            g.box(0.08, 2.35, 0.08, x0, yy + 1, 1.9, 'D', rz=0.5, bev=0.01)
            g.box(0.08, 2.35, 0.08, x0 - 0.6 * s * -1, yy + 1, 2.5, 'D', rx=0.5, bev=0.01)
        g.box(1.6, 0.5, 1.6, x0, 0.25, 2.5, 'P2X', bev=0.05)
        # flood lights aimed at the mech
        g.box(0.5, 0.35, 0.3, x0 - s * 0.8, 8.2, 1.6, 'BL', rx=0.5, ry=-s * 0.4, bev=0.04)
        g.box(0.4, 0.25, 0.05, x0 - s * 0.8, 8.15, 1.43, 'GLOWO', rx=0.5, ry=-s * 0.4, bev=0)
        g.cyl(0.03, 6.5, x0 + 0.65, 4.0, 3.1, 'BL', seg=6)        # cable
    g.box(10.2, 0.7, 0.9, 0, 9.6, 2.5, 'CRATE', bev=0.06)
    g.box(10.4, 0.15, 1.1, 0, 10.0, 2.5, 'D', bev=0.02)
    for xx in (-1.6, 1.6):
        g.cyl(0.035, 2.2, xx, 8.2, 2.3, 'METAL', seg=6)
        g.box(0.3, 0.25, 0.12, xx, 7.0, 2.3, 'D', bev=0.03)
    # catwalk at chest height
    g.box(7.4, 0.12, 1.1, 0, 5.8, 3.2, 'D', bev=0.02)
    for xx in [-3.3 + i * 0.9 for i in range(8)]: g.box(0.06, 1.0, 0.06, xx, 6.35, 3.72, 'METAL', bev=0.01)
    g.box(7.4, 0.06, 0.06, 0, 6.85, 3.72, 'METAL', bev=0.01)
    g.box(1.0, 0.6, 0.7, 2.2, 6.15, 3.2, 'CRATE', bev=0.04)
    # tool chests and a gas bottle on the pad
    g.box(1.2, 0.9, 0.6, -2.8, 0.75, 3.6, 'PANEL2', bev=0.05)
    for i in range(3): g.box(1.1, 0.05, 0.02, -2.8, 0.5 + i * 0.25, 3.29, 'BL', bev=0)
    g.cyl(0.18, 1.3, 3.2, 0.95, 3.7, 'PANEL2', seg=12, bev=0.08)

def shack():
    # Zyra's scrap shack: corrugated walls, slanted roof, work bench, lamp, dish
    h = Node('p_shack', None, uvs=1.5)
    W2, D2, H = 4.0, 4.0, 3.2
    for side in ((0, -D2, 8.0, 0.12, False), (-W2, 0, 0.12, 8.0, True), (W2, 0.9, 0.12, 6.2, True)):
        x, z, w, d, vert = side
        h.box(w, H, d, x, H / 2, z, 'RUST', bev=0.02)
        n = int((d if vert else w) / 0.32)
        for i in range(n):
            o = -(d if vert else w) / 2 + (i + 0.5) * 0.32
            if vert: h.box(0.06, H - 0.1, 0.1, x - 0.06 * (1 if x > 0 else -1) * -1, H / 2, z + o, 'RUST', bev=0.02)
            else: h.box(0.1, H - 0.1, 0.06, x + o, H / 2, z + 0.06, 'RUST', bev=0.02)
    h.box(9.0, 0.12, 9.0, 0, H + 0.25, 0, 'RUST', rx=0.07, bev=0.02)
    for i in range(14): h.box(9.0, 0.08, 0.1, 0, H + 0.33, -4.2 + i * 0.64, 'D', rx=0.07, bev=0.01)
    for xx in (-3.8, 3.8):
        for zz in (-3.8, 3.8): h.box(0.2, H + 0.4, 0.2, xx, (H + 0.4) / 2, zz, 'D', bev=0.02)
    h.box(3.0, 0.12, 1.1, -1.0, 1.0, -3.2, 'PANEL1', bev=0.02)           # bench top
    for xx in (-2.3, 0.3): h.box(0.1, 1.0, 1.0, xx, 0.5, -3.2, 'D', bev=0.01)
    h.box(0.6, 0.35, 0.4, -1.8, 1.25, -3.3, 'PANEL2', bev=0.03)
    h.box(0.5, 0.06, 0.3, -0.4, 1.09, -3.1, 'BL', bev=0.01)
    h.cyl(0.32, 0.9, 2.6, 0.45, -3.1, 'BARREL', seg=16, bev=0.02)
    h.cyl(0.32, 0.9, 2.6, 0.45, -2.3, 'BARREL', seg=16, bev=0.02)
    h.box(3.5, 0.05, 2.5, 0, 2.6, 4.6, 'COAT', rx=-0.35, bev=0)        # tarp awning
    h.cyl(0.05, 3.0, -1.7, 1.5, 5.7, 'D', seg=6); h.cyl(0.05, 3.0, 1.7, 1.5, 5.7, 'D', seg=6)
    h.cyl(0.06, 4.2, 4.5, 2.1, 4.2, 'D', seg=8)                          # lamp post
    h.box(0.4, 0.2, 0.3, 4.5, 4.2, 4.0, 'BL', bev=0.03); h.box(0.3, 0.06, 0.22, 4.5, 4.08, 4.0, 'GLOWO', bev=0)
    h.cyl(0.8, 0.12, -2.6, H + 1.2, 1.5, 'METAL', rx=0.6, seg=20, r2=0.2)  # dish
    h.cyl(0.04, 1.0, -2.6, H + 0.6, 1.5, 'D', seg=6)

def props():
    # shipping container with corrugated walls
    c = Node('p_container', None, uvs=2.0)
    c.box(6, 2.6, 2.5, 0, 1.3, 0, 'CONT', bev=0.05)
    for i in range(17):
        x = -2.8 + i * 0.35
        for s in (-1, 1): c.box(0.12, 2.3, 0.06, x, 1.3, s * 1.27, 'CONT', bev=0.02)
    for s in (-1, 1):
        for zz in (-1.15, 1.15): c.box(0.2, 2.7, 0.2, s * 2.95, 1.3, zz, 'D', bev=0.03)
        for yy in (0.08, 2.55): c.box(0.18, 0.18, 2.5, s * 2.95, yy, 0, 'D', bev=0.03)
    for zz in (-0.4, 0.4): c.cyl(0.03, 2.2, 3.06, 1.3, zz, 'METAL', seg=6)
    k = Node('p_crate', None, uvs=1.0)
    k.box(1, 1, 1, 0, 0.5, 0, 'CRATE', bev=0.04)
    for s in (-1, 1):
        for a in ('x', 'z'):
            if a == 'x': k.box(0.06, 1.02, 1.02, s * 0.47, 0.5, 0, 'D', bev=0.01)
            else: k.box(1.02, 1.02, 0.06, 0, 0.5, s * 0.47, 'D', bev=0.01)
    b = Node('p_barrel', None, uvs=0.8)
    b.cyl(0.3, 0.9, 0, 0.45, 0, 'BARREL', seg=18, bev=0.02)
    for yy in (0.2, 0.7): b.cyl(0.31, 0.05, 0, yy, 0, 'D', seg=18, bev=0.01)
    # scrap pieces
    s0 = Node('s_pipe', None, uvs=1.0); s0.cyl(0.35, 4, 0, 0.35, 0, 'RUST', axis='x', seg=16, bev=0.03); s0.cyl(0.42, 0.2, 2, 0.35, 0, 'D', axis='x', seg=16)
    s1 = Node('s_girder', None, uvs=1.0)
    s1.box(5, 0.08, 0.5, 0, 0.04, 0, 'RUST', bev=0.01); s1.box(5, 0.08, 0.5, 0, 0.56, 0, 'RUST', bev=0.01); s1.box(5, 0.5, 0.06, 0, 0.3, 0, 'RUST', bev=0.01)
    s2 = Node('s_plate', None, uvs=1.5); s2.box(3, 0.12, 2, 0, 0.06, 0, 'PANEL1', bev=0.04, taper=(0.9, 0.95))
    s3 = Node('s_tire', None, uvs=1.0)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=20, radius1=0.9, radius2=0.9, depth=0.5)
    s3.acc.add(bm, 'BL', Matrix.Translation(v3(0, 0.25, 0)))
    s3.cyl(0.55, 0.5, 0, 0.25, 0, 'METAL', seg=10)
    s4 = Node('s_engine', None, uvs=1.0)
    s4.box(1.8, 1.2, 1.4, 0, 0.6, 0, 'D', bev=0.08)
    for i in range(4): s4.cyl(0.18, 0.5, -0.6 + i * 0.4, 1.4, 0, 'RUST', seg=10)
    s4.vents(1.4, 0.8, 5, 0, 0.6, -0.72, 'BL')
    s4.cyl(0.25, 1.2, 1.1, 0.6, 0, 'METAL', axis='x', seg=12)
    s5 = Node('s_armor', None, uvs=1.5)
    s5.box(1.6, 1.1, 1.3, 0, 0.55, 0, 'PANEL2', taper=(0.9, 0.95), bev=0.12, seg=3)
    s5.box(1.0, 0.4, 0.2, 0, 0.6, -0.7, 'PANEL1', bev=0.05)

def fp_arms():
    # first-person forearms and gloves (seen up close, so extra detail)
    for side, s in (('R', 1), ('L', -1)):
        a = Node('v_arm' + side, None, uvs=0.12)
        a.box(0.075, 0.08, 0.1, 0, 0, 0, 'BL', bev=0.018)                       # palm
        for i in range(4):
            a.box(0.016, 0.05, 0.022, -0.027 + i * 0.018, -0.01, -0.058, 'BL', rx=0.5, bev=0.006)
            a.box(0.015, 0.035, 0.02, -0.027 + i * 0.018, -0.045, -0.07, 'BL', rx=1.2, bev=0.006)
        a.box(0.022, 0.05, 0.025, s * 0.045, 0.02, -0.04, 'BL', rz=-s * 0.6, bev=0.006)    # thumb
        a.box(0.06, 0.012, 0.06, 0, 0.042, 0, 'D', bev=0.004)                   # knuckle plate
        rx = 0.25 if s > 0 else 0.2
        ry = 0 if s > 0 else 0.5
        a.capsule(0.045, 0.4, 0.02 * s, -0.04, 0.22, 'SUIT', rx=math.pi / 2 + rx, rz=0, sx=1.1, sz=0.95)
        a.box(0.1, 0.1, 0.2, 0.02 * s, -0.03, 0.17, 'ACCENT' if s > 0 else 'ARMOR', rx=rx, taper=(0.92, 0.95), bev=0.02)
        a.box(0.104, 0.03, 0.06, 0.02 * s, 0.0, 0.1, 'BL', rx=rx, bev=0.008)
        a.box(0.03, 0.012, 0.05, 0.02 * s, 0.03, 0.17, 'GLOWB', rx=rx, bev=0.003)  # wrist display

mech(); mech_parts(); fp_arms(); human('z_', True); human('r_', False); hats(); guns(); cockpit(); dropship(); props(); gantry(); shack()
build_all()

bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True,
                          export_materials='EXPORT', export_normals=True, export_texcoords=True, export_animations=False)
print('TITAN: exported', out, len(NODES), 'nodes')
