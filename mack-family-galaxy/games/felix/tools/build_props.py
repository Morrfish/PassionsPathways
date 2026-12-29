"""Felix's Cosmic Kart Cup: trackside scenery, made in Blender.
Run:  blender -b -P tools/build_props.py        (writes models/props.glb, then run tools/pack_models.py)
Every prop is one object named after the prop, standing on y = 0 at the origin, facing +z, in metres.
See tools/blender_kit.py for the colour rules (material name = colour; 'G#..' glows; 'IMG' = picture quad)."""
import sys, os, math
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from blender_kit import *   # noqa

PI = math.pi
WOOD, WOOD2, BARK = '#a8733f', '#8a5a2c', '#7a5230'
LEAF, LEAF2, LEAF3 = '#3f9a3a', '#56b548', '#2f7d3a'
RED, BLUE, YEL, WHITE, DARK, GREY, STEEL = '#d11f3a', '#1f6fe0', '#f2c400', '#f4f4f4', '#2a2c30', '#8d96a4', '#b9bec6'
SKIN = ['#f4c9a4', '#c98a5a', '#8a5a3a', '#f0be98']
SHIRT = ['#d11f3a', '#1f6fe0', '#f2c400', '#3fae3a', '#ff7a1a', '#8e5bd6', '#ff4f9a', '#22b8e8', '#f4f4f4']


def blob(r, seed=0, sub=2, amp=0.16, freq=None):
    return ico(r, sub).rough(r*amp, (freq or 1.4)/r, seed)


def legs(p, pts, r, h, col, n=6):
    for (x, z) in pts:
        p.add(cyl(r, h, n).at(x, 0, z), col, 50)


