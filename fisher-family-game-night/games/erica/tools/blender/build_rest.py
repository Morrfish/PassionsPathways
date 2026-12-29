"""Build the rest of the smooth models for Erica: Hometown Hero: the van, truck, tractor and bus, the last few town
props (dock, backstop, bases, garden bed, game boxes, tire, TV, clue, the weather and trouble effects), and the small
parts of the town buildings (windows, doors, porch posts, chimneys, awnings, the water tower and the silo top).

Run:  blender -b -P tools/blender/build_rest.py -- <game folder>
Writes <game folder>/models/rest.js, which index.html loads before js/gfx.js.

Everything stands exactly where the old code-built shape stood: y up from the ground, front toward +z, the same
origin and the same reach, because the game works out what is solid from the shapes. Things longer than 15 m are built
at half size (the bus, the dock) or smaller (the tornado, one sixth) and the game stretches them back.
Parts whose name starts with 'u_' are unit pieces (1 wide, 1 high) that the game stretches to fit: their frames are
made so that they keep their thickness (see GB.prototype.fit in js/gfx.js).
The game still holds the old code-built version of every one and uses it if this file is missing (or with ?blocky=1).
"""
import bpy, bmesh, sys, os, math
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'

WOOD, WD = '#a87848', '#7a5230'
WHITE, STEEL, DARK, IRON, GOLD = '#f6f6f6', '#b0b4b8', '#2a2a2e', '#3a3a40', '#f2c400'
TIRE, HUB, GLASS = '#1f1f22', '#b8b8bc', '#4a6a8a'
RED, BLUE = '#ba0c2f', '#2f5ad0'


def B(p, role, x, y, z, sx, sy, sz, bev=.025, seg=1, rot=None):
    p.box(sx, sy, sz, x, y, z, role, bevel=0 if bev <= .012 else bev, seg=seg, rot=rot); return p


def L(p, role, x, z, secs, n=8, caps=True):
    p.loft([(y, r, r, 2, x, z) for (y, r) in secs], role, n=n, caps=caps); return p


def S(p, role, x, y, z, r, sx=1, sy=1, sz=1, seg=6, rings=4):
    p.sph(r, x, y, z, role, sx=sx, sy=sy, sz=sz, seg=seg, rings=rings); return p


def wheel(p, x, r, z, w, hub=HUB, seg=12, side=None):
    """A tyre standing on the ground at (x, z), axle along x, with a hub cap on the outer side."""
    sd = side if side is not None else (1 if x > 0 else -1)
    p.cyl(r, w, x, r, z, TIRE, seg=seg, rot=(0, 0, PI/2))
    p.cyl(r*.56, .03, x + sd*(w/2 + .012), r, z, hub, seg=8, rot=(0, 0, PI/2))


def quad(p, role, a, b, c, d, flip_to=None):
    """A flat four-cornered sheet; flip_to is a point the face should look toward."""
    vs = [p.bm.verts.new(v) for v in (a, b, c, d)]; f = p.bm.faces.new(vs); f.normal_update()
    if flip_to is not None and f.normal.dot(Vector(flip_to) - f.calc_center_median()) < 0: f.normal_flip()
    p._paint([f], role, smooth=False); return p


