/* Extraordinary Bricks: London, 1899. An open-world hub to explore between missions.
   Districts all around a central square, doorways into every story level, Golden Cogs hidden
   behind every hero's power, citizens to rescue, rooftops to climb and clockwork patrols. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;

/* ---------------- materials ---------------- */
// facade texture: brick wall with a window, plus a glow map so the windows light up at dusk
function facadeTex(glow) {
  return X.canvasTex(128, 128, g => {
    if (!glow) {
      g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(0,0,0,0.08)';
      for (let y = 0; y < 128; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < 128; x += 16) g.fillRect(x, y, 15, 1), g.fillRect(x + 15, y, 1, 8);
      g.fillStyle = '#e8e4dc'; g.fillRect(30, 26, 68, 6); g.fillRect(34, 102, 60, 6); // sill and lintel
      g.fillStyle = '#3a3a48'; g.fillRect(38, 34, 52, 66);
      g.fillStyle = '#f0f0f0'; g.fillRect(62, 34, 4, 66); g.fillRect(38, 64, 52, 4);
    } else {
      g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#ffc860'; g.fillRect(38, 34, 52, 66);
      g.fillStyle = '#000'; g.fillRect(62, 34, 4, 66); g.fillRect(38, 64, 52, 4);
    }
  }, true);
}
const FACADE = facadeTex(false), FGLOW = facadeTex(true), FDARK = X.canvasTex(4, 4, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 4, 4); }, true);
[FACADE, FGLOW].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2 / 3, 0.5); });
const facadeMats = {};
function facadeMat(color, lit) {
  const k = color + lit;
  return facadeMats[k] || (facadeMats[k] = new T.MeshLambertMaterial({ color, map: FACADE, emissive: 0xffffff, emissiveMap: lit ? FGLOW : FDARK, emissiveIntensity: 0.9 }));
}
const roofMats = {};
function roofMat(color) { return roofMats[color] || (roofMats[color] = new T.MeshLambertMaterial({ color, map: X.surface ? X.surface(color, 'slate').map : null })); }

/* ---------------- helpers ---------------- */
let W, G, save, rng;
function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// a solid building with lit windows and a roof you can stand on
function bld(x1, z1, x2, z2, h, color, o) {
  o = o || {};
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1), x = (x1 + x2) / 2, z = (z1 + z2) / 2;
  const side = facadeMat(color, rng() < 0.7);
  const mesh = new T.Mesh(X.brickGeo(w, h, d), [side, side, roofMat(o.roof || '#4a4a56'), side, side, side]);
  mesh.position.set(x, h / 2, z); mesh.castShadow = true; mesh.receiveShadow = true; W.root.add(mesh);
  mesh.userData.box = { x, y: 0, z, w, h, d, color, o: {} };
  const s = W.addSolid(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, mesh); mesh.userData.solid = s;
  // cornice and chimneys
  const tc = o.trim || '#e8e0d0', tw = 0.35;
  W.box(x, h, z - d / 2, w + 0.3, 0.35, tw, tc, { solid: false, cast: false }); W.box(x, h, z + d / 2, w + 0.3, 0.35, tw, tc, { solid: false, cast: false });
  W.box(x - w / 2, h, z, tw, 0.35, d, tc, { solid: false, cast: false }); W.box(x + w / 2, h, z, tw, 0.35, d, tc, { solid: false, cast: false });
  if (!o.flat) for (let i = 0; i < Math.max(1, Math.round(w * d / 60)); i++) {
    const cx = x + (rng() - 0.5) * (w - 2), cz = z + (rng() - 0.5) * (d - 2);
    W.box(cx, h + 0.3, cz, 0.8, 1.2, 0.8, '#7a3a2a', { solid: false });
    W.deco(new T.CylinderGeometry(0.15, 0.15, 0.4, 8), '#a05a3a', cx, h + 1.7, cz, 'plain');
  }
  return mesh;
}
// a row of buildings filling a rectangle along its long side
function row(x1, z1, x2, z2, hMin, hMax, colors) {
  const along = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
  const len = along ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
  let p = 0;
  while (p < len - 0.1) {
    const seg = Math.min(len - p, 5 + Math.floor(rng() * 5));
    const h = hMin + Math.floor(rng() * (hMax - hMin + 1));
    const c = colors[Math.floor(rng() * colors.length)];
    if (along) { const a = Math.min(x1, x2) + p; bld(a, z1, a + seg, z2, h, c); }
    else { const a = Math.min(z1, z2) + p; bld(x1, a, x2, a + seg, h, c); }
    p += seg;
  }
}
// hollow room: four walls, optional gap in the south (+z) wall
function hall(x1, z1, x2, z2, h, color, gap, floorColor) {
  const t = 0.8, x = (x1 + x2) / 2, w = x2 - x1, d = z2 - z1;
  W.box(x, 0, z1 + t / 2, w, h, t, color);
  W.box(x1 + t / 2, 0, (z1 + z2) / 2, t, h, d, color);
  W.box(x2 - t / 2, 0, (z1 + z2) / 2, t, h, d, color);
  if (gap) { W.box((x1 + gap[0]) / 2, 0, z2 - t / 2, gap[0] - x1, h, t, color); W.box((gap[1] + x2) / 2, 0, z2 - t / 2, x2 - gap[1], h, t, color); W.box((gap[0] + gap[1]) / 2, gap[2], z2 - t / 2, gap[1] - gap[0], h - gap[2], t, color); }
  else W.box(x, 0, z2 - t / 2, w, h, t, color);
  if (floorColor) W.box(x, 0, (z1 + z2) / 2, w - 2 * t, 0.06, d - 2 * t, floorColor, { solid: false, cast: false });
  W.box(x, h, (z1 + z2) / 2, w + 0.3, 0.4, d + 0.3, '#4a4a56', { solid: false });
}
function texTop(mesh, kind, color) { if (!X.surface) return; mesh.material = mesh.material.slice(); mesh.material[2] = X.surface(color, kind); }
function ground(x1, z1, x2, z2, color, kind, top) {
  const b = W.slab(x1, z1, x2, z2, top || 0, color, 1); texTop(b.mesh, kind, color); return b;
}
// floating sign
function label(text, x, y, z, size, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(20,16,30,0.78)'; g.beginPath(); g.roundRect ? g.roundRect(6, 14, 500, 100, 24) : g.rect(6, 14, 500, 100); g.fill();
  g.strokeStyle = color || '#e8c860'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#fff6dc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 52; g.font = `bold ${fs}px Georgia, serif`; while (g.measureText(text).width > 470 && fs > 20) { fs -= 2; g.font = `bold ${fs}px Georgia, serif`; }
  g.fillText(text, 256, 66);
  const tex = new T.CanvasTexture(c); tex.anisotropy = 4;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.position.set(x, y, z); const s = size || 4; sp.scale.set(s, s / 4, 1); W.root.add(sp);
  labels.push(sp);
  return sp;
}
function prop(name, x, z, rot, y) { if (X.PROPS && X.PROPS[name]) X.PROPS[name](W, x, y || 0, z, rot || 0, rng); }

