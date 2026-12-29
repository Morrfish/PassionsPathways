"""Small modelling kit for the Blender build scripts of Felix's Cosmic Kart Cup (Blender 4.0, run headless).

Everything is written in GAME coordinates: x to the right, y up, z forward, metres. A Prop collects Parts (simple
shapes that were bevelled, bent, tapered or roughened) and gives each one a colour. The colour is the material
name: '#rrggbb' is a lit colour, 'G#rrggbb' glows (drawn unlit by the game), and the kart scripts also use the slot
names PAINT, PAINT2, DARK and STRIPE that the game fills in with the player's paint. 'IMG' marks a flat picture
quad with UVs 0..1 (banners, billboards)."""
import bpy, bmesh, math, os
from mathutils import Matrix, Vector, Euler, noise

R = math.radians
ZUP = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))    # a Blender z-up shape -> game y-up
G2B = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))    # game -> Blender (the exporter turns it back)


class Part:
    def __init__(self, bm):
        self.bm = bm

    def tf(self, m):
        bmesh.ops.transform(self.bm, matrix=m, verts=self.bm.verts)
        return self

    def at(self, x=0, y=0, z=0):
        return self.tf(Matrix.Translation((x, y, z)))

    def rot(self, rx=0, ry=0, rz=0):
        """degrees, applied x then y then z about the world axes"""
        return self.tf(Euler((R(rx), R(ry), R(rz)), 'XYZ').to_matrix().to_4x4())

    def sc(self, x, y=None, z=None):
        y = x if y is None else y
        z = x if z is None else z
        return self.tf(Matrix.Diagonal((x, y, z, 1)))

    def bevel(self, w, segs=1):
        bmesh.ops.bevel(self.bm, geom=self.bm.edges[:], offset=w, offset_type='OFFSET', segments=segs, profile=0.5,
                        affect='EDGES', clamp_overlap=True)
        return self

    def rough(self, amp, freq=1.0, seed=0.0):
        """push the points in and out along their normals with smooth noise (rocks, leaves, snow)"""
        self.bm.normal_update()
        off = Vector((seed*7.13, seed*3.71, seed*5.19))
        for v in self.bm.verts:
            v.co += v.normal*amp*noise.noise(v.co*freq + off)
        return self

    def taper(self, top, axis=1, top2=None):
        """scale the cross-section linearly along an axis: 1 at the low end, `top` at the high end"""
        a = [v.co[axis] for v in self.bm.verts]
        lo, hi = min(a), max(a)
        o = [i for i in range(3) if i != axis]
        for v in self.bm.verts:
            t = (v.co[axis] - lo)/max(1e-6, hi - lo)
            v.co[o[0]] *= 1 + (top - 1)*t
            v.co[o[1]] *= 1 + ((top if top2 is None else top2) - 1)*t
        return self

    def shear(self, k, axis=1, along=2):
        """lean: move points along `along` by k times their height on `axis`"""
        for v in self.bm.verts:
            v.co[along] += k*v.co[axis]
        return self

    def bend(self, deg, axis=1, toward=2):
        """curl a shape that stands along `axis` so its top leans toward `toward` by deg degrees in all"""
        a = [v.co[axis] for v in self.bm.verts]
        lo, hi = min(a), max(a)
        L = max(1e-6, hi - lo)
        ang = R(deg)
        if abs(ang) < 1e-4:
            return self
        rad = L/ang
        for v in self.bm.verts:
            t = (v.co[axis] - lo)/L
            th = t*ang
            d = v.co[toward]
            v.co[axis] = lo + math.sin(th)*(rad - d)
            v.co[toward] = rad - math.cos(th)*(rad - d)
        return self

    def flip(self):
        bmesh.ops.reverse_faces(self.bm, faces=self.bm.faces[:])
        return self

    def planar_uv(self, rect, u_axis=0, v_axis=2, scale=None):
        """box the part into rect (u0, v0, u1, v1) of the texture, seen along the remaining axis"""
        uv = self.bm.loops.layers.uv.verify()
        us = [v.co[u_axis] for v in self.bm.verts]
        vs = [v.co[v_axis] for v in self.bm.verts]
        u0, u1, v0, v1 = min(us), max(us), min(vs), max(vs)
        du, dv = max(1e-6, u1 - u0), max(1e-6, v1 - v0)
        if scale:   # keep the pattern the same size on every part: scale = metres across the whole tile
            du = dv = scale
        for f in self.bm.faces:
            for l in f.loops:
                a = min(1.0, (l.vert.co[u_axis] - u0)/du)
                b = min(1.0, (l.vert.co[v_axis] - v0)/dv)
                l[uv].uv = (rect[0] + (rect[2] - rect[0])*a, rect[1] + (rect[3] - rect[1])*b)
        return self

    def point_uv(self, u, v):
        uv = self.bm.loops.layers.uv.verify()
        for f in self.bm.faces:
            for l in f.loops:
                l[uv].uv = (u, v)
        return self


