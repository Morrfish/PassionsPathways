"""FRIDAY NIGHT THUNDER: builds every 3D model and texture with Blender (4.x).
Run:  blender -b -P friday-night-thunder/blender/build_models.py
Writes ../models/player.glb, coach.glb, ball.glb, goalpost.glb, stadium.glb and ../models/tex/grass.jpg

The game moves the player by turning NAMED PARTS (no skeleton), and re-colours by MATERIAL NAME,
so the names, the parent/child tree and each part's origin (its joint) are the contract.
Everything is built here in Blender space: Z up, the character faces -Y (which becomes +Z in the game),
the character's own left is +X.  player/coach/ball are in metres, goalpost/stadium are in YARDS.
All geometry is typed in WORLD positions; each Part is then moved so its origin sits on its joint."""
import bpy, bmesh, math, os, tempfile
import numpy as np
from mathutils import Matrix, Euler, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'models'))
TMP = tempfile.mkdtemp(prefix='fnt_tex_')
os.makedirs(os.path.join(OUT, 'tex'), exist_ok=True)
PI, H = math.pi, math.pi / 2
MATS, PIV, TEXFILE = {}, {}, {}

# ---------------------------------------------------------------- textures (all painted here, nothing downloaded)

def fnoise(rng, h, w, filt):
    """Tileable noise: white noise shaped in frequency space (wraps around by construction)."""
    F = np.fft.fft2(rng.standard_normal((h, w)))
    ky, kx = np.meshgrid(np.fft.fftfreq(h) * h, np.fft.fftfreq(w) * w, indexing='ij')
    o = np.real(np.fft.ifft2(F * filt(kx, ky)))
    return (o - o.mean()) / (o.std() + 1e-9)

