// Caleb's Power Quest - core: canvas, pictures, save file, input (keys, touch, game controller), sound.
'use strict';

const T = 48, ROWS = 14, VIEW_H = 540, LEVEL_H = ROWS * T;
let VW = 960, SCALE = 1, DPR = 1;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const sign = v => v < 0 ? -1 : v > 0 ? 1 : 0;
const DEBUG = /[?&]debug/.test(location.search);
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- save file ---------------- */
const SAVE_KEY = 'ffgn-caleb-save';
function freshSave() {
  return { name: 'Caleb', colors: { jacket: 0, aura: '#ffc928', trail: '#3da5ff' }, suit: 0, stars: 0, unlocked: 1,
    levels: {}, powers: [false, false, false, false, false, false], up: { p: [0, 0, 0, 0, 0, 0], health: 0, jump: 0 },
    gear: [], equip: { head: -1, hands: -1, feet: -1, charm: -1 }, seen: {}, finished: false, hard: false, rush: 0, mode: 0 };
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') { const f = freshSave(); return Object.assign(f, s, { colors: Object.assign(f.colors, s.colors), up: Object.assign(f.up, s.up), equip: Object.assign(f.equip, s.equip) }); }
  } catch (e) {}
  return freshSave();
}
let save = loadSave();
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
function lvSave(i) { return save.levels[i] || (save.levels[i] = { done: false, badges: [false, false, false], best: 0, chest: false }); }
let muted = false;
try { muted = localStorage.getItem('ffgn-caleb-mute') === '1'; } catch (e) {}

