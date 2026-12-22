/* Bethlehem Bricks: the Holy Land, an open world to explore between story chapters.
   Four hub towns you can roam freely, like the planets of the big brick games: Nazareth, Bethlehem, Jerusalem and
   Galilee. Each has glowing doorways into its story chapters, a caravan post to travel to the other towns,
   town folk with side quests (many of them parables Jesus told), and Golden Stars hidden behind every hero's power,
   up on rooftops and cliff tops, past cracked walls, across water and at the end of quests.
   New towns open up as the story goes on. Studs found in town go straight to the bank. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI, $ = X.$;
let W, G, save;

/* ---------------- the towns ---------------- */
// which story chapters start from which town
const CHAPTER_TOWN = ['nazareth', 'bethlehem', 'bethlehem', 'jerusalem', 'galilee', 'galilee', 'jerusalem', 'jerusalem'];
const TOWNS = {
  nazareth:  { name: 'Nazareth', place: 'a hill town in Galilee', opens: () => true, stars: 6, mix: 'village' },
  bethlehem: { name: 'Bethlehem', place: 'the town of King David', opens: () => done(0), lock: 'Finish "The Angel Comes to Mary" to travel to Bethlehem.', stars: 6, mix: 'village' },
  jerusalem: { name: 'Jerusalem', place: 'the holy city', opens: () => done(2), lock: 'Finish "The Star in the East" to travel to Jerusalem.', stars: 7, mix: 'city' },
  galilee:   { name: 'Capernaum by the Sea of Galilee', place: 'a fishing town on the lake', opens: () => done(3), lock: 'Finish chapter 4 to travel to the Sea of Galilee.', stars: 6, mix: 'shore' }
};
const TOWN_ORDER = ['nazareth', 'bethlehem', 'jerusalem', 'galilee'];
function done(i) { save = save || X.G.save; return !!(save && save.levels[i] && save.levels[i].done); }
function open(i) { return i < (save.unlocked || 1); }

/* ---------------- floating signs ---------------- */
function label(text, x, y, z, size, color, sub) {
  const c = document.createElement('canvas'); c.width = 512; c.height = sub ? 160 : 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(26,20,44,0.82)'; g.beginPath(); if (g.roundRect) g.roundRect(6, 10, 500, c.height - 20, 24); else g.rect(6, 10, 500, c.height - 20); g.fill();
  g.strokeStyle = color || '#e8c860'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#fff6dc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 46; g.font = `bold ${fs}px Georgia, serif`; while (g.measureText(text).width > 470 && fs > 18) { fs -= 2; g.font = `bold ${fs}px Georgia, serif`; }
  g.fillText(text, 256, sub ? 60 : 64);
  if (sub) { g.fillStyle = '#e8d8a8'; g.font = `26px Georgia, serif`; g.fillText(sub, 256, 112); }
  const tex = new T.CanvasTexture(c); tex.anisotropy = 4;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  sp.position.set(x, y, z); const s = size || 4; sp.scale.set(s, s * c.height / 512, 1); W.root.add(sp);
  return sp;
}