def _new():
    return bmesh.new()


def box(sx, sy, sz, bevel=0, segs=1):
    bm = _new()
    bmesh.ops.create_cube(bm, size=1)
    p = Part(bm).sc(sx, sy, sz)
    if bevel:
        p.bevel(min(bevel, min(sx, sy, sz)*0.45), segs)
    return p


def cyl(r, h, n=10, r2=None, caps=True):
    """stands on y = 0; r2 is the radius at the top (0 makes a cone)"""
    bm = _new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=ZUP)
    return Part(bm).at(0, h/2, 0)


def cone(r, h, n=10):
    return cyl(r, h, n, 0.0)


def sph(r, n=10, m=7):
    bm = _new()
    bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=m, radius=r, matrix=ZUP)
    return Part(bm)


def ico(r, sub=2):
    bm = _new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return Part(bm)


def lathe(profile, n=12, y0cap=True):
    """spin a profile [(radius, y), ...] round the y axis; points with radius 0 close the ends"""
    bm = _new()
    rings = []
    for (r, y) in profile:
        if r <= 1e-6:
            rings.append([bm.verts.new((0, y, 0))])
        else:
            rings.append([bm.verts.new((math.sin(2*math.pi*i/n)*r, y, math.cos(2*math.pi*i/n)*r)) for i in range(n)])
    for a, b in zip(rings[:-1], rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return Part(bm)


def prism(outline, depth, bevel=0):
    """a flat outline [(x, y), ...] (counter-clockwise) pushed out along z, centred on z = 0"""
    bm = _new()
    vs = [bm.verts.new((x, y, -depth/2)) for (x, y) in outline]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, depth), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    p = Part(bm)
    if bevel:
        p.bevel(bevel)
    return p


def torus(R_, r, n=12, m=6, arc=360.0):
    bm = _new()
    full = arc >= 359.9
    cnt = n if full else n + 1
    rings = []
    for i in range(cnt):
        a = R(arc)*i/n
        rings.append([bm.verts.new((math.sin(a)*(R_ + math.cos(2*math.pi*k/m)*r), math.sin(2*math.pi*k/m)*r, math.cos(a)*(R_ + math.cos(2*math.pi*k/m)*r))) for k in range(m)])
    for i in range(n if full else n):
        a, b = rings[i], rings[(i + 1) % cnt]
        if not full and i + 1 >= cnt:
            break
        for k in range(m):
            bm.faces.new((a[k], a[(k + 1) % m], b[(k + 1) % m], b[k]))
    if not full:
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return Part(bm)


def tube(path, r, n=6, caps=True):
    """a round pipe along a list of points; r is one radius or one per point"""
    bm = _new()
    pts = [Vector(p) for p in path]
    rr = r if isinstance(r, (list, tuple)) else [r]*len(pts)
    rings = []
    up = Vector((0, 1, 0))
    prev_n = None
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        nrm = prev_n - d*prev_n.dot(d) if prev_n is not None else None
        if nrm is None or nrm.length < 1e-4:
            ref = up if abs(d.dot(up)) < 0.95 else Vector((1, 0, 0))
            nrm = ref - d*ref.dot(d)
        nrm.normalize()
        prev_n = nrm
        bi = d.cross(nrm)
        rings.append([bm.verts.new(p + (nrm*math.cos(2*math.pi*k/n) + bi*math.sin(2*math.pi*k/n))*rr[i]) for k in range(n)])
    for a, b in zip(rings[:-1], rings[1:]):
        for k in range(n):
            bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    if caps:
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return Part(bm)


def arc_pts(cx, cy, cz, r, a0, a1, n, plane='xy'):
    """points along an arc (degrees; 0 = +x or +z, 90 = up) for tube()"""
    out = []
    for i in range(n + 1):
        a = R(a0 + (a1 - a0)*i/n)
        if plane == 'xy':
            out.append((cx + math.cos(a)*r, cy + math.sin(a)*r, cz))
        elif plane == 'zy':
            out.append((cx, cy + math.sin(a)*r, cz + math.cos(a)*r))
        else:
            out.append((cx + math.cos(a)*r, cy, cz + math.sin(a)*r))
    return out