/* ---------------- pictures ---------------- */
const IMG = {};
function loadImg(name) {
  if (IMG[name] !== undefined) return Promise.resolve(IMG[name]);
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[name] = im; res(im); };
    im.onerror = () => { IMG[name] = null; res(null); };   // missing picture: the game draws a stand-in
    im.src = 'sprites/' + name + '.webp';
  });
}
function loadImgs(names, tick) { let n = 0; return Promise.all(names.map(k => loadImg(k).then(() => { n++; if (tick) tick(n / names.length); }))); }
const PLAYER_SPR = ['idle', 'run-0', 'run-1', 'run-2', 'run-3', 'jump', 'fall', 'slide', 'wall', 'hurt', 'ball', 'charge', 'blast', 'glide', 'dive', 'hover', 'fire', 'ice', 'grapple', 'swing', 'mega-stomp', 'mega-punch', 'win-0', 'win-1', 'win-2', 'win-3'];
const ENEMY_SPR = ['corn', 'crow', 'hay', 'robot', 'drone', 'can', 'ninja', 'golem', 'blob', 'armor', 'jelly', 'glitch'];
const ITEM_SPR = ['star', 'badge', 'heart', 'chest', 'chest-open', 'flag', 'spring', 'qcrate'];
function baseList() {
  const a = ['logo', 'bg/shop', 'gm/proud', 'gm/point', 'gm/chest', 'gm/thumb', 'gm/talk', 'gm/wow', 'suit/0', 'suit/1', 'suit/2', 'suit/3', 'suit/4', 'suit/5', 'face/smile', 'face/battle', 'face/surprise', 'player/front', 'family/corbin', 'family/claire', 'family/gideon', 'family/erica'];
  PLAYER_SPR.forEach(n => a.push('player/' + n)); ENEMY_SPR.forEach(n => a.push('enemy/' + n)); ITEM_SPR.forEach(n => a.push('item/' + n));
  for (let i = 0; i < 6; i++) a.push('orb/' + i);
  for (let i = 0; i < 24; i++) a.push('gear/' + i);
  return a;
}
function levelList(i) {
  const w = Math.floor(i / 3), a = ['bg/' + WORLDS[w].bg];
  for (let k = 0; k < 5; k++) a.push('tile/' + w + '-' + k);
  const n = String(i + 1).padStart(2, '0');
  for (let k = 0; k < 6; k++) a.push('boss/' + n + '-' + k);
  return a;
}
// Hero suits (round 2). Index = picture number in sprites/suit/. The suit pictures are standing poses only, so in
// play a suit is a re-colouring of Caleb's own sprites: j = what the scarlet parts (jacket, shoes) turn into,
// l = what the navy parts (jeans) turn into, each as [hue in degrees, saturation x, brightness x].
// need = the world (0-4) that must be beaten first, -1 = open from the start.
const SUITS = [
  { name: 'Red Hoodie',   need: -1 },
  { name: 'Bolt Suit',    need: -1, j: [214, 1, 0.9],     l: [218, 2, 1.15] },
  { name: 'Dojo Gi',      need: 2,  j: [16, 1, 1.02],     l: [18, 2.2, 2.3] },
  { name: 'Captain C',    need: 0,                        l: [357, 2, 1.15] },
  { name: 'Shadow Ninja', need: 1,  j: [350, 0.3, 0.36],  l: [240, 0.4, 0.72] },
  { name: 'Star Armor',   need: 3,  j: [0, 0.06, 1.25],   l: [223, 0.35, 1.9] }
];
function suitOpen(i) { const s = SUITS[i]; if (!s) return false; return s.need < 0 || DEBUG || !!(save.levels[s.need * 3 + 2] && save.levels[s.need * 3 + 2].done); }
function curSuit() { const i = save.suit | 0; return i > 0 && suitOpen(i) ? i : 0; }
// re-colour one picture for the chosen suit (or, in the Red Hoodie, the chosen jacket colour)
function tintOne(im) {
  const suit = SUITS[curSuit()], hue = curSuit() ? 0 : save.colors.jacket | 0, J = suit.j, Lg = suit.l;
  if (!im || (!hue && !J && !Lg)) return im;
  const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch (e) { return im; }
  const p = d.data;
  const put = (i, nh, s, v) => {
    nh = ((nh % 360) + 360) % 360; s = s > 1 ? 1 : s; v = v > 1 ? 1 : v;
    const cc = v * s, hp = nh / 60, xx = cc * (1 - Math.abs(hp % 2 - 1)), m = v - cc; let R = 0, G = 0, B = 0;
    if (hp < 1) { R = cc; G = xx; } else if (hp < 2) { R = xx; G = cc; } else if (hp < 3) { G = cc; B = xx; } else if (hp < 4) { G = xx; B = cc; } else if (hp < 5) { R = xx; B = cc; } else { R = cc; B = xx; }
    p[i] = (R + m) * 255; p[i + 1] = (G + m) * 255; p[i + 2] = (B + m) * 255;
  };
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) continue;
    const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
    if (mx < 0.12 || dl < 0.05) continue;
    const s = dl / mx;
    if (r === mx) {                                            // the scarlet parts (jacket, shoes)
      if (dl < 0.28 || mx < 0.22 || s < 0.6) continue;
      let h = ((g - b) / dl) * 60; if (h < 0) h += 360;
      if (h > 14 && h < 338) continue;
      if (J) put(i, J[0] + (h > 180 ? h - 357 : h + 3), s * J[1], mx * J[2]); else if (hue) put(i, h + hue, s, mx);
    } else if (b === mx && Lg) {                               // the navy parts (jeans)
      if (s < 0.2 || mx > 0.6) continue;
      const h = 240 + ((r - g) / dl) * 60;
      if (h < 200 || h > 252) continue;
      put(i, Lg[0] + (h - 223), s * Lg[1], mx * Lg[2]);
    }
  }
  x.putImageData(d, 0, 0); return c;
}
const PIMG = {};
function tintPlayer() { PLAYER_SPR.forEach(n => { PIMG[n] = tintOne(IMG['player/' + n]) || null; }); }
// the picture of the hero for menus: the real suit picture, or the hoodie in the chosen colour
function heroPic() {
  const s = curSuit();
  if (!IMG['suit/' + s]) return 'sprites/player/idle.webp';
  if (s === 0 && (save.colors.jacket | 0)) { const c = tintOne(IMG['suit/0']); try { if (c && c.toDataURL) return c.toDataURL(); } catch (e) {} }
  return 'sprites/suit/' + s + '.webp';
}
// draw a picture `h` tall with its anchor point (ax, ay) at x, y. Missing picture -> a labelled stand-in block.
function spr(im, x, y, h, o) {
  o = o || {};
  const ax = o.ax === undefined ? 0.5 : o.ax, ay = o.ay === undefined ? 1 : o.ay;
  if (typeof im === 'string') im = IMG[im];
  ctx.save(); ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale(o.flip ? -1 : 1, o.flipY ? -1 : 1);
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  if (im) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = h * iw / ih;
    ctx.drawImage(im, -w * ax, -h * ay, w, h);
  } else {
    const w = h * (o.aspect || 0.7);
    ctx.fillStyle = o.color || '#ba0c2f'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
    rr(-w * ax, -h * ay, w, h, Math.min(w, h) * 0.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-w * ax + w * 0.2, -h * ay + h * 0.2, w * 0.2, h * 0.14); ctx.fillRect(-w * ax + w * 0.6, -h * ay + h * 0.2, w * 0.2, h * 0.14);
  }
  ctx.restore();
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function txt(s, x, y, size, col, align, stroke) {
  ctx.font = '900 ' + size + 'px "Trebuchet MS", system-ui, sans-serif'; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  if (stroke !== false) { ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeStyle = stroke || '#14101e'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}

/* ---------------- screen layout ---------------- */
let portrait = false, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
function layout() {
  const W = window.innerWidth, H = window.innerHeight;
  portrait = H > W * 1.05;
  document.body.classList.toggle('portrait', portrait);
  document.body.classList.toggle('touch', coarse);
  let cw = W, ch = H;
  if (portrait) ch = Math.round(Math.min(H * 0.5, W * 0.95));
  const st = $('stage'); st.style.width = cw + 'px'; st.style.height = ch + 'px';
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  SCALE = ch / VIEW_H; VW = cw / SCALE;
  if (VW > 1280) { VW = 1280; SCALE = cw / VW; }           // very wide screens: do not show too far ahead
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 200));

