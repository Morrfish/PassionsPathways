"""Build the smooth clothes that go over the people of Erica: Hometown Hero: aprons, the scarf, skirts, plaid, belts and
bows, badges, the four capes, sandals, cuffs, boots and the small trims (zip, ribs, strings, pocket, necklace ...).

Run:  blender -b -P tools/blender/build_wear.py -- <game folder>
Writes <game folder>/models/wear.js, which index.html loads before js/gfx.js.

Everything is shaped to lie on the smooth body from build_people.py (the same torso, arm and leg outlines are repeated
here), in the same spaces G.person uses: torso things in body space (hips 0.86, shoulders 1.355), leg things around the
knee, arm things around the shoulder or elbow, capes around their own hinge (0, 1.4, -0.14 in body space).
Colours are roles the game fills in (apron, pocket, scarf0, scarf1, skirt, dots, cape ...); '#rrggbb' is fixed.
If this file is missing the game builds each of these in code the old way (also with ?blocky=1).
"""
import bpy, bmesh, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js
from mathutils import Matrix, Vector

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'
GOLD = '#f2c400'

# the torso outline from build_people.py: (y, half width, half depth, roundness)
TORSO = [(.795, .12, .075, 3), (.81, .178, .105, 3.2), (.86, .198, .118, 3.4), (.93, .2, .12, 3.4), (.95, .203, .122, 3.4), (1.02, .2, .121, 3.4), (1.14, .206, .125, 3.4), (1.27, .21, .125, 3.4),
         (1.345, .208, .121, 3.2), (1.39, .185, .108, 2.8), (1.418, .125, .09, 2.4), (1.43, .07, .065, 2)]


def prof(y):
    """Half width, half depth and roundness of the torso at height y (below the hips: the hip line carried down)."""
    if y <= TORSO[1][0]: return TORSO[1][1:]
    for i in range(1, len(TORSO)):
        if y <= TORSO[i][0]:
            a, b = TORSO[i - 1], TORSO[i]; t = (y - a[0])/(b[0] - a[0]); return tuple(a[k] + (b[k] - a[k])*t for k in (1, 2, 3))
    return TORSO[-1][1:]


def surf(x, y, back=False):
    """How far forward (or back) the torso reaches at (x, y)."""
    rx, rz, p = prof(y); t = min(.999, abs(x)/rx); z = rz*(1 - t**p)**(1.0/p)
    return -z if back else z


def sheet(p, role, rows, off=.006, back=False, cols=4, zfn=None, smooth=True):
    """Cloth lying on the torso: rows of (y, left x, right x) from the bottom up, lifted `off` from the body."""
    grid = []
    for (y, x0, x1) in rows:
        row = []
        for c in range(cols + 1):
            x = x0 + (x1 - x0)*c/cols; z = zfn(x, y) if zfn else surf(x, y, back) + (-off if back else off)
            row.append(p.bm.verts.new((x, y, z)))
        grid.append(row)
    fs = []
    for r in range(len(grid) - 1):
        for c in range(cols):
            f = p.bm.faces.new((grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c])); f.normal_update()
            if (f.normal.z < 0) != back: f.normal_flip()
            fs.append(f)
    p._paint(fs, role, smooth); return p


def band(p, role, y0, y1, grow, n=12, sx=1.0):
    """A band right round the torso (a hem, a belt, a stripe): a little proud in the middle so it reads as rolled cloth."""
    ym = (y0 + y1)/2; a, b, c = prof(y0), prof(ym), prof(y1)
    p.loft([(y0, (a[0] + grow*.3)*sx, a[1] + grow*.3, a[2]), (ym, (b[0] + grow)*sx, b[1] + grow, b[2]), (y1, (c[0] + grow*.3)*sx, c[1] + grow*.3, c[2])], role, n=n, caps=False)
    return p


def ring_band(p, role, secs, n=8):
    p.loft(secs, role, n=n, caps=False); return p


def cloth(p, role, rows, thick=.012):
    """Two-sided cloth through rows of points (each row the same count): a cape, a ribbon."""
    for sgn in (1, -1):
        grid = [[p.bm.verts.new(Vector(v)) for v in row] for row in rows]
        fs = []
        for r in range(len(grid) - 1):
            for c in range(len(grid[r]) - 1):
                q = (grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]); fs.append(p.bm.faces.new(q if sgn > 0 else tuple(reversed(q))))
        p._paint(fs, role)
    return p


