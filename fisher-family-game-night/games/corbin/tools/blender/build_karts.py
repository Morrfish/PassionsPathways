"""Build the 12 kart bodies of Corbin's Kart Clash as smooth low-poly models.

Run:  blender -b -P tools/blender/build_karts.py -- <game folder> [<folder for contact-sheet pictures>] [kart numbers]
Writes <game folder>/models/karts.json and, if asked, one PNG per kart and view.

Axes are the game's: x sideways, y up, z forward. The wheels are the game's own: fronts at z = 1.0, backs at z = -1.05,
inner faces at x = +-0.98, so a body stays narrower than 0.93 beside them. The racer sits at (0, seat, -0.25) and holds
a steering wheel at (0, 1.22 + seat, 0.72); nothing in front of the racer may stand taller than about 1.35 + seat,
so the face can be seen from the front.
Colours: 'c1' is the paint, 'c2' the second colour and 'stripe' the hood stripe (white with the Stripe pattern,
otherwise paint); the game fills those in. Everything else is a fixed colour.
"""
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kc_lib import Part
from mathutils import Matrix, Vector

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'
SHOTS = argv[1] if len(argv) > 1 and argv[1] != '-' else None
ONLY = [int(v) for v in argv[2].split(',')] if len(argv) > 2 else None

DK, GREY, CHROME, LIGHT, TAIL, SEAT, GLASS, WHITE = '#2a2c30', '#8d9399', '#c9ccd2', '#ffe08a', '#e0202c', '#3a3f4a', '#9fd0ff', '#f4f4f4'
# paint used for the contact sheet (each kart's usual driver)
PAINT = ['#c8102e', '#1f4fc4', '#19a0a8', '#8e5bd6', '#f2c400', '#d11f3a', '#ba0c2f', '#e8e8ee', '#8a5a2c', '#3f7a2a', '#e2a23a', '#a7b1b7']


def shade(hx, f):
    return '#' + ''.join('%02x' % max(0, min(255, round(int(hx[i:i + 2], 16)*f))) for i in (1, 3, 5))


def cockpit(P, seat, back=True, backc=SEAT, w=0.86, col0=None):
    """Seat back, steering column and steering wheel, where the game expects the driver's hands."""
    if back:
        P.box(w, 0.9, 0.2, 0, 0.96 + seat, -0.75, backc, rot=(-0.1, 0, 0), bevel=0.09)
        P.box(w*0.5, 0.26, 0.16, 0, 1.5 + seat, -0.8, backc, rot=(-0.1, 0, 0), bevel=0.07)      # head rest
    a = col0 or (0, 0.72 + seat, 0.36)
    P.limb(a, (0, 1.2 + seat, 0.7), 0.05, 0.045, DK, sides=6)
    P.ring(0.26, 0.05, 0, 1.22 + seat, 0.72, DK, rot=(-0.65, 0, 0), seg=12, sides=5)
    P.box(0.5, 0.07, 0.04, 0, 1.22 + seat, 0.72, DK, rot=(-0.65, 0, 0), bevel=0.015)
    P.sph(0.075, 0, 1.225 + seat, 0.725, GREY, sz=0.5, seg=8, rings=4, rot=(-0.65, 0, 0))


def lamp(P, x, y, z, r=0.13, c=LIGHT, rim=CHROME):
    P.sph(r, x, y, z, c, sz=0.55, seg=10, rings=6)
    if rim: P.ring(r*1.02, r*0.2, x, y, z, rim, seg=10, sides=4)


def pipe(P, x, y, z0, z1, r=0.09, c=CHROME):
    P.cyl(r, abs(z1 - z0), x, y, (z0 + z1)/2, c, rot=(PI/2, 0, 0), seg=8)
    P.cyl(r*0.7, 0.02, x, y, min(z0, z1) - 0.011, DK, rot=(PI/2, 0, 0), seg=8)


def bar(P, pts, r, c, sides=5):
    P.tube(pts, r, c, sides=sides)


def loop(P, w, d, y, r, c, zc=0.0, corner=0.25, sides=5, per=3, yf=None):
    """A closed rail round a rounded rectangle (half width w, half length d) at height y; yf: a different height at the front."""
    pts = []
    for (sx, sz, a0) in ((1, 1, 0), (-1, 1, PI/2), (-1, -1, PI), (1, -1, 3*PI/2)):
        for i in range(per + 1):
            a = a0 + (PI/2)*i/per; z = zc + sz*(d - corner) + math.sin(a)*corner
            yy = y if yf is None else y + (yf - y)*((z - zc + d)/(2*d))
            pts.append(((sx*(w - corner) + math.cos(a)*corner), yy, z))
    P.tube(pts, r, c, sides=sides, closed=True)


