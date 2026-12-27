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
import atlas_layout as AL

Y, K, W, GY, DG, RED, GLASS = '#ffc61a', '#1d1d24', '#f4f4f0', '#9aa0aa', '#4a4f5a', '#d8402e', '#2b3a55'
WOOD, HAY, GREEN, DKGREEN, SKIN = '#8a5a34', '#e2b84a', '#4caf3a', '#2f7d32', '#f0c39a'

# ------------------------------------------------------------------ vehicles
def car(name, L, Wd, h1, c0, c1, h2, paint='paint', pc='#ffffff', z0=0.32, wheels=None, wr=0.38, taper=(0.9, 0.86), lights=True, side='carside'):
    """A chunky car: a lower body L long, a cabin from y=c0 to y=c1 that is h2 tall. Front is -Y."""
    m = Model(name)
    m.box(0, 0, z0, Wd, L, h1, pc, paint, t=side, tf='x', nomir=(side != 'busside'))   # door lines, handles and wheel arches on the sides
    cl = c1 - c0; cy = (c0 + c1)/2
    m.box(0, cy, z0 + h1, Wd*0.96, cl, h2, pc, paint, taper=taper)
    gz = z0 + h1 + h2*0.12; gh = h2*0.62
    m.box(0, cy, gz, Wd*0.98, cl*0.8, gh, '#c8d8f0', taper=(0.93, 0.9), t='carglass', tf='x')      # side glass band
    m.box(0, cy, gz, Wd*0.8, cl*1.0, gh, '#c8d8f0', taper=(0.9, 0.9), t='carglass', tf='y')        # front and back glass
    m.box(0, -L/2, z0 - 0.04, Wd*1.02, 0.22, 0.26, '#e4e8ee', t='chrome'); m.box(0, L/2, z0 - 0.04, Wd*1.02, 0.22, 0.26, '#e4e8ee', t='chrome')
    if lights:
        for sx in (-1, 1):
            m.box(sx*Wd*0.34, -L/2 - 0.02, z0 + h1*0.42, Wd*0.22, 0.08, 0.26, '#ffffff', 'glow', t='headlight', tf='y')
            m.box(sx*Wd*0.36, L/2 + 0.02, z0 + h1*0.46, Wd*0.2, 0.06, 0.24, '#ffffff', t='taillight', tf='y')
        m.box(0, -L/2 - 0.02, z0 + h1*0.3, Wd*0.4, 0.06, h1*0.45, '#ffffff', t='grille', tf='y')
        m.box(0, L/2 + 0.02, z0 + h1*0.3, 0.52, 0.05, 0.26, '#ffffff', t='plate', tf='y')
    wy = L*0.31
    for (x, y) in (wheels or [(-1, -wy), (1, -wy), (-1, wy), (1, wy)]):
        m.wheel(x*(Wd/2 - 0.06) if abs(x) == 1 else x, y, wr)
    return m

def van():
    m = Model('van')
    m.box(0, 0, 0.34, 2.0, 4.7, 0.78, W, 'paint', t='vanside', tf='x', nomir=True)   # lower body with its door lines
    m.box(0, -1.85, 1.12, 1.9, 1.0, 0.12, W, 'paint', taper=(0.96, 0.8))  # hood bump
    m.box(0, 0.55, 1.86, 1.84, 3.3, 0.12, W, 'paint')                     # roof
    for sx in (-1, 1):
        for y in (-1.05, 0.05, 1.1, 2.15):
            m.box(sx*0.87, y, 1.12, 0.1, 0.12, 0.76, W, 'paint')
        m.box(sx*0.9, 0.55, 1.14, 0.03, 3.2, 0.72, '#9fd0ff', 'glass')
        m.box(sx*1.08, -1.2, 1.15, 0.2, 0.1, 0.16, W, 'paint')            # mirrors
        m.box(sx*1.005, 0.2, 0.66, 0.02, 4.4, 0.3, '#ffffff', t='checker', tf='x')   # the taxi's checkered stripe
        m.box(sx*0.62, -2.37, 0.7, 0.46, 0.08, 0.3, '#ffffff', 'glow', t='headlight', tf='y')
        m.box(sx*0.72, 2.37, 0.76, 0.34, 0.06, 0.34, '#ffffff', t='taillight', tf='y')
        m.box(sx*0.7, -2.4, 0.42, 0.2, 0.06, 0.12, '#ffb020', 'glow')
    m.box(0, -1.1, 1.14, 1.66, 0.04, 0.72, '#9fd0ff', 'glass'); m.box(0, 2.2, 1.14, 1.66, 0.04, 0.72, '#9fd0ff', 'glass')
    m.box(0, -2.36, 0.5, 0.8, 0.06, 0.36, '#ffffff', t='grille', tf='y')  # grille
    m.box(0, -2.38, 0.28, 2.04, 0.2, 0.22, '#e4e8ee', t='chrome'); m.box(0, 2.38, 0.28, 2.04, 0.2, 0.22, '#e4e8ee', t='chrome')
    m.box(0, 2.365, 0.56, 0.6, 0.05, 0.3, '#ffffff', t='plate', tf='y')
    m.box(0, -0.1, 1.12, 1.5, 0.5, 0.5, DG, t='vent', tf='y'); m.box(0, 0.95, 1.12, 1.6, 0.4, 0.45, DG, t='cloth', ts=1)   # dash and seat backs seen through the glass
    m.box(0, -0.35, 1.98, 0.56, 0.26, 0.2, '#ffffff', 'glow', t='taxi', tf='y', t2='lamp')   # the taxi light
    m.box(0, -0.35, 1.96, 0.66, 0.34, 0.04, K)
    for (x, y) in [(-0.93, -1.5), (0.93, -1.5), (-0.93, 1.5), (0.93, 1.5)]: m.wheel(x, y, 0.4)
    m.info['seats'] = [[0.42, 0.72, -0.42], [-0.42, 0.72, -0.42], [0.45, 0.72, 0.62], [-0.45, 0.72, 0.62], [0, 0.72, 0.62], [0.45, 0.72, 1.6], [-0.45, 0.72, 1.6]]
    m.info['roof'] = 1.98
van()

m = Model('wheel')
m.cyl(0, 0, 0, 0.4, 0.3, '#ffffff', seg=12, axis='x', t='tire', tf='x', t2='tread'); m.cyl(0, 0, 0, 0.25, 0.32, '#ffffff', 'tint', seg=10, axis='x', t='hub', tf='x')

m = Model('van-spoiler')
m.box(0, 2.3, 1.98, 1.9, 0.4, 0.06, K); m.box(-0.8, 2.3, 1.86, 0.08, 0.3, 0.14, K); m.box(0.8, 2.3, 1.86, 0.08, 0.3, 0.14, K)
m = Model('van-scoop')
m.box(0, -1.8, 1.2, 0.7, 0.8, 0.26, '#8a909c', taper=(0.9, 0.8), t='metal', ts=1); m.box(0, -2.2, 1.24, 0.56, 0.06, 0.18, '#ffffff', t='vent', tf='y')
for i in range(3): m.cyl(-0.2 + i*0.2, -1.75, 1.46, 0.07, 0.12, RED, seg=6)
m = Model('van-wings')
for sx in (-1, 1):
    m.box(sx*1.9, 0.3, 1.0, 1.8, 0.9, 0.07, W, 'paint', shift=(0, 0.35), t='metal', tf='z', ts=1.2); m.box(sx*2.75, 0.5, 1.0, 0.08, 0.6, 0.4, K)
m = Model('van-bubble')
m.sph(0, -2.55, 0.6, 0.55, '#bfe8ff', 'dome', scale=(2.0, 0.7, 0.9))
for sx in (-1, 1): m.sph(sx*0.75, -2.5, 0.75, 0.2, '#e6f7ff', 'dome')
m = Model('van-hover')
for (x, y) in [(-0.9, -1.5), (0.9, -1.5), (-0.9, 1.5), (0.9, 1.5)]:
    m.cyl(x, y, 0.16, 0.42, 0.16, '#8a909c', seg=10, t='metal', ts=1); m.cyl(x, y, 0.06, 0.36, 0.1, '#4fd8ff', 'glow', seg=10)
m = Model('van-rockets')
for sx in (-1, 1):
    m.cyl(sx*1.22, 1.6, 0.85, 0.3, 1.5, '#dfe2e8', seg=8, axis='y', t='metal', ts=1.5); m.cyl(sx*1.22, 0.75, 0.85, 0.3, 0.3, RED, seg=8, axis='y', r2=0.05)
    m.cyl(sx*1.22, 2.4, 0.85, 0.24, 0.2, '#ff9a2a', 'glow', seg=8, axis='y')
    m.box(sx*1.25, 1.9, 1.1, 0.06, 0.7, 0.55, RED, shift=(0, 0.3))