/* ---------------- Golden Cogs ---------------- */
const COGS = {}; // id -> description, filled in as the city is built
let cogList = [];
function cogMesh() {
  const g = new T.Group();
  const gold = X.mat('#ffc820', 'shiny');
  const ring = new T.Mesh(new T.TorusGeometry(0.42, 0.16, 8, 20), gold); g.add(ring);
  for (let i = 0; i < 10; i++) { const t = new T.Mesh(new T.BoxGeometry(0.2, 0.22, 0.22), gold); const a = i / 10 * PI * 2; t.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0); t.rotation.z = a; g.add(t); }
  const hub = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.3, 12), X.mat('#fff0a0', 'glow')); hub.rotation.x = PI / 2; g.add(hub);
  g.add(new T.PointLight(0xffc040, 1.2, 5));
  return g;
}
// id, where, what it's for. o.hidden: don't show until the returned spawn() is called
function cog(id, x, y, z, desc, o) {
  o = o || {};
  COGS[id] = desc;
  const got = () => !!save.hub.cogs[id];
  const c = { id, x, y, z, shown: false, g: null };
  c.spawn = (pop) => {
    if (c.shown || got()) return; c.shown = true;
    const g = cogMesh(); g.position.set(x, y + 0.9, z); W.root.add(g); c.g = g;
    if (pop) { W.sparkle(g.position, 0xffd040, 16); X.sfx('built'); }
  };
  if (!o.hidden) c.spawn();
  cogList.push(c);
  return c;
}
function collectCog(c) {
  W.root.remove(c.g); c.g = null; c.shown = false;
  save.hub.cogs[c.id] = true; G.persist();
  X.sfx('artifact'); W.sparkle(new T.Vector3(c.x, c.y + 1, c.z), 0xffd040, 22);
  G.addStuds(1000, new T.Vector3(c.x, c.y + 1, c.z));
  const n = cogCount(), tot = cogTotal();
  G.toast(`Golden Cog found! <b>${n} / ${tot}</b><br><small>${COGS[c.id]}</small>`, 3.5);
  if (n === 1) scene('cog1', [{ who: 'griffin', text: 'Our first Golden Cog! Only ' + (tot - 1) + ' more hiding somewhere in London.' }]);
  else if (n === 10) scene('cog10', [{ who: 'mina', text: 'Ten Golden Cogs. Half of the city\'s secrets are ours.' }, { who: 'quatermain', text: 'And the other half are on rooftops, no doubt.' }]);
  if (n === tot) setTimeout(() => { G.addStuds(25000); scene('allcogs', [{ narr: 'Every Golden Cog in London, found! The whole city seems to tick a little happier.' }, { who: 'nemo', text: 'Then London owes us a very large dinner.' }, { who: 'quatermain', text: 'With tea. Proper tea.' }], () => G.toast('<b>Every Golden Cog in London!</b> +25,000 studs', 5)); }, 3600);
  X.HUB.hud();
}
function cogCount() { return Object.keys(COGS).filter(k => save.hub.cogs[k]).length; }
function cogTotal() { return Object.keys(COGS).length; }

/* ---------------- cutscenes around town ---------------- */
// plays once per save; if a scene is already running, it waits its turn
let sceneQueue = [];
function scene(id, lines, done) {
  if (save.hub.scenes[id]) { if (done) done(); return; }
  save.hub.scenes[id] = true; G.persist();
  sceneQueue.push([lines, done]);
}
function runQueue() {
  if (!sceneQueue.length || G.mode !== 'play') return;
  const [lines, done] = sceneQueue.shift();
  G.cine(lines.map(l => Object.assign({}, l)), () => { if (done) done(); });
}
const PLACE = { 0: "the Explorers' Club, at the north end of the avenue", 1: 'Gray House in Mayfair, west of the square', 2: 'Gaslight Station, south of the square', 3: 'the Nautilus, moored at the Thames Docks to the east', 4: 'the Polar Expedition Depot, up in the north-east' };
const DISTRICTS = [
  { id: 'club', x: 0, z: -52, r: 8, lines: [{ who: 'm', text: 'Ah, the League. The Club doors will take you back into the fight whenever you are ready.' }, { who: 'quatermain', text: 'Does the Club still serve tea?' }, { who: 'm', text: 'Only to people who save the world, Mr. Quatermain.' }] },
  { id: 'museum', x: -39, z: -8, r: 9, lines: [{ who: 'mina', text: 'The Museum of Curiosities. The doors are sealed tight.', cam: [-39, 4, -15] }, { who: 'mina', text: 'But look at those three bullseyes up on the front.', cam: [-39, 8, -14] }, { who: 'quatermain', text: 'Leave that to me and my rifle.' }] },
  { id: 'alley', x: -22, z: -12, r: 4, lines: [{ who: 'griffin', text: 'That wall is cracked right down the middle. Something big and angry could punch straight through.' }] },
  { id: 'books', x: -38, z: -38, r: 6, lines: [{ who: 'nemo', text: 'Bookshop Lane. See that golden ring on the roof edge? A good harpoon hook could pull something down from up there.', cam: [-25, 6, -41.6] }] },
  { id: 'depot', x: 30, z: -46, r: 9, lines: [{ who: 'quatermain', text: 'An expedition balloon, ready to fly north.', cam: [37, 7, -54] }, { who: 'nemo', text: 'A long way to go for a little snow.' }, { who: 'quatermain', text: 'Pack a warm coat, Captain.' }] },
  { id: 'fire', x: 30, z: -6, r: 7, lines: [{ who: 'griffin', text: 'Is it just me, or is that warehouse on fire?', cam: [36.5, 2, -11] }, { who: 'mina', text: 'Only somebody fireproof could walk in there. Somebody like Dorian Gray.' }] },
  { id: 'clocktower', x: 20, z: -14, r: 5, lines: [{ who: 'mina', text: 'Three levers around the old clock tower. I wonder what happens if we pull them all.', cam: [20, 3, -18] }] },
  { id: 'bridge', x: 43, z: 0, r: 4, lines: [{ who: 'nemo', text: 'The bridge to Ravens\' Island has fallen in. Those bricks on the bank could patch it up.', cam: [52, 1, 0] }] },
  { id: 'island', x: 60, z: 0, r: 4, lines: [{ who: 'griffin', text: 'Ravens\' Island. And a Watcher Eye, staring at something shiny.', cam: [63, 3, 0] }, { who: 'griffin', text: 'Lucky for us, nobody ever sees me coming.' }] },
  { id: 'roofs', x: 20, z: 4, r: 5, lines: [{ who: 'quatermain', text: 'Those rooftops make a fine path, if someone builds us a way up.', cam: [28, 5, 20] }, { who: 'mina', text: 'And that chimney tower at the end is far too tall to jump. Unless your name is Tom Sawyer.' }] },
  { id: 'docks', x: 34, z: 30, r: 9, lines: [{ who: 'nemo', text: 'My Nautilus. The finest ship on any sea, parked in the Thames like a cab.', cam: [60, 3, 34] }, { who: 'sailor', text: 'Help! Somebody get me down from this crane!' }, { who: 'nemo', text: 'Hold on, sailor. One harpoon hook, coming up.' }] },
  { id: 'station', x: 0, z: 46, r: 8, lines: [{ who: 'mina', text: 'Gaslight Station. The boat train to Paris leaves from here.', cam: [0, 4, 60] }, { who: 'quatermain', text: 'Paris. Rooftops, cafes and, no doubt, more clockwork men.' }] },
  { id: 'mayfair', x: -50, z: 0, r: 8, lines: [{ who: 'mina', text: 'Gray House. They say Mr. Gray has not aged a day in years.', cam: [-61, 4, 0] }, { who: 'messenger', text: 'Hello? Over here! I am locked in this cage!' }, { who: 'quatermain', text: 'Coming, old chap. Stand back from the bars.' }] },
  { id: 'gardens', x: -40, z: 8, r: 8, lines: [{ who: 'griffin', text: 'A pond, a tiny island, and a Golden Cog sitting right on it. Naturally.', cam: [-43, 2, 26] }, { who: 'mina', text: 'Too far to jump. Not too far to glide.' }] },
  { id: 'maze', x: -51, z: 41, r: 5, lines: [{ who: 'nemo', text: 'A hedge maze. Keep one hand on the hedge and you will reach the middle eventually.' }] },
  { id: 'band', x: -20, z: 44, r: 5, lines: [{ who: 'quatermain', text: 'That drum pad by the bandstand looks springy. I bet it would throw you right up onto the roof.' }] }
];