# ---------------------------------------------------------------- the twelve bodies
def classic(P):   # 0 classic go-kart
    P.hull([(-1.55, 0.6, 0.26, 0.44, 5), (-1.3, 0.78, 0.25, 0.46, 5), (1.2, 0.78, 0.25, 0.46, 5), (1.5, 0.55, 0.26, 0.44, 5)], DK, n=12)                 # floor pan
    P.hull([(0.2, 0.36, 0.44, 0.74, 3.2), (0.55, 0.44, 0.44, 1.0, 3.2), (0.95, 0.45, 0.44, 0.88, 3.2), (1.35, 0.4, 0.42, 0.68, 3), (1.62, 0.27, 0.4, 0.54, 2.6), (1.72, 0.12, 0.42, 0.5, 2)], 'c1', n=14)   # nose fairing
    P.strip([(1.012, 0.55), (0.892, 0.95), (0.692, 1.35), (0.552, 1.62)], 'stripe', half=0.13)
    for sd in (-1, 1):                                                                                                                                 # side pods
        P.hull([(-0.62, 0.1, 0.36, 0.6, 2.6, sd*0.8), (-0.45, 0.16, 0.34, 0.7, 3, sd*0.78), (0.3, 0.16, 0.34, 0.68, 3, sd*0.78), (0.55, 0.09, 0.36, 0.56, 2.6, sd*0.8)], 'c1', n=10)
    bar(P, [(-0.95, 0.4, 1.38), (-0.9, 0.4, 1.62), (-0.5, 0.4, 1.8), (0.5, 0.4, 1.8), (0.9, 0.4, 1.62), (0.95, 0.4, 1.38)], 0.085, 'c2', sides=6)        # front bumper
    bar(P, [(-0.7, 0.42, -1.45), (-0.6, 0.42, -1.72), (0.6, 0.42, -1.72), (0.7, 0.42, -1.45)], 0.075, 'c2', sides=6)                                      # back bumper
    cockpit(P, 0)
    P.box(0.8, 0.46, 0.56, 0, 0.66, -1.2, GREY, bevel=0.1)                                                                                             # engine
    P.cyl(0.16, 0.2, 0, 0.98, -1.2, DK, seg=10); P.cyl(0.2, 0.05, 0, 1.1, -1.2, CHROME, seg=10)
    for sd in (-1, 1): pipe(P, sd*0.3, 0.52, -1.75, -1.3, 0.07)
    P.ring(0.5, 0.055, 0, 1.3, -0.9, 'c2', a0=-0.25, a1=PI + 0.25, seg=10, sides=6)                                                                    # roll hoop
    return {'hood': [0.9, 0.93, 0.3], 'rear': [0.62, -1.5], 'seat': 0}


def buggy(P):     # 1 off-road buggy
    P.hull([(-1.5, 0.55, 0.55, 0.95, 4), (-1.3, 0.8, 0.44, 1.04, 4.5), (0.2, 0.84, 0.42, 1.04, 4.5), (0.5, 0.8, 0.42, 1.2, 4.5), (1.15, 0.72, 0.44, 1.14, 4.5), (1.42, 0.55, 0.5, 0.98, 4), (1.5, 0.35, 0.56, 0.9, 3)], 'c1', n=16)
    P.strip([(1.212, 0.5), (1.152, 1.15), (0.992, 1.42)], 'stripe', half=0.14)
    bar(P, [(-0.92, 0.56, 1.3), (-0.85, 0.56, 1.58), (0, 0.56, 1.68), (0.85, 0.56, 1.58), (0.92, 0.56, 1.3)], 0.1, GREY, sides=6)                        # bull bar
    bar(P, [(-0.4, 0.56, 1.66), (-0.4, 0.95, 1.6), (0.4, 0.95, 1.6), (0.4, 0.56, 1.66)], 0.05, GREY)
    for sd in (-1, 1):                                                                                                                                 # roll cage
        bar(P, [(sd*0.76, 0.95, 0.42), (sd*0.74, 2.12, 0.24), (sd*0.72, 2.3, 0.05), (sd*0.72, 2.3, -0.95), (sd*0.74, 2.12, -1.12), (sd*0.76, 0.95, -1.25)], 0.07, 'c2', sides=6)
        lamp(P, sd*0.5, 0.92, 1.48, 0.12)
    bar(P, [(-0.72, 2.3, 0.05), (0.72, 2.3, 0.05)], 0.065, 'c2'); bar(P, [(-0.72, 2.3, -0.95), (0.72, 2.3, -0.95)], 0.065, 'c2')
    for i in (-1, 0, 1): lamp(P, i*0.4, 2.46, 0.08, 0.15, rim=DK)
    cockpit(P, 0, col0=(0, 1.05, 0.45))
    P.cyl(0.36, 0.26, 0, 1.0, -1.5, DK, rot=(PI/2 - 0.25, 0, 0), seg=12); P.cyl(0.14, 0.28, 0, 1.0, -1.51, 'c2', rot=(PI/2 - 0.25, 0, 0), seg=8)        # spare wheel
    return {'hood': [1.2, 0.82, 0.05], 'rear': [0.72, -1.52], 'seat': 0}


