/* Promptlands: the game. Player, building, the Forge screen, particles, sound and saving. */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util, mats = PL.mats, SOLID = PL.SOLID, B = PL.B;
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
    return { v: 1, seed: PL.seed, edits: PL.exportEdits(), mats: customs().map(m => ({ id: m.id, name: m.name, prompt: m.prompt, variant: m.variant, spec: m.spec })), nextId: mats.length, player: [P.x, P.y, P.z, P.yaw, P.pitch, P.fly ? 1 : 0], hotbar, sel, time, view: PL.viewDist };
  }
  function save() {
    if (state === 'title' && !hasSave) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); PL.changed = false; }
    catch (e) { toast('This world is too big to save in the browser. Use ☰ and "Save to a file" instead.'); }
  }
  function restore(s) {
    for (let i = mats.length - 1; i >= PL.firstCustomId; i--) { mats.pop(); PL.OPAQUE[i] = 0; SOLID[i] = 0; }
    (s.mats || []).forEach(d => { while (mats.length < d.id) mats.push(null); PL.addMaterial(d); });
    while (mats.length < (s.nextId || 0)) mats.push(null);      // never reuse the number of a deleted block
    PL.newWorld(s.seed); PL.importEdits(s.edits || {});
    const p = s.player; if (p) { P.x = p[0]; P.y = p[1]; P.z = p[2]; P.yaw = p[3]; P.pitch = p[4]; P.fly = !!p[5]; P.vx = P.vy = P.vz = 0; } else findSpawn();
    hotbar = (s.hotbar || defaultHotbar()).map(id => mats[id] ? id : 0); sel = s.sel || 0; time = s.time == null ? .3 : s.time;
    PL.viewDist = U.clamp(s.view || 5, 3, 8); madeOne = customs().length > 0;
    drawBar();
  }
  function freshWorld(keepMats) {
    const keep = keepMats ? snapshot().mats : [], next = mats.length;
    restore({ seed: (Math.random() * 2147483647) | 0, mats: keep, nextId: keepMats ? next : 0, view: PL.viewDist });
    hotbar = defaultHotbar(); customs().slice(-3).forEach((m, i) => { hotbar[8 - i] = m.id; }); drawBar();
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
      if (hotbar[i] && mats[hotbar[i]]) d.appendChild(PL.iconFor(hotbar[i], 40));
      d.onclick = () => { sel = i; drawBar(); };
      bar.appendChild(d);
    }
    const m = mats[hotbar[sel]], h = $('held'); h.textContent = m ? m.name : 'Empty hand'; h.style.opacity = 1; clearTimeout(heldT); heldT = setTimeout(() => { h.style.opacity = 0; }, 2200);
  }
  function show(id) { ['title', 'forge', 'bag', 'pause'].forEach(s => $(s).classList.toggle('hide', s !== id)); }
  function lock() { if (NOLOCK) return; const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { }); }
  function play() { state = 'play'; show(null); $('hud').classList.remove('hide'); lock(); audio(); for (const k in keys) keys[k] = false; }
  function openPanel(id) {
    if (state === 'title') return;
    state = id; show(id); if (document.pointerLockElement) document.exitPointerLock();
    for (const k in keys) keys[k] = false;
    if (id === 'forge') openForge(); if (id === 'bag') drawBag(); if (id === 'pause') { $('view').value = PL.viewDist; save(); }
  }
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state === 'play' && !NOLOCK) openPanel('pause'); });
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = play; });

  /* ---------- the Forge screen ---------- */
  let cur = null, variant = 0, pvFrame = 0, nameEdited = false;
  function drawFace(cv, spec, face, frame) { cv.getContext('2d').putImageData(new ImageData(PL.renderTile(spec, face, frame), 16, 16), 0, 0); }
  function drawPreview() {
    if (!cur) return;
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
    const text = $('prompt').value;
    cur = PL.parsePrompt(text, variant);
    if (!nameEdited) $('mname').value = text.trim() ? cur.name : '';
    const used = $('used'); used.innerHTML = '';
    if (!text.trim()) used.innerHTML = '<span class="chip new">Start typing and watch your block change</span>';
    cur.understood.forEach(u => { const c = document.createElement('span'); c.className = 'chip ' + u.what; c.textContent = u.word + ' · ' + u.what; used.appendChild(c); });
    if (cur.unknown.length) { const c = document.createElement('span'); c.className = 'chip new'; c.textContent = 'new to me: ' + cur.unknown.slice(0, 5).join(', ') + ' (used to make your block one of a kind)'; used.appendChild(c); }
    const pw = $('powers'); pw.innerHTML = '';
    const ps = Object.keys(cur.spec.props);
    ps.forEach(p => { const info = PL.PROP_INFO[p]; if (!info) return; const li = document.createElement('li'); li.textContent = info.icon + ' ' + info.text; pw.appendChild(li); });
    if (!ps.length) pw.innerHTML = '<li class="none">A plain building block. Add a power word like <b>glowing</b> or <b>bouncy</b> to make it do something.</li>';
    $('bAdd').disabled = !text.trim();
    drawPreview();
  }
  function addWord(w) { const p = $('prompt'); p.value = (p.value.trim() + ' ' + w).trim().slice(0, 120); variant = 0; refreshForge(); p.focus(); sfx.click(); }
  function openForge() { variant = 0; nameEdited = false; refreshForge(); setTimeout(() => $('prompt').focus(), 30); }
  (function buildForge() {
    const ideas = $('ideas');
    const dice = document.createElement('button'); dice.className = 'chip'; dice.textContent = '🎲 Surprise me';
    dice.onclick = () => { $('prompt').value = PL.IDEAS[Math.floor(Math.random() * PL.IDEAS.length)]; variant = 0; nameEdited = false; refreshForge(); sfx.click(); };
    ideas.appendChild(dice);
    PL.IDEAS.slice(0, 4).forEach(t => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = t; b.onclick = () => { $('prompt').value = t; variant = 0; nameEdited = false; refreshForge(); sfx.click(); }; ideas.appendChild(b); });
    const hints = $('hints');
    for (const group in PL.HINTS) { const row = document.createElement('div'); row.className = 'chips'; row.innerHTML = '<span>' + group + ':</span>'; PL.HINTS[group].forEach(w => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = '+ ' + w; b.onclick = () => addWord(w); row.appendChild(b); }); hints.appendChild(row); }
    $('prompt').addEventListener('input', () => { variant = 0; refreshForge(); });
    $('prompt').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('bAdd').click(); } });
    $('mname').addEventListener('input', () => { nameEdited = true; });
    $('bAgain').onclick = () => { variant++; refreshForge(); sfx.click(); };
    $('bAdd').onclick = () => {
      if (!cur || !$('prompt').value.trim()) return;
      const name = ($('mname').value.trim() || cur.name).slice(0, 28);
      const m = PL.addMaterial({ name, prompt: $('prompt').value.trim(), variant, spec: cur.spec });
      if (!m) { toast('Your block shelf is full! Delete a block you made in My Blocks first.'); return; }
      hotbar[sel] = m.id; drawBar(); madeOne = true; $('bForge').classList.remove('pulse');
      $('prompt').value = ''; sfx.forge(); save(); play();
      toast('New block: ' + name + '! Right click to place it.');
    };
    setInterval(() => { pvFrame++; if (state === 'forge' && cur && cur.spec.props.animated) drawPreview(); }, 260);
  })();

  /* ---------- My Blocks ---------- */
  function drawBag() {
    const grid = $('bagGrid'); grid.innerHTML = ''; $('bagInfo').textContent = '';
    const list = customs().reverse().concat(mats.filter(m => m && m.builtin && !m.unbreakable));
    list.forEach(m => {
      const c = document.createElement('button'); c.className = 'cell'; c.appendChild(PL.iconFor(m.id, 48));
      const s = document.createElement('span'); s.textContent = m.name; c.appendChild(s);
      c.onmouseenter = () => { const ps = Object.keys(m.props).map(p => PL.PROP_INFO[p] ? PL.PROP_INFO[p].icon : '').join(' '); $('bagInfo').textContent = m.name + (m.builtin ? ' (starter block)' : ' · made from "' + m.prompt + '"') + (ps ? '  ' + ps : ''); };
      c.onclick = () => { hotbar[sel] = m.id; drawBar(); sfx.click(); play(); };
      if (!m.builtin) {
        const d = document.createElement('span'); d.className = 'del'; d.textContent = '✕'; d.title = 'Delete this block';
        d.onclick = e => { e.stopPropagation(); if (confirm('Delete "' + m.name + '"? Every one of these in your world will disappear.')) { removeMaterial(m.id); drawBag(); } };
        c.appendChild(d);
      }
      grid.appendChild(c);
    });
  }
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
  $('bReset').onclick = () => { if (confirm('Start a brand new world? Your current world will be replaced. The blocks you invented come with you.')) { freshWorld(true); play(); toast('A new world! Press F to forge a new block.'); } };
  $('bSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot())], { type: 'application/json' })); a.download = 'my-promptlands-world.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('bLoad').onclick = () => $('file').click();
  $('file').onchange = e => {
    const f = e.target.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try { const s = JSON.parse(r.result); if (!s || s.v !== 1 || typeof s.seed !== 'number') throw 0; restore(s); hasSave = true; save(); play(); toast('World opened!'); } catch (err) { alert('That file is not a Promptlands world.'); } };
    r.readAsText(f); e.target.value = '';
  };
  $('bForge').onclick = () => openPanel('forge'); $('bBag').onclick = () => openPanel('bag'); $('bMenu').onclick = () => openPanel('pause'); $('bagForge').onclick = () => openPanel('forge');
  $('bPlay').onclick = () => { if (!hasSave) { hasSave = true; save(); } play(); if (!madeOne) toast('Welcome! Press F to open the Forge and invent your first block.', 6); };
  $('bNew').onclick = () => { if (confirm('Start a brand new world? Your saved world will be replaced. The blocks you invented come with you.')) { freshWorld(true); play(); } };

  /* ---------- looking at blocks ---------- */
  let target = null;
  function raycast() {
    const cp = Math.cos(P.pitch), dx = -Math.sin(P.yaw) * cp, dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * cp;
    const ox = P.x, oy = P.y + 1.62, oz = P.z;
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
    let tx = (dx > 0 ? x + 1 - ox : ox - x) * tdx, ty = (dy > 0 ? y + 1 - oy : oy - y) * tdy, tz = (dz > 0 ? z + 1 - oz : oz - z) * tdz;
    let px = x, py = y, pz = z;
    for (let i = 0; i < 40; i++) {
      const id = PL.getBlock(x, y, z);
      if (id && mats[id] && !mats[id].liquid && y < PL.CH) return { x, y, z, px, py, pz, id };
      px = x; py = y; pz = z;
      let t;
      if (tx < ty && tx < tz) { t = tx; x += sx; tx += tdx; } else if (ty < tz) { t = ty; y += sy; ty += tdy; } else { t = tz; z += sz; tz += tdz; }
      if (t > 6.5) break;
    }
    return null;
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
    if (!target) return; const m = mats[target.id];
    if (m.unbreakable) { toast('Bedrock is the bottom of the world. It will not break.'); return; }
    PL.setBlock(target.x, target.y, target.z, 0); burst(target.x, target.y, target.z, m.color, 10, 5); sfx.brk();
    if (m.props.explosive) explode(target.x, target.y, target.z);
    settleAbove(target.x, target.y + 1, target.z);
  }
  function placeBlock() {
    if (!target) return; const id = hotbar[sel], m = mats[id];
    if (!m) { toast('Your hand is empty. Press E to pick a block, or F to invent one.'); return; }
    const { px: x, py: y, pz: z } = target;
    if (y < 1 || y >= PL.CH) { if (y >= PL.CH) toast('That is as high as the sky goes!'); return; }
    const there = PL.getBlock(x, y, z); if (there && !(mats[there] && mats[there].liquid)) return;
    if (m.solid && hitsPlayer(x, y, z)) return;
    PL.setBlock(x, y, z, id); sfx.place(m); settle(x, y, z);
  }
  function copyBlock() { if (!target) return; const i = hotbar.indexOf(target.id); if (i >= 0) sel = i; else hotbar[sel] = target.id; drawBar(); }

  /* ---------- controls ---------- */
  let repeat = 0, held = 0;       // held: 1 = breaking, 2 = placing
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) { if (e.key === 'Escape') play(); return; }
    const k = e.code;
    if (state === 'play') {
      if (k === 'Tab' || k === 'Space') e.preventDefault();
      if (e.repeat) return;
      keys[k] = true;
      if (k.startsWith('Digit')) { const n = +k.slice(5); if (n >= 1 && n <= 9) { sel = n - 1; drawBar(); } }
      else if (k === 'KeyF') { e.preventDefault(); openPanel('forge'); }
      else if (k === 'KeyE') openPanel('bag');
      else if (k === 'KeyG') { P.fly = !P.fly; P.vy = 0; toast(P.fly ? 'Flying! Space goes up, Shift goes down.' : 'Walking again.', 2); }
      else if (k === 'KeyT') { timeTarget = (time > .1 && time < .6) ? .8 : .3; }
      else if (k === 'KeyH') $('help').classList.toggle('hide');
      else if (k === 'KeyC') copyBlock();
      else if (k === 'KeyZ') { breakBlock(); held = 1; repeat = .28; }
      else if (k === 'KeyX') { placeBlock(); held = 2; repeat = .28; }
      else if (k === 'KeyP' || (k === 'Escape' && NOLOCK)) openPanel('pause');
    } else if (k === 'Escape' || (k === 'KeyE' && state === 'bag')) { if (state !== 'title') play(); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyZ' || e.code === 'KeyX') held = 0; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; held = 0; });
  canvas.addEventListener('mousedown', e => {
    if (state !== 'play') return;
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
    const fw = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), st = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    const run = keys.ShiftLeft || keys.ShiftRight, jump = keys.Space;
    const body = mats[PL.getBlock(Math.floor(P.x), Math.floor(P.y + .5), Math.floor(P.z))], inLiq = body && body.liquid ? body : null;
    const g = P.ground ? groundMat() : null, gp = g ? g.props : {};
    let speed = P.fly ? 11 : run ? 7 : 4.6;
    if (!P.fly) { if (gp.speedy) speed *= 2.3; if (gp.sticky) speed *= .38; if (inLiq) speed *= inLiq.props.sticky ? .3 : .6; }
    let wx = -Math.sin(P.yaw) * fw + Math.cos(P.yaw) * st, wz = -Math.cos(P.yaw) * fw - Math.sin(P.yaw) * st;
    const len = Math.hypot(wx, wz); if (len > 0) { wx *= speed / len; wz *= speed / len; }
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
    u.uFog.value.copy(fogC); renderer.setClearColor(fogC);
    stars.material.opacity = (1 - day) * .9; stars.position.copy(camera.position);
    const a = (time - .05) * 6.283;
    sun.position.set(camera.position.x + Math.cos(a) * 320, camera.position.y + Math.sin(a) * 320, camera.position.z + 60); sun.lookAt(camera.position);
    moon.position.set(camera.position.x - Math.cos(a) * 320, camera.position.y - Math.sin(a) * 320, camera.position.z - 60); moon.lookAt(camera.position);
  }

  /* ---------- the main loop ---------- */
  let last = performance.now(), animT = 0, orbit = 0;
  PL.frameNo = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(.1, (now - last) / 1000); last = now; PL.frameNo++;
    if (state === 'play') {
      let left = dt; while (left > 0) { const h = Math.min(left, 1 / 90); physics(h); left -= h; }
      target = raycast();
      if (held && target) { repeat -= dt; if (repeat <= 0) { repeat = .17; if (held === 1) breakBlock(); else placeBlock(); target = raycast(); } }
      camera.position.set(P.x, P.y + 1.62, P.z); camera.rotation.set(P.pitch, P.yaw, 0);
      if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - .5) * shake * .5; camera.position.y += (Math.random() - .5) * shake * .5; }
      $('mode').textContent = P.fly ? '🕊️ Flying' : '';
    } else if (state === 'title') {              // slowly circle over the land behind the title
      orbit += dt * .12; const cx = P.x, cz = P.z;
      camera.position.set(cx + Math.cos(orbit) * 26, P.y + 16, cz + Math.sin(orbit) * 26); camera.lookAt(cx, P.y + 2, cz);
    }
    pick.visible = state === 'play' && !!target; if (target) pick.position.set(target.x + .5, target.y + .5, target.z + .5);
    PL.updateChunks(P.x, P.z, state === 'title' ? 14 : 7);
    animT += dt; if (animT > .22) { animT = 0; PL.tickAnimation(); }
    if (state === 'play' || state === 'title') { ambientFx(dt); stepParticles(dt); }
    skyStep(state === 'play' || state === 'title' ? dt : 0);
    renderer.render(scene, camera);
  }

  /* ---------- start ---------- */
  hotbar = defaultHotbar();
  if (loadSaved()) { $('bNew').classList.remove('hide'); $('bPlay').textContent = '▶ Keep building'; if (madeOne) $('bForge').classList.remove('pulse'); }
  else { PL.newWorld((Math.random() * 2147483647) | 0); findSpawn(); drawBar(); }
  PL.game = { P, play, openPanel, toast, save, breakBlock, placeBlock, explode, get target() { return target; }, get hotbar() { return hotbar; }, setSel(i) { sel = i; drawBar(); }, setTime(t) { time = t; } };
  requestAnimationFrame(frame);
})();
