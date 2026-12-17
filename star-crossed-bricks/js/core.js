/* Star-Crossed Bricks: shared helpers (textures, brick boxes, sound, music). Everything hangs off window.XB. */
window.XB = window.XB || {};
(function (X) {
'use strict';
const T = THREE;
X.$ = id => document.getElementById(id);
X.rnd = (a, b) => a + Math.random() * (b - a);
X.pick = a => a[Math.floor(Math.random() * a.length)];
X.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
X.lerp = (a, b, t) => a + (b - a) * t;
X.V = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0);

/* ---------- textures ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c);
  if (repeat !== false) { t.wrapS = t.wrapT = T.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
X.canvasTex = canvasTex;

// one stud, tiled across the top of every brick
X.studTex = canvasTex(64, 64, g => {
  g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(0, 63, 64, 1); g.fillRect(63, 0, 1, 64);
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(36, 37, 19, 0, Math.PI * 2); g.fill();
  const gr = g.createRadialGradient(25, 24, 2, 32, 32, 20);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cdcdcd');
  g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 18, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 2; g.stroke();
});
// brick sides: 16 studs by 8 rows of staggered bricks, each a slightly different shade so long walls don't look flat
X.sideTex = canvasTex(512, 256, g => {
  g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 512, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32, off = row % 2 ? 64 : 0;
    for (let x = -off; x < 512; x += 128) {
      const v = Math.round(232 * (0.82 + Math.random() * 0.18));
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + 2, y + 2, 126, 28);
      if (Math.random() < 0.18) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 64, y + 2, 2, 28); } // a 2-stud brick
    }
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(0, y, 512, 3);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, y + 29, 512, 3);
    for (let x = -off; x < 512; x += 128) g.fillRect(x, y, 2, 32);
  }
});
X.sideTex.repeat.set(0.25, 0.25);
X.crackTex = canvasTex(128, 64, g => {
  g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 30, 128, 2); g.fillRect(0, 62, 128, 2); g.fillRect(0, 0, 2, 32); g.fillRect(64, 32, 2, 32);
  g.strokeStyle = 'rgba(20,10,0,0.75)'; g.lineWidth = 3;
  const crack = (x, y, n) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { x += X.rnd(-14, 14); y += X.rnd(4, 12); g.lineTo(x, y); } g.stroke(); };
  crack(30, 0, 6); crack(90, 4, 6); crack(64, 20, 4);
});

// floor tops: 8 x 8 studs, some of them covered by smooth tiles. Grey, so the brick colour tints them.
function stud(g, x, y, v) {
  g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 64, 64);
  g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(x, y + 63, 64, 1); g.fillRect(x + 63, y, 1, 64);
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(x + 36, y + 37, 19, 0, Math.PI * 2); g.fill();
  const gr = g.createRadialGradient(x + 25, y + 24, 2, x + 32, y + 32, 20);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, `rgb(${v - 8},${v - 8},${v - 8})`);
  g.fillStyle = gr; g.beginPath(); g.arc(x + 32, y + 32, 18, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 2; g.stroke();
}
function tile(g, cx, cy, w, h, v, grain) {
  const x = cx * 64, y = cy * 64, W_ = w * 64, H = h * 64;
  g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, W_, H);
  if (grain) { g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { const yy = y + 8 + Math.random() * (H - 16); g.beginPath(); g.moveTo(x + 4, yy); g.bezierCurveTo(x + W_ * 0.3, yy + 4, x + W_ * 0.6, yy - 4, x + W_ - 4, yy); g.stroke(); } }
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x, y, W_, 4); g.fillRect(x, y, 4, H);
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x, y + H - 4, W_, 4); g.fillRect(x + W_ - 4, y, 4, H);
}
function floorTex(shapes, fill, o) {
  o = o || {};
  const t = canvasTex(512, 512, g => {
    const used = [];
    const free = (x, y, w, h) => { if (x + w > 8 || y + h > 8) return false; for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) if (used[i * 8 + j]) return false; return true; };
    let covered = 0, tries = 0;
    while (covered < fill * 64 && tries++ < 4000) {
      const [w, h] = shapes[Math.floor(Math.random() * shapes.length)], x = Math.floor(Math.random() * 8), y = Math.floor(Math.random() * 8);
      if (!free(x, y, w, h)) continue;
      for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) used[i * 8 + j] = 1;
      covered += w * h;
      tile(g, x, y, w, h, Math.round(o.base * (o.lo + Math.random() * (1 - o.lo))), o.grain);
    }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (!used[i * 8 + j]) stud(g, i * 64, j * 64, Math.round(214 * (o.studLo + Math.random() * (1 - o.studLo))));
  });
  t.repeat.set(1 / 8, 1 / 8);
  return t;
}
X.floorTex = {
  paved: floorTex([[2, 2], [2, 2], [1, 2], [2, 1], [1, 1], [2, 4], [4, 2]], 0.5, { base: 226, lo: 0.74, studLo: 0.84 }),
  lawn: floorTex([[1, 1], [1, 2], [2, 1]], 0.12, { base: 200, lo: 0.75, studLo: 0.74 }),
  plank: floorTex([[4, 1], [6, 1], [3, 1], [8, 1], [2, 1]], 0.9, { base: 224, lo: 0.7, studLo: 0.9, grain: true }),
  flag: floorTex([[2, 2], [2, 3], [3, 2], [1, 2], [2, 1], [3, 3]], 0.75, { base: 220, lo: 0.68, studLo: 0.84 }),
  marble: canvasTex(512, 512, g => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      tile(g, i * 2, j * 2, 2, 2, (i + j) % 2 ? 150 : 236);
      g.strokeStyle = (i + j) % 2 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'; g.lineWidth = 2;
      g.beginPath(); let x = i * 128 + Math.random() * 128, y = j * 128; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += Math.random() * 30 - 15; y += 25; g.lineTo(x, y); } g.stroke();
    }
  })
};
X.floorTex.marble.repeat.set(1 / 8, 1 / 8);
// hedges and bushes: little leaf pieces over brick rows, grey so the brick colour tints them
X.leafTex = canvasTex(256, 256, g => {
  g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    const v = Math.round(150 + Math.random() * 105), x = Math.random() * 256, y = Math.random() * 256, r = 7 + Math.random() * 9, a = Math.random() * Math.PI;
    g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x, y, r, r * 0.55, a, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke();
  }
});
X.leafTex.repeat.set(0.5, 0.5);
// water: rows of glossy 1x2 and 1x4 plates with ripple lines
X.waterTex = canvasTex(256, 256, g => {
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let x = (row % 2) * -32; x < 256; ) {
    const w = [64, 128][Math.floor(Math.random() * 2)], v = Math.round(185 + Math.random() * 60);
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + 1, row * 32 + 1, w - 2, 30);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 1, row * 32 + 1, w - 2, 3);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 1, row * 32 + 28, w - 2, 3);
    if (Math.random() < 0.5) { g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2; const yy = row * 32 + 14; g.beginPath(); g.moveTo(x + 10, yy); g.quadraticCurveTo(x + w / 4, yy - 5, x + w / 2, yy); g.quadraticCurveTo(x + w * 0.75, yy + 5, x + w - 10, yy); g.stroke(); }
    x += w;
  }
});
X.waterTex.repeat.set(1 / 8, 1 / 8);
// a flat water surface: texture repeats every 8 units, whatever its size
X.texPlane = (W, w, d, color, x, y, z, kind) => {
  const g = new T.PlaneGeometry(w, d), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d);
  const m = W.deco(g, color, x, y, z, kind); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.receiveShadow = true; return m;
};
X.waterPlane = (W, w, d, color, x, y, z) => X.texPlane(W, w, d, color, x, y, z, 'water');
X.isLeafy = color => { const c = new T.Color(color), hsl = {}; c.getHSL(hsl); return hsl.h > 0.2 && hsl.h < 0.45 && hsl.s > 0.25 && hsl.l < 0.55; };

/* ---------- materials and brick boxes ---------- */
const matCache = {};
X.mat = (color, kind) => {
  kind = kind || 'plain';
  const k = color + '|' + kind;
  if (matCache[k]) return matCache[k];
  let m;
  if (kind === 'top') m = new T.MeshLambertMaterial({ color, map: X.studTex });
  else if (kind === 'side') m = new T.MeshLambertMaterial({ color, map: X.sideTex });
  else if (X.floorTex[kind]) m = new T.MeshLambertMaterial({ color, map: X.floorTex[kind] });
  else if (kind === 'leaf') m = new T.MeshLambertMaterial({ color, map: X.leafTex });
  else if (kind === 'water') m = new T.MeshPhongMaterial({ color, map: X.waterTex, shininess: 90, specular: 0x88aacc, transparent: true, opacity: 0.92 });
  else if (kind === 'crack') m = new T.MeshLambertMaterial({ color, map: X.crackTex });
  else if (kind === 'glass') m = new T.MeshLambertMaterial({ color, transparent: true, opacity: 0.42, depthWrite: false });
  else if (kind === 'glow') m = new T.MeshBasicMaterial({ color });
  else if (kind === 'add') m = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false });
  else if (kind === 'shiny') m = new T.MeshPhongMaterial({ color, shininess: 80, specular: 0x666666 });
  else m = new T.MeshLambertMaterial({ color });
  return (matCache[k] = m);
};
const P = 0.5, R = 0.6; // stud pitch and brick row height, in world units
X.brickGeo = (w, h, d) => {
  const g = new T.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const sc = [[d / (4 * P), h / (2 * R)], [d / (4 * P), h / (2 * R)], [w / P, d / P], [w / P, d / P], [w / (4 * P), h / (2 * R)], [w / (4 * P), h / (2 * R)]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const j = f * 4 + i; uv.setXY(j, uv.getX(j) * sc[f][0], uv.getY(j) * sc[f][1]); }
  return g;
};
X.brickMats = (color, top, kind) => {
  const s = X.mat(color, kind || (X.isLeafy(color) ? 'leaf' : 'side'));
  const t = top === false ? s : X.mat(color, 'top');
  return [s, s, t, s, s, s];
};