def sleek(P):     # 2 sleek low racer
    P.hull([(-1.6, 0.6, 0.3, 0.6, 3.5), (-1.2, 0.86, 0.26, 0.68, 4), (-0.3, 0.9, 0.25, 0.66, 4), (0.5, 0.74, 0.25, 0.72, 3.5), (1.1, 0.56, 0.26, 0.6, 3.2), (1.6, 0.4, 0.27, 0.46, 3), (1.85, 0.2, 0.29, 0.4, 2.4)], 'c1', n=16)
    P.strip([(0.732, 0.5), (0.612, 1.1), (0.472, 1.6), (0.412, 1.84)], 'stripe', half=0.12)
    P.box(1.9, 0.07, 0.42, 0, 0.27, 1.72, 'c2', bevel=0.03)                                                                                            # front wing
    for sd in (-1, 1):
        P.box(0.06, 0.24, 0.44, sd*0.93, 0.36, 1.72, 'c2', bevel=0.025)
        P.hull([(-0.75, 0.1, 0.5, 0.74, 2.6, sd*0.72), (-0.45, 0.17, 0.46, 0.86, 3, sd*0.7), (0.1, 0.15, 0.46, 0.8, 3, sd*0.7), (0.4, 0.08, 0.5, 0.68, 2.6, sd*0.72)], 'c1', n=10)   # air intakes
        P.cyl(0.11, 0.03, sd*0.7, 0.66, 0.41, DK, rot=(PI/2, 0, 0), seg=8)
        P.box(0.08, 0.72, 0.34, sd*0.6, 1.0, -1.42, 'c2', bevel=0.03)
        pipe(P, sd*0.28, 0.44, -1.72, -1.4, 0.08)
    P.box(2.0, 0.08, 0.5, 0, 1.38, -1.44, 'c1', rot=(0.1, 0, 0), bevel=0.035)                                                                           # back wing
    for sd in (-1, 1): P.box(0.06, 0.26, 0.56, sd*1.0, 1.4, -1.44, 'c2', bevel=0.025)
    cockpit(P, 0)
    P.hull([(-1.5, 0.2, 0.6, 0.78, 2.4), (-1.15, 0.3, 0.6, 1.05, 2.6), (-0.9, 0.34, 0.6, 1.2, 2.6)], 'c1', n=10)                                         # engine cover behind the seat
    return {'hood': [0.69, 0.82, 0.2], 'rear': [0.5, -1.62], 'seat': 0}


