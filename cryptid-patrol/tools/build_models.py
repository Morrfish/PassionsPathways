# Cryptid Patrol model builder.
# Run with:  blender -b -P cryptid-patrol/tools/build_models.py -- <out_dir> [--renders]
# Builds every 3D model (hunters, cryptids, bosses, props) out of simple shapes,
# then writes them to js/models.js (positions, normals, colors) for the game.
# With --renders it also renders portraits to img/guide/ for the Field Guide and the icon.
import bpy, bmesh, math, sys, os, json, base64, struct
from mathutils import Vector, Euler, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(os.path.dirname(__file__), '..')
RENDERS = '--renders' in argv

def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)

CUR = []          # objects of the model being built
DETAIL = 1.0      # segment multiplier: low for crowd units, high for bosses
def S(seg): return max(5, int(round(seg * DETAIL)))

def finish(o, color, smooth=True):
    o['col'] = color
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    CUR.append(o)
    return o

def apply(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

def sph(color, loc, scale, seg=12, rot=(0, 0, 0)):
    if isinstance(scale, (int, float)): scale = (scale, scale, scale)
    seg = S(seg)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(4, seg // 2 + 1), radius=1, location=loc)
    o = bpy.context.active_object; o.scale = scale; o.rotation_euler = Euler(rot); apply(o)
    return finish(o, color)

def box(color, loc, scale, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.scale = scale; o.rotation_euler = Euler(rot); apply(o)
    if bevel:
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.bevel(bm, geom=bm.verts[:] + bm.edges[:], offset=bevel, segments=2, affect='EDGES')
        bm.to_mesh(o.data); bm.free()
    return finish(o, color, smooth=False)

def cyl(color, loc, r, depth, seg=12, rot=(0, 0, 0), r2=None, smooth=True):
    seg = S(seg)
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=depth, location=loc)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r2, depth=depth, location=loc)
    o = bpy.context.active_object; o.rotation_euler = Euler(rot); apply(o)
    o = finish(o, color, smooth)
    if smooth:  # keep caps flat
        for p in o.data.polygons:
            if len(p.vertices) > 4: p.use_smooth = False
    return o

def cone(color, loc, r, depth, seg=10, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=0, depth=depth, location=loc)
    o = bpy.context.active_object; o.rotation_euler = Euler(rot); apply(o)
    return finish(o, color, smooth=False)

def limb(color, a, b, r, r2=None, seg=10, joints=True):
    """A tapered tube from point a to point b with round joints."""
    a, b = Vector(a), Vector(b); d = b - a
    seg = S(seg)
    r2 = r if r2 is None else r2
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r2, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); apply(o)
    finish(o, color)
    if joints:
        sph(color, tuple(a), r, seg=max(8, seg))
        sph(color, tuple(b), r2, seg=max(8, seg))
    return o

def mirror(fn):
    """Call fn(s) for s=-1 and s=+1 (left and right)."""
    for s in (-1, 1): fn(s)

# ------------------------------------------------------------------ export
MODELS = {}