# ------------------------------------------------------------------ shared by every track
def shared():
    p = Prop('arch_post')   # the start/finish arch is two posts and a beam the game stretches across the road
    p.add(cyl(0.62, 0.5, 10, 0.5).at(0, 0, 0), '#3a3f48', 40)
    p.add(cyl(0.36, 6.7, 10, 0.3).at(0, 0.5, 0), '#6a2fc0', 40)
    for y in (1.7, 3.3, 4.9):
        p.add(cyl(0.41, 0.24, 10).at(0, y, 0), '#ffd23a', 40)
    p.add(box(0.95, 0.95, 0.95, 0.14).at(0, 7.45, 0), '#20232a')
    p.add(sph(0.44, 10, 6).at(0, 8.25, 0), 'G#9dff3b', 60)

    p = Prop('arch_beam')   # 1 m wide: x from -0.5 to 0.5
    p.add(box(1, 1.5, 0.5).at(0, 7.0, 0), '#20232a')
    for i in range(12):
        p.add(box(1/12, 0.66, 0.6).at(-0.5 + (i + 0.5)/12, 7.0 + (0.33 if i % 2 else -0.33), 0), WHITE)
    p.add(box(1, 0.2, 0.74).at(0, 7.86, 0), '#6a2fc0')
    p.add(box(1, 0.2, 0.74).at(0, 6.14, 0), '#6a2fc0')
    for i in range(5):
        p.add(box(0.035, 0.16, 0.3).at(-0.4 + i*0.2, 5.98, 0), 'G#fff6c8')

    p = Prop('grandstand')   # 16 wide, 4 rows of fans, a roof; faces +z
    for i in range(4):
        p.add(box(16, 1.0*(i + 1), 1.6).at(0, 0.5*(i + 1), 2.4 - i*1.6), '#c9ccd2' if i % 2 else '#aeb4bd')
        p.add(box(16, 0.18, 0.5).at(0, 1.0*(i + 1) + 0.09, 2.0 - i*1.6), '#1f6fe0')
    p.add(box(16.4, 7.6, 0.4).at(0, 3.8, -3.4), '#1f6fe0')
    for sx in (-1, 1):
        p.add(prism([(-3.4, 0), (3.2, 0), (3.2, 1.0), (-3.4, 5.2)], 0.4).rot(0, -90, 0).at(sx*8.2, 0, 0), '#2a55c8')
        p.add(cyl(0.16, 8.4, 6).at(sx*8.0, 0, 3.0), WHITE, 50)
    p.add(box(17.4, 0.3, 7.6, 0.08).rot(-8, 0, 0).at(0, 8.5, -0.2), RED)
    p.add(box(17.4, 0.9, 0.2).at(0, 8.5, 3.6), WHITE)
    k = 0
    for i in range(4):
        for j in range(11):
            x = -7.0 + j*1.4 + (0.3 if i % 2 else -0.3)
            y = 1.0*(i + 1) + 0.18
            z = 2.0 - i*1.6
            k += 1
            sc = 0.86 + ((k*37) % 10)/40.0
            p.add(cyl(0.36, 0.9*sc, 6, 0.27).at(x, y, z), SHIRT[(k*7 + i) % len(SHIRT)], 50)
            p.add(ico(0.29, 1).at(x, y + 0.9*sc + 0.24, z), SKIN[(k*5) % 4], 60)
            if k % 4 == 0:   # some wave a little flag
                p.add(box(0.06, 0.8, 0.06).at(x + 0.42, y + 1.2, z), WHITE)
                p.add(box(0.5, 0.34, 0.04).at(x + 0.68, y + 1.44, z), SHIRT[(k*3) % 8])

    p = Prop('tyres')   # a stack of three painted tyres
    for i, c in enumerate(('#26282c', RED, WHITE)):   # only the top tyre needs its top and its hole
        prof = [(0.74, 0.0), (0.86, 0.13), (0.86, 0.37), (0.74, 0.5)] + ([(0.4, 0.48), (0.4, 0.2)] if i == 2 else [])
        p.add(lathe(prof, 8).at(0, i*0.5, 0), c, 50)

    p = Prop('arrow')   # a chevron board on two posts; the chevrons point to +x
    legs(p, [(-1.3, 0), (1.3, 0)], 0.1, 2.0, STEEL)
    p.add(box(3.6, 1.5, 0.16, 0.05).at(0, 2.3, 0), '#20232a')
    p.add(box(3.76, 0.12, 0.2).at(0, 3.08, 0), YEL)
    p.add(box(3.76, 0.12, 0.2).at(0, 1.52, 0), YEL)
    for i in range(3):
        x = -1.15 + i*1.05
        p.add(prism([(x - 0.3, 1.78), (x + 0.1, 1.78), (x + 0.55, 2.3), (x + 0.1, 2.82), (x - 0.3, 2.82), (x + 0.15, 2.3)], 0.24), '#ffd23a')

    p = Prop('banner')   # a low trackside banner: the picture is 5 x 2.5 m
    legs(p, [(-2.62, 0), (2.62, 0)], 0.12, 3.3, '#6a2fc0')
    for sx in (-1, 1):
        p.add(sph(0.2, 8, 5).at(sx*2.62, 3.4, 0), 'G#ffd23a', 60)
    p.add(box(5.12, 2.62, 0.1).at(0, 1.9, -0.06), '#3a3f48')
    q = Prop('banner__img', uv=True)
    q.add(quad(5, 2.5).at(0, 1.9, 0.0), 'IMG')
    q.add(quad(5, 2.5).rot(0, 180, 0).at(0, 1.9, -0.115), 'IMG')   # and the same picture on the back

    p = Prop('billboard')   # a tall billboard: the picture is 6.4 x 6.4 m
    for sx in (-1, 1):
        p.add(box(0.36, 4.2, 0.36).at(sx*2.2, 2.1, -0.3), '#5a626c')
        p.add(box(0.2, 3.6, 0.2).rot(0, 0, sx*38).at(sx*1.1, 2.0, -0.3), '#7a828e')
    p.add(box(6.8, 0.3, 1.0).at(0, 4.2, -0.1), '#3a3f48')
    p.add(box(6.72, 6.72, 0.24).at(0, 7.7, -0.14), '#2a2c30')
    for i in range(3):
        p.add(box(0.1, 0.1, 0.9).rot(-30, 0, 0).at(-2.2 + i*2.2, 11.2, 0.3), '#5a626c')
        p.add(box(0.5, 0.2, 0.3).at(-2.2 + i*2.2, 11.42, 0.72), 'G#fff6c8')
    q = Prop('billboard__img', uv=True)
    q.add(quad(6.4, 6.4).at(0, 7.7, 0.0), 'IMG')
    q.add(quad(6.4, 6.4).rot(0, 180, 0).at(0, 7.7, -0.265), 'IMG')


# ------------------------------------------------------------------ backyard
def tree_prop(name, trunk=BARK, cols=(LEAF, LEAF2, '#4aa83e')):
    p = Prop(name)
    p.add(tube([(0, 0, 0), (0.1, 1.3, 0), (-0.06, 2.5, 0.1), (0, 3.5, 0)], [0.46, 0.36, 0.3, 0.22], 6), trunk, 60)
    p.add(tube([(0, 1.9, 0), (0.7, 2.7, 0.2), (1.1, 3.4, 0.3)], [0.2, 0.15, 0.1], 5), trunk, 60)
    p.add(blob(1.95, 1).sc(1, 0.9, 1).at(0, 4.4, 0), cols[0], 60)
    p.add(blob(1.35, 2).at(1.15, 5.3, 0.3), cols[1], 60)
    p.add(blob(1.25, 3).at(-1.05, 5.0, -0.5), cols[2], 60)
    return p


