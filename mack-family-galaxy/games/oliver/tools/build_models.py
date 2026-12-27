# Oliver and the Story That Wouldn't Behave: every Blender-made model that is not a person.
#
#   blender -b --python tools/build_models.py                      # writes models/gear.glb, rides.glb, world.glb and pack.js
#   blender -b --python tools/build_models.py -- --preview /tmp/p  # also renders a look-at-me picture of every model
#   blender -b --python tools/build_models.py -- --only gear       # just one file (pack.js is rewritten from what is there)
#
# Blender 4.0. The models themselves are in build_catalog.py (next to this file); this file is the tool kit:
# shapes are built with bmesh in the game's own axes (Y up, +Z forward), coloured per face corner (flat colours
# as vertex colours, so a whole prop is one draw call), given box-mapped UVs where they use one of the game's
# tex/ pictures, and written out as small .glb files (normals as bytes, colours as bytes).
#
# Material names tell the game what to do (see js/models.js):
#   VC        flat colours from the vertex colours            VC2      the same, both sides drawn (cloth)
#   Tint      vertex colours times a colour the game picks    Tint2    the same, both sides
#   Glow      unlit (lamps, fire)                             GlowTint unlit, times a colour the game picks
#   Glass     see-through
#   tex-wood, tex-thatch, ...   the picture of that name from tex/, times the vertex colours
import bpy, bmesh, math, os, sys, json, struct, base64, random
from mathutils import Matrix, Vector, Euler
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); OUT = os.path.join(GAME, 'models')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(name):
    return argv[argv.index(name) + 1] if name in argv and argv.index(name) + 1 < len(argv) else None
PREVIEW = opt('--preview'); ONLY = opt('--only'); PICK = opt('--pick')   # --pick a,b,c: only preview these
PI = math.pi
B3 = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))        # the game's axes (y up) -> Blender's (z up)

def lin1(c):
    c /= 255.0
    return c/12.92 if c <= 0.04045 else ((c + 0.055)/1.055)**2.4
def rgb(h):
    if isinstance(h, (tuple, list)): return tuple(h)
    if isinstance(h, str): h = int(h.lstrip('#'), 16)
    return (lin1(h >> 16 & 255), lin1(h >> 8 & 255), lin1(h & 255))
def shade(h, k):
    r, g, b = [min(255, int((h >> s & 255)*k)) for s in (16, 8, 0)]
    return r << 16 | g << 8 | b
def mixc(a, b, t):
    return sum(int((a >> s & 255)*(1 - t) + (b >> s & 255)*t) << s for s in (16, 8, 0))
def TRS(at=(0, 0, 0), rot=(0, 0, 0), sc=1):
    if not isinstance(sc, (tuple, list)): sc = (sc, sc, sc)
    R = Euler(rot, 'ZYX').to_matrix().to_4x4()      # the same turn order as three.js 'XYZ'
    return Matrix.Translation(at) @ R @ Matrix.Diagonal((sc[0], sc[1], sc[2], 1))

TEXSIZE = {'tex-wood': 2.0, 'tex-thatch': 3.0, 'tex-castle': 4.0, 'tex-cobble': 3.0, 'tex-bark': 2.0, 'tex-leaves': 3.0, 'tex-cloud': 6.0, 'tex-paper': 3.0, 'tex-lava': 3.0, 'tex-ice': 3.0}

