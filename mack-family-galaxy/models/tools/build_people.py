# Mack Family Galaxy - builds the shared family character models with Blender.
#
#   blender -b --python tools/build_people.py                      (all seven, into ../)
#   blender -b --python tools/build_people.py -- oliver felix      (just these)
#   blender -b --python tools/build_people.py -- --preview /tmp/x  (also render look-at-me pictures with Cycles)
#
# Every person is one skinned mesh made of smooth lofted tubes and ellipsoids (body, face) plus hair that is
# sculpted from blobs, fused with a voxel remesh and thinned out again. Materials are flat colours with fixed
# names, the skeleton and the twelve animation clips are the same for everybody. See ../README.md.
import bpy, bmesh, math, sys, os, random, json
from mathutils import Vector, Matrix, Euler, Quaternion
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = None
if '--preview' in argv:
    i = argv.index('--preview'); PREVIEW = argv[i + 1]; del argv[i:i + 2]
NOEXPORT = '--noexport' in argv
if NOEXPORT: argv.remove('--noexport')
FPS = 24

def rad(d): return d*math.pi/180
def lerp(a, b, t): return a + (b - a)*t
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def sstep(x): x = clamp(x); return x*x*(3 - 2*x)

# ------------------------------------------------------------------------------------------------ the family
# H height in metres, heads = how many heads tall. Widths are fractions of H (half widths).
PEOPLE = {
 'rick':     dict(H=1.80, heads=4.3, sw=.138, cw=.122, ww=.112, hw=.108, td=.088, t=.036, legf=.50, hx=.84, jaw=.20, cheek=.02, eyez=.06,
                  skin='#e0aa84', hair='#56524f', eye='#4a5d70', shirt='#5b6688', sleeve=None, pants='#3f5478', leg=None, shoes='#7a4b2a', accent='#6b4426',
                  brow='#3d3a38', beard='#9b9793', belt=True, style='crop'),
 'laurel':   dict(H=1.66, heads=4.15, sw=.108, cw=.098, ww=.083, hw=.112, td=.076, t=.029, legf=.51, hx=.84, jaw=.24, cheek=.03, eyez=.03, female=True, bust=.016,
                  skin='#efc09c', hair='#7b4a27', eye='#5a4028', shirt='#8e2334', sleeve='#efe3c8', pants='#3c5f9a', leg=None, shoes='#9a2f3a', accent='#e2b33c',
                  brow='#5a3518', belt=True, style='long'),
 'karah':    dict(H=1.62, heads=3.9, sw=.106, cw=.096, ww=.081, hw=.106, td=.075, t=.029, legf=.50, hx=.86, jaw=.22, cheek=.05, eyez=-.02, female=True, bust=.010,
                  skin='#f0c3a0', hair='#6d4424', eye='#6a4a2a', shirt='#7d3fa6', sleeve='#7d3fa6', pants='#2b2b33', leg=None, shoes='#2f9c94', accent='#b0409f',
                  brow='#4e2f16', belt=True, scarf=True, style='wavy'),
 'eli':      dict(H=1.60, heads=3.9, sw=.128, cw=.108, ww=.094, hw=.098, td=.076, t=.032, legf=.50, hx=.85, jaw=.20, cheek=.03, eyez=0.0,
                  skin='#dea674', hair='#3b2618', eye='#4f3420', shirt='#2456c8', sleeve=None, pants='#2a2c33', leg=None, shoes='#f2731c', accent='#f2c21e',
                  brow='#2e1c10', stripe=True, style='curly'),
 'oliver':   dict(H=1.45, heads=3.6, sw=.124, cw=.114, ww=.106, hw=.110, td=.084, t=.035, legf=.47, hx=.88, jaw=.19, cheek=.07, eyez=-.06,
                  skin='#f2c29e', hair='#8c5527', eye='#5a3a22', shirt='#5e8038', sleeve='#eadcc0', pants='#5c4b2e', leg=None, shoes='#7a4a2c', accent='#b5382f',
                  brow='#5e3716', belt=True, scarf=True, style='tousled'),
 'felix':    dict(H=1.25, heads=3.3, sw=.124, cw=.116, ww=.110, hw=.112, td=.086, t=.036, legf=.46, hx=.90, jaw=.12, cheek=.09, eyez=-.09,
                  skin='#f4c8a4', hair='#c8934c', eye='#3f6f9f', shirt='#a4c520', sleeve='#a4c520', pants='#93b31c', leg=None, shoes='#7f9c18', accent='#f27a1a',
                  brow='#9a6c30', belt=True, scarf=True, style='bowl'),
 'courtnee': dict(H=1.78, heads=4.3, sw=.120, cw=.103, ww=.093, hw=.096, td=.074, t=.031, legf=.51, hx=.80, jaw=.30, cheek=.0, eyez=.07,
                  skin='#e8b890', hair='#4a3c34', eye='#5a3c24', shirt='#77777d', sleeve=None, pants='#3a5586', leg=None, shoes='#3a3a40', accent='#2a2a2e',
                  brow='#4a3628', beard='#5a473c', fuzz='#b39c8a', style='buzz'),
}
ORDER = ['rick', 'laurel', 'karah', 'eli', 'oliver', 'felix', 'courtnee']
BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'UpperArm.L', 'LowerArm.L', 'Hand.L', 'UpperArm.R', 'LowerArm.R', 'Hand.R',
         'UpperLeg.L', 'LowerLeg.L', 'Foot.L', 'UpperLeg.R', 'LowerLeg.R', 'Foot.R']
PARENT = {'Spine':'Hips', 'Chest':'Spine', 'Neck':'Chest', 'Head':'Neck', 'UpperArm.L':'Chest', 'LowerArm.L':'UpperArm.L', 'Hand.L':'LowerArm.L',
          'UpperArm.R':'Chest', 'LowerArm.R':'UpperArm.R', 'Hand.R':'LowerArm.R', 'UpperLeg.L':'Hips', 'LowerLeg.L':'UpperLeg.L', 'Foot.L':'LowerLeg.L',
          'UpperLeg.R':'Hips', 'LowerLeg.R':'UpperLeg.R', 'Foot.R':'LowerLeg.R'}

# ------------------------------------------------------------------------------------------------ mesh bits
def unit_sphere(seg, rings):
    v = [(0, 0, 1)]; f = []
    for r in range(1, rings):
        th = math.pi*r/rings
        for s in range(seg):
            ph = 2*math.pi*s/seg
            v.append((math.sin(th)*math.cos(ph), math.sin(th)*math.sin(ph), math.cos(th)))
    v.append((0, 0, -1)); last = len(v) - 1
    for s in range(seg): f.append((0, 1 + s, 1 + (s + 1) % seg))
    for r in range(rings - 2):
        a = 1 + r*seg; b = a + seg
        for s in range(seg): f.append((a + s, b + s, b + (s + 1) % seg, a + (s + 1) % seg))
    a = 1 + (rings - 2)*seg
    for s in range(seg): f.append((last, a + (s + 1) % seg, a + s))
    return v, f

