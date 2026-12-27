"""Builds the 3D instruments and stage gear for Karah and the Cosmic Low End in Blender.
Run:  blender -b --python tools/build_models.py -- <game folder>
Writes models/karah-props.glb (every model is one object, named; flat colours, no pictures) and
models/pack.js (the same file as text, used only when the game is opened straight from the disk).

Every model is built lying in Blender's X/Z plane: the neck points along +X, the front faces -Y, up is +Z.
After the glTF export (Y up) that is: neck along +X, up +Y, front facing +Z."""
import bpy, bmesh, sys, os, math, base64
from mathutils import Vector, Matrix

out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "."
bpy.ops.wm.read_factory_settings(use_empty=True)

MATS = {}
def mat(rgb, emit=0.0, metal=0.0, rough=0.55):
    if isinstance(rgb, str):
        h = rgb.lstrip("#"); rgb = tuple(int(h[i:i + 2], 16)/255 for i in (0, 2, 4))
    key = (tuple(round(c, 3) for c in rgb), emit, metal, rough)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new("m%d" % len(MATS)); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    lin = [c**2.2 for c in rgb]
    b.inputs["Base Color"].default_value = (*lin, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*lin, 1)
        b.inputs["Emission Strength"].default_value = emit
    MATS[key] = m
    return m

class Model:
    """Collects faces in one bmesh, one material slot per colour."""
    def __init__(self, name):
        self.name, self.bm, self.slots = name, bmesh.new(), []
    def slot(self, m):
        if m not in self.slots: self.slots.append(m)
        return self.slots.index(m)
    def _tag(self, faces, m, smooth=False):
        i = self.slot(m)
        for f in faces: f.material_index = i; f.smooth = smooth
    def box(self, size, loc, m, rot=None):
        r = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = r["verts"]
        bmesh.ops.scale(self.bm, vec=Vector(size), verts=vs)
        if rot: bmesh.ops.rotate(self.bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(rot[1], 3, rot[0]), verts=vs)
        bmesh.ops.translate(self.bm, vec=Vector(loc), verts=vs)
        self._tag({f for v in vs for f in v.link_faces}, m)
    def cyl(self, r, depth, loc, m, axis="Y", r2=None, seg=14, smooth=True):
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=depth)
        vs = res["verts"]
        if axis == "Y": bmesh.ops.rotate(self.bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(math.pi/2, 3, "X"), verts=vs)
        if axis == "X": bmesh.ops.rotate(self.bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(math.pi/2, 3, "Y"), verts=vs)
        bmesh.ops.translate(self.bm, vec=Vector(loc), verts=vs)
        faces = {f for v in vs for f in v.link_faces}
        self._tag(faces, m)
        for f in faces:
            if len(f.verts) == 4: f.smooth = smooth
    def ball(self, r, loc, m, scale=(1, 1, 1), seg=12):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, seg//2 + 2), radius=r)
        vs = res["verts"]
        bmesh.ops.scale(self.bm, vec=Vector(scale), verts=vs)
        bmesh.ops.translate(self.bm, vec=Vector(loc), verts=vs)
        self._tag({f for v in vs for f in v.link_faces}, m, True)
    def slab(self, pts, y0, y1, m, at=(0, 0), scale=1.0, rim=None):
        """A flat shape (points in x,z) made thick from y0 (front) to y1 (back). rim: another colour for the edge."""
        pts = [(at[0] + p[0]*scale, at[1] + p[1]*scale) for p in pts]
        front = [self.bm.verts.new((x, y0, z)) for x, z in pts]
        back = [self.bm.verts.new((x, y1, z)) for x, z in pts]
        n = len(pts); faces = []
        try:
            faces.append(self.bm.faces.new(front)); faces.append(self.bm.faces.new(list(reversed(back))))
        except ValueError: pass
        sides = []
        for i in range(n):
            j = (i + 1) % n
            sides.append(self.bm.faces.new((front[j], front[i], back[i], back[j])))
        self._tag(faces, m)
        self._tag(sides, rim or m, True)
        # n-gons with dents need cutting into triangles properly
        bmesh.ops.triangulate(self.bm, faces=faces)
    def finish(self, origin=(0, 0, 0)):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me); self.bm.free()
        for m in self.slots: me.materials.append(m)
        me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(50)
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        ob.location = origin
        return ob

