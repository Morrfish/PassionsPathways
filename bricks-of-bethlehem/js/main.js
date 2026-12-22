/* Bricks of Bethlehem: game state, characters and their powers, camera, HUD, menus, cutscenes, saving, controller support and the main loop. */
(function (X) {
'use strict';
const T = THREE, W = X.W, $ = X.$, rnd = X.rnd;
const G = X.G = { mode: 'boot', hp: 4, maxHp: 4, levelStuds: 0, party: [], active: 0, boss: null, level: -1, free: false, t: 0 };
const GRAV = 28;

/* ---------- save ---------- */
const SAVE_KEY = 'bethbricks-v1';
let save;
try { save = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
if (!save || typeof save !== 'object') save = {};
save.levels = save.levels || {}; save.bank = save.bank || 0; save.shop = save.shop || {}; save.unlocked = save.unlocked || 1;
G.save = save;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
G.persist = persist;
// the level being played: a story chapter, or the hub town
function curL() { return G.level === 'hub' ? X.HUB : X.LEVELS[G.level]; }
// studs picked up in a hub town go straight to the bank
function bankHub() { if (G.level === 'hub' && G.levelStuds > 0) { save.bank += G.levelStuds; G.levelStuds = 0; studShown = 0; persist(); } }
window.addEventListener('pagehide', () => bankHub());
function heroesUnlocked() {
  const s = new Set();
  X.LEVELS.forEach((L, i) => { if (i === 0 || save.levels[i - 1] && save.levels[i - 1].done) (L.party || []).forEach(p => s.add(p)); if (save.levels[i] && save.levels[i].done) (L.joins || []).forEach(p => s.add(p)); });
  SHOP.forEach(it => { if (it.hero && save.shop[it.id]) s.add(it.id); });
  if (s.has('jesus') && save.levels[X.LEVELS.length - 1] && save.levels[X.LEVELS.length - 1].done) s.add('jesusrisen');
  return X.HEROES.concat(SHOP.filter(it => it.hero).map(it => it.id)).filter(h => s.has(h));
}
G.heroesUnlocked = heroesUnlocked;

/* ---------- renderer ---------- */
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(50, 1, 0.1, 400);
const hemi = new T.HemisphereLight(0xdde6ff, 0x5a4a3a, 0.9); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff2dd, 1.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 }); sun.shadow.bias = -0.0008;
scene.add(sun); scene.add(sun.target);
G.scene = scene; G.camera = camera;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 68 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------- weather ---------- */
let weather = null;
function setWeather(kind) {
  if (weather) { scene.remove(weather.pts); weather = null; }
  if (!kind) return;
  const n = kind === 'snow' ? 900 : kind === 'embers' ? 300 : 700;
  const geo = new T.BufferGeometry(); const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-25, 25); pos[i * 3 + 1] = rnd(0, 20); pos[i * 3 + 2] = rnd(-25, 25); }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const mat = new T.PointsMaterial({ color: kind === 'snow' ? 0xffffff : kind === 'embers' ? 0xff8a30 : 0x9ab0d0, size: kind === 'rain' ? 0.06 : 0.14, transparent: true, opacity: 0.8, depthWrite: false });
  const pts = new T.Points(geo, mat); scene.add(pts);
  weather = { pts, kind, n };
}
function updateWeather(dt, c) {
  if (!weather) return;
  const p = weather.pts.geometry.attributes.position.array, k = weather.kind;
  const fall = k === 'snow' ? 2 : k === 'embers' ? -1.2 : 14;
  for (let i = 0; i < weather.n; i++) {
    p[i * 3 + 1] -= fall * dt; p[i * 3] += (k === 'snow' ? Math.sin(G.t + i) * 0.5 : 0) * dt;
    if (p[i * 3 + 1] < 0) p[i * 3 + 1] += 20; if (p[i * 3 + 1] > 20) p[i * 3 + 1] -= 20;
  }
  weather.pts.geometry.attributes.position.needsUpdate = true;
  weather.pts.position.set(c.x, 0, c.z);
}

/* ---------- input (player 1 and player 2) ---------- */
// Player 1: WASD (or arrows when player 2 isn't on the keyboard), Space jump, F use, E power, Q switch, Z/C swing the camera.
// Player 2: arrows, I jump, O use, P power, U switch. Or a second controller (press Start on it to join).
const keys = {};
const mkIn = () => ({ mx: 0, mz: 0, jump: false, jumpHeld: false, attack: false, attackHeld: false, special: false, swap: false, build: false, swapTo: -1, pause: false, cam: 0, zoom: 0, edge: { jump: false, attack: false, special: false, swap: false, pause: false } });
const IN = [mkIn(), mkIn()];
const I = IN[0], edge = I.edge;
G.IN = IN;
G.p2 = null; // { src: 'keys' or a controller number, idx: party index (-1 while waiting) }
G.input = 'keys';
const p2keys = () => G.p2 && G.p2.src === 'keys';
addEventListener('keydown', e => {
  if (e.repeat) { keys[e.code] = true; return; }
  keys[e.code] = true; G.input = 'keys';
  X.audio.init();
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (G.mode === 'cine') { if (['Space', 'Enter', 'KeyF', 'KeyJ', 'KeyE', 'KeyI', 'KeyO'].includes(e.code)) cineNext(); if (e.code === 'Escape') cineSkip(); return; }
  if (G.mode === 'play' && e.code === 'KeyI' && !G.p2) { G.joinP2('keys'); return; }
  if (p2keys()) {
    const e2 = IN[1].edge;
    if (e.code === 'KeyI') e2.jump = true;
    if (e.code === 'KeyO') e2.attack = true;
    if (e.code === 'KeyP') e2.special = true;
    if (e.code === 'KeyU') e2.swap = true;
  }
  if (e.code === 'Space') edge.jump = true;
  if (e.code === 'KeyF' || e.code === 'KeyJ') edge.attack = true;
  if (e.code === 'KeyE' || e.code === 'KeyK') edge.special = true;
  if (e.code === 'KeyQ' || e.code === 'Tab') edge.swap = true;
  if (e.code === 'Escape' || (e.code === 'KeyP' && !p2keys())) edge.pause = true;
  if (e.code === 'KeyR') G.camYawT = 0;
  if (e.code === 'KeyM') { X.audio.setMuted(!X.audio.muted); toast(X.audio.muted ? 'Sound off' : 'Sound on'); }
  const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) I.swapTo = n - 1;
});
addEventListener('keyup', e => { keys[e.code] = false; });
let dragX = null;
renderer.domElement.addEventListener('mousedown', e => {
  X.audio.init(); if (G.mode === 'cine') { cineNext(); return; }
  if (e.button === 0) { edge.attack = true; keys.Mouse0 = true; } if (e.button === 2) edge.special = true;
  if (e.button === 1) { dragX = e.clientX; e.preventDefault(); }
});
addEventListener('mouseup', e => { if (e.button === 0) keys.Mouse0 = false; if (e.button === 1) dragX = null; });
addEventListener('mousemove', e => { if (dragX != null) { G.camYawT -= (e.clientX - dragX) * 0.008; dragX = e.clientX; } });
renderer.domElement.addEventListener('wheel', e => { G.camDistT = X.clamp(G.camDistT + Math.sign(e.deltaY) * 0.1, 0.6, 1.7); }, { passive: true });
renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
// touch controls
const touch = { on: false, id: null, sx: 0, sy: 0, x: 0, y: 0, btn: {} };
function setupTouch() {
  const stick = $('stick'), knob = $('knob');
  const tz = $('touchZone');
  tz.addEventListener('touchstart', e => {
    X.audio.init();
    for (const t of e.changedTouches) if (touch.id === null) { touch.id = t.identifier; touch.sx = t.clientX; touch.sy = t.clientY; touch.x = 0; touch.y = 0; stick.style.left = (t.clientX - 60) + 'px'; stick.style.top = (t.clientY - 60) + 'px'; stick.classList.add('on'); }
    e.preventDefault();
  }, { passive: false });
  tz.addEventListener('touchmove', e => {
    for (const t of e.changedTouches) if (t.identifier === touch.id) { let dx = t.clientX - touch.sx, dy = t.clientY - touch.sy; const l = Math.hypot(dx, dy); if (l > 50) { dx *= 50 / l; dy *= 50 / l; } touch.x = dx / 50; touch.y = dy / 50; knob.style.transform = `translate(${dx}px,${dy}px)`; }
    e.preventDefault();
  }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === touch.id) { touch.id = null; touch.x = touch.y = 0; knob.style.transform = ''; stick.classList.remove('on'); } };
  tz.addEventListener('touchend', end); tz.addEventListener('touchcancel', end);
  document.querySelectorAll('[data-btn]').forEach(b => {
    const k = b.dataset.btn;
    b.addEventListener('touchstart', e => { X.audio.init(); touch.btn[k] = true; if (G.mode === 'cine') { cineNext(); e.preventDefault(); return; } edge[k] = true; b.classList.add('down'); e.preventDefault(); }, { passive: false });
    const up = e => { touch.btn[k] = false; b.classList.remove('down'); e.preventDefault(); };
    b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
  });
}
addEventListener('touchstart', () => { if (!touch.on) { touch.on = true; document.body.classList.add('touch'); } }, { once: false, passive: true });
let padPrev = [];
function readInput() {
  const mv = [[0, 0], [0, 0]];
  const arrowsP1 = !p2keys();
  if (keys.KeyA || (arrowsP1 && keys.ArrowLeft)) mv[0][0] -= 1; if (keys.KeyD || (arrowsP1 && keys.ArrowRight)) mv[0][0] += 1;
  if (keys.KeyW || (arrowsP1 && keys.ArrowUp)) mv[0][1] -= 1; if (keys.KeyS || (arrowsP1 && keys.ArrowDown)) mv[0][1] += 1;
  if (!arrowsP1) { if (keys.ArrowLeft) mv[1][0] -= 1; if (keys.ArrowRight) mv[1][0] += 1; if (keys.ArrowUp) mv[1][1] -= 1; if (keys.ArrowDown) mv[1][1] += 1; }
  mv[0][0] += touch.x; mv[0][1] += touch.y;
  const held = [
    { jump: !!keys.Space || !!touch.btn.jump, attack: !!(keys.KeyF || keys.KeyJ || keys.Mouse0 || touch.btn.attack), build: !!keys.KeyB || !!touch.btn.build },
    { jump: p2keys() && !!keys.KeyI, attack: p2keys() && !!keys.KeyO, build: false }
  ];
  const cam = [(keys.KeyC || keys.Period ? 1 : 0) - (keys.KeyZ || keys.Comma ? 1 : 0) + (touch.btn.camR ? 1 : 0) - (touch.btn.camL ? 1 : 0), 0];
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (let pi = 0; pi < pads.length; pi++) {
    const p = pads[pi]; if (!p) continue;
    const who = G.p2 && G.p2.src === pi ? 1 : 0;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0, rx = p.axes[2] || 0, ry = p.axes[3] || 0;
    const b = i => p.buttons[i] && p.buttons[i].pressed;
    const now = { a: b(0), x: b(2), bb: b(1), y: b(3), st: b(9), sel: b(8), lb: b(4), rb: b(5), rs: b(11), up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, left: b(14) || ax < -0.6, right: b(15) || ax > 0.6 };
    const prev = padPrev[pi] || {};
    if (Object.keys(now).some(k => now[k]) && G.input !== 'pad') { G.input = 'pad'; G.refreshPrompts && G.refreshPrompts(); }
    const pressed = k => now[k] && !prev[k];
    const ed = IN[who].edge;
    if (G.mode === 'cine') {
      if (pressed('a') || pressed('x') || pressed('bb')) { X.audio.init(); cineNext(); }
      if (pressed('st')) cineSkip();
    } else if (G.mode === 'play') {
      if (pressed('st') && !G.p2 && pi > 0) G.joinP2(pi);
      else if (pressed('st')) ed.pause = true;
      if (Math.abs(ax) > 0.2) mv[who][0] += ax; if (Math.abs(ay) > 0.2) mv[who][1] += ay;
      if (b(14)) mv[who][0] -= 1; if (b(15)) mv[who][0] += 1; if (b(12)) mv[who][1] -= 1; if (b(13)) mv[who][1] += 1;
      if (Math.abs(rx) > 0.25) cam[who] += rx;
      if (Math.abs(ry) > 0.5) G.camDistT = X.clamp(G.camDistT + ry * 0.02, 0.6, 1.7);
      if (pressed('rs')) G.camYawT = 0;
      if (pressed('a')) { ed.jump = true; X.audio.init(); }
      if (pressed('x')) ed.attack = true;
      if (pressed('bb')) ed.special = true;
      if (pressed('y') || pressed('rb')) ed.swap = true;
      if (pressed('lb')) IN[who].swapBack = true;
      held[who].jump = held[who].jump || now.a; held[who].attack = held[who].attack || now.x;
    } else {
      // menus: D-pad or stick moves between buttons, A presses, B goes back, Start resumes
      if (pressed('up') || pressed('left')) menuMove(-1);
      if (pressed('down') || pressed('right')) menuMove(1);
      if (pressed('a')) { X.audio.init(); menuPress(); }
      if (pressed('bb')) menuBack();
      if (pressed('st')) { if (G.mode === 'pause') resume(); else menuPress(); }
    }
    padPrev[pi] = now;
  }
  for (let k = 0; k < 2; k++) {
    const P = IN[k];
    let mx = mv[k][0], mz = mv[k][1];
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    P.mx = mx; P.mz = mz; P.jumpHeld = held[k].jump; P.attackHeld = held[k].attack; P.build = held[k].build; P.cam = cam[k];
    P.jump = P.edge.jump; P.attack = P.edge.attack; P.special = P.edge.special; P.swap = P.edge.swap; P.pause = P.edge.pause;
    P.edge.jump = P.edge.attack = P.edge.special = P.edge.swap = P.edge.pause = false;
  }
}

