# Eli: Run for the Planet - builds the alien runners with Blender.
#
#   blender -b --python tools/build_aliens.py                       (all of them, into ../models, plus pack.js)
#   blender -b --python tools/build_aliens.py -- vex thudd          (just these; pack.js is rewritten from what is there)
#   blender -b --python tools/build_aliens.py -- gear               (the locker headgear, models/gear.glb)
#   blender -b --python tools/build_aliens.py -- --preview /tmp/x   (also render look-at-me pictures with Cycles)
#   blender -b --python tools/build_aliens.py -- --noexport --preview /tmp/x
#
# Blender 4.0. Every alien is one skinned mesh with its colours painted on the corners (one material, so one draw
# call in the game), its own skeleton and the clips  Idle Run Jump Slide Fall Cheer Sad Ready.
# Everything below is written in game axes: y up, z forward (out of the face), x the runner's left, metres, feet on
# y = 0. Pose angles are degrees about those axes: +x leans a spine forward and swings a hanging limb back,
# +y turns to the left, +z lifts the left side. The game loads the files with MackModels.loadGLB (js/models.js).
import bpy, bmesh, math, sys, os, json, struct, base64
from mathutils import Vector, Euler, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'models')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = None
if '--preview' in argv:
    i = argv.index('--preview'); PREVIEW = argv[i + 1]; del argv[i:i + 2]
NOEXPORT = '--noexport' in argv
if NOEXPORT: argv.remove('--noexport')
FPS = 24
ORDER = ['skitter', 'glacia', 'vex', 'thudd', 'zoom', 'zigzag', 'crew']
SASH = '#6a32b8'; GOLD = '#f2c230'; DARK = '#1c1c24'; WHITE = '#ffffff'

def rad(d): return d*math.pi/180
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def V(*a): return Vector(a[0]) if len(a) == 1 else Vector(a)
def rot(e): return Euler((rad(e[0]), rad(e[1]), rad(e[2])), 'XYZ').to_matrix()

# ------------------------------------------------------------------------------------------------ mesh bits
class Parts:
    def __init__(self): self.v = []; self.f = []; self.c = []; self.w = []; self.flat = []
    def grow(self, i0, pivot, k):   # make everything added since i0 bigger about a point
        pivot = Vector(pivot)
        for i in range(i0, len(self.v)): self.v[i] = pivot + (self.v[i] - pivot)*k
    def add(self, verts, faces, col, w, flat=False):
        o = len(self.v)
        for i, p in enumerate(verts):
            p = Vector(p); self.v.append(p)
            ww = w(p) if callable(w) else (w[i] if isinstance(w, list) else w)
            self.w.append(ww if isinstance(ww, dict) else {ww: 1.0})
        for i, fc in enumerate(faces):
            self.f.append(tuple(o + k for k in fc)); self.c.append(col[i] if isinstance(col, list) else col); self.flat.append(flat)
    # an ellipsoid; fn(q, unit) can bend it
    def ell(self, c, r, col, w, e=None, seg=12, rings=8, flat=False, fn=None):
        if not isinstance(r, (tuple, list)): r = (r, r, r)
        vs = [(0, 1, 0)]; f = []
        for k in range(1, rings):
            th = math.pi*k/rings
            for s in range(seg):
                ph = 2*math.pi*s/seg; vs.append((math.sin(th)*math.cos(ph), math.cos(th), math.sin(th)*math.sin(ph)))
        vs.append((0, -1, 0)); last = len(vs) - 1
        for s in range(seg): f.append((0, 1 + s, 1 + (s + 1) % seg))
        for k in range(rings - 2):
            a = 1 + k*seg; b = a + seg
            for s in range(seg): f.append((a + s, b + s, b + (s + 1) % seg, a + (s + 1) % seg))
        a = 1 + (rings - 2)*seg
        for s in range(seg): f.append((last, a + (s + 1) % seg, a + s))
        R = rot(e) if e else None; c = Vector(c); out = []
        for p in vs:
            q = Vector((p[0]*r[0], p[1]*r[1], p[2]*r[2]))
            if fn: q = fn(q, Vector(p))
            if R: q = R @ q
            out.append(c + q)
        self.add(out, f, col, w, flat)
    # a tube through points; radii are numbers or (across, along the reference) pairs; ws is one weight per point
    def tube(self, pts, radii, col, ws, seg=8, ref=(0, 0, 1), flat=False, cols=None):
        n = len(pts); P = [Vector(p) for p in pts]; ref = Vector(ref); Vs = []; W = []; F = []; C = []
        if not isinstance(ws, list): ws = [ws]*n
        for i in range(n):
            t = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
            u = ref - t*ref.dot(t)
            if u.length < 1e-4: u = Vector((1, 0, 0)) - t*t.x
            u.normalize(); v = t.cross(u)
            r = radii[i] if isinstance(radii, list) else radii; ru, rv = r if isinstance(r, tuple) else (r, r)
            for s in range(seg):
                ph = 2*math.pi*s/seg; Vs.append(P[i] + v*ru*math.cos(ph) + u*rv*math.sin(ph)); W.append(ws[i])
        for i in range(n - 1):
            for s in range(seg):
                a = i*seg + s; b = i*seg + (s + 1) % seg; F.append((a, b, b + seg, a + seg)); C.append(cols[i] if cols else col)
        Vs.append(P[0]); W.append(ws[0]); c0 = len(Vs) - 1; Vs.append(P[-1]); W.append(ws[-1]); c1 = len(Vs) - 1
        for s in range(seg):
            F.append((c0, (s + 1) % seg, s)); C.append(cols[0] if cols else col)
            a = (n - 1)*seg; F.append((c1, a + s, a + (s + 1) % seg)); C.append(cols[-1] if cols else col)
        self.add(Vs, F, C, W, flat)
    # a spike from the middle of its base to its tip
    def cone(self, base, tip, r, col, w, seg=6, flat=True, squash=1.0, ref=(0, 0, 1)):
        base = Vector(base); tip = Vector(tip); t = (tip - base).normalized(); ref = Vector(ref)
        u = ref - t*ref.dot(t)
        if u.length < 1e-4: u = Vector((1, 0, 0)) - t*t.x
        u.normalize(); v = t.cross(u); Vs = [base + v*r*math.cos(2*math.pi*s/seg) + u*r*squash*math.sin(2*math.pi*s/seg) for s in range(seg)]
        Vs.append(tip); Vs.append(base); F = []
        for s in range(seg): F.append((s, (s + 1) % seg, seg)); F.append((seg + 1, (s + 1) % seg, s))
        self.add(Vs, F, col, w, flat)
    # a ring lying flat (round the y axis) before it is turned by e; R is (x radius, z radius)
    def torus(self, c, R, r, col, w, e=None, seg=16, sides=6, flat=False):
        if not isinstance(R, (tuple, list)): R = (R, R)
        Vs = []; F = []; c = Vector(c); M = rot(e) if e else None
        for i in range(seg):
            a = 2*math.pi*i/seg
            for j in range(sides):
                b = 2*math.pi*j/sides; p = Vector(((R[0] + r*math.cos(b))*math.cos(a), r*math.sin(b), (R[1] + r*math.cos(b))*math.sin(a)))
                Vs.append(c + (M @ p if M else p))
        for i in range(seg):
            for j in range(sides):
                a = i*sides + j; b = i*sides + (j + 1) % sides; i2 = ((i + 1) % seg)*sides; F.append((a, i2 + j, i2 + (j + 1) % sides, b))
        self.add(Vs, F, col, w, flat)
    def box(self, c, s, col, w, e=None, flat=True):
        M = rot(e) if e else None; c = Vector(c); Vs = []
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1):
                    p = Vector((x*s[0]/2, y*s[1]/2, z*s[2]/2)); Vs.append(c + (M @ p if M else p))
        self.add(Vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], col, w, flat)
    # an eye looking along +z (turned by e): white, coloured iris, dark pupil, a glint
    def eye(self, c, r, iris, w, e=None, white=WHITE, squash=0.5):
        M = rot(e) if e else rot((0, 0, 0)); c = Vector(c)
        self.ell(c, (r, r, r*squash), white, w, e, seg=10, rings=6)
        self.ell(c + M @ Vector((0, 0, r*squash*0.62)), (r*0.58, r*0.6, r*squash*0.55), iris, w, e, seg=10, rings=6)
        self.ell(c + M @ Vector((0, 0, r*squash*0.92)), (r*0.34, r*0.36, r*squash*0.4), DARK, w, e, seg=8, rings=4)
        self.ell(c + M @ Vector((r*0.2, r*0.22, r*squash*1.12)), (r*0.12, r*0.12, r*0.05), WHITE, w, e, seg=6, rings=4)
    def sash(self, c, R, w, tilt=32, r=0.022, medal=None):
        self.torus(c, R, r, SASH, w, (0, 0, tilt), seg=18, sides=5)
        for d in (1, -1): self.torus(Vector(c) + rot((0, 0, tilt)) @ Vector((0, d*r*0.95, 0)), (R[0] + r*0.5, R[1] + r*0.5), r*0.4, GOLD, w, (0, 0, tilt), seg=18, sides=4)
        if medal: self.ell(medal, (0.045, 0.045, 0.018), GOLD, w, seg=8, rings=4)

def lin(hx):
    hx = hx.lstrip('#'); rgb = [int(hx[i:i + 2], 16)/255 for i in (0, 2, 4)]
    return [((v + 0.055)/1.055)**2.4 if v > 0.04045 else v/12.92 for v in rgb]

