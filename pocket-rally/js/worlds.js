/* Pocket Rally worlds. Each world dresses the same track pieces in its own place:
   the bed surfaces, the obstacle models, the bouncy things, the sprayers and the scenery.
   game.js calls window.makeWorlds(K) with its three.js helpers. */
window.makeWorlds = function (K) {
  'use strict';
  const { THREE, M, canvasTex, specks, rnd, TAU, GY, TEX, MAT } = K;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function mesh(g, geo, mat, x, y, z, rx, ry, rz) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; }
  const once = f => { let v; return () => v || (v = f()); };
  const SPH = (r, a, b) => new THREE.SphereGeometry(r, a || 16, b || 12);
  const CYL = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 16);
  const BOX = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const tint = (m) => { m.userData.tint = true; return m; };

  /* ---------- extra textures, made the first time a world needs them ---------- */
  const T = {
    marble: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#f2f0ec'; g.fillRect(0, 0, s, s); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(120,120,130,${0.15 + Math.random() * 0.25})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * s, y = 0; g.moveTo(x, y); while (y < s) { x += (Math.random() - 0.5) * 40; y += 20 + Math.random() * 30; g.lineTo(x, y); } g.stroke(); } specks(g, s, 200, ['rgba(150,150,160,.25)'], 0.5, 1.5); })),
    butcher: once(() => canvasTex(256, (g, s) => { for (let x = 0; x < s; x += 32) { const l = 55 + Math.random() * 20; g.fillStyle = `hsl(30,45%,${l}%)`; g.fillRect(x, 0, 32, s); for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(90,50,20,${Math.random() * 0.12})`; g.fillRect(x, y, 32, 1); } g.fillStyle = 'rgba(60,30,10,.35)'; g.fillRect(x, 0, 2, s); } })),
    board: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#dcb383'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 2) { g.fillStyle = `rgba(120,70,30,${Math.random() * 0.12})`; g.fillRect(0, y, s, 1); } g.strokeStyle = 'rgba(120,70,30,.4)'; g.lineWidth = 4; g.strokeRect(10, 10, s - 20, s - 20); })),
    baguette: once(() => canvasTex(128, (g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); gr.addColorStop(0, '#b8742e'); gr.addColorStop(0.5, '#e0a35a'); gr.addColorStop(1, '#b8742e'); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.strokeStyle = '#f3d6a0'; g.lineWidth = 7; for (let y = 10; y < s; y += 42) { g.beginPath(); g.moveTo(s * 0.3, y); g.lineTo(s * 0.7, y + 22); g.stroke(); } specks(g, s, 80, ['rgba(120,60,20,.3)'], 0.5, 1.5); })),
    checker: once(() => canvasTex(128, (g, s) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#2c2c34' : '#f2efe6'; g.fillRect(x * 32, y * 32, 32, 32); } })),
    subway: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#cfd6d6'; g.fillRect(0, 0, s, s); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { g.fillStyle = '#fbfbf8'; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } })),
    syrup: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#b5620e'; g.fillRect(0, 0, s, s); specks(g, s, 30, ['#cf7a1c', '#8a4708'], 6, 16); specks(g, s, 25, ['rgba(255,240,200,.35)'], 1, 4); })),
    tile: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#b8c4c8'; g.fillRect(0, 0, s, s); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#f6fafb'; g.fillRect(x * 32 + 1.5, y * 32 + 1.5, 29, 29); } })),
    blueTile: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#5e98b8'; g.fillRect(0, 0, s, s); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(200,${50 + Math.random() * 10}%,${66 + Math.random() * 6}%)`; g.fillRect(x * 32 + 1.5, y * 32 + 1.5, 29, 29); } })),
    towel: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#3fb7b0'; g.fillRect(0, 0, s, s); specks(g, s, 900, ['#4fc9c2', '#2fa39c', '#5ad3cc'], 0.5, 1.6); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, s * 0.8, s, 8); })),
    shelf: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#e9f4f6'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(160,200,210,.5)'; for (let x = 0; x < s; x += 16) g.fillRect(x, 0, 3, s); })),
    chrome: once(() => canvasTex(64, (g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); ['#8a9296', '#eef3f5', '#9aa3a7', '#d8dee0', '#7f878b'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, s, s); })),
    suds: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#e6f3fb'; g.fillRect(0, 0, s, s); for (let i = 0; i < 70; i++) { const x = Math.random() * s, y = Math.random() * s, r = 3 + Math.random() * 10; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,200,230,.6)'; g.stroke(); } })),
    sponge: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#f6d23a'; g.fillRect(0, 0, s, s); specks(g, s, 140, ['#d9b11e', '#e8c22c'], 1.5, 4); })),
    pages: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(150,130,100,${0.15 + Math.random() * 0.2})`; g.fillRect(0, y, s, 1); } })),
    cover: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s); specks(g, s, 400, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.2)'], 0.5, 1.5); g.strokeStyle = 'rgba(255,230,150,.7)'; g.lineWidth = 3; g.strokeRect(14, 14, s - 28, s - 28); })),
    ruler: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#f2d98a'; g.fillRect(0, 0, s, s); g.fillStyle = '#4a3a1a'; for (let y = 0; y < s; y += 8) { const l = y % 64 === 0 ? 50 : y % 32 === 0 ? 34 : 18; g.fillRect(0, y, l, 2); g.fillRect(s - l, y, l, 2); } g.font = 'bold 22px sans-serif'; for (let y = 0, n = 1; y < s; y += 64, n++) g.fillText(n, 56, y + 8); })),
    pencil: once(() => canvasTex(128, (g, s) => { for (let x = 0; x < s; x += 21) { g.fillStyle = x % 42 ? '#f7c51e' : '#e9b310'; g.fillRect(x, 0, 21, s); } g.fillStyle = 'rgba(40,30,0,.6)'; g.font = 'bold 18px sans-serif'; g.save(); g.translate(s * 0.55, 20); g.rotate(Math.PI / 2); g.fillText('HB  2', 0, 0); g.restore(); })),
    carpet: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#5b7fd1'; g.fillRect(0, 0, s, s); specks(g, s, 3000, ['#5276c6', '#6a8ddb', '#4b6dbd'], 0.5, 1.4); })),
    wallpaper: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#fbe9c6'; g.fillRect(0, 0, s, s); g.fillStyle = '#f5b9c8'; for (let x = 0; x < s; x += 64) g.fillRect(x, 0, 10, s); g.fillStyle = '#ffcf33'; g.font = '30px sans-serif'; for (let y = 30; y < s; y += 64) for (let x = 20; x < s; x += 64) g.fillText('★', x + ((y / 64) % 2) * 20, y); })),
    slime: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#5fe03a'; g.fillRect(0, 0, s, s); specks(g, s, 40, ['#7cf55a', '#45c225'], 4, 14); specks(g, s, 20, ['rgba(255,255,255,.5)'], 1, 3); })),
    plate: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#9aa0a4'; g.fillRect(0, 0, s, s); g.fillStyle = '#c4c9cc'; for (let y = 0; y < s; y += 16) for (let x = 0; x < s; x += 16) { g.save(); g.translate(x + 8 + ((y / 16) % 2) * 0, y + 8); g.rotate(((x + y) / 16) % 2 ? 0.7 : -0.7); g.fillRect(-6, -1.5, 12, 3); g.restore(); } })),
    plywood: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#d9b477'; g.fillRect(0, 0, s, s); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(150,100,40,${0.1 + Math.random() * 0.2})`; g.lineWidth = 2 + Math.random() * 4; g.beginPath(); g.ellipse(Math.random() * s, Math.random() * s, 40 + Math.random() * 60, 8 + Math.random() * 10, 0, 0, TAU); g.stroke(); } })),
    lumber: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#e2c38e'; g.fillRect(0, 0, s, s); for (let x = 0; x < s; x += 3) { g.fillStyle = `rgba(140,90,40,${Math.random() * 0.15})`; g.fillRect(x, 0, 1, s); } g.fillStyle = 'rgba(30,60,140,.6)'; g.font = 'bold 20px sans-serif'; g.save(); g.translate(s * 0.4, 30); g.rotate(Math.PI / 2); g.fillText('2x4  KD', 0, 0); g.restore(); })),
    copper: once(() => canvasTex(64, (g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); ['#8a4a22', '#f0a070', '#b0622e', '#e08f5c', '#7a3e1a'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, s, s); })),
    concrete: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#a7a39c'; g.fillRect(0, 0, s, s); specks(g, s, 1500, ['#9b968f', '#b3afa8', '#8f8a84'], 0.5, 2); g.strokeStyle = 'rgba(60,60,60,.3)'; g.lineWidth = 2; g.strokeRect(0, 0, s, s); })),
    pegboard: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#b98a5a'; g.fillRect(0, 0, s, s); g.fillStyle = '#5a3e22'; for (let y = 8; y < s; y += 16) for (let x = 8; x < s; x += 16) { g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); } })),
    oil: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#121214'; g.fillRect(0, 0, s, s); const gr = g.createRadialGradient(s * 0.4, s * 0.4, 5, s * 0.4, s * 0.4, s * 0.6); gr.addColorStop(0, 'rgba(120,60,200,.35)'); gr.addColorStop(0.4, 'rgba(40,160,160,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); })),
    sand: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#e8cf95'; g.fillRect(0, 0, s, s); specks(g, s, 2000, ['#dcc183', '#f0dba6', '#cfb378', '#fff0c4'], 0.5, 1.6); })),
    painted: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#e8483c'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < s; x += 32) g.fillRect(x, 0, 2, s); specks(g, s, 60, ['rgba(255,255,255,.15)'], 0.5, 2); })),
    bluewood: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#3d7fd6'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 2) { g.fillStyle = `rgba(0,30,80,${Math.random() * 0.12})`; g.fillRect(0, y, s, 1); } })),
    rail: once(() => canvasTex(64, (g, s) => { g.fillStyle = '#e2312a'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(s * 0.4, 0, 8, s); })),
    puddle: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#5aa8e0'; g.fillRect(0, 0, s, s); specks(g, s, 30, ['#7fc4f0', '#4a96d0'], 4, 12); specks(g, s, 20, ['rgba(255,255,255,.6)'], 1, 3); })),
    label: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#e94e3c'; g.fillRect(0, 0, s, s); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(s / 2, s / 2, 70, 0, TAU); g.fill(); g.fillStyle = '#7a2a12'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('CRUNCH', s / 2, s / 2 + 15); g.fillStyle = '#fff'; g.fillRect(0, s - 40, s, 18); })),
    jungleDirt: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#6b4a2e'; g.fillRect(0, 0, s, s); specks(g, s, 700, ['#5e4028', '#7a5636', '#4f3520', '#86603c'], 1.5, 5); specks(g, s, 40, ['#3f6a2a', '#4f7f30'], 2, 6); g.strokeStyle = 'rgba(40,25,10,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(s / 2, 0); for (let y = 0; y < s; y += 16) g.lineTo(s / 2 + (Math.random() - 0.5) * 20, y); g.stroke(); })),
    moss: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#4f7d2a'; g.fillRect(0, 0, s, s); specks(g, s, 2500, ['#5e9032', '#3f6a22', '#6fa03c', '#46752a'], 0.8, 2.5); })),
    rootWall: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#5a3c24'; g.fillRect(0, 0, s, s); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${150 + Math.random() * 50},${110 + Math.random() * 40},70,${0.4 + Math.random() * 0.4})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); let x = Math.random() * s, y = 0; g.moveTo(x, y); while (y < s) { x += (Math.random() - 0.5) * 14; y += 10; g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#4f7d2a'; g.fillRect(0, 0, s, 18); specks(g, s, 80, ['#5e9032'], 2, 6); })),
    bamboo: once(() => canvasTex(128, (g, s) => { const gr = g.createLinearGradient(0, 0, s, 0); ['#5f8a2a', '#9cc94a', '#7aa83a', '#b3d96a', '#5f8a2a'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, s, s); g.fillStyle = '#4a3a1a'; g.fillRect(0, s - 10, s, 6); g.fillStyle = 'rgba(255,255,220,.5)'; g.fillRect(0, s - 4, s, 3); })),
    stream: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#3f6f7a'; g.fillRect(0, 0, s, s); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(220,245,255,${0.15 + Math.random() * 0.35})`; g.lineWidth = 1 + Math.random() * 2; const x = Math.random() * s, y = Math.random() * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 10, x, y + 22); g.stroke(); } })),
    earth: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#9a7048'; g.fillRect(0, 0, s, s); specks(g, s, 900, ['#916842', '#a5794f', '#8a613c'], 1, 4); })),
    heartwood: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#c9925a'; g.fillRect(0, 0, s, s); for (let r = 6; r < s; r += 8 + Math.random() * 6) { g.strokeStyle = `rgba(110,60,25,${0.2 + Math.random() * 0.25})`; g.lineWidth = 2; g.beginPath(); g.arc(s / 2, s * 1.4, r + s * 0.8, 0, TAU); g.stroke(); } })),
    bark: once(() => canvasTex(256, (g, s) => { g.fillStyle = '#6a4428'; g.fillRect(0, 0, s, s); for (let x = 0; x < s; x += 6 + Math.random() * 8) { g.fillStyle = `rgba(${60 + Math.random() * 40},${35 + Math.random() * 25},15,.7)`; g.fillRect(x, 0, 2 + Math.random() * 3, s); } specks(g, s, 60, ['#4f7d2a', '#8a603a'], 1, 4); })),
    root: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#7a5232'; g.fillRect(0, 0, s, s); for (let x = 0; x < s; x += 5) { g.fillStyle = `rgba(50,30,10,${Math.random() * 0.4})`; g.fillRect(x, 0, 2, s); } })),
    sap: once(() => canvasTex(128, (g, s) => { g.fillStyle = '#d68a1a'; g.fillRect(0, 0, s, s); specks(g, s, 30, ['#f0a830', '#b06a10'], 5, 14); specks(g, s, 20, ['rgba(255,255,220,.5)'], 1, 3); })),
    letters: once(() => canvasTex(256, (g, s) => { const L = 'ABCDEFGHIJKLMNOP', cols = ['#e94e3c', '#3d7fd6', '#4fb84a', '#f3b81f']; for (let i = 0; i < 16; i++) { const x = (i % 4) * 64, y = Math.floor(i / 4) * 64; g.fillStyle = '#f7ead0'; g.fillRect(x, y, 64, 64); g.strokeStyle = cols[i % 4]; g.lineWidth = 6; g.strokeRect(x + 5, y + 5, 54, 54); g.fillStyle = cols[(i + 1) % 4]; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText(L[i], x + 32, y + 46); } }))
  };

  /* ---------- shared bits ---------- */
  const mats = {};
  const mat = (k, f) => mats[k] || (mats[k] = f());
  function sprayerPole(color, headColor) {
    const g = new THREE.Group();
    mesh(g, CYL(0.12, 0.12, 2.6, 8), MAT.metal, 0, 0.3, 0);
    const head = mesh(g, CYL(0.3, 0.22, 0.4, 10), M(headColor), 0, 1.7, 0);
    return { obj: g, head };
  }
  function roomBox(c, wallTex, wallRep, wallColor) {
    const { G, b } = c, x0 = b.minX - 60, x1 = b.maxX + 60, z0 = b.minZ - 60, z1 = b.maxZ + 60, H = 160;
    const walls = [[x0, (z0 + z1) / 2, Math.PI / 2, z1 - z0], [x1, (z0 + z1) / 2, -Math.PI / 2, z1 - z0], [(x0 + x1) / 2, z0, 0, x1 - x0], [(x0 + x1) / 2, z1, Math.PI, x1 - x0]];
    walls.forEach(([x, z, ry, w]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), c.temp(wallTex, w / wallRep, H / wallRep, wallColor ? { color: wallColor } : null)); m.position.set(x, GY + H / 2, z); m.rotation.y = ry; G.add(m); });
    return { x0, x1, z0, z1, H };
  }
  // drop props in a ring of spots around the track
  function scatter(c, protos, minD, maxD, sx, sz, yFn) {
    const spots = c.spots(minD, maxD, sx, sz), lists = protos.map(() => []);
    spots.forEach(([x, z]) => { const k = Math.floor(rnd() * protos.length); lists[k].push({ x, y: yFn ? yFn(k) : GY, z, ry: rnd() * TAU, s: 0.8 + rnd() * 0.5, color: c.pal ? c.pal[Math.floor(rnd() * c.pal.length)] : null }); });
    protos.forEach((p, k) => lists[k].length && c.place(p, lists[k]));
  }

  /* ================= GARDEN ================= */
  const garden = {
    id: 'garden', name: 'The Garden', icon: '🍅', blurb: 'Raised beds in a giant greenhouse.',
    sky: 0xd6e8dc, fog: [0xd6e8dc, 50, 260], hemi: [0xffffff, 0x6a5a40, 0.95], sun: [0xfff3dc, 1.5],
    surf: { soil: TEX.soil, grass: TEX.grass, plank: TEX.plank, hose: TEX.hose }, side: TEX.wood, sprouts: true, postMat: MAT.post,
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') {
        const b = mesh(g, SPH(R, 24, 18), MAT.tomato); b.scale.y = 0.88;
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(g, new THREE.ConeGeometry(R * 0.14, R * 0.7, 4), MAT.stem, Math.cos(a) * R * 0.25, R * 0.86, Math.sin(a) * R * 0.25, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }
        mesh(g, CYL(R * 0.05, R * 0.07, R * 0.35, 6), MAT.stem, 0, R * 0.98, 0);
      } else if (kind === 'B') {
        mesh(g, SPH(R * 0.85, 20, 16), MAT.cabbage);
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(g, new THREE.SphereGeometry(R * 0.75, 12, 10, 0, Math.PI), i % 2 ? MAT.cabbage2 : MAT.cabbage, Math.cos(a) * R * 0.2, -R * 0.1, Math.sin(a) * R * 0.2, 0, -a, 0.5); }
      } else {
        const b = mesh(g, SPH(R, 24, 16), MAT.pumpkin); b.scale.y = 0.72;
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const r = mesh(g, SPH(R * 0.55, 10, 10), MAT.pumpkin, Math.cos(a) * R * 0.6, 0, Math.sin(a) * R * 0.6); r.scale.set(0.7, 1.25, 0.7); }
        mesh(g, CYL(R * 0.08, R * 0.12, R * 0.4, 6), MAT.stem, 0, R * 0.8, 0);
      }
      return g;
    },
    roller(R) { return garden.prop('A', R); },
    mover() {
      const g = new THREE.Group();
      const body = mesh(g, THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.35, 1.4, 6, 12) : CYL(0.35, 0.35, 1.8, 10), MAT.snail, 0, -0.25, 0, Math.PI / 2);
      mesh(g, new THREE.TorusGeometry(0.42, 0.32, 10, 20), MAT.shell, 0, 0.45, -0.15, 0, Math.PI / 2);
      mesh(g, SPH(0.3, 12, 10), MAT.shell, 0, 0.45, -0.15);
      [-1, 1].forEach(s => { mesh(g, CYL(0.04, 0.05, 0.6, 6), MAT.snail, s * 0.15, 0.15, 0.9, 0.4, 0, -s * 0.25); mesh(g, SPH(0.08, 8, 6), MAT.dark, s * 0.22, 0.45, 1.02); });
      return g;
    },
    sprayer() { const s = sprayerPole(0, 0x2a8a3a); mesh(s.obj, new THREE.TorusGeometry(1.2, 0.12, 6, 16, Math.PI * 1.2), M(0x1d7a32), 0, -1.5, 0); return s; },
    sprayCol: [0xbfe8ff, 0xffffff], mudMat: () => MAT.mud,
    bouncer(r, h) {
      const g = new THREE.Group();
      mesh(g, CYL(r, r * 0.72, h, 24), MAT.terracotta, 0, -h / 2, 0);
      mesh(g, new THREE.TorusGeometry(r, 0.35, 8, 28), MAT.terracotta, 0, 0.05, 0, Math.PI / 2);
      mesh(g, new THREE.CircleGeometry(r - 0.1, 24), MAT.soilTop, 0, -0.02, 0, -Math.PI / 2);
      return g;
    },
    scenery(c) {
      const yard = c.env === 'yard', b = c.b;
      c.ground(yard ? TEX.grass : TEX.soil, 10, yard ? 0xdfeacc : 0xbbaa99);
      if (!yard) {
        const strip = mat('mulch', () => new THREE.MeshStandardMaterial({ color: 0x2b2e30, roughness: 0.35, metalness: 0.1 }));
        for (let x = b.minX - 20; x < b.maxX + 20; x += 14) { const s = new THREE.Mesh(new THREE.PlaneGeometry(6, b.D + 60), strip); s.rotation.x = -Math.PI / 2; s.position.set(x, GY + 0.05, b.cz); c.G.add(s); }
        const p = new THREE.Group();
        mesh(p, CYL(0.25, 0.3, 32, 6), MAT.post, 0, 16, 0);
        for (let k = 0; k < 12; k++) { const sc = 1.3 + rnd() * 1.3; const l = mesh(p, new THREE.IcosahedronGeometry(1, 0), k % 2 ? MAT.leaf : MAT.leaf2, (rnd() - 0.5) * 4.5, 3 + k / 12 * 30, (rnd() - 0.5) * 4.5, rnd() * 3, rnd() * 3, rnd() * 3); l.scale.set(sc * 1.4, sc * 0.45, sc); }
        for (let k = 0; k < 5; k++) { const sc = 0.7 + rnd() * 0.5; const f = mesh(p, new THREE.IcosahedronGeometry(1, 1), MAT.tomato, (rnd() - 0.5) * 3.5, 6 + rnd() * 24, (rnd() - 0.5) * 3.5); f.scale.setScalar(sc); }
        c.pal = null; scatter(c, [p], 15, 48, 10, 8);
        c.greenhouse();
      } else {
        const p = new THREE.Group();
        mesh(p, CYL(0.35, 0.45, 28, 6), MAT.stem, 0, 14, 0);
        mesh(p, CYL(3.4, 3.4, 0.4, 16), MAT.sunPetal, 0, 28, 0, Math.PI / 2 - 0.35);
        mesh(p, CYL(1.7, 1.7, 0.5, 16), MAT.sunCenter, 0, 28.1, 0.25, Math.PI / 2 - 0.35);
        for (let k = 0; k < 3; k++) { const l = mesh(p, SPH(1, 8, 6), MAT.leaf, 1.2 * (k % 2 ? 1 : -1), 6 + k * 6, 0, 0, k, 0.5); l.scale.set(2.5, 0.4, 1.2); }
        scatter(c, [p], 15, 48, 10, 8);
        c.fence();
      }
    }
  };

  /* ================= KITCHEN ================= */
  const kitchen = {
    id: 'kitchen', name: 'The Kitchen', icon: '🍩', blurb: 'Race across the countertop.',
    sky: 0xf6ead6, fog: [0xf6ead6, 60, 270], hemi: [0xfff8ee, 0x8a6a50, 1.0], sun: [0xfff0d8, 1.4],
    surf: { soil: T.marble(), grass: T.butcher(), plank: T.board(), hose: T.baguette() }, side: T.butcher(),
    postMat: mat('chromeLeg', () => M(0xcfd5d8, { metalness: 0.8, roughness: 0.25 })),
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { // apple
        const a = mesh(g, SPH(R, 22, 16), mat('apple', () => M(0xd8261c, { roughness: 0.3 }))); a.scale.y = 0.92;
        mesh(g, CYL(R * 0.05, R * 0.06, R * 0.45, 6), mat('stick', () => M(0x5a3a1a)), 0, R * 1.0, 0, 0, 0, 0.2);
        const l = mesh(g, SPH(R * 0.25, 8, 6), MAT.leaf, R * 0.2, R * 1.05, 0, 0, 0, 0.7); l.scale.set(1.4, 0.3, 0.7);
      } else if (kind === 'B') { // orange
        mesh(g, SPH(R, 22, 16), mat('orange', () => M(0xff8a1a, { roughness: 0.55 })));
        mesh(g, SPH(R * 0.12, 6, 5), MAT.stem, 0, R * 0.98, 0);
      } else { // donut standing up
        mesh(g, new THREE.TorusGeometry(R * 0.62, R * 0.38, 14, 26), mat('dough', () => M(0xd99a52, { roughness: 0.6 })));
        const ic = mesh(g, new THREE.TorusGeometry(R * 0.62, R * 0.39, 14, 26, Math.PI), mat('icing', () => M(0xff8cc6, { roughness: 0.3 })), 0, 0, 0.04);
        ic.scale.z = 1.05;
        for (let i = 0; i < 10; i++) { const a = rnd() * Math.PI; mesh(g, BOX(0.25, 0.06, 0.06), M([0xffffff, 0x4fd1ff, 0xffe14f, 0x7ae05a][i % 4]), Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62 + R * 0.15, R * 0.36, 0, 0, a * 3); }
        g.position.y = 0; g.userData.yOff = R * 0.1;
      }
      return g;
    },
    roller(R) { return kitchen.prop('B', R); },
    mover() { // ant
      const g = new THREE.Group(), m = mat('ant', () => M(0x2a1a14, { roughness: 0.35 }));
      mesh(g, SPH(0.32, 12, 10), m, 0, 0, 0.75); mesh(g, SPH(0.28, 12, 10), m, 0, 0, 0.2); const ab = mesh(g, SPH(0.45, 12, 10), m, 0, 0.05, -0.5); ab.scale.z = 1.3;
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) mesh(g, CYL(0.04, 0.04, 1.0, 5), m, s * 0.45, -0.25, 0.45 - k * 0.3, 0, 0, s * 1.0); mesh(g, CYL(0.025, 0.025, 0.7, 5), m, s * 0.15, 0.35, 1.05, -0.8, 0, s * 0.4); });
      return g;
    },
    sprayer() { // spray bottle
      const g = new THREE.Group();
      mesh(g, CYL(0.55, 0.6, 2.2, 14), mat('bottle', () => M(0xbfe6ff, { transparent: true, opacity: 0.75, roughness: 0.1 })), 0, 0.3, 0);
      const head = mesh(g, BOX(0.5, 0.45, 0.9), mat('trigger', () => M(0x2f7fe0)), 0, 1.65, 0);
      mesh(g, BOX(0.15, 0.5, 0.15), M(0x2f7fe0), 0, 1.35, 0.3);
      return { obj: g, head, spin: null };
    },
    sprayCol: [0xcdeeff, 0xffffff], mudMat: () => mat('syrupM', () => M(0xffffff, { map: T.syrup(), roughness: 0.1, metalness: 0.1 })),
    bouncer(r, h) { // jelly on a tin can
      const g = new THREE.Group();
      mesh(g, CYL(r * 0.9, r * 0.9, h, 20), mat('can', () => M(0xffffff, { map: T.label(), metalness: 0.3, roughness: 0.4 })), 0, -h / 2 - 1.6, 0);
      const j = mesh(g, CYL(r * 0.85, r, 1.6, 20), mat('jelly', () => M(0xff3b5c, { transparent: true, opacity: 0.85, roughness: 0.1 })), 0, -0.8, 0);
      mesh(g, CYL(r * 0.6, r * 0.6, 0.15, 20), mat('jellyTop', () => M(0xff7a8f, { roughness: 0.1 })), 0, 0.02, 0);
      g.userData.wobble = j;
      return g;
    },
    scenery(c) {
      c.ground(T.marble(), 30, 0xf4f1ec);
      const r = roomBox(c, T.subway(), 12);
      // cereal boxes, jars, mugs and kettles standing on the counter
      const cereal = new THREE.Group(); const cm = [mat('cerealSide', () => M(0xd94a36)), mat('cerealSide', () => M(0xd94a36)), mat('cerealTop', () => M(0xf2d06b)), mat('cerealTop', () => M(0xf2d06b)), mat('cerealFront', () => M(0xffffff, { map: T.label() })), mat('cerealFront', () => M(0xffffff, { map: T.label() }))];
      const cb = new THREE.Mesh(BOX(14, 26, 5), cm); cb.position.y = 13; cereal.add(cb);
      const jar = new THREE.Group(); mesh(jar, CYL(5, 5, 14, 18), mat('glass', () => M(0xdff2ff, { transparent: true, opacity: 0.45, roughness: 0.05 })), 0, 7, 0); mesh(jar, CYL(5.2, 5.2, 2, 18), mat('lid', () => M(0xe8483c)), 0, 15, 0); mesh(jar, CYL(4.6, 4.6, 8, 14), mat('jam', () => M(0x9b1d3a)), 0, 4.2, 0);
      const mug = new THREE.Group(); mesh(mug, CYL(4.5, 4, 10, 20), tint(M(0xffffff)), 0, 5, 0); mesh(mug, new THREE.TorusGeometry(2.6, 0.7, 8, 16), tint(M(0xffffff)), 4.6, 5.5, 0);
      const kettle = new THREE.Group(); const kb = mesh(kettle, SPH(7, 20, 14), mat('kettle', () => M(0xe0e4e6, { metalness: 0.8, roughness: 0.2 })), 0, 6, 0); kb.scale.y = 0.85; mesh(kettle, CYL(0.8, 1.4, 7, 10), mat('kettle', () => M(0xe0e4e6, { metalness: 0.8, roughness: 0.2 })), 7, 7, 0, 0, 0, -0.9); mesh(kettle, new THREE.TorusGeometry(4, 0.6, 8, 16, Math.PI), MAT.dark, 0, 11, 0);
      const toaster = new THREE.Group(); mesh(toaster, BOX(14, 10, 8), mat('toaster', () => M(0x6fc3c9, { roughness: 0.3, metalness: 0.2 })), 0, 5, 0); mesh(toaster, BOX(10, 3, 1.5), MAT.dark, 0, 10.2, -1.6); mesh(toaster, BOX(10, 3, 1.5), MAT.dark, 0, 10.2, 1.6); const toast = mesh(toaster, BOX(8, 5, 1), mat('toast', () => M(0xd9a05a)), 0, 11.5, 1.6);
      c.pal = [0x4fb6e0, 0xff7aa8, 0xffd23f, 0x7ad05a, 0xffffff];
      scatter(c, [cereal, jar, mug, kettle, toaster], 16, 50, 14, 12);
      // upper cabinets along the walls
      const cab = new THREE.Group(); mesh(cab, BOX(30, 30, 14), mat('cab', () => M(0xa8dccb, { roughness: 0.6 })), 0, 0, 0); mesh(cab, BOX(2, 6, 1), MAT.chrome, 6, -8, 7.2);
      const list = []; for (let x = r.x0 + 20; x < r.x1 - 20; x += 32) { list.push({ x, y: GY + 110, z: r.z0 + 8, ry: 0 }, { x, y: GY + 110, z: r.z1 - 8, ry: Math.PI }); }
      c.place(cab, list);
    }
  };

  /* ================= BATHROOM ================= */
  const bathroom = {
    id: 'bath', name: 'The Bathroom', icon: '🛁', blurb: 'Shelves, pipes and bubbles.',
    sky: 0xdff1f7, fog: [0xdff1f7, 60, 260], hemi: [0xffffff, 0x8aa8b4, 1.0], sun: [0xffffff, 1.3],
    surf: { soil: T.tile(), grass: T.towel(), plank: T.shelf(), hose: T.chrome() }, side: T.tile(),
    postMat: mat('chromeLeg2', () => M(0xd8dee0, { metalness: 0.85, roughness: 0.2 })),
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { const s = mesh(g, SPH(R, 20, 14), mat('soap', () => M(0xffa8c8, { roughness: 0.25 }))); s.scale.set(1, 0.55, 0.7); g.userData.yOff = -R * 0.4; }
      else if (kind === 'B') { mesh(g, CYL(R * 0.6, R * 0.7, R * 2.2, 16), mat('shampoo', () => M(0x7a5ae0, { roughness: 0.3 })), 0, R * 0.2, 0); mesh(g, CYL(R * 0.35, R * 0.45, R * 0.5, 12), MAT.cream, 0, R * 1.5, 0); mesh(g, BOX(R * 1.0, R * 0.8, 0.05), mat('shLabel', () => M(0xfff2a8)), 0, R * 0.2, R * 0.66); }
      else { mesh(g, CYL(R, R, R * 1.6, 24, 1, true), mat('tp', () => M(0xfdfdfb, { roughness: 0.9, side: THREE.DoubleSide })), 0, 0, 0); mesh(g, CYL(R * 0.35, R * 0.35, R * 1.62, 16, 1, true), mat('tpCore', () => M(0xc8a070, { side: THREE.DoubleSide })), 0, 0, 0); const top = mesh(g, new THREE.RingGeometry(R * 0.35, R, 24), mat('tpTop', () => M(0xf2f2ee, { side: THREE.DoubleSide })), 0, R * 0.8, 0, -Math.PI / 2); g.userData.yOff = -R * 0.1; }
      return g;
    },
    roller(R) { const g = new THREE.Group(); mesh(g, SPH(R, 20, 14), mat('bomb', () => M(0xb07ae8, { roughness: 0.8 }))); for (let i = 0; i < 12; i++) { const a = rnd() * TAU, b2 = rnd() * Math.PI; mesh(g, SPH(R * 0.12, 6, 4), M([0xffe14f, 0x4fd1ff, 0xff8cc6][i % 3]), Math.sin(b2) * Math.cos(a) * R, Math.cos(b2) * R, Math.sin(b2) * Math.sin(a) * R); } return g; },
    mover() { // rubber duck
      const g = new THREE.Group(), y = mat('duck', () => M(0xffd21f, { roughness: 0.3 }));
      const bd = mesh(g, SPH(0.7, 16, 12), y, 0, 0, -0.1); bd.scale.set(1, 0.8, 1.3);
      mesh(g, SPH(0.45, 16, 12), y, 0, 0.75, 0.45);
      const bk = mesh(g, SPH(0.2, 10, 8), mat('beak', () => M(0xff7a1a)), 0, 0.65, 0.9); bk.scale.set(1.3, 0.5, 1.2);
      [-1, 1].forEach(s => mesh(g, SPH(0.07, 8, 6), MAT.dark, s * 0.2, 0.9, 0.82));
      const tl = mesh(g, new THREE.ConeGeometry(0.3, 0.6, 8), y, 0, 0.35, -1.05, -1.0); return g;
    },
    sprayer() { // faucet
      const g = new THREE.Group(), cm = mat('faucet', () => M(0xe8eef0, { metalness: 0.9, roughness: 0.15 }));
      mesh(g, CYL(0.3, 0.35, 2.4, 12), cm, 0, 0.2, 0);
      const head = new THREE.Group(); head.position.y = 1.5; g.add(head);
      mesh(head, new THREE.TorusGeometry(0.6, 0.18, 8, 14, Math.PI), cm, 0, 0, 0, 0, Math.PI / 2);
      mesh(head, CYL(0.22, 0.22, 0.4, 10), cm, 0, -0.1, 0.6);
      return { obj: g, head, spin: null };
    },
    sprayCol: [0xbfe8ff, 0xffffff, 0xe0f6ff], mudMat: () => mat('sudsM', () => M(0xffffff, { map: T.suds(), roughness: 0.5 })),
    bouncer(r, h) {
      const g = new THREE.Group();
      mesh(g, CYL(r * 0.7, r * 0.7, h, 16), mat('tileCol', () => M(0xffffff, { map: T.tile() })), 0, -h / 2 - 1.6, 0);
      const sp = mesh(g, CYL(r, r, 1.6, 6), mat('spongeM', () => M(0xffffff, { map: T.sponge(), roughness: 0.95 })), 0, -0.8, 0, 0, Math.PI / 6);
      mesh(g, CYL(r * 0.98, r * 0.98, 0.5, 6), mat('scrub', () => M(0x3fa34a, { roughness: 1 })), 0, -0.2, 0, 0, Math.PI / 6);
      g.userData.wobble = sp; return g;
    },
    scenery(c) {
      c.ground(T.tile(), 6, 0xffffff);
      roomBox(c, T.blueTile(), 8);
      const bottle = new THREE.Group(); mesh(bottle, CYL(4, 4.5, 20, 16), tint(M(0xffffff, { roughness: 0.3 })), 0, 10, 0); mesh(bottle, CYL(2, 2.6, 4, 12), MAT.cream, 0, 22, 0); mesh(bottle, BOX(6, 8, 0.4), mat('bl', () => M(0xfff6d0)), 0, 10, 4.2);
      const cup = new THREE.Group(); mesh(cup, CYL(4, 3.5, 12, 16), tint(M(0xffffff, { roughness: 0.3 })), 0, 6, 0); [[-1.2, 0.2], [1.2, -0.2], [0, 1.4]].forEach(([x, z], i) => { mesh(cup, CYL(0.5, 0.5, 22, 8), M([0x3d7fd6, 0xe94e3c, 0x4fb84a][i]), x, 14, z, z * 0.06, 0, x * 0.06); mesh(cup, BOX(1.4, 3, 1.2), MAT.cream, x * 1.5, 25, z * 1.5); });
      const tp = new THREE.Group(); mesh(tp, CYL(6, 6, 10, 20), mat('tpw', () => M(0xfdfdfb, { roughness: 0.9 })), 0, 5, 0); mesh(tp, CYL(2.2, 2.2, 10.1, 14), mat('tpc', () => M(0x9a7a50)), 0, 5, 0);
      const duck = new THREE.Group(), dy = mat('duck', () => M(0xffd21f, { roughness: 0.3 })); const db = mesh(duck, SPH(7, 18, 12), dy, 0, 6, 0); db.scale.set(1, 0.75, 1.3); mesh(duck, SPH(4.5, 16, 12), dy, 0, 13, 5); const bk = mesh(duck, SPH(2, 10, 8), mat('beak', () => M(0xff7a1a)), 0, 12, 9.5); bk.scale.set(1.3, 0.5, 1.2);
      c.pal = [0xff8cc6, 0x7a5ae0, 0x4fd1ff, 0x7ae0a8, 0xffffff];
      scatter(c, [bottle, cup, tp, duck], 16, 50, 14, 12);
    }
  };

  /* ================= TOY ROOM ================= */
  const BOOKC = [0xd94a36, 0x3d7fd6, 0x4fb84a, 0x8a4fd6, 0xf3a51f, 0x2a9d8f, 0xe56b9a];
  const toyroom = {
    id: 'toys', name: 'The Toy Room', icon: '🧸', blurb: 'Books, blocks, pencils and marbles.',
    sky: 0xf6e8ff, fog: [0xf6e8ff, 60, 260], hemi: [0xfff8ff, 0x7a6a9a, 1.0], sun: [0xfff2e0, 1.4],
    surf: { soil: T.cover(), grass: T.carpet(), plank: T.ruler(), hose: T.pencil() }, side: T.pages(),
    postMat: mat('blockLeg', () => M(0xf2c14e, { roughness: 0.6 })),
    bedMats(surf, top, side, end, temp) { // books: coloured covers, page edges on the sides
      if (surf !== 'soil') return null;
      const col = BOOKC[Math.floor(rnd() * BOOKC.length)];
      top.color.set(col);
      const spine = M(col, { roughness: 0.6 }); spine.userData.temp = true;
      return [side, spine, top, spine, side, side];
    },
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { const s = R * 1.4; const b = mesh(g, BOX(s, s, s), mat('blockM', () => { const t = T.letters().clone(); t.needsUpdate = true; t.repeat.set(0.25, 0.25); t.offset.set(0.25 * Math.floor(rnd() * 4), 0.25 * Math.floor(rnd() * 4)); return M(0xffffff, { map: t }); })); g.userData.yOff = -R * 0.2; }
      else if (kind === 'B') { mesh(g, SPH(R, 22, 16), mat('ballM', () => M(0x2fb7ff, { roughness: 0.3 }))); mesh(g, new THREE.TorusGeometry(R * 1.0, R * 0.12, 8, 28), mat('ballS', () => M(0xffe14f, { roughness: 0.3 })), 0, 0, 0, 0.4); }
      else { // teddy bear
        const f = mat('teddy', () => M(0xb7793e, { roughness: 1 })), mz = mat('muzzle', () => M(0xe8c49a, { roughness: 1 }));
        const bd = mesh(g, SPH(R * 0.7, 16, 12), f, 0, -R * 0.25, 0); bd.scale.y = 1.1;
        mesh(g, SPH(R * 0.5, 16, 12), f, 0, R * 0.7, 0); mesh(g, SPH(R * 0.2, 10, 8), mz, 0, R * 0.62, R * 0.42);
        [-1, 1].forEach(s => { mesh(g, SPH(R * 0.17, 10, 8), f, s * R * 0.38, R * 1.1, 0); mesh(g, SPH(R * 0.06, 8, 6), MAT.dark, s * R * 0.17, R * 0.8, R * 0.43); mesh(g, SPH(R * 0.24, 10, 8), f, s * R * 0.65, -R * 0.1, R * 0.15); mesh(g, SPH(R * 0.25, 10, 8), f, s * R * 0.35, -R * 0.8, R * 0.35); });
        mesh(g, SPH(R * 0.07, 8, 6), MAT.dark, 0, R * 0.7, R * 0.6);
      }
      return g;
    },
    roller(R) { const g = new THREE.Group(); mesh(g, SPH(R, 22, 16), mat('marble', () => M(0x6fd0ff, { transparent: true, opacity: 0.8, roughness: 0.05, metalness: 0.1 }))); const sw = mesh(g, new THREE.TorusGeometry(R * 0.55, R * 0.12, 8, 20), mat('swirl', () => M(0xff4a6a)), 0, 0, 0, 0.6, 0.3); return g; },
    mover() { // wind-up robot
      const g = new THREE.Group(), m = mat('robot', () => M(0xc8d0d6, { metalness: 0.6, roughness: 0.3 }));
      mesh(g, BOX(1.0, 0.9, 0.8), m, 0, 0.1, 0); mesh(g, BOX(0.7, 0.55, 0.6), m, 0, 0.85, 0);
      [-1, 1].forEach(s => { mesh(g, SPH(0.1, 8, 6), mat('eye', () => M(0xff3b30, { emissive: 0xaa0000 })), s * 0.17, 0.9, 0.31); mesh(g, BOX(0.25, 0.5, 0.3), m, s * 0.25, -0.5, 0); mesh(g, BOX(0.2, 0.6, 0.2), m, s * 0.62, 0.1, 0.1); });
      mesh(g, CYL(0.03, 0.03, 0.4, 6), MAT.dark, 0, 1.3, 0); mesh(g, SPH(0.08, 8, 6), mat('eye', () => M(0xff3b30, { emissive: 0xaa0000 })), 0, 1.5, 0);
      const key = new THREE.Group(); key.position.set(0, 0.2, -0.55); g.add(key); mesh(key, CYL(0.05, 0.05, 0.3, 6), MAT.chrome, 0, 0, 0, Math.PI / 2); mesh(key, new THREE.TorusGeometry(0.15, 0.04, 6, 12), MAT.chrome, 0.15, 0, -0.15, 0, Math.PI / 2); mesh(key, new THREE.TorusGeometry(0.15, 0.04, 6, 12), MAT.chrome, -0.15, 0, -0.15, 0, Math.PI / 2);
      g.userData.spin = key; return g;
    },
    sprayer() { // desk fan
      const g = new THREE.Group(), m = mat('fan', () => M(0x4fb6e0, { roughness: 0.4 }));
      mesh(g, CYL(0.6, 0.7, 0.2, 14), m, 0, -0.9, 0); mesh(g, CYL(0.1, 0.1, 2.4, 8), m, 0, 0.3, 0);
      const head = new THREE.Group(); head.position.y = 1.6; g.add(head);
      mesh(head, new THREE.TorusGeometry(0.9, 0.05, 6, 24), MAT.chrome, 0, 0, 0);
      for (let i = 0; i < 4; i++) { const bl = mesh(head, BOX(0.35, 0.8, 0.04), mat('blade', () => M(0xffffff, { transparent: true, opacity: 0.8 })), 0, 0, 0, 0, 0, i * Math.PI / 2); bl.geometry.translate(0, 0.4, 0); }
      head.userData.axis = 'z';
      return { obj: g, head, spin: 'z' };
    },
    sprayCol: [0xffffff, 0xe8f6ff], air: true, mudMat: () => mat('slimeM', () => M(0xffffff, { map: T.slime(), roughness: 0.15 })),
    bouncer(r, h) {
      const g = new THREE.Group();
      mesh(g, BOX(r * 1.3, h, r * 1.3), mat('blockCol', () => M(0xf2c14e, { roughness: 0.6 })), 0, -h / 2 - 1.8, 0);
      mesh(g, CYL(r, r, 1.8, 20), mat('drum', () => M(0xe8483c, { roughness: 0.4 })), 0, -0.9, 0);
      mesh(g, CYL(r * 1.02, r * 1.02, 0.25, 20), MAT.chrome, 0, -0.05, 0); mesh(g, CYL(r * 1.02, r * 1.02, 0.25, 20), MAT.chrome, 0, -1.7, 0);
      mesh(g, new THREE.CircleGeometry(r * 0.98, 20), mat('drumTop', () => M(0xfff8e8)), 0, 0.06, 0, -Math.PI / 2);
      return g;
    },
    scenery(c) {
      c.ground(T.carpet(), 12, 0xffffff);
      roomBox(c, T.wallpaper(), 16);
      const block = new THREE.Group(); const bt = T.letters(); mesh(block, BOX(10, 10, 10), mat('bigBlock', () => M(0xffffff, { map: bt })), 0, 5, 0);
      const block2 = new THREE.Group(); mesh(block2, BOX(10, 10, 10), mat('bigBlock', () => M(0xffffff, { map: bt })), 0, 5, 0); mesh(block2, BOX(10, 10, 10), mat('bigBlock', () => M(0xffffff, { map: bt })), 1, 15, 1, 0, 0.4, 0);
      const crayon = new THREE.Group(); mesh(crayon, CYL(1.6, 1.6, 22, 12), tint(M(0xffffff, { roughness: 0.5 })), 0, 11, 0); mesh(crayon, new THREE.ConeGeometry(1.6, 4, 12), tint(M(0xffffff, { roughness: 0.5 })), 0, 24, 0); mesh(crayon, CYL(1.65, 1.65, 12, 12), mat('wrap', () => M(0xfff6e0)), 0, 9, 0);
      const bear = toyroom.prop('C', 9); bear.position.y = 9;
      const bearG = new THREE.Group(); bearG.add(bear);
      const books = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = mesh(books, BOX(16 - i, 3, 11 - i * 0.5), tint(M(0xffffff, { roughness: 0.6 })), 0, 1.5 + i * 3, 0, 0, (rnd() - 0.5) * 0.3, 0); }
      c.pal = [0xe94e3c, 0x3d7fd6, 0x4fb84a, 0xf3b81f, 0x8a4fd6, 0xff8cc6];
      scatter(c, [block, block2, crayon, bearG, books], 16, 50, 14, 12);
    }
  };

  /* ================= GARAGE ================= */
  const garage = {
    id: 'garage', name: 'The Garage', icon: '🔧', blurb: 'Workbenches, pipes and oil slicks.',
    sky: 0xd9d4cc, fog: [0xd2cdc4, 50, 240], hemi: [0xfff6e8, 0x5a564e, 0.95], sun: [0xfff2dc, 1.3],
    surf: { soil: T.plate(), grass: T.plywood(), plank: T.lumber(), hose: T.copper() }, side: T.lumber(),
    postMat: mat('steelLeg', () => M(0x5a6066, { metalness: 0.7, roughness: 0.4 })),
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { mesh(g, CYL(R * 0.85, R * 0.85, R * 1.7, 20), mat('pcan', () => M(0xc0c6ca, { metalness: 0.7, roughness: 0.3 })), 0, 0, 0); mesh(g, CYL(R * 0.86, R * 0.86, R * 0.9, 20), mat('pcanL', () => M(0x2f7fe0)), 0, 0, 0); mesh(g, CYL(R * 0.6, R * 0.6, 0.1, 16), mat('paintDrip', () => M(0x2f7fe0, { roughness: 0.2 })), 0, R * 0.86, 0); mesh(g, new THREE.TorusGeometry(R * 0.8, 0.06, 6, 20, Math.PI), MAT.chrome, 0, R * 0.85, 0); }
      else if (kind === 'B') { const n = mesh(g, CYL(R, R, R * 0.8, 6), mat('nut', () => M(0xaab2b8, { metalness: 0.85, roughness: 0.3 })), 0, 0, 0, Math.PI / 2, 0, 0); const h = mesh(g, CYL(R * 0.45, R * 0.45, R * 0.82, 16), MAT.dark, 0, 0, 0, Math.PI / 2); }
      else { mesh(g, CYL(R * 0.9, R * 0.9, R * 2, 20), mat('drumM', () => M(0x2a8a4a, { metalness: 0.4, roughness: 0.4 })), 0, R * 0.1, 0); [-0.5, 0.5].forEach(y => mesh(g, new THREE.TorusGeometry(R * 0.9, 0.1, 6, 24), MAT.metal, 0, y * R + R * 0.1, 0, Math.PI / 2)); }
      return g;
    },
    roller(R) { const g = new THREE.Group(); mesh(g, SPH(R, 20, 14), mat('tball', () => M(0xd8f03a, { roughness: 0.95 }))); mesh(g, new THREE.TorusGeometry(R * 0.98, R * 0.05, 6, 28), MAT.cream, 0, 0, 0, 0.5, 0.5); return g; },
    mover() { // beetle
      const g = new THREE.Group(), sh = mat('beetle', () => M(0x1f6a4a, { metalness: 0.6, roughness: 0.25 }));
      const b = mesh(g, SPH(0.75, 16, 12), sh, 0, 0, -0.1); b.scale.set(1, 0.6, 1.3);
      mesh(g, SPH(0.4, 12, 10), MAT.dark, 0, -0.05, 0.95);
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) mesh(g, CYL(0.05, 0.05, 0.9, 5), MAT.dark, s * 0.75, -0.3, 0.4 - k * 0.45, 0, 0, s * 1.1); mesh(g, CYL(0.03, 0.03, 0.7, 5), MAT.dark, s * 0.2, 0.15, 1.35, -1.0, 0, s * 0.5); });
      return g;
    },
    sprayer() { // air blower
      const g = new THREE.Group(), red = mat('blower', () => M(0xe2312a, { roughness: 0.4 }));
      mesh(g, BOX(1.0, 1.6, 1.0), red, 0, -0.2, 0);
      const head = mesh(g, CYL(0.25, 0.4, 1.2, 10), MAT.metal, 0, 1.0, 0);
      return { obj: g, head };
    },
    sprayCol: [0xffffff, 0xdddddd], air: true, mudMat: () => mat('oilM', () => M(0xffffff, { map: T.oil(), roughness: 0.05, metalness: 0.4 })),
    bouncer(r, h) {
      const g = new THREE.Group();
      mesh(g, CYL(r * 0.8, r * 0.8, h, 16), mat('drumM', () => M(0x2a8a4a, { metalness: 0.4, roughness: 0.4 })), 0, -h / 2 - 1.2, 0);
      const t = mesh(g, new THREE.TorusGeometry(r * 0.72, r * 0.32, 12, 24), mat('tire', () => M(0x1c1c1c, { roughness: 0.9 })), 0, -0.6, 0, Math.PI / 2);
      t.scale.z = 1.6;
      mesh(g, CYL(r * 0.45, r * 0.45, 0.5, 16), MAT.chrome, 0, -0.5, 0);
      g.userData.wobble = t; return g;
    },
    scenery(c) {
      c.ground(T.concrete(), 14, 0xffffff);
      roomBox(c, T.pegboard(), 10);
      const can = new THREE.Group(); mesh(can, CYL(5, 5, 11, 18), mat('bigcan', () => M(0xc0c6ca, { metalness: 0.7, roughness: 0.3 })), 0, 5.5, 0); mesh(can, CYL(5.05, 5.05, 6, 18), tint(M(0xffffff)), 0, 5.5, 0);
      const box = new THREE.Group(); mesh(box, BOX(22, 12, 10), mat('tbox', () => M(0xd9302a, { roughness: 0.35, metalness: 0.2 })), 0, 6, 0); mesh(box, BOX(23, 1, 11), MAT.metal, 0, 6, 0); mesh(box, BOX(8, 1.2, 1.2), MAT.chrome, 0, 13, 0);
      const tire = new THREE.Group(); const tt = mesh(tire, new THREE.TorusGeometry(6, 2.8, 12, 24), mat('tire', () => M(0x1c1c1c, { roughness: 0.9 })), 0, 2.8, 0, Math.PI / 2); tt.scale.z = 1.4; const t2 = mesh(tire, new THREE.TorusGeometry(6, 2.8, 12, 24), mat('tire', () => M(0x1c1c1c, { roughness: 0.9 })), 0, 10, 0, Math.PI / 2); t2.scale.z = 1.4;
      const cone = new THREE.Group(); mesh(cone, BOX(10, 1, 10), mat('coneO', () => M(0xff6a1a)), 0, 0.5, 0); mesh(cone, new THREE.ConeGeometry(4, 16, 16), mat('coneO', () => M(0xff6a1a)), 0, 9, 0); mesh(cone, CYL(2.4, 2.9, 3, 16), MAT.cream, 0, 9, 0);
      const drum = new THREE.Group(); mesh(drum, CYL(7, 7, 20, 20), tint(M(0xffffff, { metalness: 0.4, roughness: 0.4 })), 0, 10, 0); [4, 16].forEach(y => mesh(drum, new THREE.TorusGeometry(7, 0.3, 6, 24), MAT.metal, 0, y, 0, Math.PI / 2));
      c.pal = [0x2f7fe0, 0xe2312a, 0xf3b81f, 0x2a8a4a, 0xffffff];
      scatter(c, [can, box, tire, cone, drum], 16, 50, 14, 12);
    }
  };

  /* ================= PLAYGROUND ================= */
  const playground = {
    id: 'park', name: 'The Playground', icon: '🛝', blurb: 'Sandboxes, slides and puddles.',
    sky: 0x8fd0ff, fog: [0xb9e0ff, 70, 300], hemi: [0xe8f6ff, 0x4a6a2a, 1.0], sun: [0xfff6e0, 1.7],
    surf: { soil: T.sand(), grass: TEX.grass, plank: T.painted(), hose: T.rail() }, side: T.bluewood(),
    postMat: mat('parkLeg', () => M(0x3d7fd6, { metalness: 0.3, roughness: 0.4 })),
    prop(kind, R) {
      const g = new THREE.Group(), s = mat('castle', () => M(0xe2c88c, { roughness: 1 }));
      if (kind === 'A') { mesh(g, CYL(R * 0.9, R, R * 1.1, 14), s, 0, -R * 0.35, 0); mesh(g, CYL(R * 0.5, R * 0.6, R * 0.8, 12), s, 0, R * 0.55, 0); mesh(g, new THREE.ConeGeometry(R * 0.55, R * 0.6, 12), s, 0, R * 1.25, 0); mesh(g, BOX(0.05, R * 0.4, R * 0.3), mat('flagR', () => M(0xff3b30)), R * 0.15, R * 1.75, 0); }
      else if (kind === 'B') { mesh(g, CYL(R * 0.9, R * 0.7, R * 1.6, 18, 1, true), mat('bucket', () => M(0xff5a8a, { roughness: 0.4, side: THREE.DoubleSide })), 0, 0, 0); mesh(g, new THREE.CircleGeometry(R * 0.85, 16), s, 0, R * 0.6, 0, -Math.PI / 2); mesh(g, new THREE.TorusGeometry(R * 0.9, 0.06, 6, 20, Math.PI), MAT.cream, 0, R * 0.8, 0); }
      else { const b = mesh(g, SPH(R, 24, 16), mat('beach', () => { const t = canvasTex(128, (q, n) => { const c2 = ['#ff3b30', '#ffffff', '#2f7fe0', '#ffffff', '#ffd21f', '#ffffff']; c2.forEach((cc, i) => { q.fillStyle = cc; q.fillRect(i * n / 6, 0, n / 6 + 1, n); }); }); return M(0xffffff, { map: t, roughness: 0.35 }); })); }
      return g;
    },
    roller(R) { const g = new THREE.Group(); mesh(g, SPH(R, 20, 14), mat('soccer', () => { const t = canvasTex(128, (q, n) => { q.fillStyle = '#fff'; q.fillRect(0, 0, n, n); q.fillStyle = '#111'; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { q.beginPath(); const cx = x * 32 + (y % 2) * 16 + 8, cy = y * 44 + 20; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; q.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); } q.fill(); } }); return M(0xffffff, { map: t, roughness: 0.5 }); })); return g; },
    mover() { // ladybug
      const g = new THREE.Group(); const b = mesh(g, new THREE.SphereGeometry(0.75, 16, 12, 0, TAU, 0, Math.PI / 2), mat('lady', () => M(0xe2231a, { roughness: 0.25 })), 0, -0.3, 0); b.scale.z = 1.25;
      mesh(g, SPH(0.4, 12, 10), MAT.dark, 0, -0.25, 0.9); mesh(g, BOX(0.04, 0.02, 1.8), MAT.dark, 0, 0.46, 0);
      [[-0.35, 0.3], [0.35, 0.3], [-0.4, -0.3], [0.4, -0.3], [0, -0.7]].forEach(([x, z]) => mesh(g, SPH(0.13, 8, 6), MAT.dark, x, 0.35 - Math.abs(z) * 0.2, z));
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) mesh(g, CYL(0.04, 0.04, 0.7, 5), MAT.dark, s * 0.7, -0.45, 0.4 - k * 0.4, 0, 0, s * 1.1); });
      return g;
    },
    sprayer() { // water squirter
      const g = new THREE.Group(), gr = mat('squirt', () => M(0x2fb05a, { roughness: 0.4 }));
      mesh(g, CYL(0.2, 0.2, 2.6, 8), gr, 0, 0.3, 0);
      const head = mesh(g, SPH(0.45, 12, 10), mat('squirtH', () => M(0xffd21f, { roughness: 0.3 })), 0, 1.75, 0);
      return { obj: g, head };
    },
    sprayCol: [0x9fdcff, 0xffffff], mudMat: () => mat('puddleM', () => M(0xffffff, { map: T.puddle(), roughness: 0.05, metalness: 0.2 })),
    bouncer(r, h) { // mini trampoline on a pole
      const g = new THREE.Group();
      mesh(g, CYL(0.5, 0.5, h, 10), mat('parkLeg', () => M(0x3d7fd6, { metalness: 0.3, roughness: 0.4 })), 0, -h / 2 - 0.6, 0);
      mesh(g, new THREE.TorusGeometry(r, 0.3, 8, 28), mat('trampEdge', () => M(0x2f7fe0)), 0, -0.1, 0, Math.PI / 2);
      const mt = mesh(g, CYL(r * 0.95, r * 0.95, 0.12, 24), mat('trampMat', () => M(0x1c1c22, { roughness: 0.8 })), 0, -0.15, 0);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(g, CYL(0.12, 0.12, 1.2, 6), mat('parkLeg', () => M(0x3d7fd6)), Math.cos(a) * r * 0.9, -0.7, Math.sin(a) * r * 0.9); }
      g.userData.wobble = mt; return g;
    },
    scenery(c) {
      c.ground(TEX.grass, 10, 0xdfeacc);
      const tree = new THREE.Group(); mesh(tree, CYL(1.6, 2.2, 30, 8), mat('trunk', () => M(0x7a5232)), 0, 15, 0); [[0, 36, 0, 11], [6, 31, -2, 8], [-6, 32, 3, 8], [2, 42, 2, 7]].forEach(([x, y, z, r]) => mesh(tree, new THREE.IcosahedronGeometry(r, 1), mat('canopy', () => M(0x4f9a2e, { flatShading: true, roughness: 0.9 })), x, y, z));
      const slide = new THREE.Group(); const red = mat('slideR', () => M(0xe8483c, { roughness: 0.4 })), blue = mat('parkLeg', () => M(0x3d7fd6, { metalness: 0.3, roughness: 0.4 }));
      [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([x, z]) => mesh(slide, CYL(0.5, 0.5, 22, 8), blue, x - 10, 11, z)); mesh(slide, BOX(8, 1, 8), mat('slideY', () => M(0xffd21f)), -10, 22, 0); mesh(slide, BOX(5, 0.6, 30), red, 4, 11, 0, 0, Math.PI / 2, 0).rotation.set(0, Math.PI / 2, 0.75);
      const swing = new THREE.Group(); [[-12, -4], [-12, 4], [12, -4], [12, 4]].forEach(([x, z]) => mesh(swing, CYL(0.6, 0.6, 30, 8), blue, x, 14, z * 0.5, z > 0 ? 0.25 : -0.25)); mesh(swing, CYL(0.6, 0.6, 26, 8), blue, 0, 28, 0, 0, 0, Math.PI / 2); [-5, 5].forEach(x => { mesh(swing, CYL(0.12, 0.12, 18, 4), MAT.metal, x - 1.5, 19, 0); mesh(swing, CYL(0.12, 0.12, 18, 4), MAT.metal, x + 1.5, 19, 0); mesh(swing, BOX(4, 0.5, 2), red, x, 10, 0); });
      const castle = new THREE.Group(); const cs = playground.prop('A', 5); cs.position.y = 5.5; castle.add(cs);
      scatter(c, [tree, tree, slide, swing, castle], 18, 55, 18, 15);
      c.fence();
    }
  };


  /* ================= BAMBOO JUNGLE ================= */
  const bamboo = {
    id: 'jungle', name: 'Bamboo Jungle', icon: '🎋', blurb: 'Dirt trails and streams under giant bamboo.',
    sky: 0xcfe0c8, fog: [0xc8dcc0, 40, 230], hemi: [0xf2fff0, 0x4a5a30, 0.95], sun: [0xfff6d8, 1.4],
    surf: { soil: T.jungleDirt(), grass: T.moss(), plank: T.bamboo(), hose: T.bamboo() }, side: T.rootWall(),
    postMat: mat('bambooLeg', () => M(0xffffff, { map: T.bamboo() })),
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { // seed pod
        const pod = mesh(g, SPH(R * 0.7, 14, 10), mat('pod', () => M(0x8a5a36, { roughness: 0.7 })), 0, -R * 0.3, 0); pod.scale.set(1, 0.7, 1.6);
        mesh(g, new THREE.ConeGeometry(R * 0.2, R * 0.6, 6), mat('pod', () => M(0x8a5a36)), 0, -R * 0.3, R * 1.2, Math.PI / 2);
      } else { // mossy boulder
        const r = mesh(g, new THREE.IcosahedronGeometry(R, 1), mat('rock', () => M(0x6f7368, { flatShading: true, roughness: 0.9 })), 0, 0, 0); r.scale.y = 0.75;
        const m2 = mesh(g, new THREE.SphereGeometry(R * 0.95, 12, 8, 0, TAU, 0, Math.PI / 3), mat('mossCap', () => M(0x4f7d2a, { roughness: 1 })), 0, R * 0.1, 0);
        if (kind === 'C') g.scale.set(1.1, 1.1, 1.1);
      }
      return g;
    },
    roller(R) { const g = new THREE.Group(); mesh(g, SPH(R, 16, 12), mat('coco', () => M(0x6a4a2a, { roughness: 1 }))); for (let i = 0; i < 3; i++) mesh(g, SPH(R * 0.12, 6, 4), MAT.dark, Math.cos(i * 2.1) * R * 0.25, R * 0.95, Math.sin(i * 2.1) * R * 0.25); return g; },
    mover() { // caterpillar
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) mesh(g, SPH(0.38, 12, 10), i % 2 ? mat('cat1', () => M(0x7ad03a, { roughness: 0.4 })) : mat('cat2', () => M(0x5fb02a, { roughness: 0.4 })), 0, -0.2 + Math.sin(i) * 0.08, 0.9 - i * 0.42);
      mesh(g, SPH(0.45, 12, 10), mat('cat1', () => M(0x7ad03a)), 0, 0, 1.25);
      [-1, 1].forEach(s => { mesh(g, SPH(0.08, 8, 6), MAT.dark, s * 0.18, 0.15, 1.62); mesh(g, CYL(0.03, 0.03, 0.5, 5), MAT.dark, s * 0.15, 0.55, 1.3, -0.3, 0, s * 0.3); });
      return g;
    },
    sprayer() { // bamboo water spout
      const g = new THREE.Group(), bm = mat('bambooLeg', () => M(0xffffff, { map: T.bamboo() }));
      mesh(g, CYL(0.25, 0.25, 3, 10), bm, 0, 0.2, 0);
      const head = mesh(g, CYL(0.22, 0.22, 1.6, 10), bm, 0, 1.6, 0.5, Math.PI / 2 - 0.3);
      return { obj: g, head, spin: null };
    },
    sprayCol: [0xbfe8ff, 0xffffff], mudMat: () => mat('streamM', () => M(0xffffff, { map: T.stream(), roughness: 0.05, metalness: 0.2 })),
    bouncer(r, h) { // giant bouncy mushroom
      const g = new THREE.Group();
      mesh(g, CYL(r * 0.35, r * 0.45, h, 12), mat('stalk', () => M(0xf2ead8, { roughness: 0.8 })), 0, -h / 2 - 0.8, 0);
      const cap = mesh(g, new THREE.SphereGeometry(r * 1.05, 20, 10, 0, TAU, 0, Math.PI / 2), mat('shroom', () => M(0xe2312a, { roughness: 0.4 })), 0, -1.0, 0); cap.scale.y = 0.55;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(g, SPH(r * 0.14, 8, 6), MAT.cream, Math.cos(a) * r * 0.75, -0.55, Math.sin(a) * r * 0.75); }
      g.userData.wobble = cap; return g;
    },
    scenery(c) {
      c.ground(T.stream(), 12, 0xffffff);
      const stalk = new THREE.Group(), bm = mat('bambooBig', () => { const t = T.bamboo().clone(); t.needsUpdate = true; t.repeat.set(1, 7); return M(0xffffff, { map: t }); });
      mesh(stalk, CYL(2.2, 2.4, 110, 12), bm, 0, 55, 0);
      for (let k = 0; k < 4; k++) { const l = mesh(stalk, SPH(1, 6, 4), MAT.leaf, 0, 40 + k * 15, 0, 0, k * 1.7, 0); l.geometry.translate(1, 0, 0); l.scale.set(9, 0.2, 1.4); }
      const fern = new THREE.Group(); for (let k = 0; k < 7; k++) { const f = mesh(fern, SPH(1, 6, 4), MAT.leaf2, 0, 1, 0, 0, k / 7 * TAU, 0.5); f.geometry.translate(1, 0, 0); f.scale.set(5, 0.25, 1.2); }
      const rock = new THREE.Group(); const rr = mesh(rock, new THREE.IcosahedronGeometry(5, 1), mat('rock', () => M(0x6f7368, { flatShading: true, roughness: 0.9 })), 0, 1, 0); rr.scale.y = 0.6;
      scatter(c, [stalk, stalk, stalk, fern, rock], 12, 45, 8, 7);
    }
  };

  /* ================= HOLLOW LOG ================= */
  const hollow = {
    id: 'log', name: 'Hollow Log', icon: '🪵', blurb: 'Race through a giant hollow tree trunk.',
    sky: 0x2a1a10, fog: [0x3a2414, 30, 170], hemi: [0xffe6c0, 0x2a1a10, 0.9], sun: [0xffd9a0, 1.6],
    surf: { soil: T.earth(), grass: T.heartwood(), plank: T.root(), hose: T.root() }, side: T.bark(),
    postMat: mat('rootLeg', () => M(0xffffff, { map: T.root() })),
    prop(kind, R) {
      const g = new THREE.Group();
      if (kind === 'A') { // acorn
        const n = mesh(g, SPH(R * 0.8, 16, 12), mat('acorn', () => M(0xb5763a, { roughness: 0.35 })), 0, -R * 0.2, 0); n.scale.y = 1.15;
        const cap = mesh(g, new THREE.SphereGeometry(R * 0.85, 16, 8, 0, TAU, 0, Math.PI / 2), mat('acornCap', () => M(0x6a4a2a, { roughness: 1 })), 0, R * 0.35, 0); cap.scale.y = 0.6;
        mesh(g, CYL(R * 0.08, R * 0.1, R * 0.4, 6), mat('acornCap', () => M(0x6a4a2a)), 0, R * 0.85, 0);
      } else if (kind === 'B') { // little mushroom
        mesh(g, CYL(R * 0.3, R * 0.4, R * 1.2, 10), mat('stalk', () => M(0xf2ead8)), 0, -R * 0.3, 0);
        const cp = mesh(g, new THREE.SphereGeometry(R, 16, 8, 0, TAU, 0, Math.PI / 2), mat('brownCap', () => M(0xa0623a, { roughness: 0.6 })), 0, R * 0.25, 0); cp.scale.y = 0.6;
      } else { // pinecone
        for (let i = 0; i < 6; i++) { const rr = R * (0.9 - Math.abs(i - 2) * 0.15); mesh(g, new THREE.ConeGeometry(rr, R * 0.5, 8), mat('cone', () => M(0x8a5a32, { flatShading: true })), 0, -R * 0.8 + i * R * 0.35, 0); }
      }
      return g;
    },
    roller(R) { return hollow.prop('A', R); },
    mover() { // worm
      const g = new THREE.Group(), pk = mat('worm', () => M(0xe88a8a, { roughness: 0.4 }));
      for (let i = 0; i < 7; i++) mesh(g, SPH(0.3, 10, 8), pk, Math.sin(i * 0.9) * 0.2, -0.3, 1.1 - i * 0.36);
      [-1, 1].forEach(s => mesh(g, SPH(0.06, 6, 4), MAT.dark, s * 0.12, -0.15, 1.35));
      return g;
    },
    sprayer() { // knot hole that blows a gust of leaves
      const g = new THREE.Group();
      mesh(g, CYL(0.9, 1.1, 2.6, 12), mat('rootLeg', () => M(0xffffff, { map: T.root() })), 0, 0.3, 0);
      const head = mesh(g, new THREE.TorusGeometry(0.55, 0.22, 8, 14), MAT.dark, 0, 1.4, 0.8);
      return { obj: g, head, spin: null };
    },
    sprayCol: [0x9a6a2a, 0x6fa03c, 0xd9a050], air: true, mudMat: () => mat('sapM', () => M(0xffffff, { map: T.sap(), roughness: 0.1 })),
    bouncer(r, h) { // springy shelf fungus on a root pillar
      const g = new THREE.Group();
      mesh(g, CYL(r * 0.5, r * 0.6, h, 10), mat('rootLeg', () => M(0xffffff, { map: T.root() })), 0, -h / 2 - 0.6, 0);
      const f = mesh(g, CYL(r, r * 0.8, 1.2, 20), mat('fungus', () => M(0xf08a2a, { roughness: 0.5 })), 0, -0.6, 0);
      mesh(g, new THREE.TorusGeometry(r * 0.7, 0.15, 6, 20), mat('fungusRing', () => M(0xffd27a)), 0, 0.02, 0, Math.PI / 2);
      g.userData.wobble = f; return g;
    },
    scenery(c) {
      c.ground(T.bark(), 14, 0x8a6a50);
      // the inside of the trunk: rings of bark arching over the track
      const ring = new THREE.Group(), bk = mat('barkIn', () => { const t = T.bark().clone(); t.needsUpdate = true; t.repeat.set(6, 1); return M(0xffffff, { map: t, side: THREE.DoubleSide, roughness: 1 }); });
      mesh(ring, new THREE.CylinderGeometry(22, 22, 7.5, 28, 1, true), bk, 0, 0, 0, Math.PI / 2, 0, 0);
      const list = [], P = c.L.path;
      for (let i = 0; i < P.length; i += 3) { const p = P[i]; if (p.air) continue; list.push({ x: p.x, y: p.y - 4, z: p.z, ry: p.yaw }); }
      c.place(ring, list);
      // shafts of light through holes in the bark
      const beam = new THREE.Group(); const lm = mat('shaft', () => new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
      mesh(beam, new THREE.CylinderGeometry(1.5, 5, 30, 12, 1, true), lm, 0, 0, 0, 0.35, 0, 0);
      const bl = []; for (let i = 10; i < P.length; i += 22) { const p = P[i]; bl.push({ x: p.x, y: p.y + 6, z: p.z, ry: rnd() * TAU }); }
      c.place(beam, bl);
      // mushrooms and roots growing from the walls
      const sh = new THREE.Group(); mesh(sh, CYL(0.6, 0.8, 4, 8), mat('stalk', () => M(0xf2ead8)), 0, 2, 0); const cp = mesh(sh, new THREE.SphereGeometry(2.5, 12, 6, 0, TAU, 0, Math.PI / 2), mat('glowCap', () => M(0x9ad8ff, { emissive: 0x2a6a8a, roughness: 0.5 })), 0, 4, 0); cp.scale.y = 0.6;
      const sl = []; for (let i = 5; i < P.length; i += 7) { const p = P[i], s = (i % 14 < 7 ? 1 : -1); sl.push({ x: p.x + Math.cos(p.yaw) * 13 * s, y: p.y - 6, z: p.z - Math.sin(p.yaw) * 13 * s, ry: rnd() * TAU, s: 0.7 + rnd() * 0.6 }); }
      c.place(sh, sl);
    }
  };

  return [garden, bamboo, hollow, kitchen, bathroom, toyroom, garage, playground];
};