/* ---------------- input ---------------- */
const inp = { left: false, right: false, down: false, up: false, jump: false, power: false, jumpP: false, powerP: false, powerR: false, swapP: false, pauseP: false, pick: -1 };
const kb = {}, tc = {}, gp = {};
const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump',
  KeyX: 'power', KeyJ: 'power', KeyK: 'power', ShiftLeft: 'power', ShiftRight: 'power', KeyC: 'swap', KeyQ: 'swap', KeyE: 'swap', Tab: 'swap', Escape: 'pause', KeyP: 'pause', Enter: 'ok' };
const edge = { jump: false, power: false, swap: false, pause: false, ok: false, powerR: false };
function press(k) { if (k in edge) edge[k] = true; }
window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
  const k = KEYMAP[e.code];
  if (e.code === 'KeyM') { toggleMute(); return; }
  if (/^Digit[1-7]$/.test(e.code)) { inp.pick = +e.code.slice(5) - 1; return; }
  if (!k) return;
  if (state === 'play' || k === 'swap' || e.code === 'Space') e.preventDefault();
  if (!kb[k]) press(k);
  kb[k] = true; audioStart(); if (e.isTrusted) setPadUsed(false);
});
window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) { if (k === 'power' && kb[k]) edge.powerR = true; kb[k] = false; } });
window.addEventListener('blur', () => { for (const k in kb) kb[k] = false; for (const k in tc) tc[k] = false; });
// touch: a slide pad for left / right / down, and three buttons
function bindTouch() {
  const pad = $('dz'), pts = {};
  function upd() {
    let l = false, r = false, d = false;
    const b = pad.getBoundingClientRect();
    for (const id in pts) {
      const fx = (pts[id].x - b.left) / b.width, fy = (pts[id].y - b.top) / b.height;
      if (fy > 0.68 && fx > 0.3 && fx < 0.7) d = true; else if (fx < 0.5) l = true; else r = true;
      if (fy > 0.82) d = true;
    }
    tc.left = l; tc.right = r; tc.down = d;
    $('dl').classList.toggle('on', l); $('dr').classList.toggle('on', r); $('dd').classList.toggle('on', d);
  }
  const dn = e => { e.preventDefault(); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { pad.setPointerCapture(e.pointerId); } catch (x) {} upd(); audioStart(); };
  const mv = e => { if (pts[e.pointerId]) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; upd(); } };
  const up = e => { delete pts[e.pointerId]; upd(); };
  pad.addEventListener('pointerdown', dn); pad.addEventListener('pointermove', mv); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  document.querySelectorAll('.tb').forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); if (!tc[k]) press(k); tc[k] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} audioStart(); };
    const off = e => { if (k === 'power' && tc[k]) edge.powerR = true; tc[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  window.addEventListener('touchstart', () => { if (!coarse) { coarse = true; layout(); } }, { passive: true });
  document.addEventListener('touchmove', e => { if (state === 'play') e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
}
let gpPrev = {}, padUsed = false;
function setPadUsed(v) { if (padUsed === v) return; padUsed = v; document.body.classList.toggle('pad', v); if (!v) document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); }
window.addEventListener('pointerdown', e => { if (e.isTrusted) setPadUsed(false); }, true);
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let g = null; for (const p of pads) if (p && p.connected) { g = p; break; }
  const now = {};
  if (g) {
    const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5)), ax = g.axes[0] || 0, ay = g.axes[1] || 0;
    now.left = ax < -0.4 || b(14); now.right = ax > 0.4 || b(15); now.down = ay > 0.55 || b(13);
    now.jump = b(0); now.power = b(2) || b(1) || b(7); now.swap = b(3) || b(4) || b(5) || b(6); now.pause = b(9); now.ok = b(0);
    if (now.left || now.right || now.down || now.jump || now.power || now.swap || now.pause) setPadUsed(true);
  }
  for (const k of ['jump', 'power', 'swap', 'pause', 'ok']) if (now[k] && !gpPrev[k]) press(k);
  if (gpPrev.power && !now.power) edge.powerR = true;
  gpPrev = now; gp.left = now.left; gp.right = now.right; gp.down = now.down; gp.jump = now.jump; gp.power = now.power;
}
function readInput() {
  pollPad();
  for (const k of ['left', 'right', 'down', 'jump', 'power']) inp[k] = !!(kb[k] || tc[k] || gp[k]);
  inp.jumpP = edge.jump; inp.powerP = edge.power; inp.swapP = edge.swap; inp.pauseP = edge.pause; inp.okP = edge.ok; inp.powerR = edge.powerR;
  edge.jump = edge.power = edge.swap = edge.pause = edge.ok = edge.powerR = false;
}