def export(name, objs=None, pivot=(0, 0, 0)):
    objs = objs if objs is not None else list(CUR)
    pv = Vector(pivot)
    V, N, C, I = [], [], [], []
    for o in objs:
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.normal_update()
        col = o['col']; rgb = ((col >> 16) & 255, (col >> 8) & 255, col & 255)
        cache = {}
        for f in bm.faces:
            for v in f.verts:
                key = (v.index, None) if f.smooth else (v.index, f.index)
                if key not in cache:
                    p = v.co - pv
                    n = (v.normal if f.smooth else f.normal).normalized()
                    cache[key] = len(V)
                    V.append((p.x, p.z, -p.y)); N.append((n.x, n.z, -n.y)); C.append(rgb)
                I.append(cache[key])
        bm.free()
    q = max(max(abs(c) for c in v) for v in V) / 32000.0
    pb = struct.pack('<%dh' % (len(V) * 3), *[int(round(c / q)) for v in V for c in v])
    nb = struct.pack('<%db' % (len(N) * 3), *[max(-127, min(127, int(round(c * 127)))) for n in N for c in n])
    cb = bytes([c for rgb in C for c in rgb])
    big = len(V) > 65535
    ib = struct.pack('<%d%s' % (len(I), 'I' if big else 'H'), *I)
    e = lambda b: base64.b64encode(b).decode()
    MODELS[name] = {'q': round(q, 9), 'p': e(pb), 'n': e(nb), 'c': e(cb), 'i': e(ib), 'b': 1 if big else 0,
                    'o': [round(pv.x, 4), round(pv.z, 4), round(-pv.y, 4)]}
    print('model %-18s %6d verts %6d tris' % (name, len(V), len(I) // 3))

def new():
    CUR.clear(); clear()

# ------------------------------------------------------------------ palette
SKIN = 0xf2c28e; VEST = 0xff7b1c; KHAKI = 0x5d6b3a; BOOT = 0x3a2a1e; HATC = 0x8a5a2b; BLACK = 0x1a1a1e
WHITE = 0xfafafa; GUN = 0x2c2c30

def eyes(color, y, z, x, r, pupil=None, pr=None, fwd=0.6):
    """two eyes on the front (-Y) of a head"""
    def one(s):
        sph(color, (s * x, y, z), r, seg=10)
        if pupil is not None:
            sph(pupil, (s * x, y - r * fwd, z), pr or r * 0.55, seg=8)
    mirror(one)

# ================================================================== HUNTER
def hunter():
    new()
    mirror(lambda s: limb(KHAKI, (s * 0.09, 0, 0.08), (s * 0.09, 0.0, 0.32), 0.075, seg=8, joints=False))
    mirror(lambda s: box(BOOT, (s * 0.09, -0.03, 0.05), (0.13, 0.2, 0.1), bevel=0.02))
    sph(VEST, (0, 0, 0.48), (0.21, 0.17, 0.22), seg=12)
    box(0xffd23f, (0, -0.165, 0.5), (0.3, 0.02, 0.04))          # reflective stripe
    box(0x3a2a1a, (0, 0, 0.33), (0.36, 0.3, 0.05), bevel=0.01)  # belt
    mirror(lambda s: limb(0x4a6a3a, (s * 0.2, 0, 0.6), (s * 0.13, -0.22, 0.47), 0.06, seg=8))
    mirror(lambda s: sph(SKIN, (s * 0.12, -0.25, 0.47), 0.055, seg=8))
    sph(SKIN, (0, 0, 0.86), 0.2, seg=14)
    eyes(WHITE, -0.165, 0.88, 0.07, 0.045, BLACK, 0.026)
    sph(0xe0a070, (0, -0.2, 0.83), 0.03, seg=6)                 # nose
    cyl(HATC, (0, 0, 0.99), 0.3, 0.03, seg=16)                  # ranger hat brim
    cyl(HATC, (0, 0, 1.07), 0.16, 0.15, seg=12, r2=0.13)
    box(0x5a3a1a, (0, 0, 1.0), (0.33, 0.33, 0.03))              # band
    box(GUN, (0.02, -0.4, 0.5), (0.06, 0.42, 0.08), bevel=0.01) # rifle
    box(0x6a4020, (0.02, -0.15, 0.47), (0.07, 0.16, 0.12), bevel=0.01)
    cyl(0xfff2a0, (0.02, -0.62, 0.53), 0.03, 0.03, seg=8, rot=(math.pi / 2, 0, 0))  # flashlight lens
    export('hunter')

# ================================================================== CRYPTIDS (crowd units)
def chupacabra():
    new()
    C1, C2, SP = 0x7a8a5a, 0x9aa878, 0x5a2a4a
    sph(C1, (0, 0.05, 0.5), (0.26, 0.4, 0.24), seg=12, rot=(0.25, 0, 0))
    sph(C2, (0, -0.05, 0.42), (0.2, 0.3, 0.16))
    sph(C1, (0, -0.4, 0.68), (0.2, 0.24, 0.18), seg=12)
    sph(C2, (0, -0.6, 0.62), (0.12, 0.14, 0.09), seg=10)
    box(0xffffff, (0, -0.66, 0.56), (0.16, 0.04, 0.03))         # fangs line
    mirror(lambda s: cone(0xffffff, (s * 0.06, -0.66, 0.54), 0.025, 0.07, seg=5, rot=(math.pi, 0, 0)))
    eyes(0xff2a2a, -0.55, 0.76, 0.09, 0.05, 0x400000, 0.025)
    mirror(lambda s: cone(C1, (s * 0.13, -0.32, 0.86), 0.06, 0.18, seg=6, rot=(0.3, s * 0.4, 0)))
    for i, y in enumerate((-0.2, 0.0, 0.2, 0.38)):
        cone(SP, (0, y, 0.78 - i * 0.04), 0.07, 0.3 - i * 0.04, seg=6, rot=(0.25, 0, 0))
    mirror(lambda s: limb(C1, (s * 0.14, -0.22, 0.42), (s * 0.16, -0.3, 0.04), 0.05, 0.035, seg=7))
    mirror(lambda s: limb(C1, (s * 0.14, 0.25, 0.42), (s * 0.16, 0.25, 0.04), 0.06, 0.035, seg=7))
    limb(C1, (0, 0.42, 0.5), (0, 0.65, 0.3), 0.04, 0.015, seg=6)
    export('chupa')

def jackalope():
    new()
    F, F2 = 0xb58a5c, 0xe8d2b0
    sph(F, (0, 0.05, 0.28), (0.2, 0.26, 0.2), seg=12)
    sph(F2, (0, -0.08, 0.24), (0.14, 0.16, 0.14))
    sph(F, (0, -0.2, 0.48), 0.15, seg=12)
    sph(F2, (0, -0.32, 0.44), (0.08, 0.06, 0.06), seg=8)
    sph(0xff8a9a, (0, -0.36, 0.47), 0.02, seg=6)
    eyes(WHITE, -0.29, 0.53, 0.07, 0.04, BLACK, 0.025)
    mirror(lambda s: box(F, (s * 0.06, -0.16, 0.72), (0.06, 0.04, 0.26), rot=(0.2, s * 0.25, 0), bevel=0.02))
    def antler(s):
        limb(0xe8dcc0, (s * 0.08, -0.15, 0.6), (s * 0.22, -0.12, 0.86), 0.022, 0.015, seg=6)
        limb(0xe8dcc0, (s * 0.15, -0.14, 0.73), (s * 0.12, -0.2, 0.88), 0.015, 0.01, seg=5)
        limb(0xe8dcc0, (s * 0.2, -0.12, 0.82), (s * 0.3, -0.1, 0.92), 0.014, 0.01, seg=5)
    mirror(antler)
    sph(WHITE, (0, 0.3, 0.3), 0.08, seg=8)
    mirror(lambda s: sph(F, (s * 0.12, 0.12, 0.1), (0.08, 0.16, 0.08), seg=8))
    mirror(lambda s: sph(F, (s * 0.08, -0.16, 0.08), (0.05, 0.07, 0.07), seg=8))
    export('jack')

def skunk_ape():
    new()
    F, F2, ST = 0x4a3a26, 0x7a6448, 0xd8d0c0
    sph(F, (0, 0.05, 1.05), (0.55, 0.45, 0.6), seg=14)
    sph(F2, (0, -0.25, 1.0), (0.38, 0.25, 0.42))
    box(ST, (0, 0.42, 1.1), (0.16, 0.08, 0.8), bevel=0.04)    # skunk stripe down the back
    sph(F, (0, -0.15, 1.75), (0.3, 0.3, 0.28), seg=12)
    sph(F2, (0, -0.38, 1.7), (0.2, 0.12, 0.16), seg=10)
    box(F, (0, -0.38, 1.88), (0.42, 0.12, 0.08), bevel=0.03)
    eyes(0xffd23f, -0.43, 1.78, 0.1, 0.045, BLACK, 0.022)
    box(WHITE, (0, -0.48, 1.62), (0.16, 0.03, 0.04))
    mirror(lambda s: limb(F, (s * 0.55, 0, 1.35), (s * 0.7, -0.15, 0.55), 0.16, 0.13, seg=10))
    mirror(lambda s: sph(F2, (s * 0.72, -0.18, 0.45), 0.15, seg=10))
    mirror(lambda s: limb(F, (s * 0.25, 0.05, 0.6), (s * 0.28, 0, 0.12), 0.18, 0.15, seg=10))
    mirror(lambda s: box(F2, (s * 0.28, -0.08, 0.06), (0.24, 0.34, 0.12), bevel=0.04))
    export('ape')

def mothling():
    new()
    B, W1, W2 = 0x3a3040, 0x8a6a4a, 0xc8a070
    sph(B, (0, 0.05, 0.0), (0.14, 0.3, 0.14), seg=10)
    sph(0x5a4a5a, (0, -0.22, 0.04), 0.13, seg=10)
    eyes(0xff3030, -0.31, 0.07, 0.07, 0.065, 0x600000, 0.03)
    mirror(lambda s: limb(0x5a4a5a, (s * 0.05, -0.3, 0.14), (s * 0.15, -0.4, 0.32), 0.012, 0.008, seg=5, joints=False))
    def wing(s):
        sph(W1, (s * 0.42, 0.0, 0.05), (0.38, 0.24, 0.025), seg=12, rot=(0, 0, s * 0.2))
        sph(W2, (s * 0.32, 0.22, 0.02), (0.24, 0.16, 0.022), seg=10, rot=(0, 0, -s * 0.3))
        sph(0xff6a3a, (s * 0.48, 0.0, 0.08), 0.07, seg=8)  # eye spot on the wing
    mirror(wing)
    export('moth')

def nightcrawler():
    new()
    W, W2 = 0xeef2f4, 0xcfd8de
    sph(W, (0, 0, 1.55), (0.3, 0.26, 0.4), seg=14)
    eyes(0x2a3a5a, -0.22, 1.66, 0.09, 0.04)
    mirror(lambda s: limb(W2, (s * 0.12, 0, 1.25), (s * 0.18, -0.08, 0.7), 0.06, 0.05, seg=8))
    mirror(lambda s: limb(W2, (s * 0.18, -0.08, 0.7), (s * 0.16, 0, 0.05), 0.05, 0.04, seg=8))
    mirror(lambda s: sph(W2, (s * 0.16, -0.04, 0.03), (0.07, 0.1, 0.04), seg=8))
    export('crawl')

def frogman():
    new()
    G, G2 = 0x3f8a4a, 0xa8d878
    sph(G, (0, 0.05, 0.75), (0.34, 0.3, 0.42), seg=12)
    sph(G2, (0, -0.15, 0.7), (0.24, 0.18, 0.3))
    sph(G, (0, -0.05, 1.25), (0.3, 0.26, 0.2), seg=12)
    sph(G2, (0, -0.2, 1.18), (0.24, 0.12, 0.1), seg=10)
    def eye(s):
        sph(G, (s * 0.16, -0.12, 1.42), 0.1, seg=10)
        sph(0xffe23a, (s * 0.16, -0.2, 1.44), 0.07, seg=8)
        sph(BLACK, (s * 0.16, -0.26, 1.44), 0.03, seg=6)
    mirror(eye)
    box(0x2a5a2a, (0, -0.29, 1.15), (0.3, 0.02, 0.03))
    mirror(lambda s: limb(G, (s * 0.3, -0.05, 1.0), (s * 0.4, -0.25, 0.7), 0.07, 0.06, seg=8))
    mirror(lambda s: limb(G, (s * 0.22, 0, 0.45), (s * 0.36, -0.1, 0.25), 0.11, 0.08, seg=8))
    mirror(lambda s: limb(G, (s * 0.36, -0.1, 0.25), (s * 0.3, -0.05, 0.03), 0.08, 0.06, seg=8))
    mirror(lambda s: box(G2, (s * 0.3, -0.15, 0.03), (0.18, 0.26, 0.05), bevel=0.02))
    export('frog')

# ================================================================== BOSSES (body + moving parts)
def boss_ape(name, F, F2, eye, crown=False, horns=False, armor=False):
    new()
    sph(F, (0, 0.1, 2.3), (1.15, 0.9, 1.25), seg=20)
    sph(F2, (0, -0.45, 2.2), (0.75, 0.45, 0.85), seg=16)
    sph(F, (0, -0.2, 3.65), (0.62, 0.58, 0.6), seg=18)
    sph(F, (0, 0.0, 4.15), (0.4, 0.4, 0.35), seg=12)               # pointed sagittal crest
    sph(F2, (0, -0.68, 3.55), (0.44, 0.24, 0.36), seg=14)
    box(F, (0, -0.72, 3.9), (0.95, 0.25, 0.2), bevel=0.08)         # brow
    eyes(eye, -0.8, 3.74, 0.2, 0.1, BLACK, 0.05)
    sph(0x3a2418, (0, -0.9, 3.5), (0.12, 0.08, 0.08), seg=8)
    box(0x501a1a, (0, -0.86, 3.3), (0.4, 0.06, 0.1), bevel=0.02)   # mouth
    mirror(lambda s: cone(WHITE, (s * 0.12, -0.88, 3.3), 0.05, 0.14, seg=6, rot=(math.pi, 0, 0)))
    mirror(lambda s: limb(F, (s * 0.5, 0.1, 1.3), (s * 0.6, 0.0, 0.25), 0.42, 0.34, seg=14))
    mirror(lambda s: box(F2, (s * 0.62, -0.25, 0.13), (0.62, 0.95, 0.26), bevel=0.1))
    if crown:
        cyl(0xffc83a, (0, -0.2, 4.25), 0.5, 0.25, seg=16)
        for i in range(6):
            a = i / 6 * math.pi * 2
            cone(0xffc83a, (math.cos(a) * 0.45, -0.2 + math.sin(a) * 0.45, 4.55), 0.12, 0.4, seg=6)
        sph(0xff3050, (0, -0.68, 4.3), 0.1, seg=8)
    if horns:
        mirror(lambda s: limb(0xeae0c8, (s * 0.45, -0.2, 4.0), (s * 0.85, -0.3, 4.6), 0.14, 0.04, seg=8))
    if armor:
        box(0x6a6a78, (0, -0.55, 2.6), (1.3, 0.35, 0.9), bevel=0.12)
        box(0xffc83a, (0, -0.74, 2.6), (0.4, 0.04, 0.4), bevel=0.04)
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        sh = (s * 1.05, 0.0, 3.0)
        limb(F, sh, (s * 1.45, -0.2, 1.8), 0.4, 0.33, seg=14)
        limb(F, (s * 1.45, -0.2, 1.8), (s * 1.5, -0.45, 0.85), 0.33, 0.3, seg=14)
        sph(F2, (s * 1.5, -0.5, 0.65), 0.42, seg=14)
        if armor: box(0x6a6a78, (s * 1.2, 0, 3.05), (0.8, 0.8, 0.5), bevel=0.12)
        export(name + '_arm' + side, pivot=sh)

def boss_mothman(name='mothman'):
    new()
    B, B2 = 0x262230, 0x3e3648
    sph(B, (0, 0.1, 2.4), (0.75, 0.6, 1.35), seg=18)
    sph(B2, (0, -0.3, 2.3), (0.5, 0.35, 0.9), seg=14)
    sph(B, (0, 0, 3.75), (0.62, 0.55, 0.55), seg=16)
    def eye(s):
        sph(0xff2020, (s * 0.3, -0.42, 3.82), (0.28, 0.2, 0.2), seg=14)
        sph(0xffb0a0, (s * 0.25, -0.58, 3.9), 0.06, seg=8)
    mirror(eye)
    mirror(lambda s: limb(B2, (s * 0.2, -0.45, 4.1), (s * 0.55, -0.7, 4.8), 0.04, 0.02, seg=6))
    mirror(lambda s: limb(B, (s * 0.35, 0.0, 1.2), (s * 0.4, -0.1, 0.1), 0.18, 0.12, seg=10))
    mirror(lambda s: box(B2, (s * 0.4, -0.25, 0.06), (0.3, 0.6, 0.12), bevel=0.04))
    mirror(lambda s: limb(B2, (s * 0.65, -0.1, 3.0), (s * 0.7, -0.7, 2.2), 0.13, 0.08, seg=10))
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        p = (s * 0.5, 0.25, 3.1)
        sph(0x4a3e4a, (s * 1.8, 0.3, 3.5), (1.4, 0.06, 1.1), seg=18, rot=(0, -s * 0.35, 0))
        sph(0x5e4e58, (s * 1.3, 0.32, 2.2), (0.9, 0.06, 0.8), seg=16, rot=(0, s * 0.3, 0))
        sph(0xff5a3a, (s * 2.1, 0.24, 3.6), (0.3, 0.05, 0.3), seg=10)
        sph(0x1a1420, (s * 2.1, 0.2, 3.6), (0.15, 0.05, 0.15), seg=8)
        export(name + '_wing' + side, pivot=p)

def boss_devil(name='jersey'):
    new()
    B, B2 = 0x6a2a3a, 0x8a4a4a
    sph(B, (0, 0.2, 2.2), (0.8, 1.1, 0.8), seg=18, rot=(0.3, 0, 0))
    limb(B, (0, -0.5, 2.6), (0, -0.85, 3.6), 0.38, 0.3, seg=14)
    sph(B, (0, -1.1, 3.8), (0.35, 0.6, 0.38), seg=16, rot=(0.6, 0, 0))   # long horse-like head
    sph(B2, (0, -1.55, 3.55), (0.24, 0.3, 0.24), seg=12)
    eyes(0xffb020, -1.2, 4.05, 0.22, 0.09, 0x401000, 0.04)
    mirror(lambda s: limb(0x2a1a1a, (s * 0.2, -0.95, 4.1), (s * 0.4, -0.7, 4.9), 0.1, 0.02, seg=8))
    mirror(lambda s: limb(B, (s * 0.4, 0.5, 1.6), (s * 0.5, 0.3, 0.3), 0.25, 0.14, seg=10))
    mirror(lambda s: cyl(0x1a1010, (s * 0.5, 0.3, 0.12), 0.18, 0.25, seg=10))
    mirror(lambda s: limb(B, (s * 0.4, -0.6, 2.0), (s * 0.55, -0.9, 1.4), 0.15, 0.1, seg=8))
    limb(B, (0, 1.2, 2.0), (0, 2.6, 1.2), 0.12, 0.04, seg=8)
    cone(0x2a1a1a, (0, 2.75, 1.1), 0.22, 0.4, seg=4, rot=(-1.9, 0, 0))
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        p = (s * 0.5, 0.3, 2.8)
        limb(0x3a1a2a, p, (s * 2.6, 0.4, 3.9), 0.08, 0.05, seg=6)
        for k in range(4):
            limb(0x3a1a2a, (s * (1.0 + k * 0.5), 0.4, 3.2 + k * 0.2), (s * (0.9 + k * 0.6), 0.45, 1.5 + k * 0.3), 0.05, 0.03, seg=5)
        sph(0x8a2a3a, (s * 1.7, 0.42, 2.7), (1.1, 0.05, 1.0), seg=16, rot=(0, -s * 0.2, 0))
        export(name + '_wing' + side, pivot=p)

def boss_wendigo(name='wendigo'):
    new()
    B, BONE, DARK = 0x8a8478, 0xefe6d0, 0x3a3630
    sph(B, (0, 0.1, 2.9), (0.6, 0.45, 1.1), seg=16)
    for i in range(4):
        box(BONE, (0, -0.42, 2.6 + i * 0.25), (0.8 - i * 0.06, 0.06, 0.08), bevel=0.02)
    limb(B, (0, 0, 3.8), (0, -0.15, 4.25), 0.22, 0.2, seg=10)
    sph(BONE, (0, -0.25, 4.6), (0.42, 0.5, 0.45), seg=16)
    sph(BONE, (0, -0.65, 4.45), (0.22, 0.25, 0.18), seg=12)
    eyes(DARK, -0.6, 4.7, 0.18, 0.12)
    mirror(lambda s: sph(0x8af0ff, (s * 0.18, -0.68, 4.7), 0.05, seg=8))
    def antler(s):
        limb(0x6a4a2a, (s * 0.3, -0.2, 4.9), (s * 0.9, -0.1, 5.9), 0.08, 0.05, seg=8)
        limb(0x6a4a2a, (s * 0.55, -0.15, 5.3), (s * 0.4, -0.3, 6.0), 0.05, 0.03, seg=6)
        limb(0x6a4a2a, (s * 0.8, -0.12, 5.7), (s * 1.3, -0.1, 6.1), 0.05, 0.03, seg=6)
        limb(0x6a4a2a, (s * 0.9, -0.1, 5.9), (s * 0.85, -0.2, 6.5), 0.04, 0.02, seg=6)
    mirror(antler)
    mirror(lambda s: limb(B, (s * 0.3, 0.0, 1.9), (s * 0.45, -0.2, 1.0), 0.18, 0.13, seg=10))
    mirror(lambda s: limb(B, (s * 0.45, -0.2, 1.0), (s * 0.45, 0.1, 0.1), 0.13, 0.1, seg=10))
    mirror(lambda s: box(DARK, (s * 0.45, -0.1, 0.06), (0.25, 0.55, 0.1), bevel=0.04))
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        sh = (s * 0.6, 0, 3.7)
        limb(B, sh, (s * 1.0, -0.2, 2.5), 0.14, 0.1, seg=10)
        limb(B, (s * 1.0, -0.2, 2.5), (s * 1.1, -0.5, 1.4), 0.1, 0.08, seg=10)
        for k in (-1, 0, 1):
            limb(BONE, (s * 1.1, -0.5, 1.4), (s * (1.1 + k * 0.12), -0.75, 0.95), 0.04, 0.01, seg=5)
        export(name + '_arm' + side, pivot=sh)

def boss_flatwoods(name='flatwoods'):
    new()
    G, G2, FACE = 0x2f5a34, 0x4a7a3a, 0xff9a5a
    cyl(G, (0, 0, 1.4), 1.35, 2.8, seg=20, r2=0.55)
    for i in range(5):
        cyl(G2, (0, 0, 0.5 + i * 0.5), 1.28 - i * 0.16, 0.08, seg=20)
    sph(G, (0, 0, 3.0), (0.65, 0.55, 0.45), seg=16)
    sph(FACE, (0, -0.2, 3.55), (0.48, 0.38, 0.52), seg=16)
    eyes(0x7aff6a, -0.52, 3.65, 0.2, 0.12, 0x0a3a0a, 0.05)
    sph(G, (0, 0.3, 4.2), (1.15, 0.2, 1.4), seg=18)               # the spade-shaped hood
    cone(G, (0, 0.3, 5.75), 0.5, 0.9, seg=8)
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        sh = (s * 0.6, 0, 3.0)
        limb(G2, sh, (s * 1.0, -0.4, 2.4), 0.09, 0.07, seg=8)
        for k in (-1, 0, 1):
            limb(0x1a2a1a, (s * 1.0, -0.4, 2.4), (s * (1.05 + k * 0.1), -0.75, 2.2 + k * 0.08), 0.05, 0.015, seg=5)
        export(name + '_arm' + side, pivot=sh)

def boss_dover(name='dover'):
    new()
    S, S2 = 0xd8a868, 0xc08848
    sph(S, (0, 0, 3.6), (1.0, 0.9, 1.15), seg=20)
    eyes(0xff8a1a, -0.82, 3.5, 0.35, 0.18, 0x5a1a00, 0.08)
    limb(S2, (0, 0, 2.5), (0, 0, 1.6), 0.14, 0.2, seg=10)
    sph(S2, (0, 0, 1.6), (0.32, 0.26, 0.35), seg=12)
    mirror(lambda s: limb(S2, (s * 0.18, 0, 1.3), (s * 0.35, -0.1, 0.6), 0.08, 0.06, seg=8))
    mirror(lambda s: limb(S2, (s * 0.35, -0.1, 0.6), (s * 0.3, 0.05, 0.05), 0.06, 0.05, seg=8))
    mirror(lambda s: box(S2, (s * 0.3, -0.12, 0.04), (0.2, 0.42, 0.08), bevel=0.03))
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        sh = (s * 0.25, 0, 2.2)
        limb(S2, sh, (s * 0.75, -0.2, 1.5), 0.07, 0.05, seg=8)
        limb(S2, (s * 0.75, -0.2, 1.5), (s * 0.85, -0.45, 0.8), 0.05, 0.04, seg=8)
        for k in (-1, 0, 1):
            limb(S, (s * 0.85, -0.45, 0.8), (s * (0.85 + k * 0.1), -0.6, 0.45), 0.03, 0.012, seg=5)
        export(name + '_arm' + side, pivot=sh)

def boss_thunderbird(name='thunder'):
    new()
    B, B2, BEAK = 0x6a4a2a, 0xe8d8b8, 0xffc23a
    sph(B, (0, 0.2, 2.6), (0.8, 1.2, 0.85), seg=18, rot=(0.5, 0, 0))
    sph(B2, (0, -0.4, 2.5), (0.55, 0.6, 0.6), seg=14)
    sph(B2, (0, -0.8, 3.6), (0.5, 0.5, 0.5), seg=16)
    cone(BEAK, (0, -1.45, 3.5), 0.2, 0.7, seg=10, rot=(math.pi / 2, 0, 0))
    eyes(0xffee3a, -1.15, 3.75, 0.24, 0.1, BLACK, 0.05)
    box(B, (0, -1.2, 3.92), (0.7, 0.15, 0.08), bevel=0.03, rot=(0, 0, 0))
    for i, x in enumerate((-0.2, 0, 0.2)):
        box(B, (x, 1.4, 2.2 - abs(x)), (0.25, 0.9, 0.06), rot=(0.4, 0, x), bevel=0.02)
    mirror(lambda s: limb(BEAK, (s * 0.3, 0, 1.8), (s * 0.35, -0.1, 0.25), 0.09, 0.07, seg=8))
    mirror(lambda s: [limb(0x3a2a1a, (s * 0.35, -0.1, 0.2), (s * (0.35 + k * 0.15), -0.55, 0.05), 0.05, 0.02, seg=5) for k in (-1, 0, 1)])
    export(name + '_body')
    for s, side in ((-1, 'L'), (1, 'R')):
        new()
        p = (s * 0.7, 0.1, 3.0)
        sph(B, (s * 2.0, 0.2, 3.1), (1.6, 0.6, 0.12), seg=16)
        for k in range(5):
            box(0x4a3018 if k % 2 else 0xe8d8b8, (s * (2.4 + k * 0.3), 0.2 + (k - 2) * 0.22, 2.95), (0.9, 0.22, 0.06), rot=(0, 0, s * (k - 2) * 0.2), bevel=0.03)
        box(0x2a7aff, (s * 1.5, 0.0, 3.2), (0.8, 0.12, 0.06), rot=(0, 0, s * 0.5))  # lightning stripe
        export(name + '_wing' + side, pivot=p)

def boss_serpent(name='loch'):
    new()
    G, G2 = 0x2e6a5a, 0x8ac0a0
    for i, (y, r) in enumerate(((0.8, 0.85), (2.4, 0.75), (3.9, 0.6))):
        sph(G, (0, y, 0.15), (r, r * 1.2, r), seg=16)
        cone(0x1e4a3a, (0, y, 0.15 + r * 0.95), 0.18, 0.4, seg=6)
    pts = [(0, -0.2, 0.0), (0, -0.4, 1.2), (0, -0.3, 2.4), (0, -0.4, 3.4), (0, -0.7, 4.2)]
    for a, b in zip(pts, pts[1:]):
        limb(G, a, b, 0.55, 0.45, seg=14)
    sph(G2, (0, -0.85, 2.2), (0.35, 0.3, 1.2), seg=12)
    sph(G, (0, -1.05, 4.45), (0.55, 0.85, 0.45), seg=16)
    sph(G2, (0, -1.55, 4.3), (0.38, 0.4, 0.25), seg=12)
    eyes(0xffe23a, -1.3, 4.7, 0.3, 0.12, BLACK, 0.06)
    mirror(lambda s: limb(G2, (s * 0.25, -0.8, 4.8), (s * 0.4, -0.5, 5.4), 0.08, 0.03, seg=6))
    for z in (1.5, 2.5, 3.4):
        cone(0x1e4a3a, (0, 0.05, z), 0.16, 0.45, seg=6, rot=(-0.6, 0, 0))
    cyl(0x6ac8e8, (0, 0, 0.02), 2.2, 0.05, seg=24)                  # splash ring
    export(name + '_body')

# ================================================================== PROPS
def props():
    new()   # pine tree (trunk and leaves get tinted per world, so they are separate)
    cyl(0xffffff, (0, 0, 0.5), 0.16, 1.0, seg=7)
    export('trunk')
    new()
    for i, (z, r, h) in enumerate(((1.3, 1.15, 1.5), (2.1, 0.92, 1.3), (2.8, 0.66, 1.1), (3.3, 0.38, 0.8))):
        cyl(0xffffff, (0, 0, z), r, h, seg=9, r2=0.05, smooth=False)
    export('leaves')
    new()   # round bush
    sph(0xffffff, (0, 0, 0.4), (0.7, 0.6, 0.5), seg=9); sph(0xffffff, (0.45, 0.1, 0.35), 0.4, seg=8); sph(0xffffff, (-0.4, -0.1, 0.3), 0.38, seg=8)
    export('bush')
    new()   # rock
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(0, 0, 0.35))
    o = bpy.context.active_object; o.scale = (0.9, 0.7, 0.55); apply(o)
    for i, v in enumerate(o.data.vertices): v.co *= 0.85 + 0.3 * ((i * 7919) % 13) / 13
    finish(o, 0xffffff, smooth=False)
    export('rock')
    new()   # lamp post
    cyl(0x2a2a30, (0, 0, 1.4), 0.07, 2.8, seg=8)
    box(0x2a2a30, (0, -0.25, 2.8), (0.12, 0.6, 0.08))
    box(0xfff0b0, (0, -0.5, 2.68), (0.25, 0.25, 0.18), bevel=0.03)
    export('lamp')
    new()   # BIGFOOT CROSSING style sign (the text is drawn by the game)
    cyl(0x6a6a70, (0, 0, 0.9), 0.05, 1.8, seg=6)
    box(0xffd23f, (0, -0.05, 1.8), (0.85, 0.06, 0.85), rot=(0, math.pi / 4, 0), bevel=0.03)
    box(0x1a1a1a, (0, -0.09, 1.8), (0.35, 0.02, 0.5))
    export('sign')
    new()   # tent
    cone(0xffffff, (0, 0, 0.6), 1.0, 1.2, seg=4, rot=(0, 0, math.pi / 4))
    box(0x1a1a1a, (0, -0.48, 0.35), (0.35, 0.05, 0.6))
    export('tent')
    new()   # log stack obstacle (tire stack in the old game): 3 + 2 + 1 logs
    for row, n in enumerate((3, 2, 1)):
        for k in range(n):
            x = (k - (n - 1) / 2) * 0.62
            cyl(0x8a5a2c, (x, 0, 0.3 + row * 0.53), 0.3, 1.0, seg=12, rot=(math.pi / 2, 0, 0))
            cyl(0xe0b47a, (x, -0.505, 0.3 + row * 0.53), 0.24, 0.02, seg=12, rot=(math.pi / 2, 0, 0))
            cyl(0xb4824a, (x, -0.515, 0.3 + row * 0.53), 0.1, 0.02, seg=8, rot=(math.pi / 2, 0, 0))
    export('logs')
    new()   # supply crate
    box(0x5e7030, (0, 0, 0.5), (1.1, 1.0, 1.0), bevel=0.06)
    for x in (-0.48, 0.48):
        box(0x3e4a20, (x, 0, 0.5), (0.12, 1.04, 1.04))
    box(0xffd23f, (0, -0.51, 0.5), (0.7, 0.02, 0.22))
    export('crate')
    new()   # cage
    box(0x4a4a52, (0, 0, 0.06), (1.3, 1.1, 0.12), bevel=0.03)
    box(0x4a4a52, (0, 0, 1.5), (1.3, 1.1, 0.12), bevel=0.03)
    for i in range(7):
        x = -0.6 + i * 0.2
        cyl(0xb0b8c4, (x, -0.52, 0.78), 0.035, 1.4, seg=6)
        cyl(0xb0b8c4, (x, 0.52, 0.78), 0.035, 1.4, seg=6)
    for i in range(5):
        y = -0.4 + i * 0.2
        cyl(0xb0b8c4, (-0.62, y, 0.78), 0.035, 1.4, seg=6); cyl(0xb0b8c4, (0.62, y, 0.78), 0.035, 1.4, seg=6)
    box(0xffc83a, (0, -0.56, 0.8), (0.24, 0.06, 0.28), bevel=0.03)   # padlock
    export('cage')
    new()   # gate post
    cyl(0xe8e8f0, (0, 0, 1.15), 0.12, 2.3, seg=10)
    sph(0xe8e8f0, (0, 0, 2.35), 0.17, seg=10)
    export('post')
    new()   # fence section, 1 unit long along the road, between lanes
    for z in (0.35, 0.75):
        box(0xffffff, (0, 0, z), (0.1, 1.02, 0.1))
    box(0xffffff, (0, 0, 0.45), (0.14, 0.14, 0.9))
    export('fence')
    new()   # boulder thrown by bosses
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.6)
    o = bpy.context.active_object
    for i, v in enumerate(o.data.vertices): v.co *= 0.85 + 0.3 * ((i * 104729) % 17) / 17
    finish(o, 0x8a8278, smooth=False)
    export('boulder')