m.halfdome(0, 0.5, 1.94, 0.75, '#bfe8ff', 'dome', scale=(1, 1.6, 0.6))

# other vehicles the family can unlock
m = car('pickup', 5.0, 2.05, 0.8, -1.0, 0.5, 0.78, z0=0.5, wr=0.5)
m.box(0, 1.55, 1.3, 1.9, 1.7, 0.06, '#9aa0aa', t='corrugated', tf='z'); m.box(0, 2.42, 1.3, 2.0, 0.1, 0.3, '#ffffff', 'paint')
for sx in (-1, 1): m.box(sx*0.98, 1.55, 1.3, 0.1, 1.9, 0.3, '#ffffff', 'paint')
m = car('wagon', 4.9, 1.95, 0.72, -0.9, 2.3, 0.72, taper=(0.9, 0.92))
for sx in (-1, 1): m.box(sx*0.985, 0.2, 0.55, 0.03, 3.6, 0.36, '#b07a48', t='planks', tf='x', ts=1.2)
m.box(0, 0.7, 1.78, 1.3, 2.2, 0.06, GY, t='chrome')
m = car('icecream', 5.0, 2.1, 0.7, -1.5, 2.45, 1.6, taper=(0.98, 0.97), z0=0.4, wr=0.42)
m.cyl(0, 0.6, 2.7, 0.5, 0.9, '#e2a85a', seg=8, r2=0.12, t='cloth', ts=1.2)
m.sph(0, 0.6, 3.3, 0.55, '#ff8fc0'); m.sph(0, 0.6, 3.8, 0.4, '#fff3d6'); m.sph(0, 0.6, 4.15, 0.14, RED)
for sx in (-1, 1): m.box(sx*1.06, 0.7, 1.3, 0.04, 1.6, 0.7, '#ffffff', t='win-shop', tf='x'); m.box(sx*1.2, 0.7, 2.05, 0.4, 1.8, 0.05, '#ff8fc0', t='awning', ts=1.8)
m = Model('golfcart')
m.box(0, 0, 0.3, 1.3, 2.5, 0.35, '#ffffff', 'paint'); m.box(0, -0.9, 0.65, 1.2, 0.6, 0.35, '#ffffff', 'paint', taper=(0.9, 0.7))
m.box(0, 0.25, 0.65, 1.15, 0.5, 0.2, '#efe6d0', t='cloth', ts=1); m.box(0, 0.55, 0.65, 1.15, 0.14, 0.6, '#efe6d0', t='cloth', ts=1)
for sx in (-1, 1):
    for y in (-0.55, 0.9): m.box(sx*0.58, y, 0.65, 0.06, 0.06, 1.25, DG)
    m.box(sx*0.36, -1.26, 0.5, 0.26, 0.04, 0.2, '#ffffff', 'glow', t='headlight', tf='y')
m.box(0, 0.15, 1.9, 1.35, 1.9, 0.08, '#efe6d0', t='awning', tf='z', ts=1.9); m.box(0, 1.1, 0.65, 1.0, 0.4, 0.5, '#8a909c', t='crate')
for (x, y) in [(-0.62, -0.85), (0.62, -0.85), (-0.62, 0.85), (0.62, 0.85)]: m.wheel(x, y, 0.28, 0.2)
m.info['seats'] = [[0.3, 0.55, 0.15], [-0.3, 0.55, 0.15]]; m.info['open'] = 1
m = Model('cruiser')    # Uncle Courtnee's junkyard space cruiser: hovers, mismatched panels, brown stripe
m.sph(0, 0, 0.95, 1.0, '#b4c0cc', scale=(1.15, 2.3, 0.62), t='metal', ts=2.4); m.halfdome(0, -0.5, 1.2, 0.8, '#bfe8ff', 'dome', scale=(1, 1.2, 0.8))
m.box(0, 0.2, 1.42, 0.5, 2.6, 0.08, '#8a5a34', t='planks', ts=1.3); m.box(0.6, 0.9, 1.25, 0.6, 0.7, 0.06, '#d89a4a', rz=20, t='panel', tf='z'); m.box(-0.7, -0.2, 1.0, 0.5, 0.6, 0.3, '#6d8a9c', t='panel')
for sx in (-1, 1):
    m.cyl(sx*1.25, 1.2, 0.9, 0.34, 1.6, '#8a909c', seg=8, axis='y', t='metal', ts=1.6); m.cyl(sx*1.25, 2.05, 0.9, 0.26, 0.14, '#4fd8ff', 'glow', seg=8, axis='y')
    m.box(sx*1.15, 0.2, 0.85, 0.5, 0.5, 0.1, '#8a8f98'); m.cyl(sx*0.6, -2.2, 0.9, 0.16, 0.1, '#ffffff', 'glow', seg=8, axis='y', t='headlight', tf='y')
m.cyl(0, 0, 0.2, 0.9, 0.12, '#4fd8ff', 'glow', seg=10)
m.info['hover'] = 1

# traffic
car('car', 3.9, 1.8, 0.62, -0.6, 1.3, 0.62)
m = car('delvan', 5.2, 2.05, 0.8, -1.7, 2.55, 1.25, taper=(0.97, 0.97), z0=0.4, wr=0.42)
m = car('sheriff', 4.4, 1.9, 0.66, -0.5, 1.4, 0.6, paint='flat', pc='#f2f2f2')
m.box(0, 0.45, 1.64, 1.0, 0.24, 0.12, '#3a6cff', 'glow'); m.box(0.3, 0.45, 1.64, 0.4, 0.26, 0.13, RED, 'glow')
m.box(0, -1.45, 0.99, 1.92, 1.4, 0.02, K); m.box(0, 1.9, 0.99, 1.92, 0.6, 0.02, K)
m = car('bus', 8.4, 2.4, 1.0, -3.0, 4.15, 1.4, paint='flat', pc='#ffb81c', taper=(0.97, 0.99), z0=0.5, wr=0.5,
        wheels=[(-1, -2.6), (1, -2.6), (-1, 2.4), (1, 2.4)], side='busside')
m.box(0, -4.25, 0.9, 2.0, 0.1, 0.5, '#ffffff', t='grille', tf='y')
m.box(1.3, -2.2, 1.8, 0.5, 0.06, 0.5, RED)
m = Model('tractor')
m.box(0, -0.6, 0.9, 1.0, 2.2, 0.8, '#3fb04c', t='metal', ts=1.6); m.box(0, 0.9, 0.9, 1.5, 1.4, 0.5, '#3fb04c', t='metal', ts=1.6)
m.box(0, 0.9, 1.4, 1.4, 1.3, 1.2, '#c8d8f0', taper=(0.9, 0.9), t='carglass'); m.box(0, 0.9, 2.6, 1.5, 1.4, 0.1, '#2f9e3c')
m.cyl(0.35, -1.2, 1.7, 0.08, 0.9, DG, seg=6); m.box(0, -1.72, 1.0, 0.8, 0.06, 0.5, '#ffffff', t='grille', tf='y')
for sx in (-1, 1): m.box(sx*0.3, -1.74, 1.3, 0.22, 0.06, 0.22, '#ffffff', 'glow', t='headlight', tf='y')
m.wheel(-0.8, -1.2, 0.5, 0.3); m.wheel(0.8, -1.2, 0.5, 0.3); m.wheel(-1.0, 0.9, 0.95, 0.5); m.wheel(1.0, 0.9, 0.95, 0.5)
m.info['rim'] = '#ffd23a'
m = Model('combine')
m.box(0, 0.6, 1.2, 3.0, 5.0, 2.2, '#d8382e', t='metal', ts=2.6); m.box(0, -1.3, 3.4, 2.2, 1.8, 1.5, '#c8d8f0', taper=(0.9, 0.85), t='carglass'); m.box(0, -1.3, 4.9, 2.4, 2.0, 0.12, '#c8281e')
m.box(0, -3.6, 0.3, 7.0, 1.6, 0.7, '#c8281e', taper=(1, 0.5)); m.cyl(0, -4.1, 0.9, 0.6, 6.8, '#ffd23a', seg=8, axis='x', t='corrugated', tf='yz')
m.box(0, -2.4, 0.9, 1.6, 1.6, 0.9, DG, rx=-20); m.cyl(1.2, 2.5, 3.6, 0.25, 3.4, '#c8281e', seg=6, axis='y')
m.wheel(-1.7, -0.9, 1.05, 0.7); m.wheel(1.7, -0.9, 1.05, 0.7); m.wheel(-1.3, 2.4, 0.6, 0.4); m.wheel(1.3, 2.4, 0.6, 0.4)
m.info['rim'] = '#ffd23a'
m = Model('haywagon')   # a small tractor pulling a wagon of bales
m.box(0, -3.3, 0.8, 0.9, 1.8, 0.7, '#4a88d8', t='metal', ts=1.8); m.box(0, -2.3, 0.8, 1.3, 1.0, 1.5, '#c8d8f0', taper=(0.9, 0.9), t='carglass'); m.box(0, -2.3, 2.3, 1.4, 1.1, 0.1, '#3a78c8')
m.box(0, -1.6, 0.8, 0.15, 0.8, 0.12, DG); m.box(0, 1.2, 0.85, 2.3, 4.6, 0.2, '#a87040', t='planks', ts=2.3)
for iy in range(3):
    for ix in range(2):
        m.box(-0.55 + ix*1.1, -0.3 + iy*1.5, 1.05, 1.05, 1.4, 0.75, '#f0c858', t='hay', ts=1.4)
    m.box(0, -0.3 + iy*1.5, 1.8, 1.1, 1.4, 0.7, '#e4b848', t='hay', ts=1.4)