def backyard():
    p = Prop('house')   # the house with its garage: main part x -5..13, garage x -13..-5
    W = '#f2e2a8'
    p.add(box(18, 7, 12).at(4, 3.5, 0), W)
    p.add(box(18.3, 0.7, 12.3).at(4, 0.35, 0), '#b8a888')
    p.add(prism([(-6, 0), (6, 0), (0, 5)], 18).rot(0, 90, 0).at(4, 7, 0), W)
    sl = math.hypot(6, 5) + 1.2
    an = math.degrees(math.atan2(5, 6))
    for sz in (-1, 1):
        p.add(box(19.6, 0.45, sl, 0.1).rot(sz*an, 0, 0).at(4, 9.5 + 0.28 - 0.38, sz*(3.0 + 0.46)), '#4a5a8a')
    p.add(box(19.7, 0.5, 0.7).at(4, 12.2, 0), '#3a4870')
    p.add(box(1.5, 3.2, 1.5).at(9.5, 10.6, -2.2), '#b8603a')
    p.add(box(1.8, 0.4, 1.8).at(9.5, 12.3, -2.2), '#8a4a2a')
    # front door, step and porch light
    p.add(box(2.4, 3.6, 0.3).at(4, 2.3, 6.05), WHITE)
    p.add(box(1.8, 3.2, 0.36).at(4, 2.2, 6.08), '#c8502e')
    p.add(sph(0.14, 6, 4).at(4.6, 2.2, 6.3), '#ffd23a', 60)
    p.add(box(3.4, 0.5, 1.6, 0.1).at(4, 0.25, 6.8), '#c9ccd2')
    p.add(sph(0.22, 6, 4).at(5.6, 4.4, 6.2), 'G#ffe08a', 60)

    def window(x, y, z, ry, w=2.6, h=2.2):
        for part, c in ((box(w, h, 0.26), WHITE), (box(w - 0.4, h - 0.4, 0.3), '#bfe6ff'), (box(0.12, h - 0.4, 0.34), WHITE), (box(w - 0.4, 0.12, 0.34), WHITE), (box(w + 0.3, 0.16, 0.5).at(0, -h/2, 0.06), WHITE)):
            p.add(part.rot(0, ry, 0).at(x, y, z), c)
    for x in (-1.5, 9.5):
        window(x, 4.0, 6.0, 0)
    for x in (-1.5, 4, 9.5):
        window(x, 4.0, -6.0, 180)
    window(13.0, 4.0, 0, 90)
    window(13.0, 9.0, 0, 90, 1.6, 1.6)
    # the garage
    p.add(box(8, 4.8, 9).at(-9, 2.4, 1.5), '#e8dcc0')
    p.add(box(8.6, 0.5, 9.6, 0.1).rot(0, 0, 4).at(-9, 5.05, 1.5), '#4a5a8a')
    p.add(box(5.6, 3.4, 0.24).at(-9, 1.7, 6.02), WHITE)
    for i in range(4):
        p.add(box(5.4, 0.08, 0.3).at(-9, 0.7 + i*0.75, 6.02), '#c9ccd2')
    for x in (-10.6, -9, -7.4):
        p.add(box(0.9, 0.5, 0.3).at(x, 2.95, 6.03), '#bfe6ff')
    # bushes under the windows and the hose reel
    for i, x in enumerate((-1.5, 9.5, 11.6)):
        p.add(blob(1.0, 4 + i).sc(1.2, 0.8, 0.9).at(x, 0.7, 6.9), LEAF3 if i % 2 else LEAF, 60)

    tree_prop('tree')

    p = Prop('bush')
    p.add(blob(1.1, 5).sc(1, 0.8, 1).at(0, 0.7, 0), LEAF, 60)
    p.add(ico(0.62, 1).rough(0.1, 2, 2).at(0.8, 0.55, 0.5), LEAF2, 60)
    for i, (x, y, z) in enumerate(((0.2, 1.5, 0.5), (-0.7, 1.2, 0.5), (0.5, 1.25, -0.6), (-0.3, 1.45, -0.4), (1.0, 0.95, 0.8))):
        p.add(box(0.26, 0.26, 0.26).rot(35, 45, 0).at(x, y, z), '#ff7ab8')

    p = Prop('fence')   # one 6 m piece of picket fence along x
    for x in (-3, 3):
        p.add(box(0.36, 2.0, 0.36).at(x, 1.0, 0), WOOD)
        p.add(box(0.46, 0.14, 0.46).at(x, 2.05, 0), WOOD)
    for y in (0.6, 1.35):
        p.add(box(6, 0.22, 0.14).at(0, y, 0), WOOD)
    for i in range(7):
        x = -2.25 + i*0.75
        p.add(prism([(x - 0.22, 0.12), (x + 0.22, 0.12), (x + 0.22, 1.55), (x, 1.85), (x - 0.22, 1.55)], 0.09).at(0, 0, 0.1), WOOD)

    p = Prop('sprinkler')
    p.add(cyl(0.5, 0.14, 8).at(0, 0, 0), '#3a3f4a', 50)
    p.add(cyl(0.12, 0.7, 6).at(0, 0.1, 0), '#5a626c', 50)
    p.add(box(1.5, 0.12, 0.12).rot(0, 30, 0).at(0, 0.86, 0), YEL)
    p.add(sph(0.2, 6, 4).at(0, 0.86, 0), RED, 60)
    p.add(tube([(0.5, 0, 0), (1.6, 0.06, 0.5), (2.6, 0.05, 0.2), (3.8, 0.06, 0.8)], 0.09, 5), '#3fae3a', 60)

    p = Prop('grill')   # a kettle barbecue
    p.add(lathe([(0, 1.1), (0.55, 1.2), (0.9, 1.55), (0.96, 1.9), (0.9, 1.9), (0, 1.5)], 10), DARK, 60)
    p.add(lathe([(0.98, 1.92), (0.9, 2.3), (0.55, 2.6), (0, 2.7)], 10), RED, 60)
    p.add(tube(arc_pts(0, 2.68, 0, 0.22, 0, 180, 4), 0.05, 4), '#e9edf2', 60)
    for i in range(3):
        a = i*2*PI/3 + 0.5
        p.add(tube([(math.sin(a)*0.5, 1.3, math.cos(a)*0.5), (math.sin(a)*0.95, 0.12, math.cos(a)*0.95)], 0.06, 5), STEEL, 60)
    p.add(cyl(0.22, 0.12, 8).rot(0, 0, 90).at(math.sin(0.5)*0.95 + 0.06, 0.22, math.cos(0.5)*0.95), DARK, 50)
    p.add(box(1.0, 0.1, 0.7, 0.03).at(1.4, 1.7, 0), WOOD)
    p.add(box(0.5, 0.18, 0.22, 0.05).at(1.3, 1.84, 0), '#c8502e')

    p = Prop('swing')   # a swing set with two seats
    p.add(tube([(-4.3, 5.0, 0), (4.3, 5.0, 0)], 0.18, 6), YEL, 60)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(tube([(sx*4.1, 5.0, 0), (sx*4.4, 0, sz*1.8)], 0.16, 6), RED, 60)
        p.add(tube([(sx*4.28, 2.0, -0.72*1.0), (sx*4.28, 2.0, 0.72)], 0.1, 5), RED, 60)
    for i, x in enumerate((-1.7, 1.7)):
        dz = 0.5 if i else -0.4
        for dx in (-0.55, 0.55):
            p.add(tube([(x + dx, 5.0, 0), (x + dx, 1.3, dz)], 0.035, 4), STEEL)
        p.add(box(1.4, 0.16, 0.6, 0.05).at(x, 1.25, dz), BLUE)

    p = Prop('picnic')   # a picnic table under a sun umbrella
    p.add(box(3.4, 0.16, 1.7, 0.04).at(0, 1.5, 0), WOOD)
    for sz in (-1, 1):
        p.add(box(3.4, 0.14, 0.6, 0.04).at(0, 0.85, sz*1.5), WOOD)
    for sx in (-1, 1):
        p.add(box(0.16, 1.7, 0.16).rot(28, 0, 0).at(sx*1.3, 0.75, 0.6), WOOD2)
        p.add(box(0.16, 1.7, 0.16).rot(-28, 0, 0).at(sx*1.3, 0.75, -0.6), WOOD2)
        p.add(box(0.14, 0.14, 3.4).at(sx*1.3, 0.78, 0), WOOD2)
    p.add(cyl(0.07, 4.6, 6).at(0, 0, 0), STEEL, 50)
    for i in range(8):   # umbrella wedges, red and white
        a0, a1 = i*PI/4, (i + 1)*PI/4
        pr = lathe([(0, 4.9), (2.9, 3.9)], 8)
        bm = pr.bm
        keep = i
        bm.faces.ensure_lookup_table()
        for j, f in enumerate(list(bm.faces)):
            if j != keep:
                bm.faces.remove(f)
        p.add(pr, RED if i % 2 else WHITE)
    p.add(lathe([(0, 4.86), (2.9, 3.86)], 8).flip(), '#b8a888')
    p.add(sph(0.16, 6, 4).at(0, 4.95, 0), YEL, 60)

    p = Prop('doghouse')
    p.add(box(2.2, 1.6, 2.6).at(0, 0.8, 0), '#c8502e')
    p.add(prism([(-1.1, 0), (1.1, 0), (0, 1.0)], 2.6).at(0, 1.6, 0), '#c8502e')
    for sx in (-1, 1):
        p.add(box(1.75, 0.16, 3.0, 0.04).rot(0, 0, sx*-42.3).at(sx*0.62, 2.2, 0), '#4a5a8a')
    p.add(prism([(-0.5, 0.02), (0.5, 0.02), (0.5, 0.8), (0.3, 1.15), (-0.3, 1.15), (-0.5, 0.8)], 0.1).at(0, 0, 1.3), '#2a1a12')
    p.add(lathe([(0, 0.02), (0.36, 0.02), (0.44, 0.26), (0.36, 0.26), (0.3, 0.1), (0, 0.1)], 8).at(1.9, 0, 1.2), BLUE, 60)
    p.add(tube([(-1.6, 0.14, 1.5), (-2.3, 0.14, 1.7)], 0.1, 5), '#f0e8d0', 60)
    for sx in (-1, 1):
        p.add(sph(0.16, 5, 4).at(-1.95 + sx*0.42, 0.16, 1.6 + sx*0.12), '#f0e8d0', 60)

    p = Prop('trampoline')
    p.add(torus(2.3, 0.22, 14, 5).at(0, 1.3, 0), BLUE, 60)
    p.add(cyl(2.2, 0.06, 14).at(0, 1.27, 0), DARK, 50)
    for i in range(6):
        a = i*PI/3
        p.add(tube([(math.sin(a)*2.3, 1.3, math.cos(a)*2.3), (math.sin(a)*2.5, 0, math.cos(a)*2.5)], 0.08, 4), STEEL)


