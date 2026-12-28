// The picture: the band (illustrated 2D cut-outs, js/band.js) standing on the 3D stage at the venue, and the note highway in front of it
(function () {
  "use strict";
  var KG = window.KG, T = window.THREE;
  var St = KG.Stage = { ok: false };
  var renderer, sScene, sCam, hScene, hCam, W = 1, H = 1, vp = { x: 0, y: 0, w: 1, h: 1 };
  var LEN = 22, HW = 5;
  var texCache = {}, loader;
  var band = [], bandGroup, gearGroup, floorMat, beams = [], lights = [], crowd = [], fxPool = [], fogPuffs = [], rival = null, drummer = null, bandOpts = null, venueLight = [0xffffff, 0xffffff];
  var CAM = { y: 2.2, z: 3.2, ly: 1.0, fov: 36 }, lightCol = null, lightRaw = null, bst = {};
  var hw = { lanes: 5, notes: [], tails: [], targets: [], lines: [], sparks: [], dividers: [], surface: null, gemTex: [], starTex: [], rings: [] };
  var tmp = null, time = 0, tmp2 = T ? new T.Color() : null;
  function still0() { return KG.REDUCED; }

  function tex(name, onload) {
    if (texCache[name] !== undefined) return texCache[name];
    var url = KG.texURL(name);
    if (!url) return (texCache[name] = null);
    var t = loader.load(url, onload); t.colorSpace = T.SRGBColorSpace;
    return (texCache[name] = t);
  }
  function canvasTex(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function gemFallback(col, star) {
    return canvasTex(96, 96, function (g) {
      g.beginPath(); for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(48 + Math.cos(a) * 42, 48 + Math.sin(a) * 42); } g.closePath();
      g.fillStyle = star ? "#ffffff" : col; g.fill(); g.lineWidth = 7; g.strokeStyle = star ? col : "rgba(255,255,255,.85)"; g.stroke();
    });
  }

  St.init = function (canvas) {
    if (!T) return false;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !KG.TOUCH, alpha: true, powerPreference: "high-performance" }); }
    catch (e) { return false; }
    renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
    loader = new T.TextureLoader(); tmp = new T.Vector3(); lightCol = new T.Color(1, 1, 1); lightRaw = new T.Color(1, 1, 1);
    KG.Band.init(tex);
    // ---- the stage
    sScene = new T.Scene();
    sCam = new T.PerspectiveCamera(38, 1, 0.5, 80);
    sScene.add(new T.HemisphereLight(0xffffff, 0x554466, 1.5));
    var sun = new T.DirectionalLight(0xffffff, 1.7); sun.position.set(2, 8, 8); sScene.add(sun);
    for (var i = 0; i < 2; i++) { var pl = new T.PointLight(0xff66cc, 40, 30, 1.6); pl.position.set(i ? 5 : -5, 5, -6); sScene.add(pl); lights.push(pl); }
    floorMat = new T.MeshStandardMaterial({ color: 0x3a2a5a, roughness: 0.55, metalness: 0.1 });
    var floor = new T.Mesh(new T.BoxGeometry(26, 0.5, 9), floorMat); floor.position.set(0, -0.25, -9.2); sScene.add(floor); St.floor = floor;
    var lip = new T.Mesh(new T.BoxGeometry(26, 0.12, 0.2), new T.MeshStandardMaterial({ color: 0xf2c12e, roughness: 0.4, emissive: 0x4a3600 })); lip.position.set(0, -0.02, -4.7); sScene.add(lip);
    bandGroup = new T.Group(); gearGroup = new T.Group(); sScene.add(bandGroup, gearGroup);
    var coneG = new T.ConeGeometry(1.5, 9, 16, 1, true); coneG.translate(0, -4.5, 0);
    for (i = 0; i < 6; i++) {
      var b = new T.Mesh(coneG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      b.position.set(-7.5 + i * 3, 8.2, -9.5); sScene.add(b); beams.push(b);
    }
    var cm = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0xffffff });
    for (i = 0; i < 2; i++) {
      var c = new T.Mesh(new T.PlaneGeometry(16, 3.4), cm); c.position.set(0, -0.7 - i * 0.5, -3.6 + i * 0.7); c.renderOrder = 5 + i; sScene.add(c); crowd.push(c);
    }
    St.crowdMat = cm;
    for (i = 0; i < 8; i++) {
      var s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 4; sScene.add(s); fxPool.push({ s: s, life: 0, max: 1, vy: 0, grow: 0 });
    }
    // ---- the note highway
    hScene = new T.Scene();
    hCam = new T.PerspectiveCamera(50, 1, 0.5, 60);
    hCam.position.set(0, 4.3, 4.7); hCam.lookAt(0, 0, -6.5);
    var alpha = canvasTex(4, 128, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#000"); gr.addColorStop(0.3, "#fff"); gr.addColorStop(1, "#fff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    var sg = new T.PlaneGeometry(HW, LEN + 2); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, -(LEN + 2) / 2 + 2);
    hw.surface = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0x3a1a5a, transparent: true, alphaMap: alpha, opacity: 0.93, depthWrite: false }));
    hw.surface.renderOrder = 0; hScene.add(hw.surface);
    var railG = new T.BoxGeometry(0.14, 0.12, LEN + 2); railG.translate(0, 0.03, -(LEN + 2) / 2 + 2);
    var railM = new T.MeshBasicMaterial({ color: 0xffc928, transparent: true, alphaMap: canvasTex(4, 4, function (g) { g.fillStyle = "#fff"; g.fillRect(0, 0, 4, 4); }) });
    St.railM = railM;
    [-1, 1].forEach(function (sx) { var r = new T.Mesh(railG, railM); r.position.x = sx * (HW / 2 + 0.07); hScene.add(r); });
    var lineG = new T.PlaneGeometry(HW, 0.07); lineG.rotateX(-Math.PI / 2);
    for (i = 0; i < 14; i++) { var l = new T.Mesh(lineG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false })); l.position.y = 0.01; l.renderOrder = 1; hScene.add(l); hw.lines.push(l); }
    var hit = new T.Mesh(new T.PlaneGeometry(HW, 0.1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); hit.position.y = 0.012; hit.renderOrder = 1; hScene.add(hit);
    var divG = new T.PlaneGeometry(0.04, LEN + 2); divG.rotateX(-Math.PI / 2); divG.translate(0, 0.008, -(LEN + 2) / 2 + 2);
    var divM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
    for (i = 0; i < 4; i++) { var d = new T.Mesh(divG, divM); d.renderOrder = 1; hScene.add(d); hw.dividers.push(d); }
    var ringG = new T.RingGeometry(0.3, 0.44, 24); ringG.rotateX(-Math.PI / 2);
    var discG = new T.CircleGeometry(0.3, 24); discG.rotateX(-Math.PI / 2);
    for (i = 0; i < 5; i++) {
      var col = new T.Color(KG.LANE_COLORS[i]);
      var ring = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: col, depthWrite: false, transparent: true })); ring.position.y = 0.02; ring.renderOrder = 2;
      var disc = new T.Mesh(discG, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, depthWrite: false })); disc.position.y = 0.018; disc.renderOrder = 2;
      hScene.add(ring, disc); hw.targets.push({ ring: ring, disc: disc, flash: 0 });
      hw.gemTex.push(tex("tex/gem-" + i) || gemFallback(KG.LANE_COLORS[i], false));
      hw.starTex.push(tex("tex/gemstar-" + i) || gemFallback(KG.LANE_COLORS[i], true));
    }
    var slapG = new T.RingGeometry(0.46, 0.58, 20); slapG.rotateX(-Math.PI / 2);
    for (i = 0; i < 56; i++) {
      var sp = new T.Sprite(new T.SpriteMaterial({ map: hw.gemTex[0], transparent: true, depthWrite: false })); sp.visible = false; sp.renderOrder = 4; sp.center.set(0.5, 0.35);
      var rg = new T.Mesh(slapG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); rg.visible = false; rg.renderOrder = 3; rg.position.y = 0.03;
      hScene.add(sp, rg); hw.notes.push({ s: sp, ring: rg });
    }
    var tailG = new T.BoxGeometry(0.2, 0.06, 1); tailG.translate(0, 0.04, -0.5);
    for (i = 0; i < 20; i++) { var tl = new T.Mesh(tailG, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); tl.visible = false; tl.renderOrder = 3; hScene.add(tl); hw.tails.push(tl); }
    var sparkT = tex("tex/spark") || canvasTex(64, 64, function (g) { var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,220,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    for (i = 0; i < 8; i++) { var sk = new T.Sprite(new T.SpriteMaterial({ map: sparkT, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sk.visible = false; sk.renderOrder = 6; hScene.add(sk); hw.sparks.push({ s: sk, life: 0 }); }
    St.ok = true;
    St.resize();
    return true;
  };

  St.resize = function () {
    if (!renderer) return;
    var el = renderer.domElement; W = el.clientWidth || window.innerWidth; H = el.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, KG.TOUCH ? 1.5 : 2));
    renderer.setSize(W, H, false);
    var portrait = H > W * 1.05;
    // where the highway is drawn: a box at the bottom middle of the screen
    vp.h = Math.round(portrait ? Math.min(H * 0.62, W * 1.3) : H * 0.7);
    vp.w = Math.round(Math.min(W, vp.h * (portrait ? 1.0 : 1.45)));
    vp.x = Math.round((W - vp.w) / 2); vp.y = 0;
    hCam.aspect = vp.w / vp.h;
    // keep the whole width of the highway inside the box on narrow screens
    hCam.fov = hCam.aspect < 0.9 ? 62 : 50; hCam.updateProjectionMatrix();
    sCam.aspect = W / H; sCam.fov = CAM.fov;
    sCam.position.set(0, CAM.y, CAM.z); sCam.lookAt(0, CAM.ly, -8);
    sCam.clearViewOffset(); sCam.updateProjectionMatrix();
    St.layoutBand();
  };
  // where the lanes cross the hit line on the screen (CSS pixels): { left, width, y }
  St.padRect = function () {
    hCam.updateMatrixWorld();
    var a = new T.Vector3(-HW / 2, 0, 0).project(hCam), b = new T.Vector3(HW / 2, 0, 0).project(hCam);
    var x0 = vp.x + (a.x + 1) / 2 * vp.w, x1 = vp.x + (b.x + 1) / 2 * vp.w, y = H - (vp.y + (a.y + 1) / 2 * vp.h);
    return { left: x0, width: x1 - x0, y: y, top: H - vp.h };
  };

  // ---------------------------------------------------------------- venue, gear, band
  St.setVenue = function (v) {
    var V = KG.VENUES[v];
    floorMat.color.setHex(V.floor); venueLight = V.light;
    beams.forEach(function (b, i) { b.material.color.setHex(V.light[i % 2]); });
    lights.forEach(function (l, i) { l.color.setHex(V.light[i % 2]); });
    var ct = tex("tex/crowd");
    if (ct) { ct.wrapS = T.RepeatWrapping; ct.repeat.set(2, 1); St.crowdMat.map = ct; St.crowdMat.needsUpdate = true; crowd.forEach(function (c) { c.visible = true; }); }
    else crowd.forEach(function (c) { c.visible = false; });
    // gear
    while (gearGroup.children.length) gearGroup.remove(gearGroup.children[0]);
    function put(name, x, y, z, ry, s) { var o = KG.Models.prop(name); if (!o) return null; o.position.set(x, y, z); o.rotation.y = ry || 0; if (s) o.scale.setScalar(s); gearGroup.add(o); return o; }
    var big = v >= 4;
    put("stack", -6.6, 0, -12.2, 0.25, big ? 1.5 : 1.1); put("stack", 6.6, 0, -12.2, -0.25, big ? 1.5 : 1.1);
    if (big) { put("stack", -8.8, 0, -11.8, 0.35, 1.5); put("stack", 8.8, 0, -11.8, -0.35, 1.5); }
    put("amp", -3.6, 0, -12.4, 0.15, 1.5); put("amp", 3.6, 0, -12.4, -0.15, 1.5); St.midAmp = put("amp", 0.6, 0, -12.6, 0, 1.5); if (St.midAmp) St.midAmp.visible = !St.drumMid;
    put("wedge", -2.6, 0, -5.5, 0, 1.1); put("wedge", 2.6, 0, -5.5, 0, 1.1);
    for (var i = 0; i < 5; i++) put("spot", -6 + i * 3, 8.4, -9.2, 0, 1.4);
  };

  // who is on stage. opts: { player: charId, rival: rivalId or null }
  St.setBand = function (opts) {
    band.forEach(function (m) { m.mats.forEach(function (mt) { mt.dispose(); }); });
    while (bandGroup.children.length) bandGroup.remove(bandGroup.children[0]);
    band = []; rival = null; drummer = null; bandOpts = opts; if (St.riser) St.riser.visible = false;
    var me = KG.char(opts.player), fam = KG.CHARS.filter(function (c) { return c.model; });
    var star = KG.Band.make(me.id, { star: true }); star.slot = "star"; band.push(star);
    if (opts.rival) { rival = KG.Band.make(opts.rival, {}); rival.slot = "rival"; band.push(rival); }
    // keep Karah near the front when someone else is the star
    // Rick drums until he is unlocked as a player (KG.rickDrums): then he is behind the kit, not in the line of guitars
    var rickDrums = KG.rickDrums(me.id) && KG.Band.canDrum("rick");
    var others = fam.filter(function (c) { return c.id !== me.id && !(rickDrums && c.id === "rick"); });
    others.sort(function (a, b) { return (a.id === "karah" ? -1 : 0) - (b.id === "karah" ? -1 : 0); });
    others.forEach(function (c) { band.push(KG.Band.make(c.id, {})); });
    // the drummer: Rick at first; once Rick is out front it is Gus the Gremlin, or DJ Yeti when Gus is busy
    var busy = {}; busy[me.id] = busy[opts.rival || ""] = 1;
    drummer = KG.Band.drummer(rickDrums ? "rick" : busy.gremlin ? (busy.yeti ? "alien" : "yeti") : "gremlin"); band.push(drummer);
    band.forEach(function (m) { bandGroup.add(m.root); });
    St.clip = "Idle";
    St.layoutBand();
    return Promise.resolve();
  };
  // where everybody stands: the player's own musician in the middle at the front, and ALL the rest of the family in
  // two staggered rows to the left and right (front, back, front... going outward; the back row stands higher up the
  // stage and a little smaller), the rival of a duel at the player's right hand, the drummer on his riser behind.
  // Everything is worked out in screen pixels, so nobody is ever left out: when the screen is tight the band-mates
  // stand closer together (the back row looking over the front row's shoulders) and get smaller, never cut off.
  var SLOTS = null, STARZ = -7, FRONTZ = -7.7, DRUM = { z: -11.4 };
  var CAMS = { wide: { y: 2.2, z: 3.2, ly: 1.0 }, tall: { y: 4.4, z: 3.2, ly: 0.2 } };
  function floorY(z) { tmp.set(0, 0, z).project(sCam); return (1 - tmp.y) / 2 * H; }
  // how many pixels tall a 1 unit cut-out is at depth z (the cut-outs lean back to face the camera)
  function perUnit(z) { var y0 = floorY(z); tmp.set(0, Math.cos(St.pitch || 0), z - Math.sin(St.pitch || 0)).project(sCam); return y0 - (1 - tmp.y) / 2 * H; }
  function zAt(y, deep) { var a = deep || -13.2, b = STARZ, i, m; for (i = 0; i < 18; i++) { m = (a + b) / 2; if (floorY(m) > y) b = m; else a = m; } return (a + b) / 2; }
  function rectOf(id) { var e = KG.$(id); if (!e || !e.offsetParent) return null; var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? r : null; }
  St.layoutBand = function () {
    if (!sCam || !bandOpts || !band.length) return;
    var portrait = H > W * 1.05, C = portrait ? CAMS.tall : CAMS.wide;
    sCam.position.set(0, C.y, C.z); sCam.lookAt(0, C.ly, -8); St.pitch = Math.atan2(C.y - C.ly, C.z + 8);
    sCam.clearViewOffset(); sCam.updateProjectionMatrix(); sCam.updateMatrixWorld();
    // the far end of the highway: nobody's feet go below it
    hCam.updateMatrixWorld();
    var far = new T.Vector3(0, 0, -LEN).project(hCam), feet = H - (vp.y + (far.y + 1) / 2 * vp.h);
    var blocks = (rival ? ["meters", "duel", "hudTop"] : ["meters", "hudTop"]).map(rectOf).filter(Boolean), top = H * 0.09, cx = W / 2;
    if (rival) {                             // the "listen / your turn" sign is not up yet when the song starts: keep its place free
      var te = KG.$("turn"), tr = te && te.offsetParent ? te.getBoundingClientRect() : null, tt = tr ? tr.top : H * (H > W * 1.05 ? 0.192 : 0.0875);
      var mid = !tr || getComputedStyle(te).transform !== "none", bw = Math.min(W * 0.3, 190), bh = Math.max(tr ? tr.height : 0, mid ? Math.min(40, 16 + W * 0.03) : 30);
      blocks.push(mid ? { left: cx - bw, right: cx + bw, top: tt, bottom: tt + bh } : { left: tr.left, right: tr.left + Math.min(W * 0.36, 270), top: tt, bottom: tt + bh });
    }
    blocks.forEach(function (r) { if (r.left < cx + 50 && r.right > cx - 50 && r.bottom < feet - 40) top = Math.max(top, r.bottom); });
    var p = Math.min((feet - top - 3) / 1.1, H * 0.36, W * (portrait ? 0.37 : 0.44));
    p = Math.min(p, (feet - 4) / ((band[0].ext.t || 1) * 1.15) / KG.clamp(band[0].H / KG.Band.H.karah, 0.94, 1));     // the tallest picture (cheering, guitar in the air) stays on the screen
    // lift or lower the whole stage so the player's feet land just above the highway
    var off = Math.round(floorY(STARZ) - feet);
    sCam.setViewOffset(W, H, 0, off, W, H); sCam.updateProjectionMatrix();
    var K = p / (perUnit(STARZ) * KG.Band.H.karah);
    St.bandK = K; St.bandPx = p;
    // the player's own musician is the biggest one on stage, whoever it is
    var star = band[0], starPx = p * KG.clamp(star.H / KG.Band.H.karah, 0.94, 1);
    function stand(m, x, z, hpx, flip) {
      m.root.visible = true; m.root.position.set((x - cx) / perUnit(z), 0, z); m.root.scale.setScalar(hpx / (m.H * perUnit(z)));
      m.rig.rotation.x = -St.pitch; if (m.kit) m.kit.rotation.x = -St.pitch;
      m.flip = flip; m.px = x; m.hpx = hpx; m.fy = floorY(z);
    }
    stand(star, cx, STARZ, starPx, 1);
    var mates = band.filter(function (m) { return !m.slot && !m.drummer; });
    var fyF = floorY(FRONTZ), E = star.ext, sL = E.l * starPx, sR = E.r * starPx;
    // the drummer: on the riser in the gap at the player's left shoulder; on a tall screen up behind the player's head
    // (Rick is family: his kit is a size bigger than a rival's, and stands clear of the player's hair)
    var dRick = drummer && drummer.id === "rick", dh = starPx * (portrait ? (dRick ? 0.46 : 0.4) : (dRick ? 0.52 : 0.42)), dw = dh * 0.95, dAbove = portrait, dgap = dAbove ? 0 : dw * (dRick ? 0.92 : 0.8);
    // one try: band-mates `s` times the player's size, nL of them on the left. Returns { k: how squeezed, at: [...] } or null
    function tryOut(s, nL) {
      var base = s * starPx, rise = base * (portrait ? 0.62 : 0.2), zB = zAt(fyF - rise), fyB = floorY(zB), k = 0, at = [], side, worst = 0;
      // who stands where: Karah next to the player, the two tallest in the back row, the smallest at the outside
      var L = mates.slice().sort(function (a, b) { return a.H - b.H; }), nR = L.length - nL, seats = [], i, kar = null;
      for (i = 0; i < Math.max(nL, nR + (rival ? 1 : 0)); i++) {
        if (i < nL) seats.push({ side: -1, i: i });
        var j = i - (rival ? 1 : 0); if (j >= 0 && j < nR) seats.push({ side: 1, i: j, row: i });
      }
      seats.forEach(function (q) { if (q.row == null) q.row = q.i; q.back = q.row % 2 === 1; });
      for (i = 0; i < L.length; i++) if (L[i].id === "karah") kar = L.splice(i, 1)[0];
      var backs = seats.filter(function (q) { return q.back; }), fronts = seats.filter(function (q) { return !q.back; }).sort(function (a, b) { return b.row - a.row; });
      if (kar) { var ks = seats[0]; ks.m = kar; backs = backs.filter(function (q) { return q !== ks; }); fronts = fronts.filter(function (q) { return q !== ks; }); }
      backs.forEach(function (q) { q.m = L.pop(); }); fronts.forEach(function (q) { q.m = L.shift(); });
      for (side = -1; side <= 1; side += 2) {
        var row = seats.filter(function (q) { return q.side === side; }).sort(function (a, b) { return a.i - b.i; });
        if (side > 0 && rival) {
          var rh = Math.min(0.98, rival.H / KG.Band.H.karah) * starPx * Math.min(1, s / 0.8);
          row.unshift({ side: 1, m: rival, rival: 1, back: false, h: rh, hop: 1.24 });
        }
        if (!row.length) continue;
        row.forEach(function (q) { var m = q.m; if (!q.rival) q.h = base * KG.clamp(m.H / 1.8, 0.72, 1) * (q.back ? 0.95 : 1); q.fy = q.back ? fyB : fyF; q.z = q.back ? zB : FRONTZ; q.in = (m.ext.l + 0.05) * q.h; q.out = (m.ext.r + 0.05) * q.h; q.tuck = q.rival ? 0.1 : 0.25; if (q.rival) q.out += q.h * 0.08; });
        var e0 = side < 0 ? sL * 0.95 + dgap : sR * 0.92, lim = (side < 0 ? cx : W - cx) - 4, pass, kk, need, fix, gap;
        for (pass = 0; pass < 4; pass++) {
          need = row[0].in; fix = 0;
          for (i = 0; i < row.length - 1; i++) need += row[i].out + row[i + 1].in;
          // squeezing: neighbours in different rows may overlap by up to 45% of the room they take, the first one may tuck a little behind the player
          var give = row[0].in * row[0].tuck; for (i = 0; i < row.length - 1; i++) give += (row[i].out + row[i + 1].in) * (row[i].rival ? 0 : row[i].back !== row[i + 1].back ? 0.45 : 0.1);
          var room = lim - e0 - row[row.length - 1].out - row[row.length - 1].h * 0.13;
          kk = need <= room ? 0 : (need - room) / give;
          gap = need < room ? Math.min((room - need) / row.length, base * 0.16) : 0;
          var x = e0 + row[0].in * (1 - kk * row[0].tuck) + gap; row[0].x = x;
          for (i = 0; i < row.length - 1; i++) { x += (row[i].out + row[i + 1].in) * (1 - kk * (row[i].rival ? 0 : row[i].back !== row[i + 1].back ? 0.45 : 0.1)) + gap; row[i + 1].x = x; }
          // anybody whose head would be under a meter or the duel box: the row has to end before that box
          var hit = null;
          row.forEach(function (q) {
            var x0 = cx + side * (q.x - q.in - q.h * 0.13), x1 = cx + side * (q.x + q.out + q.h * 0.13), lo = Math.min(x0, x1), hi = Math.max(x0, x1), tp = q.fy - q.h * (q.hop || 1.1), tc = q.fy - q.h * (q.rival ? 1.24 : (q.m.ext.t || 1) * 1.15);
            blocks.forEach(function (r) { if (hi > r.left - 2 && lo < r.right + 2 && (r.width > W * 0.8 ? tc : tp) < r.bottom + 2 && q.fy > r.top) { var edge = side < 0 ? cx - r.right - 4 : r.left - cx - 4; if (edge > e0 && (hit == null || edge < hit)) hit = edge; else if (edge <= e0) hit = -1; } });
          });
          if (hit == null) break;
          if (hit < 0 || pass === 3) return null;
          lim = Math.min(lim, hit);
        }
        if (kk > 1) return null;
        worst = Math.max(worst, kk);
        row.forEach(function (q) { at.push({ m: q.m, x: cx + side * q.x, z: q.z - (q.x / W) * 0.3, h: q.h, flip: side < 0 ? -1 : 1, rival: q.rival }); });
      }
      return { k: worst, at: at, s: s, score: s - worst * worst * 0.4 - Math.abs(nL - (mates.length - nL)) * 0.004 };
    }
    // a tall screen: two rows. The player with a band-mate at each shoulder (in a duel: the rival at the right, two
    // band-mates at the left), four more in a row behind them, looking over their heads, and the drummer on his riser
    // in the middle of that row, above the player's head
    function tiers() {
      var L = mates.slice().sort(function (a, b) { return a.H - b.H; }), at = [], i, kar = null, front = [], q, lim = cx - 4, g;
      for (i = 0; i < L.length; i++) if (L[i].id === "karah") kar = L.splice(i, 1)[0];
      front.push(kar || L.shift()); front.push(L.shift());          // the front row: Karah, then the smallest
      function rel(m) { return KG.clamp(m.H / 1.8, 0.72, 1); }
      // a row going outward from `e0` pixels off the middle; shrinks until it ends before the side of the screen
      function rowOut(list, side, e0, h0, z, y, tuck, pack) {
        var h = h0, out, x, j, m, hh, edge = 0;
        for (g = 0; g < 40; g++) {
          out = []; x = e0;
          for (j = 0; j < list.length; j++) { m = list[j]; hh = m === rival ? Math.min(0.98, m.H / KG.Band.H.karah) * starPx * Math.min(1, h / (0.8 * starPx) * 0.92) : h * rel(m); x += (m.ext.l + 0.05) * hh * (j ? pack : tuck); out.push({ m: m, x: cx + side * x, z: z - j * 0.05, h: hh, flip: m === rival ? 1 : side, y: y }); edge = x + (m.ext.r + 0.1) * hh * (m === rival ? 1.16 : 1); x += (m.ext.r + 0.05) * hh * pack; }
          if (edge <= lim) break; h *= 0.97;
        }
        return out;
      }
      var yF = floorY(FRONTZ), fl = rival ? [front[0], front[1]] : [front[0]], fr = rival ? [rival] : [front[1]];
      var F1 = rowOut(fl, -1, sL * 0.95, starPx * 0.8, FRONTZ, yF, 1.05, 0.8).concat(rowOut(fr, 1, sR * 0.95, starPx * 0.8, FRONTZ, yF, 1.05, 0.8));
      var tallest = 0; F1.forEach(function (q) { tallest = Math.max(tallest, q.h); });
      // the back row stands where the heads of the front row end
      var yB = Math.min(yF - tallest * 0.93, feet - starPx * 0.62), yD = feet - starPx * 1.0, hB = Math.min(starPx * 0.76, (yB - top - 4) / 1.1), zB = zAt(yB, -30);
      L.sort(function (a, b) { return b.H - a.H; });           // the two tallest next to the riser
      var bl = [], br = []; L.forEach(function (m, i) { (i % 2 ? br : bl).push(m); });
      var half = dh * 0.42;
      var B = rowOut(bl, -1, half, hB, zB, yB, 1, 0.9).concat(rowOut(br, 1, half, hB, zB, yB, 1, 0.9));
      return { at: F1.concat(B), s: hB / starPx, k: 0, yD: yD };
    }
    var best = null, s, n, r2, tall = portrait ? tiers() : null;
    if (tall) best = tall;
    else for (s = 0.88; s > 0.3; s -= 0.02) for (n = 0; n <= mates.length; n++) { r2 = tryOut(s, n); if (r2 && (!best || r2.score > best.score)) best = r2; }
    if (!best) best = tryOut(0.3, Math.floor(mates.length / 2)) || { at: [] };
    St.fit = { s: best.s, k: best.k };
    best.at.forEach(function (q) { stand(q.m, q.x, q.z, q.h, q.rival ? 1 : q.flip); });
    St.drumMid = !!dAbove; if (St.midAmp) St.midAmp.visible = !dAbove;      // the middle amp would stand in front of the riser there
    if (St.floor) { var fz = 1; St.floor.scale.z = fz; St.floor.position.z = -4.7 - 4.5 * fz; }
    if (drummer) {
      // dh and dw are the room the kit takes. A drawing that is much taller than its kit is wide (Rick, sitting up with
      // his sticks in the air) is shown taller than that, so that the kit keeps its size
      var dph = dh * Math.max(1, 0.95 * (drummer.kitRel || 0));
      var dz = tall ? zAt(Math.max(tall.yD, top + dph + 4), -30) : DRUM.z, dx = tall ? cx : cx - sL * 0.95 - dgap * 0.45;
      // he sits on a low riser, so the band in front of him does not hide him
      var du = perUnit(dz), rw = dw * 1.3 / du, rh = dh * 0.2 / du;
      if (!St.riser) {
        St.riser = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x3b2a63, roughness: 0.6 }));
        var lipR = new T.Mesh(new T.BoxGeometry(1.02, 0.14, 1.02), new T.MeshStandardMaterial({ color: 0xf2c12e, roughness: 0.4, emissive: 0x4a3600 })); lipR.position.y = 0.45; St.riser.add(lipR);
        sScene.add(St.riser);
      }
      St.riser.visible = true; St.riser.scale.set(rw, rh, rw * 0.6); St.riser.position.set((dx - cx) / du, rh / 2, dz - 0.05);
      drummer.root.visible = true; drummer.root.position.set((dx - cx) / du, rh, dz); drummer.root.scale.setScalar(dph / ((drummer.total || 1.4) * du));
      drummer.rig.rotation.x = -St.pitch; if (drummer.kit) drummer.kit.rotation.x = -St.pitch; drummer.px = dx; drummer.hpx = dph;
    }
    var halfW = Math.tan(sCam.fov * Math.PI / 360) * (sCam.position.z + 3.6) * sCam.aspect;
    crowd.forEach(function (c) { c.userData.span = halfW; });
  };
  // "Play", "Cheer", "Sad" or "Idle"; starOnly: only the player's own musician
  St.anim = function (clip, starOnly) { band.forEach(function (m) { if (!m.drummer && (!starOnly || m.star)) KG.Band.mode(m, clip); }); St.clip = clip; };
  St.strum = function () { if (band[0] && band[0].star) KG.Band.strum(band[0]); };
  St.miss = function () { band.forEach(function (m) { if (!m.drummer && !m.rival) KG.Band.miss(m, m.star); }); };

  St.setHighway = function (lanes, skinIdx, keys) {
    hw.lanes = lanes;
    var skin = KG.SKINS[skinIdx] || KG.SKINS[0], name = keys ? "tex/highway-keys" : skin.tex, m = hw.surface.material;
    var t = tex(name);
    if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, name === "tex/highway-keys" ? 3 : 5); m.map = t; m.color.setHex(keys ? 0xffffff : skin.tint); }
    else { m.map = null; m.color.setHex(0x3a1a5a); }
    m.needsUpdate = true; hw.tex = t;
    var lw = HW / lanes;
    hw.dividers.forEach(function (d, i) { d.visible = i < lanes - 1; d.position.x = -HW / 2 + (i + 1) * lw; });
    hw.targets.forEach(function (tg, i) { var on = i < lanes, x = -HW / 2 + (i + 0.5) * lw, s = Math.min(1.5, lw); tg.ring.visible = tg.disc.visible = on; tg.ring.position.x = tg.disc.position.x = x; tg.ring.scale.setScalar(s); tg.disc.scale.setScalar(s); });
    hw.lw = lw; hw.gs = Math.min(1.35, lw) * 1.02;
  };
  St.laneX = function (l) { return -HW / 2 + (l + 0.5) * hw.lw; };

  St.spark = function (lane, big) {
    for (var i = 0; i < hw.sparks.length; i++) { var k = hw.sparks[i]; if (k.life <= 0) { k.life = 0.22; k.s.visible = true; k.s.position.set(St.laneX(lane), 0.4, 0.05); k.big = big ? 1.6 : 1; break; } }
    hw.targets[lane].flash = 1;
  };
  St.show = function (texName, n) {            // star power show: effect pictures over the stage
    var t = tex(texName); if (!t) return;
    for (var i = 0, made = 0; i < fxPool.length && made < (n || 1); i++) {
      var f = fxPool[i]; if (f.life > 0) continue;
      f.s.material.map = t; f.s.material.needsUpdate = true; f.s.visible = true;
      f.max = f.life = 0.9 + Math.random() * 0.5; f.s.position.set((Math.random() - 0.5) * 12, 3.2 + Math.random() * 3, -10 + Math.random()); f.size = 1.6 + Math.random() * 1.6; f.vy = 0.4; made++;
    }
  };
  St.fog = function () {
    var t = tex("tex/fx-fog"); if (!t) return;
    for (var i = 0; i < fxPool.length; i++) {
      var f = fxPool[i]; if (f.life > 0) continue;
      f.s.material.map = t; f.s.material.needsUpdate = true; f.s.visible = true; f.max = f.life = 3; f.s.position.set((Math.random() - 0.5) * 10, 0.5, -6.2); f.size = 2.6; f.vy = 0.12; break;
    }
  };
  St.drum = function (k) { if (drummer) KG.Band.hit(drummer, k); };

  // ---------------------------------------------------------------- every frame
  // g: { tv, chart, first, look, pressed[], sp (star power on), energy 0..1, beat (song beats), turn, holdLane[] }
  St.frame = function (dt, g) {
    if (!St.ok) return;
    time += dt;
    var beat = g.beat || time * 2, pulse = 1 - (beat - Math.floor(beat)), e = g.energy == null ? 0.5 : g.energy, i;
    // band
    var lp = still0() ? 0.5 : 0.5 + Math.sin(time * 0.7) * 0.5;
    lightRaw.setHex(venueLight[0]); tmp2.setHex(venueLight[1]); lightRaw.lerp(tmp2, lp);
    lightCol.setRGB(1, 1, 1).lerp(lightRaw, g.sp ? 0.3 : 0.2);
    bst.dt = dt; bst.time = time; bst.beat = beat; bst.sp = !!g.sp; bst.energy = e; bst.streak = g.streak || 0; bst.light = lightCol; bst.lightRaw = lightRaw;
    bst.still = KG.REDUCED; bst.rivalTurn = g.turn === "rival"; bst.playing = St.clip === "Play" && (g.beat == null || g.beat > -0.5);
    for (i = 0; i < band.length; i++) if (band[i].root.visible) KG.Band.update(band[i], bst);
    if (rival) { var rs = KG.lerp(rival.rig.userData.s || 1, bst.rivalTurn ? 1.1 : 0.96, Math.min(1, dt * 6)); rival.rig.userData.s = rs; rival.rig.scale.multiplyScalar(rs); }
    // lights and crowd
    var still = KG.REDUCED;
    for (i = 0; i < beams.length; i++) {
      var bm = beams[i], lasers = KG.save.fx.lasers || g.sp;
      bm.visible = i % 2 === 0 || !!lasers;
      bm.rotation.z = still ? (i - 2.5) * 0.12 : Math.sin(time * (0.5 + i * 0.07) + i) * 0.45;
      bm.rotation.x = 0.25 + (still ? 0 : Math.sin(time * 0.4 + i * 2) * 0.15);
      bm.material.opacity = (g.sp ? 0.26 : 0.12) + (still ? 0 : pulse * 0.05 * e);
    }
    lights[0].intensity = 30 + (g.sp ? 50 : 0) + pulse * 14; lights[1].intensity = 30 + (g.sp ? 50 : 0) + (1 - pulse) * 14;
    for (i = 0; i < crowd.length; i++) {
      var c = crowd[i]; c.scale.x = Math.max(1, (c.userData.span || 8) * 2.3 / 16);
      c.position.y = -1.25 - i * 0.45 + (still ? 0 : Math.abs(Math.sin((beat + i * 0.5) * Math.PI)) * (0.05 + e * 0.22));
      c.position.x = i ? 1.3 : -0.6;
    }
    for (i = 0; i < fxPool.length; i++) {
      var f = fxPool[i]; if (f.life <= 0) continue;
      f.life -= dt; var k = 1 - f.life / f.max;
      if (f.life <= 0) { f.s.visible = false; continue; }
      f.s.material.opacity = k < 0.15 ? k / 0.15 : Math.min(1, (1 - k) * 2.5);
      f.s.scale.setScalar(f.size * (0.6 + k * 0.6)); f.s.position.y += f.vy * dt;
    }
    // highway
    var lw = hw.lw, look = g.look || 2, tv = g.tv || 0, chart = g.chart, used = 0, usedT = 0, n;
    if (hw.tex) hw.tex.offset.y = (tv / look) * hw.tex.repeat.y * (LEN / (LEN + 2)) % 1;
    for (i = 0; i < hw.lines.length; i++) hw.lines[i].visible = false;
    if (g.spb) {
      var b0 = Math.ceil(tv / g.spb), li = 0;
      for (var bb = b0; li < hw.lines.length; bb++) {
        var z = -((bb * g.spb - tv) / look) * LEN; if (z < -LEN) break;
        var ln = hw.lines[li++]; ln.visible = true; ln.position.z = z; ln.material.opacity = (bb % 4 === 0 ? 0.5 : 0.16) * Math.min(1, (z + LEN) / 5);
      }
    }
    if (chart) {
      for (i = g.first || 0; i < chart.length && used < hw.notes.length; i++) {
        n = chart[i];
        var dtn = n.t - tv;
        if (dtn > look) break;
        var zz = -(dtn / look) * LEN, endz = -((n.t + n.dur - tv) / look) * LEN;
        if (n.dur > 0 && !n.missed && endz < 1 && usedT < hw.tails.length && !(n.hit && !n.holding)) {
          var tl = hw.tails[usedT++], z0 = Math.min(0, n.holding ? 0 : zz), z1 = Math.max(-LEN, endz);
          if (z0 - z1 > 0.02) { tl.visible = true; tl.position.set(St.laneX(n.lane), 0, z0); tl.scale.set(n.holding ? 1.5 : 1, 1, z0 - z1); tl.material.color.set(g.sp || n.star ? "#ffffff" : KG.LANE_COLORS[n.lane]); tl.material.opacity = n.holding ? 1 : 0.75; }
          else usedT--;
        }
        if (n.hit || zz > 1.6) continue;
        var o = hw.notes[used++], fade = Math.min(1, (zz + LEN) / 4);
        o.s.visible = true; o.s.position.set(St.laneX(n.lane), 0.12, zz);
        o.s.material.map = (n.star || g.sp) ? hw.starTex[n.lane] : hw.gemTex[n.lane];
        o.s.material.opacity = n.missed ? 0.3 : fade;
        var gs = hw.gs * (n.slap ? 1.12 : 1); o.s.scale.set(gs, gs, 1);
        o.ring.visible = !!n.slap && !n.missed; if (n.slap) { o.ring.position.set(St.laneX(n.lane), 0.03, zz); o.ring.scale.setScalar(hw.gs); o.ring.material.opacity = fade; }
      }
    }
    for (i = used; i < hw.notes.length; i++) { hw.notes[i].s.visible = false; hw.notes[i].ring.visible = false; }
    for (i = usedT; i < hw.tails.length; i++) hw.tails[i].visible = false;
    for (i = 0; i < hw.lanes; i++) {
      var tg = hw.targets[i]; tg.flash = Math.max(0, tg.flash - dt * 5);
      var down = g.pressed && g.pressed[i];
      tg.disc.material.opacity = down ? 0.85 : 0.22 + tg.flash * 0.6;
      tg.ring.position.y = down ? 0.02 : 0.05; tg.ring.material.color.set(tg.flash > 0.5 ? "#ffffff" : KG.LANE_COLORS[i]);
    }
    for (i = 0; i < hw.sparks.length; i++) {
      var sk = hw.sparks[i]; if (sk.life <= 0) continue;
      sk.life -= dt; if (sk.life <= 0) { sk.s.visible = false; continue; }
      var q = 1 - sk.life / 0.22; sk.s.scale.setScalar((0.8 + q * 1.5) * sk.big); sk.s.material.opacity = 1 - q;
    }
    St.railM.color.set(g.sp ? "#7df9ff" : "#ffc928");
    // draw: the stage first, then the highway in its box
    renderer.setViewport(0, 0, W, H); renderer.setScissorTest(false); renderer.clear();
    if (!g.noStage) renderer.render(sScene, sCam);
    if (!g.noHighway) { renderer.clearDepth(); renderer.setViewport(vp.x, vp.y, vp.w, vp.h); renderer.render(hScene, hCam); }
  };
  St.tex = tex;
  St.debug = function () { return { band: band, sScene: sScene, sCam: sCam, hw: hw, renderer: renderer, slots: SLOTS, drum: DRUM, cam: CAM }; };
})();