def pillow(p, role, pts, depth, puff, x=0, y=0, z=0):
    """A flat badge with a puffed front, from an outline (x, y) facing +z."""
    n = len(pts); A = [p.bm.verts.new((x + px, y + py, z)) for (px, py) in pts]; Bq = [p.bm.verts.new((x + px*.92, y + py*.92, z + depth)) for (px, py) in pts]
    c = p.bm.verts.new((x, y, z + depth + puff)); fs = []
    for i in range(n):
        j = (i + 1) % n; fs.append(p.bm.faces.new((A[i], A[j], Bq[j], Bq[i]))); fs.append(p.bm.faces.new((c, Bq[i], Bq[j])))
    bmesh.ops.recalc_face_normals(p.bm, faces=fs)
    cen = Vector((x, y, z + depth/2))
    for f in fs:
        if f.normal.dot(f.calc_center_median() - cen) < 0: f.normal_flip()
    p._paint(fs, role, smooth=False); return p


def bow(p, role, x, y, z, s=1.0, back=False):
    """A tied bow facing +z (or -z): two loops, a knot and two tails."""
    d = -1 if back else 1
    for sd in (-1, 1): p.sph(.034*s, x + sd*.045*s, y, z, role, sx=1.25, sy=.8, sz=.45, seg=6, rings=4)
    p.sph(.02*s, x, y, z + d*.008, role, seg=5, rings=3)
    for sd in (-1, 1): p.tube([(x + sd*.008*s, y - .01*s, z + d*.004), (x + sd*.035*s, y - .12*s, z + d*.002)], [.012*s, .016*s], role, sides=4)
    return p


# ---------------------------------------------------------------- torso things
def apron(name, length, stuff):
    p = Part(name); A, PK = 'apron', 'pocket'; bot = .93 - length; py = .93 - length*.42
    def zs(x, y): return max(surf(x, y), surf(x, .86)*(1 + (.95 - y)*.12)) + (.016 if y > .95 else .022)       # the skirt hangs from the hips
    sheet(p, A, [(.95, -.2, .2), (1.05, -.165, .165), (1.2, -.13, .13), (1.335, -.118, .118)], zfn=zs, cols=4)
    sheet(p, A, [(bot - .03, -.19, .19), (bot + .08, -.205, .205), (.86, -.21, .21), (.95, -.2, .2)], zfn=zs, cols=4)
    band(p, A, .925, .975, .02)
    bow(p, A, 0, .94, -surf(0, .94) - .03, 1.0, back=True)
    for sd in (-1, 1):
        x = sd*.115
        p.tube([(x, 1.325, zs(x, 1.325)), (x, 1.385, .085), (x, 1.412, 0), (x*.95, 1.385, -.09), (x*.7, 1.2, surf(x*.7, 1.2, True) - .012), (x*.3, .975, surf(x*.3, .975, True) - .02)], .014, A, sides=4)
        sheet(p, PK, [(py - .065, sd*.1 - .065, sd*.1 + .065), (py + .065, sd*.1 - .065, sd*.1 + .065)], zfn=lambda xx, yy: zs(xx, yy) + .012, cols=2, smooth=False)
    zp = lambda xx, yy: zs(xx, yy) + .03
    if stuff == 'shop':
        p.tube([(-.13, py + .03, zp(-.13, py)), (-.13, py + .14, zp(-.13, py))], .009, GOLD, sides=5); p.sph(.011, -.13, py + .15, zp(-.13, py), '#e88a8a', seg=5, rings=3)
        p.box(.08, .09, .014, .1, py + .08, zp(.1, py) - .008, '#f3ead2', bevel=0)
        for sd in (-1, 1): p.cyl(.015, .01, sd*.105, 1.3, zs(sd*.105, 1.3) + .006, '#e0b040', seg=6, rot=(PI/2, 0, 0))
    else:
        p.tube([(-.1, py + .03, zp(-.1, py)), (-.1, py + .1, zp(-.1, py))], [.02, .014], '#b8bcc2', sides=4); p.tube([(-.1, py + .1, zp(-.1, py)), (-.1, py + .19, zp(-.1, py))], .011, '#7a5230', sides=5)
        p.box(.05, .08, .012, .1, py + .08, zp(.1, py) - .008, '#d03030', bevel=0); p.box(.03, .03, .014, .1, py + .09, zp(.1, py) - .006, '#fff0c0', bevel=0)
    return p


