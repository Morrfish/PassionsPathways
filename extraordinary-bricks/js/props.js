/* Extraordinary Bricks: fills the world in. New floor and wall surfaces (cobbles, planks, marble, snow, metal...),
   and themed props and wall decorations placed along every area's walls, kept clear of puzzles, pickups and paths.
   Props are scenery: you walk past them, they never block the way. */
(function (X) {
'use strict';
const T = THREE, PI = Math.PI;

/* ---------------- textures ---------------- */
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const TEX = {};
function tex(name, size, draw, rep) {
  if (TEX[name]) return TEX[name];
  const r = seeded(name.length * 977 + name.charCodeAt(0));
  const t = X.canvasTex(size, size, (g) => draw(g, size, r));
  t.repeat.set(rep, rep); return (TEX[name] = t);
}
const shade = (g, x, y, w, h, a) => { g.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`; g.fillRect(x, y, w, h); };
const SURF = {
  // floors (top faces). One UV unit is one stud (0.5 world units); rep 0.25 makes a tile 2 x 2 units.
  cobble: () => tex('cobble', 256, (g, s, r) => {
    g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      const x = col * 32 + (row % 2) * 16 + (r() - 0.5) * 4, y = row * 32 + (r() - 0.5) * 4, l = 200 + r() * 45;
      g.fillStyle = `rgb(${l},${l},${l - 6})`; g.beginPath(); g.ellipse(x + 16, y + 16, 13 + r() * 2, 12 + r() * 2, r(), 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(x + 12, y + 11, 6, 4, 0, 0, 7); g.fill();
      if (col === 7) { g.fillStyle = `rgb(${l},${l},${l - 6})`; g.beginPath(); g.ellipse(x + 16 - s, y + 16, 13, 12, 0, 0, 7); g.fill(); }
    }
  }, 0.25),
  plank: () => tex('plank', 256, (g, s, r) => {
    for (let i = 0; i < 8; i++) {
      const l = 205 + r() * 40; g.fillStyle = `rgb(${l},${l * 0.97 | 0},${l * 0.93 | 0})`; g.fillRect(0, i * 32, s, 32);
      g.strokeStyle = 'rgba(80,50,20,0.18)'; g.lineWidth = 1;
      for (let k = 0; k < 4; k++) { g.beginPath(); const y = i * 32 + 5 + k * 7 + r() * 3; g.moveTo(0, y); for (let x = 0; x <= s; x += 32) g.lineTo(x, y + Math.sin(x / 40 + i + k) * 2); g.stroke(); }
      shade(g, 0, i * 32, s, 2, -0.35); shade(g, 0, i * 32 + 2, s, 1, 0.2);
      const j = ((i * 97) % 5) * 51; shade(g, j, i * 32, 2, 32, -0.35);
      g.fillStyle = 'rgba(40,25,10,0.5)'; [j + 6, j + 6].forEach((x, q) => { g.beginPath(); g.arc(x, i * 32 + 9 + q * 14, 1.6, 0, 7); g.fill(); });
    }
  }, 0.25),
  tile: () => tex('tile', 256, (g, s, r) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const l = 228 + r() * 22; g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(x * 128, y * 128, 128, 128);
      g.strokeStyle = 'rgba(90,90,100,0.18)'; g.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { g.beginPath(); let px = x * 128 + r() * 128, py = y * 128; g.moveTo(px, py); for (let q = 0; q < 6; q++) { px += (r() - 0.5) * 40; py += 22; g.lineTo(px, py); } g.stroke(); }
      shade(g, x * 128, y * 128, 128, 3, 0.35); shade(g, x * 128, y * 128 + 125, 128, 3, -0.3); shade(g, x * 128 + 125, y * 128, 3, 128, -0.3);
    }
  }, 0.25),
  checker: () => tex('checker', 256, (g, s) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#3a2a2e' : '#efe6d6'; g.fillRect(x * 128, y * 128, 128, 128); shade(g, x * 128, y * 128, 128, 3, 0.25); shade(g, x * 128, y * 128 + 125, 128, 3, -0.2); }
    g.strokeStyle = 'rgba(200,160,80,0.35)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); let x = Math.random() * s, y = 0; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (Math.random() - 0.5) * 50; y += 45; g.lineTo(x, y); } g.stroke(); }
  }, 0.2),
  sand: () => tex('sand', 256, (g, s, r) => {
    g.fillStyle = '#e0e0e0'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) { const l = 170 + r() * 85; g.fillStyle = `rgba(${l},${l},${l * 0.92 | 0},0.6)`; g.fillRect(r() * s, r() * s, 2, 2); }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
    for (let k = 0; k < 6; k++) { g.beginPath(); const y0 = k * 44 + r() * 10; for (let x = 0; x <= s; x += 16) g.lineTo(x, y0 + Math.sin(x / 30 + k) * 8); g.stroke(); }
  }, 0.2),
  grass: () => tex('grass', 256, (g, s, r) => {
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) { const l = 150 + r() * 105, x = r() * s, y = r() * s; g.strokeStyle = `rgba(${l * 0.9 | 0},${l},${l * 0.8 | 0},0.7)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 5 - r() * 5); g.stroke(); }
    for (let i = 0; i < 18; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,240,120,0.9)' : 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(r() * s, r() * s, 2.2, 0, 7); g.fill(); }
  }, 0.2),
  snow: () => tex('snow', 256, (g, s, r) => {
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(200,210,225,0.25)'); gr.addColorStop(1, 'rgba(200,210,225,0)'); g.save(); g.translate(r() * s, r() * s); g.fillStyle = gr; g.fillRect(-30, -30, 60, 60); g.restore(); }
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,1)'; g.fillRect(r() * s, r() * s, 1.5, 1.5); }
  }, 0.2),
  metal: () => tex('metal', 256, (g, s, r) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const l = 200 + r() * 30; g.fillStyle = `rgb(${l},${l},${l + 4})`; g.fillRect(x * 128, y * 128, 128, 128);
      for (let k = 0; k < 30; k++) shade(g, x * 128, y * 128 + r() * 128, 128, 1, (r() - 0.5) * 0.12);
      shade(g, x * 128, y * 128, 128, 3, 0.3); shade(g, x * 128 + 125, y * 128, 3, 128, -0.35); shade(g, x * 128, y * 128 + 125, 128, 3, -0.35);
      g.fillStyle = 'rgba(60,60,70,0.6)'; [[10, 10], [118, 10], [10, 118], [118, 118], [64, 10], [64, 118]].forEach(p => { g.beginPath(); g.arc(x * 128 + p[0], y * 128 + p[1], 3, 0, 7); g.fill(); });
    }
  }, 0.25),
  grate: () => tex('grate', 128, (g, s) => {
    g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#d8d8d8'; for (let i = 0; i < 8; i++) { g.fillRect(i * 16, 0, 5, s); g.fillRect(0, i * 16, s, 5); }
    g.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 16, 0, 1, s); g.fillRect(0, i * 16, s, 1); }
  }, 0.5),
  slate: () => tex('slate', 256, (g, s, r) => {
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row++) for (let c = 0; c < 6; c++) {
      const w = s / 5.5, x = c * w - (row % 2) * w / 2, y = row * 32, l = 190 + r() * 50;
      g.fillStyle = `rgb(${l},${l},${l + 8})`; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + w - 2, y); g.lineTo(x + w - 2, y + 24); g.quadraticCurveTo(x + w / 2, y + 34, x + 2, y + 24); g.fill();
      shade(g, x + 2, y, w - 4, 2, 0.3);
    }
  }, 0.25),
  carpet: () => tex('carpet', 256, (g, s, r) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 3000; i++) { const l = 190 + r() * 60; g.fillStyle = `rgba(${l},${l},${l},0.5)`; g.fillRect(r() * s, r() * s, 1.5, 1.5); }
    g.strokeStyle = 'rgba(255,230,150,0.45)'; g.lineWidth = 3;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const cx = x * 128 + 64, cy = y * 128 + 64; g.beginPath(); g.moveTo(cx, cy - 40); g.lineTo(cx + 40, cy); g.lineTo(cx, cy + 40); g.lineTo(cx - 40, cy); g.closePath(); g.stroke(); g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.stroke(); }
  }, 0.25),
  // walls (side faces). One UV unit is 2 world units across and 1.2 up.
  ashlar: () => tex('ashlar', 256, (g, s, r) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, s, s);
    for (let row = 0; row < 2; row++) for (let c = -1; c < 3; c++) {
      const x = c * 128 + (row % 2) * 64, y = row * 128, l = 200 + r() * 40;
      g.fillStyle = `rgb(${l},${l},${l - 6})`; g.fillRect(x + 4, y + 4, 120, 120);
      shade(g, x + 4, y + 4, 120, 4, 0.3); shade(g, x + 4, y + 118, 120, 6, -0.25);
      for (let k = 0; k < 40; k++) shade(g, x + 4 + r() * 116, y + 4 + r() * 116, 3, 3, (r() - 0.5) * 0.2);
    }
  }, 1),
  paper: () => tex('paper', 256, (g, s, r) => {
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 8; i++) shade(g, i * 32, 0, 14, s, -0.07);
    g.fillStyle = 'rgba(255,225,140,0.35)';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.beginPath(); g.moveTo(cx, cy - 12); g.quadraticCurveTo(cx + 10, cy, cx, cy + 12); g.quadraticCurveTo(cx - 10, cy, cx, cy - 12); g.fill(); }
    shade(g, 0, 200, s, 56, -0.12); shade(g, 0, 196, s, 4, 0.4);
  }, 1),
  panel: () => tex('panel', 256, (g, s, r) => {
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2; i++) { const x = i * 128; shade(g, x + 12, 20, 104, 216, 0.12); shade(g, x + 12, 20, 104, 3, -0.3); shade(g, x + 12, 20, 3, 216, -0.3); shade(g, x + 113, 20, 3, 216, 0.3); shade(g, x + 12, 233, 104, 3, 0.3); }
    for (let k = 0; k < 60; k++) shade(g, 0, r() * s, s, 1, (r() - 0.5) * 0.1);
  }, 1),
  plate: () => tex('plate', 256, (g, s, r) => {
    g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2; i++) { shade(g, i * 128, 0, 3, s, 0.3); shade(g, i * 128 + 125, 0, 3, s, -0.3); }
    shade(g, 0, 126, s, 4, -0.3);
    g.fillStyle = 'rgba(50,50,60,0.6)'; for (let x = 8; x < s; x += 24) [8, 120, 136, 248].forEach(y => { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); });
    for (let k = 0; k < 12; k++) { g.fillStyle = 'rgba(120,70,30,0.12)'; g.beginPath(); g.arc(r() * s, r() * s, 6 + r() * 14, 0, 7); g.fill(); }
  }, 1),
  icewall: () => tex('icewall', 256, (g, s, r) => {
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2;
    for (let k = 0; k < 14; k++) { g.beginPath(); let x = r() * s, y = r() * s; g.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k < 20; k++) shade(g, r() * s, r() * s, 30, 30, (r() - 0.5) * 0.12);
  }, 1),
  hiero: () => tex('hiero', 256, (g, s, r) => {
    g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(90,60,30,0.55)';
    for (let col = 0; col < 8; col++) for (let row = 0; row < 7; row++) {
      const x = col * 32 + 8, y = row * 36 + 8, k = Math.floor(r() * 5);
      if (k === 0) { g.beginPath(); g.ellipse(x + 8, y + 10, 8, 5, 0, 0, 7); g.fill(); g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x + 8, y + 10, 2.5, 0, 7); g.fill(); g.fillStyle = 'rgba(90,60,30,0.55)'; }
      else if (k === 1) { g.fillRect(x + 6, y, 4, 20); g.fillRect(x, y + 4, 16, 3); }
      else if (k === 2) { g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x + 8, y); g.lineTo(x + 16, y + 20); g.fill(); }
      else if (k === 3) { g.beginPath(); g.arc(x + 8, y + 10, 7, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(90,60,30,0.55)'; g.stroke(); }
      else { for (let w = 0; w < 3; w++) g.fillRect(x, y + 4 + w * 6, 16, 2); }
    }
    for (let i = 0; i <= 8; i++) g.fillRect(i * 32, 0, 1.5, s);
  }, 1)
};
const surfMat = {};
function surface(color, kind, side) {
  const k = color + kind;
  if (surfMat[k]) return surfMat[k];
  return (surfMat[k] = new T.MeshLambertMaterial({ color, map: SURF[kind]() }));
}

