# The models. Read by build_models.py (which has the shapes: box, lathe, cyl, cone, sph, torus, ico, tube, prism, sheet, organic).
# Everything is in the game's axes: y up, +z forward (the way a person faces), x to the person's left.
WOOD = 0x9a6234; DWOOD = 0x6a4226; LWOOD = 0xd8a868; GOLD = 0xf2c230; STEEL = 0xb8bcc4; IRON = 0x6a6a72; CREAM = 0xf4ead8; RED = 0xd63a36; PURPLE = 0x7a4fc0

# =============================================================================== gear: what people hold and wear (metres)
# weapons: the hand holds them at 0,0,0 and they point up the y axis; flat ones have their flat sides to the left and right
@model('gear', 'sword')
def _(p):
    p.cyl(0.021, 0.17, (0xa82a30, 0xd63a36), 8)
    for i in range(3): p.torus(0.022, 0.006, 0x8a1f26, 8, 4, at=(0, -0.05 + i*0.05, 0), rot=(PI/2, 0, 0))
    p.sph(0.034, (0xc89a20, 0xffd84a), 8, 6, at=(0, -0.105, 0))
    p.box((0.06, 0.05, 0.24), (DWOOD, WOOD), at=(0, 0.105, 0), bevel=0.012)
    for z in (-0.08, 0.08):
        for x in (-0.031, 0.031): p.sph(0.012, GOLD, 6, 4, at=(x, 0.105, z))
    p.prism([(-0.05, 0), (0.05, 0), (0.05, 0.47), (0, 0.58), (-0.05, 0.47)], 0.03, (0xb88848, 0xf2cc90), at=(0, 0.125, 0), rot=(0, PI/2, 0), bevel=0.009)

@model('gear', 'rubberchicken')
def _(p):
    Y = 0xf2c81e
    def lumps(t):
        t.sph(0.105, Y, 10, 8, at=(0, 0.3, 0), sc=(0.9, 1.25, 1.0))
        t.tube([(0, 0.4, 0.03), (0, 0.5, 0.06), (0, 0.58, 0.07)], [0.05, 0.04, 0.045], Y, 8)
        t.sph(0.062, Y, 8, 6, at=(0, 0.62, 0.08))
        for sx in (-1, 1): t.sph(0.07, 0xe8b810, 8, 6, at=(sx*0.085, 0.3, -0.01), sc=(0.35, 1.1, 0.8))
        t.sph(0.05, Y, 8, 6, at=(0, 0.2, -0.07), sc=(0.8, 1, 1))
    p.organic(lumps, 0.014, 3, 520)
    for i, (y, z, r) in enumerate(((0.685, 0.1, 0.022), (0.7, 0.07, 0.026), (0.69, 0.04, 0.022))): p.sph(r, RED, 6, 4, at=(0, y, z), sc=(0.6, 1, 1))
    p.cone(0.026, 0.07, 0xf28a1e, 6, at=(0, 0.615, 0.155), rot=(PI/2, 0, 0)); p.sph(0.02, RED, 6, 4, at=(0, 0.575, 0.13), sc=(0.7, 1.3, 0.8))
    for sx in (-1, 1):
        p.sph(0.02, 0xffffff, 6, 4, at=(sx*0.04, 0.64, 0.115)); p.sph(0.009, 0x1a1a1a, 5, 3, at=(sx*0.047, 0.642, 0.131))
        p.tube([(sx*0.035, 0.2, 0), (sx*0.035, 0.08, 0.01), (sx*0.04, -0.06, 0.0)], 0.012, 0xf28a1e, 5)
        for a in (-0.5, 0, 0.5): p.tube([(sx*0.04, -0.06, 0), (sx*0.04 + math.sin(a)*0.05, -0.1, math.cos(a)*0.05)], [0.01, 0.006], 0xf28a1e, 4)

@model('gear', 'spatula')
def _(p):
    p.tube([(0, -0.11, 0), (0, 0.1, 0)], [0.024, 0.02], (0xa82a30, 0xe8463a), 8)
    p.torus(0.014, 0.008, 0xa82a30, 8, 4, at=(0, -0.125, 0), rot=(0, PI/2, 0))
    p.tube([(0, 0.1, 0), (0, 0.3, 0), (0, 0.36, 0.03)], [0.011, 0.009, 0.012], STEEL, 6)
    o = [(-0.085, 0.02), (-0.06, 0), (0.06, 0), (0.085, 0.02), (0.1, 0.22), (0.09, 0.25), (-0.09, 0.25), (-0.1, 0.22)]
    p.push((0, 0.35, 0.03), (0.25, 0, 0)); p.prism(o, 0.012, (0xa8acb4, 0xe0e4ea), rot=(0, PI/2, 0), bevel=0.004)
    for z in (-0.045, 0, 0.045): p.box((0.016, 0.13, 0.014), 0x5a5e66, at=(0, 0.13, z))
    p.pop()

@model('gear', 'trombone')
def _(p):
    G1 = 0xb8860e; G2 = 0xffd84a
    path = [(0, -0.2, -0.03), (0, 0.62, -0.03)] + [(0, 0.62 + 0.05*math.sin(a), 0.02 - 0.05*math.cos(a)) for a in [PI*i/6 for i in range(1, 6)]] + [(0, 0.62, 0.07), (0, 0.0, 0.07)]
    p.tube(path, 0.013, (G1, G2), 6)
    p.tube([(0, 0.0, 0.07), (0, -0.2, 0.07), (0, -0.25, 0.045), (0, -0.2, 0.02), (0, 0.3, 0.02)], 0.013, G2, 6)
    p.lathe([(0.013, 0.3), (0.018, 0.45), (0.035, 0.56), (0.075, 0.64), (0.125, 0.68), (0.115, 0.68), (0.06, 0.625), (0.01, 0.56)], (G1, G2), 12, at=(0, 0, 0.02), mat='VC2')
    p.cyl(0.02, 0.05, 0xe8e8ee, 8, at=(0, -0.225, -0.03), r2=0.012)
    for y in (0.08, 0.42): p.tube([(0, y, -0.03), (0, y, 0.07)], 0.008, G1, 5)

@model('gear', 'noodle')
def _(p):
    path = [(0, -0.14 + i*0.13, 0.02*(i/10.0)**2*10) for i in range(11)]
    p.tube(path, 0.052, (0x1f5ec8, 0x4a9af2), 10, caps=False)
    for q in (path[0], path[-1]): p.torus(0.036, 0.016, 0x1a4a9a, 10, 4, at=q, rot=(PI/2, 0, 0))
    p.cyl(0.03, 0.005, 0x143a7a, 10, at=path[-1]); p.cyl(0.03, 0.005, 0x143a7a, 10, at=path[0])

@model('gear', 'wand')
def _(p):
    for i in range(6): p.cyl(0.016, 0.07, 0x8a4fc8 if i % 2 == 0 else 0xf4ead8, 8, at=(0, -0.06 + i*0.07, 0))
    p.sph(0.03, (0xc89a20, GOLD), 8, 6, at=(0, -0.115, 0))
    star = [(math.sin(i*PI/5)*(0.15 if i % 2 == 0 else 0.066), math.cos(i*PI/5)*(0.15 if i % 2 == 0 else 0.066)) for i in range(10)]
    p.prism(star, 0.05, (0xf2b81e, 0xfff27a), at=(0, 0.47, 0), rot=(0, PI/2, 0), bevel=0.016)
    for a in (0.6, 2.2, 3.9, 5.3): p.ico(0.016, 0xfff8b0, 0, at=(0, 0.47 + math.cos(a)*0.2, math.sin(a)*0.2))

@model('gear', 'fishingpole')
def _(p):
    p.tube([(0, -0.14, 0), (0, 0.12, 0)], [0.024, 0.02], (0x5a3a1e, WOOD), 8)
    p.sph(0.028, DWOOD, 8, 4, at=(0, -0.14, 0))
    rod = [(0, 0.12 + i*0.11, 0.004*i*i) for i in range(11)]
    p.tube(rod, [0.013 - i*0.0009 for i in range(11)], (0xb86a2a, 0xe8a04a), 6)
    p.cyl(0.035, 0.035, IRON, 10, at=(0.03, 0.17, 0.0), rot=(0, 0, PI/2)); p.cyl(0.02, 0.05, STEEL, 8, at=(0.03, 0.17, 0), rot=(0, 0, PI/2))
    p.tube([(0.055, 0.17, 0), (0.07, 0.17, 0.03), (0.09, 0.17, 0.03)], 0.006, 0xe8a83a, 4)
    tip = rod[-1]; bob = (0, tip[1] - 0.42, tip[2] + 0.1)
    p.tube([tip, (0, tip[1] - 0.2, tip[2] + 0.07), bob], 0.004, 0xf4f4f4, 3)
    p.sph(0.035, 0xf4f4f4, 8, 6, at=bob); p.sph(0.036, RED, 8, 6, at=(bob[0], bob[1] + 0.004, bob[2]), half=True)
    p.tube([(0, bob[1] - 0.035, bob[2]), (0, bob[1] - 0.09, bob[2]), (0, bob[1] - 0.11, bob[2] + 0.02), (0, bob[1] - 0.09, bob[2] + 0.04)], 0.005, STEEL, 4)

@model('gear', 'umbrella')
def _(p):
    p.tube([(0, 0.02, 0), (0, 0.8, 0)], 0.01, STEEL, 6)
    p.tube([(0, 0.02, 0), (0, -0.08, 0), (0, -0.12, 0.02), (0, -0.13, 0.055), (0, -0.1, 0.08), (0, -0.07, 0.075)], 0.016, (0x6a3a1e, 0xa86a34), 6)
    N = 8
    for k in range(N):
        a0 = 2*PI*k/N; a1 = 2*PI*(k + 1)/N; rows = []
        for i in range(5):
            t = i/4.0; r = 0.46*math.sin(t*PI/2*0.92); y = 0.8 - 0.22*(1 - math.cos(t*PI/2)); row = []
            for j in range(3):
                a = a0 + (a1 - a0)*j/2.0; sag = 1 - 0.07*math.sin(j/2.0*PI)*t; row.append((r*sag*math.sin(a), y, r*sag*math.cos(a)))
            rows.append(row)
        p.sheet(rows, (0xf4ead8, 0xffffff) if k % 2 else (0xb82a2a, 0xe8463a), mat='VC2', sharp=40)
        p.sph(0.012, GOLD, 5, 3, at=(0.46*math.sin(a0)*math.sin(PI/2*0.92), 0.58, 0.46*math.cos(a0)*math.sin(PI/2*0.92)), mat='VC2')
    p.cone(0.015, 0.06, GOLD, 6, at=(0, 0.83, 0), mat='VC2')

@model('gear', 'baguette')
def _(p):
    prof = [(0, -0.14), (0.03, -0.125), (0.052, -0.06), (0.06, 0.1), (0.06, 0.4), (0.05, 0.54), (0.028, 0.6), (0, 0.615)]
    p.lathe(prof, (0xc8782a, 0xe8a850), 10, sc=(1, 1, 0.85), sharp=70)
    for i in range(5):
        y = -0.02 + i*0.125
        for s_ in (-1, 1): p.box((0.085, 0.022, 0.012), 0xf8e0a8, at=(0, y, s_*0.049), rot=(0, 0, 0.6*s_), bevel=0.005)

@model('gear', 'mop')
def _(p):
    p.tube([(0, -0.16, 0), (0, 0.84, 0)], 0.017, (0x8a5a2a, 0xc8904a), 8)
    p.cyl(0.05, 0.07, (0x1f5ec8, 0x3a8af0), 10, at=(0, 0.86, 0), r2=0.035)
    rn = random.Random(5)
    for i in range(12):
        a = 2*PI*i/12 + rn.uniform(-0.15, 0.15); r = rn.uniform(0.13, 0.19); d = rn.uniform(0.2, 0.3); c, s_ = math.cos(a), math.sin(a)
        p.tube([(c*0.02, 0.88, s_*0.02), (c*r*0.6, 0.95, s_*r*0.6), (c*r, 0.9, s_*r), (c*r*1.1, 0.9 - d*0.6, s_*r*1.1), (c*r*1.0, 0.9 - d, s_*r*1.0)], [0.022, 0.026, 0.027, 0.025, 0.02], (0xc8b898, 0xf8f0dc) if i % 2 else (0xd8c8a8, 0xfff8e8), 5)
    p.sph(0.06, 0xf4ead0, 8, 5, at=(0, 0.93, 0), sc=(1, 0.7, 1))