def quad(w, h):
    """a flat picture facing +z with UVs 0..1, centred"""
    bm = _new()
    uv = bm.loops.layers.uv.verify()
    vs = [bm.verts.new(c) for c in ((-w/2, -h/2, 0), (w/2, -h/2, 0), (w/2, h/2, 0), (-w/2, h/2, 0))]
    f = bm.faces.new(vs)
    for l, t in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        l[uv].uv = t
    return Part(bm)


_mats = {}


def _mat(name):
    m = _mats.get(name)
    if not m:
        m = bpy.data.materials.new(name)
        hx = name[-6:] if '#' in name else '808080'
        try:
            c = [int(hx[i:i + 2], 16)/255 for i in (0, 2, 4)]
        except ValueError:
            c = [0.5, 0.5, 0.5]
        m.diffuse_color = [pow(v, 2.2) for v in c] + [1]
        _mats[name] = m
    return m


class Prop:
    """one named object of the .glb"""
    all = []

    def __init__(self, name, uv=False):
        self.name, self.bm, self.mats, self.uv = name, bmesh.new(), [], uv
        if uv:
            self.bm.loops.layers.uv.verify()
        Prop.all.append(self)

    def add(self, part, color, smooth=None):
        """smooth: None = flat facets, or the angle (degrees) below which neighbouring faces blend"""
        bm = part.bm
        if self.uv:
            bm.loops.layers.uv.verify()
        bm.normal_update()
        for f in bm.faces:
            f.smooth = smooth is not None
        if smooth is not None:
            lim = R(smooth)
            for e in bm.edges:
                e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0) <= lim
        if color not in self.mats:
            self.mats.append(color)
        me = bpy.data.meshes.new('tmp')
        bm.to_mesh(me)
        bm.free()
        n0 = len(self.bm.faces)
        self.bm.from_mesh(me)
        bpy.data.meshes.remove(me)
        self.bm.faces.ensure_lookup_table()
        mi = self.mats.index(color)
        for i in range(n0, len(self.bm.faces)):
            self.bm.faces[i].material_index = mi
        return self

    def tris(self):
        return sum(len(f.verts) - 2 for f in self.bm.faces)

    def build(self):
        bmesh.ops.transform(self.bm, matrix=G2B, verts=self.bm.verts)
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for c in self.mats:
            me.materials.append(_mat(c))
        me.use_auto_smooth = True
        me.auto_smooth_angle = math.pi
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        wn = ob.modifiers.new('wn', 'WEIGHTED_NORMAL')   # big flat faces keep flat shading next to rounded edges
        wn.keep_sharp = True
        wn.mode = 'FACE_AREA'
        wn.weight = 80
        return ob


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    Prop.all = []
    _mats.clear()


def export(path):
    """Build every Prop, export through Blender's glTF exporter and then squeeze the file (see squeeze)."""
    import tempfile
    for p in Prop.all:
        p.build()
    tmp = os.path.join(tempfile.mkdtemp(), 'raw.glb')
    bpy.ops.export_scene.gltf(filepath=tmp, export_format='GLB', use_selection=False, export_apply=True, export_yup=True,
                              export_normals=True, export_texcoords=True, export_materials='EXPORT', export_animations=False,
                              export_skins=False, export_morph=False, export_cameras=False, export_lights=False, export_extras=False)
    raw = os.path.getsize(tmp)
    squeeze(tmp, path)
    os.remove(tmp)
    os.rmdir(os.path.dirname(tmp))
    print('GLB %s: %d bytes (Blender wrote %d)' % (os.path.basename(path), os.path.getsize(path), raw))