def save_tex(name, arr, path, quality=85):
    """arr = (h, w, 3) in 0..1, row 0 is the BOTTOM of the picture."""
    h, w = arr.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    px = np.ones((h, w, 4), dtype=np.float32); px[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(px.ravel())
    img.filepath_raw = path; img.file_format = 'JPEG'; img.save(quality=quality)
    bpy.data.images.remove(img)
    return path

def tex_grass():
    rng = np.random.RandomState(7); n = 512
    low = fnoise(rng, n, n, lambda kx, ky: np.exp(-(kx ** 2 + ky ** 2) / (2 * 3.0 ** 2)))
    mid = fnoise(rng, n, n, lambda kx, ky: np.exp(-(kx ** 2 + ky ** 2) / (2 * 14.0 ** 2)))
    hue = fnoise(rng, n, n, lambda kx, ky: np.exp(-(kx ** 2 + ky ** 2) / (2 * 5.0 ** 2)))
    blades = np.zeros((n, n))
    for th in (1.35, 1.62, 1.85, 1.1):          # short streaks leaning a few different ways = grass blades
        c, s = math.cos(th), math.sin(th)
        blades += fnoise(rng, n, n, lambda kx, ky: np.exp(-((kx * c + ky * s) ** 2) / (2 * 22.0 ** 2) - ((-kx * s + ky * c) ** 2) / (2 * 120.0 ** 2)))
    blades /= blades.std()
    t = 0.5 + 0.035 * low + 0.05 * mid + 0.13 * blades
    t = np.clip(t, 0.05, 0.95)[..., None]; hu = (0.01 * hue)[..., None]
    rgb = np.concatenate([0.13 + 0.17 * t + hu, 0.33 + 0.27 * t, 0.09 + 0.11 * t - hu * 0.5], axis=2)
    save_tex('grass', rgb, os.path.join(OUT, 'tex', 'grass.jpg'), quality=80)

def tex_fabric():
    yy, xx = np.mgrid[0:64, 0:64].astype(float)
    # jersey: rows of little mesh holes, staggered; near white so the game can multiply a team colour in
    d2 = np.full((64, 64), 1e9)
    for j in range(-1, 9):
        for i in range(-1, 9):
            cx, cy = i * 8 + (4 if j % 2 else 0) + 2, j * 8 + 2
            d2 = np.minimum(d2, (xx - cx) ** 2 + (yy - cy) ** 2)
    v = 1.0 - 0.17 * np.exp(-d2 / (2 * 1.25 ** 2))
    TEXFILE['jersey'] = save_tex('jersey', np.repeat(v[..., None], 3, 2), os.path.join(TMP, 'jersey.jpg'), 88)
    # pants: fine up-and-down knit ribs
    rng = np.random.RandomState(3)
    v = 0.955 + 0.035 * np.sin(xx * 2 * PI / 4) + 0.012 * np.sin(yy * 2 * PI / 2) + 0.004 * rng.standard_normal((64, 64))
    TEXFILE['pants'] = save_tex('pants', np.repeat(v[..., None], 3, 2), os.path.join(TMP, 'pants.jpg'), 88)

def tex_leather():
    rng = np.random.RandomState(11); W, Hh = 512, 256
    yy, xx = np.mgrid[0:Hh, 0:W].astype(float); u, v = (xx + 0.5) / W, (yy + 0.5) / Hh
    peb = fnoise(rng, Hh, W, lambda kx, ky: np.exp(-((np.hypot(kx, ky) - 70) ** 2) / (2 * 22.0 ** 2)))
    soft = fnoise(rng, Hh, W, lambda kx, ky: np.exp(-(kx ** 2 + ky ** 2) / (2 * 4.0 ** 2)))
    sh = (0.92 + 0.10 * peb + 0.05 * soft)[..., None]
    rgb = np.array([0.43, 0.20, 0.09])[None, None, :] * sh
    du = np.abs(((u + 0.125) % 0.25) - 0.125)                       # four panel seams
    rgb *= (1 - 0.55 * np.exp(-(du * W) ** 2 / (2 * 1.6 ** 2)))[..., None]
    white = np.zeros((Hh, W), bool)
    white |= (np.abs(np.abs(v - 0.5) - 0.335) < 0.027) & (np.abs(u - 0.5) < 0.25)   # two stripes, lace half only
    white |= (np.abs(u - 0.5) < 0.009) & (np.abs(v - 0.5) < 0.135)                   # lace spine
    for k in range(8):
        white |= (np.abs(v - (0.5 + (k - 3.5) * 0.034)) < 0.0075) & (np.abs(u - 0.5) < 0.036)   # cross laces
    wcol = (0.93 + 0.04 * soft)[..., None] * np.ones(3)
    rgb = np.where(white[..., None], wcol, rgb)
    TEXFILE['leather'] = save_tex('leather', rgb, os.path.join(TMP, 'leather.jpg'), 84)

def tex_crowd():
    """1024x256: four rows of seated fans. Mostly white / grey shirts so a team colour tint multiplies in nicely."""
    rng = np.random.RandomState(5); W, Hh, bh = 1024, 256, 64
    img = np.zeros((Hh, W, 3)); yy, xx = np.mgrid[0:bh, 0:W].astype(float)
    shirts = [(0.95, 0.95, 0.95)] * 6 + [(0.8, 0.8, 0.82)] * 3 + [(0.6, 0.6, 0.63)] * 2 + [(0.35, 0.36, 0.4), (0.9, 0.85, 0.7), (0.75, 0.82, 0.92), (0.92, 0.75, 0.75)]
    skins = [(0.87, 0.67, 0.53), (0.8, 0.58, 0.44), (0.62, 0.44, 0.32), (0.45, 0.31, 0.22), (0.92, 0.74, 0.62)]
    hairs = [(0.12, 0.09, 0.07), (0.3, 0.2, 0.1), (0.62, 0.5, 0.28), (0.5, 0.5, 0.52), (0.2, 0.2, 0.22), (0.85, 0.85, 0.85)]
    for b in range(4):
        band = np.empty((bh, W, 3)); band[:] = (0.30, 0.31, 0.35)
        band[:5] = (0.6, 0.62, 0.65)                                    # the seat plank they sit on
        def ell(cx, cy, rx, ry, col, shade=0.0):
            dx = ((xx - cx + W / 2) % W) - W / 2
            m = (dx / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1
            c = np.array(col)[None, :] * (1 - shade * np.clip((dx[m] / rx)[:, None] * 0.5 + 0.2, -1, 1))
            band[m] = c
        n = 36
        for i in range(n):
            cx = (i + 0.5) * W / n + rng.uniform(-3, 3); dy = rng.uniform(-2, 4)
            sh, sk, ha = shirts[rng.randint(len(shirts))], skins[rng.randint(len(skins))], hairs[rng.randint(len(hairs))]
            if rng.rand() < 0.05: continue                              # an empty seat now and then
            up = rng.rand() < 0.16                                      # arms up, cheering
            for s in (-1, 1):
                if up: ell(cx + s * 11.5, 40 + dy, 3, 13, sh, 0.25); ell(cx + s * 12, 54 + dy, 3.2, 3.4, sk)
            ell(cx, 12 + dy, 12.5, 26, sh, 0.3)                         # shoulders and body
            ell(cx, 40 + dy, 4, 4, sk)                                # neck
            ell(cx, 47 + dy, 6.8, 7.8, sk, 0.2)                         # head
            if rng.rand() < 0.3: ell(cx, 52 + dy, 7.2, 4.2, sh if rng.rand() < 0.5 else (0.9, 0.9, 0.9))   # ball cap
            else: ell(cx, 52 + dy, 7.0, 4.0, ha)
        img[b * bh:(b + 1) * bh] = band
    img *= (0.94 + 0.04 * fnoise(rng, Hh, W, lambda kx, ky: np.exp(-(kx ** 2 + ky ** 2) / (2 * 40.0 ** 2))))[..., None]
    TEXFILE['crowd'] = save_tex('crowd', img, os.path.join(TMP, 'crowd.jpg'), 80)

# ---------------------------------------------------------------- materials

def mat(name, col, rough=0.7, metal=0.0, emit=None, tex=None, alpha=None, ds=False):
    """tex = one of the painted textures; it is MULTIPLIED by col (so the game can just change the colour)."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    m.diffuse_color = (*col, 1)
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.0
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.get(tex) or bpy.data.images.load(TEXFILE[tex]); t.image.name = tex
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
        nt.links.new(t.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (*col, 1)
        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    if alpha is not None:
        b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND'
    m.use_backface_culling = not ds          # ds = seen from both sides (thin things)
    MATS[name] = m; return m

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); PIV.clear()

# ---------------------------------------------------------------- mesh building helpers

def spow(c, e): return math.copysign(abs(c) ** e, c)

def ring_at(table, z):
    """Blend a table of rings (z, rx, ry, dx, dy) to get the cross-section at height z."""
    T = [tuple(r) + (0, 0) * (len(r) == 3) for r in sorted(table)]
    if z <= T[0][0]: return T[0][1:]
    for a, b in zip(T, T[1:]):
        if z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0] + 1e-9)
            return tuple(a[i] + (b[i] - a[i]) * t for i in range(1, 5))
    return T[-1][1:]

def surf(table, c, n, a, z, off=0.0):
    """A point on a lofted body: angle a around (0 = +X, 90deg = +Y / the back), height z, pushed out by off."""
    rx, ry, dx, dy = ring_at(table, z)
    return Vector((c[0] + dx + (rx + off) * spow(math.cos(a), 2 / n), c[1] + dy + (ry + off) * spow(math.sin(a), 2 / n), z))

class Part:
    def __init__(self, name, pivot=(0, 0, 0), parent=None, uv=False):
        self.name, self.pivot, self.parent = name, Vector(pivot), parent
        self.bm = bmesh.new(); self.mats = []; self._old = set()
        self.uv = self.bm.loops.layers.uv.new('UVMap') if uv else None
    def _mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def _face(self, vs, m, smooth=True):
        try: f = self.bm.faces.new(vs)
        except ValueError: return None
        f.material_index = self._mi(m); f.smooth = smooth; return f
    def _fin(self, verts, m, smooth, tex=None, c=(0, 0)):
        i = self._mi(m); fs = list(set(f for v in verts for f in v.link_faces))
        for f in fs: f.material_index = i; f.smooth = smooth
        if tex: self._cyl_uv(fs, c, tex)
        return self
    def _cyl_uv(self, faces, c, rep):
        """Wrap-around UVs (angle, height) so a small tiling cloth texture can be laid on. rep = (around, per metre up)."""
        if self.uv is None: return
        for f in faces:
            if f is None: continue
            a0 = None
            for l in f.loops:
                p = l.vert.co; a = math.atan2(p.y - c[1], p.x - c[0]) / (2 * PI)
                if a0 is None: a0 = a
                while a - a0 > 0.5: a -= 1
                while a - a0 < -0.5: a += 1
                l[self.uv].uv = (a * rep[0], p.z * rep[1])
    def _M(self, off, rot, scale=(1, 1, 1)):
        return Matrix.Translation(off) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    def box(self, size, off, m, rot=(0, 0, 0)):
        r = bmesh.ops.create_cube(self.bm, size=1, matrix=self._M(off, rot, size)); return self._fin(r['verts'], m, False)
    def cyl(self, r1, r2, depth, off, m, rot=(0, 0, 0), seg=12, smooth=True, caps=True):
        r = bmesh.ops.create_cone(self.bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth, matrix=self._M(off, rot)); return self._fin(r['verts'], m, smooth)
    def sph(self, off, radii, m, seg=14, rot=(0, 0, 0), smooth=True, tex=None):
        r = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(4, seg // 2), radius=1, matrix=self._M(off, rot, radii)); return self._fin(r['verts'], m, smooth, tex, off)
    def ico(self, off, radii, m, sub=1, rot=(0, 0, 0)):
        r = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=1, matrix=self._M(off, rot, radii)); return self._fin(r['verts'], m, True)
    def loft(self, rings, m, c=(0, 0), seg=16, n=2.0, cap0=True, cap1=True, smooth=True, tex=None):
        """Stack of rings (z, rx, ry[, dx, dy]) joined into a skin. n = 2 is an oval, bigger n is boxier."""
        if rings[0][0] > rings[-1][0]: rings = rings[::-1]
        R = []
        for r in rings:
            z, rx, ry = r[:3]; dx, dy = (r[3], r[4]) if len(r) > 3 else (0, 0)
            R.append([self.bm.verts.new((c[0] + dx + rx * spow(math.cos(2 * PI * k / seg), 2 / n), c[1] + dy + ry * spow(math.sin(2 * PI * k / seg), 2 / n), z)) for k in range(seg)])
        fs = []
        for i in range(len(R) - 1):
            for k in range(seg):
                k2 = (k + 1) % seg; fs.append(self._face((R[i][k], R[i][k2], R[i + 1][k2], R[i + 1][k]), m, smooth))
        if cap0: fs.append(self._face(R[0][::-1], m, smooth))
        if cap1: fs.append(self._face(R[-1], m, smooth))
        if tex: self._cyl_uv(fs, c, tex)
        return self
    def tube(self, path, r, m, seg=6, caps=True, smooth=True, uv=False, squash=(1, 1), up=None):
        """A pipe swept along a list of points. r can be one radius or one per point."""
        P = [Vector(p) for p in path]; n = len(P); rr = list(r) if isinstance(r, (list, tuple)) else [r] * n
        T = [(P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized() for i in range(n)]
        N = (Vector(up) - Vector(up).dot(T[0]) * T[0]).normalized() if up else T[0].orthogonal().normalized()
        R = []
        for i in range(n):
            if i: N = (T[i - 1].rotation_difference(T[i]) @ N); N = (N - N.dot(T[i]) * T[i]).normalized()
            B = T[i].cross(N)
            R.append([self.bm.verts.new(P[i] + rr[i] * (math.cos(2 * PI * k / seg) * squash[0] * N + math.sin(2 * PI * k / seg) * squash[1] * B)) for k in range(seg)])
        for i in range(n - 1):
            for k in range(seg):
                k2 = (k + 1) % seg; f = self._face((R[i][k], R[i][k2], R[i + 1][k2], R[i + 1][k]), m, smooth)
                if uv and f:
                    for l, q in zip(f.loops, ((k, i), (k + 1, i), (k + 1, i + 1), (k, i + 1))): l[self.uv].uv = (q[0] / seg, q[1] / (n - 1))
        if caps: self._face(R[0][::-1], m, smooth); self._face(R[-1], m, smooth)
        return self
    def patch(self, fn, nu, nv, m, out, smooth=True, uv=True):
        """A curved sheet: fn(u, v) -> point for u, v in 0..1. UVs are exactly (u, v). out = which way it should face."""
        V = [[self.bm.verts.new(fn(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]; fs = []
        for j in range(nv):
            for i in range(nu):
                f = self._face((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]), m, smooth); fs.append(f)
                if uv and self.uv is not None:
                    for l, q in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): l[self.uv].uv = (q[0] / nu, q[1] / nv)
        f = fs[(nv // 2) * nu + nu // 2]; f.normal_update(); o = out(f.calc_center_median()) if callable(out) else Vector(out)
        if f.normal.dot(o) < 0:
            for f in fs: f.normal_flip()
        return self
    def quad(self, pts, m, out=None, uvs=None, smooth=False):
        f = self._face([self.bm.verts.new(p) for p in pts], m, smooth); f.normal_update()
        if uvs:
            for l, q in zip(f.loops, uvs): l[self.uv].uv = q
        if out is not None and f.normal.dot(Vector(out)) < 0: f.normal_flip()
        return self
    def mark(self): self._old = set(self.bm.verts); return self
    def xform(self, M):
        """Move everything made since mark() by matrix M."""
        bmesh.ops.transform(self.bm, matrix=M, verts=[v for v in self.bm.verts if v not in self._old]); return self
    def done(self):
        bmesh.ops.translate(self.bm, vec=-self.pivot, verts=self.bm.verts); self.bm.normal_update()
        me = bpy.data.meshes.new(self.name); self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(m)
        o = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(o)
        o.location = self.pivot - (PIV[self.parent.name] if self.parent else Vector((0, 0, 0)))
        if self.parent: o.parent = self.parent
        PIV[o.name] = self.pivot.copy(); return o

def export(name):
    p = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', export_yup=True, export_apply=True, export_animations=False,
                              export_skins=False, export_image_format='AUTO', export_cameras=False, export_lights=False)
    print('wrote %s  %.1f KB' % (name, os.path.getsize(p) / 1024))

# ---------------------------------------------------------------- the football player (metres)

def player():
    reset()
    JERSEY_UV, PANTS_UV = (22, 20), (18, 18)       # how many times the cloth texture repeats (around, per metre)
    jer = mat('Jersey', (0.75, 0.06, 0.08), tex='jersey'); pan = mat('Pants', (0.95, 0.95, 0.95), tex='pants')
    und = mat('Undershirt', (0.95, 0.95, 0.95)); skin = mat('Skin', (0.78, 0.56, 0.42), rough=0.6); belt = mat('Belt', (0.08, 0.08, 0.09))
    pad = mat('Pad', (0.93, 0.93, 0.93)); towel = mat('Towel', (0.97, 0.97, 0.97), ds=True)
    hel = mat('Helmet', (0.75, 0.06, 0.08), rough=0.25, ds=True); fm = mat('Facemask', (0.55, 0.57, 0.6), rough=0.4, metal=0.3)
    strap = mat('Strap', (0.95, 0.95, 0.95)); stripe = mat('Stripe', (0.97, 0.97, 0.97), rough=0.3)
    visor = mat('Visor', (0.05, 0.08, 0.14), rough=0.1, alpha=0.6, ds=True); eye = mat('Eye', (0.06, 0.04, 0.03), rough=0.4)
    glove = mat('Glove', (0.92, 0.92, 0.92)); band = mat('Band', (0.97, 0.97, 0.97)); pstr = mat('PantStripe', (0.75, 0.06, 0.08))
    sock = mat('Sock', (0.95, 0.95, 0.95)); shoe = mat('Shoe', (0.07, 0.07, 0.08), rough=0.5)
    nf = mat('NumFront', (1, 1, 1)); nb = mat('NumBack', (1, 1, 1)); ll = mat('LogoL', (1, 1, 1), rough=0.3); lr = mat('LogoR', (1, 1, 1), rough=0.3)
    TN = 2.6                                        # torso boxiness
    MID = [(1.03, .162, .120), (1.06, .168, .124), (1.12, .172, .128), (1.185, .178, .132)]
    JER = [(1.160, .180, .134), (1.170, .190, .142), (1.23, .200, .150), (1.30, .228, .168), (1.36, .272, .186), (1.42, .325, .198),
           (1.47, .345, .198), (1.50, .332, .186), (1.528, .268, .158), (1.545, .170, .120), (1.552, .100, .096)]
    BODY = MID[:3] + JER[1:]

    # ---- hips
    hips = Part('Hips', (0, 0, 0.95), uv=True)
    HIP = [(.80, .07, .08), (.83, .15, .115), (.90, .185, .135), (.98, .182, .132), (1.045, .168, .124)]
    hips.loft(HIP, pan, seg=20, n=2.4, tex=PANTS_UV)
    hips.loft([(1.012, .178, .130), (1.018, .185, .136), (1.050, .180, .132), (1.056, .170, .125)], belt, seg=20, n=2.4, cap0=False, cap1=False)
    hips.box((.036, .012, .03), (0, -.138, 1.034), mat('Facemask', (0, 0, 0)))                      # belt buckle
    for s in (-1, 1):
        a0 = 0 if s > 0 else PI
        hips.patch(lambda u, v, a0=a0: surf(HIP, (0, 0), 2.4, a0 + (u - .5) * .30, .93 + v * .085, .004), 2, 2, pstr, (s, 0, 0), uv=False)
    hips = hips.done()

    # ---- torso
    torso = Part('Torso', (0, 0, 1.05), hips, uv=True)
    torso.loft(JER + [(1.546, .078, .076)], jer, seg=24, n=TN, cap0=False, cap1=False, tex=JERSEY_UV)
    for s in (-1, 1):                               # rounded shoulder-pad caps so the pads read as pads
        torso.sph((s * .268, 0, 1.466), (.108, .186, .062), jer, seg=16, rot=(0, s * 0.20, 0), tex=JERSEY_UV)
    torso = torso.done()
    Part('Midriff', (0, 0, 1.05), torso).loft(MID, und, seg=24, n=TN, cap0=False, cap1=False).done()

    def chest(u, v, back, x0, z0, z1, off):
        x = (u - .5) * 2 * x0 * (-1 if back else 1); z = z0 + v * (z1 - z0)
        rx, ry, dx, dy = ring_at(BODY, z)
        y = (ry + off) * (1 - abs(x / rx) ** TN) ** (1 / TN)
        return Vector((x, y if back else -y, z))
    Part('NumFront', (0, 0, 1.33), torso, uv=True).patch(lambda u, v: chest(u, v, False, .105, 1.235, 1.425, .005), 6, 6, nf, (0, -1, 0)).done()
    Part('NumBack', (0, 0, 1.33), torso, uv=True).patch(lambda u, v: chest(u, v, True, .115, 1.225, 1.435, .005), 6, 6, nb, (0, 1, 0)).done()

    nr = Part('NeckRoll', (0, .10, 1.57), torso)
    pts = [(.138 * math.cos(a), .018 + .13 * math.sin(a), 1.570 - .012 * abs(math.cos(a))) for a in np.linspace(-0.25, PI + 0.25, 15)]
    nr.tube(pts, [.018, .034] + [.043] * 11 + [.034, .018], pad, seg=10, squash=(1, 0.85), up=(0, 0, 1)).done()

    rp = Part('RibPads', (0, 0, 1.15), torso)
    def rib(u, v):
        a = math.radians(-50) + u * math.radians(280); z = 1.06 + v * .15
        bump = min(1, math.sin(PI * u) * 9) * math.sin(PI * v) ** 0.5 * (0.85 + 0.15 * abs(math.sin(u * PI * 9)))
        return surf(BODY, (0, 0), TN, a, z, -.012 + .04 * bump)
    rp.patch(rib, 36, 5, pad, lambda p: Vector((p.x, p.y, 0)), uv=False).done()

    tw = Part('Towel', (.07, -.137, 1.04), torso)
    tw.patch(lambda u, v: Vector((.07 + (u - .5) * (.085 + .02 * (1 - v)), -.141 - .012 * math.sin(v * H) - .006 * math.cos(u * PI * 3) * (1 - v) - .004, 0.855 + v * .195)), 4, 5, towel, (0, -1, 0), uv=False).done()

    # ---- head and helmet
    HS = Matrix.Translation((0, 0, -.025)) @ Matrix.Translation((0, 0, 1.60)) @ Matrix.Scale(1.13, 4) @ Matrix.Translation((0, 0, -1.60))   # big arcade helmet
    hpv = lambda q: tuple(HS @ Vector(q))
    head = Part('Head', (0, 0, 1.50), torso)
    head.loft([(1.46, .060, .062), (1.63, .056, .060)], skin, c=(0, .005), seg=12)
    head.sph((0, -.005, 1.675), (.098, .108, .115), skin, seg=18)
    head.sph((0, -.112, 1.668), (.014, .014, .02), skin, seg=8)                                      # nose
    for s in (-1, 1): head.sph((s * .036, -.099, 1.698), (.015, .008, .011), eye, seg=8)
    C, RAD = Vector((0, .01, 1.70)), Vector((.138, .160, .140))
    tl = math.radians(12); d = Vector((0, -math.cos(tl), -math.sin(tl))); e1 = Vector((1, 0, 0)); e2 = d.cross(e1)
    def hp(th, ph, s=1.0):
        q = math.cos(th) * d + math.sin(th) * (math.cos(ph) * e1 + math.sin(ph) * e2)
        return C + Vector((RAD.x * q.x, RAD.y * q.y, RAD.z * q.z)) * s
    def rim(ph):                                     # the face opening: a rounded rectangle, wider than tall
        a = math.radians(57); b = math.radians(33 if math.sin(ph) > 0 else 55)
        return (abs(math.cos(ph) / a) ** 3 + abs(math.sin(ph) / b) ** 3) ** (-1 / 3)
    NP, NR = 36, 10; V = []
    V.append([head.bm.verts.new(C + (hp(rim(2 * PI * k / NP), 2 * PI * k / NP) - C) * 0.72) for k in range(NP)])   # inner lip
    for j in range(NR):
        V.append([head.bm.verts.new(hp(rim(2 * PI * k / NP) + (j / NR) * (PI - rim(2 * PI * k / NP)), 2 * PI * k / NP)) for k in range(NP)])
    pole = head.bm.verts.new(hp(PI, 0)); fs = []
    for j in range(len(V) - 1):
        for k in range(NP): fs.append(head._face((V[j][k], V[j][(k + 1) % NP], V[j + 1][(k + 1) % NP], V[j + 1][k]), hel))
    for k in range(NP): fs.append(head._face((V[-1][k], V[-1][(k + 1) % NP], pole), hel))
    f = fs[NP * 4]; f.normal_update()
    if f.normal.dot(f.calc_center_median() - C) < 0:
        for f in fs: f.normal_flip()
    def ell(al, z, s=1.0):                           # a point on the helmet: al = angle round from the front, z = height
        zz = max(-1, min(1, (z - C.z) / (RAD.z * s))); r = math.sqrt(1 - zz * zz)
        return Vector((RAD.x * s * r * math.sin(al), C.y - RAD.y * s * r * math.cos(al), z))
    # facemask: three bars that sweep up to the temples, two uprights
    def bar(z0, z1, r=.0072):
        pts = []
        for a in np.linspace(-1, 1, 17):
            al = a * math.radians(100); w = abs(a) ** 2.6
            pts.append((.131 * math.sin(al) * (1 - .04 * (1 - w)), -.03 - .176 * math.cos(al) + .012 * w, z0 + (z1 - z0) * w))
        head.tube(pts, r, fm, seg=6)
    bar(1.596, 1.652); bar(1.630, 1.672); bar(1.666, 1.694)
    for s in (-1, 1):
        head.tube([(s * .04, -.196, 1.592), (s * .04, -.2, 1.63), (s * .04, -.197, 1.67)], .0065, fm, seg=6)
        head.tube([(s * .105, -.142, 1.60), (s * .108, -.148, 1.64), (s * .104, -.138, 1.675), (s * .092, -.118, 1.742)], .0065, fm, seg=6)
    # chin strap
    head.sph((0, -.086, 1.586), (.04, .022, .024), strap, seg=10)
    for s in (-1, 1): head.tube([(s * .03, -.09, 1.588), (s * .075, -.078, 1.60), (s * .108, -.042, 1.628)], .009, strap, seg=6, squash=(1, .45), up=(0, 0, 1))
    head = head.xform(HS).done()

    st = Part('HelmetStripe', hpv((0, .01, 1.84)), head)
    def strp(u, v):
        x = (u - .5) * .036; be = math.radians(20 + v * 198); k = math.sqrt(1 - (x / RAD.x) ** 2) * 1.014
        return Vector((x, C.y - RAD.y * k * math.cos(be), C.z + RAD.z * k * math.sin(be)))
    st.patch(strp, 2, 22, stripe, lambda p: p - C, uv=False).xform(HS).done()
    for s, nm, m in ((1, 'LogoL', ll), (-1, 'LogoR', lr)):
        def logo(u, v, s=s):
            y = .018 + (u - .5) * .125 * s; z = 1.712 + (v - .5) * .125          # u runs front-to-back on the left, back-to-front on the right
            yy, zz = (y - C.y) / RAD.y, (z - C.z) / RAD.z
            return Vector((s * RAD.x * 1.018 * math.sqrt(max(0, 1 - yy * yy - zz * zz)), y, z))
        Part(nm, hpv((s * .138, .018, 1.712)), head, uv=True).patch(logo, 5, 5, m, (s, 0, 0)).xform(HS).done()
    vz = Part('Visor', hpv((0, -.14, 1.71)), head)
    vz.patch(lambda u, v: ell((u - .5) * math.radians(128), 1.668 + v * .086, 0.975), 12, 3, visor, (0, -1, 0), uv=False).xform(HS).done()

    # ---- arms
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .30, 0)
        ua = Part('UpperArm' + sd, (s * .30, 0, 1.42), torso, uv=True)
        ua.loft([(1.13, .058, .060), (1.16, .064, .066), (1.30, .075, .078), (1.42, .070, .072)], skin, c=c, seg=14)
        ua.loft([(1.322, .076, .080), (1.330, .083, .087), (1.40, .085, .089), (1.455, .07, .076)], jer, c=c, seg=14, tex=JERSEY_UV)
        ua = ua.done()
        Part('TeeSleeve' + sd, (s * .30, 0, 1.30), ua).loft([(1.180, .068, .070), (1.188, .073, .075), (1.30, .0815, .0845), (1.36, .0815, .0855)], und, c=c, seg=14, cap0=False, cap1=False).done()
        fa = Part('Forearm' + sd, (s * .30, 0, 1.14), ua)
        fa.sph((c[0], 0, 1.14), (.065, .067, .064), skin, seg=12)
        fa.loft([(.895, .043, .046), (.91, .046, .049), (1.05, .066, .068), (1.14, .062, .064)], skin, c=c, seg=14)
        fa.sph((c[0], -.004, .848), (.037, .057, .068), glove, seg=12).sph((c[0] - s * .014, -.052, .872), (.018, .023, .033), glove, seg=8, rot=(0.5, 0, 0))
        fa = fa.done()
        Part('Wristband' + sd, (s * .30, 0, .93), fa).loft([(.898, .049, .052), (.904, .054, .057), (.956, .059, .062), (.962, .053, .056)], band, c=c, seg=14, cap0=False, cap1=False).done()

    # ---- legs
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .112, 0)
        TH = [(.455, .062, .066), (.47, .074, .078), (.54, .080, .088), (.66, .096, .106), (.80, .112, .124), (.90, .114, .126), (.935, .085, .10)]
        th = Part('Thigh' + sd, (s * .112, 0, .90), hips, uv=True)
        th.loft(TH, pan, c=c, seg=16, tex=PANTS_UV)
        th.sph((c[0], -.064, .535), (.05, .032, .06), pan, seg=10, tex=PANTS_UV)            # knee pad
        th.sph((c[0], -.088, .72), (.06, .032, .11), pan, seg=10, tex=PANTS_UV)               # thigh pad
        a0 = 0 if s > 0 else PI
        th.patch(lambda u, v, a0=a0, c=c: surf(TH, c, 2, a0 + (u - .5) * .42, .468 + v * .43, .004), 2, 8, pstr, (s, 0, 0), uv=False)
        th = th.done()
        sh = Part('Shin' + sd, (s * .112, 0, .49), th, uv=True)
        sh.sph((c[0], 0, .49), (.068, .07, .066), pan, seg=12, tex=PANTS_UV)                 # knee
        sh.loft([(.07, .048, .052), (.10, .048, .051), (.25, .060, .066, 0, .006), (.38, .074, .080, 0, .010), (.47, .066, .068), (.50, .06, .062)], sock, c=c, seg=14)
        sh.loft([(0, .052, .135, 0, -.052), (.012, .060, .146, 0, -.052), (.045, .062, .148, 0, -.052), (.078, .056, .12, 0, -.038), (.105, .050, .068, 0, -.004), (.115, .042, .055)], shoe, c=c, seg=14, n=2.4)
        sh.done()
    export('player')

# ---------------------------------------------------------------- the sideline coach (metres)

def coach():
    reset()
    shirt = mat('Shirt', (0.75, 0.06, 0.08)); slk = mat('Slacks', (0.72, 0.66, 0.52)); skin = mat('Skin', (0.8, 0.58, 0.44), rough=0.6)
    cap = mat('Cap', (0.75, 0.06, 0.08)); hair = mat('Hair', (0.2, 0.15, 0.1)); shoe = mat('Shoe', (0.95, 0.95, 0.95), rough=0.5)
    hs = mat('Headset', (0.06, 0.06, 0.07), rough=0.4); clip = mat('Clipboard', (0.5, 0.33, 0.16)); pap = mat('Paper', (0.96, 0.96, 0.93))
    hips = Part('Hips', (0, 0, 0.95))
    hips.loft([(.79, .06, .07), (.82, .135, .11), (.90, .160, .124), (1.0, .162, .128, 0, -.006), (1.04, .158, .124, 0, -.008)], slk, seg=18, n=2.3)
    hips.loft([(1.0, .164, .13, 0, -.006), (1.03, .164, .13, 0, -.008)], hs, seg=18, n=2.3, cap0=False, cap1=False)                   # belt
    hips = hips.done()
    torso = Part('Torso', (0, 0, 1.05), hips)
    T = [(1.02, .160, .127, 0, -.008), (1.10, .172, .140, 0, -.016), (1.20, .180, .140, 0, -.014), (1.32, .200, .128, 0, -.004), (1.40, .205, .112), (1.44, .16, .095), (1.462, .072, .070), (1.455, .058, .058)]
    torso.loft(T, shirt, seg=20, n=2.3, cap0=False, cap1=False)
    torso.loft([(1.452, .066, .068), (1.49, .07, .074), (1.495, .064, .066)], shirt, c=(0, .004), seg=12, cap0=False, cap1=False)       # polo collar
    torso.box((.012, .006, .10), (0, -.118, 1.38), hs, rot=(-.12, 0, 0))                                                               # button placket
    torso = torso.done()
    head = Part('Head', (0, 0, 1.46), torso)
    head.loft([(1.43, .052, .055), (1.56, .05, .054)], skin, c=(0, .004), seg=12)
    head.sph((0, -.004, 1.60), (.09, .10, .11), skin, seg=16).sph((0, -.104, 1.59), (.014, .016, .022), skin, seg=8)
    for s in (-1, 1):
        head.sph((s * .034, -.092, 1.618), (.012, .007, .009), hair, seg=8).sph((s * .091, 0, 1.60), (.012, .02, .028), skin, seg=8)   # eyes, ears
    head.sph((0, .018, 1.598), (.091, .094, .098), hair, seg=14)                                                                        # hair under the cap
    # ball cap: top half of a ball, plus a bill
    NP = 20
    R = [[head.bm.verts.new((.097 * math.cos(2 * PI * k / NP) * math.cos(e), .004 + .108 * math.sin(2 * PI * k / NP) * math.cos(e), 1.645 + .085 * math.sin(e))) for k in range(NP)] for e in np.linspace(-0.12, H * 0.93, 7)]
    for j in range(6):
        for k in range(NP): head._face((R[j][k], R[j][(k + 1) % NP], R[j + 1][(k + 1) % NP], R[j + 1][k]), cap)
    head._face(R[-1], cap)
    head.sph((0, -.125, 1.648), (.078, .075, .007), cap, seg=12, rot=(-.12, 0, 0)).sph((0, .004, 1.732), (.012, .012, .006), cap, seg=8)
    # headset: band over the cap, ear cups, boom mic
    head.tube([(.104 * math.cos(a), .012, 1.61 + .128 * math.sin(a)) for a in np.linspace(0, PI, 13)], .009, hs, seg=6, squash=(1, 1.6), up=(0, 1, 0))
    for s in (-1, 1): head.cyl(.034, .034, .03, (s * .104, .004, 1.60), hs, rot=(0, H, 0), seg=12)
    head.tube([(.108, -.01, 1.585), (.095, -.07, 1.555), (.05, -.112, 1.548)], .005, hs, seg=5).sph((.042, -.114, 1.548), (.014, .01, .01), hs, seg=8)
    head.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .225, 0)
        ua = Part('UpperArm' + sd, (s * .225, 0, 1.40), torso)
        ua.loft([(1.11, .042, .044), (1.14, .046, .048), (1.28, .054, .056), (1.40, .052, .054)], skin, c=c, seg=12)
        ua.loft([(1.225, .056, .058), (1.232, .062, .064), (1.36, .066, .068), (1.425, .056, .06)], shirt, c=c, seg=12)                # polo sleeve
        ua = ua.done()
        fa = Part('Forearm' + sd, (s * .225, 0, 1.12), ua)
        fa.sph((c[0], 0, 1.12), (.047, .049, .047), skin, seg=10)
        fa.loft([(.865, .032, .034), (.88, .034, .037), (1.02, .047, .049), (1.12, .045, .047)], skin, c=c, seg=12)
        fa.sph((c[0], -.004, .825), (.026, .042, .055), skin, seg=10).sph((c[0] - s * .01, -.04, .845), (.014, .018, .026), skin, seg=8)
        if s > 0:                                                                       # clipboard held flat against the left leg
            fa.box((.012, .23, .31), (c[0] + .034, -.03, .80), clip).box((.004, .20, .26), (c[0] + .042, -.03, .79), pap).box((.012, .09, .025), (c[0] + .044, -.03, .935), hs)
        fa.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .092, 0)
        th = Part('Thigh' + sd, (s * .092, 0, .90), hips)
        th.loft([(.47, .058, .064), (.60, .070, .078), (.80, .088, .10), (.90, .092, .104), (.93, .07, .085)], slk, c=c, seg=14)
        th = th.done()
        sh = Part('Shin' + sd, (s * .092, 0, .50), th)
        sh.sph((c[0], 0, .50), (.058, .064, .058), slk, seg=10)
        sh.loft([(.055, .052, .062, 0, -.006), (.075, .054, .064, 0, -.006), (.30, .054, .062), (.50, .056, .062)], slk, c=c, seg=14)
        sh.loft([(0, .044, .118, 0, -.044), (.012, .05, .126, 0, -.044), (.045, .05, .12, 0, -.04), (.075, .044, .075, 0, -.012), (.085, .036, .05)], shoe, c=c, seg=14, n=2.4)
        sh.done()
    export('coach')

# ---------------------------------------------------------------- ball (metres) and goal post (yards)

def ball():
    reset()
    lea = mat('Leather', (1, 1, 1), rough=0.55, tex='leather')
    b = Part('Ball', (0, 0, 0), uv=True)
    ts = [-math.cos(PI * i / 20) for i in range(21)]                # more rings near the points
    b.tube([(0, .14 * t, 0) for t in ts], [max(.0008, .0855 * (1 - t * t) ** 0.8) for t in ts], lea, seg=24, caps=False, uv=True, up=(0, 0, -1))
    b.done(); export('ball')

def goalpost():
    reset()
    yel = mat('PostYellow', (0.98, 0.8, 0.05), rough=0.4); pad = mat('PostPad', (0.75, 0.06, 0.08), rough=0.8)
    g = Part('Goalpost', (0, 0, 0))
    neck = [(0, 2, 0), (0, 2, 1.2), (0, 2, 2.2)] + [(0, 2 * math.cos(t), 2.2 + 1.13 * math.sin(t)) for t in np.linspace(0, H, 9)[1:]]
    g.tube(neck, .11, yel, seg=10)
    g.tube([(-3.89, 0, 3.33), (3.89, 0, 3.33)], .08, yel, seg=8)
    for s in (-1, 1): g.tube([(s * 3.89, 0, 3.30), (s * 3.89, 0, 10)], .065, yel, seg=8)
    g.cyl(.3, .3, 2.0, (0, 2, 1.0), pad, seg=14)
    g.done(); export('goalpost')

# ---------------------------------------------------------------- small-town stadium (yards; field is x -26.67..26.67, y -60..60 here)

def oval(r, L, n=20):
    """A running-track shaped loop: two straights (x = +-r, |y| < L) joined by half circles."""
    return [(r * math.cos(PI * i / n), L + r * math.sin(PI * i / n)) for i in range(n + 1)] + [(r * math.cos(PI + PI * i / n), -L + r * math.sin(PI + PI * i / n)) for i in range(n + 1)]

def stadium():
    reset()
    grass = mat('Ground', (0.2, 0.42, 0.14), rough=0.95); track = mat('Track', (0.62, 0.22, 0.16), rough=0.9); tline = mat('TrackLine', (0.92, 0.92, 0.9))
    ble = mat('Bleacher', (0.66, 0.68, 0.71), rough=0.45, metal=0.5); rail = mat('Rail', (0.42, 0.44, 0.47), rough=0.5, metal=0.4)
    ch = mat('CrowdHome', (1, 1, 1), rough=0.9, tex='crowd', ds=True); ca = mat('CrowdAway', (1, 1, 1), rough=0.9, tex='crowd', ds=True)
    pb = mat('PressBox', (0.86, 0.86, 0.84), rough=0.8); glass = mat('Glass', (0.1, 0.16, 0.24), rough=0.1, metal=0.2); acc = mat('TeamAccent', (0.75, 0.06, 0.08))
    roof = mat('Roof', (0.3, 0.31, 0.34), rough=0.7); pole = mat('LightPole', (0.5, 0.52, 0.55), rough=0.5, metal=0.4); lamp = mat('Lamp', (1, 0.98, 0.9), emit=(1, 0.97, 0.86))
    sb = mat('Scoreboard', (0.07, 0.08, 0.1), rough=0.6); ss = mat('ScoreScreen', (0.02, 0.02, 0.03), rough=0.4)
    fence = mat('Fence', (0.6, 0.62, 0.65), rough=0.6, alpha=0.4, ds=True); trunk = mat('Trunk', (0.33, 0.22, 0.13), rough=0.9); leaves = mat('Leaves', (0.14, 0.33, 0.12), rough=0.9)
    bld = mat('Building', (0.72, 0.36, 0.26), rough=0.9); bench = mat('Bench', (0.75, 0.77, 0.8), rough=0.4, metal=0.5)
    rng = np.random.RandomState(21)
    TR_IN, TR_OUT, TR_L, FENCE_R = 34.3, 38.9, 42.0, 39.7

    Part('Ground').quad([(-150, -150, -.02), (150, -150, -.02), (150, 150, -.02), (-150, 150, -.02)], grass, (0, 0, 1)).done()
    t = Part('Track'); A, B = oval(TR_IN, TR_L), oval(TR_OUT, TR_L); n = len(A)
    for i in range(n):
        j = (i + 1) % n; t.quad([(*A[i], -.01), (*B[i], -.01), (*B[j], -.01), (*A[j], -.01)], track, (0, 0, 1), smooth=True)
    for r in (TR_IN + .12, TR_OUT - .12):
        A, B = oval(r - .06, TR_L), oval(r + .06, TR_L)
        for i in range(n):
            j = (i + 1) % n; t.quad([(*A[i], -.004), (*B[i], -.004), (*B[j], -.004), (*A[j], -.004)], tline, (0, 0, 1), smooth=True)
    t.done()

    f = Part('Fence'); F = oval(FENCE_R, TR_L, 14); n = len(F)
    for i in range(n):
        j = (i + 1) % n; f.quad([(*F[i], 0), (*F[j], 0), (*F[j], 1.25), (*F[i], 1.25)], fence, None, smooth=True)
        f.box((.09, .09, 1.3), (*F[i], .65), rail)
        if abs(F[i][0]) > FENCE_R - .01 and abs(F[j][0]) > FENCE_R - .01:                      # extra posts along the straights
            for k in (1, 2, 3): f.box((.09, .09, 1.3), (F[i][0], F[i][1] + (F[j][1] - F[i][1]) * k / 4, .65), rail)
    f.tube([(*p, 1.27) for p in F + [F[0]]], .045, rail, seg=4, caps=False)
    f.done()

    def stand(name, s, x0, rows, L, cmat, aisles):
        """One set of bleachers. s = -1 home side (-X), +1 visitors. x0 = distance of the front from the middle."""
        D, RISE, BASE = .9, .45, 1.2; top = BASE + (rows - 1) * RISE; xb = x0 + rows * D; hl = L / 2
        b = Part(name)
        b.quad([(s * x0, -hl, 0), (s * x0, hl, 0), (s * x0, hl, BASE), (s * x0, -hl, BASE)], ble, (-s, 0, 0))
        for i in range(rows):
            xa, xc, h = s * (x0 + i * D), s * (x0 + (i + 1) * D), BASE + i * RISE
            b.quad([(xa, -hl, h), (xc, -hl, h), (xc, hl, h), (xa, hl, h)], ble, (0, 0, 1))
            if i < rows - 1: b.quad([(xc, -hl, h), (xc, hl, h), (xc, hl, h + RISE), (xc, -hl, h + RISE)], ble, (-s, 0, 0))
            for e in (-1, 1): b.quad([(xa, e * hl, 0), (xc, e * hl, 0), (xc, e * hl, h), (xa, e * hl, h)], ble, (0, e, 0))
        b.quad([(s * xb, -hl, 0), (s * xb, hl, 0), (s * xb, hl, top + 1.3), (s * xb, -hl, top + 1.3)], ble, (s, 0, 0))
        b.quad([(s * (xb - .06), -hl, 0), (s * (xb - .06), hl, 0), (s * (xb - .06), hl, top + 1.3), (s * (xb - .06), -hl, top + 1.3)], ble, (-s, 0, 0))
        # rails: along the front, up both ends
        for z in (BASE + .55, BASE + 1.05): b.box((.07, L, .07), (s * (x0 + .04), 0, z), rail)
        for k in range(int(L // 8) + 1): b.box((.08, .08, 1.05), (s * (x0 + .04), -hl + k * L / (L // 8), BASE + .52), rail)
        for e in (-1, 1):
            for dz in (.55, 1.05): b.tube([(s * (x0 + .04), e * hl, BASE + dz), (s * xb, e * hl, top + dz + RISE)], .04, rail, seg=4)
            for i in range(2, rows, 3): b.box((.08, .08, 1.1), (s * (x0 + i * D), e * hl, BASE + i * RISE + .5), rail)
        for a in aisles:                                                                        # darker aisle steps
            for i in range(rows): b.quad([(s * (x0 + i * D), a - .6, BASE + i * RISE + .012), (s * (x0 + (i + 1) * D), a - .6, BASE + i * RISE + .012), (s * (x0 + (i + 1) * D), a + .6, BASE + i * RISE + .012), (s * (x0 + i * D), a + .6, BASE + i * RISE + .012)], rail, (0, 0, 1))
        b = b.done()
        c = Part('Crowd' + name[9:], (0, 0, 0), uv=True)
        cuts = [-hl + .4] + sorted(aisles) + [hl - .4]
        for i in range(rows):
            h = BASE + i * RISE; x = x0 + i * D + .5; off = rng.rand(); band = (i * 3 + (0 if s < 0 else 1)) % 4
            for k in range(len(cuts) - 1):
                ya, yb = cuts[k] + (.75 if k else 0), cuts[k + 1] - (.75 if k < len(cuts) - 2 else 0)
                ua, ub = ya / 20 + off, yb / 20 + off
                if s > 0: ua, ub = -ua, -ub
                c.quad([(s * x, ya, h + .02), (s * x, yb, h + .02), (s * (x + .16), yb, h + .98), (s * (x + .16), ya, h + .98)], cmat, (-s, 0, 0),
                       uvs=[(ua, band / 4 + .004), (ub, band / 4 + .004), (ub, band / 4 + .246), (ua, band / 4 + .246)])
        c.done()
        return xb, top

    xb, top = stand('BleachersHome', -1, 40.6, 14, 80, ch, [-20, 0, 20])
    stand('BleachersAway', 1, 40.6, 8, 50, ca, [-8.3, 8.3])

    # press box on stilts behind the top row of the home side
    p = Part('PressBox'); x1, x2, zb, zt, hl = -(xb - .2), -(xb + 3.8), top + .35, top + 3.5, 13
    p.box((x1 - x2, 2 * hl, zt - zb), ((x1 + x2) / 2, 0, (zb + zt) / 2), pb)
    p.box((x1 - x2 + 1.2, 2 * hl + .8, .25), ((x1 + x2) / 2 + .3, 0, zt + .12), roof)
    for y in (-hl + 1, -4, 4, hl - 1): p.box((.35, .35, zb), (x2 + .4, y, zb / 2), rail)
    p.quad([(x1 + .03, -hl, zb), (x1 + .03, hl, zb), (x1 + .03, hl, zb + 1.0), (x1 + .03, -hl, zb + 1.0)], acc, (1, 0, 0))
    p.quad([(x1 + .03, -hl + .5, zb + 1.25), (x1 + .03, hl - .5, zb + 1.25), (x1 + .03, hl - .5, zt - .35), (x1 + .03, -hl + .5, zt - .35)], glass, (1, 0, 0))
    for y in np.linspace(-hl + .5, hl - .5, 9)[1:-1]: p.box((.1, .14, zt - zb - 1.6), (x1 + .04, y, (zb + 1.25 + zt - .35) / 2), pb)
    p.done()

    # four light towers aimed at midfield
    lt = Part('Lights')
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y, hgt = sx * 47.5, sy * 57, 27
            lt.cyl(.5, .26, hgt, (x, y, hgt / 2), pole, seg=8)
            lt.mark()
            lt.box((6.4, .5, 2.9), (0, 0, 0), pole)
            for i in range(5):
                for j in range(3):
                    cx, cz = (i - 2) * 1.2, (j - 1) * .9
                    lt.quad([(cx - .5, -.27, cz - .36), (cx + .5, -.27, cz - .36), (cx + .5, -.27, cz + .36), (cx - .5, -.27, cz + .36)], lamp, (0, -1, 0))
            lt.xform(Matrix.Translation((x, y, hgt + .6)) @ Matrix.Rotation(math.atan2(-x, y), 4, 'Z') @ Matrix.Rotation(math.radians(24), 4, 'X'))
    lt.done()

    # scoreboard behind the far (+Z in game = -Y here) end zone, facing the field
    SY = -70
    s_ = Part('Scoreboard')
    for x in (-5, 5): s_.box((.55, .55, 5.2), (x, SY, 2.6), sb)
    s_.box((15, .6, 7.9), (0, SY, 8.5), sb).box((15.5, .8, .3), (0, SY, 12.6), rail)
    s_.box((9, .5, 1.5), (0, SY, 13.5), mat('TeamAccent', (0, 0, 0)))
    s_.done()
    Part('ScoreScreen', (0, SY + .32, 8.5), uv=True).quad([(7, SY + .32, 5), (-7, SY + .32, 5), (-7, SY + .32, 12), (7, SY + .32, 12)], ss, (0, 1, 0), uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]).done()

    # concession stand / field house past the visitors' stands
    h = Part('FieldHouse'); cx, cy, w, dp, ht = 54, 46, 8, 11, 3.3
    h.box((w, dp, ht), (cx, cy, ht / 2), bld)
    for e in (-1, 1):
        h.quad([(cx, cy - dp / 2 - .5, ht + 1.9), (cx, cy + dp / 2 + .5, ht + 1.9), (cx + e * (w / 2 + .6), cy + dp / 2 + .5, ht - .1), (cx + e * (w / 2 + .6), cy - dp / 2 - .5, ht - .1)], roof, (e, 0, 1))
        h.quad([(cx - w / 2, cy + e * dp / 2, ht), (cx + w / 2, cy + e * dp / 2, ht), (cx, cy + e * dp / 2, ht + 1.75)], bld, (0, e, 0))
    xf = cx - w / 2 - .03
    h.quad([(xf, cy - 4.5, 1.2), (xf, cy + 1.5, 1.2), (xf, cy + 1.5, 2.5), (xf, cy - 4.5, 2.5)], glass, (-1, 0, 0))            # serving window
    h.box((.5, 6.4, .12), (xf - .2, cy - 1.5, 1.15), bench)                                                                    # counter
    h.quad([(xf, cy + 3, 0), (xf, cy + 4.3, 0), (xf, cy + 4.3, 2.4), (xf, cy + 3, 2.4)], roof, (-1, 0, 0))                    # door
    h.quad([(xf, cy - dp / 2, 2.75), (xf, cy + dp / 2, 2.75), (xf, cy + dp / 2, 3.25), (xf, cy - dp / 2, 3.25)], mat('TeamAccent', (0, 0, 0)), (-1, 0, 0))
    h.done()

    # team benches, ~6 yards off each sideline
    bn = Part('Benches')
    for sx in (-1, 1):
        for y in (-13, 0, 13):
            bn.box((.42, 8, .07), (sx * 32.7, y, .52), bench).box((.07, 8, .3), (sx * 32.95, y, .82), bench)
            for dy in (-3.4, 0, 3.4): bn.box((.36, .08, .5), (sx * 32.7, y + dy, .25), rail).box((.06, .08, .5), (sx * 32.95, y + dy, .72), rail)
    bn.done()

    # trees outside the fence
    tr = Part('Trees')
    spots = [(-68, -95), (-78, -40), (-72, 15), (-80, 70), (-60, 105), (-25, 112), (20, 108), (55, 98), (74, 70), (70, 18), (76, -30), (66, -78),
             (30, -104), (-20, -100), (-95, -75), (92, 48), (-98, 40), (0, 122), (48, -112), (-48, -112)]
    for x, y in spots:
        k = rng.uniform(.8, 1.35); ht = 5.5 * k
        tr.cyl(.55 * k, .3 * k, ht, (x, y, ht / 2), trunk, seg=6, caps=False)
        tr.ico((x, y, ht + 2.6 * k), (4.4 * k, 4.2 * k, 4.0 * k), leaves, rot=(rng.rand(), rng.rand(), rng.rand() * 6))
        tr.ico((x + rng.uniform(-2, 2) * k, y + rng.uniform(-2, 2) * k, ht + 5.6 * k), (3.0 * k, 3.1 * k, 2.8 * k), leaves, rot=(rng.rand(), rng.rand(), rng.rand() * 6))
    tr.done()
    export('stadium')

tex_grass(); tex_fabric(); tex_leather(); tex_crowd()
for fn in (player, coach, ball, goalpost, stadium): fn()
print('ALL DONE ->', OUT)
