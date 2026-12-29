"""Build the smooth body parts for the people of Erica: Hometown Hero.

Run:  blender -b -P tools/blender/build_people.py -- <game folder>
Writes <game folder>/models/people.js, which index.html loads before js/gfx.js.

Every person in the game is put together from these parts by G.person in js/gfx.js: one torso, a head with a face,
one hair style, and two-piece arms and legs that bend at the elbow and knee. Nothing here has a fixed colour that
matters: each face carries a role ('skin', 'shirt', 'hair' ...) and the game fills the colours in, so Erica's Closet,
the family and the townspeople all use the same parts.

Axes are the game's: x sideways, y up, z forward (the face looks along +z). Sizes are for a 1.7 m adult; the game
scales the whole body for height and the head for children.
  - torso: in body space (feet at y = 0, hips at 0.86, shoulders at 1.355, head centre at 1.625)
  - head parts (head, ears, eyes, mouth, hair*, beard, glasses, cap ...): around the head centre (0, 0, 0), radius 0.188
  - thigh / shin / shoe / upArm / foreArm*: around their joint (0, 0, 0), hanging down -y
If a part is missing from the file the game builds that piece in code the old way.
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js
from mathutils import Matrix, Vector

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'

R = 0.188                                           # head radius; the head is 1.08 times as tall as it is wide


def fz(dx, dy):
    """How far forward the face is at a spot (the same rule js/gfx.js uses to place glasses and masks)."""
    return R*math.sqrt(max(0.05, 1 - dx*dx/(R*R) - dy*dy/(R*R*1.17)))


HAIRLINE = {
    'short': [(0, .7), (42, .7), (60, .56), (74, .34), (106, .34), (126, -.1), (150, -.42), (180, -.5)],
    'bun': [(0, .7), (42, .68), (62, .5), (76, .32), (106, .32), (126, -.15), (150, -.45), (180, -.5)],
    'bob': [(0, .72), (36, .7), (50, .6), (60, .3), (68, -.25), (76, -.62), (180, -.66)],
    'long': [(0, .72), (36, .7), (50, .6), (60, .3), (68, -.3), (76, -.75), (180, -.8)],
    'cap': [(0, .66), (70, .62), (120, .54), (180, .46)],
    'buzztop': [(0, .72), (42, .72), (60, .64), (76, .52), (130, .44), (180, .4)],
    'beard': [(0, -.2), (45, -.17), (70, -.04), (92, .1), (112, .1)],
}


# ---------------------------------------------------------------- body
def torso():
    p = Part('torso')
    # hips (the game colours them like the trousers, or like the dress)
    p.loft([(.795, .12, .075, 3), (.81, .178, .105, 3.2), (.86, .198, .118, 3.4), (.93, .2, .12, 3.4), (.965, .19, .112, 3.2)], 'hips', n=12)
    # shirt: waist, chest, round shoulders
    p.loft([(.935, .19, .112, 3.2), (.95, .203, .122, 3.4), (1.02, .2, .121, 3.4), (1.14, .206, .125, 3.4), (1.27, .21, .125, 3.4), (1.345, .208, .121, 3.2),
            (1.39, .185, .108, 2.8), (1.418, .125, .09, 2.4), (1.43, .07, .065, 2)], 'shirt', n=12)
    p.ring(.083, .027, 0, 1.408, 0, 'collar', rot=(PI/2, 0, 0), seg=12, sides=5)
    p.loft([(1.39, .068, .066), (1.5, .06, .06)], 'skin', n=8, caps=False)
    return p


def thigh():
    p = Part('thigh')
    p.loft([(.065, .03, .035), (.045, .068, .076, 2.4), (-.02, .085, .094, 2.6), (-.2, .081, .09, 2.6), (-.37, .076, .084, 2.4), (-.43, .07, .078, 2.2), (-.468, .04, .045)], 'pants', n=8)
    return p


def shin():
    p = Part('shin')
    p.loft([(.045, .02, .022), (.03, .058, .064), (-.02, .076, .084, 2.3), (-.12, .078, .087, 2.4), (-.27, .07, .078, 2.4), (-.375, .068, .075, 2.4)], 'pants', n=8)
    return p


def shoe():
    p = Part('shoe')
    p.hull([(-.108, .045, -.435, -.375, 3), (-.085, .08, -.44, -.333, 3), (0, .089, -.44, -.322, 3), (.1, .09, -.44, -.35, 3),
            (.175, .078, -.44, -.388, 3), (.2, .05, -.438, -.405, 3)], 'shoes', n=10)
    p.hull([(-.112, .05, -.445, -.42, 4), (-.085, .086, -.446, -.418, 4), (.1, .096, -.446, -.418, 4), (.18, .082, -.446, -.418, 4), (.207, .05, -.445, -.42, 4)], 'sole', n=8)
    return p


def up_arm(short):
    p = Part('upArmShort' if short else 'upArm')
    if short:
        p.loft([(.06, .02, .02), (.045, .055, .058), (-.01, .07, .074), (-.1, .066, .07), (-.165, .066, .07)], 'sleeve', n=8)
        p.loft([(-.15, .05, .053), (-.26, .047, .05), (-.31, .043, .046), (-.335, .025, .027)], 'skin', n=8)
    else:
        p.loft([(.06, .02, .02), (.045, .055, .058), (-.01, .07, .074), (-.12, .064, .068), (-.26, .058, .062), (-.31, .052, .056), (-.335, .03, .032)], 'sleeve', n=8)
    return p


def fore_arm(sleeve):
    """The lower arm and the hand. sleeve=True: a long sleeve ('lower') with a cuff ('wrist'); else a bare arm."""
    p = Part('foreSleeve' if sleeve else 'foreArm')
    if sleeve:
        p.loft([(.035, .025, .027), (.015, .05, .054), (-.08, .053, .056), (-.2, .05, .053), (-.225, .051, .054)], 'lower', n=8)
        p.loft([(-.19, .053, .056), (-.232, .053, .056)], 'wrist', n=8)
    else:
        p.loft([(.035, .025, .027), (.015, .046, .049), (-.09, .045, .048), (-.2, .038, .041), (-.235, .036, .039)], 'skin', n=8)
    # a mitten hand with a thumb, loose and slightly curled
    p.sph(.054, 0, -.282, .004, 'hand', sx=.86, sy=1.16, sz=.98, seg=8, rings=6)
    p.sph(.021, 0, -.27, .05, 'hand', sx=.9, sy=1.5, sz=.9, seg=5, rings=3, rot=(.5, 0, 0))
    return p


def hood():
    p = Part('hood')
    p.sph(.13, 0, 1.42, -.1, 'hood', sx=1.25, sy=.62, sz=.8, seg=10, rings=6)
    p.ring(.105, .034, 0, 1.415, 0, 'hood', rot=(PI/2, 0, 0), seg=12, sides=5)
    return p


# ---------------------------------------------------------------- head and face (around the head centre)
def head():
    p = Part('head')
    p.sph(R, 0, 0, 0, 'skin', sy=1.08, seg=16, rings=10)
    for v in p.bm.verts:                             # a softer jaw: the lower half narrows a little toward the chin
        t = max(0.0, -v.co.y/(R*1.08))
        v.co.x *= 1 - .15*t*t
    p.sph(.025, 0, -.03, fz(0, -.03) - .004, 'nose', sy=.85, seg=7, rings=4)
    for sd in (-1, 1):
        p.sph(.032, sd*.105, -.05, fz(.105, -.05) - .019, 'blush', sy=.75, sz=.45, seg=7, rings=4)
    return p


def ears(big):
    p = Part('earsBig' if big else 'ears'); r = .046 if big else .036
    for sd in (-1, 1):
        p.sph(r, sd*R*.985, -.005, -.005, 'skin', sx=.5, sz=.8, seg=7, rings=5)
    return p


def eyes():
    p = Part('eyes'); ex, ey = .062, .018
    for sd in (-1, 1):
        x = sd*ex; z = fz(x, ey)
        # only the front half of each ball is ever seen, so only that is built (a dome turned to face forward)
        F = (PI/2, 0, 0)
        p.dome(.034, x, ey, z - .012, 'white', sy=.5, sz=1.12, rot=F, seg=10, rings=6)
        p.dome(.0195, x, ey, z + .0035, 'eye', sy=.5, rot=F, seg=8, rings=6)
        p.dome(.0105, x, ey, z + .0095, 'pupil', sy=.5, rot=F, seg=6, rings=4)
        p.dome(.0055, x + .008, ey + .009, z + .0135, 'white', sy=.5, rot=F, seg=5, rings=4)
        # a soft upper lid line and the eyebrow
        p.ring(.034, .0035, x, ey + .002, z - .004, 'lid', a0=.5, a1=PI - .5, sy=1.12, seg=5, sides=3)
        b0 = fz(x, .07) - .003
        p.tube([(x - sd*.026, ey + .05, b0 - .004), (x - sd*.006, ey + .059, b0), (x + sd*.024, ey + .053, b0 - .008)], [.0045, .0068, .0042], 'brow', sides=4)
    return p


def mouth():
    """An open smile: teeth with a lip line round them (the game pushes it forward over a beard)."""
    p = Part('mouth'); my = -.062; mz = fz(0, -.075) + .003
    m = Matrix.Translation((0, my, mz)) @ Matrix.Rotation(-.3, 4, 'X')
    n = 12; vs = [p.bm.verts.new(m @ Vector((math.cos(PI + PI*i/n)*.04, math.sin(PI + PI*i/n)*.04*.66, .001))) for i in range(n + 1)]
    f = p.bm.faces.new(vs); p._paint([f], 'teeth', smooth=False)
    if f.normal.z < 0: f.normal_flip()
    pts = [m @ Vector((math.cos(a)*.042, math.sin(a)*.042*.7 + .002, 0)) for a in [PI*1.0 + PI*i/10 for i in range(11)]]
    p.tube(pts, [.004] + [.0072]*9 + [.004], 'lip', sides=4)
    p.tube([m @ Vector((-.043, .003, .001)), m @ Vector((0, .0045, .002)), m @ Vector((.043, .003, .001))], [.0035, .0048, .0035], 'lip', sides=4)
    return p


def glasses(thick):
    p = Part('glassesThick' if thick else 'glasses'); tb = .0095 if thick else .0065; gz = fz(.064, .018) + .018
    for sd in (-1, 1):
        p.ring(.04, tb, sd*.064, .016, gz, 'glasses', sx=1.08, sy=.92, seg=12, sides=4)
    p.tube([(-.023, .026, gz), (0, .031, gz + .003), (.023, .026, gz)], tb*.8, 'glasses', sides=4)
    return p


def glass_arms():
    p = Part('glassArms'); gz = fz(.064, .018) + .018
    for sd in (-1, 1):
        pts = [(sd*.106, .02, gz)] + [(sd*math.sin(a)*R*1.035, .02 - .006*k, math.cos(a)*R*1.035) for k, a in enumerate([.62 + (1.5 - .62)*i/4 for i in range(1, 5)])]
        p.tube(pts, .0055, 'glasses', sides=4)
    return p


def beard():
    p = Part('beard')
    p.shell(HAIRLINE['beard'], R*1.04, 'beard', sy=1.1, sz=1.03, cz=.002, unit=R, seg=18, rings=12, below=True, limit=113)
    return p


def stache():
    p = Part('stache')
    p.ring(.05, .012, 0, -.068, fz(0, -.05) + .002, 'stache', a0=PI*.1, a1=PI*.9, sy=.5, seg=8, sides=5)
    return p


def goatee():
    p = Part('goatee'); p.sph(.045, 0, -.15, R*.74, 'goatee', sy=1.1, sz=.7, seg=8, rings=5); return p


def studs():
    p = Part('studs')
    for sd in (-1, 1): p.sph(.017, sd*R, -.045, .012, 'earring', seg=6, rings=4)
    return p


def earrings():
    p = Part('earrings')
    for sd in (-1, 1): p.sph(.024, sd*R*1.04, -.05, .005, 'earring', seg=6, rings=4)
    return p


def mask():
    p = Part('mask'); Rm = R*1.035; ys = [-.15*R, -.02*R, .12*R, .27*R, .41*R]
    secs = []
    for y in ys:
        rad = Rm*math.sqrt(max(.01, 1 - (y/(Rm*1.08))**2)); secs.append((y, rad, rad))
    p.loft(secs, 'mask', n=20, caps=False)
    return p


def tiara():
    p = Part('tiara')
    p.ring(R*1.2, .017, 0, .03, .075, 'tiara', a0=0, a1=PI, seg=12, sides=4)
    p.sph(.03, 0, .03 + R*1.2, .085, 'gem', seg=8, rings=6)
    return p


def cap():
    """A ball cap that sits above the eyebrows, with a bill and a button on top."""
    p = Part('cap')
    p.shell(HAIRLINE['cap'], R*1.1, 'cap', sx=1.03, sy=1.12, sz=1.05, cy=.008, cz=-.012, unit=R, seg=16, rings=9)
    z0, y0 = R*.72, R*.66 + .004; secs = []
    for t in (0, .25, .5, .72, .9, 1.0):
        z = z0 + t*R*.98; hw = max(.02, R*.82*math.sqrt(max(0, 1 - t*t))); y = y0 - .13*(z - z0)
        secs.append((z, hw, y - .01, y + .01, 4))
    p.hull(secs, 'cap2', n=10)
    p.sph(.018, 0, R*1.235, -.012, 'cap2', sy=.6, seg=8, rings=5)
    return p


def sunhat():
    p = Part('sunhat'); hb = R*.92; z = -.01
    p.loft([(hb - .014, .31, .31, 2, 0, z), (hb - .006, .345, .345, 2, 0, z), (hb + .008, .34, .34, 2, 0, z), (hb + .014, .2, .2, 2, 0, z)], 'hat', n=20)
    p.loft([(hb, R*1.09, R*1.09, 2, 0, z), (hb + .09, R*1.02, R*1.02, 2, 0, z), (hb + .14, R*.94, R*.94, 2, 0, z), (hb + .162, R*.7, R*.7, 2, 0, z), (hb + .168, R*.3, R*.3, 2, 0, z)], 'hat', n=16)
    p.loft([(hb + .012, R*1.115, R*1.115, 2, 0, z), (hb + .05, R*1.09, R*1.09, 2, 0, z)], 'band', n=16, caps=False)
    return p


# ---------------------------------------------------------------- hair
def fringe(p, x, y, z, r, sx, sy, sz, role='hair'):
    p.sph(R*r, x, y, z, role, sx=sx, sy=sy, sz=sz, seg=8, rings=5)


def soft_fringe(p, rad, sx, sy, sz, cy, cz):
    """A fringe that lies on the forehead (it used to be two flat slabs that stood out like a visor): a second, slightly
    fuller layer of hair over the front of the head whose edge comes down to just above the eyebrows."""
    p.shell([(0, .5), (24, .47), (48, .5), (64, .6), (80, .7)], rad, 'hair2', sx=sx, sy=sy, sz=sz, cy=cy, cz=cz, unit=R, limit=80, tight=True)


def hair_short(kind):
    p = Part({'plain': 'hairShort', 'tuft': 'hairShortTuft', 'cov': 'hairShortCov'}[kind])
    p.shell(HAIRLINE['short'], R*(1.03 if kind == 'cov' else 1.05), 'hair', sx=1.03, sy=1.1, sz=1.04, cy=.008, cz=-.012, unit=R)
    if kind == 'tuft':
        fringe(p, .03, .165, .05, .5, 1.5, .5, 1.05); fringe(p, -.06, .16, .04, .4, 1.3, .5, 1, 'hair2')
    elif kind == 'plain':
        fringe(p, 0, .16, .045, .48, 1.5, .42, 1)
    return p


def hair_bun():
    p = Part('hairBun')
    p.shell(HAIRLINE['bun'], R*1.055, 'hair', sx=1.03, sy=1.1, sz=1.04, cy=.008, cz=-.012, unit=R)
    p.sph(.082, 0, .215, -.05, 'hair', sy=.92, seg=10, rings=6)
    p.ring(.05, .012, 0, .16, -.045, 'hair2', rot=(PI/2 - .2, 0, 0), seg=8, sides=3)
    return p


def hair_bob():
    p = Part('hairBob')
    p.shell(HAIRLINE['bob'], R*1.09, 'hair', sx=1.06, sy=1.1, sz=1.06, cy=.012, cz=-.014, unit=R, tight=True)
    p.loft([(-.15, .13, .04, 3, 0, -.105), (-.12, .162, .055, 3, 0, -.1), (0, .16, .05, 3, 0, -.1), (.02, .12, .03, 3, 0, -.1)], 'hair', n=10)
    soft_fringe(p, R*1.125, 1.06, 1.1, 1.06, .012, -.014)
    return p


def hair_long():
    p = Part('hairLong')
    p.shell(HAIRLINE['long'], R*1.075, 'hair', sx=1.05, sy=1.1, sz=1.06, cy=.01, cz=-.012, unit=R, tight=True)
    # the curtain down the back, past the shoulders
    p.loft([(-.47, .12, .04, 3, 0, -.11), (-.44, .16, .06, 3, 0, -.105), (-.2, .165, .065, 3, 0, -.1), (0, .16, .06, 3, 0, -.1), (.04, .11, .03, 3, 0, -.1)], 'hair', n=10)
    # wavy locks down each side, in front of the shoulders
    for sd in (-1, 1):
        secs = []
        for i in range(8):
            t = i/7.0; w = .05*(1 - .55*t**2.2)                                   # a soft lock that narrows to its tip
            secs.append((.02 - t*.47, w*.8, w*1.15, 2, sd*(.168 + math.sin(t*5)*.008 - .018*t), .028 - t*.05 + math.sin(t*6 + sd)*.008))
        p.loft(list(reversed(secs)), 'hair2' if sd > 0 else 'hair', n=8)
    soft_fringe(p, R*1.11, 1.05, 1.1, 1.06, .01, -.012)
    return p


def hair_crown():
    """Thin on top, short on the sides and back."""
    p = Part('hairCrown')
    tb = Part('t'); tb.sph(R*1.04, 0, 0, -.004, 'hair', sy=1.08, seg=20, rings=12)
    dead = [v for v in tb.bm.verts if abs(math.degrees(math.atan2(v.co.x, v.co.z + .004))) < 53 or v.co.y > R*1.04*1.08*.72 or v.co.y < -R*1.04*1.08*.3]
    import bmesh
    bmesh.ops.delete(tb.bm, geom=dead, context='VERTS')
    me = bpy.data.meshes.new('t'); tb.bm.to_mesh(me); n = p._old(); p.bm.from_mesh(me); p._new(n, 'hair'); bpy.data.meshes.remove(me)
    p.dome(R*1.012, 0, 0, -.018, 'thin', sy=1.08, cut=.7, seg=16, rings=12)
    return p


def hair_buzz():
    p = Part('hairBuzz')
    p.shell(HAIRLINE['short'], R*1.02, 'side', sx=1.03, sy=1.08, sz=1.03, cy=0, cz=-.012, unit=R, tight=True)
    p.shell(HAIRLINE['buzztop'], R*1.03, 'hair', sx=1.03, sy=1.085, sz=1.03, cy=.002, cz=-.012, unit=R, tight=True)        # the darker top lies flat on the head: no ledge
    return p


def curls(covered):
    """A big round head of curls, wide at the sides and down to the jaw, the face left open."""
    p = Part('hairCurlyCov' if covered else 'hairCurly'); balls = []; k = 0
    rings = [(.17, .4, 5, 0, .5), (.1, .92, 9, .72, .5), (0, 1.16, 9, 1.3, .52), (-.1, 1.14, 8, 1.36, .5), (-.19, .92, 6, 1.45, .44)]
    for ri, (yo, q, cnt, a0, br) in enumerate(rings):
        if covered and ri < 2: continue
        for i in range(cnt):
            a = a0 + (2*PI - a0*2)*(i + (0 if a0 else .5))/((cnt - 1) if a0 else cnt)
            x = math.sin(a)*R*q*1.06; z = math.cos(a)*R*q*(.86 if math.cos(a) > 0 else 1) - .012
            balls.append((x, yo, z, R*br*(1 + (i % 2)*.1), 'hair2' if k % 3 == 1 else 'hair')); k += 1
    if not covered:
        balls += [(0, .2, -.02, R*.52, 'hair'), (-.07, .165, .09, R*.36, 'hair2'), (.06, .17, .085, R*.38, 'hair')]
    head = (0, 0, 0, R*.99, 1, 1.08, 1)                                    # the head itself hides whatever is inside it
    if covered:
        p.cluster(balls, inner=[head])
        p.shell(HAIRLINE['bob'], R*1.03, 'hair', sx=1.02, sy=1.08, sz=1.02, cy=0, cz=-.012, unit=R, seg=14, rings=8)
    else:
        back = (0, .03, -.05, R*1.04, 'hair', 1.02, 1, .98)
        p.cluster(balls + [back], inner=[head])
    return p


def main():
    parts = [torso(), thigh(), shin(), shoe(), up_arm(False), up_arm(True), fore_arm(False), fore_arm(True), hood(),
             head(), ears(False), ears(True), eyes(), mouth(), glasses(False), glasses(True), glass_arms(), beard(), stache(), goatee(), studs(), earrings(),
             mask(), tiara(), cap(), sunhat(),
             hair_short('plain'), hair_short('tuft'), hair_short('cov'), hair_bun(), hair_bob(), hair_long(), hair_crown(), hair_buzz(), curls(False), curls(True)]
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'people.js')
    tris = write_js(path, 'people', parts, angle={'hairCurly': 180, 'hairCurlyCov': 180})
    for k, v in tris.items(): print('%-14s %5d tris' % (k, v))
    print('wrote', path, os.path.getsize(path), 'bytes')


main()
