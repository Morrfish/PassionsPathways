# The eight odd racers. This file is run inside build_racers.py (it uses its helpers) and fills WEIRD.
# Each builder returns (body part, [left arm, right arm], extra parts, meta). The part called 'own' is the racer's
# own headgear (helmet, pirate hat, comb ...); the game leaves it off when the player picks a hat in the garage.


def eye(P, x, y, z, r, iris='#2a1a12', sz=0.5, pupil=None):
    P.sph(r, x, y, z, WHITE, sz=sz, seg=10, rings=7)
    P.sph(r*0.56, x, y - r*0.05, z + r*sz*0.62, iris, sz=0.45, seg=8, rings=6)
    if pupil: P.sph(r*0.3, x, y - r*0.05, z + r*sz*0.62 + r*0.2, pupil, sz=0.4, seg=6, rings=5)
    P.sph(r*0.2, x + r*0.22, y + r*0.2, z + r*sz*0.62 + r*0.24, WHITE, sz=0.5, seg=6, rings=4)


def grin(P, y, z, w=0.16, lip='#7a3028', teeth=True, tongue=False, h=0.6):
    P.sph(w, 0, y, z, MOUTH, sy=h, sz=0.3, seg=10, rings=6)
    if teeth: P.sph(w*0.78, 0, y + w*h*0.45, z + w*0.13, WHITE, sy=0.3, sz=0.3, seg=8, rings=4)
    if tongue: P.sph(w*0.5, 0, y - w*h*0.45, z + w*0.17, '#e0606a', sy=0.5, sz=0.4, seg=8, rings=5)
    P.ring(w*1.1, 0.014, 0, y + w*h*0.75, z + w*0.1, lip, a0=PI + 0.3, a1=2*PI - 0.3, sy=1.0, seg=6, sides=4)


def waffles():
    P = Part('body'); W, WD = '#e2a23a', '#c4822a'
    torso(P, yoke=None)
    for sd in (-1, 1): P.box(0.3, 0.2, 0.3, sd*0.5, 1.22, 0, '#ffe066', bevel=0.05); P.sph(0.2, sd*0.42, 1.12, 0, GREY, sy=0.5, seg=8, rings=5)
    P.cyl(0.6, 0.3, 0, 1.72, 0, W, rot=(PI/2, 0, 0), seg=18); P.ring(0.57, 0.07, 0, 1.72, 0.1, WD, seg=16, sides=5)
    for i in (-1, 0, 1):
        P.box(0.045, 0.95 - abs(i)*0.2, 0.05, i*0.27, 1.72, 0.145, WD, bevel=0.012); P.box(0.95 - abs(i)*0.2, 0.045, 0.05, 0, 1.72 + i*0.27, 0.145, WD, bevel=0.012)
    for sd in (-1, 1):
        eye(P, sd*0.2, 1.82, 0.19, 0.14)
        P.ring(0.11, 0.02, sd*0.2, 1.98, 0.22, '#6b3a16', a0=0.6, a1=PI - 0.6, sy=0.5, seg=5, sides=4)
    grin(P, 1.52, 0.2, w=0.19, tongue=True)
    A, reach = arms('suit', YEL, cuff='trim')
    own = Part('own')
    own.dome(0.56, 0, 2.0, -0.02, '#b8bec4', sx=1.02, sy=0.82, sz=0.62, cut=0.0, seg=14, rings=8)
    own.ring(0.57, 0.035, 0, 2.01, -0.02, '#8d9399', rot=(PI/2, 0, 0), sy=0.62, seg=16, sides=5)
    for i in range(-2, 3): own.box(0.03, 0.18, 0.03, i*0.13, 2.16, 0.3 - abs(i)*0.03, '#5a6068', bevel=0)
    own.blob([(0, 2.5, 0.05, 0.13), (0, 2.6, -0.12, 0.15), (0, 2.58, -0.32, 0.15), (0, 2.42, -0.48, 0.13), (0, 2.24, -0.55, 0.1)], '#c8102e', res=0.06, faces=110)
    return P, A, {'own': own}, {'top': [2.26, 0.45], 'sh': [0.42, 1.2, 0.02], 'reach': round(reach, 3)}


