"""Build the smooth town props for Erica: Hometown Hero: trees, bushes, street lamps, benches, mailboxes, hydrants,
planters, the playground, picnic tables, flowers, the flag pole, and the things Erica carries, fixes and finds.

Run:  blender -b -P tools/blender/build_town.py -- <game folder>
Writes <game folder>/models/town.js, which index.html loads before js/gfx.js.

Every prop is one Part and stands exactly where the old code-built one stood (js/towns.js, js/gfx.js PROPS, js/things.js,
js/extras.js): y up from the ground, the same origin and the same reach on the ground, because the game works out what is
solid and what keeps the rain off from the shapes themselves. Trees, bushes and the flag pole are built at the size the
game then stretches (the flag pole at half size: positions are stored within +-8).
Colours are fixed ('#rrggbb') except the role 'c' (a colour the game picks: flower, toy, booth roof, trophy base).
The game still holds the old code-built version of every prop and uses it if this file is missing (or with ?blocky=1).
"""
import bpy, bmesh, sys, os, math
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'

WOOD, WD, WL = '#9a6a3c', '#7a5230', '#b0814e'
WHITE, STEEL, DARK, IRON, GOLD = '#f4f4f4', '#b0b4b8', '#2a2a2e', '#3a3a40', '#f2c400'
G1, G2, G3 = '#3f9a34', '#4fae40', '#378a2e'       # the three greens of the old trees
RED, BLUE = '#ba0c2f', '#2f5aa8'


def B(p, role, x, y, z, sx, sy, sz, bev=.025, seg=1, rot=None):
    """A box with softened edges: centre, then full sizes (the same order the game's own boxes use)."""
    p.box(sx, sy, sz, x, y, z, role, bevel=0 if bev <= .012 else bev, seg=seg, rot=rot); return p


def C(p, role, x, y, z, rt, rb, h, n=8):
    """An upright round post: centre, top radius, bottom radius, height."""
    p.loft([(y - h/2, rb, rb, 2, x, z), (y + h/2, rt, rt, 2, x, z)], role, n=n); return p


def L(p, role, x, z, secs, n=8, caps=True):
    """A turned shape on the spot (x, z): (y, radius) pairs from the bottom up."""
    p.loft([(y, r, r, 2, x, z) for (y, r) in secs], role, n=n, caps=caps); return p


def S(p, role, x, y, z, r, sx=1, sy=1, sz=1, seg=6, rings=4):
    p.sph(r, x, y, z, role, sx=sx, sy=sy, sz=sz, seg=seg, rings=rings); return p


