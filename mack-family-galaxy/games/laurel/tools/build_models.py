"""Builds every 3D object of Laurel's Mack Attack Taxi (the van and its add-ons, other vehicles, traffic, buildings,
props, townspeople) in Blender and writes models/kit.glb, models/kit-info.js and models/pack.js.
Run from the game folder:   blender -b --python tools/build_models.py            (add  -- preview <folder>  for pictures)
People of the family are NOT made here: they are the shared models in mack-family-galaxy/models/."""
import bpy, sys, os, math, json, base64
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
bpy.ops.wm.read_factory_settings(use_empty=True)
import importlib, kit_lib
importlib.reload(kit_lib)
from kit_lib import Model

Y, K, W, GY, DG, RED, GLASS = '#ffc61a', '#1d1d24', '#f4f4f0', '#9aa0aa', '#4a4f5a', '#d8402e', '#2b3a55'
WOOD, HAY, GREEN, DKGREEN, SKIN = '#8a5a34', '#e2b84a', '#4caf3a', '#2f7d32', '#f0c39a'

# ------------------------------------------------------------------ vehicles
def car(name, L, Wd, h1, c0, c1, h2, paint='paint', pc='#ffffff', z0=0.32, wheels=None, wr=0.38, taper=(0.9, 0.86), lights=True):
    """A chunky car: a lower body L long, a cabin from y=c0 to y=c1 that is h2 tall. Front is -Y."""
    m = Model(name)
    m.box(0, 0, z0, Wd, L, h1, pc, paint)
    cl = c1 - c0; cy = (c0 + c1)/2
    m.box(0, cy, z0 + h1, Wd*0.96, cl, h2, pc, paint, taper=taper)
    gz = z0 + h1 + h2*0.12; gh = h2*0.62
    m.box(0, cy, gz, Wd*0.98, cl*0.8, gh, GLASS, taper=(0.93, 0.9))      # side glass band
    m.box(0, cy, gz, Wd*0.8, cl*1.0, gh, GLASS, taper=(0.9, 0.9))        # front and back glass
    m.box(0, -L/2, z0 - 0.04, Wd*1.02, 0.22, 0.26, GY); m.box(0, L/2, z0 - 0.04, Wd*1.02, 0.22, 0.26, GY)
    if lights:
        for sx in (-1, 1):
            m.box(sx*Wd*0.34, -L/2 - 0.02, z0 + h1*0.45, Wd*0.2, 0.08, 0.2, '#fff6c8', 'glow')
            m.box(sx*Wd*0.36, L/2 + 0.02, z0 + h1*0.5, Wd*0.16, 0.06, 0.16, RED)
        m.box(0, -L/2 - 0.02, z0 + h1*0.3, Wd*0.4, 0.06, h1*0.4, K)
    wy = L*0.31
    for (x, y) in (wheels or [(-1, -wy), (1, -wy), (-1, wy), (1, wy)]):
        m.wheel(x*(Wd/2 - 0.06) if abs(x) == 1 else x, y, wr)
    return m

def van():
    m = Model('van')
    m.box(0, 0, 0.34, 2.0, 4.7, 0.78, W, 'paint')                         # lower body
    m.box(0, -1.85, 1.12, 1.9, 1.0, 0.12, W, 'paint', taper=(0.96, 0.8))  # hood bump
    m.box(0, 0.55, 1.86, 1.84, 3.3, 0.12, W, 'paint')                     # roof
    for sx in (-1, 1):
        for y in (-1.05, 0.05, 1.1, 2.15):
            m.box(sx*0.87, y, 1.12, 0.1, 0.12, 0.76, W, 'paint')
        m.box(sx*0.9, 0.55, 1.14, 0.03, 3.2, 0.72, '#9fd0ff', 'glass')
        m.box(sx*1.08, -1.2, 1.15, 0.2, 0.1, 0.16, W, 'paint')            # mirrors
        # checkered stripe
        for i in range(11):
            for r in range(2):
                if (i + r) % 2 == 0:
                    m.box(sx*1.005, -2.0 + i*0.4 + 0.2, 0.68 + r*0.14, 0.02, 0.4, 0.14, K)
        m.box(sx*0.62, -2.37, 0.72, 0.42, 0.08, 0.24, '#fff6c8', 'glow')
        m.box(sx*0.72, 2.37, 0.8, 0.3, 0.06, 0.26, RED)
        m.box(sx*0.7, -2.4, 0.42, 0.2, 0.06, 0.12, '#ffb020', 'glow')
    m.box(0, -1.1, 1.14, 1.66, 0.04, 0.72, '#9fd0ff', 'glass'); m.box(0, 2.2, 1.14, 1.66, 0.04, 0.72, '#9fd0ff', 'glass')
    m.box(0, -2.36, 0.5, 0.8, 0.06, 0.34, K)                              # grille
    m.box(0, -2.38, 0.28, 2.04, 0.2, 0.22, GY); m.box(0, 2.38, 0.28, 2.04, 0.2, 0.22, GY)
    m.box(0, -0.1, 1.12, 1.5, 0.5, 0.5, DG); m.box(0, 0.95, 1.12, 1.6, 0.4, 0.45, DG)   # dash and seat backs seen through the glass
    m.box(0, -0.35, 1.98, 0.56, 0.26, 0.2, '#ffe14a', 'glow')             # the taxi light
    m.box(0, -0.35, 1.96, 0.66, 0.34, 0.04, K)
    for (x, y) in [(-0.93, -1.5), (0.93, -1.5), (-0.93, 1.5), (0.93, 1.5)]: m.wheel(x, y, 0.4)
    m.info['seats'] = [[0.42, 0.72, -0.42], [-0.42, 0.72, -0.42], [0.45, 0.72, 0.62], [-0.45, 0.72, 0.62], [0, 0.72, 0.62], [0.45, 0.72, 1.6], [-0.45, 0.72, 1.6]]
    m.info['roof'] = 1.98
van()

m = Model('wheel')
m.cyl(0, 0, 0, 0.4, 0.3, K, seg=10, axis='x'); m.cyl(0, 0, 0, 0.24, 0.32, '#ffffff', 'tint', seg=8, axis='x'); m.cyl(0, 0, 0, 0.09, 0.34, DG, seg=6, axis='x')

m = Model('van-spoiler')
m.box(0, 2.3, 1.98, 1.9, 0.4, 0.06, K); m.box(-0.8, 2.3, 1.86, 0.08, 0.3, 0.14, K); m.box(0.8, 2.3, 1.86, 0.08, 0.3, 0.14, K)
m = Model('van-scoop')
m.box(0, -1.8, 1.2, 0.7, 0.8, 0.26, DG, taper=(0.9, 0.8)); m.box(0, -2.2, 1.24, 0.56, 0.06, 0.18, K)
for i in range(3): m.cyl(-0.2 + i*0.2, -1.75, 1.46, 0.07, 0.12, RED, seg=6)
m = Model('van-wings')
for sx in (-1, 1):
    m.box(sx*1.9, 0.3, 1.0, 1.8, 0.9, 0.07, W, 'paint', shift=(0, 0.35)); m.box(sx*2.75, 0.5, 1.0, 0.08, 0.6, 0.4, K)
m = Model('van-bubble')
m.sph(0, -2.55, 0.6, 0.55, '#bfe8ff', 'dome', scale=(2.0, 0.7, 0.9))
for sx in (-1, 1): m.sph(sx*0.75, -2.5, 0.75, 0.2, '#e6f7ff', 'dome')
m = Model('van-hover')
for (x, y) in [(-0.9, -1.5), (0.9, -1.5), (-0.9, 1.5), (0.9, 1.5)]:
    m.cyl(x, y, 0.16, 0.42, 0.16, DG, seg=10); m.cyl(x, y, 0.06, 0.36, 0.1, '#4fd8ff', 'glow', seg=10)
m = Model('van-rockets')
for sx in (-1, 1):
    m.cyl(sx*1.22, 1.6, 0.85, 0.3, 1.5, '#c9ccd2', seg=8, axis='y'); m.cyl(sx*1.22, 0.75, 0.85, 0.3, 0.3, RED, seg=8, axis='y', r2=0.05)
    m.cyl(sx*1.22, 2.4, 0.85, 0.24, 0.2, '#ff9a2a', 'glow', seg=8, axis='y')
    m.box(sx*1.25, 1.9, 1.1, 0.06, 0.7, 0.55, RED, shift=(0, 0.3))
m.halfdome(0, 0.5, 1.94, 0.75, '#bfe8ff', 'dome', scale=(1, 1.6, 0.6))

