# Mack Family Galaxy: shared family models

The seven family members as small 3D characters, made in Blender by `tools/build_people.py` and used by every
game in the library through `mack-models.js`.

| file | who | height |
| --- | --- | --- |
| `rick.glb` | Rick (dad): short dark grey hair, short grey beard | 1.80 m |
| `courtnee.glb` | Uncle Courtnee: shaved sides, darker strip on top, goatee, earrings | 1.78 m |
| `laurel.glb` | Laurel (mom): long straighter brown hair, hoop earrings | 1.66 m |
| `karah.glb` | Karah: long wavy brown hair | 1.62 m |
| `eli.glb` | Eli: dark curls on top, short sides | 1.60 m |
| `oliver.glb` | Oliver: a boy's short tousled brown hair, off the collar | 1.45 m |
| `felix.glb` | Felix: straight sandy fringe | 1.25 m |

Every file: one skinned mesh (about 4 to 6 thousand triangles), feet on y = 0, facing +Z, metres, flat colour
materials, the same 17 bones and the same 12 animation clips. `pack.js` holds the same files as base64 for games
opened from the disk (`file://`).

## Using them in a game (three.js r160 global build, no modules)

```html
<script src="three.min.js"></script>
<script src="../../models/mack-models.js?v=1"></script>
<script>if(location.protocol==="file:")document.write('<script src="../../models/pack.js?v=1"><\/script>');</script>
```

```js
if(window.MackModels && MackModels.has('oliver')){
  MackModels.load('oliver', {base:'../../models/'}).then(function(p){
    scene.add(p.root);                       // a THREE.Group; move, turn and scale this
    p.play('Run', 0.2);                      // cross-fade to a clip
    p.setColors({Shirt:'#d11f3a', Pants:'#22262c'});
    p.attach('Head', hatMesh);               // props ride on bones
    // every frame: p.update(dt)
  }, function(){ /* keep your code-built stand-in */ });
}
```

`MackModels.load(id, opts)` gives a Promise of a new, independent person each time it is called.
`opts`: `base` (folder of the models; default: the folder `mack-models.js` was loaded from), `material`
(`'lambert'` default, `'standard'`, `'toon'`, `'phong'`, `'basic'`) or `makeMaterial(paletteTexture)`, `colors`,
`clip` (first clip, default `Idle`), `castShadow`, `v` (cache buster for the .glb).

A person:

| | |
| --- | --- |
| `root` | `THREE.Group` holding the model |
| `bones` | `{Hips, Spine, Chest, Neck, Head, 'UpperArm.L', 'LowerArm.L', 'Hand.L', 'UpperArm.R', ..., 'UpperLeg.L', 'LowerLeg.L', 'Foot.L', ...}` |
| `play(name, fadeSeconds, opts)` | cross-fade to a clip. Asking for the clip that already plays does nothing, so it is safe to call every frame. `Jump` plays once and holds; `opts`: `{loop:false}`, `{speed:1.5}`, `{restart:true}` |
| `pose(name, seconds)` | freeze one moment of a clip (no `update` needed afterwards) |
| `update(dt)` | advance the animation |
| `setColors({Shirt:'#..'})` | recolour by material name; unknown names are ignored |
| `show('Hair', false)` | hide everything with that material |
| `attach(boneName, object3D)` | add a prop to a bone |
| `clone()` | another independent copy with the same colours (attached props are not copied) |
| `mesh`, `mixer`, `info`, `materials`, `clips`, `current`, `dispose()` | the skinned mesh, its AnimationMixer, facts (below), the material and clip names, the clip playing, clean up |

Also: `MackModels.has(id)`, `MackModels.ids`, `MackModels.preload(ids, opts)` then `MackModels.ready(id)` and
`MackModels.make(id, opts)` (a person straight away, no Promise), `MackModels.clone(object3D)` (a copy of any tree
whose skinned meshes follow the copied bones).

### Clips
`Idle Walk Run Jump Sit Drive Cheer Sad Wave Talk Play Fall`

- Walk and Run stay on the spot; the game moves `root`.
- `Jump` crouches, stretches and tucks, but does not leave the ground: the game moves `root` up and down.
- `Sit` is sitting on a bench: the feet stay on y = 0 and the seat is `info.sitSeatY` above the ground.
- `Drive` is sitting low with the legs out in front and the hands on a wheel: the bottom is on y = 0, the middle of
  the two hands is at `info.driveGrip` `[x, y, z]`, the middle of the head at `info.driveHeadY`.