def bathtub(P):   # 3 bathtub
    S = 0.28
    P.hull([(-1.5, 0.5, 0.62, 1.42, 3), (-1.3, 0.8, 0.46, 1.45, 4), (-0.4, 0.88, 0.42, 1.36, 4.5), (0.6, 0.88, 0.42, 1.2, 4.5), (1.25, 0.78, 0.46, 1.12, 4), (1.48, 0.5, 0.6, 1.1, 3)], 'c1', n=16)
    P.strip([(1.212, 0.6), (1.132, 1.2), (1.112, 1.46)], 'stripe', half=0.14)
    P.box(1.5, 0.04, 2.5, 0, 1.3, 0, '#9fdcf5', rot=(0.118, 0, 0), bevel=0.015)                                                                        # bath water
    loop(P, 0.86, 1.47, 1.46, 0.085, 'c2', zc=0.0, corner=0.42, yf=1.12, sides=6, per=3)                                                               # rolled rim
    for (x, z) in ((-0.62, 1.0), (0.62, 1.0), (-0.62, -1.05), (0.62, -1.05)):                                                                          # claw feet
        P.sph(0.17, x, 0.32, z, '#e8c860', sy=0.9, seg=8, rings=5); P.limb((x, 0.5, z), (x*0.9, 0.36, z), 0.1, 0.12, '#e8c860', sides=6)
    bar(P, [(0.45, 1.3, -1.42), (0.45, 2.4, -1.42), (0.45, 2.62, -1.3), (0.45, 2.66, -1.0)], 0.06, CHROME, sides=6)                                      # shower
    P.cyl(0.2, 0.1, 0.45, 2.6, -0.92, CHROME, r2=0.08, rot=(0.3, 0, 0), seg=10)
    for (x, y, z, r) in ((-0.5, 1.42, -1.0, 0.17), (-0.2, 1.46, -1.22, 0.14), (0.1, 1.44, -1.15, 0.12), (-0.6, 1.36, -0.6, 0.12), (0.62, 1.3, -0.5, 0.11)):
        P.sph(r, x, y, z, WHITE, seg=8, rings=5)                                                                                                       # bubbles
    P.sph(0.13, 0.5, 1.22, 1.05, '#ffd23a', seg=8, rings=5); P.sph(0.085, 0.5, 1.36, 1.12, '#ffd23a', seg=8, rings=5); P.cyl(0.04, 0.1, 0.5, 1.34, 1.22, '#ff7a1a', r2=0.01, rot=(PI/2, 0, 0), seg=6)   # rubber duck
    cockpit(P, S, back=False, col0=(0, 1.05, 0.5))
    return {'hood': [1.21, 0.95, 0.12], 'rear': [0.9, -1.5], 'seat': S}


def sneaker(P):   # 4 sneaker
    P.hull([(-1.62, 0.55, 0.24, 0.5, 4), (-1.4, 0.82, 0.22, 0.52, 5), (1.2, 0.86, 0.22, 0.52, 5), (1.6, 0.7, 0.22, 0.5, 4), (1.78, 0.4, 0.24, 0.46, 3)], WHITE, n=14)     # sole
    P.hull([(-1.58, 0.5, 0.5, 1.2, 3), (-1.35, 0.78, 0.5, 1.36, 4), (-0.5, 0.8, 0.5, 1.26, 4), (0.3, 0.8, 0.5, 1.04, 3.6), (0.95, 0.74, 0.5, 0.9, 3), (1.2, 0.5, 0.5, 0.7, 2.6)], 'c1', n=16)   # upper
    P.sph(0.8, 0, 0.54, 1.02, 'c2', sy=0.62, sz=0.98, seg=14, rings=8)                                                                                # toe cap
    P.strip([(1.052, 0.3), (0.912, 1.0), (0.792, 1.5)], 'stripe', half=0.0)
    P.box(0.56, 0.1, 0.95, 0, 1.12, 0.2, 'c2', rot=(0.5, 0, 0), bevel=0.045)                                                                           # tongue
    for i in range(4):                                                                                                                                 # laces
        z = 1.05 - i*0.24; y = 0.92 + i*0.085
        bar(P, [(-0.4, y - 0.05, z), (-0.2, y + 0.02, z - 0.03), (0.2, y + 0.02, z + 0.03), (0.4, y - 0.05, z)], 0.035, WHITE, sides=4)
        for sd in (-1, 1): P.cyl(0.06, 0.03, sd*0.42, y - 0.035, z, CHROME, seg=6)
    P.box(1.5, 0.3, 0.1, 0, 1.2, -1.5, 'c2', bevel=0.045)                                                                                              # heel tab
    P.ring(0.17, 0.05, 0, 1.5, -1.5, 'c2', rot=(0, PI/2, 0), seg=10, sides=5)
    for sd in (-1, 1): P.box(0.04, 0.2, 1.0, sd*0.81, 0.82, -0.6, 'c2', rot=(0.35, 0, 0), bevel=0.015)                                                  # side swoosh
    cockpit(P, 0.12, back=False, col0=(0, 1.0, 0.45))
    return {'hood': [0.93, 0.95, 0.2], 'rear': [0.85, -1.6], 'seat': 0.12}