/* ---------------- sound (all made in code) ---------------- */
let AC = null, master = null, musicGain = null;
function audioStart() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(AC.destination);
    musicGain = AC.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  } catch (e) { AC = null; }
}
function tone(f, d, type, vol, slide, when, dest) {
  if (!AC) return;
  const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
  g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, vol, when, hp) {
  if (!AC) return;
  const t = AC.currentTime + (when || 0), n = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
  f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp || 900; g.gain.value = vol || 0.25;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const SFX = {
  jump: () => tone(380, 0.16, 'square', 0.13, 760), jump2: () => tone(520, 0.16, 'square', 0.12, 980),
  star: () => { tone(1250, 0.07, 'square', 0.09); tone(1880, 0.12, 'square', 0.09, 0, 0.06); },
  badge: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.16, 'triangle', 0.2, 0, i * 0.09)),
  heart: () => { tone(520, 0.1, 'triangle', 0.2); tone(780, 0.18, 'triangle', 0.2, 0, 0.09); },
  hurt: () => { tone(260, 0.25, 'sawtooth', 0.2, 80); noise(0.15, 0.2); },
  stomp: () => { tone(200, 0.12, 'square', 0.2, 90); noise(0.08, 0.2); },
  dash: () => { noise(0.25, 0.2, 0, 1800); tone(300, 0.25, 'sawtooth', 0.1, 900); },
  charge: () => tone(300, 0.1, 'sine', 0.08, 500),
  blast: () => { tone(700, 0.3, 'sawtooth', 0.16, 120); noise(0.2, 0.15); },
  fire: () => { noise(0.18, 0.2, 0, 700); tone(420, 0.14, 'triangle', 0.12, 200); },
  ice: () => { tone(1500, 0.18, 'triangle', 0.12, 2600); },
  freeze: () => { tone(2000, 0.3, 'sine', 0.12, 900); },
  grapple: () => { tone(900, 0.1, 'square', 0.1, 1500); },
  mega: () => [130, 196, 261, 392].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.16, 0, i * 0.07)),
  crash: () => { noise(0.3, 0.3); tone(110, 0.25, 'square', 0.16, 50); },
  spring: () => tone(240, 0.3, 'triangle', 0.2, 1100),
  flag: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'square', 0.12, 0, i * 0.08)),
  power: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.2, 0, i * 0.1)),
  bosshit: () => { tone(160, 0.2, 'square', 0.22, 60); noise(0.12, 0.25); },
  clang: () => { tone(900, 0.12, 'square', 0.12, 700); tone(1340, 0.2, 'triangle', 0.1); },
  warn: () => tone(880, 0.12, 'square', 0.07),
  zap: () => { noise(0.2, 0.18, 0, 2500); tone(1200, 0.2, 'sawtooth', 0.08, 200); },
  boom: () => { noise(0.5, 0.35); tone(90, 0.5, 'sine', 0.3, 40); },
  win: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'square', 0.14, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'triangle', 0.18, 0, i * 0.16)),
  buy: () => { tone(880, 0.08, 'square', 0.12); tone(1320, 0.2, 'square', 0.12, 0, 0.08); },
  no: () => tone(150, 0.2, 'square', 0.12),
  click: () => tone(600, 0.05, 'square', 0.08),
  swap: () => tone(700, 0.07, 'triangle', 0.12, 1000)
};
function sfx(n) { if (AC && !muted && SFX[n]) SFX[n](); }
// music: a tiny step sequencer, one tune per world, one for bosses, one for menus
const TUNES = {
  menu:  { bpm: 108, bass: [0, 0, 7, 7, 5, 5, 7, 7], lead: [12, 16, 19, 16, 17, 21, 19, 16], root: 110 },
  0:     { bpm: 132, bass: [0, 7, 0, 7, 5, 12, 7, 14], lead: [12, 14, 16, 19, 16, 14, 12, 7, 9, 12, 14, 16, 14, 12, 9, 7], root: 131 },
  1:     { bpm: 140, bass: [0, 0, 3, 3, 5, 5, 7, 10], lead: [12, 15, 19, 15, 17, 15, 12, 10, 12, 15, 19, 22, 19, 17, 15, 12], root: 110 },
  2:     { bpm: 120, bass: [0, 7, 9, 7, 5, 7, 0, 7], lead: [12, 14, 17, 19, 21, 19, 17, 14, 12, 9, 12, 14, 17, 14, 12, 9], root: 147 },
  3:     { bpm: 126, bass: [0, 0, 1, 1, 0, 0, 5, 3], lead: [12, 13, 12, 8, 7, 8, 12, 15, 13, 12, 8, 7, 5, 7, 8, 12], root: 98 },
  4:     { bpm: 136, bass: [0, 12, 0, 12, 8, 20, 10, 22], lead: [19, 24, 22, 19, 15, 19, 22, 24, 27, 24, 22, 19, 22, 19, 15, 12], root: 104 },
  boss:  { bpm: 156, bass: [0, 0, 0, 3, 0, 0, 5, 6], lead: [12, 0, 15, 12, 18, 17, 15, 12, 12, 0, 15, 12, 19, 18, 15, 10], root: 87 }
};
let tune = null, tuneName = null, step = 0, nextT = 0;
function music(name) {
  if (name === tuneName) return;
  tuneName = name; tune = name === null ? null : TUNES[name]; step = 0; nextT = 0;
}
function musicTick() {
  if (!AC || !tune || muted || AC.state !== 'running') return;
  const spb = 60 / tune.bpm / 2;
  if (nextT < AC.currentTime) nextT = AC.currentTime + 0.05;
  while (nextT < AC.currentTime + 0.15) {
    const w = nextT - AC.currentTime, f = n => tune.root * Math.pow(2, n / 12);
    if (step % 2 === 0) tone(f(tune.bass[(step / 2) % tune.bass.length]), spb * 1.7, 'triangle', 0.5, 0, w, musicGain);
    const l = tune.lead[step % tune.lead.length];
    if (l) tone(f(l), spb * 0.85, 'square', 0.22, 0, w, musicGain);
    if (step % 4 === 2) { const t0 = w; setTimeout(() => {}, 0); noiseM(0.04, 0.12, t0); }
    step++; nextT += spb;
  }
}
function noiseM(d, vol, when) { if (!AC) return; const t = AC.currentTime + when, n = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = vol; s.buffer = buf; s.connect(g); g.connect(musicGain); s.start(t); }
function toggleMute() {
  muted = !muted; try { localStorage.setItem('ffgn-caleb-mute', muted ? '1' : '0'); } catch (e) {}
  if (master) master.gain.value = muted ? 0 : 0.5;
  const b = $('bMute'); if (b) { b.textContent = muted ? 'Sound: off' : 'Sound: on'; b.setAttribute('aria-pressed', muted ? 'true' : 'false'); }
  document.querySelectorAll('.mutebtn').forEach(x => x.textContent = muted ? 'Sound: off' : 'Sound: on');
}

