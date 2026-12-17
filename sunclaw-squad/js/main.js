/* Sunclaw Squad: game state, heroes and their powers, camera, HUD, menus, cutscenes, saving and the main loop. */
(function (X) {
'use strict';
const T = THREE, W = X.W, $ = X.$, rnd = X.rnd;
const G = X.G = { mode: 'boot', hp: 4, maxHp: 4, levelStuds: 0, party: [], active: 0, boss: null, level: -1, free: false, t: 0 };
const GRAV = 28;

/* ---------- save ---------- */
const SAVE_KEY = 'sunclaw-v1';
let save;
try { save = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
if (!save || typeof save !== 'object') save = {};
save.levels = save.levels || {}; save.hub = save.hub || { arts: [], seen: false }; save.bank = save.bank || 0; save.shop = save.shop || {}; save.unlocked = save.unlocked || 1;
G.save = save;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function heroesUnlocked() {
  const s = new Set();
  X.LEVELS.forEach((L, i) => { if (i === 0 || save.levels[i - 1] && save.levels[i - 1].done) (L.party || []).forEach(p => s.add(p)); if (save.levels[i] && save.levels[i].done) (L.joins || []).forEach(p => s.add(p)); });
  SHOP_HEROES.forEach(h => { if (save.shop[h]) s.add(h); });
  return X.HEROES.concat(SHOP_HEROES).filter(h => s.has(h));
}
G.heroesUnlocked = heroesUnlocked;
const SHOP_HEROES = ['guard', 'bristle', 'ratchet', 'nocturna'];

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
function splitOn() { return !!(G.p2 && G.mode === 'play' && !G.done); }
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

/* ---------- input ---------- */
const keys = {};
const I = { mx: 0, mz: 0, jump: false, jumpHeld: false, attack: false, attackHeld: false, special: false, swap: false, build: false, swapTo: -1, rot: 0, camReset: false };
const I2 = { mx: 0, mz: 0, jump: false, jumpHeld: false, attack: false, attackHeld: false, special: false, swap: false, build: false, swapTo: -1, rot: 0, camReset: false };
const edge = { jump: false, attack: false, special: false, swap: false, pause: false, camReset: false };
const edge2 = { jump: false, attack: false, special: false, swap: false, camReset: false, join: false, leave: false };
// player 2 plays on a second controller, or on the keyboard (arrows, Enter, Right Shift, /, ')
G.p2 = null; // { pad: index or 'kb', actor }
let p1Pad = -1;
addEventListener('keydown', e => {
  if (e.repeat) { keys[e.code] = true; return; }
  keys[e.code] = true;
  X.audio.init();
  setPadMode(false);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (G.mode === 'cine') { if (['Space', 'Enter', 'KeyF', 'KeyJ', 'KeyE'].includes(e.code)) cineNext(); if (e.code === 'Escape') cineSkip(); return; }
  const kb2 = G.p2 && G.p2.pad === 'kb';
  if (kb2 || (!G.p2 && G.mode === 'play')) {
    if (e.code === 'Enter') { if (G.p2) edge2.jump = true; else edge2.join = 'kb'; }
    if (kb2 && (e.code === 'ShiftRight')) edge2.attack = true;
    if (kb2 && e.code === 'Slash') edge2.special = true;
    if (kb2 && e.code === 'Quote') edge2.swap = true;
    if (kb2 && e.code === 'Backspace') edge2.leave = true;
  }
  if (e.code === 'Space') edge.jump = true;
  if (e.code === 'KeyF' || (!kb2 && e.code === 'KeyJ')) edge.attack = true;
  if (e.code === 'KeyE' || (!kb2 && e.code === 'KeyK')) edge.special = true;
  if (e.code === 'KeyQ' || e.code === 'Tab') edge.swap = true;
  if (e.code === 'KeyV') edge.camReset = true;
  if (e.code === 'Escape' || e.code === 'KeyP') edge.pause = true;
  if (e.code === 'KeyM') { X.audio.setMuted(!X.audio.muted); toast(X.audio.muted ? 'Sound off' : 'Sound on'); }
  const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) I.swapTo = n - 1;
});
addEventListener('keyup', e => { keys[e.code] = false; });
renderer.domElement.addEventListener('mousedown', e => { X.audio.init(); if (G.mode === 'cine') { cineNext(); return; } if (e.button === 0) { edge.attack = true; keys.Mouse0 = true; } if (e.button === 2) edge.special = true; });
addEventListener('mouseup', e => { if (e.button === 0) keys.Mouse0 = false; });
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
const padPrevs = {};
function readInput() {
  const kb2 = G.p2 && G.p2.pad === 'kb';
  let mx = 0, mz = 0, rot = 0;
  if (keys.KeyA || (!kb2 && keys.ArrowLeft)) mx -= 1; if (keys.KeyD || (!kb2 && keys.ArrowRight)) mx += 1;
  if (keys.KeyW || (!kb2 && keys.ArrowUp)) mz -= 1; if (keys.KeyS || (!kb2 && keys.ArrowDown)) mz += 1;
  if (keys.KeyZ) rot -= 1; if (keys.KeyC) rot += 1;
  rot += (touch.btn.camL ? -1 : 0) + (touch.btn.camR ? 1 : 0);
  mx += touch.x; mz += touch.y;
  let jumpHeld = !!keys.Space || !!touch.btn.jump, attackHeld = !!(keys.KeyF || (!kb2 && keys.KeyJ) || keys.Mouse0 || touch.btn.attack), build = !!keys.KeyB || !!touch.btn.build;
  // player 2 on the keyboard
  let m2x = 0, m2z = 0, rot2 = 0, j2 = false, a2 = false;
  if (kb2) {
    if (keys.ArrowLeft) m2x -= 1; if (keys.ArrowRight) m2x += 1; if (keys.ArrowUp) m2z -= 1; if (keys.ArrowDown) m2z += 1;
    if (keys.BracketLeft) rot2 -= 1; if (keys.BracketRight) rot2 += 1;
    j2 = !!keys.Enter; a2 = !!keys.ShiftRight;
  }
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (let pi = 0; pi < pads.length; pi++) {
    const p = pads[pi];
    if (!p) continue;
    const b = i => p.buttons[i] && p.buttons[i].pressed;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0, rx = p.axes[2] || 0;
    let padPrev = padPrevs[pi] || {};
    const now = { a: b(0), x: b(2), bb: b(1), y: b(3), st: b(9), sel: b(8), lb: b(4), rb: b(5), r3: b(11) };
    const any = Object.values(now).some(v => v) || Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5;
    // the second controller belongs to player 2
    if (G.p2 && G.p2.pad === pi) {
      if (G.mode === 'play') {
        if (Math.abs(ax) > 0.2) m2x += ax; if (Math.abs(ay) > 0.2) m2z += ay;
        if (b(14)) m2x -= 1; if (b(15)) m2x += 1; if (b(12)) m2z -= 1; if (b(13)) m2z += 1;
        if (Math.abs(rx) > 0.25) rot2 += rx; if (b(6)) rot2 -= 1; if (b(7)) rot2 += 1;
        if (now.a && !padPrev.a) edge2.jump = true;
        if (now.x && !padPrev.x) edge2.attack = true;
        if (now.bb && !padPrev.bb) edge2.special = true;
        if ((now.y && !padPrev.y) || (now.rb && !padPrev.rb)) edge2.swap = true;
        if (now.r3 && !padPrev.r3) edge2.camReset = true;
        if (now.sel && !padPrev.sel) edge2.leave = true;
        if (now.st && !padPrev.st) edge.pause = true;
        j2 = j2 || now.a; a2 = a2 || now.x;
      } else if (G.mode === 'cine' && cine && now.a && !padPrev.a) cineNext();
      padPrevs[pi] = now; continue;
    }
    if (p1Pad < 0 && any) p1Pad = pi;
    if (p1Pad >= 0 && pi !== p1Pad) {
      // another controller: Start or A asks to join as player 2
      if (G.mode === 'play' && !G.p2 && ((now.st && !padPrev.st) || (now.a && !padPrev.a))) edge2.join = pi;
      padPrevs[pi] = now; continue;
    }
    if (Math.abs(ax) > 0.2) mx += ax; if (Math.abs(ay) > 0.2) mz += ay;
    if (b(14)) mx -= 1; if (b(15)) mx += 1; if (b(12)) mz -= 1; if (b(13)) mz += 1;
    if (Math.abs(rx) > 0.25) rot += rx; if (b(6)) rot -= 1; if (b(7)) rot += 1;
    if (now.r3 && !padPrev.r3) edge.camReset = true;
    const nav = Object.assign({}, now, { bk: now.sel, up: b(12) || ay < -0.5, down: b(13) || ay > 0.5, left: b(14) || ax < -0.5, right: b(15) || ax > 0.5 });
    const navPrev = padPrevs['nav' + pi] || {}; padPrevs['nav' + pi] = nav;
    if (Object.keys(nav).some(k => nav[k])) setPadMode(true);
    if (padMenu(nav, navPrev)) { padPrevs[pi] = now; mx = 0; mz = 0; continue; }
    if (G.mode === 'cine') {
      if ((now.sel && !padPrev.sel) || (now.bb && !padPrev.bb)) cineSkip();
      else if (now.a && !padPrev.a) cineNext();
      padPrevs[pi] = now; mx = 0; mz = 0; continue;
    }
    if (now.a && !padPrev.a) { edge.jump = true; X.audio.init(); }
    if (now.x && !padPrev.x) edge.attack = true;
    if (now.bb && !padPrev.bb) edge.special = true;
    if ((now.y && !padPrev.y) || (now.rb && !padPrev.rb)) edge.swap = true;
    if (now.st && !padPrev.st) edge.pause = true;
    jumpHeld = jumpHeld || now.a; attackHeld = attackHeld || now.x;
    padPrevs[pi] = now;
  }
  const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  I.mx = mx; I.mz = mz; I.jumpHeld = jumpHeld; I.attackHeld = attackHeld; I.build = build; I.rot = X.clamp(rot, -1, 1);
  I.jump = edge.jump; I.attack = edge.attack; I.special = edge.special; I.swap = edge.swap; I.pause = edge.pause; I.camReset = edge.camReset;
  edge.jump = edge.attack = edge.special = edge.swap = edge.pause = edge.camReset = false;
  const l2 = Math.hypot(m2x, m2z); if (l2 > 1) { m2x /= l2; m2z /= l2; }
  I2.mx = m2x; I2.mz = m2z; I2.jumpHeld = j2; I2.attackHeld = a2; I2.build = false; I2.rot = X.clamp(rot2, -1, 1);
  I2.jump = edge2.jump; I2.attack = edge2.attack; I2.special = edge2.special; I2.swap = edge2.swap; I2.camReset = edge2.camReset;
  I2.join = edge2.join; I2.leave = edge2.leave;
  edge2.jump = edge2.attack = edge2.special = edge2.swap = edge2.camReset = edge2.leave = false; edge2.join = false;
}

/* ---------- controller: menus and button names ---------- */
G.pad = false;
function setPadMode(on) { if (G.pad === on) return; G.pad = on; document.body.classList.toggle('pad', on); if (!on) document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); }
// "<b>F</b> / <b>X</b>" shows only the name for the device in use (both on touch screens)
function padText(t) {
  if (!t || touch.on) return t;
  return t.replace(/<b>WASD<\/b> \/ left stick/g, G.pad ? '<b>left stick</b>' : '<b>WASD</b> or arrows')
    .replace(/<b>Z<\/b> <b>C<\/b> \/ right stick/g, G.pad ? '<b>right stick</b>' : '<b>Z</b> and <b>C</b>')
    .replace(/<b>([^<]+)<\/b> \/ <b>([^<]+)<\/b>/g, G.pad ? '<b>$2</b>' : '<b>$1</b>');
}
function activeScreen() {
  if (G.mode === 'play' || G.mode === 'cine') return null;
  return [...document.querySelectorAll('.screen')].find(s => !s.classList.contains('hide')) || null;
}
function focusables(scr) { return [...scr.querySelectorAll('button')].filter(e => e.offsetParent !== null && !e.disabled); }
let navHeld = 0, navDir = '';
function padMenu(now, prev) {
  const scr = activeScreen(); if (!scr) { navDir = ''; return false; }
  const list = focusables(scr); if (!list.length) return true;
  let cur = list.find(e => e.classList.contains('padfocus'));
  const setFocus = el => { list.forEach(e => e.classList.remove('padfocus')); el.classList.add('padfocus'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  if (!cur) { cur = list[0]; setFocus(cur); }
  const dir = now.up ? 'up' : now.down ? 'down' : now.left ? 'left' : now.right ? 'right' : '';
  const t = performance.now();
  if (dir && (dir !== navDir || t > navHeld)) {
    navHeld = t + (dir !== navDir ? 380 : 140); navDir = dir;
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bd = 1e9;
    list.forEach(e => {
      if (e === cur) return;
      const q = e.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy;
      const main = dir === 'up' ? -dy : dir === 'down' ? dy : dir === 'left' ? -dx : dx;
      const side = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
      if (main < 4) return;
      const horiz = dir === 'left' || dir === 'right';
      const overlap = horiz ? q.top < r.bottom && q.bottom > r.top : q.left < r.right && q.right > r.left;
      const d = (horiz && !overlap ? 5000 : 0) + main + side * 2.2; if (d < bd) { bd = d; best = e; }
    });
    if (best) { setFocus(best); X.sfx('clack'); }
  } else if (!dir) navDir = '';
  if (now.a && !prev.a) { X.audio.init(); cur.click(); setTimeout(() => { const s2 = activeScreen(); if (s2) { const l2 = focusables(s2); if (l2.length && !l2.some(e => e.classList.contains('padfocus'))) l2[0].classList.add('padfocus'); } }, 30); }
  if (now.bb && !prev.bb) {
    if (G.mode === 'pause') resume();
    else { const back = scr.querySelector('[data-back]:not(.hide)') || scr.querySelector('#bResMap, #bEndMap'); if (back) back.click(); }
  }
  if (now.st && !prev.st && G.mode === 'pause') resume();
  return true;
}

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
  const big = X.CHARS[form].big;
  a.r = big ? 0.5 : 0.32; a.h = big ? 2.4 : 1.55;
  a.def = X.CHARS[form];
  a.f.root.rotation.y = a.yaw;
  W.root.add(a.f.root);
  if (a.invisible && !X.CHARS[form].maskForm && form.slice(-1) !== 'M') X.setFigOpacity(a.f, 0.18);
}
G.activeActor = () => G.party[G.active];
function ability(a) { return X.CHARS[a.form].ability; }
// each puzzle is drawn with the portrait of the hero who solves it; anyone with the same power can solve it too
const NEEDS = { tansy: 'rifle', goldie: 'hook', wren: 'glide', inkwell: 'invisible', ember: 'fireproof', butterbean: 'smash', ziggy: 'superjump' };
function canSolve(a, charId) { return a.id === charId || ability(a) === NEEDS[charId]; }

/* ---------- messages ---------- */
let toastT = 0;
function toast(text, time) { const el = $('toast'); el.innerHTML = padText(text); el.classList.add('on'); toastT = time || 2.6; }
G.toastMsg = (t, s) => toast(t, s);
// the level being played: a story level, or the open Drift hub
const curL = () => (G.level === 'hub' ? X.HUB : X.LEVELS[G.level]);
// studs picked up while roaming the hub go straight into the bank when you leave it
function bankHub() { if (G.level === 'hub' && G.levelStuds > 0) { save.bank += G.levelStuds; G.levelStuds = 0; persist(); } }
G.bankHub = bankHub;
G.toast = toast;
G.message = toast;
function hintBar(text) { text = padText(text); const el = $('hint'); if (el._t !== text) { el._t = text; el.innerHTML = text || ''; el.classList.toggle('on', !!text); } }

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
  const a = who && who.isPlayer ? who : G.activeActor(); if (!a || a.dead || G.inv > 0 || G.mode !== 'play') return;
  if (save.shop.tough && Math.random() < 0.3) return;
  G.hp -= n; G.inv = 1.3; X.sfx('hurt');
  if (from) { const dx = a.pos.x - from.x, dz = a.pos.z - from.z, l = Math.hypot(dx, dz) || 1; a.vel.x = dx / l * 7; a.vel.z = dz / l * 7; a.vel.y = 5; }
  $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
  updateHearts();
  if (G.hp <= 0) killPlayer(a);
};
function killPlayer(a) {
  a = a || G.activeActor(); a.dead = true; a.deadT = 1.3;
  X.sfx('die');
  W.debris(new T.Vector3(a.pos.x, a.pos.y + 0.8, a.pos.z), [a.def.torso, a.def.legs, a.def.skin, a.def.hat.color || '#333'], 14, 1.2);
  a.f.root.visible = false;
  const lose = Math.min(2000, Math.floor(G.levelStuds * 0.1 / 10) * 10);
  G.levelStuds -= lose;
  if (lose > 0) { W.studBurst(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), Math.floor(lose / 2)); W.studs.slice(-24).forEach(s => { if (s.vel) s.life = 6; }); }
}
function respawn(a) {
  a = a || G.activeActor(); a.dead = false; a.f.root.visible = true;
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
function meleeHit(a, reach, dmg, all) {
  const fw = facing(a);
  let hit = false;
  const inFront = (x, z, r) => { const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz); return d < reach + (r || 0) && (all || d < 0.6 || (dx * fw.x + dz * fw.z) / d > 0.1); };
  for (const e of W.enemies) if (!e.dead && Math.abs(e.pos.y - a.pos.y) < 2 && inFront(e.pos.x, e.pos.z, e.r)) { W.hurtEnemy(e, dmg, a.pos); hit = true; }
  for (const b of W.breakables.slice()) if (Math.abs(b.pos.y - a.pos.y) < 2 && inFront(b.pos.x, b.pos.z, b.r)) { W.hitBreakable(b, 1); hit = true; }
  for (const c of W.cracks.slice()) {
    const cx = X.clamp(a.pos.x, c.pos.x - c.w / 2, c.pos.x + c.w / 2), cz = X.clamp(a.pos.z, c.pos.z - c.d / 2, c.pos.z + c.d / 2);
    if (Math.hypot(cx - a.pos.x, cz - a.pos.z) < reach + 0.2 && a.pos.y < c.pos.y + c.h / 2 + 0.5 && a.pos.y > c.pos.y - c.h / 2 - 2) {
      if (ability(a) === 'smash') { W.hitCracked(c); hit = true; } else if (a.isPlayer) { X.sfx('clank'); toast('Those bricks are cracked. Only <b>Granny Butterbean</b> and her frying pan can smash them.'); }
      break;
    }
  }
  if (G.boss && G.boss.hitMelee && G.boss.hitMelee(a, reach, dmg)) hit = true;
  return hit;
}
function aimPoint(a) {
  const fw = facing(a);
  const from = new T.Vector3(a.pos.x, a.pos.y + 1.1, a.pos.z);
  let best = null, bestScore = Infinity;
  const consider = (p, bonus) => {
    const d = p.clone().sub(from); const dist = d.length(); if (dist > 24 || dist < 0.3) return;
    const dot = (d.x * fw.x + d.z * fw.z) / Math.hypot(d.x, d.z);
    if (dot < 0.55 && dist > 3) return;
    const score = dist * (1.6 - dot) - (bonus || 0);
    if (score < bestScore) { bestScore = score; best = p; }
  };
  W.targets.forEach(t => { if (!t.hit && t.g.visible) consider(t.pos(), 4); });
  W.enemies.forEach(e => { if (!e.dead) consider(new T.Vector3(e.pos.x, e.pos.y + e.h * 0.55, e.pos.z)); });
  if (G.boss && G.boss.aimPoints) G.boss.aimPoints().forEach(p => consider(p, 3));
  return { from, to: best || from.clone().add(fw.multiplyScalar(20)) };
}
function doSpecial(a) {
  if (a.specCd > 0) return;
  const ab = ability(a);
  const hand = new T.Vector3(a.pos.x, a.pos.y + 1.1, a.pos.z);
  switch (ab) {
    case 'rifle': {
      const ap = aimPoint(a);
      a.yaw = Math.atan2(ap.to.x - a.pos.x, ap.to.z - a.pos.z);
      W.shot(ap.from.add(facing(a).multiplyScalar(0.5)), ap.to, { owner: 'player', kind: 'bullet', speed: 30, dmg: 2, color: 0x8a5a2a, size: 1.3 });
      X.sfx('sling'); a.specCd = 0.45; a.aimT = 0.4;
      break;
    }
    case 'hook': {
      let ring = null, bd = 11;
      W.rings.forEach(r => { if (r.done || !r.g.visible) return; const d = r.pos().distanceTo(a.pos); if (d < bd) { bd = d; ring = r; } });
      if (ring) {
        a.yaw = Math.atan2(ring.pos().x - a.pos.x, ring.pos().z - a.pos.z);
        G.hook = { a, ring, t: 0 }; X.sfx('rope'); a.specCd = 1;
      } else {
        const fw = facing(a);
        W.shot(hand.clone().add(fw.clone().multiplyScalar(0.5)), hand.clone().add(fw.multiplyScalar(20)), { owner: 'player', kind: 'harpoon', speed: 22, dmg: 2, color: 0xd8b878, life: 0.6 });
        X.sfx('rope'); a.specCd = 0.6;
      }
      break;
    }
    case 'glide': {
      X.sfx('dream'); a.specCd = 1.3;
      for (let i = 0; i < 22; i++) { const ang = i / 22 * Math.PI * 2; W.puff(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), i % 2 ? 0xffe27a : 0xd8a0ff, 0.35, 0.8, new T.Vector3(Math.cos(ang) * 5, rnd(0, 2), Math.sin(ang) * 5), true); }
      W.enemies.forEach(e => { if (!e.dead && e.pos.distanceTo(a.pos) < 4) W.hurtEnemy(e, 1, a.pos); });
      W.breakables.slice().forEach(b => { if (b.pos.distanceTo(a.pos) < 3) W.hitBreakable(b, 1); });
      if (G.boss && G.boss.hitMelee) G.boss.hitMelee(a, 3.5, 1);
      break;
    }
    case 'invisible': {
      a.invisible = !a.invisible; X.sfx(a.invisible ? 'vanish' : 'appear'); a.specCd = 0.3;
      const mf = X.CHARS[a.id].maskForm;
      if (mf) { setForm(a, a.invisible ? mf : a.id); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1.3, a.pos.z), 0xffe27a, 8); }
      else X.setFigOpacity(a.f, a.invisible ? 0.18 : 1);
      toast(a.invisible ? 'Shadow fur! <b>Moth lookouts</b> and pirates can\'t see her.' : 'Back out of the shadows.', 1.8);
      break;
    }
    case 'fireproof':
      if (G.hp < G.maxHp) {
        G.hp++; updateHearts(); X.sfx('heal'); a.specCd = 8;
        for (let i = 0; i < 12; i++) W.puff(new T.Vector3(a.pos.x + rnd(-0.6, 0.6), a.pos.y + rnd(0.3, 1.8), a.pos.z + rnd(-0.6, 0.6)), 0xffb070, 0.4, 0.9, null, true);
        toast(`${a.def.short} sips a mug of <b>hot cocoa</b>. +1 heart!`, 1.8);
      } else { X.sfx('whoosh'); a.specCd = 0.7; a.attackT = 0.3; a.spin = 0.4; meleeHit(a, 2.0, 2, true); }
      break;
    case 'smash':
      X.sfx('whoosh'); a.specCd = 0.8; a.attackT = 0.3; a.spin = 0.5;
      meleeHit(a, 2.2, 2, true);
      break;
    case 'superjump':
      if (a.onGround || a.coyote > 0) { a.vel.y = 15.6; a.onGround = false; a.coyote = 0; a.jumps = 2; X.sfx('superjump'); a.specCd = 0.5; for (let i = 0; i < 8; i++) W.puff(a.pos.clone(), 0xd8c8a0, 0.5, 0.5, new T.Vector3(rnd(-2, 2), 0.5, rnd(-2, 2))); }
      break;
  }
  updatePartyHud();
}