def to_blender(name, Ps, bones):
    # bones: [(name, joint, parent or None)]; game axes -> Blender (x, -z, y)
    G = lambda p: Vector((p[0], -p[2], p[1]))
    me = bpy.data.meshes.new(name + 'Mesh'); me.from_pydata([tuple(G(v)) for v in Ps.v], [], Ps.f)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
    for i, p in enumerate(me.polygons): p.use_smooth = not Ps.flat[i]
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); cache = {}
    for p in me.polygons:
        hx = Ps.c[p.index]; c = cache.get(hx) or cache.setdefault(hx, lin(hx))
        for li in p.loop_indices: ca.data[li].color = (c[0], c[1], c[2], 1)
    me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0
    m = bpy.data.materials.new('Paint'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    cn = nt.nodes.new('ShaderNodeVertexColor'); cn.layer_name = 'Col'; nt.links.new(cn.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 1.0; bs.inputs['Metallic'].default_value = 0.0; me.materials.append(m)
    ob = bpy.data.objects.new(name + 'Body', me); bpy.context.scene.collection.objects.link(ob)
    arm = bpy.data.armatures.new(name + 'Rig'); ao = bpy.data.objects.new(name, arm); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    for n, j, par in bones:
        eb = arm.edit_bones.new(n); eb.head = G(j); eb.tail = G(j) + Vector((0, 0, 0.08)); eb.roll = 0
    for n, j, par in bones:
        if par: arm.edit_bones[n].parent = arm.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    for n, j, par in bones: ob.vertex_groups.new(name=n)
    for i, w in enumerate(Ps.w):
        tot = sum(w.values())
        for k, v in w.items():
            if v > 0: ob.vertex_groups[k].add([i], v/tot, 'REPLACE')
    ob.parent = ao; md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = ao
    for pb in ao.pose.bones: pb.rotation_mode = 'QUATERNION'
    return ao, ob, sum(len(p.vertices) - 2 for p in me.polygons)

# ------------------------------------------------------------------------------------------------ animation
def mirror(pose):
    out = {}
    for k, v in pose.items():
        pre, n = (k[:4], k[4:]) if k.startswith('loc:') else ('', k)
        n = n[:-2] + ('.R' if n.endswith('.L') else '.L') if n[-2:] in ('.L', '.R') else n
        out[pre + n] = (-v[0], v[1], v[2]) if pre else (v[0], -v[1], -v[2])
    return out
def both(pose):   # give .L entries, get the .R ones mirrored too
    out = dict(pose)
    for k, v in pose.items():
        if k.endswith('.L') and (k[:-2] + '.R') not in pose: out[k[:-2] + '.R'] = (-v[0], v[1], v[2]) if k.startswith('loc:') else (v[0], -v[1], -v[2])
    return out
def mix(*poses):
    out = {}
    for p in poses: out.update(p)
    return out

def make_action(ao, name, keys, locs):
    act = bpy.data.actions.new(name); ao.animation_data_create(); ao.animation_data.action = act; prev = {}
    for fr, pose in keys:
        for pb in ao.pose.bones:
            e = pose.get(pb.name, (0, 0, 0)); q = Euler((rad(e[0]), rad(e[1]), rad(e[2])), 'XYZ').to_quaternion()
            Mr = pb.bone.matrix_local.to_3x3(); ax = Mr.transposed() @ Vector((q.x, -q.z, q.y)); ql = Quaternion((q.w, ax.x, ax.y, ax.z))
            if pb.name in prev and prev[pb.name].dot(ql) < 0: ql.negate()
            prev[pb.name] = ql.copy(); pb.rotation_quaternion = ql; pb.keyframe_insert('rotation_quaternion', frame=fr)
            if pb.name in locs:
                l = pose.get('loc:' + pb.name, (0, 0, 0)); pb.location = Mr.transposed() @ Vector((l[0], -l[2], l[1])); pb.keyframe_insert('location', frame=fr)
    act.use_fake_user = True
    return act

# ------------------------------------------------------------------------------------------------ two-legged aliens
# S: hipY hipX thigh shin footH legR(3) sh(x, y) ua la armR(3) neck(joint y) and colours leg, arm (lists of 2: upper, lower)
def biped(Ps, S, extra_bones=()):
    hy = S['hipY']; hx = S['hipX']; kn = hy - S['thigh']; an = kn - S['shin']; sx, sy = S['sh']; el = sy - S['ua']; wr = el - S['la']
    B = [('Root', (0, hy, 0), None), ('Spine', (0, hy + (sy - hy)*0.45, 0), 'Root'), ('Head', (0, S['neck'], 0), 'Spine')]
    for sd, s in (('L', 1), ('R', -1)):
        B += [('ArmU.' + sd, (s*sx, sy, 0), 'Spine'), ('ArmL.' + sd, (s*sx, el, 0), 'ArmU.' + sd), ('LegU.' + sd, (s*hx, hy, 0), 'Root'), ('LegL.' + sd, (s*hx, kn, 0), 'LegU.' + sd)]
        lr = S['legR']; lc = S['legC']; U = 'LegU.' + sd; L = 'LegL.' + sd
        Ps.tube([(s*hx, hy + 0.02, 0), (s*hx, (hy + kn)/2, 0), (s*hx, kn + 0.03, 0), (s*hx, kn - 0.03, 0), (s*hx, (kn + an)/2, 0), (s*hx, an, 0)],
                [lr[0], (lr[0] + lr[1])/2, lr[1], lr[1], (lr[1] + lr[2])/2, lr[2]], None, [U, U, {U: .7, L: .3}, {U: .3, L: .7}, L, L], seg=S.get('seg', 8), cols=[lc[0], lc[0], lc[0], lc[1], lc[1], lc[1]])
        ar = S['armR']; ac = S['armC']; U = 'ArmU.' + sd; L = 'ArmL.' + sd
        Ps.tube([(s*sx, sy + 0.01, 0), (s*sx, (sy + el)/2, 0), (s*sx, el + 0.025, 0), (s*sx, el - 0.025, 0), (s*sx, (el + wr)/2, 0), (s*sx, wr, 0)],
                [ar[0], (ar[0] + ar[1])/2, ar[1], ar[1], (ar[1] + ar[2])/2, ar[2]], None, [U, U, {U: .7, L: .3}, {U: .3, L: .7}, L, L], seg=S.get('seg', 8), cols=[ac[0], ac[0], ac[0], ac[1], ac[1], ac[1]])
    B += list(extra_bones)
    S['J'] = dict(kn=kn, an=an, el=el, wr=wr)
    return B

def biped_clips(S, style):
    th = S['thigh']; sh = S['shin']; hy = S['hipY']; fh = hy - th - sh
    def ground(pose, lift=0.0):   # put the lower foot on the ground
        r = pose.get('Root', (0, 0, 0))[0]; best = -9
        for sd in ('.L', '.R'):
            u = r + pose.get('LegU' + sd, (0, 0, 0))[0]; l = u + pose.get('LegL' + sd, (0, 0, 0))[0]
            best = max(best, th*math.cos(rad(u)) + sh*math.cos(rad(l)) + fh*0.9)
        out = dict(pose); o = pose.get('loc:Root', (0, 0, 0)); out['loc:Root'] = (o[0], best - hy + lift, o[2]); return out
    ARM = both({'ArmU.L': (0, 0, 9), 'ArmL.L': (-10, 0, 0)}); A = []
    k = S.get('ak', 1.0)   # how much the arms swing
    A.append(('Idle', [(0, ARM), (24, mix(ARM, {'Spine': (-2.5, 0, 0), 'Head': (-2, 0, 2), 'loc:Root': (0, -0.004*hy, 0)}, both({'ArmU.L': (0, 0, 11)}))), (48, ARM)]))
    if style == 'skate':     # long gliding pushes from side to side
        p = {'Root': (30, 0, -7), 'Spine': (6, 8, 0), 'Head': (-24, -6, 4), 'LegU.R': (-38, 0, 4), 'LegL.R': (48, 0, 0), 'LegU.L': (22, 0, 34), 'LegL.L': (14, 0, 0),
             'ArmU.L': (-62, 0, -18), 'ArmL.L': (-30, 0, 0), 'ArmU.R': (58, 0, -16), 'ArmL.R': (-16, 0, 0), 'loc:Root': (-0.09, 0, 0)}
        m = {'Root': (30, 0, 0), 'Spine': (6, 0, 0), 'Head': (-24, 0, 0), 'LegU.L': (-44, 0, 0), 'LegL.L': (62, 0, 0), 'LegU.R': (-44, 0, 0), 'LegL.R': (62, 0, 0), 'ArmU.L': (10, 0, 14), 'ArmL.L': (-30, 0, 0), 'ArmU.R': (10, 0, -14), 'ArmL.R': (-30, 0, 0)}
        p = ground(p); m = ground(m)
        A.append(('Run', [(0, p), (7, m), (12, mirror(p)), (19, m), (24, p)]))
    else:
        lean, a0, a1, bob = 10, 1.0, 1.0, 1.0
        if style == 'lope': lean, a0, bob = 16, 1.12, 1.5
        if style == 'stomp': lean, a0, bob = 7, 0.72, 0.8
        if style == 'zig': lean, a0, bob = 30, 1.2, 0.7
        r0 = {'LegU.L': (-52*a0, 0, 0), 'LegL.L': (42, 0, 0), 'LegU.R': (28*a0, 0, 0), 'LegL.R': (62, 0, 0), 'ArmU.L': (42*k, 0, 8), 'ArmL.L': (-72, 0, 0), 'ArmU.R': (-46*k, 0, -8), 'ArmL.R': (-88, 0, 0),
              'Root': (lean, -8, 0), 'Spine': (5, 14, 0), 'Head': (-8 - lean*0.5, -6, 0), 'loc:Root': (0, 0.014*bob*hy, 0)}
        r1 = {'LegU.L': (-16, 0, 0), 'LegL.L': (26, 0, 0), 'LegU.R': (-8, 0, 0), 'LegL.R': (104*min(1, a0), 0, 0), 'ArmU.L': (8, 0, 8), 'ArmL.L': (-78, 0, 0), 'ArmU.R': (-10, 0, -8), 'ArmL.R': (-80, 0, 0),
              'Root': (lean, 0, 0), 'Spine': (5, 0, 0), 'Head': (-8 - lean*0.5, 0, 0), 'loc:Root': (0, -0.026*bob*hy, 0)}
        if style == 'lope':   # long arms swing like pendulums, nearly straight, the tail swings against them
            r0.update({'ArmU.L': (64, 0, 6), 'ArmL.L': (-12, 0, 0), 'ArmU.R': (-72, 0, -6), 'ArmL.R': (-34, 0, 0), 'Tail1': (0, 22, 0), 'Tail2': (10, 26, 0)})
            r1.update({'ArmU.L': (10, 0, 6), 'ArmL.L': (-18, 0, 0), 'ArmU.R': (-12, 0, -6), 'ArmL.R': (-22, 0, 0), 'Tail1': (0, 0, 0), 'Tail2': (-8, 0, 0)})
        if style == 'stomp':  # rocks from foot to foot with the fists swinging wide
            r0.update({'Root': (lean, -6, 9), 'loc:Root': (0.05, 0.004, 0), 'ArmU.L': (34, 0, 24), 'ArmL.L': (-40, 0, 0), 'ArmU.R': (-40, 0, -24), 'ArmL.R': (-52, 0, 0), 'Head': (-6, 4, -6)})
            r1.update({'Root': (lean, 0, 3), 'loc:Root': (0.02, -0.05*hy, 0), 'ArmU.L': (6, 0, 26), 'ArmL.L': (-44, 0, 0), 'ArmU.R': (-8, 0, -26), 'ArmL.R': (-44, 0, 0), 'LegL.R': (70, 0, 0)})
        if style == 'zig':    # leans right over with both arms streaming out behind
            for r in (r0, r1): r.update({'ArmU.L': (72, 0, 16), 'ArmL.L': (-8, 0, 0), 'ArmU.R': (72, 0, -16), 'ArmL.R': (-8, 0, 0)})
            r0['ArmU.L'] = (66, 0, 16); r0['ArmU.R'] = (78, 0, -16)
        A.append(('Run', [(0, r0), (4, r1), (8, mirror(r0)), (12, mirror(r1)), (16, r0)]))
    up = S.get('jumpArms', -150)
    tuck = mix({'Root': (6, 0, 0), 'LegU.L': (-78, 0, 0), 'LegL.L': (96, 0, 0), 'LegU.R': (14, 0, 0), 'LegL.R': (70, 0, 0), 'ArmU.L': (up, 0, 14), 'ArmL.L': (-18, 0, 0), 'ArmU.R': (up*0.45, 0, -16), 'ArmL.R': (-40, 0, 0), 'Head': (-8, 0, 0)})
    cr = ground(mix(both({'LegU.L': (-46, 0, 0), 'LegL.L': (84, 0, 0), 'ArmU.L': (34, 0, 10), 'ArmL.L': (-20, 0, 0)}), {'Spine': (16, 0, 0), 'Head': (-12, 0, 0)}))
    A.append(('Jump', [(0, cr), (4, tuck), (30, mix(tuck, {'Root': (10, 0, 0)}))]))
    # slide: on the seat, leaning back, one leg leading
    sl = {'Root': (-62, 0, 0), 'Spine': (22, 0, 0), 'Head': (30, 0, 0), 'LegU.L': (-22, 0, 4), 'LegL.L': (6, 0, 0), 'LegU.R': (-58, 0, -4), 'LegL.R': (100, 0, 0),
          'ArmU.L': (38, 0, 30), 'ArmL.L': (-20, 0, 0), 'ArmU.R': (-40, 0, -36), 'ArmL.R': (-50, 0, 0), 'loc:Root': (0, S.get('seat', 0.2) - hy, 0)}
    A.append(('Slide', [(0, sl), (8, mix(sl, {'Spine': (24, 0, 3), 'ArmU.L': (44, 0, 32)})), (16, sl)]))
    # fall: face down, flailing
    f0 = {'Root': (72, 0, 6), 'Head': (-30, 0, 0), 'ArmU.L': (-150, 0, 20), 'ArmL.L': (-30, 0, 0), 'ArmU.R': (-100, 0, -40), 'ArmL.R': (-50, 0, 0), 'LegU.L': (-30, 0, 8), 'LegL.L': (60, 0, 0), 'LegU.R': (20, 0, -8), 'LegL.R': (30, 0, 0),
          'loc:Root': (0, S.get('flat', 0.32) - hy, 0)}
    A.append(('Fall', [(0, f0), (5, mirror(f0)), (10, f0)]))
    ca = S.get('cheerArms', -160)
    c0 = mix(both({'ArmU.L': (ca, 0, 22), 'ArmL.L': (-12, 0, 0), 'LegU.L': (4, 0, 3)}), {'Head': (-14, 0, 0), 'Spine': (-5, 0, 0), 'loc:Root': (0, 0.07*hy, 0)})
    c1 = ground(mix(both({'ArmU.L': (ca*0.72, 0, 30), 'ArmL.L': (-60, 0, 0), 'LegU.L': (-26, 0, 3), 'LegL.L': (50, 0, 0)}), {'Head': (2, 0, 0), 'Spine': (4, 0, 0)}))
    A.append(('Cheer', [(0, c0), (7, c1), (14, c0)]))
    s0 = ground(mix(both({'ArmU.L': (-34, 0, 4), 'ArmL.L': (-8, 0, 0), 'LegU.L': (-30, 0, 4), 'LegL.L': (40, 0, 0)}), {'Root': (26, 0, 0), 'Spine': (26, 0, 0), 'Head': (22, 0, 5)}))
    s1 = ground(mix(both({'ArmU.L': (-36, 0, 4), 'ArmL.L': (-8, 0, 0), 'LegU.L': (-30, 0, 4), 'LegL.L': (40, 0, 0)}), {'Root': (26, 0, 0), 'Spine': (31, 0, 0), 'Head': (25, 0, -5)}))
    A.append(('Sad', [(0, s0), (18, s1), (36, s0)]))
    rd = ground({'Root': (34, 0, 0), 'Spine': (10, 0, 0), 'Head': (-34, 0, 0), 'LegU.L': (-82, 0, 0), 'LegL.L': (96, 0, 0), 'LegU.R': (-18, 0, 0), 'LegL.R': (62, 0, 0), 'ArmU.L': (40, 0, 8), 'ArmL.L': (-60, 0, 0), 'ArmU.R': (-60, 0, -8), 'ArmL.R': (-50, 0, 0)})
    A.append(('Ready', [(0, rd), (16, mix(rd, {'Spine': (12, 0, 0)})), (32, rd)]))
    return A, ['Root']

# ------------------------------------------------------------------------------------------------ the aliens
def skitter():      # an orange racing bug on six legs, with goggles
    Ps = Parts(); O = '#f07a1a'; D = '#b8500f'; LT = '#ffa64a'
    HY = 0.62; B = [('Root', (0, HY, 0), None), ('Head', (0, 0.72, 0.24), 'Root'), ('Abd', (0, 0.64, -0.12), 'Root')]
    Ps.ell((0, 0.62, 0.08), (0.21, 0.19, 0.26), O, 'Root')
    Ps.ell((0, 0.56, 0.1), (0.17, 0.13, 0.2), LT, 'Root', seg=10, rings=6)
    Ps.ell((0, 0.69, -0.44), (0.3, 0.27, 0.4), O, 'Abd', (-12, 0, 0), seg=14, rings=9)
    for z, s in ((-0.32, 0.93), (-0.52, 0.99), (-0.7, 0.8)): Ps.torus((0, 0.69 - (z + 0.44)*0.2, z), (0.3*s*math.sqrt(max(0.05, 1 - ((z + 0.44)/0.4)**2))*1.01,)*2, 0.022, D, 'Abd', (78, 0, 0), seg=14, sides=4)
    Ps.cone((0, 0.74, -0.8), (0, 0.84, -0.98), 0.07, D, 'Abd', flat=False)
    Ps.sash((0, 0.62, 0.08), (0.215, 0.26), 'Root', tilt=24, medal=(0.1, 0.6, 0.33))
    Ps.ell((0, 0.88, 0.42), (0.27, 0.24, 0.23), O, 'Head', seg=14, rings=9)
    Ps.ell((0, 0.78, 0.55), (0.14, 0.1, 0.1), LT, 'Head', seg=10, rings=6)           # muzzle
    Ps.ell((0, 0.765, 0.635), (0.085, 0.04, 0.03), '#7a1f1a', 'Head', seg=8, rings=4)   # grin
    Ps.torus((0, 0.93, 0.42), (0.272, 0.232), 0.022, '#7d848f', 'Head', (-8, 0, 0), seg=16, sides=4)   # goggle strap
    for s in (1, -1):
        c = (s*0.135, 0.94, 0.6); e = (-6, s*14, 0)
        Ps.torus(c, 0.13, 0.03, '#9aa2ad', 'Head', (84, s*14, 0), seg=14, sides=5)
        Ps.eye(c, 0.118, '#ffb02a', 'Head', e, white='#ffd98a', squash=0.55)
        Bn = 'Ant.' + ('L' if s > 0 else 'R'); B.append((Bn, (s*0.1, 1.08, 0.38), 'Head'))
        Ps.tube([(s*0.1, 1.06, 0.38), (s*0.17, 1.26, 0.33), (s*0.26, 1.4, 0.38), (s*0.31, 1.44, 0.5)], [0.022, 0.018, 0.016, 0.014], O, ['Head', Bn, Bn, Bn], seg=5)
        Ps.ell((s*0.32, 1.44, 0.53), 0.045, D, Bn, seg=8, rings=5)
        for i, z0 in enumerate((0.24, 0.06, -0.12)):
            U = 'Leg%dU.%s' % (i + 1, 'L' if s > 0 else 'R'); L = 'Leg%dL.%s' % (i + 1, 'L' if s > 0 else 'R')
            hip = V(s*0.17, 0.6, z0); knee = V(s*0.5, 0.88, (0.42, 0.1, -0.26)[i]); foot = V(s*0.7, 0.02, (0.6, 0.12, -0.5)[i])
            B += [(U, tuple(hip), 'Root'), (L, tuple(knee), U)]
            Ps.tube([hip, hip.lerp(knee, 0.5), knee.lerp(hip, 0.08), knee.lerp(foot, 0.06), knee.lerp(foot, 0.55), foot], [0.05, 0.042, 0.04, 0.04, 0.03, 0.02], None,
                    [U, U, {U: .7, L: .3}, {U: .3, L: .7}, L, L], seg=6, cols=[O, O, O, D, D, D])
            Ps.ell(knee, 0.052, D, {U: .5, L: .5}, seg=8, rings=5); Ps.ell(foot, (0.035, 0.025, 0.045), DARK, L, seg=6, rings=4)
    side = lambda n, s: n + ('.L' if s > 0 else '.R')
    def legs(spec, extra=None):   # spec(i, s) -> (swing forward, lift, knee out)
        p = {}
        for s in (1, -1):
            for i in (1, 2, 3):
                sw, lf, kn = spec(i, s); p[side('Leg%dU' % i, s)] = (0, -s*sw, s*lf); p[side('Leg%dL' % i, s)] = (0, 0, s*kn)
        if extra: p.update(extra)
        return p
    grpA = lambda i, s: (i != 2) == (s > 0)
    def run(k):
        def f(i, s):
            a = grpA(i, s); ph = (k + (0 if a else 2)) % 4
            return [(30, 0, 0), (0, 0, 0), (-30, 0, 0), (0, 26, -14)][ph]
        return legs(f, {'Root': (5, 0, (3, 0, -3, 0)[k]), 'loc:Root': (0, (0.012, -0.012, 0.012, -0.012)[k], 0), 'Abd': (-4, (9, 0, -9, 0)[k], 0), 'Head': (-6, (-5, 0, 5, 0)[k], 0),
                        'Ant.L': ((10, -8, 10, -8)[k], 0, 0), 'Ant.R': ((-8, 10, -8, 10)[k], 0, 0)})
    A = [('Idle', [(0, legs(lambda i, s: (0, 0, 0))), (20, legs(lambda i, s: (0, 2, 0), {'loc:Root': (0, -0.012, 0), 'Head': (-3, 6, 0), 'Ant.L': (12, 0, 0), 'Ant.R': (4, 0, 8), 'Abd': (3, 0, 0)})), (40, legs(lambda i, s: (0, 0, 0)))]),
         ('Run', [(0, run(0)), (3, run(1)), (6, run(2)), (9, run(3)), (12, run(0))])]
    j = legs(lambda i, s: ((2 - i)*22, -30, -26), {'Root': (-12, 0, 0), 'Abd': (14, 0, 0), 'Ant.L': (30, 0, 0), 'Ant.R': (30, 0, 0)})
    A.append(('Jump', [(0, legs(lambda i, s: (0, 20, 0), {'loc:Root': (0, -0.14, 0)})), (4, j), (30, mix(j, {'Root': (-6, 0, 0)}))]))
    sl = legs(lambda i, s: ((2 - i)*30, 34, 18), {'loc:Root': (0, -0.33, 0), 'Root': (-6, 0, 0), 'Head': (-14, 0, 0), 'Abd': (6, 0, 0), 'Ant.L': (50, 0, 0), 'Ant.R': (50, 0, 0)})
    A.append(('Slide', [(0, sl), (8, mix(sl, {'Head': (-10, 4, 0)})), (16, sl)]))
    def fl(k): return legs(lambda i, s: (((i + k) % 2)*40 - 20, 10 + ((i + k + (s > 0)) % 2)*36, -20), {'Root': (14, 0, 152 + k*16), 'loc:Root': (0, -0.2, 0), 'Head': (-10, k*14 - 7, 0), 'Ant.L': (k*30, 0, 0), 'Ant.R': (30 - k*30, 0, 0)})
    A.append(('Fall', [(0, fl(0)), (4, fl(1)), (8, fl(0))]))
    def ch(k): return legs(lambda i, s: ((2 - i)*10 + (40*(1 if (k > 0) == (s > 0) else -0.3) if i == 1 else 0), 62 if i == 1 else (4 if i == 2 else -16), -30 if i == 1 else 0),
                           {'Root': (-30, 0, 0), 'loc:Root': (0, 0.05 + k*0.05, 0), 'Head': (-8, 0, 0), 'Abd': (10, 0, 0), 'Ant.L': (-14 + k*20, 0, 0), 'Ant.R': (6 - k*20, 0, 0)})
    A.append(('Cheer', [(0, ch(0)), (6, ch(1)), (12, ch(0))]))
    sd = lambda k: legs(lambda i, s: (0, 22, 10), {'loc:Root': (0, -0.2 - k*0.012, 0), 'Root': (8, 0, 0), 'Head': (30 + k*4, 0, 0), 'Ant.L': (60, 0, 0), 'Ant.R': (60, 0, 0), 'Abd': (8, 0, 0)})
    A.append(('Sad', [(0, sd(0)), (18, sd(1)), (36, sd(0))]))
    rd = lambda k: legs(lambda i, s: ((2 - i)*8, 15, 6), {'loc:Root': (0, -0.13, 0), 'Root': (12, 0, 0), 'Abd': (-14 - k*8, 0, 0), 'Head': (-18, 0, 0), 'Ant.L': (-20, 0, 0), 'Ant.R': (-20, 0, 0)})
    A.append(('Ready', [(0, rd(0)), (10, rd(1)), (20, rd(0))]))
    return Ps, B, A, ['Root'], dict(height=1.48, stride=0.5)

def glacia():       # a slim ice skater with crystal hair and blades on her boots
    Ps = Parts(); SK = '#9fd4f5'; SU = '#63aee6'; ICE = '#e4f6ff'; ICE2 = '#bfe6ff'
    S = dict(hipY=0.94, hipX=0.085, thigh=0.42, shin=0.40, legR=(0.078, 0.058, 0.05), sh=(0.185, 1.4), ua=0.27, la=0.25, armR=(0.045, 0.038, 0.032), neck=1.5,
             legC=(SU, SK), armC=(SK, SK), seat=0.2, flat=0.3)
    B = biped(Ps, S)
    Ps.tube([(0, 0.88, 0), (0, 0.97, 0), (0, 1.1, 0), (0, 1.3, 0), (0, 1.42, 0), (0, 1.47, 0), (0, 1.56, 0)], [(0.13, 0.095), (0.15, 0.105), (0.115, 0.085), (0.155, 0.1), (0.14, 0.09), (0.05, 0.05), (0.045, 0.045)], None,
            ['Root', 'Root', {'Root': .5, 'Spine': .5}, 'Spine', 'Spine', 'Spine', 'Head'], seg=10, cols=[SU, SU, SU, SU, SK, SK, SK])
    Ps.sash((0, 1.2, 0), (0.15, 0.105), 'Spine', tilt=40, medal=(0.03, 1.22, 0.105))
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'
        Ps.ell((s*0.185, 1.4, 0), (0.06, 0.055, 0.055), SU, 'ArmU.' + L, seg=8, rings=5)
        Ps.cone((s*0.19, 1.42, -0.01), (s*0.3, 1.56, -0.05), 0.045, ICE, 'Spine', seg=5); Ps.cone((s*0.2, 1.4, -0.03), (s*0.33, 1.44, -0.08), 0.035, ICE2, 'Spine', seg=5)
        Ps.ell((s*0.185, 0.86, 0.01), (0.04, 0.05, 0.045), SK, 'ArmL.' + L, seg=8, rings=5)       # hand
        for a in range(3): Ps.cone((s*(0.185 + 0.03), 1.08 - a*0.06, -0.01), (s*(0.185 + 0.12 - a*0.02), 1.13 - a*0.06, -0.05), 0.028, ICE if a % 2 else ICE2, 'ArmL.' + L, seg=5)
        Ps.cone((s*0.13, 0.93, 0), (s*0.26, 0.86, -0.04), 0.05, ICE2, 'Root', seg=5)               # hip crystals
        # boot and blade
        Ps.tube([(s*0.085, 0.3, 0), (s*0.085, 0.1, 0)], [0.062, 0.06], ICE, 'LegL.' + L, seg=8)
        Ps.ell((s*0.085, 0.085, 0.045), (0.06, 0.05, 0.125), ICE, 'LegL.' + L, seg=10, rings=6)
        Ps.box((s*0.085, 0.015, 0.045), (0.016, 0.03, 0.36), '#f4f8fc', 'LegL.' + L); Ps.box((s*0.085, 0.04, 0.13), (0.02, 0.04, 0.03), '#9aa8b8', 'LegL.' + L); Ps.box((s*0.085, 0.04, -0.04), (0.02, 0.04, 0.03), '#9aa8b8', 'LegL.' + L)
        Ps.torus((s*0.085, 0.3, 0), 0.058, 0.016, ICE2, 'LegL.' + L, seg=10, sides=4)
    hc = V(0, 1.65, 0.01); i0 = len(Ps.v)
    Ps.ell(hc, (0.155, 0.165, 0.155), SK, 'Head', seg=14, rings=10)
    for s in (1, -1):
        Ps.eye(hc + V(s*0.062, 0.0, 0.132), 0.046, '#2f7fd0', 'Head', (0, s*20, 0)); Ps.box(hc + V(s*0.066, 0.064, 0.14), (0.06, 0.012, 0.012), '#5f9fd8', 'Head', (0, s*20, -s*10))
        Ps.cone(hc + V(s*0.15, 0.0, -0.01), hc + V(s*0.2, 0.05, -0.05), 0.03, SK, 'Head', seg=5, flat=False)   # ears
    Ps.ell(hc + V(0, -0.075, 0.142), (0.032, 0.012, 0.012), '#3f7fc0', 'Head', seg=6, rings=4); Ps.ell(hc + V(0, -0.03, 0.155), (0.014, 0.012, 0.012), '#8fc4ea', 'Head', seg=6, rings=4)
    # crystal hair: a swept-back crown of shards
    Ps.ell(hc + V(0, 0.05, -0.03), (0.165, 0.15, 0.16), ICE2, 'Head', seg=10, rings=6, flat=True, fn=lambda q, p: q if p.z < 0.45 or p.y > 0.55 else Vector((q.x, q.y + (p.z - 0.45)*0.22, q.z - (p.z - 0.45)*0.14)))
    sh = [((0, 0.13, 0.1), (0, 0.36, 0.06), 0.06), ((0.08, 0.13, 0.04), (0.14, 0.38, -0.08), 0.06), ((-0.08, 0.13, 0.04), (-0.15, 0.36, -0.1), 0.06), ((0, 0.14, -0.04), (0, 0.42, -0.2), 0.07),
          ((0.12, 0.06, -0.06), (0.27, 0.2, -0.22), 0.06), ((-0.12, 0.06, -0.06), (-0.27, 0.18, -0.24), 0.06), ((0.07, 0.04, -0.12), (0.12, 0.16, -0.38), 0.065), ((-0.07, 0.04, -0.12), (-0.12, 0.14, -0.4), 0.065),
          ((0, -0.02, -0.13), (0, -0.02, -0.4), 0.07), ((0.13, -0.04, -0.06), (0.26, -0.08, -0.24), 0.05), ((-0.13, -0.04, -0.06), (-0.26, -0.1, -0.22), 0.05), ((0.06, 0.12, 0.11), (0.13, 0.25, 0.17), 0.04), ((-0.05, 0.12, 0.11), (-0.1, 0.22, 0.19), 0.035)]
    for i, (a, b, r) in enumerate(sh): Ps.cone(hc + V(a), hc + V(b), r, ICE if i % 2 == 0 else ICE2, 'Head', seg=5)
    Ps.grow(i0, (0, 1.5, 0), 1.22)
    A, locs = biped_clips(S, 'skate')
    return Ps, B, A, locs, dict(height=2.0, stride=1.45)

def vex():          # a lanky lizard with arms down to the ground, ear fins and a whip of a tail
    Ps = Parts(); G1 = '#7ac943'; G2 = '#5aa832'; BL = '#cfe89a'; FIN = '#e59a86'
    S = dict(hipY=1.05, hipX=0.085, thigh=0.5, shin=0.49, legR=(0.062, 0.046, 0.038), sh=(0.17, 1.6), ua=0.5, la=0.48, armR=(0.042, 0.035, 0.032), neck=1.75,
             legC=(G1, G1), armC=(G1, G1), seat=0.2, flat=0.3, jumpArms=-172, cheerArms=-170, ak=1.0)
    B = biped(Ps, S, [('Tail1', (0, 1.02, -0.09), 'Root'), ('Tail2', (0, 0.84, -0.5), 'Tail1')])
    Ps.tube([(0, 0.98, 0), (0, 1.08, 0), (0, 1.3, 0), (0, 1.52, 0), (0, 1.63, 0), (0, 1.7, 0.005), (0, 1.8, 0.02)], [(0.11, 0.095), (0.125, 0.105), (0.1, 0.085), (0.135, 0.1), (0.13, 0.09), (0.055, 0.055), (0.05, 0.05)], G1,
            ['Root', 'Root', {'Root': .5, 'Spine': .5}, 'Spine', 'Spine', 'Spine', 'Head'], seg=10)
    Ps.ell((0, 1.3, 0.055), (0.075, 0.3, 0.05), BL, lambda p: {'Root': clamp((1.4 - p.y)/0.3), 'Spine': 1 - clamp((1.4 - p.y)/0.3)}, seg=8, rings=8)
    Ps.sash((0, 1.33, 0), (0.125, 0.1), 'Spine', tilt=42, medal=(0.03, 1.35, 0.1))
    Ps.tube([(0, 1.0, -0.07), (0, 0.9, -0.3), (0, 0.83, -0.55), (0, 0.86, -0.8), (0, 0.98, -0.98), (0, 1.12, -1.04)], [0.07, 0.055, 0.042, 0.032, 0.024, 0.014], G1,
            ['Root', 'Tail1', {'Tail1': .5, 'Tail2': .5}, 'Tail2', 'Tail2', 'Tail2'], seg=7, ref=(1, 0, 0))
    Ps.ell((0, 1.17, -1.04), (0.012, 0.07, 0.045), G2, 'Tail2', (20, 0, 0), seg=6, rings=5)
    for i in range(4): Ps.cone((0, 1.56 - i*0.14, -0.09), (0, 1.6 - i*0.14, -0.17), 0.03, G2, 'Spine' if i < 3 else 'Root', seg=4)
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'
        Ps.ell((s*0.17, 1.6, 0), 0.055, G1, 'ArmU.' + L, seg=8, rings=5)
        Ps.ell((s*0.17, 0.6, 0.01), (0.05, 0.07, 0.06), G1, 'ArmL.' + L, seg=8, rings=5)
        for a in (-1, 0, 1): Ps.tube([(s*0.17 + a*0.03, 0.57, 0.02), (s*0.17 + a*0.045, 0.47, 0.035)], [0.02, 0.015], G2, 'ArmL.' + L, seg=5)
        Ps.ell((s*0.085, 0.045, 0.07), (0.06, 0.045, 0.15), G1, 'LegL.' + L, seg=10, rings=6)
        for a in (-1, 0, 1): Ps.ell((s*0.085 + a*0.04, 0.03, 0.2), (0.022, 0.022, 0.04), G2, 'LegL.' + L, seg=6, rings=4)
        for (y, z, r, b) in ((0.9, 0.05, 0.03, 'LegU.'), (0.75, -0.04, 0.022, 'LegU.'), (0.4, 0.035, 0.02, 'LegL.')): Ps.ell((s*0.085 + s*0.03, y, z), (r, r*1.2, r), G2, b + L, seg=6, rings=4)
    hc = V(0, 1.9, 0.03); i0 = len(Ps.v)
    Ps.ell(hc, (0.15, 0.125, 0.16), G1, 'Head', seg=14, rings=9)
    Ps.ell(hc + V(0, -0.045, 0.12), (0.115, 0.075, 0.11), G1, 'Head', seg=12, rings=7)        # snout
    Ps.ell(hc + V(0, -0.075, 0.15), (0.085, 0.03, 0.075), BL, 'Head', seg=10, rings=5)
    Ps.ell(hc + V(0, -0.068, 0.205), (0.06, 0.012, 0.03), '#3f6a1f', 'Head', seg=8, rings=4)   # mouth line
    for s in (1, -1):
        Ps.eye(hc + V(s*0.075, 0.07, 0.105), 0.06, '#e8f060', 'Head', (-18, s*22, 0), white='#f4f8c8', squash=0.6)
        Ps.ell(hc + V(s*0.035, -0.02, 0.222), 0.01, '#3f6a1f', 'Head', seg=5, rings=3)
        Ps.ell(hc + V(s*0.24, 0.0, -0.03), (0.13, 0.085, 0.014), G1, 'Head', (0, s*-20, s*14), seg=10, rings=6, fn=lambda q, p: Vector((q.x, q.y*(1 - 0.5*clamp(abs(p.x))), q.z)))
        Ps.ell(hc + V(s*0.25, 0.0, -0.022), (0.105, 0.062, 0.01), FIN, 'Head', (0, s*-20, s*14), seg=10, rings=6, fn=lambda q, p: Vector((q.x, q.y*(1 - 0.5*clamp(abs(p.x))), q.z)))
    for i, (z, hgt) in enumerate(((0.06, 0.1), (-0.02, 0.13), (-0.1, 0.1))): Ps.cone(hc + V(0, 0.11, z), hc + V(0, 0.11 + hgt, z - 0.06), 0.03, G2, 'Head', seg=4)
    Ps.grow(i0, (0, 1.79, 0.02), 1.3)
    A, locs = biped_clips(S, 'lope')
    return Ps, B, A, locs, dict(height=2.2, stride=1.2)

def thudd():        # a walking boulder with fists like wrecking balls
    Ps = Parts(); R1 = '#8a7a68'; R2 = '#6f6050'; R3 = '#a39582'; PL = '#b9a888'; GLOW = '#f08a2a'
    S = dict(hipY=0.56, hipX=0.24, thigh=0.25, shin=0.22, legR=(0.16, 0.145, 0.15), sh=(0.5, 1.02), ua=0.3, la=0.3, armR=(0.125, 0.12, 0.14), neck=1.08,
             legC=(R1, R2), armC=(R1, R2), seat=0.34, flat=0.42, seg=7, jumpArms=-130, cheerArms=-140, ak=0.8)
    B = biped(Ps, S)
    jit = lambda k: (lambda q, p: q*(1 + 0.09*math.sin(p.x*7.1 + k) * math.cos(p.y*5.3 + k*2) + 0.06*math.sin(p.z*9 + k*3)))
    wt = lambda p: {'Root': clamp((0.9 - p.y)/0.35), 'Spine': 1 - clamp((0.9 - p.y)/0.35)}
    Ps.ell((0, 0.86, 0), (0.46, 0.4, 0.36), R1, wt, seg=12, rings=8, flat=True, fn=jit(1))
    Ps.ell((0, 0.8, 0.2), (0.3, 0.27, 0.2), PL, wt, seg=10, rings=7, flat=True)             # belly plate
    for y in (0.7, 0.84, 0.97): Ps.box((0, y, 0.385 - abs(y - 0.82)*0.28), (0.44 - abs(y - 0.82)*0.7, 0.014, 0.04), R2, wt)
    Ps.box((0, 0.83, 0.4), (0.014, 0.4, 0.03), R2, wt)
    Ps.torus((0, 0.92, 0.0), (0.47, 0.38), 0.035, SASH, 'Spine', (0, 0, 34), seg=16, sides=5); Ps.torus((0, 0.92, 0.0), (0.5, 0.41), 0.016, GOLD, 'Spine', (0, 0, 34), seg=16, sides=4)
    Ps.ell((0.13, 1.0, 0.345), (0.06, 0.06, 0.025), GOLD, 'Spine', (-16, 10, 0), seg=8, rings=4)
    hc = V(0, 1.22, 0.06)
    Ps.ell(hc, (0.28, 0.24, 0.26), R1, 'Head', seg=10, rings=7, flat=True, fn=jit(4))
    Ps.ell(hc + V(0, -0.09, 0.07), (0.265, 0.13, 0.24), R3, 'Head', seg=10, rings=6, flat=True)      # big jaw
    Ps.ell(hc + V(0, -0.045, 0.2), (0.15, 0.035, 0.1), '#4a2a22', 'Head', seg=8, rings=4)
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'
        Ps.cone(hc + V(s*0.12, -0.05, 0.27), hc + V(s*0.12, 0.05, 0.28), 0.035, '#fff6e0', 'Head', seg=4)
        Ps.eye(hc + V(s*0.11, 0.07, 0.215), 0.055, '#3a2a1a', 'Head', (0, s*14, 0))
        Ps.box(hc + V(s*0.115, 0.135, 0.225), (0.16, 0.06, 0.09), R2, 'Head', (10, s*14, -s*16))       # heavy brow
        Ps.ell((s*0.47, 1.08, -0.02), (0.2, 0.17, 0.2), R3, 'Spine', seg=7, rings=5, flat=True, fn=jit(7 + s))     # shoulder rocks
        Ps.ell((s*0.33, 1.18, -0.16), (0.13, 0.1, 0.12), R2, 'Spine', seg=6, rings=4, flat=True, fn=jit(2 + s))
        Ps.ell((s*0.5, 0.36, 0.02), (0.19, 0.19, 0.2), R3, 'ArmL.' + L, seg=8, rings=6, flat=True, fn=jit(9 + s))  # fist
        for a in range(3): Ps.box((s*0.5 + (a - 1)*0.1, 0.27, 0.17), (0.085, 0.1, 0.07), R2, 'ArmL.' + L, (20, 0, 0))
        Ps.torus((s*0.5, 0.74, 0), 0.135, 0.022, GLOW, {'ArmU.' + L: .5, 'ArmL.' + L: .5}, seg=8, sides=4)
        Ps.ell((s*0.24, 0.1, 0.06), (0.2, 0.11, 0.26), R3, 'LegL.' + L, seg=8, rings=5, flat=True)
        for a in range(3): Ps.ell((s*0.24 + (a - 1)*0.12, 0.07, 0.3), (0.06, 0.06, 0.07), PL, 'LegL.' + L, seg=6, rings=4, flat=True)
        Ps.torus((s*0.24, 0.32, 0), 0.155, 0.02, GLOW, {'LegU.' + L: .5, 'LegL.' + L: .5}, seg=8, sides=4)
    for (x, y, z, r, k) in ((0.1, 1.44, 0.0, 0.11, 1), (-0.12, 1.42, -0.06, 0.1, 2), (0.0, 1.4, -0.16, 0.12, 3), (0.2, 1.0, -0.3, 0.15, 5), (-0.16, 0.9, -0.33, 0.17, 6), (0.0, 1.16, -0.27, 0.14, 8)):
        Ps.ell((x, y, z), (r, r*0.8, r), R2 if k % 2 else R3, 'Head' if y > 1.3 else 'Spine', seg=6, rings=4, flat=True, fn=jit(k))
    A, locs = biped_clips(S, 'stomp')
    return Ps, B, A, locs, dict(height=1.55, stride=1.0)

def zoom():         # Emperor Zoomulon: four eyes, a crown, a cape and springs for legs
    Ps = Parts(); SK = '#7b4bc9'; SU = '#4a2a8a'; CAPE = '#5a2aa0'; SPR = '#aab2c0'
    HY = 1.16; sx, sy = 0.23, 1.7; ua, la = 0.3, 0.28; el = sy - ua; wr = el - la
    B = [('Root', (0, HY, 0), None), ('Spine', (0, 1.42, 0), 'Root'), ('Head', (0, 1.84, 0), 'Spine'), ('Cape', (0, 1.76, -0.1), 'Spine')]
    Ps.tube([(0, 1.08, 0), (0, 1.18, 0), (0, 1.4, 0), (0, 1.66, 0), (0, 1.76, 0), (0, 1.8, 0), (0, 1.88, 0)], [(0.13, 0.1), (0.16, 0.115), (0.13, 0.1), (0.2, 0.125), (0.17, 0.11), (0.06, 0.06), (0.055, 0.055)], None,
            ['Root', 'Root', {'Root': .5, 'Spine': .5}, 'Spine', 'Spine', 'Spine', 'Head'], seg=10, cols=[SU, SU, SU, SU, SK, SK, SK])
    Ps.torus((0, 1.14, 0), (0.16, 0.118), 0.025, GOLD, 'Root', seg=14, sides=5)       # belt
    Ps.ell((0, 1.14, 0.125), (0.045, 0.045, 0.02), '#c9a8ff', 'Root', seg=8, rings=4)
    Ps.torus((0, 1.42, 0), (0.16, 0.115), 0.022, GOLD, 'Spine', (0, 0, 40), seg=16, sides=5); Ps.ell((0.04, 1.45, 0.115), (0.045, 0.045, 0.018), GOLD, 'Spine', seg=8, rings=4)
    # collar and cape
    Ps.torus((0, 1.76, 0), (0.2, 0.14), 0.035, GOLD, 'Spine', (-14, 0, 0), seg=14, sides=5)
    for s in (1, -1): Ps.cone((s*0.17, 1.76, -0.03), (s*0.34, 1.92, -0.1), 0.07, GOLD, 'Spine', seg=5, squash=0.35)
    cw = lambda y: {'Spine': clamp((y - 1.55)/0.2), 'Cape': 1 - clamp((y - 1.55)/0.2)}
    ys = [1.76, 1.6, 1.4, 1.2, 1.0, 0.82, 0.72]
    Ps.tube([(0, y, -0.13 - (1.76 - y)*0.1) for y in ys], [(0.2 + (1.76 - y)*0.2, 0.014) for y in ys], None, [cw(y) for y in ys], seg=10, cols=[CAPE]*5 + [GOLD]*2)
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'; U = 'ArmU.' + L; Lo = 'ArmL.' + L; Bt = 'Boot.' + L
        B += [(U, (s*sx, sy, 0), 'Spine'), (Lo, (s*sx, el, 0), U), (Bt, (s*0.11, 0.22, 0), 'Root')]
        Ps.ell((s*sx, sy, 0), (0.075, 0.07, 0.07), GOLD, U, seg=8, rings=5)
        Ps.tube([(s*sx, sy, 0), (s*sx, (sy + el)/2, 0), (s*sx, el + 0.025, 0), (s*sx, el - 0.025, 0), (s*sx, wr + 0.08, 0), (s*sx, wr + 0.08, 0), (s*sx, wr, 0)], [0.05, 0.045, 0.042, 0.042, 0.04, 0.052, 0.05], None,
                [U, U, {U: .7, Lo: .3}, {U: .3, Lo: .7}, Lo, Lo, Lo], seg=8, cols=[SU, SU, SU, SU, SU, GOLD, GOLD])
        Ps.ell((s*sx, wr - 0.045, 0.005), (0.06, 0.065, 0.065), SK, Lo, seg=8, rings=5)
        # leg: a short stub, a coil that squashes between the hip and the boot, the boot
        Ps.tube([(s*0.11, 1.12, 0), (s*0.11, 1.0, 0)], [0.07, 0.055], SU, 'Root', seg=8); Ps.torus((s*0.11, 1.0, 0), 0.055, 0.02, GOLD, 'Root', seg=10, sides=4)
        top, bot = 1.0, 0.3; n = 44; turns = 5
        sw = lambda y: {'Root': clamp((y - bot)/(top - bot)), Bt: 1 - clamp((y - bot)/(top - bot))}
        pts = [(s*0.11 + 0.062*math.cos(2*math.pi*turns*i/n), top - (top - bot)*i/n, 0.062*math.sin(2*math.pi*turns*i/n)) for i in range(n + 1)]
        Ps.tube(pts, 0.019, SPR, [sw(p[1]) for p in pts], seg=5, ref=(0, 1, 0))
        Ps.tube([(s*0.11, top, 0), (s*0.11, (top + bot)/2, 0), (s*0.11, bot, 0)], 0.022, '#6a7284', [sw(top), sw((top + bot)/2), sw(bot)], seg=5)
        Ps.tube([(s*0.11, 0.34, 0), (s*0.11, 0.24, 0), (s*0.11, 0.1, 0)], [0.075, 0.07, 0.075], None, Bt, seg=8, cols=[SU, GOLD, GOLD])
        Ps.ell((s*0.11, 0.075, 0.06), (0.085, 0.075, 0.17), GOLD, Bt, seg=10, rings=6); Ps.ell((s*0.11, 0.06, 0.2), (0.06, 0.05, 0.05), SU, Bt, seg=8, rings=4)
    hc = V(0, 2.0, 0.0)
    Ps.ell(hc, (0.2, 0.185, 0.185), SK, 'Head', seg=14, rings=10)
    for s in (1, -1):
        Ps.cone(hc + V(s*0.18, 0.0, 0), hc + V(s*0.36, 0.06, -0.03), 0.05, SK, 'Head', seg=5, flat=False, squash=0.5)     # pointed ears
        Ps.eye(hc + V(s*0.055, 0.045, 0.165), 0.052, '#5a2aa0', 'Head', (-6, s*16, 0)); Ps.eye(hc + V(s*0.142, 0.03, 0.118), 0.04, '#5a2aa0', 'Head', (-4, s*50, 0))
        Ps.box(hc + V(s*0.075, 0.118, 0.162), (0.1, 0.016, 0.02), '#3a1a6a', 'Head', (0, s*20, s*16))
    Ps.ell(hc + V(0, -0.075, 0.158), (0.075, 0.03, 0.02), '#2a1040', 'Head', seg=8, rings=4); Ps.box(hc + V(0, -0.062, 0.172), (0.1, 0.014, 0.012), WHITE, 'Head')
    Ps.torus(hc + V(0, 0.15, 0), 0.125, 0.03, GOLD, 'Head', seg=14, sides=5)
    for i in range(5):
        a = math.pi/2 + i*2*math.pi/5; Ps.cone(hc + V(math.cos(a)*0.125, 0.16, math.sin(a)*0.125), hc + V(math.cos(a)*0.15, 0.34 if i == 0 else 0.28, math.sin(a)*0.15), 0.045, GOLD, 'Head', seg=4)
    Ps.ell(hc + V(0, 0.2, 0.15), (0.03, 0.04, 0.02), '#c84adf', 'Head', seg=6, rings=4)
    def P(root_y, squash, lean=0, cape=12, arms=(20, -40), spine=0, head=0, extra=None):
        p = {'Root': (lean, 0, 0), 'loc:Root': (0, root_y, 0), 'loc:Boot.L': (0, squash, 0), 'loc:Boot.R': (0, squash, 0), 'Cape': (cape, 0, 0), 'Spine': (spine, 0, 0), 'Head': (head, 0, 0),
             'ArmU.L': (arms[0], 0, 14), 'ArmL.L': (arms[1], 0, 0), 'ArmU.R': (arms[0], 0, -14), 'ArmL.R': (arms[1], 0, 0)}
        if extra: p.update(extra)
        return p
    A = [('Idle', [(0, P(0, 0)), (12, P(-0.06, 0.06, cape=8)), (24, P(0, 0))]),
         ('Run', [(0, P(-0.36, 0.36, lean=14, cape=14, arms=(34, -50), head=-10)), (4, P(0.02, 0.0, lean=10, cape=30, arms=(-20, -40), head=-8)), (8, P(0.42, 0.16, lean=6, cape=62, arms=(-120, -20), head=-4)),
                  (12, P(0.2, -0.04, lean=10, cape=44, arms=(-50, -30), head=-8)), (16, P(-0.36, 0.36, lean=14, cape=14, arms=(34, -50), head=-10))]),
         ('Jump', [(0, P(-0.3, 0.3)), (4, P(0, 0.42, lean=4, cape=50, arms=(-165, -10))), (30, P(0, 0.44, lean=8, cape=60, arms=(-165, -10)))]),
         ('Slide', [(0, P(0.36 - HY + 0.36, 0.36, lean=-66, cape=-5, arms=(30, -30), spine=24, head=30)), (8, P(0.36 - HY + 0.36, 0.3, lean=-66, cape=-3, arms=(36, -30), spine=26, head=30)), (16, P(0.36 - HY + 0.36, 0.36, lean=-66, cape=-5, arms=(30, -30), spine=24, head=30))]),
         ('Fall', [(0, P(0.4 - HY, 0.1, lean=74, cape=22, arms=(-150, -30), head=-30, extra={'loc:Boot.R': (0, 0.4, 0), 'ArmU.R': (-100, 0, -40)})),
                   (5, P(0.4 - HY, 0.1, lean=74, cape=30, arms=(-150, -30), head=-30, extra={'loc:Boot.L': (0, 0.4, 0), 'ArmU.L': (-100, 0, 40)})),
                   (10, P(0.4 - HY, 0.1, lean=74, cape=22, arms=(-150, -30), head=-30, extra={'loc:Boot.R': (0, 0.4, 0), 'ArmU.R': (-100, 0, -40)}))]),
         ('Cheer', [(0, P(0.26, 0.1, cape=40, arms=(-165, -10), head=-14)), (7, P(-0.3, 0.3, cape=10, arms=(-120, -60))), (14, P(0.26, 0.1, cape=40, arms=(-165, -10), head=-14))]),
         ('Sad', [(0, P(-0.3, 0.3, lean=10, cape=4, arms=(-20, -6), spine=30, head=24)), (18, P(-0.33, 0.33, lean=10, cape=4, arms=(-22, -6), spine=34, head=26)), (36, P(-0.3, 0.3, lean=10, cape=4, arms=(-20, -6), spine=30, head=24))]),
         ('Ready', [(0, P(-0.4, 0.4, lean=22, cape=10, arms=(40, -70), head=-20)), (10, P(-0.44, 0.44, lean=24, cape=14, arms=(44, -70), head=-20)), (20, P(-0.4, 0.4, lean=22, cape=10, arms=(40, -70), head=-20))])]
    return Ps, B, A, ['Root', 'Boot.L', 'Boot.R'], dict(height=2.36, stride=2.1)

def zigzag():       # a yellow streak: one big flame of a body on quick little legs
    Ps = Parts(); Y = '#ffd21f'; Y2 = '#ffb400'; OR = '#ff8a1f'
    S = dict(hipY=0.62, hipX=0.13, thigh=0.28, shin=0.28, legR=(0.05, 0.04, 0.038), sh=(0.34, 0.98), ua=0.22, la=0.2, armR=(0.042, 0.038, 0.036), neck=1.2,
             legC=(Y, Y), armC=(Y, Y), seat=0.3, flat=0.36, jumpArms=-150, cheerArms=-150)
    B = biped(Ps, S)
    c = V(0, 0.98, 0)
    Ps.ell(c, (0.35, 0.38, 0.31), Y, lambda p: {'Root': clamp((0.95 - p.y)/0.3), 'Spine': 1 - clamp((0.95 - p.y)/0.3)}, seg=14, rings=10)
    fl = [((0, 0.3, -0.1), (0, 0.62, -0.42), 0.14), ((0.16, 0.24, -0.14), (0.26, 0.48, -0.5), 0.12), ((-0.16, 0.24, -0.14), (-0.26, 0.48, -0.5), 0.12), ((0, 0.1, -0.24), (0, 0.2, -0.72), 0.15),
          ((0.22, 0.04, -0.18), (0.4, 0.08, -0.6), 0.12), ((-0.22, 0.04, -0.18), (-0.4, 0.08, -0.6), 0.12), ((0, -0.12, -0.24), (0, -0.14, -0.64), 0.13), ((0.16, -0.2, -0.2), (0.28, -0.3, -0.5), 0.1), ((-0.16, -0.2, -0.2), (-0.28, -0.3, -0.5), 0.1),
          ((0.1, 0.33, 0.02), (0.18, 0.6, -0.14), 0.09), ((-0.1, 0.33, 0.02), (-0.2, 0.56, -0.16), 0.09)]
    for i, (a, b, r) in enumerate(fl):
        Ps.cone(c + V(a), c + V(b), r, Y2 if i % 3 else Y, 'Spine', seg=6, flat=False)
        Ps.cone(c + V(a).lerp(V(b), 0.62), c + V(a).lerp(V(b), 1.12), r*0.42, OR, 'Spine', seg=5, flat=False)
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'
        Ps.eye(c + V(s*0.125, 0.1, 0.262), 0.105, '#3a2410', 'Spine', (-8, s*22, 0), squash=0.4)
        Ps.box(c + V(s*0.125, 0.225, 0.268), (0.2, 0.045, 0.04), '#3a2410', 'Spine', (-8, s*22, s*24))     # fierce brows
        Ps.ell((s*0.34, 0.98, 0), 0.05, Y, 'ArmU.' + L, seg=8, rings=5); Ps.ell((s*0.34, 0.52, 0.01), (0.07, 0.075, 0.075), Y, 'ArmL.' + L, seg=8, rings=6)
        Ps.ell((s*0.13, 0.065, 0.06), (0.085, 0.065, 0.16), SASH, 'LegL.' + L, seg=10, rings=6); Ps.ell((s*0.13, 0.03, 0.06), (0.09, 0.03, 0.165), WHITE, 'LegL.' + L, seg=10, rings=4)
        Ps.torus((s*0.13, 0.13, 0), 0.05, 0.02, GOLD, 'LegL.' + L, seg=8, sides=4)
    Ps.ell(c + V(0, -0.1, 0.275), (0.13, 0.075, 0.04), '#8a1f2a', 'Spine', (10, 0, 0), seg=10, rings=5); Ps.box(c + V(0, -0.055, 0.3), (0.19, 0.03, 0.02), WHITE, 'Spine', (10, 0, 0))
    Ps.ell(c + V(0, -0.14, 0.285), (0.07, 0.03, 0.02), '#ff6a7a', 'Spine', (10, 0, 0), seg=6, rings=4)
    Ps.sash(c + V(0, -0.23, 0), (0.285, 0.25), lambda p: {'Root': clamp((0.95 - p.y)/0.3), 'Spine': 1 - clamp((0.95 - p.y)/0.3)}, tilt=10, r=0.028, medal=(0.03, 0.765, 0.262))
    A, locs = biped_clips(S, 'zig')
    return Ps, B, A, locs, dict(height=1.6, stride=0.8)

def crew():         # the Zoomari crew: small, round-headed, two antennae
    Ps = Parts(); SK = '#9b6be0'; SU = '#6f3fc4'; BALL = '#d9c2ff'
    S = dict(hipY=0.42, hipX=0.08, thigh=0.19, shin=0.17, legR=(0.05, 0.042, 0.04), sh=(0.17, 0.72), ua=0.15, la=0.14, armR=(0.038, 0.034, 0.032), neck=0.78,
             legC=(SU, SK), armC=(SU, SK), seat=0.16, flat=0.22, jumpArms=-150, cheerArms=-155)
    B = biped(Ps, S)
    Ps.tube([(0, 0.38, 0), (0, 0.46, 0), (0, 0.6, 0), (0, 0.72, 0), (0, 0.77, 0), (0, 0.82, 0)], [(0.11, 0.09), (0.15, 0.115), (0.16, 0.12), (0.13, 0.1), (0.055, 0.05), (0.05, 0.05)], SU,
            ['Root', 'Root', {'Root': .4, 'Spine': .6}, 'Spine', 'Spine', 'Head'], seg=10)
    Ps.sash((0, 0.6, 0), (0.158, 0.12), 'Spine', tilt=34, r=0.02, medal=(0.03, 0.62, 0.122))
    hc = V(0, 0.98, 0.01)
    Ps.ell(hc, (0.27, 0.225, 0.235), SK, 'Head', seg=16, rings=10)
    for s in (1, -1):
        L = 'L' if s > 0 else 'R'
        Ps.eye(hc + V(s*0.1, 0.03, 0.2), 0.082, '#5a2aa0', 'Head', (-4, s*10, 0), squash=0.45)
        Ps.cone(hc + V(s*0.25, -0.02, 0), hc + V(s*0.36, 0.03, -0.02), 0.05, SK, 'Head', seg=5, flat=False, squash=0.5)
        Ps.tube([hc + V(s*0.1, 0.2, 0), hc + V(s*0.15, 0.34, -0.01), hc + V(s*0.2, 0.42, 0.0)], 0.014, SK, 'Head', seg=5); Ps.ell(hc + V(s*0.21, 0.44, 0.0), 0.05, BALL, 'Head', seg=8, rings=6)
        Ps.ell((s*0.17, 0.72, 0), 0.045, SU, 'ArmU.' + L, seg=8, rings=5); Ps.ell((s*0.17, 0.41, 0.005), (0.045, 0.05, 0.05), SK, 'ArmL.' + L, seg=8, rings=5)
        Ps.ell((s*0.08, 0.05, 0.035), (0.065, 0.05, 0.11), GOLD, 'LegL.' + L, seg=10, rings=6); Ps.ell((s*0.08, 0.025, 0.035), (0.068, 0.024, 0.114), WHITE, 'LegL.' + L, seg=10, rings=4)
    Ps.ell(hc + V(0, -0.095, 0.2), (0.07, 0.035, 0.03), '#3a1040', 'Head', (14, 0, 0), seg=8, rings=4); Ps.ell(hc + V(0, -0.115, 0.2), (0.035, 0.015, 0.02), '#ff7a9a', 'Head', (14, 0, 0), seg=6, rings=4)
    A, locs = biped_clips(S, 'run')
    return Ps, B, A, locs, dict(height=1.44, stride=0.62)

MAKE = dict(skitter=skitter, glacia=glacia, vex=vex, thudd=thudd, zoom=zoom, zigzag=zigzag, crew=crew)

# ------------------------------------------------------------------------------------------------ pictures
def setup_render(w, h):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 10; s.cycles.use_denoising = False; s.cycles.device = 'CPU'
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.66, 0.72, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0; s.world = wd
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.4; sun.angle = 0.3; so = bpy.data.objects.new('sun', sun); so.rotation_euler = (rad(50), 0, rad(-30)); s.collection.objects.link(so)
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; co = bpy.data.objects.new('cam', cam); s.collection.objects.link(co); s.camera = co
    return co
def shot(co, path, yaw, centre, scale, pitch=10):
    co.data.ortho_scale = scale
    d = Vector((math.sin(rad(yaw))*math.cos(rad(pitch)), -math.cos(rad(yaw))*math.cos(rad(pitch)), math.sin(rad(pitch))))
    co.location = Vector(centre) + d*8; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)

# ------------------------------------------------------------------------------------------------ locker headgear
# Things Eli wears on his head (models/gear.glb): plain meshes with painted corners, one object each, built round a
# head of about Eli's size. The game measures each family model's head and stretches them to fit (js/models.js,
# "headgear"): the numbers marked FIT below are what it stretches from, so change them there too.
#   band, star: a ring in the plane y = 0, middle on the y axis, inside radii RING            (FIT)
#   cap, beanie: a dome standing on the plane y = 0, inside half-sizes DOME (x, y, z)         (FIT)
#   shades, visor: a face of radius FACE round the y axis, eyes at y = 0                      (FIT)
#   helmet, glass: a ball of radius 1 round the middle of the head; crown: stands on y = 0, ring radius CROWN
RING = (0.18, 0.19); DOME = (0.19, 0.18, 0.2); FACE = 0.2; CROWN = 0.118
def gear():
    W = 'x'; O = {}
    def ring(Ps, h, t, col, ro=0.0, seg=32):      # a band round the head: h tall, t thick, lying on the RING ellipse
        prof = [(ro, -h/2), (ro + t*0.75, -h/2), (ro + t, -h*0.3), (ro + t, h*0.3), (ro + t*0.75, h/2), (ro, h/2)]; n = len(prof); Vs = []; F = []
        for i in range(seg):
            a = 2*math.pi*i/seg
            for r, y in prof: Vs.append(((RING[0] + r)*math.sin(a), y, (RING[1] + r)*math.cos(a)))
        for i in range(seg):
            for j in range(n):
                a = i*n + j; b = i*n + (j + 1) % n; i2 = ((i + 1) % seg)*n; F.append((a, b, i2 + (j + 1) % n, i2 + j))
        Ps.add(Vs, F, col, W)
    def strip(Ps, pts, wid, th, col, across=(1, 0, 0)):      # a flat ribbon through points
        Ps.tube(pts, [(th, w) for w in wid], col, W, seg=6, ref=across)
    def star(Ps, c, R, col, face=1, depth=0.008):          # a five-pointed star facing +z (face = 1) or -z
        c = Vector(c); Vs = [c + Vector((0, 0, face*depth))]; F = []
        for i in range(10):
            a = math.pi/2 + face*2*math.pi*i/10; r = R if i % 2 == 0 else R*0.45; Vs.append(c + Vector((r*math.cos(a), r*math.sin(a), 0)))
        Vs.append(c - Vector((0, 0, face*depth)))
        for i in range(10): F.append((0, 1 + i, 1 + (i + 1) % 10)); F.append((11, 1 + (i + 1) % 10, 1 + i))
        Ps.add(Vs, F, col, W, True)
    def dome(Ps, cols, under, seg=24, rings=7, gap=None, out=0.008):   # a hat crown on DOME; cols(lon) gives the colour; gap(lon, ring) leaves a hole
        Vs = []; F = []; C = []
        for k in range(rings):
            u = math.pi/2*k/rings; rr = math.cos(u)**0.75; hh = math.sin(u)**0.9
            for s in range(seg):
                a = 2*math.pi*s/seg; Vs.append(((DOME[0] + out)*rr*math.sin(a), (DOME[1] + out)*hh, (DOME[2] + out)*rr*math.cos(a)))
        Vs.append((0, DOME[1] + out, 0)); top = len(Vs) - 1
        for k in range(rings - 1):
            for s in range(seg):
                if gap and gap(s, k): continue
                a = k*seg + s; b = k*seg + (s + 1) % seg; F.append((a, b, b + seg, a + seg)); C.append(cols(s))
        for s in range(seg): F.append(((rings - 1)*seg + s, (rings - 1)*seg + (s + 1) % seg, top)); C.append(cols(s))
        n = len(Vs)      # the underside of the rim, so nobody sees up into the hat where the hair holds it off the forehead
        for s in range(seg): a = 2*math.pi*s/seg; Vs.append(((DOME[0] - 0.05)*math.sin(a), 0.0, (DOME[2] - 0.05)*math.cos(a)))
        for s in range(seg): F.append((s, n + s, n + (s + 1) % seg, (s + 1) % seg)); C.append(under)
        Ps.add(Vs, F, C, W)
    # ---- the yellow headband (painted white: the game tints it), tied at the back
    P = Parts(); ring(P, 0.04, 0.011, '#ffffff')
    zb = -(RING[1] + 0.014)
    P.ell((0, 0, zb - 0.006), (0.02, 0.019, 0.014), '#e6e6e6', W, seg=8, rings=6)
    for d in (1, -1): strip(P, [(d*0.008, -0.006, zb - 0.008), (d*0.03, -0.045, zb - 0.026), (d*0.042, -0.095, zb - 0.03), (d*0.05, -0.13, zb - 0.022)], [0.012, 0.017, 0.018, 0.012], 0.004, '#f2f2f2')
    O['band'] = P
    # ---- the star sweatband: a wide red towelling band, white stripes, a gold star front and back
    P = Parts(); ring(P, 0.062, 0.014, '#e03a3a')
    for y in (0.02, -0.02): 
        i0 = len(P.v); ring(P, 0.008, 0.0035, '#ffffff', ro=0.0125)
        for i in range(i0, len(P.v)): P.v[i].y += y
    star(P, (0, 0, RING[1] + 0.017), 0.03, '#ffd21f', 1); star(P, (0, 0, -(RING[1] + 0.017)), 0.03, '#ffd21f', -1)
    O['star'] = P
    # ---- the backwards cap: the peak points back, the strap gap is over the forehead
    P = Parts(); BLUE = '#2a6ae0'; RED = '#e03a3a'
    dome(P, lambda s: BLUE, '#163f94', gap=lambda s, k: k < 1 and s in (23, 0))
    P.torus((0, 0.004, 0), (DOME[0] + 0.008, DOME[2] + 0.008), 0.0065, '#1f55c0', W, seg=24, sides=6)
    P.ell((0, DOME[1] + 0.01, 0), (0.016, 0.008, 0.016), RED, W, seg=8, rings=4)
    nx, nt = 11, 5; top = []; Vs = []; F = []
    for i in range(nx):
        s = -1 + 2*i/(nx - 1); a = rad(46)*s; bx = (DOME[0] + 0.006)*math.sin(a); bz = -(DOME[2] + 0.006)*math.cos(a); tz = -(DOME[2] + 0.115)*(1 - 0.16*s*s) ; tx = bx*1.02
        for j in range(nt):
            t = j/(nt - 1); e = 1 - (1 - t)**1.6; Vs.append((bx + (tx - bx)*t, 0.012 - 0.03*t - 0.02*s*s*(0.4 + 0.6*t), bz + (tz - bz)*e if abs(s) < 1 else bz + (tz - bz)*e))
    n = len(Vs); Vs += [(x, y - 0.008, z) for x, y, z in Vs]
    for i in range(nx - 1):
        for j in range(nt - 1):
            a = i*nt + j; b = a + nt; F.append((a, a + 1, b + 1, b)); F.append((n + a, n + b, n + b + 1, n + a + 1))
    for i in range(nx - 1): a = i*nt + nt - 1; b = a + nt; F.append((a, n + a, n + b, b))
    for j in range(nt - 1):
        a = j; F.append((a, n + a, n + a + 1, a + 1)); a = (nx - 1)*nt + j; F.append((a, a + 1, n + a + 1, n + a))
    P.add(Vs, F, RED, W)
    O['cap'] = P
    # ---- sport sunglasses that wrap round the face (shades), and the same in white for the game to tint (visor)
    def glasses(lens, frame, glint):
        P = Parts(); R = FACE + 0.012; A = 54; nx = 15; ny = 4; Vs = []; F = []
        def edge(a):   # bottom and top of the lens at an angle
            k = abs(a)/A; bot = -0.031 + 0.021*math.exp(-(a/8.0)**2) + 0.014*k**3; return bot, 0.021 - 0.004*k**3
        for i in range(nx):
            a = -A + 2*A*i/(nx - 1); bot, tp = edge(a)
            for j in range(ny):
                v = j/(ny - 1); r = R + 0.004*math.sin(math.pi*v); Vs.append((r*math.sin(rad(a)), bot + (tp - bot)*v, r*math.cos(rad(a))))
        n = len(Vs)
        for i in range(nx):
            a = -A + 2*A*i/(nx - 1); bot, tp = edge(a)
            for j in range(ny): v = j/(ny - 1); Vs.append(((R - 0.006)*math.sin(rad(a)), bot + (tp - bot)*v, (R - 0.006)*math.cos(rad(a))))
        for i in range(nx - 1):
            for j in range(ny - 1):
                a = i*ny + j; b = a + ny; F.append((a, b, b + 1, a + 1)); F.append((n + a, n + a + 1, n + b + 1, n + b))
            a = i*ny; b = a + ny; F.append((a, n + a, n + b, b)); a = i*ny + ny - 1; b = a + ny; F.append((a, b, n + b, n + a))
        for j in range(ny - 1):
            a = j; F.append((a, a + 1, n + a + 1, n + a)); a = (nx - 1)*ny + j; F.append((a, n + a, n + a + 1, a + 1))
        P.add(Vs, F, lens, W)
        if glint:
            for d in (1, -1):
                a0 = d*20; Vs = []
                for a, y in ((a0 - 5, 0.012), (a0 + 1, 0.012), (a0 + 7, -0.006), (a0 + 1, -0.006)): Vs.append(((R + 0.0052)*math.sin(rad(a)), y, (R + 0.0052)*math.cos(rad(a))))
                P.add(Vs, [(0, 1, 2, 3)] if d > 0 else [(0, 1, 2, 3)], glint, W, True)
        P.tube([((R + 0.002)*math.sin(rad(a)), edge(a)[1] + 0.001, (R + 0.002)*math.cos(rad(a))) for a in range(-A, A + 1, 9)], [(0.0055, 0.0045)]*13, frame, W, seg=6, ref=(0, 1, 0))
        for d in (1, -1):
            x0 = R*math.sin(rad(A))*d; z0 = R*math.cos(rad(A))
            P.tube([(x0, 0.012, z0), (d*(FACE + 0.006), 0.012, 0.045), (d*(FACE + 0.008), 0.01, -0.01), (d*(FACE + 0.004), -0.012, -0.04)], [(0.0035, 0.009), (0.0035, 0.008), (0.0035, 0.006), (0.003, 0.005)], frame, W, seg=6, ref=(0, 1, 0))
        return P
    O['shades'] = glasses('#1d1848', '#2a8ce0', '#7f8fe6'); O['visor'] = glasses('#ffffff', '#d8d8d8', None)
    # ---- the space helmet: a neck ring and shine marks (helmet), and the glass ball (glass) the game makes see-through
    P = Parts(); CY = -0.74; CR = math.sqrt(1 - CY*CY)
    P.torus((0, CY, 0), CR + 0.02, 0.085, '#f0f0f0', W, seg=24, sides=8)
    P.torus((0, CY + 0.075, 0), CR + 0.075, 0.022, '#e03a3a', W, seg=24, sides=5)
    for d in (1, -1): P.ell((d*(CR + 0.1), CY, 0), (0.05, 0.075, 0.075), '#9aa4b4', W, seg=8, rings=6)
    for lon0, lat0, face in ((28, 38, 1), (208, 38, 1)):      # a curved glint high on the front and on the back
        Vs = []; F = []
        for i in range(6):
            lat = rad(lat0 + i*6)
            for k, lo in enumerate((lon0 - 5 + i*1.5, lon0 + 5 + i*1.5)):
                lo = rad(lo); Vs.append((1.004*math.cos(lat)*math.sin(lo), 1.004*math.sin(lat), 1.004*math.cos(lat)*math.cos(lo)))
        for i in range(5): a = i*2; F.append((a, a + 1, a + 3, a + 2))
        P.add(Vs, F, '#ffffff', W)
    O['helmet'] = P
    P = Parts(); Vs = [(0, 1, 0)]; F = []; seg = 24; lats = 11; th1 = math.acos(CY)
    for k in range(1, lats + 1):
        th = th1*k/lats
        for s in range(seg): a = 2*math.pi*s/seg; Vs.append((math.sin(th)*math.sin(a), math.cos(th), math.sin(th)*math.cos(a)))
    for s in range(seg): F.append((0, 1 + s, 1 + (s + 1) % seg))
    for k in range(lats - 1):
        for s in range(seg): a = 1 + k*seg + s; b = 1 + k*seg + (s + 1) % seg; F.append((a, a + seg, b + seg, b))
    P.add(Vs, F, '#ffffff', W); O['glass'] = P
    # ---- the propeller beanie (the propeller is its own object, so the game can spin it)
    P = Parts(); CO = ['#e03a3a', '#ffd21f', '#2a6ae0', '#2f9e3c']
    dome(P, lambda s: CO[(s//3) % 4], '#b8860f', out=0.007)
    P.torus((0, 0.006, 0), (DOME[0] + 0.008, DOME[2] + 0.008), 0.011, '#ffd21f', W, seg=24, sides=6)
    P.tube([(0, DOME[1], 0), (0, DOME[1] + 0.05, 0)], 0.006, '#2f9e3c', W, seg=6)
    O['beanie'] = P
    P = Parts(); P.ell((0, 0, 0), (0.013, 0.013, 0.013), '#e03a3a', W, seg=8, rings=6)
    for d in (1, -1): P.ell((d*0.062, 0, 0), (0.056, 0.004, 0.02), '#ffd21f', W, e=(d*22, 0, 0), seg=10, rings=6)
    O['prop'] = P
    # ---- the gold crown: hollow, five points, jewels
    P = Parts(); GD = '#f2c230'; seg = 40; rows = 4; Vs = []; F = []; C = []
    def top(i): t = (i % 8)/8.0; return 0.058 + 0.062*(1 - abs(2*t - 1))**1.3
    def cr(y): return CROWN + 0.2*y
    for wall in (0, 1):
        for i in range(seg):
            a = 2*math.pi*(i + 4)/seg; h = top(i + 4)
            for k in range(rows): y = h*k/(rows - 1); r = cr(y) - wall*0.009; Vs.append((r*math.sin(a), y, r*math.cos(a)))
    n = seg*rows
    for i in range(seg):
        i2 = (i + 1) % seg
        for k in range(rows - 1):
            a = i*rows + k; b = i2*rows + k; F.append((a, b, b + 1, a + 1)); C.append(GD); F.append((n + a, n + a + 1, n + b + 1, n + b)); C.append('#b8860f')
        a = i*rows + rows - 1; b = i2*rows + rows - 1; F.append((a, b, n + b, n + a)); C.append('#ffe066')
        a = i*rows; b = i2*rows; F.append((a, n + a, n + b, b)); C.append(GD)
    P.add(Vs, F, C, W, True)
    P.torus((0, 0.006, 0), CROWN + 0.002, 0.009, '#ffe066', W, seg=24, sides=6)
    P.torus((0, 0.05, 0), cr(0.05) + 0.001, 0.005, '#ffe066', W, seg=24, sides=5)
    for i in range(5):
        a = 2*math.pi*i/5; y = 0.12; r = cr(y) - 0.004; P.ell((r*math.sin(a), y + 0.006, r*math.cos(a)), 0.012, '#ffe066', W, seg=8, rings=6)
        r = cr(0.028) + 0.002; P.ell((r*math.sin(a), 0.028, r*math.cos(a)), (0.014, 0.014, 0.008), ['#e03a3a', '#2a6ae0'][i % 2], W, e=(0, math.degrees(a), 0), seg=8, rings=6)
    O['crown'] = P
    return O, {'prop': (0, DOME[1] + 0.056, 0)}

def run_gear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    O, at = gear(); G = lambda p: Vector((p[0], -p[2], p[1])); obs = []
    m = bpy.data.materials.new('Paint'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    cn = nt.nodes.new('ShaderNodeVertexColor'); cn.layer_name = 'Col'; nt.links.new(cn.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 1.0
    for name, Ps in O.items():
        me = bpy.data.meshes.new(name + 'Mesh'); me.from_pydata([tuple(G(v)) for v in Ps.v], [], Ps.f)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
        for i, p in enumerate(me.polygons): p.use_smooth = not Ps.flat[i]
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); cache = {}
        for p in me.polygons:
            hx = Ps.c[p.index]; c = cache.get(hx) or cache.setdefault(hx, lin(hx))
            for li in p.loop_indices: ca.data[li].color = (c[0], c[1], c[2], 1)
        me.color_attributes.active_color = ca; me.color_attributes.render_color_index = 0; me.materials.append(m)
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); obs.append(ob)
        if name in at: ob.location = G(at[name])
        print('GEAR', name, 'tris', sum(len(p.vertices) - 2 for p in me.polygons))
    if PREVIEW:
        os.makedirs(PREVIEW, exist_ok=True); co = setup_render(300, 300)
        for ob in obs:
            for o in obs: o.hide_render = o is not ob
            for nm, yaw in (('q', 35), ('back', 160)): shot(co, os.path.join(PREVIEW, 'gear_' + ob.name + '_' + nm + '.png'), yaw, tuple(ob.location) if ob.name == 'prop' else (0, 0, 0.03 if ob.name not in ('helmet', 'glass') else 0), 2.6 if ob.name in ('helmet', 'glass') else 0.62, 18)
    if NOEXPORT: return
    for o in bpy.context.scene.objects: o.select_set(o in obs)
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'gear.glb'), export_format='GLB', use_selection=True, export_texcoords=False, export_normals=True, export_materials='EXPORT', export_colors=True,
        export_skins=False, export_animations=False, export_extras=False, export_yup=True, export_morph=False, export_cameras=False, export_lights=False, export_apply=False)
    print('WROTE gear', os.path.getsize(os.path.join(OUT, 'gear.glb')))

# ------------------------------------------------------------------------------------------------ main
def run(aid):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.render.fps = FPS
    Ps, B, A, locs, info = MAKE[aid]()
    ao, ob, tris = to_blender(aid.capitalize(), Ps, B)
    acts = [make_action(ao, n, k, locs) for n, k in A]
    info['id'] = aid; info['tris'] = tris; ao['alien'] = json.dumps(info)
    print('ALIEN', aid, 'tris', tris, 'bones', len(B))
    if PREVIEW:
        os.makedirs(PREVIEW, exist_ok=True); H = info['height']; co = setup_render(300, 360); sc = max(H*1.25, 1.7)
        def at(name, fr):
            ao.animation_data.action = [a for a in acts if a.name == name][0]; bpy.context.scene.frame_set(fr); bpy.context.view_layer.update()
        ao.animation_data.action = None
        for pb in ao.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
        bpy.context.scene.frame_set(0)
        for nm, yaw in (('front', 0), ('q', 40), ('side', 90), ('back', 150)): shot(co, os.path.join(PREVIEW, aid + '_0' + nm + '.png'), yaw, (0, 0, H*0.5), sc)
        for nm, fr in (('Run', 0), ('Run', A[1][1][1][0]), ('Run', A[1][1][2][0]), ('Jump', 4), ('Slide', 0), ('Fall', 0), ('Cheer', 0), ('Sad', 0), ('Ready', 0)):
            at(nm, fr); shot(co, os.path.join(PREVIEW, aid + '_a_' + nm + str(fr) + '.png'), 62, (0, 0, H*0.5), sc)
    if NOEXPORT: return
    ao.animation_data.action = None
    for pb in ao.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    for a in acts:
        tr = ao.animation_data.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, 0, a); st.name = a.name
    bpy.context.scene.frame_set(0)
    for o in bpy.context.scene.objects: o.select_set(o in (ao, ob))
    bpy.context.view_layer.objects.active = ao
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, aid + '.glb'), export_format='GLB', use_selection=True, export_texcoords=False, export_normals=True,
        export_materials='EXPORT', export_colors=True, export_skins=True, export_animations=True, export_animation_mode='ACTIONS', export_nla_strips=True,
        export_frame_step=1, export_force_sampling=True, export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False,
        export_extras=True, export_yup=True, export_morph=False, export_all_influences=False, export_cameras=False, export_lights=False, export_apply=False)
    print('WROTE', aid, os.path.getsize(os.path.join(OUT, aid + '.glb')))

