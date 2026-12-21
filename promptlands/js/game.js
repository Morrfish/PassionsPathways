/* Promptlands: the game. Player, building, the Forge screen, particles, sound and saving. */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util, mats = PL.mats, SOLID = PL.SOLID, B = PL.B, Mobs = PL.Mobs, MOB = 10000, ITEM = 20000;   // hotbar numbers from MOB up are creatures
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'promptlands.v1', VER = +(((document.currentScript || {}).src || '').match(/[?&]v=(\d+)/) || [0, 0])[1];
  const NOLOCK = /[?&]nolock/.test(location.search);       // for testing without a captured mouse

  /* ---------- three.js setup ---------- */
  const canvas = $('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, .08, 400);
  camera.rotation.order = 'YXZ';
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); if (PL.fpCam) { PL.fpCam.aspect = camera.aspect; PL.fpCam.updateProjectionMatrix(); } }
  addEventListener('resize', resize); resize();
  PL.setupBuiltins();
  PL.initRender(scene);
  const ambL = new THREE.AmbientLight(0xffffff, .7), sunL = new THREE.DirectionalLight(0xffffff, .6); sunL.position.set(.4, 1, .6); scene.add(ambL, sunL);   // light for the creatures
  Mobs.init(scene); Mobs.setupWild();

  // the box around the block you're pointing at
  const pick = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.005, 1.005, 1.005)), new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: .8 }));
  pick.visible = false; scene.add(pick);
  // stars for the night sky
  const starGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 500; i++) { const a = Math.random() * 6.283, y = Math.random() * .95 + .03, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 300, y * 300, Math.sin(a) * r * 300); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.renderOrder = -1; scene.add(stars);
  // sun and moon
  const disc = (c, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: c, fog: false, depthWrite: false })); m.renderOrder = -1; scene.add(m); return m; };
  const sun = disc(0xfff3b0, 34), moon = disc(0xdfe6ff, 22);

  /* ---------- particles ---------- */
  const PMAX = 700, ppos = new Float32Array(PMAX * 3), pcol = new Float32Array(PMAX * 3), pv = new Float32Array(PMAX * 3), plife = new Float32Array(PMAX), pkind = new Uint8Array(PMAX);
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new THREE.BufferAttribute(pcol, 3));
  const points = new THREE.Points(pgeo, new THREE.PointsMaterial({ size: .13, vertexColors: true, transparent: true, depthWrite: false }));
  points.frustumCulled = false; points.renderOrder = 3; scene.add(points);
  for (let i = 0; i < PMAX; i++) ppos[i * 3 + 1] = -999;
  let pnext = 0;
  function spawn(x, y, z, vx, vy, vz, c, life, kind) {
    const i = pnext; pnext = (pnext + 1) % PMAX;
    ppos[i * 3] = x; ppos[i * 3 + 1] = y; ppos[i * 3 + 2] = z; pv[i * 3] = vx; pv[i * 3 + 1] = vy; pv[i * 3 + 2] = vz;
    pcol[i * 3] = c[0]; pcol[i * 3 + 1] = c[1]; pcol[i * 3 + 2] = c[2]; plife[i] = life; pkind[i] = kind;
  }
  function burst(x, y, z, c, n, speed) { for (let i = 0; i < n; i++) spawn(x + Math.random(), y + Math.random(), z + Math.random(), (Math.random() - .5) * speed, Math.random() * speed, (Math.random() - .5) * speed, [c[0] * (.7 + Math.random() * .5), c[1] * (.7 + Math.random() * .5), c[2] * (.7 + Math.random() * .5)], .5 + Math.random() * .5, 0); }
  function stepParticles(dt) {
    for (let i = 0; i < PMAX; i++) {
      if (plife[i] <= 0) continue;
      plife[i] -= dt;
      if (plife[i] <= 0) { ppos[i * 3 + 1] = -999; continue; }
      if (pkind[i] === 0) pv[i * 3 + 1] -= 18 * dt;                 // bits of broken block fall
      ppos[i * 3] += pv[i * 3] * dt; ppos[i * 3 + 1] += pv[i * 3 + 1] * dt; ppos[i * 3 + 2] += pv[i * 3 + 2] * dt;
    }
    pgeo.attributes.position.needsUpdate = true; pgeo.attributes.color.needsUpdate = true;
  }
  let fxClock = 0;
  function ambientFx(dt) {            // sparkles, smoke and bubbles from the blocks near you
    fxClock += dt; if (fxClock < .08) return; fxClock = 0;
    const pcx = Math.floor(P.x / 16), pcz = Math.floor(P.z / 16);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const c = PL.chunks.get((pcx + dx) + ',' + (pcz + dz)); if (!c || !c.fx.length) continue;
      const n = Math.min(4, Math.ceil(c.fx.length / 5 / 6));
      for (let k = 0; k < n; k++) {
        const i = Math.floor(Math.random() * (c.fx.length / 5)) * 5, m = mats[c.fx[i + 4]]; if (!m) continue;
        const x = c.cx * 16 + c.fx[i] + Math.random(), y = c.fx[i + 1] + 1.02, z = c.cz * 16 + c.fx[i + 2] + Math.random(), kind = c.fx[i + 3];
        if (kind === 1) spawn(x, y - Math.random() * .4, z, (Math.random() - .5) * .3, .5 + Math.random() * .6, (Math.random() - .5) * .3, U.mix(m.color, [1, 1, .85], .6), 1 + Math.random(), 1);
        else if (kind === 2) { const g = .35 + Math.random() * .3; spawn(x, y, z, (Math.random() - .5) * .2, .7 + Math.random() * .5, (Math.random() - .5) * .2, [g, g, g], 1.6 + Math.random(), 2); }
        else if (kind === 3) spawn(x, y - .2, z, (Math.random() - .5) * .15, .9 + Math.random() * .5, (Math.random() - .5) * .15, U.mix(m.color, [1, 1, 1], .7), .8 + Math.random() * .6, 3);
        else if (kind === 4) spawn(x, y, z, (Math.random() - .5) * 3, 4 + Math.random() * 3, (Math.random() - .5) * 3, U.hslRgb(Math.random(), .9, .6).map(v => v / 255), 1.2 + Math.random() * .6, 0);
        else if (kind === 5) spawn(x, y, z, (Math.random() - .5) * .3, .6 + Math.random() * .5, (Math.random() - .5) * .3, [1, .35 + Math.random() * .2, .6], 1.2 + Math.random(), 1);
        else if (kind === 6) spawn(x, y - 1.08, z, 0, 0, 0, U.mix(m.color, [.8, .9, 1], .4), .9, 0);
        else if (kind === 7) { spawn(x, y, z, (Math.random() - .5) * .3, 1.2 + Math.random() * 1.2, (Math.random() - .5) * .3, [1, .35 + Math.random() * .5, .08], .35 + Math.random() * .4, 1); spawn(x, y, z, (Math.random() - .5) * .3, 1 + Math.random(), (Math.random() - .5) * .3, [1, .9, .3], .3 + Math.random() * .3, 1); }
        else if (kind === 8) spawn(x, y + Math.random() * 2, z, 0, 5 + Math.random() * 3, 0, [.92, .96, 1], .5 + Math.random() * .4, 1);
      }
    }
  }

  /* ---------- sound ---------- */
  let ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(freq, to, dur, type, vol) {
    const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
  }
  function noise(dur, cutoff, vol) {
    const a = audio(); if (!a) return; const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start();
  }
  const sfx = {
    place: m => tone(m && m.liquid ? 300 : 190, 120, .09, 'triangle', .14),
    brk: () => noise(.12, 1800, .22),
    boom: () => { noise(.7, 420, .7); tone(90, 30, .6, 'sine', .4); },
    bounce: () => tone(220, 620, .22, 'sine', .14),
    forge: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .22, 'triangle', .13), i * 90)),
    click: () => tone(660, 660, .05, 'square', .04)
  };

  /* ---------- game state ---------- */
  const P = { x: 8.5, y: 40, z: 8.5, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: -.15, ground: false, fly: false, home: null, light: false };
  const vanish = [];             // vanishing blocks that are counting down or waiting to come back
  let hotbar = [], sel = 0, state = 'title', time = .3, timeTarget = null, hasSave = false, madeOne = false, shake = 0;
  const keys = {};
  const customs = () => mats.filter(m => m && !m.builtin);

  function defaultHotbar() { return [B.grass, B.dirt, B.stone, B.planks, B.brick, B.glass, B.lamp, B.log, B.sand]; }
  function findSpawn() {
    for (let r = 0; r < 200; r += 4) for (let a = 0; a < 8; a++) {
      const x = Math.round(Math.cos(a * .785) * r) + 8, z = Math.round(Math.sin(a * .785) * r) + 8, h = PL.landHeight(x, z);
      if (h > PL.SEA + 1 && h < 40) { P.x = x + .5; P.z = z + .5; P.y = h + 1; while (PL.getBlock(x, Math.floor(P.y), z) || PL.getBlock(x, Math.floor(P.y) + 1, z)) P.y++; return; }
    }
    P.y = 50;
  }

  /* ---------- saving ---------- */
  /* ---------- named worlds: a shelf of saved worlds in this browser ---------- */
  const WORLDS_KEY = 'promptlands.worlds', WKEY = id => 'promptlands.w.' + id; let world = { id: '', name: '' };
  const worldList = () => { try { const a = JSON.parse(localStorage.getItem(WORLDS_KEY) || '[]'); return Array.isArray(a) ? a.filter(w => w && typeof w.id === 'string') : []; } catch (e) { return []; } };
  function stash(name) {                 // put the world you are in on the shelf, under its name
    if (guest || !hasSave) return false; const list = worldList(); if (name) world.name = name;
    if (!world.id) world.id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    if (!world.name) { let n = 1; while (list.some(w => w.name === 'World ' + n)) n++; world.name = 'World ' + n; }
    try { localStorage.setItem(WKEY(world.id), JSON.stringify(snapshot())); const rest = list.filter(w => w.id !== world.id); rest.unshift({ id: world.id, name: world.name, at: Date.now(), surv: surv ? 1 : 0 }); localStorage.setItem(WORLDS_KEY, JSON.stringify(rest)); save(); return true; }
    catch (e) { toast('There is no room left in this browser for another world. Delete an old one, or use ☰ and "Save to a file".', 7); return false; }
  }
  function snapshot() {
    const gone = vanish.filter(v => v.ph === 1 && !PL.getBlock(v.x, v.y, v.z));       // blocks that are only hiding for a moment are saved as still there
    gone.forEach(v => rawSet(v.x, v.y, v.z, v.id)); const s = snapshot0(); gone.forEach(v => rawSet(v.x, v.y, v.z, 0)); return s;
  }
  function snapshot0() {
    return { wid: world.id || undefined, wname: world.name || undefined, home: P.home || undefined, surv: surv || undefined, hp, sparks, inv: surv ? inv : undefined, v: 1, seed: PL.seed, edits: PL.exportEdits(), mats: customs().map(m => ({ id: m.id, name: m.name, prompt: m.prompt, variant: m.variant, spec: m.spec, tweak: m.tweak || undefined, mix: m.mix || undefined })), bps: bps.length ? bps : undefined, seen: seen.size ? [...seen].join(';') : undefined, nextId: PL.nextId, gen: PL.gen, player: [P.x, P.y, P.z, P.yaw, P.pitch, P.fly ? 1 : 0], hotbar, sel, time, view: PL.viewDist, mobs: Mobs.exportAll() };
  }
  function save() {
    if (guest || (state === 'title' && !hasSave)) return;       // a guest never saves a friend's world over their own
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); PL.changed = false; }
    catch (e) { toast('This world is too big to save in the browser. Use ☰ and "Save to a file" instead.'); }
  }
  function restore(s) {
    for (let i = PL.firstCustomId; i < 300; i++) { mats[i] = null; PL.OPAQUE[i] = 0; SOLID[i] = 0; }
    PL.nextId = PL.firstCustomId;
    (s.mats || []).forEach(d => { if (d.id >= PL.firstCustomId && d.id < 300) PL.addMaterial(d); });
    PL.nextId = Math.max(PL.nextId, Math.min(300, s.nextId || 0));      // never reuse the number of a deleted block
    PL.newWorld(s.seed, s.gen || 1); PL.importEdits(s.edits || {}); Mobs.importAll(s.mobs);
    const p = s.player; if (p) { P.x = p[0]; P.y = p[1]; P.z = p[2]; P.yaw = p[3]; P.pitch = p[4]; P.fly = !!p[5]; P.vx = P.vy = P.vz = 0; } else findSpawn();
    world = { id: typeof s.wid === 'string' ? s.wid.slice(0, 24) : '', name: typeof s.wname === 'string' ? s.wname.replace(/[<>]/g, '').slice(0, 28) : '' };
    P.home = Array.isArray(s.home) ? s.home.slice(0, 3) : null; vanish.length = 0; getOff(true);
    surv = !!s.surv; hp = s.hp > 0 ? Math.min(20, s.hp) : 20; sparks = s.sparks | 0; inv = s.inv && typeof s.inv === 'object' ? s.inv : {}; flowQ.length = 0; flowE.clear(); lastBiome = '';
    hotbar = (s.hotbar || defaultHotbar()).map(id => (id >= ITEM ? gearOf(id) : id >= MOB ? Mobs.kinds[id - MOB] : mats[id]) ? id : 0); sel = s.sel || 0; time = s.time == null ? .3 : s.time;
    seen.clear(); tiles.clear(); seenAt = ''; if (typeof s.seen === 'string') s.seen.split(';').slice(0, 6000).forEach(k => { if (/^-?\d+,-?\d+$/.test(k)) seen.add(k); });
    bps = Array.isArray(s.bps) ? s.bps.filter(b => b && b.w > 0 && b.h > 0 && (b.kit ? !!PL.BUILDS[b.kit] : Array.isArray(b.vox) || typeof b.cells === 'string') && Array.isArray(b.pal)).slice(0, 24) : []; bpCancel(true); bpHold = null;
    PL.viewDist = U.clamp(s.view || 5, 3, 8); madeOne = customs().length > 0;
    drawBar();
  }
  function freshWorld(keepMats, survival) {
    const keep = keepMats ? snapshot().mats : [], keepBps = keepMats ? bps : [], next = PL.nextId, mobs = Mobs.exportAll(); mobs.ents = [];
    restore({ seed: (Math.random() * 2147483647) | 0, gen: 2, mats: keep, bps: keepBps, nextId: keepMats ? next : 0, view: PL.viewDist, mobs: keepMats ? mobs : null });
    if (survival) { hotbar = [0, 0, 0, 0, 0, 0, 0, 0, 0]; sparks = 6; setSurvival(true); }
    else { hotbar = defaultHotbar(); customs().slice(-3).forEach((m, i) => { hotbar[8 - i] = m.id; }); Mobs.kinds.filter(k => k && !k.wild).slice(-2).forEach((k, i) => { hotbar[5 - i] = MOB + k.id; }); }
    hud(); drawBar();
    hasSave = true; save();
  }
  function loadSaved() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1) { restore(s); hasSave = true; return true; } } catch (e) { }
    return false;
  }

  /* ---------- small screen helpers ---------- */
  let toastT = 0;
  function toast(msg, secs) { const t = $('toast'); t.textContent = msg; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, (secs || 3.2) * 1000); }
  let heldT = 0;
  function drawBar() {
    const bar = $('bar'); bar.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const d = document.createElement('div'); d.className = 'slot' + (i === sel ? ' on' : ''); d.innerHTML = '<i>' + (i + 1) + '</i>';
      const v = hotbar[i]; if (v >= ITEM) { const w = gearOf(v); if (w) d.appendChild(gearIcon(w, 40)); else hotbar[i] = 0; } else if (v >= MOB && Mobs.kinds[v - MOB]) d.appendChild(copyCanvas(Mobs.kinds[v - MOB].icon)); else if (v && mats[v]) { d.appendChild(PL.iconFor(v, 40)); if (surv) { const n = document.createElement('b'); n.textContent = inv[v] || 0; d.appendChild(n); if (!inv[v]) d.classList.add('out'); } }
      d.onclick = () => { sel = i; drawBar(); };
      bar.appendChild(d);
    }
    const hv = hotbar[sel], m = hv >= ITEM ? gearOf(hv) : hv >= MOB ? Mobs.kinds[hv - MOB] : mats[hv], h = $('held'); h.textContent = m ? (hv >= ITEM ? '⚔️ ' : hv >= MOB ? '🐾 ' : '') + m.name : 'Empty hand'; h.style.opacity = 1; clearTimeout(heldT); heldT = setTimeout(() => { h.style.opacity = 0; }, 2200);
  }
  function show(id) { ['title', 'forge', 'bag', 'pause', 'room', 'pick', 'craft', 'watch', 'char', 'bps', 'map', 'cbuild', 'wbuild', 'attr', 'levels', 'worlds'].forEach(s => $(s).classList.toggle('hide', s !== id)); }
  let touch = false;                                     // true once the player touches the screen: tablet controls
  function lock() { if (NOLOCK || touch) return; const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { }); }
  function play() { fp.refresh(); state = 'play'; show(null); $('hud').classList.remove('hide'); lock(); audio(); for (const k in keys) keys[k] = false; }
  function openPanel(id) {
    if (state === 'title') return;
    $(id).classList.toggle('rise', state === 'play'); state = id; show(id); if (document.pointerLockElement) document.exitPointerLock();
    for (const k in keys) keys[k] = false;
    if (id === 'forge') openForge(); else { editId = 0; } if (id === 'bag') drawBag(); if (id === 'craft') openCraft(); if (id === 'watch') drawWatch(); if (id === 'char') drawChar(); if (id === 'bps') drawBps(); if (id === 'map') openMap(); if (id === 'cbuild') cbOpen(); if (id === 'wbuild') wbOpen(); if (id === 'attr') drawAttr(); if (id === 'levels') drawLevels(); if (id === 'pause') { $('view').value = PL.viewDist; save(); }
  }
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !NOLOCK && !touch) openPanel('watch'); });
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = play; });

  /* ---------- the Forge screen: blocks and creatures ---------- */
  let cur = null, variant = 0, pvFrame = 0, nameEdited = false, mode = 'block', editId = 0, tweak = null;
  const hasText = () => !!$('prompt').value.trim() || (mode !== 'weapon' && (!!tweak || !!paint));
  function drawFace(cv, spec, face, frame) { cv.getContext('2d').putImageData(new ImageData(PL.renderTileHi(spec, face, frame), 32, 32), 0, 0); }
  function drawPreview() {
    if (!cur || mode !== 'block') return;
    const spec = cur.spec, fr = spec.props.animated ? pvFrame % 4 : 0;
    drawFace($('pvTop'), spec, 'top', fr); drawFace($('pvSide'), spec, 'side', fr);
    const g = $('pv').getContext('2d'), s = 170, h = s / 2, q = s / 4; g.imageSmoothingEnabled = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s, s);
    if (spec.props.glow) { const c = spec.glowColor || spec.c1, gr = g.createRadialGradient(h, h, 20, h, h, 85); gr.addColorStop(0, 'rgba(' + c.join(',') + ',.55)'); gr.addColorStop(1, 'rgba(' + c.join(',') + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); }
    const k = .84, o = s * (1 - k) / 2;
    const face = (cv, a, b, c, d, e, f, dark) => { g.setTransform(a * k, b * k, c * k, d * k, e * k + o, f * k + o); g.drawImage(cv, 0, 0); if (dark) { g.fillStyle = 'rgba(0,0,0,' + dark + ')'; g.fillRect(0, 0, 32, 32); } };
    face($('pvTop'), h / 32, q / 32, -h / 32, q / 32, h, 0, 0);
    face($('pvSide'), h / 32, q / 32, 0, h / 32, 0, q, spec.props.glow ? 0 : .16);
    face($('pvSide'), h / 32, -q / 32, 0, h / 32, h, h, spec.props.glow ? 0 : .36);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function refreshWeapon() {
    const text = $('prompt').value; cur = PL.parseWeapon(text, variant);
    if (!nameEdited) $('mname').value = text.trim() ? cur.name : '';
    const used = $('used'); used.innerHTML = '';
    if (!text.trim()) used.innerHTML = '<span class="chip new">Describe a weapon or a tool and watch it appear</span>';
    cur.understood.forEach(u => { const c = document.createElement('span'); c.className = 'chip ' + u.what; c.textContent = u.word + ' · ' + (u.what === 'look' ? 'kind' : u.what); used.appendChild(c); });
    const pw = $('powers'); pw.innerHTML = ''; cur.traits.forEach(t => { const li = document.createElement('li'); li.textContent = t[0] + ' ' + t[1]; pw.appendChild(li); });
    if (surv) { const li = document.createElement('li'); li.textContent = '✨ Costs 4 sparks to forge (you have ' + sparks + ')'; pw.appendChild(li); }
    $('bAdd').disabled = !text.trim();
    const g = $('pv').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 170, 170); g.imageSmoothingEnabled = false;
    if (cur.spec.el) { const c = PL.elementColor(cur.spec.el).map(v => Math.round(v * 255)), gr = g.createRadialGradient(85, 85, 15, 85, 85, 85); gr.addColorStop(0, 'rgba(' + c.join(',') + ',.5)'); gr.addColorStop(1, 'rgba(' + c.join(',') + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 170, 170); }
    g.drawImage(PL.weaponIcon(cur.spec, 32), 5, 5, 160, 160);
  }
  function refreshForge() {
    if (mode === 'weapon') return refreshWeapon();
    const text = $('prompt').value, isBlock = mode === 'block';
    cur = isBlock ? PL.parsePrompt(text, variant) : PL.parseCreature(text, variant);
    if (isBlock) PL.applyTweak(cur.spec, tweak); else { PL.applyCreatureTweak(cur.spec, tweak); cur.traits = PL.creatureTraits(cur.spec); }
    if (paint) { const sk = isBlock ? cur.spec : cur.spec.skin; sk.paint = { top: PL.encodePaint(paint.top), side: PL.encodePaint(paint.side), bottom: PL.encodePaint(paint.bottom) }; delete sk.props.animated; }
    if (!text.trim() && hasText()) cur.name = isBlock ? 'My Block' : 'My Creature';
    if (!nameEdited) $('mname').value = hasText() ? cur.name : '';
    const used = $('used'); used.innerHTML = '';
    if (!text.trim()) used.innerHTML = '<span class="chip new">Start typing and watch your ' + (isBlock ? 'block' : 'creature') + ' change, or press 🎛️ Design it to build by clicking</span>';
    cur.understood.forEach(u => { const c = document.createElement('span'); c.className = 'chip ' + u.what; c.textContent = u.word + ' · ' + u.what; used.appendChild(c); });
    if (!isBlock && cur.mystery && text.trim() && !(tweak && tweak.plan)) { const c = document.createElement('span'); c.className = 'chip new'; c.textContent = 'no animal I know, so I invented a body. Try adding one, like dog or dragon'; used.appendChild(c); }
    else if (cur.unknown.length && text.trim()) { const c = document.createElement('span'); c.className = 'chip new'; c.textContent = 'new to me: ' + cur.unknown.slice(0, 5).join(', ') + ' (used to make it one of a kind)'; used.appendChild(c); }
    const pw = $('powers'); pw.innerHTML = '';
    if (isBlock) {
      const ps = Object.keys(cur.spec.props);
      ps.forEach(p => { const info = PL.PROP_INFO[p]; if (!info) return; const li = document.createElement('li'); li.textContent = info.icon + ' ' + info.text; pw.appendChild(li); });
      if (!ps.length) pw.innerHTML = '<li class="none">A plain building block. Add a power word like <b>glowing</b> or <b>bouncy</b> to make it do something.</li>';
      if (paint) { const li = document.createElement('li'); li.textContent = '🎨 Painted by hand'; pw.appendChild(li); }
    } else { cur.traits.forEach(t => { if (!t) return; const li = document.createElement('li'); li.textContent = t[0] + ' ' + t[1]; pw.appendChild(li); }); if (paint) { const li = document.createElement('li'); li.textContent = '🎨 Skin painted by hand'; pw.appendChild(li); } }
    $('bAdd').disabled = !hasText();
    drawPreview(); syncDesigner();
  }
  function setPrompt(t) { $('prompt').value = t; variant = 0; nameEdited = false; tweak = null; if (paint) { paint = null; showPainter(false); } refreshForge(); sfx.click(); }
  function addWord(w) { const p = $('prompt'); p.value = (p.value.trim() + ' ' + w).trim().slice(0, 120); variant = 0; refreshForge(); p.focus(); sfx.click(); }
  function setMode(m) {
    mode = m; const isBlock = m === 'block', isWep = m === 'weapon';
    $('tabBlock').classList.toggle('on', isBlock); $('tabCreature').classList.toggle('on', m === 'creature'); $('tabWeapon').classList.toggle('on', isWep);
    $('pv').classList.toggle('hide', m === 'creature'); $('pvFaces').classList.toggle('hide', !isBlock); $('cpv').classList.toggle('hide', m !== 'creature'); $('bPaint').classList.toggle('hide', isWep); $('bDesign').classList.toggle('hide', isWep); $('pFaces').classList.toggle('hide', !isBlock); $('paintLbl').textContent = isBlock ? 'Paint your block' : 'Paint your creature\'s skin';
    $('prompt').placeholder = isWep ? 'flaming golden sword' : isBlock ? 'glowing purple crystal that bounces' : 'friendly purple dragon with wings';
    $('mname').placeholder = isWep ? 'Name your weapon' : isBlock ? 'Name your block' : 'Name your creature';
    $('forgeSub').textContent = isWep ? 'Describe a weapon or a tool. The words you choose decide what kind it is, how hard it hits and its special power.' : isBlock ? 'Describe a block. The words you choose decide how it looks and what it does.' : 'Describe a creature. The words you choose decide its body, its skin and how it acts.';
    $('bAdd').textContent = editId ? '💾 Save changes' : isWep ? '⚒️ Forge it' : isBlock ? '✅ Add to my blocks' : '✅ Bring it to life';
    const ideas = $('ideas'); ideas.innerHTML = '';
    const list = isWep ? PL.WEAPON_IDEAS : isBlock ? PL.IDEAS : PL.CREATURE_IDEAS;
    const dice = document.createElement('button'); dice.className = 'chip'; dice.textContent = '🎲 Surprise me'; dice.onclick = () => setPrompt(list[Math.floor(Math.random() * list.length)]); ideas.appendChild(dice);
    list.slice(0, 4).forEach(t => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = t; b.onclick = () => setPrompt(t); ideas.appendChild(b); });
    const hints = $('hints'), H = isWep ? PL.WEAPON_HINTS : isBlock ? PL.HINTS : PL.CREATURE_HINTS; hints.innerHTML = '';
    for (const group in H) { const row = document.createElement('div'); row.className = 'chips'; row.innerHTML = '<span>' + group + ':</span>'; H[group].forEach(w => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = '+ ' + w; b.onclick = () => addWord(w); row.appendChild(b); }); hints.appendChild(row); }
    showPainter(false); showDesigner(false); if (!isWep) buildDesigner(); variant = 0; refreshForge();
  }
  function openForge(preset, kind) {
    variant = 0; nameEdited = false; paint = null; editId = 0; tweak = null;
    if (preset) {          // changing a block or creature that already exists
      editId = preset.id; $('prompt').value = preset.prompt; variant = preset.variant; $('mname').value = preset.name; nameEdited = true;
      tweak = preset.tweak ? JSON.parse(JSON.stringify(preset.tweak)) : null;
      const sp = kind === 'creature' ? preset.spec.skin : preset.spec;
      if (sp.paint) paint = { top: PL.decodePaint(sp.paint.top), side: PL.decodePaint(sp.paint.side), bottom: PL.decodePaint(sp.paint.bottom) };
      const v = variant, t = tweak, pt = paint; setMode(kind || 'block'); variant = v; tweak = t; paint = pt; refreshForge(); showPainter(false);
      if (!preset.prompt) showDesigner(true);
    } else setMode(mode);
    if (!touch) setTimeout(() => $('prompt').focus(), 30);
  }

  /* ---------- the designer: build a block or a creature by clicking ---------- */
  let dSync = [];
  const TW = () => tweak || (tweak = {});
  const skinTW = () => mode === 'block' ? TW() : (TW().skin || (TW().skin = {}));
  const skinSpec = () => mode === 'block' ? cur.spec : cur.spec.skin;
  function syncDesigner() { if (!$('designer').classList.contains('hide')) dSync.forEach(f => f()); }
  function showDesigner(on) {
    $('designer').classList.toggle('hide', !on); if (on) { $('painter').classList.add('hide'); $('bPaint').textContent = paint ? '🎨 Keep painting' : '🎨 Paint it yourself'; }
    $('assist').classList.toggle('hide', on || !$('painter').classList.contains('hide'));
    $('bDesign').textContent = on ? '✔ Done designing' : '🎛️ Design it';
    if (on) syncDesigner();
  }
  function buildDesigner() {
    const D = $('designer'); D.innerHTML = ''; dSync = [];
    const changed = () => { variantKeep(); refreshForge(); };
    const variantKeep = () => { };
    const group = (label, cls) => { const l = document.createElement('div'); l.className = 'lbl'; l.textContent = label; D.appendChild(l); const g = document.createElement('div'); g.className = cls || 'seg'; D.appendChild(g); return g; };
    const choice = (g, items, get, set) => items.forEach(it => { const b = document.createElement('button'); b.textContent = it[1]; if (it[2]) b.title = it[2]; b.onclick = () => { set(it[0]); sfx.click(); changed(); }; g.appendChild(b); dSync.push(() => b.classList.toggle('on', get() === it[0])); });
    const toggle = (g, label, title, get, set) => { const b = document.createElement('button'); b.textContent = label; if (title) b.title = title; b.onclick = () => { set(!get()); sfx.click(); changed(); }; g.appendChild(b); dSync.push(() => b.classList.toggle('on', !!get())); };
    const slider = (g, label, min, max, get, set) => { const l = document.createElement('label'); l.textContent = label + ' '; const i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.step = .05; i.oninput = () => { set(+i.value); changed(); }; l.appendChild(i); g.appendChild(l); dSync.push(() => { if (document.activeElement !== i) i.value = get(); }); };
    const color = (g, label, get, set) => { const l = document.createElement('label'); l.textContent = label + ' '; const i = document.createElement('input'); i.type = 'color'; i.oninput = () => { set(U.hexRgb(i.value)); changed(); }; l.appendChild(i); g.appendChild(l); dSync.push(() => { const v = get(); l.classList.toggle('hide', !v); if (v && document.activeElement !== i) i.value = U.rgbHex(v.map(Math.round)); }); };
    const skin = (what) => {             // the look of a block, or of a creature's skin
      const pg = group(what + ' look', 'seg pats');
      PL.patterns.forEach(pt => {
        const b = document.createElement('button'), cv = document.createElement('canvas'); cv.width = cv.height = 16; b.appendChild(cv); b.title = pt; b.onclick = () => { skinTW().pattern = pt; sfx.click(); changed(); }; pg.appendChild(b);
        dSync.push(() => { const sp = skinSpec(); b.classList.toggle('on', sp.pattern === pt); cv.getContext('2d').putImageData(new ImageData(PL.renderTile({ pattern: pt, c1: sp.c1, c2: sp.c2, overlays: [], props: {}, seed: 7, alpha: 1 }, 'side', 0), 16, 16), 0, 0); });
      });
      const cg = group(what + ' colors', 'row');
      color(cg, 'Main', () => skinSpec().c1, v => { skinTW().c1 = v; });
      color(cg, 'Second', () => skinSpec().c2, v => { skinTW().c2 = v; });
      color(cg, 'Glow', () => skinSpec().props.glow ? (skinSpec().glowColor || skinSpec().c1) : null, v => { skinTW().glowColor = v; });
      color(cg, 'Picture', () => skinSpec().stamp ? (skinSpec().stampColor || [255, 255, 255]) : null, v => { skinTW().stampColor = v; });
      const og = group('Details');
      PL.OVERLAY_NAMES.filter(o => o !== 'glowcore').forEach(o => toggle(og, o, '', () => (skinSpec().overlays || []).indexOf(o) >= 0, v => { const t = skinTW(); (t.ov || (t.ov = {}))[o] = v; }));
      const n = document.createElement('div'); n.className = 'note'; n.textContent = '🎨 This one is painted by hand, so the look and colors above are hidden under your paint. Press "Start over" in the painter to see them again.'; D.appendChild(n); dSync.push(() => n.classList.toggle('hide', !paint));
    };
    const prop = (g, k) => toggle(g, PL.PROP_INFO[k].icon + ' ' + PL.PROP_NAMES[k], PL.PROP_INFO[k].text, () => skinSpec().props[k], v => { const t = skinTW(); (t.props || (t.props = {}))[k] = v; });
    if (mode === 'block') {
      const pw = group('Powers (click to switch on and off)');
      Object.keys(PL.PROP_INFO).forEach(k => prop(pw, k));
      skin('Block');
      const sg = group('Picture on it');
      const ICON = { heart: '❤️', star: '⭐', smile: '🙂', skull: '💀', flower: '🌸', bolt: '⚡', eye: '👁️', moon: '🌙', arrow: '⬆️', paw: '🐾', cross: '➕', diamond: '💎' };
      choice(sg, [['', 'None']].concat(PL.STAMP_NAMES.map(n => [n, (ICON[n] || '') + ' ' + n])), () => cur.spec.stamp || '', v => { TW().stamp = v; });
    } else {
      const S = () => cur.spec, T = TW;
      const PLAN = { quad: '🐕 Four legs', biped: '🧍 Two legs', bird: '🐦 Bird', fish: '🐟 Fish', snake: '🐍 Snake', spider: '🕷️ Spider', blob: '🟩 Blob', ghost: '👻 Ghost' };
      choice(group('Body'), PL.PLANS.map(p => [p, PLAN[p] || p]), () => S().plan, v => { T().plan = v; });
      const sh = group('Size and shape', 'row');
      slider(sh, 'Size', .3, 3, () => S().size, v => { T().size = v; });
      slider(sh, 'Chubby', .6, 1.7, () => S().fat || 1, v => { T().fat = v; });
      slider(sh, 'Long', .6, 1.8, () => S().len || 1, v => { T().len = v; });
      slider(sh, 'Legs', .5, 1.8, () => S().legs || 1, v => { T().legs = v; });
      slider(sh, 'Head', .7, 1.5, () => S().head || 1, v => { T().head = v; });
      const opt = (label, key, vals) => choice(group(label), vals, () => S()[key] == null || S()[key] === false ? vals[0][0] : S()[key], v => { T()[key] = v; });
      opt('Ears', 'ears', [['none', 'None'], ['pointy', 'Pointy'], ['round', 'Round'], ['long', 'Long'], ['floppy', 'Floppy'], ['big', 'Big']]);
      opt('Tail', 'tail', [['none', 'None'], ['short', 'Short'], ['long', 'Long'], ['fluffy', 'Fluffy']]);
      opt('Nose', 'snout', [['none', 'Plain'], ['muzzle', 'Muzzle'], ['snout', 'Snout'], ['trunk', 'Trunk'], ['beak', 'Beak']]);
      choice(group('Horns'), [[0, 'None'], [1, 'One'], [2, 'Two']], () => +S().horns || 0, v => { T().horns = v; });
      choice(group('Eyes'), [[1, 'One'], [2, 'Two'], [3, 'Three'], [4, 'Four']], () => +S().eyes || 2, v => { T().eyes = v; });
      const ex = group('Extras');
      [['wings', '🪽 Wings'], ['spikes', '🦔 Spikes'], ['mane', '🦁 Mane'], ['shell', '🐢 Shell or saddle'], ['antennae', '🐜 Antennae']].forEach(a => toggle(ex, a[1], '', () => S()[a[0]], v => { T()[a[0]] = v; }));
      choice(group('How it moves'), [['walk', '🚶 Walks'], ['hop', '🦘 Hops'], ['fly', '🕊️ Flies'], ['swim', '🌊 Swims']], () => S().move, v => { T().move = v; });
      choice(group('How it acts'), [['wander', '🧭 Wanders'], ['follow', '💛 Follows you'], ['flee', '🙈 Shy'], ['dance', '💃 Dances'], ['lazy', '😴 Lazy']], () => S().act, v => { T().act = v; });
      slider(group('Speed', 'row'), 'Slow to fast', .3, 2.6, () => S().speed, v => { T().speed = v; });
      const sk = group('Skills (click to switch on and off)');
      Object.keys(PL.SKILL_INFO).forEach(k => toggle(sk, PL.SKILL_INFO[k][0] + ' ' + PL.SKILL_INFO[k][2], PL.SKILL_INFO[k][1], () => (S().skills || {})[k], v => { const t = T(); (t.skills || (t.skills = {}))[k] = v; }));
      prop(sk, 'glow'); prop(sk, 'sparkle');
      skin('Skin');
    }
    const rs = document.createElement('div'); rs.className = 'seg'; rs.style.marginTop = '10px'; const rb = document.createElement('button'); rb.textContent = '↩ Undo all my clicks'; rb.onclick = () => { tweak = null; refreshForge(); sfx.click(); }; rs.appendChild(rb); D.appendChild(rs);
  }

  /* ---------- painting a block by hand ---------- */
  let paint = null, pFace = 'all', pTool = 'draw', pColor = [240, 80, 80], pUndo = [], pDown = false;
  const SWATCHES = ['#1b1b20', '#5f6b7a', '#c2c8d0', '#f2f2f2', '#7a1f2b', '#d83a34', '#f08a24', '#f4d03f', '#a4de02', '#4caf50', '#1f8a8a', '#22c9d6', '#3a78e0', '#1c2f6b', '#8e44c9', '#f277b4', '#8b5a2b', '#dcc9a3'];
  const shownFace = () => pFace === 'all' ? 'side' : pFace;
  function drawPainter() {
    const g = $('paintCv').getContext('2d'), px = paint[shownFace()], N = PL.paintSize(px), c = 256 / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (x + y * N) * 4;
      g.fillStyle = ((x * 16 / N | 0) + (y * 16 / N | 0)) % 2 ? '#3a3670' : '#2b2760'; g.fillRect(x * c, y * c, c, c);
      if (px[i + 3] > 0) { g.fillStyle = 'rgba(' + px[i] + ',' + px[i + 1] + ',' + px[i + 2] + ',' + (px[i + 3] / 255) + ')'; g.fillRect(x * c, y * c, c, c); }
    }
    if (N === 16) { g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 16; i++) { g.moveTo(i * 16 + .5, 0); g.lineTo(i * 16 + .5, 256); g.moveTo(0, i * 16 + .5); g.lineTo(256, i * 16 + .5); } g.stroke(); }
  }
  function showPainter(on) {
    if (on && !paint) { paint = {}; const sk = mode === 'block' ? cur.spec : cur.spec.skin; ['top', 'side', 'bottom'].forEach(f => { paint[f] = PL.renderTile(sk, f, 0); }); pUndo = []; }
    if (on) showDesigner(false);
    $('painter').classList.toggle('hide', !on); $('assist').classList.toggle('hide', on || !$('designer').classList.contains('hide'));
    $('bPaint').textContent = on ? '✔ Done painting' : paint ? '🎨 Keep painting' : '🎨 Paint it yourself';
    if (on) { drawPainter(); refreshForge(); }
  }
  const pushUndo = () => { pUndo.push({ top: paint.top.slice(), side: paint.side.slice(), bottom: paint.bottom.slice() }); if (pUndo.length > 30) pUndo.shift(); };
  function paintAt(ev, first) {
    const r = $('paintCv').getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width, fy = (ev.clientY - r.top) / r.height;
    if (fx < 0 || fy < 0 || fx >= 1 || fy >= 1) return;
    const faces = pFace === 'all' || mode !== 'block' ? ['top', 'side', 'bottom'] : [pFace];
    if (pTool === 'pick') { const px = paint[shownFace()], N = PL.paintSize(px), i = (Math.floor(fx * N) + Math.floor(fy * N) * N) * 4; if (px[i + 3] > 0) { pColor = [px[i], px[i + 1], px[i + 2]]; syncColor(); } setTool('draw'); return; }
    if (first) pushUndo();
    faces.forEach(f => {
      const px = paint[f], N = PL.paintSize(px), x = Math.floor(fx * N), y = Math.floor(fy * N), i = (x + y * N) * 4;
      if (pTool === 'fill') {
        if (!first) return; const t = [px[i], px[i + 1], px[i + 2], px[i + 3]], stack = [[x, y]], seen = new Uint8Array(N * N);
        while (stack.length) { const [cx, cy] = stack.pop(); if (cx < 0 || cy < 0 || cx >= N || cy >= N || seen[cx + cy * N]) continue; const k = (cx + cy * N) * 4; if (px[k] !== t[0] || px[k + 1] !== t[1] || px[k + 2] !== t[2] || px[k + 3] !== t[3]) continue; seen[cx + cy * N] = 1; px[k] = pColor[0]; px[k + 1] = pColor[1]; px[k + 2] = pColor[2]; px[k + 3] = 255; stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]); }
      } else if (pTool === 'erase') px[i + 3] = 0;
      else { px[i] = pColor[0]; px[i + 1] = pColor[1]; px[i + 2] = pColor[2]; px[i + 3] = 255; }
    });
    drawPainter(); refreshForge();
  }
  /* put the player's own picture on the block (or the creature's skin). It never leaves this computer, except to friends building in the same room. */
  function usePicture(file) {
    if (!file || !/^image\//.test(file.type)) { toast('That file is not a picture.'); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height), sx = (img.width - side) / 2, sy = (img.height - side) / 2;
      let cv = document.createElement('canvas'), size = 256; cv.width = cv.height = size; let g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      while (size > 32) { const n = document.createElement('canvas'); size /= 2; n.width = n.height = size; g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, size, size); cv = n; }
      const d = g.getImageData(0, 0, 32, 32).data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] < 128 ? 0 : 255;
      pushUndo(); (pFace === 'all' || mode !== 'block' ? ['top', 'side', 'bottom'] : [pFace]).forEach(f => { paint[f] = new Uint8ClampedArray(d); });
      URL.revokeObjectURL(url); drawPainter(); refreshForge(); sfx.forge();
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('That picture would not open. Try a different one.'); };
    img.src = url;
  }
  function setTool(t) { pTool = t; document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t)); }
  function syncColor() { $('pcolor').value = U.rgbHex(pColor); document.querySelectorAll('#swatches button').forEach(b => b.classList.toggle('on', b.dataset.c === U.rgbHex(pColor))); }
  (function buildPainter() {
    const sw = $('swatches');
    SWATCHES.forEach(c => { const b = document.createElement('button'); b.style.background = c; b.dataset.c = c; b.title = c; b.onclick = () => { pColor = U.hexRgb(c); syncColor(); if (pTool === 'erase' || pTool === 'pick') setTool('draw'); }; sw.appendChild(b); });
    $('pcolor').oninput = e => { pColor = U.hexRgb(e.target.value); syncColor(); if (pTool === 'erase') setTool('draw'); };
    document.querySelectorAll('[data-tool]').forEach(b => { b.onclick = () => setTool(b.dataset.tool); });
    document.querySelectorAll('[data-face]').forEach(b => { b.onclick = () => { pFace = b.dataset.face; document.querySelectorAll('[data-face]').forEach(o => o.classList.toggle('on', o === b)); drawPainter(); }; });
    const cv = $('paintCv');
    cv.addEventListener('mousedown', e => { pDown = true; paintAt(e, true); e.preventDefault(); });
    cv.addEventListener('mousemove', e => { if (pDown && pTool !== 'fill') paintAt(e, false); });
    addEventListener('mouseup', () => { pDown = false; });
    cv.addEventListener('touchstart', e => { paintAt(e.touches[0], true); e.preventDefault(); }, { passive: false });
    cv.addEventListener('touchmove', e => { if (pTool !== 'fill') paintAt(e.touches[0], false); e.preventDefault(); }, { passive: false });
    $('pUndo').onclick = () => { const u = pUndo.pop(); if (u) { paint = u; drawPainter(); refreshForge(); } };
    $('pPic').onclick = () => $('pImg').click();
    $('pImg').onchange = e => { usePicture(e.target.files[0]); e.target.value = ''; };
    $('bDesign').onclick = () => { showDesigner($('designer').classList.contains('hide')); sfx.click(); };
    $('pReset').onclick = () => { paint = null; showPainter(false); refreshForge(); showPainter(true); };
    $('bPaint').onclick = () => showPainter($('painter').classList.contains('hide'));
    syncColor(); setTool('draw');
  })();

  (function buildForge() {
    $('tabBlock').onclick = () => { if (!editId) { paint = null; tweak = null; setMode('block'); sfx.click(); } };
    $('tabWeapon').onclick = () => { if (!editId) { paint = null; tweak = null; setMode('weapon'); sfx.click(); } };
    $('tabCreature').onclick = () => { if (!editId) { paint = null; tweak = null; setMode('creature'); sfx.click(); } };
    $('prompt').addEventListener('input', () => { variant = 0; refreshForge(); });
    $('prompt').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('bAdd').click(); } });
    $('mname').addEventListener('input', () => { nameEdited = true; });
    $('bAgain').onclick = () => { variant++; refreshForge(); sfx.click(); };
    $('bAdd').onclick = () => {
      if (!cur || !hasText()) return;
      const name = ($('mname').value.trim() || cur.name).slice(0, 28), prompt = $('prompt').value.trim(), tw = tweak || undefined;
      if (mode === 'weapon') {
        if (!pay(4, 'forge a weapon')) return;
        const w = addGear(name, prompt, cur.spec); sel = toHand(ITEM + w.id); drawBar(); $('prompt').value = ''; sfx.forge(); save(); play();
        toast('⚔️ ' + name + ' is in your hand! ' + (cur.spec.ranged ? 'Aim and ' + (touch ? 'press ⛏ to shoot.' : 'left click to shoot.') : cur.spec.mine ? 'It digs fast, and can bonk monsters too.' : (touch ? 'Hold on a monster to hit it.' : 'Left click a monster to hit it.')), 6); return;
      }
      if (!editId && !pay(2, mode === 'creature' ? 'invent a creature' : 'forge 16 of a new block')) return;
      if (mode === 'creature') {
        if (!editId && Mobs.kinds.filter(k => k && !k.wild).length >= 60) { toast('You have a lot of creatures! Delete one in My Blocks first.'); return; }
        if (guest && !editId) { Net.send({ t: 'newkind', def: { name, prompt, variant, spec: cur.spec, tweak: tw } }); paint = null; tweak = null; $('prompt').value = ''; play(); toast('Sending your creature to the world…', 2); return; }
        const k = Mobs.addKind({ id: editId || undefined, name, prompt, variant, spec: cur.spec, tweak: tw });
        if (Net.online) out(guest ? { t: 'editkind', def: defOf(k) } : { t: 'kind', def: defOf(k) });
        const was = editId; editId = 0; paint = null; tweak = null;
        if (!was) hotbar[sel] = MOB + k.id; drawBar(); $('prompt').value = ''; sfx.forge(); save(); play();
        toast(was ? name + ' is updated. Every one of them in your world changed too.' : 'New creature: ' + name + (touch ? '! Tap the ground to bring one to life.' : '! Right click the ground to bring one to life.'), 5); return;
      }
      if (guest && !editId) { Net.send({ t: 'newmat', def: { name, prompt, variant, spec: cur.spec, tweak: tw } }); paint = null; tweak = null; $('prompt').value = ''; play(); toast('Sending your block to the world…', 2); return; }
      const m = PL.addMaterial({ id: editId || undefined, name, prompt, variant, spec: cur.spec, tweak: tw });
      if (m && Net.online) out(guest ? { t: 'editmat', def: defOf(m) } : { t: 'mat', def: defOf(m), edit: editId ? 1 : 0 });
      if (!m) { toast('Your block shelf is full! Delete a block you made in My Blocks first.'); return; }
      if (editId) PL.chunks.forEach(c => { c.dirty = true; c.scanDirty = true; }); else { hotbar[sel] = m.id; if (surv) give(m.id, 16); }
      const was = editId; editId = 0; paint = null; tweak = null;
      drawBar(); madeOne = true; $('bForge').classList.remove('pulse');
      $('prompt').value = ''; sfx.forge(); save(); play();
      toast(was ? name + ' is updated everywhere in your world.' : 'New block: ' + name + (touch ? '! Tap the world to place it.' : '! Right click to place it.'));
    };
    setInterval(() => { pvFrame++; if (state === 'forge' && mode === 'block' && cur && cur.spec.props.animated) drawPreview(); }, 260);
    setInterval(() => {            // the creature turns around and walks on the spot
      if (state !== 'forge' || mode !== 'creature' || !cur) return;
      const t = performance.now() / 1000, g = $('cpv').getContext('2d'); g.clearRect(0, 0, 220, 220); g.drawImage(PL.creaturePreview(cur.spec, t * .7, t), 0, 0);
    }, 50);
  })();

  /* ---------- My Blocks ---------- */
  function drawBag() {
    const grid = $('bagGrid'); grid.innerHTML = ''; $('bagInfo').textContent = '';
    const cell = (icon, name, info, pickFn, delFn, editFn, giftFn) => {
      const c = document.createElement('button'); c.className = 'cell'; c.appendChild(icon);
      const s = document.createElement('span'); s.textContent = name; c.appendChild(s);
      c.onmouseenter = () => { $('bagInfo').textContent = info; };
      c.onclick = () => { pickFn(); drawBar(); sfx.click(); play(); };
      if (delFn) { const d = document.createElement('span'); d.className = 'del'; d.textContent = '✕'; d.title = 'Delete'; d.onclick = e => { e.stopPropagation(); delFn(); }; c.appendChild(d); }
      if (editFn) { const d = document.createElement('span'); d.className = 'edit'; d.textContent = '✏️'; d.title = 'Change or paint this block'; d.onclick = e => { e.stopPropagation(); editFn(); }; c.appendChild(d); }
      if (giftFn && Net.online) { const d = document.createElement('span'); d.className = 'gift'; d.textContent = '🎁'; d.title = 'Give a copy to a friend'; d.onclick = e => { e.stopPropagation(); giftFn(); }; c.appendChild(d); }
      grid.appendChild(c);
    };
    gear.slice().reverse().forEach(w => cell(gearIcon(w, 48), '⚔️ ' + w.name, w.name + ' · ' + PL.weaponTraits(w.spec).map(t => t[1]).join(' · '), () => { hotbar[sel] = ITEM + w.id; },
      () => { if (confirm('Throw away "' + w.name + '"?')) { gear = gear.filter(g => g !== w); saveGear(); hotbar = hotbar.map(h => h === ITEM + w.id ? 0 : h); drawBar(); drawBag(); } }, null, () => shareMenu('w', { name: w.name, prompt: w.prompt, spec: w.spec }, w.name)));
    const madeFrom = p => p ? 'made from "' + p + '"' : 'built in the designer';
    Mobs.kinds.filter(k => k && (!k.wild || !surv)).sort((a, b) => (a.wild ? 1 : 0) - (b.wild ? 1 : 0) || b.id - a.id).forEach(k => cell(k.icon.cloneNode ? copyCanvas(k.icon) : k.icon, '🐾 ' + k.name, k.name + ' · a creature ' + madeFrom(k.prompt) + '  ' + Object.keys(k.spec.skills || {}).map(x => PL.SKILL_INFO[x] ? PL.SKILL_INFO[x][0] : '').join(' '), () => { hotbar[sel] = MOB + k.id; },
      k.wild ? null : () => { if (guest) { toast('Only the friend who opened this world can delete things.'); return; } if (confirm('Delete "' + k.name + '"? Every one of these in your world will disappear.')) { if (Net.online) Net.broadcast({ t: 'delkind', id: k.id }); Mobs.removeKind(k.id); hotbar = hotbar.map(h => h === MOB + k.id ? 0 : h); drawBar(); save(); drawBag(); } },
      k.wild ? null : () => { if (k.spec.plan === 'built') { openPanel('cbuild'); cbOpen(k); } else { state = 'forge'; show('forge'); openForge(k, 'creature'); } }));
    customs().reverse().concat(mats.filter(m => m && m.builtin && !m.unbreakable && m.id !== B.spawner)).forEach(m => {
      const ps = Object.keys(m.props).map(p => PL.PROP_INFO[p] ? PL.PROP_INFO[p].icon : '').join(' ');
      if (surv && m.builtin && !inv[m.id]) return;                 // in Survival you only see the world's blocks you have picked up
      cell(PL.iconFor(m.id, 48), (surv ? (inv[m.id] || 0) + ' × ' : '') + m.name, m.name + (m.builtin ? (m.id >= 300 ? ' (found in the world)' : ' (starter block)') : ' · ' + madeFrom(m.prompt)) + (ps ? '  ' + ps : ''), () => { hotbar[sel] = m.id; if (surv && !m.builtin && !inv[m.id] && pay(2, 'forge 16 more')) { give(m.id, 16); toast('16 more ' + m.name + ' for 2 ✨.', 3); } },
        m.builtin ? null : () => { if (guest) { toast('Only the friend who opened this world can delete things.'); return; } if (confirm('Delete "' + m.name + '"? Every one of these in your world will disappear.')) { if (Net.online) Net.broadcast({ t: 'delmat', id: m.id }); removeMaterial(m.id); drawBag(); } },
        m.builtin ? null : () => { state = 'forge'; show('forge'); openForge(m); }, m.builtin ? null : () => shareMenu('b', { id: m.id }, m.name));
    });
  }
  function copyCanvas(src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c; }
  function removeMaterial(id) {
    mats[id] = null; PL.OPAQUE[id] = 0; SOLID[id] = 0;
    PL.chunks.forEach(c => { let hit = false; const d = c.data; for (let i = 0; i < d.length; i++) if (d[i] === id) { d[i] = 0; hit = true; } if (hit) { c.dirty = true; c.scanDirty = true; } });
    const e = PL.exportEdits(); for (const k in e) for (let i = 1; i < e[k].length; i += 2) if (e[k][i] === id) e[k][i] = 0; PL.importEdits(e);
    PL.chunks.forEach(c => { c.dirty = true; });
    hotbar = hotbar.map(h => h === id ? 0 : h); drawBar(); save();
  }


  /* ---------- the Mixer: mix two blocks into something new ---------- */
  const RECIPES = [['sand', 'coal', 'glass'], ['log', 'log', 'planks'], ['stone', 'stone', 'brick'], ['log', 'coal', 'lamp'], ['planks', 'coal', 'lamp'], ['leaves', 'leaves', 'ladder'], ['sand', 'sand', 'sandstone'], ['snow', 'water', 'ice'], ['stone', 'gem', 'pframe'], ['crystal', 'gem', 'portal']];
  const WTYPES = ['sword', 'pickaxe', 'axe', 'hammer', 'spear', 'dagger', 'bow', 'wand', 'laser'];
  let cSlot = [0, 0], cAt = 0, cOut = 'block', cVar = 0, cRes = null, cNamed = false;
  const recipeFor = (a, b) => { const r = RECIPES.find(r => (B[r[0]] === a && B[r[1]] === b) || (B[r[0]] === b && B[r[1]] === a)); return r && mats[B[r[2]]] ? B[r[2]] : 0; };
  function mixSpec(a, b, v) {                 // a new block with the look of one and the color and powers of both
    if (v % 2) { const t = a; a = b; b = t; }
    const A = a.spec, S = b.spec, tw = { pattern: A.pattern, c1: A.c1.slice(0, 3), c2: ((v % 4 >= 2 && S.c2) || S.c1).slice(0, 3), props: {}, ov: {} };
    for (const k in A.props) tw.props[k] = true; for (const k in S.props) tw.props[k] = true;
    (A.overlays || []).concat(S.overlays || []).forEach(o => { tw.ov[o] = true; });
    const st = A.stamp ? A : S.stamp ? S : null; if (st) { tw.stamp = st.stamp; if (st.stampColor) tw.stampColor = st.stampColor.slice(0, 3); }
    const gc = S.glowColor || A.glowColor; if (gc) tw.glowColor = gc.slice(0, 3);
    const r = PL.parsePrompt('', 0); PL.applyTweak(r.spec, tw);
    if (A.paint || S.paint) {                 // a painted block: blend the two pictures together
      const pt = {}; ['top', 'side', 'bottom'].forEach(f => { const x = PL.renderTileHi(A, f, 0), y = PL.renderTileHi(S, f, 0), o = new Uint8ClampedArray(x.length); for (let i = 0; i < x.length; i += 4) { o[i] = (x[i] + y[i]) >> 1; o[i + 1] = (x[i + 1] + y[i + 1]) >> 1; o[i + 2] = (x[i + 2] + y[i + 2]) >> 1; o[i + 3] = Math.max(x[i + 3], y[i + 3]); } pt[f] = PL.encodePaint(o); });
      r.spec.paint = pt; delete r.spec.props.animated;
    }
    return { spec: r.spec, tweak: tw };
  }
  const mixName = (a, b) => { const w = (a.name + ' ' + b.name).split(/\s+/).filter((x, i, l) => l.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i); return w.join(' ').slice(0, 28).trim(); };
  function craftResult() {
    const a = mats[cSlot[0]], b = mats[cSlot[1]]; if (!a || !b) return null;
    const need = {}; const per = cOut === 'weapon' ? 2 : 1; need[a.id] = (need[a.id] || 0) + per; need[b.id] = (need[b.id] || 0) + per;
    const short = surv ? Object.keys(need).filter(id => (inv[id] || 0) < need[id]).map(id => mats[id].name) : [];
    if (cOut === 'weapon') { const pw = PL.craftWeapon(a, b, WTYPES[cVar % WTYPES.length]); return { kind: 'weapon', name: pw.name, pw, need, short }; }
    const rid = recipeFor(a.id, b.id); if (rid && !cVar) return { kind: 'recipe', id: rid, name: mats[rid].name, spec: mats[rid].spec, need, short, n: 4 };
    if (a.id === b.id) return { kind: 'same', name: a.name, need, short };
    const lo = Math.min(a.id, b.id), hi = Math.max(a.id, b.id), v = ((rid ? cVar - 1 : cVar) % 4) ^ (a.id === lo ? 0 : 1), key = lo + '+' + hi + '.' + v, old = mats.find(m => m && m.mix === key);
    if (old) return { kind: 'old', id: old.id, name: old.name, spec: old.spec, need, short, n: 4 };
    const mx = mixSpec(mats[lo], mats[hi], v); return { kind: 'new', name: mixName(a, b), spec: mx.spec, tweak: mx.tweak, mix: key, need, short, n: 4 };
  }
  function drawCube(cv, spec) {
    const g = cv.getContext('2d'), s = cv.width, h = s / 2, q = s / 4, k = .84, o = s * (1 - k) / 2; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s, s);
    if (!spec) return;
    const tile = f => { const c = document.createElement('canvas'); c.width = c.height = 32; drawFace(c, spec, f, 0); return c; }, top = tile('top'), side = tile('side');
    if (spec.props.glow) { const c = spec.glowColor || spec.c1, gr = g.createRadialGradient(h, h, s / 8, h, h, h); gr.addColorStop(0, 'rgba(' + c.join(',') + ',.55)'); gr.addColorStop(1, 'rgba(' + c.join(',') + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); }
    const face = (c, a, b, cc, d, e, f, dark) => { g.setTransform(a * k, b * k, cc * k, d * k, e * k + o, f * k + o); g.drawImage(c, 0, 0); if (dark) { g.fillStyle = 'rgba(0,0,0,' + dark + ')'; g.fillRect(0, 0, 32, 32); } };
    face(top, h / 32, q / 32, -h / 32, q / 32, h, 0, 0); face(side, h / 32, q / 32, 0, h / 32, 0, q, spec.props.glow ? 0 : .16); face(side, h / 32, -q / 32, 0, h / 32, h, h, spec.props.glow ? 0 : .36);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawCraft() {
    [0, 1].forEach(i => { const b = $('cS' + i), m = mats[cSlot[i]]; b.innerHTML = ''; b.classList.toggle('on', cAt === i); if (m) { b.appendChild(PL.iconFor(m.id, 48)); const sp = document.createElement('span'); sp.textContent = m.name; b.appendChild(sp); } else b.innerHTML = '<span class="q">?</span><span>Pick a block</span>'; });
    $('cBlock').classList.toggle('on', cOut === 'block'); $('cWeapon').classList.toggle('on', cOut === 'weapon');
    const r = cRes = craftResult(), pw = $('cPowers'), cv = $('cPv'), g = cv.getContext('2d'); pw.innerHTML = ''; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const li = t => { const l = document.createElement('li'); l.textContent = t; pw.appendChild(l); };
    $('cName').classList.toggle('hide', !r || r.kind === 'recipe' || r.kind === 'old' || r.kind === 'same');
    if (!r) { $('cTitle').textContent = 'Pick two blocks to mix'; li('Any two blocks make something. The new block gets the look of one and the color and powers of both.'); }
    else if (r.kind === 'same') { $('cTitle').textContent = 'Two of the same'; li('Mixing ' + r.name + ' with itself just makes ' + r.name + '. Try two different blocks' + (cOut === 'block' ? ', or make a weapon from it.' : '.')); }
    else if (r.kind === 'weapon') { $('cTitle').textContent = r.name; g.imageSmoothingEnabled = false; g.drawImage(PL.weaponIcon(r.pw.spec, 32), 4, 4, cv.width - 8, cv.height - 8); r.pw.traits.forEach(t => li(t[0] + ' ' + t[1])); }
    else { $('cTitle').textContent = (r.n > 1 ? r.n + ' × ' : '') + r.name; drawCube(cv, r.spec); if (r.kind === 'recipe') li('📖 A recipe! These two always make ' + r.name + '.'); if (r.kind === 'old') li('📖 You have made this mix before.'); Object.keys(r.spec.props).forEach(p => { const info = PL.PROP_INFO[p]; if (info) li(info.icon + ' ' + info.text); }); if (!pw.children.length) li('A plain building block.'); }
    if (r && r.kind !== 'same' && !cNamed) $('cName').value = r.name;
    if (r && surv) li(r.short.length ? '⛔ You need more ' + r.short.join(' and ') + ' (uses ' + (cOut === 'weapon' ? 2 : 1) + ' of each).' : '🎒 Uses ' + Object.keys(r.need).map(id => r.need[id] + ' ' + mats[id].name).join(' and ') + '.');
    $('cGo').disabled = !r || r.kind === 'same' || r.short.length > 0; $('cAgain').disabled = !r || r.kind === 'same';
    const grid = $('cGrid'); grid.innerHTML = '';
    customs().reverse().concat(mats.filter(m => m && m.builtin && !m.unbreakable && m.id !== B.spawner)).forEach(m => {
      if (surv && !inv[m.id]) return;
      const c = document.createElement('button'); c.className = 'cell'; c.appendChild(PL.iconFor(m.id, 48)); const sp = document.createElement('span'); sp.textContent = (surv ? inv[m.id] + ' × ' : '') + m.name; c.appendChild(sp);
      c.onclick = () => { cSlot[cAt] = m.id; cAt = 1 - cAt; cVar = 0; cNamed = false; sfx.click(); drawCraft(); };
      grid.appendChild(c);
    });
    if (!grid.children.length) grid.innerHTML = '<p class="sub">Your pack is empty. Break some blocks first, then come back to mix them.</p>';
  }
  function openCraft() { cOut = 'block'; const rec = $('cRecipes'); if (!rec.children.length) RECIPES.forEach(r => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = r.slice(0, 2).map(k => mats[B[k]].name).join(' + ') + ' = ' + mats[B[r[2]]].name; b.onclick = () => { if (surv && (!inv[B[r[0]]] || !inv[B[r[1]]])) { toast('You need ' + mats[B[r[0]]].name + ' and ' + mats[B[r[1]]].name + ' in your pack first.', 3); return; } cSlot = [B[r[0]], B[r[1]]]; cOut = 'block'; cVar = 0; cNamed = false; sfx.click(); drawCraft(); }; rec.appendChild(b); }); cSlot = cSlot.map(id => mats[id] && (!surv || inv[id]) ? id : 0); cAt = cSlot[0] ? (cSlot[1] ? 0 : 1) : 0; cVar = 0; cNamed = false; drawCraft(); }
  (function buildCraft() {
    [0, 1].forEach(i => { $('cS' + i).onclick = () => { cAt = i; sfx.click(); drawCraft(); }; });
    $('cBlock').onclick = () => { cOut = 'block'; cVar = 0; cNamed = false; sfx.click(); drawCraft(); };
    $('cWeapon').onclick = () => { cOut = 'weapon'; cVar = 0; cNamed = false; sfx.click(); drawCraft(); };
    $('cAgain').onclick = () => { cVar++; cNamed = false; sfx.click(); drawCraft(); };
    $('cName').addEventListener('input', () => { cNamed = true; });
    $('cGo').onclick = () => {
      const r = cRes; if (!r || r.kind === 'same' || r.short.length) return;
      const name = ($('cName').value.trim() || r.name).slice(0, 28), spend = () => { if (surv) for (const id in r.need) inv[id] = Math.max(0, (inv[id] || 0) - r.need[id]); };
      if (r.kind === 'weapon') { spend(); const w = addGear(name, r.pw.name.toLowerCase(), r.pw.spec); sel = toHand(ITEM + w.id); drawBar(); sfx.forge(); save(); play(); toast('⚔️ You crafted ' + name + '! It is in your hand.', 5); return; }
      let id = r.id;
      if (r.kind === 'new') {
        const def = { name, prompt: '', variant: 0, spec: r.spec, tweak: r.tweak, mix: r.mix };
        if (guest) { spend(); Net.send({ t: 'newmat', def, n: r.n }); drawBar(); play(); toast('Sending your new block to the world…', 2); return; }
        const m = PL.addMaterial(def); if (!m) { toast('Your block shelf is full! Delete a block you made in My Blocks first.'); return; }
        if (Net.online) out({ t: 'mat', def: defOf(m), edit: 0 }); id = m.id; madeOne = true; $('bForge').classList.remove('pulse');
      }
      spend(); if (surv) give(id, r.n); const i = hotbar.indexOf(id); if (i >= 0) sel = i; else hotbar[sel] = id;
      drawBar(); sfx.forge(); save(); cVar = 0; cNamed = false;
      toast('🔨 You crafted ' + (surv ? r.n + ' ' : '') + mats[id].name + '!', 3);
      if (surv) openCraft(); else play();
    };
  })();


  /* ---------- the watch on your wrist: every tool lives in it ---------- */
  let wrist = 'left'; try { wrist = localStorage.getItem('promptlands.wrist') === 'right' ? 'right' : 'left'; } catch (e) { }
  const setWrist = w => { const ch = wrist !== w; wrist = w; if (ch) sendInfo(); try { localStorage.setItem('promptlands.wrist', w); } catch (e) { } document.body.classList.toggle('wr', w === 'right'); $('wLeft').classList.toggle('on', w === 'left'); $('wRight').classList.toggle('on', w === 'right'); };
  const clock = () => { const h = (((time - .05) * 24 + 6) % 24 + 24) % 24, hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return (hh % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + (hh < 12 ? ' am' : ' pm'); };
  function drawWatch() {
    $('wClock').textContent = clock();
    $('wInfo').textContent = (PL.gen >= 2 ? (PL.BIOME_NAMES[PL.biomeAt(P.x, P.z)] || '') + '  ·  ' : '') + (surv ? '❤️ ' + hp + '  ✨ ' + sparks : '🎨 Creative') + (Net.online ? '  ·  👥 ' + (others.size + 1) : '');
    const apps = $('wApps'); apps.innerHTML = '';
    const app = (icon, name, fn, hot) => { const b = document.createElement('button'); b.className = 'wapp' + (hot ? ' hot' : ''); b.innerHTML = '<i>' + icon + '</i><span>' + name + '</span>'; b.onclick = () => { sfx.click(); fn(); }; apps.appendChild(b); };
    const forge = m => () => { mode = m; openPanel('forge'); };
    app('🧱', 'Make a block', forge('block'), !madeOne); app('🐾', 'Make a creature', forge('creature')); app('🧩', 'Build a creature', () => openPanel('cbuild')); app('⚔️', 'Make a weapon', forge('weapon')); app('🖌️', 'Build a weapon', () => openPanel('wbuild')); app('🏁', 'Levels', () => openPanel('levels')); app('⭐', 'Attributes', () => openPanel('attr')); app('📏', 'Block size: ' + brush, () => { setBrush(brush % 4 + 1); drawWatch(); });
    app('🔨', 'Mix blocks', () => openPanel('craft')); app('🎒', 'My stuff', () => openPanel('bag'));
    app('🧑', 'My character', () => openPanel('char')); app('📐', 'Blueprints', () => openPanel('bps')); app('🗺️', 'Map', () => openPanel('map')); app('📷', 'Photo mode', () => camOpen(false)); app('🤳', 'Selfie', () => camOpen(true));
    app('💬', Net.online ? 'Chat' : 'Commands', () => { play(); openCmd(); }); app('👥', 'Friends', () => openRoom('play'));
    if (Net.online) app(voice.on ? '🎙️' : '🔇', voice.on ? 'Leave voice chat' : 'Join voice chat', () => { if (voice.on) leaveVoice(); else joinVoice(); play(); });
    app(time > .05 && time < .55 ? '🌙' : '☀️', time > .05 && time < .55 ? 'Make it night' : 'Make it day', () => { flipTime(); play(); });
    app('🏠', 'Go home', () => { play(); goHome(true); });
    if (!surv) app('🕊️', P.fly ? 'Stop flying' : 'Fly', () => { P.fly = !P.fly; P.vy = 0; play(); toggleFly(); });
    app('⚙️', 'Settings', () => openPanel('pause'));
    setWrist(wrist);
  }
  $('wLeft').onclick = () => { setWrist('left'); sfx.click(); }; $('wRight').onclick = () => { setWrist('right'); sfx.click(); };
  ['forge', 'bag', 'craft', 'pause', 'char', 'bps', 'map', 'cbuild', 'wbuild', 'attr', 'levels'].forEach(id => { const b = document.createElement('button'); b.className = 'wback'; b.textContent = '⌚'; b.title = 'Back to your watch'; b.onclick = () => { sfx.click(); openPanel('watch'); }; const card = $(id).querySelector('.card'); card.insertBefore(b, card.firstChild); });
  ['forge', 'bag', 'craft', 'pause', 'watch', 'char', 'bps', 'map', 'cbuild', 'wbuild', 'attr', 'levels'].forEach(id => $(id).classList.add('w'));
  setInterval(() => { if (state === 'watch') $('wClock').textContent = clock(); }, 1000);

  /* ---------- pause menu ---------- */
  $('bResume').onclick = play;
  $('view').oninput = e => { PL.viewDist = +e.target.value; };
  const busy = () => { if (Net.online) { toast(guest ? 'Leave your friend\'s world first (☰, then Build with friends).' : 'Close your room first (Build with friends).', 4); play(); return true; } return false; };
  let pickFrom = 'title';
  const openPick = from => { pickFrom = from; state = 'pick'; show('pick'); $('hud').classList.toggle('hide', from === 'title'); };
  const startNew = survival => {
    if (hasSave && !stash() && !confirm('Start a brand new world? Your current world could not be saved, so it will be replaced.')) return;
    freshWorld(true, survival); stash(); play();
    toast(survival ? '⚔️ Survival! Break blocks to collect them. Monsters come out at night, so find or forge a weapon. Look for lamp posts: they mark dungeons.' : '🎨 A brand new world! Explore to find caves, dungeons and portal ruins.', 8);
  };
  $('pCreative').onclick = () => startNew(false); $('pSurvival').onclick = () => startNew(true);
  $('pickX').onclick = () => { if (pickFrom === 'title') { state = 'title'; show('title'); } else play(); };
  $('bReset').onclick = () => { if (busy()) return; openPick('pause'); };
  let worldsFrom = 'title';
  function openWorlds(from) { worldsFrom = from; state = 'worlds'; show('worlds'); if (document.pointerLockElement) document.exitPointerLock(); $('hud').classList.toggle('hide', from === 'title'); drawWorlds(); }
  function drawWorlds() {
    $('wlNow').classList.toggle('hide', !hasSave || guest); $('wlName').value = world.name; const box = $('wlList'), list = worldList(); box.innerHTML = '';
    if (!list.length) box.innerHTML = '<span class="none">No saved worlds yet. Name this one and press Save.</span>';
    list.forEach(w => {
      const d = document.createElement('div'); d.className = 'wlItem' + (w.id === world.id ? ' on' : ''); const t = document.createElement('div'); t.innerHTML = '<b></b><small></small>'; t.firstChild.textContent = (w.surv ? '⚔️ ' : '🎨 ') + w.name; t.lastChild.textContent = (w.id === world.id ? 'You are here · ' : '') + 'saved ' + new Date(w.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); d.appendChild(t);
      const go = document.createElement('button'); go.className = 'chip'; go.textContent = w.id === world.id ? '▶ Keep building' : '▶ Play'; go.onclick = () => openWorld(w.id); d.appendChild(go);
      const x = document.createElement('button'); x.className = 'chip'; x.textContent = '✕'; x.title = 'Delete this world'; x.onclick = () => { if (!confirm('Delete the world "' + w.name + '" for good?')) return; try { localStorage.removeItem(WKEY(w.id)); localStorage.setItem(WORLDS_KEY, JSON.stringify(worldList().filter(q => q.id !== w.id))); } catch (e) { } if (w.id === world.id) { world = { id: '', name: '' }; PL.changed = true; } drawWorlds(); }; d.appendChild(x);
      box.appendChild(d);
    });
  }
  function openWorld(id) {
    if (id === world.id && hasSave) { play(); return; } if (busy()) return;
    let s = null; try { s = JSON.parse(localStorage.getItem(WKEY(id)) || 'null'); } catch (e) { } if (!s || s.v !== 1) { toast('That world could not be opened.', 3); return; }
    if (hasSave) stash(); if (lv) { lv = null; lvHud(); } restore(s); if (!world.id) world.id = id; hasSave = true; save(); $('bPlay').textContent = '▶ Keep building'; play(); toast('🌍 ' + (world.name || 'Your world') + '. Welcome back!', 4);
  }
  $('bWorlds').onclick = () => openWorlds('title'); $('bWorlds2').onclick = () => openWorlds('pause');
  $('wlX').onclick = () => { if (worldsFrom === 'title') { state = 'title'; show('title'); } else play(); };
  $('wlSave').onclick = () => { const n = $('wlName').value.trim().replace(/[<>]/g, '').slice(0, 28); if (stash(n || world.name)) { sfx.forge(); toast('💾 Saved as "' + world.name + '". It is on your shelf of worlds.', 4); drawWorlds(); } };
  $('wlNew').onclick = () => { if (worldsFrom !== 'title' && busy()) return; openPick(worldsFrom); };
  $('bSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot())], { type: 'application/json' })); a.download = 'my-promptlands-world.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('bLoad').onclick = () => { if (!busy()) $('file').click(); };
  $('file').onchange = e => {
    const f = e.target.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try { const s = JSON.parse(r.result); if (!s || s.v !== 1 || typeof s.seed !== 'number') throw 0; if (hasSave) stash(); restore(s); hasSave = true; save(); play(); toast('World opened!' + (world.name ? ' ' + world.name : '')); } catch (err) { alert('That file is not a Promptlands world.'); } };
    r.readAsText(f); e.target.value = '';
  };
  $('bForge').onclick = () => openPanel('watch'); $('bMenu').onclick = () => openPanel('pause'); $('bagForge').onclick = () => openPanel('forge'); $('bagCraft').onclick = () => openPanel('craft');
  $('bPlay').onclick = () => { if (!hasSave) { hasSave = true; save(); } play(); if (!madeOne) toast(touch ? 'Welcome! Tap ⌚ Watch: everything you can make is inside it.' : 'Welcome! Press Tab to look at your watch: everything you can make is inside it.', 6); };
  $('bNew').onclick = () => openPick('title');

  /* ---------- looking at blocks ---------- */
  let target = null, ctarget = null;
  function raycast(dir) {             // dir: where a finger tapped; without it, the middle of the screen
    const cp = Math.cos(P.pitch), dx = dir ? dir.x || 1e-9 : -Math.sin(P.yaw) * cp, dy = dir ? dir.y || 1e-9 : Math.sin(P.pitch), dz = dir ? dir.z || 1e-9 : -Math.cos(P.yaw) * cp;
    const ox = P.x, oy = P.y + 1.62 + rideUp(), oz = P.z;
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
    let tx = (dx > 0 ? x + 1 - ox : ox - x) * tdx, ty = (dy > 0 ? y + 1 - oy : oy - y) * tdy, tz = (dz > 0 ? z + 1 - oz : oz - z) * tdz;
    let px = x, py = y, pz = z, hit = null, tt = 0;
    for (let i = 0; i < 40; i++) {
      const id = PL.getBlock(x, y, z);
      if (id && mats[id] && !mats[id].liquid && y < PL.CH) { hit = { x, y, z, px, py, pz, id }; break; }
      px = x; py = y; pz = z;
      let t;
      if (tx < ty && tx < tz) { t = tx; x += sx; tx += tdx; } else if (ty < tz) { t = ty; y += sy; ty += tdy; } else { t = tz; z += sz; tz += tdz; }
      if (t > (bpHold ? 18 : 6.5)) break; tt = t;
    }
    const c = Mobs.raycast(ox, oy, oz, dx, dy, dz, hit ? tt : 6.5); ctarget = c ? c.e : null;
    return hit;
  }
  const hitsPlayer = (x, y, z) => x + 1 > P.x - .3 && x < P.x + .3 && z + 1 > P.z - .3 && z < P.z + .3 && y + 1 > P.y && y < P.y + 1.8;
  function settle(x, y, z) {          // loose blocks drop until something holds them up
    const id = PL.getBlock(x, y, z), m = mats[id]; if (!m || !m.props.falls) return false;
    let ny = y; while (ny > 1) { const b = PL.getBlock(x, ny - 1, z); if (b && mats[b] && !mats[b].liquid) break; ny--; }
    if (ny === y) return false;
    PL.setBlock(x, y, z, 0); PL.setBlock(x, ny, z, id); return true;
  }
  function settleAbove(x, y, z) { for (let yy = y; yy < PL.CH; yy++) { if (!settle(x, yy, z)) { const m = mats[PL.getBlock(x, yy, z)]; if (!m || !m.props.falls) break; } } }
  let chain = 0;
  function explode(x, y, z) {
    const R = 3.3; sfx.boom(); shake = .5;
    for (let dy = -4; dy <= 4; dy++) for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy + dz * dz > R * R) continue;
      const bx = x + dx, by = y + dy, bz = z + dz, id = PL.getBlock(bx, by, bz), m = mats[id];
      if (!m || m.unbreakable || by < 1) continue;
      if (m.props.explosive && (dx || dy || dz)) { if (chain < 60) { chain++; PL.setBlock(bx, by, bz, 0); setTimeout(() => { chain--; explode(bx, by, bz); }, 120 + Math.random() * 200); } continue; }
      if (m.liquid) continue;
      PL.setBlock(bx, by, bz, 0);
      if (Math.random() < .25) burst(bx, by, bz, m.color, 3, 9);
    }
    burst(x, y, z, [1, .7, .2], 40, 14); burst(x, y, z, [.3, .3, .3], 20, 8);
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) settleAbove(x + dx, Math.max(1, y - 4), z + dz);
    const ddx = P.x - (x + .5), ddy = P.y + .9 - (y + .5), ddz = P.z - (z + .5), d = Math.hypot(ddx, ddy, ddz);
    if (d < 7) { const f = (7 - d) * 2.4 / (d + .1); P.vx += ddx * f; P.vy += ddy * f + 4; P.vz += ddz * f; if (d < 5) damage(Math.round(8 - d), 'an explosion'); }
  }
  function breakBlock() {
    if (cam) { camSnap(); return; }
    const w = wep(); if (w && useWeapon(w)) return; fp.swing();
    if (ctarget && surv && ctarget.wild) { if (atkT <= 0) { atkT = .4; strike(ctarget, null); } return; }
    if (ctarget) { const e = ctarget; burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 14, 4); tone(500, 200, .18, 'sine', .1); removeMob(e); ctarget = null; toast(e.kind.name + ' went home.', 2.5); return; }
    if (!target) return; const m = mats[target.id];
    if (m.unbreakable) { toast('Bedrock is the bottom of the world. It will not break.'); return; }
    if (target.id === B.chest) { openChest(target); return; }
    PL.setBlock(target.x, target.y, target.z, 0); burst(target.x, target.y, target.z, m.color, 10, 5); sfx.brk();
    if (surv) { if (target.id === B.gem) { gain(3); toast('+3 ✨', 1.2); } else if (target.id === B.spawner) { gain(5); toast('Monster cage smashed! +5 ✨', 2.5); } else { if (target.id === B.gold) gain(1); give(target.id, 1); } }
    if (m.props.explosive) explode(target.x, target.y, target.z);
    if (brush > 1 && !surv) { const h = (brush - 1) >> 1; for (let a = 0; a < brush; a++) for (let b = 0; b < brush; b++) for (let c = 0; c < brush; c++) { const X = target.x + a - h, Y = target.y + b - h, Z = target.z + c - h, o = mats[PL.getBlock(X, Y, Z)]; if (o && !o.unbreakable && Y > 0 && o.id !== B.chest) PL.setBlock(X, Y, Z, 0); } }
    settleAbove(target.x, target.y + 1, target.z);
  }
  function placeBlock() {
    if (cam) { camFlip(); return; }
    fp.poke();
    if (bpHold) { bpSetDown(); return; }
    if (site && !ctarget && bpPlaceOne()) return;
    { const w = gearOf(hotbar[sel]); if (w && THROW[w.spec.type] && (!ctarget || ctarget.S.act === 'hunt')) { throwIt(w); return; } }
    if (ctarget && (ctarget.S.skills || {}).ride && !ctarget.rider && !riding) { getOn(ctarget); return; }
    if (ctarget) { const e = ctarget; pet(e); out({ t: 'pet', nid: e.nid }); const f = U.clamp(700 / e.S.size, 180, 1600); tone(f, f * 1.5, .14, 'triangle', .12); setTimeout(() => tone(f * 1.3, f * 1.8, .14, 'triangle', .1), 130); return; }
    if (!target) return;
    if (target.id === B.chest) { openChest(target); return; }
    if (hotbar[sel] >= ITEM) return;
    if (hotbar[sel] >= MOB) {
      const k = Mobs.kinds[hotbar[sel] - MOB]; if (!k) return;
      if (!pay(1, 'bring a creature to life')) return;
      if (Mobs.list.length >= Mobs.MAX) { toast('Your world is full of creatures! Left click one to send it home first.'); return; }
      const e = spawnMob(k.id, target.px + .5, target.py + .02, target.pz + .5, P.yaw + Math.PI); if (e) { burst(target.px, target.py, target.pz, [1, 1, .8], 10, 3); sfx.forge(); if (Mobs.list.length === 1) toast(touch ? 'Tap a creature to pet it. Hold your finger on it to send it home.' : 'Right click a creature to pet it. Left click sends it home.', 5); }
      return;
    }
    const id = hotbar[sel], m = mats[id];
    if (!m) { toast('Your hand is empty. Press E to pick a block or creature, or F to invent one.'); return; }
    const { px: x, py: y, pz: z } = target;
    if (y < 1 || y >= PL.CH) { if (y >= PL.CH) toast('That is as high as the sky goes!'); return; }
    const there = PL.getBlock(x, y, z); if (there && !(mats[there] && mats[there].liquid)) return;
    if (m.solid && hitsPlayer(x, y, z)) return;
    if (surv) { if (!inv[id]) { toast('You are out of ' + m.name + '. ' + (m.builtin ? 'Break some to pick it up.' : 'Open My Blocks and click it to make 16 more for 2 ✨.'), 4); return; } inv[id]--; drawBar(); }
    PL.setBlock(x, y, z, id); sfx.place(m); settle(x, y, z);
    if (brush > 1) {                      // a bigger block: fill more spaces, growing away from the side you clicked
      const nx = x - target.x, ny = y - target.y, nz = z - target.z, h = (brush - 1) >> 1;
      for (let a = 0; a < brush; a++) for (let b = 0; b < brush; b++) for (let c = 0; c < brush; c++) {
        const X = x + (nx ? a * nx : c - h), Y = y + (ny ? a * ny : b), Z = z + (nz ? a * nz : ny ? b - h : nx ? c - h : a * nz); if ((X === x && Y === y && Z === z) || Y < 1 || Y >= PL.CH) continue;
        const o = PL.getBlock(X, Y, Z); if (o && !(mats[o] && mats[o].liquid)) continue; if (m.solid && hitsPlayer(X, Y, Z)) continue;
        if (surv) { if (!inv[id]) { drawBar(); return; } inv[id]--; } PL.setBlock(X, Y, Z, id);
      }
      if (surv) drawBar();
    }
  }
  function goFriend(o) {                   // jump to a friend you are building with
    if (riding) getOff(); P.x = o.x; P.z = o.z; P.y = o.y; for (let i = 0; i < 30 && boxHits(P.x, P.y, P.z); i++) P.y++; P.vx = P.vy = P.vz = 0;
    burst(P.x - .5, P.y + .5, P.z - .5, [.6, .9, 1], 14, 4); tone(700, 1100, .2, 'sine', .1); toast('✨ Whoosh! You are with ' + o.name + '.', 3);
  }
  let brush = 1;
  function setBrush(n) { brush = n; sfx.click(); toast(n === 1 ? '📏 Block size: 1 space' : '📏 Block size: ' + n + ' × ' + n + ' × ' + n + ' spaces. Each click fills that many.', 2.5); }
  function copyBlock() { if (ctarget) { const v = MOB + ctarget.kind.id, i = hotbar.indexOf(v); if (i >= 0) sel = i; else hotbar[sel] = v; drawBar(); return; } if (!target) return; const i = hotbar.indexOf(target.id); if (i >= 0) sel = i; else hotbar[sel] = target.id; drawBar(); }

  /* ---------- controls ---------- */
  let repeat = 0, held = 0;       // held: 1 = breaking, 2 = placing
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) { if (e.key === 'Escape') { if (state === 'room') $('rBack').click(); else play(); } return; }
    const k = e.code;
    if (state === 'play') {
      if (k === 'Tab' || k === 'Space') e.preventDefault();
      if (e.repeat) return;
      if (cam && camKey(k)) { e.preventDefault(); return; }
      keys[k] = true;
      if (k.startsWith('Digit')) { const n = +k.slice(5); if (n >= 1 && n <= 9) { sel = n - 1; drawBar(); } }
      else if (k === 'KeyF') { e.preventDefault(); openPanel('forge'); }
      else if (k === 'KeyE') openPanel('bag');
      else if (k === 'Tab') openPanel('watch');
      else if (k === 'KeyK') openPanel('craft');
      else if (k === 'KeyN') openPanel('map');
      else if (k === 'BracketRight') { if (bpHold) bpLift(1); else setBrush(Math.min(4, brush + 1)); }
      else if (k === 'BracketLeft') { if (bpHold) bpLift(-1); else setBrush(Math.max(1, brush - 1)); }
      else if (k === 'KeyG') { if (surv) toast('No flying in Survival. Try riding a flying creature!', 3); else { P.fly = !P.fly; P.vy = 0; toggleFly(); } }
      else if (k === 'Slash' || k === 'Enter') { e.preventDefault(); openCmd(k === 'Slash'); }
      else if (k === 'KeyM') { if (voice.on) muteVoice(!voice.muted); }
      else if (k === 'KeyB') bpBuildAll();
      else if (k === 'KeyV') bpCancel();
      else if (k === 'KeyT') flipTime();
      else if (k === 'KeyQ') getOff();
      else if (k === 'KeyR') { if (bpHold) bpTurn(); else if (site) bpMove(); else goHome(true); }
      else if (k === 'KeyH') $('help').classList.toggle('hide');
      else if (k === 'KeyC') copyBlock();
      else if (k === 'KeyZ') { breakBlock(); held = 1; repeat = .28; }
      else if (k === 'KeyX') { placeBlock(); held = 2; repeat = .28; }
      else if (k === 'KeyP' || (k === 'Escape' && NOLOCK)) openPanel('pause');
    } else if (k === 'Tab' && ['forge', 'bag', 'craft', 'pause', 'char', 'bps', 'map', 'cbuild', 'wbuild', 'attr', 'levels'].indexOf(state) >= 0) { e.preventDefault(); openPanel('watch'); }
    else if (k === 'Escape' || (k === 'Tab' && state === 'watch') || (k === 'KeyE' && state === 'bag')) { e.preventDefault(); if (state === 'room') $('rBack').click(); else if (state !== 'title') play(); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyZ' || e.code === 'KeyX') held = 0; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; held = 0; });
  canvas.addEventListener('mousedown', e => {
    if (state !== 'play') return;
    if (touch) return;
    if (!document.pointerLockElement && !NOLOCK) { lock(); return; }
    if (e.button === 0) { breakBlock(); held = 1; repeat = .28; } else if (e.button === 2) { placeBlock(); held = 2; repeat = .28; } else if (e.button === 1) { e.preventDefault(); copyBlock(); }
  });
  addEventListener('mouseup', () => { held = 0; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => {
    if (state !== 'play' || (!document.pointerLockElement && !(NOLOCK && e.buttons))) return;
    P.yaw -= e.movementX * .0023; P.pitch = U.clamp(P.pitch - e.movementY * .0023, -1.55, 1.55);
  });
  addEventListener('wheel', e => { if (state !== 'play') return; sel = (sel + (e.deltaY > 0 ? 1 : 8)) % 9; drawBar(); }, { passive: true });
  addEventListener('beforeunload', () => { if (hasSave) save(); });
  setInterval(() => { if (PL.changed && state !== 'title') save(); }, 15000);

  /* ---------- touch controls for tablets ---------- */
  const joy = { x: 0, y: 0 };
  function toggleFly() { toast(P.fly ? (touch ? 'Flying! Use ⤒ and ⤓ to go up and down.' : 'Flying! Space goes up, Shift goes down.') : 'Walking again.', 2); }
  (function touchControls() {
    function begin() {
      if (touch) return; touch = true; document.body.classList.add('touch');
      if (document.pointerLockElement) document.exitPointerLock();
    }
    addEventListener('touchstart', begin, { capture: true, passive: true });
    // the stick: slide a thumb to walk
    const pad = $('joy'), knob = $('knob'); let jid = null;
    const jmove = t => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (t.clientX - r.left - R) / R, y = (t.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; knob.style.transform = 'translate(' + x * R * .6 + 'px,' + y * R * .6 + 'px)'; };
    const jend = () => { jid = null; joy.x = joy.y = 0; knob.style.transform = ''; };
    pad.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; jid = t.identifier; jmove(t); }, { passive: false });
    pad.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === jid) jmove(t); }, { passive: false });
    pad.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === jid) jend(); });
    pad.addEventListener('touchcancel', jend);
    // buttons you hold down
    const hold = (id, on, off) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); b.classList.add('on'); on(); }, { passive: false }); const up = e => { e.preventDefault(); b.classList.remove('on'); off(); }; b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false }); };
    hold('tJump', () => { keys.Space = true; }, () => { keys.Space = false; });
    hold('tDown', () => { keys.ShiftLeft = true; }, () => { keys.ShiftLeft = false; });
    hold('tBreak', () => { target = raycast(); breakBlock(); held = 1; repeat = .3; }, () => { held = 0; });
    hold('tPlace', () => { target = raycast(); placeBlock(); }, () => { });
    hold('tFly', () => { if (surv) { toast('No flying in Survival.'); return; } P.fly = !P.fly; P.vy = 0; toggleFly(); }, () => { });
    hold('tTime', () => { flipTime(); }, () => { });
    // the world: drag to look around, tap to place, hold a finger still to break
    let lid = null, lx = 0, ly = 0, sx0 = 0, sy0 = 0, moved = 0, t0 = 0, pressT = 0, pressing = false;
    const aim = (cx, cy) => { camera.updateMatrixWorld(); const v = new THREE.Vector3(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1, .5).unproject(camera).sub(camera.position).normalize(); target = raycast(v); };
    function pressBreak() { if (lid === null || state !== 'play') return; pressing = true; aim(sx0, sy0); breakBlock(); pressT = setTimeout(pressBreak, 260); }
    canvas.addEventListener('touchstart', e => {
      e.preventDefault(); if (state !== 'play' || lid !== null) return;
      const t = e.changedTouches[0]; lid = t.identifier; lx = sx0 = t.clientX; ly = sy0 = t.clientY; moved = 0; t0 = performance.now(); pressing = false;
      clearTimeout(pressT); pressT = setTimeout(pressBreak, 420); audio();
    }, { passive: false });
    canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) if (t.identifier === lid) {
        const dx = t.clientX - lx, dy = t.clientY - ly; lx = t.clientX; ly = t.clientY; moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 14) { clearTimeout(pressT); if (!pressing) { P.yaw -= dx * .0052; P.pitch = U.clamp(P.pitch - dy * .0052, -1.55, 1.55); } }
      }
    }, { passive: false });
    const lend = e => {
      for (const t of e.changedTouches) if (t.identifier === lid) {
        clearTimeout(pressT); lid = null;
        if (!pressing && moved <= 14 && performance.now() - t0 < 400 && state === 'play') { aim(t.clientX, t.clientY); placeBlock(); }
        pressing = false;
      }
    };
    canvas.addEventListener('touchend', lend); canvas.addEventListener('touchcancel', lend);
  })();

  /* ---------- moving the player ---------- */
  function boxHits(x, y, z) {
    const x0 = Math.floor(x - .3), x1 = Math.floor(x + .3), y0 = Math.floor(y), y1 = Math.floor(y + 1.79), z0 = Math.floor(z - .3), z1 = Math.floor(z + .3);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (SOLID[PL.getBlock(xx, yy, zz)]) return true;
    return false;
  }
  const gpos = [0, 0, 0];
  function groundMat() {       // what are we standing on?
    const y = Math.floor(P.y - .06);
    let x = Math.floor(P.x), z = Math.floor(P.z), id = PL.getBlock(x, y, z);
    if (!SOLID[id]) for (const o of [[.29, .29], [-.29, .29], [.29, -.29], [-.29, -.29]]) { x = Math.floor(P.x + o[0]); z = Math.floor(P.z + o[1]); id = PL.getBlock(x, y, z); if (SOLID[id]) break; }
    gpos[0] = x; gpos[1] = y; gpos[2] = z;
    return SOLID[id] ? mats[id] : null;
  }
  const SCALE = [0, 2, 4, 7, 9];            // a happy five-note scale: any notes sound good together
  const noteAt = y => 220 * Math.pow(2, (SCALE[U.mod(y, 5)] + 12 * Math.floor(U.mod(y, 15) / 5)) / 12);
  function goHome(asked) {
    if (P.home) { P.x = P.home[0]; P.y = P.home[1]; P.z = P.home[2]; for (let i = 0; i < 20 && boxHits(P.x, P.y, P.z); i++) P.y++; P.vx = P.vy = P.vz = 0; if (asked) { sfx.forge(); toast('Back at your checkpoint 🚩', 2); } }
    else if (asked) toast('No checkpoint yet. Forge a "checkpoint" block and step on it.', 4); else findSpawn();
  }
  let stepKey = '', inKey = '', airT = 0, tpCool = 0, climbing = false;
  function stepOn(m, x, y, z) {         // the moment your feet land on a new block
    const p = m.props;
    if (p.music) tone(noteAt(y), noteAt(y), .32, 'triangle', .16);
    if (p.checkpoint) { const h = [x + .5, y + 1, z + .5]; if (!P.home || P.home[0] !== h[0] || P.home[1] !== h[1] || P.home[2] !== h[2]) { P.home = h; PL.changed = true; sfx.forge(); burst(x, y + 1, z, [1, .8, .2], 14, 5); toast('Checkpoint set 🚩 ' + (touch ? 'If you fall out of the world you come back here.' : 'Press R to zip back here any time.'), 4); } }
    if (p.vanish && !vanish.some(v => v.x === x && v.y === y && v.z === z)) { vanish.push({ x, y, z, id: m.id, t: .45, ph: 0 }); tone(300, 180, .25, 'sine', .08); }
    if (p.teleport && tpCool > 0) setTimeout(() => { stepKey = inKey = ''; }, 300);
    if (p.teleport && tpCool <= 0) {
      const world = m.key === 'portal';              // the world's own portals: a twin close by, or else the portal ruin in the next land over
      let d = PL.nearSpot(1, x + .5, y + .5, z + .5, 60, [x, y, z], m.id, world ? 8 : 0);
      if (!d && world && PL.gen >= 2) {
        const q = PL.portalPartner(x, z); PL.getBlock(Math.floor(q[0]), 1, Math.floor(q[2]));
        burst(P.x - .5, P.y, P.z - .5, [.5, .6, 1], 30, 6); getOff(); P.x = q[0]; P.y = q[1]; P.z = q[2]; for (let i = 0; i < 20 && boxHits(P.x, P.y, P.z); i++) P.y++; P.vx = P.vy = P.vz = 0; P.yaw = Math.PI; tpCool = 1; stepKey = inKey = '';
        tone(200, 1400, .6, 'sine', .14); setTimeout(() => tone(700, 1700, .4, 'triangle', .1), 200); toast('🌀 The portal took you somewhere new! Step back through to return.', 5); lastBiome = ''; return;
      }
      const up = d && m.solid ? 1 : 0;              // a walk-through portal: arrive inside it. A solid pad: arrive on top
      if (d && !SOLID[PL.getBlock(d[0], d[1] + up, d[2])] && !SOLID[PL.getBlock(d[0], d[1] + up + 1, d[2])]) {
        burst(P.x - .5, P.y, P.z - .5, [.7, .4, 1], 24, 6); P.x = d[0] + .5; P.y = d[1] + up; P.z = d[2] + .5; P.vx = P.vz = 0; P.vy = 0; tpCool = .8; stepKey = inKey = d.join(',');
        burst(P.x - .5, P.y, P.z - .5, [.7, .4, 1], 24, 6); tone(300, 1200, .3, 'sine', .14); setTimeout(() => tone(900, 1500, .2, 'triangle', .1), 120);
      } else if (!d && tpCool <= 0) toast('This teleport block needs a twin. Place another one somewhere!', 3);
    }
    if (p.prickly && !P.fly) { const a = Math.random() * 6.283, l = Math.hypot(P.vx, P.vz); P.vy = 7.5; P.ground = false; if (l > .5) { P.vx = -P.vx / l * 6; P.vz = -P.vz / l * 6; } else { P.vx = Math.sin(a) * 5; P.vz = Math.cos(a) * 5; } tone(700, 300, .15, 'square', .08); shake = .15; damage(1, 'something prickly'); }
    if (p.launch && !P.fly) { P.vy = 25; P.ground = false; sfx.bounce(); tone(200, 1400, .5, 'sawtooth', .07); burst(x, y + 1, z, [1, .7, .2], 16, 6); }
  }
  let growT = 0;
  function worldPowers(dt) {            // vanishing blocks and growing blocks
    for (let i = vanish.length - 1; i >= 0; i--) {
      const v = vanish[i]; v.t -= dt; if (v.t > 0) continue;
      if (v.ph === 0) { if (PL.getBlock(v.x, v.y, v.z) === v.id) { PL.setBlock(v.x, v.y, v.z, 0); burst(v.x, v.y, v.z, mats[v.id] ? mats[v.id].color : [1, 1, 1], 8, 3); v.ph = 1; v.t = 4; } else vanish.splice(i, 1); }
      else if (!mats[v.id] || PL.getBlock(v.x, v.y, v.z)) vanish.splice(i, 1);
      else if (hitsPlayer(v.x, v.y, v.z)) v.t = .4;
      else { PL.setBlock(v.x, v.y, v.z, v.id); vanish.splice(i, 1); }
    }
    growT += dt;
    if (growT > .7 && !guest) {
      growT = 0; const g = PL.randomSpot(4, P.x, P.z);
      if (g) {
        const id = PL.getBlock(g[0], g[1], g[2]); let n = 1; while (n < 8 && PL.getBlock(g[0], g[1] - n, g[2]) === id) n++;
        let top = g[1]; while (top < PL.CH - 2 && PL.getBlock(g[0], top + 1, g[2]) === id) { top++; n++; }
        if (n < 7 && mats[id] && mats[id].props.grow && !PL.getBlock(g[0], top + 1, g[2]) && !hitsPlayer(g[0], top + 1, g[2])) { PL.setBlock(g[0], top + 1, g[2], id); burst(g[0], top + 1, g[2], mats[id].color, 5, 2); }
      }
    }
  }
  function physics(dt) {
    const fw = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y - pad.y, st = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x + pad.x;
    const run = keys.ShiftLeft || keys.ShiftRight || keys.PadRun || (P.fly && keys.PadDown), jump = keys.Space || keys.PadJump;
    const body = mats[PL.getBlock(Math.floor(P.x), Math.floor(P.y + .5), Math.floor(P.z))], inLiq = body && body.liquid ? body : null;
    if (inLiq && surv && (inLiq.id === B.lava || inLiq.spec.pattern === 'lava')) { lavaT += dt; if (lavaT > .5) { lavaT = 0; damage(3, 'lava'); } }
    const g = P.ground ? groundMat() : null, gp = g ? g.props : {};
    const RS = riding ? riding.S : null, rsk = RS ? RS.skills || {} : {};
    let speed = P.fly ? 11 : run ? 7 : 4.6;
    if (RS) speed *= U.clamp(.9 + .45 * RS.speed, 1, 2.1) * (RS.move === 'swim' && !inLiq ? .5 : 1);
    if (!P.fly) { if (gp.speedy) speed *= 2.3; if (gp.sticky) speed *= .38; if (inLiq) speed *= inLiq.props.sticky ? .3 : RS && RS.move === 'swim' ? 1.5 : .6; }
    let wx = -Math.sin(P.yaw) * fw + Math.cos(P.yaw) * st, wz = -Math.cos(P.yaw) * fw - Math.sin(P.yaw) * st;
    const len = Math.hypot(wx, wz), push = Math.min(1, Math.hypot(fw, st)); if (len > 0) { wx *= speed * push / len; wz *= speed * push / len; }
    const grip = P.fly ? 10 : !P.ground ? (inLiq ? 6 : 2.6) : gp.slippery ? .9 : 14, k = Math.min(1, grip * dt);
    P.vx += (wx - P.vx) * k; P.vz += (wz - P.vz) * k;
    if (tpCool > 0) tpCool -= dt;
    // climbable blocks: push against one (or hold jump) to go up
    climbing = false;
    if (!P.fly && !inLiq) for (const o of [[.42, 0], [-.42, 0], [0, .42], [0, -.42]]) { for (const hy of [.2, 1.2]) { const cm = mats[PL.getBlock(Math.floor(P.x + o[0]), Math.floor(P.y + hy), Math.floor(P.z + o[1]))]; if (cm && cm.props.climb) climbing = true; } }
    if (P.fly) { P.vy += (((jump ? 1 : 0) - (run ? 1 : 0)) * 9 - P.vy) * Math.min(1, 10 * dt); }
    else if (inLiq) { P.vy -= 7 * dt; if (jump) P.vy += 22 * dt; P.vy = U.clamp(P.vy, -3, 4); }
    else if (climbing) { P.vy += ((push > .1 || jump ? 3.8 : run ? -3 : -.6) - P.vy) * Math.min(1, 12 * dt); if (jump && P.ground) P.ground = false; }
    else {
      P.vy -= (P.light ? 8 : 27) * dt; if (P.vy < -50) P.vy = -50; if (P.light && P.vy < -5) P.vy = -5;
      if (jump && P.ground) { P.vy = gp.launch ? 25 : gp.bouncy ? 14 : gp.sticky ? 5.6 : 8.6; if (rsk.superjump) P.vy *= 1.9; else if (RS && RS.move === 'hop') P.vy *= 1.4; P.ground = false; if (gp.bouncy || gp.launch) sfx.bounce(); }
    }
    // a fan underneath blows you upward
    if (!P.fly) { const fx = Math.floor(P.x), fz = Math.floor(P.z), fy = Math.floor(P.y - .1); for (let i = 0; i < 9; i++) { const id = PL.getBlock(fx, fy - i, fz); if (!id) continue; const fm = mats[id]; if (fm && fm.props.fan) { P.vy = Math.min(P.vy + (40 - i * 3) * dt, 9); if (P.ground && i === 0) { P.vy = Math.max(P.vy, 3); } } break; } }
    // move one direction at a time and stop at walls
    P.x += P.vx * dt; if (boxHits(P.x, P.y, P.z)) { P.x = P.vx > 0 ? Math.floor(P.x + .3) - .3001 : Math.floor(P.x - .3) + 1.3001; P.vx = 0; }
    P.z += P.vz * dt; if (boxHits(P.x, P.y, P.z)) { P.z = P.vz > 0 ? Math.floor(P.z + .3) - .3001 : Math.floor(P.z - .3) + 1.3001; P.vz = 0; }
    const vy = P.vy; P.y += vy * dt; P.ground = false;
    if (boxHits(P.x, P.y, P.z)) {
      if (vy <= 0) {
        P.y = Math.floor(P.y) + 1; P.ground = true; P.vy = 0;
        const m = groundMat();
        if (surv && vy < -17 && !P.fly && !inLiq && !(m && (m.props.bouncy || m.props.launch || m.props.floaty))) damage(Math.floor((-vy - 14) / 3), 'a long fall');
        if (m && m.props.bouncy && vy < -4 && !run && !P.fly) { P.vy = Math.min(26, -vy * .9 + (jump ? 3 : 0)); P.ground = false; sfx.bounce(); }
      } else { P.y = Math.floor(P.y + 1.8) - 1.8001; P.vy = 0; }
    }
    if (P.ground) {
      const m = groundMat(), key = gpos.join(','); airT = 0;
      if (m) { P.light = !!m.props.floaty; if (key !== stepKey) { stepKey = key; stepOn(m, gpos[0], gpos[1], gpos[2]); } }
    } else { airT += dt; if (airT > .12) stepKey = ''; if (P.fly || inLiq) P.light = false; }
    // walk-through blocks (portals, ghost blocks) do their thing when you step inside them
    const ix = Math.floor(P.x), iy = Math.floor(P.y + .5), iz = Math.floor(P.z), im = mats[PL.getBlock(ix, iy, iz)];
    if (im && !im.solid && !im.liquid) { const key = ix + ',' + iy + ',' + iz; if (key !== inKey) { inKey = key; stepOn(im, ix, iy, iz); } } else inKey = '';
    if (P.y < -20) { goHome(false); P.vy = 0; }
  }

  /* ---------- riding a creature ---------- */
  let riding = null, rideFly = false;
  const rideMe = { x: 0, y: 0, z: 0, yaw: 0, moving: 0, air: false }; Mobs.me = rideMe;
  const rideUp = () => riding ? Math.max(0, riding.h * .8 - .7) : 0;
  function getOn(e) {
    riding = e; e.rider = rideMe; rideFly = P.fly; if (e.S.move === 'fly') P.fly = true;
    P.x = e.x; P.y = e.y + .05; P.z = e.z; for (let i = 0; i < 12 && boxHits(P.x, P.y, P.z); i++) P.y += .5; P.vx = P.vy = P.vz = 0;
    if (Net.online) out(guest ? { t: 'ride', nid: e.nid } : { t: 'rd', nid: e.nid, who: 'host' });
    $('bOff').classList.remove('hide'); sfx.forge(); toast('Riding ' + e.kind.name + '! ' + (touch ? 'Tap "Hop off" when you are done.' : 'Press Q to hop off.'), 4);
  }
  function getOff(quiet) {
    if (!riding) return; const e = riding; riding = null; if (e.rider === rideMe) e.rider = null; if (e.S.move === 'fly') P.fly = rideFly;
    $('bOff').classList.add('hide'); if (quiet) return;
    if (Net.online) out(guest ? { t: 'ride', nid: 0 } : { t: 'rd', nid: e.nid, who: 0 });
    tone(500, 300, .12, 'sine', .08);
  }
  $('bOff').onclick = () => getOff();
  function stepRide() {
    if (riding && (Mobs.list.indexOf(riding) < 0 || riding.rider !== rideMe)) { const e = riding; riding = null; if (e.S.move === 'fly') P.fly = rideFly; $('bOff').classList.add('hide'); }
    rideMe.x = P.x; rideMe.y = P.y; rideMe.z = P.z; rideMe.yaw = P.yaw; rideMe.moving = Math.min(1, Math.hypot(P.vx, P.vz) / 4); rideMe.air = !P.ground;
  }
  const riderOf = who => who === Net.myId || (who === 'host' && Net.isHost) ? rideMe : others.get(who) || null;
  function setRider(nid, who) {             // somebody (maybe me) got on or off a creature
    Mobs.list.forEach(e => { if (who && e.rider && e.rider === riderOf(who) && e.nid !== nid) e.rider = null; });
    const e = byNid(nid); if (!e) return; const r = who ? riderOf(who) : null;
    if (e.rider && e.rider !== rideMe && e.rider !== r) e.rider.ride = null;
    e.rider = r; if (r && r !== rideMe) r.ride = e;
  }

  /* ---------- sky and light ---------- */
  const skyDay = new THREE.Color(0x8fcdf5), skyNight = new THREE.Color(0x0a0e26), skyDusk = new THREE.Color(0xf29a5c), fogC = new THREE.Color(), tmpC = new THREE.Color();
  function skyStep(dt) {
    if (timeTarget != null) { let d = timeTarget - time; if (d < 0) d += 1; if (d < .01) timeTarget = null; else time = (time + Math.min(d, dt * .35)) % 1; }
    else time = (time + dt / 600) % 1;                       // a whole day takes ten minutes
    const s = Math.sin((time - .05) * 6.283), day = U.clamp(s * 2.2 + .5, 0, 1), dusk = Math.max(0, 1 - Math.abs(s * 2.2 + .5 - .5) * 2);
    fogC.copy(skyNight).lerp(skyDay, day).lerp(skyDusk, dusk * .45);
    const u = PL.uniforms; u.uSky.value.setRGB(.15 + .85 * day, .18 + .82 * day, .3 + .7 * day).lerp(tmpC.setRGB(1, .8, .62), dusk * .3);
    const head = mats[PL.getBlock(Math.floor(P.x), Math.floor(P.y + 1.62), Math.floor(P.z))], tint = $('tint');
    if (head && head.liquid) { const c = head.color; fogC.setRGB(c[0] * .7, c[1] * .7, c[2] * .7); u.uFogNear.value = .5; u.uFogFar.value = 13; tint.style.background = 'rgb(' + c.map(v => Math.round(v * 255)).join(',') + ')'; tint.style.opacity = .3; }
    else { const far = PL.viewDist * 16; u.uFogNear.value = far * .55; u.uFogFar.value = far - 4; tint.style.opacity = 0; }
    u.uFog.value.copy(fogC); renderer.setClearColor(fogC); ambL.intensity = .22 + .5 * day; sunL.intensity = .08 + .55 * day;
    stars.material.opacity = (1 - day) * .9; stars.position.copy(camera.position);
    const a = (time - .05) * 6.283;
    sun.position.set(camera.position.x + Math.cos(a) * 320, camera.position.y + Math.sin(a) * 320, camera.position.z + 60); sun.lookAt(camera.position);
    moon.position.set(camera.position.x - Math.cos(a) * 320, camera.position.y - Math.sin(a) * 320, camera.position.z - 60); moon.lookAt(camera.position);
  }

  /* ---------- building together ---------- */
  const Net = PL.Net, others = new Map(), names = {};     // others: the other players we can see
  let guest = false, hostName = '', myName = '', remote = false, outBlocks = [], initBuf = [], roomFrom = 'play', tick = 0;
  try { myName = localStorage.getItem('promptlands.name') || ''; } catch (e) { }
  const cleanName = n => String(n || '').replace(/[^\w \-]/g, '').trim().slice(0, 12) || 'Builder';
  const rawSet = PL.setBlock;
  PL.setBlock = function (x, y, z, id) { const ok = rawSet(x, y, z, id); if (ok) { wake(x, y, z); if (Net.online && !remote) outBlocks.push(x, y, z, id); } return ok; };
  const out = msg => { if (!Net.online) return; if (Net.isHost) Net.broadcast(msg); else Net.send(msg); };
  const defOf = m => ({ id: m.id, name: m.name, prompt: m.prompt, variant: m.variant, spec: m.spec, tweak: m.tweak || undefined, mix: m.mix || undefined });
  const cleanDef = d => ({ id: d.id | 0, name: String(d.name || 'Block').slice(0, 28), prompt: String(d.prompt || '').slice(0, 120), variant: d.variant | 0, spec: d.spec, tweak: d.tweak && typeof d.tweak === 'object' ? d.tweak : undefined, mix: typeof d.mix === 'string' ? d.mix.slice(0, 16) : undefined });
  const dirtyAll = () => PL.chunks.forEach(c => { c.dirty = true; c.scanDirty = true; });
  const byNid = nid => Mobs.list.find(e => e.nid === nid);
  function flipTime() { if (guest) Net.send({ t: 'tt' }); else timeTarget = (time > .1 && time < .6) ? .8 : .3; }
  function spawnMob(kid, x, y, z, yaw, sc) {
    if (guest) { Net.send({ t: 'spawn', d: [kid, x, y, z, yaw] }); return true; }
    const e = Mobs.spawn(kid, x, y, z, yaw, 0, sc); if (e && Net.online) Net.broadcast({ t: 'ms', d: [e.nid, kid, x, y, z, yaw, e.sc] }); return e;
  }
  function removeMob(e) { if (guest) Net.send({ t: 'mr', nid: e.nid }); else { Mobs.remove(e); if (Net.online) Net.broadcast({ t: 'mr', nid: e.nid }); } }
  function pet(e) { hearts(e); if (!guest && (e.S.skills || {}).grows && e.sc < 2.6) { Mobs.setScale(e, e.sc * 1.1); Mobs.hooks.scale(e); } }
  function hearts(e) { e.happy = 1.2; for (let i = 0; i < 6; i++) spawn(e.x + (Math.random() - .5) * .6, e.y + e.h + Math.random() * .3, e.z + (Math.random() - .5) * .6, (Math.random() - .5) * .4, .8 + Math.random() * .5, (Math.random() - .5) * .4, [1, .35, .55], 1, 1); }

  /* the other players: their own character, with their name above, their watch on, holding what they hold */
  let myLook = null, looks = []; try { myLook = JSON.parse(localStorage.getItem('promptlands.look')); looks = JSON.parse(localStorage.getItem('promptlands.looks')) || []; } catch (e) { looks = []; }
  if (!Array.isArray(looks)) looks = [];
  const getLook = () => PL.cleanLook(myLook || PL.defaultLook(myName || 'Builder'));
  const pinfo = {};                       // what we know about each player: their look, what is in their hand, which wrist the watch is on
  const WT = ['sword', 'pickaxe', 'axe', 'hammer', 'spear', 'dagger', 'bow', 'wand', 'laser'], ELS = ['', 'fire', 'ice', 'lightning', 'poison', 'wind', 'magic'];
  const rgb3 = c => Array.isArray(c) ? [0, 1, 2].map(i => U.clamp(Math.round(+c[i] || 0), 0, 255)) : [200, 200, 210];
  function cleanGear(S) {                 // a weapon that came over the internet: keep only what a weapon can be
    S = S && typeof S === 'object' ? S : {}; const type = WT.indexOf(S.type) >= 0 ? S.type : 'sword', base = PL.parseWeapon(type, 0).spec;
    return { type, dmg: U.clamp(Math.round(+S.dmg || base.dmg), 1, 18), cd: U.clamp(+S.cd || base.cd, .15, 1.4), reach: U.clamp(+S.reach || base.reach, base.reach, base.reach * 1.6), art: PL.cleanArt(S.art), ranged: base.ranged, mine: base.mine, knock: U.clamp(+S.knock || 1, .5, 6), el: ELS.indexOf(S.el) >= 0 ? S.el : '', c1: rgb3(S.c1), c2: rgb3(S.c2), seed: (+S.seed || 0) >>> 0, big: U.clamp(+S.big || 1, .7, 1.3), made: S.made ? 1 : 0 };
  }
  function cleanInfo(i) {
    i = i && typeof i === 'object' ? i : {}; const h = i.hold && typeof i.hold === 'object' ? i.hold : null; let hold = null;
    if (h && h.k === 'w') hold = { k: 'w', s: cleanGear(h.s) }; else if (h && (h.k === 'b' || h.k === 'm')) hold = { k: h.k, id: h.id | 0 };
    return { look: PL.cleanLook(i.look), hold, wrist: i.wrist === 'right' ? 'right' : 'left' };
  }
  function myInfo() { const v = hotbar[sel] || 0, w = gearOf(v); return { look: getLook(), wrist, hold: w ? { k: 'w', s: w.spec } : v >= MOB && v < ITEM ? { k: 'm', id: v - MOB } : v && mats[v] ? { k: 'b', id: v } : null }; }
  let infoKey = '';
  function sendInfo() { if (!Net.online) return; const i = myInfo(); infoKey = (hotbar[sel] || 0) + wrist; if (Net.isHost) { pinfo.host = i; Net.broadcast({ t: 'pi', id: 'host', i }); } else Net.send({ t: 'pi', i }); }
  const watchBand = new THREE.MeshLambertMaterial({ color: 0x20203a }), watchCase = new THREE.MeshLambertMaterial({ color: 0x3d3d66 }), watchFace = new THREE.MeshBasicMaterial({ color: 0x7af0ff });
  const heldBasis = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0));
  function dress(o) {
    const inf = pinfo[o.id] || {}, look = inf.look || PL.defaultLook(o.id + o.name);
    if (o.body) { o.g.remove(o.body.g); PL.disposePerson(o.body.g); }
    const b = o.body = PL.buildPerson(look); o.g.add(b.g); o.legs = b.legs; o.arms = b.arms; o.head = b.head;
    const wr = inf.wrist === 'right' ? 1 : 0, wa = b.arms[wr], ha = b.arms[1 - wr], sx = wr ? 1 : -1; o.handArm = ha; o.watchArm = wa; o.holding = '';
    const box = (w, h, d, m, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m.clone()); k.position.set(x, y, z); wa.add(k); };
    box(.19, .07, .22, watchBand, 0, -.42, 0); box(.04, .14, .15, watchCase, sx * .095, -.42, 0); box(.012, .1, .11, watchFace, sx * .118, -.42, 0);
    const hd = inf.hold; let m = null;
    if (hd && hd.k === 'w') { m = fp.weaponMesh(hd.s); m.quaternion.setFromRotationMatrix(heldBasis); m.position.set(0, -.6, -.03); }
    else if (hd && hd.k === 'b' && mats[hd.id]) { m = fp.blockMesh(mats[hd.id]); m.scale.setScalar(.85); m.position.set(0, -.72, -.14); }
    else if (hd && hd.k === 'm' && Mobs.kinds[hd.id]) { m = fp.cardMesh(Mobs.kinds[hd.id].icon); m.scale.setScalar(.8); m.position.set(0, -.6, -.22); }
    if (m) { ha.add(m); o.holding = hd.k; }
  }
  function makeAvatar(id, name) {
    const g = new THREE.Group();
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
    c.font = '800 34px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.min(250, c.measureText(name).width + 30);
    c.fillStyle = 'rgba(18,14,50,.75)'; c.beginPath(); c.roundRect ? c.roundRect(128 - w / 2, 8, w, 48, 22) : c.rect(128 - w / 2, 8, w, 48); c.fill(); c.fillStyle = '#fff'; c.fillText(name, 128, 34);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true })); tag.scale.set(1.5, .375, 1); tag.position.y = 2.35; tag.renderOrder = 5; g.add(tag);
    scene.add(g);
    const o = { id, name, g, x: 0, y: -99, z: 0, yaw: 0, pitch: 0, tx: 0, ty: -99, tz: 0, tyaw: 0, tpitch: 0, walk: 0, swingT: 0 }; dress(o); return o;
  }
  function setOther(id, name, d) {
    let o = others.get(id);
    name = cleanName(name); if (!o || o.name !== name) { if (o) dropOther(id); o = makeAvatar(id, name); o.x = d[0]; o.y = d[1]; o.z = d[2]; others.set(id, o); badge(); }
    o.tx = +d[0] || 0; o.ty = +d[1] || 0; o.tz = +d[2] || 0; o.tyaw = +d[3] || 0; o.tpitch = +d[4] || 0;
  }
  function dropOther(id) { const o = others.get(id); if (!o) return; Mobs.list.forEach(e => { if (e.rider === o) e.rider = null; }); scene.remove(o.g); PL.disposePerson(o.g); others.delete(id); badge(); }
  function stepOthers(dt) {
    const k = Math.min(1, 12 * dt);
    others.forEach(o => {
      const px = o.x, pz = o.z; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k;
      let d = o.tyaw - o.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; o.yaw += d * k; o.pitch += (o.tpitch - o.pitch) * k;
      const sp = Math.hypot(o.x - px, o.z - pz) / Math.max(dt, .001); o.walk += dt * Math.min(sp, 8) * 2.2; const sw = Math.sin(o.walk) * Math.min(1, sp / 3) * .8;
      o.moving = Math.min(1, sp / 4); o.air = false; if (o.ride && Mobs.list.indexOf(o.ride) < 0) o.ride = null;
      o.g.position.set(o.x, o.y + (o.ride ? Math.max(0, o.ride.h * .8 - .15) : 0), o.z); o.g.rotation.y = o.yaw; o.head.rotation.x = -o.pitch * .8;
      o.legs[0].rotation.x = sw; o.legs[1].rotation.x = -sw; o.arms[0].rotation.x = -sw; o.arms[1].rotation.x = sw;
      if (o.swingT > 0) { o.swingT += dt / .32; if (o.swingT >= 1) o.swingT = 0; }
      if (o.handArm && (o.holding || o.swingT > 0)) o.handArm.rotation.x = (o.holding ? .55 : 0) + (o.handArm === o.arms[0] ? -sw : sw) * .3 + (o.swingT > 0 ? Math.sin(o.swingT * Math.PI) * 1.3 : 0);
    });
  }
  function badge() {
    const b = $('netBadge'); b.textContent = Net.online ? '👥 ' + (guest ? hostName + "'s world" : 'Code ' + Net.code) + ' · ' + (others.size + 1) + (others.size ? ' builders' : ' builder') : '';
    if (state === 'room') drawRoom();
  }
  function worldPacket() {
    const s = snapshot(); delete s.player; delete s.hotbar; delete s.inv; delete s.hp; delete s.sparks; s.mobs.ents = [];
    s.ents = Mobs.list.map(e => [e.nid, e.kind.id, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(2), +e.sc.toFixed(2), e.rider ? (e.rider === rideMe ? 'host' : e.rider.id) : 0]); delete s.home; s.spawn = [P.x, P.y, P.z]; s.host = myName; s.ver = VER;
    return s;
  }
  function enterWorld(s) {                    // a guest steps into the host's world
    guest = true; hostName = cleanName(s.host); if ((s.ver | 0) !== VER) toast('⚠️ ' + hostName + ' has a different version of the game. If things look wrong, both of you refresh the page.', 9);
    restore({ v: 1, seed: s.seed, gen: s.gen, edits: s.edits, mats: s.mats, nextId: s.nextId, mobs: s.mobs, time: s.time, view: PL.viewDist });
    Mobs.puppet = true; (s.ents || []).forEach(a => { const e = Mobs.spawn(a[1], a[2], a[3], a[4], a[5], a[0], +a[6] || 1); if (e && a[7]) e.wantRider = a[7]; });
    P.x = s.spawn[0] + 1.2; P.y = s.spawn[1] + .2; P.z = s.spawn[2] + 1.2; P.fly = false; P.vx = P.vy = P.vz = 0;
    for (let i = 0; i < 30 && boxHits(P.x, P.y, P.z); i++) P.y++;
    hotbar = defaultHotbar(); customs().slice(-3).forEach((m, i) => { hotbar[8 - i] = m.id; }); Mobs.kinds.filter(k => k && !k.wild).slice(-2).forEach((k, i) => { hotbar[5 - i] = MOB + k.id; });
    surv = !!s.surv; if (surv) { hotbar = [0, 0, 0, 0, 0, 0, 0, 0, 0]; sparks = 6; setSurvival(true); } hud();
    sel = 0; drawBar(); madeOne = true; $('bForge').classList.remove('pulse'); badge(); play();
    toast("You are in " + hostName + "'s world! Everything you build here, everyone sees.", 5);
  }
  Net.onJoin = () => { };
  Net.onLeave = id => { if (names[id]) toast(names[id] + ' left.', 2.5); delete names[id]; delete pinfo[id]; if (voiceOn[id]) { delete voiceOn[id]; sendVoiceList(); } dropOther(id); };
  Net.onStatus = (s, msg) => {
    if (s === 'error') { $('rMsg').textContent = msg; $('rGo').disabled = $('rOpen').disabled = false; }
    else if (s === 'connecting') $('rMsg').textContent = 'Connecting…';
    else if (s === 'closed') { state = 'room'; show('room'); $('roomBody').innerHTML = ''; $('rMsg').textContent = msg + ' Taking you back to your own world…'; ['rOff', 'rOn'].forEach(i => $(i).classList.add('hide')); setTimeout(() => location.reload(), 2600); }
  };
  Net.onMessage = function (from, m) {
    if (!m || typeof m !== 'object') return;
    const host = Net.isHost;
    try {
      switch (m.t) {
        case 'hello': if (host) {
          names[from] = cleanName(m.name);
          if ((m.ver | 0) !== VER) { toast('⚠️ ' + names[from] + ' has ' + ((m.ver | 0) < VER ? 'an older' : 'a newer') + ' version of the game. Both of you: refresh the page, then try again.', 9); Net.sendTo(from, { t: 'oldver', ver: VER }); }
          const str = JSON.stringify(worldPacket()), n = Math.ceil(str.length / 48000);
          for (let i = 0; i < n; i++) Net.sendTo(from, { t: 'init', i, n, s: str.slice(i * 48000, (i + 1) * 48000) });
          if (m.i) pinfo[from] = cleanInfo(m.i);
          setOther(from, names[from], [P.x, P.y, P.z, 0, 0]); toast(names[from] + ' joined your world!', 3); sfx.forge();
          pinfo.host = myInfo(); for (const id in pinfo) if (id !== from && (id === 'host' || names[id])) Net.sendTo(from, { t: 'pi', id, i: pinfo[id] });
          if (pinfo[from]) Net.broadcast({ t: 'pi', id: from, i: pinfo[from] }, from);
          Net.sendTo(from, { t: 'rules', chat: rules.chat, voice: rules.voice }); Net.sendTo(from, { t: 'vcs', a: voiceIds() });
        } break;
        case 'oldver': if (!host) { $('rMsg').textContent = 'You and your friend have different versions of the game. Both of you: refresh the page (Ctrl + Shift + R), then join again.'; toast('⚠️ Different game versions. Both of you: refresh the page, then join again.', 9); } break;
        case 'init': if (!host) { if (m.i === 0) initBuf = []; initBuf.push(m.s); if (initBuf.length === m.n) { const s = JSON.parse(initBuf.join('')); initBuf = []; enterWorld(s); } } break;
        case 'b': {
          const d = m.d; if (!Array.isArray(d)) break; remote = true;
          for (let i = 0; i + 3 < d.length; i += 4) { const id = d[i + 3] | 0; if (id === 0 || mats[id]) { rawSet(d[i] | 0, d[i + 1] | 0, d[i + 2] | 0, id); if (host) wake(d[i] | 0, d[i + 1] | 0, d[i + 2] | 0); } }
          remote = false; if (host) Net.broadcast(m, from);
        } break;
        case 'p': if (host && names[from] && Array.isArray(m.d)) setOther(from, names[from], m.d); break;
        case 'ps': if (!host) {
          if (timeTarget == null && typeof m.time === 'number') time = m.time;
          const seen = new Set(); m.a.forEach(a => { if (a[0] === Net.myId) return; seen.add(a[0]); setOther(a[0], cleanName(a[1]), a.slice(2)); });
          others.forEach((o, id) => { if (!seen.has(id)) { toast(o.name + ' left.', 2.5); dropOther(id); } });
          Mobs.list.forEach(e => { if (e.wantRider && others.get(e.wantRider)) { setRider(e.nid, e.wantRider); e.wantRider = 0; } });
        } break;
        case 'newmat': if (host) { const d = cleanDef(m.def); delete d.id; const old = d.mix && mats.find(x => x && x.mix === d.mix), mt = old || PL.addMaterial(d); if (mt) { if (!old) Net.broadcast({ t: 'mat', def: defOf(mt) }); Net.sendTo(from, { t: 'mine', id: mt.id, n: m.n | 0 }); PL.changed = true; } } break;
        case 'editmat': if (host) { const d = cleanDef(m.def); if (mats[d.id] && !mats[d.id].builtin) { PL.addMaterial(d); dirtyAll(); drawBar(); Net.broadcast({ t: 'mat', def: d, edit: 1 }, from); PL.changed = true; } } break;
        case 'mat': if (!host) { const d = cleanDef(m.def); if (d.id >= PL.firstCustomId && d.id < 300) { PL.addMaterial(d); if (m.edit) { dirtyAll(); drawBar(); } } } break;
        case 'mine': if (!host) { hotbar[sel] = m.id | 0; if (surv) give(m.id | 0, m.n > 0 ? Math.min(16, m.n) : 16); drawBar(); sfx.forge(); toast('Your new block is ready! ' + (touch ? 'Tap the world to place it.' : 'Right click to place it.')); } break;
        case 'newkind': if (host) { const d = cleanDef(m.def); delete d.id; if (Mobs.kinds.filter(k => k && !k.wild).length < 60) { const k = Mobs.addKind(d); if (!k) break; Net.broadcast({ t: 'kind', def: defOf(k) }); Net.sendTo(from, { t: 'minek', id: k.id }); PL.changed = true; } } break;
        case 'kind': if (!host) { const d = cleanDef(m.def); if (d.id > 0 && d.id < 200) { Mobs.addKind(d); drawBar(); } } break;
        case 'editkind': if (host) { const d = cleanDef(m.def); if (Mobs.kinds[d.id] && d.id < 200) { Mobs.addKind(d); drawBar(); Net.broadcast({ t: 'kind', def: d }, from); PL.changed = true; } } break;
        case 'sc': if (!host) { const e = byNid(m.nid); if (e) Mobs.setScale(e, +m.s); } break;
        case 'ride': if (host) {
          const o = others.get(from); if (!o) break;
          if (!m.nid) { Mobs.list.forEach(e => { if (e.rider === o) { e.rider = null; o.ride = null; Net.broadcast({ t: 'rd', nid: e.nid, who: 0 }); } }); break; }
          const e = byNid(m.nid);
          if (e && !e.rider && (e.S.skills || {}).ride) { setRider(e.nid, from); Net.broadcast({ t: 'rd', nid: e.nid, who: from }); } else Net.sendTo(from, { t: 'rd', nid: m.nid, who: 0, no: 1 });
        } break;
        case 'rd': if (!host) { const e = byNid(m.nid); if (m.no) { if (riding && riding.nid === m.nid) { riding.rider = null; toast('Somebody is already riding that one.', 3); } break; } if (e && e.rider === rideMe && m.who === Net.myId) break; setRider(m.nid, m.who); } break;
        case 'minek': if (!host) { hotbar[sel] = MOB + (m.id | 0); drawBar(); sfx.forge(); toast('Your new creature is ready! ' + (touch ? 'Tap the ground to bring one to life.' : 'Right click the ground to bring one to life.'), 5); } break;
        case 'spawn': if (host) { const d = m.d, e = Mobs.spawn(d[0] | 0, +d[1], +d[2], +d[3], +d[4]); if (e) Net.broadcast({ t: 'ms', d: [e.nid, e.kind.id, e.x, e.y, e.z, e.yaw] }); } break;
        case 'ms': if (!host) { const d = m.d, e = Mobs.spawn(d[1], d[2], d[3], d[4], d[5], d[0], +d[6] || 1); if (e) burst(e.x - .5, e.y, e.z - .5, [1, 1, .8], 10, 3); } break;
        case 'mr': { const e = byNid(m.nid); if (e) { burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 14, 4); Mobs.remove(e); } if (host) Net.broadcast({ t: 'mr', nid: m.nid }); } break;
        case 'm': if (!host) {
          const a = m.a, seen = new Set();
          for (let i = 0; i + 6 < a.length; i += 7) { seen.add(a[i]); const e = byNid(a[i]); if (e) { e.tx = a[i + 1]; e.ty = a[i + 2]; e.tz = a[i + 3]; e.tyaw = a[i + 4]; e.tmove = a[i + 5]; e.tair = a[i + 6]; } }
          Mobs.list.slice().forEach(e => { if (!seen.has(e.nid)) Mobs.remove(e); });
        } break;
        case 'pet': { const e = byNid(m.nid); if (e) pet(e); if (host) Net.broadcast(m, from); } break;
        case 'tt': if (host) flipTime(); break;
        case 'hit': if (host) { const e = byNid(m.nid); if (e) hurtMob(e, U.clamp(+m.d || 1, 1, 16), U.clamp(+m.kx || 0, -15, 15), U.clamp(+m.kz || 0, -15, 15), String(m.el || ''), from); } break;
        case 'hf': if (!host) { const e = byNid(m.nid); if (e) { hitFx(e, String(m.el || '')); e.happy = .25; } } break;
        case 'hurt': if (!host) hurtMe(U.clamp(+m.d || 1, 1, 10), +m.x || 0, +m.z || 0, 'a ' + cleanName(m.n)); break;
        case 'loot': if (!host) lootMe(U.clamp(m.n | 0, 0, 5), m.m | 0, U.clamp(m.c | 0, 0, 5)); break;
        case 'shot': { const v3 = a => Array.isArray(a) && a.length === 3 && a.every(n => typeof n === 'number' && isFinite(n)); if (!v3(m.o) || !v3(m.d) || !v3(m.c)) break; const c = m.c.map(n => U.clamp(n, 0, 1)); if (m.k === 'beam') beam(m.o, m.d, U.clamp(+m.n || 0, 0, 40), c); else addShot(m.k === 'arrow' ? 'arrow' : 'spear', m.o, m.d, c, null); if (host) Net.broadcast({ t: 'shot', k: m.k, o: m.o, d: m.d, c, n: m.n }, from); } break;
        case 'fx': if (!host && [m.x, m.y, m.z, m.r].every(n => typeof n === 'number' && isFinite(n)) && Array.isArray(m.c) && m.c.length === 3) ring(m.x, m.y, m.z, U.clamp(m.r, 0, 8), m.c.map(n => U.clamp(+n || 0, 0, 1)), !!m.b); break;
        case 'lv': { const i = U.clamp(m.i | 0, 0, LEVELS.length - 1);
          if (host) { if (m.s === 'flag' && lv) lv.reached[from] = 1; else if (m.s === 'key') lvKey(m.r | 0, m.k | 0); break; }
          if (m.s === 'go') lvGo(i, 'Get ready!'); else if (m.s === 'say' && lv) { lv.text = String(m.x || '').slice(0, 60); lvHud(); } else if (m.s === 'room' && lv) lv.room = U.clamp(m.r | 0, 0, 9); else if (m.s === 'win' && lv) lvWin(i); else if (m.s === 'end' && lv) lvEnd(true); } break;
        case 'pi': { const id = host ? from : String(m.id || ''); if (!id || id === Net.myId || (host && !names[from])) break; pinfo[id] = cleanInfo(m.i); const o = others.get(id); if (o) dress(o); if (host) Net.broadcast({ t: 'pi', id, i: pinfo[id] }, from); } break;
        case 'sw': { const id = host ? from : String(m.id || ''), o = others.get(id); if (o) o.swingT = .0001; if (host) Net.broadcast({ t: 'sw', id }, from); } break;
        case 'chat': if (host) { if (!rules.chat || !names[from]) break; const now = performance.now(); if (now - (chatAt[from] || 0) < 700) break; chatAt[from] = now; const txt = cleanChat(m.s); if (!txt) break; Net.broadcast({ t: 'chat', n: names[from], s: txt }); showChat(names[from], txt); } else showChat(cleanName(m.n), cleanChat(m.s)); break;
        case 'rules': if (!host) { rules.chat = !!m.chat; rules.voice = !!m.voice; if (!rules.voice && voice.on) { leaveVoice(); toast('Voice chat was turned off for this world.', 3); } } break;
        case 'vc': if (host && names[from]) { if (m.on && rules.voice) voiceOn[from] = 1; else delete voiceOn[from]; sendVoiceList(); } break;
        case 'vcs': if (!host && Array.isArray(m.a)) voiceList(m.a.map(String).slice(0, 12)); break;
        case 'gift': if (host) {
          if (!names[from]) break; const now = performance.now(); if (now - (giftAt[from] || 0) < 1200) break; giftAt[from] = now;
          const g = { t: 'gift', n: names[from], k: String(m.k || ''), d: m.d }, to = String(m.to || '');
          if (to === 'all') { Net.broadcast(g, from); getGift(g); } else if (to === 'host') getGift(g); else if (names[to]) Net.sendTo(to, g);
        } else getGift(m); break;
        case 'delmat': if (!host) removeMaterial(m.id | 0); break;
        case 'delkind': if (!host) { Mobs.removeKind(m.id | 0); hotbar = hotbar.map(h => h === MOB + (m.id | 0) ? 0 : h); drawBar(); } break;
      }
    } catch (err) { remote = false; if (window.console) console.warn('net message problem', m.t, err); }
  };
  setInterval(function () {                 // ten times a second: send what changed
    if (!Net.online) return; tick++; if ((hotbar[sel] || 0) + wrist !== infoKey) sendInfo();
    while (outBlocks.length) out({ t: 'b', d: outBlocks.splice(0, 4000) });
    const me = [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2), +P.yaw.toFixed(2), +P.pitch.toFixed(2)];
    if (Net.isHost) {
      if (!Net.count()) return;
      const a = [['host', myName].concat(me)]; others.forEach(o => a.push([o.id, o.name, +o.tx.toFixed(2), +o.ty.toFixed(2), +o.tz.toFixed(2), +o.tyaw.toFixed(2), +o.tpitch.toFixed(2)]));
      Net.broadcast({ t: 'ps', time: +time.toFixed(4), a });
      if (tick % 2 === 0) { const ma = []; Mobs.list.forEach(e => ma.push(e.nid, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(2), +(e.moving || 0).toFixed(1), e.air ? 1 : 0)); Net.broadcast({ t: 'm', a: ma }); }
    } else if (guest) Net.send({ t: 'p', d: me });
  }, 100);

  /* ---------- my character: face, clothes and accessories ---------- */
  const saveLooks = () => { try { localStorage.setItem('promptlands.look', JSON.stringify(myLook)); localStorage.setItem('promptlands.looks', JSON.stringify(looks)); } catch (e) { } };
  function setLook(l) { myLook = PL.cleanLook(l); saveLooks(); fp.refresh(); sendInfo(); drawChar(); }
  const charPv = (function () {
    let r = null, sc, cam, person = null, spin = 0, drag = null;
    function init() {
      const cv = $('chPv'); r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.setSize(260, 340, false);
      sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(32, 260 / 340, .1, 20); cam.position.set(0, 1.05, -4.1); cam.lookAt(0, .98, 0);
      const d = new THREE.DirectionalLight(0xffffff, .7); d.position.set(-1, 2, -2); sc.add(new THREE.AmbientLight(0xffffff, .72), d);
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .06, 28), new THREE.MeshLambertMaterial({ color: 0x3b3590 })); floor.position.y = -.03; sc.add(floor);
      cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag != null) { spin += (e.clientX - drag) * .012; drag = e.clientX; } }); cv.addEventListener('pointerup', () => { drag = null; });
    }
    return {
      show(look) { if (!r) init(); if (person) { sc.remove(person.g); PL.disposePerson(person.g); } person = PL.buildPerson(look); sc.add(person.g); this.draw(0); },
      draw(dt) { if (!r || !person) return; const t = performance.now() / 1000; person.g.rotation.y = spin + Math.sin(t * .7) * .45; person.arms[0].rotation.x = Math.sin(t * 2) * .12; person.arms[1].rotation.x = -Math.sin(t * 2) * .12; r.render(sc, cam); }
    };
  })();
  setInterval(() => { if (state === 'char') charPv.draw(.04); }, 40);
  function drawChar() {
    if (state !== 'char') return;
    const L = getLook(), box = $('chOpts'); box.innerHTML = ''; charPv.show(L);
    for (const grp in PL.LOOK_GROUPS) {
      const h = document.createElement('div'); h.className = 'lbl'; h.textContent = grp; box.appendChild(h);
      PL.LOOK_GROUPS[grp].forEach(k => {
        const row = document.createElement('div'); row.className = 'chRow'; row.innerHTML = '<span>' + PL.LOOK_LABELS[k] + '</span>'; const seg = document.createElement('div'); seg.className = 'seg'; row.appendChild(seg);
        PL.LOOK[k].forEach((v, i) => { const b = document.createElement('button'); if (v[0] === '#') { b.className = 'sw'; b.style.background = v; b.title = PL.LOOK_LABELS[k]; } else b.textContent = v === 'none' ? 'None' : v[0].toUpperCase() + v.slice(1); if (L[k] === i) b.classList.add('on'); b.onclick = () => { const n = getLook(); n[k] = i; sfx.click(); setLook(n); }; seg.appendChild(b); });
        box.appendChild(row);
      });
    }
    // full skins
    $('skOff').classList.toggle('hide', !L.suit); $('skNote').textContent = L.suit ? 'You are wearing a full skin. Hats, glasses and things on your back still go on top.' : '';
    const kit = $('skKit'), cur = L.suit && PL.SKINS.find(k => k.name === L.name && k.kit); kit.innerHTML = '';
    if (cur) { const mk = (txt, fn) => { const x = document.createElement('button'); x.className = 'chip'; x.textContent = txt; x.onclick = fn; kit.appendChild(x); }; const lab = document.createElement('span'); lab.textContent = cur.name + '\'s kit:'; kit.appendChild(lab);
      mk('⚔️ ' + cur.kit.weapon, () => kitWeapon(cur.kit)); mk(PL.BUILDS[cur.kit.build].icon + ' ' + PL.BUILDS[cur.kit.build].name + ' blueprint', () => { const b = addKitBp(cur.kit.build); if (b) { sfx.forge(); bpTake(b, false); } }); }
    const pre = $('skPre'); pre.innerHTML = '';
    PL.SKINS.forEach(k => { const b = document.createElement('button'); b.className = 'skBtn'; b.title = k.name + ', the ' + k.words; b.appendChild(PL.suitCanvas(PL.makeSuit(k.o), 2)); const t = document.createElement('span'); t.textContent = k.name; b.appendChild(t); b.onclick = () => { const n = getLook(); Object.assign(n, k.look); n.suit = PL.makeSuit(k.o); n.name = k.name; sfx.forge(); setLook(n); }; pre.appendChild(b); });
    const w = $('chWard'); w.innerHTML = '';
    if (!looks.length) w.innerHTML = '<span class="none">No costumes saved yet. Dress up, name it, and press Save.</span>';
    looks.forEach((c, i) => {
      const d = document.createElement('div'); d.className = 'cost'; const wear = document.createElement('button'); wear.className = 'chip'; wear.textContent = '👕 ' + (c.name || 'Costume ' + (i + 1)); wear.title = 'Wear this costume'; wear.onclick = () => { sfx.forge(); setLook(c); };
      d.appendChild(wear);
      if (Net.online) { const g = document.createElement('button'); g.className = 'chip'; g.textContent = '🎁'; g.title = 'Give a copy to a friend'; g.onclick = () => shareMenu('c', c, c.name || 'costume'); d.appendChild(g); }
      const x = document.createElement('button'); x.className = 'chip'; x.textContent = '✕'; x.title = 'Throw away'; x.onclick = () => { looks.splice(i, 1); saveLooks(); drawChar(); }; d.appendChild(x);
      w.appendChild(d);
    });
    $('chShare').classList.toggle('hide', !Net.online);
  }
  $('chRandom').onclick = () => { sfx.forge(); setLook(PL.randomLook()); };
  let skVar = 0, skLast = '';
  const skMake = () => { const t = $('skWords').value.trim(); if (!t) { toast('Type what your skin should look like first, like "blue space knight with a star".', 4); return; } skVar = t === skLast ? skVar + 1 : 0; skLast = t; const r = PL.parseSkin(t, skVar, getLook()), n = getLook(); n.suit = r.suit; sfx.forge(); setLook(n); $('skNote').textContent = 'I made: ' + r.understood.join(', ') + '. Press Make again for a different one.'; };
  $('skGo').onclick = skMake; $('skWords').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') skMake(); });
  $('skPick').onclick = () => $('skFile').click();
  $('skFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), url = URL.createObjectURL(f); im.onload = () => { URL.revokeObjectURL(url); const n = getLook(); n.suit = PL.suitFromImage(im, true); sfx.forge(); setLook(n); $('skNote').textContent = 'Made from your picture. It works best with one character standing up, seen from the front, on a plain background.'; }; im.onerror = () => { URL.revokeObjectURL(url); toast('That file is not a picture I can read.', 3); }; im.src = url; };
  $('skOff').onclick = () => { const n = getLook(); delete n.suit; sfx.click(); setLook(n); };
  $('chSave').onclick = () => { if (looks.length >= 24) { toast('Your wardrobe is full. Throw a costume away first.', 3); return; } const c = getLook(); c.name = cleanName($('chName').value || 'Costume ' + (looks.length + 1)).slice(0, 16); looks.push(c); $('chName').value = ''; saveLooks(); sfx.forge(); drawChar(); };
  $('chShare').onclick = () => { const c = getLook(); c.name = cleanName($('chName').value || myName + ' look').slice(0, 16); shareMenu('c', c, 'what you are wearing'); };

  /* ---------- giving things to friends ---------- */
  const giftAt = {};
  function shareMenu(kind, d, label) {
    if (!Net.online || !others.size) { toast('Nobody else is here yet. Open ⌚ Friends to build together, then you can share.', 4); return; }
    const box = $('share'), list = $('shList'); $('shTitle').textContent = '🎁 Give a copy of ' + label + ' to…'; list.innerHTML = '';
    const add = (to, name) => { const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = name; b.onclick = () => { box.classList.add('hide'); sendGift(to, kind, d); }; list.appendChild(b); };
    if (others.size > 1) add('all', '👥 Everyone'); others.forEach(o => add(o.id, '🧑 ' + o.name));
    box.classList.remove('hide');
  }
  $('shX').onclick = () => $('share').classList.add('hide');
  function sendGift(to, k, d) {
    if (Net.isHost) { const g = { t: 'gift', n: myName, k, d }; if (to === 'all') Net.broadcast(g); else Net.sendTo(to, g); } else Net.send({ t: 'gift', to, k, d });
    sfx.forge(); toast('🎁 Sent!', 2);
  }
  function keepBlock(def) {               // a guest was given a block: put a copy in their own world too, so it is there when they go home
    try { const sv = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!sv || !Array.isArray(sv.mats)) return false; const id = Math.max(PL.firstCustomId, sv.nextId | 0); if (id >= 300) return false; if (sv.mats.some(m => m.name === def.name && JSON.stringify(m.spec) === JSON.stringify(def.spec))) return true; sv.mats.push({ id, name: def.name, prompt: def.prompt, variant: def.variant, spec: def.spec, tweak: def.tweak }); sv.nextId = id + 1; localStorage.setItem(SAVE_KEY, JSON.stringify(sv)); return true; } catch (e) { return false; }
  }
  function getGift(m) {
    const who = cleanName(m.n), d = m.d && typeof m.d === 'object' ? m.d : {};
    if (m.k === 'w') {
      if (gear.length >= 30) { toast('🎁 ' + who + ' sent you a weapon, but your bag is full.', 4); return; }
      const w = addGear(String(d.name || 'Weapon').replace(/[<>]/g, '').slice(0, 28), String(d.prompt || '').slice(0, 120), cleanGear(d.spec)); toHand(ITEM + w.id); drawBar();
      toast('🎁 ' + who + ' gave you ' + w.name + '! It is in ⌚ My stuff.', 5);
    } else if (m.k === 'c') {
      if (looks.length >= 24) { toast('🎁 ' + who + ' sent you a costume, but your wardrobe is full.', 4); return; }
      const c = PL.cleanLook(d); if (!c.name) c.name = who + ' look'; looks.push(c); saveLooks(); toast('🎁 ' + who + ' gave you the costume "' + c.name + '"! Open ⌚ My character to wear it.', 6); if (state === 'char') drawChar();
    } else if (m.k === 'b') {
      const mt = mats[d.id | 0]; if (!mt || mt.builtin) return;
      toHand(mt.id); if (surv) give(mt.id, 16); drawBar(); const kept = guest && keepBlock(defOf(mt));
      toast('🎁 ' + who + ' gave you ' + mt.name + '!' + (kept ? ' A copy is saved in your own world too.' : ''), 5);
    } else return;
    sfx.forge();
  }

  /* ---------- talking: typed chat and voice chat ---------- */
  const rules = { chat: true, voice: true }, chatAt = {}, voiceOn = {};
  const BAD = /\b(f+u+c+k+\w*|s+h+i+t+\w*|b+i+t+c+h+\w*|a+s+s+h+o+l+e+\w*|d+a+m+n+\w*|c+r+a+p+\w*|d+i+c+k+\w*|p+i+s+s+\w*|c+u+n+t+\w*|s+l+u+t+\w*|w+h+o+r+e+\w*|n+i+g+g+\w*|f+a+g+\w*|r+e+t+a+r+d+\w*|k+y+s+|s+t+f+u+|w+t+f+)\b/gi;
  const cleanChat = t => String(t || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120).replace(BAD, w => '*'.repeat(Math.min(6, w.length)));
  function showChat(name, text) {
    if (!text) return; const log = $('chat'), d = document.createElement('div'); const b = document.createElement('b'); b.textContent = name + ': '; d.appendChild(b); d.appendChild(document.createTextNode(text)); log.appendChild(d);
    while (log.children.length > 8) log.removeChild(log.firstChild); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 600); }, 14000); tone(880, 990, .05, 'sine', .04);
  }
  function say(text) {
    if (!Net.online) return; if (!rules.chat) { cmdSay('Chat is turned off in this world.', true); return; }
    const t = cleanChat(text); if (!t) return; if (Net.isHost) { Net.broadcast({ t: 'chat', n: myName, s: t }); showChat(myName, t); } else Net.send({ t: 'chat', s: t });
  }
  const voice = { on: false, muted: false, stream: null, calls: {}, els: {}, set: new Set() };
  const voiceIds = () => Object.keys(voiceOn).concat(voice.on && Net.isHost ? ['host'] : []);
  function sendVoiceList() { if (!Net.isHost) return; const a = voiceIds(); Net.broadcast({ t: 'vcs', a }); voiceList(a); }
  function voiceList(a) { voice.set = new Set(a); syncVoice(); voiceChip(); if (state === 'room') drawRoom(); }
  function endCall(id) { const c = voice.calls[id]; delete voice.calls[id]; try { if (c) c.close(); } catch (e) { } const a = voice.els[id]; if (a) { a.srcObject = null; delete voice.els[id]; } }
  function hookCall(id, c) {
    voice.calls[id] = c;
    c.on('stream', st => { let a = voice.els[id]; if (!a) { a = voice.els[id] = new Audio(); a.autoplay = true; } a.srcObject = st; const p = a.play(); if (p && p.catch) p.catch(() => { }); });
    const end = () => { if (voice.calls[id] === c) endCall(id); }; c.on('close', end); c.on('error', end);
  }
  function syncVoice() {
    if (!voice.on) return; const me = String(Net.myId);
    voice.set.forEach(id => { if (id === me || voice.calls[id]) return; if (me > id) { const c = Net.call(id, voice.stream); if (c) hookCall(id, c); } });
    for (const id in voice.calls) if (!voice.set.has(id)) endCall(id);
  }
  Net.onCall = c => { const id = Net.fromPeer(c.peer); if (!voice.on || !rules.voice || !(id === 'host' || others.has(id))) { try { c.close(); } catch (e) { } return; } if (voice.calls[id]) endCall(id); c.answer(voice.stream); hookCall(id, c); };
  function voiceChip() { const el = $('voiceChip'); el.classList.toggle('hide', !voice.on); el.textContent = voice.muted ? '🔇 Muted · ' + (touch ? 'tap to talk' : 'M to talk') : '🎙️ Voice on · ' + (voice.set.size) + ' talking · ' + (touch ? 'tap to mute' : 'M to mute'); }
  function muteVoice(m) { voice.muted = m; if (voice.stream) voice.stream.getAudioTracks().forEach(t => { t.enabled = !m; }); voiceChip(); }
  function joinVoice() {
    if (!Net.online) return; if (!rules.voice) { toast('Voice chat is turned off in this world.', 3); return; }
    if (!Net.canVoice()) { toast('Voice chat does not work in this browser.', 4); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(st => {
      if (!Net.online) { st.getTracks().forEach(t => t.stop()); return; }
      voice.stream = st; voice.on = true; voice.muted = false; if (Net.isHost) sendVoiceList(); else Net.send({ t: 'vc', on: 1 });
      voiceChip(); toast('🎙️ You are in voice chat. Friends who joined voice can hear you.', 5);
    }).catch(() => toast('The microphone was not allowed. Allow it in the browser to use voice chat.', 5));
  }
  function leaveVoice(quiet) {
    if (!voice.on) return; voice.on = false; if (voice.stream) voice.stream.getTracks().forEach(t => t.stop()); voice.stream = null; Object.keys(voice.calls).forEach(endCall);
    if (Net.online) { if (Net.isHost) sendVoiceList(); else Net.send({ t: 'vc', on: 0 }); } voiceChip(); if (!quiet) toast('You left voice chat.', 2);
  }
  $('voiceChip').onclick = () => muteVoice(!voice.muted);
  const sendRules = () => { rules.chat = $('rChat').checked; rules.voice = $('rVoice').checked; if (Net.isHost) { Net.broadcast({ t: 'rules', chat: rules.chat, voice: rules.voice }); if (!rules.voice) { leaveVoice(true); for (const k in voiceOn) delete voiceOn[k]; sendVoiceList(); } } };
  $('rChat').onchange = sendRules; $('rVoice').onchange = sendRules;

  /* the "Build with friends" card */
  function drawRoom() {
    const on = Net.online; $('rOff').classList.toggle('hide', on); $('rOn').classList.toggle('hide', !on);
    if (!on) { $('rName').value = myName; return; }
    $('rTitle').textContent = guest ? "You are building in " + hostName + "'s world" : 'Your world is open! Tell your friends this code:';
    $('rCode').textContent = guest ? '' : Net.code; $('rCode').classList.toggle('hide', guest);
    const list = $('rList'); list.innerHTML = '';
    [[Net.myId, myName + ' (you)']].concat([...others.values()].map(o => [o.id, o.name])).forEach(a => { const li = document.createElement('li'); li.textContent = '🧑 ' + a[1] + (voice.set.has(String(a[0])) ? '  🎙️' : ''); const o = others.get(a[0]); if (o) { const b = document.createElement('button'); b.className = 'goBtn'; b.textContent = '✨ Go to'; b.onclick = () => { play(); goFriend(o); }; li.appendChild(b); } list.appendChild(li); });
    $('rRules').classList.toggle('hide', guest); $('rChat').checked = rules.chat; $('rVoice').checked = rules.voice;
    $('rNote').textContent = guest ? 'Blocks and creatures you invent here stay in this world. Your own world is safe and waiting for you.' : 'Keep this tab open while friends are building. Up to ' + Net.MAX + ' friends can join. When you close the room, everything they built stays in your world.';
    $('rLeave').textContent = guest ? '🚪 Leave and go back to my world' : '🚪 Close the room';
  }
  function openRoom(from) { roomFrom = from; state = 'room'; show('room'); $('rMsg').textContent = ''; $('rGo').disabled = $('rOpen').disabled = false; if (document.pointerLockElement) document.exitPointerLock(); drawRoom(); }
  function takeName() { myName = cleanName($('rName').value); try { localStorage.setItem('promptlands.name', myName); } catch (e) { } }
  $('rOpen').onclick = () => {
    takeName(); $('rOpen').disabled = true; if (!hasSave) { hasSave = true; }
    Net.host(() => { guest = false; pinfo.host = myInfo(); badge(); drawRoom(); save(); });
  };
  $('rGo').onclick = () => {
    const code = $('rCode2').value.trim().toUpperCase(); if (code.length < 4) { $('rMsg').textContent = 'Type the code your friend gave you.'; return; }
    takeName(); $('rGo').disabled = true; if (hasSave && state !== 'title') save();
    Net.join(code, () => { $('rMsg').textContent = 'Found it! Loading the world…'; Net.send({ t: 'hello', name: myName, i: myInfo(), ver: VER }); });
  };
  $('rLeave').onclick = () => {
    if (guest) { Net.leave(true); location.reload(); return; }
    leaveVoice(true); Net.leave(true); [...others.keys()].forEach(dropOther); for (const k in names) delete names[k]; for (const k in voiceOn) delete voiceOn[k]; badge(); drawRoom(); toast('Room closed.', 2);
  };
  $('rBack').onclick = () => { if (roomFrom === 'title') { state = 'title'; show('title'); } else play(); };
  $('bJoin').onclick = () => openRoom('title'); $('bRoom').onclick = () => openRoom('play');
  $('rCode2').addEventListener('keydown', e => { if (e.key === 'Enter') $('rGo').click(); });

  /* ================= adventure: survival, weapons, wild creatures, portals, flowing liquids ================= */
  let surv = false, hp = 20, sparks = 0, inv = {}, hurtCool = 0, regenT = 0, atkT = 0, lavaT = 0;
  let gear = [], gearNext = 1;                  // weapons belong to the player, not to one world
  try { const g = JSON.parse(localStorage.getItem('promptlands.gear') || 'null'); if (g && Array.isArray(g.list)) { gear = g.list.filter(w => w && w.spec && w.id); gearNext = Math.max(1, g.next | 0, ...gear.map(w => w.id + 1)); } } catch (e) { }
  const saveGear = () => { try { localStorage.setItem('promptlands.gear', JSON.stringify({ list: gear, next: gearNext })); } catch (e) { } };
  const gearOf = v => v >= ITEM ? gear.find(w => w.id === v - ITEM) : null;
  const wep = () => gearOf(hotbar[sel]);
  const iconCache = {};
  const gearIcon = (w, size) => copyCanvas(iconCache[w.id + ':' + size] || (iconCache[w.id + ':' + size] = PL.weaponIcon(w.spec, size)));
  function addGear(name, prompt, spec) { if (gear.length >= 30) gear.shift(); const w = { id: gearNext++, name, prompt, spec }; gear.push(w); saveGear(); return w; }
  function toHand(v) { let i = hotbar.indexOf(v); if (i < 0) { i = hotbar[sel] ? hotbar.indexOf(0) : sel; if (i < 0) i = sel; hotbar[i] = v; } return i; }
  function give(id, n) { inv[id] = (inv[id] || 0) + n; if (hotbar.indexOf(id) < 0) { const i = hotbar.indexOf(0); if (i >= 0) hotbar[i] = id; } drawBar(); PL.changed = true; }
  function gain(n) { sparks += n; hud(); PL.changed = true; }
  function pay(n, what) { if (!surv) return true; if (sparks < n) { toast('You need ' + n + ' ✨ to ' + what + '. Mine Spark Ore, open chests or beat monsters to earn sparks.', 5); return false; } sparks -= n; hud(); return true; }
  function hud() {
    $('vitals').classList.toggle('hide', !surv); $('hud').classList.toggle('surv', surv); if (!surv) return;
    const full = Math.ceil(hp / 2); $('hearts').textContent = '❤️'.repeat(Math.max(0, full)) + '🖤'.repeat(Math.max(0, 10 - full)); $('sparks').textContent = '✨ ' + sparks;
  }
  function damage(d, why) {
    if (!surv || hurtCool > 0 || state !== 'play') return; hp -= d; hurtCool = .5; regenT = 0; hud();
    const h = $('hurt'); h.style.transition = 'none'; h.style.opacity = .45; requestAnimationFrame(() => { h.style.transition = 'opacity .5s'; h.style.opacity = 0; });
    tone(220, 110, .18, 'sawtooth', .12); shake = Math.max(shake, .2);
    if (hp <= 0) { hp = 20; hud(); getOff(); goHome(false); if (lv) { const s = lvStart(lv.i, lv.room); P.x = s[0]; P.y = s[1]; P.z = s[2]; } P.vx = P.vy = P.vz = 0; toast('💫 Knocked out by ' + (why || 'a monster') + '! You wake up ' + (P.home ? 'at your checkpoint.' : 'back where you started.') + ' You kept all your things.', 6); }
  }
  function hurtMe(d, sx, sz, why) { const dx = P.x - sx, dz = P.z - sz, l = Math.hypot(dx, dz) || 1; P.vx += dx / l * 7; P.vz += dz / l * 7; P.vy = Math.max(P.vy, 5); P.ground = false; if (surv) damage(d, why); else tone(300, 200, .1, 'square', .06); }
  /* hitting creatures */
  function hurtMob(e, dmg, kx, kz, el, by, chained) {
    if (el === 'fire') dmg += 2;
    e.hp -= dmg; e.happy = .25; e.vx += kx; e.vz += kz; e.vy = Math.max(e.vy, 4.5); e.ground = false;
    if (el === 'ice') e.slowT = 4; if (el === 'poison') e.poisonT = 4.5;
    hitFx(e, el); if (Net.online) Net.broadcast({ t: 'hf', nid: e.nid, el });
    if (el === 'lightning' && !chained) { const o = Mobs.list.find(m => m !== e && Math.hypot(m.x - e.x, m.y - e.y, m.z - e.z) < 6 && (m.wild || m.S.act === 'hunt')); if (o) { for (let i = 0; i <= 8; i++) spawn(e.x + (o.x - e.x) * i / 8, e.y + e.h / 2 + (o.y - e.y) * i / 8, e.z + (o.z - e.z) * i / 8, 0, 0, 0, [1, 1, .4], .3, 1); hurtMob(o, Math.ceil(dmg / 2), 0, 0, '', by, true); } }
    if (e.hp <= 0) {
      const n = e.S.act === 'hunt' ? 1 + Math.floor(Math.random() * 3) : 0, dr = n ? DROPS[e.kind.name] : null, dm = dr ? B[dr[0]] : 0, dc = dm ? 1 + Math.floor(Math.random() * dr[1]) : 0;
      burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 16, 5); tone(400, 120, .25, 'sine', .1); removeMob(e);
      if (n) { if (by) Net.sendTo(by, { t: 'loot', n, m: dm, c: dc }); else lootMe(n, dm, dc); }
    }
  }
  const DROPS = { Slime: ['mushroom', 2], Shadow: ['crystal', 2], 'Bone Walker': ['iron', 2], 'Cave Spider': ['coal', 3], 'Lava Imp': ['gold', 2], 'Thorn Boar': ['log', 3], Stinger: ['lamp', 2], Scorpion: ['sandstone', 3], Yeti: ['ice', 3], Wisp: ['gem', 1], Rex: ['gold', 3], 'Night Bat': ['coal', 2], 'Moon Wolf': ['gem', 2], 'Ember Dragon': ['gem', 4], 'King Slime': ['gem', 4], 'Bone King': ['gold', 4], 'Frost Giant': ['crystal', 4], 'Storm Wyvern': ['gem', 4], 'Shadow Lord': ['crystal', 4], 'Rex King': ['gold', 4] };
  function lootMe(n, m, c) { gain(n); if (m && c && mats[m]) give(m, c); toast('+' + n + ' ✨' + (m && c && mats[m] ? '  +' + c + ' × ' + mats[m].name : ''), 2.2); }
  function hitFx(e, el) { const c = el ? PL.elementColor(el) : [1, .3, .3]; for (let i = 0; i < 9; i++) spawn(e.x + (Math.random() - .5) * e.r * 2, e.y + Math.random() * e.h, e.z + (Math.random() - .5) * e.r * 2, (Math.random() - .5) * 3, Math.random() * 3, (Math.random() - .5) * 3, c, .45, el ? 1 : 0); tone(260, 160, .08, 'square', .07); }
  function strike(e, w) {
    const S = w ? w.spec : { dmg: 1, knock: 1, el: '' }, k = 5 * S.knock, kx = -Math.sin(P.yaw) * k, kz = -Math.cos(P.yaw) * k;
    if (guest) { hitFx(e, S.el); Net.send({ t: 'hit', nid: e.nid, d: S.dmg, kx, kz, el: S.el }); } else hurtMob(e, S.dmg, kx, kz, S.el, null);
  }
  function swing() { fp.swing(); }
  /* left click with a weapon in your hand. Returns true when the weapon did something. */
  function useWeapon(w) {
    const S = w.spec; if (atkT > 0) return true;
    if (S.ranged) {
      atkT = S.cd; swing();
      if (S.type === 'bow') { fire('arrow', w, 1); tone(500, 200, .12, 'triangle', .08); return true; }
      const cp = Math.cos(P.pitch), dx = -Math.sin(P.yaw) * cp, dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * cp, ox = P.x, oy = P.y + 1.5 + rideUp(), oz = P.z;
      let far = S.reach; for (let t = .5; t < S.reach; t += .25) { const m = mats[PL.getBlock(Math.floor(ox + dx * t), Math.floor(oy + dy * t), Math.floor(oz + dz * t))]; if (m && m.solid) { far = t; break; } }
      const hit = Mobs.raycast(ox, oy, oz, dx, dy, dz, far), end = hit ? hit.t : far, laser = S.type === 'laser', c = S.el ? PL.elementColor(S.el) : laser ? [.35, 1, 1] : [.8, .5, 1];
      if (laser) { beam([ox, oy - .15, oz], [dx, dy, dz], end, c); out({ t: 'shot', k: 'beam', o: [ox, oy - .15, oz], d: [dx, dy, dz], c, n: end }); tone(1500, 500, .09, 'sawtooth', .05); }
      else { for (let t = .8; t < end; t += .45) spawn(ox + dx * t, oy + dy * t, oz + dz * t, 0, 0, 0, c, .25 + t * .01, 1); tone(900, 1500, .12, 'sine', .08); }
      if (hit) strike(hit.e, w); else burst(ox + dx * end - .5, oy + dy * end - .5, oz + dz * end - .5, c, 5, 2);
      return true;
    }
    if (ctarget) { const e = ctarget; if (Math.hypot(e.x - P.x, e.z - P.z) > S.reach + e.r) return true; atkT = S.cd; swing(); strike(e, w); return true; }
    return false;
  }

  /* ---------- things that fly: arrows, thrown spears, laser beams ---------- */
  const shots = [], THROW = { spear: 1, dagger: 1, axe: 1 };
  function shotMesh(kind, c) {
    const grp = new THREE.Group(), col = new THREE.Color(c[0], c[1], c[2]), L = kind === 'arrow' ? .9 : 1.6;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, L), new THREE.MeshBasicMaterial({ color: kind === 'arrow' ? 0xc8a878 : 0x84582e })); grp.add(shaft);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, .26), new THREE.MeshBasicMaterial({ color: col })); tip.position.z = L / 2; grp.add(tip);
    if (kind === 'arrow') { const f = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .2), new THREE.MeshBasicMaterial({ color: 0xf2f2f2 })); f.position.z = -L / 2; grp.add(f); }
    scene.add(grp); return grp;
  }
  function addShot(kind, o, d, c, w, mul) {
    if (shots.length > 60) { const old = shots.shift(); scene.remove(old.g); }
    const v = kind === 'arrow' ? 36 : 25; shots.push({ kind, x: o[0], y: o[1], z: o[2], vx: d[0] * v, vy: d[1] * v + (kind === 'arrow' ? 1.5 : 3), vz: d[2] * v, grav: kind === 'arrow' ? 11 : 16, g: shotMesh(kind, c), life: 6, w, mul: mul || 1, stuck: false });
  }
  function beam(o, d, len, c) { for (let t = .6; t < len; t += .22) spawn(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, 0, 0, 0, c, .16 + t * .004, 1); }
  function aimDir() { const cp = Math.cos(P.pitch); return [-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp]; }
  function fire(kind, w, mul) {
    const d = aimDir(), o = [P.x + d[0] * .5, P.y + 1.5 + rideUp(), P.z + d[2] * .5], c = w.spec.el ? PL.elementColor(w.spec.el) : kind === 'arrow' ? [.75, .75, .8] : [w.spec.c1[0] / 255, w.spec.c1[1] / 255, w.spec.c1[2] / 255];
    addShot(kind, o, d, c, w, mul); out({ t: 'shot', k: kind, o, d, c });
  }
  function shotStep(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.life -= dt; if (s.life <= 0) { scene.remove(s.g); shots.splice(i, 1); continue; } if (s.stuck) continue;
      s.vy -= s.grav * dt; const sp = Math.hypot(s.vx, s.vy, s.vz), dist = sp * dt, dx = s.vx / sp, dy = s.vy / sp, dz = s.vz / sp;
      let far = dist, wall = false; for (let t = 0; t <= dist; t += .2) { const m = mats[PL.getBlock(Math.floor(s.x + dx * t), Math.floor(s.y + dy * t), Math.floor(s.z + dz * t))]; if (m && m.solid) { far = t; wall = true; break; } }
      if (s.w) { const hit = Mobs.raycast(s.x, s.y, s.z, dx, dy, dz, far + .3); if (hit && hit.e !== riding) { strike(hit.e, s.mul === 1 ? s.w : { spec: Object.assign({}, s.w.spec, { dmg: Math.round(s.w.spec.dmg * s.mul) }) }); scene.remove(s.g); shots.splice(i, 1); continue; } }
      s.x += dx * far; s.y += dy * far; s.z += dz * far; s.g.position.set(s.x, s.y, s.z); s.g.lookAt(s.x + dx, s.y + dy, s.z + dz);
      if (wall) { s.stuck = true; s.life = Math.min(s.life, 3); tone(180, 120, .05, 'square', .04); } else if (s.y < -5) s.life = 0;
    }
  }
  function throwIt(w) {
    if (atkT > 0) return; atkT = Math.max(.7, w.spec.cd * 1.6); swing(); fire('spear', w, 1.5); tone(300, 520, .14, 'triangle', .08);
  }

  /* ---------- levels: little games to finish together ---------- */
  const LEVELS = [
    { name: 'Slime Stadium', icon: '🟢', kind: 'waves', what: 'Beat 3 waves of slimes together.', floor: 'grass', wall: 'stone', waves: [['Slime', 3], ['Slime', 5], ['Slime', 4, 'Cave Spider', 2]] },
    { name: 'Sky Steps', icon: '☁️', kind: 'run', what: 'Hop across the sky. Everyone has to reach the gold flag.', len: 12, block: 'planks', wide: 3 },
    { name: 'Bone Keep', icon: '💀', kind: 'waves', what: 'Hold the keep, then beat the Bone King.', floor: 'dbrick', wall: 'dbrick', waves: [['Bone Walker', 3], ['Bone Walker', 3, 'Night Bat', 3], ['Bone King', 1, 'Bone Walker', 2]] },
    { name: 'Long Leap', icon: '🌋', kind: 'run', what: 'A longer, skinnier path. Everyone has to reach the gold flag.', len: 20, block: 'stone', wide: 2 },
    { name: "Dragon's Roost", icon: '🐉', kind: 'waves', what: 'Three waves, and the Ember Dragon comes last.', floor: 'stone', wall: 'brick', waves: [['Lava Imp', 4], ['Lava Imp', 4, 'Moon Wolf', 2], ['Ember Dragon', 1, 'Lava Imp', 3]] },
    { name: 'Frost Hall', icon: '❄️', kind: 'waves', what: 'Yetis first. Then the Frost Giant stomps in.', floor: 'snow', wall: 'ice', waves: [['Yeti', 3], ['Yeti', 3, 'Moon Wolf', 2], ['Frost Giant', 1, 'Yeti', 2]] },
    { name: 'Storm Peak', icon: '⚡', kind: 'waves', what: 'Bats, stingers, and the Storm Wyvern that calls lightning.', floor: 'stone', wall: 'dbrick', waves: [['Night Bat', 4], ['Stinger', 4, 'Wisp', 2], ['Storm Wyvern', 1, 'Night Bat', 3]] },
    { name: 'Slime Caverns', icon: '🧪', kind: 'quest', what: 'An adventure: find the gems, fight through the rooms, beat the King Slime.', floor: 'mgrass', wall: 'stone', rooms: [['key', 2], ['fight', 'Slime', 4], ['key', 3, 'Slime', 2], ['boss', 'King Slime', 1, 'Slime', 2]] },
    { name: 'The Lost Crypt', icon: '🗝️', kind: 'quest', what: 'An adventure: four rooms of bones and bats, and the Bone King at the end.', floor: 'dbrick', wall: 'dbrick', rooms: [['fight', 'Bone Walker', 3], ['key', 3, 'Night Bat', 2], ['fight', 'Night Bat', 3, 'Shadow', 2], ['boss', 'Bone King', 1, 'Bone Walker', 2]] },
    { name: 'Jungle of the Rex', icon: '🦖', kind: 'quest', what: 'An adventure: boars, stingers, hidden gems, and the Rex King.', floor: 'grass', wall: 'log', rooms: [['fight', 'Thorn Boar', 3], ['key', 4, 'Stinger', 2], ['fight', 'Stinger', 3, 'Thorn Boar', 2], ['key', 3], ['boss', 'Rex King', 1, 'Thorn Boar', 2]] },
    { name: 'Shadow Castle', icon: '🏰', kind: 'quest', what: 'The hardest adventure: five rooms, and the Shadow Lord who blinks around.', floor: 'dbrick', wall: 'brick', rooms: [['fight', 'Shadow', 3], ['key', 3, 'Wisp', 2], ['fight', 'Moon Wolf', 3, 'Shadow', 2], ['key', 5, 'Night Bat', 3], ['boss', 'Shadow Lord', 1, 'Shadow', 2]] }
  ];
  /* bosses: lots of health and special moves. slam = a shockwave around it, bolt = strikes where a player stands, summon = calls helpers, blink = pops up next to a player */
  const BOSS = {
    'King Slime': { hp: 90, moves: ['slam', 'summon'], minion: 'Slime', c: [.3, 1, .3] }, 'Bone King': { hp: 110, moves: ['summon', 'slam', 'bolt'], minion: 'Bone Walker', c: [.95, .95, .85] },
    'Ember Dragon': { hp: 130, moves: ['bolt', 'summon', 'bolt'], minion: 'Lava Imp', c: [1, .45, .1] }, 'Frost Giant': { hp: 150, moves: ['slam', 'slam', 'bolt'], c: [.6, .9, 1] },
    'Storm Wyvern': { hp: 120, moves: ['bolt', 'bolt', 'summon'], minion: 'Night Bat', c: [1, 1, .3] }, 'Shadow Lord': { hp: 120, moves: ['blink', 'slam', 'summon'], minion: 'Shadow', c: [.7, .3, 1] }, 'Rex King': { hp: 170, moves: ['slam', 'bolt', 'slam'], c: [1, .3, .2] }
  };
  let lv = null, lvDone = {}; try { lvDone = JSON.parse(localStorage.getItem('promptlands.levels') || '{}') || {}; } catch (e) { }
  const lvBase = i => [3000 + i * 400, 44, 3000], lvStart = (i, room) => { const b = lvBase(i); return [b[0] + .5, b[1] + 1.1, b[2] + .5 + (LEVELS[i].kind === 'quest' ? (room || 0) * 16 + 3 : 0)]; };
  function lvPath(i) {                     // the stepping stones of a running level: the same every time
    const L = LEVELS[i], b = lvBase(i), r = U.rng(977 + i * 31), a = []; let x = b[0], y = b[1], z = b[2] + 4;
    for (let n = 0; n < L.len; n++) { z += L.wide + 1 + Math.floor(r() * 2); x += Math.floor(r() * 5) - 2; y = U.clamp(y + Math.floor(r() * 3) - 1, 40, 52); a.push([x, y, z]); }
    return a;
  }
  function lvGoal(i) { const p = lvPath(i), e = p[p.length - 1]; return [e[0] + .5, e[1] + 1, e[2] + 6.5]; }
  function keySpot(i, r, k) { const b = lvBase(i), h = 1 + k % 3; return { x: b[0] + [-4, 4, 0, -4, 4][k % 5], z: b[2] + r * 16 + [4, 7, 11, 11, 4][k % 5], h, y: b[1] + h + 1 }; }
  function lvBuild(i) {
    const L = LEVELS[i], b = lvBase(i), id = k => B[k] || B.stone, set = (x, y, z, v) => { if (PL.getBlock(x, y, z) !== v) PL.setBlock(x, y, z, v); };
    if (L.kind === 'waves') {
      const R = 10; for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const rim = Math.abs(x) === R || Math.abs(z) === R; for (let y = -2; y <= 9; y++) set(b[0] + x, b[1] + y, b[2] + z, y <= 0 ? id(L.floor) : rim && y <= 4 ? id(L.wall) : 0); if (rim && (x === 0 || z === 0 || (Math.abs(x) === R && Math.abs(z) === R))) set(b[0] + x, b[1] + 5, b[2] + z, B.lamp); }
    } else if (L.kind === 'quest') {
      const last = L.rooms.length - 1;
      L.rooms.forEach((room, r) => {
        for (let x = -7; x <= 7; x++) for (let z = 0; z <= 15; z++) {
          const wall = Math.abs(x) === 7 || z === 0 || z === 15, door = Math.abs(x) <= 1;
          for (let y = -2; y <= 8; y++) { let v = 0; if (y <= 0) v = id(L.floor); else if (wall && y <= 5) v = id(L.wall); if (y >= 1 && y <= 3 && door) { if (z === 0 && r > 0) v = 0; if (z === 15 && r < last) v = B.glass; } if (wall && y === 6 && (x + z) % 5 === 0) v = B.lamp; set(b[0] + x, b[1] + y, b[2] + r * 16 + z, v); }
        }
        if (room[0] === 'key') for (let k = 0; k < room[1]; k++) { const q = keySpot(i, r, k); for (let y = 1; y <= q.h; y++) set(q.x, b[1] + y, q.z, id(L.wall)); for (let s = 1; s < q.h; s++) for (let y = 1; y <= s; y++) set(q.x + (q.x > b[0] ? -1 : 1) * (q.h - s), b[1] + y, q.z, id(L.wall)); set(q.x, q.y, q.z, B.gem); }
      });
    } else {
      const pad = (cx, cy, cz, w, v) => { for (let x = 0; x < w; x++) for (let z = 0; z < w; z++) { set(cx + x - (w >> 1), cy, cz + z - (w >> 1), v); for (let y = 1; y <= 3; y++) set(cx + x - (w >> 1), cy + y, cz + z - (w >> 1), 0); } };
      pad(b[0], b[1], b[2], 5, id(L.block)); const p = lvPath(i); p.forEach(q => pad(q[0], q[1], q[2], L.wide, id(L.block)));
      const e = p[p.length - 1]; pad(e[0], e[1], e[2] + 6, 5, B.gold || id(L.block)); set(e[0], e[1] + 1, e[2] + 8, B.lamp);
    }
  }
  function lvHud() { const el = $('lvBar'); if (!lv) { el.textContent = ''; return; } el.textContent = LEVELS[lv.i].icon + ' ' + LEVELS[lv.i].name + ' · ' + (lv.text || ''); }
  function lvGo(i, text) {                 // everybody: step into the level
    if (!lv || lv.i !== i) lv = { i, ret: [P.x, P.y, P.z], text: '', wave: -1, wait: 2.5, reached: {}, told: false, room: 0, on: false, keyT: 0 };
    if (riding) getOff(); const s = lvStart(i, 0); P.x = s[0] + (Math.random() - .5) * 2; P.y = s[1]; P.z = s[2] + (Math.random() - .5) * 2; P.vx = P.vy = P.vz = 0; lv.text = text || ''; lvHud();
    sfx.forge(); toast(LEVELS[i].icon + ' ' + LEVELS[i].name + ': ' + LEVELS[i].what, 6);
  }
  function lvOpen(i) {                     // the host (or a player alone) starts it
    if (guest) { toast('Ask ' + hostName + ' to start a level. Everyone goes in together.', 4); return; }
    if (lv) lvEnd(true); play(); Mobs.list.slice().forEach(e => { if (e.lv) removeMob(e); });
    lvBuild(i); lvGo(i, 'Get ready!'); out({ t: 'lv', s: 'go', i });
  }
  function lvEnd(quiet) {                  // leave the level and go back to where you were
    if (!lv) return; const r = lv.ret; lv = null; lvHud(); if (!guest) { Mobs.list.slice().forEach(e => { if (e.lv) removeMob(e); }); out({ t: 'lv', s: 'end' }); }
    P.x = r[0]; P.y = r[1]; P.z = r[2]; for (let n = 0; n < 30 && boxHits(P.x, P.y, P.z); n++) P.y++; P.vx = P.vy = P.vz = 0; if (!quiet) toast('You left the level.', 2.5);
  }
  function lvWin(i) {
    const first = !lvDone[i]; lvDone[i] = 1; try { localStorage.setItem('promptlands.levels', JSON.stringify(lvDone)); } catch (e) { }
    const n = 8 + i * 3, prompt = any(LOOT_A) + ' ' + any(LOOT_B), pw = PL.parseWeapon(prompt, 0), w = first ? addGear(pw.name, prompt, pw.spec) : null; gain(n); if (w) { sel = toHand(ITEM + w.id); drawBar(); }
    for (let k = 0; k < 40; k++) spawn(P.x + (Math.random() - .5) * 6, P.y + 2 + Math.random() * 3, P.z + (Math.random() - .5) * 6, (Math.random() - .5) * 3, 3, (Math.random() - .5) * 3, [Math.random(), Math.random(), 1], 1.4, 1);
    tone(520, 520, .12, 'triangle', .1); setTimeout(() => tone(660, 660, .12, 'triangle', .1), 130); setTimeout(() => tone(880, 880, .3, 'triangle', .1), 260);
    toast('🏆 You finished ' + LEVELS[i].name + '! +' + n + ' ✨' + (w ? ' and a ' + w.name + '.' : '.'), 7); if (lv) { lv.text = 'Finished! 🏆'; lv.won = 3.5; lvHud(); }
  }
  function lvSay(text) { if (lv && lv.text !== text) { lv.text = text; lvHud(); out({ t: 'lv', s: 'say', i: lv.i, x: text }); } }
  const lvPlayers = () => { const a = [{ id: 'host', x: P.x, y: P.y, z: P.z }]; others.forEach(o => a.push({ id: o.id, x: o.x, y: o.y, z: o.z })); return a; };
  function hitPlayers(x, y, z, r, d, name) { lvPlayers().forEach(p => { if (Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - y) < 4) { if (p.id === 'host') hurtMe(d, x, z, name); else Net.sendTo(p.id, { t: 'hurt', d, x, z, n: name }); } }); }
  function ring(x, y, z, r, c, big) { for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283 + Math.random() * .2; spawn(x + Math.cos(q) * r, y + .2, z + Math.sin(q) * r, 0, big ? 5 : 1.5, 0, c, big ? 1 : .6, 1); } if (big) { burst(x - .5, y, z - .5, c, 24, 7); tone(120, 60, .3, 'sawtooth', .12); } }
  function fxRing(x, y, z, r, c, big) { ring(x, y, z, r, c, big); out({ t: 'fx', x, y, z, r, c, b: big ? 1 : 0 }); }
  function lvSpawn(list, cx, cy, cz, r0, r1) {
    const more = 1 + others.size * .5;
    for (let k = 0; k < list.length; k += 2) { const boss = BOSS[list[k]], n = boss ? 1 : Math.ceil(list[k + 1] * more); for (let j = 0; j < n; j++) { const a = Math.random() * 6.283, r = boss ? 0 : r0 + Math.random() * (r1 - r0), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, e = boss ? spawnMob(Mobs.W[list[k]], x, cy + 1.1, z, undefined, 1.35) : wildSpawn(list[k], x, cy + 1.1, z); if (!e || !e.kind) continue; e.lv = true; e.wild = true; if (boss) { e.boss = boss; e.bossName = list[k]; e.hp = e.maxhp = Math.round(boss.hp * more); e.bt = 4; e.mi = 0; tone(90, 180, .6, 'sawtooth', .12); } } }
  }
  function bossStep(e, dt) {
    const Bs = e.boss, rage = e.hp < e.maxhp / 2 ? .6 : 1;
    if (e.pend) { const p = e.pend; p.t -= dt; p.fx -= dt; if (p.fx <= 0) { p.fx = .3; fxRing(p.x, p.y, p.z, p.r, p.c); } if (p.t <= 0) { e.pend = null; fxRing(p.x, p.y, p.z, p.r, p.c, true); hitPlayers(p.x, p.y, p.z, p.r, p.d, e.bossName); } return; }
    e.bt -= dt; if (e.bt > 0) return; e.bt = (4.5 + Math.random() * 3) * rage; const mv = Bs.moves[e.mi++ % Bs.moves.length], ps = lvPlayers(), t = ps[Math.floor(Math.random() * ps.length)];
    if (mv === 'slam') e.pend = { x: e.x, y: e.y, z: e.z, r: 5.5, d: 4, t: 1.2, fx: 0, c: Bs.c };
    else if (mv === 'bolt') e.pend = { x: t.x, y: t.y, z: t.z, r: 2.6, d: 5, t: 1.3, fx: 0, c: Bs.c };
    else if (mv === 'summon') { if (Bs.minion && Mobs.list.filter(m => m.lv).length < 8) lvSpawn([Bs.minion, 2], e.x, e.y - 1, e.z, 2, 3.5); }
    else if (mv === 'blink') { fxRing(e.x, e.y, e.z, 1.5, Bs.c, true); e.x = t.x + 1.6; e.z = t.z + 1.6; e.y = t.y + .3; e.vx = e.vy = e.vz = 0; fxRing(e.x, e.y, e.z, 1.5, Bs.c, true); }
  }
  function lvFight(label, cx, cy, cz) {    // runs the monsters of a wave or a room. Tells you how many are left
    const mobs = Mobs.list.filter(e => e.lv); let boss = null;
    mobs.forEach(e => { if (e.boss) { boss = e; bossStep(e, dt0); } if (e.y < cy - 5) { e.x = cx; e.y = cy + 2; e.z = cz; e.vx = e.vy = e.vz = 0; } });
    if (mobs.length) lvSay(label + (boss ? '👑 ' + boss.bossName + ' ❤ ' + Math.max(5, Math.ceil(boss.hp / boss.maxhp * 20) * 5) + '%' : mobs.length + ' left'));
    return mobs.length;
  }
  let dt0 = 0;
  function lvStep(dt) {
    if (!lv || state !== 'play') return; const L = LEVELS[lv.i], s = lvStart(lv.i, lv.room), b = lvBase(lv.i); dt0 = dt;
    if (lv.won) { lv.won -= dt; if (lv.won <= 0) { const g = guest; lvEnd(true); if (!g) save(); } return; }
    if (P.y < 34 || Math.hypot(P.x - s[0], P.z - s[2]) > 140) { P.x = s[0]; P.y = s[1]; P.z = s[2]; P.vx = P.vy = P.vz = 0; toast('Whoops! Back to the start. Try again.', 2.5); }
    if (L.kind === 'run') {
      const g = lvGoal(lv.i); if (!lv.told && Math.hypot(P.x - g[0], P.z - g[2]) < 3.7 && Math.abs(P.y - g[1]) < 3) { lv.told = true; burst(P.x - .5, P.y + 1, P.z - .5, [1, .85, .2], 20, 5); sfx.forge(); if (guest) Net.send({ t: 'lv', s: 'flag' }); else lv.reached.host = 1; }
      if (!guest) { const here = Object.keys(lv.reached).filter(k => k === 'host' || others.has(k)).length, all = others.size + 1; if (here >= all) { out({ t: 'lv', s: 'win', i: lv.i }); lvWin(lv.i); } else lvSay(here + ' of ' + all + ' at the gold flag'); }
      return;
    }
    if (L.kind === 'quest') {              // any player who walks up to a gem picks it up
      lv.keyT -= dt; if (lv.keyT <= 0) { lv.keyT = .2; L.rooms.forEach((room, r) => { if (room[0] !== 'key') return; for (let k = 0; k < room[1]; k++) { const q = keySpot(lv.i, r, k); if (PL.getBlock(q.x, q.y, q.z) === B.gem && Math.hypot(P.x - q.x - .5, P.z - q.z - .5) < 1.9 && Math.abs(P.y - q.y) < 2.8) { if (guest) Net.send({ t: 'lv', s: 'key', r, k }); else lvKey(r, k); } } }); }
    }
    if (guest) return;
    if (L.kind === 'waves') {
      if (lvFight('Wave ' + (lv.wave + 1) + ' of ' + L.waves.length + ' · ', b[0] + .5, b[1], b[2] + .5)) return;
      lv.wait -= dt; if (lv.wait > 0) { if (lv.wave >= 0) lvSay('Wave ' + (lv.wave + 1) + ' cleared!'); return; }
      lv.wave++; lv.wait = 3; if (lv.wave >= L.waves.length) { out({ t: 'lv', s: 'win', i: lv.i }); lvWin(lv.i); return; }
      lvSpawn(L.waves[lv.wave], b[0] + .5, b[1], b[2] + .5, 6, 8.5); tone(200, 400, .3, 'sawtooth', .08); return;
    }
    const R = L.rooms[lv.room], cz = b[2] + lv.room * 16 + 9.5, tag = 'Room ' + (lv.room + 1) + ' of ' + L.rooms.length + ' · ';
    if (!lv.on) { lv.wait -= dt; if (lv.wait > 0) return; lv.on = true; const m = R[0] === 'key' ? R.slice(2) : R.slice(1); if (m.length) lvSpawn(m, b[0] + .5, b[1], cz, 1.5, 4); if (R[0] !== 'key') tone(200, 400, .3, 'sawtooth', .08); return; }
    let left = 0; if (R[0] === 'key') { for (let k = 0; k < R[1]; k++) if (PL.getBlock(keySpot(lv.i, lv.room, k).x, keySpot(lv.i, lv.room, k).y, keySpot(lv.i, lv.room, k).z) === B.gem) left++; Mobs.list.forEach(e => { if (e.lv && e.y < b[1] - 5) { e.y = b[1] + 2; e.vy = 0; } }); if (left) lvSay(tag + 'Find the gems 💎 ' + (R[1] - left) + ' of ' + R[1]); }
    else left = lvFight(tag, b[0] + .5, b[1], cz);
    if (left) return;
    Mobs.list.slice().forEach(e => { if (e.lv) removeMob(e); });
    if (lv.room >= L.rooms.length - 1) { out({ t: 'lv', s: 'win', i: lv.i }); lvWin(lv.i); return; }
    for (let x = -1; x <= 1; x++) for (let y = 1; y <= 3; y++) PL.setBlock(b[0] + x, b[1] + y, b[2] + lv.room * 16 + 15, 0);
    lv.room++; lv.on = false; lv.wait = 1.5; out({ t: 'lv', s: 'room', r: lv.room }); lvSay('Room ' + lv.room + ' cleared. The gate is open! ➡️'); tone(500, 900, .3, 'triangle', .1);
  }
  function lvKey(r, k) { if (!lv || guest) return; const L = LEVELS[lv.i]; if (L.kind !== 'quest' || !L.rooms[r] || L.rooms[r][0] !== 'key' || k < 0 || k >= L.rooms[r][1]) return; const q = keySpot(lv.i, r, k); if (PL.getBlock(q.x, q.y, q.z) !== B.gem) return; PL.setBlock(q.x, q.y, q.z, 0); fxRing(q.x + .5, q.y, q.z + .5, 1.2, [.4, 1, .9], true); }
  $('lvQuit').onclick = () => { play(); lvEnd(); };
  function drawLevels() {
    const box = $('lvList'); box.innerHTML = ''; const TAG = { waves: '⚔️ Arena', run: '🏃 Jumping', quest: '🗺️ Adventure' };
    LEVELS.forEach((L, i) => { const b = document.createElement('button'); b.className = 'lvCard' + (lv && lv.i === i ? ' on' : ''); b.innerHTML = '<span class="ic"></span><b></b><i></i><small></small>'; b.children[0].textContent = L.icon; b.children[1].textContent = (lvDone[i] ? '✅ ' : '') + L.name; b.children[2].textContent = TAG[L.kind] + (L.kind !== 'run' && JSON.stringify(L).match(/King|Dragon|Giant|Wyvern|Lord/) ? ' · 👑 Boss' : ''); b.children[3].textContent = L.what + (L.kind !== 'run' ? ' Bring a weapon!' : ''); b.onclick = () => lvOpen(i); box.appendChild(b); });
    $('lvQuit').classList.toggle('hide', !lv); $('lvNote').textContent = guest ? 'Only ' + hostName + ' can start a level. You all go in together.' : Net.online ? 'Everyone in your room goes in together. More builders means more monsters.' : 'You can play these alone, or open ⌚ Friends first to play them together.';
  }

  /* treasure chests */
  const LOOT_A = ['flaming', 'ice', 'lightning', 'poison', 'magic', 'wind', 'golden', 'crystal', 'rusty', 'legendary', 'giant', 'quick', 'emerald', 'shadow'], LOOT_B = ['sword', 'axe', 'hammer', 'spear', 'dagger', 'bow', 'wand', 'pickaxe', 'laser'];
  function openChest(t) {
    const r = U.rng(U.hashStr(t.x + ',' + t.y + ',' + t.z) + PL.seed), prompt = LOOT_A[Math.floor(r() * LOOT_A.length)] + ' ' + LOOT_B[Math.floor(r() * LOOT_B.length)], pw = PL.parseWeapon(prompt, 0), w = addGear(pw.name, prompt, pw.spec), n = 4 + Math.floor(r() * 6);
    PL.setBlock(t.x, t.y, t.z, 0); burst(t.x, t.y, t.z, [1, .85, .3], 30, 6); sfx.forge();
    sel = toHand(ITEM + w.id); if (surv) { gain(n); give(B.lamp, 4); give(B.portal, 1); }
    drawBar(); toast('🎁 You found a ' + w.name + '!' + (surv ? ' Plus ' + n + ' ✨, 4 lamps and a portal block.' : ''), 6);
  }
  /* wild creatures and night monsters */
  let spawnT = 0, bioT = 0, lastBiome = '';
  const any = a => a[Math.floor(Math.random() * a.length)];
  const topY = (x, z) => { let y = Math.min(PL.CH - 2, PL.landHeight(x, z) + 9); while (y > 1 && !PL.getBlock(x, y, z)) y--; return y; };
  const isDay = () => Math.sin((time - .05) * 6.283) > -.1;
  const ANIMALS = { plains: ['Cow', 'Pig', 'Sheep', 'Chicken', 'Cow', 'Sheep', 'Triceratops', 'Long Neck'], forest: ['Rabbit', 'Fox', 'Pig', 'Chicken', 'Raptor', 'Stegosaurus', 'Dragonling'], desert: ['Camel', 'Lizard', 'Camel', 'Sand Drake', 'Pteranodon'], snow: ['Penguin', 'Wolf', 'Penguin', 'Frost Dragonling'], mystic: ['Glow Bunny', 'Mystic Deer', 'Sky Dragon'] };
  const DAYMON = { 'Thorn Boar': 1, Stinger: 1, Scorpion: 1, Yeti: 1, Wisp: 1, Rex: 1 }, DAYLIST = { plains: ['Thorn Boar'], forest: ['Stinger', 'Thorn Boar'], desert: ['Scorpion'], snow: ['Yeti'], mystic: ['Wisp'] }; let monsters = false;
  function wildSpawn(name, x, y, z) { const e = spawnMob(Mobs.W[name], x, y, z); if (e && e.kind) e.wild = true; return e; }
  function wildStep(dt) {
    if (guest || PL.gen < 2 || state !== 'play') return; spawnT += dt; if (spawnT < 1.5) return; spawnT = 0;
    let pas = 0, hos = 0; Mobs.list.forEach(e => { if (e.wild) { if (e.S.act === 'hunt') hos++; else pas++; } });
    const day = isDay();
    if (day) Mobs.list.slice().forEach(e => { if (e.wild && !e.lv && !DAYMON[e.kind.name] && e.S.act === 'hunt' && Math.random() < .3 && e.y >= PL.landHeight(Math.floor(e.x), Math.floor(e.z)) - 1) { for (let i = 0; i < 10; i++) spawn(e.x, e.y + Math.random() * e.h, e.z, (Math.random() - .5), 1, (Math.random() - .5), [.3, .3, .3], 1, 2); removeMob(e); } });
    if (Mobs.list.length > 52) return;
    const a = Math.random() * 6.283, r = 18 + Math.random() * 18, x = Math.floor(P.x + Math.cos(a) * r), z = Math.floor(P.z + Math.sin(a) * r);
    if (pas < 7 && Math.random() < .75) {
      const y = topY(x, z), top = mats[PL.getBlock(x, y, z)];
      if (top && top.id === B.water && y > 2 && PL.getBlock(x, y - 2, z) === B.water) wildSpawn('Fish', x + .5, y - 1.5, z + .5);
      else if (top && top.solid && y > PL.SEA && y < PL.CH - 4) wildSpawn(any(ANIMALS[PL.biomeAt(x, z)] || ANIMALS.plains), x + .5, y + 1, z + .5);
    }
    if (!(surv || monsters) || hos >= 6 || lv) return;
    const cage = PL.nearSpot(5, P.x, P.y, P.z, 13);
    if (cage && hos < 4) { wildSpawn(any(['Bone Walker', 'Cave Spider']), cage[0] + .5 + any([-2, 2]), cage[1], cage[2] + .5 + any([-2, 2])); return; }
    if (P.y < PL.landHeight(Math.floor(P.x), Math.floor(P.z)) - 5) {
      for (let i = 0; i < 8; i++) { const cx = Math.floor(P.x + (Math.random() - .5) * 26), cy = Math.floor(P.y + (Math.random() - .5) * 8), cz = Math.floor(P.z + (Math.random() - .5) * 26); if (Math.hypot(cx - P.x, cz - P.z) < 6 || cy < 2) continue; if (!PL.getBlock(cx, cy, cz) && !PL.getBlock(cx, cy + 1, cz) && SOLID[PL.getBlock(cx, cy - 1, cz)]) { wildSpawn(any(P.y < 10 ? ['Lava Imp', 'Cave Spider', 'Slime'] : ['Cave Spider', 'Slime', 'Bone Walker']), cx + .5, cy, cz + .5); break; } }
    } else { if (day && (hos >= 3 || Math.random() > .4)) return; const y = topY(x, z), top = mats[PL.getBlock(x, y, z)]; if (top && top.solid && y > PL.SEA) wildSpawn(any(day ? (Math.random() < .08 ? ['Rex'] : DAYLIST[PL.biomeAt(x, z)] || DAYLIST.plains) : ['Slime', 'Shadow', 'Bone Walker', 'Night Bat', 'Moon Wolf']), x + .5, y + 1, z + .5); }
  }
  /* liquids flow: down first, then a few blocks sideways */
  const flowQ = [], flowE = new Map(); let flowT = 0;
  function wake(x, y, z) { if (guest) return; if (flowQ.length > 240000) return; flowQ.push(x, y, z, x + 1, y, z, x - 1, y, z, x, y + 1, z, x, y, z + 1, x, y, z - 1); }
  function flowStep(dt) {
    flowT += dt; if (flowT < .11 || !flowQ.length) return; flowT = 0;
    let did = 0, i = 0; const end = Math.min(flowQ.length, 9000);
    for (; i < end && did < 40; i += 3) {
      const x = flowQ[i], y = flowQ[i + 1], z = flowQ[i + 2], id = PL.getBlock(x, y, z), m = mats[id]; if (!m || !m.liquid || y < 1) continue;
      const k = x + ',' + y + ',' + z, info = flowE.get(k) || { e: 12, fall: false }, below = PL.getBlock(x, y - 1, z);
      if (y > 1 && below === 0) { flowE.set(x + ',' + (y - 1) + ',' + z, { e: Math.max(info.e, 6), fall: true }); PL.setBlock(x, y - 1, z, id); did++; continue; }
      if (info.fall && mats[below] && mats[below].liquid) continue;                 // the middle of a waterfall does not spread
      if (info.e < 2) continue;
      for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (PL.getBlock(x + o[0], y, z + o[1]) === 0) { flowE.set((x + o[0]) + ',' + y + ',' + (z + o[1]), { e: info.e - 2, fall: false }); PL.setBlock(x + o[0], y, z + o[1], id); did++; }
    }
    flowQ.splice(0, i);
    if (flowE.size > 30000) flowE.clear();
  }
  function advStep(dt) {
    if (hurtCool > 0) hurtCool -= dt; if (atkT > 0) atkT -= dt;
    flowStep(dt); wildStep(dt); shotStep(dt); lvStep(dt);
    if (!guest) Mobs.list.forEach(e => { if (e.poisonT > 0) { const b = Math.ceil(e.poisonT); e.poisonT -= dt; if (Math.ceil(e.poisonT) < b) hurtMob(e, 1, 0, 0, 'poison', null, true); } });
    if (surv && state === 'play') { regenT += dt; if (regenT > 6 && hp < 20) { regenT = 3.5; hp = Math.min(20, hp + 1); hud(); } }
    bioT += dt;
    if (bioT > 1 && state === 'play' && PL.gen >= 2) { bioT = 0; const b = PL.biomeAt(P.x, P.z); if (b !== lastBiome) { lastBiome = b; const el = $('biome'); el.textContent = PL.BIOME_NAMES[b] || ''; el.style.opacity = 1; clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = 0; }, 3500); } }
  }
  Mobs.hooks.bonk = (e, T) => { const d = Math.round(1 + e.S.size * e.sc) + ((e.S.attr || {}).power || 0); if (T === P) hurtMe(d, e.x, e.z, 'a ' + e.kind.name); else if (T.id) Net.sendTo(T.id, { t: 'hurt', d, x: e.x, z: e.z, n: e.kind.name }); };

  /* ---------- commands: press / and type ---------- */
  let pos1 = null, pos2 = null, undoList = null;
  const cmdSay = (t, bad) => { const o = $('cmdOut'); o.textContent = t; o.style.color = bad ? '#ffb0b0' : '#d8ffd0'; };
  function matByName(n) {
    n = n.trim().toLowerCase(); if (!n) return null; if (n === 'air' || n === 'nothing' || n === 'empty') return { id: 0, name: 'air' };
    const all = mats.filter(m => m && !m.unbreakable); return all.find(m => m.name.toLowerCase() === n) || all.find(m => m.name.toLowerCase().startsWith(n)) || all.find(m => m.name.toLowerCase().includes(n)) || null;
  }
  const lookSpot = () => target ? [target.x, target.y, target.z] : [Math.floor(P.x), Math.floor(P.y - .5), Math.floor(P.z)];
  function region(fn) {          // run fn(x, y, z, edge) over the box between the two corners
    if (!pos1 || !pos2) { cmdSay('Mark two corners first: look at a block and type /pos1, then look at another and type /pos2.', true); return -1; }
    const a = pos1, b = pos2, x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]), y1 = Math.max(1, Math.min(a[1], b[1])), y2 = Math.min(PL.CH - 1, Math.max(a[1], b[1])), z1 = Math.min(a[2], b[2]), z2 = Math.max(a[2], b[2]);
    const vol = (x2 - x1 + 1) * (y2 - y1 + 1) * (z2 - z1 + 1); if (vol > 30000) { cmdSay('That box is ' + vol + ' blocks. The most one command can change is 30000. Pick corners closer together.', true); return -1; }
    undoList = []; let n = 0;
    for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) { const id = fn(x, y, z, { wall: x === x1 || x === x2 || z === z1 || z === z2, cap: y === y1 || y === y2 }); if (id == null) continue; const old = PL.getBlock(x, y, z); if (old === id || (mats[old] && mats[old].unbreakable)) continue; undoList.push(x, y, z, old); PL.setBlock(x, y, z, id); n++; }
    return n;
  }
  const HELP = '/pos1 and /pos2 mark two corners (look at a block first) · /fill stone · /hollow brick · /walls glass · /floor planks · /replace dirt with stone · /clear · /ball lamp 5 · /undo · /time day or night · /tp 10 40 10 · /blueprint My House (copy what is between the corners) · /goto Sam (jump to a friend) · /level 1 · /monsters on · /home · /sendhome (all your creatures go home) · /fly · /summon cow 3 · /give lamp 20 · /heal · /mode creative or survival · /seed';
  function runCommand(text) {
    const parts = text.trim().replace(/^\//, '').split(/\s+/), c = (parts.shift() || '').toLowerCase(), rest = parts.join(' ');
    const builds = ['fill', 'hollow', 'box', 'walls', 'floor', 'replace', 'clear', 'ball', 'sphere', 'give', 'undo', 'summon'].indexOf(c) >= 0;
    if (builds && surv) return cmdSay('In Survival you gather blocks yourself, so /' + c + ' is switched off. It works in Creative worlds.', true);
    const need = n => { const m = matByName(n); if (!m) cmdSay('I do not know a block called "' + n + '". Use a name from My Blocks, like stone, or the name of a block you made.', true); return m; };
    const done = (n, what) => { if (n >= 0) { cmdSay('✔ ' + what + ' ' + n + ' blocks. Type /undo to put them back.'); sfx.place(); } };
    if (c === 'help' || c === '' || c === '?') cmdSay(HELP);
    else if (c === 'pos1' || c === 'pos2') { const p = lookSpot(); if (c === 'pos1') pos1 = p; else pos2 = p; burst(p[0], p[1], p[2], c === 'pos1' ? [.3, 1, .4] : [1, .5, .2], 16, 3); cmdSay('✔ Corner ' + c.slice(3) + ' is at ' + p.join(', ') + (pos1 && pos2 ? '. Now try /fill stone' : '. Now mark the other corner.')); }
    else if (c === 'fill') { const m = need(rest); if (m) done(region(() => m.id), 'Filled'); }
    else if (c === 'clear') done(region(() => 0), 'Cleared');
    else if (c === 'hollow' || c === 'box') { const m = need(rest); if (m) done(region((x, y, z, e) => e.wall || e.cap ? m.id : 0), 'Built a hollow box from'); }
    else if (c === 'walls') { const m = need(rest); if (m) done(region((x, y, z, e) => e.wall ? m.id : null), 'Built walls from'); }
    else if (c === 'floor') { const m = need(rest); if (m) { const y0 = pos1 && pos2 ? Math.min(pos1[1], pos2[1]) : 0; done(region((x, y) => y === y0 ? m.id : null), 'Laid a floor of'); } }
    else if (c === 'replace') { const ab = rest.split(/\s+with\s+|\s*,\s*|\s+to\s+/), a = need(ab[0] || ''), b = a && need(ab[1] || ''); if (a && b) done(region((x, y, z) => PL.getBlock(x, y, z) === a.id ? b.id : null), 'Replaced'); }
    else if (c === 'ball' || c === 'sphere') {
      const mm = rest.match(/^(.*?)\s+(\d+)$/), m = need(mm ? mm[1] : rest), r = U.clamp(mm ? +mm[2] : 4, 1, 16), p = lookSpot();
      if (m) { undoList = []; let n = 0; for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) { if (x * x + y * y + z * z > r * r + r * .5) continue; const X = p[0] + x, Y = p[1] + r + 1 + y, Z = p[2] + z; if (Y < 1 || Y >= PL.CH || hitsPlayer(X, Y, Z)) continue; const old = PL.getBlock(X, Y, Z); if (old === m.id || (mats[old] && mats[old].unbreakable)) continue; undoList.push(X, Y, Z, old); PL.setBlock(X, Y, Z, m.id); n++; } done(n, 'Made a ball of'); }
    }
    else if (c === 'undo') { if (!undoList || !undoList.length) return cmdSay('Nothing to undo.', true); for (let i = 0; i < undoList.length; i += 4) PL.setBlock(undoList[i], undoList[i + 1], undoList[i + 2], mats[undoList[i + 3]] ? undoList[i + 3] : 0); cmdSay('✔ Put ' + undoList.length / 4 + ' blocks back.'); undoList = null; }
    else if (c === 'time') { if (guest) return cmdSay('Only the friend who opened this world can change the time.', true); const t = { day: .3, noon: .3, morning: .12, night: .8, midnight: .8, evening: .55, sunset: .55 }[rest.toLowerCase()]; if (t == null) return cmdSay('Try /time day or /time night', true); timeTarget = t; cmdSay('✔ Turning the sky to ' + rest + '.'); }
    else if (c === 'goto' || c === 'tpto' || (c === 'tp' && parts.length && isNaN(+parts[0]))) {
      if (!others.size) return cmdSay('Nobody else is here. Open ⌚ Friends to build together first.', true);
      const want = rest.trim().toLowerCase(), all = [...others.values()], o = all.find(f => f.name.toLowerCase() === want) || all.find(f => want && f.name.toLowerCase().startsWith(want)) || (all.length === 1 && !want ? all[0] : null);
      if (!o) return cmdSay('Who? Try /goto ' + all[0].name + '. Here now: ' + all.map(f => f.name).join(', '), true); goFriend(o);
    }
    else if (c === 'tp') { const n = parts.map(Number); if (n.length < 2 || n.some(isNaN)) return cmdSay('Try /tp 10 40 10 (across, up, along) or /tp 10 10', true); P.x = n[0] + .5; P.z = (n.length > 2 ? n[2] : n[1]) + .5; P.y = n.length > 2 ? n[1] : topY(Math.floor(P.x), Math.floor(P.z)) + 1; for (let i = 0; i < 30 && boxHits(P.x, P.y, P.z); i++) P.y++; P.vx = P.vy = P.vz = 0; cmdSay('✔ Whoosh! You are at ' + [Math.floor(P.x), Math.floor(P.y), Math.floor(P.z)].join(', ')); }
    else if (c === 'sendhome' || c === 'homeall' || c === 'callhome' || (c === 'creatures' && /home/i.test(rest))) { const mine = Mobs.list.filter(e => !e.wild && !e.rider); mine.forEach(e => { burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 10, 4); removeMob(e); }); if (mine.length) tone(500, 200, .18, 'sine', .1); cmdSay(mine.length ? '✔ ' + mine.length + ' creature' + (mine.length > 1 ? 's' : '') + ' went home. The wild ones stayed.' : 'None of your creatures are out right now.'); }
    else if (c === 'monsters') { if (guest) return cmdSay('Only the host can change this.', true); monsters = !/off|no/i.test(rest); cmdSay(monsters ? '✔ Monsters will come, day and night. Type /monsters off to stop them.' : '✔ No more monsters' + (surv ? ' (Survival always has them).' : '.')); }
    else if (c === 'level' || c === 'levels') { if (/quit|leave|stop|end/i.test(rest)) { if (lv) lvEnd(); else cmdSay('You are not in a level.', true); } else { const n = parseInt(rest); if (n >= 1 && n <= LEVELS.length) lvOpen(n - 1); else cmdSay('Levels: ' + LEVELS.map((L, i) => (i + 1) + ' ' + L.name).join(' · ') + '. Try /level 1 or /level quit'); } }
    else if (c === 'blueprint' || c === 'copy') { const b = bpCopy(rest.trim()); if (b) cmdSay('✔ Blueprint "' + b.name + '" made. Open ⌚ Blueprints to set it down.'); }
    else if (c === 'home') { goHome(true); cmdSay(P.home ? '✔ Back at your checkpoint.' : 'No checkpoint yet.', !P.home); }
    else if (c === 'fly') { if (surv) return cmdSay('No flying in Survival. Try riding a flying creature!', true); P.fly = !P.fly; P.vy = 0; cmdSay(P.fly ? '✔ Flying.' : '✔ Walking.'); }
    else if (c === 'summon') {
      const mm = rest.match(/^(.*?)\s+(\d+)$/), nm = (mm ? mm[1] : rest).toLowerCase(), n = U.clamp(mm ? +mm[2] : 1, 1, 10), ks = Mobs.kinds.filter(Boolean), k = ks.find(q => q.name.toLowerCase() === nm) || ks.find(q => q.name.toLowerCase().includes(nm));
      if (!k || !nm) return cmdSay('I do not know a creature called "' + nm + '". Try cow, pig, wolf, or the name of one you made.', true);
      const p = lookSpot(); let made = 0; for (let i = 0; i < n; i++) if (spawnMob(k.id, p[0] + .5 + (Math.random() - .5) * 2, p[1] + 1.05, p[2] + .5 + (Math.random() - .5) * 2)) made++; cmdSay('✔ ' + made + ' ' + k.name + ' appeared.');
    }
    else if (c === 'give') { const mm = rest.match(/^(.*?)\s+(\d+)$/), m = need(mm ? mm[1] : rest); if (m && m.id) { hotbar[sel] = m.id; drawBar(); cmdSay('✔ ' + m.name + ' is in your hand.'); } }
    else if (c === 'heal') { hp = 20; hud(); cmdSay('✔ All better.'); }
    else if (c === 'seed') cmdSay('This world\'s number is ' + PL.seed + (PL.gen >= 2 ? ' (new style land)' : ' (classic land)'));
    else if (c === 'mode') { if (guest || Net.online) return cmdSay('Close your room first to change the mode.', true); const s = /^s/i.test(rest); if (!/^[sc]/i.test(rest)) return cmdSay('Try /mode creative or /mode survival', true); setSurvival(s); cmdSay('✔ This world is now ' + (s ? 'Survival.' : 'Creative.')); }
    else cmdSay('I do not know /' + c + '. Type /help to see what you can do.', true);
  }
  function setSurvival(s) { surv = s; if (s) { P.fly = false; if (!gear.length) { const pw = PL.parseWeapon('old wooden sword', 0); addGear('Old Wooden Sword', 'old wooden sword', pw.spec); } if (!hotbar.some(v => v >= ITEM)) toHand(ITEM + gear[gear.length - 1].id); hotbar.forEach(v => { if (v && v < MOB && !inv[v]) inv[v] = 0; }); } hud(); drawBar(); PL.changed = true; }
  function openCmd(slash) { if (state !== 'play') return; state = 'cmd'; for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock(); $('cmd').classList.remove('hide'); const i = $('cmdIn'), chat = Net.online && !slash; i.value = chat ? '' : '/'; cmdSay(Net.online ? 'Say something to your friends and press Enter. Start with / for a command, like /help.' : 'Type a command and press Enter. /help shows them all. Esc closes.'); setTimeout(() => { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 20); }
  function closeCmd() { $('cmd').classList.add('hide'); $('cmdIn').blur(); if (state === 'cmd') play(); }
  $('cmdIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const v = $('cmdIn').value.trim(); if (!v || v === '/') closeCmd(); else if (v[0] === '/' || !Net.online) { runCommand(v); $('cmdIn').value = '/'; } else { say(v); $('cmdIn').value = ''; } } else if (e.key === 'Escape') closeCmd(); });
  $('cmdX').onclick = closeCmd; $('bCmd').onclick = () => { play(); openCmd(); };

  /* ---------- game controller ---------- */
  const pad = { x: 0, y: 0, was: {}, on: false, navT: 0 };
  function padStep(dt) {
    const gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = Array.prototype.find.call(gps, g => g && g.connected && g.buttons.length >= 10);
    if (!gp) { if (pad.on) { pad.on = false; pad.x = pad.y = 0; keys.PadJump = keys.PadDown = keys.PadRun = false; } return; }
    if (!pad.on) { pad.on = true; toast('🎮 Controller connected! Left stick moves, right stick looks. RT breaks, LT places, A jumps.', 6); document.body.classList.add('pad'); }
    const dz = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82, ax = gp.axes, b = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5));
    const hit = i => { const d = b(i), w = pad.was[i]; pad.was[i] = d; return d && !w; }, rel = i => !b(i) && pad.wasHeld === i;
    if (state === 'play') {
      pad.x = dz(ax[0] || 0); pad.y = dz(ax[1] || 0);
      const lx = dz(ax[2] || 0), ly = dz(ax[3] || 0); P.yaw -= lx * 2.9 * dt; P.pitch = U.clamp(P.pitch - ly * 2.3 * dt, -1.55, 1.55);
      keys.PadJump = b(0); keys.PadDown = b(1); keys.PadRun = b(10);
      if (b(7)) { if (pad.wasHeld !== 7) { breakBlock(); held = 1; repeat = .28; pad.wasHeld = 7; } } else if (b(6)) { if (pad.wasHeld !== 6) { placeBlock(); held = 2; repeat = .28; pad.wasHeld = 6; } } else if (pad.wasHeld) { held = 0; pad.wasHeld = 0; }
      if (hit(4)) { sel = (sel + 8) % 9; drawBar(); } if (hit(5)) { sel = (sel + 1) % 9; drawBar(); }
      if (hit(2)) openPanel('bag'); if (hit(3)) openPanel('watch'); if (hit(9)) openPanel('pause'); if (hit(8)) $('help').classList.toggle('hide');
      if (hit(12)) { if (surv) toast('No flying in Survival.'); else { P.fly = !P.fly; P.vy = 0; toggleFly(); } } if (hit(13)) flipTime(); if (hit(14)) getOff(); if (hit(15)) goHome(true); if (hit(11)) copyBlock();
      return;
    }
    pad.x = pad.y = 0; [7, 6, 4, 5, 3, 8, 11, 12, 13, 14, 15].forEach(i => { pad.was[i] = b(i); });
    // in a menu: the stick or D-pad moves between buttons, A presses, B goes back
    const scr = ['title', 'forge', 'bag', 'pause', 'room', 'pick', 'craft', 'watch', 'char', 'bps', 'map', 'cbuild', 'wbuild', 'attr', 'levels', 'worlds'].map($).find(s => s && !s.classList.contains('hide')); if (!scr) return;
    const items = [...scr.querySelectorAll('button, input, textarea, .cell')].filter(el => el.offsetParent && !el.disabled);
    pad.navT -= dt; const vx = dz(ax[0] || 0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0), vy = dz(ax[1] || 0) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    if ((Math.abs(vx) > .5 || Math.abs(vy) > .5) && pad.navT <= 0 && items.length) {
      pad.navT = .2; const cur = document.activeElement, cr = items.indexOf(cur) >= 0 ? cur.getBoundingClientRect() : null;
      if (!cr) items[0].focus(); else {
        const cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2; let best = null, bd = 1e9;
        items.forEach(el => { if (el === cur) return; const r = el.getBoundingClientRect(), ex = r.left + r.width / 2 - cx, ey = r.top + r.height / 2 - cy; const along = Math.abs(vx) > Math.abs(vy) ? ex * Math.sign(vx) : ey * Math.sign(vy), across = Math.abs(vx) > Math.abs(vy) ? Math.abs(ey) : Math.abs(ex); if (along < 6) return; const d = along + across * 2.5; if (d < bd) { bd = d; best = el; } });
        if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
      }
    } else if (Math.abs(vx) < .3 && Math.abs(vy) < .3) pad.navT = 0;
    if (hit(0)) { const el = document.activeElement; if (el && items.indexOf(el) >= 0) el.click(); else if (items[0]) items[0].focus(); }
    if (hit(1) || hit(9)) { if (state === 'room') $('rBack').click(); else if (state === 'pick') $('pickX').click(); else if (state !== 'title') play(); }
    if (hit(2) && state === 'bag') play();
  }



  /* ---------- blueprints: a picture becomes a plan for a building ---------- */
  let bps = [], bpHold = null, site = null, bpDraft = null, bpImg = null, bpWide = 24, bpDeep = 1, bpT = 0;
  const b64 = a => { let t = ''; for (let i = 0; i < a.length; i++) t += String.fromCharCode(a[i]); return btoa(t); }, unb64 = t => { const b = atob(t), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  const buildable = m => m && !m.unbreakable && m.solid && !m.props.falls && !m.props.explosive && !m.props.vanish && !m.props.teleport && [B.spawner, B.chest, B.portal, B.ladder].indexOf(m.id) < 0;
  function bpMake() {                     // read the picture again with the words, the size and the cut-out choice
    if (!bpImg) return; const w = bpWide, h = U.clamp(Math.round(w * bpImg.height / bpImg.width), 4, 48), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bpImg, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data, n = w * h, on = new Uint8Array(n);
    for (let i = 0; i < n; i++) on[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    if ($('bpCut').checked) {             // the background is whatever touches the edge and looks like the corners
      const corners = [0, w - 1, n - w, n - 1].map(i => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]), like = i => corners.some(c => Math.abs(px[i * 4] - c[0]) + Math.abs(px[i * 4 + 1] - c[1]) + Math.abs(px[i * 4 + 2] - c[2]) < 70);
      const q = []; for (let x = 0; x < w; x++) { q.push(x, n - w + x); } for (let y = 0; y < h; y++) { q.push(y * w, y * w + w - 1); }
      while (q.length) { const i = q.pop(); if (!on[i] || !like(i)) continue; on[i] = 0; const x = i % w; if (x > 0) q.push(i - 1); if (x < w - 1) q.push(i + 1); if (i >= w) q.push(i - w); if (i < n - w) q.push(i + w); }
      if (!on.some(v => v)) for (let i = 0; i < n; i++) on[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    }
    const words = $('bpWords').value.trim(), parsed = words ? PL.parsePrompt(words, 0) : null, tint = parsed && parsed.understood.some(u => u.what === 'color') ? U.rgbHsl(parsed.spec.c1) : null;
    const col = i => { let c = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]; if (tint) { const l = U.rgbHsl(c)[2]; c = U.hslRgb(tint[0], Math.max(.35, tint[1]), U.clamp(.12 + l * .78, .1, .92)); } return c; };
    const cells = new Uint8Array(n); let pal = [], colors = [], defs = null;
    const useNew = !!words && !guest;
    if (useNew) {                         // sort the colors into up to six groups; each group becomes a new block made from the words
      const pts = []; for (let i = 0; i < n; i++) if (on[i]) pts.push(col(i));
      const K = Math.min(6, Math.max(1, pts.length)), cen = []; pts.slice().sort((a, b) => (a[0] * 3 + a[1] * 6 + a[2]) - (b[0] * 3 + b[1] * 6 + b[2])).forEach((p, i, l) => { if (cen.length < K && i >= Math.floor((cen.length + .5) * l.length / K)) cen.push(p.slice()); });
      const near = c => { let b = 0, bd = 1e9; cen.forEach((k, j) => { const d = (k[0] - c[0]) ** 2 + (k[1] - c[1]) ** 2 + (k[2] - c[2]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; };
      for (let it = 0; it < 6; it++) { const sum = cen.map(() => [0, 0, 0, 0]); pts.forEach(p => { const j = near(p), s2 = sum[j]; s2[0] += p[0]; s2[1] += p[1]; s2[2] += p[2]; s2[3]++; }); sum.forEach((s2, j) => { if (s2[3]) cen[j] = [s2[0] / s2[3], s2[1] / s2[3], s2[2] / s2[3]]; }); }
      const used = new Map(); for (let i = 0; i < n; i++) if (on[i]) { const j = near(col(i)); if (!used.has(j)) used.set(j, used.size); cells[i] = used.get(j) + 1; }
      colors = [...used.keys()].map(j => cen[j].map(Math.round));
      defs = colors.map((c, i) => { const r = PL.parsePrompt(words, 0), tw = { c1: c, c2: c.map(v => Math.round(v * .72)) }; PL.applyTweak(r.spec, tw); delete r.spec.props.liquid; delete r.spec.props.ghost; delete r.spec.props.falls; delete r.spec.props.explosive; delete r.spec.props.vanish; delete r.spec.props.teleport; return { name: ((parsed.name || 'Blueprint').slice(0, 22) + ' ' + (i + 1)), prompt: words, variant: 0, spec: r.spec, tweak: tw }; });
    } else {                              // or match every dot to the closest block that is already here
      const list = mats.filter(buildable).map(m => ({ id: m.id, c: PL.blockColor(m) })), used = new Map();
      for (let i = 0; i < n; i++) if (on[i]) { const c = col(i); let b = list[0], bd = 1e9; list.forEach(k => { const d = (k.c[0] - c[0]) ** 2 + (k.c[1] - c[1]) ** 2 + (k.c[2] - c[2]) ** 2; if (d < bd) { bd = d; b = k; } }); if (!used.has(b.id)) { if (used.size >= 250) continue; used.set(b.id, used.size); colors.push(b.c); } cells[i] = used.get(b.id) + 1; }
      pal = [...used.keys()];
    }
    let count = 0; for (let i = 0; i < n; i++) if (cells[i]) count++;
    bpDraft = { w, h, d: bpDeep, cells, pal, colors, defs, count };
    const pv = $('bpPv'), pg = pv.getContext('2d'), sc = Math.floor(192 / Math.max(w, h)); pg.clearRect(0, 0, 192, 192);
    for (let i = 0; i < n; i++) if (cells[i]) { pg.fillStyle = 'rgb(' + colors[cells[i] - 1].join(',') + ')'; pg.fillRect((192 - w * sc) / 2 + (i % w) * sc, (192 - h * sc) / 2 + Math.floor(i / w) * sc, sc, sc); }
    $('bpInfo').textContent = w + ' wide, ' + h + ' tall, ' + bpDeep + ' thick: ' + count * bpDeep + ' blocks. ' + (useNew ? 'Makes ' + colors.length + ' new block' + (colors.length > 1 ? 's' : '') + ' from your words.' : words && guest ? 'In a friend\'s world a blueprint uses the blocks that are already there.' : 'Uses ' + pal.length + ' kinds of block you already have.');
    $('bpSave').disabled = !count;
  }
  const colOf = id => 'rgb(' + (mats[id] ? PL.blockColor(mats[id]) : [120, 120, 130]).join(',') + ')';
  function kitThumb(key, pal) {           // a ready-made building seen from the front
    const cells = PL.BUILDS[key].cells().slice().sort((a, b) => b[2] - a[2]), w = Math.max(...cells.map(v => v[0])) + 1, h = Math.max(...cells.map(v => v[1])) + 1, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    cells.forEach(v => { g.fillStyle = pal ? colOf(pal[v[3]]) : kitColor(PL.BUILDS[key].pal[v[3]]); g.fillRect(v[0], h - 1 - v[1], 1, 1); }); return c;
  }
  const kitColors = {}, kitColor = w => kitColors[w] || (kitColors[w] = w[0] === '@' ? colOf(B[w.slice(1)]) : 'rgb(' + PL.parsePrompt(w, 0).spec.c1.join(',') + ')');
  function kitPal(key) {                  // find or make the blocks a ready-made building needs
    const K = PL.BUILDS[key], need = K.pal.filter(w => w[0] !== '@' && !mats.some(m => m && m.prompt === w && !m.mix)), canMake = !guest && PL.nextId + need.length <= 300;
    if (canMake && need.length && !pay(need.length, 'make the ' + need.length + ' special blocks for this building')) return null;
    return K.pal.map(w => {
      if (w[0] === '@') return B[w.slice(1)];
      const old = mats.find(m => m && m.prompt === w && !m.mix); if (old) return old.id;
      const r = PL.parsePrompt(w, 0); ['liquid', 'ghost', 'falls', 'explosive', 'vanish', 'teleport'].forEach(k => delete r.spec.props[k]);
      if (canMake) { const m = PL.addMaterial({ name: (r.name || w).slice(0, 28), prompt: w, variant: 0, spec: r.spec }); if (Net.online) out({ t: 'mat', def: defOf(m), edit: 0 }); madeOne = true; return m.id; }
      let best = B.stone, bd = 1e9; mats.filter(buildable).forEach(m => { const c = PL.blockColor(m), d = (c[0] - r.spec.c1[0]) ** 2 + (c[1] - r.spec.c1[1]) ** 2 + (c[2] - r.spec.c1[2]) ** 2; if (d < bd) { bd = d; best = m.id; } }); return best;
    });
  }
  function addKitBp(key) {
    const K = PL.BUILDS[key]; if (!K) return null; let b = bps.find(x => x.kit === key && x.pal.every(id => mats[id]));
    if (!b) { if (bps.length >= 24) { toast('You have a lot of blueprints. Throw one away first.', 3); return null; } const pal = kitPal(key); if (!pal) return null; const c = K.cells(); b = { id: Date.now() % 1e9, name: K.name, kit: key, w: Math.max(...c.map(v => v[0])) + 1, h: Math.max(...c.map(v => v[1])) + 1, d: Math.max(...c.map(v => v[2])) + 1, pal }; bps.push(b); save(); }
    return b;
  }
  function kitWeapon(k) { let w = gear.find(g => g.name === k.weapon); if (!w) { if (!pay(4, 'forge the ' + k.weapon)) return; const pw = PL.parseWeapon(k.prompt, 0); w = addGear(k.weapon, k.prompt, pw.spec); } sel = toHand(ITEM + w.id); drawBar(); fp.refresh(); sfx.forge(); save(); toast('⚔️ ' + k.weapon + ' is in your hand.', 3); }
  function bpThumb(b) { if (b.kit) return kitThumb(b.kit, b.pal); if (b.vox) { const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), far = {}; for (let i = 0; i < b.vox.length; i += 4) { const k = b.vox[i] + ',' + b.vox[i + 1]; if (far[k] != null && far[k] <= b.vox[i + 2]) continue; far[k] = b.vox[i + 2]; const m = mats[b.pal[b.vox[i + 3]]]; g.fillStyle = 'rgb(' + (m ? PL.blockColor(m) : [120, 120, 130]).join(',') + ')'; g.fillRect(b.vox[i], b.h - 1 - b.vox[i + 1], 1, 1); } return c; } const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), cells = unb64(b.cells); for (let i = 0; i < cells.length; i++) if (cells[i]) { const m = mats[b.pal[cells[i] - 1]]; g.fillStyle = 'rgb(' + (m ? PL.blockColor(m) : [120, 120, 130]).join(',') + ')'; g.fillRect(i % b.w, Math.floor(i / b.w), 1, 1); } return c; }
  function drawBps() {
    [['bpW', [16, 24, 32, 48], () => bpWide, v => { bpWide = v; }], ['bpD', [1, 2, 4, 6], () => bpDeep, v => { bpDeep = v; }]].forEach(a => { const seg = $(a[0]); seg.innerHTML = ''; a[1].forEach(v => { const b = document.createElement('button'); b.textContent = v; if (a[2]() === v) b.classList.add('on'); b.onclick = () => { a[3](v); sfx.click(); drawBps(); bpMake(); }; seg.appendChild(b); }); });
    const kits = $('bpKits'); if (!kits.children.length) Object.keys(PL.BUILDS).forEach(key => { const K = PL.BUILDS[key], x = document.createElement('button'); x.className = 'skBtn kit'; x.title = K.name; x.appendChild(kitThumb(key)); const t = document.createElement('span'); t.textContent = K.icon + ' ' + K.name; x.appendChild(t); x.onclick = () => { const b = addKitBp(key); if (b) { sfx.forge(); bpTake(b, false); } }; kits.appendChild(x); });
    const list = $('bpList'); list.innerHTML = ''; if (!bps.length) list.innerHTML = '<span class="none">No blueprints yet. Choose a picture to make your first one.</span>';
    bps.forEach((b, i) => {
      const d = document.createElement('div'); d.className = 'bpItem'; d.appendChild(bpThumb(b)); const t = document.createElement('div'); t.innerHTML = '<b></b><small></small>'; t.firstChild.textContent = b.name; t.lastChild.textContent = b.w + ' × ' + b.h + ' × ' + b.d; d.appendChild(t);
      const btn = (txt, tip, fn) => { const x = document.createElement('button'); x.className = 'chip'; x.textContent = txt; x.title = tip; x.onclick = fn; d.appendChild(x); };
      btn(b.kit || b.vox ? '📍 Set it down' : '🏰 Stand it up', 'Hold it and set it down', () => bpTake(b, false)); if (!b.kit && !b.vox) btn('⬇ Lay it flat', 'Hold it and set it down flat on the ground', () => bpTake(b, true));
      btn('✕', 'Throw away', () => { if (confirm('Throw away the blueprint "' + b.name + '"?')) { bps.splice(i, 1); save(); drawBps(); } });
      list.appendChild(d);
    });
  }
  $('bpPick').onclick = () => $('bpFile').click();
  $('bpFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), url = URL.createObjectURL(f); im.onload = () => { URL.revokeObjectURL(url); bpImg = im; if (!$('bpName').value) $('bpName').value = f.name.replace(/\.[^.]*$/, '').replace(/[^\w \-]/g, ' ').trim().slice(0, 20); bpMake(); }; im.onerror = () => { URL.revokeObjectURL(url); toast('That file is not a picture I can read.', 3); }; im.src = url; };
  $('bpWords').addEventListener('input', bpMake); $('bpCut').onchange = bpMake;
  $('bpSave').onclick = () => {
    const D = bpDraft; if (!D || !D.count) return; if (bps.length >= 24) { toast('You have a lot of blueprints. Throw one away first.', 3); return; }
    let pal = D.pal;
    if (D.defs) {
      if (PL.nextId + D.defs.length > 300) { toast('Your block shelf is too full for the new blocks. Delete some blocks in My stuff, or leave the words empty.', 5); return; }
      if (!pay(2 * D.defs.length, 'make the ' + D.defs.length + ' new blocks for this blueprint')) return;
      const need = new Array(D.defs.length).fill(0); D.cells.forEach(v => { if (v) need[v - 1] += D.d; });
      pal = D.defs.map((def, i) => { const m = PL.addMaterial(def); if (Net.online) out({ t: 'mat', def: defOf(m), edit: 0 }); if (surv) give(m.id, need[i]); return m.id; }); madeOne = true;
    }
    const b = { id: Date.now() % 1e9, name: ($('bpName').value.trim() || 'Blueprint ' + (bps.length + 1)).replace(/[<>]/g, '').slice(0, 20), w: D.w, h: D.h, d: D.d, pal, cells: b64(D.cells) };
    bps.push(b); bpDraft = null; bpImg = null; $('bpName').value = ''; $('bpSave').disabled = true; $('bpPv').getContext('2d').clearRect(0, 0, 192, 192); $('bpInfo').textContent = ''; sfx.forge(); save(); drawBps();
    toast('📐 Blueprint saved! Press "Stand it up" or "Lay it flat" to place it.', 5);
  };
  // holding a blueprint: a see-through box shows where it will go
  const bpBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x7af0ff })); bpBox.visible = false; scene.add(bpBox);
  let bpGhost = null, bpKey = '', bpGT = 0;
  function bpTake(b, flat, turn, lift) { bpCancel(true); bpHold = { b, flat, turn: turn || 0, lift: lift || 0 }; bpKey = ''; play(); toast('📐 Look where you want "' + b.name + '". You can see its shape. ' + (touch ? 'Use the buttons at the top to turn it, then tap ✔ Set down.' : 'R turns it, [ and ] move it down and up, right click sets it down.'), 7); }
  function bpTurn() { if (bpHold) { bpHold.turn = (bpHold.turn + 1) % 4; sfx.click(); } }
  function bpLift(n) { if (bpHold) { bpHold.lift = U.clamp(bpHold.lift + n, -8, 30); sfx.click(); } }
  function bpMove() { if (site && !bpHold) { const o = site; bpTake(o.b, o.flat, o.turn, 0); } }
  function bpCopy(name) {                 // turn what stands between the two corners into a blueprint
    if (!pos1 || !pos2) { toast('Mark two corners first: look at one corner block and press ① First corner, then the opposite corner and ② Other corner.', 6); return null; }
    if (bps.length >= 24) { toast('You have a lot of blueprints. Throw one away first.', 3); return null; }
    const x0 = Math.min(pos1[0], pos2[0]), y0 = Math.min(pos1[1], pos2[1]), z0 = Math.min(pos1[2], pos2[2]), w = Math.abs(pos1[0] - pos2[0]) + 1, h = Math.abs(pos1[1] - pos2[1]) + 1, d = Math.abs(pos1[2] - pos2[2]) + 1;
    if (w > 40 || h > 40 || d > 40) { toast('That is too big to copy. Keep it under 40 blocks each way.', 4); return null; }
    const pal = [], vox = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) { const id = PL.getBlock(x0 + x, y0 + y, z0 + z), m = mats[id]; if (!m || m.liquid || m.unbreakable || id === B.chest) continue; let i = pal.indexOf(id); if (i < 0) { i = pal.length; pal.push(id); } vox.push(x, y, z, i); }
    if (!vox.length) { toast('There are no blocks between those corners.', 3); return null; } if (vox.length > 16000) { toast('That has too many blocks to copy (the most is 4000).', 4); return null; }
    const b = { id: Date.now() % 1e9, name: (name || 'My build ' + (bps.length + 1)).replace(/[<>]/g, '').slice(0, 20), w, h, d, pal, vox }; bps.push(b); save(); sfx.forge(); toast('📐 Copied ' + (vox.length / 4) + ' blocks into the blueprint "' + b.name + '". Set it down anywhere, as many times as you like.', 6); return b;
  }
  function bpFrame() {                   // where the blueprint would go, from what you are looking at
    if (!target) return null; const b = bpHold.b, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw), alongX = Math.abs(sx) > Math.abs(sz);
    const D = alongX ? [Math.sign(sx), 0] : [0, Math.sign(sz)], Uv = alongX ? [0, -D[0]] : [D[1], 0];            // D points away from you, U runs left to right
    let D2 = D, U2 = Uv; for (let i = 0; i < bpHold.turn; i++) { D2 = [-D2[1], D2[0]]; U2 = [-U2[1], U2[0]]; }
    return { b, flat: bpHold.flat, turn: bpHold.turn, base: [target.px, target.py + bpHold.lift, target.pz], D: D2, U: U2 };
  }
  const bpCell = (f, cx, row, k) => f.flat ? [f.base[0] + f.U[0] * (cx - (f.b.w >> 1)) + f.D[0] * (f.b.h - 1 - row), f.base[1] + k, f.base[2] + f.U[1] * (cx - (f.b.w >> 1)) + f.D[1] * (f.b.h - 1 - row)] : [f.base[0] + f.U[0] * (cx - (f.b.w >> 1)) + f.D[0] * k, f.base[1] + (f.b.h - 1 - row), f.base[2] + f.U[1] * (cx - (f.b.w >> 1)) + f.D[1] * k];
  function bpCells(f) {                   // every block of the blueprint, where it would stand
    const list = [], map = new Map(), b = f.b, add = (cx, row, k, id) => { if (!mats[id]) return; const p = bpCell(f, cx, row, k); if (p[1] < 1 || p[1] >= PL.CH) return; const c = { x: p[0], y: p[1], z: p[2], id, done: false }; list.push(c); map.set(p[0] + ',' + p[1] + ',' + p[2], c); };
    if (b.kit) PL.BUILDS[b.kit].cells().forEach(v => add(v[0], b.h - 1 - v[1], v[2], b.pal[v[3]]));
    else if (b.vox) for (let i = 0; i < b.vox.length; i += 4) add(b.vox[i], b.h - 1 - b.vox[i + 1], b.vox[i + 2], b.pal[b.vox[i + 3]]);
    else { const cells = unb64(b.cells); for (let i = 0; i < cells.length; i++) if (cells[i]) for (let k = 0; k < b.d; k++) add(i % b.w, Math.floor(i / b.w), k, b.pal[cells[i] - 1]); }
    return { list, map };
  }
  function bpHolo(list, opacity) { const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .8, .8), new THREE.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false }), list.length), mt = new THREE.Matrix4(), col = new THREE.Color(); list.forEach((c, i) => { mt.makeTranslation(c.x + .5, c.y + .5, c.z + .5); mesh.setMatrixAt(i, mt); const k = PL.blockColor(mats[c.id]); mesh.setColorAt(i, col.setRGB(k[0] / 255, k[1] / 255, k[2] / 255)); }); mesh.frustumCulled = false; scene.add(mesh); return mesh; }
  function bpGhostOff() { if (bpGhost) { scene.remove(bpGhost); bpGhost.geometry.dispose(); bpGhost.material.dispose(); bpGhost = null; } bpKey = ''; }
  function bpSetDown() {
    const f = bpFrame(); if (!f) { toast('Look at the ground or a block first.', 2); return; }
    const r = bpCells(f), list = r.list, map = r.map;
    if (!list.length) { toast('The blocks for this blueprint are gone, so it cannot be built.', 4); bpHold = null; return; }
    bpGhostOff(); const mesh = bpHolo(list, .6); site = { b: f.b, flat: f.flat, turn: f.turn, list, map, mesh, left: list.length }; bpHold = null; bpBox.visible = false; bpT = 9; sfx.forge();
    toast(surv ? '📐 Set down! Place blocks into the glowing shape to build it. You need the right blocks in your pack.' : '📐 Set down! Place blocks into the glowing shape to build it, or ' + (touch ? 'tap ⚡ Build it all.' : 'press B to build it all at once.'), 7);
  }
  function bpAim() {                     // the first empty spot of the blueprint you are pointing at
    const cp = Math.cos(P.pitch), dx = -Math.sin(P.yaw) * cp, dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * cp, ox = P.x, oy = P.y + 1.62 + rideUp(), oz = P.z;
    for (let t = .3; t < 6.5; t += .1) { const x = Math.floor(ox + dx * t), y = Math.floor(oy + dy * t), z = Math.floor(oz + dz * t), c = site.map.get(x + ',' + y + ',' + z), there = mats[PL.getBlock(x, y, z)]; if (c && !c.done && (!there || there.liquid)) return c; if (there && there.solid) return null; }
    return null;
  }
  function bpPlaceOne() {
    const c = bpAim(); if (!c) return false; const m = mats[c.id]; if (!m) return false; if (hitsPlayer(c.x, c.y, c.z)) return true;
    if (surv) { if (!inv[c.id]) { toast('This spot needs ' + m.name + ', and you have none.', 3); return true; } inv[c.id]--; }
    PL.setBlock(c.x, c.y, c.z, c.id); sfx.place(m); drawBar(); bpT = 9; return true;
  }
  function bpBuildAll() {
    if (!site || state !== 'play') return; if (surv) { toast('In Survival you build a blueprint block by block.', 3); return; }
    let n = 0; site.list.forEach(c => { if (PL.getBlock(c.x, c.y, c.z) !== c.id) { PL.setBlock(c.x, c.y, c.z, c.id); n++; } }); sfx.forge(); toast('⚡ Built ' + n + ' blocks!', 3); bpT = 9;
  }
  function bpCancel(quiet) { bpHold = null; bpBox.visible = false; bpGhostOff(); if (site) { scene.remove(site.mesh); site.mesh.geometry.dispose(); site.mesh.material.dispose(); site = null; if (!quiet) toast('Blueprint put away. What you built stays.', 3); } $('bpBar').classList.add('hide'); }
  function bpStep(dt) {
    if (bpHold && state === 'play') { const f = bpFrame(); bpBox.visible = !!f; if (f) { const a = bpCell(f, 0, 0, 0), c = bpCell(f, f.b.w - 1, f.b.h - 1, f.b.d - 1); bpBox.position.set((a[0] + c[0]) / 2 + .5, (a[1] + c[1]) / 2 + .5, (a[2] + c[2]) / 2 + .5); bpBox.scale.set(Math.abs(a[0] - c[0]) + 1, Math.abs(a[1] - c[1]) + 1, Math.abs(a[2] - c[2]) + 1);
        bpGT -= dt; const key = f.base.join(',') + '|' + f.D.join(',') + '|' + f.flat; if (key !== bpKey && bpGT <= 0) { bpKey = key; bpGT = .08; const o = bpGhost; bpGhost = null; if (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); } const l = bpCells(f).list; if (l.length) bpGhost = bpHolo(l.length > 6000 ? l.slice(0, 6000) : l, .38); } }
      else bpGhostOff();
      const bar = $('bpBar'); bar.classList.remove('hide'); $('bpTxt').textContent = '📐 ' + bpHold.b.name + (touch ? '' : ' · R turns · [ ] down / up · right click sets it down · V puts it away'); ['bpTurn', 'bpDn', 'bpUp', 'bpSet'].forEach(i => $(i).classList.remove('hide')); ['bpGo', 'bpMv'].forEach(i => $(i).classList.add('hide'));
    } else { bpBox.visible = false; if (bpGhost) bpGhostOff(); }
    if (!site) return; bpT += dt; site.mesh.material.opacity = .58 + Math.sin(performance.now() / 300) * .1;
    if (bpT > .5) {                       // which parts are built already?
      bpT = 0; let left = 0; const mt = new THREE.Matrix4();
      site.list.forEach((c, i) => { const done = PL.getBlock(c.x, c.y, c.z) === c.id; if (done !== c.done) { c.done = done; if (done) mt.makeScale(0, 0, 0); else mt.makeTranslation(c.x + .5, c.y + .5, c.z + .5); site.mesh.setMatrixAt(i, mt); site.mesh.instanceMatrix.needsUpdate = true; } if (!done) left++; });
      site.left = left; const bar = $('bpBar'); bar.classList.remove('hide'); $('bpTxt').textContent = '📐 ' + site.b.name + ': ' + (site.list.length - left) + ' of ' + site.list.length + (touch ? '' : surv ? ' · V puts it away' : ' · B builds it all · R moves it · V puts it away'); $('bpGo').classList.toggle('hide', surv); $('bpMv').classList.remove('hide'); ['bpTurn', 'bpDn', 'bpUp', 'bpSet'].forEach(i => $(i).classList.add('hide'));
      if (!left) { toast('🎉 ' + site.b.name + ' is finished!', 4); sfx.forge(); bpCancel(true); }
    }
  }
  $('bpGo').onclick = bpBuildAll; $('bpStop').onclick = () => bpCancel(); $('bpTurn').onclick = bpTurn; $('bpUp').onclick = () => bpLift(1); $('bpDn').onclick = () => bpLift(-1); $('bpSet').onclick = () => { target = raycast(); bpSetDown(); }; $('bpMv').onclick = bpMove;
  $('bpC1').onclick = () => { runCommand('/pos1'); $('bpCInfo').textContent = 'First corner: ' + pos1.join(', '); }; $('bpC2').onclick = () => { runCommand('/pos2'); $('bpCInfo').textContent = (pos1 ? 'First corner: ' + pos1.join(', ') + ' · ' : '') + 'Other corner: ' + pos2.join(', '); }; $('bpCGo').onclick = () => { const b = bpCopy($('bpName').value.trim()); if (b) { $('bpName').value = ''; drawBps(); } };





  /* ---------- attributes: make a creature or a weapon stronger, faster, tougher ---------- */
  const AT = { pick: null, POINTS: 8 };
  const AT_C = [['hp', '❤️ Health', 'Takes more hits'], ['speed', '⚡ Speed', 'Moves faster'], ['power', '💪 Strength', 'Hits harder, if it is a fighter'], ['jump', '🦘 Jump', 'Hops higher']];
  const AT_W = [['dmg', '💥 Damage', 'Hits harder'], ['speed', '⚡ Speed', 'Swings or shoots faster'], ['reach', '📏 Reach', 'Reaches farther'], ['knock', '🌬️ Knockback', 'Pushes monsters away']];
  function drawAttr() {
    const list = $('atList'); list.innerHTML = ''; const things = Mobs.kinds.filter(k => k && !k.wild).map(k => ({ t: 'c', k, name: k.name, icon: k.icon })).concat(gear.map(w => ({ t: 'w', w, name: w.name, icon: PL.weaponIcon(w.spec, 40) })));
    if (!things.length) { list.innerHTML = '<span class="none">Make a creature or a weapon first. Then you can give it attributes here.</span>'; $('atBody').innerHTML = ''; return; }
    if (!AT.pick || !things.some(x => (x.k || x.w) === (AT.pick.k || AT.pick.w))) AT.pick = things[0];
    things.forEach(x => { const b = document.createElement('button'); b.className = 'atItem' + ((x.k || x.w) === (AT.pick.k || AT.pick.w) ? ' on' : ''); const im = document.createElement('canvas'); im.width = im.height = 40; im.getContext('2d').drawImage(x.icon, 0, 0, 40, 40); b.appendChild(im); const t = document.createElement('span'); t.textContent = x.name; b.appendChild(t); b.onclick = () => { AT.pick = x; sfx.click(); drawAttr(); }; list.appendChild(b); });
    const x = AT.pick, S = x.t === 'c' ? x.k.spec : x.w.spec, at = S.attr = S.attr || {}, rows = x.t === 'c' ? AT_C : AT_W, used = rows.reduce((n, r) => n + (at[r[0]] || 0), 0), body = $('atBody'); body.innerHTML = '';
    const head = document.createElement('div'); head.className = 'atHead'; head.textContent = x.name + ': ' + (AT.POINTS - used) + ' of ' + AT.POINTS + ' points left'; body.appendChild(head);
    rows.forEach(r => {
      const row = document.createElement('div'); row.className = 'atRow'; const lab = document.createElement('div'); lab.innerHTML = '<b></b><small></small>'; lab.firstChild.textContent = r[1]; lab.lastChild.textContent = r[2]; row.appendChild(lab);
      const minus = document.createElement('button'); minus.textContent = '➖'; const bar = document.createElement('div'); bar.className = 'atBar'; for (let i = 0; i < 4; i++) { const pip = document.createElement('i'); if (i < (at[r[0]] || 0)) pip.className = 'on'; bar.appendChild(pip); } const plus = document.createElement('button'); plus.textContent = '➕';
      minus.onclick = () => { if ((at[r[0]] || 0) > 0) { at[r[0]]--; attrApply(x); } }; plus.onclick = () => { if ((at[r[0]] || 0) < 4 && used < AT.POINTS) { at[r[0]] = (at[r[0]] || 0) + 1; attrApply(x); } else if (used >= AT.POINTS) toast('No points left. Take a point off something else first.', 3); };
      row.appendChild(minus); row.appendChild(bar); row.appendChild(plus); body.appendChild(row);
    });
    if (x.t === 'w') { const row = document.createElement('div'); row.className = 'atRow'; row.innerHTML = '<div><b>✨ Power</b><small>What it does when it hits</small></div>'; const seg = document.createElement('div'); seg.className = 'seg'; [''].concat(ELS).forEach(el => { const b = document.createElement('button'); b.textContent = el ? el[0].toUpperCase() + el.slice(1) : 'None'; if ((S.el || '') === el) b.classList.add('on'); b.onclick = () => { S.el = el; attrApply(x); }; seg.appendChild(b); }); row.appendChild(seg); body.appendChild(row); }
    const now = document.createElement('div'); now.className = 'atNow'; now.textContent = x.t === 'w' ? 'Now: damage ' + S.dmg + ' · one hit every ' + S.cd.toFixed(2) + ' s · reach ' + S.reach.toFixed(1) : 'Now: about ' + Math.round((4 + 8 * S.size) * (1 + (at.hp || 0) * .5)) + ' health · speed ' + S.speed.toFixed(1); body.appendChild(now);
  }
  function attrApply(x) {
    sfx.click();
    if (x.t === 'w') { const S = x.w.spec, a = S.attr, b = S.base = S.base || { dmg: S.dmg, cd: S.cd, reach: S.reach, knock: S.knock }; S.dmg = U.clamp(Math.round(b.dmg * (1 + .25 * (a.dmg || 0))), 1, 18); S.cd = U.clamp(b.cd * (1 - .12 * (a.speed || 0)), .15, 1.4); S.reach = b.reach * (1 + .12 * (a.reach || 0)); S.knock = U.clamp(b.knock * (1 + .4 * (a.knock || 0)), .5, 6); saveGear(); fp.refresh(); drawBar(); if (Net.online) sendInfo(); }
    else { const k = x.k, S = k.spec; S.speed0 = S.speed0 || S.speed; S.speed = S.speed0 * (1 + .25 * (S.attr.speed || 0)); const hpK = 1 + (S.attr.hp || 0) * .5; Mobs.list.forEach(e => { if (e.kind === k) e.hp = Math.max(e.hp, Math.round((4 + 8 * S.size) * hpK)); }); if (Net.online) out(guest ? { t: 'editkind', def: defOf(k) } : { t: 'kind', def: defOf(k) }); PL.changed = true; save(); }
    drawAttr();
  }

  /* ---------- build a weapon: paint it dot by dot ---------- */
  const WB = { px: new Array(256).fill(-1), paint: 0, erase: false, type: 'sword', down: false };
  const WB_COLORS = [[200, 208, 220], [150, 158, 172], [92, 98, 112], [40, 40, 50], [132, 88, 48], [92, 58, 30], [232, 190, 60], [232, 72, 58], [240, 138, 42], [88, 192, 64], [53, 184, 216], [58, 120, 232], [176, 80, 216], [240, 106, 168], [244, 244, 244], [120, 230, 255]];
  function wbFrom(type) { const src = PL.weaponPixels(PL.parseWeapon(type, 0).spec); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const i = ((x * 2 + 1) + (y * 2 + 1) * 32) * 4; if (!src[i + 3]) { WB.px[x + y * 16] = -1; continue; } let b = 0, bd = 1e9; WB_COLORS.forEach((c, j) => { const d = (c[0] - src[i]) ** 2 + (c[1] - src[i + 1]) ** 2 + (c[2] - src[i + 2]) ** 2; if (d < bd) { bd = d; b = j; } }); WB.px[x + y * 16] = b; } }
  function wbArt() { let px = ''; WB.px.forEach(v => { px += v < 0 ? '.' : v.toString(16); }); return { pal: WB_COLORS, px }; }
  function wbPaint() {
    const cv = $('wbCv'), g = cv.getContext('2d'), k = cv.width / 16; g.clearRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = WB.px[x + y * 16]; g.fillStyle = v < 0 ? ((x + y) % 2 ? '#1c1750' : '#231d63') : 'rgb(' + WB_COLORS[v].join(',') + ')'; g.fillRect(x * k, y * k, k, k); }
    g.strokeStyle = 'rgba(255,185,56,.8)'; g.lineWidth = 2; g.strokeRect(1, cv.height - k * 4 - 1, k * 4, k * 4);
    const pv = $('wbPv'), pg = pv.getContext('2d'); pg.clearRect(0, 0, 96, 96); pg.imageSmoothingEnabled = false; if (WB.px.some(v => v >= 0)) pg.drawImage(PL.weaponIcon({ type: WB.type, art: wbArt() }, 96), 0, 0, 96, 96);
    $('wbGo').disabled = WB.px.filter(v => v >= 0).length < 4;
  }
  function wbOpen() {
    if (!WB.px.some(v => v >= 0)) wbFrom('sword');
    const pal = $('wbPal'); pal.innerHTML = ''; WB_COLORS.forEach((c, i) => { const b = document.createElement('button'); b.className = 'cbSw' + (i === WB.paint && !WB.erase ? ' on' : ''); b.style.background = 'rgb(' + c.join(',') + ')'; b.onclick = () => { WB.paint = i; WB.erase = false; sfx.click(); wbOpen(); }; pal.appendChild(b); });
    $('wbErase').classList.toggle('on', WB.erase);
    const ty = $('wbType'); ty.innerHTML = ''; WT.forEach(t => { const b = document.createElement('button'); b.textContent = t[0].toUpperCase() + t.slice(1); if (WB.type === t) b.classList.add('on'); b.onclick = () => { WB.type = t; sfx.click(); wbOpen(); }; ty.appendChild(b); });
    const T = PL.parseWeapon(WB.type, 0); $('wbWhat').textContent = 'It will work like ' + (WB.type === 'axe' ? 'an ' : 'a ') + WB.type + ': damage ' + T.spec.dmg + (T.spec.ranged ? ', shoots from far away' : T.spec.mine ? ', digs fast' : '') + '. Add attributes later in ⭐ Attributes.';
    wbPaint();
  }
  (() => {
    const cv = $('wbCv'), at = e => { const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * 16), y = Math.floor((e.clientY - b.top) / b.height * 16); if (x < 0 || y < 0 || x > 15 || y > 15) return; WB.px[x + y * 16] = WB.erase || WB.btn === 2 ? -1 : WB.paint; wbPaint(); };
    cv.addEventListener('pointerdown', e => { WB.down = true; WB.btn = e.button; cv.setPointerCapture(e.pointerId); at(e); }); cv.addEventListener('pointermove', e => { if (WB.down) at(e); }); cv.addEventListener('pointerup', () => { WB.down = false; }); cv.addEventListener('contextmenu', e => e.preventDefault());
    $('wbErase').onclick = () => { WB.erase = !WB.erase; sfx.click(); wbOpen(); }; $('wbClear').onclick = () => { WB.px.fill(-1); wbPaint(); }; $('wbStart').onclick = () => { wbFrom(WB.type); sfx.forge(); wbPaint(); };
    $('wbGo').onclick = () => {
      if (!pay(4, 'build a weapon')) return; const base = PL.parseWeapon(WB.type, 0).spec, spec = Object.assign({}, base, { art: wbArt(), el: '', made: 1 }), name = ($('wbName').value.trim() || 'My ' + WB.type[0].toUpperCase() + WB.type.slice(1)).replace(/[<>]/g, '').slice(0, 28);
      const w = addGear(name, '', spec); sel = toHand(ITEM + w.id); drawBar(); sfx.forge(); save(); play(); toast('⚔️ You built ' + name + '! It is in your hand.', 4);
    };
  })();

  /* ---------- build a creature out of blocks ---------- */
  const CB = { vox: new Map(), pal: [], paint: 0, erase: false, mirror: true, move: 'walk', size: 1, act: 'follow', edit: 0, r: null, yaw: .6, pitch: .45, cubes: new Map(), mats: {} };
  const CB_COLORS = [[232, 72, 58], [240, 138, 42], [245, 200, 50], [88, 192, 64], [53, 184, 216], [58, 120, 232], [176, 80, 216], [240, 106, 168], [244, 244, 244], [154, 160, 170], [58, 58, 70], [122, 82, 48]];
  const CB_SHAPES = {                     // starting shapes: boxes of [x0, y0, z0, x1, y1, z1, color number]; color 100 is an eye
    'Puppy': [[-1, 1, -2, 1, 2, 1, 11], [-1, 0, -2, -1, 0, -2, 11], [1, 0, -2, 1, 0, -2, 11], [-1, 0, 1, -1, 0, 1, 11], [1, 0, 1, 1, 0, 1, 11], [-1, 3, 1, 1, 4, 2, 11], [-1, 4, 2, -1, 4, 2, 100], [1, 4, 2, 1, 4, 2, 100], [0, 3, 3, 0, 3, 3, 10], [-1, 5, 1, -1, 5, 1, 10], [1, 5, 1, 1, 5, 1, 10], [0, 3, -3, 0, 4, -3, 11]],
    'Birdie': [[-1, 1, -1, 1, 3, 1, 4], [0, 0, 0, 0, 0, 0, 1], [-1, 3, 1, -1, 3, 1, 100], [1, 3, 1, 1, 3, 1, 100], [0, 2, 2, 0, 2, 2, 1], [-2, 2, -1, -2, 2, 0, 5], [2, 2, -1, 2, 2, 0, 5], [0, 2, -2, 0, 3, -2, 5], [0, 4, 0, 0, 4, 0, 0]],
    'Robot': [[-1, 0, 0, -1, 1, 0, 9], [1, 0, 0, 1, 1, 0, 9], [-1, 2, -1, 1, 4, 0, 9], [-2, 3, 0, -2, 4, 0, 10], [2, 3, 0, 2, 4, 0, 10], [-1, 5, -1, 1, 6, 0, 8], [-1, 6, 0, -1, 6, 0, 100], [1, 6, 0, 1, 6, 0, 100], [0, 7, 0, 0, 8, 0, 0], [0, 3, 0, 0, 3, 0, 2]],
    'Dino': [[-1, 0, -1, -1, 1, -1, 3], [1, 0, -1, 1, 1, -1, 3], [-1, 2, -2, 1, 3, 1, 3], [0, 2, -4, 0, 2, -3, 3], [-1, 4, 1, 1, 5, 2, 3], [-1, 5, 2, -1, 5, 2, 100], [1, 5, 2, 1, 5, 2, 100], [-1, 4, 3, 1, 4, 3, 3], [0, 4, -1, 0, 4, -1, 1], [0, 4, 0, 0, 4, 0, 1], [0, 6, 1, 0, 6, 1, 1], [-2, 3, 1, -2, 3, 1, 3], [2, 3, 1, 2, 3, 1, 3]],
    'Snail': [[-1, 0, -2, 1, 0, 2, 2], [-1, 1, -2, 1, 3, 0, 6], [0, 2, -1, 0, 2, -1, 7], [-1, 1, 2, 1, 1, 2, 2], [-1, 2, 2, -1, 3, 2, 2], [1, 2, 2, 1, 3, 2, 2], [-1, 4, 2, -1, 4, 2, 100], [1, 4, 2, 1, 4, 2, 100]],
    'Mushroom': [[0, 0, 0, 0, 2, 0, 8], [-2, 3, -2, 2, 3, 2, 0], [-1, 4, -1, 1, 4, 1, 0], [-1, 2, 0, 1, 2, 0, 8], [-1, 2, 1, -1, 2, 1, 100], [1, 2, 1, 1, 2, 1, 100], [0, 5, 0, 0, 5, 0, 8], [-2, 3, 2, -2, 3, 2, 8], [2, 3, -2, 2, 3, -2, 8]],
    'Race car': [[-1, 1, -3, 1, 1, 3, 0], [-1, 2, -2, 1, 2, 0, 4], [-2, 0, -2, -2, 1, -2, 10], [2, 0, -2, 2, 1, -2, 10], [-2, 0, 2, -2, 1, 2, 10], [2, 0, 2, 2, 1, 2, 10], [-1, 1, 3, -1, 1, 3, 100], [1, 1, 3, 1, 1, 3, 100], [-1, 2, -3, 1, 2, -3, 2]],
    'Ghost': [[-1, 1, -1, 1, 5, 1, 8], [-1, 0, -1, -1, 0, -1, 8], [1, 0, -1, 1, 0, -1, 8], [-1, 0, 1, -1, 0, 1, 8], [1, 0, 1, 1, 0, 1, 8], [0, 0, 0, 0, 0, 0, 8], [-1, 4, 1, -1, 4, 1, 100], [1, 4, 1, 1, 4, 1, 100], [0, 3, 1, 0, 3, 1, 10], [-2, 3, 0, -2, 3, 0, 8], [2, 3, 0, 2, 3, 0, 8]]
  };
  function cbPalette() {                  // the paints: a few plain colors, an eye, and every block you have
    const pal = CB_COLORS.map(c => ({ c, k: 0, name: 'Color' })); pal.push({ c: [255, 255, 255], k: 2, name: 'Eye' });
    const seenIds = new Set(); hotbar.concat(mats.filter(m => m && buildable(m)).map(m => m.id)).forEach(id => { const m = mats[id]; if (!m || id >= MOB || seenIds.has(id) || !m.solid) return; seenIds.add(id); if (pal.length < 60) pal.push({ c: PL.blockColor(m), k: m.spec.props.glow ? 1 : 0, name: m.name, id }); });
    return pal;
  }
  const cbKey = (x, y, z) => x + ',' + y + ',' + z;
  function cbInit() {
    const cv = $('cbCv'), r = CB.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setSize(400, 400, false);
    CB.sc = new THREE.Scene(); CB.cam = new THREE.PerspectiveCamera(40, 1, .1, 100); const d = new THREE.DirectionalLight(0xffffff, .65); d.position.set(3, 8, 6); CB.sc.add(new THREE.AmbientLight(0xffffff, .7), d);
    CB.floor = new THREE.Mesh(new THREE.BoxGeometry(9, .2, 9), new THREE.MeshLambertMaterial({ color: 0x3b3590 })); CB.floor.position.set(0, -.1, 0); CB.sc.add(CB.floor);
    const grid = new THREE.GridHelper(9, 9, 0x7a74d8, 0x57509f); grid.position.y = .01; CB.sc.add(grid);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.3, 4), new THREE.MeshBasicMaterial({ color: 0xffb938 })); arrow.rotation.x = Math.PI / 2; arrow.position.set(0, .2, 5.6); CB.sc.add(arrow);
    CB.geo = new THREE.BoxGeometry(1, 1, 1); CB.group = new THREE.Group(); CB.sc.add(CB.group);
    let down = null, moved = false;
    cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, e.button]; moved = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; if (!moved && Math.hypot(dx, dy) < 7) return; moved = true; CB.yaw -= dx * .01; CB.pitch = U.clamp(CB.pitch + dy * .008, -.2, 1.4); down[0] = e.clientX; down[1] = e.clientY; });
    cv.addEventListener('pointerup', e => { if (down && !moved) cbClick(e, down[2] === 2); down = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  function cbMat(i) { const p = CB.pal[i], key = i; if (!CB.mats[key]) CB.mats[key] = p.k === 1 ? new THREE.MeshBasicMaterial({ color: new THREE.Color(p.c[0] / 255, p.c[1] / 255, p.c[2] / 255) }) : new THREE.MeshLambertMaterial({ color: new THREE.Color(p.c[0] / 255, p.c[1] / 255, p.c[2] / 255) }); return CB.mats[key]; }
  function cbSet(x, y, z, p) {
    const R = PL.VOX.R, k = cbKey(x, y, z); if (Math.abs(x) > R || Math.abs(z) > R || y < 0 || y >= PL.VOX.H) return;
    const old = CB.cubes.get(k); if (old) { CB.group.remove(old); CB.cubes.delete(k); CB.vox.delete(k); }
    if (p == null) return; if (CB.vox.size >= PL.VOX.MAX) { toast('That is as many blocks as one creature can have!', 3); return; }
    CB.vox.set(k, [x, y, z, p]); const m = new THREE.Mesh(CB.geo, cbMat(p)); m.position.set(x, y + .5, z); m.userData.v = [x, y, z];
    if (CB.pal[p].k === 2) { const pupil = new THREE.Mesh(new THREE.PlaneGeometry(.45, .5), new THREE.MeshBasicMaterial({ color: 0x15151c })); pupil.position.set(0, -.04, .51); m.add(pupil); }
    CB.group.add(m); CB.cubes.set(k, m);
  }
  function cbClick(e, right) {
    const cv = $('cbCv'), b = cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), CB.cam);
    const hit = ray.intersectObjects([...CB.cubes.values(), CB.floor], false)[0]; if (!hit) return; const erase = CB.erase || right, both = (x, y, z, p) => { cbSet(x, y, z, p); if (CB.mirror && x) cbSet(-x, y, z, p); };
    if (hit.object === CB.floor) { if (!erase && hit.face.normal.y > .5) both(Math.round(hit.point.x), 0, Math.round(hit.point.z), CB.paint); }
    else { const v = hit.object.userData.v; if (erase) both(v[0], v[1], v[2], null); else { const n = hit.face.normal; both(v[0] + Math.round(n.x), v[1] + Math.round(n.y), v[2] + Math.round(n.z), CB.paint); } }
    sfx.place(); cbInfo();
  }
  function cbInfo() { $('cbInfo').textContent = CB.vox.size + ' of ' + PL.VOX.MAX + ' blocks'; $('cbGo').disabled = CB.vox.size < 1; }
  function cbClear() { [...CB.cubes.keys()].forEach(k => { const q = k.split(',').map(Number); cbSet(q[0], q[1], q[2], null); }); }
  function cbShape(name) { cbClear(); CB_SHAPES[name].forEach(bx => { for (let x = bx[0]; x <= bx[3]; x++) for (let y = bx[1]; y <= bx[4]; y++) for (let z = bx[2]; z <= bx[5]; z++) cbSet(x, y, z, bx[6] === 100 ? CB_COLORS.length : bx[6]); }); if (!$('cbName').value) $('cbName').value = name; cbInfo(); }
  function cbOpen(kind) {
    if (!CB.r) cbInit(); cbClear(); CB.mats = {}; CB.pal = cbPalette(); CB.edit = 0; CB.paint = Math.min(CB.paint, CB.pal.length - 1); CB.erase = false; $('cbName').value = '';
    if (kind && kind.spec.plan === 'built') {                   // change one you made before: its colors come first
      const S = kind.spec; CB.edit = kind.id; $('cbName').value = kind.name; CB.move = S.move; CB.act = S.act; CB.size = S.size;
      const map = S.pal.map(q => { let i = CB.pal.findIndex(c => c.k === q[3] && c.c[0] === q[0] && c.c[1] === q[1] && c.c[2] === q[2]); if (i < 0) { i = CB.pal.length; CB.pal.push({ c: q.slice(0, 3), k: q[3], name: 'Color' }); } return i; });
      for (let i = 0; i + 3 < S.vox.length; i += 4) cbSet(S.vox[i], S.vox[i + 1], S.vox[i + 2], map[S.vox[i + 3]]);
    }
    cbDraw(); cbInfo();
  }
  function cbDraw() {
    const pal = $('cbPal'); pal.innerHTML = '';
    CB.pal.forEach((q, i) => { const b = document.createElement('button'); b.className = 'cbSw' + (i === CB.paint && !CB.erase ? ' on' : ''); b.title = q.name; b.style.background = 'rgb(' + q.c.join(',') + ')'; if (q.k === 2) b.textContent = '👀'; if (q.k === 1) b.textContent = '✨'; b.onclick = () => { CB.paint = i; CB.erase = false; sfx.click(); cbDraw(); }; pal.appendChild(b); });
    $('cbErase').classList.toggle('on', CB.erase); $('cbMirror').classList.toggle('on', CB.mirror);
    const seg = (id, list, get, set) => { const el = $(id); el.innerHTML = ''; list.forEach(v => { const b = document.createElement('button'); b.textContent = v[1]; if (get() === v[0]) b.classList.add('on'); b.onclick = () => { set(v[0]); sfx.click(); cbDraw(); }; el.appendChild(b); }); };
    seg('cbMove', [['walk', '🚶 Walks'], ['hop', '🦘 Hops'], ['fly', '🕊️ Flies'], ['swim', '🌊 Swims']], () => CB.move, v => { CB.move = v; });
    seg('cbSize', [[.5, 'Small'], [1, 'Medium'], [1.7, 'Big'], [2.6, 'Giant']], () => CB.size, v => { CB.size = v; });
    seg('cbAct', [['follow', '💛 Follows you'], ['wander', '🧭 Wanders'], ['flee', '🙈 Shy'], ['dance', '💃 Dances']], () => CB.act, v => { CB.act = v; });
    const sh = $('cbShapes'); if (!sh.children.length) Object.keys(CB_SHAPES).forEach(n => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = n; b.onclick = () => { if (CB.vox.size && !confirm('Start over from the ' + n + ' shape?')) return; sfx.forge(); cbShape(n); }; sh.appendChild(b); });
    $('cbGo').textContent = CB.edit ? '✨ Save changes' : '✨ Bring it to life';
  }
  $('cbErase').onclick = () => { CB.erase = !CB.erase; sfx.click(); cbDraw(); }; $('cbMirror').onclick = () => { CB.mirror = !CB.mirror; sfx.click(); cbDraw(); };
  $('cbClear').onclick = () => { if (CB.vox.size && confirm('Take away all the blocks?')) { cbClear(); cbInfo(); } };
  $('cbGo').onclick = () => {
    if (!CB.vox.size) return; const used = [], vox = []; let minY = 99; CB.vox.forEach(v => { minY = Math.min(minY, v[1]); });
    CB.vox.forEach(v => { let i = used.indexOf(v[3]); if (i < 0) { i = used.length; used.push(v[3]); } vox.push(v[0], v[1] - minY, v[2], i); });
    const spec = { plan: 'built', vox, pal: used.map(i => CB.pal[i].c.map(Math.round).concat([CB.pal[i].k])), size: CB.size, move: CB.move, act: CB.act, speed: 1, skills: {}, seed: 1, fat: 1, len: 1, legs: 1, skin: PL.parsePrompt('gray smooth', 0).spec };
    const name = ($('cbName').value.trim() || 'Block Buddy').replace(/[<>]/g, '').slice(0, 26), was = CB.edit;
    if (!was && Mobs.kinds.filter(k => k && !k.wild).length >= 60) { toast('You have a lot of creatures. Throw one away in My stuff first.', 4); return; }
    if (!was && !pay(2, 'invent a creature')) return;
    if (guest && !was) { Net.send({ t: 'newkind', def: { name, prompt: '', variant: 0, spec } }); play(); toast('Sending your creature to the world…', 2); return; }
    const k = Mobs.addKind({ id: was || undefined, name, prompt: '', variant: 0, spec }); if (!k) return;
    if (Net.online) out(guest ? { t: 'editkind', def: defOf(k) } : { t: 'kind', def: defOf(k) });
    CB.edit = 0; if (!was) hotbar[sel] = MOB + k.id; drawBar(); sfx.forge(); save(); play();
    toast(was ? name + ' is updated. Every one of them in your world changed too.' : 'New creature: ' + name + (touch ? '! Tap the ground to bring one to life.' : '! Right click the ground to bring one to life.'), 5);
  };
  setInterval(() => { if (state !== 'cbuild' || !CB.r) return; const d = 19, cp = Math.cos(CB.pitch); CB.cam.position.set(Math.sin(CB.yaw) * d * cp, 3.5 + Math.sin(CB.pitch) * d, Math.cos(CB.yaw) * d * cp); CB.cam.lookAt(0, 3.5, 0); CB.r.render(CB.sc, CB.cam); }, 40);

  /* ---------- the camera: photo mode and selfie mode ---------- */
  let cam = null;
  const FILTERS = [['Normal', ''], ['Sunny', 'saturate(1.35) sepia(.22) brightness(1.05)'], ['Cool', 'hue-rotate(-14deg) saturate(1.15) brightness(1.04)'], ['Dreamy', 'saturate(1.7) contrast(.92) brightness(1.1)'], ['Black & white', 'grayscale(1) contrast(1.15)'], ['Old photo', 'sepia(.85) contrast(1.05)'], ['Spooky', 'hue-rotate(60deg) saturate(.7) contrast(1.25) brightness(.85)']];
  const POSES = ['Stand', 'Wave', 'Cheer', 'Show it off', 'Hero'];
  const me = { id: '__me', name: '', g: new THREE.Group() }; me.g.visible = false; scene.add(me.g);
  function camDress() { pinfo.__me = myInfo(); dress(me); delete pinfo.__me; cam.held = hotbar[sel] + wrist + JSON.stringify(getLook()).length; }
  function camOpen(selfie) {
    if (riding) getOff(); play(); cam = cam || { filter: 0, pose: 1, dist: 2.6, fov: 75, t: 0, last: 0 }; cam.selfie = selfie; if (selfie) camDress(); me.g.visible = selfie;
    document.body.classList.add('photo'); $('camBar').classList.remove('hide'); camBar();
    toast(touch ? (selfie ? '🤳 Selfie! Tap 📸 to take it.' : '📷 Photo mode! Tap 📸 to take a picture.') : (selfie ? '🤳 Selfie! Click to take it. C changes your pose.' : '📷 Photo mode! Click to take a picture.'), 4);
  }
  function camClose() { if (!cam) return; cam = null; me.g.visible = false; document.body.classList.remove('photo'); $('camBar').classList.add('hide'); renderer.domElement.style.filter = ''; camera.fov = 75; camera.updateProjectionMatrix(); fp.refresh(); }
  function camBar() {
    $('camMode').textContent = cam.selfie ? '🧍 Photo mode' : '🤳 Selfie'; $('camFilter').textContent = '🎨 ' + FILTERS[cam.filter][0]; $('camPose').textContent = '🕺 ' + POSES[cam.pose]; $('camPose').classList.toggle('hide', !cam.selfie);
    $('camKeys').textContent = touch ? '' : 'Click: take it · Right click or R: ' + (cam.selfie ? 'photo mode' : 'selfie') + ' · F: filter' + (cam.selfie ? ' · C: pose' : '') + ' · Z X: zoom · Q: done';
    renderer.domElement.style.filter = FILTERS[cam.filter][1];
  }
  function camFlip() { const t = performance.now(); if (t - cam.last < 350) return; cam.last = t; cam.selfie = !cam.selfie; if (cam.selfie) camDress(); me.g.visible = cam.selfie; sfx.click(); camBar(); }
  function camSnap() { const t = performance.now(); if (t - cam.last < 700) return; cam.last = t; cam.snap = true; }
  function camZoom(d) { if (cam.selfie) cam.dist = U.clamp(cam.dist + d * .5, 1.4, 6); else cam.fov = U.clamp(cam.fov + d * 10, 25, 95); }
  function camKey(k) {
    if (k === 'KeyQ' || k === 'Escape') camClose(); else if (k === 'KeyF') { cam.filter = (cam.filter + 1) % FILTERS.length; sfx.click(); camBar(); } else if (k === 'KeyC') { cam.pose = (cam.pose + 1) % POSES.length; sfx.click(); camBar(); }
    else if (k === 'KeyR') camFlip(); else if (k === 'KeyZ') camZoom(-1); else if (k === 'KeyX') camZoom(1); else if (k === 'Tab' || k === 'KeyE' || k === 'KeyK' || k === 'KeyN' || k === 'KeyP') { camClose(); return false; } else return false;
    return true;
  }
  function camStep(dt) {
    cam.t += dt; if (camera.fov !== (cam.selfie ? 60 : cam.fov)) { camera.fov = cam.selfie ? 60 : cam.fov; camera.updateProjectionMatrix(); }
    if (!cam.selfie) return;
    if (cam.held !== hotbar[sel] + wrist + JSON.stringify(getLook()).length) camDress();
    const hx = P.x, hy = P.y + 1.5, hz = P.z, pt = U.clamp(P.pitch, -.5, .9), cp = Math.cos(pt), fx = -Math.sin(P.yaw) * cp, fy = Math.sin(pt), fz = -Math.cos(P.yaw) * cp; let d = 0;
    while (d < cam.dist) { const m = mats[PL.getBlock(Math.floor(hx + fx * (d + .3)), Math.floor(hy + fy * (d + .3)), Math.floor(hz + fz * (d + .3)))]; if (m && m.solid) break; d += .1; }
    camera.position.set(hx + fx * d, hy + fy * d, hz + fz * d); camera.lookAt(hx, hy - .15, hz);
    me.g.position.set(P.x, P.y, P.z); me.g.rotation.y = P.yaw; const a = me.arms, hand = me.handArm, other = me.watchArm, walk = Math.hypot(P.vx, P.vz) > .5 ? Math.sin(cam.t * 9) * .7 : 0, t = cam.t;
    me.legs[0].rotation.x = walk; me.legs[1].rotation.x = -walk; a.forEach(x => x.rotation.set(0, 0, 0)); me.head.rotation.set(0, 0, 0);
    const side = arm => arm === a[0] ? -1 : 1, pose = POSES[cam.pose];
    if (pose === 'Wave') { other.rotation.z = side(other) * (2.5 + Math.sin(t * 7) * .35); me.head.rotation.z = Math.sin(t * 3.5) * .08; if (me.holding) hand.rotation.x = .55; }
    else if (pose === 'Cheer') { a.forEach(x => { x.rotation.z = side(x) * (2.7 + Math.sin(t * 9) * .15); }); me.g.position.y += Math.abs(Math.sin(t * 6)) * .14; }
    else if (pose === 'Show it off') { hand.rotation.x = 1.5 + Math.sin(t * 2) * .08; hand.rotation.z = side(hand) * -.25; other.rotation.z = side(other) * .5; }
    else if (pose === 'Hero') { a.forEach(x => { x.rotation.z = side(x) * .65; x.rotation.x = -.25; }); me.head.rotation.x = -.15; }
    else { a[0].rotation.x = -walk; a[1].rotation.x = walk; if (me.holding) hand.rotation.x = .55; }
  }
  let photoN = 0;
  function camSave() {                    // copy what the game just drew into a picture file
    const src = renderer.domElement, k = Math.min(1, 1920 / src.width), cv = document.createElement('canvas'); cv.width = Math.round(src.width * k); cv.height = Math.round(src.height * k); const g = cv.getContext('2d');
    g.filter = FILTERS[cam.filter][1] || 'none'; g.drawImage(src, 0, 0, cv.width, cv.height); g.filter = 'none';
    const fs = Math.max(14, Math.round(cv.height * .028)); g.font = '800 ' + fs + 'px system-ui,sans-serif'; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.lineWidth = fs / 5; g.strokeStyle = 'rgba(12,10,32,.75)'; g.strokeText('Promptlands', cv.width - fs * .6, cv.height - fs * .5); g.fillStyle = '#ffb938'; g.fillText('Promptlands', cv.width - fs * .6, cv.height - fs * .5);
    const fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); tone(1400, 700, .06, 'square', .05); setTimeout(() => tone(900, 500, .07, 'square', .05), 70);
    cv.toBlob(b => { if (!b) return; const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = 'promptlands-' + (cam && cam.selfie ? 'selfie' : 'photo') + '-' + (++photoN) + '.png'; document.body.appendChild(a); a.click(); a.remove();
      const pv = $('camLast'); pv.src = url; pv.classList.remove('hide'); PL.lastPhoto = { w: cv.width, h: cv.height, size: b.size }; toast('📸 Saved to your downloads!', 2.5); }, 'image/png');
  }
  $('camSnap').onclick = () => { if (cam) camSnap(); }; $('camMode').onclick = () => { if (cam) camFlip(); }; $('camFilter').onclick = () => { if (cam) camKey('KeyF'); }; $('camPose').onclick = () => { if (cam) camKey('KeyC'); };
  $('camIn').onclick = () => { if (cam) camZoom(-1); }; $('camOut').onclick = () => { if (cam) camZoom(1); }; $('camX').onclick = camClose;

  /* ---------- the map: everywhere you have been, seen from above ---------- */
  const seen = new Set(), tiles = new Map(); let seenAt = '', mapZoom = 2, mapX = 0, mapZ = 0, mapFollow = true;
  function markSeen() {                   // remember the land around you as you walk
    if (state !== 'play') return; const cx = Math.floor(P.x / 16), cz = Math.floor(P.z / 16), k = cx + ',' + cz; if (k === seenAt) return; seenAt = k;
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dz * dz <= 5) seen.add((cx + dx) + ',' + (cz + dz));
    if (seen.size > 6000) { const it = seen.values(); while (seen.size > 5500) seen.delete(it.next().value); } PL.changed = true;
  }
  function mapTile(k) {                   // a 16 x 16 picture of one chunk from above
    const q = k.split(','), cx = +q[0], cz = +q[1], had = PL.chunks.has(k), c = PL.peekChunk(cx, cz), d = c.data, cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'), im = g.createImageData(16, 16);
    for (let i = 0; i < 256; i++) {
      let y = PL.CH - 1; while (y > 0 && !d[i + y * 256]) y--; const m = mats[d[i + y * 256]]; let col = m ? PL.blockColor(m) : [60, 60, 70], sh = U.clamp(.72 + (y - PL.SEA) / 70, .6, 1.2);
      if (m && m.liquid) { let dep = 0; while (y - dep > 1 && mats[d[i + (y - dep) * 256]] && mats[d[i + (y - dep) * 256]].liquid) dep++; sh = U.clamp(1 - dep * .07, .55, 1); }
      else if (i > 15) { let y2 = PL.CH - 1; while (y2 > 0 && !d[i - 16 + y2 * 256]) y2--; if (y2 > y) sh *= .86; else if (y2 < y) sh *= 1.1; }       // a little shadow on slopes
      im.data[i * 4] = Math.min(255, col[0] * sh); im.data[i * 4 + 1] = Math.min(255, col[1] * sh); im.data[i * 4 + 2] = Math.min(255, col[2] * sh); im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0); if (!had && !c.mesh) PL.chunks.delete(k); tiles.set(k, cv); return cv;
  }
  function openMap() {
    mapFollow = true; const cx = Math.floor(P.x / 16), cz = Math.floor(P.z / 16); for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) tiles.delete((cx + dx) + ',' + (cz + dz));   // the land near you may have changed
    seenAt = ''; const st = state; state = 'play'; markSeen(); state = st; drawMap();
  }
  function drawMap() {
    const cv = $('mapCv'), g = cv.getContext('2d'), W = cv.width, H = cv.height, z = mapZoom; if (mapFollow) { mapX = P.x; mapZ = P.z; }
    g.fillStyle = '#0e0b2c'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false;
    const sx = x => Math.round(W / 2 + (x - mapX) * z), sz = v => Math.round(H / 2 + (v - mapZ) * z);
    const c0 = Math.floor((mapX - W / 2 / z) / 16), c1 = Math.floor((mapX + W / 2 / z) / 16), r0 = Math.floor((mapZ - H / 2 / z) / 16), r1 = Math.floor((mapZ + H / 2 / z) / 16); let made = 0, waiting = 0;
    for (let cz = r0; cz <= r1; cz++) for (let cx = c0; cx <= c1; cx++) {
      const k = cx + ',' + cz; if (!seen.has(k)) { if ((cx + cz) & 1) { g.fillStyle = '#120f36'; g.fillRect(sx(cx * 16), sz(cz * 16), 16 * z, 16 * z); } continue; }
      let t = tiles.get(k); if (!t) { if (made < 10) { t = mapTile(k); made++; } else { waiting++; g.fillStyle = '#2a2668'; g.fillRect(sx(cx * 16), sz(cz * 16), 16 * z, 16 * z); continue; } }
      g.drawImage(t, sx(cx * 16), sz(cz * 16), 16 * z, 16 * z);
    }
    const mark = (x, v, icon, label) => { const a = sx(x), b = sz(v); if (a < -20 || b < -20 || a > W + 20 || b > H + 20) return; g.font = '18px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, a, b); if (label) { g.font = '700 12px system-ui,sans-serif'; g.lineWidth = 3; g.strokeStyle = '#0c0a20'; g.strokeText(label, a, b + 16); g.fillStyle = '#fff'; g.fillText(label, a, b + 16); } };
    g.fillStyle = '#fff';
    for (let rz = Math.floor((mapZ - H / 2 / z) / 256); rz <= Math.floor((mapZ + H / 2 / z) / 256); rz++) for (let rx = Math.floor((mapX - W / 2 / z) / 256); rx <= Math.floor((mapX + W / 2 / z) / 256); rx++) { const R = PL.gen >= 2 && PL.portalRuin(rx * 256 + 1, rz * 256 + 1); if (R && seen.has((R.ax >> 4) + ',' + (R.az >> 4))) mark(R.ax, R.az, '🌀', 'Portal'); }
    if (P.home) mark(P.home[0], P.home[2], '🏠', 'Home'); if (site && site.list.length) mark(site.list[0].x, site.list[0].z, '📐', site.b.name);
    others.forEach((o, id) => mark(o.x, o.z, '🧑', names[id] || 'Friend'));
    g.save(); g.translate(sx(P.x), sz(P.z)); g.rotate(-P.yaw); g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fillStyle = '#ffb938'; g.strokeStyle = '#0c0a20'; g.lineWidth = 2.5; g.fill(); g.stroke(); g.restore();
    g.font = '800 14px system-ui,sans-serif'; g.fillStyle = '#c9c3ff'; g.textAlign = 'center'; g.fillText('N', W / 2, 12);
    $('mapInfo').textContent = 'You are at ' + Math.floor(P.x) + ', ' + Math.floor(P.z) + ' · ' + seen.size + ' pieces of land explored' + (waiting ? ' · drawing…' : '');
  }
  setInterval(() => { if (state === 'map') drawMap(); }, 120);
  (() => {
    const cv = $('mapCv'); let drag = null;
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; const k = cv.width / cv.getBoundingClientRect().width / mapZoom; mapFollow = false; mapX -= (e.clientX - drag[0]) * k; mapZ -= (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', () => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
    const zoom = d => { const zs = [1, 2, 4, 8]; mapZoom = zs[U.clamp(zs.indexOf(mapZoom) + d, 0, 3)]; sfx.click(); };
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    $('mapIn').onclick = () => zoom(1); $('mapOut').onclick = () => zoom(-1); $('mapMe').onclick = () => { mapFollow = true; sfx.click(); };
  })();

  /* ---------- your own arm, and the thing it is holding ---------- */
  const fp = (function () {
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .02, 12); PL.fpCam = cam;
    const amb = new THREE.AmbientLight(0xffffff, .75), sun = new THREE.DirectionalLight(0xffffff, .55); sun.position.set(-.5, 1, .8); sc.add(amb, sun);
    const rig = new THREE.Group(); sc.add(rig);
    const L = c => new THREE.MeshLambertMaterial({ color: c }), hue = () => (U.hashStr('me' + myName) % 360) / 360;
    const sleeveM = L(0x3aa0e0), cuffM = L(0xffffff), gloveM = L(0xf3e2c0), palmM = L(0xd9a25a);
    function makeArm() {               // a sleeve, a bright cuff and a builder's glove. The hand is at the top (0,0,0), the arm hangs below it
      const g = new THREE.Group(), box = (w, h, d, m, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(0, y, z || 0); g.add(b); return b; };
      box(.2, 1.1, .2, sleeveM, -.8); box(.23, .09, .23, cuffM, -.21); box(.22, .2, .22, gloveM, -.07); box(.24, .08, .1, palmM, -.03, .09);
      return g;
    }
    const armR = makeArm(), armL = makeArm(), item = new THREE.Group(); rig.add(armR, armL, item);
    const bandM = L(0x20203a), caseM = L(0x3d3d66), faceM = new THREE.MeshBasicMaterial({ color: 0x7af0ff }), dotM = new THREE.MeshBasicMaterial({ color: 0xffb938 });
    (function () {                     // the watch: a band round the wrist, a case, and a screen that glows
      const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); armL.add(b); return b; };
      box(.25, .1, .25, bandM, 0, -.23, 0); box(.04, .2, .2, caseM, -.13, -.23, 0); box(.012, .16, .16, faceM, -.153, -.23, 0);
      box(.014, .03, .1, dotM, -.155, -.2, 0); box(.014, .03, .06, dotM, -.155, -.26, -.02); box(.03, .04, .04, caseM, -.115, -.23, .115);
    })();
    let raise = 0;
    const up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), v2 = new THREE.Vector3();
    const aim = (arm, hand, shoulder) => { arm.position.copy(hand); arm.quaternion.setFromUnitVectors(up, v.copy(hand).sub(shoulder).normalize()); };
    // a weapon: every dot of its picture becomes a little block, so it has real thickness
    function weaponMesh(S) {
      const N = 32, px = PL.weaponPixels(S), pos = [], nor = [], col = [], hz = S.type === 'hammer' ? 2.4 : 1.1, on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && px[(x + y * N) * 4 + 3] > 0;
      const quad = (a, b, c, d, n, r, g, bl) => { [a, b, c, a, c, d].forEach(q => { pos.push(q[0], q[1], q[2]); nor.push(n[0], n[1], n[2]); col.push(r, g, bl); }); };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (!on(x, y)) continue; const i = (x + y * N) * 4, r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255, x0 = x, x1 = x + 1, y1 = N - y, y0 = y1 - 1, z = (S.type === 'hammer' && px[i + 3] === 255 && isHead(x, y)) ? hz : 1.1;
        quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], r, g, b); quad([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1, y1, -z], [0, 0, -1], r * .8, g * .8, b * .8);
        if (!on(x - 1, y)) quad([x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z], [-1, 0, 0], r * .7, g * .7, b * .7);
        if (!on(x + 1, y)) quad([x1, y0, z], [x1, y0, -z], [x1, y1, -z], [x1, y1, z], [1, 0, 0], r * .9, g * .9, b * .9);
        if (!on(x, y - 1)) quad([x0, y1, z], [x1, y1, z], [x1, y1, -z], [x0, y1, -z], [0, 1, 0], r, g, b);
        if (!on(x, y + 1)) quad([x0, y0, -z], [x1, y0, -z], [x1, y0, z], [x0, y0, z], [0, -1, 0], r * .65, g * .65, b * .65);
      }
      function isHead(x, y) { const ax = x + .5 - 4, ay = y + .5 - 28, t = (ax - ay) * Math.SQRT1_2; return t > 22; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const grip = PL.WEAPON_GRIP[S.type] || 6, gx = 4 + grip * Math.SQRT1_2, u = .022 * (S.big || 1);
      geo.translate(-gx, -gx, 0); geo.rotateZ(Math.PI / 4); geo.scale(u, u, u);            // now the weapon points straight up from the hand
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); m.userData.u = u; return m;
    }
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; };
    function blockMesh(m) {
      const tile = f => { const c = document.createElement('canvas'); c.width = c.height = 32; drawFace(c, m.spec, f, 0); return tex(c); }, see = m.blended || m.spec.pattern === 'leaves' || (m.spec.overlays || []).indexOf('holey') >= 0 || !!m.spec.paint;
      const mk = (t, k) => new (m.props.glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ map: t, transparent: see, alphaTest: see && !m.blended ? .5 : 0, opacity: m.blended ? .8 : 1, color: new THREE.Color(k, k, k) });
      const top = tile('top'), side = tile('side'), bot = tile('bottom');
      return new THREE.Mesh(new THREE.BoxGeometry(.27, .27, .27), [mk(side, .9), mk(side, .82), mk(top, 1), mk(bot, .6), mk(side, 1), mk(side, .8)]);
    }
    function cardMesh(cv) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), new THREE.MeshBasicMaterial({ map: tex(cv), transparent: true, alphaTest: .3, side: THREE.DoubleSide })); return m; }
    let shown = -1, kind = '', two = false, swingT = 0, pokeT = 0, equip = 1, ph = 0, wType = '';
    const hand = new THREE.Vector3(), handL = new THREE.Vector3();
    function setItem(v) {
      shown = v; while (item.children.length) { const o = item.children[0]; item.remove(o); if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }
      const w = gearOf(v); two = false; wType = '';
      if (w) { kind = 'weapon'; wType = w.spec.type; item.add(weaponMesh(w.spec)); two = wType === 'hammer' || wType === 'spear'; }
      else if (v >= MOB && v < ITEM && Mobs.kinds[v - MOB]) { kind = 'card'; item.add(cardMesh(Mobs.kinds[v - MOB].icon)); }
      else if (v && mats[v]) { kind = 'block'; item.add(blockMesh(mats[v])); }
      else kind = '';
      const lc = PL.lookColors(getLook()); sleeveM.color.set(lc.shirt); cuffM.color.set(lc.shirt).lerp(new THREE.Color(0xffffff), .55); gloveM.color.set(lc.skin); palmM.color.set(lc.skin).multiplyScalar(.82); equip = 1;
    }
    return {
      weaponMesh, blockMesh, cardMesh,
      swing() { if (swingT <= 0 || swingT > .6) { swingT = .0001; if (Net.online) out(guest ? { t: 'sw' } : { t: 'sw', id: 'host' }); } }, poke() { if (pokeT <= 0) pokeT = .0001; }, refresh() { shown = -1; },
      draw(dt) {
        if (state === 'title' || $('hud').classList.contains('hide')) return;
        const v0 = hotbar[sel] || 0; if (v0 !== shown) setItem(v0);
        if (swingT > 0) { swingT += dt / (wType === 'hammer' ? .42 : wType === 'dagger' ? .2 : .3); if (swingT >= 1) swingT = 0; }
        if (pokeT > 0) { pokeT += dt / .22; if (pokeT >= 1) pokeT = 0; }
        equip = Math.max(0, equip - dt * 4.5);
        const moving = state === 'play' && P.ground && !P.fly ? Math.min(1, Math.hypot(P.vx, P.vz) / 4.3) : 0; ph += dt * (6 + moving * 5) * (moving > .05 ? 1 : 0);
        const t = performance.now() / 1000, bx = Math.sin(ph) * .022 * moving, by = -Math.abs(Math.cos(ph)) * .024 * moving + Math.sin(t * 1.7) * .006;
        const sw = swingT > 0 ? Math.sin(Math.min(1, swingT) * Math.PI) : 0, pk = pokeT > 0 ? Math.sin(pokeT * Math.PI) : 0, wide = cam.aspect < 1 ? .62 : 1;
        rig.position.set(bx, by - equip * .7, 0); rig.rotation.set(0, 0, 0);
        const ranged = wType === 'bow' || wType === 'wand' || wType === 'laser';
        if (kind === 'weapon') {
          hand.set(.5 * wide, wType === 'bow' ? -.14 : -.38, -.86); item.position.copy(hand);
          if (wType === 'laser') { item.quaternion.setFromRotationMatrix(heldBasis); item.rotateX(sw * .25); item.position.set(.36 * wide, -.2 + sw * .03, -.74 + sw * .09); hand.set(item.position.x, item.position.y - .15, item.position.z + .05); }
          else if (ranged) { item.rotation.set(wType === 'bow' ? -.2 - sw * .25 : -.45 - sw * .3, .3, .3, 'YXZ'); item.position.z += sw * .12; item.position.y += sw * .04; }
          else if (wType === 'spear') { item.rotation.set(-.75 + sw * .1, .25, .35, 'YXZ'); item.position.z -= sw * .5; item.position.x -= sw * .12; }
          else { item.rotation.set(-.3 - sw * 1.2, .25 + sw * .5, .3 + sw * .35, 'YXZ'); item.position.x -= sw * .22; item.position.y -= sw * .12; item.position.z -= sw * .16; }
          if (wType !== 'laser') hand.copy(item.position);
        } else if (kind) {
          item.position.set(.5 * wide, -.22 - sw * .1 + pk * .03, -.85 - sw * .22 - pk * .2); item.rotation.set(.1 - sw * .9, kind === 'card' ? -.35 : .62, 0, 'YXZ'); if (kind === 'card') item.position.y += .05;
          hand.copy(item.position); hand.y -= kind === 'card' ? .2 : .18; hand.x += .04; hand.z += .04;
        } else { hand.set(.48 * wide, -.34 - sw * .05, -.86 - sw * .35 - pk * .25); item.position.copy(hand); }
        aim(armR, hand, v2.set(hand.x + .42, hand.y - .62, hand.z + .55)); armR.rotateY(-.5);
        const want = state !== 'play' && state !== 'cmd' ? 1 : 0; raise += (want - raise) * Math.min(1, dt * 9); const e = raise * raise * (3 - 2 * raise);
        {                       // the watch arm rests at the side, and comes up in front of you when you look at the watch
          handL.set((-.46 + e * .4) * wide, -.16 + e * .42, -.86 + e * .3); aim(armL, handL, v2.set(handL.x - .26 + e * .1, handL.y - .7, handL.z + .36 - e * .2)); armL.rotateY(.8);
        }
        rig.scale.x = wrist === 'right' ? -1 : 1; faceM.color.setHSL(.52, .9, .62 + Math.sin(t * 3) * .06);
        amb.intensity = ambL.intensity * .7 + .12; sun.intensity = sunL.intensity * .75;
        renderer.autoClear = false; renderer.clearDepth(); renderer.render(sc, cam); renderer.autoClear = true;
      }
    };
  })();

  /* ---------- the main loop ---------- */
  let last = performance.now(), animT = 0, orbit = 0;
  PL.frameNo = 0;
  function frame(now) {
    requestAnimationFrame(frame); padStep(Math.min(.1, (now - last) / 1000));
    let dt = Math.min(.1, (now - last) / 1000); last = now; PL.frameNo++;
    if (state === 'play') {
      let left = dt; while (left > 0) { const h = Math.min(left, 1 / 90); physics(h); left -= h; }
      worldPowers(dt); advStep(dt);
      target = raycast();
      if (held && (target || (held === 1 && wep())) && (!ctarget || (held === 1 && wep())) && (held === 1 || hotbar[sel] < MOB)) { repeat -= dt; if (repeat <= 0) { repeat = !surv || held === 2 ? .17 : wep() && wep().spec.mine ? .15 : wep() ? .3 : .4; if (held === 1) breakBlock(); else placeBlock(); target = raycast(); } }
      camera.position.set(P.x, P.y + 1.62 + rideUp(), P.z); camera.rotation.set(P.pitch, P.yaw, 0); if (cam) camStep(dt);
      if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - .5) * shake * .5; camera.position.y += (Math.random() - .5) * shake * .5; }
      $('mode').textContent = riding ? '🐎 Riding ' + riding.kind.name : climbing ? '🧗 Climbing' : P.fly ? '🕊️ Flying' : ''; if (touch) $('tDown').classList.toggle('hide', !P.fly);
    } else if (state === 'title') {              // slowly circle over the land behind the title
      orbit += dt * .12; const cx = P.x, cz = P.z;
      camera.position.set(cx + Math.cos(orbit) * 26, P.y + 16, cz + Math.sin(orbit) * 26); camera.lookAt(cx, P.y + 2, cz);
    }
    $('look').textContent = state === 'play' && ctarget ? ((ctarget.S.skills || {}).ride && !ctarget.rider && !riding ? '🐎 ' + ctarget.kind.name + (touch ? ' · tap to ride' : ' · right click to ride') : '🐾 ' + ctarget.kind.name) : '';
    pick.visible = state === 'play' && !!target && !ctarget; if (target) pick.position.set(target.x + .5, target.y + .5, target.z + .5);
    PL.updateChunks(P.x, P.z, state === 'title' ? 14 : 7);
    animT += dt; if (animT > .22) { animT = 0; PL.tickAnimation(); }
    stepRide();
    if (state === 'play' || state === 'title' || Net.online) { ambientFx(dt); stepParticles(dt); Mobs.update(dt, P, Net.online && others.size ? [...others.values()] : null); stepOthers(dt); }
    skyStep(state === 'play' || state === 'title' || Net.online ? dt : 0);
    bpStep(dt); markSeen();
    renderer.render(scene, camera);
    if (cam && state === 'play') { if (cam.snap) { cam.snap = false; camSave(); } } else fp.draw(dt);
  }

  /* ---------- start ---------- */
  hotbar = defaultHotbar();
  if (loadSaved()) { $('bPlay').textContent = '▶ Keep building'; if (madeOne) $('bForge').classList.remove('pulse'); }
  else { PL.newWorld((Math.random() * 2147483647) | 0, 2); findSpawn(); drawBar(); }
  hud();
  Mobs.hooks.scale = e => { PL.changed = true; if (Net.online && Net.isHost) Net.broadcast({ t: 'sc', nid: e.nid, s: +e.sc.toFixed(2) }); };
  Mobs.hooks.baby = e => { const b = spawnMob(e.kind.id, e.x + (Math.random() - .5), e.y + .1, e.z + (Math.random() - .5), e.yaw, .5); if (b && b.kind) { b.baby = true; hearts(b); tone(900, 1300, .2, 'triangle', .08); } };
  Mobs.hooks.dig = (e, x, y, z) => { const m = mats[PL.getBlock(x, y, z)]; if (!m || m.unbreakable || m.liquid) return; PL.setBlock(x, y, z, 0); burst(x, y, z, m.color, 8, 4); settleAbove(x, y + 1, z); if (Math.hypot(e.x - P.x, e.z - P.z) < 16) sfx.brk(); };
  Mobs.hooks.sing = e => { const d = Math.hypot(e.x - P.x, e.y - P.y, e.z - P.z); if (d > 22 || state !== 'play') return; const v = .12 * (1 - d / 22), base = U.clamp(520 / Math.sqrt(e.S.size * e.sc), 160, 1200), n = 3 + (e.nid % 3); for (let i = 0; i < n; i++) setTimeout(() => { const f = base * Math.pow(2, SCALE[(e.nid * 3 + i * 2 + (Math.random() * 2 | 0)) % 5] / 12); tone(f, f, .16, 'triangle', v); spawn(e.x, e.y + e.h + .2, e.z, (Math.random() - .5) * .6, .9, (Math.random() - .5) * .6, [.5, .9, 1], .9, 1); }, i * 170); };
  Mobs.hooks.puff = (e, kind) => {
    const rx = () => e.x + (Math.random() - .5) * e.r * 2, rz = () => e.z + (Math.random() - .5) * e.r * 2;
    if (kind === 'rainbow') spawn(rx(), e.y + .1 + Math.random() * e.h * .6, rz(), 0, .15, 0, U.hslRgb((e.t * .35) % 1, .9, .6).map(v => v / 255), 1.3, 1);
    else if (kind === 'heart') spawn(rx(), e.y + e.h, rz(), (Math.random() - .5) * .3, .7, (Math.random() - .5) * .3, [1, .35, .55], 1.1, 1);
    else if (kind === 'nom') { for (let i = 0; i < 4; i++) spawn(rx(), e.y + e.h * .6, rz(), (Math.random() - .5) * 1.5, 1.5, (Math.random() - .5) * 1.5, [.9, .7, .4], .5, 0); if (Math.hypot(e.x - P.x, e.z - P.z) < 14) tone(240, 180, .07, 'square', .04); }
    else if (kind === 'blink') { for (let i = 0; i < 14; i++) spawn(rx(), e.y + Math.random() * e.h, rz(), (Math.random() - .5) * 2, Math.random() * 2, (Math.random() - .5) * 2, [.7, .4, 1], .6, 1); }
    else if (kind === 'fire') { const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), d = e.r + .25; spawn(e.x + fx * d, e.y + e.h * .72, e.z + fz * d, fx * (3 + Math.random() * 2) + (Math.random() - .5), (Math.random() - .3) * 1.2, fz * (3 + Math.random() * 2) + (Math.random() - .5), [1, .3 + Math.random() * .6, .08], .35 + Math.random() * .3, 1); }
  };
  Mobs.hooks.spark = e => spawn(e.x + (Math.random() - .5) * e.r * 2, e.y + Math.random() * e.h, e.z + (Math.random() - .5) * e.r * 2, 0, .4, 0, [1, 1, .8], .8, 1);
  PL.game = { stash, openWorld, worldList, get world() { return world; }, bpCopy, bpTurn, bpLift, bpMove, get ghost() { return bpGhost; }, LEVELS, lvOpen, lvEnd, get lv() { return lv; }, shots, get brush() { return brush; }, setBrush, WB, CB, cbSet, cbShape, camOpen, camClose, get cam() { return cam; }, get seen() { return seen; }, addKitBp, kitWeapon, get bps() { return bps; }, get site() { return site; }, get bpHold() { return bpHold; }, bpTake, bpBuildAll, bpCancel, get look() { return getLook(); }, get pinfo() { return pinfo; }, say, addGear, get surv() { return surv; }, get hp() { return hp; }, get sparks() { return sparks; }, get inv() { return inv; }, get gear() { return gear; }, runCommand, freshWorld, hurtMob, damage, pad, key(k, on) { keys[k] = on; }, getOn, getOff, get riding() { return riding; }, P, Mobs, others, get guest() { return guest; }, get time() { return time; }, play, openPanel, toast, save, breakBlock, placeBlock, explode, get target() { return target; }, get hotbar() { return hotbar; }, setSel(i) { sel = i; drawBar(); }, setTime(t) { time = t; } };
  requestAnimationFrame(frame);
})();
