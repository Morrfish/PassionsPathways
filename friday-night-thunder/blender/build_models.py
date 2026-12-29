"""FRIDAY NIGHT THUNDER: builds every 3D model and texture with Blender (4.x).
Run:  blender -b -P friday-night-thunder/blender/build_models.py
Writes ../models/player.glb, coach.glb, ball.glb, goalpost.glb, stadium.glb, mascot.glb, cheer.glb, fan.glb and ../models/tex/grass.jpg
(FNT_ONLY=mascot,cheer,fan builds only the models named)

The game moves the player by turning NAMED PARTS (no skeleton), and re-colours by MATERIAL NAME,
so the names, the parent/child tree and each part's origin (its joint) are the contract.
Everything is built here in Blender space: Z up, the character faces -Y (which becomes +Z in the game),
the character's own left is +X.  player/coach/ball are in metres, goalpost/stadium are in YARDS.
All geometry is typed in WORLD positions; each Part is then moved so its origin sits on its joint."""
import bpy, bmesh, math, os, tempfile
import numpy as np
from mathutils import Matrix, Vector, Euler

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
    """The football player, rebuilt Dec 2026: shoulder-pad shells, shaped arms and legs, gloved fingers, cleats, a face.
    Same part names, pivots (joints) and material names as before, so models.js poses and dresses it unchanged."""
    reset()
    JERSEY_UV, PANTS_UV = (22, 20), (18, 18)       # how many times the cloth texture repeats (around, per metre)
    jer = mat('Jersey', (0.75, 0.06, 0.08), tex='jersey'); pan = mat('Pants', (0.95, 0.95, 0.95), tex='pants')
    und = mat('Undershirt', (0.95, 0.95, 0.95)); skin = mat('Skin', (0.78, 0.56, 0.42), rough=0.6); belt = mat('Belt', (0.08, 0.08, 0.09))
    pad = mat('Pad', (0.93, 0.93, 0.93)); towel = mat('Towel', (0.97, 0.97, 0.97), ds=True)
    hel = mat('Helmet', (0.75, 0.06, 0.08), rough=0.25, ds=True); fm = mat('Facemask', (0.55, 0.57, 0.6), rough=0.4, metal=0.3)
    strap = mat('Strap', (0.95, 0.95, 0.95)); stripe = mat('Stripe', (0.97, 0.97, 0.97), rough=0.3)
    visor = mat('Visor', (0.05, 0.08, 0.14), rough=0.1, alpha=0.6, ds=True); eye = mat('Eye', (0.06, 0.04, 0.03), rough=0.4)
    ewhite = mat('EyeWhite', (0.93, 0.92, 0.89), rough=0.4)
    glove = mat('Glove', (0.92, 0.92, 0.92)); band = mat('Band', (0.97, 0.97, 0.97)); pstr = mat('PantStripe', (0.75, 0.06, 0.08))
    sock = mat('Sock', (0.95, 0.95, 0.95)); shoe = mat('Shoe', (0.07, 0.07, 0.08), rough=0.5)
    nf = mat('NumFront', (1, 1, 1)); nb = mat('NumBack', (1, 1, 1)); trim = mat('Trim', (0.97, 0.97, 0.97)); nameb = mat('NameBack', (1, 1, 1)); ll = mat('LogoL', (1, 1, 1), rough=0.3); lr = mat('LogoR', (1, 1, 1), rough=0.3)
    TN = 2.3                                        # torso boxiness
    MID = [(1.03, .174, .128), (1.06, .180, .132), (1.12, .186, .138), (1.185, .192, .142)]
    # the jersey over the pads: narrow waist, full chest (pushed forward), broad back; the pad shells add the shoulder width
    JER = [(1.052, .178, .131), (1.060, .188, .138, 0, .002), (1.12, .196, .145, 0, .002), (1.18, .207, .155, 0, -.002), (1.24, .222, .166, 0, -.006),
           (1.30, .246, .182, 0, -.009), (1.36, .272, .196, 0, -.010), (1.42, .286, .204, 0, -.008), (1.468, .282, .198, 0, -.004),
           (1.505, .258, .184), (1.530, .212, .156), (1.546, .150, .118), (1.553, .100, .096)]
    BODY = JER

    # ---- hips (a little seat at the back)
    hips = Part('Hips', (0, 0, 0.95), uv=True)
    HIP = [(.80, .07, .08), (.83, .15, .115, 0, .006), (.90, .186, .138, 0, .008), (.98, .182, .133, 0, .004), (1.045, .168, .124)]
    hips.loft(HIP, pan, seg=24, n=2.4, tex=PANTS_UV)
    hips.loft([(1.012, .178, .130), (1.018, .185, .136), (1.050, .180, .132), (1.056, .170, .125)], belt, seg=24, n=2.4, cap0=False, cap1=False)
    hips.box((.040, .012, .032), (0, -.138, 1.034), mat('Facemask', (0, 0, 0)))                      # belt buckle
    for s in (-1, 1):
        a0 = 0 if s > 0 else PI
        hips.patch(lambda u, v, a0=a0: surf(HIP, (0, 0), 2.4, a0 + (u - .5) * .30, .93 + v * .085, .004), 2, 2, pstr, (s, 0, 0), uv=False)
    hips = hips.done()

    # ---- torso
    torso = Part('Torso', (0, 0, 1.05), hips, uv=True)
    torso.loft(JER + [(1.547, .078, .076)], jer, seg=28, n=TN, cap0=False, cap1=False, tex=JERSEY_UV)
    torso.loft([(1.540, .112, .100), (1.548, .118, .104), (1.556, .104, .098)], trim, seg=28, n=2.2, cap0=False, cap1=False)   # collar
    # shoulder-pad shells: a flat, boxy shell from the collar out past the shoulder, tipped down a little at the outside
    EPA = [(0, .100, .016, 0, -.010), (.04, .138, .034, 0, .000), (.10, .152, .046, 0, .008), (.155, .150, .046, 0, .008), (.198, .138, .040, 0, .004), (.224, .110, .028), (.232, .066, .014)]
    def epa_M(s):
        a = math.radians(17); Z_ = Vector((s * math.cos(a), 0, -math.sin(a))); X_ = Vector((0, 1, 0)); Y_ = Z_.cross(X_)
        R = Matrix((X_, Y_, Z_)).transposed().to_4x4(); return Matrix.Translation((s * .090, -.004, 1.522)) @ R
    def epa_pt(s, lz, lx, off=0.0):                 # a point on the TOP of shell s: lz = distance out, lx = front(-)/back(+)
        rx, ry, dx, dy = ring_at(EPA, lz); k = max(0.0, 1 - abs(lx / rx) ** 3) ** (1 / 3)
        return epa_M(s) @ Vector((lx, dy + ry * k + off, lz))
    for s in (-1, 1):
        torso.mark().loft(EPA, jer, seg=20, n=2.7, tex=JERSEY_UV).xform(epa_M(s))
    torso = torso.done()
    Part('Midriff', (0, 0, 1.05), torso).loft(MID, und, seg=28, n=TN, cap0=False, cap1=False).done()

    def chest(u, v, back, x0, z0, z1, off):
        x = (u - .5) * 2 * x0 * (-1 if back else 1); z = z0 + v * (z1 - z0)
        rx, ry, dx, dy = ring_at(BODY, z)
        y = (ry + off) * (1 - abs(x / rx) ** TN) ** (1 / TN)
        return Vector((x, dy + y if back else dy - y, z))
    Part('NumFront', (0, 0, 1.33), torso, uv=True).patch(lambda u, v: chest(u, v, False, .150, 1.190, 1.430, .005), 6, 6, nf, (0, -1, 0)).done()
    Part('NumBack', (0, 0, 1.33), torso, uv=True).patch(lambda u, v: chest(u, v, True, .165, 1.180, 1.440, .005), 6, 6, nb, (0, 1, 0)).done()
    Part('NameBack', (0, 0, 1.47), torso, uv=True).patch(lambda u, v: chest(u, v, True, .160, 1.446, 1.498, .006), 6, 2, nameb, (0, 1, 0)).done()
    for s, sd in ((1, 'L'), (-1, 'R')):               # small numbers on top of the shoulder pads
        Part('NumSh' + sd, tuple(epa_pt(s, .12, 0, .01)), torso, uv=True).patch(
            lambda u, v, s=s: epa_pt(s, .07 + (u if s > 0 else 1 - u) * .10, (v - .5) * .11 * (1 if s > 0 else 1), .004), 4, 4, nf, (0, 0, 1)).done()
    nr = Part('NeckRoll', (0, .10, 1.57), torso)
    pts = [(.138 * math.cos(a), .018 + .13 * math.sin(a), 1.572 - .012 * abs(math.cos(a))) for a in np.linspace(-0.25, PI + 0.25, 15)]
    nr.tube(pts, [.018, .034] + [.043] * 11 + [.034, .018], pad, seg=10, squash=(1, 0.85), up=(0, 0, 1)).done()

    rp = Part('RibPads', (0, 0, 1.15), torso)
    def rib(u, v):
        a = math.radians(-50) + u * math.radians(280); z = 1.06 + v * .15
        bump = min(1, math.sin(PI * u) * 9) * math.sin(PI * v) ** 0.5 * (0.85 + 0.15 * abs(math.sin(u * PI * 9)))
        return surf(BODY, (0, 0), TN, a, z, -.012 + .04 * bump)
    rp.patch(rib, 36, 5, jer, lambda p: Vector((p.x, p.y, 0)), uv=False).done()

    tw = Part('Towel', (.07, -.137, 1.04), torso)
    tw.patch(lambda u, v: Vector((.07 + (u - .5) * (.085 + .02 * (1 - v)), -.141 - .012 * math.sin(v * H) - .006 * math.cos(u * PI * 3) * (1 - v) - .004, 0.855 + v * .195)), 4, 5, towel, (0, -1, 0), uv=False).done()

    # ---- head and helmet
    HS = Matrix.Translation((0, 0, -.025)) @ Matrix.Translation((0, 0, 1.60)) @ Matrix.Scale(1.13, 4) @ Matrix.Translation((0, 0, -1.60))   # big arcade helmet
    hpv = lambda q: tuple(HS @ Vector(q))
    head = Part('Head', (0, 0, 1.50), torso)
    head.loft([(1.46, .070, .068), (1.55, .066, .064, 0, .004), (1.63, .060, .060, 0, .01)], skin, c=(0, .005), seg=14)       # neck
    # the face: a jaw that comes forward to the chin, cheekbones, a rounded skull
    HEADR = [(1.585, .020, .018, 0, -.068), (1.592, .048, .040, 0, -.060), (1.612, .070, .070, 0, -.034), (1.642, .084, .094, 0, -.014),
             (1.678, .093, .106, 0, -.005), (1.712, .095, .108), (1.744, .089, .101, 0, .005), (1.770, .072, .084, 0, .008), (1.787, .042, .052, 0, .008), (1.793, .012, .014, 0, .008)]
    head.loft(HEADR, skin, seg=22, n=2.15)
    head.sph((0, -.097, 1.708), (.074, .016, .012), skin, seg=12)                                  # brow
    head.sph((0, -.110, 1.668), (.015, .016, .023), skin, seg=10).sph((0, -.116, 1.652), (.020, .010, .009), skin, seg=8)   # nose
    for s in (-1, 1):
        head.sph((s * .034, -.097, 1.690), (.017, .008, .0105), ewhite, seg=10)                      # eyes
        head.sph((s * .033, -.1035, 1.690), (.0075, .004, .0078), eye, seg=8)
        head.sph((s * .036, -.1045, 1.7135), (.020, .0045, .0045), eye, seg=8, rot=(0, s * .18, 0))  # eyebrows
        head.sph((s * .066, -.083, 1.655), (.022, .014, .018), skin, seg=8)                          # cheeks
        head.sph((s * .093, .004, 1.680), (.012, .024, .030), skin, seg=8)                           # ears
    head.sph((0, -.101, 1.627), (.022, .0045, .0035), eye, seg=8)                                   # mouth
    C, RAD = Vector((0, .01, 1.70)), Vector((.138, .160, .147))
    SQ = .80                                         # under 1 = flatter sides, so the shell is less of a ball
    tl = math.radians(12); d = Vector((0, -math.cos(tl), -math.sin(tl))); e1 = Vector((1, 0, 0)); e2 = d.cross(e1)
    def hp(th, ph, s=1.0):
        q = math.cos(th) * d + math.sin(th) * (math.cos(ph) * e1 + math.sin(ph) * e2)
        r = Vector((RAD.x * math.copysign(abs(q.x) ** SQ, q.x), RAD.y * q.y, RAD.z * q.z)) * s
        r.z = max(r.z, (-.100 + .034 * r.y / RAD.y) * s)   # cut the bottom off: low jaw flaps in front, higher at the neck
        return C + r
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
    def bar(z0, z1, r=.0086):                        # facemask: three bars that sweep up to the temples, two uprights
        pts = []
        for a in np.linspace(-1, 1, 17):
            al = a * math.radians(100); w = abs(a) ** 2.6
            pts.append((.131 * math.sin(al) * (1 - .04 * (1 - w)), -.03 - .176 * math.cos(al) + .012 * w, z0 + (z1 - z0) * w))
        head.tube(pts, r, fm, seg=6)
    bar(1.596, 1.652); bar(1.630, 1.672); bar(1.666, 1.694)
    for s in (-1, 1):
        head.tube([(s * .04, -.196, 1.592), (s * .04, -.2, 1.63), (s * .04, -.197, 1.67)], .008, fm, seg=6)
        head.tube([(s * .105, -.142, 1.60), (s * .108, -.148, 1.64), (s * .104, -.138, 1.675), (s * .092, -.118, 1.742)], .008, fm, seg=6)
    for s in (-1, 1): head.sph((s * .1215, .035, 1.630), (.007, .019, .019), eye, seg=10)          # ear holes
    head.tube([tuple(hp(rim(a) * 1.04, a, 1.012)) for a in np.linspace(math.radians(52), math.radians(128), 9)], .0095, strap, seg=6)   # forehead bumper
    head.tube([(.062 * math.sin(a), C.y + RAD.y * 1.0 * math.cos(a * .42), 1.636) for a in np.linspace(-1.2, 1.2, 7)], .0095, strap, seg=6)   # neck bumper
    head.sph((0, -.086, 1.586), (.04, .022, .024), strap, seg=10)                                    # chin strap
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
            return Vector((s * RAD.x * 1.018 * math.sqrt(max(0, 1 - yy * yy - zz * zz)) ** SQ, y, z))
        Part(nm, hpv((s * .138, .018, 1.712)), head, uv=True).patch(logo, 5, 5, m, (s, 0, 0)).xform(HS).done()
    vz = Part('Visor', hpv((0, -.14, 1.71)), head)
    vz.patch(lambda u, v: ell((u - .5) * math.radians(128), 1.668 + v * .086, 0.975), 12, 3, visor, (0, -1, 0), uv=False).xform(HS).done()

    # ---- arms: deltoid under the pad, biceps in front, an elbow that overlaps so bending never opens a gap
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .30, 0)
        UA = [(1.095, .040, .044), (1.115, .064, .068), (1.17, .076, .080, 0, -.002), (1.24, .086, .092, s * .002, -.007), (1.31, .092, .098, s * .004, -.008),
              (1.38, .100, .104, s * .008, -.002), (1.44, .096, .100, s * .004, .002), (1.475, .062, .066)]
        ua = Part('UpperArm' + sd, (s * .30, 0, 1.42), torso, uv=True)
        ua.loft(UA, skin, c=c, seg=16)
        SL = [(1.318, .098, .104, s * .004, -.008), (1.326, .106, .112, s * .004, -.007), (1.40, .110, .114, s * .008, -.002), (1.458, .098, .102, s * .004, .002), (1.478, .070, .074)]
        ua.loft(SL, jer, c=c, seg=16, cap0=False, tex=JERSEY_UV)
        for z0, z1 in ((1.334, 1.350), (1.360, 1.372)):      # sleeve stripes
            ua.loft([(z,) + tuple(v + (.004 if i < 2 else 0) for i, v in enumerate(ring_at(SL, z))) for z in (z0, z1)], trim, c=c, seg=16, cap0=False, cap1=False)
        ua = ua.done()
        Part('TeeSleeve' + sd, (s * .30, 0, 1.30), ua).loft([(1.200, .084, .089, s * .002, -.006), (1.208, .091, .096, s * .002, -.007), (1.30, .097, .103, s * .004, -.008), (1.33, .099, .105, s * .004, -.008)], und, c=c, seg=16, cap0=False, cap1=False).done()
        fa = Part('Forearm' + sd, (s * .30, 0, 1.14), ua)
        fa.sph((c[0], .004, 1.138), (.068, .072, .066), skin, seg=14)                                 # elbow
        FA = [(.892, .046, .048), (.905, .050, .052), (.96, .058, .061, 0, -.002), (1.03, .070, .073, s * .002, -.004), (1.09, .076, .078, s * .003, -.004), (1.14, .066, .068), (1.165, .040, .042)]
        fa.loft(FA, skin, c=c, seg=16)
        # gloved hand: palm faces the leg, four curled fingers and a thumb
        x0 = c[0]
        fa.loft([(.808, .022, .040), (.822, .027, .050), (.86, .030, .054), (.885, .033, .050), (.902, .036, .046)], glove, c=(x0, -.004), seg=12, n=2.6)
        for y, L in ((-.033, .95), (-.011, 1.0), (.011, .96), (.032, .84)):
            fa.tube([(x0 + s * .002, y, .818), (x0 - s * .002, y, .818 - .030 * L), (x0 - s * .012, y * .96, .818 - .052 * L), (x0 - s * .026, y * .92, .818 - .060 * L)], [.0122, .0118, .0112, .0102], glove, seg=6)
        fa.tube([(x0 - s * .016, -.040, .872), (x0 - s * .030, -.056, .850), (x0 - s * .038, -.060, .826), (x0 - s * .040, -.054, .808)], [.0135, .0128, .0118, .0105], glove, seg=6)
        fa = fa.done()
        Part('Wristband' + sd, (s * .30, 0, .93), fa).loft([(.900, .053, .055), (.906, .058, .060), (.952, .064, .067, 0, -.002), (.958, .059, .062, 0, -.002)], band, c=c, seg=16, cap0=False, cap1=False).done()

    # ---- legs: quads in front, calves behind, cleats with a white sole and laces
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .112, 0)
        TH = [(.455, .062, .066), (.47, .074, .078), (.52, .086, .092, 0, -.004), (.60, .100, .110, s * .004, -.010), (.70, .112, .124, s * .008, -.010),
              (.80, .120, .130, s * .006, -.006), (.90, .118, .130), (.935, .090, .10)]
        th = Part('Thigh' + sd, (s * .112, 0, .90), hips, uv=True)
        th.loft(TH, pan, c=c, seg=18, tex=PANTS_UV)
        th.sph((c[0], -.066, .530), (.052, .030, .058), pan, seg=10, tex=PANTS_UV)            # knee pad
        th.sph((c[0] + s * .004, -.094, .72), (.060, .030, .11), pan, seg=10, tex=PANTS_UV)    # thigh pad
        a0 = 0 if s > 0 else PI
        th.patch(lambda u, v, a0=a0, c=c: surf(TH, c, 2, a0 + (u - .5) * .42, .468 + v * .43, .004), 2, 8, pstr, (s, 0, 0), uv=False)
        th = th.done()
        sh = Part('Shin' + sd, (s * .112, 0, .49), th, uv=True)
        sh.sph((c[0], -.004, .49), (.076, .080, .072), pan, seg=14, tex=PANTS_UV)               # knee, still in the pants
        sh.loft([(.085, .046, .050), (.13, .049, .054, 0, .004), (.20, .060, .068, 0, .012), (.29, .075, .086, 0, .020), (.36, .078, .088, 0, .016), (.44, .072, .076, 0, .006), (.47, .068, .070), (.50, .060, .062)], sock, c=c, seg=16)
        SHOE = [(0, .034, .040, 0, .050), (.022, .046, .056, 0, .060), (.07, .052, .068, 0, .072), (.13, .054, .058, 0, .062), (.19, .056, .044, 0, .048),
                (.245, .052, .034, 0, .038), (.285, .040, .024, 0, .030), (.300, .022, .014, 0, .026)]
        R = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()            # loft axis (heel to toe) -> forward (-Y), ring "y" -> up
        sh.mark().loft(SHOE, shoe, c=(c[0], 0), seg=16, n=2.5).xform(Matrix.Translation((0, .088, 0)) @ R)
        SOLE = [(0, .036, .010, 0, .010), (.02, .048, .011, 0, .010), (.15, .054, .011, 0, .009), (.27, .050, .011, 0, .010), (.302, .030, .010, 0, .012)]
        sh.mark().loft(SOLE, pad, c=(c[0], 0), seg=14, n=3.0).xform(Matrix.Translation((0, .090, 0)) @ R)
        for k in range(4):                                                   # laces across the top of the foot
            yk = -.020 - k * .026; zk = .118 - k * .016
            sh.tube([(c[0] - .024, yk, zk - .004), (c[0], yk - .002, zk + .002), (c[0] + .024, yk, zk - .004)], .0045, strap, seg=5)
        sh.done()
    export('player')