/* ---------- sound ---------- */
const A = { ctx: null, master: null, sfxG: null, musG: null, muted: false, music: true, last: {} };
X.audio = A;
try { const s = JSON.parse(localStorage.getItem('scbricks-sound') || '{}'); A.muted = !!s.muted; A.music = s.music !== false; } catch (e) {}
A.save = () => { try { localStorage.setItem('scbricks-sound', JSON.stringify({ muted: A.muted, music: A.music })); } catch (e) {} };
A.init = () => {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
  try {
    A.ctx = new (window.AudioContext || window.webkitAudioContext)();
    A.master = A.ctx.createGain(); A.master.gain.value = A.muted ? 0 : 0.6; A.master.connect(A.ctx.destination);
    A.sfxG = A.ctx.createGain(); A.sfxG.gain.value = 0.7; A.sfxG.connect(A.master);
    A.musG = A.ctx.createGain(); A.musG.gain.value = A.music ? 0.22 : 0; A.musG.connect(A.master);
    const len = A.ctx.sampleRate;
    A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const d = A.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { A.ctx = null; }
};
A.setMuted = m => { A.muted = m; if (A.master) A.master.gain.value = m ? 0 : 0.6; A.save(); };
A.setMusic = m => { A.music = m; if (A.musG) A.musG.gain.value = m ? 0.22 : 0; A.save(); };

function tone(freq, dur, type, vol, slide, delay, dest) {
  if (!A.ctx) return;
  const t0 = A.ctx.currentTime + (delay || 0);
  const o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(vol || 0.15, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g); g.connect(dest || A.sfxG); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, freq, delay, q, dest) {
  if (!A.ctx) return;
  const t0 = A.ctx.currentTime + (delay || 0);
  const s = A.ctx.createBufferSource(); s.buffer = A.noiseBuf;
  const f = A.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 0.8;
  const g = A.ctx.createGain(); g.gain.setValueAtTime(vol || 0.3, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(dest || A.sfxG); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
}
X.sfx = (n) => {
  if (!A.ctx || A.muted) return;
  const now = performance.now();
  const gap = { stud: 35, clack: 40, hit: 50 }[n] || 0;
  if (gap && A.last[n] && now - A.last[n] < gap) return;
  A.last[n] = now;
  const r = Math.random();
  switch (n) {
    case 'stud': tone(1500 + r * 500, 0.07, 'square', 0.05); tone(2300 + r * 400, 0.06, 'square', 0.035, 0, 0.035); break;
    case 'bigstud': tone(1200, 0.1, 'square', 0.07); tone(1800, 0.1, 'square', 0.06, 0, 0.06); tone(2400, 0.14, 'square', 0.05, 0, 0.12); break;
    case 'clack': noise(0.12, 0.35, 2500 + r * 1500, 0, 2); tone(900 + r * 400, 0.05, 'triangle', 0.08); break;
    case 'break': for (let i = 0; i < 5; i++) noise(0.08, 0.3, 2000 + Math.random() * 3000, i * 0.03, 3); tone(300, 0.15, 'triangle', 0.12, 0.5); break;
    case 'punch': noise(0.08, 0.35, 700, 0, 1); tone(160, 0.08, 'sine', 0.2, 0.5); break;
    case 'whoosh': noise(0.16, 0.18, 1800, 0, 0.6); break;
    case 'hit': noise(0.1, 0.4, 1200, 0, 1.5); tone(220, 0.1, 'square', 0.1, 0.5); break;
    case 'jump': tone(330, 0.14, 'square', 0.06, 2.2); break;
    case 'land': noise(0.05, 0.12, 400); break;
    case 'gun': noise(0.22, 0.5, 900, 0, 0.7); tone(120, 0.2, 'sawtooth', 0.15, 0.3); break;
    case 'harpoon': tone(600, 0.25, 'sawtooth', 0.07, 0.3); noise(0.15, 0.2, 3000, 0, 2); break;
    case 'chain': for (let i = 0; i < 6; i++) noise(0.05, 0.2, 4000, i * 0.06, 6); break;
    case 'bats': for (let i = 0; i < 8; i++) tone(2500 + Math.random() * 1500, 0.05, 'square', 0.03, 0.6, i * 0.04); break;
    case 'vanish': tone(800, 0.4, 'sine', 0.12, 0.3); tone(1200, 0.4, 'sine', 0.06, 0.3, 0.05); break;
    case 'appear': tone(240, 0.4, 'sine', 0.12, 3); break;
    case 'potion': tone(400, 0.1, 'sine', 0.1, 1.5); tone(500, 0.1, 'sine', 0.1, 1.5, 0.1); tone(90, 0.6, 'sawtooth', 0.18, 0.6, 0.2); noise(0.5, 0.3, 300, 0.2); break;
    case 'roar': tone(110, 0.8, 'sawtooth', 0.25, 0.5); noise(0.8, 0.4, 500, 0, 0.5); break;
    case 'superjump': tone(200, 0.35, 'square', 0.08, 4); break;
    case 'build': tone(500 + r * 600, 0.05, 'square', 0.05); noise(0.04, 0.15, 3000, 0, 3); break;
    case 'built': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.07, 0, i * 0.08)); break;
    case 'door': tone(90, 0.7, 'sawtooth', 0.12, 0.6); noise(0.7, 0.2, 300, 0, 0.4); break;
    case 'ding': tone(1320, 0.3, 'triangle', 0.15); tone(1760, 0.4, 'triangle', 0.1, 0, 0.1); break;
    case 'lever': tone(300, 0.08, 'square', 0.1); tone(200, 0.1, 'square', 0.1, 0, 0.08); noise(0.1, 0.2, 2000, 0, 2); break;
    case 'alarm': for (let i = 0; i < 3; i++) tone(880, 0.12, 'square', 0.08, 0.7, i * 0.16); break;
    case 'hurt': tone(400, 0.25, 'square', 0.12, 0.4); break;
    case 'die': for (let i = 0; i < 8; i++) noise(0.1, 0.3, 1500 + Math.random() * 3000, i * 0.04, 3); tone(500, 0.6, 'square', 0.1, 0.2); break;
    case 'heart': tone(880, 0.12, 'sine', 0.12); tone(1320, 0.2, 'sine', 0.1, 0, 0.1); break;
    case 'artifact': [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, 0, i * 0.09)); break;
    case 'fire': noise(0.3, 0.1, 600, 0, 0.5); break;
    case 'steam': noise(0.8, 0.3, 4000, 0, 0.5); break;
    case 'boom': noise(0.9, 0.6, 200, 0, 0.5); tone(60, 0.8, 'sine', 0.4, 0.4); break;
    case 'switch': tone(660, 0.06, 'square', 0.06); tone(990, 0.08, 'square', 0.06, 0, 0.06); break;
    case 'clank': tone(180, 0.15, 'square', 0.1, 0.8); noise(0.1, 0.3, 5000, 0, 4); break;
    case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'square', 0.07, 0, i * 0.13)); break;
    case 'splash': noise(0.6, 0.4, 900, 0, 0.4); break;
    case 'sling': tone(900, 0.12, 'triangle', 0.08, 0.4); noise(0.1, 0.2, 2500, 0, 1.5); break;
    case 'rope': tone(300, 0.3, 'triangle', 0.08, 2); noise(0.2, 0.15, 1800, 0, 1); break;
    case 'dream': [1046, 1318, 1568, 2093, 1568, 2637].forEach((f, i) => tone(f, 0.18, 'sine', 0.05, 0, i * 0.05)); break;
    case 'heal': [523, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.09, 0, i * 0.09)); break;
    case 'sword': tone(2400, 0.12, 'sawtooth', 0.04, 0.6); noise(0.08, 0.2, 5000, 0, 3); break;
    case 'bell': [0, 0.6].forEach(d => { tone(523, 1.4, 'sine', 0.14, 0, d); tone(1046, 1, 'sine', 0.05, 0, d); }); break;
  }
};

