/* Star-Crossed Bricks: Verona, the open city between the acts.
   A free-roam map with no set path: the piazza and market in the middle, the Capulet palace and orchard to the
   north-west, Friar Laurence's church, herb garden and churchyard to the north-east, the Montague house to the
   south-east, an old Roman arena to the south, the river Adige with an island, city walls to walk along, rooftops
   to run across and a bell tower to climb.
   Each act of the play starts from its own gate somewhere in the city. Around the city are 15 gold bricks: some
   behind a hero's puzzle, some up high, and some given by townspeople for side quests. */
(function (X) {
'use strict';
const T = THREE;
const PI = Math.PI;
const W = X.W;

const BRICKS = 15;
const DAY = { sky: '#9ccaf0', fog: '#cfe2f0', fogNear: 45, fogFar: 120, hemi: 0.95, hemiSky: '#fff4e0', hemiGround: '#8a7a5a', sun: '#fff0d0', sunI: 1.15 };
const HG = { box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12), sph: new T.SphereGeometry(0.5, 10, 8), cone: new T.ConeGeometry(0.5, 1, 4) };
const STONE = ['#e8c8a0', '#d8a878', '#c8785a', '#e0b890', '#d89a6a', '#f0d8b0', '#b86a4a', '#e8d0b8'];
const SHUT = ['#3a6a3a', '#2a5a6a', '#6a3a2a', '#3a6a3a'];

// where each act's gate stands: [x, z, facing (direction the gate faces)]
const GATES = [
  { x: 11, z: 10, ry: -PI / 4, where: 'the market' },
  { x: -17.2, z: -25, ry: PI / 2, where: 'the Capulet palace' },
  { x: -50, z: -56.6, ry: 0, where: 'the Capulet orchard' },
  { x: -26, z: 33, ry: PI, where: 'the old arena' },
  { x: 53, z: -51.4, ry: 0, where: 'the Capulet tomb' }
];

/* ---------- save ---------- */
function hubSave() { const s = X.G.save; s.hub = s.hub || { bricks: {}, quests: {}, intro: false }; s.hub.bricks = s.hub.bricks || {}; s.hub.quests = s.hub.quests || {}; return s.hub; }
function persist() { try { localStorage.setItem('scbricks-v1', JSON.stringify(X.G.save)); } catch (e) {} }
function brickCount() { return Object.keys(hubSave().bricks).length; }

/* ---------- builders ---------- */
function blk(x1, z1, x2, z2, top, color, bottom) {
  bottom = bottom == null ? 0 : bottom;
  return W.box((x1 + x2) / 2, bottom, (z1 + z2) / 2, Math.abs(x2 - x1), top - bottom, Math.abs(z2 - z1), color);
}
// a town house block: solid, with windows, shutters, doors and window boxes on the faces listed, a tiled roof and chimneys
function building(x1, z1, x2, z2, h, color, o) {
  o = o || {};
  const col = color || X.pick(STONE), trim = o.trim || (Math.random() < 0.5 ? '#f0e6d0' : '#e0c8a0'), shut = X.pick(SHUT);
  blk(x1, z1, x2, z2, h, col);
  if (o.roof !== false) {
    W.box((x1 + x2) / 2, h, (z1 + z2) / 2, Math.abs(x2 - x1) + 0.5, 0.45, Math.abs(z2 - z1) + 0.5, o.roofColor || '#a8482a', { solid: false });
    for (let i = 0; i < 2; i++) if (Math.random() < 0.7) W.kit(X.rnd(x1 + 1, x2 - 1), h + 0.45, X.rnd(z1 + 1, z2 - 1), 0).add(HG.box, '#8a4a3a', 'plain', 0, 0.6, 0, 0, 0.7, 1.2, 0.7).add(HG.box, '#5a3a2a', 'plain', 0, 1.25, 0, 0, 0.85, 0.12, 0.85);
  }
  const faces = o.faces || ['n', 's', 'e', 'w'];
  faces.forEach(f => {
    // a face: run along it with local x, looking out with local z
    const len = f === 'n' || f === 's' ? x2 - x1 : z2 - z1;
    const cx = f === 'e' ? x2 + 0.02 : f === 'w' ? x1 - 0.02 : (x1 + x2) / 2, cz = f === 's' ? z2 + 0.02 : f === 'n' ? z1 - 0.02 : (z1 + z2) / 2;
    const ry = { s: 0, n: PI, e: PI / 2, w: -PI / 2 }[f];
    const K = W.kit(cx, 0, cz, ry);
    K.add(HG.box, trim, 'plain', 0, h - 0.5, 0.1, 0, len, 0.3, 0.22).add(HG.box, '#9a8a78', 'plain', 0, 0.3, 0.04, 0, len, 0.6, 0.1);
    const door = len >= 6 && ((o.doors || []).includes(f) || (!o.doors && Math.random() < 0.4));
    if (door) {
      K.add(HG.box, trim, 'plain', 0, 1.25, 0.03, 0, 1.6, 2.5, 0.08).add(HG.box, '#5a3418', 'plain', 0, 1.05, 0.08, 0, 1.15, 2.1, 0.06)
        .add(HG.cyl, '#5a3418', 'plain', 0, 2.1, 0.08, 0, 1.15, 0.06, 1.15, PI / 2).add(HG.sph, '#d4a017', 'shiny', 0.3, 1.1, 0.13, 0, 0.1, 0.1, 0.06);
      W.keepOut.push({ x: cx, z: cz, r: 1.4 });
    }
    for (let y = 1.6; y < h - 1.2; y += 2.6) for (let k = -len / 2 + 1.4; k < len / 2 - 1.1; k += 2.6) {
      if (door && y < 2 && Math.abs(k) < 1.5) continue;
      const lit = Math.random() < 0.3;
      K.add(HG.box, trim, 'plain', k, y + 0.55, 0, 0, 0.9, 1.3, 0.06).add(HG.box, lit ? '#ffd27a' : '#3a2a2a', lit ? 'glow' : 'plain', k, y + 0.55, 0.02, 0, 0.7, 1.1, 0.06)
        .add(HG.box, shut, 'plain', k - 0.55, y + 0.55, 0.03, 0, 0.3, 1.2, 0.08).add(HG.box, shut, 'plain', k + 0.55, y + 0.55, 0.03, 0, 0.3, 1.2, 0.08);
      if (y > 2 && Math.random() < 0.35) {
        K.add(HG.box, '#8a4a2a', 'plain', k, y - 0.12, 0.14, 0, 0.9, 0.22, 0.28);
        for (let fl = -0.36; fl <= 0.37; fl += 0.18) K.add(HG.sph, '#2f7a32', 'plain', k + fl, y + 0.04, 0.14, 0, 0.18, 0.14, 0.18).add(HG.sph, X.pick(['#e8304a', '#f4f4f4', '#f0a0c0', '#f0c020']), 'plain', k + fl, y + 0.12, 0.18, 0, 0.11, 0.1, 0.11);
      }
    }
  });
}
// a low wall from (x1,z1) to (x2,z2), lined up with x or z
function wall(x1, z1, x2, z2, h, color, th) {
  th = th || 1;
  if (Math.abs(x2 - x1) > Math.abs(z2 - z1)) W.box((x1 + x2) / 2, 0, z1, Math.abs(x2 - x1), h, th, color);
  else W.box(x1, 0, (z1 + z2) / 2, th, h, Math.abs(z2 - z1), color);
}
// steps going in direction (dx,dz) from (x,z), each `run` long, rising `rise` each
function steps(x, z, dx, dz, n, rise, w, color, base) {
  for (let i = 0; i < n; i++) {
    const cx = x + dx * (i + 0.5) * 1.0, cz = z + dz * (i + 0.5) * 1.0;
    W.box(cx, 0, cz, dx ? 1.0 : w, (base || 0) + rise * (i + 1), dz ? 1.0 : w, color || '#c8b090');
  }
}
// a text sign that always faces the camera
function label(text, sub, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(30,20,40,0.85)'; g.strokeStyle = color || '#d4a017'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(6, 6, 500, 148, 26); g.fill(); g.stroke();
  g.fillStyle = '#fff4d8'; g.textAlign = 'center'; g.font = 'bold 50px Georgia, serif'; g.fillText(text, 256, sub ? 70 : 96);
  if (sub) { g.fillStyle = color || '#ffd060'; g.font = '38px Georgia, serif'; g.fillText(sub, 256, 124); }
  const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: true, transparent: true }));
  sp.scale.set(4.2, 1.3, 1);
  return sp;
}
function bubble(ch, color) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color; g.strokeStyle = '#3a2a10'; g.lineWidth = 8; g.beginPath(); g.arc(64, 60, 50, 0, PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#3a2a10'; g.textAlign = 'center'; g.font = 'bold 80px Georgia, serif'; g.fillText(ch, 64, 88);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true }));
  sp.scale.set(0.9, 0.9, 1); return sp;
}

