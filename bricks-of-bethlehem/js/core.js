/* Bricks of Bethlehem: shared helpers (textures, brick boxes, sound, music). Everything hangs off window.XB. */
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
// brick sides: two staggered rows, four studs long
X.sideTex = canvasTex(128, 64, g => {
  g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 32, 128, 2);
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 30, 128, 2); g.fillRect(0, 62, 128, 2);
  g.fillRect(0, 0, 2, 32); g.fillRect(64, 32, 2, 32);
});
// cliffs and big walls: a stacked wall of bricks of mixed lengths and slightly different shades, so big faces never look like flat colour.
// One tile covers 4 m by 4.8 m (8 rows of bricks); the material sets repeat so it lines up with the normal brick rows.
X.rockTex = (() => {
  const t = canvasTex(256, 256, g => {
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) {
      const y = row * 32; let x = -((row * 37) % 64);
      while (x < 256) {
        const len = r() < 0.6 ? 128 : 64; // 1x4 or 1x2 bricks
        const v = 200 + Math.floor(r() * 50);
        const draw = (xx) => {
          g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(xx, y, len, 32);
          g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(xx, y, len, 3);
          g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(xx, y + 29, len, 3); g.fillRect(xx + len - 2, y, 2, 32);
          g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(xx, y, 2, 32);
        };
        draw(x); if (x + len > 256) draw(x - 256); // wrap so the tile repeats cleanly
        x += len;
      }
    }
  });
  t.repeat.set(0.5, 0.25);
  return t;
})();
// a big baseplate: studs tiled over the low ground far below the levels
X.basePlate = (color, w, d) => {
  const t = X.studTex.clone(); t.needsUpdate = true; t.repeat.set(w / 0.5, d / 0.5);
  return new T.MeshLambertMaterial({ color, map: t });
};
X.crackTex = canvasTex(128, 64, g => {
  g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 30, 128, 2); g.fillRect(0, 62, 128, 2); g.fillRect(0, 0, 2, 32); g.fillRect(64, 32, 2, 32);
  g.strokeStyle = 'rgba(20,10,0,0.75)'; g.lineWidth = 3;
  const crack = (x, y, n) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { x += X.rnd(-14, 14); y += X.rnd(4, 12); g.lineTo(x, y); } g.stroke(); };
  crack(30, 0, 6); crack(90, 4, 6); crack(64, 20, 4);
});

/* ---------- materials and brick boxes ---------- */
const matCache = {};
X.mat = (color, kind) => {
  kind = kind || 'plain';
  const k = color + '|' + kind;
  if (matCache[k]) return matCache[k];
  let m;
  if (kind === 'top') m = new T.MeshLambertMaterial({ color, map: X.studTex });
  else if (kind === 'side') m = new T.MeshLambertMaterial({ color, map: X.sideTex });
  else if (kind === 'matte' || kind === 'rock') m = new T.MeshLambertMaterial({ color, map: X.rockTex });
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
  const s = X.mat(color, kind || 'side');
  const t = top === false ? s : X.mat(color, 'top');
  return [s, s, t, s, s, s];
};

/* ---------- sound ---------- */
const A = { ctx: null, master: null, sfxG: null, musG: null, muted: false, music: true, last: {} };
X.audio = A;
try { const s = JSON.parse(localStorage.getItem('bethbricks-sound') || '{}'); A.muted = !!s.muted; A.music = s.music !== false; } catch (e) {}
A.save = () => { try { localStorage.setItem('bethbricks-sound', JSON.stringify({ muted: A.muted, music: A.music })); } catch (e) {} };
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
    case 'baa': tone(380, 0.35, 'sawtooth', 0.06, 0.9); tone(392, 0.3, 'sawtooth', 0.04, 0.85, 0.05); for (let i = 0; i < 6; i++) tone(370 + (i % 2) * 30, 0.05, 'square', 0.03, 1, i * 0.05); break;
    case 'chime': [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.6, 'sine', 0.07, 0, i * 0.07)); break;
    case 'choir': [523, 659, 784].forEach((f, i) => { tone(f, 1.6, 'triangle', 0.06, 1.0, 0); tone(f * 1.003, 1.6, 'sine', 0.05, 1.0, 0.05); }); break;
    case 'heal': [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, 0, i * 0.09)); noise(0.6, 0.05, 6000, 0.1, 2); break;
    case 'miracle': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.8, 'triangle', 0.07, 0, i * 0.08)); tone(262, 1.4, 'sine', 0.12, 1, 0); break;
    case 'light': tone(880, 0.25, 'sine', 0.08, 1.5); tone(1320, 0.3, 'sine', 0.05, 1.5, 0.05); break;
    case 'pour': noise(0.7, 0.25, 1600, 0, 0.6); tone(500, 0.5, 'sine', 0.04, 0.6); break;
    case 'rooster': tone(700, 0.15, 'sawtooth', 0.08, 1.3); tone(900, 0.2, 'sawtooth', 0.08, 1.1, 0.16); tone(1100, 0.45, 'sawtooth', 0.08, 0.7, 0.38); break;
    case 'knock': [0, 0.16, 0.32].forEach(d => { noise(0.05, 0.4, 600, d, 2); tone(140, 0.06, 'sine', 0.2, 0.6, d); }); break;
    case 'caught': tone(600, 0.15, 'square', 0.08, 0.7); tone(450, 0.25, 'square', 0.08, 0.7, 0.15); break;
    case 'thunder': noise(1.6, 0.5, 120, 0, 0.4); noise(0.4, 0.3, 400, 0.1, 0.6); break;
  }
};