m.box(0, -1.05, 1.05, 2.3, 0.1, 1.5, '#a87040', t='planks', ts=2.3)
m.wheel(-0.7, -3.8, 0.4, 0.25); m.wheel(0.7, -3.8, 0.4, 0.25); m.wheel(-0.85, -2.4, 0.75, 0.4); m.wheel(0.85, -2.4, 0.75, 0.4)
m.wheel(-1.05, 0.2, 0.45, 0.3); m.wheel(1.05, 0.2, 0.45, 0.3); m.wheel(-1.05, 2.6, 0.45, 0.3); m.wheel(1.05, 2.6, 0.45, 0.3)
m = Model('saucer')     # silly spaceship traffic
m.sph(0, 0, 0.9, 1.0, '#ffffff', 'paint', scale=(2.0, 2.0, 0.45), t='metal', ts=2); m.halfdome(0, 0, 1.05, 0.9, '#bfe8ff', 'dome', scale=(1, 1, 0.9))
for i in range(6):
    a = i*math.pi/3; m.sph(1.6*math.cos(a), 1.6*math.sin(a), 0.75, 0.2, '#ffe14a', 'glow', seg=6)
m.cyl(0, 0, 0.35, 0.8, 0.15, '#4fd8ff', 'glow', seg=10); m.sph(0, 0.1, 1.35, 0.4, '#7ad36a'); m.sph(-0.14, -0.2, 1.45, 0.1, K, seg=6); m.sph(0.14, -0.2, 1.45, 0.1, K, seg=6)
m.info['hover'] = 1
m = Model('bike')       # a bike rider on the trail
m.cyl(0, -0.55, 0.36, 0.36, 0.06, '#ffffff', seg=10, axis='x', t='tire', tf='x', t2='tread'); m.cyl(0, 0.55, 0.36, 0.36, 0.06, '#ffffff', seg=10, axis='x', t='tire', tf='x', t2='tread')
m.box(0, 0, 0.6, 0.06, 1.0, 0.08, RED); m.box(0, 0.2, 0.6, 0.06, 0.08, 0.4, RED); m.box(0, -0.5, 0.4, 0.06, 0.08, 0.75, RED, rx=-12)
m.box(0, -0.6, 1.12, 0.5, 0.06, 0.06, DG); m.box(0, 0.25, 1.0, 0.2, 0.3, 0.06, K)
m.box(0, 0.1, 1.05, 0.34, 0.26, 0.6, '#ffffff', 'tint', rx=-25, t='cloth', ts=0.5); m.sph(0, -0.2, 1.85, 0.2, SKIN); m.halfdome(0, -0.2, 1.88, 0.22, '#3a78c8')
for sx in (-1, 1): m.box(sx*0.12, 0.05, 0.5, 0.11, 0.14, 0.6, '#34415e'); m.box(sx*0.2, -0.3, 1.25, 0.08, 0.5, 0.08, SKIN, rx=30)

# things that go on the roof
m = Model('roof-box'); m.box(0, 0.6, 0.06, 1.2, 2.2, 0.4, '#4a505c', taper=(0.85, 0.85), t='metal', ts=2.2); m.box(0, 0.6, 0, 1.3, 0.08, 0.06, GY); m.box(0, 1.4, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-kayak'); m.sph(0, 0.5, 0.3, 0.4, RED, scale=(0.9, 4.2, 0.6)); m.sph(0, 0.5, 0.42, 0.25, K, scale=(1, 2, 0.4)); m.box(0, 0.5, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-duck'); m.sph(0, 0.6, 0.65, 0.7, '#ffd92a', scale=(1, 1.25, 0.9)); m.sph(0, 0.0, 1.35, 0.45, '#ffd92a'); m.box(0, -0.5, 1.2, 0.36, 0.4, 0.12, '#ff8a1a', taper=(0.7, 0.8))
m.sph(-0.2, -0.36, 1.48, 0.07, K, seg=6); m.sph(0.2, -0.36, 1.48, 0.07, K, seg=6); m.box(0, 1.45, 0.75, 0.3, 0.4, 0.3, '#ffd92a', rx=30)
m = Model('roof-antlers')
for sx in (-1, 1):
    m.box(sx*0.5, 0.2, 0, 0.14, 0.14, 0.9, '#7a4a22', shift=(sx*0.25, 0)); m.box(sx*0.85, 0.2, 0.55, 0.12, 0.12, 0.5, '#7a4a22', shift=(sx*0.2, 0)); m.box(sx*0.45, 0.2, 0.5, 0.12, 0.12, 0.45, '#7a4a22', shift=(-sx*0.2, 0))
m.sph(0, -2.5, -0.9, 0.22, RED)
m = Model('roof-pizza'); m.box(0, 0.4, 0, 1.2, 0.1, 0.06, GY); m.box(0, 0.4, 0.1, 1.6, 0.16, 1.3, '#ffffff', taper=(0.05, 1), t='pizza', tf='y'); m.box(0, 0.4, 0.1, 1.7, 0.2, 0.2, '#c8843a')
for (x, z) in [(-0.3, 0.45), (0.3, 0.5), (0, 0.85)]: m.cyl(x, 0.4, z, 0.14, 0.22, RED, seg=8, axis='y')
m = Model('roof-surf'); m.sph(0, 0.5, 0.14, 0.4, '#f6f0d8', scale=(1.2, 4.6, 0.18)); m.box(0, 0.5, 0.16, 0.16, 3.2, 0.06, '#2aa0e0'); m.box(0, 0.5, 0, 1.3, 0.08, 0.06, GY)
m = Model('roof-dish'); m.cyl(0, 0.5, 0, 0.1, 0.5, DG, seg=6); m.halfdome(0, 0.5, 0.95, 0.75, '#d5d9e0', scale=(1, 1, 0.45)); m.cyl(0, 0.5, 0.55, 0.04, 0.8, RED, seg=5)
m = Model('roof-tree'); m.cyl(0, 2.0, 0.3, 0.1, 0.5, WOOD, seg=6, axis='y')
for i in range(4): m.cyl(0, 1.45 - i*0.75, 0.3, 0.55 - i*0.1, 0.9, DKGREEN, seg=7, r2=0.06, axis='y')
m.sph(0, -1.3, 0.3, 0.14, '#ffd23a', seg=6)

# ------------------------------------------------------------------ buildings (front door faces -Y)
BRICK, TRIM, STONE = '#ffffff', '#f4f0e6', '#d9d4c8'
def windows(m, w, y, z, n, ww=1.1, wh=1.4, t='win-house', x0=0):
    """a row of n windows on a front wall w wide"""
    for i in range(n):
        m.box(x0 - w/2 + (i + 0.5)*w/n, y, z, ww, 0.14, wh, '#ffffff', t=t, tf='y')
def sidewin(m, x, y, z, ww, wh, t='win-house'):
    m.box(x, y, z, 0.14, ww, wh, '#ffffff', t=t, tf='x')
def door(m, x, y, w, h, color='#ffffff', t='door-wood', z=0):
    m.box(x, y, z, w, 0.14, h, color, t=t, tf='y')