/* ---------------- props (each built facing +z, feet at y=0) ---------------- */
function P(build) { return (W, x, y, z, rotY, r) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; build(g, r); W.root.add(g); g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; } }); return g; }; }
function m(g, geom, color, x, y, z, kind, cast) { const me = new T.Mesh(geom, X.mat(color, kind || 'plain')); me.position.set(x || 0, y || 0, z || 0); me.castShadow = !!cast; g.add(me); return me; }
const B = (w, h, d) => new T.BoxGeometry(w, h, d), C = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 10), S = (r, w, h) => new T.SphereGeometry(r, w || 10, h || 8);
const brick = (g, w, h, d, color, x, y, z) => { const me = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(color)); me.position.set(x, y + h / 2, z); me.castShadow = true; g.add(me); return me; };

const PROPS = {
  crate: P((g, r) => { brick(g, 0.9, 0.9, 0.9, r() > 0.5 ? '#9a6a3a' : '#8a5a2a', 0, 0, 0); m(g, B(0.94, 0.12, 0.94), '#5a3a1a', 0, 0.45, 0); if (r() > 0.5) { brick(g, 0.7, 0.7, 0.7, '#a87a48', 0.05, 0.9, 0.05).rotation.y = 0.4; } }),
  barrels: P((g, r) => { const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.72; m(g, C(0.33, 0.33, 0.95, 14), '#7a4a22', x, 0.48, (r() - 0.5) * 0.3, 'shiny', true); [0.15, 0.8].forEach(y => m(g, C(0.345, 0.345, 0.07, 14), '#3a3a3a', x, y, 0, 'shiny')); } }),
  sacks: P((g, r) => { for (let i = 0; i < 3; i++) { const s = m(g, S(0.3, 10, 8), '#c8b080', (i - 1) * 0.45, 0.24 + (i === 1 ? 0.3 : 0), (r() - 0.5) * 0.2, 'plain', true); s.scale.set(1, 0.8, 0.8); } }),
  bench: P((g) => { m(g, B(1.6, 0.08, 0.45), '#6a4a2a', 0, 0.48, 0, 'plain', true); m(g, B(1.6, 0.4, 0.06), '#6a4a2a', 0, 0.75, -0.22, 'plain', true); [-0.7, 0.7].forEach(x => { m(g, B(0.08, 0.48, 0.45), '#1a1a1a', x, 0.24, 0); m(g, B(0.06, 0.5, 0.06), '#1a1a1a', x, 0.75, -0.23); }); }),
  postbox: P((g) => { m(g, C(0.22, 0.24, 1.1, 14), '#c01a1a', 0, 0.55, 0, 'shiny', true); m(g, S(0.23, 14, 8), '#c01a1a', 0, 1.1, 0, 'shiny'); m(g, B(0.25, 0.04, 0.05), '#111', 0, 0.85, 0.22); m(g, B(0.16, 0.1, 0.02), '#f0d040', 0, 0.68, 0.235); }),
  newsStand: P((g, r) => { brick(g, 1.2, 0.8, 0.5, '#2a4a2a', 0, 0, 0); m(g, B(1.3, 0.06, 0.7), '#1a2a1a', 0, 1.6, 0.05); [-0.58, 0.58].forEach(x => m(g, C(0.03, 0.03, 0.8), '#111', x, 1.2, 0.3)); for (let i = 0; i < 4; i++) m(g, B(0.22, 0.03, 0.3), '#f0ece0', -0.4 + i * 0.27, 0.82, 0.05 + (r() - 0.5) * 0.08).rotation.y = (r() - 0.5) * 0.4; m(g, B(1.0, 0.25, 0.02), '#f0ece0', 0, 1.35, 0.26); }),
  flowerCart: P((g, r) => { brick(g, 1.4, 0.5, 0.7, '#7a5a3a', 0, 0.35, 0); [-0.75, 0.75].forEach(x => { const w = m(g, C(0.35, 0.35, 0.06, 12), '#3a2a1a', x, 0.35, 0, 'plain', true); w.rotation.z = PI / 2; }); for (let i = 0; i < 9; i++) m(g, S(0.12, 6, 5), ['#e03a5a', '#f0d040', '#ffffff', '#c04ad0'][Math.floor(r() * 4)], -0.55 + (i % 5) * 0.27, 0.95 + r() * 0.1, -0.2 + Math.floor(i / 5) * 0.35); }),
  planter: P((g, r) => { brick(g, 1.4, 0.5, 0.6, '#8a5a3a', 0, 0, 0); m(g, B(1.3, 0.1, 0.5), '#4a2a14', 0, 0.5, 0); for (let i = 0; i < 6; i++) { m(g, S(0.16, 6, 5), '#2a7a2a', -0.55 + i * 0.22, 0.62, (r() - 0.5) * 0.2); m(g, S(0.07, 6, 5), ['#e03a5a', '#f0d040', '#ffffff', '#ff8a2a'][Math.floor(r() * 4)], -0.55 + i * 0.22, 0.78, (r() - 0.5) * 0.2); } }),
  fern: P((g, r) => { m(g, C(0.25, 0.18, 0.45, 12), r() > 0.5 ? '#b8603a' : '#d0c8b8', 0, 0.22, 0, 'shiny', true); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const l = m(g, B(0.12, 0.03, 0.6), '#2a7a3a', Math.cos(a) * 0.22, 0.65, Math.sin(a) * 0.22); l.rotation.y = -a + PI / 2; l.rotation.x = -0.6; } m(g, S(0.18, 8, 6), '#2a8a3a', 0, 0.6, 0); }),
  armchair: P((g, r) => { const c = r() > 0.5 ? '#7a1a2a' : '#2a4a3a'; m(g, B(0.8, 0.35, 0.75), c, 0, 0.35, 0, 'shiny', true); m(g, B(0.8, 0.7, 0.18), c, 0, 0.7, -0.3, 'shiny', true); [-0.38, 0.38].forEach(x => m(g, B(0.14, 0.35, 0.7), c, x, 0.6, 0, 'shiny')); [-0.32, 0.32].forEach(x => [-0.28, 0.28].forEach(z => m(g, C(0.03, 0.03, 0.2), '#3a2414', x, 0.08, z))); }),
  sideTable: P((g, r) => { m(g, C(0.3, 0.3, 0.04, 14), '#5a3418', 0, 0.62, 0, 'shiny', true); m(g, C(0.04, 0.06, 0.6), '#5a3418', 0, 0.3, 0); m(g, C(0.18, 0.2, 0.03, 10), '#5a3418', 0, 0.02, 0); if (r() > 0.4) { m(g, C(0.05, 0.08, 0.25), '#c8962a', 0, 0.76, 0, 'shiny'); m(g, C(0.1, 0.2, 0.2, 10, 1, true), '#f0e0b0', 0, 0.95, 0, 'glow'); } else { m(g, C(0.04, 0.04, 0.12), '#f0f0f0', 0.08, 0.7, 0, 'shiny'); m(g, C(0.06, 0.05, 0.06), '#f0f0f0', -0.1, 0.67, 0.05, 'shiny'); } }),
  globe: P((g) => { m(g, C(0.2, 0.26, 0.06, 12), '#5a3418', 0, 0.03, 0); m(g, C(0.04, 0.04, 0.6), '#5a3418', 0, 0.33, 0); const s = m(g, S(0.28, 16, 12), '#4a7ab8', 0, 0.9, 0, 'shiny', true); m(g, new T.TorusGeometry(0.31, 0.015, 4, 20), '#c8962a', 0, 0.9, 0, 'shiny').rotation.y = 0.4; [[0.15, 0.1, 0.2], [-0.12, -0.05, 0.22], [0.05, 0.18, -0.2]].forEach(p => m(g, S(0.1, 6, 4), '#5a9a4a', p[0], 0.9 + p[1], p[2]).scale.set(1, 0.6, 0.4)); }),
  clock: P((g) => { m(g, B(0.6, 2.2, 0.4), '#4a2a14', 0, 1.1, 0, 'shiny', true); m(g, B(0.7, 0.15, 0.45), '#3a2010', 0, 2.25, 0); m(g, C(0.22, 0.22, 0.03, 16), '#f4ecd8', 0, 1.75, 0.21).rotation.x = PI / 2; m(g, B(0.015, 0.16, 0.01), '#111', 0, 1.8, 0.235); m(g, B(0.11, 0.015, 0.01), '#111', 0.04, 1.75, 0.235); m(g, B(0.3, 0.8, 0.02), '#c8962a', 0, 0.9, 0.205, 'glass'); m(g, C(0.08, 0.08, 0.02, 12), '#d4a017', 0, 0.75, 0.21, 'shiny').rotation.x = PI / 2; }),
  pedestalBust: P((g, r) => { m(g, B(0.55, 1.0, 0.55), '#ece6da', 0, 0.5, 0, 'shiny', true); m(g, B(0.65, 0.08, 0.65), '#ece6da', 0, 1.02, 0, 'shiny'); if (r() > 0.5) { m(g, S(0.18, 12, 10), '#d8d2c6', 0, 1.42, 0, 'shiny', true); m(g, B(0.35, 0.25, 0.2), '#d8d2c6', 0, 1.18, 0, 'shiny'); } else { m(g, C(0.12, 0.2, 0.45, 14), X.pick(['#2a5a9a', '#9a3a2a', '#e8e0c8']), 0, 1.3, 0, 'shiny', true); m(g, C(0.1, 0.12, 0.08, 14), '#c8962a', 0, 1.56, 0, 'shiny'); } }),
  ropeStand: P((g) => { [-0.7, 0.7].forEach(x => { m(g, C(0.04, 0.04, 0.9), '#c8962a', x, 0.45, 0, 'shiny'); m(g, S(0.06), '#c8962a', x, 0.92, 0, 'shiny'); m(g, C(0.15, 0.15, 0.03), '#c8962a', x, 0.02, 0, 'shiny'); }); const rope = m(g, new T.TorusGeometry(0.7, 0.03, 6, 16, PI), '#a01a2a', 0, 0.86, 0); rope.rotation.z = PI; rope.scale.y = 0.3; }),
  urn: P((g, r) => { const c = X.pick(['#c87a3a', '#3a6a8a', '#d8c8a0']); m(g, S(0.3, 14, 10), c, 0, 0.4, 0, 'shiny', true).scale.y = 1.2; m(g, C(0.15, 0.2, 0.18, 12), c, 0, 0.78, 0, 'shiny'); m(g, C(0.16, 0.18, 0.1, 12), c, 0, 0.05, 0, 'shiny'); m(g, new T.TorusGeometry(0.3, 0.02, 4, 16), '#111', 0, 0.45, 0).rotation.x = PI / 2; }),
  catStatue: P((g) => { const c = '#1a1a22'; m(g, B(0.5, 0.3, 0.5), '#c8962a', 0, 0.15, 0, 'shiny'); m(g, C(0.14, 0.2, 0.6, 10), c, 0, 0.6, 0, 'shiny', true); m(g, S(0.13), c, 0, 1.0, 0.03, 'shiny'); [-0.07, 0.07].forEach(x => m(g, new T.ConeGeometry(0.04, 0.12, 4), c, x, 1.15, 0.02, 'shiny')); m(g, new T.TorusGeometry(0.03, 0.01, 4, 8), '#e0b030', 0, 0.98, 0.15, 'shiny'); }),
  obelisk: P((g) => { brick(g, 0.6, 0.3, 0.6, '#b8a070', 0, 0, 0); m(g, C(0.15, 0.24, 2.0, 4), '#d8c090', 0, 1.3, 0, 'plain', true).rotation.y = PI / 4; m(g, new T.ConeGeometry(0.15, 0.3, 4), '#e8c040', 0, 2.45, 0, 'shiny').rotation.y = PI / 4; }),
  palmPot: P((g) => { m(g, C(0.3, 0.22, 0.5, 12), '#c87a3a', 0, 0.25, 0, 'shiny', true); m(g, C(0.06, 0.08, 1.1, 8), '#7a5a2a', 0, 1.05, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const l = m(g, B(0.16, 0.03, 0.9), '#3a8a3a', Math.cos(a) * 0.35, 1.6, Math.sin(a) * 0.35); l.rotation.y = -a + PI / 2; l.rotation.x = 0.5; } }),
  cafeTable: P((g, r) => { m(g, C(0.35, 0.35, 0.04, 14), '#f0f0f0', 0, 0.72, 0, 'shiny', true); m(g, C(0.03, 0.03, 0.72), '#1a1a1a', 0, 0.36, 0); m(g, C(0.03, 0.03, 2.2), '#ddd', 0, 1.1, 0); const u = m(g, new T.ConeGeometry(1.0, 0.45, 8), r() > 0.5 ? '#c02a3a' : '#2a6a3a', 0, 2.3, 0, 'plain', true); [-0.6, 0.6].forEach(x => { m(g, C(0.18, 0.18, 0.04, 10), '#1a1a1a', x, 0.45, 0.1); m(g, B(0.3, 0.4, 0.03), '#1a1a1a', x, 0.66, 0.26); }); m(g, C(0.04, 0.03, 0.08), '#f4f4f4', 0.1, 0.78, 0, 'shiny'); }),
  candelabra: P((g) => { m(g, C(0.18, 0.22, 0.05, 12), '#d4a017', 0, 0.03, 0, 'shiny'); m(g, C(0.03, 0.04, 1.4), '#d4a017', 0, 0.72, 0, 'shiny'); m(g, B(0.7, 0.04, 0.04), '#d4a017', 0, 1.4, 0, 'shiny'); [-0.33, 0, 0.33].forEach(x => { m(g, C(0.03, 0.03, 0.2), '#f4f0e0', x, 1.52, 0); m(g, new T.ConeGeometry(0.04, 0.1, 6), '#ffb030', x, 1.68, 0, 'glow'); }); }),
  chair: P((g, r) => { const c = '#5a3418'; m(g, B(0.45, 0.06, 0.45), '#8a1a2a', 0, 0.45, 0, 'shiny', true); m(g, B(0.45, 0.55, 0.05), c, 0, 0.75, -0.2, 'shiny', true); [-0.19, 0.19].forEach(x => [-0.19, 0.19].forEach(z => m(g, C(0.025, 0.025, 0.45), c, x, 0.22, z))); }),
  ropeCoil: P((g) => { for (let i = 0; i < 4; i++) m(g, new T.TorusGeometry(0.3 - i * 0.02, 0.05, 6, 16), '#c8a870', 0, 0.05 + i * 0.09, 0).rotation.x = PI / 2; }),
  anchor: P((g) => { const c = '#2a2a30'; m(g, B(0.1, 1.2, 0.1), c, 0, 0.7, 0, 'shiny', true); m(g, B(0.6, 0.08, 0.08), c, 0, 1.15, 0, 'shiny'); m(g, new T.TorusGeometry(0.1, 0.03, 6, 12), c, 0, 1.38, 0, 'shiny'); const a = m(g, new T.TorusGeometry(0.42, 0.06, 6, 16, PI), c, 0, 0.45, 0, 'shiny', true); a.rotation.z = PI; }),
  mooring: P((g) => { m(g, C(0.18, 0.2, 0.7, 12), '#2a2a2a', 0, 0.35, 0, 'shiny', true); m(g, C(0.26, 0.26, 0.1, 12), '#2a2a2a', 0, 0.72, 0, 'shiny'); m(g, new T.TorusGeometry(0.2, 0.04, 6, 12), '#c8a870', 0, 0.45, 0).rotation.x = PI / 2; }),
  lobsterPots: P((g, r) => { for (let i = 0; i < 2; i++) { m(g, C(0.3, 0.3, 0.6, 10, 1, true), '#a07a4a', i * 0.65 - 0.3, 0.3 + (r() > 0.6 ? 0.6 : 0) * i, 0, 'plain', true).rotation.z = PI / 2; } m(g, B(1.2, 0.04, 0.8), '#5a7a6a', 0, 0.02, 0.4).rotation.y = 0.3; }),
  lantern: P((g) => { m(g, C(0.1, 0.12, 0.05, 8), '#2a2a2a', 0, 0.03, 0); m(g, C(0.09, 0.09, 0.25, 8), '#ffd27a', 0, 0.18, 0, 'glow'); m(g, new T.ConeGeometry(0.13, 0.12, 8), '#2a2a2a', 0, 0.36, 0); }),
  coal: P((g, r) => { for (let i = 0; i < 9; i++) m(g, new T.DodecahedronGeometry(0.16 + r() * 0.08), '#1a1a1e', (r() - 0.5) * 0.9, 0.12 + (i > 5 ? 0.18 : 0), (r() - 0.5) * 0.6, 'shiny'); m(g, C(0.03, 0.03, 1.1), '#5a3a1a', 0.4, 0.55, 0.2).rotation.z = 0.5; m(g, B(0.25, 0.04, 0.3), '#555', 0.65, 0.12, 0.2, 'shiny').rotation.z = 0.5; }),
  gearPile: P((g, r) => { for (let i = 0; i < 3; i++) { const gr = gear(0.25 + r() * 0.2, '#b8862a'); gr.position.set((r() - 0.5) * 0.6, 0.05 + i * 0.07, (r() - 0.5) * 0.5); gr.rotation.x = -PI / 2; g.add(gr); } m(g, B(0.5, 0.3, 0.4), '#5a5a62', 0.3, 0.15, -0.2, 'shiny', true); }),
  iceCrystal: P((g, r) => { for (let i = 0; i < 4; i++) { const c = m(g, new T.ConeGeometry(0.12 + r() * 0.1, 0.8 + r() * 0.8, 5), '#bfe8ff', (r() - 0.5) * 0.5, 0.4, (r() - 0.5) * 0.4, 'shiny', true); c.rotation.set((r() - 0.5) * 0.6, r(), (r() - 0.5) * 0.6); } }),
  snowPile: P((g, r) => { for (let i = 0; i < 3; i++) m(g, S(0.45 + r() * 0.3, 10, 6, 0, PI * 2, 0, PI / 2), '#f6f9fc', (r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.4).scale.y = 0.5; }),
  rock: P((g, r) => { m(g, new T.DodecahedronGeometry(0.4 + r() * 0.3), r() > 0.5 ? '#8a7a6a' : '#9a8a70', 0, 0.25, 0, 'plain', true).scale.y = 0.6; if (r() > 0.5) m(g, new T.DodecahedronGeometry(0.22), '#7a6a5a', 0.45, 0.12, 0.1).scale.y = 0.7; }),
  bush: P((g, r) => { const c = X.pick(['#2a6a2a', '#3a7a2a', '#2a5a30']); for (let i = 0; i < 3; i++) m(g, S(0.35 + r() * 0.15, 10, 8), c, (i - 1) * 0.35, 0.35, (r() - 0.5) * 0.2, 'plain', true); if (r() > 0.5) for (let i = 0; i < 5; i++) m(g, S(0.06, 6, 4), '#e02a4a', (r() - 0.5) * 0.9, 0.4 + r() * 0.3, 0.28); }),
  spearRack: P((g) => { m(g, B(1.0, 0.08, 0.1), '#6a4a2a', 0, 0.5, 0); m(g, B(1.0, 0.08, 0.1), '#6a4a2a', 0, 1.3, 0); for (let i = 0; i < 4; i++) { m(g, C(0.02, 0.02, 1.8), '#7a5a3a', -0.36 + i * 0.24, 0.9, 0.05); m(g, new T.ConeGeometry(0.04, 0.18, 5), '#c8c8c8', -0.36 + i * 0.24, 1.88, 0.05, 'shiny'); } m(g, new T.CircleGeometry(0.3, 10), '#8a3a1a', 0, 0.9, 0.12).scale.y = 1.4; }),
  drum: P((g) => { m(g, C(0.25, 0.2, 0.55, 12), '#8a5a2a', 0, 0.28, 0, 'plain', true); m(g, C(0.26, 0.26, 0.02, 12), '#e8d8b0', 0, 0.56, 0); }),
  basket: P((g, r) => { m(g, C(0.3, 0.22, 0.35, 10), '#c8a060', 0, 0.18, 0, 'plain', true); for (let i = 0; i < 5; i++) m(g, S(0.08), X.pick(['#e03a2a', '#f0a020', '#8ac02a']), (r() - 0.5) * 0.3, 0.38, (r() - 0.5) * 0.3); }),
  boilerTank: P((g) => { m(g, C(0.45, 0.45, 1.6, 14), '#6a6a72', 0, 0.8, 0, 'shiny', true); m(g, S(0.45, 14, 8, 0, PI * 2, 0, PI / 2), '#6a6a72', 0, 1.6, 0, 'shiny'); [0.3, 1.0, 1.5].forEach(y => m(g, new T.TorusGeometry(0.46, 0.025, 4, 18), '#b8862a', 0, y, 0, 'shiny').rotation.x = PI / 2); m(g, C(0.12, 0.12, 0.04, 12), '#f0ece0', 0, 1.2, 0.45).rotation.x = PI / 2; m(g, B(0.01, 0.1, 0.01), '#c01a1a', 0.03, 1.22, 0.475).rotation.z = 0.6; }),
  hayBale: P((g) => { brick(g, 1.0, 0.5, 0.6, '#d8b860', 0, 0, 0); [-0.25, 0.25].forEach(x => m(g, B(0.03, 0.52, 0.62), '#8a6a3a', x, 0.25, 0)); }),
  cart: P((g, r) => { brick(g, 1.6, 0.4, 0.9, '#7a5a3a', 0, 0.45, 0); [-0.55, 0.55].forEach(x => { const w = m(g, C(0.45, 0.45, 0.06, 14), '#3a2a1a', x, 0.45, 0.48, 'plain', true); w.rotation.x = PI / 2; }); m(g, C(0.03, 0.03, 1.4), '#5a3a1a', 1.2, 0.6, 0).rotation.z = 1.3; if (r() > 0.4) for (let i = 0; i < 3; i++) brick(g, 0.45, 0.4, 0.45, '#9a6a3a', -0.5 + i * 0.5, 0.85, 0); })
};
function gear(r, color) {
  const sh = new T.Shape(); const n = 12;
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * PI * 2, rr = i % 2 ? r : r * 0.8; const a2 = a + PI / (n * 2); if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); sh.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); }
  const hole = new T.Path(); hole.absarc(0, 0, r * 0.25, 0, PI * 2, true); sh.holes.push(hole);
  return new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), X.mat(color, 'shiny'));
}