@model('gear', 'boomerang')
def _(p):
    def arm(L, w): return [(-w, 0), (w, 0), (w*0.9, L*0.8), (0, L), (-w*0.9, L*0.8)]
    O = 0xe8641e
    p.push((0, -0.06, 0), (0, PI/2, 0))
    p.prism([(-0.05, 0.0), (0.05, -0.02), (0.07, 0.3), (0.33, 0.47), (0.3, 0.56), (0.02, 0.44), (-0.06, 0.34)], 0.03, (0xc84a12, 0xf28a3a), bevel=0.01)
    p.box((0.112, 0.035, 0.034), 0xf4f4f4, at=(0.0, 0.05, 0)); p.box((0.112, 0.035, 0.034), 0x3a6ad0, at=(0.0, 0.1, 0))
    p.box((0.04, 0.115, 0.034), 0xf4f4f4, at=(0.25, 0.478, 0), rot=(0, 0, -1.0)); p.box((0.04, 0.115, 0.034), 0x3a6ad0, at=(0.205, 0.45, 0), rot=(0, 0, -1.0))
    star = [(math.sin(i*PI/5)*(0.05 if i % 2 == 0 else 0.022), math.cos(i*PI/5)*(0.05 if i % 2 == 0 else 0.022)) for i in range(10)]
    p.prism(star, 0.036, 0xffd84a, at=(0.02, 0.33, 0))
    p.pop()

@model('gear', 'sandwich')
def _(p):
    def slab(y, h, c, w=0.2, bev=0.02): p.box((w, h, w), c, at=(0, y, 0), bevel=bev)
    p.push((0, 0.02, 0.06), (0.25, 0, 0))
    slab(0.02, 0.04, (0xc8904a, 0xf2d8a0)); slab(0.02, 0.03, 0xf8ecc8, 0.185, 0.01)
    p.ico(0.135, (0x3f9a34, 0x7ad04a), 2, 0.16, 3, at=(0, 0.05, 0), sc=(1, 0.16, 1), sharp=30)
    for x, z in ((-0.05, -0.04), (0.05, 0.03), (-0.02, 0.06)): p.cyl(0.055, 0.016, (0xc82a20, 0xf2503a), 10, at=(x, 0.068, z))
    p.box((0.2, 0.012, 0.2), 0xf8c830, at=(0, 0.084, 0), rot=(0, 0.6, 0))
    p.ico(0.125, 0xf08a9a, 2, 0.1, 7, at=(0, 0.1, 0), sc=(1, 0.14, 1), sharp=30)
    p.ico(0.13, (0x3f9a34, 0x7ad04a), 2, 0.16, 9, at=(0, 0.118, 0), sc=(1, 0.14, 1), sharp=30)
    slab(0.15, 0.04, (0xf2d8a0, 0xc8904a)); slab(0.15, 0.03, 0xf8ecc8, 0.185, 0.01); slab(0.172, 0.006, 0xd8a050, 0.17, 0.002)
    p.cyl(0.004, 0.1, LWOOD, 4, at=(0, 0.21, 0)); p.sph(0.022, 0x6a8a2a, 8, 5, at=(0, 0.235, 0)); p.sph(0.008, RED, 5, 3, at=(0, 0.235, 0.019))
    p.pop()

# hats: made for a head that is a ball of radius 1 around 0,0,0; the game scales and places them
@model('gear', 'hat1')            # feather cap
def _(p):
    G = 0x3f8a3a
    rows = []
    for i in range(6):
        t = i/5.0; y = 0.42 + 0.95*math.sin(t*PI/2); r = 1.16*math.cos(t*PI/2)**0.8 + 0.001; row = []
        for j in range(13):
            a = 2*PI*j/12; fz = 1.0 + 0.35*max(0, math.cos(a)); row.append((r*math.sin(a)*0.98, y - 0.1*t*math.cos(a), r*math.cos(a)*fz + 0.12*t))
        rows.append(row)
    p.sheet(rows, (0x2f6a2c, 0x4aa044), mat='VC2', sharp=60)
    brim = []
    for i in range(3):
        row = []
        for j in range(13):
            a = 2*PI*j/12; fz = 1.0 + 0.35*max(0, math.cos(a)); up = 0.3 - 0.22*max(0, math.cos(a)); r = 1.16 + 0.18*i/2.0*(1.2 - max(0, math.cos(a)))
            row.append((r*math.sin(a)*0.98, 0.42 + up*i/2.0, r*math.cos(a)*fz))
        brim.append(row)
    p.sheet(brim, 0x2a5a28, mat='VC2', sharp=60)
    f = [[(1.02 + 0.03*abs(k), 0.55 + i*0.32 + k*0.1, -0.1 - i*0.36 + k*0.3*math.sin((i + 0.6)/5.6*PI)) for k in (-1, 0, 1)] for i in range(6)]
    p.sheet(f, (0xb82020, 0xf25a4a), mat='VC2', sharp=30)

@model('gear', 'hat2')            # wizard hat
def _(p):
    V = 0x4a3aa8
    p.lathe([(1.02, 0.4), (1.75, 0.34), (1.78, 0.4), (1.05, 0.52)], (0x3a2c8a, 0x5a48c0), 14, mat='VC2', sharp=70, rot=(0.06, 0, 0))
    p.tube([(0, 0.42, 0), (0, 0.95, -0.02), (0, 1.5, -0.12), (0, 1.95, -0.32), (0, 2.25, -0.62), (0, 2.38, -0.92)], [1.05, 0.8, 0.52, 0.3, 0.15, 0.05], (0x3a2c8a, 0x6a58d8), 12, caps=False, mat='VC2')
    p.torus(1.04, 0.07, GOLD, 14, 4, at=(0, 0.56, 0), rot=(PI/2, 0, 0), mat='VC2')
    p.sph(0.13, GOLD, 6, 4, at=(0, 2.4, -0.98), mat='VC2')
    star = [(math.sin(i*PI/5)*(0.2 if i % 2 == 0 else 0.09), math.cos(i*PI/5)*(0.2 if i % 2 == 0 else 0.09)) for i in range(10)]
    for a, y, r in ((0.3, 0.95, 0.84), (2.2, 1.2, 0.7), (4.3, 1.0, 0.82)): p.prism(star, 0.04, 0xffd84a, at=(math.sin(a)*r, y, math.cos(a)*r), rot=(-0.4, a, 0), mat='VC2')

@model('gear', 'hat3')            # paper crown
def _(p):
    N = 7; rows = [[], [], []]
    for j in range(N*2 + 1):
        a = 2*PI*j/(N*2); pk = j % 2 == 1
        rows[0].append((1.08*math.sin(a), 0.42, 1.08*math.cos(a))); rows[1].append((1.1*math.sin(a), 0.72, 1.1*math.cos(a))); rows[2].append((1.16*math.sin(a), 1.3 if pk else 0.74, 1.16*math.cos(a)))
    p.sheet(rows, (0xd8a020, 0xffe04a), mat='VC2', sharp=20)
    for j in range(N):
        a = 2*PI*(j + 0.5)/N; p.ico(0.09, (RED, 0x3a6ad0, 0x5ab84a)[j % 3], 0, at=(1.11*math.sin(a), 0.6, 1.11*math.cos(a)), mat='VC2')

@model('gear', 'hat4')            # chef hat
def _(p):
    p.lathe([(1.04, 0.38), (1.06, 0.95), (0.9, 0.95)], (0xd8d8e0, 0xffffff), 14, mat='VC2')
    def lumps(t):
        t.sph(1.0, 0xffffff, 12, 8, at=(0, 1.35, 0), sc=(1.25, 0.6, 1.25))
        for i in range(6): a = i*PI/3; t.sph(0.52, 0xf4f4fa if i % 2 else 0xffffff, 8, 6, at=(math.sin(a)*0.95, 1.3, math.cos(a)*0.95))
        t.sph(0.6, 0xffffff, 8, 6, at=(0, 1.75, 0)); t.cyl(0.95, 0.4, 0xe8e8f0, 12, at=(0, 1.05, 0))
    p.organic(lumps, 0.14, 3, 360, mat='VC2')

@model('gear', 'hat5')            # pot helmet
def _(p):
    p.lathe([(1.2, 0.2), (1.24, 0.26), (1.16, 0.3), (1.12, 1.18), (1.02, 1.3), (0, 1.32)], (0x7a7a84, 0xc8c8d2), 14, mat='VC2', sharp=40)
    p.lathe([(1.14, 0.22), (1.08, 1.2), (0, 1.24)], 0x4a4a52, 14, mat='VC2', sharp=40)
    p.tube([(0, 1.0, -1.1), (0, 1.02, -1.9), (0, 0.98, -2.3)], [0.13, 0.11, 0.13], (0x3a3a42, 0x5a5a62), 6, mat='VC2', squash=0.6)
    p.torus(0.1, 0.035, 0x3a3a42, 8, 4, at=(0, 0.98, -2.3), mat='VC2', rot=(PI/2, 0, 0))
    for sx in (-1, 1): p.sph(0.07, 0xd8d8e0, 6, 4, at=(sx*0.2, 1.05, -1.12), mat='VC2')

@model('gear', 'hat6')            # space helmet
def _(p):
    p.sph(1.5, 0xd8e8ff, 16, 10, at=(0, 0.1, 0), mat='Glass', sharp=180)
    p.torus(1.02, 0.2, (0xc85a12, 0xf28a2a), 16, 6, at=(0, -1.12, 0), rot=(PI/2, 0, 0))
    p.torus(1.25, 0.06, 0xf4f4f4, 16, 4, at=(0, -0.72, 0), rot=(PI/2, 0, 0))
    p.cyl(0.03, 0.5, STEEL, 5, at=(0.9, 1.5, -0.5), rot=(0, 0, -0.5)); p.sph(0.1, RED, 6, 4, at=(1.02, 1.72, -0.5))
    for sx in (-1, 1): p.cyl(0.22, 0.12, 0xf4f4f4, 8, at=(sx*1.47, 0, 0), rot=(0, 0, PI/2))

@model('gear', 'crown')           # Queen Laurel's
def _(p):
    N = 6; rows = [[], [], []]; R = 0.62
    for j in range(N*2 + 1):
        a = 2*PI*j/(N*2); pk = j % 2 == 0
        rows[0].append((R*math.sin(a), 0.72, R*math.cos(a))); rows[1].append((R*1.03*math.sin(a), 0.9, R*1.03*math.cos(a))); rows[2].append((R*1.14*math.sin(a), 1.32 if pk else 0.98, R*1.14*math.cos(a)))
    p.sheet(rows, (0xd8a020, 0xffe04a), mat='VC2', sharp=20)
    for j in range(N):
        a = 2*PI*j/N; p.ico(0.075, (0xe0303a, 0x3a8af0)[j % 2], 0, at=(R*1.04*math.sin(a), 0.86, R*1.04*math.cos(a)), mat='VC2'); p.sph(0.06, 0xfff0a0, 5, 3, at=(R*1.14*math.sin(a), 1.34, R*1.14*math.cos(a)), mat='VC2')
    p.sph(R*0.96, (0x8a2a8a, 0xb84ab8), 10, 6, at=(0, 0.74, 0), sc=(1, 0.6, 1), half=True, mat='VC2')

@model('gear', 'hood')            # Karah's: over the hair, open at the face, with a cowl on the shoulders
def _(p):
    rows = []
    for i in range(8):
        ph = PI*(0.02 + 0.74*i/7.0); row = []
        for j in range(13):
            th = PI*0.26 + (2*PI - PI*0.52)*j/12.0; back = max(0, -math.cos(th)); r = 1.3 + 0.16*back*math.sin(ph)
            edge = 1 - abs(j - 6)/6.0; fwd = 0.1*(1 - edge)
            row.append((r*math.sin(ph)*math.sin(th)*1.02, 0.08 + r*math.cos(ph)*1.04 + 0.1*back, r*math.sin(ph)*math.cos(th) + fwd - 0.05))
        rows.append(row)
    p.sheet(rows, (0x2c5226, 0x4a8040), mat='VC2', sharp=70)
    p.lathe([(0.62, -0.62), (1.05, -0.85), (1.5, -1.3), (1.42, -1.42), (0.9, -1.0)], (0x2c5226, 0x42743a), 12, sc=(1.08, 1, 0.9), mat='VC2', sharp=70)

# a cape: 0,0,0 is the middle of the shoulders. The collar sits still, the back swings about the shoulder line.
@model('gear', 'cape')
def _(p):
    p.lathe([(0.062, 0.075), (0.085, 0.03), (0.14, -0.015), (0.185, -0.05), (0.205, -0.092), (0.198, -0.104)], (0xc8c8c8, 0xffffff), 20, sc=(1.0, 1, 0.9), at=(0, 0, 0.005), mat='Tint2', sharp=80)
    b = p.child('cape_back', (0, -0.03, -0.085)); rows = []
    for i in range(7):
        t = i/6.0; y = -0.03 - 0.62*t; w = 0.15 + 0.1*t; row = []
        for j in range(9):
            u = j/8.0*2 - 1; fold = math.sin(u*PI*2.5)*0.018*t; row.append((u*w, y, -0.085 - 0.09*t - 0.05*t*t*0 - (1 - u*u)*0.03 + abs(u)**3*0.05*t + fold))
        rows.append(row)
    b.sheet(rows, (0x9a9a9a, 0xffffff), mat='Tint2', sharp=50)