/* ---------- controller menus ---------- */
function menuButtons() {
  const scr = [...document.querySelectorAll('.screen')].find(el => !el.classList.contains('hide'));
  if (!scr) return [];
  return [...scr.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
}
function menuFocus(b) { document.querySelectorAll('.padfocus').forEach(x => x.classList.remove('padfocus')); if (b) { b.classList.add('padfocus'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); } }
function menuMove(d) {
  const bs = menuButtons(); if (!bs.length) return;
  let i = bs.findIndex(b => b.classList.contains('padfocus'));
  i = i < 0 ? 0 : (i + d + bs.length) % bs.length;
  menuFocus(bs[i]); X.sfx('switch');
}
function menuPress() {
  const bs = menuButtons(); if (!bs.length) return;
  const b = bs.find(x => x.classList.contains('padfocus')) || bs[0];
  menuFocus(null); b.click();
  setTimeout(() => { if (G.input === 'pad') { const n = menuButtons(); if (n.length) menuFocus(n[0]); } }, 30);
}
function menuBack() {
  const bs = menuButtons();
  const back = bs.find(b => b.hasAttribute('data-back')) || bs.find(b => b.id === 'bResume') || bs.find(b => b.id === 'bResMap');
  if (back) { back.click(); setTimeout(() => { const n = menuButtons(); if (n.length && G.input === 'pad') menuFocus(n[0]); }, 30); }
}
G.menuFocusFirst = () => { if (G.input !== 'pad') return; const n = menuButtons(); if (n.length) menuFocus(n[0]); };
// button names for the current controls: keyboard, controller or touch
function keyName(k) {
  const pad = G.input === 'pad', tch = touch.on && !pad;
  const N = {
    jump: pad ? 'A' : tch ? 'Jump' : 'Space', use: pad ? 'X' : tch ? 'Use' : 'F', power: pad ? 'B' : tch ? 'Power' : 'E',
    swap: pad ? 'Y' : tch ? 'Swap' : 'Q', build: pad ? 'X' : tch ? 'Build' : 'F', pause: pad ? 'Start' : 'Esc', move: pad ? 'the left stick' : tch ? 'the left side of the screen' : 'WASD'
  };
  return N[k] || k;
}
X.keyName = keyName;
const keyText = t => (t || '').replace(/\{(jump|use|power|swap|build|pause|move)\}/g, (m, k) => keyName(k));
X.keyText = keyText;

/* ---------- party actors ---------- */
function makeActor(id) {
  const a = { id, form: id, pos: new T.Vector3(), vel: new T.Vector3(), yaw: Math.PI, onGround: false, jumps: 0, coyote: 0, attackT: 0, attackCd: 0, specCd: 0,
    invisible: false, isPlayer: false, dead: false, groundT: 0, lastSafe: new T.Vector3(), stuck: 0, aiAtk: rnd(0.5, 1), hookT: 0, glide: false };
  setForm(a, id);
  return a;
}
function setForm(a, form) {
  const pos = a.f ? a.f.root.position.clone() : null;
  if (a.f) W.root.remove(a.f.root);
  a.form = form;
  a.f = X.makeFig(form);
  if (pos) a.f.root.position.copy(pos);
  a.pos = a.f.root.position;
  const big = (X.CHARS[form].big || 1) > 1;
  a.r = big ? 0.5 : 0.32; a.h = big ? 2.4 : 1.55 * Math.max(0.75, X.CHARS[form].big || 1);
  a.def = X.CHARS[form];
  a.f.root.rotation.y = a.yaw;
  W.root.add(a.f.root);
  if (a.invisible) X.setFigOpacity(a.f, 0.18);
}
G.activeActor = () => G.party[G.active];
G.p2Actor = () => (G.p2 && G.p2.idx >= 0 ? G.party[G.p2.idx] : null);
G.players = () => [G.activeActor(), G.p2Actor()].filter(Boolean);
// pick a character for player 2: anyone in the party that player 1 isn't playing
function pickP2(prefer) {
  if (!G.p2) return;
  let i = prefer != null ? G.party.findIndex(m => m.id === prefer) : -1;
  if (i < 0 || i === G.active) i = G.party.findIndex((m, k) => k !== G.active);
  const old = G.p2.idx;
  G.p2.idx = i;
  G.party.forEach((m, k) => { m.isPlayer = k === G.active || k === i; m.p2 = k === i; });
  if (i >= 0 && i !== old) { const a = G.party[i]; a.lastSafe.copy(a.pos); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0x7ad8ff, 10); }
}
G.joinP2 = function (src) {
  if (G.mode !== 'play' && G.mode !== 'pause') return;
  G.p2 = { src, idx: -1 };
  pickP2();
  X.sfx('chime');
  const how = src === 'keys' ? 'Player 2 uses the <b>arrow keys</b>, <b>I</b> jump, <b>O</b> use, <b>P</b> power, <b>U</b> switch.' : `Player 2 uses <b>controller ${src + 1}</b>.` + (src === 0 ? ' Player 1 uses the keyboard.' : '');
  toast(`<b>Player 2 joined!</b> ${how}` + (G.p2.idx < 0 ? ' (Player 2 jumps in as soon as there is someone else in the party.)' : ''), 4.5);
  updatePartyHud();
};
G.leaveP2 = function () { if (!G.p2) return; const a = G.p2Actor(); if (a) { a.isPlayer = false; a.p2 = false; } G.p2 = null; toast('Player 2 left. Press <b>Start</b> on a second controller or <b>I</b> on the keyboard to join again.', 3); updatePartyHud(); };
G.switchP2 = function (dir) {
  if (!G.p2 || G.party.length < 2) return;
  const cur = G.p2Actor(); if (cur && cur.dead) return;
  let i = G.p2.idx;
  for (let k = 0; k < G.party.length; k++) { i = (i + (dir || 1) + G.party.length) % G.party.length; if (i !== G.active) break; }
  if (i === G.active || i === G.p2.idx) return;
  const old = cur;
  G.p2.idx = i;
  G.party.forEach((m, k) => { m.isPlayer = k === G.active || k === i; m.p2 = k === i; });
  const a = G.party[i]; a.vel.set(0, 0, 0); if (old && a.pos.distanceTo(old.pos) > 14) a.pos.copy(old.pos); a.lastSafe.copy(a.pos);
  X.sfx('switch'); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0x7ad8ff, 8);
  toast(`Player 2: <b>${a.def.name}</b>: ${a.def.powerText}`, 2.2);
  updatePartyHud();
};
function ability(a) { return X.CHARS[a.form].ability; }
// can this character solve a puzzle meant for charId? Same power counts, and Jesus can do anything.
function canSolve(a, charId) {
  if (!charId) return true;
  const ab = ability(a), need = X.CHARS[charId].ability;
  return ab === 'all' || a.id === charId || a.form === charId || (need !== 'none' && ab === need);
}
G.canSolve = canSolve;

/* ---------- messages ---------- */
let toastT = 0;
function toast(text, time) { const el = $('toast'); el.innerHTML = keyText(text); el.classList.add('on'); toastT = time || 2.6; }
G.message = toast;
G.updateHearts = () => updateHearts();
function hintBar(text) { text = keyText(text); const el = $('hint'); if (el._t !== text) { el._t = text; el.innerHTML = text || ''; el.classList.toggle('on', !!text); } }