/* wall pieces: built facing +z, centred at the hang point, flat against z=0 */
const WALL = {
  window: P((g, r) => { m(g, B(1.0, 1.3, 0.06), '#3a2a20', 0, 0, 0); m(g, B(0.85, 1.15, 0.05), r() > 0.35 ? '#ffd890' : '#2a3448', 0, 0, 0.02, r() > 0.35 ? 'glow' : 'plain'); m(g, B(0.05, 1.15, 0.07), '#3a2a20', 0, 0, 0.04); m(g, B(0.85, 0.05, 0.07), '#3a2a20', 0, 0.05, 0.04); m(g, B(1.15, 0.08, 0.2), '#d8d0c0', 0, -0.68, 0.08); if (r() > 0.5) for (let i = 0; i < 4; i++) m(g, S(0.09, 6, 5), X.pick(['#e03a5a', '#f0d040', '#ffffff']), -0.38 + i * 0.25, -0.58, 0.14); }),
  poster: P((g, r) => { const c = X.pick(['#e8d8a8', '#f0e0c0', '#d8c8a0']); m(g, B(0.7, 0.95, 0.02), c, 0, 0, 0); m(g, B(0.56, 0.12, 0.01), X.pick(['#a01a1a', '#1a3a8a', '#1a1a1a']), 0, 0.3, 0.015); m(g, B(0.4, 0.4, 0.01), X.pick(['#6a3a2a', '#2a4a6a', '#3a5a2a']), 0, -0.05, 0.015); m(g, B(0.5, 0.05, 0.01), '#555', 0, -0.35, 0.015); }),
  sign: P((g, r) => { m(g, B(0.05, 0.05, 0.6), '#1a1a1a', 0, 0.35, 0.3); const c = X.pick(['#2a4a2a', '#5a1a1a', '#1a2a4a']); m(g, B(0.05, 0.5, 0.7), c, 0, 0, 0.45); m(g, B(0.06, 0.12, 0.45), '#d4a017', 0, 0.05, 0.45); }),
  painting: P((g, r) => { m(g, B(1.3, 1.0, 0.08), '#c8962a', 0, 0, 0, 'shiny'); m(g, B(1.08, 0.78, 0.04), X.pick(['#3a5a8a', '#8a3a2a', '#4a6a3a', '#6a4a7a', '#2a3a2a']), 0, 0, 0.04); m(g, S(0.18, 10, 8), X.pick(['#f0d8b0', '#e8c890']), r() * 0.4 - 0.2, 0.05, 0.07).scale.z = 0.2; m(g, B(1.08, 0.25, 0.01), X.pick(['#5a7a3a', '#3a5a7a']), 0, -0.26, 0.065); }),
  sconce: P((g) => { m(g, B(0.15, 0.35, 0.06), '#c8962a', 0, 0, 0, 'shiny'); m(g, C(0.03, 0.03, 0.25), '#c8962a', 0, 0.05, 0.12, 'shiny').rotation.x = PI / 2; m(g, C(0.08, 0.14, 0.18, 10, 1, true), '#ffe8b0', 0, 0.2, 0.22, 'glow'); }),
  shelf: P((g, r) => { m(g, B(1.4, 0.06, 0.3), '#5a3418', 0, 0, 0.15); for (let i = 0; i < 6; i++) m(g, B(0.1 + r() * 0.06, 0.28 + r() * 0.1, 0.22), X.pick(['#7a1a1a', '#1a3a6a', '#2a5a2a', '#6a4a1a', '#3a2a4a']), -0.55 + i * 0.2, 0.17, 0.14); }),
  bookcase: P((g, r) => { m(g, B(1.5, 2.4, 0.4), '#4a2a14', 0, 0, 0.2, 'plain', true); for (let s = 0; s < 4; s++) { m(g, B(1.36, 0.05, 0.36), '#3a2010', 0, -0.95 + s * 0.6, 0.24); for (let i = 0; i < 9; i++) m(g, B(0.11 + r() * 0.04, 0.38 + r() * 0.12, 0.3), X.pick(['#7a1a1a', '#1a3a6a', '#2a5a2a', '#6a4a1a', '#3a2a4a', '#8a6a2a']), -0.58 + i * 0.145, -0.72 + s * 0.6, 0.26); } }),
  ivy: P((g, r) => { for (let i = 0; i < 26; i++) m(g, S(0.13 + r() * 0.08, 6, 4), X.pick(['#2a6a2a', '#3a7a2a', '#245a24']), (r() - 0.5) * 1.6, (r() - 0.3) * 2.4 - i * 0.04, 0.04).scale.z = 0.4; }),
  hiero: P((g, r) => { m(g, B(1.2, 1.6, 0.05), '#c8b888', 0, 0, 0); m(g, S(0.2, 10, 8), '#1a4a8a', 0, 0.45, 0.03).scale.set(1.4, 0.6, 0.2); m(g, B(0.25, 0.7, 0.02), '#c84a2a', -0.25, -0.2, 0.035); m(g, C(0.12, 0.12, 0.02, 10), '#e8b030', 0.3, -0.15, 0.035).rotation.x = PI / 2; m(g, B(1.3, 0.08, 0.08), '#e8b030', 0, 0.84, 0.03, 'shiny'); }),
  torch: P((g) => { m(g, B(0.12, 0.3, 0.06), '#3a2a1a', 0, -0.1, 0); m(g, C(0.05, 0.07, 0.5), '#5a3a1a', 0, 0.1, 0.12).rotation.x = 0.4; m(g, new T.ConeGeometry(0.12, 0.35, 6), '#ff9a20', 0, 0.45, 0.22, 'add'); m(g, S(0.08), '#ffe080', 0, 0.38, 0.22, 'glow'); }),
  pipes: P((g, r) => { for (let i = 0; i < 3; i++) m(g, C(0.07, 0.07, 2.6), X.pick(['#6a6a72', '#8a5a2a', '#5a5a5a']), -0.35 + i * 0.3, 0, 0.12, 'shiny'); m(g, C(0.12, 0.12, 0.05, 14), '#f0ece0', 0.6, 0.3, 0.1).rotation.x = PI / 2; m(g, new T.TorusGeometry(0.12, 0.02, 4, 14), '#b8862a', 0.6, 0.3, 0.12, 'shiny'); m(g, new T.TorusGeometry(0.14, 0.03, 4, 10), '#c01a1a', -0.05, -0.3, 0.2, 'shiny'); }),
  gear: P((g, r) => { const a = gear(0.45, '#b8862a'); a.position.z = 0.02; g.add(a); const b = gear(0.28, '#8a6a3a'); b.position.set(0.62, 0.35, 0.05); g.add(b); g.userData.spin = [a, b]; }),
  lifebuoy: P((g) => { const t = m(g, new T.TorusGeometry(0.32, 0.09, 8, 16), '#f4f4f4', 0, 0, 0.1, 'shiny'); for (let i = 0; i < 4; i++) { const s = m(g, new T.TorusGeometry(0.32, 0.095, 8, 3, 0.45), '#d02a2a', 0, 0, 0.1, 'shiny'); s.rotation.z = i * PI / 2; } m(g, C(0.03, 0.03, 0.1), '#555', 0, 0.42, 0.05).rotation.x = PI / 2; }),
  banner: P((g, r) => { const c = X.pick(['#8a1a2a', '#1a3a6a', '#2a2a2a']); m(g, B(0.9, 1.8, 0.04), c, 0, -0.2, 0.05); m(g, C(0.03, 0.03, 1.1), '#d4a017', 0, 0.72, 0.08, 'shiny').rotation.z = PI / 2; m(g, new T.CircleGeometry(0.22, 12), '#d4a017', 0, 0, 0.08, 'shiny'); m(g, new T.ConeGeometry(0.45, 0.4, 3), c, 0, -1.25, 0.05).rotation.z = PI; }),
  icicles: P((g, r) => { for (let i = 0; i < 7; i++) m(g, new T.ConeGeometry(0.06 + r() * 0.05, 0.4 + r() * 0.6, 5), '#d8f2ff', -0.8 + i * 0.27, -0.3, 0.08, 'shiny').rotation.x = PI; m(g, B(1.9, 0.1, 0.2), '#f6f9fc', 0, 0.02, 0.1); }),
  shield: P((g, r) => { m(g, C(0.4, 0.4, 0.06, 12), X.pick(['#8a1a1a', '#1a3a6a']), 0, 0, 0.05, 'shiny').rotation.x = PI / 2; m(g, C(0.1, 0.1, 0.08, 10), '#d4a017', 0, 0, 0.08, 'shiny').rotation.x = PI / 2; [-1, 1].forEach(s => m(g, B(0.05, 1.3, 0.04), '#9a9aa2', s * 0.3, 0, 0.02, 'shiny').rotation.z = s * 0.7); }),
  mask: P((g, r) => { const c = X.pick(['#f0d040', '#d02a2a', '#2a5ad0', '#f4f4f4']); m(g, S(0.22, 12, 10, 0, PI * 2, 0, PI / 2), c, 0, 0, 0.02, 'shiny').rotation.x = PI / 2; m(g, B(0.08, 0.04, 0.02), '#111', -0.08, 0.05, 0.21); m(g, B(0.08, 0.04, 0.02), '#111', 0.08, 0.05, 0.21); for (let i = 0; i < 3; i++) m(g, new T.ConeGeometry(0.03, 0.3, 4), X.pick(['#d02a2a', '#f0d040', '#2a9a3a']), -0.1 + i * 0.1, 0.32, 0.02); })
};

