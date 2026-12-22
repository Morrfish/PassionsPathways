"""Checks the built .glb files: node tree, joint positions, materials, triangle counts.
Run:  python3 friday-night-thunder/blender/verify_models.py"""
import json, struct, os, sys
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')
LIMBS = ['UpperArmL', 'UpperArmR', 'ForearmL', 'ForearmR', 'ThighL', 'ThighR', 'ShinL', 'ShinR']
WANT = {
 'player': (['Hips', 'Torso', 'Midriff', 'NumFront', 'NumBack', 'NeckRoll', 'RibPads', 'Towel', 'Head', 'HelmetStripe', 'LogoL', 'LogoR', 'Visor',
             'TeeSleeveL', 'TeeSleeveR', 'WristbandL', 'WristbandR'] + LIMBS,
            ['Pants', 'Belt', 'Jersey', 'Undershirt', 'NumFront', 'NumBack', 'Pad', 'Towel', 'Skin', 'Helmet', 'Facemask', 'Strap', 'Stripe', 'LogoL', 'LogoR',
             'Visor', 'Glove', 'Band', 'PantStripe', 'Sock', 'Shoe'],
            {'Torso': 'Hips', 'Midriff': 'Torso', 'NumFront': 'Torso', 'NumBack': 'Torso', 'NeckRoll': 'Torso', 'RibPads': 'Torso', 'Towel': 'Torso', 'Head': 'Torso',
             'HelmetStripe': 'Head', 'LogoL': 'Head', 'LogoR': 'Head', 'Visor': 'Head', 'UpperArmL': 'Torso', 'UpperArmR': 'Torso', 'TeeSleeveL': 'UpperArmL',
             'TeeSleeveR': 'UpperArmR', 'ForearmL': 'UpperArmL', 'ForearmR': 'UpperArmR', 'WristbandL': 'ForearmL', 'WristbandR': 'ForearmR',
             'ThighL': 'Hips', 'ThighR': 'Hips', 'ShinL': 'ThighL', 'ShinR': 'ThighR'}),
 'coach': (['Hips', 'Torso', 'Head'] + LIMBS, ['Shirt', 'Slacks', 'Skin', 'Cap', 'Hair', 'Shoe', 'Headset', 'Clipboard'],
           {'Torso': 'Hips', 'Head': 'Torso', 'UpperArmL': 'Torso', 'UpperArmR': 'Torso', 'ForearmL': 'UpperArmL', 'ForearmR': 'UpperArmR',
            'ThighL': 'Hips', 'ThighR': 'Hips', 'ShinL': 'ThighL', 'ShinR': 'ThighR'}),
 'ball': (['Ball'], ['Leather'], {}),
 'goalpost': (['Goalpost'], ['PostYellow', 'PostPad'], {}),
 'stadium': (['Ground', 'Track', 'ScoreScreen'], ['Ground', 'Track', 'Bleacher', 'CrowdHome', 'CrowdAway', 'PressBox', 'Glass', 'TeamAccent', 'LightPole', 'Lamp',
             'Scoreboard', 'ScoreScreen', 'Fence', 'Trunk', 'Leaves', 'Bench'], {}),
}
ok = True; total = 0
for name, (nodes, mats, parents) in WANT.items():
    p = os.path.join(M, name + '.glb'); d = open(p, 'rb').read(); total += len(d)
    n = struct.unpack('<I', d[12:16])[0]; g = json.loads(d[20:20 + n])
    N = g['nodes']; par = {}
    for i, nd in enumerate(N):
        for c in nd.get('children', []): par[c] = i
    def world(i):
        t = N[i].get('translation', [0, 0, 0]); 
        return [a + b for a, b in zip(t, world(par[i]))] if i in par else t
    def depth(i): return 1 + depth(par[i]) if i in par else 0
    tris = 0; nodetri = {}
    for i, nd in enumerate(N):
        if 'mesh' in nd:
            k = sum(g['accessors'][pr['indices']]['count'] // 3 for pr in g['meshes'][nd['mesh']]['primitives']); tris += k; nodetri[i] = k
    names = [nd['name'] for nd in N]; mnames = [m['name'] for m in g['materials']]
    print('=== %s.glb  %.1f KB  %d tris  %d nodes  %d materials  images=%s' % (name, len(d) / 1024, tris, len(N), len(mnames), [(im.get('name'), im.get('mimeType')) for im in g.get('images', [])]))
    def show(i):
        nd = N[i]; w = world(i)
        ms = [mnames[pr['material']] for pr in g['meshes'][nd['mesh']]['primitives']] if 'mesh' in nd else []
        uv = any('TEXCOORD_0' in pr['attributes'] for pr in g['meshes'][nd['mesh']]['primitives']) if 'mesh' in nd else False
        bad = [k for k in ('rotation', 'scale') if k in nd and any(abs(a - b) > 1e-5 for a, b in zip(nd[k], [0, 0, 0, 1] if k == 'rotation' else [1, 1, 1]))]
        print('  %s%-14s world(x,y,z)=(%.3f, %.3f, %.3f) tris=%d%s mats=%s%s' % ('  ' * depth(i), nd['name'], w[0], w[1], w[2], nodetri.get(i, 0), ' uv' if uv else '', ms, ' !!NON-IDENTITY ' + str(bad) if bad else ''))
        for c in nd.get('children', []): show(c)
    for i in g['scenes'][0]['nodes']: show(i)
    for m in g['materials']:
        pbr = m.get('pbrMetallicRoughness', {})
        if 'baseColorTexture' in pbr or m.get('alphaMode') or 'emissiveFactor' in m:
            print('   material %-12s factor=%s tex=%s alpha=%s doubleSided=%s emissive=%s' % (m['name'], [round(x, 2) for x in pbr.get('baseColorFactor', [1, 1, 1, 1])], 'baseColorTexture' in pbr, m.get('alphaMode'), m.get('doubleSided'), m.get('emissiveFactor')))
    for x in nodes:
        if x not in names: print('  MISSING NODE', x); ok = False
    for x in mats:
        if x not in mnames: print('  MISSING MATERIAL', x); ok = False
    for c, pn in parents.items():
        if c in names and (names.index(c) not in par or names[par[names.index(c)]] != pn): print('  WRONG PARENT', c, 'should be under', pn); ok = False
    extra = [x for x in mnames if x not in mats]
    if extra: print('  extra materials (not in the spec):', extra)
g = os.path.join(M, 'tex', 'grass.jpg'); total += os.path.getsize(g)
print('grass.jpg %.1f KB   TOTAL %.1f KB' % (os.path.getsize(g) / 1024, total / 1024))
print('ALL CHECKS PASSED' if ok else 'SOMETHING IS WRONG'); sys.exit(0 if ok else 1)
