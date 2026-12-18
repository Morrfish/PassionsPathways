/* Promptlands: the game. Player, building, the Forge screen, particles, sound and saving. */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util, mats = PL.mats, SOLID = PL.SOLID, B = PL.B, Mobs = PL.Mobs, MOB = 10000;   // hotbar numbers from MOB up are creatures
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'promptlands.v1';
  const NOLOCK = /[?&]nolock/.test(location.search);       // for testing without a captured mouse

  /* ---------- three.js setup ---------- */
  const canvas = $('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, .08, 400);
  camera.rotation.order = 'YXZ';
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  PL.setupBuiltins();
  PL.initRender(scene);
  const ambL = new THREE.AmbientLight(0xffffff, .7), sunL = new THREE.DirectionalLight(0xffffff, .6); sunL.position.set(.4, 1, .6); scene.add(ambL, sunL);   // light for the creatures
  Mobs.init(scene);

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
        else spawn(x, y - .2, z, (Math.random() - .5) * .15, .9 + Math.random() * .5, (Math.random() - .5) * .15, U.mix(m.color, [1, 1, 1], .7), .8 + Math.random() * .6, 3);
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
  const P = { x: 8.5, y: 40, z: 8.5, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: -.15, ground: false, fly: false };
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
  function snapshot() {
    return { v: 1, seed: PL.seed, edits: PL.exportEdits(), mats: customs().map(m => ({ id: m.id, name: m.name, prompt: m.prompt, variant: m.variant, spec: m.spec })), nextId: mats.length, player: [P.x, P.y, P.z, P.yaw, P.pitch, P.fly ? 1 : 0], hotbar, sel, time, view: PL.viewDist, mobs: Mobs.exportAll() };
  }
  function save() {
    if (guest || (state === 'title' && !hasSave)) return;       // a guest never saves a friend's world over their own
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); PL.changed = false; }
    catch (e) { toast('This world is too big to save in the browser. Use ☰ and "Save to a file" instead.'); }
  }
  function restore(s) {
    for (let i = mats.length - 1; i >= PL.firstCustomId; i--) { mats.pop(); PL.OPAQUE[i] = 0; SOLID[i] = 0; }
    (s.mats || []).forEach(d => { while (mats.length < d.id) mats.push(null); PL.addMaterial(d); });
    while (mats.length < (s.nextId || 0)) mats.push(null);      // never reuse the number of a deleted block
    PL.newWorld(s.seed); PL.importEdits(s.edits || {}); Mobs.importAll(s.mobs);
    const p = s.player; if (p) { P.x = p[0]; P.y = p[1]; P.z = p[2]; P.yaw = p[3]; P.pitch = p[4]; P.fly = !!p[5]; P.vx = P.vy = P.vz = 0; } else findSpawn();
    hotbar = (s.hotbar || defaultHotbar()).map(id => (id >= MOB ? Mobs.kinds[id - MOB] : mats[id]) ? id : 0); sel = s.sel || 0; time = s.time == null ? .3 : s.time;
    PL.viewDist = U.clamp(s.view || 5, 3, 8); madeOne = customs().length > 0;
    drawBar();
  }
  function freshWorld(keepMats) {
    const keep = keepMats ? snapshot().mats : [], next = mats.length, mobs = Mobs.exportAll(); mobs.ents = [];
    restore({ seed: (Math.random() * 2147483647) | 0, mats: keep, nextId: keepMats ? next : 0, view: PL.viewDist, mobs: keepMats ? mobs : null });
    hotbar = defaultHotbar(); customs().slice(-3).forEach((m, i) => { hotbar[8 - i] = m.id; }); Mobs.kinds.filter(Boolean).slice(-2).forEach((k, i) => { hotbar[5 - i] = MOB + k.id; }); drawBar();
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
      const v = hotbar[i]; if (v >= MOB && Mobs.kinds[v - MOB]) d.appendChild(copyCanvas(Mobs.kinds[v - MOB].icon)); else if (v && mats[v]) d.appendChild(PL.iconFor(v, 40));
      d.onclick = () => { sel = i; drawBar(); };
      bar.appendChild(d);
    }
    const hv = hotbar[sel], m = hv >= MOB ? Mobs.kinds[hv - MOB] : mats[hv], h = $('held'); h.textContent = m ? (hv >= MOB ? '🐾 ' : '') + m.name : 'Empty hand'; h.style.opacity = 1; clearTimeout(heldT); heldT = setTimeout(() => { h.style.opacity = 0; }, 2200);
  }
  function show(id) { ['title', 'forge', 'bag', 'pause', 'room'].forEach(s => $(s).classList.toggle('hide', s !== id)); }
  let touch = false;                                     // true once the player touches the screen: tablet controls
  function lock() { if (NOLOCK || touch) return; const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { }); }
  function play() { state = 'play'; show(null); $('hud').classList.remove('hide'); lock(); audio(); for (const k in keys) keys[k] = false; }
  function openPanel(id) {
    if (state === 'title') return;
    state = id; show(id); if (document.pointerLockElement) document.exitPointerLock();
    for (const k in keys) keys[k] = false;
    if (id === 'forge') openForge(); else { editId = 0; } if (id === 'bag') drawBag(); if (id === 'pause') { $('view').value = PL.viewDist; save(); }
  }
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !NOLOCK && !touch) openPanel('pause'); });
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = play; });

  /* ---------- the Forge screen: blocks and creatures ---------- */
  let cur = null, variant = 0, pvFrame = 0, nameEdited = false, mode = 'block', editId = 0;
  function drawFace(cv, spec, face, frame) { cv.getContext('2d').putImageData(new ImageData(PL.renderTile(spec, face, frame), 16, 16), 0, 0); }
  function drawPreview() {
    if (!cur || mode !== 'block') return;
    const spec = cur.spec, fr = spec.props.animated ? pvFrame % 4 : 0;
    drawFace($('pvTop'), spec, 'top', fr); drawFace($('pvSide'), spec, 'side', fr);
    const g = $('pv').getContext('2d'), s = 170, h = s / 2, q = s / 4; g.imageSmoothingEnabled = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s, s);
    if (spec.props.glow) { const c = spec.glowColor || spec.c1, gr = g.createRadialGradient(h, h, 20, h, h, 85); gr.addColorStop(0, 'rgba(' + c.join(',') + ',.55)'); gr.addColorStop(1, 'rgba(' + c.join(',') + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, s, s); }
    const k = .84, o = s * (1 - k) / 2;
    const face = (cv, a, b, c, d, e, f, dark) => { g.setTransform(a * k, b * k, c * k, d * k, e * k + o, f * k + o); g.drawImage(cv, 0, 0); if (dark) { g.fillStyle = 'rgba(0,0,0,' + dark + ')'; g.fillRect(0, 0, 16, 16); } };
    face($('pvTop'), h / 16, q / 16, -h / 16, q / 16, h, 0, 0);
    face($('pvSide'), h / 16, q / 16, 0, h / 16, 0, q, spec.props.glow ? 0 : .16);
    face($('pvSide'), h / 16, -q / 16, 0, h / 16, h, h, spec.props.glow ? 0 : .36);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function refreshForge() {
    const text = $('prompt').value, isBlock = mode === 'block';
    cur = isBlock ? PL.parsePrompt(text, variant) : PL.parseCreature(text, variant);
    if (isBlock && paint) { cur.spec.paint = { top: PL.encodePaint(paint.top), side: PL.encodePaint(paint.side), bottom: PL.encodePaint(paint.bottom) }; delete cur.spec.props.animated; }
    if (!nameEdited) $('mname').value = text.trim() ? cur.name : '';
    const used = $('used'); used.innerHTML = '';
    if (!text.trim()) used.innerHTML = '<span class="chip new">Start typing and watch your ' + (isBlock ? 'block' : 'creature') + ' change</span>';
    cur.understood.forEach(u => { const c = document.createElement('span'); c.className = 'chip ' + u.what; c.textContent = u.word + ' · ' + u.what; used.appendChild(c); });
    if (!isBlock && cur.mystery && text.trim()) { const c = document.createElement('span'); c.className = 'chip new'; c.textContent = 'no animal I know, so I invented a body. Try adding one, like dog or dragon'; used.appendChild(c); }
    else if (cur.unknown.length) { const c = document.createElement('span'); c.className = 'chip new'; c.textContent = 'new to me: ' + cur.unknown.slice(0, 5).join(', ') + ' (used to make it one of a kind)'; used.appendChild(c); }
    const pw = $('powers'); pw.innerHTML = '';
    if (isBlock) {
      const ps = Object.keys(cur.spec.props);
      ps.forEach(p => { const info = PL.PROP_INFO[p]; if (!info) return; const li = document.createElement('li'); li.textContent = info.icon + ' ' + info.text; pw.appendChild(li); });
      if (!ps.length) pw.innerHTML = '<li class="none">A plain building block. Add a power word like <b>glowing</b> or <b>bouncy</b> to make it do something.</li>';
      if (paint) { const li = document.createElement('li'); li.textContent = '🎨 Painted by hand'; pw.appendChild(li); }
    } else cur.traits.forEach(t => { if (!t) return; const li = document.createElement('li'); li.textContent = t[0] + ' ' + t[1]; pw.appendChild(li); });
    $('bAdd').disabled = !text.trim();
    drawPreview();
  }
  function setPrompt(t) { $('prompt').value = t; variant = 0; nameEdited = false; if (paint) { paint = null; showPainter(false); } refreshForge(); sfx.click(); }
  function addWord(w) { const p = $('prompt'); p.value = (p.value.trim() + ' ' + w).trim().slice(0, 120); variant = 0; refreshForge(); p.focus(); sfx.click(); }
  function setMode(m) {
    mode = m; const isBlock = m === 'block';
    $('tabBlock').classList.toggle('on', isBlock); $('tabCreature').classList.toggle('on', !isBlock);
    $('pv').classList.toggle('hide', !isBlock); $('pvFaces').classList.toggle('hide', !isBlock); $('cpv').classList.toggle('hide', isBlock); $('bPaint').classList.toggle('hide', !isBlock);
    $('prompt').placeholder = isBlock ? 'glowing purple crystal that bounces' : 'friendly purple dragon with wings';
    $('mname').placeholder = isBlock ? 'Name your block' : 'Name your creature';
    $('forgeSub').textContent = isBlock ? 'Describe a block. The words you choose decide how it looks and what it does.' : 'Describe a creature. The words you choose decide its body, its skin and how it acts.';
    $('bAdd').textContent = editId ? '💾 Save changes' : isBlock ? '✅ Add to my blocks' : '✅ Bring it to life';
    const ideas = $('ideas'); ideas.innerHTML = '';
    const list = isBlock ? PL.IDEAS : PL.CREATURE_IDEAS;
    const dice = document.createElement('button'); dice.className = 'chip'; dice.textContent = '🎲 Surprise me'; dice.onclick = () => setPrompt(list[Math.floor(Math.random() * list.length)]); ideas.appendChild(dice);
    list.slice(0, 4).forEach(t => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = t; b.onclick = () => setPrompt(t); ideas.appendChild(b); });
    const hints = $('hints'), H = isBlock ? PL.HINTS : PL.CREATURE_HINTS; hints.innerHTML = '';
    for (const group in H) { const row = document.createElement('div'); row.className = 'chips'; row.innerHTML = '<span>' + group + ':</span>'; H[group].forEach(w => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = '+ ' + w; b.onclick = () => addWord(w); row.appendChild(b); }); hints.appendChild(row); }
    showPainter(false); variant = 0; refreshForge();
  }
  function openForge(preset) {
    variant = 0; nameEdited = false; paint = null; editId = 0;
    if (preset) {          // changing a block that already exists
      editId = preset.id; $('prompt').value = preset.prompt; variant = preset.variant; $('mname').value = preset.name; nameEdited = true;
      if (preset.spec.paint) paint = { top: PL.decodePaint(preset.spec.paint.top), side: PL.decodePaint(preset.spec.paint.side), bottom: PL.decodePaint(preset.spec.paint.bottom) };
      const v = variant; setMode('block'); variant = v; refreshForge();
    } else setMode(mode);
    setTimeout(() => $('prompt').focus(), 30);
  }

  /* ---------- painting a block by hand ---------- */
  let paint = null, pFace = 'all', pTool = 'draw', pColor = [240, 80, 80], pUndo = [], pDown = false;
  const SWATCHES = ['#1b1b20', '#5f6b7a', '#c2c8d0', '#f2f2f2', '#7a1f2b', '#d83a34', '#f08a24', '#f4d03f', '#a4de02', '#4caf50', '#1f8a8a', '#22c9d6', '#3a78e0', '#1c2f6b', '#8e44c9', '#f277b4', '#8b5a2b', '#dcc9a3'];
  const shownFace = () => pFace === 'all' ? 'side' : pFace;
  function drawPainter() {
    const g = $('paintCv').getContext('2d'), px = paint[shownFace()];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const i = (x + y * 16) * 4;
      g.fillStyle = (x + y) % 2 ? '#3a3670' : '#2b2760'; g.fillRect(x * 16, y * 16, 16, 16);
      if (px[i + 3] > 0) { g.fillStyle = 'rgba(' + px[i] + ',' + px[i + 1] + ',' + px[i + 2] + ',' + (px[i + 3] / 255) + ')'; g.fillRect(x * 16, y * 16, 16, 16); }
    }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 16; i++) { g.moveTo(i * 16 + .5, 0); g.lineTo(i * 16 + .5, 256); g.moveTo(0, i * 16 + .5); g.lineTo(256, i * 16 + .5); } g.stroke();
  }
  function showPainter(on) {
    if (on && !paint) { paint = {}; ['top', 'side', 'bottom'].forEach(f => { paint[f] = PL.renderTile(cur.spec, f, 0); }); pUndo = []; }
    $('painter').classList.toggle('hide', !on); $('assist').classList.toggle('hide', on);
    $('bPaint').textContent = on ? '✔ Done painting' : paint ? '🎨 Keep painting' : '🎨 Paint it yourself';
    if (on) { drawPainter(); refreshForge(); }
  }
  function paintAt(ev, first) {
    const r = $('paintCv').getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * 16), y = Math.floor((ev.clientY - r.top) / r.height * 16);
    if (x < 0 || y < 0 || x > 15 || y > 15) return;
    const i = (x + y * 16) * 4, faces = pFace === 'all' ? ['top', 'side', 'bottom'] : [pFace];
    if (pTool === 'pick') { const px = paint[shownFace()]; if (px[i + 3] > 0) { pColor = [px[i], px[i + 1], px[i + 2]]; syncColor(); } setTool('draw'); return; }
    if (first) { pUndo.push({ top: paint.top.slice(), side: paint.side.slice(), bottom: paint.bottom.slice() }); if (pUndo.length > 30) pUndo.shift(); }
    faces.forEach(f => {
      const px = paint[f];
      if (pTool === 'fill') {
        if (!first) return; const t = [px[i], px[i + 1], px[i + 2], px[i + 3]], stack = [[x, y]], seen = new Uint8Array(256);
        while (stack.length) { const [cx, cy] = stack.pop(); if (cx < 0 || cy < 0 || cx > 15 || cy > 15 || seen[cx + cy * 16]) continue; const k = (cx + cy * 16) * 4; if (px[k] !== t[0] || px[k + 1] !== t[1] || px[k + 2] !== t[2] || px[k + 3] !== t[3]) continue; seen[cx + cy * 16] = 1; px[k] = pColor[0]; px[k + 1] = pColor[1]; px[k + 2] = pColor[2]; px[k + 3] = 255; stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]); }
      } else if (pTool === 'erase') px[i + 3] = 0;
      else { px[i] = pColor[0]; px[i + 1] = pColor[1]; px[i + 2] = pColor[2]; px[i + 3] = 255; }
    });
    drawPainter(); refreshForge();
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
    $('pReset').onclick = () => { paint = null; showPainter(false); refreshForge(); showPainter(true); };
    $('bPaint').onclick = () => showPainter($('painter').classList.contains('hide'));
    syncColor(); setTool('draw');
  })();

  (function buildForge() {
    $('tabBlock').onclick = () => { if (!editId) { setMode('block'); sfx.click(); } };
    $('tabCreature').onclick = () => { if (!editId) { paint = null; setMode('creature'); sfx.click(); } };
    $('prompt').addEventListener('input', () => { variant = 0; refreshForge(); });
    $('prompt').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('bAdd').click(); } });
    $('mname').addEventListener('input', () => { nameEdited = true; });
    $('bAgain').onclick = () => { variant++; refreshForge(); sfx.click(); };
    $('bAdd').onclick = () => {
      if (!cur || !$('prompt').value.trim()) return;
      const name = ($('mname').value.trim() || cur.name).slice(0, 28), prompt = $('prompt').value.trim();
      if (mode === 'creature') {
        if (Mobs.kinds.filter(Boolean).length >= 60) { toast('You have a lot of creatures! Delete one in My Blocks first.'); return; }
        if (guest) { Net.send({ t: 'newkind', def: { name, prompt, variant, spec: cur.spec } }); $('prompt').value = ''; play(); toast('Sending your creature to the world…', 2); return; }
        const k = Mobs.addKind({ name, prompt, variant, spec: cur.spec }); if (Net.online) Net.broadcast({ t: 'kind', def: defOf(k) });
        hotbar[sel] = MOB + k.id; drawBar(); $('prompt').value = ''; sfx.forge(); save(); play();
        toast('New creature: ' + name + (touch ? '! Tap the ground to bring one to life.' : '! Right click the ground to bring one to life.'), 5); return;
      }
      if (guest && !editId) { Net.send({ t: 'newmat', def: { name, prompt, variant, spec: cur.spec } }); paint = null; $('prompt').value = ''; play(); toast('Sending your block to the world…', 2); return; }
      const m = PL.addMaterial({ id: editId || undefined, name, prompt, variant, spec: cur.spec });
      if (m && Net.online) out(guest ? { t: 'editmat', def: defOf(m) } : { t: 'mat', def: defOf(m), edit: editId ? 1 : 0 });
      if (!m) { toast('Your block shelf is full! Delete a block you made in My Blocks first.'); return; }
      if (editId) PL.chunks.forEach(c => { c.dirty = true; c.scanDirty = true; }); else hotbar[sel] = m.id;
      const was = editId; editId = 0; paint = null;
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
    const cell = (icon, name, info, pickFn, delFn, editFn) => {
      const c = document.createElement('button'); c.className = 'cell'; c.appendChild(icon);
      const s = document.createElement('span'); s.textContent = name; c.appendChild(s);
      c.onmouseenter = () => { $('bagInfo').textContent = info; };
      c.onclick = () => { pickFn(); drawBar(); sfx.click(); play(); };
      if (delFn) { const d = document.createElement('span'); d.className = 'del'; d.textContent = '✕'; d.title = 'Delete'; d.onclick = e => { e.stopPropagation(); delFn(); }; c.appendChild(d); }
      if (editFn) { const d = document.createElement('span'); d.className = 'edit'; d.textContent = '✏️'; d.title = 'Change or paint this block'; d.onclick = e => { e.stopPropagation(); editFn(); }; c.appendChild(d); }
      grid.appendChild(c);
    };
    Mobs.kinds.filter(Boolean).reverse().forEach(k => cell(k.icon.cloneNode ? copyCanvas(k.icon) : k.icon, '🐾 ' + k.name, k.name + ' · a creature made from "' + k.prompt + '"', () => { hotbar[sel] = MOB + k.id; },
      () => { if (guest) { toast('Only the friend who opened this world can delete things.'); return; } if (confirm('Delete "' + k.name + '"? Every one of these in your world will disappear.')) { if (Net.online) Net.broadcast({ t: 'delkind', id: k.id }); Mobs.removeKind(k.id); hotbar = hotbar.map(h => h === MOB + k.id ? 0 : h); drawBar(); save(); drawBag(); } }));
    customs().reverse().concat(mats.filter(m => m && m.builtin && !m.unbreakable)).forEach(m => {
      const ps = Object.keys(m.props).map(p => PL.PROP_INFO[p] ? PL.PROP_INFO[p].icon : '').join(' ');
      cell(PL.iconFor(m.id, 48), m.name, m.name + (m.builtin ? ' (starter block)' : ' · made from "' + m.prompt + '"') + (ps ? '  ' + ps : ''), () => { hotbar[sel] = m.id; },
        m.builtin ? null : () => { if (guest) { toast('Only the friend who opened this world can delete things.'); return; } if (confirm('Delete "' + m.name + '"? Every one of these in your world will disappear.')) { if (Net.online) Net.broadcast({ t: 'delmat', id: m.id }); removeMaterial(m.id); drawBag(); } },
        m.builtin ? null : () => { state = 'forge'; show('forge'); openForge(m); });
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

  /* ---------- pause menu ---------- */
  $('bResume').onclick = play;
  $('view').oninput = e => { PL.viewDist = +e.target.value; };
  const busy = () => { if (Net.online) { toast(guest ? 'Leave your friend\'s world first (☰, then Build with friends).' : 'Close your room first (Build with friends).', 4); play(); return true; } return false; };
  $('bReset').onclick = () => { if (busy()) return; if (confirm('Start a brand new world? Your current world will be replaced. The blocks you invented come with you.')) { freshWorld(true); play(); toast('A new world! Press F to forge a new block or creature.'); } };
  $('bSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot())], { type: 'application/json' })); a.download = 'my-promptlands-world.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('bLoad').onclick = () => { if (!busy()) $('file').click(); };
  $('file').onchange = e => {
    const f = e.target.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try { const s = JSON.parse(r.result); if (!s || s.v !== 1 || typeof s.seed !== 'number') throw 0; restore(s); hasSave = true; save(); play(); toast('World opened!'); } catch (err) { alert('That file is not a Promptlands world.'); } };
    r.readAsText(f); e.target.value = '';
  };
  $('bForge').onclick = () => openPanel('forge'); $('bBag').onclick = () => openPanel('bag'); $('bMenu').onclick = () => openPanel('pause'); $('bagForge').onclick = () => openPanel('forge');
  $('bPlay').onclick = () => { if (!hasSave) { hasSave = true; save(); } play(); if (!madeOne) toast(touch ? 'Welcome! Tap ✨ Forge to invent your first block or creature.' : 'Welcome! Press F to open the Forge and invent your first block or creature.', 6); };
  $('bNew').onclick = () => { if (confirm('Start a brand new world? Your saved world will be replaced. The blocks you invented come with you.')) { freshWorld(true); play(); } };

  /* ---------- looking at blocks ---------- */
  let target = null, ctarget = null;
  function raycast(dir) {             // dir: where a finger tapped; without it, the middle of the screen
    const cp = Math.cos(P.pitch), dx = dir ? dir.x || 1e-9 : -Math.sin(P.yaw) * cp, dy = dir ? dir.y || 1e-9 : Math.sin(P.pitch), dz = dir ? dir.z || 1e-9 : -Math.cos(P.yaw) * cp;
    const ox = P.x, oy = P.y + 1.62, oz = P.z;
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
      if (t > 6.5) break; tt = t;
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
    if (d < 7) { const f = (7 - d) * 2.4 / (d + .1); P.vx += ddx * f; P.vy += ddy * f + 4; P.vz += ddz * f; }
  }
  function breakBlock() {
    if (ctarget) { const e = ctarget; burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 14, 4); tone(500, 200, .18, 'sine', .1); removeMob(e); ctarget = null; toast(e.kind.name + ' went home.', 2.5); return; }
    if (!target) return; const m = mats[target.id];
    if (m.unbreakable) { toast('Bedrock is the bottom of the world. It will not break.'); return; }
    PL.setBlock(target.x, target.y, target.z, 0); burst(target.x, target.y, target.z, m.color, 10, 5); sfx.brk();
    if (m.props.explosive) explode(target.x, target.y, target.z);
    settleAbove(target.x, target.y + 1, target.z);
  }
  function placeBlock() {
    if (ctarget) { const e = ctarget; hearts(e); out({ t: 'pet', nid: e.nid }); const f = U.clamp(700 / e.S.size, 180, 1600); tone(f, f * 1.5, .14, 'triangle', .12); setTimeout(() => tone(f * 1.3, f * 1.8, .14, 'triangle', .1), 130); return; }
    if (!target) return;
    if (hotbar[sel] >= MOB) {
      const k = Mobs.kinds[hotbar[sel] - MOB]; if (!k) return;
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
    PL.setBlock(x, y, z, id); sfx.place(m); settle(x, y, z);
  }
  function copyBlock() { if (ctarget) { const v = MOB + ctarget.kind.id, i = hotbar.indexOf(v); if (i >= 0) sel = i; else hotbar[sel] = v; drawBar(); return; } if (!target) return; const i = hotbar.indexOf(target.id); if (i >= 0) sel = i; else hotbar[sel] = target.id; drawBar(); }

  /* ---------- controls ---------- */
  let repeat = 0, held = 0;       // held: 1 = breaking, 2 = placing
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) { if (e.key === 'Escape') { if (state === 'room') $('rBack').click(); else play(); } return; }
    const k = e.code;
    if (state === 'play') {
      if (k === 'Tab' || k === 'Space') e.preventDefault();
      if (e.repeat) return;
      keys[k] = true;
      if (k.startsWith('Digit')) { const n = +k.slice(5); if (n >= 1 && n <= 9) { sel = n - 1; drawBar(); } }
      else if (k === 'KeyF') { e.preventDefault(); openPanel('forge'); }
      else if (k === 'KeyE') openPanel('bag');
      else if (k === 'KeyG') { P.fly = !P.fly; P.vy = 0; toggleFly(); }
      else if (k === 'KeyT') flipTime();
      else if (k === 'KeyH') $('help').classList.toggle('hide');
      else if (k === 'KeyC') copyBlock();
      else if (k === 'KeyZ') { breakBlock(); held = 1; repeat = .28; }
      else if (k === 'KeyX') { placeBlock(); held = 2; repeat = .28; }
      else if (k === 'KeyP' || (k === 'Escape' && NOLOCK)) openPanel('pause');
    } else if (k === 'Escape' || (k === 'KeyE' && state === 'bag')) { if (state === 'room') $('rBack').click(); else if (state !== 'title') play(); }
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
    hold('tFly', () => { P.fly = !P.fly; P.vy = 0; toggleFly(); }, () => { });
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
  function groundMat() {       // what are we standing on?
    const y = Math.floor(P.y - .06);
    let id = PL.getBlock(Math.floor(P.x), y, Math.floor(P.z));
    if (!SOLID[id]) for (const o of [[.29, .29], [-.29, .29], [.29, -.29], [-.29, -.29]]) { id = PL.getBlock(Math.floor(P.x + o[0]), y, Math.floor(P.z + o[1])); if (SOLID[id]) break; }
    return SOLID[id] ? mats[id] : null;
  }
  function physics(dt) {
    const fw = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, st = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
    const run = keys.ShiftLeft || keys.ShiftRight, jump = keys.Space;
    const body = mats[PL.getBlock(Math.floor(P.x), Math.floor(P.y + .5), Math.floor(P.z))], inLiq = body && body.liquid ? body : null;
    const g = P.ground ? groundMat() : null, gp = g ? g.props : {};
    let speed = P.fly ? 11 : run ? 7 : 4.6;
    if (!P.fly) { if (gp.speedy) speed *= 2.3; if (gp.sticky) speed *= .38; if (inLiq) speed *= inLiq.props.sticky ? .3 : .6; }
    let wx = -Math.sin(P.yaw) * fw + Math.cos(P.yaw) * st, wz = -Math.cos(P.yaw) * fw - Math.sin(P.yaw) * st;
    const len = Math.hypot(wx, wz), push = Math.min(1, Math.hypot(fw, st)); if (len > 0) { wx *= speed * push / len; wz *= speed * push / len; }
    const grip = P.fly ? 10 : !P.ground ? (inLiq ? 6 : 2.6) : gp.slippery ? .9 : 14, k = Math.min(1, grip * dt);
    P.vx += (wx - P.vx) * k; P.vz += (wz - P.vz) * k;
    if (P.fly) { P.vy += (((jump ? 1 : 0) - (run ? 1 : 0)) * 9 - P.vy) * Math.min(1, 10 * dt); }
    else if (inLiq) { P.vy -= 7 * dt; if (jump) P.vy += 22 * dt; P.vy = U.clamp(P.vy, -3, 4); }
    else {
      P.vy -= 27 * dt; if (P.vy < -50) P.vy = -50;
      if (jump && P.ground) { P.vy = gp.bouncy ? 14 : gp.sticky ? 5.6 : 8.6; P.ground = false; if (gp.bouncy) sfx.bounce(); }
    }
    // move one direction at a time and stop at walls
    P.x += P.vx * dt; if (boxHits(P.x, P.y, P.z)) { P.x = P.vx > 0 ? Math.floor(P.x + .3) - .3001 : Math.floor(P.x - .3) + 1.3001; P.vx = 0; }
    P.z += P.vz * dt; if (boxHits(P.x, P.y, P.z)) { P.z = P.vz > 0 ? Math.floor(P.z + .3) - .3001 : Math.floor(P.z - .3) + 1.3001; P.vz = 0; }
    const vy = P.vy; P.y += vy * dt; P.ground = false;
    if (boxHits(P.x, P.y, P.z)) {
      if (vy <= 0) {
        P.y = Math.floor(P.y) + 1; P.ground = true; P.vy = 0;
        const m = groundMat();
        if (m && m.props.bouncy && vy < -4 && !run && !P.fly) { P.vy = Math.min(26, -vy * .9 + (jump ? 3 : 0)); P.ground = false; sfx.bounce(); }
      } else { P.y = Math.floor(P.y + 1.8) - 1.8001; P.vy = 0; }
    }
    if (P.y < -20) { findSpawn(); P.vy = 0; }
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
  PL.setBlock = function (x, y, z, id) { const ok = rawSet(x, y, z, id); if (ok && Net.online && !remote) outBlocks.push(x, y, z, id); return ok; };
  const out = msg => { if (!Net.online) return; if (Net.isHost) Net.broadcast(msg); else Net.send(msg); };
  const defOf = m => ({ id: m.id, name: m.name, prompt: m.prompt, variant: m.variant, spec: m.spec });
  const cleanDef = d => ({ id: d.id | 0, name: String(d.name || 'Block').slice(0, 28), prompt: String(d.prompt || '').slice(0, 120), variant: d.variant | 0, spec: d.spec });
  const dirtyAll = () => PL.chunks.forEach(c => { c.dirty = true; c.scanDirty = true; });
  const byNid = nid => Mobs.list.find(e => e.nid === nid);
  function flipTime() { if (guest) Net.send({ t: 'tt' }); else timeTarget = (time > .1 && time < .6) ? .8 : .3; }
  function spawnMob(kid, x, y, z, yaw) {
    if (guest) { Net.send({ t: 'spawn', d: [kid, x, y, z, yaw] }); return true; }
    const e = Mobs.spawn(kid, x, y, z, yaw); if (e && Net.online) Net.broadcast({ t: 'ms', d: [e.nid, kid, x, y, z, yaw] }); return e;
  }
  function removeMob(e) { if (guest) Net.send({ t: 'mr', nid: e.nid }); else { Mobs.remove(e); if (Net.online) Net.broadcast({ t: 'mr', nid: e.nid }); } }
  function hearts(e) { e.happy = 1.2; for (let i = 0; i < 6; i++) spawn(e.x + (Math.random() - .5) * .6, e.y + e.h + Math.random() * .3, e.z + (Math.random() - .5) * .6, (Math.random() - .5) * .4, .8 + Math.random() * .5, (Math.random() - .5) * .4, [1, .35, .55], 1, 1); }

  /* the other players: a simple blocky person with their name above */
  function makeAvatar(id, name) {
    const g = new THREE.Group(), hue = (U.hashStr(id + name) % 360) / 360, L = c => new THREE.MeshLambertMaterial({ color: c });
    const shirt = L(new THREE.Color().setHSL(hue, .65, .5)), pants = L(new THREE.Color().setHSL((hue + .5) % 1, .35, .3)), skin = L(0xe8b890), dark = new THREE.MeshBasicMaterial({ color: 0x15151c });
    const box = (p, w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
    const piv = (x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); g.add(p); return p; };
    box(g, .5, .65, .26, shirt, 0, 1.03, 0);
    const legs = [-1, 1].map(s => { const p = piv(s * .13, .7, 0); box(p, .23, .7, .24, pants, 0, -.35, 0); return p; });
    const arms = [-1, 1].map(s => { const p = piv(s * .34, 1.32, 0); box(p, .17, .62, .2, shirt, 0, -.27, 0); box(p, .17, .12, .2, skin, 0, -.62, 0); return p; });
    const head = piv(0, 1.36, 0); box(head, .42, .42, .42, skin, 0, .21, 0); box(head, .44, .14, .44, pants, 0, .37, 0);
    [-1, 1].forEach(s => box(head, .08, .08, .03, dark, s * .1, .22, -.215));
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
    c.font = '800 34px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = Math.min(250, c.measureText(name).width + 30);
    c.fillStyle = 'rgba(18,14,50,.75)'; c.beginPath(); c.roundRect ? c.roundRect(128 - w / 2, 8, w, 48, 22) : c.rect(128 - w / 2, 8, w, 48); c.fill(); c.fillStyle = '#fff'; c.fillText(name, 128, 34);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true })); tag.scale.set(1.5, .375, 1); tag.position.y = 2.2; tag.renderOrder = 5; g.add(tag);
    scene.add(g);
    return { id, name, g, legs, arms, head, x: 0, y: -99, z: 0, yaw: 0, pitch: 0, tx: 0, ty: -99, tz: 0, tyaw: 0, tpitch: 0, walk: 0 };
  }
  function setOther(id, name, d) {
    let o = others.get(id);
    if (!o || o.name !== name) { if (o) dropOther(id); o = makeAvatar(id, name); o.x = d[0]; o.y = d[1]; o.z = d[2]; others.set(id, o); badge(); }
    o.tx = +d[0] || 0; o.ty = +d[1] || 0; o.tz = +d[2] || 0; o.tyaw = +d[3] || 0; o.tpitch = +d[4] || 0;
  }
  function dropOther(id) { const o = others.get(id); if (!o) return; scene.remove(o.g); o.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); others.delete(id); badge(); }
  function stepOthers(dt) {
    const k = Math.min(1, 12 * dt);
    others.forEach(o => {
      const px = o.x, pz = o.z; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k;
      let d = o.tyaw - o.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; o.yaw += d * k; o.pitch += (o.tpitch - o.pitch) * k;
      const sp = Math.hypot(o.x - px, o.z - pz) / Math.max(dt, .001); o.walk += dt * Math.min(sp, 8) * 2.2; const sw = Math.sin(o.walk) * Math.min(1, sp / 3) * .8;
      o.g.position.set(o.x, o.y, o.z); o.g.rotation.y = o.yaw; o.head.rotation.x = -o.pitch * .8;
      o.legs[0].rotation.x = sw; o.legs[1].rotation.x = -sw; o.arms[0].rotation.x = -sw; o.arms[1].rotation.x = sw;
    });
  }
  function badge() {
    const b = $('netBadge'); b.textContent = Net.online ? '👥 ' + (guest ? hostName + "'s world" : 'Code ' + Net.code) + ' · ' + (others.size + 1) + (others.size ? ' builders' : ' builder') : '';
    if (state === 'room') drawRoom();
  }
  function worldPacket() {
    const s = snapshot(); delete s.player; delete s.hotbar; s.mobs.ents = [];
    s.ents = Mobs.list.map(e => [e.nid, e.kind.id, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(2)]); s.spawn = [P.x, P.y, P.z]; s.host = myName;
    return s;
  }
  function enterWorld(s) {                    // a guest steps into the host's world
    guest = true; hostName = cleanName(s.host);
    restore({ v: 1, seed: s.seed, edits: s.edits, mats: s.mats, nextId: s.nextId, mobs: s.mobs, time: s.time, view: PL.viewDist });
    Mobs.puppet = true; (s.ents || []).forEach(a => Mobs.spawn(a[1], a[2], a[3], a[4], a[5], a[0]));
    P.x = s.spawn[0] + 1.2; P.y = s.spawn[1] + .2; P.z = s.spawn[2] + 1.2; P.fly = false; P.vx = P.vy = P.vz = 0;
    for (let i = 0; i < 30 && boxHits(P.x, P.y, P.z); i++) P.y++;
    hotbar = defaultHotbar(); customs().slice(-3).forEach((m, i) => { hotbar[8 - i] = m.id; }); Mobs.kinds.filter(Boolean).slice(-2).forEach((k, i) => { hotbar[5 - i] = MOB + k.id; });
    sel = 0; drawBar(); madeOne = true; $('bForge').classList.remove('pulse'); badge(); play();
    toast("You are in " + hostName + "'s world! Everything you build here, everyone sees.", 5);
  }
  Net.onJoin = () => { };
  Net.onLeave = id => { if (names[id]) toast(names[id] + ' left.', 2.5); delete names[id]; dropOther(id); };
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
          const str = JSON.stringify(worldPacket()), n = Math.ceil(str.length / 48000);
          for (let i = 0; i < n; i++) Net.sendTo(from, { t: 'init', i, n, s: str.slice(i * 48000, (i + 1) * 48000) });
          setOther(from, names[from], [P.x, P.y, P.z, 0, 0]); toast(names[from] + ' joined your world!', 3); sfx.forge();
        } break;
        case 'init': if (!host) { if (m.i === 0) initBuf = []; initBuf.push(m.s); if (initBuf.length === m.n) { const s = JSON.parse(initBuf.join('')); initBuf = []; enterWorld(s); } } break;
        case 'b': {
          const d = m.d; if (!Array.isArray(d)) break; remote = true;
          for (let i = 0; i + 3 < d.length; i += 4) { const id = d[i + 3] | 0; if (id === 0 || mats[id]) rawSet(d[i] | 0, d[i + 1] | 0, d[i + 2] | 0, id); }
          remote = false; if (host) Net.broadcast(m, from);
        } break;
        case 'p': if (host && names[from] && Array.isArray(m.d)) setOther(from, names[from], m.d); break;
        case 'ps': if (!host) {
          if (timeTarget == null && typeof m.time === 'number') time = m.time;
          const seen = new Set(); m.a.forEach(a => { if (a[0] === Net.myId) return; seen.add(a[0]); setOther(a[0], cleanName(a[1]), a.slice(2)); });
          others.forEach((o, id) => { if (!seen.has(id)) { toast(o.name + ' left.', 2.5); dropOther(id); } });
        } break;
        case 'newmat': if (host) { const d = cleanDef(m.def); delete d.id; const mt = PL.addMaterial(d); if (mt) { Net.broadcast({ t: 'mat', def: defOf(mt) }); Net.sendTo(from, { t: 'mine', id: mt.id }); PL.changed = true; } } break;
        case 'editmat': if (host) { const d = cleanDef(m.def); if (mats[d.id] && !mats[d.id].builtin) { PL.addMaterial(d); dirtyAll(); drawBar(); Net.broadcast({ t: 'mat', def: d, edit: 1 }, from); PL.changed = true; } } break;
        case 'mat': if (!host) { const d = cleanDef(m.def); if (d.id >= PL.firstCustomId) { while (mats.length < d.id) mats.push(null); PL.addMaterial(d); if (m.edit) { dirtyAll(); drawBar(); } } } break;
        case 'mine': if (!host) { hotbar[sel] = m.id | 0; drawBar(); sfx.forge(); toast('Your new block is ready! ' + (touch ? 'Tap the world to place it.' : 'Right click to place it.')); } break;
        case 'newkind': if (host) { const d = cleanDef(m.def); delete d.id; if (Mobs.kinds.filter(Boolean).length < 60) { const k = Mobs.addKind(d); Net.broadcast({ t: 'kind', def: defOf(k) }); Net.sendTo(from, { t: 'minek', id: k.id }); PL.changed = true; } } break;
        case 'kind': if (!host) Mobs.addKind(cleanDef(m.def)); break;
        case 'minek': if (!host) { hotbar[sel] = MOB + (m.id | 0); drawBar(); sfx.forge(); toast('Your new creature is ready! ' + (touch ? 'Tap the ground to bring one to life.' : 'Right click the ground to bring one to life.'), 5); } break;
        case 'spawn': if (host) { const d = m.d, e = Mobs.spawn(d[0] | 0, +d[1], +d[2], +d[3], +d[4]); if (e) Net.broadcast({ t: 'ms', d: [e.nid, e.kind.id, e.x, e.y, e.z, e.yaw] }); } break;
        case 'ms': if (!host) { const d = m.d, e = Mobs.spawn(d[1], d[2], d[3], d[4], d[5], d[0]); if (e) burst(e.x - .5, e.y, e.z - .5, [1, 1, .8], 10, 3); } break;
        case 'mr': { const e = byNid(m.nid); if (e) { burst(e.x - .5, e.y, e.z - .5, [1, 1, 1], 14, 4); Mobs.remove(e); } if (host) Net.broadcast({ t: 'mr', nid: m.nid }); } break;
        case 'm': if (!host) {
          const a = m.a, seen = new Set();
          for (let i = 0; i + 6 < a.length; i += 7) { seen.add(a[i]); const e = byNid(a[i]); if (e) { e.tx = a[i + 1]; e.ty = a[i + 2]; e.tz = a[i + 3]; e.tyaw = a[i + 4]; e.tmove = a[i + 5]; e.tair = a[i + 6]; } }
          Mobs.list.slice().forEach(e => { if (!seen.has(e.nid)) Mobs.remove(e); });
        } break;
        case 'pet': { const e = byNid(m.nid); if (e) hearts(e); if (host) Net.broadcast(m, from); } break;
        case 'tt': if (host) flipTime(); break;
        case 'delmat': if (!host) removeMaterial(m.id | 0); break;
        case 'delkind': if (!host) { Mobs.removeKind(m.id | 0); hotbar = hotbar.map(h => h === MOB + (m.id | 0) ? 0 : h); drawBar(); } break;
      }
    } catch (err) { remote = false; if (window.console) console.warn('net message problem', m.t, err); }
  };
  setInterval(function () {                 // ten times a second: send what changed
    if (!Net.online) return; tick++;
    while (outBlocks.length) out({ t: 'b', d: outBlocks.splice(0, 4000) });
    const me = [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2), +P.yaw.toFixed(2), +P.pitch.toFixed(2)];
    if (Net.isHost) {
      if (!Net.count()) return;
      const a = [['host', myName].concat(me)]; others.forEach(o => a.push([o.id, o.name, +o.tx.toFixed(2), +o.ty.toFixed(2), +o.tz.toFixed(2), +o.tyaw.toFixed(2), +o.tpitch.toFixed(2)]));
      Net.broadcast({ t: 'ps', time: +time.toFixed(4), a });
      if (tick % 2 === 0) { const ma = []; Mobs.list.forEach(e => ma.push(e.nid, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2), +e.yaw.toFixed(2), +(e.moving || 0).toFixed(1), e.air ? 1 : 0)); Net.broadcast({ t: 'm', a: ma }); }
    } else if (guest) Net.send({ t: 'p', d: me });
  }, 100);
  /* the "Build with friends" card */
  function drawRoom() {
    const on = Net.online; $('rOff').classList.toggle('hide', on); $('rOn').classList.toggle('hide', !on);
    if (!on) { $('rName').value = myName; return; }
    $('rTitle').textContent = guest ? "You are building in " + hostName + "'s world" : 'Your world is open! Tell your friends this code:';
    $('rCode').textContent = guest ? '' : Net.code; $('rCode').classList.toggle('hide', guest);
    const list = $('rList'); list.innerHTML = '';
    [myName + ' (you)'].concat([...others.values()].map(o => o.name)).forEach(n => { const li = document.createElement('li'); li.textContent = '🧑 ' + n; list.appendChild(li); });
    $('rNote').textContent = guest ? 'Blocks and creatures you invent here stay in this world. Your own world is safe and waiting for you.' : 'Keep this tab open while friends are building. Up to ' + Net.MAX + ' friends can join. When you close the room, everything they built stays in your world.';
    $('rLeave').textContent = guest ? '🚪 Leave and go back to my world' : '🚪 Close the room';
  }
  function openRoom(from) { roomFrom = from; state = 'room'; show('room'); $('rMsg').textContent = ''; $('rGo').disabled = $('rOpen').disabled = false; if (document.pointerLockElement) document.exitPointerLock(); drawRoom(); }
  function takeName() { myName = cleanName($('rName').value); try { localStorage.setItem('promptlands.name', myName); } catch (e) { } }
  $('rOpen').onclick = () => {
    takeName(); $('rOpen').disabled = true; if (!hasSave) { hasSave = true; }
    Net.host(() => { guest = false; badge(); drawRoom(); save(); });
  };
  $('rGo').onclick = () => {
    const code = $('rCode2').value.trim().toUpperCase(); if (code.length < 4) { $('rMsg').textContent = 'Type the code your friend gave you.'; return; }
    takeName(); $('rGo').disabled = true; if (hasSave && state !== 'title') save();
    Net.join(code, () => { $('rMsg').textContent = 'Found it! Loading the world…'; Net.send({ t: 'hello', name: myName }); });
  };
  $('rLeave').onclick = () => {
    if (guest) { Net.leave(true); location.reload(); return; }
    Net.leave(true); [...others.keys()].forEach(dropOther); for (const k in names) delete names[k]; badge(); drawRoom(); toast('Room closed.', 2);
  };
  $('rBack').onclick = () => { if (roomFrom === 'title') { state = 'title'; show('title'); } else play(); };
  $('bJoin').onclick = () => openRoom('title'); $('bRoom').onclick = () => openRoom('play');
  $('rCode2').addEventListener('keydown', e => { if (e.key === 'Enter') $('rGo').click(); });

  /* ---------- the main loop ---------- */
  let last = performance.now(), animT = 0, orbit = 0;
  PL.frameNo = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(.1, (now - last) / 1000); last = now; PL.frameNo++;
    if (state === 'play') {
      let left = dt; while (left > 0) { const h = Math.min(left, 1 / 90); physics(h); left -= h; }
      target = raycast();
      if (held && target && !ctarget && (held === 1 || hotbar[sel] < MOB)) { repeat -= dt; if (repeat <= 0) { repeat = .17; if (held === 1) breakBlock(); else placeBlock(); target = raycast(); } }
      camera.position.set(P.x, P.y + 1.62, P.z); camera.rotation.set(P.pitch, P.yaw, 0);
      if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - .5) * shake * .5; camera.position.y += (Math.random() - .5) * shake * .5; }
      $('mode').textContent = P.fly ? '🕊️ Flying' : ''; if (touch) $('tDown').classList.toggle('hide', !P.fly);
    } else if (state === 'title') {              // slowly circle over the land behind the title
      orbit += dt * .12; const cx = P.x, cz = P.z;
      camera.position.set(cx + Math.cos(orbit) * 26, P.y + 16, cz + Math.sin(orbit) * 26); camera.lookAt(cx, P.y + 2, cz);
    }
    $('look').textContent = state === 'play' && ctarget ? '🐾 ' + ctarget.kind.name : '';
    pick.visible = state === 'play' && !!target && !ctarget; if (target) pick.position.set(target.x + .5, target.y + .5, target.z + .5);
    PL.updateChunks(P.x, P.z, state === 'title' ? 14 : 7);
    animT += dt; if (animT > .22) { animT = 0; PL.tickAnimation(); }
    if (state === 'play' || state === 'title' || Net.online) { ambientFx(dt); stepParticles(dt); Mobs.update(dt, P, Net.online && others.size ? [...others.values()] : null); stepOthers(dt); }
    skyStep(state === 'play' || state === 'title' || Net.online ? dt : 0);
    renderer.render(scene, camera);
  }

  /* ---------- start ---------- */
  hotbar = defaultHotbar();
  if (loadSaved()) { $('bNew').classList.remove('hide'); $('bPlay').textContent = '▶ Keep building'; if (madeOne) $('bForge').classList.remove('pulse'); }
  else { PL.newWorld((Math.random() * 2147483647) | 0); findSpawn(); drawBar(); }
  Mobs.hooks.spark = e => spawn(e.x + (Math.random() - .5) * e.r * 2, e.y + Math.random() * e.h, e.z + (Math.random() - .5) * e.r * 2, 0, .4, 0, [1, 1, .8], .8, 1);
  PL.game = { P, Mobs, others, get guest() { return guest; }, get time() { return time; }, play, openPanel, toast, save, breakBlock, placeBlock, explode, get target() { return target; }, get hotbar() { return hotbar; }, setSel(i) { sel = i; drawBar(); }, setTime(t) { time = t; } };
  requestAnimationFrame(frame);
})();