/* floor bits: flat details on the ground */
function decal(W, kind, x, y, z, r) {
  if (kind === 'puddle') { const d = new T.Mesh(new T.CircleGeometry(0.5 + r() * 0.6, 14), new T.MeshPhongMaterial({ color: 0x5a6a80, transparent: true, opacity: 0.55, shininess: 120, specular: 0xffffff })); d.rotation.x = -PI / 2; d.scale.y = 0.6; d.position.set(x, y + 0.02, z); W.root.add(d); }
  else if (kind === 'leaves') { for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.CircleGeometry(0.09, 5), X.mat(X.pick(['#c86a2a', '#d8a030', '#8a4a1a', '#5a7a2a']), 'plain')); l.rotation.set(-PI / 2, 0, r() * 6); l.position.set(x + (r() - 0.5) * 1.2, y + 0.02, z + (r() - 0.5) * 1.2); W.root.add(l); } }
  else if (kind === 'papers') { for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.PlaneGeometry(0.22, 0.3), X.mat('#f0ece0', 'plain')); l.rotation.set(-PI / 2, 0, r() * 6); l.position.set(x + (r() - 0.5), y + 0.02, z + (r() - 0.5)); W.root.add(l); } }
  else if (kind === 'straw') { for (let i = 0; i < 14; i++) { const l = new T.Mesh(new T.BoxGeometry(0.3, 0.01, 0.02), X.mat('#e0c070', 'plain')); l.rotation.y = r() * 6; l.position.set(x + (r() - 0.5) * 0.9, y + 0.02, z + (r() - 0.5) * 0.9); W.root.add(l); } }
  else if (kind === 'oil') { const d = new T.Mesh(new T.CircleGeometry(0.4 + r() * 0.4, 12), new T.MeshPhongMaterial({ color: 0x111116, transparent: true, opacity: 0.6, shininess: 100 })); d.rotation.x = -PI / 2; d.position.set(x, y + 0.02, z); W.root.add(d); }
  else if (kind === 'snowdrift') { const d = new T.Mesh(new T.SphereGeometry(0.6 + r() * 0.5, 10, 6, 0, PI * 2, 0, PI / 2), X.mat('#f8fbff', 'plain')); d.scale.y = 0.18; d.position.set(x, y, z); W.root.add(d); }
  else if (kind === 'flowers') { for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.SphereGeometry(0.06, 6, 4), X.mat(X.pick(['#ffffff', '#f0d040', '#e05a8a', '#a05ad0']), 'plain')); f.position.set(x + (r() - 0.5) * 1.2, y + 0.08, z + (r() - 0.5) * 1.2); W.root.add(f); } }
}

