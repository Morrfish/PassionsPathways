// Laurel's Mack Attack Taxi: Smash Mode. The family library's secret code (COURTNEE SMASH) opens two purple-and-green rides in
// Uncle Courtnee's Garage: the Smash Truck (a giant monster truck, turbo never runs out, drives over traffic) and the Smash
// Saucer (it flies). Both are built here in code from simple shapes plus the kit's pickup body and wheel, so nothing new is
// downloaded. Nothing in this file shows or changes anything while Smash Mode is locked.
(function () {
  "use strict";
  var LT = window.LT, T = THREE, PURPLE = "#7b2ff7", GREEN = "#3ddc4a", KEY = "mfg-smash";
  var S = LT.Smash = { PURPLE: PURPLE, GREEN: GREEN, pics: {}, swapped: false };

  // ---------------------------------------------------------------- is it unlocked?
  // The library and all six games share the key "mfg-smash" = "1". ?smash=1 turns it on for a test (nothing is saved),
  // ?smash=0 turns it off.
  var force = null, mem = false;
  (function () { var m = /[?&]smash(?:=([^&]*))?(?:&|$)/.exec(location.search); if (m) force = m[1] !== "0"; })();
  S.on = function () {
    if (force !== null) return force;
    if (mem) return true;
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  };
  S.unlock = function () { mem = true; if (force === false) force = null; try { localStorage.setItem(KEY, "1"); } catch (e) { } };
  S.check = function (text) { return String(text || "").toUpperCase().replace(/[^A-Z]/g, "") === "COURTNEESMASH"; };

  // ---------------------------------------------------------------- the two rides
  // "fixed" numbers are used as they are: the garage upgrades do not change a Smash ride.
  S.VEH = [
    { id: "smashtruck", name: "Smash Truck", model: "pickup", smash: "truck", cost: 0, speed: 1.4, grip: 1.2, off: 1, seats: 6, paint: PURPLE,
      fixed: { vmax: 40, acc: 26, brk: 58, grip: 9.5, turn: 2.15, boost: 1.4 },
      text: "A giant monster truck. Its turbo never runs out, and it drives right over traffic.",
      stats: [["Speed", 5], ["Off road", 5], ["Seats", 6]], extra: "Turbo: never runs out" },
    { id: "smashship", name: "Smash Saucer", model: "saucer", smash: "ship", fly: 1, hover: 1, cost: 0, speed: 1.3, grip: 1.3, seats: 6, paint: PURPLE,
      fixed: { vmax: 37, acc: 22, brk: 48, grip: 7.5, turn: 2.3, boost: 1.3 },
      text: "It flies over houses, fields and traffic. Slow down over a ring to beam people up.",
      stats: [["Speed", 5], ["Flying", 5], ["Seats", 6]], extra: "Hop = up, Drift = down" }
  ];
  S.vehicles = function () { return S.on() ? LT.SHOP.vehicles.concat(S.VEH) : LT.SHOP.vehicles; };
  // Smash rides are for Free Drive, Endless Day and Two Players. Story days and errand challenges are driven in the Family Van
  // (their stars stay fair, and the challenges are built around a car that has to steer, hop and squeeze past traffic).
  S.allowed = function (cfg) { return !(cfg && (cfg.mode === "story" || cfg.mode === "chal")); };
  S.pick = function (cfg) {
    var id = LT.save.veh, all = LT.SHOP.vehicles.concat(S.VEH), v = all.filter(function (o) { return o.id === id; })[0] || all[0];
    S.swapped = false;
    if (v.smash && (!S.on() || !S.allowed(cfg))) { S.swapped = S.on(); v = LT.SHOP.vehicles[0]; }
    return v;
  };
  S.tip = function (P) {
    if (S.swapped) return "Smash rides wait in the garage on story days and challenges. Today Laurel drives the Family Van.";
    if (!P) return "";
    var pad = LT.In.last === "pad", touch = LT.In.last === "touch" || (!pad && document.documentElement.classList.contains("touch"));
    if (P.fly) return "Smash Saucer: fly over anything! Slow down over a ring and it beams people up. Fly higher with " + (touch ? "Up, lower with Down." : pad ? "RB, lower with X." : "J, lower with Space.");
    if (P.truck) return "Smash Truck: hold " + (touch ? "Boost" : pad ? "Y" : "Shift") + " as long as you like, the turbo never runs out. Drive right over the traffic!";
    return "";
  };
  // after a drive starts (or the ride was changed in the garage): the touch buttons say what they do in this ride
  S.started = function (P) {
    var h = document.getElementById("tHop"), d = document.getElementById("tDrift"), fly = !!(P && P.fly);
    if (h) h.textContent = fly ? "Up" : "Hop"; if (d) d.textContent = fly ? "Down" : "Drift";
    var hud = document.getElementById("hud"); if (hud) hud.classList.toggle("smash", !!(P && P.truck));
  };

  // ---------------------------------------------------------------- building them
  function lam(color, extra) { var o = { color: color }; if (extra) for (var k in extra) o[k] = extra[k]; return new T.MeshLambertMaterial(o); }
  function mesh(geo, mat, x, y, z, parent) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(m); return m; }

  // Painted textures are optional: tex/smash-truck-paint.webp (a green zigzag and stars with a see-through background, laid over
  // the truck's own purple on both sides and the hood) and tex/smash-saucer-hull.webp (hull plates, looked at from above).
  // They are used when listed in sprites/have.js and the file loads; until then, and if it is missing, the flat colours stay.
  var texWait = {};
  function paintTex(path, done) {
    if (!LT.HAVE || !LT.HAVE[path]) return;
    var w = texWait[path];
    if (w) { if (w.tex) done(w.tex); else if (w.cbs) w.cbs.push(done); return; }
    w = texWait[path] = { cbs: [done] };
    var url = (LT.PACK && LT.PACK[path + ".webp"]) || (path + ".webp?v=" + LT.ARTV);
    new T.TextureLoader().load(url, function (t) {
      t.colorSpace = T.SRGBColorSpace; t.anisotropy = LT.isTouch ? 4 : 8; w.tex = t;
      var c = w.cbs; w.cbs = null; c.forEach(function (f) { try { f(t); } catch (e) { if (window.console) console.warn("smash texture", e && e.message); } });
    }, undefined, function () { w.cbs = null; });
  }
  function uvBox(g, u0, u1, v0, v1) { var a = g.attributes.uv; for (var i = 0; i < a.count; i++) a.setXY(i, u0 + a.getX(i) * (u1 - u0), v0 + a.getY(i) * (v1 - v0)); a.needsUpdate = true; return g; }

  function truck(P, grp, body) {
    var two = P.idx === 1, c1 = two ? "#2fb83c" : PURPLE, c2 = two ? "#9a5cff" : GREEN, sc = 1.3, R = 1.28, lift = 1.55;
    var dark = lam(0x2a2a33), trim = lam(c2), chrome = lam(0xdfe6ee);
    // the pickup body from the kit, bigger, sitting high on its frame
    var cab = LT.kitObject("pickup", { paint: c1 }); cab.scale.setScalar(sc); cab.position.y = lift; body.add(cab);
    mesh(new T.BoxGeometry(1.7, 0.34, 5.6), trim, 0, lift + 0.42, 0, body);                         // frame rails
    mesh(new T.BoxGeometry(2.9, 0.3, 0.34), trim, 0, lift + 0.5, 3.5, body);                        // bumpers
    mesh(new T.BoxGeometry(2.9, 0.3, 0.34), trim, 0, lift + 0.5, -3.5, body);
    mesh(new T.BoxGeometry(0.9, 0.24, 1.0), trim, 0, lift + 1.36 * sc - 0.3, 2.0, body);            // hood scoop
    var stripes = [];
    for (var sd = -1; sd <= 1; sd += 2) {
      stripes.push(mesh(new T.BoxGeometry(0.06, 0.2, 3.6), trim, sd * (1.045 * sc + 0.03), lift + 1.05, 0.2, body));   // a green stripe down each side
      mesh(new T.CylinderGeometry(0.11, 0.11, 1.5, 8), chrome, sd * 0.62, lift + 2.75, -0.55, body);     // exhaust stacks behind the cab
    }
    var bar = mesh(new T.TorusGeometry(1.0, 0.09, 6, 14, Math.PI), trim, 0, lift + 1.85, -0.9, body);    // roll bar
    bar.scale.set(1.05, 1.0, 1);
    for (var k = -1.5; k <= 1.5; k++) mesh(new T.SphereGeometry(0.15, 8, 6), new T.MeshBasicMaterial({ color: 0xfff6b0 }), k * 0.42, lift + 2.93, -0.9, body);   // lights on the bar
    if (!two) paintTex("tex/smash-truck-paint", function (t) {       // the painted zigzag takes the place of the plain stripes
      t.wrapS = T.MirroredRepeatWrapping; t.needsUpdate = true;
      var dm = new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      stripes.forEach(function (o) { o.visible = false; });
      for (var s3 = -1; s3 <= 1; s3 += 2) mesh(uvBox(new T.PlaneGeometry(6.2, 0.98), 0, 3, 0.14, 0.86), dm, s3 * (1.05 * sc + 0.025), lift + 1.17, 0, body).rotation.y = s3 * Math.PI / 2;
      mesh(uvBox(new T.PlaneGeometry(2.5, 1.75), 0, 1, 0.14, 0.86), dm, 0, lift + 1.3 * sc + 0.02, 2.33, body).rotation.x = -Math.PI / 2;   // and runs across the hood
      mesh(uvBox(new T.PlaneGeometry(2.3, 1.7), 0, 1, 0.14, 0.86), dm, 0, lift + 2.08 * sc + 0.02, 0.33, body).rotation.x = -Math.PI / 2;    // and the cab roof, which is what the driver sees most
    });
    // axles and springs stay with the wheels; the body bounces above them
    var wz = 2.1, wx = 1.85;
    [wz, -wz].forEach(function (z) {
      var ax = mesh(new T.CylinderGeometry(0.16, 0.16, wx * 2, 8), dark, 0, R, z, grp); ax.rotation.z = Math.PI / 2;
      for (var s2 = -1; s2 <= 1; s2 += 2) mesh(new T.CylinderGeometry(0.13, 0.13, lift + 0.4 - R + 0.3, 8), trim, s2 * 0.95, (R + lift + 0.5) / 2, z, grp);
    });
    [[-wx, wz], [wx, wz], [-wx, -wz], [wx, -wz]].forEach(function (w) {
      var o = LT.kitObject("wheel", { tint: c2 }); o.position.set(w[0], R, w[1]); o.scale.set(0.95 / 0.3, R / 0.4, R / 0.4); grp.add(o); P.wheels.push(o);
    });
    P.truck = true; P.wheelR = R;
    return { size: [4.6, 4.3, 7.2], top: 4.3, radius: 2.0, seats: null, wheels: [] };
  }

  function ship(P, grp, body) {
    var two = P.idx === 1, c1 = two ? "#2fb83c" : PURPLE, c2 = two ? "#9a5cff" : GREEN, y0 = 0.6;
    var hullM = lam(c1), trim = lam(c2, { emissive: c2, emissiveIntensity: 0.35 });
    var pts = [[0.01, -0.58], [1.0, -0.52], [2.55, -0.08], [2.85, 0.1], [2.6, 0.26], [1.3, 0.58], [0.01, 0.66]].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var hull = mesh(new T.LatheGeometry(pts, 28), hullM, 0, y0, 0, body);
    if (!two) paintTex("tex/smash-saucer-hull", function (t) {       // painted hull plates, laid flat from above so they are not stretched
      t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true;
      var p = hull.geometry.attributes.position, u = hull.geometry.attributes.uv;
      for (var i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / 5.8, 0.5 + p.getZ(i) / 5.8);
      u.needsUpdate = true; hullM.map = t; hullM.color.set(0xffffff); hullM.needsUpdate = true;
    });
    var rim = mesh(new T.TorusGeometry(2.82, 0.17, 8, 28), trim, 0, y0 + 0.1, 0, body); rim.rotation.x = Math.PI / 2;
    var ring2 = mesh(new T.TorusGeometry(1.32, 0.1, 6, 22), trim, 0, y0 + 0.58, 0, body); ring2.rotation.x = Math.PI / 2;
    mesh(new T.SphereGeometry(1.22, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: 0xc8ffd4, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }), 0, y0 + 0.56, 0, body).renderOrder = 3;
    // lights going round underneath, and a glowing engine
    var spin = new T.Group(); spin.position.y = y0 - 0.2; body.add(spin); P.spinner = spin;
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; mesh(new T.SphereGeometry(0.17, 8, 6), new T.MeshBasicMaterial({ color: i % 2 ? 0xfff6b0 : 0x6dff7a }), Math.cos(a) * 2.05, 0, Math.sin(a) * 2.05, spin); }
    var glow = mesh(new T.CircleGeometry(0.95, 20), new T.MeshBasicMaterial({ color: 0x7dff8a, side: T.DoubleSide }), 0, y0 - 0.585, 0, body); glow.rotation.x = Math.PI / 2;
    // two tail fins and a nose light, so it is easy to see which way it points
    for (var sd = -1; sd <= 1; sd += 2) { var f = mesh(new T.BoxGeometry(0.14, 0.75, 1.1), trim, sd * 1.5, y0 + 0.78, -1.75, body); f.rotation.x = -0.35; }
    var nose = mesh(new T.ConeGeometry(0.3, 0.9, 10), trim, 0, y0 + 0.1, 2.95, body); nose.rotation.x = Math.PI / 2;
    // the beam that lifts people up
    var bg = new T.CylinderGeometry(0.55, 2.3, 1, 20, 1, true); bg.translate(0, -0.5, 0);
    var beam = new T.Mesh(bg, new T.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending }));
    beam.position.y = 0.05; beam.visible = false; beam.renderOrder = 4; grp.add(beam); P.beam = beam;
    P.fly = true;
    return { size: [5.6, 1.9, 5.6], top: 1.9, radius: 1.9, seats: [[0, y0 + 0.74, -0.05]], wheels: [] };
  }
  S.build = function (P, grp, body) { return P.veh.smash === "ship" ? ship(P, grp, body) : truck(P, grp, body); };

  // ---------------------------------------------------------------- pictures for the garage cards
  // A painted picture is used when it exists (sprites/veh-smashtruck.webp, sprites/veh-smashship.webp, listed in
  // sprites/have.js); until then the card shows a small photo of the 3D model, taken once when the game starts.
  S.pic = function (id) { return LT.img("veh-" + id) || S.pics[id] || null; };
  S.makePics = function (R) {
    if (!S.on() || S.pics.smashtruck || !R) return !!S.pics.smashtruck;
    var at = LT.tex("tex/atlas", false); if (at && !(at.image && at.image.width)) return false;      // the kit's paint sheet is still loading: try again in a moment
    try {
      var cv = R.domElement, w = Math.min(320, cv.width), h = Math.min(240, cv.height), pr = R.getPixelRatio(); if (w < 80 || h < 60) return true;
      var c2 = document.createElement("canvas"); c2.width = w; c2.height = h; var g = c2.getContext("2d");
      S.VEH.forEach(function (V) {
        if (LT.img("veh-" + V.id)) return;
        var sc = new T.Scene(); sc.background = new T.Color(0x2b1a4e);
        sc.add(new T.HemisphereLight(0xffffff, 0x6a5a9a, 2.3)); var d = new T.DirectionalLight(0xffffff, 2.4); d.position.set(0.6, 1, 0.8); sc.add(d);
        var fl = new T.Mesh(new T.CircleGeometry(6.5, 32), new T.MeshLambertMaterial({ color: 0x2f9e3c })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
        var P = { idx: 0, veh: V, wheels: [] }, grp = new T.Group(), body = new T.Group(); grp.add(body); S.build(P, grp, body);
        if (P.fly) grp.position.y = 1.6; grp.rotation.y = 0.75; sc.add(grp);
        var cam = new T.PerspectiveCamera(36, w / h, 0.1, 200);
        if (P.fly) { cam.position.set(3.2, 5.6, 9.6); cam.lookAt(0, 1.9, 0); } else { cam.position.set(4.2, 5.2, 12.2); cam.lookAt(0, 2.0, 0); }
        R.setScissorTest(true); R.setViewport(0, 0, w / pr, h / pr); R.setScissor(0, 0, w / pr, h / pr); R.render(sc, cam);
        g.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
        S.pics[V.id] = c2.toDataURL("image/webp", 0.86);
        sc.traverse(function (o) { if (o.isMesh && o.geometry && !o.userData.part) o.geometry.dispose(); });
      });
      R.setScissorTest(false); R.setViewport(0, 0, cv.width / pr, cv.height / pr); R.clear();
    } catch (e) { if (window.console) console.warn("smash pictures", e && e.message); }
    return true;
  };
})();
