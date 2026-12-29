// Corbin's Kart Clash - the 3D karts, racers and hats, all built from simple shapes in code.
// Each kart is one merged mesh and each racer another, to keep the number of draw calls small.
'use strict';
(function(){
  var PI = Math.PI;
  function shade(hex, k){ var c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

  // ---- 12 kart bodies. c1 paint, c2 second colour, dk dark trim. Forward is +z.
  var BODY = [
    function(b, c1, c2, dk){ // 0 classic go-kart
      b.box(1.5, 0.2, 2.9, 0, 0.36, 0, dk); b.box(0.9, 0.34, 1.1, 0, 0.6, 1.0, c1); b.add('box', 0.86, 0.3, 0.7, 0, 0.72, 0.55, c1, -0.5, 0, 0);
      b.box(2.0, 0.24, 0.32, 0, 0.36, 1.55, c2); b.box(0.32, 0.32, 1.3, -0.86, 0.5, 0.05, c1); b.box(0.32, 0.32, 1.3, 0.86, 0.5, 0.05, c1);
      b.box(0.9, 1.0, 0.2, 0, 0.95, -0.72, dk); b.box(0.9, 0.5, 0.6, 0, 0.6, -1.2, '#8d9399'); b.add('tor', 0.5, 0.5, 0.5, 0, 1.3, -0.86, c2, 0, 0, 0);
      return {hood:[0.79, 1.05, 0], rear:[0.62, -1.52]};
    },
    function(b, c1, c2, dk){ // 1 off-road buggy
      b.box(1.6, 0.6, 2.7, 0, 0.72, 0, c1); b.box(1.2, 0.3, 0.9, 0, 1.1, 0.85, c1); b.box(1.9, 0.2, 0.3, 0, 0.6, 1.5, '#8d9399');
      [[-0.75, 0.2], [0.75, 0.2], [-0.75, -1.1], [0.75, -1.1]].forEach(function(p){ b.cyl(0.07, 1.3, p[0], 1.65, p[1], c2, 0, 0, 0, 'cyl6'); });
      b.box(1.6, 0.12, 0.12, 0, 2.3, 0.2, c2); b.box(1.6, 0.12, 0.12, 0, 2.3, -1.1, c2); b.box(0.12, 0.12, 1.4, -0.75, 2.3, -0.45, c2); b.box(0.12, 0.12, 1.4, 0.75, 2.3, -0.45, c2);
      for(var i = -1; i <= 1; i++) b.sph(0.17, i*0.4, 2.48, 0.2, '#ffe08a', 1, 1);
      b.box(0.9, 0.9, 0.2, 0, 1.2, -0.75, dk);
      return {hood:[1.26, 0.85, 0], rear:[0.75, -1.37], lift:0.18, rs:1.15};
    },
    function(b, c1, c2, dk){ // 2 sleek low racer
      b.box(1.8, 0.3, 3.1, 0, 0.42, 0, c1); b.add('box', 1.3, 0.3, 1.4, 0, 0.62, 0.85, c1, 0.16, 0, 0); b.box(1.9, 0.12, 0.5, 0, 0.3, 1.6, c2);
      b.box(0.3, 0.3, 1.6, -0.8, 0.62, -0.5, c1); b.box(0.3, 0.3, 1.6, 0.8, 0.62, -0.5, c1); b.box(0.9, 0.8, 0.2, 0, 0.9, -0.72, dk);
      b.box(0.1, 0.7, 0.3, -0.6, 1.0, -1.4, c2); b.box(0.1, 0.7, 0.3, 0.6, 1.0, -1.4, c2); b.box(2.0, 0.1, 0.55, 0, 1.4, -1.42, c1);
      return {hood:[0.82, 0.9, 0.16], rear:[0.5, -1.57]};
    },
    function(b, c1, c2, dk){ // 3 bathtub
      b.box(1.7, 0.9, 2.8, 0, 0.82, 0, c1); b.box(1.84, 0.16, 2.94, 0, 1.3, 0, c2); b.box(1.4, 0.1, 2.5, 0, 1.33, 0, dk);
      b.cyl(0.07, 1.5, 0.5, 2.0, -1.3, '#c9ccd2', 0, 0, 0, 'cyl6'); b.add('cyl6', 0.07, 0.6, 0.07, 0.5, 2.72, -1.05, '#c9ccd2', PI/2, 0, 0); b.cyl(0.22, 0.12, 0.5, 2.62, -0.78, '#c9ccd2');
      [[-0.7, 1.1], [0.7, 1.1], [-0.7, -1.1], [0.7, -1.1]].forEach(function(p){ b.sph(0.2, p[0], 0.32, p[1], '#e8c860', 1, 1); });
      return {hood:[1.4, 1.0, 0], rear:[0.85, -1.42], seat:0.1};
    },
    function(b, c1, c2, dk){ // 4 sneaker
      b.box(1.8, 0.3, 3.2, 0, 0.38, 0, '#f4f4f4'); b.box(1.6, 0.8, 1.9, 0, 0.92, -0.6, c1); b.add('sph', 0.82, 0.55, 0.95, 0, 0.72, 0.9, c2, 0, 0, 0);
      b.add('box', 1.2, 0.3, 1.0, 0, 1.1, 0.25, c1, 0.55, 0, 0); for(var i = 0; i < 3; i++) b.add('box', 0.9, 0.08, 0.12, 0, 1.0 + i*0.14, 0.52 - i*0.2, '#f4f4f4', 0.55, 0, 0);
      b.add('tor', 0.22, 0.22, 0.22, 0, 1.55, -1.55, c2, 0, PI/2, 0); b.box(1.62, 0.2, 0.4, 0, 1.3, -1.4, c2);
      return {hood:[1.0, 0.95, 0.3], rear:[0.9, -1.56]};
    },
    function(b, c1, c2, dk){ // 5 wagon
      b.box(1.8, 0.62, 2.9, 0, 0.78, 0, c1); b.box(1.9, 0.12, 3.0, 0, 1.12, 0, c2); b.box(1.5, 0.1, 2.6, 0, 1.14, 0, dk);
      b.add('cyl6', 0.07, 1.9, 0.07, 0, 1.8, -1.7, dk, -0.35, 0, 0); b.add('tor', 0.24, 0.24, 0.24, 0, 2.75, -2.0, dk, 0, 0, 0);
      return {hood:[1.2, 1.05, 0], rear:[0.78, -1.47], seat:0.05};
    },
    function(b, c1, c2, dk){ // 6 tractor
      b.box(1.0, 0.85, 1.6, 0, 0.98, 0.75, c1); b.box(0.9, 0.7, 0.1, 0, 0.95, 1.57, dk); b.box(1.5, 0.3, 2.0, 0, 0.5, -0.5, dk);
      b.cyl(0.09, 1.1, 0.3, 1.9, 1.1, '#3a3f4a', 0, 0, 0, 'cyl6'); b.cyl(0.13, 0.25, 0.3, 2.5, 1.1, '#3a3f4a', 0, 0, 0, 'cyl6');
      b.add('box', 0.5, 0.14, 1.3, -0.95, 1.38, -1.0, c1, 0, 0, 0); b.add('box', 0.5, 0.14, 1.3, 0.95, 1.38, -1.0, c1, 0, 0, 0);
      b.box(0.9, 0.8, 0.2, 0, 1.0, -0.8, c2); b.sph(0.14, -0.38, 1.1, 1.6, '#ffe08a', 1, 1); b.sph(0.14, 0.38, 1.1, 1.6, '#ffe08a', 1, 1);
      return {hood:[1.42, 0.75, 0], rear:[0.9, -0.92], rs:1.55, lift:0.05};
    },
    function(b, c1, c2, dk){ // 7 rocket
      b.add('cyl', 0.72, 2.5, 0.72, 0, 0.9, -0.1, c1, PI/2, 0, 0); b.add('cone', 0.72, 1.1, 0.72, 0, 0.9, 1.7, c2, PI/2, 0, 0); b.add('cyl', 0.55, 0.5, 0.55, 0, 0.9, -1.55, '#3a3f4a', PI/2, 0, 0);
      b.add('box', 0.12, 1.0, 0.9, 0, 1.75, -1.1, c2, -0.4, 0, 0); b.add('box', 1.0, 0.12, 0.9, -1.0, 0.8, -1.0, c2, 0, 0.4, 0); b.add('box', 1.0, 0.12, 0.9, 1.0, 0.8, -1.0, c2, 0, -0.4, 0);
      b.sph(0.2, -0.7, 0.95, 0.6, '#9fe0ff', 1, 1); b.sph(0.2, 0.7, 0.95, 0.6, '#9fe0ff', 1, 1);
      return {hood:[1.63, 0.6, 0], rear:[0.9, -1.82], seat:0.15};
    },
    function(b, c1, c2, dk){ // 8 shopping cart
      b.box(1.6, 0.14, 2.4, 0, 0.62, 0, c1);
      [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]].forEach(function(p){ b.cyl(0.06, 1.3, p[0], 1.25, p[1], c1, 0, 0, 0, 'cyl6'); });
      for(var i = 0; i < 3; i++){ var y = 1.0 + i*0.42; b.box(1.66, 0.08, 0.08, 0, y, 1.2, c1); b.box(1.66, 0.08, 0.08, 0, y, -1.2, c1); b.box(0.08, 0.08, 2.4, -0.8, y, 0, c1); b.box(0.08, 0.08, 2.4, 0.8, y, 0, c1); }
      for(i = -2; i <= 2; i++){ b.box(0.06, 1.2, 0.06, -0.8, 1.25, i*0.45, c1); b.box(0.06, 1.2, 0.06, 0.8, 1.25, i*0.45, c1); }
      b.add('cyl6', 0.07, 0.8, 0.07, -0.8, 2.1, -1.45, c1, -0.6, 0, 0); b.add('cyl6', 0.07, 0.8, 0.07, 0.8, 2.1, -1.45, c1, -0.6, 0, 0); b.add('cyl', 0.1, 1.8, 0.1, 0, 2.42, -1.68, c2, 0, 0, PI/2);
      return {hood:[0.72, 0.6, 0], rear:[1.3, -1.25], seat:0.12};
    },
    function(b, c1, c2, dk){ // 9 hot dog
      b.add('sph', 0.8, 0.55, 1.75, -0.42, 0.75, 0, '#e2a23a', 0, 0, 0); b.add('sph', 0.8, 0.55, 1.75, 0.42, 0.75, 0, '#e2a23a', 0, 0, 0);
      b.add('sph', 0.5, 0.45, 1.95, 0, 1.0, 0.1, c1, 0, 0, 0);
      for(var i = 0; i < 5; i++) b.add('box', 0.5, 0.08, 0.14, 0, 1.44 - Math.abs(i - 1)*0.03, 1.5 - i*0.3, '#f2c400', 0, i % 2 ? 0.7 : -0.7, 0);
      return {hood:[1.3, 1.6, 0.3], rear:[0.8, -1.7], seat:0.12, nohood:1};
    },
    function(b, c1, c2, dk){ // 10 school bus
      b.box(1.8, 1.0, 2.3, 0, 0.95, -0.4, c1); b.box(1.6, 0.7, 0.9, 0, 0.8, 1.15, c1); b.box(1.9, 0.14, 2.4, 0, 0.62, -0.4, dk); b.box(1.4, 0.5, 0.08, 0, 0.8, 1.61, dk);
      for(var i = 0; i < 3; i++){ b.box(0.06, 0.38, 0.5, -0.91, 1.15, -1.15 + i*0.7, '#2c3a4a'); b.box(0.06, 0.38, 0.5, 0.91, 1.15, -1.15 + i*0.7, '#2c3a4a'); }
      b.box(1.7, 0.24, 0.08, 0, 1.48, 0.72, '#9fd0ff'); b.box(1.82, 0.12, 0.2, 0, 1.5, -1.5, c2); b.sph(0.13, -0.6, 0.85, 1.62, '#ffe08a', 1, 1); b.sph(0.13, 0.6, 0.85, 1.62, '#ffe08a', 1, 1);
      b.box(1.86, 0.1, 2.36, 0, 0.75, -0.4, dk);
      return {hood:[1.17, 1.15, 0], rear:[0.95, -1.57], seat:0.1};
    },
    function(b, c1, c2, dk){ // 11 football helmet
      b.add('sph', 1.25, 1.15, 1.5, 0, 1.0, -0.35, c1, 0, 0, 0); b.box(1.9, 0.5, 2.6, 0, 0.5, 0, dk); b.add('box', 0.3, 0.1, 2.3, 0, 2.12, -0.4, c2, 0.06, 0, 0);
      for(var i = 0; i < 3; i++) b.box(1.9, 0.1, 0.1, 0, 0.7 + i*0.38, 1.36, '#c9ccd2');
      b.box(0.1, 0.9, 0.1, -0.5, 1.05, 1.36, '#c9ccd2'); b.box(0.1, 0.9, 0.1, 0.5, 1.05, 1.36, '#c9ccd2'); b.box(0.1, 0.1, 1.0, -0.95, 1.1, 0.9, '#c9ccd2'); b.box(0.1, 0.1, 1.0, 0.95, 1.1, 0.9, '#c9ccd2');
      return {hood:[2.17, -0.3, 0.06], rear:[0.9, -1.84], seat:0.92, nohood:1};   // the driver rides on top, where they can be seen
    }
  ];

  // ---- wheels, built to match the eight wheel pictures in the garage. The axle runs along x; sg is the outer side.
  // One wheel, built around its own centre with the outside face on +x, so it can spin on its axle.
  function wheelGeo(b, w, r){
    var GREY = '#b9bec6', W = w.w, sg = 1, x = 0, z = 0, xo = W/2, i, a, k = w.k;
    if(KC.stamp(b, 'wheel' + KC.WHEELS.indexOf(w), null, 0, 0, 0, 0, 1, r/w.r, r/w.r)) return;   // the smooth Blender wheel
    function disc(rr, ww, c, dx){ b.add('cyl', rr, ww, rr, x + (dx || 0), 0, z, c, 0, 0, PI/2); }
    function ring(rr, wide, c, dx){ b.add('tor', rr, rr, wide*4, x + (dx || 0), 0, z, c, 0, PI/2, 0); }   // rr: middle of the tube, which is rr/4 thick
    function spoke(ang, from, to, th, c, dx){ var m = (from + to)/2; b.add('box', 0.05, to - from, th, xo + (dx || 0.02), Math.cos(ang)*m, z + Math.sin(ang)*m, c, ang, 0, 0); }
    function stud(ang, rad, sz, c, dx){ b.sph(sz, xo + (dx || 0.02), Math.cos(ang)*rad, z + Math.sin(ang)*rad, c, 1, 1, true); }
    function cap(sz){ b.sph(sz, xo + 0.04, 0, z, GREY, 1, 1, true); }
    if(k === 'knob' || k === 'lug'){           // chunky off-road and tractor tyres
      var nk = k === 'knob' ? 12 : 10; disc(r*0.9, W, w.tire);
      for(i = 0; i < nk; i++){ a = i/nk*PI*2; b.add('box', W*(k === 'knob' ? 0.46 : 1.04), r*0.2, r*0.3, x + (k === 'knob' ? (i % 2 ? 1 : -1)*W*0.27 : 0), Math.cos(a)*r*0.92, z + Math.sin(a)*r*0.92, shade(w.tire, k === 'knob' ? 1.3 : 1.2), a, k === 'lug' ? sg*0.5 : 0, 0); }
      disc(r*0.56, W + 0.05, w.rim); disc(r*0.43, W + 0.08, w.dish);
      for(i = 0; i < 5; i++) spoke(i/5*PI*2, 0, r*0.5, r*0.13, w.hub, 0.045);
      if(k === 'lug') for(i = 0; i < 8; i++) stud(i/8*PI*2 + 0.2, r*0.5, r*0.045, GREY, 0.03);
      cap(r*0.13);
    } else if(k === 'bike'){                  // thin spoked wheels
      ring(r*0.9, W*0.5, w.tire); ring(r*0.76, W*0.3, w.rim);
      for(i = 0; i < 8; i++){ a = i/8*PI; b.add('box', 0.03, r*1.5, 0.03, x, 0, z, GREY, a, 0, 0); }
      disc(r*0.1, W + 0.1, GREY);
    } else if(k === 'pizza'){
      disc(r, W, '#c9853a'); disc(r*0.9, W + 0.015, '#d6452e'); disc(r*0.86, W + 0.03, '#f2c84a');
      for(i = 0; i < 6; i++){ stud(i/6*PI*2, r*0.55, r*0.17, '#c8281e', -0.02); if(i % 2 === 0) stud(i/6*PI*2 + 0.55, r*0.5, r*0.08, '#3f9a3a', 0.001); }
      cap(r*0.16);
    } else if(k === 'donut'){
      ring(r*0.8, W*0.5, '#d9a45a'); ring(r*0.8, W*0.42, '#ff5c8a', W*0.12);
      var SPR = ['#ffffff', '#ffd23a', '#3aa0ff'];
      for(i = 0; i < 9; i++){ a = i/9*PI*2; b.add('box', 0.05, r*0.2, r*0.07, x + W*0.31, Math.cos(a)*r*(0.72 + (i % 3)*0.08), z + Math.sin(a)*r*(0.72 + (i % 3)*0.08), SPR[i % 3], a + 0.9*(i % 2 ? 1 : -1), 0, 0); }
      disc(r*0.2, W*0.5, '#7a7f86'); b.sph(r*0.2, x + W*0.25, 0, z, GREY, 1, 1, true);
    } else if(k === 'glow'){                  // drawn unlit (see wheelSet), so these colours show at full strength
      disc(r, W, '#1c6fe0'); ring(r*0.84, W*0.3, '#c8f8ff', W*0.42); ring(r*0.84, W*0.3, '#c8f8ff', -W*0.42);
      for(i = 0; i < 6; i++){ a = i/6*PI*2; b.add('box', W*1.02, r*0.1, r*0.2, x, Math.cos(a)*r*0.97, z + Math.sin(a)*r*0.97, '#eaffff', a, 0, 0); }   // bright bars across the tread, so the spin shows
      disc(r*0.55, W + 0.05, '#ffd83a'); disc(r*0.3, W + 0.08, '#8a9098');
      for(i = 0; i < 6; i++) stud(i/6*PI*2, r*0.43, r*0.07, '#c89a10', 0.02);
      cap(r*0.14);
    } else if(k === 'wagon'){
      ring(r*0.89, W*0.5, '#8d9399'); ring(r*0.74, W*0.36, '#8a5a2c');
      for(i = 0; i < 5; i++){ a = i/5*PI; b.add('box', W*0.5, r*1.5, r*0.13, x, 0, z, '#a8703a', a, 0, 0); }
      for(i = 0; i < 8; i++) stud(i/8*PI*2 + 0.2, r*0.89, r*0.05, '#5a5f66', -W*0.2);
      disc(r*0.2, W + 0.08, '#7a4a22'); cap(r*0.12);
    } else {                                  // the standard smooth tyre
      disc(r*0.9, W, w.tire); ring(r*0.8, W*0.5, w.tire);
      disc(r*0.6, W + 0.04, w.rim); disc(r*0.5, W + 0.07, w.dish);
      for(i = 0; i < 5; i++) spoke(i/5*PI*2, 0, r*0.52, r*0.15, w.hub, 0.04);
      cap(r*0.14);
    }
  }
  // The four wheels as three meshes that turn on their axles: two front wheels (they also steer) and the back pair.
  // Returns {front:[left, right], rear, r, rr, glow:[...]}; KC.spinWheels moves them.
  var glowMat = null, haloMat = null, haloGeo = null, poolGeo = null, poolMat = null;
  function wheelSet(parent, w, info){
    var rs = info.rs || 1, r = w.r, rr = w.r*rs, X = 0.98 + w.w/2, glow = w.k === 'glow', mat, out = {front:[], rear:null, r:r, rr:rr, glow:null, a:0, ar:0};
    if(glow){ mat = glowMat || (glowMat = new T.MeshBasicMaterial({vertexColors:true})); }
    var fb = new KC.Batch(); wheelGeo(fb, w, r); var fg = fb.geometry();
    [-1, 1].forEach(function(sg){ var m = new T.Mesh(fg, mat || KC.vcMat()); m.rotation.order = 'YXZ'; m.position.set(sg*X, r, 1.0); m.userData.side = sg; if(sg < 0) m.rotation.y = PI; parent.add(m); out.front.push(m); });
    var bb = new KC.Batch();
    [-1, 1].forEach(function(sg){ bb.xf = new T.Matrix4().makeRotationY(sg < 0 ? PI : 0).setPosition(sg*X, 0, 0); wheelGeo(bb, w, rr); });
    bb.xf = null; bb.add('cyl6', 0.05, X*2, 0.05, 0, 0, 0, '#2a2c30', 0, 0, PI/2);
    out.rear = bb.mesh(mat); out.rear.position.set(0, rr, -1.05); parent.add(out.rear);
    if(glow){
      // a soft light ring round each wheel and a pool of light on the road under the kart
      if(!haloMat){ haloMat = new T.MeshBasicMaterial({color:'#5fd8ff', transparent:true, opacity:0.5, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide}); haloGeo = new T.RingGeometry(0.72, 1.38, 20); poolGeo = new T.CircleGeometry(1, 18); }
      out.glow = [];
      out.front.forEach(function(m){ var h = new T.Mesh(haloGeo, haloMat.clone()); h.rotation.y = PI/2; h.position.x = w.w/2 + 0.07; h.scale.setScalar(r); m.add(h); out.glow.push(h); });
      [-1, 1].forEach(function(sg){ var h = new T.Mesh(haloGeo, haloMat.clone()); h.rotation.y = PI/2; h.position.x = sg*(X + w.w/2 + 0.07); h.scale.setScalar(rr); out.rear.add(h); out.glow.push(h); });
      if(!poolMat){ var pc = document.createElement('canvas'); pc.width = pc.height = 64; var px = pc.getContext('2d'), pg = px.createRadialGradient(32, 32, 2, 32, 32, 32); pg.addColorStop(0, 'rgba(255,255,255,1)'); pg.addColorStop(0.55, 'rgba(255,255,255,0.45)'); pg.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = pg; px.fillRect(0, 0, 64, 64); poolMat = new T.MeshBasicMaterial({map:new T.CanvasTexture(pc), color:'#35c8ff', transparent:true, opacity:0.5, blending:T.AdditiveBlending, depthWrite:false}); }
      var pool = new T.Mesh(poolGeo, poolMat.clone()); pool.rotation.x = -PI/2; pool.position.set(0, 0.12, 0); pool.scale.set(2.7, 3.1, 1); parent.add(pool); out.glow.push(pool); out.pool = pool;
    }
    return out;
  }
  // roll the wheels on by `dist` metres of road and point the front pair `steer` radians to the side; t makes the glow breathe
  KC.spinWheels = function(m, dist, steer, t){
    var w = m && m.wheels; if(!w) return;
    w.a = (w.a + dist/w.r) % (PI*2); w.ar = (w.ar + dist/w.rr) % (PI*2);
    for(var i = 0; i < 2; i++){ var f = w.front[i], sg = f.userData.side; f.rotation.y = (sg < 0 ? PI : 0) + (steer || 0); f.rotation.x = sg < 0 ? -w.a : w.a; }
    w.rear.rotation.x = w.ar;
    if(w.glow && t != null){ var p = KC.reduced ? 0.5 : 0.42 + Math.sin(t*5)*0.14; for(i = 0; i < w.glow.length; i++) w.glow[i].material.opacity = w.glow[i] === w.pool ? p*1.1 : p; }
  };

  // ---- hats (1-8): cx, y is the top of the head, r the head radius
  function hat(b, id, y, r, z, c){
    z = z || 0;
    if(KC.stamp(b, 'hat' + id, {c:c || '#f4f4f4'}, 0, y, z, 0, r)) return;
    if(id === 1){ b.sph(r*1.16, 0, y - r*0.92, z, c || '#f4f4f4', 1, 1); b.box(r*1.5, r*0.5, 0.2, 0, y - r*0.85, z + r*1.02, '#22262c'); }
    else if(id === 2){ b.add('dome', r*1.06, r*0.95, r*1.06, 0, y - r*0.55, z, c || '#f4f4f4'); b.box(r*1.3, 0.08, r*0.9, 0, y - r*0.5, z + r*1.2, c || '#f4f4f4'); }
    else if(id === 3){ b.cyl(r*1.9, 0.1, 0, y - r*0.35, z, '#9a6234'); b.cyl(r*0.95, r*0.9, 0, y + r*0.05, z, '#8a5630'); b.cyl(r*0.97, 0.14, 0, y - r*0.2, z, '#5a3418'); }
    else if(id === 4){ b.add('dome', r*1.05, r*0.9, r*1.05, 0, y - r*0.5, z, '#e02b2b'); b.add('dome', r*1.07, r*0.6, r*0.5, 0, y - r*0.5, z, '#ffd23a'); b.cyl(0.05, 0.3, 0, y + r*0.5, z, '#e02b2b', 0, 0, 0, 'cyl6'); b.box(r*1.6, 0.05, 0.22, 0, y + r*0.82, z, '#ffd23a', 0.5); }
    else if(id === 5){ b.cyl(r*0.9, r*0.5, 0, y - r*0.1, z, '#ffd23a'); for(var i = 0; i < 5; i++){ var a = i*PI*2/5; b.sph(r*0.2, Math.sin(a)*r*0.85, y + r*0.3, z + Math.cos(a)*r*0.85, '#ffd23a', 1, 1); } b.cyl(r*0.7, r*0.3, 0, y + r*0.1, z, '#c8102e'); }
    else if(id === 6){ b.cyl(r*0.8, r*0.8, 0, y, z, '#f8f8f8'); b.sph(r*1.05, 0, y + r*0.75, z, '#f8f8f8', 0.7, 1); }
    else if(id === 7){ b.add('dome', r*1.08, r*1.0, r*1.08, 0, y - r*0.55, z, '#9a9da4'); b.cyl(r*1.1, 0.16, 0, y - r*0.45, z, '#e8b83a'); b.add('cone', r*0.25, r*1.0, r*0.25, -r*1.15, y, z, '#f4ecd0', 0, 0, 0.6); b.add('cone', r*0.25, r*1.0, r*0.25, r*1.15, y, z, '#f4ecd0', 0, 0, -0.6); }
    else if(id === 8){ b.add('dome', r*1.1, r*1.1, r*1.1, 0, y - r*0.5, z, '#6b2f16'); b.cyl(r*0.55, 0.1, 0, y + r*0.52, z, '#d9b27a'); for(var k = 0; k < 4; k++){ var a2 = k*PI/2 + 0.6; b.add('sphLo', r*0.5, 0.08, r*0.25, Math.sin(a2)*r*1.05, y - r*0.45, z + Math.cos(a2)*r*1.05, '#3f9a3a', 0, a2, 0); } }
  }

  // cheer: leave the steering arms off (the kart on the results screen gets two separate arms that can wave)
  function person(b, R, suit, trim, hatId, hatC, cheer){
    var sk = R.skin, y0 = 0.55, CT = R.id === 'courtnee';
    b.cyl(0.36, 0.72, 0, y0 + 0.4, 0, suit);
    if(CT){   // black suit, lime piping in a V, grey shoulders and belt, a game controller badge on his left chest
      b.add('box', 0.07, 0.62, 0.06, -0.15, y0 + 0.42, 0.34, trim, 0, 0, -0.22); b.add('box', 0.07, 0.62, 0.06, 0.15, y0 + 0.42, 0.34, trim, 0, 0, 0.22);
      b.box(0.86, 0.14, 0.4, 0, y0 + 0.76, 0, '#8d9399'); b.box(0.9, 0.05, 0.44, 0, y0 + 0.68, 0, trim); b.cyl(0.23, 0.12, 0, y0 + 0.85, 0, trim);
      b.cyl(0.375, 0.09, 0, y0 + 0.12, 0, '#8d9399');
      b.box(0.2, 0.1, 0.05, 0.19, y0 + 0.6, 0.345, '#e9edf2'); b.box(0.06, 0.07, 0.05, 0.12, y0 + 0.54, 0.345, '#e9edf2'); b.box(0.06, 0.07, 0.05, 0.26, y0 + 0.54, 0.345, '#e9edf2');
    } else { b.box(0.2, 0.6, 0.06, 0, y0 + 0.42, 0.35, trim); b.box(0.86, 0.14, 0.4, 0, y0 + 0.76, 0, '#f2c400'); }
    if(!cheer){
      b.add('box', 0.18, 0.18, 0.75, -0.42, y0 + 0.5, 0.32, suit, 0.35, 0.25, 0); b.add('box', 0.18, 0.18, 0.75, 0.42, y0 + 0.5, 0.32, suit, 0.35, -0.25, 0);
      if(CT){ b.add('box', 0.2, 0.2, 0.1, -0.33, y0 + 0.41, 0.56, trim, 0.35, 0.25, 0); b.add('box', 0.2, 0.2, 0.1, 0.33, y0 + 0.41, 0.56, trim, 0.35, -0.25, 0); }
      b.sph(0.13, -0.3, y0 + 0.38, 0.66, sk, 1, 1, true); b.sph(0.13, 0.3, y0 + 0.38, 0.66, sk, 1, 1, true);
    }
    var hy = y0 + 1.28, hr = 0.5;
    b.sph(hr, 0, hy, 0, sk, 1, 1); b.sph(0.1, -hr, hy - 0.03, 0, sk, 1, 1, true); b.sph(0.1, hr, hy - 0.03, 0, sk, 1, 1, true);
    b.sph(0.06, -0.17, hy + 0.04, 0.46, '#2a1a12', 1, 1, true); b.sph(0.06, 0.17, hy + 0.04, 0.46, '#2a1a12', 1, 1, true);
    b.box(0.22, 0.05, 0.05, 0, hy - 0.2, 0.46, '#a8443a');
    if(R.style === 'short' || R.style === 'long' || R.style === 'curly') b.add('dome', hr*1.06, hr*1.04, hr*1.08, 0, hy + 0.02, -0.04, R.hair, -0.25, 0, 0);
    if(R.style === 'buzz'){   // shaved sides with a short darker strip over the top
      b.add('dome', hr*1.025, hr*0.94, hr*1.03, 0, hy + 0.1, -0.05, R.fuzz || '#8a7868', -0.5, 0, 0);
      b.add('dome', hr*0.5, hr*1.08, hr*1.0, 0, hy + 0.1, -0.04, R.hair, -0.42, 0, 0);
    }
    if(R.style === 'long'){ b.box(0.9, 0.95, 0.3, 0, hy - 0.4, -0.38, R.hair); b.box(0.2, 0.7, 0.5, -0.47, hy - 0.3, -0.1, R.hair); b.box(0.2, 0.7, 0.5, 0.47, hy - 0.3, -0.1, R.hair); }
    if(R.style === 'curly'){   // a wide curly bob: curls round the sides and back, a fringe along the top, and the face left clear
      var ci = 0, cu = function(x, y, z, r){ b.sph(r, x, hy + y, z, ci++ % 3 === 1 ? shade(R.hair, 1.16) : R.hair, 1, 1, true); }, sd, j, ca, sn, cs;
      for(sd = -1; sd <= 1; sd += 2){
        for(j = 0; j < 4; j++){   // four columns a side, from just behind the cheek round towards the back
          ca = (82 + j*26)*PI/180; sn = sd*Math.sin(ca); cs = Math.cos(ca);
          cu(sn*0.5, 0.3, cs*0.5 - 0.03, 0.21); cu(sn*0.58, 0.05, cs*0.56 - 0.03, 0.23); cu(sn*0.63, -0.22, cs*0.6 - 0.03, 0.24); cu(sn*0.57, -0.42, cs*0.55 - 0.03, 0.18);
        }
        cu(sd*0.22, 0.44, 0.22, 0.15); cu(sd*0.4, 0.34, 0.13, 0.16); cu(sd*0.2, 0.47, -0.06, 0.19);   // the fringe sits above the glasses
      }
      cu(0, 0.46, 0.25, 0.14); cu(0, 0.3, -0.53, 0.21); cu(0, 0.05, -0.59, 0.23); cu(0, -0.22, -0.63, 0.24); cu(0, -0.42, -0.58, 0.18);
    }
    if(R.style === 'bald'){ b.add('tor', hr*0.98, hr*0.98, hr*1.3, 0, hy - 0.05, -0.06, R.hair, PI/2 + 0.3, 0, 0); }
    if(R.beard){ b.add('sphLo', 0.36, 0.23, 0.2, 0, hy - 0.33, 0.3, R.hair, 0, 0, 0); b.box(0.2, 0.05, 0.05, 0, hy - 0.24, 0.475, '#a8443a'); }   // a short beard with the smile showing
    if(R.goatee){ b.add('sphLo', 0.3, 0.2, 0.16, 0, hy - 0.33, 0.3, R.fuzz || R.hair, 0, 0, 0); b.add('sphLo', 0.09, 0.13, 0.08, 0, hy - 0.41, 0.4, R.hair, 0, 0, 0); b.box(0.22, 0.05, 0.05, 0, hy - 0.2, 0.47, '#a8443a'); }
    if(CT){ b.add('tor', 0.055, 0.055, 0.055, hr + 0.06, hy - 0.14, 0, '#16181c', 0, PI/2, 0); }   // the ear ring
    if(R.glasses){   // open frames, so the eyes show through (solid lenses looked like sunglasses)
      [-1, 1].forEach(function(gs){ var gx = gs*0.18, gy = hy + 0.04, gz = 0.5;
        b.box(0.25, 0.035, 0.04, gx, gy + 0.085, gz, R.glasses); b.box(0.25, 0.035, 0.04, gx, gy - 0.085, gz, R.glasses);
        b.box(0.035, 0.17, 0.04, gx - 0.107, gy, gz - 0.005, R.glasses); b.box(0.035, 0.17, 0.04, gx + 0.107, gy, gz - 0.005, R.glasses);
        b.box(0.03, 0.03, 0.3, gs*0.39, gy + 0.05, 0.36, R.glasses); });
      b.box(0.12, 0.035, 0.04, 0, hy + 0.07, 0.5, R.glasses);
    }
    if(R.id === 'erica'){ b.sph(0.1, 0, y0 + 0.6, 0.36, '#f2c400', 1, 0.3, true); }
    if(hatId) hat(b, hatId, hy + hr, hr, 0, hatC);
    if(CT && hatId === 2){ var ty = hy + hr; b.box(hr*1.34, 0.06, 0.09, 0, ty - hr*0.5, hr*1.65, trim); b.sph(0.08, 0, ty + hr*0.42, 0, trim, 0.6, 1, true); }
  }
  function eyes(b, x, y, z, r, c){ b.sph(r, -x, y, z, '#ffffff', 1, 0.6, true); b.sph(r, x, y, z, '#ffffff', 1, 0.6, true); b.sph(r*0.5, -x, y, z + r*0.5, c || '#2a1a12', 1, 0.6, true); b.sph(r*0.5, x, y, z + r*0.5, c || '#2a1a12', 1, 0.6, true); }
  var WEIRD = {
    waffles:function(b, R, suit, trim, h){
      b.add('cyl', 0.62, 0.34, 0.62, 0, 1.45, 0, '#e2a23a', PI/2, 0, 0); for(var i = -1; i <= 1; i++){ b.box(0.05, 1.0, 0.36, i*0.3, 1.45, 0, '#c4822a'); b.box(1.0, 0.05, 0.36, 0, 1.45 + i*0.3, 0, '#c4822a'); }
      eyes(b, 0.2, 1.6, 0.2, 0.12); b.box(0.3, 0.1, 0.05, 0, 1.3, 0.2, '#a8443a');
      b.box(0.7, 0.5, 0.4, 0, 0.75, 0, suit); b.box(0.26, 0.2, 0.26, -0.6, 1.2, 0, '#ffe066'); b.box(0.26, 0.2, 0.26, 0.6, 1.2, 0, '#ffe066'); b.box(0.9, 0.9, 0.06, 0, 1.0, -0.26, '#c8102e');
      b.cyl(0.05, 1.8, 0.82, 1.3, 0.3, '#9a9da4', 0, 0, 0, 'cyl6'); b.sph(0.16, 0.82, 2.2, 0.3, '#e08a1e', 1.6, 1, true);
      if(!h){ b.add('dome', 0.5, 0.5, 0.4, 0, 1.92, 0, '#b8bec4'); b.sph(0.22, 0, 2.5, -0.2, '#c8102e', 1.4, 1.6, true); }
      return [2.2, 0.45];
    },
    sloth:function(b, R, suit, trim, h){
      b.sph(0.52, 0, 0.95, 0, '#8a5a34', 1.1, 0.9); b.sph(0.46, 0, 1.75, 0, '#8a5a34', 1, 1); b.sph(0.36, 0, 1.72, 0.2, '#d9b88a', 0.9, 0.7);
      b.box(0.3, 0.26, 0.06, -0.2, 1.8, 0.47, '#ffd23a'); b.box(0.3, 0.26, 0.06, 0.2, 1.8, 0.47, '#ffd23a'); b.box(0.18, 0.14, 0.07, -0.2, 1.8, 0.48, '#5a2a8a'); b.box(0.18, 0.14, 0.07, 0.2, 1.8, 0.48, '#5a2a8a');
      b.sph(0.08, 0, 1.66, 0.5, '#2a1a12', 1, 1, true); b.box(0.5, 0.6, 0.94, 0, 1.0, 0, suit); b.sph(0.12, 0, 1.15, 0.5, '#d8dce4', 1, 1, true);
      b.add('box', 0.2, 0.2, 0.8, -0.5, 1.05, 0.3, '#8a5a34', 0.35, 0.2, 0); b.add('box', 0.2, 0.2, 0.8, 0.5, 1.05, 0.3, '#8a5a34', 0.35, -0.2, 0);
      return [2.2, 0.46];
    },
    grandma:function(b, R, suit, trim, h){
      b.cyl(0.32, 0.6, 0, 0.9, 0, suit); b.box(0.16, 0.5, 0.06, 0, 0.9, 0.31, trim); b.sph(0.44, 0, 1.6, 0, '#f2c8a8', 1, 1);
      if(!h){ for(var i = 0; i < 7; i++){ var a = i/7*PI*2; b.sph(0.24, Math.sin(a)*0.4, 1.78, Math.cos(a)*0.36 - 0.1, '#e4e4ea', 1, 1, true); } b.sph(0.26, 0, 2.08, -0.1, '#e4e4ea', 1, 1, true); }
      b.box(0.2, 0.16, 0.04, -0.17, 1.64, 0.43, '#22262c'); b.box(0.2, 0.16, 0.04, 0.17, 1.64, 0.43, '#22262c'); b.box(0.2, 0.05, 0.05, 0, 1.44, 0.42, '#a8443a');
      b.cyl(0.2, 0.7, -0.3, 1.0, -0.42, '#c8102e'); b.cyl(0.2, 0.7, 0.3, 1.0, -0.42, '#c8102e'); b.cone(0.2, 0.3, -0.3, 1.5, -0.42, '#c8102e'); b.cone(0.2, 0.3, 0.3, 1.5, -0.42, '#c8102e'); b.cyl(0.16, 0.14, -0.3, 0.6, -0.42, '#ffd23a'); b.cyl(0.16, 0.14, 0.3, 0.6, -0.42, '#ffd23a');
      b.add('box', 0.16, 0.16, 0.7, -0.38, 1.0, 0.3, suit, 0.35, 0.25, 0); b.add('box', 0.16, 0.16, 0.7, 0.38, 1.0, 0.3, suit, 0.35, -0.25, 0);
      return [2.06, 0.44];
    },
    pickle:function(b, R, suit, trim, h){
      b.cyl(0.4, 1.0, 0, 1.3, 0, '#5f9a2c'); b.sph(0.4, 0, 1.8, 0, '#5f9a2c', 1, 1); b.sph(0.4, 0, 0.8, 0, '#5f9a2c', 1, 1);
      for(var i = 0; i < 6; i++) b.sph(0.07, Math.sin(i*2.1)*0.39, 1.0 + i*0.16, Math.cos(i*2.1)*0.39, '#4a7f20', 1, 1, true);
      b.sph(0.1, 0.16, 1.8, 0.36, '#ffffff', 1, 0.5, true); b.sph(0.05, 0.16, 1.8, 0.42, '#2a1a12', 1, 1, true); b.box(0.2, 0.16, 0.05, -0.16, 1.8, 0.4, '#22262c'); b.box(0.84, 0.05, 0.84, 0, 1.92, 0, '#22262c'); b.box(0.26, 0.08, 0.05, 0, 1.56, 0.4, '#a8443a');
      b.cyl(0.46, 0.6, 0, 0.9, 0, suit); b.box(0.1, 0.5, 0.06, 0, 0.9, 0.46, trim);
      b.add('box', 0.18, 0.18, 0.7, -0.5, 1.0, 0.3, suit, 0.35, 0.25, 0); b.add('box', 0.18, 0.18, 0.7, 0.5, 1.0, 0.3, suit, 0.35, -0.25, 0);
      if(!h){ b.box(1.3, 0.12, 0.7, 0, 2.2, 0, '#2a2c30'); b.add('cone', 0.5, 0.5, 0.3, 0, 2.5, 0, '#2a2c30', 0, 0, 0); b.box(1.32, 0.06, 0.72, 0, 2.26, 0, '#f2c400'); }
      return [2.2, 0.4];
    },
    bigfoot:function(b, R, suit, trim, h){
      b.sph(0.66, 0, 1.05, 0, '#7a4a26', 1.15, 0.9); b.sph(0.52, 0, 2.0, 0, '#7a4a26', 1, 1); b.sph(0.36, 0, 1.96, 0.26, '#e0aa80', 0.9, 0.6);
      eyes(b, 0.15, 2.06, 0.5, 0.08); b.sph(0.09, 0, 1.94, 0.56, '#d09070', 1, 1, true); b.box(0.3, 0.06, 0.05, 0, 1.78, 0.5, '#a8443a');
      b.box(0.56, 0.7, 1.1, -0.34, 1.15, 0, suit); b.box(0.56, 0.7, 1.1, 0.34, 1.15, 0, suit); b.sph(0.4, 0, 1.1, 0.34, '#96633a', 1.2, 0.5, true);
      b.add('box', 0.26, 0.26, 0.9, -0.72, 1.15, 0.3, '#7a4a26', 0.35, 0.2, 0); b.add('box', 0.26, 0.26, 0.9, 0.72, 1.15, 0.3, '#7a4a26', 0.35, -0.2, 0);
      if(!h){ b.add('dome', 0.34, 0.3, 0.34, 0, 2.42, 0, '#c8102e'); b.box(0.4, 0.05, 0.3, 0, 2.44, 0.34, '#a7b1b7'); }
      return [2.52, 0.5];
    },
    cluck:function(b, R, suit, trim, h){
      b.sph(0.56, 0, 1.0, 0, '#a7b1b7', 1, 1); b.sph(0.46, 0, 1.78, 0.05, '#b8bec4', 1, 1); eyes(b, 0.2, 1.88, 0.4, 0.15);
      b.add('cone', 0.16, 0.36, 0.16, 0, 1.7, 0.6, '#f2c400', PI/2, 0, 0); b.sph(0.1, 0, 1.52, 0.46, '#c8102e', 1.4, 1, true);
      if(!h){ for(var i = -1; i <= 1; i++) b.sph(0.16, 0, 2.3 - Math.abs(i)*0.06, i*0.2, '#e8243a', 1.3, 1, true); }
      b.box(0.3, 0.26, 0.06, 0, 1.0, 0.55, '#ffd23a'); b.add('box', 0.12, 0.6, 0.5, -0.6, 1.0, 0, '#c8102e', 0.3, 0, 0); b.add('box', 0.12, 0.6, 0.5, 0.6, 1.0, 0, '#c8102e', 0.3, 0, 0);
      b.add('box', 0.1, 0.5, 0.5, 0, 1.3, -0.62, '#c8102e', -0.6, 0, 0); b.sph(0.1, -0.5, 1.8, 0.05, '#8d9399', 1, 1, true); b.sph(0.1, 0.5, 1.8, 0.05, '#8d9399', 1, 1, true);
      return [2.24, 0.46];
    },
    noodle:function(b, R, suit, trim, h){
      b.add('dome', 0.6, 0.6, 0.6, 0, 2.0, 0, '#f4f1e8', PI, 0, 0); b.cyl(0.62, 0.1, 0, 2.0, 0, '#d11f3a');
      if(!h){ for(var i = 0; i < 7; i++){ var a = i/7*PI*2; b.add('tor', 0.2, 0.2, 0.2, Math.sin(a)*0.3, 2.14, Math.cos(a)*0.3, '#f2c94a', PI/2 + 0.4, a, 0); } b.sph(0.16, 0.2, 2.24, -0.1, '#ffffff', 0.6, 1, true); b.sph(0.08, 0.2, 2.3, -0.1, '#f2a41e', 0.6, 1, true); }
      eyes(b, 0.17, 1.76, 0.44, 0.09, '#2f7d3a'); b.box(0.26, 0.2, 0.03, -0.17, 1.76, 0.5, '#22262c'); b.box(0.26, 0.2, 0.03, 0.17, 1.76, 0.5, '#22262c'); b.box(0.2, 0.05, 0.05, 0, 1.56, 0.4, '#a8443a');
      b.cyl(0.34, 0.7, 0, 0.95, 0, suit); b.box(0.24, 0.12, 0.06, 0, 1.24, 0.33, '#d11f3a');
      b.add('cyl6', 0.07, 0.75, 0.07, -0.42, 1.0, 0.3, '#f2c94a', PI/2 - 0.35, 0, 0); b.add('cyl6', 0.07, 0.75, 0.07, 0.42, 1.0, 0.3, '#f2c94a', PI/2 - 0.35, 0, 0); b.add('cyl6', 0.03, 1.0, 0.03, 0.62, 1.5, 0.3, '#8a5a2c', 0.2, 0, -0.3);
      return [2.2, 0.56];
    },
    zib:function(b, R, suit, trim, h){
      b.sph(0.56, 0, 1.72, 0, '#8fd61f', 0.8, 0.9); b.add('cone', 0.14, 0.5, 0.1, -0.68, 1.74, 0, '#8fd61f', 0, 0, PI/2); b.add('cone', 0.14, 0.5, 0.1, 0.68, 1.74, 0, '#8fd61f', 0, 0, -PI/2);
      for(var i = -1; i <= 1; i++){ b.sph(0.13, i*0.26, 1.82 + (i ? 0 : 0.05), 0.42, '#ffffff', 1, 0.6, true); b.sph(0.065, i*0.26, 1.82 + (i ? 0 : 0.05), 0.5, '#2f7d3a', 1, 0.6, true); }
      b.box(0.28, 0.07, 0.05, 0, 1.52, 0.44, '#a8443a');
      if(!h){ b.cyl(0.03, 0.4, 0, 2.3, 0, '#8fd61f', 0, 0, 0, 'cyl6'); b.sph(0.1, 0, 2.54, 0, '#ffe24a', 1, 1, true); }
      b.cyl(0.3, 0.62, 0, 0.9, 0, suit); b.box(0.16, 0.5, 0.06, 0, 0.9, 0.29, trim); b.box(0.5, 0.56, 0.3, 0, 0.95, -0.42, '#c8102e'); b.box(0.3, 0.2, 0.06, 0, 0.9, -0.58, '#f2c400');
      b.add('box', 0.14, 0.14, 0.7, -0.36, 0.95, 0.3, '#8fd61f', 0.35, 0.25, 0); b.add('box', 0.14, 0.14, 0.7, 0.36, 0.95, 0.3, '#8fd61f', 0.35, -0.25, 0);
      return [2.18, 0.5];
    }
  };

  var shadowGeo = null, shadowMat = null, stickerMats = {}, bubbleGeo = null;
  // a full kart with its racer. prof: {racer, suit, hat, kart, wheels, paint, pattern, sticker, trail}
  var armA = new T.Vector3(), armB = new T.Vector3(), armS = new T.Vector3(), armUp = new T.Vector3(0, 1, 0), armQ = new T.Quaternion(), armM = new T.Matrix4();
  // lo: use the lighter far-away copy of the racer model (computer karts in a race)
  KC.makeKart = function(prof, lo){
    var R = KC.racer(prof.racer), g = new T.Group(), tilt = new T.Group(), b = new KC.Batch();
    var c1 = prof.paint || R.paint, pat = prof.pattern || 0, c2 = pat === 2 ? '#f4f4f4' : shade(c1, 0.62), dk = '#2a2c30';
    var ki = prof.kart == null ? R.kart : prof.kart, info = BODY[ki](b, c1, c2, dk), KMd = KC.KM && KC.KM[ki];
    var lift = info.lift || 0;
    if(KMd){   // the smooth Blender body (it has its own stripe, seat and steering wheel); the code-built one above only gave the sizes
      b = new KC.Batch(); info.seat = KMd.seat; info.hood = KMd.hood; info.rear = KMd.rear;
      b.addModel((lo && KMd.parts.body_lo) || KMd.parts.body, KMd.pal.map(function(r){ return r === 'c1' ? c1 : r === 'c2' ? c2 : r === 'stripe' ? (pat === 1 ? '#f4f4f4' : c1) : r; }));
    } else {
      if(pat === 1 && !info.nohood){ b.add('box', 0.3, 0.04, 1.1, 0, info.hood[0] + 0.01, info.hood[1], '#f4f4f4', -(info.hood[2] || 0), 0, 0); }
      b.add('cyl6', 0.04, 0.6, 0.04, 0, 1.0 + (info.seat || 0), 0.5, dk, 0.9, 0, 0); b.add('tor', 0.26, 0.26, 0.2, 0, 1.22 + (info.seat || 0), 0.72, dk, -0.65, 0, 0);
    }
    var body = b.mesh(); tilt.add(body);
    var wset = wheelSet(tilt, KC.WHEELS[prof.wheels || 0] || KC.WHEELS[0], info);
    var rb = new KC.Batch(), hatId = prof.hat == null ? (R.hat || 0) : prof.hat, top;
    var RMd = KC.RM && KC.RM[R.id], rpal = null;
    if(RMd){   // the smooth Blender model: body, the racer's own headgear unless a hat is worn, and arms on the wheel
      var suitC = prof.suit || R.suit; rpal = RMd.pal.map(function(r){ return r === 'suit' ? suitC : r === 'trim' ? R.trim : r; });
      var lod = function(n){ return (lo && RMd.parts[n + '_lo']) || RMd.parts[n]; };
      rb.addModel(lod('body'), rpal);
      if(RMd.parts.own && !hatId) rb.addModel(lod('own'), rpal);
      if(hatId){ if(RMd.parts['hat' + hatId]) rb.addModel(RMd.parts['hat' + hatId], rpal); else hat(rb, hatId, RMd.top[0], RMd.top[1], 0); }
      if(!prof.cheer) [-1, 1].forEach(function(sd){
        var hd = RMd.hands || [0.25, 1.24, 0.9], a = armA.set(sd*RMd.sh[0], RMd.sh[1], RMd.sh[2]), d = armB.set(sd*hd[0], hd[1], hd[2]).sub(a), len = d.length();
        armM.compose(a, armQ.setFromUnitVectors(armUp, d.normalize()), armS.set(1, len/RMd.reach, 1));
        rb.addModel(lod(sd < 0 ? 'armL' : 'armR'), rpal, armM);
      });
      top = null;
    }
    else if(WEIRD[R.id]) top = WEIRD[R.id](rb, R, prof.suit || R.suit, R.trim, hatId); else { person(rb, R, prof.suit || R.suit, R.trim, hatId, hatId === 2 && R.id === 'courtnee' ? '#1b1d22' : null, prof.cheer); top = null; }
    if(top && hatId) hat(rb, hatId, top[0], top[1], 0);
    if(RMd) top = RMd.top;
    var racer = rb.mesh(); racer.position.set(0, (info.seat || 0) - 0.02, -0.25); tilt.add(racer);
    // the winner's kart on the results screen: people get two arms that wave, hinged at the shoulder
    var arms = null;
    if(prof.cheer && RMd){
      arms = [-1, 1].map(function(sd){ var ab = new KC.Batch(); ab.addModel(RMd.parts[sd < 0 ? 'armL' : 'armR'], rpal); var m = ab.mesh(); m.position.set(sd*RMd.sh[0], RMd.sh[1], RMd.sh[2]); m.rotation.z = -sd*0.5; m.userData.side = sd; racer.add(m); return m; });
    } else if(prof.cheer && !WEIRD[R.id]){
      arms = [-1, 1].map(function(sd){ var ab = new KC.Batch(), sc = prof.suit || R.suit; ab.box(0.18, 0.62, 0.18, 0, 0.31, 0, sc); if(R.id === 'courtnee') ab.box(0.2, 0.1, 0.2, 0, 0.56, 0, R.trim); ab.sph(0.13, 0, 0.72, 0, R.skin, 1, 1, true); var m = ab.mesh(); m.position.set(sd*0.45, 0.55 + 0.7, 0); m.rotation.z = -sd*0.5; m.userData.side = sd; racer.add(m); return m; });
    }
    // sticker: flat on the hood and upright on the back
    if(prof.sticker){
      var sm = stickerMats[prof.sticker] || (stickerMats[prof.sticker] = new T.MeshBasicMaterial({map:KC.tex('sprites/sticker-' + prof.sticker + '.webp', false), transparent:true, alphaTest:0.3, side:T.DoubleSide}));
      if(!info.nohood){ var s1 = new T.Mesh(new T.PlaneGeometry(0.75, 0.75), sm); s1.rotation.x = -PI/2 + (info.hood[2] ? -info.hood[2] : 0); s1.rotation.z = PI; s1.position.set(0, info.hood[0] + 0.03, info.hood[1]); tilt.add(s1); }
      var s2 = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), sm); s2.rotation.y = PI; s2.position.set(0, info.rear[0] + 0.1, info.rear[1] - 0.03); tilt.add(s2);
    }
    tilt.position.y = lift; g.add(tilt);
    if(!shadowGeo){ shadowGeo = new T.CircleGeometry(1.5, 14); shadowMat = new T.MeshBasicMaterial({color:'#000000', transparent:true, opacity:0.28, depthWrite:false}); }
    var sh = new T.Mesh(shadowGeo, shadowMat); sh.rotation.x = -PI/2; sh.position.y = 0.09; sh.scale.set(1, 1.25, 1); g.add(sh);
    // drift sparks and boost flame share one small unlit mesh each
    var fb = new KC.Batch(); fb.box(0.3, 0.3, 0.5, -1.1, 0.25, -1.3, '#ffffff').box(0.3, 0.3, 0.5, 1.1, 0.25, -1.3, '#ffffff');
    var sparks = fb.mesh(new T.MeshBasicMaterial({color:'#5dd6ff'})); sparks.visible = false; g.add(sparks);
    var fl = new KC.Batch(); fl.add('cone', 0.42, 1.8, 0.42, 0, 0.7, -2.5, '#ffffff', -PI/2, 0, 0);
    var flame = fl.mesh(new T.MeshBasicMaterial({color:prof.trail || '#ffd23a', transparent:true, opacity:0.85})); flame.visible = false; g.add(flame);
    return {group:g, tilt:tilt, body:body, racer:racer, shadow:sh, sparks:sparks, flame:flame, top:(top ? top[0] : 2.33) + lift + (info.seat || 0), info:info, arms:arms, wheels:wset, lift:lift, racerY:(info.seat || 0) - 0.02};
  };
  KC.bubbleMesh = function(){
    if(!bubbleGeo) bubbleGeo = new T.SphereGeometry(2.1, 12, 8);
    return new T.Mesh(bubbleGeo, new T.MeshBasicMaterial({color:'#9fe8ff', transparent:true, opacity:0.32, depthWrite:false}));
  };
  KC.balloons = function(color){
    var b = new KC.Batch(), g = new T.Group(), out = [];
    for(var i = 0; i < 3; i++){ var bb = new KC.Batch(); if(!KC.stamp(bb, 'balloon', {c:color})){ bb.sph(0.5, 0, 0, 0, color, 1.2, 1); bb.cyl(0.02, 1.3, 0, -1.2, 0, '#ffffff', 0, 0, 0, 'cyl6'); } var m = bb.mesh(); m.position.set((i - 1)*0.75, 3.6 + (i % 2)*0.35, -1.1); g.add(m); out.push(m); }
    g.userData.list = out; return g;
  };
  // ---- victory dances for the kart on the results screen. m: a model from makeKart, t: seconds, calm: reduced motion
  KC.dance = function(m, kind, t, calm){
    var g = m.group, ti = m.tilt, rc = m.racer, s = Math.sin, a0 = 0.5, wave = 0.45, sp = 7;
    g.position.set(0, 0, 0); g.scale.set(1, 1, 1); ti.rotation.set(0, 0, 0); ti.position.y = m.lift || 0; rc.rotation.set(0, 0, 0); rc.position.y = m.racerY;
    if(calm){ g.rotation.y = 0.5 + t*0.5; }
    else if(kind === 0){         // Spin: a fast twirl with a hop, then a pause to wave
      var u = (t*0.9) % 1, e = u < 0.6 ? u/0.6 : 1; e = e*e*(3 - 2*e); g.rotation.y = 0.5 + e*PI*2; g.position.y = u < 0.6 ? s(u/0.6*PI)*0.55 : 0; a0 = 0.25; wave = u < 0.6 ? 0.1 : 0.5;
    } else if(kind === 1){       // Jump: big bouncy hops with a squash on landing
      var h = Math.abs(s(t*4.2)); g.position.y = h*0.9; g.scale.set(1 + (1 - h)*0.1, 0.86 + h*0.2, 1 + (1 - h)*0.1); g.rotation.y = 0.5 + s(t*1.05)*0.5; rc.position.y = m.racerY + h*0.12; sp = 8.4; wave = 0.6;
    } else if(kind === 2){       // Wiggle: the kart rocks side to side while the driver shimmies
      ti.rotation.z = s(t*7)*0.2; rc.rotation.y = s(t*3.5)*0.7; rc.rotation.z = s(t*7 + 1)*0.12; g.rotation.y = 0.5 + s(t*0.9)*0.7; g.position.y = Math.abs(s(t*7))*0.12;
    } else if(kind === 3){       // Wheelie: nose in the air, turning slowly
      var up = 0.5 + 0.5*s(t*2.2 - 1.2); up = up*up; ti.rotation.x = -0.42*up - s(t*11)*0.03*up; ti.position.y = (m.lift || 0) + up*0.5; g.rotation.y = 0.5 + t*0.9; wave = 0.3 + up*0.4;
    } else {                     // Donuts: round and round in a tight circle, leaning in
      var an = t*2.6; g.position.set(s(an)*0.75, 0, Math.cos(an)*0.75); g.rotation.y = an + PI/2 + 0.35; ti.rotation.z = -0.16; rc.rotation.z = 0.1; sp = 5;
    }
    // the wheels join in: they roll for the wheelie and the donuts, and the front pair waggles for the wiggle
    var dtt = Math.min(0.1, Math.max(0, t - (m.wt == null ? t : m.wt))); m.wt = t;
    KC.spinWheels(m, calm ? 0 : dtt*(kind === 3 ? 9 : kind === 4 ? 6.5 : kind === 0 ? 3 : 0), calm ? 0 : kind === 2 ? s(t*7)*0.3 : kind === 4 ? 0.33 : 0, t);
    if(m.arms) m.arms.forEach(function(arm){ var sd = arm.userData.side, ph = sd > 0 ? 0 : PI*(kind === 1 ? 1 : 0.5); arm.rotation.z = -sd*(a0 + (0.5 + 0.5*s(t*(calm ? 3 : sp) + ph))*wave*(calm ? 0.6 : 1)); });
  };
  KC.PCOL = ['#ff3b4f', '#3b8bff', '#ffd23a', '#3fd65a'];
})();