def wagon(P):     # 5 wagon
    S = 0.12
    P.hull([(-1.5, 0.74, 0.52, 1.08, 5), (-1.38, 0.9, 0.46, 1.12, 6), (1.38, 0.9, 0.46, 1.12, 6), (1.5, 0.74, 0.52, 1.08, 5)], 'c1', n=16)
    loop(P, 0.88, 1.47, 1.12, 0.075, 'c2', corner=0.24, sides=6)
    P.strip([(1.132, 0.6), (1.132, 1.4)], 'stripe', half=0.14)
    P.box(1.5, 0.04, 1.6, 0, 1.115, -0.35, DK, bevel=0.015)                                                                                            # the inside of the bed
    bar(P, [(0, 0.8, -1.48), (0, 1.0, -1.7), (0, 2.5, -2.0)], 0.07, DK, sides=6)                                                                        # pull handle
    P.ring(0.22, 0.06, 0, 2.72, -2.04, DK, rot=(-0.2, 0, 0), seg=10, sides=5)
    for sd in (-1, 1): P.box(0.03, 0.3, 1.2, sd*0.905, 0.8, 0, WHITE, bevel=0.012)                                                                      # side flash
    cockpit(P, S, back=False, col0=(0, 1.05, 0.5))
    return {'hood': [1.14, 1.0, 0], 'rear': [0.8, -1.52], 'seat': S}


def tractor(P):   # 6 tractor
    P.hull([(-1.55, 0.6, 0.36, 0.62, 4), (-1.35, 0.76, 0.34, 0.66, 4.5), (0.1, 0.76, 0.34, 0.66, 4.5), (0.3, 0.5, 0.38, 0.62, 4)], DK, n=12)             # chassis
    P.hull([(-0.05, 0.42, 0.56, 1.2, 4), (0.15, 0.5, 0.52, 1.4, 4.5), (1.3, 0.5, 0.52, 1.36, 4.5), (1.52, 0.44, 0.56, 1.3, 4), (1.6, 0.3, 0.64, 1.2, 3.5)], 'c1', n=16)   # hood
    P.strip([(1.412, 0.2), (1.372, 1.3), (1.312, 1.52)], 'stripe', half=0.13)
    P.box(0.6, 0.5, 0.05, 0, 0.94, 1.6, DK, bevel=0.02)                                                                                                # grille
    for i in range(4): P.box(0.54, 0.035, 0.03, 0, 0.78 + i*0.11, 1.63, CHROME, bevel=0)
    for sd in (-1, 1): lamp(P, sd*0.4, 1.14, 1.56, 0.11)
    P.cyl(0.075, 1.0, 0.3, 1.86, 1.05, SEAT, seg=8); P.cyl(0.12, 0.24, 0.3, 2.42, 1.05, SEAT, seg=8); P.cyl(0.14, 0.03, 0.3, 2.56, 1.05, CHROME, seg=8)  # exhaust stack
    for sd in (-1, 1):                                                                                                                                 # mud guards over the back wheels
        pts = [(sd*0.8, 0.7 + math.sin(a)*0.86, -1.05 + math.cos(a)*0.86) for a in [math.radians(v) for v in (25, 50, 75, 100, 125, 150)]]
        P.tube(pts, [0.1, 0.14, 0.15, 0.15, 0.14, 0.1], 'c1', sides=4)
    P.box(0.9, 0.16, 0.7, 0, 0.74, -0.4, 'c2', bevel=0.06)                                                                                             # seat
    cockpit(P, 0, backc='c2', col0=(0, 1.1, 0.25))
    P.box(0.5, 0.2, 0.3, 0, 0.6, -1.6, GREY, bevel=0.06)                                                                                               # hitch
    return {'hood': [1.4, 0.75, 0.03], 'rear': [0.95, -0.9], 'seat': 0}


