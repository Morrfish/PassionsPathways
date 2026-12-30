/* Two 3D ride games.
   "space": the two-seat starfighter. One hero flies, the other aims and shoots; swap seats any time.
   "lane":  a road rushing at you (hover speeder, two-seat kart, the family van). One steers, the other has a job. */
(function () {
  "use strict";
  const R = window.R, T = window.THREE, G = R.G, G3 = R.G3;

  function seatHero(id, parent, x, y, z, s, anim) {
    const H = G3.hero(id); H.root.position.set(x, y, z); H.root.scale.setScalar(s); H.root.rotation.y = Math.PI; H.play(anim || "Sit", 0); parent.add(H.root);
    if (id === "courtnee") H.color({ Shirt: "#6b4426", Pants: "#3a3a44" });
    return H;
  }
  function fxMaker(scene) {      // sparks and smoke: all of them are one draw call (G3.puffs)
    const pf = G3.puffs(scene, 160);
    return {
      add: function (x, y, z, col, n, sp) { const v = sp || 8; for (let i = 0; i < (n || 8); i++) pf.add(x, y, z, col, 1, { sp: v, ball: true, g: 0, life: 0.5, size: 0.3 }); },
      step: function (dt, dz) { pf.step(dt, dz); }
    };
  }

  // the player's zoom for the ride levels (the view itself stays behind the vehicle), eased so it never jumps
  function zoomer() { let z = 0; return function (dt) { if (R.cam) R.cam.take(dt); const want = (R.cam ? R.cam.zoom : 1) * ((G.fw / G.fh) < 1.5 ? 1.12 : 1); z = z ? z + (want - z) * (1 - Math.exp(-dt * 8)) : want; return z; }; }

  /* ======================= the starfighter ======================= */
  R.modes.space = function (cfg) {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1.6, 0.5, 900);
    const sky = G3.sky(scene, cfg.sky || "space", 0x0a0a22); if (sky) { sky.rotation.x = -0.4; sky.rotation.y = 2.2; }
    const dressing = R.dress ? R.dress.space(scene, cfg) : null;
    G3.lights(scene, 0xcfd8ff, 0x403060, 0xfff0e0, { shadow: false, amb: 1.05, key: 2.4, fill: 0xb090ff });
    const ship = new T.Group(), body = G3.prop("fighter_open"); ship.add(body); scene.add(ship);
    const seatH = [seatHero("rick", ship, 0, -0.25, -0.75, 0.62, "Drive"), seatHero("courtnee", ship, 0, -0.2, 0.45, 0.62, "Sit")];
    seatH.forEach(h => { h.root.rotation.y = Math.PI; });
    const fx = fxMaker(scene), cross = G3.sprite("hud-burst", 3); cross.center.set(0.5, 0.5); cross.material = new T.SpriteMaterial({ color: 0x6dff7a, transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(1.5, 1.9, 20), new T.MeshBasicMaterial({ color: 0x6dff7a, transparent: true, opacity: 0.9, depthTest: false, side: T.DoubleSide })); scene.add(ring);
    const dot = new T.Mesh(new T.CircleGeometry(0.3, 10), ring.material); ring.add(dot);
    // stars rushing past
    const SN = 160, sp = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { sp[i * 3] = R.rand(-60, 60); sp[i * 3 + 1] = R.rand(-35, 35); sp[i * 3 + 2] = R.rand(-200, 10); }
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 0.5 })); scene.add(stars);
    const camZ = zoomer();
    let pilot = 0, sx = 0, sy = 0, ax = 0, ay = 0, hull = 6, t = 0, spawnT = 2, fireT = 0, swapT = 0, hitT = 0, done = false, kills = 0;
    const things = [], bolts = [], LEN = cfg.time || 70, speed = 55;
    const boltGeo = new T.BoxGeometry(0.25, 0.25, 5), boltMat = new T.MeshBasicMaterial({ color: 0x6dff7a }), blobGeo = new T.SphereGeometry(0.9, 8, 6), blobMat = new T.MeshBasicMaterial({ color: 0x15151f });
    let boss = null;
    if (cfg.boss) { const s = G3.sprite(cfg.boss[0], 26); s.position.set(0, -12, -85); scene.add(s); boss = { s: s, hp: cfg.boss[1], max: cfg.boss[1], t: 0, x: 0, cd: 2 }; }
    function spawn(kind, x, y) {
      let m; const o = { kind: kind, x: x != null ? x : R.rand(-9, 9), y: y != null ? y : R.rand(-4.5, 5), z: -190, r: 2, t: Math.random() * 6, cd: R.rand(1, 2.5) };
      if (kind === "ship") { m = G3.prop("enemyship", 1.3); m.rotation.y = Math.PI; o.r = 2.6; o.vz = -18; }
      else if (kind === "mine") { m = G3.prop("mine", 1.5); o.r = 2.2; }
      else if (kind === "rock") { m = G3.prop(Math.random() < 0.5 ? "asteroid" : "junk", R.rand(2.2, 3.2)); o.r = 3.2; o.rot = [R.rand(-1, 1), R.rand(-1, 1)]; }
      else if (kind === "blob") { m = new T.Mesh(blobGeo, blobMat); o.r = 1.2; }
      else { m = G3.sprite(kind === "gold" ? "it-gold" : "it-ink", kind === "gold" ? 3 : 2.2); m.center.set(0.5, 0.5); o.r = 2.6; }
      m.position.set(o.x, o.y, o.z); scene.add(m); o.m = m; things.push(o); return o;
    }
    function damage() { if (hitT > 0 || done) return; hull--; hitT = 1.2; R.sfx("hurt"); fx.add(sx, sy, 0, 0xffb03a, 10); if (hull <= 0) { hull = 6; t = Math.max(0, t - 8); G.fell(pilot); G.toast("Redrawn! Keep flying"); things.forEach(o => { if (o.z > -90) o.z = 99; }); } }
    G.hint(cfg.tipText || "One of you FLIES (dodge rocks and mines, fly through ink drops). The other AIMS and holds [A] to shoot. Press [T] to swap seats.", "tm-cockpit", 9);
    function update(dt) {
      t += dt; hitT -= dt; swapT -= dt; fireT -= dt;
      const gun = 1 - pilot, P = G.ctl(pilot), Gn = G.ctl(gun);
      // computer crew
      if (!G.human(pilot)) {
        const a = G.resetAI(pilot); let tx = 0, ty = 0, best = 1e9;
        things.forEach(function (o) { if (o.z < -75 || o.z > 2) return; const pk = o.kind === "ink" || o.kind === "gold"; if (pk) { if (-o.z < best) { best = -o.z; tx = o.x; ty = o.y; } } });
        things.forEach(function (o) { if (o.z < -50 || o.z > 2 || o.kind === "ink" || o.kind === "gold") return; const dx = sx - o.x, dy = sy - o.y; if (Math.abs(dx) < o.r + 2.2 && Math.abs(dy) < o.r + 1.8) { tx = sx + (dx >= 0 ? 6 : -6); if (Math.abs(tx) > 9) tx = sx - Math.sign(tx) * 6; ty = sy + (dy >= 0 ? 2 : -2); } });
        a.x = R.clamp((tx - sx) * 0.6, -1, 1); a.y = R.clamp(-(ty - sy) * 0.6, -1, 1);
      }
      if (!G.human(gun)) {
        const a = G.resetAI(gun); let tgt = null, bz = -1e9;
        things.forEach(o => { if ((o.kind === "ship" || o.kind === "mine" || o.kind === "blob") && o.z < -12 && o.z > -140 && o.z > bz) { bz = o.z; tgt = o; } });
        if (boss && !tgt) tgt = { x: boss.x, y: 2 };
        if (tgt) { a.x = R.clamp((tgt.x - ax) * 0.5, -1, 1); a.y = R.clamp(-(tgt.y - ay) * 0.5, -1, 1); a.a = Math.hypot(tgt.x - ax, tgt.y - ay) < 2.5 ? 1 : 0; }
      }
      if ((P.pt || Gn.pt) && swapT <= 0 && !done) { pilot = 1 - pilot; swapT = 1; R.sfx("swap"); G.toast(G.heroes[pilot].name + " flies!"); return; }
      sx = R.clamp(sx + P.x * 16 * dt, -10, 10); sy = R.clamp(sy - P.y * 12 * dt, -5, 6);
      ax = R.clamp(ax + Gn.x * 22 * dt, -14, 14); ay = R.clamp(ay - Gn.y * 16 * dt, -8, 9);
      ship.position.set(sx, sy, 0); ship.rotation.z = -P.x * 0.45; ship.rotation.x = -P.y * 0.2; ship.visible = hitT <= 0 || Math.floor(hitT * 12) % 2 === 0;
      ring.position.set(ax, ay, -60); ring.rotation.z += dt * 2;
      seatH[0].update(dt); seatH[1].update(dt);
      if (Gn.a && fireT <= 0 && !done) {
        fireT = 0.16; R.sfx("shoot");
        const d = new T.Vector3(ax - sx, ay - sy, -60).normalize(), m = new T.Mesh(boltGeo, boltMat); m.position.set(sx, sy, -2); m.lookAt(sx + d.x, sy + d.y, -2 + d.z); scene.add(m); bolts.push({ m: m, d: d, t: 0.9 });
      }
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]; b.t -= dt; b.m.position.addScaledVector(b.d, 230 * dt); let dead = b.t <= 0;
        for (const o of things) {
          if (dead || o.dead || o.kind === "ink" || o.kind === "gold") continue;
          if (Math.abs(o.z - b.m.position.z) < 5 && Math.hypot(o.x - b.m.position.x, o.y - b.m.position.y) < o.r + 0.8) {
            dead = true; if (o.kind === "rock") { fx.add(o.x, o.y, o.z, 0x8a7a8f, 3); continue; }
            o.dead = true; fx.add(o.x, o.y, o.z, o.kind === "blob" ? 0x15151f : 0xffb03a, 12, 14); R.sfx(o.kind === "blob" ? "splat" : "boom"); if (o.kind !== "blob") { G.ink(gun, 1); kills++; }
          }
        }
        if (boss && !dead && b.m.position.z < -78 && Math.abs(b.m.position.x - boss.x) < 9 && b.m.position.y > -12 && b.m.position.y < 12) { dead = true; boss.hp--; boss.hit = 0.15; if (boss.hp % 3 === 0) { R.sfx("splat"); G.ink(gun, 1); } fx.add(b.m.position.x, b.m.position.y, -78, 0x15151f, 3, 10); }
        if (dead) { scene.remove(b.m); bolts.splice(i, 1); }
      }
      // spawning
      spawnT -= dt;
      if (spawnT <= 0 && !done && (boss || t < LEN - 4)) {
        const hard = Math.min(1, t / LEN) * (cfg.hard || 1), r = Math.random(); spawnT = R.lerp(1.5, 0.75, hard);
        if (r < 0.3) spawn("ship"); else if (r < 0.48) spawn("mine"); else if (r < 0.7) spawn("rock"); else if (r < 0.95) { const x = R.rand(-8, 8), y = R.rand(-4, 5); for (let k = 0; k < 3; k++) spawn("ink", x + k * 1.5, y).z -= k * 14; } else spawn("gold");
      }
      for (let i = things.length - 1; i >= 0; i--) {
        const o = things[i]; o.t += dt; o.z += (speed + (o.vz || 0)) * dt * (o.kind === "blob" ? 1.25 : 1);
        if (o.kind === "ship") { o.x += Math.sin(o.t * 1.6) * 6 * dt; o.cd -= dt; if (o.cd <= 0 && o.z > -150 && o.z < -50) { o.cd = 2.6; const b = spawn("blob", o.x, o.y); b.z = o.z + 4; b.vx = (sx - o.x) / 1.6; b.vy = (sy - o.y) / 1.6; } }
        if (o.kind === "blob" && o.vx != null) { o.x += o.vx * dt; o.y += o.vy * dt; }
        if (o.rot) { o.m.rotation.x += o.rot[0] * dt; o.m.rotation.y += o.rot[1] * dt; } if (o.kind === "mine") o.m.rotation.y += dt;
        o.m.position.set(o.x, o.y, o.z);
        if (!o.dead && o.z > -3 && o.z < 4 && Math.hypot(o.x - sx, o.y - sy) < o.r + 1.1) {
          if (o.kind === "ink") { G.ink(pilot, 1); o.dead = true; } else if (o.kind === "gold") { G.ink(pilot, 5); o.dead = true; } else { o.dead = true; damage(); fx.add(o.x, o.y, 0, 0x8a7a8f, 8); }
        }
        if (o.dead || o.z > 14) { scene.remove(o.m); things.splice(i, 1); }
      }
      if (boss) {
        boss.t += dt; boss.x = Math.sin(boss.t * 0.5) * 9; boss.cd -= dt; boss.hit = (boss.hit || 0) - dt; boss.s.position.x = boss.x; boss.s.position.y = -12 + Math.sin(boss.t * 2) * 0.6 + (boss.hit > 0 ? 0.5 : 0);
        if (boss.cd <= 0 && !done) { boss.cd = 1.5; const b = spawn("blob", boss.x + R.rand(-5, 5), R.rand(-2, 6)); b.z = -80; b.vx = (sx - b.x) / 1.5; b.vy = (sy - b.y) / 1.5; }
        let s = ""; const n = 10, f = Math.ceil(boss.hp / boss.max * n); for (let i = 0; i < n; i++) s += i < f ? "●" : "○"; G.center(cfg.boss[2] + "<br><b>" + s + "</b>");
        if (boss.hp <= 0 && !done) { done = true; fx.add(boss.x, 0, -80, 0x15151f, 40, 25); scene.remove(boss.s); G.win(); }
      } else {
        G.center("Flying to the " + (cfg.goal || "scrapyard") + "<br><b>" + Math.max(0, Math.ceil(LEN - t)) + "</b>");
        if (t >= LEN && !done) { done = true; G.gotPage || (kills >= (cfg.pageKills || 12) && G.page()); G.win(); }
      }
      const p = sg.attributes.position; for (let i = 0; i < SN; i++) { p.array[i * 3 + 2] += speed * 2 * dt; if (p.array[i * 3 + 2] > 12) p.array[i * 3 + 2] = -200; } p.needsUpdate = true;
      fx.step(dt, speed * dt * 0.5); if (dressing) dressing.step(dt, speed * 0.6);
      { const z = camZ(dt); cam.position.set(sx * 0.62, sy * 0.62 + 2.3 * z, 7.4 * z); cam.lookAt(sx * 0.74, sy * 0.74 + 0.4, -40); }
      for (let i = 0; i < 2; i++) { let hearts = ""; G.hud(i, { hp: hull, max: 6, tool: i === pilot ? "s-fighter" : "s-sword", tname: i === pilot ? "PILOT: fly and dodge" : "GUNNER: aim, hold " + R.btn("a") }); }
    }
    return { gl: true, update: update, render: function () { G3.render(scene, [cam]); }, dispose: function () { G3.dispose(scene); G.center(""); }, onSwap: function () { } };
  };

  /* ======================= the road ======================= */
  const FAMILY = [["sk-karah", "Karah"], ["sk-eli", "Eli"], ["sk-oliver", "Oliver"], ["sk-felix", "Felix"], ["sk-dog", "the dog"]];
  R.modes.lane = function (cfg) {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1.6, 0.5, 900), vs = !!cfg.versus, job = vs ? "" : cfg.job, HW = cfg.half || 7.5;
    G3.sky(scene, cfg.sky || "kingdom", cfg.bg || 0x88c0f0); G3.lights(scene, 0xffffff, cfg.gcol || 0x8a7a66, 0xfff2dc, { range: 30 });
    const camZ = zoomer();
    scene.fog = new T.Fog(cfg.fog || 0xd8c0a0, 90, 260);
    const rr = cfg.roadRep || [4, 132], roadTex = G3.tex("tex/" + (cfg.road || "scrap"), rr[0], rr[1]), road = new T.Mesh(new T.PlaneGeometry(HW * 2 + 3, 600), new T.MeshLambertMaterial(roadTex ? { map: roadTex } : { color: 0x777777 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -260); scene.add(road); if (G3.shadows) road.receiveShadow = true;
    const sideTex = G3.tex("tex/" + (cfg.side || "grass"), 40, 60), side = new T.Mesh(new T.PlaneGeometry(500, 600), new T.MeshLambertMaterial(sideTex ? { map: sideTex, color: cfg.sideCol || 0xffffff } : { color: cfg.sideCol || 0x55aa55 }));
    side.rotation.x = -Math.PI / 2; side.position.set(0, -0.05, -260); scene.add(side); if (G3.shadows) side.receiveShadow = true;
    const fx = fxMaker(scene), LEN = cfg.len || 1500, objs = [], scen = [];
    // scenery along both sides, recycled
    const dressing = R.dress ? R.dress.lane(scene, cfg, HW) : null;
    for (let i = 0; i < (dressing ? 0 : 26); i++) { const m = G3.prop(R.pick(cfg.scenery || ["canyonrock"]), R.rand(2, 4.5) * (cfg.scenScale || 1)), s = i % 2 ? 1 : -1; m.position.set(s * (HW + R.rand(5, 22)), 0, -i * 11); m.rotation.y = Math.random() * 6; scene.add(m); scen.push(m); }
    // a seeded scatter of things on the road
    let seed = cfg.seed || 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let d = 120; d < LEN - 60; d += R.lerp(34, 20, d / LEN) * (cfg.sparse || 1)) {
      const r = rnd(), x = (Math.floor(rnd() * 5) - 2) * (HW / 2.6);
      if (r < 0.5) objs.push({ d: d, x: x, type: "rock" }); else if (r < 0.62) objs.push({ d: d, x: x, type: "boost" }); else if (r < 0.9) { for (let k = 0; k < 3; k++) objs.push({ d: d + k * 7, x: x, type: "ink" }); } else objs.push({ d: d, x: x, type: "gold" });
      if (r < 0.2) objs.push({ d: d, x: x > 0 ? x - HW / 1.3 : x + HW / 1.3, type: "rock" });
    }
    if (cfg.arches) for (let d = 200; d < LEN; d += 320) objs.push({ d: d, x: 0, type: "arch" });
    const stops = [];
    if (job === "door") FAMILY.forEach((f, i) => { const o = { d: 220 + i * 250, x: (i % 2 ? 1 : -1) * (HW + 1.6), type: "stop", who: i }; objs.push(o); stops.push(o); });
    objs.push({ d: LEN, x: 0, type: "finish" });
    objs.sort((a, b) => a.d - b.d);
    function meshFor(o) {
      let m;
      if (o.type === "rock") m = G3.prop(cfg.rock || "canyonrock", cfg.rockScale || 1.5); else if (o.type === "boost") m = G3.prop("boostpad");
      else if (o.type === "ink" || o.type === "gold") { m = G3.sprite(o.type === "gold" ? "it-gold" : "it-ink", o.type === "gold" ? 2.2 : 1.6); }
      else if (o.type === "arch") m = G3.prop("arch", 1.3); else if (o.type === "finish") { m = G3.prop("arch", 1.3); const f = G3.prop("flag", 2); f.position.x = 6; m.add(f); }
      else if (o.type === "stop") { m = new T.Group(); const s = G3.sprite(FAMILY[o.who][0], 3.4); m.add(s); const sg = G3.prop("sign", 1.6); sg.position.x = o.x > 0 ? -1.6 : 1.6; m.add(sg); const pad = new T.Mesh(new T.PlaneGeometry(4.5, 16), new T.MeshBasicMaterial({ color: 0x6dff7a, transparent: true, opacity: 0.4 })); pad.rotation.x = -Math.PI / 2; pad.position.set(o.x > 0 ? -3.4 : 3.4, 0.05, 0); m.add(pad); }
      scene.add(m); return m;
    }
    function car(heroIds, prop, col) {
      const g = new T.Group(), b = G3.prop(prop, cfg.vscale || 1); g.add(b); scene.add(g);
      const c = { g: g, x: 0, d: 0, v: 20, boost: 0, slow: 0, H: [], bump: 0 };
      heroIds.forEach(function (id, k) { const seat = (cfg.seats || [[0, 0.55, -0.1], [0, 0.75, 0.75]])[vs ? 0 : k]; c.H.push(seatHero(id, g, seat[0], seat[1], seat[2], cfg.hscale || 0.75, k === 0 ? "Drive" : "Sit")); });
      return c;
    }
    const cars = vs ? [car(["rick"], cfg.vehicle || "kart"), car(["courtnee"], cfg.vehicle || "kart")] : [car(["rick", "courtnee"], cfg.vehicle || "speeder")];
    if (vs) { cars[0].x = -3; cars[1].x = 3; }
    let drv = 0, t = 0, done = false, swapT = 0, next = 0, charge = 0, beatT = 0, pieT = 0, rank = 1;
    const live = [], bats = [], rivals = [], pies = [];
    if (job === "pump") ["sk-felix", "sk-eli", "sk-karah"].forEach(function (n, i) { const g = new T.Group(), k = G3.prop("kart", 1); g.add(k); const s = G3.sprite(n, 2.2); s.position.set(0, 0.5, 0); g.add(s); scene.add(g); rivals.push({ g: g, x: (i - 1) * 4.5, d: 20 + i * 14, v: 27.5 + i * 1.2, slow: 0, name: FAMILY.find(f => f[0] === n)[1] }); });
    const BASE = cfg.speed || 30, got = [0, 0, 0, 0, 0];
    G.hint(cfg.tipText || "", cfg.tipFace || "s-speeder", 9);
    function aiDrive(c, a, wantX, brake) {
      let tx = wantX != null ? wantX : c.x, danger = null;
      for (let i = next; i < objs.length && objs[i].d < c.d + 55; i++) { const o = objs[i]; if (o.gone || o.d < c.d - 2) continue; if (o.type === "rock" && Math.abs(o.x - tx) < 3.3 && !danger) danger = o; if ((o.type === "ink" || o.type === "gold" || o.type === "boost") && wantX == null && Math.abs(o.x - c.x) < 6 && !danger) tx = o.x; }
      if (danger) { const l = danger.x - 4.6, r = danger.x + 4.6; tx = (Math.abs(l - c.x) < Math.abs(r - c.x) && l > -HW) || r > HW ? l : r; }
      a.x = R.clamp((tx - c.x) * 0.7, -1, 1); a.b = brake ? 1 : 0;
    }
    function stepCar(c, P, dt, isDrv) {
      const target = (c.boost > 0 ? BASE * 1.5 : BASE) * (c.slow > 0 ? 0.45 : 1) * (P && P.b && job === "door" ? 0.35 : 1);
      c.v += (target - c.v) * Math.min(1, dt * 2.5); c.boost -= dt; c.slow -= dt; c.bump -= dt;
      if (!done) { c.d += c.v * dt; if (P) c.x = R.clamp(c.x + P.x * 13 * dt, -HW, HW); }
      c.g.position.x = c.x; c.g.rotation.z = P ? -P.x * 0.12 : 0; c.g.rotation.y = P ? -P.x * 0.2 : 0; c.g.position.y = (cfg.hover ? 0.5 + Math.sin(t * 5) * 0.12 : 0) + (c.bump > 0 ? Math.abs(Math.sin(c.bump * 20)) * 0.3 : 0);
      c.H.forEach(h => h.update(dt));
    }
    function update(dt) {
      t += dt; swapT -= dt; pieT -= dt;
      const main = cars[0];
      if (vs) {
        for (let i = 0; i < 2; i++) { if (!G.human(i)) aiDrive(cars[i], G.resetAI(i)); stepCar(cars[i], G.ctl(i), dt, true); }
      } else {
        const rid = 1 - drv, P = G.ctl(drv), Q = G.ctl(rid);
        if (!G.human(drv)) { const a = G.resetAI(drv); let want = null, brake = false; if (job === "door") { const s = stops.find(o => !o.gone && o.d > main.d - 8 && o.d < main.d + 90); if (s) { want = s.x > 0 ? HW : -HW; brake = s.d - main.d < 22; } } aiDrive(main, a, want, brake); }
        if (!G.human(rid)) {
          const a = G.resetAI(rid);
          if (job === "swat") { const b = bats.find(q => q.t > 0.7); if (b) { a.x = b.side; a.pa = b.t > 0.75 && !b.tried ? 1 : 0; if (a.pa) b.tried = 1; } }
          if (job === "pump") { const ph = (t % 0.7) / 0.7; a.pa = (ph < 0.06 && Math.random() < 0.85) ? 1 : 0; a.pb = rivals.some(r => r.d > main.d && r.d < main.d + 30 && Math.abs(r.x - main.x) < 3) ? 1 : 0; }
          if (job === "door") a.a = 1;
        }
        if ((P.pt || Q.pt) && swapT <= 0 && !done) { drv = rid; swapT = 1; R.sfx("swap"); G.toast(G.heroes[drv].name + " drives!"); return; }
        stepCar(main, P, dt, true);
        // the rider's job
        if (job === "swat") {
          if (!done && Math.random() < dt * 0.3 && bats.length < 2 && main.d > 60) { const s = G3.sprite("ink-bat", 1.8), side = Math.random() < 0.5 ? -1 : 1; scene.add(s); bats.push({ s: s, side: side, t: 0, tried: 0 }); }
          for (let i = bats.length - 1; i >= 0; i--) {
            const b = bats[i]; b.t += dt; const off = R.lerp(9, 2.6, Math.min(1, b.t / 0.8)); b.s.position.set(main.x + b.side * off, 1.6 + Math.sin(b.t * 9) * 0.3, -0.5);
            if (Q.pa && Math.sign(Q.x) === b.side && b.t > 0.4) { scene.remove(b.s); bats.splice(i, 1); G.ink(rid, 2); R.sfx("hit"); fx.add(main.x + b.side * 2.6, 1.6, 0, 0x15151f, 8); continue; }
            if (b.t > 3) { scene.remove(b.s); bats.splice(i, 1); main.slow = 1; main.bump = 0.5; R.sfx("hurt"); G.st[rid].falls++; G.toast("Chomp! Swat the bats!"); }
          }
        }
        if (job === "pump") {
          const ph = (t % 0.7) / 0.7; if (Q.pa) { if (ph < 0.2 || ph > 0.85) { charge = Math.min(1, charge + 0.2); R.sfx("tick"); } else charge = Math.max(0, charge - 0.1); }
          if (charge >= 1) { charge = 0; main.boost = 2.6; R.sfx("spring"); G.ink(rid, 1); G.toast("Turbo!"); }
          if (Q.pb && pieT <= 0) { pieT = 0.9; const s = G3.sprite("it-pie", 1.2); scene.add(s); pies.push({ s: s, x: main.x, d: main.d + 2, t: 1.2 }); R.sfx("shoot"); }
          for (let i = pies.length - 1; i >= 0; i--) { const p = pies[i]; p.t -= dt; p.d += 80 * dt; p.s.position.set(p.x, 1.2, -(p.d - main.d)); const r = rivals.find(q => Math.abs(q.d - p.d) < 3 && Math.abs(q.x - p.x) < 2.6); if (r) { r.slow = 2; G.ink(rid, 2); R.sfx("splat"); fx.add(r.x, 1.5, -(r.d - main.d), 0xfff4d6, 10); p.t = 0; G.toast("Pie! " + r.name + " slows down"); } if (p.t <= 0) { scene.remove(p.s); pies.splice(i, 1); } }
          rank = 1; rivals.forEach(function (r) { r.slow -= dt; const want = r.v * (r.slow > 0 ? 0.5 : 1) * (r.d > main.d + 60 ? 0.85 : r.d < main.d - 60 ? 1.2 : 1); if (!done) r.d += want * dt; r.x += Math.sin(t * 0.7 + r.v) * dt * 1.5; r.g.position.set(r.x, 0, -(r.d - main.d)); r.g.visible = Math.abs(r.d - main.d) < 250; if (r.d > main.d) rank++; });
        }
      }
      // things on the road
      const lead = vs ? Math.max(cars[0].d, cars[1].d) : main.d, ref = vs ? (cars[0].d + cars[1].d) / 2 : main.d;
      while (next < objs.length && objs[next].d < lead + 230) { const o = objs[next++]; o.m = meshFor(o); live.push(o); }
      for (let i = live.length - 1; i >= 0; i--) {
        const o = live[i]; o.m.position.set(o.type === "arch" || o.type === "finish" ? 0 : o.x, 0, -(o.d - ref)); if (o.type === "ink" || o.type === "gold") o.m.position.y = 0.6;
        cars.forEach(function (c, ci) {
          if (o.gone || done) return; const dz = o.d - c.d, dx = Math.abs(o.x - c.x), who = vs ? ci : drv;
          if (o.type === "rock" && Math.abs(dz) < 2.2 && dx < 2.3 && c.slow <= 0) { c.slow = 1.1; c.bump = 0.5; R.sfx("hit"); G.st[who].falls++; fx.add(c.x, 1, -(c.d - ref), 0xc0623a, 8); }
          if ((o.type === "ink" || o.type === "gold") && Math.abs(dz) < 2.5 && dx < 2.2) { o.gone = true; G.ink(who, o.type === "gold" ? 5 : 1); }
          if (o.type === "boost" && Math.abs(dz) < 2.5 && dx < 1.8 && c.boost <= 0) { c.boost = 1.6; R.sfx("spring"); }
          if (o.type === "stop" && Math.abs(dz) < 8 && Math.abs(o.x - c.x) < 4.2 && c.v < 17 && G.ctl(1 - drv).a) { o.gone = true; got[o.who] = 1; G.ink(1 - drv, 3); R.sfx("gold"); G.toast(FAMILY[o.who][1] + " hops in!"); }
          if (o.type === "finish" && dz < 0) { if (job === "door" && got.indexOf(0) >= 0) return; finish(vs ? ci : null); }
        });
        if (o.type === "stop" && !o.gone && o.d < ref - 30) { o.d += 260; if (o.d > LEN - 80) { objs[objs.length - 1].d += 300; } }     // missed: they run ahead to the next stop
        if (o.gone || o.d < ref - 40) { if (o.type === "stop" && !o.gone) continue; scene.remove(o.m); live.splice(i, 1); }
      }
      if (job === "door" && got.indexOf(0) >= 0 && objs[objs.length - 1].d < ref + 120) objs[objs.length - 1].d += 200;
      if (vs) { cars.forEach(c => { c.g.position.z = -(c.d - ref); }); }
      const mv = (vs ? (cars[0].v + cars[1].v) / 2 : main.v) * dt;
      if (roadTex) roadTex.offset.y += mv * rr[1] / 600; if (sideTex) sideTex.offset.y += mv / 10; if (dressing) dressing.step(mv);
      scen.forEach(m => { m.position.z += mv; if (m.position.z > 20) m.position.z -= 286; });
      fx.step(dt, mv);
      const cx = vs ? (cars[0].x + cars[1].x) / 2 : main.x;
      { const z = camZ(dt), gap = vs ? Math.abs(cars[0].d - cars[1].d) : 0, wide = vs ? Math.abs(cars[0].x - cars[1].x) : 0;
        const big = cfg.vehicle === "van" ? 1.22 : 1;      // the van is tall: sit a little higher and further back so the road ahead stays in view
        cam.position.set(cx * (vs ? 0.6 : 0.78), (vs ? 5.6 + wide * 0.12 : 3.5 * big) * z, (vs ? 9.2 + gap * 0.5 + wide * 0.25 : 6.4 * big) * z); cam.lookAt(cx * (vs ? 0.8 : 0.9), 1.3, -15); G3.sunAt(scene, cx, 0, -8); }
      // HUD
      const left = Math.max(0, Math.round((LEN - ref) / 10) * 10);
      if (vs) G.center("Finish in <b>" + left + "</b> m");
      else if (job === "pump") { let bar = ""; for (let i = 0; i < 5; i++) bar += i < Math.round(charge * 5) ? "■" : "□"; const ph = (t % 0.7) / 0.7; G.center("Place <b>" + rank + "</b> of 4 · " + left + " m<br>Turbo " + bar + " " + (ph < 0.2 || ph > 0.85 ? "<b>TAP!</b>" : "…")); }
      else if (job === "door") G.center("Picked up <b>" + got.reduce((a, b) => a + b, 0) + "</b> of 5<br>" + Math.floor(t) + " seconds");
      else G.center((cfg.goalText || "To the Baron's ship") + "<br><b>" + left + "</b> m");
      for (let i = 0; i < 2; i++) {
        const d = vs || i === drv;
        G.hud(i, { hp: 0, max: 0, tool: d ? (cfg.icon || "s-speeder") : (job === "swat" ? "ink-bat" : job === "pump" ? "it-pie" : "it-key"),
          tname: d ? (job === "door" ? "DRIVER: steer, " + R.btn("b") + " = brake" : "DRIVER: steer") : (job === "swat" ? "RIDER: point at a bat, " + R.btn("a") : job === "pump" ? "RIDER: tap " + R.btn("a") + " on TAP, " + R.btn("b") + " = pie" : "RIDER: hold " + R.btn("a") + " = open door") });
      }
    }
    function finish(w) { if (done) return; done = true; if (vs) G.vsWin = w; else if (job === "pump") { if (rank === 1) { G.toast("First place!"); G.page(); } else G.toast("Place " + rank + "!"); } else if (G.st[0].falls + G.st[1].falls < 4) G.page(); G.win(); }
    return { gl: true, update: update, render: function () { G3.render(scene, [cam]); }, dispose: function () { G3.dispose(scene); G.center(""); } };
  };
})();
