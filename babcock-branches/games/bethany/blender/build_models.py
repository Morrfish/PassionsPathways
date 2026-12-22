# Builds every low-poly model for BETHANY: ISLE OF EMBERMOSS in Blender and writes them to ../models.js.
# Run:  blender -b --python build_models.py -- ../models.js [models.blend]
# Blender is Z up with characters facing -Y; the export turns that into three.js (Y up, facing +Z).
import bpy, bmesh, json, math, random, sys
from mathutils import Matrix, Vector, Euler

args = sys.argv[sys.argv.index('--') + 1:]
OUT = args[0]
BLEND = args[1] if len(args) > 1 else None
MODELS = {}
rng = random.Random(7)

def xf(loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    return Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1))

def cube(loc, size, rot=(0, 0, 0), taper=1.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    if taper != 1.0:
        for v in bm.verts:
            if v.co.z > 0: v.co.x *= taper; v.co.y *= taper
    bm.transform(xf(loc, rot, size)); return bm

def ico(loc, r, scale=(1, 1, 1), sub=1, jit=0.0, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    if jit:
        for v in bm.verts: v.co *= 1 + rng.uniform(-jit, jit)
    bm.transform(xf(loc, rot, (r*scale[0], r*scale[1], r*scale[2]))); return bm

def cone(loc, r1, r2, h, seg=6, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h)
    bm.transform(xf(loc, rot) @ Matrix.Translation((0, 0, h/2))); return bm

def hexcol(c): return ((c >> 16) & 255, (c >> 8) & 255, c & 255)

# Which painted texture (a file in ../tex) each flat colour stands for. The game lays the texture over the face
# and tints it with the colour; where a texture is missing it just shows the colour.
TEXNAMES = ['', 'tex-plaster', 'tex-thatch', 'tex-roof-moss', 'tex-wood', 'tex-stone', 'tex-stone-dark', 'tex-metal', 'tex-bark', 'tex-pine', 'tex-leaves', 'tex-moss-fur', 'tex-cloth', 'tex-golem', 'tex-ember', 'ground-rock', 'ground-grass']
TEXMAP = {}
for _t, _cols in (('tex-plaster', (0xe8dcc0, 0xd9c8a8)), ('tex-thatch', (0xb8923a, 0xd9b55a)), ('tex-roof-moss', (0x8a6a3a, 0x4a6a4a, 0x6a3a2a, 0x4a6a8a)),
                  ('tex-wood', (0x5a3a22, 0x7a5a36, 0x6a4a2c, 0x8a6a42, 0xb8925a, 0x7a5230, 0x8a6238, 0x4a3020, 0x6a5a48)),
                  ('tex-stone', (0x7a7468, 0x8a8478, 0xa8a294, 0xb8b2a4, 0xb0aa9c, 0x9a9486, 0x6a665e, 0x9a988e, 0x7a7870)), ('ground-rock', (0x8a8880,)),
                  ('tex-stone-dark', (0x6a6a72, 0x7a7a84, 0x7a7a86)), ('tex-metal', (0x3a3a44, 0x3a3a40, 0x4a4046)),
                  ('tex-bark', (0x5a3f28, 0x6a4a2e, 0x4a4238)), ('tex-pine', (0x2f6a3a, 0x37783f, 0x3f8646)), ('tex-leaves', (0x4f9a3a, 0x5fae44, 0x448a34, 0x4a8a3a, 0x5a9a44, 0x8fd05a, 0x6a8a5a, 0x5a7a4f)),
                  ('tex-moss-fur', (0x5f8a4a, 0x5f9a3a, 0x7ab648)), ('ground-grass', (0x5a7a44,)), ('tex-cloth', (0xc94a3a, 0x6a1f2a, 0x7a2f4f))):
    for _c in _cols: TEXMAP[_c] = _t

class Model:
    def __init__(self, name):
        self.name = name; self.parts = {}; self.order = []; MODELS[name] = self; self.part('body')
    def part(self, n, pivot=(0, 0, 0), par=None):
        self.parts[n] = {'pivot': Vector(pivot), 'par': par, 'v': [], 'c': [], 't': [], 'uv': []}; self.order.append(n); self.cur = n; return self
    def add(self, bm, color, part=None, shade=.07, tex=None, uv=None):
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        P = self.parts[part or self.cur]; base = hexcol(color)
        for f in bm.faces:
            k = 1 + rng.uniform(-shade, shade)
            for v in f.verts: P['v'].append(v.co.copy())
            P['c'].append(tuple(max(0, min(255, int(x*k))) for x in base))
            P['t'].append(TEXNAMES.index(tex if tex is not None else TEXMAP.get(color, '')))
            if uv: P['uv'] += [round(q, 3) for v in f.verts for q in uv(v.co)]
        bm.free(); return self
    def data(self):
        out = []
        for n in self.order:
            P = self.parts[n]
            if not P['v']: continue
            piv = P['pivot']; v = []
            for co in P['v']:
                d = co - piv; v += [round(d.x, 3), round(d.z, 3), round(-d.y, 3)]
            c = [x for t in P['c'] for x in t]
            e = {'n': n, 'p': [round(piv.x, 3), round(piv.z, 3), round(-piv.y, 3)], 'v': v, 'c': c}
            if P['par']: e['par'] = P['par']
            if any(P['t']):
                runs = []
                for t in P['t']:
                    if runs and runs[-2] == t: runs[-1] += 1
                    else: runs += [t, 1]
                e['t'] = runs
            if P['uv']: e['uv'] = P['uv']
            out.append(e)
        return out

# ---------- people ----------
def person(name, skin=0xe8b894, hair=0x6b4226, top=0x3f7d5a, legs=0x5b4632, boots=0x3a2a1c, robe=None, hairstyle='long', hat=None, cloak=None, belt=0x2e2218, extra=None, hero=False):
    m = Model(name)
    # torso
    m.add(cube((0, 0, 1.08), (.40, .24, .52), taper=.82), top)
    m.add(cube((0, 0, .84), (.37, .23, .07)), belt)
    if robe: m.add(cone((0, 0, .12), .34, .2, .74, 8), robe)
    else: m.add(cone((0, 0, .62), .27, .2, .24, 8), top)
    if cloak:
        m.add(cube((0, .15, .98), (.44, .05, .82), rot=(-8, 0, 0), taper=.7), cloak)
        m.add(cube((0, .02, 1.36), (.46, .28, .07)), cloak)
    # head
    m.part('head', (0, 0, 1.38))
    m.add(cube((0, 0, 1.41), (.11, .11, .08)), skin)
    m.add(ico((0, 0, 1.57), .165, (1, 1, 1.08), 2), skin, shade=.03)
    if hero:
        # a curved patch that hugs the front of the head and carries tex/Bethany-face.webp
        bm = bmesh.new(); N = 5; R = .171; grid = []
        for j in range(N + 1):
            row = []
            for i in range(N + 1):
                x = (i/N - .5)*.25; z = (j/N - .5)*.31
                y = -math.sqrt(max(1e-4, 1 - (x/R)**2 - (z/(R*1.08))**2))*R
                row.append(bm.verts.new((x, y - .004, 1.572 + z)))
            grid.append(row)
        for j in range(N):
            for i in range(N): bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
        m.part('face', (0, 0, 1.38), par='head')
        m.add(bm, 0xffffff, shade=0, tex='', uv=lambda co: ((co.x/.25 + .5), ((co.z - 1.572)/.31 + .5)))
        m.cur = 'head'
    else:
        m.add(cube((-.06, -.155, 1.585), (.035, .02, .04)), 0x2a2018, shade=0)
        m.add(cube((.06, -.155, 1.585), (.035, .02, .04)), 0x2a2018, shade=0)
    if hairstyle != 'bald':
        m.add(ico((0, .03, 1.62), .182, (1.02, 1.02, .95), 2), hair)
        m.add(cube((0, -.125, 1.70), (.3, .08, .09), rot=(18, 0, 0)), hair)
    if hairstyle == 'long':
        m.add(cube((0, .15, 1.38), (.26, .09, .46), taper=.75), hair)
        m.add(cube((-.165, .0, 1.47), (.05, .14, .3)), hair); m.add(cube((.165, .0, 1.47), (.05, .14, .3)), hair)
    if hairstyle == 'bun': m.add(ico((0, .16, 1.72), .09, sub=1), hair)
    if hairstyle == 'beard':
        m.add(cube((0, -.13, 1.47), (.2, .09, .16), taper=.6, rot=(180, 0, 0)), hair)
    if hat == 'straw':
        m.add(cone((0, 0, 1.69), .34, .34, .03, 10), 0xd9b55a); m.add(cone((0, 0, 1.71), .17, .13, .1, 10), 0xd9b55a)
    if hat == 'hood':
        m.add(ico((0, .03, 1.60), .2, (1.02, 1.08, 1.05), 2), cloak or top); m.add(cone((0, .1, 1.72), .1, .0, .16, 5, rot=(-50, 0, 0)), cloak or top)
    if hat == 'cap':
        m.add(cone((0, 0, 1.69), .19, .15, .09, 8), 0xa23a2e); m.add(cube((0, -.19, 1.70), (.2, .12, .025)), 0xa23a2e)
    if hat == 'circlet':
        m.add(cone((0, 0, 1.665), .188, .188, .035, 10), 0xe2c14a); m.add(ico((0, -.185, 1.685), .028, sub=1), 0x55d6c2, shade=0)
    # arms
    for sx, pn in ((-1, 'armL'), (1, 'armR')):
        m.part(pn, (sx*.255, 0, 1.30))
        m.add(cube((sx*.255, 0, 1.13), (.11, .12, .36)), top)
        m.add(cube((sx*.255, 0, .88), (.095, .105, .2)), skin if not hero else 0x7a5a3c)
        m.add(cube((sx*.255, -.005, .75), (.1, .11, .09)), skin, shade=.03)
    # legs
    for sx, pn in ((-1, 'legL'), (1, 'legR')):
        m.part(pn, (sx*.1, 0, .78))
        m.add(cube((sx*.1, 0, .52), (.15, .16, .52)), legs)
        m.add(cube((sx*.1, -.02, .15), (.16, .22, .3)), boots)
    if extra: extra(m)
    return m

def hero_gear(m):
    # sword in the right hand (shown when the sword is out) and bow in the left
    m.part('sword', (.255, 0, 1.30), par='armR')
    m.add(cube((.255, -.36, .76), (.035, .62, .07)), 0xd8dde4, shade=.03)
    m.add(cube((.255, -.69, .76), (.03, .08, .05), rot=(0, 0, 45)), 0xd8dde4, shade=.03)
    m.add(cube((.255, -.05, .76), (.05, .05, .2)), 0xb88a3a); m.add(cube((.255, .03, .76), (.045, .13, .05)), 0x4a3020)
    m.part('bow', (-.255, 0, 1.30), par='armL')
    for i in range(6):
        a0 = -60 + i*20; a1 = a0 + 20; z0 = math.sin(math.radians(a0))*.55; z1 = math.sin(math.radians(a1))*.55
        y0 = -math.cos(math.radians(a0))*.22; y1 = -math.cos(math.radians(a1))*.22
        m.add(cube((-.255, -.02 + (y0 + y1)/2, .76 + (z0 + z1)/2), (.035, .04, abs(z1 - z0) + .06), rot=(math.degrees(math.atan2(y1 - y0, z1 - z0))*-1, 0, 0)), 0x7a5230)
    m.add(cube((-.255, -.13, .76), (.012, .012, .95)), 0xeeeeee, shade=0)
    # shield-less: a quiver on the back
    m.part('quiver', (0, 0, 0), par='body')
    m.add(cone((.12, .19, .95), .06, .07, .42, 6, rot=(0, 18, 0)), 0x6a4a2c); m.add(cube((.25, .19, 1.39), (.02, .02, .12), rot=(0, 18, 0)), 0xe8e2c8)

person('bethany', skin=0xe2a882, hair=0x5a3418, top=0x1f7a72, legs=0x5c4230, boots=0x6a4428, cloak=0x7a2f4f, belt=0x6a4426, hat='circlet', extra=hero_gear, hero=True)
person('elder', hair=0xd9d9d9, top=0x6a4a9a, robe=0x5a3f86, hairstyle='bun', skin=0xdcae8c)
person('smith', hair=0x3a2a20, top=0x8a8f96, legs=0x4a3a2e, hairstyle='beard', skin=0xc98f6a, robe=None, extra=lambda m: m.add(cube((0, -.13, .9), (.34, .03, .62)), 0x5a3a24, 'body'))
person('healer', hair=0xc9783a, top=0xe9e4d2, robe=0x5fa86a, hairstyle='long', skin=0xf0c4a2)
person('farmer', hair=0xa8742e, top=0xb8843c, legs=0x4a5a7a, hat='straw', hairstyle='short', skin=0xd9a07a)
person('hunter', hair=0x2e2620, top=0x4d6b3a, legs=0x4a3a2a, hat='hood', cloak=0x3a5230, hairstyle='short', skin=0xb98560)
person('witch', hair=0x5a5a6a, top=0x3a4a5a, robe=0x2f3f4f, hat='hood', cloak=0x4a6a66, hairstyle='long', skin=0xcfb8a2,
       extra=lambda m: (m.part('staff', (.255, 0, 1.30), par='armR'), m.add(cube((.255, -.1, .95), (.04, .04, 1.7)), 0x6a4a2c), m.add(ico((.255, -.1, 1.86), .09, sub=1), 0x7df0d0, shade=0)))
person('merchant', hair=0x2a2a2a, top=0xb8433a, legs=0x3a3a4a, hat='cap', hairstyle='short', skin=0xe0b088, belt=0xe2c14a)
person('keeper', hair=0xeeeeee, top=0x8a6a4a, robe=0x9a7a52, hairstyle='beard', skin=0xd0a080)

# ---------- creatures ----------
m = Model('mossling')
m.add(ico((0, 0, .42), .36, (1, 1, .9), 2, jit=.08), 0x5f9a3a)
m.add(ico((0, .04, .62), .26, (1.05, 1, .6), 1, jit=.1), 0x7ab648)
m.add(cube((-.13, -.3, .47), (.09, .05, .1)), 0xffe36a, shade=0); m.add(cube((.13, -.3, .47), (.09, .05, .1)), 0xffe36a, shade=0)
m.add(cube((0, -.33, .3), (.2, .04, .05)), 0x2a3a1a, shade=0)
m.add(cone((-.25, 0, .7), .09, 0, .3, 4, rot=(0, -35, 0)), 0x8fd05a); m.add(cone((.25, 0, .7), .09, 0, .3, 4, rot=(0, 35, 0)), 0x8fd05a)
m.add(cone((0, .1, .74), .05, 0, .2, 4), 0xe86a8a); m.add(ico((0, -.02, .78), .07, (1.3, 1.3, .5), 1), 0xf08aa0, shade=.03)
m.add(cone((.3, -.1, .3), .02, .02, .1, 5), 0xe8d8b0); m.add(cone((.3, -.1, .38), .09, .01, .07, 6), 0xe08a2a, shade=.03); m.add(ico((-.3, .1, .45), .1, (1, 1.6, .5), 1), 0x9a3a5a)
for sx, pn in ((-1, 'legL'), (1, 'legR')):
    m.part(pn, (sx*.16, 0, .16)); m.add(cube((sx*.16, -.02, .07), (.14, .2, .14)), 0x4a6a2a)

m = Model('thornback')
m.add(ico((0, .1, .62), .46, (.85, 1.45, .8), 2, jit=.05), 0x8a4f2a)
m.add(ico((0, -.62, .58), .3, (.95, 1.1, .9), 1), 0x96592f)
m.add(cube((0, -.93, .5), (.2, .16, .16)), 0xc9706a)
m.add(ico((.3, .2, .8), .12, (.5, 1.6, 1), 1), 0xa8324a); m.add(ico((-.32, -.1, .78), .1, (.5, 1.6, 1), 1), 0xd0562a); m.add(ico((0, .35, .98), .2, (1.2, 1.4, .4), 1, jit=.2), 0x6a9a2a, tex='tex-moss-fur')
m.add(cone((-.13, -.9, .46), .04, 0, .22, 4, rot=(40, -20, 0)), 0xf0ead8, shade=0); m.add(cone((.13, -.9, .46), .04, 0, .22, 4, rot=(40, 20, 0)), 0xf0ead8, shade=0)
m.add(cube((-.14, -.84, .68), (.06, .03, .05)), 0xff5a3a, shade=0); m.add(cube((.14, -.84, .68), (.06, .03, .05)), 0xff5a3a, shade=0)
for i in range(7):
    y = -.55 + i*.21; m.add(cone((rng.uniform(-.08, .08), y, .93 - abs(i - 3)*.035), .075, 0, .34 + rng.uniform(0, .12), 4, rot=(rng.uniform(-15, 15) + 12, rng.uniform(-18, 18), 0)), 0x7a9a2a)
for i, (sx, y) in enumerate(((-1, -.45), (1, -.45), (-1, .5), (1, .5))):
    m.part('leg' + str(i + 1), (sx*.25, y, .42)); m.add(cube((sx*.25, y, .2), (.15, .17, .42)), 0x6a3c22); m.add(cube((sx*.25, y - .01, .04), (.16, .19, .08)), 0x2a2018)

m = Model('fenhopper')
m.add(ico((0, 0, .42), .42, (1.15, 1.2, .62), 2, jit=.05), 0x2f8a86)
m.add(ico((0, .1, .58), .34, (1.15, 1.1, .5), 1), 0x2a6f6a); m.add(ico((0, .12, .7), .2, (1.3, 1.2, .35), 1, jit=.2), 0x6a9a2a, tex='tex-moss-fur'); m.add(ico((.38, .1, .5), .12, (.5, 2.2, .8), 1), 0x7a3a5a); m.add(ico((-.38, .1, .5), .12, (.5, 2.2, .8), 1), 0x7a3a5a)
m.add(cone((.1, .2, .76), .015, .015, .08, 5), 0xe8d8b0); m.add(cone((.1, .2, .82), .07, .01, .06, 6), 0xe8862a, shade=.03)
m.add(cube((0, -.42, .36), (.5, .12, .06)), 0xe8d8a8, shade=0)
for sx in (-1, 1):
    m.add(cone((sx*.2, -.3, .55), .05, .05, .22, 5), 0x2f8a86); m.add(ico((sx*.2, -.3, .82), .09, sub=1), 0xf0a428, shade=0)
    m.add(cube((sx*.2, -.37, .82), (.05, .03, .08)), 0x1a1a1a, shade=0)
for sx, pn in ((-1, 'legL'), (1, 'legR')):
    m.part(pn, (sx*.42, .2, .34))
    m.add(cube((sx*.5, .1, .34), (.14, .5, .16), rot=(25, 0, 0)), 0x236a68); m.add(cube((sx*.52, -.05, .08), (.2, .5, .08)), 0xe8862a)

for nm, big in (('wisp', False), ('wispmother', True)):
    m = Model(nm); m.parts['body']['v'] = []
    m.part('glowcore', (0, 0, .9))
    m.add(ico((0, 0, .9), .26, (1, 1, 1.3), 2, jit=.06), 0x7fd0e0 if not big else 0xb078d8, shade=.02)
    m.add(ico((0, -.08, .88), .19, (1, 1, 1.2), 2), 0xfff2c8 if not big else 0xffc890, shade=0)
    m.add(cone((0, 0, 1.12), .16, 0, .42, 5), 0x8a3a6a if not big else 0x9a5ac8, shade=0); m.add(cone((.03, 0, 1.38), .07, 0, .22, 4, rot=(0, 30, 0)), 0xe0642a if not big else 0xc98aff, shade=0)
    m.add(cube((-.09, -.23, .95), (.06, .03, .1)), 0x16324a, shade=0); m.add(cube((.09, -.23, .95), (.06, .03, .1)), 0x16324a, shade=0)
    m.part('glowring', (0, 0, .9))
    for i in range(6 if not big else 9):
        a = i*math.pi*2/(6 if not big else 9)
        m.add(ico((math.cos(a)*.5, math.sin(a)*.5, .9 + (i % 2)*.14 - .07), .07, (1, 1, 1.6), 1), 0xe0703a, shade=0)
    if big:
        m.part('crown', (0, 0, .9))
        for i in range(5):
            a = i*math.pi*2/5; m.add(cone((math.cos(a)*.2, math.sin(a)*.2, 1.25), .06, 0, .3, 4), 0xe2c14a)
        m.add(cone((0, 0, .34), .5, .2, .4, 7), 0x7a8a3a, tex='tex-leaves', shade=.12); m.add(ico((0, -.25, .72), .05, sub=1), 0xc8324a, shade=0)
    m.part('tail', (0, 0, .9))
    for i in range(3): m.add(ico((0, .05*i, .58 - i*.17), .13 - i*.035, sub=1), 0x5aa0c0 if not big else 0xc070c8)

def golem(name, stone, moss, glow, crown=False):
    m = Model(name); _add = m.add
    m.add = lambda bm, color, part=None, shade=.07, tex=None, uv=None: _add(bm, color, part, shade, tex if tex is not None else {stone: 'tex-ember' if crown else 'tex-golem', moss: 'tex-moss-fur'}.get(color), uv)
    m.add(cube((0, 0, 1.5), (1.1, .7, .95), taper=.85), stone); m.add(cube((0, 0, .98), (.8, .58, .3)), stone)
    m.add(cube((0, -.36, 1.5), (.34, .05, .34), rot=(0, 45, 0)), glow, shade=0)
    if not crown: m.add(cube((0, -.31, .72), (.34, .04, .52)), 0xb8405a, tex='tex-cloth'); m.add(cube((0, 0, .96), (.84, .62, .08)), 0x8a5a30)
    m.add(ico((.38, .1, 1.98), .2, (1, 1, .6), 1, jit=.2), moss); m.add(ico((-.3, .2, 1.96), .16, (1, 1, .6), 1, jit=.2), moss)
    m.part('head', (0, 0, 1.98))
    m.add(cube((0, -.02, 2.2), (.52, .5, .44), taper=.85), stone)
    m.add(cube((0, -.27, 2.22), (.34, .04, .09)), glow, shade=0)
    if crown:
        for i in range(7):
            a = i*math.pi*2/7; m.add(cone((math.cos(a)*.22, math.sin(a)*.2 - .02, 2.4), .07, 0, .34 + (i % 2)*.14, 4), 0xff7a2a, shade=.03)
    for sx, pn in ((-1, 'armL'), (1, 'armR')):
        m.part(pn, (sx*.72, 0, 1.82))
        m.add(cube((sx*.74, 0, 1.75), (.42, .5, .42)), moss if sx < 0 else stone)
        m.add(cube((sx*.76, 0, 1.3), (.3, .34, .7)), stone); m.add(cube((sx*.76, -.02, .82), (.42, .46, .42)), stone)
    for sx, pn in ((-1, 'legL'), (1, 'legR')):
        m.part(pn, (sx*.27, 0, .86)); m.add(cube((sx*.27, 0, .5), (.34, .4, .72)), stone); m.add(cube((sx*.27, -.05, .12), (.42, .56, .24)), stone)
    if crown:
        m.part('cape', (0, .36, 1.95), par='body'); m.add(cube((0, .4, 1.2), (.95, .06, 1.6), taper=.7), 0x6a1f2a)
golem('sentinel', 0xb0a48a, 0x6a9a2a, 0x3ae0c0)
golem('warden', 0x6a5a5a, 0x5a8a2a, 0xffa23a, crown=True)

m = Model('goat')
m.add(cube((0, .05, .52), (.3, .7, .32)), 0xf2ede0); m.add(cube((0, .43, .62), (.08, .1, .1), rot=(-30, 0, 0)), 0xf2ede0)
m.part('head', (0, -.3, .66))
m.add(cube((0, -.42, .78), (.2, .3, .22)), 0xf2ede0); m.add(cube((0, -.6, .72), (.14, .14, .13)), 0xd8c8b8)
m.add(cone((-.07, -.36, .88), .03, 0, .2, 4, rot=(-35, 0, 0)), 0x8a7a5a); m.add(cone((.07, -.36, .88), .03, 0, .2, 4, rot=(-35, 0, 0)), 0x8a7a5a)
m.add(cube((-.1, -.5, .82), (.03, .04, .04)), 0x222222, shade=0); m.add(cube((.1, -.5, .82), (.03, .04, .04)), 0x222222, shade=0)
m.add(cube((0, -.6, .6), (.05, .05, .14)), 0xf2ede0)
for i, (sx, y) in enumerate(((-1, -.2), (1, -.2), (-1, .3), (1, .3))):
    m.part('leg' + str(i + 1), (sx*.1, y, .38)); m.add(cube((sx*.1, y, .19), (.08, .09, .38)), 0xd8c8b8)

# ---------- plants and rocks ----------
m = Model('pine')
m.add(cone((0, 0, 0), .22, .12, 1.6, 6), 0x5a3f28)
for i, (z, r, h) in enumerate(((1.1, 1.5, 1.8), (2.2, 1.15, 1.6), (3.2, .8, 1.5), (4.1, .45, 1.2))):
    m.add(cone((0, 0, z), r, 0, h, 7, rot=(rng.uniform(-4, 4), rng.uniform(-4, 4), i*25)), (0x2f6a3a, 0x37783f, 0x2f6a3a, 0x3f8646)[i], shade=.1)
m = Model('oak')
m.add(cone((0, 0, 0), .32, .2, 2.0, 6), 0x6a4a2e); m.add(cone((.1, 0, 1.6), .12, .07, .9, 5, rot=(0, 40, 0)), 0x6a4a2e); m.add(cone((-.1, 0, 1.5), .12, .07, .9, 5, rot=(0, -45, 20)), 0x6a4a2e)
m.add(ico((0, 0, 3.2), 1.5, (1, 1, .8), 2, jit=.14), 0x4f9a3a, shade=.12); m.add(ico((1.0, .2, 2.6), .9, (1, 1, .8), 1, jit=.14), 0x5fae44, shade=.12); m.add(ico((-.9, -.3, 2.7), .95, (1, 1, .8), 1, jit=.14), 0x448a34, shade=.12)
m = Model('deadtree')
m.add(cone((0, 0, 0), .26, .1, 2.8, 5, rot=(4, 6, 0)), 0x4a4238)
m.add(cone((.12, 0, 1.5), .08, .02, 1.3, 4, rot=(0, 55, 0)), 0x4a4238); m.add(cone((-.1, 0, 1.9), .07, .02, 1.1, 4, rot=(20, -60, 0)), 0x4a4238); m.add(cone((0, .1, 2.2), .06, .02, .9, 4, rot=(-50, 10, 0)), 0x4a4238)
m.add(ico((.8, 0, 2.2), .4, (1, 1, .5), 1, jit=.2), 0x6a8a5a); m.add(ico((-.6, .2, 2.5), .32, (1, 1, .5), 1, jit=.2), 0x5a7a4f)
m = Model('rock')
m.add(ico((0, 0, .35), .8, (1.1, .9, .65), 1, jit=.22), 0x8a8880, shade=.1); m.add(ico((.6, .3, .2), .4, (1, 1, .7), 1, jit=.25), 0x7a7870, shade=.1)
m = Model('bush')
m.add(ico((0, 0, .35), .55, (1.1, 1, .7), 1, jit=.2), 0x4a8a3a, shade=.12); m.add(ico((.4, .2, .3), .35, (1, 1, .8), 1, jit=.2), 0x5a9a44, shade=.12)
for i in range(4): m.add(ico((rng.uniform(-.4, .5), rng.uniform(-.3, .3), .6 + rng.uniform(0, .15)), .06, sub=1), 0xe8526a, shade=0)
m = Model('reeds')
for i in range(7):
    x, y = rng.uniform(-.4, .4), rng.uniform(-.4, .4); h = rng.uniform(.8, 1.5)
    m.add(cone((x, y, 0), .03, .01, h, 3, rot=(rng.uniform(-8, 8), rng.uniform(-8, 8), 0)), 0x7a9a4a)
    if i % 2 == 0: m.add(cone((x, y, h - .2), .05, .05, .22, 5), 0x5a3a24)
m = Model('glowcap'); m.parts['body']['v'] = []
m.part('glowcap')
m.add(cone((0, 0, 0), .06, .05, .3, 6), 0xe8f0e0); m.add(cone((0, 0, .26), .24, .03, .16, 8), 0x58f0c8, shade=.03)
m.add(cone((.16, .1, 0), .04, .03, .18, 5), 0xe8f0e0); m.add(cone((.16, .1, .15), .13, .02, .1, 7), 0x7af8d8, shade=.03)

# ---------- buildings and things ----------
def house(name, wall, roof, w=4.4, d=3.6, h=2.4, chimney=True):
    m = Model(name)
    m.add(cube((0, 0, h/2), (w, d, h)), wall, shade=.04)
    m.add(cube((0, 0, .15), (w + .2, d + .2, .3)), 0x7a7468)
    # thatched roof: two slabs and gable fill
    a = 38; rl = (d/2 + .5)/math.cos(math.radians(a))
    for sy in (-1, 1):
        m.add(cube((0, sy*(d/4 + .1), h + math.tan(math.radians(a))*(d/4) + .05), (w + .6, rl, .16), rot=(sy*a, 0, 0)), roof, shade=.08)
    for sx in (-1, 1):
        bm = bmesh.new(); vs = [bm.verts.new((sx*w/2, -d/2, h)), bm.verts.new((sx*w/2, d/2, h)), bm.verts.new((sx*w/2, 0, h + math.tan(math.radians(a))*d/2))]
        bm.faces.new(vs if sx > 0 else vs[::-1]); m.add(bm, wall, shade=.04)
    m.add(cube((.6, -d/2 - .03, 1.0), (.9, .08, 1.8)), 0x5a3a22); m.add(cube((.93, -d/2 - .08, 1.0), (.07, .05, .07)), 0xe2c14a, shade=0)
    m.add(cube((-1.1, -d/2 - .03, 1.45), (.8, .06, .7)), 0xffe9a0, shade=0); m.add(cube((-1.1, -d/2 - .05, 1.45), (.06, .06, .7)), 0x5a3a22); m.add(cube((-1.1, -d/2 - .05, 1.45), (.8, .06, .06)), 0x5a3a22)
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cube((sx*(w/2 - .02), sy*(d/2 - .02), h/2), (.2, .2, h)), 0x5a3a22)
    if chimney: m.add(cube((-w/2 + .7, .5, h + 1.0), (.55, .55, 1.6)), 0x8a8478)
    return m
house('house', 0xe8dcc0, 0xb8923a)
house('house2', 0xd9c8a8, 0x8a6a3a, w=5.2, d=4.0, h=2.6)
house('hut', 0x6a5a48, 0x4a6a4a, w=3.2, d=3.0, h=2.0, chimney=False)

m = Model('tent')
for sy in (-1, 1): m.add(cube((0, sy*.6, .85), (2.6, 1.9, .06), rot=(sy*55, 0, 0)), 0xa8824a, shade=.08)
m.add(cube((-1.3, 0, .8), (.07, .07, 1.7)), 0x5a3a22); m.add(cube((1.3, 0, .8), (.07, .07, 1.7)), 0x5a3a22)
m = Model('stall')
m.add(cube((0, 0, .5), (2.6, 1.0, 1.0)), 0x8a6a42)
for sx in (-1, 1): m.add(cube((sx*1.25, 0, 1.3), (.1, .1, 2.6)), 0x5a3a22)
m.add(cube((0, -.15, 2.6), (3.0, 1.6, .1), rot=(12, 0, 0)), 0xc94a3a); m.add(cube((0, .1, 2.66), (1.0, 1.6, .1), rot=(12, 0, 0)), 0xf0e8d8)
for i in range(4): m.add(ico((-.9 + i*.6, -.1, 1.1), .14, sub=1), (0xe86a3a, 0x5ab04a, 0xe2c14a, 0x9a5ac8)[i])
m = Model('well')
m.add(cone((0, 0, 0), 1.0, 1.0, .8, 10), 0x8a8478); m.add(cone((0, 0, .78), .8, .8, .04, 10), 0x2a5a8a, shade=0)
for sx in (-1, 1): m.add(cube((sx*.85, 0, 1.4), (.12, .12, 1.6)), 0x5a3a22)
m.add(cube((0, 0, 2.3), (2.2, 1.3, .1), rot=(0, 0, 0)), 0x8a6a3a); m.add(cube((0, 0, 2.0), (1.8, .08, .08)), 0x5a3a22)
m = Model('forge')
m.add(cube((0, 0, .5), (1.6, 1.2, 1.0)), 0x6a665e); m.add(cube((0, 0, 1.02), (1.1, .8, .08)), 0xff7a2a, shade=0); m.add(cube((0, .4, 1.9), (.6, .5, 1.8)), 0x6a665e)
m.add(cube((1.7, -.2, .3), (.5, .4, .6)), 0x5a3a22); m.add(cube((1.7, -.2, .7), (.8, .35, .2)), 0x3a3a40)
m = Model('fence')
m.add(cube((0, 0, .7), (2.6, .07, .09)), 0x7a5a36); m.add(cube((0, 0, .38), (2.6, .07, .09)), 0x7a5a36)
for x in (-1.2, 0, 1.2): m.add(cube((x, 0, .45), (.12, .12, .9)), 0x6a4a2c)
m = Model('signpost')
m.add(cube((0, 0, .9), (.12, .12, 1.8)), 0x6a4a2c); m.add(cube((.25, -.02, 1.55), (.9, .06, .28)), 0xb8925a); m.add(cube((-.2, -.02, 1.2), (.8, .06, .24)), 0xb8925a)
m = Model('campfire')
for i in range(6):
    a = i*math.pi/3; m.add(ico((math.cos(a)*.45, math.sin(a)*.45, .1), .15, sub=1, jit=.2), 0x7a7870)
m.add(cube((0, 0, .12), (.7, .12, .12), rot=(0, 0, 30)), 0x4a3020); m.add(cube((0, 0, .12), (.7, .12, .12), rot=(0, 0, -40)), 0x4a3020)
m.part('glowfire'); m.add(cone((0, 0, .15), .22, 0, .7, 5), 0xff8a2a, shade=.05); m.add(cone((.08, .05, .15), .12, 0, .45, 5), 0xffd84a, shade=0)
m = Model('chest')
m.add(cube((0, 0, .28), (.9, .6, .56)), 0x7a5230); m.add(cube((0, 0, .28), (.94, .1, .58)), 0xe2c14a); m.add(cube((0, -.31, .4), (.14, .04, .16)), 0xe2c14a, shade=0)
m.part('lid', (0, .3, .56)); m.add(cube((0, 0, .66), (.92, .62, .2), taper=.85), 0x8a6238); m.add(cube((0, 0, .66), (.96, .12, .21), taper=.85), 0xe2c14a)
m = Model('pillar')
m.add(cube((0, 0, .2), (1.1, 1.1, .4)), 0xa8a294); m.add(cone((0, 0, .4), .42, .36, 4.2, 8), 0xb8b2a4, shade=.05); m.add(cube((0, 0, 4.75), (1.0, 1.0, .3)), 0xa8a294)
m.add(ico((.3, -.25, .5), .3, (1, 1, .5), 1, jit=.2), 0x5f8a4a)
m = Model('pillarbroken')
m.add(cube((0, 0, .2), (1.1, 1.1, .4)), 0xa8a294); m.add(cone((0, 0, .4), .42, .4, 1.5, 8, rot=(0, 0, 0)), 0xb8b2a4, shade=.05)
m.add(cone((1.3, .4, .38), .4, .37, 1.6, 8, rot=(90, 0, 35)), 0xb8b2a4, shade=.05); m.add(ico((0, 0, 1.9), .34, (1, 1, .4), 1, jit=.3), 0x9a9486)
m = Model('arch')
for sx in (-1, 1): m.add(cube((sx*2.0, 0, 2.0), (1.0, 1.0, 4.0)), 0xa8a294, shade=.05)
m.add(cube((0, 0, 4.4), (5.4, 1.1, .9)), 0xb8b2a4, shade=.05); m.add(cube((0, 0, 5.0), (3.0, .9, .4)), 0xa8a294)
m.add(cube((0, -.56, 4.4), (.6, .04, .6), rot=(0, 45, 0)), 0x6af0ff, shade=0)
m = Model('ruinwall')
m.add(cube((0, 0, 1.2), (4.0, .8, 2.4)), 0xa8a294, shade=.06); m.add(cube((-1.2, 0, 2.7), (1.4, .8, .7)), 0xb0aa9c, shade=.06); m.add(cube((1.5, 0, 2.55), (.8, .8, .4)), 0xb0aa9c, shade=.06)
m.add(ico((.4, -.42, .9), .5, (1.4, .3, 1), 1, jit=.2), 0x5f8a4a)
m = Model('gate')
m.part('bars')
for i in range(7): m.add(cube((-1.2 + i*.4, 0, 1.7), (.1, .1, 3.4)), 0x3a3a44)
m.add(cube((0, 0, 3.0), (2.9, .12, .12)), 0x3a3a44); m.add(cube((0, 0, .8), (2.9, .12, .12)), 0x3a3a44); m.add(cube((0, -.08, 1.8), (.4, .08, .5)), 0xe2c14a, shade=0)
m = Model('lantern')
m.add(cone((0, 0, 0), 2.2, 1.8, .6, 8), 0xa8a294); m.add(cone((0, 0, .6), 1.0, .8, 4.0, 8), 0xb8b2a4, shade=.05); m.add(cone((0, 0, 4.6), 1.5, 1.5, .3, 8), 0xa8a294)
for i in range(4):
    a = i*math.pi/2 + math.pi/4; m.add(cube((math.cos(a)*1.1, math.sin(a)*1.1, 5.9), (.16, .16, 2.2)), 0x4a4046)
m.add(cone((0, 0, 7.0), 1.7, 0, 1.3, 8), 0x6a3a2a)
m.part('glowflame', (0, 0, 4.9)); m.add(ico((0, 0, 5.8), .75, (1, 1, 1.3), 2, jit=.1), 0xffc24a, shade=.03); m.add(cone((0, 0, 6.2), .4, 0, .9, 6), 0xfff0b0, shade=0)
m = Model('barrowdoor')
m.add(ico((0, 1.6, .6), 3.6, (1.2, 1, .8), 2, jit=.08), 0x5a7a44, shade=.08)
for sx in (-1, 1): m.add(cube((sx*1.2, -1.75, 1.3), (.7, .9, 2.6)), 0x8a8880)
m.add(cube((0, -1.75, 2.9), (3.4, 1.0, .7)), 0x9a988e); m.add(cube((0, -1.5, 1.3), (1.7, .3, 2.6)), 0x14121a, shade=0)
m.add(cube((0, -2.27, 2.9), (.5, .04, .5), rot=(0, 45, 0)), 0xc98aff, shade=0)
m = Model('runestone')
m.add(cube((0, 0, .9), (.8, .35, 1.8), taper=.7), 0x7a7a86, shade=.06)
m.part('glowrune'); m.add(cube((0, -.19, 1.1), (.3, .03, .5), rot=(0, 45, 0)), 0x7df0d0, shade=0); m.add(cube((0, -.19, .5), (.3, .03, .08)), 0x7df0d0, shade=0)
m = Model('shrine')
m.add(cone((0, 0, 0), 1.6, 1.4, .4, 8), 0xa8a294)
for i in range(4):
    a = i*math.pi/2; m.add(cube((math.cos(a)*1.0, math.sin(a)*1.0, 1.5), (.24, .24, 2.2)), 0xb8b2a4)
m.add(cone((0, 0, 2.6), 1.6, 0, 1.0, 8), 0x4a6a8a); m.add(cube((0, 0, .8), (.6, .6, .8)), 0x9a9486)
m.part('glowgem'); m.add(ico((0, 0, 1.5), .22, (1, 1, 1.4), 1), 0x7df0d0, shade=.02)
m = Model('torch')
m.add(cube((0, 0, .9), (.1, .1, 1.8)), 0x5a3a22); m.add(cone((0, 0, 1.7), .1, .16, .2, 6), 0x3a3a40)
m.part('glowfire'); m.add(cone((0, 0, 1.88), .14, 0, .45, 5), 0xff9a3a, shade=.04)
m = Model('coffin')
m.add(cube((0, 0, .35), (1.0, 2.2, .7)), 0x6a6a72, shade=.05); m.add(cube((0, 0, .75), (1.1, 2.3, .12)), 0x7a7a84, shade=.05); m.add(cube((0, -.4, .82), (.3, .9, .04)), 0x9a8ac8)
m = Model('bonepile')
for i in range(6): m.add(cube((rng.uniform(-.4, .4), rng.uniform(-.4, .4), .06), (.5, .07, .07), rot=(0, 0, rng.uniform(0, 180))), 0xe8e2c8)
m.add(ico((.1, 0, .16), .15, (1, 1.1, 1), 1), 0xe8e2c8)
m = Model('arrow')
m.add(cube((0, 0, 0), (.03, .7, .03)), 0xb8925a, shade=0); m.add(cone((0, -.35, 0), .05, 0, .12, 4, rot=(90, 0, 0)), 0xd8dde4, shade=0); m.add(cube((0, .32, 0), (.1, .12, .01)), 0xe8e2c8, shade=0)
m = Model('boat')
m.add(cube((0, 0, .25), (1.3, 3.2, .5), taper=1.25), 0x7a5230); m.add(cube((0, 0, .38), (1.1, 2.8, .3)), 0x4a3020); m.add(cube((0, 0, .4), (1.3, .2, .08)), 0x8a6238)

out = {k: v.data() for k, v in MODELS.items()}
tris = sum(len(p['v'])//9 for v in out.values() for p in v)
with open(OUT, 'w') as f:
    f.write('// Made by blender/build_models.py (Blender ' + bpy.app.version_string + '). Do not edit by hand.\nwindow.BETHANY_MODELS = ' + json.dumps(out, separators=(',', ':')) + ';\nwindow.BETHANY_MODEL_TEX = ' + json.dumps(TEXNAMES) + ';\n')
print('MODELS', len(out), 'TRIS', tris)

if BLEND:
    # also keep the models as real Blender objects so they can be opened and edited
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    mat = bpy.data.materials.new('vertex colour'); mat.use_nodes = True
    n = mat.node_tree.nodes; a = n.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    mat.node_tree.links.new(a.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    col = 0
    for name, md in MODELS.items():
        for pn in md.order:
            P = md.parts[pn]
            if not P['v']: continue
            me = bpy.data.meshes.new(name + '.' + pn)
            me.from_pydata([tuple(c) for c in P['v']], [], [(i, i + 1, i + 2) for i in range(0, len(P['v']), 3)])
            ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
            for i, c in enumerate(P['c']):
                for k in range(3): ca.data[i*3 + k].color = (c[0]/255, c[1]/255, c[2]/255, 1)
            me.materials.append(mat)
            ob = bpy.data.objects.new(name + '.' + pn, me); ob.location = ((col % 8)*7, -(col//8)*7, 0); bpy.context.scene.collection.objects.link(ob)
        col += 1
    bpy.ops.wm.save_as_mainfile(filepath=BLEND, compress=True)
