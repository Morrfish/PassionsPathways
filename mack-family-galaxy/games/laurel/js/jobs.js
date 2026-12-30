// Laurel's Mack Attack Taxi: riders and errands, the clock, tips and combos, the modes, and the screen read-outs
(function () {
  "use strict";
  var LT = window.LT, T = THREE, G = LT.G, Sfx = LT.Sfx, $ = LT.$;
  var J = LT.J = { jobs: [], state: "off", clock: 0, elapsed: 0, zones: [], huds: [] };
  var MOODFACE = { rick: 1, karah: 1, eli: 1, oliver: 1, felix: 1, laurel: 1 };
  var POOL = ["rick", "karah", "eli", "oliver", "felix", "coach", "grandma", "dog", "kids", "pizzaguy"];
  var _g = { x: 0, z: 0, dist: 0 };

  function faceOf(who, mood) {
    var st = mood >= 62 ? "happy" : mood >= 34 ? "worried" : "grumpy";
    if (MOODFACE[who] && LT.HAVE["sprites/mood-" + who + "-" + st]) return "mood-" + who + "-" + st;
    return (LT.RIDERS[who] && LT.RIDERS[who].face) || "face-" + who;
  }
  function placeHeading(pl) { return Math.atan2(-pl.fz, pl.fx); }

  // ------------------------------------------------------------------ the read-outs on screen
  J.makeHud = function (n) {
    var root = $("hud"); root.innerHTML = ""; J.huds = []; root.className = n === 2 ? "two" : "";
    for (var i = 0; i < n; i++) {
      var v = document.createElement("div"); v.className = "hv";
      v.innerHTML = '<div class="tl"><div class="chip clock">' + LT.pic("hud-clock", "ic", "clock") + '<b>0:00</b></div><div class="chip fare">' + LT.pic("it-coin", "ic", "coin") + '<b>0</b></div><div class="chip goal"><b></b></div></div>' +
        '<div class="dest"><span></span></div><div class="mapbox"><canvas class="mini" width="200" height="200"></canvas></div><div class="riders"></div>' +
        '<div class="combo"></div><div class="big"></div><div class="tip"></div><div class="bub"><i></i><span></span></div>' +
        '<div class="meter"><div class="bst"><b></b></div><div class="spd"><b>0</b> mph</div></div>';
      root.appendChild(v);
      var q = function (s) { return v.querySelector(s); };
      J.huds.push({ el: v, clock: q(".clock b"), clockBox: q(".clock"), fare: q(".fare b"), goal: q(".goal b"), goalBox: q(".goal"), dest: q(".dest span"), destBox: q(".dest"), mini: q(".mini"), riders: q(".riders"), combo: q(".combo"), big: q(".big"), tip: q(".tip"),
        bub: q(".bub"), bubI: q(".bub i"), bubT: q(".bub span"), bst: q(".bst b"), spd: q(".spd b"), last: {}, bigT: 0, tipT: 0, bubT0: 0, comboT: 0, cards: {} });
    }
  };
  function set(h, key, el, val) { if (h.last[key] !== val) { h.last[key] = val; el.textContent = val; } }
  J.big = function (P, text, cls) { var h = J.huds[P ? P.idx : 0]; if (!h) return; h.big.textContent = text; h.big.className = "big on " + (cls || ""); h.bigT = 1.8; };
  J.tip = function (text, secs) { J.huds.forEach(function (h) { h.tip.textContent = text; h.tip.className = "tip on"; h.tipT = secs || 5; }); };
  var sayQ = [], sayGap = 0;
  J.say = function (who, text) { if (!text || sayQ.length > 2) return; sayQ.push([who, text]); };
  function fmt(t) { t = Math.max(0, Math.ceil(t)); return ((t / 60) | 0) + ":" + ("0" + (t % 60)).slice(-2); }
  function cardHtml(j) {
    var pl = G.world.places[j.state === "riding" ? j.to : j.from], icon = j.item ? LT.pic(LT.ITEMS[j.item].icon, "fc", j.item) : LT.pic(faceOf(j.who, j.mood), "fc", j.who);
    return icon + '<div class="ci"><div class="cn">' + (j.state === "riding" ? "To: " : "At: ") + (pl ? pl.name : "") + '</div><div class="bar"><b></b></div></div>' + LT.pic("pin-" + (G.world.places[j.to] ? G.world.places[j.to].pin : "home"), "pn", "pin");
  }
  function refreshCards() {
    J.huds.forEach(function (h, hi) {
      var P = G.players[hi], list = J.jobs.filter(function (j) { return (j.state === "riding" && j.P === P) || j.state === "waiting"; });
      list.sort(function (a, b) { return (a.state === "riding" ? 0 : 1) - (b.state === "riding" ? 0 : 1) || a.id - b.id; });
      list = list.slice(0, G.vh < 420 || G.players.length === 2 ? 4 : 6);
      h.riders.innerHTML = ""; h.cards = {};
      list.forEach(function (j) {
        var d = document.createElement("div"); d.className = "card " + j.state + (j.item ? " item" : ""); d.innerHTML = cardHtml(j); h.riders.appendChild(d);
        h.cards[j.id] = { el: d, bar: d.querySelector(".bar b"), face: d.querySelector(".fc"), mood: "", w: -1 };
      });
    });
    J.dirty = false;
  }
  var pinImgs = {};
  function pinImg(name) { if (pinImgs[name] !== undefined) return pinImgs[name]; var u = LT.img(name); if (!u) return (pinImgs[name] = null); var im = new Image(); im.src = u; return (pinImgs[name] = im); }
  function drawMini(h, P) {
    var W = G.world, c = h.mini, g = c.getContext("2d"), S = c.width, r = S / 2, zoom = 0.55 / W.mapScale;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(r, r, r - 2, 0, 7); g.clip();
    g.fillStyle = W.space ? "#1a1240" : "#7dbb5a"; g.fillRect(0, 0, S, S);
    g.translate(r, r * 1.25); g.rotate(P.camH + Math.PI); g.scale(zoom, zoom);
    g.drawImage(W.mapCanvas, -W.mapX(P.x), -W.mapZ(P.z));
    g.restore();
    function dot(x, z, col, pin, big) {
      var dx = (x - P.x) * W.mapScale * zoom, dz = (z - P.z) * W.mapScale * zoom, a = P.camH + Math.PI, cx = dx * Math.cos(a) - dz * Math.sin(a), cy = dx * Math.sin(a) + dz * Math.cos(a) + r * 0.25;
      var d = Math.hypot(cx, cy), lim = r - 12; if (d > lim) { cx *= lim / d; cy *= lim / d; }
      var im = pin ? pinImg(pin) : null, sz = big ? 26 : 20;
      g.beginPath(); g.arc(r + cx, r + cy, sz / 2 + 2, 0, 7); g.fillStyle = col; g.fill();
      if (im && im.complete && im.naturalWidth) g.drawImage(im, r + cx - sz / 2, r + cy - sz / 2, sz, sz * im.naturalHeight / im.naturalWidth);
    }
    J.jobs.forEach(function (j) {
      if (j.state === "waiting") { var a = W.places[j.from]; if (a) dot(a.x, a.z, "#ffd23a", j.item ? LT.ITEMS[j.item].icon : faceOf(j.who, 70)); }
      else if (j.state === "riding" && j.P === P) { var b = W.places[j.to]; if (b) dot(b.x, b.z, "#3ee04a", "pin-" + b.pin, true); }
    });
    if (J.ch && J.ch.mark) J.ch.mark.forEach(function (m) { dot(m[0], m[1], "#3ee04a", null, true); });
    G.players.forEach(function (o) { if (o !== P) dot(o.x, o.z, "#3aa0f0", null); });
    // the van
    g.save(); g.translate(r, r * 1.25); g.rotate(LT.angDiff(P.camH, P.h)); g.fillStyle = "#ffc61a"; g.strokeStyle = "#1d1d24"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
    g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc(r, r, r - 3, 0, 7); g.stroke();
  }
  function updateHud(dt) {
    J.miniT = (J.miniT || 0) + 1;
    J.huds.forEach(function (h, hi) {
      var P = G.players[hi]; if (!P) return;
      if (J.dirty) refreshCards();
      set(h, "clock", h.clock, J.noClock ? "" : fmt(J.clock));
      var low = !J.noClock && J.clock < 15; if (h.last.low !== low) { h.last.low = low; h.clockBox.classList.toggle("low", low); h.clockBox.style.display = J.noClock ? "none" : ""; }
      set(h, "fare", h.fare, "" + Math.round(G.cfg.two ? P.tips : J.tips));
      set(h, "goal", h.goal, J.goalText ? J.goalText(P) : "");
      var tn = P.target ? (P.targetName || "") + "  " + Math.round(P.gd) + " m" : "";
      set(h, "dest", h.dest, tn); if (h.last.dv !== !!tn) { h.last.dv = !!tn; h.destBox.style.display = tn ? "" : "none"; }
      var bw = Math.round(P.boost * 20) * 5; if (h.last.bw !== bw) { h.last.bw = bw; h.bst.style.width = bw + "%"; }
      set(h, "spd", h.spd, "" + Math.round(Math.abs(P.speed) * 2.2));
      for (var id in h.cards) {
        var c = h.cards[id], j = J.byId[id]; if (!j) continue;
        var w = j.state === "riding" ? Math.round(LT.clamp(j.timer / j.limit, 0, 1) * 25) * 4 : Math.round(LT.clamp(1 - j.wait / 80, 0.1, 1) * 10) * 10;
        if (j.care !== undefined && j.state === "riding") w = Math.round(j.care / 5) * 5;
        if (c.w !== w) { c.w = w; c.bar.style.width = w + "%"; c.bar.className = j.state === "riding" && (j.timer / j.limit < 0.25 || j.late) ? "hot" : ""; }
        if (!j.item) { var f = faceOf(j.who, j.mood); if (c.mood !== f) { c.mood = f; var u = LT.img(f); if (u && c.face && c.face.tagName === "IMG") c.face.src = u; } }
      }
      if (h.bigT > 0) { h.bigT -= dt; if (h.bigT <= 0) h.big.className = "big"; }
      if (h.tipT > 0) { h.tipT -= dt; if (h.tipT <= 0) h.tip.className = "tip"; }
      if (h.comboT > 0) { h.comboT -= dt; if (h.comboT <= 0) h.combo.className = "combo"; }
      if (h.bubT0 > 0) { h.bubT0 -= dt; if (h.bubT0 <= 0) h.bub.className = "bub"; }
      if ((J.miniT + hi) % 2 === 0) drawMini(h, P);
    });
    sayGap -= dt;
    if (sayQ.length && sayGap <= 0) {
      var s = sayQ.shift(), h0 = J.huds[0]; sayGap = 3.2;
      if (h0) { var u = LT.img("face-" + s[0]) || LT.img((LT.RIDERS[s[0]] || {}).face || ""); h0.bubI.style.backgroundImage = u ? "url(" + u + ")" : "none"; h0.bubT.textContent = s[1]; h0.bub.className = "bub on"; h0.bubT0 = 2.8; }
    }
  }

  // ------------------------------------------------------------------ rings on the ground
  function ring(color) {
    var o = LT.kitObject("zone"), mat = new T.MeshBasicMaterial({ color: color });
    o.traverse(function (m) { if (m.isMesh) m.material = mat; });
    var beam = new T.Mesh(new T.CylinderGeometry(1, 1, 40, 12, 1, true), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false, fog: false })); beam.position.y = 20; o.add(beam);
    o.userData.mat = mat; o.userData.beam = beam; return o;
  }
  function syncZones() {
    var W = G.world, want = {};
    J.jobs.forEach(function (j) { if (j.state === "waiting") want[j.from] = want[j.from] || "pick"; else if (j.state === "riding") want[j.to] = "drop"; });
    J.zones.forEach(function (z) { z.o.visible = false; z.used = false; });
    var i = 0;
    for (var id in want) {
      var pl = W.places[id]; if (!pl) continue;
      var z = J.zones[i++]; if (!z) { z = { o: ring(0xffffff) }; J.zones.push(z); G.dyn.add(z.o); }
      if (!z.o.parent) G.dyn.add(z.o);
      z.o.visible = true; z.o.position.set(pl.x, 0.15, pl.z); z.o.scale.set(6.5, 1, 6.5); z.o.userData.beam.scale.set(0.35, 1, 0.35);
      var col = want[id] === "drop" ? 0x3ee04a : 0xffd23a; z.o.userData.mat.color.set(col); z.o.userData.beam.material.color.set(col); z.id = id; z.kind = want[id];
    }
  }

  // ------------------------------------------------------------------ jobs
  var nextId = 1;
  function addJob(who, from, to, t, opts) {
    var item = who.indexOf("item:") === 0 ? who.slice(5) : null;
    var j = { id: nextId++, who: item ? null : who, item: item, from: from, to: to, t: t || 0, state: "pending", timer: 0, limit: 60, mood: 70, wait: 0, P: null, late: false };
    if (opts) for (var k in opts) j[k] = opts[k];
    J.jobs.push(j); J.byId[j.id] = j; return j;
  }
  function busy(who) { for (var i = 0; i < J.jobs.length; i++) { var j = J.jobs[i]; if (j.who === who && (j.state === "waiting" || j.state === "riding")) return true; } return false; }
  function spawn(j) {
    var W = G.world, pl = W.places[j.from], dst = W.places[j.to]; if (!pl || !dst) { j.state = "missed"; return; }
    j.state = "waiting"; j.wait = 0;
    var len = W.routeLen(j.from, j.to), day = G.cfg.day || 6, slack = J.slack || (1.7 - Math.min(day, 15) * 0.035) * (LT.isTouch ? 1.12 : 1) * (1 + (G.cfg.easy || 0) * 0.25);
    j.len = len; j.limit = (len / 17 + 13) * slack * (j.item && LT.ITEMS[j.item].hot ? 0.85 : 1); if (j.noLimit) j.limit = 9999;
    j.mood = LT.save.veh === "icecream" ? 90 : 70;
    var same = 0; J.jobs.forEach(function (o) { if (o !== j && o.state === "waiting" && o.from === j.from) same++; });
    var ax = -pl.fz, az = pl.fx, off = (same % 2 ? 1 : -1) * Math.ceil(same / 2) * 1.5, x = pl.wx + ax * off, z = pl.wz + az * off;
    j.wx = x; j.wz = z;
    if (j.item) {
      var m = new T.SpriteMaterial({ map: LT.tex("sprites/" + LT.ITEMS[j.item].icon, false), color: LT.tex("sprites/" + LT.ITEMS[j.item].icon, false) ? 0xffffff : 0xffb020, depthWrite: false });
      j.spr = new T.Sprite(m); j.spr.scale.set(2.2, 2.2, 1); j.spr.position.set(x, 1.6, z); G.dyn.add(j.spr);
    } else {
      var f = j.fig = G.figure(j.who); G.dyn.add(f.root); f.root.visible = true; f.root.position.set(x, 0, z); f.root.rotation.set(0, Math.atan2(pl.fx, pl.fz), 0); f.cheer = 0;
      if (f.shared) f.shared.play("Wave", 0.2);
    }
    var pm = new T.SpriteMaterial({ map: LT.tex("sprites/pin-" + dst.pin, false), color: LT.tex("sprites/pin-" + dst.pin, false) ? 0xffffff : 0xffd23a, depthWrite: false, fog: false });
    j.pin = new T.Sprite(pm); j.pin.scale.set(2.4, 2.6, 1); j.pin.position.set(x, j.item ? 3.6 : 3.4, z); G.dyn.add(j.pin);
    J.dirty = true; syncZones();
  }
  function seatFor(P) { var used = {}; J.jobs.forEach(function (j) { if (j.state === "riding" && j.P === P && j.seat) used[j.seat] = 1; }); for (var i = 1; i < (P.seats ? P.seats.length : 0); i++) if (!used[i]) return i; return 0; }
  function riderCount(P) { var n = 0; J.jobs.forEach(function (j) { if (j.state === "riding" && j.P === P && !j.item) n++; }); return n; }
  function board(j, P) {
    j.state = "riding"; j.P = P; j.timer = j.limit; if (j.wait > 55) j.mood = Math.max(30, j.mood - 25);
    if (j.pin) { G.dyn.remove(j.pin); j.pin.material.dispose(); j.pin = null; }
    if (j.spr) { G.dyn.remove(j.spr); j.spr.material.dispose(); j.spr = null; }
    if (j.fig) {
      var f = j.fig, seat = seatFor(P); j.seat = seat;
      if (seat) { P.body.add(f.root); f.root.position.set(P.seats[seat][0], P.seats[seat][1] - f.sitY, P.seats[seat][2]); f.root.rotation.set(0, 0, 0); if (f.shared) f.shared.pose("Sit", 0); }
      else if (P.fly) { j.rise = 0.75; j.rx = f.root.position.x; j.rz = f.root.position.z; }     // beamed up into the saucer
      else { G.dyn.remove(f.root); f.root.visible = false; }
    }
    if (P.fly) { P.beamT = 1.2; G.addPuff(j.wx, 1.2, j.wz, 0x3ddc4a, 10, 4); }
    Sfx.play("pickup"); J.dirty = true; syncZones(); P.guideT = 0;
    if (j.who) { J.say(j.who, LT.pick(LT.CHAT.pickup[j.who] || ["Thanks!"])); if (j.who === "oliver" && Math.random() < 0.6) J.say("oliver", LT.pick(LT.CHAT.shortcut)); }
    else J.big(P, LT.ITEMS[j.item].name + "!", "ok");
    if (J.tut === 1) { J.tut = 2; J.tip("Now follow the big green arrow. Stop in the green ring to drop off.", 7); }
    if (J.ch && J.ch.onBoard) J.ch.onBoard(j);
  }
  function drop(j, P) {
    var W = G.world, pl = W.places[j.to], on = !j.late && j.timer > 0;
    j.state = "done"; j.onTime = on; j.rise = 0;
    if (P.fly) { P.beamT = 1.2; G.addPuff(pl.wx, 2.4, pl.wz, 0x3ddc4a, 10, 4); }
    var base = 3 + j.len * 0.02, moodF = 0.6 + j.mood / 100, fare = on ? base * moodF + Math.min(6, j.timer * 0.15) : base * 0.3;
    if (j.care !== undefined) fare *= 0.5 + j.care / 200;
    fare = Math.round(fare); J.tips += fare; P.tips += fare; P.drops++; J.delivered++; if (on) { J.onTime++; P.onTime++; }
    if (on && !J.noClock) { var bonus = Math.round((4 + Math.min(9, j.timer * 0.3)) * (1 - Math.min(G.cfg.day || 6, 20) * 0.01)); J.clock += bonus; J.big(P, "On time!  +" + bonus + " sec   +$" + fare, "ok"); Sfx.play("drop"); }
    else if (on) { J.big(P, "Delivered!  +$" + fare, "ok"); Sfx.play("drop"); }
    else { J.big(P, "Late...  +$" + fare, "late"); Sfx.play("late"); }
    if (j.fig) {
      var f = j.fig; G.dyn.add(f.root); f.root.visible = true; f.root.position.set(pl.wx, 0, pl.wz); f.root.rotation.set(0, Math.atan2(pl.fx, pl.fz), 0); f.cheer = 3.5;
      if (f.shared) f.shared.play(on ? "Cheer" : "Sad", 0.1);
      J.say(j.who, on ? LT.pick(LT.CHAT.drop[j.who] || ["Thanks!"]) : LT.pick(LT.CHAT.late));
    }
    G.addPuff(pl.wx, 1.5, pl.wz, on ? 0xffe14a : 0x9aa0aa, 10, 5);
    J.dirty = true; syncZones(); P.guideT = 0;
    if (J.tut === 2) { J.tut = 3; J.tip("You can carry several people at once. Pick the smartest order!", 7); }
    if (J.ch && J.ch.onDrop) J.ch.onDrop(j, on);
  }
  function mood(P, test, amt) { J.jobs.forEach(function (j) { if (j.state === "riding" && j.P === P && j.who && (!test || test(j))) j.mood = LT.clamp(j.mood + amt, 0, 100); }); }
  function trait(j) { return (LT.RIDERS[j.who] || {}).trait; }
  function riderSay(P, table) {
    var r = J.jobs.filter(function (j) { return j.state === "riding" && j.P === P && j.who; }); if (!r.length) return;
    var j = LT.pick(r); J.say(j.who, LT.pick(table[j.who] || table.any));
  }
  function cargoHit(P, amt) {
    var net = LT.save.own.net ? 0.5 : 1;
    J.jobs.forEach(function (j) { if (j.state === "riding" && j.P === P && j.care !== undefined) { j.care = Math.max(0, j.care - amt * net); if (j.care <= 0 && !j.broken) { j.broken = true; J.big(P, (j.item ? LT.ITEMS[j.item].name : "Grandma") + ": oh no!", "late"); if (J.ch && J.ch.onBroken) J.ch.onBroken(j); } } });
  }

  // ---- things the driving code reports
  J.stunt = function (P, kind, val) {
    if (J.state !== "play") return;
    var pts = 0, label = "";
    if (kind === "air") { P.stat.jumps++; P.stat.air = Math.max(P.stat.air, val); pts = val > 1.2 ? 3 : 1; label = val > 1.2 ? "BIG AIR!" : "Air time!"; mood(P, function (j) { return trait(j) === "stunts"; }, 12); if (!LT.save.own.gyro && LT.save.veh !== "wagon") mood(P, function (j) { return j.who === "rick" || j.who === "grandma"; }, -8); cargoHit(P, val > 1 ? 12 : 5); if (Math.random() < 0.5) riderSay(P, LT.CHAT.jump); }
    else if (kind === "near") { P.stat.near++; pts = 2; label = "Close call!"; Sfx.play("miss"); mood(P, function (j) { return trait(j) === "stunts" || trait(j) === "fast"; }, 8); if (Math.random() < 0.3) riderSay(P, LT.CHAT.near); }
    else if (kind === "drift") { pts = val > 2.5 ? 2 : 1; label = "Drift!"; }
    else if (kind === "knock") { pts = 0.5; label = "Boing!"; }
    else if (kind === "smash") { pts = 0.25; label = "SMASH!"; }
    P.combo = P.comboT > 0 ? P.combo + 1 : 1; P.comboT = 5; J.maxCombo = Math.max(J.maxCombo || 0, P.combo);
    var tip = Math.round(pts * Math.min(P.combo, 8)); J.tips += tip; P.tips += tip;
    var h = J.huds[P.idx]; if (h) { h.combo.textContent = label + (P.combo > 1 ? "  Mom Combo x" + P.combo : "") + (tip ? "  +$" + tip : ""); h.combo.className = "combo on"; h.comboT = 1.6; }
    if (J.ch && J.ch.onStunt) J.ch.onStunt(P, kind, val);
  };
  J.bump = function (P, imp, kind) {
    if (G.time - P.lastBump < 0.5) return; P.lastBump = G.time;
    Sfx.play(kind === "cow" || kind === "goat" ? "moo" : "bump"); P.shake = 0.35; P.combo = 0; P.comboT = 0; P.bumps++; J.bumps = (J.bumps || 0) + 1;
    var soft = LT.save.own.bubble ? 0.5 : 1;
    mood(P, null, -8 * soft); if (!LT.save.own.gyro) mood(P, function (j) { return j.who === "rick"; }, -8 * soft);
    cargoHit(P, 34 * soft);
    if (kind === "cow" || kind === "goat") J.say("laurel", LT.pick(LT.CHAT.moo)); else if (Math.random() < 0.6) riderSay(P, LT.CHAT.bump);
    G.addPuff(P.x, 1, P.z, 0xffffff, 6, 6);
    if (J.ch && J.ch.onBump) J.ch.onBump(P);
  };
  J.knocked = function (P, model, isProp) { J.stunt(P, "knock", 1); if (J.ch && J.ch.onKnock) J.ch.onKnock(P, model, isProp); };
  J.crowd = function (P) { mood(P, null, -3); if (Math.random() < 0.5) J.say("laurel", LT.pick(LT.CHAT.student)); };
  J.wantNotes = function () { if (J.ch && J.ch.kind === "notes") return true; for (var i = 0; i < J.jobs.length; i++) { var j = J.jobs[i]; if (j.state === "riding" && j.who && trait(j) === "music") return Math.random() < 0.7; } return false; };
  J.picked = function (P, k) {
    if (k.type === "note") { Sfx.play("note"); mood(P, function (j) { return trait(j) === "music"; }, 7); J.tips += 1; P.tips += 1; J.notes = (J.notes || 0) + 1; if (Math.random() < 0.12) riderSay(P, { any: LT.CHAT.music }); }
    else { Sfx.play("coin"); J.tips += 2; P.tips += 2; J.coins = (J.coins || 0) + 1; }
    if (k.found) { LT.save.found[k.found] = 1; LT.store(); if (k.type === "courtnee") J.foundPop(k); else J.big(P, k.label || "Found it!", "ok"); Sfx.play("star"); if (k.type !== "coin") { J.tips += 10; } }
    if (J.ch && J.ch.onPick) J.ch.onPick(P, k);
  };
  J.honk = function (P) {
    Sfx.honk(LT.save.horn, !!LT.save.own.horn); var n = G.pullOver(P, LT.save.own.horn ? 60 : 16);
    if (n && LT.save.own.horn && Math.random() < 0.3) J.say("laurel", "Coming through!");
  };
  J.gadget = function (P) {
    if (!LT.save.own.snack) return; if (P.snackT > 0) { Sfx.play("nope"); return; }
    P.snackT = 20; Sfx.play("snack"); mood(P, null, 30); J.big(P, "Snack time!", "ok"); G.addPuff(P.x, 2.4, P.z, 0xd8a85a, 12, 6);
  };
  J.locked = function () { return J.state !== "play"; };
  J.startSpot = function (cfg, idx) {
    var W = LT.getWorld(cfg.world || "ohio");
    if (cfg.at) return [cfg.at[0] - idx * 5, cfg.at[1] + idx * 5, cfg.at[2] * Math.PI / 180];
    var pl = W.places[cfg.startAt || (W.space ? "moonhome" : "home")], h = placeHeading(pl);
    return [pl.x - Math.sin(h) * (idx * 7) - pl.fx * idx * 0, pl.z - Math.cos(h) * (idx * 7), h];
  };
  // where the arrow points
  J.aim = function (P) {
    var W = G.world, best = null, bt = 1e9, i, j;
    if (J.ch && J.ch.aim) { var t = J.ch.aim(P); if (t) { P.target = "pt"; P.gx = t[0]; P.gz = t[1]; P.gd = Math.hypot(t[0] - P.x, t[1] - P.z); P.targetName = t[2] || ""; return; } }
    for (i = 0; i < J.jobs.length; i++) { j = J.jobs[i]; if (j.state === "riding" && j.P === P && j.timer < bt) { bt = j.timer; best = j; } }
    var id = best ? best.to : null;
    if (!best) {
      var bd = 1e9;
      for (i = 0; i < J.jobs.length; i++) { j = J.jobs[i]; if (j.state !== "waiting") continue; var pl = W.places[j.from], d = Math.hypot(pl.x - P.x, pl.z - P.z); if (d < bd) { bd = d; id = j.from; } }
    }
    if (!id) { P.target = null; return; }
    W.guide(P.x, P.z, id, _g); P.target = id; P.gx = _g.x; P.gz = _g.z; P.gd = Math.max(Math.hypot(W.places[id].x - P.x, W.places[id].z - P.z), 0); P.targetName = (best ? "" : "Pick up at ") + W.places[id].name;
  };

  // ------------------------------------------------------------------ random jobs (endless, free drive, two players)
  function randomJob() {
    var W = G.world, who = null, tries = 0, pool = POOL.concat(W.space ? ["alien", "courtnee"] : []), ids = Object.keys(W.places), P = G.players[0];
    while (tries++ < 20) { var w = LT.pick(pool); if (!busy(w) && !(G.figs[w] && G.figs[w].cheer > 0)) { who = w; break; } }
    if (!who) return;
    if (Math.random() < 0.25) who = "item:" + LT.pick(["grocery", "pizza", "books", "lunch", "eggs", "coffee"]);
    var from = null, to = null, maxLen = 260 + J.elapsed * 2.5;
    for (tries = 0; tries < 40 && !to; tries++) {
      var a = LT.pick(ids), b = LT.pick(ids); if (a === b) continue;
      var pa = W.places[a]; if (Math.hypot(pa.x - P.x, pa.z - P.z) > 260 + tries * 20) continue;
      var len = W.routeLen(a, b); if (len < 90 || len > maxLen + tries * 15) continue;
      from = a; to = b;
    }
    if (to) { var j = addJob(who, from, to, 0, J.mode === "free" ? { noLimit: true } : null); spawn(j); }
  }

  // ------------------------------------------------------------------ errand challenges
  function setupChal(c) {
    var W = G.world, ch = J.ch = { kind: c.kind, c: c, prog: 0, need: c.need || 1, mark: [] }, i;
    J.clock = c.time; J.goalText = function () { return ch.label ? ch.label() : ch.prog + " / " + ch.need; };
    function gateRing(x, z, col) { var o = ringObj(col); o.position.set(x, 0.15, z); o.scale.set(7, 1, 7); o.userData.beam.scale.set(0.3, 1, 0.3); G.dyn.add(o); return o; }
    if (c.kind === "gates") {
      ch.need = c.gates.length - 1; ch.i = 1; ch.rings = c.gates.map(function (g, k) { var o = gateRing(g[0], g[1], k === 1 ? 0x3ee04a : 0xffd23a); o.visible = k > 0; return o; });
      ch.mark = [c.gates[1]];
      ch.aim = function () { var g = c.gates[ch.i]; return g ? [g[0], g[1], "Next ring"] : null; };
      ch.tick = function (P) {
        var g = c.gates[ch.i]; if (!g) return;
        if (Math.hypot(P.x - g[0], P.z - g[1]) < 9) { ch.rings[ch.i].visible = false; ch.i++; ch.prog++; Sfx.play("coin"); if (ch.rings[ch.i]) { ch.rings[ch.i].userData.mat.color.set(0x3ee04a); ch.rings[ch.i].userData.beam.material.color.set(0x3ee04a); ch.mark = [c.gates[ch.i]]; } else ch.mark = []; }
      };
    } else if (c.kind === "jumps") { ch.onStunt = function (P, k, v) { if (k === "air" && v >= c.air) { ch.prog++; J.big(P, ch.prog + " of " + ch.need + "!", "ok"); } }; }
    else if (c.kind === "bowl") {
      var pts = [];
      if (c.line) for (i = 0; i < c.need + 4; i++) { var u = (i + 0.5) / (c.need + 4); pts.push([LT.lerp(c.line[0][0], c.line[1][0], u) + (i % 3 - 1) * 2.4, LT.lerp(c.line[0][1], c.line[1][1], u) + ((i * 7) % 3 - 1) * 2.4]); }
      if (c.ring) for (i = 0; i < c.need + 6; i++) { var e = i % 4, a = c.ring[e], b = c.ring[(e + 1) % 4], u2 = 0.15 + 0.7 * (((i / 4) | 0) + 0.5) / Math.ceil((c.need + 6) / 4); var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); pts.push([a[0] + dx * u2 - dz / l * 4.5, a[1] + dz * u2 + dx / l * 4.5]); }
      if (c.grid) for (i = 0; i < c.grid[2] * c.grid[3]; i++) pts.push([c.grid[0] + (i % c.grid[2]) * c.grid[4] - c.grid[2] * c.grid[4] / 2, c.grid[1] + ((i / c.grid[2]) | 0) * c.grid[4]]);
      pts.forEach(function (p) { G.addProp(c.prop, p[0], p[1], Math.random() * 6); });
      ch.mark = pts.slice(0, 1);
      ch.onKnock = function (P, model, isProp) { if (isProp || model === c.prop) ch.prog++; };
      ch.aim = function (P) { var bd = 1e9, bp = null; G.props.forEach(function (p) { if (p.t > 0) return; var d = Math.hypot(p.x - P.x, p.z - P.z); if (d < bd) { bd = d; bp = p; } }); return bp ? [bp.x, bp.z, "Bonk them"] : null; };
    } else if (c.kind === "deliver") {
      ch.need = c.to.length; c.to.forEach(function (to) { spawn(addJob("item:" + c.item, c.from, to, 0, { noLimit: true })); });
      ch.onDrop = function () { ch.prog++; };
    } else if (c.kind === "fragile") {
      var j = addJob(c.rider || ("item:" + c.item), c.from, c.to, 0, { noLimit: true, care: 100 }); spawn(j);
      ch.label = function () { return "Care " + Math.round(j.care) + "%"; };
      ch.onDrop = function () { ch.prog = 1; ch.care = j.care; }; ch.onBroken = function () { J.finish("broken"); };
    } else if (c.kind === "park") {
      ch.need = c.spots.length; ch.i = 0; ch.hold = 0;
      ch.rings = c.spots.map(function (s, k) { var o = gateRing(s[0], s[1], k ? 0xffd23a : 0x3ee04a); o.scale.set(3.4, 1, 3.4); return o; });
      ch.aim = function () { var s = c.spots[ch.i]; return s ? [s[0], s[1], "Park here"] : null; };
      ch.tick = function (P, dt) {
        var s = c.spots[ch.i]; if (!s) return;
        var ok = Math.hypot(P.x - s[0], P.z - s[1]) < 1.9 && Math.abs(P.speed) < 0.8 && Math.abs(Math.sin(P.h - s[2] * Math.PI / 180)) < 0.3;
        ch.hold = ok ? ch.hold + dt : 0;
        if (ch.hold > 0.7) { ch.rings[ch.i].visible = false; ch.i++; ch.prog++; ch.hold = 0; Sfx.play("drop"); J.big(P, "Parked!", "ok"); if (ch.rings[ch.i]) { ch.rings[ch.i].userData.mat.color.set(0x3ee04a); ch.rings[ch.i].userData.beam.material.color.set(0x3ee04a); } }
      };
    } else if (c.kind === "near") { ch.onStunt = function (P, k) { if (k === "near") ch.prog++; }; }
    else if (c.kind === "drift") { ch.label = function () { return Math.floor(G.players[0].stat.drift) + " / " + ch.need + " sec"; }; ch.tick = function (P) { ch.prog = Math.floor(P.stat.drift); }; }
    else if (c.kind === "coins") {
      var r = LT.rng(99); for (i = 0; i < c.need + 8; i++) G.addPick("coin", c.area[0] + (r() - 0.5) * 2 * c.area[2], c.area[1] + (r() - 0.5) * 2 * c.area[3], true);
      ch.onPick = function (P, k) { if (k.type === "coin") ch.prog++; };
      ch.aim = function (P) { var bd = 1e9, bp = null; G.picks.forEach(function (p) { if (!p.keep) return; var d = Math.hypot(p.x - P.x, p.z - P.z); if (d < bd) { bd = d; bp = p; } }); return bp ? [bp.x, bp.z, "Coins"] : null; };
    } else if (c.kind === "notes") { ch.onPick = function (P, k) { if (k.type === "note") ch.prog++; }; }
    if (c.rider && c.kind !== "fragile") { var P0 = G.players[0], jj = addJob(c.rider, c.from || Object.keys(W.places)[0], c.to || Object.keys(W.places)[1], 0, { noLimit: true, fake: true }); jj.state = "riding"; jj.P = P0; jj.timer = jj.limit = 9999; jj.len = 100; var f = jj.fig = G.figure(c.rider), seat = P0.seats ? 1 : 0; jj.seat = seat; if (seat) { P0.body.add(f.root); f.root.visible = true; f.root.position.set(P0.seats[seat][0], P0.seats[seat][1] - f.sitY, P0.seats[seat][2]); f.root.rotation.set(0, 0, 0); if (f.shared) f.shared.pose("Sit", 0); } jj.state = "fake"; }
  }
  function ringObj(col) { var o = LT.kitObject("zone"), mat = new T.MeshBasicMaterial({ color: col }); o.traverse(function (m) { if (m.isMesh) m.material = mat; }); var beam = new T.Mesh(new T.CylinderGeometry(1, 1, 40, 12, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false, fog: false })); beam.position.y = 20; o.add(beam); o.userData.mat = mat; o.userData.beam = beam; return o; }

  // ------------------------------------------------------------------ a drive begins
  J.begin = function (cfg) {
    var W = G.world;
    J.jobs = []; J.byId = {}; J.zones = []; J.state = "count"; J.count = 2.6; J.elapsed = 0; J.tips = 0; J.delivered = 0; J.onTime = 0; J.bumps = 0; J.coins = 0; J.notes = 0; J.maxCombo = 0;
    J.mode = cfg.mode; J.ch = null; J.goalText = null; J.noClock = false; J.slack = 0; J.tut = 0; J.genT = 0; J.endT = 0; sayQ.length = 0; sayGap = 1; J.extra = [];
    J.makeHud(cfg.two ? 2 : 1);
    if (cfg.mode === "story") {
      var D = cfg.dayDef; J.clock = D.clock * (1 - D.n * 0.006) * (1 + (cfg.easy || 0) * 0.25) * (LT.isTouch ? 1.1 : 1);
      D.jobs.forEach(function (d) { addJob(d[1], d[2], d[3], d[0]); });
      J.total = J.jobs.length; J.need = D.need ? J.total : Math.ceil(J.total * 0.6);
      J.goalText = function () { return J.delivered + " / " + J.need + " rides"; };
      if (D.tut) J.tut = 1;
      if (D.parade) parade();
    } else if (cfg.mode === "endless") { J.clock = 75; J.goalText = function () { return J.delivered + " rides"; }; }
    else if (cfg.mode === "versus") { J.clock = 150; J.slack = 2.2; J.goalText = function (P) { return P.drops + " rides"; }; }
    else if (cfg.mode === "free") { J.noClock = true; freeStuff(); J.goalText = function () { return J.foundCount() + " found"; }; }
    else if (cfg.mode === "chal") { setupChal(cfg.chal); }
    // Uncle Courtnee stands outside his garage
    var gp = W.places[W.space ? "moongarage" : "garage"];
    if (gp && !J.jobs.some(function (j) { return j.who === "courtnee"; })) {
      var f = G.figure("courtnee"); G.dyn.add(f.root); f.root.visible = true; f.root.position.set(gp.wx + gp.fz * 4 - gp.fx * 4, 0, gp.wz - gp.fx * 4 - gp.fz * 4); f.root.rotation.set(0, Math.atan2(gp.fx, gp.fz), 0); if (f.shared) f.shared.play("Wave", 0); J.courtnee = f;
    } else J.courtnee = null;
    if (cfg.sky === "night" && W.id === "ohio") millLights();
    if (cfg.sky === "snow" && W.id === "ohio") { [[310, 108], [8, -60], [-190, 70]].forEach(function (p) { var o = LT.kitObject("snowman"); o.position.set(p[0], 0, p[1]); G.dyn.add(o); }); }
    J.dirty = true; syncZones(); Sfx.music(W.space ? "space" : cfg.mode === "story" && cfg.dayDef.part === 1 ? "country" : "drive");
    J.big(null, "Ready...", ""); Sfx.play("ready");
  };
  function millLights() {
    var W = G.world, pl = W.places.mill; if (!pl) return;
    var n = 90, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), cs = [[1, 0.2, 0.2], [0.2, 1, 0.3], [1, 0.9, 0.2], [0.3, 0.6, 1]], r = pl.rot * Math.PI / 180;
    for (var i = 0; i < n; i++) { var u = (i % 30) / 29 - 0.5, row = (i / 30) | 0, lx = u * 13, y = 3 + row * 4.6 + Math.abs(u) * (row === 2 ? -6 : 0) + (row === 2 ? 5 : 0), lz = 5.4; pos[i * 3] = pl.bx + lx * Math.cos(r) + lz * Math.sin(r); pos[i * 3 + 1] = y; pos[i * 3 + 2] = pl.bz - lx * Math.sin(r) + lz * Math.cos(r); var c = cs[i % 4]; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
    var p = new T.Points(g, new T.PointsMaterial({ size: 1.1, vertexColors: true, fog: false })); p.frustumCulled = false; G.dyn.add(p);
  }
  function parade() {
    var W = G.world;
    function bar(x, z, rot) { for (var k = -1; k <= 1; k++) { var o = LT.kitObject("barrier"); o.position.set(x + Math.cos(rot) * k * 3.4, 0, z - Math.sin(rot) * k * 3.4); o.rotation.y = rot; o.scale.setScalar(1.3); G.dyn.add(o); } W.temp.push({ x: x, z: z, hx: 7.5, hz: 0.8, c: Math.cos(rot), s: Math.sin(rot), kind: "barrier" }); }
    bar(0, -62, 0); bar(0, 62, 0);
    [["float", 0, -36, "#d8402e"], ["float", 0, 8, "#3a78c8"], ["float", 0, 40, "#8a4ad8"], ["balloon", 0, -14], ["tent", -11, 22, "#ffb020"], ["tent", 11, -30, "#2f9e3c"]].forEach(function (s) {
      var o = LT.kitObject(s[0], { tint: s[3] }); o.position.set(s[1], 0, s[2]); G.dyn.add(o); J.extra.push({ o: o, bob: s[0] === "balloon" ? 1 : 0, y: 0 });
    });
    for (var i = 0; i < 14; i++) { var o = LT.kitObject(i % 2 ? "person" : "person2", { tint: i < 8 ? "#d8402e" : ["#3a78c8", "#ffb020", "#2f9e3c"][i % 3] }); var x = i < 8 ? (i % 2 ? 1.6 : -1.6) : (i % 2 ? 9.5 : -9.5), z = i < 8 ? -28 + ((i / 2) | 0) * 2.2 : -50 + i * 7; o.position.set(x, 0, z); o.rotation.y = i < 8 ? 0 : (x > 0 ? -1.57 : 1.57); G.dyn.add(o); J.extra.push({ o: o, bob: 2, y: 0, ph: i }); }
  }
  var shadowGeo = null, shadowM = null;
  function shadowMat() {
    if (shadowM) return shadowM;
    var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(0.6, "rgba(0,0,0,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    shadowM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 });
    return shadowM;
  }
  // the pop-up when a hidden Uncle Courtnee is found: his disguise, its name and how many are left
  var popT = 0;
  J.foundPop = function (k) {
    var el = document.getElementById("foundpop"); if (!el) return;
    var n = 0, tot = (G.world.def.hidden || []).length; for (var i = 0; i < tot; i++) if (LT.save.found[G.world.id + "h" + i]) n++;
    el.innerHTML = LT.pic(k.pic, "", "Uncle Courtnee") + "<div><b>You found Uncle Courtnee!</b>" + (k.name ? "<span>He was " + k.name + ".</span>" : "") + "<i>" + n + " of " + tot + " found here &nbsp; +$10</i></div>";
    el.className = "on"; clearTimeout(popT); popT = setTimeout(function () { el.className = ""; }, 3600);
  };
  J.hidePop = function () { var el = document.getElementById("foundpop"); if (el) el.className = ""; clearTimeout(popT); };
  // the hide and seek list for the pause screen: every disguise, dark until it is found
  J.huntList = function () {
    var W = G.world; if (!W || W.space || G.cfg.mode !== "free") return "";
    var n = 0, h = "";
    LT.DISGUISES.forEach(function (dg, i) { var f = !!LT.save.found[W.id + "h" + i]; if (f) n++; h += '<span class="hd' + (f ? " got" : "") + '" title="' + (f ? dg.name : "Still hiding " + dg.where) + '">' + LT.pic("disg-" + dg.id, "", f ? dg.name : "?") + "</span>"; });
    return "<b>Hide and seek: " + n + " of " + LT.DISGUISES.length + " Uncle Courtnees found</b><div class=\"hunt\">" + h + "</div>";
  };
  function freeStuff() {
    var W = G.world, d = W.def;
    // the hidden Uncle Courtnees: in Ohio each wears his own disguise (a standing cut-out that always faces the camera, feet on
    // the ground, with a soft shadow); out in space he uses his garage poses
    var poses = ["welcome", "wrench", "thumbs", "bolts", "rocket", "creeper"];
    (d.hidden || []).forEach(function (p, i) {
      var key = W.id + "h" + i; if (LT.save.found[key]) return;
      var dg = W.space ? null : LT.DISGUISES[i], pic = dg ? "disg-" + dg.id : "court-" + poses[i % 6];
      var t = LT.tex("sprites/" + pic, false), s = new T.Sprite(new T.SpriteMaterial({ map: t, color: t ? 0xffffff : 0x8a5a34 }));
      var k = { type: "courtnee", x: p[0], z: p[1], s: s, keep: true, found: key, pic: pic, label: "You found Uncle Courtnee!  +$10", name: dg ? dg.name : "" };
      if (dg) {
        var hgt = 3.7, asp = t && t.image && t.image.width ? t.image.width / t.image.height : 0.7;
        s.center.set(0.5, 0.02); s.scale.set(hgt * asp, hgt, 1); s.position.set(p[0], 0, p[1]); k.ground = true;
        if (t && !(t.image && t.image.width)) { var img = t.image; if (img && img.addEventListener) img.addEventListener("load", function () { s.scale.set(hgt * img.width / img.height, hgt, 1); }); }
        var sh = new T.Mesh(shadowGeo || (shadowGeo = new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2)), shadowMat()); sh.scale.set(1.5, 1, 0.75); sh.position.set(p[0], 0.09, p[1]); sh.renderOrder = 2; G.dyn.add(sh); k.sh = sh;
      } else { s.scale.set(3.4, 3.4, 1); s.position.set(p[0], 2, p[1]); }
      G.dyn.add(s); G.picks.push(k);
    });
    (d.coins || []).forEach(function (p, i) { var key = W.id + "c" + i; if (LT.save.found[key]) return; var k = G.addPick("coin", p[0], p[1], true); k.found = key; k.label = "Golden wheel coin!"; k.s.scale.set(2.6, 2.6, 1); });
  }
  J.foundCount = function () { var n = 0; for (var k in LT.save.found) n++; return n + " of " + ((LT.OHIO.hidden.length + LT.OHIO.coins.length) + (LT.save.space ? LT.SPACE.hidden.length + LT.SPACE.coins.length : 0)); };

  J.update = function (dt) {
    var W = G.world, i, j, P, cfg = G.cfg;
    if (J.state === "count") {
      J.count -= dt;
      if (J.count < 1.3 && !J.said) { J.said = 1; J.big(null, "Set...", ""); Sfx.play("ready"); }
      if (J.count <= 0) { J.state = "play"; J.said = 0; J.big(null, "GO!", "ok"); Sfx.play("go"); if (J.tut === 1) J.tip(LT.In.last === "touch" ? "Hold GAS and steer. Stop in the yellow ring to pick people up." : LT.In.last === "pad" ? "RT or A is gas, LT or B is brake. Stop in the yellow ring to pick people up." : "Arrow keys or WASD to drive. Stop in the yellow ring to pick people up.", 8); else if (cfg.mode === "chal") J.tip(cfg.chal.text, 6); else if (cfg.mode === "free") J.tip("No clock. Explore! Find the hidden Uncle Courtnees and golden coins. Stop at the garage to shop.", 8);
        if (LT.Smash && J.tut !== 1) { var st = LT.Smash.tip(G.players[0]); if (st) J.tip(st, 9); } }
      updateHud(dt); return;
    }
    if (J.state === "done") { J.endT -= dt; if (J.endT <= 0 && !J.sent) { J.sent = true; LT.Menus.result(J.res); } updateHud(dt); return; }
    J.elapsed += dt; if (!J.noClock) J.clock -= dt;
    // new jobs
    var active = 0; for (i = 0; i < J.jobs.length; i++) if (J.jobs[i].state === "waiting" || J.jobs[i].state === "riding") active++;
    if (cfg.mode === "story") {
      for (i = 0; i < J.jobs.length; i++) { j = J.jobs[i]; if (j.state !== "pending") continue; if ((j.t <= J.elapsed || active < 2) && (!j.who || (!busy(j.who) && !(G.figs[j.who] && G.figs[j.who].cheer > 0)))) { spawn(j); active++; } }
    } else if (cfg.mode === "endless" || cfg.mode === "versus" || cfg.mode === "free") {
      J.genT -= dt; var cap = cfg.mode === "free" ? 2 : Math.min(5, 2 + Math.floor(J.elapsed / 50) + (cfg.two ? 1 : 0));
      if (J.genT <= 0 && active < cap) { J.genT = 1.5; randomJob(); }
    }
    // waiting and riding
    for (i = 0; i < J.jobs.length; i++) {
      j = J.jobs[i];
      if (j.state === "waiting") {
        j.wait += dt; var pl = W.places[j.from];
        if (j.pin) j.pin.position.y = (j.item ? 3.6 : 3.5) + Math.sin(G.time * 3 + j.id) * 0.2;
        if (j.spr) j.spr.position.y = 1.6 + Math.sin(G.time * 3 + j.id) * 0.2;
        if (j.fig && !j.fig.shared) j.fig.root.position.y = Math.abs(Math.sin(G.time * 4 + j.id)) * 0.25;
        for (var p = 0; p < G.players.length; p++) {
          P = G.players[p];
          if (Math.hypot(P.x - pl.x, P.z - pl.z) < 8 && Math.abs(P.speed) < 7 && (P.fly ? P.y < 5.4 : P.y < 1)) {
            if (j.item || riderCount(P) < P.seatCount) board(j, P); else if (!P.fullT || G.time - P.fullT > 4) { P.fullT = G.time; J.big(P, "The van is full!", "late"); }
            break;
          }
        }
      } else if (j.state === "riding") {
        P = j.P; j.timer -= dt;
        if (j.rise > 0 && j.fig) {
          j.rise -= dt; var ru = 1 - Math.max(0, j.rise) / 0.75, rf = j.fig.root;
          rf.position.set(LT.lerp(j.rx, P.x, ru), ru * ru * Math.max(0, P.y - 1), LT.lerp(j.rz, P.z, ru)); rf.rotation.y += dt * 9;
          if (j.rise <= 0) { G.dyn.remove(rf); rf.visible = false; }
        }
        if (j.timer <= 0 && !j.late && !j.noLimit) { j.late = true; j.mood = Math.min(j.mood, 20); J.dirty = true; }
        var tr = j.who ? trait(j) : null, sp = Math.abs(P.speed);
        if (tr === "fast") j.mood = LT.clamp(j.mood + (sp > P.maxNow * 0.8 ? 2.5 : sp < 6 ? -1.5 : 0) * dt, 0, 100);
        if (tr === "gentle" && P.drifting) j.mood = Math.max(0, j.mood - 6 * dt);
        if (tr === "smooth" && P.surf !== "road" && P.surf !== "lot" && sp > 8 && !LT.save.own.gyro && LT.save.veh !== "wagon") j.mood = Math.max(0, j.mood - 3 * dt);
        if (j.item && LT.ITEMS[j.item].fragile && j.care === undefined) j.care = 100;
        var dp = W.places[j.to];
        if (Math.hypot(P.x - dp.x, P.z - dp.z) < 8.5 && sp < 8 && (P.fly ? P.y < 5.4 : P.y < 1)) drop(j, P);
      }
    }
    for (var k in G.figs) { var f = G.figs[k]; if (f.cheer > 0) { f.cheer -= dt; if (f.shared) f.shared.update(dt); else f.root.position.y = Math.abs(Math.sin(G.time * 8)) * 0.4; if (f.cheer <= 0 && !busy(f.who)) { G.dyn.remove(f.root); f.root.visible = false; } } else if (f.shared && f.root.parent === G.dyn) f.shared.update(dt); }
    for (i = 0; i < J.extra.length; i++) { var e = J.extra[i]; if (e.bob === 1) e.o.position.y = Math.sin(G.time * 1.2) * 0.8; else if (e.bob === 2) e.o.position.y = Math.abs(Math.sin(G.time * 5 + e.ph)) * 0.25; }
    for (i = 0; i < G.players.length; i++) { P = G.players[i]; if (P.comboT > 0) { P.comboT -= dt; if (P.comboT <= 0) P.combo = 0; } if (P.snackT > 0) P.snackT -= dt; if (J.ch && J.ch.tick) J.ch.tick(P, dt); }
    for (i = 0; i < J.zones.length; i++) { var z = J.zones[i]; if (z.o.visible) { z.o.rotation.y = G.time * 0.8; var s = 6.5 + Math.sin(G.time * 4) * 0.3; z.o.scale.set(s, 1, s); } }
    if (!J.noClock && J.clock < 10 && Math.floor(J.clock) !== J.lastTick) { J.lastTick = Math.floor(J.clock); Sfx.play("tick"); }
    // free drive: stop at the garage to shop
    if (cfg.mode === "free") { var gp = W.places[W.space ? "moongarage" : "garage"]; P = G.players[0]; if (gp && Math.hypot(P.x - gp.x, P.z - gp.z) < 8 && Math.abs(P.speed) < 2) { if (!J.shopOpen) { J.shopOpen = true; LT.Menus.garage("drive"); } } else J.shopOpen = false; }
    // is it over?
    if (cfg.mode === "story") {
      var left = 0; for (i = 0; i < J.jobs.length; i++) { var st = J.jobs[i].state; if (st === "pending" || st === "waiting" || st === "riding") left++; }
      if (!left) J.finish("all"); else if (J.clock <= 0) J.finish("time");
    } else if (cfg.mode === "chal") { if (J.ch.prog >= J.ch.need) J.finish("won"); else if (J.clock <= 0) J.finish("time"); }
    else if (!J.noClock && J.clock <= 0) J.finish("time");
    updateHud(dt);
  };

  J.finish = function (why) {
    if (J.state === "done") return;
    J.state = "done"; J.endT = 1.6; J.sent = false; J.clock = Math.max(0, J.clock);
    var cfg = G.cfg, sv = LT.save, res = { mode: cfg.mode, why: why, tips: Math.round(J.tips), delivered: J.delivered, onTime: J.onTime, total: J.total || 0, bumps: J.bumps, combo: J.maxCombo, stars: 0, win: false, cfg: cfg };
    if (cfg.mode === "story") {
      var D = cfg.dayDef, n = J.total, ok = J.delivered >= J.need;
      if (D.need) { ok = D.need.every(function (w) { return J.jobs.some(function (j) { return j.who === w && j.state === "done"; }); }); }
      res.win = ok; res.stars = !ok ? 0 : J.onTime >= n - (n >= 8 ? 1 : 0) ? 3 : J.onTime >= Math.ceil(n * 0.75) ? 2 : 1;
      res.need = J.need; res.day = D.n;
      if (ok) { var old = sv.stars[D.n] || 0; res.first = !old; if (res.stars > old) { res.tips += (res.stars - old) * 10; sv.stars[D.n] = res.stars; } if (D.n === 15) sv.space = 1; if (D.n === 20) sv.own["veh-cruiser"] = 1; }
    } else if (cfg.mode === "endless") {
      // a day driven in a Smash ride keeps its own best, so the ordinary record stays fair
      res.smash = G.players.some(function (p) { return !!p.veh.smash; });
      res.win = true; var key = (cfg.world === "space" ? "endlessSpace" : "endless") + (res.smash ? "Smash" : ""); res.best = sv[key] || 0; if (J.delivered > (sv[key] || 0)) { sv[key] = J.delivered; res.newBest = true; } }
    else if (cfg.mode === "versus") { var a = G.players[0], b = G.players[1]; res.win = true; res.p = [a.drops, b.drops]; res.pt = [Math.round(a.tips), Math.round(b.tips)]; res.tips = 0; }
    else if (cfg.mode === "chal") {
      var c = cfg.chal, won = J.ch.prog >= J.ch.need && why !== "broken"; res.win = won; res.chal = cfg.ci;
      if (won) { var fr = J.clock / c.time; res.stars = c.kind === "fragile" ? (J.ch.care >= 99 ? 3 : J.ch.care >= 60 ? 2 : 1) : fr > 0.35 ? 3 : fr > 0.15 ? 2 : 1; var o2 = sv.chal[cfg.ci] || 0; res.tips += 15 + res.stars * 5; if (res.stars > o2) sv.chal[cfg.ci] = res.stars; }
      else res.tips = Math.round(res.tips * 0.5);
    }
    sv.coins += res.tips; LT.store(); J.res = res;
    J.big(null, why === "time" && !res.win ? "Out of time!" : res.win ? "Nice driving!" : "Oh no!", res.win ? "ok" : "late"); Sfx.play(res.win ? "win" : "lose");
    Sfx.engine(0, false);
  };
  // leave a free drive (or quit): keep what was earned
  J.cashOut = function () { if (J.state === "play" && (G.cfg.mode === "free" || G.cfg.mode === "endless")) { LT.save.coins += Math.round(J.tips); J.tips = 0; LT.store(); } };
})();