/* ---------------- themes ---------------- */
const THEMES = {
  club:      { props: ['armchair', 'sideTable', 'globe', 'fern', 'clock', 'armchair', 'sideTable'], wall: ['painting', 'sconce', 'bookcase', 'painting', 'shelf'] },
  colonial:  { props: ['armchair', 'fern', 'sideTable', 'palmPot', 'spearRack', 'drum'], wall: ['painting', 'sconce', 'shield', 'mask'] },
  savanna:   { props: ['rock', 'bush', 'drum', 'basket', 'hayBale', 'rock', 'cart'], wall: ['mask', 'shield'], decal: 'straw' },
  street:    { props: ['barrels', 'crate', 'postbox', 'bench', 'newsStand', 'sacks', 'flowerCart', 'cart'], wall: ['window', 'poster', 'sign', 'window', 'poster'], decal: 'puddle' },
  courtyard: { props: ['planter', 'bench', 'fern', 'barrels', 'urn'], wall: ['ivy', 'window', 'ivy'], decal: 'leaves' },
  museum:    { props: ['pedestalBust', 'ropeStand', 'pedestalBust', 'fern'], wall: ['painting', 'painting', 'sconce'] },
  egypt:     { props: ['urn', 'catStatue', 'obelisk', 'palmPot', 'urn', 'basket'], wall: ['hiero', 'torch', 'hiero'], decal: 'straw' },
  mansion:   { props: ['pedestalBust', 'candelabra', 'fern', 'clock', 'chair', 'urn'], wall: ['painting', 'sconce', 'painting', 'banner'] },
  library:   { props: ['globe', 'armchair', 'sideTable', 'chair'], wall: ['bookcase', 'bookcase', 'sconce'], decal: 'papers' },
  ballroom:  { props: ['candelabra', 'chair', 'urn', 'fern', 'chair'], wall: ['painting', 'sconce', 'banner'] },
  garden:    { props: ['bush', 'planter', 'urn', 'bench', 'bush'], wall: ['ivy'], decal: 'flowers' },
  paris:     { props: ['cafeTable', 'flowerCart', 'barrels', 'bench', 'planter', 'cafeTable', 'crate'], wall: ['window', 'sign', 'poster', 'window', 'ivy'], decal: 'leaves' },
  nautilus:  { props: ['globe', 'sideTable', 'armchair', 'boilerTank'], wall: ['pipes', 'gear', 'shelf', 'sconce'] },
  engine:    { props: ['boilerTank', 'coal', 'gearPile', 'barrels'], wall: ['pipes', 'gear', 'pipes'], decal: 'oil' },
  docks:     { props: ['crate', 'barrels', 'ropeCoil', 'mooring', 'lobsterPots', 'anchor', 'sacks', 'lantern'], wall: ['lifebuoy', 'mask', 'window', 'banner'] },
  deck:      { props: ['ropeCoil', 'barrels', 'crate', 'anchor', 'lantern', 'mooring'], wall: ['lifebuoy', 'pipes'] },
  ice:       { props: ['iceCrystal', 'snowPile', 'rock', 'crate', 'iceCrystal'], wall: ['icicles', 'banner'], decal: 'snowdrift' },
  fortress:  { props: ['crate', 'barrels', 'gearPile', 'lantern', 'sacks'], wall: ['banner', 'shield', 'torch', 'icicles'] },
  furnace:   { props: ['coal', 'boilerTank', 'gearPile', 'barrels'], wall: ['pipes', 'gear', 'torch'], decal: 'oil' },
  factory:   { props: ['gearPile', 'crate', 'boilerTank', 'barrels', 'coal'], wall: ['pipes', 'gear', 'banner'], decal: 'oil' }
};
// [zTop, zBottom, theme, floor surface, wall surface]
const ZONES = {
  0: [[303, 284, 'colonial', 'plank', 'panel'], [284, 240, 'savanna', 'sand'], [5, -18, 'club', 'carpet', 'paper'], [-18, -57, 'street', 'cobble', 'ashlar'],
      [-57, -86, 'courtyard', 'cobble', 'ashlar'], [-86, -110.5, 'museum', 'tile', 'paper'], [-110.5, -150, 'egypt', 'sand', 'hiero']],
  1: [[303, 286, 'street', 'cobble', 'ashlar'], [286, 255, 'garden', 'grass'], [5, -26, 'mansion', 'tile', 'paper'], [-26, -50, 'mansion', 'plank', 'paper'],
      [-50, -70.5, 'library', 'plank', 'panel'], [-70.5, -111, 'ballroom', 'checker', 'paper'], [602, 556, 'mansion', 'tile', 'paper']],
  2: [[303, 245, 'paris', 'cobble', 'ashlar'], [5, -21, 'paris', 'cobble', 'ashlar'], [-21, -72, 'paris', 'slate'], [-72, -96, 'paris', 'cobble', 'ashlar'], [-96.5, -130, 'paris', 'cobble', 'ashlar']],
  3: [[303, 286, 'nautilus', 'carpet', 'plate'], [286, 267, 'nautilus', 'plank', 'panel'], [267, 240, 'engine', 'grate', 'plate'],
      [5, -26, 'docks', 'plank', 'ashlar'], [-26, -76, 'docks', 'plank', 'ashlar'], [-76, -128, 'deck', 'metal', 'plate']],
  4: [[303, 245, 'ice', 'snow', 'icewall'], [5, -48, 'ice', 'snow', 'icewall'], [-48, -66.5, 'fortress', 'tile', 'ashlar'], [-66.5, -88, 'furnace', 'grate', 'plate'],
      [-88, -104.5, 'factory', 'metal', 'plate'], [-104.5, -154, 'factory', 'metal', 'plate'], [602, 560, 'mansion', 'carpet', 'paper']]
};