m = Model('house')
m.box(0, 0, 0, 9, 8, 5, '#ffffff', 'siding', uvs=3); m.gable(0, 0, 5, 10, 9, 3, '#ffffff', 'roof', uvs=4)
m.box(0, 0, 0, 9.06, 8.06, 0.5, '#b8b2a6', t='stone', ts=2.2)                # foundation
door(m, 0, -4.05, 1.3, 2.4, '#c8523a'); windows(m, 9, -4.02, 1.4, 2, 1.4, 1.5)
for sx in (-1, 1): sidewin(m, sx*4.5, 0, 1.5, 1.4, 1.5)
m.box(2.5, 1, 6, 0.9, 0.9, 2.6, '#d07050', t='bricks', ts=1.3)
m.box(0, -4.6, 0, 2.4, 1.2, 0.3, '#d8d4cc', t='concrete', ts=2.4)
m = Model('farmhouse')
m.box(0, 0, 0, 11, 8, 5.6, W, 'siding', uvs=3); m.gable(0, 0, 5.6, 12, 9, 3.4, '#ffffff', 'roof', ridge='x')
m.box(-3, -5.2, 0, 5, 2.6, 0.3, '#c8a878', t='planks', ts=2.6); m.box(-3, -5.2, 2.9, 5.4, 3, 0.2, '#8a909c', t='corrugated', tf='z', ts=3)
for x in (-5.3, -0.7): m.box(x, -6.3, 0.3, 0.2, 0.2, 2.6, W)
door(m, -3, -4.05, 1.3, 2.3, RED, z=0.3); windows(m, 11, -4.02, 3.6, 3, 1.3, 1.4); windows(m, 2, -4.02, 1.2, 1, 1.4, 1.5, x0=2.8)
for sx in (-1, 1): sidewin(m, sx*5.5, 0, 1.4, 1.4, 1.5); sidewin(m, sx*5.5, 0, 3.7, 1.3, 1.3)
m.box(3.6, 0.5, 6.4, 1.0, 1.0, 3.0, '#d07050', t='bricks', ts=1.4); m.box(3.2, -4.1, 6.3, 1.2, 0.1, 1.1, '#ff6fa0')
m = Model('barn')
m.box(0, 0, 0, 11, 15, 6, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 6, 12, 16, 4.5, '#aab2bc', 'metalroof', ridge='y', uvs=3)
door(m, 0, -7.58, 4.4, 4.4, '#ffffff', 'door-barn')
m.box(0, -7.58, 7.4, 1.4, 0.12, 1.4, '#ffffff', t='win-lit', tf='y')
for sx in (-1, 1):
    for y in (-4, 4): m.box(sx*5.5, y, 2.2, 0.12, 1.5, 1.5, '#ffffff', t='door-barn', tf='x')
m = Model('silo'); m.cyl(0, 0, 0, 2.3, 11, '#dfe3e9', 'metalroof', seg=12, smooth=True, uvs=2.4); m.halfdome(0, 0, 11, 2.35, '#aeb4be', scale=(1, 1, 0.7), t='metal', ts=5)
for z in (2.5, 5.5, 8.5): m.cyl(0, 0, z, 2.36, 0.25, '#9ea4ae', seg=12)
m = Model('garage')     # Uncle Courtnee's barn with a spaceship hull sticking out of the roof
m.box(0, 0, 0, 16, 16, 7, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 7, 17, 17, 5, '#aab2bc', 'metalroof', ridge='y', uvs=3)
m.box(0, -8.05, 0, 7.6, 0.14, 5.4, '#f4f0e6'); m.box(0, -8.1, 0, 6.8, 0.2, 5.0, '#ffffff', t='door-garage', tf='y'); m.box(0, -8.16, 5.5, 5, 0.12, 1.1, '#ffd23a', t='hazard', tf='y', ts=1.1)
m.sph(3.0, -1.5, 11.0, 3.0, '#bac4d0', scale=(1.5, 1.5, 0.5), t='metal', ts=5); m.halfdome(3.0, -1.5, 11.6, 2.0, '#bfe8ff', 'dome', scale=(1, 1, 0.8))
for i in range(8):
    a = i*math.pi/4; m.sph(3.0 + 3.9*math.cos(a), -1.5 + 3.9*math.sin(a), 11.0, 0.3, '#ffe14a', 'glow', seg=6)
m.box(3.0, -1.5, 9.2, 2.2, 2.2, 1.6, '#8a909c', t='panel')
for (x, y) in [(-6.3, -9.6), (-5.2, -9.4), (-5.8, -10.3)]: m.cyl(x, y, 0, 0.6, 0.35, '#ffffff', seg=8, t='tire', tf='z', t2='tread'); m.cyl(x, y, 0.35, 0.6, 0.35, '#ffffff', seg=8, t='tire', tf='z', t2='tread')
m.cyl(-5.8, -9.8, 0.7, 0.6, 0.35, '#ffffff', seg=8, t='tire', tf='z', t2='tread')
m.cyl(6.2, -9.8, 0, 0.6, 2.2, '#e9edf3', seg=8, t='metal', ts=2.2); m.cyl(6.2, -9.8, 2.2, 0.6, 1.2, RED, seg=8, r2=0.05)
for a in range(3): m.box(6.2 + 0.7*math.cos(a*2.1), -9.8 + 0.7*math.sin(a*2.1), 0, 0.1, 0.5, 0.9, RED, rz=math.degrees(a*2.1) + 90)
for sx in (-1, 1):
    for y in (-4, 3): m.box(sx*8, y, 2.4, 0.12, 1.6, 1.6, '#ffffff', t='win-lit', tf='x')

def shop(name, w=8, d=10, h=7.5, wall='brick'):
    m = Model(name)
    m.box(0, 0, 0, w, d, h, '#ffffff', wall, uvs=4); m.box(0, 0, h, w + 0.3, d + 0.3, 0.4, '#9a8a80', t='stone', tf='xy', ts=2.4, t2='tar')
    m.panel(0, -d/2 - 0.03, 0, w - 0.3, 3.4, 'store', 0.03, 0.03 + (w - 0.3)/6.5, 0.02, 0.66)
    m.box(0, -d/2 - 0.7, 3.3, w - 0.2, 1.4, 0.5, '#ffffff', 'tint', taper=(1, 0.2), shift=(0, 0.55), t='awning', ts=2.6)
    windows(m, w, -d/2 - 0.02, 5.1, max(2, int(w/3)), 1.3, 1.7, 'win-shop')
    m.info['sign'] = [0, 4.35, -d/2 - 0.09, min(w - 1.8, 5.6), 1.1]         # where the game hangs the name board: x, height, front, width, height
    return m
shop('shop'); shop('shop-wide', 12, 10, 7.0)
m = shop('shop-tall', 8, 10, 10.5); windows(m, 8, -5.02, 7.9, 2, 1.3, 1.7, 'win-shop')

m = Model('opera')      # the old brick opera house with a pointed tower
m.box(0, 0, 0, 14, 12, 10, '#ffffff', 'brick', uvs=4); m.box(0, 0, 10, 14.4, 12.4, 0.5, '#b8a898', t='stone', tf='xy', ts=3, t2='tar')
m.box(-4.5, -6.2, 0, 4.6, 4.6, 15, '#ffffff', 'brick', uvs=4); m.pyr(-4.5, -6.2, 15, 5.4, 5.4, 6.5, '#6a7288', 'roof', uvs=3)
m.cyl(-4.5, -6.2, 21.5, 0.08, 1.6, '#ffd23a', seg=5)
door(m, -4.5, -8.55, 2.2, 3.2, '#9a6040'); m.cyl(-4.5, -8.5, 3.2, 1.1, 0.14, '#ffffff', seg=10, axis='y', t='win-arch', tf='y')
m.cyl(-4.5, -8.55, 12, 1.0, 0.16, '#f4f0e6', seg=10, axis='y')
m.box(-4.5, -8.6, 12, 0.08, 0.04, 0.75, K); m.box(-4.2, -8.6, 12, 0.6, 0.04, 0.08, K)
windows(m, 9, -6.02, 1.3, 3, 1.4, 2.4, 'win-arch', x0=2.4); windows(m, 9, -6.02, 5.6, 3, 1.4, 2.6, 'win-arch', x0=2.4)
m.info['sign'] = [2.4, 8.9, -6.09, 6.4, 1.2]
m = Model('school')
m.box(0, 0, 0, 28, 12, 6.5, '#ffffff', 'brick', uvs=4); m.box(0, 0, 6.5, 28.4, 12.4, 0.4, '#e4dfd2', t='concrete', tf='xy', ts=3, t2='tar')
m.box(0, -6.6, 0, 8, 2.4, 8, '#ffffff', 'brick', uvs=4); m.gable(0, -6.6, 8, 8.6, 3, 2.2, '#d8684a', 'roof', ridge='x', uvs=3)
door(m, 0, -7.85, 3.4, 3.4, '#ffffff', 'door-glass'); m.cyl(0, -7.86, 5.6, 0.9, 0.14, '#f4f0e6', seg=10, axis='y')
m.box(0, -7.95, 5.6, 0.07, 0.04, 0.6, K); m.box(0.22, -7.95, 5.6, 0.45, 0.04, 0.07, K)
for sx in (-1, 1):
    for i in range(4): m.box(sx*(6 + i*2.4), -6.02, 1.3, 1.9, 0.14, 2.4, '#ffffff', t='win-school', tf='y')
    for i in range(4): m.box(sx*(6 + i*2.4), -6.04, 4.3, 1.9, 0.14, 1.5, '#ffffff', t='win-shop', tf='y')
    for y in (-3, 3): sidewin(m, sx*14, y, 1.3, 1.9, 2.4, 'win-school')
