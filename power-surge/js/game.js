/* POWER SURGE: the game engine. One first-person engine that changes its look, its resolution and its rules for each era. */
(function () {
  'use strict';
  const PS = window.PS, T = THREE, A = PS.art, AU = PS.audio, CUT = PS.cut;
  const CS = 2, WALL = 6, STEP = 0.65, EYE = 1.6, PR = 0.4, GRAV = 21;
  const $ = (id) => document.getElementById(id);
  const NOLOCK = /nolock/.test(location.search);
  const ENEMY_KEYS = { 1: { V: 'car' }, 2: { A: 'blockhead', B: 'hopper', C: 'wingbird', U: 'cannon', Z: 'kingblock' }, 3: { A: 'slime', B: 'skeleton', C: 'bat', Z: 'knight', Y: 'champion' }, 4: { A: 'zombie', B: 'hound', C: 'eye' }, 5: { A: 'trooper', B: 'brute', C: 'drone', R: 'reactor' }, 6: { A: 'rival' } };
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
    const w = innerWidth, h = innerHeight, cvs = renderer.domElement;
    const rh = Math.round(Math.min(h * Math.min(devicePixelRatio || 1, 1.5), 720));
    renderer.setSize(Math.round(rh * w / h), rh, false);
    cvs.style.imageRendering = 'auto';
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

  function setGrid(g) {
    Wd.w = g.w; Wd.h = g.h; Wd.C = g.g; Wd.H = new Float32Array(g.w * g.h);
    for (let z = 0; z < g.h; z++) for (let x = 0; x < g.w; x++) { const c = g.g[z][x]; Wd.H[z * g.w + x] = c === '#' || c === 'Y' ? WALL : c === '~' ? -8 : c === '.' ? 0 : (+c) * 0.6; }
  }
  function meshTerrain(mats) {
    if (Wd.terrain) { scene.remove(Wd.terrain); Wd.terrain.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    const era = Wd.era, gw = Wd.w, gh = Wd.h, grp = new T.Group();
    for (const k in mats) if (mats[k]) mats[k].side = T.DoubleSide;
    const B = { floor: { p: [], u: [], n: [] }, wall: { p: [], u: [], n: [] }, block: { p: [], u: [], n: [] } };
    const quad = (b, pts, nx, ny, nz, uv) => { for (const i of [0, 1, 2, 0, 2, 3]) { b.p.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]); b.n.push(nx, ny, nz); b.u.push(uv[i * 2], uv[i * 2 + 1]); } };
    for (let z = 0; z < gh; z++) for (let x = 0; x < gw; x++) {
      const h = cellH(x, z), c = Wd.C[z][x], x0 = x * CS, z0 = z * CS, x1 = x0 + CS, z1 = z0 + CS;
      if (c === 'Y') { quad(B.floor, [x0, 0, z0, x0, 0, z1, x1, 0, z1, x1, 0, z0], 0, 1, 0, [0, 0, 0, 1, 1, 1, 1, 0]); continue; }
      if (c !== '#' && c !== '~') quad(h > 0 ? B.block : B.floor, [x0, h, z0, x0, h, z1, x1, h, z1, x1, h, z0], 0, 1, 0, [0, 0, 0, 1, 1, 1, 1, 0]);
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + d[0], nz = z + d[1]; if (nx < 0 || nz < 0 || nx >= gw || nz >= gh) continue;
        const hn = cellH(nx, nz); if (hn >= h) continue;
        const cx = x0 + 1 + d[0], cz = z0 + 1 + d[1], tx = d[1], tz = -d[0];
        quad(c === '#' ? B.wall : h > 0 ? B.block : B.floor, [cx - tx, hn, cz - tz, cx + tx, hn, cz + tz, cx + tx, h, cz + tz, cx - tx, h, cz - tz], d[0], 0, d[1], [0, hn / CS, 1, hn / CS, 1, h / CS, 0, h / CS]);
      }
    }
    for (const k in B) { if (!B[k].p.length) continue; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(B[k].p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(B[k].n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(B[k].u, 2)); grp.add(new T.Mesh(geo, mats[k])); }
    if (era.ceil && mats.ceil) { mats.ceil.map.repeat.set(gw, gh); const c = new T.Mesh(new T.PlaneGeometry(gw * CS, gh * CS), mats.ceil); c.rotation.x = Math.PI / 2; c.position.set(gw, WALL, gh); grp.add(c); }
    scene.add(grp); Wd.terrain = grp;
  }
  function placeEnts(g, first) {
    const era = Wd.era, p = G.p; let lights = 0;
    for (const e of g.ents) {
      const x = (e.x + 0.5) * CS, z = (e.z + 0.5) * CS, h = Math.max(0, cellH(e.x, e.z) >= WALL ? 0 : cellH(e.x, e.z));
      const ek = (ENEMY_KEYS[era.id] || {})[e.c];
      if (e.c === 'P') { if (first) { p.x = x; p.z = z; p.y = h; p.yaw = e.yaw || 0; p.safe = [x, h, z]; } }
      else if (ek) spawn(ek, x, z, e.dir ? { dir: e.dir } : null);
      else if (e.c === 'b') addBlock(e.x, e.z, e.t, e);
      else if (e.c === 'u') addUse(e.t, x, z, h, e);
      else if (e.c === 'j') addPad(e.t, x, z, h);
      else if (e.c === 'O') addRing(e.i, x, z, h);
      else if (e.c === 'X') makeExit(x, z);
      else if (e.c === 'D') { Wd.H[e.z * g.w + e.x] = WALL; const m = new T.Mesh(new T.BoxGeometry(CS, 5, CS), new T.MeshBasicMaterial({ map: A.sprite('door')[0] })); m.position.set(x, 2.5, z); scene.add(m); Wd.doors.push({ x: x, z: z, cx: e.x, cz: e.z, mesh: m }); }
      else if (e.c === 'T') { if (era.style === 'hd') { if (lights++ < 9) { Wd.lamps.push([x, z]); if (Wd.lampPool.length < 4) { const l = new T.PointLight(0x9fdcff, 1.6, 22); scene.add(l); Wd.lampPool.push(l); } const bulb = new T.Mesh(new T.BoxGeometry(1.2, 0.08, 1.2), new T.MeshBasicMaterial({ color: 0xcfeeff })); bulb.position.set(x, WALL - 0.05, z); scene.add(bulb); } } else addPick('torch', x, z, h, true); }
      else if (e.c === 'W') { if (first || save.weapons.indexOf(era.id) < 0) addPick('weapon', x, z, h); }
      else { const kind = { h: 'health', m: 'ammo', k: 'key', c: 'coin', s: 'star', q: 'chest', S: 'shard', G: 'gem', d: 'dot', o: 'cup', p: 'power' }[e.c]; if (kind) addPick(kind, x, z, h); }
    }
  }
  function buildLevel(n) {
    const def = PS.LEVELS[n], era = PS.ERAS[n], g = def.grid, st = era.style;
    scene = new T.Scene(); scene.background = era.id === 2 ? A.sky('#2f6fe0', '#a8d8ff') : era.id === 6 ? A.sky('#3a8ee6', '#cdefff') : new T.Color(era.sky);
    if (era.fog) scene.fog = new T.Fog(era.fogc, 2, era.fog);
    scene.add(new T.AmbientLight(0xffffff, st === 'hd' ? 0.42 : era.id === 3 ? 0.6 : era.id === 2 ? 0.85 : 0.75));
    const sun = new T.DirectionalLight(0xffffff, st === 'hd' ? 0.25 : era.id === 3 ? 0.3 : 0.6); sun.position.set(0.5, 1, 0.3); scene.add(sun);
    Wd = { era: era, def: def, n: n, enemies: [], shots: [], picks: [], fx: [], doors: [], marks: [], lamps: [], lampPool: [], got: 0, time: 0, exit: null, feedT: 12, style: st, anims: [],
      blocks: new Map(), uses: [], pads: [], rings: [], shk: [], cnt: {}, inv: {}, qd: [], round: -1, waveT: 1.2, tellT: 0, raceT: 0, near: null };
    setGrid(g); meshTerrain(A.world(era, def.rounds ? def.rounds[0].pal : null));
    decorate(era, g);
    // the player
    const sv = G.p, p = G.p = { x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, hp: 100, shield: era.shield ? 50 : 0, cd: 0, key: 0, safe: [0, 0, 0], hurtT: 9, bob: 0, recoil: 0, fireT: 9, boost: 0, inv: 0, cur: sv ? sv.cur : 1, last: 1, ammo: {} };
    for (const w of PS.WEAPONS) p.ammo[w.id] = w.ammo;
    if (save.weapons.indexOf(p.cur) < 0) p.cur = 1;
    placeEnts(g, true);
    if (def.storm) { const s = def.storm, m = new T.Mesh(new T.CylinderGeometry(1, 1, 60, 48, 1, true), new T.MeshBasicMaterial({ color: 0x9a3bff, transparent: true, opacity: 0.33, side: T.DoubleSide, depthWrite: false, fog: false })); m.position.set(s.x * CS, 20, s.z * CS); m.scale.set(s.r0, 1, s.r0); scene.add(m); Wd.storm = { mesh: m, x: s.x * CS, z: s.z * CS, r: s.r0 }; }
    Wd.rivals0 = Wd.enemies.filter(e => e.type === 'rival').length;
    if (st === 'hd') { Wd.torch = new T.PointLight(0xffffff, 0.9, 16); scene.add(Wd.torch); }
    if (era.id === 3) { Wd.torch = new T.PointLight(0xffc890, 0.9, 22); scene.add(Wd.torch); }
    document.body.className = 'era' + era.id; resize(); hudInv(); $('prompt').style.display = 'none'; $('power').style.display = 'none';
  }
  /* a new round in the same room: the whole arena is rebuilt as a different game */
  function clearThings() {
    for (const e of Wd.enemies) scene.remove(e.o); Wd.enemies = [];
    for (const s of Wd.shots) scene.remove(s.o); Wd.shots = [];
    for (const k of Wd.picks) scene.remove(k.o); Wd.picks = [];
    for (const m of Wd.marks) scene.remove(m.o); Wd.marks = [];
    Wd.blocks.forEach(b => scene.remove(b.o)); Wd.blocks.clear();
    for (const u of Wd.uses) scene.remove(u.o); Wd.uses = []; Wd.near = null;
  }
  function spawnFoes(r) {
    const zz = r.spawnZ || Wd.def.spawnZ;
    for (const w of r.foes || []) for (let i = 0; i < w[1]; i++) { const s = PS.ENEMIES[w[0]].big && w[1] === 1 ? [Wd.w, 10] : freeSpot(zz[0], zz[1]); spawn(w[0], s[0], s[1]); }
  }
  function startRound(i) {
    const def = Wd.def, r = def.rounds[i], p = G.p; Wd.round = i; Wd.roundDone = false; Wd.cnt = {}; p.inv = 0; $('power').style.display = 'none';
    clearThings();
    const g = new PS.Grid(def.grid.w, def.grid.h).border(); r.build(g);
    setGrid(g); meshTerrain(A.world(Wd.era, r.pal)); placeEnts(g, false); spawnFoes(r);
    if (r.start) { p.x = (r.start[0] + 0.5) * CS; p.z = (r.start[1] + 0.5) * CS; }
    if (hAt(p.x, p.z) !== 0 || blockAt(p.x, p.z)) { p.x = (def.start[0] + 0.5) * CS; p.z = (def.start[1] + 0.5) * CS; }
    p.y = Math.max(0, ground(p.x, p.z, PR)); p.vy = 0; p.safe = [p.x, p.y, p.z];
    if (i > 0) for (const k of ['health', 'ammo']) { const s = freeSpot(Wd.h - 8, Wd.h - 3); addPick(k, s[0], s[1], 0); }
    const boss = r.foes && r.foes[0][0] === 'glitch';
    msg(boss ? 'THE GLITCH KING!' : 'ROUND ' + (i + 1) + ': ' + r.name, 3); AU.sfx(boss ? 'thunder' : 'portal'); if (boss) AU.music('boss');
    $('hurt').style.background = '#fff'; $('hurt').style.opacity = 0.8; setTimeout(() => { $('hurt').style.background = ''; }, 500);
  }


  function decorate(era, g) {
    const big = (name, x, y, z, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: A.sprite(name)[0], fog: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); };
    if (era.id === 2) { for (let i = 0; i < 16; i++) { big('cloud', i * 11 - 6, 13 + (i % 3) * 4, i % 2 ? -22 : 44, 14); big('hill', i * 12 - 4, 3, i % 2 ? 40 : -18, 22); } }
    if (era.id === 6) { for (let i = 0; i < 10; i++) big('cloud', Math.cos(i) * 150 + 45, 46 + (i % 3) * 9, Math.sin(i) * 150 + 45, 50); }
    if (era.id === 7 || era.id === 1) {
      const n = era.id === 7 ? 500 : 60, pos = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 1.3 + 0.1, r = 180; pos.push(Math.cos(a) * Math.cos(b) * r + g.w, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r + g.h); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); scene.add(new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: era.id === 7 ? 1.4 : 3, sizeAttenuation: false })));
    }
    if (era.id === 7) { const s = new T.Mesh(new T.CircleGeometry(60, 40), new T.MeshBasicMaterial({ color: 0xff3bd0, fog: false })); s.position.set(g.w, 34, -150); scene.add(s); }
  }

  /* ---------- things in the world ---------- */
  function sprite(name, size) { const fr = A.sprite(name), sp = new T.Sprite(new T.SpriteMaterial({ map: fr[0], alphaTest: 0.2 })); sp.scale.set(size * fr[0].image.width / fr[0].image.height, size, 1); sp.userData.fr = fr; return sp; }
  function addPick(kind, x, z, h, decor) {
    const era = Wd.era; let o;
    const spr = { health: 'heart', ammo: 'ammo', key: 'key', coin: 'coin', weapon: 'crate', torch: 'torch', chest: 'crate', star: 'coin', gem: 'gem', shard: 'shard', dot: 'dot', cup: 'cup', power: 'dot' }[kind];
    if (era.id <= 3 || kind === 'torch') { o = sprite(spr, kind === 'torch' ? 1.6 : kind === 'power' ? 2.2 : 1.0); o.position.set(x, h + (kind === 'torch' ? 0.8 : 0.8), z); }
    else {
      const st = era.style, mk = (c) => A.mat(st, c, { glow: 1, solid: 1 });
      o = new T.Group();
      if (kind === 'health') { o.add(new T.Mesh(new T.BoxGeometry(0.7, 0.24, 0.24), mk(0xff3b5c)), new T.Mesh(new T.BoxGeometry(0.24, 0.7, 0.24), mk(0xff3b5c))); }
      else if (kind === 'ammo') o.add(new T.Mesh(new T.BoxGeometry(0.55, 0.4, 0.4), mk(0x4d8bff)));
      else if (kind === 'gem') o.add(new T.Mesh(new T.OctahedronGeometry(0.45, 0), mk(0x3bffd0)));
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
    if (d.bounce) { const a = Math.random() * 6.28; e.vx = d.axis ? ((o && o.dir) || 1) : Math.cos(a); e.vz = d.axis ? 0 : Math.sin(a); }
    if (d.fly) e.y += d.fly;
    if (d.sprite) { e.o = sprite(d.sprite, d.size); e.isSprite = true; }
    else { e.o = A.mesh(d.mesh, style === 'flat' || style === 'pix' ? 'poly' : style, type === 'rival' ? rivalTint() : null); if (d.mesh === 'glitch') A.glitchFace(e.o.userData.parts, 1, 0); for (const k in e.o.userData.parts) { const q = e.o.userData.parts[k]; if (q.rotation) q.userData.base = q.rotation.x; } }
    if (type === 'rival') e.tag = TAGS[Wd.enemies.length % TAGS.length];
    scene.add(e.o); Wd.enemies.push(e); placeEnemy(e); return e;
  }
  function rivalTint() { const c = [0xff5ab0, 0x5cf0ff, 0xffd43b, 0x7dff6a, 0xff7a3b, 0xb07dff]; const a = c[Math.floor(Math.random() * 6)], b = c[Math.floor(Math.random() * 6)]; return [a, 0x2a2540, b]; }
  function placeEnemy(e) {
    if (e.isSprite) e.o.position.set(e.x, e.y + e.def.size / 2, e.z);
    else e.o.position.set(e.x, e.y, e.z);
  }
  function burst(x, y, z, col, n, sp) {
    for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ color: col })); const k = 0.16; s.scale.set(k, k, 1); s.position.set(x, y, z); scene.add(s); Wd.fx.push({ o: s, vx: (Math.random() - 0.5) * sp, vy: Math.random() * sp * 0.8, vz: (Math.random() - 0.5) * sp, life: 0.35 + Math.random() * 0.3, g: 12 }); }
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
      Wd.melee = true; hitBlock(blockAt(p.x + f.x * 1.6, p.z + f.z * 1.6) || blockAt(p.x + f.x * 3, p.z + f.z * 3), w.dmg);
      for (const e of Wd.enemies.slice()) { const dx = e.x - p.x, dz = e.z - p.z, dy = e.y + e.def.h / 2 - (p.y + EYE), d = Math.hypot(dx, dy, dz); if (d < w.range + e.def.r && (dx * f.x + dy * f.y + dz * f.z) / d > 0.45) hitEnemy(e, w.dmg, f.x, f.z); }
      Wd.melee = false;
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
    if (best) hitEnemy(best, dmg, dx, dz); else if (wall < 60) hitBlock(blockAt(x + dx * (wall + 0.1), z + dz * (wall + 0.1)), dmg);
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
    count('kill_' + e.type); if (Wd.melee) count('kill_blade');
    if (e.def.split) for (const sd of [-1, 1]) spawn(e.def.split, e.x + sd * 0.7, e.z + sd * 0.4);
    if (byPlayer && Wd.era.id === 3) { Wd.inv.gold = (Wd.inv.gold || 0) + 2; hudInv(); }
    if (byPlayer) { G.score += e.def.score; if (Math.random() < 0.16 && !e.def.kamikaze) addPick(Math.random() < 0.5 ? 'health' : 'ammo', e.x, e.z, Math.max(0, hAt(e.x, e.z))); }
    if (e.tag) feed(byPlayer ? 'You eliminated ' + e.tag : e.tag + ' was eliminated by ' + (e.by || 'the storm'));
    if (e.type === 'glitch') { for (const o of Wd.enemies.slice()) kill(o, false); Wd.bossDead = 1.6; }
    hudScore();
  }
  function hurt(d) {
    const p = G.p; if (G.god || p.inv > 0 || G.state !== 'play') return; p.hurtT = 0;
    if (p.shield > 0) { const s = Math.min(p.shield, d); p.shield -= s; d -= s; }
    p.hp -= d; AU.sfx('hurt'); $('hurt').style.opacity = 0.7;
    if (p.hp <= 0) { p.hp = 0; die(); } hudHp();
  }
  function explode(s) {
    boomFx(s.x, s.y, s.z, s.splash, 0xffd43b); AU.sfx('boom');
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) hitBlock(blockAt(s.x + a * CS, s.z + b * CS), s.dmg);
    for (const e of Wd.enemies.slice()) { const d = Math.hypot(e.x - s.x, e.y + e.def.h / 2 - s.y, e.z - s.z); if (d < s.splash + e.def.r) hitEnemy(e, s.dmg * (1 - 0.5 * d / (s.splash + e.def.r)), e.x - s.x, e.z - s.z); }
  }

  /* ---------- update ---------- */
  function update(dt) {
    const p = G.p, era = Wd.era; Wd.time += dt; p.hurtT += dt; p.fireT += dt;
    // look
    const sens = 0.0023 * save.sens; p.yaw -= mouse.dx * sens + pad.lx * 2.6 * save.sens * dt; p.pitch -= mouse.dy * sens + pad.ly * 1.8 * save.sens * dt; mouse.dx = mouse.dy = 0;
    const turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), tilt = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); p.yaw += turn * 2.2 * dt; p.pitch += tilt * 1.4 * dt;
    p.pitch = Math.max(-1.45, Math.min(1.45, p.pitch));
    // move
    let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - pad.mz, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pad.mx;
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const sp = ((keys.ShiftLeft || keys.ShiftRight || pad.run) ? 9.6 : 6.6) * (p.boost > 0 ? 1.7 : 1), sn = Math.sin(p.yaw), cs = Math.cos(p.yaw);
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
    updShots(dt); updPicks(dt); updThings(dt); updFx(dt); updGoal(dt);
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
    if (d.bounce) {
      const vx = e.vx * d.speed * dt, vz = e.vz * d.speed * dt, fy = d.fly ? e.y - 0.4 : e.y;
      if (!blocked(e.x + vx, e.z, d.r, fy, false)) e.x += vx; else e.vx = -e.vx;
      if (!blocked(e.x, e.z + vz, d.r, fy, false)) e.z += vz; else e.vz = -e.vz;
    } else if (e.awake && !d.still && !moving) {
      const pref = d.pref || 0;
      if (dist > pref + 1) { mx = nx; mz = nz; } else if (dist < pref * 0.55) { mx = -nx; mz = -nz; }
      if (pref) { e.sideT -= dt; if (e.sideT <= 0) { e.side = -e.side; e.sideT = 1.5 + Math.random() * 2; } mx += -nz * e.side * 0.8; mz += nx * e.side * 0.8; }
      moving = true;
    }
    if (moving && d.speed && !d.bounce) {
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
    if (p.inv > 0 && !d.big && d.hp < 1e6 && dist < d.r + PR + 0.6 && p.y < e.y + d.h + 0.4 && p.y + EYE + 0.2 > e.y) { kill(e, true); return; }   // powered up: just run them over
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
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2 + (Math.random() - 0.5) * 0.05, c = Math.sqrt(Math.max(0, 1 - el * el)); shot(e.x, sy, e.z, Math.sin(a) * c, el, Math.cos(a) * c, { speed: d.shot.speed, dmg: d.shot.dmg, color: d.shot.color, size: 0.34, grav: 0, mine: false }); }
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
      if (h > s.y - s.size * 0.3) { if (s.mine && !s.splash) hitBlock(blockAt(s.x, s.z), s.dmg); if (s.bounce > 0 && h < WALL && py >= h) { s.bounce--; s.y = h + s.size * 0.3; s.vy = Math.abs(s.vy) * 0.75 + 1.5; } else dead = true; }
      if (Wd.era.ceil && s.y > WALL) dead = true;
      if (!dead && s.mine) { for (const e of Wd.enemies) { const r = Math.max(e.def.r, e.def.h / 2) + s.size * 0.5; if (Math.abs(e.x - s.x) < r && Math.abs(e.z - s.z) < r && Math.abs(e.y + e.def.h / 2 - s.y) < r) { if (!s.splash) hitEnemy(e, s.dmg, s.vx / s.speed, s.vz / s.speed); dead = true; break; } } }
      else if (!dead && Math.abs(p.x - s.x) < 0.5 && Math.abs(p.z - s.z) < 0.5 && s.y > p.y && s.y < p.y + 1.9) { hurt(s.dmg); dead = true; }
      if (dead || s.life <= 0) { if (s.splash) explode(s); else if (dead) burst(s.x, s.y, s.z, s.color, 3, 3); scene.remove(s.o); Wd.shots.splice(i, 1); } else s.o.position.set(s.x, s.y, s.z);
    }
    for (let i = Wd.marks.length - 1; i >= 0; i--) { const m = Wd.marks[i]; m.t -= dt; m.o.scale.setScalar(0.4 + m.t * 0.6); if (m.t <= 0) { scene.remove(m.o); Wd.marks.splice(i, 1); const b = sprite('bolt', 14); b.material.fog = false; b.position.set(m.x, 7, m.z); scene.add(b); Wd.fx.push({ o: b, vx: 0, vy: 0, vz: 0, life: 0.18, g: 0 }); AU.sfx('zap'); if (Math.hypot(p.x - m.x, p.z - m.z) < 2.2) hurt(20); } }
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
      else if (k.kind === 'coin') { count('coin'); G.score += 50; AU.sfx('coin'); hudScore(); }
      else if (k.kind === 'star') { Wd.got++; count('star'); G.score += 500; AU.sfx('weapon'); msg('POLY STAR ' + Wd.got + ' / ' + Wd.def.need); hudScore(); }
      else if (k.kind === 'gem' || k.kind === 'shard' || k.kind === 'dot' || k.kind === 'cup') { count(k.kind); G.score += 100; AU.sfx('coin'); hudScore(); if (k.kind === 'shard') msg('CRYSTAL SHARD ' + C('shard') + ' / 3'); }
      else if (k.kind === 'power') { p.inv = 8; G.score += 200; AU.sfx('shield'); hudScore(); msg('POWER ORB! You cannot be hurt. Run the imps over!', 2.5); }
      else if (k.kind === 'key') { p.key++; AU.sfx('weapon'); msg('You got the KEY! Find the big door.'); }
      else if (k.kind === 'chest') { giveAmmo(); p.hp = Math.min(100, p.hp + 25); AU.sfx('weapon'); msg('CHEST: ammo and health!'); hudHp(); }
      else if (k.kind === 'weapon') { const id = Wd.era.id, w = PS.WEAPONS[id - 1]; if (save.weapons.indexOf(id) < 0) { save.weapons.push(id); store(); } p.ammo[id] = w.ammo; p.last = p.cur; p.cur = id; AU.sfx('weapon'); msg('NEW WEAPON: ' + w.name, 3.2); hudWeapons(); }
      if (take) { scene.remove(k.o); Wd.picks.splice(i, 1); }
    }
    for (const d of Wd.doors) { if (d.open) continue; if (Math.hypot(p.x - d.x, p.z - d.z) < 3.4) { if (p.key > 0) { p.key--; d.open = true; count('door'); Wd.H[d.cz * Wd.w + d.cx] = 0; scene.remove(d.mesh); AU.sfx('door'); msg('The door grinds open...'); } else if (!d.told || Wd.time - d.told > 4) { d.told = Wd.time; msg('LOCKED. Find the key!'); } } }
    if (Wd.exit && Math.hypot(p.x - Wd.exit.x, p.z - Wd.exit.z) < 1.5) finishLevel();
  }

  /* ---------- goals ---------- */
  /* ---------- blocks: things you can break, mine and build ---------- */
  const BLOCKS = {
    brick: { h: 1.8, hp: 12, tag: 'brick', score: 30 }, crack: { h: WALL, hp: 60, tag: 'crack' }, bonus: { h: 1.2, hp: 8, tag: 'bonus', loot: 3 },
    cage: { h: 1.8, hp: 50, tag: 'cage' }, gate: { h: WALL, hp: Infinity, tag: 'gate' },
    tree: { h: 3, hp: 40, tag: 'wood', drop: 'wood', n: 2 }, stone: { h: 1.2, hp: 45, tag: 'stone', drop: 'stone', n: 1 }, ore: { h: 1.2, hp: 60, tag: 'ore', drop: 'ore', n: 1, need: 'pick' },
    plank: { h: 0, hp: Infinity, tag: 'plank', base: -8 }
  };
  const C = (k) => (Wd.cnt[k] || 0);
  function count(k) { Wd.cnt[k] = C(k) + 1; }
  function tell(s) { if (Wd.tellT > Wd.time) return; Wd.tellT = Wd.time + 2.5; msg(s, 2.5); }
  function addBlock(cx, cz, t, o) {
    const d = BLOCKS[t], k = cz * Wd.w + cx, base = d.base || 0, x = (cx + 0.5) * CS, z = (cz + 0.5) * CS; let m;
    if (t === 'tree') { m = new T.Group(); const tk = new T.Mesh(new T.BoxGeometry(1.3, 3, 1.3), A.blockMat('wood')), lf = new T.Mesh(new T.BoxGeometry(3, 2.4, 3), A.blockMat('leaf')); tk.position.y = 1.5; lf.position.y = 4.1; m.add(tk, lf); m.position.set(x, 0, z); }
    else { const hh = d.h - base; m = new T.Mesh(new T.BoxGeometry(CS * 0.98, hh, CS * 0.98), A.blockMat(t, o && o.col)); m.position.set(x, base + hh / 2, z); if (t === 'cage') { const s = sprite('pal', 1.3); s.position.y = -0.2; m.add(s); } }
    scene.add(m); Wd.H[k] = d.h; const b = { cx: cx, cz: cz, x: x, z: z, t: t, d: d, hp: d.hp, o: m, k: k, shake: 0 }; Wd.blocks.set(k, b); return b;
  }
  function blockAt(x, z) { return Wd.blocks.get(Math.floor(z / CS) * Wd.w + Math.floor(x / CS)); }
  function hitBlock(b, dmg) {
    if (!b) return; if (b.hp === Infinity) { if (b.t === 'gate') tell('LOCKED. Hack the terminals to open the blast door.'); return; }
    if (b.d.need && !Wd.inv[b.d.need]) { tell('You need a PICKAXE to mine ore. Craft one at the crafting table!'); return; }
    b.hp -= dmg * (Wd.inv.pick ? 2.5 : 1); AU.sfx('hit'); if (!b.shake) Wd.shk.push(b); b.shake = 0.1; b.o.scale.setScalar(0.93);
    if (b.hp <= 0) breakBlock(b);
  }
  function breakBlock(b) {
    scene.remove(b.o); Wd.blocks.delete(b.k); Wd.H[b.k] = 0; burst(b.x, 1, b.z, b.t === 'tree' ? 0x58d06e : 0xffffff, 10, 6); AU.sfx('kill'); count('brk_' + b.d.tag);
    if (b.d.drop) { Wd.inv[b.d.drop] = (Wd.inv[b.d.drop] || 0) + b.d.n; hudInv(); msg('+' + b.d.n + ' ' + b.d.drop.toUpperCase(), 1.2); }
    if (b.d.loot) for (let i = 0; i < b.d.loot; i++) addPick('coin', b.x + (i - 1) * 0.5, b.z + (i % 2) * 0.5, 0);
    if (b.d.score) { G.score += b.d.score; hudScore(); }
    if (b.t === 'cage') msg('A Poly Pal is free!'); if (b.t === 'crack') msg('A secret cave!');
  }

  /* ---------- things you can use with E ---------- */
  const SIGN = { elder: 'ELDER', shop: 'SHOP', term: 'TERMINAL', crew: 'CREW', craft: 'CRAFTING', build: 'BUILD', gold: 'GOLD CHEST', beacon: 'BEACON', pylon: 'PYLON' };
  const LABEL = { elder: 'talk to the Elder', shop: 'buy a potion (10 gold)', term: 'hack the terminal', crew: 'free the crew member', craft: 'craft', build: 'place a bridge block (1 stone)', gold: 'open the golden chest', beacon: 'light the beacon', pylon: 'light the pylon' };
  function addUse(t, x, z, h, e) {
    const g = new T.Group(), i = e.i || 0, lam = (c, em) => new T.MeshLambertMaterial({ color: c, emissive: em || 0 });
    const box = (w, hh, d, m, y) => { const o = new T.Mesh(new T.BoxGeometry(w, hh, d), m); o.position.y = y; g.add(o); return o; };
    if (t === 'elder' || t === 'shop') { const s = sprite(t, t === 'shop' ? 2.8 : 2.3); s.position.y = t === 'shop' ? 1.4 : 1.15; g.add(s); }
    else if (t === 'term') { box(0.9, 1.1, 0.5, lam(0x3a4250), 0.55); g.userData.lit = box(0.8, 0.5, 0.56, new T.MeshBasicMaterial({ color: 0xff5a3b }), 1.35); }
    else if (t === 'crew') { box(0.5, 1.5, 0.3, lam(0xffb03b), 0.85); box(0.36, 0.36, 0.36, lam(0xf2c79a), 1.8); box(1.1, 2.3, 1.1, new T.MeshLambertMaterial({ color: 0x5cf0ff, transparent: true, opacity: 0.4 }), 1.15); }
    else if (t === 'craft') { box(1.3, 0.9, 1.3, A.blockMat('wood'), 0.45); box(1.45, 0.15, 1.45, A.blockMat('plank'), 0.98); }
    else if (t === 'build') box(CS * 0.96, 0.2, CS * 0.96, new T.MeshBasicMaterial({ color: 0xfff06a, transparent: true, opacity: 0.45 }), -0.1);
    else if (t === 'gold') box(1.2, 0.8, 0.8, lam(0xffd43b, 0x6a4a00), 0.4);
    else if (t === 'beacon') { box(0.5, 1.4, 0.5, lam(0x8a909c), 0.7); g.userData.lit = box(0.7, 0.4, 0.7, new T.MeshBasicMaterial({ color: 0x444a55 }), 1.6); }
    else if (t === 'pylon') { const c = [0xff3b5c, 0x3bd0ff, 0xfff06a, 0x5cff5c][i]; box(0.6, 2.6, 0.6, new T.MeshBasicMaterial({ color: 0x2a2a44 }), 1.3); g.userData.lit = box(0.9, 0.5, 0.9, new T.MeshBasicMaterial({ color: c, wireframe: true }), 2.9); g.userData.col = c; }
    const lb = A.label(SIGN[t] + (t === 'pylon' ? ' ' + (i + 1) : '')); lb.position.y = t === 'build' ? 1.0 : 3.5; g.add(lb);
    g.position.set(x, h, z); scene.add(g); const u = { t: t, x: x, z: z, y: h, i: i, o: g, used: false }; Wd.uses.push(u); return u;
  }
  function useIt(u) {
    const p = G.p, inv = Wd.inv, done = (keep) => { u.used = true; count('use_' + u.t); AU.sfx('weapon'); if (!keep) scene.remove(u.o); };
    if (u.t === 'elder') { done(true); msg('ELDER: "Hero! Two keys open the way. Earn gold, buy a potion, win the duel, then face the Dark Knight."', 7); }
    else if (u.t === 'shop') { if ((inv.gold || 0) >= 10) { inv.gold -= 10; p.hp = 100; hudHp(); hudInv(); count('use_shop'); AU.sfx('weapon'); msg('POTION! Health fully restored.'); } else tell('SHOP: "A potion costs 10 gold. You have ' + (inv.gold || 0) + '. Go and beat some monsters!"'); }
    else if (u.t === 'term') { done(true); u.o.userData.lit.material.color.setHex(0x5cff5c); msg('TERMINAL HACKED ' + C('use_term') + ' / 3'); }
    else if (u.t === 'crew') { done(); addPick('health', u.x, u.z, u.y); msg('CREW MEMBER FREED! "Thanks, kid!"'); }
    else if (u.t === 'craft') {
      if (!inv.pick) { if ((inv.wood || 0) >= 3 && (inv.stone || 0) >= 2) { inv.wood -= 3; inv.stone -= 2; inv.pick = 1; count('craft_pick'); AU.sfx('weapon'); msg('CRAFTED: PICKAXE! You mine faster and can mine ORE.', 4); } else tell('PICKAXE needs 3 wood and 2 stone. Shoot trees and grey rocks to mine them.'); }
      else if (!inv.armour) { if ((inv.ore || 0) >= 3) { inv.ore -= 3; inv.armour = 1; p.hp = 100; p.shield = 50; hudHp(); count('craft_armour'); AU.sfx('weapon'); msg('CRAFTED: ORE ARMOUR! Full health and shield.', 4); } else tell('ORE ARMOUR needs 3 ore. The ore mine is to the west.'); }
      else tell('Nothing left to craft.');
      hudInv();
    }
    else if (u.t === 'build') { if ((inv.stone || 0) >= 1) { inv.stone--; hudInv(); addBlock(Math.floor(u.x / CS), Math.floor(u.z / CS), 'plank'); done(); msg('BRIDGE BLOCK PLACED ' + C('use_build') + ' / 3'); } else tell('You need STONE to build. Mine the grey rocks.'); }
    else if (u.t === 'gold') { done(); giveAmmo(); giveAmmo(); p.hp = 100; hudHp(); msg('GOLDEN LOOT! Full ammo and health.', 3); }
    else if (u.t === 'beacon') { done(true); u.o.userData.lit.material.color.setHex(0xfff06a); const beam = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 60, 8), new T.MeshBasicMaterial({ color: 0xfff06a, transparent: true, opacity: 0.5, fog: false })); beam.position.y = 31; u.o.add(beam); feed('Beacon lit'); }
    else if (u.t === 'pylon') {
      if (u.i === C('use_pylon')) { done(true); u.o.userData.lit.material.wireframe = false; msg('PYLON ' + (u.i + 1) + ' LIT'); }
      else { Wd.cnt.use_pylon = 0; for (const o of Wd.uses) if (o.t === 'pylon') { o.used = false; o.o.userData.lit.material.wireframe = true; } AU.sfx('hurt'); msg('Wrong order! Start again with pylon 1.'); }
    }
  }
  function addPad(t, x, z, h) { const m = new T.Mesh(new T.BoxGeometry(1.5, 0.16, 1.5), new T.MeshBasicMaterial({ color: t === 'jump' ? 0xff4df0 : 0x5cf0ff })); m.position.set(x, h + 0.08, z); scene.add(m); const a = new T.Mesh(new T.ConeGeometry(0.4, 0.7, 4), new T.MeshBasicMaterial({ color: 0xffffff })); a.position.set(x, h + 0.7, z); scene.add(a); Wd.anims.push(a); Wd.pads.push({ t: t, x: x, z: z, y: h }); }
  function addRing(i, x, z, h) { const m = new T.Mesh(new T.TorusGeometry(1.5, 0.14, 8, 28), new T.MeshBasicMaterial({ color: 0x556070 })); m.position.set(x, h + 1.7, z); scene.add(m); Wd.rings[i] = { i: i, x: x, z: z, o: m }; }
  function updThings(dt) {
    const p = G.p;
    for (let i = Wd.shk.length - 1; i >= 0; i--) { const b = Wd.shk[i]; b.shake -= dt; if (b.shake <= 0) { b.shake = 0; b.o.scale.setScalar(1); Wd.shk.splice(i, 1); } }
    let nu = null, nd = 3.4; for (const u of Wd.uses) { if (u.used) continue; const d = Math.hypot(u.x - p.x, u.z - p.z); if (d < nd && Math.abs(u.y - p.y) < 2.6) { nd = d; nu = u; } }
    if (nu !== Wd.near) { Wd.near = nu; const e = $('prompt'); e.style.display = nu ? 'block' : 'none'; if (nu) e.textContent = (touch ? 'Tap USE to ' : padSeen ? 'Press Y or E to ' : 'Press E to ') + LABEL[nu.t]; $('touch').classList.toggle('use', !!nu); }
    if (p.boost > 0) p.boost -= dt;
    if (p.inv > 0) { p.inv -= dt; const e = $('power'), s = Math.ceil(p.inv); if (p.inv <= 0) { e.style.display = 'none'; AU.sfx('hurt'); msg('Power orb worn off!', 1.5); } else if (e.dataset.s !== '' + s) { e.dataset.s = s; e.style.display = 'block'; e.textContent = 'INVINCIBLE ' + s; e.classList.toggle('low', s <= 2); } }
    for (const d of Wd.pads) if (Math.abs(p.x - d.x) < 1 && Math.abs(p.z - d.z) < 1 && Math.abs(p.y - d.y) < 0.3) { if (d.t === 'jump') { p.vy = 13.5; p.y += 0.05; AU.sfx('jump'); } else if (p.boost <= 0) { AU.sfx('shield'); msg('SPEED BOOST!', 1.2); } if (d.t === 'dash') p.boost = 4; }
    for (const r of Wd.rings) {
      const on = r.i === C('ring') && !C('race'); r.o.material.color.setHex(on ? 0xfff06a : r.i < C('ring') || C('race') ? 0x5cff5c : 0x556070); r.o.rotation.y += dt * (on ? 2.5 : 0.5);
      if (on && Math.hypot(p.x - r.x, p.z - r.z) < 2) { count('ring'); AU.sfx('coin'); if (r.i === 0) { Wd.raceT = 45; msg('RING RACE! Hit all 8 rings before the clock runs out!', 3); } if (C('ring') >= Wd.rings.length) count('race'); }
    }
    if (C('ring') > 0 && !C('race')) { Wd.raceT -= dt; if (Wd.raceT <= 0) { Wd.cnt.ring = 0; AU.sfx('hurt'); msg('Too slow! Start the ring race again.'); } }
  }

  /* ---------- quests ---------- */
  function nearest(list) { const p = G.p; let b = null, bd = 1e9; for (const o of list) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } return b; }
  const nP = (k) => () => nearest(Wd.picks.filter(q => q.kind === k));
  const nE = (t) => () => nearest(Wd.enemies.filter(q => q.type === t));
  const nU = (t) => () => nearest(Wd.uses.filter(q => q.t === t && !q.used));
  const nB = (t) => () => { const l = []; Wd.blocks.forEach(b => { if (b.d.tag === t) l.push(b); }); return nearest(l); };
  const QUESTS = [null,
    [{ t: 'Collect coins', k: 'coin', n: 40, tg: nP('coin') }, { t: 'Smash gold bonus crates', k: 'brk_bonus', n: 6, tg: nB('bonus') },
      { t: 'Find crystal shards behind cracked walls', k: 'shard', n: 3, tg: () => nB('crack')() || nP('shard')() }, { t: 'Defeat King Blockhead', k: 'kill_kingblock', n: 1, tg: nE('kingblock') }],
    [{ t: 'Talk to the Elder', k: 'use_elder', n: 1, tg: nU('elder') },
      { t: 'Find keys and open the locked doors', k: 'door', n: 2, tg: () => { const d = Wd.doors.find(q => !q.open); return d && G.p.key ? d : nP('key')() || d; } },
      { t: 'Collect speed gems', k: 'gem', n: 12, tg: nP('gem') }, { t: 'Win the duel with the Champion', k: 'kill_champion', n: 1, tg: nE('champion') },
      { t: 'Buy a potion at the shop (10 gold)', k: 'use_shop', n: 1, tg: nU('shop') }, { t: 'Defeat the Dark Knight', k: 'kill_knight', n: 1, tg: nE('knight') }],
    [{ t: 'Collect Poly Stars', k: 'star', n: 8, tg: nP('star') }, { t: () => 'Win the ring race' + (C('ring') ? ' (' + C('ring') + '/8, ' + Math.ceil(Wd.raceT) + 's)' : ''), k: 'race', n: 1, tg: () => Wd.rings[C('ring')] },
      { t: 'Break the cages to free the Poly Pals', k: 'brk_cage', n: 3, tg: nB('cage') }],
    [{ t: 'Hack the terminals', k: 'use_term', n: 3, tg: nU('term'), on: () => { const l = []; Wd.blocks.forEach(b => { if (b.t === 'gate') l.push(b); }); l.forEach(breakBlock); AU.sfx('door'); msg('THE BLAST DOOR IS OPEN!', 3); } },
      { t: 'Free the crew members', k: 'use_crew', n: 3, tg: nU('crew') }, { t: 'Destroy the reactor cores', k: 'kill_reactor', n: 5, tg: nE('reactor') }],
    [{ t: 'Chop down trees for wood', k: 'brk_wood', n: 4, tg: nB('wood') }, { t: 'Mine grey rocks for stone', k: 'brk_stone', n: 6, tg: nB('stone') },
      { t: 'Craft a pickaxe at the crafting table', k: 'craft_pick', n: 1, tg: nU('craft') }, { t: 'Mine ore with the pickaxe', k: 'brk_ore', n: 3, tg: nB('ore') },
      { t: 'Craft ore armour', k: 'craft_armour', n: 1, tg: nU('craft') }, { t: 'Build the bridge', k: 'use_build', n: 3, tg: nU('build') },
      { t: 'Open the golden chest', k: 'use_gold', n: 1, tg: nU('gold'), on: () => { Wd.stormOn = true; Wd.stormT0 = Wd.time; AU.sfx('thunder'); msg('THE STORM IS CLOSING IN! Be the last one standing!', 4); } },
      { t: 'Light the beacons on the towers', k: 'use_beacon', n: 2, tg: nU('beacon') },
      { t: () => 'Be the last one standing (' + Wd.enemies.filter(e => e.type === 'rival').length + ' rivals left)', chk: () => Wd.stormOn && !Wd.enemies.some(e => e.type === 'rival'), tg: nE('rival') }],
    null];
  function freeSpot(z0, z1) { for (let i = 0; i < 60; i++) { const cx = 1 + Math.floor(Math.random() * (Wd.w - 2)), cz = z0 + Math.floor(Math.random() * (z1 - z0 + 1)); if (cellH(cx, cz) === 0) return [(cx + 0.5) * CS, (cz + 0.5) * CS]; } return [Wd.w, z0 * CS + 1]; }
  function updGoal(dt) {
    const def = Wd.def, era = Wd.era, p = G.p, qs = QUESTS[Wd.n], lines = []; let text = era.goal, done = false, target = null;
    if (def.rounds) {
      const r = def.rounds[Math.max(0, Wd.round)], foes = Wd.enemies.filter(e => !e.def.hazard), last = Wd.round >= def.rounds.length - 1;
      if (Wd.round < 0 || Wd.roundDone) { if (!(last && Wd.roundDone)) { Wd.waveT -= dt; if (Wd.waveT <= 0) startRound(Wd.round + 1); } }
      else if (!Wd.bossDead) {
        const qok = !r.k || C(r.k) >= r.n;
        if (!qok && foes.length === 0 && r.foes) { Wd.waveT -= dt; if (Wd.waveT <= 0) { Wd.waveT = 2.5; spawnFoes(r); } }
        if (qok && (r.clear === false || foes.length === 0)) { Wd.roundDone = true; Wd.waveT = 2.2; G.score += 500; hudScore(); AU.sfx('weapon'); if (!last) msg('ROUND CLEAR!', 2); }
      }
      done = last && Wd.roundDone && Wd.n < 6;
      text = done ? 'Go to the exit!' : 'ROUND ' + (Math.max(0, Wd.round) + 1) + ' / ' + def.rounds.length + ': ' + r.name;
      lines.push((r.k ? r.goal + ' ' + Math.min(r.n, C(r.k)) + '/' + r.n : r.goal + ' (' + foes.length + ' left)'));
      target = r.k === 'use_pylon' ? Wd.uses.find(u => u.t === 'pylon' && u.i === C('use_pylon')) : r.k === 'dot' || r.k === 'cup' || r.k === 'gem' ? nP(r.k)() : r.k === 'brk_brick' ? nB('brick')() : nearest(foes);
    } else if (qs) {
      let active = null; done = true;
      qs.forEach((q, i) => {
        const label = (typeof q.t === 'function' ? q.t() : q.t) + (q.n > 1 ? ' ' + Math.min(q.n, C(q.k)) + '/' + q.n : '');
        if (!Wd.qd[i] && (q.chk ? q.chk() : C(q.k) >= q.n)) { Wd.qd[i] = true; AU.sfx('weapon'); G.score += 500; hudScore(); msg('QUEST DONE: ' + (typeof q.t === 'function' ? q.t() : q.t), 3); if (q.on) q.on(); }
        if (!Wd.qd[i]) { done = false; if (!active) active = label; if (!target && q.tg) target = q.tg(); }
        lines.push((Wd.qd[i] ? '\u2714 ' : '\u25A1 ') + label);
      });
      text = done ? 'All quests done! Go to the exit!' : active;
    }
    if (Wd.storm) {
      const st = Wd.storm, sd = def.storm; st.r = Wd.stormOn ? Math.max(sd.r1, sd.r0 - (sd.r0 - sd.r1) * (Wd.time - Wd.stormT0) / sd.time) : sd.r0; st.mesh.scale.set(st.r, 1, st.r);
      const out = Math.hypot(p.x - st.x, p.z - st.z) > st.r; $('storm').style.opacity = out ? 0.45 : 0; if (out) { Wd.stormT = (Wd.stormT || 0) + dt; if (Wd.stormT > 0.5) { Wd.stormT = 0; hurt(4); msg('Get inside the circle!'); } target = { x: st.x, z: st.z }; }
      const riv = Wd.enemies.filter(e => e.type === 'rival');
      Wd.feedT -= dt; if (Wd.stormOn && Wd.feedT <= 0 && riv.length > 4) { Wd.feedT = 13 + Math.random() * 8; let far = null, fd = 30; for (const e of riv) { const d = Math.hypot(e.x - p.x, e.z - p.z); if (d > fd) { fd = d; far = e; } } if (far) { const o = riv[(riv.indexOf(far) + 1) % riv.length]; far.by = o.tag; kill(far, false); } }
    }
    if (Wd.bossDead) { Wd.bossDead -= dt; if (Wd.bossDead <= 0) { finishLevel(); return; } }
    if (done && !Wd.exit && Wd.n < 6) { const a = def.exitAt || [Math.floor(Wd.w / 2), Math.floor(Wd.h / 2)]; makeExit((a[0] + 0.5) * CS, (a[1] + 0.5) * CS); AU.sfx('portal'); msg('THE WAY FORWARD IS OPEN!', 3); }
    if (Wd.exit && done) target = Wd.exit;
    if (text !== Wd.goalText) { Wd.goalText = text; $('goal').textContent = text; }
    const qt = lines.join('\n'); if (qt !== Wd.qText) { Wd.qText = qt; $('quests').textContent = qt; }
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
  function hudInv() { const v = Wd.inv, out = []; for (const k of ['gold', 'wood', 'stone', 'ore']) if (v[k] !== undefined) out.push(k.toUpperCase() + ' ' + v[k]); if (v.pick) out.push('PICKAXE'); if (v.armour) out.push('ARMOUR'); $('inv').textContent = out.join('   '); }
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
    setTimeout(() => { if (G.state === 'play' && !locked && !touch && !NOLOCK && !padSeen) msg('CLICK THE GAME TO AIM WITH THE MOUSE', 6); }, 700);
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
        if (e.code === 'KeyQ') setWeapon(G.p.last); if (e.code === 'KeyE') { if (Wd.near) useIt(Wd.near); else cycle(1); }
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
    tz.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { const b = t.target.dataset && t.target.dataset.b; if (b === 'fire') pad.fire = true; else if (b === 'jump') pad.jump = true; else if (b === 'swap') { if (Wd && Wd.near) useIt(Wd.near); else cycle(1); } else if (b === 'pause') pause(); else if (t.clientX < innerWidth / 2 && moveId === null) { moveId = t.identifier; m0 = [t.clientX, t.clientY]; } else if (lookId === null) { lookId = t.identifier; l0 = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
    tz.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === moveId) { pad.mx = Math.max(-1, Math.min(1, (t.clientX - m0[0]) / 50)); pad.mz = Math.max(-1, Math.min(1, (t.clientY - m0[1]) / 50)); } else if (t.identifier === lookId) { mouse.dx += (t.clientX - l0[0]) * 2.2; mouse.dy += (t.clientY - l0[1]) * 2.2; l0 = [t.clientX, t.clientY]; } } e.preventDefault(); }, { passive: false });
    const end = (e) => { for (const t of e.changedTouches) { const b = t.target.dataset && t.target.dataset.b; if (b === 'fire') pad.fire = false; if (b === 'jump') pad.jump = false; if (t.identifier === moveId) { moveId = null; pad.mx = pad.mz = 0; } if (t.identifier === lookId) lookId = null; } };
    tz.addEventListener('touchend', end); tz.addEventListener('touchcancel', end);
  }
  /* game controller: plays the game and also drives every menu */
  let padSeen = false, navT = 0;
  function padMenu(gp, hit, dt) {
    const scr = Array.prototype.find.call(document.querySelectorAll('.screen'), e => !e.classList.contains('hide')); if (!scr) return;
    const items = Array.prototype.filter.call(scr.querySelectorAll('button, input[type=range]'), e => !e.classList.contains('hide') && !e.classList.contains('no') && e.offsetParent !== null);
    if (!items.length) return;
    let i = items.indexOf(document.activeElement); if (i < 0) { i = 0; items[0].focus(); }
    const cur = items[i], range = cur.tagName === 'INPUT', ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, b = (n) => gp.buttons[n] && gp.buttons[n].pressed;
    const dx = (b(15) || ax > 0.55 ? 1 : 0) - (b(14) || ax < -0.55 ? 1 : 0), dy = (b(13) || ay > 0.55 ? 1 : 0) - (b(12) || ay < -0.55 ? 1 : 0);
    navT -= dt; if (!dx && !dy) navT = 0;
    if ((dx || dy) && navT <= 0) {
      navT = 0.22;
      if (range && dx) { cur.value = +cur.value + dx * (+cur.step || 0.1); if (cur.oninput) cur.oninput(); AU.sfx('ui'); }
      else { const n = (i + (dy || dx) + items.length) % items.length; items[n].focus(); if (items[n].scrollIntoView) items[n].scrollIntoView({ block: 'nearest' }); AU.sfx('ui'); }
    }
    if (hit(0)) { AU.wake(); if (!range) cur.click(); }
    if (hit(1)) { const back = scr.querySelector('.back'); if (back) back.click(); else if (G.state === 'pause') resume(); }
  }
  function pollPad(dt) {
    const gp = navigator.getGamepads ? Array.prototype.find.call(navigator.getGamepads(), g => g && g.connected) : null; if (!gp) return;
    if (!padSeen) { padSeen = true; document.body.classList.add('pad'); const h = $('sndHint'); if (h) h.textContent = 'Controller connected: stick or D-pad to choose, A to select, B to go back'; }
    const dz = (v) => Math.abs(v) < 0.18 ? 0 : v, b = (i) => gp.buttons[i] && gp.buttons[i].pressed, hit = (i) => { const v = b(i), r = v && !pad.prev[i]; pad.prev[i] = v; return r; };
    if (!touch) { pad.mx = dz(gp.axes[0] || 0); pad.mz = dz(gp.axes[1] || 0); pad.fire = b(7) || b(2); pad.jump = b(0); pad.run = b(10) || b(6); }
    pad.lx = dz(gp.axes[2] || 0); pad.ly = dz(gp.axes[3] || 0);
    if (CUT.active()) { if (hit(0)) CUT.advance(); if (hit(9) || hit(1)) CUT.advance(true); for (const i of [2, 3, 4, 5, 12, 13, 14, 15]) hit(i); return; }
    if (G.state === 'play') {
      if (hit(3)) { if (Wd.near) useIt(Wd.near); else cycle(1); }
      if (hit(5) || hit(15)) cycle(1); if (hit(4) || hit(14)) cycle(-1); if (hit(1)) setWeapon(G.p.last); if (hit(9)) pause(); hit(0);
    } else { if (G.state === 'pause' && hit(9)) resume(); else { hit(9); padMenu(gp, hit, dt); } }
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
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; pollPad(dt);
    if (G.state === 'play' && Wd) { update(dt); if (G.state === 'play' || G.state === 'cut') drawWeapon(); }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
    const h = $('hurt'); if (+h.style.opacity > 0) h.style.opacity = Math.max(0, h.style.opacity - dt * 1.6);
    if (Wd && G.state !== 'menu' && !CUT.active()) renderer.render(scene, camera);
  }

  /* testing hooks */
  PS.dbg = { go: (n) => { AU.init(); for (let k = 1; k <= 7; k++) if (save.weapons.indexOf(k) < 0) save.weapons.push(k); G.p = null; startLevel(n); }, killAll: () => { for (const e of Wd.enemies.slice()) kill(e, true); }, tp: (cx, cz) => { G.p.x = (cx + 0.5) * CS; G.p.z = (cz + 0.5) * CS; G.p.y = Math.max(0, hAt(G.p.x, G.p.z)); }, look: (y, pt) => { G.p.yaw = y; G.p.pitch = pt || 0; }, world: () => Wd, count: (k, n) => { for (let i = 0; i < (n || 1); i++) count(k); }, use: (t) => { const u = Wd.uses.find(q => q.t === t && !q.used); if (u) useIt(u); return !!u; }, brk: (t) => { const l = []; Wd.blocks.forEach(b => { if (b.d.tag === t) l.push(b); }); l.forEach(breakBlock); return l.length; }, inv: (o) => Object.assign(Wd.inv, o), god: (v) => { G.god = v; }, fire: fire, save: () => save };
  addEventListener('DOMContentLoaded', init);
})();