# ---------------------------------------------------------------- vehicles
def vehicles():
    out = []
    # the family van: 1.8 wide, 4.4 long, 1.75 high (must not grow: it has to fit the garage door)
    p = Part('van'); body = '#b9bec6'
    p.hull([(-2.2, .78, .52, 1.06, 5), (-2.08, .9, .4, 1.12, 6), (1.95, .9, .4, 1.12, 6), (2.14, .86, .44, 1.04, 5), (2.2, .78, .5, .98, 5)], body, n=16)
    p.hull([(-2.18, .76, 1.02, 1.5, 5), (-2.0, .85, 1.0, 1.7, 6), (.55, .85, 1.0, 1.72, 6), (1.0, .84, 1.0, 1.62, 6), (1.55, .8, 1.0, 1.2, 5), (1.9, .78, 1.0, 1.1, 4)], body, n=16)
    quad(p, GLASS, (-.72, 1.16, 1.585), (.72, 1.16, 1.585), (.72, 1.6, 1.035), (-.72, 1.6, 1.035), flip_to=(0, 3, 3))
    for sd in (-1, 1):
        for (z0, z1) in ((-1.85, -.75), (-.65, .3)): quad(p, GLASS, (sd*.862, 1.2, z0), (sd*.862, 1.2, z1), (sd*.852, 1.62, z1), (sd*.852, 1.62, z0), flip_to=(sd*3, 1.4, 0))
        quad(p, GLASS, (sd*.86, 1.2, .4), (sd*.845, 1.2, 1.25), (sd*.85, 1.56, .78), (sd*.855, 1.62, .4), flip_to=(sd*3, 1.4, 0))
        B(p, '#fff2a8', sd*.6, .82, 2.185, .36, .15, .06, 0); B(p, '#c03030', sd*.66, .86, -2.185, .26, .2, .06, 0)
        B(p, IRON, sd*.92, 1.2, 1.2, .1, .1, .06, 0); B(p, '#8a9098', sd*.905, 1.0, -.2, .02, .03, .14, 0)
        for z in (1.4, -1.4): wheel(p, sd*.9, .36, z, .28)
    quad(p, GLASS, (-.66, 1.22, -2.165), (.66, 1.22, -2.165), (.62, 1.48, -2.185), (-.62, 1.48, -2.185), flip_to=(0, 1.3, -5))
    B(p, IRON, 0, .5, 2.16, 1.5, .14, .1, 0); B(p, IRON, 0, .5, -2.16, 1.5, .14, .1, 0); B(p, DARK, 0, .7, 2.2, .7, .1, .03, 0)
    out.append(p)

    # the pickup truck: 1.8 wide, 4.6 long
    p = Part('pickup'); body, dk = '#c8281e', '#8a1a14'
    p.hull([(-2.3, .8, .5, 1.02, 5), (-2.2, .9, .45, 1.06, 6), (2.0, .9, .45, 1.06, 6), (2.22, .86, .48, 1.0, 5), (2.3, .78, .52, .96, 5)], body, n=16)
    p.hull([(-.3, .8, 1.0, 1.5, 5), (-.12, .825, 1.0, 1.66, 6), (.75, .825, 1.0, 1.68, 6), (1.3, .8, 1.0, 1.1, 5)], body, n=14)
    quad(p, GLASS, (-.7, 1.14, 1.275), (.7, 1.14, 1.275), (.7, 1.6, .845), (-.7, 1.6, .845), flip_to=(0, 3, 3))
    quad(p, GLASS, (-.68, 1.16, -.275), (.68, 1.16, -.275), (.68, 1.56, -.2), (-.68, 1.56, -.2), flip_to=(0, 1.3, -5))
    for sd in (-1, 1):
        quad(p, GLASS, (sd*.832, 1.16, -.05), (sd*.826, 1.16, 1.05), (sd*.83, 1.6, .66), (sd*.832, 1.6, -.05), flip_to=(sd*3, 1.4, 0))
        B(p, body, sd*.84, 1.12, -1.3, .1, .2, 1.96, .03); B(p, IRON, sd*.9, 1.16, 1.0, .1, .09, .06, 0)
        S(p, '#fff2a8', sd*.62, .9, 2.25, .13, sz=.5, seg=8, rings=5); B(p, '#c03030', sd*.74, .86, -2.29, .16, .22, .05, 0)
        for z in (1.45, -1.45): wheel(p, sd*.9, .4, z, .28)
    B(p, body, 0, 1.12, -2.25, 1.78, .2, .1, 0); B(p, dk, 0, 1.07, -1.28, 1.6, .04, 1.86, 0)
    B(p, '#d8d8d8', 0, .62, 2.3, 1.7, .2, .08, .03); B(p, '#d8d8d8', 0, .6, -2.3, 1.7, .16, .06, 0); B(p, IRON, 0, .86, 2.29, .78, .16, .04, 0)
    out.append(p)

    # the tractor: green, big wheels at the back
    p = Part('tractor'); g, gd = '#2f8a2f', '#1f5a1f'
    p.hull([(-.3, .44, .82, 1.5, 5), (1.2, .45, .8, 1.5, 5), (1.62, .42, .82, 1.46, 5), (1.72, .36, .88, 1.4, 4)], g, n=14)
    p.hull([(-1.3, .6, .95, 1.4, 5), (-1.2, .65, .95, 1.45, 5), (-.2, .65, .95, 1.45, 5), (-.1, .6, .98, 1.4, 5)], g, n=12)
    B(p, g, 0, 2.4, -.7, 1.3, .12, 1.3, .05)
    for (x, z) in ((-.6, -1.25), (.6, -1.25), (-.6, -.15), (.6, -.15)): p.tube([(x, 1.42, z), (x, 2.36, z)], .04, gd, sides=6)
    quad(p, '#9fd4ee', (-.55, 1.5, -.15), (.55, 1.5, -.15), (.55, 2.3, -.15), (-.55, 2.3, -.15), flip_to=(0, 2, 3))
    quad(p, '#9fd4ee', (-.55, 1.5, -.151), (.55, 1.5, -.151), (.55, 2.3, -.151), (-.55, 2.3, -.151), flip_to=(0, 2, -3))
    B(p, GOLD, 0, 1.15, 1.725, .62, .36, .03, 0); B(p, '#fff2a8', -.25, 1.38, 1.71, .14, .1, .04, 0); B(p, '#fff2a8', .25, 1.38, 1.71, .14, .1, .04, 0)
    L(p, '#333333', .3, 1.2, [(1.48, .05), (2.2, .05), (2.24, .075), (2.3, .075)], n=6)
    B(p, IRON, 0, 1.55, -.9, .5, .12, .46, 0); B(p, IRON, 0, 1.82, -1.12, .5, .5, .1, 0)                 # the seat
    p.tube([(0, 1.45, -.2), (0, 1.86, -.42)], .025, IRON, sides=5); p.ring(.17, .022, 0, 1.87, -.43, IRON, rot=(-1.05, 0, 0), seg=10, sides=4)
    for sd in (-1, 1):
        p.ring(.92, .05, sd*.85, .85, -.75, g, rot=(0, PI/2, 0), seg=6, sides=4, a0=.25, a1=PI - .25)     # a fender arc over the big wheel
        wheel(p, sd*.85, .85, -.75, .45, hub=GOLD, seg=14); wheel(p, sd*.7, .5, 1.3, .3, hub=GOLD, seg=12)
    B(p, IRON, 0, .52, 1.3, 1.2, .1, .1, 0); B(p, IRON, 0, .86, -.75, 1.3, .12, .12, 0)
    out.append(p)

    # the school bus, at half size (the game doubles it): 2.3 wide, 8.5 long
    p = Part('bus'); y, k = '#f2b400', '#222222'
    h = lambda *a: [(z/2, w/2, y0/2, y1/2, pw) for (z, w, y0, y1, pw) in a]
    p.hull(h((-4.3, 1.06, .62, 2.5, 6), (-4.2, 1.15, .5, 2.6, 8), (3.0, 1.15, .5, 2.6, 8), (3.1, 1.1, .5, 2.52, 6)), y, n=16)
    p.hull(h((2.9, 1.1, .5, 1.6, 6), (4.0, 1.1, .5, 1.58, 6), (4.2, 1.0, .58, 1.48, 5)), y, n=14)
    B(p, k, 0, .6, -.3, 1.166, .05, 3.66, 0)
    quad(p, GLASS, (-.5, .83, 1.556), (.5, .83, 1.556), (.5, 1.22, 1.556), (-.5, 1.22, 1.556), flip_to=(0, 1, 5))
    quad(p, GLASS, (-.42, .86, -2.153), (.42, .86, -2.153), (.42, 1.18, -2.153), (-.42, 1.18, -2.153), flip_to=(0, 1, -5))
    for sd in (-1, 1):
        for i in range(5):
            z = (2.2 - i*1.3)/2; quad(p, GLASS, (sd*.5785, .87, z - .26), (sd*.5785, .87, z + .26), (sd*.5785, 1.19, z + .26), (sd*.5785, 1.19, z - .26), flip_to=(sd*3, 1, 0))
        B(p, '#d03030', sd*.4, 1.245, 1.555, .11, .07, .02, 0); B(p, '#fff2a8', sd*.36, .56, 2.09, .16, .1, .03, 0); B(p, '#c03030', sd*.42, .5, -2.152, .12, .1, .02, 0)
        B(p, k, sd*.6, .9, 1.5, .08, .12, .03, 0)
        for z in (1.5, -1.4): wheel(p, sd*.55, .25, z, .175, seg=12)
    B(p, k, 0, .3, 2.09, 1.0, .08, .05, 0); B(p, k, 0, .3, -2.15, 1.1, .08, .04, 0); B(p, k, 0, .5, 2.105, .5, .14, .02, 0)
    B(p, '#d03030', .62, .75, 1.2, .02, .16, .16, 0)                                                        # the little stop sign
    out.append(p)
    return out


