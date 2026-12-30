"""Felix's Cosmic Kart Cup - run this after any of: build_props.py, build_karts.py, make_textures.py, or after
dropping one of the optional painted pictures into tex/ (see tools/README.md, "Texture hooks").

    python3 tools/pack_assets.py

It writes three small scripts:
  tex/hooks.js     which of the optional pictures exist (the game only ever asks for those), always loaded
  tex/pack2.js     those pictures as text, loaded only when the game is opened from the disk (file://)
  models/pack.js   props.glb and karts.glb as text, read only when the game is opened from the disk
(cut_art.py writes sprites/have.js and tex/pack.js for the pictures it cuts; this script never touches those.)
"""
import os, sys, base64
sys.dont_write_bytecode = True
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEX, MOD = os.path.join(ROOT, 'tex'), os.path.join(ROOT, 'models')
THEMES = ['backyard', 'playground', 'pizza', 'dino', 'pirate', 'volcano', 'blizzard', 'cave', 'factory', 'launch', 'moon', 'cosmic']
NAMES = ['kart-detail', 'ground-detail', 'banners', 'billboards', 'kart-decals'] + ['ground2-' + t for t in THEMES] + ['trim-' + t for t in THEMES]
NAMES += ['kart-paint-%d' % i for i in range(8)] + ['road-asphalt', 'road-dirt', 'road-wood', 'road-ice', 'sky-parlor', 'sky-factory']
NAMES += ['kart-paint-8', 'sticker-smash']   # Smash Mode: the Smash pattern and sticker (tools/make_smash.py)

NAMES += ['sky-smash', 'ground-smash', 'road-smash', 'trim-smash', 'ground2-smash']   # Smash City, the Smash Mode track (tools/make_smashcity.py; ground2-smash is an optional painted ground)

# menu pictures: shown with <img>, which also works from the disk, so they are listed in hooks.js but not copied into pack2.js
MENU = ['kart-icon-%d' % i for i in range(13)] + ['icon-wheel', 'wheel-icon-smash', 'track-smash']   # kart-icon-12 and wheel-icon-smash: the Smash Truck and its wheels; track-smash: Smash City's card
have = [n for n in NAMES if os.path.exists(os.path.join(TEX, n + '.webp'))]
menu = [n for n in MENU if os.path.exists(os.path.join(TEX, n + '.webp'))]
with open(os.path.join(TEX, 'hooks.js'), 'w') as f:
    f.write('// written by tools/pack_assets.py: the optional pictures that exist in tex/, without ".webp"\n')
    f.write('FK.HAVE = FK.HAVE || {};\n')
    f.write('"' + ' '.join('tex/' + n for n in have + menu) + '".split(" ").forEach(function(n){ if(n) FK.HAVE[n] = true; });\n')
with open(os.path.join(TEX, 'pack2.js'), 'w') as f:
    f.write('// written by tools/pack_assets.py: the optional pictures as text, used only when the game is opened from the disk\n')
    f.write('FK.PACK = FK.PACK || {};\n')
    for n in have:
        with open(os.path.join(TEX, n + '.webp'), 'rb') as g:
            f.write('FK.PACK["tex/%s.webp"] = "data:image/webp;base64,%s";\n' % (n, base64.b64encode(g.read()).decode()))
with open(os.path.join(MOD, 'pack.js'), 'w') as f:
    f.write('// written by tools/pack_assets.py: the Blender models as text, used only when the game is opened from the disk\n')
    f.write('MackModels.registerPack({\n')
    for n in ('props.glb', 'karts.glb'):
        p = os.path.join(MOD, n)
        if os.path.exists(p):
            with open(p, 'rb') as g:
                f.write('"%s":"%s",\n' % (n, base64.b64encode(g.read()).decode()))
    f.write('});\n')
print('pictures:', ', '.join(have + menu) or 'none')
for p in (os.path.join(TEX, 'hooks.js'), os.path.join(TEX, 'pack2.js'), os.path.join(MOD, 'pack.js')):
    print(os.path.relpath(p, ROOT), os.path.getsize(p), 'bytes')