class Parts:
    def __init__(self): self.v = []; self.f = []; self.m = []; self.w = []
    def add(self, verts, faces, mat, w):
        o = len(self.v)
        for i, p in enumerate(verts):
            self.v.append(Vector(p))
            ww = w(Vector(p)) if callable(w) else (w[i] if isinstance(w, list) else w)
            self.w.append(ww if isinstance(ww, dict) else {ww: 1.0})
        for i, fc in enumerate(faces):
            self.f.append(tuple(o + k for k in fc)); self.m.append(mat[i] if isinstance(mat, list) else mat)
    def ell(self, c, r, mat, w, rot=None, seg=10, rings=6, fn=None):
        v, f = unit_sphere(seg, rings); c = Vector(c); out = []
        R = rot.to_matrix() if isinstance(rot, Euler) else rot
        for p in v:
            q = Vector((p[0]*r[0], p[1]*r[1], p[2]*r[2]))
            if fn: q = fn(q, Vector(p))
            if R is not None: q = R @ q
            out.append(c + q)
        self.add(out, f, mat, w)
    def loft(self, rings, seg=10, ref=(0, 1, 0)):
        # rings: dicts c (centre), r (ru, rv) or number, m (material of the band above this ring), w (weights)
        n = len(rings); V = []; W = []; F = []; M = []; ref = Vector(ref)
        for i, rg in enumerate(rings):
            c = Vector(rg['c']); a = Vector(rings[max(0, i - 1)]['c']); b = Vector(rings[min(n - 1, i + 1)]['c'])
            t = rg.get('t'); t = Vector(t).normalized() if t else (b - a).normalized()
            u = (ref - t*ref.dot(t)).normalized(); vv = t.cross(u)
            r = rg['r']; ru, rv = (r, r) if not isinstance(r, tuple) else r
            for s in range(seg):
                ph = 2*math.pi*s/seg
                V.append(c + u*ru*math.cos(ph) + vv*rv*math.sin(ph)); W.append(rg['w'])
        for i in range(n - 1):
            for s in range(seg):
                a = i*seg + s; b = i*seg + (s + 1) % seg
                F.append((a, b, b + seg, a + seg)); M.append(rings[i]['m'])
        V.append(Vector(rings[0]['c']) + Vector(rings[0].get('cap', (0, 0, 0)))); W.append(rings[0]['w']); c0 = len(V) - 1
        V.append(Vector(rings[-1]['c']) + Vector(rings[-1].get('cap', (0, 0, 0)))); W.append(rings[-1]['w']); c1 = len(V) - 1
        for s in range(seg):
            F.append((c0, (s + 1) % seg, s)); M.append(rings[0]['m'])
            a = (n - 1)*seg
            F.append((c1, a + s, a + (s + 1) % seg)); M.append(rings[-2]['m'])
        self.add(V, F, M, W)
    def torus(self, c, R, r, mat, w, seg=14, sides=6, tilt=0.0, fn=None):
        V = []; F = []; c = Vector(c)
        for i in range(seg):
            a = 2*math.pi*i/seg
            for j in range(sides):
                b = 2*math.pi*j/sides
                p = Vector(((R[0] + r*math.cos(b))*math.cos(a), (R[1] + r*math.cos(b))*math.sin(a), r*1.25*math.sin(b)))
                p.z += tilt*p.y
                if fn: p = fn(p)
                V.append(c + p)
        for i in range(seg):
            for j in range(sides):
                a = i*sides + j; b = i*sides + (j + 1) % sides; i2 = ((i + 1) % seg)*sides
                F.append((a, i2 + j, i2 + (j + 1) % sides, b))
        self.add(V, F, mat, w)

def remesh(verts, faces, voxel, smooth, target):
    me = bpy.data.meshes.new('tmp'); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    ob = bpy.data.objects.new('tmp', me); bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
    s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = 0.6
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); n = sum(len(p.vertices) - 2 for p in ev.data.polygons)
    d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1.0, target/max(1, n))
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); ev = ob.evaluated_get(dg); m2 = ev.to_mesh()
    V = [v.co.copy() for v in m2.vertices]; F = [tuple(p.vertices) for p in m2.polygons]
    ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return V, F