# ---------------------------------------------------------------- the last town props
def props():
    out = []
    # the swimming dock, half size: planks on four posts, with a little ladder
    p = Part('dock')
    for i in range(8): B(p, WOOD if i % 2 else '#b0814e', 0, .075, -1.75 + i*.5, 2, .1, .49, .012)
    for (x, z) in ((-.9, -1.8), (.9, -1.8), (-.9, 1.8), (.9, 1.8)): L(p, WD, x, z, [(-.4, .075), (.16, .075), (.19, .09), (.21, .06)], n=6)
    for x in (.5, .8): p.tube([(x, -.2, -1.86), (x, .5, -1.86), (x, .6, -1.8), (x, .6, -1.7)], .02, '#c0c4c8', sides=5)      # the ladder rails
    for yy in (-.1, .05): p.tube([(.5, yy, -1.86), (.8, yy, -1.86)], .015, '#c0c4c8', sides=4)
    out.append(p)

    # the ball field backstop: three framed fence panels (centre one across, a wing each side), origin at the middle of the centre panel
    p = Part('backstop'); gy, gl = '#6a7078', '#8a9098'
    def panel(cx, cz, w, ang):
        dx, dz = math.cos(ang), math.sin(ang)                      # the panel runs along (dx, dz)
        def at(x, y, z=0): return Vector((cx + dx*x - dz*z, y, cz + dz*x + dx*z))
        for x in (-w/2, w/2): p.tube([at(x, 0), at(x, 3.6)], .06, gl, sides=5)
        for yy in (.12, 1.8, 3.56): p.tube([at(-w/2, yy), at(w/2, yy)], .04, gl, sides=4)
        quad(p, gy, at(-w/2, .12, .01), at(w/2, .12, .01), at(w/2, 3.56, .01), at(-w/2, 3.56, .01), flip_to=at(0, 1.8, 5))
        quad(p, gy, at(-w/2, .12, -.01), at(w/2, .12, -.01), at(w/2, 3.56, -.01), at(-w/2, 3.56, -.01), flip_to=at(0, 1.8, -5))
    panel(0, 0, 8, 0); panel(-4.6, -1.4, 3, PI/2 + .5); panel(4.6, -1.4, 3, PI/2 - .5)
    out.append(p)

    p = Part('base'); p.loft([(.06, .28, .28, 6), (.1, .3, .3, 6), (.13, .27, .27, 6), (.14, .2, .2, 6)], WHITE, n=12); out.append(p)

    # the flower garden bed: mounded soil in a white timber border with corner posts
    p = Part('gardenbed')
    p.loft([(0, 3, 3, 12), (.2, 3, 3, 12), (.28, 2.2, 2.2, 8)], '#6a4424', n=12)
    for (x, z, sx, sz) in ((-3, 0, .12, 6), (3, 0, .12, 6), (0, -3, 6, .12), (0, 3, 6, .12)): B(p, WHITE, x, .45, z, sx, .12, sz, 0)
    for x in (-3, 3):
        for z in (-3, 3): L(p, WHITE, x, z, [(.2, .09), (.54, .09), (.6, .05)], n=5)
        for z in (-1.5, 1.5): B(p, WHITE, x, .3, z, .1, .3, .1, 0); B(p, WHITE, z, .3, x, .1, .3, .1, 0)
    out.append(p)

    # a board game box (role c = lid colour), a card, and the pile of games with a big die that marks the game stand
    def gamebox(p, x, y, z, sx, sy, sz, col, rot=0, label=True):
        r = (0, rot, 0)
        p.box(sx, sy, sz, x, y, z, col, rot=r, bevel=.015, seg=1); p.box(sx + .012, sy*.3, sz + .012, x, y, z, GOLD, rot=r, bevel=0)
        if label: p.box(sx*.5, .012, sz*.46, x, y + sy/2 + .002, z, WHITE, rot=r, bevel=0)
    p = Part('gamebox'); gamebox(p, 0, 0, 0, .62, .2, .44, 'c'); S(p, RED, -.06, .112, 0, .05, sy=.2, seg=6, rings=3); S(p, '#1f8a4a', .07, .112, .03, .04, sy=.2, seg=6, rings=3); out.append(p)
    p = Part('card'); B(p, WHITE, 0, 0, 0, .5, .64, .04, .02); B(p, RED, 0, .16, .022, .4, .12, .012, 0); B(p, BLUE, 0, -.06, .022, .4, .2, .012, 0)
    p.star(.07, .03, .012, 0, -.06, .03, GOLD); B(p, RED, 0, .16, -.022, .4, .12, .012, 0); B(p, BLUE, 0, -.06, -.022, .4, .2, .012, 0); out.append(p)
    p = Part('gamepile')
    p.box(.6, .6, .6, 0, .3, 0, WHITE, bevel=.06, seg=1)
    for (dx, dy) in ((0, 0), (-.17, .17), (.17, -.17)):
        p.cyl(.055, .012, dx, .3 + dy, .301, RED, seg=6, rot=(PI/2, 0, 0)); p.cyl(.055, .012, dx, .3 + dy, -.301, BLUE, seg=6, rot=(PI/2, 0, 0))
        p.cyl(.055, .012, .301, .3 + dy, dx, '#222222', seg=6, rot=(0, 0, PI/2)); p.cyl(.055, .012, -.301, .3 + dy, dx, '#222222', seg=6, rot=(0, 0, PI/2))
    gamebox(p, -.1, .68, 0, .5, .14, .36, BLUE, .2); gamebox(p, -.05, .82, 0, .46, .12, .34, GOLD, -.25, False); gamebox(p, -.1, .95, 0, .42, .12, .3, '#3a8a5a', .1)
    out.append(p)

    # a plank one unit long (the trophy shelf board; the game stretches it) and a shelf leg
    p = Part('plank'); p.box(1, .08, .5, 0, 0, 0, '#8a5a2a', bevel=.02, seg=1); out.append(p)
    p = Part('shelfleg'); L(p, '#6a4420', 0, 0, [(0, .05), (.05, .035), (.24, .035), (.3, .05)], n=6); out.append(p)

    # the flat bus tyre, lying on the ground
    p = Part('tire')
    p.ring(.34, .14, 0, .14, 0, TIRE, rot=(PI/2, 0, 0), seg=14, sides=7); p.cyl(.22, .1, 0, .14, 0, HUB, seg=10); p.cyl(.08, .14, 0, .14, 0, IRON, seg=6)
    out.append(p)

    # the TV that gets carried: a flat screen on a foot
    p = Part('tv')
    B(p, '#222226', 0, .5, 0, 1.1, .65, .08, .03); quad(p, '#3a6ab0', (-.5, .225, .0405), (.5, .225, .0405), (.5, .775, .0405), (-.5, .775, .0405), flip_to=(0, .5, 5))
    quad(p, '#6a9ad8', (-.5, .6, .041), (-.1, .775, .041), (-.5, .775, .041), (-.5, .7, .041), flip_to=(0, .5, 5))
    B(p, '#222226', 0, .13, 0, .1, .16, .06, 0); p.loft([(0, .22, .11, 4), (.04, .2, .09, 4), (.06, .08, .05, 4)], '#222226', n=10)
    out.append(p)

    # a clue: a magnifying glass with a glowing green lens, standing on its handle
    p = Part('clue')
    p.ring(.19, .03, 0, .36, 0, WHITE, seg=14, sides=5); p.cyl(.18, .025, 0, .36, 0, '#60f080', seg=14, rot=(PI/2, 0, 0))
    p.tube([(.12, .22, 0), (.26, .06, 0)], [.035, .04], '#8a5a2a', sides=6); out.append(p)

    # trouble: a leaking pipe, smoke, the mud hole, the tornado (one fifth size)
    p = Part('leak')
    L(p, '#8a9098', 0, 0, [(0, .06), (.36, .06), (.37, .085), (.42, .085)], n=8)
    p.loft([(.4, .05, .05), (.9, .16, .16), (1.25, .34, .34), (1.4, .5, .5)], '#5ab8f0', n=10, caps=False)
    p.loft([(1.4, .5, .5), (1.32, .58, .58), (1.0, .66, .66)], '#8fd0f5', n=10, caps=False)
    p.loft([(0, 1.3, 1.3, 2.4), (.03, 1.22, 1.22, 2.4), (.045, .7, .7)], '#5ab8f0', n=14)
    out.append(p)
    p = Part('smoke')
    p.cluster([(0, .5, 0, .36, '#555555'), (.2, .9, 0, .31, '#777777'), (-.15, 1.2, .1, .29, '#666666'), (.12, 1.55, -.05, .34, '#8a8a8a'), (-.1, 1.9, .05, .26, '#9a9a9a')], seg=8, rings=5)
    out.append(p)
    p = Part('mud')
    ring = []
    n = 18
    c = p.bm.verts.new((0, .07, 0))
    inner = [p.bm.verts.new((math.cos(i/n*math.tau)*2.3*(1 + .1*math.sin(i*2.3)), .065, math.sin(i/n*math.tau)*2.3*(1 + .1*math.sin(i*2.3)))) for i in range(n)]
    outer = [p.bm.verts.new((math.cos(i/n*math.tau)*3.3*(1 + .05*math.sin(i*1.7 + 1)), 0.005, math.sin(i/n*math.tau)*3.3*(1 + .05*math.sin(i*1.7 + 1)))) for i in range(n)]
    fs = []
    for i in range(n):
        j = (i + 1) % n; fs.append(p.bm.faces.new((c, inner[j], inner[i]))); fs.append(p.bm.faces.new((inner[i], inner[j], outer[j], outer[i])))
    bmesh.ops.recalc_face_normals(p.bm, faces=fs)
    for f in fs:
        if f.normal.y < 0: f.normal_flip()
    p._paint(fs, '#5a3c1e')
    for (x, z, r) in ((1.4, .6, .5), (-1.2, -1, .6), (.3, -1.7, .45), (-.4, 1.5, .4)): p.dome(r, x, .04, z, '#6a4826', sy=.3, seg=8, rings=6)
    out.append(p)
    p = Part('tornado')                                    # one sixth size
    secs = []
    for i in range(10):
        t = i/9.0; r = (1.5 + 15.4*t**1.25)/6; secs.append((t*38/6, r, r, 2, math.sin(i*1.3)*i*.35/6, math.cos(i*1.7)*i*.35/6))
    for i in range(9): p.loft(secs[i:i + 2], '#4a5458' if i % 2 else '#5a666a', n=10, caps=(i == 8))
    out.append(p)
    return out