# ================================================================== portraits (Cycles)
def render_portrait(objs, path, size=320, cam_dist=None):
    scn = bpy.context.scene
    scn.render.engine = 'CYCLES'; scn.cycles.samples = 48; scn.cycles.device = 'CPU'; scn.cycles.use_denoising = False
    scn.render.resolution_x = scn.render.resolution_y = size
    scn.render.film_transparent = True
    scn.view_settings.view_transform = 'Standard'
    for o in objs:
        col = o['col']; c = (((col >> 16) & 255) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255)
        m = bpy.data.materials.new('m'); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        lin = tuple(x ** 2.2 for x in c)
        b.inputs['Base Color'].default_value = (*lin, 1); b.inputs['Roughness'].default_value = 0.6
        o.data.materials.clear(); o.data.materials.append(m)
    # frame the model
    mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
    for o in objs:
        for v in o.data.vertices:
            mn = Vector(map(min, mn, v.co)); mx = Vector(map(max, mx, v.co))
    ctr = (mn + mx) / 2; ext = max(mx - mn)
    d = cam_dist or ext * 2.1
    bpy.ops.object.camera_add(location=(ctr.x + d * 0.45, ctr.y - d, ctr.z + d * 0.25))
    cam = bpy.context.active_object
    cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = 50; scn.camera = cam
    bpy.ops.object.light_add(type='SUN', location=(3, -4, 6)); sun = bpy.context.active_object
    sun.data.energy = 4; sun.rotation_euler = (0.7, 0.2, 0.6)
    w = scn.world or bpy.data.worlds.new('w'); scn.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.2
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.65, 0.8, 1)
    scn.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('rendered', path)