m.info['sign'] = [0, 4.3, -7.9, 5.4, 1.0]
m = Model('church')
m.box(0, 1, 0, 9, 14, 6, W, 'siding', uvs=3); m.gable(0, 1, 6, 9.8, 14.8, 4, '#ffffff', 'roof', ridge='y')
m.box(0, -6.6, 0, 3.6, 3.6, 11, W, 'siding', uvs=3); m.pyr(0, -6.6, 11, 4.2, 4.2, 6, '#7a9ad8', 'roof', uvs=2.5); m.box(0, -6.6, 17, 0.14, 0.14, 1.6, '#ffd23a'); m.box(0, -6.6, 17.9, 0.9, 0.14, 0.14, '#ffd23a')
door(m, 0, -8.45, 1.8, 2.8, '#c8523a'); m.cyl(0, -8.42, 7, 0.8, 0.14, '#ffffff', seg=10, axis='y', t='win-arch', tf='y')
for sx in (-1, 1):
    for i in range(3): sidewin(m, sx*4.52, -2 + i*3.6, 1.5, 1.3, 2.8, 'win-arch')
m = Model('market')
m.box(0, 0, 0, 24, 15, 6, '#f2dca8', 'plaster', uvs=6); m.box(0, 0, 6, 24.4, 15.4, 0.4, '#d8684a', t='corrugated', tf='xy')
m.panel(0, -7.53, 0, 23.6, 4.4, 'store', 0, 3.4, 0.02, 0.66)
m.box(0, -7.8, 4.6, 12, 0.4, 2.4, '#ffffff', 'tint'); m.box(0, -7.82, 4.4, 12.4, 0.36, 0.2, W); m.box(0, -7.82, 7.0, 12.4, 0.36, 0.2, W)
m.info['sign'] = [0, 5.8, -8.04, 10.6, 1.9]
m = Model('bigbox')
m.box(0, 0, 0, 36, 24, 8.5, '#d4dce6', 'plaster', uvs=6); m.box(0, -12.1, 6, 36, 0.3, 2.0, '#ffffff', 'tint'); m.box(0, -12.6, 0, 9, 1.4, 6, '#ffffff', 'tint')
door(m, 0, -13.35, 6, 4, '#ffffff', 'door-glass'); m.box(0, 0, 8.5, 36.4, 24.4, 0.3, '#9ea9b6', t='corrugated', tf='xy')
for sx in (-1, 1):
    for i in range(3): m.box(sx*(7.5 + i*4), -12.02, 0.4, 3.4, 0.14, 3.2, '#ffffff', t='win-school', tf='y')
m.info['sign'] = [0, 7.0, -12.3, 12, 1.6]
m = Model('mall')
m.box(0, 0, 0, 62, 30, 9, '#f6ead2', 'plaster', uvs=6); m.box(0, 0, 9, 62.4, 30.4, 0.4, '#c0aa88', t='corrugated', tf='xy')
m.box(0, -15.5, 0, 14, 4, 12, '#ffffff', 'office', uvs=6); m.pyr(0, -15.5, 12, 15, 5, 2.5, '#58b8e8', top=0.5)
for sx in (-1, 1):
    m.box(sx*22, -15.3, 0, 12, 1.2, 10.5, '#e87a5a', 'plaster', uvs=6); door(m, sx*22, -15.95, 5, 4, '#ffffff', 'door-glass'); m.box(sx*22, -16, 6, 8, 0.2, 2.4, '#ffffff', 'tint')
    m.box(sx*11.5, -15.02, 0.5, 3.6, 0.14, 3.2, '#ffffff', t='win-school', tf='y'); m.box(sx*29.6, -15.02, 0.5, 1.9, 0.14, 3.2, '#ffffff', t='win-shop', tf='y')
    for (x, y) in [(12, 3), (26, -4)]: m.box(sx*x, y, 9.4, 3, 2.4, 1.2, '#b8bec8', t='vent')
m.info['sign'] = [0, 10.3, -17.56, 9, 1.5]
m = Model('courthouse')
m.box(0, 0, 0, 20, 14, 9, '#e9e1cb', 'stone', uvs=3); m.box(0, 0, 9, 20.6, 14.6, 0.6, '#c9c0aa', t='concrete', tf='xy', ts=3, t2='tar')
for i in range(4): m.cyl(-4.5 + i*3, -8, 0.6, 0.55, 6.6, '#f6f1e2', seg=8, t='corrugated', tf='xy')
m.box(0, -8, 0, 12, 2.4, 0.6, '#c9c0aa', t='concrete', ts=3); m.box(0, -7.6, 7.2, 12, 3.2, 0.6, '#f1ecdc'); m.gable(0, -7.6, 7.8, 12, 3.2, 2.2, '#e9e1cb', 'stone', ridge='x', uvs=3)
door(m, 0, -7.05, 2.4, 3.6, '#9a6a42', z=0.6)
m.box(0, 0, 9.6, 5.5, 5.5, 9, '#e9e1cb', 'stone', uvs=3); m.pyr(0, 0, 18.6, 6.4, 6.4, 4.5, '#6fb09a', 'roof', uvs=3)
for (x, y, ax) in [(0, -2.8, 'y'), (0, 2.8, 'y'), (-2.8, 0, 'x'), (2.8, 0, 'x')]: m.cyl(x, y, 15.6, 1.7, 0.16, '#fffdf2', seg=12, axis=ax)
m.box(0, -2.92, 15.5, 0.14, 0.06, 1.3, K); m.box(0.4, -2.92, 15.5, 0.9, 0.06, 0.14, K)
windows(m, 20, -7.02, 1.6, 6, 1.4, 2.6, 'win-shop'); windows(m, 20, -7.02, 5.4, 6, 1.4, 2.4, 'win-shop')
for sx in (-1, 1):
    for y in (-3.5, 3.5): sidewin(m, sx*10, y, 1.6, 1.4, 2.6, 'win-shop'); sidewin(m, sx*10, y, 5.4, 1.4, 2.4, 'win-shop')
m = Model('mill')       # the big red mill; the water wheel is its own model so it can turn
m.box(0, 0, 0, 12, 10, 2.5, '#b8b2a6', 'stone', uvs=2.5); m.box(0, 0, 2.5, 12, 10, 10, '#ffffff', 'barn', uvs=5); m.gable(0, 0, 12.5, 13, 11, 4.2, '#8a929c', 'metalroof', ridge='x', uvs=3)
for z in (4, 7.2, 10.2): windows(m, 12, -5.02, z, 4, 1.2, 1.6, 'win-lit')
door(m, -3, -5.05, 1.8, 2.8, '#f4f0e6'); m.box(7.6, 0, 0, 3.4, 3, 1.4, '#b8b2a6', 'stone', uvs=2.5); m.box(0, 0, 16.4, 2.2, 2.2, 1.6, '#f4f0e6'); m.pyr(0, 0, 18, 2.8, 2.8, 1.6, '#3d4250')
m = Model('waterwheel')
m.cyl(0, 0, 0, 4.2, 1.6, '#a8703a', seg=12, axis='x', t='rings', tf='x', t2='planks'); m.cyl(0, 0, 0, 3.5, 1.7, '#6a4020', seg=12, axis='x', t='rings', tf='x'); m.cyl(0, 0, 0, 0.5, 2.4, DG, seg=8, axis='x')
for i in range(12):
    a = i*math.pi/6; m.box(0, 4.0*math.cos(a), 4.0*math.sin(a) - 0.15, 1.7, 1.0, 0.3, '#c8884a', rx=math.degrees(a) + 90, t='planks', ts=1.7)