# ------------------------------------------------------------------------------------------------ one person
def build(pid):
    P = PEOPLE[pid]; H = P['H']; hh = H/P['heads']; c = hh/2; fem = P.get('female', False)
    kid = P['heads'] < 4
    a = c*P['hx']; b = c*0.92                       # head half width, half depth
    B = H - hh                                       # chin height
    hc = Vector((0, 0, H - c))                       # head centre
    zsj = B - 0.050*H                                # shoulder joints
    zc = P['legf']*(B - 0.03*H)                      # crotch
    tl = zsj - zc
    sw, cw, ww, hw, td, t = [P[k]*H for k in ('sw', 'cw', 'ww', 'hw', 'td', 't')]; t *= 1.08
    Ps = Parts()
    SK, SH, SL, PA, LG, SHO, AC, BT = 'Skin', 'Shirt', 'Sleeve', 'Pants', 'Leg', 'Shoes', 'Accent', 'Belt'

    # ---- joints
    J = {}
    J['Hips'] = Vector((0, 0, zc + 0.05*H)); J['Spine'] = Vector((0, 0, zc + 0.30*tl)); J['Chest'] = Vector((0, 0, zc + 0.60*tl))
    J['Neck'] = Vector((0, 0.004*H, B - 0.035*H)); J['Head'] = Vector((0, 0.006*H, B + 0.012*H))
    armA = rad(22); ad = Vector((math.sin(armA), 0, -math.cos(armA)))
    La = (zsj - zc)*0.98/math.cos(armA)
    for s, sd in (('L', 1), ('R', -1)):
        sh = Vector((sd*sw, 0, zsj)); d = Vector((sd*ad.x, 0, ad.z))
        J['UpperArm.' + s] = sh; J['LowerArm.' + s] = sh + d*La*0.47; J['Hand.' + s] = sh + d*La
        hp = Vector((sd*hw*0.52, 0, zc + 0.035*H))
        J['UpperLeg.' + s] = hp; J['LowerLeg.' + s] = Vector((sd*hw*0.50, 0, zc*0.53 + 0.02*H)); J['Foot.' + s] = Vector((sd*hw*0.50, 0.004*H, 0.058*H))

    # ---- torso: a loft of flat rings from the crotch up to the neck
    bust = P.get('bust', 0)*H; belt = P.get('belt')
    zb = zc + 0.27*tl                                 # belt line
    def tw(z):
        k = (z - zc)/tl
        if k < 0.18: return {'Hips': 1}
        if k < 0.40: u = (k - 0.18)/0.22; return {'Hips': 1 - u, 'Spine': u}
        if k < 0.68: u = (k - 0.40)/0.28; return {'Spine': 1 - u, 'Chest': u}
        return {'Chest': 1}
    R = []
    def ring(z, rx, ry, m, y=0.0): R.append(dict(c=(0, y, z), r=(rx, ry), m=m, w=tw(z), t=(0, 0, 1)))
    ring(zc - 0.012*H, hw*0.45, td*0.50, PA); ring(zc + 0.010*H, hw*0.86, td*0.86, PA); ring(zc + 0.05*H, hw, td*1.0, PA, 0.004*H)
    ring(zb - 0.022*H, lerp(hw, ww, 0.75), td*0.97, PA)
    if belt:
        ring(zb - 0.020*H, ww*1.05, td*1.02, BT); ring(zb + 0.008*H, ww*1.05, td*1.02, SH)
    else:
        ring(zb - 0.060*H, lerp(hw, ww, 0.5)*1.05, td*1.04, AC if P.get('stripe') else SH); ring(zb - 0.045*H, lerp(hw, ww, 0.6)*1.05, td*1.04, SH)
    ring(zb + 0.012*H, ww, td*0.96, SH)
    ring(zc + 0.50*tl, lerp(ww, cw, 0.5), td*0.98 + bust*0.3, SH, -bust*0.3)
    ring(zc + 0.72*tl, cw, td*1.0 + bust*0.6, SH, -bust*0.6)
    ring(zc + 0.90*tl, sw*0.97, td*0.95 + bust*0.2, SH, -bust*0.2)
    ring(zsj + 0.022*H, sw*0.90, td*0.86, SH); ring(zsj + 0.040*H, sw*0.60, td*0.66, SH)
    nr = (0.036 if not fem else 0.030)*H*(1.0 if not kid else 0.95)
    ring(B - 0.012*H, nr*1.12, nr*1.12, SH, 0.004*H)
    R[-1]['cap'] = (0, 0, 0)
    Ps.loft(R, seg=14, ref=(1, 0, 0))
    # neck
    Ps.loft([dict(c=(0, 0.004*H, B - 0.03*H), r=nr, m=SK, w={'Chest': .5, 'Neck': .5}), dict(c=(0, 0.004*H, B - 0.005*H), r=nr, m=SK, w='Neck'),
             dict(c=(0, 0.002*H, B + 0.035*H), r=nr*0.98, m=SK, w={'Neck': .4, 'Head': .6})], seg=10, ref=(1, 0, 0))

    # ---- arms and legs
    for s, sd in (('L', 1), ('R', -1)):
        UA, LA, HN = 'UpperArm.' + s, 'LowerArm.' + s, 'Hand.' + s
        sh, el, wr = J[UA], J[LA], J[HN]; d = (wr - sh).normalized()
        ta = t*(0.92 if fem else 1.0)
        rr = [dict(c=sh - d*ta*0.55, r=ta*0.45, m=SH, w={'Chest': .6, UA: .4}),
              dict(c=sh - d*ta*0.15, r=ta*0.86, m=SH, w={'Chest': .35, UA: .65}),
              dict(c=sh + d*ta*0.8, r=ta*1.04, m=SH, w=UA),
              dict(c=lerp(sh, el, 0.6), r=ta*0.98, m=SH, w=UA),
              dict(c=el - d*ta*0.9, r=ta*0.92, m=SH, w={UA: .8, LA: .2}),
              dict(c=el, r=ta*0.90, m=SL, w={UA: .5, LA: .5}),
              dict(c=el + d*ta*0.9, r=ta*0.92, m=SL, w={UA: .2, LA: .8}),
              dict(c=lerp(el, wr, 0.6), r=ta*0.84, m=SL, w=LA),
              dict(c=wr - d*ta*0.25, r=ta*0.72, m=SL, w=LA),
              dict(c=wr + d*ta*0.1, r=ta*0.55, m=SL, w={LA: .5, HN: .5})]
        Ps.loft(rr, seg=8, ref=(0, 1, 0))
        hr = 0.038*H*(0.9 if fem else 1.0)*(1.08 if kid else 1.0)
        hcn = wr + d*hr*1.05
        ang = math.atan2(d.x, -d.z)
        Ps.ell(hcn, (hr*0.62, hr*0.95, hr*1.25), 'Hand', HN, rot=Euler((0, -ang, 0)), seg=8, rings=6)
        Ps.ell(hcn + Vector((-sd*hr*0.25, -hr*0.85, hr*0.25)), (hr*0.34, hr*0.5, hr*0.36), 'Hand', HN, seg=6, rings=4)   # thumb
        # leg
        UL, LL, FT = 'UpperLeg.' + s, 'LowerLeg.' + s, 'Foot.' + s
        hp, kn, an = J[UL], J[LL], J[FT]; tk = t*(1.0 if not fem else 0.98); lw = hw*0.52
        rr = [dict(c=hp + Vector((0, 0, 0.05*H)), r=(lw*0.60, td*0.60), m=PA, w={'Hips': .8, UL: .2}),
              dict(c=hp + Vector((0, 0.003*H, 0.01*H)), r=(lw*0.98, td*0.92), m=PA, w={'Hips': .5, UL: .5}),
              dict(c=hp + Vector((0, 0.002*H, -0.045*H)), r=(lw*0.97, tk*1.62), m=PA, w={'Hips': .12, UL: .88}),
              dict(c=lerp(hp, kn, 0.62), r=(tk*1.42, tk*1.45), m=PA, w=UL),
              dict(c=kn + Vector((0, 0, tk*1.1)), r=tk*1.30, m=PA, w={UL: .8, LL: .2}),
              dict(c=kn, r=tk*1.26, m=LG, w={UL: .5, LL: .5}),
              dict(c=kn - Vector((0, 0, tk*1.1)), r=tk*1.24, m=LG, w={UL: .2, LL: .8}),
              dict(c=lerp(kn, an, 0.55), r=tk*1.16, m=LG, w=LL),
              dict(c=an + Vector((0, 0, 0.012*H)), r=tk*1.02, m=LG, w=LL),
              dict(c=an - Vector((0, 0, 0.02*H)), r=tk*0.92, m=LG, w={LL: .5, FT: .5})]
        for q in rr: q['t'] = (0, 0, -1)
        Ps.loft(rr, seg=10, ref=(1, 0, 0))
        # shoe: an egg with a flat sole, the toe a bit wider and lower than the heel
        fl = 0.165*H*(0.94 if fem else 1.0); fw = 0.056*H; fh = 0.080*H
        def shoe(q, p):
            toe = clamp(-p.y*0.5 + 0.5); q.x *= lerp(0.84, 1.08, toe); q.z = q.z*lerp(1.0, 0.72, toe)
            if q.z < -fh*0.42: q.z = -fh*0.42
            return q
        Ps.ell(Vector((an.x*1.04, an.y - fl*0.30, fh*0.42)), (fw, fl*0.56, fh*0.58), SHO, FT, seg=10, rings=7, fn=shoe)

    # ---- head: a squashed sphere with cheeks and a softer jaw
    jaw = P['jaw']; cheek = P['cheek']
    def headpt(p):
        x, y, z = p
        k = clamp((-z - 0.15)/0.85); x *= 1 - jaw*k*k*1.5
        x *= 1 + cheek*math.exp(-((z + 0.38)/0.32)**2)*(1.0 if y < 0.3 else 0.5)
        if z < 0: z *= 1 - 0.05*(1 - abs(x))
        if y < 0: y *= 0.94 + 0.05*math.exp(-((z + 0.45)/0.4)**2)
        else: y *= 1.04
        if z > 0: z *= 1 - 0.04*abs(y)
        return Vector((x*a, y*b, z*c))
    hv, hf = unit_sphere(20, 14)
    HV = [hc + headpt(p) for p in hv]
    Ps.add(HV, hf, SK, 'Head')
    bvh = BVHTree.FromPolygons([tuple(v) for v in HV], hf)
    def head_r(d):
        hit = bvh.ray_cast(hc, d.normalized()); return (hit[0] - hc).length if hit[0] else c
    def surf(x, z):
        hit = bvh.ray_cast(Vector((x, hc.y - 5, hc.z + z)), Vector((0, 1, 0)))
        if not hit[0]: return (Vector((x, hc.y - b, hc.z + z)), Vector((0, -1, 0)))
        return (hit[0], -hit[1] if hit[1].y > 0 else hit[1])
    def facemat(n, k=0.5):
        f = (n.lerp(Vector((0, -1, 0)), k)).normalized(); xx = Vector((0, 0, 1)).cross(f).normalized(); zz = f.cross(xx)
        return Matrix((xx, f, zz)).transposed()     # columns: local x, local y (out of the face), local z (up)

    def stroke(pos, n, r, k, sd):     # a brow or lash lying on the face; k > 0: the outer end lower
        y = n.lerp(Vector((0, -1, 0)), 0.4).normalized(); x = Vector((1, 0, -sd*k)); x = (x - y*x.dot(y)).normalized(); z = x.cross(y)
        Ps.ell(pos, r, 'Brow', 'Head', rot=Matrix((x, y, z)).transposed(), seg=8, rings=4)
    ez = P['eyez']*c; ex = a*(0.40 if kid else 0.39)
    er = c*(0.165 if kid else 0.135)*(1.08 if fem else 1.0)
    for sd in (1, -1):
        p, n = surf(sd*ex, ez); M = facemat(n, 0.55); f = M.col[1]
        Ps.ell(p - f*er*0.22, (er*0.92, er*0.42, er*1.08), 'White', 'Head', rot=M.to_3x3(), seg=10, rings=6)
        ic = p + f*er*0.13 + M.col[0]*(-sd*er*0.03) - M.col[2]*er*0.04
        Ps.ell(ic, (er*0.60, er*0.16, er*0.72), 'Eye', 'Head', rot=M.to_3x3(), seg=10, rings=4)
        Ps.ell(ic + f*er*0.12 + M.col[0]*er*0.18 + M.col[2]*er*0.26, (er*0.17, er*0.06, er*0.17), 'White', 'Head', rot=M.to_3x3(), seg=6, rings=4)
        if fem:   # a dark lash line over the eye, flicked up at the outer corner
            stroke(p + f*er*0.14 + M.col[2]*er*0.86 + M.col[0]*sd*er*0.14, n, (er*0.98, er*0.14, er*0.10), -0.04, sd)
        # brow
        bz = ez + er*(1.62 if not fem else 1.95)
        p2, n2 = surf(sd*ex*1.02, bz); M2 = facemat(n2, 0.3)
        thick = (0.20 if not fem else 0.11)*(1.25 if pid in ('rick', 'eli') else 1.0)
        stroke(p2 + M2.col[1]*er*0.04, n2, (er*(0.95 if not fem else 0.85), er*0.14, er*thick), (-0.09 if pid in ('rick', 'courtnee') else 0.06) if not fem else 0.2, sd)
        # ear
        earz = ez - c*0.10
        eh = bvh.ray_cast(hc + Vector((sd*5, b*0.12, earz)), Vector((-sd, 0, 0)))[0]
        Ps.ell(eh + Vector((sd*c*0.035, 0, 0)), (c*0.085, c*0.17, c*0.25), SK, 'Head', rot=Euler((0, sd*0.12, -sd*0.5)), seg=8, rings=5)
    # nose
    nz = ez - c*(0.30 if kid else 0.36); p, n = surf(0, nz)
    ns = c*(0.085 if kid else 0.105)*(0.9 if fem else 1.0)*(1.25 if pid in ('rick', 'courtnee') else 1.0)
    Ps.ell(p + Vector((0, -ns*0.15, 0)), (ns, ns*0.95, ns*0.9), SK, 'Head', seg=8, rings=5)
    # mouth: a smiling crescent that hugs the face, teeth in the top of it
    mz = ez - c*(0.62 if kid else 0.72); mw = a*(0.36 if kid else 0.38)*(0.88 if fem else 1.0); mh = c*(0.10 if kid else 0.09); smile = c*0.11
    sv, sf = unit_sphere(12, 6)
    def mouth(scale, hgt, up, out):
        V = []
        for q in sv:
            X = q[2]*mw*scale; Z = mz + smile*((q[2]*scale)**2) + up + q[0]*hgt*(1 - 0.75*q[2]*q[2]); pp, nn = surf(X, Z)
            V.append(pp + Vector((0, -out - 0.006*c*max(0, -q[1]) + 0.02*c*max(0, q[1]), 0)))
        return V
    Ps.add(mouth(1.0, mh, 0, 0.004*c), sf, 'Mouth', 'Head')
    Ps.add(mouth(0.84, mh*0.42, mh*0.30, 0.016*c), sf, 'White', 'Head')

    # ---- hair: blobs in head units (1 = half a head high), fused by a voxel remesh
    HP = Parts()
    def hl(pts):                                   # hairline: azimuth (0 front .. 180 back) -> height
        def f(az):
            for i in range(len(pts) - 1):
                if az <= pts[i + 1][0]: u = (az - pts[i][0])/(pts[i + 1][0] - pts[i][0]); return lerp(pts[i][1], pts[i + 1][1], sstep(u))
            return pts[-1][1]
        return f
    def cap(dst, line, thick, inside=None, below=False, soft=0.06, zmax=None):
        v, f = unit_sphere(48, 30); out = []
        for q in v:
            d = Vector(q); r = head_r(d); p = d*r; zn = p.z/c; az = math.degrees(math.atan2(abs(p.x), -p.y))
            k = sstep(((line(az) - zn) if below else (zn - line(az)))/soft + 0.5)
            if inside: k *= inside(p/c, az)
            out.append(hc + p*lerp(0.86, thick, k))
        dst.add(out, f, 'Hair', 'Head')
    def blob(x, y, z, rx, ry, rz, rot=None, dst=None):
        (dst or HP).ell(hc + Vector((x, y, z))*c, (rx*c, ry*c, rz*c), 'Hair', 'Head', rot=Euler([rad(k) for k in rot]) if rot else None, seg=12, rings=8)
    def chain(pts, r0, r1, n=None):
        n = n or len(pts)*3
        for i in range(n):
            u = i/(n - 1)*(len(pts) - 1); k = min(len(pts) - 2, int(u)); f = u - k
            p = Vector(pts[k]).lerp(Vector(pts[k + 1]), f); r = lerp(r0, r1, i/(n - 1)); blob(p.x, p.y, p.z, r, r, r)
    rnd = random.Random(7); st = P['style']; hair_tris = 1100; vox = c*0.075; ha = P['hx']; hsm = 3
    BE = Parts(); FZ = Parts()
    if st == 'crop':       # Rick: short, neat, a little lift at the front
        cap(HP, hl([(0, .60), (35, .58), (62, .36), (85, .16), (110, -.18), (140, -.46), (180, -.52)]), 1.055)
        blob(0, -.42, .86, .52, .40, .22); blob(.18, -.62, .80, .30, .22, .16, (20, 0, 10)); blob(-.2, -.6, .8, .3, .22, .16, (20, 0, -10)); blob(0, .1, .95, .5, .6, .16)
        hair_tris = 650
        # short full beard: along the jaw from ear to ear, a moustache, the mouth left free
        cap(BE, hl([(0, -.80), (16, -.76), (30, -.34), (50, -.26), (72, -.10), (88, .05), (96, -1.4), (180, -1.4)]), 1.07, below=True, soft=0.05)
        BE.ell(hc + Vector((0, -b*0.93, mz + c*0.215)), (a*0.36, c*0.10, c*0.075), 'Hair', 'Head', seg=10, rings=6)
        BE.ell(surf(0, -c*0.86)[0] + Vector((0, c*0.06, 0)), (a*0.40, c*0.20, c*0.20), 'Hair', 'Head', seg=10, rings=6)
    elif st == 'buzz':     # Uncle Courtnee: shaved sides (a thin fuzz), a short darker strip over the top
        cap(FZ, hl([(0, .62), (35, .60), (62, .38), (85, .18), (110, -.16), (140, -.44), (180, -.50)]), 1.022, soft=0.04)
        cap(HP, hl([(0, .60), (180, -.30)]), 1.065, inside=lambda p, az: sstep((0.36 - abs(p.x))/0.10 + 0.5), soft=0.05)
        hair_tris = 380
        BE.ell(surf(0, -c*0.84)[0] + Vector((0, c*0.03, 0)), (a*0.30, c*0.14, c*0.19), 'Hair', 'Head', seg=10, rings=6)       # goatee
    elif st == 'curly':    # Eli: short sides, a pile of dark curls on top that tumbles over the forehead
        cap(HP, hl([(0, .58), (35, .56), (62, .34), (85, .14), (110, -.20), (140, -.46), (180, -.52)]), 1.045)
        for i in range(46):
            th = math.acos(1 - rnd.uniform(0, 1)*0.94); ph = rnd.uniform(0, 2*math.pi); r = rnd.uniform(.17, .22)
            blob(math.sin(th)*math.cos(ph)*.74, math.sin(th)*math.sin(ph)*.82 - .04, .70 + math.cos(th)*.34, r, r, r)
        for i in range(7): x = -0.5 + i/6.0; blob(x*1.0, -.78 + abs(x)*0.30, .66 + rnd.uniform(-.04, .08), .18, .18, .18)
        hsm = 1
        hair_tris = 1700; vox = c*0.05
    elif st == 'bowl':     # Felix: a straight sandy fringe, hair over the top of the ears, rounded at the back
        cap(HP, hl([(0, .34), (40, .32), (58, .12), (80, -.10), (104, -.26), (140, -.52), (180, -.58)]), 1.10)
        blob(0, .08, .30, ha*1.10, 1.02, .86)
        for i in range(7):
            x = (i - 3)/3.0; blob(x*0.62, -.86 + x*x*0.20, .44, .17, .13, .22, (12, 0, x*-18))
        blob(.3, -.5, .92, .34, .3, .16, (0, 0, 20)); blob(-.2, -.2, 1.0, .4, .4, .14); blob(0, .5, .86, .4, .34, .2)
        hair_tris = 800
    elif st == 'tousled':  # Oliver: a boy's tousled wavy mop, swept across the forehead, off the collar, ears peeking out
        cap(HP, hl([(0, .58), (30, .54), (55, .38), (76, .22), (100, -.10), (135, -.40), (180, -.48)]), 1.06)
        blob(0, .02, .52, .80, .88, .54)
        # the fringe, swept across the forehead to his left, and the lifted quiff above it
        for i, (x, z, rz) in enumerate([(-.56, .56, 34), (-.28, .64, 26), (.02, .68, 18), (.30, .66, 8), (.56, .56, -14)]):
            blob(x, -.80 + abs(x)*0.24, z, .25, .16, .15, (14, rz, 0))
        blob(-.26, -.50, .96, .36, .30, .17, (0, 22, 0)); blob(.24, -.44, 1.0, .34, .30, .17, (0, -12, 0)); blob(.56, -.14, .86, .24, .32, .17, (0, -34, 0))
        blob(-.54, -.02, .88, .26, .32, .17, (0, 34, 0)); blob(.02, .10, 1.05, .36, .36, .13); blob(-.22, .52, .90, .30, .30, .17); blob(.34, .48, .88, .30, .30, .17)
        # short tufts that flick out above the ears and at the back; the ears and the neck stay clear
        for sd in (1, -1):
            blob(sd*ha*0.99, -.20, .50, .14, .24, .17, (0, sd*-26, 0)); blob(sd*ha*1.0, .18, .40, .14, .22, .17, (0, sd*-30, 0)); blob(sd*ha*.84, .56, .16, .18, .18, .17, (0, sd*-20, 0))
            blob(sd*.50, .88, -.12, .18, .13, .15, (-34, 0, 0))
        blob(0, .97, -.16, .20, .13, .15, (-34, 0, 0)); blob(.26, .92, .26, .2, .14, .2); blob(-.3, .9, .34, .2, .14, .2)
        hair_tris = 1300; vox = c*0.065
    elif st in ('wavy', 'long'):
        wavy = st == 'wavy'
        cap(HP, hl([(0, .60), (28, .52), (46, .20), (60, -.36), (78, -1.2), (180, -1.2)]), 1.07)
        blob(0, .18, .34, ha*1.03, .93, .74)
        if wavy:      # Karah: long waves, parted in the middle, down to the middle of her back
            for sd in (1, -1):
                blob(sd*.46, -.58, .66, .34, .13, .18, (0, sd*34, 0))
                chain([(sd*ha*1.0, -.12, .16), (sd*ha*1.16, -.06, -.34), (sd*ha*0.98, .04, -.84), (sd*ha*1.20, .30, -1.30), (sd*ha*1.02, .52, -1.78), (sd*ha*1.22, .56, -2.24), (sd*ha*1.04, .56, -2.66)], .25, .19, 13)
                chain([(sd*.50, .84, -.3), (sd*.66, .90, -.9), (sd*.42, .88, -1.4), (sd*.66, .86, -1.9), (sd*.44, .82, -2.4), (sd*.56, .78, -2.84)], .27, .2, 11)
            chain([(0, .98, -.3), (.14, 1.0, -.9), (-.12, .96, -1.5), (.12, .92, -2.1), (-.06, .86, -2.6), (0, .8, -2.96)], .28, .2, 11)
            blob(0, .58, -1.0, ha*0.96, .30, 1.1); blob(0, .56, -2.0, ha*0.98, .26, .84)
            hair_tris = 1800; vox = c*0.06; hsm = 2
        else:         # Laurel: straighter, swept from a side part, to just past the shoulders with the ends turned out
            blob(-.36, -.60, .68, .42, .13, .18, (0, -28, 0)); blob(.52, -.56, .62, .30, .13, .18, (0, 36, 0)); blob(-.2, -.2, .98, .5, .5, .14, (0, 8, 0))
            for sd in (1, -1):
                blob(sd*ha*1.0, -.06, -.40, .19, .40, .80); blob(sd*ha*0.98, .34, -.70, .22, .40, 1.0)
                blob(sd*ha*1.10, .26, -1.50, .20, .34, .20, (0, sd*-34, 0)); blob(sd*.52, .72, -1.56, .34, .24, .30)
            blob(0, .62, -.9, ha*0.98, .30, .95); blob(0, .74, -1.62, ha*0.9, .22, .30)
            hair_tris = 1300
    # fuse, thin, drop what is hidden in the skull
    def fuse(src, mat, tris, weights, voxel, sm=3):
        if not src.v: return
        V, F = remesh(src.v, src.f, voxel, sm, tris*1.5)
        ins = []
        for p in V:
            d = p - hc; ins.append(d.length < 0.96*head_r(d) if d.length > 1e-6 else True)
        F = [f for f in F if not all(ins[i] for i in f)]
        used = sorted(set(i for f in F for i in f)); mp = {o: n for n, o in enumerate(used)}
        Ps.add([V[i] for i in used], [tuple(mp[i] for i in f) for f in F], mat, weights)
    def hw_(p):
        if p.z > B - 0.01*H: return {'Head': 1}
        k = clamp((B - 0.01*H - p.z)/(0.18*H)); return {'Head': 1 - 0.85*k, 'Chest': 0.85*k}
    fuse(HP, 'Hair', hair_tris, hw_, vox, hsm)
    fuse(FZ, 'Fuzz', 420, 'Head', c*0.05)
    fuse(BE, 'Beard', 420 if st == 'crop' else 160, 'Head', c*0.055)

    # ---- little extras
    if P.get('scarf'):   # a neckerchief: a soft ring round the neck with a point on the chest
        zs = B - 0.018*H; w = {'Chest': .6, 'Neck': .4}
        Ps.torus((0, 0.004*H, zs), (nr*1.5, nr*1.42), 0.021*H, AC, w, seg=14, sides=6, tilt=0.25)
        def tri(q, p):
            k = clamp(0.5 - p.z*0.5); q.x *= 1 - 0.85*k; return q
        Ps.ell((0, -td*0.74, zs - 0.050*H), (0.066*H, 0.018*H, 0.060*H), AC, 'Chest', rot=Euler((rad(-16), 0, 0)), seg=8, rings=5, fn=tri)
    if pid == 'courtnee':
        for sd in (1, -1): Ps.ell(hc + Vector((sd*a*1.02, b*0.10, ez - c*0.34)), (c*0.055, c*0.055, c*0.055), 'Earring', 'Head', seg=6, rings=4)
    if pid == 'laurel':
        for sd in (1, -1): Ps.torus(hc + Vector((sd*a*1.0, -b*0.02, ez - c*0.50)), (c*0.004, c*0.11), c*0.022, 'Earring', 'Head', seg=10, sides=4, fn=lambda p: Vector((p.x, p.y, p.y*0 + p.z)) )

    # ---- to Blender: mesh, materials, armature, weights
    cols = dict(Skin=P['skin'], Hair=P['hair'], Shirt=P['shirt'], Sleeve=P['sleeve'] or P['skin'], Pants=P['pants'], Leg=P['leg'] or P['pants'], Shoes=P['shoes'],
                Accent=P['accent'], Eye=P['eye'], Mouth='#8c2f2c', White='#ffffff', Brow=P['brow'], Beard=P.get('beard', '#000000'), Fuzz=P.get('fuzz', '#000000'),
                Earring='#e2b33c' if pid == 'laurel' else '#1c1c20', Belt=P.get('beltc', '#5a3a22'), Hand=P['skin'])
    names = [n for n in ('Skin', 'Hair', 'Shirt', 'Sleeve', 'Pants', 'Leg', 'Shoes', 'Accent', 'Eye', 'Mouth', 'White', 'Brow', 'Beard', 'Fuzz', 'Earring', 'Belt', 'Hand') if n in set(Ps.m)]
    me = bpy.data.meshes.new(pid.capitalize() + 'Mesh'); me.from_pydata([tuple(v) for v in Ps.v], [], Ps.f)
    for n in names:
        m = bpy.data.materials.new(n); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
        hx = cols[n].lstrip('#'); rgb = [int(hx[i:i + 2], 16)/255 for i in (0, 2, 4)]; lin = [((v + 0.055)/1.055)**2.4 if v > 0.04045 else v/12.92 for v in rgb]
        bs.inputs['Base Color'].default_value = (lin[0], lin[1], lin[2], 1); bs.inputs['Roughness'].default_value = 1.0; bs.inputs['Metallic'].default_value = 0.0
        m.diffuse_color = (lin[0], lin[1], lin[2], 1); me.materials.append(m)
    for i, p in enumerate(me.polygons): p.material_index = names.index(Ps.m[i]); p.use_smooth = True
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
    ob = bpy.data.objects.new(pid.capitalize() + 'Body', me); bpy.context.scene.collection.objects.link(ob)
    arm = bpy.data.armatures.new(pid.capitalize() + 'Rig'); ao = bpy.data.objects.new(pid.capitalize(), arm); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    for n in BONES:
        eb = arm.edit_bones.new(n); eb.head = J[n]; eb.tail = J[n] + Vector((0, 0, 0.06*H)); eb.roll = 0
    for n in BONES:
        if n in PARENT: arm.edit_bones[n].parent = arm.edit_bones[PARENT[n]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for n in BONES: ob.vertex_groups.new(name=n)
    for i, w in enumerate(Ps.w):
        tot = sum(w.values())
        for k, v in w.items():
            if v > 0: ob.vertex_groups[k].add([i], v/tot, 'REPLACE')
    ob.parent = ao; md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = ao
    for pb in ao.pose.bones: pb.rotation_mode = 'QUATERNION'
    # facts for games (model space: y up, z forward, metres), written as glTF extras on the root
    hair_top = max(v.z for v, m in zip(Ps.v, [None]*len(Ps.v)))
    info = dict(id=pid, height=round(H, 3), headCenterY=round(hc.z, 3), headRadius=round(c, 3), headHalfWidth=round(a, 3), headTopY=round(H, 3), hairTopY=round(hair_top, 3),
                headJointY=round(J['Head'].z, 3), eyeY=round(hc.z + ez, 3), faceZ=round(-(surf(0, ez)[0].y), 3), chinY=round(B, 3),
                shoulderY=round(zsj, 3), hipY=round(J['Hips'].z, 3), kneeY=round(J['LowerLeg.L'].z, 3))
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    return ao, ob, info, dict(H=H, J=J, t=t, td=td, tris=tris, hw=hw)

# ------------------------------------------------------------------------------------------------ animation
def mirror(pose):
    out = {}
    for k, v in pose.items():
        if k == 'loc': out[k] = (-v[0], v[1], v[2]); continue
        n = k[:-2] + ('.R' if k.endswith('.L') else '.L') if k[-2:] in ('.L', '.R') else k
        out[n] = (v[0], -v[1], -v[2])
    return out
def both(pose):   # give .L entries, get the .R ones mirrored too
    out = dict(pose)
    for k, v in pose.items():
        if k.endswith('.L') and (k[:-2] + '.R') not in pose: out[k[:-2] + '.R'] = (v[0], -v[1], -v[2])
    return out
def mix(*poses):
    out = {}
    for p in poses: out.update(p)
    return out

def make_action(ao, name, keys):
    act = bpy.data.actions.new(name); ao.animation_data_create(); ao.animation_data.action = act; prev = {}
    for fr, pose in keys:
        for pb in ao.pose.bones:
            e = pose.get(pb.name, (0, 0, 0)); q = Euler((rad(e[0]), rad(e[1]), rad(e[2])), 'XYZ').to_quaternion()
            Mr = pb.bone.matrix_local.to_3x3(); ax = Mr.transposed() @ Vector((q.x, q.y, q.z)); ql = Quaternion((q.w, ax.x, ax.y, ax.z))
            if pb.name in prev and prev[pb.name].dot(ql) < 0: ql.negate()
            prev[pb.name] = ql.copy(); pb.rotation_quaternion = ql; pb.keyframe_insert('rotation_quaternion', frame=fr)
            if pb.name == 'Hips':
                l = Vector(pose.get('loc', (0, 0, 0))); pb.location = Mr.transposed() @ l; pb.keyframe_insert('location', frame=fr)
    act.use_fake_user = True; act['frames'] = keys[-1][0]
    return act

def animations(ao, X):
    H = X['H']; J = X['J']; A = []
    thigh = (J['UpperLeg.L'] - J['LowerLeg.L']).length; shin = (J['LowerLeg.L'] - J['Foot.L']).length
    ARM = both({'UpperArm.L': (0, 13, 0), 'LowerArm.L': (-10, 0, 0)})             # arms hanging naturally
    idle = ARM
    A.append(('Idle', [(0, idle), (24, mix(ARM, both({'UpperArm.L': (0, 10, 0), 'LowerArm.L': (-13, 0, 0)}), {'Chest': (-2.5, 0, 0), 'Spine': (1, 0, 0), 'Head': (-1.5, 0, 2), 'loc': (0, 0, -0.003*H)})), (48, idle)]))
    # walk
    c0 = {'UpperLeg.L': (-27, 0, 0), 'LowerLeg.L': (6, 0, 0), 'Foot.L': (-8, 0, 0), 'UpperLeg.R': (20, 0, 0), 'LowerLeg.R': (22, 0, 0), 'Foot.R': (14, 0, 0),
          'UpperArm.L': (22, 12, 0), 'LowerArm.L': (-12, 0, 0), 'UpperArm.R': (-24, -12, 0), 'LowerArm.R': (-26, 0, 0),
          'Hips': (0, 0, -6), 'Chest': (2, 0, 10), 'Head': (0, 0, -4), 'loc': (0, 0, -0.012*H)}
    p0 = {'UpperLeg.L': (-4, 0, 0), 'LowerLeg.L': (4, 0, 0), 'UpperLeg.R': (-14, 0, 0), 'LowerLeg.R': (58, 0, 0), 'Foot.R': (10, 0, 0),
          'UpperArm.L': (2, 12, 0), 'LowerArm.L': (-14, 0, 0), 'UpperArm.R': (-2, -12, 0), 'LowerArm.R': (-14, 0, 0), 'Chest': (2, 0, 0), 'loc': (0, 0, 0.004*H)}
    A.append(('Walk', [(0, c0), (6, p0), (12, mirror(c0)), (18, mirror(p0)), (24, c0)]))
    # run
    r0 = {'UpperLeg.L': (-52, 0, 0), 'LowerLeg.L': (42, 0, 0), 'Foot.L': (-5, 0, 0), 'UpperLeg.R': (28, 0, 0), 'LowerLeg.R': (62, 0, 0), 'Foot.R': (25, 0, 0),
          'UpperArm.L': (42, 8, 0), 'LowerArm.L': (-72, 0, 0), 'UpperArm.R': (-46, -8, 0), 'LowerArm.R': (-88, 0, 0),
          'Hips': (10, 0, -8), 'Spine': (5, 0, 0), 'Chest': (3, 0, 14), 'Head': (-8, 0, -6), 'loc': (0, 0, 0.012*H)}
    r1 = {'UpperLeg.L': (-16, 0, 0), 'LowerLeg.L': (26, 0, 0), 'Foot.L': (-6, 0, 0), 'UpperLeg.R': (-8, 0, 0), 'LowerLeg.R': (104, 0, 0), 'Foot.R': (20, 0, 0),
          'UpperArm.L': (8, 8, 0), 'LowerArm.L': (-78, 0, 0), 'UpperArm.R': (-10, -8, 0), 'LowerArm.R': (-80, 0, 0),
          'Hips': (10, 0, 0), 'Spine': (5, 0, 0), 'Chest': (3, 0, 0), 'Head': (-8, 0, 0), 'loc': (0, 0, -0.022*H)}
    A.append(('Run', [(0, r0), (4, r1), (8, mirror(r0)), (12, mirror(r1)), (16, r0)]))
    # jump (the game moves the model up and down; the clip only crouches, stretches and tucks)
    cr = mix(both({'UpperLeg.L': (-46, 0, 0), 'LowerLeg.L': (84, 0, 0), 'Foot.L': (-38, 0, 0), 'UpperArm.L': (34, 10, 0), 'LowerArm.L': (-20, 0, 0)}), {'Spine': (14, 0, 0), 'Chest': (8, 0, 0), 'Head': (-12, 0, 0), 'loc': (0, 0.01*H, -(thigh*(1 - math.cos(rad(46))) + shin*(1 - math.cos(rad(38))))*0.98)})
    up = mix(both({'UpperLeg.L': (4, 0, 0), 'LowerLeg.L': (6, 0, 0), 'Foot.L': (32, 0, 0), 'UpperArm.L': (-10, -128, 0), 'LowerArm.L': (0, -12, 0)}), {'Spine': (-5, 0, 0), 'Head': (-8, 0, 0)})
    tuck = mix(both({'UpperLeg.L': (-38, -6, 0), 'LowerLeg.L': (62, 0, 0), 'Foot.L': (10, 0, 0), 'UpperArm.L': (-10, -112, 0), 'LowerArm.L': (0, -28, 0)}), {'Spine': (4, 0, 0)})
    A.append(('Jump', [(0, idle), (4, cr), (8, up), (13, tuck), (17, up), (20, cr), (24, idle)]))
    # sit on a bench: feet on the ground, hands on the knees
    sit = mix(both({'UpperLeg.L': (-86, -5, 0), 'LowerLeg.L': (84, 0, 0), 'Foot.L': (2, 0, 0), 'UpperArm.L': (-22, 14, 0), 'LowerArm.L': (-40, 0, -10)}), {'loc': (0, 0.0, -thigh*0.93)})
    sit2 = mix(sit, {'Chest': (-2.5, 0, 0), 'Head': (-1.5, 0, -2)})
    A.append(('Sit', [(0, sit), (24, sit2), (48, sit)]))
    # drive: sitting low with the legs out in front, hands on a wheel
    seat = J['UpperLeg.L'].z - X['td']*0.92
    def drv(k):   # k: -1 .. 1 a little steering wiggle
        return mix(both({'UpperLeg.L': (-84, -7, 0), 'LowerLeg.L': (22, 0, 0), 'Foot.L': (30, 0, 0)}),
                   {'UpperArm.L': (-52 - k*9, 10, 0), 'LowerArm.L': (-42, 0, -24), 'UpperArm.R': (-52 + k*9, -10, 0), 'LowerArm.R': (-42, 0, 24),
                    'Hand.L': (-20, 0, 0), 'Hand.R': (-20, 0, 0),
                    'Spine': (-4, 0, 0), 'Chest': (6, k*3, 0), 'Head': (-2, k*-3, 0), 'loc': (0, 0, -seat)})
    A.append(('Drive', [(0, drv(0)), (6, drv(1)), (12, drv(0)), (18, drv(-1)), (24, drv(0))]))
    # cheer
    ch0 = mix(both({'UpperArm.L': (-8, -132, 0), 'LowerArm.L': (0, -14, 0), 'UpperLeg.L': (0, -3, 0)}), {'Head': (-10, 0, 0), 'Chest': (-4, 0, 0), 'loc': (0, 0, 0.02*H)})
    ch1 = mix(both({'UpperArm.L': (-14, -100, 0), 'LowerArm.L': (0, -58, 0), 'UpperLeg.L': (-24, -3, 0), 'LowerLeg.L': (46, 0, 0), 'Foot.L': (-22, 0, 0)}), {'Head': (2, 0, 0), 'Chest': (3, 0, 0), 'loc': (0, 0, -(thigh*(1 - math.cos(rad(24))) + shin*(1 - math.cos(rad(22)))))})
    A.append(('Cheer', [(0, ch0), (7, ch1), (14, ch0)]))
    # sad
    sd0 = mix(both({'UpperArm.L': (-6, 17, 0), 'LowerArm.L': (-4, 0, 0)}), {'Spine': (10, 0, 0), 'Chest': (12, 0, 0), 'Neck': (14, 0, 0), 'Head': (18, 0, 6)})
    sd1 = mix(both({'UpperArm.L': (-4, 17, 0), 'LowerArm.L': (-4, 0, 0)}), {'Spine': (11, 0, 0), 'Chest': (14, 0, 0), 'Neck': (15, 0, 0), 'Head': (20, 0, -6), 'loc': (0, 0, -0.004*H)})
    A.append(('Sad', [(0, sd0), (30, sd1), (60, sd0)]))
    # wave with the right hand
    wv = lambda k: mix(ARM, {'UpperArm.R': (-10, 96, 0), 'LowerArm.R': (0, 40 + k*24, 0), 'Hand.R': (0, k*14, 0), 'Head': (0, 4, -4), 'Chest': (0, -2, 0)})
    A.append(('Wave', [(0, wv(1)), (6, wv(-1)), (12, wv(1)), (18, wv(-1)), (24, wv(1))]))
    # talk: easy hand gestures and little nods
    t0 = mix(ARM, {'UpperArm.L': (-16, 10, 0), 'LowerArm.L': (-78, 0, -10), 'Hand.L': (0, 0, -20), 'UpperArm.R': (-8, -12, 0), 'LowerArm.R': (-40, 0, 16), 'Head': (4, 0, 5), 'Chest': (0, 0, 3)})
    t1 = mix(ARM, {'UpperArm.L': (-8, 12, 0), 'LowerArm.L': (-44, 0, -16), 'UpperArm.R': (-18, -10, 0), 'LowerArm.R': (-80, 0, 10), 'Hand.R': (0, 0, 20), 'Head': (-2, 0, -5), 'Chest': (0, 0, -3)})
    A.append(('Talk', [(0, t0), (9, mix(t0, {'Head': (-3, 0, 3)})), (18, t1), (27, mix(t1, {'Head': (4, 0, -3)})), (36, t0)]))
    # play: strumming something held at the hip (left hand out on the neck, right hand strums)
    pl = lambda k: {'UpperLeg.L': (0, -7, 0), 'UpperLeg.R': (0, 7, 0), 'UpperArm.L': (-22, -42, 0), 'LowerArm.L': (-62, 0, -8), 'Hand.L': (0, 0, -20),
                    'UpperArm.R': (4, -4, 0), 'LowerArm.R': (-58 - k*16, 0, 46), 'Hand.R': (-k*14, 0, 20), 'Chest': (3, k*2, -6), 'Head': (4 + k*3, 0, 8), 'loc': (0, 0, -0.004*H*(1 + k))}
    A.append(('Play', [(0, pl(1)), (4, pl(-1)), (8, pl(1)), (12, pl(-1)), (16, pl(1))]))
    # fall: flailing in the air
    f0 = {'UpperArm.L': (-20, -118, 0), 'LowerArm.L': (0, -30, 0), 'UpperArm.R': (10, 96, 0), 'LowerArm.R': (0, 40, 0), 'UpperLeg.L': (-34, -10, 0), 'LowerLeg.L': (50, 0, 0),
          'UpperLeg.R': (16, 10, 0), 'LowerLeg.R': (30, 0, 0), 'Spine': (-8, 0, 0), 'Chest': (-6, 0, 8), 'Head': (-12, 0, 0)}
    A.append(('Fall', [(0, f0), (6, mirror(f0)), (12, f0)]))
    acts = [make_action(ao, n, k) for n, k in A]
    return acts

# ------------------------------------------------------------------------------------------------ pictures
def setup_render(w, h):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 12; s.cycles.use_denoising = False; s.cycles.device = 'CPU'
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.render.film_transparent = False
    s.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.66, 0.72, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0; s.world = wd
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.4; sun.angle = 0.3; so = bpy.data.objects.new('sun', sun); so.rotation_euler = (rad(50), 0, rad(-30)); s.collection.objects.link(so)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); s.collection.objects.link(co); s.camera = co
    return co
