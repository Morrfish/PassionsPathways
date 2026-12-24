"""Build the 14 racers of Corbin's Kart Clash as smooth low-poly models.

Run:  blender -b -P tools/blender/build_racers.py -- <game folder> [<folder for contact-sheet pictures>] [racer ids]
Writes <game folder>/models/racers.json (all racers, compact) and, if asked, one PNG per racer and view.

Axes are the game's: x sideways, y up, z forward. A racer sits with the seat at y = 0; a person's head is a ball of
radius 0.5 centred at y = 1.83, so the hats the game builds in code still fit.
Colours: 'suit' and 'trim' are filled in by the game (outfit colours); everything else is a fixed colour.
"""
import bpy, sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kc_lib import Part
from mathutils import Matrix, Vector

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'
SHOTS = argv[1] if len(argv) > 1 and argv[1] != '-' else None
ONLY = argv[2].split(',') if len(argv) > 2 else None

# outfit colours from js/data.js, only used for the contact sheet
LOOK = {'corbin': ('#c8102e', '#a7b1b7'), 'caleb': ('#1f4fc4', '#f2c400'), 'claire': ('#19a0a8', '#ff4f9a'), 'erica': ('#d11f3a', '#f2c400'),
        'gideon': ('#ba0c2f', '#a7b1b7'), 'courtnee': ('#1b1d22', '#9be21c'), 'waffles': ('#c8102e', '#f2c400'), 'sloth': ('#b9b6e8', '#f2c400'),
        'grandma': ('#d11f3a', '#f2c400'), 'pickle': ('#c8102e', '#f2c400'), 'bigfoot': ('#c8102e', '#a7b1b7'), 'cluck': ('#a7b1b7', '#f2c400'),
        'noodle': ('#f4f1e8', '#d11f3a'), 'zib': ('#c8102e', '#a7b1b7')}
YEL, GREY, DARK, WHITE, MOUTH = '#f2c400', '#8d9399', '#22262c', '#ffffff', '#8a2430'


def shade(hx, f):
    return '#' + ''.join('%02x' % max(0, min(255, round(int(hx[i:i + 2], 16)*f))) for i in (1, 3, 5))


def arms(color, hand, r=0.1, cuff=None, L=0.72, hr=0.115):
    """Two arms modelled straight up from the shoulder (the origin); the game points them at the wheel or waves them."""
    out = []
    for n in ('armL', 'armR'):
        a = Part(n); a.limb((0, 0, 0), (0, L, 0), r, r*0.85, color)
        if cuff: a.cyl(r*1.0, 0.08, 0, L - 0.03, 0, cuff, seg=8)
        a.sph(hr, 0, L + hr*0.75, 0, hand, seg=8, rings=6)
        out.append(a)
    return out, L + hr*0.75


def torso(P, w=1.0, panel='trim', yoke=YEL):
    P.sph(0.5, 0, 0.9, 0, 'suit', sx=0.8*w, sy=0.86, sz=0.66, seg=14, rings=8)
    if panel: P.sph(0.2, 0, 1.0, 0.24*w, panel, sx=0.95, sy=1.3, sz=0.48, seg=10, rings=6)
    if yoke:
        for sd in (-1, 1): P.sph(0.2, sd*0.27*w, 1.2, 0.02, yoke, sx=1.05, sy=0.5, sz=1.2, seg=10, rings=6)
    P.ring(0.2, 0.062, 0, 1.335, 0, 'suit', rot=(PI/2, 0, 0), seg=10, sides=5)


