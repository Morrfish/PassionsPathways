"""Small modelling kit for Corbin's Kart Clash racers, used by build_racers.py inside Blender.

Everything is modelled in the GAME's axes: x to the racer's left/right, y up, z forward (the face looks along +z).
A racer is a few Parts (body, armL, armR, own headgear ...). Every face carries a "role": either a colour like
'#f2c29b', or the name of a colour the game fills in ('suit', 'trim'), so outfits can still be recoloured.
"""
import bpy, bmesh, math, base64, struct
from mathutils import Matrix, Vector, Euler

AXIS = Matrix.Rotation(-math.pi/2, 4, 'X')        # turns Blender's z-up primitives so their axis is game-y


def xf(pos, rot=None, scale=None, axis=True):
    m = Matrix.Translation(Vector(pos))
    if rot: m = m @ Euler(rot, 'XYZ').to_matrix().to_4x4()
    if scale: m = m @ Matrix.Diagonal(Vector((scale[0], scale[1], scale[2], 1)))
    return m @ AXIS if axis else m


class Part:
    def __init__(self, name, pivot=(0, 0, 0)):
        self.name, self.pivot, self.bm, self.roles = name, pivot, bmesh.new(), []

    def role(self, r):
        if r not in self.roles: self.roles.append(r)
        return self.roles.index(r)

    def _paint(self, faces, r, smooth=True):
        i = self.role(r)
        for f in faces: f.material_index = i; f.smooth = smooth

    def _old(self):
        return set(self.bm.faces)

    def _new(self, old, r):
        # (not "the faces after index n": Blender reuses freed slots, so new faces are not always at the end)
        self._paint([f for f in self.bm.faces if f not in old], r)

    # ---- primitives. sizes are radii / full box sizes, positions are centres
    def sph(self, r, x, y, z, role, sx=1, sy=1, sz=1, seg=14, rings=9, rot=None):
        n = self._old()
        bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=rings, radius=r, matrix=xf((x, y, z), rot, (sx, sy, sz)))
        self._new(n, role); return self

    def dome(self, r, x, y, z, role, sx=1, sy=1, sz=1, rot=None, cut=0.0, seg=16, rings=10):
        """The top of a ball: everything above cut (-1 bottom .. 1 top) along its own up axis. Open underneath."""
        tb = bmesh.new(); bmesh.ops.create_uvsphere(tb, u_segments=seg, v_segments=rings, radius=1)
        bmesh.ops.delete(tb, geom=[v for v in tb.verts if v.co.z < cut - 1e-4], context='VERTS')
        bmesh.ops.transform(tb, matrix=xf((x, y, z), rot, (sx*r, sy*r, sz*r)), verts=tb.verts[:])
        me = bpy.data.meshes.new('t'); tb.to_mesh(me); tb.free()
        n = self._old(); self.bm.from_mesh(me); bpy.data.meshes.remove(me); self._new(n, role); return self

    def cyl(self, r, h, x, y, z, role, r2=None, seg=14, rot=None, caps=True):
        n = self._old()
        bmesh.ops.create_cone(self.bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=xf((x, y, z), rot))
        self._new(n, role); return self

    def box(self, sx, sy, sz, x, y, z, role, rot=None, bevel=0.03, seg=2):
        n = self._old(); olde = set(self.bm.edges)
        bmesh.ops.create_cube(self.bm, size=1, matrix=xf((x, y, z), rot, (sx, sy, sz), axis=False))
        if bevel:
            bmesh.ops.bevel(self.bm, geom=[e for e in self.bm.edges if e not in olde], offset=min(bevel, min(sx, sy, sz)*0.45), segments=seg, profile=0.5, affect='EDGES')
        self._new(n, role); return self

    def tube(self, pts, r, role, sides=6, closed=False, caps=True):
        """Sweep a circle along a line of points. r is one radius or one per point."""
        pts = [Vector(p) for p in pts]; n = len(pts)
        rs = r if isinstance(r, (list, tuple)) else [r]*n
        rings, u = [], None
        for i, p in enumerate(pts):
            a = pts[(i - 1) % n] if (closed or i > 0) else p
            b = pts[(i + 1) % n] if (closed or i < n - 1) else p
            t = (b - a).normalized()
            if u is None:
                ref = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
                u = t.cross(ref).normalized()
            else:
                u = (u - t*u.dot(t)).normalized()            # carry the frame along so the tube does not twist
            v = t.cross(u).normalized()
            rings.append([self.bm.verts.new(p + (u*math.cos(k/sides*math.tau) + v*math.sin(k/sides*math.tau))*rs[i]) for k in range(sides)])
        faces = []
        for i in range(n if closed else n - 1):
            A, B = rings[i], rings[(i + 1) % n]
            for k in range(sides): faces.append(self.bm.faces.new((A[k], A[(k + 1) % sides], B[(k + 1) % sides], B[k])))
        if caps and not closed:
            faces.append(self.bm.faces.new(list(reversed(rings[0])))); faces.append(self.bm.faces.new(rings[-1]))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        self._paint(faces, role); return self

    def ring(self, R, r, x, y, z, role, rot=None, seg=14, sides=6, sx=1, sy=1, a0=0, a1=math.tau):
        """A torus (or an arc of one) lying in the x-y plane, i.e. facing +z, before rot. sx/sy squash it."""
        full = abs(a1 - a0) >= math.tau - 1e-6
        m = xf((x, y, z), rot, axis=False)
        k = seg if full else seg + 1
        pts = [m @ Vector((math.cos(a0 + (a1 - a0)*i/seg)*R*sx, math.sin(a0 + (a1 - a0)*i/seg)*R*sy, 0)) for i in range(k)]
        return self.tube(pts, r, role, sides=sides, closed=full)

    def limb(self, a, b, r1, r2, role, sides=8):
        """A rounded stick from a to b."""
        a, b = Vector(a), Vector(b); d = (b - a); L = d.length; t = d/L
        pts = [a - t*r1*0.6, a, a.lerp(b, 0.5), b, b + t*r2*0.6]
        return self.tube(pts, [r1*0.55, r1, (r1 + r2)/2, r2, r2*0.55], role, sides=sides)

    def hull(self, sections, role, n=16, caps=True):
        """A smooth body lofted along z through rounded cross-sections.
        sections: (z, half width, bottom y, top y, roundness[, centre x]); roundness 2 is an ellipse, 4-6 a soft box."""
        rings = []
        for s in sections:
            z, w, y0, y1, p = s[:5]; cx = s[5] if len(s) > 5 else 0.0; ym, hh, ring = (y0 + y1)/2, (y1 - y0)/2, []
            for k in range(n):
                t = (k + 0.5)/n*math.tau; c, sn = math.cos(t), math.sin(t)
                ring.append(self.bm.verts.new((cx + w*math.copysign(abs(c)**(2.0/p), c), ym + hh*math.copysign(abs(sn)**(2.0/p), sn), z)))
            rings.append(ring)
        faces = []
        for i in range(len(rings) - 1):
            A, B = rings[i], rings[i + 1]
            for k in range(n): faces.append(self.bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k])))
        if caps: faces.append(self.bm.faces.new(list(reversed(rings[0])))); faces.append(self.bm.faces.new(rings[-1]))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        self._paint(faces, role); return self

    def strip(self, pts, role, half=0.15, cx=0.0):
        """A flat ribbon facing up along (y, z) points: the racing stripe on a hood."""
        vs = [(self.bm.verts.new((cx - half, y, z)), self.bm.verts.new((cx + half, y, z))) for (y, z) in pts]
        faces = [self.bm.faces.new((vs[i][0], vs[i][1], vs[i + 1][1], vs[i + 1][0])) for i in range(len(vs) - 1)]
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        for f in faces:
            if f.normal.y < 0: f.normal_flip()
        self._paint(faces, role); return self

    def lathe(self, prof, role, n=10, at=(0, 0, 0), rot=None, scale=(1, 1, 1), lobes=None, caps=True):
        """Spin a profile [(radius, y), ...] round the y axis. role: one role, or one per band. lobes(k) scales the radius at step k."""
        m = xf(at, rot, scale, axis=False); rings = []; made = []
        for (r, y) in prof:
            if r < 1e-6: rings.append([self.bm.verts.new(m @ Vector((0, y, 0)))])
            else: rings.append([self.bm.verts.new(m @ Vector((math.cos(k/n*math.tau)*r*(lobes(k) if lobes else 1), y, math.sin(k/n*math.tau)*r*(lobes(k) if lobes else 1)))) for k in range(n)])
        for i in range(len(rings) - 1):
            A, B = rings[i], rings[i + 1]; faces = []
            for k in range(n):
                k2 = (k + 1) % n
                if len(A) == 1 and len(B) == 1: break
                if len(A) == 1: f = (A[0], B[k], B[k2])
                elif len(B) == 1: f = (A[k], B[0], A[k2])
                else: f = (A[k], B[k], B[k2], A[k2])
                faces.append(self.bm.faces.new(f))
            self._paint(faces, role[i] if isinstance(role, (list, tuple)) else role); made += faces
        if caps:
            for ring, rv, rl in ((rings[0], False, 0), (rings[-1], True, -1)):
                if len(ring) > 1:
                    f = self.bm.faces.new(list(reversed(ring)) if rv else ring); self._paint([f], role[rl] if isinstance(role, (list, tuple)) else role); made.append(f)
        return self

    def prism(self, pts, z0, z1, role, at=(0, 0, 0), rot=None):
        """Push a flat outline [(x, y), ...] (anticlockwise seen from +z) from z0 to z1."""
        m = xf(at, rot, axis=False)
        A = [self.bm.verts.new(m @ Vector((x, y, z0))) for (x, y) in pts]; B = [self.bm.verts.new(m @ Vector((x, y, z1))) for (x, y) in pts]; n = len(pts)
        faces = [self.bm.faces.new(B), self.bm.faces.new(list(reversed(A)))]
        for k in range(n): faces.append(self.bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k])))
        self._paint(faces, role); return self

    def slab(self, a, b, z0, z1, thick, role):
        """A flat board from point a to point b of an outline in (x, y), running from z0 to z1: roofs."""
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy)
        return self.box(L, thick, abs(z1 - z0), (a[0] + b[0])/2, (a[1] + b[1])/2, (z0 + z1)/2, role, rot=(0, 0, math.atan2(dy, dx)), bevel=0)

    def rock(self, r, x, y, z, role, sx=1, sy=1, sz=1, seed=1, sub=2, rough=0.22):
        """A lumpy boulder with flat faces."""
        import random
        rn = random.Random(seed); n = self._old()
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r, matrix=xf((x, y, z), None, (sx, sy, sz), axis=False))
        for v in res['verts']:
            d = v.co - Vector((x, y, z)); v.co = Vector((x, y, z)) + d*(1 + (rn.random() - 0.5)*2*rough)
        self._paint([f for f in self.bm.faces if f not in n], role, smooth=False); return self

    def blob(self, balls, role, res=0.07, faces=500):
        """Metaballs melted together and turned into a smooth mesh: hair, fur, noodles. balls: (x, y, z, radius)."""
        mb = bpy.data.metaballs.new('mb'); mb.resolution = res; mb.threshold = 0.6
        for (x, y, z, r) in balls:
            e = mb.elements.new(); e.co = (x, y, z); e.radius = r/0.575; e.stiffness = 2.0
        ob = bpy.data.objects.new('mb', mb); bpy.context.scene.collection.objects.link(ob)
        dg = bpy.context.evaluated_depsgraph_get(); dg.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        bpy.data.objects.remove(ob); bpy.data.metaballs.remove(mb)
        tmp = bpy.data.objects.new('tmp', me); bpy.context.scene.collection.objects.link(tmp)
        nf = max(1, len(me.polygons))
        md = tmp.modifiers.new('d', 'DECIMATE'); md.ratio = min(1.0, faces/(nf*2.0) if all(len(p.vertices) == 4 for p in me.polygons) else faces/float(nf))
        dg = bpy.context.evaluated_depsgraph_get(); dg.update()
        me2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
        n = self._old(); self.bm.from_mesh(me2); self._new(n, role)
        bpy.data.objects.remove(tmp); bpy.data.meshes.remove(me); bpy.data.meshes.remove(me2)
        return self

    def star(self, R, r, depth, x, y, z, role, points=5, rot=None):
        """A flat star facing +z."""
        m = xf((x, y, z), rot, axis=False); n = self._old()
        ring = lambda zz: [self.bm.verts.new(m @ Vector((math.sin(i*math.pi/points)*(R if i % 2 == 0 else r), math.cos(i*math.pi/points)*(R if i % 2 == 0 else r), zz))) for i in range(points*2)]
        A, B = ring(-depth/2), ring(depth/2); k = points*2
        cA, cB = self.bm.verts.new(m @ Vector((0, 0, -depth/2))), self.bm.verts.new(m @ Vector((0, 0, depth/2)))
        fs = []
        for i in range(k):
            j = (i + 1) % k
            fs += [self.bm.faces.new((A[i], A[j], B[j], B[i])), self.bm.faces.new((cA, A[j], A[i])), self.bm.faces.new((cB, B[i], B[j]))]
        bmesh.ops.recalc_face_normals(self.bm, faces=fs)
        self._paint(fs, role, smooth=False); return self

    # ---- output
    def lo(self, ratio=0.42):
        """A lighter copy of this part (Decimate) for karts seen from far away."""
        me = bpy.data.meshes.new('lo'); self.bm.to_mesh(me)
        for r in self.roles: me.materials.append(None)
        tmp = bpy.data.objects.new('lo', me); bpy.context.scene.collection.objects.link(tmp)
        md = tmp.modifiers.new('d', 'DECIMATE'); md.ratio = ratio
        dg = bpy.context.evaluated_depsgraph_get(); dg.update()
        me2 = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
        p = Part(self.name + '_lo', self.pivot); p.roles = list(self.roles); p.bm.from_mesh(me2)
        bpy.data.objects.remove(tmp); bpy.data.meshes.remove(me); bpy.data.meshes.remove(me2)
        return p

    def triangles(self, angle=50):
        """-> (positions, normals, role index per vertex, indices), with normals smoothed across edges flatter than angle."""
        bm = self.bm.copy(); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
        lim = math.cos(math.radians(angle)); pos, nor, col, idx, seen = [], [], [], [], {}
        for f in bm.faces:
            for v in f.verts:
                n = Vector((0, 0, 0))
                for g in v.link_faces:
                    if f.smooth and g.smooth and g.normal.dot(f.normal) >= lim: n += g.normal*g.calc_area()
                n = n.normalized() if n.length > 1e-9 else f.normal
                key = (v.index, f.material_index, round(n.x, 2), round(n.y, 2), round(n.z, 2))
                if key not in seen:
                    seen[key] = len(col); pos += [v.co.x - self.pivot[0], v.co.y - self.pivot[1], v.co.z - self.pivot[2]]; nor += [n.x, n.y, n.z]; col.append(f.material_index)
                idx.append(seen[key])
        bm.free(); return pos, nor, col, idx

    def pack(self, palette):
        """Compact form for the game: int16 positions (1/4096), int8 normals, one palette byte per vertex, uint16 indices."""
        pos, nor, col, idx = self.triangles()
        assert len(col) < 65536, self.name
        big = max([abs(p) for p in pos] + [0.001]); q = 4096
        while big*q > 32760: q //= 2                                   # big props are stored more coarsely ('q' steps to the metre)
        col = [palette.index(self.roles[c]) for c in col]
        b64 = lambda fmt, a: base64.b64encode(struct.pack('<%d%s' % (len(a), fmt), *a)).decode()
        return {'q': q, 'p': b64('h', [round(p*q) for p in pos]), 'n': b64('b', [max(-127, min(127, round(n*127))) for n in nor]),
                'c': b64('B', col), 'i': b64('H', idx), 'pivot': [round(v, 4) for v in self.pivot], 'tris': len(idx)//3, 'verts': len(col)}

    def to_object(self, colors, matrix=None):
        """A Blender object for the contact-sheet render. colors: role -> hex."""
        me = bpy.data.meshes.new(self.name); self.bm.to_mesh(me)
        for r in self.roles:
            hx = colors.get(r, r); m = bpy.data.materials.get('kc' + hx)
            if not m:
                m = bpy.data.materials.new('kc' + hx); m.use_nodes = True
                c = [int(hx[i:i + 2], 16)/255 for i in (1, 3, 5)]; c = [((v + 0.055)/1.055)**2.4 if v > 0.04045 else v/12.92 for v in c]
                bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (c[0], c[1], c[2], 1); bs.inputs['Roughness'].default_value = 0.7
            me.materials.append(m)
        me.use_auto_smooth = True; me.auto_smooth_angle = math.radians(50)
        ob = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(ob)
        if matrix is not None: ob.matrix_world = matrix
        return ob