class Part:
    """One object of a model: a mesh with a few materials. Children turn about their own pivot."""
    def __init__(s, name, pivot=(0, 0, 0), parent=None):
        s.name = name; s.pivot = Vector(pivot); s.parent = parent; s.kids = []; s.bm = bmesh.new()
        s.cl = s.bm.loops.layers.float_color.new('Col'); s.uv = s.bm.loops.layers.uv.new('UV'); s.mats = []; s.stack = [Matrix.Identity(4)]
        s.texk = 1.0
        if parent: parent.kids.append(s); s.stack = [parent.stack[-1].copy()]
    def child(s, name, pivot): return Part(name, (s.stack[-1] @ Vector(pivot)), s)
    def push(s, at=(0, 0, 0), rot=(0, 0, 0), sc=1): s.stack.append(s.stack[-1] @ TRS(at, rot, sc)); return s
    def pop(s): s.stack.pop(); return s
    def mi(s, mat):
        if mat not in s.mats: s.mats.append(mat)
        return s.mats.index(mat)

    # every shape ends up here: points in its own space, faces as index lists
    def emit(s, pts, faces, M, col, mat='VC', sharp=50, grad='y', flip=False):
        M = s.stack[-1] @ M
        bm = s.bm; W = [M @ Vector(p) for p in pts]
        V = [bm.verts.new(B3 @ (w - s.pivot)) for w in W]
        F = []
        for f in faces:
            if len(set(f)) < 3: continue
            try: F.append(bm.faces.new([V[i] for i in f]))
            except ValueError: pass
        if not F: return []
        bmesh.ops.recalc_face_normals(bm, faces=F)
        if flip:
            for f in F: f.normal_flip()
        idx = {v: i for i, v in enumerate(V)}
        if isinstance(col, (tuple, list)) and len(col) == 2 and not isinstance(col[0], float):
            ax = 'xyz'.index(grad); lo = min(p[ax] for p in pts); hi = max(p[ax] for p in pts); c0 = rgb(col[0]); c1 = rgb(col[1]); d = (hi - lo) or 1
            cv = [tuple(c0[k] + (c1[k] - c0[k])*((p[ax] - lo)/d) for k in range(3)) for p in pts]
        else:
            c = rgb(col); cv = None
        m = s.mi(mat); tex = TEXSIZE.get(mat); ts = (tex or 1)*s.texk
        for f in F:
            f.material_index = m; f.smooth = True; f.normal_update()
            n = B3.inverted() @ f.normal; a = max(range(3), key=lambda k: abs(n[k]))
            for l in f.loops:
                i = idx[l.vert]; cc = cv[i] if cv else c; l[s.cl] = (cc[0], cc[1], cc[2], 1.0)
                if tex:
                    w = W[i]; l[s.uv].uv = ((w.z if a == 0 else w.x)/ts, (w.z if a == 1 else w.y)/ts)
        thr = math.radians(sharp)
        for e in {e for f in F for e in f.edges}:
            if len(e.link_faces) == 2: e.smooth = e.calc_face_angle(0.0) <= thr
        return F

    # ---- shapes (sizes in the model's units; rot is three.js style x, y, z turns)
    def box(s, size, col, at=(0, 0, 0), rot=(0, 0, 0), bevel=0, mat='VC', seg=1, sharp=50, taper=None, grad='y'):
        t = bmesh.new(); bmesh.ops.create_cube(t, size=1.0)
        for v in t.verts: v.co = Vector((v.co.x*size[0], v.co.y*size[1], v.co.z*size[2]))
        if taper:      # (kx, kz): the top is this much the size of the bottom
            for v in t.verts:
                if v.co.y > 0: v.co.x *= taper[0]; v.co.z *= taper[1]
        if bevel > 0: bmesh.ops.bevel(t, geom=t.edges[:], offset=min(bevel, min(size)*0.45), offset_type='OFFSET', segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
        t.verts.index_update(); P = [v.co.copy() for v in t.verts]; F = [[v.index for v in f.verts] for f in t.faces]; t.free()
        return s.emit(P, F, TRS(at, rot), col, mat, sharp, grad)
    def lathe(s, prof, col, seg=12, at=(0, 0, 0), rot=(0, 0, 0), sc=1, mat='VC', sharp=50, closed=False, arc=None, grad='y'):
        P = []; rings = []; n = seg if arc is None else seg + 1; A = 2*PI if arc is None else arc
        for r, y in prof:
            if abs(r) < 1e-6: rings.append([len(P)]); P.append((0, y, 0))
            else:
                rings.append(list(range(len(P), len(P) + n)))
                for i in range(n): a = A*i/seg - (0 if arc is None else arc/2); P.append((r*math.sin(a), y, r*math.cos(a)))
        F = []; m = len(rings)
        for i in range(m if closed else m - 1):
            a = rings[i]; b = rings[(i + 1) % m]
            if len(a) == 1 and len(b) == 1: continue
            for j in range(seg):
                j2 = (j + 1) % n
                if len(a) == 1: F.append([a[0], b[j], b[j2]])
                elif len(b) == 1: F.append([a[j], b[0], a[j2]])
                else: F.append([a[j], b[j], b[j2], a[j2]])
        return s.emit(P, F, TRS(at, rot, sc), col, mat, sharp, grad)
    def cyl(s, r, h, col, seg=12, r2=None, **k):         # along y, centred; r at the bottom, r2 at the top
        r2 = r if r2 is None else r2
        return s.lathe([(0, -h/2), (r, -h/2), (r2, h/2), (0, h/2)], col, seg, **k)
    def cone(s, r, h, col, seg=12, **k): return s.lathe([(0, -h/2), (r, -h/2), (0, h/2)], col, seg, **k)
    def sph(s, r, col, seg=12, rings=8, half=False, **k):
        m = rings//2 if half else rings
        prof = [(r*math.sin(PI*i/rings), r*math.cos(PI*i/rings)) for i in range(m, -1, -1)]
        if half: prof = [(0, 0)] + prof
        return s.lathe(prof, col, seg, **k)
    def torus(s, R, r, col, seg=16, sides=8, at=(0, 0, 0), rot=(0, 0, 0), sc=1, **k):   # like three.js: in the xy plane
        prof = [(R + r*math.cos(2*PI*i/sides), r*math.sin(2*PI*i/sides)) for i in range(sides)]
        M = TRS(at, rot, sc) @ TRS(rot=(PI/2, 0, 0))
        s.stack.append(s.stack[-1] @ M); F = s.lathe(prof, col, seg, closed=True, **k); s.stack.pop(); return F
    def ico(s, r, col, sub=1, jit=0.0, seed=1, at=(0, 0, 0), rot=(0, 0, 0), sc=1, mat='VC', sharp=0, flat_bottom=None):
        t = bmesh.new(); bmesh.ops.create_icosphere(t, subdivisions=sub, radius=r); rn = random.Random(seed)
        for v in t.verts:
            v.co *= 1 + rn.uniform(-jit, jit)
            if flat_bottom is not None and v.co.y < flat_bottom*r: v.co.y = flat_bottom*r
        t.verts.index_update(); P = [v.co.copy() for v in t.verts]; F = [[v.index for v in f.verts] for f in t.faces]; t.free()
        return s.emit(P, F, TRS(at, rot, sc), col, mat, sharp)
    def tube(s, path, rad, col, seg=8, at=(0, 0, 0), rot=(0, 0, 0), sc=1, mat='VC', sharp=60, caps=True, squash=1.0, up=(0, 1, 0)):
        pts = [Vector(p) for p in path]; n = len(pts)
        if not isinstance(rad, (list, tuple)): rad = [rad]*n
        P = []; F = []; ref = Vector(up); prev = None
        for i in range(n):
            t = (pts[min(n - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            if prev is None:
                if abs(t.dot(ref)) > 0.95: ref = Vector((1, 0, 0)) if abs(t.x) < 0.9 else Vector((0, 0, 1))
                u = (ref - t*ref.dot(t)).normalized()
            else:
                u = (prev - t*prev.dot(t)); u = u.normalized() if u.length > 1e-6 else prev
            prev = u; w = t.cross(u)
            for j in range(seg):
                a = 2*PI*j/seg; P.append(pts[i] + (u*math.cos(a) + w*math.sin(a)*squash)*rad[i])
        for i in range(n - 1):
            for j in range(seg):
                j2 = (j + 1) % seg; F.append([i*seg + j, (i + 1)*seg + j, (i + 1)*seg + j2, i*seg + j2])
        if caps: F.append(list(range(seg))); F.append(list(range((n - 1)*seg, n*seg)))
        return s.emit(P, F, TRS(at, rot, sc), col, mat, sharp)
    def prism(s, outline, depth, col, at=(0, 0, 0), rot=(0, 0, 0), sc=1, bevel=0, mat='VC', sharp=40, taper=1.0):
        # a flat outline in the xy plane, pushed out along z (centred). taper: the back is this much the size of the front
        t = bmesh.new(); n = len(outline)
        a = [t.verts.new((x, y, depth/2)) for x, y in outline]; b = [t.verts.new((x*taper, y*taper, -depth/2)) for x, y in outline]
        t.faces.new(a); t.faces.new(b[::-1])
        for i in range(n): t.faces.new([a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]])
        if bevel > 0: bmesh.ops.bevel(t, geom=t.edges[:], offset=bevel, offset_type='OFFSET', segments=1, profile=0.5, affect='EDGES', clamp_overlap=True)
        t.verts.index_update(); P = [v.co.copy() for v in t.verts]; F = [[v.index for v in f.verts] for f in t.faces]; t.free()
        return s.emit(P, F, TRS(at, rot, sc), col, mat, sharp)
    def sheet(s, grid, col, mat='VC2', sharp=180, at=(0, 0, 0), rot=(0, 0, 0), sc=1, grad='y', thick=0):
        # a bent sheet from rows of points (cloth, leaves, awnings). thick: give it a back as well
        R = len(grid); Cn = len(grid[0]); P = [p for row in grid for p in row]; F = []
        for i in range(R - 1):
            for j in range(Cn - 1): F.append([i*Cn + j, i*Cn + j + 1, (i + 1)*Cn + j + 1, (i + 1)*Cn + j])
        return s.emit(P, F, TRS(at, rot, sc), col, mat, sharp, grad)
    def organic(s, fn, voxel, smooth=4, target=600, sharp=180, mat='VC'):
        # soft shapes: build overlapping lumps, melt them into one skin, thin it out and colour it from the lumps
        tmp = Part('tmp', s.pivot); tmp.stack = [s.stack[-1].copy()]; fn(tmp)
        tmp.bm.faces.ensure_lookup_table(); bvh = BVHTree.FromBMesh(tmp.bm)
        me = bpy.data.meshes.new('tmp'); tmp.bm.to_mesh(me); ob = bpy.data.objects.new('tmp', me); bpy.context.scene.collection.objects.link(ob)
        m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
        sm = ob.modifiers.new('s', 'SMOOTH'); sm.iterations = smooth; sm.factor = 0.6
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); n = sum(len(p.vertices) - 2 for p in ev.data.polygons)
        d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1.0, target/max(1, n))
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); ev = ob.evaluated_get(dg); m2 = ev.to_mesh()
        co = [v.co.copy() for v in m2.vertices]; fs = [list(p.vertices) for p in m2.polygons]
        ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
        cl = tmp.cl; cols = []
        for c in co:
            hit = bvh.find_nearest(c); f = tmp.bm.faces[hit[2]] if hit and hit[2] is not None else None
            cols.append(tuple(f.loops[0][cl])[:3] if f else (1, 1, 1))
        bm = s.bm; V = [bm.verts.new(c) for c in co]; F = []
        for f in fs:
            try: F.append(bm.faces.new([V[i] for i in f]))
            except ValueError: pass
        idx = {v: i for i, v in enumerate(V)}; mi = s.mi(mat); thr = math.radians(sharp)
        for f in F:
            f.material_index = mi; f.smooth = True
            for l in f.loops: c = cols[idx[l.vert]]; l[s.cl] = (c[0], c[1], c[2], 1.0)
        for e in {e for f in F for e in f.edges}:
            if len(e.link_faces) == 2: e.smooth = e.calc_face_angle(0.0) <= thr
        tmp.bm.free(); return F