/* ---------------- placement ---------------- */
function keepouts(W) {
  const pts = [];
  const add = (p, r) => { if (p && p.x !== undefined) pts.push([p.x, p.z, r]); };
  const grab = e => e && (e.pos || (e.g && e.g.position) || (e.mesh && e.mesh.position) || (e.group && e.group.position) || (e.root && e.root.position) || (e.f && e.f.root && e.f.root.position));
  ['breakables', 'doors', 'targets', 'rings', 'levers', 'eyes', 'builds', 'artifacts', 'hearts', 'enemies', 'pads', 'cracks', 'flames', 'arenas'].forEach(k => (W[k] || []).forEach(e => add(grab(e), 1.8)));
  (W.scenes || []).forEach(s => { if (s.pad) pts.push([s.pad[0], s.pad[1], 2.2]); if (s.to) pts.push([s.to[0], s.to[2], 2]); });
  Object.values(W.npcs || {}).forEach(n => add(grab(n), 1.6));
  if (W.exit) add(grab(W.exit), 2.5);
  (W.checkpoints || []).forEach(c => pts.push([c.x || 0, c.z, 1.2]));
  return pts;
}
function solidAt(W, x, y, z) { for (const s of W.solids) if (s.on && x > s.min.x && x < s.max.x && z > s.min.z && z < s.max.z && y > s.min.y && y < s.max.y) return s; return null; }
// a solid tall enough to hang something on, and the y of its top
function wallAt(W, x, y, z) { const s = solidAt(W, x, y, z); return s ? s.max.y : -Infinity; }