def smooth(pts, steps=4):
    """Closed Catmull-Rom curve through the points."""
    n, res = len(pts), []
    for i in range(n):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        for s in range(steps):
            t = s/steps; t2 = t*t; t3 = t2*t
            res.append(tuple(0.5*((2*p1[k]) + (-p0[k] + p2[k])*t + (2*p0[k] - 5*p1[k] + 4*p2[k] - p3[k])*t2 + (-p0[k] + 3*p1[k] - 3*p2[k] + p3[k])*t3) for k in (0, 1)))
    return res

def circle(r, n=14, sx=1, sz=1): return [(math.cos(i/n*2*math.pi)*r*sx, math.sin(i/n*2*math.pi)*r*sz) for i in range(n)]
def star(r, n=5, inner=0.45, rot=math.pi/2):
    return [(math.cos(rot + i*math.pi/n)*r*(1 if i % 2 == 0 else inner), math.sin(rot + i*math.pi/n)*r*(1 if i % 2 == 0 else inner)) for i in range(n*2)]
def heart(r, n=22):
    pts = []
    for i in range(n):
        t = i/n*2*math.pi
        pts.append((r*(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t))/16, r*math.sin(t)**3))
    return pts   # the point of the heart is at -x, the dent at +x (where the neck joins)

# ---------------------------------------------------------------- body shapes (x along the neck, z up)
CLASSIC = smooth([(-0.27, 0.0), (-0.25, 0.12), (-0.15, 0.175), (-0.03, 0.135), (0.06, 0.145), (0.2, 0.2), (0.25, 0.16), (0.14, 0.075),
                  (0.13, -0.05), (0.2, -0.12), (0.17, -0.165), (0.05, -0.13), (-0.03, -0.14), (-0.15, -0.19), (-0.25, -0.13)], 3)
ROUND = smooth([(-0.26, 0.0), (-0.23, 0.14), (-0.1, 0.2), (0.04, 0.16), (0.13, 0.1), (0.13, -0.1), (0.04, -0.16), (-0.1, -0.2), (-0.23, -0.14)], 3)
BOLT = [(0.16, 0.05), (-0.02, 0.2), (-0.02, 0.075), (-0.3, 0.12), (-0.12, -0.04), (-0.12, 0.02), (-0.36, -0.2), (0.0, -0.1), (0.0, -0.17), (0.16, -0.05)]
CRYSTAL = [(0.14, 0.05), (0.06, 0.22), (-0.02, 0.1), (-0.14, 0.24), (-0.16, 0.08), (-0.32, 0.1), (-0.22, 0.0), (-0.34, -0.12), (-0.16, -0.09),
           (-0.12, -0.25), (-0.02, -0.1), (0.07, -0.2), (0.14, -0.05)]
ROCKET = smooth([(0.2, 0.0), (0.12, 0.1), (-0.1, 0.12), (-0.2, 0.1), (-0.2, -0.1), (-0.1, -0.12), (0.12, -0.1)], 3)
FIN = [(-0.06, 0.1), (-0.2, 0.1), (-0.32, 0.24), (-0.3, 0.1), (-0.3, 0.0)]
WING = smooth([(0.14, 0.06), (0.04, 0.12), (-0.12, 0.13), (-0.26, 0.06), (-0.27, -0.06), (-0.15, -0.14), (0.02, -0.12), (0.14, -0.06)], 3)
FEATHER = [(-0.02, 0.1), (0.02, 0.34), (-0.1, 0.22), (-0.12, 0.3), (-0.2, 0.2), (-0.24, 0.26), (-0.3, 0.14), (-0.24, 0.06)]
DRAGONWING = [(0.0, 0.08), (0.1, 0.3), (-0.02, 0.24), (-0.1, 0.33), (-0.14, 0.22), (-0.26, 0.28), (-0.24, 0.08)]
XBODY = [(0.16, 0.06), (0.24, 0.26), (0.02, 0.15), (-0.12, 0.2), (-0.34, 0.3), (-0.26, 0.0), (-0.34, -0.3), (-0.12, -0.2), (0.02, -0.15), (0.24, -0.26), (0.16, -0.06)]
DOUBLE = smooth([(-0.3, 0.0), (-0.27, 0.2), (-0.14, 0.27), (0.0, 0.22), (0.1, 0.26), (0.24, 0.3), (0.2, 0.2), (0.14, 0.05), (0.14, -0.05), (0.2, -0.2),
                 (0.24, -0.3), (0.1, -0.26), (0.0, -0.22), (-0.14, -0.27), (-0.27, -0.2)], 3)