/* ---------- gold bricks ---------- */
const bricks = [];
function goldBrick(id, x, y, z, o) {
  o = o || {};
  const g = new T.Group(); g.position.set(x, y + 0.9, z); W.root.add(g);
  const got = !!hubSave().bricks[id];
  const m = new T.Mesh(X.brickGeo(0.9, 0.45, 0.45), X.brickMats('#ffc830', true, 'shiny').map(mt => { const c = mt.clone(); c.emissive = new T.Color('#5a3a00'); if (got) { c.transparent = true; c.opacity = 0.3; } return c; }));
  g.add(m);
  if (!got) { const l = new T.PointLight(0xffd060, 1, 5); g.add(l); }
  const b = { id, g, pos: g.position, baseY: y + 0.9, got, hidden: !!o.hidden, name: o.name || 'A gold brick' };
  if (b.hidden) g.visible = false;
  bricks.push(b); return b;
}
function showBrick(b) { if (!b) return; b.hidden = false; b.g.visible = true; W.popIn(() => {}); W.sparkle(b.pos, 0xffd060, 14); }
function collectBrick(b) {
  const hs = hubSave();
  W.root.remove(b.g);
  X.sfx('artifact'); W.sparkle(b.pos, 0xffd060, 20);
  if (b.got) { X.G.addStuds(1000, b.pos); X.G.toast('Gold brick (already found): +1,000 studs'); b.taken = true; return; }
  b.got = true; b.taken = true; hs.bricks[b.id] = true; persist();
  X.G.addStuds(2000, b.pos);
  const n = brickCount();
  X.G.toast(`<b>Gold brick!</b> ${b.name}<br>${n} of ${BRICKS} found` + (n === BRICKS ? '<br><b>Every gold brick in Verona! You are a true Veronese!</b>' : ''), 4);
  hud();
}

/* ---------- pickups for quests ---------- */
const items = [];
function questItem(q, x, y, z, make) {
  const g = new T.Group(); g.position.set(x, y + 0.7, z); W.root.add(g);
  make(g);
  const ring = new T.Mesh(new T.TorusGeometry(0.5, 0.04, 6, 20), X.mat('#7ad8ff', 'glow')); ring.rotation.x = PI / 2; ring.position.y = -0.55; g.add(ring);
  const it = { q, g, pos: g.position, taken: false };
  g.visible = false; items.push(it); return it;
}
const ITEM = {
  letter(g) { const p = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.36), X.mat('#f4ecd8')); p.rotation.x = 0.6; g.add(p); const s = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.03, 10), X.mat('#c01a2a', 'shiny')); s.position.set(0, 0.03, 0.02); s.rotation.x = 0.6; g.add(s); },
  herb(g) { for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(0.12, 0.5, 5), X.mat(['#5aa03a', '#7aba4a', '#3a8a2a'][i], 'shiny')); c.position.set((i - 1) * 0.12, 0, 0); c.rotation.z = (i - 1) * 0.3; g.add(c); } const b = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), X.mat('#c050d0', 'glow')); b.position.y = 0.28; g.add(b); },
  fan(g) { const f = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.04, 16, 1, false, 0, PI), X.mat('#e8304a', 'shiny')); f.rotation.x = PI / 2; g.add(f); const h = new T.Mesh(new T.BoxGeometry(0.06, 0.3, 0.04), X.mat('#d4a017', 'shiny')); h.position.y = -0.12; g.add(h); }
};