def squeeze(src, dst):
    """Rewrite a .glb so it is about a third of the size and still a valid glTF 2.0 file (KHR_mesh_quantization):
    one primitive per object, positions as 16-bit numbers (the node's scale restores metres), normals as bytes, UVs as
    16-bit, and the colour of every point as an index (_PAL) into the list of colour names in the file's
    extras.palette, instead of one material and one primitive per colour."""
    import json, struct
    import numpy as np
    d = open(src, 'rb').read()
    jl = struct.unpack('<I', d[12:16])[0]
    J = json.loads(d[20:20 + jl])
    B = d[20 + jl + 8:]
    CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

    def acc(i):
        a = J['accessors'][i]
        bv = J['bufferViews'][a['bufferView']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        n, dt = NC[a['type']], np.dtype(CT[a['componentType']])
        st = bv.get('byteStride') or n*dt.itemsize
        out = np.zeros((a['count'], n), dt)
        for k in range(n):
            out[:, k] = np.frombuffer(B, dt, a['count'], off + k*dt.itemsize) if st == n*dt.itemsize and n == 1 else \
                np.ndarray((a['count'],), dt, B, off + k*dt.itemsize, (st,))
        return out

    palette, nodes, meshes, accs, views, blob = [], [], [], [], [], bytearray()

    def view(data, stride=None, target=34962):
        while len(blob) % 4:
            blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data), 'target': target}
        if stride:
            v['byteStride'] = stride
        blob.extend(data)
        views.append(v)
        return len(views) - 1

    for node in J['nodes']:
        if 'mesh' not in node:
            continue
        m = J['meshes'][node['mesh']]
        P, N, U, C, I = [], [], [], [], []
        base, has_uv = 0, any('TEXCOORD_0' in pr['attributes'] for pr in m['primitives'])
        for pr in m['primitives']:
            name = J['materials'][pr['material']]['name'] if 'material' in pr else '#808080'
            if name not in palette:
                palette.append(name)
            p = acc(pr['attributes']['POSITION']).astype(np.float64)
            P.append(p)
            N.append(acc(pr['attributes']['NORMAL']))
            if has_uv:
                U.append(acc(pr['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in pr['attributes'] else np.zeros((len(p), 2), np.float32))
            C.append(np.full(len(p), palette.index(name), np.uint16))
            I.append(acc(pr['indices'])[:, 0].astype(np.int64) + base)
            base += len(p)
        P, N, C, I = np.concatenate(P), np.concatenate(N), np.concatenate(C), np.concatenate(I)
        n = len(P)
        assert n < 65536, node['name']
        sc = float(np.abs(P).max())/32767.0 or 1.0
        q = np.round(P/sc).astype(np.int16)
        pv = np.zeros((n, 4), np.int16)
        pv[:, :3] = q
        pv[:, 3] = C.view(np.int16)
        nv = np.zeros((n, 4), np.int8)
        nv[:, :3] = np.clip(np.round(N*127), -127, 127)
        v0 = view(pv.tobytes(), 8)
        v1 = view(nv.tobytes(), 4)
        a0 = len(accs)
        accs.append({'bufferView': v0, 'byteOffset': 0, 'componentType': 5122, 'count': n, 'type': 'VEC3', 'min': q.min(0).tolist(), 'max': q.max(0).tolist()})
        accs.append({'bufferView': v0, 'byteOffset': 6, 'componentType': 5123, 'count': n, 'type': 'SCALAR'})
        accs.append({'bufferView': v1, 'byteOffset': 0, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'})
        attrs = {'POSITION': a0, '_PAL': a0 + 1, 'NORMAL': a0 + 2}
        if has_uv:
            uq = np.round(np.clip(np.concatenate(U), 0, 1)*65535).astype(np.uint16)
            v2 = view(uq.tobytes(), 4)
            attrs['TEXCOORD_0'] = len(accs)
            accs.append({'bufferView': v2, 'byteOffset': 0, 'componentType': 5123, 'normalized': True, 'count': n, 'type': 'VEC2'})
        idx = I.astype(np.uint8 if n <= 255 else np.uint16)
        v3 = view(idx.tobytes(), None, 34963)
        accs.append({'bufferView': v3, 'componentType': 5121 if n <= 255 else 5123, 'count': len(idx), 'type': 'SCALAR'})
        meshes.append({'name': node['name'], 'primitives': [{'attributes': attrs, 'indices': len(accs) - 1}]})
        nodes.append({'name': node['name'], 'mesh': len(meshes) - 1, 'scale': [sc, sc, sc]})
    while len(blob) % 4:
        blob.append(0)
    out = {'asset': {'version': '2.0', 'generator': 'Felix kart tools (Blender ' + bpy.app.version_string + ')'},
           'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
           'extras': {'palette': palette}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
           'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    js = json.dumps(out, separators=(',', ':')).encode()
    js += b' '*((4 - len(js) % 4) % 4)
    with open(dst, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(blob), 0x004E4942)); f.write(bytes(blob))
