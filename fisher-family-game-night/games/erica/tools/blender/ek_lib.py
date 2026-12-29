"""Small modelling kit for Erica: Hometown Hero, used by build_people.py and build_home.py inside Blender.
(The same kit as Corbin's Kart Clash racers, plus loft / shell / write_js.)

Everything is modelled in the GAME's axes: x to the racer's left/right, y up, z forward (the face looks along +z).
A model is one Part. Every face carries a "role": either a colour like '#f2c29b', or the name of a colour the
game fills in ('skin', 'shirt', 'c' ...), so people and furniture can still be recoloured.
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

    def blob(self, balls, role, res=0.07, faces=500, k=0.575):
        """Metaballs melted together and turned into a smooth mesh: hair, fur, noodles. balls: (x, y, z, radius)."""
        mb = bpy.data.metaballs.new('mb'); mb.resolution = res; mb.threshold = 0.6
        for (x, y, z, r) in balls:
            e = mb.elements.new(); e.co = (x, y, z); e.radius = r/k; e.stiffness = 2.0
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

    def loft(self, sections, role, n=14, caps=True):
        """A smooth body lofted along y through rounded cross-sections.
        sections: (y, half width x, half depth z[, roundness, centre x, centre z]); roundness 2 is an ellipse, 4-6 a soft box."""
        rings = []
        for s in sections:
            y, rx, rz = s[:3]; p = s[3] if len(s) > 3 else 2.0; cx = s[4] if len(s) > 4 else 0.0; cz = s[5] if len(s) > 5 else 0.0; ring = []
            for k in range(n):
                t = (k + 0.5)/n*math.tau; c, sn = math.cos(t), math.sin(t)
                ring.append(self.bm.verts.new((cx + rx*math.copysign(abs(c)**(2.0/p), c), y, cz + rz*math.copysign(abs(sn)**(2.0/p), sn))))
            rings.append(ring)
        faces = []
        for i in range(len(rings) - 1):
            A, B = rings[i], rings[i + 1]
            for k in range(n): faces.append(self.bm.faces.new((A[k], A[(k + 1) % n], B[(k + 1) % n], B[k])))
        if caps: faces.append(self.bm.faces.new(list(reversed(rings[0])))); faces.append(self.bm.faces.new(rings[-1]))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        self._paint(faces, role); return self

    def shell(self, line, R, role, sx=1, sy=1, sz=1, cy=0.0, cz=0.0, unit=1.0, seg=18, rings=10, below=False, limit=None, tight=False):
        """A cap of hair (or a hat) with a hairline: a ball whose lower edge follows `line`, a list of
        (degrees round from the nose, height in `unit`s above the centre). below=True keeps what is under the line (a beard).
        limit: drop everything further round than this many degrees.
        tight: points pulled to the line also move in onto the ball there, so the edge lies on the head instead of standing out as a brim."""
        def at(deg):
            for i in range(1, len(line)):
                if deg <= line[i][0]:
                    a, c = line[i - 1], line[i]; return a[1] + (c[1] - a[1])*(deg - a[0])/(c[0] - a[0])
            return line[-1][1]
        tb = bmesh.new(); bmesh.ops.create_uvsphere(tb, u_segments=seg, v_segments=rings, radius=R, matrix=xf((0, 0, 0), None, (sx, sy, sz)))
        dead = []
        for v in tb.verts:
            x, y, z = v.co.x, v.co.y + cy, v.co.z + cz; deg = abs(math.degrees(math.atan2(x, z))); m = at(deg)*unit
            if limit is not None and deg > limit: dead.append(v); continue
            y0 = v.co.y; moved = False
            if below:
                if y > m: v.co.y = m - cy; moved = True
            elif y < m: v.co.y = m - cy; moved = True
            if tight and moved:
                b = R*sy; q0 = 1 - (y0/b)**2; q1 = 1 - (v.co.y/b)**2
                if q0 > 1e-4 and q1 > 0: k = math.sqrt(q1/q0); v.co.x *= k; v.co.z = (v.co.z)*k
        if dead: bmesh.ops.delete(tb, geom=dead, context='VERTS')
        # faces squashed flat onto the line have no area: drop them
        bmesh.ops.dissolve_degenerate(tb, dist=1e-5, edges=tb.edges[:])
        bmesh.ops.transform(tb, matrix=Matrix.Translation((0, cy, cz)), verts=tb.verts[:])
        me = bpy.data.meshes.new('t'); tb.to_mesh(me); tb.free()
        n = self._old(); self.bm.from_mesh(me); bpy.data.meshes.remove(me); self._new(n, role); return self

    def cluster(self, balls, seg=8, rings=5, inner=()):
        """Round curls: one small ball each, (x, y, z, radius, role[, sx, sy, sz]). Faces that end up buried inside another ball
        (or inside one of the `inner` balls, which are not drawn) are thrown away, so only the bumpy outside is kept."""
        E = [(Vector(b[:3]), b[3], (b[5], b[6], b[7]) if len(b) > 5 else (1, 1, 1)) for b in balls] + [(Vector(b[:3]), b[3], (b[4], b[5], b[6]) if len(b) > 4 else (1, 1, 1)) for b in inner]
        def inside(pt, skip):
            for j, (c, r, sc) in enumerate(E):
                if j == skip: continue
                d = pt - c
                if (d.x/sc[0])**2 + (d.y/sc[1])**2 + (d.z/sc[2])**2 < (r*0.985)**2: return True
            return False
        for i, b in enumerate(balls):
            sc = (b[5], b[6], b[7]) if len(b) > 5 else (1, 1, 1)
            n = self._old(); bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=rings, radius=b[3], matrix=xf(b[:3], None, sc))
            new = [f for f in self.bm.faces if f not in n]
            dead = [f for f in new if all(inside(v.co, i) for v in f.verts)]
            self._paint([f for f in new if f not in dead], b[4])
            if dead: bmesh.ops.delete(self.bm, geom=dead, context='FACES')
        return self

    def two_tone(self, role, role2, scale=9.0):
        """Give some faces of one role a second role in soft patches (curls, fur)."""
        i, j = self.role(role), self.role(role2)
        for f in self.bm.faces:
            if f.material_index == i:
                c = f.calc_center_median()
                if math.sin(c.x*scale*1.7 + 1.3)*math.sin(c.y*scale + 0.4)*math.sin(c.z*scale*1.3 + 2.1) > 0.12: f.material_index = j
        return self

    def move(self, m):
        bmesh.ops.transform(self.bm, matrix=m, verts=self.bm.verts[:]); return self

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
                    if g.normal.dot(f.normal) >= lim: n += g.normal*g.calc_area()
                n = n.normalized() if n.length > 1e-9 else f.normal
                key = (v.index, f.material_index, round(n.x, 2), round(n.y, 2), round(n.z, 2))
                if key not in seen:
                    seen[key] = len(col); pos += [v.co.x - self.pivot[0], v.co.y - self.pivot[1], v.co.z - self.pivot[2]]; nor += [n.x, n.y, n.z]; col.append(f.material_index)
                idx.append(seen[key])
        bm.free(); return pos, nor, col, idx

    def pack(self, palette, angle=50):
        """Compact form for the game: int16 positions (1/4096), int8 normals, one palette byte per vertex, uint16 indices."""
        pos, nor, col, idx = self.triangles(angle)
        assert len(col) < 65536 and all(abs(p) < 7.9 for p in pos), self.name
        col = [palette.index(self.roles[c]) for c in col]
        b64 = lambda fmt, a: base64.b64encode(struct.pack('<%d%s' % (len(a), fmt), *a)).decode()
        return {'p': b64('h', [round(p*4096) for p in pos]), 'n': b64('b', [max(-127, min(127, round(n*127))) for n in nor]),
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


def write_js(path, key, parts, extra=None, angle=None):
    """Write parts as a little script the game loads with a <script> tag: E.MODELS[key] = {pal:[roles], parts:{name:{p,n,c,i,pivot}}}."""
    import json
    pal = []
    for p in parts:
        for r in p.roles:
            if r not in pal: pal.append(r)
    out = {'v': 1, 'pal': pal, 'parts': {}}
    if extra: out.update(extra)
    tris = {}
    for p in parts:
        d = p.pack(pal, (angle or {}).get(p.name, 50)); tris[p.name] = d.pop('tris'); d.pop('verts'); out['parts'][p.name] = d
    with open(path, 'w') as f:
        f.write('// made by tools/blender (do not edit by hand): smooth models for Erica: Hometown Hero\n')
        f.write('window.E = window.E || {}; E.MODELS = E.MODELS || {}; E.MODELS.%s = %s;\n' % (key, json.dumps(out, separators=(',', ':'))))
    return tris