/* ---------- music: "Greensleeves" (a traditional Elizabethan tune) as a little lute waltz, looped ---------- */
// [midi note, length in eighth notes]; 0 = rest. 3/4 time, so 6 eighths per bar.
const VERSE = [[69, 2], [72, 4], [74, 2], [76, 3], [77, 1], [76, 2], [74, 4], [71, 2], [67, 3], [69, 1], [71, 2], [72, 4], [69, 2], [69, 3], [68, 1], [69, 2], [71, 4], [68, 2], [64, 4],
  [69, 2], [72, 4], [74, 2], [76, 3], [77, 1], [76, 2], [74, 4], [71, 2], [67, 3], [69, 1], [71, 2], [72, 3], [71, 1], [69, 2], [68, 3], [66, 1], [68, 2], [69, 6], [69, 4], [0, 2]];
const CHORUS = [[79, 6], [79, 3], [78, 1], [76, 2], [74, 4], [71, 2], [67, 3], [69, 1], [71, 2], [72, 4], [69, 2], [69, 3], [68, 1], [69, 2], [71, 4], [68, 2], [64, 6],
  [79, 6], [79, 3], [78, 1], [76, 2], [74, 4], [71, 2], [67, 3], [69, 1], [71, 2], [72, 3], [71, 1], [69, 2], [68, 3], [66, 1], [68, 2], [69, 6], [69, 4]];
