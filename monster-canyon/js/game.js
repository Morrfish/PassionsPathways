/* Monster Canyon: hold the canyon against a monster horde.
   One soldier at the bottom of the canyon shoots automatically. Shoot crates to upgrade the gun,
   shoot through blue gates to multiply bullets, and flip red gates by shooting them.
   Everything is in this file; three.js (r149) draws it. Add ?debug to the URL for window.__mc. */
(() => {
'use strict';
const CHEAT_CODE = 'BIGGUNS';
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pick = a => a[(Math.random() * a.length) | 0];
const LEVELS = 50;

// ---------------------------------------------------------------- save
const SAVE_KEY = 'monsterCanyon.v1';
const UP_DEF = { dmg: 0, rate: 0, hp: 0, coin: 0, gun: 0, ally: 0 };
let save;
function loadSave() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) {}
  save = Object.assign({ best: 1, coins: 0, stars: {}, sound: true, shake: true, cheatOn: false, cheats: {} }, s);
  save.up = Object.assign({}, UP_DEF, s.up || {});
}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
loadSave();

// ---------------------------------------------------------------- data
const GUNS = [
  { name: 'Pistol',        rate: 4,   dmg: 10,  n: 1, spread: .02, speed: 42, size: .13, color: 0xffe14a, pierce: 0 },
  { name: 'Twin Pistols',  rate: 5,   dmg: 10,  n: 2, spread: .03, speed: 42, size: .13, color: 0xffd23a, pierce: 0, side: .28 },
  { name: 'SMG',           rate: 11,  dmg: 11,  n: 1, spread: .07, speed: 46, size: .12, color: 0xfff07a, pierce: 0 },
  { name: 'Shotgun',       rate: 2.6, dmg: 12,  n: 7, spread: .34, speed: 38, size: .14, color: 0xff9a3a, pierce: 0 },
  { name: 'Assault Rifle', rate: 9,   dmg: 20,  n: 2, spread: .05, speed: 50, size: .14, color: 0xffb02a, pierce: 0, side: .14 },
  { name: 'Minigun',       rate: 24,  dmg: 16,  n: 1, spread: .1,  speed: 52, size: .14, color: 0xffe0a0, pierce: 0 },
  { name: 'Plasma Rifle',  rate: 8,   dmg: 40,  n: 3, spread: .15, speed: 44, size: .24, color: 0x4ad8ff, pierce: 1 },
  { name: 'Rail Cannon',   rate: 5,   dmg: 130, n: 1, spread: 0,   speed: 75, size: .22, color: 0xc46bff, pierce: 6 },
];
const MON = {
  grub: { name: 'Grub',  hp: 20,  speed: 3.6, r: .6, s: 1.35, coin: 1,   cap: 1000, hearts: 1, color: 0xd83a3a },
  imp:  { name: 'Imp',   hp: 14,  speed: 6.4, r: .52, s: 1.3, coin: 1,   cap: 300, hearts: 1, color: 0xff8a2a },
  bat:  { name: 'Bat',   hp: 26,  speed: 5.2, r: .58, s: 1.3, coin: 1,   cap: 200, hearts: 1, color: 0x8a4ad8, fly: 1.7 },
  ogre: { name: 'Ogre',  hp: 240, speed: 2.1, r: 1.2, s: 1.25, coin: 6,   cap: 90,  hearts: 2, color: 0x5aa83a },
  spider:{ name: 'Spider', hp: 30, speed: 5.6, r: .6, s: 1.3, coin: 1,   cap: 300, hearts: 1, color: 0x3a2a4a },
  slime: { name: 'Slime',  hp: 70, speed: 2.8, r: .8, s: 1.3, coin: 2,   cap: 200, hearts: 1, color: 0x3ad89a, split: 'mini' },
  mini:  { name: 'Slimelet', hp: 18, speed: 4,  r: .45, s: .7, coin: 1,  cap: 500, hearts: 1, color: 0x3ad89a },
  ghost: { name: 'Ghost',  hp: 60, speed: 3.6, r: .6, s: 1.3, coin: 2,   cap: 200, hearts: 1, color: 0xe8eeff, fly: 1.1 },
  shield:{ name: 'Shieldback', hp: 110, speed: 2.2, r: .9, s: 1.25, coin: 4, cap: 150, hearts: 1, color: 0x6a7aa0, armor: .5 },
  golem: { name: 'Rock Golem', hp: 450, speed: 1.6, r: 1.3, s: 1.3, coin: 10, cap: 60, hearts: 3, color: 0xc0602a, split: 'grub', splitN: 4 },
  boss: { name: 'Boss',  hp: 4200,speed: 1.15,r: 2.7, s: 1, coin: 120, cap: 3,   hearts: 99, color: 0x6a2a8a },
};
// when each monster starts showing up, and what the bestiary says about it
const BESTIARY = [
  { k: 'grub', ic: '🔴', from: 1, tip: 'Comes in huge crowds. Easy alone, scary in a river.' },
  { k: 'imp', ic: '😈', from: 2, tip: 'Fast. Shoot imps first.' },
  { k: 'ogre', ic: '👹', from: 3, tip: 'Big and tough. Breaks 2 hearts.' },
  { k: 'bat', ic: '🦇', from: 4, tip: 'Flies fast over the canyon.' },
  { k: 'spider', ic: '🕷', from: 8, tip: 'Zig-zags from wall to wall.' },
  { k: 'slime', ic: '🟢', from: 12, tip: 'Splits into 2 Slimelets when it pops.' },
  { k: 'ghost', ic: '👻', from: 17, tip: 'Fades out: bullets pass through it until it comes back.' },
  { k: 'shield', ic: '🛡', from: 22, tip: 'Its shield blocks most damage. Piercing (Plasma, Rail, Crossbow) and cannon blasts go right through.' },
  { k: 'golem', ic: '🪨', from: 27, tip: 'Huge. Crumbles into 4 Grubs.' },
];
const WORLDS = [
  { name: 'Dusty Canyon',   ground: 0xd9b98a, edge: 0x6aa84a, wall: 0x6e737e, top: 0x4f6b3a, sky: 0x8ec8ff, fog: 0xb8d8f0, boss: 'Bone Colossus',  bossTint: 0x7a6a5a },
  { name: 'Frost Gorge',    ground: 0xe6eff8, edge: 0xa8d0f0, wall: 0x7d92ac, top: 0xf4fbff, sky: 0xbfe0ff, fog: 0xdbeeff, boss: 'Frost Giant',  bossTint: 0x5aa0e0 },
  { name: 'Toxic Bayou',    ground: 0x7a8442, edge: 0x4a8a2a, wall: 0x45523a, top: 0x2e3e22, sky: 0x9fcf7a, fog: 0xa8c890, boss: 'Swamp King',  bossTint: 0x3a8a4a },
  { name: 'Lava Rift',      ground: 0x6a4436, edge: 0xff6a20, wall: 0x332828, top: 0x241a18, sky: 0xff9a5a, fog: 0xc0705a, boss: 'Magma Bones',  bossTint: 0xd84a1a },
  { name: 'Crystal Depths', ground: 0x7363a8, edge: 0x5af0ff, wall: 0x3d3366, top: 0x2a2150, sky: 0x5a4aa8, fog: 0x6a5ab0, boss: 'Crystal Titan',  bossTint: 0xa03ad8 },
  { name: 'Doom Fortress',  ground: 0x5a5a62, edge: 0xc83030, wall: 0x2a2a30, top: 0x1a1a1e, sky: 0x40304a, fog: 0x50405a, boss: 'Skeleton Emperor', bossTint: 0x2a1a3a },
  { name: 'Redrock River',  ground: 0xe2b07a, edge: 0x2ad0c0, wall: 0xc0582a, top: 0x6a8a3a, sky: 0x9ad8ff, fog: 0xf0caa0, boss: 'Sandstone Golem', bossTint: 0xd0743a },
  { name: 'Haunted Hollow', ground: 0x4c4a5c, edge: 0x8a4ae0, wall: 0x2a2838, top: 0x1e1c28, sky: 0x2a2440, fog: 0x3a3456, boss: 'Ghost Bones', bossTint: 0x8ab0ff },
  { name: 'Thunder Peaks',  ground: 0x9aa0a8, edge: 0xffe040, wall: 0x5a6070, top: 0x7a8a9a, sky: 0x5a6a8a, fog: 0x8090a8, boss: 'Storm Titan', bossTint: 0x4a6ab0 },
  { name: 'Monster Kingdom',ground: 0xd08a56, edge: 0x2ad0c0, wall: 0xb0502a, top: 0x4a7a3a, sky: 0xffb070, fog: 0xe8b088, boss: 'Canyon King', bossTint: 0x2a8a6a },
];
const SHOP = [
  { k: 'dmg',  ic: '💥', name: 'Bullet Damage', d: '+15% damage per level', max: 15, base: 40 },
  { k: 'rate', ic: '⚡', name: 'Fire Rate',     d: '+10% faster shooting',  max: 15, base: 40 },
  { k: 'hp',   ic: '❤',  name: 'Sandbag Wall',  d: '+1 heart per level',    max: 8,  base: 70 },
  { k: 'coin', ic: '🪙', name: 'Coin Finder',   d: '+20% coins per level',  max: 5,  base: 60 },
  { k: 'gun',  ic: '🔫', name: 'Starting Gun',  d: 'start each level with a better gun', max: 5, base: 300 },
  { k: 'ally', ic: '🪖', name: 'Squad',         d: 'start with an ally soldier', max: 4, base: 280 },
];
const shopCost = it => Math.round(it.base * Math.pow(1.6, Math.min(8, save.up[it.k])) * Math.pow(1.3, Math.max(0, save.up[it.k] - 8)));
const REWARDS = {
  gun:  { label: 'GUN UP',  ic: '🔫', col: '#ffcf3a' },
  rate: { label: 'FIRE +25%', ic: '⚡', col: '#7ad0ff' },
  dmg:  { label: 'DMG +30%', ic: '💥', col: '#ff8a5a' },
  ally: { label: '+1 ALLY', ic: '🪖', col: '#8ae07a' },
  heal: { label: '+1 HEART', ic: '❤', col: '#ff7a9a' },
  rescue: { label: 'RESCUE', ic: '🧊', col: '#9ae8ff' },
};
// heroes you rescue from pedestals; they stand on the wall and aim at the nearest monster
const HEROES = {
  knight: { name: 'Crossbow Knight', ic: '🏹', gun: { rate: 2.2, dmg: 60, n: 1, spread: 0, speed: 58, size: .2, color: 0xe8f4ff, pierce: 4 } },
  gunbot: { name: 'Minigun Bot',     ic: '🤖', gun: { rate: 14, dmg: 11, n: 1, spread: .07, speed: 52, size: .15, color: 0xffe0a0, pierce: 0 } },
  cannon: { name: 'Big Cannon',      ic: '💣', gun: { rate: 1.1, dmg: 90, n: 1, spread: 0, speed: 30, size: .42, color: 0x2a2a2a, pierce: 0, splash: 2.4 } },
};
const SPOTS = [{ x: -4.7, z: .5 }, { x: 4.7, z: .5 }];

// ---------------------------------------------------------------- canyon shape
const STRAIGHT = -44, FAR = -100, RANGE = -60, WALL_LINE = -1.6;
function cx(z) {
  if (z >= STRAIGHT) return 0;
  const d = STRAIGHT - z, s = Math.min(1, d / 14);
  return Math.sin(d * .075) * 7 * s * s;
}
function halfW(z) { return z >= STRAIGHT ? 6 : 6 - Math.min(1, (STRAIGHT - z) / 10) * 1.4; }

// ---------------------------------------------------------------- three setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
$('game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xb8d8f0, 40, 110);
const camera = new THREE.PerspectiveCamera(55, 1, .1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x665544, .75));
const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(8, 20, 10); scene.add(sun);
let camBase = new THREE.Vector3(0, 10, 9), camLook = new THREE.Vector3(0, 0, -20);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h); camera.aspect = w / h;
  if (w / h < .8) { camera.fov = 60; camBase.set(0, 12.5, 8.5); camLook.set(0, 0, -15); }
  else { camera.fov = 52; camBase.set(0, 11, 9); camLook.set(0, 0, -14); }
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// geometry helper: merge parts with vertex colours into one geometry
function part(geo, color, pos, rot, scl) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(pos || [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))),
    new THREE.Vector3(...(scl || [1, 1, 1])));
  g.applyMatrix4(m);
  const c = new THREE.Color(color), n = g.attributes.position.count, cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