def scarf():
    p = Part('scarf')
    p.ring(.1, .042, 0, 1.425, .004, 'scarf0', rot=(PI/2, 0, 0), seg=12, sides=6, sy=1.08)
    p.sph(.05, -.085, 1.4, .1, 'scarf1', sx=1, sy=.9, sz=.7, seg=6, rings=4)
    def tail(x, n, w, first):
        for i in range(n):
            y = 1.345 - i*.085; z = surf(x, y - .02) + .03 + i*.004
            p.box(w, .086, .026, x, y, z, 'scarf%d' % ((i + first) % 2), bevel=0, rot=(-.06, 0, 0))
        y = 1.345 - n*.085 + .03
        for k in (-1, 0, 1): p.tube([(x + k*w*.3, y, z), (x + k*w*.34, y - .04, z + .004)], .007, 'scarf%d' % ((n + first + 1) % 2), sides=3)
    tail(-.09, 5, .085, 0); tail(.07, 3, .08, 1)
    return p


def skirt(name, length, flare, dots):
    p = Part(name); n = 16; top = .97; rows = []
    for (t, k) in ((0, 0), (.12, .2), (.4, .52), (.75, .86), (1, 1)):
        y = top - length*t; rx = .215 + (flare - .215)*k; ring = []
        for i in range(n):
            a = (i + .5)/n*math.tau; w = 1 + .045*t*math.cos(a*8)                          # soft folds that open toward the hem
            ring.append(p.bm.verts.new((math.cos(a)*rx*w, y + .012*t*math.cos(a*8), math.sin(a)*rx*.82*w)))
        rows.append(ring)
    fs = []
    for r in range(len(rows) - 1):
        for i in range(n): fs.append(p.bm.faces.new((rows[r][i], rows[r][(i + 1) % n], rows[r + 1][(i + 1) % n], rows[r + 1][i])))
    fs.append(p.bm.faces.new(rows[-1])); fs.append(p.bm.faces.new(list(reversed(rows[0]))))
    bmesh.ops.recalc_face_normals(p.bm, faces=fs); p._paint(fs, 'skirt')
    if dots:
        for i in range(14):
            a = i*2.4; t2 = .2 + (i*.37) % .75; k = t2**.8; rr = (.215 + (flare - .215)*k)*1.0
            p.sph(.03, math.sin(a)*rr, top - length*t2, math.cos(a)*rr*.82, 'dots', sx=1 if abs(math.cos(a)) > .7 else .45, sz=.45 if abs(math.cos(a)) > .7 else 1, seg=6, rings=3)
    return p


def torso_dots():
    p = Part('dots')
    for (x, y) in ((-.1, 1.26), (.11, 1.14), (-.05, 1.04), (.12, 1.3), (-.14, 1.12)):
        p.sph(.028, x, y, surf(x, y), 'dots', sz=.4, seg=6, rings=3); p.sph(.028, -x, y - .03, surf(-x, y - .03, True), 'dots', sz=.4, seg=6, rings=3)
    return p


def plaid():
    p = Part('plaid')
    for y in (1.0, 1.14, 1.28): band(p, 'plaid0', y - .011, y + .011, .006)
    for x in (-.11, 0, .11):
        for back in (False, True): sheet(p, 'plaid1', [(.885, x - .008, x + .008), (1.0, x - .008, x + .008), (1.14, x - .008, x + .008), (1.28, x - .008, x + .008), (1.375, x - .008, x + .008)], off=.0085, back=back, cols=1, smooth=False)
    return p


def plaid_arm():
    p = Part('plaidArm')
    for y in (-.1, -.22):
        r = .066 if y > -.15 else .061; ring_band(p, 'plaid0', [(y - .01, r + .002, r + .006), (y, r + .005, r + .009), (y + .01, r + .002, r + .006)])
    for back in (1, -1): p.tube([(0, -.02, back*.076), (0, -.12, back*.073), (0, -.27, back*.066)], .006, 'plaid1', sides=3)
    return p


def arm_stripes():
    p = Part('armStripes')
    ring_band(p, 'stripe0', [(-.2175, .063, .067), (-.2, .066, .07), (-.1825, .063, .067)]); ring_band(p, 'stripe1', [(-.2625, .06, .064), (-.25, .064, .068), (-.2375, .06, .064)])
    return p


def gloves():
    p = Part('gloveCuff'); ring_band(p, 'gloves', [(-.15, .046, .049), (-.155, .056, .06), (-.2, .053, .057), (-.25, .05, .054)]); return p


def simple(name, fn):
    p = Part(name); fn(p); return p