# ------------------------------------------------------------------ playground
def playground():
    p = Prop('playtower')   # a climbing tower with a roof and a tube slide; 12 m to the platform roof
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.add(cyl(0.3, 11.2, 6).at(sx*2.7, 0, sz*2.7), RED, 50)
    p.add(box(6.2, 0.4, 6.2, 0.08).at(0, 7.0, 0), BLUE)
    p.add(box(6.2, 0.4, 6.2, 0.08).at(0, 3.6, 0), '#3fae3a')
    for ry in (0, 90, 180, 270):
        if ry != 0:
            p.add(box(5.2, 0.2, 0.2).rot(0, ry, 0).at(math.sin(R(ry))*2.7, 8.5, math.cos(R(ry))*2.7), YEL)
            for k in (-1.3, 0, 1.3):
                q = box(0.16, 1.4, 0.16).at(k, 7.8, 2.7).rot(0, ry, 0)
                p.add(q, YEL)
    p.add(cyl(4.6, 3.6, 4, 0.0).rot(0, 45, 0).at(0, 11.0, 0), YEL)
    p.add(sph(0.3, 6, 4).at(0, 14.7, 0), RED, 60)
    for i in range(9):   # ladder up the back
        p.add(box(1.6, 0.14, 0.14).at(0, 0.6 + i*0.75, -2.8), STEEL)
    path = [(0, 7.9, 3.0), (0, 7.4, 4.6), (0.6, 5.8, 6.4), (2.4, 4.0, 7.4), (4.6, 2.4, 6.8), (5.8, 1.2, 4.8), (6.0, 0.8, 2.6)]
    p.add(tube(path, 0.95, 8), '#ff7a1a', 60)
    p.add(torus(0.98, 0.14, 8, 4).rot(90, 0, 0).at(6.0, 0.8, 2.5), YEL, 60)

    p = Prop('merrygo')
    p.add(cyl(3.2, 0.3, 14).at(0, 0.5, 0), RED, 50)
    p.add(cyl(3.3, 0.14, 14).at(0, 0.44, 0), YEL, 50)
    p.add(cyl(0.9, 0.5, 8).at(0, 0, 0), '#5a626c', 50)
    p.add(cyl(0.2, 2.0, 6).at(0, 0.8, 0), STEEL, 50)
    p.add(sph(0.34, 8, 5).at(0, 2.9, 0), BLUE, 60)
    for i in range(6):
        a = i*60
        q = tube([(0, 2.6, 0), (1.4, 2.5, 0), (2.7, 1.9, 0), (2.8, 0.8, 0)], 0.09, 5).rot(0, a, 0)
        p.add(q, [BLUE, YEL, '#3fae3a'][i % 3], 60)

    p = Prop('seesaw')
    p.add(prism([(-0.7, 0), (0.7, 0), (0.2, 1.4), (-0.2, 1.4)], 0.8, 0.05), YEL)
    for part, c in ((box(9, 0.26, 0.9, 0.06), '#3fae3a'), (box(1.1, 0.2, 1.0, 0.05).at(-3.9, 0.2, 0), RED), (box(1.1, 0.2, 1.0, 0.05).at(3.9, 0.2, 0), BLUE)):
        p.add(part.rot(0, 0, 11).at(0, 1.55, 0), c)
    for sx in (-1, 1):
        p.add(tube([(sx*3.0, 0, -0.3), (sx*3.0, 0.9, -0.3), (sx*3.0, 0.9, 0.3), (sx*3.0, 0, 0.3)], 0.07, 4).rot(0, 0, 11).at(0, 1.65, 0), STEEL)

    p = Prop('climber')   # a climbing dome of hoops
    for i in range(4):
        p.add(tube(arc_pts(0, 0, 0, 4.2, 0, 180, 12), 0.15, 4).rot(0, i*45, 0), [RED, BLUE, YEL, '#3fae3a'][i], 60)
    p.add(torus(3.64, 0.13, 14, 4).at(0, 2.1, 0), '#ff7a1a', 60)
    p.add(torus(2.1, 0.13, 12, 4).at(0, 3.64, 0), '#ff7a1a', 60)

    p = Prop('sandcastle')
    S1, S2 = '#e6c98a', '#d9b872'
    p.add(lathe([(0, 0), (2.4, 0), (2.0, 0.5), (0, 0.6)], 10).rough(0.08, 1.2), S2, 60)
    p.add(cyl(1.0, 1.9, 10, 0.9).at(0, 0.4, 0), S1, 50)
    for i in range(6):
        a = i*PI/3
        p.add(box(0.36, 0.36, 0.3).rot(0, math.degrees(a), 0).at(math.sin(a)*0.78, 2.46, math.cos(a)*0.78), S1)
    p.add(cone(0.62, 1.1, 8).at(0, 2.3, 0), S2, 50)
    for i, (x, z) in enumerate(((1.5, 0.6), (-1.4, 0.8), (0.2, -1.6))):
        p.add(cyl(0.5, 1.2, 8, 0.44).at(x, 0.3, z), S1, 50)
        p.add(cone(0.56, 0.7, 8).at(x, 1.5, z), S2, 50)
    p.add(cyl(0.03, 0.9, 4).at(0, 3.3, 0), WOOD2)
    p.add(prism([(0, 3.8), (0.6, 4.0), (0, 4.2)], 0.04), RED)

    p = Prop('bucket')   # a bucket and spade
    p.add(lathe([(0, 0.02), (0.55, 0.02), (0.75, 1.1), (0.66, 1.1), (0.5, 0.14), (0, 0.14)], 10), BLUE, 60)
    p.add(torus(0.76, 0.06, 10, 4).at(0, 1.1, 0), YEL, 60)
    p.add(tube(arc_pts(0, 1.05, 0, 0.74, 0, 180, 6), 0.045, 4), WHITE, 60)
    p.add(tube([(1.3, 0.0, 0.2), (1.7, 1.2, 0.0)], 0.07, 5), RED, 60)
    p.add(box(0.5, 0.6, 0.08, 0.03).rot(0, 0, -18).at(1.22, 0.02, 0.2), RED)
    p.add(box(0.5, 0.14, 0.14).rot(0, 0, -18).at(1.72, 1.24, 0.0), RED)

    p = Prop('springer')   # a wobbly spring rider
    hel = [(math.cos(t*0.9)*0.32, 0.1 + t*0.065, math.sin(t*0.9)*0.32) for t in range(22)]
    p.add(tube(hel, 0.07, 4), STEEL, 60)
    p.add(cyl(0.5, 0.12, 8).at(0, 0, 0), '#5a626c', 50)
    p.add(sph(0.7, 10, 6).sc(0.75, 0.8, 1.5).at(0, 1.9, 0), '#8e5bd6', 60)
    p.add(sph(0.5, 8, 6).sc(0.8, 1, 1.1).at(0, 2.6, 1.0), '#8e5bd6', 60)
    p.add(cone(0.14, 0.4, 5).at(-0.2, 2.95, 0.9), WHITE, 50)
    p.add(cone(0.14, 0.4, 5).at(0.2, 2.95, 0.9), WHITE, 50)
    for sx in (-1, 1):
        p.add(sph(0.1, 5, 4).at(sx*0.3, 2.72, 1.42), DARK, 60)
    p.add(tube([(-0.6, 2.55, 0.6), (0.6, 2.55, 0.6)], 0.06, 4), YEL)
    p.add(box(0.8, 0.14, 0.9, 0.05).at(0, 2.46, -0.1), YEL)

    p = Prop('bench')
    for i in range(3):
        p.add(box(4, 0.12, 0.34, 0.03).at(0, 1.0, -0.4 + i*0.4), WOOD)
    for i in range(2):
        p.add(box(4, 0.34, 0.12, 0.03).rot(-12, 0, 0).at(0, 1.5 + i*0.46, -0.72 - i*0.1), WOOD)
    for sx in (-1, 1):
        p.add(tube([(sx*1.6, 0, 0.45), (sx*1.6, 1.0, 0.4), (sx*1.6, 0.95, -0.6), (sx*1.6, 2.3, -0.9)], 0.07, 4), DARK)
        p.add(tube([(sx*1.6, 0, -0.75), (sx*1.6, 0.95, -0.6)], 0.07, 4), DARK)