// melody as a list of 8th steps: note-on and length
const MEL = [];
VERSE.concat(CHORUS).forEach(([n, l]) => { MEL.push([n, l]); for (let k = 1; k < l; k++) MEL.push(null); });
// chord root for each bar (the verse starts with a one-beat pickup, so bars are counted from step 2)
const BARS = [45, 48, 43, 40, 45, 41, 40, 40, 45, 48, 43, 40, 45, 40, 45, 45, 48, 48, 43, 40, 45, 41, 40, 40, 48, 48, 43, 40, 45, 40, 45, 45];
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const M = { on: false, step: 0, next: 0, bpm: 126, timer: null, mode: 'normal' };
X.music = M;
M.start = (mode) => {
  if (!A.ctx) return;
  M.mode = mode || 'normal';
  M.bpm = M.mode === 'boss' ? 150 : M.mode === 'calm' ? 96 : 118;
  if (M.on) return;
  M.on = true; M.step = 0; M.next = A.ctx.currentTime + 0.1;
  M.timer = setInterval(M.tick, 40);
};
M.stop = () => { M.on = false; clearInterval(M.timer); };
M.tick = () => {
  if (!A.ctx || !M.on) return;
  const e = 60 / M.bpm / 2;
  while (M.next < A.ctx.currentTime + 0.25) {
    const s = M.step % MEL.length;
    const t = M.next - A.ctx.currentTime;
    const boss = M.mode === 'boss';
    const m = MEL[s];
    if (m && m[0]) {
      tone(midi(m[0] + (boss ? -12 : 0)), e * m[1] * 0.95, boss ? 'sawtooth' : 'triangle', boss ? 0.05 : 0.13, 0, t, A.musG);
      if (!boss) tone(midi(m[0] + 12), e * 0.8, 'sine', 0.025, 0, t, A.musG); // a little pluck on top, like a lute
    }
    const bs = s - 2;
    if (bs >= 0 && bs % 2 === 0) {
      const bar = Math.floor(bs / 6), beat = (bs % 6) / 2, root = BARS[bar % BARS.length];
      if (beat === 0) tone(midi(root), e * 3, 'triangle', 0.2, 0, t, A.musG);
      else { tone(midi(root + 12), e * 1.2, 'triangle', 0.06, 0, t, A.musG); tone(midi(root + 19), e * 1.2, 'triangle', 0.05, 0, t, A.musG); }
      if (boss && beat === 0) noise(0.06, 0.2, 150, t, 1, A.musG);
      if (beat === 0) noise(0.04, boss ? 0.12 : 0.05, 3000, t, 3, A.musG);
    }
    M.next += e; M.step++;
  }
};
})(window.XB);