# ---------------------------------------------------------------- small parts of the town buildings
def rect(p, role, axis, c, a0, a1, b0, b1, toward):
    """A flat rectangle at `c` along `axis` ('x', 'y' or 'z'), spanning the other two axes in x-y-z order."""
    if axis == 'z': pts = [(a0, b0, c), (a1, b0, c), (a1, b1, c), (a0, b1, c)]
    elif axis == 'x': pts = [(c, a0, b0), (c, a1, b0), (c, a1, b1), (c, a0, b1)]
    else: pts = [(a0, c, b0), (a1, c, b0), (a1, c, b1), (a0, c, b1)]
    return quad(p, role, *pts, flip_to=toward)


def town_parts():
    out = []; FAR = 50
    # a window frame for an opening one unit wide and high (the game stretches the middle and keeps the frame's thickness):
    # casing, a cross of glazing bars and a sill, in no more triangles than the two boxes it replaces (a town has hundreds). The glass is its own part (it fades with x-ray).
    p = Part('u_win'); W = WHITE; zf, zb = .045, -.03
    rect(p, W, 'z', zf, -.6, .6, .5, .6, (0, 0, FAR)); rect(p, W, 'z', zf, -.6, .6, -.6, -.5, (0, 0, FAR)); rect(p, W, 'z', zf, -.6, -.5, -.5, .5, (0, 0, FAR)); rect(p, W, 'z', zf, .5, .6, -.5, .5, (0, 0, FAR))
    rect(p, W, 'y', .6, -.6, .6, zb, zf, (0, FAR, 0)); rect(p, W, 'x', -.6, -.6, .6, zb, zf, (-FAR, 0, 0)); rect(p, W, 'x', .6, -.6, .6, zb, zf, (FAR, 0, 0))
    rect(p, W, 'z', .03, -.02, .02, -.5, .5, (0, 0, FAR)); rect(p, W, 'z', .03, -.5, .5, -.02, .02, (0, 0, FAR))
    rect(p, W, 'z', .068, -.66, .66, -.66, -.6, (0, 0, FAR)); rect(p, W, 'y', -.6, -.66, .66, zb, .068, (0, FAR, 0))
    out.append(p)
    p = Part('u_glass'); rect(p, '#3f5f80', 'z', .012, -.5, .5, -.5, .5, (0, 0, FAR)); out.append(p)
    # a shop window: plate glass, a slim frame, a stone sill
    p = Part('u_shopwin'); zf = .05
    for (x0, x1, y0, y1) in ((-.56, .56, .5, .56), (-.56, .56, -.56, -.5), (-.56, -.5, -.5, .5), (.5, .56, -.5, .5)): rect(p, W, 'z', zf, x0, x1, y0, y1, (0, 0, FAR))
    rect(p, W, 'y', .56, -.56, .56, zb, zf, (0, FAR, 0)); rect(p, W, 'x', -.56, -.56, .56, zb, zf, (-FAR, 0, 0)); rect(p, W, 'x', .56, -.56, .56, zb, zf, (FAR, 0, 0))
    rect(p, '#e8dcc0', 'z', .066, -.62, .62, -.66, -.5, (0, 0, FAR)); rect(p, '#e8dcc0', 'y', -.5, -.62, .62, zb, .066, (0, FAR, 0)); rect(p, '#e8dcc0', 'x', -.62, -.66, -.5, zb, .066, (-FAR, 0, 0)); rect(p, '#e8dcc0', 'x', .62, -.66, -.5, zb, .066, (FAR, 0, 0))
    out.append(p)

    # a front door for an opening one unit wide and high: role c the leaf, c2 its sunk panels, a white casing, a brass knob
    p = Part('u_door'); zf = .04
    rect(p, 'c', 'z', zf, -.5, .5, -.5, .5, (0, 0, FAR))
    rect(p, 'c2', 'z', zf + .002, -.32, .32, .06, .38, (0, 0, FAR)); rect(p, 'c2', 'z', zf + .002, -.32, .32, -.38, -.06, (0, 0, FAR))
    for (x0, x1, y0, y1) in ((-.6, .6, .5, .6), (-.6, -.5, -.5, .5), (.5, .6, -.5, .5)): rect(p, W, 'z', zf + .02, x0, x1, y0, y1, (0, 0, FAR))
    rect(p, W, 'y', .6, -.6, .6, zb, zf + .02, (0, FAR, 0)); rect(p, W, 'x', -.6, -.5, .6, zb, zf + .02, (-FAR, 0, 0)); rect(p, W, 'x', .6, -.5, .6, zb, zf + .02, (FAR, 0, 0))
    rect(p, '#d8d8d8', 'x', -.5, -.5, .5, zf, zf + .02, (FAR, 0, 0)); rect(p, '#d8d8d8', 'x', .5, -.5, .5, zf, zf + .02, (-FAR, 0, 0)); rect(p, '#d8d8d8', 'y', .5, -.5, .5, zf, zf + .02, (0, -FAR, 0))
    p.box(.05, .05, .05, .39, -.02, zf + .03, '#e8c860', bevel=0)
    out.append(p)

    # a garage door one unit wide and high: role c with darker seams (c2) and a handle
    p = Part('u_garage'); zf = .04
    rect(p, 'c', 'z', zf, -.5, .5, -.5, .5, (0, 0, FAR)); rect(p, 'c', 'y', .5, -.5, .5, zb, zf, (0, FAR, 0)); rect(p, 'c', 'x', -.5, -.5, .5, zb, zf, (-FAR, 0, 0)); rect(p, 'c', 'x', .5, -.5, .5, zb, zf, (FAR, 0, 0))
    for y in (-.2, 0, .2): rect(p, 'c2', 'z', zf + .002, -.5, .5, y - .006, y + .006, (0, 0, FAR))
    p.box(.2, .03, .04, 0, -.4, zf + .02, '#8a9098', bevel=0)
    out.append(p)

    # a porch post one unit high (role c): the shaft stretches, the base and the cap keep their size
    p = Part('u_post'); hw = .11
    for (x, z, t) in ((-1, 0, 'x'), (1, 0, 'x'), (0, -1, 'z'), (0, 1, 'z')):
        if t == 'x': rect(p, 'c', 'x', x*hw*.82, -.36, .38, -hw*.82, hw*.82, (x*FAR, 0, 0)); rect(p, 'c', 'x', x*hw*1.25, -.5, -.36, -hw*1.25, hw*1.25, (x*FAR, 0, 0)); rect(p, 'c', 'x', x*hw*1.25, .38, .5, -hw*1.25, hw*1.25, (x*FAR, 0, 0))
        else: rect(p, 'c', 'z', z*hw*.82, -hw*.82, hw*.82, -.36, .38, (0, 0, z*FAR)); rect(p, 'c', 'z', z*hw*1.25, -hw*1.25, hw*1.25, -.5, -.36, (0, 0, z*FAR)); rect(p, 'c', 'z', z*hw*1.25, -hw*1.25, hw*1.25, .38, .5, (0, 0, z*FAR))
    rect(p, 'c', 'y', -.36, -hw*1.25, hw*1.25, -hw*1.25, hw*1.25, (0, FAR, 0)); rect(p, 'c', 'y', .38, -hw*1.25, hw*1.25, -hw*1.25, hw*1.25, (0, -FAR, 0))
    out.append(p)

    # a stone cap and a clay pot for a brick chimney 0.8 square (sits on its top, origin at the top centre)
    p = Part('chimcap')
    for (x, t) in ((-1, 'x'), (1, 'x')): rect(p, '#c8c4bc', 'x', x*.47, 0, .1, -.47, .47, (x*FAR, 0, 0))
    for z in (-1, 1): rect(p, '#c8c4bc', 'z', z*.47, -.47, .47, 0, .1, (0, 0, z*FAR))
    rect(p, '#c8c4bc', 'y', .1, -.47, .47, -.47, .47, (0, FAR, 0)); rect(p, '#b0aca4', 'y', 0, -.47, .47, -.47, .47, (0, -FAR, 0))
    p.loft([(.1, .2, .2), (.34, .17, .17), (.36, .2, .2), (.4, .2, .2)], '#b0623a', n=6)
    out.append(p)

    # striped shop awnings: canvas that slopes down from the wall, with a scalloped edge. Origin: middle of the old flat one.
    def awning(name, n, sw, depth, drop, val):
        p = Part(name); x0 = -n*sw/2; zb_, zf_ = -depth/2, depth/2
        for i in range(n):
            role = 'white' if i % 2 else 'c'; a, b = x0 + i*sw, x0 + (i + 1)*sw; m = (a + b)/2
            top = [(a, .06 + drop, zb_), (b, .06 + drop, zb_), (b, .06, zf_), (a, .06, zf_)]
            quad(p, role, *top, flip_to=(m, FAR, 0)); quad(p, role, *[(x, y - .03, z) for (x, y, z) in top], flip_to=(m, -FAR, 0))
            quad(p, role, (a, .06, zf_), (b, .06, zf_), (b, .06 - val*.6, zf_ + .02), (a, .06 - val*.6, zf_ + .02), flip_to=(m, 0, FAR))
            vs = [p.bm.verts.new(v) for v in ((a, .06 - val*.6, zf_ + .02), (b, .06 - val*.6, zf_ + .02), (m, .06 - val, zf_ + .02))]; f = p.bm.faces.new(vs); f.normal_update()
            if f.normal.z < 0: f.normal_flip()
            p._paint([f], role, smooth=False)
        for sd in (-1, 1):
            vs = [p.bm.verts.new(v) for v in ((sd*x0, .06 + drop, zb_), (sd*x0, .06, zf_), (sd*x0, .06 - val*.6, zf_), (sd*x0, .06 - val*.6, zb_))]; f = p.bm.faces.new(vs); f.normal_update()
            if f.normal.x*sd*x0 < 0: f.normal_flip()
            p._paint([f], 'white' if (n % 2 == 0 and sd*x0 > 0) else 'c', smooth=False)
        return p
    out.append(awning('awning6', 6, 1.3, 1.5, .22, .42)); out.append(awning('awning9', 9, 1.4, 1.6, .2, .3))

    # the water tower, one third size: four braced legs, a riser, a round tank with a walk and a cone roof
    p = Part('watertower'); k = 1/3.0; lg, st, tk = '#9aa0a8', '#8a9098', '#e8ecf0'
    def V(x, y, z): return (x*k, y*k, z*k)
    corners = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    def leg(c, y): w = 2.4 - .25*(y/15.8); return V(c[0]*w, y, c[1]*w)
    for c in corners: p.tube([leg(c, 0), leg(c, 8), leg(c, 16)], [.3*k, .25*k, .22*k], lg, sides=5)
    for y in (5, 10):
        for i in range(4): p.tube([leg(corners[i], y), leg(corners[(i + 1) % 4], y)], .09*k, st, sides=3)
    for (y0, y1) in ((1.2, 5), (5, 10), (10, 15.4)):                                  # nothing between the legs below 1.2 m: you can still walk under the tower
        for i in range(4):
            a, b = corners[i], corners[(i + 1) % 4]; p.tube([leg(a, y0), leg(b, y1)], .05*k, st, sides=3); p.tube([leg(b, y0), leg(a, y1)], .05*k, st, sides=3)
    L(p, lg, 0, 0, [(0, .35*k), (15.6*k, .35*k)], n=6, caps=False)
    p.loft([(15.2*k, 1.0*k, 1.0*k), (15.6*k, 2.5*k, 2.5*k), (16.1*k, 3.2*k, 3.2*k)], '#d0d6dc', n=16, caps=False)
    p.loft([(16.1*k, 3.2*k, 3.2*k), (16.6*k, 3.36*k, 3.36*k), (19.8*k, 3.4*k, 3.4*k), (20.2*k, 3.3*k, 3.3*k)], tk, n=16, caps=False)
    p.loft([(20.1*k, 3.52*k, 3.52*k), (20.3*k, 3.5*k, 3.5*k), (21.0*k, 1.6*k, 1.6*k), (21.45*k, .4*k, .4*k)], '#b8c0c8', n=16)
    p.loft([(18.0*k, 3.42*k, 3.42*k), (18.6*k, 3.42*k, 3.42*k)], '#ba0c2f', n=16, caps=False)                    # a red band round the tank
    p.loft([(16.04*k, 3.8*k, 3.8*k), (16.16*k, 3.8*k, 3.8*k)], st, n=16)
    p.ring(3.78*k, .05*k, 0, 17.0*k, 0, st, rot=(PI/2, 0, 0), seg=16, sides=3)
    for i in range(8): a = i/8*math.tau + .2; p.tube([V(math.cos(a)*3.78, 16.1, math.sin(a)*3.78), V(math.cos(a)*3.78, 17.0, math.sin(a)*3.78)], .04*k, st, sides=3)
    L(p, '#ba0c2f', 0, 0, [(21.35*k, .1*k), (21.85*k, .1*k)], n=5)
    for sx in (-.22, .22): p.tube([V(sx, 1.6, 2.6), V(sx, 15.9, 2.42)], .035*k, st, sides=3)                           # a ladder up one side
    for i in range(12): p.tube([V(-.22, 1.9 + i*1.2, 2.6 - i*.016), V(.22, 1.9 + i*1.2, 2.6 - i*.016)], .03*k, st, sides=3)
    out.append(p)

    # the silo beside the barn, half size: hooped walls, a ribbed dome with a cap, a ladder
    p = Part('silo'); k = .5; wl, hp, dm = '#c8c4bc', '#a8a49c', '#a8acb4'
    p.loft([(0, 2.4*k, 2.4*k), (11*k, 2.4*k, 2.4*k)], wl, n=14, caps=False)
    for y in (1.2, 3.6, 6, 8.4, 10.8): p.loft([(y*k - .04, 2.44*k, 2.44*k), (y*k + .04, 2.44*k, 2.44*k)], hp, n=14, caps=False)
    p.loft([(11*k, 2.46*k, 2.46*k), (11.25*k, 2.4*k, 2.4*k), (11.9*k, 2.0*k, 2.0*k), (12.4*k, 1.2*k, 1.2*k), (12.66*k, .3*k, .3*k)], dm, n=14)
    L(p, hp, 0, 0, [(12.6*k, .25*k), (12.75*k, .25*k), (12.85*k, .1*k)], n=6)
    for sx in (-.2, .2): p.tube([(sx*k, 1.6*k, 2.5*k), (sx*k, 11*k, 2.5*k)], .03*k, hp, sides=3)
    for i in range(9): p.tube([(-.2*k, (2 + i*1.05)*k, 2.5*k), (.2*k, (2 + i*1.05)*k, 2.5*k)], .025*k, hp, sides=3)
    out.append(p)

    # the doors of Erica's own house: a panelled leaf hung at x = 0 (1.18 wide, 2.496 high, both faces alike) and one square of the garage door
    p = Part('homedoor'); ln, hh = 1.18, 2.496
    p.box(ln, hh, .06, ln/2, hh/2, 0, 'c', bevel=.012, seg=1)
    for z in (-1, 1):
        for (y0, y1) in ((.2, 1.05), (1.25, 2.3)): rect(p, 'c2', 'z', z*.0315, .16, ln - .16, y0, y1, (0, 0, z*FAR))
        p.sph(.05, ln - .14, hh*.46, z*.06, '#e8c860', seg=8, rings=5)
    out.append(p)
    p = Part('garageseg'); wd, hh = 1.5, 2.7
    for z in (-1, 1):
        rect(p, '#f0f0ee', 'z', z*.045, -wd/2, wd/2, 0, hh, (0, 0, z*FAR))
        for i in range(1, 4): rect(p, '#c9cdd0', 'z', z*.047, -wd/2, wd/2, hh*i/4 - .022, hh*i/4 + .022, (0, 0, z*FAR))
        for i in range(4):
            for x in (-.375, .375): rect(p, '#e4e4e2', 'z', z*.0465, x - .27, x + .27, hh*i/4 + .12, hh*(i + 1)/4 - .12, (0, 0, z*FAR))
    rect(p, '#f0f0ee', 'y', hh, -wd/2, wd/2, -.045, .045, (0, FAR, 0)); rect(p, '#f0f0ee', 'y', 0, -wd/2, wd/2, -.045, .045, (0, -FAR, 0))
    out.append(p)
    return out


def main():
    groups = [vehicles, props, town_parts]
    parts = []
    for g in groups: parts += g()
    # the four effects (leak, smoke, mud, tornado) were tried as models and looked no better than the code-built ones, so they are left out of the file
    parts = [p for p in parts if p.name not in ('leak', 'smoke', 'mud', 'tornado')]
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'rest.js')
    tris = write_js(path, 'rest', parts, angle={'smoke': 85, 'tornado': 80, 'mud': 80})
    tot = 0
    for pt in parts:
        xs = [v.co.x for v in pt.bm.verts]; ys = [v.co.y for v in pt.bm.verts]; zs = [v.co.z for v in pt.bm.verts]
        v = tris[pt.name]; tot += v
        print('%-10s %5d tris  x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f' % (pt.name, v, min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)))
    print('wrote', path, os.path.getsize(path), 'bytes,', tot, 'triangles in', len(parts), 'parts')


main()