def sweep(p, pts, w, t, role):
    """A flat board (w wide across x, t thick) that follows (y, z) points: the bed of the slide."""
    rows = []
    for i, (y, z) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        d = Vector((0, b[0] - a[0], b[1] - a[1])).normalized(); n = Vector((0, d.z, -d.y))*(t/2)      # up from the board
        if n.y < 0: n = -n
        c = Vector((0, y, z))
        rows.append([p.bm.verts.new(c + Vector((sx*w/2, 0, 0)) + n*sn) for (sx, sn) in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    fs = []
    for i in range(len(rows) - 1):
        A, Bq = rows[i], rows[i + 1]
        for k in range(4): fs.append(p.bm.faces.new((A[k], A[(k + 1) % 4], Bq[(k + 1) % 4], Bq[k])))
    fs.append(p.bm.faces.new(list(reversed(rows[0])))); fs.append(p.bm.faces.new(rows[-1]))
    bmesh.ops.recalc_face_normals(p.bm, faces=fs); p._paint(fs, role); return p


def fan(p, roles, x, y, z, r, n=12):
    """A round flat top made of wedges that take the roles in turn (the merry-go-round deck)."""
    c = p.bm.verts.new((x, y, z)); ring = [p.bm.verts.new((x + math.cos(i/n*math.tau)*r, y, z + math.sin(i/n*math.tau)*r)) for i in range(n)]
    for i in range(n):
        f = p.bm.faces.new((c, ring[(i + 1) % n], ring[i]))
        if f.normal.y < 0: f.normal_flip()
        p._paint([f], roles[i % len(roles)], smooth=False)
    return p


def puff(p, x, y, z, rx, ry, rz, lobes, cols, seg=12, rings=8, stop=None):
    """A lumpy clump of leaves: a ball that swells toward each lobe (degrees round, degrees up, how much, how wide in radians).
    cols: (green, down to which ring) from the top, so the crown is light on top and dark underneath. stop: leave the
    rings below this one off (a bush sits on the ground and has no underside)."""
    L3 = [(Vector((math.cos(math.radians(pt))*math.cos(math.radians(yw)), math.sin(math.radians(pt)), math.cos(math.radians(pt))*math.sin(math.radians(yw)))), amp, wd) for (yw, pt, amp, wd) in lobes]
    def vert(j, i):
        phi = j/rings*PI; th = (i + (.5 if j % 2 else 0))/seg*math.tau
        d = Vector((math.sin(phi)*math.cos(th), math.cos(phi), math.sin(phi)*math.sin(th)))
        m = 1 + sum(amp*math.exp(-(d.angle(l)/wd)**2) for (l, amp, wd) in L3)
        return p.bm.verts.new((x + d.x*rx*m, y + d.y*ry*m, z + d.z*rz*m))
    last = rings if stop is None else stop
    top = vert(0, 0); rows = [[vert(j, i) for i in range(seg)] for j in range(1, min(last, rings - 1) + 1)]
    def role(j):
        for (c, upto) in cols:
            if j <= upto: return c
        return cols[-1][0]
    fs = []
    for i in range(seg): fs.append((p.bm.faces.new((top, rows[0][(i + 1) % seg], rows[0][i])), 0))
    for j in range(len(rows) - 1):
        for i in range(seg): fs.append((p.bm.faces.new((rows[j][i], rows[j][(i + 1) % seg], rows[j + 1][(i + 1) % seg], rows[j + 1][i])), j + 1))
    if stop is None:
        bot = vert(rings, 0)
        for i in range(seg): fs.append((p.bm.faces.new((bot, rows[-1][i], rows[-1][(i + 1) % seg])), rings))
    bmesh.ops.recalc_face_normals(p.bm, faces=[f for f, j in fs])
    for f, j in fs: p._paint([f], role(j))
    return p


def crown(p, big, small, main=(10, 7), side=(8, 5)):
    """Leaves as a few overlapping balls, like the old trees but rounder: the big ball finer than the side ones, and
    every face that is buried inside another ball thrown away. Balls are (x, y, z, radius, green[, sx, sy, sz])."""
    strip = lambda bs: [b[:4] + tuple(b[5:8]) for b in bs]
    p.cluster(big, seg=main[0], rings=main[1], inner=strip(small))
    p.cluster(small, seg=side[0], rings=side[1], inner=strip(big))
    return p


def paint_where(p, test, role):
    i = p.role(role)
    for f in p.bm.faces:
        if test(f.calc_center_median(), f): f.material_index = i


def flatten_floor(p, y=0.0, drop=True):
    """Nothing hangs below the ground: pull low points up, and throw away faces that lie flat on it."""
    for v in p.bm.verts:
        if v.co.y < y: v.co.y = y
    if drop:
        dead = [f for f in p.bm.faces if all(v.co.y <= y + 1e-5 for v in f.verts)]
        if dead: bmesh.ops.delete(p.bm, geom=dead, context='FACES')


# ---------------------------------------------------------------------------------------------------------------- green things
def green():
    out = []
    # bush: the old one was a squashed ball 1.4 across and 0.9 tall
    p = Part('bush')
    crown(p, [(0, .32, 0, .6, G1, 1.15, .93, 1.15)], [(.42, .3, .2, .3, G2), (-.4, .32, -.22, .32, G3)], main=(8, 5), side=(6, 4))
    flatten_floor(p); out.append(p)

    # tree: trunk with a root flare, one leafy crown the size of the old three balls (4.2 across, top at 5.2)
    p = Part('tree')
    L(p, '#6a4a2a', 0, 0, [(0, .4), (.3, .28), (1.4, .22), (2.7, .19)], n=7, caps=False)
    crown(p, [(0, 3.65, 0, 1.6, G1, 1, .9, 1)], [(1.0, 3.05, .45, 1.08, G2), (-.9, 3.15, -.55, 1.12, G3), (.2, 3.1, -1.1, .9, G3), (-.4, 3.0, 1.1, .9, G2), (.3, 4.5, -.1, .8, G2)], main=(10, 6), side=(7, 4))
    out.append(p)

    # pine: three drooping skirts on a short trunk (the old one was two square pyramids, 3 across, top at 5.4)
    p = Part('pine')
    L(p, '#6a4a2a', 0, 0, [(0, .24), (1.5, .15)], n=5, caps=False)
    for (y0, r0, y1, r1, col) in ((1.2, 1.5, 3.0, .5, '#2f7a3a'), (2.5, 1.15, 4.2, .36, '#35843f'), (3.75, .8, 5.4, .03, '#3c8f46')):
        L(p, col, 0, 0, [(y0, r0*.93), (y0 + .22, r0), (y1, r1)], n=6)
    out.append(p)

    # one garden flower (a tulip): stem, two leaves, a cup of petals in the colour the game picks
    p = Part('flower')
    p.tube([(0, .2, 0), (.01, .45, 0), (0, .66, 0)], .022, '#3a9a3a', sides=3, caps=False)
    S(p, '#4ab040', .09, .34, 0, .1, sx=1, sy=.35, sz=.4, seg=4, rings=3); S(p, '#4ab040', -.09, .4, .02, .1, sx=1, sy=.35, sz=.4, seg=4, rings=3)
    L(p, 'c', 0, 0, [(.62, .06), (.72, .2), (.9, .22), (1.02, .13)], n=6)
    out.append(p)

    # the flower that grows from a plot (Green Thumb): stem, leaves, a round bloom with a yellow middle
    p = Part('plant')
    p.tube([(0, 0, 0), (.02, .35, 0), (0, .68, 0)], [.045, .04, .035], '#3a9a3a', sides=5, caps=False)
    for sd in (-1, 1): S(p, '#4ab040', sd*.17, .3 + (.12 if sd < 0 else 0), 0, .16, sx=1, sy=.32, sz=.6, seg=5, rings=3)
    for i in range(5):
        a = i/5*math.tau + .3; S(p, 'c', math.cos(a)*.15, .8 + math.sin(a)*.15, .02, .105, sx=1, sy=1, sz=.55, seg=7, rings=4)
    S(p, '#ffd23a', 0, .8, .06, .1, sz=.8, seg=5, rings=3)
    out.append(p)

    # corn stalk
    p = Part('corn')
    p.tube([(0, 0, 0), (.01, .9, 0), (0, 1.8, 0)], [.06, .05, .03], '#5aa53a', sides=5)
    for (sd, y, ln) in ((1, 1.0, .5), (-1, 1.3, .5), (1, 1.55, .36), (-1, .7, .4)):
        p.tube([(0, y - .12, 0), (sd*ln*.5, y + .06, 0), (sd*ln, y - .04, 0)], [.03, .05, .012], '#6ab848', sides=4)
    L(p, '#f2d040', .08, .05, [(.95, .03), (1.02, .055), (1.2, .05), (1.27, .02)], n=6)
    out.append(p)

    # the fallen tree Erica lifts: a long trunk with sawn ends, a broken branch and two clumps of leaves
    p = Part('log')
    p.tube([(-2.5, .42, 0), (-1, .4, 0), (1, .38, 0), (2.5, .36, 0)], [.42, .4, .37, .35], '#7a5230', sides=9)
    paint_where(p, lambda c, f: abs(f.normal.x) > .9, '#d8b888')
    p.tube([(-1, .7, .1), (-1.05, 1.05, .3), (-.9, 1.25, .34)], [.11, .09, .07], '#7a5230', sides=5)
    puff(p, 2.9, .75, 0, 1.2, .9, .95, [(0, 20, .25, .6), (120, 10, .2, .6), (240, 15, .22, .6)], [('#4fa53a', 2), ('#3f8f2f', 4), ('#378a2e', 9)], seg=9, rings=6)
    puff(p, 3.7, .6, .5, .75, .6, .7, [(40, 20, .2, .6), (200, 10, .2, .6)], [('#4fa53a', 1), ('#3f8f2f', 9)], seg=7, rings=5)
    flatten_floor(p, 0, False); out.append(p)
    return out


# ---------------------------------------------------------------------------------------------------------------- Main Street
def street():
    out = []
    # street lamp with a hanging flower basket
    p = Part('lamp')
    L(p, DARK, 0, 0, [(0, .17), (.14, .17), (.3, .1), (.6, .075), (3.42, .06), (3.5, .12)], n=6, caps=False)
    L(p, '#fff0b0', 0, 0, [(3.5, .11), (3.92, .2)], n=6, caps=False)
    L(p, DARK, 0, 0, [(3.92, .27), (4.04, .1), (4.1, .03)], n=6)
    S(p, DARK, 0, 4.12, 0, .045, seg=5, rings=3)
    p.tube([(0, 3.0, 0), (.36, 3.09, 0), (.6, 3.04, 0), (.66, 2.93, 0)], .028, DARK, sides=4)
    p.tube([(.66, 2.95, 0), (.65, 2.72, 0)], .012, DARK, sides=3, caps=False)
    L(p, '#7a5a36', .65, 0, [(2.48, .09), (2.58, .2), (2.68, .25)], n=8)
    p.dome(.25, .65, 2.67, 0, '#e85a9a', sy=.72, seg=8, rings=6)
    paint_where(p, lambda c, f: c.y > 2.66 and abs(c.x - .65) < .3 and (int((math.atan2(c.z, c.x - .65) + 4)*2.6) % 3 == 0), '#4aa040')
    out.append(p)

    # the lamp Erica mends: the same post, no basket, a dull grey glass
    p = Part('lampfix')
    L(p, DARK, 0, 0, [(0, .17), (.14, .17), (.3, .1), (.6, .075), (3.3, .06), (3.38, .12)], n=6, caps=False)
    L(p, '#777777', 0, 0, [(3.38, .11), (3.78, .2)], n=6, caps=False)
    L(p, DARK, 0, 0, [(3.78, .27), (3.9, .1), (3.96, .03)], n=6)
    S(p, DARK, 0, 3.98, 0, .045, seg=5, rings=3)
    out.append(p)

    # barrel planter full of flowers by a shop door
    p = Part('planter')
    L(p, '#7a7a80', 0, 0, [(0, .27), (.1, .3), (.52, .355), (.6, .37), (.6, .31)], n=8)
    p.dome(.34, 0, .58, 0, '#3f9a34', sy=.7, seg=8, rings=6)
    for i, col in enumerate(('#e04040', '#ff8ab0', '#ffd23a', '#e04040', '#ff8ab0')):
        a = i/5*math.tau + .3; r = .2 if i else 0
        p.dome(.12, math.cos(a)*r, .7 + (.11 if not i else 0), math.sin(a)*r, col, sy=.6, seg=5, rings=4)
    out.append(p)

    # sidewalk bench: two boards on cast-iron ends with arm rests (seat top at .54, back toward +z)
    p = Part('bench')
    B(p, WOOD, 0, .5, 0, 1.9, .08, .5, .03)
    B(p, WOOD, 0, .86, .27, 1.9, .46, .07, .03, rot=(.12, 0, 0))
    for sd in (-1, 1):
        x = sd*.84
        p.tube([(x, 0, -.22), (x, .44, -.22), (x, .66, -.2), (x, .7, -.05), (x, .68, .24), (x, .7, .315), (x, .95, .35)], .032, IRON, sides=4)
        p.tube([(x, .44, -.2), (x, .44, .22), (x, 0, .24)], .032, IRON, sides=4)
    out.append(p)

    # blue street mailbox with a round top (the letter slot is on the -z face, as before)
    p = Part('mailbox')
    B(p, BLUE, 0, .85, 0, .6, .8, .55, .035)
    p.cyl(.275, .6, 0, 1.25, 0, BLUE, seg=12, rot=(0, 0, PI/2))
    for sx in (-1, 1):
        for sz in (-1, 1): L(p, DARK, sx*.22, sz*.19, [(0, .04), (.47, .035)], n=4, caps=False)
    B(p, WHITE, 0, 1.05, -.283, .4, .12, .02, 0)
    B(p, '#1f3f7a', 0, 1.25, -.262, .46, .06, .04, 0)
    out.append(p)

    # fire hydrant
    p = Part('hydrant')
    L(p, '#d02a2a', 0, 0, [(0, .23), (.07, .23), (.09, .17), (.56, .16), (.6, .2), (.66, .2), (.7, .16), (.82, .1), (.86, .03)], n=8)
    p.cyl(.085, .56, 0, .45, 0, '#d02a2a', seg=6, rot=(0, 0, PI/2))
    p.cyl(.1, .1, 0, .42, -.2, '#d02a2a', seg=6, rot=(PI/2, 0, 0))
    L(p, '#b0b0b0', 0, 0, [(.85, .06), (.93, .05)], n=5)
    for sx in (-1, 1): p.cyl(.05, .03, sx*.29, .45, 0, '#b0b0b0', seg=5, rot=(0, 0, PI/2))
    out.append(p)

    # ice cream cart: box on two wheels, a push bar, a striped umbrella and two cones on the counter
    p = Part('icecream')
    B(p, '#fdf6e3', 0, .75, 0, 1.3, .8, .8, .06)
    B(p, '#ff8ab0', 0, .5, .402, 1.1, .12, .02, 0)
    for sx in (-1, 1):
        p.cyl(.22, .08, sx*.4, .22, .4, IRON, seg=10, rot=(PI/2, 0, 0)); p.cyl(.07, .1, sx*.4, .22, .4, STEEL, seg=6, rot=(PI/2, 0, 0))
    p.tube([(-.66, .95, -.3), (-.86, 1.05, -.3), (-.86, 1.05, .3), (-.66, .95, .3)], .025, STEEL, sides=4)
    C(p, '#b0b0b0', 0, 1.62, 0, .03, .03, 1.0, 5)
    n = 8; top = p.bm.verts.new((0, 2.32, 0)); ring = [p.bm.verts.new((math.cos(i/n*math.tau)*.9, 2.0 - (.05 if i % 2 else 0), math.sin(i/n*math.tau)*.9)) for i in range(n)]
    for i in range(n):
        f = p.bm.faces.new((top, ring[(i + 1) % n], ring[i]))
        if f.normal.y < 0: f.normal_flip()
        p._paint([f], '#ff8ab0' if i % 2 else WHITE, smooth=False)
    f = p.bm.faces.new(ring)
    if f.normal.y > 0: f.normal_flip()
    p._paint([f], '#e87aa0', smooth=False)
    for (x, col) in ((-.45, '#ffd0e0'), (-.1, '#c89060')):
        L(p, '#d8a868', x, 0, [(1.15, .02), (1.3, .075)], n=6, caps=False); S(p, col, x, 1.33, 0, .095, seg=6, rings=4)
    out.append(p)

    # railroad crossing sign: post, crossed boards, two red lights with hoods
    p = Part('crossing')
    L(p, '#b0b4b8', 0, 0, [(0, .16), (.12, .15), (.3, .1), (3.2, .08)], n=6)
    for a in (.8, -.8): B(p, '#f6f6f6', 0, 3.0, 0, 1.5, .2, .06, 0, rot=(0, 0, a))
    B(p, DARK, 0, 2.2, -.02, .95, .1, .06, 0)
    for sx in (-1, 1):
        p.cyl(.22, .05, sx*.3, 2.2, 0, DARK, seg=7, rot=(PI/2, 0, 0))
        S(p, '#d02020', sx*.3, 2.2, 0, .16, sz=.42, seg=6, rings=4)
    out.append(p)
    return out


# ---------------------------------------------------------------------------------------------------------------- the park
def park():
    out = []
    # picnic table (top at .85, benches at .49 on both sides, board legs at the ends)
    p = Part('picnic')
    B(p, WOOD, 0, .8, 0, 2.2, .1, .9, .03)
    for sz in (-1, 1):
        B(p, WOOD, 0, .45, sz*.8, 2.2, .08, .35, .03)
    for sx in (-1, 1):
        B(p, WD, sx*.8, .4, 0, .1, .8, 1.6, .03)                      # slab ends, as before (they are what you bump into)
    out.append(p)

    # swing set: one bent pipe frame, two belt seats on chains (seats at .7)
    p = Part('swingset')
    p.tube([(-3.5, 0, -3), (-3.5, 2.7, -3), (-3.42, 2.93, -3), (-3.2, 3.0, -3), (.2, 3.0, -3), (.42, 2.93, -3), (.5, 2.7, -3), (.5, 0, -3)], .085, '#3a6ab0', sides=6)
    for x in (-2.5, -.5):
        for sd in (-1, 1): p.tube([(x + sd*.25, 2.95, -3), (x + sd*.25, .72, -3)], .016, '#555555', sides=3, caps=False)
        sweep_x(p, [(x - .3, .78), (x - .2, .7), (x + .2, .7), (x + .3, .78)], -3, .25, .05, RED)
    out.append(p)

    # slide: a playhouse with a pointed roof, a ladder and a deck at the top of the chute, the chute with side rails
    p = Part('slide')
    B(p, GOLD, 3.5, 1, 2.6, 1.6, 2, 1.6, .1)
    L(p, RED, 3.5, 2.6, [(2.0, 1.42), (2.12, 1.38), (3.0, .05)], n=4)
    B(p, '#7a4a20', 3.5, .75, 3.405, .6, 1.3, .02, 0)
    for sx in (-1, 1): B(p, '#8ad0f0', 3.5 + sx*.802, 1.3, 2.6, .02, .5, .5, 0)
    sweep(p_at(p, 3.5), [(1.78, -1.36), (1.78, -.9), (1.6, -.5), (.5, 1.2), (.22, 1.5), (.16, 1.78)], .86, .07, '#3a8ae0')
    for sx in (-1, 1):
        p.tube([(3.5 + sx*.46, 2.2, -1.3), (3.5 + sx*.46, 2.0, -.85), (3.5 + sx*.46, 1.78, -.5), (3.5 + sx*.46, .68, 1.2), (3.5 + sx*.46, .36, 1.52), (3.5 + sx*.46, .3, 1.78)], .05, '#2f6ab8', sides=4)
        p.tube([(3.5 + sx*.4, 0, -1.3), (3.5 + sx*.4, 2.2, -1.3)], .045, RED, sides=4)
        p.tube([(3.5 + sx*.4, 0, -.92), (3.5 + sx*.4, 1.76, -.92)], .045, RED, sides=4)
    for y in (.4, .85, 1.3): B(p, GOLD, 3.5, y, -1.3, .76, .06, .08, 0)
    out.append(p)

    # merry-go-round: a low deck in coloured wedges, a hub with a hand wheel
    p = Part('spinner')
    L(p, '#d03030', -3, 3, [(.2, 1.4), (.24, 1.5), (.36, 1.5)], n=12, caps=False)
    fan(p, ['#d03030', GOLD, '#3a8ae0', WHITE], -3, .36, 3, 1.5, 12)
    L(p, '#888888', -3, 3, [(.36, .09), (.66, .07)], n=6)
    p.ring(.2, .03, -3, .68, 3, '#888888', rot=(PI/2, 0, 0), seg=8, sides=4)
    out.append(p)

    # ball field bench: one long plank on two frames (seat top at .55)
    p = Part('ballbench')
    B(p, WOOD, 0, .5, 0, 4, .1, .7, .035)
    for sx in (-1, 1):
        p.tube([(sx*1.6, 0, -.27), (sx*1.6, .43, -.24), (sx*1.6, .43, .24), (sx*1.6, 0, .27)], .045, WD, sides=4)
    out.append(p)

    # flag pole (half size: the game draws it twice as big): pole on a base, gold ball, a flag in a breeze
    p = Part('flagpole')
    L(p, '#d0d0d0', 0, 0, [(0, .1), (.06, .1), (.12, .05), (5.0, .04)], n=6)
    S(p, GOLD, 0, 5.05, 0, .09, seg=6, rings=4)
    xs = [.025, .2, .375, .55, .725, .875]; ys = [4.225, 4.4375, 4.525, 4.5625, 4.775]
    def col(xm, ym):
        if xm < .375 and ym > 4.525: return '#2f4a8a'
        if 4.4375 < ym < 4.5625: return WHITE
        return RED
    grid = [[None]*len(xs) for _ in ys]
    for j, y in enumerate(ys):
        for i, x in enumerate(xs): grid[j][i] = (x, y, math.sin(x*7.5)*.03*(x/.875 + .2))
    for side in (1, -1):
        vs = [[p.bm.verts.new((g[0], g[1], g[2] + side*.004)) for g in row] for row in grid]
        for j in range(len(ys) - 1):
            for i in range(len(xs) - 1):
                q = (vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]); f = p.bm.faces.new(q if side > 0 else tuple(reversed(q)))
                p._paint([f], col((xs[i] + xs[i + 1])/2, (ys[j] + ys[j + 1])/2))
    out.append(p)
    return out


def p_at(p, x):
    """sweep() builds on x = 0: this hands back a little helper that moves what it adds to x afterwards."""
    class Shift:
        def __init__(s): s.bm = p.bm; s.before = set(p.bm.verts)
        def _paint(s, fs, role):
            for v in p.bm.verts:
                if v not in s.before: v.co.x += x
            p._paint(fs, role)
    return Shift()


def sweep_x(p, pts, z, w, t, role):
    """A flat strap (w wide along z, t thick) that follows (x, y) points: a swing seat."""
    rows = []
    for i, (x, y) in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], 0)).normalized(); n = Vector((-d.y, d.x, 0))*(t/2)
        c = Vector((x, y, z))
        rows.append([p.bm.verts.new(c + Vector((0, 0, sz*w/2)) + n*sn) for (sz, sn) in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    fs = []
    for i in range(len(rows) - 1):
        A, Bq = rows[i], rows[i + 1]
        for k in range(4): fs.append(p.bm.faces.new((A[k], A[(k + 1) % 4], Bq[(k + 1) % 4], Bq[k])))
    fs.append(p.bm.faces.new(list(reversed(rows[0])))); fs.append(p.bm.faces.new(rows[-1]))
    bmesh.ops.recalc_face_normals(p.bm, faces=fs); p._paint(fs, role); return p


# ---------------------------------------------------------------------------------------------------------------- at home
def home():
    out = []
    # the family's mailbox on a wooden post, red flag up
    p = Part('homemail')
    L(p, '#7a5230', 0, 0, [(0, .06), (1.06, .05)], n=4)
    B(p, '#7a5230', 0, 1.06, 0, .16, .04, .46, 0)
    p.hull([(-.25, .15, 1.08, 1.34, 2.0), (.25, .15, 1.08, 1.34, 2.0)], BLUE, n=10)
    flat = [v for v in p.bm.verts if 1.07 < v.co.y < 1.2 and abs(v.co.z) <= .2501]
    for v in flat: v.co.y = 1.08
    B(p, RED, .16, 1.32, .1, .02, .2, .08, 0); B(p, RED, .16, 1.24, .1, .03, .05, .05, 0)
    B(p, '#1f3f7a', 0, 1.2, .252, .2, .14, .012, 0)
    out.append(p)

    # a pet bowl (the dish in 'c', what is in it in 'food')
    p = Part('bowl')
    L(p, 'c', 0, 0, [(0, .24), (.03, .245), (.12, .2), (.12, .165)], n=10, caps=False)
    L(p, 'food', 0, 0, [(.1, .165), (.115, .01)], n=10, caps=False)
    out.append(p)

    # trophy cup on a block ('c' is the block; the cup is gold)
    p = Part('cup')
    B(p, 'c', 0, .05, 0, .22, .1, .22, 0)
    L(p, GOLD, 0, 0, [(.1, .075), (.13, .04), (.2, .03), (.24, .06), (.3, .14), (.43, .16), (.43, .13), (.33, .1)], n=6, caps=False)
    for sd in (-1, 1): p.ring(.065, .014, sd*.17, .34, 0, GOLD, seg=4, sides=3, a0=-PI/2 if sd > 0 else PI/2, a1=PI/2 if sd > 0 else PI*1.5)
    out.append(p)

    # the trophy Erica carries in the story
    p = Part('trophy')
    B(p, '#5a3a20', 0, .06, 0, .3, .12, .3, .025)
    L(p, GOLD, 0, 0, [(.12, .09), (.15, .045), (.3, .04), (.34, .07), (.42, .17), (.61, .19), (.61, .155), (.46, .12)], n=8, caps=False)
    for sd in (-1, 1): p.ring(.085, .018, sd*.2, .47, 0, GOLD, seg=5, sides=3, a0=-PI/2 if sd > 0 else PI/2, a1=PI/2 if sd > 0 else PI*1.5)
    out.append(p)
    return out


# ---------------------------------------------------------------------------------------------------------------- things to carry and fix
def things():
    out = []
    # cardboard box with tape
    p = Part('box')
    B(p, '#c49a5c', 0, .25, 0, .55, .5, .45, .03)
    B(p, '#e8d8a8', 0, .503, 0, .1, .012, .452, 0); B(p, '#e8d8a8', 0, .38, .227, .1, .25, .008, 0); B(p, '#e8d8a8', 0, .38, -.227, .1, .25, .008, 0)
    out.append(p)

    p = Part('generator')
    B(p, '#333333', 0, .08, 0, 1.1, .16, .8, .03)
    B(p, '#d0a020', 0, .45, 0, 1, .7, .7, .09)
    L(p, '#555555', .3, 0, [(.8, .09), (1.08, .08), (1.12, .1)], n=6)
    B(p, '#222222', -.2, .5, .352, .3, .2, .02, 0); S(p, '#d03030', .22, .5, .355, .05, seg=5, rings=3)
    p.tube([(-.4, .8, -.25), (-.4, .98, -.25), (-.4, .98, .25), (-.4, .8, .25)], .03, '#333333', sides=4)
    for sx in (-1, 1):
        for sz in (-1, 1): p.cyl(.13, .07, sx*.36, .13, sz*.37, '#1f1f22', seg=7, rot=(PI/2, 0, 0))
    out.append(p)

    p = Part('furnace')
    B(p, '#8a9098', 0, .8, 0, .9, 1.6, .8, .07)
    L(p, '#6a7078', 0, 0, [(1.58, .17), (1.7, .15), (2.25, .15)], n=8)
    B(p, '#303438', 0, .5, .402, .5, .4, .02, 0); B(p, '#d04020', 0, .5, .414, .3, .2, .012, 0)
    for y in (1.1, 1.2, 1.3): B(p, '#5a6068', 0, y, .402, .5, .03, .012, 0)
    out.append(p)

    p = Part('breaker')
    L(p, '#7a8088', 0, 0, [(0, .08), (1.0, .065)], n=6)
    B(p, '#9aa0a8', 0, 1.3, 0, .6, .7, .25, .04)
    B(p, '#7a8088', 0, 1.3, .127, .44, .54, .012, 0)
    B(p, '#d03030', .1, 1.3, .14, .1, .22, .04, .015); S(p, '#222222', -.12, 1.42, .135, .035, seg=5, rings=3)
    out.append(p)

    # a ball with a band ('c')
    p = Part('toy')
    S(p, 'c', 0, .16, 0, .16, seg=10, rings=7)
    paint_where(p, lambda c, f: abs(c.y - .16) < .035, '#f2c400')
    out.append(p)

    # a lost sock ('c') with a red toe and cuff
    p = Part('sock')
    p.tube([(0, .06, -.2), (0, .062, -.04), (0, .064, .1), (0, .085, .18), (0, .14, .22)], [.05, .062, .065, .066, .06], 'c', sides=6)
    paint_where(p, lambda c, f: c.z < -.13 or c.z > .17, RED)
    out.append(p)

    # a garden plot: wooden frame, a mound of soil with rows
    p = Part('plot')
    B(p, '#6a4424', 0, .08, 0, 1.6, .16, 1.6, .04)
    p.loft([(.1, .7, .7, 6), (.17, .68, .68, 6), (.2, .55, .55, 5)], '#8a5a30', n=12)
    paint_where(p, lambda c, f: c.y > .12 and f.normal.y > .5 and int((c.x + 2)/.2) % 2 == 0, '#7a4e2a')
    out.append(p)

    p = Part('lunch')
    B(p, '#3a8ae0', 0, .13, 0, .34, .26, .2, .035)
    p.tube([(-.07, .25, 0), (-.07, .31, 0), (.07, .31, 0), (.07, .25, 0)], .014, GOLD, sides=4)
    B(p, GOLD, 0, .15, .102, .06, .05, .012, 0)
    out.append(p)

    p = Part('folder')
    B(p, GOLD, 0, .03, 0, .32, .05, .42, .012)
    B(p, WHITE, 0, .06, 0, .26, .02, .36, 0); B(p, GOLD, .09, .058, -.215, .1, .016, .03, 0)
    out.append(p)

    # cherry pie in a tin
    p = Part('pie')
    L(p, '#c8c8cc', 0, 0, [(0, .17), (.08, .225)], n=12, caps=False)
    L(p, '#d89a4a', 0, 0, [(.075, .225), (.1, .215), (.115, .19)], n=12, caps=False)
    p.dome(.19, 0, .1, 0, '#b03030', sy=.32, seg=12, rings=6)
    for i in (-1, 0, 1): B(p, '#d89a4a', i*.1, .155 - abs(i)*.012, 0, .03, .014, .34 - abs(i)*.08, 0)
    out.append(p)

    # festival booth: a table with a cloth, four poles and a striped roof ('c')
    p = Part('booth')
    B(p, '#e8d8b0', 0, .5, 0, 2.2, 1, .9, .05)
    for sx in (-1, 1):
        for sz in (-1, 1): L(p, '#f5f5f5', sx*1.05, sz*.4, [(0, .04), (2.42, .035)], n=5, caps=False)
    n = 6
    for i in range(n):
        x0, x1 = -1.25 + i*2.5/n, -1.25 + (i + 1)*2.5/n; col = 'c' if i % 2 == 0 else WHITE
        vs = [p.bm.verts.new(v) for v in ((x0, 2.4, .6), (x1, 2.4, .6), (x1, 3.0, 0), (x0, 3.0, 0), (x1, 2.4, -.6), (x0, 2.4, -.6), (x0, 2.2, .6), (x1, 2.2, .6), (x1, 2.2, -.6), (x0, 2.2, -.6))]
        fs = [p.bm.faces.new((vs[0], vs[1], vs[2], vs[3])), p.bm.faces.new((vs[3], vs[2], vs[4], vs[5])), p.bm.faces.new((vs[6], vs[7], vs[1], vs[0])), p.bm.faces.new((vs[5], vs[4], vs[8], vs[9]))]
        bmesh.ops.recalc_face_normals(p.bm, faces=fs)
        for f in fs:
            if f.normal.y < -.01 or (abs(f.normal.y) < .01 and f.normal.z*f.calc_center_median().z < 0): f.normal_flip()
        p._paint(fs, col, smooth=False)
    for sx in (-1, 1):
        vs = [p.bm.verts.new(v) for v in ((sx*1.25, 2.2, .6), (sx*1.25, 2.4, .6), (sx*1.25, 3.0, 0), (sx*1.25, 2.4, -.6), (sx*1.25, 2.2, -.6))]
        f = p.bm.faces.new(vs)
        if f.normal.x*sx < 0: f.normal_flip()
        p._paint([f], 'c', smooth=False)
    f = p.bm.faces.new([p.bm.verts.new(v) for v in ((-1.25, 2.2, .6), (1.25, 2.2, .6), (1.25, 2.2, -.6), (-1.25, 2.2, -.6))])
    if f.normal.y > 0: f.normal_flip()
    p._paint([f], '#d8d0c0', smooth=False)
    out.append(p)

    # crate of fruit
    p = Part('crate')
    B(p, '#b07a3a', 0, .2, 0, .5, .4, .5, .025)
    for y in (.1, .3):
        for sz in (-1, 1): B(p, '#c89050', 0, y, sz*.252, .5, .1, .012, 0)
    for (x, z, col) in ((-.1, 0, '#d03030'), (.1, .05, '#e0a020'), (0, -.12, '#50a030'), (.12, -.1, '#d03030'), (-.12, .13, '#e0a020')):
        S(p, col, x, .42, z, .1, seg=7, rings=4)
    out.append(p)

    # sack tied at the top
    p = Part('bag')
    L(p, '#d8c090', 0, 0, [(0, .2), (.06, .28), (.2, .3), (.34, .22), (.41, .09), (.44, .08), (.5, .13)], n=9)
    L(p, '#b89a60', 0, 0, [(.405, .1), (.445, .1)], n=6, caps=False)
    out.append(p)

    # road sign on a post
    p = Part('sign')
    L(p, '#8a8a8a', 0, 0, [(0, .06), (1.9, .045)], n=5)
    B(p, GOLD, 0, 1.9, .03, 1.2, .7, .06, .05)
    B(p, '#222222', 0, 1.9, .064, .9, .1, .012, 0)
    out.append(p)

    # woven basket with a rim and two handles
    p = Part('basket')
    L(p, '#c89a5a', 0, 0, [(0, .33), (.06, .36), (.48, .45), (.5, .47), (.5, .41), (.12, .31)], n=10, caps=False)
    paint_where(p, lambda c, f: c.y < .47 and abs(f.normal.y) < .6 and (int(c.y/.1) + int((math.atan2(c.z, c.x) + 4)*3.2)) % 2 == 0 and math.hypot(c.x, c.z) > .34, '#b98848')
    L(p, '#8a6a3a', 0, 0, [(.47, .48), (.53, .48)], n=10, caps=False)
    p.cyl(.33, .02, 0, .12, 0, '#7a5a30', seg=10)
    for sd in (-1, 1): p.ring(.1, .02, sd*.47, .5, 0, '#8a6a3a', rot=(0, PI/2, 0), seg=6, sides=3, a0=0, a1=PI)
    out.append(p)

    # marker flag for the parade route
    p = Part('flag')
    L(p, '#dddddd', 0, 0, [(0, .05), (3.0, .035)], n=5)
    S(p, GOLD, 0, 3.03, 0, .06, seg=5, rings=3)
    xs = [.03, .3, .6, .9]; rows = []
    for y in (2.3, 2.6, 2.9):
        rows.append([(x, y, math.sin(x*6)*.05*x) for x in xs])
    for side in (1, -1):
        vs = [[p.bm.verts.new((g[0], g[1], g[2] + side*.006)) for g in row] for row in rows]
        for j in range(2):
            for i in range(3):
                q = (vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]); f = p.bm.faces.new(q if side > 0 else tuple(reversed(q))); p._paint([f], RED)
    out.append(p)

    # a big gear lying... standing on the ground: hub, ring and eight teeth
    p = Part('gear')
    p.cyl(.5, .2, 0, .5, 0, '#9a9aa0', seg=12)
    p.cyl(.2, .26, 0, .5, 0, '#7a7a82', seg=8)
    for i in range(8):
        a = i/8*math.tau; B(p, '#9a9aa0', math.cos(a)*.57, .5, math.sin(a)*.57, .22, .2, .2, 0, rot=(0, -a, 0))
    out.append(p)

    # one sneaker
    p = Part('shoe')
    p.loft([(0, .066, .15, 3, 0, 0), (.04, .07, .155, 3, 0, 0)], WHITE, n=8)
    p.hull([(-.15, .05, .03, .12, 2.6), (-.06, .06, .03, .13, 2.6), (.03, .062, .03, .1, 2.6), (.11, .06, .03, .08, 2.4), (.15, .04, .03, .06, 2.2)], '#3a8ae0', n=8)
    B(p, WHITE, 0, .1, .04, .05, .012, .08, 0, rot=(.35, 0, 0))
    out.append(p)

    # parade float: a skirted wagon, white trim, a gold ball on top, four wheels
    p = Part('float')
    B(p, RED, 0, .6, 0, 2.4, .7, 4, .12)
    B(p, WHITE, 0, 1, 0, 2.5, .12, 4.1, .05)
    S(p, GOLD, 0, 1.7, 0, .7, seg=10, rings=6)
    L(p, WHITE, 0, 0, [(1.05, .5), (1.2, .32)], n=10, caps=False)
    for sx in (-1, 1):
        for sz in (-1, 1): p.cyl(.3, .3, sx*1.1, .3, sz*1.2, '#222222', seg=8, rot=(0, 0, PI/2))
    for i in range(4):
        for sx in (-1, 1): S(p, GOLD if i % 2 else '#3a8ae0', sx*1.2, .92, -1.5 + i*1.0, .2, sx=.25, seg=5, rings=3)
    out.append(p)
    return out


# ---------------------------------------------------------------------------------------------------------------- treasures and game shop bits
def finds():
    out = []
    # golden buckeye: a round nut with its pale spot and a leaf
    p = Part('h_buckeye')
    S(p, GOLD, 0, 0, 0, .26, sy=.92, seg=12, rings=8)
    paint_where(p, lambda c, f: c.z > .15 and c.y > -.08 and math.hypot(c.x, c.y - .05) < .15, '#fff2b0')
    p.tube([(0, .22, 0), (.03, .3, 0)], .018, '#7a5230', sides=4)
    S(p, '#4a9a3a', .12, .3, 0, .1, sx=1, sy=.22, sz=.5, seg=6, rings=4)
    out.append(p)

    # silver star: a plump five-pointed star
    p = Part('h_star')
    n = 5; R, r, d = .34, .15, .09
    front, back = p.bm.verts.new((0, 0, d)), p.bm.verts.new((0, 0, -d))
    ring = [p.bm.verts.new((math.sin(i*PI/n)*(R if i % 2 == 0 else r), math.cos(i*PI/n)*(R if i % 2 == 0 else r), 0)) for i in range(n*2)]
    for i in range(n*2):
        j = (i + 1) % (n*2)
        for (c, flip) in ((front, False), (back, True)):
            f = p.bm.faces.new((c, ring[j], ring[i]) if flip else (c, ring[i], ring[j]))
            if f.normal.z*(c.co.z) < 0: f.normal_flip()
            p._paint([f], '#e8f0fa' if (i % 2 == 0) != flip else '#cfd8e6', smooth=False)
    out.append(p)

    # one of Toby's toy mice
    p = Part('h_mouse')
    p.hull([(-.28, .04, -.04, .04, 2), (-.2, .15, -.13, .13, 2), (0, .2, -.16, .16, 2), (.16, .15, -.13, .12, 2), (.28, .06, -.06, .05, 2), (.32, .02, -.03, .01, 2)], '#9aa0aa', n=9)
    for sd in (-1, 1): S(p, '#f2a8c0', sd*.1, .14, .17, .075, sz=.4, seg=7, rings=5)
    S(p, '#222222', 0, -.01, .325, .035, seg=5, rings=3)
    for sd in (-1, 1): S(p, '#222222', sd*.06, .06, .25, .02, seg=4, rings=3)
    p.tube([(0, 0, -.27), (.05, .02, -.4), (-.03, .06, -.52), (0, .12, -.6)], [.02, .018, .015, .01], '#ff8a3a', sides=4)
    B(p, RED, 0, .15, 0, .3, .04, .06, .012)
    out.append(p)

    # blue gem: a cut stone (flat faces on purpose)
    p = Part('h_gem')
    n = 8; top = [p.bm.verts.new((math.cos(i/n*math.tau)*.17, .14, math.sin(i/n*math.tau)*.17)) for i in range(n)]
    mid = [p.bm.verts.new((math.cos((i + .5)/n*math.tau)*.3, .02, math.sin((i + .5)/n*math.tau)*.3)) for i in range(n)]
    tip = p.bm.verts.new((0, -.3, 0)); fs = [p.bm.faces.new(list(reversed(top)))]
    for i in range(n):
        j = (i + 1) % n
        fs += [p.bm.faces.new((top[i], top[j], mid[i])), p.bm.faces.new((mid[i], top[j], mid[j])), p.bm.faces.new((mid[i], mid[j], tip))]
    bmesh.ops.recalc_face_normals(p.bm, faces=fs)
    for k, f in enumerate(fs): p._paint([f], ('#8fd0ff', '#4aa8ff', '#2f7ad8', '#6abcff')[0 if k == 0 else 1 + (k % 3)], smooth=False)
    out.append(p)

    # rainbow marbles
    p = Part('h_marble')                                   # a little drawstring bag with marbles spilling out
    p.loft([(-.24, .1, .1), (-.2, .17, .16), (-.08, .19, .18), (.04, .13, .12), (.08, .07, .07), (.1, .1, .1), (.14, .12, .12)], '#3a6ab0', n=8)
    p.ring(.075, .018, 0, .085, 0, GOLD, rot=(PI/2, 0, 0), seg=8, sides=4)
    for (x, y, z, r, col) in ((.22, -.17, .1, .075, '#ff6ad0'), (.08, -.18, .22, .07, '#6ad0ff'), (-.16, -.185, .17, .065, '#ffe36a'), (.24, -.185, -.08, .065, '#7ae08a'), (0, .15, 0, .06, '#ff8a3a')):
        S(p, col, x, y, z, r, seg=7, rings=4)
    out.append(p)

    # a die with rounded corners (unit size: the game stretches it), pips in the family colours
    p = Part('die')
    p.box(1, 1, 1, 0, 0, 0, WHITE, bevel=.1, seg=2)
    def pips(pts, col, axis, sgn):
        for (u, v) in pts:
            pos = {'z': (u, v, sgn*.5), 'x': (sgn*.5, v, u), 'y': (u, sgn*.5, v)}[axis]
            sc = {'z': (1, 1, .3), 'x': (.3, 1, 1), 'y': (1, .3, 1)}[axis]
            p.sph(.09, pos[0], pos[1], pos[2], col, sx=sc[0], sy=sc[1], sz=sc[2], seg=8, rings=2)
    five = [(0, 0), (-.27, .27), (.27, -.27), (-.27, -.27), (.27, .27)]; three = [(0, 0), (-.27, .27), (.27, -.27)]
    pips(five, RED, 'z', 1); pips(five, '#2f5ad0', 'z', -1); pips(three, '#222222', 'x', 1); pips(three, '#222222', 'x', -1); pips(three, '#1f8a4a', 'y', 1)
    out.append(p)

    # a hammer
    p = Part('tool')
    p.tube([(0, -.25, 0), (0, 0, 0), (0, .24, 0)], [.045, .036, .04], '#8a5a2a', sides=6)
    B(p, '#8a8e96', .03, .28, 0, .2, .13, .13, .03)
    p.tube([(-.07, .28, 0), (-.16, .3, 0), (-.2, .24, 0)], [.05, .04, .015], '#8a8e96', sides=5)
    out.append(p)
    return out


def main():
    parts = green() + street() + park() + home() + things() + finds()
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'town.js')
    tris = write_js(path, 'town', parts, angle={'tree': 85, 'bush': 85, 'log': 70})
    tot = 0
    for pt in parts:
        xs = [v.co.x for v in pt.bm.verts]; ys = [v.co.y for v in pt.bm.verts]; zs = [v.co.z for v in pt.bm.verts]
        v = tris[pt.name]; tot += v
        print('%-10s %5d tris  x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f%s' % (pt.name, v, min(xs), max(xs), min(ys), max(ys), min(zs), max(zs), '   <-- over 400' if v > (600 if pt.name == 'tree' else 400) else ''))
    print('wrote', path, os.path.getsize(path), 'bytes,', tot, 'triangles in', len(parts), 'props')


main()