def shot(co, path, yaw, centre, scale, pitch=8):
    co.data.ortho_scale = scale
    d = Vector((math.sin(rad(yaw))*math.cos(rad(pitch)), -math.cos(rad(yaw))*math.cos(rad(pitch)), math.sin(rad(pitch))))
    co.location = Vector(centre) + d*6; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)

# ------------------------------------------------------------------------------------------------ main
def run(pid):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS
    ao, ob, info, X = build(pid)
    acts = animations(ao, X)
    H = X['H']
    # where things are when driving and sitting (for games that put a wheel in the hands or a seat under the bottom)
    def at(act, fr):
        ao.animation_data.action = act; bpy.context.scene.frame_set(fr); bpy.context.view_layer.update()
        return {n: (ao.matrix_world @ ao.pose.bones[n].matrix).translation.copy() for n in BONES}
    A = {a.name: a for a in acts}
    d = at(A['Drive'], 0); g = (d['Hand.L'] + d['Hand.R'])/2
    info['driveGrip'] = [round(g.x, 3), round(g.z - 0.02*H, 3), round(-g.y + 0.03*H, 3)]; info['driveHeadY'] = round(d['Head'].z + (info['headCenterY'] - info['headJointY']), 3)
    info['driveHipY'] = round(d['Hips'].z, 3)
    s_ = at(A['Sit'], 0); info['sitSeatY'] = round(s_['UpperLeg.L'].z - X['td']*0.92, 3); info['tris'] = X['tris']
    ao['mack'] = json.dumps(info)
    print('PERSON', pid, 'tris', X['tris'], info)
    if PREVIEW:
        os.makedirs(PREVIEW, exist_ok=True); k_ = int(os.environ.get('MACK_PV_SCALE', '1')); co = setup_render(300*k_, 400*k_)
        ao.animation_data.action = None
        for pb in ao.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
        bpy.context.scene.frame_set(0)
        for nm, yaw in (('front', 0), ('q', 38), ('side', 90), ('back', 180)): shot(co, os.path.join(PREVIEW, pid + '_' + nm + '.png'), yaw, (0, 0, H*0.5), H*1.12)
        hcy = info['headCenterY']
        for nm, yaw in (('hfront', 0), ('hq', 38), ('hside', 90), ('hback', 150)): shot(co, os.path.join(PREVIEW, pid + '_' + nm + '.png'), yaw, (0, 0, hcy - 0.02*H), H/ (3.0 if H > 1.5 else 2.4))
        for nm, fr in (('Run', 0), ('Run', 4), ('Drive', 0), ('Play', 0), ('Cheer', 0), ('Sit', 0), ('Wave', 0), ('Walk', 0), ('Jump', 4), ('Sad', 0), ('Talk', 0), ('Fall', 0)):
            at(A[nm], fr); shot(co, os.path.join(PREVIEW, pid + '_a_' + nm + str(fr) + '.png'), 50, (0, 0, H*0.5), H*1.3)
    if NOEXPORT: return
    # every action on its own NLA track, so the exporter writes them all as clips
    ao.animation_data.action = None
    for pb in ao.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    for a in acts:
        tr = ao.animation_data.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, 0, a); st.name = a.name
    bpy.context.scene.frame_set(0)
    for o in bpy.context.scene.objects: o.select_set(o in (ao, ob))
    bpy.context.view_layer.objects.active = ao
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, pid + '.glb'), export_format='GLB', use_selection=True, export_texcoords=False, export_normals=True,
        export_materials='EXPORT', export_colors=False, export_skins=True, export_animations=True, export_animation_mode='ACTIONS', export_nla_strips=True,
        export_frame_step=2, export_force_sampling=True, export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False,
        export_extras=True, export_yup=True, export_morph=False, export_all_influences=False, export_cameras=False, export_lights=False, export_apply=False)
    print('WROTE', pid, os.path.getsize(os.path.join(OUT, pid + '.glb')))

