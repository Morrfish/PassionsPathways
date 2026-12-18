/* Promptlands: the world. Materials list + texture sheet, land generation, chunk storage, chunk meshes and light. */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util;
  const CS = 16, CH = 64, SEA = 20, TILE = 32, COLS = 32, SHEET = TILE * COLS;
  PL.CS = CS; PL.CH = CH; PL.SEA = SEA;

  /* ================= materials ================= */
  const mats = PL.mats = [null];                 // id 0 is air
  const OPAQUE = PL.OPAQUE = new Uint8Array(1024), SOLID = PL.SOLID = new Uint8Array(1024), BLOCKSKY = new Uint8Array(1024);
  const sheet = document.createElement('canvas'); sheet.width = sheet.height = SHEET;
  const sctx = sheet.getContext('2d', { willReadFrequently: true });
  PL.sheet = sheet;
  let texture = null;
  const FACES = ['top', 'side', 'bottom'];
  const tilePos = (id, f) => { const n = id * 3 + f; return [(n % COLS) * TILE, Math.floor(n / COLS) * TILE]; };
  PL.tilePos = tilePos;

  function drawMat(m, frame) {
    for (let f = 0; f < 3; f++) {
      const img = m.frames[frame][f], p = tilePos(m.id, f);
      sctx.putImageData(img, p[0], p[1]);
    }
  }
  /* add (or re-add, when loading a save) a material. def = { id?, name, prompt, variant, spec, builtin } */
  PL.addMaterial = function (def) {
    const id = def.id || mats.length;
    if (id * 3 + 2 >= COLS * COLS) return null;
    const spec = def.spec, p = spec.props || {};
    const m = { id, name: def.name, prompt: def.prompt || '', variant: def.variant || 0, spec, props: p, builtin: !!def.builtin, key: def.key || null };
    const cutout = spec.pattern === 'leaves' || (spec.overlays || []).indexOf('holey') >= 0;
    m.blended = (spec.alpha != null && spec.alpha < 1) || spec.pattern === 'glass';
    m.liquid = !!p.liquid;
    m.solid = !p.liquid && !p.ghost;
    m.opaque = !m.blended && !cutout;
    m.glow = p.glow ? (spec.glowColor || spec.c1).map(v => v / 255) : null;
    m.fx = p.flames ? 7 : p.confetti ? 4 : p.hearts ? 5 : p.sparkle ? 1 : p.smoke ? 2 : p.bubbles ? 3 : p.drip ? 6 : p.fan ? 8 : 0;
    m.spot = p.teleport ? 1 : p.tasty ? 2 : p.scary ? 3 : p.grow ? 4 : 0;        // blocks the game needs to be able to find
    m.tweak = def.tweak || null;
    m.animated = !!p.animated;
    m.unbreakable = !!def.unbreakable;
    const nFrames = m.animated ? 4 : 1;
    m.frames = [];
    for (let fr = 0; fr < nFrames; fr++) m.frames.push(FACES.map(f => new ImageData(PL.renderTileHi(spec, f, fr), TILE, TILE)));
    let holes = false; m.frames[0].forEach(img => { for (let i = 3; i < img.data.length; i += 4) if (img.data[i] < 128) { holes = true; break; } });
    if (holes && !m.blended) m.opaque = false;            // erased spots (from the paint editor) can be seen through
    const avg = [0, 0, 0], d = m.frames[0][1].data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) { avg[0] += d[i]; avg[1] += d[i + 1]; avg[2] += d[i + 2]; n++; }
    m.color = n ? avg.map(v => v / n / 255) : [1, 1, 1];
    mats[id] = m;
    OPAQUE[id] = m.opaque ? 1 : 0; SOLID[id] = m.solid ? 1 : 0; BLOCKSKY[id] = (m.opaque || cutout || (holes && !m.blended)) ? 1 : 0;
    drawMat(m, 0);
    if (texture) texture.needsUpdate = true;
    return m;
  };
  /* a small picture of a material for the hotbar and menus */
  PL.iconFor = function (id, size) {
    const c = document.createElement('canvas'); c.width = c.height = size || 48;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const m = mats[id]; if (!m) return c;
    const s = c.width, tmp = document.createElement('canvas'); tmp.width = tmp.height = TILE; const tg = tmp.getContext('2d');
    const face = (f, shade) => { tg.putImageData(m.frames[0][f], 0, 0); if (shade) { tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(0,0,0,' + shade + ')'; tg.fillRect(0, 0, TILE, TILE); tg.globalCompositeOperation = 'source-over'; } };
    // a little cube: top, left side, right side
    const h = s / 2, q = s / 4;
    face(0, 0); g.setTransform(h / TILE, q / TILE, -h / TILE, q / TILE, h, 0); g.drawImage(tmp, 0, 0);
    tg.clearRect(0, 0, TILE, TILE); face(1, .18); g.setTransform(h / TILE, q / TILE, 0, h / TILE, 0, q); g.drawImage(tmp, 0, 0);
    tg.clearRect(0, 0, TILE, TILE); face(1, .38); g.setTransform(h / TILE, -q / TILE, 0, h / TILE, h, h); g.drawImage(tmp, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    return c;
  };
  let animFrame = 0;
  PL.tickAnimation = function () {
    animFrame = (animFrame + 1) % 4; let any = false;
    for (let i = 1; i < mats.length; i++) { const m = mats[i]; if (m && m.animated) { drawMat(m, animFrame); any = true; } }
    if (any && texture) texture.needsUpdate = true;
  };

  /* the blocks every world starts with. They are made by the same Forge the player uses. */
  const B = PL.B = {};
  PL.setupBuiltins = function () {
    const mk = (key, name, prompt, patch, extra) => {
      const r = PL.parsePrompt(prompt, 0); Object.assign(r.spec, patch || {});
      B[key] = PL.addMaterial(Object.assign({ name, prompt, spec: r.spec, builtin: true, key }, extra || {})).id;
    };
    const h = U.hexRgb;
    mk('grass', 'Grass', 'grass', { pattern: 'dirt', c1: h('#8a6238'), c2: h('#5e4124'), cap: h('#5fae3e'), faces: { top: { pattern: 'grasstop', c1: h('#5fae3e'), c2: h('#7fc653') } } });
    mk('dirt', 'Dirt', 'dirt');
    mk('stone', 'Stone', 'stone');
    mk('sand', 'Sand', 'sand', { props: {} });
    mk('water', 'Water', 'water');
    mk('log', 'Log', 'log');
    mk('leaves', 'Leaves', 'leaves');
    mk('planks', 'Planks', 'wood planks');
    mk('snow', 'Snow', 'snow');
    mk('bedrock', 'Bedrock', 'dark cracked stone', { c1: h('#34343c'), c2: h('#1c1c22') }, { unbreakable: true });
    mk('brick', 'Brick', 'brick');
    mk('glass', 'Glass', 'glass');
    mk('lamp', 'Lamp', 'glowing yellow lamp core', { pattern: 'plain', overlays: ['framed', 'glowcore'] });
    PL.firstCustomId = mats.length;
  };

  /* ================= land ================= */
  let seed = 1;
  function vnoise(x, z, s) {
    const x0 = Math.floor(x), z0 = Math.floor(z), tx = x - x0, tz = z - z0, sx = tx * tx * (3 - 2 * tx), sz = tz * tz * (3 - 2 * tz);
    const a = U.hash2(x0, z0, s), b = U.hash2(x0 + 1, z0, s), c = U.hash2(x0, z0 + 1, s), d = U.hash2(x0 + 1, z0 + 1, s);
    return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
  }
  function landHeight(x, z) {
    const big = vnoise(x / 96, z / 96, seed) * .62 + vnoise(x / 41, z / 41, seed + 1) * .38;
    const hills = vnoise(x / 19, z / 19, seed + 2) - .5, bumps = vnoise(x / 7, z / 7, seed + 3) - .5;
    const mount = Math.max(0, vnoise(x / 150, z / 150, seed + 4) - .55) * 60;
    return Math.max(2, Math.min(CH - 12, Math.round(9 + big * 26 + hills * 9 + bumps * 2.5 + mount)));
  }
  PL.landHeight = landHeight;
  const treeAt = (x, z, h) => h > SEA + 1 && h < 40 && U.hash2(x, z, seed + 9) < .014;

  function Chunk(cx, cz) {
    this.cx = cx; this.cz = cz; this.data = new Uint16Array(CS * CS * CH); this.hm = new Uint8Array(CS * CS);
    this.mesh = null; this.meshT = null; this.dirty = true; this.emitters = []; this.fx = []; this.spots = []; this.scanDirty = true;
  }
  const chunks = PL.chunks = new Map();
  let edits = new Map();                         // "cx,cz" -> Map(index -> id): only the blocks the player changed
  const key = (cx, cz) => cx + ',' + cz;

  function generate(ch) {
    const d = ch.data, x0 = ch.cx * CS, z0 = ch.cz * CS;
    for (let z = 0; z < CS; z++) for (let x = 0; x < CS; x++) {
      const h = landHeight(x0 + x, z0 + z), i = x + z * CS;
      for (let y = 0; y <= Math.max(h, SEA); y++) {
        let id;
        if (y === 0) id = B.bedrock;
        else if (y > h) id = B.water;
        else if (y < h - 3) id = B.stone;
        else if (h <= SEA + 1) id = B.sand;
        else if (h > 44) id = y === h ? B.snow : B.stone;
        else id = y === h ? B.grass : B.dirt;
        d[i + y * 256] = id;
      }
    }
    // trees can hang over from the next chunk, so check a little past the edges
    for (let z = -2; z < CS + 2; z++) for (let x = -2; x < CS + 2; x++) {
      const wx = x0 + x, wz = z0 + z, h = landHeight(wx, wz);
      if (!treeAt(wx, wz, h)) continue;
      const th = 4 + Math.floor(U.hash2(wx, wz, seed + 10) * 3);
      const put = (px, py, pz, id, soft) => { if (px < 0 || pz < 0 || px >= CS || pz >= CS || py >= CH) return; const k = px + pz * CS + py * 256; if (!soft || !d[k]) d[k] = id; };
      for (let dy = -2; dy <= 1; dy++) { const r = dy >= 0 ? 1 : 2; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === 1 || U.hash2(wx + dx, wz + dz + dy, seed + 11) < .5)) continue; put(x + dx, h + th + dy, z + dz, B.leaves, true); } }
      for (let y = 1; y <= th; y++) put(x, h + y, z, B.log, false);
    }
    const e = edits.get(key(ch.cx, ch.cz));
    if (e) e.forEach((id, idx) => { d[idx] = mats[id] ? id : 0; });
    for (let i = 0; i < 256; i++) colHeight(ch, i);
  }
  function colHeight(ch, i) { let y = CH - 1; const d = ch.data; while (y > 0 && !BLOCKSKY[d[i + y * 256]]) y--; ch.hm[i] = y; }
  function getChunk(cx, cz) { const k = key(cx, cz); let c = chunks.get(k); if (!c) { c = new Chunk(cx, cz); generate(c); chunks.set(k, c); } return c; }
  PL.getChunk = getChunk;
  PL.getBlock = function (x, y, z) {
    if (y < 0) return B.bedrock; if (y >= CH) return 0;
    const c = getChunk(x >> 4, z >> 4);
    return c.data[(x & 15) + (z & 15) * CS + y * 256];
  };
  const getBlock = PL.getBlock;
  function skyAt(x, y, z) { const c = getChunk(x >> 4, z >> 4); return y > c.hm[(x & 15) + (z & 15) * CS] ? 1 : 0; }

  PL.setBlock = function (x, y, z, id) {
    if (y < 1 || y >= CH) return false;
    const cx = x >> 4, cz = z >> 4, c = getChunk(cx, cz), lx = x & 15, lz = z & 15, idx = lx + lz * CS + y * 256;
    const old = c.data[idx]; if (old === id) return false;
    c.data[idx] = id; colHeight(c, lx + lz * CS);
    const k = key(cx, cz); let e = edits.get(k); if (!e) edits.set(k, e = new Map()); e.set(idx, id);
    const far = (mats[old] && mats[old].glow) || (mats[id] && mats[id].glow) ? 8 : 1;   // light reaches into the chunks next door
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (dx < 0 && lx >= far) continue; if (dx > 0 && lx < CS - far) continue;
      if (dz < 0 && lz >= far) continue; if (dz > 0 && lz < CS - far) continue;
      const n = chunks.get(key(cx + dx, cz + dz)); if (n) { n.dirty = true; n.urgent = true; }
    }
    c.scanDirty = true; PL.changed = true;
    return true;
  };

  /* ================= saving ================= */
  PL.newWorld = function (s) { seed = s | 0; PL.seed = seed; PL.clearMeshes(); chunks.clear(); edits = new Map(); };
  PL.exportEdits = function () { const o = {}; edits.forEach((m, k) => { const a = []; m.forEach((id, idx) => a.push(idx, id)); if (a.length) o[k] = a; }); return o; };
  PL.importEdits = function (o) { edits = new Map(); for (const k in o) { const m = new Map(), a = o[k]; for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); edits.set(k, m); } };

  /* ================= drawing chunks ================= */
  let scene, matSolid, matClear;
  const uniforms = { map: { value: null }, uSky: { value: new THREE.Color(1, 1, 1) }, uFog: { value: new THREE.Color(.6, .8, 1) }, uFogNear: { value: 40 }, uFogFar: { value: 90 } };
  PL.uniforms = uniforms;
  const VERT = 'attribute float shade; attribute float sky; attribute vec3 glow; varying vec2 vUv; varying vec3 vLight; varying float vDepth;' +
    'uniform vec3 uSky; void main(){ vUv = uv; vLight = max(uSky * (0.4 + 0.6 * sky), glow) * shade; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }';
  const FRAG = 'uniform sampler2D map; uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar; varying vec2 vUv; varying vec3 vLight; varying float vDepth;' +
    'void main(){ vec4 t = texture2D(map, vUv); if (t.a < ALPHA_CUT) discard; vec3 c = t.rgb * vLight; float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0); gl_FragColor = vec4(mix(c, uFog, f), t.a); }';
  PL.initRender = function (sc) {
    scene = sc;
    texture = new THREE.CanvasTexture(sheet);
    texture.magFilter = texture.minFilter = THREE.NearestFilter; texture.generateMipmaps = false;
    uniforms.map.value = texture;
    matSolid = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, defines: { ALPHA_CUT: '0.5' } });
    matClear = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, defines: { ALPHA_CUT: '0.02' }, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  };
  PL.clearMeshes = function () { chunks.forEach(dropMesh); };
  function dropMesh(c) { [c.mesh, c.meshT].forEach(m => { if (m) { scene.remove(m); m.geometry.dispose(); } }); c.mesh = c.meshT = null; }

  // the six faces: which way they point, and the two directions across the face
  const DIRS = [
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], sh: .78, f: 1 }, { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], sh: .78, f: 1 },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], sh: 1, f: 0 }, { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], sh: .55, f: 2 },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], sh: .9, f: 1 }, { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], sh: .9, f: 1 }
  ];
  DIRS.forEach(d => { d.o = [0, 1, 2].map(i => (d.n[i] > 0 ? 1 : 0) + (d.u[i] < 0 ? 1 : 0) + (d.v[i] < 0 ? 1 : 0)); });
  const AO = [.52, .7, .86, 1], LR = 8;
  const LW = CS + 2, light = new Float32Array(LW * LW * CH * 3);

  function scan(c) {             // find this chunk's glowing blocks and the ones that give off sparkles or smoke
    c.emitters.length = 0; c.fx.length = 0; c.spots.length = 0; const d = c.data;
    for (let i = 0; i < d.length; i++) {
      const id = d[i]; if (!id) continue; const m = mats[id]; if (!m || (!m.glow && !m.fx && !m.spot)) continue;
      const x = i & 15, z = (i >> 4) & 15, y = i >> 8;
      if (m.glow) c.emitters.push(x, y, z, id);
      if (m.fx && c.fx.length < 240 && (m.fx === 6 ? (y > 0 && !d[i - 256]) : (y + 1 >= CH || !OPAQUE[d[i + 256]]))) c.fx.push(x, y, z, m.fx, id);
      if (m.spot && c.spots.length < 600) c.spots.push(x, y, z, m.spot);
    }
    c.scanDirty = false;
  }
  /* the nearest special block of one kind (1 teleport, 2 tasty, 3 scary, 4 grows) within r blocks. skip: a spot not to count */
  PL.nearSpot = function (kind, x, y, z, r, skip, matId) {
    let best = null, bd = r * r;
    const c0 = Math.floor((x - r) / CS), c1 = Math.floor((x + r) / CS), d0 = Math.floor((z - r) / CS), d1 = Math.floor((z + r) / CS);
    for (let cz = d0; cz <= d1; cz++) for (let cx = c0; cx <= c1; cx++) {
      const c = chunks.get(cx + ',' + cz); if (!c) continue; if (c.scanDirty) scan(c);
      const sp = c.spots;
      for (let i = 0; i < sp.length; i += 4) {
        if (sp[i + 3] !== kind) continue;
        const sx = cx * CS + sp[i], sy = sp[i + 1], sz = cz * CS + sp[i + 2];
        if (skip && sx === skip[0] && sy === skip[1] && sz === skip[2]) continue;
        if (matId && c.data[sp[i] + sp[i + 2] * 16 + sy * 256] !== matId) continue;
        const dd = (sx + .5 - x) * (sx + .5 - x) + (sy + .5 - y) * (sy + .5 - y) + (sz + .5 - z) * (sz + .5 - z);
        if (dd < bd) { bd = dd; best = [sx, sy, sz]; }
      }
    }
    return best;
  };
  /* a random special block of one kind near x,z */
  PL.randomSpot = function (kind, x, z) {
    const found = [], pcx = Math.floor(x / CS), pcz = Math.floor(z / CS);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const c = chunks.get((pcx + dx) + ',' + (pcz + dz)); if (!c) continue; if (c.scanDirty) scan(c);
      const sp = c.spots; for (let i = 0; i < sp.length; i += 4) if (sp[i + 3] === kind) found.push(c.cx * CS + sp[i], sp[i + 1], c.cz * CS + sp[i + 2]);
    }
    if (!found.length) return null; const i = Math.floor(Math.random() * (found.length / 3)) * 3;
    return [found[i], found[i + 1], found[i + 2]];
  };
  function buildLight(c) {
    light.fill(0); let count = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const n = getChunk(c.cx + dx, c.cz + dz); if (n.scanDirty) scan(n);
      const e = n.emitters, step = e.length > 2400 ? 8 : 4;       // a huge lake of lava: use every other block
      for (let i = 0; i < e.length; i += step) {
        const ex = e[i] + dx * CS, ey = e[i + 1], ez = e[i + 2] + dz * CS;
        if (ex < -LR || ex > CS + LR || ez < -LR || ez > CS + LR) continue;
        const g = mats[e[i + 3]].glow; count++;
        const x1 = Math.max(-1, ex - LR), x2 = Math.min(CS, ex + LR), z1 = Math.max(-1, ez - LR), z2 = Math.min(CS, ez + LR), y1 = Math.max(0, ey - LR), y2 = Math.min(CH - 1, ey + LR);
        for (let y = y1; y <= y2; y++) for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) {
          const dd = (x - ex) * (x - ex) + (y - ey) * (y - ey) + (z - ez) * (z - ez); if (dd >= LR * LR) continue;
          const f = 1 - Math.sqrt(dd) / LR, v = f * f * 1.25, k = ((x + 1) + (z + 1) * LW + y * LW * LW) * 3;
          if (g[0] * v > light[k]) light[k] = g[0] * v; if (g[1] * v > light[k + 1]) light[k + 1] = g[1] * v; if (g[2] * v > light[k + 2]) light[k + 2] = g[2] * v;
        }
      }
    }
    return count;
  }

  function meshChunk(c) {
    const lit = buildLight(c) > 0;
    const P = [[], []], UV = [[], []], SH = [[], []], SK = [[], []], GL = [[], []], IX = [[], []];
    const d = c.data, x0 = c.cx * CS, z0 = c.cz * CS, e = .02 / SHEET;
    const at = (x, y, z) => (y < 0 ? B.bedrock : y >= CH ? 0 : (x >= 0 && x < CS && z >= 0 && z < CS) ? d[x + z * CS + y * 256] : getBlock(x0 + x, y, z0 + z));
    for (let y = 0; y < CH; y++) for (let z = 0; z < CS; z++) for (let x = 0; x < CS; x++) {
      const id = d[x + z * CS + y * 256]; if (!id) continue;
      const m = mats[id]; if (!m) continue;
      const L = m.blended ? 1 : 0, low = m.liquid && at(x, y + 1, z) !== id;
      for (let di = 0; di < 6; di++) {
        const D = DIRS[di], n = D.n, nx = x + n[0], ny = y + n[1], nz = z + n[2];
        const nb = at(nx, ny, nz);
        if (nb && (OPAQUE[nb] || nb === id)) continue;
        if (y === 0 && di === 3) continue;
        let sky = 0, gr = 0, gg = 0, gb = 0;
        if (m.glow) { gr = gg = gb = 1; sky = 1; }
        else {
          const wx = x0 + nx, wz = z0 + nz;
          sky = (skyAt(wx, ny, wz) * 2 + skyAt(wx + 1, ny, wz) + skyAt(wx - 1, ny, wz) + skyAt(wx, ny, wz + 1) + skyAt(wx, ny, wz - 1)) / 6;
          if (lit && ny >= 0 && ny < CH) { const k = ((nx + 1) + (nz + 1) * LW + ny * LW * LW) * 3; gr = light[k]; gg = light[k + 1]; gb = light[k + 2]; }
        }
        const tp = tilePos(id, D.f), u0 = tp[0] / SHEET, v0 = 1 - tp[1] / SHEET, ts = TILE / SHEET;
        const base = P[L].length / 3, ao = [0, 0, 0, 0], u = D.u, v = D.v, o = D.o;
        for (let k = 0; k < 4; k++) {
          const su = k === 1 || k === 2 ? 1 : 0, sv = k > 1 ? 1 : 0;
          let py = y + o[1] + su * u[1] + sv * v[1]; if (low && py > y + .5) py -= .12;
          P[L].push(x0 + x + o[0] + su * u[0] + sv * v[0], py, z0 + z + o[2] + su * u[2] + sv * v[2]);
          UV[L].push(u0 + (su ? ts - e : e), v0 - (sv ? e : ts - e));
          let a = 3;
          if (!m.glow && !L) {
            const a1 = su * 2 - 1, a2 = sv * 2 - 1;
            const s1 = OPAQUE[at(nx + a1 * u[0], ny + a1 * u[1], nz + a1 * u[2])], s2 = OPAQUE[at(nx + a2 * v[0], ny + a2 * v[1], nz + a2 * v[2])];
            a = s1 && s2 ? 0 : 3 - s1 - s2 - OPAQUE[at(nx + a1 * u[0] + a2 * v[0], ny + a1 * u[1] + a2 * v[1], nz + a1 * u[2] + a2 * v[2])];
          }
          ao[k] = a;
          SH[L].push(m.glow ? 1 : D.sh * AO[a]); SK[L].push(sky); GL[L].push(gr, gg, gb);
        }
        if (ao[0] + ao[2] >= ao[1] + ao[3]) IX[L].push(base, base + 1, base + 2, base, base + 2, base + 3);
        else IX[L].push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
      }
    }
    dropMesh(c);
    for (let L = 0; L < 2; L++) {
      if (!IX[L].length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P[L], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(UV[L], 2));
      g.setAttribute('shade', new THREE.Float32BufferAttribute(SH[L], 1));
      g.setAttribute('sky', new THREE.Float32BufferAttribute(SK[L], 1));
      g.setAttribute('glow', new THREE.Float32BufferAttribute(GL[L], 3));
      g.setIndex(IX[L]);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + 8, CH / 2, z0 + 8), 36);
      const mesh = new THREE.Mesh(g, L ? matClear : matSolid);
      if (L) { mesh.renderOrder = 2; c.meshT = mesh; } else c.mesh = mesh;
      scene.add(mesh);
    }
    c.dirty = false; c.urgent = false;
  }

  /* build the chunks around the player, nearest first, a few milliseconds at a time */
  PL.viewDist = 5;
  PL.updateChunks = function (px, pz, budgetMs) {
    const pcx = Math.floor(px / CS), pcz = Math.floor(pz / CS), R = PL.viewDist, t0 = performance.now();
    const todo = [];
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dz * dz > R * R + 1) continue;
      const c = chunks.get(key(pcx + dx, pcz + dz));
      if (!c || c.dirty) todo.push([(c && c.urgent ? -1000 : 0) + dx * dx + dz * dz, pcx + dx, pcz + dz]);
    }
    todo.sort((a, b) => a[0] - b[0]);
    let built = 0;
    for (let i = 0; i < todo.length; i++) {
      meshChunk(getChunk(todo[i][1], todo[i][2])); built++;
      if (performance.now() - t0 > budgetMs && todo[i][0] >= 0) break;
    }
    if (!built || (PL.frameNo & 63) === 0) {       // tidy up chunks that are far behind us
      chunks.forEach((c, k) => { const dx = c.cx - pcx, dz = c.cz - pcz; if (dx * dx + dz * dz > (R + 3) * (R + 3)) { dropMesh(c); chunks.delete(k); } });
    }
    return todo.length - built;
  };
})();