# other vehicles the family can unlock
m = car('pickup', 5.0, 2.05, 0.8, -1.0, 0.5, 0.78, z0=0.5, wr=0.5)
m.box(0, 1.55, 1.3, 1.9, 1.7, 0.06, DG); m.box(0, 2.42, 1.3, 2.0, 0.1, 0.3, '#ffffff', 'paint')
for sx in (-1, 1): m.box(sx*0.98, 1.55, 1.3, 0.1, 1.9, 0.3, '#ffffff', 'paint')
m = car('wagon', 4.9, 1.95, 0.72, -0.9, 2.3, 0.72, taper=(0.9, 0.92))
for sx in (-1, 1): m.box(sx*0.985, 0.2, 0.55, 0.03, 3.6, 0.36, WOOD)
m.box(0, 0.7, 1.78, 1.3, 2.2, 0.06, GY)
m = car('icecream', 5.0, 2.1, 0.7, -1.5, 2.45, 1.6, taper=(0.98, 0.97), z0=0.4, wr=0.42)
m.cyl(0, 0.6, 2.7, 0.5, 0.9, '#e2a85a', seg=8, r2=0.12)
m.sph(0, 0.6, 3.3, 0.55, '#ff8fc0'); m.sph(0, 0.6, 3.8, 0.4, '#fff3d6'); m.sph(0, 0.6, 4.15, 0.14, RED)
for sx in (-1, 1): m.box(sx*1.06, 0.7, 1.3, 0.04, 1.6, 0.7, '#fff3d6'); m.box(sx*1.2, 0.7, 2.05, 0.4, 1.8, 0.05, '#ff8fc0')
m = Model('golfcart')
m.box(0, 0, 0.3, 1.3, 2.5, 0.35, '#ffffff', 'paint'); m.box(0, -0.9, 0.65, 1.2, 0.6, 0.35, '#ffffff', 'paint', taper=(0.9, 0.7))
m.box(0, 0.25, 0.65, 1.15, 0.5, 0.2, '#efe6d0'); m.box(0, 0.55, 0.65, 1.15, 0.14, 0.6, '#efe6d0')
for sx in (-1, 1):
    for y in (-0.55, 0.9): m.box(sx*0.58, y, 0.65, 0.06, 0.06, 1.25, DG)
m.box(0, 0.15, 1.9, 1.35, 1.9, 0.08, '#efe6d0'); m.box(0, 1.1, 0.65, 1.0, 0.4, 0.5, DG)
for (x, y) in [(-0.62, -0.85), (0.62, -0.85), (-0.62, 0.85), (0.62, 0.85)]: m.wheel(x, y, 0.28, 0.2)
m.info['seats'] = [[0.3, 0.55, 0.15], [-0.3, 0.55, 0.15]]; m.info['open'] = 1
m = Model('cruiser')    # Uncle Courtnee's junkyard space cruiser: hovers, mismatched panels, brown stripe
m.sph(0, 0, 0.95, 1.0, '#9aa7b4', scale=(1.15, 2.3, 0.62)); m.halfdome(0, -0.5, 1.2, 0.8, '#bfe8ff', 'dome', scale=(1, 1.2, 0.8))
m.box(0, 0.2, 1.42, 0.5, 2.6, 0.08, '#7a4a2a'); m.box(0.6, 0.9, 1.25, 0.6, 0.7, 0.06, '#c58a3a', rz=20); m.box(-0.7, -0.2, 1.0, 0.5, 0.6, 0.3, '#5d7a8c')
for sx in (-1, 1):
    m.cyl(sx*1.25, 1.2, 0.9, 0.34, 1.6, DG, seg=8, axis='y'); m.cyl(sx*1.25, 2.05, 0.9, 0.26, 0.14, '#4fd8ff', 'glow', seg=8, axis='y')
    m.box(sx*1.15, 0.2, 0.85, 0.5, 0.5, 0.1, '#8a8f98'); m.cyl(sx*0.6, -2.2, 0.9, 0.16, 0.1, '#fff6c8', 'glow', seg=6, axis='y')
m.cyl(0, 0, 0.2, 0.9, 0.12, '#4fd8ff', 'glow', seg=10)
m.info['hover'] = 1

# traffic
car('car', 3.9, 1.8, 0.62, -0.6, 1.3, 0.62)
m = car('delvan', 5.2, 2.05, 0.8, -1.7, 2.55, 1.25, taper=(0.97, 0.97), z0=0.4, wr=0.42)
m = car('sheriff', 4.4, 1.9, 0.66, -0.5, 1.4, 0.6, paint='flat', pc='#f2f2f2')
m.box(0, 0.45, 1.64, 1.0, 0.24, 0.12, '#3a6cff', 'glow'); m.box(0.3, 0.45, 1.64, 0.4, 0.26, 0.13, RED, 'glow')
m.box(0, -1.45, 0.99, 1.92, 1.4, 0.02, K); m.box(0, 1.9, 0.99, 1.92, 0.6, 0.02, K)
m = car('bus', 8.4, 2.4, 1.0, -3.0, 4.15, 1.4, paint='flat', pc='#ffb81c', taper=(0.97, 0.99), z0=0.5, wr=0.5,
        wheels=[(-1, -2.6), (1, -2.6), (-1, 2.4), (1, 2.4)])
m.box(0, 0, 1.3, 2.44, 8.3, 0.1, K); m.box(0, -4.25, 0.9, 2.0, 0.1, 0.5, K)
m.box(1.3, -2.2, 1.8, 0.5, 0.06, 0.5, RED)
m = Model('tractor')
m.box(0, -0.6, 0.9, 1.0, 2.2, 0.8, '#2f9e3c'); m.box(0, 0.9, 0.9, 1.5, 1.4, 0.5, '#2f9e3c')
m.box(0, 0.9, 1.4, 1.4, 1.3, 1.2, GLASS, taper=(0.9, 0.9)); m.box(0, 0.9, 2.6, 1.5, 1.4, 0.1, '#2f9e3c')
m.cyl(0.35, -1.2, 1.7, 0.08, 0.9, DG, seg=6); m.box(0, -1.72, 1.0, 0.8, 0.06, 0.5, K)
for sx in (-1, 1): m.box(sx*0.3, -1.74, 1.3, 0.2, 0.06, 0.16, '#fff6c8', 'glow')
m.wheel(-0.8, -1.2, 0.5, 0.3); m.wheel(0.8, -1.2, 0.5, 0.3); m.wheel(-1.0, 0.9, 0.95, 0.5); m.wheel(1.0, 0.9, 0.95, 0.5)
m.info['rim'] = '#ffd23a'
m = Model('combine')
m.box(0, 0.6, 1.2, 3.0, 5.0, 2.2, '#c8281e'); m.box(0, -1.3, 3.4, 2.2, 1.8, 1.5, GLASS, taper=(0.9, 0.85)); m.box(0, -1.3, 4.9, 2.4, 2.0, 0.12, '#c8281e')
m.box(0, -3.6, 0.3, 7.0, 1.6, 0.7, '#c8281e', taper=(1, 0.5)); m.cyl(0, -4.1, 0.9, 0.6, 6.8, '#ffd23a', seg=8, axis='x')
m.box(0, -2.4, 0.9, 1.6, 1.6, 0.9, DG, rx=-20); m.cyl(1.2, 2.5, 3.6, 0.25, 3.4, '#c8281e', seg=6, axis='y')
m.wheel(-1.7, -0.9, 1.05, 0.7); m.wheel(1.7, -0.9, 1.05, 0.7); m.wheel(-1.3, 2.4, 0.6, 0.4); m.wheel(1.3, 2.4, 0.6, 0.4)
m.info['rim'] = '#ffd23a'
m = Model('haywagon')   # a small tractor pulling a wagon of bales
m.box(0, -3.3, 0.8, 0.9, 1.8, 0.7, '#3a78c8'); m.box(0, -2.3, 0.8, 1.3, 1.0, 1.5, GLASS, taper=(0.9, 0.9)); m.box(0, -2.3, 2.3, 1.4, 1.1, 0.1, '#3a78c8')
m.box(0, -1.6, 0.8, 0.15, 0.8, 0.12, DG); m.box(0, 1.2, 0.85, 2.3, 4.6, 0.2, WOOD)
for iy in range(3):
    for ix in range(2):
        m.box(-0.55 + ix*1.1, -0.3 + iy*1.5, 1.05, 1.05, 1.4, 0.75, HAY)
    m.box(0, -0.3 + iy*1.5, 1.8, 1.1, 1.4, 0.7, '#d4a83a')
m.box(0, -1.05, 1.05, 2.3, 0.1, 1.5, WOOD)
m.wheel(-0.7, -3.8, 0.4, 0.25); m.wheel(0.7, -3.8, 0.4, 0.25); m.wheel(-0.85, -2.4, 0.75, 0.4); m.wheel(0.85, -2.4, 0.75, 0.4)
m.wheel(-1.05, 0.2, 0.45, 0.3); m.wheel(1.05, 0.2, 0.45, 0.3); m.wheel(-1.05, 2.6, 0.45, 0.3); m.wheel(1.05, 2.6, 0.45, 0.3)
m = Model('saucer')     # silly spaceship traffic
m.sph(0, 0, 0.9, 1.0, '#ffffff', 'paint', scale=(2.0, 2.0, 0.45)); m.halfdome(0, 0, 1.05, 0.9, '#bfe8ff', 'dome', scale=(1, 1, 0.9))
for i in range(6):
    a = i*math.pi/3; m.sph(1.6*math.cos(a), 1.6*math.sin(a), 0.75, 0.2, '#ffe14a', 'glow', seg=6)