# ---------------------------------------------------------------- the sideline coach (metres)

def coach():
    """The sideline coach (rebuilt Dec 2026): team polo with a fold-down collar and buttons, a ball cap with panels,
    a headset, a whistle on a lanyard, pleated slacks, real shoes and fingers. Stands still; same parts and materials as before."""
    reset()
    shirt = mat('Shirt', (0.75, 0.06, 0.08)); slk = mat('Slacks', (0.72, 0.66, 0.52)); skin = mat('Skin', (0.8, 0.58, 0.44), rough=0.6)
    cap = mat('Cap', (0.75, 0.06, 0.08)); hair = mat('Hair', (0.2, 0.15, 0.1)); shoe = mat('Shoe', (0.95, 0.95, 0.95), rough=0.5)
    hs = mat('Headset', (0.06, 0.06, 0.07), rough=0.4); clip = mat('Clipboard', (0.5, 0.33, 0.16)); pap = mat('Paper', (0.96, 0.96, 0.93))
    ew = mat('EyeWhite', (0.93, 0.92, 0.89), rough=0.4); pu = mat('Pupil', (0.05, 0.04, 0.03)); ink = mat('Ink', (0.15, 0.2, 0.45))
    btn = mat('Button', (0.92, 0.92, 0.9), rough=0.3); whs = mat('Whistle', (0.75, 0.77, 0.8), rough=0.25, metal=0.8); sole = mat('Sole', (0.85, 0.84, 0.8))
    lan = mat('Lanyard', (0.95, 0.95, 0.95))
    hips = Part('Hips', (0, 0, 0.95))
    HIP = [(.79, .06, .07), (.82, .138, .112, 0, .004), (.90, .162, .128, 0, .006), (1.0, .166, .134, 0, -.006), (1.04, .162, .130, 0, -.010)]
    hips.loft(HIP, slk, seg=22, n=2.3)
    hips.loft([(.995, .170, .138, 0, -.006), (1.035, .166, .134, 0, -.010)], hs, seg=22, n=2.3, cap0=False, cap1=False)                   # belt
    hips.box((.04, .012, .03), (0, -.146, 1.015), whs)                                                                                   # buckle
    for s in (-1, 1):
        for a in (.35, 1.25, 1.95): hips.box((.012, .01, .04), tuple(surf(HIP, (0, 0), 2.3, -a if s > 0 else PI + a, 1.015, .006)), slk, rot=(0, 0, 0))   # belt loops
    hips = hips.done()
    torso = Part('Torso', (0, 0, 1.05), hips)
    # a coach's build: a bit of a belly, round shoulders
    T = [(1.02, .164, .131, 0, -.010), (1.08, .176, .146, 0, -.022), (1.15, .184, .150, 0, -.026), (1.22, .188, .144, 0, -.018), (1.30, .198, .132, 0, -.006),
         (1.37, .206, .118), (1.415, .196, .106), (1.445, .150, .092), (1.462, .074, .070), (1.455, .058, .058)]
    torso.loft(T, shirt, seg=24, n=2.3, cap0=False, cap1=False)
    torso.loft([(1.02, .168, .135, 0, -.010), (1.045, .169, .136, 0, -.011)], shirt, seg=24, n=2.3, cap0=False, cap1=False)                # shirt hem tucked over the belt
    # polo collar: a stand-up band, then the flap folding down over it
    torso.loft([(1.452, .066, .068), (1.488, .070, .072, 0, .004), (1.494, .066, .068, 0, .004)], shirt, seg=16, cap0=False, cap1=False)
    torso.loft([(1.492, .074, .076, 0, .004), (1.462, .096, .090, 0, .006), (1.450, .100, .094, 0, .008)], shirt, seg=16, cap0=False, cap1=False)
    torso.box((.016, .006, .11), (0, -.104, 1.395), shirt, rot=(-.30, 0, 0))                                                         # placket
    for z in (1.43, 1.39, 1.35): torso.cyl(.0055, .0055, .004, (0, -.108 - (1.43 - z) * .30, z), btn, rot=(H - .3, 0, 0), seg=8)
    # whistle on a lanyard
    lpath = [surf(T, (0, 0), 2.3, -H + s * (1 - t) * .62, 1.452 - t * .17, .006 + .004 * t) for s in (-1, 1) for t in (np.linspace(0, 1, 6) if s < 0 else np.linspace(1, 0, 6))]
    torso.tube([tuple(q) for q in lpath], .0042, lan, seg=4, caps=False)
    wy = surf(T, (0, 0), 2.3, -H, 1.268, .016).y
    torso.cyl(.010, .012, .042, (0, wy, 1.268), whs, rot=(0, H, 0), seg=10).cyl(.006, .006, .026, (.028, wy, 1.268), whs, rot=(0, H, 0), seg=8)
    torso = torso.done()
    head = Part('Head', (0, 0, 1.46), torso)
    head.loft([(1.43, .054, .056), (1.50, .052, .054, 0, .004), (1.56, .050, .054, 0, .01)], skin, c=(0, .004), seg=12)
    HEADR = [(1.505, .018, .016, 0, -.062), (1.512, .044, .036, 0, -.056), (1.53, .064, .064, 0, -.032), (1.56, .078, .088, 0, -.014),
             (1.595, .087, .099, 0, -.005), (1.63, .089, .101), (1.66, .084, .095, 0, .004), (1.69, .068, .080, 0, .006), (1.708, .040, .048, 0, .006), (1.714, .012, .014, 0, .006)]
    head.loft(HEADR, skin, seg=20, n=2.15)
    head.sph((0, -.101, 1.619), (.062, .013, .010), skin, seg=10)                                       # brow
    head.sph((0, -.110, 1.586), (.013, .015, .022), skin, seg=8).sph((0, -.115, 1.571), (.018, .009, .008), skin, seg=8)   # nose
    for s in (-1, 1):
        head.sph((s * .031, -.0985, 1.603), (.015, .007, .0095), ew, seg=10).sph((s * .030, -.1040, 1.603), (.0068, .0035, .0072), pu, seg=8)
        head.sph((s * .033, -.1055, 1.625), (.019, .005, .0048), hair, seg=8, rot=(0, -s * .12, 0))            # eyebrows
        head.sph((s * .087, .004, 1.598), (.012, .022, .028), skin, seg=8)                                    # ears
        head.sph((s * .06, -.074, 1.573), (.02, .013, .016), skin, seg=8)                                     # cheeks
    head.tube([(.024 * math.sin(a), -.1005 - .002 * math.cos(a), 1.547 + .003 * math.cos(a)) for a in np.linspace(-1.1, 1.1, 5)], .0032, pu, seg=4)   # mouth
    head.sph((0, .022, 1.61), (.091, .090, .085), hair, seg=16)                                          # hair under the cap
    for s in (-1, 1): head.sph((s * .084, .012, 1.615), (.012, .05, .036), hair, seg=8)                  # sideburns
    # ball cap: six panels (seams), a button, a curved bill, a strap at the back
    NP = 24
    def cp(k, e, s=1.0): a = 2 * PI * k / NP; return Vector((.095 * s * math.cos(a) * math.cos(e), .006 + .106 * s * math.sin(a) * math.cos(e), 1.638 + .082 * s * math.sin(e)))
    R = [[head.bm.verts.new(cp(k, e)) for k in range(NP)] for e in np.linspace(-0.14, H * 0.94, 8)]
    for j in range(7):
        for k in range(NP): head._face((R[j][k], R[j][(k + 1) % NP], R[j + 1][(k + 1) % NP], R[j + 1][k]), cap)
    head._face(R[-1], cap)
    for k in range(0, NP, NP // 6): head.tube([cp(k, e, 1.012) for e in np.linspace(.05, H * .9, 6)], .0028, cap, seg=4)
    head.sph((0, .006, 1.721), (.013, .013, .007), cap, seg=8)
    head.sph((0, -.122, 1.640), (.080, .078, .007), cap, seg=14, rot=(-.14, 0, 0))                    # bill
    head.sph((0, -.122, 1.6455), (.074, .072, .004), cap, seg=14, rot=(-.14, 0, 0))
    head.box((.06, .006, .014), (0, .108, 1.62), hs)
    # headset: band over the cap, ear cups, boom mic
    head.tube([(.104 * math.cos(a), .012, 1.61 + .128 * math.sin(a)) for a in np.linspace(0, PI, 13)], .009, hs, seg=6, squash=(1, 1.6), up=(0, 1, 0))
    for s in (-1, 1): head.cyl(.034, .034, .03, (s * .104, .004, 1.60), hs, rot=(0, H, 0), seg=14).cyl(.026, .026, .006, (s * .121, .004, 1.60), hs, rot=(0, H, 0), seg=14)
    head.tube([(.108, -.01, 1.585), (.095, -.07, 1.555), (.05, -.112, 1.548)], .005, hs, seg=5).sph((.042, -.114, 1.548), (.014, .01, .01), hs, seg=8)
    head.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .225, 0)
        ua = Part('UpperArm' + sd, (s * .225, 0, 1.40), torso)
        ua.loft([(1.11, .040, .042), (1.14, .046, .048), (1.22, .052, .054, 0, -.003), (1.30, .056, .058, 0, -.004), (1.40, .056, .058)], skin, c=c, seg=12)
        ua.loft([(1.228, .058, .060, 0, -.003), (1.236, .064, .066, 0, -.003), (1.34, .070, .072), (1.40, .068, .070), (1.44, .046, .050)], shirt, c=c, seg=14, cap0=False)   # polo sleeve
        ua.loft([(1.236, .0645, .0665, 0, -.003), (1.246, .0655, .0675, 0, -.003)], shirt, c=c, seg=14, cap0=False, cap1=False)           # sleeve band
        ua = ua.done()
        fa = Part('Forearm' + sd, (s * .225, 0, 1.12), ua)
        fa.sph((c[0], .002, 1.12), (.046, .048, .046), skin, seg=10)
        fa.loft([(.865, .031, .033), (.88, .034, .037), (.96, .040, .042), (1.04, .047, .049, 0, -.002), (1.12, .044, .046)], skin, c=c, seg=12)
        x0 = c[0]
        fa.loft([(.79, .018, .034), (.80, .022, .042), (.835, .024, .045), (.86, .027, .040), (.875, .030, .036)], skin, c=(x0, -.004), seg=10, n=2.6)   # hand
        if s > 0:                                                                       # left hand grips the clipboard against the leg
            fa.box((.012, .23, .31), (c[0] + .034, -.03, .80), clip).box((.004, .20, .26), (c[0] + .042, -.03, .79), pap)
            fa.box((.014, .07, .022), (c[0] + .044, -.03, .932), whs).box((.008, .02, .016), (c[0] + .052, -.03, .946), whs)    # metal clip
            for k in range(7):                                                          # a play drawn on the sheet: lines and x's
                z = .72 + k * .03; fa.box((.002, .12 - (k % 3) * .03, .0035), (c[0] + .045, -.03 - (k % 2) * .02, z), ink)
            for y, z in ((-.09, .86), (-.03, .87), (.03, .86)): fa.box((.002, .014, .014), (c[0] + .045, y, z), ink, rot=(.78, 0, 0))
            for y, L in ((-.026, .9), (-.008, 1), (.010, .95), (.026, .82)):
                fa.tube([(x0 + .006, y, .80), (x0 + .03, y, .795 - .02 * L), (x0 + .046, y, .80 - .03 * L)], .0085, skin, seg=5)
        else:
            for y, L in ((-.026, .9), (-.008, 1), (.010, .95), (.026, .82)):
                fa.tube([(x0 + s * .002, y, .795), (x0 - s * .002, y, .795 - .024 * L), (x0 - s * .010, y * .96, .795 - .042 * L), (x0 - s * .020, y * .92, .795 - .048 * L)], .0085, skin, seg=5)
        fa.tube([(x0 - s * .012, -.034, .846), (x0 - s * .022, -.046, .826), (x0 - s * .028, -.048, .806)], [.0095, .009, .008], skin, seg=5)   # thumb
        fa.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .092, 0)
        TH = [(.47, .058, .064), (.60, .072, .080), (.80, .090, .102), (.90, .094, .106), (.93, .07, .085)]
        th = Part('Thigh' + sd, (s * .092, 0, .90), hips)
        th.loft(TH, slk, c=c, seg=16)
        th.tube([tuple(surf(TH, c, 2, -H, z, .002)) for z in np.linspace(.49, .90, 5)], .0035, slk, seg=4)            # front crease
        a0 = 0 if s > 0 else PI
        th.tube([tuple(surf(TH, c, 2, a0 - s * .55, z, .002)) for z in (.88, .83, .79)], .003, hs, seg=4)            # pocket seam
        th = th.done()
        sh = Part('Shin' + sd, (s * .092, 0, .50), th)
        sh.sph((c[0], 0, .50), (.060, .066, .060), slk, seg=10)
        SH = [(.065, .055, .064, 0, -.004), (.085, .056, .066, 0, -.004), (.30, .055, .062), (.50, .058, .064)]
        sh.loft(SH, slk, c=c, seg=16)
        sh.tube([tuple(surf(SH, c, 2, -H, z, .002)) for z in np.linspace(.08, .48, 5)], .0035, slk, seg=4)            # front crease
        SHOE = [(0, .032, .036, 0, .046), (.02, .044, .050, 0, .054), (.06, .050, .060, 0, .062), (.12, .050, .052, 0, .052), (.18, .050, .040, 0, .040),
                (.235, .046, .030, 0, .032), (.27, .034, .022, 0, .026), (.282, .018, .012, 0, .022)]
        Rm = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
        sh.mark().loft(SHOE, shoe, c=(c[0], 0), seg=14, n=2.5).xform(Matrix.Translation((0, .084, 0)) @ Rm)
        sh.mark().loft([(0, .034, .009, 0, .009), (.02, .046, .010, 0, .009), (.15, .052, .010, 0, .009), (.25, .046, .010, 0, .010), (.284, .026, .009, 0, .011)], sole, c=(c[0], 0), seg=12, n=3.0).xform(Matrix.Translation((0, .086, 0)) @ Rm)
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

