/* Friday Night Thunder: the 3D side. Loads the Blender models (blender/build_models.py makes them), dresses a player
   in his team's uniform, and poses him. The models have no skeleton: each body part is its own piece with its pivot
   at the joint, so the game moves them by turning the pieces (see pose()). */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}, T = window.THREE;
const A = FNT.assets = {};
FNT.SKINS = ['#f3d2b3', '#e2b48c', '#c98f62', '#a56c43', '#7a4a2b', '#4f2f1c'];
const YD = 1.25;                          // model meters -> field yards (a little oversized, arcade style)

FNT.loadAssets = function (onStep) {
  const L = new window.GLTFLoader(), names = ['player', 'coach', 'ball', 'goalpost', 'stadium', 'mascot', 'cheer', 'fan']; let done = 0;
  const one = n => new Promise(res => L.load('models/' + n + '.glb?v=8', g => { A[n] = g.scene; onStep && onStep(++done / (names.length + 1)); res(); }, undefined, e => { console.warn('model missing', n, e); onStep && onStep(++done / (names.length + 1)); res(); }));
  const grass = new Promise(res => { const im = new Image(); im.onload = () => { A.grass = im; res(); }; im.onerror = () => res(); im.src = 'models/tex/grass.jpg?v=1'; });
  return Promise.all(names.map(one).concat([grass]));
};
// colors typed as '#rrggbb' (team colors) are screen colors: turn them into the renderer's working colors so red stays red
const lam = (color, o) => { const m = new T.MeshLambertMaterial(Object.assign({ color }, o || {})); if (typeof color === 'string') m.color.convertSRGBToLinear(); return m; };
// swap every glTF material for a cheap one (school Chromebooks run this), keeping color, picture and glow
FNT.cheapen = function (root) {
  const seen = new Map();
  root.traverse(o => { if (!o.isMesh) return; const m = o.material; if (!seen.has(m)) { const n = lam(m.color ? m.color.getHex() : 0xffffff, { map: m.map || null, transparent: m.transparent, opacity: m.opacity, side: m.side }); if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0) { n.emissive.copy(m.emissive); n.emissiveMap = m.emissiveMap || null; } n.name = m.name; seen.set(m, n); } o.material = seen.get(m); });
  return seen;
};