# the book bag: 0,0,0 is the hip joint. The strap goes over the right shoulder, the bag hangs by the left hip.
@model('gear', 'bag')
def _(p):
    path = []
    for i in range(17):
        a = 2*PI*i/16; x = math.sin(a)*0.165; z = math.cos(a)*0.135; path.append((x, 0.2 - x*1.12, z))
    p.tube(path[:-1] + [path[0]], 0.016, 0x9a9a9a, 4, mat='Tint', squash=0.4, caps=False, up=(0, 0, 1))
    p.push((0.215, -0.07, 0.0))
    p.box((0.085, 0.17, 0.21), (0xc8c8c8, 0xffffff), bevel=0.02, mat='Tint')
    p.box((0.092, 0.09, 0.22), 0xb0b0b0, at=(0.002, 0.05, 0), bevel=0.02, mat='Tint')
    p.box((0.02, 0.05, 0.05), 0x5a5a5a, at=(0.046, 0.0, 0), bevel=0.006, mat='Tint')
    p.pop()

# Rick's leather apron: 0,0,0 is the hip joint of a 1.8 m man
@model('gear', 'apron')
def _(p):
    L = 0x8a5a34; rows = []
    for i in range(7):
        y = 0.44 - i*0.125; skirt = y < 0.12; hw = 1.15 if skirt else 0.62; rx = 0.225 if y < 0.3 else 0.21; rz = 0.175 if y < 0.3 else 0.16; row = []
        for j in range(7):
            a = (j/6.0*2 - 1)*hw; row.append((math.sin(a)*rx, y, math.cos(a)*rz + (0.012 if skirt else 0)))
        rows.append(row)
    p.sheet(rows, (0x6a4226, 0x9a6a3c), mat='VC2', sharp=60)
    p.tube([(-0.125, 0.44, 0.13), (-0.15, 0.56, 0.05), (-0.1, 0.6, -0.08), (0.1, 0.6, -0.08), (0.15, 0.56, 0.05), (0.125, 0.44, 0.13)], 0.014, DWOOD, 4, mat='VC2', squash=0.5)
    ring = [(math.sin(2*PI*i/14)*0.228, 0.1, math.cos(2*PI*i/14)*0.178) for i in range(15)]
    p.tube(ring, 0.016, DWOOD, 4, mat='VC2', squash=0.5, caps=False, up=(0, 0, 1))
    p.box((0.16, 0.1, 0.02), 0x5a3a1e, at=(0, -0.08, 0.19), bevel=0.006, mat='VC2')
    p.cyl(0.012, 0.12, IRON, 5, at=(0.04, -0.02, 0.2), mat='VC2'); p.box((0.03, 0.03, 0.02), GOLD, at=(0, 0.1, 0.185), mat='VC2')

@model('gear', 'hammer')
def _(p):
    p.tube([(0, -0.09, 0), (0, 0.3, 0)], [0.02, 0.016], (0x7a4a22, 0xb8803c), 6)
    p.box((0.075, 0.085, 0.19), (0x4a4a52, 0x9a9aa4), at=(0, 0.31, 0), bevel=0.012)
    p.box((0.08, 0.09, 0.03), 0x3a3a42, at=(0, 0.31, 0))

@model('gear', 'bow')
def _(p):
    pts = [(0, y, -0.2*(y/0.55)**2 + 0.02) for y in [-0.55 + i*0.11 for i in range(11)]]
    p.tube(pts, [0.008 + 0.012*(1 - abs(i - 5)/5.0) for i in range(11)], (0x6a4226, 0xb87a3c), 6)
    p.cyl(0.024, 0.13, 0x3f6a34, 8, at=(0, 0, 0.02))
    p.tube([pts[0], pts[-1]], 0.003, 0xf4ead8, 3)

@model('gear', 'quiver')          # on the back: 0,0,0 is the middle of the shoulders
def _(p):
    p.push((0.05, -0.2, -0.17), (0.12, 0, 0.5))
    p.cyl(0.05, 0.42, (0x5a3a1e, 0x9a6a3c), 8, r2=0.06); p.torus(0.06, 0.012, GOLD, 8, 4, at=(0, 0.2, 0), rot=(PI/2, 0, 0))
    for i, (x, z) in enumerate(((0.02, 0.01), (-0.02, 0.02), (0, -0.025))):
        p.cyl(0.005, 0.2, LWOOD, 4, at=(x, 0.3, z))
        for r in (0, PI/2): p.box((0.05, 0.08, 0.004), (RED, 0xf4ead8, 0x3a6ad0)[i], at=(x, 0.38, z), rot=(0, r, 0))
    p.pop()

@model('gear', 'scroll')
def _(p):
    p.cyl(0.032, 0.3, (0xe0d0a8, 0xfff8e0), 10, at=(0, 0.06, 0)); p.cyl(0.034, 0.045, RED, 10, at=(0, 0.06, 0))
    for y in (-0.1, 0.22): p.cyl(0.012, 0.03, DWOOD, 6, at=(0, y, 0)); p.sph(0.018, GOLD, 6, 4, at=(0, y + (0.02 if y > 0 else -0.02), 0))
    p.sph(0.016, GOLD, 6, 4, at=(0, 0.06, 0.034))

# Queen Laurel's gown: 0,0,0 is the hip joint of a 1.66 m woman; the floor is 0.70 below
@model('gear', 'gown')
def _(p):
    P1 = 0x5a2a7a; P2 = 0x8a44b0
    p.lathe([(0.15, 0.1), (0.185, 0.03), (0.215, -0.08), (0.3, -0.36), (0.42, -0.66), (0.44, -0.69)], (P1, P2), 14, sc=(1, 1, 0.9), sharp=70, mat='VC2')
    p.lathe([(0.425, -0.62), (0.45, -0.69), (0.43, -0.695)], 0xf2c230, 14, sc=(1, 1, 0.9), mat='VC2')
    p.lathe([(0.152, 0.1), (0.19, 0.03), (0.222, -0.08), (0.308, -0.36), (0.428, -0.63)], (0xc8a0d8, 0xe8d0f0), 6, sc=(1, 1, 0.9), arc=0.62, mat='VC2', sharp=70)
    p.torus(0.158, 0.014, GOLD, 14, 4, at=(0, 0.085, 0), rot=(PI/2, 0, 0), sc=(1, 0.9, 1), mat='VC2')

@model('gear', 'dress')           # Granny Maple's long dress (takes the game's colour) with a cream apron; origin = the hip joint
def _(p):
    p.lathe([(0.15, 0.1), (0.185, 0.03), (0.215, -0.08), (0.29, -0.36), (0.39, -0.64), (0.4, -0.67)], (0xb0b0b0, 0xffffff), 20, sc=(1, 1, 0.9), sharp=80, mat='Tint2')
    p.lathe([(0.153, 0.09), (0.19, 0.03), (0.221, -0.08), (0.296, -0.36), (0.37, -0.56)], (0xe8dcc0, 0xfaf2e0), 8, sc=(1, 1, 0.9), arc=0.9, rot=(0, 0.14, 0), mat='VC2', sharp=80)
    p.torus(0.158, 0.016, 0xfaf2e0, 20, 6, at=(0, 0.085, 0), rot=(PI/2, 0, 0), sc=(1, 0.9, 1), mat='VC2')

@model('gear', 'specs')           # little round glasses, for a head of radius 1 at the origin
def _(p):
    for sx in (-1, 1): p.torus(0.2, 0.028, 0x5a4a3a, 14, 5, at=(sx*0.33, 0.1, 0.97), rot=(0, sx*0.3, 0))
    p.tube([(-0.14, 0.12, 1.03), (0, 0.16, 1.06), (0.14, 0.12, 1.03)], 0.024, 0x5a4a3a, 5)
    for sx in (-1, 1): p.tube([(sx*0.52, 0.1, 0.9), (sx*0.95, 0.12, 0.25)], 0.022, 0x5a4a3a, 5)

# =============================================================================== rides (game units: Oliver is about 1.9 tall)
def eye(p, x, y, z, r, look=(0, 0, 1), mat='VC'):
    p.sph(r, 0xffffff, 8, 6, at=(x, y, z), mat=mat); p.sph(r*0.55, 0x1a1410, 6, 4, at=(x + look[0]*r*0.62, y + look[1]*r*0.62, z + look[2]*r*0.62), mat=mat)
    p.sph(r*0.2, 0xffffff, 4, 3, at=(x + look[0]*r*0.95 + r*0.2, y + look[1]*r*0.95 + r*0.25, z + look[2]*r*0.95), mat=mat)
def saddle(p, y, z, w, l, col=0x7a4fc0, trim=GOLD):
    p.lathe([(w*0.52, -0.02), (w*0.56, 0.02), (w*0.5, 0.1), (w*0.3, 0.13), (0, 0.13)], (shade(col, 0.8), col), 10, at=(0, y, z), sc=(1, 1, l/w), sharp=60)
    p.torus(w*0.54, 0.035, trim, 10, 4, at=(0, y, z), rot=(PI/2, 0, 0), sc=(1, l/w, 1))
    p.box((w*0.5, 0.2, 0.1), shade(col, 0.8), at=(0, y + 0.16, z - l*0.44), bevel=0.04); p.sph(0.07, trim, 6, 4, at=(0, y + 0.2, z + l*0.42))

@model('rides', 'snail')
def _(p):
    Y = 0xf2c95a
    def lumps(t):
        t.sph(1.0, (0xe0b040, Y), 12, 8, at=(0, 0.36, 0.1), sc=(0.62, 0.36, 1.75))
        t.tube([(0, 0.45, 1.1), (0, 0.9, 1.45), (0, 1.3, 1.6)], [0.42, 0.36, 0.34], Y, 8)
        t.sph(0.46, Y, 10, 8, at=(0, 1.5, 1.68), sc=(1, 0.95, 1.05)); t.sph(0.3, Y, 8, 6, at=(0, 0.3, -1.5), sc=(0.8, 0.6, 1.4))
    p.organic(lumps, 0.11, 4, 620)
    for sx in (-1, 1): p.tube([(sx*0.16, 1.7, 1.68), (sx*0.22, 2.0, 1.78), (sx*0.26, 2.25, 1.85), (sx*0.27, 2.42, 1.88)], [0.1, 0.08, 0.075, 0.085], Y, 8, sharp=180)
    # the shell: a fat wheel with a spiral on each side
    S1 = 0xd8662a; S2 = 0xb8461a
    p.lathe([(0, -0.62), (0.4, -0.6), (0.7, -0.56), (0.95, -0.45), (1.1, -0.3), (1.18, -0.15), (1.2, 0), (1.18, 0.15), (1.1, 0.3), (0.95, 0.45), (0.7, 0.56), (0.4, 0.6), (0, 0.62)], (S2, 0xf08a40), 28, at=(0, 1.22, -0.3), rot=(0, 0, PI/2), sharp=80, grad='x')
    def side(r): return 0.62 - 0.06*r/0.7 if r < 0.7 else (0.56 - 0.26*(r - 0.7)/0.4 if r < 1.1 else 0.3)
    for sx in (-1, 1):
        sp = []
        for i in range(44):
            r = 0.98 - i*0.021; a = i*0.3 + 0.4; sp.append((sx*(side(r) + 0.03), 1.22 + math.cos(a)*r, -0.3 - math.sin(a)*r))
        p.tube(sp, [0.085 - i*0.001 for i in range(44)], S2, 6, squash=0.6, up=(1, 0, 0), sharp=180)
    for sx in (-1, 1):
        eye(p, sx*0.27, 2.45, 1.9, 0.19)
        p.sph(0.1, 0xf08a70, 6, 4, at=(sx*0.34, 1.42, 1.98), sc=(0.5, 0.7, 1))
    p.tube([(-0.2, 1.42, 2.1), (-0.1, 1.33, 2.16), (0.1, 1.33, 2.16), (0.2, 1.42, 2.1)], 0.03, 0x5a2a1a, 4)
    saddle(p, 1.96, -0.25, 0.9, 1.0)

