// Laurel's Mack Attack Taxi: the 3D scene, the van and how it drives, traffic, bikes, students, pick-ups on the road
(function () {
  "use strict";
  var LT = window.LT, T = THREE, In = LT.In, Sfx = LT.Sfx;
  var G = LT.G = { players: [], traffic: [], picks: [], props: [], time: 0, running: false, paused: false, world: null, cfg: null };
  var SEATS = { van: [[0.42, 0.74, 0.45], [-0.42, 0.74, 0.45], [0.46, 0.74, -0.62], [-0.46, 0.74, -0.62], [0, 0.74, -0.62], [0.46, 0.74, -1.62], [-0.46, 0.74, -1.62]], golfcart: [[0.3, 0.62, -0.15], [-0.3, 0.62, -0.15]] };
  var SKY = {
    morning: { tex: "sky-morning", fog: 0xcfe9ff, near: 220, far: 820, sun: 0xfff4dc, si: 1.25, amb: 0xbfd8ff, gnd: 0x7a9a5a, ai: 1.05, grip: 1 },
    rain: { tex: "sky-rain", fog: 0x8f9aa8, near: 90, far: 480, sun: 0xcfd8e4, si: 0.7, amb: 0xa8b4c4, gnd: 0x5a6a5a, ai: 1.0, grip: 0.72, fall: "rain" },
    sunset: { tex: "sky-sunset", fog: 0xffb890, near: 200, far: 760, sun: 0xffc090, si: 1.15, amb: 0xffb8a0, gnd: 0x7a6a5a, ai: 0.95, grip: 1 },
    night: { tex: "sky-night", fog: 0x1c2550, near: 110, far: 560, sun: 0x8fa8ff, si: 0.9, amb: 0x8a9af0, gnd: 0x4a5080, ai: 1.5, grip: 1 },
    snow: { tex: "sky-snow", fog: 0xe6ecf2, near: 110, far: 520, sun: 0xffffff, si: 0.85, amb: 0xe6eeff, gnd: 0xc8d0dc, ai: 1.1, grip: 0.6, fall: "snow", ground: "snow" },
    space: { tex: "sky-space", fog: 0x1a1040, near: 500, far: 1900, sun: 0xfff0ff, si: 1.1, amb: 0xb8a8ff, gnd: 0x504880, ai: 1.1, grip: 0.95 }
  };
  // traffic kinds: model, speed, bump radius, where it drives
  var TKIND = {
    car: { model: "car", v: 15, r: 1.5, paint: 1 }, pickup: { model: "pickup", v: 14, r: 1.7, paint: 1 }, delvan: { model: "delvan", v: 13, r: 1.8, paint: 1 }, bus: { model: "bus", v: 11, r: 2.3, bus: 1 },
    sheriff: { model: "sheriff", v: 15, r: 1.6 }, tractor: { model: "tractor", v: 5.5, r: 1.6 }, combine: { model: "combine", v: 4, r: 3.0 }, haywagon: { model: "haywagon", v: 5, r: 2.2 },
    saucer: { model: "saucer", v: 14, r: 1.9, paint: 1, hover: 1 }, bike: { model: "bike", v: 6.5, r: 0.7, bike: 1, tint: 1 }
  };
  var PAINTS = ["#3a78c8", "#d8402e", "#f4f4f0", "#2f9e3c", "#8a8f98", "#ffb020", "#8a4ad8", "#1c8a8a", "#ff7ab0"];
  var _v = new T.Vector3(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, "YXZ"), _s = new T.Vector3(), _p = new T.Vector3(), _c = new T.Color(), _g = { x: 0, z: 0, dist: 0 };

  // ------------------------------------------------------------------ set-up
  G.init = function (canvas) {
    var R = G.renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !LT.isTouch, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, LT.isTouch ? 1.5 : 2));
    G.scene = new T.Scene(); G.scene.fog = new T.Fog(0xcfe9ff, 200, 800);
    G.hemi = new T.HemisphereLight(0xbfd8ff, 0x7a9a5a, 1.05); G.scene.add(G.hemi);
    G.sun = new T.DirectionalLight(0xfff4dc, 1.25); G.sun.position.set(0.5, 1, 0.3); G.scene.add(G.sun);
    G.skyMat = new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, color: 0x8fc8ff });
    G.sky = new T.Mesh(new T.SphereGeometry(1500, 24, 14), G.skyMat); G.sky.renderOrder = -10; G.scene.add(G.sky);
    G.dyn = new T.Group(); G.scene.add(G.dyn);
    // falling rain or snow
    var n = LT.isTouch ? 350 : 700, pos = new Float32Array(n * 3);
    for (var i = 0; i < n * 3; i++) pos[i] = Math.random() * 60 - 30;
    var pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3));
    G.fall = new T.Points(pg, new T.PointsMaterial({ color: 0xffffff, size: 0.25, transparent: true, opacity: 0.8, depthWrite: false })); G.fall.frustumCulled = false; G.fall.visible = false; G.scene.add(G.fall);
    // little puffs (dust, corn bits, splashes)
    var m2 = 90, pp = new Float32Array(m2 * 3), pc = new Float32Array(m2 * 3);
    var g2 = new T.BufferGeometry(); g2.setAttribute("position", new T.BufferAttribute(pp, 3)); g2.setAttribute("color", new T.BufferAttribute(pc, 3));
    G.puffs = new T.Points(g2, new T.PointsMaterial({ size: 0.7, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })); G.puffs.frustumCulled = false; G.scene.add(G.puffs);
    G.puff = []; for (i = 0; i < m2; i++) { G.puff.push({ t: 0, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0 }); pp[i * 3 + 1] = -99; }
    G.puffI = 0;
  };
  G.addPuff = function (x, y, z, color, n, spread) {
    if (LT.reduced) n = Math.ceil(n / 3);
    var col = G.puffs.geometry.attributes.color; _c.set(color);
    for (var i = 0; i < n; i++) {
      var p = G.puff[G.puffI]; col.setXYZ(G.puffI, _c.r, _c.g, _c.b); G.puffI = (G.puffI + 1) % G.puff.length;
      p.t = 0.6 + Math.random() * 0.4; p.x = x; p.y = y; p.z = z; var s = spread || 3; p.vx = (Math.random() - 0.5) * s; p.vz = (Math.random() - 0.5) * s; p.vy = 1 + Math.random() * s;
    }
    col.needsUpdate = true;
  };
  G.resize = function (w, h) { G.renderer.setSize(w, h, false); G.vw = w; G.vh = h; };

  G.setSky = function (id) {
    var S = SKY[id] || SKY.morning; G.skyDef = S; G.skyId = id;
    var t = LT.tex("tex/" + S.tex, false);
    if (t) { t.wrapS = T.MirroredRepeatWrapping; t.repeat.x = 2; }
    G.skyMat.map = t; G.skyMat.color.set(t ? 0xffffff : S.fog); G.skyMat.needsUpdate = true;
    G.scene.fog.color.set(S.fog); G.scene.fog.near = S.near; G.scene.fog.far = LT.isTouch ? S.far * 0.8 : S.far; G.renderer.setClearColor(S.fog);
    G.sun.color.set(S.sun); G.sun.intensity = S.si * 2.3; G.hemi.color.set(S.amb); G.hemi.groundColor.set(S.gnd); G.hemi.intensity = S.ai * 2.1;
    G.fall.visible = !!S.fall; G.fall.material.size = S.fall === "snow" ? 0.34 : 0.16; G.fall.material.color.set(S.fall === "snow" ? 0xffffff : 0xbfd8ff);
    var W = G.world;
    if (W && W.setWeather) W.setWeather(S);
  };

  // ------------------------------------------------------------------ the people (shared family models, with a stand-in)
  G.people = {};
  G.loadPeople = function () {
    var ids = ["laurel", "rick", "karah", "eli", "oliver", "felix", "courtnee"], jobs = [];
    if (!(window.MackModels && MackModels.load)) return Promise.resolve();
    ids.forEach(function (id) {
      if (!MackModels.has(id)) return;
      jobs.push(MackModels.load(id, { base: "../../models/" }).then(function (p) { G.people[id] = p; if (id === "laurel") { G.people.laurel2 = p.clone(); } }).catch(function (e) { console.warn("people", id, e && e.message); }));
    });
    return Promise.all(jobs);
  };
  // a figure for a rider: {root, shared (the family model) or null, sitY}
  G.figure = function (who, copy) {
    var key = who + (copy ? "2" : ""), f = G.figs[key]; if (f) return f;
    var P = G.people[key], R = LT.RIDERS[who] || {}, root;
    if (P) {
      root = P.root; f = { root: root, shared: P, who: who };
      f.sitY = (P.info && P.info.sitSeatY) || 0.45; f.driveY = 0;
    } else {
      root = LT.kitObject(R.model || "person", { tint: R.color || "#ffffff" }); f = { root: root, shared: null, who: who, sitY: R.model === "dog" ? 0.1 : R.model === "alien" ? 0.5 : 0.92 };
      if (!R.model && R.fam) root.scale.setScalar({ felix: 0.72, oliver: 0.84, eli: 0.94, karah: 0.94, rick: 1.04, courtnee: 1.02 }[who] || 0.96);
    }
    return (G.figs[key] = f);
  };
  G.figs = {};

  // ------------------------------------------------------------------ the van (or another vehicle)
  function makeVehicle(P) {
    var sv = LT.save, V = P.veh, model = V.model, info = LT.KITINFO[model] || { size: [2, 2, 4.7], top: 2, wheels: [] };
    var paint = V.id === "van" ? LT.SHOP.paints[sv.paint][1] : V.paint, grp = new T.Group(), body = new T.Group();
    if (P.idx === 1) paint = "#3aa0f0";
    grp.add(body); P.body = body; P.wheels = []; P.fly = false; P.truck = false; P.beam = null; P.spinner = null; P.wheelR = 0.4;
    // Smash Mode rides are built in code (js/smash.js); everything else is a Blender kit model
    var smash = V.smash && LT.Smash ? LT.Smash.build(P, grp, body) : null;
    if (smash) info = smash; else body.add(LT.kitObject(model, { paint: paint }));
    var rim = LT.SHOP.wheels[sv.wheel][1], hover = !!(V.hover || (sv.own.hover && V.id === "van") || G.world.space && V.id === "van");
    P.hover = smash ? !!V.hover : !!(V.hover || sv.own.hover);
    (info.wheels || []).forEach(function (w) {
      if (hover || smash) return;
      var o = LT.kitObject("wheel", { tint: info.rim || rim }); o.position.set(w[0], w[1], w[2]); o.scale.set(w[3] / 0.3, w[1] / 0.4, w[1] / 0.4); body.add(o); P.wheels.push(o);
    });
    function add(name, y) { if (!LT.KIT[name]) return null; var o = LT.kitObject(name, { paint: paint }); if (y) o.position.y = y; body.add(o); return o; }
    if (V.id === "van") {
      if (sv.up.tires >= 2) add("van-spoiler"); if (sv.up.turbo >= 1) add("van-scoop"); if (sv.own.wings) add("van-wings"); if (sv.own.bubble) add("van-bubble");
      if (hover) add("van-hover"); if (G.world.space || sv.space) add("van-rockets");
      var roof = add("roof-" + sv.roof, info.roof || info.top); if (roof && (G.world.space || sv.space)) roof.visible = sv.roof !== "box" ? true : false;
      if (sv.sticker > 0 && LT.tex("sprites/sticker-" + sv.sticker, false)) {
        var sm = new T.MeshBasicMaterial({ map: LT.tex("sprites/sticker-" + sv.sticker, false), transparent: true, side: T.DoubleSide }), sg = new T.PlaneGeometry(0.62, 0.62);
        var s1 = new T.Mesh(sg, sm); s1.position.set(0.45, 0.72, -2.37); s1.rotation.y = Math.PI; body.add(s1);
        var s2 = new T.Mesh(sg, sm); s2.position.set(1.02, 0.78, -1.75); s2.rotation.y = Math.PI / 2; body.add(s2);
        var s3 = new T.Mesh(sg, sm); s3.position.set(-1.02, 0.78, -1.75); s3.rotation.y = -Math.PI / 2; body.add(s3);
      }
    }
    P.seats = smash ? (smash.seats || null) : (SEATS[model] || null); P.seatCount = V.seats;
    // Laurel at the wheel
    if (P.seats) {
      var f = G.figure("laurel", P.idx === 1);
      body.add(f.root); f.root.position.set(P.seats[0][0], P.seats[0][1] - (f.shared ? 0 : f.sitY), P.seats[0][2]); f.root.rotation.set(0, 0, 0); f.root.visible = true;
      if (f.shared) f.shared.pose("Drive", 0);
    }
    // a soft shadow and the big arrow
    var sh = new T.Mesh(new T.CircleGeometry(1, 16), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.set(info.size[0] * 0.7, info.size[2] * 0.6, 1); P.shadow = sh; G.dyn.add(sh);
    var ar = LT.kitObject("arrow"); ar.traverse(function (o) { if (o.isMesh) { o.material = new T.MeshLambertMaterial({ color: 0x4be03a, emissive: 0x1c7a12, fog: false }); } });
    P.arrow = new T.Group(); P.arrow.rotation.order = "YXZ"; P.arrowIn = ar; P.arrow.add(ar); P.arrow.scale.setScalar(0.6); G.dyn.add(P.arrow);
    P.radius = smash ? smash.radius : Math.max(1.35, Math.min(1.9, info.size[2] * 0.33));
    return grp;
  }
  G.makePlayer = function (idx, x, z, heading) {
    var sv = LT.save, veh = LT.Smash ? LT.Smash.pick(G.cfg) : LT.SHOP.vehicles.filter(function (v) { return v.id === sv.veh; })[0] || LT.SHOP.vehicles[0];
    var P = { idx: idx, veh: veh, x: x, z: z, y: 0, vy: 0, h: heading, speed: 0, vx: 0, vz: 0, steer: 0, boost: 1, boosting: false, air: false, airT: 0, driftT: 0, drifting: false,
      riders: [], combo: 0, comboT: 0, tips: 0, drops: 0, onTime: 0, bumps: 0, camH: heading, surf: "road", lastBump: 0, snackT: 0, guideT: 0, gx: x, gz: z, gd: 0, target: null,
      stat: { air: 0, near: 0, drift: 0, jumps: 0 }, roll: 0, pitch: 0, fastT: 0, cornT: 0, maxNow: 30, sus: 0, susV: 0, lift: 0, overT: 0, clear: 0, beamT: 0 };
    P.van = makeVehicle(P); G.dyn.add(P.van);
    if (P.fly) P.y = 3;
    P.cam = new T.PerspectiveCamera(62, 1.6, 0.5, 2400);
    P.cam.position.set(x - Math.sin(heading) * 10, 5, z - Math.cos(heading) * 10);
    G.players.push(P); return P;
  };
  function stats(P) {
    var u = LT.save.up, V = P.veh, S = G.skyDef;
    P.vmax = 29 * V.speed * (1 + 0.1 * u.engine); P.acc = 15 + 3 * u.engine; P.brk = 30 + 9 * u.brakes;
    P.grip = (6.5 + 1.6 * u.tires) * V.grip * S.grip; P.turn = 2.1 * (0.9 + 0.1 * V.grip);
    P.boostPow = 1.3 + 0.07 * u.turbo; P.boostUse = 1 / (2.2 + 0.9 * u.tank); P.off = 0.7 + 0.04 * u.tires + (V.off ? 0.18 : 0);
    // the Smash rides are the same for everybody: the garage upgrades do not change them
    var F = V.fixed; if (F) { P.vmax = F.vmax; P.acc = F.acc; P.brk = F.brk; P.grip = F.grip * S.grip; P.turn = F.turn; P.boostPow = F.boost; P.boostUse = 1 / 4; P.off = 1; }
  }
  // things the Smash Truck rolls right over
  var OVER = { cow: 1, goat: 1, snowman: 1, rock: 1, asteroid: 1, lamp: 1, flag: 1, lightpole: 1, person: 1, person2: 1 }, _ovP = null;
  function overFn(c) {
    if (!c.kind || !OVER[c.kind]) return false;
    var P = _ovP, d = Math.hypot(P.x - c.x, P.z - c.z);
    if (d < (c.r || 1) + P.radius) { P.overT = 0.22; if (G.time - (P.overS || -9) > 0.7 && (c.kind === "cow" || c.kind === "goat" || c.kind === "snowman" || c.kind === "rock" || c.kind === "asteroid")) { P.overS = G.time; P.susV = 3; Sfx.play(c.kind === "cow" || c.kind === "goat" ? "moo" : "boing"); } }
    return true;
  }
  // the Smash Saucer: how high it floats. Low when it is slow (so it can beam people up), higher when it moves, and always above
  // whatever is under it or just ahead (houses, trees, traffic). Hop held = up, Drift held = down.
  function flyAlt(P, d, dt, W) {
    var sp = Math.abs(P.speed), top = 0, i, r = sp < 9 ? P.radius : 4.5, look = [0, 0.45, 0.95];
    for (i = 0; i < 3; i++) { var hit = W.hit(P.x + P.vx * look[i], P.z + P.vz * look[i], r, true); if (hit) top = Math.max(top, hit.c.top || 6); if (sp < 2) break; }
    for (i = 0; i < G.traffic.length; i++) { var t = G.traffic[i]; if (Math.abs(t.x - P.x) < 6.5 && Math.abs(t.z - P.z) < 6.5) top = Math.max(top, ((LT.KITINFO[t.K.model] || {}).top || 2) + (t.K.hover ? 0.7 : 0)); }
    P.clear = Math.max(top, P.clear - dt * 14);
    var base = d.drift ? 3 : d._hop ? 20 : sp < 9 ? 3 : 7.5, want = Math.max(base, P.clear > 0 ? P.clear + 2.4 : 0) + W.heightAt(P.x, P.z);
    P.y += (want - P.y) * Math.min(1, dt * (want > P.y ? 3.4 : 1.9));
    P.air = false; P.vy = 0; P.gvy = 0;
  }

  // ------------------------------------------------------------------ driving
  var SURF = { road: 1, lot: 1, grass: 0, soy: -0.02, hay: 0, corn: -0.2, water: -0.28, moon: 0.14, void: -0.16 };
  function drive(P, d, dt) {
    var W = G.world, sv = LT.save;
    stats(P);
    var s = W.surfaceAt(P.x, P.z), type = s.type, f = 1;
    if (P.air) type = P.surf;
    if (P.fly || P.truck) f = 1;
    else if (type === "road") f = s.e && s.e.R.grip && !sv.up.tires ? s.e.R.grip : 1; else if (type !== "lot") f = P.hover ? 0.97 : Math.min(1, P.off + SURF[type]);
    P.surf = type; P.onEdge = type === "road" ? s.e : null;
    var vmax = P.vmax * f;
    // boost
    var wantBoost = d.boost && P.boost > 0.05 && d.gas > 0.2;
    if (wantBoost && !P.boosting && P.boost > 0.25) { P.boosting = true; Sfx.play("boost"); }
    if (!wantBoost) P.boosting = false;
    if (P.boosting) { P.boost = Math.max(0, P.boost - P.boostUse * dt); vmax *= P.boostPow; if (P.boost <= 0) P.boosting = false; }
    else P.boost = Math.min(1, P.boost + dt * 0.11);
    if (P.truck) P.boost = 1;                 // the Smash Truck's turbo never runs out
    if (P.rush > 0) { P.rush -= dt; vmax *= 1.25; }
    P.maxNow = vmax;
    // gas and brake
    if (!P.air) {
      if (d.gas > 0.05 && P.speed < vmax) P.speed += d.gas * P.acc * (P.boosting ? 2 : 1) * (P.speed < 0 ? 2 : 1) * dt;
      if (d.brake > 0.05) { if (P.speed > 0.5) P.speed -= P.brk * d.brake * dt; else P.speed = Math.max(-9, P.speed - 12 * d.brake * dt); }
      if (d.gas < 0.05 && d.brake < 0.05) P.speed -= P.speed * 0.5 * dt + Math.sign(P.speed) * Math.min(Math.abs(P.speed), 2.5 * dt);
    }
    if (P.speed > vmax) P.speed -= Math.min(P.speed - vmax, (6 + (P.speed - vmax) * 2.5) * dt);
    // steering
    P.steer += (d.steer - P.steer) * Math.min(1, dt * 9);
    var sp = Math.abs(P.speed), drifting = !P.fly && d.drift && sp > 9 && !P.air && Math.abs(d.steer) > 0.2;
    var rate = P.turn * (1 - 0.42 * Math.min(1, sp / 42)) * Math.min(1, sp / 4) * (drifting ? 1.55 : 1);
    if (!P.air || sv.own.wings) P.h -= P.steer * rate * dt * (P.speed < 0 ? -1 : 1) * (P.air ? 0.4 : 1);
    var fx = Math.sin(P.h), fz = Math.cos(P.h);
    // the van slides a little: its real motion catches up with where it points
    var k = P.air ? 0.4 : drifting ? P.grip * 0.26 : P.grip, a = 1 - Math.exp(-k * dt);
    P.vx += (fx * P.speed - P.vx) * a; P.vz += (fz * P.speed - P.vz) * a;
    var slip = sp > 3 ? Math.abs((P.vx * fz - P.vz * fx)) / (sp + 0.01) : 0;
    P.slip = slip;
    if (drifting && slip > 0.12) { P.driftT += dt; P.stat.drift += dt; P.speed -= P.speed * 0.22 * dt; if (!P.drifting) P.drifting = true; if (Math.random() < dt * 20) G.addPuff(P.x - fx * 1.8, 0.3, P.z - fz * 1.8, type === "road" ? 0xdddddd : 0xb89a6a, 1, 2); }
    else { if (P.drifting && P.driftT > 1.2) LT.J.stunt(P, "drift", P.driftT); P.drifting = false; P.driftT = 0; }
    var ox = P.x, oz = P.z;
    P.x += P.vx * dt; P.z += P.vz * dt;
    // up and down: ramps, hops, gravity
    var gh = W.heightAt(P.x, P.z), grav = W.space ? 9 : 22;
    if (P.fly) flyAlt(P, d, dt, W);
    else if (!P.air) {
      if (gh > P.y + 1.0) { P.speed *= 0.7; P.vx *= 0.7; P.vz *= 0.7; }       // the tall end of a ramp: the van just hops up onto it
      var climb = (gh - P.y) / dt;
      if (gh < P.y - 0.25) { P.air = true; P.airT = 0; P.vy = Math.max(P.gvy || 0, 0); }
      else { P.y = gh; P.gvy = climb > 0 ? Math.min(climb, 16) : 0; }
      if (d.hopHit && !P.air) { P.air = true; P.airT = 0; P.vy = (W.space ? 6.5 : 7.5) + (P.gvy || 0) * 0.5; Sfx.play("jump"); }
    } else {
      P.vy -= grav * (sv.own.wings && P.vy < 0 ? 0.55 : 1) * dt; P.y += P.vy * dt; P.airT += dt;
      if (P.y <= gh) {
        P.y = gh; P.air = false; P.gvy = 0;
        if (P.airT > 0.45) { Sfx.play("land"); G.addPuff(P.x, 0.3, P.z, 0xdddddd, 6, 4); LT.J.stunt(P, "air", P.airT); P.susV = -5; }
      }
    }
    // bumping into things
    if (!P.fly && P.y < 2.6) {
      _ovP = P;
      for (var pass = 0; pass < 2; pass++) {
        var hit = W.hit(P.x, P.z, P.radius, false, P.truck ? overFn : null); if (!hit) break;
        var c = hit.c;
        if (c.knock) { if (W.bonk(c.knock, P.vx * 0.1, P.vz * 0.1)) { c.off = true; (function (cc) { setTimeout(function () { cc.off = false; }, 3000); })(c); Sfx.play("boing"); if (P.truck) P.susV = 2; else P.speed *= 0.95; LT.J.knocked(P, c.knock.model); } continue; }
        var vn = P.vx * hit.nx + P.vz * hit.nz;
        P.x += hit.nx * (hit.depth + 0.02); P.z += hit.nz * (hit.depth + 0.02);
        if (vn < 0) {
          P.vx -= hit.nx * vn * 1.4; P.vz -= hit.nz * vn * 1.4;
          var imp = -vn; P.speed *= Math.max(0.25, 1 - imp / 28);
          if (imp > 5) { if (!P.truck) LT.J.bump(P, imp, c.kind); else if (G.time - P.lastBump > 0.5) { P.lastBump = G.time; Sfx.play("bump"); P.shake = 0.25; P.susV = -3; } }   // the truck shrugs it off
        }
      }
    }
    // stay on the map
    var b = W.def.bounds;
    if (P.x < b[0] + 20) { P.x = b[0] + 20; P.vx = Math.abs(P.vx) * 0.3; } if (P.x > b[2] - 20) { P.x = b[2] - 20; P.vx = -Math.abs(P.vx) * 0.3; }
    if (P.z < b[1] + 20) { P.z = b[1] + 20; P.vz = Math.abs(P.vz) * 0.3; } if (P.z > b[3] - 20) { P.z = b[3] - 20; P.vz = -Math.abs(P.vz) * 0.3; }
    // sounds and bits for what is under the wheels
    if (!P.air && sp > 6 && !P.hover) {
      if (type === "corn") { P.cornT -= dt; if (P.cornT <= 0) { P.cornT = 0.09; Sfx.play("corn"); G.addPuff(P.x + fx * 2, 1, P.z + fz * 2, 0x7fc04a, 2, 5); if (Math.random() < 0.02) LT.J.say("laurel", LT.pick(LT.CHAT.corn)); } }
      else if (type === "water") { P.cornT -= dt; if (P.cornT <= 0) { P.cornT = 0.25; Sfx.play("splash"); G.addPuff(P.x, 0.4, P.z, 0x9fd8ff, 6, 6); if (Math.random() < 0.1) LT.J.say("laurel", LT.pick(LT.CHAT.water)); } }
      else if ((type === "grass" || type === "hay" || type === "soy") && Math.random() < dt * 8) G.addPuff(P.x - fx * 2, 0.3, P.z - fz * 2, G.skyDef.ground ? 0xffffff : 0x9a8a5a, 1, 2);
    }
    if (d.honkHit) LT.J.honk(P);
    if (d.gadHit) LT.J.gadget(P);
    // place the model
    var lean = LT.clamp(-P.steer * Math.min(1, sp / 25) * (P.fly ? 0.3 : drifting ? 0.2 : 0.07), -0.3, 0.3);
    P.roll += (lean - P.roll) * Math.min(1, dt * 8);
    var pt = P.air ? LT.clamp(-P.vy * 0.03, -0.3, 0.3) : (W.heightAt(P.x + fx * 1.6, P.z + fz * 1.6) - W.heightAt(P.x - fx * 1.6, P.z - fz * 1.6)) / -3.2;
    if (P.fly) pt = LT.clamp(P.speed * 0.004, -0.1, 0.2);
    P.pitch += (pt - P.pitch) * Math.min(1, dt * 10);
    var hov = P.fly ? Math.sin(G.time * 2.2 + P.idx) * 0.14 : (P.hover || W.space && P.veh.id === "van") ? 0.35 + Math.sin(G.time * 3 + P.idx) * 0.08 : 0;
    if (P.truck) {            // big springy suspension: the body bounces on the wheels, and the whole truck rides up over what it crushes
      if (P.overT > 0) P.overT -= dt;
      P.lift += ((P.overT > 0 ? 1.15 : 0) - P.lift) * Math.min(1, dt * 12);
      if (!P.air && sp > 8 && type !== "road" && type !== "lot" && Math.random() < dt * 9) P.susV += (Math.random() - 0.3) * 2.2;
      P.susV += (-P.sus * 70 - P.susV * 6) * dt; P.sus = LT.clamp(P.sus + P.susV * dt, -0.4, 0.55);
      P.body.position.y = P.sus; hov = P.lift;
    }
    if (P.spinner) P.spinner.rotation.y += dt * (2 + sp * 0.12);
    if (P.beam) { if (P.beamT > 0) { P.beamT -= dt; P.beam.visible = true; P.beam.scale.set(1, Math.max(0.5, P.y + hov - gh), 1); P.beam.material.opacity = 0.28 + Math.sin(G.time * 22) * 0.1; } else P.beam.visible = false; }
    P.van.position.set(P.x, P.y + hov, P.z); P.van.rotation.set(0, P.h, 0);
    var yaw = slip > 0.05 ? LT.clamp((P.vx * fz - P.vz * fx) / (sp + 1) * -0.8, -0.5, 0.5) : 0;
    P.body.rotation.set(P.pitch, yaw, P.roll, "YXZ");
    var spin = P.speed * dt / P.wheelR;
    for (var i = 0; i < P.wheels.length; i++) { P.wheels[i].rotation.x += spin; if (P.wheels[i].position.z > 0) P.wheels[i].rotation.y = -P.steer * 0.4; }
    P.shadow.position.set(P.x, W.heightAt(P.x, P.z) + 0.14, P.z); P.shadow.rotation.z = P.h; P.shadow.material.opacity = 0.28 / (1 + P.y * 0.4);
    if (P.boosting && Math.random() < dt * 30) G.addPuff(P.x - fx * (P.truck ? 3.6 : 2.5), P.y + (P.truck ? 2.2 : 0.6), P.z - fz * (P.truck ? 3.6 : 2.5), P.veh.smash ? (Math.random() < 0.5 ? 0x3ddc4a : 0xa060ff) : 0xffa030, 1, 2);
  }
  function camera(P, dt, snap) {
    var sp = Math.abs(P.speed), look = Math.atan2(P.vx, P.vz), target = sp > 6 && P.speed > 0 ? P.h + LT.angDiff(look, P.h) * 0.35 : P.h;
    P.camH += LT.angDiff(target, P.camH) * Math.min(1, dt * (snap ? 99 : 3.6));
    var big = P.truck ? 1 : 0, yk = P.fly ? 1 : 0.6;
    var dist = 9.5 + sp * 0.07 + big * 4 - (P.fly ? 1.5 : 0), hgt = 4.3 + sp * 0.02 + big * 2 + (P.fly ? 0.9 : 0), cx = P.x - Math.sin(P.camH) * dist, cz = P.z - Math.cos(P.camH) * dist;
    var cy = P.y * yk + hgt, c = P.cam;
    if (snap) c.position.set(cx, cy, cz); else { var a = Math.min(1, dt * 7); c.position.x += (cx - c.position.x) * a; c.position.y += (cy - c.position.y) * a; c.position.z += (cz - c.position.z) * a; }
    if (P.shake > 0 && !LT.reduced) { c.position.x += (Math.random() - 0.5) * P.shake; c.position.y += (Math.random() - 0.5) * P.shake; P.shake = Math.max(0, P.shake - dt * 2); }
    c.lookAt(P.x + Math.sin(P.h) * 5, (P.fly ? P.y + 0.8 : P.y * 0.6 + 1.8) + big * 1.2, P.z + Math.cos(P.h) * 5);
    var fov = 62 + Math.min(16, sp * 0.3) + (P.boosting ? 6 : 0); if (Math.abs(fov - c.fov) > 0.3) { c.fov += (fov - c.fov) * Math.min(1, dt * 4); c.updateProjectionMatrix(); }
  }

  // ------------------------------------------------------------------ traffic
  var TMAX = 14;
  function buildTraffic() {
    G.tmesh = {}; G.tcount = {};
    for (var k in TKIND) {
      var K = TKIND[k], parts = LT.KIT[K.model]; if (!parts || G.tmesh[K.model]) continue;
      G.tmesh[K.model] = parts.map(function (p) { var im = new T.InstancedMesh(p.geo, LT.mat(p.mat), TMAX); im.frustumCulled = false; im.count = 0; im.userData.tinted = p.mat === "paint" || p.mat === "tint"; G.dyn.add(im); return im; });
    }
    if (LT.KIT.wheel) { G.twheel = LT.KIT.wheel.map(function (p) { var im = new T.InstancedMesh(p.geo, LT.mat(p.mat), 120); im.frustumCulled = false; im.count = 0; G.dyn.add(im); return im; }); }
    if (LT.KIT.person) { G.pmesh = LT.KIT.person.map(function (p) { var im = new T.InstancedMesh(p.geo, LT.mat(p.mat), 40); im.frustumCulled = false; im.count = 0; im.userData.tinted = p.mat === "tint"; G.dyn.add(im); return im; }); }
  }
  function edgeKinds(E) {
    var W = G.world, cfg = G.cfg;
    if (E.type === "star") return ["saucer"];
    if (E.type === "trail") return ["bike"];
    if (E.type === "gravel") return Math.random() < 0.5 ? ["tractor", "pickup"] : null;
    if (E.type === "road") return cfg.farm ? ["combine", "combine", "tractor", "haywagon", "pickup", "car"] : ["car", "car", "pickup", "tractor", "haywagon", "delvan", "bus", "combine"];
    if (W.space) return ["saucer"];
    return ["car", "car", "car", "pickup", "delvan", "bus", "sheriff"];
  }
  function spawnTraffic() {
    var W = G.world, P = G.players[(Math.random() * G.players.length) | 0];
    // look for a road 110..260 m away, preferably ahead
    var a = P.h + (Math.random() - 0.5) * 3.2, d = 110 + Math.random() * 150, q = W.nearRoad(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, 70);
    if (!q) return;
    var E = q.e; if (W.closed[E.i]) return;
    var kinds = edgeKinds(E); if (!kinds) return;
    var kind = LT.pick(kinds), K = TKIND[kind];
    if (kind === "bike") { var nb = 0; G.traffic.forEach(function (t) { if (t.K.bike) nb++; }); if (nb >= 5) return; }
    if ((G.tcount[K.model] || 0) >= TMAX) return;
    var dir = Math.random() < 0.5 ? 1 : -1, t = { K: K, kind: kind, e: E, t: q.t, dir: dir, v: K.v * (0.85 + Math.random() * 0.3), off: 0, offT: 0, x: 0, z: 0, h: 0, bump: 0, near: 0, hop: 0, color: PAINTS[(Math.random() * PAINTS.length) | 0], spin: 0, cur: 0 };
    for (var i = 0; i < G.traffic.length; i++) { var o = G.traffic[i]; if (o.e === E && o.dir === dir && Math.abs(o.t - t.t) < 14) return; }
    placeT(t); t.h = Math.atan2(E.dx * dir, E.dz * dir);
    for (i = 0; i < G.players.length; i++) if (Math.hypot(G.players[i].x - t.x, G.players[i].z - t.z) < 90) return;
    G.traffic.push(t);
  }
  function placeT(t) {
    var E = t.e, lane = (E.type === "hwy" ? E.w * 0.3 : E.w * 0.24) * (t.K.bike ? 0.5 : 1) + t.off;
    t.x = E.a.x + E.dx * t.t + E.rx * lane * t.dir; t.z = E.a.z + E.dz * t.t + E.rz * lane * t.dir;
  }
  function updateTraffic(dt) {
    var W = G.world, list = G.traffic, want = Math.round((LT.isTouch ? 8 : 12) * (G.cfg.traffic || 0.6));
    if (G.cfg.noTraffic) want = 0;
    G.spawnT = (G.spawnT || 0) - dt;
    if (list.length < want && G.spawnT <= 0) { G.spawnT = 0.25; spawnTraffic(); }
    for (var i = list.length - 1; i >= 0; i--) {
      var t = list[i], E = t.e, speed = t.v, far = true, j, P;
      // slow for whoever is just ahead
      for (j = 0; j < list.length; j++) { var o = list[j]; if (o !== t && o.e === E && o.dir === t.dir) { var gap = (o.t - t.t) * t.dir; if (gap > 0 && gap < 9 + t.K.r + o.K.r) speed = Math.min(speed, o.cur * 0.9); } }
      for (j = 0; j < G.players.length; j++) {
        P = G.players[j]; var dx = P.x - t.x, dz = P.z - t.z, dist = Math.hypot(dx, dz);
        if (dist < 330) far = false;
        var ahead = dx * Math.sin(t.h) + dz * Math.cos(t.h), side = Math.abs(dx * Math.cos(t.h) - dz * Math.sin(t.h));
        if (ahead > 0 && ahead < 10 + t.K.r && side < 2.2 && P.y < 2) speed = Math.min(speed, Math.max(0, Math.abs(P.speed) - 2));
        // bikes hop out of the way
        if (t.K.bike && dist < 15 && t.offT <= 0) { t.offT = 3; t.hop = 0.6; Sfx.play("bell"); if (Math.random() < 0.4) LT.J.say("laurel", LT.pick(LT.CHAT.bike)); }
        // bump or close call
        var rr = t.K.r + P.radius;
        if (P.truck && !t.K.bike) {        // the Smash Truck drives right over traffic: the car squashes flat, pops back up and nobody minds
          if (dist < rr + 0.4 && P.y < 3) { P.overT = 0.22; if (t.bump <= 0) { t.bump = 1.2; t.sq = 1; Sfx.play("boing"); P.susV = 3.5; G.addPuff(t.x, 1, t.z, 0x3ddc4a, 6, 5); LT.J.stunt(P, "smash", 1); } }
        } else if (dist < rr && P.y < 2.2 && !t.K.bike) {
          var nx = dx / (dist || 1), nz = dz / (dist || 1), vn = P.vx * nx + P.vz * nz;
          P.x += nx * (rr - dist); P.z += nz * (rr - dist);
          if (vn < 0) { P.vx -= nx * vn * 1.5; P.vz -= nz * vn * 1.5; P.speed *= LT.save.own.bubble ? 0.75 : 0.55; }
          if (t.bump <= 0) { t.bump = 1.2; t.offT = 2.5; t.spin = (Math.random() < 0.5 ? 1 : -1) * 5; LT.J.bump(P, 9, "traffic"); }
        } else if (dist < rr + 2.4 && t.near <= 0 && Math.abs(P.speed) > 14 && t.bump <= 0 && !t.K.bike && !P.fly) { t.near = 3; t.nearP = P; t.nearT = 0.25; }
      }
      if (t.near > 0) { t.near -= dt; if (t.nearT > 0) { t.nearT -= dt; if (t.nearT <= 0 && t.bump <= 0) LT.J.stunt(t.nearP, "near", 1); } }
      if (t.bump > 0) t.bump -= dt;
      if (t.sq > 0) t.sq -= dt / 0.9;
      if (t.offT > 0) { t.offT -= dt; t.off += ((E.w * 0.3 + 1.5) - t.off) * Math.min(1, dt * 5); } else t.off += (0 - t.off) * Math.min(1, dt * 2);
      if (t.hop > 0) t.hop -= dt;
      t.cur += (speed - t.cur) * Math.min(1, dt * 3);
      t.t += t.cur * t.dir * dt;
      if (t.t > E.len || t.t < 0) {
        var n = t.t > E.len ? E.b : E.a, opts = [];
        for (j = 0; j < n.edges.length; j++) { var e2 = n.edges[j]; if (e2 === E || W.closed[e2.i]) continue; var bikeOk = e2.type === "trail"; if (t.K.bike ? bikeOk : (!bikeOk && (e2.type !== "gravel" || t.kind === "tractor" || t.kind === "pickup"))) opts.push(e2); }
        if (!opts.length) { t.dir = -t.dir; t.t = LT.clamp(t.t, 0, E.len); }
        else { var ne = LT.pick(opts); t.e = ne; if (ne.a === n) { t.dir = 1; t.t = 0.01; } else { t.dir = -1; t.t = ne.len - 0.01; } E = ne; }
      }
      placeT(t);
      var th = Math.atan2(E.dx * t.dir, E.dz * t.dir); t.h += LT.angDiff(th, t.h) * Math.min(1, dt * 4);
      if (far) { list.splice(i, 1); }
    }
    // draw them
    var cnt = G.tcount, k, wn = 0; for (k in cnt) cnt[k] = 0;
    for (i = 0; i < list.length; i++) {
      t = list[i]; var ims = G.tmesh[t.K.model]; if (!ims) continue; var idx = cnt[t.K.model] || 0; cnt[t.K.model] = idx + 1;
      var y = t.K.hover ? 0.5 + Math.sin(G.time * 3 + i) * 0.15 : t.hop > 0 ? Math.sin((0.6 - t.hop) / 0.6 * Math.PI) * 1.2 : 0, hh = t.h + (t.bump > 0 ? Math.sin(t.bump * 9) * 0.5 * t.bump : 0);
      _e.set(0, hh, t.bump > 0 ? Math.sin(t.bump * 14) * 0.12 : 0); _q.setFromEuler(_e); _p.set(t.x, y, t.z); _s.set(1, 1, 1);
      if (t.sq > 0) { var sy = t.sq > 0.3 ? 0.3 : 1 - t.sq / 0.3 * 0.7 + Math.sin((1 - t.sq / 0.3) * Math.PI) * 0.25; _s.set(1 + (1 - sy) * 0.25, sy, 1 + (1 - sy) * 0.12); }
      _m.compose(_p, _q, _s);
      for (j = 0; j < ims.length; j++) { ims[j].setMatrixAt(idx, _m); if (ims[j].userData.tinted) { _c.set(t.color); ims[j].setColorAt(idx, _c); } }
      var info = LT.KITINFO[t.K.model], wh = info && info.wheels;
      if (wh && G.twheel && !t.K.hover) for (var w = 0; w < wh.length && wn < 120; w++) {
        var cs = Math.cos(hh), sn = Math.sin(hh), wx = wh[w][0], wz = wh[w][2];
        _p.set(t.x + wx * cs + wz * sn, wh[w][1], t.z - wx * sn + wz * cs); _e.set(t.t * 2.5 * t.dir, hh, 0); _q.setFromEuler(_e); _s.set(wh[w][3] / 0.3, wh[w][1] / 0.4, wh[w][1] / 0.4); _m.compose(_p, _q, _s);
        for (j = 0; j < G.twheel.length; j++) G.twheel[j].setMatrixAt(wn, _m); wn++;
      }
    }
    for (k in G.tmesh) { var c2 = cnt[k] || 0; G.tmesh[k].forEach(function (im) { im.count = c2; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }); }
    if (G.twheel) G.twheel.forEach(function (im) { im.count = wn; im.instanceMatrix.needsUpdate = true; });
  }
  G.pullOver = function (P, range) {      // the horn: traffic ahead moves to the side
    var n = 0;
    G.traffic.forEach(function (t) { var dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz); if (d < range && dx * Math.sin(P.h) + dz * Math.cos(P.h) > -4) { t.offT = 4; n++; } });
    return n;
  };

  // ------------------------------------------------------------------ students crossing the street, parade people
  function updateCrowds(dt) {
    if (!G.pmesh) return;
    var W = G.world, n = 0, i, j;
    for (i = 0; i < G.crowds.length; i++) {
      var C = G.crowds[i]; C.phase += dt;
      var cyc = C.phase % 16, across = cyc < 6 ? cyc / 6 : cyc < 8 ? 1 : cyc < 14 ? 1 - (cyc - 8) / 6 : 0, E = C.e, half = E.w / 2 + 2.5;
      for (j = 0; j < C.n; j++) {
        var lag = LT.clamp(across * 1.25 - j * 0.03, 0, 1), u = -half + lag * half * 2, along = C.t + (j % 4 - 1.5) * 1.3 + Math.sin(j * 7) * 0.5;
        var x = E.a.x + E.dx * along + E.rx * u, z = E.a.z + E.dz * along + E.rz * u, hop = C.hop[j] > 0 ? Math.sin(C.hop[j] / 0.5 * Math.PI) * 1.4 : 0, walking = lag > 0 && lag < 1;
        if (C.hop[j] > 0) C.hop[j] -= dt;
        for (var p = 0; p < G.players.length; p++) {
          var P = G.players[p], d = Math.hypot(P.x - x, P.z - z);
          if (d < P.radius + 0.6 && P.y < 1.5) { if (C.hop[j] <= 0) { C.hop[j] = 0.5; Sfx.play("boing"); if (!P.truck) LT.J.crowd(P); } if (Math.abs(P.speed) > 5 && !P.truck) P.speed *= 0.86; }
        }
        _e.set(0, Math.atan2(E.rx * (cyc < 8 ? 1 : -1), E.rz * (cyc < 8 ? 1 : -1)), walking ? Math.sin(G.time * 9 + j) * 0.08 : 0); _q.setFromEuler(_e);
        _p.set(x, hop + (walking ? Math.abs(Math.sin(G.time * 9 + j)) * 0.1 : 0), z); _s.set(1, 0.92 + (j % 3) * 0.06, 1); _m.compose(_p, _q, _s);
        for (var k = 0; k < G.pmesh.length; k++) { G.pmesh[k].setMatrixAt(n, _m); if (G.pmesh[k].userData.tinted) { _c.set(PAINTS[(j + i * 3) % PAINTS.length]); G.pmesh[k].setColorAt(n, _c); } }
        n++;
      }
    }
    G.pmesh.forEach(function (im) { im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  }

  // ------------------------------------------------------------------ coins and music notes on the road
  function pickSprite(type) {
    var m = new T.SpriteMaterial({ map: LT.tex("sprites/it-" + type, false), color: LT.tex("sprites/it-" + type, false) ? 0xffffff : (type === "coin" ? 0xffd23a : 0x8a4ad8), depthWrite: false });
    var s = new T.Sprite(m); s.scale.set(1.9, 1.9, 1); return s;
  }
  G.addPick = function (type, x, z, keep) { var s = pickSprite(type); s.position.set(x, 1.5, z); G.dyn.add(s); var p = { type: type, x: x, z: z, s: s, keep: !!keep, id: null }; G.picks.push(p); return p; };
  function updatePicks(dt) {
    var W = G.world, i, P;
    G.pickT = (G.pickT || 0) - dt;
    var loose = 0; for (i = 0; i < G.picks.length; i++) if (!G.picks[i].keep) loose++;
    if (G.pickT <= 0 && loose < 9 && !G.cfg.noPicks) {
      G.pickT = 0.6; P = G.players[(Math.random() * G.players.length) | 0];
      var a = P.h + (Math.random() - 0.5) * 1.6, d = 60 + Math.random() * 100, q = W.nearRoad(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, 50);
      if (q && !W.closed[q.e.i]) {
        var E = q.e, lane = (Math.random() - 0.5) * E.w * 0.6, type = LT.J.wantNotes() ? "note" : "coin", nrun = type === "note" ? 4 : 3;
        for (var r = 0; r < nrun; r++) { var t = LT.clamp(q.t + r * 6, 2, E.len - 2); G.addPick(type, E.a.x + E.dx * t + E.rx * lane, E.a.z + E.dz * t + E.rz * lane); }
      }
    }
    for (i = G.picks.length - 1; i >= 0; i--) {
      var k = G.picks[i], gone = false; if (!k.ground) k.s.position.y = 1.5 + Math.sin(G.time * 4 + k.x) * 0.25;
      var near = false;
      for (var j = 0; j < G.players.length; j++) {
        P = G.players[j]; var dd = Math.hypot(P.x - k.x, P.z - k.z); if (dd < 300) near = true;
        if (dd < (P.fly ? 4 : P.truck ? 3.3 : 2.6) && (P.y < 3.5 || P.fly)) { LT.J.picked(P, k); gone = true; break; }
      }
      if (gone || (!near && !k.keep)) { if (k.sh) G.dyn.remove(k.sh); G.dyn.remove(k.s); k.s.material.dispose(); G.picks.splice(i, 1); }
    }
  }
  // loose props for challenges (trash cans, cones...): they fly and pop back
  G.addProp = function (model, x, z, rot) { var o = LT.kitObject(model); o.position.set(x, 0, z); o.rotation.y = rot || 0; G.dyn.add(o); var p = { o: o, x: x, z: z, t: 0, model: model, r: 0.9 }; G.props.push(p); return p; };
  function updateProps(dt) {
    for (var i = 0; i < G.props.length; i++) {
      var p = G.props[i];
      if (p.t > 0) {
        p.t += dt; var u = p.t / 1.2;
        if (p.t < 1.2) { p.o.position.set(p.x + p.vx * u * 3, 4 * u * (1 - u) * 3.2, p.z + p.vz * u * 3); p.o.rotation.x = u * 12; }
        else if (p.t < 2.4) p.o.visible = false; else { p.t = 0; p.o.visible = true; p.o.position.set(p.x, 0, p.z); p.o.rotation.x = 0; }
        continue;
      }
      for (var j = 0; j < G.players.length; j++) { var P = G.players[j]; if (Math.hypot(P.x - p.x, P.z - p.z) < P.radius + p.r && P.y < 2) { p.t = 0.001; p.vx = P.vx * 0.1; p.vz = P.vz * 0.1; Sfx.play("boing"); LT.J.knocked(P, p.model, true); } }
    }
  }

  // ------------------------------------------------------------------ starting and stopping a drive
  G.start = function (cfg) {
    G.stop();
    G.cfg = cfg; G.time = 0; G.running = true; G.paused = false;
    var W = G.world = LT.getWorld(cfg.world || "ohio"); G.scene.add(W.group); W.setClosed(cfg.closed || []); W.temp.length = 0;
    G.setSky(cfg.sky || (W.space ? "space" : "morning"));
    G.figs = {}; buildTraffic();
    G.crowds = (cfg.noCrowds ? [] : W.crowdSites).map(function (c, i) { return { e: c.e, t: c.t, n: 9, phase: i * 5, hop: new Float32Array(9) }; });
    var st = cfg.start || LT.J.startSpot(cfg, 0), n = cfg.two ? 2 : 1;
    for (var i = 0; i < n; i++) { var sp = i ? LT.J.startSpot(cfg, 1) : st; var P = G.makePlayer(i, sp[0], sp[1], sp[2]); camera(P, 0.016, true); }
    LT.J.begin(cfg);
    if (LT.Smash) LT.Smash.started(G.players[0]);
  };
  G.stop = function () {
    G.running = false;
    if (G.world) G.scene.remove(G.world.group);
    if (G.dyn) { for (var i = G.dyn.children.length - 1; i >= 0; i--) { var o = G.dyn.children[i]; G.dyn.remove(o); if (o.isInstancedMesh) o.dispose(); } }
    G.players.length = 0; G.traffic.length = 0; G.picks.length = 0; G.props.length = 0; G.tmesh = {}; G.twheel = null; G.pmesh = null; G.crowds = [];
    Sfx.engine(0, false);
  };

  // after shopping in the middle of a free drive: build the van again with the new parts
  G.refit = function () {
    G.players.forEach(function (P) {
      G.dyn.remove(P.van); G.dyn.remove(P.shadow); G.dyn.remove(P.arrow);
      var sv = LT.save; P.veh = LT.Smash ? LT.Smash.pick(G.cfg) : LT.SHOP.vehicles.filter(function (v) { return v.id === sv.veh; })[0] || LT.SHOP.vehicles[0];
      P.van = makeVehicle(P); G.dyn.add(P.van);
      P.air = false; P.vy = 0; P.lift = 0; P.sus = 0; P.susV = 0; P.clear = 0; P.beamT = 0; P.y = P.fly ? 3 : G.world.heightAt(P.x, P.z);
      LT.J.jobs.forEach(function (j) { if (j.state === "riding" && j.P === P && j.fig) { var s = P.seats && P.seats[j.seat]; if (s && j.seat) { P.body.add(j.fig.root); j.fig.root.visible = true; j.fig.root.position.set(s[0], s[1] - j.fig.sitY, s[2]); } else j.fig.root.visible = false; } });
    });
    if (LT.Smash) LT.Smash.started(G.players[0], true);
  };

  G.frame = function (dt) {
    if (!G.running) return;
    var W = G.world, i, P;
    if (!G.paused) {
      G.time += dt;
      var locked = LT.J.locked();
      for (i = 0; i < G.players.length; i++) {
        P = G.players[i];
        var d = In.drive(i, !!G.cfg.two);
        if (locked) { d = { steer: 0, gas: 0, brake: 0, drift: false, boost: false, hopHit: false, honkHit: false, gadHit: false }; P.speed *= Math.max(0, 1 - dt * 4); }
        drive(P, d, dt); camera(P, dt);
        // the arrow
        P.guideT -= dt;
        if (P.guideT <= 0) { P.guideT = 0.25; LT.J.aim(P); }
        if (P.target) {
          var ah = Math.atan2(P.gx - P.x, P.gz - P.z);
          P.arrowH = P.arrowH === undefined ? ah : P.arrowH + LT.angDiff(ah, P.arrowH) * Math.min(1, dt * 8);
          P.arrow.visible = true; P.arrow.position.set(P.x, P.y + (P.truck ? 6.4 : P.fly ? 5 : 4.1) + Math.sin(G.time * 5) * 0.12, P.z); P.arrow.rotation.set(0.95, P.camH, 0); P.arrowIn.rotation.y = P.arrowH - P.camH;
        } else P.arrow.visible = false;
      }
      var hp = In.helper(); if (hp && !G.cfg.two && G.players[0]) { if (hp.honk) LT.J.honk(G.players[0]); if (hp.gadget) LT.J.gadget(G.players[0]); if (hp.boost) In.t.boost = true; else if (In.t.boost && !In.t._b) In.t.boost = false; }
      updateTraffic(dt); updateCrowds(dt); updatePicks(dt); updateProps(dt);
      W.update(dt, G.time);
      LT.J.update(dt);
      // puffs
      var pos = G.puffs.geometry.attributes.position;
      for (i = 0; i < G.puff.length; i++) { var f = G.puff[i]; if (f.t > 0) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy -= 6 * dt; pos.setXYZ(i, f.x, f.t > 0 ? f.y : -99, f.z); } }
      pos.needsUpdate = true;
      P = G.players[0];
      if (P) Sfx.engine(Math.min(1, Math.abs(P.speed) / 40), true);
    }
    // draw
    var R = G.renderer, n = G.players.length;
    for (i = 0; i < n; i++) {
      P = G.players[i];
      var vx = n === 2 ? (i * G.vw / 2) | 0 : 0, vw = n === 2 ? (G.vw / 2) | 0 : G.vw;
      R.setViewport(vx, 0, vw, G.vh); R.setScissor(vx, 0, vw, G.vh); R.setScissorTest(n === 2);
      var asp = vw / G.vh; if (Math.abs(P.cam.aspect - asp) > 0.001) { P.cam.aspect = asp; P.cam.updateProjectionMatrix(); }
      G.sky.position.copy(P.cam.position);
      if (G.world.cullFar) G.world.cullFar(P.cam.position.x, P.cam.position.z, G.scene.fog.far + 40);
      if (G.fall.visible) {
        G.fall.position.set(P.cam.position.x + Math.sin(P.h) * 14, P.cam.position.y, P.cam.position.z + Math.cos(P.h) * 14);
        if (!G.paused && i === 0) { var fp = G.fall.geometry.attributes.position, sp = G.skyDef.fall === "snow" ? 5 : 30; for (var q = 0; q < fp.count; q++) { var yy = fp.getY(q) - sp * dt; if (yy < -8) yy += 38; fp.setY(q, yy); } fp.needsUpdate = true; }
      }
      for (var j = 0; j < n; j++) G.players[j].arrow.visible = G.players[j].arrow.visible && (j === i || n === 1);
      R.render(G.scene, P.cam);
      if (n === 2) for (j = 0; j < n; j++) G.players[j].arrow.visible = !!G.players[j].target;
    }
  };
})();
