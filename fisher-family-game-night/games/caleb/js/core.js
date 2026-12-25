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
  return { name: 'Caleb', colors: { jacket: 235, aura: '#ffc928', trail: '#3da5ff' }, suit: 0, stars: 0, unlocked: 1,
    levels: {}, powers: [false, false, false, false, false, false], up: { p: [0, 0, 0, 0, 0, 0], health: 0, jump: 0 },
    gear: [], equip: { head: -1, hands: -1, feet: -1, charm: -1 }, seen: {}, blue: 1, finished: false, hard: false, rush: 0, mode: 0 };
}
function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') { const f = freshSave(), c0 = s.colors || {}; if (!s.blue && !(c0.jacket | 0)) c0.jacket = 235;   // the hoodie is blue now: saves still on the old red move over once
      s.colors = c0; return Object.assign(f, s, { colors: Object.assign(f.colors, s.colors), up: Object.assign(f.up, s.up), equip: Object.assign(f.equip, s.equip) }); }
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
// Hero suits. Index = picture number in sprites/suit/. The suit pictures are standing poses only, so in play a
// suit is Caleb's own sprites re-coloured part by part, plus a few small extras drawn in code (suitExtras below).
// j = hoodie, sh = shoes, l = trousers: [hue in degrees, saturation x, brightness x]. tr = the grey trim on the
// hoodie (sleeve bolt, zip): [hue, saturation, brightness x]. need = the world (0-4) to beat first, -1 = open.
const SUITS = [
  { name: 'Hero Hoodie',  need: -1 },
  { name: 'Bolt Suit',    need: -1, j: [214, 1, 0.9],    sh: [212, 0.9, 1.05], l: [218, 2, 1.15],    tr: [0, 0, 1.3] },
  { name: 'Dojo Gi',      need: 2,  j: [16, 1, 1.02],                          l: [18, 2.2, 2.3],    tr: [225, 0.6, 0.5] },
  { name: 'Captain C',    need: 0,                                             l: [357, 2, 1.15],    tr: [0, 0, 1.15] },
  { name: 'Shadow Ninja', need: 1,  j: [350, 0.3, 0.36], sh: [352, 0.55, 0.5], l: [240, 0.4, 0.72],  tr: [355, 0.85, 1.0] },
  { name: 'Star Armor',   need: 3,  j: [0, 0.06, 1.25],  sh: [24, 0.95, 1.25], l: [223, 0.35, 1.9],  tr: [190, 0.75, 1.25] }
];
function suitOpen(i) { const s = SUITS[i]; if (!s) return false; return s.need < 0 || DEBUG || !!(save.levels[s.need * 3 + 2] && save.levels[s.need * 3 + 2].done); }
function curSuit() { const i = save.suit | 0; return i > 0 && suitOpen(i) ? i : 0; }
// Look at one of Caleb's pictures once: which pixels are hoodie, shoes, trousers and trim, and where his head
// and chest are (so the extras can be pinned to them in every pose).
const PARTS = new Map();
function partsOf(im) {
  if (PARTS.has(im)) return PARTS.get(im);
  const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  let d = null; try { d = x.getImageData(0, 0, w, h); } catch (e) {}
  if (!d) { PARTS.set(im, null); return null; }
  const p = d.data, cls = new Uint8Array(w * h);            // 1 red, 2 navy, 3 hair, 4 light grey
  for (let i = 0, k = 0; i < p.length; i += 4, k++) {
    if (p[i + 3] < 8) continue;
    const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
    if (mx < 0.12) continue;
    const s = dl / mx;
    if (s < 0.16) { if (mx > 0.5 && mx < 0.93 && p[i + 3] > 200) cls[k] = 4; continue; }
    if (dl < 0.05) continue;
    if (r === mx) {
      let hh = ((g - b) / dl) * 60; if (hh < 0) hh += 360;
      if ((hh <= 14 || hh >= 338) && dl >= 0.28 && mx >= 0.22 && s >= 0.6) cls[k] = 1;
      else if (hh >= 18 && hh <= 45 && s >= 0.3 && s <= 0.86 && mx >= 0.35 && mx <= 0.88 && !(s < 0.42 && mx > 0.78)) cls[k] = 3;
    } else if (b === mx) { const hh = 240 + ((r - g) / dl) * 60; if (s >= 0.2 && mx <= 0.6 && hh >= 200 && hh <= 252) cls[k] = 2; }
  }
  // connected blobs of one class, biggest first
  const blobs = want => { const seen = new Uint8Array(w * h), out = [], st = []; for (let k0 = 0; k0 < w * h; k0++) { if (cls[k0] !== want || seen[k0]) continue; const px = []; let sx = 0, sy = 0; seen[k0] = 1; st.push(k0); while (st.length) { const k = st.pop(), xx = k % w, yy = (k - xx) / w; px.push(k); sx += xx; sy += yy; if (xx > 0 && cls[k - 1] === want && !seen[k - 1]) { seen[k - 1] = 1; st.push(k - 1); } if (xx < w - 1 && cls[k + 1] === want && !seen[k + 1]) { seen[k + 1] = 1; st.push(k + 1); } if (yy > 0 && cls[k - w] === want && !seen[k - w]) { seen[k - w] = 1; st.push(k - w); } if (yy < h - 1 && cls[k + w] === want && !seen[k + w]) { seen[k + w] = 1; st.push(k + w); } } out.push({ px, cx: sx / px.length, cy: sy / px.length }); } return out.sort((q, r) => r.px.length - q.px.length); };
  const part = new Uint8Array(w * h), reds = blobs(1), hair = blobs(3);   // part: 1 hoodie, 2 shoes, 3 trousers, 4 trim
  const white = new Uint8Array(w * h); for (let i = 0, k = 0; i < p.length; i += 4, k++) if (p[i + 3] > 200 && p[i] > 236 && p[i + 1] > 236 && p[i + 2] > 236) white[k] = 1;
  reds.forEach((bl, n) => { let shoe = false; if (n > 0) { let x0 = w, x1 = 0, y0 = h, y1 = 0; for (const k of bl.px) { const xx = k % w, yy = (k - xx) / w; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } const m = Math.round(w * 0.03); let nw = 0; for (let yy = Math.max(0, y0 - m); yy <= Math.min(h - 1, y1 + m); yy++) for (let xx = Math.max(0, x0 - m); xx <= Math.min(w - 1, x1 + m); xx++) nw += white[yy * w + xx]; shoe = nw > bl.px.length * 0.3; } for (const k of bl.px) part[k] = shoe ? 2 : 1; });
  for (let k = 0; k < w * h; k++) if (cls[k] === 2) part[k] = 3;
  const reach = Math.round(w * 0.16);
  for (let yy = 0; yy < h; yy++) { let lastHood = -1e9; const row = yy * w, nextHood = new Int32Array(w); let nx = 1e9; for (let xx = w - 1; xx >= 0; xx--) { if (part[row + xx] === 1) nx = xx; nextHood[xx] = nx; } for (let xx = 0; xx < w; xx++) { const k = row + xx; if (part[k] === 1) lastHood = xx; else if (cls[k] === 4 && xx - lastHood < reach && nextHood[xx] - xx < reach) part[k] = 4; } }
  const res = { w, h, part, head: hair[0] && hair[0].px.length > w * h * 0.004 ? { x: hair[0].cx / w, y: hair[0].cy / h } : null, chest: reds[0] && reds[0].px.length > w * h * 0.01 ? { x: reds[0].cx / w, y: reds[0].cy / h } : null };
  PARTS.set(im, res); return res;
}
// re-colour one picture for the chosen suit (or, in the Hero Hoodie, the chosen jacket colour)
function tintOne(im) {
  const suit = SUITS[curSuit()], hue = curSuit() ? 0 : save.colors.jacket | 0;
  if (!im || (!hue && !suit.j && !suit.l && !suit.sh && !suit.tr)) return im;
  const P0 = partsOf(im); if (!P0) return im;
  const c = document.createElement('canvas'); c.width = P0.w; c.height = P0.h;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, part = P0.part;
  const put = (i, nh, s, v) => {
    nh = ((nh % 360) + 360) % 360; s = s > 1 ? 1 : s; v = v > 1 ? 1 : v;
    const cc = v * s, hp = nh / 60, xx = cc * (1 - Math.abs(hp % 2 - 1)), m = v - cc; let R = 0, G = 0, B = 0;
    if (hp < 1) { R = cc; G = xx; } else if (hp < 2) { R = xx; G = cc; } else if (hp < 3) { G = cc; B = xx; } else if (hp < 4) { G = xx; B = cc; } else if (hp < 5) { R = xx; B = cc; } else { R = cc; B = xx; }
    p[i] = (R + m) * 255; p[i + 1] = (G + m) * 255; p[i + 2] = (B + m) * 255;
  };
  for (let k = 0, i = 0; k < part.length; k++, i += 4) {
    const pt = part[k]; if (!pt) continue;
    const r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn, s = mx ? dl / mx : 0;
    if (pt === 1 || pt === 2) {
      let h = ((g - b) / dl) * 60; if (h < 0) h += 360;
      const C = pt === 1 ? suit.j : suit.sh;
      if (C) put(i, C[0] + (h > 180 ? h - 357 : h + 3), s * C[1], mx * C[2]); else if (hue) put(i, h + hue, s, mx);
    } else if (pt === 3) { if (suit.l) put(i, suit.l[0] + (240 + ((r - g) / dl) * 60 - 223), s * suit.l[1], mx * suit.l[2]); }
    else if (suit.tr) put(i, suit.tr[0], suit.tr[1], mx * suit.tr[2]);
  }
  x.putImageData(d, 0, 0); return c;
}
const PIMG = {}, PANCH = {}, NO_EXTRAS = ['ball', 'glide', 'dive', 'hover', 'charge', 'hurt'];   // poses with their own cape or glow: no extras there
function tintPlayer() { PLAYER_SPR.forEach(n => { const im = IMG['player/' + n]; PIMG[n] = tintOne(im) || null; const q = im && partsOf(im); PANCH[n] = q && q.head && q.chest && NO_EXTRAS.indexOf(n) < 0 ? q : null; }); }
// the picture of the hero for menus: the real suit picture, or the hoodie in the chosen colour
function heroPic() {
  const s = curSuit();
  if (!IMG['suit/' + s]) return 'sprites/player/idle.webp';
  if (s === 0 && (save.colors.jacket | 0)) { const c = tintOne(IMG['suit/0']); try { if (c && c.toDataURL) return c.toDataURL(); } catch (e) {} }
  return 'sprites/suit/' + s + '.webp';
}
// The hero in play: his picture plus the suit's extras, pinned to his head and chest in whatever pose he is in.
// o is what spr() takes (ax, ay, flip, flipY, rot, alpha); mv = how fast he is going (0-1), for the flutter.
function drawHero(n, x, y, h, o, mv) {
  const im = PIMG[n], A = PANCH[n], su = curSuit(), ex = im && A && su > 0;
  if (ex && n !== 'wall') suitExtras(su, A, im, x, y, h, o, 0, mv || 0);
  spr(im, x, y, h, Object.assign({ color: '#ba0c2f', aspect: 0.5 }, o));
  if (ex) suitExtras(su, A, im, x, y, h, o, 1, mv || 0);
}
function suitExtras(su, A, im, x, y, h, o, layer, mv) {
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = h * iw / ih, ax = o.ax === undefined ? 0.5 : o.ax, ay = o.ay === undefined ? 1 : o.ay;
  const hx = (A.head.x - ax) * w, hy = (A.head.y - ay) * h, cx = (A.chest.x - ax) * w, cy = (A.chest.y - ay) * h, d = Math.hypot(cx - hx, cy - hy) || h * 0.3;
  const t = REDUCED ? 0 : performance.now() / 1000, fl = Math.sin(t * 9) * (0.05 + 0.1 * mv), fl2 = Math.sin(t * 9 + 1.3) * (0.05 + 0.1 * mv);
  const nx = hx + (cx - hx) * 0.52, ny = hy + (cy - hy) * 0.52;          // neck, between head and chest
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.flip ? -1 : 1, o.flipY ? -1 : 1); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#14101e'; ctx.lineWidth = Math.max(1.2, d * 0.07);
  const ribbon = (x0, y0, len, drop, wid, col, f) => { const ex = x0 - len, ey = y0 + drop + f * d; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0 - wid * 0.4); ctx.quadraticCurveTo(x0 - len * 0.5, y0 - wid * 0.9 + f * d * 0.5, ex, ey - wid * 0.5); ctx.lineTo(ex + wid * 0.25, ey + wid * 0.1); ctx.lineTo(ex, ey + wid * 0.6); ctx.quadraticCurveTo(x0 - len * 0.5, y0 + wid * 0.5 + f * d * 0.5, x0, y0 + wid * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  if (layer === 0) {
    if (su === 3) {                                            // Captain C: a cape from the shoulders, trailing behind
      const sw = mv * 0.5, tipx = nx - d * (0.95 + sw * 1.5), tipy = Math.min(ny + d * (1.9 - sw * 1.0), ay === 1 ? -d * 0.3 : 1e9);
      ctx.fillStyle = '#a3142a'; ctx.beginPath(); ctx.moveTo(nx + d * 0.2, ny - d * 0.05); ctx.lineTo(nx - d * 0.45, ny - d * 0.02);
      ctx.quadraticCurveTo(nx - d * (1.0 + sw), ny + d * 0.6, tipx + fl * d, tipy); ctx.lineTo(tipx + d * 0.55 + fl2 * d, tipy + d * 0.22); ctx.lineTo(tipx + d * 1.0 + fl * d, tipy + d * 0.05);
      ctx.quadraticCurveTo(nx + d * 0.05, ny + d * 1.1, nx + d * 0.2, ny + d * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (su === 4) ribbon(nx - d * 0.2, ny + d * 0.14, d * (0.85 + mv * 0.45), d * (0.4 - mv * 0.35), d * 0.2, '#c2182f', fl);   // Shadow Ninja: red scarf tail
    else if (su === 2) { ribbon(hx - d * 0.3, hy + d * 0.2, d * (0.8 + mv * 0.3), d * (0.45 - mv * 0.3), d * 0.17, '#f07a1c', fl); ribbon(hx - d * 0.3, hy + d * 0.24, d * (0.6 + mv * 0.3), d * (0.7 - mv * 0.35), d * 0.15, '#d9620f', fl2); }   // Dojo Gi: headband tails
  } else {
    if (su === 4) { ctx.fillStyle = '#c2182f'; ctx.beginPath(); ctx.ellipse(nx + d * 0.02, ny + d * 0.14, d * 0.3, d * 0.1, 0.12, 0, 6.3); ctx.fill(); ctx.stroke(); }   // scarf wrap at the neck
    else if (su === 1) { const bx = cx + d * 0.12, by = cy - d * 0.12, u = d * 0.2; ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.moveTo(bx + u * 0.5, by - u * 1.5); ctx.lineTo(bx - u * 0.9, by + u * 0.2); ctx.lineTo(bx - u * 0.05, by + u * 0.2); ctx.lineTo(bx - u * 0.5, by + u * 1.5); ctx.lineTo(bx + u * 0.9, by - u * 0.25); ctx.lineTo(bx + u * 0.05, by - u * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // Bolt Suit: chest bolt
    else if (su === 5) { const g = 0.75 + 0.25 * Math.sin(t * 5); ctx.fillStyle = 'rgba(94,231,255,' + g + ')'; ctx.beginPath(); ctx.arc(cx + d * 0.22, cy - d * 0.12, d * 0.15, 0, 6.3); ctx.fill(); ctx.stroke(); }   // Star Armor: glowing chest light
  }
  ctx.restore();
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
  // in the menus Tab must still move between buttons, and Space must still press the one in focus
  if (state === 'play' || (e.code === 'Space' && !(e.target && e.target.closest && e.target.closest('button, a')))) e.preventDefault();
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
  const b = $('bMute'); if (b) b.setAttribute('aria-pressed', muted ? 'true' : 'false');
  document.querySelectorAll('.mutebtn').forEach(x => { x.innerHTML = '<img class="ic" src="sprites/ui/ic-' + (muted ? 'mute' : 'sound') + '.webp" alt="">Sound: ' + (muted ? 'off' : 'on'); });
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