# ------------------------------------------------------------------------------------------------ the catalogue
FILES = {'gear': [], 'rides': [], 'world': []}
def model(group, name):
    def deco(fn): FILES[group].append((name, fn)); return fn
    return deco
exec(compile(open(os.path.join(HERE, 'build_catalog.py')).read(), os.path.join(HERE, 'build_catalog.py'), 'exec'))

# ------------------------------------------------------------------------------------------------ into Blender
MATS = {}
def material(name):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'; src = at.outputs['Color']
    if name.startswith('tex-'):
        p = os.path.join(GAME, 'tex', name + '.webp')
        if os.path.exists(p):
            im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(p); uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'UV'; nt.links.new(uv.outputs['UV'], im.inputs['Vector'])
            mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; nt.links.new(im.outputs['Color'], mx.inputs[1]); nt.links.new(at.outputs['Color'], mx.inputs[2]); src = mx.outputs['Color']
    nt.links.new(src, bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.9
    if name.startswith('Glow'): nt.links.new(src, bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1.0
    if name == 'Glass': bs.inputs['Alpha'].default_value = 0.35
    MATS[name] = m; return m
def to_object(part, parent=None):
    me = bpy.data.meshes.new(part.name); part.bm.to_mesh(me); part.bm.free(); me.use_auto_smooth = True; me.auto_smooth_angle = PI
    for mn in part.mats: me.materials.append(material(mn))
    ob = bpy.data.objects.new(part.name, me); bpy.context.scene.collection.objects.link(ob)
    ob.location = B3 @ (part.pivot - (part.parent.pivot if part.parent else Vector((0, 0, 0))))
    if parent: ob.parent = parent
    for k in part.kids: to_object(k, ob)
    return ob

# ------------------------------------------------------------------------------------------------ .glb out
def write_glb(path, roots):
    nodes = []; meshes = []; mats = []; acc = []; views = []; blob = bytearray(); stats = {}
    def view(data, target=None, stride=None):
        while len(blob) % 4: blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
        if target: v['target'] = target
        if stride: v['byteStride'] = stride
        blob.extend(data); views.append(v); return len(views) - 1
    def mat_index(name):
        if name not in mats: mats.append(name)
        return mats.index(name)
    def add(ob):
        me = ob.data; me.calc_loop_triangles(); me.calc_normals_split()
        col = me.color_attributes['Col'].data if 'Col' in me.color_attributes else None; uv = me.uv_layers['UV'].data if 'UV' in me.uv_layers else None
        groups = {}
        for t in me.loop_triangles:
            g = groups.setdefault(t.material_index, {'map': {}, 'P': [], 'N': [], 'C': [], 'U': [], 'I': []})
            for li in t.loops:
                l = me.loops[li]; n = l.normal; c = col[li].color if col else (1, 1, 1, 1); u = uv[li].uv if uv else (0, 0)
                nq = (int(round(n.x*127)), int(round(n.z*127)), int(round(-n.y*127))); cq = tuple(max(0, min(255, int(round(c[k]*255)))) for k in range(3))
                key = (l.vertex_index, nq, cq, round(u[0], 4), round(u[1], 4)); i = g['map'].get(key)
                if i is None:
                    i = g['map'][key] = len(g['P']); v = me.vertices[l.vertex_index].co
                    g['P'].append((v.x, v.z, -v.y)); g['N'].append(nq); g['C'].append(cq); g['U'].append((u[0], 1 - u[1]))
                g['I'].append(i)
        prims = []
        for mi_, g in sorted(groups.items()):
            name = me.materials[mi_].name if mi_ < len(me.materials) else 'VC'; n = len(g['P']); P = g['P']
            a = {'POSITION': len(acc)}
            acc.append({'bufferView': view(b''.join(struct.pack('<3f', *p) for p in P), 34962), 'componentType': 5126, 'count': n, 'type': 'VEC3',
                        'min': [min(p[k] for p in P) for k in range(3)], 'max': [max(p[k] for p in P) for k in range(3)]})
            a['NORMAL'] = len(acc); acc.append({'bufferView': view(b''.join(struct.pack('<3bx', *q) for q in g['N']), 34962, 4), 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'})
            a['COLOR_0'] = len(acc); acc.append({'bufferView': view(b''.join(struct.pack('<4B', q[0], q[1], q[2], 255) for q in g['C']), 34962), 'componentType': 5121, 'normalized': True, 'count': n, 'type': 'VEC4'})
            if name.startswith('tex-'):
                a['TEXCOORD_0'] = len(acc); acc.append({'bufferView': view(b''.join(struct.pack('<2f', *q) for q in g['U']), 34962), 'componentType': 5126, 'count': n, 'type': 'VEC2'})
            big = n > 65535; I = g['I']
            acc.append({'bufferView': view(struct.pack('<%d%s' % (len(I), 'I' if big else 'H'), *I), 34963), 'componentType': 5125 if big else 5123, 'count': len(I), 'type': 'SCALAR'})
            prims.append({'attributes': a, 'indices': len(acc) - 1, 'material': mat_index(name)}); stats[ob.name.split('_')[0]] = stats.get(ob.name.split('_')[0], 0)
        tris = sum(len(g['I']) for g in groups.values())//3
        node = {'name': ob.name, 'translation': [ob.location.x, ob.location.z, -ob.location.y]}
        if prims: meshes.append({'name': ob.name, 'primitives': prims}); node['mesh'] = len(meshes) - 1
        i = len(nodes); nodes.append(node); kids = []
        for k in ob.children:
            ki, kt = add(k); kids.append(ki); tris += kt
        if kids: node['children'] = kids
        return i, tris
    top = []; count = {}
    for ob in roots:
        i, t = add(ob); top.append(i); count[ob.name] = t
    js = {'asset': {'version': '2.0', 'generator': 'oliver tools/build_models.py (Blender %s)' % bpy.app.version_string}, 'scene': 0, 'scenes': [{'name': 'Scene', 'nodes': top}], 'nodes': nodes, 'meshes': meshes,
          'materials': [{'name': m, 'doubleSided': m.endswith('2') or m == 'Glass', 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': 1}} for m in mats],
          'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': 0}], 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization']}
    while len(blob) % 4: blob.append(0)
    js['buffers'][0]['byteLength'] = len(blob); jb = json.dumps(js, separators=(',', ':')).encode()
    while len(jb) % 4: jb += b' '
    open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(jb) + len(blob)) + struct.pack('<I4s', len(jb), b'JSON') + jb + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob))
    return count

# ------------------------------------------------------------------------------------------------ pictures
def setup_render(w, h):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.68, 0.74, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0; sc.world = wd
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.6; sun.angle = 0.3; so = bpy.data.objects.new('sun', sun); so.rotation_euler = (math.radians(50), 0, math.radians(-35)); sc.collection.objects.link(so)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    return co
def family(ob):
    out = [ob]
    for k in ob.children: out += family(k)
    return out
def shot(co, path, yaw, pitch, obs):
    pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box if len(o.data.vertices)]
    lo = Vector([min(p[k] for p in pts) for k in range(3)]); hi = Vector([max(p[k] for p in pts) for k in range(3)]); c = (lo + hi)/2
    co.data.ortho_scale = max((hi - lo).length*0.92, 0.05); co.data.clip_start = 0.01; co.data.clip_end = 1000
    d = Vector((math.sin(math.radians(yaw))*math.cos(math.radians(pitch)), -math.cos(math.radians(yaw))*math.cos(math.radians(pitch)), math.sin(math.radians(pitch))))
    co.location = c + d*((hi - lo).length*2 + 1); co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)