function merge(parts) {
  let n = 0; parts.forEach(p => n += p.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  parts.forEach(p => {
    pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); col.set(p.attributes.color.array, o * 3);
    o += p.attributes.position.count;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const SPH = new THREE.SphereGeometry(1, 12, 9), SPH_LO = new THREE.SphereGeometry(1, 8, 6);
const BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 7), CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const W = 0xffffff, K = 0x111111;

// monster models (they face +z, toward the soldier)
function eyes(y, z, s, sep, col) {
  return [part(SPH_LO, col || W, [-sep, y, z], 0, [s, s, s]), part(SPH_LO, col || W, [sep, y, z], 0, [s, s, s]),
    part(SPH_LO, K, [-sep, y, z + s * .7], 0, [s * .5, s * .5, s * .5]), part(SPH_LO, K, [sep, y, z + s * .7], 0, [s * .5, s * .5, s * .5])];
}
const LEG = (x, z, a) => part(BOX, 0x1a1020, [x, .3, z], [0, a, x < 0 ? -.6 : .6], [.7, .06, .06]);
const MODELS = {
  spider: merge([part(SPH, 0x3a2a4a, [0, .45, -.3], 0, [.42, .36, .5]), part(SPH, 0x4a3a5a, [0, .42, .2], 0, [.26, .24, .26]),
    part(SPH, 0xd83a3a, [-.1, .5, .44], 0, [.06, .06, .05]), part(SPH, 0xd83a3a, [.1, .5, .44], 0, [.06, .06, .05]),
    part(SPH, 0xd83a3a, [-.18, .56, .38], 0, [.04, .04, .04]), part(SPH, 0xd83a3a, [.18, .56, .38], 0, [.04, .04, .04]),
    part(SPH, 0xff9a30, [0, .78, -.35], 0, [.14, .05, .18]),
    ...[-.2, 0, .2, .38].flatMap(z => [LEG(-.5, z, z * .6), LEG(.5, z, -z * .6)])]),
  slime: merge([part(SPH, 0x3ad89a, [0, .5, 0], 0, [.62, .5, .6]), part(SPH, 0x8af0c8, [-.18, .75, .2], 0, [.16, .1, .14]), ...eyes(.62, .48, .12, .2)]),
  ghost: merge([part(CONE, 0xe8eeff, [0, .1, 0], [Math.PI, 0, 0], [.5, 1.1, .5]), part(SPH, 0xf4f8ff, [0, .62, 0], 0, [.48, .48, .46]),
    part(SPH, K, [-.16, .7, .4], 0, [.1, .14, .06]), part(SPH, K, [.16, .7, .4], 0, [.1, .14, .06]), part(SPH, K, [0, .45, .42], 0, [.1, .1, .05]),
    part(BOX, 0xe8eeff, [-.5, .4, .1], [0, 0, .6], [.4, .14, .14]), part(BOX, 0xe8eeff, [.5, .4, .1], [0, 0, -.6], [.4, .14, .14])]),
  shield: merge([part(SPH, 0x6a7aa0, [0, .95, 0], 0, [.65, .75, .55]), part(SPH, 0x8a9ac0, [0, 1.6, .1], 0, [.34, .32, .32]),
    ...eyes(1.66, .38, .08, .12, 0xffd040), part(CONE, 0xe0e0d0, [-.2, 1.95, 0], [0, 0, .3], [.07, .25, .07]), part(CONE, 0xe0e0d0, [.2, 1.95, 0], [0, 0, -.3], [.07, .25, .07]),
    part(BOX, 0x8a5a2a, [0, .95, .62], 0, [1.25, 1.3, .14]), part(BOX, 0xb0b8c8, [0, .95, .7], 0, [1.3, .14, .06]), part(BOX, 0xb0b8c8, [0, .95, .7], 0, [.14, 1.35, .06]),
    part(CYL, 0xb0b8c8, [0, .95, .74], [Math.PI / 2, 0, 0], [.2, .06, .2]), part(BOX, 0x4a5a80, [-.25, .2, 0], 0, [.24, .4, .3]), part(BOX, 0x4a5a80, [.25, .2, 0], 0, [.24, .4, .3])]),
  golem: merge([part(BOX, 0xc0602a, [0, 1.1, 0], [.1, .3, .05], [1.3, 1.2, 1]), part(BOX, 0xd8743a, [0, 2, .1], [.2, -.2, .1], [.8, .7, .7]),
    part(BOX, 0xa04a20, [-.95, 1.2, .1], [.3, 0, .4], [.55, .9, .55]), part(BOX, 0xa04a20, [.95, 1.2, .1], [.3, 0, -.4], [.55, .9, .55]),
    part(BOX, 0xb0582a, [-.35, .3, 0], 0, [.45, .6, .5]), part(BOX, 0xb0582a, [.35, .3, 0], 0, [.45, .6, .5]),
    part(BOX, 0xffb030, [-.18, 2.05, .47], 0, [.14, .1, .05]), part(BOX, 0xffb030, [.18, 2.05, .47], 0, [.14, .1, .05]),
    part(SPH, 0x6a9a3a, [.3, 2.4, 0], 0, [.25, .12, .25]), part(SPH, 0x6a9a3a, [-.6, 1.75, .3], 0, [.2, .1, .2])]),
  grub: merge([part(SPH, 0xd83a3a, [0, .42, 0], 0, [.48, .42, .5]), part(SPH, 0xff8080, [0, .36, .2], 0, [.32, .26, .32]),
    ...eyes(.58, .36, .11, .15), part(CONE, 0xf4e0c0, [-.22, .82, 0], [0, 0, .4], [.07, .2, .07]), part(CONE, 0xf4e0c0, [.22, .82, 0], [0, 0, -.4], [.07, .2, .07])]),
  imp: merge([part(CONE, 0xff7a20, [0, .5, 0], 0, [.36, 1, .36]), part(SPH, 0xff9a40, [0, .9, 0], 0, [.3, .28, .3]),
    ...eyes(.95, .24, .08, .12, 0xfff060), part(CONE, 0x3a1a10, [-.18, 1.2, 0], [0, 0, .5], [.06, .25, .06]), part(CONE, 0x3a1a10, [.18, 1.2, 0], [0, 0, -.5], [.06, .25, .06]),
    part(BOX, 0xc84a10, [0, .2, -.35], [.6, 0, 0], [.06, .06, .5])]),
  bat: merge([part(SPH, 0x7a3ac8, [0, 0, 0], 0, [.32, .3, .3]), ...eyes(.06, .24, .08, .11, 0xff4040),
    part(BOX, 0x4a2080, [-.5, .05, 0], [0, 0, .25], [.7, .04, .42]), part(BOX, 0x4a2080, [.5, .05, 0], [0, 0, -.25], [.7, .04, .42]),
    part(CONE, 0x4a2080, [-.15, .32, 0], 0, [.06, .18, .06]), part(CONE, 0x4a2080, [.15, .32, 0], 0, [.06, .18, .06])]),
  ogre: merge([part(SPH, 0x5aa83a, [0, 1, 0], 0, [.85, .9, .7]), part(SPH, 0x7ac85a, [0, 1.75, .15], 0, [.45, .42, .42]),
    ...eyes(1.85, .5, .1, .17, 0xffe040), part(BOX, W, [-.12, 1.55, .55], 0, [.08, .14, .06]), part(BOX, W, [.12, 1.55, .55], 0, [.08, .14, .06]),
    part(SPH, 0x4a8a2a, [-.9, .9, .2], 0, [.28, .55, .28]), part(SPH, 0x4a8a2a, [.9, .9, .2], 0, [.28, .55, .28]),
    part(CYL, 0x6a4a2a, [1.05, .9, .6], [1.2, 0, 0], [.13, 1.2, .13]), part(BOX, 0x7a5a3a, [0, .55, .1], 0, [1.3, .35, .9])]),
};
// make a monster's instanced mesh
const monMeshes = {};
MODELS.mini = MODELS.slime;
for (const k in MON) {
  if (k === 'boss') continue;
  const mat = k === 'ghost' ? new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .8, emissive: 0x202840 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
  const im = new THREE.InstancedMesh(MODELS[k], mat, MON[k].cap);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.setColorAt(0, new THREE.Color(1, 1, 1));
  im.count = 0; im.frustumCulled = false;
  scene.add(im); monMeshes[k] = im;
}

// bullets and particles
const MAXB = 900, MAXP = 500;
const bulletMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), MAXB);
bulletMesh.setColorAt(0, new THREE.Color(1, 1, 1)); bulletMesh.count = 0; bulletMesh.frustumCulled = false;
scene.add(bulletMesh);
const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), MAXP);
partMesh.setColorAt(0, new THREE.Color(1, 1, 1)); partMesh.count = 0; partMesh.frustumCulled = false;
scene.add(partMesh);
const dummy = new THREE.Object3D(), tmpC = new THREE.Color();

// ---------------------------------------------------------------- canyon mesh
let canyon = null;
function buildCanyon(wd) {
  if (canyon) { scene.remove(canyon); canyon.traverse(o => o.geometry && o.geometry.dispose()); }
  canyon = new THREE.Group();
  const H = 7;
  // ground ribbon: 6 columns across
  const gp = [], gc = [], gi = [], wp = [], wc = [], wi = [];
  const cG = new THREE.Color(wd.ground), cE = new THREE.Color(wd.edge), cWall = new THREE.Color(wd.wall), cTop = new THREE.Color(wd.top);
  const zs = []; for (let z = 10; z >= FAR - 22; z -= 1) zs.push(z);
  const xsFrac = [-1, -.86, -.3, .3, .86, 1];
  zs.forEach((z, i) => {
    const c = cx(z), h = halfW(z);
    xsFrac.forEach((f, j) => {
      gp.push(c + f * h, 0, z);
      const col = (j === 0 || j === 5) ? cE : cG.clone().multiplyScalar(.94 + Math.random() * .1);
      gc.push(col.r, col.g, col.b);
    });
    if (i > 0) for (let j = 0; j < 5; j++) { const a = (i - 1) * 6 + j, b = i * 6 + j; gi.push(a, a + 1, b, a + 1, b + 1, b); }
  });
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
  gg.setIndex(gi); gg.computeVertexNormals();
  canyon.add(new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ vertexColors: true })));
  // walls: rows of jittered vertices from the floor up to the cliff top, then out
  const rows = [[0, 0], [.4, 2.2], [-.2, 4.4], [.6, H], [40, H]];
  [-1, 1].forEach(side => {
    const base = wp.length / 3;
    zs.forEach((z, i) => {
      const c = cx(z), h = halfW(z);
      rows.forEach(([o, y], r) => {
        const jit = r > 0 && r < 4 ? (Math.random() - .5) * .7 : 0;
        wp.push(c + side * (h + o + .2 + jit), y, z + (r > 0 && r < 4 ? (Math.random() - .5) * .4 : 0));
        const col = (r === 4 ? cTop : cWall.clone().multiplyScalar(.8 + Math.random() * .35));
        wc.push(col.r, col.g, col.b);
      });
      if (i > 0) for (let r = 0; r < 4; r++) {
        const a = base + (i - 1) * 5 + r, b = base + i * 5 + r;
        if (side < 0) wi.push(a, a + 1, b, b, a + 1, b + 1); else wi.push(a, b, a + 1, a + 1, b, b + 1);
      }
    });
  });
  let wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3));
  wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3));
  wg.setIndex(wi); wg = wg.toNonIndexed(); wg.computeVertexNormals();
  canyon.add(new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  // a far rock wall where the horde comes round the bend
  const end = new THREE.Mesh(new THREE.BoxGeometry(60, H + 6, 4), new THREE.MeshLambertMaterial({ color: wd.wall }));
  end.position.set(cx(FAR - 22), (H + 6) / 2 - 2, FAR - 24); canyon.add(end);
  // sandbag wall in front of the soldier
  const bagMat = new THREE.MeshLambertMaterial({ color: 0xb59a64 });
  for (let row = 0; row < 2; row++) for (let x = -5.6 + row * .45; x <= 5.6; x += .9) {
    const b = new THREE.Mesh(SPH_LO, bagMat); b.scale.set(.48, .22 , .3);
    b.position.set(x, .2 + row * .36, WALL_LINE + .2); canyon.add(b);
  }
  // cliff-top decorations
  const decoMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(wd.top).multiplyScalar(.75) });
  for (let i = 0; i < 40; i++) {
    const z = rand(FAR - 15, 8), side = Math.random() < .5 ? -1 : 1;
    const m = new THREE.Mesh(i % 2 ? CONE : SPH_LO, decoMat);
    const s = rand(.8, 2.2); m.scale.set(s, i % 2 ? s * 2 : s, s);
    m.position.set(cx(z) + side * (halfW(z) + rand(2.5, 14)), H + (i % 2 ? s : s * .4), z); canyon.add(m);
  }
  scene.add(canyon);
  scene.background = new THREE.Color(wd.sky);
  scene.fog.color.set(wd.fog);
}