m = Model('coveredbridge')   # drive through along Y
for sx in (-1, 1):
    m.box(sx*5.6, 0, 0, 0.6, 18, 5, '#ffffff', 'barn', uvs=5); m.box(sx*5.6, 0, 1.6, 0.7, 12, 1.2, '#f4f0e6')
m.gable(0, 0, 5, 13, 19, 3, '#8a929c', 'metalroof', ridge='y', uvs=3); m.box(0, 0, 4.9, 12, 18, 0.2, '#7a4a30')
m.box(0, 0, -0.3, 11, 22, 0.32, '#b8824a', 'wood', uvs=3)
m = Model('station')    # the old train station, now the bike trail hub
m.box(0, 0, 0, 20, 8, 5, '#ffffff', 'brick', uvs=4); m.pyr(0, 0, 5, 25, 13, 3.4, '#7a8298', 'roof', top=0.35, uvs=3)
windows(m, 20, -4.02, 1.2, 6, 1.6, 2.6, 'win-arch'); door(m, 0, -4.05, 2, 3, '#4fa052')
for i in range(5): m.box(-10 + i*5, -6, 0, 0.3, 0.3, 5, '#2f7d32')
m.box(0, -6.4, 0, 22, 4, 0.25, '#d0c9b8', t='concrete', ts=4)
m = Model('library')
m.box(0, 0, 0, 14, 10, 6.5, '#ffffff', 'brick', uvs=4); m.box(0, 0, 6.5, 14.4, 10.4, 0.5, '#e4dfd2', t='concrete', tf='xy', ts=3, t2='tar')
for i in range(4): m.cyl(-3 + i*2, -5.8, 0.4, 0.4, 5.2, '#f6f1e2', seg=8, t='corrugated', tf='xy')
m.box(0, -5.8, 0, 8, 2, 0.4, '#d8d2c4', t='concrete', ts=3); m.gable(0, -5.6, 5.6, 8.4, 2.6, 1.8, '#f1ecdc', ridge='x'); door(m, 0, -5.05, 2, 3, '#5a7aaa', z=0.4)
for sx in (-1, 1): m.box(sx*5.4, -5.03, 1.6, 1.8, 0.14, 3, '#ffffff', t='win-arch', tf='y'); sidewin(m, sx*7, 0, 1.6, 1.8, 3, 'win-arch')
m = Model('office')
m.box(0, 0, 0, 12, 12, 20, '#ffffff', 'office', uvs=8); m.box(0, 0, 20, 12.4, 12.4, 0.5, '#7a8aa0', t='concrete', tf='xy', ts=3, t2='tar'); m.box(0, -6.4, 0, 5, 1, 3.6, '#7a8aa0', t='concrete', ts=3); door(m, 0, -6.95, 3, 3, '#ffffff', 'door-glass')
m.box(2, 2, 20.5, 3, 3, 1.5, '#b8bec8', t='vent')
m = Model('hall')       # a university hall
m.box(0, 0, 0, 24, 12, 9, '#ffffff', 'brick', uvs=4); m.gable(0, 0, 9, 25, 13, 3.6, '#ffffff', 'roof', ridge='x')
m.box(0, -6.6, 0, 7, 1.6, 10.5, '#ffffff', 'brick', uvs=4); m.gable(0, -6.6, 10.5, 7.6, 2.2, 2.2, '#f1ecdc', ridge='x')
m.box(0, 0, 12.4, 3, 3, 2.6, '#f4f0e6'); m.halfdome(0, 0, 15, 1.7, '#6fb09a', t='metal', ts=3.4); door(m, 0, -7.45, 2.4, 3.4, '#f4f0e6')
for z in (1.4, 5.2):
    for sx in (-1, 1):
        for i in range(3): m.box(sx*(5.5 + i*2.6), -6.03, z, 1.5, 0.14, 2.4, '#ffffff', t='win-arch', tf='y')
        sidewin(m, sx*12, 0, z, 1.5, 2.4, 'win-arch')
m = Model('bleachers')
for i in range(4): m.box(0, i*1.0, 0, 14, 1.0, 0.7*(i + 1), '#c8ced8', 'metalroof', uvs=2.5)
for i in range(4): m.box(0, i*1.0 - 0.3, 0.7*(i + 1), 14, 0.4, 0.1, '#3a6cc8')
m = Model('goal')
m.box(-3, 0, 0, 0.16, 0.16, 2.4, W); m.box(3, 0, 0, 0.16, 0.16, 2.4, W); m.box(0, 0, 2.4, 6.16, 0.16, 0.16, W)
m.box(0, 0.9, 0, 6, 0.06, 2.3, '#ffffff', shift=(0, -0.8), t='net', ts=3); m.box(-3, 0.5, 0, 0.06, 1.0, 1.2, '#ffffff', t='net', ts=3); m.box(3, 0.5, 0, 0.06, 1.0, 1.2, '#ffffff', t='net', ts=3)
m = Model('lightpole'); m.cyl(0, 0, 0, 0.25, 15, GY, seg=6); m.box(0, -0.2, 14.4, 3.2, 0.4, 1.8, DG); m.box(0, -0.42, 14.5, 3.0, 0.1, 1.6, '#fff8d0', 'glow', t='lamp', tf='y')
m = Model('dome'); m.halfdome(0, 0, 0, 1, '#bfe8ff', 'dome', seg=16)
m = Model('domebase'); m.cyl(0, 0, 0, 1.0, 0.03, '#8ad87a', seg=20, t='tuft', tf='z'); m.cyl(0, 0, 0, 1.03, 0.05, '#8e99a6', seg=20, r2=1.03)
m = Model('spacemall')  # the space station mall
m.cyl(0, 0, 0, 16, 5, '#d9e2ec', 'plaster', seg=16, smooth=True, uvs=5); m.cyl(0, 0, 5, 22, 3, '#a4aebc', 'plaster', seg=16, r2=20, uvs=5); m.halfdome(0, 0, 8, 13, '#bfe8ff', 'dome', scale=(1, 1, 0.6))
for i in range(16):
    a = i*math.pi/8; m.sph(21.5*math.cos(a), 21.5*math.sin(a), 6.5, 0.7, '#ffe14a' if i % 2 else '#ff7ad0', 'glow', seg=6)
m.box(0, -16.2, 0, 8, 1, 4.4, '#ff7ad0', t='panel', tf='y'); door(m, 0, -16.75, 5, 3.6, '#ffffff', 'door-glass'); m.cyl(0, 0, 8, 1.2, 12, '#8e99a6', seg=6); m.sph(0, 0, 21, 2.2, '#ffe14a', 'glow')
m = Model('moonschool')
m.box(0, 0, 0, 16, 9, 5.5, '#e87a5a', 'plaster', uvs=5); m.box(0, 0, 5.5, 16.4, 9.4, 0.4, '#f1ecdc'); m.box(0, -4.8, 0, 5, 1.6, 7, '#e87a5a', 'plaster', uvs=5); m.pyr(0, -4.8, 7, 5.6, 2.2, 2, '#f1ecdc')
door(m, 0, -5.65, 2.4, 3, '#ffffff', 'door-glass'); m.cyl(0, -5.62, 5.2, 0.8, 0.14, '#fffdf2', seg=10, axis='y')
for sx in (-1, 1):
    for i in range(2): m.box(sx*(4.2 + i*2.6), -4.53, 1.4, 1.9, 0.14, 2.4, '#ffffff', t='win-school', tf='y')
m.cyl(6, -6, 0, 0.1, 8, GY, seg=5); m.box(6.7, -6, 6.8, 1.4, 0.06, 0.9, '#ff7ad0')
m = Model('cabin')
m.box(0, 0, 0, 7, 6, 3.4, '#b07a48', 'wood', uvs=2.5); m.gable(0, 0, 3.4, 8, 7, 2.4, '#ffffff', 'roof', ridge='x')
door(m, -1, -3.05, 1.2, 2.2, '#7a4c2a'); m.box(1.6, -3.05, 1.2, 1.2, 0.14, 1.2, '#ffffff', t='win-lit', tf='y'); m.box(2.4, 1, 4.2, 0.9, 0.9, 2.6, '#b8b2a6', t='stone', ts=1.6)
for sx in (-1, 1): sidewin(m, sx*3.5, 0, 1.2, 1.2, 1.2, 'win-house')
m = Model('footbridge')
m.box(0, 0, 0.5, 4, 14, 0.3, '#b8824a', 'wood', uvs=2.5)
for sx in (-1, 1):
    m.box(sx*1.9, 0, 1.6, 0.14, 14, 0.14, '#8a5a30')
    for i in range(6): m.box(sx*1.9, -6.5 + i*2.6, 0.5, 0.16, 0.16, 1.2, '#8a5a30', t='bark', tf='xy')
