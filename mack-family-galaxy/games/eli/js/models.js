// ELI: RUN FOR THE PLANET - the jointed 3D runners (people and aliens) and how they move.
'use strict';
(function(){
  var PI = Math.PI;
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
    var hc = L.hair, st = L.style, i, d;
    if(st && st !== 'bald' && hc != null){
      d = M(st === 'bowl' || st === 'shag' || st === 'long' ? GEO.domeLow : GEO.dome, hc, R*1.07, R*1.12, R*1.08, 0, R*0.02, -R*0.03, r.head); d.rotation.x = -0.42;
      if(st === 'curly'){ for(i = 0; i < 9; i++){ var a = i/9*PI*2; M(GEO.sphLo, hc, R*0.42, R*0.42, R*0.42, Math.cos(a)*R*0.72, R*0.72 + (i % 2)*R*0.12, Math.sin(a)*R*0.72 - R*0.12, r.head); } M(GEO.sphLo, hc, R*0.5, R*0.45, R*0.5, 0, R*1.05, -R*0.1, r.head); }
      if(st === 'spiky'){ for(i = 0; i < 7; i++){ var c = M(GEO.cone, hc, R*0.3, R*0.75, R*0.3, (i - 3)*R*0.27, R*1.05 - Math.abs(i - 3)*R*0.1, -R*0.15 - (i % 2)*R*0.3, r.head); c.rotation.set(-0.5 - (i % 2)*0.4, 0, -(i - 3)*0.22); } }
      if(st === 'pigtails'){ [1, -1].forEach(function(s){ M(GEO.sphLo, hc, R*0.5, R*0.55, R*0.5, s*R*1.25, R*0.55, -R*0.2, r.head); M(GEO.sphLo, L.tie || 0xffffff, R*0.2, R*0.2, R*0.2, s*R*0.92, R*0.5, -R*0.15, r.head); }); }
      if(st === 'long'){ M(GEO.sph, hc, R*1.0, R*1.6, R*0.6, 0, -R*0.75, -R*0.6, r.head); }
      if(st === 'shag'){ M(GEO.sph, hc, R*1.0, R*0.8, R*0.55, 0, -R*0.35, -R*0.62, r.head); }
      if(st === 'sweep'){ var sw = M(GEO.cone, hc, R*0.6, R*1.5, R*0.5, R*0.5, R*0.75, -R*0.2, r.head); sw.rotation.z = -1.25; var s2 = M(GEO.cone, L.streak || hc, R*0.4, R*1.3, R*0.4, R*0.35, R*0.95, -R*0.05, r.head); s2.rotation.z = -1.2; }
    }
    if(L.beard != null){ var be = M(GEO.dome, L.beard, R*0.95, R*0.9, R*0.95, 0, -R*0.1, R*0.12, r.head); be.rotation.x = PI - 0.5; }
    if(L.band != null){ var bd = M(GEO.tor, L.band, R*1.04, R*1.04, R*1.6, 0, R*0.42, -R*0.02, r.head); bd.rotation.x = PI/2 - 0.12; }
    if(L.glasses != null) M(GEO.box, L.glasses, R*1.75, R*0.36, R*0.3, 0, R*0.1, R*0.85, r.head);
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

  // build a runner by character id; opt.look overrides (Eli's customizing), opt.ghost makes a see-through one
  EL.makeRunner = function(id, opt){
    opt = opt || {};
    var ch = EL.CH[id] || EL.CH.eli, r;
    if(opt.ghost){ if(!ghostMat) ghostMat = new T.MeshBasicMaterial({color:0xa8e0ff, transparent:true, opacity:0.36, depthWrite:false}); curMat = function(){ return ghostMat; }; }
    try{
      if(ch.kind === 'skitter') r = skitter();
      else { var L = {}, src = ch.kind ? ALIEN[ch.kind] : ch.look, k; for(k in src) L[k] = src[k]; if(opt.look) for(k in opt.look) L[k] = opt.look[k]; if(opt.ghost){ L.bib = null; } r = human(L); }
    } finally { curMat = EL.mat; }
    if(opt.ghost && r.shadow) r.shadow.visible = false;
    r.id = id; return r;
  };
  // simple joggers for the bridge crowd: a few colours, shared by many
  EL.makeJogger = function(i){
    var tops = [0xff5fa2, 0x18a6a0, 0xf2c230, 0x3a8cff, 0xd42a2a, 0x3bb54a, 0xff8a1f, 0x7b3fd0], skins = [0xe6b58e, 0x8a5a3c, 0xd9a06b, 0xa9744c], hairs = [0x2a1a12, 0x6b4226, 0xd9a03a, 0x1c1c22], styles = ['short', 'long', 'curly', 'pigtails', 'spiky'];
    return human({h:1.5 + (i*37 % 10)*0.04, build:0.85 + (i*13 % 5)*0.08, skin:skins[i % 4], hair:hairs[(i*3) % 4], style:styles[i % 5], top:tops[i % 8], shorts:0x2a2f3a, shoe:tops[(i + 3) % 8], noface:true});
  };
})();