// ---------------------------------------------------------------- soldier + guns
function makeGun(t) {
  const g = new THREE.Group();
  const add = (geo, col, p, s, r, emissive) => {
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, emissive: emissive || 0 }));
    m.position.set(...p); m.scale.set(...s); if (r) m.rotation.set(...r); g.add(m); return m;
  };
  const dark = 0x2a2d33, metal = 0x6a707a;
  switch (t) {
    case 0: add(BOX, dark, [0, 0, -.1], [.12, .14, .42]); add(BOX, dark, [0, -.14, .05], [.1, .2, .1]); break;
    case 1: [-.14, .14].forEach(x => { add(BOX, 0xc8a030, [x, 0, -.1], [.1, .13, .4]); add(BOX, dark, [x, -.13, .05], [.09, .18, .09]); }); break;
    case 2: add(BOX, dark, [0, 0, -.2], [.14, .18, .62]); add(BOX, dark, [0, -.2, -.12], [.08, .3, .1]); add(CYL, metal, [0, .02, -.6], [.04, .3, .04], [Math.PI / 2, 0, 0]); break;
    case 3: add(BOX, 0x7a4a24, [0, -.02, .15], [.14, .16, .4]); add(CYL, metal, [-.05, .04, -.45], [.05, .9, .05], [Math.PI / 2, 0, 0]); add(CYL, metal, [.05, .04, -.45], [.05, .9, .05], [Math.PI / 2, 0, 0]); add(BOX, 0x5a3418, [0, -.06, -.3], [.14, .1, .3]); break;
    case 4: add(BOX, 0x3a4a2a, [0, 0, -.25], [.15, .2, .9]); add(BOX, dark, [0, -.22, -.15], [.1, .3, .14], [.3, 0, 0]); add(BOX, dark, [0, .16, -.3], [.06, .08, .3]); add(CYL, metal, [0, .03, -.82], [.035, .4, .035], [Math.PI / 2, 0, 0]); break;
    case 5: { add(BOX, dark, [0, 0, 0], [.32, .3, .5]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(CYL, metal, [Math.cos(a) * .1, Math.sin(a) * .1, -.55], [.035, .8, .035], [Math.PI / 2, 0, 0]); } add(CYL, 0xc8a030, [0, -.25, .05], [.12, .2, .12]); break; }
    case 6: add(BOX, 0xe8eef8, [0, 0, -.2], [.18, .22, .8]); add(CYL, 0x4ad8ff, [0, .02, -.7], [.08, .4, .08], [Math.PI / 2, 0, 0], 0x2a90c0); add(BOX, 0x4ad8ff, [0, .14, -.2], [.06, .06, .5], 0, 0x2a90c0); break;
    default: add(BOX, 0x2a1a3a, [0, 0, -.25], [.2, .24, 1.1]); for (let i = 0; i < 4; i++) add(CYL, 0xc46bff, [0, 0, -.4 - i * .25], [.16, .06, .16], [Math.PI / 2, 0, 0], 0x7a2ac0); add(CYL, metal, [0, 0, -.95], [.05, .3, .05], [Math.PI / 2, 0, 0]);
  }
  g.userData.tipZ = t >= 3 ? -1.05 : -.5;
  return g;
}
function makeSoldier(shirt, scale, noAdd) {
  const g = new THREE.Group();
  const m = (geo, col, p, s) => { const x = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col })); x.position.set(...p); x.scale.set(...s); g.add(x); return x; };
  const legL = m(BOX, 0x3a4a2a, [-.15, .35, 0], [.2, .7, .24]), legR = m(BOX, 0x3a4a2a, [.15, .35, 0], [.2, .7, .24]);
  m(BOX, 0x24201a, [-.15, .05, -.05], [.22, .12, .32]); m(BOX, 0x24201a, [.15, .05, -.05], [.22, .12, .32]);
  m(BOX, shirt, [0, 1.0, 0], [.55, .62, .32]);
  m(BOX, 0x4a5a32, [0, 1.02, .02], [.58, .45, .36]);
  m(SPH, 0xf0c090, [0, 1.52, 0], [.2, .22, .2]);
  m(SPH, 0x4a6a2a, [0, 1.6, 0], [.25, .16, .26]);
  m(BOX, 0x4a6a2a, [0, 1.52, -.2], [.4, .04, .12]);
  m(BOX, shirt, [-.32, 1.1, -.25], [.13, .13, .5]); m(BOX, shirt, [.32, 1.1, -.25], [.13, .13, .5]);
  const gunHolder = new THREE.Group(); gunHolder.position.set(0, 1.12, -.5); g.add(gunHolder);
  const flash = new THREE.Mesh(SPH_LO, new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .9 }));
  flash.visible = false; flash.scale.setScalar(.2); g.add(flash);
  g.scale.setScalar(scale || 1);
  g.userData = { legL, legR, gunHolder, flash, tier: -1, gun: null };
  if (!noAdd) scene.add(g);
  return g;
}
function setGun(sol, t) {
  const u = sol.userData; if (u.tier === t) return;
  if (u.gun) u.gunHolder.remove(u.gun);
  u.gun = makeGun(t); u.gunHolder.add(u.gun); u.tier = t;
  u.flash.position.set(0, 1.14, -.5 + u.gun.userData.tipZ);
  u.flash.material.color.set(GUNS[t].color);
}