function retexture(W, z1, z2, floor, wall) {
  const zA = Math.min(z1, z2), zB = Math.max(z1, z2);
  W.root.children.forEach(mesh => {
    const b = mesh.userData && mesh.userData.box; if (!b || !Array.isArray(mesh.material)) return;
    if (b.z < zA || b.z > zB) return;
    if (b.o && (b.o.kind === 'crack')) return;
    if (floor && b.w >= 3 && b.d >= 3 && b.h <= 1.6) { mesh.material = mesh.material.slice(); mesh.material[2] = surface(floor === 'checker' ? '#ffffff' : b.color, floor); }
    else if (wall && b.h >= 2.5 && (b.w <= 1.6 || b.d <= 1.6) && Math.max(b.w, b.d) >= 3) {
      mesh.material = mesh.material.slice(); const s = surface(b.color, wall); [0, 1, 4, 5].forEach(i => { mesh.material[i] = s; });
    }
  });
}

function dress(W, level, zone, zi) {
  const [z1, z2, theme, floor, wallKind] = zone, th = THEMES[theme];
  const r = seeded(level * 7919 + zi * 131 + 7);
  retexture(W, z1, z2, floor, wallKind);
  const keep = keepouts(W), placed = [];
  const free = (x, z, rad) => keep.every(k => (k[0] - x) ** 2 + (k[1] - z) ** 2 > (k[2] + rad) ** 2) && placed.every(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 > 1.6 * 1.6);
  const hi = Math.max(z1, z2) - 1.5, lo = Math.min(z1, z2) + 1.5;
  let pi = Math.floor(r() * 10), wi = Math.floor(r() * 10);
  for (let z = hi; z > lo; z -= 2.6 + r() * 1.4) {
    const gy = W.groundAt(0, z, 30); if (gy === -Infinity) continue;
    [-1, 1].forEach(side => {
      // walk outwards to the wall; stop at an open edge
      let wx = null;
      for (let d = 1; d < 15; d += 0.25) {
        const x = d * side;
        if (W.groundAt(x, z, gy + 0.4) < gy - 0.3) break; // ground ends: an edge to fall off, leave it clear
        if (solidAt(W, x, gy + 1.0, z)) { wx = d; break; }
      }
      if (wx === null || wx < 2.5) return;
      // a prop on the floor beside the wall
      const px = (wx - 0.75) * side;
      if (r() < 0.8 && free(px, z, 0.6) && !solidAt(W, px, gy + 0.5, z) && Math.abs(W.groundAt(px, z, gy + 0.4) - gy) < 0.2) {
        const name = th.props[pi++ % th.props.length];
        PROPS[name](W, px, gy, z, side > 0 ? -PI / 2 : PI / 2, r); placed.push([px, z]);
      }
      // something on the wall, if the wall is tall enough
      const top = wallAt(W, wx * side + side * 0.1, gy + 1.0, z);
      if (th.wall && top >= gy + 3 && r() < 0.75) {
        const name = th.wall[wi++ % th.wall.length];
        const hy = name === 'bookcase' ? gy + 1.2 : name === 'icicles' ? Math.min(top - 0.1, gy + 3.2) : Math.min(gy + 2.3, top - 0.8);
        const w = WALL[name](W, (wx - 0.02) * side, hy, z + (r() - 0.5) * 0.6, side > 0 ? -PI / 2 : PI / 2, r);
        if (w.userData.spin) W.updaters.push(dt => { w.userData.spin[0].rotation.z += dt * 0.6; w.userData.spin[1].rotation.z -= dt * 1.0; });
      }
    });
    // a few flat bits on the floor near the middle
    if (th.decal && r() < 0.35) {
      const dx = (r() - 0.5) * 8;
      if (Math.abs(W.groundAt(dx, z, gy + 0.4) - gy) < 0.1 && free(dx, z, 0.3)) decal(W, th.decal, dx, gy, z, r);
    }
  }
}

// run after every other part of each level has been built (load this file last)
X.LEVELS.forEach((lv, i) => {
  const old = lv.build;
  lv.build = (W, G) => {
    const cfg = old(W, G) || {};
    try { (ZONES[i] || []).forEach((z, zi) => dress(W, i, z, zi)); } catch (e) { console.warn('props', e); }
    return cfg;
  };
});
X.PROPS = PROPS; X.WALLPROPS = WALL; X.surface = surface; X.ZONES = ZONES;
})(window.XB);
