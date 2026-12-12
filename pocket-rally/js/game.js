/* Pocket Rally: Garden Grand Prix. One file, three.js r15x global build. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const wrapAng = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const QS = new URLSearchParams(location.search);
  const BOT = QS.has('bot'), NORENDER = QS.has('norender');

  /* ---------- physics constants ---------- */
  const GRAV = 30, MAXSPD = 20, PADSPD = 23, POTSPD = 18, STEER = 2.3, CAR_HALF = 0.6;
  const SURF = { soil: 1, grass: 0.97, plank: 1.02, hose: 1, sand: 0.75 };

  /* ---------- save data ---------- */
  const SAVE_KEY = 'pocketRally.v2';
  let save = { stars: {}, best: {}, paint: 0, mute: false, coins: 0, up: {} };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { }
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } };
  /* ---------- car upgrades (bought with coins in the Garage) ---------- */
  const UPGRADES = [
    { id: 'engine', name: 'Engine', icon: '🔥', fx: 'Higher top speed' },
    { id: 'tires', name: 'Tires', icon: '🛞', fx: 'Sharper steering, less mud slowdown' },
    { id: 'turbo', name: 'Turbo', icon: '🚀', fx: 'Faster start, longer boosts' },
    { id: 'bumper', name: 'Bumper', icon: '🛡️', fx: 'Bumps knock you around less' },
    { id: 'magnet', name: 'Coin Magnet', icon: '🧲', fx: 'Pulls in coins from further away' }
  ];
  const UP_COST = [40, 90, 160, 260, 400], UP_MAX = UP_COST.length;
  const UPQ = new URLSearchParams(location.search).get('up');
  const upLv = id => UPQ != null ? Math.min(UP_MAX, +UPQ || 0) : Math.min(UP_MAX, (save.up && save.up[id]) || 0);
  const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);

  const PAINTS = [
    { name: 'Cherry', c: 0xc8160e, need: 0 },
    { name: 'Sky', c: 0x2f7fe0, need: 0 },
    { name: 'Lime', c: 0x6cc93a, need: 4 },
    { name: 'Sunflower', c: 0xf5c21b, need: 10 },
    { name: 'Grape', c: 0x8a4fd6, need: 18 },
    { name: 'Bubblegum', c: 0xff7fbf, need: 26 },
    { name: 'Tangerine', c: 0xff7a1a, need: 34 },
    { name: 'Mint', c: 0x5fe0c0, need: 42 },
    { name: 'Midnight', c: 0x222a44, need: 52 },
    { name: 'Chrome', c: 0xd8dde0, need: 80, metal: true },
    { name: 'Gold', c: 0xd9a520, need: 96, metal: true }
  ];

  /* ---------- canvas textures ---------- */
  function canvasTex(size, draw, rep) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); draw(g, size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rep) t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 4;
    if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function specks(g, s, n, cols, rmin, rmax) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = cols[(Math.random() * cols.length) | 0];
      g.beginPath(); g.arc(Math.random() * s, Math.random() * s, rmin + Math.random() * (rmax - rmin), 0, TAU); g.fill();
    }
  }
  const TEX = {
    soil: canvasTex(256, (g, s) => { g.fillStyle = '#5b3a24'; g.fillRect(0, 0, s, s); specks(g, s, 500, ['#553620', '#62402a', '#4e321e', '#664530'], 2, 7); specks(g, s, 300, ['#4a2e1b', '#6b4630'], 0.5, 1.5); specks(g, s, 14, ['#7a6a5a', '#6e6258'], 1.5, 3); }),
    grass: canvasTex(256, (g, s) => { g.fillStyle = '#4c9a2c'; g.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { g.strokeStyle = ['#3d8524', '#5db336', '#6fc443', '#367a1f'][i % 4]; g.lineWidth = 1.5; const x = Math.random() * s, y = Math.random() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 3, y - 4 - Math.random() * 6); g.stroke(); } }),
    wood: canvasTex(256, (g, s) => { g.fillStyle = '#a77b52'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(${70 + Math.random() * 40},${40 + Math.random() * 25},20,${0.12 + Math.random() * 0.18})`; g.fillRect(0, y, s, 1 + Math.random() * 2); } for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(60,35,18,.35)'; g.beginPath(); g.ellipse(Math.random() * s, Math.random() * s, 10, 4, 0, 0, TAU); g.stroke(); } }),
    plank: canvasTex(256, (g, s) => { g.fillStyle = '#c49a68'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 2) { g.fillStyle = `rgba(90,55,25,${Math.random() * 0.15})`; g.fillRect(0, y, s, 1); } g.fillStyle = 'rgba(60,35,15,.6)'; for (let y = 0; y < s; y += 64) g.fillRect(0, y, s, 3); g.fillStyle = '#5a3a1e'; for (let y = 32; y < s; y += 64) { g.beginPath(); g.arc(20, y, 3, 0, TAU); g.arc(s - 20, y, 3, 0, TAU); g.fill(); } }),
    hose: canvasTex(128, (g, s) => { g.fillStyle = '#f0661c'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 16) { g.fillStyle = 'rgba(120,30,0,.35)'; g.fillRect(0, y, s, 4); g.fillStyle = 'rgba(255,200,150,.25)'; g.fillRect(0, y + 6, s, 3); } g.fillStyle = 'rgba(40,120,40,.9)'; g.fillRect(s * 0.47, 0, s * 0.06, s); }),
    mud: canvasTex(128, (g, s) => { g.fillStyle = '#3a2414'; g.fillRect(0, 0, s, s); specks(g, s, 60, ['#2b190d', '#4a3020', '#5b4030'], 4, 14); specks(g, s, 30, ['rgba(255,255,255,.12)'], 1, 4); }),
    pad: canvasTex(256, (g, s) => { g.fillStyle = '#f6c51a'; g.fillRect(0, 0, s, s); g.fillStyle = '#6b4a26'; for (let i = 0; i < 3; i++) { const y = 40 + i * 70; g.beginPath(); g.moveTo(30, y + 40); g.lineTo(s / 2, y); g.lineTo(s - 30, y + 40); g.lineTo(s - 30, y + 62); g.lineTo(s / 2, y + 22); g.lineTo(30, y + 62); g.fill(); } g.strokeStyle = '#c68f0a'; g.lineWidth = 10; g.strokeRect(5, 5, s - 10, s - 10); }),
    boost: canvasTex(256, (g, s) => { g.fillStyle = '#1aa6e6'; g.fillRect(0, 0, s, s); g.fillStyle = '#e8fbff'; for (let i = 0; i < 2; i++) { const y = 50 + i * 100; g.beginPath(); g.moveTo(50, y + 60); g.lineTo(s / 2, y); g.lineTo(s - 50, y + 60); g.lineTo(s - 50, y + 85); g.lineTo(s / 2, y + 28); g.lineTo(50, y + 85); g.fill(); } g.strokeStyle = '#0b6fa0'; g.lineWidth = 10; g.strokeRect(5, 5, s - 10, s - 10); }),
    terracotta: canvasTex(128, (g, s) => { g.fillStyle = '#c8673a'; g.fillRect(0, 0, s, s); specks(g, s, 300, ['#b65a30', '#d47a4a', '#a9532c'], 0.5, 2); }),
    check: canvasTex(64, (g, s) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 16, y * 16, 16, 16); } })
  };
  const texRep = (t, x, y) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };

  /* ---------- renderer ---------- */
  const ICON = QS.has('icon');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: ICON, preserveDrawingBuffer: ICON });
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(DPR);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace; else renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.NoToneMapping;
  $('#game').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 600);
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 74 : 62; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  const hemi = new THREE.HemisphereLight(0xffffff, 0x5a4a30, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.6); sun.position.set(30, 60, 20); scene.add(sun); scene.add(sun.target);

  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o));
  const MAT = {
    wood: M(0xffffff, { map: TEX.wood }),
    post: M(0x8d6a48), dark: M(0x22201e), tire: M(0x1c1c1c, { roughness: 0.9 }),
    cream: M(0xfff0d0), chrome: M(0xdddddd, { metalness: 0.8, roughness: 0.25 }),
    tomato: M(0xe2311d, { roughness: 0.35 }), stem: M(0x3e8a2a), leaf: M(0x3f8f2c, { roughness: 0.8 }), leafI: M(0xffffff, { roughness: 0.8, flatShading: true }), leaf2: M(0x2f7a24),
    cabbage: M(0x9fd27a, { roughness: 0.6 }), cabbage2: M(0x7fbf5c), pumpkin: M(0xf08a1c, { roughness: 0.5 }),
    shell: M(0xb5763a, { roughness: 0.4 }), snail: M(0xc9b08a, { roughness: 0.4 }),
    terracotta: M(0xffffff, { map: TEX.terracotta }), soilTop: M(0xffffff, { map: TEX.soil }),
    pad: M(0xffffff, { map: TEX.pad, emissive: 0x332200, roughness: 0.5 }), boost: M(0xffffff, { map: TEX.boost, emissive: 0x05303f, roughness: 0.4 }),
    mud: M(0xffffff, { map: TEX.mud, roughness: 0.25 }),
    seed: M(0xffc21a, { metalness: 0.6, roughness: 0.25, emissive: 0x6a4400 }),
    flag: M(0xff3b30, { side: THREE.DoubleSide }), flagOn: M(0x3bd16f, { side: THREE.DoubleSide, emissive: 0x0a4a1a }),
    check: M(0xffffff, { map: TEX.check, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ color: 0xe8f4ee, transparent: true, opacity: 0.12, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
    beam: M(0xe6e9e4, { metalness: 0.4, roughness: 0.5 }), metal: M(0x7f8a86, { metalness: 0.6, roughness: 0.4 }),
    sunPetal: M(0xffcf1f), sunCenter: M(0x5a3a14), fence: M(0xf2ead8),
    shadow: new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })
  };
  const GROUND_Y = -16;
  const WORLDS = window.makeWorlds({ THREE, M, canvasTex, specks, rnd, TAU, GY: GROUND_Y, TEX, MAT });
  const worldOf = def => WORLDS.find(w => w.id === def.world) || WORLDS[0];

  /* ---------- audio ---------- */
  const Audio = (() => {
    let ctx = null, eng = null, engGain = null, filt = null, master = null;
    function init() {
      if (ctx) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      master = ctx.createGain(); master.gain.value = save.mute ? 0 : 0.7; master.connect(ctx.destination);
      eng = ctx.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 60;
      filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 500;
      engGain = ctx.createGain(); engGain.gain.value = 0;
      eng.connect(filt); filt.connect(engGain); engGain.connect(master); eng.start();
    }
    function tone(f, d, type, vol, slide) {
      if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
    }
    function noise(d, vol, freq) {
      if (!ctx) return; const t = ctx.currentTime, n = ctx.sampleRate * d, b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1000;
      const g = ctx.createGain(); g.gain.value = vol || 0.3; s.connect(f); f.connect(g); g.connect(master); s.start(t);
    }
    return {
      init,
      engine(speed, on) { if (!ctx) return; const t = ctx.currentTime; eng.frequency.setTargetAtTime(55 + speed * 5.5, t, 0.08); filt.frequency.setTargetAtTime(350 + speed * 40, t, 0.1); engGain.gain.setTargetAtTime(on ? 0.05 : 0, t, 0.15); },
      seed() { tone(1046, 0.12, 'triangle', 0.18); setTimeout(() => tone(1568, 0.16, 'triangle', 0.15), 60); },
      jump() { tone(220, 0.35, 'square', 0.08, 660); },
      bounce() { tone(300, 0.25, 'sine', 0.25, 700); },
      boost() { tone(400, 0.4, 'sawtooth', 0.06, 1200); },
      bonk() { tone(140, 0.25, 'square', 0.15, 60); noise(0.15, 0.25, 400); },
      land() { noise(0.12, 0.2, 300); },
      splash() { noise(0.4, 0.15, 2500); },
      fall() { tone(600, 0.8, 'triangle', 0.15, 80); },
      cp() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.15), i * 70)); },
      beep(hi) { tone(hi ? 880 : 440, hi ? 0.4 : 0.18, 'square', 0.1); },
      win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.18), i * 110)); },
      setMute(m) { if (master) master.gain.value = m ? 0 : 0.7; }
    };
  })();

  /* ---------- the car ---------- */
  function makeCar(paintIdx, driverIdx) {
    const p = PAINTS[paintIdx] || PAINTS[0];
    const paint = M(p.c, { roughness: 0.3, metalness: p.metal ? 0.7 : 0.1 });
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const add = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (parent || body).add(m); return m; };
    add(new THREE.BoxGeometry(1.15, 0.34, 1.9), paint, 0, 0.47, 0);
    add(new THREE.BoxGeometry(0.95, 0.24, 0.72), paint, 0, 0.72, 0.55);
    add(new THREE.BoxGeometry(1.0, 0.26, 0.5), paint, 0, 0.7, -0.68);
    add(new THREE.BoxGeometry(0.03, 0.1, 1.7), MAT.cream, 0.59, 0.47, 0);
    add(new THREE.BoxGeometry(0.03, 0.1, 1.7), MAT.cream, -0.59, 0.47, 0);
    add(new THREE.BoxGeometry(0.3, 0.02, 0.72), MAT.cream, 0, 0.845, 0.55);
    add(new THREE.BoxGeometry(0.62, 0.36, 0.42), MAT.dark, 0, 0.78, -0.18);
    add(new THREE.TorusGeometry(0.42, 0.045, 8, 18, Math.PI), MAT.chrome, 0, 0.64, -0.44);
    add(new THREE.BoxGeometry(1.25, 0.06, 0.34), paint, 0, 1.08, -0.98);
    add(new THREE.BoxGeometry(0.06, 0.3, 0.06), MAT.dark, 0.42, 0.9, -0.94);
    add(new THREE.BoxGeometry(0.06, 0.3, 0.06), MAT.dark, -0.42, 0.9, -0.94);
    const hl = M(0xfff2a0, { emissive: 0xffd94a, emissiveIntensity: 0.8 });
    add(new THREE.SphereGeometry(0.09, 10, 8), hl, 0.32, 0.56, 0.96);
    add(new THREE.SphereGeometry(0.09, 10, 8), hl, -0.32, 0.56, 0.96);
    // upgrade parts you can see
    const eL = upLv('engine'), tL = upLv('tires'), boL = upLv('turbo'), buL = upLv('bumper'), mL = upLv('magnet');
    (eL >= 1 ? [0.3, 0.16] : [0.3]).forEach(x => add(new THREE.CylinderGeometry(0.07 + eL * 0.006, 0.09 + eL * 0.008, 0.2 + eL * 0.03, 10), MAT.chrome, x, 0.42, -1.0 - eL * 0.01).rotation.x = Math.PI / 2);
    if (eL >= 3) { add(new THREE.BoxGeometry(0.34, 0.12 + (eL - 3) * 0.04, 0.3), MAT.chrome, 0, 0.9 + (eL - 3) * 0.02, 0.62); add(new THREE.BoxGeometry(0.26, 0.04, 0.02), MAT.dark, 0, 0.92 + (eL - 3) * 0.03, 0.775); }
    if (boL >= 1) { const tm = M(0x2a9df4, { roughness: 0.25, metalness: 0.5, emissive: 0x0a3a66, emissiveIntensity: 0.3 + boL * 0.1 }), r = 0.08 + boL * 0.012, len = 0.32 + boL * 0.05;
      [-1, 1].forEach(sd => { const c = add(new THREE.CylinderGeometry(r, r, len, 12), tm, sd * 0.34, 0.84 + r, -0.62); c.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(r * 0.6, r * 0.8, 0.08, 10), MAT.chrome, sd * 0.34, 0.84 + r, -0.62 - len / 2).rotation.x = Math.PI / 2; }); }
    if (buL >= 1) { const bm = buL >= UP_MAX ? M(0xffc21a, { metalness: 0.3, roughness: 0.3, emissive: 0x553300, emissiveIntensity: 0.4 }) : MAT.chrome, t = 0.08 + buL * 0.015;
      add(new THREE.BoxGeometry(1.22 + buL * 0.03, t, t), bm, 0, 0.36, 1.0 + t / 2);
      if (buL >= 3) add(new THREE.BoxGeometry(1.22 + buL * 0.03, t, t), bm, 0, 0.36, -0.98 - t / 2);
      if (buL >= 4) [-1, 1].forEach(sd => add(new THREE.BoxGeometry(t, t * 1.6, 0.16), bm, sd * 0.42, 0.42, 1.02 + t)); }
    if (mL >= 1) { const ms = 0.7 + mL * 0.12;
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), MAT.dark, -0.42, 1.2, -0.94);
      const mg = new THREE.Group(); mg.position.set(-0.42, 1.48, -0.94); mg.scale.setScalar(ms); body.add(mg);
      const red = M(0xe02020, { roughness: 0.4 }), tip = M(0xe8e8e8, { metalness: 0.6, roughness: 0.3 });
      const hs = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 16, Math.PI), red); hs.rotation.z = Math.PI; mg.add(hs);
      [-1, 1].forEach(sd => { const tp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), tip); tp.position.set(sd * 0.11, 0.02, 0); mg.add(tp); }); }
    const drv = makeDriver(driverIdx); drv.group.position.set(0, 0, -0.12); body.add(drv.group);
    const head = drv.head, tail = drv.tail;
    // wheels
    const wheels = [];
    [[0.68, 0.32, 0.62], [-0.68, 0.32, 0.62], [0.7, 0.4, -0.6], [-0.7, 0.4, -0.6]].forEach(([x, r, z]) => {
      const w = new THREE.Group(); w.position.set(x, r, z); g.add(w);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.36, 18), MAT.tire); tire.rotation.z = Math.PI / 2; w.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.38, 12), MAT.cream); hub.rotation.z = Math.PI / 2; w.add(hub);
      const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, r * 0.9), paint); w.add(bolt);
      w.scale.set(1 + tL * 0.09, 1 + tL * 0.03, 1 + tL * 0.03);
      w.userData.front = z > 0; wheels.push(w);
    });
    g.userData = { body, wheels, head, tail };
    return g;
  }

  /* ---------- drivers ---------- */
  const DRIVERS = [
    { name: 'Pip', kind: 'Mouse', need: 0 },
    { name: 'Hopper', kind: 'Frog', need: 0 },
    { name: 'Bramble', kind: 'Hedgehog', need: 0 },
    { name: 'Penny', kind: 'Penguin', need: 0 },
    { name: 'Clank', kind: 'Robot', need: 0 },
    { name: 'Coco', kind: 'Bunny', need: 6 },
    { name: 'Ziggy', kind: 'Bee', need: 15 },
    { name: 'Rex', kind: 'Dinosaur', need: 30 }
  ];
  function makeDriver(idx) {
    const d = DRIVERS[idx] || DRIVERS[0];
    const g = new THREE.Group(), head = new THREE.Group(); head.position.set(0, 1.33, 0.02); g.add(head);
    const add = (geo, mat, x, y, z, parent, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (sx) m.scale.set(sx, sy, sz); (parent || g).add(m); return m; };
    const S = (r, a, b) => new THREE.SphereGeometry(r, a || 14, b || 10);
    const eyes = (x, y, z, r) => [-1, 1].forEach(s => add(S(r || 0.035, 8, 6), MAT.dark, s * x, y, z, head));
    const bigEyes = (x, y, z, r) => [-1, 1].forEach(s => { add(S(r, 10, 8), MAT.cream, s * x, y, z, head); add(S(r * 0.5, 8, 6), MAT.dark, s * x, y, z + r * 0.7, head); });
    let tail = null;
    const torso = c => add(S(0.26), M(c), 0, 0.98, 0);
    if (d.kind === 'Mouse') {
      const fur = M(0x9a8f88, { roughness: 0.9 }), pink = M(0xf2a0a8, { roughness: 0.7 });
      torso(0x2d6fd6);
      add(S(0.24, 16, 14), fur, 0, 0, 0, head);
      add(S(0.14, 12, 10), fur, 0, -0.05, 0.2, head, 1, 0.85, 1.2);
      add(S(0.05, 8, 8), pink, 0, -0.02, 0.37, head);
      [-1, 1].forEach(s => { add(S(0.15), fur, s * 0.2, 0.2, -0.02, head, 1, 1, 0.35); add(S(0.1), pink, s * 0.2, 0.2, 0.03, head, 1, 1, 0.3); });
      eyes(0.09, 0.06, 0.2);
      const gog = add(new THREE.TorusGeometry(0.2, 0.035, 6, 20), MAT.dark, 0, 0.13, 0.05, head); gog.rotation.x = Math.PI / 2 - 0.3; gog.scale.set(1.1, 1, 1);
      const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.8, -0.3), new THREE.Vector3(0, 0.9, -0.8), new THREE.Vector3(0.2, 1.2, -1.15), new THREE.Vector3(0.1, 1.45, -1.3)]);
      tail = add(new THREE.TubeGeometry(tc, 16, 0.03, 6), pink, 0, 0, 0);
    } else if (d.kind === 'Frog') {
      const gr = M(0x5cc63a, { roughness: 0.4 });
      torso(0xf2a516);
      add(S(0.27, 16, 12), gr, 0, -0.02, 0.02, head, 1.25, 0.8, 1);
      bigEyes(0.15, 0.17, 0.08, 0.1);
      [-1, 1].forEach(s => add(S(0.12), gr, s * 0.15, 0.15, 0.04, head));
      bigEyes(0.15, 0.2, 0.1, 0.09);
      const mouth = add(new THREE.TorusGeometry(0.14, 0.018, 6, 16, Math.PI), MAT.dark, 0, -0.06, 0.24, head); mouth.rotation.z = Math.PI;
      add(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), M(0xe2312a), 0, 0.22, -0.05, head);
    } else if (d.kind === 'Hedgehog') {
      const sp = M(0x6a4428, { roughness: 0.9 }), face = M(0xe8c49a);
      torso(0x4fb84a);
      add(S(0.24, 16, 12), sp, 0, 0, -0.03, head);
      add(S(0.15), face, 0, -0.04, 0.15, head, 1, 0.9, 1.3);
      add(S(0.045, 8, 6), MAT.dark, 0, -0.03, 0.35, head);
      eyes(0.08, 0.04, 0.24);
      for (let i = 0; i < 16; i++) { const a = (i % 8) / 8 * Math.PI * 1.6 - Math.PI * 0.8, row = i < 8 ? 0 : 1; const c = add(new THREE.ConeGeometry(0.06, 0.24, 5), sp, Math.sin(a) * 0.2, 0.08 + row * 0.1 + Math.cos(a) * 0.08, -0.15 - row * 0.05, head); c.rotation.set(-1.2 - row * 0.3, 0, -Math.sin(a) * 0.9); }
    } else if (d.kind === 'Penguin') {
      const bl = M(0x1f2430, { roughness: 0.5 }), wh = M(0xffffff);
      add(S(0.27), bl, 0, 0.98, 0); add(S(0.2), wh, 0, 0.96, 0.1, null, 1, 1.1, 0.8);
      add(S(0.24, 16, 12), bl, 0, 0, 0, head);
      add(S(0.17), wh, 0, -0.03, 0.1, head, 1, 0.9, 1);
      const bk = add(new THREE.ConeGeometry(0.06, 0.16, 8), M(0xff9a1a), 0, -0.04, 0.3, head); bk.rotation.x = Math.PI / 2;
      eyes(0.08, 0.05, 0.24);
      add(new THREE.TorusGeometry(0.22, 0.06, 8, 18), M(0xe2312a), 0, 1.15, 0).rotation.x = Math.PI / 2;
    } else if (d.kind === 'Robot') {
      const mt = M(0xc8d0d6, { metalness: 0.6, roughness: 0.3 }), glow = M(0x4fd1ff, { emissive: 0x1a8ab0 });
      add(new THREE.BoxGeometry(0.42, 0.36, 0.34), M(0x3d7fd6, { metalness: 0.4, roughness: 0.4 }), 0, 0.98, 0);
      add(new THREE.BoxGeometry(0.42, 0.36, 0.36), mt, 0, 0, 0, head);
      [-1, 1].forEach(s => { add(new THREE.BoxGeometry(0.1, 0.07, 0.02), glow, s * 0.1, 0.03, 0.19, head); add(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 10), mt, s * 0.23, 0, 0, head).rotation.z = Math.PI / 2; });
      add(new THREE.BoxGeometry(0.2, 0.03, 0.02), MAT.dark, 0, -0.09, 0.19, head);
      add(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6), MAT.dark, 0, 0.3, 0, head);
      add(S(0.05, 8, 6), M(0xff3b30, { emissive: 0xaa0000 }), 0, 0.44, 0, head);
    } else if (d.kind === 'Bunny') {
      const fur = M(0xf6f2ee, { roughness: 0.9 }), pink = M(0xf5a8c0);
      torso(0xff7fbf);
      add(S(0.24, 16, 14), fur, 0, 0, 0, head);
      add(S(0.11), fur, 0, -0.07, 0.18, head, 1.2, 0.9, 1);
      add(S(0.04, 8, 6), pink, 0, -0.03, 0.29, head);
      eyes(0.09, 0.06, 0.2);
      [-1, 1].forEach(s => { const e = add(S(0.08), fur, s * 0.1, 0.36, -0.03, head, 0.8, 3, 0.5); e.rotation.z = -s * 0.15; const i = add(S(0.05), pink, s * 0.1, 0.36, 0.0, head, 0.8, 3, 0.4); i.rotation.z = -s * 0.15; });
      tail = add(S(0.1), fur, 0, 0.85, -0.4);
    } else if (d.kind === 'Bee') {
      const y = M(0xffd21f, { roughness: 0.4 }), k = M(0x1f1f24);
      add(S(0.26), y, 0, 0.98, 0); add(new THREE.TorusGeometry(0.24, 0.05, 6, 18), k, 0, 0.98, 0).rotation.x = Math.PI / 2;
      add(S(0.24, 16, 12), y, 0, 0, 0, head);
      add(new THREE.TorusGeometry(0.23, 0.045, 6, 18), k, 0, 0.08, 0, head).rotation.x = Math.PI / 2;
      bigEyes(0.1, 0.03, 0.15, 0.07);
      [-1, 1].forEach(s => { add(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), k, s * 0.08, 0.32, 0.05, head).rotation.z = -s * 0.4; add(S(0.04, 8, 6), k, s * 0.14, 0.46, 0.05, head); const w = add(S(0.2), M(0xe8f6ff, { transparent: true, opacity: 0.6 }), s * 0.28, 1.12, -0.15, null, 1, 0.5, 0.2); w.rotation.z = s * 0.5; });
    } else { // Dinosaur
      const gr = M(0x3fae6a, { roughness: 0.5 }), belly = M(0xe8f0a0);
      torso(0xf3a51f);
      add(S(0.22, 16, 12), gr, 0, 0, 0, head);
      add(S(0.17), gr, 0, -0.05, 0.2, head, 1, 0.8, 1.4);
      [-1, 1].forEach(s => add(S(0.025, 6, 4), MAT.dark, s * 0.06, -0.01, 0.43, head));
      eyes(0.1, 0.08, 0.15, 0.04);
      for (let i = 0; i < 4; i++) { const c = add(new THREE.ConeGeometry(0.06, 0.15, 4), M(0xf3a51f), 0, 0.2 - i * 0.07, -0.05 - i * 0.08, head); c.rotation.x = -0.4 - i * 0.3; }
      const tc = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.85, -0.3), new THREE.Vector3(0, 0.8, -0.8), new THREE.Vector3(0, 0.95, -1.25)]);
      tail = add(new THREE.TubeGeometry(tc, 12, 0.08, 8), gr, 0, 0, 0);
    }
    return { group: g, head, tail };
  }

  /* ---------- particles ---------- */
  const PMAX = 600;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), pSize = new Float32Array(PMAX), pAlpha = new Float32Array(PMAX);
  const pVel = new Float32Array(PMAX * 3), pLife = new Float32Array(PMAX), pMax = new Float32Array(PMAX), pGrav = new Float32Array(PMAX), pS0 = new Float32Array(PMAX);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('pcolor', new THREE.BufferAttribute(pCol, 3));
  pGeo.setAttribute('psize', new THREE.BufferAttribute(pSize, 1));
  pGeo.setAttribute('palpha', new THREE.BufferAttribute(pAlpha, 1));
  const pMat = new THREE.ShaderMaterial({
    uniforms: { scale: { value: innerHeight * DPR * 0.5 } },
    vertexShader: 'attribute vec3 pcolor;attribute float psize;attribute float palpha;varying vec3 vC;varying float vA;uniform float scale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=psize*scale/-mv.z;gl_Position=projectionMatrix*mv;vC=pcolor;vA=palpha;}',
    fragmentShader: 'varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-0.5;float r=length(d);if(r>0.5)discard;gl_FragColor=vec4(vC,vA*smoothstep(0.5,0.15,r));}',
    transparent: true, depthWrite: false
  });
  const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; scene.add(points);
  let pNext = 0;
  const tmpC = new THREE.Color();
  function emit(x, y, z, vx, vy, vz, col, size, life, grav) {
    const i = pNext; pNext = (pNext + 1) % PMAX;
    pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z;
    pVel[i * 3] = vx; pVel[i * 3 + 1] = vy; pVel[i * 3 + 2] = vz;
    tmpC.set(col); pCol[i * 3] = tmpC.r; pCol[i * 3 + 1] = tmpC.g; pCol[i * 3 + 2] = tmpC.b;
    pS0[i] = size; pSize[i] = size; pLife[i] = life; pMax[i] = life; pGrav[i] = grav == null ? 0 : grav; pAlpha[i] = 1;
  }
  function burst(x, y, z, n, col, spd, size, life, grav) {
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, u = Math.random(); emit(x, y, z, Math.cos(a) * spd * u, spd * (0.4 + Math.random() * 0.8), Math.sin(a) * spd * u, Array.isArray(col) ? col[k % col.length] : col, size * (0.6 + Math.random() * 0.8), life * (0.6 + Math.random() * 0.6), grav); }
  }
  function updateParticles(dt) {
    for (let i = 0; i < PMAX; i++) {
      if (pLife[i] <= 0) { if (pAlpha[i] !== 0) { pAlpha[i] = 0; pSize[i] = 0; } continue; }
      pLife[i] -= dt; const t = pLife[i] / pMax[i];
      pVel[i * 3 + 1] -= pGrav[i] * dt;
      pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      pAlpha[i] = Math.min(1, t * 2); pSize[i] = pS0[i] * (1.4 - t * 0.4);
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.pcolor.needsUpdate = true;
    pGeo.attributes.psize.needsUpdate = true; pGeo.attributes.palpha.needsUpdate = true;
  }

  /* ---------- level building ---------- */
  // dusk and night change the light of any world
  const MOODS = {
    dusk: { sky: 0xf4c49a, fog: 0xf0b88e, hemi: [0xffe0c0, 0x5a3a28, 0.85], sun: [0xffb36b, 1.7] },
    night: { sky: 0x1d2a44, fog: 0x1d2a44, hemi: [0x9fb4ff, 0x2a2018, 0.75], sun: [0xbcd0ff, 1.0], lamps: true }
  };
  let level = null; // built level data
  let levelGroup = null;

  function disposeLevel() {
    if (!levelGroup) return;
    scene.remove(levelGroup);
    levelGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.userData && o.material.userData.temp) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (Array.isArray(o.material)) o.material.forEach(m => { if (m.userData.temp) { if (m.map) m.map.dispose(); m.dispose(); } }); });
    levelGroup = null;
  }

  function tempMat(map, rx, ry, extra) { const m = M(0xffffff, Object.assign({ map: texRep(map, rx, ry) }, extra)); m.userData.temp = true; return m; }

  function buildLevel(idx) {
    disposeLevel();
    seed = 1000 + idx * 77;
    const def = window.LEVELS[idx], W = worldOf(def), mood = MOODS[def.mood] || {};
    const G = new THREE.Group(); levelGroup = G; scene.add(G);
    const fog = W.fog;
    scene.background = new THREE.Color(mood.sky || W.sky); scene.fog = new THREE.Fog(mood.fog || fog[0], fog[1], fog[2]);
    const hm = mood.hemi || W.hemi, sn = mood.sun || W.sun;
    hemi.color.set(hm[0]); hemi.groundColor.set(hm[1]); hemi.intensity = hm[2];
    sun.color.set(sn[0]); sun.intensity = sn[1];

    const L = { def, idx, W, plats: [], pads: [], obs: [], seeds: [], cps: [], path: [], muds: [], sprays: [], finishPlat: null, start: null, total: 0, minTop: 0, length: 0 };
    const cur = { x: 0, y: 0, z: 0, yaw: 0 };
    const fwd = yaw => [Math.sin(yaw), Math.cos(yaw)];
    const rgt = yaw => [-Math.cos(yaw), Math.sin(yaw)];
    const posts = [], sprouts = [];
    const pushPath = (x, y, z, yaw, air) => { const last = L.path[L.path.length - 1]; if (last) L.length += Math.hypot(x - last.x, z - last.z); L.path.push({ x, y, z, yaw, air: !!air, d: L.length }); };

    function addBox(len, w, o, yaw) {
      const [fx, fz] = fwd(yaw), [rx, rz] = rgt(yaw);
      const cx = cur.x + fx * len / 2, cz = cur.z + fz * len / 2, cy = cur.y;
      const surf = o.surf || 'soil';
      const p = { shape: 'box', cx, cy, cz, w, len, yaw, sin: Math.sin(yaw), cos: Math.cos(yaw), surf, walls: o.walls !== false && o.k === 'bed' && surf !== 'hose' && surf !== 'plank', o };
      if (o.walls === true) p.walls = true;
      L.plats.push(p);
      // mesh
      let mesh;
      if (surf === 'hose') {
        const geo = new THREE.CylinderGeometry(w / 2, w / 2, len + 0.6, 20, 1);
        mesh = new THREE.Mesh(geo, tempMat(W.surf.hose || TEX.hose, 1, len / 4)); mesh.rotation.order = 'YXZ'; mesh.rotation.y = yaw; mesh.rotation.x = Math.PI / 2;
        mesh.position.set(cx, cy - w / 2, cz);
        mesh.scale.set(1, 1, 0.7); // flatten a little
        mesh.position.y = cy - w / 2 * 0.7;
        // supports
        for (let s = -len / 2 + 3; s <= len / 2 - 2; s += 10) posts.push([cx + fx * s, cy - w * 0.7, cz + fz * s, 0.25]);
      } else {
        const th = surf === 'plank' ? 0.4 : 1.1;
        const top = tempMat(W.surf[surf] || TEX[surf], surf === 'plank' ? 1 : w / 7, len / 7);
        const side = tempMat(W.side || TEX.wood, len / 6, 0.4);
        const end = tempMat(W.side || TEX.wood, w / 6, 0.4);
        const mats = (W.bedMats && W.bedMats(surf, top, side, end)) || [side, side, top, side, end, end];
        mesh = new THREE.Mesh(new THREE.BoxGeometry(w, th, len), mats);
        mesh.rotation.y = yaw; mesh.position.set(cx, cy - th / 2, cz);
        if (p.walls) {
          [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, len), side); b.position.set(s * (w / 2 + 0.17), th / 2 + 0.2, 0); mesh.add(b); });
        }
        const pw = surf === 'plank' ? 0.2 : 0.35;
        for (let s = -len / 2 + 1; s <= len / 2 - 0.5; s += Math.max(6, len / Math.ceil(len / 12))) [-1, 1].forEach(sd => posts.push([cx + fx * s + rx * sd * (w / 2 - 0.4), cy - th, cz + fz * s + rz * sd * (w / 2 - 0.4), pw]));
        if (surf === 'soil' && W.sprouts) for (let s = -len / 2 + 2; s < len / 2 - 1; s += 2.6 + rnd() * 2) [-1, 1].forEach(sd => { if (rnd() < 0.7) sprouts.push([cx + fx * s + rx * sd * (w / 2 - 0.6 - rnd() * 0.5), cy, cz + fz * s + rz * sd * (w / 2 - 0.6 - rnd() * 0.5), rnd() * TAU]); });
      }
      G.add(mesh); p.mesh = mesh;
      return p;
    }

    // local frame helper for a box platform
    const at = (p, lx, lz) => [p.cx + p.sin * lz - p.cos * lx, p.cz + p.cos * lz + p.sin * lx];

    function addSeedsOn(p, mode) {
      if (!mode) return;
      const n = Math.max(3, Math.floor(p.len / 4.5));
      for (let i = 0; i < n; i++) {
        const lz = -p.len / 2 + 2.5 + (p.len - 5) * (i / (n - 1));
        let lx = 0;
        if (mode === 'zig') lx = Math.sin(i * 0.9) * Math.min(2.2, p.w / 2 - 1);
        if (mode === 'left') lx = -Math.min(2, p.w / 2 - 1);
        if (mode === 'right') lx = Math.min(2, p.w / 2 - 1);
        if (!L.start && lz < -p.len / 2 + 8) continue;
        const [x, z] = at(p, lx, lz); addSeed(x, p.cy + 0.8, z);
      }
    }
    const seedGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16); seedGeo.rotateX(Math.PI / 2);
    function addSeed(x, y, z) {
      const m = new THREE.Mesh(seedGeo, MAT.seed); m.position.set(x, y, z); G.add(m);
      L.seeds.push({ x, y, z, mesh: m, got: false, ph: rnd() * TAU });
    }

    function addObstacles(p) {
      (p.o.obs || []).forEach(ob => {
        const lz = -p.len / 2 + p.len * ob.at, lx = ob.x || 0;
        const [x, z] = at(p, lx, lz);
        if (ob.t === 'veg') {
          const kind = { tomato: 'A', cabbage: 'B', pumpkin: 'C' }[ob.kind] || ob.kind;
          const R = { A: 1.5, B: 1.7, C: 1.9 }[kind];
          const m = W.prop(kind, R); m.position.set(x, p.cy + R * 0.9 + (m.userData.yOff || 0), z); m.rotation.y = rnd() * TAU; G.add(m);
          L.obs.push({ t: 'veg', x, y: p.cy + R * 0.9, z, r: R, mesh: m });
        } else if (ob.t === 'roll') {
          const R = 1.25, m = W.roller(R); G.add(m);
          L.obs.push({ t: 'roll', p, lz, r: R, range: p.w / 2 - R, spd: 3.2 + rnd() * 1.4, ph: rnd() * TAU, mesh: m, x: 0, y: p.cy + R, z: 0 });
        } else if (ob.t === 'snail') {
          const m = W.mover(); G.add(m);
          L.obs.push({ t: 'snail', p, lz, lx, r: 1.0, ph: rnd() * TAU, mesh: m, x, y: p.cy + 0.6, z });
        } else if (ob.t === 'spray') {
          const side = ob.side || 1;
          const [sx, sz] = at(p, side * (p.w / 2 + 0.6), lz);
          const sp = W.sprayer(); sp.obj.position.set(sx, p.cy, sz);
          // face across the bed
          sp.obj.rotation.y = Math.atan2(p.cos * side, -p.sin * side); G.add(sp.obj);
          L.sprays.push({ p, lz, side, x: sx, z: sz, y: p.cy + 1.7, on: false, ph: rnd() * 3, head: sp.head, spin: sp.spin === undefined ? 'y' : sp.spin });
        } else if (ob.t === 'mud') {
          const len = ob.len || 6, w = Math.min(ob.w || p.w, p.w);
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), W.mudMat()); m.rotation.x = -Math.PI / 2; m.rotation.z = p.yaw;
          const [mx, mz] = at(p, lx, lz); m.position.set(mx, p.cy + 0.02, mz); G.add(m);
          L.muds.push({ p, lz, lx, len, w });
        } else if (ob.t === 'boost') {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), MAT.boost); m.rotation.x = -Math.PI / 2; m.rotation.z = p.yaw;
          m.position.set(x, p.cy + 0.03, z); G.add(m);
          L.pads.push({ p, type: 'boost', lz0: lz - 1.5, lz1: lz + 1.5, lx0: lx - 1.5, lx1: lx + 1.5 });
        }
      });
    }

    function addFlag(p) {
      const [x, z] = at(p, -(p.w / 2 - 0.4), -p.len / 2 + 1.5);
      const g = new THREE.Group(); g.position.set(x, p.cy, z); G.add(g);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), MAT.cream); pole.position.y = 1.5; g.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), MAT.flag); flag.position.set(0.55, 2.6, 0); g.add(flag);
      g.rotation.y = p.yaw + Math.PI / 2;
      L.cps.push({ p, flag, hit: false });
    }

    function addFinish(p) {
      const lz = p.len / 2 - 4;
      const [x, z] = at(p, 0, lz);
      const g = new THREE.Group(); g.position.set(x, p.cy, z); g.rotation.y = p.yaw; G.add(g);
      [-1, 1].forEach(s => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 4.5, 8), MAT.cream); post.position.set(s * (p.w / 2 + 0.3), 2.25, 0); g.add(post); });
      const banner = new THREE.Mesh(new THREE.BoxGeometry(p.w + 0.8, 1, 0.15), MAT.check); banner.position.y = 4.3; g.add(banner);
      const line = new THREE.Mesh(new THREE.PlaneGeometry(p.w, 1), MAT.check); line.rotation.x = -Math.PI / 2; line.position.y = 0.04; g.add(line);
      L.finishPlat = p; L.finishLz = lz;
    }

    function addJumpPad(p, v) {
      const lz1 = p.len / 2 - 0.6, lz0 = lz1 - 3;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(p.w, 6), 3), MAT.pad); m.rotation.x = -Math.PI / 2; m.rotation.z = p.yaw;
      const [x, z] = at(p, 0, (lz0 + lz1) / 2); m.position.set(x, p.cy + 0.035, z); G.add(m);
      L.pads.push({ p, type: 'jump', lz0, lz1, lx0: -p.w / 2, lx1: p.w / 2, v });
    }

    // ---- lay out the track
    const T = def.track;
    let lastPlat = null;
    for (let i = 0; i < T.length; i++) {
      const s = T[i];
      if (s.k === 'bed' || s.k === 'curve') {
        const w = s.w || 8;
        if (s.shift) { const [rx, rz] = rgt(cur.yaw); cur.x += rx * s.shift; cur.z += rz * s.shift; }
        if (s.dy) cur.y += s.dy;
        if (s.k === 'bed') {
          const p = addBox(s.len, w, s, cur.yaw);
          for (let d = 0; d <= s.len; d += 2) { const [fx, fz] = fwd(cur.yaw); pushPath(cur.x + fx * d, cur.y, cur.z + fz * d, cur.yaw); }
          const [fx, fz] = fwd(cur.yaw); cur.x += fx * s.len; cur.z += fz * s.len;
          addSeedsOn(p, s.seeds); addObstacles(p);
          if (s.cp) addFlag(p);
          if (s.finish) addFinish(p);
          if (!L.start) L.start = { p, lz: -s.len / 2 + 4 };
          lastPlat = p;
        } else {
          const n = Math.max(3, Math.round(Math.abs(s.deg) / 10)), pl = s.len / n, step = -s.deg * Math.PI / 180 / n;
          for (let k = 0; k < n; k++) {
            cur.yaw += step / 2;
            // back up a little so the pieces overlap with no cracks on the outside of the bend
            const ov = Math.abs(Math.tan(step)) * w / 2 + 0.3;
            const [fx, fz] = fwd(cur.yaw); cur.x -= fx * ov; cur.z -= fz * ov;
            const piece = Object.assign({}, s, { k: 'curve', obs: k === Math.floor(n / 2) ? s.obs : null, walls: false });
            const p = addBox(pl + ov * 2, w, piece, cur.yaw);
            for (let d = ov; d <= pl + ov; d += 2) pushPath(cur.x + fx * d, cur.y, cur.z + fz * d, cur.yaw);
            cur.x += fx * (pl + ov); cur.z += fz * (pl + ov);
            cur.yaw += step / 2;
            if (s.seeds) { const [x, z] = at(p, s.seeds === 'zig' ? Math.sin(k) * 1.5 : 0, 0); addSeed(x, p.cy + 0.8, z); }
            addObstacles(p);
            lastPlat = p;
          }
        }
      } else if (s.k === 'gap') {
        const nx = T[i + 1] || {};
        const dy = s.dy || 0;
        const land = nx.k === 'pots' ? 3.2 : 4;
        const dist = 2.1 + s.len + land, t = dist / PADSPD, v = (dy + GRAV / 2 * t * t) / t;
        if (lastPlat && lastPlat.shape === 'box') addJumpPad(lastPlat, v);
        const [fx, fz] = fwd(cur.yaw);
        const sx = cur.x - fx * 2.1, sz = cur.z - fz * 2.1, sy = cur.y;
        for (let k = 1; k < 8; k++) { const tt = t * k / 8; pushPath(sx + fx * PADSPD * tt, sy + v * tt - GRAV / 2 * tt * tt, sz + fz * PADSPD * tt, cur.yaw, true); }
        if (s.seeds) [0.3, 0.5, 0.7].forEach(f => { const tt = t * f; addSeed(sx + fx * PADSPD * tt, sy + v * tt - GRAV / 2 * tt * tt + 0.6, sz + fz * PADSPD * tt); });
        cur.x += fx * s.len; cur.z += fz * s.len; cur.y += dy;
      } else if (s.k === 'pots') {
        const r = s.r || 3.2, spacing = 10;
        const [fx, fz] = fwd(cur.yaw), [rx, rz] = rgt(cur.yaw);
        const pots = [];
        s.offsets.forEach((off, k) => {
          const cx = cur.x + fx * (r + k * spacing) + rx * off, cz = cur.z + fz * (r + k * spacing) + rz * off;
          const p = { shape: 'circle', cx, cy: cur.y, cz, r, yaw: cur.yaw, sin: Math.sin(cur.yaw), cos: Math.cos(cur.yaw), surf: 'soil', bounce: true, o: s };
          L.plats.push(p); pots.push(p);
          const h = cur.y - GROUND_Y;
          const bo = W.bouncer(r, h); bo.position.set(cx, cur.y, cz); G.add(bo); p.wob = bo.userData.wobble || bo; p.wobT = 0;
          const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.35, r * 0.55, 24), MAT.pad); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, cur.y + 0.08, cz); G.add(ring);
          pushPath(cx, cur.y, cz, cur.yaw);
          if (s.seeds && k > 0) { const pp = pots[k - 1]; addSeed((cx + pp.cx) / 2, cur.y + 1.6, (cz + pp.cz) / 2); }
        });
        // where each pot bounces you to
        const endX = cur.x + fx * (2 * r + (s.offsets.length - 1) * spacing + 3), endZ = cur.z + fz * (2 * r + (s.offsets.length - 1) * spacing + 3);
        pots.forEach((p, k) => { const n = pots[k + 1]; p.next = n ? { x: n.cx, z: n.cz } : { x: endX + fx * 3, z: endZ + fz * 3 }; });
        cur.x += fx * (2 * r + (s.offsets.length - 1) * spacing + 3); cur.z += fz * (2 * r + (s.offsets.length - 1) * spacing + 3);
        lastPlat = pots[pots.length - 1];
      }
    }
    L.minTop = Math.min(...L.plats.map(p => p.cy));
    L.total = L.seeds.length;

    // posts and sprouts
    if (posts.length) {
      const pg = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(pg, W.postMat || MAT.post, posts.length), m4 = new THREE.Matrix4();
      posts.forEach(([x, y, z, w], i) => { const h = y - GROUND_Y; m4.compose(new THREE.Vector3(x, y - h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); im.setMatrixAt(i, m4); });
      G.add(im);
    }
    if (sprouts.length) {
      const sg = new THREE.SphereGeometry(0.3, 6, 4); sg.scale(1, 0.25, 0.55); sg.translate(0.22, 0.3, 0);
      const im = new THREE.InstancedMesh(sg, MAT.leaf, sprouts.length * 2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      sprouts.forEach(([x, y, z, r], i) => { [0, Math.PI].forEach((a, k) => { e.set(0, r + a, 0.4); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i * 2 + k, m4); }); });
      G.add(im);
    }

    buildScenery(L, W, G, def, mood);
    level = L;
    return L;
  }

  function buildScenery(L, W, G, def, mood) {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    L.path.forEach(p => { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); });
    const pad = 40; minX -= pad; maxX += pad; minZ -= pad; maxZ += pad;
    const b = { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2, W: maxX - minX, D: maxZ - minZ };
    sun.position.set(b.cx + 40, 80, b.cz + 30); sun.target.position.set(b.cx, 0, b.cz);
    const m4 = new THREE.Matrix4(), t4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color();
    const near = (x, z, d) => { for (let i = 0; i < L.path.length; i += 2) { const p = L.path[i]; if ((p.x - x) ** 2 + (p.z - z) ** 2 < d * d) return true; } return false; };
    const c = {
      G, L, b, env: def.env, mood, pal: null,
      temp: (tex, rx, ry, extra) => tempMat(tex, rx, ry, extra),
      spots(minD, maxD, sx, sz) {
        const out = [];
        for (let x = b.minX - 30; x < b.maxX + 30; x += sx) for (let z = b.minZ - 30; z < b.maxZ + 30; z += sz) {
          const px = x + (rnd() - 0.5) * sx * 0.45, pz = z + (rnd() - 0.5) * sz * 0.4;
          if (!near(px, pz, minD) && near(px, pz, maxD)) out.push([px, pz]);
        }
        return out;
      },
      // one InstancedMesh per part of the prop, so a hundred props cost a handful of draw calls
      place(proto, list) {
        proto.updateMatrixWorld(true);
        proto.traverse(o => {
          if (!o.isMesh) return;
          const im = new THREE.InstancedMesh(o.geometry, o.material, list.length);
          list.forEach((it, i) => {
            const sc = it.s || 1;
            t4.compose(v.set(it.x, it.y, it.z), q.setFromEuler(e.set(0, it.ry || 0, 0)), s3.set(sc, sc, sc));
            m4.multiplyMatrices(t4, o.matrixWorld); im.setMatrixAt(i, m4);
            if (o.userData.tint) im.setColorAt(i, col.set(it.color != null ? it.color : 0xffffff));
          });
          G.add(im);
        });
      },
      ground(tex, rep, color) {
        const gw = b.W + 400, gd = b.D + 400;
        const g = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), tempMat(tex, gw / rep, gd / rep, { color: color || 0xffffff }));
        g.rotation.x = -Math.PI / 2; g.position.set(b.cx, GROUND_Y, b.cz); G.add(g);
      },
      fence() {
        const pickets = [];
        for (let x = b.minX - 40; x <= b.maxX + 40; x += 2.2) pickets.push([x, b.minZ - 40], [x, b.maxZ + 40]);
        for (let z = b.minZ - 40; z <= b.maxZ + 40; z += 2.2) pickets.push([b.minX - 40, z], [b.maxX + 40, z]);
        const pk = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 12, 0.4), MAT.fence, pickets.length);
        pickets.forEach(([x, z], i) => { m4.compose(v.set(x, GROUND_Y + 6, z), q.identity(), s3.set(1, 1, 1)); pk.setMatrixAt(i, m4); });
        G.add(pk);
      },
      greenhouse() {
        const H = 70, x0 = b.minX - 40, x1 = b.maxX + 40, z0 = b.minZ - 40, z1 = b.maxZ + 40;
        const beams = [];
        for (let x = x0; x <= x1; x += 16) { beams.push([x, GROUND_Y + H / 2, z0, 1, H, 1], [x, GROUND_Y + H / 2, z1, 1, H, 1]); beams.push([x, GROUND_Y + H, (z0 + z1) / 2, 0.8, 0.8, z1 - z0]); }
        for (let z = z0; z <= z1; z += 16) { beams.push([x0, GROUND_Y + H / 2, z, 1, H, 1], [x1, GROUND_Y + H / 2, z, 1, H, 1]); beams.push([(x0 + x1) / 2, GROUND_Y + H, z, x1 - x0, 0.8, 0.8]); }
        [GROUND_Y + 20, GROUND_Y + 45].forEach(y => { beams.push([(x0 + x1) / 2, y, z0, x1 - x0, 0.5, 0.5], [(x0 + x1) / 2, y, z1, x1 - x0, 0.5, 0.5], [x0, y, (z0 + z1) / 2, 0.5, 0.5, z1 - z0], [x1, y, (z0 + z1) / 2, 0.5, 0.5, z1 - z0]); });
        const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.beam, beams.length);
        beams.forEach(([x, y, z, a, bb, cc], i) => { m4.compose(v.set(x, y, z), q.identity(), s3.set(a, bb, cc)); bm.setMatrixAt(i, m4); });
        G.add(bm);
        const roof = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), MAT.glass); roof.rotation.x = Math.PI / 2; roof.position.set((x0 + x1) / 2, GROUND_Y + H, (z0 + z1) / 2); G.add(roof);
      }
    };
    W.scenery(c);
    if (mood.lamps) {
      // a string of little lights along the track
      const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe9a8 }); bulbM.userData.temp = true;
      const lamps = [];
      for (let i = 0; i < L.path.length; i += 14) { const p = L.path[i]; lamps.push([p.x + Math.cos(p.yaw) * 9, p.y + 12, p.z - Math.sin(p.yaw) * 9]); }
      const lm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.6, 10, 8), bulbM, lamps.length);
      lamps.forEach(([x, y, z], i) => { m4.compose(v.set(x, y, z), q.identity(), s3.set(1, 1, 1)); lm.setMatrixAt(i, m4); });
      G.add(lm);
      const pts = lamps.map(l => new THREE.Vector3(l[0], l[1] + 0.5, l[2]));
      if (pts.length > 1) G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x222222 })));
    }
  }

  /* ---------- game state ---------- */
  let car = null, carModel = null;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), MAT.shadow); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const S = {
    mode: 'title', lvl: 0, time: 0, seeds: 0, count: 0, countT: 0, falls: 0, progIdx: 0, doneT: 0, shake: 0, toastT: 0, attract: 0
  };
  function newCar() {
    if (carModel) scene.remove(carModel);
    carModel = makeCar(save.paint, save.driver || 0); scene.add(carModel);
    car = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, vy: 0, px: 0, pz: 0, ground: null, air: false, boost: 0, cp: null, wet: 0, squash: 0, inv: 0, lean: 0, wheelRot: 0, steer: 0, airT: 0 };
  }
  function placeAt(p, lz, yaw) {
    const lx = 0;
    car.x = p.cx + p.sin * lz - p.cos * lx; car.z = p.cz + p.cos * lz + p.sin * lx; car.y = p.cy;
    car.yaw = yaw == null ? p.yaw : yaw; car.speed = 0; car.vy = 0; car.ground = p; car.air = false; car.push = { x: 0, z: 0 }; car.boost = 0; car.inv = 1.0;
  }

  /* ---------- input ---------- */
  const keys = {};
  addEventListener('keydown', e => {
    keys[e.code] = true; Audio.init();
    if ((e.code === 'KeyP' || e.code === 'Escape') && (S.mode === 'play' || S.mode === 'count')) pauseGame();
    else if ((e.code === 'KeyP' || e.code === 'Escape') && S.mode === 'paused') resumeGame();
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code) && S.mode !== 'title') e.preventDefault();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  const touch = { l: false, r: false, b: false };
  function bindHold(el, k) {
    const on = e => { e.preventDefault(); touch[k] = true; el.classList.add('on'); Audio.init(); };
    const off = e => { e.preventDefault(); touch[k] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  }
  bindHold($('#tLeft'), 'l'); bindHold($('#tRight'), 'r'); bindHold($('#tBrake'), 'b');
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  function readInput() {
    let steer = 0, brake = false;
    if (keys.ArrowLeft || keys.KeyA || touch.l) steer -= 1;
    if (keys.ArrowRight || keys.KeyD || touch.r) steer += 1;
    if (keys.ArrowDown || keys.KeyS || keys.Space || touch.b) brake = true;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) { if (!gp) continue; const ax = gp.axes[0] || 0; if (Math.abs(ax) > 0.15) steer = clamp(steer + ax, -1, 1); if (gp.buttons[0] && gp.buttons[0].pressed || gp.buttons[6] && gp.buttons[6].value > 0.3 || gp.buttons[7] && gp.buttons[7].value > 0.3) brake = true; if (gp.buttons[14] && gp.buttons[14].pressed) steer = -1; if (gp.buttons[15] && gp.buttons[15].pressed) steer = 1; if (gp.buttons[9] && gp.buttons[9].pressed && S.mode === 'play' && !S._gpP) { S._gpP = true; pauseGame(); } if (gp.buttons[9] && !gp.buttons[9].pressed) S._gpP = false; }
    if (BOT) { const b = botInput(); steer = b.steer; brake = b.brake; }
    return { steer, brake };
  }
  function botInput() {
    // test autopilot: follow the track and slide sideways around anything in the way
    const P = level.path, i = S.progIdx;
    let tgt = P[Math.min(P.length - 1, i + 3)];
    if (car.ground && car.ground.bounce) tgt = car.ground.next;
    else {
      const pp = P[Math.min(P.length - 1, i + 2)], rx = -Math.cos(pp.yaw), rz = Math.sin(pp.yaw), fx = Math.sin(pp.yaw), fz = Math.cos(pp.yaw);
      const padNear = level.pads.some(pd => pd.type === 'jump' && pd.p === car.ground && localOf(pd.p, car.x, car.z)[1] > pd.lz0 - 6);
      let lat = 0;
      if (!padNear) for (const ob of level.obs) {
        const dx = ob.x - car.x, dz = ob.z - car.z, ahead = dx * Math.sin(car.yaw) + dz * Math.cos(car.yaw);
        if (ahead < -1 || ahead > 12 || Math.abs(ob.y - car.y) > 3) continue;
        const ol = (ob.x - pp.x) * rx + (ob.z - pp.z) * rz;
        if (Math.abs(ol - lat) < ob.r + 1.6) lat = ol > 0 ? ol - (ob.r + 1.8) : ol + (ob.r + 1.8);
      }
      tgt = { x: pp.x + fx * 4 + rx * lat, z: pp.z + fz * 4 + rz * lat };
    }
    const want = Math.atan2(tgt.x - car.x, tgt.z - car.z);
    const d = wrapAng(want - car.yaw);
    return { steer: clamp(-d * 3, -1, 1), brake: false };
  }

  /* ---------- physics ---------- */
  function localOf(p, x, z) { const dx = x - p.cx, dz = z - p.cz; return [-dx * p.cos + dz * p.sin, dx * p.sin + dz * p.cos]; }
  function onPlat(p, x, z, m) {
    if (p.shape === 'circle') return (x - p.cx) ** 2 + (z - p.cz) ** 2 <= (p.r + (m || 0)) ** 2;
    const [lx, lz] = localOf(p, x, z); return Math.abs(lx) <= p.w / 2 + (m || 0) && Math.abs(lz) <= p.len / 2 + (m || 0);
  }
  function groundAt(x, z, y) {
    let best = null;
    for (const p of level.plats) {
      if (p.cy > y + 0.45) continue;
      if (!onPlat(p, x, z, 0.15)) continue;
      if (!best || p.cy > best.cy) best = p;
    }
    return best;
  }
  function blockedBy(x, z, y) {
    for (const p of level.plats) if (p.cy > y + 0.45 && p.cy - y < 6 && onPlat(p, x, z, 0)) return p;
    return null;
  }

  function bonk(nx, nz, strength) {
    if (car.inv > 0) return;
    const bu = upLv('bumper'); strength *= 1 - bu * 0.11;
    car.speed *= 0.3 + bu * 0.1; car.push.x += nx * strength; car.push.z += nz * strength;
    car.squash = 0.3; // stay on the ground so the bed walls still hold the car
    S.shake = 0.35; car.inv = 0.5; Audio.bonk();
    burst(car.x, car.y + 0.6, car.z, 14, [0xffffff, 0xffe58a], 5, 0.35, 0.5, 8);
  }

  function stepCar(dt) {
    const inp = readInput();
    car.steer = lerp(car.steer, inp.steer, Math.min(1, dt * 10));
    car.inv = Math.max(0, car.inv - dt); car.boost = Math.max(0, car.boost - dt); car.wet = Math.max(0, car.wet - dt);
    const ox = car.x, oz = car.z;
    let mud = false;
    if (!car.air && car.ground) {
      const g = car.ground;
      // mud
      for (const m of level.muds) if (m.p === g) { const [lx, lz] = localOf(g, car.x, car.z); if (Math.abs(lz - m.lz) < m.len / 2 && Math.abs(lx - m.lx) < m.w / 2) mud = true; }
      const UE = upLv('engine'), UT = upLv('tires'), UB = upLv('turbo');
      const target = (inp.brake ? 6 : MAXSPD * (1 + UE * 0.035) * (SURF[g.surf] || 1)) * (car.boost > 0 ? 1.45 + UB * 0.03 : 1) * (mud ? 0.42 + UT * 0.06 : 1);
      const rate = car.speed < target ? (car.boost > 0 ? 30 : 14 + UB * 3) : (inp.brake ? 30 : mud ? 40 : 8);
      car.speed += clamp(target - car.speed, -rate * dt, rate * dt);
      car.yaw -= car.steer * STEER * (1 + UT * 0.07) * dt * clamp(car.speed / 7, 0.3, 1) * (inp.brake ? 1.2 : 1);
      if (mud && Math.random() < 0.5) emit(car.x, car.y + 0.2, car.z, (Math.random() - 0.5) * 2, 3, (Math.random() - 0.5) * 2, 0x2b190d, 0.35, 0.5, 12);
    } else {
      car.yaw -= car.steer * STEER * 0.45 * dt;
      car.vy -= GRAV * dt;
      car.airT += dt;
    }
    const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
    car.x += (fx * car.speed + car.push.x) * dt; car.z += (fz * car.speed + car.push.z) * dt;
    const pd = Math.exp(-(4 + upLv('tires') * 0.5) * dt); car.push.x *= pd; car.push.z *= pd;
    const prevY = car.y; car.y += car.vy * dt;

    // hit the side of a higher bed
    const bl = blockedBy(car.x, car.z, car.y);
    if (bl) { car.x = ox; car.z = oz; if (car.speed > 4) { Audio.bonk(); S.shake = 0.3; } car.speed = -car.speed * 0.25; car.push.x = car.push.z = 0; }

    // ground
    if (car.air) {
      if (car.vy <= 0) {
        const g = groundAt(car.x, car.z, prevY);
        if (g && car.y <= g.cy && prevY >= g.cy - 0.6) land(g);
      }
    } else {
      const g = groundAt(car.x, car.z, car.y + 0.05);
      if (g && Math.abs(g.cy - car.y) < 0.5) { car.ground = g; car.lastG = g; car.y = g.cy; car.vy = 0; }
      else { car.air = true; car.ground = null; car.airT = 0; car.vy = Math.min(car.vy, 0); }
    }

    // walls on a bed
    if (!car.air && car.ground && car.ground.walls) {
      const g = car.ground, [lx, lz] = localOf(g, car.x, car.z), lim = g.w / 2 - CAR_HALF;
      if (Math.abs(lx) > lim) {
        const nlx = Math.sign(lx) * lim;
        car.x = g.cx + g.sin * lz - g.cos * nlx; car.z = g.cz + g.cos * lz + g.sin * nlx;
        // turn the car along the wall and scrub some speed
        const d = wrapAng(car.yaw - g.yaw); car.yaw = g.yaw + d * 0.6; car.speed *= 0.985;
        // kill any push going into the wall
        const rx = -g.cos, rz = g.sin, pv = car.push.x * rx + car.push.z * rz;
        if (pv * Math.sign(lx) > 0) { car.push.x -= rx * pv; car.push.z -= rz * pv; }
        if (Math.random() < 0.3) emit(car.x - rx * Math.sign(lx) * -0.6, car.y + 0.4, car.z - rz * Math.sign(lx) * -0.6, 0, 2, 0, 0xc9a070, 0.25, 0.3, 5);
      }
    }

    // pads
    if (!car.air && car.ground) {
      for (const pd2 of level.pads) {
        if (pd2.p !== car.ground) continue;
        const [lx, lz] = localOf(pd2.p, car.x, car.z);
        if (lz < pd2.lz0 || lz > pd2.lz1 || lx < pd2.lx0 || lx > pd2.lx1) continue;
        if (pd2.type === 'jump') {
          car.vy = pd2.v; car.speed = PADSPD; car.air = true; car.ground = null; car.airT = 0;
          car.yaw = pd2.p.yaw + wrapAng(car.yaw - pd2.p.yaw) * 0.15; // help line it up
          Audio.jump(); burst(car.x, car.y + 0.2, car.z, 16, [0xf6c51a, 0xffffff], 4, 0.35, 0.5, 6);
          break;
        } else if (car.boost < 0.9) { car.boost = 1.4 + upLv('turbo') * 0.25; Audio.boost(); toast('BOOST!'); }
      }
    }

    // sprinklers
    for (const sp of level.sprays) {
      if (!sp.on || car.air) continue;
      if (car.ground !== sp.p) continue;
      const [, lz] = localOf(sp.p, car.x, car.z);
      if (Math.abs(lz - sp.lz) < 2.6) {
        const rx = -sp.p.cos, rz = sp.p.sin;
        car.push.x += rx * -sp.side * 34 * dt; car.push.z += rz * -sp.side * 34 * dt;
        if (car.wet <= 0) Audio.splash();
        car.wet = 0.4;
      }
    }

    // obstacles
    for (const ob of level.obs) {
      const dx = car.x - ob.x, dz = car.z - ob.z, rr = ob.r + 0.75;
      if (dx * dx + dz * dz < rr * rr && car.y < ob.y + ob.r * 0.8 && car.y + 1.2 > ob.y - ob.r) {
        const d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d;
        car.x = ob.x + nx * rr; car.z = ob.z + nz * rr;
        bonk(nx, nz, ob.t === 'roll' ? 11 : 7);
      }
    }

    // seeds (coins); the magnet upgrade widens the pickup and pulls nearby coins in
    const magR2 = 1.9 + upLv('magnet') * 1.1;
    for (const s of level.seeds) {
      if (s.got) continue;
      const dx = car.x - s.x, dz = car.z - s.z, dy = car.y + 0.6 - s.y, d2 = dx * dx + dz * dz + dy * dy * 0.5;
      if (magR2 > 1.9 && d2 < magR2 * 2.5 && !s.got) { const k = Math.min(1, dt * 7); s.x += dx * k; s.z += dz * k; s.y += dy * k; s.mesh.position.x = s.x; s.mesh.position.z = s.z; }
      if (d2 < magR2) { s.got = true; s.mesh.visible = false; S.seeds++; Audio.seed(); burst(s.x, s.y, s.z, 10, [0xffd21a, 0xfff2a0], 3, 0.3, 0.45, 4); }
    }

    // checkpoints
    if (car.ground) for (const c of level.cps) if (!c.hit && c.p === car.ground) { c.hit = true; c.flag.material = MAT.flagOn; car.cp = c.p; Audio.cp(); toast('Checkpoint!'); }

    // finish
    if (car.ground && car.ground === level.finishPlat) { const [, lz] = localOf(car.ground, car.x, car.z); if (lz > level.finishLz) finish(); }

    // fell off
    if (car.y < level.minTop - 9) fell();

    // dust
    const dusty = level.W.id === 'garden' || level.W.id === 'park';
    if (dusty && !car.air && car.speed > 8 && car.ground && (car.ground.surf === 'soil' || car.ground.surf === 'grass') && Math.random() < 0.6) {
      const col = car.ground.surf === 'grass' ? 0x8fcf60 : level.W.id === 'park' ? 0xe8cf95 : 0xb08f6a;
      emit(car.x - fx * 1 + (Math.random() - 0.5), car.y + 0.15, car.z - fz * 1 + (Math.random() - 0.5), -fx * 2 + (Math.random() - 0.5) * 2, 1 + Math.random() * 1.5, -fz * 2 + (Math.random() - 0.5) * 2, col, 0.4, 0.5, 2);
    }
    if (upLv('engine') >= UP_MAX && !car.air && car.speed > 15 && Math.random() < 0.6) emit(car.x - fx * 1.1, car.y + 0.42, car.z - fz * 1.1, -fx * 2, 0.6, -fz * 2, Math.random() < 0.5 ? 0xff8a1a : 0xffd23a, 0.22, 0.22, 0);
    if (car.boost > 0) emit(car.x - fx * 1.1, car.y + 0.45, car.z - fz * 1.1, -fx * 3, 0.5, -fz * 3, Math.random() < 0.5 ? 0x5fd8ff : 0xffffff, 0.35, 0.35, 0);
  }

  function land(g) {
    car.y = g.cy; car.ground = g; car.air = false;
    const hard = -car.vy;
    car.vy = 0; car.squash = Math.min(0.35, hard * 0.03);
    if (g.bounce) {
      // bouncy pot: hop toward the next one
      const t = Math.hypot(g.next.x - g.cx, g.next.z - g.cz) / POTSPD;
      car.vy = GRAV / 2 * t; car.speed = POTSPD; car.air = true; car.ground = null; car.airT = 0;
      const want = Math.atan2(g.next.x - car.x, g.next.z - car.z);
      car.yaw = want + wrapAng(car.yaw - want) * 0.5;
      g.wobT = 0.45; Audio.bounce(); burst(car.x, car.y + 0.1, car.z, 12, [0xffffff, 0xffe58a], 4, 0.35, 0.5, 8);
      return;
    }
    if (hard > 6) { Audio.land(); burst(car.x, car.y + 0.1, car.z, 12, g.surf === 'grass' ? 0x7fbf50 : 0x8a6a4a, 4, 0.4, 0.5, 6); }
    if (car.speed > PADSPD) car.speed = PADSPD;
  }

  function fell() {
    if (BOT) { (window.__falls = window.__falls || []).push({ x: +car.x.toFixed(1), z: +car.z.toFixed(1), plat: level.plats.indexOf(car.lastG), k: car.lastG && car.lastG.o.k, surf: car.lastG && car.lastG.surf, prog: S.progIdx }); }
    S.falls++; Audio.fall();
    flash();
    const p = car.cp || level.start.p;
    if (p === level.start.p) placeAt(p, level.start.lz); else placeAt(p, -p.len / 2 + 3);
    car.speed = 6;
    camSnap = true;
  }

  /* ---------- world animation ---------- */
  function animateWorld(dt, t) {
    for (const s of level.seeds) if (!s.got) { s.mesh.rotation.y = t * 2.5 + s.ph; s.mesh.position.y = s.y + Math.sin(t * 3 + s.ph) * 0.12; }
    for (const ob of level.obs) {
      if (ob.t === 'roll') {
        const lx = Math.sin(t * ob.spd / ob.range + ob.ph) * ob.range, p = ob.p;
        ob.x = p.cx + p.sin * ob.lz - p.cos * lx; ob.z = p.cz + p.cos * ob.lz + p.sin * lx;
        ob.mesh.position.set(ob.x, ob.y, ob.z);
        const vel = Math.cos(t * ob.spd / ob.range + ob.ph) * ob.spd;
        ob.mesh.rotation.y = p.yaw; ob.mesh.rotation.z = -lx / ob.r; ob.mesh.rotation.order = 'YZX';
      } else if (ob.t === 'snail') {
        const p = ob.p, lz = ob.lz + Math.sin(t * 0.35 + ob.ph) * 3, dir = Math.cos(t * 0.35 + ob.ph);
        ob.x = p.cx + p.sin * lz - p.cos * ob.lx; ob.z = p.cz + p.cos * lz + p.sin * ob.lx;
        ob.mesh.position.set(ob.x, p.cy + 0.6, ob.z); ob.mesh.rotation.y = p.yaw + (dir > 0 ? 0 : Math.PI);
        ob.mesh.scale.z = 1 + Math.sin(t * 4 + ob.ph) * 0.06;
        if (ob.mesh.userData.spin) ob.mesh.userData.spin.rotation.z += dt * 4;
      } else if (ob.t === 'veg') { ob.mesh.rotation.y += dt * 0.1; }
    }
    for (const p of level.plats) if (p.wobT > 0) { p.wobT = Math.max(0, p.wobT - dt); const k = Math.sin(p.wobT * 30) * p.wobT * 0.9; p.wob.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5); }
    const W = level.W, air = !!W.air, sc = W.sprayCol || [0xbfe8ff, 0xffffff];
    for (const sp of level.sprays) {
      const c = (t + sp.ph) % 3.4; sp.on = c < 1.8;
      if (sp.spin) sp.head.rotation[sp.spin] += dt * (sp.on ? (air ? 20 : 8) : 1);
      if (sp.on) {
        const p = sp.p, rx = -p.cos, rz = p.sin, fx = p.sin, fz = p.cos;
        for (let k = 0; k < 4; k++) {
          const sv = (air ? 12 : 7) + Math.random() * 6, spread = (Math.random() - 0.5) * 4;
          if (air && k > 1) continue;
          emit(sp.x, sp.y + 0.2, sp.z, -sp.side * rx * sv + fx * spread, air ? Math.random() - 0.3 : 3 + Math.random() * 3, -sp.side * rz * sv + fz * spread, sc[k % sc.length], air ? 0.22 : 0.3, air ? 0.7 : 0.9, air ? 0 : 12);
        }
      }
    }
  }

  /* ---------- camera ---------- */
  let camSnap = true;
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function updateCamera(dt) {
    const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
    const spd = Math.max(0, car.speed);
    const back = 8.2 + spd * 0.08, up = 3.7 + spd * 0.04;
    const camY = Math.max(car.y, level.minTop - 3);
    const tx = car.x - fx * back, ty = camY + up, tz = car.z - fz * back;
    const lx = car.x + fx * 7, ly = camY + 0.6, lz = car.z + fz * 7;
    if (camSnap) { camPos.set(tx, ty, tz); camLook.set(lx, ly, lz); camSnap = false; }
    const k = 1 - Math.exp(-dt * 6), ky = 1 - Math.exp(-dt * 4);
    camPos.x = lerp(camPos.x, tx, k); camPos.z = lerp(camPos.z, tz, k); camPos.y = lerp(camPos.y, ty, ky);
    camLook.x = lerp(camLook.x, lx, k * 1.4); camLook.y = lerp(camLook.y, ly, ky); camLook.z = lerp(camLook.z, lz, k * 1.4);
    camera.position.copy(camPos);
    if (S.shake > 0) { S.shake -= dt; const a = S.shake * 0.6; camera.position.x += (Math.random() - 0.5) * a; camera.position.y += (Math.random() - 0.5) * a; }
    camera.lookAt(camLook);
    const baseF = innerWidth < innerHeight ? 74 : 62;
    camera.fov = lerp(camera.fov, baseF + (car.boost > 0 ? 10 : 0) + spd * 0.15, 1 - Math.exp(-dt * 3)); camera.updateProjectionMatrix();
  }

  function updateCarModel(dt, t) {
    const m = carModel, u = m.userData;
    m.position.set(car.x, car.y, car.z); m.rotation.y = car.yaw;
    car.lean = lerp(car.lean, car.air ? 0 : car.steer * Math.min(1, car.speed / 15) * 0.12, Math.min(1, dt * 8));
    u.body.rotation.z = car.lean;
    const pitch = car.air ? clamp(-car.vy * 0.025, -0.35, 0.35) : 0;
    m.rotation.x = lerp(m.rotation.x, pitch, Math.min(1, dt * 6));
    car.squash = Math.max(0, car.squash - dt * 1.5);
    const sq = Math.sin(car.squash * 9) * car.squash;
    u.body.scale.set(1 + sq * 0.4, 1 - sq, 1 + sq * 0.2);
    u.body.position.y = car.air ? 0 : Math.sin(t * 30) * 0.012 * Math.min(1, car.speed / 10);
    car.wheelRot += car.speed * dt / 0.36;
    u.wheels.forEach(w => { w.children.forEach(c => c.rotation.x = car.wheelRot); if (w.userData.front) w.rotation.y = -car.steer * 0.4; });
    u.head.rotation.y = -car.steer * 0.35; u.head.rotation.z = car.lean * 1.5;
    if (u.tail) { u.tail.rotation.z = Math.sin(t * 12) * 0.15; u.tail.rotation.x = car.air ? -0.4 : Math.sin(t * 9) * 0.06; }
    // blob shadow on whatever is below
    const g = groundAt(car.x, car.z, car.y + 0.1);
    if (g) { shadow.visible = true; const h = car.y - g.cy; shadow.position.set(car.x, g.cy + 0.04, car.z); const s = clamp(1 - h * 0.08, 0.3, 1); shadow.scale.set(s * 0.9, s * 1.2, 1); shadow.rotation.z = car.yaw; MAT.shadow.opacity = 0.35 * s; }
    else shadow.visible = false;
  }

  function updateProgress() {
    const P = level.path; let best = S.progIdx, bd = Infinity;
    for (let i = Math.max(0, S.progIdx - 10); i < Math.min(P.length, S.progIdx + 30); i++) { const p = P[i], d = (p.x - car.x) ** 2 + (p.z - car.z) ** 2 + (p.y - car.y) ** 2 * 0.3; if (d < bd) { bd = d; best = i; } }
    if (bd > 400) { for (let i = 0; i < P.length; i++) { const p = P[i], d = (p.x - car.x) ** 2 + (p.z - car.z) ** 2; if (d < bd) { bd = d; best = i; } } }
    S.progIdx = best;
    $('#progFill').style.width = (P[best].d / level.length * 100).toFixed(1) + '%';
  }

  /* ---------- flow ---------- */
  function parFor(L) { return Math.ceil(L.length / 17 + 3 + L.obs.length * 0.4 + L.muds.length + L.sprays.length * 0.3); }
  function show(id) { document.body.classList.toggle('playing', id === null); ['title', 'select', 'garage', 'how', 'pause', 'results'].forEach(s => $('#' + s).classList.toggle('hide', s !== id)); }
  function toast(t) { const el = $('#toast'); el.textContent = t; el.style.opacity = 1; S.toastT = 1.1; }
  function flash() { const f = $('#fade'); f.style.opacity = 0.8; setTimeout(() => f.style.opacity = 0, 140); }
  function big(t, hold) { const el = $('#big'); el.textContent = t; el.style.opacity = 1; el.style.transform = 'scale(1.3)'; requestAnimationFrame(() => el.style.transform = 'scale(1)'); if (!hold) setTimeout(() => { if (el.textContent === t) el.style.opacity = 0; }, 700); }

  function startLevel(i) {
    Audio.init();
    S.lvl = i; buildLevel(i); newCar();
    placeAt(level.start.p, level.start.lz); car.inv = 0;
    S.time = 0; S.seeds = 0; S.falls = 0; S.progIdx = 0; S.mode = 'count'; S.countT = 3.2; S.lastCount = 4;
    camSnap = true;
    show(null); $('#hud').classList.remove('hide'); $('#touch').classList.toggle('hide', !isTouch);
    $('#lvName').textContent = (i + 1) + '. ' + level.def.name;
    $('#hTime').textContent = '0.0'; $('#hSeeds').textContent = '0/' + level.total; $('#progFill').style.width = '0%';
  }
  function finish() {
    if (S.mode !== 'play') return;
    S.mode = 'done'; S.doneT = 0; Audio.win(); big('FINISH!', true);
    for (let k = 0; k < 6; k++) burst(car.x + (Math.random() - 0.5) * 6, car.y + 3, car.z + (Math.random() - 0.5) * 6, 20, [0xff4040, 0xffd21a, 0x40c0ff, 0x7fe050, 0xff7fbf], 8, 0.4, 1.6, 9);
  }
  function showResults() {
    const L = level, par = parFor(L), need = Math.ceil(L.total * 0.8);
    let stars = 1; if (S.seeds >= need) stars++; if (S.time <= par) stars++;
    const id = L.idx;
    const old = save.stars[id] || 0; if (stars > old) save.stars[id] = stars;
    const earned = S.seeds + Math.max(0, stars - old) * 15; save.coins = (save.coins || 0) + earned;
    if (!save.best[id] || S.time < save.best[id]) save.best[id] = +S.time.toFixed(2);
    store();
    $('#rTitle').textContent = stars === 3 ? 'Perfect Run!' : 'Finished!';
    $('#rStars').innerHTML = [0, 1, 2].map(k => k < stars ? '<b>★</b>' : '☆').join('');
    $('#rTime').textContent = S.time.toFixed(1) + 's' + (save.best[id] === +S.time.toFixed(2) ? '  (best!)' : '  (best ' + save.best[id].toFixed(1) + 's)');
    $('#rSeeds').textContent = S.seeds + ' / ' + L.total + ' coins';
    $('#rEarn').innerHTML = `+${earned} coins to spend in the Garage` + (stars > old ? ` (incl. ${(stars - old) * 15} star bonus)` : '') + `<br><small>Bank: 🪙 ${save.coins}</small>`;
    $('#rGoal').innerHTML = `⭐ Collect ${need} coins &nbsp; ⭐ Finish in ${par}s` + (S.falls ? `<br>Falls: ${S.falls}` : '');
    $('#bNext').classList.toggle('hide', id >= window.LEVELS.length - 1 || !levelUnlocked(id + 1));
    $('#hud').classList.add('hide'); $('#touch').classList.add('hide');
    show('results');
    if (BOT) window.__result = { level: id, time: S.time, seeds: S.seeds, total: L.total, falls: S.falls, stars, par };
  }
  function pauseGame() { if (S.mode !== 'play' && S.mode !== 'count') return; S.prevMode = S.mode; S.mode = 'paused'; show('pause'); Audio.engine(0, false); }
  function resumeGame() { if (S.mode !== 'paused') return; S.mode = S.prevMode; show(null); }
  function toTracks() { S.mode = 'title'; $('#hud').classList.add('hide'); $('#touch').classList.add('hide'); $('#big').style.opacity = 0; renderSelect(); show('select'); Audio.engine(0, false); attract(); }

  // a world opens once the world before it has 3 stars; tracks inside a world open one by one
  function worldUnlocked(wi) {
    if (wi === 0 || QS.has('all')) return true;
    const prev = WORLDS[wi - 1].id;
    let st = 0; window.LEVELS.forEach((L, i) => { if (L.world === prev) st += save.stars[i] || 0; });
    return st >= 3;
  }
  function levelUnlocked(i) {
    const L = window.LEVELS[i], wi = WORLDS.findIndex(w => w.id === L.world);
    if (!worldUnlocked(wi)) return false;
    const prev = window.LEVELS[i - 1];
    return QS.has('all') || !prev || prev.world !== L.world || save.stars[i - 1] > 0;
  }
  function renderSelect() {
    const box = $('#levels'); box.innerHTML = '';
    $('#starTotal').textContent = '★ ' + totalStars() + ' / ' + window.LEVELS.length * 3;
    WORLDS.forEach((W, wi) => {
      const open = worldUnlocked(wi);
      const h = document.createElement('div'); h.className = 'world' + (open ? '' : ' locked');
      h.innerHTML = `<span>${W.icon}</span> ${W.name}<small>${open ? W.blurb : '🔒 Get 3 stars in ' + WORLDS[wi - 1].name + ' to open'}</small>`;
      box.appendChild(h);
      window.LEVELS.forEach((L, i) => {
        if (L.world !== W.id) return;
        const unlocked = levelUnlocked(i), st = save.stars[i] || 0;
        const b = document.createElement('button'); b.className = 'lv' + (unlocked ? '' : ' locked');
        b.innerHTML = `<div class="num">${i + 1}</div><div class="nm">${L.name}</div><div class="st">${[0, 1, 2].map(k => k < st ? '<b>★</b>' : '★').join('')}</div><div class="bt">${save.best[i] ? 'Best ' + save.best[i].toFixed(1) + 's' : L.blurb}</div>`;
        if (unlocked) b.onclick = () => startLevel(i);
        box.appendChild(b);
      });
    });
  }
  function renderGarage() {
    const ts = totalStars();
    const dbox = $('#drivers'); dbox.innerHTML = '';
    const DICON = { Mouse: '🐭', Frog: '🐸', Hedgehog: '🦔', Penguin: '🐧', Robot: '🤖', Bunny: '🐰', Bee: '🐝', Dinosaur: '🦖' };
    DRIVERS.forEach((d, i) => {
      const ok = ts >= d.need || QS.has('all'), sel = (save.driver || 0) === i;
      const b = document.createElement('button'); b.className = 'paint' + (sel ? ' sel' : '') + (ok ? '' : ' locked');
      b.innerHTML = `<i class="emo">${DICON[d.kind]}</i>${d.name}<br><small>${d.kind}</small><br>${ok ? (sel ? '✔ Driving' : 'Pick') : '🔒 ' + d.need + '★'}`;
      if (ok) b.onclick = () => { save.driver = i; store(); renderGarage(); newCar(); placeAttract(); };
      dbox.appendChild(b);
    });
    const box = $('#paints'); box.innerHTML = '';
    PAINTS.forEach((p, i) => {
      const ok = ts >= p.need || QS.has('all');
      const b = document.createElement('button'); b.className = 'paint' + (save.paint === i ? ' sel' : '') + (ok ? '' : ' locked');
      b.innerHTML = `<i style="background:#${p.c.toString(16).padStart(6, '0')}"></i>${p.name}<br>${ok ? (save.paint === i ? '✔ Picked' : 'Pick') : '🔒 ' + p.need + '★'}`;
      if (ok) b.onclick = () => { save.paint = i; store(); renderGarage(); newCar(); placeAttract(); };
      box.appendChild(b);
    });
    $('#bank').textContent = save.coins || 0;
    const ubox = $('#ups'); ubox.innerHTML = '';
    save.up = save.up || {};
    UPGRADES.forEach(u => {
      const lv = upLv(u.id), max = lv >= UP_MAX, cost = UP_COST[lv];
      const d = document.createElement('div'); d.className = 'up' + (max ? ' max' : '');
      d.innerHTML = `<div class="ic">${u.icon}</div><div class="nm">${u.name}</div><div class="pips">${Array.from({ length: UP_MAX }, (_, k) => k < lv ? '<b>■</b>' : '■').join('')}</div><div class="fx">${u.fx}</div>`;
      const b = document.createElement('button');
      b.textContent = max ? '✔ MAXED' : 'Buy 🪙 ' + cost;
      b.disabled = !max && (save.coins || 0) < cost;
      if (!max) b.onclick = () => {
        if ((save.coins || 0) < cost) return;
        save.coins -= cost; save.up[u.id] = lv + 1; store(); Audio.init(); Audio.boost();
        renderGarage(); newCar(); placeAttract();
      };
      d.appendChild(b); ubox.appendChild(d);
    });
  }
  document.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => {
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t));
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('hide', x.id !== t.dataset.tab));
  });


  // title-screen background: the buggy cruising level 1
  function attract() { buildLevel(0); newCar(); placeAttract(); camSnap = true; }
  function placeAttract() { placeAt(level.start.p, level.start.lz + 6); car.inv = 0; S.attract = 0; }

  $('#bPlay').onclick = () => { Audio.init(); renderSelect(); show('select'); };
  $('#bGarage').onclick = () => { renderGarage(); show('garage'); };
  $('#bHow').onclick = () => show('how');
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
  $('#pauseBtn').onclick = pauseGame;
  $('#bResume').onclick = resumeGame;
  $('#bRestart').onclick = () => startLevel(S.lvl);
  $('#bQuit').onclick = toTracks;
  $('#bNext').onclick = () => startLevel(S.lvl + 1);
  $('#bRetry').onclick = () => startLevel(S.lvl);
  $('#bTracks').onclick = toTracks;
  const muteBtn = $('#muteBtn');
  const setMuteIcon = () => muteBtn.textContent = save.mute ? '🔇' : '🔊';
  muteBtn.onclick = () => { save.mute = !save.mute; store(); Audio.init(); Audio.setMute(save.mute); setMuteIcon(); };
  setMuteIcon();
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
  // Android back button (in the app): pause while racing, otherwise step back a screen
  const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (CapApp) CapApp.addListener('backButton', () => {
    const vis = id => !$('#' + id).classList.contains('hide');
    if (S.mode === 'play' || S.mode === 'count') pauseGame();
    else if (S.mode === 'paused') resumeGame();
    else if (vis('results')) toTracks();
    else if (vis('select') || vis('garage') || vis('how')) show('title');
    else CapApp.exitApp();
  });

  /* ---------- main loop ---------- */
  let last = performance.now(), T = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (BOT && QS.has('fast')) dt = 1 / 30;
    T += dt;
    if (S.toastT > 0) { S.toastT -= dt; if (S.toastT <= 0) $('#toast').style.opacity = 0; }
    if (!level) { renderer.render(scene, camera); return; }

    if (S.mode === 'title') {
      // gentle autopilot cruise on the title and menu screens
      S.attract += dt;
      const P = level.path; updateProgress();
      const tgt = P[Math.min(P.length - 1, S.progIdx + 4)];
      const want = Math.atan2(tgt.x - car.x, tgt.z - car.z);
      car.yaw += wrapAng(want - car.yaw) * Math.min(1, dt * 3);
      const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
      car.speed = 9; car.x += fx * car.speed * dt; car.z += fz * car.speed * dt;
      const g = groundAt(car.x, car.z, car.y + 0.5);
      if (g) car.y = g.cy;
      if (S.progIdx > P.length - 8 || !g) { placeAttract(); camSnap = true; }
      car.steer = 0;
      animateWorld(dt, T); updateCarModel(dt, T);
      const inGarage = !$('#garage').classList.contains('hide');
      const a = T * (inGarage ? 0.5 : 0.15), cd = inGarage ? 4.6 : 9;
      camera.position.set(car.x + Math.sin(a) * cd, car.y + (inGarage ? 2.6 : 3.5), car.z + Math.cos(a) * cd);
      camera.lookAt(car.x, car.y + (inGarage ? -1.6 : 0.8), car.z);
    } else if (S.mode === 'count') {
      S.countT -= dt;
      const n = Math.ceil(S.countT - 0.2);
      if (n !== S.lastCount) { S.lastCount = n; if (n > 0) { big(String(n)); Audio.beep(false); } else { big('GO!'); Audio.beep(true); S.mode = 'play'; } }
      animateWorld(dt, T); updateCarModel(dt, T); updateCamera(dt);
      Audio.engine(0, true);
    } else if (S.mode === 'play' || S.mode === 'done') {
      if (S.mode === 'play') S.time += dt;
      const sdt = S.mode === 'done' ? dt * 0.35 : dt;
      // substeps keep the jumps steady on slow devices
      const n = Math.ceil(sdt / (1 / 120));
      for (let k = 0; k < n; k++) { if (S.mode === 'done') { car.speed *= 0.995; } stepCar(sdt / n); if (S.mode === 'title') break; }
      animateWorld(sdt, T); updateCarModel(sdt, T); updateCamera(dt); updateProgress();
      Audio.engine(car.speed, true);
      $('#hTime').textContent = S.time.toFixed(1); $('#hSeeds').textContent = S.seeds + '/' + level.total;
      if (S.mode === 'done') { S.doneT += dt; if (S.doneT > 1.8) { $('#big').style.opacity = 0; S.mode = 'results'; showResults(); } }
    } else if (S.mode === 'paused' || S.mode === 'results') {
      if (S.mode === 'results') { const a = T * 0.3; camera.position.set(car.x + Math.sin(a) * 7, car.y + 3, car.z + Math.cos(a) * 7); camera.lookAt(car.x, car.y + 0.8, car.z); animateWorld(dt, T); updateCarModel(dt, T); }
    }
    updateParticles(dt);
    if (!NORENDER) renderer.render(scene, camera);
  }

  if (ICON) {
    // ?icon draws just the buggy on a clear background, used to make the app icon
    document.querySelectorAll('.screen,#muteBtn').forEach(e => e.classList.add('hide'));
    scene.background = null; newCar(); carModel.position.set(0, 0, 0); carModel.rotation.y = 0.6;
    camera.fov = 30; camera.aspect = 1; camera.position.set(4.2, 3.2, 6.6); camera.lookAt(0, 0.75, 0); camera.updateProjectionMatrix();
    renderer.setClearColor(0x000000, 0); renderer.render(scene, camera); window.__iconReady = true;
    return;
  }
  attract();
  requestAnimationFrame(frame);
  if (BOT) { window.PR = { S, get car() { return car; }, get level() { return level; }, startLevel, renderer }; const l = QS.get('level'); if (l != null) setTimeout(() => startLevel(+l), 200); }
})();