HEAD = smooth([(0.0, 0.035), (0.05, 0.06), (0.17, 0.05), (0.2, 0.0), (0.16, -0.045), (0.0, -0.035)], 3)
FLAME = [(-0.02, 0.0), (0.03, 0.05), (0.02, 0.0), (0.1, 0.05), (0.07, -0.02), (0.14, 0.0), (0.06, -0.06), (-0.02, -0.06)]

DARK, STEEL, GOLD, WHITE, BLACK = "#2a2030", "#c9ccd6", "#f2c12e", "#f4f1ea", "#15121a"

def instrument(name, body, col, rim=None, guard=None, strings=4, necks=(0.0,), neck_len=0.62, neck_col="#8a5a34", fret_col=DARK, head_col=None,
               extras=None, decals=None, thick=0.07, emit=0.0, head_shape=None, tail=-0.2, small=1.0):
    M = Model(name)
    cm = mat(col, emit=emit)
    M.slab(body, -thick/2, thick/2, cm, rim=mat(rim) if rim else None)
    if extras:
        for pts, c, at in extras: M.slab(pts, -thick*0.4, thick*0.4, mat(c), at=at)
    if guard: M.slab(body, -thick/2 - 0.006, -thick/2, mat(guard), scale=0.62, at=(-0.02, -0.02))
    if decals:
        for pts, c, at, sc in decals: M.slab(pts, -thick/2 - 0.012, -thick/2 + 0.001, mat(c, emit=0.25), at=at, scale=sc)
    nw = 0.05 + 0.008*(strings - 4)
    for nz in necks:
        x0, x1 = 0.08, 0.08 + neck_len
        M.box((x1 - x0, 0.03, nw), ((x0 + x1)/2, 0.0, nz), mat(neck_col))
        M.box((x1 - x0 + 0.12, 0.012, nw - 0.004), ((x0 + x1)/2 - 0.06, -0.02, nz), mat(fret_col))
        for k in range(1, 8):
            fx = x1 - (x1 - x0)*(1 - 0.89**k)*1.6
            if fx > x0: M.box((0.005, 0.014, nw), (fx, -0.021, nz), mat(STEEL, metal=0.6, rough=0.3))
        M.slab(head_shape or HEAD, -0.018, 0.012, mat(head_col or col), at=(x1 - 0.005, nz), scale=1.0 + 0.1*(strings - 4))
        for s in range(strings):
            sz = nz + (s - (strings - 1)/2)*(nw - 0.012)/(strings - 1)
            M.box((x1 - tail + 0.06, 0.004, 0.0035), ((x1 + tail + 0.06)/2, -0.03 - (0.01 if not guard else 0.012), sz), mat("#e8e8f0", metal=0.5, rough=0.3))
            side = 1 if s >= strings/2 else -1
            M.cyl(0.011, 0.02, (x1 + 0.05 + 0.03*(s % 2 if strings < 5 else s % 3), 0.0, nz + side*0.055), mat(STEEL, metal=0.7, rough=0.3), axis="Z", seg=8)
        for px in (-0.02, -0.1):
            M.box((0.035, 0.014, nw + 0.02), (px, -thick/2 - 0.012, nz), mat(BLACK))
        M.box((0.03, 0.02, nw + 0.02), (tail, -thick/2 - 0.012, nz), mat(STEEL, metal=0.7, rough=0.3))
    for k in range(2):
        M.cyl(0.016, 0.016, (-0.14 - 0.05*k, -thick/2 - 0.01, necks[-1] - 0.085 - 0.012*k), mat(GOLD, metal=0.6, rough=0.3), axis="Y", seg=10)
    ob = M.finish()
    ob.scale = (small, small, small)
    return ob

def stars(n, col, spread=(0.2, 0.12), seed=1, size=0.022):
    import random
    r = random.Random(seed)
    return [(star(size*(0.7 + r.random()*0.7)), col if isinstance(col, str) else col[i % len(col)], (-0.06 + (r.random() - 0.5)*2*spread[0], (r.random() - 0.5)*2*spread[1]), 1.0) for i in range(n)]