# ------------------------------------------------------------------ pizza parlor (the karts are tiny here)
def pizza_disc(p, r, y, seed=0, cut=False):
    p.add(lathe([(0, y), (r, y), (r*1.02, y + 0.45), (r*0.9, y + 0.6), (r*0.86, y + 0.36), (0, y + 0.36)], 16), '#d9a45a', 60)
    p.add(cyl(r*0.87, 0.1, 16).at(0, y + 0.34, 0), '#f2c84a', 50)
    p.add(cyl(r*0.6, 0.05, 12).at(r*0.1, y + 0.42, r*0.06).rough(0.02, 0.5, seed), '#d6452e')
    for i in range(9):
        a = i*2.4 + seed
        rr = r*(0.2 + 0.52*((i*37) % 10)/10.0)
        x, z = math.cos(a)*rr, math.sin(a)*rr
        if i % 3 == 0:
            p.add(torus(r*0.07, r*0.03, 6, 3).at(x, y + 0.5, z), '#3a2a22')
        elif i % 3 == 1:
            p.add(cyl(r*0.12, 0.14, 8).at(x, y + 0.44, z), '#c8281e', 50)
        else:
            p.add(box(r*0.16, 0.1, r*0.07, 0.02).rot(0, i*40, 0).at(x, y + 0.5, z), '#3f9a3a')