# ------------------------------------------------------------------------------------------------ smaller files
def shrink(path):
    # rewrite the .glb with skin weights as bytes and normals as signed bytes (KHR_mesh_quantization): about a quarter smaller
    import struct
    raw = open(path, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; js = json.loads(raw[20:20 + jl]); bl = struct.unpack('<I', raw[20 + jl:24 + jl])[0]; bin_ = raw[28 + jl:28 + jl + bl]
    acc = js['accessors']; bvs = js['bufferViews']; data = [bin_[b.get('byteOffset', 0):b.get('byteOffset', 0) + b['byteLength']] for b in bvs]
    done = set()
    for m in js['meshes']:
        for pr in m['primitives']:
            for key in ('NORMAL', 'WEIGHTS_0'):
                ai = pr['attributes'].get(key)
                if ai is None or ai in done or acc[ai]['componentType'] != 5126: continue
                done.add(ai); a = acc[ai]; n = a['count']; k = 3 if key == 'NORMAL' else 4; bv = a['bufferView']
                f = struct.unpack('<%df' % (n*k), data[bv][a.get('byteOffset', 0):a.get('byteOffset', 0) + n*k*4]); out = bytearray()
                for i in range(n):
                    v = f[i*k:i*k + k]
                    if key == 'NORMAL': out += struct.pack('<3bx', *[max(-127, min(127, int(round(x*127)))) for x in v])
                    else:
                        q = [int(round(x*255)) for x in v]; q[q.index(max(q))] += 255 - sum(q); out += struct.pack('<4B', *q)
                data[bv] = bytes(out); a['componentType'] = 5120 if key == 'NORMAL' else 5121; a['normalized'] = True; a.pop('min', None); a.pop('max', None); a['byteOffset'] = 0
                if key == 'NORMAL': bvs[bv]['byteStride'] = 4
    js.setdefault('extensionsUsed', []); js.setdefault('extensionsRequired', [])
    for l in (js['extensionsUsed'], js['extensionsRequired']):
        if 'KHR_mesh_quantization' not in l: l.append('KHR_mesh_quantization')
    for a in acc:   # the min/max of animation and skin accessors are not needed
        if a.get('type') != 'VEC3' or 'min' not in a or a['componentType'] != 5126 or len(a['min']) != 3: a.pop('min', None) if a.get('type') != 'SCALAR' else None
    blob = bytearray()
    for b, d in zip(bvs, data):
        while len(blob) % 4: blob.append(0)
        b['byteOffset'] = len(blob); b['byteLength'] = len(d); blob += d
    while len(blob) % 4: blob.append(0)
    js['buffers'][0]['byteLength'] = len(blob)
    jb = json.dumps(js, separators=(',', ':')).encode()
    while len(jb) % 4: jb += b' '
    out = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(jb) + 8 + len(blob)) + struct.pack('<I4s', len(jb), b'JSON') + jb + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob)
    open(path, 'wb').write(out)
    return len(raw), len(out)

def pack():
    # pack.js: the same files as base64, for games opened straight from the disk (file://), where fetch is blocked
    import base64
    parts = []
    for pid in ORDER:
        f = os.path.join(OUT, pid + '.glb')
        if os.path.exists(f): parts.append('"%s.glb":"%s"' % (pid, base64.b64encode(open(f, 'rb').read()).decode()))
    open(os.path.join(OUT, 'pack.js'), 'w').write('// made by tools/build_people.py: the family .glb files as base64, for file://\n(function(p){var w=window;w.MackModelsPack=w.MackModelsPack||{};for(var k in p)w.MackModelsPack[k]=p[k];})({\n' + ',\n'.join(parts) + '\n});\n')

for pid in (argv or ORDER):
    run(pid)
    if not NOEXPORT: print('SHRUNK', pid, shrink(os.path.join(OUT, pid + '.glb')))
if not NOEXPORT: pack()