# ---------------------------------------------------------------- Karah's 12 basses
instrument("bass-0", CLASSIC, "#e8862a", rim="#7a2a12", guard="#f6e7c8")                                             # starter sunburst
instrument("bass-1", CLASSIC, "#8a3fe0", rim="#5a1fb0", guard="#e6d6ff", decals=stars(7, "#ffffff", seed=3, size=0.014))  # sparkle purple
instrument("bass-2", CLASSIC, "#1b1720", decals=[(FLAME, "#ff7a1a", (-0.22, 0.03), 1.6), (FLAME, "#ffc23a", (-0.2, -0.07), 1.2), (FLAME, "#ff7a1a", (-0.05, 0.1), 0.9)])
instrument("bass-3", CLASSIC, "#22308f", rim="#141a5c", decals=[(circle(0.07, 12, 1.3, 0.6), "#e04fd0", (-0.12, 0.0), 1.0), (circle(0.035, 10), "#5fe0e8", (-0.12, 0.0), 1.0)] + stars(6, ["#ffffff", "#ffd84a"], seed=5, size=0.014))
instrument("bass-4", CLASSIC, "#7fe9df", rim="#bff8f2", emit=0.35, decals=[(circle(0.05, 10), "#2ed0c0", (-0.14, 0.02), 1.0)], neck_col="#d8f4f0")
instrument("bass-5", CLASSIC, "#e9b52a", rim="#b88a12", guard="#fff1b8", strings=5)
instrument("bass-6", ROCKET, "#f4f1ea", rim="#d0d0da", extras=[(FIN, "#e33b2e", (0, 0)), ([(x, -z) for x, z in reversed(FIN)], "#e33b2e", (0, 0)),
           (smooth([(0.2, 0.0), (0.13, 0.095), (0.13, -0.095)], 3), "#e33b2e", (0, 0))],
           decals=[(circle(0.055), "#3aa8f0", (-0.04, 0.0), 1.0), (circle(0.03), "#bfe6ff", (-0.04, 0.0), 1.0)], tail=-0.16)
instrument("bass-7", BOLT, "#ffd21f", rim="#2b6ae8", neck_col="#2b4ea8", head_col="#2b6ae8", tail=-0.1)
instrument("bass-8", CLASSIC, "#f0f0ff", rim="#b9a8e8", decals=[(circle(0.035), "#ff5ca8", (-0.2, 0.06), 1.0), (star(0.04), "#ffd21f", (-0.12, -0.1), 1.0),
           (circle(0.03), "#39d0a0", (-0.02, 0.09), 1.0), (star(0.035), "#5aa0ff", (-0.2, -0.05), 1.0), (heart(0.035), "#ff3b6b", (0.17, 0.15), 1.0), (circle(0.028), "#ff9a2e", (0.02, -0.09), 1.0)])
instrument("bass-9", CRYSTAL, "#a8e4ff", rim="#e2f6ff", emit=0.3, neck_col="#cfe8f8", fret_col="#5a7ea8", tail=-0.14)
instrument("bass-10", [(x - 0.06, z*1.25) for x, z in heart(0.22)], "#ff3f9a", rim="#d81f78", decals=[(heart(0.05), "#ffffff", (-0.2, 0.0), 1.0)], tail=-0.16)
instrument("bass-11", DOUBLE, "#3a2fb8", rim="#231a80", necks=(0.1, -0.1), decals=[(star(0.05), "#ffd21f", (-0.18, 0.0), 1.0), (star(0.03), "#ffd21f", (-0.08, 0.2), 1.0), (star(0.03), "#ffd21f", (-0.08, -0.2), 1.0)])

