/* Set dressing: everything that only makes a level look like a place and never gets in the way of play.
   Each world gets its own kit: giant desk things around the paper, wrecks and planets around the scrap decks,
   islands, pines and flowers in Inkmoor, fences and street lamps in the home town, canyon walls for the speeder.
   All the still props of a level are baked into ONE mesh (G3.merge), so a whole dressed world costs one or
   two draw calls. Painted cut-outs (planets, far hills) stand at the horizon; ChatGPT's set-*.png and bg-*.png
   pictures replace the stand-ins by themselves once they are cut. */
(function () {
  "use strict";
  const R = window.R, T = window.THREE, G3 = R.G3, D = R.dress = {};
  function rng(seed) { let s = (seed % 2147483646) + 1; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  const themeOf = cfg => cfg.theme || ({ studio: "desk", space: "scrap", kingdom: "kingdom", blank: "blank" })[cfg.sky] || "ink";
  const TAU = Math.PI * 2;
  // how tall each painted cut-out stands next to the others of its sheet (a mailbox is not as tall as a house)
  const TALL = { "tn-tree": 0.95, "tn-mailbox": 0.28, "tn-lamp": 0.6, "tn-hedge": 0.3, "kg-castle": 1.7, "kg-windmill": 1.3, "kg-oak": 1.15, "kg-bridge": 0.5, "kg-stall": 0.75, "kg-well": 0.65, "kg-banner": 0.7,
    "ds-books": 0.8, "ds-clock": 0.8, "ds-tape": 0.6, "ds-figure": 1.15, "ds-glue": 0.9 };

  /* ---------- liquids: painted water, coffee or ink that drifts slowly ---------- */
  D.liquid = function (cfg, w, h) {
    const name = cfg.liquidTex || (cfg.liquid === 0x5a3520 ? "coffee" : cfg.liquid === 0x15151f ? "ink" : "water");
    const t = G3.tex("tex/" + name, w / 12, h / 12);
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial(t ? { map: t, transparent: true, opacity: 0.93 } : { color: cfg.liquid, transparent: true, opacity: 0.85 }));
    return { mesh: mesh, step: function (dt) { if (t && !R.reduced) { t.offset.x += dt * 0.012; t.offset.y += dt * 0.02; } } };
  };

  /* ---------- painted floor decals (tex/decal-<sheet>: 2 rows of 3 pictures): every decal of a level is ONE mesh ----------
     D.decals(scene, sheet, max) -> null when the sheet is not there, else { add(x, y, z, size, rot, cell), n }.
     The quads lie flat just above the floor, take the floor's light and shadows and never write depth. With
     ring = true the oldest decal is replaced once max is reached (ink splats where minions pop). */
  D.decals = function (scene, sheet, max, ring) {
    const t = G3.tex("tex/decal-" + sheet); if (!t) return null;
    const pos = new Float32Array(max * 12), nor = new Float32Array(max * 12), uv = new Float32Array(max * 8), idx = new Uint16Array(max * 6);
    for (let i = 0; i < max; i++) { for (let k = 0; k < 4; k++) nor[i * 12 + k * 3 + 1] = 1; idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); }
    const g = new T.BufferGeometry(), pa = new T.BufferAttribute(pos, 3), ua = new T.BufferAttribute(uv, 2);
    g.setAttribute("position", pa); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", ua); g.setIndex(new T.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
    const mat = new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const me = new T.Mesh(g, mat); me.userData.own = true; me.frustumCulled = false; me.renderOrder = 0.5; me.visible = false; if (G3.shadows) me.receiveShadow = true; scene.add(me);
    let n = 0, next = 0;
    return {
      mesh: me, get n() { return n; },
      add: function (x, y, z, size, rot, cell) {
        if (n >= max && !ring) return; const i = next; next = (next + 1) % max; if (n < max) n++;
        const h = size / 2, c = Math.cos(rot) * h, s = Math.sin(rot) * h, cx = cell % 3, cy = Math.floor(cell / 3) % 2, u0 = cx / 3 + 0.004, u1 = (cx + 1) / 3 - 0.004, v1 = 1 - cy / 2 - 0.006, v0 = 1 - (cy + 1) / 2 + 0.006;
        // corners: (-h,-h) (-h,+h) (+h,+h) (+h,-h) turned by rot
        [[-1, -1, u0, v1], [-1, 1, u0, v0], [1, 1, u1, v0], [1, -1, u1, v1]].forEach(function (q, k) {
          pos[i * 12 + k * 3] = x + q[0] * c - q[1] * s; pos[i * 12 + k * 3 + 1] = y; pos[i * 12 + k * 3 + 2] = z + q[0] * s + q[1] * c; uv[i * 8 + k * 2] = q[2]; uv[i * 8 + k * 2 + 1] = q[3];
        });
        pa.needsUpdate = true; ua.needsUpdate = true; g.setDrawRange(0, n * 6); me.visible = true;
      }
    };
  };

  /* ---------- the 3D levels on a grid (desk, scrap decks, Inkmoor, blank pages, the ink sea) ---------- */
  D.grid = function (W, cfg, m) {       // m: { NX, NZ, CS, base, key, VOID, obj }
    const scene = W.scene, th = themeOf(cfg), CS = m.CS, rnd = rng(m.NX * 131 + m.NZ * 17 + (cfg.map[0] || "").length * 7), items = [];
    const x0 = -CS / 2, x1 = (m.NX - 0.5) * CS, z0 = -CS / 2, z1 = (m.NZ - 0.5) * CS, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, fy = cfg.floorY != null ? cfg.floorY : -6;
    const ly = cfg.liquidY != null ? cfg.liquidY : -0.7;
    // n points on a ring around the map, between dmin and dmax away from its edge
    const around = function (n, dmin, dmax, f) {
      for (let i = 0; i < n; i++) {
        const d = dmin + rnd() * (dmax - dmin), w = x1 - x0 + d * 2, h = z1 - z0 + d * 2; let s = (i + rnd() * 0.8) / n * (w + h) * 2, x, z;
        if (s < w) { x = x0 - d + s; z = z0 - d; } else if (s < w + h) { x = x1 + d; z = z0 - d + s - w; } else if (s < w * 2 + h) { x = x1 + d - (s - w - h); z = z1 + d; } else { x = x0 - d; z = z1 + d - (s - w * 2 - h); }
        f(x, z, i);
      }
    };
    const put = (name, x, y, z, s, rot) => items.push([name, x, y, z, rot == null ? rnd() * TAU : rot, s]);
    // small things sprinkled on the empty squares of the map itself (never solid)
    const free = []; for (let z = 0; z < m.NZ; z++) for (let x = 0; x < m.NX; x++) { const b = m.base[m.key(x, z)]; if (b !== m.VOID && ((m.obj[z] || "")[x] || " ") === " ") free.push([x, z, b]); }
    const sprinkle = function (name, frac, smin, smax, per) {
      free.forEach(function (c) { if (c[2] <= ly && cfg.liquid) return; if (rnd() > frac) return; for (let k = 0; k < (per || 1); k++) put(name, c[0] * CS + (rnd() - 0.5) * CS * 0.84, c[2], c[1] * CS + (rnd() - 0.5) * CS * 0.84, smin + rnd() * (smax - smin)); });
    };
    // painted decals lying flat on the empty squares (cfg.decal names the sheet). Each stays inside its own square, so
    // it never hangs over an edge or lies under a button, a pickup or a target; picks = the cells of the sheet to use
    // (a cell listed twice comes up twice as often). Returns false when the sheet is not there: the old code-drawn bits stay.
    const DEC = cfg.decal && D.decals ? D.decals(scene, cfg.decal, 72) : null;
    const scatter = function (frac, picks, smin, smax) {
      if (!DEC) return false;
      free.forEach(function (c) {
        if (c[2] <= ly && cfg.liquid) return; if (rnd() > frac) return;
        const size = smin + rnd() * (smax - smin), room = Math.max(0, CS / 2 - size * 0.71 - 0.04);
        DEC.add(c[0] * CS + (rnd() * 2 - 1) * room, c[2] + 0.02, c[1] * CS + (rnd() * 2 - 1) * room, size, rnd() * TAU, picks[Math.floor(rnd() * picks.length)]);
      });
      return true;
    };
    // painted cut-outs from ChatGPT's set-*.png sheets stand around the level as soon as they exist
    const cutouts = function (names, n, dmin, dmax, h, y) { const have = names.filter(R.have); if (have.length) around(n, dmin, dmax, function (x, z, i) { const nm = have[i % have.length], s = G3.sprite(nm, h * (TALL[nm] || 1) * (0.85 + rnd() * 0.3)); s.position.set(x, y, z); scene.add(s); }); };
    const far = (name, h, x, y, z) => { if (!R.have(name)) return; const s = G3.sprite(name, h); s.position.set(x, y, z); s.material.fog = false; scene.add(s); };

    if (th === "desk") {              // the page lies on Rick's desk: giant art things all around it
      const big = [["ruler", 1.5], ["eraser", 2.2], ["stickynote", 2.6], ["paintsplat", 1.6], ["brushcup", 1.6], ["tape", 1.9], ["books", 1.4], ["mug", 1.1], ["pencil_red", 1.2], ["stickynote", 2.1],
        ["paintsplat", 2.2], ["inkjar", 2.4], ["eraser", 1.6], ["paintjar", 2.4], ["ruler", 1.3], ["sharpener", 2.6], ["tape", 1.4], ["books", 1.1], ["pencil_blue", 1.2], ["paintsplat", 1.3]];
      around(big.length, 5, 15, function (x, z, i) { const b = big[i]; put(b[0], x, fy + 0.02, z, b[1]); });
      around(14, 3, 20, function (x, z) { put("stickynote", x, fy + 0.03, z, 0.8 + rnd() * 0.8); });
      around(10, 16, 30, function (x, z, i) { put(["books", "mug", "brushcup", "lamp"][i % 4], x, fy, z, 2.2 + rnd()); });
      // coffee rings, paint splats, doodle scraps, sticky notes, tape and pencil shavings on the paper (little paint drips until the sheet is there)
      if (!scatter(0.13, [0, 1, 1, 2, 3, 4, 5, 5], 0.9, 1.3)) sprinkle("paintsplat", 0.08, 0.22, 0.42);
      cutouts(["ds-books", "ds-plant", "ds-brushes", "ds-clock", "ds-tape", "ds-figure", "ds-glue", "ds-frame"], 8, 9, 20, 9, fy);
    } else if (th === "scrap") {      // decks floating in the scrapyard: rocks, wrecks, planets
      around(26, 10, 46, function (x, z, i) { put(i % 3 ? "asteroid" : "junk", x, -10 + rnd() * 22, z, 1.2 + rnd() * 3.2); });
      around(8, 0.4, 0.8, function (x, z) { put("girder", x, -0.9, z, 0.9, Math.atan2(x - cx, z - cz)); });
      around(7, 3.5, 7, function (x, z, i) { const y = -1.5 + rnd() * 1.5; put("crate", x, y, z, 0.9 + rnd() * 0.5); if (i % 2) put("crate", x + 1.3, y + 0.4, z + 0.6, 0.7); else put(i % 4 ? "beacon" : "dish", x, y + 1.3, z, 1); });
      // vents, scorch marks and a hazard panel on the deck plates (loose bolts and grit until the sheet is there).
      // Not the round hatch with the red wheel (it looks like a floor button), nor the porthole and the control panel (they belong on walls).
      if (!scatter(0.11, [1, 1, 2, 5, 5], 1.0, 1.3)) sprinkle("pebbles", 0.14, 0.8, 1.5);
      put("hulk", cx - 34, -6, z0 - 42, 2.4, 0.7); put("hulk", x1 + 46, 4, cz - 10, 1.7, 2.4);
      far("sp-planet", 64, cx - 60, 6, z0 - 190); far("sp-planet2", 40, x1 + 150, 30, cz - 40); far("sp-moon", 17, cx + 46, 30, z0 - 150);
    } else if (th === "kingdom") {    // Inkmoor: flowers in the grass, islands of pines and cottages in the lake
      const painted = cfg.topTex === "forestfloor", grass = cfg.topTex === "grass" || painted;      // the painted forest floor has its own small flowers
      if (grass) { sprinkle("tuft", painted ? 0.4 : 0.5, 1, 1.8); sprinkle("flower", painted ? 0.07 : 0.1, 0.9, 1.3); sprinkle("flower2", painted ? 0.07 : 0.1, 0.9, 1.3); sprinkle("mushroom", 0.04, 0.8, 1.2); }
      // wildflowers, worn dirt, fallen leaves and mushroom rings (not the puddle or the carved slab: they look like water and a button)
      if (!scatter(cfg.boss ? 0.05 : grass ? 0.09 : 0.07, cfg.boss ? [1, 1, 3] : grass ? [0, 1, 3, 3, 5] : [1, 3, 3], 0.9, 1.3))      /* a boss marks danger in red on the floor: no red flowers there */ sprinkle("pebbles", grass ? 0.06 : 0.14, 0.7, 1.3); else sprinkle("pebbles", 0.04, 0.7, 1.3);
      const isl = [];
      around(11, 5, 13, function (x, z, i) {
        const r = 2.4 + rnd() * 2.6, top = ly + 0.45; isl.push([x, z, r]);
        const kit = [["pine", "pine", "stump"], ["house", "haystack", "tree"], ["pine", "rock", "pine"], ["tower", "banner"], ["well", "tree", "hedge"], ["pine", "pine", "pine"]][i % 6];
        kit.forEach(function (n, k) { const a = k / kit.length * TAU + rnd(), d = kit.length > 1 ? r * 0.45 : 0; put(n, x + Math.cos(a) * d, top, z + Math.sin(a) * d, n === "house" || n === "tower" ? 0.75 : 0.8 + rnd() * 0.5); });
        for (let k = 0; k < 5; k++) { const a = rnd() * TAU, d = rnd() * r * 0.8; put(k % 2 ? "tuft" : "flower", x + Math.cos(a) * d, top, z + Math.sin(a) * d, 1.2); }
      });
      around(18, 2.5, 16, function (x, z, i) { put(i % 3 ? "water_lily" : "rock", x, ly + (i % 3 ? 0.02 : -0.5), z, i % 3 ? 1 : 0.8 + rnd()); });
      cutouts(["kg-castle", "kg-windmill", "kg-oak", "kg-cottage", "kg-bridge", "kg-stall", "kg-well", "kg-banner"], 8, 7, 14, 6, ly + 0.3);
      if (cfg.liquid) {
        const im = new T.InstancedMesh(new T.CylinderGeometry(1, 1.12, 1.6, 14), G3.mat(G3.tex("tex/grass", 1, 1) ? "grass" : null, 0x58b04c, 1, 1), isl.length), o = new T.Object3D();
        isl.forEach(function (q, i) { o.position.set(q[0], ly - 0.35, q[1]); o.scale.set(q[2], 1, q[2]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; scene.add(im);
      }
    } else if (th === "blank") {      // the erased pages: lost scraps of the desk drift in the white
      around(12, 4, 14, function (x, z, i) { put(["stickynote", "eraser", "pencil_red", "tape", "stickynote", "ruler"][i % 6], x, fy + 2 + rnd() * 5, z, 1 + rnd()); });
      ["draw-bridge", "draw-ladder", "draw-box", "draw-balloon", "draw-umbrella", "draw-door"].forEach(function (n, i) {
        const b = G3.board("sprites/" + n, 9, 9, { alpha: true, opacity: 0.3, fog: false }); if (!b) return; const a = i / 6 * TAU + 0.4;
        b.position.set(cx + Math.cos(a) * ((x1 - x0) / 2 + 16), 4 + (i % 3) * 3, cz + Math.sin(a) * ((z1 - z0) / 2 + 14)); b.lookAt(cx, 4, cz); scene.add(b);
      });
    } else {                          // the ink sea of the last chapter: drowned desk things
      around(14, 3, 14, function (x, z, i) { put(["books", "pencil_log", "inkjar", "pencil_red", "eraser", "pencil_blue", "mug"][i % 7], x, ly - 0.6 - rnd(), z, 1.3 + rnd() * 1.2); });
      if (!scatter(0.06, [0, 1, 2, 3, 4, 5], 0.8, 1.2)) sprinkle("stickynote", 0.05, 0.3, 0.5);      // old ink on the crumpled page
    }
    const mesh = G3.merge(items); scene.add(mesh);
    return { n: items.length, items: items, decals: DEC ? DEC.n : 0 };
  };

  /* ---------- the driving levels: a strip of scenery that rolls past, baked into one mesh and drawn twice ---------- */
  D.lane = function (scene, cfg, HW) {
    const th = cfg.sky === "space" || cfg.sky === "canyon" ? "canyon" : cfg.sky === "blank" ? "blank" : "town", rnd = rng(HW * 100 + (cfg.len || 0)), items = [], L = 286, sc = cfg.scenScale || 1;
    const put = (name, x, y, z, s, rot) => items.push([name, x, y, z, rot == null ? rnd() * TAU : rot, s]);
    const pool = cfg.scenery || ["canyonrock"];
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; put(pool[Math.floor(rnd() * pool.length)], s * (HW + 6 + rnd() * 18), 0, -i * 11 - rnd() * 4, (2 + rnd() * 2.5) * sc); }
    if (th === "canyon") {
      for (let z = 0; z < L; z += 26) [-1, 1].forEach(function (s) { put("canyonwall", s * (HW + 31 + rnd() * 8), -0.5, -z - rnd() * 4, 1.7 + rnd() * 0.7, s > 0 ? 0 : Math.PI); });
      for (let i = 0; i < 6; i++) put("mesa", (i % 2 ? 1 : -1) * (HW + 62 + rnd() * 30), 0, -i * 47 - 10, 2.2 + rnd() * 1.5);
      for (let i = 0; i < 16; i++) put("cactus", (i % 2 ? 1 : -1) * (HW + 2.5 + rnd() * 20), 0, -rnd() * L, 1 + rnd() * 1.2);
      for (let i = 0; i < 8; i++) put(i % 2 ? "beacon" : "crate", (i % 4 < 2 ? 1 : -1) * (HW + 1.6), 0, -i * 35 - 12, 1.2);
      for (let i = 0; i < 4; i++) put("girder", (i % 2 ? 1 : -1) * (HW + 5 + rnd() * 8), 0.1, -i * 70 - 30, 1.3);
    } else if (th === "town") {
      for (let z = 0; z < L - 3; z += 3.1) [-1, 1].forEach(function (s) { if (Math.floor(z / 31) % 3 !== (s > 0 ? 1 : 2)) return; put("picket", s * (HW + 2.3), 0, -z, 1.05, Math.PI / 2); });
      for (let i = 0; i < 7; i++) put("lamppost", (i % 2 ? 1 : -1) * (HW + 1.5), 0, -i * 41 - 8, 1.1, 0);
      for (let i = 0; i < 6; i++) put("mailbox", (i % 2 ? -1 : 1) * (HW + 1.7), 0, -i * 47 - 30, 1.2, i % 2 ? 0 : Math.PI);
      for (let i = 0; i < 8; i++) put("house2", (i % 2 ? 1 : -1) * (HW + 10 + rnd() * 5), 0, -i * 36 - 14, 1.5 + rnd() * 0.4, i % 2 ? -Math.PI / 2 : Math.PI / 2);
      for (let i = 0; i < 8; i++) put("hedge", (i % 2 ? 1 : -1) * (HW + 4 + rnd() * 3), 0, -rnd() * L, 1 + rnd() * 0.5, Math.PI / 2);
      for (let i = 0; i < 14; i++) put("pine", (i % 2 ? 1 : -1) * (HW + 24 + rnd() * 26), 0, -rnd() * L, 1.6 + rnd() * 1.4);
      for (let i = 0; i < 44; i++) put(i % 3 ? "tuft" : i % 2 ? "flower" : "flower2", (i % 2 ? 1 : -1) * (HW + 3 + rnd() * 16), 0, -rnd() * L, 1.6 + rnd());
      put("bunting", 0, 0, -95, (HW + 2) / 8, 0); put("bunting", 0, 0, -238, (HW + 2) / 8, 0);
      for (let i = 0; i < 5; i++) put("cloud", (i % 2 ? 1 : -1) * (30 + rnd() * 60), 26 + rnd() * 14, -i * 55 - 20, 2 + rnd() * 2, 0);
    } else {
      for (let i = 0; i < 12; i++) put(["stickynote", "eraser", "pencil_red", "ruler"][i % 4], (i % 2 ? 1 : -1) * (HW + 4 + rnd() * 14), 0.05, -rnd() * L, 1.5 + rnd());
    }
    const a = G3.merge(items), b = a.clone(); a.position.z = 20; b.position.z = 20 - L; scene.add(a); scene.add(b);
    if (th === "town") {        // painted houses and trees from set-town.png, when ChatGPT has made it
      const have = ["tn-house1", "tn-house2", "tn-house3", "tn-shop", "tn-tree", "tn-mailbox", "tn-lamp", "tn-hedge"].filter(R.have);
      if (have.length) [a, b].forEach(function (grp, gi) { for (let i = 0; i < 7; i++) { const nm = have[(i * 3 + gi * 4) % have.length], s = G3.sprite(nm, (9 + rnd() * 3) * (TALL[nm] || 1)); s.position.set((i % 2 ? 1 : -1) * (HW + 30 + rnd() * 10), 0, -i * 40 - 20); grp.add(s); } });
    }
    // painted cut-outs at the horizon
    const back = function (name, w, h, x, y) { const m = G3.board("sprites/" + name, w, h, { alpha: true }); if (m) { m.position.set(x, y, -256); m.renderOrder = -0.5; scene.add(m); } };
    if (th === "town") back("par-hills", 760, 123, 0, 44);
    if (th === "canyon") { back("sp-mesa", 260, 130, -170, 50); back("sp-mesa", 200, 100, 190, 36); const p = cfg.sky !== "canyon" && R.have("sp-planet") && G3.sprite("sp-planet", 90);      /* the painted canyon sky has its own planet */ if (p) { p.position.set(-120, 96, -330); p.material.fog = false; scene.add(p); } }
    return { step: function (mv) { [a, b].forEach(function (g) { g.position.z += mv; if (g.position.z > L + 20) g.position.z -= L * 2; }); } };
  };

  /* ---------- the starfighter levels: planets ahead, rocks and wrecks drifting by ---------- */
  D.space = function (scene, cfg) {
    const blank = cfg.sky === "blank", rnd = rng(77), items = [], L = 320;
    for (let i = 0; i < 46; i++) {
      const a = rnd() * TAU, d = 30 + rnd() * 60;
      items.push([blank ? ["stickynote", "eraser", "pencil_red", "tape"][i % 4] : i % 9 === 0 ? "hulk" : i % 3 ? "asteroid" : "junk", Math.cos(a) * d * 1.3, Math.sin(a) * d * 0.7, -rnd() * L, rnd() * TAU, i % 9 === 0 && !blank ? 0.8 + rnd() * 0.6 : 1.5 + rnd() * 4]);
    }
    const a = G3.merge(items), b = a.clone(); b.position.z = -L; scene.add(a); scene.add(b);
    if (!blank) [["sp-planet", 120, -150, 40, -520], ["sp-planet2", 70, 190, -70, -560], ["sp-moon", 26, 70, 78, -480]].forEach(function (q) {
      if (!R.have(q[0])) return; const s = G3.sprite(q[0], q[1]); s.center.set(0.5, 0.5); s.position.set(q[2], q[3], q[4]); scene.add(s);
    });
    return { step: function (dt, speed) { [a, b].forEach(function (g) { g.position.z += speed * dt; if (g.position.z > L + 20) g.position.z -= L * 2; }); } };
  };

  /* ---------- the flat (2D) levels ---------- */
  // a picture drawn to cover a box, cropped like a photo
  D.cover = function (g, n, x, y, w, h, alpha, fy) {      // fy: which part shows when the top and bottom are cropped (0 top, 0.5 middle, 1 bottom)
    const i = R.img(n); if (!R.ok(i)) return false;
    const k = Math.max(w / i.naturalWidth, h / i.naturalHeight), sw = w / k, sh = h / k;
    g.save(); if (alpha != null) g.globalAlpha = alpha; g.drawImage(i, (i.naturalWidth - sw) / 2, (i.naturalHeight - sh) * (fy == null ? 0.5 : fy), sw, sh, x, y, w, h); g.restore(); return true;
  };
  // a see-through layer that repeats sideways and slides with the camera
  D.layer = function (g, n, camX, speed, y, h, W, alpha) {
    const i = R.img(n); if (!R.ok(i)) return;
    const w = h * i.naturalWidth / i.naturalHeight; let x = -((camX * speed) % w); if (x > 0) x -= w;
    g.save(); if (alpha != null) g.globalAlpha = alpha; for (; x < W; x += w - 1) g.drawImage(i, x, y, w, h); g.restore();
  };
  // little ink-and-wash things growing on the ground of the comic pages (stand-ins for comic-props.png)
  D.sprig = function (g, x, y, kind, t) {
    g.save(); g.translate(x, y); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#22264a";
    if (kind === 0) {           // grass
      g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 5, 0); g.quadraticCurveTo(i * 7, -12, i * 9 + Math.sin(t * 2 + x) * 2, -20 - (i ? 0 : 6)); g.stroke(); }
    } else if (kind === 1) {    // flower
      g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.stroke(); g.fillStyle = ["#ff8ab0", "#ffd84a", "#9fd3e8"][Math.abs(Math.round(x)) % 3];
      for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(Math.cos(i * 1.257) * 7, -24 + Math.sin(i * 1.257) * 7, 5, 0, 7); g.fill(); g.stroke(); } g.fillStyle = "#fff6b0"; g.beginPath(); g.arc(0, -24, 4, 0, 7); g.fill();
    } else if (kind === 2) {    // stone
      g.lineWidth = 3; g.fillStyle = "#b9b4c4"; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-11, -12); g.lineTo(2, -16); g.lineTo(15, -8); g.lineTo(18, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, -10); g.lineTo(4, -11); g.stroke();
    } else {                    // small tree
      g.lineWidth = 4; g.fillStyle = "#8a5a2b"; g.fillRect(-5, -44, 10, 44); g.strokeRect(-5, -44, 10, 44); g.fillStyle = "#5fb86a";
      g.beginPath(); g.arc(-16, -52, 20, 0, 7); g.arc(16, -54, 22, 0, 7); g.arc(0, -76, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#5fb86a"; g.beginPath(); g.arc(0, -56, 18, 0, 7); g.fill();
    }
    g.restore();
  };
})();