def sloth():
    P = Part('body'); F, FD, TAN = '#8a5a34', '#74492a', '#d9b88a'
    P.sph(0.52, 0, 0.95, 0, F, sx=1.0, sy=1.1, sz=0.86, seg=16, rings=10)
    for sd in (-1, 1):                                          # the open jacket
        P.sph(0.36, sd*0.27, 0.98, 0.16, 'suit', sx=0.75, sy=1.3, sz=0.9, seg=10, rings=8)
        P.tube([(sd*0.1, 0.62, 0.47), (sd*0.13, 1.0, 0.49), (sd*0.24, 1.3, 0.3)], 0.035, 'trim', sides=5)
    P.ring(0.17, 0.014, 0, 1.25, 0.4, YEL, rot=(0.5, 0, 0), sy=1.2, a0=PI, a1=2*PI, seg=8, sides=4)
    P.sph(0.11, 0, 1.03, 0.5, '#d8dce4', seg=8, rings=6)
    P.sph(0.47, 0, 1.75, 0, F, sx=1.08, sy=0.98, seg=18, rings=11)
    P.blob([(-0.2, 2.2, 0, 0.1), (0, 2.26, 0.02, 0.11), (0.2, 2.2, 0, 0.1), (-0.42, 2.0, 0, 0.1), (0.42, 2.0, 0, 0.1), (0, 2.18, -0.2, 0.12)], F, res=0.06, faces=150)
    P.sph(0.37, 0, 1.7, 0.2, TAN, sx=1.0, sy=0.88, sz=0.72, seg=14, rings=9)
    P.sph(0.075, 0, 1.68, 0.5, '#2a1a12', sx=1.3, sy=0.8, seg=8, rings=6)
    grin(P, 1.52, 0.42, w=0.15, teeth=False, tongue=True)
    for sd in (-1, 1):                                          # star sunglasses
        P.star(0.21, 0.105, 0.05, sd*0.21, 1.84, 0.47, '#ffd23a', rot=(0, sd*0.18, sd*0.2))
        P.star(0.135, 0.07, 0.05, sd*0.21, 1.84, 0.49, '#5a2a8a', rot=(0, sd*0.18, sd*0.2))
    P.box(0.1, 0.04, 0.04, 0, 1.85, 0.5, '#ffd23a', bevel=0.012)
    L, R = Part('armL'), Part('armR')
    for a in (L, R):
        a.limb((0, 0, 0), (0, 0.74, 0), 0.13, 0.11, F); a.sph(0.13, 0, 0.82, 0, FD, seg=10, rings=7)
    return P, [L, R], {}, {'top': [2.2, 0.46], 'sh': [0.5, 1.22, 0.02], 'reach': 0.82}


def grandma():
    P = Part('body'); hy = 1.72; SK, HAIR = '#f2c8a8', '#e4e4ea'
    torso(P, w=0.92)
    face(P, SK, '#9a9aa4', hy=hy, eye='#5a4a3a')
    for sd in (-1, 1): P.sph(0.07, sd*0.27, hy - 0.1, 0.38, '#f0a8a0', sz=0.3, seg=8, rings=5)       # rosy cheeks
    balls = []
    for sd in (-1, 1):
        for j in range(4):
            ca = math.radians(80 + j*26); sn, cs = sd*math.sin(ca), math.cos(ca)
            balls += [(sn*0.5, hy + 0.28, cs*0.5 - 0.03, 0.155), (sn*0.55, hy + 0.04, cs*0.54 - 0.03, 0.155), (sn*0.5, hy - 0.2, cs*0.5 - 0.05, 0.125)]
        balls += [(sd*0.2, hy + 0.44, 0.2, 0.12), (sd*0.4, hy + 0.33, 0.13, 0.125), (sd*0.2, hy + 0.46, -0.08, 0.14)]
    balls += [(0, hy + 0.46, 0.22, 0.11), (0, hy + 0.28, -0.5, 0.155), (0, hy + 0.02, -0.54, 0.155)]
    P.blob(balls, HAIR, res=0.05, faces=340)
    P.ring(0.5, 0.035, 0, hy + 0.36, 0.0, '#d11f3a', rot=(PI/2 + 0.35, 0, 0), a0=0.1, a1=PI - 0.1, seg=10, sides=5)   # hair band
    glasses(P, '#1c1c20', hy=hy, thick=0.02, sx=1.2, sy=0.8)
    for sd in (-1, 1): P.cyl(0.035, 0.1, sd*0.33, hy + 0.12, 0.47, '#1c1c20', r2=0.0, rot=(0, 0, -sd*0.9), seg=6)        # the cat-eye corners
    for sd in (-1, 1):                                          # jet pack
        P.cyl(0.19, 0.62, sd*0.28, 1.0, -0.46, '#c8102e', seg=9); P.sph(0.19, sd*0.28, 1.31, -0.46, '#c8102e', sy=1.5, seg=9, rings=5)
        P.cyl(0.13, 0.16, sd*0.28, 0.63, -0.46, '#ffd23a', r2=0.17, seg=8); P.ring(0.19, 0.02, sd*0.28, 1.1, -0.46, GREY, rot=(PI/2, 0, 0), seg=8, sides=3)
    A, reach = arms('suit', SK)
    own = Part('own'); own.blob([(0, hy + 0.62, -0.1, 0.17), (0.1, hy + 0.56, -0.14, 0.12), (-0.1, hy + 0.56, -0.14, 0.12)], HAIR, res=0.06, faces=130)
    return P, A, {'own': own}, {'top': [hy + 0.5, 0.5], 'sh': [0.38, 1.2, 0.02], 'reach': round(reach, 3)}