# ---------------------------------------------------------------- the family's instruments
instrument("inst-felix", BOLT, "#8ee021", rim="#ffe14a", neck_col="#e8d9a8", head_col="#8ee021", strings=6, neck_len=0.42, tail=-0.1, small=0.78)
DRAGONHEAD = [(0.0, 0.035), (0.06, 0.07), (0.1, 0.13), (0.13, 0.06), (0.24, 0.05), (0.27, 0.0), (0.2, -0.03), (0.23, -0.06), (0.1, -0.06), (0.0, -0.035)]
instrument("inst-oliver", ROUND, "#2a7fe0", rim="#145ab0", strings=6, neck_len=0.5, head_shape=DRAGONHEAD, head_col="#2a7fe0", neck_col="#1f4f90",
           extras=[(DRAGONWING, "#35c3d8", (0, 0)), ([(x, -z*0.8) for x, z in reversed(DRAGONWING)], "#35c3d8", (0, 0))],
           decals=[(circle(0.016, 8), "#ffe14a", (0.69, 0.035), 1.0)])
instrument("inst-eli", WING, "#ffd21f", rim="#e8a800", strings=6, neck_len=0.5, extras=[(FEATHER, "#2b6ae8", (0, 0)), ([(x*0.9 - 0.02, -z*0.7) for x, z in reversed(FEATHER)], "#2b6ae8", (0, 0))],
           decals=[(circle(0.05, 10, 1.4, 0.5), "#2b6ae8", (-0.12, -0.02), 1.0)], head_col="#2b6ae8")
instrument("inst-laurel", [(x - 0.06, z*1.3) for x, z in heart(0.24)], "#e3242b", rim="#a81018", strings=6, neck_len=0.5, tail=-0.18,
           decals=[(circle(0.06), "#3a1418", (-0.06, 0.0), 1.0), (heart(0.03), "#ff9ab8", (-0.24, 0.0), 1.0)], neck_col="#a86a3a", head_col="#e3242b")
instrument("inst-rick", XBODY, "#f08a24", rim="#8a8f9a", strings=6, necks=(0.1, -0.1), neck_len=0.5, neck_col="#6a4a30", head_col="#8a8f9a",
           decals=[(circle(0.05, 10, 1.6, 0.5), "#8a8f9a", (-0.14, 0.0), 1.0)])

def keytar():
    M = Model("inst-courtnee")
    brown, gold = mat("#7a4a24"), mat(GOLD, metal=0.5, rough=0.35)
    body = [(-0.42, -0.12), (-0.4, 0.1), (0.3, 0.13), (0.34, 0.03), (0.3, -0.1)]
    M.slab(body, -0.035, 0.035, brown, rim=gold)
    M.box((0.36, 0.05, 0.06), (0.5, 0.0, 0.04), brown)                 # the neck handle
    M.box((0.1, 0.055, 0.08), (0.7, 0.0, 0.04), gold)
    for k in range(3): M.cyl(0.012, 0.014, (0.42 + 0.06*k, -0.03, 0.04), mat(["#ff5c5c", "#5cd0ff", "#8ee021"][k], emit=0.5), axis="Y", seg=8)
    n = 14
    for k in range(n):                                                   # white keys
        M.box((0.6/n - 0.004, 0.02, 0.15), (-0.37 + (k + 0.5)*0.6/n, -0.044, -0.02), mat(WHITE))
    for k in range(n - 1):
        if k % 7 in (2, 6): continue
        M.box((0.024, 0.022, 0.09), (-0.37 + (k + 1)*0.6/n, -0.056, 0.01), mat(BLACK))
    M.box((0.62, 0.012, 0.03), (-0.07, -0.04, 0.085), gold)
    for i, (sx, sz) in enumerate([(-0.36, 0.085), (0.27, 0.085), (0.28, -0.06)]):
        M.slab(star(0.022), -0.052, -0.04, mat("#ffe14a", emit=0.4), at=(sx, sz))
    return M.finish()
keytar()

# ---------------------------------------------------------------- stage gear (standing on z=0, front facing -Y)
def amp(name, w, h, d, cones, col="#3b2a6e"):
    M = Model(name)
    M.box((w, d, h), (0, 0, h/2), mat(col))
    M.box((w*0.9, 0.02, h*0.86), (0, -d/2 - 0.005, h/2), mat("#1c1626"))
    for cx, cz, r in cones:
        M.cyl(r, 0.02, (cx, -d/2 - 0.02, cz), mat("#f2a32e"), axis="Y", seg=16)
        M.cyl(r*0.86, 0.022, (cx, -d/2 - 0.024, cz), mat("#2a2236"), axis="Y", seg=16)
        M.cyl(r*0.3, 0.03, (cx, -d/2 - 0.03, cz), mat("#4b3f66"), axis="Y", seg=10)
    for sx in (-1, 1):
        for sz in (0.03, h - 0.03):
            M.box((0.07, d + 0.02, 0.06), (sx*(w/2 - 0.03), 0, sz), mat(STEEL, metal=0.7, rough=0.35))
    return M