/* ---------- townspeople with side quests ---------- */
const quests = [];
function quest(o) {
  const q = Object.assign({ state: 'new', near: false }, o);
  const hs = hubSave();
  if (hs.quests[q.id] === 'done') q.state = 'done';
  q.npc = W.npc(q.who, q.x, q.y || 0, q.z, q.ry || 0, { key: 'q_' + q.id });
  q.mark = bubble('!', '#ffd040'); q.mark.position.set(q.x, (q.y || 0) + 3.1, q.z); W.root.add(q.mark);
  quests.push(q); return q;
}
function setMark(q) {
  q.mark.visible = q.state !== 'done';
  if (q.state === 'new') q.mark.material = bubble('!', '#ffd040').material;
  else if (q.state === 'active') q.mark.material = bubble('?', q.ready && q.ready() ? '#7aff8a' : '#c8c8c8').material;
}
function talk(q) {
  const G = X.G;
  if (q.state === 'new') {
    G.cine(q.ask.map(l => Object.assign({}, l)), () => { q.state = 'active'; if (q.start) q.start(); setMark(q); });
  } else if (q.state === 'active') {
    if (q.ready()) G.cine(q.thanks.map(l => Object.assign({}, l)), () => { q.state = 'done'; hubSave().quests[q.id] = 'done'; persist(); if (q.finish) q.finish(); showBrick(q.brick); setMark(q); });
    else if (q.remind) G.cine(q.remind().map(l => Object.assign({}, l)), () => { if (q.restart) q.restart(); });
  }
}

/* ---------- act gates ---------- */
const gates = [];
function gate(i, o) {
  const L = X.LEVELS[i], s = X.G.save;
  const rec = s.levels[i] || {}, locked = i + 1 > s.unlocked;
  const g = new T.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry; W.root.add(g);
  const c = Math.cos(o.ry), sn = Math.sin(o.ry);
  // two pillars (solid) and an arch over the gate
  [-1.9, 1.9].forEach(px => { const wx = o.x + px * c, wz = o.z - px * sn; W.box(wx, 0, wz, 0.8, 4.2, 0.8, '#d8c8a8'); W.deco(new T.SphereGeometry(0.35, 10, 8), '#d4a017', wx, 4.5, wz, 'shiny'); });
  const lintel = new T.Mesh(X.brickGeo(4.6, 0.6, 0.9), X.brickMats('#b8a080')); lintel.position.y = 4.4; lintel.castShadow = true; g.add(lintel);
  const banner = new T.Mesh(new T.BoxGeometry(1.2, 1.6, 0.06), X.mat(['#2a5a9a', '#8a1a2a', '#3a6a3a', '#c86a1a', '#3a2a5a'][i], 'plain')); banner.position.set(0, 3.3, 0.5); g.add(banner);
  const pad = new T.Mesh(new T.CylinderGeometry(1.3, 1.4, 0.16, 28), X.mat('#2a2a2a', 'shiny')); pad.position.y = 0.08; g.add(pad);
  const ring = new T.Mesh(new T.TorusGeometry(1.15, 0.08, 8, 28), X.mat(locked ? '#888888' : rec.done ? '#ffd060' : '#4aff8a', 'glow')); ring.rotation.x = PI / 2; ring.position.y = 0.2; g.add(ring);
  if (!locked) { const beam = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 4, 24, 1, true), new T.MeshBasicMaterial({ color: rec.done ? 0xffd060 : 0x4aff8a, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); beam.position.y = 2; g.add(beam); }
  else for (let k = -1.4; k <= 1.41; k += 0.35) { const bar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 4, 6), X.mat('#2a2a2a', 'shiny')); bar.position.set(k, 2, 0.3); g.add(bar); }
  const roses = (rec.arts || [false, false, false]).map(v => v ? '\u273F' : '\u00B7').join(' ');
  const sign = label(`${i + 1}. ${L.name}`, locked ? '\uD83D\uDD12 locked' : rec.done ? `${roses}${rec.extra ? '  \u2665' : ''}` : 'NEW', locked ? '#999999' : rec.done ? '#ffd060' : '#7aff8a');
  sign.position.set(o.x, 6.3, o.z); W.root.add(sign);
  const gt = { i, x: o.x + sn * 0.0, z: o.z, ring, locked, armed: true };
  gates.push(gt); return gt;
}

function gateMenu(gt) {
  const G = X.G, L = X.LEVELS[gt.i], rec = G.save.levels[gt.i] || {};
  G.mode = 'menu'; X.sfx('switch');
  X.$('gateTitle').textContent = `Act gate ${gt.i + 1}: ${L.name}`;
  X.$('gatePlace').textContent = L.place;
  X.$('gateBody').innerHTML = `<div class="lparty">${L.party.map(p => `<img src="${X.portraits[p]}" title="${X.CHARS[p].name}" alt="">`).join('')}</div>` +
    (rec.done ? `<div class="resrow"><span>Hidden roses</span><b>${(rec.arts || []).map(g => g ? '<i class="ag">&#10047;</i>' : '<i class="an">&#10047;</i>').join('')}</b></div><div class="resrow"><span>Best</span><b>${(rec.best || 0).toLocaleString()} studs ${rec.extra ? '&#10004;' : ''}</b></div>` : '<p>A new part of the story starts here.</p>');
  X.$('gStory').textContent = rec.done ? 'Replay Story' : 'Play the Story';
  X.$('gFree').classList.toggle('hide', !rec.done);
  const go = free => { X.audio.init(); G.startLevel(gt.i, free); };
  X.$('gStory').onclick = () => go(false);
  X.$('gFree').onclick = () => go(true);
  X.$('gStay').onclick = () => { X.sfx('switch'); G.showScreen(null); G.mode = 'play'; };
  G.showScreen('gate');
}