/* ---------- music: a gentle original shepherd's tune, looped ---------- */
const MEL_A = [74, 0, 76, 78, 0, 76, 74, 0, 71, 0, 69, 0, 71, 0, 74, 0, 76, 0, 78, 81, 0, 78, 76, 0, 74, 0, 0, 0, 76, 0, 0, 0,
  74, 0, 76, 78, 0, 76, 74, 0, 71, 0, 69, 0, 67, 0, 69, 0, 71, 0, 74, 76, 0, 74, 73, 0, 74, 0, 0, 0, 0, 0, 0, 0];
const MEL_B = [78, 0, 81, 0, 83, 0, 81, 78, 76, 0, 78, 0, 81, 0, 0, 0, 79, 0, 78, 76, 0, 74, 76, 0, 78, 0, 0, 0, 74, 0, 0, 0,
  78, 0, 81, 0, 83, 0, 85, 0, 86, 0, 85, 83, 81, 0, 78, 0, 79, 0, 78, 0, 76, 0, 73, 0, 74, 0, 0, 0, 69, 0, 0, 0];
const ROOTS = [38, 38, 43, 38, 35, 31, 33, 33, 38, 38, 43, 35, 31, 33, 38, 38];
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const M = { on: false, step: 0, next: 0, bpm: 126, timer: null, mode: 'normal' };
X.music = M;
M.start = (mode) => {
  if (!A.ctx) return;
  M.mode = mode || 'normal';
  M.bpm = M.mode === 'boss' ? 138 : M.mode === 'calm' ? 92 : 112;
  if (M.on) return;
  M.on = true; M.step = 0; M.next = A.ctx.currentTime + 0.1;
  M.timer = setInterval(M.tick, 40);
};
M.stop = () => { M.on = false; clearInterval(M.timer); };
M.tick = () => {
  if (!A.ctx || !M.on) return;
  const e = 60 / M.bpm / 2;
  while (M.next < A.ctx.currentTime + 0.25) {
    const s = M.step % 128, bar = Math.floor(s / 8);
    const mel = s < 64 ? MEL_A[s] : MEL_B[s - 64];
    const t = M.next - A.ctx.currentTime;
    const boss = M.mode === 'boss';
    if (mel) { tone(midi(mel), e * 2.6, 'triangle', 0.1, 0, t, A.musG); tone(midi(mel + 12), e * 1.2, 'sine', 0.025, 0, t, A.musG); }
    const root = ROOTS[bar % 16];
    if (s % 8 === 0) { tone(midi(root), e * 7, 'sine', 0.22, 0, t, A.musG); tone(midi(root + 7), e * 7, 'sine', 0.06, 0, t, A.musG); }
    if (s % 2 === 0 && s % 8 !== 0) tone(midi(root + 12 + [0, 4, 7, 12][(s / 2) % 4] - (root % 12 === 9 || root % 12 === 11 || root % 12 === 4 ? 1 : 0) * ((s / 2) % 4 === 1 ? 1 : 0)), e * 1.5, 'triangle', 0.04, 0, t, A.musG);
    if (boss && s % 4 === 0) noise(0.08, 0.14, 160, t, 1, A.musG);
    if (s % 8 === 4) noise(0.03, 0.03, 7000, t, 2, A.musG);
    M.next += e; M.step++;
  }
};
})(window.XB);