def pickle():
    P = Part('body'); G, GD = '#5f9a2c', '#4a7f20'
    P.cyl(0.42, 1.0, 0, 1.3, 0, G, seg=16, caps=False); P.sph(0.42, 0, 1.8, 0, G, seg=16, rings=10)
    for i in range(9): P.sph(0.06, math.sin(i*2.1 + 2.6)*0.4, 1.42 + i*0.085, math.cos(i*2.1 + 2.6)*0.4, GD, seg=6, rings=5)
    P.cyl(0.5, 0.75, 0, 0.9, 0, 'suit', r2=0.44, seg=16)                                           # the captain's coat
    for sd in (-1, 1):
        P.tube([(sd*0.07, 0.56, 0.5), (sd*0.08, 1.0, 0.47), (sd*0.2, 1.27, 0.4)], 0.03, 'trim', sides=5)
        P.sph(0.035, sd*0.17, 0.85, 0.47, 'trim', seg=6, rings=5); P.sph(0.035, sd*0.17, 1.05, 0.455, 'trim', seg=6, rings=5)
        P.sph(0.17, sd*0.4, 1.24, 0, 'trim', sy=0.45, seg=8, rings=5)
    P.ring(0.45, 0.06, 0, 1.28, 0, 'suit', rot=(PI/2, 0, 0), seg=14, sides=5)
    eye(P, 0.17, 1.8, 0.34, 0.12, iris='#3a7a3a', pupil='#1a1a1a')
    P.ring(0.1, 0.02, 0.17, 1.95, 0.36, GD, a0=0.6, a1=PI - 0.6, sy=0.5, seg=5, sides=4)
    P.sph(0.12, -0.17, 1.8, 0.365, DARK, sz=0.3, seg=10, rings=6)                                   # eye patch and its strap
    P.ring(0.43, 0.018, 0, 1.84, 0, DARK, rot=(PI/2 - 0.2, 0, 0.25), seg=16, sides=4)
    grin(P, 1.55, 0.37, w=0.2, lip=GD, tongue=True)
    P.ring(0.425, 0.06, 0, 1.99, 0, '#d11f3a', rot=(PI/2, 0, 0), seg=16, sides=5)                    # bandana with a knot at the side
    P.sph(0.08, 0.42, 1.97, -0.08, '#d11f3a', seg=6, rings=5); P.limb((0.44, 1.95, -0.1), (0.62, 1.78, -0.16), 0.05, 0.02, '#d11f3a', sides=5); P.limb((0.44, 1.95, -0.1), (0.56, 1.7, -0.05), 0.045, 0.02, '#d11f3a', sides=5)
    A, reach = arms('suit', G, cuff='trim')
    own = Part('own'); BK = '#2a2c30'
    own.sph(0.6, 0, 2.14, 0, BK, sx=1.25, sy=0.2, sz=0.75, seg=14, rings=6)
    own.dome(0.42, 0, 2.14, 0, BK, sx=1.25, sy=0.95, sz=0.62, seg=14, rings=8)
    own.tube([(-0.75, 2.17, 0.0), (-0.5, 2.22, 0.36), (0, 2.26, 0.47), (0.5, 2.22, 0.36), (0.75, 2.17, 0.0)], 0.03, YEL, sides=5)
    own.sph(0.07, 0, 2.36, 0.26, WHITE, sz=0.4, seg=8, rings=5)
    return P, A, {'own': own}, {'top': [2.2, 0.42], 'sh': [0.46, 1.18, 0.02], 'reach': round(reach, 3)}