- `Play` strums something held at the hip: left hand out on the neck, right hand in front of the tummy.
- `Fall` flails in the air (a loop).

### Materials (names for `setColors`)
`Skin Hair Shirt Sleeve Pants Leg Shoes Hand Belt Accent Eye Mouth White Brow`, plus `Beard` (Rick, Courtnee),
`Fuzz` (Courtnee's shaved sides) and `Earring` (Laurel, Courtnee).

- `Shirt` is the body and upper arms, `Sleeve` the forearms (skin colour by default on short-sleeved people),
  `Pants` the hips and thighs, `Leg` the lower legs (same colour as the pants by default; set it to the skin colour
  for shorts), `Hand` the hands (skin by default; a glove colour for a racing suit).
- `Accent` is the neckerchief (Oliver, Felix, Karah) or the stripe on Eli's shirt; Rick, Laurel and Courtnee have none.
  `Belt` is the belt (not Eli or Courtnee).
- A one-colour suit: `setColors({Shirt:c, Sleeve:c, Pants:c, Leg:c})`.

The whole person is drawn with one draw call: the loader merges the materials into one mesh that looks its colours
up in a tiny palette texture of its own, and all copies of a person share one geometry.

### Bones and props
Bone axes match the model at rest: +Y up, +Z forward (out of the face and chest), +X the person's left, in metres.
So a prop built upright and facing +Z can be added to any bone as it is; its position is measured from the joint.
For `Head` the joint is the base of the skull: the middle of the head is `info.headCenterY - info.headJointY`
above it, the top of the skull `info.headTopY - info.headJointY`, and the head is about `info.headRadius` in
radius (`info.headHalfWidth` across the ears). `Hand.L`/`Hand.R` are at the wrists; the palm is about 0.05 m
further along the forearm.

`info` (all in metres, standing at rest unless it says otherwise): `height, headCenterY, headRadius, headHalfWidth,
headTopY, hairTopY, headJointY, eyeY, faceZ, chinY, shoulderY, hipY, kneeY, driveGrip, driveHeadY, driveHipY,
sitSeatY, tris`.

## Other Blender models (karts, props, creatures)

```js
MackModels.loadGLB('models/kart.glb').then(function(g){ scene.add(g.scene); /* g.animations: THREE.AnimationClip[] */ });
```

Every call gives its own copy of the scene (skinned meshes included); copies share geometry and materials unless
`{ownMaterials:true}` is passed. Materials arrive as `MeshStandardMaterial`, so the scene needs lights. Textures
inside a .glb go through the normal three.js loader path (not tried yet on `file://`; flat colours are safest).

On `file://` fetch is blocked, so give the same files to the loader as base64 from a script:

```js
MackModels.registerPack({'kart.glb': '<base64>'});   // keys: the file name, or the url exactly as passed to loadGLB
```

or pass `{pack:'models/pack.js'}` to `loadGLB` and the script is added by itself when the page is on `file://`
(the script has to call `MackModels.registerPack`, or add to `window.MackModelsPack`).

## Rebuilding

```
blender -b --python tools/build_people.py                    # all seven .glb files and pack.js
blender -b --python tools/build_people.py -- oliver felix    # just these (pack.js is rewritten from what is there)
blender -b --python tools/build_people.py -- --noexport --preview /tmp/pics   # only render look-at-me pictures (Cycles)
```

Blender 4.0. Looks (sizes, colours, hair) are in the `PEOPLE` table and the hair section of `build`; the clips are
in `animations`. After exporting, the script shrinks each file (skin weights and normals as bytes,
`KHR_mesh_quantization`) and writes `pack.js`.

`mack-models.js` carries its own copy of the three.js r160 `GLTFLoader` (MIT, three.js authors) at the end of the
file: `examples/jsm/loaders/GLTFLoader.js` from `three@0.160.0` with the import list replaced by
`const {...} = THREE`, wrapped as a function of `THREE`, and minified with esbuild. Triangle strips and fans, Draco
and KTX2 are not supported (Blender does not write them by default).