m = Model('gazebo')
m.cyl(0, 0, 0, 3.4, 0.4, '#e8e2d4', seg=8, t='concrete', ts=7); m.cyl(0, 0, 3.4, 4.0, 2.0, '#d8684a', seg=8, r2=0.2, t='shingle', ts=4)
for i in range(8):
    a = i*math.pi/4 + math.pi/8; m.box(3.0*math.cos(a), 3.0*math.sin(a), 0.4, 0.22, 0.22, 3.0, W)
m = Model('conestand')  # ice cream stand with a giant cone on top
m.box(0, 0, 0, 7, 5, 3.6, '#fff3d6', t='planks', ts=3.6); m.box(0, 0, 3.6, 7.6, 5.6, 0.3, '#ff8fc0'); m.box(0, -2.6, 1.1, 4.4, 0.3, 1.5, '#ffffff', t='win-shop', tf='y'); m.box(0, -3.2, 2.7, 5.4, 1.5, 0.14, '#ff8fc0', shift=(0, 0.3), t='awning', ts=2.7)
m.cyl(0, 0, 3.9, 0.2, 2.6, '#f2b86a', seg=8, r2=1.2, t='cloth', ts=2.6); m.sph(0, 0, 7.2, 1.45, '#ff8fc0'); m.sph(0, 0, 8.6, 1.1, '#fff3d6'); m.sph(0, 0, 9.7, 0.35, RED)
m = Model('windmill')   # mini golf windmill
m.box(0, 0, 0, 2.4, 2.4, 3.4, '#e8483a', taper=(0.6, 0.6), t='planks', ts=3.4); m.pyr(0, 0, 3.4, 2, 2, 1.2, '#f4f0e6', t='shingle', ts=2)
m.box(0, -1.0, 2.9, 0.3, 0.1, 3.6, W, rz=0); m.box(0, -1.0, 4.55, 3.6, 0.1, 0.3, W)
m.box(0, -1.22, 0, 0.8, 0.06, 1.0, '#8a5a30', t='door-wood', tf='y')
m = Model('fence')
m.box(0, 0, 0.5, 4, 0.08, 0.14, '#f4eee0'); m.box(0, 0, 1.0, 4, 0.08, 0.14, '#f4eee0'); m.box(-1.9, 0, 0, 0.16, 0.16, 1.3, '#f4eee0', t='bark', tf='xy'); m.box(1.9, 0, 0, 0.16, 0.16, 1.3, '#f4eee0', t='bark', tf='xy')
m = Model('tent'); m.pyr(0, 0, 2.6, 5, 5, 1.8, '#ffffff', 'tint', t='awning', ts=5)
for (x, y) in [(-2.3, -2.3), (2.3, -2.3), (2.3, 2.3), (-2.3, 2.3)]: m.box(x, y, 0, 0.14, 0.14, 2.6, W)
m.box(0, 0.6, 0, 3.4, 1.2, 1.0, '#f4f0e6', t='cloth', ts=1.7)
m = Model('float')      # parade float
m.box(0, 0, 0.2, 3.6, 7, 1.2, '#ffffff', 'tint', t='awning', tf='xy', ts=3.5); m.box(0, 0, 1.4, 3.2, 6.4, 0.2, '#ffe14a')
m.sph(0, 1.2, 3.2, 1.6, '#ff7ad0'); m.cyl(0, -1.6, 1.6, 0.9, 2.2, '#58b8e8', seg=8, r2=0.2); m.sph(0, -1.6, 4.0, 0.5, '#ffe14a', 'glow', seg=6)
for i in range(6): m.sph(-1.7 + (i % 2)*3.4, -2.4 + (i//2)*2.4, 1.3, 0.35, ['#d8402e', '#ffe14a', '#4caf3a'][i % 3], seg=6)
m = Model('balloon')    # the giant parade chicken balloon
m.sph(0, 0, 9, 2.6, '#fdfdf6', scale=(1, 1.25, 1)); m.sph(0, -2.6, 11, 1.5, '#fdfdf6'); m.box(0, -4.2, 10.7, 0.7, 0.9, 0.5, '#ffb020', taper=(0.4, 0.4))
m.box(0, -2.6, 12.3, 0.4, 1.4, 0.8, RED); m.sph(-0.6, -3.7, 11.4, 0.2, K, seg=6); m.sph(0.6, -3.7, 11.4, 0.2, K, seg=6); m.box(0, 2.6, 9.6, 0.5, 1.6, 2, '#fdfdf6', rx=-30)
m.cyl(0, 0, 0, 0.04, 6.6, '#d9d9d9', seg=4)
m = Model('table')      # the long family dinner table
m.box(0, 0, 0.85, 3, 12, 0.14, '#c8844a', t='planks', ts=3); m.box(0, 0, 1.0, 2.4, 11.6, 0.02, '#e8503e', t='cloth', ts=1.2)
for (x, y) in [(-1.3, -5.6), (1.3, -5.6), (-1.3, 5.6), (1.3, 5.6)]: m.box(x, y, 0, 0.16, 0.16, 0.85, '#8a5028')
for i in range(5):
    for sx in (-1, 1):
        m.box(sx*2.0, -4.6 + i*2.3, 0, 0.7, 0.7, 0.55, '#8a5028'); m.box(sx*2.3, -4.6 + i*2.3, 0.55, 0.1, 0.7, 0.8, '#8a5028')
        m.cyl(sx*0.8, -4.6 + i*2.3, 1.02, 0.3, 0.04, W, seg=8)
    m.sph(0, -4.6 + i*2.3, 1.2, 0.3, ['#ffb020', '#4caf3a', '#d8402e', '#ffe14a', '#a86a3a'][i], seg=6)

# big signs that sit on a roof so a place can be spotted from the road
m = Model('sign-pizza'); m.cyl(0, 0, 1.6, 1.5, 0.3, '#ffffff', seg=3, axis='y', t='pizza', tf='y', ts=3); m.box(0, 0, 0, 0.2, 0.2, 1.0, DG)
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
LEAF, LEAF2, LEAF3 = '#62c84a', '#3f9a40', '#7ad85a'
m = Model('tree'); m.cyl(0, 0, 0, 0.35, 2.6, '#a8703f', seg=6, t='bark'); m.ico(0, 0, 4.3, 2.4, LEAF, t='leaves', ts=4.4); m.ico(1.0, 0.6, 3.4, 1.5, LEAF2, t='leaves', ts=4.4); m.ico(-0.9, -0.5, 3.6, 1.5, LEAF3, t='leaves', ts=4.4)
m = Model('oak'); m.cyl(0, 0, 0, 0.55, 4, '#98643a', seg=6, t='bark'); m.ico(0, 0, 6.6, 3.6, LEAF2, scale=(1.2, 1.2, 0.9), t='leaves', ts=5.4); m.ico(2.2, 0.8, 5.2, 2.2, LEAF, t='leaves', ts=5.4); m.ico(-2.0, -0.9, 5.4, 2.3, '#4db04a', t='leaves', ts=5.4)
m = Model('pine'); m.cyl(0, 0, 0, 0.3, 1.6, '#a8703f', seg=5, t='bark')
for i in range(3): m.cyl(0, 0, 1.2 + i*1.7, 2.1 - i*0.5, 2.6, '#3a8e4a' if i % 2 == 0 else '#46a05a', seg=7, r2=0.1, t='pine', ts=4.2)
m = Model('bush'); m.ico(0, 0, 0.6, 1.0, LEAF, scale=(1.2, 1.0, 0.8), t='leaves', ts=3.2); m.ico(0.7, 0.3, 0.5, 0.7, LEAF2, t='leaves', ts=3.2)
m = Model('haybale'); m.cyl(0, 0, 0.75, 0.75, 1.3, '#f4cc5c', seg=10, axis='x', t='hayend', tf='x', t2='hay')
m = Model('hayramp')    # a hay bale jump: low at -Y, high at +Y, 8 wide, 9 long, 2.6 tall
m.wedge(0, 0, 0, 8, 9, 2.6, '#f4cc5c', t='hay', ts=4.5); m.box(0, 4.3, 0, 8.1, 0.5, 2.62, '#e0b040', t='hayend', ts=2.7)
for i in range(4): m.box(-3 + i*2, 0, 0.0, 0.12, 9.02, 0.08, '#c99a34')
m = Model('woodramp')   # a plank jump, 7 wide, 8 long, 2.2 tall
m.wedge(0, 0, 0, 7, 8, 2.2, '#d0964a', 'wood', uvs=2.4); m.box(-3.4, 3.7, 0, 0.3, 0.3, 2.2, '#6a4020'); m.box(3.4, 3.7, 0, 0.3, 0.3, 2.2, '#6a4020')
m.box(0, -3.9, 0.02, 7, 0.3, 0.06, '#ffe14a'); m.box(0, 3.7, 2.1, 7, 0.4, 0.12, '#ff5a3a', t='hazard', ts=0.8)
m = Model('mailbox'); m.box(0, 0, 0, 0.14, 0.14, 1.1, '#a8703f', t='bark'); m.box(0, 0, 1.1, 0.34, 0.6, 0.36, '#4a88d8', t='metal', ts=0.7); m.box(0.2, 0.1, 1.3, 0.04, 0.06, 0.3, RED)
m = Model('trashcan'); m.cyl(0, 0, 0, 0.42, 1.0, '#9aa4b4', seg=8, r2=0.5, t='corrugated', tf='xy'); m.cyl(0, 0, 1.0, 0.55, 0.12, '#6a7484', seg=8); m.box(0, 0, 1.12, 0.3, 0.08, 0.1, DG)
m = Model('cone'); m.box(0, 0, 0, 0.6, 0.6, 0.06, '#ff7a1a'); m.cyl(0, 0, 0.06, 0.24, 0.8, '#ff7a1a', seg=8, r2=0.05); m.cyl(0, 0, 0.36, 0.17, 0.16, W, seg=8, r2=0.13)
m = Model('barrier')
for i in range(6): m.box(-1.25 + i*0.5, 0, 0.75, 0.5, 0.1, 0.34, '#ff7a1a' if i % 2 == 0 else W)
for sx in (-1, 1): m.box(sx*1.3, 0, 0, 0.1, 0.7, 1.15, '#e9e2d0', taper=(1, 0.15))
m = Model('lamp'); m.cyl(0, 0, 0, 0.12, 4.4, '#2a2e36', seg=6); m.cyl(0, 0, 0, 0.26, 0.5, '#2a2e36', seg=6); m.sph(0, 0, 4.7, 0.42, '#fff3c0', 'glow', seg=6, t='lamp', tf='xy'); m.cyl(0, 0, 5.0, 0.3, 0.2, '#2a2e36', seg=6, r2=0.05)
m = Model('bench'); m.box(0, 0, 0.45, 1.8, 0.5, 0.08, '#b07a48', t='planks', tf='z', ts=1.8); m.box(0, 0.24, 0.55, 1.8, 0.08, 0.5, '#b07a48', t='planks', tf='y', ts=1.8); m.box(-0.8, 0, 0, 0.1, 0.5, 0.45, DG); m.box(0.8, 0, 0, 0.1, 0.5, 0.45, DG)
m = Model('flag'); m.cyl(0, 0, 0, 0.1, 9, '#d9dde3', seg=5); m.box(1.0, 0, 7.6, 2.0, 0.05, 1.2, '#ffffff', 'tint', t='awning', tf='y', ts=2); m.sph(0, 0, 9.1, 0.18, '#ffd23a', seg=5)
m = Model('cow'); m.box(0, 0, 0.7, 0.8, 1.7, 0.8, '#ffffff', t='cowspots', ts=1.8); m.box(0, -1.1, 1.0, 0.5, 0.6, 0.55, '#ffffff', t='cowspots', ts=1.8); m.box(0, -1.42, 0.98, 0.42, 0.14, 0.3, '#ffb0b0')
for sx in (-1, 1): m.box(sx*0.3, -1.05, 1.5, 0.12, 0.2, 0.12, '#3a3238'); m.sph(sx*0.2, -1.41, 1.35, 0.05, K, seg=5)
for (x, y) in [(-0.28, -0.6), (0.28, -0.6), (-0.28, 0.6), (0.28, 0.6)]: m.box(x, y, 0, 0.18, 0.18, 0.7, W)
m = Model('goat'); m.box(0, 0, 0.5, 0.45, 1.0, 0.5, '#f4eee0', t='fur', ts=1); m.box(0, -0.6, 0.8, 0.3, 0.4, 0.4, '#f4eee0', t='fur', ts=1); m.box(0, -0.6, 1.2, 0.36, 0.1, 0.25, '#8a8070', taper=(1.6, 1)); m.box(0, -0.8, 0.66, 0.1, 0.1, 0.2, '#d8d0bc')
for (x, y) in [(-0.15, -0.35), (0.15, -0.35), (-0.15, 0.35), (0.15, 0.35)]: m.box(x, y, 0, 0.1, 0.1, 0.5, '#d8d0bc')
m = Model('snowman'); m.sph(0, 0, 0.7, 0.75, W, t='snowball', ts=1.6); m.sph(0, 0, 1.7, 0.55, W, t='snowball', ts=1.6); m.sph(0, 0, 2.45, 0.4, W, t='snowball', ts=1.6); m.cyl(0, -0.5, 2.45, 0.07, 0.4, '#ff7a1a', seg=5, r2=0.01, axis='y')
m.cyl(0, 0, 2.75, 0.42, 0.06, K, seg=8); m.cyl(0, 0, 2.8, 0.28, 0.4, K, seg=8); m.box(0.75, 0, 1.8, 0.9, 0.06, 0.06, WOOD, rz=0); m.box(-0.75, 0, 1.9, 0.9, 0.06, 0.06, WOOD); m.box(0, 0, 2.1, 0.7, 0.7, 0.12, RED, t='cloth', ts=0.4)
m = Model('rock'); m.ico(0, 0, 0.5, 1.0, '#b4aea4', scale=(1.2, 1.0, 0.7), t='rock', ts=2.6); m.ico(0.8, 0.4, 0.3, 0.6, '#c8c2b6', t='rock', ts=2.6)
m = Model('asteroid'); m.ico(0, 0, 0, 1.0, '#a498b4', scale=(1.2, 1.0, 0.8), t='rock', ts=2.6); m.ico(0.7, 0.3, 0.3, 0.6, '#b8acc8', t='rock', ts=2.6); m.ico(-0.6, -0.4, -0.2, 0.5, '#8e82a0', t='rock', ts=2.6)
m = Model('crater'); m.cyl(0, 0, 0, 1.0, 0.14, '#b0b0bc', seg=12, r2=0.8, t='rock', ts=2); m.cyl(0, 0, 0.1, 0.78, 0.05, '#7e7e8c', seg=12, t='rock', tf='z', ts=2)
m = Model('arrow')      # the big green way-to-go arrow, pointing at +Y (the game turns it)
m.box(0, -0.5, 0, 0.9, 1.6, 0.4, '#4be03a'); m.cyl(0, 0.9, 0, 1.3, 0.4, '#4be03a', seg=3, axis='z');
m = Model('blackhole'); m.cyl(0, 0, 0, 1.0, 0.04, '#120818', seg=20); m.cyl(0, 0, -0.01, 1.35, 0.03, '#b04ae8', 'glow', seg=20); m.cyl(0, 0, -0.02, 1.7, 0.02, '#ff9a2a', 'glow', seg=20)

m = Model('falls')      # Cedar Cliff Falls: a stone dam with the creek pouring over it (water flows toward -Y)
m.box(0, 0, 0, 16, 3, 3.2, '#c0bab0', 'stone', uvs=2.5); m.box(-9.5, 0, 0, 4, 5, 4.2, '#b0aaa0', 'stone', uvs=2.5); m.box(9.5, 0, 0, 4, 5, 4.2, '#b0aaa0', 'stone', uvs=2.5)
m.box(0, -1.7, 0, 12, 0.5, 3.3, '#ffffff', taper=(1, 1), shift=(0, -0.8), t='foam', ts=3.4); m.box(0, 0, 3.2, 12, 3.1, 0.12, '#ffffff', t='foam', ts=3.2)
for i in range(5): m.box(-4.4 + i*2.2, -2.3, 0, 0.5, 0.2, 3.0, '#ffffff', shift=(0, -0.3))
for (x, y) in [(-4, -3.6), (0, -4), (3.5, -3.4)]: m.sph(x, y, 0.2, 0.9, '#ffffff', scale=(1.4, 1, 0.5), seg=6)
m = Model('mound'); m.halfdome(0, 0, 0, 1, '#ffffff', 'grass', seg=10, scale=(1, 1, 0.45), uvs=0.5)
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
    f.write('// where each small picture sits in tex/atlas.webp: [u0, v0, u1, v1]\n')
    f.write('LT.ATLAS = ' + json.dumps({k: [round(v, 4) for v in AL.rect(k)] for k in AL.TILES}, separators=(',', ':')) + ';\n')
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