def bigfoot():
    P = Part('body'); F, FL, TAN = '#7a4a26', '#96633a', '#e0aa80'
    P.sph(0.66, 0, 1.05, 0, F, sx=1.0, sy=1.12, sz=0.86, seg=14, rings=9)
    P.sph(0.4, 0, 1.0, 0.3, FL, sx=1.0, sy=1.3, sz=0.62, seg=10, rings=8)
    for sd in (-1, 1):                                          # vest
        P.sph(0.44, sd*0.36, 1.1, 0.1, 'suit', sx=0.72, sy=1.3, sz=1.05, seg=10, rings=8)
        P.tube([(sd*0.16, 0.66, 0.56), (sd*0.18, 1.1, 0.58), (sd*0.3, 1.5, 0.38)], 0.035, 'trim', sides=5)
    hy = 2.0
    P.sph(0.52, 0, hy, 0, F, seg=16, rings=10)
    P.blob([(-0.3, hy + 0.42, 0, 0.12), (0, hy + 0.5, 0, 0.12), (0.3, hy + 0.42, 0, 0.12), (-0.5, hy + 0.1, 0, 0.13), (0.5, hy + 0.1, 0, 0.13), (-0.48, hy - 0.2, 0.05, 0.13), (0.48, hy - 0.2, 0.05, 0.13)], F, res=0.06, faces=120)
    P.sph(0.37, 0, hy + 0.02, 0.32, TAN, sx=1.0, sy=0.85, sz=0.62, seg=14, rings=9)
    for sd in (-1, 1):
        eye(P, sd*0.15, hy + 0.1, 0.5, 0.09, iris='#5a3a1a')
        P.ring(0.1, 0.03, sd*0.16, hy + 0.22, 0.5, F, a0=0.5, a1=PI - 0.5, sy=0.45, seg=5, sides=5)
    P.sph(0.085, 0, hy - 0.02, 0.56, '#c88a68', sx=1.2, sy=0.85, seg=8, rings=6)
    grin(P, hy - 0.17, 0.52, w=0.16)
    P.blob([(-0.33, hy - 0.3, 0.26, 0.15), (0, hy - 0.46, 0.36, 0.16), (0.33, hy - 0.3, 0.26, 0.15), (-0.18, hy - 0.5, 0.28, 0.13), (0.18, hy - 0.5, 0.28, 0.13), (0, hy - 0.62, 0.26, 0.1)], FL, res=0.06, faces=130)
    L, R = Part('armL'), Part('armR')
    for a in (L, R):
        a.limb((0, 0, 0), (0, 0.8, 0), 0.16, 0.14, F); a.sph(0.15, 0, 0.9, 0, FL, seg=10, rings=7)
    own = Part('own')
    own.dome(0.5, 0, hy + 0.2, -0.03, '#c8102e', rot=(-0.15, 0, 0), cut=0.15, sx=1.0, sy=0.9)
    own.dome(0.505, 0, hy + 0.2, -0.02, '#a7b1b7', rot=(0.75, 0, 0), cut=0.62, sy=0.9)
    own.sph(0.3, 0, hy + 0.3, 0.52, '#c8102e', sx=1.2, sy=0.13, sz=1.0, rot=(0.15, 0, 0), seg=12, rings=5)
    own.sph(0.045, 0, hy + 0.66, -0.06, '#c8102e', sy=0.6, seg=6, rings=4)
    return P, [L, R], {'own': own}, {'top': [2.52, 0.5], 'sh': [0.66, 1.3, 0.04], 'reach': 0.9, 'hands': [0.27, 1.24, 0.9]}


