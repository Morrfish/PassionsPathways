/* POWER SURGE: the game engine. One first-person engine that changes its look, its resolution and its rules for each era. */
(function () {
  'use strict';
  const PS = window.PS, T = THREE, A = PS.art, AU = PS.audio, CUT = PS.cut;
  const CS = 2, WALL = 6, STEP = 0.65, EYE = 1.6, PR = 0.4, GRAV = 21;
  const $ = (id) => document.getElementById(id);
  const NOLOCK = /nolock/.test(location.search);
  const ENEMY_KEYS = { 2: { A: 'blockhead', B: 'hopper', C: 'wingbird' }, 3: { A: 'slime', B: 'skeleton', C: 'bat', Z: 'knight' }, 4: { A: 'zombie', B: 'hound', C: 'eye' }, 5: { A: 'trooper', B: 'brute', C: 'drone', R: 'reactor' }, 6: { A: 'rival' } };
  const SUMMON = [['invader', 'chomper'], ['blockhead', 'wingbird'], ['slime', 'bat'], ['hound', 'eye'], ['trooper', 'drone'], ['rival'], ['beatcube', 'firewall']];
  const STYLE = ['flat', 'pix', 'pix', 'poly', 'hd', 'toon', 'neon'];
  const CARDS = { 1: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1 };   // eras that have a painted title picture in img/
  const TAGS = ['xX_Blip_Xx', 'NoScopeNana', 'LagLord99', 'SweatySocks', 'Pizza4Ever', 'TurboTurtle', 'CtrlAltDefeat', 'MomSaidNo', 'BigCheese', 'WiFiWizard', 'ToastGhost', 'Sir_Respawn', 'CouchPotato', 'GG_Grandma', 'Captain_AFK', 'NoodleArms', 'PingOf999', 'SnackAttack', 'LootGoblin', 'ButtonMasher'];

  /* ---------- save ---------- */
  let save = { reached: 1, weapons: [1], sens: 1, vol: 0.7, mvol: 0.5, best: 0 };
  try { Object.assign(save, JSON.parse(localStorage.getItem('powerSurgeSave') || '{}')); } catch (e) { }
  const store = () => { try { localStorage.setItem('powerSurgeSave', JSON.stringify(save)); } catch (e) { } };

  /* ---------- globals ---------- */
  let renderer, scene, camera, vm, vctx, Wd = null, lastT = 0, locked = false, touch = false;
  const G = PS.game = { state: 'menu', level: 0, score: 0, p: null, time: 0 };
  const keys = {}, mouse = { dx: 0, dy: 0, down: false }, pad = { mx: 0, mz: 0, lx: 0, ly: 0, fire: false, jump: false, prev: {} };
  const tmp = new T.Vector3();

  function init() {
    renderer = new T.WebGLRenderer({ canvas: $('game'), antialias: false, powerPreference: 'high-performance' });
    camera = new T.PerspectiveCamera(72, 16 / 9, 0.1, 400); camera.rotation.order = 'YXZ';
    scene = new T.Scene(); vm = $('vm'); vctx = vm.getContext('2d');
    window.addEventListener('resize', resize); resize();
    bindInput(); bindMenus(); AU.setVol(save.vol, save.mvol);
    requestAnimationFrame(frame); menuBg(); CUT.preload(); A.loadModels();
  }
  function resize() {
    const w = innerWidth, h = innerHeight, era = Wd ? Wd.era : null, cvs = renderer.domElement;
    let rh = era && era.res ? Math.min(era.res, h) : Math.round(h * Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.round(rh * w / h), rh, false);
    cvs.style.imageRendering = era && era.res && era.res <= 300 ? 'pixelated' : 'auto';
    camera.aspect = w / h; camera.updateProjectionMatrix();
    vm.width = w; vm.height = h;
  }

  /* ---------- the map ---------- */
  const cellH = (cx, cz) => (cx < 0 || cz < 0 || cx >= Wd.w || cz >= Wd.h) ? WALL : Wd.H[cz * Wd.w + cx];
  const hAt = (x, z) => cellH(Math.floor(x / CS), Math.floor(z / CS));
  function ground(x, z, r) { return Math.max(hAt(x - r, z - r), hAt(x + r, z - r), hAt(x - r, z + r), hAt(x + r, z + r)); }
  function blocked(x, z, r, feet, walker) {
    for (let i = 0; i < 4; i++) { const h = hAt(x + (i & 1 ? r : -r), z + (i & 2 ? r : -r)); if (h > feet + STEP) return true; if (walker && h < -1) return true; }
    return false;
  }
  function los(x0, y0, z0, x1, y1, z1) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, d = Math.hypot(dx, dy, dz), n = Math.ceil(d / 0.6);
    for (let i = 1; i < n; i++) { const k = i / n; if (hAt(x0 + dx * k, z0 + dz * k) > y0 + dy * k) return false; }
    return true;
  }

  function buildLevel(n) {
    const def = PS.LEVELS[n], era = PS.ERAS[n], g = def.grid;
    scene = new T.Scene(); scene.background = new T.Color(era.sky);
    if (era.fog) scene.fog = new T.Fog(era.fogc, 2, era.fog);
    scene.add(new T.AmbientLight(0xffffff, era.style === 'hd' ? 0.42 : 0.75));
    const sun = new T.DirectionalLight(0xffffff, era.style === 'hd' ? 0.25 : 0.6); sun.position.set(0.5, 1, 0.3); scene.add(sun);
    Wd = { w: g.w, h: g.h, H: new Float32Array(g.w * g.h), era: era, def: def, n: n, enemies: [], shots: [], picks: [], fx: [], doors: [], marks: [], lamps: [], lampPool: [], wave: -1, waveT: 2.5, got: 0, time: 0, exit: null, feedT: 12, style: era.style, anims: [] };
    for (let z = 0; z < g.h; z++) for (let x = 0; x < g.w; x++) { const c = g.g[z][x]; Wd.H[z * g.w + x] = c === '#' || c === 'Y' ? WALL : c === '~' ? -8 : c === '.' ? 0 : (+c) * 0.6; }
    const mats = A.world(era); for (const k in mats) if (mats[k]) mats[k].side = T.DoubleSide;
    const B = { floor: { p: [], u: [], n: [] }, wall: { p: [], u: [], n: [] }, block: { p: [], u: [], n: [] } };
    const quad = (b, pts, nx, ny, nz, uv) => { for (const i of [0, 1, 2, 0, 2, 3]) { b.p.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]); b.n.push(nx, ny, nz); b.u.push(uv[i * 2], uv[i * 2 + 1]); } };
    for (let z = 0; z < g.h; z++) for (let x = 0; x < g.w; x++) {
      const h = cellH(x, z), c = g.g[z][x], x0 = x * CS, z0 = z * CS, x1 = x0 + CS, z1 = z0 + CS;
      if (c === 'Y') { quad(B.floor, [x0, 0, z0, x0, 0, z1, x1, 0, z1, x1, 0, z0], 0, 1, 0, [0, 0, 0, 1, 1, 1, 1, 0]); continue; }
      if (c !== '#' && c !== '~') quad(h > 0 ? B.block : B.floor, [x0, h, z0, x0, h, z1, x1, h, z1, x1, h, z0], 0, 1, 0, [0, 0, 0, 1, 1, 1, 1, 0]);
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + d[0], nz = z + d[1]; if (nx < 0 || nz < 0 || nx >= g.w || nz >= g.h) continue;
        const hn = cellH(nx, nz); if (hn >= h) continue;
        const cx = x0 + 1 + d[0], cz = z0 + 1 + d[1], tx = d[1], tz = -d[0];
        quad(c === '#' ? B.wall : h > 0 ? B.block : B.floor, [cx - tx, hn, cz - tz, cx + tx, hn, cz + tz, cx + tx, h, cz + tz, cx - tx, h, cz - tz], d[0], 0, d[1], [0, hn / CS, 1, hn / CS, 1, h / CS, 0, h / CS]);
      }
    }
    for (const k in B) { if (!B[k].p.length) continue; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(B[k].p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(B[k].n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(B[k].u, 2)); scene.add(new T.Mesh(geo, mats[k])); }
    if (era.ceil && mats.ceil) { mats.ceil.map.repeat.set(g.w, g.h); const c = new T.Mesh(new T.PlaneGeometry(g.w * CS, g.h * CS), mats.ceil); c.rotation.x = Math.PI / 2; c.position.set(g.w, WALL, g.h); scene.add(c); }
    decorate(era, g);
    // the player
    const sv = G.p, p = G.p = { x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, hp: 100, shield: era.shield ? 50 : 0, cd: 0, key: 0, safe: [0, 0, 0], hurtT: 9, bob: 0, recoil: 0, fireT: 9, cur: sv ? sv.cur : 1, last: 1, ammo: {} };
    for (const w of PS.WEAPONS) p.ammo[w.id] = w.ammo;
    if (save.weapons.indexOf(p.cur) < 0) p.cur = 1;
    let lights = 0;
    for (const e of g.ents) {
      const x = (e.x + 0.5) * CS, z = (e.z + 0.5) * CS, h = Math.max(0, cellH(e.x, e.z) >= WALL ? 0 : cellH(e.x, e.z));
      const ek = (ENEMY_KEYS[era.id] || {})[e.c];
      if (e.c === 'P') { p.x = x; p.z = z; p.y = h; p.yaw = e.yaw || 0; p.safe = [x, h, z]; }
      else if (ek) spawn(ek, x, z);
      else if (e.c === 'X') makeExit(x, z);
      else if (e.c === 'D') { Wd.H[e.z * g.w + e.x] = WALL; const m = new T.Mesh(new T.BoxGeometry(CS, 5, CS), new T.MeshBasicMaterial({ map: A.sprite('door', era.id)[0] })); m.position.set(x, 2.5, z); scene.add(m); Wd.doors.push({ x: x, z: z, cx: e.x, cz: e.z, mesh: m }); }
      else if (e.c === 'T') { if (era.style === 'hd') { if (lights++ < 9) { Wd.lamps.push([x, z]); if (Wd.lampPool.length < 4) { const l = new T.PointLight(0x9fdcff, 1.6, 22); scene.add(l); Wd.lampPool.push(l); } const bulb = new T.Mesh(new T.BoxGeometry(1.2, 0.08, 1.2), new T.MeshBasicMaterial({ color: 0xcfeeff })); bulb.position.set(x, WALL - 0.05, z); scene.add(bulb); if (false) { const l = new T.PointLight(0x9fdcff, 1.5, 20); l.position.set(x, 4.2, z); scene.add(l); } } } else addPick('torch', x, z, h, true); }
      else if (e.c === 't') { const tr = new T.Group(), tk = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 3, 7), new T.MeshLambertMaterial({ color: 0x7a4a1a })), lf = new T.Mesh(new T.ConeGeometry(2.1, 4.6, 8), new T.MeshLambertMaterial({ color: 0x2e9d4a })); tk.position.y = 1.5; lf.position.y = 4.6; tr.add(tk, lf); tr.position.set(x, 0, z); scene.add(tr); }
      else { const kind = { W: 'weapon', h: 'health', m: 'ammo', k: 'key', c: 'coin', s: 'star', q: 'chest' }[e.c]; if (kind) addPick(kind, x, z, h); }
    }
    if (def.storm) { const s = def.storm, m = new T.Mesh(new T.CylinderGeometry(1, 1, 60, 48, 1, true), new T.MeshBasicMaterial({ color: 0x9a3bff, transparent: true, opacity: 0.33, side: T.DoubleSide, depthWrite: false, fog: false })); m.position.set(s.x * CS, 20, s.z * CS); scene.add(m); Wd.storm = { mesh: m, x: s.x * CS, z: s.z * CS, r: s.r0 }; }
    Wd.total = Wd.enemies.filter(e => e.def.must).length; Wd.rivals0 = Wd.total;
    if (era.style === 'hd') { Wd.torch = new T.PointLight(0xffffff, 0.9, 16); scene.add(Wd.torch); }
    document.body.className = 'era' + era.id; resize();
  }

  function decorate(era, g) {
    const big = (name, x, y, z, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: A.sprite(name, era.id)[0], fog: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); };
    if (era.id === 2) { for (let i = 0; i < 16; i++) { big('cloud', i * 11 - 6, 13 + (i % 3) * 4, i % 2 ? -22 : 44, 14); big('hill', i * 12 - 4, 3, i % 2 ? 40 : -18, 22); } }
    if (era.id === 6) { for (let i = 0; i < 10; i++) big('cloud', Math.cos(i) * 150 + 45, 46 + (i % 3) * 9, Math.sin(i) * 150 + 45, 50); }
    if (era.id === 7 || era.id === 1) {
      const n = era.id === 7 ? 500 : 60, pos = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 1.3 + 0.1, r = 180; pos.push(Math.cos(a) * Math.cos(b) * r + g.w, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r + g.h); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); scene.add(new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: era.id === 7 ? 1.4 : 3, sizeAttenuation: false })));
    }
    if (era.id === 7) { const s = new T.Mesh(new T.CircleGeometry(60, 40), new T.MeshBasicMaterial({ color: 0xff3bd0, fog: false })); s.position.set(g.w, 34, -150); scene.add(s); }
  }

  /* ---------- things in the world ---------- */
  function sprite(name, size, eraId) { const fr = A.sprite(name, eraId || Wd.era.id), sp = new T.Sprite(new T.SpriteMaterial({ map: fr[0] })); sp.scale.set(size * fr[0].image.width / fr[0].image.height, size, 1); sp.userData.fr = fr; return sp; }
  function addPick(kind, x, z, h, decor) {
    const era = Wd.era; let o;
    const spr = { health: 'heart', ammo: 'ammo', key: 'key', coin: 'coin', weapon: 'crate', torch: 'torch', chest: 'crate', star: 'coin' }[kind];
    if (era.id <= 3 || kind === 'torch') { o = sprite(spr, kind === 'torch' ? 1.6 : 1.0); o.position.set(x, h + (kind === 'torch' ? 0.8 : 0.8), z); }
    else {
      const st = era.style, mk = (c) => A.mat(st, c, { glow: 1, solid: 1 });
      o = new T.Group();
      if (kind === 'health') { o.add(new T.Mesh(new T.BoxGeometry(0.7, 0.24, 0.24), mk(0xff3b5c)), new T.Mesh(new T.BoxGeometry(0.24, 0.7, 0.24), mk(0xff3b5c))); }
      else if (kind === 'ammo') o.add(new T.Mesh(new T.BoxGeometry(0.55, 0.4, 0.4), mk(0x4d8bff)));
      else if (kind === 'star') o.add(new T.Mesh(new T.OctahedronGeometry(0.55, 0), mk(0xffd43b)));
      else if (kind === 'chest') { o.add(new T.Mesh(new T.BoxGeometry(1.1, 0.7, 0.7), mk(0xffb03b))); o.userData.still = 1; }
      else o.add(new T.Mesh(new T.IcosahedronGeometry(0.5, 0), mk(0xff4df0)), new T.Mesh(new T.TorusGeometry(0.75, 0.05, 6, 20), mk(0xffffff)));
      o.position.set(x, h + (kind === 'chest' ? 0.4 : 0.9), z);
    }
    scene.add(o); if (!decor) Wd.picks.push({ kind: kind, x: x, y: h, z: z, o: o, t: Math.random() * 6 }); else Wd.anims.push(o);
    return o;
  }
  function makeExit(x, z) {
    const era = Wd.era, h = Math.max(0, hAt(x, z)); let o;
    if (era.id === 2) { o = sprite('flag', 5); o.position.set(x, h + 2.5, z); }
    else if (era.id <= 3) { o = sprite('portal', 3); o.position.set(x, h + 1.6, z); }
    else { o = new T.Group(); o.add(new T.Mesh(new T.TorusGeometry(1.2, 0.14, 8, 28), new T.MeshBasicMaterial({ color: 0x5cf0ff })), new T.Mesh(new T.CircleGeometry(1.1, 24), new T.MeshBasicMaterial({ color: 0xff4df0, side: T.DoubleSide, transparent: true, opacity: 0.7 }))); o.position.set(x, h + 1.6, z); }
    scene.add(o); Wd.exit = { x: x, z: z, o: o }; Wd.anims.push(o);
  }
  function spawn(type, x, z, o) {
    const d = PS.ENEMIES[type], eraOf = o && o.era ? o.era : Wd.era.id, style = STYLE[eraOf - 1];
    const e = { type: type, def: d, x: x, z: z, y: Math.max(0, hAt(x, z)), vy: 0, hp: d.hp, max: d.hp, t: Math.random() * 5, cd: 0, sc: 1 + Math.random() * 2, side: Math.random() < 0.5 ? 1 : -1, sideT: 2, awake: !!d.awake || (o && o.awake), flash: 0, losT: 0, see: false, burst: 0, bt: 0, hopT: 1, phase: 0, zapT: 5, must: d.must && !(o && o.minion) };
    if (d.fly) e.y += d.fly;
    if (d.sprite) { e.o = sprite(d.sprite, d.size, eraOf); e.isSprite = true; }
    else { e.o = A.mesh(d.mesh, style === 'flat' || style === 'pix' ? 'poly' : style, type === 'rival' ? rivalTint() : null); if (d.mesh === 'glitch') A.glitchFace(e.o.userData.parts, 1, 0); for (const k in e.o.userData.parts) { const q = e.o.userData.parts[k]; if (q.rotation) q.userData.base = q.rotation.x; } }
    if (type === 'rival') e.tag = TAGS[Wd.enemies.length % TAGS.length];
    scene.add(e.o); Wd.enemies.push(e); placeEnemy(e); return e;
  }
  function rivalTint() { const c = [0xff5ab0, 0x5cf0ff, 0xffd43b, 0x7dff6a, 0xff7a3b, 0xb07dff]; const a = c[Math.floor(Math.random() * 6)], b = c[Math.floor(Math.random() * 6)]; return [a, 0x2a2540, b]; }
  function placeEnemy(e) {
    if (e.isSprite) { let x = e.x, y = e.y + e.def.size / 2, z = e.z; if (Wd.era.id === 1) { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; z = Math.round(z * 2) / 2; } e.o.position.set(x, y, z); }
    else e.o.position.set(e.x, e.y, e.z);
  }
  function burst(x, y, z, col, n, sp) {
    for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ color: col })); const k = Wd.era.id <= 3 ? 0.3 : 0.14; s.scale.set(k, k, 1); s.position.set(x, y, z); scene.add(s); Wd.fx.push({ o: s, vx: (Math.random() - 0.5) * sp, vy: Math.random() * sp * 0.8, vz: (Math.random() - 0.5) * sp, life: 0.35 + Math.random() * 0.3, g: 12 }); }
  }
  function boomFx(x, y, z, r, col) { const m = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 })); m.position.set(x, y, z); scene.add(m); Wd.fx.push({ o: m, vx: 0, vy: 0, vz: 0, life: 0.3, grow: r, g: 0, t0: 0.3 }); }

  /* ---------- shooting ---------- */
  function fwd(out) { const p = G.p, c = Math.cos(p.pitch); return out.set(-Math.sin(p.yaw) * c, Math.sin(p.pitch), -Math.cos(p.yaw) * c); }
  function shot(x, y, z, dx, dy, dz, o) {
    const s = new T.Sprite(new T.SpriteMaterial({ color: o.color, fog: false })); s.scale.set(o.size, o.size, 1); s.position.set(x, y, z); scene.add(s);
    Wd.shots.push(Object.assign({ o: s, x: x, y: y, z: z, vx: dx * o.speed, vy: dy * o.speed, vz: dz * o.speed, life: 3.2 }, o));
  }
  function setWeapon(id) { const p = G.p; if (id === p.cur || save.weapons.indexOf(id) < 0) return; p.last = p.cur; p.cur = id; p.cd = Math.max(p.cd, 0.2); AU.sfx('ui'); hudWeapons(); }
  function cycle(d) { const own = save.weapons.slice().sort(), i = own.indexOf(G.p.cur); setWeapon(own[(i + d + own.length) % own.length]); }
  function fire() {
    const p = G.p, w = PS.WEAPONS[p.cur - 1]; if (p.cd > 0) return;
    if (p.ammo[w.id] <= 0) { if (w.regen) return; msg('OUT OF AMMO'); setWeapon(1); return; }
    if (w.ammo !== Infinity) p.ammo[w.id] -= 1;
    p.cd = 1 / w.rate; p.recoil = 1; p.fireT = 0; AU.sfx(w.sfx);
    const f = fwd(tmp), ex = p.x + f.x * 0.5, ey = p.y + EYE - 0.12 + f.y * 0.5, ez = p.z + f.z * 0.5;
    const spr = (s) => (Math.random() - 0.5) * 2 * s;
    if (w.kind === 'proj') {
      const s = w.spread || 0;
      shot(ex, ey, ez, f.x + spr(s), f.y + spr(s) + (w.grav ? 0.12 : 0), f.z + spr(s), { speed: w.speed, dmg: w.dmg, color: w.color, size: w.size, grav: w.grav || 0, bounce: w.bounce || 0, splash: w.splash || 0, homing: w.homing || 0, mine: true });
    } else if (w.kind === 'melee') {
      for (const e of Wd.enemies.slice()) { const dx = e.x - p.x, dz = e.z - p.z, dy = e.y + e.def.h / 2 - (p.y + EYE), d = Math.hypot(dx, dy, dz); if (d < w.range + e.def.r && (dx * f.x + dy * f.y + dz * f.z) / d > 0.45) hitEnemy(e, w.dmg, f.x, f.z); }
      if (p.hp >= 70) shot(ex, ey, ez, f.x, f.y, f.z, Object.assign({ mine: true, grav: 0 }, w.beam));
    } else {
      for (let i = 0; i < w.pellets; i++) hitscan(ex, ey, ez, f.x + spr(w.spread), f.y + spr(w.spread), f.z + spr(w.spread), w.dmg);
    }
    hudAmmo();
  }
  function hitscan(x, y, z, dx, dy, dz, dmg) {
    const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let wall = 60; for (let t = 0.3; t < 60; t += 0.3) { const hx = x + dx * t, hy = y + dy * t, hz = z + dz * t; if (hAt(hx, hz) > hy || (Wd.era.ceil && hy > WALL)) { wall = t; break; } }
    let best = null, bt = wall;
    for (const e of Wd.enemies) { const cx = e.x - x, cy = e.y + e.def.h / 2 - y, cz = e.z - z, t = cx * dx + cy * dy + cz * dz; if (t < 0 || t > bt) continue; const r = Math.max(e.def.r, e.def.h / 2) * 1.05, d2 = cx * cx + cy * cy + cz * cz - t * t; if (d2 < r * r) { best = e; bt = t; } }
    burst(x + dx * bt, y + dy * bt, z + dz * bt, best ? 0xffe14d : 0xaaaaaa, 2, 3);
    if (best) hitEnemy(best, dmg, dx, dz);
  }
  function hitEnemy(e, dmg, kx, kz) {
    if (e.dead) return; e.hp -= dmg; e.flash = 0.09; e.awake = true; AU.sfx('hit');
    if (!e.def.still && !e.def.big) { const nx = e.x + (kx || 0) * 0.3, nz = e.z + (kz || 0) * 0.3; if (!blocked(nx, nz, e.def.r, e.y, !e.def.fly)) { e.x = nx; e.z = nz; } }
    if (e.hp <= 0) kill(e, true);
  }
  function kill(e, byPlayer) {
    if (e.dead) return; e.dead = true; const i = Wd.enemies.indexOf(e); if (i >= 0) Wd.enemies.splice(i, 1);
    scene.remove(e.o); burst(e.x, e.y + e.def.h / 2, e.z, e.def.big ? 0xffe14d : 0xffffff, e.def.big ? 40 : 10, e.def.big ? 12 : 6); AU.sfx(e.def.big ? 'boom' : 'kill');
    if (e.def.big || e.def.still) boomFx(e.x, e.y + e.def.h / 2, e.z, 4, 0xffb03b);
    if (byPlayer) { G.score += e.def.score; if (Math.random() < 0.16 && !e.def.kamikaze) addPick(Math.random() < 0.5 ? 'health' : 'ammo', e.x, e.z, Math.max(0, hAt(e.x, e.z))); }
    if (e.tag) feed(byPlayer ? 'You eliminated ' + e.tag : e.tag + ' was eliminated by ' + (e.by || 'the storm'));
    if (e.type === 'glitch') { for (const o of Wd.enemies.slice()) kill(o, false); Wd.bossDead = 1.6; }
    hudScore();
  }
  function hurt(d) {
    const p = G.p; if (G.god || G.state !== 'play') return; p.hurtT = 0;
    if (p.shield > 0) { const s = Math.min(p.shield, d); p.shield -= s; d -= s; }
    p.hp -= d; AU.sfx('hurt'); $('hurt').style.opacity = 0.7;
    if (p.hp <= 0) { p.hp = 0; die(); } hudHp();
  }
  function explode(s) {
    boomFx(s.x, s.y, s.z, s.splash, 0xffd43b); AU.sfx('boom');
    for (const e of Wd.enemies.slice()) { const d = Math.hypot(e.x - s.x, e.y + e.def.h / 2 - s.y, e.z - s.z); if (d < s.splash + e.def.r) hitEnemy(e, s.dmg * (1 - 0.5 * d / (s.splash + e.def.r)), e.x - s.x, e.z - s.z); }
  }

  /* ---------- update ---------- */
  function update(dt) {
    const p = G.p, era = Wd.era; Wd.time += dt; p.hurtT += dt; p.fireT += dt;
    // look
    const sens = 0.0023 * save.sens; p.yaw -= mouse.dx * sens + pad.lx * 2.6 * dt; p.pitch -= mouse.dy * sens + pad.ly * 1.8 * dt; mouse.dx = mouse.dy = 0;
    const turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tilt = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); p.yaw += turn * 2.2 * dt; p.pitch += tilt * 1.4 * dt;
    p.pitch = Math.max(-1.45, Math.min(1.45, p.pitch));
    // move
    let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - pad.mz, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pad.mx;
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const sp = (keys.ShiftLeft || keys.ShiftRight || pad.run) ? 9.6 : 6.6, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw);
    const mx = (-sn * f + cs * s) * sp * dt, mz = (-cs * f - sn * s) * sp * dt;
    if (!blocked(p.x + mx, p.z, PR, p.y)) p.x += mx; if (!blocked(p.x, p.z + mz, PR, p.y)) p.z += mz;
    const gr = ground(p.x, p.z, PR), on = p.y <= gr + 0.02 && p.vy <= 0;
    if (on) { p.y += (gr - p.y) * Math.min(1, dt * 18); if (gr - p.y < 0.02) p.y = gr; p.vy = 0; if ((keys.Space || pad.jump) && !p.jl) { p.vy = 7.7; p.y += 0.03; AU.sfx('jump'); } if (gr >= 0 && hAt(p.x, p.z) >= 0) { p.safeT = (p.safeT || 0) + dt; if (p.safeT > 0.4) { p.safe = [p.x, gr, p.z]; p.safeT = 0; } } }
    else { p.vy -= GRAV * dt; p.y += p.vy * dt; if (p.y < gr && p.vy < 0) { p.y = gr; p.vy = 0; } if (era.ceil && p.y + EYE + 0.3 > WALL) { p.y = WALL - EYE - 0.3; p.vy = Math.min(0, p.vy); } }
    p.jl = keys.Space || pad.jump;
    if (p.y < -5) { p.x = p.safe[0]; p.y = p.safe[1]; p.z = p.safe[2]; p.vy = 0; hurt(18); msg('Watch the gap!'); }
    if (l > 0.1 && on) p.bob += dt * sp * 1.4;
    camera.position.set(p.x, p.y + EYE + (on ? Math.sin(p.bob) * 0.05 : 0), p.z); camera.rotation.set(p.pitch, p.yaw, 0);
    if (Wd.torch) Wd.torch.position.copy(camera.position);
    if (Wd.lampPool.length) { Wd.lampT = (Wd.lampT || 0) - dt; if (Wd.lampT <= 0) { Wd.lampT = 0.3; const near = Wd.lamps.slice().sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z)); Wd.lampPool.forEach((l, i) => { if (near[i]) l.position.set(near[i][0], 4.2, near[i][1]); }); } }
    // weapon
    p.cd -= dt; p.recoil = Math.max(0, p.recoil - dt * 6);
    if (mouse.down || keys.KeyF || keys.Enter || pad.fire) fire();
    for (const w of PS.WEAPONS) if (w.regen && p.ammo[w.id] < w.max) { p.ammo[w.id] = Math.min(w.max, p.ammo[w.id] + w.regen * dt); if (w.id === p.cur) hudAmmo(); }
    if (era.shield && p.hurtT > 4 && p.shield < 50) { if (p.shield === 0) AU.sfx('shield'); p.shield = Math.min(50, p.shield + 22 * dt); hudHp(); }

    for (const e of Wd.enemies.slice()) updEnemy(e, dt);
    updShots(dt); updPicks(dt); updFx(dt); updGoal(dt);
    for (const o of Wd.anims) { if (o.userData.fr) o.material.map = o.userData.fr[Math.floor(Wd.time * 5) % 2]; else o.rotation.y += dt * 1.5; }
  }

  function updEnemy(e, dt) {
    const d = e.def, p = G.p; e.t += dt; e.cd -= dt;
    let dx = p.x - e.x, dz = p.z - e.z; const dist = Math.hypot(dx, dz) || 0.001, nx = dx / dist, nz = dz / dist;
    const far = Wd.era.fog && dist > Wd.era.fog + 6; e.o.visible = !far; if (far && !e.awake) return;   // too far to see or matter
    e.losT -= dt; if (e.losT <= 0) { e.losT = 0.25; e.see = dist < 60 && los(e.x, e.y + d.h * 0.7, e.z, p.x, p.y + EYE, p.z); }
    if (!e.awake && dist < (d.aggro || 17) && e.see) e.awake = true;
    let mx = 0, mz = 0, moving = false;
    const st = Wd.storm;
    if (st && !d.still) { const sx = st.x - e.x, sz = st.z - e.z, sd = Math.hypot(sx, sz); if (sd > st.r - 4) { mx = sx / sd; mz = sz / sd; moving = true; if (sd > st.r) { e.hp -= 9 * dt; if (e.hp <= 0) { kill(e, false); return; } } } }
    if (e.awake && !d.still && !moving) {
      const pref = d.pref || 0;
      if (dist > pref + 1) { mx = nx; mz = nz; } else if (dist < pref * 0.55) { mx = -nx; mz = -nz; }
      if (pref) { e.sideT -= dt; if (e.sideT <= 0) { e.side = -e.side; e.sideT = 1.5 + Math.random() * 2; } mx += -nz * e.side * 0.8; mz += nx * e.side * 0.8; }
      moving = true;
    }
    if (moving && d.speed) {
      const k = Math.hypot(mx, mz) || 1, vx = mx / k * d.speed * dt, vz = mz / k * d.speed * dt, walker = !d.fly, fy = d.fly ? e.y - 0.4 : e.y;
      if (!blocked(e.x + vx, e.z, d.r, fy, walker)) e.x += vx; else e.side = -e.side;
      if (!blocked(e.x, e.z + vz, d.r, fy, walker)) e.z += vz; else e.side = -e.side;
    }
    if (d.fly) {
      let ty = Math.max(0, ground(e.x, e.z, d.r)) + d.fly + Math.sin(e.t * 2) * 0.3;
      if (d.dive && e.awake && dist < 7) ty = p.y + 0.9;
      e.y += (ty - e.y) * Math.min(1, dt * 2.5);
    } else {
      const gr = Math.max(-8, ground(e.x, e.z, d.r));
      if (e.y > gr + 0.02 || e.vy > 0) { e.vy -= GRAV * dt; e.y += e.vy * dt; if (e.y < gr) { e.y = gr; e.vy = 0; } } else { e.y = gr; if (d.hop && e.awake) { e.hopT -= dt; if (e.hopT <= 0) { e.vy = 7; e.y += 0.03; e.hopT = 1 + Math.random(); } } }
    }
    // attacks
    if (e.awake && d.melee && e.cd <= 0 && dist < d.r + PR + 0.55 && p.y < e.y + d.h + 0.4 && p.y + EYE + 0.2 > e.y) { hurt(d.melee); e.cd = 0.9; if (d.kamikaze) { kill(e, false); return; } }
    if (e.awake && d.shot) {
      e.sc -= dt;
      if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { e.burst--; e.bt = 0.13; eShoot(e, 1); } }
      else if (e.sc <= 0 && e.see && dist < 34) { e.sc = d.shot.rate * (0.75 + Math.random() * 0.5); if (d.shot.burst) { e.burst = d.shot.burst; e.bt = 0; } else eShoot(e, d.shot.n || 1); }
    }
    if (d.mesh === 'glitch') glitchAI(e, dt);
    // looks
    if (e.flash > 0) { e.flash -= dt; const on = e.flash > 0; if (e.isSprite) e.o.material.color.setHex(on ? 0xff5555 : 0xffffff); else e.o.scale.setScalar((e.o.userData.baseScale || 1) * (on ? 1.12 : 1)); }
    if (e.isSprite) e.o.material.map = e.o.userData.fr[Math.floor(e.t * (moving ? 5 : 2)) % 2];
    else {
      const q = e.o.userData.parts; if (!d.still) e.o.rotation.y = Math.atan2(dx, dz);
      const sw = moving ? Math.sin(e.t * 9) * 0.6 : 0;
      if (q.legL) { q.legL.rotation.x = sw; q.legR.rotation.x = -sw; if (q.armL) q.armL.rotation.x = q.armL.userData.base - sw * 0.5; if (q.armR && d.mesh !== 'glitch') q.armR.rotation.x = q.armR.userData.base + sw * (q.armR.userData.base ? 0.1 : 0.5); }
      if (q.spin) { q.spin.rotation.y += dt * 2; q.spin.rotation.x += dt * 1.3; } if (q.edge) q.edge.rotation.copy(q.spin.rotation);
      if (q.core) q.core.scale.setScalar(1 + Math.sin(e.t * 5) * 0.08);
      if (q.rotor) q.rotor.rotation.y += dt * (d.mesh === 'glitch' ? 1.2 : 24); if (q.crown) q.crown.position.y += Math.sin(e.t * 3) * 0.004;
      if (d.mesh === 'glitch' && q.armL && !q.rotor) { q.armL.rotation.z = Math.sin(e.t * 3) * 0.6 - 0.5; q.armR.rotation.z = -Math.sin(e.t * 3) * 0.6 + 0.5; }
    }
    placeEnemy(e);
  }
  function eShoot(e, n) {
    const d = e.def, p = G.p, sy = e.y + d.h * 0.6, dx = p.x - e.x, dy = p.y + EYE - 0.4 - sy, dz = p.z - e.z, l = Math.hypot(dx, dy, dz) || 1, a0 = Math.atan2(dx, dz), el = dy / l;
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2 + (Math.random() - 0.5) * 0.05, c = Math.sqrt(Math.max(0, 1 - el * el)); shot(e.x, sy, e.z, Math.sin(a) * c, el, Math.cos(a) * c, { speed: d.shot.speed, dmg: d.shot.dmg, color: d.shot.color, size: Wd.era.id <= 3 ? 0.42 : 0.3, grav: 0, mine: false }); }
  }
  function glitchAI(e, dt) {
    const ph = Math.min(7, 1 + Math.floor((1 - e.hp / e.max) * 7));
    e.faceT = (e.faceT || 0) - dt; if (e.faceT <= 0 || ph !== e.phase) { e.faceT = 0.12; A.glitchFace(e.o.userData.parts, ph, e.t, e.flash > 0); }
    if (ph !== e.phase) {
      e.phase = ph; const era = PS.ERAS[ph - 1]; msg('THE GLITCH KING BECOMES ' + era.year + '!'); AU.sfx('zap');
      const list = SUMMON[ph - 1]; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, x = e.x + Math.cos(a) * 5, z = e.z + Math.sin(a) * 5; if (hAt(x, z) < 1) spawn(list[i % list.length], x, z, { era: ph, awake: true, minion: true }); }
    }
    e.zapT -= dt;
    if (e.zapT <= 0) { e.zapT = 4.2 - ph * 0.25; const p = G.p; for (let i = 0; i < 2 + (ph > 3 ? 1 : 0); i++) { const x = p.x + (i ? (Math.random() - 0.5) * 9 : 0), z = p.z + (i ? (Math.random() - 0.5) * 9 : 0); const m = new T.Mesh(new T.RingGeometry(1.5, 2.1, 24), new T.MeshBasicMaterial({ color: 0xffe14d, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, Math.max(0, hAt(x, z)) + 0.06, z); scene.add(m); Wd.marks.push({ o: m, x: x, z: z, t: 1.1 }); } }
  }

  function updShots(dt) {
    const p = G.p;
    for (let i = Wd.shots.length - 1; i >= 0; i--) {
      const s = Wd.shots[i]; let dead = false; s.life -= dt;
      if (s.homing) { let best = null, bd = 28; for (const e of Wd.enemies) { const d = Math.hypot(e.x - s.x, e.y + e.def.h / 2 - s.y, e.z - s.z); if (d < bd) { bd = d; best = e; } } if (best) { const tx = best.x - s.x, ty = best.y + best.def.h / 2 - s.y, tz = best.z - s.z, tl = Math.hypot(tx, ty, tz) || 1, k = Math.min(1, s.homing * dt); s.vx += (tx / tl * s.speed - s.vx) * k; s.vy += (ty / tl * s.speed - s.vy) * k; s.vz += (tz / tl * s.speed - s.vz) * k; } }
      if (s.grav) s.vy -= s.grav * dt;
      const py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      const h = hAt(s.x, s.z);
      if (h > s.y - s.size * 0.3) { if (s.bounce > 0 && h < WALL && py >= h) { s.bounce--; s.y = h + s.size * 0.3; s.vy = Math.abs(s.vy) * 0.75 + 1.5; } else dead = true; }
      if (Wd.era.ceil && s.y > WALL) dead = true;
      if (!dead && s.mine) { for (const e of Wd.enemies) { const r = Math.max(e.def.r, e.def.h / 2) + s.size * 0.5; if (Math.abs(e.x - s.x) < r && Math.abs(e.z - s.z) < r && Math.abs(e.y + e.def.h / 2 - s.y) < r) { if (!s.splash) hitEnemy(e, s.dmg, s.vx / s.speed, s.vz / s.speed); dead = true; break; } } }
      else if (!dead && Math.abs(p.x - s.x) < 0.5 && Math.abs(p.z - s.z) < 0.5 && s.y > p.y && s.y < p.y + 1.9) { hurt(s.dmg); dead = true; }
      if (dead || s.life <= 0) { if (s.splash) explode(s); else if (dead) burst(s.x, s.y, s.z, s.color, 3, 3); scene.remove(s.o); Wd.shots.splice(i, 1); } else s.o.position.set(s.x, s.y, s.z);
    }
    for (let i = Wd.marks.length - 1; i >= 0; i--) { const m = Wd.marks[i]; m.t -= dt; m.o.scale.setScalar(0.4 + m.t * 0.6); if (m.t <= 0) { scene.remove(m.o); Wd.marks.splice(i, 1); const b = sprite('bolt', 14, 7); b.material.fog = false; b.position.set(m.x, 7, m.z); scene.add(b); Wd.fx.push({ o: b, vx: 0, vy: 0, vz: 0, life: 0.18, g: 0 }); AU.sfx('zap'); if (Math.hypot(p.x - m.x, p.z - m.z) < 2.2) hurt(20); } }
  }
  function updFx(dt) {
    for (let i = Wd.fx.length - 1; i >= 0; i--) { const f = Wd.fx[i]; f.life -= dt; f.vy -= f.g * dt; f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.o.position.z += f.vz * dt; if (f.grow) { const k = 1 - f.life / f.t0; f.o.scale.setScalar(0.3 + k * f.grow); f.o.material.opacity = 0.8 * (1 - k); } if (f.life <= 0) { scene.remove(f.o); Wd.fx.splice(i, 1); } }
  }
  function giveAmmo() { const p = G.p; for (const w of PS.WEAPONS) if (w.give && save.weapons.indexOf(w.id) >= 0) p.ammo[w.id] = Math.min(w.max, p.ammo[w.id] + w.give); hudAmmo(); }
  function updPicks(dt) {
    const p = G.p;
    for (let i = Wd.picks.length - 1; i >= 0; i--) {
      const k = Wd.picks[i]; k.t += dt;
      if (k.o.userData.fr) k.o.material.map = k.o.userData.fr[Math.floor(k.t * 4) % 2]; else if (!k.o.userData.still) { k.o.rotation.y += dt * 2.2; k.o.position.y = k.y + 0.9 + Math.sin(k.t * 3) * 0.12; }
      if (Math.abs(p.x - k.x) > 1.2 || Math.abs(p.z - k.z) > 1.2 || Math.abs(p.y - k.y) > 1.8) continue;
      let take = true;
      if (k.kind === 'health') { if (p.hp >= 100) take = false; else { p.hp = Math.min(100, p.hp + 35); AU.sfx('pick'); hudHp(); } }
      else if (k.kind === 'ammo') { giveAmmo(); AU.sfx('pick'); msg('AMMO'); }
      else if (k.kind === 'coin') { G.score += 50; AU.sfx('coin'); hudScore(); }
      else if (k.kind === 'star') { Wd.got++; G.score += 500; AU.sfx('weapon'); msg('POLY STAR ' + Wd.got + ' / ' + Wd.def.need); hudScore(); }
      else if (k.kind === 'key') { p.key++; AU.sfx('weapon'); msg('You got the KEY! Find the big door.'); }
      else if (k.kind === 'chest') { giveAmmo(); p.hp = Math.min(100, p.hp + 25); AU.sfx('weapon'); msg('CHEST: ammo and health!'); hudHp(); }
      else if (k.kind === 'weapon') { const id = Wd.era.id, w = PS.WEAPONS[id - 1]; if (save.weapons.indexOf(id) < 0) { save.weapons.push(id); store(); } p.ammo[id] = w.ammo; p.last = p.cur; p.cur = id; AU.sfx('weapon'); msg('NEW WEAPON: ' + w.name, 3.2); hudWeapons(); }
      if (take) { scene.remove(k.o); Wd.picks.splice(i, 1); }
    }
    for (const d of Wd.doors) { if (d.open) continue; if (Math.hypot(p.x - d.x, p.z - d.z) < 3.4) { if (p.key > 0) { p.key--; d.open = true; Wd.H[d.cz * Wd.w + d.cx] = 0; scene.remove(d.mesh); AU.sfx('door'); msg('The door grinds open...'); } else if (!d.told || Wd.time - d.told > 4) { d.told = Wd.time; msg('LOCKED. Find the key!'); } } }
    if (Wd.exit && Math.hypot(p.x - Wd.exit.x, p.z - Wd.exit.z) < 1.5) finishLevel();
  }

  /* ---------- goals ---------- */
  function freeSpot(z0, z1) { for (let i = 0; i < 40; i++) { const cx = 1 + Math.floor(Math.random() * (Wd.w - 2)), cz = z0 + Math.floor(Math.random() * (z1 - z0 + 1)); if (cellH(cx, cz) === 0) return [(cx + 0.5) * CS, (cz + 0.5) * CS]; } return [Wd.w, z0 * CS + 1]; }
  function updGoal(dt) {
    const def = Wd.def, era = Wd.era, p = G.p; let text = era.goal, done = false, target = null;
    const must = Wd.enemies.filter(e => e.must);
    const near = (list) => { let b = null, bd = 1e9; for (const o of list) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } return b; };
    if (def.waves) {
      if (Wd.wave < def.waves.length && Wd.enemies.length === 0 && !Wd.bossDead) {
        Wd.waveT -= dt;
        if (Wd.waveT <= 0) { Wd.wave++; Wd.waveT = 2.5; if (Wd.wave < def.waves.length) { for (const w of def.waves[Wd.wave]) for (let i = 0; i < w[1]; i++) { const s = PS.ENEMIES[w[0]].big && w[1] === 1 ? [Wd.w, 10] : freeSpot(def.spawnZ[0], def.spawnZ[1]); spawn(w[0], s[0], s[1]); } const boss = def.waves[Wd.wave][0][0] === 'glitch'; if (Wd.wave > 0) { for (const k of ['health', 'ammo']) { const s = freeSpot(Wd.h - 12, Wd.h - 3); addPick(k, s[0], s[1], 0); } } msg(boss ? 'THE GLITCH KING!' : def.waves[Wd.wave][0][0] === 'mothership' ? 'MOTHERSHIP!' : 'WAVE ' + (Wd.wave + 1) + ' OF ' + def.waves.length, 2.5); AU.sfx(boss ? 'thunder' : 'weapon'); if (boss) AU.music('boss'); } }
      }
      done = Wd.wave >= def.waves.length; text = done ? 'Go to the exit!' : 'WAVE ' + Math.min(def.waves.length, Math.max(1, Wd.wave + 1)) + ' / ' + def.waves.length + '   enemies: ' + Wd.enemies.length;
      target = near(Wd.enemies);
    } else if (era.id === 2) { target = Wd.exit; text = 'Reach the flag!'; }
    else if (era.id === 3) { done = must.length === 0; const door = Wd.doors.find(d => !d.open), key = Wd.picks.find(k => k.kind === 'key'); text = done ? 'The Dark Knight is beaten! Take the portal.' : door && p.key ? 'Open the big door' : door ? 'Find a KEY (' + Wd.doors.filter(d => !d.open).length + ' locked door' + (Wd.doors.filter(d => !d.open).length > 1 ? 's' : '') + ' left)' : 'Defeat the Dark Knight'; target = done ? null : door && p.key ? door : door ? key : near(must); }
    else if (era.id === 4) { done = Wd.got >= def.need; text = done ? 'All stars found! Take the portal.' : 'Poly Stars: ' + Wd.got + ' / ' + def.need; target = near(Wd.picks.filter(k => k.kind === 'star')); }
    else if (era.id === 5) { done = must.length === 0; text = done ? 'Cores destroyed! Run to the escape pod!' : 'Reactor cores left: ' + must.length; target = near(must); }
    else if (era.id === 6) {
      done = must.length === 0; text = done ? '#1 VICTORY! Take the portal.' : 'Rivals left: ' + must.length + ' / ' + Wd.rivals0; target = near(must);
      const st = Wd.storm, sd = def.storm; st.r = Math.max(sd.r1, sd.r0 - (sd.r0 - sd.r1) * Wd.time / sd.time); st.mesh.scale.set(st.r, 1, st.r);
      const out = Math.hypot(p.x - st.x, p.z - st.z) > st.r; $('storm').style.opacity = out ? 0.45 : 0; if (out) { Wd.stormT = (Wd.stormT || 0) + dt; if (Wd.stormT > 0.5) { Wd.stormT = 0; hurt(4); msg('Get inside the circle!'); } target = { x: st.x, z: st.z }; }
      Wd.feedT -= dt; if (Wd.feedT <= 0 && must.length > 4) { Wd.feedT = 13 + Math.random() * 8; let far = null, fd = 30; for (const e of must) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d > fd) { fd = d; far = e; } } if (far) { const o = must[(must.indexOf(far) + 1) % must.length]; far.by = o.tag; kill(far, false); } }
    }
    if (Wd.bossDead) { Wd.bossDead -= dt; if (Wd.bossDead <= 0) { finishLevel(); return; } }
    if (done && !Wd.exit && Wd.n < 6) { const a = def.exitAt || [Math.floor(Wd.w / 2), Math.floor(Wd.h / 2)]; makeExit((a[0] + 0.5) * CS, (a[1] + 0.5) * CS); AU.sfx('portal'); msg('THE WAY FORWARD IS OPEN!', 3); }
    if (Wd.exit) target = Wd.exit;
    if (text !== Wd.goalText) { Wd.goalText = text; $('goal').textContent = text; }
    const ar = $('arrow'); if (target) { const a = Math.atan2(-(target.x - p.x), -(target.z - p.z)) - p.yaw; ar.style.display = 'block'; ar.style.transform = 'rotate(' + (-a) + 'rad)'; $('dist').textContent = Math.round(Math.hypot(target.x - p.x, target.z - p.z) / 2) + ' m'; } else { ar.style.display = 'none'; $('dist').textContent = ''; }
    const boss = Wd.enemies.find(e => e.def.boss && e.awake); $('boss').style.display = boss ? 'block' : 'none'; if (boss) { $('bossName').textContent = boss.def.boss; $('bossFill').style.width = Math.max(0, boss.hp / boss.max * 100) + '%'; }
  }

  /* ---------- HUD ---------- */
  let msgT = 0;
  function msg(s, t) { const m = $('msg'); m.textContent = s; m.style.opacity = 1; msgT = t || 2; }
  function feed(s) { const f = $('feed'), d = document.createElement('div'); d.textContent = s; f.appendChild(d); while (f.children.length > 4) f.removeChild(f.firstChild); setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 6000); }
  function hudHp() { const p = G.p; $('hpFill').style.width = p.hp + '%'; $('hpNum').textContent = Math.ceil(p.hp); $('shield').style.display = Wd.era.shield ? 'block' : 'none'; $('shFill').style.width = p.shield * 2 + '%'; }
  function hudAmmo() { const p = G.p, w = PS.WEAPONS[p.cur - 1]; $('ammo').textContent = w.ammo === Infinity ? '\u221E' : Math.floor(p.ammo[w.id]); $('wname').textContent = w.name; }
  function hudScore() { $('score').textContent = ('000000' + G.score).slice(-6); }
  function hudWeapons() {
    const b = $('wbar'); b.innerHTML = '';
    for (const w of PS.WEAPONS) { if (save.weapons.indexOf(w.id) < 0) continue; const d = document.createElement('div'); d.className = 'slot' + (w.id === G.p.cur ? ' on' : ''); const c = A.weaponIcon(w.id); d.appendChild(c); const s = document.createElement('span'); s.textContent = w.id; d.appendChild(s); b.appendChild(d); }
    hudAmmo();
  }
  function drawWeapon() {
    const p = G.p, w = A.weaponImg(p.cur), W = vm.width, H = vm.height; vctx.clearRect(0, 0, W, H);
    const h = H * 0.5, wd = h * 176 / 120, bx = Math.cos(p.bob * 0.5) * 10, by = Math.abs(Math.sin(p.bob * 0.5)) * 10 + p.recoil * 26 + Math.max(0, 0.2 - (PS.WEAPONS[p.cur - 1].rate > 5 ? 9 : p.cd)) * 0;
    vctx.imageSmoothingEnabled = w.smooth; vctx.drawImage(p.fireT < 0.07 ? w.fire : w.idle, Math.round(W / 2 - wd / 2 + bx + W * 0.12), Math.round(H - h + by + 8), wd, h);
  }

  /* ---------- flow ---------- */
  function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.add('hide'); if (id) $(id).classList.remove('hide'); }
  function lock() { if (touch || NOLOCK) return; const c = renderer.domElement; try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
  function startLevel(n) {
    G.level = n; buildLevel(n); const era = Wd.era;
    show(null); $('hud').classList.remove('hide'); G.state = 'play'; AU.music(era.id);
    hudHp(); hudWeapons(); hudScore(); $('goal').textContent = era.goal; Wd.goalText = '';
    $('cardYear').textContent = era.year; $('cardName').textContent = era.name; $('cardGenre').textContent = 'LEVEL ' + era.id + ' OF 7  \u2022  ' + era.genre.toUpperCase();
    const ci = $('cardImg'); if (CARDS[era.id]) { ci.src = 'img/card' + era.id + '.jpg'; ci.style.display = ''; } else ci.style.display = 'none';
    const c = $('card'); c.classList.remove('hide'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
    setTimeout(() => { if (G.state === 'play' && Wd.era === era) msg('PIP: ' + era.tip, 5); }, 2800);
    $('touch').classList.toggle('hide', !touch); lock();
    setTimeout(() => { if (G.state === 'play' && !locked && !touch && !NOLOCK) msg('CLICK THE GAME TO AIM WITH THE MOUSE', 6); }, 700);
  }
  function finishLevel() {
    if (G.state !== 'play') return; G.state = 'cut'; const n = G.level; AU.sfx('win'); if (document.exitPointerLock) document.exitPointerLock();
    save.reached = Math.max(save.reached, Math.min(7, n + 2)); save.best = Math.max(save.best, G.score); store(); $('hud').classList.add('hide');
    if (n >= 6) { save.won = true; store(); CUT.play('ending', () => { toMenu(); }); }
    else CUT.play('after' + (n + 1), () => startLevel(n + 1));
  }
  function die() { G.state = 'dead'; AU.sfx('die'); AU.music(null); AU.playing = null; if (document.exitPointerLock) document.exitPointerLock(); $('deadEra').textContent = ['GAME OVER', 'GAME OVER', 'THY QUEST HATH ENDED', 'YOU DIED', 'MISSION FAILED', 'ELIMINATED', 'CONNECTION LOST'][G.level]; show('dead'); }
  function pause() { if (G.state !== 'play') return; G.state = 'pause'; show('pause'); if (document.exitPointerLock) document.exitPointerLock(); }
  function resume() { if (G.state !== 'pause') return; G.state = 'play'; show(null); lock(); }
  function toMenu() { G.state = 'menu'; Wd = null; G.p = null; document.body.className = ''; $('hud').classList.add('hide'); show('menu'); $('btnContinue').classList.toggle('hide', save.reached < 2); AU.music('title'); menuBg(); }
  function newGame() { save.weapons = [1]; G.score = 0; G.p = null; store(); CUT.play('intro', () => startLevel(0)); show(null); }
  function menuBg() {
    const c = $('menuBg'), x = c.getContext('2d');
    (function draw(now) { if (G.state !== 'menu') return; const t = now / 1000; x.fillStyle = '#05030d'; x.fillRect(0, 0, 320, 180);
      for (let i = 0; i < 7; i++) { const n = [10, 16, 26, 40, 64, 90, 120][i], col = ['#5cff5c', '#ff7a1a', '#b07dff', '#7dbf8a', '#5cf0ff', '#ffd43b', '#ff4df0'][i], bx = 12 + i * 43, s = 34 / n; for (let y = 0; y < n; y++) for (let q = 0; q < n; q++) { if (((q * 7 + y * 13 + Math.floor(t * 2 + i)) % 5) < 2) { x.fillStyle = col; x.globalAlpha = 0.18 + 0.1 * Math.sin(t + q + y); x.fillRect(bx + q * s, 138 + y * s * 0.9, s, s * 0.9); } } }
      x.globalAlpha = 1; if ((t % 4) > 3.8) { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, 320, 180); }
      requestAnimationFrame(draw); })(performance.now());
  }
  function levelSelect() {
    const b = $('lvList'); b.innerHTML = '';
    PS.ERAS.forEach((e, i) => { const d = document.createElement('button'); const ok = i < save.reached; d.className = 'lv' + (ok ? '' : ' no'); if (ok && CARDS[e.id]) d.style.backgroundImage = 'linear-gradient(rgba(10,5,30,.25),rgba(10,5,30,.85)),url(img/card' + e.id + '.jpg)'; d.innerHTML = '<b>' + e.year + '</b><i>' + (ok ? e.name : '? ? ?') + '</i><small>' + (ok ? e.genre + ' \u2022 ' + PS.WEAPONS[i].name : 'Beat the level before it') + '</small>'; if (ok) d.onclick = () => { AU.init(); G.score = 0; G.p = null; for (let k = 1; k <= i; k++) if (save.weapons.indexOf(k) < 0) save.weapons.push(k); startLevel(i); }; b.appendChild(d); });
    show('levels');
  }

  /* ---------- input ---------- */
  function bindInput() {
    addEventListener('keydown', (e) => {
      if (CUT.active()) { if (e.code === 'Escape') CUT.advance(true); else if (e.code === 'Space' || e.code === 'Enter') CUT.advance(); e.preventDefault(); return; }
      if (G.state === 'play') {
        keys[e.code] = true;
        if (e.code.indexOf('Digit') === 0) setWeapon(+e.code.slice(5));
        if (e.code === 'KeyQ') setWeapon(G.p.last); if (e.code === 'KeyE') cycle(1);
        if (e.code === 'Escape' || e.code === 'KeyP') pause();
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].indexOf(e.code) >= 0) e.preventDefault();
      } else if (G.state === 'pause' && (e.code === 'KeyP')) resume();
    });
    addEventListener('keyup', (e) => { keys[e.code] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; });
    addEventListener('mousemove', (e) => { if (G.state === 'play' && (locked || NOLOCK)) { mouse.dx += e.movementX || 0; mouse.dy += e.movementY || 0; } });
    addEventListener('mousedown', (e) => { if (G.state === 'play' && e.button === 0) { if (!locked && !NOLOCK && !touch) lock(); else mouse.down = true; } });
    addEventListener('mouseup', () => { mouse.down = false; });
    addEventListener('wheel', (e) => { if (G.state === 'play') cycle(e.deltaY > 0 ? 1 : -1); }, { passive: true });
    addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === renderer.domElement; if (was && !locked && G.state === 'play') pause(); });
    $('cut').addEventListener('click', () => CUT.advance());
    // touch
    const tz = $('touch'); let moveId = null, lookId = null, m0 = null, l0 = null;
    addEventListener('touchstart', () => { if (!touch) { touch = true; if (G.state === 'play') tz.classList.remove('hide'); } }, { passive: true });
    tz.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { const b = t.target.dataset && t.target.dataset.b; if (b === 'fire') pad.fire = true; else if (b === 'jump') pad.jump = true; else if (b === 'swap') cycle(1); else if (b === 'pause') pause(); else if (t.clientX < innerWidth / 2 && moveId === null) { moveId = t.identifier; m0 = [t.clientX, t.clientY]; } else if (lookId === null) { lookId = t.identifier; l0 = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
    tz.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === moveId) { pad.mx = Math.max(-1, Math.min(1, (t.clientX - m0[0]) / 50)); pad.mz = Math.max(-1, Math.min(1, (t.clientY - m0[1]) / 50)); } else if (t.identifier === lookId) { mouse.dx += (t.clientX - l0[0]) * 2.2; mouse.dy += (t.clientY - l0[1]) * 2.2; l0 = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) { const b = t.target.dataset && t.target.dataset.b; if (b === 'fire') pad.fire = false; if (b === 'jump') pad.jump = false; if (t.identifier === moveId) { moveId = null; pad.mx = pad.mz = 0; } if (t.identifier === lookId) lookId = null; } };
    tz.addEventListener('touchend', end); tz.addEventListener('touchcancel', end);
  }
  function pollPad() {
    const gp = navigator.getGamepads ? Array.prototype.find.call(navigator.getGamepads(), g => g && g.connected) : null; if (!gp) return;
    const dz = (v) => Math.abs(v) < 0.18 ? 0 : v, b = (i) => gp.buttons[i] && gp.buttons[i].pressed, hit = (i) => { const v = b(i), r = v && !pad.prev[i]; pad.prev[i] = v; return r; };
    if (!touch) { pad.mx = dz(gp.axes[0] || 0); pad.mz = dz(gp.axes[1] || 0); pad.fire = b(7) || b(2); pad.jump = b(0); pad.run = b(10) || b(6); }
    pad.lx = dz(gp.axes[2] || 0); pad.ly = dz(gp.axes[3] || 0);
    if (CUT.active()) { if (hit(0)) CUT.advance(); if (hit(9)) CUT.advance(true); return; }
    if (G.state === 'play') { if (hit(5)) cycle(1); if (hit(4)) cycle(-1); if (hit(9)) pause(); } else if (G.state === 'pause' && hit(9)) resume();
  }
  function bindMenus() {
    const on = (id, f) => { $(id).onclick = () => { AU.init(); AU.sfx('ui'); f(); }; };
    on('btnNew', newGame); on('btnContinue', () => { G.score = 0; G.p = null; startLevel(Math.min(6, save.reached - 1)); }); on('btnLevels', levelSelect);
    on('btnHow', () => show('how')); on('btnOpts', () => { G.optBack = 'menu'; show('opts'); });
    for (const b of document.querySelectorAll('.back')) b.onclick = () => { AU.sfx('ui'); show(G.state === 'pause' ? 'pause' : 'menu'); };
    on('btnResume', resume); on('btnRestart', () => { G.p = null; startLevel(G.level); }); on('btnPOpts', () => show('opts')); on('btnQuit', toMenu);
    on('btnRetry', () => { G.p = null; startLevel(G.level); }); on('btnDeadMenu', toMenu);
    const sl = (id, k, f) => { const e = $(id); e.value = save[k]; e.oninput = () => { save[k] = +e.value; store(); AU.setVol(save.vol, save.mvol); if (f) f(); }; };
    sl('optSens', 'sens'); sl('optVol', 'vol'); sl('optMus', 'mvol');
    $('btnContinue').classList.toggle('hide', save.reached < 2);
    AU.want = 'title'; for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => AU.wake(), true);
  }

  /* ---------- main loop ---------- */
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; pollPad();
    if (G.state === 'play' && Wd) { update(dt); if (G.state === 'play' || G.state === 'cut') drawWeapon(); }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
    const h = $('hurt'); if (+h.style.opacity > 0) h.style.opacity = Math.max(0, h.style.opacity - dt * 1.6);
    if (Wd && G.state !== 'menu' && !CUT.active()) renderer.render(scene, camera);
  }

  /* testing hooks */
  PS.dbg = { go: (n) => { AU.init(); for (let k = 1; k <= 7; k++) if (save.weapons.indexOf(k) < 0) save.weapons.push(k); G.p = null; startLevel(n); }, killAll: () => { for (const e of Wd.enemies.slice()) kill(e, true); }, tp: (cx, cz) => { G.p.x = (cx + 0.5) * CS; G.p.z = (cz + 0.5) * CS; G.p.y = Math.max(0, hAt(G.p.x, G.p.z)); }, look: (y, pt) => { G.p.yaw = y; G.p.pitch = pt || 0; }, world: () => Wd, god: (v) => { G.god = v; }, fire: fire, save: () => save };
  addEventListener('DOMContentLoaded', init);
})();