def trims():
    out = []
    out.append(simple('hem', lambda p: band(p, 'hem', .845, .905, .012)))
    out.append(simple('belt', lambda p: band(p, 'belt', .955, 1.005, .014)))
    out.append(simple('bow', lambda p: bow(p, 'belt', .1, .975, surf(.1, .975) + .028, 1.25)))
    out.append(simple('tee', lambda p: sheet(p, 'tee', [(1.34, -.012, .012), (1.358, -.045, .045), (1.39, -.056, .056), (1.423, -.05, .05)], off=.004, cols=4)))
    out.append(simple('vneck', lambda p: sheet(p, 'skin', [(1.3, -.003, .003), (1.35, -.03, .03), (1.395, -.055, .055), (1.425, -.058, .058)], off=.003, cols=4)))
    def neck(p):
        pts = [(x, 1.41 - .06*(1 - (abs(x)/.06)**2), 0) for x in (-.06, -.04, -.02, 0, .02, .04, .06)]
        p.tube([(x, y, surf(x, y) + .008) for (x, y, _) in pts], .005, 'necklace', sides=4); p.sph(.02, 0, 1.345, surf(0, 1.345) + .014, 'necklace', seg=6, rings=4)
    out.append(simple('necklace', neck))
    def zip_(p):
        sheet(p, 'zip', [(.865, -.012, .012), (1.0, -.012, .012), (1.14, -.012, .012), (1.28, -.012, .012), (1.385, -.012, .012)], off=.005, cols=1, smooth=False)
        p.box(.022, .04, .012, 0, 1.36, surf(0, 1.36) + .01, 'zip', bevel=0)
    out.append(simple('zip', zip_))
    def ribs(p):
        for i in (-1, 0, 1):
            for back in (False, True): sheet(p, 'ribs', [(.895, i*.1 - .0175, i*.1 + .0175), (1.02, i*.1 - .0175, i*.1 + .0175), (1.14, i*.1 - .0175, i*.1 + .0175), (1.27, i*.1 - .0175, i*.1 + .0175), (1.35, i*.1 - .0175, i*.1 + .0175)], off=.0045, back=back, cols=1, smooth=False)
    out.append(simple('ribs', ribs))
    def strings(top, bot):
        def f(p):
            for sd in (-1, 1):
                x = sd*.045; p.tube([(x, top, surf(x, top) + .009), (x, (top + bot)/2, surf(x, (top + bot)/2) + .009), (x, bot, surf(x, bot) + .01)], .006, 'strings', sides=4)
                p.sph(.009, x, bot - .006, surf(x, bot) + .011, 'strings', sy=1.5, seg=5, rings=3)
        return f
    out.append(simple('strings', strings(1.38, 1.22))); out.append(simple('stringsShort', strings(1.39, 1.34)))
    out.append(simple('pouch', lambda p: sheet(p, 'pouch', [(.935, -.13, .13), (.975, -.13, .13), (1.03, -.105, .105), (1.065, -.09, .09)], off=.0065, cols=4)))
    def heart(p):
        pts = []
        for i in range(16):
            t = i/16*math.tau; pts.append((.075*.062*16*math.sin(t)**3, .075*.062*(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t)) + .012))
        pillow(p, 'badge', pts, .014, .014)
    out.append(simple('badgeHeart', heart))
    def star(p):
        pts = [(math.cos(i*PI/5 + PI/2)*(.045 if i % 2 else .085), math.sin(i*PI/5 + PI/2)*(.045 if i % 2 else .085)) for i in range(10)]
        pillow(p, 'badge', pts, .014, .016)
    out.append(simple('badgeStar', star))
    return out


# ---------------------------------------------------------------- capes (around the cape hinge; the neck is at z = +.14)
def clasp(p):
    p.sph(.034, 0, -.02, .28, GOLD, sz=.6, seg=8, rings=5)


def wrap(p, role, rows, arc, n=10, cz=.14):
    """Cloth round the shoulders, open at the front: rows of (y, x radius, z radius back, wave)."""
    grid = []
    for (y, rx, rz, wave) in rows:
        row = []
        for i in range(n + 1):
            a = -arc + 2*arc*i/n; w = 1 + wave*math.cos(a*5)                    # a = 0 is straight back
            row.append((math.sin(a)*rx*w, y, cz - math.cos(a)*rz*w))
        grid.append(row)
    cloth(p, role, grid); return p


