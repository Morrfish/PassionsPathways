"""Build the smooth furniture for Erica: Hometown Hero (everything in the Build a House catalogue except the stairs).

Run:  blender -b -P tools/blender/build_home.py -- <game folder>
Writes <game folder>/models/home.js, which index.html loads before js/gfx.js.

Each piece is one Part named like its entry in P.ITEMS (js/plan.js) and sits exactly where the old code-built boxes
sat, so its footprint, its bumping size and the spots people sit, lie and tap stay the same:
  x across its width, y up from the floor, z toward its front (+z); 1 unit = one plan cell before the house stretches it.
Colours are fixed ('#rrggbb') except the role 'c', which the game fills in (couch fabric, kid bed blanket).
The game still holds the old box version of every piece and uses it if this file is missing.
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'

WOOD, WD, WL = '#9a6a3c', '#7a5230', '#b0814e'
WHITE, CREAM, STEEL, DARK, GOLD = '#f4f4f4', '#e8e0d0', '#b0b4b8', '#2a2a2e', '#e8c860'


def B(p, role, x, y, z, sx, sy, sz, bev=.025, seg=1):
    """A box with softened edges: centre, then full sizes (the same order the game's own boxes use)."""
    p.box(sx, sy, sz, x, y, z, role, bevel=0 if bev <= .016 else bev, seg=seg); return p     # edges too fine to see stay sharp (far fewer triangles)


def C(p, role, x, y, z, rt, rb, h, n=10):
    """An upright round post: centre, top radius, bottom radius, height."""
    p.loft([(y - h/2, rb, rb, 2, x, z), (y + h/2, rt, rt, 2, x, z)], role, n=n); return p


def cush(p, role, x, y, z, sx, sy, sz, n=8, puff=5):
    """A plump cushion or mattress: a soft box that bulges at the middle."""
    hx, hz, h = sx/2, sz/2, sy/2
    p.loft([(y - h, hx, hz, puff, x, z), (y + h*.4, hx, hz, puff, x, z), (y + h, hx*.86, hz*.86, puff, x, z)], role, n=n); return p     # the underside is never seen, so it is left square


def leg(p, role, x, z, h, r=.035, y0=0.0, n=4):
    p.loft([(y0, r*.7, r*.7, 2, x, z), (y0 + h, r, r, 2, x, z)], role, n=n); return p


def knob(p, role, x, y, z, r=.022):
    p.sph(r, x, y, z, role, seg=5, rings=3); return p


def build():
    parts = []

    # ---- couch and armchair: base, rounded back, rolled arms, plump seat and back cushions
    for name, w, arm_w, arm_x, n in (('couch', 1.9, .18, .87, 2), ('armchair', .9, .15, .38, 1)):
        p = Part(name); c = 'c' if name == 'couch' else '#b0584a'; cu = CREAM if name == 'couch' else '#c46a5a'
        for sx in (-1, 1):
            for z in (-.3, .36): leg(p, WD, sx*(w/2 - .09), z, .07, .04)
        B(p, c, 0, .27, .03, w, .42, .8, .05)
        B(p, c, 0, .62, -.3, w, .5, .25 if name == 'couch' else .22, .09)
        for sd in (-1, 1):
            B(p, c, sd*arm_x, .5, .03, arm_w, .4, .8, .07)
        inner = w - arm_w*2 - .04; cw = inner/n
        for i in range(n):
            x = -inner/2 + cw*(i + .5)
            cush(p, cu, x, .54, .08, cw - .03, .11, .6)
            cush(p, c, x, .68, -.16, cw - .05, .3, .1, puff=4)
        parts.append(p)

    # ---- TV on a stand
    p = Part('tv')
    for sx in (-1, 1):
        for z in (-.36, -.04): leg(p, DARK, sx*.74, z, .06, .035)
    B(p, WD, 0, .28, -.2, 1.7, .44, .45, .03)
    for sx in (-1, 1):
        B(p, WOOD, sx*.42, .27, .03, .76, .34, .02, .012); knob(p, GOLD, sx*.1, .28, .05)
    B(p, '#1c1c20', 0, .54, -.25, .3, .08, .2, .02)
    B(p, '#1c1c20', 0, .95, -.25, 1.4, .8, .07, .025)
    B(p, '#3a6ab0', 0, .95, -.213, 1.3, .7, .006, 0)
    parts.append(p)

    # ---- coffee table, dining table
    p = Part('coffee')
    B(p, WOOD, 0, .4, 0, .9, .06, .6, .025)
    B(p, WL, 0, .14, 0, .74, .03, .44, .012)
    for x in (-.4, .4):
        for z in (-.25, .25): leg(p, WD, x, z, .38, .034)
    parts.append(p)

    p = Part('table')
    B(p, WOOD, 0, .74, 0, 1.8, .07, .9, .03)
    B(p, WD, 0, .66, 0, 1.6, .08, .7, .01)
    for x in (-.8, .8):
        for z in (-.35, .35): leg(p, WD, x, z, .72, .045)
    parts.append(p)

    # ---- chair: turned legs, a padded seat, a ladder back
    p = Part('chair')
    B(p, WOOD, 0, .44, 0, .46, .04, .46, .02)
    cush(p, '#c8504a', 0, .475, .01, .4, .05, .4)
    for x in (-.19, .19):
        leg(p, WD, x, .19, .43, .028)
        p.loft([(0, .02, .02, 2, x, -.2), (.44, .028, .028, 2, x, -.2), (1.0, .024, .024, 2, x, -.215), (1.03, .012, .012, 2, x, -.215)], WD, n=6)
    for y in (.62, .78, .94):
        B(p, WOOD, 0, y, -.21, .36, .08, .03, .012)
    parts.append(p)

    # ---- beds
    def bed(name, w, frame, blanket, pillows, head_h):
        p = Part(name); hw = w/2
        for sx in (-1, 1):
            for z in (-.9, .9): leg(p, WD, sx*(hw - .06), z, .08, .05)
        B(p, frame, 0, .2, 0, w, .26, 1.95, 0)
        cush(p, WHITE, 0, .41, 0, w - .08, .2, 1.87, puff=7)
        cush(p, blanket, 0, .455, .3, w - .03, .19, 1.27, puff=7)
        B(p, '#ffffff', 0, .545, -.3, w - .05, .035, .2, .015)                      # the sheet folded back over the blanket
        for x in pillows:
            cush(p, '#ffffff', x, .575, -.68, .6 if w > 1 else .55, .13, .35, puff=3.2)
        # headboard with posts and a curved top; a low footboard
        B(p, frame, 0, head_h/2 + .1, -.96, w - .1, head_h, .07, .03)
        for sd in (-1, 1):
            p.loft([(0, .045, .045, 3, sd*(hw - .05), -.96), (head_h + .16, .045, .045, 3, sd*(hw - .05), -.96), (head_h + .2, .03, .03, 2, sd*(hw - .05), -.96)], WD, n=5)
        B(p, frame, 0, .3, .965, w, .34, .05, 0)
        return p
    parts.append(bed('bed', 1.8, WD, '#ba0c2f', (-.42, .42), .98))
    parts.append(bed('kidbed', .9, WOOD, 'c', (0,), .76))

    # ---- dresser
    p = Part('dresser')
    for sx in (-1, 1):
        for z in (-.38, .08): leg(p, WD, sx*.4, z, .06, .04)
    B(p, WOOD, 0, .52, -.15, .95, .92, .55, .03)
    B(p, WL, 0, .995, -.15, 1.0, .04, .6, .015)
    for i in range(3):
        y = .22 + i*.29
        B(p, WD, 0, y, .13, .85, .24, .025, .012)
        for sx in (-1, 1): knob(p, GOLD, sx*.2, y, .155)
    parts.append(p)

    # ---- bookshelf: an open case with shelves and books of different heights
    p = Part('shelf')
    B(p, WD, 0, .95, -.415, .95, 1.9, .02, 0)
    for sx in (-1, 1): B(p, WD, sx*.455, .95, -.25, .04, 1.9, .35, .012)
    B(p, WD, 0, 1.88, -.25, .95, .04, .37, .012); B(p, WD, 0, .06, -.25, .95, .12, .35, .012)
    cs = ['#ba0c2f', '#3a8ae0', '#f2c400', '#4aa04a', '#8a4ab0', '#e07a30']
    for i in range(4):
        y0 = .12 + i*.44
        if i: B(p, WOOD, 0, y0 - .015, -.25, .87, .03, .33, 0)
        x = -.4
        for j in range(6):
            wd = .1 + ((i*3 + j*5) % 4)*.018; h = .24 + ((i + j*2) % 3)*.045
            if x + wd > .41: break
            if (i + j) % 5 == 4:
                p.box(wd*.9, h, .22, x + wd/2 + .02, y0 + h/2 + .005, -.2, cs[(i + j) % 6], rot=(0, 0, -.22), bevel=0); x += wd + .05
            else:
                B(p, cs[(i*2 + j) % 6], x + wd/2, y0 + h/2, -.2, wd*.92, h, .23, 0); x += wd
    parts.append(p)

    # ---- kitchen
    p = Part('fridge')
    B(p, '#e4e8ec', 0, .9, -.12, .85, 1.8, .7, .05)
    B(p, '#eef1f4', 0, 1.53, .245, .81, .5, .03, .02); B(p, '#eef1f4', 0, .64, .245, .81, 1.2, .03, .02)
    for y, h in ((1.5, .3), (.9, .5)):
        p.tube([(.3, y - h/2, .268), (.3, y - h/2, .3), (.3, y + h/2, .3), (.3, y + h/2, .268)], .018, '#8a9098', sides=5)
    parts.append(p)

    p = Part('stove')
    B(p, '#e4e8ec', 0, .45, -.1, .9, .9, .75, .03)
    B(p, DARK, 0, .91, -.1, .86, .03, .7, .012)
    B(p, DARK, 0, .43, .28, .62, .42, .02, .012); B(p, '#5a7088', 0, .45, .292, .42, .22, .006, 0)
    p.tube([(-.27, .68, .285), (-.27, .68, .32), (.27, .68, .32), (.27, .68, .285)], .018, STEEL, sides=5)
    B(p, '#e4e8ec', 0, 1.05, -.44, .9, .25, .06, .02)
    for i in range(4): knob(p, DARK, -.27 + i*.18, 1.06, -.405, .03)
    for x, z in ((-.2, -.25), (.2, -.25), (-.2, .08), (.2, .08)):
        C(p, '#555555', x, .932, z, .12, .12, .016, 8)
    parts.append(p)

    def cabinet(p, col, w, doors=True):
        B(p, '#5a5046', 0, .05, -.08, w - .04, .1, .68, 0)                          # toe kick
        B(p, col, 0, .47, -.1, w, .82, .75, .02)

    p = Part('sink')
    cabinet(p, '#f0e8d8', .98)
    for sx in (-1, 1):
        B(p, '#fbf5e8', sx*.235, .45, .277, .42, .62, .02, .012); knob(p, STEEL, sx*.06, .56, .295, .02)
    B(p, '#7a8088', 0, .9, -.1, 1.0, .05, .78, .015)
    B(p, '#c8ccd0', 0, .921, -.08, .62, .016, .47, .008); B(p, '#8e959c', 0, .928, -.08, .52, .008, .37, 0)
    p.tube([(0, .92, -.38), (0, 1.14, -.38), (0, 1.2, -.34), (0, 1.2, -.24), (0, 1.15, -.2)], .022, STEEL, sides=5)
    for sx in (-1, 1): knob(p, STEEL, sx*.1, .95, -.38, .028)
    parts.append(p)

    p = Part('counter')
    cabinet(p, '#f0e8d8', .98)
    B(p, '#fbf5e8', 0, .76, .277, .88, .16, .02, .012); knob(p, STEEL, 0, .76, .295, .02)
    for sx in (-1, 1):
        B(p, '#fbf5e8', sx*.225, .38, .277, .42, .52, .02, .012); knob(p, STEEL, sx*.06, .55, .295, .02)
    B(p, '#7a8088', 0, .9, -.1, 1.0, .05, .78, .015)
    C(p, '#d8d2c4', .28, .98, -.25, .06, .07, .11, 8); knob(p, '#c0392b', -.25, .96, -.2, .04); knob(p, '#e0a030', -.17, .955, -.16, .035)
    parts.append(p)

    # ---- bathroom
    p = Part('toilet')
    B(p, '#ffffff', 0, .56, -.32, .5, .62, .2, .04); B(p, '#f0f0f0', 0, .885, -.32, .54, .04, .23, .015); knob(p, STEEL, 0, .915, -.3, .022)
    p.loft([(0, .15, .19, 2.4, 0, -.02), (.2, .13, .16, 2.2, 0, -.04), (.34, .2, .25, 2.2, 0, .02), (.43, .22, .27, 2.2, 0, .03), (.44, .15, .2, 2.2, 0, .03)], '#ffffff', n=12)
    p.ring(.2, .034, 0, .455, .03, '#f0f0f0', rot=(PI/2, 0, 0), seg=12, sides=4, sy=1.22)
    B(p, '#f0f0f0', 0, .62, -.2, .42, .5, .03, .015)                                # the lid, up against the tank
    parts.append(p)

    p = Part('tub')
    p.loft([(0, .86, .38, 5), (.06, .93, .43, 5), (.5, .95, .45, 5), (.6, .95, .45, 5), (.6, .87, .37, 5), (.565, .86, .36, 5)], '#ffffff', n=12, caps=False)
    p.loft([(.563, .86, .36, 5), (.565, .86, .36, 5)], '#9fd8f0', n=12)
    p.loft([(0, .86, .38, 5), (.002, .86, .38, 5)], '#ffffff', n=12)
    p.tube([(-.8, .58, -.3), (-.8, .78, -.3), (-.8, .82, -.26), (-.8, .82, -.18), (-.8, .78, -.15)], .025, STEEL, sides=5)
    for dz in (-.1, .1): knob(p, STEEL, -.8, .63, -.3 + dz*.6 - .0, .03)
    parts.append(p)

    p = Part('vanity')
    B(p, '#5a5046', 0, .05, -.13, .86, .1, .52, 0)
    B(p, '#ffffff', 0, .46, -.15, .9, .76, .6, .02)
    for sx in (-1, 1):
        B(p, '#eef2f5', sx*.215, .44, .152, .4, .6, .02, .012); knob(p, STEEL, sx*.05, .56, .17, .02)
    B(p, '#e6eaee', 0, .85, -.15, .94, .04, .64, .015)
    p.loft([(.862, .2, .14, 2.6, 0, -.12), (.875, .25, .18, 2.6, 0, -.12), (.878, .22, .15, 2.6, 0, -.12), (.868, .2, .13, 2.6, 0, -.12)], '#c8dce8', n=12)
    p.tube([(0, .86, -.36), (0, 1.0, -.36), (0, 1.04, -.33), (0, 1.04, -.27)], .02, STEEL, sides=5)
    B(p, '#d8dde2', 0, 1.5, -.47, .78, .78, .03, .02); B(p, '#bfe0f0', 0, 1.5, -.452, .68, .68, .008, 0)
    parts.append(p)

    # ---- desk with a computer
    p = Part('desk')
    B(p, WOOD, 0, .74, -.1, 1.7, .06, .7, .02)
    B(p, WD, -.75, .36, -.1, .08, .7, .65, .015)
    B(p, WD, .55, .36, -.1, .45, .7, .65, .015)
    for i in range(3):
        B(p, WOOD, .55, .15 + i*.215, .232, .39, .18, .02, .01); knob(p, GOLD, .55, .15 + i*.215, .25, .018)
    B(p, '#222226', -.2, .79, -.25, .22, .025, .16, .01); B(p, '#222226', -.2, .86, -.27, .06, .14, .03, .01)
    B(p, '#222226', -.2, 1.0, -.255, .62, .42, .04, .02); B(p, '#34506e', -.2, 1.0, -.232, .56, .36, .004, 0)
    B(p, '#d8d8dc', -.2, .782, .02, .42, .02, .14, .008); B(p, '#d8d8dc', .14, .785, .04, .06, .025, .1, .012)
    parts.append(p)

    # ---- lamp
    p = Part('lamp')
    p.loft([(0, .2, .2), (.03, .19, .19), (.06, .1, .1), (.09, .03, .03)], '#555555', n=12)
    C(p, '#777777', 0, .7, 0, .022, .025, 1.3, 6); knob(p, '#777777', 0, 1.3, 0, .035)
    p.loft([(1.29, .24, .24), (1.45, .2, .2), (1.61, .15, .15)], '#fff0b8', n=12, caps=False)
    p.loft([(1.6, .15, .15), (1.61, .15, .15)], '#f6e4a0', n=12)
    parts.append(p)

    # ---- house plant: a pot with a rim, soil, and a bush of leaves
    p = Part('plant')
    p.loft([(0, .15, .15), (.02, .16, .16), (.34, .21, .21), (.345, .235, .235), (.4, .235, .235), (.4, .2, .2)], '#b8603a', n=9)
    C(p, '#4a3424', 0, .385, 0, .2, .2, .02, 8)
    balls = [(0, .72, 0, .3, '#3f9a3a', 1, 1.15, 1), (.16, .98, .05, .2, '#55b048'), (-.17, .92, -.06, .19, '#4aa641'), (.05, 1.08, -.12, .15, '#55b048'),
             (-.2, .62, .14, .17, '#55b048'), (.22, .64, -.12, .17, '#4aa641'), (-.04, .6, -.24, .15, '#3f9a3a'), (.02, .55, .26, .14, '#4aa641')]
    p.cluster(balls, seg=6, rings=4)
    C(p, '#6a4a2a', 0, .46, 0, .025, .03, .14, 5)
    parts.append(p)

    # ---- rug: three soft-cornered layers, thin enough to walk over
    p = Part('rug')
    for r, y, col in ((.95, .022, '#ba0c2f'), (.75, .03, '#f0e0c0'), (.5, .038, '#a7b1b7')):
        p.loft([(.004 if r > .9 else y - .006, r, r, 7), (y, r, r, 7), (y + .004, r - .012, r - .012, 7)], col, n=12)
    parts.append(p)

    # ---- washer with a round glass door
    p = Part('washer')
    B(p, WHITE, 0, .45, -.1, .8, .9, .75, .04)
    p.ring(.25, .035, 0, .42, .28, '#c8ccd0', seg=12, sides=4)
    p.dome(.235, 0, .42, .262, '#8ab0d0', sy=.28, rot=(PI/2, 0, 0), seg=12, rings=6)
    B(p, '#c0c4c8', 0, .82, .272, .7, .1, .02, .01); knob(p, '#6a7078', .22, .82, .29, .032); knob(p, '#ba0c2f', -.24, .82, .285, .016); knob(p, '#3a8ae0', -.17, .82, .285, .016)
    parts.append(p)

    # ---- upright piano with a bench
    p = Part('piano'); pc = '#3a2618'
    B(p, pc, 0, .6, -.2, 1.6, 1.2, .5, .03)
    B(p, '#4a3222', 0, 1.215, -.2, 1.66, .05, .56, .02)
    B(p, pc, 0, .68, .14, 1.6, .1, .3, .02)
    for sx in (-1, 1): B(p, pc, sx*.74, .33, .2, .1, .64, .12, .02)
    B(p, '#ffffff', 0, .742, .16, 1.45, .024, .2, .006)
    for i in range(20):
        if i % 7 in (2, 6): continue
        B(p, '#1c1c20', -.69 + i*.0725, .76, .11, .034, .02, .11, 0)
    B(p, '#4a3222', 0, .93, .065, .7, .2, .02, .01)
    B(p, '#f6f0e0', 0, .94, .08, .3, .16, .006, 0)
    B(p, '#5a3a24', 0, .27, .5, .7, .05, .3, .015); cush(p, '#8a2a3a', 0, .31, .5, .64, .05, .26)
    for x in (-.3, .3):
        for z in (.39, .61): leg(p, '#5a3a24', x, z, .25, .028)
    parts.append(p)

    # ---- toy box
    p = Part('toybox')
    B(p, '#f2c400', 0, .25, 0, .85, .5, .6, .035)
    B(p, '#ba0c2f', 0, .52, 0, .9, .06, .65, .02)
    for sx in (-1, 1): B(p, '#ba0c2f', sx*.3, .25, .302, .1, .5, .012, 0)
    p.sph(.14, .15, .65, 0, '#3a8ae0', seg=8, rings=5)
    p.box(.19, .14, .19, -.2, .62, .1, '#4aa04a', rot=(0, .4, 0), bevel=.02, seg=1)
    p.star(.09, .045, .04, .02, .62, .2, '#f2c400', rot=(-.9, 0, 0))
    parts.append(p)

    # ---- stairs: ten steps with a nosing on closed white risers, a sloping board and a hand rail on turned posts each side.
    # They fill the same 1 x 3 cells and climb the same 2.8 (toward -z) as the old blocks; people still walk up the same ramp.
    p = Part('stairs'); N, RISE, RUN, HW = 10, .28, .3, .42
    prof = [(1.5, 0)]
    for i in range(N): prof += [(1.5 - i*RUN, (i + 1)*RISE), (1.5 - (i + 1)*RUN, (i + 1)*RISE)]
    prof += [(-1.5, 0)]
    for sx in (-1, 1):
        vs = [p.bm.verts.new((sx*HW, y, z)) for (z, y) in prof]
        f = p.bm.faces.new(vs)
        f.normal_update()
        if f.normal.x*sx < 0: f.normal_flip()
        p._paint([f], '#efe6d6', smooth=False)
    for i in range(N):
        z0, y0, y1 = 1.5 - i*RUN, i*RISE, (i + 1)*RISE
        f = p.bm.faces.new([p.bm.verts.new(v) for v in ((-HW, y0, z0), (HW, y0, z0), (HW, y1, z0), (-HW, y1, z0))])
        f.normal_update()
        if f.normal.z < 0: f.normal_flip()
        p._paint([f], '#efe6d6', smooth=False)
        B(p, WOOD if i % 2 else '#a87848', 0, y1 - .012, z0 - RUN/2 + .02, .9, .045, RUN + .04, 0)
    f = p.bm.faces.new([p.bm.verts.new(v) for v in ((-HW, 0, -1.5), (HW, 0, -1.5), (HW, 2.8, -1.5), (-HW, 2.8, -1.5))])
    f.normal_update()
    if f.normal.z > 0: f.normal_flip()
    p._paint([f], '#efe6d6', smooth=False)
    ang = math.atan2(RISE, RUN); ln = math.hypot(3, 2.8)
    for sx in (-1, 1):
        x = sx*.455
        old = set(p.bm.verts)
        p.box(.05, .42, ln + .4, x, 1.4 + .06, 0, WD, rot=(ang, 0, 0), bevel=0)                       # the sloping side board
        for v in p.bm.verts:
            if v not in old: v.co.y = max(0.0, v.co.y); v.co.z = max(-1.5, min(1.5, v.co.z))
        rail = lambda z: (1.5 - z)/RUN*RISE + .92
        p.tube([(x, rail(1.4), 1.4), (x, rail(-1.4), -1.4)], .035, WD, sides=5)
        for z in (1.4, -1.4):
            foot = max(0.0, (1.5 - z)/RUN*RISE - .3)
            p.loft([(foot, .042, .042, 4, x, z), (rail(z) + .04, .042, .042, 4, x, z)], WD, n=4)
            p.sph(.055, x, rail(z) + .09, z, WD, seg=6, rings=4)
        for z in (.84, .28, -.28, -.84):
            p.loft([((1.5 - z)/RUN*RISE - .05, .016, .016, 2, x, z), (rail(z), .016, .016, 2, x, z)], WHITE, n=4, caps=False)
    parts.append(p)
    return parts


def main():
    parts = build()
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'home.js')
    tris = write_js(path, 'home', parts)
    for k, v in tris.items(): print('%-10s %5d tris%s' % (k, v, '   <-- over 800' if v > 800 else ''))
    print('wrote', path, os.path.getsize(path), 'bytes')


main()
