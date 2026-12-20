# Grimvale: builds every hero, their weapon and a few props in Blender and saves one .glb each into ../models/.
#   blender -b -P build_models.py            (all of them)
#   blender -b -P build_models.py -- kiro    (just one)
#
# Shapes are written in GAME coordinates: x to the hero's right, y up, z backward (a hero faces -z). 1 unit = 1 metre before the
# game scales the hero. Each hero is made of loose parts the game animates by turning them around their pivot:
#   body, head, legL, legR, armL, armR, and gun (modelled at 0,0,0 pointing along -z; the game puts it in the hand).
# Colors are painted on the corners of the mesh (one draw per part). Two special materials: TEAM (the game recolors it blue or red)
# and GLOW (drawn at full brightness).
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'models'))
os.makedirs(OUT, exist_ok=True)
TEAM, PIV = 'TEAM', {'body': (0, 0, 0), 'head': (0, 1.7, 0), 'gun': (0, 0, 0)}
BLACK, WHITE, STEEL, GOLD, WOOD, LEATHER = 0x1a1a1f, 0xf2f2f2, 0x8b929c, 0xe8c14a, 0x7a5a3a, 0x5a3a22


class Model:
    """Collects shapes per part, then turns each part into one mesh."""
    def __init__(self, wide=1.0):
        self.parts, self.wide = {}, wide
        self.piv = dict(PIV)
        for s, n in ((-1, 'L'), (1, 'R')):
            self.piv['leg' + n] = (.17 * wide * s, .75, 0)
            self.piv['arm' + n] = (.47 * wide * s, 1.4, 0)

    def _add(self, part, bm, col, glow, m):
        mi = 1 if col == TEAM else 2 if glow else 0
        rgb = (1, 1, 1) if col == TEAM else ((col >> 16 & 255) / 255, (col >> 8 & 255) / 255, (col & 255) / 255)
        bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
        me = bpy.data.meshes.new('tmp'); bm.to_mesh(me); bm.free()
        self.parts.setdefault(part, []).append((me, rgb, mi))

    @staticmethod
    def _mat(x, y, z, rot, pre=None):
        m = Matrix.Translation((x, y, z))
        if rot: m = m @ Euler(rot, 'XYZ').to_matrix().to_4x4()
        if pre is not None: m = m @ pre
        return m

    def box(self, part, w, h, d, col, x, y, z, bevel=.04, rot=None, glow=False):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts)
        b = min(bevel, w * .45, h * .45, d * .45)
        if b > .004: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=2, affect='EDGES', profile=.5)
        self._add(part, bm, col, glow, self._mat(x, y, z, rot))

    def cyl(self, part, r, length, col, x, y, z, axis='y', r2=None, seg=10, rot=None, glow=False):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=length)
        pre = Matrix.Rotation(-math.pi / 2, 4, 'X') if axis == 'y' else Matrix.Rotation(math.pi / 2, 4, 'Y') if axis == 'x' else Matrix.Identity(4)
        self._add(part, bm, col, glow, self._mat(x, y, z, rot, pre))

    def ball(self, part, w, h, d, col, x, y, z, seg=10, rot=None, glow=False):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(5, seg // 2 + 1), radius=.5)
        bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
        self._add(part, bm, col, glow, self._mat(x, y, z, rot, Matrix.Rotation(-math.pi / 2, 4, 'X')))

    def ring(self, part, R, t, col, x, y, z, n=12, glow=False):
        for i in range(n):
            a = i / n * math.tau
            self.box(part, t, t, R * math.tau / n * 1.05, col, x + math.cos(a) * R, y, z + math.sin(a) * R, bevel=0, rot=(0, -a, 0), glow=glow)

    def build(self, name):
        """Join each part's shapes into one object whose origin is the part's pivot, then save the .glb."""
        mats = []
        for mn in ('MAIN', 'TEAM', 'GLOW'):
            m = bpy.data.materials.get(mn) or bpy.data.materials.new(mn); m.use_nodes = True; mats.append(m)
        objs = []
        to_blender = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # game (x, y, z) -> Blender (x, -z, y)
        for part, items in self.parts.items():
            px, py, pz = self.piv[part]
            bm = bmesh.new(); col = bm.loops.layers.float_color.new('Col')
            for me, rgb, mi in items:
                n0 = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
                for f in bm.faces[n0:]:
                    f.material_index = mi; f.smooth = True
                    for lp in f.loops: lp[col] = (rgb[0], rgb[1], rgb[2], 1)
                bpy.data.meshes.remove(me)
            bmesh.ops.translate(bm, vec=(-px, -py, -pz), verts=bm.verts)
            bmesh.ops.transform(bm, matrix=to_blender, verts=bm.verts)
            mesh = bpy.data.meshes.new(part); bm.to_mesh(mesh); bm.free()
            for m in mats: mesh.materials.append(m)
            mesh.use_auto_smooth = True; mesh.auto_smooth_angle = math.radians(38)
            mesh.color_attributes.active_color = mesh.color_attributes['Col']; mesh.color_attributes.render_color_index = 0
            ob = bpy.data.objects.new(part, mesh); ob.location = to_blender @ Vector((px, py, pz)); bpy.context.scene.collection.objects.link(ob); objs.append(ob)
        for o in bpy.context.scene.objects: o.select_set(True)
        path = os.path.join(OUT, name + '.glb')
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_colors=True, export_normals=True, export_materials='EXPORT')
        print('wrote', name, os.path.getsize(path) // 1024, 'KB', sum(len(o.data.polygons) for o in objs), 'faces')


def lighter(c, k=1.25): return (min(255, int((c >> 16 & 255) * k)) << 16) | (min(255, int((c >> 8 & 255) * k)) << 8) | min(255, int((c & 255) * k))
def darker(c, k=.7): return lighter(c, k)


def person(M, L, sleeve=None, glove=None, boot=BLACK, face=True, head=True, legs=None, pad=True):
    """The body every hero starts from. L has skin, main, accent, dark."""
    w = M.wide; sleeve = L['main'] if sleeve is None else sleeve; glove = L['skin'] if glove is None else glove; legs = L['dark'] if legs is None else legs
    for s, n in ((-1, 'L'), (1, 'R')):
        x, ax = .17 * w * s, .47 * w * s
        M.box('leg' + n, .25 * w, .56, .29, legs, x, .47, 0, bevel=.07)
        M.box('leg' + n, .28 * w, .2, .42, boot, x, .1, -.05, bevel=.07)
        if pad: M.ball('arm' + n, .34 * w, .26, .36, TEAM, ax, 1.41, 0)
        M.cyl('arm' + n, .1 * w, .5, sleeve, ax, 1.12, 0, r2=.115 * w)
        M.ball('arm' + n, .22 * w, .22, .24, glove, ax, .8, 0)
    M.box('body', .7 * w, .64, .4, L['main'], 0, 1.12, 0, bevel=.1)
    M.box('body', .73 * w, .12, .43, TEAM, 0, .8, 0, bevel=.03)
    M.box('body', .52 * w, .16, .34, legs, 0, .72, 0, bevel=.05)
    M.cyl('body', .09, .12, L['skin'], 0, 1.47, 0)
    if head:
        M.box('head', .44, .44, .44, L['skin'], 0, 1.7, 0, bevel=.11)
        if face:
            for s in (-1, 1): M.box('head', .075, .085, .03, BLACK, .1 * s, 1.73, -.222, bevel=0)


def sculpt(M, name, height=2.12, arm=.33, arm_y=.43, neck=.58, hip=-.3, cape=.07, base=0xb4bcc8, belt=0x5a4630):
    """Parts from a one-piece sculpt in src/<name>.glb (standing in a T pose, facing -y in Blender, no colors).
    It is cut at the shoulders, neck and hips, the arms are turned to hang down, and faces are colored by where they are:
    the cape, plume and tabard get the team color. The numbers are positions in the sculpt's own units (it is about 1.9 tall)."""
    bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, 'src', name + '.glb'))
    ob = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.transform(ob.matrix_world)
    for o in list(bpy.context.scene.objects): bpy.data.objects.remove(o)
    z0 = min(v.co.z for v in bm.verts); k = height / (max(v.co.z for v in bm.verts) - z0)
    for v in bm.verts: v.co = Vector((-v.co.x * k, (v.co.z - z0) * k, v.co.y * k))            # to game coordinates
    Y = lambda z: (z - z0) * k
    ax, ysh, yneck, yhip, zc = arm * k, Y(arm_y), Y(neck), Y(hip), cape * k
    for co, no in (((ax, 0, 0), (1, 0, 0)), ((-ax, 0, 0), (1, 0, 0)), ((0, yhip, 0), (0, 1, 0)), ((0, yneck, 0), (0, 1, 0))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    PART, CLS = bm.faces.layers.int.new('part'), bm.faces.layers.int.new('cls')
    names = ['body', 'head', 'armL', 'armR', 'legL', 'legR']
    for f in bm.faces:
        c = f.calc_center_median(); p = 0
        if abs(c.x) > ax and c.y > Y(.25): p = 3 if c.x > 0 else 2
        elif c.y > yneck and abs(c.x) < ax: p = 1
        elif c.y < yhip and (c.z < zc or c.y < Y(-.72)) and abs(c.x) < .27 * k: p = 5 if c.x > 0 else 4
        cl = 0                                                                              # 0 armor, 1 team color, 2 belt
        if p == 0 and c.z > zc and c.y < Y(.47): cl = 1                                       # cape
        elif p == 1 and (c.z > .085 * k or c.y > Y(.87)): cl = 1                              # plume
        elif p == 0 and c.z < -.1 * k and abs(c.x) < .085 * k and yhip - .02 < c.y < Y(.07): cl = 1   # tabard
        elif p == 0 and Y(.075) < c.y < Y(.135) and c.z < zc: cl = 2
        f[PART] = p; f[CLS] = cl
    M.piv.update(armL=(-ax, ysh, 0), armR=(ax, ysh, 0), legL=(-.11 * k, yhip, 0), legR=(.11 * k, yhip, 0), head=(0, yneck, 0))
    for pi, pn in enumerate(names):
        bp = bm.copy(); L = bp.faces.layers.int['part']
        bmesh.ops.delete(bp, geom=[f for f in bp.faces if f[L] != pi], context='FACES')
        edge = [e for e in bp.edges if e.is_boundary]
        if edge: bmesh.ops.holes_fill(bp, edges=edge, sides=0)                                 # close the cut
        if pn.startswith('arm'):                                                             # T pose to arms down
            s = 1 if pn == 'armR' else -1; piv = Vector(M.piv[pn])
            bmesh.ops.transform(bp, matrix=Matrix.Translation(piv) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Z') @ Matrix.Translation(-piv), verts=bp.verts)
        for cl, (col, mi) in enumerate(((base, 0), (TEAM, 1), (belt, 0))):
            bc = bp.copy(); C = bc.faces.layers.int['cls']
            bmesh.ops.delete(bc, geom=[f for f in bc.faces if f[C] != cl], context='FACES')
            if bc.faces:
                me = bpy.data.meshes.new('tmp'); bc.to_mesh(me)
                rgb = (1, 1, 1) if col == TEAM else ((col >> 16 & 255) / 255, (col >> 8 & 255) / 255, (col & 255) / 255)
                M.parts.setdefault(pn, []).append((me, rgb, mi))
            bc.free()
        bp.free()
    bm.free()
    return ax, ysh


# ------------------------------------------------------------------ weapons (grip at 0,0,0, pointing along -z)
def gun(M, kind, L):
    A, D, Mn = L['accent'], L['dark'], L['main']
    if kind == 'rifle':
        M.box('gun', .1, .15, .62, D, 0, .01, -.28, bevel=.03); M.cyl('gun', .03, .34, STEEL, 0, .03, -.74, axis='z'); M.box('gun', .08, .2, .1, D, 0, -.14, -.04, bevel=.02)
        M.box('gun', .11, .05, .3, A, 0, .1, -.3, bevel=.02, glow=True); M.box('gun', .07, .16, .1, BLACK, 0, -.13, -.34, bevel=.02); M.box('gun', .09, .1, .2, D, 0, .0, .1, bevel=.03)
    elif kind == 'shotgun':
        M.cyl('gun', .11, .5, D, 0, 0, -.25, axis='z', seg=8); M.cyl('gun', .15, .14, A, 0, 0, -.56, axis='z', seg=8, r2=.13); M.cyl('gun', .09, .03, BLACK, 0, 0, -.635, axis='z', seg=8)
        M.box('gun', .1, .2, .1, D, 0, -.16, 0, bevel=.02); M.box('gun', .26, .1, .14, A, 0, .0, -.12, bevel=.04)
    elif kind == 'hammer':
        M.cyl('gun', .033, .95, 0x2a3aa8, 0, 0, -.28, axis='z'); M.cyl('gun', .2, .3, STEEL, 0, 0, -.78, axis='x', seg=6); M.cyl('gun', .16, .38, lighter(STEEL, 1.15), 0, 0, -.78, axis='x', seg=6)
        for z in (.2, -.1, -.56): M.cyl('gun', .05, .07, GOLD, 0, 0, z, axis='z')
        for s in (-1, 1): M.box('gun', .02, .1, .1, GOLD, .195 * s, 0, -.78, bevel=0, rot=(.785, 0, 0))
        M.cyl('gun', .045, .09, GOLD, 0, 0, -1.0, axis='z', r2=.01)
    elif kind == 'cannons':
        M.box('gun', .22, .22, .56, D, 0, 0, -.28, bevel=.05)
        for s in (-1, 1): M.cyl('gun', .045, .5, STEEL, .06 * s, .04, -.76, axis='z', seg=8); M.cyl('gun', .055, .06, BLACK, .06 * s, .04, -1.0, axis='z', seg=8)
        M.box('gun', .24, .06, .2, A, 0, .13, -.2, bevel=.02); M.box('gun', .1, .1, .14, A, 0, -.14, -.3, bevel=.02, glow=True)
    elif kind == 'pistol':
        M.box('gun', .08, .12, .34, STEEL, 0, .02, -.2, bevel=.025); M.box('gun', .08, .2, .1, D, 0, -.1, -.02, bevel=.02); M.cyl('gun', .06, .1, darker(STEEL), 0, .01, -.1, axis='z', seg=8)
        M.box('gun', .09, .04, .1, A, 0, .09, -.3, bevel=.01)
    elif kind == 'staff':
        M.cyl('gun', .03, 1.35, WOOD, 0, 0, -.35, axis='z'); M.ball('gun', .2, .2, .2, A, 0, 0, -1.08, glow=True)
        for a in range(3):
            an = a / 3 * math.tau; M.box('gun', .04, .04, .22, Mn, math.cos(an) * .09, math.sin(an) * .09, -.98, bevel=.01, rot=(math.sin(an) * .5, -math.cos(an) * .5, 0))
        M.cyl('gun', .045, .06, GOLD, 0, 0, -.88, axis='z')
    elif kind == 'stars':
        for a in (0, math.pi / 4): M.box('gun', .3, .025, .09, 0xe8e8ff, 0, 0, -.25, bevel=0, rot=(0, a, 0)); M.box('gun', .09, .025, .3, 0xe8e8ff, 0, 0, -.25, bevel=0, rot=(0, a, 0))
        M.cyl('gun', .05, .04, A, 0, 0, -.25)
    elif kind == 'launcher':
        M.cyl('gun', .12, .66, Mn if Mn != L['skin'] else D, 0, 0, -.3, axis='z'); M.cyl('gun', .15, .1, A, 0, 0, -.66, axis='z'); M.cyl('gun', .1, .03, BLACK, 0, 0, -.72, axis='z')
        M.box('gun', .1, .2, .1, D, 0, -.18, -.05, bevel=.02); M.cyl('gun', .13, .08, A, 0, 0, .02, axis='z')
    elif kind == 'smg':
        M.box('gun', .09, .14, .36, D, 0, 0, -.2, bevel=.03); M.box('gun', .07, .24, .09, A, 0, -.15, -.16, bevel=.02); M.cyl('gun', .025, .18, STEEL, 0, .02, -.45, axis='z', seg=8)
        M.box('gun', .1, .04, .2, WHITE, 0, .08, -.2, bevel=.01)
    elif kind == 'scythe':
        M.cyl('gun', .03, 1.6, WOOD, 0, 0, -.4, axis='z')
        for i in range(4): M.box('gun', .2, .035, .15 - i * .03, STEEL, -.1 - i * .17, -.02 - i * i * .012, -1.12 + i * .03, bevel=.01, rot=(0, 0, i * .12))
        M.cyl('gun', .05, .1, A, 0, 0, -1.12, axis='z', glow=True)
    elif kind == 'gloves':
        M.ball('gun', .3, .3, .34, A, 0, 0, -.1); M.ball('gun', .12, .14, .16, A, .14, 0, -.06); M.cyl('gun', .13, .1, WHITE, 0, 0, .1, axis='z')
    elif kind == 'sniper':
        M.box('gun', .09, .13, .74, D, 0, .0, -.3, bevel=.03); M.cyl('gun', .025, .6, STEEL, 0, .02, -.95, axis='z', seg=8); M.cyl('gun', .045, .16, BLACK, 0, .02, -1.25, axis='z', seg=8)
        M.cyl('gun', .045, .34, BLACK, 0, .13, -.28, axis='z', seg=8); M.cyl('gun', .04, .02, A, 0, .13, -.46, axis='z', seg=8, glow=True)
        M.box('gun', .08, .2, .1, D, 0, -.14, -.02, bevel=.02); M.box('gun', .08, .12, .26, D, 0, -.03, .2, bevel=.03)
    elif kind == 'ladle':
        M.cyl('gun', .025, .95, STEEL, 0, 0, -.3, axis='z', seg=8); M.ball('gun', .28, .2, .28, STEEL, 0, -.03, -.84); M.cyl('gun', .11, .03, A, 0, .04, -.84, glow=True)
        M.cyl('gun', .04, .16, WOOD, 0, 0, .12, axis='z', seg=8)
    elif kind == 'blaster':
        M.box('gun', .2, .2, .34, D, 0, 0, -.2, bevel=.05); M.cyl('gun', .15, .06, A, 0, 0, -.4, axis='z'); M.cyl('gun', .1, .04, Mn, 0, 0, -.44, axis='z', glow=True); M.cyl('gun', .04, .04, BLACK, 0, 0, -.46, axis='z')
        M.box('gun', .08, .18, .1, D, 0, -.15, 0, bevel=.02)


# ------------------------------------------------------------------ the heroes
LOOK = {
    'brickjaw': dict(skin=0xc98f62, main=0xb5342a, accent=0xf2c14e, dark=0x2b2b33, gun='shotgun', wide=1.25),
    'bulwark': dict(skin=0xe8b98f, main=0x9aa6b8, accent=0x3559c7, dark=0x4a5266, gun='hammer', wide=1.25),
    'hex9': dict(skin=0x7fd6e8, main=0x6c7a3a, accent=0xff8a2a, dark=0x33382a, gun='cannons', wide=1.25),
    'kerplunk': dict(skin=0x58c452, main=0x58c452, accent=0xffe34d, dark=0x2c7a3a, gun='launcher', wide=1.25),
    'tundra': dict(skin=0xd9a57a, main=0x8a5a33, accent=0x4fb3d9, dark=0x4a3524, gun='rifle', wide=1.25),
    'vex': dict(skin=0x8a6a52, main=0x2f6f5e, accent=0x7dffb0, dark=0x1e2e2a, gun='rifle', wide=1),
    'kiro': dict(skin=0xe2b48c, main=0x30304a, accent=0xd43f6a, dark=0x1b1b2a, gun='stars', wide=1),
    'calloway': dict(skin=0xb98a63, main=0x7a4b2a, accent=0xc9302c, dark=0x3a2617, gun='pistol', wide=1),
    'pyra': dict(skin=0xf0c9a8, main=0x6b2fa3, accent=0xff7a1a, dark=0x3d1b5e, gun='staff', wide=1),
    'rosa': dict(skin=0xc68a5f, main=0xd42a2a, accent=0xffffff, dark=0x222226, gun='smg', wide=1),
    'mend': dict(skin=0xf2d0b0, main=0xf4f1e6, accent=0xe6b422, dark=0x8a7f66, gun='staff', wide=1),
    'tempo': dict(skin=0x7a5236, main=0x18b8a6, accent=0xff4fd8, dark=0x16323a, gun='blaster', wide=1),
    'sprocket': dict(skin=0xdfe6ee, main=0x3b82d6, accent=0xffc93c, dark=0x27425f, gun='launcher', wide=1),
    'juniper': dict(skin=0xe6b88a, main=0x3f7fbf, accent=0x7ac74f, dark=0x6b4a2b, gun='pistol', wide=1),
    'blitz': dict(skin=0x8a5a3c, main=0x1f8a4c, accent=0xffffff, dark=0x14324a, gun='launcher', wide=1.25),
    'lanternjack': dict(skin=0xf08a24, main=0x5a4632, accent=0xffd34d, dark=0x2e2a36, gun='scythe', wide=1.25),
    'jab': dict(skin=0xc98f62, main=0xf2f2f2, accent=0xe03a3a, dark=0x23232b, gun='gloves', wide=1),
    'marlow': dict(skin=0xd8b08c, main=0x3a4250, accent=0x58e0ff, dark=0x1c2028, gun='sniper', wide=1),
    'saffron': dict(skin=0xa8734a, main=0xf4f1e6, accent=0xff7a2a, dark=0x3a3a44, gun='ladle', wide=1),
    'pip': dict(skin=0xf0c9a8, main=0xe8483a, accent=0xffd34d, dark=0x2a4a8a, gun='blaster', wide=1),
    'quill': dict(skin=0xd8a47c, main=0x23406e, accent=0xe8c14a, dark=0x15243d, gun='pistol', wide=1),
}


def brickjaw(M, L):
    A, w = L['accent'], M.wide
    person(M, L, sleeve=L['skin'], glove=L['main'], boot=0x40302a)
    M.box('body', .6 * w, .3, .42, L['skin'], 0, 1.27, 0, bevel=.1); M.box('body', .72 * w, .34, .42, L['main'], 0, 1.0, 0, bevel=.08)     # vest over a bare chest
    for s, n in ((-1, 'L'), (1, 'R')): M.ball('arm' + n, .3 * w, .3, .32, L['main'], .47 * w * s, .8, 0); M.box('arm' + n, .26 * w, .08, .28, A, .47 * w * s, .93, 0, bevel=.02)
    for i in range(4): M.box('head', .07, .2 - abs(i - 1.5) * .04, .1, A, 0, 2.0, -.15 + i * .1, bevel=.02)                                # mohawk
    M.box('head', .47, .08, .47, L['main'], 0, 1.83, 0, bevel=.02); M.box('head', .2, .06, .04, 0x8a5a44, 0, 1.6, -.225, bevel=.01)
    M.box('body', .3 * w, .1, .05, A, 0, .8, -.22, bevel=.02)


def bulwark(M, L):
    """Dame Bulwark is cut from a sculpt (src/bulwark.glb); the shield and hammer are added here."""
    A, G2 = 0x2a3aa8, GOLD
    ax, ysh = sculpt(M, 'bulwark')
    x, y = -ax - .13, ysh - .5                                                                                                            # tower shield on the left arm
    M.box('armL', .06, .9, .6, G2, x, y + .13, -.03, bevel=.03); M.box('armL', .06, .424, .424, G2, x, y - .32, -.03, bevel=.02, rot=(.7854, 0, 0))
    M.box('armL', .04, .8, .5, A, x - .03, y + .13, -.03, bevel=.02); M.box('armL', .04, .354, .354, A, x - .03, y - .27, -.03, bevel=.01, rot=(.7854, 0, 0))
    M.box('armL', .03, .5, .14, G2, x - .055, y - .05, -.03, bevel=.01); M.box('armL', .03, .1, .26, G2, x - .055, y + .22, -.03, bevel=.01)   # the tower on it
    for i in (-1, 0, 1): M.box('armL', .03, .07, .06, G2, x - .055, y + .3, -.03 + i * .1, bevel=0)


def hex9(M, L):
    A, w, D, G = L['accent'], M.wide, L['dark'], L['main']
    for s, n in ((-1, 'L'), (1, 'R')):
        x, ax = .19 * w * s, .5 * w * s
        M.box('leg' + n, .2 * w, .3, .22, D, x, .58, 0, bevel=.04); M.box('leg' + n, .3 * w, .34, .36, G, x, .3, .02, bevel=.07); M.box('leg' + n, .34 * w, .14, .5, D, x, .07, -.06, bevel=.04)
        M.cyl('leg' + n, .08, .34 * w, A, x, .46, 0, axis='x', seg=8)
        M.box('arm' + n, .3 * w, .3, .36, TEAM, ax, 1.4, 0, bevel=.07); M.box('arm' + n, .2 * w, .44, .24, G, ax, 1.08, 0, bevel=.05); M.box('arm' + n, .24 * w, .16, .28, D, ax, .8, 0, bevel=.04)
        M.box('body', .2 * w, .22, .3, D, .38 * w * s, 1.62, .08, bevel=.04)                                                             # missile pods
        for i in range(2): M.cyl('body', .04, .04, A, (.33 + i * .1) * w * s, 1.62, -.08, axis='z', seg=8, glow=True)
    M.box('body', .8 * w, .7, .56, G, 0, 1.14, .02, bevel=.12); M.box('body', .74 * w, .12, .5, TEAM, 0, .78, 0, bevel=.03); M.box('body', .4 * w, .14, .3, D, 0, .7, 0, bevel=.04)
    M.ball('body', .5, .4, .44, L['skin'], 0, 1.34, -.2, glow=True)                                                                      # cockpit glass
    M.box('body', .56, .08, .1, D, 0, 1.12, -.3, bevel=.02); M.box('body', .3, .3, .12, D, 0, 1.2, .32, bevel=.04)
    for i in range(3): M.box('body', .22, .03, .02, BLACK, 0, 1.12 + i * .07, .385, bevel=0)
    M.box('head', .3, .18, .3, D, 0, 1.62, .05, bevel=.05); M.box('head', .2, .06, .04, A, 0, 1.63, -.1, bevel=0, glow=True)               # sensor head
    M.cyl('head', .012, .4, D, .1, 1.9, .1); M.ball('head', .07, .07, .07, A, .1, 2.1, .1, glow=True)


def kerplunk(M, L):
    A, w, G, D = L['accent'], M.wide, L['main'], L['dark']
    person(M, L, boot=A, face=False, head=False, legs=G)
    for s, n in ((-1, 'L'), (1, 'R')):
        M.box('leg' + n, .36 * w, .1, .56, A, .17 * w * s, .05, -.1, bevel=.04)                                                        # big flat feet
        M.ball('head', .22, .22, .22, WHITE, .17 * s, 1.98, -.08); M.ball('head', .1, .12, .08, BLACK, .17 * s, 1.99, -.17)               # eyes on top
        M.ball('head', .26, .2, .26, G, .17 * s, 1.93, -.04)
    M.ball('body', .62 * w, .56, .44, A, 0, 1.08, -.06)                                                                                # yellow belly
    M.ball('head', .66, .46, .58, G, 0, 1.7, 0); M.box('head', .46, .035, .04, D, 0, 1.6, -.27, bevel=0)                                 # wide head and mouth
    for s in (-1, 1): M.ball('head', .05, .04, .03, D, .06 * s, 1.74, -.285); M.ball('head', .1, .08, .05, 0xff9ab0, .25 * s, 1.63, -.24)
    M.box('body', .2, .1, .04, 0xd93a3a, 0, 1.44, -.2, bevel=.02); M.ball('body', .1, .1, .06, 0xd93a3a, 0, 1.44, -.22)                   # little bow tie
    for i in range(3): M.ball('body', .16, .1, .12, D, 0, 1.3 - i * .18, .2)


def tundra(M, L):
    A, w, D = L['accent'], M.wide, L['dark']
    person(M, L, glove=0x6b4a2b, boot=0x3a2a1c)
    M.ball('head', .5, .22, .5, 0xf2c230, 0, 1.92, 0); M.cyl('head', .31, .04, 0xf2c230, 0, 1.86, -.04); M.box('head', .12, .1, .08, WHITE, 0, 1.95, -.24, bevel=.02, glow=True)   # hard hat and lamp
    M.box('head', .4, .1, .04, A, 0, 1.76, -.22, bevel=.02); M.box('head', .46, .06, .46, D, 0, 1.76, .0, bevel=.02)                     # goggles
    M.ball('body', .82 * w, .2, .56, 0xe9e2d0, 0, 1.44, .02)                                                                           # fur collar
    M.box('body', .44 * w, .5, .22, D, 0, 1.12, .3, bevel=.06); M.cyl('body', .11, .6 * w, A, 0, 1.44, .34, axis='x')                    # pack and bedroll
    for s in (-1, 1): M.box('body', .12, .16, .1, LEATHER, .22 * w * s, .76, -.2, bevel=.03)
    M.box('body', .05, .5, .04, LEATHER, .2 * w, 1.12, -.21, bevel=.01); M.box('body', .05, .5, .04, LEATHER, -.2 * w, 1.12, -.21, bevel=.01)
    M.cyl('body', .02, .5, WOOD, .3 * w, 1.2, .44, rot=(0, 0, .3)); M.box('body', .2, .14, .04, STEEL, .37 * w, 1.42, .44, bevel=.01)     # axe on the pack


def vex(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=D, glove=D, boot=D, face=False)
    M.box('head', .5, .46, .5, G, 0, 1.72, .01, bevel=.14); M.box('head', .4, .15, .08, A, 0, 1.72, -.23, bevel=.03, glow=True)           # helmet and visor
    M.box('head', .12, .2, .3, D, 0, 1.96, .04, bevel=.03); M.box('head', .1, .12, .14, D, .26, 1.7, .04, bevel=.03); M.box('head', .1, .12, .14, D, -.26, 1.7, .04, bevel=.03)
    M.box('body', .52, .34, .08, lighter(G, 1.2), 0, 1.24, -.2, bevel=.03); M.box('body', .16, .08, .03, A, .12, 1.3, -.245, bevel=.01, glow=True)
    M.box('body', .4, .46, .2, D, 0, 1.16, .28, bevel=.05)
    for s in (-1, 1): M.cyl('body', .05, .3, STEEL, .12 * s, 1.2, .4)
    for s, n in ((-1, 'L'), (1, 'R')): M.box('leg' + n, .27, .14, .1, G, .17 * s, .48, -.14, bevel=.03); M.box('arm' + n, .24, .2, .26, G, .47 * s, 1.0, 0, bevel=.04)


def kiro(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, glove=D, boot=D, face=False, pad=False)
    M.box('head', .49, .49, .49, G, 0, 1.71, .01, bevel=.13); M.box('head', .38, .1, .04, L['skin'], 0, 1.73, -.235, bevel=.01)           # hood, eyes only
    for s in (-1, 1): M.box('head', .07, .05, .03, BLACK, .1 * s, 1.73, -.25, bevel=0)
    M.box('head', .5, .07, .5, A, 0, 1.86, .01, bevel=.02)                                                                             # headband and tails
    M.box('head', .08, .05, .4, A, .08, 1.84, .42, bevel=.01, rot=(.35, .15, 0)); M.box('head', .08, .05, .3, A, -.06, 1.8, .38, bevel=.01, rot=(.6, -.2, 0))
    M.ball('body', .5, .16, .4, A, 0, 1.46, 0)                                                                                         # scarf
    M.box('body', .72, .06, .42, TEAM, 0, 1.36, 0, bevel=.02); M.box('body', .08, .7, .04, D, .0, 1.12, -.2, bevel=.01, rot=(0, 0, .5))
    M.box('body', .05, .85, .05, 0x2a2a30, .05, 1.25, .25, bevel=.01, rot=(0, 0, .55)); M.box('body', .09, .14, .07, A, -.2, 1.57, .25, bevel=.01, rot=(0, 0, .55))   # sword on the back
    for s, n in ((-1, 'L'), (1, 'R')): M.box('arm' + n, .22, .16, .25, A, .47 * s, .95, 0, bevel=.03); M.box('leg' + n, .27, .14, .31, A, .17 * s, .26, 0, bevel=.03)


def calloway(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=0xd9c9a8, boot=D, legs=0x4a5a78)
    M.cyl('head', .5, .035, G, 0, 1.9, 0, seg=14); M.cyl('head', .23, .22, G, 0, 2.0, 0, r2=.19, seg=12); M.cyl('head', .235, .05, A, 0, 1.94, 0, seg=12)   # hat
    M.box('head', .3, .07, .04, 0x6b4a36, 0, 1.6, -.225, bevel=.01)                                                                     # moustache
    M.ball('body', .5, .2, .42, A, 0, 1.45, -.02); M.box('body', .2, .2, .04, A, 0, 1.36, -.21, bevel=.01, rot=(0, 0, .78))               # bandana
    M.box('body', .74, .5, .44, G, 0, 1.2, 0, bevel=.1); M.box('body', .2, .5, .03, 0xd9c9a8, 0, 1.18, -.215, bevel=0)                    # vest over a shirt
    M.box('body', .09, .09, .03, GOLD, .2, 1.3, -.225, bevel=.02, rot=(0, 0, .78))                                                       # star badge
    M.box('body', .12, .26, .12, LEATHER, .34, .7, -.02, bevel=.03); M.box('body', .16, .08, .05, GOLD, 0, .8, -.22, bevel=.02)           # holster and buckle
    for s, n in ((-1, 'L'), (1, 'R')): M.cyl('leg' + n, .06, .03, GOLD, .17 * s, .1, .2, axis='x', seg=8)


def pyra(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, boot=D, legs=D)
    M.cyl('head', .46, .035, G, 0, 1.9, 0, seg=14); M.cyl('head', .23, .34, G, 0, 2.08, 0, r2=.1, seg=12); M.cyl('head', .1, .22, G, 0, 2.32, .06, r2=.02, seg=10, rot=(.5, 0, 0))   # pointed hat
    M.cyl('head', .235, .06, A, 0, 1.94, 0, seg=12); M.ball('head', .09, .09, .09, A, 0, 2.4, .16, glow=True)
    M.ball('head', .5, .46, .34, 0xb5402a, 0, 1.66, .16); M.box('head', .34, .5, .1, 0xb5402a, 0, 1.4, .26, bevel=.04)                    # hair
    M.cyl('body', .3, .5, G, 0, .58, 0, r2=.42, seg=12, rot=(math.pi, 0, 0)); M.cyl('body', .43, .05, A, 0, .34, 0, seg=12)               # robe skirt
    M.box('body', .12, .6, .03, A, 0, 1.12, -.215, bevel=0); M.ball('body', .1, .1, .06, GOLD, 0, 1.38, -.22)
    for s, n in ((-1, 'L'), (1, 'R')): M.cyl('arm' + n, .11, .24, G, .47 * s, .98, 0, r2=.17, rot=(math.pi, 0, 0)); M.box('arm' + n, .3, .05, .32, A, .47 * s, .87, 0, bevel=.01)


def rosa(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, glove=D, boot=D, legs=G)
    M.ball('head', .52, .4, .52, G, 0, 1.82, .02); M.box('head', .5, .1, .5, G, 0, 1.72, .03, bevel=.04); M.box('head', .1, .04, .46, A, 0, 2.02, .02, bevel=.01)     # open racing helmet
    M.box('head', .42, .12, .06, 0x9fe0ff, 0, 1.9, -.24, bevel=.02, rot=(-.5, 0, 0), glow=True)                                          # visor pushed up
    M.ball('head', .26, .26, .26, 0x2a1a14, 0, 1.55, .26)                                                                              # ponytail
    M.box('body', .12, .64, .42, A, 0, 1.12, 0, bevel=.03); M.box('body', .2, .12, .03, D, .2, 1.3, -.215, bevel=.01); M.ball('body', .48, .14, .4, A, 0, 1.46, 0)
    for s, n in ((-1, 'L'), (1, 'R')):
        M.box('leg' + n, .06, .56, .3, A, .17 * s + .1 * s, .47, 0, bevel=.01); M.box('arm' + n, .22, .08, .25, A, .47 * s, 1.1, 0, bevel=.02)
        M.box('leg' + n, .27, .12, .1, D, .17 * s, .48, -.14, bevel=.03)
    for i in range(4): M.box('body', .09, .06, .03, BLACK if i % 2 else WHITE, -.2 + (i % 2) * .09, 1.02 + (i // 2) * .06, -.215, bevel=0)   # little checkered patch


def mend(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, boot=D, legs=G)
    M.box('head', .5, .5, .5, G, 0, 1.72, .04, bevel=.14); M.box('head', .36, .34, .06, L['skin'], 0, 1.69, -.2, bevel=.05)               # veil around the face
    for s in (-1, 1): M.box('head', .07, .08, .03, BLACK, .09 * s, 1.72, -.235, bevel=0)
    M.box('head', .4, .56, .1, G, 0, 1.36, .27, bevel=.04); M.box('head', .52, .05, .52, A, 0, 1.9, .04, bevel=.01)
    M.ring('head', .25, .045, A, 0, 2.14, 0, glow=True)                                                                                # halo
    M.cyl('body', .3, .5, G, 0, .58, 0, r2=.4, seg=12, rot=(math.pi, 0, 0)); M.box('body', .22, .9, .03, A, 0, .95, -.22, bevel=.01)      # robe and tabard
    M.box('body', .12, .04, .03, G, 0, 1.24, -.24, bevel=0); M.box('body', .04, .16, .03, G, 0, 1.22, -.24, bevel=0)
    for s in (-1, 1):                                                                                                                  # small wings
        for i in range(3): M.box('body', .34 - i * .08, .1, .03, WHITE, (.26 + i * .03) * s, 1.34 - i * .11, .23, bevel=.02, rot=(0, 0, .5 * s))
    for s, n in ((-1, 'L'), (1, 'R')): M.box('arm' + n, .3, .05, .32, A, .47 * s, .9, 0, bevel=.01)


def tempo(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, boot=WHITE, glove=L['skin'])
    M.ball('head', .5, .3, .5, 0x23232b, 0, 1.86, .02)                                                                                 # hair
    M.box('head', .56, .06, .1, A, 0, 2.0, 0, bevel=.02)
    for s in (-1, 1): M.cyl('head', .12, .08, A, .27 * s, 1.72, 0, axis='x'); M.cyl('head', .09, .09, BLACK, .28 * s, 1.72, 0, axis='x'); M.box('head', .04, .26, .05, A, .27 * s, 1.87, 0, bevel=.01)
    M.box('head', .4, .1, .04, BLACK, 0, 1.73, -.225, bevel=.02); M.box('head', .34, .04, .02, A, 0, 1.73, -.25, bevel=0, glow=True)      # glasses
    M.ball('body', .6, .26, .48, G, 0, 1.44, .08); M.box('body', .3, .16, .04, D, 0, .98, -.21, bevel=.03)                               # hood and pocket
    M.box('body', .44, .5, .2, D, 0, 1.14, .3, bevel=.05); M.cyl('body', .15, .03, A, 0, 1.2, .41, axis='z', glow=True); M.cyl('body', .07, .04, BLACK, 0, 1.2, .42, axis='z')   # speaker pack
    for s, n in ((-1, 'L'), (1, 'R')): M.box('leg' + n, .29, .05, .43, A, .17 * s, .03, -.05, bevel=.01); M.box('arm' + n, .22, .07, .25, A, .47 * s, .93, 0, bevel=.02)


def sprocket(M, L):
    A, D, G, W = L['accent'], L['dark'], L['main'], L['skin']
    for s, n in ((-1, 'L'), (1, 'R')):
        x, ax = .17 * s, .47 * s
        M.cyl('leg' + n, .06, .5, D, x, .45, 0, seg=8); M.ball('leg' + n, .16, .16, .16, A, x, .46, 0); M.box('leg' + n, .26, .16, .4, G, x, .09, -.04, bevel=.06)
        M.ball('arm' + n, .26, .26, .28, TEAM, ax, 1.4, 0); M.cyl('arm' + n, .05, .46, D, ax, 1.12, 0, seg=8); M.ball('arm' + n, .14, .14, .14, A, ax, 1.1, 0); M.box('arm' + n, .2, .2, .22, W, ax, .8, 0, bevel=.06)
    M.box('body', .66, .62, .46, W, 0, 1.12, 0, bevel=.14); M.box('body', .7, .12, .5, TEAM, 0, .8, 0, bevel=.03); M.box('body', .4, .14, .3, D, 0, .72, 0, bevel=.04)
    cols = (0xff5a5a, A, 0x59e08a, G)                                                                                                 # four colored blocks on the chest
    for i in range(4): M.box('body', .13, .13, .04, cols[i], -.08 + (i % 2) * .16, 1.06 + (i // 2) * .16, -.235, bevel=.02, glow=True)
    M.cyl('body', .07, .12, D, 0, 1.47, 0, seg=8)
    M.box('head', .54, .42, .44, W, 0, 1.72, 0, bevel=.14); M.box('head', .42, .28, .04, BLACK, 0, 1.72, -.215, bevel=.05)                # screen face
    for s in (-1, 1): M.box('head', .09, .12, .02, A, .1 * s, 1.74, -.24, bevel=.02, glow=True); M.cyl('head', .06, .06, G, .29 * s, 1.72, 0, axis='x', seg=8)
    M.box('head', .12, .03, .02, A, 0, 1.63, -.24, bevel=0, glow=True)
    M.cyl('head', .012, .26, D, 0, 2.05, 0, seg=6); M.ball('head', .1, .1, .1, A, 0, 2.2, 0, glow=True)


def juniper(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=0xf2e2c0, boot=D, legs=G)
    M.cyl('head', .52, .035, 0xe3c66a, 0, 1.9, 0, seg=14); M.cyl('head', .23, .16, 0xe3c66a, 0, 1.97, 0, r2=.2, seg=12); M.cyl('head', .235, .05, A, 0, 1.93, 0, seg=12)   # straw hat
    M.ball('head', .1, .1, .1, 0xff8ac0, .2, 1.96, -.14); M.ball('head', .05, .05, .05, 0xffe34d, .2, 1.96, -.19)                         # flower in the hat
    M.ball('head', .48, .4, .3, 0xb5642a, 0, 1.68, .15)
    for i in range(4): M.ball('head', .13 - i * .01, .13, .13, 0xb5642a, .12, 1.48 - i * .11, .26)                                       # braid
    M.box('head', .1, .06, .1, A, .12, 1.08, .26, bevel=.02)
    M.box('body', .72, .64, .41, 0xf2e2c0, 0, 1.12, 0, bevel=.1); M.box('body', .4, .36, .05, G, 0, 1.1, -.2, bevel=.03)                  # overalls bib over a shirt
    for s in (-1, 1): M.box('body', .07, .36, .44, G, .16 * s, 1.3, 0, bevel=.02); M.cyl('body', .03, .02, GOLD, .16 * s, 1.24, -.23, axis='z', seg=8)
    M.box('body', .2, .2, .14, LEATHER, -.3, .74, -.06, bevel=.04); M.ball('body', .08, .08, .08, A, -.3, .86, -.06)                      # seed pouch
    M.box('body', .74, .34, .42, G, 0, .94, 0, bevel=.06)


def quill(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, glove=WHITE, boot=BLACK, legs=0xe8e2d0)
    M.box('head', .74, .2, .2, G, 0, 1.98, 0, bevel=.06); M.box('head', .5, .12, .44, G, 0, 1.92, 0, bevel=.04); M.box('head', .76, .04, .22, A, 0, 1.9, 0, bevel=.01)   # officer hat
    M.cyl('head', .05, .3, 0xd93a3a, .2, 2.16, -.04, r2=.09, seg=8); M.box('head', .1, .1, .03, A, 0, 1.98, -.11, bevel=.02)               # plume and badge
    M.box('head', .3, .1, .3, 0x3a2a20, 0, 1.6, .12, bevel=.04)
    M.box('body', .74, .86, .42, G, 0, 1.02, .01, bevel=.08)                                                                           # long coat
    for i in range(3):
        for s in (-1, 1): M.ball('body', .05, .05, .04, A, .1 * s, 1.3 - i * .14, -.215)
    M.box('body', .08, .8, .03, 0xd93a3a, 0, 1.14, -.22, bevel=0, rot=(0, 0, .75))                                                       # sash
    for s, n in ((-1, 'L'), (1, 'R')):
        M.box('arm' + n, .34, .06, .32, A, .47 * s, 1.5, 0, bevel=.02); M.box('arm' + n, .22, .1, .25, A, .47 * s, .93, 0, bevel=.02)        # epaulettes and cuffs
        M.box('leg' + n, .29, .34, .33, BLACK, .17 * s, .28, -.01, bevel=.05)
    M.cyl('body', .025, .5, BLACK, -.3, .9, .12, rot=(.5, 0, 0)); M.ball('body', .07, .07, .07, A, -.3, 1.12, 0)                          # spyglass at the hip


def blitz(M, L):
    A, w, D, G = L['accent'], M.wide, L['dark'], L['main']
    person(M, L, sleeve=L['skin'], glove=A, boot=BLACK, legs=A, face=False)
    M.ball('head', .56, .52, .56, G, 0, 1.74, .02); M.box('head', .1, .05, .5, A, 0, 2.0, .02, bevel=.01)                                  # helmet with a stripe
    M.box('head', .36, .2, .04, L['skin'], 0, 1.7, -.24, bevel=.03)
    for s in (-1, 1): M.box('head', .07, .06, .03, BLACK, .09 * s, 1.73, -.265, bevel=0)
    for i in range(2): M.box('head', .4, .025, .03, STEEL, 0, 1.6 + i * .08, -.3, bevel=0)                                               # face guard
    for s in (-1, 1): M.box('head', .025, .14, .03, STEEL, .12 * s, 1.64, -.3, bevel=0)
    M.box('body', .98 * w, .2, .5, G, 0, 1.42, 0, bevel=.08)                                                                           # big shoulder pads
    M.box('body', .24, .26, .03, A, 0, 1.14, -.215, bevel=.01); M.box('body', .08, .2, .03, D, 0, 1.14, -.23, bevel=0)                    # the number 1
    for s, n in ((-1, 'L'), (1, 'R')): M.box('leg' + n, .27 * w, .14, .31, G, .17 * w * s, .3, 0, bevel=.03); M.box('arm' + n, .24 * w, .08, .26, A, .47 * w * s, 1.0, 0, bevel=.02)


def lanternjack(M, L):
    A, w, D, G, P = L['accent'], M.wide, L['dark'], L['main'], L['skin']
    person(M, L, sleeve=G, glove=0xd9c070, boot=D, face=False, head=False)
    M.ball('head', .66, .54, .62, P, 0, 1.72, 0)                                                                                       # pumpkin head
    for i in range(5): M.ball('head', .2, .56, .64, darker(P, .9), -.24 + i * .12, 1.72, 0)
    M.cyl('head', .04, .14, 0x4f7a2a, 0, 2.04, 0, seg=6, rot=(0, 0, .3))
    for s in (-1, 1): M.box('head', .13, .11, .04, A, .13 * s, 1.78, -.3, bevel=0, rot=(0, 0, -.5 * s), glow=True)                         # glowing eyes
    for i in range(5): M.box('head', .07, .07 if i % 2 else .11, .04, A, -.16 + i * .08, 1.6, -.3, bevel=0, glow=True)                   # grin
    M.cyl('head', .46, .03, 0x3a3040, 0, 1.98, .02, seg=12); M.cyl('head', .2, .26, 0x3a3040, 0, 2.12, .02, r2=.12, seg=10)               # floppy hat
    M.ball('body', .8 * w, .2, .5, 0xd9c070, 0, 1.45, 0)                                                                               # straw collar
    for i in range(3): M.box('body', .14, .14, .03, (0xa83a2a, 0x3a6aa8, 0xd9c070)[i], -.2 + i * .2, 1.0 + (i % 2) * .2, -.215, bevel=.01)   # patches
    M.box('body', .7 * w, .08, .43, 0x8a6a3a, 0, .86, 0, bevel=.02)
    for s, n in ((-1, 'L'), (1, 'R')): M.box('arm' + n, .3 * w, .06, .3, 0xd9c070, .47 * w * s, .92, 0, bevel=.01); M.box('leg' + n, .3 * w, .06, .34, 0xd9c070, .17 * w * s, .22, 0, bevel=.01)


def jab(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=L['skin'], glove=L['skin'], boot=L['skin'], legs=G, pad=False)
    M.ball('head', .5, .34, .5, 0x2a1a14, 0, 1.84, .03); M.ball('head', .2, .2, .2, 0x2a1a14, 0, 2.02, .1)                                # hair in a bun
    M.box('head', .47, .07, .47, A, 0, 1.84, 0, bevel=.02); M.box('head', .07, .05, .3, A, .1, 1.8, .36, bevel=.01, rot=(.5, .2, 0))       # headband
    M.box('body', .72, .06, .42, TEAM, 0, 1.4, 0, bevel=.02)
    for s in (-1, 1): M.box('body', .1, .5, .03, darker(G, .85), .1 * s, 1.2, -.215, bevel=0, rot=(0, 0, .35 * s))                         # crossed gi collar
    M.box('body', .74, .1, .44, BLACK, 0, .9, 0, bevel=.02); M.box('body', .08, .26, .04, BLACK, .08, .76, -.22, bevel=.01)              # black belt
    for s, n in ((-1, 'L'), (1, 'R')): M.ball('arm' + n, .3, .22, .32, G, .47 * s, 1.4, 0); M.box('arm' + n, .22, .12, .25, A, .47 * s, .95, 0, bevel=.02); M.box('leg' + n, .27, .08, .31, WHITE, .17 * s, .22, 0, bevel=.02)


def marlow(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=D, glove=BLACK, boot=BLACK, face=False)
    M.box('head', .47, .2, .47, D, 0, 1.86, .01, bevel=.08)                                                                            # knit cap
    M.box('head', .46, .16, .46, D, 0, 1.58, .01, bevel=.05)                                                                           # mask over the mouth
    M.box('head', .4, .1, .05, BLACK, 0, 1.74, -.225, bevel=.02)                                                                       # goggles
    for s in (-1, 1): M.cyl('head', .06, .06, A, .11 * s, 1.74, -.25, axis='z', seg=8, glow=True)
    M.box('body', .56, .4, .08, D, 0, 1.18, -.2, bevel=.03)
    for i in range(3): M.box('body', .12, .12, .06, BLACK, -.18 + i * .18, 1.04, -.24, bevel=.02)
    M.box('body', .08, .75, .04, BLACK, 0, 1.14, -.21, bevel=0, rot=(0, 0, -.6))
    M.box('body', .3, .4, .16, D, 0, 1.16, .27, bevel=.04); M.cyl('body', .012, .5, BLACK, .12, 1.6, .3, seg=6); M.ball('body', .05, .05, .05, A, .12, 1.86, .3, glow=True)   # radio pack
    for s, n in ((-1, 'L'), (1, 'R')): M.box('leg' + n, .27, .12, .31, BLACK, .17 * s, .5, 0, bevel=.03)


def saffron(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, boot=BLACK, legs=D)
    M.cyl('head', .22, .2, WHITE, 0, 1.98, 0, seg=12); M.ball('head', .56, .3, .56, WHITE, 0, 2.14, 0)                                    # tall chef hat
    M.ball('head', .48, .3, .3, 0x2a1a14, 0, 1.72, .14)
    M.box('body', .46, .7, .04, A, 0, .98, -.215, bevel=.02); M.box('body', .74, .06, .43, A, 0, 1.02, 0, bevel=.01)                       # apron
    for i in range(2):
        for s in (-1, 1): M.ball('body', .05, .05, .04, D, .12 * s, 1.34 - i * .12, -.215)
    M.ball('body', .46, .12, .38, 0xe03a3a, 0, 1.46, -.02)                                                                             # neckerchief
    M.box('body', .16, .12, .05, WHITE, .2, .8, -.23, bevel=.02)
    for s, n in ((-1, 'L'), (1, 'R')): M.box('arm' + n, .23, .1, .26, G, .47 * s, .95, 0, bevel=.03)


def pip(M, L):
    A, D, G = L['accent'], L['dark'], L['main']
    person(M, L, sleeve=WHITE, boot=G, legs=D)
    M.ball('head', .5, .32, .5, G, 0, 1.86, .01); M.box('head', .4, .04, .3, G, 0, 1.84, -.34, bevel=.01); M.ball('head', .16, .16, .06, WHITE, 0, 1.92, -.24)   # cap
    M.ball('head', .46, .3, .28, 0x6b3a22, 0, 1.66, .14)
    M.box('body', .72, .64, .41, G, 0, 1.12, 0, bevel=.1); M.box('body', .12, .64, .42, WHITE, 0, 1.12, 0, bevel=.03)                      # vest with a stripe
    M.box('body', .44, .46, .22, A, 0, 1.14, .29, bevel=.07); M.box('body', .3, .14, .06, D, 0, 1.06, .41, bevel=.02)                      # backpack
    for i in range(3): M.ball('body', .11, .11, .09, (0xff5a8a, 0x59e08a, 0x58a0ff)[i], -.2 + i * .2, .8, -.22, glow=True)                # three capsules on the belt
    for s in (-1, 1): M.ball('body', .1, .14, .1, A, .16 * s, 1.44, .34)
    for s, n in ((-1, 'L'), (1, 'R')): M.box('arm' + n, .22, .1, .25, A, .47 * s, .93, 0, bevel=.02)


HEROES = dict(blitz=blitz, lanternjack=lanternjack, jab=jab, marlow=marlow, saffron=saffron, pip=pip, brickjaw=brickjaw, bulwark=bulwark, hex9=hex9, kerplunk=kerplunk, tundra=tundra, vex=vex, kiro=kiro, calloway=calloway, pyra=pyra, rosa=rosa, mend=mend, tempo=tempo, sprocket=sprocket, juniper=juniper, quill=quill)


# ------------------------------------------------------------------ props (each is one part called 'body')
def cart(M):
    M.box('body', 2.3, .9, 3.3, 0x7d8494, 0, .95, 0, bevel=.12); M.box('body', 2.5, .2, 3.5, TEAM, 0, 1.5, 0, bevel=.06); M.box('body', 2.0, .3, 3.0, 0x4a4f5c, 0, .45, 0, bevel=.05)
    for sx in (-1, 1):
        for sz in (-1, 1): M.cyl('body', .42, .3, 0x26262c, 1.2 * sx, .42, 1.1 * sz, axis='x', seg=14); M.cyl('body', .16, .34, GOLD, 1.2 * sx, .42, 1.1 * sz, axis='x', seg=8)
        M.box('body', .08, .5, 2.6, 0x4a4f5c, 1.17 * sx, 1.0, 0, bevel=.02)
    M.ball('body', 1.3, 1.0, 1.3, 0xffc93c, 0, 1.9, 0, seg=14, glow=True); M.ring('body', .8, .12, 0x4a4f5c, 0, 1.66, 0, n=14)
    M.cyl('body', .1, .9, 0x4a4f5c, 0, 2.2, 1.2); M.box('body', .7, .4, .04, TEAM, .4, 2.45, 1.2, bevel=.01)
    for s in (-1, 1): M.box('body', .3, .22, .1, 0xfff2b0, .7 * s, 1.0, -1.67, bevel=.04, glow=True)


def turret(M):
    for i in range(3):
        a = i / 3 * math.tau; M.box('body', .1, .5, .1, 0x4a4f5c, math.cos(a) * .26, .25, math.sin(a) * .26, bevel=.02, rot=(math.sin(a) * .5, 0, -math.cos(a) * .5))
    M.cyl('body', .2, .16, 0x4a4f5c, 0, .58, 0); M.box('body', .5, .36, .56, TEAM, 0, .88, 0, bevel=.08); M.box('body', .52, .1, .3, 0x4a4f5c, 0, .88, .0, bevel=.02)
    for s in (-1, 1): M.cyl('body', .05, .6, 0x26262c, .11 * s, .9, -.5, axis='z', seg=8)
    M.ball('body', .14, .14, .1, 0xff5a5a, 0, 1.0, -.28, glow=True); M.cyl('body', .012, .3, 0x26262c, .18, 1.2, .2, seg=6)


def sprout(M):
    M.cyl('body', .34, .1, 0x8a5a33, 0, .05, 0, r2=.28, seg=12); M.ring('body', .42, .07, TEAM, 0, .04, 0, n=12)
    M.cyl('body', .05, .9, 0x4f9a3a, 0, .5, 0, seg=8, rot=(0, 0, .08))
    for s in (-1, 1): M.ball('body', .44, .06, .2, 0x5fbf4a, .2 * s, .36, 0, rot=(0, 0, .5 * s))
    for i in range(6):
        a = i / 6 * math.tau; M.ball('body', .26, .1, .26, 0xff8ac0, math.cos(a) * .2 - .04, 1.02, math.sin(a) * .2)
    M.ball('body', .24, .2, .24, 0xffe34d, -.04, 1.06, 0, glow=True)


def flag(M):
    M.cyl('body', .3, .12, 0x7d8494, 0, .06, 0, r2=.22, seg=12); M.cyl('body', .045, 2.7, 0xdddddd, 0, 1.4, 0, seg=8); M.ball('body', .16, .16, .16, GOLD, 0, 2.8, 0)
    for i in range(4): M.box('body', .3, .72 - i * .06, .05, TEAM, .2 + i * .29, 2.28, .03 * (i % 2), bevel=.02)


PROPS = dict(prop_cart=cart, prop_turret=turret, prop_sprout=sprout, prop_flag=flag)

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for name in list(HEROES) + list(PROPS):
        if args and name not in args: continue
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if name in HEROES:
            L = LOOK[name]; M = Model(L['wide']); HEROES[name](M, L); gun(M, L['gun'], L)
        else:
            M = Model(); PROPS[name](M)
        M.build(name)