def face(P, skin, brow, eye='#4a2c1a', hy=1.83, mouth_z=0.0, big=1.0, brow_y=0.0, smile=1.0):
    """Eyes, brows, nose, ears and an open smile on a head of radius 0.5 centred at hy."""
    P.sph(0.5, 0, hy, 0, skin, sy=0.97, sz=0.95, seg=16, rings=10)
    for sd in (-1, 1):
        P.sph(0.105, sd*0.49, hy - 0.03, 0, skin, sx=0.5, sz=0.8, seg=8, rings=6)
        P.sph(0.088*big, sd*0.17, hy + 0.04, 0.425, WHITE, sy=1.1, sz=0.45, seg=10, rings=6)
        P.sph(0.052*big, sd*0.17, hy + 0.035, 0.462, eye, sz=0.4, seg=8, rings=5)
        P.sph(0.018, sd*0.17 + 0.022, hy + 0.06, 0.481, WHITE, sz=0.5, seg=6, rings=4)
        P.ring(0.1, 0.014, sd*0.175, hy + 0.115 + brow_y, 0.452, brow, a0=0.55, a1=PI - 0.55, sy=0.5, seg=5, sides=4, rot=(0, sd*0.25, -sd*0.1))
    P.sph(0.05, 0, hy - 0.055, 0.478, shade(skin, 0.9), sy=0.8, sz=0.7, seg=8, rings=5)
    mz = 0.437 + mouth_z
    P.sph(0.15*smile, 0, hy - 0.2, mz, MOUTH, sy=0.56, sz=0.25, seg=10, rings=6)
    P.sph(0.115*smile, 0, hy - 0.158, mz + 0.018, WHITE, sy=0.3, sz=0.3, seg=8, rings=4)
    P.sph(0.07*smile, 0, hy - 0.245, mz + 0.022, '#e0606a', sy=0.5, sz=0.35, seg=8, rings=4)
    P.ring(0.17*smile, 0.012, 0, hy - 0.125, mz + 0.012, shade(skin, 0.62), a0=PI + 0.25, a1=2*PI - 0.25, sy=0.7, seg=6, sides=4)


def glasses(P, col, hy=1.83, r=0.105, sx=1.15, sy=0.85, z=0.5, thick=0.015, x=0.18):
    for sd in (-1, 1):
        P.ring(r, thick, sd*x, hy + 0.04, z, col, sx=sx, sy=sy, seg=12, sides=4, rot=(0, sd*0.2, 0))
        P.tube([(sd*(x + r*sx), hy + 0.05, z - 0.03), (sd*0.47, hy + 0.06, 0.2), (sd*0.5, hy + 0.04, 0.02)], thick*0.9, col, sides=4)
    P.tube([(-x + r*sx - 0.01, hy + 0.06, z + 0.005), (0, hy + 0.07, z + 0.012), (x - r*sx + 0.01, hy + 0.06, z + 0.005)], thick*0.9, col, sides=4)