/* ---------------- citizens in peril ---------------- */
function citizen(key, who, x, y, z, yaw, cry) {
  const n = W.npc(who, x, y, z, yaw, { key });
  const bubble = label(cry, x, y + 3.1, z, 3.2, '#ff8a6a');
  return { n, bubble, free() { n.anim.cheer = true; bubble.visible = false; bubble.userData.hidden = true; X.sfx('win'); } };
}

/* ---------------- portals into the story ---------------- */
let portals = [], labels = [];
function portal(i, x, z, rotY, y) {
  y = y || 0;
  const L = X.LEVELS[i];
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; W.root.add(g);
  const stone = X.mat('#c8b89a', 'plain');
  [-1.7, 1.7].forEach(px => { const p = new T.Mesh(X.brickGeo(0.7, 4, 0.7), X.brickMats('#c8b89a')); p.position.set(px, 2, 0); p.castShadow = true; g.add(p); });
  const top = new T.Mesh(X.brickGeo(4.3, 0.7, 0.9), X.brickMats('#a8987a')); top.position.set(0, 4.35, 0); g.add(top);
  const keyst = new T.Mesh(new T.BoxGeometry(0.6, 0.8, 1), stone); keyst.position.set(0, 4.5, 0); g.add(keyst);
  const swirl = new T.Mesh(new T.CircleGeometry(1.45, 32), new T.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.55, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }));
  swirl.position.set(0, 2.05, 0); swirl.scale.y = 1.35; g.add(swirl);
  const pad = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 0.16, 28), X.mat('#2a2a34', 'shiny')); pad.position.set(0, 0.08, 1.4); g.add(pad);
  const ringM = new T.Mesh(new T.TorusGeometry(1.3, 0.08, 8, 28), X.mat('#7ad8ff', 'glow')); ringM.rotation.x = PI / 2; ringM.position.set(0, 0.2, 1.4); g.add(ringM);
  const light = new T.PointLight(0x7ad8ff, 1.4, 8); light.position.set(0, 2, 1); g.add(light);
  const padPos = new T.Vector3(0, 0, 1.4).applyAxisAngle(new T.Vector3(0, 1, 0), rotY || 0).add(g.position);
  const sign = label(`${i + 1}. ${L.name}`, x, y + 6, z, 5.2);
  const p = { i, g, swirl, ringM, padPos, sign, inside: true, light };
  portals.push(p); return p;
}
function levelOpen(i) { return i < save.unlocked; }
function levelDone(i) { return !!(save.levels[i] && save.levels[i].done); }
function openPortal(p) {
  const L = X.LEVELS[p.i], open = levelOpen(p.i), done = levelDone(p.i);
  const $ = id => document.getElementById(id);
  $('porTitle').textContent = `${p.i + 1}. ${L.name}`;
  const rec = save.levels[p.i] || {};
  const arts = (rec.arts || [false, false, false]).map(g => `<i class="${g ? 'ag' : 'an'}">&#9881;</i>`).join('');
  $('porBody').innerHTML = `<p><b>${L.place}</b></p><p>${L.goal || ''}</p>` +
    (open ? `<div class="lmeta">${arts} ${rec.extra ? '<span class="xbadge">EXTRAORDINARY</span>' : ''}</div>` : `<p class="lock">&#128274; Finish <b>${X.LEVELS[p.i - 1].name}</b> to open this door.</p>`) +
    (open && !done ? '' : open ? '<p><small>Free Play lets you bring any hero you have unlocked, to reach every secret.</small></p>' : '');
  $('bPorStory').classList.toggle('hide', !open);
  $('bPorStory').textContent = done ? 'Replay Story' : 'Play Story';
  $('bPorFree').classList.toggle('hide', !done);
  $('bPorStory').onclick = () => { X.sfx('switch'); X.HUB.from = p.i; G.startLevel(p.i, false); };
  $('bPorFree').onclick = () => { X.sfx('switch'); X.HUB.from = p.i; G.startLevel(p.i, true); };
  $('bPorStay').onclick = () => { X.sfx('switch'); G.showScreen(null); G.mode = 'play'; };
  G.mode = 'menu'; G.showScreen('portal');
}

/* ---------------- enemies on patrol ---------------- */
const SPAWNS = [[0, -40], [-30, 0], [30, 0], [0, 30], [-40, -36], [30, -36], [30, 40], [-28, 10], [10, -24], [-8, 48]];
function patrol(dt, p) {
  X.HUB.patrolT -= dt;
  if (X.HUB.patrolT > 0) return;
  X.HUB.patrolT = 20;
  const alive = W.enemies.filter(e => !e.dead).length;
  if (alive >= 7 || X.HUB.spawned > 70) return;
  const far = SPAWNS.filter(s => Math.hypot(s[0] - p.pos.x, s[1] - p.pos.z) > 22);
  if (!far.length) return;
  const s = far[Math.floor(Math.random() * far.length)];
  const type = Math.random() < 0.25 ? 'rifleman' : 'constable';
  for (let k = 0; k < 2; k++) W.enemy(type, s[0] + k * 1.5, s[1]);
  X.HUB.spawned += 2;
}