/* ---------- the player-controlled hero ---------- */
function updatePlayer(a, dt, I, yaw) {
  if (a.dead) { a.deadT -= dt; if (a.deadT <= 0) respawn(a); return; }
  const big = false;
  const speed = a.id === 'ziggy' ? 6.9 : a.id === 'butterbean' || a.id === 'ember' ? 5.9 : 6.3;
  const cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0);
  const wx = I.mx * cy + I.mz * sy, wz = -I.mx * sy + I.mz * cy;
  const tx = wx * speed, tz = wz * speed;
  const k = Math.min(1, dt * (a.onGround ? 14 : 5));
  a.vel.x += (tx - a.vel.x) * k; a.vel.z += (tz - a.vel.z) * k;
  if (Math.abs(I.mx) + Math.abs(I.mz) > 0.1) a.yaw = Math.atan2(wx, wz);
  a.coyote -= dt;
  if (I.jump) {
    if (a.onGround || a.coyote > 0) { a.vel.y = big ? 9.4 : 10; a.jumps = 1; a.coyote = 0; X.sfx('jump'); }
    else if (a.jumps < 2 && !big) { a.vel.y = 9; a.jumps = 2; X.sfx('jump'); for (let i = 0; i < 5; i++) W.puff(a.pos.clone(), 0xffffff, 0.3, 0.4, new T.Vector3(rnd(-1, 1), -1, rnd(-1, 1))); }
  }
  a.glide = false;
  if (ability(a) === 'glide' && !a.onGround && I.jumpHeld && a.vel.y < 0) { a.glide = true; if (Math.random() < 0.3) W.puff(new T.Vector3(a.pos.x + rnd(-0.6, 0.6), a.pos.y + 1, a.pos.z), X.pick([0xffe08a, 0xd8a0ff]), 0.25, 0.5, null, true); }
  a.vel.y -= GRAV * dt;
  if (a.glide) a.vel.y = Math.max(a.vel.y, -1.5);
  if (a.vel.y < -30) a.vel.y = -30;
  const was = a.onGround;
  W.move(a, dt);
  if (a.onGround) { a.jumps = 0; a.coyote = 0.12; if (!was) X.sfx('land'); a.groundT += dt; if (a.groundT > 0.25 && !inHazard(a)) a.lastSafe.copy(a.pos); } else a.groundT = 0;
  // jump pads
  for (const p of W.pads) if (a.onGround && Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < 0.9 && Math.abs(a.pos.y - p.y - 0.3) < 0.4) { a.vel.y = p.power; a.onGround = false; X.sfx('superjump'); }
  // attack / levers / building
  a.attackT -= dt; a.attackCd -= dt; a.specCd -= dt; a.aimT = (a.aimT || 0) - dt;
  let nearBuild = null;
  for (const b of W.builds) if (!b.done && Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < 2.3 && Math.abs(b.pos.y - a.pos.y) < 1.5) nearBuild = b;
  if (a === G.activeActor()) G.nearBuild = nearBuild;
  const building = nearBuild && (I.build || (I.attackHeld && a.holdT > 0.2));
  a.holdT = I.attackHeld ? (a.holdT || 0) + dt : 0;
  W.builds.forEach(b => { if (b === nearBuild && building) W.updateBuild(b, dt, true); else if (a === G.activeActor()) W.updateBuild(b, dt, false); });
  if (building) { a.yaw = Math.atan2(nearBuild.pos.x - a.pos.x, nearBuild.pos.z - a.pos.z); a.attackT = 0.2; a.vel.x *= 0.5; a.vel.z *= 0.5; }
  if (I.attack && !building) {
    let lever = null;
    for (const l of W.levers) if (!l.pulled && Math.hypot(l.pos.x - a.pos.x, l.pos.z - a.pos.z) < 1.7 && Math.abs(l.pos.y - a.pos.y) < 1.5) lever = l;
    if (lever) { a.yaw = Math.atan2(lever.pos.x - a.pos.x, lever.pos.z - a.pos.z); W.pullLever(lever); a.attackT = 0.3; }
    else if (a.attackCd <= 0) {
      a.attackT = 0.28; a.attackCd = big ? 0.45 : 0.3;
      X.sfx(meleeHit(a, 1.5, (a.form === 'butterbean' || a.form === 'bristle') ? 2 : 1) ? (X.CHARS[a.form].hand === 'pan' ? 'clank' : 'punch') : (X.CHARS[a.form].hand === 'sword' ? 'sword' : 'whoosh'));
    }
  }
  if (I.special) doSpecial(a);
  // hazards
  if (G.inv <= 0) {
    for (const f of W.flames) if (f.on && a.pos.x > f.min.x && a.pos.x < f.max.x && a.pos.z > f.min.y && a.pos.z < f.max.y && a.pos.y < f.y + 1) {
      if (ability(a) === 'fireproof') break;
      G.hurtPlayer(1, null, a); if (f.back) { a.pos.x = f.back[0]; a.pos.z = f.back[1]; } else a.pos.z = f.max.y + 1; a.vel.set(0, 4, 0);
      toast('Hot hot HOT! Only <b>Ember</b> can walk through fire.');
      break;
    }
    for (const e of W.eyes) if (e.on && !a.invisible && Math.hypot(a.pos.x - e.x, a.pos.z - e.z) < e.r && a.pos.y < e.y + 3) {
      X.sfx('alarm'); G.hurtPlayer(1, null, a);
      if (e.back) { a.pos.x = e.back[0]; a.pos.z = e.back[1]; } else { a.pos.z = e.z + e.r + 1.2; a.pos.x = X.clamp(a.pos.x, -1.5, 1.5); } a.vel.set(0, 3, 0);
      toast('Spotted by a <b>moth lookout</b>! Only <b>Inkwell</b>, in her shadow fur, can sneak past.');
      break;
    }
  }
  if (a.pos.y < W.killY) { X.sfx('splash'); G.hp -= 1; updateHearts(); toast('Whoops! Mind the edge.', 1.5); if (G.hp <= 0) { killPlayer(a); return; } a.pos.copy(a.lastSafe); a.pos.y += 0.5; a.vel.set(0, 0, 0); G.inv = 1.5; }
  animActor(a, dt);
}
function inHazard(a) {
  for (const f of W.flames) if (f.on && a.pos.x > f.min.x - 0.6 && a.pos.x < f.max.x + 0.6 && a.pos.z > f.min.y - 0.6 && a.pos.z < f.max.y + 0.6) return true;
  for (const e of W.eyes) if (e.on && Math.hypot(a.pos.x - e.x, a.pos.z - e.z) < e.r + 0.6) return true;
  return false;
}
function animActor(a, dt) {
  const r = a.f.root;
  r.rotation.y += ((a.yaw - r.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 14);
  if (a.spin > 0) { a.spin -= dt; r.rotation.y += dt * 30; }
  X.animFig(a.f, { speed: Math.hypot(a.vel.x, a.vel.z), air: !a.onGround && !a.glide, glide: a.glide, attack: a.attackT > 0 ? 1 - a.attackT / 0.28 : 0, aim: a.aimT > 0, big: a.form === 'hyde', cheer: a.cheer }, dt);
  if (a.isPlayer && G.inv > 0 && !a.dead && !a.p2) r.visible = Math.floor(G.inv * 12) % 2 === 0; else if (!a.dead) r.visible = true;
}

/* ---------- companions follow and help ---------- */
function updateCompanion(a, dt, lead, slot) {
  const row = Math.floor(slot / 2), side = slot % 2 ? 1 : -1;
  const tx = lead.pos.x + side * (1.2 + row * 0.4), tz = lead.pos.z + 1.4 + row * 1.1;
  const dx = tx - a.pos.x, dz = tz - a.pos.z, d = Math.hypot(dx, dz);
  const dl = a.pos.distanceTo(lead.pos);
  let vx = 0, vz = 0;
  if (d > 0.5) { const sp = Math.min(a.form === 'hyde' ? 5.6 : 6.6, d * 3); vx = dx / d * sp; vz = dz / d * sp; }
  const k = Math.min(1, dt * (a.onGround ? 10 : 4));
  a.vel.x += (vx - a.vel.x) * k; a.vel.z += (vz - a.vel.z) * k;
  if (d > 0.5) a.yaw = Math.atan2(dx, dz); else a.yaw += ((lead.yaw - a.yaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * dt * 3;
  if (a.onGround && ((a.hitWall && d > 1) || (lead.pos.y > a.pos.y + 0.8 && dl < 4))) { a.vel.y = 10; X.sfx && 0; }
  a.vel.y -= GRAV * dt;
  W.move(a, dt);
  a.stuck = (dl > 5 && Math.abs(lead.pos.y - a.pos.y) > 1.5) ? a.stuck + dt : 0;
  if (dl > 11 || a.pos.y < W.killY || a.stuck > 1.5) {
    if (lead.onGround || a.pos.y < W.killY) {
      a.pos.set(lead.pos.x + side * 0.8, lead.pos.y + 0.2, lead.pos.z + 0.8); a.vel.set(0, 0, 0); a.stuck = 0;
      W.sparkle(a.pos, 0xffffff, 6);
    }
  }
  // help in fights
  a.aiAtk -= dt; a.attackT -= dt;
  if (a.aiAtk <= 0 && G.mode === 'play') {
    for (const e of W.enemies) if (!e.dead && e.pos.distanceTo(a.pos) < 1.6) { a.yaw = Math.atan2(e.pos.x - a.pos.x, e.pos.z - a.pos.z); W.hurtEnemy(e, 1, a.pos); a.attackT = 0.28; X.sfx('punch'); a.aiAtk = rnd(0.9, 1.4); break; }
  }
  a.glide = false;
  animActor(a, dt);
}

/* ---------- switching heroes ---------- */
G.switchTo = function (i) {
  if (i < 0 || i >= G.party.length || i === G.active) return;
  if (G.p2 && G.party[i] === G.p2.actor) return;
  const old = G.activeActor(); if (old.dead) return;
  old.isPlayer = false; old.f.root.visible = true;
  G.active = i;
  const a = G.activeActor(); a.isPlayer = true; a.lastSafe.copy(a.pos); a.vel.set(0, 0, 0);
  if (a.pos.distanceTo(old.pos) > 14) a.pos.copy(old.pos);
  X.sfx('switch'); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0xffffff, 8);
  toast(`<b>${a.def.name}</b>: ${a.def.powerText}`, 2.2);
  updatePartyHud();
};

/* ---------- camera ---------- */
const camera2 = new T.PerspectiveCamera(50, 1, 0.1, 400);
const views = [{ cam: camera, yaw: 0, pos: new T.Vector3(0, 10, 12), look: new T.Vector3(), dist: 1 }, { cam: camera2, yaw: 0, pos: new T.Vector3(0, 10, 12), look: new T.Vector3(), dist: 1 }];
G.views = views;
G.camOff = new T.Vector3(0, 8.2, 10.2); G.camOffTarget = G.camOff.clone();
// how far along the line from the hero to the camera we can go before a wall gets in the way (0..1)
function camClear(from, to) {
  const d = to.clone().sub(from); let tmin = 1;
  for (const s of W.solids) {
    if (!s.on) continue;
    if (s.max.y - s.min.y < 1.2) continue;
    let t0 = 0, t1 = 1, ok = true;
    for (const ax of ['x', 'y', 'z']) {
      const o = from[ax], v = d[ax], lo = s.min[ax] - 0.25, hi = s.max[ax] + 0.25;
      if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) { ok = false; break; } continue; }
      let a1 = (lo - o) / v, a2 = (hi - o) / v; if (a1 > a2) { const tt = a1; a1 = a2; a2 = tt; }
      t0 = Math.max(t0, a1); t1 = Math.min(t1, a2); if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 > 0.02 && t0 < tmin) tmin = t0;
  }
  return tmin;
}
function updateView(v, a, inp, dt, snap) {
  if (inp) {
    if (inp.camReset) v.yawT = 0;
    if (Math.abs(inp.rot) > 0.05) { v.yaw += inp.rot * dt * 2.4; v.yawT = null; }
    if (v.yawT != null) { const dd = ((v.yawT - v.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; v.yaw += dd * Math.min(1, dt * 5); if (Math.abs(dd) < 0.01) v.yawT = null; }
  }
  const focus = (G.camFocus && v === views[0]) ? G.camFocus : a.pos;
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
  const off = new T.Vector3(G.camOff.z * sy, G.camOff.y, G.camOff.z * cy);
  const head = new T.Vector3(focus.x, focus.y + 1.4, focus.z);
  let want = head.clone().add(off).add(new T.Vector3(0, -0.4, 0));
  const k = (G.mode === 'cine') ? 1 : Math.max(0.35, camClear(head, want));
  v.dist += (k - v.dist) * Math.min(1, dt * (k < v.dist ? 12 : 3));
  if (snap) v.dist = k;
  want = head.clone().lerp(want, v.dist);
  const look = new T.Vector3(focus.x - sy * 2, focus.y + 1, focus.z - cy * 2);
  if (snap) { v.pos.copy(want); v.look.copy(look); }
  v.pos.lerp(want, Math.min(1, dt * 5)); v.look.lerp(look, Math.min(1, dt * 7));
  v.cam.position.copy(v.pos);
  if (G.shake > 0) { v.cam.position.x += rnd(-1, 1) * G.shake * 0.6; v.cam.position.y += rnd(-1, 1) * G.shake * 0.6; }
  v.cam.lookAt(v.look);
}
function updateCamera(dt, snap) {
  const a = G.activeActor(); if (!a) return;
  G.camOff.lerp(G.camOffTarget, Math.min(1, dt * 2));
  updateView(views[0], a, G.mode === 'play' ? I : null, dt, snap);
  if (G.p2) updateView(views[1], G.p2.actor, G.mode === 'play' ? I2 : null, dt, snap);
  if (G.shake > 0) G.shake -= dt;
  sun.position.set(a.pos.x + 12, a.pos.y + 30, a.pos.z + 14); sun.target.position.set(a.pos.x, a.pos.y, a.pos.z - 4);
}

/* ---------- HUD ---------- */
function updatePartyHud() {
  const a = G.activeActor(); if (!a) return;
  $('hudPortrait').src = X.portraits[a.form];
  $('hudName').textContent = a.def.name;
  $('hudPower').textContent = a.def.power;
  const p = $('party'); p.innerHTML = '';
  G.party.forEach((m, i) => {
    if (i === G.active || (G.p2 && m === G.p2.actor)) return;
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
  if (G.nearBuild) h = touch.on ? 'Hold <b>Build</b> to build' : 'Hold <b>F</b> / <b>X</b> to build';
  else {
    let near = null, nd = 5.5;
    W.hints.forEach(x => { if (!x.on) return; const d = Math.hypot(x.sp.position.x - a.pos.x, x.sp.position.z - a.pos.z); if (d < nd) { nd = d; near = x; } });
    if (near) {
      const c = X.CHARS[near.charId];
      const have = G.party.findIndex(m => canSolve(m, near.charId));
      if (canSolve(a, near.charId)) {
        const how = { tansy: 'Press <b>Power</b> to sling an acorn at the target', goldie: 'Press <b>Power</b> to swing the lantern chain at the ring', butterbean: 'Hit the cracked bricks with the frying pan', ember: 'Walk through the fire, then hit the lever', inkwell: a.invisible ? 'Sneak past, then hit the lever' : 'Press <b>Power</b> to melt into the shadows', ziggy: 'Press <b>Power</b> to bounce up high', wren: 'Jump, then hold <b>Jump</b> to sail on the kite cape' }[near.charId] || '';
        h = how;
      } else if (have >= 0) h = `Switch to <b>${c.name}</b> (press ${G.pad ? '<b>Y</b>' : `<b>${have + 1}</b> or <b>Q</b>`}): ${c.power}`;
      else h = `Come back in <b>Free Play</b> with <b>${c.name}</b>`;
    }
  }
  W.hintZones.forEach(z => { if (!z.shown && a.pos.z < z.z && (z.zMin == null || a.pos.z > z.zMin)) { z.shown = true; toast(z.text, 4.5); } });
  hintBar(h);
  if (G.boss) { $('bossBar').classList.remove('hide'); $('bossName').textContent = G.boss.name; $('bossFill').style.width = (100 * Math.max(0, G.boss.hp) / G.boss.maxHp) + '%'; }
  else $('bossBar').classList.add('hide');
  $('buildBar').classList.toggle('hide', !(G.nearBuild && G.nearBuild.progress > 0));
  if (G.nearBuild) $('buildFill').style.width = (G.nearBuild.progress * 100) + '%';
}
function artHud() {
  const st = G.arts;
  $('arts').innerHTML = st.map((g, i) => `<i class="${g ? 'got' : ''}" title="${curL().artifacts[i]}">&#9679;</i>`).join('');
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
  cine.text = L.text || L.narr || ''; cine.shown = 0; cine.typing = true;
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
  G.party.forEach(m => m.isPlayer = false);
  let i = G.party.indexOf(cur); if (i < 0) i = 0;
  G.active = i; G.party[i].isPlayer = true;
  if (G.p2) { const keep = G.party.includes(G.p2.actor) && G.p2.actor !== G.party[i]; if (keep) G.p2.actor.isPlayer = true; else { G.p2.actor.p2 = false; p2Check(); } }
  updatePartyHud();
};
G.teleport = function (x, y, z) {
  G.party.forEach((m, k) => {
    const dx = m.isPlayer ? 0 : (k % 4 - 1.5) * 1.1, dz = m.isPlayer ? 0 : 1.2;
    m.pos.set(x + dx, y, z + dz); m.vel.set(0, 0, 0); m.lastSafe.set(x, y, z); m.stuck = 0; m.dead = false; m.f.root.visible = true;
  });
  G.hook = null;
  views.forEach(v => v.dist = 1);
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
    else hit = a.pos.z < s.z && a.pos.z > (s.zMin == null ? -1e9 : s.zMin) && (s.xr == null || Math.abs(a.pos.x - (s.x || 0)) < s.xr);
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
  const L = hub ? X.HUB : X.LEVELS[i];
  if (hub) free = true;
  G.level = i; G.free = !!free; G.boss = null; G.hook = null; G.camFocus = null;
  G.camOffTarget.set(0, 8.2, 10.2); G.camOff.copy(G.camOffTarget);
  W.reset(scene);
  const cfg = L.build(W, G) || {};
  if (X.Decor) { try { X.Decor.dress(i, L.zones); } catch (e) { console.warn('decor', e); } }
  applyTheme(cfg.theme || {});
  G.party = [];
  const ids = free ? heroesUnlocked() : (L.startParty || L.party).slice();
  ids.forEach((id, k) => { const a = makeActor(id); a.pos.set((k % 4 - 1.5) * 1.1, (cfg.start && cfg.start[1]) || 0, ((cfg.start && cfg.start[2]) || 0) + Math.floor(k / 4) * 1.2); if (cfg.start) a.pos.x += cfg.start[0]; a.lastSafe.copy(a.pos); G.party.push(a); });
  G.active = 0; G.party[0].isPlayer = true;
  views.forEach(v => { v.yaw = 0; v.yawT = null; v.dist = 1; });
  if (G.p2) { const pad = G.p2.pad; G.p2 = null; if (G.party.length > 1) p2Join(pad); } p2Hud();
  G.hp = G.maxHp = save.shop.hearts ? 5 : 4; G.inv = 0; G.levelStuds = 0; studShown = 0;
  const rec = hub ? { arts: X.HUB.artifacts.map((_, k) => !!save.hub.arts[k]) } : (save.levels[i] || {});
  G.arts = (rec.arts || [false, false, false]).slice();
  W.artifacts.forEach(a => { if (G.arts[a.idx]) { a.g.children.forEach(c => { if (c.material) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = 0.35; } }); a.ghost = true; } });
  G.studTarget = Math.max(5000, Math.round(W.studTotal * 0.55 / 1000) * 1000);
  G.done = false; toastT = 0; $('toast').classList.remove('on');
  $('levelName').textContent = L.name;
  updateHearts(); updatePartyHud(); artHud();
  showScreen(null); $('hud').classList.remove('hide');
  updateCamera(1, true);
  X.music.stop(); X.music.start('normal');
  G.mode = 'play';
  if (hub && !save.hub.seen) { save.hub.seen = true; persist(); G.cine(L.intro.map(x => Object.assign({}, x)), () => toast(L.goal, 5)); }
  else if (hub) toast(L.goal, 4);
  else if (!free && L.intro) G.cine(L.intro.map(x => Object.assign({}, x)), () => toast(L.goal || '', 4));
  else toast((free ? 'Free Play: ' : '') + (L.goal || ''), 4);
};
G.startBoss = function (b) { G.boss = b; X.music.stop(); X.music.start('boss'); toast(`<b>${b.name}</b>`, 2.5); };
G.bossDefeated = function () {
  const b = G.boss; G.boss = null; X.sfx('win'); G.shake = 0.8;
  X.music.stop(); X.music.start('normal');
  W.trigger((b && b.id) || 'boss');
  if (b && b.onDefeat) b.onDefeat();
};
G.collectArtifact = function (a) {
  if (a.got) return; a.got = true; W.root.remove(a.g);
  X.sfx('artifact'); W.sparkle(a.pos, 0xffd060, 18);
  const name = curL().artifacts[a.idx];
  if (!G.arts[a.idx]) {
    G.arts[a.idx] = true;
    if (G.level === 'hub') { save.hub.arts[a.idx] = true; persist(); toast(`Drift Yarn Ball found: <b>${name}</b> (${G.arts.filter(Boolean).length} of ${G.arts.length})`, 3.5); }
    else toast(`Golden Yarn Ball found: <b>${name}</b>`, 3.5);
  }
  else { G.addStuds(1000, a.pos); toast(`${name} (already found): +1,000 studs`); }
  artHud();
};
function finishLevel() {
  if (G.done) return; G.done = true;
  const L = X.LEVELS[G.level];
  G.party.forEach(m => { m.cheer = !L.sombre || G.free; m.vel.set(0, 0, 0); });
  X.sfx(L.sombre && !G.free ? 'bell' : 'win');
  if (L.sombre && !G.free) X.music.stop();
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
      <div class="resrow"><span>Super Pawsome target</span><b>${G.studTarget.toLocaleString()} ${extra ? '&#10004;' : ''}</b></div>
      <div class="resrow"><span>Golden Yarn Balls</span><b>${G.arts.map(g => g ? '<i class="ag">&#9679;</i>' : '<i class="an">&#9679;</i>').join('')}</b></div>
      ${extra ? '<div class="extra">SUPER PAWSOME!</div>' : ''}
      ${joins}
      <div class="resrow"><span>Studs in the bank</span><b>${save.bank.toLocaleString()}</b></div>`;
    $('bResNext').classList.toggle('hide', i + 1 >= X.LEVELS.length || G.free);
    $('bResNext').onclick = () => G.startLevel(i + 1, false);
    $('bResHub').onclick = () => { G.hubFrom = i; G.startLevel('hub'); };
    if (i + 1 >= X.LEVELS.length && !G.free && first) { showScreen('ending'); return; }
    showScreen('results');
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
    const arts = (rec.arts || [false, false, false]).map(g => `<i class="${g ? 'ag' : 'an'}">&#9679;</i>`).join('');
    d.innerHTML = `<div class="lnum">${i + 1}</div><div class="linfo"><b>${L.name}</b><small>${L.place}</small>
      <div class="lmeta">${arts} ${rec.extra ? '<span class="xbadge">PAWSOME</span>' : ''} ${rec.best ? '<span>' + rec.best.toLocaleString() + ' studs</span>' : ''}</div>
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
  { id: 'guard', name: 'Rat Deckhand', desc: 'Play as a sky-pirate in Free Play. Yarr.', cost: 20000, hero: true },
  { id: 'tough', name: 'Extra Fluff', desc: 'Some hits just bounce off all that fur.', cost: 40000 },
  { id: 'bristle', name: 'Bosun Bristle', desc: 'Play as the politest pirate in Free Play. His anchor smashes cracked bricks.', cost: 60000, hero: true },
  { id: 'ratchet', name: 'Captain Ratchet', desc: 'Play as the rattiest captain in Free Play. He pounces up to high ledges.', cost: 90000, hero: true },
  { id: 'nocturna', name: 'Countess Nocturna', desc: 'Play as the moth sorceress in Free Play. She flutters over wide gaps.', cost: 120000, hero: true },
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
    d.querySelector('button').onclick = () => { if (own || save.bank < it.cost) return; save.bank -= it.cost; save.shop[it.id] = true; persist(); X.sfx('artifact'); buildShop(); };
    el.appendChild(d);
  });
}
function buildHeroes() {
  const el = $('heroList'); el.innerHTML = '';
  const have = new Set(heroesUnlocked());
  X.HEROES.concat(['bristle', 'ratchet', 'nocturna']).forEach(id => {
    const c = X.CHARS[id], got = have.has(id);
    const d = document.createElement('div'); d.className = 'hero' + (got ? '' : ' locked');
    d.innerHTML = `<img src="${X.portraits[id]}" alt=""><div><b>${got ? c.name : '???'}</b><em>${got ? c.power : 'Not met yet'}</em><small>${got ? c.desc : ''}</small>${got && c.book ? `<small class="book"><i>${c.book}</i></small>` : ''}</div>`;
    el.appendChild(d);
  });
}
G.toTitle = function () {
  bankHub();
  G.mode = 'title'; G.boss = null; G.p2 = null; p2Hud();
  $('hud').classList.add('hide');
  titleScene();
  showScreen('title');
  const next = Math.min(save.unlocked, X.LEVELS.length) - 1;
  $('bContinue').textContent = save.levels[0] && save.levels[0].done ? 'Explore the Drift' : 'Start the Story';
};
function titleScene() {
  W.reset(scene);
  applyTheme({ sky: '#1a2050', fog: '#1a2050', fogNear: 20, fogFar: 60, hemiSky: '#c0c8ff', hemiGround: '#3a2a1a', hemi: 0.85, sun: '#ffe0b0', sunI: 1.1 });
  // the squad on the rocks below the Lantern Rock lighthouse, with sky-islands drifting behind
  W.slab(-12, 6, 12, -16, 0, '#6a6a72');
  W.box(0, 0, -3, 13, 0.6, 4, '#1f7a7a');
  for (let k = 0; k < 6; k++) W.box(0, k * 2.2, -12, 4.4 - k * 0.3, 2.2, 4.4 - k * 0.3, k % 2 ? '#c82a2a' : '#f4f0e8');
  W.box(0, 13.2, -12, 3.4, 0.3, 3.4, '#2a2a2a');
  W.deco(new T.CylinderGeometry(1.1, 1.1, 1.6, 12), '#ffe27a', 0, 14.3, -12, 'glow');
  W.deco(new T.ConeGeometry(1.7, 1.4, 12), '#c82a2a', 0, 15.8, -12);
  W.box(-8, 0, -13, 6, 3, 5, '#7a7a82'); W.box(8.5, 0, -13, 6, 4, 5, '#7a7a82');
  [[-16, 9, -26, 5], [17, 12, -30, 6], [-4, 18, -40, 4]].forEach(p => {
    W.deco(new T.CylinderGeometry(p[3], p[3] * 0.3, p[3] * 0.9, 9), '#6a5a4a', p[0], p[1], p[2]);
    W.deco(new T.CylinderGeometry(p[3], p[3], 0.5, 9), '#4a9a4a', p[0], p[1] + p[3] * 0.45 + 0.2, p[2]);
  });
  W.deco(new T.SphereGeometry(1.4, 16, 12), '#fff4d0', 9, 15, -22, 'glow');
  G.party = [];
  X.HEROES.forEach((id, k) => {
    const a = makeActor(id);
    a.pos.set((k - 3) * 1.55, 0.6, -2.6 + Math.abs(k - 3) * 0.25); a.yaw = 0; a.f.root.rotation.y = -(k - 3) * 0.08;
    G.party.push(a);
  });
  G.active = 3;
}
function updateTitle(dt) {
  const t = G.t * 0.25;
  camera.position.set(Math.sin(t) * 3.5, 2.8 + Math.sin(t * 0.7) * 0.3, 6.4); camera.lookAt(0, 2.2, -3.5);
  G.party.forEach((a, k) => { X.animFig(a.f, { cheer: Math.sin(G.t * 0.8 + k) > 0.92 }, dt); });
  sun.position.set(6, 14, 10); sun.target.position.set(0, 0, -3);
}

/* ---------- main loop ---------- */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.t += dt;
  readInput();
  if (G.mode === 'title') updateTitle(dt);
  else if (G.mode === 'play' || G.mode === 'cine') tick(dt);
  else if (G.mode === 'pause') { if (I.pause) resume(); }
  W.updateFx && W.root && W.updateFx(dt, camera);
  updateWeather(dt, camera.position);
  const w = innerWidth, h = innerHeight;
  if (splitOn()) {
    document.body.classList.add('split');
    renderer.setScissorTest(true);
    [[views[0], G.activeActor()], [views[1], G.p2.actor]].forEach(([v, a], k) => {
      const vw = Math.floor(w / 2), x = k ? w - vw : 0;
      v.cam.aspect = vw / h; v.cam.fov = vw < h ? 64 : 50; v.cam.updateProjectionMatrix();
      renderer.setViewport(x, 0, vw, h); renderer.setScissor(x, 0, vw, h);
      if (a) { sun.position.set(a.pos.x + 12, a.pos.y + 30, a.pos.z + 14); sun.target.position.set(a.pos.x, a.pos.y, a.pos.z - 4); }
      renderer.render(scene, v.cam);
    });
    renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  } else {
    document.body.classList.remove('split');
    if (camera.aspect !== w / h) { camera.aspect = w / h; camera.fov = w < h ? 68 : 50; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
  }
}
function tick(dt) {
  if (G.mode === 'play' && I.pause) { pause(); return; }
  const a = G.activeActor();
  if (G.mode === 'play') {
    if (I2.join !== false && I2.join != null && !G.p2) p2Join(I2.join);
    if (I2.leave) p2Leave();
    p2Check();
    if (I.swap) { let i = G.active; for (let k = 0; k < G.party.length; k++) { i = (i + 1) % G.party.length; if (!G.p2 || G.party[i] !== G.p2.actor) break; } G.switchTo(i); }
    if (I.swapTo >= 0) { G.switchTo(I.swapTo); }
    I.swapTo = -1;
    if (G.p2 && I2.swap) p2Swap();
    G.inv -= dt;
    const b2 = G.p2 && G.p2.actor;
    if (!G.done) updatePlayer(a, dt, I, views[0].yaw); else animActor(a, dt);
    if (b2) { if (!G.done) updatePlayer(b2, dt, I2, views[1].yaw); else animActor(b2, dt); }
    if (!G.done && (updateScenes(a) || (b2 && updateScenes(b2)))) return;
    let slot = 0;
    G.party.forEach(m => { if (m !== a && m !== b2) updateCompanion(m, dt, a, slot++); });
    const players = b2 ? [a, b2] : a;
    W.updateEnemies(dt, players);
    W.updateShots(dt, players);
    W.arenas.forEach(ar => W.updateArena(ar, a));
    W.updaters.forEach(f => f(dt, a));
    if (G.boss) G.boss.update(dt, a);
    // hook line
    if (G.hook) {
      const h = G.hook; h.t += dt;
      const from = new T.Vector3(h.a.pos.x, h.a.pos.y + 1.1, h.a.pos.z), to = h.ring.pos();
      if (!h.line) { h.line = new T.Line(new T.BufferGeometry().setFromPoints([from, to]), new T.LineBasicMaterial({ color: 0x333333 })); W.root.add(h.line); }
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
    W.artifacts.forEach(ar => { ar.g.rotation.y += dt * 2; ar.g.position.y += Math.sin(G.t * 3) * 0.004; if (!ar.got && G.party.some(m => m.isPlayer && !m.dead && m.pos.distanceTo(ar.pos) < 1.3 + (m.form === 'hyde' ? 0.6 : 0))) G.collectArtifact(ar); });
    for (let i = W.hearts.length - 1; i >= 0; i--) {
      const h = W.hearts[i]; h.age += dt; h.mesh.rotation.y += dt * 3;
      if (h.vel) { h.vel.y -= 20 * dt; h.pos.addScaledVector(h.vel, dt); const gy = W.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3); if (h.pos.y < gy + 0.4) { h.pos.y = gy + 0.4; h.vel = null; } }
      if ([a, b2].some(m => m && !m.dead && m.pos.distanceTo(h.pos) < 1.1)) { if (G.hp < G.maxHp) { G.hp++; updateHearts(); } X.sfx('heart'); W.root.remove(h.mesh); W.hearts.splice(i, 1); }
      else if (h.age > 15) { W.root.remove(h.mesh); W.hearts.splice(i, 1); }
    }
    if (W.exit) {
      const open = !W.exit.needs || W.isDone(W.exit.needs);
      W.exit.g.visible = open; W.exit.ring.rotation.z += dt;
      if (open && !G.done && [a, b2].some(m => m && !m.dead && Math.hypot(m.pos.x - W.exit.pos.x, m.pos.z - W.exit.pos.z) < 1.4 && Math.abs(m.pos.y - W.exit.pos.y) < 1.5)) finishLevel();
    }
  } else { animActor(a, dt); if (G.p2) animActor(G.p2.actor, dt); if (G.mode === 'cine') W.updaters.forEach(f => f(dt, a)); }
  W.updateStuds(dt, G.party.filter(m => !m.dead), save.shop.magnet ? 4.5 : 2.4);
  W.updatePop(dt);
  Object.values(W.npcs).forEach(n => X.animFig(n.f, n.anim, dt));
  W.doors.forEach(d => { const ty = d.open ? d.y - d.h - 0.1 : d.y; d.g.position.y += (ty - d.g.position.y) * Math.min(1, dt * 3); });
  W.breakables.forEach(b => { if (b.wob > 0) { b.wob -= dt; b.mesh.rotation.z = Math.sin(b.wob * 40) * b.wob * 0.5; } });
  W.hints.forEach(h => { if (h.on) { const y = h.base + Math.sin(G.t * 3) * 0.12; h.sp.position.y = y; h.ring.position.y = y; } });
  W.eyes.forEach(e => { if (e.on) { const d = new T.Vector3(a.pos.x - e.x, a.pos.y - e.y - 3.5, a.pos.z - e.z); e.ball.rotation.y = Math.atan2(d.x, d.z); e.disc.material.opacity = 0.2 + Math.sin(G.t * 5) * 0.08; } });
  W.flames.forEach(f => { if (f.on) { f.fl.forEach((c, i) => { c.scale.y = 0.7 + Math.sin(G.t * 12 + i * 1.7) * 0.3; }); f.light.intensity = 1.2 + Math.sin(G.t * 20) * 0.3; } });
  updateCamera(dt);
  updateHud(dt);
  updateCine(dt);
}
function p2Join(pad) {
  const p1 = G.activeActor();
  const free = G.party.filter(m => m !== p1);
  if (!free.length) { toast('Player 2 can join as soon as another hero is in the party.', 2.5); return; }
  const a = free[0];
  G.p2 = { pad, actor: a }; a.isPlayer = true; a.p2 = true; a.vel.set(0, 0, 0); a.lastSafe.copy(a.pos);
  views[1].yaw = views[0].yaw; updateView(views[1], a, null, 1, true);
  X.sfx('switch'); W.sparkle(new T.Vector3(a.pos.x, a.pos.y + 1, a.pos.z), 0x7ad8ff, 12);
  toast(`<b>Player 2</b> joins as <b>${a.def.name}</b>!` + (pad === 'kb' ? ' Arrows move, Enter jump, Right Shift hit, / power, \' switch, Backspace leave.' : ' Press Back to leave.'), 4);
  updatePartyHud(); p2Hud();
}
function p2Leave() {
  if (!G.p2) return;
  const a = G.p2.actor; a.isPlayer = false; a.p2 = false;
  G.p2 = null; X.sfx('switch'); toast('Player 2 has left. Press Start on a second controller (or Enter) to join again.', 3);
  updatePartyHud(); p2Hud();
}
function p2Swap() {
  const p1 = G.activeActor(), cur = G.p2.actor;
  const list = G.party.filter(m => m !== p1);
  if (list.length < 2) return;
  const n = list[(list.indexOf(cur) + 1) % list.length];
  if (cur.dead) return;
  cur.isPlayer = false; cur.p2 = false;
  n.isPlayer = true; n.p2 = true; n.vel.set(0, 0, 0); n.lastSafe.copy(n.pos);
  if (n.pos.distanceTo(cur.pos) > 14) n.pos.copy(cur.pos);
  G.p2.actor = n; X.sfx('switch'); W.sparkle(new T.Vector3(n.pos.x, n.pos.y + 1, n.pos.z), 0x7ad8ff, 8);
  updatePartyHud(); p2Hud();
}
function p2Check() {
  // keep player 2 on a hero who is still in the party, and never on player 1's hero
  if (!G.p2) return;
  const p1 = G.activeActor();
  if (G.party.includes(G.p2.actor) && G.p2.actor !== p1) return;
  const free = G.party.filter(m => m !== p1);
  if (!free.length) { p2Leave(); return; }
  G.p2.actor = free[0]; free[0].isPlayer = true; free[0].p2 = true; p2Hud();
}
G.p2Join = p2Join; G.p2Leave = p2Leave;
function p2Hud() {
  const el = $('p2hud'); if (!el) return;
  if (!G.p2) { el.classList.add('hide'); return; }
  el.classList.remove('hide');
  $('p2Portrait').src = X.portraits[G.p2.actor.form];
  $('p2Name').textContent = G.p2.actor.def.name;
  $('p2Power').textContent = G.p2.actor.def.power;
}
function pause() { G.mode = 'pause'; showScreen('pause'); }
function resume() { showScreen(null); G.mode = 'play'; }

/* ---------- buttons ---------- */
function wire() {
  const on = (id, fn) => { const el = $(id); if (el) el.onclick = () => { X.audio.init(); X.sfx('switch'); fn(); }; };
  on('bContinue', () => { X.audio.init(); if (save.levels[0] && save.levels[0].done) G.startLevel('hub'); else G.startLevel(0, false); });
  on('bDrift', () => { X.audio.init(); G.startLevel('hub'); });
  on('bMap', () => { buildMap(); showScreen('map'); });
  on('bHeroes', () => { buildHeroes(); showScreen('heroes'); });
  on('bShop', () => { buildShop(); showScreen('shop'); });
  on('bHow', () => showScreen('how'));
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { X.sfx('switch'); if (G.mode === 'title') showScreen('title'); else G.toTitle(); });
  on('bResume', resume);
  on('bRestart', () => G.startLevel(G.level, G.free));
  on('bQuit', () => { G.toTitle(); buildMap(); showScreen('map'); });
  on('bResMap', () => { G.toTitle(); buildMap(); showScreen('map'); });
  on('bEndMap', () => { G.toTitle(); buildMap(); showScreen('map'); });
  on('bPause', () => { if (G.mode === 'play') pause(); });
  on('cineSkip', cineSkip);
  $('cine').addEventListener('click', e => { if (e.target.id !== 'cineSkip') cineNext(); });
  const snd = () => { $('bSound').textContent = 'Sound: ' + (X.audio.muted ? 'Off' : 'On'); $('bMusic').textContent = 'Music: ' + (X.audio.music ? 'On' : 'Off'); };
  on('bSound', () => { X.audio.setMuted(!X.audio.muted); snd(); });
  on('bMusic', () => { X.audio.setMusic(!X.audio.music); snd(); });
  snd();
  on('bReset', () => { if (confirm('Erase all progress and studs?')) { localStorage.removeItem(SAVE_KEY); location.reload(); } });
  document.addEventListener('pointerdown', () => { X.audio.init(); if (G.mode === 'title' || G.mode === 'menu') X.music.start('calm'); }, { once: true });
}

/* ---------- boot ---------- */
X.makePortraits();
setupTouch();
wire();
G.toTitle();
requestAnimationFrame(frame);
// for automated testing
X.debug = { I, keys, edge, save, G, step(sec) { for (let t = 0; t < sec; t += 1 / 30) { readInput(); if (G.mode === 'play' || G.mode === 'cine') tick(1 / 30); W.updateFx(1 / 30, camera); } } };
})(window.XB);
