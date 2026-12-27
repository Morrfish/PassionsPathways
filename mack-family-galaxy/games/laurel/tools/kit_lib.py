"""Tiny helper for building chunky low-poly models in Blender from boxes, cylinders and balls.
Every model is one mesh, split by material name; the game swaps each name for one of its own materials:
  "flat", "tint", "paint", "glow"   use the sheet of small pictures tex/atlas.webp (see atlas_layout.py), multiplied by the
                                    colour given here (and, for tint and paint, by a colour the game picks). Pass t='leaves'
                                    (any name from atlas_layout.TILES) to put that picture on a shape; without t the shape is plain.
  "glass", "dome"                   see-through, colour only
  "brick", "siding", "roof", "barn", "store", "office", "wood", "stone", "plaster", "metalroof", "grass" ...
                                    a tiling texture tex/<name>.webp, uvs metres per repeat, also multiplied by the colour.
Picture options for a shape:  t  the picture;  tf  which faces get it ('x', 'y', 'z' or a mix like 'xy': the way the face looks;
default all);  t2  the picture for the other faces;  ts  metres that one picture covers (without it the picture is stretched
to fit the shape exactly);  nomir  keep the picture the same way round on both sides (its left is the model's front).
Blender axes: X across, -Y is the front, Z up."""
import bpy, bmesh, math
from mathutils import Matrix, Vector
import atlas_layout as AL

ATLAS = ('flat', 'tint', 'paint', 'glow')
MATS = {}
def mat(name):
    if name not in MATS:
        MATS[name] = bpy.data.materials.new(name)
    return MATS[name]

def hexc(h):
    if not isinstance(h, str): return h
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16)/255 for i in (0, 2, 4)) + (1,)

