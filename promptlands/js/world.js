/* Promptlands: the world. Materials list + texture sheet, land generation, chunk storage, chunk meshes and light. */
(function () {
  'use strict';
  const PL = window.PL, U = PL.util;
  const CS = 16, CH = 64, SEA = 20, TILE = 32, COLS = 32, SHEET = TILE * COLS;
  PL.CS = CS; PL.CH = CH; PL.SEA = SEA;

  /* ================= materials ================= */
  const mats = PL.mats = [null];                 // id 0 is air
  PL.nextId = 1;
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
    let id = def.id;                               // 1-13 starter blocks, 14-299 blocks the player invents, 300+ blocks found out in the world
    if (!id) { if (PL.nextId >= 300) return null; id = PL.nextId; }
    if (id * 3 + 2 >= COLS * COLS) return null;
    if (id < 300) PL.nextId = Math.max(PL.nextId, id + 1);
    const spec = def.spec, p = spec.props || {};
    const m = { id, name: def.name, prompt: def.prompt || '', variant: def.variant || 0, spec, props: p, builtin: !!def.builtin, key: def.key || null };
    const cutout = spec.pattern === 'leaves' || (spec.overlays || []).indexOf('holey') >= 0;
    m.blended = (spec.alpha != null && spec.alpha < 1) || spec.pattern === 'glass';
    m.liquid = !!p.liquid;
    m.solid = !p.liquid && !p.ghost;
    m.opaque = !m.blended && !cutout;
    m.glow = p.glow ? (spec.glowColor || spec.c1).map(v => v / 255) : null;
    m.fx = p.flames ? 7 : p.confetti ? 4 : p.hearts ? 5 : p.sparkle ? 1 : p.smoke ? 2 : p.bubbles ? 3 : p.drip ? 6 : p.fan ? 8 : 0;
    m.spot = p.teleport ? 1 : p.tasty ? 2 : p.scary ? 3 : p.grow ? 4 : def.key === 'spawner' ? 5 : 0;        // blocks the game needs to be able to find
    m.tweak = def.tweak || null; m.mix = def.mix || null;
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
    PL.firstCustomId = PL.nextId;
    // blocks you find out in the world. They live at 300 and up so they never bump into the blocks a player invented.
    let wid = 300;
    const wk = (key, name, prompt, patch, extra) => {
      const r = PL.parsePrompt(prompt, 0); Object.assign(r.spec, patch || {});
      B[key] = PL.addMaterial(Object.assign({ id: wid++, name, prompt, spec: r.spec, builtin: true, key }, extra || {})).id;
    };
    const stone = mats[B.stone].spec;
    const ore = (c, n, sd) => {                    // stone with little lumps of something in it
      const px = PL.renderTile(stone, 'side', 0).slice(), r = U.rng(sd);
      for (let k = 0; k < n; k++) { const x = 1 + Math.floor(r() * 13), y = 1 + Math.floor(r() * 13); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach((o, j) => { if (j && r() < .3) return; const i = (x + o[0] + (y + o[1]) * 16) * 4, l = j === 0 ? 1.15 : j === 3 ? .75 : 1; px[i] = c[0] * l; px[i + 1] = c[1] * l; px[i + 2] = c[2] * l; }); }
      const e = PL.encodePaint(px); return { paint: { top: e, side: e, bottom: e } };
    };
    wk('cactus', 'Cactus', 'prickly green cactus');
    wk('ice', 'Ice', 'slippery ice');
    wk('sandstone', 'Sandstone', 'sandstone');
    wk('mgrass', 'Mystic Grass', 'grass', { pattern: 'dirt', c1: h('#5e4a78'), c2: h('#3e2f55'), cap: h('#a05ce8'), faces: { top: { pattern: 'grasstop', c1: h('#a05ce8'), c2: h('#c58cff') } } });
    wk('crystal', 'Glow Crystal', 'glowing cyan crystal sparkle');
    wk('coal', 'Coal Ore', 'stone', ore([38, 38, 44], 7, 11));
    wk('iron', 'Iron Ore', 'stone', ore([214, 164, 126], 6, 12));
    wk('gold', 'Gold Ore', 'stone', ore([246, 206, 58], 6, 13));
    wk('gem', 'Spark Ore', 'glowing stone', Object.assign(ore([90, 230, 255], 6, 14), { glowColor: [90, 220, 255] }));
    wk('dbrick', 'Dungeon Brick', 'mossy cracked dark gray brick');
    wk('chest', 'Treasure Chest', 'golden wood crate with a diamond');
    wk('ladder', 'Rope Ladder', 'climbable woven rope');
    wk('lava', 'Lava', 'lava');
    wk('pframe', 'Portal Stone', 'purple crystal brick shiny');
    wk('portal', 'Portal', 'glowing blue swirl teleport ghost sparkle', { glowColor: [90, 160, 255] });
    wk('spawner', 'Monster Cage', 'dark iron cage skull smoke');
    wk('pine', 'Pine Needles', 'dark green leaves');
    wk('mushroom', 'Mushroom Cap', 'red mushroom');
    wk('stem', 'Mushroom Stem', 'cream cloth smooth');
    PL.WORLD_BLOCKS = wid;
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
    let h = 9 + big * 26 + hills * 9 + bumps * 2.5 + mount;
    if (PL.gen >= 2 && h < 40) { const lake = vnoise(x / 64, z / 64, seed + 20); if (lake > .7) { const t = Math.min(1, (lake - .7) / .09); h += (SEA - 3.5 - h) * t * t * (3 - 2 * t); } }      // lakes
    return Math.max(2, Math.min(CH - 12, Math.round(h)));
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

  /* ---------- the newer land (PL.gen = 2): biomes, lakes, caves, ore, dungeons and portal ruins ---------- */
  PL.gen = 2;
  function h3(x, y, z, s) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function n3(x, y, z, s) {
    const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z); let tx = x - x0, ty = y - y0, tz = z - z0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); tz = tz * tz * (3 - 2 * tz);
    const a = h3(x0, y0, z0, s), b = h3(x0 + 1, y0, z0, s), c = h3(x0, y0, z0 + 1, s), d = h3(x0 + 1, y0, z0 + 1, s), e = h3(x0, y0 + 1, z0, s), f = h3(x0 + 1, y0 + 1, z0, s), g = h3(x0, y0 + 1, z0 + 1, s), k = h3(x0 + 1, y0 + 1, z0 + 1, s);
    const lo = a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz, hi = e + (f - e) * tx + (g - e) * tz + (e - f - g + k) * tx * tz;
    return lo + (hi - lo) * ty;
  }
  function biomeAt(x, z) {
    if (PL.gen < 2) return 'plains';
    const magic = vnoise(x / 170, z / 170, seed + 34) * .75 + vnoise(x / 48, z / 48, seed + 35) * .25;
    if (magic > .72) return 'mystic';
    const temp = vnoise(x / 210, z / 210, seed + 30) * .75 + vnoise(x / 50, z / 50, seed + 31) * .25, wet = vnoise(x / 190, z / 190, seed + 32) * .75 + vnoise(x / 45, z / 45, seed + 33) * .25;
    if (temp < .37) return 'snow'; if (temp > .6 && wet < .55) return 'desert'; if (wet > .56) return 'forest'; return 'plains';
  }
  PL.biomeAt = biomeAt;
  PL.BIOME_NAMES = { plains: '🌾 Grassy Plains', forest: '🌲 Deep Forest', desert: '🏜️ Sandy Desert', snow: '❄️ Snowy Tundra', mystic: '🔮 Mystic Meadow' };
  const mouthAt = (x, z) => vnoise(x / 26, z / 26, seed + 45) > .8;                    // places where a cave opens up to the sky
  function caveAt(x, y, z) {
    if (y <= 1) return false;
    const c = n3(x / 17, y / 11, z / 17, seed + 40); if (Math.abs(c - .5) < .075 && Math.abs(n3(x / 17 + 90, y / 11, z / 17, seed + 41) - .5) < .075) return true;
    return y < 30 && n3(x / 23, y / 13, z / 23, seed + 42) > .8;
  }
  /* one dungeon in most 96x96 squares of land: a brick room deep down with a rope ladder from the surface */
  const dunCache = new Map();
  function dungeonIn(cx, cz) {
    const k = cx + ',' + cz; if (dunCache.has(k)) return dunCache.get(k);
    let d = null;
    if (U.hash2(cx, cz, seed + 50) < .65) {
      const ox = cx * 96 + 18 + Math.floor(U.hash2(cx, cz, seed + 51) * 60), oz = cz * 96 + 18 + Math.floor(U.hash2(cx, cz, seed + 52) * 60), y0 = 5 + Math.floor(U.hash2(cx, cz, seed + 53) * 8);
      const hs = landHeight(ox - 4, oz - 4); if (hs > SEA + 1 && hs < 44 && hs > y0 + 9) d = { ox, oz, y0, hs };
    }
    if (dunCache.size > 400) dunCache.clear(); dunCache.set(k, d); return d;
  }
  function dungeonBlock(D, x, y, z) {            // what a dungeon puts at this spot: -1 leaves the land alone
    const dx = x - D.ox, dz = z - D.oz, dy = y - D.y0, ax = Math.abs(dx), az = Math.abs(dz);
    if (dx === -5 && dz === -4 && dy >= 1) return y <= D.hs ? B.ladder : y === D.hs + 1 ? B.dbrick : y === D.hs + 2 ? B.lamp : -1;      // the ladder, with a lamp post on top so you can find it
    if (dx === -4 && dz === -4 && dy >= 5) return y <= D.hs ? 0 : -1;               // the shaft
    if (y > D.hs - 1 && y <= D.hs && ax >= 3 && ax <= 6 && az >= 3 && az <= 5 && (dx === -6 || dx === -3 || dz === -5 || dz === -3) && dx <= -3 && dz <= -3) return B.dbrick;   // a little ring of bricks around the hole
    if (ax > 5 || az > 5 || dy < 0 || dy > 5) return -1;
    if (ax === 5 || az === 5 || dy === 0) return B.dbrick;
    if (dy === 5) return ax === 3 && az === 3 ? B.lamp : B.dbrick;
    if (dy === 1) { if (dx === 0 && dz === 0) return B.spawner; if ((dx === 3 && dz === 3) || (dx === -3 && dz === 3) || (dx === 3 && dz === -3)) return B.chest; }
    return 0;
  }
  /* one portal ruin in every 256x256 square. Each one leads to its neighbor's. */
  function portalIn(rx, rz) {
    const ax = rx * 256 + 64 + Math.floor(U.hash2(rx, rz, seed + 60) * 128), az = rz * 256 + 64 + Math.floor(U.hash2(rx, rz, seed + 61) * 128);
    return { ax, az, y: Math.max(landHeight(ax, az), SEA) };
  }
  PL.portalRuin = (x, z) => portalIn(Math.floor(x / 256), Math.floor(z / 256));
  PL.portalPartner = function (x, z) { const p = portalIn(Math.floor(x / 256) ^ 1, Math.floor(z / 256)); return [p.ax + .5, p.y + 1, p.az + 1.5]; };
  function portalBlock(R, x, y, z) {
    const dx = x - R.ax, dz = z - R.az, dy = y - R.y, ax = Math.abs(dx);
    if (ax > 3 || Math.abs(dz) > 2 || dy < 0 || dy > 6) return -1;
    if (dy === 0) return B.pframe;
    if (dz === 0 && ax <= 2 && dy <= 5) { if (ax === 2 || dy === 5) return B.pframe; if (dy >= 1 && dy <= 4) return B.portal; }
    if (dz === 0 && ax === 3 && dy === 1) return B.crystal;
    return 0;
  }
  function generate2(ch) {
    const d = ch.data, x0 = ch.cx * CS, z0 = ch.cz * CS;
    for (let z = 0; z < CS; z++) for (let x = 0; x < CS; x++) {
      const wx = x0 + x, wz = z0 + z, h = landHeight(wx, wz), i = x + z * CS, b = biomeAt(wx, wz), wet = h <= SEA + 1, mouth = !wet && mouthAt(wx, wz);
      const roof = wet ? h - 6 : mouth ? h : h - 4;                 // caves stay under the sea floor, and only break the surface at cave mouths
      for (let y = 0; y <= Math.max(h, SEA); y++) {
        let id;
        if (y === 0) id = B.bedrock;
        else if (y > h) id = b === 'snow' && y === SEA ? B.ice : B.water;
        else if (y <= roof && caveAt(wx, y, wz)) id = y <= 3 ? B.lava : 0;
        else if (y < h - 3) {
          id = b === 'desert' && y >= h - 7 ? B.sandstone : B.stone;
          if (id === B.stone) { const r = h3(wx >> 1, y >> 1, wz >> 1, seed + 46); if (r < .05 && h3(wx, y, wz, seed + 47) < .7) id = r < .006 && y < 13 ? B.gem : r < .014 && y < 20 ? B.gold : r < .028 && y < 34 ? B.iron : r >= .028 ? B.coal : B.stone; }
        }
        else if (wet) id = B.sand;
        else if (h > 44) id = y === h ? B.snow : B.stone;
        else if (b === 'desert') id = B.sand;
        else if (b === 'snow') id = y === h ? B.snow : B.dirt;
        else if (b === 'mystic') id = y === h ? B.mgrass : B.dirt;
        else id = y === h ? B.grass : B.dirt;
        d[i + y * 256] = id;
      }
    }
    // trees, cactus and crystals can hang over from the next chunk, so check a little past the edges
    const put = (px, py, pz, id, soft) => { if (px < 0 || pz < 0 || px >= CS || pz >= CS || py >= CH || py < 1) return; const k = px + pz * CS + py * 256; if (!soft || !d[k]) d[k] = id; };
    for (let z = -3; z < CS + 3; z++) for (let x = -3; x < CS + 3; x++) {
      const wx = x0 + x, wz = z0 + z, r = U.hash2(wx, wz, seed + 9); if (r > .05) continue;
      const h = landHeight(wx, wz); if (h <= SEA + 1 || h >= 42 || mouthAt(wx, wz)) continue;
      const b = biomeAt(wx, wz), r2 = U.hash2(wx, wz, seed + 10);
      if (b === 'desert') { if (r < .008) for (let y = 1; y <= 1 + Math.floor(r2 * 3); y++) put(x, h + y, z, B.cactus, false); continue; }
      if (b === 'mystic') {
        if (r < .02) for (let y = 1; y <= 1 + Math.floor(r2 * 2.5); y++) put(x, h + y, z, B.crystal, false);
        else if (r < .028) { const th = 3 + Math.floor(r2 * 3); for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dz) < 4) put(x + dx, h + th + 1, z + dz, B.mushroom, true); for (let y = 1; y <= th; y++) put(x, h + y, z, B.stem, false); }
        continue;
      }
      if (b === 'snow') {
        if (r > .016) continue; const th = 5 + Math.floor(r2 * 3);
        for (let dy = 2; dy <= th + 1; dy++) { const rad = dy > th ? 0 : dy >= th - 1 ? 1 : (dy % 2 ? 1 : 2); for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) if (Math.abs(dx) + Math.abs(dz) <= rad + (rad > 1 ? 1 : 0)) put(x + dx, h + dy, z + dz, dy > th ? B.snow : B.pine, true); }
        for (let y = 1; y <= th; y++) put(x, h + y, z, B.log, false);
        continue;
      }
      if (r > (b === 'forest' ? .05 : .009)) continue;
      const th = 4 + Math.floor(r2 * (b === 'forest' ? 5 : 3));
      for (let dy = -2; dy <= 1; dy++) { const rad = dy >= 0 ? 1 : 2; for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { if (Math.abs(dx) === rad && Math.abs(dz) === rad && (dy === 1 || U.hash2(wx + dx, wz + dz + dy, seed + 11) < .5)) continue; put(x + dx, h + th + dy, z + dz, B.leaves, true); } }
      for (let y = 1; y <= th; y++) put(x, h + y, z, B.log, false);
    }
    // dungeons and portal ruins that touch this chunk
    const stamp = (fn, S, x1, x2, y1, y2, z1, z2) => { for (let z = Math.max(z1, z0); z <= Math.min(z2, z0 + 15); z++) for (let x = Math.max(x1, x0); x <= Math.min(x2, x0 + 15); x++) for (let y = Math.max(1, y1); y <= Math.min(CH - 1, y2); y++) { const id = fn(S, x, y, z); if (id >= 0) d[(x - x0) + (z - z0) * CS + y * 256] = id; } };
    for (let cz = Math.floor((z0 - 8) / 96); cz <= Math.floor((z0 + 23) / 96); cz++) for (let cx = Math.floor((x0 - 8) / 96); cx <= Math.floor((x0 + 23) / 96); cx++) { const D = dungeonIn(cx, cz); if (D) stamp(dungeonBlock, D, D.ox - 6, D.ox + 5, D.y0, D.hs + 2, D.oz - 5, D.oz + 5); }
    for (let rz = Math.floor((z0 - 4) / 256); rz <= Math.floor((z0 + 19) / 256); rz++) for (let rx = Math.floor((x0 - 4) / 256); rx <= Math.floor((x0 + 19) / 256); rx++) { const R = portalIn(rx, rz); stamp(portalBlock, R, R.ax - 3, R.ax + 3, R.y, R.y + 6, R.az - 2, R.az + 2); }
    const e = edits.get(key(ch.cx, ch.cz));
    if (e) e.forEach((id, idx) => { d[idx] = mats[id] ? id : 0; });
    for (let i = 0; i < 256; i++) colHeight(ch, i);
  }
  function generate(ch) {
    if (PL.gen >= 2) return generate2(ch);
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
  PL.peekChunk = (cx, cz) => getChunk(cx, cz);       // for the map: the land of a chunk, made if it is not there yet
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
  PL.newWorld = function (s, gen) { seed = s | 0; PL.seed = seed; PL.gen = gen || 1; dunCache.clear(); PL.clearMeshes(); chunks.clear(); edits = new Map(); };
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
  PL.nearSpot = function (kind, x, y, z, r, skip, matId, minD) {
    let best = null, bd = r * r; const md = (minD || 0) * (minD || 0);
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
        if (dd < bd && dd >= md) { bd = dd; best = [sx, sy, sz]; }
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
