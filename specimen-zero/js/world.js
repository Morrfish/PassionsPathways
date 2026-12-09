// Specimen Zero — level geometry. Each level fills a "W" builder with scenery,
// colliders (axis-aligned boxes the blob can climb), spawn zones and creatures.
(function () {
  const { Parts, merge, TEX, boxUV, addDetail } = MODELS;
  const PI = Math.PI;
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  class W {
    constructor(scene) {
      this.scene = scene; this.group = new THREE.Group(); scene.add(this.group);
      this.parts = new Parts(); this.boxes = []; this.zones = {}; this.spawns = []; this.places = [];
      this.pedestals = []; this.labels = [];
    }
    // solid, climbable box (also drawn)
    box(x0, y0, z0, x1, y1, z1, color, collide = true) {
      this.parts.add('box', color, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0]);
      if (collide) this.collider(x0, y0, z0, x1, y1, z1);
    }
    collider(x0, y0, z0, x1, y1, z1, ent) {
      const b = { min: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], max: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], dead: false, ent: ent || null };
      this.boxes.push(b); return b;
    }
    prim(kind, color, pos, scl, rot) { this.parts.add(kind, color, pos, scl, rot); }
    // cylinder drawn round but collides as a box
    post(x, z, r, y0, y1, color, collide = true, kind = 'cyl') {
      this.parts.add(kind, color, [x, (y0 + y1) / 2, z], [r * 2, y1 - y0, r * 2]);
      if (collide) this.collider(x - r * 0.8, y0, z - r * 0.8, x + r * 0.8, y1, z + r * 0.8);
    }
    ground(half, tex, rep, color) {
      const g = new THREE.PlaneGeometry(half * 2, half * 2); g.rotateX(-PI / 2);
      if (tex) { tex.repeat.set(rep, rep); }
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: color || 0xffffff, map: tex || null, roughness: 0.9 }));
      m.receiveShadow = true; this.group.add(m);
    }
    flat(x0, z0, x1, z1, y, color, tex, tile, swap) {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2);
      if (tex) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i) * (x1 - x0) / tile, v = uv.getY(i) * (z1 - z0) / tile; if (swap) uv.setXY(i, v, u); else uv.setXY(i, u, v); } }
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, map: tex || null, roughness: 0.95 }));
      m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; this.group.add(m);
    }
    texBox(x0, y0, z0, x1, y1, z1, mat, tile) {
      const w = x1 - x0, h = y1 - y0, d = z1 - z0;
      const g = new THREE.BoxGeometry(w, h, d); boxUV(g, w, h, d, tile);
      const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      m.castShadow = true; m.receiveShadow = true; this.group.add(m); return m;
    }
    zone(name, x0, z0, x1, z1, y, altMax) { this.zones[name] = { x0, z0, x1, z1, y, altMax: altMax || 0 }; }
    spawn(sp, n, zone) { this.spawns.push({ sp, n, zone }); }
    place(sp, x, y, z, heading, opts) { this.places.push(Object.assign({ sp, x, y, z, heading: heading || 0 }, opts || {})); }
    label(text, pos, h, color) { this.labels.push({ text, pos, h, color }); }
    finish() {
      if (this.parts.list.length) {
        const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
        if (this.detail) addDetail(mat, TEX.detail(this.detail[0]), this.detail[1], this.detail[2]);
        const m = new THREE.Mesh(merge(this.parts.list), mat);
        m.castShadow = true; m.receiveShadow = true; this.group.add(m);
      }
    }
  }

  // ================================================================== LAB
  function lab(w) {
    const H = 6;
    w.half = 5.9; w.cell = 0.5;
    w.env = { bg: 0xb8c4d0, fog: [8, 22], hemi: [0xf4f8ff, 0x6a6a60, 0.6], sun: [0xffffff, 0.75], sunDir: [0.4, 1, 0.3] };
    w.ground(H, TEX.tiles('#dfe3e6', '#c9cfd4'), 24, 0xb8bcc0);
    w.detail = ['fine', 0.12, 0.6];
    // walls
    const wc = 0xb9c8d4;
    w.box(-H, 0, -H - 0.3, H, 4, -H, wc); w.box(-H, 0, H, H, 4, H + 0.3, wc);
    w.box(-H - 0.3, 0, -H, -H, 4, H, wc); w.box(H, 0, -H, H + 0.3, 4, H, wc);
    w.box(-H, 0, -H, H, 0.12, -H + 0.02, 0x8a98a4, false);
    // window glow on east wall
    w.prim('box', 0xeaf6ff, [H - 0.01, 2.2, 0], [0.02, 1.4, 3]);
    // main bench
    const top = 0.9;
    w.box(-1.6, 0.86, -0.65, 1.6, top, 0.65, 0x9aa2a8);
    w.flat(-1.6, -0.65, 1.6, 0.65, top + 0.0005, 0xffffff, TEX.concrete('#9fa7ab'), 0.35); // speckled epoxy lab-bench surface
    for (const x of [-1.56, 1.56]) for (const z of [-0.61, 0.61]) w.box(x - 0.04, 0, z - 0.04, x + 0.04, 0.86, z + 0.04, 0x707880);
    w.box(-1.5, 0.25, -0.57, 1.5, 0.29, -0.53, 0x707880); // foot rail
    // petri dish (start)
    w.post(-1.2, 0, 0.07, top, top + 0.006, 0xd8f0f4);
    w.prim('cyl', 0x7ab84a, [-1.2, top + 0.0065, 0], [0.12, 0.002, 0.12]);
    // test tube rack with the cracked tube
    w.box(-1.45, top, -0.45, -1.0, top + 0.07, -0.35, 0xc85a3a);
    for (let i = 0; i < 4; i++) w.post(-1.4 + i * 0.12, -0.4, 0.016, top + 0.02, top + 0.2, i === 1 ? 0x6a3a8a : 0xcfe8f0, i !== 1);
    // beakers
    for (const [x, z, r, h, c] of [[-0.6, 0.35, 0.06, 0.16, 0xa8e0f4], [-0.42, 0.42, 0.045, 0.12, 0xf4c8e0], [0.15, -0.4, 0.07, 0.22, 0xc8f4b0]]) {
      w.post(x, z, r, top, top + h, c); w.prim('cyl', 0x6ac8e8, [x, top + h * 0.3, z], [r * 1.9, h * 0.6, r * 1.9]);
    }
    // microscope
    w.box(0.9, top, -0.45, 1.15, top + 0.04, -0.15, 0x2a2a30);
    w.box(0.98, top + 0.04, -0.42, 1.06, top + 0.3, -0.34, 0x2a2a30);
    w.box(0.98, top + 0.25, -0.38, 1.06, top + 0.3, -0.2, 0x2a2a30);
    w.post(1.02, -0.2, 0.025, top + 0.12, top + 0.3, 0x40404a);
    w.box(0.93, top + 0.1, -0.32, 1.12, top + 0.12, -0.12, 0x2a2a30);
    // book stack
    w.box(0.3, top, 0.2, 0.55, top + 0.04, 0.5, 0x2a5aa8);
    w.box(0.32, top + 0.04, 0.22, 0.54, top + 0.075, 0.46, 0xd84a3a);
    w.box(0.31, top + 0.075, 0.21, 0.52, top + 0.11, 0.48, 0x3a9a5a);
    // notebook + pencil
    w.box(-0.25, top, 0.15, 0.05, top + 0.008, 0.55, 0xf4f0e0);
    w.prim('cyl', 0xf0c020, [-0.1, top + 0.012, 0.0], [0.008, 0.18, 0.008], [0, 0, PI / 2]);
    // fruit bowl (flies love it)
    w.post(-0.25, -0.3, 0.13, top, top + 0.05, 0xd8d0c0);
    w.prim('sph', 0xd82a2a, [-0.28, top + 0.08, -0.32], 0.07);
    w.prim('sph', 0x8ad82a, [-0.18, top + 0.075, -0.25], 0.065);
    w.prim('cyl', 0xf4d83a, [-0.25, top + 0.06, -0.22], [0.035, 0.2, 0.035], [0, 0.5, PI / 2 - 0.3]);
    // counter along the north wall
    w.box(-5.95, 0, -5.95, 2, 0.86, -4.85, 0x8aa0b4);
    w.box(-5.95, 0.86, -5.95, 2, 0.9, -4.85, 0x30343a);
    w.box(-5.9, 0.9, -5.95, -4.8, 1.0, -5.5, 0xb8c0c8); // sink back
    w.post(-5.2, -5.7, 0.02, 0.9, 1.25, 0x9aa0a8);
    w.box(-0.5, 0.9, -5.9, 0.2, 1.25, -5.4, 0xe8e8e8); // jar
    w.box(1.0, 0.9, -5.9, 1.8, 1.6, -5.3, 0x6a7a8a); // incubator
    w.box(1.05, 1.0, -5.31, 1.75, 1.5, -5.29, 0x2a4a5a, false);
    // shelves on north wall above counter
    w.box(-5.9, 1.8, -5.95, 0, 1.84, -5.6, 0xd0d0d0);
    w.box(-5.9, 2.5, -5.95, 0, 2.54, -5.6, 0xd0d0d0);
    // east cabinets
    w.box(5.1, 0, -3, 5.95, 0.9, 3, 0x8aa0b4);
    w.box(5.1, 0.9, -3, 5.95, 0.94, 3, 0x30343a);
    // lab stool
    w.post(-2.2, 1.0, 0.04, 0, 0.6, 0x707880);
    w.post(-2.2, 1.0, 0.2, 0.6, 0.66, 0x3a3a50);
    // trash can + paper
    w.post(4.4, 4.6, 0.25, 0, 0.6, 0x5a6a7a);
    w.prim('ico', 0xf4f4f0, [3.8, 0.05, 4.5], 0.1);
    // floor vent (exit)
    w.box(-4.6, 0, 5.85, -3.4, 0.45, 5.98, 0x3a3a40);
    for (let i = 0; i < 6; i++) w.prim('box', 0x1a1a1e, [-4, 0.06 + i * 0.065, 5.84], [1.1, 0.03, 0.02]);
    w.exit = { pos: [-4, 0, 5.6], r: 0.35 };
    w.start = [-1.2, top + 0.02, 0];
    w.zone('bench', -1.55, -0.6, 1.55, 0.6, top, 0.3);
    w.zone('counter', -5.5, -5.75, 1.9, -4.9, top, 0.25);
    w.zone('floor', -5.6, -4.6, 4.9, 5.6, 0, 1.2);
    w.place('fly', -1.0, top, 0.12, 2, { tutorial: true });
    w.spawn('gnat', 6, 'bench'); w.spawn('fly', 5, 'bench'); w.spawn('ant', 8, 'bench'); w.spawn('ladybug', 3, 'bench'); w.spawn('spider', 1, 'bench');
    w.spawn('ant', 4, 'counter'); w.spawn('ladybug', 2, 'counter'); w.spawn('fly', 2, 'counter'); w.spawn('cricket', 2, 'counter'); w.spawn('spider', 1, 'counter');
    w.spawn('ant', 4, 'floor'); w.spawn('spider', 2, 'floor'); w.spawn('cricket', 4, 'floor'); w.spawn('roach', 6, 'floor'); w.spawn('beetle', 3, 'floor');
    w.spawn('moth', 3, 'floor'); w.spawn('mouse', 4, 'floor'); w.spawn('hamster', 2, 'floor'); w.spawn('labrat', 1, 'floor'); w.spawn('roomba', 1, 'floor');
    w.label('HELIX LABS', [0, 3.2, -5.9], 0.5, '#2a4a6a');
  }

  // ================================================================== CITY
  function city(w) {
    const H = 60; const r = rng(42);
    w.half = 52; w.cell = 4;
    w.env = { bg: 0xc8d8e8, fog: [30, 110], hemi: [0xf0f0ff, 0x505060, 0.65], sun: [0xffe8c8, 0.85], sunDir: [-0.6, 0.7, 0.4] };
    w.ground(H, TEX.road(), 30);
    w.detail = ['concrete', 3, 0.6];
    { const ct = TEX.concrete(); for (const [x0, z0, x1, z1] of [[-50, 7, -7, 50], [-50, -50, -7, -7], [7, 7, 50, 10], [7, 10, 10, 50], [47, 10, 50, 50], [10, 47, 47, 50], [7, -50, 50, -48], [7, -48, 9, -7], [48, -48, 50, -7], [9, -9, 48, -7]]) w.flat(x0, z0, x1, z1, 0.151, 0xffffff, ct, 3); }
    // raised quadrants (sidewalk curbs 15cm)
    const Q = [[7, 7, 50, 50], [-50, 7, -7, 50], [7, -50, 50, -7], [-50, -50, -7, -7]];
    for (const [x0, z0, x1, z1] of Q) w.box(x0, 0, z0, x1, 0.15, z1, 0xa8a49c);
    // NE park
    w.flat(10, 10, 47, 47, 0.152, 0xffffff, TEX.grass('#6aa84a'), 4);
    for (let i = 0; i < 9; i++) { const x = 12 + r() * 33, z = 12 + r() * 33; w.post(x, z, 0.3, 0.15, 3, 0x6a4426); w.prim('ico1', 0x3e8a3a, [x, 4.2, z], [4, 3.2, 4]); w.prim('ico1', 0x5aa848, [x + 0.6, 5, z], [2.6, 2.2, 2.6]); }
    w.post(28, 28, 3, 0.15, 0.7, 0xb8b8b0); w.post(28, 28, 2.6, 0.15, 0.72, 0x6ab8e8, false); w.post(28, 28, 0.4, 0.7, 2.2, 0xb8b8b0);
    for (const [x, z, a] of [[18, 40, 0], [38, 18, 1], [40, 40, 0]]) { if (a) w.box(x - 0.3, 0.15, z - 1, x + 0.3, 0.6, z + 1, 0x8a5a3a); else w.box(x - 1, 0.15, z - 0.3, x + 1, 0.6, z + 0.3, 0x8a5a3a); }
    // NW alley: dumpsters, crates, bins
    for (const [x, z] of [[-45, 12], [-45, 20], [-12, 45], [-30, 44]]) w.box(x - 1, 0.15, z - 0.7, x + 1, 1.4, z + 0.7, 0x2a6a3a);
    for (let i = 0; i < 8; i++) { const x = -45 + r() * 34, z = 12 + r() * 32, s = 0.5 + r() * 0.5; w.box(x - s / 2, 0.15, z - s / 2, x + s / 2, 0.15 + s, z + s / 2, 0x9a7444); }
    for (let i = 0; i < 6; i++) w.post(-40 + r() * 28, 15 + r() * 28, 0.3, 0.15, 1.0, 0x5a6a7a);
    w.box(-28, 0.15, 25, -20, 4, 34, 0x9a6a5a); // little brick shed
    // SE parking lot
    w.flat(9, -48, 48, -9, 0.153, 0xffffff, TEX.asphalt(), 6);
    const carC = [0xd83a3a, 0x3a6ad8, 0xe8e8e8, 0x2a2a2a, 0xe8c83a];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (r() < 0.25) continue; const x = 14 + i * 9, z = -42 + j * 12; w.box(x - 0.9, 0.15, z - 2.2, x + 0.9, 1.0, z + 2.2, carC[(i + j) % 5]); w.box(x - 0.8, 1.0, z - 1.2, x + 0.8, 1.5, z + 0.8, 0x2a3a4a); }
    // SW market stalls
    for (let i = 0; i < 6; i++) { const x = -44 + (i % 3) * 12, z = -40 + Math.floor(i / 3) * 16; w.box(x - 2.5, 0.15, z - 1.2, x + 2.5, 1.0, z + 1.2, 0x8a6a4a); w.box(x - 2.8, 2.4, z - 1.5, x + 2.8, 2.5, z + 1.5, i % 2 ? 0xd84a3a : 0x3a8ad8); for (const sx of [-2.6, 2.6]) w.post(x + sx, z + 1.3, 0.06, 1.0, 2.4, 0x5a5a5a); w.prim('ico', [0xe84a2a, 0xf4c42a, 0x6ad83a][i % 3], [x, 1.2, z], [3.5, 0.4, 1.6]); }
    // lamp posts + hydrants along streets
    for (let k = -40; k <= 40; k += 16) { w.post(7.5, k, 0.12, 0.15, 6, 0x3a3a40); w.prim('box', 0xfff4c0, [7.5, 6.1, k], [0.6, 0.2, 0.6]); w.post(-7.5, k + 8, 0.12, 0.15, 6, 0x3a3a40); w.prim('box', 0xfff4c0, [-7.5, 6.1, k + 8], [0.6, 0.2, 0.6]); }
    for (const [x, z] of [[8, -20], [-8, 25], [20, 8]]) w.post(x, z, 0.18, 0.15, 0.8, 0xd83a2a);
    // perimeter buildings
    const wallTex = [TEX.windows('#8a5a4a', '#ffe8a0'), TEX.windows('#a8a094', '#ffe8a0'), TEX.windows('#6a7a8a', '#fff0b0')];
    const mats = wallTex.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
    const side = (fx) => { for (let a = -H; a < H; a += 14) { const h = 14 + r() * 22; fx(a, a + 13, h, mats[Math.floor(r() * 3)]); } };
    side((a, b, h, m) => { w.texBox(a, 0, 50, b, h, 62, m, 4); w.collider(a, 0, 50, b, h, 62); });
    side((a, b, h, m) => { w.texBox(a, 0, -62, b, h, -50, m, 4); w.collider(a, 0, -62, b, h, -50); });
    side((a, b, h, m) => { w.texBox(50, 0, a, 62, h, b, m, 4); w.collider(50, 0, a, 62, h, b); });
    side((a, b, h, m) => { w.texBox(-62, 0, a, -50, h, b, m, 4); w.collider(-62, 0, a, -50, h, b); });
    // zoo truck (exit) parked on the south street
    const tz = -32;
    w.box(-1.3, 0.4, tz + 4.5, 1.3, 3, tz + 7, 0xe8e8e8);
    w.box(-1.4, 0.6, tz - 2.5, 1.4, 3.8, tz + 4.4, 0x2a8a4a);
    w.box(-1.42, 1.2, tz - 1, 1.42, 3, tz + 3, 0xf4d83a, false);
    for (const z of [tz + 5.5, tz + 2, tz - 1.5]) for (const x of [-1.3, 1.3]) w.prim('cyl', 0x161616, [x, 0.5, z], [1, 0.4, 1], [0, 0, PI / 2]);
    w.box(-1.3, 0, tz - 4.5, 1.3, 0.6, tz - 2.5, 0x5a5a5a); // ramp
    w.exit = { pos: [0, 0.6, tz - 3.4], r: 1.1 };
    w.label('ZOO', [1.5, 2.5, tz + 1], 1.2, '#1a5a2a');
    w.start = [-30, 0.25, 40];
    w.zone('alley', -48, 10, -10, 48, 0.15); w.zone('park', 10, 10, 48, 48, 0.15, 12);
    w.zone('parking', 10, -48, 48, -10, 0.15, 8); w.zone('market', -48, -48, -10, -10, 0.15, 8);
    w.zone('street', -6, -48, 6, 48, 0, 10);
    w.place('roach', -28, 0.15, 38, 0); w.place('roach', -32, 0.15, 36, 1); w.place('mouse', -26, 0.15, 42, 2);
    w.spawn('roach', 6, 'alley'); w.spawn('mouse', 5, 'alley'); w.spawn('rat', 3, 'alley'); w.spawn('raccoon', 2, 'alley'); w.spawn('cat', 1, 'alley');
    w.spawn('sparrow', 5, 'park'); w.spawn('pigeon', 5, 'park'); w.spawn('squirrel', 5, 'park'); w.spawn('chihuahua', 2, 'park'); w.spawn('dog', 1, 'park');
    w.spawn('mouse', 3, 'parking'); w.spawn('pigeon', 3, 'parking'); w.spawn('cat', 1, 'parking'); w.spawn('rat', 1, 'parking');
    w.spawn('roach', 4, 'market'); w.spawn('mouse', 3, 'market'); w.spawn('sparrow', 3, 'market'); w.spawn('chihuahua', 1, 'market'); w.spawn('raccoon', 2, 'market');
    w.spawn('pigeon', 3, 'street'); w.spawn('rat', 1, 'street'); w.spawn('squirrel', 1, 'street');
    // traffic on the cross street — don't get run over!
    w.roads = [0]; w.laneOff = 3; w.roadAxis = 'z';
    w.spawn('car', 3, 'street'); w.spawn('taxi', 2, 'street'); w.spawn('police', 1, 'street');
  }

  // ================================================================== JUNGLE
  function jungle(w) {
    const H = 95; const r = rng(7);
    w.half = 88; w.cell = 6;
    w.env = { bg: 0x9ac8a0, fog: [15, 75], hemi: [0xe0ffd8, 0x3a5a2a, 0.7], sun: [0xfff0c0, 0.75], sunDir: [0.3, 1, -0.4] };
    w.ground(H, TEX.dirt('#4a6a2a'), 40);
    w.detail = ['bark', 2.5, 0.7];
    // river
    w.flat(20, -H, 34, H, 0.04, 0xffffff, TEX.water(), 8); w.water = w.group.children[w.group.children.length - 1].material.map;
    for (let z = -80; z < 80; z += 18) w.prim('ico', 0x8a8a80, [20 + (r() < 0.5 ? 0 : 14), 0.2, z + r() * 8], [2, 0.6, 1.6]);
    // temple
    const tx = -55, tz = -55;
    const stone = [0x8a8a78, 0x9a9a84, 0x7a7a6a, 0x8a8a74, 0x9a9a88];
    for (let i = 0; i < 5; i++) { const s = 15 - i * 3; w.box(tx - s, i * 2.2, tz - s, tx + s, (i + 1) * 2.2, tz + s, stone[i]); }
    w.box(tx - 3, 11, tz - 3, tx + 3, 15, tz + 3, 0x6a6a5a);
    w.box(tx - 1, 11, tz + 2.9, tx + 1, 13.5, tz + 3.1, 0x1a1a14, false);
    for (let i = 0; i < 10; i++) w.box(tx - 2, i * 1.1, tz + 15, tx + 2, i * 1.1 + 1.1, tz + 22 - i * 0.7, i % 2 ? 0x7a7a6a : 0x84846e); // stairs
    // research camp
    const cx = -30, cz = -30;
    for (const [x, z, c] of [[cx - 6, cz - 4, 0xd8c890], [cx + 4, cz - 8, 0x8a9a5a]]) w.prim('cone4', c, [x, 1.6, z], [6, 3.2, 6], [0, PI / 4, 0]);
    for (let i = 0; i < 5; i++) { const x = cx + r() * 10 - 2, z = cz + r() * 8, s = 0.8 + r() * 0.6; w.box(x - s / 2, 0, z - s / 2, x + s / 2, s, z + s / 2, 0x9a7a4a); }
    w.box(cx - 1.5, 0, cz + 6, cx + 1.5, 2.2, cz + 9, 0x8a6a3a); // big crate (exit)
    w.box(cx - 1.2, 0.1, cz + 9, cx + 1.2, 1.9, cz + 9.05, 0x1a1a14, false);
    w.exit = { pos: [cx, 0, cz + 10], r: 1.6 };
    w.label('RESEARCH', [cx, 3.2, cz + 7.5], 1.4, '#5a3a1a');
    // trees
    const trees = [];
    for (let i = 0; i < 75; i++) {
      const x = (r() * 2 - 1) * 84, z = (r() * 2 - 1) * 84;
      if (x > 15 && x < 39) continue; if (Math.abs(x - tx) < 20 && Math.abs(z - tz) < 26) continue; if (Math.abs(x - cx) < 10 && Math.abs(z - cz - 3) < 12) continue; if (Math.abs(x - 60) < 6 && Math.abs(z - 60) < 6) continue;
      const tr = 0.5 + r() * 0.7, th = 10 + r() * 12; trees.push([x, z]);
      w.post(x, z, tr, 0, th, r() < 0.5 ? 0x6a4a2a : 0x5a4228);
      const cc = [0x2a6a2a, 0x3a7a2a, 0x2a5a22][Math.floor(r() * 3)];
      w.prim('ico1', cc, [x, th + 1, z], [9 + r() * 4, 5, 9 + r() * 4]);
      w.prim('ico1', 0x3a8a32, [x + 2, th + 2.5, z - 1], [6, 4, 6]);
      if (r() < 0.6) for (let v = 0; v < 3; v++) w.prim('cyl', 0x3a6a22, [x + (r() - 0.5) * 6, th - 3, z + (r() - 0.5) * 6], [0.12, 7, 0.12]);
    }
    // bushes, ferns, rocks, logs
    for (let i = 0; i < 110; i++) { const x = (r() * 2 - 1) * 86, z = (r() * 2 - 1) * 86; if (x > 18 && x < 36) continue; w.prim('ico', [0x3a7a2a, 0x4a8a32, 0x2a6a2a][i % 3], [x, 0.4, z], [1.5 + r() * 2, 0.9 + r(), 1.5 + r() * 2]); }
    for (let i = 0; i < 16; i++) { const x = (r() * 2 - 1) * 80, z = (r() * 2 - 1) * 80; if (x > 14 && x < 40) continue; const s = 1 + r() * 2; w.prim('ico', 0x7a7a70, [x, s * 0.35, z], [s * 2, s, s * 1.6]); w.collider(x - s * 0.8, 0, z - s * 0.6, x + s * 0.8, s * 0.7, z + s * 0.6); }
    for (let i = 0; i < 8; i++) { const x = (r() * 2 - 1) * 75, z = (r() * 2 - 1) * 75; if (x > 10 && x < 44) continue; const along = r() < 0.5; w.prim('cyl', 0x5a3a22, [x, 0.5, z], [1, 7, 1], along ? [0, 0, PI / 2] : [PI / 2, 0, 0]); if (along) w.collider(x - 3.5, 0, z - 0.45, x + 3.5, 0.95, z + 0.45); else w.collider(x - 0.45, 0, z - 3.5, x + 0.45, 0.95, z + 3.5); }
    w.start = [60, 1, 60];
    w.zone('jungle', -84, -84, 84, 84, 0, 16);
    w.zone('river', 12, -84, 42, 84, 0, 4);
    w.zone('nearStart', 35, 35, 84, 84, 0, 10);
    w.spawn('frog', 4, 'nearStart'); w.spawn('gecko', 3, 'nearStart'); w.spawn('monkey', 2, 'nearStart');
    w.spawn('frog', 5, 'jungle'); w.spawn('gecko', 4, 'jungle'); w.spawn('toucan', 4, 'jungle'); w.spawn('parrot', 5, 'jungle');
    w.spawn('monkey', 5, 'jungle'); w.spawn('sloth', 3, 'jungle'); w.spawn('capybara', 7, 'jungle'); w.spawn('snake', 3, 'jungle');
    w.spawn('jaguar', 2, 'jungle'); w.spawn('gorilla', 2, 'jungle'); w.spawn('croc', 2, 'river'); w.spawn('capybara', 2, 'river');
  }

  // ================================================================== MUSEUM
  function museum(w) {
    const X = 60, Z = 40, WH = 12; const r = rng(99);
    w.half = 59; w.cell = 6;
    w.env = { bg: 0x2a3050, fog: [40, 140], hemi: [0xfff0d8, 0x5a5040, 0.6], sun: [0xfff0d0, 0.6], sunDir: [0.3, 1, 0.5] };
    w.ground(X + 20, TEX.marble(), 30, 0xc0b8aa);
    w.detail = ['stone', 4, 0.5];
    const wc = 0xd8cdb8, tr = 0x8a6a4a;
    // outer walls
    w.box(-X - 1, 0, -Z - 1, X + 1, WH, -Z, wc);
    w.box(-X - 1, 0, -Z, -X, WH, Z + 1, wc); w.box(X, 0, -Z, X + 1, WH, Z + 1, wc);
    w.box(-X, 0, Z, -7, WH, Z + 1, wc); w.box(7, 0, Z, X, WH, Z + 1, wc); w.box(-7, 8, Z, 7, WH, Z + 1, wc);
    w.doorMesh = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 0.3), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.6 }));
    w.doorMesh.position.set(0, 4, Z + 0.45); w.doorMesh.castShadow = true;
    w.doorBox = w.collider(-7, 0, Z, 7, 8, Z + 1);
    // inner walls with doorways
    for (const x of [-20, 20]) { w.box(x - 0.5, 0, -Z, x + 0.5, WH, -7, wc); w.box(x - 0.5, 0, 7, x + 0.5, WH, Z, wc); w.box(x - 0.5, 8, -7, x + 0.5, WH, 7, wc); }
    // trim
    for (const x of [-20, 20]) w.prim('box', tr, [x, 0.3, -23.5], [1.1, 0.6, 33]);
    // grand hall columns
    for (const x of [-15, 15]) for (const z of [-30, -15, 15, 30]) { w.post(x, z, 1, 0, WH, 0xeae4d8); w.prim('box', 0xd8d0c0, [x, 0.3, z], [2.6, 0.6, 2.6]); }
    // information desk + benches
    w.box(-5, 0, 22, 5, 1.1, 25, 0x6a4a2a); w.box(-5, 1.1, 22, 5, 1.2, 25, 0x3a2a1a);
    for (const z of [-2, 4]) w.box(-3, 0, z - 0.4, 3, 0.5, z + 0.4, 0x5a3a22);
    // plinths for big exhibits
    w.box(-5, 0, -24, 5, 0.4, -8, 0x6a5a4a, false); w.collider(-5, 0, -24, 5, 0.4, -8);
    w.place('trex', 0, 0.4, -16, 0, { collide: true });
    w.box(6, 0, 4, 14, 0.4, 16, 0x6a5a4a, false); w.collider(6, 0, 4, 14, 0.4, 16);
    w.place('mammoth', 10, 0.4, 10, -PI / 2, { collide: true });
    // Hall of Forms (west wing)
    w.prim('box', 0x6a2a8a, [-40, 9.5, -Z + 0.6], [24, 2.2, 0.2]);
    w.label('HALL OF FORMS', [-40, 9.5, -Z + 0.8], 1.6, '#f4e0ff');
    for (const z of [-14, 14]) for (let i = 0; i < 6; i++) {
      const x = -54 + i * 5.6;
      w.post(x, z, 1.3, 0, 1.0, 0x4a3a5a); w.prim('cyl', 0x9a6ac8, [x, 1.02, z], [2.4, 0.04, 2.4]);
      w.pedestals.push({ x, z, y: 1.0, sp: null });
    }
    w.prim('box', 0x5a2a7a, [-40, 0.01, 0], [34, 0.02, 6]); // purple carpet
    // East wing display cases
    for (let i = 0; i < 4; i++) for (const z of [-25, 0, 25]) {
      const x = 28 + i * 8;
      w.box(x - 1.5, 0, z - 1, x + 1.5, 1, z + 1, 0x5a4030);
      w.box(x - 1.4, 1, z - 0.9, x + 1.4, 2.4, z + 0.9, 0xb8e0f0);
      w.prim('ico', [0xd8a040, 0x6a8a3a, 0x8a4a2a, 0x3a6a9a][i], [x, 1.5, z], 0.8);
    }
    // ocean diorama on east wall
    w.prim('box', 0x2a6a9a, [X - 0.1, 5, 0], [0.2, 6, 20]);
    w.prim('sph', 0x4a6a8a, [X - 1.5, 6, 0], [1.5, 2, 12]);
    // gift shop
    for (let i = 0; i < 3; i++) w.box(-56, 0, 26 + i * 4, -46, 1.5, 27 + i * 4, 0xa85a3a);
    w.exit = { pos: [0, 0, Z + 1.5], r: 3 };
    w.start = [45, 1, 32];
    w.zone('all', -58, -38, 58, 38, 0, 6);
    w.zone('east', 22, -38, 58, 38, 0, 6);
    w.spawn('kid', 4, 'east'); w.spawn('visitor', 2, 'east');
    w.spawn('kid', 6, 'all'); w.spawn('visitor', 9, 'all'); w.spawn('scientist', 4, 'all'); w.spawn('janitor', 3, 'all'); w.spawn('guard', 5, 'all');
    w.spawn('mouse', 4, 'all'); w.spawn('roach', 4, 'all');
  }

  // ================================================================== METROPOLIS
  function metro(w) {
    const H = 600; const r = rng(2024);
    w.half = 590; w.cell = 40;
    w.env = { bg: 0xa8c8e8, fog: [150, 420], fogScale: 18, hemi: [0xeaf4ff, 0x6a6a60, 0.7], sun: [0xfff4e0, 0.85], sunDir: [0.5, 1, 0.3] };
    w.ground(H + 200, TEX.grass('#7a9a5a'), 140);
    w.detail = ['concrete', 12, 0.55];
    const roads = [-540, -420, -300, -180, -60, 60, 180, 300, 420, 540];
    w.roads = roads;
    const roadTex = TEX.road(), plazaTex = TEX.pavers('#cfc6b4', '#b8ae9a'), parkTex = TEX.grass('#5aa040');
    for (const c of roads) { w.flat(c - 10, -H, c + 10, H, 0.05, 0xffffff, roadTex, 20); w.flat(-H, c - 10, H, c + 10, 0.06, 0xffffff, roadTex, 20, true); }
    for (const c of roads) for (let k = -H; k < H; k += 20) { w.prim('box', 0xe8d35a, [c, 0.08, k], [0.4, 0.02, 8]); w.prim('box', 0xe8d35a, [k, 0.08, c], [8, 0.02, 0.4]); }
    const wallTex = [TEX.windows('#8a9aaa', '#fff0b0'), TEX.windows('#b8b0a0', '#ffe8a0'), TEX.windows('#5a6a7a', '#c0e8ff'), TEX.windows('#a86a5a', '#ffe8a0'), TEX.windows('#d8d8d0', '#a0d0ff')];
    const mats = wallTex.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
    w.buildMats = mats;
    const centers = [-480, -360, -240, -120, 0, 120, 240, 360, 480];
    for (const bx of centers) for (const bz of centers) {
      const x0 = bx - 48, z0 = bz - 48, x1 = bx + 48, z1 = bz + 48;
      w.box(x0, 0, z0, x1, 0.3, z1, 0x8a8780, false); w.collider(x0, 0, z0, x1, 0.3, z1);
      const d = Math.hypot(bx, bz);
      if (bx === 0 && bz === 0) { // Sky Tower plaza
        w.flat(x0 + 4, z0 + 4, x1 - 4, z1 - 4, 0.32, 0xffffff, plazaTex, 6);
        w.place('skytower', 0, 0.3, 0, 0, { collide: true, boxScale: 0.13 });
        for (const [x, z] of [[-35, -35], [35, -35], [-35, 35], [35, 35]]) w.place('tree', x, 0.3, z, r() * 6);
        continue;
      }
      const startBlock = bx <= -360 && bz <= -360;
      let type = startBlock ? (bx === -480 && bz === -480 ? 'park' : 'houses') : (r() < 0.16 ? 'park' : (d > 420 && r() < 0.5 ? 'houses' : 'city'));
      if (type === 'park') {
        w.flat(x0 + 3, z0 + 3, x1 - 3, z1 - 3, 0.32, 0xffffff, parkTex, 8);
        for (let i = 0; i < 10; i++) w.place('tree', x0 + 8 + r() * 80, 0.3, z0 + 8 + r() * 80, r() * 6);
        w.post(bx, bz, 6, 0.3, 1.2, 0xb8b8b0); w.post(bx, bz, 5.4, 0.3, 1.25, 0x6ab8e8, false);
      } else if (type === 'houses') {
        for (const [ox, oz] of [[-24, -24], [24, -24], [-24, 24], [24, 24]]) { if (r() < 0.15) { w.place('tree', bx + ox, 0.3, bz + oz, 0); continue; } w.place('house', bx + ox + (r() - 0.5) * 8, 0.3, bz + oz + (r() - 0.5) * 8, Math.floor(r() * 4) * PI / 2, { collide: true }); }
        w.place('tree', bx, 0.3, bz, 0);
      } else {
        const tall = Math.max(0.15, 1 - d / 700);
        const n = 1 + Math.floor(r() * 4);
        const lots = n === 1 ? [[0, 0, 70]] : n === 2 ? [[-22, 0, 40], [22, 0, 40]] : [[-22, -22, 38], [22, -22, 38], [-22, 22, 38], [22, 22, 38]];
        for (const [ox, oz, s] of lots) {
          if (r() < 0.12) { w.place('tree', bx + ox, 0.3, bz + oz, 0); continue; }
          const bw = s * (0.55 + r() * 0.4), bd = s * (0.55 + r() * 0.4);
          const h = 12 + r() * 90 * tall + 10 * tall;
          w.places.push({ sp: 'building', x: bx + ox, y: 0.3, z: bz + oz, w: bw, d: bd, h, mat: mats[Math.floor(r() * mats.length)] });
        }
      }
    }
    w.start = [-462, 1, -462];
    w.zone('all', -585, -585, 585, 585, 0.3, 90);
    w.zone('start', -585, -585, -300, -300, 0.3, 60);
    w.spawn('person', 25, 'start'); w.spawn('cop', 4, 'start'); w.spawn('car', 8, 'start'); w.spawn('taxi', 4, 'start');
    w.spawn('person', 50, 'all'); w.spawn('cop', 8, 'all'); w.spawn('car', 24, 'all'); w.spawn('taxi', 12, 'all'); w.spawn('police', 6, 'all');
    w.spawn('truck', 10, 'all'); w.spawn('bus', 9, 'all'); w.spawn('tank', 5, 'all'); w.spawn('heli', 4, 'all');
  }

  // ================================================================== VR ARENA
  function vr(w) {
    const H = 32; const r = rng(77);
    w.half = 31; w.cell = 4;
    w.env = { bg: 0x05060f, fog: [25, 90], hemi: [0x8af0ff, 0x201040, 0.7], sun: [0xc8f0ff, 0.7], sunDir: [0.3, 1, 0.4] };
    const grid = MODELS.canvasTex(128, 128, (g, W, Hh) => { g.fillStyle = '#080a1a'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#18d8ff'; g.lineWidth = 3; g.strokeRect(0, 0, W, Hh); g.strokeStyle = 'rgba(24,216,255,.25)'; g.lineWidth = 1; g.strokeRect(32, 32, 64, 64); });
    w.ground(H + 10, grid, 42);
    const wall = 0x141a3a, edge = 0x18d8ff, pink = 0xff3ad8;
    w.box(-H - 1, 0, -H - 1, H + 1, 8, -H, wall); w.box(-H - 1, 0, H, H + 1, 8, H + 1, wall);
    w.box(-H - 1, 0, -H, -H, 8, H, wall); w.box(H, 0, -H, H + 1, 8, H, wall);
    for (const z of [-H + 0.01, H - 0.01]) w.prim('box', edge, [0, 7.9, z], [H * 2, 0.15, 0.05]);
    for (const x of [-H + 0.01, H - 0.01]) w.prim('box', edge, [x, 7.9, 0], [0.05, 0.15, H * 2]);
    // climbable platforms and steps
    for (let i = 0; i < 14; i++) {
      const x = (r() * 2 - 1) * 24, z = (r() * 2 - 1) * 24; if (Math.hypot(x, z) < 7) continue;
      const wd = 2 + r() * 5, dp = 2 + r() * 5, h = 0.6 + r() * 4;
      w.box(x - wd / 2, 0, z - dp / 2, x + wd / 2, h, z + dp / 2, 0x1a2050);
      w.prim('box', i % 3 ? edge : pink, [x, h + 0.01, z], [wd + 0.04, 0.05, dp + 0.04]);
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const x = Math.cos(a) * 18, z = Math.sin(a) * 18; w.post(x, z, 0.8, 0, 7, 0x1a2050); w.prim('cyl', pink, [x, 7, z], [1.8, 0.1, 1.8]); }
    w.label('VR ARENA', [0, 6.5, -H + 0.5], 2.2, '#7ae8ff');
    w.start = [0, 1, 0];
    w.zone('arena', -29, -29, 29, 29, 0, 9);
  }


  // ------------------------------------------------------------------ shared: starry sky with distant planets (follows the camera)
  function skyDome(w, planets, starCount) {
    const g = new THREE.Group(); g.renderOrder = -1;
    const pos = new Float32Array(starCount * 3), col = new Float32Array(starCount * 3), r = rng(5);
    for (let i = 0; i < starCount; i++) {
      const u = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - u * u);
      pos[i * 3] = Math.cos(a) * s * 900; pos[i * 3 + 1] = Math.abs(u) * 900 - 60; pos[i * 3 + 2] = Math.sin(a) * s * 900;
      const t = r(); col[i * 3] = 0.8 + t * 0.2; col[i * 3 + 1] = 0.8 + r() * 0.2; col[i * 3 + 2] = 1;
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));
    for (const p of planets) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 32, 20), new THREE.MeshBasicMaterial({ color: p.col, fog: false, depthWrite: false }));
      m.position.set(p.pos[0], p.pos[1], p.pos[2]); g.add(m);
      if (p.ring) { const rg = new THREE.Mesh(new THREE.RingGeometry(p.r * 1.35, p.r * 2, 48), new THREE.MeshBasicMaterial({ color: p.ring, fog: false, side: THREE.DoubleSide, transparent: true, opacity: 0.6, depthWrite: false })); rg.position.copy(m.position); rg.rotation.set(1.2, 0.3, 0.2); g.add(rg); }
      if (p.glow) { const gm = new THREE.Mesh(new THREE.SphereGeometry(p.r * 1.12, 24, 16), new THREE.MeshBasicMaterial({ color: p.glow, fog: false, transparent: true, opacity: 0.25, depthWrite: false })); gm.position.copy(m.position); g.add(gm); }
    }
    g.traverse(o => { o.frustumCulled = false; o.renderOrder = -1; });
    w.sky = g; w.group.add(g);
  }
  const lavaTex = () => MODELS.canvasTex(256, 256, (g, W, H) => {
    const r = rng(13); g.fillStyle = '#ff5a10'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, rad = 20 + r() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,230,90,.8)'); gr.addColorStop(1, 'rgba(255,230,90,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    g.strokeStyle = 'rgba(60,10,0,.6)'; g.lineWidth = 3;
    for (let i = 0; i < 18; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  });
  function lavaFlat(w, x0, z0, x1, z1, tile) {
    const tex = w.lava || (w.lava = lavaTex());
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / tile, uv.getY(i) * (z1 - z0) / tile);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff }));
    m.position.set((x0 + x1) / 2, 0.06, (z0 + z1) / 2); w.group.add(m);
    (w.hazards || (w.hazards = [])).push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y: 0.06, kind: 'lava' });
  }

  // ================================================================== THE MOTHERSHIP
  function ship(w) {
    const H = 38, WH = 7; const r = rng(606);
    w.half = 37; w.cell = 3;
    w.env = { bg: 0x120a22, fog: [18, 70], hemi: [0xb8a8ff, 0x1a1030, 0.75], sun: [0xd8c8ff, 0.7], sunDir: [0.2, 1, 0.3] };
    const floor = MODELS.canvasTex(128, 128, (g, W, Hh) => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#34344a'; g.fillRect(4, 4, 56, 56); g.fillRect(68, 68, 56, 56); g.fillStyle = '#30304a'; g.fillRect(68, 4, 56, 56); g.fillRect(4, 68, 56, 56); g.fillStyle = '#3affb8'; g.fillRect(62, 0, 4, Hh); g.fillRect(0, 62, W, 4); });
    w.ground(H + 6, floor, 30);
    w.detail = ['fine', 1.2, 0.5];
    const wall = 0x3a3a58, trim = 0x3affb8, pink = 0xff3ad8;
    // outer hull
    w.box(-H - 1, 0, -H - 1, H + 1, WH, -H, wall); w.box(-H - 1, 0, H, H + 1, WH, H + 1, wall);
    w.box(-H - 1, 0, -H, -H, WH, H, wall); w.box(H, 0, -H, H + 1, WH, H, wall);
    for (const z of [-H + 0.02, H - 0.02]) w.prim('box', trim, [0, 1, z], [H * 2, 0.12, 0.05]);
    for (const x of [-H + 0.02, H - 0.02]) w.prim('box', trim, [x, 1, 0], [0.05, 0.12, H * 2]);
    // inner walls make 4 rooms + a cross corridor (gaps are doorways)
    const iw = (x0, z0, x1, z1) => { w.box(x0, 0, z0, x1, WH * 0.8, z1, 0x2e2e48); w.prim('box', pink, [(x0 + x1) / 2, WH * 0.8 + 0.02, (z0 + z1) / 2], [Math.abs(x1 - x0) + 0.05, 0.06, Math.abs(z1 - z0) + 0.05]); };
    iw(-H, -4, -22, -3); iw(-14, -4, -4, -3); iw(4, -4, 14, -3); iw(22, -4, H, -3);
    iw(-H, 3, -22, 4); iw(-14, 3, -4, 4); iw(4, 3, 14, 4); iw(22, 3, H, 4);
    iw(-4, -H, -3, -22); iw(-4, -14, -3, -4); iw(3, -H, 4, -22); iw(3, -14, 4, -4);
    iw(-4, 4, -3, 14); iw(-4, 22, -3, H); iw(3, 4, 4, 14); iw(3, 22, 4, H);
    // SPECIMEN BAY (start, south-west): glass tubes with creatures floating inside
    for (let i = 0; i < 8; i++) {
      const x = -32 + (i % 4) * 7, z = 12 + Math.floor(i / 4) * 12;
      w.post(x, z, 1.1, 0, 0.5, 0x4a4a6a); w.post(x, z, 1.1, 3.6, 4.0, 0x4a4a6a);
      w.prim('cyl', 0x5af0d8, [x, 2.05, z], [2.0, 3.1, 2.0]); w.collider(x - 0.9, 0, z - 0.9, x + 0.9, 4, z + 0.9);
      w.prim(['sph', 'ico', 'ico1'][i % 3], [0xff8ad8, 0x8aff6a, 0xffd84a][i % 3], [x, 2.0, z], [0.6, 0.8, 0.6]);
    }
    w.box(-36, 0, 32, -24, 1.2, 37, 0x4a4a6a); // control desk
    w.prim('box', 0x3affb8, [-30, 1.22, 34.5], [10, 0.04, 3.6]);
    // BRIDGE (north-west): captain's chair, big screen, consoles
    w.box(-34, 0, -36.5, -10, 5, -36, 0x101828, false); w.prim('box', 0x3a8aff, [-22, 3, -35.95], [20, 3.4, 0.05]);
    for (let i = 0; i < 5; i++) w.box(-32 + i * 5, 0, -28, -29 + i * 5, 1.1, -26, 0x4a4a6a);
    w.box(-23, 0, -18, -21, 1.6, -16, 0x6a2a5a); w.box(-23.5, 0, -18.5, -20.5, 0.6, -15.5, 0x4a4a6a);
    // ENGINE ROOM (north-east): glowing power cores and pipes
    for (const [x, z] of [[16, -24], [28, -24], [22, -14], [30, -32]]) { w.post(x, z, 2, 0, 6, 0x2a2a3a); w.prim('cyl', 0x3affb8, [x, 3, z], [4.3, 3.6, 4.3]); w.prim('cyl', 0x8affd8, [x, 3, z], [3.2, 5, 3.2]); }
    for (let i = 0; i < 6; i++) w.prim('cyl', 0x6a6a8a, [10 + i * 4.5, 5.5, -36], [0.5, 10, 0.5], [PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const x = 8 + r() * 28, z = -34 + r() * 26, s = 1 + r() * 1.6; w.box(x - s / 2, 0, z - s / 2, x + s / 2, s, z + s / 2, 0x5a5a78); }
    // HANGAR (south-east): crates, ramps and the escape pod
    for (let i = 0; i < 12; i++) { const x = 8 + r() * 26, z = 8 + r() * 20, s = 1 + r() * 2.2; w.box(x - s / 2, 0, z - s / 2, x + s / 2, s * 0.9, z + s / 2, [0x6a5a8a, 0x5a6a7a, 0x8a6a4a][i % 3]); }
    w.box(26, 0, 30, 36, 2.4, 37, 0x4a4a6a); w.box(23, 0, 30, 26, 1.2, 37, 0x4a4a6a);
    w.prim('sph', 0xd8d8e8, [31, 4.0, 33.5], [4.4, 3.2, 4.4]); w.prim('sph', 0x3affb8, [31, 4.2, 35.2], [2.2, 1.4, 1]);
    w.prim('cone', 0x8a8aa8, [31, 6.2, 33.5], [1.6, 1.6, 1.6]);
    w.exit = { pos: [31, 2.4, 33.5], r: 2.4 };
    w.label('ESCAPE POD', [31, 7.5, 33.5], 1.1, '#8affd8');
    w.label('SPECIMEN BAY', [-24, 5.5, 37.6], 1.1, '#ff8ad8');
    // ducts (climbable shelves) along walls
    for (let i = 0; i < 6; i++) { const x = -34 + i * 13; w.box(x, 3.2, -37.5, x + 6, 3.6, -36.2, 0x4a4a6a); w.box(x, 3.2, 36.2, x + 6, 3.6, 37.5, 0x4a4a6a); }
    w.start = [-30, 0.5, 20];
    w.zone('all', -35, -35, 35, 35, 0, 4);
    w.zone('bay', -36, 6, -6, 36, 0, 3);
    w.zone('bridge', -36, -36, -6, -6, 0, 3);
    w.zone('engine', 6, -36, 36, -6, 0, 3);
    w.zone('hangar', 6, 6, 36, 36, 0, 4);
    w.place('glorp', -27, 0, 18, 1); w.place('zib', -31, 0, 16, 2); w.place('glorp', -33, 0, 22, 0);
    w.spawn('zib', 6, 'bay'); w.spawn('glorp', 7, 'bay'); w.spawn('crawlbot', 1, 'bay'); w.spawn('tentacat', 1, 'bay');
    w.spawn('zib', 4, 'bridge'); w.spawn('glorp', 3, 'bridge'); w.spawn('grey', 4, 'bridge'); w.spawn('brainjelly', 2, 'bridge'); w.spawn('alienguard', 1, 'bridge');
    w.spawn('glorp', 3, 'engine'); w.spawn('tentacat', 2, 'engine'); w.spawn('crawlbot', 2, 'engine'); w.spawn('brainjelly', 3, 'engine'); w.spawn('grey', 2, 'engine');
    w.spawn('grey', 4, 'hangar'); w.spawn('brainjelly', 2, 'hangar'); w.spawn('alienguard', 2, 'hangar'); w.spawn('tentacat', 2, 'hangar');
    w.spawn('zib', 4, 'all'); w.spawn('crawlbot', 2, 'all'); w.spawn('grey', 3, 'all');
  }

  // ================================================================== PLANET FUNGORIA
  function fungoria(w) {
    const H = 160; const r = rng(808);
    w.half = 150; w.cell = 10;
    w.env = { bg: 0x1a0a2e, fog: [30, 170], hemi: [0xd8a8ff, 0x1a3a3a, 0.8], sun: [0xc8f0ff, 0.6], sunDir: [-0.4, 1, 0.2] };
    w.ground(H + 40, TEX.grass('#4a2a6a'), 60);
    w.detail = ['stone', 6, 0.5];
    skyDome(w, [{ pos: [-500, 380, -600], r: 120, col: 0xff8ad8, ring: 0xffd8f0 }, { pos: [600, 250, -300], r: 50, col: 0x8affd8, glow: 0x8affd8 }, { pos: [200, 500, 700], r: 30, col: 0xffe8a0 }], 1400);
    // glowing pools
    for (let i = 0; i < 7; i++) { const x = (r() * 2 - 1) * 130, z = (r() * 2 - 1) * 130, s = 8 + r() * 12; w.prim('cyl', 0x3affd8, [x, 0.05, z], [s, 0.08, s]); w.prim('cyl', 0x1a8a8a, [x, 0.03, z], [s * 1.15, 0.05, s * 1.15]); }
    // giant mushrooms (climb the stems, stand on the caps)
    const caps = [0xff4a8a, 0xc83aff, 0x3affb8, 0xffb83a, 0x5ab8ff];
    for (let i = 0; i < 55; i++) {
      const x = (r() * 2 - 1) * 140, z = (r() * 2 - 1) * 140;
      if (Math.hypot(x - 110, z - 110) < 22 || Math.hypot(x + 90, z + 90) < 30) continue;
      const h = 8 + r() * 26, sr = 0.8 + h * 0.05, cr = 4 + h * 0.35, c = caps[i % caps.length];
      w.post(x, z, sr, 0, h, 0xe8e0d0);
      w.prim('hemi', c, [x, h - 0.5, z], [cr * 2, cr * 0.9, cr * 2]);
      w.prim('cyl', 0xf4e8d0, [x, h - 0.6, z], [cr * 1.9, 0.3, cr * 1.9]);
      for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; w.prim('sph', 0xfff0c0, [x + Math.cos(a) * cr * 0.55, h - 0.5 + cr * 0.45, z + Math.sin(a) * cr * 0.55], [cr * 0.25, cr * 0.1, cr * 0.25]); }
      w.collider(x - cr * 0.8, h - 1, z - cr * 0.8, x + cr * 0.8, h - 0.5 + cr * 0.7, z + cr * 0.8);
    }
    // little mushroom clumps and crystal clusters
    for (let i = 0; i < 140; i++) { const x = (r() * 2 - 1) * 145, z = (r() * 2 - 1) * 145, s = 0.5 + r() * 1.5, c = caps[i % caps.length]; w.prim('cyl', 0xe8e0d0, [x, s * 0.5, z], [s * 0.3, s, s * 0.3]); w.prim('hemi', c, [x, s * 0.95, z], [s * 1.1, s * 0.6, s * 1.1]); }
    for (let i = 0; i < 30; i++) {
      const x = (r() * 2 - 1) * 140, z = (r() * 2 - 1) * 140, s = 2 + r() * 6;
      for (let k = 0; k < 5; k++) w.prim('cone4', k % 2 ? 0xb88aff : 0x8af0ff, [x + (r() - 0.5) * s, s * 0.6, z + (r() - 0.5) * s], [s * 0.4, s * (1 + r()), s * 0.4], [(r() - 0.5) * 0.6, r() * 3, (r() - 0.5) * 0.6]);
      w.collider(x - s * 0.5, 0, z - s * 0.5, x + s * 0.5, s * 1.2, z + s * 0.5);
    }
    // crystal hill with the old rocket (exit)
    const hx = -90, hz = -90;
    for (let i = 0; i < 4; i++) { const s = 26 - i * 6; w.box(hx - s, i * 3, hz - s, hx + s, (i + 1) * 3, hz + s, [0x5a3a8a, 0x6a4a9a, 0x5a3a8a, 0x7a5aaa][i]); }
    for (let i = 0; i < 12; i++) w.box(hx - 3, i * 1.0, hz + 26 + 12 - i, hx + 3, i * 1.0 + 1.0, hz + 26 + 13 - i, 0x6a4a9a); // ramp
    w.prim('cyl', 0xd8d8e0, [hx, 12 + 8, hz], [5, 16, 5]); w.prim('cone', 0xff4a4a, [hx, 12 + 19, hz], [5.2, 6, 5.2]);
    for (const a of [0, 2.1, 4.2]) w.prim('cone4', 0xff4a4a, [hx + Math.cos(a) * 3, 13.5, hz + Math.sin(a) * 3], [1.6, 5, 4], [0, -a, 0]);
    w.prim('cyl', 0x3affd8, [hx, 17, hz + 2.55], [2, 2, 0.2], [PI / 2, 0, 0]);
    w.exit = { pos: [hx, 12, hz + 4], r: 3.2 };
    w.label('OLD ROCKET', [hx, 35, hz], 3, '#ffd8f0');
    w.start = [110, 1, 110];
    w.zone('all', -145, -145, 145, 145, 0, 30);
    w.zone('start', 60, 60, 145, 145, 0, 20);
    w.spawn('sporebunny', 8, 'start'); w.spawn('shroomling', 5, 'start'); w.spawn('crystalsnail', 2, 'start');
    w.spawn('sporebunny', 14, 'all'); w.spawn('shroomling', 14, 'all'); w.spawn('crystalsnail', 8, 'all'); w.spawn('jellyfloat', 10, 'all');
    w.spawn('stalkeye', 4, 'all'); w.spawn('fungcrab', 3, 'all'); w.spawn('mossback', 6, 'all'); w.spawn('sporebeast', 2, 'all');
  }

  // ================================================================== PLANET MAGMOR
  function magmor(w) {
    const H = 320; const r = rng(919);
    w.half = 300; w.cell = 20;
    w.env = { bg: 0x2a0a06, fog: [60, 360], hemi: [0xffb88a, 0x3a0a04, 0.75], sun: [0xffa860, 0.85], sunDir: [0.5, 0.8, -0.3] };
    w.ground(H + 80, TEX.noise('#2a1a18', [255, 90, 20], 33), 90);
    w.detail = ['stone', 10, 0.7];
    skyDome(w, [{ pos: [400, 300, -700], r: 140, col: 0xff6a2a, glow: 0xff8a3a }, { pos: [-700, 420, 200], r: 40, col: 0xffd8a0 }], 900);
    // lava rivers and pools (they burn!)
    lavaFlat(w, -300, -40, 300, -22, 30); lavaFlat(w, 60, -300, 78, -40, 30); lavaFlat(w, -160, -22, -142, 300, 30);
    for (let i = 0; i < 6; i++) { const x = (r() * 2 - 1) * 240, z = (r() * 2 - 1) * 240; if (Math.hypot(x - 230, z - 230) < 50) continue; const s = 10 + r() * 18; lavaFlat(w, x - s, z - s, x + s, z + s, 30); }
    // stone bridges over the rivers
    for (const x of [-220, -40, 140, 240]) w.box(x - 8, 0, -44, x + 8, 1.2, -18, 0x4a3a34);
    for (const z of [-220, -110]) w.box(56, 0, z - 8, 82, 1.2, z + 8, 0x4a3a34);
    for (const z of [60, 200]) w.box(-164, 0, z - 8, -138, 1.2, z + 8, 0x4a3a34);
    // volcanoes (stepped, climbable) with glowing tops
    for (const [x, z, s] of [[-220, -200, 60], [200, -200, 45], [-230, 180, 40]]) {
      for (let i = 0; i < 6; i++) { const k = s * (1 - i * 0.15); w.box(x - k, i * s * 0.12, z - k, x + k, (i + 1) * s * 0.12, z + k, i % 2 ? 0x3a2a26 : 0x4a3430); }
      w.prim('cone', 0x3a2a26, [x, s * 0.72 + s * 0.2, z], [s * 0.9, s * 0.4, s * 0.9]);
      w.prim('cyl', 0xff6a1a, [x, s * 0.72 + s * 0.4, z], [s * 0.3, 0.6, s * 0.3]);
    }
    // obsidian spires and boulders
    for (let i = 0; i < 70; i++) { const x = (r() * 2 - 1) * 290, z = (r() * 2 - 1) * 290; if (Math.hypot(x - 230, z - 230) < 40) continue; const s = 4 + r() * 14, h = s * (1.5 + r() * 2); w.prim('cone4', i % 3 ? 0x1a1218 : 0x2a1a2a, [x, h / 2, z], [s, h, s], [0, r() * 3, 0]); w.collider(x - s * 0.3, 0, z - s * 0.3, x + s * 0.3, h * 0.7, z + s * 0.3); }
    for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * 290, z = (r() * 2 - 1) * 290, s = 2 + r() * 8; w.prim('ico', 0x4a3a34, [x, s * 0.4, z], [s * 1.6, s, s * 1.3]); w.collider(x - s * 0.6, 0, z - s * 0.5, x + s * 0.6, s * 0.7, z + s * 0.5); }
    // the wormhole sits on a mesa
    const mx = 200, mz = 150;
    w.box(mx - 30, 0, mz - 30, mx + 30, 18, mz + 30, 0x4a3430);
    for (let i = 0; i < 12; i++) w.box(mx - 6, i * 1.5, mz - 30 - 24 + i * 2, mx + 6, i * 1.5 + 1.5, mz - 30 - 22 + i * 2, 0x3a2a26);
    w.prim('cyl', 0x1a0a2a, [mx, 18 + 14, mz], [22, 0.5, 22], [PI / 2, 0, 0]);
    w.prim('cyl', 0xc83aff, [mx, 18 + 14, mz], [26, 0.4, 26], [PI / 2, 0, 0]);
    w.prim('sph', 0x8affd8, [mx, 18 + 14, mz], [10, 10, 1]);
    w.exit = { pos: [mx, 18, mz], r: 8 };
    w.label('WORMHOLE', [mx, 52, mz], 6, '#e8c8ff');
    w.start = [240, 1, 250];
    w.zone('all', -290, -290, 290, 290, 0, 60);
    w.zone('start', 120, 180, 290, 290, 0, 30);
    w.spawn('emberbug', 8, 'start'); w.spawn('lavanewt', 6, 'start'); w.spawn('magmaslug', 3, 'start');
    w.spawn('emberbug', 16, 'all'); w.spawn('lavanewt', 14, 'all'); w.spawn('magmaslug', 12, 'all'); w.spawn('firebird', 10, 'all');
    w.spawn('rockgolem', 5, 'all'); w.spawn('magmacrab', 4, 'all'); w.spawn('lavaworm', 3, 'all');
  }

  // ================================================================== THE VOID HIVE
  function voidHive(w) {
    const H = 1500; const r = rng(4242);
    w.half = 1450; w.cell = 90;
    w.env = { bg: 0x04020c, fog: [300, 1100], fogScale: 9, hemi: [0xc8b8ff, 0x1a0a2a, 0.85], sun: [0xf0e8ff, 0.9], sunDir: [0.4, 1, 0.5] };
    w.ground(H + 400, TEX.noise('#4a4058', [20, 10, 40], 61), 120);
    w.detail = ['stone', 40, 0.6];
    skyDome(w, [{ pos: [-600, 300, -500], r: 160, col: 0x5a8aff, ring: 0xc8d8ff }, { pos: [700, 420, 300], r: 70, col: 0xff8ad8, glow: 0xff8ad8 }, { pos: [100, 650, -800], r: 40, col: 0xfff0b0 }, { pos: [-300, 500, 800], r: 90, col: 0x3affb8, ring: 0x8affd8 }], 2200);
    // craters and asteroid rocks (all climbable)
    for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * 1400, z = (r() * 2 - 1) * 1400; if (Math.hypot(x, z) < 260 || Math.hypot(x + 1150, z + 1150) < 150) continue; const s = 30 + r() * 90; w.prim('cyl', 0x3a3048, [x, 0.5, z], [s * 2, 1, s * 2]); w.prim('cyl', 0x2a2236, [x, 0.8, z], [s * 1.6, 1, s * 1.6]); w.box(x - s, 0, z - s * 0.08 - s, x + s, s * 0.08, z - s, 0x4a4058); }
    for (let i = 0; i < 120; i++) { const x = (r() * 2 - 1) * 1420, z = (r() * 2 - 1) * 1420; if (Math.hypot(x, z) < 240 || Math.hypot(x + 1150, z + 1150) < 120) continue; const s = 10 + r() * 60; w.prim('ico', [0x5a5068, 0x4a4058, 0x6a5a78][i % 3], [x, s * 0.35, z], [s * 1.6, s, s * 1.4], [0, r() * 3, 0]); w.collider(x - s * 0.6, 0, z - s * 0.55, x + s * 0.6, s * 0.75, z + s * 0.55); }
    // glowing hive vents (decor)
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, d = 330 + (i % 3) * 120; w.prim('cone', 0xc83aff, [Math.cos(a) * d, 20, Math.sin(a) * d], [16, 40, 16]); w.prim('sph', 0x8affd8, [Math.cos(a) * d, 42, Math.sin(a) * d], 7); w.collider(Math.cos(a) * d - 6, 0, Math.sin(a) * d - 6, Math.cos(a) * d + 6, 36, Math.sin(a) * d + 6); }
    w.place('hivemoon', 0, 0, 0, 0, { collide: true });
    w.start = [-1150, 1, -1150];
    w.zone('all', -1420, -1420, 1420, 1420, 0, 220);
    w.zone('start', -1420, -1420, -700, -700, 0, 120);
    w.spawn('starmite', 14, 'start'); w.spawn('moonslug', 10, 'start'); w.spawn('starmite', 16, 'all'); w.spawn('moonslug', 16, 'all');
    w.spawn('voidsquid', 10, 'start'); w.spawn('comethound', 3, 'start'); w.spawn('starurchin', 4, 'start');
    w.spawn('voidsquid', 22, 'all'); w.spawn('comethound', 12, 'all'); w.spawn('starurchin', 14, 'all'); w.spawn('saucer', 10, 'all');
    w.spawn('hivedrone', 8, 'all'); w.spawn('spacewhale', 9, 'all');
  }

  window.WORLD = { W, builders: { lab, city, jungle, museum, metro, ship, fungoria, magmor, void: voidHive, vr }, rng };
})();