/* ---------- HUD: gold bricks and a little map ---------- */
let mapBase = null, mapCtx = null;
const MAP = { x1: -66, x2: 66, z1: -66, z2: 64 };
function hud() {
  const el = X.$('arts'); if (!el) return;
  el.innerHTML = `<span class="gbricks">&#9632; ${brickCount()} / ${BRICKS}</span>`;
}
function drawMapBase() {
  const S = 2, w = (MAP.x2 - MAP.x1) * S, h = (MAP.z2 - MAP.z1) * S;
  mapBase = document.createElement('canvas'); mapBase.width = w; mapBase.height = h;
  const g = mapBase.getContext('2d');
  g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, w, h);
  const boxes = W.root.children.filter(m => m.userData.box && m.userData.solid).map(m => m.userData.box).sort((a, b) => (a.y + a.h) - (b.y + b.h));
  boxes.forEach(b => {
    const top = b.y + b.h;
    const c = new T.Color(b.color); const k = top > 3 ? 0.62 : top > 1 ? 0.8 : 1;
    g.fillStyle = `rgb(${c.r * 255 * k | 0},${c.g * 255 * k | 0},${c.b * 255 * k | 0})`;
    g.fillRect((b.x - b.w / 2 - MAP.x1) * S, (b.z - b.d / 2 - MAP.z1) * S, b.w * S, b.d * S);
    if (top > 3) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.strokeRect((b.x - b.w / 2 - MAP.x1) * S, (b.z - b.d / 2 - MAP.z1) * S, b.w * S, b.d * S); }
  });
}
function drawMap(a) {
  const cv = X.$('minimap'); if (!cv) return;
  if (!mapCtx) mapCtx = cv.getContext('2d');
  const g = mapCtx, S = 2, R = cv.width, view = 70; // world units across
  g.save(); g.clearRect(0, 0, R, R);
  g.beginPath(); g.arc(R / 2, R / 2, R / 2 - 2, 0, PI * 2); g.clip();
  g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, R, R);
  const sc = R / view, yaw = X.G.views[0].yaw;
  g.translate(R / 2, R / 2); g.rotate(yaw); g.scale(sc / S, sc / S);
  g.drawImage(mapBase, -(a.pos.x - MAP.x1) * S, -(a.pos.z - MAP.z1) * S);
  const dot = (x, z, col, r, ch) => {
    const px = (x - a.pos.x) * S, pz = (z - a.pos.z) * S;
    g.save(); g.translate(px, pz); g.rotate(-yaw); g.scale(S / sc, S / sc);
    g.fillStyle = col; g.strokeStyle = '#000a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.fill(); g.stroke();
    if (ch) { g.fillStyle = '#201008'; g.font = `bold ${r * 1.5}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, 1); }
    g.restore();
  };
  gates.forEach(gt => dot(gt.x, gt.z, gt.locked ? '#999' : (X.G.save.levels[gt.i] || {}).done ? '#ffd060' : '#4aff8a', 8, String(gt.i + 1)));
  quests.forEach(q => { if (q.state !== 'done') dot(q.x, q.z, q.state === 'new' ? '#ffd040' : '#dddddd', 6, q.state === 'new' ? '!' : '?'); });
  items.forEach(it => { if (it.g.visible && !it.taken) dot(it.pos.x, it.pos.z, '#7ad8ff', 4); });
  g.restore();
  // the player, always in the middle, pointing the way they face
  g.save(); g.translate(R / 2, R / 2); g.rotate(-(a.yaw - yaw) + PI);
  g.fillStyle = '#ff3a4a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke();
  g.restore();
  g.strokeStyle = '#d4a017'; g.lineWidth = 4; g.beginPath(); g.arc(R / 2, R / 2, R / 2 - 2, 0, PI * 2); g.stroke();
  g.fillStyle = '#fff4d8'; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center';
  const nx = R / 2 + Math.sin(-yaw) * (R / 2 - 11) * -1, ny = R / 2 - Math.cos(yaw) * (R / 2 - 11);
  g.fillText('N', nx, ny + 4);
}

/* ---------- the city ---------- */
function build(W, G) {
  bricks.length = 0; items.length = 0; quests.length = 0; gates.length = 0; mapBase = null;
  const hs = hubSave();
  const PAVE = '#d8c8a8', PIAZZA = '#e8d8b8', GRASS = '#6a9a3a', WALLC = '#c8b898';

  // ground: the city (north of the river), the river Adige, and the south bank
  W.slab(-66, -66, 66, 44, 0, PAVE);
  W.slab(-66, 54, 66, 64, 0, '#7a9a4a');
  W.slab(-16, -14, 16, 14, 0.06, PIAZZA);
  const river = W.deco(new T.PlaneGeometry(140, 10), '#2a7aa8', 0, -1.2, 49, 'plain'); river.rotation.x = -PI / 2; river.castShadow = false;
  W.deco(new T.PlaneGeometry(140, 30), '#3a5a2a', 0, -3, 49, 'plain').rotation.x = -PI / 2;
  // bridges over the river (the middle one has low walls), and the island
  W.slab(-4, 43.5, 4, 54.5, 0.4, '#c8b090', 1.4); wall(-4, 44, -4, 54, 1.2, '#b8a080', 0.4); wall(4, 44, 4, 54, 1.2, '#b8a080', 0.4);
  W.slab(36, 43.5, 41, 54.5, 0.3, '#8a6a4a', 0.6);
  W.slab(-46, 46.5, -30, 51.5, 0.2, GRASS);
  // the city walls: 4 thick and 6 high, with a walk along the top and a parapet on the outside
  blk(-66, -66, 66, -62, 6, WALLC); blk(-66, -62, -62, 44, 6, WALLC); blk(62, -62, 66, 44, 6, WALLC);
  blk(-66, -66, 66, -65.4, 7, '#b8a888', 6); blk(-66, -62, -65.4, 44, 7, '#b8a888', 6); blk(65.4, -62, 66, 44, 7, '#b8a888', 6);
  for (let x = -60; x <= 60; x += 6) W.box(x, 6, -64.7, 1, 0.6, 0.6, '#b8a888', { solid: false });
  // towers on the corners
  [[-64, -64], [64, -64]].forEach(([x, z]) => { blk(x - 3, z - 3, x + 3, z + 3, 8.5, '#b8a888'); W.deco(new T.ConeGeometry(4.2, 3, 4), '#a8482a', x, 10, z, 'plain').rotation.y = PI / 4; });
  // stairs up to the wall walk: west wall (north of the orchard) and the east wall
  steps(-61.5, -4, 0, -1, 5, 1.2, 2.4, '#b8a888');
  steps(61.5, 8, 0, -1, 5, 1.2, 2.4, '#b8a888');

  /* the piazza: a fountain and a statue of the Prince */
  W.deco(new T.CylinderGeometry(2.6, 2.8, 0.7, 24), '#c8c0b0', 0, 0.41, 0, 'plain');
  W.deco(new T.CylinderGeometry(2.3, 2.3, 0.1, 24), '#5ab8d8', 0, 0.72, 0, 'glow');
  W.deco(new T.CylinderGeometry(0.35, 0.45, 2, 10), '#c8c0b0', 0, 1.4, 0, 'plain');
  W.deco(new T.CylinderGeometry(1, 0.7, 0.3, 14), '#c8c0b0', 0, 2.4, 0, 'plain');
  W.deco(new T.SphereGeometry(0.3, 10, 8), '#9ad8f0', 0, 2.8, 0, 'glow');
  W.addSolid(-2.5, 0, -2.5, 2.5, 0.75, 2.5);
  // market stalls along the edges are added by the set dresser; lamps at the corners
  [[-15, -13], [15, -13], [-15, 13], [15, 13]].forEach(([x, z]) => W.lampPost(x, z, 0.06));

  /* north-west: the Capulet palace, its square and its orchard */
  building(-38, -34, -20, -16, 11, '#e8c8a0', { trim: '#f0e6d0', doors: ['e'] });
  W.box(-20, 4.2, -25, 2, 0.4, 4, '#d8b890', { solid: false });
  for (let z = -26.8; z <= -23.2; z += 0.45) W.deco(new T.CylinderGeometry(0.06, 0.06, 0.8, 6), '#f0e0c0', -19.1, 5, z);
  W.banner(-19.95, 7.6, -28.5, '#8a1a2a', PI / 2, 2.6); W.banner(-19.95, 7.6, -21.5, '#8a1a2a', PI / 2, 2.6);
  // the orchard: grass, a wall all round with a way in on the east side, and Juliet's balcony on the north wall
  W.slab(-60, -60, -40, -38, 0.05, GRASS);
  wall(-61, -61, -39, -61, 4, '#c8a888'); wall(-61, -37, -39, -37, 3, '#c8a888');
  wall(-40, -61, -40, -52, 3, '#c8a888'); wall(-40, -47, -40, -37, 3, '#c8a888');
  W.box(-50, 0, -61.5, 10, 9, 1.4, '#e8c8a0');
  W.box(-50, 4.6, -60.2, 4, 0.4, 1.6, '#d8b890', { solid: false });
  for (let x = -51.8; x <= -48.2; x += 0.45) W.deco(new T.CylinderGeometry(0.07, 0.07, 0.8, 6), '#f0e0c0', x, 5.4, -59.5);
  W.deco(new T.BoxGeometry(1.6, 2.4, 0.1), '#ffd27a', -50, 6.2, -60.75, 'glow');
  [[-57, -44], [-44, -44], [-56, -52], [-45, -52]].forEach(([x, z]) => W.tree(x, z, 0.05));
  // houses around the palace square
  building(-60, -32, -44, -14, 8);
  building(-36, -60, -20, -40, 9);
  building(-16, -60, -8, -40, 10);

  /* north-east: Friar Laurence's church, the bell tower, the herb garden and the churchyard */
  building(16, -58, 34, -40, 12, '#ece4d4', { trim: '#d8c8a8', faces: ['s', 'w'] });
  W.deco(new T.BoxGeometry(2.4, 3.4, 0.1), '#ffd27a', 25, 7, -39.9, 'glow');
  W.deco(new T.CylinderGeometry(1.2, 1.2, 0.1, 20), '#ffcf70', 25, 9.4, -39.9, 'glow').rotation.x = PI / 2;
  // the bell tower, climbed by steps winding round it
  blk(34, -58, 40, -52, 14.4, '#e0d8c8');
  W.deco(new T.ConeGeometry(4.6, 4, 4), '#a8482a', 37, 17.6, -55, 'plain').rotation.y = PI / 4;
  [[34, -58], [40, -58], [34, -52], [40, -52]].forEach(([x, z]) => W.box(x + (x > 35 ? -0.3 : 0.3), 14.4, z + (z > -55 ? -0.3 : 0.3), 0.6, 1.6, 0.6, '#e0d8c8'));
  const bell = W.deco(new T.CylinderGeometry(0.5, 0.9, 1.2, 14), '#c89a2a', 37, 15.4, -55, 'shiny');
  const tw = [[35, -51, 1.2], [37, -51, 2.4], [39, -51, 3.6], [41, -51, 4.8], [41, -53, 6], [41, -55, 7.2], [41, -57, 8.4], [41, -59, 9.6], [39, -59, 10.8], [37, -59, 12], [35, -59, 13.2]];
  tw.forEach(([x, z, t]) => blk(x - 1, z - 1, x + 1, z + 1, t, '#d8c8a8', t - 1.2 > 0 ? t - 1.2 : 0));
  // the herb garden
  W.slab(8, -34, 30, -14, 0.05, GRASS);
  wall(8, -34, 8, -26, 1.2, '#b8a080', 0.6); wall(8, -22, 8, -14, 1.2, '#b8a080', 0.6);
  for (let x = 12; x < 28; x += 4) { W.box(x, 0.05, -28, 2.4, 0.4, 1.4, '#7a4a2a', { solid: false }); for (let k = 0; k < 4; k++) W.deco(new T.SphereGeometry(0.25, 8, 6), X.pick(['#5aa03a', '#7aba4a', '#a0c050', '#c050d0']), x - 0.9 + k * 0.6, 0.6, -28 + X.rnd(-0.3, 0.3), 'plain'); }
  // the churchyard and the Capulet tomb
  W.slab(42, -60, 61, -36, 0.05, '#4a6a3a');
  wall(42, -60, 42, -48, 1.4, '#9a9aa0', 0.6); wall(42, -44, 42, -36, 1.4, '#9a9aa0', 0.6); wall(42, -36, 61, -36, 1.4, '#9a9aa0', 0.6);
  blk(48, -61, 58, -53, 6, '#9a9aa6');
  W.box(53, 6, -57, 11, 0.6, 9, '#7a7a80', { solid: false });
  W.deco(new T.ConeGeometry(6.6, 2, 4), '#6a6a72', 53, 7.6, -57, 'plain').rotation.y = PI / 4;
  [[44.5, -40], [59, -40], [44.5, -50]].forEach(([x, z]) => W.cypress(x, z, 0.05, 6));
  // houses
  building(44, -32, 60, -12, 9);
  building(36, -32, 40, -12, 7, null, { faces: ['w', 'e'] });

  /* south-east: the Montague house and its courtyard */
  building(22, 8, 44, 22, 10, '#d8a878', { trim: '#f0e6d0', doors: ['s'] });
  W.banner(28, 6.5, 22.06, '#2a4a8a', 0, 2.4); W.banner(38, 6.5, 22.06, '#2a4a8a', 0, 2.4);
  wall(22, 22, 22, 40, 3, '#c8a080'); wall(44, 22, 44, 40, 3, '#c8a080'); wall(22, 40, 30, 40, 3, '#c8a080'); wall(36, 40, 44, 40, 3, '#c8a080');
  W.slab(23, 23, 43, 39, 0.05, '#c8b898');
  building(48, 8, 60, 40, 8);
  building(8, 18, 18, 40, 8);

  /* south: the old Roman arena (rings of seats, open to the north) */
  const ring = (r1, r2, top, col) => {
    const cx = -26, cz = 28;
    blk(cx - r2, cz - r2, cx - r1, cz + r2, top, col); blk(cx + r1, cz - r2, cx + r2, cz + r2, top, col);
    blk(cx - r1, cz + r1, cx + r1, cz + r2, top, col);
    blk(cx - r1, cz - r2, cx - 2.5, cz - r1, top, col); blk(cx + 2.5, cz - r2, cx + r1, cz - r1, top, col);
  };
  ring(9, 11, 1.2, '#d8b890'); ring(11, 13, 2.4, '#c8a880'); ring(13, 15, 3.6, '#d8b890');
  W.slab(-35, 19, -17, 37, 0.05, '#e8d0a0');

  /* south-west: rooftops to run across */
  building(-62, 6, -50, 18, 4, null, { roof: false, faces: ['s', 'e'] });
  building(-48, 6, -40, 18, 5.6, null, { roof: false, faces: ['s', 'w', 'e'] });
  building(-38, 6, -30, 18, 7.2, null, { roof: false, faces: ['s', 'w'] });
  steps(-49.5, 19.5, -1, 0, 4, 1.0, 2, '#c8a888');
  [-56, -44, -34].forEach((x, k) => W.box(x, [4, 5.6, 7.2][k], 6.6, 1.2, 0.5, 1.2, '#a8482a', { solid: false }));
  building(-62, 24, -46, 40, 8);
  building(-60, -8, -46, 2, 7);

  /* north of the piazza: an open loggia with a roof you can climb onto */
  for (let x = -1; x <= 13; x += 3.5) [-48, -41].forEach(z => { W.box(x, 0, z, 0.8, 4, 0.8, '#ece4d4'); });
  blk(-1.6, -48.6, 13.6, -40.4, 4.4, '#d8c8a8', 4);
  W.box(6, 4.4, -44.5, 15.6, 0.3, 8.6, '#a8482a', { solid: false, top: false });
  for (let i = 0; i < 4; i++) W.box(15 + i * 1.0, 0, -44.5, 1, 4.4 - i * 1.1, 2.4, '#d8c8a8');
  W.studLine(0, -44.5, 12, -44.5, 7, 4.7);
  W.rug(6, -44.5, 12, 4, '#8a1a2a', '#d4a017', 0);
  /* trees along the main streets, and the farmland across the river */
  for (let x = -54; x <= 54; x += 9) if (Math.abs(x) > 18) { W.cypress(x, -4.5, 0, 5); W.cypress(x, 4.5, 0, 5); }
  for (let z = -36; z <= -18; z += 6) { W.tree(-5, z, 0); W.tree(5, z, 0); }
  for (let x = -60; x <= 60; x += 7) W.cypress(x, 62, 0, 4.5);
  building(18, 56, 30, 61, 5, '#e0c8a0', { faces: ['n'] });
  [[-20, 58], [-14, 59], [44, 58]].forEach(([x, z]) => W.breakable('hay', x, z, { rot: X.rnd(0, 3) }));

  /* ---------- the act gates ---------- */
  GATES.forEach((o, i) => gate(i, o));

  /* ---------- gold bricks with puzzles ---------- */
  // 1. the top of the bell tower
  goldBrick('tower', 35.4, 14.4, -56.6, { name: 'The top of the bell tower' });
  W.studLine(35, -51, 41, -59, 8, 3);
  // 2. the far end of the rooftops
  goldBrick('roofs', -34, 7.2, 12, { name: 'Over the rooftops' });
  W.studLine(-60, 12, -52, 12, 5, 4); W.studLine(-46, 12, -42, 12, 3, 5.6); W.studLine(-37, 12, -35, 12, 2, 7.2);
  // 3. the north-west corner of the city wall
  goldBrick('wall', -63.5, 6, -58, { name: 'The corner of the city wall' });
  W.studLine(-63.5, -10, -63.5, -56, 12, 6);
  // 4. the Nurse smashes a cracked wall in the Montague courtyard
  W.cracked(33, 0, 40, 6, 3, 1, { id: 'h_crack', color: '#c8a080' });
  goldBrick('crack', 40, 0.05, 36, { name: 'The Montague courtyard' });
  // 5. Balthasar hits the target on the palace and the cellar gate opens
  blk(-38, -14, -37, -10, 3.2, '#d8b890'); blk(-31, -14, -30, -10, 3.2, '#d8b890'); blk(-38, -15, -30, -14, 3.2, '#d8b890');
  blk(-38, -10.5, -35.5, -9.5, 3.2, '#d8b890'); blk(-32.5, -10.5, -30, -9.5, 3.2, '#d8b890'); blk(-38.2, -15, -29.8, -9.3, 3.6, '#c8a888', 3.2);
  W.door('h_cellar', -34, -10, 3, 3.2, { style: 'gate' });
  W.target(-29.7, 2.2, -12, 'h_cellar', { rotY: PI / 2 });
  goldBrick('cellar', -34, 0, -12, { name: 'The Capulet cellar' });
  // 6. Juliet throws her ladder at the ring on the Montague house: steps up to its roof
  W.ring(33, 7.5, 22.2, 'h_ring');
  W.on('h_ring', () => W.popIn(() => { for (let i = 0; i < 8; i++) W.box(24 + i * 1.0, 0, 24.2, 1, 1.25 * (i + 1), 2, '#c8a080'); }));
  goldBrick('ring', 33, 10, 15, { name: 'The Montague roof' });
  // 7. Friar Laurence walks through the poison weeds in the herb garden to pull the lever
  wall(22, -34.6, 22, -25, 2.6, '#b8a080', 0.6); wall(30, -34.6, 30, -25, 2.6, '#b8a080', 0.6); wall(22, -34.6, 30, -34.6, 2.6, '#b8a080', 0.6);
  W.flame(22.3, -27.5, 29.7, -25, { id: 'h_weeds', back: [26, -22.5], y: 0.05 });
  W.lever(26, -30, 'h_weeds', { y: 0.05 });
  goldBrick('weeds', 26, 0.05, -32.5, { name: "The Friar's secret herbs" });
  // 8. Benvolio sneaks past the lookout lantern in the orchard
  W.eye(-50, -45, 3.2, { back: [-43, -42] });
  W.lever(-52, -46.5, 'h_eyelever', { y: 0.05 });
  W.door('h_shed', -58, -55, 2.4, 2.8, { style: 'gate' });
  blk(-61, -58, -59.2, -52, 3, '#a87a50'); blk(-56.8, -58, -55, -52, 3, '#a87a50'); blk(-61, -58.8, -55, -58, 3, '#a87a50'); W.box(-58, 3, -55, 6, 0.4, 6.4, '#a8482a', { solid: false });
  W.on('h_eyelever', () => W.trigger('h_shed'));
  goldBrick('eye', -58, 0, -57, { name: 'The gardener\u2019s shed' });
  // 9. build a bridge to the island
  W.build(-38, 42.5, () => { W.slab(-40, 43.5, -36, 47, 0.2, '#8a6a4a', 0.4); }, { label: 'Build a bridge' });
  goldBrick('island', -38, 0.2, 49.5, { name: 'The island in the river' });
  W.studRing(-38, 49, 3, 8, 0.2, 25);
  // 10. Romeo leaps onto the old column by the arena
  W.box(-6, 0, 18, 2.2, 4.2, 2.2, '#e0d0b0');
  W.deco(new T.CylinderGeometry(0.9, 1, 3.6, 12), '#e8dcc0', -6, 6.2, 18, 'plain');
  goldBrick('column', -6, 4.2, 18, { name: 'On top of the old column' });
  const hc = W.hintIcon(-6, 5.6, 19.4, 'romeo'); W.updaters.push(() => { const b = bricks.find(b => b.id === 'column'); if (b && b.taken && hc.on) hc.hide(); });

  /* ---------- side quests ---------- */
  // 11. Peter has dropped the guest list
  const pq = quest({ id: 'peter', who: 'peter', x: -12, z: -30, ry: PI / 2,
    ask: [
      { who: 'peter', text: '“Find them out whose names are written here!” My master gave me a list of everyone invited to the feast...' },
      { who: 'peter', text: '...but I cannot read, and now I have dropped it somewhere! I ran past the arena and along the river. Please help me find it!' }],
    remind: () => [{ who: 'peter', text: 'The guest list! I think I dropped it near the arena, by the river.' }],
    thanks: [{ who: 'peter', text: 'My list! Now I only need someone who can read it. Here, take this for your trouble!' }],
    ready: () => pq.item.taken });
  pq.item = questItem(pq, -44, 0, 41.5, ITEM.letter);
  pq.start = () => { pq.item.g.visible = true; };
  pq.brick = goldBrick('peter', -10.5, 0, -30, { hidden: true, name: "Peter's reward" });
  // 12. Friar Laurence needs five herbs from around the city
  const herbsAt = [[52, 0.05, -44], [-26, 0.05, 22.5], [52, 0, 42], [-63.5, 6, -30], [10, 0, 58]];
  const fq = quest({ id: 'friar', who: 'friar', x: 12, z: -18, ry: -PI / 2,
    ask: [
      { who: 'friar', text: '“Within the infant rind of this weak flower poison hath residence and medicine power.”' },
      { who: 'friar', text: 'I am making medicines, but I am missing five herbs. They grow in odd corners of Verona: the churchyard, the arena, by the river near the Montague houses, up on the city wall and across the river.' }],
    remind: () => [{ who: 'friar', text: `You have found ${fq.herbs.filter(h => h.taken).length} of the 5 herbs. Look for the glowing purple flowers.` }],
    thanks: [{ who: 'friar', text: 'All five! “Virtue itself turns vice, being misapplied.” I will use them only for good. Bless you!' }],
    ready: () => fq.herbs.every(h => h.taken) });
  fq.herbs = herbsAt.map(p => questItem(fq, p[0], p[1], p[2], ITEM.herb));
  fq.start = () => fq.herbs.forEach(h => { h.g.visible = true; });
  fq.brick = goldBrick('friar', 12, 0.05, -20, { hidden: true, name: "The Friar's thanks" });
  // 13. Sampson races you round the piazza
  const raceAt = [[0, 18], [14, 30], [-6, 42], [-30, 8], [-16, -6], [-4, -16], [10, -8], [0, 8]];
  const sq = quest({ id: 'race', who: 'sampson', x: 6, z: 16, ry: PI,
    ask: [
      { who: 'sampson', text: '“Do you bite your thumb at us, sir?” Ha! Prove you are quick, Montague. Race me!' },
      { who: 'sampson', text: 'Run through all 8 glowing rings, in order, in 50 seconds. Go!' }],
    remind: () => [{ who: 'sampson', text: 'Too slow! Talk to me again to try once more. 8 rings in 50 seconds.' }],
    thanks: [{ who: 'sampson', text: 'Hmph. Faster than a Capulet... this time. Fine, take it!' }],
    ready: () => sq.won });
  sq.markers = raceAt.map(([x, z]) => {
    const g = new T.Group(); g.position.set(x, 0, z); W.root.add(g); g.visible = false;
    const r = new T.Mesh(new T.TorusGeometry(1.3, 0.12, 8, 28), X.mat('#7ad8ff', 'glow')); r.position.y = 1.4; g.add(r);
    return { g, x, z, r };
  });
  sq.start = sq.restart = () => { sq.t = 50; sq.n = 0; sq.on = true; sq.markers.forEach((m, k) => { m.g.visible = k === 0; }); };
  sq.brick = goldBrick('race', 6, 0.06, 18, { hidden: true, name: 'Faster than Sampson' });
  // 14. the Prince wants the brawlers in the arena stopped
  const bq = quest({ id: 'brawl', who: 'prince', x: -14, z: 10, ry: PI / 2,
    ask: [
      { who: 'prince', text: '“Rebellious subjects, enemies to peace!” The Capulet servants are brawling in the old arena again.' },
      { who: 'prince', text: 'Go and stop them, and I will reward you.' }],
    remind: () => [{ who: 'prince', text: `There are still ${bq.foes.filter(e => !e.dead).length} brawlers in the arena.` }],
    thanks: [{ who: 'prince', text: 'Peace at last, for now. Verona thanks you.' }],
    ready: () => bq.foes && bq.foes.length && bq.foes.every(e => e.dead) });
  bq.start = () => { bq.foes = [[-31, 24], [-21, 24], [-26, 27], [-31, 29], [-21, 29], [-26, 22]].map(([x, z], k) => W.enemy(k === 2 ? 'brute' : k % 3 === 1 ? 'archer' : 'guard', x, z, { awake: true })); X.G.toast('The brawlers are in the <b>arena</b>!', 3); };
  bq.brick = goldBrick('brawl', -14, 0.06, 12, { hidden: true, name: "The Prince's reward" });
  // 15. Lady Capulet has lost the Nurse's fan on the city wall
  const lq = quest({ id: 'fan', who: 'ladycap', x: -18, z: -14, ry: PI / 4,
    ask: [
      { who: 'ladycap', text: 'The Nurse is forever calling “Peter, my fan!” And now the wind has blown it up onto the city wall, by the east tower.' },
      { who: 'ladycap', text: 'Climb up and fetch it, would you? There are stairs up to the wall walk.' }],
    remind: () => [{ who: 'ladycap', text: 'The fan is up on the east city wall, near the north tower.' }],
    thanks: [{ who: 'ladycap', text: 'Thank you! Now she can hide her face again. Here.' }],
    ready: () => lq.item.taken });
  lq.item = questItem(lq, 63.5, 6, -56, ITEM.fan);
  lq.start = () => { lq.item.g.visible = true; };
  lq.brick = goldBrick('fan', -18, 0.06, -12.5, { hidden: true, name: "Lady Capulet's thanks" });

  quests.forEach(q => { setMark(q); if (q.state === 'done') { /* reward already given */ } });
  // a few Capulet servingmen looking for trouble
  [[18, -4], [-36, 2], [4, -50], [50, 2], [-6, 30]].forEach(([x, z], k) => W.enemy(k % 2 ? 'guard' : 'watch', x, z));
  // the Chorus by the start
  W.npc('chorus', -3, 0.06, 9, 0.3, { key: 'chorus' });

  /* ---------- every frame ---------- */
  W.updaters.push(function (dt, a) {
    const G = X.G; if (!a) return;
    const ps = G.party.filter(m => m.isPlayer && !m.dead);
    // gold bricks
    bricks.forEach(b => { if (b.taken || b.hidden) return; b.g.rotation.y += dt * 2; b.g.position.y = b.baseY + Math.sin(G.t * 3) * 0.12; if (ps.some(m => m.pos.distanceTo(b.pos) < 1.4)) collectBrick(b); });
    // quest pickups
    items.forEach(it => { if (it.taken || !it.g.visible) return; it.g.rotation.y += dt * 2; if (ps.some(m => m.pos.distanceTo(it.pos) < 1.4)) { it.taken = true; W.root.remove(it.g); X.sfx('heart'); W.sparkle(it.pos, 0x7ad8ff, 12); G.toast(it.q.id === 'friar' ? `Herb found! (${it.q.herbs.filter(h => h.taken).length} of 5)` : 'Found it! Take it back to <b>' + X.CHARS[it.q.who].name + '</b>.', 2.5); setMark(it.q); } });
    // talking to townspeople
    if (G.mode === 'play') quests.forEach(q => {
      const d = Math.hypot(a.pos.x - q.x, a.pos.z - q.z), was = q.near;
      q.near = d < 2.2 && Math.abs(a.pos.y - (q.y || 0)) < 1.5;
      q.npc.f.root.rotation.y = Math.atan2(a.pos.x - q.x, a.pos.z - q.z) * (d < 6 ? 1 : 0) + (d < 6 ? 0 : (q.ry || 0));
      if (q.near && !was && q.state !== 'done') talk(q);
    });
    quests.forEach(q => { if (q.mark.visible) q.mark.position.y = (q.y || 0) + 3.1 + Math.sin(G.t * 3) * 0.12; });
    // the race
    if (sq.on && G.mode === 'play') {
      sq.t -= dt;
      const m = sq.markers[sq.n]; m.r.rotation.y += dt * 2;
      if (ps.some(p => Math.hypot(p.pos.x - m.x, p.pos.z - m.z) < 1.8)) {
        X.sfx('stud'); W.sparkle(new T.Vector3(m.x, 1.4, m.z), 0x7ad8ff, 10); m.g.visible = false; sq.n++;
        if (sq.n >= sq.markers.length) { sq.on = false; sq.won = true; X.sfx('win'); G.toast(`Done with ${Math.ceil(sq.t)} seconds to spare! Go back to <b>Sampson</b>.`, 3); setMark(sq); }
        else sq.markers[sq.n].g.visible = true;
      }
      if (sq.on) { X.$('hubTimer').textContent = `Ring ${sq.n + 1} of 8 \u00B7 ${Math.max(0, Math.ceil(sq.t))}s`; X.$('hubTimer').classList.remove('hide'); }
      if (sq.on && sq.t <= 0) { sq.on = false; sq.markers.forEach(m => { m.g.visible = false; }); X.sfx('hurt'); G.toast('Out of time! Talk to <b>Sampson</b> to try again.', 3); }
    }
    if (!sq.on) X.$('hubTimer').classList.add('hide');
    if (bq.state === 'active') setMark(bq);
    // the act gates
    gates.forEach(gt => {
      gt.ring.rotation.z += dt;
      const on = Math.hypot(a.pos.x - gt.x, a.pos.z - gt.z) < 1.3 && a.pos.y < 1.5;
      if (on && gt.armed && G.mode === 'play' && !a.dead) {
        gt.armed = false;
        if (gt.locked) G.toast(`<b>${X.LEVELS[gt.i].name}</b> opens when you finish <b>${X.LEVELS[gt.i - 1].name}</b>.`, 3);
        else gateMenu(gt);
      }
      if (!on) gt.armed = true;
    });
    bell.rotation.z = Math.sin(G.t * 1.5) * 0.15;
    drawMap(a);
  });

  drawMapBase();
  hud();
  X.$('minimap').classList.remove('hide');

  // where to start: by the gate of the act just played, or in the piazza
  const from = X.HUB.from, gt = from != null && GATES[from];
  let start = [0, 0.06, 7];
  if (gt) { const c = Math.cos(gt.ry), sn = Math.sin(gt.ry); start = [gt.x + sn * 3.2, 0.1, gt.z + c * 3.2]; gates[from].armed = false; }
  return { start, theme: DAY, themeAt };
}
// which kind of set dressing goes where
function themeAt(x, z, color) {
  const c = new T.Color(color);
  if (x > 41 && z < -35 && z > -61) return 'grave';
  if (c.g > c.r && c.g > c.b) return 'garden';
  if (Math.abs(x) < 17 && Math.abs(z) < 15) return 'market';
  if (x > -42 && x < -10 && z > 10 && z < 44) return 'square';
  return 'street';
}

X.HUB = {
  name: 'Verona', place: 'Free roam: the city between the acts', party: [], artifacts: [], from: null,
  build(W, G) {
    const cfg = build(W, G);
    try { X.dress(W, 5, cfg); } catch (e) { console.error(e); }
    W.flushBatch();
    return cfg;
  },
  hud, _bricks: bricks, _quests: quests,
  intro() {
    const hs = hubSave(); if (hs.intro) return null;
    hs.intro = true; persist();
    return [
      { who: 'chorus', text: 'Welcome to fair Verona! This is the city where our story happens. Walk anywhere you like.' },
      { who: 'chorus', text: 'Each act of the play begins at a glowing <b>gate</b>. The first one is right here by the market. The little map shows where the gates are.' },
      { who: 'chorus', text: 'Hidden all over the city are <b>15 gold bricks</b>: up high, behind puzzles, and given by townspeople who need help. Look for the <b>!</b> over their heads.' }
    ];
  }
};
})(window.XB);