# ================================================================== main
BUILDERS = [hunter, chupacabra, jackalope, skunk_ape, mothling, nightcrawler, frogman]
DETAIL = 0.62
for b in BUILDERS: b()
DETAIL = 1.4
boss_ape('bigfoot', 0x6a4426, 0xa07850, 0xffc83a)
boss_mothman()
boss_devil()
boss_wendigo()
boss_ape('yeti', 0xe8f0f8, 0xa8c8e0, 0x3a8aff, horns=True)
boss_flatwoods()
boss_dover()
boss_thunderbird()
boss_serpent()
boss_ape('sovereign', 0x3e2a1a, 0x7a5a3a, 0xff3a3a, crown=True, armor=True)
DETAIL = 1.0
props()

js = '// Made by tools/build_models.py in Blender. Do not edit by hand.\nwindow.CP_MODELS=' + json.dumps(MODELS, separators=(',', ':')) + ';\n'
with open(os.path.join(OUT, 'js', 'models.js'), 'w') as f: f.write(js)
print('wrote models.js', len(js) // 1024, 'KB')

if RENDERS:
    DETAIL = 1.4
    gdir = os.path.join(OUT, 'img', 'guide'); os.makedirs(gdir, exist_ok=True)
    singles = {'hunter': hunter, 'chupa': chupacabra, 'jack': jackalope, 'ape': skunk_ape, 'moth': mothling, 'crawl': nightcrawler, 'frog': frogman}
    for k, fn in singles.items():
        fn(); render_portrait(list(CUR), os.path.join(gdir, k + '.png'))
    def boss_all(fn, *a, **kw):
        # rebuild every part of a boss into one scene for the portrait
        allobjs = []
        orig_new = globals()['new']
        def keep_new():
            CUR.clear()
        globals()['new'] = keep_new
        clear(); fn(*a, **kw)
        globals()['new'] = orig_new
        return [o for o in bpy.context.scene.objects if o.type == 'MESH']
    bosses = [('bigfoot', boss_ape, ('bigfoot', 0x6a4426, 0xa07850, 0xffc83a), {}),
              ('mothman', boss_mothman, (), {}), ('jersey', boss_devil, (), {}), ('wendigo', boss_wendigo, (), {}),
              ('yeti', boss_ape, ('yeti', 0xe8f0f8, 0xa8c8e0, 0x3a8aff), {'horns': True}),
              ('flatwoods', boss_flatwoods, (), {}), ('dover', boss_dover, (), {}), ('thunder', boss_thunderbird, (), {}),
              ('loch', boss_serpent, (), {}), ('sovereign', boss_ape, ('sovereign', 0x3e2a1a, 0x7a5a3a, 0xff3a3a), {'crown': True, 'armor': True})]
    for k, fn, a, kw in bosses:
        objs = boss_all(fn, *a, **kw)
        render_portrait(objs, os.path.join(gdir, k + '.png'))

if '--icon' in argv:
    # big Bigfoot render for the app icon / splash (tools/icon_src.png)
    DETAIL = 1.6
    CUR.clear(); clear()
    _new = globals()['new']; globals()['new'] = lambda: CUR.clear()
    boss_ape('bigfoot', 0x6a4426, 0xa07850, 0xffc83a)
    globals()['new'] = _new
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    render_portrait(objs, os.path.join(OUT, 'tools', 'icon_src.png'), size=1024, cam_dist=8.5)