UP = Vector((0, 0, 1))
class Model:
    all = {}
    order = []
    def __init__(s, name):
        s.name = name; s.bm = bmesh.new()
        s.col = s.bm.loops.layers.color.new('Col'); s.uvl = s.bm.loops.layers.uv.new('UVMap')
        s.slots = []; s.wheels = []; s.info = {}
        Model.all[name] = s; Model.order.append(name)

    def _fin(s, verts, color, m='flat', uvs=4.0, smooth=False, M=None, t=None, tf=None, t2=None, ts=None, nomir=False):
        if M is not None: bmesh.ops.transform(s.bm, matrix=M, verts=verts)
        faces = set(f for v in verts for f in v.link_faces)
        c = hexc(color)
        if m not in s.slots: s.slots.append(m)
        idx = s.slots.index(m)
        groups = {}
        for f in faces:
            f.normal_update(); f.material_index = idx; f.smooth = smooth
            n = f.normal
            for l in f.loops: l[s.col] = c
            if m in ATLAS:
                ax = max(range(3), key=lambda i: abs(n[i])); sg = 1 if n[ax] >= 0 else -1
                groups.setdefault((ax, sg), []).append(f)
            else:
                # tiling texture: u runs level along the face, v runs up it (so shingles and planks sit the right way on any slope)
                if abs(n.z) > 0.999: hd, sd = Vector((1, 0, 0)), Vector((0, 1, 0))
                else: hd = UP.cross(n).normalized(); sd = n.cross(hd)
                for l in f.loops:
                    p = l.vert.co; l[s.uvl].uv = (p.dot(hd)/uvs, p.dot(sd)/uvs)
        for (ax, sg), fs in groups.items():
            name = t if (t and (tf is None or 'xyz'[ax] in tf)) else (t2 or 'white')
            u0, v0, u1, v1 = AL.rect(name)
            if name == 'white':
                for f in fs:
                    for l in f.loops: l[s.uvl].uv = ((u0 + u1)/2, (v0 + v1)/2)
                continue
            def proj(p):
                if ax == 2: return (p.x, p.y*sg)
                if ax == 1: return (p.x*(1 if nomir else -sg), p.z)
                return (p.y*(1 if nomir else sg), p.z)
            pts = [proj(l.vert.co) for f in fs for l in f.loops]
            a0 = min(q[0] for q in pts); a1 = max(q[0] for q in pts); b0 = min(q[1] for q in pts); b1 = max(q[1] for q in pts)
            if ts: k = ts*max(1.0, (a1 - a0)/ts, (b1 - b0)/ts); du = dv = k
            else: du = max(a1 - a0, 1e-6); dv = max(b1 - b0, 1e-6)
            for f in fs:
                for l in f.loops:
                    q = proj(l.vert.co)
                    l[s.uvl].uv = (u0 + (q[0] - a0)/du*(u1 - u0), v0 + (q[1] - b0)/dv*(v1 - v0))
        return verts

    # box with its centre at x,y and its bottom at z0; taper shrinks the top (tx, ty); rz turns it (degrees); shift moves the top
    def box(s, x, y, z0, sx, sy, sz, color, m='flat', taper=None, rz=0, uvs=4.0, shift=None, rx=0, **k):
        vs = bmesh.ops.create_cube(s.bm, size=1)['verts']
        for v in vs:
            if v.co.z > 0:
                if taper: v.co.x *= taper[0]; v.co.y *= taper[1]
                if shift: v.co.x += shift[0]/sx; v.co.y += shift[1]/sy
        M = Matrix.Translation((x, y, z0 + sz/2)) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Diagonal((sx, sy, sz, 1))
        return s._fin(vs, color, m, uvs, M=M, **k)

    def cyl(s, x, y, z0, r, h, color, m='flat', seg=8, r2=None, axis='z', smooth=False, uvs=4.0, **k):
        vs = bmesh.ops.create_cone(s.bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)['verts']
        if axis == 'z': M = Matrix.Translation((x, y, z0 + h/2))
        elif axis == 'x': M = Matrix.Translation((x, y, z0)) @ Matrix.Rotation(math.radians(90), 4, 'Y')
        else: M = Matrix.Translation((x, y, z0)) @ Matrix.Rotation(math.radians(90), 4, 'X')
        return s._fin(vs, color, m, uvs, smooth, M=M, **k)

    def sph(s, x, y, z, r, color, m='flat', scale=(1, 1, 1), seg=8, smooth=True, uvs=4.0, **k):
        vs = bmesh.ops.create_uvsphere(s.bm, u_segments=seg, v_segments=max(4, seg//2 + 1), radius=r)['verts']
        return s._fin(vs, color, m, uvs, smooth, M=Matrix.Translation((x, y, z)) @ Matrix.Diagonal(scale + (1,)), **k)

    def ico(s, x, y, z, r, color, m='flat', scale=(1, 1, 1), **k):
        vs = bmesh.ops.create_icosphere(s.bm, subdivisions=1, radius=r)['verts']
        return s._fin(vs, color, m, 4.0, False, M=Matrix.Translation((x, y, z)) @ Matrix.Diagonal(scale + (1,)), **k)

    def halfdome(s, x, y, z, r, color, m='flat', seg=12, scale=(1, 1, 1), uvs=4.0, **k):
        vs = bmesh.ops.create_uvsphere(s.bm, u_segments=seg, v_segments=8, radius=r)['verts']
        dead = [v for v in vs if v.co.z < -0.01]
        keep = [v for v in vs if v.co.z >= -0.01]
        bmesh.ops.delete(s.bm, geom=dead, context='VERTS')
        return s._fin(keep, color, m, uvs, True, M=Matrix.Translation((x, y, z)) @ Matrix.Diagonal(scale + (1,)), **k)

    # gable roof: sx by sy footprint, h tall, ridge along 'x' or 'y'
    def gable(s, x, y, z0, sx, sy, h, color, m='flat', ridge='x', uvs=4.0, **k):
        bm = s.bm
        if ridge == 'x':
            P = [(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0), (-.5, 0, 1), (.5, 0, 1)]
            F = [(0, 1, 5, 4), (2, 3, 4, 5), (3, 0, 4), (1, 2, 5), (3, 2, 1, 0)]
        else:
            P = [(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0), (0, -.5, 1), (0, .5, 1)]
            F = [(1, 2, 5, 4), (3, 0, 4, 5), (0, 1, 4), (2, 3, 5), (3, 2, 1, 0)]
        vs = [bm.verts.new(p) for p in P]
        for f in F: bm.faces.new([vs[i] for i in f])
        return s._fin(vs, color, m, uvs, M=Matrix.Translation((x, y, z0)) @ Matrix.Diagonal((sx, sy, h, 1)), **k)

    def pyr(s, x, y, z0, sx, sy, h, color, m='flat', top=0.0, uvs=4.0, **k):
        vs = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=4, radius1=0.70711, radius2=0.70711*top, depth=1)['verts']
        M = Matrix.Translation((x, y, z0 + h/2)) @ Matrix.Diagonal((sx, sy, h, 1)) @ Matrix.Rotation(math.radians(45), 4, 'Z')
        return s._fin(vs, color, m, uvs, M=M, **k)

    # ramp: low at -Y, high at +Y
    def wedge(s, x, y, z0, sx, sy, h, color, m='flat', rz=0, uvs=4.0, **k):
        bm = s.bm
        P = [(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0), (-.5, .5, 1), (.5, .5, 1)]
        F = [(0, 1, 5, 4), (3, 2, 1, 0), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)]
        vs = [bm.verts.new(p) for p in P]
        for f in F: bm.faces.new([vs[i] for i in f])
        return s._fin(vs, color, m, uvs, M=Matrix.Translation((x, y, z0)) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Diagonal((sx, sy, h, 1)), **k)

    # one flat picture panel facing -Y (the front), with its own 0..1 texture window (v0 is the bottom of the picture)
    def panel(s, x, y, z0, w, h, m, u0=0, u1=1, v0=0, v1=1, color='#ffffff', face='front'):
        bm = s.bm
        if face == 'front': P = [(x - w/2, y, z0), (x + w/2, y, z0), (x + w/2, y, z0 + h), (x - w/2, y, z0 + h)]
        elif face == 'back': P = [(x + w/2, y, z0), (x - w/2, y, z0), (x - w/2, y, z0 + h), (x + w/2, y, z0 + h)]
        elif face == 'left': P = [(x, y + w/2, z0), (x, y - w/2, z0), (x, y - w/2, z0 + h), (x, y + w/2, z0 + h)]
        else: P = [(x, y - w/2, z0), (x, y + w/2, z0), (x, y + w/2, z0 + h), (x, y - w/2, z0 + h)]
        vs = [bm.verts.new(p) for p in P]
        f = bm.faces.new(vs)
        if m not in s.slots: s.slots.append(m)
        f.material_index = s.slots.index(m); f.normal_update()
        for l, uv in zip(f.loops, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
            l[s.col] = hexc(color); l[s.uvl].uv = uv
        return vs

    def wheel(s, x, y, r=0.4, w=0.3):
        s.wheels.append((x, y, r, w))

    def build(s):
        me = bpy.data.meshes.new(s.name)
        bmesh.ops.triangulate(s.bm, faces=s.bm.faces[:])
        s.bm.to_mesh(me)
        for m in s.slots: me.materials.append(mat(m))
        ca = me.color_attributes.get('Col')
        if ca: me.color_attributes.active_color = ca; me.color_attributes.render_color_index = me.color_attributes.find('Col')
        ob = bpy.data.objects.new(s.name, me)
        bpy.context.scene.collection.objects.link(ob)
        xs = [v.co for v in me.vertices]
        if xs:
            lo = [min(v[i] for v in xs) for i in range(3)]; hi = [max(v[i] for v in xs) for i in range(3)]
        else: lo = hi = [0, 0, 0]
        s.ob = ob; s.lo = lo; s.hi = hi; s.tris = len(me.polygons)
        return ob