def family(rid):
    P = Part('body'); hy = 1.83; meta = {'top': [2.33, 0.5]}; extra = {}
    if rid == 'corbin':
        skin, hair = '#f2c29b', '#6b4423'
        torso(P); face(P, skin, shade(hair, 0.8), big=1.08)
        P.dome(0.525, 0, hy + 0.01, -0.035, hair, rot=(-0.42, 0, 0), cut=0.1, sy=1.0)             # short crop
        for i in range(-2, 3): P.sph(0.085, i*0.14, hy + 0.375 - abs(i)*0.03, 0.3 - abs(i)*0.035, hair, sx=1.15, sy=0.7, sz=0.9, seg=6, rings=4)
        A, reach = arms('suit', skin)
    elif rid == 'caleb':
        skin, hair = '#f2c29b', '#a8743a'
        torso(P); face(P, skin, shade(hair, 0.75))
        P.dome(0.525, 0, hy + 0.01, -0.035, hair, rot=(-0.42, 0, 0), cut=0.1)
        P.sph(0.2, 0.06, hy + 0.37, 0.25, hair, sx=1.75, sy=0.5, sz=0.85, rot=(0.25, 0, -0.22), seg=10, rings=6)   # the swept fringe
        P.sph(0.12, -0.3, hy + 0.33, 0.2, hair, sx=1.2, sy=0.6, sz=0.9, seg=8, rings=5)
        glasses(P, '#1c1c20', thick=0.02, sx=1.2, sy=0.8)
        A, reach = arms('suit', skin)
    elif rid == 'claire':
        skin, hair = '#f2c29b', '#b98350'
        torso(P); face(P, skin, shade(hair, 0.75), eye='#4a6a3a')
        P.dome(0.53, 0, hy + 0.01, -0.04, hair, rot=(-0.5, 0, 0), cut=0.05)
        balls = []
        for sd in (-1, 1):
            for j in range(9):                                   # long waves down each side and over the shoulders
                y = hy + 0.3 - j*0.16; wob = math.sin(j*1.3)*0.035
                balls.append((sd*(0.46 + wob + min(j, 5)*0.01), y, 0.05 - j*0.012, 0.125))
                balls.append((sd*(0.4 - wob), y, -0.2, 0.14))
            balls.append((sd*0.2, hy + 0.43, 0.2, 0.12)); balls.append((sd*0.36, hy + 0.33, 0.2, 0.11))
        for j in range(9): balls.append((0, hy + 0.3 - j*0.16, -0.4 + math.sin(j*1.3)*0.03, 0.16)); balls.append((0.2, hy + 0.3 - j*0.16, -0.36, 0.14)); balls.append((-0.2, hy + 0.3 - j*0.16, -0.36, 0.14))
        P.blob(balls, hair, res=0.06, faces=340)
        lite = shade(hair, 1.22)
        for sd in (-1, 1):                                       # lighter wavy strands, so the long hair reads as waves
            for (x0, z0, amp) in ((0.585, 0.02, 0.05), (0.56, -0.2, -0.05)):
                P.tube([(sd*(x0 + math.sin(j)*0.012), hy + 0.22 - j*0.1, z0 - j*0.008 + math.sin(j)*amp) for j in range(13)], 0.03, lite, sides=3)
        for (x0, ph) in ((-0.22, 0.0), (0.0, 1.6), (0.22, 3.1)):
            P.tube([(x0 + math.sin(j + ph)*0.06, hy + 0.28 - j*0.103, -0.535 - (0.03 if x0 == 0 else 0) + (0.05 if j == 0 else 0)) for j in range(13)], 0.03, lite, sides=3)
        glasses(P, '#f0c4d6')
        A, reach = arms('suit', skin)
    elif rid == 'erica':
        skin, hair = '#f2c29b', '#7a4a2a'
        torso(P); face(P, skin, shade(hair, 0.75), eye='#4a6a3a')
        P.dome(0.52, 0, hy + 0.01, -0.04, hair, rot=(-0.5, 0, 0), cut=0.05)
        balls = []
        for sd in (-1, 1):                                       # a wide curly bob round the sides and back; the face stays clear
            for j in range(4):
                ca = math.radians(84 + j*25); sn, cs = sd*math.sin(ca), math.cos(ca)
                balls += [(sn*0.5, hy + 0.3, cs*0.5 - 0.03, 0.16), (sn*0.59, hy + 0.06, cs*0.56 - 0.03, 0.17), (sn*0.63, hy - 0.19, cs*0.6 - 0.03, 0.175), (sn*0.56, hy - 0.4, cs*0.55 - 0.03, 0.14)]
            balls += [(sd*0.22, hy + 0.45, 0.21, 0.12), (sd*0.41, hy + 0.35, 0.12, 0.13), (sd*0.2, hy + 0.48, -0.06, 0.15)]
        balls += [(0, hy + 0.47, 0.24, 0.115), (0, hy + 0.3, -0.53, 0.16), (0, hy + 0.06, -0.59, 0.17), (0, hy - 0.19, -0.63, 0.175), (0, hy - 0.4, -0.58, 0.14)]
        P.blob(balls, hair, res=0.05, faces=340)
        lite = shade(hair, 1.3); k = 0
        for sd in (-1, 1):                                       # little lighter ringlets on the surface, so the bob reads as curls
            for j in range(4):
                ca = math.radians(84 + j*25); sn, cs = sd*math.sin(ca), math.cos(ca)
                for (rad, dy, r) in ((0.59, 0.06, 0.17), (0.63, -0.19, 0.175), (0.5, 0.3, 0.16)):
                    if dy > 0.2 and j % 2: continue
                    d = rad + r*0.96; k += 1
                    P.ring(r*0.52, 0.026, sn*d, hy + dy, cs*d - 0.03, lite, rot=(0, math.atan2(sn, cs), 0), a0=k*1.9, a1=k*1.9 + 4.9, seg=5, sides=3)
        for sd in (-1, 1): P.ring(0.062, 0.024, sd*0.23, hy + 0.47, 0.315, lite, rot=(-0.6, 0, 0), a0=sd, a1=sd + 4.9, seg=5, sides=3); P.ring(0.065, 0.024, sd*0.43, hy + 0.37, 0.225, lite, rot=(-0.5, sd*0.5, 0), a0=2*sd, a1=2*sd + 4.9, seg=5, sides=3)
        for (dy, d) in ((0.06, 0.59 + 0.163), (-0.19, 0.63 + 0.168)):
            P.ring(0.09, 0.026, 0, hy + dy, -d, lite, rot=(0, PI, 0), a0=dy*20, a1=dy*20 + 4.9, seg=5, sides=3)
        glasses(P, '#f0c4d6')
        P.sph(0.07, 0, 1.2, 0.3, YEL, sz=0.35, seg=8, rings=5)
        A, reach = arms('suit', skin)
    elif rid == 'gideon':
        skin, hair = '#eebf98', '#5a3a22'
        torso(P, w=1.06); face(P, skin, shade(hair, 0.85), mouth_z=0.05, smile=1.1)
        P.ring(0.47, 0.085, 0, hy + 0.02, -0.05, hair, rot=(PI/2 - 0.3, 0, 0), a0=PI - 0.25, a1=2*PI + 0.25, seg=12, sides=6)   # thin on top, hair round the back
        P.dome(0.52, 0, hy, 0.0, hair, rot=(PI - 0.5, 0, 0), cut=0.34, sx=0.98, sz=0.97)
        P.dome(0.507, 0, hy + 0.01, -0.03, '#b88f70', rot=(-0.5, 0, 0), cut=0.42)
        for i in range(-3, 4):                                                                                                    # thin strands combed back over the top
            x = i*0.085; rr = math.sqrt(max(0.01, 0.515**2 - x*x))
            P.ring(rr, 0.014, x, hy, 0, hair, rot=(0, PI/2, 0), a0=math.radians(22), a1=math.radians(128 - abs(i)*5), seg=6, sides=3)                                                # very short stubble on top                                   # the beard, up the cheeks
        P.ring(0.13, 0.03, 0, hy - 0.115, 0.485, hair, a0=0.2, a1=PI - 0.2, sy=0.45, seg=6, sides=5)                           # moustache
        A, reach = arms('suit', skin, r=0.11)
    else:   # Uncle Courtnee: shaved head, goatee, black suit with lime piping, black cap with lime trim
        skin, hair, fuzz = '#e8b890', '#3a2a1e', '#a08a76'
        torso(P, panel=None, yoke=GREY)
        for sd in (-1, 1): P.tube([(sd*0.05, 0.62, 0.325), (sd*0.13, 0.95, 0.335), (sd*0.24, 1.22, 0.2)], 0.022, 'trim', sides=5)
        P.ring(0.39, 0.03, 0, 0.66, 0, GREY, rot=(PI/2, 0, 0), seg=14, sides=5, sy=0.83)
        P.box(0.16, 0.09, 0.03, 0.2, 1.1, 0.27, '#e9edf2', rot=(-0.15, 0.35, 0), bevel=0.012)
        face(P, skin, hair, brow_y=0.02, smile=1.1)
        P.dome(0.51, 0, hy + 0.01, -0.03, fuzz, rot=(-0.5, 0, 0), cut=0.22)
        P.dome(0.525, 0, hy + 0.01, -0.03, hair, rot=(-0.45, 0, 0), cut=0.3, sx=0.5)
        P.blob([(0, hy - 0.37, 0.36, 0.085), (0, hy - 0.44, 0.33, 0.075), (-0.07, hy - 0.3, 0.4, 0.05), (0.07, hy - 0.3, 0.4, 0.05)], hair, res=0.04, faces=90)
        P.ring(0.13, 0.022, 0, hy - 0.118, 0.47, shade(fuzz, 0.8), a0=0.25, a1=PI - 0.25, sy=0.4, seg=6, sides=4)
        P.ring(0.05, 0.014, 0.5, hy - 0.16, 0, '#16181c', rot=(0, PI/2, 0), seg=8, sides=4)
        A, reach = arms('suit', skin, cuff='trim')
        cap = Part('hat2'); ty = hy + 0.5
        cap.dome(0.56, 0, hy + 0.06, -0.02, '#1b1d22', rot=(-0.2, 0, 0), cut=0.3, sy=0.98)
        cap.sph(0.3, 0, hy + 0.27, 0.62, '#1b1d22', sx=1.25, sy=0.12, sz=1.1, rot=(0.12, 0, 0), seg=12, rings=5)
        cap.ring(0.3, 0.02, 0, hy + 0.265, 0.62, 'trim', rot=(PI/2 + 0.12, 0, 0), sx=1.25, sy=1.1, a0=PI + 0.35, a1=2*PI - 0.35, seg=10, sides=4)
        cap.tube([(-0.25, hy + 0.3, 0.42), (0, hy + 0.45, 0.4), (0.25, hy + 0.3, 0.42)], 0.016, 'trim', sides=4)
        cap.sph(0.05, 0, ty + 0.08, -0.06, 'trim', sy=0.6, seg=8, rings=5)
        extra['hat2'] = cap
    meta.update({'sh': [0.4, 1.2, 0.02], 'reach': round(reach, 3)})
    return P, A, extra, meta