# ---------------------------------------------------------------- the team mascot (metres): a plush costume, one body, 17 heads
# Same part names as the player, so the game poses it with the same code. The game shows ONE Head_* node and hides the rest,
# and colours everything by material name (Fur, Fur2, Shirt, ...).

def mascot():
    """Sideline mascot (rebuilt Dec 2026): one costume body (round jersey with a V collar and stripes, a light belly,
    big paws, big sneakers) and 18 heads; the game shows one head (Head_<type>) and colours everything by material.
    Part names, joints, head names and material names are the same as before."""
    reset()
    fur = mat('Fur', (0.55, 0.36, 0.2), rough=0.9); fur2 = mat('Fur2', (0.9, 0.82, 0.68), rough=0.9); shirt = mat('Shirt', (0.75, 0.06, 0.08)); trim = mat('Trim', (0.95, 0.95, 0.95))
    shoe = mat('Shoe', (0.12, 0.12, 0.14), rough=0.5); ew = mat('EyeWhite', (0.97, 0.97, 0.97), rough=0.3); pu = mat('Pupil', (0.03, 0.03, 0.04), rough=0.3)
    nose = mat('Nose', (0.06, 0.05, 0.05), rough=0.4); mouth = mat('Mouth', (0.25, 0.05, 0.06)); tongue = mat('Tongue', (0.9, 0.4, 0.45)); teeth = mat('Teeth', (0.97, 0.96, 0.9), rough=0.4)
    horn = mat('Horn', (0.9, 0.85, 0.7), rough=0.5); metal = mat('Metal', (0.72, 0.74, 0.78), rough=0.3, metal=0.7); plume = mat('Plume', (0.8, 0.1, 0.1)); skin = mat('Skin', (0.8, 0.58, 0.44), rough=0.6)
    hair = mat('Hair', (0.3, 0.2, 0.1), rough=0.9); beak = mat('Beak', (0.95, 0.7, 0.1), rough=0.5); stripe = mat('Stripe', (0.08, 0.06, 0.05)); hat = mat('Hat', (0.3, 0.2, 0.12), rough=0.8)
    wing = mat('Wing', (0.85, 0.92, 1.0), rough=0.3, ds=True); cape = mat('Cape', (0.75, 0.06, 0.08), ds=True); lace = mat('Lace', (0.97, 0.97, 0.95))

    # ---- body
    hips = Part('Hips', (0, 0, .66))
    HIPM = [(.44, .14, .13), (.50, .29, .26, 0, -.01), (.60, .37, .33, 0, -.03), (.72, .39, .35, 0, -.035), (.82, .385, .345, 0, -.025), (.86, .375, .335, 0, -.02)]
    hips.loft(HIPM, fur, seg=24, n=2.2)
    hips.patch(lambda u, v: surf(HIPM, (0, 0), 2.2, -H + (u - .5) * 1.5 * math.sin(.4 + v * 2.2), .47 + v * .34, .013), 12, 8, fur2, (0, -1, 0), uv=False)   # light belly fur
    hips = hips.done()
    tail = Part('Tail', (0, .3, .66), hips)
    tail.tube([(0, .30, .64), (0, .45, .60), (0, .60, .68), (0, .68, .86), (0, .67, 1.02)], [.05, .045, .04, .036, .03], fur, seg=10)
    tail.sph((0, .66, 1.09), (.075, .07, .11), hair, seg=12)
    tail.done()
    torso = Part('Torso', (0, 0, .80), hips)
    TT = [(.80, .395, .355, 0, -.025), (.92, .415, .37, 0, -.03), (1.04, .405, .35, 0, -.02), (1.15, .37, .30, 0, -.005), (1.23, .29, .23), (1.29, .18, .16), (1.315, .13, .125)]
    torso.loft(TT, shirt, seg=28, n=2.2, cap0=False)
    torso.loft([(.80, .402, .362, 0, -.025), (.84, .41, .368, 0, -.027)], trim, seg=28, n=2.2, cap0=False, cap1=False)       # hem band
    torso.loft([(1.28, .19, .17), (1.32, .16, .15), (1.335, .14, .135)], trim, seg=20, cap0=False, cap1=False)              # collar
    def tpt(x, z, off):
        rx, ry, dx, dy = ring_at(TT, z); y = (ry + off) * max(0, 1 - abs(x / rx) ** 2.2) ** (1 / 2.2); return Vector((x, dy - y, z))
    for s in (-1, 1):
        torso.tube([tpt(s * (.02 + .12 * t), 1.17 + .13 * t, .006) for t in np.linspace(0, 1, 6)], .016, trim, seg=5)        # V collar
        torso.patch(lambda u, v, s=s: surf(TT, (0, 0), 2.2, (0 if s > 0 else PI) + (u - .5) * .22, .84 + v * .30, .005), 2, 6, trim, (s, 0, 0), uv=False)   # side stripes
    torso = torso.done()
    w = Part('Wings', (0, .28, 1.15), torso)
    for s in (-1, 1):
        for big, (sz, rot, off) in enumerate((((.15, .25), (.2, s * .55, s * .55), (s * .30, .36, 1.12)), ((.20, .32), (.28, s * .45, s * .3), (s * .30, .38, 1.34)))):
            M = Matrix.Translation(off) @ Euler(rot).to_matrix().to_4x4()
            w.mark().patch(lambda u, v, sz=sz: Vector(((u - .5) * 2 * sz[0] * math.sin(v * PI) ** .6, 0, (v - .5) * 2 * sz[1])), 4, 6, wing, (0, 1, 0), uv=False).xform(M)
            for e in (-1, 1): w.mark().tube([(e * sz[0] * math.sin(v * PI) ** .6, 0, (v - .5) * 2 * sz[1]) for v in np.linspace(.04, .96, 7)], .006, pu, seg=4).xform(M)   # outline
            w.mark().tube([(0, 0, -sz[1] * .9), (sz[0] * .2, 0, 0), (0, 0, sz[1] * .9)], .004, pu, seg=4).xform(M)            # vein
    w.done()
    cp = Part('Cape', (0, .22, 1.27), torso)
    cp.patch(lambda u, v: Vector(((u - .5) * (.60 + .34 * v), .22 + .22 * math.sin(v * 1.4) + .035 * math.cos(u * PI * 5) * v, 1.27 - .72 * v)), 12, 7, cape, (0, 1, 0))
    for s in (-1, 1): cp.sph((s * .2, .06, 1.27), (.05, .2, .035), cape, seg=8)
    cp.cyl(.05, .05, .02, (0, -.15, 1.3), metal, rot=(H, 0, 0), seg=12)
    cp.done()
    head = Part('Head', (0, 0, 1.30), torso)
    head.loft([(1.26, .13, .13), (1.38, .14, .14)], fur, seg=14)
    head = head.done()

    # ---- head helpers
    CZ = 1.58
    def fy(x, z, r, cz=CZ): return -r[1] * math.sqrt(max(.04, 1 - (x / r[0]) ** 2 - ((z - cz) / r[2]) ** 2))
    def eyes(p, r, dx=.1, z=1.65, e=.05, cz=CZ, sides=(-1, 1), yoff=0, brow=None, ang=.25):
        for s in sides:
            y = fy(s * dx, z, r, cz) + yoff
            p.sph((s * dx, y + e * .12, z), (e, e * .5, e * 1.2), ew, seg=14)
            p.sph((s * dx - s * e * .1, y - e * .3, z - e * .1), (e * .55, e * .3, e * .68), pu, seg=12)
            p.sph((s * dx - s * e * .3, y - e * .52, z + e * .25), (e * .17, e * .08, e * .2), ew, seg=8)             # shine
            if brow is not None:
                bz = z + e * 1.45; by = fy(s * dx, bz, r, cz) + yoff - .006
                p.tube([(s * (dx - e * .9), by + .004, bz - s * 0 - ang * e * .5), (s * dx, by - .004, bz + e * .15), (s * (dx + e * .9), by + .006, bz + ang * e * .3)], [.011, .014, .009], brow, seg=5)
    def hp(name): return Part('Head_' + name, (0, 0, 1.30), head)
    def smile(p, y, z, wd=.08, m=None):
        p.tube([(wd * math.sin(a), y - .012 * math.cos(a), z - wd * .45 * math.cos(a)) for a in np.linspace(-1.1, 1.1, 7)], .011, m or pu, seg=5)
    def grin(p, y, z, wd=.07, fangs=False, top=True):
        """open, smiling mouth: dark inside, a tongue, a row of top teeth"""
        p.sph((0, y + .012, z), (wd, .03, wd * .55), mouth, seg=14)
        p.sph((0, y - .008, z - wd * .28), (wd * .55, .022, wd * .26), tongue, seg=10)
        if top: p.sph((0, y - .006, z + wd * .36), (wd * .78, .014, wd * .14), teeth, seg=10)
        if fangs:
            for s in (-1, 1): p.cyl(.016, .002, .045, (s * wd * .55, y - .012, z + wd * .18), teeth, rot=(PI, 0, 0), seg=6)
        p.tube([(wd * 1.05 * math.sin(a), y - .006 - .005 * math.cos(a), z + wd * .05 - wd * .6 * math.cos(a) * (abs(a) < 1.2)) for a in np.linspace(-1.45, 1.45, 9)], .008, pu, seg=4)   # lip line
    def ear(p, x, z, m_out, m_in, r=(.085, .05, .085), rot=(0, 0, 0), y=0):
        p.sph((x, y, z), r, m_out, seg=12, rot=rot).sph((x, y - r[1] * .55, z), (r[0] * .6, r[1] * .5, r[2] * .6), m_in, seg=10, rot=rot)
    def pointy(p, x, z, s, m_out, m_in, h=.17, rr=.085, tilt=.25):
        p.cyl(rr, .006, h, (x, 0, z), m_out, rot=(0, s * tilt, 0), seg=10).cyl(rr * .6, .004, h * .7, (x, -rr * .35, z - .005), m_in, rot=(0, s * tilt, 0), seg=8)
    def whiskers(p, y, z, x0=.1, m=None):
        for s in (-1, 1):
            for k in (-1, 0, 1): p.tube([(s * x0, y, z + k * .012), (s * (x0 + .09), y + .02, z + k * .03), (s * (x0 + .17), y + .05, z + k * .05)], .0035, m or lace, seg=3)
    R = (.27, .25, .26)

    p = hp('bear'); RB_ = (.285, .255, .26); p.sph((0, 0, CZ), RB_, fur, seg=24)
    for s in (-1, 1):
        ear(p, s * .2, 1.83, fur, fur2, (.09, .055, .09))
        p.cyl(.05, .004, .09, (s * .265, -.02, 1.5), fur, rot=(0, s * 1.6, 0), seg=6)                         # cheek tufts
    p.sph((0, -.19, 1.515), (.135, .115, .095), fur2, seg=16)
    p.sph((0, -.31, 1.555), (.05, .032, .034), nose, seg=12).sph((-.016, -.338, 1.57), (.012, .006, .008), ew, seg=6)
    p.tube([(0, -.33, 1.53), (0, -.325, 1.505)], .006, pu, seg=4)
    grin(p, -.29, 1.475, .055); eyes(p, RB_, z=1.66, brow=fur2); p.done()

    p = hp('dog'); RD = (.29, .25, .25); p.sph((0, 0, CZ), RD, fur, seg=24)
    for s in (-1, 1):
        p.sph((s * .095, -.2, 1.5), (.12, .105, .105), fur2, seg=14)                             # jowls
        p.mark().sph((0, 0, 0), (.055, .11, .15), fur2, seg=12).xform(Matrix.Translation((s * .275, -.02, 1.65)) @ Euler((0, s * .45, 0)).to_matrix().to_4x4())   # flop ears
        p.cyl(.024, .004, .065, (s * .075, -.282, 1.445), teeth, seg=6)                           # underbite fangs
        for k in (0, 1): p.tube([(s * .02, fy(.02, 1.74 + k * .03, RD) - .004, 1.74 + k * .03), (s * .1, fy(.1, 1.75 + k * .03, RD) - .004, 1.755 + k * .03)], .006, stripe, seg=4)   # brow wrinkles
    p.sph((0, -.2, 1.41), (.155, .115, .065), fur, seg=12)
    p.sph((0, -.3, 1.565), (.06, .035, .04), nose, seg=12)
    for s in (-1, 1): p.sph((s * .022, -.332, 1.56), (.012, .006, .01), pu, seg=6)
    p.sph((0, -.285, 1.44), (.07, .022, .02), mouth, seg=10).sph((0, -.29, 1.425), (.04, .015, .02), tongue, seg=8)
    # spiked collar
    p.loft([(1.33, .148, .148), (1.38, .150, .150)], stripe, seg=18, cap0=False, cap1=False)
    for k in range(10): a = 2 * PI * k / 10; p.cyl(.016, .002, .04, (.158 * math.cos(a), .158 * math.sin(a), 1.355), metal, rot=(0, H, a), seg=5)
    eyes(p, RD, dx=.11, z=1.66, brow=stripe, ang=-.4); p.done()

    p = hp('cat'); p.sph((0, 0, CZ), R, fur, seg=24)
    for s in (-1, 1):
        pointy(p, s * .17, 1.86, s, fur, fur2)
        p.sph((s * .05, -.225, 1.5), (.072, .062, .056), fur2, seg=12)
        p.cyl(.05, .004, .1, (s * .255, -.03, 1.52), fur, rot=(0, s * 1.5, 0), seg=6)                         # cheek fluff
    p.sph((0, -.215, 1.45), (.05, .04, .035), fur2, seg=10)
    p.sph((0, -.268, 1.545), (.032, .022, .022), nose, seg=10)
    p.tube([(0, -.282, 1.53), (0, -.284, 1.505)], .005, pu, seg=4)
    for s in (-1, 1): p.tube([(0, -.284, 1.505), (s * .025, -.282, 1.495), (s * .045, -.275, 1.502)], .005, pu, seg=4)
    for s in (-1, 1): p.cyl(.01, .002, .03, (s * .022, -.276, 1.488), teeth, rot=(PI, 0, 0), seg=5)
    whiskers(p, -.27, 1.51, .09)
    eyes(p, R, z=1.655, e=.052)
    for s in (-1, 1): p.box((.1, .02, .014), (s * .1, fy(.1, 1.735, R) - .005, 1.738), stripe, rot=(.35, 0, -s * .3))
    cat = p.done()
    st = Part('Stripes', (0, 0, 1.30), cat)
    for x, z, a in ((0, 1.80, 0), (-.07, 1.79, .2), (.07, 1.79, -.2), (-.13, 1.76, .5), (.13, 1.76, -.5)): st.sph((x, fy(x, z, R), z), (.014, .03, .06), stripe, seg=8, rot=(-.5, 0, a))
    for s in (-1, 1):
        for z in (1.5, 1.57, 1.64): st.sph((s * .255, -.07, z), (.02, .07, .013), stripe, seg=8, rot=(0, 0, s * .3))
    st.done()

    p = hp('devil'); p.sph((0, 0, CZ), R, fur, seg=24)
    for s in (-1, 1):
        p.tube([(s * .15, 0, 1.78), (s * .2, -.01, 1.88), (s * .21, -.03, 1.97), (s * .17, -.06, 2.04)], [.055, .044, .028, .006], horn, seg=8)
        p.cyl(.065, .004, .17, (s * .3, 0, 1.62), fur, rot=(0, s * 1.2, 0), seg=8)
    p.cyl(.004, .065, .15, (0, -.2, 1.33), hair, rot=(-.3, 0, 0), seg=8)                                            # goatee
    for s in (-1, 1): p.tube([(s * .02, -.27, 1.515), (s * .08, -.265, 1.52), (s * .13, -.23, 1.55)], [.012, .016, .006], hair, seg=5)   # mustache
    p.sph((0, -.255, 1.56), (.032, .03, .028), fur, seg=8)
    grin(p, -.245, 1.47, .1, fangs=True)
    eyes(p, R, z=1.655, brow=pu, ang=-.9); p.done()

    p = hp('hornet'); RH = (.25, .24, .25); p.sph((0, 0, CZ), RH, fur, seg=24)
    for s in (-1, 1):
        p.sph((s * .13, -.15, 1.64), (.118, .092, .138), ew, seg=16, rot=(0, s * .25, 0)).sph((s * .125, -.228, 1.63), (.055, .032, .07), pu, seg=12)
        p.sph((s * .105, -.255, 1.665), (.014, .008, .018), ew, seg=6)
        p.tube([(s * .07, -.04, 1.8), (s * .1, -.08, 1.93), (s * .15, -.14, 2.0)], .012, pu, seg=6).sph((s * .15, -.14, 2.0), (.032, .032, .032), pu, seg=10)
        p.cyl(.032, .004, .085, (s * .05, -.225, 1.41), pu, rot=(PI - .3, 0, s * .3), seg=6)
    p.loft([(1.48, .236, .226), (1.52, .25, .240)], stripe, c=(0, .02), seg=20, cap0=False, cap1=False)
    p.loft([(1.74, .218, .208), (1.775, .2, .19)], stripe, c=(0, .01), seg=20, cap0=False, cap1=False)
    smile(p, -.245, 1.50, .055); p.done()

    RS = (.24, .24, .25)
    def human(p):
        p.sph((0, 0, CZ), RS, skin, seg=24).sph((0, -.25, 1.565), (.042, .042, .05), skin, seg=10).sph((0, -.27, 1.54), (.04, .02, .02), skin, seg=8)
        for s in (-1, 1): p.sph((s * .24, 0, 1.58), (.03, .048, .065), skin, seg=8).sph((s * .14, -.19, 1.52), (.05, .03, .04), skin, seg=8)
    p = hp('viking'); human(p)
    for k, (x, z, r) in enumerate(((0, 1.40, .16), (-.12, 1.45, .12), (.12, 1.45, .12), (0, 1.33, .1), (-.07, 1.37, .1), (.07, 1.37, .1))):
        p.sph((x, -.13 - (.03 if k == 0 else 0), z), (r, r * .8, r), hair, seg=12)                                     # big beard
    for s in (-1, 1):
        p.tube([(s * .015, -.265, 1.515), (s * .07, -.258, 1.505), (s * .12, -.23, 1.47)], [.018, .022, .01], hair, seg=6)    # mustache
        p.tube([(s * .12, -.15, 1.36), (s * .13, -.17, 1.26), (s * .12, -.17, 1.18)], [.04, .03, .012], hair, seg=6)          # braids
        p.loft([(1.25, .025, .025), (1.27, .028, .028)], metal, c=(s * .13, -.17), seg=8)
        p.tube([(s * .24, 0, 1.76), (s * .36, 0, 1.8), (s * .43, -.02, 1.92), (s * .41, -.05, 2.04)], [.058, .05, .03, .006], horn, seg=8)
    p.sph((0, 0, 1.7), (.262, .262, .19), metal, seg=18).cyl(.268, .268, .05, (0, 0, 1.71), metal, seg=20).box((.04, .03, .15), (0, -.258, 1.655), metal)
    for k in range(10): a = 2 * PI * k / 10; p.sph((.27 * math.cos(a), .27 * math.sin(a), 1.71), (.014, .014, .014), horn, seg=6)
    p.box((.024, .3, .02), (0, 0, 1.885), horn, rot=(H * 0, 0, 0))
    eyes(p, RS, dx=.095, z=1.625, e=.04, brow=hair, ang=-.5); p.done()

    p = hp('bird'); RB = (.25, .25, .26); p.sph((0, 0, CZ), RB, fur, seg=24)
    for s in (-1, 1): p.sph((s * .09, -.17, 1.655), (.09, .08, .09), fur2, seg=12)                               # light face around the eyes
    # hooked beak
    p.mark().loft([(0, .095, .075), (.10, .082, .066), (.18, .055, .05, 0, -.018), (.235, .026, .03, 0, -.05), (.25, .006, .01, 0, -.075)], beak, seg=12).xform(Matrix.Translation((0, -.2, 1.565)) @ Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4())
    p.cyl(.06, .01, .14, (0, -.25, 1.47), beak, rot=(H - .1, 0, 0), seg=8)
    for s in (-1, 1): p.sph((s * .02, -.33, 1.585), (.008, .01, .006), pu, seg=6)
    for s in (-1, 1): p.box((.14, .035, .035), (s * .1, fy(.1, 1.72, RB) - .012, 1.725), fur2, rot=(.4, 0, -s * .45))    # angry brow
    for x, a, L in ((-.08, -.35, .16), (0, 0, .2), (.08, .35, .16), (-.04, -.15, .18), (.04, .15, .18)): p.cyl(.05, .004, L, (x, .04, 1.86), fur2 if abs(x) > .05 else fur, rot=(-.55, a, 0), seg=6)
    eyes(p, RB, dx=.105, z=1.65, e=.045); p.done()

    p = hp('knight')
    p.loft([(1.32, .2, .2), (1.42, .25, .25), (1.72, .255, .255), (1.82, .21, .21), (1.88, .1, .1), (1.9, .02, .02)], metal, seg=22, n=2.1)
    p.box((.36, .05, .05), (0, -.237, 1.64), pu).box((.03, .05, .22), (0, -.252, 1.52), pu)
    p.tube([(0, fy(0, z, (.255, .255, .3), 1.6) - .006, z) for z in np.linspace(1.36, 1.86, 8)], .014, metal, seg=6)   # ridge
    for s in (-1, 1):
        p.sph((s * .09, -.24, 1.64), (.03, .02, .022), ew, seg=8)
        for k in (0, 1, 2): p.box((.012, .03, .1), (s * (.07 + k * .04), -.243 + k * .012, 1.49), pu)
        for z in (1.45, 1.80): p.sph((s * .2, -.15, z), (.016, .016, .016), horn, seg=6)                            # rivets
    p.loft([(1.715, .262, .262), (1.745, .262, .262)], trim, seg=22, n=2.1, cap0=False, cap1=False)
    p.loft([(1.40, .254, .254), (1.425, .256, .256)], trim, seg=22, n=2.1, cap0=False, cap1=False)
    p.tube([(0, -.12, 1.86), (0, -.02, 1.99), (0, .14, 2.02), (0, .28, 1.9), (0, .36, 1.7), (0, .36, 1.56)], [.05, .095, .11, .1, .06, .02], plume, seg=8, squash=(.6, 1), up=(1, 0, 0))
    p.done()

    p = hp('ram'); p.sph((0, 0, CZ), R, fur, seg=24).sph((0, -.2, 1.5), (.125, .16, .105), fur2, seg=16)
    p.sph((0, -.35, 1.52), (.045, .022, .028), nose, seg=8)
    for s in (-1, 1): p.sph((s * .018, -.362, 1.515), (.01, .006, .008), pu, seg=6)
    for x, z in ((0, 1.84), (-.09, 1.82), (.09, 1.82), (-.045, 1.86), (.045, 1.86), (0, 1.79)): p.sph((x, -.06, z), (.06, .06, .05), fur2, seg=8)   # wool tuft
    for s in (-1, 1):
        N = 16; P, RR = [], []
        for i in range(N):
            a = 1.9 + i * 6.2 / (N - 1); rr = .14 - i * .0035
            P.append((s * (.2 + i * .01), .05 + rr * math.cos(a), 1.68 + rr * math.sin(a))); RR.append(.072 - i * .0042)
        p.tube(P, RR, horn, seg=8)
        p.sph((s * .26, -.05, 1.56), (.075, .03, .035), fur, seg=8, rot=(0, s * .4, 0))
    smile(p, -.345, 1.47, .04); eyes(p, R, dx=.105, z=1.66, brow=fur2); p.done()

    p = hp('pirate'); human(p)
    p.sph((0, 0, 1.7), (.258, .258, .19), hat, seg=18).sph((.24, .08, 1.68), (.045, .045, .045), hat, seg=8)
    p.tube([(.25, .1, 1.66), (.3, .16, 1.5)], [.035, .012], hat, seg=5).tube([(.25, .1, 1.66), (.26, .2, 1.52)], [.035, .012], hat, seg=5)
    p.sph((.095, fy(.095, 1.63, RS) - .012, 1.63), (.06, .022, .06), pu, seg=10).cyl(.247, .247, .02, (0, 0, 1.66), pu, rot=(0, .28, 0), seg=20)
    grin(p, -.222, 1.465, .07)
    for s in (-1, 1): p.tube([(s * .015, -.262, 1.51), (s * .06, -.258, 1.505), (s * .1, -.236, 1.485)], [.014, .018, .006], hair, seg=5)
    p.tube([(-.245, -.01, 1.53), (-.25, -.025, 1.495), (-.245, -.01, 1.47), (-.24, .005, 1.495), (-.245, -.01, 1.53)], .006, metal, seg=5)   # earring
    eyes(p, RS, dx=.095, z=1.63, e=.04, sides=(-1,), brow=hair, ang=-.4); p.done()

    p = hp('rocket')
    p.loft([(1.31, .17, .17), (1.42, .25, .25), (1.68, .26, .26), (1.80, .22, .22)], metal, seg=22, cap1=False)
    p.loft([(1.80, .22, .22), (1.9, .14, .14), (1.98, .06, .06), (2.02, .01, .01)], fur, seg=22, cap0=False)
    p.loft([(1.42, .256, .256), (1.455, .262, .262)], fur, seg=22, cap0=False, cap1=False)
    p.loft([(1.75, .236, .236), (1.775, .232, .232)], fur, seg=22, cap0=False, cap1=False)
    p.cyl(.16, .16, .06, (0, -.235, 1.6), fur, rot=(H, 0, 0), seg=18).cyl(.13, .13, .07, (0, -.238, 1.6), fur2, rot=(H, 0, 0), seg=18)
    for k in range(8): a = 2 * PI * k / 8; p.sph((.145 * math.cos(a), -.27, 1.6 + .145 * math.sin(a)), (.012, .01, .012), metal, seg=6)
    for s in (-1, 1):
        p.sph((s * .05, -.275, 1.628), (.034, .014, .042), ew, seg=10).sph((s * .05, -.287, 1.622), (.017, .01, .024), pu, seg=8).sph((s * .043, -.296, 1.634), (.006, .004, .007), ew, seg=6)
        p.box((.2, .025, .26), (s * .31, 0, 1.44), fur, rot=(0, s * .5, 0))
    p.box((.025, .2, .26), (0, .31, 1.44), fur, rot=(-.5, 0, 0)); smile(p, -.278, 1.565, .045); p.done()

    p = hp('gopher'); p.sph((0, 0, CZ), R, fur, seg=24)
    for s in (-1, 1):
        ear(p, s * .2, 1.8, fur, fur2, (.065, .042, .065))
        p.sph((s * .09, -.2, 1.5), (.115, .095, .095), fur2, seg=12)
    p.box((.036, .02, .08), (-.02, -.295, 1.44), teeth).box((.036, .02, .08), (.02, -.295, 1.44), teeth)
    p.sph((0, -.285, 1.56), (.045, .03, .032), nose, seg=10).sph((-.014, -.31, 1.572), (.01, .006, .008), ew, seg=6)
    p.tube([(-.04, -.29, 1.49), (0, -.295, 1.48), (.04, -.29, 1.49)], .007, pu, seg=4)
    whiskers(p, -.28, 1.53, .1, pu)
    for x, a in ((-.03, -.3), (0, 0), (.03, .3)): p.cyl(.02, .003, .07, (x, -.05, 1.85), fur, rot=(-.3, a, 0), seg=5)   # hair tuft
    eyes(p, R, dx=.095, z=1.665, brow=fur2); p.done()

    p = hp('horse'); RO = (.22, .24, .27); p.sph((0, 0, CZ + .02), RO, fur, seg=24)
    p.sph((0, -.24, 1.5), (.135, .245, .13), fur, seg=16, rot=(.35, 0, 0)).sph((0, -.42, 1.435), (.115, .085, .095), fur2, seg=14)
    for s in (-1, 1):
        p.sph((s * .05, -.5, 1.45), (.02, .014, .026), nose, seg=8)
        pointy(p, s * .13, 1.9, s, fur, fur2, h=.17, rr=.055, tilt=.2)
    for i in range(9): p.sph((0, -.08 + i * .05, 1.92 - i * i * .011), (.055, .075, .095), hair, seg=8)                  # mane
    for x in (-.05, 0, .05): p.sph((x, -.17, 1.84 - abs(x)), (.05, .05, .07), hair, seg=8)                             # forelock
    grin(p, -.475, 1.38, .05, top=True); eyes(p, RO, dx=.12, z=1.68, e=.045, cz=CZ + .02, brow=hair); p.done()

    p = hp('cowboy'); human(p)
    p.mark().patch(lambda u, v: Vector((math.cos(u * 2 * PI) * (.24 + v * .19), math.sin(u * 2 * PI) * (.25 + v * .16), 1.745 + .06 * (v ** 2) * abs(math.cos(u * 2 * PI)) ** 1.5)), 24, 3, hat, (0, 0, 1), uv=False)
    p.mark().patch(lambda u, v: Vector((math.cos(u * 2 * PI) * (.24 + v * .19), math.sin(u * 2 * PI) * (.25 + v * .16), 1.737 + .06 * (v ** 2) * abs(math.cos(u * 2 * PI)) ** 1.5)), 24, 3, hat, (0, 0, -1), uv=False)
    p.loft([(1.74, .225, .235), (1.88, .2, .21), (1.95, .17, .19, 0, .01), (1.96, .1, .15, 0, .01)], hat, seg=18, n=2.3, cap0=False)
    p.tube([(0, -.06, 1.97), (0, .05, 1.965)], .03, hat, seg=6)                                                         # crown dent
    p.loft([(1.765, .23, .24), (1.8, .224, .234)], trim, seg=18, n=2.3, cap0=False, cap1=False)
    for s in (-1, 1): p.tube([(s * .015, -.262, 1.51), (s * .07, -.255, 1.505), (s * .12, -.225, 1.475)], [.016, .022, .008], hair, seg=6)
    p.cyl(.004, .13, .12, (0, -.1, 1.36), trim, rot=(-.5, 0, 0), seg=8); p.loft([(1.36, .15, .15), (1.39, .152, .152)], trim, seg=16, cap0=False, cap1=False)   # bandana
    grin(p, -.225, 1.455, .055); eyes(p, RS, dx=.095, z=1.63, e=.04, brow=hair); p.done()

    p = hp('lion'); RL = (.24, .24, .245); p.sph((0, 0, CZ), RL, fur, seg=24)
    for i in range(16): a = 2 * PI * i / 16; p.sph((.29 * math.cos(a), .05, CZ + .29 * math.sin(a)), (.11, .12, .11), hair, seg=8)
    for i in range(14): a = 2 * PI * (i + .5) / 14; p.sph((.36 * math.cos(a), .12, CZ + .34 * math.sin(a)), (.1, .1, .1), hair, seg=8)
    p.sph((0, .14, CZ), (.32, .2, .32), hair, seg=12)
    for s in (-1, 1): ear(p, s * .19, 1.8, fur, fur2, (.06, .035, .06), y=-.07); p.sph((s * .055, -.21, 1.5), (.075, .062, .058), fur2, seg=10)
    p.sph((0, -.258, 1.55), (.045, .028, .03), nose, seg=10); grin(p, -.25, 1.455, .055, fangs=True); whiskers(p, -.255, 1.5, .1)
    p.cyl(.12, .135, .07, (0, -.02, 1.93), metal, seg=14)
    for i in range(5): a = 2 * PI * i / 5 + H; p.cyl(.03, .003, .07, (.12 * math.cos(a), -.02 + .12 * math.sin(a), 1.995), metal, seg=5).sph((.12 * math.cos(a), -.02 + .12 * math.sin(a), 2.035), (.012, .012, .012), plume, seg=6)
    eyes(p, RL, z=1.65, e=.045, brow=hair); p.done()

    p = hp('ball'); RF = (.37, .24, .25); FZ = 1.6; p.sph((0, 0, FZ), RF, fur, seg=24)
    for s in (-1, 1):
        rr = .25 * math.sqrt(1 - (.29 / .37) ** 2) + .004; p.cyl(rr, rr * .93, .03, (s * .29, 0, FZ), lace, rot=(0, s * H, 0), seg=18)
    p.box((.2, .03, .02), (0, -.08, FZ + .238), lace)
    for k in range(-2, 3): p.box((.018, .1, .02), (k * .04, -.08, FZ + .242), lace)
    grin(p, -.232, 1.49, .1); eyes(p, RF, dx=.1, z=1.66, e=.055, cz=FZ, brow=pu); p.done()

    p = hp('star'); SZ = 1.63; pts = []
    for i in range(10):
        a = H + i * PI / 5; rr = .38 if i % 2 == 0 else .19; pts.append((rr * math.cos(a), SZ + rr * math.sin(a)))
    F = [p.bm.verts.new((x, -.07, z)) for x, z in pts]; Bk = [p.bm.verts.new((x, .07, z)) for x, z in pts]
    cf = p.bm.verts.new((0, -.16, SZ)); cb = p.bm.verts.new((0, .16, SZ))
    for i in range(10):
        j = (i + 1) % 10
        p._face((cf, F[i], F[j]), fur, False); p._face((cb, Bk[j], Bk[i]), fur, False); p._face((F[i], Bk[i], Bk[j], F[j]), fur, False)
    bmesh.ops.recalc_face_normals(p.bm, faces=p.bm.faces[:])
    for s in (-1, 1):
        p.sph((s * .075, -.128, 1.68), (.047, .022, .058), ew, seg=12).sph((s * .07, -.146, 1.675), (.024, .012, .032), pu, seg=10).sph((s * .062, -.156, 1.69), (.008, .004, .01), ew, seg=6)
        p.sph((s * .13, -.115, 1.6), (.03, .01, .02), tongue, seg=8)                                                     # rosy cheeks
    grin(p, -.152, 1.585, .055); p.loft([(1.3, .1, .1), (1.42, .08, .06)], fur, seg=10); p.done()

    # ---- arms: furry arms in jersey sleeves, big paws with three fingers and a thumb
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .40, 0)
        ua = Part('UpperArm' + sd, (s * .36, 0, 1.19), torso)
        ua.sph((s * .385, 0, 1.17), (.112, .118, .108), shirt, seg=14)
        ua.loft([(.90, .078, .082), (1.0, .088, .092), (1.18, .094, .098)], fur, c=c, seg=14)
        ua.loft([(1.02, .104, .108), (1.1, .110, .114), (1.2, .110, .114)], shirt, c=c, seg=14, cap1=False)
        for z0, z1 in ((1.02, 1.04), (1.055, 1.07)): ua.loft([(z0, .107, .111), (z1, .112, .116)], trim, c=c, seg=14, cap0=False, cap1=False)
        ua = ua.done()
        fa = Part('Forearm' + sd, (s * .40, 0, .92), ua)
        fa.sph((c[0], 0, .92), (.084, .088, .084), fur, seg=12).loft([(.70, .072, .076), (.80, .078, .082), (.92, .082, .086)], fur, c=c, seg=14)
        fa.sph((c[0], -.005, .64), (.088, .1, .1), fur, seg=14)                                                          # palm
        for k, y in enumerate((-.055, 0, .055)):
            fa.tube([(c[0], y, .62), (c[0] - s * .01, y * 1.05, .56), (c[0] - s * .03, y * 1.1, .52)], [.04, .037, .032], fur, seg=8)
            fa.sph((c[0] - s * .03, y * 1.1, .515), (.033, .033, .03), fur, seg=8)
        fa.tube([(c[0] - s * .05, -.07, .68), (c[0] - s * .085, -.09, .64), (c[0] - s * .09, -.085, .6)], [.038, .034, .028], fur, seg=8)   # thumb
        fa.done()
    # ---- legs: furry legs, big sneakers with a sole and laces
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .17, 0)
        th = Part('Thigh' + sd, (s * .17, 0, .60), hips)
        th.loft([(.30, .1, .105), (.38, .115, .12), (.50, .13, .135), (.62, .14, .145)], fur, c=c, seg=14)
        th = th.done()
        sh = Part('Shin' + sd, (s * .17, 0, .34), th)
        sh.sph((c[0], 0, .34), (.108, .112, .104), fur, seg=12).loft([(.12, .096, .1), (.22, .1, .104), (.34, .104, .108)], fur, c=c, seg=14)
        SHOE = [(0, .06, .07, 0, .07), (.03, .10, .10, 0, .085), (.09, .125, .13, 0, .11), (.17, .13, .11, 0, .095), (.25, .125, .085, 0, .075),
                (.31, .11, .065, 0, .06), (.35, .08, .045, 0, .048), (.37, .04, .024, 0, .042)]
        Rm = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
        sh.mark().loft(SHOE, shoe, c=(c[0], 0), seg=18, n=2.4).xform(Matrix.Translation((0, .12, 0)) @ Rm)
        sh.mark().loft([(0, .062, .018, 0, .018), (.03, .1, .02, 0, .018), (.17, .132, .02, 0, .018), (.31, .112, .02, 0, .019), (.372, .042, .018, 0, .02)], pu, c=(c[0], 0), seg=16, n=3.0).xform(Matrix.Translation((0, .123, 0)) @ Rm)
        sh.loft([(.13, .108, .112), (.17, .112, .116)], lace, c=c, seg=14, cap0=False, cap1=False)                       # sock cuff
        for k in range(4):
            yk = -.0 - k * .045; zk = .205 - k * .02
            sh.tube([(c[0] - .055, yk, zk - .006), (c[0], yk - .006, zk + .006), (c[0] + .055, yk, zk - .006)], .008, lace, seg=5)
        sh.done()
    export('mascot')