def rocket(P):    # 7 rocket
    S = 0.32
    P.hull([(-1.62, 0.42, 0.42, 1.2, 2), (-1.3, 0.64, 0.22, 1.42, 2), (-0.4, 0.72, 0.16, 1.44, 2), (0.45, 0.68, 0.2, 1.24, 2), (1.1, 0.56, 0.3, 1.12, 2)], 'c1', n=16)
    P.hull([(1.1, 0.565, 0.295, 1.125, 2), (1.6, 0.4, 0.42, 0.98, 2), (2.0, 0.2, 0.56, 0.84, 2), (2.2, 0.05, 0.66, 0.74, 2)], 'c2', n=16)              # nose cone
    P.strip([(1.452, -0.4), (1.252, 0.45), (1.132, 1.08)], 'stripe', half=0.12)
    P.ring(0.58, 0.035, 0, 0.71, 1.1, CHROME, seg=16, sides=4, sx=0.98, sy=0.72)
    P.cyl(0.42, 0.34, 0, 0.8, -1.76, SEAT, r2=0.56, rot=(PI/2, 0, 0), seg=14)                                                                          # engine bell
    P.cyl(0.36, 0.02, 0, 0.8, -1.94, '#ff7a1a', rot=(PI/2, 0, 0), seg=12)
    P.box(0.1, 0.9, 0.85, 0, 1.75, -1.2, 'c2', rot=(-0.5, 0, 0), bevel=0.045)                                                                          # fins
    for sd in (-1, 1):
        P.box(0.75, 0.1, 0.8, sd*0.86, 0.34, -1.35, 'c2', rot=(0, sd*0.35, -sd*0.35), bevel=0.045)
        P.sph(0.2, sd*0.64, 0.88, 0.5, GLASS, sx=0.45, seg=10, rings=6); P.ring(0.2, 0.04, sd*0.685, 0.88, 0.5, CHROME, rot=(0, PI/2, 0), seg=10, sides=4)   # portholes
    P.ring(0.5, 0.06, 0, 1.2, -0.3, DK, rot=(PI/2, 0, 0), seg=12, sides=5, sx=0.9, sy=1.25)                                                            # cockpit rim
    cockpit(P, S, back=False, col0=(0, 1.2, 0.5))
    return {'hood': [1.26, 0.45, 0.14], 'rear': [0.85, -1.96], 'seat': S}


def cart(P):      # 8 shopping cart
    S = 0.3
    P.box(1.56, 0.1, 2.5, 0, 0.6, 0, 'c1', bevel=0.04)                                                                                                 # floor
    loop(P, 0.8, 1.26, 0.66, 0.05, 'c1', corner=0.16, per=2, sides=4)
    loop(P, 0.86, 1.34, 1.95, 0.065, 'c1', corner=0.2, per=2, yf=1.42, sides=5)                                                                        # top rail, lower at the front
    loop(P, 0.83, 1.3, 1.3, 0.035, 'c1', corner=0.18, per=2, yf=1.04, sides=4)
    top = lambda z: 1.95 + (1.42 - 1.95)*((z + 1.34)/2.68)
    for sd in (-1, 1):
        for i in range(8): z = -1.12 + i*0.32; P.tube([(sd*0.8, 0.66, z*0.94), (sd*0.86, top(z), z)], 0.028, 'c1', sides=4, caps=False)
    for i in range(6):
        x = -0.62 + i*0.248
        P.tube([(x*0.93, 0.66, 1.26), (x, top(1.34), 1.34)], 0.028, 'c1', sides=4, caps=False); P.tube([(x*0.93, 0.66, -1.26), (x, top(-1.34), -1.34)], 0.028, 'c1', sides=4, caps=False)
    for sd in (-1, 1): bar(P, [(sd*0.8, 1.95, -1.3), (sd*0.8, 2.3, -1.62)], 0.06, CHROME)
    P.cyl(0.1, 1.9, 0, 2.32, -1.64, 'c2', rot=(0, 0, PI/2), seg=10)                                                                                    # push handle
    P.box(1.3, 0.5, 0.04, 0, 1.25, -1.33, 'c2', bevel=0.015)                                                                                           # child seat flap
    P.box(1.2, 0.08, 1.1, 0, 0.72, -0.3, SEAT, bevel=0.03)
    cockpit(P, S, back=False, col0=(0, 0.66, 0.6))
    return {'hood': [0.66, 0.7, 0], 'rear': [1.25, -1.36], 'seat': S}


def hotdog(P):    # 9 hot dog
    S = 0.2
    BUN = '#e2a23a'
    for sd in (-1, 1):
        P.sph(1.0, sd*0.42, 0.78, 0, BUN, sx=0.56, sy=0.58, sz=1.7, seg=14, rings=10)
        P.sph(1.0, sd*0.3, 0.92, 0, '#f3d9a0', sx=0.42, sy=0.5, sz=1.62, seg=10, rings=8)                                                              # the soft inside of the bun
    P.hull([(-2.0, 0.12, 0.92, 1.16, 2), (-1.85, 0.3, 0.74, 1.34, 2), (-1.5, 0.4, 0.64, 1.44, 2), (1.5, 0.4, 0.64, 1.44, 2), (1.85, 0.3, 0.74, 1.34, 2), (2.0, 0.12, 0.92, 1.16, 2)], 'c1', n=12)   # the sausage
    for (z0, z1) in ((0.55, 1.75), (-1.75, -0.85)):                                                                                                    # mustard
        pts = []; n = 9
        for i in range(n): z = z0 + (z1 - z0)*i/(n - 1); pts.append(((0.2 if i % 2 else -0.2), 1.45 - (0.07 if abs(z) > 1.5 else 0), z))
        P.tube(pts, 0.055, '#f2c400', sides=5)
    P.hull([(-1.3, 0.7, 0.3, 0.46, 5), (1.3, 0.7, 0.3, 0.46, 5)], 'c2', n=10)                                                                           # paper tray
    cockpit(P, S, back=False, col0=(0, 1.3, 0.5))
    return {'hood': [1.46, 1.2, 0], 'rear': [0.8, -1.72], 'seat': S}


