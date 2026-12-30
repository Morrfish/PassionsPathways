// Felix's Cosmic Kart Cup - the 3D karts, racers and hats.
// The seven Mack family racers are the shared Blender models in ../../models (one skinned mesh each, dressed in
// their racing suit colours, sitting in the Drive pose with their hat on the Head bone). The karts, the hats and
// the eight oddball racers are built from simple shapes in code and merged, to keep the number of draw calls small.
// If a family model has not loaded, the old code-built figure (person, below) stands in for it.
'use strict';
(function(){
  var PI = Math.PI;
  function shade(hex, k){ var c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }

  // ---- 12 kart bodies. c1 paint, c2 second colour, dk dark trim. Forward is +z.
  var BODY = [
    function(b, c1, c2, dk){ // 0 classic go-kart
      b.box(1.5, 0.2, 2.9, 0, 0.36, 0, dk); b.box(0.9, 0.34, 1.1, 0, 0.6, 1.0, c1); b.add('box', 0.86, 0.3, 0.7, 0, 0.72, 0.55, c1, -0.5, 0, 0);
      b.box(2.0, 0.24, 0.32, 0, 0.36, 1.55, c2); b.box(0.32, 0.32, 1.3, -0.86, 0.5, 0.05, c1); b.box(0.32, 0.32, 1.3, 0.86, 0.5, 0.05, c1);
      b.box(0.9, 1.0, 0.2, 0, 0.95, -0.72, dk); b.box(0.9, 0.5, 0.6, 0, 0.6, -1.2, '#8d9399'); b.box(1.5, 0.1, 0.4, 0, 1.5, -1.3, c1); b.box(0.1, 0.5, 0.1, -0.5, 1.25, -1.3, dk); b.box(0.1, 0.5, 0.1, 0.5, 1.25, -1.3, dk);
      return {hood:[0.79, 1.05, 0], rear:[0.62, -1.52]};
    },
    function(b, c1, c2, dk){ // 1 moon buggy
      b.box(1.6, 0.6, 2.7, 0, 0.72, 0, c1); b.box(1.2, 0.3, 0.9, 0, 1.1, 0.85, c1); b.box(1.9, 0.2, 0.3, 0, 0.6, 1.5, '#8d9399');
      [[-0.75, 0.2], [0.75, 0.2], [-0.75, -1.1], [0.75, -1.1]].forEach(function(p){ b.cyl(0.07, 1.3, p[0], 1.65, p[1], c2, 0, 0, 0, 'cyl6'); });
      b.box(1.6, 0.12, 0.12, 0, 2.3, 0.2, c2); b.box(1.6, 0.12, 0.12, 0, 2.3, -1.1, c2); b.box(0.12, 0.12, 1.4, -0.75, 2.3, -0.45, c2); b.box(0.12, 0.12, 1.4, 0.75, 2.3, -0.45, c2);
      b.sph(0.17, -0.4, 2.48, 0.2, '#ffe08a', 1, 1); b.sph(0.17, 0.4, 2.48, 0.2, '#ffe08a', 1, 1);
      b.cyl(0.04, 0.7, 0, 2.65, -1.1, '#c9ccd2', 0, 0, 0, 'cyl6'); b.add('dome', 0.4, 0.2, 0.4, 0, 3.1, -1.1, '#e9edf2', PI, 0, 0);   // dish
      b.box(0.9, 0.9, 0.2, 0, 1.2, -0.75, dk);
      return {hood:[1.26, 0.85, 0], rear:[0.75, -1.37], lift:0.18, rs:1.15};
    },
    function(b, c1, c2, dk){ // 2 rocket racer: long, low, pointed, with fins
      b.box(1.5, 0.34, 2.6, 0, 0.44, -0.2, c1); b.add('cone', 0.62, 1.5, 0.3, 0, 0.5, 1.75, c1, PI/2, 0, 0); b.add('box', 1.1, 0.26, 1.2, 0, 0.66, 0.75, c1, 0.14, 0, 0);
      b.box(0.3, 0.3, 1.6, -0.8, 0.62, -0.5, c1); b.box(0.3, 0.3, 1.6, 0.8, 0.62, -0.5, c1); b.box(0.9, 0.8, 0.2, 0, 0.9, -0.72, dk);
      b.add('box', 0.1, 0.9, 0.9, -0.82, 1.1, -1.3, c2, -0.5, 0, 0); b.add('box', 0.1, 0.9, 0.9, 0.82, 1.1, -1.3, c2, -0.5, 0, 0); b.add('box', 0.1, 0.8, 0.8, 0, 1.2, -1.35, c2, -0.5, 0, 0);
      b.add('cyl', 0.28, 0.5, 0.28, -0.4, 0.55, -1.6, '#3a3f4a', PI/2, 0, 0); b.add('cyl', 0.28, 0.5, 0.28, 0.4, 0.55, -1.6, '#3a3f4a', PI/2, 0, 0);
      return {hood:[0.8, 0.85, 0.14], rear:[0.55, -1.86]};
    },
    function(b, c1, c2, dk){ // 3 flying saucer on wheels
      b.add('sph', 1.55, 0.36, 1.75, 0, 0.7, 0, c1); b.add('cyl', 1.2, 0.3, 1.36, 0, 0.92, 0, c2); b.add('tor', 1.42, 0.5, 1.6, 0, 0.7, 0, '#c9ccd2', PI/2, 0, 0);
      for(var i = 0; i < 8; i++){ var a = i*PI/4 + 0.4; b.sph(0.13, Math.sin(a)*1.5, 0.72, Math.cos(a)*1.7, i % 2 ? '#ffe24a' : '#5dd6ff', 1, 1, true); }
      b.cyl(0.03, 0.5, 0, 1.3, -1.25, '#c9ccd2', 0, 0, 0, 'cyl6'); b.sph(0.11, 0, 1.6, -1.25, '#ff5ca8', 1, 1, true);
      return {hood:[1.08, 0.95, 0], rear:[0.7, -1.76], seat:0.05};
    },
    function(b, c1, c2, dk){ // 4 pizza slice: the point leads, the crust is at the back
      for(var i = 0; i < 6; i++){ var z = -1.25 + i*0.55, w = 2.0 - i*0.3; b.box(w, 0.36, 0.56, 0, 0.58, z, c1); b.box(w - 0.12, 0.08, 0.56, 0, 0.8, z, '#f2c84a'); }
      b.add('cyl', 0.34, 2.1, 0.34, 0, 0.72, -1.6, '#d9a45a', 0, 0, PI/2);
      [[-0.5, -0.9], [0.45, -0.5], [-0.1, 0.1], [0.2, 0.8], [0.6, -1.1], [-0.55, -0.2]].forEach(function(p){ b.cyl(0.19, 0.06, p[0], 0.86, p[1], '#c8281e'); });
      b.box(0.9, 0.7, 0.2, 0, 1.0, -0.78, dk);
      return {hood:[0.85, 0.95, 0], rear:[0.72, -1.95], nohood:1};
    },
    function(b, c1, c2, dk){ // 5 cardboard box with drawn-on buttons and a flag
      b.box(1.8, 0.16, 2.8, 0, 0.44, 0, c1); b.box(0.12, 0.9, 2.8, -0.9, 0.9, 0, c1); b.box(0.12, 0.9, 2.8, 0.9, 0.9, 0, c1); b.box(1.8, 0.9, 0.12, 0, 0.9, 1.4, c1); b.box(1.8, 0.9, 0.12, 0, 0.9, -1.4, c1);
      b.add('box', 0.1, 0.6, 2.6, -1.16, 1.5, 0, c2, 0, 0, 0.9); b.add('box', 0.1, 0.6, 2.6, 1.16, 1.5, 0, c2, 0, 0, -0.9);
      b.box(0.5, 0.26, 0.04, -0.3, 0.9, 1.47, '#2a2c30'); b.sph(0.12, 0.3, 0.98, 1.46, '#d11f3a', 1, 0.4, true); b.sph(0.12, 0.6, 0.98, 1.46, '#3fae3a', 1, 0.4, true); b.box(1.4, 0.06, 0.04, 0, 0.62, 1.47, '#2a2c30');
      b.cyl(0.04, 1.6, -0.8, 2.0, -1.3, '#8a5a2c', 0, 0, 0, 'cyl6'); b.box(0.6, 0.4, 0.04, -0.5, 2.6, -1.3, '#f4f4f4');
      return {hood:[1.36, 1.0, 0], rear:[0.8, -1.47], seat:0.05, nohood:1};
    },
    function(b, c1, c2, dk){ // 6 dinosaur skull
      b.box(1.5, 0.5, 2.0, 0, 0.6, -0.5, c1); b.add('sph', 0.95, 0.62, 1.15, 0, 0.92, 0.9, '#f0e8d0'); b.box(1.5, 0.3, 1.2, 0, 0.5, 1.1, '#e8dfc4');
      b.sph(0.2, -0.55, 1.12, 1.2, '#3a2a22', 1, 0.6, true); b.sph(0.2, 0.55, 1.12, 1.2, '#3a2a22', 1, 0.6, true);
      for(var i = -2; i <= 2; i++){ b.cone(0.11, 0.34, i*0.3, 0.52, 1.74, '#fff8e8', PI); }
      for(i = 0; i < 4; i++){ b.add('cone', 0.16, 0.5, 0.16, -0.78, 1.0, -0.2 - i*0.4, c2, 0, 0, 0.7); b.add('cone', 0.16, 0.5, 0.16, 0.78, 1.0, -0.2 - i*0.4, c2, 0, 0, -0.7); }
      b.box(0.9, 0.9, 0.2, 0, 1.05, -0.78, '#7a3a22');
      return {hood:[1.5, 0.9, 0], rear:[0.7, -1.52], nohood:1};
    },
    function(b, c1, c2, dk){ // 7 pirate ship with a small sail
      b.box(1.7, 0.7, 2.3, 0, 0.75, -0.3, c1); b.add('cone', 0.86, 1.3, 0.4, 0, 0.78, 1.45, c1, PI/2, 0, 0); b.box(1.8, 0.12, 2.4, 0, 1.14, -0.3, c2); b.box(1.5, 0.1, 2.1, 0, 1.16, -0.3, '#6b4020');
      b.box(1.7, 0.5, 0.5, 0, 1.3, -1.4, c1); b.box(1.8, 0.1, 0.56, 0, 1.58, -1.4, c2);
      b.cyl(0.06, 2.3, 0, 2.3, -1.2, '#6b4020', 0, 0, 0, 'cyl6'); b.box(1.2, 0.9, 0.05, 0, 2.6, -1.16, '#f4ecd0'); b.box(1.3, 0.07, 0.07, 0, 3.08, -1.2, '#6b4020'); b.box(0.5, 0.3, 0.04, 0.28, 3.4, -1.2, '#22262c');
      b.sph(0.13, 0, 0.9, 1.9, '#ffd23a', 1, 1, true);
      return {hood:[1.2, 1.0, 0], rear:[0.8, -1.67], seat:0.08, nohood:1};
    },
    function(b, c1, c2, dk){ // 8 snowmobile
      b.box(1.2, 0.5, 2.9, 0, 0.6, -0.1, c1); b.add('box', 1.1, 0.4, 1.3, 0, 0.9, 0.75, c1, 0.3, 0, 0); b.add('box', 0.9, 0.5, 0.06, 0, 1.36, 0.55, '#9fe0ff', -0.5, 0, 0);
      b.box(0.9, 0.3, 1.2, 0, 0.95, -0.6, dk); b.box(1.0, 0.6, 0.2, 0, 1.15, -1.25, dk); b.box(1.3, 0.12, 0.5, 0, 0.42, 1.55, c2);
      b.add('box', 0.3, 0.1, 1.5, -0.95, 0.2, 1.2, c2, -0.08, 0, 0); b.add('box', 0.3, 0.1, 1.5, 0.95, 0.2, 1.2, c2, -0.08, 0, 0);
      b.sph(0.14, -0.32, 0.95, 1.36, '#ffe08a', 1, 1, true); b.sph(0.14, 0.32, 0.95, 1.36, '#ffe08a', 1, 1, true);
      return {hood:[1.02, 0.95, 0.3], rear:[0.9, -1.36]};
    },
    function(b, c1, c2, dk){ // 9 toaster with two slices of toast
      b.box(1.7, 1.0, 2.6, 0, 0.95, -0.1, c1); b.box(1.76, 0.14, 2.66, 0, 0.5, -0.1, dk); b.box(1.5, 0.06, 0.9, 0, 1.46, 0.75, dk);
      b.box(1.2, 0.8, 0.22, 0, 1.75, -0.9, '#d9a45a'); b.box(1.2, 0.8, 0.22, 0, 1.7, -1.22, '#c98a4b'); b.box(1.0, 0.6, 0.04, 0, 1.75, -0.78, '#f2d28a');
      b.box(0.1, 0.5, 0.1, 0.9, 1.0, 0.9, dk); b.sph(0.14, 0.94, 1.2, 0.9, '#d11f3a', 1, 1, true);
      b.sph(0.13, -0.6, 0.85, 1.2, '#ffe08a', 1, 0.4, true); b.sph(0.13, 0.6, 0.85, 1.2, '#ffe08a', 1, 0.4, true); b.box(0.9, 0.08, 0.04, 0, 0.7, 1.21, c2);
      return {hood:[1.47, 0.75, 0], rear:[0.9, -1.42], seat:0.12};
    },
    function(b, c1, c2, dk){ // 10 banana: curved, with both ends turned up
      for(var i = 0; i < 7; i++){ var u = (i - 3)/3, z = u*1.5, y = 0.66 + u*u*0.5, r = 0.8 - Math.abs(u)*0.38; b.add('sph', r, r*0.7, 0.5, 0, y, z, c1); }
      b.sph(0.14, 0, 1.3, 1.78, '#5a3a1a', 1, 1.6, true); b.sph(0.16, 0, 1.3, -1.78, '#5a3a1a', 1, 1.6, true);
      b.box(1.0, 0.1, 1.4, 0, 0.96, -0.2, '#8a5a2c'); b.box(0.9, 0.7, 0.2, 0, 1.2, -0.85, '#6b4020');
      return {hood:[1.0, 1.0, 0.25], rear:[0.9, -1.5], seat:0.12, nohood:1};
    },
    function(b, c1, c2, dk){ // 11 little starfighter of our own design, with stubby wings
      b.add('cyl', 0.6, 2.4, 0.6, 0, 0.8, -0.1, c1, PI/2, 0, 0); b.add('cone', 0.6, 1.2, 0.6, 0, 0.8, 1.7, '#e9edf2', PI/2, 0, 0); b.add('sph', 0.5, 0.4, 0.9, 0, 1.2, 0.5, '#9fe0ff');
      b.add('box', 1.3, 0.12, 1.1, -1.1, 0.8, -0.7, c2, 0, 0.25, 0); b.add('box', 1.3, 0.12, 1.1, 1.1, 0.8, -0.7, c2, 0, -0.25, 0);
      b.box(0.12, 0.5, 0.9, -1.72, 0.95, -0.85, c1); b.box(0.12, 0.5, 0.9, 1.72, 0.95, -0.85, c1);
      b.add('cyl', 0.3, 0.7, 0.3, -0.45, 0.85, -1.5, '#3a3f4a', PI/2, 0, 0); b.add('cyl', 0.3, 0.7, 0.3, 0.45, 0.85, -1.5, '#3a3f4a', PI/2, 0, 0); b.add('box', 0.1, 0.8, 0.7, 0, 1.5, -1.3, c2, -0.4, 0, 0);
      b.sph(0.2, -1.1, 0.9, -0.3, '#d11f3a', 1, 0.3, true); b.sph(0.2, 1.1, 0.9, -0.3, '#d11f3a', 1, 0.3, true);
      return {hood:[1.4, 0.3, 0], rear:[0.85, -1.87], seat:0.12, nohood:1};
    },
    function(b, c1, c2, dk){ // 12 the Smash Truck (Smash Mode): a purple and green monster truck, high on big wheels
      var P = '#7b2ff7', P2 = '#5a1fc0', G = '#3ddc4a';
      b.box(1.0, 0.16, 3.3, 0, 0.95, 0, dk); b.add('cyl6', 0.075, 1.96, 0.075, 0, 0.78, 1.0, '#8d9399', 0, 0, PI/2); b.add('cyl6', 0.075, 1.96, 0.075, 0, 0.78, -1.05, '#8d9399', 0, 0, PI/2);
      [[-1, 1.0], [1, 1.0], [-1, -1.05], [1, -1.05]].forEach(function(q){ b.add('cyl6', 0.085, 0.45, 0.085, q[0]*0.62, 0.98, q[1], G, 0, 0, q[0]*0.8); b.box(0.78, 0.1, 1.5, q[0]*1.27, 1.68, q[1], P2); });
      b.box(1.72, 0.85, 3.3, 0, 1.525, -0.03, P); b.box(1.76, 0.1, 3.34, 0, 1.2, -0.03, P2); b.box(1.36, 0.2, 0.95, 0, 1.98, 1.12, P); b.box(0.56, 0.24, 0.62, 0, 2.14, 1.08, c1);
      b.box(1.24, 0.42, 0.05, 0, 1.58, 1.63, dk); b.box(2.0, 0.22, 0.24, 0, 1.2, 1.78, '#c9ccd2'); b.box(1.9, 0.2, 0.2, 0, 1.2, -1.8, '#c9ccd2');
      [-1, 1].forEach(function(s){ b.box(0.1, 0.07, 3.0, s*0.84, 1.96, -0.05, G); for(var i = 0; i < 6; i++) b.add('cone', 0.2, 0.34, 0.03, s*0.875, 1.76, 1.3 - i*0.52, G, PI, 0, 0);
        b.add('cyl6', 0.07, 1.12, 0.07, s*0.69, 2.44, -0.9, dk, 0.2, 0, 0); b.cyl(0.11, 0.8, s*0.62, 2.3, -1.3, '#c9ccd2', 0, 0, 0, 'cyl6'); b.box(0.07, 0.5, 0.42, s*0.7, 2.18, -1.6, c2);
        b.sph(0.15, s*0.6, 1.6, 1.64, '#ffe08a', 1, 0.5, true); b.sph(0.11, s*0.64, 1.55, -1.69, '#ff4a3a', 1, 0.5, true); });
      b.box(1.4, 0.12, 0.12, 0, 3.0, -1.0, dk); for(var i = 0; i < 4; i++) b.sph(0.14, -0.42 + i*0.28, 3.14, -0.96, i % 2 ? '#d8ff6a' : '#c58aff', 1, 0.6, true);
      b.box(1.66, 0.07, 0.5, 0, 2.42, -1.62, c1); b.box(0.9, 1.0, 0.2, 0, 1.7, -0.72, dk); b.box(1.72, 0.07, 0.1, 0, 1.96, -1.66, G); for(i = 0; i < 4; i++) b.add('cone', 0.2, 0.34, 0.03, -0.63 + i*0.42, 1.76, -1.69, G, PI, PI/2, 0);
      return {hood:[2.26, 1.08, 0], hs:0.55, rear:[1.5, -1.7], seat:0.75, wr:0.78, wmax:0.66, fy:1.5, big:1};
    }
  ];

  // ---- wheels, built to match the eight wheel pictures in the garage. The axle runs along x; sg is the outer side.
  // One wheel, built around its own centre with the outside face on +x, so it can spin on its axle.
  function wheelGeo(b, w, r){
    var GREY = '#b9bec6', W = w.w, sg = 1, x = 0, z = 0, xo = W/2, i, a, k = w.k;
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
    } else if(k === 'mesh'){                  // moon buggy wire-mesh wheel
      disc(r*0.88, W, '#8d9399'); ring(r*0.84, W*0.5, '#c9ccd2');
      for(i = 0; i < 10; i++){ a = i/10*PI*2; b.add('box', W*1.04, r*0.06, r*0.12, x, Math.cos(a)*r*0.96, z + Math.sin(a)*r*0.96, '#5a626c', a, 0, 0); }
      for(i = 0; i < 6; i++) spoke(i/6*PI*2, 0, r*0.8, r*0.06, '#5a626c', 0.03);
      disc(r*0.36, W + 0.06, '#b9bec6'); cap(r*0.14);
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
  // Returns {front:[left, right], rear, r, rr, glow:[...]}; FK.spinWheels moves them.
  var glowMat = null, haloMat = null, haloGeo = null, poolGeo = null, poolMat = null;
  function wheelSet(parent, w, info){
    if(info.wr){ var wk = info.wr/w.r, w2 = {}; for(var wn in w) w2[wn] = w[wn]; w2.r = info.wr; w2.w = Math.min(w.w*wk, info.wmax || 9); w = w2; }   // the Smash Truck: any wheel set, monster-truck size
    var rs = info.rs || 1, r = w.r, rr = w.r*rs, X = 0.98 + w.w/2, glow = w.k === 'glow', mat, out = {front:[], rear:null, r:r, rr:rr, glow:null, a:0, ar:0};
    if(glow){ mat = glowMat || (glowMat = new T.MeshBasicMaterial({vertexColors:true})); }
    var fb = new FK.Batch(); wheelGeo(fb, w, r); var fg = fb.geometry();
    [-1, 1].forEach(function(sg){ var m = new T.Mesh(fg, mat || FK.vcMat()); m.rotation.order = 'YXZ'; m.position.set(sg*X, r, 1.0); m.userData.side = sg; if(sg < 0) m.rotation.y = PI; parent.add(m); out.front.push(m); });
    var bb = new FK.Batch();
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
  FK.spinWheels = function(m, dist, steer, t){
    var w = m && m.wheels; if(!w) return;
    w.a = (w.a + dist/w.r) % (PI*2); w.ar = (w.ar + dist/w.rr) % (PI*2);
    for(var i = 0; i < 2; i++){ var f = w.front[i], sg = f.userData.side; f.rotation.y = (sg < 0 ? PI : 0) + (steer || 0); f.rotation.x = sg < 0 ? -w.a : w.a; }
    w.rear.rotation.x = w.ar;
    if(w.glow && t != null){ var p = FK.reduced ? 0.5 : 0.42 + Math.sin(t*5)*0.14; for(i = 0; i < w.glow.length; i++) w.glow[i].material.opacity = w.glow[i] === w.pool ? p*1.1 : p; }
  };

  // ---- hats (1-8), built to match the hat pictures: y is the top of the head, r the head radius
  function hat(b, id, y, r, z){
    z = z || 0; var i, a;
    if(id === 1){ b.sph(r*1.16, 0, y - r*0.92, z, '#f4f4f4', 1, 1); b.add('box', r*0.3, 0.06, r*2.2, 0, y + r*0.2, z, '#d11f3a', 0.05, 0, 0); b.box(r*1.5, r*0.5, 0.2, 0, y - r*0.85, z + r*1.02, '#22262c'); }   // racing helmet
    else if(id === 2){ b.add('dome', r*1.06, r*0.95, r*1.06, 0, y - r*0.55, z, '#f4f4f4'); b.box(r*1.3, 0.08, r*0.9, 0, y - r*0.5, z + r*1.2, '#e9edf2'); }   // ball cap
    else if(id === 3){ b.add('tor', r*1.1, r*1.1, r*0.9, 0, y - r*1.75, z, '#ff7a1a', PI/2, 0, 0); b.add('tor', r*1.3, r*1.3, r*0.22, 0, y - r*0.9, z, '#cfe6ff', 0, 0, 0); b.add('tor', r*1.3, r*1.3, r*0.22, 0, y - r*0.9, z, '#cfe6ff', 0, PI/2, 0); }   // space bubble: a collar and two clear hoops
    else if(id === 4){ b.add('sph', r*1.9, r*0.3, r*1.2, 0, y - r*0.3, z, '#22262c'); b.add('sph', r*1.0, r*0.8, r*0.9, 0, y - r*0.05, z, '#22262c'); b.cyl(r*1.02, 0.14, 0, y - r*0.42, z, '#d11f3a'); b.sph(r*0.24, 0, y + r*0.05, z + r*0.84, '#f4f4f4', 1, 0.4, true); }   // pirate hat
    else if(id === 5){ b.cyl(r*1.7, 0.1, 0, y - r*0.4, z, '#6a3fb8'); b.cone(r*1.0, r*2.2, 0, y + r*0.7, z, '#7a4fc8'); b.cyl(r*1.02, 0.12, 0, y - r*0.3, z, '#f2c400'); for(i = 0; i < 5; i++){ a = i*2.2; b.sph(r*0.14, Math.sin(a)*r*(0.75 - i*0.11), y - r*0.05 + i*r*0.36, z + Math.cos(a)*r*(0.75 - i*0.11), '#ffe24a', 1, 1, true); } }   // wizard hat
    else if(id === 6){ b.add('dome', r*1.14, r*1.14, r*1.14, 0, y - r*0.6, z, '#3fae3a'); for(i = 0; i < 4; i++) b.add('cone', r*0.2, r*0.5, r*0.2, 0, y + r*0.55 - i*r*0.16, z + r*0.5 - i*r*0.5, '#f2a41e', -0.4 - i*0.4, 0, 0); for(i = -2; i <= 2; i++) b.cone(r*0.1, r*0.3, i*r*0.3, y - r*0.72, z + r*1.0, '#ffffff', PI); b.sph(r*0.2, -r*0.5, y - r*0.05, z + r*0.85, '#ffffff', 1, 0.6, true); b.sph(r*0.2, r*0.5, y - r*0.05, z + r*0.85, '#ffffff', 1, 0.6, true); b.sph(r*0.1, -r*0.5, y - r*0.05, z + r*0.98, '#22262c', 1, 0.6, true); b.sph(r*0.1, r*0.5, y - r*0.05, z + r*0.98, '#22262c', 1, 0.6, true); }   // dinosaur hood
    else if(id === 7){ b.cyl(r*0.9, r*0.5, 0, y - r*0.1, z, '#ffd23a'); for(i = 0; i < 5; i++){ a = i*PI*2/5; b.cone(r*0.2, r*0.5, Math.sin(a)*r*0.8, y + r*0.38, z + Math.cos(a)*r*0.8, '#ffd23a'); b.sph(r*0.12, Math.sin(a)*r*0.9, y - r*0.1, z + Math.cos(a)*r*0.9, i % 2 ? '#2a8ae8' : '#e8243a', 1, 1, true); } b.cyl(r*0.7, r*0.3, 0, y + r*0.1, z, '#c8102e'); }   // crown
    else if(id === 8){ b.add('dome', r*1.08, r*0.8, r*1.08, 0, y - r*0.5, z, '#8e5bd6'); b.cyl(r*1.1, 0.1, 0, y - r*0.46, z, '#5dff3b'); [-1, 1].forEach(function(s){ b.add('cyl6', 0.04, r*1.1, 0.04, s*r*0.5, y + r*0.7, z, '#b9bec6', 0, 0, -s*0.3); b.sph(r*0.26, s*r*0.68, y + r*1.3, z, '#5dff3b', 1, 1, true); b.sph(r*0.1, s*r*0.68, y + r*1.3, z + r*0.22, '#22262c', 1, 0.6, true); }); }   // alien antennae
  }
  // glasses (1-3) on a face: y is the eye line, zf the front of the face
  function specs(b, id, y, zf, c){
    if(!id) return;
    [-1, 1].forEach(function(gs){ var gx = gs*0.18;
      if(id === 2){ b.box(0.27, 0.16, 0.05, gx, y, zf, '#16181c'); }
      else if(id === 3){ b.add('box', 0.2, 0.2, 0.05, gx, y, zf, '#ffd23a', 0, 0, PI/4); b.box(0.24, 0.07, 0.055, gx, y, zf + 0.005, '#ffd23a'); b.box(0.1, 0.1, 0.06, gx, y, zf + 0.01, '#3a2a12'); }
      else { b.box(0.25, 0.035, 0.04, gx, y + 0.085, zf, c || '#22262c'); b.box(0.25, 0.035, 0.04, gx, y - 0.085, zf, c || '#22262c'); b.box(0.035, 0.17, 0.04, gx - 0.107, y, zf - 0.005, c || '#22262c'); b.box(0.035, 0.17, 0.04, gx + 0.107, y, zf - 0.005, c || '#22262c'); }
      b.box(0.03, 0.03, 0.3, gs*0.39, y + 0.04, zf - 0.14, id === 3 ? '#ffd23a' : '#22262c'); });
    b.box(0.12, 0.035, 0.04, 0, y + 0.03, zf, id === 3 ? '#ffd23a' : '#22262c');
  }

  // The Mack family and Uncle Courtnee, sitting in the kart: built to match the turnaround sheets.
  // cheer: leave the steering arms off (the kart on the results screen gets two separate arms that can wave)
  function person(b, R, suit, trim, hatId, cheer, gl){
    var sk = R.skin, y0 = 0.55, sm = R.small ? 0.1 : 0, CT = !!R.robe, dark = shade(suit, 0.6), i;
    b.cyl(0.36, 0.72 - sm, 0, y0 + 0.4 - sm/2, 0, CT ? '#1b1d22' : suit);
    if(CT){   // a brown hooded robe worn open over a black racing suit, gold edging, the hood down on his back
      b.box(0.3, 0.76, 0.52, -0.27, y0 + 0.4, 0.02, suit); b.box(0.3, 0.76, 0.52, 0.27, y0 + 0.4, 0.02, suit); b.box(0.8, 0.76, 0.2, 0, y0 + 0.4, -0.27, suit);
      b.box(0.05, 0.72, 0.06, -0.125, y0 + 0.4, 0.3, trim); b.box(0.05, 0.72, 0.06, 0.125, y0 + 0.4, 0.3, trim);
      b.box(0.94, 0.16, 0.52, 0, y0 + 0.76, 0, suit); b.add('sph', 0.36, 0.26, 0.3, 0, y0 + 0.92, -0.34, dark); b.box(0.5, 0.1, 0.12, 0, y0 + 0.86, 0.14, dark);
      b.box(0.16, 0.1, 0.06, 0, y0 + 0.76, 0.3, trim); b.cyl(0.38, 0.08, 0, y0 + 0.14, 0, '#3a2a1e'); b.box(0.12, 0.1, 0.05, 0, y0 + 0.14, 0.37, trim);
    } else {
      b.box(0.2, 0.6 - sm, 0.06, 0, y0 + 0.42 - sm/2, 0.35, trim);
      b.box(0.07, 0.6 - sm, 0.34, -0.36, y0 + 0.42 - sm/2, 0, trim); b.box(0.07, 0.6 - sm, 0.34, 0.36, y0 + 0.42 - sm/2, 0, trim);
      b.box(0.86, 0.14, 0.4, 0, y0 + 0.76 - sm, 0, R.id === 'rick' ? '#3a3f48' : dark); b.box(0.3, 0.15, 0.42, -0.3, y0 + 0.765 - sm, 0, trim); b.box(0.3, 0.15, 0.42, 0.3, y0 + 0.765 - sm, 0, trim);
      b.cyl(0.375, 0.08, 0, y0 + 0.14, 0, '#2a2c30'); b.box(0.12, 0.1, 0.05, 0, y0 + 0.14, 0.37, '#c9ccd2');
      b.cyl(0.24, 0.12, 0, y0 + 0.85 - sm, 0, R.id === 'felix' ? '#ff7a1a' : dark);
      if(R.id === 'felix') b.add('box', 0.3, 0.2, 0.08, 0, y0 + 0.74 - sm, 0.3, '#ff7a1a', 0, 0, PI/4);   // the orange neck scarf
    }
    if(!cheer){
      b.add('box', 0.18, 0.18, 0.75, -0.42, y0 + 0.5 - sm, 0.32, suit, 0.35, 0.25, 0); b.add('box', 0.18, 0.18, 0.75, 0.42, y0 + 0.5 - sm, 0.32, suit, 0.35, -0.25, 0);
      b.add('box', 0.2, 0.2, 0.1, -0.33, y0 + 0.41 - sm, 0.56, CT ? trim : '#2a2c30', 0.35, 0.25, 0); b.add('box', 0.2, 0.2, 0.1, 0.33, y0 + 0.41 - sm, 0.56, CT ? trim : '#2a2c30', 0.35, -0.25, 0);
      b.sph(0.13, -0.3, y0 + 0.38 - sm, 0.66, CT ? sk : '#3a3f48', 1, 1, true); b.sph(0.13, 0.3, y0 + 0.38 - sm, 0.66, CT ? sk : '#3a3f48', 1, 1, true);
    }
    var hy = y0 + 1.28 - sm, hr = 0.5, H = R.hair, H2 = shade(H, 1.18), st = R.style;
    b.sph(hr, 0, hy, 0, sk, 1, 1); b.sph(0.1, -hr, hy - 0.03, 0, sk, 1, 1, true); b.sph(0.1, hr, hy - 0.03, 0, sk, 1, 1, true);
    b.sph(0.085, -0.17, hy + 0.04, 0.44, '#ffffff', 1, 0.5, true); b.sph(0.085, 0.17, hy + 0.04, 0.44, '#ffffff', 1, 0.5, true);
    b.sph(0.05, -0.17, hy + 0.04, 0.48, '#3a2a1a', 1, 0.6, true); b.sph(0.05, 0.17, hy + 0.04, 0.48, '#3a2a1a', 1, 0.6, true);
    b.sph(0.06, 0, hy - 0.07, 0.49, shade(sk, 0.93), 1, 1, true);
    if(!R.beard && !R.goatee){ b.box(0.24, 0.05, 0.05, 0, hy - 0.21, 0.455, '#a8443a'); b.box(0.05, 0.05, 0.05, -0.13, hy - 0.185, 0.445, '#a8443a'); b.box(0.05, 0.05, 0.05, 0.13, hy - 0.185, 0.445, '#a8443a'); }
    var cap = hatId === 1 || hatId === 2 || hatId === 6;   // these hats cover the top of the hair
    if(st === 'bowl'){   // Felix: a straight sandy fringe and hair over the ears
      if(!cap){ b.add('dome', hr*1.1, hr*1.06, hr*1.12, 0, hy + 0.1, -0.04, H, -0.24, 0, 0); b.add('sph', 0.36, 0.09, 0.08, 0, hy + 0.27, 0.43, H2); }
      b.sph(0.2, -0.45, hy + 0.06, -0.06, H, 0.8, 1.3, true); b.sph(0.2, 0.45, hy + 0.06, -0.06, H, 0.8, 1.3, true); b.add('sph', 0.44, 0.3, 0.2, 0, hy - 0.02, -0.4, H);
    } else if(st === 'shaggy'){   // Oliver: thick wavy hair, swept to one side, down past the ears
      if(!cap){ b.add('dome', hr*1.12, hr*1.1, hr*1.14, 0, hy + 0.02, -0.03, H, -0.16, 0, 0); b.add('sph', 0.34, 0.16, 0.2, -0.14, hy + 0.36, 0.36, H2, 0, 0, 0.3); b.sph(0.2, 0.3, hy + 0.38, 0.28, H, 0.8, 1, true); }
      for(i = 0; i < 5; i++){ var a = (70 + i*27)*PI/180; [-1, 1].forEach(function(s){ b.sph(0.21, s*Math.sin(a)*0.52, hy + 0.08, Math.cos(a)*0.52 - 0.02, i % 2 ? H2 : H, 1, 1, true); b.sph(0.19, s*Math.sin(a)*0.55, hy - 0.2, Math.cos(a)*0.55 - 0.02, i % 2 ? H : H2, 1, 1, true); }); }
      b.sph(0.22, 0, hy - 0.2, -0.56, H, 1, 1, true);
    } else if(st === 'curly'){   // Eli: short sides and a pile of dark curls on top
      b.add('dome', hr*1.03, hr*0.9, hr*1.04, 0, hy + 0.06, -0.04, H, -0.3, 0, 0);
      if(!cap) for(i = 0; i < 11; i++){ var ca = i*2.4, cr = i < 4 ? 0.12 : 0.3; b.sph(0.19, Math.sin(ca)*cr, hy + 0.46 - (i % 3)*0.05, Math.cos(ca)*cr + 0.06, i % 2 ? H2 : H, 1, 1, true); }
      if(!cap){ b.sph(0.17, -0.2, hy + 0.4, 0.34, H, 1, 1, true); b.sph(0.17, 0.12, hy + 0.42, 0.38, H2, 1, 1, true); }
    } else if(st === 'wavy' || st === 'long'){   // Karah (wavy) and Laurel (straighter): long brown hair over the shoulders
      if(!cap) b.add('dome', hr*1.08, hr*1.05, hr*1.1, 0, hy + 0.02, -0.04, H, -0.2, 0, 0);
      b.box(0.92, 1.0, 0.3, 0, hy - 0.42, -0.38, H);
      if(st === 'wavy'){ for(i = 0; i < 4; i++){ [-1, 1].forEach(function(s){ b.sph(0.22, s*(0.5 + (i % 2)*0.06), hy + 0.1 - i*0.27, -0.06 + (i % 2)*0.08, i % 2 ? H2 : H, 1, 1, true); }); } b.sph(0.2, -0.3, hy - 0.86, -0.36, H2, 1, 1, true); b.sph(0.2, 0.3, hy - 0.86, -0.36, H2, 1, 1, true); }
      else { b.box(0.2, 0.9, 0.5, -0.47, hy - 0.36, -0.1, H); b.box(0.2, 0.9, 0.5, 0.47, hy - 0.36, -0.1, H); if(!cap) b.add('box', 0.5, 0.1, 0.3, -0.18, hy + 0.4, 0.28, H2, 0, 0, 0.35); }
    } else if(st === 'crop'){   // Rick: short dark grey hair
      b.add('dome', hr*1.03, hr*0.95, hr*1.04, 0, hy + 0.08, -0.04, H, -0.3, 0, 0);
    } else if(st === 'buzz'){   // Uncle Courtnee: shaved sides with a short darker strip over the top
      b.add('dome', hr*1.025, hr*0.94, hr*1.03, 0, hy + 0.1, -0.05, R.fuzz || '#8a7868', -0.5, 0, 0);
      b.add('dome', hr*0.5, hr*1.08, hr*1.0, 0, hy + 0.1, -0.04, H, -0.42, 0, 0);
    }
    if(R.beard){ b.add('sphLo', 0.4, 0.27, 0.22, 0, hy - 0.3, 0.3, R.beard, 0, 0, 0); b.box(0.12, 0.3, 0.3, -0.42, hy - 0.12, 0.12, R.beard); b.box(0.12, 0.3, 0.3, 0.42, hy - 0.12, 0.12, R.beard); b.box(0.22, 0.06, 0.05, 0, hy - 0.22, 0.5, '#f4f4f4'); }   // a short grey beard with a big smile
    if(R.goatee){ b.add('sphLo', 0.3, 0.2, 0.16, 0, hy - 0.33, 0.3, R.fuzz || H, 0, 0, 0); b.add('sphLo', 0.09, 0.13, 0.08, 0, hy - 0.41, 0.4, H, 0, 0, 0); b.box(0.22, 0.06, 0.05, 0, hy - 0.2, 0.47, '#f4f4f4'); }
    if(CT){ b.add('tor', 0.055, 0.055, 0.055, hr + 0.06, hy - 0.14, 0, '#16181c', 0, PI/2, 0); }   // the ear ring
    specs(b, gl, hy + 0.04, 0.5);
    if(hatId) hat(b, hatId, hy + hr, hr, 0);
    return [hy + hr, hr];
  }
  function eyes(b, x, y, z, r, c){ b.sph(r, -x, y, z, '#ffffff', 1, 0.6, true); b.sph(r, x, y, z, '#ffffff', 1, 0.6, true); b.sph(r*0.5, -x, y, z + r*0.5, c || '#2a1a12', 1, 0.6, true); b.sph(r*0.5, x, y, z + r*0.5, c || '#2a1a12', 1, 0.6, true); }
  function arms(b, x, y, c, r){ b.add('box', r || 0.18, r || 0.18, 0.75, -x, y, 0.3, c, 0.35, 0.25, 0); b.add('box', r || 0.18, r || 0.18, 0.75, x, y, 0.3, c, 0.35, -0.25, 0); }
  // the eight oddballs: (batch, racer, outfit colour, trim, wearing a hat?) -> [top of the head, head radius, eye line, face front]
  var WEIRD = {
    burrito:function(b, R, suit, trim, h){   // a plump burrito with a monocle, a curly moustache and a cape
      b.cyl(0.56, 1.3, 0, 1.35, 0, '#e8c88a'); b.sph(0.56, 0, 0.75, 0, '#e8c88a', 0.7, 1); b.cyl(0.58, 0.14, 0, 1.0, 0, '#d9b070');
      if(!h){ b.sph(0.5, 0, 2.02, 0, '#3f9a3a', 0.45, 1); b.sph(0.2, -0.22, 2.16, 0.1, '#c8281e', 1, 1, true); b.sph(0.2, 0.2, 2.18, -0.1, '#f2c84a', 1, 1, true); b.sph(0.17, 0.02, 2.22, 0.24, '#8a5a2c', 1, 1, true); b.sph(0.16, 0.3, 2.14, 0.22, '#3f9a3a', 1, 1, true); }
      eyes(b, 0.2, 1.68, 0.5, 0.11); b.add('tor', 0.15, 0.15, 0.1, 0.2, 1.68, 0.56, '#e8b020', 0, 0, 0); b.box(0.2, 0.05, 0.04, -0.2, 1.84, 0.54, '#3a2a1a', 0, 0, -0.3); b.box(0.2, 0.05, 0.04, 0.2, 1.84, 0.54, '#3a2a1a', 0, 0, 0.3);
      b.sph(0.1, 0, 1.52, 0.57, '#d9a868', 1, 1, true); [-1, 1].forEach(function(s){ b.add('box', 0.26, 0.07, 0.05, s*0.16, 1.42, 0.56, '#3a2a1a', 0, 0, s*0.35); b.sph(0.06, s*0.3, 1.5, 0.55, '#3a2a1a', 1, 1, true); });
      b.box(0.24, 0.05, 0.04, 0, 1.3, 0.54, '#a8443a');
      b.box(1.3, 1.3, 0.08, 0, 1.2, -0.5, suit); b.box(1.3, 0.3, 0.3, 0, 1.92, -0.36, suit); b.sph(0.1, 0, 1.9, 0.5, trim, 1, 1, true);
      arms(b, 0.6, 1.1, '#e8c88a', 0.16);
      return [2.2, 0.5, 1.68, 0.58];
    },
    turtle:function(b, R, suit, trim, h){   // a turtle with racing goggles and a rocket strapped to his shell
      b.sph(0.5, 0, 1.0, 0, '#e8d28a', 1.1, 0.8); b.add('sph', 0.62, 0.66, 0.4, 0, 1.05, -0.3, '#7a5230'); b.add('tor', 0.56, 0.6, 0.4, 0, 1.05, -0.26, '#5a3a1e', 0, 0, 0);
      b.sph(0.46, 0, 1.86, 0.04, suit, 0.92, 1); eyes(b, 0.2, 1.92, 0.4, 0.13); b.sph(0.3, 0, 1.72, 0.26, shade(suit, 1.2), 0.6, 0.8); b.box(0.3, 0.05, 0.04, 0, 1.68, 0.5, '#2a5a1e');
      if(!h){ b.add('tor', 0.44, 0.44, 0.24, 0, 2.1, 0.06, '#8a5a2c', PI/2 - 0.3, 0, 0); b.sph(0.15, -0.18, 2.2, 0.36, '#5dd6ff', 1, 0.5, true); b.sph(0.15, 0.18, 2.2, 0.36, '#5dd6ff', 1, 0.5, true); }
      b.cyl(0.2, 0.9, 0, 1.3, -0.74, trim); b.cone(0.2, 0.36, 0, 1.94, -0.74, '#f4f4f4'); b.cyl(0.14, 0.14, 0, 0.8, -0.74, '#3a3f4a'); b.box(0.1, 0.4, 0.3, -0.26, 0.98, -0.78, trim); b.box(0.1, 0.4, 0.3, 0.26, 0.98, -0.78, trim);
      arms(b, 0.52, 1.05, suit, 0.18);
      return [2.3, 0.46, 1.92, 0.5];
    },
    yeti:function(b, R, suit, trim, h){   // a big fluffy yeti in headphones with a gold chain
      b.sph(0.68, 0, 1.05, 0, suit, 1.1, 0.9); for(var i = 0; i < 8; i++){ var a = i*PI/4; b.sph(0.3, Math.sin(a)*0.56, 1.0 + (i % 2)*0.3, Math.cos(a)*0.46, i % 2 ? '#ffffff' : suit, 1, 1, true); }
      b.sph(0.54, 0, 2.02, 0, suit, 1, 1); b.add('sph', 0.4, 0.36, 0.24, 0, 1.98, 0.36, '#8fc4f2'); eyes(b, 0.16, 2.08, 0.54, 0.09); b.box(0.34, 0.14, 0.05, 0, 1.84, 0.58, '#3a4a8a'); b.box(0.08, 0.08, 0.05, -0.1, 1.9, 0.6, '#ffffff'); b.box(0.08, 0.08, 0.05, 0.1, 1.9, 0.6, '#ffffff');
      if(!h){ b.add('tor', 0.58, 0.58, 0.28, 0, 2.06, 0, '#2a2c30', 0, 0, 0); b.sph(0.2, 0, 2.6, 0, suit, 1, 1, true); }
      b.add('cyl', 0.26, 0.2, 0.26, -0.6, 2.02, 0, trim, 0, 0, PI/2); b.add('cyl', 0.26, 0.2, 0.26, 0.6, 2.02, 0, trim, 0, 0, PI/2);
      b.add('tor', 0.4, 0.4, 0.2, 0, 1.46, 0.3, '#e8b020', PI/2 - 0.6, 0, 0); b.cyl(0.16, 0.06, 0, 1.2, 0.62, '#ffd23a', PI/2);
      arms(b, 0.74, 1.15, suit, 0.26);
      return [2.56, 0.5, 2.08, 0.6];
    },
    sprinkles:function(b, R, suit, trim, h){   // a pink frosted donut drill sergeant
      b.add('tor', 0.56, 0.56, 1.0, 0, 1.45, 0, '#e2a85a', 0, 0, 0); b.add('tor', 0.56, 0.56, 0.84, 0, 1.45, 0.1, suit, 0, 0, 0);
      var SP = ['#ffffff', '#ffd23a', '#3aa0ff', '#5dff3b', '#d11f3a']; for(var i = 0; i < 12; i++){ var a = i/12*PI*2; b.add('box', 0.16, 0.05, 0.05, Math.sin(a)*(0.5 + (i % 3)*0.08), 1.45 + Math.cos(a)*(0.5 + (i % 3)*0.08), 0.31, SP[i % 5], 0, 0, a*2.3); }
      eyes(b, 0.3, 1.74, 0.3, 0.1); b.add('box', 0.26, 0.06, 0.05, -0.3, 1.88, 0.36, '#3a2a1a', 0, 0, -0.4); b.add('box', 0.26, 0.06, 0.05, 0.3, 1.88, 0.36, '#3a2a1a', 0, 0, 0.4); b.box(0.24, 0.05, 0.05, 0, 1.04, 0.33, '#8a2a4a');
      if(!h){ b.cyl(0.86, 0.07, 0, 2.2, 0, trim); b.cyl(0.46, 0.4, 0, 2.4, 0, trim); b.cyl(0.47, 0.08, 0, 2.26, 0, '#3a2a1a'); b.sph(0.1, 0, 2.4, 0.46, '#ffd23a', 1, 0.4, true); }
      b.sph(0.08, 0.2, 1.0, 0.36, '#c9ccd2', 1, 1, true); b.cyl(0.34, 0.5, 0, 0.8, 0, '#e2a85a');
      arms(b, 0.6, 1.1, '#e2a85a', 0.15);
      return [2.2, 0.46, 1.74, 0.42];
    },
    moo:function(b, R, suit, trim, h){   // a black and white cow in a space suit
      b.cyl(0.42, 0.8, 0, 1.0, 0, suit); b.sph(0.42, 0, 1.38, 0, suit, 0.6, 1); b.cyl(0.43, 0.1, 0, 0.72, 0, trim); b.sph(0.13, 0.14, 1.12, 0.4, trim, 1, 0.4, true); b.add('tor', 0.16, 0.16, 0.05, 0.14, 1.12, 0.42, '#ffd23a', PI/2.4, 0, 0.3); b.box(0.3, 0.5, 0.26, 0, 1.1, -0.5, '#c9ccd2');
      b.sph(0.46, 0, 1.92, 0.02, '#ffffff', 0.95, 0.95); b.add('sphLo', 0.26, 0.3, 0.24, -0.26, 2.1, 0.12, '#22262c', 0, 0, 0); b.add('sphLo', 0.2, 0.2, 0.2, 0.3, 1.9, -0.2, '#22262c', 0, 0, 0);
      b.add('sph', 0.3, 0.2, 0.22, 0, 1.76, 0.34, '#ffb0c0'); b.sph(0.04, -0.1, 1.78, 0.54, '#8a4a5a', 1, 1, true); b.sph(0.04, 0.1, 1.78, 0.54, '#8a4a5a', 1, 1, true); eyes(b, 0.2, 2.0, 0.38, 0.09);
      b.add('sphLo', 0.2, 0.1, 0.1, -0.52, 2.06, 0, '#ffffff', 0, 0, 0.3); b.add('sphLo', 0.2, 0.1, 0.1, 0.52, 2.06, 0, '#ffffff', 0, 0, -0.3);
      if(!h){ b.cone(0.07, 0.24, -0.26, 2.42, 0, '#e8dcc0'); b.cone(0.07, 0.24, 0.26, 2.42, 0, '#e8dcc0'); b.add('tor', 0.5, 0.5, 0.5, 0, 1.46, 0, '#ff7a1a', PI/2, 0, 0); b.add('tor', 0.64, 0.64, 0.12, 0, 1.96, 0, '#cfe6ff', 0, 0, 0); b.add('tor', 0.64, 0.64, 0.12, 0, 1.96, 0, '#cfe6ff', 0, PI/2, 0); }
      arms(b, 0.48, 1.1, suit, 0.2);
      return [2.36, 0.46, 2.0, 0.46];
    },
    lizard:function(b, R, suit, trim, h){   // a small orange lizard in a huge floppy wizard hat
      b.cyl(0.34, 0.7, 0, 0.95, 0, suit); for(var i = 0; i < 5; i++) b.sph(0.06, Math.sin(i*1.9)*0.33, 0.8 + i*0.12, Math.cos(i*1.9)*0.33, trim, 1, 1, true);
      b.add('sph', 0.42, 0.36, 0.46, 0, 1.66, 0.06, '#f28a2a'); b.add('sph', 0.3, 0.2, 0.3, 0, 1.56, 0.34, '#f8b060'); eyes(b, 0.22, 1.8, 0.3, 0.13, '#2a5a1e'); b.box(0.3, 0.05, 0.04, 0, 1.5, 0.6, '#8a3a1a');
      for(i = 0; i < 4; i++) b.sph(0.05, (i % 2 ? 0.3 : -0.3), 1.6 - (i > 1 ? 0.14 : 0), 0.2, '#f2c400', 1, 1, true);
      if(!h){ b.cyl(1.0, 0.08, 0, 2.02, 0, '#6a3fb8'); b.add('cone', 0.6, 1.0, 0.6, 0, 2.5, -0.04, '#7a4fc8', -0.15, 0, 0); b.add('cone', 0.34, 0.9, 0.34, 0, 3.1, -0.4, '#7a4fc8', -1.0, 0, 0); b.cyl(0.62, 0.1, 0, 2.08, 0, '#f2c400'); for(i = 0; i < 5; i++){ var a = i*1.7; b.sph(0.09, Math.sin(a)*(0.5 - i*0.07), 2.2 + i*0.16, Math.cos(a)*(0.5 - i*0.07), '#ffe24a', 1, 1, true); } }
      b.add('cyl6', 0.03, 0.8, 0.03, 0.62, 1.5, 0.4, '#8a5a2c', 0.2, 0, -0.3); b.sph(0.12, 0.74, 1.9, 0.48, '#ffe24a', 1, 1, true);
      arms(b, 0.38, 1.0, '#f28a2a', 0.14);
      return [2.06, 0.44, 1.8, 0.48];
    },
    toaster:function(b, R, suit, trim, h){   // a robot toaster with a screen face, popping toast when he is happy
      b.box(1.0, 1.1, 0.8, 0, 1.3, 0, suit); b.box(1.06, 0.12, 0.86, 0, 0.78, 0, '#5a626c'); b.box(1.04, 0.1, 0.84, 0, 1.84, 0, '#8d96a4');
      b.box(0.74, 0.56, 0.05, 0, 1.36, 0.41, '#16202c'); b.box(0.12, 0.16, 0.04, -0.18, 1.44, 0.44, trim); b.box(0.12, 0.16, 0.04, 0.18, 1.44, 0.44, trim); b.box(0.3, 0.05, 0.04, 0, 1.22, 0.44, trim); b.box(0.05, 0.08, 0.04, -0.16, 1.25, 0.44, trim); b.box(0.05, 0.08, 0.04, 0.16, 1.25, 0.44, trim);
      if(!h){ b.box(0.56, 0.5, 0.12, 0, 2.06, 0.14, '#d9a45a'); b.box(0.56, 0.5, 0.12, 0, 2.0, -0.16, '#c98a4b'); b.box(0.46, 0.38, 0.03, 0, 2.06, 0.21, '#f2d28a'); }
      b.box(0.08, 0.3, 0.08, 0.56, 1.3, 0.1, '#5a626c'); b.sph(0.1, 0.6, 1.5, 0.1, '#d11f3a', 1, 1, true); b.cyl(0.02, 0.4, -0.4, 2.1, -0.3, '#8d96a4', 0, 0, 0, 'cyl6'); b.sph(0.07, -0.4, 2.32, -0.3, '#d11f3a', 1, 1, true);
      arms(b, 0.6, 1.2, '#8d96a4', 0.14);
      return [2.0, 0.5, 1.44, 0.46];
    },
    blorp:function(b, R, suit, trim, h){   // a wobbly green jelly alien with two eyes on stalks
      b.sph(0.62, 0, 0.95, 0, suit, 0.8, 0.95); b.sph(0.5, 0, 1.5, 0, suit, 0.95, 0.95); b.sph(0.2, -0.46, 0.9, 0.2, shade(suit, 1.15), 1, 1, true); b.sph(0.2, 0.5, 1.0, -0.1, shade(suit, 1.15), 1, 1, true); b.sph(0.14, 0.2, 1.74, 0.3, '#d8ffb0', 0.6, 0.5, true);
      b.add('sph', 0.26, 0.17, 0.08, 0, 1.4, 0.46, '#2a6a1a'); b.add('sph', 0.14, 0.07, 0.06, 0, 1.34, 0.5, '#ff7ab8');
      if(!h){ [-1, 1].forEach(function(s){ b.add('cyl6', 0.07, 0.5, 0.07, s*0.24, 2.06, 0.04, trim, 0, 0, -s*0.25); b.sph(0.2, s*0.32, 2.4, 0.06, '#ffffff', 1, 1, true); b.sph(0.1, s*0.32, 2.4, 0.22, '#22262c', 1, 0.6, true); }); }
      else eyes(b, 0.18, 1.66, 0.42, 0.11);
      arms(b, 0.5, 1.05, suit, 0.16);
      return [1.98, 0.48, 1.66, 0.5];
    }
  };

  // ---- the family as shared Blender models
  var FAMILY = FK.FAMILY = ['felix', 'oliver', 'eli', 'karah', 'laurel', 'rick', 'courtnee'], MM = window.MackModels, gearGeo = {};
  FK.noPeople = /[?&]nopeople/.test(location.search);   // testing: use the code-built figures
  FK.peopleReady = MM && MM.preload && !FK.noPeople ? MM.preload(FAMILY, {base:'../../models/', v:1}).then(function(){ return true; }, function(){ return false; }) : Promise.resolve(false);
  // run fn once the models are in (or after a few seconds without them: the stand-in figures still work)
  FK.whenPeople = function(fn){ var done = false, go = function(){ if(!done){ done = true; fn(); } }; Promise.all([FK.peopleReady, FK.modelsReady || true]).then(go, go); setTimeout(go, 6000); };
  // hat and glasses for one person: one small shared mesh that rides on the Head bone
  function headGear(R, I, hatId, gl){
    if(!hatId && !gl) return null;
    var key = R.id + '|' + hatId + '|' + (gl || 0), geo = gearGeo[key];
    if(!geo){
      var b = new FK.Batch(), u = I.headRadius/0.5, m = new T.Matrix4();   // the hats were made for a head 0.5 across: u brings them to this head
      if(hatId){ b.xf = m.makeScale(u*1.16, u*1.16, u*1.16); hat(b, hatId, 0.5, 0.5, 0); }
      if(gl){ b.xf = new T.Matrix4().makeScale(u*0.94, u*0.94, u).setPosition(0, I.eyeY - I.headCenterY, I.faceZ - u*0.5 + u*0.05); specs(b, gl, 0, 0.5); }
      b.xf = null; geo = gearGeo[key] = b.geometry(); geo.userData.shared = true;
    }
    var mesh = new T.Mesh(geo, FK.vcMat()); mesh.position.set(0, I.headCenterY - I.headJointY, 0); return mesh;
  }
  function modelPerson(R, suit, hatId, gl){
    if(!MM || FK.noPeople || !MM.ready || !MM.ready(R.id)) return null;
    var p = null; try { p = MM.make(R.id, {clip:'Drive'}); } catch(e){ p = null; }
    if(!p || !p.info || !p.info.driveGrip) return null;
    var I = p.info, CT = !!R.robe, S = (1.35 + 0.33*I.height)/I.driveHeadY, g = new T.Group(), dk = '#2a2c30';
    // the racing suit: one colour head to toe, trim on the belt and scarf, dark gloves and boots (Uncle Courtnee: his robe over black)
    p.setColors({Shirt:suit, Sleeve:suit, Pants:CT ? '#1b1d22' : suit, Leg:CT ? '#1b1d22' : suit, Shoes:dk, Belt:R.trim, Accent:R.trim, Hand:CT ? null : '#3a3f48'});
    p.pose('Drive', 0);
    // sit so the hands meet the steering wheel (it is at y 1.24, z 0.97 from the seat)
    p.root.scale.setScalar(S); p.root.position.set(0, 1.26 - I.driveGrip[1]*S, 0.93 - I.driveGrip[2]*S); g.add(p.root);
    var gear = headGear(R, I, hatId, gl); if(gear) p.attach('Head', gear);
    p.mesh.geometry.userData.shared = true;
    var headTop = p.root.position.y + (I.driveHeadY + I.headRadius)*S;
    return {group:g, person:p, top:[headTop, I.headRadius*S], S:S};
  }
  // the winner waves both arms on the results screen (the rest of the body keeps the driving pose)
  var waveE = new T.Euler();
  function waveArms(p, t, a0, wave, sp, calm, kind){
    [['UpperArm.L', 'LowerArm.L', 1, 0], ['UpperArm.R', 'LowerArm.R', -1, PI*(kind === 1 ? 1 : 0.5)]].forEach(function(a){
      var up = p.bones[a[0]], lo = p.bones[a[1]], sd = a[2], k = 0.5 + 0.5*Math.sin(t*(calm ? 3 : sp) + a[3]);
      if(!up || !lo) return;
      up.quaternion.setFromEuler(waveE.set(-0.25, 0, sd*(1.5 + a0*0.6 + k*wave*(calm ? 0.6 : 1)*1.3)));
      lo.quaternion.setFromEuler(waveE.set(-0.1, 0, sd*(0.25 + k*0.5)));
    });
  }
  // a see-through copy for the time trial ghost
  FK.ghostRacer = function(m, gm){
    if(!m.person){ m.racer.material = gm; return; }
    var mat = m.person.mesh.material; mat.transparent = true; mat.opacity = gm.opacity; mat.depthWrite = false;
    m.racer.traverse(function(o){ if(o.isMesh && !o.isSkinnedMesh) o.material = gm; });
  };
  // ---- the Blender-made bodies. Where the sticker goes, how high the seat is and so on: the same numbers the
  // code-built bodies above return, so wheels, racer, hat and stickers sit exactly where they always did.
  var INFO = [
    {hood:[0.79, 1.05, 0], rear:[0.62, -1.52]}, {hood:[1.26, 0.85, 0], rear:[0.75, -1.37], lift:0.18, rs:1.15}, {hood:[0.8, 0.85, 0.14], rear:[0.55, -1.86]},
    {hood:[1.08, 0.95, 0], rear:[0.7, -1.76], seat:0.05}, {hood:[0.85, 0.95, 0], rear:[0.72, -1.95], nohood:1}, {hood:[1.36, 1.0, 0], rear:[0.8, -1.47], seat:0.05, nohood:1},
    {hood:[1.5, 0.9, 0], rear:[0.7, -1.52], nohood:1}, {hood:[1.2, 1.0, 0], rear:[0.8, -1.67], seat:0.08, nohood:1}, {hood:[1.02, 0.95, 0.3], rear:[0.9, -1.36]},
    {hood:[1.47, 0.75, 0], rear:[0.9, -1.42], seat:0.12}, {hood:[1.0, 1.0, 0.25], rear:[0.9, -1.5], seat:0.12, nohood:1}, {hood:[1.4, 0.3, 0], rear:[0.85, -1.87], seat:0.12, nohood:1},
    // 12, the Smash Truck: hs = the hood sticker's size (it lies on the scoop), wr = every wheel set is made this big (radius, metres) and at most wmax wide, fy = how high the boost flame sits
    {hood:[2.26, 1.08, 0], hs:0.55, rear:[1.5, -1.7], seat:0.75, wr:0.78, wmax:0.66, fy:1.5, big:1}
  ];
  var kartGeos = {}, kartMaterial = null;
  // one geometry per (kart, colours), shared by every kart that looks the same and kept for the whole visit
  function kartGeo(ki, c1, c2, dk, pat){
    var key = ki + c1 + c2 + (pat === 1 ? 's' : ''), g = kartGeos[key]; if(g) return g;
    var m = FK.MODELS['kart' + ki], parts = [m.lit, m.glow].filter(Boolean), n = 0, ni = 0;
    parts.forEach(function(p){ n += p.n; ni += p.idx.length; });
    var pos = new Float32Array(n*3), nor = new Float32Array(n*3), col = new Float32Array(n*3), uv = new Float32Array(n*2), idx = new Uint16Array(ni), o = 0, oi = 0;
    var slot = {PAINT:c1, PAINT2:c2, DARK:dk, STRIPE:pat === 1 ? '#f4f4f4' : c1};
    parts.forEach(function(p){
      pos.set(p.pos, o*3); nor.set(p.nor, o*3); col.set(p.col, o*3); if(p.uv) uv.set(p.uv, o*2);
      var swap = p.names.map(function(nm){ return slot[nm] ? FK.linCol(slot[nm]) : null; });
      for(var i = 0; i < p.n; i++){ var sw = swap[p.pal[i]]; if(sw){ col[(o + i)*3] = sw[0]; col[(o + i)*3 + 1] = sw[1]; col[(o + i)*3 + 2] = sw[2]; } }
      for(i = 0; i < p.idx.length; i++) idx[oi + i] = p.idx[i] + o;
      o += p.n; oi += p.idx.length;
    });
    g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(idx, 1)); g.userData.shared = true;
    // for the painted patterns: where on the picture each corner lies (metres, laid flat from above, the side or the
    // front, whichever the surface faces most) and whether it is a painted part (PAINT, STRIPE) at all
    var kp = new Float32Array(n*3); o = 0;
    parts.forEach(function(p){
      var on = p.names.map(function(nm){ return nm === 'PAINT' || nm === 'STRIPE' ? 1 : 0; });
      for(var i = 0; i < p.n; i++){
        var j = (o + i)*3, ax = Math.abs(nor[j]), ay = Math.abs(nor[j + 1]), az = Math.abs(nor[j + 2]);
        if(ay >= ax && ay >= az){ kp[j] = pos[j]; kp[j + 1] = pos[j + 2]; } else if(ax >= az){ kp[j] = pos[j + 2]; kp[j + 1] = pos[j + 1]; } else { kp[j] = pos[j]; kp[j + 1] = pos[j + 1]; }
        kp[j + 2] = on[p.pal[i]];
      }
      o += p.n;
    });
    g.setAttribute('kpat', new T.BufferAttribute(kp, 3));
    return (kartGeos[key] = g);
  }
  // a painted pattern (tex/kart-paint-<n>.webp, garage patterns 3 and up) on the painted parts of the body. A pattern
  // that is only light and dark is tinted with the kart's paint colour; one with colours of its own (wood, cardboard,
  // the starry night) is mixed with it, and the kart's second colour and trim stay as they are.
  var patMats = {};
  function kartPatMat(pi){
    if(patMats[pi]) return patMats[pi];
    var K = FK.PAINTPAT[pi], pt = FK.tex('tex/kart-paint-' + pi + '.webp'), det = FK.HAVE['tex/kart-detail'] ? FK.tex('tex/kart-detail.webp', false) : null;
    var m = new T.MeshLambertMaterial({vertexColors:true, map:det}), un = {patMap:{value:pt}, patK:{value:new T.Vector3(K[0], K[1], 1/K[2])}};
    m.onBeforeCompile = function(sh){
      sh.uniforms.patMap = un.patMap; sh.uniforms.patK = un.patK;
      sh.vertexShader = 'attribute vec3 kpat;\nvarying vec3 vKpat;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vKpat = kpat;');
      sh.fragmentShader = 'uniform sampler2D patMap;\nuniform vec3 patK;\nvarying vec3 vKpat;\n' + sh.fragmentShader.replace('#include <color_fragment>',
        '  vec3 kpc = texture2D(patMap, vKpat.xy*patK.z).rgb;\n  diffuseColor.rgb *= mix(vColor.rgb, mix(vColor.rgb*min(dot(kpc, vec3(0.3, 0.59, 0.11))*patK.y, 1.6), kpc, patK.x), step(0.5, vKpat.z));');
    };
    m.customProgramCacheKey = function(){ return 'fk-kartpat'; };
    return (patMats[pi] = m);
  }
  // the paint (vertex colours) times the little detail pictures: carbon, brushed metal, grille, number plate...
  function kartMat(){
    if(kartMaterial) return kartMaterial;
    if(!(FK.HAVE && FK.HAVE['tex/kart-detail'])) return (kartMaterial = FK.vcMat());
    var t = FK.tex('tex/kart-detail.webp', false); t.anisotropy = 4;
    return (kartMaterial = new T.MeshLambertMaterial({vertexColors:true, map:t}));
  }
  // fetch the picture before the first kart is shown - but not before the page has finished loading its scripts,
  // because opened from the disk the picture comes from tex/pack2.js, which is further down the page
  if(FK.modelsReady) FK.modelsReady.then(function(){ if(!FK.kartsOK) return; if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kartMat); else kartMat(); });

  FK.freeKart = function(m){   // tidy up a kart that is taken off the screen (shared geometry stays)
    m.group.traverse(function(o){ if(o.geometry && o.geometry.type === 'BufferGeometry' && !o.geometry.userData.shared) o.geometry.dispose(); });
    if(m.person) m.person.dispose();
  };

  var shadowGeo = null, shadowMat = null, stickerMats = {}, bubbleGeo = null;
  // a full kart with its racer. prof: {racer, suit, hat, kart, wheels, paint, pattern, sticker, trail}
  var armA = new T.Vector3(), armB = new T.Vector3(), armS = new T.Vector3(), armUp = new T.Vector3(0, 1, 0), armQ = new T.Quaternion(), armM = new T.Matrix4();
  // lo: use the lighter far-away copy of the racer model (computer karts in a race)
  FK.makeKart = function(prof){
    var R = FK.racer(prof.racer), g = new T.Group(), tilt = new T.Group(), b = new FK.Batch();
    var c1 = prof.paint || R.paint, pat = prof.pattern || 0, c2 = pat === 2 ? '#f4f4f4' : shade(c1, 0.62), dk = '#2a2c30';
    var ki = prof.kart == null ? R.kart : prof.kart, info, body;
    if(!BODY[ki]) ki = 0;
    if(FK.kartsOK && FK.MODELS['kart' + ki]){   // the Blender-made body (models/karts.glb), tinted with this racer's paint
      info = INFO[ki]; body = new T.Mesh(kartGeo(ki, c1, c2, dk, pat), pat >= 3 && pat - 3 < FK.PAINTPAT.length && FK.HAVE && FK.HAVE['tex/kart-paint-' + (pat - 3)] ? kartPatMat(pat - 3) : kartMat());
    } else {                                    // the code-built body, when the model file could not be read
      info = BODY[ki](b, c1, c2, dk);
      if(pat === 1 && !info.nohood){ b.add('box', 0.3, 0.04, 1.1, 0, info.hood[0] + 0.01, info.hood[1], '#f4f4f4', -(info.hood[2] || 0), 0, 0); }
      b.add('cyl6', 0.04, 0.6, 0.04, 0, 1.0 + (info.seat || 0), 0.5, dk, 0.9, 0, 0); b.add('tor', 0.26, 0.26, 0.2, 0, 1.22 + (info.seat || 0), 0.72, dk, -0.65, 0, 0);
      body = b.mesh();
    }
    var lift = info.lift || 0; tilt.add(body);
    var wset = wheelSet(tilt, FK.WHEELS[prof.wheels || 0] || FK.WHEELS[0], info);
    var rb = new FK.Batch(), hatId = prof.hat == null ? (R.hat || 0) : prof.hat, top, suitC = prof.suit || R.suit, racer, mp = null;
    if(WEIRD[R.id]){ top = WEIRD[R.id](rb, R, suitC, R.trim, hatId); if(hatId) hat(rb, hatId, top[0], top[1], 0); specs(rb, prof.glasses, top[2], top[3]); }
    else if((mp = modelPerson(R, suitC, hatId, prof.glasses))) top = mp.top;
    else top = person(rb, R, suitC, R.trim, hatId, prof.cheer, prof.glasses);
    racer = mp ? mp.group : rb.mesh(); racer.position.set(0, (info.seat || 0) - 0.02, -0.25); tilt.add(racer);
    // the winner's kart on the results screen: people get two arms that wave, hinged at the shoulder
    var arms = null;
    if(prof.cheer && !WEIRD[R.id] && !mp){
      arms = [-1, 1].map(function(sd){ var ab = new FK.Batch(); ab.box(0.18, 0.62, 0.18, 0, 0.31, 0, suitC); ab.box(0.2, 0.1, 0.2, 0, 0.56, 0, R.robe ? R.trim : '#2a2c30'); ab.sph(0.13, 0, 0.72, 0, R.robe ? R.skin : '#3a3f48', 1, 1, true); var m = ab.mesh(); m.position.set(sd*0.45, 0.55 + 0.7 - (R.small ? 0.1 : 0), 0); m.rotation.z = -sd*0.5; m.userData.side = sd; racer.add(m); return m; });
    }
    // sticker: flat on the hood and upright on the back
    // stickers 1-8 are their own pictures; 9-24 are the 16 decals of tex/kart-decals.webp (4 x 4), when that sheet exists
    // 25 is the Smash sticker (tex/sticker-smash.webp), a Smash Mode part
    var nSt = FK.STICKERS.length, decal = prof.sticker >= nSt && prof.sticker < nSt + 16 && FK.HAVE && FK.HAVE['tex/kart-decals'], smSt = prof.sticker === FK.SMASH.sticker && FK.HAVE && FK.HAVE['tex/sticker-smash'];
    if(prof.sticker && FK.HAVE && (decal || smSt || FK.HAVE['sprites/sticker-' + prof.sticker])){
      var sm = stickerMats[prof.sticker];
      if(!sm){
        var stx;
        if(decal){ var di = prof.sticker - nSt; stx = FK.tex('tex/kart-decals.webp', false).clone(); stx.repeat.set(0.25, 0.25); stx.offset.set((di % 4)*0.25, 0.75 - Math.floor(di/4)*0.25); }
        else stx = FK.tex(smSt ? 'tex/sticker-smash.webp' : 'sprites/sticker-' + prof.sticker + '.webp', false);
        sm = stickerMats[prof.sticker] = new T.MeshBasicMaterial({map:stx, transparent:true, alphaTest:0.3, side:T.DoubleSide});
        // a decal is its own window onto the shared sheet: it can only be sent to the graphics card once the sheet has loaded
        if(decal){ sm.visible = false; (function(tx, mat){ FK.tex('tex/kart-decals.webp', false, function(){ tx.needsUpdate = true; mat.visible = true; }); })(stx, sm); }
      }
      if(!info.nohood){ var s1 = new T.Mesh(new T.PlaneGeometry(info.hs || 0.75, info.hs || 0.75), sm); s1.rotation.x = -PI/2 + (info.hood[2] ? -info.hood[2] : 0); s1.rotation.z = PI; s1.position.set(0, info.hood[0] + 0.03, info.hood[1]); tilt.add(s1); }
      var s2 = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), sm); s2.rotation.y = PI; s2.position.set(0, info.rear[0] + 0.1, info.rear[1] - 0.03); tilt.add(s2);
    }
    tilt.position.y = lift; g.add(tilt);
    if(!shadowGeo){ shadowGeo = new T.CircleGeometry(1.5, 14); shadowMat = new T.MeshBasicMaterial({color:'#000000', transparent:true, opacity:0.28, depthWrite:false}); }
    var sh = new T.Mesh(shadowGeo, shadowMat); sh.rotation.x = -PI/2; sh.position.y = 0.09; sh.scale.set(info.big ? 1.3 : 1, info.big ? 1.5 : 1.25, 1); g.add(sh);
    // drift sparks and boost flame share one small unlit mesh each
    var fb = new FK.Batch(); fb.box(0.3, 0.3, 0.5, -1.1, 0.25, -1.3, '#ffffff').box(0.3, 0.3, 0.5, 1.1, 0.25, -1.3, '#ffffff');
    var sparks = fb.mesh(new T.MeshBasicMaterial({color:'#5dd6ff'})); sparks.visible = false; g.add(sparks);
    var fl = new FK.Batch(); fl.add('cone', 0.42, 1.8, 0.42, 0, 0.7, -2.5, '#ffffff', -PI/2, 0, 0);
    var flame = fl.mesh(new T.MeshBasicMaterial({color:prof.trail || '#ffd23a', transparent:true, opacity:0.85})); flame.visible = false; if(info.fy) flame.position.y = info.fy - 0.7; g.add(flame);
    return {group:g, tilt:tilt, body:body, racer:racer, shadow:sh, sparks:sparks, flame:flame, top:Math.max(top[0] + (hatId ? 0.5 : 0.2), 2.33) + lift + (info.seat || 0), info:info, arms:arms, wheels:wset, lift:lift, racerY:(info.seat || 0) - 0.02, person:mp ? mp.person : null, cheer:!!prof.cheer};
  };
  FK.bubbleMesh = function(){
    if(!bubbleGeo) bubbleGeo = new T.SphereGeometry(2.1, 12, 8);
    return new T.Mesh(bubbleGeo, new T.MeshBasicMaterial({color:'#9fe8ff', transparent:true, opacity:0.32, depthWrite:false}));
  };
  FK.balloons = function(color){
    var b = new FK.Batch(), g = new T.Group(), out = [];
    for(var i = 0; i < 3; i++){ var bb = new FK.Batch(); bb.sph(0.5, 0, 0, 0, color, 1.2, 1); bb.cyl(0.02, 1.3, 0, -1.2, 0, '#ffffff', 0, 0, 0, 'cyl6'); var m = bb.mesh(); m.position.set((i - 1)*0.75, 3.6 + (i % 2)*0.35, -1.1); g.add(m); out.push(m); }
    g.userData.list = out; return g;
  };
  // ---- victory dances for the kart on the results screen. m: a model from makeKart, t: seconds, calm: reduced motion
  FK.dance = function(m, kind, t, calm){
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
    FK.spinWheels(m, calm ? 0 : dtt*(kind === 3 ? 9 : kind === 4 ? 6.5 : kind === 0 ? 3 : 0), calm ? 0 : kind === 2 ? s(t*7)*0.3 : kind === 4 ? 0.33 : 0, t);
    if(m.arms) m.arms.forEach(function(arm){ var sd = arm.userData.side, ph = sd > 0 ? 0 : PI*(kind === 1 ? 1 : 0.5); arm.rotation.z = -sd*(a0 + (0.5 + 0.5*s(t*(calm ? 3 : sp) + ph))*wave*(calm ? 0.6 : 1)); });
    if(m.person && m.cheer) waveArms(m.person, t, a0, wave, sp, calm, kind);
  };
  FK.PCOL = ['#ff5a3a', '#3b9bff', '#ffd23a', '#b05cff'];
})();
