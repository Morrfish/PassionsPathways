/* The grid world: a 3D world built from a picture-in-letters map. It runs the Drawing Table platforming
   (camera behind, jumping), the Kingdom of Inkmoor (camera above, swords and tools), duels and boss arenas.
   Rick draws things into the world; Uncle Courtnee changes costume. Most gadgets need the other hero. */
(function () {
  "use strict";
  const R = window.R, T = window.THREE, G = R.G, G3 = R.G3, VOID = -99;
  const DRAWS = { poke: ["pen-0", "Pencil: slash"], bridge: ["draw-bridge", "Draw: bridge"], box: ["draw-box", "Draw: box"], spring: ["draw-spring", "Draw: spring"], shield: ["draw-shield", "Draw: shield"], bow: ["it-bow", "Draw: arrows"] };
  const SUITS = { knight: ["pow-knight", "Space knight: slash"], fur: ["pow-fur", "Fur suit: push, toss"], robot: ["pow-robot", "Tiny robot: vents, hack"], hunter: ["pow-hunter", "Bottle jetpack: hover"],
    pot: ["pow-pot", "Pot knight: big slash"], boomerang: ["it-boomerang", "Boomerang"], bombs: ["it-bomb", "Bombs"] };
  const PENS = [null, 0xd8433c, 0x2a2a30, 0x3f7fd8, 0x9b5fff, 0xf3f3f3, 0x23335a, 0x4fae4a];

  R.modes.grid = function (cfg) {
    const CS = cfg.cell || 2, top = cfg.cam === "top", scene = new T.Scene();
    const W = { cfg: cfg, scene: scene, t: 0, heroes: [], foes: [], shots: [], top: top, CS: CS, done: false };
    G3.sky(scene, cfg.sky, cfg.bg || 0x26304f); G3.lights(scene, cfg.light || 0xffffff, cfg.ground || 0x8a7a66, cfg.sun, { range: top ? 30 : 26 });
    const HAZE = { studio: [0xc9793c, 46, 150], space: [0x1c1446, 60, 210], kingdom: [0xbfe3f5, 52, 170], blank: [0xf4f0e8, 40, 130] }[cfg.sky];
    if (cfg.fog) scene.fog = new T.Fog(cfg.fog, 30, 90); else if (HAZE) G3.haze(scene, HAZE[0], HAZE[1], HAZE[2]);
    const rows = cfg.map, obj = cfg.obj || [], NZ = rows.length, NX = Math.max.apply(null, rows.map(r => r.length));
    const base = new Float32Array(NX * NZ), ov = {}, at = {};      // at[key] = gadget on that cell
    const key = (cx, cz) => cz * NX + cx, inb = (cx, cz) => cx >= 0 && cz >= 0 && cx < NX && cz < NZ;
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const c = rows[z][x] || " "; base[key(x, z)] = c >= "0" && c <= "9" ? +c : VOID; }
    const cellOf = v => Math.round(v / CS);
    const baseAt = (cx, cz) => inb(cx, cz) ? base[key(cx, cz)] : VOID;
    function groundC(cx, cz, h) {
      if (!inb(cx, cz)) return VOID; const k = key(cx, cz), o = ov[k]; let b = base[k];
      if (o) { if (o.kind === "vent") return h && h.small ? b : b + 2.4; return o.h; }
      return b;
    }
    const ground = (x, z, h) => groundC(cellOf(x), cellOf(z), h);
    W.ground = ground; W.groundC = groundC; W.cellOf = cellOf; W.ov = ov; W.baseAt = baseAt; W.key = key;

    /* ----- terrain mesh ----- */
    (function () {
      const P = [], N = [], U = [], C = [], P2 = [], N2 = [], U2 = [], C2 = [], h2 = CS / 2, uv = 1 / (cfg.tile || 6);
      // a painted strip along the top edge of every drop (tex/trim-<name>: grass hanging over the cliff, a hazard-striped rim
      // on the scrap decks). All of a level's strips are ONE mesh; [height in the world, width / height of the painting].
      const TRIM = { kingdom: [0.8, 4.22], space: [0.5, 4.33] }[cfg.trim], trimTex = TRIM ? G3.tex("tex/trim-" + cfg.trim, 1, 1) : null, P3 = [], N3 = [], U3 = [], C3 = [];
      if (trimTex) trimTex.wrapT = T.ClampToEdgeWrapping;
      // sh: one shade for the whole square, or four (one for each corner) so creases and wall feet can be darker
      const quad = (A, Nn, Uu, Cc, a, b, c, d, n, sh, uvs) => { [a, b, c, a, c, d].forEach((p, i) => { const k = [0, 1, 2, 0, 2, 3][i], v = sh.length ? sh[k] : sh; A.push(p[0], p[1], p[2]); Nn.push(n[0], n[1], n[2]); Cc.push(v, v, v); const q = uvs[k]; Uu.push(q[0], q[1]); }); };
      // a corner of a floor square is darker when a taller square touches it (a soft shadow in the crease)
      const crease = (x, z, dx, dz, h) => (baseAt(x + dx, z) > h + 0.4 || baseAt(x, z + dz) > h + 0.4 || baseAt(x + dx, z + dz) > h + 0.4) ? 0.66 : 1;
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
        const h = base[key(x, z)]; if (h === VOID) continue; const X = x * CS, Z = z * CS, sh = Math.min(1, 0.78 + h * 0.06) * (((x + z) & 1) ? 1 : 0.94);
        quad(P, N, U, C, [X - h2, h, Z - h2], [X - h2, h, Z + h2], [X + h2, h, Z + h2], [X + h2, h, Z - h2], [0, 1, 0], [sh * crease(x, z, -1, -1, h), sh * crease(x, z, -1, 1, h), sh * crease(x, z, 1, 1, h), sh * crease(x, z, 1, -1, h)], [[(X - h2) * uv, (Z - h2) * uv], [(X - h2) * uv, (Z + h2) * uv], [(X + h2) * uv, (Z + h2) * uv], [(X + h2) * uv, (Z - h2) * uv]]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          let n = baseAt(x + d[0], z + d[1]); if (n >= h) return; const foot = n === VOID ? 0.55 : 0.62; if (n === VOID) n = Math.min(h - 3, cfg.floorY != null ? cfg.floorY : -6);
          const ax = X + d[0] * h2, az = Z + d[1] * h2, px = -d[1] * h2, pz = d[0] * h2, s2 = d[1] > 0 ? 0.8 : d[0] !== 0 ? 0.66 : 0.5;
          quad(P2, N2, U2, C2, [ax + px, h, az + pz], [ax + px, n, az + pz], [ax - px, n, az - pz], [ax - px, h, az - pz], [d[0], 0, d[1]], [s2, s2 * foot, s2 * foot, s2], [[0, h * uv * 2], [0, n * uv * 2], [CS * uv * 2, n * uv * 2], [CS * uv * 2, h * uv * 2]]);
          if (trimTex && h - n >= TRIM[0] * 1.2) {      // the strip hangs down the face from its top edge, a hair in front of it
            const th = TRIM[0], ox = d[0] * 0.03, oz = d[1] * 0.03, uw = th * TRIM[1], a0 = d[0] ? az + pz : ax + px, a1 = d[0] ? az - pz : ax - px, lit = 0.62 + s2 * 0.42;
            quad(P3, N3, U3, C3, [ax + px + ox, h, az + pz + oz], [ax + px + ox, h - th, az + pz + oz], [ax - px + ox, h - th, az - pz + oz], [ax - px + ox, h, az - pz + oz], [d[0], 0, d[1]], lit, [[a0 / uw, 0.985], [a0 / uw, 0.01], [a1 / uw, 0.01], [a1 / uw, 0.985]]);
          }
        });
      }
      const mk = function (A, Nn, Uu, Cc, tex, col) {
        if (!A.length) return; const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(A, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(Nn, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(Uu, 2)); g.setAttribute("color", new T.Float32BufferAttribute(Cc, 3));
        const t = tex ? G3.tex("tex/" + tex, 1, 1) : null, m = new T.MeshLambertMaterial(t ? { map: t, vertexColors: true, side: T.DoubleSide } : { color: col, vertexColors: true, side: T.DoubleSide });
        const me = new T.Mesh(g, m); me.userData.own = true; scene.add(me); if (G3.shadows) { me.castShadow = true; me.receiveShadow = true; }
      };
      mk(P, N, U, C, cfg.topTex, 0xd8c9a0); mk(P2, N2, U2, C2, cfg.sideTex || cfg.topTex, 0x9a8a6a);
      if (P3.length) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(P3, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N3, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U3, 2)); g.setAttribute("color", new T.Float32BufferAttribute(C3, 3));
        const me = new T.Mesh(g, new T.MeshLambertMaterial({ map: trimTex, vertexColors: true, alphaTest: 0.5, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
        me.userData.own = true; scene.add(me); if (G3.shadows) me.receiveShadow = true;
      }
      if (cfg.under) {
        const pl = new T.Mesh(new T.PlaneGeometry(NX * CS + 160, NZ * CS + 160), G3.mat(cfg.under[0], cfg.under[1], cfg.under[2] || 20)); pl.rotation.x = -Math.PI / 2;
        pl.position.set(NX * CS / 2, cfg.floorY != null ? cfg.floorY : -6, NZ * CS / 2); scene.add(pl); if (G3.shadows) pl.receiveShadow = true;
      }
    })();
    let shake = 0;
    const dressing = R.dress ? R.dress.grid(W, cfg, { NX: NX, NZ: NZ, CS: CS, base: base, key: key, VOID: VOID, obj: obj }) : null;

    /* ----- gadgets from the object layer ----- */
    const picks = [], blocks = [], switches = [], gates = [], marks = [], hints = [], panels = [], levers = [], walls = [], crystals = [], npcs = [], decorSolid = [];
    let flag = null, start = [[2, NZ - 2], [3, NZ - 2]], keysHeld = 0, bossAt = null;
    const put = (o, cx, cz, dy) => { o.position.set(cx * CS, baseAt(cx, cz) + (dy || 0), cz * CS); scene.add(o); return o; };
    const solid = (cx, cz, h, kind, extra) => { const o = Object.assign({ h: baseAt(cx, cz) + h, kind: kind }, extra || {}); ov[key(cx, cz)] = o; return o; };
    const pick = function (type, cx, cz, x, y, z) {
      const pic = { i: "it-ink", g: "it-gold", h: "it-heart", p: "it-page", k: "it-key" }[type], s = G3.sprite(pic, type === "p" || type === "g" ? 1.1 : 0.85);
      const p = { type: type, x: x != null ? x : cx * CS, y: (y != null ? y : baseAt(cx, cz)) + 0.5, z: z != null ? z : cz * CS, s: s, ph: Math.random() * 6 }; s.position.set(p.x, p.y, p.z); scene.add(s); picks.push(p); return p;
    };
    const FOES = Object.assign({ e: ["ink-drop", "walk", 1.3], b: ["ink-bat", "bat", 1.2], m: ["ink-bottle", "spit", 1.5], j: ["s-trooper", "troop", 1.9], a: ["ink-spider", "walk", 1.2], z: ["ink-scissors", "walk", 1.4] }, cfg.foes || {});
    function foe(ch, x, z, y) {
      const d = FOES[ch], s = G3.sprite(d[0], d[2]), sh = G3.shadow(0.5);
      const f = { art: d[0], kind: d[1], h: d[2], x: x, z: z, y: y != null ? y : ground(x, z), hx: x, hz: z, s: s, sh: sh, t: Math.random() * 3, cd: 1 + Math.random() * 2, dead: false, stun: 0 };
      scene.add(s); scene.add(sh); W.foes.push(f); return f;
    }
    W.foe = foe;
    for (let z = 0; z < obj.length; z++) for (let x = 0; x < (obj[z] || "").length; x++) {
      const c = obj[z][x]; if (c === " " || c === ".") continue;
      const dec = cfg.decor && cfg.decor[c];
      if (dec) {       // [prop, scale, blocks height (0 = walk through), rotY, dy]
        const o = put(G3.prop(dec[0], dec[1] || 1), x, z, dec[4] || 0); o.rotation.y = dec[3] != null ? dec[3] : 0; if (dec[5]) o.rotation.z = dec[5];
        if (dec[2]) solid(x, z, dec[2], "decor"); continue;
      }
      if (c === "R") start[0] = [x, z]; else if (c === "C") start[1] = [x, z];
      else if (c === "F") { flag = { cx: x, cz: z, o: put(G3.prop("flag"), x, z) }; }
      else if ("ighpk".indexOf(c) >= 0) pick(c, x, z);
      else if (c === "B") { const m = put(G3.prop(top ? "stoneblock" : "block"), x, z); const b = { cx: x, cz: z, m: m, slide: 0, fx: 0, fz: 0 }; blocks.push(b); solid(x, z, 1.8, "block", { b: b }); }
      else if ("stuv".indexOf(c) >= 0) { const s = { ch: c, cx: x, cz: z, down: false, m: put(G3.prop("switch"), x, z), on: put(G3.prop("switch_on"), x, z) }; s.on.visible = false; switches.push(s); at[key(x, z)] = s; }
      else if ("STUVQZM#".indexOf(c) >= 0) { const g = { ch: c, cx: x, cz: z, open: false, m: put(G3.prop("gate"), x, z), y: 0 }; if (cfg.gateRot && cfg.gateRot.indexOf(c) >= 0) g.m.rotation.y = Math.PI / 2; gates.push(g); solid(x, z, 3, "gate", { g: g }); }
      else if (c === "P" || c === "Y") { const p = { ch: c, cx: x, cz: z, used: false, m: put(G3.prop("panel"), x, z), opens: c === "P" ? "Q" : "Z" }; panels.push(p); solid(x, z, 1.3, "decor"); }
      else if (c === "L") { const l = { cx: x, cz: z, used: false, m: put(G3.prop("lever"), x, z) }; levers.push(l); }
      else if (c === "I") { const w = { cx: x, cz: z, m: put(G3.prop("inkwall", 1.05), x, z), gone: false }; walls.push(w); solid(x, z, 3, "ink", { w: w }); }
      else if (c === "=") { put(G3.prop("vent"), x, z); solid(x, z, 0, "vent"); }
      else if (c === "D") { const g = { ch: "D", cx: x, cz: z, open: false, m: put(G3.prop("lockdoor"), x, z), y: 0, door: true }; if (cfg.gateRot && cfg.gateRot.indexOf("D") >= 0) g.m.rotation.y = Math.PI / 2; gates.push(g); solid(x, z, 3, "gate", { g: g }); }
      else if (c === "x") { const w = { cx: x, cz: z, m: put(G3.prop("bush"), x, z), gone: false, bush: true }; w.m.rotation.y = Math.random() * 6; walls.push(w); solid(x, z, 1.2, "bush", { w: w }); }
      else if (c === "o") { const w = { cx: x, cz: z, m: put(G3.prop("pot"), x, z), gone: false, bush: true, pot: true }; walls.push(w); solid(x, z, 1.0, "bush", { w: w }); }
      else if (c === "K") { const w = { cx: x, cz: z, m: put(G3.prop("rock", 1.25), x, z), gone: false, crack: true }; walls.push(w); solid(x, z, 2.5, "crack", { w: w }); }
      else if (c === "c") { const w = { cx: x, cz: z, m: put(G3.prop("chest"), x, z), chest: true, open: false }; walls.push(w); solid(x, z, 1.0, "decor"); }
      else if (c === "*") { const cr = { cx: x, cz: z, lit: 0, m: put(G3.prop("crystal"), x, z), on: put(G3.prop("crystal_on"), x, z) }; cr.on.visible = false; crystals.push(cr); solid(x, z, 1.4, "decor"); }
      else if (c === "~" || c === "^" || c === "&") {
        const m = { type: c === "~" ? "bridge" : c === "^" ? "box" : "spring", cx: x, cz: z, dir: [0, -1], s: G3.sprite(c === "~" ? "draw-bridge" : c === "^" ? "draw-box" : "draw-spring", 0.9) };
        const hh = baseAt(x, z);
        for (const d of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const n = baseAt(x + d[0], z + d[1]); if (c === "~" ? n < hh - 0.5 : n > hh + 0.5) { m.dir = d; break; } }
        m.s.position.set(x * CS, hh + 2.6, z * CS);  scene.add(m.s); marks.push(m);
      }
      else if (c === "?") hints.push({ cx: x, cz: z, n: hints.length, seen: false });
      else if (c === "n") { const d = (cfg.npc || [])[npcs.length] || ["k-hermit", "Hello!"]; const s = G3.sprite(d[0], d[2] || 1.9); s.position.set(x * CS, baseAt(x, z), z * CS); scene.add(s); npcs.push({ cx: x, cz: z, text: d[1], face: d[0], said: 0 }); solid(x, z, 2, "decor"); }
      else if (c === "E") bossAt = [x, z];
      else if (FOES[c]) foe(c, x * CS, z * CS);
    }
    hints.forEach(function (q, i) { q.n = hints.length - 1 - i; });      // numbered in the order the players meet them (from the start, at the bottom of the map)
    blocks.forEach(function (b) {      // which switch is this block for? (the nearest one in a straight line)
      let best = null;
      switches.forEach(function (s) {
        if (s.cx !== b.cx && s.cz !== b.cz) return; const d = Math.abs(s.cx - b.cx) + Math.abs(s.cz - b.cz); if (best && best.d <= d) return;
        const sx = Math.sign(s.cx - b.cx), sz = Math.sign(s.cz - b.cz); let ok = true;
        for (let k = 1; k <= d; k++) { const cx = b.cx + sx * k, cz = b.cz + sz * k; if (Math.abs(baseAt(cx, cz) - baseAt(b.cx, b.cz)) > 0.1 || (ov[key(cx, cz)] && k < d)) ok = false; }
        if (ok) best = { d: d, s: s, sx: sx, sz: sz };
      });
      b.goal = best;
    });
    let liquid = null;
    if (cfg.liquid) { liquid = R.dress ? R.dress.liquid(cfg, NX * CS + 120, NZ * CS + 120) : { mesh: new T.Mesh(new T.PlaneGeometry(NX * CS + 60, NZ * CS + 60), new T.MeshLambertMaterial({ color: cfg.liquid, transparent: true, opacity: 0.85 })), step: function () { } }; const pl = liquid.mesh; pl.rotation.x = -Math.PI / 2; pl.position.set(NX * CS / 2, cfg.liquidY != null ? cfg.liquidY : -0.7, NZ * CS / 2); scene.add(pl); }

    /* ----- drawn things (Rick's pencil) ----- */
    const drawn = { bridge: [], box: [], spring: [] };
    const penCol = PENS[R.S.pencil] || 0xffd23a;
    const drawMat = new T.MeshBasicMaterial({ color: penCol, transparent: true, opacity: 0.78 }), drawEdge = new T.LineBasicMaterial({ color: 0xfff6b0 });
    const boxGeo = new T.BoxGeometry(CS * 0.96, 1, CS * 0.96), edgeGeo = new T.EdgesGeometry(boxGeo);
    function drawnMesh(cx, cz, y0, hgt) { const m = new T.Mesh(boxGeo, drawMat); m.scale.y = hgt; m.position.set(cx * CS, y0 + hgt / 2, cz * CS); m.add(new T.LineSegments(edgeGeo, drawEdge)); scene.add(m); return m; }
    function erase(kind) { drawn[kind].forEach(function (d) { scene.remove(d.m); if (ov[d.k] === d.o) delete ov[d.k]; }); drawn[kind].length = 0; }
    function drawThing(kind, cx, cz, dir, y) {      // returns true when something was drawn
      const life = cfg.drawLife || 18;
      if (kind === "bridge") {
        const made = [];
        for (let n = 1; n <= 4; n++) { const x = cx + dir[0] * n, z = cz + dir[1] * n; if (!inb(x, z) && n > 3) break; if (groundC(x, z) > y - 0.6 || ov[key(x, z)]) break; made.push([x, z]); }
        if (!made.length) return false; erase("bridge");
        made.forEach(function (c) { const k = key(c[0], c[1]), o = { h: y, kind: "bridge" }; if (inb(c[0], c[1])) ov[k] = o; drawn.bridge.push({ k: k, o: o, m: drawnMesh(c[0], c[1], y - 0.22, 0.22), until: W.t + life }); });
        return true;
      }
      const x = cx + dir[0], z = cz + dir[1], k = key(x, z); if (!inb(x, z) || ov[k] || Math.abs(baseAt(x, z) - y) > 0.6) return false;
      const inWay = W.heroes.find(h => cellOf(h.x) === x && cellOf(h.z) === z);
      if (inWay) { if (G.human(inWay.i)) return false; inWay.x = cx * CS; inWay.z = cz * CS; }      // the computer partner steps out of the way
      erase(kind);
      const o = { h: baseAt(x, z) + (kind === "box" ? 1 : 0.2), kind: kind }; ov[k] = o;
      const m = kind === "box" ? drawnMesh(x, z, baseAt(x, z), 1) : put(G3.prop("spring"), x, z);
      drawn[kind].push({ k: k, o: o, m: m, until: W.t + life, cx: x, cz: z }); return true;
    }
    W.drawThing = drawThing; W.drawn = drawn;

    /* ----- heroes ----- */
    const TOOLS = [cfg.rick || ["bridge", "box", "spring", "shield"], cfg.court || ["knight", "fur", "robot", "hunter"]].map(a => a.slice());
    const shieldMesh = new T.Mesh(new T.SphereGeometry(2.4, 16, 10), new T.MeshBasicMaterial({ color: penCol, transparent: true, opacity: 0.25, depthWrite: false })); shieldMesh.visible = false; scene.add(shieldMesh);
    const slashMesh = new T.Mesh(new T.RingGeometry(1.2, 2.5, 16, 1, -0.9, 1.8), new T.MeshBasicMaterial({ color: 0x9be2ff, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); slashMesh.rotation.x = -Math.PI / 2;
    /* Smash Mode: MEGA COURTNEE. The shared model keeps its face, hair, beard and earring; the skin, arms, legs and feet
       turn green and the trousers become purple shorts (the lower legs are bare and green). Only in this game. */
    const MEGA = { Skin: "#4cc23c", Sleeve: "#4cc23c", Hand: "#4cc23c", Leg: "#46b838", Shoes: "#3aa02e", Shirt: "#3fae33", Fuzz: "#2f8a2a", Pants: "#6b2fd6" };
    const megaRing = new T.Mesh(new T.RingGeometry(0.9, 1.12, 28), new T.MeshBasicMaterial({ color: 0x3ddc4a, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide })); megaRing.rotation.x = -Math.PI / 2; megaRing.visible = false; megaRing.renderOrder = 1; scene.add(megaRing);
    function megaFx(h, grow) {
      puffs.add(h.x, h.y + 0.1, h.z, DUST, 18, { sp: 5, up: 1.6, g: 1.5, life: 0.6, size: 0.3, flat: true, spread: 0.3 });
      puffs.add(h.x, h.y + 1.2, h.z, grow ? 0x3ddc4a : 0x9b5fff, 14, { sp: 3.4, up: 6, g: 6, life: 0.7, size: 0.16 });
      W.bump(grow ? 1.6 : 0.6); R.sfx(grow ? "grow" : "shrink");
    }
    // grow or shrink; returns "" or the reason why not
    function megaSet(h, on) {
      if (on === h.mega) return "";
      if (on) {
        if (W.done) return "The level is over";
        if (h.out > 0) return "Wait until Uncle Courtnee is back";
        if (h.small) { const o = ov[key(cellOf(h.x), cellOf(h.z))]; if (o && o.kind === "vent") return "No room to grow inside the vent!"; setTool(h, h.tools.find(t => t !== "robot") || h.tools[0]); if (h.small) return "No room to grow as a tiny robot"; }
        h.mega = true; h.H.color(MEGA); megaFx(h, true); G.smashUsed = true; G.toast("COURTNEE SMASH!");
      } else { h.mega = false; h.H.color(h.look0); dress(h); megaFx(h, false); }
      return "";
    }
    // what Mega Courtnee walks into: bushes, pots, ink walls and cracked rocks burst
    function megaBash(h, c) { const o = ov[key(c[0], c[1])]; if (o && o.w && !o.w.gone && !o.w.chest && (o.kind === "bush" || o.kind === "ink" || o.kind === "crack")) { removeWall(o.w); W.bump(0.7); return true; } return false; }
    function megaStomp(h, fl) {
      puffs.add(h.x, fl + 0.1, h.z, DUST, 16, { sp: 4.6, up: 1.5, g: 1.5, life: 0.55, size: 0.3, flat: true, spread: 0.3 }); W.bump(1.1); R.sfx("stomp");
      W.foes.forEach(f => { if (!f.dead && Math.hypot(f.x - h.x, f.z - h.z) < 3.2 && Math.abs(f.y - fl) < 3) killFoe(f, h.i); });
      walls.forEach(w => { if (!w.gone && w.bush && Math.hypot(w.cx * CS - h.x, w.cz * CS - h.z) < 2.6) removeWall(w); });
    }
    function dress(h) {
      const H = h.H; H.dropAll(); h.small = false; H.root.scale.setScalar(1);
      if (h.i === 1 && h.look0) { H.color(h.look0); if (h.mega && h.tools[h.ti] === "robot") { h.mega = false; megaFx(h, false); G.toast("Mega Courtnee shrinks for the tiny robot"); } }
      const hy = H.shared ? 0.12 : 0.3;
      if (h.i === 0) {
        const p = G3.prop("pencil_staff"); if (PENS[R.S.pencil]) p.traverse(o => { if (o.isMesh && o.material.vertexColors && !o.material.isMeshBasicMaterial) { o.material = new T.MeshLambertMaterial({ color: PENS[R.S.pencil] }); } });
        H.hold("Hand.R", p, 0.05, -0.55, 0.12); h.staff = p;
      } else {
        const tool = h.tools[h.ti];
        H.color(tool === "fur" ? { Shirt: "#8a5a2b", Pants: "#8a5a2b", Accent: "#6b3f1e" } : tool === "hunter" ? { Shirt: "#4f8a4a", Pants: "#5a6a3a", Accent: "#c8a06a" } : { Shirt: "#6b4426", Pants: "#3a3a44", Accent: "#d8c8a0" });
        if (tool !== "hunter") H.hold("Chest", G3.prop("trunk_pack"), 0, 0, -0.24, true);
        if (tool === "knight") { h.sword = H.hold("Hand.R", G3.prop("lightsword"), 0.02, -0.02, 0.1); }
        if (tool === "fur") { const sash = H.hold("Chest", G3.prop("fur_belt"), 0, -0.02, H.shared ? 0 : 0.2, true); if (H.shared) sash.scale.z = 0.8; }      // a sash across the chest: it wraps the body (a little deeper than he is) instead of sticking out in front of it
        if (tool === "robot") { H.hold("Chest", G3.prop("robot_box"), 0, -0.05, 0, true); H.hold("Head", G3.prop("robot_dome"), 0, hy, 0); h.small = true; H.root.scale.setScalar(0.55); }
        if (tool === "hunter") { H.hold("Chest", G3.prop("jetpack"), 0, 0.02, -0.26, true); H.hold("Head", G3.prop("hunter_helmet"), 0, hy - 0.06, 0); }
        if (tool === "pot" || tool === "boomerang" || tool === "bombs") {
          H.hold("Head", G3.prop("pot_helmet"), 0, hy + 0.02, 0);
          if (tool === "pot") { h.sword = H.hold("Hand.R", G3.prop("lightsword"), 0.02, -0.02, 0.1); H.hold("Hand.L", G3.prop("lid_shield"), -0.08, 0, 0.12); }
          if (tool === "boomerang") H.hold("Hand.R", G3.prop("boomerang"), 0, 0, 0.1); if (tool === "bombs") H.hold("Hand.R", G3.prop("bomb", 0.6), 0, -0.1, 0.1);
        }
      }
      if (h.i === 1 && h.mega) H.color(MEGA);
      if (R.S.crown === h.i) H.hold("Head", G3.prop("crown"), 0, hy + (h.i === 1 && /pot|boom|bomb|hunter|robot/.test(h.tools[h.ti]) ? 0.3 : 0.12), 0);
    }
    for (let i = 0; i < 2; i++) {
      const H = G3.hero(i ? "courtnee" : "rick"), s = start[i];
      const h = { i: i, H: H, x: s[0] * CS, z: s[1] * CS, y: baseAt(s[0], s[1]), vy: 0, face: Math.PI, dir: [0, -1], on: true, hp: cfg.hp || 4, max: cfg.hp || 4, inv: 0, tools: TOOLS[i], ti: 0, small: false, fuel: 1,
        kx: 0, kz: 0, out: 0, sx: s[0] * CS, sz: s[1] * CS, sy: baseAt(s[0], s[1]), cd: 0, act: 0, push: 0, shield: 0, five: 0, stuck: 0, far: 0, job: null, r: 0.42, toss: 0, sh: G3.shadow(0.5),
        mvx: 0, mvz: 0, coy: 0, jbuf: 0, jt: 9, air: 0, sq: 0, stepT: 0, mega: false, mg: 0, look0: Object.assign({}, (H.model && H.model.colors) || {}) };
      scene.add(H.root); scene.add(h.sh); W.heroes.push(h); dress(h);
    }
    const hs = W.heroes, chestList = (cfg.chest || []).slice();
    let helper = null;
    if (R.S.doodle) { helper = G3.sprite("doodle", 1.2, R.S.doodle); helper.position.set(hs[0].x - 1, hs[0].y, hs[0].z + 1); scene.add(helper); }
    const puffs = G3.puffs(scene, 140), DUST = cfg.dust || { studio: 0xe9dcc0, space: 0xa9a3b8, kingdom: 0xd9d2b0, blank: 0xe6e0d4 }[cfg.sky] || 0xcfc8b8;
    function fx(x, y, z, col, n, q) { puffs.add(x, y, z, col, n, q || { up: 6 }); }
    const dust = (x, y, z, n, sp) => puffs.add(x, y + 0.08, z, DUST, n, { sp: sp || 1.6, up: 1.3, g: 1.5, life: 0.45, size: 0.2, flat: true, spread: 0.15 });
    const sparkle = (x, y, z, col, n) => puffs.add(x, y, z, col, n || 7, { sp: 2.2, up: 4.5, g: 5, life: 0.6, size: 0.11 });
    W.fx = fx; W.bump = function (n) { shake = Math.max(shake, n || 1); };

    function hurt(h, fx0, fz0, n) {
      if (h.inv > 0 || h.out > 0 || W.done) return false; if (h.shield > 0) return false;
      if (h.mega) { if ((h.pingT || 0) < W.t) { h.pingT = W.t + 0.5; fx(h.x, h.y + 2, h.z, 0x3ddc4a, 4); R.sfx("thud"); } return false; }
      h.hp -= (n || 1); h.inv = 1.6; if (G.human(h.i)) W.bump(1); const d = Math.hypot(h.x - fx0, h.z - fz0) || 1; h.kx = (h.x - fx0) / d * 7; h.kz = (h.z - fz0) / d * 7; h.vy = top ? 0 : 5; R.sfx("hurt"); fx(h.x, h.y + 1, h.z, 0x15151f, 5);
      if (h.hp <= 0) knock(h); return true;
    }
    function knock(h) { h.out = 1.6; h.H.root.visible = false; G.fell(h.i); fx(h.x, h.y + 1, h.z, 0xffd23a, 10); h.job = null; kinHelp(h); }
    // after the Hall of Sparks, a family sketch drops in with hearts when a hero is knocked down
    const KIN = [["sk-laurel", "Sketch Laurel"], ["sk-karah", "Sketch Karah"], ["sk-eli", "Sketch Eli"], ["sk-oliver", "Sketch Oliver"], ["sk-felix", "Sketch Felix"], ["sk-dog", "The sketch dog"]]; let kin = null, kinAt = -99;
    function kinHelp(h) {
      if (!(R.S.done && R.S.done["6-5"]) || W.t - kinAt < 30 || W.done || cfg.versus) return; kinAt = W.t;
      const o = hs[1 - h.i], k = KIN[Math.floor(Math.random() * KIN.length)];
      if (kin) scene.remove(kin.s); kin = { s: G3.sprite(k[0], 2), t: 4 }; kin.s.position.set(o.x + 1.6, o.y, o.z - 1); scene.add(kin.s);
      pick("h", 0, 0, o.x + 1.2, o.y, o.z + 0.6); pick("h", 0, 0, o.x - 1.2, o.y, o.z + 0.6); G.toast(k[1] + " drops in with hearts!"); R.sfx("gold");
    }
    W.hurt = hurt;
    function redraw(h, x, y, z) { h.x = x; h.y = y; h.z = z; h.vy = 0; h.kx = h.kz = 0; h.H.root.visible = true; h.inv = 1.5; h.stuck = 0; h.far = 0; fx(x, y + 1, z, penCol, 8); R.sfx("draw"); }
    function freeNear(o, forH) {      // a standable spot next to hero o
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) { const x = o.x + d[0] * 1.1, z = o.z + d[1] * 1.1, g = ground(x, z, forH); if (Math.abs(g - o.y) < 0.5) return [x, g, z]; }
      return [o.x, o.y, o.z];
    }
    function setTool(h, name) { const i = h.tools.indexOf(name); if (i < 0 || i === h.ti) return i >= 0; if (h.i === 1 && h.small && ov[key(cellOf(h.x), cellOf(h.z))] && ov[key(cellOf(h.x), cellOf(h.z))].kind === "vent") return false; h.ti = i; if (h.i === 1) dress(h); R.sfx(h.i ? "costume" : "move"); return true; }
    W.setTool = setTool; W.dress = dress;
    W.give = function (i, tool) { if (hs[i].tools.indexOf(tool) < 0) hs[i].tools.push(tool); setTool(hs[i], tool); };

    function openGates(ch) { gates.forEach(function (g) { if (g.ch === ch && !g.open) { g.open = true; delete ov[key(g.cx, g.cz)]; R.sfx("open"); } }); }
    W.openGates = openGates;
    function removeWall(w) { if (w.gone) return; w.gone = true; scene.remove(w.m); delete ov[key(w.cx, w.cz)]; fx(w.cx * CS, baseAt(w.cx, w.cz) + 1, w.cz * CS, w.bush ? (w.pot ? 0xc0764a : 0x4fae4a) : w.crack ? 0x8d939c : 0x15151f, 10); R.sfx("hit"); if (w.bush && Math.random() < 0.7) pick(Math.random() < 0.15 ? "h" : "i", w.cx, w.cz); }
    // where an ink minion pops it leaves a painted splat on the floor (tex/decal-ink; the newest 14 stay, all one mesh).
    // Not on a square with a button, a lever or anything drawn, not in the water, not from a minion flying high.
    const inkDec = R.dress && R.dress.decals ? R.dress.decals(scene, "ink", 14, true) : null;
    function splat(f) {
      if (!inkDec || String(f.art).indexOf("ink-") !== 0) return; const cx = cellOf(f.x), cz = cellOf(f.z); if (!inb(cx, cz)) return; const k = key(cx, cz), y = base[k];
      if (y === VOID || at[k] || ov[k] || f.y > y + 1.6 || (cfg.liquid && y <= (cfg.liquidY != null ? cfg.liquidY : -0.7))) return;
      const size = 0.95 + Math.random() * 0.4, room = Math.max(0, CS / 2 - size * 0.71 - 0.04);
      inkDec.add(R.clamp(f.x, cx * CS - room, cx * CS + room), y + 0.03, R.clamp(f.z, cz * CS - room, cz * CS + room), size, Math.random() * 6.283, Math.floor(Math.random() * 6));
    }
    function killFoe(f, by) { if (f.dead) return; f.dead = true; splat(f); scene.remove(f.s); scene.remove(f.sh); fx(f.x, f.y + 0.7, f.z, 0x15151f, 10); R.sfx("splat"); pick("i", 0, 0, f.x, f.y, f.z); if (by != null) G.st[by].ink += 0; if (W.onKill) W.onKill(f, by); }
    W.killFoe = killFoe;
    function lightCrystal(c) { if (c.lit > 0) return; c.lit = cfg.crystalTime || 4; c.on.visible = true; c.m.visible = false; R.sfx("n3"); if (crystals.every(q => q.lit > 0)) { crystals.forEach(q => q.lit = 1e9); openGates("#"); if (W.onCrystals) W.onCrystals(); } }
    // a sweep in front of the hero: strong (knight) cuts ink walls and bats shots back
    function slash(h, strong) {
      const mk = h.mega ? 1.7 : 1; if (h.mega) strong = true;       // Mega Courtnee's swing is wider and always a strong one
      h.act = 0.3; R.sfx("slash"); slashMesh.position.set(h.x, h.y + 0.9 * mk, h.z); slashMesh.scale.setScalar(mk); slashMesh.rotation.z = -h.face - Math.PI / 2 + Math.PI; slashMesh.material.color.set(h.mega ? 0x7dff6a : strong ? 0x9be2ff : penCol); scene.add(slashMesh); slashMesh.userData.t = 0.18;
      const fxp = h.x + Math.sin(h.face) * 1.3 * mk, fzp = h.z + Math.cos(h.face) * 1.3 * mk, rr = (strong ? 2.5 : 2.0) * mk;
      W.foes.forEach(f => { if (!f.dead && Math.hypot(f.x - fxp, f.z - fzp) < rr && Math.abs(f.y - h.y) < 2.4 && (f.kind !== "spit" || strong)) { if (f.kind === "troop" && !strong) return; killFoe(f, h.i); } });
      walls.forEach(w => { if (w.gone || w.chest) return; if (Math.hypot(w.cx * CS - fxp, w.cz * CS - fzp) < rr + 0.3 && (w.bush || (strong && !w.crack) || h.mega)) removeWall(w); });
      if (strong) W.shots.forEach(s => { if (!s.friend && Math.hypot(s.x - h.x, s.z - h.z) < 3.2) { s.vx = -s.vx * 1.4; s.vz = -s.vz * 1.4; s.friend = true; s.by = h.i; R.sfx("hit"); } });
      crystals.forEach(c => { if (Math.hypot(c.cx * CS - fxp, c.cz * CS - fzp) < rr + 0.4) lightCrystal(c); });
      if (W.boss && W.boss.onSlash) {      // a hit from Mega Courtnee counts double (never the last one: the boss ends its own way)
        const hp0 = W.boss.hp; W.boss.onSlash(h, fxp, fzp, rr, strong);
        if (h.mega && W.boss.hp < hp0 && W.boss.hp > 1) { W.boss.hp--; W.bump(1.2); G.toast("Mega hit! Double!"); }
      }
    }
    W.slash = slash;
    const shotGeo = new T.SphereGeometry(0.3, 8, 6), shotMat = new T.MeshBasicMaterial({ color: 0x15151f }), shotMat2 = new T.MeshBasicMaterial({ color: 0x6fd0ff });
    function shoot(x, y, z, vx, vz, o) {
      let m; o = o || {};
      if (o.prop) { m = G3.prop(o.prop, o.scale || 1); } else m = new T.Mesh(shotGeo, o.friend ? shotMat2 : shotMat);
      m.position.set(x, y, z); scene.add(m); const s = Object.assign({ x: x, y: y, z: z, vx: vx, vz: vz, m: m, t: o.life || 4, friend: false }, o); W.shots.push(s); return s;
    }
    W.shoot = shoot;

    function useTool(h, c) {
      const tool = h.tools[h.ti], cx = cellOf(h.x), cz = cellOf(h.z);
      if (h.i === 0) {
        if (tool === "poke") { if (h.cd <= 0) { h.cd = 0.4; slash(h, true); } return; }
        if (tool === "shield") { if (h.cd <= 0) { h.shield = 5; h.cd = 7; R.sfx("draw"); } return; }
        if (tool === "bow") { if (h.cd <= 0) { h.cd = 0.45; R.sfx("shoot"); const s = shoot(h.x, h.y + 1, h.z, Math.sin(h.face) * 16, Math.cos(h.face) * 16, { prop: "arrow", friend: true, by: 0, life: 1.2, arrow: true }); s.m.rotation.y = h.face + Math.PI; h.act = 0.25; } return; }
        if (h.cd > 0) return;
        if (drawThing(tool, cx, cz, h.dir, Math.round(h.y * 2) / 2)) { h.cd = 0.5; h.act = 0.4; R.sfx("draw"); fx(h.x + h.dir[0] * CS, h.y + 0.5, h.z + h.dir[1] * CS, penCol, 6); } else if (c.pb) R.sfx("bad");
      } else {
        if (tool === "knight" || tool === "pot") { if (h.cd <= 0) { h.cd = 0.4; slash(h, true); } }
        else if (tool === "fur") { const o = hs[0]; if (!top && h.cd <= 0 && o.out <= 0 && Math.hypot(o.x - h.x, o.z - h.z) < 2.4 && Math.abs(o.y - h.y) < 1) { h.cd = 1; o.vy = 12.5; o.toss = 0.9; o.kx = Math.sin(h.face) * 7.5; o.kz = Math.cos(h.face) * 7.5; o.on = false; R.sfx("spring"); G.toast("Whee!"); } }
        else if (tool === "robot") { panels.forEach(function (p) { if (!p.used && Math.hypot(p.cx * CS - h.x, p.cz * CS - h.z) < 3) { p.used = true; openGates(p.opens); fx(p.cx * CS, h.y + 1.2, p.cz * CS, 0x6dff7a, 8); } }); }
        else if (tool === "boomerang") { if (h.cd <= 0) { h.cd = 1.2; R.sfx("slash"); shoot(h.x, h.y + 0.9, h.z, Math.sin(h.face) * 14, Math.cos(h.face) * 14, { prop: "boomerang", friend: true, by: 1, life: 1.3, boom: true, ox: h }); } }
        else if (tool === "bombs") { if (h.cd <= 0) { h.cd = 1.5; const m = G3.prop("bomb"); m.position.set(h.x + Math.sin(h.face) * 1.2, h.y, h.z + Math.cos(h.face) * 1.2); scene.add(m); W.bombs.push({ m: m, t: 1.6 }); R.sfx("move"); } }
      }
    }
    W.bombs = [];
    function explode(x, y, z) {
      R.sfx("boom"); fx(x, y + 0.6, z, 0xffb03a, 14);
      walls.forEach(w => { if (!w.gone && !w.chest && Math.hypot(w.cx * CS - x, w.cz * CS - z) < 3.4) removeWall(w); });
      W.foes.forEach(f => { if (!f.dead && Math.hypot(f.x - x, f.z - z) < 3.4) killFoe(f, 1); });
      crystals.forEach(c => { if (Math.hypot(c.cx * CS - x, c.cz * CS - z) < 3.4) lightCrystal(c); });
      if (W.boss && W.boss.onBoom) W.boss.onBoom(x, z);
    }

    function blockedAt(h, x, z) {
      const r = h.small ? 0.28 : h.r;
      for (let a = 0; a < 4; a++) { const px = x + (a & 1 ? r : -r), pz = z + (a & 2 ? r : -r); if (ground(px, pz, h) > h.y + 0.36) return [cellOf(px), cellOf(pz)]; }
      return null;
    }
    function tryPush(h, c, dx, dz) {
      const o = ov[key(c[0], c[1])]; if (!o || o.kind !== "block" || o.b.slide > 0) return;
      if (h.i !== 1 || (h.tools[h.ti] !== "fur" && !h.mega)) { if (G.human(h.i) && h.push > 0.5 && !h.told) { h.told = 1; G.hint(top ? "That block is heavy. Uncle Courtnee's fur suit can push it." : "Too heavy! Uncle Courtnee can push it in his fur suit.", "pow-fur", 4); } return; }
      if (Math.abs(baseAt(c[0], c[1]) - h.y) > 0.3 || h.push < 0.22) return;
      pushBlock(o.b, dx, dz);
    }
    function pushBlock(b, dx, dz) {
      const nx = b.cx + dx, nz = b.cz + dz, hh = baseAt(b.cx, b.cz), nh = baseAt(nx, nz); if (!inb(nx, nz) || ov[key(nx, nz)]) return false;
      if (hs.some(q => cellOf(q.x) === nx && cellOf(q.z) === nz && Math.abs(q.y - hh) < 1.5)) return false;
      if (nh > hh + 0.1) return false;
      delete ov[key(b.cx, b.cz)]; b.fx = b.cx * CS; b.fz = b.cz * CS; b.cx = nx; b.cz = nz; b.slide = 0.25; R.sfx("move");
      if (nh < hh - 0.1) { b.sink = nh === VOID ? hh - 1.8 : nh; if (nh === VOID) base[key(nx, nz)] = hh; else solid(nx, nz, 1.8, "block", { b: b }); b.goal = null; }
      else { solid(nx, nz, 1.8, "block", { b: b }); }
      return true;
    }

    /* ----- one hero's frame ----- */
    function stepHero(h, dt) {
      const c = G.ctl(h.i), other = hs[1 - h.i], H = h.H;
      if (h.out > 0) {
        h.out -= dt; if (h.i === 1) megaRing.visible = false;
        if (h.out <= 0) { h.hp = h.max; if (other.out <= 0 && other.on) { const p = freeNear(other, h); redraw(h, p[0], p[1], p[2]); } else redraw(h, h.sx, h.sy, h.sz); }
        return;
      }
      h.inv -= dt; h.cd -= dt; h.act -= dt; h.shield -= dt; h.five -= dt; h.toss -= dt;
      let mx = c.x, mz = c.y; if (W.done || W.freeze) mx = mz = 0;
      // a player's stick is read the way the camera looks: up on the stick is always away from the camera
      if (camYaw && G.human(h.i)) { const cs = Math.cos(camYaw), sn = Math.sin(camYaw), x0 = mx; mx = x0 * cs + mz * sn; mz = -x0 * sn + mz * cs; }
      const mag = Math.hypot(mx, mz), sp = (h.small ? 5 : top ? 6.2 : 6.6) * (h.act > 0 && top ? 0.4 : 1) * (h.mega ? 1.12 : 1);
      if (mag > 0.15) { h.face = Math.atan2(mx, mz); h.dir = Math.abs(mx) > Math.abs(mz) ? [Math.sign(mx), 0] : [0, Math.sign(mz)]; }
      // speed builds up and eases off quickly instead of snapping (a little slower to change in the air)
      { const wx = mx * sp, wz = mz * sp, ex = wx - h.mvx, ez = wz - h.mvz, e = Math.hypot(ex, ez), rate = (h.on ? (mag > 0.15 ? 62 : 80) : 30) * dt;
        if (e <= rate || !G.human(h.i)) { h.mvx = wx; h.mvz = wz; } else { h.mvx += ex / e * rate; h.mvz += ez / e * rate; } }
      let vx = h.mvx + h.kx, vz = h.mvz + h.kz; const damp = h.toss > 0 ? 0.6 : 6; h.kx -= h.kx * Math.min(1, dt * damp); h.kz -= h.kz * Math.min(1, dt * damp);
      let pushing = false;
      if (vx) { const nx = h.x + vx * dt, b = blockedAt(h, nx, h.z); if (!b) h.x = nx; else { h.mvx = 0; if (h.mega && megaBash(h, b)) { } else if (Math.abs(mx) > 0.5) { pushing = true; tryPush(h, b, Math.sign(mx), 0); } } }
      if (vz) { const nz = h.z + vz * dt, b = blockedAt(h, h.x, nz); if (!b) h.z = nz; else { h.mvz = 0; if (h.mega && megaBash(h, b)) { } else if (Math.abs(mz) > 0.5) { pushing = true; tryPush(h, b, 0, Math.sign(mz)); } } }
      h.push = pushing ? h.push + dt : 0;
      // floor under the feet
      const r = h.small ? 0.28 : h.r; let fl = VOID, flo = null;
      for (let a = 0; a < 4; a++) { const px = h.x + (a & 1 ? r : -r), pz = h.z + (a & 2 ? r : -r), g = ground(px, pz, h); if (g <= h.y + 0.36 && g > fl) { fl = g; flo = ov[key(cellOf(px), cellOf(pz))]; } }
      const tool = h.tools[h.ti];
      if (h.on && fl < h.y - 0.4) { h.on = false; h.coy = 0.12; }       // just walked off an edge: a jump still counts for a moment
      h.coy -= dt; h.jbuf -= dt; h.jt += dt; h.sq -= h.sq * Math.min(1, dt * 9);
      if (!top && c.pa && !W.done) h.jbuf = 0.15;       // pressed a little early: the jump happens on landing
      if (!h.on) {
        let g = 25; if (h.i === 1 && tool === "hunter" && c.b && h.fuel > 0) { h.fuel -= dt / 2.6; h.vy = Math.max(h.vy, 1.2); g = 0; if (Math.random() < 0.4) fx(h.x, h.y + 0.6, h.z, 0xffb03a, 1); }
        h.air += dt;
        if (h.coy > 0 && h.jbuf > 0 && !W.done && h.vy <= 0) { h.vy = h.small ? 6.5 : 9; h.coy = h.jbuf = 0; h.jt = 0; h.jumping = true; h.sq = -1; R.sfx("jump"); }
        // letting go of the button early makes a smaller hop (still enough for one step up)
        if (h.jumping && G.human(h.i) && !c.a && h.jt > 0.12 && h.vy > 3 && h.toss <= 0) { h.vy *= 0.55; h.jumping = false; }
        if (h.vy <= 0) h.jumping = false;
        h.vy -= g * dt; h.y += h.vy * dt;
        if (h.y <= fl && h.vy <= 0) {
          const hard = h.vy; h.y = fl; h.vy = 0; h.on = true; h.toss = 0;
          if (flo && flo.kind === "spring") { h.vy = 15.5; h.on = false; h.jumping = false; R.sfx("spring"); }
          else if (h.air > 0.18 && fl > VOID) { h.sq = Math.min(1, -hard / 12); if (h.mega) megaStomp(h, fl); else dust(h.x, fl, h.z, hard < -9 ? 8 : 5, 2); }
          h.air = 0;
        }
      } else {
        h.y = fl; h.fuel = 1; h.air = 0;
        if (flo && flo.kind === "spring") { h.vy = 15.5; h.on = false; h.jumping = false; R.sfx("spring"); }
        else if (!top && h.jbuf > 0 && !W.done) { h.vy = h.small ? 6.5 : 9; h.on = false; h.coy = h.jbuf = 0; h.jt = 0; h.jumping = true; h.sq = -1; R.sfx("jump"); dust(h.x, fl, h.z, 3); }
        if (!flo && h.on) { h.sx = h.x; h.sy = h.y; h.sz = h.z; }
      }
      if (h.y < (cfg.fallY != null ? cfg.fallY : -5)) {
        if (cfg.liquid) fx(h.x, -0.5, h.z, cfg.liquid, 10);
        h.hp = Math.max(1, h.hp); h.out = 0.9; H.root.visible = false; G.fell(h.i); return;
      }
      if (!W.done && !W.freeze) {
        if (top && c.pa && h.cd <= 0) { h.cd = 0.38; slash(h, false); }
        if (c.pc) { let n = (h.ti + 1) % h.tools.length; setTool(h, h.tools[n]); }
        if (c.pb || (c.b && h.i === 0 && h.tools[h.ti] === "bridge" && h.cd <= 0 && mag > 0.3 && false)) useTool(h, c);
        if (c.pb && h.i === 1 && tool === "hunter" && h.on) { h.vy = 7; h.on = false; R.sfx("jump"); }
        if (c.pt) h.five = 1.2;
      }
      // touching things
      for (let i = picks.length - 1; i >= 0; i--) {
        const p = picks[i]; if (Math.abs(p.x - h.x) < 1.1 && Math.abs(p.z - h.z) < 1.1 && Math.abs(p.y - h.y - 0.6) < 1.8) take(p, i, h);
      }
      const kc = key(cellOf(h.x), cellOf(h.z));
      levers.forEach(l => { if (!l.used && Math.hypot(l.cx * CS - h.x, l.cz * CS - h.z) < 1.9 && Math.abs(baseAt(l.cx, l.cz) - h.y) < 1) { l.used = true; l.m.rotation.y = Math.PI; openGates("M"); } });
      gates.forEach(g => { if (g.door && !g.open && keysHeld > 0 && Math.hypot(g.cx * CS - h.x, g.cz * CS - h.z) < 2.6) { keysHeld--; g.open = true; delete ov[key(g.cx, g.cz)]; R.sfx("open"); } });
      walls.forEach(w => { if (w.chest && !w.open && Math.hypot(w.cx * CS - h.x, w.cz * CS - h.z) < 2.4) { w.open = true; w.m.rotation.x = -0.25; R.sfx("gold"); const it = chestList.shift(); if (it) { if (it[0] === "ink") { G.ink(h.i, 5); G.toast("Five ink drops!"); } else { W.give(it[0], it[1]); G.hint(it[2], SUITS[it[1]] ? SUITS[it[1]][0] : DRAWS[it[1]][0], 6); } } else { G.ink(h.i, 3); } } });
      npcs.forEach(n => { if (W.t > n.said && Math.hypot(n.cx * CS - h.x, n.cz * CS - h.z) < 3.4 && G.human(h.i)) { n.said = W.t + 14; G.hint(n.text, n.face, 7); } });
      hints.forEach(q => { if (!q.seen && Math.abs(q.cx * CS - h.x) < CS * 1.2 && Math.abs(q.cz * CS - h.z) < CS * 1.2 && G.human(h.i)) { q.seen = true; const t = (cfg.hints || [])[q.n]; if (t) G.hint(t[0], t[1], 8); } });
      // looks
      H.root.position.set(h.x, h.y, h.z);
      let d = h.face - H.root.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; H.root.rotation.y += d * (1 - Math.exp(-dt * 13));
      const spd = Math.hypot(h.mvx, h.mvz);
      H.play(W.done ? "Cheer" : !h.on ? (h.air > 0.7 && h.vy < -6 ? "Fall" : "Jump") : spd > 3.4 ? "Run" : spd > 0.5 ? "Walk" : "Idle", !h.on ? 0.08 : 0.16);
      // a little squash on landing and stretch on take-off; dust from running feet
      // Mega Courtnee: half a second to grow (with a little overshoot) or shrink
      { const tg = h.mega ? 1 : 0; if (h.mg !== tg) h.mg = R.reduced ? tg : tg > h.mg ? Math.min(1, h.mg + dt / 0.55) : Math.max(0, h.mg - dt / 0.4); }
      const mgk = h.mg <= 0 ? 0 : h.mg >= 1 ? 1 : (h.mega ? 1 + 2.4 * Math.pow(h.mg - 1, 3) + 1.4 * Math.pow(h.mg - 1, 2) : h.mg), msc = 1 + mgk; h.msc = msc;
      { const b = (h.small ? 0.55 : 1) * msc, q = R.reduced ? 0 : R.clamp(h.sq, -1, 1); H.root.scale.set(b * (1 + q * 0.12), b * (1 - q * 0.16), b * (1 + q * 0.12)); }
      if (h.on && spd > 4.5) { h.stepT -= dt; if (h.stepT <= 0) { if (h.mega) { h.stepT = 0.3; dust(h.x - Math.sin(h.face) * 0.5, h.y, h.z - Math.cos(h.face) * 0.5, 4, 1.6); W.bump(0.28); R.sfx("thud"); } else { h.stepT = 0.2; dust(h.x - Math.sin(h.face) * 0.3, h.y, h.z - Math.cos(h.face) * 0.3, 1, 0.5); } } }
      if (h.i === 1) { megaRing.visible = h.mg > 0 && fl > VOID; if (megaRing.visible) { megaRing.position.set(h.x, fl + 0.05, h.z); megaRing.scale.setScalar(h.mg * (1.15 + Math.sin(W.t * 6) * 0.08)); } }
      H.root.visible = R.reduced || h.inv <= 0 || Math.floor(h.inv * 12) % 2 === 0;
      H.update(dt);
      if (h.staff) { h.staff.rotation.x = h.act > 0 ? -1.2 : 0; }
      if (h.sword) { h.sword.rotation.x = h.act > 0 ? 1.5 : 0.25; }
      h.sh.position.set(h.x, Math.max(fl, -50) + 0.04, h.z); h.sh.visible = fl > VOID; { const k = R.clamp(1 - (h.y - fl) * 0.11, 0.45, 1) * (h.small ? 0.6 : 1) * 1.25 * msc; h.sh.scale.setScalar(k); }
    }
    function take(p, i, h) {
      scene.remove(p.s); picks.splice(i, 1); sparkle(p.x, p.y + 0.3, p.z, { i: 0x58b8ff, g: 0xffd23a, h: 0xff6a8a, p: 0xfff4d6, k: 0xffd23a }[p.type] || 0xffffff, p.type === "g" || p.type === "p" ? 12 : 7);
      if (p.type === "i") G.ink(h.i, 1); else if (p.type === "g") { G.ink(h.i, 5); G.toast("Gold ink! +5"); } else if (p.type === "h") { hs.forEach(q => q.hp = Math.min(q.max, q.hp + 1)); R.sfx("key"); }
      else if (p.type === "p") G.page(); else if (p.type === "k") { keysHeld++; R.sfx("key"); G.toast("A key!"); }
    }

    /* ----- the computer partner ----- */
    function aiGo(h, a, tx, tz, stopAt) {
      const dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz); if (d < (stopAt || 0.4)) return true;
      const ux = dx / d, uz = dz / d, ax = h.x + ux * 1.0, az = h.z + uz * 1.0, g = ground(ax, az, h);
      if (g < h.y - 2.6 && h.on) { h.stuck += 0.03; return false; }     // do not walk off a cliff
      a.x = ux; a.y = uz;
      if (!top && h.on && g > h.y + 0.36 && g <= h.y + 1.3) a.pa = 1;
      return false;
    }
    function aiPoof(h, x, y, z) { redraw(h, x, y, z); h.on = false; }
    W.escape = function (h, fx0, fz0) {      // a cornered computer partner pops out somewhere safer
      let best = null, bd = -1;
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { if (baseAt(x, z) === VOID || ov[key(x, z)] || Math.abs(baseAt(x, z) - h.y) > 0.6) continue; const d = Math.hypot(x * CS - fx0, z * CS - fz0), e = Math.min(x, z, NX - 1 - x, NZ - 1 - z); const sc = Math.min(d, 9) + Math.min(e, 2) * 2 + Math.random(); if (sc > bd) { bd = sc; best = [x, z]; } }
      if (best) aiPoof(h, best[0] * CS, baseAt(best[0], best[1]), best[1] * CS);
    };
    function near(o, cx, cz, d) { return Math.hypot(cx * CS - o.x, cz * CS - o.z) < d; }
    function stepAI(h, dt) {      // the computer partner never walks off an edge
      stepAI0(h, dt); const a = G.ai[h.i];
      if (h.on && a.x && ground(h.x + Math.sign(a.x) * 1.1, h.z, h) < h.y - 2.6) a.x = 0;
      if (h.on && a.y && ground(h.x, h.z + Math.sign(a.y) * 1.1, h) < h.y - 2.6) a.y = 0;
    }
    function stepAI0(h, dt) {
      const a = G.resetAI(h.i), o = hs[1 - h.i]; if (h.out > 0 || W.done) return;
      h.aiT = (h.aiT || 0) - dt;
      if (W.boss && W.boss.ai && W.boss.ai(h, a, o, dt, aiGo)) return;
      // pick a job
      if (!h.job && h.aiT <= 0) {
        h.aiT = 0.3;
        if (h.i === 1) {
          const bl = blocks.find(b => b.goal && !b.goal.s.down && !b.slide && (near(o, b.cx, b.cz, 9) || near(o, b.goal.s.cx, b.goal.s.cz, 7)));
          const iw = walls.find(w => !w.gone && !w.bush && !w.chest && !w.crack && near(o, w.cx, w.cz, 6.5));
          const pn = panels.find(p => !p.used && gates.some(g => g.ch === p.opens && !g.open && near(o, g.cx, g.cz, 8)));
          const lv = levers.find(l => !l.used && gates.some(g => g.ch === "M" && !g.open && near(o, g.cx, g.cz, 8)));
          const ck = top ? walls.find(w => !w.gone && w.crack && near(o, w.cx, w.cz, 6) && h.tools.indexOf("bombs") >= 0) : null;
          if (bl) h.job = { type: "push", b: bl, t: 0 }; else if (iw) h.job = { type: "cut", w: iw, t: 0 }; else if (pn) h.job = { type: "hack", p: pn, t: 0 }; else if (lv) h.job = { type: "lever", l: lv, t: 0 }; else if (ck) h.job = { type: "bomb", w: ck, t: 0 };
        } else {
          const mk = marks.find(m => near(o, m.cx, m.cz, 7.5) && !drawn[m.type].some(d => d.until > W.t + 3 && d.mark === m) && (m.type !== "bridge" || o.y > baseAt(m.cx, m.cz) - 1));
          if (mk) h.job = { type: "draw", m: mk, t: 0 };
        }
        if (!h.job && crystals.length) {      // the other hero lit one crystal: light the other one
          const lit = crystals.find(c => c.lit > 0 && c.lit < 1e8), un = crystals.find(c => c.lit <= 0);
          if (lit && un && near(o, lit.cx, lit.cz, 12)) h.job = { type: "crystal", c: un, t: 0 };
        }
        if (!h.job) {
          const sw = switches.find(s => !s.down && !s.latched && switches.some(q => q !== s && q.ch === s.ch && q.down && near(o, q.cx, q.cz, 2)) && !blocks.some(b => b.goal && b.goal.s === s));
          if (sw) h.job = { type: "stand", s: sw, t: 0 };
        }
      }
      const j = h.job;
      if (j) {
        j.t += dt; let tx, tz, ty;
        if (j.type === "push") {
          const b = j.b, gl = b.goal; if (!gl || gl.s.down) { h.job = null; return; }
          setTool(h, "fur"); tx = (b.cx - gl.sx) * CS; tz = (b.cz - gl.sz) * CS; ty = baseAt(b.cx, b.cz);
          if (b.slide > 0) return;
          if (Math.hypot(tx - h.x, tz - h.z) > 0.5 || Math.abs(h.y - ty) > 0.5) { if (j.t > 1.5 || Math.abs(h.y - ty) > 0.5) { aiPoof(h, tx, ty, tz); } else aiGo(h, a, tx, tz, 0.3); return; }
          h.face = Math.atan2(gl.sx, gl.sz); if (pushBlock(b, gl.sx, gl.sz)) { h.x += gl.sx * CS; h.z += gl.sz * CS; j.t = 1.2; } else if (j.t > 4) h.job = null;
          return;
        }
        if (j.type === "cut" || j.type === "bomb") {
          const w = j.w; if (w.gone) { h.job = null; return; }
          setTool(h, j.type === "cut" ? (h.tools.indexOf("knight") >= 0 ? "knight" : "pot") : "bombs");
          const d = Math.hypot(w.cx * CS - h.x, w.cz * CS - h.z);
          if (d > 2.6 || Math.abs(h.y - baseAt(w.cx, w.cz)) > 1) { if (j.t > 1.6) { const p = freeNear({ x: o.x, y: o.y, z: o.z }, h); const dx = w.cx * CS - o.x, dz = w.cz * CS - o.z, dd = Math.hypot(dx, dz) || 1; aiPoof(h, w.cx * CS - dx / dd * 2.1, o.y, w.cz * CS - dz / dd * 2.1); j.t = 0.8; } else aiGo(h, a, w.cx * CS, w.cz * CS, 2.2); return; }
          h.face = Math.atan2(w.cx * CS - h.x, w.cz * CS - h.z); if (h.cd <= 0) { a.pb = 1; a.b = 1; if (j.type === "bomb") { j.w = { gone: true }; h.job = null; } }
          return;
        }
        if (j.type === "hack" || j.type === "lever") {
          const q = j.p || j.l; if (q.used) { h.job = null; return; }
          setTool(h, j.type === "hack" ? "robot" : "hunter");
          if (j.t > 0.8) { let sx = q.cx, sz = q.cz; if (j.type === "hack") for (const d of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (baseAt(q.cx + d[0], q.cz + d[1]) === baseAt(q.cx, q.cz) && !(ov[key(q.cx + d[0], q.cz + d[1])] && ov[key(q.cx + d[0], q.cz + d[1])].kind !== "vent")) { sx = q.cx + d[0]; sz = q.cz + d[1]; break; }
            aiPoof(h, sx * CS, baseAt(sx, sz), sz * CS); h.on = true; if (j.type === "hack") { a.pb = 1; } j.t = 0.3; if (j.n++ > 3) h.job = null; }
          j.n = j.n || 0; return;
        }
        if (j.type === "crystal") {
          const c = j.c; if (c.lit > 0 || j.t > 3) { h.job = null; return; }
          const far = h.i === 1 ? (h.tools.indexOf("boomerang") >= 0 ? "boomerang" : "") : (h.tools.indexOf("bow") >= 0 ? "bow" : "");
          if (!j.spot) {
            const b0 = baseAt(c.cx, c.cz);
            for (const d of [[0, 1], [1, 0], [-1, 0], [0, -1]]) for (let n = 1; n <= (far === "bow" ? 8 : far ? 3 : 1) && !j.spot; n++) {
              const x = c.cx + d[0] * n, z = c.cz + d[1] * n, g = groundC(x, z);
              if (far !== "boomerang" && g > b0 + 0.9) break;        // an arrow or a swing cannot pass a wall or a rock
              if (far === "boomerang" && n < 2) continue;
              if (baseAt(x, z) === b0 && !ov[key(x, z)]) j.spot = [x, z, d];
            }
            if (!j.spot) { h.job = null; return; }
            aiPoof(h, j.spot[0] * CS, b0, j.spot[1] * CS); h.on = true; j.t = 0;
          }
          h.face = Math.atan2(-j.spot[2][0], -j.spot[2][1]); h.dir = [-j.spot[2][0], -j.spot[2][1]]; if (far) setTool(h, far);
          if (j.t > 0.3 && h.cd <= 0) { if (far) a.pb = 1; else if (top) a.pa = 1; else a.pb = 1; }
          return;
        }
        if (j.type === "stand") {
          const s = j.s; if (s.latched || j.t > 12) { h.job = null; return; }
          if (aiGo(h, a, s.cx * CS, s.cz * CS, 0.3) === false && j.t > 2 && !near(h, s.cx, s.cz, 1)) aiPoof(h, s.cx * CS, baseAt(s.cx, s.cz), s.cz * CS);
          return;
        }
        if (j.type === "draw") {
          const m = j.m, sx = m.type === "bridge" ? m.cx : m.cx - m.dir[0], sz = m.type === "bridge" ? m.cz : m.cz - m.dir[1];
          if (drawn[m.type].some(d => d.until > W.t + 3 && d.mark === m) || j.t > 6) { h.job = null; return; }
          setTool(h, m.type); tx = sx * CS; tz = sz * CS; ty = baseAt(sx, sz);
          if (Math.hypot(tx - h.x, tz - h.z) > 0.6 || Math.abs(h.y - ty) > 0.5) { if (j.t > 1.4 || Math.abs(h.y - ty) > 0.5) aiPoof(h, tx, ty, tz); else aiGo(h, a, tx, tz, 0.4); return; }
          h.dir = m.type === "bridge" ? m.dir : m.dir; h.face = Math.atan2(m.dir[0], m.dir[1]);
          if (h.cd <= 0 && h.on) { const cx = cellOf(h.x), cz = cellOf(h.z); if (drawThing(m.type, cx, cz, m.dir, Math.round(h.y * 2) / 2)) { drawn[m.type].forEach(d => d.mark = m); h.cd = 0.5; h.act = 0.4; R.sfx("draw"); } else { j.t += 1; } }
          return;
        }
      }
      // defend
      if (h.i === 1) {
        const f = W.foes.find(q => !q.dead && Math.hypot(q.x - h.x, q.z - h.z) < 5 && Math.abs(q.y - h.y) < 2), sh = W.shots.find(s => !s.friend && Math.hypot(s.x - h.x, s.z - h.z) < 3.4);
        if ((f || sh) && !(ov[key(cellOf(h.x), cellOf(h.z))])) { setTool(h, h.tools.indexOf("knight") >= 0 ? "knight" : "pot"); const q = f || sh; h.face = Math.atan2(q.x - h.x, q.z - h.z); if (f && Math.hypot(f.x - h.x, f.z - h.z) > 2.2) aiGo(h, a, f.x, f.z, 2); if (h.cd <= 0 && Math.hypot(q.x - h.x, q.z - h.z) < 3) { a.pb = 1; } return; }
      } else {
        const sh = W.shots.find(s => !s.friend && (Math.hypot(s.x - h.x, s.z - h.z) < 6 || Math.hypot(s.x - o.x, s.z - o.z) < 5));
        if (sh && h.tools.indexOf("shield") >= 0 && h.cd <= 0 && Math.hypot(o.x - h.x, o.z - h.z) < 5) { setTool(h, "shield"); a.pb = 1; }
        if (top) { const f = W.foes.find(q => !q.dead && Math.hypot(q.x - h.x, q.z - h.z) < 2.6 && q.kind !== "spit"); if (f && h.cd <= 0) { h.face = Math.atan2(f.x - h.x, f.z - h.z); a.pa = 1; } }
      }
      // follow
      const d = Math.hypot(o.x - h.x, o.z - h.z), dy = Math.abs(o.y - h.y);
      if (d > 2.6) { const px = h.x, pz = h.z; aiGo(h, a, o.x, o.z, 2.2); h._px = px; h._pz = pz; }
      const moved = Math.hypot(h.x - (h._lx || 0), h.z - (h._lz || 0)); h._lx = h.x; h._lz = h.z;
      if (d > 3.2 && moved < 0.01) h.stuck += dt; else h.stuck = Math.max(0, h.stuck - dt * 2);
      if (d > 15 || (dy > 2.2 && d < 9)) h.far += dt; else h.far = 0;
      const inVent = ov[key(cellOf(h.x), cellOf(h.z))] && ov[key(cellOf(h.x), cellOf(h.z))].kind === "vent";
      if ((h.stuck > 1.4 || h.far > 1.6 || d > 24) && o.on && o.out <= 0 && !inVent) { const oc = ov[key(cellOf(o.x), cellOf(o.z))]; if (!oc || oc.kind !== "vent") { if (h.small) setTool(h, h.tools[0]); const p = freeNear(o, h); aiPoof(h, p[0], p[1], p[2]); } }
      if (h.i === 1 && h.small && !inVent && !h.job && d < 6) setTool(h, h.tools[0]);
      if (o.five > 0 && d < 2.6) a.pt = 1;
    }

    /* ----- enemies and shots ----- */
    function stepFoes(dt) {
      for (let i = W.foes.length - 1; i >= 0; i--) {
        const f = W.foes[i]; if (f.dead) { W.foes.splice(i, 1); continue; }
        f.t += dt; f.cd -= dt; f.stun -= dt;
        let tgt = null, td = 1e9; hs.forEach(h => { if (h.out > 0) return; const d = Math.hypot(h.x - f.x, h.z - f.z); if (d < td) { td = d; tgt = h; } });
        let by = 0;
        if (f.stun <= 0 && !W.freeze && W.t > 3.5) {      // enemies give the players a moment to look around first
          if (f.kind === "walk" || f.kind === "troop") {
            const want = f.kind === "troop" ? (td > 9 ? 1 : td < 5 ? -1 : 0) : (td < 9 ? 1 : 0);
            if (tgt && want) { const ux = (tgt.x - f.x) / td * want, uz = (tgt.z - f.z) / td * want, sp = f.kind === "troop" ? 2.6 : 2.3, nx = f.x + ux * sp * dt, nz = f.z + uz * sp * dt; if (Math.abs(ground(nx + ux * 0.5, f.z) - f.y) < 0.3) f.x = nx; if (Math.abs(ground(f.x, nz + uz * 0.5) - f.y) < 0.3) f.z = nz; }
            if (f.kind === "troop" && tgt && f.cd <= 0 && td < 16) { f.cd = 2.2 + Math.random(); shoot(f.x, f.y + 1, f.z, (tgt.x - f.x) / td * 9, (tgt.z - f.z) / td * 9, { owner: f }); R.sfx("shoot"); }
            by = Math.abs(Math.sin(f.t * 8)) * 0.12;
          } else if (f.kind === "bat") {
            if (f.dive > 0 && tgt) { f.dive -= dt; f.x += (tgt.x - f.x) * dt * 2.2; f.z += (tgt.z - f.z) * dt * 2.2; by = 0.7; }
            else { f.x = f.hx + Math.cos(f.t * 1.3) * 2.5; f.z = f.hz + Math.sin(f.t * 1.3) * 2.5; by = 2 + Math.sin(f.t * 3) * 0.3; if (f.cd <= 0 && td < 9) { f.cd = 4.5; f.dive = 1.6; } }
          } else if (f.kind === "spit") {
            if (tgt && f.cd <= 0 && td < 17) { f.cd = cfg.spitRate || 2.8; shoot(f.x, f.y + 1, f.z, (tgt.x - f.x) / td * 8, (tgt.z - f.z) / td * 8, { owner: f }); R.sfx("shoot"); }
            by = Math.abs(Math.sin(f.t * 3)) * 0.08;
          }
        }
        f.s.position.set(f.x, f.y + by, f.z); f.sh.position.set(f.x, f.y + 0.03, f.z);
        hs.forEach(function (h) {
          if (f.dead) return;
          if (h.mega && h.out <= 0) { if (Math.hypot(h.x - f.x, h.z - f.z) < 1.9 && f.y + by > h.y - 1.6 && f.y + by < h.y + 4) { killFoe(f, h.i); W.bump(0.5); } return; }      // Mega Courtnee only has to touch them
          if (h.out > 0 || h.inv > 0) return; const d = Math.hypot(h.x - f.x, h.z - f.z); if (d > 1.15 || Math.abs(h.y - (f.y + by)) > 1.6) return;
          if (!top && h.vy < -1 && h.y > f.y + by + 0.4 && f.kind !== "troop" && f.kind !== "spit") { killFoe(f, h.i); h.vy = 9; return; }
          hurt(h, f.x, f.z);
        });
      }
      for (let i = W.shots.length - 1; i >= 0; i--) {
        const s = W.shots[i]; s.t -= dt; s.x += s.vx * dt; s.z += s.vz * dt; let dead = s.t <= 0;
        if (s.boom) { s.m.rotation.y += dt * 20; if (s.t < 0.65 && s.ox) { const d = Math.hypot(s.ox.x - s.x, s.ox.z - s.z) || 1; s.vx = (s.ox.x - s.x) / d * 15; s.vz = (s.ox.z - s.z) / d * 15; if (d < 1) dead = true; } }
        s.m.position.set(s.x, s.y, s.z);
        if (!s.boom && ground(s.x, s.z) > s.y) dead = true;
        if (s.friend) {
          W.foes.forEach(f => { if (!f.dead && !dead && Math.hypot(f.x - s.x, f.z - s.z) < 1.1) { killFoe(f, s.by); if (!s.boom) dead = true; } });
          crystals.forEach(c => { if (Math.hypot(c.cx * CS - s.x, c.cz * CS - s.z) < 1.3) { lightCrystal(c); if (!s.boom) dead = true; } });
          if (s.boom) { for (let k = picks.length - 1; k >= 0; k--) if (Math.hypot(picks[k].x - s.x, picks[k].z - s.z) < 1.2) take(picks[k], k, hs[1]); levers.forEach(l => { if (!l.used && Math.hypot(l.cx * CS - s.x, l.cz * CS - s.z) < 1.4) { l.used = true; l.m.rotation.y = Math.PI; openGates("M"); } }); }
          if (W.boss && W.boss.onShot && !dead && W.boss.onShot(s)) dead = !s.boom;
        } else {
          hs.forEach(function (h) {
            if (dead || h.out > 0) return; const d = Math.hypot(h.x - s.x, h.z - s.z);
            if (hs[0].shield > 0 && Math.hypot(hs[0].x - s.x, hs[0].z - s.z) < 2.5) { dead = true; fx(s.x, s.y, s.z, penCol, 5); R.sfx("hit"); G.st[0].saves += 0; return; }
            if (d < 0.8 && Math.abs(h.y + 1 - s.y) < 1.4) { hurt(h, s.x - s.vx, s.z - s.vz); dead = true; }
          });
          drawn.box.forEach(b => { if (cellOf(s.x) === b.cx && cellOf(s.z) === b.cz) dead = true; });
        }
        if (dead) { scene.remove(s.m); W.shots.splice(i, 1); }
      }
      for (let i = W.bombs.length - 1; i >= 0; i--) { const b = W.bombs[i]; b.t -= dt; b.m.scale.setScalar(1 + Math.sin(b.t * 20) * 0.1); if (b.t <= 0) { scene.remove(b.m); explode(b.m.position.x, b.m.position.y, b.m.position.z); W.bombs.splice(i, 1); } }
    }

    /* ----- cameras -----
       The camera sits behind and above the spot it watches and can be turned around it (camYaw), pulled in and
       out (the player's zoom, R.cam.zoom) and it never goes inside the ground, a wall or a big prop: when
       something is in the way it first lifts higher, then comes closer. */
    const BASE = top ? { d: 10, pitch: 0.86, fov: 42, lift: 0.8, ahead: 0 } : { d: 9, pitch: 0.6, fov: 48, lift: 1.25, ahead: 1.2 };
    const cams = [new T.PerspectiveCamera(BASE.fov, 1.6, 0.3, 900), new T.PerspectiveCamera(BASE.fov, 1.6, 0.3, 900)];
    const ct = [new T.Vector3(hs[0].x, hs[0].y, hs[0].z), new T.Vector3(hs[1].x, hs[1].y, hs[1].z)]; let split = false;
    let camYaw = 0, yawT = 0; const rigK = [1, 1], rigP = [0, 0], zoomS = [0, 0], megaLift = [0, 0], vT = new T.Vector3();
    // big scenery around the map that the camera must not sink into: [x, z, radius, top]
    const blockers = [];
    if (dressing && dressing.items) dressing.items.forEach(function (q) {
      const src = G3.props[q[0]]; if (!src) return; let bb = src.userData.bb; if (!bb) { const c0 = src.clone(true); c0.position.set(0, 0, 0); c0.updateMatrixWorld(true); bb = src.userData.bb = new T.Box3().setFromObject(c0); }
      const sc = q[5] || 1, r = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 * sc, hgt = bb.max.y * sc;
      if (r > 0.9 && hgt > 1.2 && q[1] > -22 && q[1] < NX * CS + 22 && q[3] > -22 && q[3] < NZ * CS + 22) blockers.push([q[1], q[3], r * 0.85, q[2] + hgt]);
    });
    const floorMin = (cfg.liquid ? (cfg.liquidY != null ? cfg.liquidY : -0.7) : (cfg.under ? (cfg.floorY != null ? cfg.floorY : -6) : -1e9)) + 0.6;
    function solidAt(x, y, z) {
      if (y < floorMin) return true;
      if (ground(x, z) > y - 0.45) return true;
      for (let i = 0; i < blockers.length; i++) { const b = blockers[i]; if (y < b[3] + 0.3 && Math.abs(x - b[0]) < b[2] && Math.abs(z - b[1]) < b[2]) return true; }
      return false;
    }
    // how far along the line from the watched spot (lx, ly, lz) towards the camera place the view is clear (0..1)
    function clearTo(lx, ly, lz, px, py, pz) {
      const N = 16; for (let i = 2; i <= N; i++) { const k = i / N; if (solidAt(lx + (px - lx) * k, ly + (py - ly) * k, lz + (pz - lz) * k)) return Math.max(0.2, (i - 1.5) / N); }
      return 1;
    }
    function aim(cam, v, zoom, dt, snap, idx, who) {
      let mg = 0; for (let j = 0; j < who.length; j++) mg = Math.max(mg, who[j].mg || 0);      // Mega Courtnee is twice as tall: look higher and stand back a little
      zoom *= 1 + mg * (top ? 0.2 : 0.3);
      zoomS[idx] = snap || !zoomS[idx] ? zoom : zoomS[idx] + (zoom - zoomS[idx]) * (1 - Math.exp(-dt * (zoom > zoomS[idx] ? 5 : 2.5)));
      megaLift[idx] = snap ? mg * 0.9 : megaLift[idx] + (mg * 0.9 - megaLift[idx]) * (1 - Math.exp(-dt * 6));
      const d = BASE.d * zoomS[idx], fx0 = -Math.sin(camYaw), fz0 = -Math.cos(camYaw), ah = BASE.ahead * Math.min(1.6, zoomS[idx]);
      const lx = v.x + fx0 * ah, ly = v.y + BASE.lift + megaLift[idx], lz = v.z + fz0 * ah;
      let bestK = 0, bestP = 0;
      for (let n = 0; n < 4; n++) {      // straight back first; lift over what is in the way; come closer as the last choice
        const pit = Math.min(1.35, BASE.pitch + n * 0.24), cp = Math.cos(pit), sp = Math.sin(pit);
        // from each watched hero's chest, so a hero is never hidden behind a ledge or a wall
        const px = lx - fx0 * cp * d, py = ly + sp * d, pz = lz - fz0 * cp * d; let k = 1;
        for (let j = 0; j < who.length; j++) k = Math.min(k, clearTo(who[j].x, who[j].y + 0.9 * (1 + (who[j].mg || 0)), who[j].z, px, py, pz));
        if (k > bestK + 0.001) { bestK = k; bestP = pit - BASE.pitch; } if (k >= 1) break;
      }
      if (snap) { rigK[idx] = bestK; rigP[idx] = bestP; }
      else { rigK[idx] += (bestK - rigK[idx]) * (1 - Math.exp(-dt * (bestK < rigK[idx] ? 14 : 3))); rigP[idx] += (bestP - rigP[idx]) * (1 - Math.exp(-dt * (bestP > rigP[idx] ? 10 : 3))); }
      const pit = BASE.pitch + rigP[idx], cp = Math.cos(pit), sp = Math.sin(pit), dd = d * rigK[idx];
      let sx = 0, sy = 0; if (shake > 0 && !R.reduced) { sx = Math.sin(W.t * 71) * shake * 0.22; sy = Math.cos(W.t * 93) * shake * 0.22; }
      cam.position.set(lx - fx0 * cp * dd + sx, ly + sp * dd + sy, lz - fz0 * cp * dd);
      cam.lookAt(lx + sx, ly + sy, lz);
    }
    function camStep(dt, snap) {
      const a = hs[0], b = hs[1], sep = Math.hypot(a.x - b.x, a.z - b.z), mode = R.S.opts.screen;
      // the player turns and zooms the view
      const ci = R.cam ? R.cam.take(dt) : { yaw: 0 };
      if (ci.centre) { yawT = Math.round(camYaw / (Math.PI * 2)) * Math.PI * 2; G.toast("Camera centred"); }
      yawT += ci.yaw; camYaw += (yawT - camYaw) * (snap ? 1 : 1 - Math.exp(-dt * 16)); W.yaw = camYaw;
      shake = Math.max(0, shake - dt * 3);
      if (G.two() && !cfg.oneCam) { if (mode === "split") split = true; else if (mode === "shared") split = false; else if (sep > 19) split = true; else if (sep < 13) split = false; } else split = false;
      G.split(split);
      const user = R.cam ? R.cam.zoom : 1, narrow = ((G.fw / G.fh) < 1.5 ? 1.18 : 1) * user;
      const kf = snap ? 1 : 1 - Math.exp(-dt * 9), ky = snap ? 1 : 1 - Math.exp(-dt * 5);
      const follow = function (v, x, y, z) { v.x += (x - v.x) * kf; v.z += (z - v.z) * kf; v.y += (y - v.y) * ky; };
      if (split) { for (let i = 0; i < 2; i++) { follow(ct[i], hs[i].x, hs[i].on ? hs[i].y : Math.min(ct[i].y, hs[i].y + 1.5), hs[i].z); aim(cams[i], ct[i], 1.3 * user, dt, snap, i, [hs[i]]); } G3.sunAt(scene, (a.x + b.x) / 2, 0, (a.z + b.z) / 2); return; }
      let tx, ty, tz, zoom = narrow * (cfg.zoom || 1);
      if (G.two() || cfg.oneCam) {      // both heroes in one picture: only as far out as it takes to keep them both in
        // both heroes are always in the picture; in an arena the boss and nearby enemies pull the view their way too
        const hx = (a.x + b.x) / 2, hz = (a.z + b.z) / 2; let x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
        const also = function (x, z) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; };
        if (cfg.oneCam) {      // (only part of the way: seen from behind, far things are in view anyway, and the player can turn and zoom)
          const w = top ? 0.7 : 0.35, B = W.boss; if (B && B.x != null && B.z != null && !(B.hp <= 0)) also(hx + (B.x - hx) * w, hz + (B.z - hz) * w);
          W.foes.forEach(function (f) { if (!f.dead && Math.min(Math.hypot(f.x - a.x, f.z - a.z), Math.hypot(f.x - b.x, f.z - b.z)) < 14) also(hx + (f.x - hx) * w, hz + (f.z - hz) * w); });
        }
        const div = top ? 12 : 10, zh = (sep + 6) / div, za = Math.min((Math.hypot(x1 - x0, z1 - z0) + 6) / div, top ? 1.5 : 1.8);
        tx = hx + ((x0 + x1) / 2 - hx) * 0.6; tz = hz + ((z0 + z1) / 2 - hz) * 0.6; ty = Math.min(a.y, b.y) + Math.abs(a.y - b.y) * 0.5;
        zoom = narrow * R.clamp(Math.max(zh, za), cfg.oneCam ? 1.15 : 1, 2.9);
      } else {
        const h = hs[G.active]; tx = h.x; tz = h.z; ty = h.on || h.out > 0 ? (h.out > 0 ? ct[0].y : h.y) : (h.y < ct[0].y ? h.y : Math.max(ct[0].y, h.y - 1.6));
        // the computer partner stays in the picture too while it is close by
        const o = hs[1 - G.active]; if (o.out <= 0 && sep < 9) { tx += (o.x - h.x) * 0.22; tz += (o.z - h.z) * 0.22; zoom *= 1 + Math.max(0, sep - 3) * 0.035; }
      }
      if (cfg.camFix) { tx = cfg.camFix[0]; tz = cfg.camFix[1]; ty = cfg.camFix[2] || 0; zoom = (cfg.camFix[3] || 1) * narrow; }
      follow(ct[0], tx, ty, tz); aim(cams[0], ct[0], zoom, dt, snap, 0, G.two() || (hs[1].mg > 0 && hs[1].out <= 0 && sep < 9) ? hs : [hs[G.active]]); G3.sunAt(scene, ct[0].x, ct[0].y, ct[0].z);
    }
    W.turnTo = function (y, now) { yawT = y; if (now) camYaw = y; };      // for tests and for levels that want to start looking another way
    camStep(0, true);

    if (cfg.boss && R.bosses[cfg.boss]) W.boss = R.bosses[cfg.boss](W, bossAt ? [bossAt[0] * CS, bossAt[1] * CS] : [NX * CS / 2, 4 * CS]);
    if (cfg.intro) G.hint(cfg.intro[0], cfg.intro[1], 8);
    let waveN = 0, waveT = 2;
    W.hs = hs; W.switches = switches; W.gates = gates; W.picks = picks;

    function update(dt) {
      W.t += dt; if (liquid) liquid.step(dt);
      if (kin) { kin.t -= dt; kin.s.position.y += Math.sin(W.t * 6) * 0.01; if (kin.t <= 0) { scene.remove(kin.s); kin = null; } }
      for (let i = 0; i < 2; i++) { if (!G.human(i)) stepAI(hs[i], dt); stepHero(hs[i], dt); }
      // high five: both ask (or the partner is the computer) while side by side
      const a = hs[0], b = hs[1];
      if ((a.five > 0 && b.five > 0) && Math.hypot(a.x - b.x, a.z - b.z) < 2.8 && a.out <= 0 && b.out <= 0 && (W.fiveCd || 0) < W.t) { W.fiveCd = W.t + 6; a.five = b.five = 0; a.hp = Math.min(a.max, a.hp + 1); b.hp = Math.min(b.max, b.hp + 1); G.five(); fx((a.x + b.x) / 2, a.y + 1.8, (a.z + b.z) / 2, 0xffd23a, 14); if (W.boss && W.boss.onFive) W.boss.onFive(); }
      if (a.out > 0 && b.out > 0 && !W.bothOut) { W.bothOut = true; }
      if (W.bothOut && a.out <= 0 && b.out <= 0) W.bothOut = false;
      stepFoes(dt);
      // switches, gates, blocks, drawn things
      switches.forEach(function (s) {
        const o = ov[key(s.cx, s.cz)], yb = baseAt(s.cx, s.cz);
        const was = s.down; s.down = s.latched || !!(o && (o.kind === "block" || o.kind === "box")) || hs.some(h => h.out <= 0 && cellOf(h.x) === s.cx && cellOf(h.z) === s.cz && Math.abs(h.y - yb) < 0.5);
        if (s.down !== was) { s.on.visible = s.down; s.m.visible = !s.down; if (s.down) R.sfx("tick"); }
      });
      "stuv".split("").forEach(function (ch) {
        const grp = switches.filter(s => s.ch === ch); if (!grp.length) return; const all = grp.every(s => s.down), G2 = ch.toUpperCase(), hold = cfg.hold && cfg.hold.indexOf(ch) >= 0;
        if (all && !hold) { if (!grp[0].latched) { grp.forEach(s => s.latched = true); openGates(G2); } }
        else if (hold) gates.forEach(function (g) { if (g.ch !== G2) return; if (all && !g.open) { g.open = true; delete ov[key(g.cx, g.cz)]; R.sfx("open"); } else if (!all && g.open && !hs.some(h => cellOf(h.x) === g.cx && cellOf(h.z) === g.cz)) { g.open = false; solid(g.cx, g.cz, 3, "gate", { g: g }); } });
      });
      gates.forEach(g => { g.y += ((g.open ? -3.2 : 0) - g.y) * Math.min(1, dt * 6); g.m.position.y = baseAt(g.cx, g.cz) + g.y; g.m.visible = g.y > -3; });
      blocks.forEach(function (b) { if (b.slide > 0) { b.slide -= dt; const k = 1 - Math.max(0, b.slide) / 0.25; b.m.position.x = R.lerp(b.fx, b.cx * CS, k); b.m.position.z = R.lerp(b.fz, b.cz * CS, k); if (b.slide <= 0 && b.sink != null) { b.m.position.y = b.sink; } } });
      crystals.forEach(c => { if (c.lit > 0 && c.lit < 1e8) { c.lit -= dt; if (c.lit <= 0) { c.on.visible = false; c.m.visible = true; } } });
      for (const kind in drawn) for (let i = drawn[kind].length - 1; i >= 0; i--) { const d = drawn[kind][i], left = d.until - W.t; d.m.visible = left > 3 || Math.floor(left * 6) % 2 === 0; if (left <= 0) { scene.remove(d.m); if (ov[d.k] === d.o) delete ov[d.k]; drawn[kind].splice(i, 1); } }
      shieldMesh.visible = a.shield > 0 && a.out <= 0; if (shieldMesh.visible) { shieldMesh.position.set(a.x, a.y + 1, a.z); shieldMesh.scale.setScalar(1 + Math.sin(W.t * 8) * 0.03); }
      if (slashMesh.parent) { slashMesh.userData.t -= dt; if (slashMesh.userData.t <= 0) scene.remove(slashMesh); }
      for (let i = picks.length - 1; i >= 0; i--) { const p = picks[i]; p.s.position.y = p.y + Math.sin(W.t * 3 + p.ph) * 0.15; }
      marks.forEach(m => { m.s.position.y = baseAt(m.cx, m.cz) + 2.6 + Math.sin(W.t * 2) * 0.2; m.s.visible = !drawn[m.type].some(d => d.mark === m || (d.cx === m.cx && d.cz === m.cz)); });
      puffs.step(dt);
      if (helper) { const h = hs[G.two() ? 0 : G.active], tx = h.x - 1.4, tz = h.z + 1.2; helper.position.x += (tx - helper.position.x) * dt * 3; helper.position.z += (tz - helper.position.z) * dt * 3; helper.position.y = h.y + 0.3 + Math.sin(W.t * 4) * 0.2;
        for (let i = picks.length - 1; i >= 0; i--) { const p = picks[i]; if (p.type === "i" && Math.hypot(p.x - helper.position.x, p.z - helper.position.z) < 2.6 && Math.abs(p.y - h.y) < 2.5) take(p, i, h); } }
      if (W.boss) W.boss.update(dt);
      if (cfg.waves && !W.done) {      // a duel: waves of foes
        if (!W.foes.length) { waveT -= dt; if (waveT <= 0) { if (waveN >= cfg.waves.length) { finish(); } else { const wv = cfg.waves[waveN++]; G.toast("Wave " + waveN + " of " + cfg.waves.length); wv.forEach(function (q) { const f = foe(q[0], q[1] * CS, q[2] * CS); fx(f.x, f.y + 1, f.z, 0x15151f, 8); }); waveT = 1.5; } } }
        G.center("Wave <b>" + Math.min(waveN, cfg.waves.length) + "</b> / " + cfg.waves.length);
      }
      if (cfg.chase && !W.done) stepChase(dt);
      if (cfg.timeLimit && !W.done) {
        const left = cfg.timeLimit - W.t; G.center("Time<br><b>" + Math.max(0, Math.ceil(left)) + "</b>");
        if (cfg.rain && picks.length < 14 && Math.random() < dt * 2.5) { const cx = 1 + Math.floor(Math.random() * (NX - 2)), cz = 1 + Math.floor(Math.random() * (NZ - 2)); if (!ov[key(cx, cz)] && baseAt(cx, cz) !== VOID) pick(Math.random() < 0.08 ? "g" : "i", cx, cz); }
        if (left <= 0) finish();
      }
      if (flag && !W.done) { flag.o.rotation.y += dt; const na = a.out <= 0 && near(a, flag.cx, flag.cz, 4.2), nb = b.out <= 0 && near(b, flag.cx, flag.cz, 4.2);
        if (na && nb) finish(); else if ((na || nb) && !G.two()) { const me = na ? a : b, ot = na ? b : a; if (G.human(me.i) && ot.out <= 0) { const p = freeNear(me, ot); aiPoof(ot, p[0], p[1], p[2]); } } else if ((na || nb) && (W.waitT = (W.waitT || 0) + dt) > 1.5) { W.waitT = -6; G.hint("Both heroes have to reach the flag.", "face-both", 3); } }
      for (let i = 0; i < 2; i++) { const h = hs[i], t = h.tools[h.ti], d = i ? SUITS[t] : DRAWS[t]; G.hud(i, { hp: h.hp, max: h.max, tool: d[0], tname: h.mega ? "MEGA COURTNEE: smash!" : d[1], extra: keysHeld ? "🗝" + keysHeld : "" }); }
      camStep(dt);
    }
    function finish() { if (W.done) return; W.done = true; hs.forEach(h => { if (h.out > 0) { h.out = 0; h.H.root.visible = true; } }); G.win(); }
    W.finish = finish;

    /* ----- the eraser chase (level 1-3): a giant eraser rolls up the map behind the heroes ----- */
    let chaser = null;
    function stepChase(dt) {
      const c = cfg.chase;
      if (!chaser) { chaser = { z: (NZ + 2) * CS, m: G3.prop("chase_eraser", c.scale || 1.6), wait: c.wait || 4 }; chaser.m.position.set(c.x * CS, 0, chaser.z); scene.add(chaser.m); }
      if (chaser.wait > 0) { chaser.wait -= dt; G.center("The eraser wakes up in <b>" + Math.ceil(chaser.wait) + "</b>"); return; }
      const lead = Math.min(hs[0].z, hs[1].z), back = Math.max(hs[0].out > 0 ? -1e9 : hs[0].z, hs[1].out > 0 ? -1e9 : hs[1].z);
      let sp = c.speed || 3.2; if (chaser.z - back > 16) sp *= 2.2; if (chaser.z < (c.stop || 4) * CS) sp = 0;
      chaser.z -= sp * dt; chaser.m.position.z = chaser.z; chaser.m.position.y = Math.abs(Math.sin(W.t * 5)) * 0.5; chaser.m.rotation.z = Math.sin(W.t * 5) * 0.06;
      const cz = cellOf(chaser.z - 2.5);
      G.center("Run! The eraser is <b>" + Math.max(0, Math.round(back - chaser.z)) + "</b> steps behind");
      hs.forEach(function (h) { if (h.mega && h.out <= 0 && h.z > chaser.z - 3.4) { chaser.z += 9; chaser.wait = 1.2; W.bump(1.4); R.sfx("stomp"); fx(h.x, h.y + 1.5, h.z + 2, 0xf08ea0, 14); G.toast("Mega Courtnee shoves the eraser back!"); return; }
        if (h.out <= 0 && h.z > chaser.z - 3) { h.hp = 1; h.inv = 0; hurt(h, h.x, h.z + 2, 1); const o = hs[1 - h.i]; if (o.out > 0 || o.z > chaser.z - 4) { chaser.z += 14; chaser.wait = 1.5; G.toast("Rubbed out! Redrawing…"); } } });
    }

    W.megaSet = megaSet;
    // Smash Mode: only in the team levels (not in the versus games, where it would not be fair)
    const smash = cfg.versus ? null : { kind: "grow", active: () => hs[1].mega, toggle: () => megaSet(hs[1], !hs[1].mega) };
    return {
      gl: true, turn: true, W: W, update: update, smash: smash, smashNo: cfg.versus ? "No Mega Courtnee in a versus game: fair is fair!" : "",
      render: function () { G3.render(scene, split ? cams : [cams[0]]); },
      dispose: function () { G3.dispose(scene); G.split(false); G.center(""); }
    };
  };
})();