def cluck():
    P = Part('body'); M, ML = '#a7b1b7', '#b8bec4'
    P.sph(0.56, 0, 1.0, 0, 'suit', sx=0.96, sy=1.0, sz=0.9, seg=18, rings=11)
    P.box(0.34, 0.3, 0.08, 0, 0.98, 0.49, YEL, bevel=0.03)
    for i in range(3): P.box(0.22, 0.03, 0.03, 0, 0.9 + i*0.08, 0.54, '#b98a00', bevel=0.008)
    P.ring(0.5, 0.03, 0, 1.36, 0, 'trim', rot=(PI/2, 0, 0), sx=0.62, sy=0.6, seg=12, sides=5)
    P.box(0.1, 0.5, 0.5, 0, 1.25, -0.6, '#c8102e', rot=(-0.6, 0, 0), bevel=0.04)                       # tail fin
    hy = 1.8
    P.sph(0.47, 0, hy, 0.03, ML, seg=16, rings=10)
    for sd in (-1, 1):
        eye(P, sd*0.19, hy + 0.1, 0.37, 0.17, iris='#1a1a1a', sz=0.5)
        P.cyl(0.1, 0.12, sd*0.48, hy, 0.03, GREY, rot=(0, 0, PI/2), seg=10); P.sph(0.05, sd*0.56, hy, 0.03, '#5a6068', seg=6, rings=5)
    P.cyl(0.15, 0.3, 0, hy - 0.08, 0.57, YEL, r2=0.0, rot=(PI/2 - 0.1, 0, 0), seg=10)                   # beak
    P.cyl(0.11, 0.2, 0, hy - 0.17, 0.5, '#e08a1e', r2=0.0, rot=(PI/2 + 0.25, 0, 0), seg=8)
    P.sph(0.085, 0, hy - 0.36, 0.38, '#d11f3a', sy=1.4, sz=0.8, seg=8, rings=6)                          # wattle
    L, R = Part('armL'), Part('armR')
    for a in (L, R):
        a.limb((0, 0, 0), (0, 0.72, 0), 0.11, 0.09, '#c8102e'); a.cyl(0.1, 0.07, 0, 0.36, 0, YEL, seg=8); a.sph(0.115, 0, 0.8, 0, GREY, seg=10, rings=7)
    own = Part('own')
    for i in (-1, 0, 1): own.sph(0.15, 0, hy + 0.5 - abs(i)*0.07, 0.03 + i*0.19, '#e8243a', sx=0.75, sy=1.25, seg=8, rings=6)
    return P, [L, R], {'own': own}, {'top': [2.26, 0.46], 'sh': [0.52, 1.18, 0.02], 'reach': 0.8}