// ---------------------------------------------------------------- giant bosses (a skeleton or a brute)
function makeBoss(world) {
  const g = new THREE.Group(), mats = [], arms = [];
  const M = (col, em) => { const m = new THREE.MeshLambertMaterial({ color: col, emissive: em || 0 }); m.userData.e = em || 0; mats.push(m); return m; };
  const add = (geo, mat, p, sc, r, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...sc); if (r) m.rotation.set(...r); (parent || g).add(m); return m; };
  const tint = WORLDS[world].bossTint;
  const skel = world === 0 || world === 3 || world === 5 || world === 7;
  if (world === 9) {   // the Canyon King, the monster from the logo
    const fur = M(0x2a8a6a, 0x0a2018), fur2 = M(0x3aa07a), moss = M(0x9ab830), horn = M(0xe8d8b0), rock = M(0xa8987a), eye = M(0xffb020, 0xa06000), dark = M(0x1a1010), tooth = M(0xfff4e0), mouth = M(0x8a2a2a);
    [-1, 1].forEach(s => { add(CYL, fur, [s * .8, 1, 0], [.5, 2, .5]); for (let i = -1; i <= 1; i++) add(CONE, horn, [s * .8 + i * .22, .1, .55], [.08, .3, .08], [Math.PI / 2, 0, 0]); });
    add(SPH, fur, [0, 3.2, 0], [1.7, 1.6, 1.25]); add(SPH, fur2, [0, 3, .6], [1.1, 1.05, .7]);
    add(SPH, fur, [0, 5, .2], [1.05, .95, .95]);
    add(SPH, moss, [0, 5.85, 0], [.75, .25, .6]); add(SPH, moss, [-1.2, 4.4, 0], [.5, .2, .5]); add(SPH, moss, [1.2, 4.4, 0], [.5, .2, .5]);
    [-1, 1].forEach(s => { add(CONE, horn, [s * .75, 6, -.1], [.22, 1.1, .22], [0, 0, -s * .7]); add(CONE, horn, [s * 1.25, 6.6, -.1], [.14, .6, .14], [0, 0, -s * .1]); });
    add(BOX, rock, [0, 5.75, .75], [.42, .42, .3], [.3, .5, .4]); add(BOX, rock, [-.42, 5.55, .8], [.22, .22, .2], [.5, .2, .3]); add(BOX, rock, [.45, 5.6, .78], [.25, .2, .2], [.2, .6, .1]);
    add(SPH, eye, [-.38, 5.2, .82], [.2, .17, .1]); add(SPH, eye, [.38, 5.2, .82], [.2, .17, .1]);
    add(SPH, dark, [-.36, 5.2, .9], [.07, .1, .05]); add(SPH, dark, [.36, 5.2, .9], [.07, .1, .05]);
    add(BOX, fur, [-.38, 5.42, .85], [.38, .09, .08], [0, 0, -.35]); add(BOX, fur, [.38, 5.42, .85], [.38, .09, .08], [0, 0, .35]);
    add(SPH, mouth, [0, 4.55, .8], [.65, .28, .2]);
    for (let i = -3; i <= 3; i++) add(CONE, tooth, [i * .17, 4.72, .95], [.07, .2, .05], [Math.PI, 0, 0]);
    for (let i = -2; i <= 2; i++) add(CONE, tooth, [i * .2, 4.36, .95], [.06, .16, .05]);
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(s * 1.75, 4.3, 0); g.add(sh); arms.push(sh);
      add(SPH, fur, [0, 0, 0], [.8, .8, .8], 0, sh); add(SPH, moss, [0, .55, 0], [.45, .18, .45], 0, sh);
      add(CYL, fur, [0, -1.2, 0], [.45, 2, .45], 0, sh); add(SPH, fur2, [0, -2.5, .1], [.65, .55, .65], 0, sh);
      for (let i = -1; i <= 1; i++) add(CONE, horn, [i * .3, -2.75, .55], [.1, .45, .1], [Math.PI / 2 + .4, 0, 0], sh);
    });
  } else if (skel) {
    const ghostly = world === 7;
    const bone = M(ghostly ? 0xc8d8ff : world === 3 ? 0xffc8a8 : 0xf4e8d8, ghostly ? 0x2a40a0 : world === 3 ? 0x501400 : 0x2a1a10), dark = M(0x1a1010);
    const glow = ghostly ? M(0x8ab0ff, 0x4060ff) : M(0xffd23a, world === 3 ? 0xff5a00 : 0xd89000), eye = ghostly ? M(0x60ffe0, 0x20c0a0) : M(0xff3a20, 0xff2000);
    [-1, 1].forEach(s => { add(CYL, bone, [s * .55, 1.1, 0], [.17, 2.2, .17]); add(SPH, bone, [s * .55, 2.25, 0], [.22, .22, .22]); add(SPH, bone, [s * .55, .12, .2], [.28, .14, .45]); });
    add(SPH, bone, [0, 2.4, 0], [.85, .35, .5]);
    for (let i = 0; i < 7; i++) add(BOX, bone, [0, 2.75 + i * .33, -.35], [.24, .22, .24]);
    add(SPH, glow, [0, 3.95, .05], [.9, 1, .65]);
    for (let i = 0; i < 6; i++) {
      const piv = new THREE.Group(); piv.position.set(0, 3.25 + i * .3, -.15); piv.rotation.y = Math.PI / 8; g.add(piv);
      const rad = 1.05 - Math.abs(i - 3) * .07;
      add(new THREE.TorusGeometry(1, .09, 6, 16, Math.PI * 1.25), bone, [0, 0, 0], [rad, rad * .85, 1], [Math.PI / 2, 0, 0], piv);
    }
    add(SPH, bone, [0, 5.3, .1], [.95, .35, .55]);   // collar bones
    add(SPH, bone, [0, 6.1, .15], [.72, .78, .72]);   // skull
    add(SPH, dark, [-.27, 6.15, .7], [.2, .22, .1]); add(SPH, dark, [.27, 6.15, .7], [.2, .22, .1]);
    add(SPH, eye, [-.27, 6.15, .76], [.08, .08, .05]); add(SPH, eye, [.27, 6.15, .76], [.08, .08, .05]);
    add(BOX, bone, [0, 5.55, .35], [.55, .2, .4]);
    for (let i = -2; i <= 2; i++) add(BOX, dark, [i * .1, 5.68, .56], [.03, .1, .02]);
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(s * 1.15, 5.2, 0); g.add(sh); arms.push(sh);
      add(SPH, bone, [0, 0, 0], [.3, .3, .3], 0, sh);
      add(CYL, bone, [0, -1, 0], [.13, 2, .13], 0, sh);
      add(SPH, bone, [0, -2, 0], [.18, .18, .18], 0, sh);
      add(CYL, bone, [0, -2.9, 0], [.11, 1.8, .11], 0, sh);
      add(SPH, bone, [0, -3.9, 0], [.28, .32, .15], 0, sh);
    });
  } else {
    const skin = M(tint, world === 5 ? 0x5a3a00 : 0x101010), light = M(new THREE.Color(tint).lerp(new THREE.Color(0xffffff), .35).getHex());
    const eye = M(0xffe040, 0xffa000), dark = M(0x1a1a1a);
    [-1, 1].forEach(s => { add(CYL, skin, [s * .75, 1, 0], [.48, 2, .48]); add(BOX, dark, [s * .75, .1, .15], [.7, .25, .9]); });
    add(SPH, skin, [0, 3.3, 0], [1.6, 1.55, 1.15]);
    add(SPH, light, [0, 3, .55], [1.05, 1, .7]);
    add(BOX, dark, [0, 2.05, .2], [2.4, .35, 1.6]);
    add(SPH, skin, [0, 5, .35], [.62, .62, .6]);
    add(SPH, eye, [-.22, 5.1, .9], [.1, .08, .05]); add(SPH, eye, [.22, 5.1, .9], [.1, .08, .05]);
    add(BOX, M(0xffffff), [0, 4.72, .9], [.45, .1, .06]);
    for (let i = -2; i <= 2; i++) add(CONE, M(world === 1 ? 0xffffff : 0xffcf3a), [i * .22, 5.55 - Math.abs(i) * .08, .2 - Math.abs(i) * .05], [.12, .55, .12], [-.3, 0, i * -.25]);
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(s * 1.75, 4.3, 0); g.add(sh); arms.push(sh);
      add(SPH, skin, [0, 0, 0], [.75, .75, .75], 0, sh);
      add(CYL, skin, [0, -1.2, 0], [.42, 2, .42], 0, sh);
      add(SPH, skin, [0, -2.5, 0], [.6, .6, .6], 0, sh);
    });
  }
  g.scale.setScalar(1.4);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 512, height: 180 })), depthTest: false, transparent: true }));
  label.scale.set(4.8 / 1.4, 1.7 / 1.4, 1); label.position.y = 7; g.add(label);
  g.userData = { mats, arms, label, skel, lastHp: -1 };
  scene.add(g);
  return g;
}
function drawBossLabel(m) {
  const u = m.mesh.userData, hp = Math.max(0, Math.ceil(m.hp));
  if (hp === u.lastHp) return; u.lastHp = hp;
  const cv = u.label.material.map.image, ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.save(); ctx.transform(1, 0, -.12, 1, 10, 0);
  bigText(ctx, hp, cv.width / 2, cv.height / 2, 150);
  ctx.restore();
  u.label.material.map.needsUpdate = true;
}
function makeHeroModel(kind) {
  if (kind === 'cannon') {
    const g = new THREE.Group(), iron = new THREE.MeshLambertMaterial({ color: 0x3a3e46 }), wood = new THREE.MeshLambertMaterial({ color: 0x8a5a2a }), gold = new THREE.MeshLambertMaterial({ color: 0xd8a030 });
    const b = new THREE.Mesh(CYL, iron); b.scale.set(.42, 1.9, .42); b.rotation.x = Math.PI / 2 - .15; b.position.set(0, 1, -.35); g.add(b);
    const r = new THREE.Mesh(CYL, gold); r.scale.set(.48, .16, .48); r.rotation.x = Math.PI / 2 - .15; r.position.set(0, 1.12, -1.2); g.add(r);
    const base = new THREE.Mesh(BOX, wood); base.scale.set(1, .45, 1.4); base.position.set(0, .45, 0); g.add(base);
    [-1, 1].forEach(s => [-.45, .45].forEach(z => { const w = new THREE.Mesh(CYL, wood); w.scale.set(.38, .14, .38); w.rotation.z = Math.PI / 2; w.position.set(s * .58, .38, z); g.add(w); }));
    g.userData = { flash: new THREE.Mesh(SPH_LO, new THREE.MeshBasicMaterial({ color: 0xffc060 })) };
    g.userData.flash.visible = false; g.userData.flash.position.set(0, 1.25, -1.5); g.userData.flash.scale.setScalar(.4); g.add(g.userData.flash);
    return g;
  }
  const g = makeSoldier(kind === 'knight' ? 0x2f4fb8 : 0xb0b8c8, 1.35, true);
  if (kind === 'knight') {
    const xb = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x6a4020 }), gold = new THREE.MeshLambertMaterial({ color: 0xe0b040 });
    const st = new THREE.Mesh(BOX, wood); st.scale.set(.12, .12, .8); st.position.z = -.2; xb.add(st);
    const bow = new THREE.Mesh(BOX, gold); bow.scale.set(.95, .07, .08); bow.position.z = -.55; xb.add(bow);
    g.userData.gunHolder.add(xb);
    const cape = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a3a9a })); cape.scale.set(.6, .8, .06); cape.position.set(0, .95, .22); g.add(cape);
    g.userData.flash.material.color.set(0xe8f4ff); g.userData.flash.position.set(0, 1.14, -1.1);
  } else {
    setGun(g, 5);
    const vis = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xff3030 })); vis.scale.set(.3, .06, .05); vis.position.set(0, 1.55, -.22); g.add(vis);
  }
  return g;
}

