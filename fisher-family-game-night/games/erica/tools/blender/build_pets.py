"""Build the smooth cat for Erica: Hometown Hero (Toby the orange tabby, the other cats in town, and the raccoon).

Run:  blender -b -P tools/blender/build_pets.py -- <game folder>
Writes <game folder>/models/pets.js, which index.html loads before js/gfx.js.

The cat stands where the old box cat stood: feet on y = 0, nose toward +z, about 0.45 long and 0.47 tall at the ear tips.
Roles the game fills in: 'c' fur, 'dk' tabby stripes, 'mask' the band across the eyes (fur on a cat, black on the raccoon),
'tail2' the tail tip, 'white' muzzle and chest, 'eye' the eye colour, 'pupil', 'nose', 'ear' inside of the ears.
"""
import bpy, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ek_lib import Part, write_js

PI = math.pi
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
GAME = argv[0] if argv else '.'


def cat():
    p = Part('cat')
    # body: a soft loaf from rump to chest
    p.hull([(-.2, .03, .15, .24, 2.4), (-.17, .07, .11, .28, 2.6), (-.05, .082, .1, .285, 2.6), (.08, .08, .105, .285, 2.6), (.16, .07, .13, .29, 2.4), (.2, .04, .17, .27, 2.2)], 'c', n=10)
    # tabby stripes: bands of the back take the darker colour
    i, j = p.role('c'), p.role('dk')
    for f in p.bm.faces:
        c = f.calc_center_median()
        if f.material_index == i and c.y > .2 and (int((c.z + .2)/.045) % 2 == 1) and abs(c.z) < .16: f.material_index = j
    # legs and paws
    for x in (-.05, .05):
        for z in (-.15, .15):
            p.loft([(0, .028, .034, 2, x, z + .006), (.02, .026, .028, 2, x, z), (.14, .03, .03, 2, x, z)], 'c', n=6)
    # tail: up and curled over, dark at the tip
    p.tube([(0, .25, -.19), (0, .34, -.25), (0, .44, -.265), (0, .5, -.24)], [.026, .024, .022, .02], 'c', sides=5)
    p.tube([(0, .5, -.24), (0, .535, -.2), (0, .54, -.17)], [.02, .019, .012], 'tail2', sides=5)
    # head with cheeks, ears, muzzle and a face
    p.sph(.098, 0, .335, .245, 'c', sx=1.0, sy=.88, sz=.9, seg=10, rings=7)
    hi, mi = p.role('c'), p.role('mask')
    for f in p.bm.faces:                               # the band across the eyes
        c = f.calc_center_median()
        if f.material_index == hi and c.z > .285 and .325 < c.y < .385: f.material_index = mi
    for sd in (-1, 1):
        p.loft([(.385, .034, .02, 2, sd*.058, .235), (.43, .02, .012, 2, sd*.063, .232), (.468, .004, .003, 2, sd*.066, .23)], 'c', n=6)
        p.loft([(.395, .02, .006, 2, sd*.058, .25), (.43, .011, .004, 2, sd*.062, .244), (.452, .003, .002, 2, sd*.064, .24)], 'ear', n=5)
        F = (PI/2, 0, 0)
        p.dome(.021, sd*.043, .352, .322, 'eye', sy=.45, sz=1.08, rot=F, seg=8, rings=6)
        p.dome(.008, sd*.043, .352, .3305, 'pupil', sy=.4, sz=2.2, rot=F, seg=6, rings=4)
        p.sph(.03, sd*.022, .305, .322, 'white', sx=1.05, sy=.8, sz=.7, seg=7, rings=5)
    p.sph(.012, 0, .318, .345, 'nose', sx=1.2, sy=.8, sz=.7, seg=6, rings=4)
    p.sph(.05, 0, .2, .185, 'white', sx=.9, sy=1.1, sz=.6, seg=7, rings=5)      # white bib
    p.sph(.014, 0, .408, .255, 'dk', sx=.7, sy=.5, sz=2.6, seg=5, rings=3)      # the stripe between the ears
    return p


def dog():
    """Rocket, Mailman Joe's dog (not a Fisher pet): stands where the old box dog stood, nose toward +z, about 0.95 long.
    Roles: 'c' coat, 'dk' ears / muzzle patch / tail tip, 'collar', 'white' chest and eyes, 'pupil', 'nose', 'tongue'."""
    p = Part('dog')
    p.hull([(-.31, .05, .3, .42, 2.4), (-.26, .11, .2, .46, 2.6), (-.05, .125, .19, .455, 2.6), (.12, .12, .2, .46, 2.6), (.24, .1, .24, .47, 2.4), (.3, .06, .3, .46, 2.2)], 'c', n=10)
    for x in (-.09, .09):
        for z in (-.22, .22):
            p.loft([(0, .045, .055, 2, x, z + .012), (.03, .04, .042, 2, x, z), (.24, .046, .05, 2, x, z)], 'c', n=6)
    p.tube([(0, .42, -.29), (0, .52, -.36), (0, .6, -.36)], [.035, .03, .024], 'c', sides=5)
    p.tube([(0, .6, -.36), (0, .66, -.34), (0, .69, -.31)], [.024, .022, .012], 'dk', sides=5)
    p.tube([(0, .4, .24), (0, .46, .3)], [.1, .095], 'c', sides=8)                       # neck
    p.ring(.1, .022, 0, .425, .262, 'collar', rot=(-.75, 0, 0), seg=10, sides=4, sx=1.02, sy=1.0)
    p.sph(.012 + .012, 0, .37, .34, '#f2c400', seg=5, rings=3)                         # tag
    p.sph(.13, 0, .52, .37, 'c', sx=.98, sy=.95, sz=1.0, seg=10, rings=7)
    p.sph(.075, 0, .475, .49, 'dk', sx=.95, sy=.8, sz=1.25, seg=8, rings=5)             # muzzle
    p.sph(.03, 0, .5, .585, 'nose', sx=1.2, sy=.85, sz=.8, seg=6, rings=4)
    p.sph(.028, 0, .425, .53, 'tongue', sx=.9, sy=.45, sz=1.5, seg=5, rings=3)
    for sd in (-1, 1):
        p.sph(.075, sd*.125, .54, .34, 'dk', sx=.42, sy=1.25, sz=.8, rot=(0, 0, sd*.35), seg=7, rings=5)      # floppy ears
        F = (PI/2, 0, 0)
        p.dome(.028, sd*.055, .555, .468, 'white', sy=.5, rot=F, seg=7, rings=6)
        p.dome(.015, sd*.055, .553, .48, 'pupil', sy=.5, rot=F, seg=6, rings=4)
    p.sph(.07, 0, .3, .27, 'white', sx=.9, sy=1.1, sz=.6, seg=7, rings=5)             # chest
    return p


def main():
    os.makedirs(os.path.join(GAME, 'models'), exist_ok=True)
    path = os.path.join(GAME, 'models', 'pets.js')
    tris = write_js(path, 'pets', [cat(), dog()])
    for k, v in tris.items(): print('%-10s %5d tris' % (k, v))
    print('wrote', path, os.path.getsize(path), 'bytes')


main()