def noodle():
    P = Part('body'); B, N = '#f4f1e8', '#f2c94a'
    torso(P, w=0.9, panel=None, yoke=None)
    for sd in (-1, 1):
        P.tube([(sd*0.03, 0.6, 0.325), (sd*0.05, 1.0, 0.33), (sd*0.2, 1.3, 0.2)], 0.022, shade(B, 0.82), sides=4)   # lapels
        P.cyl(0.085, 0.16, sd*0.1, 1.27, 0.3, 'trim', r2=0.02, rot=(0, 0, sd*PI/2), seg=8)                          # bow tie
    P.sph(0.045, 0, 1.27, 0.31, 'trim', seg=6, rings=5)
    P.box(0.14, 0.12, 0.03, 0.2, 0.95, 0.3, shade(B, 0.9), rot=(0, 0.35, 0), bevel=0.012); P.box(0.03, 0.1, 0.03, 0.22, 1.02, 0.31, '#d11f3a', bevel=0.008)
    by = 2.0
    P.dome(0.6, 0, by, 0, B, rot=(PI, 0, 0), cut=0.0, seg=20, rings=12, sy=1.0)                         # the bowl is his head
    P.ring(0.6, 0.05, 0, by, 0, '#d11f3a', rot=(PI/2, 0, 0), seg=20, sides=5)
    P.ring(0.555, 0.02, 0, by - 0.2, 0, YEL, rot=(PI/2, 0, 0), seg=20, sides=4)
    P.cyl(0.57, 0.05, 0, by - 0.01, 0, N, seg=18)
    P.cyl(0.2, 0.08, 0, 1.4, 0, shade(B, 0.9), seg=12)
    for sd in (-1, 1):
        eye(P, sd*0.17, 1.74, 0.47, 0.1, iris='#2f7d3a', pupil='#1a1a1a')
        P.ring(0.125, 0.014, sd*0.17, 1.74, 0.535, DARK, seg=12, sides=4, rot=(0, sd*0.25, 0))
        P.ring(0.09, 0.016, sd*0.17, 1.89, 0.52, '#6a5a4a', a0=0.6, a1=PI - 0.6, sy=0.5, seg=5, sides=4)
    P.tube([(-0.05, 1.75, 0.555), (0, 1.76, 0.56), (0.05, 1.75, 0.555)], 0.012, DARK, sides=4)
    grin(P, 1.56, 0.43, w=0.12)
    L, R = Part('armL'), Part('armR')
    for a in (L, R):
        a.tube([(0, -0.05, 0), (0.03, 0.2, 0), (-0.03, 0.45, 0), (0, 0.7, 0)], 0.07, N, sides=7); a.sph(0.1, 0, 0.78, 0, N, seg=10, rings=7)
    own = Part('own')
    for i in range(7):                                           # a pile of noodles, half an egg and spring onion
        a = i/7*math.tau; own.ring(0.17, 0.045, math.sin(a)*0.3, by + 0.1, math.cos(a)*0.3, N, rot=(PI/2 + 0.45, a, 0), seg=7, sides=4)
    own.ring(0.2, 0.05, 0, by + 0.2, 0, N, rot=(PI/2 - 0.2, 0.6, 0), seg=8, sides=4); own.ring(0.16, 0.045, -0.05, by + 0.26, -0.05, N, rot=(PI/2 + 0.3, 2.0, 0), seg=7, sides=4)
    own.sph(0.15, 0.24, by + 0.25, -0.12, WHITE, sx=0.8, sy=1.0, sz=0.5, rot=(0, -0.5, 0), seg=10, rings=7); own.sph(0.075, 0.26, by + 0.25, -0.07, '#f2a41e', sz=0.5, rot=(0, -0.5, 0), seg=8, rings=5)
    for (x, z) in ((-0.25, 0.1), (-0.1, -0.2), (0.05, 0.25)): own.cyl(0.035, 0.05, x, by + 0.3, z, '#4aa03a', rot=(0.5, x*3, 0), seg=6)
    return P, [L, R], {'own': own}, {'top': [2.2, 0.56], 'sh': [0.38, 1.2, 0.02], 'reach': 0.78}


def zib():
    P = Part('body'); G = '#8fd61f'; GD = shade(G, 0.8)
    torso(P, w=0.86, yoke=GREY)
    P.box(0.46, 0.5, 0.26, 0, 0.98, -0.4, '#c8102e', bevel=0.08); P.box(0.26, 0.16, 0.05, 0, 0.95, -0.54, YEL, bevel=0.02)
    hy = 1.74
    P.sph(0.58, 0, hy, 0, G, sx=1.0, sy=0.8, sz=0.86, seg=20, rings=12)
    for sd in (-1, 1):
        P.cyl(0.15, 0.5, sd*0.72, hy + 0.06, -0.02, G, r2=0.0, rot=(0, 0, -sd*(PI/2 - 0.25)), seg=10)
    for i in (-1, 0, 1): eye(P, i*0.27, hy + 0.08 + (0 if i else 0.06), 0.4 - abs(i)*0.045, 0.135, iris='#2f7d3a', pupil='#1a1a1a')
    grin(P, hy - 0.22, 0.4, w=0.15, lip=GD, tongue=True)
    L, R = Part('armL'), Part('armR')
    for a in (L, R):
        a.limb((0, 0, 0), (0, 0.72, 0), 0.085, 0.07, G); a.sph(0.1, 0, 0.79, 0, G, seg=10, rings=7)
    own = Part('own'); own.tube([(0, hy + 0.42, 0), (0.02, hy + 0.62, 0), (0, hy + 0.8, 0)], 0.028, G, sides=6); own.sph(0.1, 0, hy + 0.86, 0, '#ffe24a', seg=10, rings=7)
    return P, [L, R], {'own': own}, {'top': [hy + 0.44, 0.5], 'sh': [0.37, 1.2, 0.02], 'reach': 0.79}


WEIRD.update({'waffles': waffles, 'sloth': sloth, 'grandma': grandma, 'pickle': pickle, 'bigfoot': bigfoot, 'cluck': cluck, 'noodle': noodle, 'zib': zib})
