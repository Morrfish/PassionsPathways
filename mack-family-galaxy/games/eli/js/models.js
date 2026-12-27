// ELI: RUN FOR THE PLANET - the 3D runners (people and aliens) and how they move.
// The runners are Blender models (see the second half of this file); the jointed figures built in code in the first
// half are the stand-in for when a model has not loaded (or the page is opened with ?nomodels).
'use strict';
(function(){
  var PI = Math.PI, clamp = EL.clamp;
  var GEO = {
    limb: new T.CapsuleGeometry(0.16, 0.68, 3, 8).translate(0, -0.5, 0),   // hangs down from its joint, 1 long
    sph: new T.SphereGeometry(1, 12, 9),
    sphLo: new T.SphereGeometry(1, 8, 6),
    dome: new T.SphereGeometry(1, 12, 6, 0, PI*2, 0, PI*0.55),
    domeLow: new T.SphereGeometry(1, 12, 7, 0, PI*2, 0, PI*0.66),
    box: new T.BoxGeometry(1, 1, 1),
    cyl: new T.CylinderGeometry(1, 1, 1, 10),
    cone: new T.CylinderGeometry(0, 1, 1, 7),
    tor: new T.TorusGeometry(1, 0.1, 5, 14),
    torFat: new T.TorusGeometry(1, 0.22, 6, 12),
    chest: new T.CapsuleGeometry(1, 1.6, 3, 10),
    disc: new T.CircleGeometry(1, 14).rotateX(-PI/2)
  };
  EL.GEO = GEO;
  var ghostMat = null, shadowMat = null, glassMat = null;
  var curMat = EL.mat;
  function M(geo, color, sx, sy, sz, x, y, z, parent){
    var m = new T.Mesh(geo, curMat(color)); m.scale.set(sx, sy, sz); m.position.set(x || 0, y || 0, z || 0); if(parent) parent.add(m); return m;
  }
  function G(x, y, z, parent){ var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if(parent) parent.add(g); return g; }
  function shadow(root, r){
    if(!shadowMat) shadowMat = new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.28, depthWrite:false});
    var s = new T.Mesh(GEO.disc, shadowMat); s.scale.set(r, 1, r); s.position.y = 0.04; s.renderOrder = 1; root.add(s); return s;
  }
  function bibTex(num){
    return EL.canvasTex(64, 48, function(g){ g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 48); g.strokeStyle = '#c33'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 44);
      g.fillStyle = '#111'; g.font = 'bold 32px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('' + num, 32, 26); });
  }

  // ---- a person (or person-shaped alien)
  function human(L){
    var build = L.build || 1, hs = L.head || 1, armK = L.arm || 1, legK = L.leg || 1, footK = L.foot || 1;
    var r = {kind:'human', style:L.motion || 'run', look:L};
    r.root = new T.Group(); r.g = G(0, 0, 0, r.root);
    var thigh = 0.42*legK, shin = 0.40*legK, hipY = thigh + shin + 0.05;
    var total = hipY + 0.66 + 0.2*hs*1.0 + 0.2*hs; r.baseScale = (L.h || 1.72)/total; r.g.scale.setScalar(r.baseScale); r.hipY = hipY;
    r.body = G(0, hipY, 0, r.g);
    r.torso = G(0, 0, 0, r.body);
    var top = L.top, skin = L.skin, armC = L.sleeves || skin, legC = L.legs || skin;
    M(GEO.chest, top, 0.17*build, 0.17, 0.14*Math.sqrt(build), 0, 0.3, 0, r.torso);
    M(GEO.cyl, L.shorts, 0.18*build, 0.2, 0.15*Math.sqrt(build), 0, 0.0, 0, r.torso);
    if(L.trim != null) M(GEO.cyl, L.trim, 0.172*build, 0.03, 0.143*Math.sqrt(build), 0, 0.2, 0, r.torso);
    if(L.bolt){ var bz = 0.142*Math.sqrt(build); [1, -1].forEach(function(s){ var a = M(GEO.box, L.trim, 0.11, 0.045, 0.02, 0.02*s, 0.37, bz*s, r.torso); a.rotation.z = 0.9*s; var b2 = M(GEO.box, L.trim, 0.11, 0.045, 0.02, -0.02*s, 0.29, bz*s, r.torso); b2.rotation.z = 0.9*s; }); }
    if(L.sash != null){ var sa = M(GEO.tor, L.sash, 0.2*build, 0.2*build, 0.16, 0, 0.3, 0, r.torso); sa.rotation.set(PI/2, 0.75, 0); M(GEO.sphLo, 0xf2c230, 0.04, 0.04, 0.04, 0.06*build, 0.3, 0.15*Math.sqrt(build), r.torso); }
    if(L.bib != null){ var bm = new T.Mesh(new T.PlaneGeometry(0.22, 0.165), new T.MeshLambertMaterial({map:bibTex(L.bib)})); bm.position.set(0, 0.2, -0.143*Math.sqrt(build) - 0.012); bm.rotation.y = PI; r.torso.add(bm); r.bib = bm; }
    // head
    var R = 0.2*hs; r.head = G(0, 0.6 + R*0.9, 0, r.torso);
    M(GEO.sph, skin, R, R*1.05, R, 0, 0, 0, r.head);
    M(GEO.cyl, skin, 0.06, 0.1, 0.06, 0, -R*0.95, 0, r.head);
    if(!L.noface){ M(GEO.sphLo, 0x222222, R*0.1, R*0.14, R*0.06, R*0.36, R*0.08, R*0.92, r.head); M(GEO.sphLo, 0x222222, R*0.1, R*0.14, R*0.06, -R*0.36, R*0.08, R*0.92, r.head); }
    var i; headBits(r.head, L, R);
    gear(r, L.gear, R);
    if(L.icehair){ for(i = 0; i < 8; i++){ var ic = M(GEO.cone, 0xe4f6ff, R*0.34, R*1.1, R*0.34, (i % 4 - 1.5)*R*0.45, R*0.85, -R*0.1 - Math.floor(i/4)*R*0.5, r.head); ic.rotation.set(-0.5 - Math.floor(i/4)*0.5, 0, -(i % 4 - 1.5)*0.3); } }
    if(L.crest){ for(i = 0; i < 3; i++){ var cr = M(GEO.cone, 0xf2c230, R*0.28, R*(i === 1 ? 1.1 : 0.75), R*0.28, (i - 1)*R*0.5, R*1.2, 0, r.head); cr.rotation.z = -(i - 1)*0.3; } M(GEO.tor, 0xf2c230, R*0.9, R*0.9, R*1.5, 0, R*0.72, 0, r.head).rotation.x = PI/2;
      [[0.3, 0.3], [-0.3, 0.3], [0.62, 0.02], [-0.62, 0.02]].forEach(function(p){ M(GEO.sphLo, 0xffffff, R*0.17, R*0.2, R*0.1, R*p[0], R*p[1], R*0.9, r.head); }); }
    if(L.antenna){ [1, -1].forEach(function(s){ var an = M(GEO.cyl, skin, R*0.06, R*0.8, R*0.06, s*R*0.45, R*1.3, 0, r.head); an.rotation.z = -s*0.3; M(GEO.sphLo, L.antenna, R*0.2, R*0.2, R*0.2, s*R*0.58, R*1.72, 0, r.head); }); }
    if(L.fins){ [1, -1].forEach(function(s){ var f = M(GEO.cone, skin, R*0.3, R*1.1, R*0.12, s*R*1.3, R*0.2, -R*0.1, r.head); f.rotation.z = -s*1.2; }); }
    if(L.spikes){ for(i = 0; i < 4; i++){ var sp = M(GEO.cone, skin, R*0.45, R*1.6, R*0.3, 0, R*(0.8 - i*0.5), -R*0.9, r.head); sp.rotation.x = -1.35; }
      for(i = 0; i < 3; i++){ var sp2 = M(GEO.cone, skin, 0.09, 0.4, 0.06, 0, 0.45 - i*0.15, -0.2, r.torso); sp2.rotation.x = -1.4; } }
    if(L.rocks){ [[0.3, 0.5, 0], [-0.3, 0.5, 0], [0.12, 0.42, -0.14], [-0.14, 0.2, -0.15]].forEach(function(p){ M(EL.PRIM.rock, L.rocks, 0.14, 0.12, 0.13, p[0]*build*0.6, p[1], p[2], r.torso); });
      M(EL.PRIM.rock, L.rocks, R*0.5, R*0.4, R*0.5, R*0.4, R*0.9, 0, r.head); M(EL.PRIM.rock, L.rocks, R*0.45, R*0.4, R*0.45, -R*0.35, R*0.95, -R*0.2, r.head); }
    if(L.collar != null){ var co = M(GEO.cone, L.collar, 0.36, 0.22, 0.3, 0, 0.5, 0, r.torso); co.rotation.x = PI; r.cape = G(0, 0.5, -0.15, r.torso); M(GEO.box, L.cape, 0.5, 0.8, 0.03, 0, -0.4, -0.02, r.cape); M(GEO.box, L.collar, 0.52, 0.05, 0.035, 0, -0.8, -0.02, r.cape); r.cape.rotation.x = 0.35; }
    if(L.tail != null){ r.tail = G(0, 0.02, -0.12, r.torso); var tp = r.tail; for(i = 0; i < 3; i++){ var tg = G(0, 0, i ? -0.24 : 0, tp); var tm = M(GEO.cone, L.tail, 0.05 - i*0.012, 0.26, 0.05 - i*0.012, 0, 0, -0.12, tg); tm.rotation.x = -PI/2; tp = tg; if(i === 1) r.tail2 = tg; } }
    // arms
    function arm(s){
      var p = G(s*(0.17*build + 0.045), 0.5, 0, r.torso), ul = 0.27*armK, fl = 0.25*armK;
      M(GEO.limb, L.sleeves != null ? L.sleeves : skin, 0.33*0.9, ul, 0.33*0.9, 0, 0, 0, p).scale.set((L.armR || 0.05)/0.16, ul, (L.armR || 0.05)/0.16);
      var el = G(0, -ul + 0.02, 0, p);
      M(GEO.limb, armC, 1, 1, 1, 0, 0, 0, el).scale.set((L.armR || 0.05)*0.9/0.16, fl, (L.armR || 0.05)*0.9/0.16);
      M(GEO.sphLo, skin, 0.055*(L.hand || 1), 0.06*(L.hand || 1), 0.055*(L.hand || 1), 0, -fl, 0, el);
      if(L.wrist != null && s > 0) M(GEO.cyl, L.wrist, 0.05, 0.04, 0.05, 0, -fl + 0.07, 0, el);
      return {p:p, e:el};
    }
    r.aL = arm(1); r.aR = arm(-1);
    function leg(s){
      var p = G(s*0.09*build, 0, 0, r.body), lr = (L.legR || 0.075);
      M(GEO.limb, legC, 1, 1, 1, 0, 0.03, 0, p).scale.set(lr/0.16, thigh + 0.03, lr/0.16);
      if(L.legs == null && !L.noshorts) M(GEO.limb, L.shorts, 1, 1, 1, 0, 0.04, 0, p).scale.set(lr*1.25/0.16, thigh*0.5, lr*1.25/0.16);
      var k = G(0, -thigh, 0, p);
      M(GEO.limb, legC, 1, 1, 1, 0, 0.02, 0, k).scale.set(lr*0.78/0.16, shin, lr*0.78/0.16);
      if(L.sock != null) M(GEO.cyl, L.sock, lr*0.8, 0.12, lr*0.8, 0, -shin + 0.1, 0, k);
      if(L.rings != null){ for(var j = 0; j < 3; j++) M(GEO.torFat, L.rings, lr*1.1, lr*1.1, lr*1.1, 0, -shin*(0.25 + j*0.25), 0, k).rotation.x = PI/2; }
      if(L.blade != null){ M(GEO.box, L.shoe, 0.1, 0.08, 0.24, 0, -shin, 0.05, k); M(GEO.box, L.blade, 0.02, 0.06, 0.4, 0, -shin - 0.06, 0.05, k); }
      else M(GEO.box, L.shoe, 0.105*footK, 0.085*footK, 0.27*footK, 0, -shin - 0.005, 0.07*footK, k);
      return {p:p, k:k};
    }
    r.lL = leg(1); r.lR = leg(-1);
    r.shadow = shadow(r.root, 0.36*build*r.baseScale + 0.1);
    r.pose = poseHuman; r.cur = new Float32Array(16); r.stride = (L.strideK || 1)*0.95*r.baseScale*(thigh + shin)/0.82;
    return r;
  }
  // hair, beard, headband and glasses, built round a head of radius R (h: a group at the middle of the head)
  function headBits(h, L, R){
    var hc = L.hair, st = L.style, i, d;
    if(st && st !== 'bald' && hc != null){
      d = M(st === 'bowl' || st === 'shag' || st === 'long' ? GEO.domeLow : GEO.dome, hc, R*1.07, R*1.12, R*1.08, 0, R*0.02, -R*0.03, h); d.rotation.x = -0.42;
      if(st === 'curly'){ for(i = 0; i < 9; i++){ var a = i/9*PI*2; M(GEO.sphLo, hc, R*0.42, R*0.42, R*0.42, Math.cos(a)*R*0.72, R*0.72 + (i % 2)*R*0.12, Math.sin(a)*R*0.72 - R*0.12, h); } M(GEO.sphLo, hc, R*0.5, R*0.45, R*0.5, 0, R*1.05, -R*0.1, h); }
      if(st === 'spiky'){ for(i = 0; i < 7; i++){ var c = M(GEO.cone, hc, R*0.3, R*0.75, R*0.3, (i - 3)*R*0.27, R*1.05 - Math.abs(i - 3)*R*0.1, -R*0.15 - (i % 2)*R*0.3, h); c.rotation.set(-0.5 - (i % 2)*0.4, 0, -(i - 3)*0.22); } }
      if(st === 'pigtails'){ [1, -1].forEach(function(s){ M(GEO.sphLo, hc, R*0.5, R*0.55, R*0.5, s*R*1.25, R*0.55, -R*0.2, h); M(GEO.sphLo, L.tie || 0xffffff, R*0.2, R*0.2, R*0.2, s*R*0.92, R*0.5, -R*0.15, h); }); }
      if(st === 'long'){ M(GEO.sph, hc, R*1.0, R*1.6, R*0.6, 0, -R*0.75, -R*0.6, h); }
      if(st === 'shag'){ M(GEO.sph, hc, R*1.0, R*0.8, R*0.55, 0, -R*0.35, -R*0.62, h); }
      if(st === 'sweep'){ var sw = M(GEO.cone, hc, R*0.6, R*1.5, R*0.5, R*0.5, R*0.75, -R*0.2, h); sw.rotation.z = -1.25; var s2 = M(GEO.cone, L.streak || hc, R*0.4, R*1.3, R*0.4, R*0.35, R*0.95, -R*0.05, h); s2.rotation.z = -1.2; }
    }
    if(L.beard != null){ var be = M(GEO.dome, L.beard, R*0.95, R*0.9, R*0.95, 0, -R*0.1, R*0.12, h); be.rotation.x = PI - 0.5; }
    if(L.band != null){ var bd = M(GEO.tor, L.band, R*1.04, R*1.04, R*1.6, 0, R*0.42, -R*0.02, h); bd.rotation.x = PI/2 - 0.12; }
    if(L.glasses != null) M(GEO.box, L.glasses, R*1.75, R*0.36, R*0.3, 0, R*0.1, R*0.85, h);
  }
  function gear(r, id, R){
    if(!id || id === 'none') return;
    var h = r.head;
    if(id === 'band'){ M(GEO.tor, 0xffd21f, R*1.04, R*1.04, R*1.6, 0, R*0.42, -R*0.02, h).rotation.x = PI/2 - 0.12; var kn = M(GEO.box, 0xffd21f, R*0.2, R*0.5, R*0.08, R*0.15, R*0.2, -R*1.1, h); kn.rotation.z = 0.3; }
    if(id === 'star'){ M(GEO.torFat, 0xe03a3a, R*1.0, R*1.0, R*1.0, 0, R*0.42, -R*0.02, h).rotation.x = PI/2 - 0.12; M(GEO.sphLo, 0xffd21f, R*0.2, R*0.2, R*0.08, 0, R*0.5, -R*1.02, h); }
    if(id === 'cap'){ var c = M(GEO.dome, 0x2a6ae0, R*1.12, R*1.1, R*1.12, 0, R*0.1, 0, h); c.rotation.x = -0.15; M(GEO.box, 0xe03a3a, R*1.1, R*0.08, R*0.8, 0, R*0.25, -R*1.2, h); }
    if(id === 'shades'){ M(GEO.box, 0x2a2060, R*1.8, R*0.4, R*0.3, 0, R*0.1, R*0.85, h); M(GEO.box, 0x2a8ce0, R*2.06, R*0.12, R*1.6, 0, R*0.14, R*0.1, h); }
    if(id === 'helmet'){ if(!glassMat) glassMat = new T.MeshLambertMaterial({color:0xcfeaff, transparent:true, opacity:0.32, depthWrite:false}); var g = new T.Mesh(GEO.sph, glassMat); g.scale.setScalar(R*1.75); g.position.y = R*0.15; h.add(g); M(GEO.torFat, 0xf0f0f0, R*1.0, R*1.0, R*1.0, 0, -R*1.0, 0, h).rotation.x = PI/2; }
    if(id === 'prop'){ var cols = [0xe03a3a, 0xffd21f, 0x2a6ae0, 0x2f9e3c]; var d = M(GEO.dome, cols[0], R*1.1, R*1.05, R*1.1, 0, R*0.12, 0, h); d.rotation.x = -0.1; M(GEO.tor, cols[1], R*1.08, R*1.08, R*1.4, 0, R*0.3, 0, h).rotation.x = PI/2; M(GEO.cyl, 0x2f9e3c, R*0.06, R*0.3, R*0.06, 0, R*1.3, 0, h); r.prop = M(GEO.box, 0xffd21f, R*1.5, R*0.05, R*0.22, 0, R*1.46, 0, h); }
    if(id === 'crown'){ M(GEO.cyl, 0xf2c230, R*0.8, R*0.4, R*0.8, 0, R*1.0, 0, h); for(var i = 0; i < 5; i++){ var a = i/5*PI*2; M(GEO.cone, 0xf2c230, R*0.2, R*0.45, R*0.2, Math.cos(a)*R*0.68, R*1.38, Math.sin(a)*R*0.68, h); } M(GEO.sphLo, 0xe03a3a, R*0.14, R*0.14, R*0.1, 0, R*1.0, -R*0.8, h); }
  }

  var tg = new Float32Array(16);   // 0 lean 1 bodyY 2 roll 3 LT 4 RT 5 LK 6 RK 7 LA 8 RA 9 LE 10 RE 11 LAz 12 RAz 13 bodyX 14 headX 15 pitch
  function poseHuman(st, ph, t, amt, k){
    var r = this, s = Math.sin(ph), c = Math.cos(ph), sty = r.style, i;
    for(i = 0; i < 16; i++) tg[i] = 0; tg[9] = tg[10] = -1.35;
    if(st === 'run'){
      if(sty === 'skate'){ var s2 = Math.sin(ph*0.5), c2 = Math.cos(ph*0.5);
        tg[0] = 0.5; tg[1] = -0.1; tg[13] = s2*0.16; tg[2] = -s2*0.12; tg[3] = -0.35 + Math.max(0, s2)*0.5; tg[4] = -0.35 + Math.max(0, -s2)*0.5; tg[5] = 0.5 + Math.max(0, s2)*0.5; tg[6] = 0.5 + Math.max(0, -s2)*0.5;
        tg[11] = Math.max(0, s2)*0.55; tg[12] = -Math.max(0, -s2)*0.55; tg[7] = c2*0.7; tg[8] = -c2*0.7; tg[9] = tg[10] = -0.5; r.lL.p.rotation.z = Math.max(0, s2)*0.5; r.lR.p.rotation.z = -Math.max(0, -s2)*0.5;
      } else if(sty === 'spring'){ var b = Math.abs(s);
        tg[0] = 0.2; tg[1] = b*0.4 - 0.18; tg[3] = tg[4] = -0.55 + b*0.45; tg[5] = tg[6] = 1.1 - b*1.0; tg[7] = tg[8] = 0.5 - b*0.9; tg[9] = tg[10] = -0.4; if(r.cape) r.cape.rotation.x = 0.5 + b*0.7;
      } else {
        var A = 0.72 + 0.34*amt, B = 0.7 + 0.5*amt;
        if(sty === 'vex'){ B = 1.5; tg[9] = tg[10] = -0.35; }
        if(sty === 'thudd'){ A = 0.6; tg[2] = s*0.13; tg[13] = s*0.05; }
        if(sty === 'zig'){ A = 1.05; tg[0] = 0.3; }
        tg[0] += 0.13 + 0.2*amt; tg[1] = Math.abs(c)*0.05 - 0.03; tg[3] = -s*A - 0.1; tg[4] = s*A - 0.1; tg[5] = 0.25 + 1.45*Math.max(0, c); tg[6] = 0.25 + 1.45*Math.max(0, -c);
        tg[7] = s*B; tg[8] = -s*B; tg[14] = -0.08;
      }
    } else if(st === 'jump'){ tg[0] = 0.12; tg[3] = -1.15; tg[5] = 1.5; tg[4] = 0.45; tg[6] = 1.0; tg[7] = -2.3; tg[8] = -0.9; tg[9] = -0.5; tg[10] = -0.9; if(sty === 'vex'){ tg[7] = tg[8] = -2.9; tg[9] = tg[10] = 0; } }
    else if(st === 'slide'){ tg[15] = -1.2; tg[1] = -0.52; tg[3] = -0.25; tg[4] = 0.25; tg[6] = 1.1; tg[7] = 0.7; tg[8] = -0.4; tg[9] = tg[10] = -0.3; tg[14] = 0.5; }
    else if(st === 'trip'){ tg[15] = 1.25; tg[1] = -0.42; tg[3] = Math.sin(t*22)*0.8; tg[4] = -tg[3]; tg[5] = tg[6] = 0.7; tg[7] = -2.4 + Math.sin(t*25)*0.5; tg[8] = -2.4 - Math.sin(t*25)*0.5; tg[9] = tg[10] = -0.2; }
    else if(st === 'cheer'){ var j = Math.abs(Math.sin(t*7)); tg[1] = j*0.14; tg[7] = -2.8 + Math.sin(t*9)*0.25; tg[8] = -2.8 - Math.sin(t*9)*0.25; tg[11] = 0.35; tg[12] = -0.35; tg[9] = tg[10] = -0.25; tg[3] = tg[4] = -0.1 - j*0.2; tg[5] = tg[6] = j*0.5; tg[14] = -0.2; }
    else if(st === 'tired'){ var sw = Math.sin(t*3); tg[0] = 0.85 + sw*0.05; tg[1] = -0.08; tg[3] = tg[4] = -0.32; tg[5] = tg[6] = 0.5; tg[7] = tg[8] = -1.05; tg[9] = tg[10] = -0.15; tg[14] = 0.3; }
    else if(st === 'ready'){ tg[0] = 0.75; tg[1] = -0.3; tg[3] = -1.25; tg[5] = 1.7; tg[4] = 0.0; tg[6] = 1.3; tg[7] = tg[8] = -0.75; tg[9] = tg[10] = -0.05; tg[14] = -0.5; }
    else if(st === 'fly'){ tg[0] = 0.55; tg[3] = 0.35; tg[4] = 0.5; tg[5] = 0.4; tg[6] = 0.6; tg[7] = 0.5; tg[8] = 0.5; tg[11] = 0.3; tg[12] = -0.3; tg[9] = tg[10] = -0.2; tg[14] = -0.4; }
    else { tg[1] = Math.sin(t*2)*0.01; tg[7] = tg[8] = 0.05; tg[9] = tg[10] = -0.2; tg[11] = 0.12; tg[12] = -0.12; }
    var cu = r.cur; for(i = 0; i < 16; i++) cu[i] += (tg[i] - cu[i])*k;
    r.torso.rotation.x = cu[0]; r.body.position.y = r.hipY + cu[1]; r.body.rotation.z = cu[2]; r.body.position.x = cu[13]; r.body.rotation.x = cu[15];
    r.lL.p.rotation.x = cu[3]; r.lR.p.rotation.x = cu[4]; r.lL.k.rotation.x = cu[5]; r.lR.k.rotation.x = cu[6];
    r.aL.p.rotation.x = cu[7]; r.aR.p.rotation.x = cu[8]; r.aL.e.rotation.x = cu[9]; r.aR.e.rotation.x = cu[10]; r.aL.p.rotation.z = cu[11]; r.aR.p.rotation.z = cu[12];
    r.head.rotation.x = cu[14];
    if(sty !== 'skate' || st !== 'run'){ r.lL.p.rotation.z = 0; r.lR.p.rotation.z = 0; }
    if(r.tail){ r.tail.rotation.y = Math.sin(t*6)*0.5; r.tail2.rotation.y = Math.sin(t*6 - 1)*0.6; r.tail.rotation.x = 0.4; }
    if(r.prop) r.prop.rotation.y = t*18;
    if(r.cape && sty !== 'spring') r.cape.rotation.x = 0.35 + amt*0.5;
  }

  // ---- Skitter: a bug on six legs
  function skitter(){
    var r = {kind:'skitter', style:'bug'}; r.root = new T.Group(); r.g = G(0, 0, 0, r.root); r.baseScale = 1; r.hipY = 0.62;
    var O = 0xf07a1a, D = 0xb8500f;
    r.body = G(0, r.hipY, 0, r.g); r.torso = G(0, 0, 0, r.body);
    M(GEO.sph, O, 0.3, 0.26, 0.42, 0, 0.05, -0.38, r.torso);
    M(GEO.sphLo, D, 0.1, 0.06, 0.12, 0.12, 0.26, -0.4, r.torso); M(GEO.sphLo, D, 0.1, 0.06, 0.12, -0.1, 0.27, -0.25, r.torso);
    M(GEO.sph, O, 0.22, 0.2, 0.24, 0, 0, 0.1, r.torso);
    M(GEO.tor, 0x6a32b8, 0.22, 0.22, 0.2, 0, 0, 0.1, r.torso).rotation.set(0, 0, 0.5);
    r.head = G(0, 0.22, 0.42, r.torso);
    M(GEO.sph, O, 0.25, 0.23, 0.22, 0, 0, 0, r.head);
    [1, -1].forEach(function(s){ M(GEO.sph, 0x8a4a1a, 0.16, 0.16, 0.08, s*0.13, 0.08, 0.16, r.head); M(GEO.sph, 0xfff6d8, 0.13, 0.13, 0.07, s*0.13, 0.08, 0.2, r.head); M(GEO.sphLo, 0x222222, 0.05, 0.06, 0.04, s*0.13, 0.08, 0.26, r.head);
      var an = M(GEO.cyl, O, 0.018, 0.4, 0.018, s*0.12, 0.38, -0.02, r.head); an.rotation.set(-0.3, 0, -s*0.35); M(GEO.sphLo, O, 0.045, 0.045, 0.045, s*0.19, 0.57, -0.08, r.head); });
    r.legs = [];
    for(var i = 0; i < 6; i++){
      var s = i < 3 ? 1 : -1, z = [0.26, 0.06, -0.14][i % 3];
      var p = G(s*0.16, 0, z, r.torso);
      var up = M(GEO.limb, O, 0.03/0.16, 0.42, 0.03/0.16, 0, 0, 0, p); up.rotation.z = s*(PI/2 + 0.5);   // out and up
      var kn = G(s*0.36, 0.2, 0, p);
      var lo = M(GEO.limb, D, 0.026/0.16, 0.86, 0.026/0.16, 0, 0, 0, kn); lo.rotation.z = s*0.16;
      r.legs.push({p:p, k:kn, s:s, ph:(i % 3 === 1 ? 1 : 0) ^ (i < 3 ? 0 : 1)});
    }
    r.shadow = shadow(r.root, 0.6); r.stride = 0.5; r.cur = new Float32Array(4);
    r.pose = function(st, ph, t, amt, k){
      var by = 0, pitch = 0, roll = 0, spread = 0, i;
      if(st === 'jump') spread = 0.5; else if(st === 'slide'){ by = -0.3; spread = 0.7; } else if(st === 'trip'){ pitch = 0.5; roll = Math.sin(t*14)*0.5; by = -0.2; }
      else if(st === 'cheer'){ by = Math.abs(Math.sin(t*8))*0.2; pitch = -0.35; } else if(st === 'tired'){ by = -0.22; pitch = 0.2; } else if(st === 'run'){ by = Math.sin(ph*2)*0.02; pitch = 0.05 + amt*0.08; }
      var cu = this.cur; cu[0] += (by - cu[0])*k; cu[1] += (pitch - cu[1])*k; cu[2] += (roll - cu[2])*k; cu[3] += (spread - cu[3])*k;
      this.body.position.y = this.hipY + cu[0]; this.body.rotation.x = cu[1]; this.body.rotation.z = cu[2];
      var moving = st === 'run' || st === 'cheer';
      for(i = 0; i < 6; i++){ var L = this.legs[i], a = ph + L.ph*PI; L.p.rotation.y = moving ? Math.sin(a)*0.55*L.s : 0; L.p.rotation.z = L.s*((moving ? Math.max(0, Math.cos(a))*0.3 : 0) + cu[3]*0.6 - cu[0]*0.9); }
      this.head.rotation.y = Math.sin(t*3)*0.15;
    };
    return r;
  }

  var ALIEN = {
    glacia:{h:1.78, build:0.85, skin:0x9fd4f5, top:0x7fc0ee, shorts:0x7fc0ee, noshorts:true, shoe:0xcfeaff, blade:0xe8f0f8, icehair:true, style:'bald', sash:0x6a32b8, motion:'skate', strideK:1.5},
    vex:{h:2.05, build:0.7, head:0.95, skin:0x7ac943, top:0x6bb83a, shorts:0x6bb83a, noshorts:true, shoe:0x5aa030, arm:1.75, armR:0.04, legR:0.055, hand:1.4, fins:true, tail:0x6bb83a, style:'bald', sash:0x6a32b8, motion:'vex', strideK:1.15},
    thudd:{h:1.5, build:2.0, head:1.3, skin:0x8a7a68, top:0x7a6a58, shorts:0x7a6a58, noshorts:true, shoe:0x6a5a4a, foot:1.9, armR:0.09, legR:0.12, hand:2, rocks:0x9a8a78, style:'bald', sash:0x6a32b8, motion:'thudd', strideK:1.3},
    zoom:{h:2.35, build:0.95, head:1.05, skin:0x7b4bc9, top:0x4a2a8a, shorts:0x4a2a8a, noshorts:true, legs:0xb8c0cc, legR:0.05, rings:0x8a94a4, shoe:0xf2c230, crest:true, noface:true, collar:0xf2c230, cape:0x5a2aa0, style:'bald', sash:0xf2c230, motion:'spring', strideK:2.2},
    zigzag:{h:1.5, build:0.85, head:1.25, skin:0xffd21f, top:0xffc400, shorts:0xffc400, noshorts:true, shoe:0xff8a1f, spikes:true, style:'bald', sash:0x6a32b8, motion:'zig', strideK:0.8},
    crew:{h:1.22, build:0.9, head:1.45, skin:0x9b6be0, top:0x8a55d8, shorts:0x8a55d8, noshorts:true, shoe:0xf2c230, antenna:0xc9a8ff, style:'bald', sash:0x6a32b8}
  };

  // ================================================================================================================
  // Blender models. The family (and the human rivals, who are family models in other colours with their own hair) are
  // the shared models in ../../models, one draw call each; the aliens are this game's own models in models/*.glb,
  // built by tools/build_aliens.py. Everything above stays as the stand-in for when a model has not loaded.
  var MM = window.MackModels, MV = '3', FAMILY = ['eli', 'rick', 'laurel', 'karah', 'oliver', 'felix', 'courtnee'];
  var ALIENS = ['skitter', 'glacia', 'vex', 'thudd', 'zoom', 'zigzag', 'crew'], alienProto = {}, alienMat = null, vcMat = null, off = EL.q('nomodels') !== null;
  // which family model a runner is built on, and what happens to its hair: 'own' keeps the model's hair in the
  // runner's colour, 'code' hides it and builds the old code hair in its place
  var BASE = {eli:['eli'], rick:['rick'], laurel:['laurel'], karah:['karah'], oliver:['oliver'], felix:['felix'], courtnee:['courtnee'],
    chase:['eli', 'code'], dot:['felix', 'code'], mo:['rick', 'own', 1.3], blur:['eli', 'code'], tess:['karah', 'own'], ravi:['oliver', 'own'], juno:['karah', 'code'], max:['oliver', 'code', 1.12]};
  // how far one turn of the Run clip carries each alien (bigger: slower legs)
  var ASTRIDE = {skitter:1.0, glacia:3.0, vex:2.3, thudd:2.0, zoom:2.3, zigzag:1.1, crew:1.3};
  EL.modelGen = 0;
  function hex(c){ return typeof c === 'number' ? '#' + ('00000' + c.toString(16)).slice(-6) : c; }
  var waiting = 0, waiters = [];
  function settle(){ waiting--; EL.modelGen++; if(waiting <= 0){ var w = waiters; waiters = []; w.forEach(function(f){ f(); }); } }
  // run fn when every model has loaded or failed (or after a few seconds, with whatever is there)
  EL.whenModels = function(fn){ if(waiting <= 0) return fn(); var done = false, go = function(){ if(!done){ done = true; fn(); } }; waiters.push(go); setTimeout(go, 6000); };
  if(MM && !off){
    waiting = 2 + ALIENS.length;
    MM.preload(FAMILY).then(settle, settle);
    MM.loadGLB('models/gear.glb?v=' + MV, {pack:'models/pack.js?v=' + MV}).then(function(g){ var o = {}; g.scene.traverse(function(m){ if(m.isMesh) o[m.name] = {geo:m.geometry}; }); if(o.band && o.crown) gearGeo = o; }).then(settle, settle);
    ALIENS.forEach(function(id){
      MM.loadGLB('models/' + id + '.glb?v=' + MV, {pack:'models/pack.js?v=' + MV}).then(function(g){
        var info = {}; g.scene.traverse(function(o){ if(o.userData && o.userData.alien){ try{ info = JSON.parse(o.userData.alien); }catch(e){} } });
        if(!alienMat) alienMat = new T.MeshLambertMaterial({vertexColors:true});
        g.scene.traverse(function(o){ if(o.isSkinnedMesh){ o.material = alienMat; o.frustumCulled = false; } });
        var clips = {}; g.animations.forEach(function(c){ clips[c.name] = c; });
        alienProto[id] = {scene:g.scene, clips:clips, info:info};
      }).then(settle, settle);
    });
  }
  EL.modelFor = function(id){
    if(!MM || off) return null;
    var ch = EL.CH[id];
    if(ch && ch.kind) return alienProto[ch.kind] ? 'alien' : null;
    var b = BASE[id]; return b && MM.ready(b[0]) ? 'person' : null;
  };

  // all the plain meshes in a group become one mesh with painted corners (one draw call); see-through and
  // moving ones (userData.keep) are left alone
  function mergeGroup(g){
    var parts = [], n = 0, ni = 0, c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
    g.updateMatrixWorld(true); var inv = new T.Matrix4().copy(g.matrixWorld).invert(), mat = new T.Matrix4();
    g.traverse(function(o){ if(o.isMesh && !o.material.transparent && !o.material.map && !o.userData.keep){ parts.push(o); n += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; } });
    if(parts.length < 2) return;
    var pos = new Float32Array(n*3), nor = new Float32Array(n*3), col = new Float32Array(n*3), idx = new Uint16Array(ni), v0 = 0, i0 = 0;
    parts.forEach(function(o){
      var ge = o.geometry, P = ge.attributes.position, N = ge.attributes.normal, i; mat.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mat); c.copy(o.material.color);
      for(i = 0; i < P.count; i++){
        v.fromBufferAttribute(P, i).applyMatrix4(mat); pos[(v0 + i)*3] = v.x; pos[(v0 + i)*3 + 1] = v.y; pos[(v0 + i)*3 + 2] = v.z;
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[(v0 + i)*3] = v.x; nor[(v0 + i)*3 + 1] = v.y; nor[(v0 + i)*3 + 2] = v.z;
        col[(v0 + i)*3] = c.r; col[(v0 + i)*3 + 1] = c.g; col[(v0 + i)*3 + 2] = c.b;
      }
      if(ge.index) for(i = 0; i < ge.index.count; i++) idx[i0 + i] = ge.index.getX(i) + v0; else for(i = 0; i < P.count; i++) idx[i0 + i] = v0 + i;
      v0 += P.count; i0 += ge.index ? ge.index.count : P.count; o.parent.remove(o);
    });
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(new T.BufferAttribute(idx, 1));
    if(!vcMat) vcMat = new T.MeshLambertMaterial({vertexColors:true});
    var m = new T.Mesh(geo, vcMat); m.frustumCulled = false; g.add(m); return m;
  }
  // ================================================================================================================
  // Headgear. The pieces are Blender models (models/gear.glb, built by tools/build_aliens.py "gear") made for a head
  // of about Eli's size. Each family model's head and hair are measured from its own mesh, and every piece is
  // stretched and seated to fit that head: bands hug the head where they cross it, hats stand on a tilted rim and are
  // just big enough to hold the hair above it, glasses sit at eye height on the face, the helmet is a ball round
  // the lot and the crown rests on top of the hair.
  var RING = [0.18, 0.19], DOME = [0.19, 0.18, 0.2], FACE = 0.2, CROWN = 0.118, PROPY = 0.236;   // the sizes the models are built to (see the tools script)
  var gearGeo = null, gearM = null, tintM = {}, shapeCache = {};
  function gearMat(){ return gearM || (gearM = new T.MeshLambertMaterial({vertexColors:true})); }
  function tintMat(c){ return tintM[c] || (tintM[c] = new T.MeshLambertMaterial({vertexColors:true, color:c})); }
  // points all over the head of a family model, in the Head bone's own space (y up from the base of the skull, z out
  // of the face): env is skin and hair (skin only when bare: the rivals whose hair is built in code), face is skin and eyes
  function headShape(p, bare){
    var key = p.id + (bare ? '!' : ''), S = shapeCache[key]; if(S) return S;
    var m = p.mesh, sk = m.skeleton, hi = sk.bones.indexOf(p.bones.Head), M = new T.Matrix4().multiplyMatrices(sk.boneInverses[hi], m.bindMatrix), ge = m.geometry, a = ge.attributes, ix = ge.index, names = p.materials;
    var n = a.position.count, pos = new Float32Array(n*3), cls = new Uint8Array(n), v = new T.Vector3(), i, k, w, nm, env = [], face = [];
    for(i = 0; i < n; i++){
      w = 0; for(k = 0; k < 4; k++) if(a.skinIndex.getComponent(i, k) === hi) w += a.skinWeight.getComponent(i, k);
      nm = names[Math.round(a.uv.getX(i)*32 - 0.5)];
      cls[i] = w < 0.5 ? 0 : nm === 'Hair' || nm === 'Fuzz' ? 2 : nm === 'Skin' || nm === 'Eye' || nm === 'White' || nm === 'Brow' ? 1 : 0;
      v.fromBufferAttribute(a.position, i).applyMatrix4(M); pos[i*3] = v.x; pos[i*3 + 1] = v.y; pos[i*3 + 2] = v.z;
    }
    // the corners are far apart, so take points across every triangle too
    var nt = (ix ? ix.count : n)/3, B = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33]], t, j, i0, i1, i2, c, bb, x, y, z;
    for(t = 0; t < nt; t++){
      i0 = ix ? ix.getX(t*3) : t*3; i1 = ix ? ix.getX(t*3 + 1) : t*3 + 1; i2 = ix ? ix.getX(t*3 + 2) : t*3 + 2; c = cls[i0];
      if(!c || !cls[i1] || !cls[i2]) continue;
      for(j = 0; j < 7; j++){ bb = B[j]; x = pos[i0*3]*bb[0] + pos[i1*3]*bb[1] + pos[i2*3]*bb[2]; y = pos[i0*3 + 1]*bb[0] + pos[i1*3 + 1]*bb[1] + pos[i2*3 + 1]*bb[2]; z = pos[i0*3 + 2]*bb[0] + pos[i1*3 + 2]*bb[1] + pos[i2*3 + 2]*bb[2];
        if(c === 1) face.push(x, y, z); if(c === 1 || !bare) env.push(x, y, z); }
    }
    var I = p.info;
    return (shapeCache[key] = {env:env, face:face, eye:I.eyeY - I.headJointY, mid:I.headCenterY - I.headJointY, R:I.headRadius});
  }
  // a tilted plane across the head: yF above the joint over the forehead, yB at the back of the head
  function plane(yF, yB){ var t = Math.atan2(yF - yB, 0.38); return {y:(yF + yB)/2, t:t, s:Math.sin(t), c:Math.cos(t)}; }
  // the ellipse that holds the head where the plane cuts it (hs: half the height of the band)
  function ringFit(P, pl, hs){
    var i, y, z, x, xm = 0, z0 = 9, z1 = -9, q = [];
    for(i = 0; i < P.length; i += 3){ y = (P[i + 1] - pl.y)*pl.c - P[i + 2]*pl.s; if(y > hs || y < -hs) continue; z = (P[i + 1] - pl.y)*pl.s + P[i + 2]*pl.c; x = Math.abs(P[i]); q.push(x, z); if(x > xm) xm = x; if(z < z0) z0 = z; if(z > z1) z1 = z; }
    if(!q.length) return {a:RING[0], c:RING[1], z:0};
    var zc = (z0 + z1)/2, c = (z1 - z0)/2, k = 1, d;
    for(i = 0; i < q.length; i += 2){ d = Math.sqrt(q[i]*q[i]/(xm*xm) + (q[i + 1] - zc)*(q[i + 1] - zc)/(c*c)); if(d > k) k = d; }
    k = Math.min(k, 1.06); return {a:xm*k + 0.003, c:c*k + 0.003, z:zc};
  }
  // the hat crown standing on the plane that just holds everything above it (the same rounded shape as the models:
  // straighter sides and a flatter top than half an egg)
  function domeFit(P, pl){
    var i, y, z, x, xm = 0, z0 = 9, z1 = -9, ym = 0, q = [];
    for(i = 0; i < P.length; i += 3){ y = (P[i + 1] - pl.y)*pl.c - P[i + 2]*pl.s; if(y < -0.012) continue; z = (P[i + 1] - pl.y)*pl.s + P[i + 2]*pl.c; x = Math.abs(P[i]); q.push(x, y, z); if(x > xm) xm = x; if(z < z0) z0 = z; if(z > z1) z1 = z; if(y > ym) ym = y; }
    if(!q.length) return {a:DOME[0], b:DOME[1], c:DOME[2], z:0};
    var zc = (z0 + z1)/2, c = (z1 - z0)/2, lo = 1, hi = 1.3, k, ok, h, rr, n;
    for(n = 0; n < 9; n++){
      k = (lo + hi)/2; ok = true;
      for(i = 0; i < q.length && ok; i += 3){ if(q[i + 1] <= 0) continue; h = q[i + 1]/(ym*k); if(h >= 1){ ok = false; break; } rr = Math.pow(Math.cos(Math.asin(Math.pow(h, 1/0.9))), 0.75)*k; x = q[i]/(xm*rr); z = (q[i + 2] - zc)/(c*rr); if(x*x + z*z > 1) ok = false; }
      if(ok) hi = k; else lo = k;
    }
    return {a:xm*hi + 0.006, b:ym*hi + 0.004, c:c*hi + 0.006, z:zc};
  }
  // what a runner wears on the head, as one group for the Head bone (null: nothing to wear)
  function wear(p, L, ghost, bare, r){
    var id = L.gear && L.gear !== 'none' ? L.gear : null; if(!id && L.band == null && L.glasses == null) return null;
    var S = headShape(p, bare), e = S.eye, g = new T.Group(), i, P, d;
    function mesh(name, mat){ var m = new T.Mesh(gearGeo[name].geo, ghost ? ghostMaterial() : mat || gearMat()); m.userData.keep = true; return m; }
    function seat(pl, z, m){ var a = new T.Group(); a.position.y = pl.y; a.rotation.x = -pl.t; m.position.z = z; a.add(m); g.add(a); return m; }
    function ring(name, yF, yB, hs, mat){ var pl = plane(e + yF, e + yB), f = ringFit(S.env, pl, hs); seat(pl, f.z, mesh(name, mat)).scale.set(f.a/RING[0], 1, f.c/RING[1]); }
    function dome(name, yF, yB){ var pl = plane(e + yF, e + yB), f = domeFit(S.env, pl); var m = seat(pl, f.z, mesh(name)); m.scale.set(f.a/DOME[0], f.b/DOME[1], f.c/DOME[2]); return m; }
    function glasses(name, mat){ var rf = 0, m = mesh(name, mat); P = S.face; for(i = 0; i < P.length; i += 3){ if(P[i + 2] < 0.05 || Math.abs(P[i + 1] - e) > 0.03) continue; d = P[i]*P[i] + P[i + 2]*P[i + 2]; if(d > rf) rf = d; }
      rf = rf ? Math.sqrt(rf)/FACE : 1; m.scale.set(rf, rf, rf); m.position.y = e + 0.002; g.add(m); }
    if(L.band != null && id !== 'band' && id !== 'star') ring('band', 0.1, 0.045, 0.02, tintMat(L.band));
    if(L.glasses != null && id !== 'shades') glasses('visor', tintMat(L.glasses));
    if(id === 'band') ring('band', 0.1, 0.045, 0.02, tintMat(0xffd21f));
    else if(id === 'star') ring('star', 0.112, 0.055, 0.031);
    else if(id === 'cap') dome('cap', 0.082, 0.03);
    else if(id === 'prop'){ var bn = dome('beanie', 0.115, 0.07); r.prop = mesh('prop'); r.prop.position.y = PROPY; bn.add(r.prop); }
    else if(id === 'shades') glasses('shades');
    else if(id === 'helmet'){
      // a ball round the head and its hair (not hair that hangs below the chin), no smaller than a real one would be
      var z0 = 9, z1 = -9, rb = 0, cz; P = S.env;
      for(i = 0; i < P.length; i += 3){ if(P[i + 1] < S.mid - 0.12) continue; if(P[i + 2] < z0) z0 = P[i + 2]; if(P[i + 2] > z1) z1 = P[i + 2]; }
      cz = clamp((z0 + z1)/2, -0.03, 0.03);
      for(i = 0; i < P.length; i += 3){ if(P[i + 1] < S.mid - 0.12) continue; d = P[i]*P[i] + (P[i + 1] - S.mid)*(P[i + 1] - S.mid) + (P[i + 2] - cz)*(P[i + 2] - cz); if(d > rb) rb = d; }
      rb = clamp(Math.sqrt(rb) + 0.022, 0.26, 0.31);
      var hm = mesh('helmet'); hm.position.set(0, S.mid, cz); hm.scale.setScalar(rb); g.add(hm);
      if(!ghost){ if(!glassMat) glassMat = new T.MeshLambertMaterial({color:0xcfeaff, transparent:true, opacity:0.3, depthWrite:false}); var gl = mesh('glass', glassMat); gl.renderOrder = 2; hm.add(gl); }
    }
    else if(id === 'crown'){
      // stands on the hair: as high as the hair under its ring
      var k = S.R/0.205*1.1, rc = CROWN*k, top = -9, zs = 0, zn = 0, rest = -9; P = S.env;
      for(i = 0; i < P.length; i += 3) if(P[i + 1] > top) top = P[i + 1];
      for(i = 0; i < P.length; i += 3) if(P[i + 1] > top - 0.05){ zs += P[i + 2]; zn++; }
      zs = clamp(zs/zn, -0.04, 0.04);
      for(i = 0; i < P.length; i += 3){ d = Math.sqrt(P[i]*P[i] + (P[i + 2] - zs)*(P[i + 2] - zs)); if(d > rc - 0.03 && d < rc + 0.006 && P[i + 1] > rest) rest = P[i + 1]; }
      if(rest < top - 0.12) rest = top - 0.05;
      var cw = mesh('crown'); cw.position.set(0, rest - 0.028, zs); cw.rotation.x = -0.07; cw.scale.setScalar(k); g.add(cw);
    }
    return g.children.length ? g : null;
  }
  // where the back of the shirt is at a height (model space), not counting hair: for the race number
  var backCache = {};
  function backZ(p, y){
    var key = p.id + y.toFixed(2); if(backCache[key] != null) return backCache[key];
    var a = p.mesh.geometry.attributes, P = a.position, U = a.uv, hair = p.materials.indexOf('Hair'), z = 0, v = new T.Vector3(), i;
    p.root.updateMatrixWorld(true); var m = new T.Matrix4().copy(p.root.matrixWorld).invert().multiply(p.mesh.matrixWorld);
    for(i = 0; i < P.count; i++){ if(hair >= 0 && Math.abs(U.getX(i)*32 - 0.5 - hair) < 0.25) continue; v.fromBufferAttribute(P, i).applyMatrix4(m); if(Math.abs(v.x) < 0.07 && Math.abs(v.y - y) < 0.05 && v.z < z) z = v.z; }
    return (backCache[key] = z);
  }
  function ghostMaterial(){ if(!ghostMat) ghostMat = new T.MeshBasicMaterial({color:0xa8e0ff, transparent:true, opacity:0.36, depthWrite:false}); return ghostMat; }

  // ---- a family model dressed as a runner. L: the same look table the code-built runner takes
  function person(id, L, opt){
    var b = BASE[id], ghost = opt && opt.ghost, plain = opt && opt.plain, fam = FAMILY.indexOf(id) >= 0;
    var p = MM.make(b[0], ghost ? {makeMaterial:ghostMaterial} : {}), I = p.info, r = {kind:'human', model:true, look:L, p:p, id:id};
    var H = L.h || I.height, wide = b[2] || 1;
    r.root = new T.Group(); r.g = new T.Group(); r.root.add(r.g); r.baseScale = H/I.height; r.g.scale.setScalar(r.baseScale); r.h = H;
    r.tilt = new T.Group(); r.g.add(r.tilt); r.tilt.position.y = I.hipY; p.root.position.y = -I.hipY; p.root.scale.set(wide, 1, 1 + (wide - 1)*0.6); r.tilt.add(p.root);
    if(!ghost && !plain){
      var skin = fam ? p.colors.Skin : hex(L.skin), top = hex(L.top), sh = hex(L.shorts), c = {Shirt:top, Pants:sh, Belt:sh, Shoes:hex(L.shoe), Sleeve:L.sleeves != null ? hex(L.sleeves) : skin, Leg:L.legs != null ? hex(L.legs) : skin,
        Accent:b[0] === 'eli' && L.trim != null ? hex(L.trim) : top};
      if(!fam){ c.Skin = skin; c.Hand = skin; if(L.hair != null){ c.Hair = hex(L.hair); c.Brow = hex(L.hair); c.Fuzz = hex(L.hair); } }
      p.setColors(c);
      if(!fam){ p.show('Beard', false); p.show('Earring', false); }
    }
    if(!fam && b[1] === 'code') p.show('Hair', false);
    // things on the head: hair for the rivals, headband, glasses, locker headgear
    var R = I.headRadius, hb = new T.Group(); hb.position.set(0, I.headCenterY - I.headJointY, 0);
    var bare = !fam && b[1] === 'code', worn = !plain && gearGeo ? wear(p, L, ghost, bare, r) : null;
    if(ghost) curMat = ghostMaterial;
    try{
      var hl = {tie:L.tie, streak:L.streak}; if(!worn){ hl.band = L.band; hl.glasses = L.glasses; } if(bare){ hl.hair = L.hair; hl.style = L.style; }
      var Rh = R*(b[1] === 'code' ? 1.0 : 1.06); hb.scale.set(I.headHalfWidth/R, 1, 1);
      if(!plain) headBits(hb, hl, Rh);
      // the stand-in headgear, for when models/gear.glb has not loaded
      if(!worn && L.gear && L.gear !== 'none' && !plain){ var gh = {head:new T.Group()}, Rg = L.gear === 'band' || L.gear === 'star' || L.gear === 'shades' ? R*1.0 : Math.max(R, (I.hairTopY - I.headCenterY)*0.94); gh.head.scale.set(R/I.headHalfWidth, 1, 1); hb.add(gh.head); gear(gh, L.gear, Rg); if(gh.prop){ gh.prop.userData.keep = true; r.prop = gh.prop; } }
    } finally { curMat = EL.mat; }
    if(hb.children.length){ if(!ghost) mergeGroup(hb); p.attach('Head', hb); }
    if(worn) p.attach('Head', worn);
    // the race number on the back
    if(L.bib != null && !ghost && !plain){
      var by = I.hipY + (I.shoulderY - I.hipY)*0.6, cp = new T.Vector3(); p.root.updateMatrixWorld(true); p.bones.Chest.getWorldPosition(cp); p.root.worldToLocal(cp);
      var bm = new T.Mesh(new T.PlaneGeometry(0.2*H/1.7/r.baseScale, 0.15*H/1.7/r.baseScale), new T.MeshLambertMaterial({map:bibTex(L.bib)}));
      bm.position.set(0, by - cp.y, backZ(p, by) - cp.z - 0.012); bm.rotation.y = PI; p.attach('Chest', bm); r.bib = bm;
    }
    r.shadow = shadow(r.root, 0.36*r.baseScale*wide + 0.1); if(ghost) r.shadow.visible = false;
    r.stride = 1.7*r.baseScale*I.hipY/0.84; r.pose = posePerson; r.cu = [0, 0]; r.state = null; r.fix = [];
    return r;
  }
  function action(p, name){ var a = p.mixer._actions || []; for(var i = 0; i < a.length; i++) if(a[i]._clip && a[i]._clip.name === name) return a[i]; return null; }
  // bend a bone on top of what the clip gave it (safe when the clip is frozen and does not write the bone again)
  var qd = new T.Quaternion(), ev = new T.Euler();
  function bend(r, name, x, y, z){
    var b = r.p.bones[name], f = r.fix[name] || (r.fix[name] = {base:new T.Quaternion(), last:new T.Quaternion(), on:false});
    if(!f.on || !b.quaternion.equals(f.last)) f.base.copy(b.quaternion);
    b.quaternion.copy(f.base).multiply(qd.setFromEuler(ev.set(x, y, z))); f.last.copy(b.quaternion); f.on = true;
  }
  function unbend(r){ for(var n in r.fix){ var f = r.fix[n]; if(f.on){ var b = r.p.bones[n]; if(b.quaternion.equals(f.last)) b.quaternion.copy(f.base); f.on = false; } } }
  var RUN_D = 16/24;
  function posePerson(st, ph, t, amt, k){
    var r = this, p = r.p, dt = r.lt == null ? 0 : t - r.lt; r.lt = t; if(!(dt > 0 && dt < 0.2)) dt = 0;
    var dph = r.lph == null ? 0 : ph - r.lph; r.lph = ph;
    var fade = k >= 1 ? 0 : 0.12, a, pitch = 0, dy = 0;
    if(st !== r.state){
      unbend(r);
      if(st === 'run') p.play('Run', fade);
      else if(st === 'jump'){ p.play('Jump', fade, {speed:0}); a = action(p, 'Jump'); if(a) a.time = 13/24; }
      else if(st === 'fly'){ p.play('Jump', fade, {speed:0}); a = action(p, 'Jump'); if(a) a.time = 8/24; }
      else if(st === 'ready'){ p.play('Jump', fade, {speed:0}); a = action(p, 'Jump'); if(a) a.time = 4/24; }
      else if(st === 'slide') p.play('Drive', fade*0.7, {loop:true, speed:0.6});
      else if(st === 'trip') p.play('Fall', fade*0.7, {speed:1.5});
      else if(st === 'cheer') p.play('Cheer', fade);
      else if(st === 'tired') p.play('Sad', fade*2);
      else p.play('Idle', fade*2);
      r.state = st;
    }
    if(st === 'run'){ var sp = dt > 0 ? dph/(PI*2)*RUN_D/dt : 1; p.play('Run', 0, {speed:sp < 0 ? 0 : sp > 3.5 ? 3.5 : sp}); pitch = 0.04 + 0.12*amt; }
    else if(st === 'trip'){ pitch = 1.2; dy = -0.42*p.info.hipY; }
    else if(st === 'fly'){ pitch = 1.05; dy = 0.15; }
    else if(st === 'ready'){ pitch = 0.3; }
    p.update(dt);
    if(st === 'slide'){ bend(r, 'Spine', -0.5, 0, 0); bend(r, 'Chest', -0.3, 0, 0); bend(r, 'Head', 0.6, 0, 0); bend(r, 'UpperArm.L', 2.0, 0, 0.5); bend(r, 'LowerArm.L', 0.5, 0, 0); bend(r, 'UpperArm.R', 0.2, 0, -0.9); bend(r, 'UpperLeg.R', 0.5, 0, 0); bend(r, 'LowerLeg.R', 1.2, 0, 0); }
    else if(st === 'jump'){ bend(r, 'UpperLeg.L', -0.95, 0, 0); bend(r, 'LowerLeg.L', 0.75, 0, 0); bend(r, 'UpperLeg.R', 1.1, 0, 0); bend(r, 'LowerLeg.R', 0.3, 0, 0); bend(r, 'UpperArm.R', 0, 0, 1.3); bend(r, 'Chest', 0.15, 0, 0); }
    else if(st === 'ready'){ bend(r, 'UpperLeg.L', -0.5, 0, 0); bend(r, 'LowerLeg.L', 0.25, 0, 0); bend(r, 'UpperLeg.R', 0.35, 0, 0); bend(r, 'UpperArm.L', -1.1, 0, 0); bend(r, 'LowerArm.L', -0.9, 0, 0); bend(r, 'Head', -0.35, 0, 0); }
    var cu = r.cu; cu[0] += (pitch - cu[0])*k; cu[1] += (dy - cu[1])*k;
    r.tilt.rotation.x = cu[0]; r.tilt.position.y = p.info.hipY + cu[1];
    if(r.prop) r.prop.rotation.y = t*18;
  }

  // ---- an alien from this game's own .glb
  function alien(kind, opt){
    var P = alienProto[kind], sc = MM.clone(P.scene), r = {kind:kind === 'skitter' ? 'skitter' : 'alien', model:true, id:kind, style:kind};
    if(opt && opt.ghost) sc.traverse(function(o){ if(o.isSkinnedMesh) o.material = ghostMaterial(); });
    r.root = new T.Group(); r.g = new T.Group(); r.root.add(r.g); r.baseScale = 1; r.tilt = new T.Group(); r.g.add(r.tilt); r.tilt.add(sc); r.h = P.info.height || 1.8;
    r.mixer = new T.AnimationMixer(sc); r.acts = {}; for(var n in P.clips){ r.acts[n] = r.mixer.clipAction(P.clips[n]); }
    r.acts.Jump.setLoop(T.LoopOnce, 1); r.acts.Jump.clampWhenFinished = true;
    r.shadow = shadow(r.root, 0.5); if(opt && opt.ghost) r.shadow.visible = false;
    r.stride = ASTRIDE[kind] || 1.2; r.runD = P.clips.Run.duration; r.cu = [0, 0]; r.state = null; r.pose = poseAlien;
    return r;
  }
  var ACLIP = {run:'Run', jump:'Jump', fly:'Jump', slide:'Slide', trip:'Fall', cheer:'Cheer', tired:'Sad', ready:'Ready'};
  function poseAlien(st, ph, t, amt, k){
    var r = this, dt = r.lt == null ? 0 : t - r.lt; r.lt = t; if(!(dt > 0 && dt < 0.2)) dt = 0;
    var dph = r.lph == null ? 0 : ph - r.lph; r.lph = ph;
    if(st !== r.state){
      var a = r.acts[ACLIP[st] || 'Idle'], prev = r.cur;
      if(a !== prev){ a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.timeScale = 1; if(prev){ if(k >= 1) prev.stop(); else a.crossFadeFrom(prev, 0.12, false); } a.play(); r.cur = a; }
      r.state = st;
    }
    if(st === 'run'){ var sp = dt > 0 ? dph/(PI*2)*r.runD/dt : 1; r.cur.timeScale = sp < 0 ? 0 : sp > 3.5 ? 3.5 : sp; }
    r.mixer.update(dt);
    var pitch = st === 'fly' ? 0.9 : st === 'run' ? 0.06*amt : 0, cu = r.cu; cu[0] += (pitch - cu[0])*k; r.tilt.rotation.x = cu[0];
  }

  // family and Coach Courtnee cheering beside the course, in their everyday clothes (colors: optional setColors table)
  EL.makeFan = function(id, colors){
    if(EL.modelFor(id) !== 'person') return null;
    var r = person(id, {}, {plain:true}); if(colors) r.p.setColors(colors);
    r.shadow.scale.setScalar(0.42*r.baseScale); r.pose('cheer', 0, Math.random()*3, 0, 1);
    return r;
  };

  // build a runner by character id; opt.look overrides (Eli's customizing), opt.ghost makes a see-through one
  EL.makeRunner = function(id, opt){
    opt = opt || {};
    var ch = EL.CH[id] || EL.CH.eli, r, L = {}, src = ch.kind ? ALIEN[ch.kind] : ch.look, k, kind = EL.modelFor(EL.CH[id] ? id : 'eli');
    for(k in src) L[k] = src[k]; if(opt.look) for(k in opt.look) L[k] = opt.look[k]; if(opt.ghost){ L.bib = null; }
    if(kind){ try{ r = kind === 'alien' ? alien(ch.kind, opt) : person(EL.CH[id] ? id : 'eli', L, opt); }catch(e){ r = null; if(window.console) console.warn('model for ' + id + ' failed, using the stand-in', e); } }
    if(!r){
      if(opt.ghost){ curMat = ghostMaterial; }
      try{ if(ch.kind === 'skitter') r = skitter(); else r = human(L); } finally { curMat = EL.mat; }
      if(opt.ghost && r.shadow) r.shadow.visible = false;
    }
    r.id = id; return r;
  };
  // simple joggers for the bridge crowd: a few colours, shared by many
  EL.makeJogger = function(i){
    var tops = [0xff5fa2, 0x18a6a0, 0xf2c230, 0x3a8cff, 0xd42a2a, 0x3bb54a, 0xff8a1f, 0x7b3fd0], skins = [0xe6b58e, 0x8a5a3c, 0xd9a06b, 0xa9744c], hairs = [0x2a1a12, 0x6b4226, 0xd9a03a, 0x1c1c22], styles = ['short', 'long', 'curly', 'pigtails', 'spiky'];
    var L = {h:1.5 + (i*37 % 10)*0.04, build:0.85 + (i*13 % 5)*0.08, skin:skins[i % 4], hair:hairs[(i*3) % 4], style:styles[i % 5], top:tops[i % 8], shorts:0x2a2f3a, shoe:tops[(i + 3) % 8], noface:true};
    var who = ['tess', 'ravi', 'mo', 'tess', 'ravi'][i % 5];   // family models with their own hair in other colours: one draw call each
    if(EL.modelFor(who)){ try{ return person(who, L, {}); }catch(e){} }
    return human(L);
  };
})();
