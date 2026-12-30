// The band as illustrated 2D cut-outs. Whoever has drawn poses in tex/band.js (KG.BAND.pose for Karah, KG.BAND.poses
// for everybody else, KG.BAND.opose for Karah's outfits, KG.BAND.drummer and KG.BAND.drummerRick) is shown as those whole pictures; anybody
// without them is a paper puppet: a few flat pictures (body, instrument, strumming forearm) standing up on the 3D stage. tools/cut_band.py cuts the pieces and writes tex/band.js (KG.BAND),
// which says where every piece goes in units of the body's height.
(function () {
  "use strict";
  var KG = window.KG, T = window.THREE;
  var Bd = KG.Band = {};
  var D = KG.BAND || { fam: {}, outfit: [], pose: {}, inst: {}, rival: {} };
  D.poses = D.poses || {}; D.opose = D.opose || [];
  // how tall everybody is on stage (stage units)
  Bd.H = { karah: 1.62, felix: 1.27, oliver: 1.45, eli: 1.6, laurel: 1.64, rick: 1.8, courtnee: 1.76, gremlin: 1.3, yeti: 2.05, alien: 1.75, feedback: 2.0 };
  var geo = null, shadowTex = null, poolTex = null, stickTex = null, tex = null;
  var STEP = 0.014;                      // each layer of a puppet sits this much nearer, so it is drawn on top

  function canvasTex(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  Bd.init = function (texFn) {
    tex = texFn; geo = new T.PlaneGeometry(1, 1);
    shadowTex = canvasTex(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, "rgba(10,4,24,.62)"); r.addColorStop(0.6, "rgba(10,4,24,.3)"); r.addColorStop(1, "rgba(10,4,24,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    poolTex = canvasTex(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    stickTex = canvasTex(8, 64, function (g) { g.fillStyle = "#e9c48a"; g.fillRect(2, 0, 4, 64); g.fillStyle = "#fff3d0"; g.fillRect(1, 0, 6, 8); g.strokeStyle = "#5a3a1a"; g.lineWidth = 1; g.strokeRect(1.5, 0.5, 5, 63); });
  };

  // a flat picture, w by h, in layer `layer` of puppet m
  function pic(m, name, w, h, layer) {
    var t = tex(name), mat = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, alphaTest: 0.02 });
    var o = new T.Mesh(geo, mat); o.scale.set(w, h, 1); o.position.z = (layer || 0) * STEP;
    if (!t) o.visible = false;
    m.mats.push(mat);
    return o;
  }
  function flat(t, w, d, blend) {        // a soft blob lying on the floor
    var g2 = flat.geo || (flat.geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    var o = new T.Mesh(g2, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: blend || T.NormalBlending }));
    o.scale.set(w, 1, d); o.position.y = 0.012; o.renderOrder = -1;
    return o;
  }
  // a forearm that turns about its elbow. a: { w, h, px, py, at } in body heights; returns the pivot
  function limb(m, name, a, H, layer, rest) {
    var piv = new T.Group(); piv.position.set(a.at[0] * H, a.at[1] * H, layer * STEP);
    var un = new T.Group(), sq = new T.Group(); piv.add(sq); sq.add(un);
    var o = pic(m, name, a.w * H, a.h * H, 0); o.position.set((0.5 - a.px) * a.w * H, -(0.5 - a.py) * a.h * H, 0);
    un.add(o);
    if (rest != null) { un.rotation.z = -rest; sq.scale.x = a.stretch || 1; piv.userData.rest = rest; }   // lie along x, squash, then aim
    return piv;
  }
  function instAt(o, hand, L, el, lift) {   // put an instrument so that the point 30% up from its tail is at the hand
    o.position.x = hand[0] + 0.2 * L * Math.cos(el); o.position.y = hand[1] + 0.2 * L * Math.sin(el) + (lift || 0); o.rotation.z = el - Math.PI / 2;
  }

  // the hair colour from the merch table (nothing for her own brown)
  function hairTint() { var h = KG.HAIRS && KG.HAIRS[KG.save.hair]; return KG.save.hair > 0 && h ? new T.Color(h.c).multiplyScalar(1.5) : null; }
  Bd.usesPoses = function () { return KG.save.outfit === 0 && KG.save.bass <= 1 && !KG.Q.rig && !!D.pose.play && !!KG.texURL("tex/k-play"); };

  // the drawn poses of somebody: { px: start of the picture names, P: { play: { w, fx, h }, ... } }, or null
  function poseSet(id) {
    if (KG.Q.rig) return null;
    if (id === "karah") return Bd.usesPoses() ? { px: "tex/k-", P: D.pose } : null;
    var P = D.poses[id];
    return P && P.play && KG.texURL("tex/p-" + id + "-play") ? { px: "tex/p-" + id + "-", P: P } : null;
  }
  // which picture stands for a state: the first of these that was drawn, else the playing one
  var ALT = { victory: ["victory", "cheer"], oops: ["oops"], jump: ["jump", "power"], power: ["power"], groove: ["groove"] };
  function pick(m, want) {
    var a = ALT[want] || [want], i;
    for (i = 0; i < a.length; i++) if (m.P[a[i]] && KG.texURL(m.pre + a[i])) return a[i];
    return "play";
  }

  // id: who. o: { star }.  Returns the puppet: { root, rig, mats, H, ... }
  Bd.make = function (id, o) {
    o = o || {};
    var H = Bd.H[id] || 1.6, m = { id: id, star: !!o.star, H: H, mats: [], root: new T.Group(), rig: new T.Group(), ph: Math.random() * 6.28, lean: 0, dir: 1, armOff: 0, slump: 0, cheer: 0, hop: 0, pop: 0, oops: 0, mode: "Idle", flip: 1, half: -1, bright: 1, tilt: o.star ? 0 : (Math.random() - 0.5) * 0.07 };
    m.shadow = flat(shadowTex, H * 0.62, H * 0.2); m.root.add(m.shadow);
    if (m.star) { m.pool = flat(poolTex, H * 1.5, H * 0.5, T.AdditiveBlending); m.pool.position.y = 0.008; m.pool.material.opacity = 0.5; m.root.add(m.pool); }
    m.root.add(m.rig);
    if (id === "karah") m.reach = 0.56;
    // o.smash: the Smash Guitar. The player is built from the cut-out pieces (not the whole drawn poses), because there
    // the instrument is a picture of its own, and that picture is swapped for its purple and green copy.
    var smash = !!o.smash && !!KG.Stage.smashInst, sn = function (name) { return smash ? KG.Stage.smashInst(name) : name; };
    var F = D.fam[id], hand, L, a, n, PS = smash ? null : poseSet(id);
    m.rival = id !== "karah" && !F;
    if (PS) {
      m.type = "pose"; m.pre = PS.px; m.P = PS.P; m.body = pic(m, m.pre + "play", 1, 1, 0); m.rig.add(m.body);
      if (id === "karah" && hairTint()) { m.hair = pic(m, "tex/k-play-hair", 1, 1, 0.5); m.hair.material.userData.tint = hairTint(); m.rig.add(m.hair); for (n in m.P) tex("tex/k-" + n + "-hair"); }
      for (n in m.P) tex(m.pre + n);                       // have them ready before they are needed
      m.pose = null; Bd.pose(m, "play");
      a = m.P.play;
      if (id !== "karah") m.reach = Math.max(0.4, (a.w - a.fx) * a.h + 0.1);     // how far the neck sticks out, in body heights
      m.w = Math.max(id === "karah" ? 0 : 0.7, a.w * a.h);
      if (m.rival) { m.rig.position.x = m.shadow.position.x = 0.1 * H; m.w += 0.3; }          // the rivals are drawn facing the player: keep their bass off hers
    } else if (id === "karah" && D.outfit[KG.save.outfit]) {
      var O = D.outfit[KG.save.outfit], bn = "tex/bass-" + KG.save.bass, bi = D.inst["bass-" + KG.save.bass] || { w: 0.48 };
      m.type = "outfit";
      m.body = pic(m, "tex/k-outfit-" + KG.save.outfit, O.w * H, H, 0); m.body.position.set((O.w / 2 - O.fx) * H, H / 2, 0); m.rig.add(m.body);
      if (hairTint()) { m.hair = pic(m, "tex/k-outfit-" + KG.save.outfit + "-hair", O.w * H, H, 0.5); m.hair.position.copy(m.body.position); m.hair.position.z = 0.5 * STEP; m.hair.material.userData.tint = hairTint(); m.rig.add(m.hair); }
      L = 0.66 * H; hand = [O.hand[0] * H, O.hand[1] * H];
      m.inst = pic(m, sn(bn), bi.w * L, L, 1); instAt(m.inst, hand, L, 0.52, -0.02 * H); m.rig.add(m.inst); m.instRot = m.inst.rotation.z;
      if (O.arm) { m.armL = limb(m, "tex/k-arm-" + KG.save.outfit, O.arm, H, 2, null); m.rig.add(m.armL); m.armBase = 0; m.armSwing = 0.5; }
      m.w = 0.75;
      // the drawn cheer and "oops" of this outfit (empty hands; the bass stays where it hangs)
      var OP = D.opose[KG.save.outfit];
      if (OP) { m.op = OP; m.opx = "tex/k-o" + KG.save.outfit + "-"; m.opose = null; m.stand = O; for (n in OP) { tex(m.opx + n); if (m.hair) tex(m.opx + n + "-hair"); } }
    } else if (F) {
      m.type = "fam";
      m.body = pic(m, "tex/band-" + id, F.w * H, H, 0); m.body.position.y = H / 2; m.rig.add(m.body);
      a = F.inst; n = D.inst["inst-" + id] || { w: 0.6 };
      m.inst = pic(m, sn("tex/inst-" + id), n.w * a.h * H, a.h * H, 1); m.inst.position.x = a.at[0] * H; m.inst.position.y = a.at[1] * H; m.inst.rotation.z = a.rot; m.rig.add(m.inst); m.instRot = a.rot;
      m.armR = limb(m, "tex/band-" + id + "-ar", F.arms.R, H, 2, F.arms.R.rest); m.armR.rotation.z = F.arms.R.play; m.fretBase = F.arms.R.play; m.rig.add(m.armR);
      m.armL = limb(m, "tex/band-" + id + "-al", F.arms.L, H, 3, F.arms.L.rest); m.armBase = F.arms.L.play; m.armL.rotation.z = m.armBase; m.armSwing = 1; m.rig.add(m.armL);
      m.reach = { rick: 0.66, courtnee: 0.6, oliver: 0.56, eli: 0.56 }[id] || 0.52;   // how far the neck sticks out, in body heights
      m.armUp = 2.25;                                       // where the strumming arm points when cheering
      m.w = 0.8;
    } else {
      // the rivals: the front view from their sheet, with their bass across the front
      var R = D.rival[id] || { w: 0.8 };
      m.type = "rival";
      m.body = pic(m, "tex/rival-" + id, R.w * H, H, 0); m.body.position.y = H / 2; m.rig.add(m.body);
      n = D.inst["inst-" + id] || { w: 0.5 }; L = H * (id === "gremlin" ? 0.78 : 0.62);
      m.inst = pic(m, sn("tex/inst-" + id), n.w * L, L, 1); instAt(m.inst, [-0.02 * H, (id === "gremlin" ? 0.3 : 0.36) * H], L, 0.5); m.rig.add(m.inst); m.instRot = m.inst.rotation.z;
      m.w = Math.max(0.8, R.w);
    }
    // how far the picture reaches behind (l) and in front (r, the neck side) of the feet, in body heights: the stage uses it to seat everybody
    if (m.type === "pose") { a = m.P.play; m.ext = { l: a.fx * a.h + (m.rival ? -0.1 : 0), r: (a.w - a.fx) * a.h + (m.rival ? 0.1 : 0), t: 1 }; for (n in m.P) m.ext.t = Math.max(m.ext.t, m.P[n].h); }
    else if (m.type === "rival") m.ext = { l: m.w * 0.5, r: m.w * 0.5 };
    else m.ext = { l: 0.3, r: m.reach || 0.5 };
    return m;
  };

  // the drawn poses
  Bd.pose = function (m, name) {
    if (m.type !== "pose" || m.pose === name) return;
    var P = m.P[name], t = tex(m.pre + name); if (!P || !t) return;
    var H = m.H * P.h;
    m.body.material.map = t; m.body.material.needsUpdate = true;
    m.body.scale.set(P.w * H, H, 1); m.body.position.set((P.w / 2 - P.fx) * H, H / 2 + (name === "jump" ? m.H * 0.06 : 0), 0);
    if (m.hair) { var ht = tex(m.pre + name + "-hair"); m.hair.visible = !!ht; m.hair.material.map = ht; m.hair.material.needsUpdate = true; m.hair.scale.copy(m.body.scale); m.hair.position.copy(m.body.position); m.hair.position.z = 0.5 * STEP; }
    if (m.pose) m.pop = 1;
    m.pose = name;
  };
  // Karah in an outfit: name is "cheer", "oops" or null (standing with the bass, as she is built)
  Bd.outfitPose = function (m, name) {
    if (!m.op || m.opose === name) return;
    var P = name ? m.op[name] : m.stand, nm = name ? m.opx + name : "tex/k-outfit-" + KG.save.outfit, t = tex(nm); if (!P || !t) return;
    var H = m.H * (P.h || 1);
    m.body.material.map = t; m.body.material.needsUpdate = true;
    m.body.scale.set(P.w * H, H, 1); m.body.position.set((P.w / 2 - P.fx) * H, H / 2, 0);
    if (m.hair) { var ht = tex(nm + "-hair"); m.hair.visible = !!ht; m.hair.material.map = ht; m.hair.material.needsUpdate = true; m.hair.scale.copy(m.body.scale); m.hair.position.copy(m.body.position); m.hair.position.z = 0.5 * STEP; }
    if (m.armL) m.armL.visible = !name;
    m.pop = 1; m.opose = name;
  };

  // the drawn drummers: three whole pictures each (both sticks up, right stick down, left stick down)
  var DRAWN_DRUMMER = { gremlin: ["drummer", "tex/drummer-"], rick: ["drummerRick", "tex/drummer-rick-"] };
  function drummerPics(id) {
    var q = DRAWN_DRUMMER[id], F = q && !KG.Q.rig && D[q[0]] && D[q[0]].frames;
    return F && F.length === 3 && KG.texURL(q[1] + 0) && KG.texURL(q[1] + 1) && KG.texURL(q[1] + 2) ? { frames: F, name: q[1] } : null;
  }
  Bd.canDrum = function (id) { return !!drummerPics(id); };
  // the drummer: Rick (while he is not a player yet) or one of the rivals behind the drum kit, with two sticks
  Bd.drummer = function (id) {
    var H = (Bd.H[id] || 1.3) * (id === "yeti" ? 0.8 : 1), m = { id: id, drummer: true, H: H, mats: [], root: new T.Group(), rig: new T.Group(), ph: 0, hitL: 0, hitR: 0, bright: 0.9, kitH: 1.3 };
    var R = D.rival[id] || { w: 0.8 }, K = D.drums || { w: 1.2 }, kh = m.kitH;
    m.shadow = flat(shadowTex, kh * K.w * 1.1, 0.5); m.root.add(m.shadow);
    m.root.add(m.rig);
    // drawn: Gus or Rick behind the kit in three pictures
    var DP = drummerPics(id), kw = K.w * kh;
    if (DP) {
      m.frames = DP.frames.map(function (f, i) {
        var fh = f.h * kw, o = pic(m, DP.name + i, f.w * fh, fh, i * 0.1); o.position.x = (f.w / 2 - f.fx) * fh; o.position.y = fh / 2; o.visible = i === 0; m.rig.add(o);
        m.total = Math.max(m.total || 0, fh); m.kitRel = Math.max(m.kitRel || 0, f.h);     // kitRel: how tall the picture is, in widths of the kit
        return o;
      });
      m.frame = 0; m.hold = 0;
      return m;
    }
    m.body = pic(m, "tex/rival-" + id, R.w * H, H, 0); m.body.position.y = H / 2 + 0.5; m.rig.add(m.body);
    m.sticks = [-1, 1].map(function (sx, i) {
      var piv = new T.Group(); piv.position.set(sx * 0.3 * H, 0.5 + H * 0.42, STEP);
      var s = pic(m, null, 0.05, 0.62, 0); s.material.map = stickTex; s.visible = true; s.position.y = 0.26; piv.add(s); piv.rotation.z = -sx * 0.9; m.rig.add(piv);
      return piv;
    });
    m.kit = pic(m, "tex/drums", K.w * kh, kh, 2); m.kit.position.y = kh / 2; m.root.add(m.kit);
    m.total = Math.max(kh, 0.5 + H);
    return m;
  };
  Bd.hit = function (m, k) { if (k === "snare" || k === "tom") m.hitR = 1; else m.hitL = 1; };

  Bd.strum = function (m) { m.lean = 1; m.dir = -m.dir; };
  Bd.miss = function (m, big) { m.oops = big ? 0.55 : 0.25; };
  Bd.mode = function (m, mode) { m.mode = mode; };

  var col = null;
  // st: { dt, time, beat, sp, energy, streak, light (THREE.Color), still, turn, playing }
  Bd.update = function (m, st) {
    var dt = st.dt, k = Math.min(1, dt * 10), i, H = m.H, still = st.still;
    col = col || new T.Color();
    var beat = st.beat, hopB = Math.abs(Math.sin(beat * Math.PI));
    if (m.drummer) {
      if (m.frames) {
        var fr = m.hitR > m.hitL ? (m.hitR > 0.3 ? 1 : 0) : (m.hitL > 0.3 ? 2 : 0);
        m.hitL = Math.max(0, m.hitL - dt * 8); m.hitR = Math.max(0, m.hitR - dt * 8);
        if (fr !== m.frame) { m.frames[m.frame].visible = false; m.frames[fr].visible = true; m.frame = fr; }
        m.rig.position.y = still ? 0 : hopB * 0.02; m.rig.rotation.z = still ? 0 : Math.sin(beat * Math.PI) * 0.02;
        m.rig.scale.y = 1 + (still ? 0 : (m.hitL + m.hitR) * 0.012);
        col.copy(st.light).multiplyScalar(m.bright * (st.sp ? 1.12 : 1));
        for (i = 0; i < m.mats.length; i++) m.mats[i].color.copy(col);
        return;
      }
      m.hitL = Math.max(0, m.hitL - dt * 8); m.hitR = Math.max(0, m.hitR - dt * 8);
      m.sticks[0].rotation.z = 0.95 - m.hitL * 0.8; m.sticks[1].rotation.z = -0.95 + m.hitR * 0.8;
      m.rig.position.y = still ? 0 : (m.hitL + m.hitR) * 0.03 + hopB * 0.03; m.rig.rotation.z = still ? 0 : Math.sin(beat * Math.PI) * 0.045;
      m.kit.scale.y = m.kitH * (1 + (still ? 0 : (m.hitL + m.hitR) * 0.012));
      col.copy(st.light).multiplyScalar(m.bright * (st.sp ? 1.12 : 1));
      for (i = 0; i < m.mats.length; i++) m.mats[i].color.copy(col);
      return;
    }
    var cheer = m.mode === "Cheer", sad = m.mode === "Sad";
    if (cheer && m.rival && m.type === "pose" && m.P.oops) { cheer = false; sad = true; }   // the player won: a sore loser
    m.oops = Math.max(0, m.oops - dt);
    m.lean = Math.max(0, m.lean - dt * 5); m.pop = Math.max(0, m.pop - dt * 7);
    m.slump = KG.lerp(m.slump, sad ? 1 : m.oops > 0 ? (m.star ? 0.7 : 0.3) : 0, k);
    m.cheer = KG.lerp(m.cheer, cheer ? 1 : 0, k);
    // the band strums along by itself; the player's own puppet strums when the player hits a note
    if (!m.star) { var half = Math.floor(beat * 2); if (half !== m.half) { m.half = half; if (st.playing && !(m.rival && !st.rivalTurn)) Bd.strum(m); } }
    var big = m.rival && st.rivalTurn;
    // the drawn poses
    if (m.type === "outfit" && m.op) Bd.outfitPose(m, cheer ? "cheer" : (sad || m.oops > 0) ? "oops" : null);
    if (m.type === "pose") {
      var want = "play", bar = Math.floor(beat / 2);
      if (cheer) want = "victory";
      else if (sad || m.oops > 0) want = "oops";
      else if (st.sp) want = (Math.floor(beat) % 4 === 3 && !still) ? "jump" : "power";
      else if (st.playing && ((m.star ? st.streak >= 10 : st.energy > 0.55) && bar % 2 === 1)) want = "groove";
      Bd.pose(m, pick(m, want));
    }
    // up and down, side to side
    var e = st.energy, hop = 0, rot = 0, sx = 1, sy = 1;
    if (!still) {
      hop = hopB * H * (0.012 + e * 0.02) * (st.playing ? 1 : 0.4);
      rot = Math.sin(beat * Math.PI * 0.5 + m.ph) * (0.02 + e * 0.025);
      if (st.sp) { hop = Math.abs(Math.sin(beat * Math.PI + (m.star ? 0 : m.ph * 0.15))) * H * (m.star ? 0.07 : 0.06); sy *= 1 + (1 - hopB) * 0.03; }
      if (big) { hop = hopB * H * 0.09; rot *= 2.2; }
      hop = KG.lerp(hop, Math.abs(Math.sin(st.time * 7.5 + m.ph)) * H * 0.13, m.cheer);
      rot = KG.lerp(rot, Math.sin(st.time * 7.5 + m.ph) * 0.07, m.cheer);
      rot += m.tilt - m.lean * 0.05;                      // everybody stands a little differently, and leans into the strum
      hop *= 1 - m.slump; rot = KG.lerp(rot, 0.13, m.slump); sy *= 1 - m.slump * 0.07;
      sy *= 1 + m.pop * 0.05; sx *= 1 - m.pop * 0.03;
      sy *= 1 - m.lean * 0.012;
    } else if (sad) { rot = 0.1; sy = 0.95; }
    m.hop = hop;
    m.rig.position.y = hop; m.rig.rotation.z = rot * m.flip; m.rig.scale.set(sx * m.flip, sy, 1);
    var sh = 1 - Math.min(0.5, hop / H * 2.5); m.shadow.scale.x = H * 0.62 * sh; m.shadow.material.opacity = 0.55 + sh * 0.45;
    // the strumming arm and the instrument
    var tgt = st.playing && !sad && !cheer ? m.dir * 0.17 : 0;
    m.armOff = KG.lerp(m.armOff, tgt, Math.min(1, dt * 26));
    if (m.armL) {
      var base = m.armBase, up = m.armUp;
      if (up != null && m.cheer > 0.02) base = KG.lerp(base, up + Math.sin(st.time * 9 + m.ph) * 0.25, m.cheer);
      m.armL.rotation.z = base + m.armOff * m.armSwing;
    }
    if (m.armR && !still) m.armR.rotation.z = m.fretBase + Math.sin(beat * Math.PI * 0.25 + m.ph) * 0.03;
    if (m.inst) m.inst.rotation.z = m.instRot + (still ? 0 : m.armOff * 0.05 + Math.sin(beat * Math.PI + m.ph) * 0.012 + m.cheer * 0.12);
    // stage light on the cut-out
    var b = (m.star ? 1 : 0.9) * (st.sp ? 1.14 + (still ? 0 : (1 - (beat - Math.floor(beat))) * 0.08) : 1) * (1 - m.slump * 0.28) * (big ? 1.1 : 1);
    m.bright = KG.lerp(m.bright, b, k);
    col.copy(st.light); if (m.star) col.lerp(WHITE, 0.45);
    col.multiplyScalar(m.bright);
    for (i = 0; i < m.mats.length; i++) { m.mats[i].color.copy(col); if (m.mats[i].userData.tint) m.mats[i].color.multiply(m.mats[i].userData.tint); }
    if (m.pool) { m.pool.material.color.copy(st.lightRaw); m.pool.material.opacity = (st.sp ? 0.75 : 0.42) * (1 - m.slump * 0.5); }
  };
  var WHITE = T ? new T.Color(1, 1, 1) : null;
})();