/* ---------------- Golden Stars ---------------- */
let stars = [], town = 'nazareth';
const STAR_GEO = (() => {
  const sh = new T.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, r = i % 2 ? 0.2 : 0.48; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); }
  const g = new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }); g.center(); return g;
})();
const HALO = X.canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,230,140,0.9)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
function starMesh(ghost) {
  const g = new T.Group();
  const m = new T.Mesh(STAR_GEO, new T.MeshPhongMaterial({ color: 0xffd040, emissive: 0x6a4a00, shininess: 100, specular: 0xffffff, transparent: !!ghost, opacity: ghost ? 0.3 : 1 }));
  m.castShadow = !ghost; g.add(m);
  if (!ghost) { const h = new T.Sprite(new T.SpriteMaterial({ map: HALO, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); h.scale.set(2.2, 2.2, 1); g.add(h); }
  return g;
}
function starKey(id) { return town + ':' + id; }
// a Golden Star at x,y,z (y = the floor it floats over). o.hidden: it appears when the returned star's spawn() is called
function star(id, x, y, z, desc, o) {
  o = o || {};
  const s = { key: starKey(id), x, y, z, desc, g: null, got: !!save.hub.stars[starKey(id)] };
  s.spawn = () => {
    if (s.g) return;
    s.g = starMesh(s.got); s.g.position.set(x, y + 1.0, z); W.root.add(s.g);
    if (o.hidden && !s.got) { W.sparkle(s.g.position, 0xffe080, 20); X.sfx('chime'); }
  };
  if (!o.hidden || s.got) s.spawn();
  stars.push(s); return s;
}
function townStars(t) { return Object.keys(save.hub.stars).filter(k => k.startsWith(t + ':')).length; }
function allStars() { return Object.keys(save.hub.stars).length; }
function totalStars() { return TOWN_ORDER.reduce((n, t) => n + TOWNS[t].stars, 0); }
function getStar(s) {
  s.got = true; save.hub.stars[s.key] = true; G.persist();
  W.sparkle(s.g.position, 0xffe080, 26); X.sfx('artifact');
  W.root.remove(s.g); s.g = null;
  W.studBurst(new T.Vector3(s.x, s.y + 1, s.z), 1000);
  G.message(`<b>Golden Star!</b> ${s.desc}<br>${townStars(town)} / ${TOWNS[town].stars} in ${TOWNS[town].name} &middot; ${allStars()} / ${totalStars()} in all`, 4);
  X.HUB.hud();
}

/* ---------------- doorways into the story, and the caravan post ---------------- */
let pads = [];
// a stone archway with a glowing swirl. Faces +z when rot = 0 (rot in quarter turns only, so the pillars stay square)
function portal(i, x, z, rot, y) {
  y = y || 0;
  const L = X.LEVELS[i];
  const fx = Math.round(Math.sin(rot)), fz = Math.round(Math.cos(rot));
  const ax = fz, az = -fx; // along the arch
  const stone = '#d8c8a4';
  [-1, 1].forEach(k => W.box(x + ax * k * 1.7, y, z + az * k * 1.7, 0.8, 3.6, 0.8, stone));
  W.box(x, y + 3.6, z, Math.abs(ax) * 4.3 + 0.8 * Math.abs(fx), 0.7, Math.abs(az) * 4.3 + 0.8 * Math.abs(fz), '#c8b48a', { solid: false });
  const sw = new T.Mesh(new T.CircleGeometry(1.35, 32), new T.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.7, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false }));
  sw.position.set(x, y + 1.8, z); sw.rotation.y = rot; sw.scale.y = 1.25; W.root.add(sw);
  const padPos = new T.Vector3(x + fx * 1.6, y, z + fz * 1.6);
  const ring = new T.Mesh(new T.TorusGeometry(1.1, 0.07, 8, 28), X.mat('#7ad8ff', 'glow')); ring.rotation.x = PI / 2; ring.position.copy(padPos).y += 0.08; W.root.add(ring);
  label(`Chapter ${i + 1}`, x + fx * 0.3, y + 5.2, z + fz * 0.3, 4.2, '#e8c860', L.name);
  const p = { kind: 'story', i, pos: padPos, fx, fz, sw, ring, inside: false };
  pads.push(p); return p;
}
function caravan(x, z, rot, y) {
  y = y || 0;
  const fx = Math.round(Math.sin(rot)), fz = Math.round(Math.cos(rot));
  W.box(x, y, z, 0.3, 2.6, 0.3, '#7a5228');
  const sign = W.deco(new T.BoxGeometry(1.8, 0.5, 0.08), '#a87a48', x, y + 2.2, z); sign.rotation.y = rot + 0.3;
  const sign2 = W.deco(new T.BoxGeometry(1.5, 0.45, 0.08), '#a87a48', x, y + 1.6, z); sign2.rotation.y = rot - 0.5;
  W.animal('camel', x - fz * 2.2 + fx * 0.5, z + fx * 2.2 + fz * 0.5, { rot: rot + PI / 2, y });
  W.rugMat && W.rugMat(x + fx * 1.8, z + fz * 1.8, 2.2, 2.2, '#b8483a', y + 0.03);
  const padPos = new T.Vector3(x + fx * 1.8, y, z + fz * 1.8);
  const ring = new T.Mesh(new T.TorusGeometry(1.0, 0.07, 8, 28), X.mat('#ffd060', 'glow')); ring.rotation.x = PI / 2; ring.position.copy(padPos).y += 0.1; W.root.add(ring);
  label('Caravan Post', x, y + 3.6, z, 3.4, '#ffd060', 'Travel to another town');
  const p = { kind: 'travel', pos: padPos, fx, fz, ring, inside: false };
  pads.push(p); return p;
}
function menu(title, body, buttons) {
  $('porTitle').innerHTML = title;
  $('porBody').innerHTML = body;
  const row = $('porBtns'); row.innerHTML = '';
  buttons.forEach(b => {
    const el = document.createElement('button'); el.className = 'btn' + (b.alt ? ' alt' : '') + (b.sm ? ' sm' : ''); el.innerHTML = b.text;
    if (b.disabled) el.disabled = true;
    el.onclick = () => { X.audio.init(); X.sfx('switch'); b.fn(); };
    row.appendChild(el);
  });
  G.mode = 'menu'; G.showScreen('portal'); G.menuFocusFirst();
}
function stay() { G.showScreen(null); G.mode = 'play'; }
function openStory(p) {
  const L = X.LEVELS[p.i], ok = open(p.i), fin = done(p.i);
  const body = `<p><b>${L.place || ''}</b></p><p>${ok ? (L.goal || '') : 'This chapter opens once you finish the one before it.'}</p>` +
    (fin ? `<p>&#10004; Finished. Treasures: ${(save.levels[p.i].arts || []).map(a => a ? '&#10022;' : '&middot;').join(' ')}</p>` : '');
  menu(`Chapter ${p.i + 1}: ${L.name}`, body, ok ? [
    { text: fin ? 'Play the Story Again' : 'Play the Story', fn: () => { X.HUB.from = p.i; G.startLevel(p.i, false); } },
    ...(fin ? [{ text: 'Free Play', alt: true, fn: () => { X.HUB.from = p.i; G.startLevel(p.i, true); } }] : []),
    { text: 'Stay in Town', alt: true, fn: stay }
  ] : [{ text: 'Stay in Town', fn: stay }]);
}
function openTravel() {
  const list = TOWN_ORDER.map(t => {
    const ok = TOWNS[t].opens();
    return { text: `${TOWNS[t].name}${t === town ? ' (here)' : ''}<br><small>${ok ? `&#9733; ${townStars(t)} / ${TOWNS[t].stars}` : '&#128274; ' + TOWNS[t].lock}</small>`, disabled: !ok || t === town, fn: () => X.HUB.go(t, 'caravan') };
  });
  menu('The Caravan Post', '<p>Where would you like to go? Each town has story chapters to play, people to help and Golden Stars to find.</p>', list.concat([{ text: 'Stay Here', alt: true, fn: stay }]));
}
function updatePads(dt) {
  const ps = G.players();
  const t = G.t;
  pads.forEach(p => {
    if (p.sw) { const ok = open(p.i); p.sw.material.color.set(ok ? (done(p.i) ? 0x9affaa : 0x7ad8ff) : 0x885050); p.sw.rotation.z = t * 0.8; p.sw.material.opacity = 0.55 + Math.sin(t * 2) * 0.15; }
    p.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    const near = ps.some(a => !a.dead && Math.hypot(a.pos.x - p.pos.x, a.pos.z - p.pos.z) < 1.2 && Math.abs(a.pos.y - p.pos.y) < 1.5);
    if (near && !p.inside && G.mode === 'play') { p.inside = true; if (p.kind === 'story') openStory(p); else openTravel(); }
    if (!near) p.inside = false;
  });
  stars.forEach(s => {
    if (!s.g) return;
    s.g.rotation.y += dt * 2; s.g.position.y = s.y + 1.0 + Math.sin(t * 2.5 + s.x) * 0.12;
    if (s.got) return;
    if (ps.some(a => !a.dead && Math.hypot(a.pos.x - s.x, a.pos.z - s.z) < 1.1 && Math.abs(a.pos.y - s.y) < 1.8)) getStar(s);
  });
}

/* ---------------- town folk and quests ---------------- */
// someone to talk to: walk up and they say their lines (once each visit, then a short reminder)
let folk = [];
function person(id, x, y, z, yaw, lines, o) {
  o = o || {};
  const n = W.npc(id, x, y, z, yaw, { key: 'hub' + folk.length });
  const f = { n, x, y, z, lines, said: false, cool: 0, after: o.after, quest: o.quest };
  folk.push(f); return f;
}
function updateFolk(dt) {
  const a = G.activeActor(); if (!a || G.mode !== 'play') return;
  folk.forEach(f => {
    f.cool -= dt;
    const d = Math.hypot(a.pos.x - f.x, a.pos.z - f.z);
    if (d < 4) f.n.f.root.rotation.y = Math.atan2(a.pos.x - f.x, a.pos.z - f.z);
    if (d < 2.0 && Math.abs(a.pos.y - f.y) < 1.6 && f.cool <= 0) {
      f.cool = 9;
      const lines = typeof f.lines === 'function' ? f.lines() : f.lines;
      if (!lines) return;
      if (Array.isArray(lines)) G.cine(lines.map(l => Object.assign({}, l)), () => { if (f.after) f.after(); });
      else G.message(lines, 4);
    }
  });
}
// a quest: find n things. Picking them all up spawns a star (and the giver says thank you)
function questFind(id, kind, spots, giver, st, o) {
  o = o || {};
  const key = starKey(id);
  const gotStar = () => !!save.hub.stars[key];
  let found = 0;
  const q = { id, total: spots.length, found: () => found, done: false };
  if (gotStar()) q.done = true;
  else spots.forEach((p, k) => W.collect(kind, p[0], p[1], 'q_' + id, { y: p[2] || 0, value: 100, wander: o.wander, who: o.who,
    onGet: () => { found++; G.message(`${o.noun || 'Found one'}: <b>${found} / ${spots.length}</b>`, 2); if (found >= spots.length) { q.done = true; st.spawn(); X.sfx('win'); if (o.thanks) G.message(o.thanks, 4); } } }));
  return q;
}

/* ---------------- shared land helpers ---------------- */
const rnd = X.rnd;
function land(x1, z1, x2, z2, top, color, side) { return W.cliff(x1, z1, x2, z2, top, color, { side: side || '#a08a68' }); }
function houseRow(x1, z, x2, d, y, colors, face, o) {
  o = o || {};
  let x = x1;
  while (x < x2 - 2) {
    const w = Math.min(x2 - x, 3.5 + Math.floor(rnd(0, 3))), h = o.h ? o.h : 2.6 + Math.floor(rnd(0, 3)) * 0.6;
    W.house(x + w / 2, z, w - 0.2, d, h, X.pick(colors), { y, face, awning: rnd(0, 1) < 0.25 ? X.pick(['#c84a3a', '#3a6ab8', '#e8c040', '#5a9a4a']) : null, lit: o.lit });
    x += w;
  }
}
const SANDS = ['#d8c09a', '#c8aa80', '#e0cca8', '#c8b090'];

/* ---------------- town life: people strolling about, animals (donkeys and camels can be ridden) ---------------- */
function townLife(folk, animals) {
  if (!W.stroll) return;
  folk.forEach(([id, x, y, z, r]) => W.stroll(id, x, y, z, r));
  animals.forEach(([kind, x, y, z, w]) => W.animal(kind, x, z, { y, wander: w, rot: rnd(0, PI * 2), fly: kind === 'dove' }));
}

/* ================= NAZARETH: a hill town on three terraces ================= */
function buildNazareth() {
  const G1 = '#cbb68e', G2 = '#c2ad84', GRN = '#8aa860', ROAD = '#b8a070';
  W.valley(-160, 160, 160, -160, -13, '#8a9a62');
  W.ringScenery(0, -5, 95, 90, { y: -10 });
  // the main square, and the lower town around it
  land(-40, -18, 40, 30, 0, G1);
  // the south end: an open edge over the valley, with a lookout
  land(-12, 30, 12, 40, 0, G2);
  // west: the olive grove, a little lower, green
  land(-75, -30, -40, 30, -1.5, GRN, '#7a8a52');
  W.steps(-40.5, 2, -46, 2, 0, -1.5, 3, ROAD);
  // east: the carpenters' quarter, up a step
  land(40, -18, 76, 26, 1.2, G2);
  W.steps(34.5, 6, 40.2, 6, 0, 1.2, 3, ROAD);
  // north: the market terrace (y 3) and the upper terrace with Mary's house (y 6)
  land(-40, -46, 40, -18, 3, G1);
  W.steps(-3, -11.5, -3, -18.2, 0, 3, 4, ROAD);
  W.steps(24, -11.5, 24, -18.2, 0, 3, 2.4, ROAD);
  land(-30, -74, 22, -46, 6, G2);
  W.steps(10, -39.5, 10, -46.2, 3, 6, 3, ROAD);
  // a ravine between the upper terrace and the high crag (glide across)
  land(32, -74, 52, -52, 6, '#b8a27a');

  // houses around the square
  houseRow(-36, -14, -4, 5, 0, SANDS, 'z');
  houseRow(8, -14, 36, 5, 0, SANDS, 'z');
  for (let k = 0; k < 3; k++) W.house(-34, 2 + k * 8, 6, 6, 3 + k * 0.6, X.pick(SANDS), { face: 1 });
  for (let k = 0; k < 3; k++) W.house(34, 2 + k * 8, 6, 6, 2.6 + k * 0.6, X.pick(SANDS), { face: -1 });
  W.well(0, 6);
  W.studRing(0, 6, 3.4, 12, 0, 10);
  [-12, 12].forEach(x => W.palm(x, 22, 0, 5));
  // the market terrace
  [[-22, -30], [-12, -30], [12, -30], [22, -30]].forEach(([x, z], k) => W.stall(x, z, null, 0, { y: 3 }));
  houseRow(-36, -42, 36, 5, 3, SANDS, 'z');
  W.bunting(-26, 26, 6.2, -26, 14);
  // the upper terrace: Mary's house and the hilltop homes
  W.house(-8, -62, 8, 7, 3, '#e0cca8', { y: 6, face: 'z', awning: '#3a6ab8' });
  W.house(-22, -66, 6, 6, 3.4, X.pick(SANDS), { y: 6, face: 1 });
  W.house(8, -66, 6, 6, 2.8, X.pick(SANDS), { y: 6, face: -1 });
  portal(0, -8, -55, 0, 6);
  // the carpenters' quarter: Joseph's workshop
  W.house(60, 0, 9, 7, 3.2, '#c8aa80', { y: 1.2, face: -1, awning: '#a87a48' });
  W.house(66, 16, 6, 6, 2.6, X.pick(SANDS), { y: 1.2, face: -1 });
  W.house(66, -12, 6, 6, 3.6, X.pick(SANDS), { y: 1.2, face: -1 });
  for (let i = 0; i < 4; i++) W.breakable('crate', 52 + i * 1.3, 10, { y: 1.2 });
  // the olive grove
  for (let i = 0; i < 14; i++) W.olive(-48 - (i % 4) * 7 - rnd(0, 2), -24 + Math.floor(i / 4) * 13 + rnd(-2, 2), -1.5, 1.1);
  W.animal('sheep', -60, 10, { y: -1.5, wander: 3 }); W.animal('goat', -52, -6, { y: -1.5, wander: 2 });
  caravan(0, 34, 0, 0);

  // ---- Golden Stars ----
  // 1. the lookout roof: climb the stairs up the side of the tallest house on the square
  W.house(-20, 22, 6, 6, 5.4, '#d8c09a', { face: 1 });
  W.steps(-16.5, 26, -16.5, 19.6, 0, 5.4, 1.6, '#c8b088');
  star('roof', -21, 5.4, 22, 'The lookout roof above the square');
  // 2. a pile of bricks builds a stair up to the top of the market wall
  const bst = star('wall', 34, 7.5, -34, 'Built your way up the market tower', { hidden: false });
  W.box(34, 3, -34, 4, 4.5, 4, '#b8a27a');
  W.build(29, -34, () => { W.steps(29.5, -37.5, 31.5, -37.5, 3, 7.5, 2, '#c8a070'); X.sfx('built'); }, { y: 3, label: 'Build stairs' });
  // 3. the crag across the ravine: Gabriel glides over from the upper terrace
  star('crag', 40, 6, -62, 'Glided across the ravine to the high crag');
  W.studLine(23, -62, 31, -62, 6, 7, 10);
  W.hintZone({ at: [18, -60, 5], y: 6 }, 'The high crag across the ravine has something shining on it. <b>Gabriel</b> can glide: hold <b>{jump}</b> in the air.');
  // 4. Joseph's storeroom behind a cracked wall (a strong hero breaks it)
  W.box(71.5, 1.2, 0, 1, 3, 8, '#c8aa80'); W.box(74.5, 1.2, -3.5, 5, 3, 1, '#c8aa80'); W.box(74.5, 1.2, 3.5, 5, 3, 1, '#c8aa80');
  W.cracked(69.6, 1.2, 0, 0.8, 2.6, 2.4, { color: '#c8aa80' });
  W.box(69.6, 3.8, 0, 0.8, 0.4, 2.4, '#c8aa80', { solid: false });
  star('store', 74, 1.2, 0, 'Found the old storeroom behind the cracked wall');
  // 5. the lost sheep (Luke 15): the shepherd has lost five lambs all over town
  const st5 = star('sheep', -60, -1.5, 22, 'Brought back all the lost lambs', { hidden: true });
  person('ezra', -58, -1.5, 22, PI, () => save.hub.stars[starKey('sheep')] ? 'Ezra: "Rejoice with me! I have found my lost sheep." (Luke 15:6)' : [
    { who: 'ezra', text: 'Oh dear, oh dear. I had a hundred sheep, and the little lambs have wandered off all over Nazareth!' },
    { who: 'ezra', text: 'Five of them. One went up to the market, one down to the lookout, one to the carpenters... Will you find them?' }]);
  questFind('sheep', 'lamb', [[-60, -20, -1.5], [20, -36, 3], [2, 36, 0], [55, 20, 1.2], [-14, -68, 6]], 'ezra', st5, { wander: 1.5, noun: 'Lamb found', thanks: 'All five lambs are home! Go and see Ezra in the olive grove.' });
  // 6. Mary's gentle way: the scared girl by the well
  const st6 = star('child', 4, 0, 12, 'Helped the little girl who was frightened', { hidden: true });
  person('servant', 4, 0, 10, 0, 'Sarah: "The goats knocked my water jar over and I\'m scared to go home..."');
  W.task(4, 0, 12.5, 'mary', { label: 'Press <b>{power}</b> to comfort Sarah and help with her jar', value: 300, fn: () => st6.spawn(), hintY: 2.6 });

  // studs to find around town
  W.studLine(-30, 0, 30, 0, 16, 0, 10); W.studLine(-30, -32, 30, -32, 16, 3, 10);
  W.studLine(-70, 0, -46, 0, 8, -1.5, 10); W.studLine(46, 4, 72, 4, 8, 1.2, 10);
  person('villager', -6, 3, -24, 0, 'Villager: "Mary? She lives up on the top terrace. Some say an angel has been seen up there!"');
  person('villager2', 50, 1.2, -6, -PI / 2, 'Carpenter: "Joseph is the finest carpenter in Nazareth. Mind the cracked wall at the back of his shop, it needs a strong arm."');
  W.hintZone({ at: [0, 28, 6] }, 'The <b>Caravan Post</b> takes you to other towns once the story reaches them.');
  townLife([['villager', 0, 0, 2, 8], ['villager2', -16, 0, 10, 6], ['child', 14, 0, 16, 5], ['villager3', -10, 3, -30, 6], ['servant', 10, 3, -25, 5], ['villager2', 0, 6, -50, 5], ['elizabeth', 58, 1.2, 6, 4]],
    [['donkey', 20, 0, 8, 2], ['donkey', -58, -1.5, -14, 3], ['camel', -24, 0, 30, 1], ['goat', 24, 0, 20, 2], ['dove', -6, 5, 4, 0], ['dove', 10, 6, -30, 0], ['sheep', -66, -1.5, 4, 2], ['sheep', -52, -1.5, 18, 2]]);
  return { start: [0, 0, 20], theme: { sky: '#8cc4ec', fog: '#bcd8ec', fogNear: 55, fogFar: 150, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 } };
}

/* ================= BETHLEHEM: the town on the hill, the shepherds' fields below ================= */
function buildBethlehem() {
  const G1 = '#d2bc94', G2 = '#c6b088', GRN = '#8ea85e', ROAD = '#b8a070';
  W.valley(-170, 170, 170, -170, -13, '#8a9a62');
  W.ringScenery(0, 0, 100, 95, { y: -10 });
  // the town on its hill (y 2), and the main street
  land(-36, -40, 36, 8, 2, G1);
  land(-12, 8, 12, 22, 0, G2);
  W.steps(0, 13.5, 0, 7.8, 0, 2, 6, ROAD);
  // the shepherds' fields to the east, low and green, with a stream (stepping stones)
  land(36, -40, 96, 40, -1, GRN, '#7a8a52');
  W.steps(36.5, -10, 42, -10, 2, -1, 3, ROAD);
  W.water(60, -40, 66, 40, -1.05, { color: 0x4a8ac8 });
  W.stones([[61, 0], [63, 2], [65, 0]].map(p => p), -0.6, '#a09880');
  // the stable cave in the rocks to the west, down a slope
  land(-80, -30, -36, 20, 0, G2);
  W.steps(-36.5, 0, -42, 0, 2, 0, 3, ROAD);
  W.stable(-62, -8, {});
  W.cliff(-80, -42, -56, -30, 5, '#b8a27a');
  // town houses, the inn and the square
  houseRow(-32, -36, 32, 5, 2, SANDS, 'z', { lit: true });
  houseRow(-32, -22, -6, 5, 2, SANDS, 'z');
  houseRow(6, -22, 32, 5, 2, SANDS, 'z');
  W.house(-20, -4, 9, 7, 4.2, '#c8aa80', { y: 2, face: 'z', awning: '#b8483a', lit: true });
  label('The Inn', -20, 8.4, -0.4, 3, '#e8c860');
  W.well(10, -8, { y: 2 });
  [[18, -2], [26, -2]].forEach(([x, z]) => W.stall(x, z, null, PI, { y: 2 }));
  portal(1, 9, 16, -PI / 2, 0);
  portal(2, 24, -12, -PI / 2, 2);
  caravan(-6, 20, PI / 2, 0);
  // shepherds and sheep
  for (let i = 0; i < 9; i++) W.animal('sheep', 74 + rnd(-12, 12), rnd(-25, 25), { y: -1, wander: 2.5 });
  W.campfire(80, 10, { y: -1 });

  // ---- Golden Stars ----
  // 1. the rooftop run: across the inn and the houses to the tallest roof
  W.house(-8, -12, 5, 5, 6.2, '#d8c09a', { y: 2, face: 1 });
  star('roofs', -8, 8.2, -12, 'Ran across the rooftops of Bethlehem');
  W.box(-13, 2, -9, 5, 4.2, 3, '#c8aa80'); // a step up from the inn roof
  W.steps(-25.6, 2.4, -25.6, -3.8, 2, 6.2, 2.2, '#b89a70'); // stairs up the side of the inn
  W.studLine(-24, -4, -10, -12, 7, 7, 10);
  // 2. light the shepherds' three fires (a hero with light: Melchior, John, Mary Magdalene)
  const stF = star('fires', 84, -1, -20, 'Lit the shepherds\' fires on a cold night', { hidden: true });
  let lit = 0; [[78, -26], [88, -14], [74, -14]].forEach(([x, z]) => W.task(x, -1, z, 'melchior', { label: 'Press <b>{power}</b> to light the fire', value: 200, fn: () => { W.campfire(x, z, { y: -1 }); if (++lit >= 3) stF.spawn(); } }));
  person('asher', 80, -1, 14, PI, 'Asher: "It gets so cold in the fields at night. If only someone could light our three fire pits..."');
  // 3. the high rock by the stable: a shepherd hooks the golden ring and a rope ladder drops
  star('rock', -68, 5, -36, 'Climbed the high rock by the stable');
  W.ring(-62, 4.2, -29.7, 'rockring', { onPull: () => { W.steps(-58, -23.5, -58, -30.2, 0, 5, 2, '#9a7a4a'); X.sfx('built'); } });
  // 4. the soldiers' storeroom: sneak past the watcher (a hero who can hide)
  W.box(-30, 2, 4, 8, 0.01, 1, '#c8aa80', { solid: false });
  W.box(-34, 2, 1, 1, 3, 8, '#9a8a6a'); W.box(-26, 2, 1, 1, 3, 8, '#9a8a6a'); W.box(-30, 2, -3, 9, 3, 1, '#9a8a6a');
  W.eye(-30, 3.6, 3.2, { y: 2 });
  star('soldiers', -30, 2, -0.5, 'Slipped past the soldiers\' lookout');
  // 5. the innkeeper's wife has lost her loaves (bread for the guests)
  const stB = star('bread', -14, 2, 2, 'Found all the bread for the inn', { hidden: true });
  person('innkeeper', -16, 2, 2.5, 0, () => save.hub.stars[starKey('bread')] ? 'Innkeeper: "Thank you! Every room is full, but at least there is bread for everyone."' : [
    { who: 'innkeeper', text: 'So many travellers for the census! And the baker\'s boy dropped the bread all over town.' },
    { who: 'innkeeper', text: 'Four loaves, somewhere out there. Could you bring them back?' }]);
  questFind('bread', 'bread', [[30, -28, 2], [-50, 12, 0], [70, 30, -1], [2, 18, 0]], 'innkeeper', stB, { noun: 'Loaf found', thanks: 'That\'s all the bread! The innkeeper will be so pleased.' });
  // 6. the watchtower: a super jump (James, Zacchaeus) up to the top
  W.box(30, 2, 4, 3, 4, 3, '#b8a27a');
  W.box(30, 6, 4, 3.4, 0.3, 3.4, '#a8926a', { solid: false });
  star('tower', 30, 6, 4, 'Super-jumped to the top of the watchtower');
  W.hintZone({ at: [30, 7, 4], y: 2 }, 'The old watchtower is too tall to climb. A hero with a <b>Super Jump</b> could reach the top.');
  W.studLine(-60, 14, -40, 14, 8, 0, 10); W.studLine(44, 0, 58, 0, 6, -1, 10); W.studLine(-28, -29, 28, -29, 14, 2, 10);
  townLife([['villager', 0, 2, -10, 6], ['villager3', 15, 2, -12, 5], ['child', -8, 2, 4, 3], ['servant', 0, 2, -29, 6], ['villager2', 50, -1, 22, 6], ['soldier', 8, 2, -2, 3]],
    [['donkey', 48, -1, -24, 2], ['donkey', -50, 0, 12, 2], ['camel', 46, -1, 30, 1.5], ['dove', 0, 6, -12, 0], ['goat', 44, -1, 8, 2], ['ox', -70, 0, 8, 1]]);
  return { start: [-3, 0, 15], camYaw: 0, theme: { sky: '#9cc8ea', fog: '#d6dccc', fogNear: 55, fogFar: 150, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 } };
}

/* ================= JERUSALEM: the lower city, the temple mount, the upper city and the Mount of Olives ================= */
function buildJerusalem() {
  const G1 = '#e0d0a8', G2 = '#d4c49c', STONE = '#e8dcbc', GRN = '#8aa060', ROAD = '#c8b488';
  W.valley(-180, 180, 180, -180, -13, '#8a9062');
  W.ringScenery(0, 0, 110, 105, { y: -10, colors: ['#a8a070', '#b0a078', '#9a9a68'] });
  // the lower city and the market
  land(-44, -10, 44, 40, 0, G1);
  // the temple mount (y 5) with its courts, and the temple itself behind
  land(-30, -60, 30, -14, 5, STONE, '#c8b890');
  W.steps(-10, -9.5, -10, -14.5, 0, 5, 6, '#e0d4b4'); W.steps(10, -9.5, 10, -14.5, 0, 5, 6, '#e0d4b4');
  W.temple(0, -50, 0.9);
  W.colonnade(-28, -56, -18, 4, { y: 5 }); W.colonnade(28, -56, -18, 4, { y: 5 });
  // the upper city to the west (y 3), with the palace
  land(-90, -50, -44, 20, 3, G2);
  W.steps(-43.5, 10, -49, 10, 0, 3, 3, ROAD);
  W.palace(-72, -32, 0.8, '#e8dcbc');
  // the Mount of Olives across the valley to the east (y 2), reached by a bridge
  land(64, -50, 110, 30, 2, GRN, '#7a8a52');
  W.plank(44, 12, 64, 12, 0.6, 3, '#a8885a');
  W.steps(44, 12, 44.5, 12, 0, 0.6, 3, ROAD);
  W.box(63, 0, 12, 2, 2, 3, ROAD);
  for (let i = 0; i < 16; i++) W.olive(70 + (i % 4) * 9 + rnd(-2, 2), -40 + Math.floor(i / 4) * 16 + rnd(-2, 2), 2, 1.2);
  // the pool of Siloam in the lower city
  W.box(-26, 0, 30, 12, 0.5, 8, '#c8b890'); W.water(-31, 27, -21, 33, 0.3, { color: 0x4a8ac8, walk: () => true });
  // city houses and market
  houseRow(-40, 36, 40, 5, 0, ['#e8dcbc', '#dccca8', '#e4d4b0'], -1);
  for (let k = 0; k < 4; k++) W.house(-40, 4 + k * 7, 6, 6, 3 + (k % 2) * 1.2, X.pick(['#e8dcbc', '#dccca8']), { face: 1 });
  [[-14, 14], [-4, 14], [6, 14], [16, 14], [-14, 22], [16, 22]].forEach(([x, z]) => W.stall(x, z, null, 0));
  W.bunting(-18, 20, 4.5, 18, 12);
  // story doorways: the temple (boy Jesus), the city gate (the donkey ride), and the garden road outside the walls
  portal(3, 0, -30, 0, 5);
  portal(6, 30, 28, -PI / 2, 0);
  portal(7, 96, 20, -PI / 2, 2);
  caravan(-8, 32, 0, 0);

  // ---- Golden Stars ----
  // 1. the lost coin (Luke 15): the woman sweeping her house has lost her silver coins all over the city
  const stC = star('coin', 22, 0, 4, 'Found the lost silver coins', { hidden: true });
  person('martha', 20, 0, 4, PI, () => save.hub.stars[starKey('coin')] ? 'Woman: "Rejoice with me, I have found my lost coins!" (Luke 15:9)' : [
    { who: 'martha', text: 'I had ten silver coins and I\'ve lost six! I\'ve lit a lamp and swept the whole house...' },
    { who: 'martha', text: 'They must have rolled out into the city. The temple, the palace, the pool, even the Mount of Olives!' }]);
  questFind('coin', 'coin', [[-20, -30, 5], [-60, -10, 3], [-26, 24, 0], [86, -10, 2], [36, 30, 0], [0, 6, 0]], 'martha', stC, { noun: 'Coin found', thanks: 'All six coins! Take them back to the woman in the market.' });
  // 2. the top of the colonnade: climb the stairs at the back of the courts
  W.steps(22, -59.6, 22, -53.2, 5, 9, 2, '#e0d4b4');
  star('porch', 24, 9, -40, 'Climbed onto the roof of Solomon\'s Porch');
  W.box(24, 5, -37, 6, 4, 32, '#e8dcbc');
  // 3. the teachers in the temple courts: wisdom (Jesus at twelve)
  const stW = star('teachers', -14, 5, -24, 'Answered the teachers\' hardest question', { hidden: true });
  person('teacher', -14, 5, -27, 0, 'Teacher: "Who can tell us the greatest commandment? We have been arguing all morning!"');
  W.task(-14, 5, -23, 'boyjesus', { label: 'Press <b>{power}</b> to answer the teachers', value: 400, fn: () => { stW.spawn(); G.message('"Love the Lord your God with all your heart... and love your neighbour as yourself."', 4); } });
  // 4. the good Samaritan: a hurt traveller on the road to the bridge (a gentle hero cares for him)
  const stS = star('samaritan', 41, 0, 2.5, 'Cared for the hurt traveller, like the good Samaritan', { hidden: true });
  person('paralytic', 42, 0, 6, PI / 2, 'Traveller: "Robbers took everything... The priest walked past. Will anyone help me?"');
  W.task(43.5, 0, 6, 'mary', { label: 'Press <b>{power}</b> to bandage the traveller and help him up', value: 400, fn: () => stS.spawn() });
  // 5. the city wall tower: super jump
  W.box(-30, 0, -5, 3.4, 4, 3.4, '#d8c8a4');
  W.box(-30, 4, -5, 3.8, 0.3, 3.8, '#c8b48a', { solid: false });
  star('tower', -30, 4, -5, 'Super-jumped onto the tower of the city wall');
  // 6. the palace storeroom: sneak past the guard's watchful eye
  W.box(-62, 3, 8, 10, 3, 1, '#d8c8a4'); W.box(-67, 3, 3, 1, 3, 10, '#d8c8a4'); W.box(-57, 3, 3, 1, 3, 10, '#d8c8a4');
  W.eye(-62, 6, 3.4, { y: 3 });
  star('palace', -62, 3, 2, 'Crept past the palace guard to the storeroom');
  // 7. the far ledge of the Mount of Olives: glide from the end of the bridge
  W.cliff(100, -68, 112, -56, 4, '#9aaa68');
  W.studLine(98, -50, 104, -57, 5, 5, 10);
  star('olives', 104, 4, -62, 'Reached the high ledge on the Mount of Olives');
  W.hintZone({ at: [100, -48, 5], y: 2 }, 'A ledge with a Golden Star, out over the drop. A hero who can <b>glide</b> could make it.');
  W.studLine(-36, 2, 36, 2, 18, 0, 10); W.studLine(-24, -36, 24, -36, 12, 5, 10); W.studLine(70, 0, 100, 0, 10, 2, 10);
  person('villager3', 0, 0, 24, PI, 'Market seller: "Figs! Dates! Fresh bread! Everyone comes to Jerusalem for the feasts."');
  townLife([['villager', -20, 0, 8, 6], ['moneychanger', 0, 0, 18, 4], ['villager3', 24, 0, 16, 6], ['child', -6, 0, 30, 4], ['teacher', -10, 5, -40, 6], ['soldier', -62, 3, -12, 5], ['villager2', 80, 2, 0, 8], ['servant', 14, 0, 4, 5]],
    [['donkey', -30, 0, 20, 2], ['camel', 36, 0, 0, 1.5], ['donkey', 90, 2, -20, 3], ['dove', 0, 9, -36, 0], ['dove', 20, 5, 10, 0], ['sheep', 84, 2, 10, 2]]);
  return { start: [0, 0, 26], theme: { sky: '#90c4ee', fog: '#c4dcee', fogNear: 55, fogFar: 155, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a6a4a', sun: '#fff0d0', sunI: 1.1 } };
}

/* ================= GALILEE: Capernaum on the shore, the lake, and the hill where Jesus taught ================= */
function buildGalilee() {
  const SAND = '#e0d0a0', G1 = '#d0bc90', GRN = '#8aaa5e', ROAD = '#c0a878';
  W.valley(-170, 170, 170, -170, -13, '#7a9a6a');
  W.ringScenery(0, -20, 100, 95, { y: -10 });
  // the lake: north of the shore, walkable only by Jesus
  W.water(-90, -110, 90, -24, -0.4, {});
  // the beach and the town
  land(-70, -24, 70, -6, 0, SAND, '#c8b080');
  land(-70, -6, 70, 34, 1, G1);
  W.steps(-20, -6.5, -20, -1, 0, 1, 4, ROAD); W.steps(24, -6.5, 24, -1, 0, 1, 4, ROAD);
  // the hill where Jesus taught the crowds (the Sermon on the Mount), terraced up to y 8
  land(-110, -10, -70, 40, 3, GRN, '#7a8a52');
  land(-104, 0, -80, 30, 6, GRN, '#7a8a52');
  land(-98, 8, -88, 22, 8, '#9aba6a', '#7a8a52');
  W.steps(-69.5, 12, -75, 12, 1, 3, 3, ROAD);
  W.steps(-79.5, 14, -85, 14, 3, 6, 2.4, ROAD);
  W.grass(-108, -8, -72, 38, 60, 3);
  // docks and boats
  W.dock(-30, -24, -40, 3, 0); W.dock(10, -24, -44, 3, 0); W.dock(44, -24, -36, 3, 0);
  W.boat(-25, -0.4, -36, {}); W.boat(16, -0.4, -40, {}); W.boat(50, -0.4, -32, {});
  for (let i = 0; i < 5; i++) W.net(-50 + i * 22, -14, 0);
  // the town: houses, the synagogue, the fish market, Peter's house
  houseRow(-64, 30, 64, 5, 1, SANDS, -1);
  houseRow(-64, 8, -34, 5, 1, SANDS, 'z'); houseRow(36, 8, 64, 5, 1, SANDS, 'z');
  W.house(0, 16, 12, 8, 4.6, '#e8dcbc', { y: 1, face: 'z', awning: '#3a6ab8' });
  label('Synagogue', 0, 7.4, 20.4, 3, '#e8c860');
  [[-16, -2], [-8, -2], [8, -2], [16, -2]].forEach(([x, z]) => W.stall(x, z, X.pick(['#3a6ab8', '#c84a3a']), PI, { y: 1 }));
  W.house(-22, 14, 7, 6, 3.2, '#d8c09a', { y: 1, face: 1, awning: '#a87a48' });
  label('Peter\'s House', -22, 6.4, 14, 3, '#e8c860');
  [-50, -40, 40, 52].forEach(x => W.palm(x, -12, 0, 5.5));
  portal(4, 34, -14, PI, 0);
  portal(5, -22, 4, PI, 1);
  caravan(56, 18, -PI / 2, 1);

  // ---- Golden Stars ----
  // 1. the little island out on the lake: only Jesus can walk on the water
  W.cliff(-6, -78, 6, -66, 0.6, '#c8b888');
  W.palm(0, -72, 0.6, 4);
  star('island', 2, 0.6, -70, 'Walked on the water to the little island');
  W.hintZone({ at: [10, -24, 5] }, 'There is a tiny island out on the lake. Only <b>Jesus</b> can walk on water.');
  // 2. five loaves and two fish: the boy has lost his lunch (John 6)
  const stL = star('lunch', -88, 8, 16, 'Found the boy\'s five loaves and two fish', { hidden: true });
  person('child', -90, 8, 14, 0, () => save.hub.stars[starKey('lunch')] ? 'Boy: "Jesus took my five loaves and two fish and fed everyone on the hill. All five thousand!"' : [
    { who: 'child', text: 'My mother packed me five barley loaves and two little fish, but the basket tipped over on the way!' },
    { who: 'child', text: 'Could you find them? I want to share them with Jesus.' }]);
  questFind('lunch', 'bread', [[-60, 20, 1], [30, 24, 1], [-40, -16, 0], [60, -14, 0], [-100, 30, 3]], 'child', stL, { noun: 'Loaf found' });
  questFind('fish', 'fish', [[10, -42, 0], [-28, -38, 0]], 'child', { spawn() {} }, { noun: 'Fish found', thanks: 'Two fish! Now find the loaves too, and take them up the hill.' });
  // 3. the cracked old boat shed (a strong hero: Peter, Thomas)
  W.box(-60, 0, -18, 1, 3, 6, '#9a7a4a'); W.box(-52, 0, -18, 1, 3, 6, '#9a7a4a'); W.box(-56, 0, -21, 9, 3, 1, '#9a7a4a');
  W.box(-56, 3, -18, 9, 0.3, 7, '#7a5a34', { solid: false });
  W.cracked(-56, 0, -15.4, 7, 2.8, 0.8, { color: '#9a7a4a' });
  star('shed', -56, 0, -18.5, 'Broke into the old boat shed');
  // 4. the top of the hill
  star('hill', -93, 8, 12, 'Climbed to the top of the hill where Jesus taught');
  // 5. the man on the mat: Jesus heals him
  const stH = star('heal', 0, 1, 26, 'Healed the man on the mat', { hidden: true });
  person('paralytic', 2, 1, 27, PI, 'The Man on the Mat: "My friends lowered me through Peter\'s roof... I have not walked in years."');
  W.task(0, 1, 25.5, 'jesus', { label: 'Press <b>{power}</b> to heal the man: "Get up, take your mat and walk."', value: 500, fn: () => stH.spawn() });
  // 6. the mast of the big boat: a hook ring pulls a rope ladder down
  W.box(50, 0.1, -32, 0.4, 5, 0.4, '#7a5a34');
  W.box(50, 5.1, -32, 2.4, 0.3, 2.4, '#8a6a40');
  W.ring(48.2, 3.2, -30, 'mastring', { onPull: () => { for (let i = 0; i < 5; i++) W.box(45 + i * 0.9, -0.4, -32, 0.92, 1.4 + i * (i < 4 ? 1 : 1.0), 1.2, i % 2 ? '#8a6a40' : '#9a7a4a'); X.sfx('built'); } });
  star('mast', 50, 5.4, -32, 'Climbed to the lookout at the top of the mast');
  W.studLine(-60, -12, 60, -12, 24, 0, 10); W.studLine(-60, 20, 60, 20, 20, 1, 10); W.studLine(-100, 20, -82, 20, 6, 6, 10);
  person('andrew', 12, 0, -16, PI, 'Andrew: "We fished all night and caught nothing. Then Jesus said, \'Put your nets down on the other side,\' and the nets nearly burst!"');
  // a plank from the dock to the moored boat, so you can always get back off it
  W.plank(45.4, -34.4, 49.2, -34.4, 0.1, 1.4, '#9a7a4a');
  townLife([['villager', -30, 1, 4, 6], ['villager3', 30, 1, 6, 6], ['child', 14, 1, 28, 3], ['villager2', -40, 0, -18, 6], ['servant', 20, 0, -18, 6], ['james', -8, 0, -16, 4]],
    [['donkey', 40, 1, 26, 2], ['camel', -50, 1, 20, 1.5], ['sheep', -74, 3, -4, 3], ['sheep', -78, 3, 30, 3], ['dove', -10, 6, 8, 0], ['goat', -84, 6, 4, 2]]);
  return { start: [0, 1, 2], theme: { sky: '#8cc8f0', fog: '#c8e0ec', fogNear: 55, fogFar: 160, hemi: 1.0, hemiSky: '#f4fff0', hemiGround: '#6a7a4a', sun: '#fff4d8', sunI: 1.05 } };
}

const BUILD = { nazareth: buildNazareth, bethlehem: buildBethlehem, jerusalem: buildJerusalem, galilee: buildGalilee };

/* ---------------- the hub "level" that main.js runs ---------------- */
X.HUB = {
  town: 'nazareth', from: null, via: null,
  townOf: i => CHAPTER_TOWN[i] || 'nazareth',
  towns: TOWNS,
  get name() { return TOWNS[this.town].name; },
  get place() { return TOWNS[this.town].place; },
  artifacts: [],
  _debug: () => ({ pads: pads.map(p => ({ kind: p.kind, i: p.i, x: p.pos.x, y: p.pos.y, z: p.pos.z })), stars: stars.map(s => ({ key: s.key, x: s.x, y: s.y, z: s.z, vis: !!s.g, got: s.got })), folk: folk.length }),
  goal: 'Explore the town! Talk to people, find Golden Stars, and walk into a glowing doorway to play a story chapter.',
  go(t, via) { X.HUB.town = t; X.HUB.via = via || null; X.G.startLevel('hub'); },
  hud() {
    const el = $('arts'); if (!el) return;
    el.innerHTML = `<span class="hubstars">&#9733; ${townStars(X.HUB.town)} / ${TOWNS[X.HUB.town].stars} here &middot; ${allStars()} / ${totalStars()}</span>`;
  },
  build(Wd, Gd) {
    W = Wd; G = Gd; save = G.save; save.hub = save.hub || { stars: {}, seen: {} };
    save.hub.stars = save.hub.stars || {}; save.hub.seen = save.hub.seen || {};
    if (!TOWNS[X.HUB.town] || !TOWNS[X.HUB.town].opens()) X.HUB.town = 'nazareth';
    town = X.HUB.town; stars = []; pads = []; folk = [];
    const cfg = BUILD[town]();
    cfg.mix = TOWNS[town].mix;
    W.killY = -9;
    // come back out next to the doorway (or the caravan post) you used
    let p = null;
    if (X.HUB.from != null) p = pads.find(q => q.kind === 'story' && q.i === X.HUB.from);
    else if (X.HUB.via === 'caravan') p = pads.find(q => q.kind === 'travel');
    if (p) { p.inside = true; cfg.start = [p.pos.x + p.fx * 2.4, p.pos.y, p.pos.z + p.fz * 2.4]; if (p.fz < 0) cfg.start[2] -= 6; }
    X.HUB.from = null; X.HUB.via = null;
    W.updaters.push(dt => { if (G.level !== 'hub') return; updatePads(dt); updateFolk(dt); });
    const got = stars.filter(s => s.got).length;
    if (got !== TOWNS[town].stars && stars.length !== TOWNS[town].stars) console.warn('star count', town, stars.length, TOWNS[town].stars);
    return cfg;
  },
  onStart() {
    X.HUB.hud();
    const T0 = TOWNS[town];
    if (!save.hub.seen[town]) {
      save.hub.seen[town] = true; G.persist();
      const lines = town === 'nazareth' ? [
        { narr: 'Welcome to the Holy Land, long ago. This is Nazareth, a little hill town in Galilee.' },
        { narr: 'Explore wherever you like! Walk into a glowing doorway to play a chapter of the story.' },
        { narr: 'Talk to people, help them, and look high and low for Golden Stars. Some need a hero you will meet later in the story.' }
      ] : [{ narr: `${T0.name}, ${T0.place}. Explore the town, find its Golden Stars, and look for the glowing doorways of the story.` }];
      G.cine(lines, () => G.message(X.HUB.goal, 5));
    } else G.message(`<b>${T0.name}</b>: ${townStars(town)} / ${T0.stars} Golden Stars found here.`, 3.5);
  }
};
})(window.XB);