/* =================================================================== */
X.HUB = {
  name: 'London, 1899', place: 'Explore the city', party: [], artifacts: [], hub: true,
  goal: 'Explore London! Find Golden Cogs, rescue citizens, and walk through a glowing doorway to start a mission.',
  from: null, patrolT: 6, spawned: 0,
  cogCount: () => (save ? cogCount() : 0),
  hud() {
    const el = document.getElementById('arts'); if (!el) return;
    el.innerHTML = `<span class="cogs">&#9881; ${cogCount()} / ${cogTotal()} Golden Cogs</span>`;
  },
  build(Wd, Gd) {
    W = Wd; G = Gd; save = G.save; save.hub = save.hub || { cogs: {}, seen: false, scenes: {} };
    rng = seeded(1899);
    portals = []; cogList = []; labels = []; sceneQueue = [];
    save.hub.scenes = save.hub.scenes || {};
    X.HUB.lastFrom = X.HUB.from; X.HUB.patrolT = 6; X.HUB.spawned = 0;
    for (const k in COGS) delete COGS[k];
    W.killY = -6;
    build();
    // where the team appears
    let start = [0, 0, 9];
    if (X.HUB.from != null) { const p = portals.find(q => q.i === X.HUB.from); if (p) { const v = p.padPos.clone().sub(p.g.position).normalize(); start = [p.padPos.x + v.x * 3.2, p.padPos.y, p.padPos.z + v.z * 3.2]; } X.HUB.from = null; }
    W.updaters.push((dt, a) => {
      const t = G.t;
      cogList.forEach(c => { if (!c.g) return; c.g.rotation.y += dt * 2; c.g.position.y = c.y + 0.9 + Math.sin(t * 3 + c.x) * 0.12;
        if (G.mode === 'play' && G.party.some(m => m.isPlayer && !m.dead && Math.hypot(m.pos.x - c.x, m.pos.z - c.z) < 1.3 + (m.form === 'hyde' ? 0.5 : 0) && Math.abs(m.pos.y - c.y) < 2.2)) collectCog(c); });
      portals.forEach(p => {
        p.swirl.rotation.z += dt * 1.5; p.ringM.rotation.z -= dt;
        const open = levelOpen(p.i);
        p.swirl.material.color.set(open ? (levelDone(p.i) ? 0x8aff9a : 0x7ad8ff) : 0x884444);
        const near = G.party.some(m => m.isPlayer && !m.dead && Math.hypot(m.pos.x - p.padPos.x, m.pos.z - p.padPos.z) < 1.5 && Math.abs(m.pos.y - p.padPos.y) < 1.5);
        if (near && !p.inside && G.mode === 'play') { p.inside = true; openPortal(p); }
        else if (!near) p.inside = false;
      });
      const cam = G.views[0].cam.position;
      labels.forEach(sp => { if (sp.userData.hidden) return; const d = sp.position.distanceTo(cam); sp.material.opacity = Math.max(0, Math.min(1, (d - 9) / 6)); sp.visible = sp.material.opacity > 0.02; });
      if (G.mode === 'play') {
        patrol(dt, a);
        for (const d of DISTRICTS) if (!save.hub.scenes[d.id] && Math.hypot(a.pos.x - d.x, a.pos.z - d.z) < d.r && a.onGround) { scene(d.id, d.lines); break; }
        runQueue();
      }
    });
    return {
      start,
      theme: { sky: '#8aa0d0', fog: '#a8a8c8', fogNear: 45, fogFar: 140, hemiSky: '#e8e0ff', hemiGround: '#5a4a3a', hemi: 0.85, sun: '#ffe2b8', sunI: 1.1 }
    };
  },
  onStart() {
    X.HUB.hud();
    if (!save.hub.seen) {
      save.hub.seen = true; G.persist();
      G.cine([
        { narr: 'London, 1899. Fog on the river, gas lamps on every corner, and somewhere out there, the Phantom\'s clockwork men are up to no good.' },
        { who: 'quatermain', text: 'Right. The whole city to ourselves. Where shall we start?' },
        { who: 'mina', text: 'There are glowing doorways all over town. Each one leads to a mission.' },
        { who: 'griffin', text: 'And I heard there are Golden Cogs hidden everywhere. On roofs, behind walls, in places only one of us can reach.' },
        { who: 'nemo', text: 'Then we search every street. And anyone in trouble, we help.' }
      ], () => G.toast(X.HUB.goal, 5));
    } else {
      const i = X.HUB.lastFrom;
      if (i != null && save.levels[i] && save.levels[i].done && i + 1 < X.LEVELS.length && !save.hub.scenes['next' + (i + 1)]) {
        scene('next' + (i + 1), [
          { who: 'quatermain', text: 'Back in London, and hardly a scratch on us. Well. A few scratches.' },
          { who: 'mina', text: `Our next mission, ${X.LEVELS[i + 1].name}, starts at ${PLACE[i + 1]}.` },
          { who: 'griffin', text: 'Or we could look for Golden Cogs first. I am only saying.' }
        ]);
      } else G.toast('London, 1899: explore, find Golden Cogs, or walk into a doorway for a mission.', 4);
    }
  }
};