/* ---------- studs and hearts ---------- */
G.addStuds = (v, pos) => {
  const mult = save.shop.x2 ? 2 : 1;
  G.levelStuds += v * mult;
  X.sfx(v >= 1000 ? 'bigstud' : 'stud');
  if (v >= 100 && pos) W.sparkle(pos, v >= 1000 ? 0x7ac8ff : 0xffe070, 4);
  bumpStuds();
};
let studShown = 0;
function bumpStuds() { $('studNum').classList.remove('bump'); void $('studNum').offsetWidth; $('studNum').classList.add('bump'); }
G.hurtPlayer = (n, from, who) => {
  const a = who || G.activeActor(); if (!a || a.dead || G.inv > 0 || G.mode !== 'play') return;
  if (save.shop.tough && Math.random() < 0.3) return;
  G.hp -= n; G.inv = 1.3; X.sfx('hurt');
  if (from) { const dx = a.pos.x - from.x, dz = a.pos.z - from.z, l = Math.hypot(dx, dz) || 1; a.vel.x = dx / l * 7; a.vel.z = dz / l * 7; a.vel.y = 5; }
  $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
  updateHearts();
  if (G.hp <= 0) killPlayer(a);
};
// a guard (or a lookout) spotted you: lose a heart and go back to the last checkpoint
G.caught = function (who, target) {
  const a = target || G.activeActor(); if (!a || a.dead || G.inv > 0 || G.mode !== 'play') return;
  X.sfx('caught'); G.hp -= 1; G.inv = 1.6; updateHearts();
  $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
  toast(X.pick(['Caught! "Hey! Where do you think you\'re going?"', 'Spotted! The guard walks you back.', 'Caught! "Nobody gets past me!"']) + ' Hide from the guards, or go around their lamplight.', 3);
  if (G.hp <= 0) { killPlayer(a); return; }
  // go back to the closest checkpoint somebody has already reached (levels go every which way now)
  const cps = W.checkpoints.filter(c => c.reached);
  const cp = (cps.length ? cps : W.checkpoints.filter(c => c.z >= a.pos.z - 0.5)).sort((p, q) => Math.hypot(p.x - a.pos.x, p.z - a.pos.z) - Math.hypot(q.x - a.pos.x, q.z - a.pos.z))[0];
  const to = cp ? new T.Vector3(cp.x, cp.y, cp.z) : a.lastSafe.clone();
  a.pos.copy(to); a.pos.y += 0.3; a.vel.set(0, 0, 0); a.lastSafe.copy(to);
  W.sparkle(a.pos, 0xffffff, 10);
};
G.splash = function (a) {
  if (!a.isPlayer || a.dead) return;
  X.sfx('splash'); W.puff(a.pos.clone(), 0xbfe0ff, 1.4, 0.8);
  G.hp -= 1; updateHearts(); if (G.hp <= 0) { killPlayer(a); return; }
  a.pos.copy(a.lastSafe); a.pos.y += 0.5; a.vel.set(0, 0, 0); G.inv = 1.5;
  toast('Splash! Only <b>Jesus</b> can walk on water.', 2);
};
function killPlayer(who) {
  const a = who || G.activeActor(); a.dead = true; a.deadT = 1.3;
  X.sfx('die');
  W.debris(new T.Vector3(a.pos.x, a.pos.y + 0.8, a.pos.z), [a.def.torso, a.def.legs, a.def.skin, a.def.hat.color || '#333'], 14, 1.2);
  a.f.root.visible = false;
  const lose = Math.min(2000, Math.floor(G.levelStuds * 0.1 / 10) * 10);
  G.levelStuds -= lose;
  if (lose > 0) { W.studBurst(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), Math.floor(lose / 2)); W.studs.slice(-24).forEach(s => { if (s.vel) s.life = 6; }); }
}
function respawn(who) {
  const a = who || G.activeActor(); a.dead = false; a.f.root.visible = true;
  G.hp = G.maxHp; G.inv = 2; updateHearts();
  a.pos.copy(a.lastSafe); a.pos.y += 0.3; a.vel.set(0, 0, 0);
  X.sfx('appear'); W.sparkle(a.pos, 0xffffff, 12);
}
function updateHearts() {
  let h = '';
  for (let i = 0; i < G.maxHp; i++) h += `<i class="${i < G.hp ? 'full' : ''}">&#9829;</i>`;
  $('hearts').innerHTML = h;
}

/* ---------- powers ---------- */
function facing(a) { return new T.Vector3(Math.sin(a.yaw), 0, Math.cos(a.yaw)); }
// Use: knock props apart into studs, and (for the strong) shift heavy cracked stones
function meleeHit(a, reach) {
  const fw = facing(a);
  let hit = false;
  const inFront = (x, z, r) => { const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz); return d < reach + (r || 0) && (d < 0.6 || (dx * fw.x + dz * fw.z) / d > 0.1); };
  for (const b of W.breakables.slice()) if (Math.abs(b.pos.y - a.pos.y) < 2 && inFront(b.pos.x, b.pos.z, b.r)) { W.hitBreakable(b, 1); hit = true; }
  const c = nearCrack(a, reach + 0.2);
  if (c) {
    if (['strong', 'all'].includes(ability(a))) { W.hitCracked(c); hit = true; }
    else if (a.isPlayer) { X.sfx('clank'); toast(`That stone is too heavy. Someone <b>strong</b> like <b>${X.CHARS[c.hint ? c.hint.charId : 'peter'].name}</b> can move it.`); }
  }
  return hit;
}
function nearCrack(a, reach) {
  for (const c of W.cracks) {
    const cx = X.clamp(a.pos.x, c.pos.x - c.w / 2, c.pos.x + c.w / 2), cz = X.clamp(a.pos.z, c.pos.z - c.d / 2, c.pos.z + c.d / 2);
    if (Math.hypot(cx - a.pos.x, cz - a.pos.z) < reach && a.pos.y < c.pos.y + c.h / 2 + 0.5 && a.pos.y > c.pos.y - c.h / 2 - 2) return c;
  }
  return null;
}
function nearTask(a) {
  let best = null, bd = Infinity;
  for (const t of W.tasks) {
    if (t.done || (t.needs && !W.isDone(t.needs))) continue;
    const d = Math.hypot(t.pos.x - a.pos.x, t.pos.z - a.pos.z);
    if (d < t.r && Math.abs(t.pos.y - a.pos.y) < 1.6 && d < bd) { bd = d; best = t; }
  }
  return best;
}
// try the power spot you are standing on. Returns true if it was handled.
function tryTask(a) {
  const t = nearTask(a); if (!t) return false;
  if (!canSolve(a, t.who)) { if (a.isPlayer) { X.sfx('clank'); toast(`<b>${X.CHARS[t.who].name}</b> is needed here: ${X.CHARS[t.who].power || 'only they can do this'}.`); } return true; }
  a.yaw = Math.atan2(t.pos.x - a.pos.x, t.pos.z - a.pos.z); a.attackT = 0.3;
  if (t.who === 'jesus' || ability(a) === 'all') X.sfx('heal');
  W.solveTask(t, a);
  return true;
}
function aimPoint(a, all) {
  const fw = facing(a);
  const from = new T.Vector3(a.pos.x, a.pos.y + 1.1, a.pos.z);
  let best = null, bestScore = Infinity;
  W.targets.forEach(t => {
    if (t.hit || !t.g.visible) return;
    const p = t.pos(), d = p.clone().sub(from), dist = d.length(); if (dist > 24 || dist < 0.3) return;
    const dot = (d.x * fw.x + d.z * fw.z) / (Math.hypot(d.x, d.z) || 1);
    if (!all && dot < 0.4 && dist > 3) return;
    const score = dist * (1.6 - dot);
    if (score < bestScore) { bestScore = score; best = p; }
  });
  return { from, to: best, any: !!best };
}
function beamTo(a, ap) {
  a.yaw = Math.atan2(ap.to.x - a.pos.x, ap.to.z - a.pos.z);
  W.shot(ap.from.clone().add(facing(a).multiplyScalar(0.5)), ap.to, { owner: 'player', kind: 'bullet', speed: 30, color: 0xfff3a0, trail: 0xffe890 });
  X.sfx('light'); a.specCd = 0.45; a.aimT = 0.4;
}
function hookRing(a) {
  let ring = null, bd = 11;
  W.rings.forEach(r => { if (r.done || !r.g.visible) return; const d = r.pos().distanceTo(a.pos); if (d < bd) { bd = d; ring = r; } });
  if (!ring) return false;
  a.yaw = Math.atan2(ring.pos().x - a.pos.x, ring.pos().z - a.pos.z);
  G.hook = { a, ring, t: 0, gold: ability(a) === 'all' }; X.sfx('harpoon'); a.specCd = 1;
  return true;
}
function pourWater(a, gentle) {
  X.sfx(gentle ? 'chime' : 'pour'); a.specCd = 0.8; a.attackT = 0.3;
  const fw = facing(a);
  for (let i = 0; i < 16; i++) W.puff(new T.Vector3(a.pos.x + fw.x * 0.8, a.pos.y + 1, a.pos.z + fw.z * 0.8), gentle ? 0xfff4c0 : 0x8ac8ff, 0.35, 0.7, new T.Vector3(fw.x * X.rnd(3, 6) + X.rnd(-1, 1), X.rnd(0, 2), fw.z * X.rnd(3, 6) + X.rnd(-1, 1)), gentle);
  let did = false;
  for (const f of W.flames) if (f.on) {
    const cx = X.clamp(a.pos.x, f.min.x, f.max.x), cz = X.clamp(a.pos.z, f.min.y, f.max.y);
    if (Math.hypot(cx - a.pos.x, cz - a.pos.z) < 4.5) { f.out(); did = true; }
  }
  return did;
}
function setHidden(a, on) {
  a.invisible = on; X.setFigOpacity(a.f, on ? 0.3 : 1); X.sfx(on ? 'vanish' : 'appear'); a.specCd = 0.3;
  if (a.isPlayer) toast(on ? `<b>${a.def.short}</b> slips into the shadows. Lookouts and guards can't see.` : `<b>${a.def.short}</b> steps out of the shadows.`, 1.8);
}
function superJump(a) {
  if (!(a.onGround || a.coyote > 0)) return false;
  a.vel.y = 15.6; a.onGround = false; a.coyote = 0; a.jumps = 2; X.sfx('superjump'); a.specCd = 0.5;
  for (let i = 0; i < 8; i++) W.puff(a.pos.clone(), 0xd8c8a0, 0.5, 0.5, new T.Vector3(rnd(-2, 2), 0.5, rnd(-2, 2)));
  return true;
}
function doSpecial(a) {
  if (a.specCd > 0) return;
  if (tryTask(a)) { a.specCd = 0.4; return; }
  const ab = ability(a);
  switch (ab) {
    case 'light': {
      const ap = aimPoint(a);
      if (ap.any) beamTo(a, ap);
      else { X.sfx('light'); a.specCd = 0.4; W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1.3, a.pos.z), 0xfff0a0, 8); if (a.isPlayer) toast('Find an <b>unlit lamp</b> or a <b>star stone</b> and press {power} facing it.', 2); }
      break;
    }
    case 'hook':
      if (!hookRing(a)) { X.sfx('whoosh'); a.specCd = 0.4; a.attackT = 0.3; if (a.isPlayer) toast('Get closer to a <b>golden ring</b>, then press {power}.', 2); }
      break;
    case 'water':
      if (!pourWater(a) && a.isPlayer) toast('Get close to the fire, then press {power} to pour water on it.', 2);
      break;
    case 'hide': setHidden(a, !a.invisible); break;
    case 'strong': {
      X.sfx('whoosh'); a.specCd = 0.5; a.attackT = 0.3;
      const c = nearCrack(a, 2.2);
      if (c) W.hitCracked(c); else meleeHit(a, 2);
      break;
    }
    case 'superjump': superJump(a); break;
    case 'glide': if (a.isPlayer) toast('Jump, then <b>hold {jump}</b> in the air to glide.', 2); a.specCd = 0.5; break;
    case 'gentle': case 'carpenter': case 'wisdom':
      if (a.isPlayer) toast(`Look for a glowing circle with <b>${a.def.short}'s</b> picture over it, stand in it and press {power}.`, 2.2); a.specCd = 0.5; break;
    case 'all': {
      // Jesus: do whatever is needed nearby
      if (a.invisible) { setHidden(a, false); break; }
      const c = nearCrack(a, 2.4);
      if (c) { X.sfx('miracle'); W.hitCracked(c); W.hitCracked(c); W.hitCracked(c); a.specCd = 0.6; a.attackT = 0.3; break; }
      if (W.flames.some(f => f.on && Math.hypot(X.clamp(a.pos.x, f.min.x, f.max.x) - a.pos.x, X.clamp(a.pos.z, f.min.y, f.max.y) - a.pos.z) < 4.5)) { pourWater(a, true); break; }
      const ap = aimPoint(a);
      if (ap.any) { beamTo(a, ap); break; }
      if (hookRing(a)) break;
      if (W.eyes.some(e => e.on && Math.hypot(a.pos.x - e.x, a.pos.z - e.z) < e.r + 5) || W.enemies.some(e => e.pos.distanceTo(a.pos) < 9)) { setHidden(a, true); break; }
      if (!superJump(a)) a.specCd = 0.2;
      break;
    }
  }
  updatePartyHud();
}