M = amp("amp", 0.8, 0.7, 0.36, [(0, 0.3, 0.2)])
M.box((0.7, 0.03, 0.09), (0, -0.19, 0.63), mat(GOLD, metal=0.5, rough=0.3))
for k in range(6): M.cyl(0.02, 0.03, (-0.27 + k*0.1, -0.21, 0.63), mat("#15121a"), axis="Y", seg=8)
M.box((0.3, 0.05, 0.03), (0, 0, 0.72), mat("#15121a"))
M.finish()
amp("stack", 0.9, 1.9, 0.5, [(0, 0.48, 0.34), (0, 1.42, 0.34)]).finish()
M = Model("wedge")
side = [(-0.3, 0.0), (-0.3, 0.2), (0.02, 0.42), (0.3, 0.0)]
bm_before = len(M.bm.verts)
M.slab(side, -0.35, 0.35, mat("#3b2a6e"))
# the slab is built in x/z with thickness in y: turn it so the slanted face looks at the players (+Y, away from the crowd)
bmesh.ops.rotate(M.bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(math.pi/2, 3, "Z"), verts=M.bm.verts[:])
M.cyl(0.15, 0.02, (0, 0.13, 0.33), mat("#1c1626"), axis="Y", seg=14)
M.finish()

M = Model("mic")
M.cyl(0.16, 0.03, (0, 0, 0.015), mat("#15121a"), axis="Z")
M.cyl(0.014, 1.35, (0, 0, 0.7), mat(STEEL, metal=0.7, rough=0.3), axis="Z", seg=8)
M.cyl(0.02, 0.16, (0, -0.05, 1.4), mat("#15121a"), axis="Y", seg=8)
M.ball(0.045, (0, -0.15, 1.4), mat("#b8bcc8", metal=0.6, rough=0.4))
M.finish()

M = Model("drums")
P, CH = mat("#7a3fe0"), mat(STEEL, metal=0.7, rough=0.3)
M.cyl(0.36, 0.42, (0, 0, 0.38), P, axis="Y", seg=18)
M.cyl(0.33, 0.43, (0, 0, 0.38), mat("#f4ead8"), axis="Y", seg=18)
M.slab(star(0.14), -0.225, -0.21, mat("#ffd21f"), at=(0, 0.38))
for sx, sz, r, h in [(-0.5, 0.62, 0.19, 0.14), (-0.2, 0.9, 0.15, 0.16), (0.2, 0.9, 0.17, 0.18), (0.6, 0.55, 0.24, 0.36)]:
    M.cyl(r, h, (sx, 0.25 if abs(sx) > 0.3 else 0.05, sz), P, axis="Z", seg=14)
    M.cyl(r*0.96, 0.01, (sx, 0.25 if abs(sx) > 0.3 else 0.05, sz + h/2 + 0.004), mat("#f4ead8"), axis="Z", seg=14)
    if abs(sx) > 0.3: M.cyl(0.012, sz, (sx, 0.25, sz/2), CH, axis="Z", seg=6)
for sx, sz, r in [(-0.85, 0.95, 0.2), (-0.6, 1.3, 0.26), (0.75, 1.25, 0.28)]:
    M.cyl(0.012, sz, (sx, 0.2, sz/2), CH, axis="Z", seg=6)
    M.cyl(r, 0.012, (sx, 0.2, sz), mat("#e9b52a", metal=0.7, rough=0.3), axis="Z", r2=r*0.2, seg=16)
    for a in range(3):
        ang = a*2.1
        M.box((0.3, 0.015, 0.015), (sx + math.cos(ang)*0.13, 0.2 + math.sin(ang)*0.13, 0.02), CH, rot=("Z", ang))
M.cyl(0.19, 0.012, (-0.85, 0.2, 0.92), mat("#e9b52a", metal=0.7, rough=0.3), axis="Z", seg=16)
M.finish()