/* =================================================================== */
function build() {
  const BRICK = ['#8a3a2a', '#7a4a3a', '#9a5a3a', '#6a5a50', '#a88a6a', '#5a4a5a', '#7a6a5a', '#b8a888'];
  const STONE = ['#c8bca8', '#b8ac98', '#d8ccb8', '#a8a090'];

  /* ---- the ground: cobbled city with a pond cut out of the gardens ---- */
  const PX1 = -58, PX2 = -28, PZ1 = 12, PZ2 = 40;
  ground(-76, -78, 46, PZ1, '#7a7a80', 'cobble');
  ground(-76, PZ2, 46, 76, '#7a7a80', 'cobble');
  ground(-76, PZ1, PX1, PZ2, '#7a7a80', 'cobble');
  ground(PX2, PZ1, 46, PZ2, '#7a7a80', 'cobble');
  // paving overlays
  const overlay = (x1, z1, x2, z2, color, kind) => { const b = W.box((x1 + x2) / 2, 0, (z1 + z2) / 2, Math.abs(x2 - x1), 0.03, Math.abs(z2 - z1), color, { solid: false, cast: false }); texTop(b.mesh, kind, color); };
  overlay(-14, -14, 14, 14, '#a8987e', 'tile');           // square
  overlay(-62, 5, -14, 60, '#5a8a3a', 'grass');           // gardens (around the pond)
  overlay(-5, -64, 5, -14, '#9a9aa0', 'slate');           // north avenue
  overlay(-5, 14, 5, 60, '#9a9aa0', 'slate');             // south avenue
  // river and pond water
  const water = (x1, z1, x2, z2, y) => X.BACKDROP.sheet(W, x1, z1, x2, z2, y, X.BACKDROP.waterMat('#5a8aaa'), 6);
  const river = water(46, -90, 140, 90, -1.6);
  const pond = water(PX1, PZ1, PX2, PZ2, -1.2);
  W.updaters.push(() => { const t = G.t; river.position.y = -1.6 + Math.sin(t) * 0.05; pond.position.y = -1.2 + Math.sin(t * 1.3) * 0.04; });
  // the far bank across the river: warehouses and wharves
  for (let z = -84; z < 84; z += 9) { const h = 6 + rng() * 12; X.BACKDROP.sceneBlock(W, 96 + rng() * 8, -2, z, 8, h + 2, 8, X.pick(BRICK), 'ashlar', 'slate', '#3a3a46'); }
  X.BACKDROP.sheet(W, 70, -90, 92, 90, -1.7, X.BACKDROP.surf('#6a6a72', 'cobble'), 1.5);
  for (let z = -80; z < 80; z += 16) { const g = new T.Group(); g.position.set(78 + rng() * 6, -1.6, z); g.rotation.y = rng() * PI; W.root.add(g); const hl = new T.Mesh(X.brickGeo(1.6, 0.7, 5), X.brickMats(X.pick(['#1a1a1a', '#6a3a1a', '#2a4a6a']))); hl.position.y = 0.2; g.add(hl); }

  /* ---- Gaslight Square: fountain, statue, golden lamps ---- */
  label('Gaslight Square', 0, 7.5, -13, 4.5);
  W.box(0, 0, 0, 7, 0.7, 7, '#c8bca8');                    // fountain basin
  W.box(0, 0.7, 0, 6, 0.05, 6, '#4a8ac8', { solid: false, kind: 'glass' });
  W.box(0, 0.7, 0, 3, 1.8, 3, '#d8ccb8');                  // pedestal (top 2.5)
  const statue = X.makeFig('quatermain'); statue.root.position.set(0, 2.5, 0); statue.root.scale.setScalar(1.15);
  statue.root.traverse(o => { if (o.isMesh) o.material = X.mat('#b8902a', 'shiny'); }); W.root.add(statue.root);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; W.deco(new T.CylinderGeometry(0.06, 0.12, 1.2, 6), '#bfe4ff', Math.cos(a) * 1.6, 1.3, Math.sin(a) * 1.6, 'glass'); }
  cog('fountain', 0, 4.6, 0, 'Atop the statue in Gaslight Square (a double jump and a bit of nerve)');
  W.addSolid(-0.7, 4.4, -0.7, 0.7, 4.6, 0.7, null);        // the statue's hat: stand on it
  // benches, flower carts, lamps around the square
  [[-10, -10, PI / 4], [10, -10, -PI / 4], [-10, 10, 3 * PI / 4], [10, 10, -3 * PI / 4]].forEach(([x, z, r]) => { prop('bench', x, z, r + PI); W.lampPost(x * 1.25, z * 1.25); });
  prop('flowerCart', -7, 11, 0); prop('newsStand', 8, -12, 0); prop('postbox', 12.5, 4, -PI / 2); prop('flowerCart', 11, -6, PI / 2);
  let lampsLeft = 6;
  const goldLamps = cog('lamps', 0, 0.2, -8.5, 'Smash all six golden lamps around Gaslight Square', { hidden: true });
  [[-6, -6], [6, -6], [-8, 0], [8, 0], [-6, 6], [6, 6]].forEach(([x, z]) => W.breakable('lamp', x, z, { color: '#ffcf3a', value: 200, onBreak: () => { lampsLeft--; if (lampsLeft > 0) G.toast(`Golden lamp smashed: ${6 - lampsLeft} / 6`, 1.6); else { goldLamps.spawn(true); scene('lamps', [{ narr: 'The last golden lamp shatters. Something small and shiny rolls out of the fountain.', cam: [0, 1.5, -8.5] }]); } } }));
  W.studRing(0, 0, 5, 20, 0, 10);

  /* ---- North: the Explorers' Club (mission 1) ---- */
  bld(-14, -78, 14, -66, 11, '#6a3a2a', { roof: '#3a2a2a' });
  for (let x = -12; x <= 12; x += 3) W.deco(new T.CylinderGeometry(0.35, 0.4, 6, 12), '#e8e0d0', x, 3, -65.4, 'plain');
  W.box(0, 6, -65.2, 28, 0.8, 1.2, '#e8e0d0', { solid: false });
  W.box(0, 0, -64.4, 18, 0.35, 1.6, '#d8ccb8');            // front step
  label("The Explorers' Club", 0, 8.2, -65, 6);
  portal(0, 0, -62.2, 0);
  W.banner(-8, 4, -65.3, '#1a3a6a', 0, 3); W.banner(8, 4, -65.3, '#1a3a6a', 0, 3);
  // club roof: build stairs up the side
  W.build(16.5, -60, () => { for (let i = 0; i < 8; i++) W.box(16.5, 0, -61.5 - i * 0.9 + 0, 2, 1.35 * (i + 1), 0.9, '#8a6a4a'); }, { value: 400 });
  W.box(15, 0, -68, 2, 10.8, 4, '#6a3a2a');                // landing next to the club wall
  cog('clubroof', 0, 11, -72, 'On the roof of the Explorers\' Club (build the stairs beside it)');
  W.studLine(-10, -72, 10, -72, 10, 11, 25);
  // north avenue shops
  row(-14, -64, -5, -40, 5, 8, BRICK); row(5, -64, 14, -40, 5, 8, BRICK);
  for (let z = -60; z <= -42; z += 6) { W.lampPost(-4.5, z); W.lampPost(4.5, z); }
  [[-4, -56], [4, -50], [-4, -46]].forEach(([x, z]) => W.breakable(X.pick(['crate', 'barrel']), x, z));
  prop('newsStand', -4.2, -52, PI / 2); prop('cart', 4, -58, -PI / 2);

  /* ---- North-west: the Museum of Curiosities (Quatermain opens the doors) ---- */
  row(-76, -78, -14, -66, 6, 10, BRICK);                   // back row
  row(-76, -66, -62, -5, 6, 9, BRICK);                     // west row (north half)
  hall(-54, -32, -24, -15, 8, '#d8ccb8', [-42, -36, 4.2], '#e8e0d0');
  texTop(W.box(-39, 0, -23.5, 28, 0.04, 15.5, '#e8e0d0', { solid: false, cast: false }).mesh, 'tile', '#e8e0d0');
  for (let x = -52; x <= -26; x += 3.25) W.deco(new T.CylinderGeometry(0.4, 0.45, 7, 12), '#efe6d6', x, 3.5, -13.8, 'plain');
  W.box(-39, 7, -13.8, 30, 1, 1.6, '#e8e0d0', { solid: false });
  const ped = new T.Shape(); ped.moveTo(-15, 0); ped.lineTo(15, 0); ped.lineTo(0, 2.6); ped.lineTo(-15, 0);
  const pm = new T.Mesh(new T.ExtrudeGeometry(ped, { depth: 1.4, bevelEnabled: false }), X.mat('#efe6d6', 'plain')); pm.position.set(-39, 8, -14.5); W.root.add(pm);
  label('Museum of Curiosities', -39, 12.5, -14, 6);
  W.box(-39, 0, -13, 14, 0.3, 2, '#d8ccb8');
  W.door('museum', -39, -15.4, 6, 4.2, { style: 'solid', color: '#6b4420', needs: 3 });
  [[-48, 6, -13.2], [-39, 9.4, -13.2], [-30, 6, -13.2]].forEach(([x, y, z]) => W.target(x, y, z, 'museum'));
  W.on('museum', () => scene('museumopen', [{ narr: 'Bullseye! With a grinding of old gears, the great doors of the museum swing open.', cam: [-39, 2.5, -16] }, { who: 'mina', text: 'After you, Allan. Mind the mummy.' }]));
  // inside: display cases, mummy, dinosaur bones
  ['case', 'case', 'statue', 'sarcophagus', 'urn', 'case', 'statue'].forEach((t, k) => W.breakable(t, -51 + k * 4, -29));
  [-50, -28].forEach(x => W.breakable('trophy', x, -20));
  prop('pedestalBust', -46, -24, 0); prop('globe', -32, -24, 0); prop('obelisk', -36, -29.5, 0); prop('catStatue', -42, -29.5, 0);
  for (let k = 0; k < 6; k++) W.deco(new T.TorusGeometry(1.3 - k * 0.12, 0.12, 6, 16, PI), '#efe6d0', -39, 0.4 + k * 0.05, -26 + k * 1.1, 'plain').rotation.y = PI / 2;
  W.deco(new T.SphereGeometry(0.7, 10, 8), '#efe6d0', -39, 2.2, -19.5);
  cog('museum', -39, 0, -24, 'Inside the Museum of Curiosities (Quatermain shoots the three targets on the front)');
  // the alley beside the museum: Hyde smashes in
  row(-20, -33, -14, -5, 6, 8, BRICK);
  W.box(-22, 0, -33, 4, 7, 1, '#6a5a50');                 // back of alley closed
  W.cracked(-22, 0, -15.5, 4, 4.5, 0.8, { color: '#8a8a96', value: 500 });
  W.box(-22, 4.5, -15.5, 4, 2.5, 0.8, '#6a5a50');
  prop('crate', -23, -26, 0); prop('barrels', -21, -30, 0); W.breakable('barrel', -23, -20);
  cog('alley', -22, 0, -28, 'Behind the cracked wall in the museum alley (Mr. Hyde)');
  W.studLine(-22, -18, -22, -31, 8, 0, 25);

  /* ---- Bookshop Lane: Nemo pulls the ladder down ---- */
  bld(-62, -64, -40, -42, 6, '#5a4a5a'); bld(-36, -64, -14, -42, 7, '#7a4a3a');
  label('Bookshop Lane', -38, 5, -40, 4);
  // pulling the ring drops a stack of steps against the wall
  W.ring(-25, 6.2, -41.6, null, { onPull: () => W.popIn(() => { for (let i = 0; i < 7; i++) W.box(-31 + i * 0.9, 0, -40.9, 0.9, (i + 1) * 1.0, 1.6, '#6a4420'); }) });
  cog('bookshop', -25, 7, -53, 'On the bookshop roof in Bookshop Lane (Nemo hooks the ring to drop the steps)');
  W.studLine(-33, -53, -17, -53, 8, 7, 25);
  for (let z = -62; z <= -44; z += 6) { prop(X.pick(['crate', 'barrels', 'sacks']), -38, z, 0); }
  W.breakable('shelf', -38, -48); W.breakable('cart', -38, -58);

  /* ---- Cross street (z -36) ---- */
  for (let x = -56; x <= 40; x += 8) W.lampPost(x, -38.6);

  /* ---- North-east: Polar Expedition Depot (mission 5) ---- */
  row(18, -78, 46, -64, 7, 10, BRICK);
  label('Polar Expedition Depot', 30, 6, -42, 5.5);
  [[14.5, -63, 0.6, 22], [45.5, -63, 0.6, 22]].forEach(([x, z1, w, d]) => W.box(x, 0, z1 + d / 2, w, 1.2, d, '#5a4a3a'));
  W.box(19, 0, -41.5, 10, 1.2, 0.6, '#5a4a3a'); W.box(41, 0, -41.5, 10, 1.2, 0.6, '#5a4a3a');
  // the balloon
  W.box(37, 0, -54, 3, 1.6, 3, '#8a5a2a');
  const env = W.deco(new T.SphereGeometry(3.4, 18, 14), '#c83a2a', 37, 8.5, -54, 'shiny'); env.scale.y = 1.25;
  W.deco(new T.SphereGeometry(3.42, 18, 14, 0, PI * 2, 1.2, 0.5), '#f0d060', 37, 8.5, -54, 'shiny').scale.y = 1.25;
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([dx, dz]) => W.deco(new T.CylinderGeometry(0.03, 0.03, 4.4, 4), '#3a2a1a', 37 + dx, 3.8, -54 + dz, 'plain'));
  cog('balloon', 37, 1.6, -54, 'In the basket of the expedition balloon');
  portal(4, 24, -54, PI / 2);
  ['ice', 'ice', 'crate', 'crate', 'barrel', 'crate'].forEach((t, k) => W.breakable(t, 30 + (k % 3) * 2.2, -60 + Math.floor(k / 3) * 2.2));
  prop('snowPile', 42, -60, 0); prop('iceCrystal', 43, -46, 0); prop('hayBale', 18, -46, 0); prop('drum', 20, -60, 0);
  // Hyde smashes the depot strongroom
  bld(38, -50, 45, -44, 4, '#5a5a66', { flat: true });
  W.cracked(41.5, 0, -43.6, 2.5, 2.8, 0.6, { color: '#8a8a96', value: 400 });
  W.box(41.5, 0, -47, 2.5, 0.05, 5, '#333', { solid: false });
  W.cut(40.2, -49.5, 42.8, -43.9, 0.05);
  cog('strongroom', 41.5, 0, -47, 'In the depot strongroom (Mr. Hyde smashes the cracked door)');

  /* ---- East road and the clock tower (three levers) ---- */
  bld(16, -27, 24, -19, 16, '#a88a6a', { roof: '#3a4a3a', flat: true });
  const face = W.deco(new T.CylinderGeometry(2.2, 2.2, 0.2, 24), '#f4f0e0', 20, 12.5, -18.85, 'plain'); face.rotation.x = PI / 2;
  const hand1 = W.deco(new T.BoxGeometry(0.15, 1.6, 0.1), '#1a1a1a', 20, 12.5, -18.7, 'plain'), hand2 = W.deco(new T.BoxGeometry(0.15, 1.1, 0.1), '#1a1a1a', 20, 12.5, -18.68, 'plain');
  W.updaters.push(dt => { hand1.rotation.z -= dt * 0.6; hand2.rotation.z -= dt * 0.05; hand1.position.y = 12.5; });
  W.deco(new T.ConeGeometry(4.5, 4, 4), '#3a4a3a', 20, 18, -23, 'plain').rotation.y = PI / 4;
  label("St. Gideon's Clock", 20, 7, -18, 4.5);
  W.lever(15, -17, 'clock'); W.lever(25, -17, 'clock'); W.lever(20, -28.5, 'clock');
  const clockCog = cog('clock', 20, 0, -16, "Pull all three levers around St. Gideon's Clock", { hidden: true });
  W.on('clock', () => { clockCog.spawn(true); G.shake = 0.4; scene('clock', [{ narr: 'BONG! BONG! BONG! St. Gideon\'s Clock chimes, and a little door opens at its base.', cam: [20, 4, -18] }]); }, 3);
  for (let x = 16; x <= 44; x += 7) { W.lampPost(x, -5.5); W.lampPost(x, 5.5); }
  prop('cafeTable', 30, -7, 0); prop('cafeTable', 33, -7.5, 0); prop('postbox', 26, 6.5, PI);

  /* ---- Burning warehouse (Dorian walks through the fire) ---- */
  hall(28, -32, 45, -12, 6, '#6a4a3a', [34, 39, 4], '#5a4a3a');
  label('Burning Warehouse!', 36.5, 7.5, -11, 4.5, '#ff7a3a');
  W.flame(34, -13.4, 39, -9.5, { id: 'warehouse', back: [36.5, -7] });
  W.lever(41, -28, 'warehouse');
  ['crate', 'crate', 'barrel', 'crate', 'barrel', 'gearbox'].forEach((t, k) => W.breakable(t, 31 + k * 2.4, -29));
  W.box(32, 0, -20, 2.4, 1.6, 2.4, '#8a5a2a');
  cog('warehouse', 32, 1.6, -20, 'Inside the burning warehouse (Dorian Gray walks through fire, then pulls the lever)');
  W.on('warehouse', () => scene('fireout', [{ narr: 'The sprinklers hiss and splutter. The fire is out!', cam: [36.5, 2, -12] }, { who: 'griffin', text: 'Well done. Now nobody mention that I suggested toasting crumpets on it.' }]));

  /* ---- The bridge to Ravens' Island (build it, then Griffin sneaks past the Watcher Eye) ---- */
  W.box(48, -0.6, 0, 4, 0.6, 6, '#8a6a4a'); W.box(56, -0.6, 0, 4, 0.6, 6, '#8a6a4a');
  [-2.8, 2.8].forEach(dz => { W.box(48, 0, dz, 4, 0.8, 0.2, '#5a3a1a', { solid: false }); W.box(56, 0, dz, 4, 0.8, 0.2, '#5a3a1a', { solid: false }); });
  W.build(44, 2.5, () => { W.box(52, -0.6, 0, 4, 0.6, 6, '#a07a4a'); }, { value: 300 });
  label("Ravens' Island", 63, 5, -9, 4);
  ground(58, -10, 68, 10, '#6a7a5a', 'grass');
  W.tree(60, -7); W.tree(66, -6); W.tree(66, 7); W.tree(60, 7, 0, 'pine');
  W.box(64.5, 0, 1.5, 2, 0.4, 2, '#c8bca8');
  W.eye(63, 0, 3.4, { back: [59.5, 0] });
  cog('island', 64.5, 0.4, 1.5, "On Ravens' Island, watched by a Watcher Eye (build the bridge, then the Invisible Man)");

  /* ---- South-east: the rooftop run ---- */
  row(14, 5, 16, 33, 3, 3, BRICK);
  bld(16, 10, 24, 30, 3.5, '#8a3a2a'); bld(26, 10, 32, 30, 5, '#6a5a50'); bld(34, 10, 40, 30, 6.5, '#9a5a3a'); bld(42, 16, 46, 24, 10.6, '#5a4a5a', { flat: true });
  W.build(20, 6.5, () => { for (let i = 0; i < 5; i++) W.box(20, 0, 5.6 + i * 0.9, 2, 0.7 * (i + 1), 0.9, '#d0a040'); }, { value: 300 });
  W.studLine(18, 20, 39, 20, 18, 6.5, 10); W.studLine(18, 14, 38, 14, 10, 3.5, 10);
  cog('roof', 37, 6.5, 26, 'At the end of the rooftop run (build the steps, then jump roof to roof)');
  cog('tower', 44, 10.6, 20, 'On top of the tall chimney tower (only Tom Sawyer can Super Jump that high)');
  W.hintIcon(44, 12.8, 20, 'tom');
  label('Rooftop Run', 20, 6.5, 8, 3.5);

  /* ---- The docks and the Nautilus (mission 2) ---- */
  label('Thames Docks', 30, 5, 36, 4.5);
  bld(16, 44, 32, 60, 7, '#6a5a50'); row(32, 60, 46, 76, 6, 8, BRICK); row(14, 60, 32, 76, 6, 9, BRICK);
  W.box(50, -0.6, 31, 8, 0.6, 4, '#8a6a4a');               // pier
  for (let x = 47; x <= 53; x += 3) [-2.2, 2.2].forEach(dz => W.deco(new T.CylinderGeometry(0.2, 0.2, 2.5, 8), '#4a3a2a', x, -1.2, 31 + dz, 'plain'));
  // the submarine
  const hull = W.deco(new T.CapsuleGeometry ? new T.CapsuleGeometry(3, 26, 8, 16) : new T.CylinderGeometry(3, 3, 30, 16), '#3a4a4a', 60, -1.4, 34, 'shiny'); hull.rotation.x = PI / 2;
  ground(57, 22, 63, 46, '#4a5a5a', 'metal', 1.0);
  W.box(55.5, 0, 31, 3, 0.5, 3, '#5a5a5a');                 // gangplank up to the deck
  W.box(60, 1, 40, 3, 3.2, 4, '#3a4a4a');                  // conning tower
  W.deco(new T.CylinderGeometry(0.1, 0.1, 2.5, 6), '#2a2a2a', 60, 5.4, 41, 'shiny');
  for (let k = 0; k < 4; k++) W.deco(new T.ConeGeometry(0.4, 1.4, 6), '#c8a040', 60, 1.6, 23.5 + k * 0.5, 'shiny').rotation.x = -PI / 2;
  label('The Nautilus', 60, 7.5, 34, 4);
  portal(3, 60, 30, PI, 1.0);
  W.build(61.8, 44.5, () => { [2.0, 3.0, 4.1].forEach((h, k) => W.box(60, 0, 44.6 - k * 0.9, 1.6, h, 0.9, '#5a5a5a')); }, { value: 250, y: 1 });
  cog('nautilus', 60, 4.2, 40, 'On top of the Nautilus conning tower (build the steps on deck)');
  // the crane and the sailor in a cage (Nemo)
  W.box(40, 0, 44, 1.2, 8, 1.2, '#2a2a2a'); W.box(43, 8, 44, 8, 0.8, 0.8, '#2a2a2a');
  W.deco(new T.CylinderGeometry(0.03, 0.03, 3, 4), '#1a1a1a', 46.5, 6.5, 44, 'plain');
  const hanging = new T.Group(); hanging.position.set(46.5, 3.5, 44); W.root.add(hanging);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, bar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.2, 6), X.mat('#3a3a3a', 'shiny')); bar.position.set(Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8); hanging.add(bar); }
  const sailor = citizen('sailor', 'sailor', 46.5, 2.4, 44, -PI / 2, 'Help! Get me down!');
  const sailorCog = cog('sailor', 42, 0, 47, 'Rescue the sailor hanging from the dock crane (Nemo hooks the ring)', { hidden: true });
  W.ring(40, 5, 44.8, null, { onPull: () => {
    W.root.remove(hanging); sailor.n.pos.set(44, 0, 46.5); sailor.bubble.position.set(44, 3.1, 46.5);
    W.breakable('cage', 44, 46.5, { value: 300, onBreak: () => { sailor.free(); sailorCog.spawn(true); scene('sailor', [{ who: 'sailor', text: 'Thank you kindly! I was up there since breakfast.' }, { who: 'sailor', text: 'Here, I fished this out of the river. Looks valuable.' }, { who: 'nemo', text: 'Stay off the cranes, sailor. Leave the climbing to us.' }]); } });
    G.toast('The crane swings the cage onto the dock. Smash it open!', 2.5);
  } });
  for (let k = 0; k < 8; k++) W.breakable(X.pick(['crate', 'barrel', 'crate']), 18 + k * 3, 40 + (k % 2) * 2);
  prop('anchor', 44, 36, PI / 2); prop('ropeCoil', 44, 40, 0); prop('lobsterPots', 36, 38, 0); prop('mooring', 45.3, 28, 0); prop('mooring', 45.3, 50, 0); prop('lifebuoy' in (X.PROPS || {}) ? 'lifebuoy' : 'crate', 20, 42, 0);
  for (let z = 10; z <= 56; z += 7) prop('mooring', 45.4, z, 0);

  /* ---- South: Gaslight Station (mission 3, the train to Paris) ---- */
  hall(-14, 60, 14, 76, 9, '#9a5a3a', null, '#7a7a80');
  W.cut(-6, 59, 6, 62, 0.05);
  W.box(0, 5, 60.4, 12, 4, 0.8, '#9a5a3a');
  const arch = W.deco(new T.CylinderGeometry(6, 6, 0.9, 24, 1, false, 0, PI), '#cfe8ff', 0, 9, 60.4, 'glass'); arch.rotation.z = PI / 2; arch.rotation.y = PI / 2;
  label('Gaslight Station', 0, 12, 60, 5.5);
  label('Boat Train to Paris', 0, 4.2, 59.6, 3.2, '#7ad8ff');
  // the train inside
  W.box(0, 0, 70, 26, 0.3, 3.6, '#4a4a4a');
  [[-8, '#2a2a2a', 3], [-1, '#6a1a1a', 2.6], [6, '#6a1a1a', 2.6]].forEach(([x, c, h]) => W.box(x, 0.3, 70, 6, h, 3, c));
  W.deco(new T.CylinderGeometry(1.1, 1.1, 5, 14), '#2a2a2a', -8, 2.2, 70, 'shiny').rotation.z = PI / 2;
  W.deco(new T.CylinderGeometry(0.4, 0.5, 1.4, 10), '#1a1a1a', -10, 4.3, 70, 'shiny');
  for (let k = 0; k < 3; k++) W.box(-10 + k * 1.2, 0, 66.5, 1, 1 + k * 0.9, 1, '#8a5a2a');
  cog('train', 6, 2.9, 70, 'On the roof of the boat train inside Gaslight Station');
  portal(2, 0, 52, 0);
  [[-6, 54], [6, 54]].forEach(([x, z]) => prop('bench', x, z, 0));
  for (let k = 0; k < 5; k++) W.breakable(X.pick(['crate', 'barrel', 'cart']), -11 + k * 5, 64);
  row(-62, 60, -14, 76, 6, 9, BRICK);
  for (let z = 18; z <= 48; z += 6) { W.lampPost(-4.5, z); W.lampPost(4.5, z); }
  row(5, 14, 14, 30, 4, 6, BRICK); row(-14, 44, -5, 60, 5, 7, BRICK); row(5, 44, 14, 60, 5, 7, BRICK);
  prop('newsStand', 4.2, 36, -PI / 2); prop('flowerCart', -4, 40, PI / 2);

  /* ---- West: Mayfair and the house of Dorian Gray (mission 4) ---- */
  bld(-76, -14, -62, 14, 9, '#5a5060', { roof: '#2a2a3a' });
  for (let z = -10; z <= 10; z += 4) W.deco(new T.CylinderGeometry(0.35, 0.4, 6, 12), '#efe6d6', -61.4, 3, z, 'plain');
  label('Gray House, Mayfair', -61, 8, 0, 5);
  portal(1, -58.5, 0, PI / 2);
  W.box(-56, 0, -4.5, 0.4, 1.6, 0.4, '#1a1a1a', { solid: false }); W.box(-56, 0, 4.5, 0.4, 1.6, 0.4, '#1a1a1a', { solid: false });
  row(-40, 5, -14, 10, 5, 6, ['#d8ccb8', '#c8bca8']);
  for (let x = -54; x <= -18; x += 8) { W.lampPost(x, -4.5); W.lampPost(x, 4.5); }
  prop('planter', -50, -4.4, 0); prop('planter', -34, -4.4, 0); prop('cart', -44, 3.5, PI / 2);
  // a lady locked in the gardener's cage among the roses
  const lady = citizen('lady', 'messenger', -48, 0, 8, 0, 'Locked in! Help!');
  W.breakable('cage', -48, 8, { value: 300, onBreak: () => { lady.free(); ladyCog.spawn(true); scene('lady', [{ who: 'messenger', text: "Thank goodness! I came to London looking for the League, and the Phantom's men locked me in a gardener's cage." }, { who: 'messenger', text: 'Please, take this. I found it in the roses.' }, { who: 'quatermain', text: 'The Ministry does turn up in the oddest places.' }]); } });
  const ladyCog = cog('lady', -45, 0, 8, 'Free the gentleman locked in the cage on Mayfair Row', { hidden: true });
  for (let x = -60; x <= -36; x += 3) prop('bush', x, 9.3, 0);

  /* ---- South-west: Kingsmere Gardens (pond, bandstand, hedge maze) ---- */
  label('Kingsmere Gardens', -43, 4.5, 6.5, 5);
  // pond rim and the island (only Mina can glide that far)
  [[PX1 - 0.3, PZ1, PX1 - 0.3, PZ2], [PX2 + 0.3, PZ1, PX2 + 0.3, PZ2]].forEach(([x]) => W.box(x, 0, (PZ1 + PZ2) / 2, 0.6, 0.35, PZ2 - PZ1 + 1.2, '#c8bca8'));
  [PZ1 - 0.3, PZ2 + 0.3].forEach(z => W.box((PX1 + PX2) / 2, 0, z, PX2 - PX1, 0.35, 0.6, '#c8bca8'));
  W.box(-43, -3, 26, 4, 3, 4, '#6a8a4a');
  W.tree(-43.8, 25, 0); prop('bench', -42, 27.2, PI);
  cog('pond', -42, 0, 25, 'On the little island in the Kingsmere pond (Mina glides across: hold Jump)');
  W.hintIcon(-43, 3.5, 26, 'mina');
  W.deco(new T.BoxGeometry(1.4, 0.2, 0.6), '#f4f4f4', -35, -1.05, 20, 'plain'); // a toy boat
  W.deco(new T.ConeGeometry(0.4, 0.9, 3), '#d01a1a', -35, -0.5, 20, 'plain');
  // bandstand: bounce pad to its roof
  W.box(-22, 0, 48, 7, 0.8, 7, '#e8e0d0');
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; W.deco(new T.CylinderGeometry(0.12, 0.12, 3.4, 8), '#2a5a3a', -22 + Math.cos(a) * 3, 2.5, 48 + Math.sin(a) * 3, 'shiny'); }
  W.box(-22, 4.2, 48, 7.4, 0.3, 7.4, '#2a5a3a');
  W.deco(new T.ConeGeometry(4.5, 2, 8), '#2a5a3a', -22, 5.5, 48, 'shiny');
  W.addSolid(-23, 4.5, 47, -21, 6.6, 49, null);
  cog('bandstand', -22, 6.6, 48, 'On top of the bandstand in Kingsmere Gardens (bounce up from the drum pad)');
  W.bounce(-17, 48, { power: 19 });
  // hedge maze, cog in the middle
  const maze = [
    '#####.#####',
    '#.........#',
    '#.#######.#',
    '#.#...#...#',
    '#.#.#.#.###',
    '#...#C#...#',
    '#####.###.#',
    '#.........#',
    '###########'];
  const mx0 = -62, mz0 = 44, cell = 1.9;
  maze.forEach((r, j) => [...r].forEach((ch, i) => {
    const x = mx0 + i * cell + cell / 2, z = mz0 + j * cell + cell / 2;
    if (ch === '#') W.box(x, 0, z, cell, 1.9, cell, j % 2 ? '#2f6a2a' : '#2a6026');
    if (ch === 'C') cog('maze', x, 0, z, 'In the middle of the Kingsmere hedge maze');
    if (ch === '.' && rng() < 0.15) W.stud(x, 0.5, z, 25);
  }));
  label('Hedge Maze', mx0 + 10.5, 3.6, mz0 - 1, 3.2);
  [[-58, 8], [-30, 8], [-16, 20], [-16, 34], [-36, 52], [-26, 58], [-16, 58]].forEach(([x, z]) => W.tree(x, z));
  [[-60, 42], [-20, 40], [-18, 28]].forEach(([x, z]) => prop('planter', x, z, 0));
  prop('bench', -20, 34, -PI / 2); prop('bench', -20, 22, -PI / 2);

  /* ---- clockwork patrols to start ---- */
  [[-30, -2, 'constable'], [-34, 1, 'constable'], [30, 2, 'constable'], [0, -30, 'constable'], [2, -32, 'rifleman'], [26, 38, 'constable'], [30, -48, 'constable']].forEach(([x, z, t]) => W.enemy(t, x, z));
  // a couple of passers-by and the League's contact
  W.npc('m', 3, 0, -60.5, 0, { key: 'm' });
  label('M', 3, 3, -60.5, 1.2);
  W.npc('sailor', 52, 0, 31, -PI / 2, { key: 'docker' });

  /* ---- outer walls so nobody walks off the map (except into the river) ---- */
  W.box(-77, 0, 0, 1, 14, 156, '#3a3a46', { cast: false });
  W.box(-15, 0, -79, 124, 14, 1, '#3a3a46', { cast: false });
  W.box(-15, 0, 77, 124, 14, 1, '#3a3a46', { cast: false });
  // the rest of London beyond the walls, and ground under everything so there is never empty colour
  X.BACKDROP.sheet(W, -260, -260, 260, 260, -2.6, X.BACKDROP.surf('#5a5a62', 'cobble'), 1.5);
  for (let z = -84; z <= 84; z += 8) X.BACKDROP.sceneBlock(W, -82 - rng() * 4, 0, z, 7, 12 + rng() * 10, 7.5, X.pick(BRICK), 'ashlar', 'slate', '#3a3a46');
  for (let x = -84; x <= 44; x += 8) { X.BACKDROP.sceneBlock(W, x, 0, -84 - rng() * 4, 7.5, 12 + rng() * 10, 7, X.pick(BRICK), 'ashlar', 'slate', '#3a3a46'); X.BACKDROP.sceneBlock(W, x, 0, 84 + rng() * 4, 7.5, 12 + rng() * 10, 7, X.pick(BRICK), 'ashlar', 'slate', '#3a3a46'); }
  // every plain block gets a texture (hedges look leafy, stone looks like stone)
  X.BACKDROP.retexAll(W, () => ({ floor: 'cobble', wall: 'ashlar' }));
  X.BACKDROP.animate(W);
}

})(window.XB);