@model('rides', 'ostrich')
def _(p):
    N = 0x3a3a6a; C2 = CREAM
    def lumps(t):
        t.sph(1.0, (0x2a2a52, 0x4a4a82), 12, 8, at=(0, 1.75, 0), sc=(0.62, 0.58, 0.92))
        t.tube([(0, 1.95, 0.7), (0, 2.5, 0.98), (0, 3.0, 1.0), (0, 3.38, 1.1)], [0.26, 0.15, 0.12, 0.14], C2, 8)
        t.sph(0.27, C2, 10, 8, at=(0, 3.5, 1.2), sc=(0.95, 0.9, 1.15))
        for sx in (-1, 1):
            t.sph(0.5, 0x5a4a9a, 8, 6, at=(sx*0.5, 1.85, -0.1), sc=(0.4, 0.75, 1.3)); t.sph(0.3, C2, 8, 6, at=(sx*0.5, 1.7, -0.75), sc=(0.5, 0.8, 1))
            t.sph(0.3, N, 8, 6, at=(sx*0.3, 1.35, 0.05), sc=(0.7, 1, 0.8))
        for i, (y, z, r) in enumerate(((2.05, -0.9, 0.36), (1.8, -1.1, 0.32), (2.25, -0.75, 0.26))): t.sph(r, C2, 8, 6, at=(0, y, z))
    p.organic(lumps, 0.1, 4, 700)
    p.cone(0.13, 0.42, 0xf2a83a, 6, at=(0, 3.46, 1.62), rot=(PI/2, 0, 0), sc=(1, 1, 0.6))
    for sx in (-1, 1): eye(p, sx*0.2, 3.6, 1.32, 0.11, (sx*0.6, 0, 0.8))
    for i in range(3): p.cone(0.035, 0.22, C2, 4, at=((i - 1)*0.07, 3.82, 1.12 - abs(i - 1)*0.03), rot=(0, 0, -(i - 1)*0.3))
    saddle(p, 2.26, -0.02, 0.86, 0.9); p.torus(0.6, 0.04, 0x5a3a1e, 12, 4, at=(0, 1.78, 0.1), rot=(0, 0, 0), sc=(1.06, 1.0, 1))
    for i, sx in enumerate((-1, 1)):
        l = p.child('ostrich_leg%d' % i, (sx*0.3, 1.3, 0.05)); O = 0xf2a83a
        l.tube([(sx*0.3, 1.3, 0.05), (sx*0.3, 0.72, -0.1), (sx*0.3, 0.07, 0.02)], [0.1, 0.07, 0.06], (0xd88a2a, O), 6)
        l.sph(0.1, O, 6, 4, at=(sx*0.3, 0.72, -0.1))
        for a in (-0.45, 0, 0.45): l.tube([(sx*0.3, 0.06, 0.02), (sx*0.3 + math.sin(a)*0.34, 0.04, 0.02 + math.cos(a)*0.4)], [0.06, 0.035], O, 4)

@model('rides', 'skateboard')
def _(p):
    L = 1.1; W = 0.36
    out = [(-W*math.cos(PI*i/7), (L - W) + W*math.sin(PI*i/7)) for i in range(8)] + [(W*math.cos(PI*i/7), -(L - W) - W*math.sin(PI*i/7)) for i in range(8)]
    p.prism(out, 0.08, (0xb82a2a, 0xe8463a), at=(0, 0.3, 0), rot=(PI/2, 0, 0), bevel=0.02)
    fl = [(0, 0.8), (0.12, 0.45), (0.2, 0.55), (0.22, 0.1), (0.14, -0.5), (0.05, -0.3), (0, -0.75), (-0.06, -0.35), (-0.15, -0.55), (-0.22, 0.05), (-0.18, 0.5), (-0.1, 0.4)]
    p.prism(fl, 0.02, (0xf2a020, 0xffe04a), at=(0, 0.345, 0), rot=(PI/2, 0, 0))
    for z in (-0.7, 0.7):
        p.box((0.5, 0.07, 0.16), IRON, at=(0, 0.215, z), bevel=0.02); p.cyl(0.03, 0.74, STEEL, 6, at=(0, 0.15, z), rot=(0, 0, PI/2))
        for sx in (-1, 1):
            p.lathe([(0, -0.09), (0.11, -0.09), (0.15, -0.05), (0.15, 0.05), (0.11, 0.09), (0, 0.09)], (0x9a1f1f, 0xd63a36), 10, at=(sx*0.36, 0.15, z), rot=(0, 0, PI/2))
            p.cyl(0.06, 0.19, 0xf4d040, 8, at=(sx*0.36, 0.15, z), rot=(0, 0, PI/2))

@model('rides', 'carpet')
def _(p):
    def f(x, z): return 0.5 + 0.06*math.sin(z*2.3) + 0.03*math.sin(x*2.8 + z)
    def layer(w, l, dy, col, nx=6, nz=10):
        rows = [[(-w + 2*w*j/nx, f(-w + 2*w*j/nx, -l + 2*l*i/nz) + dy, -l + 2*l*i/nz) for j in range(nx + 1)] for i in range(nz + 1)]
        p.sheet(rows, col, mat='VC2', sharp=180, grad='z')
    layer(0.85, 1.3, 0, (0xd8a020, 0xffd84a)); layer(0.74, 1.19, 0.012, (0x6a3fb0, 0x8a5fd8)); layer(0.5, 0.95, 0.024, (0xb82a30, 0xe0463a), 4, 8)
    star = [(math.sin(i*PI/4)*(0.36 if i % 2 == 0 else 0.15), math.cos(i*PI/4)*(0.36 if i % 2 == 0 else 0.15)) for i in range(8)]
    p.prism(star, 0.02, 0xffd84a, at=(0, f(0, 0) + 0.04, 0), rot=(PI/2, 0, 0), mat='VC2')
    for sx in (-1, 1):
        for sz in (-1, 1):
            y = f(sx*0.85, sz*1.3); p.sph(0.07, GOLD, 6, 4, at=(sx*0.87, y - 0.04, sz*1.32), mat='VC2'); p.cone(0.075, 0.3, (0xc89018, GOLD), 6, at=(sx*0.87, y - 0.22, sz*1.32), rot=(PI, 0, 0), mat='VC2')
    for sz in (-1, 1):
        for i in range(7): x = -0.72 + i*0.24; p.box((0.035, 0.03, 0.16), 0xf4ead8, at=(x, f(x, sz*1.3) - 0.01, sz*1.38), mat='VC2')

@model('rides', 'cart')
def _(p):
    S = STEEL; y0 = 0.7; y1 = 1.5
    def rim(y, w, l, r, c=S):
        p.tube([(-w, y, -l), (w, y, -l), (w, y, l), (-w, y, l), (-w, y, -l)], r, c, 4, caps=False)
    rim(y0, 0.5, 0.8, 0.03); rim(y1, 0.6, 0.9, 0.035); rim((y0 + y1)/2, 0.55, 0.85, 0.016)
    p.box((1.0, 0.04, 1.6), (0x8a8e96, 0xa8acb4), at=(0, y0, 0))
    def bar(x0, z0, x1, z1): p.tube([(x0, y0, z0), (x1, y1, z1)], 0.014, S, 3, caps=False)
    for i in range(7):
        t = i/6.0
        for sx in (-1, 1): bar(sx*0.5, -0.8 + 1.6*t, sx*0.6, -0.9 + 1.8*t)
    for i in range(1, 5):
        t = i/5.0
        for sz in (-1, 1): bar(-0.5 + t, sz*0.8, -0.6 + 1.2*t, sz*0.9)
    p.tube([(-0.6, y1, -0.9), (-0.62, 1.66, -1.08), (0.62, 1.66, -1.08), (0.6, y1, -0.9)], 0.045, (0xb82a2a, RED), 6)
    for sx in (-1, 1):
        p.tube([(sx*0.5, y0, -0.75), (sx*0.52, 0.3, -0.78), (sx*0.5, 0.3, 0.72), (sx*0.42, y0, 0.6)], 0.03, S, 4)
        for z in (-0.72, 0.7):
            p.lathe([(0, -0.07), (0.18, -0.07), (0.22, -0.03), (0.22, 0.03), (0.18, 0.07), (0, 0.07)], (0x9a1f1f, RED), 10, at=(sx*0.5, 0.22, z), rot=(0, 0, PI/2)); p.cyl(0.08, 0.16, 0xf4d040, 6, at=(sx*0.5, 0.22, z), rot=(0, 0, PI/2))
    p.cyl(0.025, 1.5, 0xd8a83a, 5, at=(0.56, 2.2, 0.86)); p.sph(0.05, GOLD, 5, 3, at=(0.56, 2.96, 0.86))
    p.sheet([[(0.56, 2.9, 0.86), (0.56, 2.85, 0.5), (0.56, 2.72, 0.2)], [(0.56, 2.45, 0.86), (0.56, 2.5, 0.5), (0.56, 2.72, 0.2)]], (0xb82a2a, 0xf2503a), mat='VC2', grad='z')

@model('rides', 'horse')
def _(p):
    Cc = 0xf2e2c0; Mn = 0xf2d070
    def lumps(t):
        t.sph(1.0, (0xe0cca4, Cc), 12, 8, at=(0, 0.92, 0), sc=(0.44, 0.42, 0.72))
        t.tube([(0, 1.0, 0.45), (0, 1.22, 0.72), (0, 1.4, 0.9)], [0.33, 0.27, 0.26], Cc, 8)
        t.sph(0.31, Cc, 10, 8, at=(0, 1.5, 0.98), sc=(0.92, 0.95, 1.1)); t.sph(0.23, 0xf8eedc, 8, 6, at=(0, 1.36, 1.28), sc=(0.95, 0.85, 1.15))
        for sx in (-1, 1): t.cone(0.08, 0.22, Cc, 5, at=(sx*0.16, 1.82, 0.9))
        for i in range(5): t.sph(0.17, Mn, 6, 5, at=(0, 1.78 - i*0.16, 0.8 - i*0.14), sc=(0.8, 1, 1))
        t.sph(0.17, Mn, 6, 5, at=(0, 1.8, 1.08), sc=(1.1, 0.7, 1))
        t.tube([(0, 1.1, -0.66), (0, 1.12, -0.9), (0, 0.8, -1.02), (0, 0.42, -0.98)], [0.1, 0.15, 0.16, 0.08], Mn, 6)
        for sx in (-1, 1):
            for sz in (-1, 1): t.sph(0.2, Cc, 6, 5, at=(sx*0.24, 0.72, sz*0.42))
    p.organic(lumps, 0.075, 4, 760)
    for sx in (-1, 1):
        p.sph(0.08, 0x2a1a10, 6, 5, at=(sx*0.235, 1.56, 1.16), sc=(0.6, 1, 1)); p.sph(0.025, 0xffffff, 4, 3, at=(sx*0.262, 1.6, 1.2)); p.sph(0.028, 0x5a3a2a, 4, 3, at=(sx*0.08, 1.38, 1.52))
    p.torus(0.215, 0.024, 0x3a6ad0, 10, 4, at=(0, 1.37, 1.3), rot=(0.2, 0, 0), sc=(1, 0.9, 1)); p.tube([(0.21, 1.4, 1.26), (0.29, 1.62, 1.02), (0, 1.84, 0.98), (-0.29, 1.62, 1.02), (-0.21, 1.4, 1.26)], 0.022, 0x3a6ad0, 4)
    # blanket and saddle
    p.lathe([(0.46, -0.3), (0.47, 0.3)], (0x2a4aa0, 0x4a7ae0), 8, at=(0, 0.92, -0.05), rot=(PI/2, 0, 0), sc=(1, 1, 0.95), arc=PI*1.05, mat='VC2', sharp=180)
    for z in (-0.36, 0.26): p.lathe([(0.475, -0.03), (0.475, 0.03)], GOLD, 8, at=(0, 0.92, z), rot=(PI/2, 0, 0), sc=(1, 1, 0.95), arc=PI*1.05, mat='VC2', sharp=180)
    saddle(p, 1.26, -0.05, 0.56, 0.62, 0xc8303a)
    for i, (sx, sz) in enumerate(((-1, 1), (1, 1), (-1, -1), (1, -1))):
        l = p.child('horse_leg%d' % i, (sx*0.24, 0.66, sz*0.42))
        l.tube([(sx*0.24, 0.7, sz*0.42), (sx*0.24, 0.4, sz*0.42), (sx*0.24, 0.12, sz*0.42)], [0.15, 0.1, 0.1], (0xe0cca4, Cc), 6, mat='VC')
        l.cyl(0.12, 0.14, 0x6a4226, 6, at=(sx*0.24, 0.07, sz*0.42), r2=0.1)

# =============================================================================== the world (game units)
def book(p, w, h, d, col, at=(0, 0, 0), rot=(0, 0, 0)):
    p.push(at, rot); p.box((w, h, d), (shade(col, 0.8), col), bevel=0.03); p.box((w*0.93, h*0.7, d*0.96), 0xf4ead0, at=(w*0.06, 0, d*0.04)); p.pop()
def window(p, x, y, z, ry=0.0, w=0.95, h=1.0, box=True):
    p.push((x, y, z), (0, ry, 0))
    p.box((w + 0.2, h + 0.2, 0.14), 0x8a6a4a, mat='tex-wood'); p.box((w, h, 0.18), (0x6ab8e8, 0xb8e8ff)); p.box((0.07, h, 0.2), 0x7a5a3a, mat='tex-wood'); p.box((w, 0.07, 0.2), 0x7a5a3a, mat='tex-wood')
    if box:
        p.box((w + 0.3, 0.22, 0.3), 0x6a4226, at=(0, -h/2 - 0.2, 0.18), mat='tex-wood')
        for i in range(4): p.ico(0.13, (0xe8463a, 0xf2c230, 0xf48ab0, 0xe8463a)[i], 0, at=(-0.42 + i*0.28, -h/2 - 0.02, 0.2))
    p.pop()
def hip_roof(p, w, h, d, y, col=0xffffff, mat='tex-thatch', ridge=0.45):
    p.box((w, h, d), col, at=(0, y + h/2, 0), taper=(ridge, 0.03), mat=mat, sharp=30)
    p.box((w + 0.12, 0.22, d + 0.12), shade(col if col != 0xffffff else 0xd8d8d8, 0.8), at=(0, y + 0.04, 0), mat=mat)