m.cyl(0, 0, 0.35, 0.8, 0.15, '#4fd8ff', 'glow', seg=10); m.sph(0, 0.1, 1.35, 0.4, '#7ad36a'); m.sph(-0.14, -0.2, 1.45, 0.1, K, seg=6); m.sph(0.14, -0.2, 1.45, 0.1, K, seg=6)
m.info['hover'] = 1
m = Model('bike')       # a bike rider on the trail
m.cyl(0, -0.55, 0.36, 0.36, 0.06, K, seg=10, axis='x'); m.cyl(0, 0.55, 0.36, 0.36, 0.06, K, seg=10, axis='x')
m.box(0, 0, 0.6, 0.06, 1.0, 0.08, RED); m.box(0, 0.2, 0.6, 0.06, 0.08, 0.4, RED); m.box(0, -0.5, 0.4, 0.06, 0.08, 0.75, RED, rx=-12)
m.box(0, -0.6, 1.12, 0.5, 0.06, 0.06, DG); m.box(0, 0.25, 1.0, 0.2, 0.3, 0.06, K)
m.box(0, 0.1, 1.05, 0.34, 0.26, 0.6, '#ffffff', 'tint', rx=-25); m.sph(0, -0.2, 1.85, 0.2, SKIN); m.halfdome(0, -0.2, 1.88, 0.22, '#3a78c8')
for sx in (-1, 1): m.box(sx*0.12, 0.05, 0.5, 0.11, 0.14, 0.6, '#34415e'); m.box(sx*0.2, -0.3, 1.25, 0.08, 0.5, 0.08, SKIN, rx=30)

# things that go on the roof
m = Model('roof-box'); m.box(0, 0.6, 0.06, 1.2, 2.2, 0.4, '#3a3f4a', taper=(0.85, 0.85)); m.box(0, 0.6, 0, 1.3, 0.08, 0.06, GY); m.box(0, 1.4, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-kayak'); m.sph(0, 0.5, 0.3, 0.4, RED, scale=(0.9, 4.2, 0.6)); m.sph(0, 0.5, 0.42, 0.25, K, scale=(1, 2, 0.4)); m.box(0, 0.5, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-duck'); m.sph(0, 0.6, 0.65, 0.7, '#ffd92a', scale=(1, 1.25, 0.9)); m.sph(0, 0.0, 1.35, 0.45, '#ffd92a'); m.box(0, -0.5, 1.2, 0.36, 0.4, 0.12, '#ff8a1a', taper=(0.7, 0.8))
m.sph(-0.2, -0.36, 1.48, 0.07, K, seg=6); m.sph(0.2, -0.36, 1.48, 0.07, K, seg=6); m.box(0, 1.45, 0.75, 0.3, 0.4, 0.3, '#ffd92a', rx=30)
m = Model('roof-antlers')
for sx in (-1, 1):
    m.box(sx*0.5, 0.2, 0, 0.14, 0.14, 0.9, '#7a4a22', shift=(sx*0.25, 0)); m.box(sx*0.85, 0.2, 0.55, 0.12, 0.12, 0.5, '#7a4a22', shift=(sx*0.2, 0)); m.box(sx*0.45, 0.2, 0.5, 0.12, 0.12, 0.45, '#7a4a22', shift=(-sx*0.2, 0))
