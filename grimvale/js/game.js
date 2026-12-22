/* Grimvale: what you see and touch. The 3D view, the HUD, the menus, sound, and passing the match between the host and guests.
   The host runs GC.S.tick() and sends everyone a small picture of the match 20 times a second ('s').
   A guest moves their own hero, sends where they are and what they press ('in'), and shows the rest from the host. */
(function () {
  'use strict';
  const GC = window.GC, H = GC.HEROES, S = GC.S, Net = GC.Net, $ = id => document.getElementById(id);
  const TEAM = [0x4aa3ff, 0xff5a4a], TNAME = ['Blue', 'Red'], NOLOCK = /[?&]nolock/.test(location.search);
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('grimvale.' + k); localStorage.setItem('grimvale.' + k, v); } catch (e) { return null; } };
  const G = GC.game = { state: 'menu', host: true, online: false, myId: 0, members: [], set: { mode: 'control', bots: 1, diff: 1 }, name: store('name') || '', hero: +(store('hero') || 5), sens: +(store('sens') || 1), overlay: null, press: [], keys: {}, mouse: [false, false, false], locked: false, browse: false };
  const me = () => S.players[G.myId];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hex = c => '#' + ('00000' + (c | 0).toString(16)).slice(-6);

  /* ================= sound: made with the browser, no files ================= */
  let AC = null, noiseBuf = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, v, f2, delay) {
    const a = ac(); if (!a || v <= .01) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (delay || 0);
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v * .22, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, v, fq) {
    const a = ac(); if (!a || v <= .01) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = fq || 2000;
    g.gain.setValueAtTime(v * .4, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * .5, d + .02);
  }
  const vol = (x, z) => { const m = me(); if (!m) return 0; return Math.max(0, 1 - Math.hypot(x - m.x, z - m.z) / 48); };
  const SFX = {
    hit(v) { noise(.07, v, 3200); tone(520, .05, 'square', v * .6, 300); }, proj(v) { tone(700, .1, 'triangle', v, 280); }, melee(v) { noise(.14, v, 900); },
    boom(v) { noise(.4, v * 1.3, 500); tone(90, .35, 'sine', v, 40); }, mark() { tone(1500, .04, 'square', .5); }, crit() { tone(1900, .07, 'square', .6); tone(2500, .08, 'square', .5, 0, .04); },
    ko() { tone(660, .09, 'square', .7); tone(990, .16, 'square', .7, 0, .09); }, ouch() { noise(.1, .5, 700); }, abil(v) { tone(440, .16, 'sawtooth', v * .7, 880); },
    ult(v) { tone(220, .5, 'sawtooth', v, 880); tone(330, .5, 'square', v * .6, 1320, .05); }, reload() { tone(300, .05, 'square', .3); tone(420, .05, 'square', .3, 0, .12); },
    heal(v) { tone(880, .12, 'sine', v * .6, 1320); }, cap() { tone(523, .12, 'square', .6); tone(659, .12, 'square', .6, 0, .12); tone(784, .22, 'square', .6, 0, .24); },
    bad() { tone(392, .15, 'square', .6); tone(311, .3, 'square', .6, 0, .15); }, tick() { tone(880, .05, 'square', .4); }, ready() { tone(784, .1, 'triangle', .7); tone(1175, .25, 'triangle', .7, 0, .1); }
  };

  /* ================= the 3D view ================= */
  const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true }); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(80, 1, .08, 700); camera.rotation.order = 'YXZ'; scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x50507a, .9)); const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(30, 60, 20); scene.add(sun);
  let world = new THREE.Group(); scene.add(world);
  function resize() { renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); }
  window.addEventListener('resize', resize); resize();
  const unit = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 14, 10), lam = {};
  const lamb = c => lam[c] || (lam[c] = new THREE.MeshLambertMaterial({ color: c }));
  const glow = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? 1 : o, depthWrite: false });
  function bx(parent, w, h, d, c, x, y, z) { const m = new THREE.Mesh(unit, typeof c === 'number' ? lamb(c) : c); m.scale.set(w, h, d); m.position.set(x, y, z); parent.add(m); return m; }

  /* ---- textures: walls and floors use the pictures in art/tex, the sky uses art/sky. Only crates are still painted with code. ---- */
  const TEXS = {}, TMATS = {}, PICS = {}, texLoader = new THREE.TextureLoader();
  const WPIC = { neon: 'w_neon', brick: 'w_brick', stone: 'w_stone', rock: 'w_rock', coral: 'w_coral', metal: 'w_metal', wood: 'f_wood', ice: 'w_ice' };
  const FPIC = { grid: 'f_grid', grass: 'f_grass', sand: 'f_sand', beach: 'f_beach', concrete: 'f_concrete', tatami: 'f_tatami', ash: 'f_ash', cobble: 'f_cobble', snow: 'f_snow', tiles: 'f_tiles' };
  function pic(path, mirror) { if (PICS[path]) return PICS[path]; const t = texLoader.load('art/' + path + '.webp?v=1'); t.wrapS = mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.wrapT = mirror ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = 4; return PICS[path] = t; }
  function paintTex(key, size, draw) {
    if (TEXS[key]) return TEXS[key]; const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gray = v => 'rgb(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ')';
    draw(g, size, rnd, gray); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return TEXS[key] = t;
  }
  function paintCrate(g, n, rnd, gray) {
    const pw = n / 6; for (let i = 0; i < 6; i++) { g.fillStyle = gray(200 + rnd() * 50); g.fillRect(i * pw, 0, pw, n); g.fillStyle = gray(150); g.fillRect(i * pw, 0, 1.5, n); }
    g.strokeStyle = gray(150); g.lineWidth = 12; g.strokeRect(6, 6, n - 12, n - 12); g.lineWidth = 9; g.beginPath(); g.moveTo(8, 8); g.lineTo(n - 8, n - 8); g.stroke(); g.strokeStyle = gray(235); g.lineWidth = 2; g.strokeRect(12, 12, n - 24, n - 24);
  }
  /* a wall picture keeps its own colors; the box's color only tints it a little. `dim` darkens night arenas. */
  function texMat(kind, color, dim) {
    const k = kind + color + dim; if (TMATS[k]) return TMATS[k];
    return TMATS[k] = kind === 'crate' ? new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(dim), map: paintTex('crate', 128, paintCrate) })
      : new THREE.MeshLambertMaterial({ color: new THREE.Color(0xffffff).lerp(new THREE.Color(color), .3).multiplyScalar(dim), map: pic('tex/' + (WPIC[kind] || 'w_metal')) });
  }
  function boxGeo(w, h, d, tile) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); } return g; }

  let actors = [], fxs = [], projV = new Map(), depV = new Map(), zoneV = new Map(), objV = {}, vm = null, vmKey = '', camY = 1.6, kick = 0, vmSwing = 0;
  function buildWorld() {
    scene.remove(world); world = new THREE.Group(); scene.add(world); actors = []; fxs = []; projV = new Map(); depV = new Map(); zoneV = new Map(); objV = {};
    const M = S.map, hx = M.half[0], hz = M.half[1];
    scene.fog = new THREE.Fog(M.fog, 90, 440);
    /* sky: a painted picture wrapped around the arena (shown twice, mirrored, so it has no seam), or a plain fade where a map has none */
    const sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 16), new THREE.MeshBasicMaterial(M.skyPic ? { map: pic('sky/' + M.skyPic, true), side: THREE.BackSide, fog: false, depthWrite: false } : { vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    { const pos = sky.geometry.attributes.position, uv = sky.geometry.attributes.uv, col = new Float32Array(pos.count * 3), top = new THREE.Color(M.sky), low = new THREE.Color(M.fog), c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        c.copy(low).lerp(top, Math.max(0, Math.min(1, pos.getY(i) / 200))); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        /* the picture's horizon sits about a fifth of the way up; it is lifted a little so hills and towers show over the arena walls */
        const el = Math.asin(Math.max(-1, Math.min(1, pos.getY(i) / 330))) * 180 / Math.PI; uv.setXY(i, uv.getX(i) * 2, Math.max(.004, Math.min(1, (el + 6) / 96)));
      }
      sky.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    sky.rotation.y = 1.9;   /* keeps the two mirror lines off to the sides, away from the long view down the arena */
    world.add(sky); scene.background = new THREE.Color(M.fog);
    const dim = M.dim || 1, FT = 8,   /* the floor faces the light, so it is toned down to keep bright pictures (snow, sand) from washing out */
      fg = new THREE.PlaneGeometry(hx * 2 + 4, hz * 2 + 4);
    { const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (hx * 2 + 4) / FT, uv.getY(i) * (hz * 2 + 4) / FT); }
    const floor = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(.62 * dim), map: pic('tex/' + (FPIC[M.floor] || 'f_tiles')) })); floor.rotation.x = -Math.PI / 2; world.add(floor);
    for (const b of M.boxes) {
      const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, crate = M.tex !== 'neon' && w <= 3.2 && d <= 3.2 && h <= 2.6, kind = crate ? 'crate' : M.tex || 'neon';
      const m = new THREE.Mesh(crate ? unit : boxGeo(w, h, d, 6), texMat(kind, b.c, dim)); if (crate) m.scale.set(w, h, d); m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); world.add(m);
      if (M.tex === 'neon' && b.y1 < 6.5) bx(world, w + .06, .1, d + .06, glow(0xffffff, .16), m.position.x, b.y1 - .02, m.position.z);
    }
    M.spawns.forEach((s, t) => { const c = new THREE.Mesh(new THREE.CircleGeometry(6, 28), glow(TEAM[t], .25)); c.rotation.x = -Math.PI / 2; c.position.set(s[0], .03, s[1]); world.add(c); const pad = GC.prop('pad', TEAM[t], 14, .45); if (pad) { pad.scale.y = 2.2; pad.position.set(s[0], 0, s[1]); world.add(pad); } });
    if (S.base === 'control') {
      const p = S.obj.pt || M.point, ring = new THREE.Mesh(new THREE.RingGeometry(p.r - .35, p.r, 40), glow(0xffffff, .9)), disc = new THREE.Mesh(new THREE.CircleGeometry(p.r - .35, 40), glow(0xffffff, .16));
      ring.rotation.x = disc.rotation.x = -Math.PI / 2; ring.position.set(p.x, .06, p.z); disc.position.set(p.x, .05, p.z); world.add(ring, disc); objV.ring = ring; objV.disc = disc; const cr = GC.prop('point', 0xffffff, 10); if (cr) { cr.position.set(p.x, 0, p.z); world.add(cr); objV.crystal = cr; }
    }
    if (S.base === 'escort') {
      const P = M.path;
      for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), horiz = Math.abs(b[0] - a[0]) > .1; bx(world, horiz ? l + .5 : .5, .05, horiz ? .5 : l + .5, glow(0xffe08a, .55), (a[0] + b[0]) / 2, .04, (a[1] + b[1]) / 2); }
      const cp = P[M.checkpoint], en = P[P.length - 1]; bx(world, 3, .06, 3, glow(0xffffff, .5), cp[0], .05, cp[1]); bx(world, 4, .06, 4, glow(0x59e08a, .6), en[0], .05, en[1]);
      const cart = new THREE.Group(), cm = GC.prop('cart', TEAM[0], 1.9);
      if (cm) { cm.rotation.y = Math.PI / 2; cart.add(cm); } else { bx(cart, 2.2, 1.1, 3.2, 0x8a8f9c, 0, .9, 0); bx(cart, 2.4, .25, 3.4, TEAM[0], 0, 1.5, 0); bx(cart, 1.2, .7, 1.2, 0xffc93c, 0, 1.95, 0); for (const sx of [-1.15, 1.15]) for (const sz of [-1.1, 1.1]) bx(cart, .3, .7, .7, 0x2b2b33, sx, .35, sz); }
      const cr = new THREE.Mesh(new THREE.RingGeometry(6.2, 6.5, 40), glow(0xffffff, .5)); cr.rotation.x = -Math.PI / 2; cr.position.y = .07; cart.add(cr); world.add(cart); objV.cart = cart; objV.cring = cr;
    }
    if (S.base === 'ctf') {
      objV.flags = M.flags.map((f, t) => {
        const pad = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 32), glow(TEAM[t], .8)); pad.rotation.x = -Math.PI / 2; pad.position.set(f[0], .06, f[1]); world.add(pad);
        const fl = new THREE.Group(), fm = GC.prop('flag', TEAM[t], 1.6, .7), base = GC.prop('pad', TEAM[t], 7, .45); if (base) { base.scale.y = 3; base.position.set(f[0], 0, f[1]); world.add(base); } if (fm) fl.add(fm); else { bx(fl, .1, 2.6, .1, 0xdddddd, 0, 1.3, 0); bx(fl, 1.1, .7, .06, glow(TEAM[t], 1), .6, 2.2, 0); } world.add(fl); return fl;
      });
    }
    /* health kits: one model per spot, shown while the kit is ready */
    objV.kits = S.kitSpots().map(k => { const g = new THREE.Group(), m = GC.prop('medkit', 0xffffff, .5), d = new THREE.Mesh(new THREE.RingGeometry(1, 1.25, 24), glow(0x59e08a, .7)); if (m) g.add(m); else bx(g, .8, .6, .6, glow(0x59e08a, 1), 0, .3, 0); g.position.set(k[0], .5, k[1]); d.rotation.x = -Math.PI / 2; d.position.set(k[0], .05, k[1]); world.add(g, d); return g; });
    setVM(true);
  }

  /* ---- name tags ---- */
  function makeTag() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const tx = new THREE.CanvasTexture(cv), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(2.3, .575, 1); sp.renderOrder = 5; return { cv, tx, sp, key: '' }; }
  function drawTag(t, p) {
    const f = Math.max(0, p.hp / p.maxHp), sh = Math.min(1, p.shield / p.maxHp), st = p.fx.stun ? ' 💫' : p.fx.root ? ' 🌿' : p.fx.slow ? ' 🐌' : '', key = p.name + '|' + Math.round(f * 50) + '|' + Math.round(sh * 20) + st + p.team;
    if (key === t.key) return; t.key = key; const g = t.cv.getContext('2d'); g.clearRect(0, 0, 256, 64);
    g.font = '800 24px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText((p.bot ? '' : '● ') + p.name + st, 128, 26); g.fillStyle = '#fff'; g.fillText((p.bot ? '' : '● ') + p.name + st, 128, 26);
    g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(38, 38, 180, 16); g.fillStyle = hex(TEAM[p.team]); g.fillRect(40, 40, 176 * f, 12); if (sh > 0) { g.fillStyle = '#b8ecff'; g.fillRect(40, 40, 176 * Math.min(1, sh), 4); }
    t.tx.needsUpdate = true;
  }
  function actorFor(p) {
    let a = actors[p.id];
    if (!a || a.hero !== p.hero || a.team !== p.team || a.model !== GC.hasModel(H[p.hero].id)) {
      if (a) { world.remove(a.g); world.remove(a.beam); }
      const g = GC.buildHero(H[p.hero], TEAM[p.team]), tag = makeTag(), dm = S.modeId === 'range' && p.bot && p.team === 1 && GC.prop('dummy', 0xffffff, H[p.hero].h / 1.9); if (dm) { g.children.forEach(c => { c.visible = false; }); dm.rotation.y = Math.PI; g.add(dm); }   /* Training Room targets are clockwork dummies */
      tag.sp.position.y = H[p.hero].h + .5; g.add(tag.sp);
      const beam = new THREE.Mesh(unit, glow(0xffe680, .8)); beam.visible = false; world.add(beam);
      a = actors[p.id] = { g, model: !!g.isModel, hero: p.hero, team: p.team, x: p.x, y: p.y, z: p.z, walk: 0, tag, swing: 0, beam, big: 1 }; world.add(g);
    }
    return a;
  }
  const muzzle = p => { if (p.id === G.myId && p.alive) { const v = new THREE.Vector3(.25, -.2, -.9).applyEuler(camera.rotation).add(camera.position); return [v.x, v.y, v.z]; } const d = S.aimDir(p.yaw, p.pitch); return [p.x + d[0] * .8, p.y + p.eye - .25 + d[1] * .8, p.z + d[2] * .8]; };
  function updateActors(dt) {
    const m = me(), k = 1 - Math.exp(-20 * dt);
    for (const p of S.players) {
      const a = actorFor(p), mine = p.id === G.myId, P = a.g.parts;
      a.g.visible = p.alive && !mine && !(p.fx.invis && m && p.team !== m.team);
      const ox = a.x, oz = a.z; if (Math.hypot(p.x - a.x, p.z - a.z) > 5) { a.x = p.x; a.y = p.y; a.z = p.z; } else { a.x += (p.x - a.x) * k; a.y += (p.y - a.y) * k; a.z += (p.z - a.z) * k; }
      a.g.position.set(a.x, a.y, a.z); a.g.rotation.y = p.yaw;
      const sp = Math.min(8, Math.hypot(a.x - ox, a.z - oz) / Math.max(dt, .001)); a.walk += sp * dt * 2.1; const sw = Math.sin(a.walk) * .7 * Math.min(1, sp / 4);
      P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.head.rotation.x = p.pitch * .7;
      a.swing = Math.max(0, a.swing - dt * 3.5); P.armR.rotation.x = Math.PI / 2 + p.pitch + Math.sin(a.swing * Math.PI) * 1.1; P.armL.rotation.x = P.two ? Math.PI / 2 + p.pitch : -sw;
      if (a.g.rig && a.g.visible) a.g.rig.update(dt, sp, p.pitch, a.swing);
      a.big += ((p.fx.big ? 1.38 : 1) - a.big) * Math.min(1, dt * 6); a.g.scale.setScalar(a.big);
      a.tag.sp.visible = !mine; a.tag.sp.material.depthTest = !(m && p.team === m.team); drawTag(a.tag, p);
      const t = p.beam >= 0 ? S.players[p.beam] : null;
      if (t && p.alive) { const s = muzzle(p), e = [t.x, t.y + t.h * .6, t.z], l = Math.hypot(e[0] - s[0], e[1] - s[1], e[2] - s[2]); a.beam.visible = true; a.beam.position.set((s[0] + e[0]) / 2, (s[1] + e[1]) / 2, (s[2] + e[2]) / 2); a.beam.lookAt(e[0], e[1], e[2]); a.beam.scale.set(.09, .09, l); } else a.beam.visible = false;
    }
  }

  /* ---- the weapon in your hands ---- */
  function setVM(force) {
    const m = me(); if (!m) return; const key = m.hero + (m.fx.ultw ? 'u' : '') + (GC.hasModel(H[m.hero].id) ? 'm' : '') + m.team; if (key === vmKey && !force) return; vmKey = key;
    if (vm) camera.remove(vm); vm = new THREE.Group(); const h = H[m.hero];
    if (m.fx.ultw) { bx(vm, .05, .09, 1.2, 0xe8e8ff, .3, -.22, -.9); bx(vm, .08, .12, .22, h.look.accent, .3, -.22, -.3); }
    else {
      const body = GC.buildFP(h, TEAM[m.team]);
      if (body) { body.position.set(0, GC.FPV.y * h.h * 1.04, GC.FPV.z); vm.add(body); vm.rig = body.rig;
      } else {
        const w = GC.buildWeapon(h); w.position.set(.26, -.22, -.5); w.scale.setScalar(.7); vm.add(w); if (h.look.gun === 'cannons' || h.look.gun === 'smg' || h.look.gun === 'gloves') { const w2 = GC.buildWeapon(h); w2.position.set(-.26, -.22, -.5); w2.scale.setScalar(.7); vm.add(w2); }
        bx(vm, .075, .075, .26, h.look.skin, .26, -.3, -.4);
      }
    }
    camera.add(vm);
  }

  /* ---- little effects ---- */
  function addFx(m, dur, upd) { world.add(m); fxs.push({ m, t: 0, dur, upd }); return m; }
  function tracer(a, b, color, thick, dur) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (l < .05) return; const m = new THREE.Mesh(unit, glow(color, .9)); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.lookAt(b[0], b[1], b[2]); m.scale.set(thick || .035, thick || .035, l);
    addFx(m, dur || .09, k => { m.material.opacity = .9 * (1 - k); });
  }
  function boom(x, y, z, r, color) { const o = r > 4 ? .42 : .7, m = new THREE.Mesh(ball, glow(color, o)); m.position.set(x, y, z); addFx(m, .38, k => { m.scale.setScalar(r * (.25 + .75 * k)); m.material.opacity = o * (1 - k); }); }
  function ringFx(x, y, z, r, color, dur, rise) { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 36), glow(color, .9)); m.material.side = THREE.DoubleSide; m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); addFx(m, dur || .45, k => { const s = rise ? r : r * (.15 + .85 * k); m.scale.set(s, s, s); if (rise) m.position.y = y + k * rise; m.material.opacity = .9 * (1 - k); }); }
  function updateFx(dt) {
    for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; const k = Math.min(1, f.t / f.dur); f.upd(k); if (k >= 1) { world.remove(f.m); if (f.m.material && f.m.material.dispose) f.m.material.dispose(); fxs.splice(i, 1); } }
    for (const [id, v] of projV) { v.age += dt; v.vy -= v.g * dt; v.m.position.x += v.vx * dt; v.m.position.y += v.vy * dt; v.m.position.z += v.vz * dt; v.m.rotation.x += dt * 9; v.m.rotation.y += dt * 7; if (v.age > 5) { world.remove(v.m); projV.delete(id); } }
  }
  function syncThings() {
    const seen = new Set();
    for (const d of S.deps) {
      seen.add(d.id); let v = depV.get(d.id);
      if (!v) {
        v = new THREE.Group(); const c = TEAM[d.team];
        if (d.kind === 'barrier') { const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), glow(c, .3)); m.material.side = THREE.DoubleSide; m.position.y = d.h / 2; v.add(m); bx(v, d.w, .08, .08, glow(c, .9), 0, d.h, 0); bx(v, d.w, .08, .08, glow(c, .9), 0, .04, 0); }
        else if (d.kind === 'dome') { const m = new THREE.Mesh(new THREE.SphereGeometry(d.r, 24, 14), glow(c, .2)); m.material.side = THREE.DoubleSide; v.add(m); }
        else if (d.kind === 'wall') { bx(v, d.wx, d.h, d.wz, 0x9a7a4a, 0, d.h / 2, 0); bx(v, d.wx + .05, .2, d.wz + .05, c, 0, d.h, 0); bx(v, d.wx + .05, .12, d.wz + .05, 0x6b5232, 0, d.h * .5, 0); }
        else if ((d.kind === 'sprout' || d.kind === 'turret') && GC.prop(d.kind, c)) { const m = GC.prop(d.kind, c, .72); m.rotation.y = Math.PI; v.add(m); bx(v, 1.1, .06, 1.1, glow(c, .7), 0, .04, 0); }
        else if (d.kind === 'sprout') { bx(v, .12, .9, .12, 0x4f9a3a, 0, .45, 0); bx(v, .5, .5, .5, 0xff8ac0, 0, 1.1, 0); bx(v, .22, .22, .52, 0xffe34d, 0, 1.1, 0); bx(v, .7, .08, .3, 0x5fbf4a, 0, .3, 0); bx(v, .9, .06, .9, glow(c, .7), 0, .04, 0); }
        else { bx(v, .7, .6, .7, 0x555d6b, 0, .3, 0); bx(v, .5, .4, .5, c, 0, .85, 0); bx(v, .14, .14, .8, 0x2b2b33, 0, .9, -.5); }
        depV.set(d.id, v); world.add(v);
      }
      v.position.set(d.x, d.y, d.z); v.rotation.y = d.yaw || 0;
    }
    for (const [id, v] of depV) if (!seen.has(id)) { world.remove(v); depV.delete(id); }
    seen.clear();
    for (const z of S.zones) {
      seen.add(z.id); let v = zoneV.get(z.id);
      if (!v) { v = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(z.r, 30), glow(z.color, .3)), r = new THREE.Mesh(new THREE.RingGeometry(z.r - .18, z.r, 30), glow(TEAM[z.team], .85)); d.rotation.x = r.rotation.x = -Math.PI / 2; r.position.y = .02; v.add(d, r); v.position.set(z.x, z.y + .07, z.z); zoneV.set(z.id, v); world.add(v); }
    }
    for (const [id, v] of zoneV) if (!seen.has(id)) { world.remove(v); zoneV.delete(id); }
    const o = S.obj;
    if (objV.ring) { if (o.pt) { objV.ring.position.set(o.pt.x, .06, o.pt.z); objV.disc.position.set(o.pt.x, .05, o.pt.z); if (objV.crystal) objV.crystal.position.set(o.pt.x, 0, o.pt.z); } const c = o.owner >= 0 ? TEAM[o.owner] : 0xffffff; objV.ring.material.color.setHex(c); objV.disc.material.color.setHex(o.capTeam >= 0 ? TEAM[o.capTeam] : c); objV.disc.material.opacity = o.capTeam >= 0 ? .16 + .3 * o.cap : .16; }
    if (objV.cart) { objV.cart.position.set(o.x, 0, o.z); objV.cart.rotation.y = o.yaw || 0; objV.cring.material.color.setHex(o.on && o.on[0] && o.on[1] ? 0xffc93c : o.on && o.on[0] ? TEAM[0] : 0xffffff); }
    if (objV.kits && o.kits) objV.kits.forEach((g, i) => { g.visible = !(o.kits[i] > 0); g.rotation.y += .03; g.position.y = .5 + Math.sin(performance.now() / 400 + i) * .12; });
    if (o.coins || objV.coins) {   /* Coin Rush: one spinning coin for every coin on the ground */
      const cs = objV.coins || (objV.coins = new Map()), seenC = new Set();
      for (const c of o.coins || []) { seenC.add(c[0]); let v = cs.get(c[0]); if (!v) { v = new THREE.Mesh(coinGeo, coinMat); v.position.set(c[1], c[2] + .8, c[3]); v.rotation.x = Math.PI / 2; cs.set(c[0], v); world.add(v); } v.rotation.z += .08; }
      for (const [id, v] of cs) if (!seenC.has(id)) { world.remove(v); cs.delete(id); }
    }
    if (objV.flags && o.f) o.f.forEach((f, i) => { objV.flags[i].position.set(f.x, f.y + (f.st === 1 ? 1.4 : 0), f.z); objV.flags[i].rotation.y += .02; });
  }

  const coinGeo = new THREE.CylinderGeometry(.42, .42, .1, 14), coinMat = new THREE.MeshBasicMaterial({ color: 0xffd23c });

  /* ================= things that happen (sent by the host as small lists) ================= */
  const lastShot = {}; let feed = [], bannerT = 0, hitT = 0, vigT = 0, healT = 0;
  const pname = id => { const p = S.players[id]; return p ? '<span class="t' + p.team + '">' + esc(p.name) + '</span>' : '?'; };
  function addFeed(html) { feed.push({ html, t: 5 }); if (feed.length > 5) feed.shift(); drawFeed(); }
  function drawFeed() { $('feed').innerHTML = feed.map(f => '<div>' + f.html + '</div>').join(''); }
  function banner(text, color, dur) { const b = $('banner'); b.textContent = text; b.style.color = color || '#fff'; b.style.opacity = 1; bannerT = dur || 2.2; }
  function onEvent(e) {
    const m = me(), k = e[0];
    if (k === 't') { const p = S.players[e[1]]; if (!p) return; tracer(muzzle(p), [e[2], e[3], e[4]], e[5] || 0xffffff); const now = performance.now(); if (now - (lastShot[p.id] || 0) > 45) { lastShot[p.id] = now; SFX.hit(p.id === G.myId ? .8 : vol(p.x, p.z) * .6); if (p.id === G.myId) kick = 1; } }
    else if (k === 'f') { const p = S.players[e[1]]; if (!p) return; SFX.proj(p.id === G.myId ? .7 : vol(p.x, p.z) * .5); if (p.id === G.myId) kick = 1; }
    else if (k === 'm') { const p = S.players[e[1]]; if (!p) return; if (actors[p.id]) actors[p.id].swing = 1; SFX.melee(p.id === G.myId ? .9 : vol(p.x, p.z) * .7); if (p.id === G.myId) vmSwing = 1; }
    else if (k === 'p') { const m3 = new THREE.Mesh(e[11] ? unit : ball, glow(e[9], 1)); m3.scale.setScalar(e[11] ? e[10] * 1.6 : e[10]); m3.position.set(e[2], e[3], e[4]); world.add(m3); projV.set(e[1], { m: m3, vx: e[5], vy: e[6], vz: e[7], g: e[8] || 0, age: 0 }); }
    else if (k === 'x') { const v = projV.get(e[1]); if (v) { world.remove(v.m); projV.delete(e[1]); boom(e[2], e[3], e[4], .5, v.m.material.color.getHex()); } }
    else if (k === 'e') { boom(e[1], e[2], e[3], e[4], e[5]); SFX.boom(vol(e[1], e[3]) * Math.min(1, e[4] / 4)); }
    else if (k === 'h') { if (e[1] === G.myId) { hitT = .18; $('hitm').style.color = e[4] ? '#ff4040' : '#fff'; e[4] ? SFX.crit() : SFX.mark(); } if (e[2] === G.myId) { vigT = Math.min(1, vigT + .25 + e[3] / 150); SFX.ouch(); } }
    else if (k === 'k') {
      const v = S.players[e[2]]; if (!v) return; addFeed((e[1] >= 0 ? pname(e[1]) + ' ⚔ ' : '☠ ') + pname(e[2]));
      if (e[1] === G.myId && e[2] !== G.myId) { banner('Knocked out ' + v.name + '!', '#ffc93c', 1.6); SFX.ko(); }
      if (e[2] === G.myId) { G.killer = e[1]; SFX.bad(); }
      boom(v.x, v.y + 1, v.z, 1.6, TEAM[v.team]);
    }
    else if (k === 'a') { const p = S.players[e[1]]; if (p) SFX.abil(p.id === G.myId ? .7 : vol(p.x, p.z) * .5); }
    else if (k === 'u') { const p = S.players[e[1]]; if (!p) return; const u = H[p.hero].ult; SFX.ult(p.id === G.myId ? 1 : Math.max(.35, vol(p.x, p.z))); addFeed(pname(p.id) + ': ' + u.icon + ' ' + esc(u.name) + '!'); ringFx(p.x, p.y + .1, p.z, 3, TEAM[p.team], .7); if (m && p.team !== m.team) banner(p.name + ' used ' + u.name + '!', '#ff8a7a', 1.6); }
    else if (k === 'b') { const p = S.players[e[1]]; if (!p) return; ringFx(p.x, p.y + .2, p.z, 1, e[2], .6, 1.8); if (p.id === G.myId) { healT = .6; SFX.heal(.7); } }
    else if (k === 'w') { const p = S.players[e[1]]; if (p) { ringFx(p.x, p.y + .2, p.z, e[2], e[3], .4); SFX.boom(vol(p.x, p.z) * .7); } }
    else if (k === 's') {
      const d = new THREE.Mesh(new THREE.CircleGeometry(e[4], 30), glow(e[6], .3)); d.rotation.x = -Math.PI / 2; d.position.set(e[1], e[2] + .08, e[3]); addFx(d, e[5], q => { d.material.opacity = .2 + .35 * q; });
      const r = new THREE.Mesh(ball, glow(e[6], 1)); r.scale.setScalar(1.3); addFx(r, e[5], q => { r.position.set(e[1] + (1 - q) * 12, e[2] + (1 - q) * 45, e[3] + (1 - q) * 6); }); SFX.ult(vol(e[1], e[3]) * .6);
    }
    else if (k === 'l') { const p = S.players[e[1]]; if (p) { tracer(muzzle(p), [e[2], e[3], e[4]], e[5], 1.4, .5); SFX.boom(vol(p.x, p.z)); } }
    else if (k === 'tt') { const d = S.deps.find(q => q.id === e[1]); if (d) { tracer([d.x, d.y + .9, d.z], [e[2], e[3], e[4]], TEAM[d.team]); SFX.hit(vol(d.x, d.z) * .35); } }
    else if (k === 'dx') boom(e[2], e[3] + 1, e[4], 1.5, 0xffffff);
    else if (k === 'rl') { if (e[1] === G.myId) SFX.reload(); }
    else if (k === 'go') { banner('GO!', '#59e08a', 1.5); SFX.cap(); if (G.overlay === 'pick' && S.modeId !== 'range') closeOverlay(); }
    else if (k === 'cap') { banner(TNAME[e[1]] + ' took the point!', hex(TEAM[e[1]])); m && e[1] === m.team ? SFX.cap() : SFX.bad(); }
    else if (k === 'round') { banner(e[1] === 2 ? 'Round drawn' : TNAME[e[1]] + ' wins the round!', e[1] === 2 ? '#fff' : hex(TEAM[e[1]]), 2.5); m && e[1] === m.team ? SFX.cap() : SFX.bad(); }
    else if (k === 'move') { banner('The point moved!', '#ffc93c'); SFX.cap(); }
    else if (k === 'kit') { if (e[1] === G.myId) { SFX.cap(); banner('+80 health', '#59e08a'); } }
    else if (k === 'coin') { if (e[1] === G.myId) SFX.cap(); }
    else if (k === 'cp') { banner('Checkpoint! More time added', '#ffc93c'); SFX.cap(); }
    else if (k === 'take') { const p = S.players[e[2]]; banner((p ? p.name : '?') + ' took the ' + TNAME[e[1]] + ' flag!', hex(TEAM[1 - e[1]])); m && e[1] === m.team ? SFX.bad() : SFX.cap(); }
    else if (k === 'drop') banner('The ' + TNAME[e[1]] + ' flag was dropped', '#fff', 1.5);
    else if (k === 'ret') banner('The ' + TNAME[e[1]] + ' flag is back home', hex(TEAM[e[1]]), 1.5);
    else if (k === 'score') { banner(TNAME[e[1]] + ' scored!', hex(TEAM[e[1]])); m && e[1] === m.team ? SFX.cap() : SFX.bad(); }
    else if (k === 'over') endMatch(e[1]);
  }

  /* ================= HUD ================= */
  let hudKey = '', objT = 0;
  function drawHud(dt) {
    const m = me(); if (!m) return; const h = H[m.hero];
    feed.forEach(f => f.t -= dt); if (feed.length && feed[0].t <= 0) { feed.shift(); drawFeed(); }
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
    hitT = Math.max(0, hitT - dt); $('hitm').style.opacity = hitT > 0 ? 1 : 0; vigT = Math.max(0, vigT - dt * .9); $('vig').style.opacity = Math.min(.8, vigT); healT = Math.max(0, healT - dt); $('healv').style.opacity = healT;
    const w = h.weapon, fxs2 = [], f = m.fx;
    if (f.stun) fxs2.push('STUNNED'); if (f.root) fxs2.push('HELD'); if (f.slow) fxs2.push('SLOWED'); if (f.invis) fxs2.push('INVISIBLE'); if (f.invuln) fxs2.push('SAFE'); if (f.dmg) fxs2.push('POWERED UP'); if (f.dr) fxs2.push('ARMORED'); if (f.speed) fxs2.push('FAST'); if (m.nextHero >= 0) fxs2.push('Next: ' + H[m.nextHero].name);
    const key = [m.hero, Math.ceil(m.hp), Math.round(m.shield), m.maxHp, m.ammo, m.reload > 0 ? 1 : 0, Math.ceil(m.cd[0]), Math.ceil(m.cd[1]), Math.floor(m.ult), fxs2.join(), m.alive ? 1 : Math.ceil(m.respawn), m.team, f.noammo ? 1 : 0].join('|');
    if (key !== hudKey) {
      hudKey = key;
      $('tAlt').style.display = h.alt ? '' : 'none';
      $('meIcon').innerHTML = '<img src="portraits/' + h.id + '.webp?v=4" alt="">'; $('meIcon').style.borderColor = hex(TEAM[m.team]); $('team').innerHTML = 'You are on the <span class="t' + m.team + '">' + TNAME[m.team] + '</span> team';
      $('hpNum').innerHTML = Math.ceil(m.hp + m.shield) + ' <small>/ ' + m.maxHp + ' &nbsp;' + esc(h.name) + '</small>';
      const tot = Math.max(m.maxHp, m.hp + m.shield); $('hpFill').style.width = (m.hp / tot * 100) + '%'; $('shFill').style.left = (m.hp / tot * 100) + '%'; $('shFill').style.width = (m.shield / tot * 100) + '%';
      $('meFx').textContent = fxs2.join(' · ');
      $('ammo').innerHTML = m.reload > 0 ? '<small>Reloading</small>' : w.ammo && !f.noammo ? m.ammo + ' <small>/ ' + w.ammo + '</small>' : '∞'; $('gunName').textContent = w.name;
      [h.a1, h.a2].forEach((a, i) => { const s = $('s' + i); setIcon(s, GC.icon(h, 'a' + (i + 1))); s.classList.toggle('cd', m.cd[i] > 0); s.children[1].textContent = Math.ceil(m.cd[i]); });
      const u = $('ultSlot'); setIcon(u, GC.icon(h, 'ult')); u.classList.toggle('cd', m.ult < 100); u.classList.toggle('ready', m.ult >= 100); u.children[1].textContent = Math.floor(m.ult) + '%';
      if (m.ult >= 100 && !G.ultWas) SFX.ready(); G.ultWas = m.ult >= 100;
      $('dead').classList.toggle('on', !m.alive && !S.over); if (!m.alive) { $('deadN').textContent = Math.max(1, Math.ceil(m.respawn)); $('deadBy').textContent = G.killer >= 0 && S.players[G.killer] ? 'Knocked out by ' + S.players[G.killer].name : 'Knocked out'; }
    }
    objT -= dt; if (objT <= 0) { objT = .15; $('obj').innerHTML = objHTML(); $('tip').textContent = S.phase === 'setup' ? (G.touch ? 'Tap 🧑 to pick your hero' : 'Press H to pick your hero') : G.locked || NOLOCK || G.touch || G.pad ? '' : 'Click to play'; $('tip').style.display = $('tip').textContent ? '' : 'none'; if ($('board').classList.contains('on')) $('board').innerHTML = boardHTML(); if (G.overlay === 'pick') drawPickTeam(); }
  }
  const clock = t => { t = Math.max(0, Math.ceil(t)); return (t / 60 | 0) + ':' + ('0' + t % 60).slice(-2); };
  function objHTML() {
    const o = S.obj, m = me(), md = S.base, id = S.modeId, MD = GC.MODES[id] || {}; if (S.phase === 'setup') return '<div class="big">' + S.map.name + '</div><div class="note">' + MD.name + ' starts in ' + Math.ceil(S.setupT || 0) + '</div>';
    if (md === 'control') {
      const st = o.on[0] && o.on[1] ? 'Both teams are on the point!' : o.capTeam >= 0 && o.cap > 0 ? TNAME[o.capTeam] + ' is taking the point' : o.owner >= 0 ? TNAME[o.owner] + ' holds the point' : 'Stand on the point to take it';
      return '<div class="big"><span class="t0">' + Math.floor(o.score[0]) + '%</span> &nbsp;🎯&nbsp; <span class="t1">' + Math.floor(o.score[1]) + '%</span></div>' + (o.capTeam >= 0 && o.cap > 0 ? '<div class="bar"><i style="left:0;width:' + o.cap * 100 + '%;background:' + hex(TEAM[o.capTeam]) + '"></i></div>' : '') + '<div class="note">' + st + (o.pt ? ' · moves in ' + Math.ceil(o.move) : '') + '</div>';
    }
    if (id === 'tug') {
      const pc = o.prog / o.total * 100, st = o.on[0] && o.on[1] ? 'Both teams are at the cart!' : o.dir ? TNAME[o.dir > 0 ? 0 : 1] + ' is pushing the cart' : 'Stand near the cart to push it';
      return '<div class="big">🪢 ' + clock(o.time) + '</div><div class="bar" style="background:#ff5a4a"><i style="left:0;width:' + pc + '%;background:#4aa3ff"></i><i style="left:50%;width:2px;background:#fff"></i></div><div class="note">' + st + '</div>';
    }
    if (id === 'elim') return '<div class="big"><span class="t0">' + o.score[0] + '</span> &nbsp;💀&nbsp; <span class="t1">' + o.score[1] + '</span> &nbsp;<small style="font-size:16px">' + clock(o.time) + '</small></div><div class="note">Round ' + o.round + ' · <span class="t0">' + o.alive[0] + ' left</span> · <span class="t1">' + o.alive[1] + ' left</span> · first to 3 rounds</div>';
    if (id === 'coins') return '<div class="big"><span class="t0">' + o.score[0] + '</span> &nbsp;🪙&nbsp; <span class="t1">' + o.score[1] + '</span> &nbsp;<small style="font-size:16px">' + clock(o.time) + '</small></div><div class="note">Pick up coins. First to 60</div>';
    if (md === 'escort') {
      const pc = o.prog / o.total * 100, st = o.on[0] && o.on[1] ? 'Stopped! Red is in the way' : o.on[0] ? 'The cart is moving' : m.team === 0 ? 'Stand near the cart to push it' : 'Keep Blue away from the cart';
      return '<div class="big">🛒 ' + clock(o.time) + '</div><div class="bar"><i style="left:0;width:' + pc + '%;background:#4aa3ff"></i><i style="left:' + o.cpAt / o.total * 100 + '%;width:2px;background:#fff"></i></div><div class="note">' + st + '</div>';
    }
    if (md === 'ctf') { const fs = i => o.f[i].st === 0 ? 'home' : o.f[i].st === 1 ? 'TAKEN' : 'dropped'; return '<div class="big"><span class="t0">' + o.score[0] + '</span> &nbsp;🚩&nbsp; <span class="t1">' + o.score[1] + '</span> &nbsp;<small style="font-size:16px">' + clock(o.time) + '</small></div><div class="note"><span class="t0">Blue flag: ' + fs(0) + '</span> &nbsp; <span class="t1">Red flag: ' + fs(1) + '</span></div>'; }
    if (md === 'tdm') return '<div class="big"><span class="t0">' + o.score[0] + '</span> &nbsp;⚔️&nbsp; <span class="t1">' + o.score[1] + '</span> &nbsp;<small style="font-size:16px">' + clock(o.time) + '</small></div><div class="note">' + (MD.base ? MD.name + ' · ' : '') + 'First to ' + (S.rules.koTo || 25) + ' knockouts</div>';
    return '<div class="big">🎓 Training Room</div><div class="note">Press H to try another hero. Esc to leave.</div>';
  }
  function boardHTML() {
    let s = '';
    for (let t = 0; t < 2; t++) {
      const ps = S.players.filter(p => p.team === t).sort((a, b) => b.kills - a.kills); if (!ps.length) continue;
      s += '<table class="sb"><tr><th class="t' + t + '">' + TNAME[t] + ' team</th><th>Hero</th><th class="n">KOs</th><th class="n">Outs</th></tr>' + ps.map(p => '<tr class="' + (p.id === G.myId ? 'me' : '') + '"><td>' + (p.bot ? '🤖 ' : '') + esc(p.name) + '</td><td>' + face(H[p.hero]) + ' ' + esc(H[p.hero].name) + '</td><td class="n">' + p.kills + '</td><td class="n">' + p.deaths + '</td></tr>').join('') + '</table>';
    }
    return s;
  }

  /* ================= screens ================= */
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); $('hud').classList.toggle('on', G.state === 'match' || G.state === 'end'); }
  function lock() { if (NOLOCK) { G.locked = true; return; } if (G.touch) return; const c = $('c'); if (c.requestPointerLock) { try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } } }
  function unlock() { if (document.pointerLockElement) document.exitPointerLock(); G.locked = false; }
  function openOverlay(w) { G.overlay = w; unlock(); if (w === 'pick') { const m = me(); if (m) pickSel = m.nextHero >= 0 ? m.nextHero : m.hero; drawPick(); } show(w); }
  function closeOverlay() { G.overlay = null; show(null); if (G.state === 'match') lock(); }
  document.addEventListener('pointerlockchange', () => { G.locked = document.pointerLockElement === $('c'); if (!G.locked && G.state === 'match' && !G.overlay && !NOLOCK) openOverlay('pause'); });
  $('c').addEventListener('mousedown', e => { ac(); if (G.state === 'match' && !G.overlay && !G.locked) lock(); });

  /* hero picker */
  let pickSel = G.hero;
  const face = h => '<img class="face" src="portraits/' + h.id + '.webp?v=4" alt="">';
  GC.face = face;
  function pickSub() {
    if (G.browse) return 'Twenty-one heroes. Tap one to see what it does.';
    const md = GC.MODES[S.modeId] || {}; return (md.name || '') + ' · ' + S.map.name + (S.phase === 'setup' ? ' · starts in ' + Math.ceil(S.setupT || 0) : '');
  }
  function drawPickTeam() {
    const m = me(); if (G.browse || !m) { $('pkTeam').innerHTML = ''; return; }
    $('pkTeam').innerHTML = S.players.filter(p => p.team === m.team).map(p => '<div class="slotp' + (p.id === m.id ? ' me' : '') + '">' + (p.bot && S.phase === 'setup' ? '<i>…</i>' : '<img src="portraits/' + H[p.id === m.id ? pickSel : p.nextHero >= 0 ? p.nextHero : p.hero].id + '.webp?v=1" alt="">') + '<span>' + esc(p.id === m.id ? 'You' : p.bot ? 'Computer' : p.name) + '</span></div>').join('');
    $('pkSub').textContent = pickSub();
  }
  function drawPick() {
    const h = H[pickSel], setup = !G.browse && S.phase === 'setup';
    $('pkTitle').textContent = G.browse ? 'The heroes' : 'Choose your hero'; $('pkSub').textContent = pickSub();
    $('pkName').innerHTML = '<span style="color:' + GC.ROLES[h.role].color + '">' + GC.ROLES[h.role].name + '</span><b>' + esc(h.name) + '</b><span style="opacity:.8">' + esc(h.genre) + '</span>';
    $('pickGrid').innerHTML = ['tank', 'damage', 'support'].map(r => '<div class="role"><h3 style="color:' + GC.ROLES[r].color + '"><img src="art/ui/role_' + r + '.webp?v=1" alt="">' + GC.ROLES[r].name + '</h3><div class="cards">' + H.filter(q => q.role === r).map(q => '<div class="card' + (q.i === pickSel ? ' sel' : '') + '" data-h="' + q.i + '" title="' + esc(q.name) + '"><img src="portraits/' + q.id + '.webp?v=4" alt="' + esc(q.name) + '"></div>').join('') + '</div></div>').join('');
    const ab = (key, a, slot) => '<div class="ab"><kbd>' + key + '</kbd><div><b>' + (slot ? GC.icon(h, slot) : a.icon || '') + ' ' + esc(a.name) + '</b><span>' + esc(a.text || '') + '</span></div></div>';
    $('pickText').innerHTML = '<div class="genre">' + h.hp + ' health · ' + esc(GC.ROLES[h.role].text) + '</div><p>' + esc(h.blurb) + '</p>' +
      ab('Click', h.weapon) + (h.alt ? ab('Right click', h.alt, 'alt') : '') + ab('Shift', h.a1, 'a1') + ab('E', h.a2, 'a2') + ab('Q', h.ult, 'ult') + (h.jumps ? '<p>Can jump twice.</p>' : '');
    const ready = setup && G.ready === pickSel;
    $('pkGo').innerHTML = '<button class="big" id="bPickGo">' + (G.browse ? 'Back' : ready ? 'Ready ✓' : setup ? 'Ready as ' + esc(h.name) : 'Play as ' + esc(h.name)) + '</button>' + (ready ? '<span>Waiting for the match to start. You can still change your mind.</span>' : '');
    $('bPickGo').onclick = () => { if (G.browse) { G.browse = false; show('title'); return; } chooseHero(pickSel); if (S.phase === 'setup') { G.ready = pickSel; drawPick(); } else closeOverlay(); };
    drawPickTeam();
  }
  $('pickGrid').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { pickSel = +c.dataset.h; drawPick(); } });
  $('pickGrid').addEventListener('dblclick', e => { const c = e.target.closest('.card'); if (c && !G.browse) { pickSel = +c.dataset.h; $('bPickGo').click(); } });
  let pv = null;
  function drawPreview(dt) {
    if (G.overlay !== 'pick' && !G.browse) return;
    if (!pv) { pv = { r: new THREE.WebGLRenderer({ canvas: $('pv'), antialias: true, alpha: true }), s: new THREE.Scene(), c: new THREE.PerspectiveCamera(30, 1, .1, 60), g: null, key: '', w: 0, h: 0 }; pv.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); pv.s.add(new THREE.HemisphereLight(0xffffff, 0x555577, 1)); const l = new THREE.DirectionalLight(0xffffff, .7); l.position.set(3, 5, 4); pv.s.add(l); }
    { const w = window.innerWidth, hh = window.innerHeight; if (w !== pv.w || hh !== pv.h) { pv.w = w; pv.h = hh; pv.r.setSize(w, hh, false); pv.c.aspect = w / hh; pv.c.updateProjectionMatrix(); const wide = w / hh > 1.25; pv.c.position.set(wide ? -.5 : 0, 1.55, wide ? 6.6 : 8.2); pv.c.lookAt(wide ? -.5 : 0, wide ? .42 : .35, 0); } }
    const h = H[pickSel], m = me(), team = !G.browse && m ? m.team : 0, key = h.id + team + (GC.hasModel(h.id) ? 'm' : '');
    if (key !== pv.key) { const ry = Math.PI + .45; if (pv.g) pv.s.remove(pv.g); pv.g = GC.buildHero(h, TEAM[team]); pv.g.rotation.y = ry; pv.g.scale.setScalar(1.75 / h.h); pv.g.parts.armR.rotation.x = 1.25; if (pv.g.parts.two) pv.g.parts.armL.rotation.x = 1.25; pv.s.add(pv.g); pv.key = key; }
    pv.g.rotation.y = Math.PI + .45 + Math.sin(performance.now() * .0006) * .45; if (pv.g.rig) pv.g.rig.update(dt, 2, 0, 0); pv.r.render(pv.s, pv.c);
  }
  function chooseHero(i) { G.hero = i; store('hero', i); const mem = G.members.find(q => q.key === 'host'); if (G.host) { if (mem) mem.hero = i; S.pickHero(me(), i); } else Net.send({ t: 'hero', h: i }); }

  /* lobby */
  function drawLobby() {
    $('codeBox').style.display = G.online ? 'flex' : 'none'; $('codeTxt').textContent = Net.code || '';
    { const n = G.members.length, rows = G.members.map(m => '<div><span>' + esc(m.name) + '</span><small>' + (m.key === 'host' ? 'host' : '') + '</small></div>'); for (let i = n; i < 10; i++) rows.push('<div class="open">' + (G.set.bots ? 'Computer player' : '+') + '</div>'); $('plist').innerHTML = rows.join(''); $('pCount').textContent = 'Members: ' + n + ' of 10'; }
    { const groups = []; for (const k in GC.MODES) if (groups.indexOf(GC.MODES[k].group) < 0) groups.push(GC.MODES[k].group);
      const m = GC.MODES[G.set.mode]; if (G.tabMode !== G.set.mode || groups.indexOf(G.tab) < 0) { G.tab = m.group; G.tabMode = G.set.mode; }   /* the tab follows the chosen mode until you look at another one */
      const pic = k => 'art/ui/mode_' + (GC.MODES[k].base || k) + '.webp?v=1';
      $('lobTabs').innerHTML = groups.map(g => '<div class="tab' + (g === G.tab ? ' sel' : '') + '" data-g="' + g + '"><span>' + g + '</span></div>').join(''); $('lobTitle').textContent = G.tab;
      $('modes').innerHTML = Object.keys(GC.MODES).filter(k => GC.MODES[k].group === G.tab).map(k => '<div class="mode' + (G.set.mode === k ? ' sel' : '') + '" data-m="' + k + '"><div class="ic"><img src="' + pic(k) + '" alt=""></div><div><b>' + GC.MODES[k].name + '</b><small>' + (G.set.mode === k ? 'Selected' : GC.mapsFor(k).length + ' arena' + (GC.mapsFor(k).length > 1 ? 's' : '')) + '</small></div></div>').join('');
      $('modeInfo').innerHTML = '<b>' + m.name + '</b>' + m.text;
      const mk = G.set.map && GC.MAPS[G.set.map] ? G.set.map : null, sp = mk && GC.MAPS[mk].skyPic; $('arenaPic').style.backgroundImage = sp ? 'url(art/sky/' + sp + '.webp?v=1)' : 'url(art/ui/menubg.webp?v=1)'; $('arenaName').textContent = mk ? GC.MAPS[mk].name : 'Any arena'; $('arenaMode').textContent = m.name; }
    $('segMap').innerHTML = '<button data-v="random">Any arena</button>' + GC.mapsFor(G.set.mode).map(k => '<button data-v="' + k + '"' + (GC.MAPS[k].skyPic ? ' style="background-image:url(art/ui/sky_' + GC.MAPS[k].skyPic + '.webp?v=1)"' : '') + '>' + GC.MAPS[k].name + '</button>').join(''); document.querySelectorAll('#segMap button').forEach(b => b.classList.toggle('sel', b.dataset.v === (G.set.map || 'random')));
    document.querySelectorAll('#segBots button').forEach(b => b.classList.toggle('sel', +b.dataset.v === G.set.bots)); document.querySelectorAll('#segDiff button').forEach(b => b.classList.toggle('sel', +b.dataset.v === G.set.diff));
    $('bStart').style.display = G.host ? '' : 'none'; $('lobbyMsg').textContent = G.host ? (G.online ? 'Share the code, then start when everyone is in.' : '') : 'Waiting for the host to start the match.';
  }
  function sendLobby(to) { const m = { t: 'lobby', members: G.members.map(q => ({ key: q.key, name: q.name })), set: G.set, code: Net.code }; if (to) Net.sendTo(to, m); else Net.broadcast(m); }
  function toLobby() { G.state = 'lobby'; unlock(); G.overlay = null; show('lobby'); drawLobby(); if (G.host && G.online) sendLobby(); }
  $('lobTabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) { G.tab = t.dataset.g; drawLobby(); } });
  $('modes').addEventListener('click', e => { const c = e.target.closest('.mode'); if (c && G.host) { G.set.mode = c.dataset.m; G.set.map = 'random'; drawLobby(); if (G.online) sendLobby(); } });
  for (const [id, k] of [['segBots', 'bots'], ['segDiff', 'diff']]) $(id).addEventListener('click', e => { if (e.target.dataset.v != null && G.host) { G.set[k] = +e.target.dataset.v; drawLobby(); if (G.online) sendLobby(); } });
  $('segMap').addEventListener('click', e => { if (e.target.dataset.v != null && G.host) { G.set.map = e.target.dataset.v; drawLobby(); if (G.online) sendLobby(); } });
  function myName() { let n = $('nameIn').value.trim().slice(0, 14); if (!n) n = 'Player' + (100 + Math.random() * 900 | 0); G.name = n; store('name', n); return n; }
  $('nameIn').value = G.name;
  $('bSolo').onclick = () => { ac(); Net.leave(true); G.host = true; G.online = false; G.members = [{ key: 'host', name: myName(), hero: G.hero }]; toLobby(); };
  $('bHost').onclick = () => { ac(); $('titleMsg').textContent = 'Opening a match...'; const n = myName(); Net.host(code => { G.host = true; G.online = true; G.members = [{ key: 'host', name: n, hero: G.hero }]; $('titleMsg').textContent = ''; toLobby(); }); };
  $('bJoin').onclick = () => { ac(); const code = $('codeIn').value.trim().toUpperCase(); if (code.length < 4) { $('titleMsg').textContent = 'Type the code your friend gave you.'; return; } $('titleMsg').textContent = 'Joining...'; const n = myName(); G.lastRx = Date.now(); Net.join(code, () => { G.host = false; G.online = true; $('titleMsg').textContent = ''; Net.send({ t: 'hi', name: n, h: G.hero, k: TOK }); }); };
  $('bHeroes').onclick = () => { G.browse = true; pickSel = G.hero; drawPick(); show('pick'); };
  $('bLobbyBack').onclick = () => leave(); $('bLeave').onclick = () => leave(); $('bEndLeave').onclick = () => leave();
  $('bResume').onclick = () => closeOverlay(); $('bPickHero').onclick = () => openOverlay('pick');
  $('sens').value = G.sens; $('sens').oninput = e => { G.sens = +e.target.value; store('sens', G.sens); };
  $('bAgain').onclick = () => { if (G.host) toLobby(); };
  /* every browser keeps a private seat ticket, so the host can hand a returning player their own spot back */
  const TOK = (() => { const mk = Math.random().toString(36).slice(2) + Date.now().toString(36); try { const t = sessionStorage.getItem('grimvale.seat'); if (t) return t; sessionStorage.setItem('grimvale.seat', mk); } catch (e) { } return mk; })();
  let rj = null;
  const rjOff = () => { if (rj) { clearTimeout(rj.t); rj = null; } $('rejoin').classList.remove('on'); };
  /* the link to the host dropped without anyone choosing to leave: keep knocking until we are back in */
  function rejoin() {
    const code = rj ? rj.code : Net.code; if (!code || G.host) { rjOff(); return leave('Lost the connection to the match.'); }
    if (!rj) { rj = { code, until: Date.now() + 30000, n: 0 }; $('rejoin').classList.add('on'); }
    if (Date.now() > rj.until) { rjOff(); leave('Lost the connection to the match. Press Join to try again.'); $('codeIn').value = code; return; }
    clearTimeout(rj.t); rj.t = setTimeout(() => { if (!rj) return; G.lastRx = Date.now(); Net.join(code, () => { G.host = false; G.online = true; Net.send({ t: 'hi', name: G.name || myName(), h: G.hero, k: TOK }); }); }, rj.n++ ? 1500 : 150);
  }
  setInterval(() => {
    if (!G.online) return;
    if (G.host) Net.broadcast({ t: 'ka' }); else { Net.send({ t: 'ka' }); if (!rj && G.state !== 'menu' && Date.now() - (G.lastRx || 0) > 10000) rejoin(); }
  }, 2000);
  function leave(msg) { rjOff(); if (G.host && G.online) Net.broadcast({ t: 'bye' }); Net.leave(true); G.state = 'menu'; G.online = false; G.host = true; G.overlay = null; unlock(); show('title'); $('titleMsg').textContent = msg || ''; }

  /* ================= starting and ending a match ================= */
  const roster = () => S.players.map(p => [p.name, p.team, p.hero, p.bot ? 1 : 0]);
  function hostStart() {
    S.start({ mode: G.set.mode, map: G.set.map, bots: !!G.set.bots, diff: G.set.diff, humans: G.members.map(m => ({ name: m.name, key: m.key, remote: m.key !== 'host', hero: m.hero == null ? 5 : m.hero })) });
    G.myId = S.players.find(p => p.key === 'host').id; for (const q of G.members) { const p = S.players.find(p => p.key === q.key); if (p) p.tok = q.tok || null; }
    for (const p of S.players) if (p.remote) Net.sendTo(p.key, { t: 'start', mode: S.modeId, map: S.mapId, you: p.id, ro: roster() });
    S.rosterDirty = false; enterMatch();
    for (const im of S.imp.splice(0)) { const p = S.players[im[0]]; if (p && p.remote) Net.sendTo(p.key, { t: 'i', m: im[1] }); }
  }
  $('bStart').onclick = () => { if (G.host) hostStart(); };
  function guestStart(m) {
    S.setMode(m.mode); S.mapId = GC.MAPS[m.map] ? m.map : GC.pickMap(m.mode); S.map = GC.MAPS[S.mapId]; S.players = []; S.deps = []; S.zones = []; S.projs = []; S.over = null; S.obj = {}; S.phase = 'setup'; S.setupT = 0; applyRoster(m.ro); S.rebuildSolids();
    G.myId = m.you; S.MODE[S.modeId].init(); enterMatch(m.back);
  }
  function setIcon(s, ic) { if (s.dataset.ic !== ic) { s.dataset.ic = ic; s.firstElementChild.innerHTML = ic; } }   /* only touch the picture when it changes */
  function applyRoster(ro) {
    ro.forEach((r, i) => { let p = S.players[i]; if (!p) { p = S.players[i] = S.mkPlayer(i, r[0], r[1], r[2], r[3]); S.setHero(p, r[2]); } p.name = r[0]; p.team = r[1]; p.bot = !!r[3]; if (p.hero !== r[2]) S.setHero(p, r[2]); });
  }
  function enterMatch(back) { G.state = 'match'; G.killer = -1; G.ultWas = false; feed = []; drawFeed(); hudKey = ''; buildWorld(); const m = me(); camY = m.y + m.eye; G.browse = false; G.ready = null; if (back) closeOverlay(); else openOverlay('pick'); }
  function endMatch(winner) {
    if (G.state !== 'match') return; G.state = 'end'; S.over = S.over || { winner }; unlock(); G.overlay = null; const m = me(), won = winner === m.team;
    $('endTitle').textContent = winner === 2 ? 'DRAW' : S.modeId === 'range' ? 'DONE' : won ? 'VICTORY!' : 'DEFEAT'; $('endTitle').className = winner === 2 ? '' : won || S.modeId === 'range' ? 'win' : 'lose';
    $('endSub').textContent = winner === 2 ? 'Nobody wins this one.' : TNAME[winner] + ' team wins ' + GC.MODES[S.modeId].name + '.'; $('endBoard').innerHTML = boardHTML();
    $('bAgain').style.display = G.host ? '' : 'none'; $('endMsg').textContent = G.host ? '' : 'Waiting for the host to pick the next match.'; won ? SFX.cap() : SFX.bad(); show('end');
  }

  /* ================= online: what the host and guests say to each other ================= */
  const r2 = v => Math.round(v * 100) / 100, KIND = ['barrier', 'dome', 'wall', 'sprout', 'turret'], FLAGS = ['invis', 'stun', 'invuln', 'dmg', 'slow', 'big', 'dr', 'root', 'ultw', 'speed', 'lock', 'noammo', 'dmgz'];
  let evOut = [], snapT = 0, inT = 0, wallKey = '';
  function snapshot() {
    return {
      t: 's', ph: S.phase === 'setup' ? 1 : 2, st: r2(S.setupT || 0),
      pl: S.players.map(p => { let f = p.alive ? 1 : 0; FLAGS.forEach((k, i) => { if (p.fx[k]) f |= 2 << i; }); return [r2(p.x), r2(p.y), r2(p.z), r2(p.yaw), r2(p.pitch), Math.ceil(p.hp), Math.round(p.shield), f, Math.floor(p.ult), p.beam, p.kills, p.deaths, Math.round(p.respawn * 10) / 10]; }),
      dp: S.deps.map(d => [d.id, KIND.indexOf(d.kind), d.team, r2(d.x), r2(d.y), r2(d.z), r2(d.yaw || 0), d.w || d.wx || d.r || 0, d.kind === 'wall' ? d.wz : d.h || 0, d.kind === 'wall' ? d.h : 0]),
      zn: S.zones.map(z => [z.id, z.team, r2(z.x), r2(z.y), r2(z.z), z.r, z.color]), ob: S.obj, ev: evOut
    };
  }
  function applySnap(m) {
    if (m.pl.length !== S.players.length) return;
    S.phase = m.ph === 1 ? 'setup' : 'play'; S.setupT = m.st;
    m.pl.forEach((a, i) => {
      const p = S.players[i], mine = i === G.myId, was = p.alive;
      if (!mine) { p.vx = (a[0] - p.x) * 20; p.vz = (a[2] - p.z) * 20; p.x = a[0]; p.y = a[1]; p.z = a[2]; p.yaw = a[3]; p.pitch = a[4]; }
      p.hp = a[5]; p.shield = a[6]; p.alive = !!(a[7] & 1); p.fx = {}; FLAGS.forEach((k, j) => { if (a[7] & (2 << j)) p.fx[k] = { t: 1, v: 1 }; });
      p.ult = a[8]; p.beam = a[9]; p.kills = a[10]; p.deaths = a[11]; p.respawn = a[12];
      if (mine && was && !p.alive) { p.dash = null; p.vx = p.vy = p.vz = 0; }
    });
    S.deps = m.dp.map(a => { const k = KIND[a[1]], d = { id: a[0], kind: k, team: a[2], x: a[3], y: a[4], z: a[5], yaw: a[6] }; if (k === 'wall') { d.wx = a[7]; d.wz = a[8]; d.h = a[9]; } else if (k === 'dome') d.r = a[7]; else { d.w = a[7]; d.h = a[8]; } return d; });
    const wk = S.deps.filter(d => d.kind === 'wall').map(d => d.id).join(); if (wk !== wallKey) { wallKey = wk; S.rebuildSolids(); }
    S.zones = m.zn.map(a => ({ id: a[0], team: a[1], x: a[2], y: a[3], z: a[4], r: a[5], color: a[6] })); S.obj = m.ob;
    if (m.me) { const p = me(); p.cd = m.me.cd; p.ammo = m.me.am; p.reload = m.me.rl; p.sm = m.me.sm; p.nextHero = m.me.nh; }
    for (const e of m.ev) onEvent(e);
  }
  function hostNet(dt) {
    for (const im of S.imp.splice(0)) { const p = S.players[im[0]]; if (p && p.remote) Net.sendTo(p.key, { t: 'i', m: im[1] }); }
    const now = performance.now(); for (const p of S.players) if (p.remote && p.key && now - (p.seen || now) > 12000) Net.onLeave(p.key);
    if (S.rosterDirty) { S.rosterDirty = false; Net.broadcast({ t: 'r', ro: roster() }); }
    snapT -= dt; if (snapT > 0 && !S.over) return; snapT = .05;
    const s = snapshot();
    for (const p of S.players) if (p.remote) { s.me = { cd: [r2(p.cd[0]), r2(p.cd[1])], am: p.ammo, rl: r2(Math.max(0, p.reload)), sm: r2(p.sm), nh: p.nextHero }; Net.sendTo(p.key, s); }
    evOut = [];
  }
  function addHuman(name, key) {
    const n = [0, 1].map(t => S.players.filter(p => p.team === t).length); if (n[0] + n[1] >= 10) return null;
    const p = S.mkPlayer(S.players.length, name, S.modeId === 'range' ? 0 : n[0] <= n[1] ? 0 : 1, 5, false); p.remote = true; p.key = key; S.setHero(p, 5); S.players.push(p); S.rosterDirty = true; return p;
  }
  function hostMsg(from, m) {
    if (m.t === 'hi') {
      if (G.members.find(q => q.key === from)) return;
      const name = String(m.name || 'Player').slice(0, 14), tok = m.k ? String(m.k).slice(0, 40) : null;
      /* the same player knocking again before we noticed their old link was dead: drop the old link, keep the seat */
      const old = tok && G.members.find(q => q.tok === tok);
      if (old) { const c = Net.conns[old.key]; delete Net.conns[old.key]; if (c) { try { c.close(); } catch (e) { } } G.members.splice(G.members.indexOf(old), 1); const op = S.players.find(q => q.key === old.key); if (op) op.key = null; }
      if (G.members.length >= 10) { Net.sendTo(from, { t: 'full' }); return; }
      G.members.push({ key: from, name, tok, hero: H[m.h] ? m.h : 5 });
      if (G.state === 'match' && !S.over) {
        const mine = tok && S.players.find(q => q.tok === tok && !q.key && q.id !== G.myId);
        if (mine) { S.seat(mine, name, from); mine.seen = performance.now(); S.rosterDirty = false; Net.broadcast({ t: 'r', ro: roster() }, from); Net.sendTo(from, { t: 'start', mode: S.modeId, map: S.mapId, you: mine.id, ro: roster(), back: 1 }); addFeed(esc(name) + ' is back'); return; }
        const p = S.takeBot(name, from) || addHuman(name, from); if (p) { p.tok = tok; S.rosterDirty = false; Net.broadcast({ t: 'r', ro: roster() }, from); Net.sendTo(from, { t: 'start', mode: S.modeId, map: S.mapId, you: p.id, ro: roster() }); addFeed(esc(name) + ' joined'); return; } }
      sendLobby(); if (G.state === 'lobby') drawLobby();
    } else if (m.t === 'in') {
      const p = S.players.find(q => q.key === from); if (!p || !m.p) return; p.seen = performance.now();
      if (m.q === p.tpSeq) { const dtn = Math.max(.02, S.time - (p.inT || 0)); p.inT = S.time; p.vx = (m.p[0] - p.x) / dtn; p.vz = (m.p[2] - p.z) / dtn; p.x = +m.p[0] || 0; p.y = +m.p[1] || 0; p.z = +m.p[2] || 0; p.onGround = !!m.g; }
      p.yaw = +m.p[3] || 0; p.pitch = Math.max(-1.55, Math.min(1.55, +m.p[4] || 0)); p.inp.fire = !!(m.b & 1); p.inp.alt = !!(m.b & 2); p.inp.mx = m.m ? +m.m[0] || 0 : 0; p.inp.mz = m.m ? +m.m[1] || 0 : 0;
      if (m.a) for (const s of m.a) if (s >= 0 && s <= 3 && p.inp.press.length < 8) p.inp.press.push(s | 0);
    } else if (m.t === 'ka') { const p = S.players.find(q => q.key === from); if (p) p.seen = performance.now(); }
    else if (m.t === 'hero') { const p = S.players.find(q => q.key === from), mem = G.members.find(q => q.key === from); if (mem && H[m.h]) mem.hero = m.h; if (p && G.state === 'match') S.pickHero(p, m.h | 0); }
  }
  function guestMsg(m) {
    if (m.t === 'lobby' || m.t === 'start' || m.t === 'full') rjOff();
    if (m.t === 'bye') { rjOff(); leave('The host closed the match.'); }
    else if (m.t === 'lobby') { G.members = m.members; G.set = m.set; Net.code = m.code || Net.code; toLobby(); }
    else if (m.t === 'start') guestStart(m);
    else if (m.t === 'full') leave('That match is full.');
    else if (G.state !== 'match' && G.state !== 'end') return;
    else if (m.t === 's') applySnap(m);
    else if (m.t === 'i') { const p = me(); if (p) S.applyImp(p, m.m); }
    else if (m.t === 'r') applyRoster(m.ro);
  }
  Net.onMessage = (from, m) => { if (!m || !m.t) return; G.lastRx = Date.now(); if (G.host) hostMsg(from, m); else guestMsg(m); };
  Net.onLeave = id => { const i = G.members.findIndex(q => q.key === id); if (i < 0) return; if (Net.conns[id]) { try { Net.conns[id].close(); } catch (e) { } delete Net.conns[id]; } const nm = G.members[i].name; G.members.splice(i, 1); const p = S.players.find(q => q.key === id); if (p && (G.state === 'match' || G.state === 'end')) { p.key = null; S.toBot(p); addFeed(esc(nm) + ' left'); } if (G.state === 'lobby') { drawLobby(); sendLobby(); } };
  Net.onStatus = (s, msg) => { const lost = !G.host && (rj || (G.online && G.state !== 'menu')); if (s === 'error') { if (lost) rejoin(); else if (G.state === 'menu' || !G.host) leave(msg); else $('lobbyMsg').textContent = msg; } else if (s === 'closed') { if (lost) rejoin(); else leave(msg); } };

  /* ================= keys and mouse ================= */
  const PRESS = { ShiftLeft: 0, ShiftRight: 0, KeyE: 1, KeyQ: 2, KeyR: 3 };
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return; if (G.state !== 'match') return;
    if (e.code === 'Tab') { e.preventDefault(); G.keys.Tab = true; $('board').innerHTML = boardHTML(); $('board').classList.add('on'); return; }
    if (e.code === 'Escape' && NOLOCK) { G.overlay ? closeOverlay() : openOverlay('pause'); return; }
    if (e.code === 'KeyH' && !e.repeat) { G.overlay === 'pick' ? closeOverlay() : openOverlay('pick'); return; }
    if (G.overlay) return;
    G.keys[e.code] = true; if (e.code in PRESS && !e.repeat) G.press.push(PRESS[e.code]); if (e.code === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', e => { G.keys[e.code] = false; if (e.code === 'Tab') $('board').classList.remove('on'); });
  window.addEventListener('blur', () => { G.keys = {}; G.mouse = [false, false, false]; });
  document.addEventListener('mousemove', e => {
    const m = me(); if (G.state !== 'match' || G.overlay || !m) return; if (!G.locked || (NOLOCK && !(e.buttons & 4) && !G.dragLook)) return;
    m.yaw -= e.movementX * .0023 * G.sens; m.pitch = Math.max(-1.5, Math.min(1.5, m.pitch - e.movementY * .0023 * G.sens));
  });
  $('c').addEventListener('mousedown', e => { if (G.locked) G.mouse[e.button] = true; }); window.addEventListener('mouseup', e => { G.mouse[e.button] = false; });
  window.addEventListener('contextmenu', e => { if (G.state === 'match') e.preventDefault(); });
  function readInput() {
    const m = me(), inp = m.inp, on = !G.overlay && (G.locked || NOLOCK || G.touch || G.pad), K = G.keys; G.canPlay = on;
    const clamp = v => Math.max(-1, Math.min(1, v));
    inp.mx = on ? clamp((K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + T.mx + PAD.mx) : 0; inp.mz = on ? clamp((K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + T.mz + PAD.mz) : 0;
    inp.jump = on && (!!K.Space || T.jump || PAD.jump); inp.fire = on && (G.mouse[0] || T.fire || PAD.fire); inp.alt = on && (G.mouse[2] || T.alt || PAD.alt);
    if (!on) G.press.length = 0;
  }

  /* ---- touch: left thumb moves, dragging anywhere else looks, round buttons do the rest ---- */
  const T = { mx: 0, mz: 0, fire: false, alt: false, jump: false, stick: null, look: null, held: {} };
  function touchOn() { if (G.touch) return; G.touch = true; $('touch').classList.add('on'); $('hud').classList.add('touch'); }
  window.addEventListener('touchstart', () => { ac(); touchOn(); }, { passive: true });
  const stickEl = $('stick'), knob = stickEl.firstElementChild;
  function setStick(t) { const dx = t.clientX - T.stick.x, dy = t.clientY - T.stick.y, l = Math.hypot(dx, dy), k = l > 50 ? 50 / l : 1; T.mx = dx * k / 50; T.mz = -dy * k / 50; knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)'; }
  $('touch').addEventListener('touchstart', e => {
    e.preventDefault(); if (G.state !== 'match' || G.overlay) return;
    for (const t of e.changedTouches) {
      const b = t.target.closest && t.target.closest('[data-t]'), a = b && b.dataset.t;
      if (a === 'pause') openOverlay('pause'); else if (a === 'hero') openOverlay('pick'); else if (a === 'reload') G.press.push(3);
      else if (a === 'jump') { T.jump = true; T.held[t.identifier] = 'jump'; }
      else if (a === 'fire' || a === 'alt') { T[a] = true; T.held[t.identifier] = a; if (!T.look) T.look = { id: t.identifier, x: t.clientX, y: t.clientY }; }
      else if (t.clientX < window.innerWidth * .4 && !T.stick) { T.stick = { id: t.identifier, x: t.clientX, y: t.clientY }; stickEl.style.left = t.clientX + 'px'; stickEl.style.top = t.clientY + 'px'; stickEl.style.bottom = 'auto'; }
      else if (!T.look) T.look = { id: t.identifier, x: t.clientX, y: t.clientY };
    }
  }, { passive: false });
  $('touch').addEventListener('touchmove', e => {
    e.preventDefault(); const m = me();
    for (const t of e.changedTouches) {
      if (T.stick && t.identifier === T.stick.id) setStick(t);
      else if (T.look && t.identifier === T.look.id && m && G.state === 'match' && !G.overlay) { m.yaw -= (t.clientX - T.look.x) * .0055 * G.sens; m.pitch = Math.max(-1.5, Math.min(1.5, m.pitch - (t.clientY - T.look.y) * .0055 * G.sens)); T.look.x = t.clientX; T.look.y = t.clientY; }
    }
  }, { passive: false });
  const touchEnd = e => {
    for (const t of e.changedTouches) {
      if (T.stick && t.identifier === T.stick.id) { T.stick = null; T.mx = T.mz = 0; knob.style.transform = ''; stickEl.style.left = ''; stickEl.style.top = ''; stickEl.style.bottom = ''; }
      if (T.look && t.identifier === T.look.id) T.look = null;
      const a = T.held[t.identifier]; if (a) { T[a] = false; delete T.held[t.identifier]; }
    }
  };
  $('touch').addEventListener('touchend', touchEnd); $('touch').addEventListener('touchcancel', touchEnd);
  [['s0', 0], ['s1', 1], ['ultSlot', 2]].forEach(([id, slot]) => $(id).addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (G.state === 'match' && !G.overlay) G.press.push(slot); }, { passive: false }));

  /* ---- game controller ---- */
  const PAD = { mx: 0, mz: 0, fire: false, alt: false, jump: false, prev: [] };
  function readPad(dt) {
    let gp = null; const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of list) if (p && p.connected && p.buttons.length >= 10 && p.axes.length >= 4) { gp = p; break; }
    if (!gp) { PAD.mx = PAD.mz = 0; PAD.fire = PAD.alt = PAD.jump = false; return; }
    const dz = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82, now = gp.buttons.map(b => b.pressed || b.value > .4), edge = i => now[i] && !PAD.prev[i];
    const lx = dz(gp.axes[0]), ly = dz(gp.axes[1]), rx = dz(gp.axes[2]), ry = dz(gp.axes[3]);
    if (!G.pad && (lx || ly || rx || ry || now.some(Boolean))) { G.pad = true; ac(); }
    const m = me();
    if (G.state === 'match' && !G.overlay) {
      PAD.mx = lx; PAD.mz = -ly; PAD.jump = now[0]; PAD.fire = now[7]; PAD.alt = now[6];
      if (m) { m.yaw -= rx * Math.abs(rx) * 3.4 * G.sens * dt; m.pitch = Math.max(-1.5, Math.min(1.5, m.pitch - ry * Math.abs(ry) * 2.4 * G.sens * dt)); }
      if (edge(4)) G.press.push(0); if (edge(5)) G.press.push(1); if (edge(3)) G.press.push(2); if (edge(2)) G.press.push(3);
      if (edge(9)) openOverlay('pause'); else if (edge(12)) openOverlay('pick');
      $('board').classList.toggle('on', !!now[13] || !!G.keys.Tab); if (now[13] && !PAD.prev[13]) $('board').innerHTML = boardHTML();
    } else {
      PAD.mx = PAD.mz = 0; PAD.fire = PAD.alt = PAD.jump = false;
      if (G.overlay === 'pick' || G.browse) { const d = edge(15) ? 1 : edge(14) ? -1 : edge(13) ? 5 : edge(12) ? -5 : 0; if (d) { pickSel = (pickSel + d + H.length) % H.length; drawPick(); } if (edge(0)) $('bPickGo').click(); else if (edge(1) && G.overlay) closeOverlay(); }
      else if (G.overlay === 'pause') { if (edge(0) || edge(1) || edge(9)) closeOverlay(); }
      else if (edge(0)) { if (G.state === 'menu') $('bSolo').click(); else if (G.state === 'lobby' && G.host) $('bStart').click(); else if (G.state === 'end' && G.host) $('bAgain').click(); }
    }
    PAD.prev = now;
  }

  /* ================= every frame ================= */
  function hostStep(dt) {
    const m = me(); for (const s of G.press.splice(0)) m.inp.press.push(s);
    S.tick(dt);
    const evs = S.ev.splice(0); for (const e of evs) { evOut.push(e); onEvent(e); } if (evOut.length > 400) evOut.splice(0, evOut.length - 400);
    if (G.online) hostNet(dt); else { S.imp.length = 0; evOut.length = 0; S.rosterDirty = false; }
  }
  function guestStep(dt) {
    const m = me(); if (m.alive) S.control(m, dt);
    inT -= dt; if (inT <= 0 || G.press.length) { inT = .033; Net.send({ t: 'in', p: [r2(m.x), r2(m.y), r2(m.z), r2(m.yaw), r2(m.pitch)], g: m.onGround ? 1 : 0, b: (m.inp.fire ? 1 : 0) | (m.inp.alt ? 2 : 0), m: [m.inp.mx, m.inp.mz], a: G.press.splice(0), q: m.tpAck || 0 }); }
  }
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (G.state === 'match' || G.state === 'end') {
      const m = me();
      if (G.state === 'match') { readPad(dt); readInput(); if (G.host) { let left = dt; while (left > 1e-4) { const s = Math.min(.034, left); hostStep(s); left -= s; } } else guestStep(dt); }
      if (G.state === 'end') readPad(dt);
      if (G.state === 'match' || G.state === 'end') {
        updateActors(dt); updateFx(dt); syncThings(); setVM();
        const ty = m.y + m.eye * (m.fx.big ? 1.3 : 1); camY += (ty - camY) * Math.min(1, dt * 18); if (Math.abs(ty - camY) > 3) camY = ty;
        if (m.alive) { camera.position.set(m.x, camY, m.z); camera.rotation.set(m.pitch, m.yaw, 0); } else { camera.position.y += (m.y + 4.5 - camera.position.y) * Math.min(1, dt * 3); camera.rotation.x += (-.7 - camera.rotation.x) * Math.min(1, dt * 3); }
        if (vm) { vm.visible = m.alive; if (vm.rig && m.alive) vm.rig.update(dt, 0, 0, vmSwing); kick = Math.max(0, kick - dt * 9); vmSwing = Math.max(0, vmSwing - dt * 3.5); const sp = Math.hypot(m.vx, m.vz), bob = m.onGround ? Math.sin(now * .012) * .012 * Math.min(1, sp / 4) : 0; vm.position.set(0, bob - (m.reload > 0 ? .12 : 0), kick * .06); vm.rotation.set(kick * .05 + Math.sin(vmSwing * Math.PI) * -.9, Math.sin(vmSwing * Math.PI) * .7, 0); }
        const fov = 80 + (m.fx.speed ? 8 : 0); if (Math.abs(camera.fov - fov) > .2) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
        drawHud(dt);
      }
    } else { readPad(dt); camera.position.set(Math.sin(now * .0002) * 30, 14, Math.cos(now * .0002) * 30); camera.lookAt(0, 2, 0); }
    drawPreview(dt); renderer.render(scene, camera);
  }
  /* if the host's tab is hidden the picture stops, but friends are still playing: keep the match going */
  let hidLast = performance.now();
  setInterval(() => { const now = performance.now(); if (document.hidden && G.state === 'match' && G.host && G.online) { let left = Math.min(1.2, (now - hidLast) / 1000); while (left > 1e-4) { const s = Math.min(.05, left); hostStep(s); left -= s; } } hidLast = now; }, 50);

  window.addEventListener('pagehide', () => { Net.leave(true); });
  GC.loadModels();
  /* a quiet arena behind the menu */
  S.setMode('none'); S.map = GC.MAPS.arcade; buildWorld();
  show('title'); requestAnimationFrame(frame);
  G.api = { scene, camera, renderer, hostStart, chooseHero, closeOverlay, openOverlay, endMatch, toLobby, me, onEvent };
})();