def capes():
    out = []
    def yoke(p, rx=.205, rz=.16): p.ring(1, .028, 0, .0, .125, 'cape', rot=(PI/2, 0, 0), seg=12, sides=5, sx=rx, sy=rz)
    # the long cape: falls from the shoulders in soft folds
    p = Part('capeLong'); rows = []
    for (y, hw, depth) in ((0, .2, 0), (-.12, .23, .012), (-.35, .255, .022), (-.6, .275, .03), (-.8, .285, .034)):
        rows.append([(hw*x, y + (.012 if abs(x) > .9 else 0), -.02 - depth*(1 + math.cos(x*PI*2.5))*.5 + abs(x)*.05*(1 + y)) for x in (-1, -.75, -.5, -.25, 0, .25, .5, .75, 1)])
    cloth(p, 'cape', rows); yoke(p); clasp(p); out.append(p)
    # the short cape: a capelet over the shoulders
    p = Part('capeShort'); wrap(p, 'cape', [(.0, .13, .12, 0), (-.06, .25, .2, .01), (-.2, .31, .24, .03), (-.36, .33, .26, .05)], 2.25); yoke(p, .15, .13); clasp(p); out.append(p)
    # the hooded cloak: long, wrapped round the shoulders, the hood lying down the back
    p = Part('capeHood'); wrap(p, 'cape', [(.0, .13, .12, 0), (-.06, .26, .2, .01), (-.25, .3, .215, .03), (-.6, .32, .2, .045), (-.92, .33, .19, .055)], 1.85)
    p.sph(.17, 0, -.07, -.085, 'cape', sx=1.3, sy=.62, sz=.78, seg=10, rings=6); p.ring(.115, .03, 0, .005, -.07, 'cape', rot=(1.15, 0, 0), seg=10, sides=4, sx=1.25)
    yoke(p, .16, .135); clasp(p); out.append(p)
    # the hero scarf: round the neck, two tails flying behind
    p = Part('capeScarf'); p.ring(.1, .04, 0, .03, .14, 'cape', rot=(PI/2, 0, 0), seg=12, sides=5, sy=1.08)
    for (x, ln, w, z0) in ((-.08, .62, .055, -.02), (.07, .5, .05, -.035)):
        rows = []
        for i in range(6):
            t = i/5; y = .01 - ln*t; ww = w*(1 - .0*t); rows.append([(x - ww, y - (.03 if i == 5 else 0), z0 - .02*math.sin(t*7)), (x, y + (.03 if i == 5 else 0) - (.0 if i < 5 else 0), z0 - .02*math.sin(t*7) - .006), (x + ww, y - (.03 if i == 5 else 0), z0 - .02*math.sin(t*7))])
        cloth(p, 'cape', rows)
    out.append(p)
    return out


# ---------------------------------------------------------------- legs and feet (around the knee)
def legs():
    out = []
    p = Part('cuff'); ring_band(p, 'cuff', [(-.34, .072, .08, 2.4), (-.335, .081, .089, 2.4), (-.275, .082, .09, 2.4), (-.262, .074, .082, 2.4)], n=8); out.append(p)
    p = Part('boot'); ring_band(p, 'boot', [(-.15, .074, .082, 2.4), (-.146, .084, .093, 2.4), (-.17, .084, .093, 2.4), (-.2, .08, .089, 2.4), (-.378, .078, .086, 2.4)], n=8)
    for i in range(3): p.cyl(.008, .006, 0, -.2 - i*.05, .088, '#3a2a1a', seg=5, rot=(PI/2, 0, 0))
    out.append(p)
    p = Part('sandal'); S, K = 'shoes', 'skin'
    p.hull([(-.1, .05, -.447, -.412, 4), (-.07, .078, -.448, -.41, 4), (.1, .084, -.448, -.41, 4), (.17, .074, -.448, -.41, 4), (.195, .045, -.447, -.412, 4)], S, n=8)
    p.hull([(-.085, .04, -.412, -.36, 3), (-.05, .055, -.412, -.34, 3), (.04, .06, -.412, -.355, 3), (.12, .062, -.412, -.378, 3), (.165, .055, -.412, -.39, 3), (.182, .035, -.412, -.398, 3)], K, n=8)
    p.loft([(-.37, .05, .054), (-.3, .052, .057)], K, n=8, caps=False)
    for (z, w) in ((.1, .068), (.03, .066)): p.ring(1, .012, 0, -.412, z, S, seg=6, sides=4, sx=w, sy=.062 if z > .05 else .075, a0=0, a1=PI)
    p.ring(.052, .011, 0, -.352, -.02, S, rot=(PI/2, 0, 0), seg=8, sides=4, sy=1.1)
    out.append(p)
    return out


def main():
    parts = [apron('apronGarden', .4, 'garden'), apron('apronShop', .6, 'shop'), scarf(), skirt('skirtSun', .5, .37, True), skirt('skirtEve', .68, .43, False), torso_dots(), plaid(), plaid_arm(), arm_stripes(), gloves()]
    parts += trims() + capes() + legs()
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'wear.js')
    tris = write_js(path, 'wear', parts)
    tot = sum(tris.values())
    print(' '.join('%s %d;' % kv for kv in tris.items()))
    print('wrote', path, os.path.getsize(path), 'bytes,', tot, 'triangles in', len(parts), 'parts')


main()