/* ---------- pictures made on a canvas ---------- */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.flipY = false; t.anisotropy = 4; return t; }
function numberTex(num, color, edge) {
  return canvasTex(128, 128, g => { g.font = '900 ' + (num > 9 ? 92 : 104) + 'px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = edge; g.strokeText(num, 64, 70); g.fillStyle = color; g.fillText(num, 64, 70); });
}
// a badge for teams with no logo picture: the team's letters in a shield
FNT.badge = function (team, size) {
  const c = document.createElement('canvas'); c.width = c.height = size || 256; const g = c.getContext('2d'), s = c.width;
  g.fillStyle = team.colors[0]; g.strokeStyle = team.colors[1]; g.lineWidth = s * .06;
  g.beginPath(); g.moveTo(s * .5, s * .04); g.lineTo(s * .93, s * .2); g.lineTo(s * .86, s * .7); g.lineTo(s * .5, s * .96); g.lineTo(s * .14, s * .7); g.lineTo(s * .07, s * .2); g.closePath(); g.fill(); g.stroke();
  const tx = (team.abbr || team.name.slice(0, 2)).toUpperCase().slice(0, 3);
  g.font = '900 ' + s * (tx.length > 2 ? .3 : .42) + 'px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = FNT.lum(team.colors[1]) > FNT.lum(team.colors[0]) + .15 || FNT.lum(team.colors[1]) < FNT.lum(team.colors[0]) - .15 ? team.colors[1] : '#ffffff'; g.fillText(tx, s * .5, s * .5);
  return c;
};
const logoCache = {};
// the team's logo as a picture element (the uploaded one, the school's, or the letter badge); cb gets a canvas or image
FNT.logoImage = function (team, cb) {
  const src = FNT.logoSrc(team); if (!src) return cb(FNT.badge(team));
  if (logoCache[src]) return cb(logoCache[src]);
  const im = new Image(); im.onload = () => { logoCache[src] = im; cb(im); }; im.onerror = () => cb(FNT.badge(team)); im.src = src;
};
FNT.logoHTML = function (team, px) {
  const src = FNT.logoSrc(team); px = px || 48;
  if (src) return '<img class="logo" src="' + FNT.esc(src) + '" style="width:' + px + 'px;height:' + px + 'px" alt="" onerror="this.replaceWith(FNT.badgeEl(\'' + team.id + '\',' + px + '))">';
  return '<img class="logo" src="' + FNT.badge(team, 128).toDataURL() + '" style="width:' + px + 'px;height:' + px + 'px" alt="">';
};
FNT.badgeEl = function (id, px) { const im = new Image(), t = FNT.team(id); if (t) im.src = FNT.badge(t, 128).toDataURL(); im.className = 'logo'; im.style.width = im.style.height = px + 'px'; return im; };

/* ---------- a team's look: one set of materials shared by its players ---------- */
FNT.makeLook = function (team, kit) {
  const u = team.uniform, k = u[kit] || u.home, h = u.helmet, mats = {}, base = A.playerMats || {};
  const tex = n => base[n] && base[n].map || null;
  mats.Jersey = lam(k.jersey, { map: tex('Jersey') }); mats.Pants = lam(k.pants, { map: tex('Pants') }); mats.PantStripe = lam(k.pantStripe);
  mats.Sock = lam(k.sock); mats.Shoe = lam(k.shoe || '#111111'); mats.Undershirt = lam(k.undershirt || '#ffffff');
  mats.Helmet = new T.MeshPhongMaterial({ color: h.shell, shininess: 90, specular: 0x666666 }); mats.Helmet.color.convertSRGBToLinear(); mats.Facemask = lam(h.facemask); mats.Stripe = lam(h.stripeColor || '#ffffff');
  mats.Pad = lam('#f1f1f1'); mats.Belt = lam('#111111'); mats.Strap = lam('#f1f1f1'); mats.Glove = lam(FNT.lum(k.jersey) > .7 ? k.number : k.jersey); mats.Band = lam(k.number); mats.Towel = lam('#ffffff'); mats.Trim = lam(FNT.lum(k.jersey) > .7 && FNT.lum(k.number) > .7 ? k.pantStripe : k.number);
  mats.Visor = new T.MeshPhongMaterial({ color: 0x111827, shininess: 120, transparent: true, opacity: .78 });
  const look = { team, kit, k, h, mats, skins: FNT.SKINS.map(c => lam(c)), nums: {}, logoTex: null };
  look.num = function (n) { return look.nums[n] || (look.nums[n] = new T.MeshLambertMaterial({ map: numberTex(n, k.number, FNT.lum(k.number) > .5 ? '#111111' : '#ffffff'), transparent: true, alphaTest: .35 })); };
  look.nameMat = function (name) { const nm = String(name || '').trim().split(' ').pop().toUpperCase().slice(0, 12), key = 'n' + nm; return look.nums[key] || (look.nums[key] = new T.MeshLambertMaterial({ map: canvasTex(256, 64, g => { g.font = '900 ' + (nm.length > 8 ? 44 : 56) + 'px "Arial Narrow", Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k.number; g.fillText(nm, 128, 34, 244); }), transparent: true, alphaTest: .35 })); };
  look.helmetNum = function (n) { const key = 'h' + n; return look.nums[key] || (look.nums[key] = new T.MeshLambertMaterial({ map: numberTex(n, h.stripeColor || '#ffffff', 'rgba(0,0,0,0)'), transparent: true, alphaTest: .35 })); };
  look.logoMat = new T.MeshLambertMaterial({ transparent: true, alphaTest: .3, color: 0xffffff });
  FNT.logoImage(team, im => { const t = canvasTex(256, 256, g => { const r = Math.min(256 / im.width, 256 / im.height), w = im.width * r, hh = im.height * r; g.drawImage(im, (256 - w) / 2, (256 - hh) / 2, w, hh); }); look.logoMat.map = t; look.logoMat.needsUpdate = true; look.logoTex = t; look.logoImg = im; look.onLogo && look.onLogo(im); });
  return look;
};

const PARTS = ['Hips', 'Torso', 'Head', 'UpperArmL', 'UpperArmR', 'ForearmL', 'ForearmR', 'ThighL', 'ThighR', 'ShinL', 'ShinR'];
const BUILD = { OL: [1.22, 1.02], DL: [1.18, 1.03], LB: [1.08, 1.01], TE: [1.08, 1.03], RB: [1.02, .96], QB: [1, 1.01], WR: [.94, 1.02], DB: [.94, .98], K: [.9, .95] };
// one player, dressed. Returns { root, n: {the named parts}, ... } ; root.rotation.y is the way he faces.
FNT.makePlayer = function (look, p) {
  const src = A.player; const root = new T.Group(), body = new T.Group(); root.add(body);
  const m = { root, body, n: {}, cur: {}, look, p, t: Math.random() * 9 };
  if (!src) { const box = new T.Mesh(new T.BoxGeometry(.6, 1.8, .4), look.mats.Jersey); box.position.y = .9; body.add(box); root.scale.setScalar(YD); return m; }
  const g = src.clone(true); body.add(g);
  PARTS.forEach(k => { m.n[k] = g.getObjectByName(k); });
  m.hipY = m.n.Hips ? m.n.Hips.position.y : .95;
  FNT.dressPlayer(m, look, p);
  return m;
};
FNT.dressPlayer = function (m, look, p) {
  m.look = look; m.p = p; const acc = p.acc || {}, h = look.h, skin = look.skins[p.skin % look.skins.length];
  const show = (name, on) => { const o = m.root.getObjectByName(name); if (o) o.visible = !!on; return o; };
  m.root.traverse(o => {
    if (!o.isMesh) return; const nm = o.material.name || o.userData.mat; o.userData.mat = nm; o.castShadow = false;
    if (nm === 'Skin') o.material = skin; else if (nm === 'NumFront' || nm === 'NumBack') o.material = look.num(p.num);
    else if (nm === 'NameBack') o.material = look.nameMat(p.name);
    else if (nm === 'LogoL' || nm === 'LogoR') o.material = h.decal === 'number' ? look.helmetNum(p.num) : look.logoMat;
    else if (nm === 'Undershirt') o.material = acc.shirt === 'none' ? skin : look.mats.Undershirt;
    else if (nm === 'Facemask' && acc.mask) { o.material = lam(acc.mask); }
    else if (look.mats[nm]) o.material = look.mats[nm];
  });
  show('NeckRoll', acc.neckRoll); show('RibPads', acc.ribPads); show('Towel', acc.towel); show('Visor', acc.visor);
  show('WristbandL', acc.bands); show('WristbandR', acc.bands); show('TeeSleeveL', acc.shirt === 'tee'); show('TeeSleeveR', acc.shirt === 'tee');
  show('HelmetStripe', h.stripe);
  const dl = show('LogoL', h.decal !== 'none'), dr = show('LogoR', h.decal !== 'none'), ds = h.decalSize || 1;
  if (dl) dl.scale.setScalar(ds); if (dr) dr.scale.setScalar(ds);
  const b = BUILD[p.pos] || [1, 1], sz = p.size || 1;
  m.root.scale.set(YD * b[0] * sz, YD * b[1] * sz, YD * b[0] * sz);
  // the look can swap skin tone on the midriff for "no shirt": that band then shows skin under a cropped jersey
};
FNT.makeCoach = function (team) {
  const src = A.coach; if (!src) return new T.Group();
  const g = src.clone(true), c = { Shirt: lam(team.colors[0]), Cap: lam(team.colors[0]), Slacks: lam(0xb8a988), Skin: lam(FNT.SKINS[1 + FNT.hash(team.id) % 4]), Hair: lam(0x3b2a1a), Shoe: lam(0x222222), Headset: lam(0x111111), Clipboard: lam(0x8b5a2b) };
  g.traverse(o => { if (o.isMesh && c[o.material.name]) o.material = c[o.material.name]; });
  g.scale.setScalar(YD); return g;
};

/* ---------- mascots and cheerleaders: same named parts as a player, so pose() moves them too ---------- */
const HEAD_OF = { tiger: 'cat' }, CAPE = { knight: 1, devil: 1, viking: 1, lion: 1 }, TAIL = { cat: 1, tiger: 1, devil: 1, lion: 1, horse: 1 };
function mascotColors(team, type) {
  const n = (team.mascot || '').toLowerCase(), c0 = team.colors[0], c1 = team.colors[1], skin = FNT.SKINS[1 + FNT.hash(team.id) % 3];
  const c = { Fur: '#8a5a2b', Fur2: '#f1e2c4', Shirt: c0, Trim: c1, Shoe: '#f4f4f4', EyeWhite: '#ffffff', Pupil: '#111111', Nose: '#1a1a1a', Mouth: '#3a0d12', Tongue: '#e0566f', Teeth: '#ffffff', Horn: '#e8dcc0', Metal: '#aab2bd', Plume: c0, Skin: skin, Hair: '#5a3a1c', Beak: '#f2b01e', Stripe: '#1a1a1a', Hat: c0, Wing: '#dff3ff', Cape: c0, Lace: '#ffffff' };
  const set = o => Object.assign(c, o);
  switch (type) {
    case 'bear': set(/polar/.test(n) ? { Fur: '#f4f6f8', Fur2: '#ffffff' } : { Fur: '#7a4a2b', Fur2: '#d9b98c' }); break;
    case 'dog': set({ Fur: '#e6d6ba', Fur2: '#ffffff' }); break;
    case 'cat': set(/panther|bearcat/.test(n) ? { Fur: '#26262c', Fur2: '#55555f', Nose: '#d9778a' } : /cougar/.test(n) ? { Fur: '#c49a5a', Fur2: '#f3e2c0' } : { Fur: '#9a6a3a', Fur2: '#ead7b4' }); break;
    case 'tiger': set({ Fur: '#f08a1c', Fur2: '#ffffff' }); break;
    case 'devil': set(/blue/.test(n) ? { Fur: '#1f4fd0', Fur2: '#5f86ee', Hair: '#111111' } : { Fur: '#c8102e', Fur2: '#ea5a6c', Hair: '#111111' }); set({ Horn: '#f3ead2', Cape: '#111111' }); break;
    case 'hornet': set({ Fur: '#f7cd08', Fur2: '#151515', Stripe: '#151515' }); break;
    case 'viking': set({ Fur: skin, Fur2: skin, Hair: '#c9902f', Metal: '#b8bfc9' }); break;
    case 'pirate': set({ Fur: skin, Fur2: skin, Hair: '#2a1a10' }); break;
    case 'cowboy': set({ Fur: skin, Fur2: skin, Hair: '#3b2a1a', Hat: '#8a623a' }); break;
    case 'bird': set(/eagle/.test(n) ? { Fur: '#5b3a1e', Fur2: '#ffffff' } : /jay|thunder/.test(n) ? { Fur: c0, Fur2: '#ffffff' } : { Fur: '#6b7280', Fur2: '#e5e7eb' }); break;
    case 'knight': set({ Fur: '#8f98a3', Fur2: '#c4cbd4', Metal: /black/.test(n) ? '#2b2f36' : '#b3bbc6', Shoe: '#3a3f47' }); break;
    case 'ram': set({ Fur: '#efe9dc', Fur2: '#fffaf0', Horn: '#b79a6a' }); break;
    case 'rocket': set({ Fur: '#e8ecf2', Fur2: c0, Metal: '#c4cbd4' }); break;
    case 'gopher': set({ Fur: '#c9902f', Fur2: '#f3dfb0' }); break;
    case 'horse': set({ Fur: '#8a5a2b', Fur2: '#c59a68', Hair: '#1d1410' }); break;
    case 'lion': set({ Fur: '#d9a441', Fur2: '#f3e0a8', Hair: '#8a4b12', Metal: '#ffd23a' }); break;
    case 'star': set({ Fur: '#ffd23a', Fur2: '#fff3b0' }); break;
    default: set({ Fur: '#8a4b22', Fur2: '#a9683a' });
  }
  return c;
}
function rig(src, scale) {
  const root = new T.Group(), body = new T.Group(); root.add(body); const g = src.clone(true); body.add(g);
  const m = { root, body, n: {}, cur: {}, t: Math.random() * 9 }; PARTS.forEach(k => { m.n[k] = g.getObjectByName(k); });
  m.hipY = m.n.Hips ? m.n.Hips.position.y : .9; root.scale.setScalar(YD * (scale || 1)); return m;
}
const lookCache = {};
FNT.makeMascot = function (team, scale) {
  if (!A.mascot) return null; const type = FNT.mascotType(team), m = rig(A.mascot, scale), head = 'Head_' + (HEAD_OF[type] || type);
  const key = team.id + type + team.colors.join(), mats = lookCache[key] || (lookCache[key] = (c => { const o = {}; for (const k in c) o[k] = lam(c[k], k === 'Wing' ? { transparent: true, opacity: .7, side: T.DoubleSide } : k === 'Cape' ? { side: T.DoubleSide } : null); return o; })(mascotColors(team, type)));
  m.root.traverse(o => {
    if (o.isMesh) { const nm = o.material.name; if (mats[nm]) o.material = mats[nm]; }
    if (o.parent === m.n.Head && /^Head_/.test(o.name)) o.visible = o.name === head;
    else if (o.name === 'Stripes') o.visible = type === 'tiger'; else if (o.name === 'Wings') o.visible = type === 'hornet'; else if (o.name === 'Cape') o.visible = !!CAPE[type]; else if (o.name === 'Tail') o.visible = !!TAIL[type];
  });
  m.mascot = type; return m;
};
const HAIRS = ['#2a1a10', '#5a3a1c', '#c9902f', '#111111', '#8a3b1c', '#e3c27a'];
FNT.makeCheer = function (team, i) {
  if (!A.cheer) return null; const m = rig(A.cheer, .97 + (i % 3) * .02), c0 = team.colors[0], c1 = team.colors[1];
  const mats = { Top: lam(c0), Skirt: lam(c0), Trim: lam(c1), Skin: lam(FNT.SKINS[(i * 5 + FNT.hash(team.id)) % FNT.SKINS.length]), Hair: lam(HAIRS[(i * 7 + FNT.hash(team.id)) % HAIRS.length]), Bow: lam(c1), Shoe: lam('#ffffff'), Sock: lam('#ffffff'), Pom: lam(c0), Pom2: lam(FNT.lum(c1) < .12 ? '#ffffff' : c1), EyeWhite: lam('#ffffff'), Pupil: lam('#222222'), Mouth: lam('#a8324a') };
  m.root.traverse(o => { if (o.isMesh && mats[o.material.name]) o.material = mats[o.material.name]; if (o.name === 'HairPony') o.visible = i % 3 !== 2; else if (o.name === 'HairShort') o.visible = i % 3 === 2; });
  return m;
};
// the crowd is one shape drawn hundreds of times; this joins the model's pieces into the two shapes that needs
FNT.fanGeo = function (name) {
  const src = A.fan && A.fan.getObjectByName(name); if (!src) return null; const out = { shirt: null, rest: null }, col = { FanSkin: [.86, .64, .5], FanPants: [.16, .19, .28] };
  const pos = { s: [], r: [] }, nor = { s: [], r: [] }, colr = [];
  src.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(src.matrixWorld).invert(), mm = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3();
  src.traverse(o => { if (!o.isMesh) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, nn = g.attributes.normal, shirt = o.material.name === 'FanShirt', k = shirt ? 's' : 'r';
    mm.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mm);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mm); pos[k].push(v.x, v.y, v.z); if (nn) { v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); nor[k].push(v.x, v.y, v.z); } else nor[k].push(0, 1, 0); if (!shirt) colr.push.apply(colr, col[o.material.name] || [1, 1, 1]); } });
  const mk = (k, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos[k], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor[k], 3)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
  out.shirt = mk('s'); out.rest = mk('r', colr); return out;
};

/* ---------- poses ----------
   Angles are in radians about each part's X axis unless named otherwise. Positive bends back at a hanging limb,
   negative swings it forward. pose() eases toward the target so changes of action look smooth. */
const Z = { hips: 0, lean: 0, twist: 0, head: 0, uaL: 0, uaR: 0, uaLz: 0, uaRz: 0, faL: 0, faR: 0, thL: 0, thR: 0, shL: 0, shR: 0, tilt: 0, roll: 0, y: 0 };
function target(anim, t, sp, o) {
  const s = Math.sin, c = Math.cos; Object.assign(o, Z);
  switch (anim) {
    case 'run': case 'carry': case 'back': {
      const f = t, k = anim === 'back' ? -.55 : 1, a = Math.min(1, .35 + sp / 9);
      o.thL = -s(f) * .95 * a * k; o.thR = s(f) * .95 * a * k; o.shL = Math.max(0, c(f) * 1.3 + .25) * a; o.shR = Math.max(0, -c(f) * 1.3 + .25) * a;
      o.uaL = s(f) * .8 * a; o.uaR = -s(f) * .8 * a; o.faL = -1.25; o.faR = -1.25; o.lean = anim === 'back' ? -.08 : .22 * a + .08; o.y = Math.abs(s(f)) * .05 * a;
      if (anim === 'carry') { o.uaR = -.35; o.faR = -1.9; o.uaRz = .15; }
      break;
    }
    case 'idle': o.lean = .04 + s(t * 2) * .02; o.faL = o.faR = -.25; o.uaLz = -.08; o.uaRz = .08; break;
    case 'ready': o.hips = -.16; o.lean = .42; o.thL = o.thR = -.75; o.shL = o.shR = 1.05; o.uaL = o.uaR = -.5; o.faL = o.faR = -.9; o.head = -.3; break;
    case 'stance': o.hips = -.3; o.lean = .95; o.thL = -1.25; o.thR = -1.05; o.shL = 1.5; o.shR = 1.35; o.uaR = -1.0; o.faR = -.1; o.uaL = -.5; o.faL = -1.4; o.head = -.75; break;
    case 'under': o.hips = -.12; o.lean = .5; o.thL = o.thR = -.6; o.shL = o.shR = .8; o.uaL = o.uaR = -.85; o.faL = o.faR = -.35; o.head = -.4; break;
    case 'block': { const f = t * 11; o.hips = -.14; o.lean = .3; o.thL = -.6 + s(f) * .25; o.thR = -.6 - s(f) * .25; o.shL = o.shR = .85; o.uaL = o.uaR = -1.3; o.faL = o.faR = -.5 + s(f * 1.3) * .2; break; }
    case 'throw': { const k = Math.min(1, t / .28); o.twist = .5 - k * 1.0; o.uaR = -2.7 + k * 1.5; o.faR = -1.5 + k * 1.3; o.uaRz = .5 - k * .4; o.uaL = -.9; o.faL = -.8; o.thL = -.35; o.thR = .25; o.shR = .3; o.lean = -.1 + k * .3; break; }
    case 'catch': o.uaL = o.uaR = -2.5; o.faL = o.faR = -.5; o.uaLz = .25; o.uaRz = -.25; o.thL = -.3; o.thR = .25; o.shR = .5; o.head = .3; o.y = .25; break;
    case 'jump': o.uaL = o.uaR = -3.0; o.faL = o.faR = -.15; o.thL = -.25; o.thR = .2; o.shL = .5; o.shR = .7; o.y = .55 * Math.sin(Math.min(1, t / .5) * Math.PI); break;
    case 'dive': o.tilt = 1.35; o.y = -.45; o.uaL = o.uaR = -2.9; o.faL = o.faR = -.1; o.thL = .2; o.thR = .05; o.shL = .3; o.shR = .15; break;
    case 'hitstick': o.tilt = .85; o.y = -.12; o.lean = .2; o.uaL = o.uaR = -1.7; o.uaLz = .5; o.uaRz = -.5; o.faL = o.faR = -1.2; o.thL = .5; o.thR = -.9; o.shL = .4; o.shR = 1.2; o.head = -.5; break;
    case 'down': o.tilt = -1.5; o.y = -.62; o.uaL = -.4; o.uaR = .3; o.uaLz = -1.1; o.uaRz = 1.2; o.faL = -.5; o.thL = -.25; o.thR = .1; o.shL = .5; o.shR = .15; break;
    case 'facedown': o.tilt = 1.5; o.y = -.6; o.uaL = -2.6; o.uaR = -2.2; o.uaLz = -.4; o.uaRz = .5; o.shL = .4; break;
    case 'flatten': { const k = Math.min(1, t / .25); o.tilt = -1.5 * k; o.y = -.62 * k + Math.sin(k * Math.PI) * .9; o.uaL = o.uaR = -2.4; o.uaLz = -.9; o.uaRz = .9; o.thL = -1.1; o.thR = -.7; o.shL = .9; o.shR = .4; break; }
    case 'getup': { const k = Math.min(1, t / .7); o.tilt = .9 * (1 - k); o.y = -.45 * (1 - k); o.hips = -.2 * (1 - k); o.thL = -1.1 * (1 - k); o.shL = 1.4 * (1 - k); o.uaL = o.uaR = -.8 * (1 - k); break; }
    case 'stumble': { const f = t * 16; o.lean = .7; o.thL = -s(f) * .7; o.thR = s(f) * .7; o.shL = o.shR = .7; o.uaL = -1.5; o.uaR = -1.2; o.uaLz = -.6; o.uaRz = .6; break; }
    case 'spin': o.lean = .15; o.uaL = o.uaR = -.5; o.uaLz = -.7; o.uaRz = .3; o.faR = -1.9; o.thL = -.4; o.thR = .3; o.shR = .6; break;
    case 'truck': { const f = t * 15; o.thL = -.5 - s(f) * .9; o.thR = -.5 + s(f) * .9; o.shL = Math.max(0, c(f) * 1.2 + .3); o.shR = Math.max(0, -c(f) * 1.2 + .3); o.lean = .85; o.head = -.55; o.twist = .4; o.hips = -.1; o.uaL = -1.1; o.uaLz = .5; o.faL = -1.7; o.uaR = -.6; o.uaRz = -.3; o.faR = -1.9; break; }
    case 'stiff': { const f = t * 12; o.thL = -s(f) * .9; o.thR = s(f) * .9; o.shL = Math.max(0, c(f) * 1.2 + .2); o.shR = Math.max(0, -c(f) * 1.2 + .2); o.uaL = -1.5; o.uaLz = -.5; o.faL = -.05; o.uaR = -.35; o.faR = -1.9; o.lean = .2; break; }
    case 'hurdle': o.y = .75 * Math.sin(Math.min(1, t / .55) * Math.PI); o.thL = -1.5; o.shL = .5; o.thR = .9; o.shR = 1.3; o.uaR = -.35; o.faR = -1.9; o.uaL = -1.2; o.lean = .3; break;
    case 'kick': { const k = Math.min(1, t / .3); o.thR = .9 - k * 2.5; o.shR = .9 * (1 - k); o.thL = .15; o.uaL = -1.2; o.uaLz = -.8; o.uaR = .5; o.lean = -.15; break; }
    // juke: plant the outside foot, drop the hips and throw the whole body the other way
    case 'jukeL': case 'jukeR': { const d = anim === 'jukeR' ? 1 : -1, k = Math.sin(Math.min(1, t / .35) * Math.PI); o.hips = -.2 * k; o.roll = -d * .55 * k; o.twist = d * .5 * k; o.lean = .3; o.head = -.15;
      o.uaLz = -.9 * k; o.uaRz = .9 * k; o.uaL = o.uaR = -.5; o.faL = o.faR = -.9; if (d > 0) { o.thL = -.25; o.shL = .2; o.thR = -1.0 * k; o.shR = 1.3 * k; } else { o.thR = -.25; o.shR = .2; o.thL = -1.0 * k; o.shL = 1.3 * k; } break; }
    /* the touchdown celebrations (FNT.CELEBS in data.js) */
    case 'c_spike': { const k = (t % 1.6) / 1.6, up = k < .45; o.uaR = up ? -3.0 : -.2; o.faR = up ? -.2 : -.1; o.uaRz = .2; o.lean = up ? -.15 : .55; o.hips = up ? 0 : -.12; o.thL = o.thR = up ? 0 : -.5; o.shL = o.shR = up ? 0 : .8; o.uaL = -.3; o.faL = -.6; o.y = up ? .15 * s(k / .45 * Math.PI) : 0; break; }
    case 'c_flex': { const q = s(t * 5); o.uaL = o.uaR = -1.55; o.uaLz = -1.3; o.uaRz = 1.3; o.faL = o.faR = -2.1 + q * .2; o.lean = -.12; o.twist = s(t * 2.2) * .4; o.hips = -.06; o.thL = o.thR = -.25; o.shL = o.shR = .4; break; }
    case 'c_salute': { o.uaR = -2.1; o.uaRz = .75; o.faR = -2.1; o.uaL = .05; o.faL = -.1; o.lean = -.05; o.head = .08; o.y = 0; break; }
    case 'c_bow': { const k = .5 - .5 * Math.cos(t * 3); o.lean = 1.25 * k; o.head = .3 * k; o.uaR = -.4; o.faR = -1.5; o.uaL = .5 * k; o.uaLz = -.5 * k; o.thL = o.thR = -.15 * k; break; }
    case 'c_pushup': { const q = .5 + .5 * s(t * 6); o.tilt = 1.45; o.y = -.5 + q * .18; o.uaL = o.uaR = -1.5; o.uaLz = -.35; o.uaRz = .35; o.faL = o.faR = -1.5 + q * 1.3; o.head = -.5; break; }
    case 'c_robot': { const st = Math.floor(t * 3) % 4; o.uaL = st % 2 ? -1.55 : 0; o.faL = st % 2 ? 0 : -1.55; o.uaR = st % 2 ? 0 : -1.55; o.faR = st % 2 ? -1.55 : 0; o.twist = (st < 2 ? 1 : -1) * .45; o.head = (st % 2 ? 1 : -1) * .2; o.hips = -.05; break; }
    case 'c_chicken': { const q = s(t * 12); o.uaL = o.uaR = -.3; o.uaLz = -1.0 - q * .45; o.uaRz = 1.0 + q * .45; o.faL = o.faR = -2.3; o.hips = -.16; o.thL = o.thR = -.6; o.shL = o.shR = .9; o.lean = .25; o.head = s(t * 12) * .25; o.y = Math.abs(s(t * 6)) * .08; break; }
    case 'c_point': { o.uaR = -3.05; o.uaRz = .1; o.faR = -.05; o.uaL = -.2; o.faL = -.3; o.lean = -.2; o.head = .35; o.hips = -.28; o.thL = -1.3; o.shL = 1.5; o.thR = .1; o.shR = 1.5; break; }
    case 'c_statue': { o.uaL = -1.5; o.uaLz = -.25; o.faL = -.1; o.uaR = -.9; o.faR = -1.9; o.thR = -1.1; o.shR = 1.3; o.lean = .15; o.twist = -.3; o.y = .03; break; }
    case 'c_guitar': { const q = s(t * 14); o.uaL = -1.2; o.uaLz = -.8; o.faL = -.7; o.uaR = -.5; o.faR = -1.3 + q * .45; o.lean = -.3; o.hips = -.1; o.thL = -.5; o.shL = .6; o.thR = .2; o.shR = .3; o.head = s(t * 7) * .35; o.twist = .25; break; }
    case 'c_spin': { o.uaL = o.uaR = -1.5; o.uaLz = -1.5; o.uaRz = 1.5; o.faL = o.faR = -.1; o.y = .1 + Math.abs(s(t * 5)) * .12; o.thL = -.3; o.shL = .5; break; }
    case 'c_worm': { const q = s(t * 7); o.tilt = 1.45; o.y = -.45 + Math.max(0, q) * .3; o.lean = -.35 * q; o.uaL = o.uaR = -2.6; o.faL = o.faR = -.3; o.thL = o.thR = .35 * q; o.shL = o.shR = .5 + .4 * q; break; }
    case 'celebrate': { const f = t * 9; o.uaL = -2.9 + s(f) * .25; o.uaR = -2.9 - s(f) * .25; o.uaLz = -.3; o.uaRz = .3; o.faL = o.faR = -.3; o.y = Math.abs(s(f * .8)) * .35; o.thL = -Math.max(0, s(f * .8)) * .6; o.shL = Math.max(0, s(f * .8)) * .9; break; }
    case 'cheer': { const f = t * 10; o.uaL = -2.75 + s(f) * .22; o.uaR = -2.75 - s(f) * .22; o.uaLz = -.45; o.uaRz = .45; o.faL = o.faR = -.2; o.y = Math.abs(s(t * 6)) * .28; o.thL = o.thR = -Math.abs(s(t * 6)) * .25; o.shL = o.shR = Math.abs(s(t * 6)) * .5; break; }
    case 'pom': { const f = t * 3.2, q = s(f); o.uaL = -1.5 - q * 1.2; o.uaR = -1.5 + q * 1.2; o.uaLz = -.35; o.uaRz = .35; o.faL = -.35 - Math.max(0, -q) * .9; o.faR = -.35 - Math.max(0, q) * .9; o.twist = q * .18; o.y = Math.abs(s(f)) * .07; o.thL = -Math.max(0, q) * .35; o.shL = Math.max(0, q) * .6; o.thR = -Math.max(0, -q) * .35; o.shR = Math.max(0, -q) * .6; break; }
    case 'dance': { const f = t * 4.2, q = s(f); o.twist = q * .45; o.uaL = -1.3 + q * .9; o.uaR = -1.3 - q * .9; o.uaLz = -.6; o.uaRz = .6; o.faL = o.faR = -1.0; o.thL = -Math.max(0, q) * .55; o.shL = Math.max(0, q) * .9; o.thR = -Math.max(0, -q) * .55; o.shR = Math.max(0, -q) * .9; o.y = Math.abs(q) * .1; o.head = s(f * 2) * .12; break; }
    case 'wave': o.uaR = -2.7; o.uaRz = .35; o.faR = -.45 + s(t * 8) * .45; o.uaL = .05; o.faL = -.2; o.lean = .03; break;
    case 'sad': o.lean = .3; o.head = -.6; o.uaL = o.uaR = .1; break;
    case 'point': o.uaR = -1.5; o.faR = 0; o.uaL = .1; break;
    case 'hike': o.hips = -.3; o.lean = 1.0; o.thL = o.thR = -1.2; o.shL = o.shR = 1.45; o.uaR = -.4; o.uaL = -.9; o.faL = -1.2; o.head = -.75; break;
  }
  return o;
}
const tmp = {}, box = new T.Box3(), v3 = new T.Vector3();
FNT.pose = function (m, anim, animT, speed, dt) {
  const n = m.n; if (!n.Hips) return;
  const o = target(anim, animT, speed || 0, tmp), k = Math.min(1, dt * (anim === 'flatten' || anim === 'throw' || anim === 'kick' ? 30 : 14)), c = m.cur;
  for (const key in Z) c[key] = (c[key] === undefined ? o[key] : c[key] + (o[key] - c[key]) * k);
  n.Hips.position.y = m.hipY + c.hips; m.body.rotation.x = c.tilt; m.body.rotation.z = c.roll; m.body.position.y = c.y + (Math.abs(c.tilt) > .2 ? Math.abs(Math.sin(c.tilt)) * .3 : 0);
  // a body that is leaning over or lying down is measured and set on the grass, so nobody sinks into the field
  if (Math.abs(c.tilt) > .25 || c.y < -.04 || c.hips < -.02) {
    m.root.updateWorldMatrix(true, true); box.setFromObject(m.body); const base = m.root.getWorldPosition(v3).y, low = box.min.y - base, sy = m.root.scale.y || 1;
    const lying = anim === 'down' || anim === 'facedown' || (anim === 'flatten' && animT > .3);
    if (low < .02 || lying) m.body.position.y += (.02 - low) / sy;
  }
  n.Torso.rotation.x = c.lean; n.Torso.rotation.y = c.twist; n.Head.rotation.x = c.head;
  n.UpperArmL.rotation.x = c.uaL; n.UpperArmR.rotation.x = c.uaR; n.UpperArmL.rotation.z = c.uaLz; n.UpperArmR.rotation.z = c.uaRz;
  n.ForearmL.rotation.x = c.faL; n.ForearmR.rotation.x = c.faR;
  n.ThighL.rotation.x = c.thL; n.ThighR.rotation.x = c.thR; n.ShinL.rotation.x = c.shL; n.ShinR.rotation.x = c.shR;
};

/* ---------- the field, drawn on a canvas: 120 x 53.33 yards, 20 pixels to the yard ---------- */
FNT.drawField = function (home, away, homeLogo, st) {
  st = st || FNT.defaultStadium();
  const PX = 20, W = Math.round(53.333 * PX), H = 120 * PX, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (A.grass) { g.fillStyle = g.createPattern(A.grass, 'repeat'); g.fillRect(0, 0, W, H); } else { g.fillStyle = '#2f7a34'; g.fillRect(0, 0, W, H); }
  if (st.turfOn) { g.globalAlpha = .82; g.fillStyle = st.turf; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (st.stripes !== false) for (let i = 0; i < 20; i++) if (i % 2) { g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, (10 + i * 5) * PX, W, 5 * PX); }
  if (st.yard === 'alley' || st.yard === 'court') {
    // blacktop: an alley with spray-painted lines, or basketball courts with football lines taped over them
    let sd = st.yard === 'alley' ? 11 : 23; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, alley = st.yard === 'alley';
    g.fillStyle = alley ? '#3a3c41' : '#4d5157'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 5, 2 + rnd() * 5); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,' + (.08 + rnd() * .12) + ')'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 110, 20 + rnd() * 70, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - .5) * 90; y += (rnd() - .3) * 70; g.lineTo(x, y); } g.stroke(); }
    if (alley) {
      for (let i = 0; i < 9; i++) { const x = rnd() * W, y = 14 * PX + rnd() * 92 * PX, gr = g.createRadialGradient(x, y, 4, x, y, 70); gr.addColorStop(0, 'rgba(120,150,190,.45)'); gr.addColorStop(1, 'rgba(120,150,190,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 80, 46, rnd() * 3, 0, 7); g.fill(); }      // puddles
      for (const [mx, my] of [[.3, 25], [.68, 58], [.4, 93]]) { g.fillStyle = '#26282c'; g.beginPath(); g.arc(mx * W, my * PX, 26, 0, 7); g.fill(); g.strokeStyle = '#55585e'; g.lineWidth = 4; g.stroke(); g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(mx * W - 20, my * PX + k * 8); g.lineTo(mx * W + 20, my * PX + k * 8); g.stroke(); } }      // manhole covers
    } else {
      // two basketball courts end to end, painted under the football lines
      g.fillStyle = 'rgba(40,110,80,.5)'; g.fillRect(3 * PX, 12 * PX, W - 6 * PX, 96 * PX); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6;
      for (const y0 of [12, 60]) { const y1 = y0 + 48, cx = W / 2; g.strokeRect(3 * PX, y0 * PX, W - 6 * PX, 48 * PX); g.beginPath(); g.moveTo(3 * PX, (y0 + 24) * PX); g.lineTo(W - 3 * PX, (y0 + 24) * PX); g.stroke(); g.beginPath(); g.arc(cx, (y0 + 24) * PX, 4 * PX, 0, 7); g.stroke();
        for (const [ye, dir] of [[y0, 1], [y1, -1]]) { g.fillStyle = 'rgba(170,60,40,.55)'; g.fillRect(cx - 4 * PX, Math.min(ye, ye + dir * 12) * PX, 8 * PX, 12 * PX); g.strokeRect(cx - 4 * PX, Math.min(ye, ye + dir * 12) * PX, 8 * PX, 12 * PX); g.beginPath(); g.arc(cx, (ye + dir * 12) * PX, 4 * PX, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : 2 * Math.PI); g.stroke(); g.beginPath(); g.arc(cx, (ye + dir * 2) * PX, 17 * PX, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : 2 * Math.PI); g.stroke(); } }
    }
    // the football field on top: yellow paint, a line every ten yards, painted end zones
    const col = alley ? 'rgba(255,214,58,.9)' : 'rgba(255,225,70,.95)'; g.strokeStyle = col; g.lineCap = 'round';
    const line = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); for (let k = 1; k <= 24; k++) g.lineTo(x0 + (x1 - x0) * k / 24 + (rnd() - .5) * (alley ? 4 : 0), y0 + (y1 - y0) * k / 24 + (rnd() - .5) * (alley ? 4 : 0)); g.stroke(); };
    for (const y0 of [0, 110]) { g.fillStyle = alley ? 'rgba(255,214,58,.13)' : 'rgba(255,225,70,.16)'; g.fillRect(0, y0 * PX, W, 10 * PX); }
    line(5, 5, W - 5, 5, 8); line(5, H - 5, W - 5, H - 5, 8); line(5, 5, 5, H - 5, 8); line(W - 5, 5, W - 5, H - 5, 8);
    for (let y = 10; y <= 110; y += 10) line(0, y * PX, W, y * PX, y === 10 || y === 110 ? 11 : y === 60 ? 8 : 5);
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + 3.2 * PX + 'px Impact, "Arial Black", sans-serif';
    for (let y = 30; y <= 90; y += 30) for (const sx of [8, 45.3]) { g.save(); g.translate(sx * PX, y * PX); g.rotate(sx < 20 ? Math.PI / 2 : -Math.PI / 2); g.fillText(y === 60 ? '50' : '20', 0, 0); g.restore(); }
    g.font = 'bold ' + 5 * PX + 'px Impact, "Arial Black", sans-serif'; g.globalAlpha = .8; g.fillText('END ZONE', W / 2, 5 * PX); g.save(); g.translate(W / 2, 115 * PX); g.rotate(Math.PI); g.fillText('END ZONE', 0, 0); g.restore(); g.globalAlpha = 1;
    return c;
  }
  if (st.yard) {
    if (st.yard === 'school') { g.fillStyle = 'rgba(150,112,66,.75)'; g.beginPath(); g.moveTo(W, H); g.arc(W, H, 30 * PX, Math.PI, 1.5 * Math.PI); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(W - 14 * PX, H - 14 * PX); g.rotate(Math.PI / 4); g.fillRect(-14, -14, 28, 28); g.restore(); }      // the corner of the ball diamond
    // a school-yard field: patchy grass, bare dirt where everyone runs, and wobbly chalk lines somebody put down by hand
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < .5 ? 'rgba(20,60,10,.16)' : 'rgba(190,200,90,.13)'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 90, 20 + rnd() * 60, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 46; i++) { const mid = i < 26, x = mid ? W / 2 + (rnd() - .5) * W * .5 : rnd() * W, y = mid ? 12 * PX + rnd() * 96 * PX : rnd() * H; g.fillStyle = 'rgba(122,92,52,' + (.28 + rnd() * .3) + ')'; g.beginPath(); g.ellipse(x, y, 24 + rnd() * 70, 16 + rnd() * 44, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round';
    const chalk = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); for (let k = 1; k <= 24; k++) g.lineTo(x0 + (x1 - x0) * k / 24 + (rnd() - .5) * 5, y0 + (y1 - y0) * k / 24 + (rnd() - .5) * 5); g.stroke(); };
    chalk(6, 6, W - 6, 6, 6); chalk(6, H - 6, W - 6, H - 6, 6); chalk(6, 6, 6, H - 6, 6); chalk(W - 6, 6, W - 6, H - 6, 6);
    for (let y = 10; y <= 110; y += 10) chalk(0, y * PX, W, y * PX, y === 10 || y === 110 ? 9 : y === 60 ? 6 : 4);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = 'bold ' + 3 * PX + 'px "Comic Sans MS", "Marker Felt", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let y = 30; y <= 90; y += 30) { g.save(); g.translate(8 * PX, y * PX); g.rotate(Math.PI / 2); g.fillText(y === 60 ? '50' : '20', 0, 0); g.restore(); }
    return c;
  }
  // end zones: canvas y = 0 is the home team's own goal (world z = -60)
  const ez = (y0, team, flip) => {
    g.fillStyle = st.ezOwn ? st.ez : team.colors[0]; g.globalAlpha = .88; g.fillRect(0, y0, W, 10 * PX); g.globalAlpha = 1;
    g.save(); g.translate(W / 2, y0 + 5 * PX); if (flip) g.rotate(Math.PI);
    g.font = '900 ' + 6.2 * PX + 'px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = ((!flip && st.ezText) || team.mascot).toUpperCase(); let fs = 6.2 * PX; while (g.measureText(tx).width > W * .9 && fs > 20) { fs -= 4; g.font = '900 ' + fs + 'px Impact, "Arial Black", sans-serif'; }
    g.lineWidth = 6; g.strokeStyle = FNT.lum(team.colors[1]) > .5 ? '#111' : '#fff'; g.fillStyle = team.colors[1] === team.colors[0] ? '#fff' : team.colors[1]; g.strokeText(tx, 0, 6); g.fillText(tx, 0, 6); g.restore();
  };
  ez(0, home, false); ez(110 * PX, away, true);
  g.strokeStyle = g.fillStyle = st.lines || '#fff'; g.lineWidth = 4;
  g.strokeRect(3, 3, W - 6, H - 6);
  for (let y = 10; y <= 110; y += 5) { g.lineWidth = y === 10 || y === 110 ? 8 : 3; g.beginPath(); g.moveTo(0, y * PX); g.lineTo(W, y * PX); g.stroke(); }
  g.lineWidth = 2; const hash = 53.333 / 3 * PX;
  for (let y = 11; y < 110; y++) if (y % 5) for (const x of [8, hash, W - hash, W - 8]) { g.beginPath(); g.moveTo(x - 6, y * PX); g.lineTo(x + 6, y * PX); g.stroke(); }
  g.font = 'bold ' + 3 * PX + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = 20; y <= 100; y += 10) { const n = String(50 - Math.abs(60 - y)); for (const [x, r] of [[9 * PX, Math.PI / 2], [W - 9 * PX, -Math.PI / 2]]) { g.save(); g.translate(x, y * PX); g.rotate(r); g.fillText(n[0] + ' ' + n[1], 0, 0); g.restore(); } }
  if (homeLogo && st.midLogo !== false) { const s = 14 * PX, r = Math.min(s / homeLogo.width, s / homeLogo.height); g.globalAlpha = .9; g.save(); g.translate(W / 2, 60 * PX); g.rotate(Math.PI); g.drawImage(homeLogo, -homeLogo.width * r / 2, -homeLogo.height * r / 2, homeLogo.width * r, homeLogo.height * r); g.restore(); g.globalAlpha = 1; }
  return c;
};
FNT.YD = YD;
})();