# Thumpo the drum robot: body + head in one object, each arm its own object so the game can swing it
M = Model("thumpo")
M.cyl(0.2, 0.08, (0, 0, 0.5), mat("#4b3f66"), axis="Z", seg=12)                 # stool
M.cyl(0.03, 0.5, (0, 0, 0.25), mat(STEEL, metal=0.7, rough=0.3), axis="Z", seg=8)
M.box((0.46, 0.34, 0.5), (0, 0, 0.82), mat("#35c3d8"))
M.box((0.3, 0.02, 0.2), (0, -0.175, 0.86), mat("#15121a"))
for k in range(3): M.box((0.06, 0.03, 0.04 + 0.04*k), (-0.08 + 0.08*k, -0.185, 0.8 + 0.02*k), mat(["#ff5ca8", "#ffd21f", "#8ee021"][k], emit=0.6))
M.cyl(0.05, 0.08, (0, 0, 1.1), mat(STEEL, metal=0.7, rough=0.3), axis="Z", seg=8)
M.ball(0.24, (0, 0, 1.32), mat("#f4f1ea"), scale=(1.1, 0.95, 0.85))
M.box((0.36, 0.03, 0.14), (0, -0.21, 1.33), mat("#15121a"))
for sx in (-1, 1):
    M.cyl(0.045, 0.02, (sx*0.09, -0.225, 1.34), mat("#5cf0ff", emit=1.0), axis="Y", seg=10)
    M.ball(0.05, (sx*0.27, 0, 1.32), mat("#ff5ca8"))
M.cyl(0.012, 0.2, (0, 0, 1.6), mat(STEEL, metal=0.7, rough=0.3), axis="Z", seg=6)
M.ball(0.045, (0, 0, 1.72), mat("#ffd21f", emit=0.8))
M.finish()
for nm, sx in (("thumpo-arm-l", 1), ("thumpo-arm-r", -1)):
    M = Model(nm)                                                       # built hanging forward from the shoulder at the origin
    M.ball(0.07, (0, 0, 0), mat("#ff5ca8"))
    M.box((0.07, 0.36, 0.07), (0, -0.2, 0), mat("#f4f1ea"))
    M.ball(0.06, (0, -0.4, 0), mat("#35c3d8"))
    M.cyl(0.014, 0.5, (0, -0.62, 0.04), mat("#e8c890"), axis="Y", seg=6)
    M.finish(origin=(sx*0.3, 0, 1.0))

M = Model("spot")      # a stage light that hangs from above, pointing down and forward
M.box((0.08, 0.08, 0.3), (0, 0, 0.15), mat("#15121a"))
M.cyl(0.16, 0.34, (0, -0.06, -0.12), mat("#2a2236"), axis="Z", r2=0.11, seg=12)
M.cyl(0.14, 0.02, (0, -0.06, -0.3), mat("#fff3c0", emit=2.0), axis="Z", seg=12)
M.finish()

M = Model("riser")
M.box((2.6, 1.8, 0.3), (0, 0, 0.15), mat("#241a3a"))
M.box((2.64, 0.03, 0.08), (0, -0.9, 0.27), mat(GOLD, metal=0.5, rough=0.35))
M.finish()

# a note gem for the players screen and prizes: a chunky hexagon
M = Model("gem")
hexa = [(math.cos(i*math.pi/3)*0.5, math.sin(i*math.pi/3)*0.5) for i in range(6)]
M.slab(hexa, -0.12, 0.12, mat("#ffffff"))
M.slab(hexa, -0.2, -0.12, mat("#ffffff"), scale=0.7)
M.finish()

os.makedirs(os.path.join(out, "models"), exist_ok=True)
path = os.path.join(out, "models", "karah-props.glb")
bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_yup=True, export_normals=True,
                          export_texcoords=False, export_materials="EXPORT", export_animations=False, export_cameras=False, export_lights=False)
with open(path, "rb") as f: data = f.read()
with open(os.path.join(out, "models", "pack.js"), "w") as f:
    f.write("// written by tools/build_models.py: models/karah-props.glb as text, used only when the game is opened from the disk\n")
    f.write("window.KG = window.KG || {}; KG.GLBPACK = \"%s\";\n" % base64.b64encode(data).decode())
print("wrote", path, len(data), "bytes;", len(bpy.data.objects), "objects")