def build(rid):
    if rid in ('corbin', 'caleb', 'claire', 'erica', 'gideon', 'courtnee'): return family(rid)
    return WEIRD[rid]()


WEIRD = {}
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'weird_racers.py')).read())


# ---------------------------------------------------------------- output
def pose(sh, reach, sd, target=(0.25, 1.24, 0.9)):
    """Matrix that lays an arm (built along +y) from the shoulder to the steering wheel."""
    a = Vector((sd*sh[0], sh[1], sh[2])); b = Vector((sd*target[0], target[1], target[2])); d = b - a
    q = Vector((0, 1, 0)).rotation_difference(d.normalized())
    return Matrix.Translation(a) @ q.to_matrix().to_4x4() @ Matrix.Diagonal(Vector((1, d.length/reach, 1, 1)))


def render_setup():
    sc = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 300, 330; sc.render.film_transparent = False; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.6, 0.7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.1; sc.world = w
    cam = bpy.data.cameras.new('c'); cam.lens = 92; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3.0; so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so)
    return co, so


def main():
    ids = ONLY or list(LOOK.keys())
    path = os.path.join(GAME, 'models', 'racers.json')
    data = json.load(open(path)) if ONLY and os.path.exists(path) else {'v': 1, 'racers': {}}
    cam = sun = None
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); cam, sun = render_setup()
    for rid in ids:
        body, A, extra, meta = build(rid)
        parts = {'body': body, 'armL': A[0], 'armR': A[1]}; parts.update(extra)
        palette = []
        for p in parts.values():
            for r in p.roles:
                if r not in palette: palette.append(r)
        rec = dict(meta); rec['pal'] = palette; rec['parts'] = {n: p.pack(palette) for n, p in parts.items()}
        for n in ('body', 'armL', 'armR', 'own'):   # lighter copies for karts that are far away or in small split-screen views
            if n in parts: rec['parts'][n + '_lo'] = parts[n].lo(0.5 if n == 'own' else 0.42).pack(palette)
        data['racers'][rid] = rec
        base = sum(rec['parts'][n]['tris'] for n in ('body', 'armL', 'armR')); lo = sum(rec['parts'][n + '_lo']['tris'] for n in ('body', 'armL', 'armR'))
        print('RACER %-9s body+arms %5d tris (far copy %5d), extras %s' % (rid, base, lo, {n: rec['parts'][n]['tris'] for n in rec['parts'] if n not in ('body', 'armL', 'armR', 'body_lo', 'armL_lo', 'armR_lo')}))
        if SHOTS:
            cols = {'suit': LOOK[rid][0], 'trim': LOOK[rid][1], 'suit2': shade(LOOK[rid][0], 0.75)}
            obs = [body.to_object(cols)]
            for n, sd in (('armL', -1), ('armR', 1)): obs.append(parts[n].to_object(cols, pose(meta['sh'], meta['reach'], sd, meta.get('hands', (0.25, 1.24, 0.9)))))
            for n in extra:
                if n in ('own', 'hat2'): obs.append(extra[n].to_object(cols))
            cy = 1.5
            for vi, ang in enumerate((0, 0.65, PI)):
                p = Vector((math.sin(ang)*6.2, cy + 0.7, math.cos(ang)*6.2)); cam.location = p
                f = (Vector((0, cy, 0)) - p).normalized(); rt = f.cross(Vector((0, 1, 0))).normalized(); up = rt.cross(f)
                cam.matrix_world = Matrix.Translation(p) @ Matrix((rt, up, -f)).transposed().to_4x4()
                l = Vector((math.sin(ang - 0.5), 0.9, math.cos(ang - 0.5))); sun.rotation_euler = (-l).to_track_quat('-Z', 'Y').to_euler()
                bpy.context.scene.render.filepath = os.path.join(SHOTS, '%s-%d.png' % (rid, vi)); bpy.ops.render.render(write_still=True)
            for o in obs: bpy.data.objects.remove(o)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(data, open(path, 'w'), separators=(',', ':'))
    print('wrote', path, os.path.getsize(path), 'bytes')


main()