/* ---------------- little effects ---------------- */
let parts = [], floats = [], shake = 0, flash = 0;
function puff(x, y, n, col, spd, size, g) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = rnd(0.3, 1) * (spd || 160); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(0.3, 0.7), max: 0.7, col: Array.isArray(col) ? col[i % col.length] : col, size: size || 5, g: g === undefined ? 300 : g }); }
  if (parts.length > 500) parts.splice(0, parts.length - 500);
}
function floatText(s, x, y, col) { floats.push({ s, x, y, life: 1.1, col: col || '#fff' }); }
function addShake(a) { if (!REDUCED) shake = Math.max(shake, a); }
function addFlash(a) { if (!REDUCED) flash = Math.max(flash, a); }
function updFx(dt) {
  for (const p of parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.life > 0);
  for (const f of floats) { f.life -= dt; f.y -= 40 * dt; }
  floats = floats.filter(f => f.life > 0);
  shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt * 2.5);
}
function drawFx() {
  for (const p of parts) { ctx.globalAlpha = clamp(p.life / 0.3, 0, 1); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
  ctx.globalAlpha = 1;
  for (const f of floats) { ctx.globalAlpha = clamp(f.life * 2, 0, 1); txt(f.s, f.x, f.y, 18, f.col, 'center'); }
  ctx.globalAlpha = 1;
}