def pizza():
    p = Prop('pizzabox')   # an open pizza box with the pizza in it: 20 m across
    C1, C2 = '#e8dcc0', '#c9b890'
    p.add(box(21, 0.5, 21).at(0, 0.25, 0), C1)
    for ry in (0, 90, 180, 270):
        if ry != 180:
            p.add(box(21, 2.2, 0.4).at(0, 1.1, 10.3).rot(0, ry, 0), C1)
    p.add(box(21, 0.4, 21).rot(-72, 0, 0).at(0, 10.2, -13.6), C1)
    p.add(box(12, 0.1, 5).rot(-72, 0, 0).at(0, 10.6, -13.3), RED)
    p.add(box(8, 0.1, 1.2).rot(-72, 0, 0).at(0, 13.4, -12.35), WHITE)
    pizza_disc(p, 9.4, 0.5, 1)

    p = Prop('pizza')   # a whole pizza on a wooden board, 10 m across
    p.add(cyl(11.6, 0.5, 18).at(0, 0, 0), WOOD, 50)
    p.add(box(4, 0.5, 6, 0.1).at(0, 0.25, 13.6), WOOD)
    pizza_disc(p, 10, 0.5, 3)

    p = Prop('soda')   # a paper cup with a lid and a bendy straw, 10 m tall
    p.add(lathe([(0, 0), (2.5, 0), (2.62, 0.3), (3.3, 9.0), (3.1, 9.0), (0, 9.0)], 14), WHITE, 60)
    for y0, y1 in ((1.6, 3.0), (4.2, 5.6), (6.8, 8.0)):
        r0, r1 = 2.62 + (y0 - 0.3)*0.0782 + 0.04, 2.62 + (y1 - 0.3)*0.0782 + 0.04
        p.add(lathe([(r0, y0), (r1, y1)], 14), RED, 60)
    p.add(lathe([(3.45, 8.9), (3.5, 9.4), (3.0, 9.7), (0, 9.8)], 14), '#e9edf2', 60)
    p.add(tube([(1.0, 9.6, 0), (1.0, 12.2, 0), (1.5, 13.0, 0), (2.6, 13.4, 0)], 0.34, 6), '#ff4f9a', 60)

    p = Prop('shaker')   # a cheese shaker
    p.add(lathe([(0, 0), (1.7, 0), (1.9, 0.4), (1.9, 4.4), (1.7, 4.9)], 10), '#f2e6b8', 60)
    p.add(lathe([(1.95, 0.0), (1.98, 0.5)], 10), '#c9ccd2', 60)
    p.add(lathe([(1.96, 4.7), (1.96, 5.3), (1.5, 6.2), (0, 6.6)], 10), STEEL, 60)
    for i in range(7):
        a = i*0.9
        rr = 0 if i == 0 else 0.9
        p.add(cyl(0.16, 0.1, 5).at(math.cos(a)*rr, 6.34 if rr else 6.56, math.sin(a)*rr), DARK)

    p = Prop('napkins')   # a napkin holder
    p.add(box(6, 0.5, 2.6, 0.1).at(0, 0.25, 0), STEEL)
    for sz in (-1, 1):
        p.add(box(6, 4.2, 0.24, 0.06).at(0, 2.5, sz*1.1), STEEL)
        p.add(box(3.2, 1.6, 0.1).at(0, 2.6, sz*1.24), RED)
    for i in range(5):
        p.add(box(5.4 - (i % 2)*0.3, 4.6 + (i % 3)*0.3, 0.3).rot(0, 0, (i - 2)*1.5).at(0, 2.9, -0.7 + i*0.35), WHITE)

    p = Prop('tomato')
    p.add(sph(1.5, 10, 7).sc(1, 0.85, 1).at(0, 1.25, 0), '#d8402e', 60)
    for i in range(5):
        a = i*72
        p.add(prism([(0, 0), (0.9, 0.18), (0, 0.36)], 0.08).rot(90, 0, 0).rot(0, a, 0).at(0, 2.52, 0), '#3f9a3a')
    p.add(cyl(0.12, 0.5, 5).at(0, 2.4, 0), '#3f9a3a')

    p = Prop('olive')
    p.add(sph(1.0, 9, 6).sc(1, 0.8, 1.25).at(0, 0.8, 0), '#3a2a22', 60)
    p.add(cyl(0.34, 0.1, 6).rot(90, 0, 0).at(0, 0.8, 1.2), '#c8281e')
    p.add(sph(0.8, 8, 5).sc(1, 0.8, 1.2).at(1.7, 0.62, -0.6), '#5a7a2a', 60)

    p = Prop('mushroomslice')
    p.add(lathe([(0, 0.02), (0.3, 0.02), (0.36, 0.8), (1.3, 0.9), (1.1, 1.5), (0, 1.8)], 9), '#d8c8a8', 60)

    p = Prop('pepper')   # a green pepper
    for i in range(4):
        a = i*90 + 20
        p.add(sph(0.9, 7, 6).sc(1, 1.5, 1).at(math.sin(R(a))*0.5, 1.3, math.cos(R(a))*0.5), '#3f9a3a', 60)
    p.add(tube([(0, 2.4, 0), (0.1, 3.0, 0.1), (0.4, 3.3, 0.1)], 0.16, 5), '#2f7d3a', 60)

    p = Prop('oven')   # the brick pizza oven at the back of the room
    p.add(sph(46, 16, 10).sc(1, 0.87, 1).at(0, 0, 0), '#b8603a', 60)
    p.add(box(64, 7, 12).at(0, 3.5, 44), '#8a4a2a')
    p.add(prism([(-22, 0)] + [(math.cos(R(a))*22, math.sin(R(a))*18) for a in range(0, 181, 20)], 6).at(0, 7, 43), '#6a3a22')
    p.add(prism([(-17, 0)] + [(math.cos(R(a))*17, math.sin(R(a))*14) for a in range(0, 181, 20)], 6.4).at(0, 7, 43.2), 'G#ff9a2e')
    p.add(prism([(-10, 0)] + [(math.cos(R(a))*10, math.sin(R(a))*7) for a in range(0, 181, 30)], 6.6).at(0, 7, 43.4), 'G#ffd23a')
    for i in range(9):   # arch stones
        a = R(10 + i*20)
        p.add(box(5.4, 3.4, 7.4, 0.5).rot(0, 0, math.degrees(a) - 90).at(math.cos(a)*23, 7 + math.sin(a)*19, 43), '#d8a070' if i % 2 else '#c98a5a')
    p.add(cyl(7, 30, 10, 6).at(0, 34, -10), '#8a4a2a', 50)
    p.add(cyl(8, 3, 10).at(0, 62, -10), '#6a3a22', 50)

    p = Prop('rollingpin')
    p.add(cyl(1.5, 12, 10).rot(0, 0, 90).at(6, 1.5, 0), '#d9a868', 50)
    p.add(cyl(0.5, 3.4, 8, 0.6).rot(0, 0, 90).at(-6, 1.5, 0), '#a8733f', 50)
    p.add(cyl(0.5, 3.4, 8, 0.6).rot(0, 0, -90).at(6, 1.5, 0), '#a8733f', 50)


if __name__ == '__main__' or True:
    reset()
    shared(); backyard(); playground(); pizza()
    from props_more import more
    more()
    out = os.path.join(HERE, '..', 'models')
    os.makedirs(out, exist_ok=True)
    total = 0
    for pr in Prop.all:
        t = pr.tris(); total += t
        print('PROP %-16s %5d tris' % (pr.name, t))
    print('PROPS %d, %d tris' % (len(Prop.all), total))
    export(os.path.join(out, 'props.glb'))