# ---------------------------------------------------------------- the cheerleader (metres): same part names as the player

def cheer():
    """The cheerleader (rebuilt Dec 2026): shell top with a V-neck and trim, a pleated skirt, sneakers, hands, a face with
    lashes and two hair styles with bangs, and fluffy pom-poms made of strands. Same part names and materials as before."""
    reset()
    top = mat('Top', (0.75, 0.06, 0.08)); skirt = mat('Skirt', (0.75, 0.06, 0.08)); trim = mat('Trim', (0.97, 0.97, 0.97)); skin = mat('Skin', (0.8, 0.58, 0.44), rough=0.6)
    hair = mat('Hair', (0.3, 0.2, 0.1), rough=0.8); bow = mat('Bow', (0.97, 0.97, 0.97)); shoe = mat('Shoe', (0.97, 0.97, 0.97), rough=0.5); sock = mat('Sock', (0.97, 0.97, 0.97))
    pom = mat('Pom', (0.75, 0.06, 0.08), rough=0.4); pom2 = mat('Pom2', (0.97, 0.97, 0.97), rough=0.4); ew = mat('EyeWhite', (0.97, 0.97, 0.97)); pu = mat('Pupil', (0.03, 0.03, 0.04)); mouth = mat('Mouth', (0.7, 0.2, 0.25))
    sole = mat('Sole', (0.8, 0.8, 0.82))
    hips = Part('Hips', (0, 0, .90))
    hips.loft([(.76, .05, .06), (.80, .12, .10, 0, .004), (.86, .136, .108, 0, .006), (.93, .126, .100, 0, .003), (1.0, .112, .090)], skin, seg=18, n=2.2)
    # pleated skirt: the hem zig-zags in and out, flat at the waistband
    NS, PL = 48, 16; ZS = [(.70, .245, .215), (.75, .222, .192), (.82, .188, .158), (.90, .150, .122), (.96, .132, .106), (1.01, .126, .102)]
    rings = []
    for z, rx, ry in ZS:
        depth = max(0, (.93 - z) / .23) * .07
        rings.append([hips.bm.verts.new((rx * (1 + depth * (1 if (k % 3) == 0 else -.3)) * math.cos(2 * PI * k / NS), ry * (1 + depth * (1 if (k % 3) == 0 else -.3)) * math.sin(2 * PI * k / NS), z)) for k in range(NS)])
    for i in range(len(rings) - 1):
        for k in range(NS): hips._face((rings[i][k], rings[i][(k + 1) % NS], rings[i + 1][(k + 1) % NS], rings[i + 1][k]), skirt)
    for k in range(NS): hips._face((rings[0][(k + 1) % NS], rings[0][k], hips.bm.verts.new(rings[0][k].co * .96 + Vector((0, 0, .03))), hips.bm.verts.new(rings[0][(k + 1) % NS].co * .96 + Vector((0, 0, .03)))), skirt)   # inside of the hem
    fs = [f for f in hips.bm.faces if f.material_index == hips._mi(skirt)]
    for f in fs[:NS * (len(rings) - 1)]: f.normal_update()
    hips.loft([(.993, .129, .105), (1.012, .130, .106)], trim, seg=24, n=2.1, cap0=False, cap1=False)                       # waistband
    hips.loft([(.712, .247, .217), (.728, .236, .206)], trim, seg=24, n=2.1, cap0=False, cap1=False)                         # stripe near the hem
    hips.loft([(.705, .245, .215), (.80, .12, .10)], skirt, seg=24, n=2.1, cap0=False, cap1=False)                            # inside of the skirt
    hips = hips.done()
    torso = Part('Torso', (0, 0, 1.0), hips)
    TOP = [(.99, .128, .104), (1.06, .118, .094), (1.12, .128, .100, 0, -.004), (1.20, .150, .112, 0, -.010), (1.27, .160, .108, 0, -.008), (1.31, .158, .100), (1.34, .118, .082), (1.36, .052, .052)]
    torso.loft(TOP, top, seg=22, n=2.2, cap0=False)
    torso.loft([(1.335, .058, .058), (1.40, .045, .047)], skin, seg=12, cap0=False, cap1=False)                                # neck base
    for z0, z1 in ((1.008, 1.020), (1.034, 1.042)):                                                                          # trim at the bottom of the top
        torso.loft([(z,) + tuple(v + (.003 if i < 2 else 0) for i, v in enumerate(ring_at(TOP, z))) for z in (z0, z1)], trim, seg=22, n=2.2, cap0=False, cap1=False)
    # V-neck: skin showing in a V at the front, outlined in trim
    def vpt(x, z, off): rx, ry, dx, dy = ring_at(TOP, z); y = (ry + off) * max(0, 1 - abs(x / rx) ** 2.2) ** (1 / 2.2); return Vector((x, dy - y, z))
    torso.patch(lambda u, v: vpt((u - .5) * 2 * (.010 + .040 * v), 1.25 + v * .078, .010), 4, 4, skin, (0, -1, 0), uv=False)
    for s in (-1, 1): torso.tube([vpt(s * (.010 + .040 * v), 1.25 + v * .078, .011) for v in np.linspace(0, 1, 5)], .0055, trim, seg=4)
    torso.box((.07, .004, .045), (0, -.106, 1.185), trim, rot=(-.08, 0, 0))                                                    # letter patch on the chest
    torso = torso.done()
    head = Part('Head', (0, 0, 1.36), torso); HZ = 1.51
    head.loft([(1.33, .040, .042), (1.43, .039, .041, 0, .004)], skin, seg=10)
    HEADR = [(1.425, .016, .014, 0, -.050), (1.433, .040, .034, 0, -.045), (1.45, .066, .064, 0, -.026), (1.48, .086, .088, 0, -.010),
             (1.515, .096, .100, 0, -.002), (1.55, .098, .102), (1.585, .090, .096, 0, .004), (1.612, .070, .078, 0, .006), (1.628, .038, .044, 0, .006), (1.633, .010, .012, 0, .006)]
    head.loft(HEADR, skin, seg=20, n=2.1)
    head.sph((0, -.104, 1.500), (.011, .013, .016), skin, seg=8)                                                         # nose
    for s in (-1, 1):
        head.sph((s * .036, -.091, 1.526), (.017, .008, .020), ew, seg=10).sph((s * .035, -.0975, 1.524), (.0085, .004, .011), pu, seg=8)
        head.tube([(s * (.022 + .03 * t), -.098 + .006 * abs(t - .5), 1.546 + .006 * math.sin(t * PI)) for t in np.linspace(0, 1, 5)], .0028, pu, seg=4)   # lashes
        head.sph((s * .038, -.093, 1.566), (.018, .004, .004), hair, seg=8, rot=(0, -s * .15, 0))                             # eyebrows
        head.sph((s * .060, -.080, 1.484), (.018, .010, .013), mouth, seg=8)                                                  # rosy cheeks
        head.sph((s * .097, .002, 1.51), (.012, .02, .026), skin, seg=8)                                                     # ears
    head.tube([(.028 * math.sin(a), -.096 - .005 * math.cos(a), 1.468 - .012 * math.cos(a)) for a in np.linspace(-1.2, 1.2, 7)], .0055, mouth, seg=5)   # smile
    head = head.done()
    def scalp(p_, lift=0):
        p_.sph((0, .016, HZ + .02 + lift), (.106, .108, .112), hair, seg=16)
        p_.loft([(HZ + .07, .099, .104, 0, .01), (HZ - .02, .104, .106, 0, .03), (HZ - .08, .094, .086, 0, .05)], hair, seg=16, cap0=False, cap1=False)   # back and sides
        for k in range(5):                                                                                                     # side-swept bangs
            x = -.06 + k * .03; p_.tube([(x - .01, -.06, HZ + .105), (x + .006, -.092, HZ + .074), (x + .02, -.101, HZ + .045 - .006 * k)], [.022, .019, .008], hair, seg=6)
    hp_ = Part('HairPony', (0, 0, 1.36), head)
    scalp(hp_)
    hp_.sph((0, .105, 1.615), (.03, .03, .03), bow, seg=8)
    hp_.tube([(0, .11, 1.62), (0, .17, 1.63), (0, .215, 1.55), (0, .205, 1.42), (0, .18, 1.32), (0, .16, 1.26)], [.032, .046, .052, .046, .03, .008], hair, seg=8)
    for s in (-1, 1):
        hp_.cyl(.012, .036, .07, (s * .04, .118, 1.625), bow, rot=(0, s * H, 0), seg=8)                                       # bow loops
        hp_.tube([(s * .008, .12, 1.61), (s * .025, .13, 1.57), (s * .03, .128, 1.545)], [.01, .009, .004], bow, seg=4, squash=(1, .4), up=(0, 1, 0))
    hp_.done()
    hsh = Part('HairShort', (0, 0, 1.36), head)
    scalp(hsh)
    for s in (-1, 1): hsh.tube([(s * .092, -.02, 1.56), (s * .108, -.01, 1.49), (s * .104, .0, 1.44), (s * .09, -.03, 1.42)], [.03, .034, .028, .01], hair, seg=8)   # bob
    hsh.tube([(-.09, .07, 1.50), (0, .11, 1.44), (.09, .07, 1.50)], .04, hair, seg=8)
    hsh.box((.07, .016, .016), (.045, -.05, HZ + .1), bow, rot=(.6, 0, -.3))                                                    # hair clip
    hsh.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .19, 0)
        ua = Part('UpperArm' + sd, (s * .185, 0, 1.30), torso)
        ua.sph((c[0], 0, 1.3), (.044, .046, .044), skin, seg=10).loft([(1.06, .030, .032), (1.12, .034, .036), (1.22, .040, .041, 0, -.002), (1.3, .042, .044)], skin, c=c, seg=12)
        ua = ua.done()
        fa = Part('Forearm' + sd, (s * .19, 0, 1.06), ua)
        fa.sph((c[0], 0, 1.06), (.033, .035, .033), skin, seg=10).loft([(.85, .022, .024), (.90, .026, .028), (1.0, .032, .034), (1.06, .032, .034)], skin, c=c, seg=12)
        fa.loft([(.778, .016, .030), (.79, .019, .036), (.82, .021, .038), (.845, .023, .032)], skin, c=(c[0], -.002), seg=10, n=2.6)     # hand round the pom handle
        fa.tube([(c[0] - s * .012, -.026, .838), (c[0] - s * .02, -.034, .815), (c[0] - s * .016, -.03, .795)], [.008, .0075, .007], skin, seg=5)   # thumb
        fa = fa.done()
        pm = Part('Pom' + sd, (s * .19, 0, .80), fa)
        pm.ico((c[0], 0, .755), (.10, .10, .10), pom, sub=1)
        N = 84; gold = PI * (3 - math.sqrt(5))
        for i in range(N):                                                    # strands spread over a sphere: two colours
            zz = 1 - 2 * (i + .5) / N; rr = math.sqrt(1 - zz * zz); a = i * gold
            d_ = Vector((rr * math.cos(a), rr * math.sin(a), zz)); L = .15 + .03 * ((i * 7) % 5) / 4
            base = Vector((c[0], 0, .755)) + d_ * .05; tip = Vector((c[0], 0, .755)) + d_ * L
            pm.tube([tuple(base), tuple(base.lerp(tip, .6) + d_.orthogonal().normalized() * .006), tuple(tip)], [.023, .017, .003], pom if i % 3 else pom2, seg=3, caps=False)
        pm.done()
    for s, sd in ((1, 'L'), (-1, 'R')):
        c = (s * .08, 0)
        th = Part('Thigh' + sd, (s * .08, 0, .85), hips)
        th.loft([(.46, .043, .048), (.52, .050, .056, 0, -.002), (.65, .060, .066, s * .003, -.004), (.78, .068, .074), (.85, .070, .078)], skin, c=c, seg=14)
        th = th.done()
        sh = Part('Shin' + sd, (s * .08, 0, .46), th)
        sh.sph((c[0], 0, .46), (.045, .049, .045), skin, seg=10)
        sh.loft([(.09, .032, .036), (.14, .035, .040, 0, .004), (.26, .046, .054, 0, .012), (.34, .048, .054, 0, .008), (.46, .043, .047)], skin, c=c, seg=14)
        sh.loft([(.06, .038, .042), (.15, .041, .046, 0, .004), (.165, .043, .048, 0, .004)], sock, c=c, seg=12, cap0=False)
        SHOE = [(0, .030, .034, 0, .044), (.02, .040, .046, 0, .050), (.06, .044, .054, 0, .058), (.12, .045, .046, 0, .048), (.17, .044, .036, 0, .038),
                (.215, .040, .028, 0, .030), (.245, .030, .020, 0, .024), (.256, .016, .011, 0, .021)]
        Rm = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
        sh.mark().loft(SHOE, shoe, c=(c[0], 0), seg=14, n=2.5).xform(Matrix.Translation((0, .074, 0)) @ Rm)
        sh.mark().loft([(0, .032, .009, 0, .009), (.02, .042, .010, 0, .009), (.13, .046, .010, 0, .009), (.23, .041, .010, 0, .010), (.258, .022, .009, 0, .011)], sole, c=(c[0], 0), seg=12, n=3.0).xform(Matrix.Translation((0, .076, 0)) @ Rm)
        for k in range(3): sh.tube([(c[0] - .02, -.01 - k * .022, .092 - k * .012), (c[0], -.012 - k * .022, .097 - k * .012), (c[0] + .02, -.01 - k * .022, .092 - k * .012)], .004, trim, seg=4)   # laces
        sh.done()
    export('cheer')