m.sph(0, -2.5, -0.9, 0.22, RED)
m = Model('roof-pizza'); m.box(0, 0.4, 0, 1.2, 0.1, 0.06, GY); m.box(0, 0.4, 0.1, 1.6, 0.16, 1.3, '#f2b84a', taper=(0.05, 1)); m.box(0, 0.4, 0.1, 1.7, 0.2, 0.2, '#c8843a')
for (x, z) in [(-0.3, 0.45), (0.3, 0.5), (0, 0.85)]: m.cyl(x, 0.4, z, 0.14, 0.22, RED, seg=8, axis='y')
m = Model('roof-surf'); m.sph(0, 0.5, 0.14, 0.4, '#f6f0d8', scale=(1.2, 4.6, 0.18)); m.box(0, 0.5, 0.16, 0.16, 3.2, 0.06, '#2aa0e0'); m.box(0, 0.5, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-dish'); m.cyl(0, 0.5, 0, 0.1, 0.5, DG, seg=6); m.halfdome(0, 0.5, 0.95, 0.75, '#d5d9e0', scale=(1, 1, 0.45)); m.cyl(0, 0.5, 0.55, 0.04, 0.8, RED, seg=5)
m = Model('roof-tree'); m.cyl(0, 2.0, 0.3, 0.1, 0.5, WOOD, seg=6, axis='y')
for i in range(4): m.cyl(0, 1.45 - i*0.75, 0.3, 0.55 - i*0.1, 0.9, DKGREEN, seg=7, r2=0.06, axis='y')
m.sph(0, -1.3, 0.3, 0.14, '#ffd23a', seg=6)

# ------------------------------------------------------------------ buildings (front door faces -Y)
def windows(m, w, y, z, n, ww=1.1, wh=1.4, col='#bfe3ff'):
    for i in range(n):
        x = -w/2 + (i + 0.5)*w/n
        m.box(x, y, z, ww, 0.12, wh, col); m.box(x, y - 0.02, z - 0.12, ww + 0.3, 0.14, 0.12, W)

m = Model('house')
m.box(0, 0, 0, 9, 8, 5, '#ffffff', 'siding', uvs=3); m.gable(0, 0, 5, 10, 9, 3, '#ffffff', 'roof', uvs=4)
m.box(0, -4.05, 0, 1.3, 0.12, 2.4, '#8a3a2a'); windows(m, 9, -4.02, 1.4, 2, 1.3, 1.3); m.box(2.5, 1, 6, 0.9, 0.9, 2.6, '#a4553a')
m.box(0, -4.6, 0, 2.4, 1.2, 0.3, GY)
m = Model('farmhouse')
m.box(0, 0, 0, 11, 8, 5.6, W, 'siding', uvs=3); m.gable(0, 0, 5.6, 12, 9, 3.4, '#ffffff', 'roof', ridge='x')
m.box(-3, -5.2, 0, 5, 2.6, 0.3, GY); m.box(-3, -5.2, 2.9, 5.4, 3, 0.2, '#5a606c')
for x in (-5.3, -0.7): m.box(x, -6.3, 0.3, 0.2, 0.2, 2.6, W)
m.box(-3, -4.05, 0.3, 1.3, 0.12, 2.3, RED); windows(m, 11, -4.02, 3.6, 3, 1.2, 1.3); m.box(2.8, -4.02, 1.2, 1.3, 0.12, 1.4, '#bfe3ff')
m.box(3.6, 0.5, 6.4, 1.0, 1.0, 3.0, '#a4553a'); m.box(3.2, -4.1, 6.3, 1.2, 0.1, 1.1, '#ff6fa0')
m = Model('barn')
m.box(0, 0, 0, 11, 15, 6, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 6, 12, 16, 4.5, '#ffffff', 'roof', ridge='y')
m.box(0, -7.55, 0, 4.4, 0.14, 4.4, '#f4f0e6'); m.box(0, -7.6, 0, 3.8, 0.14, 4.0, '#9a2a20'); m.box(0, -7.62, 1.9, 3.8, 0.1, 0.3, '#f4f0e6', rz=0)
m.box(0, -7.58, 7.4, 1.4, 0.12, 1.4, '#f4f0e6')
m = Model('silo'); m.cyl(0, 0, 0, 2.3, 11, '#cfd3d9', seg=12, smooth=True); m.halfdome(0, 0, 11, 2.35, '#9ea4ae', scale=(1, 1, 0.7))
for z in (2.5, 5.5, 8.5): m.cyl(0, 0, z, 2.36, 0.25, '#9ea4ae', seg=12)
m = Model('garage')     # Uncle Courtnee's barn with a spaceship hull sticking out of the roof
m.box(0, 0, 0, 16, 16, 7, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 7, 17, 17, 5, '#ffffff', 'roof', ridge='y')
m.box(0, -8.05, 0, 7.6, 0.14, 5.4, '#f4f0e6'); m.box(0, -8.1, 0, 6.8, 0.2, 5.0, '#2a2420'); m.box(0, -8.16, 5.5, 5, 0.12, 1.1, '#ffd23a')
m.sph(3.0, -1.5, 11.0, 3.0, '#aab4c0', scale=(1.5, 1.5, 0.5)); m.halfdome(3.0, -1.5, 11.6, 2.0, '#bfe8ff', 'dome', scale=(1, 1, 0.8))
for i in range(8):
    a = i*math.pi/4; m.sph(3.0 + 3.9*math.cos(a), -1.5 + 3.9*math.sin(a), 11.0, 0.3, '#ffe14a', 'glow', seg=6)
m.box(3.0, -1.5, 9.2, 2.2, 2.2, 1.6, DG)
for (x, y) in [(-6.3, -9.6), (-5.2, -9.4), (-5.8, -10.3)]: m.cyl(x, y, 0, 0.6, 0.35, K, seg=8); m.cyl(x, y, 0.35, 0.6, 0.35, K, seg=8)
m.cyl(-5.8, -9.8, 0.7, 0.6, 0.35, K, seg=8)
m.cyl(6.2, -9.8, 0, 0.6, 2.2, '#d9dde3', seg=8); m.cyl(6.2, -9.8, 2.2, 0.6, 1.2, RED, seg=8, r2=0.05)
for a in range(3): m.box(6.2 + 0.7*math.cos(a*2.1), -9.8 + 0.7*math.sin(a*2.1), 0, 0.1, 0.5, 0.9, RED, rz=math.degrees(a*2.1) + 90)

def shop(name, w=8, d=10, h=7.5, wall='brick', top='#5a4a44'):
    m = Model(name)
    m.box(0, 0, 0, w, d, h, '#ffffff', wall, uvs=4); m.box(0, 0, h, w + 0.3, d + 0.3, 0.4, top)
    m.panel(0, -d/2 - 0.03, 0, w - 0.3, 3.4, 'store', 0.03, 0.03 + (w - 0.3)/6.5, 0.0, 0.52)
    m.box(0, -d/2 - 0.7, 3.3, w - 0.2, 1.4, 0.5, '#ffffff', 'tint', taper=(1, 0.2), shift=(0, 0.55))
    windows(m, w, -d/2 - 0.02, 4.7, max(2, int(w/3)), 1.2, 1.7)
    return m
shop('shop'); shop('shop-wide', 12, 10, 7.0)
m = shop('shop-tall', 8, 10, 10.5); windows(m, 8, -5.02, 7.6, 2, 1.2, 1.7)

m = Model('opera')      # the old brick opera house with a pointed tower
m.box(0, 0, 0, 14, 12, 10, '#ffffff', 'brick', uvs=4); m.box(0, 0, 10, 14.4, 12.4, 0.5, '#6a3a30')
m.box(-4.5, -6.2, 0, 4.6, 4.6, 15, '#ffffff', 'brick', uvs=4); m.pyr(-4.5, -6.2, 15, 5.4, 5.4, 6.5, '#3d4250')
m.cyl(-4.5, -6.2, 21.5, 0.08, 1.6, '#ffd23a', seg=5)
m.box(-4.5, -8.55, 0, 2.2, 0.14, 3.2, '#5a3020'); m.cyl(-4.5, -8.5, 3.2, 1.1, 0.14, '#5a3020', seg=10, axis='y')
m.cyl(-4.5, -8.55, 12, 1.0, 0.16, '#f4f0e6', seg=10, axis='y')
windows(m, 9, -6.02, 1.3, 3, 1.3, 2.2); windows(m, 9, -6.02, 5.6, 3, 1.3, 2.4)
m = Model('school')
m.box(0, 0, 0, 28, 12, 6.5, '#ffffff', 'brick', uvs=4); m.box(0, 0, 6.5, 28.4, 12.4, 0.4, '#d8d2c4')
m.box(0, -6.6, 0, 8, 2.4, 8, '#ffffff', 'brick', uvs=4); m.gable(0, -6.6, 8, 8.6, 3, 2.2, '#b9482e', ridge='x')
m.box(0, -7.85, 0, 3.4, 0.14, 3.4, '#7fc4ee'); m.box(0, -7.9, 0, 0.2, 0.14, 3.4, W); m.cyl(0, -7.86, 5.6, 0.9, 0.14, '#f4f0e6', seg=10, axis='y')
for sx in (-1, 1):
    for i in range(4): m.box(sx*(6 + i*2.4), -6.02, 1.6, 1.6, 0.14, 2.2, '#bfe3ff')
    for i in range(4): m.box(sx*(6 + i*2.4), -6.04, 4.2, 1.6, 0.14, 1.2, '#bfe3ff')
m = Model('church')
m.box(0, 1, 0, 9, 14, 6, W, 'siding', uvs=3); m.gable(0, 1, 6, 9.8, 14.8, 4, '#ffffff', 'roof', ridge='y')
m.box(0, -6.6, 0, 3.6, 3.6, 11, W, 'siding', uvs=3); m.pyr(0, -6.6, 11, 4.2, 4.2, 6, '#4a6fa8'); m.box(0, -6.6, 17, 0.14, 0.14, 1.6, '#ffd23a'); m.box(0, -6.6, 17.9, 0.9, 0.14, 0.14, '#ffd23a')
m.box(0, -8.45, 0, 1.8, 0.14, 2.8, '#8a3a2a'); m.cyl(0, -8.42, 7, 0.8, 0.14, '#7fc4ee', seg=10, axis='y')
for sx in (-1, 1):
    for i in range(3): m.box(sx*4.52, -2 + i*3.6, 1.6, 0.12, 1.2, 2.6, '#7fc4ee')
m = Model('market')
m.box(0, 0, 0, 24, 15, 6, '#e8cf9a'); m.box(0, 0, 6, 24.4, 15.4, 0.4, '#b9482e')
m.panel(0, -7.53, 0, 23.6, 4.4, 'store', 0, 3.4, 0.0, 0.62)
m.box(0, -7.8, 4.6, 12, 0.4, 2.4, '#ffffff', 'tint'); m.box(0, -7.82, 4.4, 12.4, 0.36, 0.2, W); m.box(0, -7.82, 7.0, 12.4, 0.36, 0.2, W)
m = Model('bigbox')
m.box(0, 0, 0, 36, 24, 8.5, '#c9d2dc'); m.box(0, -12.1, 6, 36, 0.3, 2.0, '#ffffff', 'tint'); m.box(0, -12.6, 0, 9, 1.4, 6, '#ffffff', 'tint')
m.box(0, -13.35, 0, 6, 0.14, 4, '#7fc4ee'); m.box(0, 0, 8.5, 36.4, 24.4, 0.3, '#8e99a6')
m = Model('mall')
m.box(0, 0, 0, 62, 30, 9, '#efe3c8'); m.box(0, 0, 9, 62.4, 30.4, 0.4, '#b09a78')
m.box(0, -15.5, 0, 14, 4, 12, '#ffffff', 'office', uvs=6); m.pyr(0, -15.5, 12, 15, 5, 2.5, '#58b8e8', top=0.5)
for sx in (-1, 1):
    m.box(sx*22, -15.3, 0, 12, 1.2, 10.5, '#d86a4a'); m.box(sx*22, -15.95, 0, 5, 0.14, 4, '#7fc4ee'); m.box(sx*22, -16, 6, 8, 0.2, 2.4, '#ffffff', 'tint')
m = Model('courthouse')
m.box(0, 0, 0, 20, 14, 9, '#ddd5bf'); m.box(0, 0, 9, 20.6, 14.6, 0.6, '#b9b09a')
for i in range(4): m.cyl(-4.5 + i*3, -8, 0.6, 0.55, 6.6, '#f1ecdc', seg=8)
m.box(0, -8, 0, 12, 2.4, 0.6, '#b9b09a'); m.box(0, -7.6, 7.2, 12, 3.2, 0.6, '#f1ecdc'); m.gable(0, -7.6, 7.8, 12, 3.2, 2.2, '#ddd5bf', ridge='x')
m.box(0, -7.05, 0.6, 2.4, 0.14, 3.6, '#5a3a22')
m.box(0, 0, 9.6, 5.5, 5.5, 9, '#ddd5bf'); m.pyr(0, 0, 18.6, 6.4, 6.4, 4.5, '#4f8a78')
for (x, y, ax) in [(0, -2.8, 'y'), (0, 2.8, 'y'), (-2.8, 0, 'x'), (2.8, 0, 'x')]: m.cyl(x, y, 15.6, 1.7, 0.16, '#fffdf2', seg=12, axis=ax)
m.box(0, -2.92, 15.5, 0.14, 0.06, 1.3, K); m.box(0.4, -2.92, 15.5, 0.9, 0.06, 0.14, K)
windows(m, 20, -7.02, 1.6, 6, 1.3, 2.4); windows(m, 20, -7.02, 5.4, 6, 1.3, 2.2)
m = Model('mill')       # the big red mill; the water wheel is its own model so it can turn
m.box(0, 0, 0, 12, 10, 2.5, '#9a958c'); m.box(0, 0, 2.5, 12, 10, 10, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 12.5, 13, 11, 4.2, '#ffffff', 'roof', ridge='x')
for z in (4, 7.2, 10.2): windows(m, 12, -5.02, z, 4, 1.1, 1.5, '#fff6d8')
m.box(-3, -5.05, 0, 1.8, 0.14, 2.8, '#f4f0e6'); m.box(7.6, 0, 0, 3.4, 3, 1.4, '#9a958c'); m.box(0, 0, 16.4, 2.2, 2.2, 1.6, '#f4f0e6'); m.pyr(0, 0, 18, 2.8, 2.8, 1.6, '#3d4250')
m = Model('waterwheel')
m.cyl(0, 0, 0, 4.2, 1.6, '#7a4a22', seg=12, axis='x'); m.cyl(0, 0, 0, 3.5, 1.7, '#4a2c14', seg=12, axis='x'); m.cyl(0, 0, 0, 0.5, 2.4, DG, seg=8, axis='x')
for i in range(12):
    a = i*math.pi/6; m.box(0, 4.0*math.cos(a), 4.0*math.sin(a) - 0.15, 1.7, 1.0, 0.3, '#a8703a', rx=math.degrees(a) + 90)
m = Model('coveredbridge')   # drive through along Y
for sx in (-1, 1):
    m.box(sx*5.6, 0, 0, 0.6, 18, 5, '#ffffff', 'barn', uvs=5); m.box(sx*5.6, 0, 1.6, 0.7, 12, 1.2, '#f4f0e6')
m.gable(0, 0, 5, 13, 19, 3, '#ffffff', 'roof', ridge='y'); m.box(0, 0, 4.9, 12, 18, 0.2, '#5a3020')
m.box(0, 0, -0.3, 11, 22, 0.32, WOOD)
m = Model('station')    # the old train station, now the bike trail hub
m.box(0, 0, 0, 20, 8, 5, '#ffffff', 'brick', uvs=4); m.pyr(0, 0, 5, 25, 13, 3.4, '#3d4250', top=0.35)
windows(m, 20, -4.02, 1.2, 6, 1.5, 2.4); m.box(0, -4.05, 0, 2, 0.14, 3, '#2f7d32')
for i in range(5): m.box(-10 + i*5, -6, 0, 0.3, 0.3, 5, '#2f7d32')
m.box(0, -6.4, 0, 22, 4, 0.25, '#bdb6a6')
m = Model('library')
m.box(0, 0, 0, 14, 10, 6.5, '#ffffff', 'brick', uvs=4); m.box(0, 0, 6.5, 14.4, 10.4, 0.5, '#d8d2c4')
for i in range(4): m.cyl(-3 + i*2, -5.8, 0.4, 0.4, 5.2, '#f1ecdc', seg=8)
m.box(0, -5.8, 0, 8, 2, 0.4, '#d8d2c4'); m.gable(0, -5.6, 5.6, 8.4, 2.6, 1.8, '#f1ecdc', ridge='x'); m.box(0, -5.05, 0.4, 2, 0.14, 3, '#3a5a8a')
for sx in (-1, 1): m.box(sx*5.4, -5.03, 1.6, 1.6, 0.14, 3, '#bfe3ff')
m = Model('office')
m.box(0, 0, 0, 12, 12, 20, '#ffffff', 'office', uvs=8); m.box(0, 0, 20, 12.4, 12.4, 0.5, '#5a6a80'); m.box(0, -6.4, 0, 5, 1, 3.6, '#5a6a80'); m.box(0, -6.95, 0, 3, 0.14, 3, '#bfe8ff')
m.box(2, 2, 20.5, 3, 3, 1.5, '#8a96a8')
m = Model('hall')       # a university hall
m.box(0, 0, 0, 24, 12, 9, '#ffffff', 'brick', uvs=4); m.gable(0, 0, 9, 25, 13, 3.6, '#ffffff', 'roof', ridge='x')
m.box(0, -6.6, 0, 7, 1.6, 10.5, '#ffffff', 'brick', uvs=4); m.gable(0, -6.6, 10.5, 7.6, 2.2, 2.2, '#f1ecdc', ridge='x')
m.box(0, 0, 12.4, 3, 3, 2.6, '#f4f0e6'); m.halfdome(0, 0, 15, 1.7, '#4f8a78'); m.box(0, -7.45, 0, 2.4, 0.14, 3.4, '#f4f0e6')
for z in (1.4, 5.2):
    for sx in (-1, 1):
        for i in range(3): m.box(sx*(5.5 + i*2.6), -6.03, z, 1.4, 0.14, 2.2, '#bfe3ff')
m = Model('bleachers')
for i in range(4): m.box(0, i*1.0, 0, 14, 1.0, 0.7*(i + 1), '#b8bec8')
for i in range(4): m.box(0, i*1.0 - 0.3, 0.7*(i + 1), 14, 0.4, 0.1, '#3a6cc8')
m = Model('goal')
m.box(-3, 0, 0, 0.16, 0.16, 2.4, W); m.box(3, 0, 0, 0.16, 0.16, 2.4, W); m.box(0, 0, 2.4, 6.16, 0.16, 0.16, W)
m.box(0, 0.9, 0, 6, 0.06, 2.3, '#e8eef4', shift=(0, -0.8)); m.box(-3, 0.5, 0, 0.06, 1.0, 1.2, '#e8eef4'); m.box(3, 0.5, 0, 0.06, 1.0, 1.2, '#e8eef4')
m = Model('lightpole'); m.cyl(0, 0, 0, 0.25, 15, GY, seg=6); m.box(0, -0.2, 14.4, 3.2, 0.4, 1.8, DG); m.box(0, -0.42, 14.5, 3.0, 0.1, 1.6, '#fff8d0', 'glow')
m = Model('dome'); m.halfdome(0, 0, 0, 1, '#bfe8ff', 'dome', seg=16)
m = Model('domebase'); m.cyl(0, 0, 0, 1.0, 0.03, '#7ac86a', seg=20); m.cyl(0, 0, 0, 1.03, 0.05, '#8e99a6', seg=20, r2=1.03)
m = Model('spacemall')  # the space station mall
m.cyl(0, 0, 0, 16, 5, '#c9d2dc', seg=16, smooth=True); m.cyl(0, 0, 5, 22, 3, '#8e99a6', seg=16, r2=20); m.halfdome(0, 0, 8, 13, '#bfe8ff', 'dome', scale=(1, 1, 0.6))
for i in range(16):
    a = i*math.pi/8; m.sph(21.5*math.cos(a), 21.5*math.sin(a), 6.5, 0.7, '#ffe14a' if i % 2 else '#ff7ad0', 'glow', seg=6)
m.box(0, -16.2, 0, 8, 1, 4.4, '#ff7ad0'); m.box(0, -16.75, 0, 5, 0.14, 3.6, '#bfe8ff'); m.cyl(0, 0, 8, 1.2, 12, '#8e99a6', seg=6); m.sph(0, 0, 21, 2.2, '#ffe14a', 'glow')
m = Model('moonschool')
m.box(0, 0, 0, 16, 9, 5.5, '#d86a4a'); m.box(0, 0, 5.5, 16.4, 9.4, 0.4, '#f1ecdc'); m.box(0, -4.8, 0, 5, 1.6, 7, '#d86a4a'); m.pyr(0, -4.8, 7, 5.6, 2.2, 2, '#f1ecdc')
m.box(0, -5.65, 0, 2.4, 0.14, 3, '#7fc4ee'); m.cyl(0, -5.62, 5.2, 0.8, 0.14, '#fffdf2', seg=10, axis='y')
for sx in (-1, 1):
    for i in range(2): m.box(sx*(4.2 + i*2.6), -4.53, 1.6, 1.6, 0.14, 2.2, '#bfe3ff')
m.cyl(6, -6, 0, 0.1, 8, GY, seg=5); m.box(6.7, -6, 6.8, 1.4, 0.06, 0.9, '#ff7ad0')
m = Model('cabin')
m.box(0, 0, 0, 7, 6, 3.4, '#8a5a34'); m.gable(0, 0, 3.4, 8, 7, 2.4, '#ffffff', 'roof', ridge='x')
for z in (0.5, 1.2, 1.9, 2.6): m.box(0, 0, z, 7.1, 6.1, 0.1, '#5a3a20')
m.box(-1, -3.05, 0, 1.2, 0.14, 2.2, '#4a2c14'); m.box(1.6, -3.05, 1.2, 1.1, 0.14, 1.1, '#fff6d8'); m.box(2.4, 1, 4.2, 0.9, 0.9, 2.6, '#9a958c')
m = Model('footbridge')
m.box(0, 0, 0.5, 4, 14, 0.3, WOOD)
for sx in (-1, 1):
    m.box(sx*1.9, 0, 1.6, 0.14, 14, 0.14, '#6a4020')
    for i in range(6): m.box(sx*1.9, -6.5 + i*2.6, 0.5, 0.16, 0.16, 1.2, '#6a4020')
m = Model('gazebo')
m.cyl(0, 0, 0, 3.4, 0.4, '#d8d2c4', seg=8); m.cyl(0, 0, 3.4, 4.0, 2.0, '#b9482e', seg=8, r2=0.2)
for i in range(8):
    a = i*math.pi/4 + math.pi/8; m.box(3.0*math.cos(a), 3.0*math.sin(a), 0.4, 0.22, 0.22, 3.0, W)
m = Model('conestand')  # ice cream stand with a giant cone on top
m.box(0, 0, 0, 7, 5, 3.6, '#fff3d6'); m.box(0, 0, 3.6, 7.6, 5.6, 0.3, '#ff8fc0'); m.box(0, -2.6, 1.1, 4.4, 0.3, 1.5, '#7fc4ee'); m.box(0, -3.2, 2.7, 5.4, 1.5, 0.14, '#ff8fc0', shift=(0, 0.3))
m.cyl(0, 0, 3.9, 0.2, 2.6, '#e2a85a', seg=8, r2=1.2); m.sph(0, 0, 7.2, 1.45, '#ff8fc0'); m.sph(0, 0, 8.6, 1.1, '#fff3d6'); m.sph(0, 0, 9.7, 0.35, RED)
m = Model('windmill')   # mini golf windmill
m.box(0, 0, 0, 2.4, 2.4, 3.4, RED, taper=(0.6, 0.6)); m.pyr(0, 0, 3.4, 2, 2, 1.2, '#f4f0e6')
m.box(0, -1.0, 2.9, 0.3, 0.1, 3.6, W, rz=0); m.box(0, -1.0, 4.55, 3.6, 0.1, 0.3, W)
m.box(0, -1.22, 0, 0.8, 0.06, 1.0, K)
m = Model('fence')
m.box(0, 0, 0.5, 4, 0.08, 0.14, '#e9e2d0'); m.box(0, 0, 1.0, 4, 0.08, 0.14, '#e9e2d0'); m.box(-1.9, 0, 0, 0.16, 0.16, 1.3, '#e9e2d0'); m.box(1.9, 0, 0, 0.16, 0.16, 1.3, '#e9e2d0')
m = Model('tent'); m.pyr(0, 0, 2.6, 5, 5, 1.8, '#ffffff', 'tint')
for (x, y) in [(-2.3, -2.3), (2.3, -2.3), (-2.3, 2.3), (2.3, 2.3)]: m.box(x, y, 0, 0.14, 0.14, 2.6, W)
m.box(0, 0.6, 0, 3.4, 1.2, 1.0, '#f4f0e6')
m = Model('float')      # parade float
m.box(0, 0, 0.2, 3.6, 7, 1.2, '#ffffff', 'tint'); m.box(0, 0, 1.4, 3.2, 6.4, 0.2, '#ffe14a')
m.sph(0, 1.2, 3.2, 1.6, '#ff7ad0'); m.cyl(0, -1.6, 1.6, 0.9, 2.2, '#58b8e8', seg=8, r2=0.2); m.sph(0, -1.6, 4.0, 0.5, '#ffe14a', 'glow', seg=6)
for i in range(6): m.sph(-1.7 + (i % 2)*3.4, -2.4 + (i//2)*2.4, 1.3, 0.35, ['#d8402e', '#ffe14a', '#4caf3a'][i % 3], seg=6)
m = Model('balloon')    # the giant parade chicken balloon
m.sph(0, 0, 9, 2.6, '#fdfdf6', scale=(1, 1.25, 1)); m.sph(0, -2.6, 11, 1.5, '#fdfdf6'); m.box(0, -4.2, 10.7, 0.7, 0.9, 0.5, '#ffb020', taper=(0.4, 0.4))
m.box(0, -2.6, 12.3, 0.4, 1.4, 0.8, RED); m.sph(-0.6, -3.7, 11.4, 0.2, K, seg=6); m.sph(0.6, -3.7, 11.4, 0.2, K, seg=6); m.box(0, 2.6, 9.6, 0.5, 1.6, 2, '#fdfdf6', rx=-30)
m.cyl(0, 0, 0, 0.04, 6.6, '#d9d9d9', seg=4)
m = Model('table')      # the long family dinner table
m.box(0, 0, 0.85, 3, 12, 0.14, '#b8743a'); m.box(0, 0, 1.0, 2.4, 11.6, 0.02, '#d8402e')
for (x, y) in [(-1.3, -5.6), (1.3, -5.6), (-1.3, 5.6), (1.3, 5.6)]: m.box(x, y, 0, 0.16, 0.16, 0.85, '#8a5028')
for i in range(5):
    for sx in (-1, 1):
        m.box(sx*2.0, -4.6 + i*2.3, 0, 0.7, 0.7, 0.55, '#8a5028'); m.box(sx*2.3, -4.6 + i*2.3, 0.55, 0.1, 0.7, 0.8, '#8a5028')
        m.cyl(sx*0.8, -4.6 + i*2.3, 1.02, 0.3, 0.04, W, seg=8)
    m.sph(0, -4.6 + i*2.3, 1.2, 0.3, ['#ffb020', '#4caf3a', '#d8402e', '#ffe14a', '#a86a3a'][i], seg=6)

# big signs that sit on a roof so a place can be spotted from the road
m = Model('sign-pizza'); m.cyl(0, 0, 1.6, 1.5, 0.3, '#f2b84a', seg=3, axis='y'); m.box(0, 0, 0, 0.2, 0.2, 1.0, DG)
for (x, z) in [(0, 1.9), (-0.4, 1.3), (0.4, 1.3)]: m.cyl(x, -0.05, z, 0.24, 0.32, RED, seg=8, axis='y')
m = Model('sign-cone'); m.cyl(0, 0, 0.3, 0.1, 1.6, '#e2a85a', seg=8, r2=0.7); m.sph(0, 0, 2.3, 0.85, '#ff8fc0'); m.sph(0, 0, 3.1, 0.6, '#fff3d6'); m.sph(0, 0, 3.7, 0.2, RED, seg=6)
m = Model('sign-cup'); m.cyl(0, 0, 0.3, 0.7, 1.4, W, seg=10, r2=0.9); m.cyl(0, 0, 1.6, 0.8, 0.12, '#6a3a1a', seg=10); m.box(1.05, 0, 0.7, 0.5, 0.2, 0.7, W); m.cyl(0, 0, 0, 1.2, 0.2, W, seg=10)
for i in range(2): m.sph(-0.25 + i*0.5, 0, 2.3 + i*0.3, 0.2, '#e8eef4', scale=(1, 1, 1.8), seg=6)
m = Model('sign-cart'); m.box(0, 0, 0.9, 2.0, 1.2, 1.1, '#c9ccd2', taper=(1.15, 1.1)); m.box(-1.3, 0, 1.9, 0.9, 0.12, 0.12, RED)
for (x, y) in [(-0.7, -0.5), (0.7, -0.5), (-0.7, 0.5), (0.7, 0.5)]: m.cyl(x, y, 0.3, 0.3, 0.14, K, seg=8, axis='y'); m.box(x, y, 0.5, 0.08, 0.08, 0.5, GY)
m.box(0.2, 0, 2.0, 0.5, 0.5, 0.7, '#8a5a34'); m.box(-0.4, 0.1, 2.0, 0.4, 0.4, 0.5, '#4caf3a')
m = Model('sign-book'); m.box(0, 0, 0.2, 2.2, 1.5, 0.45, '#d8402e', rz=6); m.box(0, 0, 0.65, 2.0, 1.4, 0.4, '#3a78c8', rz=-8); m.box(0, 0, 1.05, 1.8, 1.3, 0.4, '#4caf3a', rz=4)
for z in (0.25, 0.7, 1.1): m.box(0.1, -0.05, z, 1.8, 1.42, 0.28, '#fffdf2')
m = Model('sign-tooth'); m.sph(0, 0, 1.9, 0.9, W, scale=(1.1, 0.8, 0.9)); m.box(-0.45, 0, 0.5, 0.5, 0.5, 1.2, W, taper=(0.5, 0.5)); m.box(0.45, 0, 0.5, 0.5, 0.5, 1.2, W, taper=(0.5, 0.5))
m.sph(-0.3, -0.7, 2.0, 0.1, K, seg=6); m.sph(0.3, -0.7, 2.0, 0.1, K, seg=6); m.box(0, -0.74, 1.6, 0.5, 0.06, 0.1, K)
m = Model('sign-paw'); m.sph(0, 0, 1.2, 0.8, '#8a5a34', scale=(1, 0.5, 0.9))
for (x, z) in [(-0.8, 2.0), (-0.3, 2.4), (0.3, 2.4), (0.8, 2.0)]: m.sph(x, 0, z, 0.3, '#8a5a34', scale=(1, 0.5, 1.2), seg=6)
m.box(0, 0, 0, 0.2, 0.2, 0.6, DG)
m = Model('sign-belt'); m.box(0, 0, 1.2, 3.0, 0.3, 0.5, '#a8e03a'); m.box(0, -0.1, 1.1, 0.7, 0.4, 0.7, '#8fc82a'); m.box(-0.35, -0.15, 0.2, 0.4, 0.2, 1.0, '#a8e03a', rz=0, shift=(-0.3, 0)); m.box(0.35, -0.15, 0.3, 0.4, 0.2, 0.9, '#a8e03a', shift=(0.3, 0))
m = Model('sign-cake'); m.cyl(0, 0, 0.2, 1.3, 0.8, '#fff3d6', seg=10); m.cyl(0, 0, 1.0, 0.9, 0.7, '#ff8fc0', seg=10); m.cyl(0, 0, 1.7, 0.5, 0.5, '#fff3d6', seg=10)
for i in range(3): m.cyl(-0.25 + i*0.25, 0, 2.2, 0.05, 0.5, '#58b8e8', seg=5); m.sph(-0.25 + i*0.25, 0, 2.8, 0.1, '#ffe14a', 'glow', seg=5)
m = Model('sign-note'); m.sph(-0.5, 0, 0.8, 0.5, '#8a4ad8', scale=(1.2, 0.6, 0.9)); m.sph(0.7, 0, 1.1, 0.5, '#8a4ad8', scale=(1.2, 0.6, 0.9)); m.box(-0.05, 0, 0.8, 0.16, 0.2, 2.4, '#8a4ad8'); m.box(1.15, 0, 1.1, 0.16, 0.2, 2.4, '#8a4ad8'); m.box(0.55, 0, 3.0, 1.36, 0.2, 0.4, '#8a4ad8', shift=(0, 0));
m = Model('sign-ball'); m.sph(0, 0, 1.6, 1.1, W)
for (a, b) in [(0, 0), (1.2, 0.7), (2.4, -0.6), (3.6, 0.8), (4.8, -0.7)]: m.sph(1.0*math.cos(a)*math.cos(b), 1.0*math.sin(a)*math.cos(b), 1.6 + 1.0*math.sin(b), 0.32, K, seg=6)
m.box(0, 0, 0, 0.2, 0.2, 0.6, DG)
m = Model('sign-plus'); m.box(0, 0, 0.6, 0.7, 0.4, 2.2, RED); m.box(0, 0, 1.35, 2.2, 0.4, 0.7, RED); m.box(0, 0, 0, 0.2, 0.2, 0.6, DG)

# ------------------------------------------------------------------ props
m = Model('tree'); m.cyl(0, 0, 0, 0.35, 2.6, WOOD, seg=5); m.ico(0, 0, 4.3, 2.4, GREEN); m.ico(1.0, 0.6, 3.4, 1.5, DKGREEN); m.ico(-0.9, -0.5, 3.6, 1.5, '#5cc04a')
m = Model('oak'); m.cyl(0, 0, 0, 0.55, 4, '#7a4c2a', seg=6); m.ico(0, 0, 6.6, 3.6, DKGREEN, scale=(1.2, 1.2, 0.9)); m.ico(2.2, 0.8, 5.2, 2.2, GREEN); m.ico(-2.0, -0.9, 5.4, 2.3, '#3d9a3a')
m = Model('pine'); m.cyl(0, 0, 0, 0.3, 1.6, WOOD, seg=5)
for i in range(3): m.cyl(0, 0, 1.2 + i*1.7, 2.1 - i*0.5, 2.6, '#2a6e3a' if i % 2 == 0 else '#34804a', seg=7, r2=0.1)
m = Model('bush'); m.ico(0, 0, 0.6, 1.0, GREEN, scale=(1.2, 1.0, 0.8)); m.ico(0.7, 0.3, 0.5, 0.7, DKGREEN)
m = Model('haybale'); m.cyl(0, 0, 0.75, 0.75, 1.3, HAY, seg=10, axis='x'); m.cyl(0, 0, 0.75, 0.5, 1.32, '#c99a34', seg=8, axis='x')
m = Model('hayramp')    # a hay bale jump: low at -Y, high at +Y, 8 wide, 9 long, 2.6 tall
m.wedge(0, 0, 0, 8, 9, 2.6, HAY); m.box(0, 4.3, 0, 8.1, 0.5, 2.62, '#c99a34')
for i in range(4): m.box(-3 + i*2, 0, 0.0, 0.12, 9.02, 0.08, '#c99a34')
m = Model('woodramp')   # a plank jump, 7 wide, 8 long, 2.2 tall
m.wedge(0, 0, 0, 7, 8, 2.2, '#b8823a'); m.box(-3.4, 3.7, 0, 0.3, 0.3, 2.2, '#6a4020'); m.box(3.4, 3.7, 0, 0.3, 0.3, 2.2, '#6a4020')
m.box(0, -3.9, 0.02, 7, 0.3, 0.06, '#ffe14a'); m.box(0, 3.7, 2.1, 7, 0.4, 0.12, RED)
m = Model('mailbox'); m.box(0, 0, 0, 0.14, 0.14, 1.1, WOOD); m.box(0, 0, 1.1, 0.34, 0.6, 0.36, '#3a78c8'); m.box(0.2, 0.1, 1.3, 0.04, 0.06, 0.3, RED)
m = Model('trashcan'); m.cyl(0, 0, 0, 0.42, 1.0, '#7a8494', seg=8, r2=0.5); m.cyl(0, 0, 1.0, 0.55, 0.12, '#5a6474', seg=8); m.box(0, 0, 1.12, 0.3, 0.08, 0.1, DG)
m = Model('cone'); m.box(0, 0, 0, 0.6, 0.6, 0.06, '#ff7a1a'); m.cyl(0, 0, 0.06, 0.24, 0.8, '#ff7a1a', seg=8, r2=0.05); m.cyl(0, 0, 0.36, 0.17, 0.16, W, seg=8, r2=0.13)
m = Model('barrier')
for i in range(6): m.box(-1.25 + i*0.5, 0, 0.75, 0.5, 0.1, 0.34, '#ff7a1a' if i % 2 == 0 else W)
for sx in (-1, 1): m.box(sx*1.3, 0, 0, 0.1, 0.7, 1.15, '#e9e2d0', taper=(1, 0.15))
m = Model('lamp'); m.cyl(0, 0, 0, 0.12, 4.4, '#2a2e36', seg=6); m.cyl(0, 0, 0, 0.26, 0.5, '#2a2e36', seg=6); m.sph(0, 0, 4.7, 0.42, '#fff3c0', 'glow', seg=6); m.cyl(0, 0, 5.0, 0.3, 0.2, '#2a2e36', seg=6, r2=0.05)
m = Model('bench'); m.box(0, 0, 0.45, 1.8, 0.5, 0.08, WOOD); m.box(0, 0.24, 0.55, 1.8, 0.08, 0.5, WOOD); m.box(-0.8, 0, 0, 0.1, 0.5, 0.45, DG); m.box(0.8, 0, 0, 0.1, 0.5, 0.45, DG)
m = Model('flag'); m.cyl(0, 0, 0, 0.1, 9, '#d9dde3', seg=5); m.box(1.0, 0, 7.6, 2.0, 0.05, 1.2, '#ffffff', 'tint'); m.sph(0, 0, 9.1, 0.18, '#ffd23a', seg=5)
m = Model('cow'); m.box(0, 0, 0.7, 0.8, 1.7, 0.8, W); m.box(0.1, 0.3, 0.9, 0.82, 0.6, 0.5, K); m.box(-0.1, -0.5, 1.2, 0.82, 0.4, 0.31, K); m.box(0, -1.1, 1.0, 0.5, 0.6, 0.55, W); m.box(0, -1.42, 0.98, 0.42, 0.14, 0.3, '#ffb0b0')
for (x, y) in [(-0.28, -0.6), (0.28, -0.6), (-0.28, 0.6), (0.28, 0.6)]: m.box(x, y, 0, 0.18, 0.18, 0.7, W)
m = Model('goat'); m.box(0, 0, 0.5, 0.45, 1.0, 0.5, '#efe9dc'); m.box(0, -0.6, 0.8, 0.3, 0.4, 0.4, '#efe9dc'); m.box(0, -0.6, 1.2, 0.36, 0.1, 0.25, '#8a8070', taper=(1.6, 1)); m.box(0, -0.8, 0.66, 0.1, 0.1, 0.2, '#d8d0bc')
for (x, y) in [(-0.15, -0.35), (0.15, -0.35), (-0.15, 0.35), (0.15, 0.35)]: m.box(x, y, 0, 0.1, 0.1, 0.5, '#d8d0bc')
m = Model('snowman'); m.sph(0, 0, 0.7, 0.75, W); m.sph(0, 0, 1.7, 0.55, W); m.sph(0, 0, 2.45, 0.4, W); m.cyl(0, -0.5, 2.45, 0.07, 0.4, '#ff7a1a', seg=5, r2=0.01, axis='y')
m.cyl(0, 0, 2.75, 0.42, 0.06, K, seg=8); m.cyl(0, 0, 2.8, 0.28, 0.4, K, seg=8); m.box(0.75, 0, 1.8, 0.9, 0.06, 0.06, WOOD, rz=0); m.box(-0.75, 0, 1.9, 0.9, 0.06, 0.06, WOOD); m.box(0, 0, 2.1, 0.7, 0.7, 0.12, RED)
m = Model('rock'); m.ico(0, 0, 0.5, 1.0, '#9a958c', scale=(1.2, 1.0, 0.7)); m.ico(0.8, 0.4, 0.3, 0.6, '#b0aa9e')
m = Model('asteroid'); m.ico(0, 0, 0, 1.0, '#8a7f9a', scale=(1.2, 1.0, 0.8)); m.ico(0.7, 0.3, 0.3, 0.6, '#a093b0'); m.ico(-0.6, -0.4, -0.2, 0.5, '#756a86')
m = Model('crater'); m.cyl(0, 0, 0, 1.0, 0.14, '#9a9aa6', seg=12, r2=0.8); m.cyl(0, 0, 0.1, 0.78, 0.05, '#6e6e7c', seg=12)
m = Model('arrow')      # the big green way-to-go arrow, pointing at +Y (the game turns it)
m.box(0, -0.5, 0, 0.9, 1.6, 0.4, '#4be03a'); m.cyl(0, 0.9, 0, 1.3, 0.4, '#4be03a', seg=3, axis='z');
m = Model('blackhole'); m.cyl(0, 0, 0, 1.0, 0.04, '#120818', seg=20); m.cyl(0, 0, -0.01, 1.35, 0.03, '#b04ae8', 'glow', seg=20); m.cyl(0, 0, -0.02, 1.7, 0.02, '#ff9a2a', 'glow', seg=20)

m = Model('falls')      # Cedar Cliff Falls: a stone dam with the creek pouring over it (water flows toward -Y)
m.box(0, 0, 0, 16, 3, 3.2, '#9a958c'); m.box(-9.5, 0, 0, 4, 5, 4.2, '#8a857c'); m.box(9.5, 0, 0, 4, 5, 4.2, '#8a857c')
m.box(0, -1.7, 0, 12, 0.5, 3.3, '#bfe8ff', taper=(1, 1), shift=(0, -0.8)); m.box(0, 0, 3.2, 12, 3.1, 0.12, '#7fd0ff')
for i in range(5): m.box(-4.4 + i*2.2, -2.3, 0, 0.5, 0.2, 3.0, '#ffffff', shift=(0, -0.3))
for (x, y) in [(-4, -3.6), (0, -4), (3.5, -3.4)]: m.sph(x, y, 0.2, 0.9, '#ffffff', scale=(1.4, 1, 0.5), seg=6)
m = Model('mound'); m.halfdome(0, 0, 0, 1, '#5cb04a', seg=10, scale=(1, 1, 0.45))
m = Model('zone')       # the glowing drop-off ring
for i in range(16):
    a = i*math.pi/8; m.box(math.cos(a), math.sin(a), 0, 0.4, 0.09, 0.22, '#5dff6a', 'glow', rz=math.degrees(a) + 90)

# ------------------------------------------------------------------ townspeople and animals (the family uses the shared models)
def person(name, shirt, pants, hair, skin=SKIN, h=1.0, tint=False, hat=None, extra=None):
    m = Model(name)
    for sx in (-1, 1):
        m.box(sx*0.13, 0, 0, 0.2, 0.24, 0.72, pants); m.box(sx*0.13, -0.05, 0, 0.22, 0.36, 0.12, '#33363e')
        m.box(sx*0.36, 0, 0.82, 0.14, 0.16, 0.56, shirt, 'tint' if tint else 'flat', shift=(sx*0.1, 0)); m.sph(sx*0.46, 0, 0.8, 0.09, skin, seg=6)
    m.box(0, 0, 0.7, 0.56, 0.32, 0.7, shirt, 'tint' if tint else 'flat', taper=(0.9, 0.9))
    m.sph(0, 0, 1.72, 0.34, skin); m.sph(0, 0.05, 1.82, 0.35, hair, scale=(1, 1, 0.8))
    m.sph(-0.12, -0.31, 1.74, 0.045, K, seg=5); m.sph(0.12, -0.31, 1.74, 0.045, K, seg=5); m.box(0, -0.33, 1.58, 0.14, 0.03, 0.035, '#a8463a')
    if hat: m.cyl(0, 0, 1.95, 0.36, 0.16, hat, seg=8); m.box(0, -0.36, 1.95, 0.5, 0.36, 0.05, hat)
    if extra: extra(m)
    return m
person('person', '#ffffff', '#3d4a66', '#5a3a22', tint=True)
person('person2', '#ffffff', '#6a5a4a', '#e2c060', skin='#c98e62', tint=True)
person('coach', '#ffc61a', '#2a2e3a', '#3a2616', hat='#2a4a9a', extra=lambda m: (m.box(0.5, -0.12, 0.8, 0.3, 0.04, 0.4, '#b8823a'), m.sph(0, -0.2, 1.3, 0.06, '#d9dde3', seg=5)))
person('grandma', '#b98ad8', '#b98ad8', '#d9d9e0', extra=lambda m: (m.box(0, 0, 0.3, 0.62, 0.4, 0.45, '#b98ad8', taper=(0.8, 0.8)), m.sph(0, 0.1, 2.05, 0.2, '#d9d9e0', seg=6),
        m.box(0.62, 0, 0.5, 0.3, 0.16, 0.34, '#8a4ad8'), m.box(-0.75, 0, 0, 0.4, 0.24, 0.7, '#ff7ab0'), m.box(-0.75, 0, 0.7, 0.06, 0.06, 0.4, DG),
        m.box(-0.12, -0.33, 1.73, 0.14, 0.02, 0.12, '#8a4ad8'), m.box(0.12, -0.33, 1.73, 0.14, 0.02, 0.12, '#8a4ad8')))
person('pizzaguy', '#d8402e', '#3d4a66', '#4a2c16', hat='#d8402e', extra=lambda m: [m.box(0, -0.42, 0.85 + i*0.09, 0.6, 0.6, 0.07, '#f4f0e6' if i % 2 else '#e8dcc0') for i in range(4)])
m = Model('alien')      # the friendly little green alien kid
for sx in (-1, 1):
    m.box(sx*0.1, 0, 0, 0.16, 0.2, 0.4, '#3a5ac8'); m.box(sx*0.3, 0, 0.5, 0.12, 0.14, 0.4, '#3a78e8', shift=(sx*0.08, 0)); m.sph(sx*0.38, 0, 0.48, 0.08, '#7ad36a', seg=6)
    m.cyl(sx*0.16, 0, 1.5, 0.025, 0.3, '#7ad36a', seg=4); m.sph(sx*0.16, 0, 1.82, 0.07, '#b8f08a', seg=5); m.box(sx*0.42, 0, 1.15, 0.26, 0.06, 0.16, '#7ad36a', taper=(0.3, 1))
    m.sph(sx*0.14, -0.3, 1.22, 0.1, W, seg=6); m.sph(sx*0.14, -0.38, 1.22, 0.055, K, seg=5)
m.box(0, 0, 0.4, 0.46, 0.3, 0.5, '#3a78e8', taper=(0.9, 0.9)); m.sph(0, 0, 1.2, 0.38, '#7ad36a'); m.box(0, 0.22, 0.45, 0.4, 0.2, 0.42, '#ff9a2a'); m.box(0, -0.36, 1.04, 0.16, 0.03, 0.04, '#2a6e2a')
m = Model('dog')        # the scruffy family dog
m.sph(0, 0.1, 0.5, 0.36, '#3a3a40', scale=(0.9, 1.5, 0.9)); m.sph(0, -0.5, 0.82, 0.3, '#3a3a40'); m.box(0, -0.78, 0.72, 0.2, 0.24, 0.16, '#55555c'); m.sph(0, -0.9, 0.82, 0.06, K, seg=5)
for sx in (-1, 1):
    m.box(sx*0.24, -0.45, 0.9, 0.1, 0.16, 0.26, '#2a2a30', rz=sx*10); m.sph(sx*0.12, -0.74, 0.92, 0.045, W, seg=5)
    for y in (-0.25, 0.45): m.box(sx*0.18, y, 0, 0.13, 0.13, 0.4, '#3a3a40')
m.box(0, 0.7, 0.6, 0.1, 0.1, 0.4, '#3a3a40', rx=-35); m.cyl(0, -0.32, 0.66, 0.24, 0.07, RED, seg=8, axis='y'); m.sph(0, -0.62, 0.66, 0.05, '#ffb0c0', scale=(1, 1, 1.6), seg=5)

# ================================================================== write the files
out = os.path.normpath(os.path.join(HERE, '..', 'models'))
os.makedirs(out, exist_ok=True)
info = {}
total = 0
for name in Model.order:
    md = Model.all[name]; md.build(); total += md.tris
    d = {'size': [round(md.hi[0] - md.lo[0], 2), round(md.hi[2] - md.lo[2], 2), round(md.hi[1] - md.lo[1], 2)], 'top': round(md.hi[2], 2)}
    if md.wheels: d['wheels'] = [[round(x, 2), round(r, 2), round(-y, 2), round(w, 2)] for (x, y, r, w) in md.wheels]
    d.update(md.info); info[name] = d
print('MODELS', len(Model.order), 'TRIANGLES', total)
glb = os.path.join(out, 'kit.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_colors=True, export_yup=True, export_apply=True, export_materials='EXPORT',
                          export_normals=True, export_texcoords=True, export_animations=False, export_cameras=False, export_lights=False)
with open(os.path.join(out, 'kit-info.js'), 'w') as f:
    f.write('// written by tools/build_models.py: size, wheel places and seats of each Blender model (in game axes: x across, y up, z front)\n')
    f.write('window.LT = window.LT || {}; LT.KITINFO = ' + json.dumps(info, separators=(',', ':')) + ';\n')
with open(os.path.join(out, 'pack.js'), 'w') as f:
    f.write('// written by tools/build_models.py: kit.glb as text, used only when the game is opened straight from the disk\n')
    f.write('window.LT = window.LT || {}; LT.KITPACK = "' + base64.b64encode(open(glb, 'rb').read()).decode() + '";\n')
print('wrote', glb, os.path.getsize(glb))

# ---- optional pictures of everything, to look the models over:  blender -b --python tools/build_models.py -- preview <folder>
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if len(argv) >= 2 and argv[0] == 'preview':
    from mathutils import Vector
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.resolution_x = 1500; sc.render.resolution_y = 1000
    pm = bpy.data.materials.new('preview'); pm.use_nodes = True; nt = pm.node_tree
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    nt.links.new(ca.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    bpy.context.view_layer.material_override = pm
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.85, 1, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 1.6
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'
    names = Model.order; per = 15; page = 0
    for ob in sc.objects:
        if ob.type == 'MESH': ob.hide_render = True
    for i in range(0, len(names), per):
        grp = names[i:i + per]; x = 0; row = 0; rowh = 0; maxx = 0; y = 0
        for k, n in enumerate(grp):
            md = Model.all[n]; w = max(md.hi[0] - md.lo[0], 2); d = max(md.hi[1] - md.lo[1], 2)
            if k % 5 == 0 and k: y -= rowh + 3; x = 0; rowh = 0
            md.ob.location = (x - md.lo[0], y - md.hi[1], -md.lo[2]); md.ob.hide_render = False
            x += w + 2.5; rowh = max(rowh, d + (md.hi[2] - md.lo[2])*0.5); maxx = max(maxx, x)
        cx, cy = maxx/2, (y - rowh)/2
        cam.location = Vector((cx + 60, cy - 90, 80));
        direction = Vector((cx, cy, 2)) - cam.location; cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        cam.data.ortho_scale = max(maxx, (-(y - rowh))*1.5) * 1.15 + 6
        sc.render.filepath = os.path.join(argv[1], 'kit-%02d.png' % page); bpy.ops.render.render(write_still=True)
        print('PAGE', page, grp)
        for n in grp: Model.all[n].ob.hide_render = True
        page += 1