def shrink(path):
    # rewrite the .glb with skin weights and colours as bytes and normals as signed bytes (KHR_mesh_quantization)
    raw = open(path, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; js = json.loads(raw[20:20 + jl]); bl = struct.unpack('<I', raw[20 + jl:24 + jl])[0]; bin_ = raw[28 + jl:28 + jl + bl]
    acc = js['accessors']; bvs = js['bufferViews']; data = [bin_[b.get('byteOffset', 0):b.get('byteOffset', 0) + b['byteLength']] for b in bvs]; done = set()
    for m in js['meshes']:
        for pr in m['primitives']:
            for key in ('NORMAL', 'WEIGHTS_0', 'COLOR_0'):
                ai = pr['attributes'].get(key)
                if ai is None or ai in done or acc[ai]['componentType'] != 5126: continue
                done.add(ai); a = acc[ai]; n = a['count']; k = {'VEC3': 3, 'VEC4': 4}[a['type']]; bv = a['bufferView']
                f = struct.unpack('<%df' % (n*k), data[bv][a.get('byteOffset', 0):a.get('byteOffset', 0) + n*k*4]); out = bytearray()
                for i in range(n):
                    v = f[i*k:i*k + k]
                    if key == 'NORMAL': out += struct.pack('<3bx', *[max(-127, min(127, int(round(x*127)))) for x in v])
                    elif key == 'COLOR_0': out += struct.pack('<4B', *([max(0, min(255, int(round(x*255)))) for x in v] + [255])[:4])
                    else:
                        q = [int(round(x*255)) for x in v]; q[q.index(max(q))] += 255 - sum(q); out += struct.pack('<4B', *q)
                data[bv] = bytes(out); a['componentType'] = 5120 if key == 'NORMAL' else 5121; a['normalized'] = True; a.pop('min', None); a.pop('max', None); a['byteOffset'] = 0
                if key == 'COLOR_0': a['type'] = 'VEC4'
                bvs[bv].pop('byteStride', None)
                if key == 'NORMAL': bvs[bv]['byteStride'] = 4
    js.setdefault('extensionsUsed', []); js.setdefault('extensionsRequired', [])
    for l in (js['extensionsUsed'], js['extensionsRequired']):
        if 'KHR_mesh_quantization' not in l: l.append('KHR_mesh_quantization')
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
    # models/pack.js: the same files as base64, for the game opened straight from the disk (file://), where fetch is blocked
    parts = []
    for aid in ORDER + ['gear']:
        f = os.path.join(OUT, aid + '.glb')
        if os.path.exists(f): parts.append('"%s.glb":"%s"' % (aid, base64.b64encode(open(f, 'rb').read()).decode()))
    open(os.path.join(OUT, 'pack.js'), 'w').write('// made by tools/build_aliens.py: the alien and headgear .glb files as base64, for file://\n(function(p){var w=window;w.MackModelsPack=w.MackModelsPack||{};for(var k in p)w.MackModelsPack[k]=p[k];})({\n' + ',\n'.join(parts) + '\n});\n')

for aid in (argv or ORDER + ['gear']):
    if aid == 'gear': run_gear()
    else: run(aid)
    if not NOEXPORT: print('SHRUNK', aid, shrink(os.path.join(OUT, aid + '.glb')))
if not NOEXPORT: pack()