# ---------------------------------------------------------------- a spectator for the stands (metres), very low-poly: drawn by the hundreds

def fan():
    reset()
    sh = mat('FanShirt', (0.9, 0.9, 0.9)); sk = mat('FanSkin', (0.8, 0.58, 0.44)); pa = mat('FanPants', (0.2, 0.25, 0.4))
    for name, up in (('Fan', False), ('FanUp', True)):
        f = Part(name)
        f.box((.4, .22, .6), (0, 0, 1.12), sh)
        for s in (-1, 1):
            f.box((.16, .18, .82), (s * .1, 0, .41), pa)
            if up: f.box((.1, .1, .52), (s * .33, 0, 1.6), sh, rot=(0, s * .5, 0)).box((.09, .09, .1), (s * .48, 0, 1.87), sk, rot=(0, s * .5, 0))
            else: f.box((.1, .1, .52), (s * .26, 0, 1.14), sh, rot=(0, s * .08, 0)).box((.09, .09, .1), (s * .285, 0, .84), sk)
        f.ico((0, 0, 1.58), (.13, .13, .15), sk, sub=1)
        f.done()
    export('fan')

ALL = {'player': player, 'coach': coach, 'ball': ball, 'goalpost': goalpost, 'stadium': stadium, 'mascot': mascot, 'cheer': cheer, 'fan': fan}
ONLY = [n for n in os.environ.get('FNT_ONLY', '').split(',') if n in ALL] or list(ALL)      # FNT_ONLY=mascot,cheer builds just those
tex_grass(); tex_fabric(); tex_leather(); tex_crowd()
for n in ONLY: ALL[n]()
print('ALL DONE ->', OUT)