def bus(P):       # 10 school bus
    S = 0.2
    P.hull([(-1.6, 0.8, 0.52, 1.42, 5), (-1.5, 0.9, 0.46, 1.5, 6), (0.55, 0.9, 0.46, 1.5, 6), (0.7, 0.86, 0.46, 1.22, 5.5), (1.5, 0.84, 0.46, 1.14, 5.5), (1.66, 0.74, 0.52, 1.06, 5)], 'c1', n=16)
    P.strip([(1.232, 0.72), (1.152, 1.5), (1.072, 1.66)], 'stripe', half=0.14)
    for sd in (-1, 1):
        P.box(0.03, 0.09, 2.1, sd*0.905, 0.84, -0.5, DK, bevel=0)                                                                                  # black side stripe
        for i in range(3): P.box(0.04, 0.34, 0.5, sd*0.9, 1.2, -1.2 + i*0.64, '#2c3a4a', bevel=0)
        lamp(P, sd*0.58, 0.9, 1.64, 0.13); P.sph(0.07, sd*0.6, 1.3, -1.6, TAIL, sz=0.5, seg=8, rings=4)
        P.sph(0.07, sd*0.68, 1.56, 0.5, '#ff7a1a', seg=8, rings=4)                                                                                     # flashers
    P.box(1.9, 0.2, 0.16, 0, 0.5, 1.7, DK, bevel=0.06); P.box(1.86, 0.2, 0.16, 0, 0.5, -1.64, 'c2', bevel=0.06)                                         # bumpers
    P.box(0.8, 0.34, 0.05, 0, 0.82, 1.66, DK, bevel=0.02)
    for i in range(3): P.box(0.72, 0.035, 0.03, 0, 0.72 + i*0.1, 1.69, CHROME, bevel=0)
    P.box(1.6, 0.2, 0.05, 0, 1.5, 0.6, GLASS, rot=(-0.2, 0, 0), bevel=0.02)                                                                            # low windscreen
    loop(P, 0.72, 0.9, 1.5, 0.05, DK, zc=-0.45, corner=0.2, per=2, sides=4)                                                                            # the open roof
    P.cyl(0.2, 0.04, -0.95, 1.18, 0.2, TAIL, rot=(0, 0, PI/2), seg=8); P.box(0.03, 0.06, 0.24, -0.975, 1.18, 0.2, WHITE, bevel=0)                    # stop sign
    cockpit(P, S, back=False, col0=(0, 1.25, 0.55))
    return {'hood': [1.2, 1.1, 0.1], 'rear': [0.95, -1.64], 'seat': S}


def helmet(P):    # 11 football helmet
    S = 0.92
    P.hull([(-1.5, 0.7, 0.3, 0.6, 4), (-1.3, 0.86, 0.28, 0.64, 5), (1.2, 0.86, 0.28, 0.64, 5), (1.45, 0.7, 0.3, 0.6, 4)], DK, n=12)                     # chassis
    P.sph(1.0, 0, 1.0, -0.35, 'c1', sx=0.92, sy=1.15, sz=1.42, seg=18, rings=12)                                                                       # shell
    arc = [(1.0 + 1.165*math.sin(a), -0.35 + 1.435*math.cos(a)) for a in [0.06 + (PI - 0.12)*i/16 for i in range(17)]]
    P.strip(arc, 'c2', half=0.2)                                                                                                                       # stripe over the top
    for sd in (-1, 1): P.strip([(y - 0.004, z) for (y, z) in arc], WHITE, half=0.035, cx=sd*0.3)
    P.sph(0.5, 0, 0.86, 0.72, DK, sx=1.3, sy=0.86, sz=0.8, seg=12, rings=7)                                                                            # the face opening
    for y, w, z in ((0.62, 0.86, 1.5), (0.95, 0.9, 1.56), (1.28, 0.84, 1.48)):                                                                         # face mask
        bar(P, [(-0.84, y + 0.1, 0.55), (-w, y, 1.0), (-w*0.6, y, z), (0, y, z + 0.1), (w*0.6, y, z), (w, y, 1.0), (0.84, y + 0.1, 0.55)], 0.055, CHROME, sides=5)
    for x in (-0.36, 0.36): bar(P, [(x, 0.6, 1.54), (x, 0.95, 1.6), (x, 1.3, 1.52)], 0.05, CHROME)
    for sd in (-1, 1): P.cyl(0.16, 0.04, sd*0.905, 1.0, -0.2, DK, rot=(0, 0, PI/2), seg=10)                                                             # ear holes
    P.ring(0.5, 0.07, 0, 2.0, -0.28, DK, rot=(PI/2 + 0.1, 0, 0), seg=14, sides=5, sy=0.8)                                                              # the seat on top
    cockpit(P, S, back=False, col0=(0, 1.85, 0.45))
    return {'hood': [2.17, -0.3, 0.06], 'rear': [0.9, -1.8], 'seat': S}