/* ---------- the player-controlled hero ---------- */
// only remember a spot as "safe" if there is solid ground all around it (not the very lip of a cliff, not a moving platform)
function safeFooting(a) {
  const p = a.pos;
  for (const m of (W.movers || [])) if (Math.abs(p.x - m.x) < m.w / 2 + 0.6 && Math.abs(p.z - m.z) < m.d / 2 + 0.6) return false;
  for (const [dx, dz] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) if (W.groundAt(p.x + dx, p.z + dz, p.y + 0.3) < p.y - 0.4) return false;
  return true;
}
function updatePlayer(a, dt, I) {
  if (a.dead) { a.deadT -= dt; if (a.deadT <= 0) respawn(a); return; }
  // turn the stick direction into a direction in the world, relative to where the camera looks
  const cy = Math.cos(G.camYaw), sy = Math.sin(G.camYaw);
  const wmx = I.mx * cy + I.mz * sy, wmz = I.mz * cy - I.mx * sy;
  const big = false;
  const speed = (a.def.big && a.def.big < 1 ? 6.0 : 6.3) * (a.riding ? a.riding.speed : 1);
  const tx = wmx * speed, tz = wmz * speed;
  const k = Math.min(1, dt * (a.onGround ? 14 : 5));
  a.vel.x += (tx - a.vel.x) * k; a.vel.z += (tz - a.vel.z) * k;
  if (Math.abs(wmx) + Math.abs(wmz) > 0.1) a.yaw = Math.atan2(wmx, wmz);
  a.coyote -= dt;
  if (I.jump) {
    if (a.onGround || a.coyote > 0) { a.vel.y = big ? 9.4 : 10; a.jumps = 1; a.coyote = 0; X.sfx('jump'); }
    else if (a.jumps < 2 && !big && !a.riding) { a.vel.y = 9; a.jumps = 2; X.sfx('jump'); for (let i = 0; i < 5; i++) W.puff(a.pos.clone(), 0xffffff, 0.3, 0.4, new T.Vector3(rnd(-1, 1), -1, rnd(-1, 1))); }
  }
  a.glide = false;
  if ((ability(a) === 'glide' || ability(a) === 'all') && !a.riding && !a.onGround && I.jumpHeld && a.vel.y < 0) { a.vel.y = Math.max(a.vel.y, -1.5); a.glide = true; if (Math.random() < 0.3) W.puff(new T.Vector3(a.pos.x + rnd(-0.6, 0.6), a.pos.y + 1, a.pos.z), 0xfff4c0, 0.25, 0.5, null, true); }
  a.vel.y -= GRAV * dt;
  if (a.vel.y < -30) a.vel.y = -30;
  const was = a.onGround;
  W.move(a, dt);
  if (a.onGround) { a.jumps = 0; a.coyote = 0.12; if (!was) X.sfx('land'); a.groundT += dt; if (a.groundT > 0.25 && !inHazard(a) && safeFooting(a)) a.lastSafe.copy(a.pos); } else a.groundT = 0;
  // jump pads
  for (const p of W.pads) if (a.onGround && Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < 0.9 && Math.abs(a.pos.y - p.y - 0.3) < 0.4) { a.vel.y = p.power; a.onGround = false; X.sfx('superjump'); }
  // attack / levers / building
  a.attackT -= dt; a.attackCd -= dt; a.specCd -= dt; a.aimT = (a.aimT || 0) - dt;
  let nearBuild = null;
  for (const b of W.builds) if (!b.done && Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < 2.3 && Math.abs(b.pos.y - a.pos.y) < 1.5) nearBuild = b;
  if (a === G.activeActor() || !G.nearBuild || G.nearBuild.done) G.nearBuild = nearBuild;
  const building = nearBuild && (I.build || (I.attackHeld && a.holdT > 0.2));
  a.holdT = I.attackHeld ? (a.holdT || 0) + dt : 0;
  W.builds.forEach(b => W.updateBuild(b, dt, b === nearBuild && building));
  if (building) { a.yaw = Math.atan2(nearBuild.pos.x - a.pos.x, nearBuild.pos.z - a.pos.z); a.attackT = 0.2; a.vel.x *= 0.5; a.vel.z *= 0.5; }
  if (I.attack && !building && tryTask(a)) I.attack = false;
  // pet animals, ride donkeys and camels, chat with town folk, shake trees, drink at wells (js/life.js)
  if (I.attack && !building && X.LIFE && X.LIFE.use(a)) I.attack = false;
  if (I.attack && !building) {
    let lever = null;
    for (const l of W.levers) if (!l.pulled && Math.hypot(l.pos.x - a.pos.x, l.pos.z - a.pos.z) < 1.7 && Math.abs(l.pos.y - a.pos.y) < 1.5) lever = l;
    if (lever) { a.yaw = Math.atan2(lever.pos.x - a.pos.x, lever.pos.z - a.pos.z); W.pullLever(lever); a.attackT = 0.3; }
    else if (a.attackCd <= 0) {
      a.attackT = 0.28; a.attackCd = 0.3;
      X.sfx(meleeHit(a, 1.5) ? 'punch' : 'whoosh');
    }
  }
  if (I.special) { if (a.riding && X.LIFE) X.LIFE.dismount(a); else doSpecial(a); }
  // hazards
  if (G.inv <= 0) {
    for (const f of W.flames) if (f.on && a.pos.x > f.min.x && a.pos.x < f.max.x && a.pos.z > f.min.y && a.pos.z < f.max.y && a.pos.y < f.y + 1) {
      G.hurtPlayer(1, null, a); if (f.back) { a.pos.x = f.back[0]; a.pos.z = f.back[1]; } else a.pos.z = f.max.y + 1; a.vel.set(0, 4, 0);
      toast(`Too hot! <b>${X.CHARS[f.hint ? f.hint.charId : 'baptist'].name}</b> can put out the fire with water.`);
      break;
    }
    for (const e of W.eyes) if (e.on && !a.invisible && Math.hypot(a.pos.x - e.x, a.pos.z - e.z) < e.r && a.pos.y < e.y + 3) {
      X.sfx('caught'); G.hurtPlayer(1, null, a);
      if (e.back) { a.pos.x = e.back[0]; a.pos.z = e.back[1]; } else { a.pos.z = e.z + e.r + 1.2; a.pos.x = X.clamp(a.pos.x, -1.5, 1.5); } a.vel.set(0, 3, 0);
      toast(`Spotted by a <b>lookout</b>! Someone who can <b>hide</b>, like <b>${X.CHARS[e.hint ? e.hint.charId : 'caspar'].name}</b>, can sneak past.`);
      break;
    }
  }
  if (a.pos.y < W.killY) { X.sfx('die'); G.hp -= 1; updateHearts(); if (G.hp <= 0) { killPlayer(a); return; } a.pos.copy(a.lastSafe); a.pos.y += 0.5; a.vel.set(0, 0, 0); G.inv = 1.5; W.sparkle(a.pos, 0xffffff, 10); }
  if (W.waters) for (const w of W.waters) if (a.pos.y < w.y - 0.6 && a.pos.x > w.min.x && a.pos.x < w.max.x && a.pos.z > w.min.z && a.pos.z < w.max.z) { G.splash(a); break; }
  animActor(a, dt);
  if (a.riding && X.LIFE) X.LIFE.carry(a, dt);
}
function inHazard(a) {
  if (W.waters) for (const w of W.waters) if (a.pos.x > w.min.x && a.pos.x < w.max.x && a.pos.z > w.min.z && a.pos.z < w.max.z && Math.abs(a.pos.y - w.y) < 0.2) return true;
  for (const f of W.flames) if (f.on && a.pos.x > f.min.x - 0.6 && a.pos.x < f.max.x + 0.6 && a.pos.z > f.min.y - 0.6 && a.pos.z < f.max.y + 0.6) return true;
  for (const e of W.eyes) if (e.on && Math.hypot(a.pos.x - e.x, a.pos.z - e.z) < e.r + 0.6) return true;
  return false;
}
function animActor(a, dt) {
  const r = a.f.root;
  r.rotation.y += ((a.yaw - r.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 14);
  if (a.spin > 0) { a.spin -= dt; r.rotation.y += dt * 30; }
  X.animFig(a.f, { speed: Math.hypot(a.vel.x, a.vel.z), air: !a.onGround && !a.glide, glide: a.glide, attack: a.attackT > 0 ? 1 - a.attackT / 0.28 : 0, aim: a.aimT > 0, cheer: a.cheer, kneel: a.kneel, pray: a.pray, ride: !!a.riding, lift: a.riding ? a.riding.lift : 0, rideSpeed: a.riding ? Math.hypot(a.vel.x, a.vel.z) / a.riding.speed : 0 }, dt);
  if (a.isPlayer && G.inv > 0 && !a.dead && G.mode === 'play') r.visible = Math.floor(G.inv * 12) % 2 === 0; else if (!a.dead) r.visible = true;
}

/* ---------- companions follow and help ---------- */
function updateCompanion(a, dt, lead, slot) {
  const row = Math.floor(slot / 2), side = slot % 2 ? 1 : -1;
  const tx = lead.pos.x + side * (1.2 + row * 0.4), tz = lead.pos.z + 1.4 + row * 1.1;
  if (a.invisible) { a.invisible = false; X.setFigOpacity(a.f, 1); }
  const dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
  const dl = a.pos.distanceTo(lead.pos);
  let vx = 0, vz = 0;
  if (d > 0.5) { const sp = Math.min(a.form === 'hyde' ? 5.6 : 6.6, d * 3); vx = dx / d * sp; vz = dz / d * sp; }
  const k = Math.min(1, dt * (a.onGround ? 10 : 4));
  a.vel.x += (vx - a.vel.x) * k; a.vel.z += (vz - a.vel.z) * k;
  if (d > 0.5) a.yaw = Math.atan2(dx, dz); else a.yaw += ((lead.yaw - a.yaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * dt * 3;
  if (a.onGround && ((a.hitWall && d > 1) || (lead.pos.y > a.pos.y + 0.8 && dl < 4))) { a.vel.y = 10; }
  a.vel.y -= GRAV * dt;
  W.move(a, dt);
  a.stuck = (dl > 5 && Math.abs(lead.pos.y - a.pos.y) > 1.5) ? a.stuck + dt : 0;
  if (dl > 11 || a.pos.y < W.killY || a.stuck > 1.5) {
    if (lead.onGround || a.pos.y < W.killY) {
      a.pos.set(lead.pos.x + side * 0.8, lead.pos.y + 0.2, lead.pos.z + 0.8); a.vel.set(0, 0, 0); a.stuck = 0;
      W.sparkle(a.pos, 0xffffff, 6);
    }
  }
  a.attackT -= dt;
  a.glide = false;
  animActor(a, dt);
}

/* ---------- switching heroes ---------- */
G.switchTo = function (i) {
  if (i < 0 || i >= G.party.length || i === G.active || (G.p2 && i === G.p2.idx)) return;
  const old = G.activeActor(); if (old.dead) return;
  if (old.riding && X.LIFE) X.LIFE.dismount(old);
  old.isPlayer = false; old.f.root.visible = true;
  if (G.p2 && G.p2.idx < 0) { G.active = i; pickP2(old.id); }
  G.active = i;
  const a = G.activeActor(); a.isPlayer = true; a.lastSafe.copy(a.pos); a.vel.set(0, 0, 0);
  if (a.pos.distanceTo(old.pos) > 14) a.pos.copy(old.pos);
  X.sfx('switch'); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0xffffff, 8);
  toast(`<b>${a.def.name}</b>: ${a.def.powerText}`, 2.4);
  updatePartyHud();
};

/* ---------- camera: follows player 1 (and player 2), and swings around with the right stick, Z / C or a middle-mouse drag ---------- */
const camPos = new T.Vector3(0, 10, 12), camLook = new T.Vector3();
G.camOff = new T.Vector3(0, 8.2, 10.2); G.camOffTarget = G.camOff.clone();
G.camYaw = 0; G.camYawT = 0; G.camDist = 1; G.camDistT = 1;
function updateCamera(dt, snap) {
  const a = G.activeActor(); if (!a) return;
  G.camOff.lerp(G.camOffTarget, Math.min(1, dt * 2));
  const dy = ((G.camYawT - G.camYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  G.camYaw += snap ? dy : dy * Math.min(1, dt * 8);
  G.camDist += (G.camDistT - G.camDist) * Math.min(1, dt * 6);
  let focus = G.camFocus || a.pos, spread = 0;
  const b = G.p2Actor();
  if (!G.camFocus && b && !b.dead && !a.dead) { focus = a.pos.clone().lerp(b.pos, 0.5); spread = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z); }
  else if (!G.camFocus && b && a.dead) focus = b.pos;
  const k = G.camDist * (1 + Math.max(0, spread - 5) * 0.06);
  const cy = Math.cos(G.camYaw), sy = Math.sin(G.camYaw);
  const ox = G.camOff.x * k, oz = G.camOff.z * k;
  const want = new T.Vector3(focus.x + ox * cy + oz * sy, focus.y + 1 + G.camOff.y * k, focus.z - ox * sy + oz * cy);
  const look = new T.Vector3(focus.x - sy * 2, focus.y + 1, focus.z - cy * 2);
  if (snap) { camPos.copy(want); camLook.copy(look); }
  camPos.lerp(want, Math.min(1, dt * 5)); camLook.lerp(look, Math.min(1, dt * 7));
  if (G.shake > 0) { G.shake -= dt; camPos.x += rnd(-1, 1) * G.shake * 0.6; camPos.y += rnd(-1, 1) * G.shake * 0.6; }
  camera.position.copy(camPos); camera.lookAt(camLook);
  sun.position.set(focus.x + 12, focus.y + 30, focus.z + 14); sun.target.position.set(focus.x, focus.y, focus.z - 4);
}

/* ---------- HUD ---------- */
function updatePartyHud() {
  const a = G.activeActor(); if (!a) return;
  $('hudPortrait').src = X.portraits[a.form];
  $('hudName').textContent = a.def.name;
  $('hudPower').textContent = a.def.power;
  const p = $('party'); p.innerHTML = '';
  const p2 = G.p2Actor();
  $('hudP2').classList.toggle('hide', !G.p2);
  if (G.p2) { $('p2Portrait').src = p2 ? X.portraits[p2.form] : X.portraits[G.activeActor().form]; $('p2Name').textContent = p2 ? p2.def.name : 'waiting...'; $('p2Power').textContent = p2 ? p2.def.power : 'joins when someone else is in the party'; }
  G.party.forEach((m, i) => {
    if (i === G.active || m === p2) return;
    const b = document.createElement('button'); b.className = 'pbtn';
    b.innerHTML = `<img src="${X.portraits[m.form]}" alt=""><span>${i + 1}</span>`;
    b.title = m.def.name + ': ' + m.def.power;
    b.onclick = e => { e.stopPropagation(); G.switchTo(i); };
    b.addEventListener('touchstart', e => { e.stopPropagation(); e.preventDefault(); G.switchTo(i); }, { passive: false });
    p.appendChild(b);
  });
}
function updateHud(dt) {
  studShown += (G.levelStuds - studShown) * Math.min(1, dt * 8);
  if (Math.abs(G.levelStuds - studShown) < 1) studShown = G.levelStuds;
  $('studNum').textContent = Math.round(studShown).toLocaleString();
  const pct = Math.min(1, G.levelStuds / G.studTarget);
  $('studFill').style.width = (pct * 100) + '%';
  $('studBar').classList.toggle('full', pct >= 1);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  // contextual hints
  const a = G.activeActor();
  let h = '';
  const t = nearTask(a);
  if (G.nearBuild) h = 'Hold <b>{build}</b> to build';
  else if (t) {
    const have = G.party.findIndex(m => canSolve(m, t.who));
    if (canSolve(a, t.who)) h = t.label;
    else if (have >= 0) h = `Switch to <b>${G.party[have].def.name}</b> (press <b>{swap}</b>): ${X.CHARS[t.who].power}`;
    else h = `<b>${X.CHARS[t.who].name}</b> is needed here. Come back in <b>Free Play</b>.`;
  } else {
    let near = null, nd = 5.5;
    W.hints.forEach(x => { if (!x.on) return; const d = Math.hypot(x.sp.position.x - a.pos.x, x.sp.position.z - a.pos.z); if (d < nd) { nd = d; near = x; } });
    if (near) {
      const c = X.CHARS[near.charId];
      const have = G.party.findIndex(m => canSolve(m, near.charId));
      if (near.label) h = canSolve(a, near.charId) ? near.label : '';
      if (h) {}
      else if (canSolve(a, near.charId)) {
        const need = c.ability;
        const how = { light: 'Face the lamp and press <b>{power}</b> to light it', hook: 'Press <b>{power}</b> to hook the golden ring', strong: 'Press <b>{power}</b> to heave the heavy stone', water: 'Press <b>{power}</b> near the fire to pour water on it', hide: a.invisible ? 'Sneak past the lookout, then pull the lever' : 'Press <b>{power}</b> to hide in the shadows', superjump: 'Press <b>{power}</b> to leap up high', glide: 'Jump, then hold <b>{jump}</b> to glide', gentle: 'Stand in the glowing circle and press <b>{power}</b>', carpenter: 'Stand in the glowing circle and press <b>{power}</b>', wisdom: 'Stand in the glowing circle and press <b>{power}</b>' }[need] || 'Press <b>{power}</b>';
        h = ability(a) === 'all' ? how.replace('{power}', '{power}') : how;
      } else if (have >= 0) h = `Switch to <b>${G.party[have].def.name}</b> (press <b>{swap}</b>): ${G.party[have].def.power}`;
      else h = `Come back in <b>Free Play</b> with <b>${c.name}</b>`;
    }
  }
  W.hintZones.forEach(z => { if (!z.shown && W.inZone(z, a.pos)) { z.shown = true; toast(z.text, 4.5); } });
  W.checkpoints.forEach(c => { if (!c.reached && (c.at ? Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < 5 : a.pos.z < c.z + 0.5)) c.reached = true; });
  if (!h && X.LIFE && G.mode === 'play') h = X.LIFE.hint(a) || '';
  hintBar(h);
  if (G.boss) {
    $('bossBar').classList.remove('hide'); $('bossName').textContent = G.boss.name;
    let pct;
    if (G.boss.meter) { const l = W.link(G.boss.moment.id); pct = Math.min(1, l.count / l.needs); $('bossName').textContent = `${G.boss.name}  (${Math.min(l.count, l.needs)} / ${l.needs})`; }
    else pct = Math.max(0, G.boss.hp) / G.boss.maxHp;
    $('bossFill').style.width = (100 * pct) + '%';
  }
  else $('bossBar').classList.add('hide');
  $('buildBar').classList.toggle('hide', !(G.nearBuild && G.nearBuild.progress > 0));
  if (G.nearBuild) $('buildFill').style.width = (G.nearBuild.progress * 100) + '%';
}
function artHud() {
  if (G.level === 'hub') { X.HUB.hud(); return; }
  const st = G.arts;
  $('arts').innerHTML = st.map((g, i) => `<i class="${g ? 'got' : ''}" title="${X.LEVELS[G.level].artifacts[i]}">&#10022;</i>`).join('');
}

/* ---------- cutscenes ---------- */
let cine = null;
G.cine = function (lines, done) {
  if (!lines || !lines.length) { done && done(); return; }
  cine = { lines, i: -1, done }; G.mode = 'cine';
  $('cine').classList.remove('hide'); document.body.classList.add('incine');
  cineNext();
};
function cineNext() {
  if (!cine) return;
  if (cine.i >= 0 && cine.typing) { cine.typing = false; return; }
  cine.i++;
  if (cine.i >= cine.lines.length) return cineEnd();
  const L = cine.lines[cine.i];
  if (L.fn) L.fn();
  const who = L.who && X.CHARS[L.who];
  $('cinePortrait').style.display = who ? '' : 'none';
  if (who) $('cinePortrait').src = X.portraits[L.who];
  $('cineName').textContent = who ? who.name : (L.narr ? '' : '');
  $('cineBox').classList.toggle('narr', !who);
  cine.text = keyText(L.text || L.narr || ''); cine.shown = 0; cine.typing = true;
  if (L.cam) G.camFocus = new T.Vector3(L.cam[0], L.cam[1], L.cam[2]);
  else if (who) {
    const m = G.party.find(p => p.form === L.who || p.id === L.who);
    if (m) { m.hop = 0.35; G.camFocus = m.pos; }
    else { const n = W.npcs[L.who] || Object.values(W.npcs).find(n => n.id === L.who); if (n) { n.hop = 0.35; G.camFocus = n.pos; } }
  }
}
function cineSkip() { if (!cine) return; cine.lines.slice(cine.i + 1).forEach(L => { if (L.fn) L.fn(); }); cineEnd(); }
function cineEnd() {
  const d = cine && cine.done; cine = null; G.camFocus = null;
  $('cine').classList.add('hide'); document.body.classList.remove('incine');
  if (G.mode === 'cine') G.mode = 'play';
  d && d();
}
function updateCine(dt) {
  if (!cine) return;
  if (cine.typing) {
    cine.shown += dt * 55;
    if (cine.shown >= cine.text.length) { cine.shown = cine.text.length; cine.typing = false; }
    $('cineText').innerHTML = cine.text.slice(0, Math.floor(cine.shown));
  } else $('cineText').innerHTML = cine.text;
  G.party.forEach(m => { if (m.hop > 0) { m.hop -= dt; m.f.body.position.y = Math.sin((0.35 - m.hop) / 0.35 * Math.PI) * 0.3; } });
  Object.values(W.npcs).forEach(m => { if (m.hop > 0) { m.hop -= dt; m.f.body.position.y = Math.sin((0.35 - m.hop) / 0.35 * Math.PI) * 0.3; } });
}

/* ---------- story scenes inside a level ---------- */
function fade(on) { $('fade').classList.toggle('on', !!on); }
G.fade = fade;
// replace the party (story only); the active hero stays if still in it
G.setParty = function (ids, at) {
  if (G.free) return;
  const cur = G.activeActor();
  const base = at ? new T.Vector3(at[0], at[1], at[2]) : cur.pos.clone();
  const old = G.party;
  G.party = ids.map((id, k) => {
    let a = old.find(m => m.id === id);
    if (!a) { a = makeActor(id); a.pos.set(base.x + (k % 4 - 1.5) * 1.1, base.y, base.z + 1 + Math.floor(k / 4) * 1.2); a.lastSafe.copy(a.pos); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0xffffff, 10); }
    return a;
  });
  old.forEach(m => { if (!G.party.includes(m)) { W.root.remove(m.f.root); W.sparkle(new T.Vector3(m.pos.x, m.pos.y + 1, m.pos.z), 0xffffff, 10); } });
  const p2id = G.p2 && G.p2.idx >= 0 && old[G.p2.idx] ? old[G.p2.idx].id : null;
  G.party.forEach(m => { m.isPlayer = false; m.p2 = false; });
  let i = G.party.indexOf(cur); if (i < 0) i = 0;
  G.active = i; G.party[i].isPlayer = true;
  if (G.p2) { G.p2.idx = -1; pickP2(p2id); }
  updatePartyHud();
};
G.teleport = function (x, y, z) {
  G.party.forEach((m, k) => {
    const lead = m === G.activeActor(), dx = lead ? 0 : (k % 4 - 1.5) * 1.1, dz = lead ? 0 : 1.2;
    m.pos.set(x + dx, y, z + dz); m.vel.set(0, 0, 0); m.lastSafe.set(x, y, z); m.stuck = 0; m.dead = false; m.f.root.visible = true;
  });
  G.hook = null;
  updateCamera(1, true);
};
G.applyTheme = (th) => applyTheme(th);
function runScene(s) {
  s.done = true;
  if (s.padG) s.padG.visible = false;
  if (s.pre) s.pre();
  const finish = () => {
    const after = () => {
      if (s.to) G.teleport(s.to[0], s.to[1], s.to[2]);
      if (s.theme) applyTheme(s.theme);
      if (s.party) G.setParty(s.party);
      if (s.post) s.post();
      if (s.goal) toast(s.goal, 4);
    };
    if (s.to || s.theme) {
      G.mode = 'cine'; fade(true);
      setTimeout(() => { after(); setTimeout(() => { fade(false); if (G.mode === 'cine' && !cine) G.mode = 'play'; }, 250); }, 450);
    } else after();
  };
  const lines = G.free ? (s.freeLines || []) : (s.lines || []);
  if (lines.length) G.cine(lines.map(x => Object.assign({}, x)), finish); else finish();
}
G.runScene = runScene;
function updateScenes(a) {
  for (const s of W.scenes) {
    if (s.done) continue;
    if (s.needs && !W.isDone(s.needs)) { if (s.padG) s.padG.visible = false; continue; }
    if (s.padG) { s.padG.visible = true; s.ring.rotation.z += 0.02; }
    let hit;
    if (s.pad) hit = Math.hypot(a.pos.x - s.pad[0], a.pos.z - s.pad[1]) < 1.4 && Math.abs(a.pos.y - (s.pad[2] || 0)) < 1.5;
    else hit = W.inZone(s, a.pos);
    if (hit && !a.dead) { runScene(s); return true; }
  }
  return false;
}

/* ---------- levels ---------- */
function applyTheme(th) {
  scene.background = new T.Color(th.sky || '#6a8ac0');
  scene.fog = new T.Fog(th.fog || th.sky || '#6a8ac0', th.fogNear || 30, th.fogFar || 80);
  hemi.color.set(th.hemiSky || '#dde6ff'); hemi.groundColor.set(th.hemiGround || '#5a4a3a'); hemi.intensity = th.hemi || 0.9;
  sun.color.set(th.sun || '#fff2dd'); sun.intensity = th.sunI || 1.0;
  setWeather(th.weather || null);
}
G.startLevel = function (i, free) {
  bankHub();
  const hub = i === 'hub';
  if (hub) free = true;
  const L = hub ? X.HUB : X.LEVELS[i];
  G.level = i; G.free = !!free; G.boss = null; G.hook = null; G.camFocus = null;
  G.camOffTarget.set(0, 8.2, 10.2); G.camOff.copy(G.camOffTarget);
  W.reset(scene);
  const cfg = L.build(W, G) || {};
  W.dressed = null; try { if (W.dress) W.dress(hub ? 100 + Object.keys(X.HUB.towns).indexOf(X.HUB.town) : i, cfg); } catch (e) { console.warn('dressing skipped', e); } // fill the level with props
  applyTheme(cfg.theme || {});
  G.party = [];
  const ids = free ? heroesUnlocked() : (L.startParty || L.party).slice();
  ids.forEach((id, k) => { const a = makeActor(id); a.pos.set((k % 4 - 1.5) * 1.1, (cfg.start && cfg.start[1]) || 0, ((cfg.start && cfg.start[2]) || 0) + Math.floor(k / 4) * 1.2); if (cfg.start) a.pos.x += cfg.start[0]; a.lastSafe.copy(a.pos); G.party.push(a); });
  G.active = 0; G.party[0].isPlayer = true;
  G.camYaw = G.camYawT = (cfg.camYaw || 0); G.camDistT = G.camDist = 1;
  if (G.p2) { G.p2.idx = -1; pickP2(); }
  G.hp = G.maxHp = save.shop.hearts ? 5 : 4; G.inv = 0; G.levelStuds = 0; studShown = 0;
  const rec = (!hub && save.levels[i]) || {};
  G.arts = (rec.arts || [false, false, false]).slice();
  W.artifacts.forEach(a => { if (G.arts[a.idx]) { a.g.children.forEach(c => { if (c.material) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = 0.35; } }); a.ghost = true; } });
  G.studTarget = hub ? 50000 : Math.max(5000, Math.round(W.studTotal * 0.55 / 1000) * 1000);
  if (hub) G.arts = [];
  G.done = false; toastT = 0; $('toast').classList.remove('on');
  $('levelName').textContent = L.name;
  updateHearts(); updatePartyHud(); artHud();
  showScreen(null); $('hud').classList.remove('hide');
  updateCamera(1, true);
  X.music.stop(); X.music.start('normal');
  G.mode = 'play';
  $('bRestart').classList.toggle('hide', hub); $('bQuitHub').classList.toggle('hide', hub);
  $('studLabel').textContent = hub ? 'Studs found in town go to the bank' : 'Fill the bar to be FAITHFUL';
  $('bQuit').textContent = hub ? 'Quit to Title' : 'Quit to Level Select';
  if (hub) { X.HUB.onStart(); return; }
  if (!free && L.intro) G.cine(L.intro.map(x => Object.assign({}, x)), () => toast(L.goal || '', 4));
  else toast((free ? 'Free Play: ' : '') + (L.goal || ''), 4);
};
G.startBoss = function (b) { G.boss = b; X.music.stop(); X.music.start('boss'); X.sfx('chime'); toast(`Big Moment: <b>${b.name}</b>`, 2.5); };
G.bossDefeated = function () {
  const b = G.boss; G.boss = null; X.sfx('win'); G.shake = b && b.meter ? 0 : 0.8;
  X.music.stop(); X.music.start('normal');
  if (b && b.meter) { toast(`<b>${b.name}</b>: done!`, 2.5); W.trigger('boss'); }
  else W.trigger((b && b.id) || 'boss');
  if (b && b.onDefeat) b.onDefeat();
};
G.collectArtifact = function (a) {
  if (a.got) return; a.got = true; W.root.remove(a.g);
  X.sfx('artifact'); W.sparkle(a.pos, 0xffd060, 18);
  const name = curL().artifacts[a.idx];
  if (!G.arts[a.idx]) { G.arts[a.idx] = true; toast(`Treasure found: <b>${name}</b>`, 3.5); }
  else { G.addStuds(1000, a.pos); toast(`${name} (already found): +1,000 studs`); }
  artHud();
};
function finishLevel() {
  if (G.done) return; G.done = true;
  const L = X.LEVELS[G.level];
  G.party.forEach(m => { m.cheer = true; m.vel.set(0, 0, 0); });
  X.sfx('win');
  const after = () => {
    const i = G.level, rec = save.levels[i] || { done: false, arts: [false, false, false], best: 0, extra: false };
    const first = !rec.done;
    rec.done = true; rec.arts = rec.arts.map((v, k) => v || G.arts[k]);
    rec.best = Math.max(rec.best || 0, G.levelStuds);
    const extra = G.levelStuds >= G.studTarget; rec.extra = rec.extra || extra;
    save.levels[i] = rec; save.bank += G.levelStuds;
    if (i + 1 < X.LEVELS.length) save.unlocked = Math.max(save.unlocked, i + 2);
    persist();
    G.mode = 'menu'; $('hud').classList.add('hide');
    const joins = first && L.joins && L.joins.length ? `<div class="joins">${L.joins.map(j => `<div><img src="${X.portraits[j]}" alt=""><b>${X.CHARS[j].name}</b> can now be played in Free Play!</div>`).join('')}</div>` : '';
    $('resTitle').textContent = L.name + ': Complete!';
    $('resBody').innerHTML = `
      <div class="resrow"><span>Studs collected</span><b>${G.levelStuds.toLocaleString()}</b></div>
      <div class="resrow"><span>Faithful target</span><b>${G.studTarget.toLocaleString()} ${extra ? '&#10004;' : ''}</b></div>
      <div class="resrow"><span>Treasures</span><b>${G.arts.map(g => g ? '<i class="ag">&#10022;</i>' : '<i class="an">&#10022;</i>').join('')}</b></div>
      ${L.verse ? `<div class="verse">${L.verse}</div>` : ''}
      ${extra ? '<div class="extra">FAITHFUL!</div>' : ''}
      ${joins}
      <div class="resrow"><span>Studs in the bank</span><b>${save.bank.toLocaleString()}</b></div>`;
    $('bResNext').classList.toggle('hide', i + 1 >= X.LEVELS.length || G.free);
    $('bResNext').onclick = () => G.startLevel(i + 1, false);
    if (i + 1 >= X.LEVELS.length && !G.free && first) { showScreen('ending'); G.menuFocusFirst(); return; }
    showScreen('results'); G.menuFocusFirst();
  };
  setTimeout(() => { if (!G.free && L.outro) G.cine(L.outro.map(x => Object.assign({}, x)), after); else after(); }, 1300);
}

/* ---------- screens ---------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hide'));
  if (id) $(id).classList.remove('hide');
}
G.showScreen = showScreen;
function buildMap() {
  $('bankNum').textContent = save.bank.toLocaleString();
  const list = $('levelList'); list.innerHTML = '';
  X.LEVELS.forEach((L, i) => {
    const rec = save.levels[i] || {}, locked = i + 1 > save.unlocked;
    const d = document.createElement('div'); d.className = 'lvl' + (locked ? ' locked' : '') + (rec.done ? ' done' : '');
    const arts = (rec.arts || [false, false, false]).map(g => `<i class="${g ? 'ag' : 'an'}">&#10022;</i>`).join('');
    d.innerHTML = `<div class="lnum">${i + 1}</div><div class="linfo"><b>${L.name}</b><small>${L.place}</small>
      <div class="lmeta">${arts} ${rec.extra ? '<span class="xbadge">FAITHFUL</span>' : ''} ${rec.best ? '<span>' + rec.best.toLocaleString() + ' studs</span>' : ''}</div>
      <div class="lparty">${L.party.map(p => `<img src="${X.portraits[p]}" title="${X.CHARS[p].name}" alt="">`).join('')}</div></div>
      <div class="lbtns">${locked ? '<span class="lock">&#128274;</span>' : `<button class="btn sm" data-story="${i}">${rec.done ? 'Replay Story' : 'Play'}</button>${rec.done ? `<button class="btn sm alt" data-free="${i}">Free Play</button>` : ''}`}</div>`;
    list.appendChild(d);
  });
  list.querySelectorAll('[data-story]').forEach(b => b.onclick = () => { X.audio.init(); G.startLevel(+b.dataset.story, false); });
  list.querySelectorAll('[data-free]').forEach(b => b.onclick = () => { X.audio.init(); G.startLevel(+b.dataset.free, true); });
}
const SHOP = [
  { id: 'hearts', name: 'Extra Heart', desc: 'Start every level with 5 hearts instead of 4.', cost: 15000 },
  { id: 'magnet', name: 'Stud Magnet', desc: 'Studs fly to you from much farther away.', cost: 25000 },
  { id: 'innkeeper', name: 'The Innkeeper', desc: 'Play as the innkeeper in Free Play. His oil lamp lights lamps.', cost: 20000, hero: true },
  { id: 'angel', name: 'Angel of the Lord', desc: 'Play as an angel in Free Play. Glides over gaps.', cost: 30000, hero: true },
  { id: 'tough', name: 'Sandals of Peace', desc: 'Sometimes a fall or a fire just doesn\'t hurt.', cost: 40000 },
  { id: 'simon', name: 'Simon of Cyrene', desc: 'Play as Simon in Free Play. Moves heavy stones.', cost: 50000, hero: true },
  { id: 'centurion', name: 'The Centurion', desc: 'Play as the centurion who believed. Moves heavy stones.', cost: 60000, hero: true },
  { id: 'x2', name: 'Stud Doubler', desc: 'Every stud is worth twice as much.', cost: 150000 }
];
function buildShop() {
  $('shopBank').textContent = save.bank.toLocaleString();
  const el = $('shopList'); el.innerHTML = '';
  SHOP.forEach(it => {
    const own = !!save.shop[it.id];
    const d = document.createElement('div'); d.className = 'shopit' + (own ? ' own' : '');
    d.innerHTML = `${it.hero ? `<img src="${X.portraits[it.id]}" alt="">` : '<div class="sico">&#9733;</div>'}<div><b>${it.name}</b><small>${it.desc}</small></div>
      <button class="btn sm" ${own || save.bank < it.cost ? 'disabled' : ''}>${own ? 'Owned' : it.cost.toLocaleString() + ' studs'}</button>`;
    d.querySelector('button').onclick = () => { if (own || save.bank < it.cost) return; save.bank -= it.cost; save.shop[it.id] = true; persist(); X.sfx('artifact'); buildShop(); G.menuFocusFirst(); };
    el.appendChild(d);
  });
}
function buildHeroes() {
  const el = $('heroList'); el.innerHTML = '';
  const have = new Set(heroesUnlocked());
  X.HEROES.concat(SHOP.filter(it => it.hero).map(it => it.id)).forEach(id => {
    const c = X.CHARS[id], got = have.has(id);
    const d = document.createElement('div'); d.className = 'hero' + (got ? '' : ' locked');
    d.innerHTML = `<img src="${X.portraits[id]}" alt=""><div><b>${got ? c.name : '???'}</b><em>${got ? c.power : 'Not met yet'}</em><small>${got ? c.desc : ''}</small>${got && c.ref ? `<small class="book">Read about it: <i>${c.ref}</i></small>` : ''}</div>`;
    el.appendChild(d);
  });
}
G.toTitle = function () {
  bankHub();
  G.mode = 'title'; G.boss = null;
  $('hud').classList.add('hide');
  titleScene();
  showScreen('title'); G.menuFocusFirst();
  const next = Math.min(save.unlocked, X.LEVELS.length) - 1;
  $('bContinue').textContent = save.levels[0] && save.levels[0].done ? `Continue Story (Level ${next + 1})` : 'Start the Story';
};
function titleScene() {
  W.reset(scene);
  applyTheme({ sky: '#0e1430', fog: '#0e1430', fogNear: 24, fogFar: 70, hemiSky: '#8a9ad8', hemiGround: '#3a2a1a', hemi: 0.7, sun: '#c8d0ff', sunI: 0.5 });
  W.slab(-14, 8, 14, -16, 0, '#8a7a5a');
  W.stable(0, -3.5, { w: 9, d: 6 });
  W.manger(0, -4.6);
  W.npc('baby', 0, 0.62, -4.6, 0, { anim: {} }).f.root.rotation.x = -0.3;
  W.animal('ox', -3.2, -5.4, { rot: 0.5 }); W.animal('donkey', 3.4, -5.4, { rot: -0.6 });
  W.animal('sheep', -5.4, -0.5, { rot: 0.8 }); W.animal('sheep', 5.6, -0.2, { rot: -0.9 }); W.animal('sheep', -6.5, 1, { rot: 1.2 });
  W.bigStar(0, 12, -10, 1.1, { beam: true });
  W.starfield(500);
  W.hills(6, -30, '#3a4a3a');
  G.party = [];
  const cast = ['ezra', 'asher', 'joseph', 'mary', 'gabriel', 'melchior', 'balthazar', 'caspar'];
  const spots = [[-4.6, -1.2], [-3.4, -0.4], [-1.4, -3.9], [1.2, -3.9], [0, -6.2], [3.0, -0.6], [4.3, -1.2], [5.5, -2.0]];
  cast.forEach((id, k) => {
    const a = makeActor(id); a.id = id;
    a.pos.set(spots[k][0], id === 'gabriel' ? 3.0 : 0.06, spots[k][1]); a.yaw = Math.atan2(-spots[k][0], -4.6 - spots[k][1]); a.f.root.rotation.y = a.yaw;
    if (id === 'mary' || id === 'joseph') a.kneel = true;
    G.party.push(a);
  });
  G.active = 3;
}
function updateTitle(dt) {
  const t = G.t * 0.25;
  camera.position.set(Math.sin(t) * 3.5, 2.8 + Math.sin(t * 0.7) * 0.3, 6.5); camera.lookAt(0, 1.6, -3.2);
  G.party.forEach((a, k) => { X.animFig(a.f, { kneel: a.kneel, pray: a.kneel, glide: a.id === 'gabriel', cheer: a.id === 'asher' && Math.sin(G.t * 0.8) > 0.9 }, dt); });
  W.updaters.forEach(f => f(dt, G.party[0]));
  sun.position.set(6, 14, 10); sun.target.position.set(0, 0, -3);
}

/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.t += dt;
  readInput();
  if (G.mode === 'title' || G.mode === 'menu') { if (G.mode === 'title') updateTitle(dt); }
  else if (G.mode === 'play' || G.mode === 'cine') tick(dt);
  else if (G.mode === 'pause') { if (I.pause) resume(); }
  if (G.mode === 'title' || G.mode === 'menu') { Object.values(W.npcs).forEach(n => X.animFig(n.f, n.anim, dt)); }
  W.updateFx && W.root && W.updateFx(dt, camera);
  updateWeather(dt, camera.position);
  renderer.render(scene, camera);
}
function tick(dt) {
  if (G.mode === 'play' && (IN[0].pause || IN[1].pause)) { pause(); return; }
  const a = G.activeActor();
  if (G.mode === 'play') {
    G.camYawT -= (IN[0].cam + IN[1].cam) * dt * 1.9;
    if (I.swap || I.swapBack) { let i = G.active; for (let k = 0; k < G.party.length; k++) { i = (i + (I.swapBack ? -1 : 1) + G.party.length) % G.party.length; if (!G.p2 || i !== G.p2.idx) break; } G.switchTo(i); }
    if (I.swapTo >= 0) { G.switchTo(I.swapTo); }
    I.swapTo = -1; I.swapBack = false;
    if (IN[1].swap || IN[1].swapBack) G.switchP2(IN[1].swapBack ? -1 : 1);
    IN[1].swapBack = false;
    G.inv -= dt;
    const b2 = G.p2Actor();
    if (!G.done) { updatePlayer(a, dt, I); if (b2) updatePlayer(b2, dt, IN[1]); } else { animActor(a, dt); if (b2) animActor(b2, dt); }
    // keep player 2 close enough to share the screen
    if (b2 && !b2.dead && !a.dead && (b2.pos.distanceTo(a.pos) > 24 || b2.stuckFar > 2)) { b2.pos.set(a.pos.x + 1, a.pos.y + 0.2, a.pos.z + 1); b2.vel.set(0, 0, 0); b2.lastSafe.copy(b2.pos); W.sparkle(b2.pos, 0x7ad8ff, 8); }
    if (!G.done && (updateScenes(a) || (b2 && updateScenes(b2)))) return;
    let slot = 0;
    G.party.forEach(m => { if (m !== a && m !== b2) updateCompanion(m, dt, a, slot++); });
    W.updateEnemies(dt, G.players());
    W.updateShots(dt, a);
    G.players().forEach(p => W.updateCollects(dt, p, canSolve));
    W.tasks.forEach(t => { if (!t.done) { t.ring.rotation.z += dt; t.g.visible = !t.needs || W.isDone(t.needs); } });
    W.updaters.forEach(f => f(dt, a));
    if (G.boss) G.boss.update(dt, a);
    // hook line
    if (G.hook) {
      const h = G.hook; h.t += dt;
      const from = new T.Vector3(h.a.pos.x, h.a.pos.y + 1.1, h.a.pos.z), to = h.ring.pos();
      if (!h.line) { h.line = new T.Line(new T.BufferGeometry().setFromPoints([from, to]), new T.LineBasicMaterial({ color: h.gold ? 0xffe070 : 0x6a4a2a })); W.root.add(h.line); }
      const p = from.clone().lerp(to, Math.min(1, h.t / 0.25));
      h.line.geometry.setFromPoints([from, p]);
      if (h.t > 0.6) {
        W.root.remove(h.line); G.hook = null; X.sfx('chain');
        const r = h.ring;
        if (!r.multi) { r.done = true; if (r.hint) r.hint.hide(); }
        if (r.onPull) r.onPull(r); else W.trigger(r.id);
      }
    }
    // checkpoints, artifacts, hearts, exit
    W.artifacts.forEach(ar => { ar.g.rotation.y += dt * 2; ar.g.position.y += Math.sin(G.t * 3) * 0.004; if (!ar.got && G.party.some(m => m.isPlayer && !m.dead && m.pos.distanceTo(ar.pos) < 1.4)) G.collectArtifact(ar); });
    for (let i = W.hearts.length - 1; i >= 0; i--) {
      const h = W.hearts[i]; h.age += dt; h.mesh.rotation.y += dt * 3;
      if (h.vel) { h.vel.y -= 20 * dt; h.pos.addScaledVector(h.vel, dt); const gy = W.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3); if (h.pos.y < gy + 0.4) { h.pos.y = gy + 0.4; h.vel = null; } }
      if (G.players().some(p => p.pos.distanceTo(h.pos) < 1.1 && !p.dead)) { if (G.hp < G.maxHp) { G.hp++; updateHearts(); } X.sfx('heart'); W.root.remove(h.mesh); W.hearts.splice(i, 1); }
      else if (h.age > 15) { W.root.remove(h.mesh); W.hearts.splice(i, 1); }
    }
    if (W.exit) {
      const open = !W.exit.needs || W.isDone(W.exit.needs);
      W.exit.g.visible = open; W.exit.ring.rotation.z += dt;
      if (open && !G.done && G.players().some(p => !p.dead && Math.hypot(p.pos.x - W.exit.pos.x, p.pos.z - W.exit.pos.z) < 1.4 && Math.abs(p.pos.y - W.exit.pos.y) < 1.5)) finishLevel();
    }
  } else { G.party.forEach(m => animActor(m, dt)); if (G.mode === 'cine') W.updaters.forEach(f => f(dt, a)); }
  W.updateStuds(dt, G.party.filter(m => !m.dead), save.shop.magnet ? 4.5 : 2.4);
  W.updatePop(dt);
  Object.values(W.npcs).forEach(n => X.animFig(n.f, n.anim, dt));
  if (G.mode === 'cine') W.updateEnemies(0, G.players());
  W.doors.forEach(d => { const ty = d.open ? d.y - d.h - 0.1 : d.y; d.g.position.y += (ty - d.g.position.y) * Math.min(1, dt * 3); });
  W.breakables.forEach(b => { if (b.wob > 0) { b.wob -= dt; b.mesh.rotation.z = Math.sin(b.wob * 40) * b.wob * 0.5; } });
  W.hints.forEach(h => { if (h.on) { const y = h.base + Math.sin(G.t * 3) * 0.12; h.sp.position.y = y; h.ring.position.y = y; } });
  W.eyes.forEach(e => { if (e.on) { e.ball.rotation.y = Math.atan2(a.pos.x - e.x, a.pos.z - e.z); e.disc.material.opacity = (a.invisible ? 0.1 : 0.2) + Math.sin(G.t * 5) * 0.06; } X.animFig(e.guard, { cheer: !e.on && Math.sin(G.t * 3) > 0.5 }, dt); });
  W.flames.forEach(f => { if (f.on) { f.fl.forEach((c, i) => { c.scale.y = 0.7 + Math.sin(G.t * 12 + i * 1.7) * 0.3; }); f.light.intensity = 1.2 + Math.sin(G.t * 20) * 0.3; } });
  updateCamera(dt);
  updateHud(dt);
  updateCine(dt);
}
function pause() { G.mode = 'pause'; showScreen('pause'); $('bP2Leave').classList.toggle('hide', !G.p2); G.menuFocusFirst(); }
function resume() { showScreen(null); G.mode = 'play'; }

/* ---------- buttons ---------- */
function wire() {
  const on = (id, fn) => { const el = $(id); if (el) el.onclick = () => { X.audio.init(); X.sfx('switch'); fn(); }; };
  on('bContinue', () => { const n = Math.min(save.unlocked, X.LEVELS.length) - 1; G.startLevel(save.levels[0] && save.levels[0].done ? n : 0, false); });
  // explore the open world: start in the town of the next chapter you haven't finished
  on('bExplore', () => { let n = X.LEVELS.findIndex((L, k) => !(save.levels[k] && save.levels[k].done)); if (n < 0) n = X.LEVELS.length - 1; n = Math.min(n, save.unlocked - 1); X.HUB.go(X.HUB.townOf(n)); });
  on('bResHub', () => { const i = G.level; X.HUB.from = i; X.HUB.go(X.HUB.townOf(i)); });
  on('bQuitHub', () => { const i = G.level; X.HUB.from = i; X.HUB.go(X.HUB.townOf(i)); });
  on('bEndHub', () => { X.HUB.go('jerusalem'); });
  on('bMap', () => { buildMap(); showScreen('map'); G.menuFocusFirst(); });
  on('bHeroes', () => { buildHeroes(); showScreen('heroes'); G.menuFocusFirst(); });
  on('bShop', () => { buildShop(); showScreen('shop'); G.menuFocusFirst(); });
  on('bHow', () => { showScreen('how'); G.menuFocusFirst(); });
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { X.sfx('switch'); if (G.mode === 'title') { showScreen('title'); G.menuFocusFirst(); } else G.toTitle(); });
  on('bResume', resume);
  on('bP2Pad', () => { const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean).length; if (G.p2) G.leaveP2(); G.joinP2(pads >= 2 ? 1 : 0); resume(); });
  on('bP2Keys', () => { if (G.p2) G.leaveP2(); G.joinP2('keys'); resume(); });
  on('bP2Leave', () => { G.leaveP2(); resume(); });
  on('bRestart', () => G.startLevel(G.level, G.free));
  on('bQuit', () => { const h = G.level === 'hub'; G.toTitle(); if (!h) { buildMap(); showScreen('map'); G.menuFocusFirst(); } });
  on('bResMap', () => { G.toTitle(); buildMap(); showScreen('map'); G.menuFocusFirst(); });
  on('bEndMap', () => { G.toTitle(); buildMap(); showScreen('map'); G.menuFocusFirst(); });
  on('bPause', () => { if (G.mode === 'play') pause(); });
  on('cineSkip', cineSkip);
  $('cine').addEventListener('click', e => { if (e.target.id !== 'cineSkip') cineNext(); });
  const snd = () => { $('bSound').textContent = 'Sound: ' + (X.audio.muted ? 'Off' : 'On'); $('bMusic').textContent = 'Music: ' + (X.audio.music ? 'On' : 'Off'); };
  on('bSound', () => { X.audio.setMuted(!X.audio.muted); snd(); });
  on('bMusic', () => { X.audio.setMusic(!X.audio.music); snd(); });
  snd();
  on('bReset', () => { if (confirm('Erase all progress and studs?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } });
  document.addEventListener('pointerdown', () => { X.audio.init(); if (G.mode === 'title' || G.mode === 'menu') X.music.start('calm'); }, { once: true });
  document.addEventListener('keydown', () => { X.audio.init(); if (G.mode === 'title' || G.mode === 'menu') X.music.start('calm'); }, { once: true });
  addEventListener('gamepadconnected', () => { G.input = 'pad'; G.refreshPrompts(); G.menuFocusFirst(); toast('Controller connected! <b>A</b> jump, <b>X</b> use, <b>B</b> power, <b>Y</b> switch.', 3); });
  addEventListener('mousemove', () => { if (G.input === 'pad') { G.input = 'keys'; G.refreshPrompts(); document.querySelectorAll('.padfocus').forEach(x => x.classList.remove('padfocus')); } });
}

// the How to Play page and the cutscene tip follow the controls you are using
G.refreshPrompts = function () {
  const pad = G.input === 'pad';
  document.body.classList.toggle('pad', pad);
  $('cineMore').innerHTML = pad ? 'A &#9654;' : 'tap / Space &#9654;';
  $('cineSkip').innerHTML = pad ? 'Skip (Start) &#9193;' : 'Skip &#9193;';
};
// the menus in the game loop: a controller can drive them even before anything is clicked
function pollMenuPad() { if (G.mode !== 'play' && G.mode !== 'cine') readInput(); }
/* ---------- boot ---------- */
X.makePortraits();
setupTouch();
wire();
G.toTitle();
G.refreshPrompts();
requestAnimationFrame(frame);
// for automated testing
X.debug = { I, keys, edge, save, G, step(sec) { for (let t = 0; t < sec; t += 1 / 30) { readInput(); if (G.mode === 'play' || G.mode === 'cine') tick(1 / 30); W.updateFx(1 / 30, camera); } } };
})(window.XB);