// ---------------------------------------------------------------- labels (canvas textures)
function makeLabel(w, h, pxW) {
  const cv = document.createElement('canvas'); cv.width = pxW; cv.height = Math.round(pxW * h / w);
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  mesh.userData = { cv, ctx: cv.getContext('2d'), tex };
  return mesh;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function bigText(ctx, t, x, y, size, fill) {
  ctx.font = `900 ${size}px ${'Trebuchet MS, Arial, sans-serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * .16; ctx.strokeStyle = '#000'; ctx.strokeText(t, x, y); ctx.fillStyle = fill || '#fff'; ctx.fillText(t, x, y);
}

// ---------------------------------------------------------------- audio
let actx = null;
function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return actx; }
let lastShot = 0;
function sfx(kind) {
  if (!save.sound) return; const a = audio(); if (!a) return;
  const t = a.currentTime;
  if (kind === 'shot') { if (t - lastShot < .05) return; lastShot = t; }
  const o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination);
  const S = {
    shot: ['square', 520, 160, .05, .035], pop: ['triangle', 300, 90, .09, .06], hurt: ['sawtooth', 160, 50, .3, .18],
    reward: ['triangle', 520, 1040, .25, .14], flip: ['sine', 400, 900, .2, .12], win: ['triangle', 440, 1320, .6, .16],
    lose: ['sawtooth', 300, 60, .8, .16], boss: ['sawtooth', 90, 60, 1, .2], crate: ['square', 200, 120, .04, .03],
  }[kind];
  o.type = S[0]; o.frequency.setValueAtTime(S[1], t); o.frequency.exponentialRampToValueAtTime(S[2], t + S[3]);
  g.gain.setValueAtTime(S[4], t); g.gain.exponentialRampToValueAtTime(.001, t + S[3]);
  o.start(t); o.stop(t + S[3] + .02);
}

// ---------------------------------------------------------------- game state
let G = null;             // the level being played
let mode = 'menu';
const hero = makeSoldier(0x2f6fe0, 1.15);
const allyModels = [];
let curWorld = -1;
function worldOf(L) { return Math.min(WORLDS.length - 1, ((L - 1) / 5) | 0); }
function setWorld(w) { if (w !== curWorld) { curWorld = w; buildCanyon(WORLDS[w]); } }

function plan(L) {
  const boss = L % 5 === 0;
  const hpMul = 1 + (L - 1) * .16 + Math.max(0, L - 12) * .05 - Math.max(0, L - 25) * .07 - Math.max(0, L - 40) * .1 + Math.max(0, L - LEVELS) * .1;
  let total = Math.min(620, 36 + L * 13); if (boss) total = Math.round(total * .6);
  return {
    L, boss, hpMul, total, world: worldOf(L),
    weights: {
      grub: 10, imp: L >= 2 ? 3 + L * .15 : 0, bat: L >= 4 ? 2 + L * .1 : 0, ogre: L >= 3 ? .7 + L * .06 : 0,
      spider: L >= 8 ? 2 + L * .07 : 0, slime: L >= 12 ? 1 + L * .02 : 0, ghost: L >= 17 ? 1.4 + L * .04 : 0,
      shield: L >= 22 ? .8 + L * .02 : 0, golem: L >= 27 ? .25 + L * .01 : 0,
    },
    packGap: Math.max(1.05, 2.6 - L * .05), packSize: 3 + L * .35,
  };
}
function startLevel(L) {
  L = Math.max(1, L | 0);
  const P = plan(L);
  setWorld(P.world);
  clearLevel();
  G = {
    P, L, t: 0, spawned: 0, killed: 0, spawnT: .5, rowT: 2.2, rows: 0, bossSpawned: false, bossMon: null,
    mons: [], bullets: [], parts: [], gates: [], crates: [], hgates: [], heroes: [], gid: 1, hg2: false,
    tier: save.cheats.gun && save.cheatOn ? 7 : save.up.gun, rateMul: 1 + .1 * save.up.rate, dmgMul: 1 + .15 * save.up.dmg,
    allies: save.up.ally, hearts: 5 + save.up.hp, maxHearts: 5 + save.up.hp, lost: 0,
    coins: 0, x: 0, tx: 0, cool: 0, allyCool: 0, shake: 0, over: false, endT: 0, won: false,
  };
  hero.position.set(0, 0, 0); hero.visible = true;
  syncAllies(); updateGunHud(); updateHud();
  showOnly(null); $('hud').classList.remove('hide');
  $('bossWrap').classList.add('hide');
  mode = 'play';
  banner(`Level ${L}`, P.boss ? `👑 BOSS: ${WORLDS[P.world].boss}` : WORLDS[P.world].name, true);
  if (L >= 4 && !P.boss) {
    const x = pick([-3, 3]);
    makeHordeGate(x, 5.6, -40, L >= 12 ? pick([2, 3, 3, 4]) : pick([2, 3]));
    if (L >= 9) makeHordeGate(-x, 5.6, -40, 2);
  }
  const fresh = BESTIARY.find(b => b.from === L && b.from > 1);
  if (fresh) setTimeout(() => { if (G && G.L === L) banner('NEW MONSTER!', fresh.ic + ' ' + MON[fresh.k].name + ': ' + fresh.tip.split('.')[0], false, 3.2); }, 2600);
  if (L === 1) hint('Drag left / right. Shoot the crate to upgrade your gun!', 5);
  else if (L === 2) hint('Shoot through blue gates to multiply your bullets!', 5);
  else if (L === 3) hint('Free the frozen hero: shoot the pedestal to 0!', 5);
  else if (L === 4) hint('Purple gates multiply monsters. Shoot them down!', 5);
}
function clearLevel() {
  if (!G) return;
  G.gates.forEach(g => scene.remove(g.mesh)); G.crates.forEach(c => scene.remove(c.mesh));
  G.hgates.forEach(h => scene.remove(h.mesh)); G.heroes.forEach(h => scene.remove(h.mesh));
  G.mons.forEach(m => m.mesh && scene.remove(m.mesh));
  G = null;
  for (const k in monMeshes) monMeshes[k].count = 0;
  bulletMesh.count = 0; partMesh.count = 0;
}
function syncAllies() {
  while (allyModels.length < G.allies) allyModels.push(makeSoldier(0x3aa04a, .95));
  allyModels.forEach((a, i) => a.visible = i < G.allies);
}
const ALLY_OFF = [[-1.5, .8], [1.5, .8], [-2.7, 1.3], [2.7, 1.3]];

// ---------------------------------------------------------------- spawning
function spawnMon(type, z, u) {
  const d = MON[type];
  const hp = d.hp * G.P.hpMul * (type === 'boss' ? 1 + G.P.world * .32 : 1);
  const m = { type, d, hp, max: hp, z, u: u == null ? rand(-1, 1) : u, x: 0, ph: Math.random() * 6.3, hit: 0, sp: d.speed * rand(.9, 1.1), dead: false };
  m.x = cx(z) + m.u * (halfW(z) - .7);
  G.mons.push(m);
  return m;
}
function weightedType(w) {
  let s = 0; for (const k in w) s += w[k];
  let r = Math.random() * s; for (const k in w) { r -= w[k]; if (r <= 0) return k; }
  return 'grub';
}
function spawnTick(dt) {
  const P = G.P;
  if (P.boss && !G.bossSpawned && G.spawned >= P.total * .35) {
    G.bossSpawned = true; G.bossMon = spawnMon('boss', FAR, 0); G.bossMon.mesh = makeBoss(P.world);
    $('bossName').textContent = '👑 ' + WORLDS[P.world].boss; $('bossWrap').classList.remove('hide');
    banner('BOSS!', WORLDS[P.world].boss); sfx('boss');
  }
  G.spawnT -= dt;
  if (G.spawnT > 0 || G.spawned >= P.total) return;
  G.spawnT = P.packGap * rand(.8, 1.2);
  const type = weightedType(P.weights);
  let n = type === 'ogre' || type === 'golem' ? 1 + (Math.random() < .3 ? 1 : 0)
    : type === 'slime' || type === 'shield' ? Math.max(2, Math.round(P.packSize * rand(.3, .5)))
    : Math.round(P.packSize * rand(.7, 1.3));
  n = Math.min(n, P.total - G.spawned);
  const u0 = rand(-.6, .6);
  for (let i = 0; i < n; i++) {
    if (G.mons.length >= 1400) break;
    spawnMon(type, FAR - rand(0, 5), clamp(u0 + rand(-.5, .5), -1, 1));
    G.spawned++;
  }
}

// rows of gates and crates that drift down the canyon
function heroDps() {
  const g = GUNS[G.tier];
  return g.rate * G.rateMul * g.dmg * G.dmgMul * g.n * (1 + G.allies * .35) * (1 + g.pierce * .3);
}
function makeGate(kind, x, w, move) {
  const id = G.gid++;
  const mesh = new THREE.Group();
  const postMat = new THREE.MeshLambertMaterial({ color: 0x8a8f9a });
  [-1, 1].forEach(s => { const p = new THREE.Mesh(BOX, postMat); p.scale.set(.22, 2.2, .22); p.position.set(s * w / 2, 1.1, 0); mesh.add(p); });
  const bar = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xffd23a })); bar.scale.set(w, .2, .24); bar.position.y = 2.2; mesh.add(bar);
  const panel = makeLabel(w - .2, 1.9, 256); panel.position.set(0, 1.1, 0); mesh.add(panel);
  const g = { id, kind, x, w, z: -33, mesh, panel, charge: 0, need: 10 + G.L, move, dirty: true, pulse: 0 };
  mesh.position.set(x, 0, g.z); scene.add(mesh);
  G.gates.push(g); return g;
}
function drawGate(g) {
  const { ctx, cv, tex } = g.panel.userData, W2 = cv.width, H2 = cv.height;
  ctx.clearRect(0, 0, W2, H2);
  const good = g.kind !== 'div2';
  const grd = ctx.createLinearGradient(0, 0, 0, H2);
  if (good) { grd.addColorStop(0, 'rgba(80,170,255,.75)'); grd.addColorStop(1, 'rgba(30,90,220,.55)'); }
  else { grd.addColorStop(0, 'rgba(255,90,90,.75)'); grd.addColorStop(1, 'rgba(200,30,30,.55)'); }
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W2, H2);
  const txt = { x2: '×2', x3: '×3', pow: 'POWER', div2: '÷2' }[g.kind];
  bigText(ctx, txt, W2 / 2, H2 * .4, g.kind === 'pow' ? H2 * .22 : H2 * .42);
  if (g.kind === 'pow') bigText(ctx, 'DMG +50%', W2 / 2, H2 * .7, H2 * .14, '#ffe14a');
  if (!good) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; rr(ctx, W2 * .12, H2 * .76, W2 * .76, H2 * .1, 8); ctx.fill();
    ctx.fillStyle = '#7ad0ff'; rr(ctx, W2 * .12, H2 * .76, W2 * .76 * Math.min(1, g.charge / g.need), H2 * .1, 8); ctx.fill();
  }
  tex.needsUpdate = true; g.dirty = false;
}
function makeCrate(x, reward) {
  const mesh = new THREE.Group();
  let hero = null;
  if (reward === 'rescue') {
    const have = G.heroes.map(h => h.kind);
    hero = pick(Object.keys(HEROES).filter(k => !have.includes(k)));
    const stone = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x9aa0aa })); stone.scale.set(2.4, .9, 1.8); stone.position.y = .45; mesh.add(stone);
    const fig = makeHeroModel(hero); fig.position.set(0, .9, 0); fig.rotation.y = Math.PI * .15; mesh.add(fig);
    const icy = G.P.world === 1 || G.P.world === 4;
    if (icy) {
      const ice = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xbfeaff, transparent: true, opacity: .55, emissive: 0x204060 }));
      ice.scale.set(2.1, 2.9, 1.6); ice.position.y = 2.35; mesh.add(ice);
    } else {
      const bar = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(CYL, bar); b.scale.set(.05, 2.8, .05); b.position.set(-.9 + i * .3, 2.3, .75); mesh.add(b); }
      const top = new THREE.Mesh(BOX, bar); top.scale.set(2.1, .15, 1.6); top.position.y = 3.7; mesh.add(top);
    }
    const label = makeLabel(2.4, 1.1, 256); label.position.set(0, .45, .92); mesh.add(label);
    const hp = Math.max(30, Math.round(heroDps() * rand(4.5, 6) / 5) * 5);
    const c = { x, z: -33, hp, max: hp, reward, mesh, hero, label, dirty: true, shake: 0, lastDraw: 0 };
    mesh.position.set(x, 0, c.z); scene.add(mesh);
    G.crates.push(c); return c;
  }
  const box = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: reward === 'gun' ? 0xc8902a : 0x8a5a2a }));
  box.scale.set(2.2, 1.2, 1.2); box.position.y = .6; mesh.add(box);
  const trim = new THREE.MeshLambertMaterial({ color: reward === 'gun' ? 0xffd23a : 0x5a3a18 });
  [[0, 1.2, 0, 2.3, .12, 1.3], [-1.1, .6, 0, .12, 1.25, 1.3], [1.1, .6, 0, .12, 1.25, 1.3]].forEach(([a, b, c, d, e, f]) => {
    const t = new THREE.Mesh(BOX, trim); t.position.set(a, b, c); t.scale.set(d, e, f); mesh.add(t);
  });
  // preview of the prize on top
  if (reward === 'gun' && G.tier < 7) { const gm = makeGun(G.tier + 1); gm.scale.setScalar(1.6); gm.rotation.y = Math.PI / 2; gm.position.set(0, 1.55, 0); mesh.add(gm); }
  const label = makeLabel(2.4, 1.1, 256); label.position.set(0, .75, .62); mesh.add(label);
  const hp = Math.max(10, Math.round(heroDps() * rand(2.4, 3.6) / 5) * 5);
  const c = { x, z: -33, hp, max: hp, reward, mesh, hero, label, dirty: true, shake: 0, lastDraw: 0 };
  mesh.position.set(x, 0, c.z); scene.add(mesh);
  G.crates.push(c); return c;
}
function drawCrate(c) {
  const { ctx, cv, tex } = c.label.userData, W2 = cv.width, H2 = cv.height, R = REWARDS[c.reward];
  ctx.clearRect(0, 0, W2, H2);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, 6, 6, W2 - 12, H2 - 12, 18); ctx.fill();
  bigText(ctx, Math.ceil(c.hp), W2 / 2, H2 * .4, H2 * .46);
  const what = c.reward === 'rescue' ? HEROES[c.hero].ic + ' ' + HEROES[c.hero].name.toUpperCase() : R.ic + ' ' + (c.reward === 'gun' && G.tier < 7 ? GUNS[G.tier + 1].name.toUpperCase() : R.label);
  bigText(ctx, what, W2 / 2, H2 * .8, H2 * (what.length > 16 ? .16 : .2), R.col);
  tex.needsUpdate = true; c.dirty = false;
}
function rewardPool() {
  const p = [];
  if (G.tier < 7) p.push('gun', 'gun', 'gun');
  p.push('rate', 'dmg', 'dmg');
  if (G.allies < 4) p.push('ally');
  if (G.hearts < G.maxHearts) p.push('heal');
  return p;
}
function spawnRow() {
  G.rows++;
  const L = G.L, r = Math.random();
  const goodKinds = L >= 6 ? ['x2', 'x2', 'x3', 'pow'] : L >= 2 ? ['x2', 'x2', 'pow'] : ['x2'];
  const freeSpot = G.heroes.length < 2 && !G.crates.some(c => c.reward === 'rescue');
  if (L >= 3 && freeSpot && ((L === 3 && G.rows === 2) || Math.random() < .16)) {
    const x = pick([-3, 3]); makeCrate(x, 'rescue');
    if (Math.random() < .5) makeGate(pick(goodKinds), -x, 5.4);
    return;
  }
  if (G.rows === 1 && L <= 2) { makeCrate(L === 1 ? 0 : -3, 'gun'); if (L === 2) makeGate('x2', 3, 5.4); return; }
  if (r < .42) {
    const x = pick([-3, 3]);
    makeCrate(x, pick(rewardPool()));
    if (Math.random() < .6) makeGate(Math.random() < .3 + L * .02 ? 'div2' : pick(goodKinds), -x, 5.4);
  } else if (r < .8) {
    const good = pick(goodKinds), bad = L >= 3 && Math.random() < .6 ? 'div2' : pick(goodKinds);
    const flip = Math.random() < .5;
    makeGate(flip ? good : bad, -3, 5.6); makeGate(flip ? bad : good, 3, 5.6);
  } else {
    makeGate(pick(goodKinds), 0, 4.2, { amp: 3.4, ph: Math.random() * 6.3, sp: 1 + L * .02 });
  }
}

// purple horde gates: monsters walking through get copied
function makeHordeGate(x, w, z, mult) {
  const mesh = new THREE.Group();
  const wood = new THREE.MeshLambertMaterial({ color: 0x6a4a2a });
  [-1, 1].forEach(s => { const p = new THREE.Mesh(BOX, wood); p.scale.set(.32, 2.7, .32); p.position.set(s * w / 2, 1.35, 0); mesh.add(p); });
  const top = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x8a3ad8 })); top.scale.set(w + .4, .25, .4); top.position.y = 2.7; mesh.add(top);
  const panel = makeLabel(w - .25, 2.3, 256); panel.position.set(0, 1.25, .05); mesh.add(panel);
  const hp = Math.max(60, Math.round(heroDps() * rand(10, 13) / 10) * 10);
  const h = { x, w, z, mult, hp, max: hp, mesh, panel, dirty: true, lastDraw: 0, clones: 0, cap: 30 + G.L * 4, shake: 0 };
  mesh.position.set(x, 0, z); scene.add(mesh); G.hgates.push(h); return h;
}
function drawHordeGate(h) {
  const { ctx, cv, tex } = h.panel.userData, W2 = cv.width, H2 = cv.height;
  ctx.clearRect(0, 0, W2, H2);
  const grd = ctx.createLinearGradient(0, 0, 0, H2); grd.addColorStop(0, 'rgba(190,90,255,.85)'); grd.addColorStop(1, 'rgba(110,30,200,.7)');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, W2, H2);
  bigText(ctx, '×' + h.mult, W2 / 2, H2 * .38, H2 * .44);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, W2 * .1, H2 * .72, W2 * .8, H2 * .16, 10); ctx.fill();
  ctx.fillStyle = '#ff5a8a'; rr(ctx, W2 * .1, H2 * .72, Math.max(0, W2 * .8 * h.hp / h.max), H2 * .16, 10); ctx.fill();
  bigText(ctx, Math.ceil(h.hp), W2 / 2, H2 * .8, H2 * .14);
  tex.needsUpdate = true; h.dirty = false;
}
function addHero(kind) {
  const used = G.heroes.map(h => h.spot);
  const spot = SPOTS.findIndex((_, i) => !used.includes(i)); if (spot < 0) return;
  const mesh = new THREE.Group();
  const plinth = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x9aa0aa })); plinth.scale.set(1.5, .6, 1.5); plinth.position.y = .3; mesh.add(plinth);
  const fig = makeHeroModel(kind); fig.position.y = .6; mesh.add(fig);
  mesh.position.set(SPOTS[spot].x, 0, SPOTS[spot].z); scene.add(mesh);
  G.heroes.push({ kind, spot, mesh, fig, cool: .3 });
  burst(SPOTS[spot].x, 1.5, SPOTS[spot].z, 0x9ae8ff, 20, .2);
}
function heroTick(dt) {
  for (const h of G.heroes) {
    const fig = h.fig;
    if (fig.userData.flashT > 0) { fig.userData.flashT -= dt; if (fig.userData.flashT <= 0) fig.userData.flash.visible = false; }
    h.cool -= dt; if (h.cool > 0 || G.over) continue;
    const x = h.mesh.position.x, z = h.mesh.position.z - 1;
    let best = null, bd = 1e9;
    for (const m of G.mons) { if (m.z < RANGE + 4 || m.dead) continue; const d = (m.x - x) ** 2 + (m.z - z) ** 2 - (m.type === 'boss' ? 400 : 0); if (d < bd) { bd = d; best = m; } }
    if (!best) continue;
    const gun = HEROES[h.kind].gun;
    h.cool = 1 / (gun.rate * G.rateMul);
    const tz = best.z + (best.sp * Math.sqrt(bd > 0 ? bd : 1) / gun.speed);
    const ang = Math.atan2(best.x - x, -(tz - z));
    fig.rotation.y = -ang;
    fire(x, z, gun, G.dmgMul * (1 + G.L * .12), ang);
    fig.userData.flash.visible = true; fig.userData.flashT = .06;
    if (h.kind === 'cannon') sfx('pop');
  }
}

// ---------------------------------------------------------------- shooting
function fire(x, z, t, dmgMul, aim) {
  const g = typeof t === 'number' ? GUNS[t] : t;
  for (let i = 0; i < g.n; i++) {
    if (G.bullets.length >= MAXB) return;
    let ang = (Math.random() - .5) * g.spread * 2, off = 0;
    if (g.side) off = (i - (g.n - 1) / 2) * g.side * 2;
    else if (g.n > 1) ang = ((i / (g.n - 1)) - .5) * g.spread * 2 + (Math.random() - .5) * .04;
    ang += aim || 0;
    G.bullets.push({ x: x + off, z, pz: z, vx: Math.sin(ang) * g.speed, vz: -Math.cos(ang) * g.speed, dmg: g.dmg * dmgMul, size: g.size, color: g.color, pierce: g.pierce, pierceGun: g.pierce > 0, splash: g.splash || 0, gate: 0, hits: null });
  }
}
function shootTick(dt) {
  const g = GUNS[G.tier];
  G.cool -= dt;
  if (G.cool <= 0) {
    G.cool += 1 / (g.rate * G.rateMul);
    if (G.cool < 0) G.cool = 0;
    fire(G.x, -.9, G.tier, G.dmgMul);
    hero.userData.flash.visible = true; hero.userData.flashT = .05; hero.userData.kick = .12;
    sfx('shot');
  }
  if (G.allies > 0) {
    const at = Math.max(0, G.tier - 2), ag = GUNS[at];
    G.allyCool -= dt;
    if (G.allyCool <= 0) {
      G.allyCool += 1 / (ag.rate * G.rateMul * .7); if (G.allyCool < 0) G.allyCool = 0;
      for (let i = 0; i < G.allies; i++) { const a = allyModels[i]; fire(a.position.x, a.position.z - .8, at, G.dmgMul * .8); a.userData.flash.visible = true; a.userData.flashT = .05; }
    }
  }
}
function cloneBullet(b, dx, dAng, gateId) {
  if (G.bullets.length >= MAXB) return;
  const sp = Math.hypot(b.vx, b.vz), a = Math.atan2(b.vx, -b.vz) + dAng;
  G.bullets.push(Object.assign({}, b, { x: b.x + dx, vx: Math.sin(a) * sp, vz: -Math.cos(a) * sp, gate: gateId, hits: null }));
}

// ---------------------------------------------------------------- particles + floating text
function burst(x, y, z, color, n, s) {
  for (let i = 0; i < n && G.parts.length < MAXP; i++)
    G.parts.push({ x, y, z, vx: rand(-3, 3), vy: rand(2, 6), vz: rand(-3, 3), life: rand(.35, .7), s: (s || .18) * rand(.6, 1.3), color });
}
const floats = [];
function floatText(txt, x, y, z, color) {
  const el = document.createElement('div'); el.className = 'float out';
  el.style.cssText = `position:fixed;font-weight:900;font-size:20px;color:${color || '#fff'};pointer-events:none;z-index:7;transform:translate(-50%,-50%);white-space:nowrap`;
  el.textContent = txt; document.body.appendChild(el);
  floats.push({ el, p: new THREE.Vector3(x, y, z), life: 1 });
}

// ---------------------------------------------------------------- main update
function damageMon(m, dmg, b) {
  if (m.d.armor && b && !b.pierceGun && !b.splash) { dmg *= m.d.armor; if (Math.random() < .25) G.parts.length < MAXP && G.parts.push({ x: m.x, y: 1, z: m.z + .7, vx: rand(-2, 2), vy: rand(2, 4), vz: rand(0, 2), life: .25, s: .08, color: 0xffe060 }); }
  m.hp -= dmg; m.hit = .08;
  if (m.type !== 'boss' && m.type !== 'ogre' && m.type !== 'golem' && m.type !== 'shield') m.z -= .04;
  if (m.hp <= 0 && !m.dead) {
    m.dead = true; G.killed++;
    const c = Math.round(m.d.coin * (1 + .2 * save.up.coin) * (m.type === 'boss' ? G.L / 5 : 1));
    G.coins += c;
    burst(m.x, .6, m.z, m.type === 'boss' ? 0xf4e8d8 : m.d.color, m.type === 'boss' ? 60 : m.type === 'ogre' ? 14 : 5, m.type === 'boss' ? .4 : .18);
    if (m.type === 'boss') { scene.remove(m.mesh); for (let i = 0; i < 4; i++) burst(m.x + rand(-2, 2), rand(2, 7), m.z, 0xffd23a, 15, .35); $('bossWrap').classList.add('hide'); banner('BOSS DOWN!', '+' + c + ' 🪙', true); sfx('win'); G.shake = .6; }
    else if (m.type === 'ogre' || m.type === 'golem' || m.type === 'shield') { floatText('+' + c, m.x, 2, m.z, '#ffcf3a'); sfx('pop'); }
    if (m.d.split) {
      const n = m.d.splitN || 2;
      for (let i = 0; i < n; i++) spawnMon(m.d.split, m.z + rand(-.4, .4), clamp(m.u + rand(-.3, .3), -1, 1));
      G.P.total += n; G.spawned += n;
      if (m.type === 'golem') burst(m.x, 1, m.z, 0xc0602a, 16, .3);
    }
    else if (Math.random() < .3) sfx('pop');
  }
}
function update(dt) {
  G.t += dt;
  // move soldier
  G.tx = clamp(G.tx, -5.1, 5.1);
  G.x += (G.tx - G.x) * Math.min(1, dt * 14);
  const moving = Math.abs(G.tx - G.x) > .05;
  hero.position.x = G.x;
  const u = hero.userData;
  u.walk = (u.walk || 0) + dt * (moving ? 14 : 0);
  u.legL.rotation.x = Math.sin(u.walk) * .5; u.legR.rotation.x = -Math.sin(u.walk) * .5;
  u.kick = Math.max(0, (u.kick || 0) - dt); u.gunHolder.position.z = -.5 + u.kick * .8;
  allyModels.forEach((a, i) => {
    if (i >= G.allies) return;
    const tx = clamp(G.x + ALLY_OFF[i][0], -5.4, 5.4);
    a.position.x += (tx - a.position.x) * Math.min(1, dt * 8); a.position.z = ALLY_OFF[i][1];
    setGun(a, Math.max(0, G.tier - 2));
  });
  [hero, ...allyModels].forEach(s => { const v = s.userData; if (v.flashT > 0) { v.flashT -= dt; if (v.flashT <= 0) v.flash.visible = false; } });

  if (!G.over) {
    spawnTick(dt);
    G.rowT -= dt;
    if (G.rowT <= 0 && G.spawned < G.P.total) { G.rowT = Math.max(4.5, 7 - G.L * .05); spawnRow(); }
    shootTick(dt);
    heroTick(dt);
    if (G.L >= 7 && !G.P.boss && !G.hg2 && G.spawned >= G.P.total * .5 && G.hgates.length === 0) { G.hg2 = true; makeHordeGate(pick([-3, 3]), 5.6, -40, pick([2, 3])); }
  }
  for (const h of G.hgates) {
    h.shake = Math.max(0, h.shake - dt * 6);
    h.mesh.position.x = h.x + Math.sin(G.t * 60) * h.shake * .06;
    if (h.dirty && G.t - h.lastDraw > .06) { drawHordeGate(h); h.lastDraw = G.t; }
  }

  // gates & crates drift toward the soldier
  for (let i = G.gates.length - 1; i >= 0; i--) {
    const g = G.gates[i];
    g.z += 2.6 * dt;
    if (g.move) g.x = Math.sin(G.t * g.move.sp + g.move.ph) * g.move.amp;
    g.pulse = Math.max(0, g.pulse - dt * 4);
    g.mesh.position.set(g.x, 0, g.z); g.mesh.scale.setScalar(1 + g.pulse * .08);
    if (g.dirty) drawGate(g);
    if (g.z > -4) { g.mesh.position.y -= (g.z + 4) * 2; }
    if (g.z > -2.5) { scene.remove(g.mesh); G.gates.splice(i, 1); }
  }
  for (let i = G.crates.length - 1; i >= 0; i--) {
    const c = G.crates[i];
    c.z += 2.6 * dt; c.shake = Math.max(0, c.shake - dt * 6);
    c.mesh.position.set(c.x + Math.sin(G.t * 60) * c.shake * .08, 0, c.z);
    if (c.dirty && G.t - c.lastDraw > .06) { drawCrate(c); c.lastDraw = G.t; }
    if (c.z > -3.2) { burst(c.x, .8, c.z, 0x8a5a2a, 10, .2); scene.remove(c.mesh); G.crates.splice(i, 1); }
  }

  // monsters
  const grid = new Map(), clones = [];
  for (const m of G.mons) {
    const pz = m.z;
    m.z += m.sp * dt * (m.hit > 0 && m.type !== 'boss' ? .5 : 1);
    if (m.type !== 'boss') for (const h of G.hgates) {
      if (pz < h.z && m.z >= h.z && Math.abs(m.x - h.x) < h.w / 2 && h.clones < h.cap) {
        for (let k = 1; k < h.mult && h.clones < h.cap; k++) { clones.push([m.type, h.z + rand(.2, 1.2), clamp(m.u + rand(-.35, .35), -1, 1)]); h.clones++; }
      }
    }
    m.hit -= dt;
    if (m.type === 'spider') m.u = clamp(Math.sin(G.t * 1.6 + m.ph) * .95, -1, 1);
    else if (m.type === 'ghost') m.faded = ((G.t * .45 + m.ph) % 2.2) > 1.45;
    m.x = cx(m.z) + m.u * (halfW(m.z) - m.d.r - .2);
    if (m.z > WALL_LINE - m.d.r * .5 && !m.dead) {
      m.dead = true;
      if (!(save.cheatOn && save.cheats.hearts)) G.hearts -= m.d.hearts;
      G.lost += m.d.hearts; G.shake = .35; sfx('hurt'); flashRed();
      burst(m.x, .6, m.z, m.d.color, 6);
      if (m.type === 'boss') { G.hearts = Math.min(G.hearts, 0); scene.remove(m.mesh); }
    }
    if (!m.dead) {
      const k = Math.floor(m.z);
      let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(m);
      const rr2 = Math.ceil(m.d.r * (m.d.s || 1));
      if (rr2 > 1) for (let j = -rr2; j <= rr2; j++) if (j) { const kk = k + j; let b = grid.get(kk); if (!b) grid.set(kk, b = []); b.push(m); }
    }
  }

  for (const c of clones) { spawnMon(c[0], c[1], c[2]); G.P.total++; G.spawned++; }
  // bullets
  const outB = [];
  for (const b of G.bullets) {
    b.pz = b.z; b.x += b.vx * dt; b.z += b.vz * dt;
    let alive = b.z > RANGE && Math.abs(b.x - cx(b.z)) < halfW(b.z) + .3;
    // gates
    if (alive) for (const g of G.gates) {
      if (b.gate === g.id || !(b.pz > g.z && b.z <= g.z) || Math.abs(b.x - g.x) > g.w / 2) continue;
      b.gate = g.id; g.pulse = 1;
      if (g.kind === 'x2') cloneBullet(b, .2, .03, g.id);
      else if (g.kind === 'x3') { cloneBullet(b, .22, .04, g.id); cloneBullet(b, -.22, -.04, g.id); }
      else if (g.kind === 'pow') { b.dmg *= 1.5; b.size *= 1.3; }
      else if (g.kind === 'div2') {
        g.charge++; g.dirty = true;
        if (g.charge >= g.need) { g.kind = 'x2'; g.dirty = true; sfx('flip'); floatText('FLIPPED! ×2', g.x, 2.6, g.z, '#7ad0ff'); }
        if (Math.random() < .5) { alive = false; break; }
      }
    }
    // crates block bullets
    if (alive) for (const c of G.crates) {
      if (Math.abs(b.x - c.x) < 1.15 && b.z < c.z + .6 && b.pz > c.z - .6) {
        alive = false; c.hp -= b.dmg; c.dirty = true; c.shake = 1;
        if (Math.random() < .2) sfx('crate');
        if (c.hp <= 0) openCrate(c);
        break;
      }
    }
    if (alive) for (const h of G.hgates) {
      if (Math.abs(b.x - h.x) < h.w / 2 && b.z < h.z + .25 && b.pz > h.z - .25) {
        alive = false; h.hp -= b.dmg; h.dirty = true; h.shake = 1;
        if (h.hp <= 0) {
          G.hgates.splice(G.hgates.indexOf(h), 1); scene.remove(h.mesh);
          burst(h.x, 1.5, h.z, 0xa04ae0, 30, .3); sfx('reward'); floatText('GATE SMASHED!', h.x, 3, h.z, '#e0a0ff');
        }
        break;
      }
    }
    // monsters
    if (alive) {
      const k0 = Math.floor(b.z), z1 = Math.floor(b.pz);
      outer: for (let k = k0 - 1; k <= z1 + 1; k++) {
        const a = grid.get(k); if (!a) continue;
        for (const m of a) {
          if (m.dead || m.faded || (b.hits && b.hits.includes(m))) continue;
          const r = m.d.r + b.size;
          if (Math.abs(m.x - b.x) < r && b.z < m.z + r && b.pz > m.z - r) {
            damageMon(m, b.dmg, b);
            if (b.splash) {
              burst(b.x, .8, b.z, 0xff9a30, 12, .25); G.shake = Math.max(G.shake, .12);
              for (let kk = Math.floor(m.z - b.splash); kk <= Math.floor(m.z + b.splash); kk++) {
                const aa = grid.get(kk); if (aa) for (const o of aa) if (o !== m && !o.dead && (o.x - m.x) ** 2 + (o.z - m.z) ** 2 < b.splash * b.splash) damageMon(o, b.dmg * .6);
              }
            }
            if (b.pierce > 0) { b.pierce--; (b.hits || (b.hits = [])).push(m); }
            else { alive = false; break outer; }
          }
        }
      }
    }
    if (alive) outB.push(b); else if (Math.random() < .3) G.parts.length < MAXP && G.parts.push({ x: b.x, y: 1, z: b.z, vx: rand(-1, 1), vy: rand(1, 3), vz: rand(-1, 1), life: .2, s: .1, color: b.color });
  }
  G.bullets = outB;
  G.mons = G.mons.filter(m => !m.dead);
  if (G.bossMon && !G.bossMon.dead) drawBossLabel(G.bossMon);

  // particles
  for (const p of G.parts) { p.life -= dt; p.vy -= 14 * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; }
  G.parts = G.parts.filter(p => p.life > 0);

  // win / lose
  if (!G.over) {
    if (G.hearts <= 0) endLevel(false);
    else if (G.spawned >= G.P.total && (!G.P.boss || G.bossSpawned) && G.mons.length === 0) endLevel(true);
  } else {
    G.endT -= dt;
    if (G.endT <= 0 && mode === 'play') showEnd();
  }
  G.shake = Math.max(0, G.shake - dt);
}
function openCrate(c) {
  const i = G.crates.indexOf(c); if (i < 0) return;
  G.crates.splice(i, 1); scene.remove(c.mesh);
  burst(c.x, .8, c.z, 0xffcf3a, 18, .22); sfx('reward');
  let msg = REWARDS[c.reward].label;
  switch (c.reward) {
    case 'gun': if (G.tier < 7) { G.tier++; msg = GUNS[G.tier].name.toUpperCase() + '!'; } else { G.dmgMul *= 1.3; msg = 'DMG +30%'; } break;
    case 'rate': G.rateMul *= 1.25; break;
    case 'dmg': G.dmgMul *= 1.3; break;
    case 'ally': if (G.allies < 4) { G.allies++; syncAllies(); const a = allyModels[G.allies - 1]; a.position.set(G.x, 0, 3); } break;
    case 'heal': G.hearts = Math.min(G.maxHearts, G.hearts + 1); break;
    case 'rescue': addHero(c.hero); msg = HEROES[c.hero].name.toUpperCase() + ' JOINS!'; REWARDS.rescue.ic = HEROES[c.hero].ic; break;
  }
  floatText(REWARDS[c.reward].ic + ' ' + msg, c.x, 2.4, c.z, REWARDS[c.reward].col);
  banner(msg, '', true, .9);
  updateGunHud();
}

// ---------------------------------------------------------------- draw instances
function draw() {
  const counts = {}; for (const k in MON) counts[k] = 0;
  const t = G ? G.t : 0;
  if (G) for (const m of G.mons) {
    if (m.type === 'boss') {
      const g = m.mesh, u = g.userData;
      g.position.set(m.x, Math.abs(Math.sin(t * 2.2)) * .15, m.z);
      g.rotation.y = (cx(m.z - 1) - cx(m.z + 1)) * -.25 + Math.sin(t * 1.1) * .08;
      u.arms[0].rotation.z = -.25 + Math.sin(t * 2.2) * .2; u.arms[0].rotation.x = Math.sin(t * 2.2) * .4;
      u.arms[1].rotation.z = (u.skel ? 2.5 : .3) + Math.sin(t * 1.6) * .3; u.arms[1].rotation.x = u.skel ? 0 : -Math.sin(t * 2.2) * .4;
      const hit = m.hit > 0 && Math.floor(t * 12) % 3 === 0;
      if (hit !== u.wasHit) { u.wasHit = hit; u.mats.forEach(mt => mt.emissive.setHex(hit ? 0x3a3a3a : mt.userData.e)); }
      continue;
    }
    const im = monMeshes[m.type], i = counts[m.type];
    if (i >= MON[m.type].cap) continue;
    counts[m.type]++;
    const bob = Math.abs(Math.sin(t * (m.type === 'grub' ? 9 : 7) + m.ph));
    const s = m.d.s;
    let y = 0, sy = 1, sx = 1;
    if (m.type === 'grub') { sy = .85 + bob * .25; sx = 1.1 - bob * .12; }
    else if (m.type === 'bat') { y = m.d.fly + Math.sin(t * 5 + m.ph) * .25; sx = .7 + Math.abs(Math.sin(t * 18 + m.ph)) * .5; }
    else if (m.type === 'slime' || m.type === 'mini') { sy = .8 + bob * .3; sx = 1.12 - bob * .15; }
    else if (m.type === 'ghost') { y = m.d.fly + Math.sin(t * 3 + m.ph) * .3; if (m.faded) { sx = .55; sy = .55; } }
    else if (m.type === 'spider') { y = bob * .08; }
    else y = bob * (m.type === 'imp' ? .25 : .12);
    dummy.position.set(m.x, y, m.z);
    dummy.rotation.set(0, Math.sin(t * 3 + m.ph) * .15 + (cx(m.z - 1) - cx(m.z + 1)) * -.25, 0);
    dummy.scale.set(s * sx, s * sy, s);
    dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    if (m.faded) tmpC.setRGB(.25, .3, .5); else if (m.hit > 0) tmpC.setRGB(3, 3, 3); else tmpC.setRGB(1, 1, 1);
    im.setColorAt(i, tmpC);
  }
  for (const k in monMeshes) {
    const im = monMeshes[k]; im.count = counts[k];
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  let n = 0;
  if (G) for (const b of G.bullets) {
    dummy.position.set(b.x, 1.15, b.z); dummy.rotation.set(0, Math.atan2(b.vx, b.vz), 0);
    dummy.scale.set(b.size * 1.4, b.size * 1.4, b.size * 5); dummy.updateMatrix();
    bulletMesh.setMatrixAt(n, dummy.matrix); bulletMesh.setColorAt(n, tmpC.set(b.color)); n++;
  }
  bulletMesh.count = n; bulletMesh.instanceMatrix.needsUpdate = true; if (bulletMesh.instanceColor) bulletMesh.instanceColor.needsUpdate = true;
  n = 0;
  if (G) for (const p of G.parts) {
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.life * 9, p.life * 7, 0); dummy.scale.setScalar(p.s * Math.min(1, p.life * 3));
    dummy.updateMatrix(); partMesh.setMatrixAt(n, dummy.matrix); partMesh.setColorAt(n, tmpC.set(p.color)); n++;
  }
  partMesh.count = n; partMesh.instanceMatrix.needsUpdate = true; if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
}

// ---------------------------------------------------------------- HUD
function updateHud() {
  if (!G) return;
  $('lvlText').textContent = `Level ${G.L} · ${WORLDS[G.P.world].name}`;
  $('prog').firstElementChild.style.width = (100 * Math.min(1, G.killed / (G.P.total + (G.P.boss ? 1 : 0)))) + '%';
  const inf = save.cheatOn && save.cheats.hearts;
  $('hearts').textContent = inf ? '❤ ∞' : (G.maxHearts > 7 ? '❤ ' + Math.max(0, G.hearts) + '/' + G.maxHearts : '❤'.repeat(Math.max(0, G.hearts)) + '🖤'.repeat(Math.max(0, G.maxHearts - Math.max(0, G.hearts))));
  $('coins').textContent = save.coins + G.coins;
  if (G.bossMon) $('bossBar').firstElementChild.style.width = Math.max(0, 100 * G.bossMon.hp / G.bossMon.max) + '%';
}
function updateGunHud() {
  if (!G) return;
  setGun(hero, G.tier);
  const g = GUNS[G.tier];
  $('gunName').textContent = '🔫 ' + g.name;
  $('gunStats').textContent = `dmg ${Math.round(g.dmg * G.dmgMul)}${g.n > 1 ? ' ×' + g.n : ''} · ${(g.rate * G.rateMul).toFixed(1)}/s${G.allies ? ' · 🪖×' + G.allies : ''}`;
  $('pips').innerHTML = GUNS.map((_, i) => `<b class="${i <= G.tier ? 'on' : ''}"></b>`).join('');
}
let bannerTimer = 0;
function banner(txt, small, good, dur) {
  const b = $('banner'); b.innerHTML = txt + (small ? `<small>${small}</small>` : '');
  b.classList.toggle('good', !!good); b.classList.add('show');
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('show'), (dur || 1.6) * 1000);
}
let hintTimer = 0;
function hint(txt, dur) { const h = $('hint'); h.textContent = txt; h.style.opacity = 1; clearTimeout(hintTimer); hintTimer = setTimeout(() => h.style.opacity = 0, dur * 1000); }
function flashRed() { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .5s'; f.style.opacity = 0; }); }

// ---------------------------------------------------------------- level end
function endLevel(won) {
  G.over = true; G.won = won; G.endT = won ? 1.4 : 1.6;
  G.bullets.length = 0;
  if (won) {
    const bonus = Math.round((15 + G.L * 4) * (1 + .2 * save.up.coin));
    G.coins += bonus; G.bonus = bonus;
    G.stars = G.lost === 0 ? 3 : G.lost <= 2 ? 2 : 1;
    save.stars[G.L] = Math.max(save.stars[G.L] || 0, G.stars);
    save.best = Math.max(save.best, G.L + 1);
    banner('VICTORY!', '', true); sfx('win');
  } else { banner('THE WALL FELL!', ''); sfx('lose'); }
  save.coins += G.coins; persist();
}
function showEnd() {
  mode = 'end';
  $('endTitle').textContent = G.won ? `Level ${G.L} clear!` : 'The monsters broke through!';
  $('stars').innerHTML = G.won ? [1, 2, 3].map(i => `<span class="${i <= G.stars ? '' : 'off'}">⭐</span>`).join('') : '💀';
  $('endText').innerHTML = `Monsters beaten: <b>${G.killed}</b><br>Coins: <span class="coinTag">+${G.coins}</span>${G.won ? ` (level bonus ${G.bonus})` : ''}` +
    (G.won ? '' : '<br>Tip: upgrade in the Armory, and always go for the GUN UP crates!');
  $('nextBtn').classList.toggle('hide', !G.won);
  $('nextBtn').textContent = G.L >= LEVELS ? `Endless ${G.L + 1 - LEVELS} ▶` : 'Next level ▶';
  showOnly('end');
}

// ---------------------------------------------------------------- screens
const SCREENS = ['menu', 'levels', 'shop', 'howTo', 'book', 'settings', 'pause', 'end'];
let backTo = 'menu';
function showOnly(id) {
  SCREENS.forEach(s => $(s).classList.toggle('hide', s !== id));
  if (id === 'menu') { $('hud').classList.add('hide'); refreshMenu(); }
}
function refreshMenu() {
  const next = Math.min(save.best, unlockedMax());
  $('playBtn').textContent = next > LEVELS ? `▶ Endless ${next - LEVELS}` : `▶ Play Level ${next}`;
  $('menuCoins').textContent = save.coins;
}
const unlockedMax = () => save.cheatOn && save.cheats.levels ? LEVELS + 1 : save.best;
function openLevels() {
  const grid = $('lvlGrid'); grid.innerHTML = '';
  for (let L = 1; L <= LEVELS + 1; L++) {
    if ((L - 1) % 5 === 0 && L <= LEVELS) { const h = document.createElement('div'); h.className = 'worldName'; h.textContent = `${WORLDS[worldOf(L)].name}`; grid.appendChild(h); }
    if (L === LEVELS + 1) { const h = document.createElement('div'); h.className = 'worldName'; h.textContent = '♾ Endless'; grid.appendChild(h); }
    const b = document.createElement('button');
    const locked = L > unlockedMax();
    b.className = (L % 5 === 0 ? 'boss ' : '') + (locked ? 'lock' : '');
    const st = save.stars[L] || 0;
    b.innerHTML = L > LEVELS ? '♾' : (locked ? '🔒' : (L % 5 === 0 ? '👑' : L)) + `<small>${'★'.repeat(st)}</small>`;
    if (!locked) b.onclick = () => startLevel(L > LEVELS ? Math.max(LEVELS + 1, save.best) : L);
    grid.appendChild(b);
  }
  backTo = 'menu'; showOnly('levels');
}
function openShop(from) {
  backTo = from || 'menu';
  const coinsCheat = save.cheatOn && save.cheats.coins;
  $('shopCoins').textContent = coinsCheat ? '∞' : save.coins;
  $('shopList').innerHTML = '';
  SHOP.forEach(it => {
    const lv = save.up[it.k], maxed = lv >= it.max, cost = shopCost(it);
    const d = document.createElement('div'); d.className = 'shopItem';
    const extra = it.k === 'gun' ? ` (now: ${GUNS[lv].name})` : '';
    d.innerHTML = `<div class="ic">${it.ic}</div><div class="tx"><b>${it.name}</b><span>${it.d}${extra}</span><div class="lv">${Array.from({ length: it.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`;
    const btn = document.createElement('button');
    btn.textContent = maxed ? 'MAX' : '🪙 ' + cost;
    btn.disabled = maxed || (!coinsCheat && save.coins < cost);
    btn.onclick = () => { if (!coinsCheat) save.coins -= cost; save.up[it.k]++; persist(); sfx('reward'); openShop(backTo); };
    d.appendChild(btn); $('shopList').appendChild(d);
  });
  showOnly('shop');
}
function openSettings() {
  $('optSound').checked = save.sound; $('optShake').checked = save.shake;
  $('cheatIn').value = save.cheatOn ? CHEAT_CODE : '';
  $('cheatBox').classList.toggle('hide', !save.cheatOn);
  document.querySelectorAll('[data-cheat]').forEach(c => c.checked = !!save.cheats[c.dataset.cheat]);
  backTo = 'menu'; showOnly('settings');
}
$('playBtn').onclick = () => { audio(); startLevel(Math.min(save.best, unlockedMax())); };
$('levelsBtn').onclick = openLevels;
$('shopBtn').onclick = () => openShop('menu');
$('howBtn').onclick = () => { backTo = 'menu'; showOnly('howTo'); };
$('setBtn').onclick = openSettings;
$('bookBtn').onclick = () => {
  const reached = unlockedMax();
  $('bookList').innerHTML = BESTIARY.map(b => {
    const seen = reached >= b.from;
    return `<div class="mon ${seen ? '' : 'lock'}"><div class="ic">${seen ? b.ic : '❓'}</div><div><b>${seen ? MON[b.k].name : '???'}</b><span>${seen ? b.tip : 'Shows up at level ' + b.from}</span></div></div>`;
  }).join('') + `<div class="mon ${reached > 45 ? '' : 'lock'}"><div class="ic">${reached > 45 ? '👑' : '❓'}</div><div><b>${reached > 45 ? 'The Canyon King' : '???'}</b><span>${reached > 45 ? 'The horned monster who rules the canyon. Waits at level 50.' : 'The final boss'}</span></div></div>`;
  backTo = 'menu'; showOnly('book');
};
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => backTo === 'end' ? showOnly('end') : showOnly('menu'));
$('optSound').onchange = e => { save.sound = e.target.checked; persist(); };
$('optShake').onchange = e => { save.shake = e.target.checked; persist(); };
$('cheatIn').oninput = e => {
  const on = e.target.value.trim().toUpperCase() === CHEAT_CODE;
  if (on !== save.cheatOn) { save.cheatOn = on; persist(); }
  $('cheatBox').classList.toggle('hide', !on);
};
document.querySelectorAll('[data-cheat]').forEach(c => c.onchange = () => { save.cheats[c.dataset.cheat] = c.checked; persist(); });
$('resetBtn').onclick = () => { if (confirm('Erase all levels, stars, coins and upgrades?')) { localStorage.removeItem(SAVE_KEY); loadSave(); openSettings(); } };
function pause() { if (mode !== 'play' || !G || G.over) return; mode = 'paused'; showOnly('pause'); }
$('pauseBtn').onclick = pause;
$('resumeBtn').onclick = () => { mode = 'play'; showOnly(null); last = performance.now(); };
$('restartBtn').onclick = () => startLevel(G.L);
$('quitBtn').onclick = () => { if (G && !G.over) { save.coins += G.coins; persist(); } clearLevel(); mode = 'menu'; showOnly('menu'); };
$('nextBtn').onclick = () => startLevel(G.L + 1);
$('retryBtn').onclick = () => startLevel(G.L);
$('endShopBtn').onclick = () => openShop('end');
$('endMenuBtn').onclick = () => { clearLevel(); mode = 'menu'; showOnly('menu'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
// Android app: the phone's back button pauses, closes a screen, or leaves from the main menu
const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
if (capApp) capApp.addListener('backButton', () => {
  if (mode === 'play') pause();
  else if (mode === 'paused') $('resumeBtn').onclick();
  else if (!$('menu').classList.contains('hide')) capApp.exitApp();
  else if (backTo === 'end' && mode === 'end') showOnly('end');
  else if (mode === 'end') $('endMenuBtn').onclick();
  else showOnly('menu');
});

// ---------------------------------------------------------------- input
let dragX = null;
const cvs = renderer.domElement;
cvs.addEventListener('pointerdown', e => { dragX = e.clientX; audio(); });
addEventListener('pointermove', e => {
  if (dragX == null || !G) return;
  G.tx += (e.clientX - dragX) * (13 / Math.min(innerWidth, 700)); dragX = e.clientX;
});
addEventListener('pointerup', () => dragX = null);
addEventListener('pointercancel', () => dragX = null);
const keys = {};
addEventListener('keydown', e => {
  keys[e.key] = true;
  if (e.key === 'Escape' || e.key === 'p') { if (mode === 'play') pause(); else if (mode === 'paused') $('resumeBtn').onclick(); }
});
addEventListener('keyup', e => keys[e.key] = false);

// ---------------------------------------------------------------- loop
let last = performance.now(), hudT = 0;
const camPos = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (mode === 'play' && G) {
    const k = (keys.ArrowLeft || keys.a || keys.A ? -1 : 0) + (keys.ArrowRight || keys.d || keys.D ? 1 : 0);
    if (k) G.tx = G.x + k * 1.2;
    update(dt);
    hudT -= dt; if (hudT <= 0) { hudT = .1; updateHud(); }
  } else if (mode === 'menu') {
    hero.position.x = Math.sin(now / 1500) * 1.5;
  }
  // camera
  camPos.copy(camBase);
  if (G) camPos.x += (G.x || 0) * .15;
  if (G && G.shake > 0 && save.shake) { camPos.x += (Math.random() - .5) * G.shake; camPos.y += (Math.random() - .5) * G.shake; }
  camera.position.copy(camPos); camera.lookAt(camLook.x + (G ? (G.x || 0) * .1 : 0), camLook.y, camLook.z);
  draw();
  // floating texts
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.life -= dt; f.p.y += dt * 1.5;
    const v = f.p.clone().project(camera);
    f.el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; f.el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
    f.el.style.opacity = Math.min(1, f.life * 2);
    if (f.life <= 0) { f.el.remove(); floats.splice(i, 1); }
  }
  renderer.render(scene, camera);
}
setWorld(0);
setGun(hero, 0);
showOnly('menu');
requestAnimationFrame(frame);

if (/[?&]debug\b/.test(location.search)) window.__mc = { get G() { return G; }, startLevel, update, endLevel, spawn: spawnMon, save, persist, GUNS, plan, get mode() { return mode; } };
})();