KARTS = [classic, buggy, sleek, bathtub, sneaker, wagon, tractor, rocket, cart, hotdog, bus, helmet]
NAMES = ['Classic', 'Buggy', 'Sleek Racer', 'Bathtub', 'Sneaker', 'Wagon', 'Tractor', 'Rocket', 'Shopping Cart', 'Hot Dog', 'School Bus', 'Helmet']
RS = {1: 1.15, 6: 1.55}; LIFT = {1: 0.18, 6: 0.05}     # back wheel size and ride height, from js/models.js (for the pictures only)


def render_setup():
    sc = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 360, 300; sc.render.film_transparent = False; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.6, 0.7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.1; sc.world = w
    cam = bpy.data.cameras.new('c'); cam.lens = 60; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3.0; so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    return co, so


def main():
    path = os.path.join(GAME, 'models', 'karts.json')
    data = json.load(open(path)) if ONLY and os.path.exists(path) else {'v': 1, 'karts': {}}
    cam = sun = None
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); cam, sun = render_setup()
    for ki in (ONLY or range(len(KARTS))):
        P = Part('body'); meta = KARTS[ki](P)
        palette = list(P.roles); lo = P.lo(0.45)
        rec = dict(meta); rec['pal'] = palette; rec['parts'] = {'body': P.pack(palette), 'body_lo': lo.pack(palette)}
        data['karts'][str(ki)] = rec
        print('KART %2d %-14s %5d tris (far copy %5d)' % (ki, NAMES[ki], rec['parts']['body']['tris'], rec['parts']['body_lo']['tris']))
        if SHOTS:
            cols = {'c1': PAINT[ki], 'c2': shade(PAINT[ki], 0.62), 'stripe': '#f4f4f4'}
            W = Part('wheels'); lift = LIFT.get(ki, 0)
            for sd in (-1, 1):
                W.cyl(0.42, 0.4, sd*1.18, 0.42 - lift, 1.0, '#26282c', rot=(0, 0, PI/2), seg=16); W.cyl(0.42*RS.get(ki, 1), 0.4, sd*1.18, 0.42*RS.get(ki, 1) - lift, -1.05, '#26282c', rot=(0, 0, PI/2), seg=16)
            W.sph(0.5, 0, 1.83 + meta['seat'], -0.25, '#f2c29b', seg=14, rings=9); W.sph(0.5, 0, 0.9 + meta['seat'], -0.25, '#777f88', sx=0.8, sy=0.86, sz=0.66)   # a stand-in driver
            obs = [P.to_object(cols), W.to_object(cols)]
            for vi, ang in enumerate((0, 0.75, PI - 0.5)):
                p = Vector((math.sin(ang)*9.5, 1.3 + (0.6 if vi == 0 else 2.6), math.cos(ang)*9.5)); cam.location = p
                f = (Vector((0, 1.15, 0)) - p).normalized(); rt = f.cross(Vector((0, 1, 0))).normalized(); up = rt.cross(f)
                cam.matrix_world = Matrix.Translation(p) @ Matrix((rt, up, -f)).transposed().to_4x4()
                l = Vector((math.sin(ang - 0.5), 0.9, math.cos(ang - 0.5))); sun.rotation_euler = (-l).to_track_quat('-Z', 'Y').to_euler()
                bpy.context.scene.render.filepath = os.path.join(SHOTS, 'k%d-%d.png' % (ki, vi)); bpy.ops.render.render(write_still=True)
            for o in obs: bpy.data.objects.remove(o)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(path, 'w'), separators=(',', ':'))
    print('wrote', path, os.path.getsize(path), 'bytes')


main()