def cottage(p, red):
    p.box((5.7, 0.6, 4.9), 0xc8c8c8, at=(0, 0.3, 0), mat='tex-cobble', bevel=0.08)
    p.box((5.4, 2.7, 4.6), (0xe0cca4, 0xf8ecd0), at=(0, 1.9, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): p.box((0.3, 2.8, 0.3), 0x8a6a4a, at=(sx*2.62, 1.9, sz*2.22), mat='tex-wood')
        p.box((0.2, 0.26, 4.7), 0x8a6a4a, at=(sx*2.66, 3.2, 0), mat='tex-wood')
    for sz in (-1, 1): p.box((5.5, 0.26, 0.2), 0x8a6a4a, at=(0, 3.2, sz*2.26), mat='tex-wood')
    for sx in (-1, 1): p.box((0.18, 2.6, 0.12), 0x8a6a4a, at=(sx*0.95, 1.9, 2.3), mat='tex-wood')
    # the door
    p.box((1.3, 2.3, 0.16), 0xb89060, at=(0, 1.55, 2.3), mat='tex-wood'); p.cyl(0.65, 0.16, 0xb89060, 10, at=(0, 2.7, 2.3), rot=(PI/2, 0, 0), mat='tex-wood')
    p.sph(0.08, GOLD, 6, 4, at=(0.42, 1.6, 2.42)); p.box((1.5, 0.2, 0.7), 0xb8b8b8, at=(0, 0.5, 2.6), mat='tex-cobble')
    window(p, 1.85, 2.0, 2.3); window(p, -1.85, 2.0, 2.3); window(p, 2.7, 2.0, 0, PI/2, box=False); window(p, -2.7, 2.0, 0, -PI/2, box=False)
    if red: hip_roof(p, 6.6, 2.5, 5.8, 3.3, 0xc85a4a, 'VC')
    else: hip_roof(p, 6.6, 2.5, 5.8, 3.3)
    p.box((0.75, 1.9, 0.75), (0x9a5a40, 0xc87a58), at=(1.6, 4.9, -0.8)); p.box((0.9, 0.2, 0.9), 0x7a4a34, at=(1.6, 5.85, -0.8))
@model('world', 'cottage')
def _(p): cottage(p, False)
@model('world', 'cottage_red')
def _(p): cottage(p, True)

@model('world', 'well')
def _(p):
    p.lathe([(1.62, 0), (1.56, 0.86), (1.66, 0.9), (1.66, 1.04), (1.16, 1.04), (1.16, 0.3)], 0xffffff, 12, mat='tex-cobble', sharp=40)
    p.cyl(1.2, 0.04, (0x2a7ab8, 0x5ab8e8), 12, at=(0, 0.72, 0), grad='x')
    for sx in (-1, 1): p.box((0.24, 2.7, 0.24), 0xb89060, at=(sx*1.42, 2.2, 0), mat='tex-wood')
    p.cyl(0.13, 2.7, 0xa88050, 8, at=(0, 2.75, 0), rot=(0, 0, PI/2), mat='tex-wood'); p.cyl(0.2, 0.7, 0xd8c08a, 8, at=(0, 2.75, 0), rot=(0, 0, PI/2))
    p.tube([(1.5, 2.75, 0), (1.75, 2.75, 0), (1.75, 2.45, 0), (1.95, 2.45, 0)], 0.04, IRON, 4)
    p.cyl(0.025, 1.0, 0xd8c08a, 4, at=(0.1, 2.2, 0.16))
    p.lathe([(0, 0), (0.26, 0), (0.33, 0.5), (0.28, 0.5), (0.24, 0.08), (0, 0.08)], 0x9a6a3c, 8, at=(0.1, 1.3, 0.16), mat='tex-wood'); p.torus(0.31, 0.025, IRON, 8, 4, at=(0.1, 1.6, 0.16), rot=(PI/2, 0, 0))
    hip_roof(p, 4.4, 1.3, 3.2, 3.5, ridge=0.5)

@model('world', 'stall')
def _(p):
    p.box((4.4, 1.1, 1.8), 0xb89060, at=(0, 0.55, 0), mat='tex-wood'); p.box((4.7, 0.14, 2.1), 0xd8b080, at=(0, 1.17, 0), mat='tex-wood')
    for sx in (-2, 2):
        p.box((0.16, 3.5, 0.16), 0x9a7a54, at=(sx, 1.75, -0.8), mat='tex-wood'); p.box((0.16, 3.0, 0.16), 0x9a7a54, at=(sx, 1.5, 0.8), mat='tex-wood')
    p.push((0, 3.25, 0), (0.2, 0, 0))
    for i in range(6):
        c = 0xd63a36 if i % 2 == 0 else 0xf4ead8; p.box((0.8, 0.1, 2.5), (shade(c, 0.82), c), at=(-2.0 + i*0.8, 0, 0), grad='z')
        p.cyl(0.4, 0.08, c, 8, at=(-2.0 + i*0.8, -0.05, 1.25), rot=(PI/2, 0, 0))
    p.pop()
    def crate(x, z, cols, seed):
        p.box((1.0, 0.36, 0.9), 0x9a7a54, at=(x, 1.42, z), mat='tex-wood', bevel=0.03); rn = random.Random(seed)
        for i in range(7): p.sph(0.2, cols[i % len(cols)], 10, 6, at=(x - 0.3 + (i % 3)*0.3 + rn.uniform(-0.04, 0.04), 1.66 + (0.12 if i > 5 else 0), z - 0.22 + (i//3)*0.3), sharp=180)
    crate(-1.45, 0, (0xe8463a, 0xd63a36), 1); crate(-0.2, 0, (0xf2a83a, 0xf2c230), 2); crate(1.3, 0.1, (0x6ab84a, 0x8ad05a), 3)
    p.box((1.5, 0.5, 0.08), 0xf2e2c0, at=(0, 2.55, 0.98)); p.box((1.1, 0.1, 0.1), 0x8a4fc8, at=(0, 2.62, 1.0)); p.box((0.7, 0.08, 0.1), 0x8a4fc8, at=(0, 2.46, 1.0))

@model('world', 'forge')
def _(p):
    p.box((2.6, 2.1, 2.2), 0xffffff, at=(0, 1.05, 0), mat='tex-castle', bevel=0.1); p.box((2.9, 0.3, 2.5), 0xc8c8c8, at=(0, 2.2, 0), mat='tex-castle', bevel=0.06)
    p.box((1.9, 1.5, 1.7), 0xe0e0e0, at=(0, 3.0, 0), mat='tex-castle', taper=(0.6, 0.6)); p.box((1.1, 1.8, 1.0), 0xd0d0d0, at=(0, 4.6, 0), mat='tex-castle'); p.box((1.35, 0.25, 1.25), 0xa8a8a8, at=(0, 5.6, 0), mat='tex-castle')
    p.box((1.4, 1.0, 0.2), 0x2a1a14, at=(0, 1.0, 1.03)); p.cyl(0.7, 0.2, 0x2a1a14, 10, at=(0, 1.5, 1.03), rot=(PI/2, 0, 0))
    p.cone(0.42, 1.0, (0xff7a1a, 0xffe04a), 6, at=(-0.15, 1.0, 1.1), mat='Glow'); p.cone(0.3, 0.75, (0xff9a2a, 0xfff07a), 6, at=(0.3, 0.9, 1.12), mat='Glow'); p.cone(0.22, 0.5, 0xfff07a, 5, at=(0, 0.8, 1.2), mat='Glow')
    for i in range(5): p.ico(0.2, 0x3a2a26 if i % 2 else 0xe8501a, 0, at=(-0.5 + i*0.25, 0.58, 1.12), mat='Glow' if i % 2 == 0 else 'VC')
    # the anvil on its stump, a water barrel and the tongs
    p.cyl(0.42, 0.55, 0xb89060, 8, at=(2.4, 0.28, 0.8), mat='tex-bark', r2=0.38); p.cyl(0.37, 0.02, 0xe0c090, 8, at=(2.4, 0.56, 0.8))
    an = [(-0.55, 0.42), (-0.62, 0.3), (-0.2, 0.22), (-0.16, 0.08), (-0.34, 0.0), (0.34, 0.0), (0.16, 0.08), (0.2, 0.22), (0.5, 0.26), (0.92, 0.38), (0.5, 0.42)]
    p.prism(an, 0.34, (0x3a3a44, 0x7a7a88), at=(2.4, 0.56, 0.8), bevel=0.03)
    p.lathe([(0, 0), (0.4, 0), (0.5, 0.45), (0.42, 0.9), (0.36, 0.9), (0.36, 0.8), (0, 0.8)], 0xa88050, 10, at=(-2.0, 0, 0.9), mat='tex-wood', sharp=60)
    for y in (0.2, 0.7): p.torus(0.47, 0.03, IRON, 10, 4, at=(-2.0, y, 0.9), rot=(PI/2, 0, 0))
    p.cyl(0.36, 0.02, 0x3a8ac8, 10, at=(-2.0, 0.78, 0.9))
    p.box((0.06, 1.3, 0.06), IRON, at=(1.5, 0.65, 1.0), rot=(0, 0, 0.25)); p.box((0.06, 1.3, 0.06), IRON, at=(1.6, 0.65, 1.0), rot=(0, 0, 0.15))

@model('world', 'sign')
def _(p):
    p.cyl(0.1, 2.5, 0xb89060, 6, at=(0, 1.25, 0), mat='tex-wood'); p.cone(0.14, 0.24, 0x8a6a4a, 6, at=(0, 2.6, 0), mat='tex-wood')
    def board(y, d):
        o = [(-0.15, -0.22), (0.95, -0.22), (1.25, 0), (0.95, 0.22), (-0.15, 0.22)]
        p.prism([(x*d, yy) for x, yy in o], 0.09, (0xe0cca4, 0xf8ecd0), at=(0, y, 0.1), bevel=0.02)
        for i, w in enumerate((0.7, 0.5)): p.box((w, 0.045, 0.02), 0x6a4a2a, at=(d*0.42, y + 0.07 - i*0.14, 0.15))
    board(2.1, 1); board(1.55, -1)

@model('world', 'lantern')
def _(p):
    p.cyl(0.14, 0.18, 0x6a6a72, 6, at=(0, 0.09, 0)); p.cyl(0.08, 2.0, 0xb89060, 6, at=(0, 1.1, 0), mat='tex-wood')
    p.box((0.5, 0.06, 0.5), 0x3a3a42, at=(0, 2.1, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): p.box((0.04, 0.6, 0.04), 0x3a3a42, at=(sx*0.21, 2.4, sz*0.21))
    p.cone(0.42, 0.3, 0x3a3a42, 4, at=(0, 2.85, 0), rot=(0, PI/4, 0)); p.sph(0.05, 0x3a3a42, 4, 3, at=(0, 3.02, 0))
    p.ico(0.25, 0xffffff, 1, at=(0, 2.4, 0), mat='GlowTint', sharp=60)

@model('world', 'stable')
def _(p):
    p.box((9, 3.4, 5), 0xc8a070, at=(0, 1.7, 0), mat='tex-wood')
    for x in (-4.5, 0, 4.5): p.box((0.36, 3.5, 0.36), 0x8a6a4a, at=(x, 1.75, 2.5), mat='tex-wood')
    p.box((9.3, 0.3, 0.3), 0x8a6a4a, at=(0, 3.3, 2.5), mat='tex-wood')
    for sx in (-1, 1):
        p.box((2.3, 2.6, 0.2), 0x2a1a12, at=(sx*2.2, 1.3, 2.46)); p.box((2.3, 1.2, 0.14), 0xa88050, at=(sx*2.2, 0.6, 2.6), mat='tex-wood')
        p.box((2.3, 0.12, 0.18), 0x6a4a2a, at=(sx*2.2, 1.2, 2.62), mat='tex-wood'); p.box((0.14, 1.66, 0.16), 0x6a4a2a, at=(sx*2.2, 0.6, 2.63), rot=(0, 0, 0.9), mat='tex-wood')
    hip_roof(p, 10.6, 2.6, 6.8, 3.4, ridge=0.55)
    p.box((1.6, 0.9, 1.0), 0xe8c860, at=(-5.6, 0.45, 1.6), mat='tex-thatch', bevel=0.08); p.box((1.4, 0.8, 0.9), 0xe8c860, at=(-5.5, 1.25, 1.5), rot=(0, 0.3, 0), mat='tex-thatch', bevel=0.08)
    p.torus(0.3, 0.07, STEEL, 8, 4, at=(0, 2.7, 2.72), sc=(1, 1.15, 1))

@model('world', 'fence')
def _(p):
    p.cyl(0.11, 1.25, 0xb89060, 6, at=(0, 0.62, 0), mat='tex-wood'); p.cone(0.13, 0.14, 0x9a7a54, 6, at=(0, 1.3, 0), mat='tex-wood')
    p.box((5.4, 0.14, 0.1), 0xc8a070, at=(0, 0.95, 0), rot=(0, 0, 0.012), mat='tex-wood'); p.box((5.4, 0.14, 0.1), 0xb89060, at=(0, 0.5, 0), rot=(0, 0, -0.012), mat='tex-wood')

@model('world', 'bigtree')
def _(p):
    p.texk = 2.0
    p.tube([(0, -0.5, 0), (0.1, 3, 0), (0.6, 7, 0.2), (0.4, 10.5, 0), (1.3, 14, -0.2)], [2.9, 2.2, 1.9, 1.6, 1.1], 0xffffff, 10, mat='tex-bark', caps=False)
    for i in range(6):
        a = i*1.05 + 0.3; p.tube([(math.sin(a)*1.2, 2.2, math.cos(a)*1.2), (math.sin(a)*2.6, 0.6, math.cos(a)*2.6), (math.sin(a)*4.0, -0.5, math.cos(a)*4.0)], [0.9, 0.7, 0.3], 0xe0e0e0, 6, mat='tex-bark', caps=False)
    for (x, y, z, r, a) in ((3.4, 11.5, 1.5, 0.7, 0.6), (-3.2, 12.5, -1.2, 0.7, 2.4)): p.tube([(0.5, 9, 0), (x*0.6, y - 1, z*0.6), (x*1.5, y + 1.5, z*1.5)], [0.9, r, 0.4], 0xe8e8e8, 6, mat='tex-bark', caps=False)
    p.texk = 1.5
    for i, (x, y, z, r, c) in enumerate(((0, 17.5, 0, 7.6, 0xffffff), (5.4, 14.6, 3, 4.6, 0xc8f0a8), (-5.4, 15.4, -2, 4.8, 0xc8f0a8), (1, 15, -5.5, 4.2, 0xe0ffd0), (-2, 14.2, 5.2, 3.8, 0xd8f8c0), (0.5, 21.5, 0.5, 4.4, 0xd8ffc0))):
        p.ico(r, c, 2, 0.14, 10 + i, at=(x, y, z), sc=(1.05, 0.62, 1.05), mat='tex-leaves', sharp=28)
    p.texk = 1.0
    # a little round door, a window and a lamp
    p.push((0, 0, 2.5), (-0.08, 0, 0))
    p.box((1.5, 1.7, 0.25), 0x6a4226, at=(0, 0.95, 0), mat='tex-wood'); p.cyl(0.75, 0.25, 0x6a4226, 10, at=(0, 1.8, 0), rot=(PI/2, 0, 0), mat='tex-wood')
    p.box((1.2, 1.6, 0.3), 0xc8904a, at=(0, 0.9, 0.02), mat='tex-wood'); p.cyl(0.6, 0.3, 0xc8904a, 10, at=(0, 1.7, 0.02), rot=(PI/2, 0, 0), mat='tex-wood')
    p.sph(0.09, GOLD, 6, 4, at=(0.38, 1.1, 0.2)); p.cyl(0.24, 0.34, 0xffe08a, 8, at=(0, 1.75, 0.03), rot=(PI/2, 0, 0), mat='Glow')
    p.pop()
    p.cyl(0.55, 0.3, 0x5a3a1e, 10, at=(1.9, 4.0, 1.7), rot=(1.2, 0.7, 0)); p.cyl(0.42, 0.34, 0xffe08a, 10, at=(1.92, 4.02, 1.72), rot=(1.2, 0.7, 0), mat='Glow')

def mushroom(p, cap):
    p.lathe([(0, 0), (0.14, 0), (0.1, 0.3), (0.12, 0.5), (0, 0.5)], (0xd8ccb0, 0xf8f0e0), 6, sharp=70)
    p.lathe([(0, 0.42), (0.4, 0.42), (0.42, 0.52), (0.3, 0.76), (0.12, 0.9), (0, 0.92)], (shade(cap, 0.8), cap), 8, sharp=70)
    for a, y, r in ((0.5, 0.74, 0.3), (2.6, 0.7, 0.33), (4.5, 0.78, 0.26), (1.5, 0.9, 0.08)): p.ico(0.07, 0xfff8e8, 0, at=(math.sin(a)*r, y, math.cos(a)*r), sc=(1, 0.6, 1))
@model('world', 'mushroom')
def _(p): mushroom(p, 0xd8463a)
@model('world', 'mushroom_p')
def _(p): mushroom(p, 0x8a4fc8)

@model('world', 'rock')
def _(p):
    p.ico(0.5, (0x7a7a74, 0xb0b0a6), 1, 0.2, 4, sc=(1, 0.8, 1), at=(0, 0.1, 0), flat_bottom=-0.5, sharp=20)

def blob(p, r, col, seg, rings, seed, at, sc=(1, 1, 1), mat='tex-leaves'):
    rn = random.Random(seed); P = [(0, -r, 0)]; F = []
    for i in range(1, rings):
        ph = PI*i/rings
        for j in range(seg):
            a = 2*PI*(j + (0.5 if i % 2 else 0))/seg; k = r*(1 + rn.uniform(-0.16, 0.16)); P.append((k*math.sin(ph)*math.sin(a), -k*math.cos(ph), k*math.sin(ph)*math.cos(a)))
    P.append((0, r, 0)); top = len(P) - 1
    for j in range(seg): F.append([0, 1 + (j + 1) % seg, 1 + j]); F.append([top, top - seg + j, top - seg + (j + 1) % seg])
    for i in range(rings - 2):
        for j in range(seg): a = 1 + i*seg + j; b = 1 + i*seg + (j + 1) % seg; F.append([a, b, b + seg, a + seg])
    p.emit(P, F, TRS(at, (0, 0, 0), sc), col, mat, 0)
@model('world', 'tree_a')         # a round leafy tree: about 7 tall at size 1
def _(p):
    p.tube([(0, -0.3, 0), (0.05, 1.6, 0), (-0.05, 3.5, 0.05)], [0.5, 0.33, 0.24], 0xffffff, 6, mat='tex-bark', caps=False)
    blob(p, 2.15, (0xd0d0d0, 0xffffff), 6, 4, 2, (0, 4.4, 0), (1, 0.85, 1)); blob(p, 1.45, (0xb8e098, 0xd8ffb8), 5, 3, 5, (0.5, 6.0, 0.3), (1, 0.9, 1)); blob(p, 1.25, (0xa8d088, 0xc8f0a8), 5, 3, 8, (-1.3, 3.7, 0.7), (1, 0.85, 1))
@model('world', 'tree_b')         # a fir
def _(p):
    p.cyl(0.36, 2.2, 0xe0e0e0, 6, at=(0, 0.9, 0), r2=0.22, mat='tex-bark')
    for i, (y, r, h) in enumerate(((2.6, 2.3, 2.6), (4.3, 1.75, 2.3), (5.9, 1.15, 2.2))):
        p.lathe([(0, -h/2 + 0.25), (r, -h/2), (0, h/2)], (0x6a9a68, 0xa8d8a0), 7, at=(0, y, 0), rot=(0, i*0.5, 0), mat='tex-leaves', sharp=30)
@model('world', 'snag')           # a bare swamp tree
def _(p):
    p.tube([(0, -0.3, 0), (0.1, 1.4, 0), (-0.15, 3.0, 0.1)], [0.36, 0.24, 0.12], 0xc8c8c8, 5, mat='tex-bark', caps=False)
    p.tube([(0.05, 1.5, 0), (0.7, 2.2, 0.2), (0.9, 2.9, 0.2)], [0.13, 0.09, 0.04], 0xb8b8b8, 4, mat='tex-bark', caps=False)
    p.tube([(0, 2.0, 0), (-0.6, 2.5, -0.3), (-0.8, 3.2, -0.2)], [0.11, 0.07, 0.03], 0xb8b8b8, 4, mat='tex-bark', caps=False)
@model('world', 'cactus')         # about 2.9 tall at size 1
def _(p):
    G1 = 0x3a8a3a; G2 = 0x6ac05a
    p.lathe([(0.3, 0), (0.36, 0.4), (0.36, 2.3), (0.26, 2.65), (0, 2.8)], (G1, G2), 8, sharp=70)
    p.tube([(0.3, 1.3, 0), (0.62, 1.3, 0), (0.66, 1.6, 0), (0.66, 2.2, 0)], [0.17, 0.18, 0.18, 0.12], (G1, G2), 6)
    p.tube([(-0.3, 0.9, 0), (-0.58, 0.9, 0), (-0.62, 1.2, 0), (-0.62, 1.6, 0)], [0.15, 0.16, 0.16, 0.1], (G1, G2), 6)
    p.ico(0.13, 0xf48ab0, 0, at=(0, 2.84, 0)); p.ico(0.09, 0xf2c230, 0, at=(0.66, 2.3, 0))

@model('world', 'bridge')         # the rope bridge: 22 long along x, the deck at y 1
def _(p):
    rn = random.Random(3)
    for i in range(-7, 8):
        c = (0xb89060, 0xc8a070, 0xa88050)[(i + 7) % 3]; p.box((1.3, 0.16, 3.4), c, at=(i*1.5, 1.0 - abs(i)*0.02, 0), rot=(0, rn.uniform(-0.04, 0.04), rn.uniform(-0.02, 0.02)), mat='tex-wood')
    for sz in (-1.5, 1.5): p.box((22.4, 0.2, 0.22), 0x7a5a3a, at=(0, 0.82, sz), mat='tex-wood')
    for sx in (-11, -3.7, 3.7, 11):
        for sz in (-1.8, 1.8):
            big = abs(sx) > 10; p.cyl(0.17 if big else 0.1, 2.7 if big else 1.6, 0xa88050, 6, at=(sx, 1.4 if big else 1.6, sz), mat='tex-wood')
            if big: p.sph(0.22, 0x8a6a4a, 6, 4, at=(sx, 2.8, sz), mat='tex-wood')
    for sz in (-1.8, 1.8):
        for a, b in ((-11, -3.7), (-3.7, 3.7), (3.7, 11)):
            pts = [(a + (b - a)*t/6.0, 2.3 - 0.35*math.sin(PI*t/6.0), sz) for t in range(7)]; p.tube(pts, 0.05, 0xc8a86a, 4, caps=False)
            for t in (2, 4): p.cyl(0.025, 1.1, 0xc8a86a, 3, at=(pts[t][0], pts[t][1] - 0.6, sz))

@model('world', 'shrine')
def _(p):
    p.lathe([(2.7, 0), (2.7, 0.3), (2.3, 0.3), (2.3, 0.6), (0, 0.6)], 0xffffff, 12, mat='tex-castle', sharp=40)
    for i in range(4):
        a = i*PI/2 + 0.78; p.lathe([(0.34, 0), (0.34, 0.2), (0.24, 0.3), (0.22, 2.9), (0.34, 3.0), (0.34, 3.2)], 0xf0f0f0, 8, at=(math.sin(a)*2, 0.6, math.cos(a)*2), mat='tex-castle', sharp=40)
    p.lathe([(2.8, 3.8), (2.7, 3.95), (1.6, 4.9), (0.5, 5.6), (0, 5.75)], (0x5a4a98, 0x8a7ad0), 12, sharp=40); p.cyl(2.6, 0.2, 0xd8d8d8, 12, at=(0, 3.85, 0), mat='tex-castle')
    p.sph(0.16, GOLD, 6, 4, at=(0, 5.85, 0)); p.cyl(0.3, 0.6, 0xe8e8e8, 8, at=(0, 0.9, 0), r2=0.22, mat='tex-castle')
    p.ico(0.45, 0xa8ffb0, 1, at=(0, 1.62, 0), mat='Glow', sharp=60)

@model('world', 'castle')         # walls, towers and gate; 0,0,0 is the middle of the yard
def _(p):
    H = 6.0
    def wall(x0, z0, x1, z1):
        L = math.hypot(x1 - x0, z1 - z0); ry = math.atan2(-(z1 - z0), x1 - x0)
        p.push(((x0 + x1)/2, 0, (z0 + z1)/2), (0, ry, 0))
        p.box((L, H, 1.6), (0xc8c8c8, 0xffffff), at=(0, H/2, 0), mat='tex-castle'); p.box((L, 0.3, 2.0), 0xd8d8d8, at=(0, H - 0.1, 0), mat='tex-castle')
        n = int(L/2.6)
        for i in range(n): p.box((1.3, 0.9, 0.5), 0xf0f0f0, at=(-L/2 + (i + 0.5)*L/n, H + 0.5, 0.72), mat='tex-castle')
        p.pop()
    for w in ((-22, -14, 22, -14), (-22, -14, -22, 34), (22, -14, 22, 34), (-22, 34, -5.5, 34), (5.5, 34, 22, 34)): wall(*w)
    for tx, tz in ((-22, -14), (22, -14), (-22, 34), (22, 34)):
        p.lathe([(2.95, 0), (2.8, 0.8), (2.8, 9.2), (3.3, 9.8), (3.3, 10.6), (2.9, 10.6), (2.9, 10.0), (0, 10.0)], (0xc8c8c8, 0xffffff), 12, at=(tx, 0, tz), mat='tex-castle', sharp=40)
        for i in range(8): a = i*PI/4; p.box((0.9, 0.7, 0.45), 0xf0f0f0, at=(tx + math.sin(a)*3.08, 10.9, tz + math.cos(a)*3.08), rot=(0, a, 0), mat='tex-castle')
        p.lathe([(3.1, 10.2), (0.0, 15.2)], (0x5a3a9a, 0x9a6ae0), 12, at=(tx, 0, tz), sharp=40); p.lathe([(3.3, 10.15), (3.1, 10.2), (2.6, 10.2)], 0x5a3a9a, 12, at=(tx, 0, tz))
        p.cyl(0.06, 2.4, GOLD, 4, at=(tx, 16.2, tz)); p.sheet([[(tx, 17.3, tz), (tx + 0.9, 17.2, tz + 0.15), (tx + 1.8, 17.0, tz)], [(tx, 16.5, tz), (tx + 0.9, 16.65, tz + 0.15), (tx + 1.8, 17.0, tz)]], (0xc8303a, 0xf2503a), mat='VC2', grad='x')
        sgn = 1 if tz > 0 else -1
        for y in (4.0, 7.2): p.box((0.5, 1.3, 0.3), 0x2a2a34, at=(tx, y, tz + sgn*2.75))
    # the gatehouse
    for sx in (-1, 1):
        p.box((2.6, 9.4, 3.0), (0xc8c8c8, 0xffffff), at=(sx*5.6, 4.7, 34), mat='tex-castle'); p.box((3.0, 0.4, 3.4), 0xd8d8d8, at=(sx*5.6, 9.4, 34), mat='tex-castle')
        for dx in (-1, 0, 1): p.box((0.7, 0.8, 0.5), 0xf0f0f0, at=(sx*5.6 + dx*1.05, 10.0, 35.4), mat='tex-castle')
        p.box((0.5, 1.4, 0.3), 0x2a2a34, at=(sx*5.6, 6.2, 35.45))
    p.box((8.6, 2.6, 2.2), 0xf0f0f0, at=(0, 8.0, 34), mat='tex-castle'); p.box((8.6, 0.4, 2.6), 0xd8d8d8, at=(0, 9.4, 34), mat='tex-castle')
    for dx in range(-3, 4): p.box((0.7, 0.8, 0.5), 0xf0f0f0, at=(dx*1.15, 10.0, 35.0), mat='tex-castle')
    for i in range(7): p.box((0.14, 1.5, 0.14), 0x3a3a42, at=(-3.6 + i*1.2, 6.0, 34.3))
    for y in (5.5, 6.3): p.box((8.6, 0.14, 0.14), 0x3a3a42, at=(0, y, 34.3))
    p.box((2.2, 3.0, 0.1), (0x7a4fc0, 0x9a6fe0), at=(0, 7.4, 35.16)); p.prism([(math.sin(i*PI/5)*(0.7 if i % 2 == 0 else 0.3), math.cos(i*PI/5)*(0.7 if i % 2 == 0 else 0.3)) for i in range(10)], 0.06, GOLD, at=(0, 7.6, 35.24))
    # the red carpet and the steps up to the throne
    p.box((4, 0.08, 40), (0xa8242c, 0xd83a44), at=(0, 0.04, 12), grad='z')
    for sx in (-1, 1): p.box((0.3, 0.1, 40), GOLD, at=(sx*1.85, 0.05, 12))
    p.box((13, 0.4, 9), 0xe0e0e0, at=(0, 0.2, -8), mat='tex-castle', bevel=0.05); p.box((12, 0.4, 8), 0xffffff, at=(0, 0.6, -8), mat='tex-castle', bevel=0.05)

@model('world', 'pillar')         # a yard pillar with a banner (the game picks the banner's colour)
def _(p):
    p.lathe([(0.85, 0), (0.85, 0.4), (0.62, 0.55), (0.56, 5.3), (0.8, 5.5), (0.8, 6.0), (0, 6.0)], (0xd0d0d0, 0xffffff), 10, mat='tex-castle', sharp=40)
    p.sheet([[(-0.8, 5.9, 0.72), (0.8, 5.9, 0.72)], [(-0.8, 3.4, 0.8), (0.8, 3.4, 0.8)], [(0, 2.7, 0.82), (0, 2.7, 0.82)]], (0xb0b0b0, 0xffffff), mat='Tint2', sharp=10)
    p.box((1.9, 0.12, 0.12), GOLD, at=(0, 5.92, 0.74))

@model('world', 'throne')         # a throne made of books, about 6 tall
def _(p):
    cols = (0x8a2a3a, 0x2a4a9a, 0x3a7a4a, 0x7a4fc0, 0xc87a2a, 0x2a7a8a)
    rn = random.Random(11)
    def stack(x, z, n, w, d, y0=0.0, hs=(0.34, 0.5)):
        y = y0
        for i in range(n):
            h = rn.uniform(*hs); book(p, w*rn.uniform(0.86, 1.0), h, d*rn.uniform(0.88, 1.0), cols[rn.randrange(6)], (x + rn.uniform(-0.08, 0.08), y + h/2, z + rn.uniform(-0.06, 0.06)), (0, rn.uniform(-0.18, 0.18), 0)); y += h
        return y
    for sx in (-1, 1): top = stack(sx*1.55, 0.2, 5, 1.1, 2.3); p.torus(0.34, 0.12, GOLD, 10, 5, at=(sx*1.55, top + 0.05, 1.2), rot=(0, PI/2, 0)); p.cyl(0.14, 1.9, GOLD, 6, at=(sx*1.55, top + 0.12, 0.25), rot=(PI/2, 0, 0))
    ys = stack(0, 0.25, 3, 2.3, 2.2)
    p.box((2.0, 0.34, 1.7), (0x7a2a9a, 0xa84ac8), at=(0, ys + 0.14, 0.4), bevel=0.12, seg=2)
    stack(0, -1.05, 9, 2.9, 0.75, 0.0, (0.5, 0.62))
    p.box((2.1, 3.0, 0.2), (0xa8202a, 0xe0444a), at=(0, ys + 1.9, -0.62), bevel=0.08); p.cyl(1.05, 0.2, 0xe0444a, 12, at=(0, ys + 3.4, -0.62), rot=(PI/2, 0, 0))
    p.torus(1.1, 0.1, GOLD, 12, 4, at=(0, ys + 3.4, -0.6))
    star = [(math.sin(i*PI/5)*(0.5 if i % 2 == 0 else 0.22), math.cos(i*PI/5)*(0.5 if i % 2 == 0 else 0.22)) for i in range(10)]
    p.prism(star, 0.08, GOLD, at=(0, ys + 3.3, -0.5))
    # an open book on the very top
    for sx in (-1, 1): p.box((1.0, 0.1, 1.2), 0xf8f0dc, at=(sx*0.5, 5.75, -1.05), rot=(0, 0, sx*0.3)); p.box((1.05, 0.06, 1.3), 0x8a2a3a, at=(sx*0.5, 5.68, -1.05), rot=(0, 0, sx*0.3))

@model('world', 'chest')          # the purple chest with a storybook lock, about 2 tall
def _(p):
    P1 = 0x5a2a8a; P2 = 0x8a4ac8
    p.box((2.4, 1.1, 1.5), (P1, P2), at=(0, 0.6, 0), bevel=0.06)
    p.lathe([(0, -1.2), (0.75, -1.2), (0.75, 1.2), (0, 1.2)], (P1, 0x9a5ad8), 10, at=(0, 1.15, 0), rot=(0, 0, PI/2), sc=(0.85, 1, 1), sharp=40, grad='x')
    for x in (-1.14, 0, 1.14):
        p.box((0.2, 1.16, 1.56), GOLD, at=(x, 0.6, 0)); p.lathe([(0.79, -0.1), (0.79, 0.1)], GOLD, 10, at=(x, 1.15, 0), rot=(0, 0, PI/2), sc=(0.85, 1, 1), sharp=40, mat='VC2')
    p.box((2.5, 0.16, 1.6), (0xc89a18, GOLD), at=(0, 1.15, 0), bevel=0.04); p.box((2.5, 0.14, 1.6), 0xc89a18, at=(0, 0.1, 0), bevel=0.04)
    p.box((0.62, 0.74, 0.12), 0xf8f0dc, at=(0, 0.92, 0.8), bevel=0.03); p.box((0.7, 0.8, 0.08), GOLD, at=(0, 0.92, 0.78)); p.cyl(0.09, 0.14, 0x3a2a1a, 8, at=(0, 1.0, 0.82), rot=(PI/2, 0, 0)); p.box((0.08, 0.2, 0.14), 0x3a2a1a, at=(0, 0.86, 0.82))

# giant lost things in the desert
@model('world', 'spoon')          # standing up; the game leans it over. About 14 tall
def _(p):
    S1 = 0xa8b0bc; S2 = 0xe8eef4
    p.tube([(0, -0.5, 0), (0, 3, 0), (0, 6, 0.1), (0, 8.6, 0.3)], [0.5, 0.42, 0.3, 0.26], (S1, S2), 8, squash=0.5)
    p.sph(1.0, (S1, S2), 12, 8, at=(0, 11.3, 0.3), sc=(2.2, 2.9, 0.55)); p.sph(1.0, 0x9aa2ae, 12, 8, at=(0, 11.3, 0.52), sc=(1.9, 2.55, 0.4))
@model('world', 'boot')
def _(p):
    L = 0x8a5a34
    def lumps(t):
        t.tube([(0, 0.9, 0), (0, 3.2, 0), (0, 6.2, -0.1)], [2.1, 1.9, 2.1], (0x6a4226, 0xa87044), 10)
        t.sph(1.0, L, 12, 8, at=(0, 1.5, 2.6), sc=(1.95, 1.35, 3.2)); t.sph(1.0, 0x6a4226, 10, 8, at=(0, 1.5, 5.0), sc=(1.8, 1.25, 1.3))
    p.organic(lumps, 0.45, 4, 520)
    p.box((4.3, 0.55, 8.4), 0x3a2416, at=(0, 0.28, 2.2), bevel=0.2); p.box((3.4, 1.0, 2.2), 0x3a2416, at=(0, 0.5, -0.6), bevel=0.2)
    p.torus(2.0, 0.34, (0xc8b890, 0xf0e0c0), 12, 6, at=(0, 6.3, -0.1), rot=(PI/2, 0, 0))
    for i in range(4): p.tube([(-0.9, 2.6 + i*0.7, 2.0 - i*0.42), (0, 2.75 + i*0.7, 2.25 - i*0.42), (0.9, 2.6 + i*0.7, 2.0 - i*0.42)], 0.1, 0xf0e0c0, 4)
@model('world', 'teapot')
def _(p):
    T1 = 0x3a8aa8; T2 = 0x6ac8e0
    p.lathe([(0, 0), (2.2, 0), (2.5, 0.3), (3.5, 2.2), (3.3, 4.0), (2.2, 5.1), (1.5, 5.3), (0, 5.3)], (T1, T2), 14, sharp=50)
    p.lathe([(1.5, 5.3), (1.7, 5.5), (1.2, 5.9), (0, 6.1)], (0xe8e8e8, 0xffffff), 12, sharp=50); p.sph(0.55, (0xd8a020, GOLD), 8, 6, at=(0, 6.5, 0))
    p.tube([(3.0, 2.2, 0), (4.4, 2.8, 0), (5.0, 4.2, 0), (5.7, 5.0, 0)], [0.9, 0.7, 0.5, 0.45], (T1, T2), 8)
    p.tube([(-3.2, 3.9, 0), (-4.9, 4.2, 0), (-5.5, 2.9, 0), (-4.7, 1.6, 0), (-3.2, 1.5, 0)], 0.42, (T1, T2), 6)
    p.torus(3.52, 0.14, 0xf4f4f4, 14, 4, at=(0, 2.3, 0), rot=(PI/2, 0, 0))
    for i in range(7): a = i*0.9; p.ico(0.34, (0xf48ab0, 0xf2c230)[i % 2], 0, at=(math.sin(a)*3.45, 3.1, math.cos(a)*3.45))
@model('world', 'button')         # a coat button lying flat, 5 across
def _(p):
    p.lathe([(0, 0), (2.4, 0), (2.5, 0.25), (2.5, 1.15), (2.4, 1.4), (1.9, 1.4), (1.7, 1.0), (0, 1.0)], (0xa8242c, 0xe8463a), 16, sharp=40)
    for i in range(4): a = i*PI/2 + 0.78; p.cyl(0.3, 0.1, 0x5a1218, 8, at=(math.sin(a)*0.75, 1.0, math.cos(a)*0.75))
    for s_ in (-1, 1): p.tube([(-0.55, 1.04, -0.55*s_), (0, 1.3, 0), (0.55, 1.04, 0.55*s_)], 0.16, 0xf4ead8, 5)

# the kitchen in the volcano
@model('world', 'oven')
def _(p):
    c1 = 0xb8a89a; c2 = 0xe8d8c8
    p.box((9.4, 1.0, 4.4), c1, at=(0, 0.5, 0), mat='tex-castle', bevel=0.1); p.box((9, 4.2, 4), (c1, c2), at=(0, 3.1, 0), mat='tex-castle')
    p.sph(1.0, c2, 12, 8, at=(0, 5.2, 0), sc=(4.5, 2.5, 2.0), half=True, mat='tex-castle')
    p.box((4.2, 1.9, 0.4), 0x1a1210, at=(0, 1.95, 1.9)); p.cyl(2.1, 0.4, 0x1a1210, 12, at=(0, 2.9, 1.9), rot=(PI/2, 0, 0))
    for i in range(9):
        a = PI*i/8; p.box((0.8, 0.5, 0.5), 0x9a5a40 if i % 2 else 0xb87050, at=(math.cos(a)*2.45, 2.9 + math.sin(a)*2.45, 2.02), rot=(0, 0, a + PI/2), bevel=0.05)
    for x, r, h in ((-1.0, 0.8, 2.2), (0.3, 1.0, 2.8), (1.3, 0.7, 1.9), (-0.2, 0.5, 1.4)): p.cone(r, h, (0xff6a1a, 0xffe04a), 6, at=(x, 1.0 + h/2, 2.0), mat='Glow')
    p.lathe([(0.9, 5.5), (0.75, 10.0), (0.95, 10.1), (0.95, 10.5), (0.6, 10.5)], (c1, c2), 8, at=(3, 0, -0.6), mat='tex-castle', sharp=40)
    p.box((5.2, 0.3, 1.0), 0x8a6a4a, at=(0, 1.0, 2.6), mat='tex-wood')
    p.cyl(0.07, 5.0, 0xb89060, 5, at=(5.4, 2.5, 1.4), rot=(0, 0, -0.14), mat='tex-wood'); p.box((1.4, 1.5, 0.12), 0xc8a070, at=(5.05, 5.4, 1.4), rot=(0, 0, -0.14), mat='tex-wood', bevel=0.04)
@model('world', 'pot')            # a soup pot, 2.2 across
def _(p):
    p.lathe([(0, 0), (0.85, 0), (1.12, 0.5), (1.1, 1.5), (1.2, 1.6), (1.05, 1.62), (1.0, 1.5), (0, 1.5)], (0x2a2a32, 0x6a6a74), 12, sharp=40)
    p.cyl(1.0, 0.04, (0xc86a1a, 0xf2a03a), 12, at=(0, 1.52, 0), grad='x')
    for x, z, r in ((0.3, 0.2, 0.18), (-0.4, -0.1, 0.13), (0.0, -0.5, 0.1), (-0.2, 0.5, 0.12)): p.sph(r, 0xf8c05a, 6, 4, at=(x, 1.54, z), half=True)
    for sx in (-1, 1): p.torus(0.24, 0.06, 0x3a3a42, 8, 4, at=(sx*1.2, 1.2, 0), rot=(0, 0, 0))
    p.cyl(0.05, 1.5, 0xb89060, 5, at=(0.6, 2.0, -0.3), rot=(0.3, 0, -0.5), mat='VC')
@model('world', 'hatrock')        # a chef's hat left on a rock
def _(p):
    p.ico(1.3, 0xffffff, 1, 0.18, 6, at=(0, 0.8, 0), sc=(1, 0.7, 1), mat='tex-lava', sharp=20)
    p.lathe([(0.52, 1.6), (0.55, 2.2), (0.4, 2.2)], (0xd8d8e0, 0xffffff), 10, sharp=40, mat='VC2')
    for i in range(5): a = i*1.257; p.ico(0.42, 0xffffff, 1, at=(math.sin(a)*0.45, 2.45, math.cos(a)*0.45), sharp=70, mat='VC2')
    p.ico(0.5, 0xffffff, 1, at=(0, 2.7, 0), sharp=70, mat='VC2')

@model('world', 'beanstalk')      # 0,0,0 is the foot of the stalk; it winds up to the cloud at y 80
def _(p):
    p.texk = 1
    path = [(math.sin(i*0.4)*1.1, -0.5 + i*2.07, math.cos(i*0.4)*1.1) for i in range(42)]
    p.tube(path, [2.2 - i*0.022 for i in range(42)], (0x3a9a30, 0x5ac048), 8, caps=False, sharp=80)
    for k in range(3):
        v = [(math.sin(i*0.4)*1.1 + math.sin(i*0.55 + k*2.1)*(2.3 - i*0.03), -0.4 + i*2.07*1.5, math.cos(i*0.4*1.0)*1.1 + math.cos(i*0.55 + k*2.1)*(2.3 - i*0.03)) for i in range(28)]
        p.tube(v, 0.3, 0x7ad85a, 4, caps=False)
    for i in range(14):
        a = i*2.4; y = 4 + i*5.6; r = 2.0 - i*0.03
        p.tube([(math.sin(a)*r, y, math.cos(a)*r), (math.sin(a)*(r + 1.3), y + 0.8, math.cos(a)*(r + 1.3)), (math.sin(a + 0.5)*(r + 1.9), y + 1.9, math.cos(a + 0.5)*(r + 1.9)), (math.sin(a + 1.1)*(r + 1.5), y + 2.5, math.cos(a + 1.1)*(r + 1.5))], [0.22, 0.16, 0.1, 0.05], 0x8ae06a, 4)
@model('world', 'leaf')           # one beanstalk leaf: 1 across and 1 thick (the game squashes it flat and sizes it)
def _(p):
    o = [(0, -0.5), (0.2, -0.47), (0.4, -0.32), (0.5, -0.08), (0.46, 0.18), (0.3, 0.38), (0.1, 0.48), (0, 0.5), (-0.1, 0.48), (-0.3, 0.38), (-0.46, 0.18), (-0.5, -0.08), (-0.4, -0.32), (-0.2, -0.47)]
    p.prism(o, 1.0, 0xffffff, rot=(-PI/2, 0, 0), sharp=40)
    p.box((0.03, 0.3, 0.9), 0xd0ffc0, at=(0, 0.42, 0))
    for i in range(3):
        for sx in (-1, 1): p.box((0.3, 0.3, 0.025), 0xd0ffc0, at=(sx*0.14, 0.42, -0.25 + i*0.22), rot=(0, sx*0.6, 0))

@model('world', 'cloudcastle')
def _(p):
    p.texk = 1
    p.box((18, 8, 10), (0xd8e0f0, 0xffffff), at=(0, 4, 0), bevel=1.4, seg=2, mat='tex-cloud', sharp=60)
    for sx in (-1, 1):
        p.lathe([(2.9, 0), (2.5, 3), (2.7, 6), (2.5, 10), (3.0, 11.3), (2.9, 12.2), (0, 12.2)], (0xd8e0f0, 0xffffff), 12, at=(sx*10, 0, 3), mat='tex-cloud', sharp=60)
        p.lathe([(3.3, 11.9), (2.2, 14.2), (0, 17.2)], (0xe07aa8, 0xffb8d8), 12, at=(sx*10, 0, 3), sharp=40); p.sph(0.35, GOLD, 6, 4, at=(sx*10, 17.3, 3))
        p.box((1.0, 1.8, 0.3), 0x8ac8f0, at=(sx*10, 8, 5.55), mat='Glow'); p.cyl(0.5, 0.3, 0x8ac8f0, 8, at=(sx*10, 8.9, 5.55), rot=(PI/2, 0, 0), mat='Glow')
        p.box((1.6, 2.2, 0.3), 0x8ac8f0, at=(sx*5, 4.6, 4.95), mat='Glow'); p.cyl(0.8, 0.3, 0x8ac8f0, 8, at=(sx*5, 5.7, 4.95), rot=(PI/2, 0, 0), mat='Glow')
    p.lathe([(6.4, 7.6), (4.2, 9.6), (0, 13.6)], (0xe07aa8, 0xffb8d8), 12, sc=(1, 1, 0.72), sharp=40); p.sph(0.4, GOLD, 6, 4, at=(0, 13.8, 0))
    p.box((3.2, 3.6, 0.3), (0x6a4ab0, 0x9a7ae0), at=(0, 1.8, 5.0)); p.cyl(1.6, 0.3, 0x9a7ae0, 10, at=(0, 3.6, 5.0), rot=(PI/2, 0, 0)); p.sph(0.16, GOLD, 6, 4, at=(1.0, 2.0, 5.2))
    for i, (x, z, r) in enumerate(((-7, 6.2, 2.2), (-3.4, 6.6, 1.5), (4.2, 6.6, 1.7), (7.6, 6.0, 2.3), (-12.6, 5.6, 1.9), (12.8, 5.4, 1.8))):
        p.ico(r, (0xd8e0f0, 0xffffff), 1, 0.08, 20 + i, at=(x, r*0.5, z), sc=(1.2, 0.7, 1), mat='tex-cloud', sharp=70)

@model('world', 'handcart')       # Felix's cart
def _(p):
    p.box((1.3, 0.12, 2.0), 0xb89060, at=(0, 0.78, 0), mat='tex-wood')
    for sx in (-1, 1): p.box((0.1, 0.5, 2.0), 0xc8a070, at=(sx*0.62, 1.05, 0), mat='tex-wood'); p.tube([(sx*0.6, 0.85, 0.9), (sx*0.6, 1.0, 1.9)], 0.05, 0x8a6a4a, 4)
    for sz in (-1, 1): p.box((1.3, 0.5, 0.1), 0xc8a070, at=(0, 1.05, sz*0.96), mat='tex-wood')
    for sx in (-1, 1):
        p.torus(0.5, 0.07, 0x6a4226, 12, 4, at=(sx*0.78, 0.57, -0.1), rot=(0, PI/2, 0)); p.cyl(0.1, 0.16, 0x6a4226, 6, at=(sx*0.78, 0.57, -0.1), rot=(0, 0, PI/2))
        for i in range(4): p.box((0.05, 0.96, 0.05), 0x8a6a4a, at=(sx*0.78, 0.57, -0.1), rot=(i*PI/4, 0, 0))
    p.cyl(0.05, 0.6, 0x8a6a4a, 5, at=(0, 0.3, 0.85))
    p.cyl(0.3, 1.0, (0x2a4aa0, 0x4a7ae0), 8, at=(0, 1.42, -0.35), rot=(0, 0, PI/2)); p.box((0.5, 0.4, 0.5), 0x9a7a54, at=(0.25, 1.4, 0.4), mat='tex-wood', bevel=0.03)
    p.box((0.2, 0.3, 0.2), 0x3a3a42, at=(-0.35, 1.45, 0.45)); p.ico(0.12, 0xffe08a, 0, at=(-0.35, 1.45, 0.45), mat='Glow', sc=(1.3, 1.5, 1.3))

@model('world', 'dummy')          # a straw practice dummy
def _(p):
    p.cyl(0.09, 1.9, 0xb89060, 6, at=(0, 0.95, 0), mat='tex-wood'); p.box((1.7, 0.13, 0.13), 0xb89060, at=(0, 1.5, 0), mat='tex-wood')
    p.sph(0.5, 0xffffff, 8, 6, at=(0, 1.3, 0), sc=(0.92, 1.15, 0.72), mat='tex-thatch'); p.sph(0.32, 0xfff0d0, 8, 6, at=(0, 2.1, 0), mat='tex-thatch')
    p.cone(0.38, 0.5, (0x6a3fb0, 0x9a6fe0), 8, at=(0, 2.58, 0)); p.torus(0.36, 0.05, 0xd8a83a, 8, 4, at=(0, 1.75, 0), rot=(PI/2, 0, 0))
    for sx in (-1, 1): p.sph(0.045, 0x2a1a10, 5, 3, at=(sx*0.12, 2.14, 0.29)); p.cyl(0.09, 0.3, 0xe8c860, 5, at=(sx*0.88, 1.5, 0), rot=(0, 0, PI/2), mat='tex-thatch')
    p.tube([(-0.12, 2.0, 0.3), (0, 1.95, 0.32), (0.12, 2.0, 0.3)], 0.02, 0x2a1a10, 3)
@model('world', 'target')         # an archery target facing +z
def _(p):
    for sx in (-1, 1): p.cyl(0.07, 2.2, 0xb89060, 5, at=(sx*0.5, 1.0, -0.35), rot=(-0.3, 0, sx*0.2), mat='tex-wood')
    p.cyl(0.07, 2.2, 0xb89060, 5, at=(0, 1.0, -0.6), rot=(0.25, 0, 0), mat='tex-wood')
    for r, c, z in ((0.78, 0xf4ead8, 0), (0.6, 0xd63a36, 0.02), (0.42, 0xf4ead8, 0.04), (0.26, 0x3a6ad0, 0.06), (0.12, 0xf2c230, 0.08)): p.cyl(r, 0.12, c, 14, at=(0, 1.9, z), rot=(PI/2, 0, 0))
    p.cyl(0.8, 0.1, 0xd8b060, 14, at=(0, 1.9, -0.06), rot=(PI/2, 0, 0), mat='tex-thatch')