# ------------------------------------------------------------------------------------------------ main
bpy.ops.wm.read_factory_settings(use_empty=True)
os.makedirs(OUT, exist_ok=True)
cam = None
if PREVIEW: os.makedirs(PREVIEW, exist_ok=True); cam = setup_render(300, 300)
total = {}
for group, items in FILES.items():
    if ONLY and group != ONLY: continue
    roots = []
    for name, fn in items:
        p = Part(name); fn(p); roots.append(to_object(p))
    bpy.context.view_layer.update()
    count = write_glb(os.path.join(OUT, group + '.glb'), roots)
    print('WROTE', group, os.path.getsize(os.path.join(OUT, group + '.glb')), 'bytes', sum(count.values()), 'tris'); print('  ', ' '.join('%s:%d' % kv for kv in count.items()))
    total[group] = count
    if PREVIEW:
        allobs = [o for r in roots for o in family(r)]
        for r in roots:
            if PICK and r.name not in PICK.split(','): continue
            mine = family(r)
            for o in allobs: o.hide_render = o not in mine
            shot(cam, os.path.join(PREVIEW, group + '_' + r.name + '.png'), 35, 22, mine)
            if group != 'world': shot(cam, os.path.join(PREVIEW, group + '_' + r.name + '_b.png'), 145, 22, mine)
    for o in [o for r in roots for o in family(r)]: o.hide_render = True
# pack.js: the same files as base64, for the game opened straight from the disk (file://), where fetch is blocked
parts = []
for group in FILES:
    f = os.path.join(OUT, group + '.glb')
    if os.path.exists(f): parts.append('"models/%s.glb":"%s"' % (group, base64.b64encode(open(f, 'rb').read()).decode()))
open(os.path.join(OUT, 'pack.js'), 'w').write('// made by tools/build_models.py: the .glb files as base64, for file://\n(function(p){var w=window;w.MackModelsPack=w.MackModelsPack||{};for(var k in p)w.MackModelsPack[k]=p[k];})({\n' + ',\n'.join(parts) + '\n});\n')
print('DONE')
