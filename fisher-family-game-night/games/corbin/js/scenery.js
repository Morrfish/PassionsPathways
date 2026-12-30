// Corbin's Kart Clash - sky, ground, lights and the scenery of each track and arena.
'use strict';
(function(){
  var PI = Math.PI;
  // ---- props (b is a Batch, g a Batch drawn unlit so it glows)
  var S = KC.stamp;   // each prop first tries its smooth Blender model, and falls back to the shapes below
  var P = KC.props = {
    tree:function(b, x, z, s, y){ if(S(b, 'tree', null, x, y || 0, z, x*1.3, s)) return; y = y || 0; b.cyl(0.35*s, 2.4*s, x, y + 1.2*s, z, '#7a5230', 0, 0, 0, 'cyl6'); b.sph(1.9*s, x, y + 3.4*s, z, '#3f9a3a', 0.9, 1, 1); b.sph(1.3*s, x + 0.9*s, y + 4.3*s, z + 0.3*s, '#56b548', 0.9, 1, 1); },
    autumn:function(b, x, z, s){ if(S(b, 'tree', AUT, x, 0, z, x*1.3, s*1.04)) return; b.cyl(0.35*s, 2.6*s, x, 1.3*s, z, '#4a3524', 0, 0, 0, 'cyl6'); b.sph(1.9*s, x, 3.6*s, z, '#c4571e', 0.9, 1, 1); b.sph(1.2*s, x - 0.9*s, 4.4*s, z, '#e07a22', 0.9, 1, 1); },
    pine:function(b, x, z, s, snow, y){ if(S(b, 'pine', {top:snow ? '#f4f8ff' : '#3f9a4a'}, x, y || 0, z, x, s)) return; y = y || 0; b.cyl(0.3*s, 1.2*s, x, y + 0.6*s, z, '#6b4a2c', 0, 0, 0, 'cyl6'); b.cone(1.9*s, 2.6*s, x, y + 2.2*s, z, '#2f7d3a'); b.cone(1.4*s, 2.2*s, x, y + 3.7*s, z, '#368a42'); b.cone(0.9*s, 1.8*s, x, y + 5*s, z, snow ? '#f4f8ff' : '#3f9a4a'); },
    bush:function(b, x, z, s, c){ if(S(b, 'bush', {c:c || '#3f9a3a'}, x, 0, z, x*2, s)) return; b.sph(1.1*s, x, 0.7*s, z, c || '#3f9a3a', 0.8, 1, 1); },
    rock:function(b, x, z, s, c, y){ if(S(b, 'rock', {c:c || '#8d9096'}, x, (y || 0) + 0.5*s, z, x, 1.4*s, 0.9*s, 1.1*s)) return; b.add('sphLo', 1.4*s, 0.9*s, 1.1*s, x, (y || 0) + 0.5*s, z, c || '#8d9096', 0, x, 0); },
    corn:function(b, x, z, s){ if(S(b, 'corn', null, x, 0, z, x*3.7, 1, s, 1)) return; b.box(0.9, 2.8*s, 0.9, x, 1.4*s, z, '#5f9a2c', x); b.box(0.5, 0.9, 0.5, x + 0.3, 2.3*s, z, '#f2c41e', z); },
    hay:function(b, x, z, ry){ if(S(b, 'hay', null, x, 0, z, ry || 0)) return; b.box(2.4, 1.4, 1.5, x, 0.7, z, '#e2b53a', ry || 0); },
    house:function(b, x, z, ry, wall, roof){
      if(S(b, 'house', {wall:wall || '#b8bcc2', roof:roof || '#c8102e'}, x, 0, z, ry)) return;
      b.box(18, 7, 12, x, 3.5, z, wall || '#b8bcc2', ry); b.add('box', 13.5, 0.6, 13, x - Math.cos(ry)*4.6, 9, z + Math.sin(ry)*4.6, roof || '#c8102e', 0, ry, 0.62); b.add('box', 13.5, 0.6, 13, x + Math.cos(ry)*4.6, 9, z - Math.sin(ry)*4.6, roof || '#c8102e', 0, ry, -0.62);
      b.box(1.8, 3.2, 0.3, x + Math.sin(ry)*6.1, 1.6, z + Math.cos(ry)*6.1, '#c8102e', ry);
      for(var i = -1; i <= 1; i += 2) b.box(2.4, 2, 0.3, x + Math.sin(ry)*6.1 + Math.cos(ry)*5*i, 4, z + Math.cos(ry)*6.1 - Math.sin(ry)*5*i, '#ffe9a0', ry);
    },
    barn:function(b, x, z, ry){ KC.sign('quilt', x + Math.sin(ry)*9.32, 8.2, z + Math.cos(ry)*9.32, ry, 3.9, 3.9, 0, 0, 1, 1); KC.sign('quilt', x - Math.sin(ry)*9.32, 8.2, z - Math.cos(ry)*9.32, ry + PI, 3.9, 3.9, 0, 0, 1, 1);   // a barn quilt on both gable ends
      if(S(b, 'barn', null, x, 0, z, ry)) return; b.box(14, 8, 18, x, 4, z, '#b3261e', ry); b.add('box', 9.5, 0.6, 19, x - Math.cos(ry)*3.6, 10.2, z + Math.sin(ry)*3.6, '#3a3f4a', 0, ry, 0.7); b.add('box', 9.5, 0.6, 19, x + Math.cos(ry)*3.6, 10.2, z - Math.sin(ry)*3.6, '#3a3f4a', 0, ry, -0.7); b.box(5, 5.5, 0.4, x + Math.sin(ry)*9.1, 2.75, z + Math.cos(ry)*9.1, '#f4f1e8', ry); },
    silo:function(b, x, z){ if(S(b, 'silo', null, x, 0, z)) return; b.cyl(3.2, 13, x, 6.5, z, '#aeb3b8'); b.add('dome', 3.2, 2.6, 3.2, x, 13, z, '#8d9399'); b.cyl(3.3, 0.8, x, 11.6, z, '#c8102e'); },
    lamp:function(b, g, x, z, y){ if(S(b, 'lamp', null, x, y || 0, z) && S(g, 'lampglow', null, x, y || 0, z)) return; y = y || 0; b.cyl(0.14, 4.4, x, y + 2.2, z, '#22262c', 0, 0, 0, 'cyl6'); g.sph(0.5, x, y + 4.7, z, '#ffe08a', 1, 1, 1); },
    lantern:function(b, g, x, z){ if(S(b, 'lantern', null, x, 0, z) && S(g, 'lanternglow', null, x, 0, z)) return; b.cyl(0.16, 3, x, 1.5, z, '#4a3524', 0, 0, 0, 'cyl6'); g.box(0.7, 0.9, 0.7, x, 3.3, z, '#ffc24a'); b.box(0.9, 0.2, 0.9, x, 3.85, z, '#2a2420'); },
    pumpkin:function(b, x, z, s){ if(S(b, 'pumpkin', null, x, 0, z, x*2.3, s)) return; b.sph(0.9*s, x, 0.65*s, z, '#f07a1a', 0.75, 1, 1); b.cyl(0.12*s, 0.4*s, x, 1.3*s, z, '#4a7a2a', 0, 0, 0, 'cyl6'); },
    snowman:function(b, x, z, s, y){ if(S(b, 'snowman', null, x, y || 0, z, 0, s)) return; y = y || 0; b.sph(1.2*s, x, y + 1*s, z, '#ffffff', 1, 1, 1); b.sph(0.85*s, x, y + 2.5*s, z, '#ffffff', 1, 1, 1); b.sph(0.6*s, x, y + 3.6*s, z, '#ffffff', 1, 1, 1); b.cone(0.14*s, 0.7*s, x, y + 3.6*s, z + 0.8*s, '#ff7a1a', PI/2); b.cyl(0.62*s, 0.5*s, x, y + 4.2*s, z, '#d11f3a'); b.cyl(0.9*s, 0.25*s, x, y + 3.05*s, z, '#d11f3a'); },
    lolly:function(b, x, z, s, c){ if(S(b, 'lolly', {c:c}, x, 0, z, x, s)) return; b.cyl(0.18*s, 4*s, x, 2*s, z, '#ffffff', 0, 0, 0, 'cyl6'); b.add('cyl', 1.6*s, 0.5*s, 1.6*s, x, 4.8*s, z, c, PI/2, x, 0); b.add('cyl', 0.9*s, 0.56*s, 0.9*s, x, 4.8*s, z, '#ffffff', PI/2, x, 0); },
    gumdrop:function(b, x, z, s, c){ if(S(b, 'gumdrop', {c:c}, x, 0, z, 0, s)) return; b.add('dome', 1.6*s, 2*s, 1.6*s, x, 0, z, c); },
    mesa:function(b, x, z, r, h, top){ if(S(b, 'mesa', {top:top || '#ff8fc2'}, x, 0, z, x, r, h, r)) return; b.cyl(r, h, x, h/2, z, '#c98f5a'); b.cyl(r*1.02, h*0.22, x, h*0.5, z, '#8a4f2a'); b.cyl(r*1.06, 0.9, x, h + 0.2, z, top || '#ff8fc2'); },
    block:function(b, x, z, w, h, d, c, ry, y){ var MB = S(b, 'brick', {c:c}, x, y || 0, z, ry || 0, w, h, d); if(!MB) b.box(w, h, d, x, (y || 0) + h/2, z, c, ry || 0); var nx = Math.max(1, Math.round(w/1.6)), nz = Math.max(1, Math.round(d/1.6)); if(nx*nz <= 8) for(var i = 0; i < nx; i++) for(var j = 0; j < nz; j++){ var ox = (i - (nx - 1)/2)*w/nx, oz = (j - (nz - 1)/2)*d/nz, r = ry || 0; if(!S(b, 'stud', {c:c}, x + ox*Math.cos(r) + oz*Math.sin(r), (y || 0) + h, z - ox*Math.sin(r) + oz*Math.cos(r))) b.cyl(0.42, 0.3, x + ox*Math.cos(r) + oz*Math.sin(r), (y || 0) + h + 0.15, z - ox*Math.sin(r) + oz*Math.cos(r), c); } },
    book:function(b, x, z, ry, c, y){ if(S(b, 'book', {c:c}, x, y || 0, z, ry)) return; b.box(9, 1.3, 6.4, x, (y || 0) + 0.65, z, c, ry); b.box(8.6, 0.9, 6.5, x + 0.3, (y || 0) + 0.65, z, '#f4efe0', ry); },
    planet:function(b, x, y, z, r, c, ring){ if(S(b, 'planet', {c:c}, x, y, z, 0, r)){ if(ring) S(b, 'pring', {ring:ring}, x, y, z, 0, r, r, r, PI/2.3 - PI/2, 0.3); return; } b.sph(r, x, y, z, c, 1, 1); if(ring) b.add('tor', r*1.7, r*1.7, r*0.5, x, y, z, ring, PI/2.3, 0, 0.3); },
    building:function(b, x, z, ry, w, h, d, c, awn, sign){ if(sign != null && w === 12.5){ var sx = Math.sin(ry), sz = Math.cos(ry); if(KC.sign('signs', x + sx*(d/2 + 0.32), 5.55, z + sz*(d/2 + 0.32), ry, 10.4, 1.3, 0, 1 - (sign % 4 + 1)/4, 1, 1 - (sign % 4)/4)) b.box(10.8, 1.6, 0.3, x + sx*(d/2 + 0.14), 5.55, z + sz*(d/2 + 0.14), '#2c2f36', ry); } if(w === 12.5 && d === 11 && S(b, 'shop' + h, {wall:c, wall2:shadeHex(c, 0.68)}, x, 0, z, ry)){ if(awn) S(b, 'awning', {awn:awn}, x, 0, z, ry); return; } b.box(w, h, d, x, h/2, z, c, ry); b.box(w + 0.6, 0.7, d + 0.6, x, h + 0.35, z, '#d8d2c4', ry); var fx = Math.sin(ry), fz = Math.cos(ry); if(awn) b.add('box', w*0.8, 0.25, 2.2, x + fx*(d/2 + 0.9), 3.3, z + fz*(d/2 + 0.9), awn, 0.35, ry, 0); for(var i = -1; i <= 1; i++) b.box(w*0.18, 1.8, 0.3, x + fx*(d/2 + 0.05) + fz*i*w*0.28, h - 2.2, z + fz*(d/2 + 0.05) - fx*i*w*0.28, '#2c3a4a', ry); },
    tower:function(b, x, z){ if(S(b, 'tower', null, x, 0, z)) return; b.cyl(5.5, 7, x, 17, z, '#b8bec4'); b.cone(6.4, 4.5, x, 22.7, z, '#c8102e'); b.add('dome', 5.5, 3, 5.5, x, 13.5, z, '#9aa0a6', PI, 0, 0); for(var i = 0; i < 4; i++){ var a = i*PI/2 + PI/4; b.add('cyl6', 0.4, 14, 0.4, x + Math.cos(a)*5.4, 6.8, z + Math.sin(a)*5.4, '#8d9399', 0, 0, 0); } b.cyl(0.9, 13, x, 6.5, z, '#8d9399', 0, 0, 0, 'cyl6'); b.cyl(6.2, 0.3, x, 14, z, '#8d9399'); },
    goal:function(b, x, z, ry){ if(S(b, 'goal', null, x, 0, z, ry)) return; b.cyl(0.25, 4, x, 2, z, '#f2c400', 0, 0, 0, 'cyl6'); b.box(6, 0.4, 0.4, x, 4, z, '#f2c400', ry); b.cyl(0.2, 5, x + Math.cos(ry)*3, 6.5, z - Math.sin(ry)*3, '#f2c400', 0, 0, 0, 'cyl6'); b.cyl(0.2, 5, x - Math.cos(ry)*3, 6.5, z + Math.sin(ry)*3, '#f2c400', 0, 0, 0, 'cyl6'); },
    fence:function(b, x0, z0, x1, z1, c){ var L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0); b.box(0.25, 0.4, L, (x0 + x1)/2, 1.3, (z0 + z1)/2, c || '#9a6a3a', ry); b.box(0.25, 0.4, L, (x0 + x1)/2, 0.6, (z0 + z1)/2, c || '#9a6a3a', ry); var np = Math.max(1, Math.round(L/5)); for(var i = 0; i <= np; i++){ var fx = x0 + (x1 - x0)*i/np, fz = z0 + (z1 - z0)*i/np; if(!S(b, 'fpost', {c:c || '#9a6a3a'}, fx, 0, fz, ry)) b.box(0.45, 1.9, 0.45, fx, 0.95, fz, c || '#9a6a3a', ry); } }
  };

  var SKIN = ['#f2c29b', '#e8b890', '#c68a5c', '#8d5a3c'];
  var AUT = {t:'#4a3524', a:'#c4571e', b:'#e07a22'};
  function shadeHex(hex, k){ var c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
  // scatter props where the road is not
  function scatter(tr, rnd, count, minD, maxD, R, fn, keep){
    var tries = 0, made = 0;
    while(made < count && tries++ < count*30){
      var x = (rnd()*2 - 1)*R, z = (rnd()*2 - 1)*R + (tr.cz || 0), d = tr.distTo(x, z);
      if(d < minD || d > maxD) continue;
      if(keep && !keep(x, z)) continue;
      fn(x, z, rnd); made++;
    }
  }
  function trackSide(tr, f, lat){ var o = tr.at(f*tr.L, lat, 0); return o; }

  // the painted crowd: one strip of cheering fans standing on a tier of seats, facing the middle
  function crowd(x, h, z, ca, sa, a, w, u){ var ht = Math.min(4.4, w/3.01); return KC.sign('crowd', x + ca*0.6, h + 0.75 + ht/2, z + sa*0.6, -a - PI/2, w, ht, u, 0, u + w/(ht*3.01), 1); }
  // the family's boards on posts beside the road, turned a little to face the drivers coming up to them
  function boards(tr, def, b){
    if(!tr.S || !KC.pic('boards') || def.ground === 'none') return;
    var n = Math.max(5, Math.min(10, Math.round(tr.L/120))), made = 0, i, sh = def.shoulder || 0;
    for(i = 0; i < n*2 && made < 8; i++){
      var f = ((i + 0.37)/n*0.5 + 0.045) % 1, sd = i % 2 ? 1 : -1, o = tr.at(f*tr.L, sd*(tr.hw + sh + 5), 0), x = o.p.x, z = o.p.z, y = Math.max(0, o.p.y);
      if(tr.S[o.i].tun || o.p.y > 5 || o.p.y < -0.5 || tr.distTo(x, z) < tr.hw + sh + 3.5) continue;
      if(def.id === 'stadium' && (x*x/(104*104) + z*z/(64*64) > 1)) continue;
      if(def.id === 'town' && ((f > 0 && f < 0.215) || (f > 0.61 && f < 0.795))) continue;
      if(def.id === 'quarry' && Math.hypot(x + 5, z - 5) < 60) continue;
      var nx = -o.t.x*0.86 - sd*o.n.x*0.5, nz = -o.t.z*0.86 - sd*o.n.z*0.5, ry = Math.atan2(nx, nz), k = made % 8, c = k % 4, r = k >> 2, l = Math.hypot(nx, nz); nx /= l; nz /= l;
      KC.sign('boards', x + nx*0.14, y + 4.1, z + nz*0.14, ry, 5.8, 3.62, c/4, 1 - (r + 1)/2, (c + 1)/4, 1 - r/2);
      b.box(6, 3.82, 0.22, x, y + 4.1, z, '#3a3f4a', ry); b.add('cyl6', 0.16, y + 2.4, 0.16, x + nz*2.2, (y + 2.4)/2, z - nx*2.2, '#8d9399', 0, 0, 0); b.add('cyl6', 0.16, y + 2.4, 0.16, x - nz*2.2, (y + 2.4)/2, z + nx*2.2, '#8d9399', 0, 0, 0);
      made++;
    }
  }

  var SCEN = {
    backyard:function(tr, b, g, rnd){
      P.house(b, 6, 2, 0.2);
      if(!S(b, 'garage', null, -12, 0, 4, 0.2)){ b.box(8, 4.6, 9, -12, 2.3, 4, '#aeb3b8', 0.2); b.box(5.4, 3, 0.3, -11, 1.6, 8.6, '#f4f4f4', 0.2); }   // garage
      if(!S(b, 'deck', null, 22, 0, -4, 0.2)){ b.box(9, 0.8, 7, 22, 0.4, -4, '#b98350', 0.2); b.cyl(0.12, 3, 22, 2.2, -4, '#888', 0, 0, 0, 'cyl6'); b.cone(2.6, 1, 22, 4, -4, '#f2c400'); }   // deck and umbrella
      var m = 1;
      // swing set
      var sw = trackSide(tr, 0.52, -17); if(!S(b, 'swing', null, sw.p.x, 0, sw.p.z)){ b.box(8, 0.3, 0.3, sw.p.x, 5, sw.p.z, '#f2c400'); [[-4, -1.6], [-4, 1.6], [4, -1.6], [4, 1.6]].forEach(function(q){ b.add('cyl6', 0.18, 5.4, 0.18, sw.p.x + q[0], 2.5, sw.p.z + q[1], '#d11f3a', q[1] > 0 ? -0.3 : 0.3, 0, 0); }); b.box(1.2, 0.15, 0.5, sw.p.x - 1.5, 1.2, sw.p.z, '#1f6fe0'); b.box(1.2, 0.15, 0.5, sw.p.x + 1.5, 1.2, sw.p.z, '#1f6fe0'); }
      // sand castles beside the sandbox
      [0.41, 0.44, 0.46].forEach(function(f, i){ var o = trackSide(tr, f, (i % 2 ? 1 : -1)*(tr.hw + 3.5)); if(S(b, 'castle', null, o.p.x, 0, o.p.z, i)) return; b.cyl(0.9, 1.3, o.p.x, 0.65, o.p.z, '#e6c98a'); b.cone(0.7, 0.9, o.p.x, 1.7, o.p.z, '#d9b872'); });
      // fence round the yard
      var R = 132; P.fence(b, -R, -R + 20, R, -R + 20, '#a8733f'); P.fence(b, R, -R + 20, R, R, '#a8733f'); P.fence(b, R, R, -R, R, '#a8733f'); P.fence(b, -R, R, -R, -R + 20, '#a8733f');
      scatter(tr, rnd, 26, tr.hw + 12, 60, 126, function(x, z, r){ P.tree(b, x, z, 1.2 + r()*0.8); });
      scatter(tr, rnd, 40, tr.hw + 8, 40, 120, function(x, z, r){ if(Math.hypot(x - 6, z - 2) < 16) return; P.bush(b, x, z, 0.8 + r()*0.7, r() < 0.3 ? '#f2c41e' : '#3f9a3a'); });
    },
    corn:function(tr, b, g, rnd){
      var o = trackSide(tr, 0.05, -34); P.barn(b, o.p.x, o.p.z, 0.3); P.silo(b, o.p.x + 13, o.p.z + 4);
      for(var i = 0; i < 5; i++) P.hay(b, o.p.x - 12 + i*2.6, o.p.z + 12 + (i % 2), i);
      scatter(tr, rnd, 900, tr.hw + 7, 70, 150, function(x, z, r){ if(Math.hypot(x - o.p.x, z - o.p.z) < 22) return; P.corn(b, x, z, 0.9 + r()*0.4); });
      scatter(tr, rnd, 14, tr.hw + 30, 200, 190, function(x, z, r){ P.tree(b, x, z, 1.6 + r()); });
      scatter(tr, rnd, 14, tr.hw + 6.2, tr.hw + 7, 150, function(x, z, r){ P.hay(b, x, z, r()*3); });
    },
    stadium:function(tr, b, g, rnd){
      // stands: an oval ring of tiered blocks, open where the road goes through
      var segs = 44, i, t;
      for(i = 0; i < segs; i++){
        var a = i/segs*PI*2, ca = Math.cos(a), sa = Math.sin(a), ry = Math.atan2(ca*118, sa*82) ;
        for(t = 0; t < 4; t++){
          var rx = 112 + t*7, rz = 72 + t*7, x = ca*rx, z = sa*rz, d = tr.distTo(x, z), h = 4 + t*3.4, wseg = 2*PI*((rx + rz)/2)/segs + 0.6;
          if(d < tr.hw + 4.5){ b.box(wseg, 3, 7.4, x, 8.5 + t*3.4 - 1, z, t % 2 ? '#ba0c2f' : '#a7b1b7', -a + PI/2); continue; }
          b.box(wseg, h, 7.4, x, h/2, z, t === 3 ? '#a7b1b7' : '#8d9399', -a + PI/2);
          var sc0 = ['#ba0c2f', '#e8e8e8', '#c8102e', '#d8d8d8'][(i + t) % 4], MS = S(b, 'seats', {c:sc0}, x, h, z, -a + PI/2, wseg*0.96, 1, 1);
          if(!MS) b.box(wseg*0.96, 0.8, 6.6, x, h + 0.4, z, sc0, -a + PI/2);
          if(crowd(x, h, z, ca, sa, a, wseg*0.96, i*0.37 + t*0.21)) continue;
          for(var kx = -1; kx <= 1; kx++){ var fr = (i*7 + kx*3 + t) % 3 - 1, fx = x - sa*kx*wseg*0.3 + ca*fr*1.6, fz = z + ca*kx*wseg*0.3 + sa*fr*1.6, fc = ['#c8102e', '#f2c400', '#ffffff', '#2c3a4a', '#a7b1b7', '#e07a22'][(i*5 + kx*2 + t*3 + 12) % 6];
            if(!(MS && S(b, (i + kx + t) % 3 ? 'fan' : 'fan2', {c:fc, skin:SKIN[(i*3 + kx + t + 9) % 4]}, fx, h + 0.8 + fr*0.3, fz, -a - PI/2, 1.25))) b.box(1.6, 1.1, 1.6, fx, h + 1.3, fz, fc, -a + PI/2); }
        }
      }
      // field
      b.box(104, 0.12, 50, 24, 0.07, 0, '#3f9e3a'); b.box(10, 0.14, 50, -23, 0.08, 0, '#ba0c2f'); b.box(10, 0.14, 50, 71, 0.08, 0, '#ba0c2f');
      for(i = 0; i <= 8; i++) b.box(0.5, 0.15, 50, -18 + i*10.5, 0.1, 0, '#f4f4f4');
      P.goal(b, -27, 0, PI/2); P.goal(b, 75, 0, PI/2);
      [[-128, -98], [128, -98], [-128, 98], [128, 98]].forEach(function(q){ if(!S(b, 'floodlight', null, q[0], 0, q[1], Math.atan2(-q[0], -q[1]))) b.cyl(0.8, 32, q[0], 16, q[1], '#8d9399', 0, 0, 0, 'cyl6'); g.box(9, 4, 1, q[0], 33, q[1], '#fff6c8', Math.atan2(-q[0], -q[1])); });
      scatter(tr, rnd, 30, tr.hw + 12, 300, 230, function(x, z, r){ if(x*x/(150*150) + z*z/(110*110) < 1 && x > -100) return; P.tree(b, x, z, 1.5 + r()); });
    },
    town:function(tr, b, g, rnd){
      var cols = ['#a8503f', '#b86a4a', '#c9b38a', '#8f4a3e', '#b0806a', '#9a9da4'], awn = ['#f2c400', '#1f6fe0', '#c8102e', '#3fae3a', null], i, nShop = 0;
      // shops down both sides of Main Street and the back street
      [[0.02, 0.2], [0.63, 0.78]].forEach(function(rg, ri){
        for(var f = rg[0]; f < rg[1]; f += 0.021){ for(var sd = -1; sd <= 1; sd += 2){ var o = trackSide(tr, f, sd*(tr.hw + 9.5)), ry = Math.atan2(o.t.x, o.t.z) + (sd > 0 ? -PI/2 : PI/2), k = Math.floor(rnd()*6); P.building(b, o.p.x, o.p.z, ry, 12.5, 9 + (k % 3)*3, 11, cols[k], awn[Math.floor(rnd()*5)], nShop++); } }
      });
      var c = {x:0, z:0, n:0}; [0.3, 0.35, 0.4, 0.45].forEach(function(f){ var o = tr.at(f*tr.L, 0, 0); c.x += o.p.x; c.z += o.p.z; c.n++; }); c.x /= c.n; c.z /= c.n;
      P.tower(b, c.x, c.z); for(i = 0; i < 8; i++) P.bush(b, c.x + Math.cos(i)*8, c.z + Math.sin(i)*8, 1.2);
      for(var f2 = 0.03; f2 < 1; f2 += 0.045){ var o2 = trackSide(tr, f2, (tr.hw + 3.2)*(Math.round(f2*100) % 2 ? 1 : -1)); if(tr.S[o2.i].tun) continue; P.lamp(b, g, o2.p.x, o2.p.z, o2.p.y); }
      scatter(tr, rnd, 40, tr.hw + 20, 300, 230, function(x, z, r){ P.tree(b, x, z, 1.5 + r()); }, function(x, z){ return Math.hypot(x - c.x, z - c.z) > 14; });
      scatter(tr, rnd, 10, tr.hw + 26, 90, 200, function(x, z, r){ P.house(b, x, z, r()*6, ['#e8dcc0', '#c9d4e0', '#d8c0b0'][Math.floor(r()*3)], ['#7a3a34', '#4a5a6a', '#c8102e'][Math.floor(r()*3)]); });
    },
    quarry:function(tr, b, g, rnd){
      // the lake in the middle and the cliffs round it
      var lake = new T.Mesh(new T.CircleGeometry(58, 28), new T.MeshLambertMaterial({color:'#2aa7c9', transparent:true, opacity:0.85})); lake.rotation.x = -PI/2; lake.position.set(-5, 0.12, 5); tr.group.add(lake);
      scatter(tr, rnd, 70, tr.hw + 9, 34, 150, function(x, z, r){ var d = Math.hypot(x + 5, z - 5); if(d < 60) return; var s = 2.5 + r()*3, qc = ['#8d9096', '#9a9da2', '#7f8288'][Math.floor(r()*3)], qr = r()*6; if(!S(b, 'rock', {c:qc}, x, 1.2*s, z, qr, 3*s, 2.2*s, 2.6*s)) b.add('sphLo', 3*s, 2.2*s, 2.6*s, x, 1.2*s, z, qc, 0, qr, 0); });
      scatter(tr, rnd, 46, tr.hw + 16, 200, 200, function(x, z, r){ if(Math.hypot(x + 5, z - 5) < 60) return; if(r() < 0.6) P.pine(b, x, z, 1.3 + r()*0.9); else P.tree(b, x, z, 1.3 + r()); });
      if(!S(b, 'dock', null, -5, 0, 5)){ b.box(8, 0.4, 5, -5, 0.5, 5, '#b98350'); b.box(0.5, 2.6, 0.5, -8, 1.3, 5, '#8a5a2c'); b.box(4.5, 0.25, 1, -9.5, 2.6, 5, '#f2c400'); }   // swim dock and diving board
    },
    snow:function(tr, b, g, rnd){
      var pond = new T.Mesh(new T.CircleGeometry(26, 22), new T.MeshLambertMaterial({color:'#9fd8f2'})); pond.rotation.x = -PI/2; pond.position.set(-30, 0.1, 50); tr.group.add(pond);
      scatter(tr, rnd, 90, tr.hw + 14, 220, 210, function(x, z, r){ if(Math.hypot(x + 30, z - 50) < 30) return; P.pine(b, x, z, 1.2 + r()*1.1, true); });
      scatter(tr, rnd, 8, tr.hw + 12, 40, 150, function(x, z, r){ if(Math.hypot(x + 30, z - 50) < 30) return; P.snowman(b, x, z, 1 + r()*0.5); });
      scatter(tr, rnd, 22, tr.hw + 11, 60, 170, function(x, z, r){ P.rock(b, x, z, 1 + r()*1.5, '#e8eef6'); });
    },
    candy:function(tr, b, g, rnd){
      var cc = ['#ff4f6a', '#ffb02e', '#5dc8ff', '#8e5bd6', '#5fd65a', '#ff7ac8'];
      var river = new T.Mesh(new T.PlaneGeometry(26, 520), new T.MeshLambertMaterial({color:'#5a2f18'})); river.rotation.x = -PI/2; river.rotation.z = 0.5*(tr.S[tr.idxAt(0.12*tr.L)].t.x > 0 ? 1 : -1); river.position.set(0, 0.1, 0); tr.group.add(river);
      function dry(x, z){ return true; }
      scatter(tr, rnd, 50, tr.hw + 10, 70, 170, function(x, z, r){ P.lolly(b, x, z, 1 + r()*0.9, cc[Math.floor(r()*6)]); }, dry);
      scatter(tr, rnd, 70, tr.hw + 7.5, 46, 170, function(x, z, r){ P.gumdrop(b, x, z, 0.9 + r()*1.4, cc[Math.floor(r()*6)]); }, dry);
      scatter(tr, rnd, 14, tr.hw + 38, 130, 210, function(x, z, r){ P.mesa(b, x, z, 12 + r()*10, 10 + r()*16, r() < 0.5 ? '#ff8fc2' : '#6b3a1e'); });
    },
    barn:function(tr, b, g, rnd){
      for(var f = 0.02; f < 1; f += 0.04){ var o = trackSide(tr, f, (tr.hw + 5.5)*(Math.round(f*50) % 2 ? 1 : -1)); if(tr.S[o.i].tun) continue; P.lantern(b, g, o.p.x, o.p.z); }
      scatter(tr, rnd, 90, tr.hw + 8, 40, 160, function(x, z, r){ P.pumpkin(b, x, z, 0.8 + r()*1.1); });
      scatter(tr, rnd, 36, tr.hw + 14, 200, 200, function(x, z, r){ P.autumn(b, x, z, 1.4 + r()); });
      scatter(tr, rnd, 12, tr.hw + 8, 20, 150, function(x, z, r){ P.hay(b, x, z, r()*3); });
      var w = trackSide(tr, 0.3, -30); if(!S(b, 'windmill', null, w.p.x, 0, w.p.z)){ b.cyl(0.3, 12, w.p.x, 6, w.p.z, '#3a3f4a', 0, 0, 0, 'cyl6'); for(var i = 0; i < 6; i++) b.add('box', 0.5, 4.5, 0.15, w.p.x, 12, w.p.z + 0.4, '#8d9399', 0, 0, i*PI/6); }   // windmill
    },
    toy:function(tr, b, g, rnd){
      var cols = ['#e02b2b', '#1f6fe0', '#ffd23a', '#2fb84a'];
      scatter(tr, rnd, 46, tr.hw + 6, 120, 170, function(x, z, r){ var w = 3 + Math.floor(r()*3)*1.6; P.block(b, x, z, w, 1.6 + Math.floor(r()*2)*1.6, 3.2, cols[Math.floor(r()*4)], r()*6); });
      scatter(tr, rnd, 9, tr.hw + 9, 90, 150, function(x, z, r){ var ry = r()*6, nb = 1 + Math.floor(r()*3); for(var i = 0; i < nb; i++) P.book(b, x, z, ry + i*0.2, cols[(i + Math.floor(r()*4)) % 4], i*1.3); });
      if(!S(b, 'toybox', null, 40, 0, -100)){ b.box(34, 16, 26, 40, 8, -100, '#1f6fe0'); b.box(35, 1.2, 27, 40, 16.6, -100, '#ffd23a'); b.sph(6, 34, 20, -100, '#f4f4f4', 1, 1); b.sph(5, 46, 19, -98, '#e07a22', 1, 1); }   // toy box
      if(!S(b, 'bed', null, -150, 0, 70)){ b.box(90, 14, 60, -150, 7, 70, '#c8102e'); b.box(86, 6, 56, -150, 17, 70, '#1f6fe0'); b.box(30, 5, 18, -165, 22, 52, '#f4f4f4'); }   // bed
      b.cyl(34, 0.2, 110, 0.1, 110, '#c8102e'); b.cyl(26, 0.22, 110, 0.12, 110, '#ffd23a'); b.cyl(17, 0.24, 110, 0.14, 110, '#1f6fe0');   // rug
      if(!S(b, 'toyrocket', null, -30, 0, 130)){ b.cyl(3, 9, -30, 4.5, 130, '#f4f4f4'); b.cone(3, 5, -30, 11.5, 130, '#e02b2b'); }   // toy rocket
    },
    star:function(tr, b, g, rnd){
      P.planet(b, -210, 60, -160, 46, '#e8a04a', '#c9b38a'); P.planet(b, 230, 20, 60, 34, '#3f7fe0'); P.planet(b, 60, -60, 240, 52, '#9a9da4'); P.planet(b, -60, 90, 250, 16, '#c8502e'); P.planet(b, 180, 110, -190, 12, '#8e5bd6');
      for(var i = 0; i < 60; i++){ var a = rnd()*PI*2, r = 70 + rnd()*220, y = -30 + rnd()*90, x = Math.cos(a)*r, z = Math.sin(a)*r + 20; if(tr.distTo(x, z) < tr.hw + 14 && y > -4 && y < 34) continue; var a1 = 1.5 + rnd()*3, a2s = 1.2 + rnd()*2, a3 = 1.5 + rnd()*2, a4 = rnd()*6, a5 = rnd()*6; if(!S(b, 'rock', {c:'#7a7388'}, x, y, z, a5, a1, a2s, a3, a4)) b.add('sphLo', a1, a2s, a3, x, y, z, '#7a7388', a4, a5, 0); }
      for(i = 0; i < 40; i++){ var a2 = rnd()*PI*2, r2 = 60 + rnd()*200; g.add('sphLo', 0.6, 0.6, 0.6, Math.cos(a2)*r2, -20 + rnd()*100, Math.sin(a2)*r2 + 20, ['#fff6a0', '#a0e8ff', '#ffb0e0'][i % 3], 0, 0, 0); }
    },
    // ---- arenas
    driveway:function(tr, b, g, rnd){
      P.house(b, 0, -58, 0, '#b8bcc2', '#c8102e'); if(!S(b, 'garage', null, -30, 0, -52, 0, 2, 1.3, 1.11)){ b.box(16, 6, 10, -30, 3, -52, '#aeb3b8'); b.box(11, 4, 0.3, -30, 2.1, -46.9, '#f4f4f4'); }
      for(var i = 0; i < 16; i++){ var a = i/16*PI*2; P.tree(b, Math.cos(a)*78, Math.sin(a)*66 + (Math.sin(a) < -0.5 ? -30 : 0), 1.5 + (i % 3)*0.4); }
      if(!S(b, 'hoop', null, 40, 0, -38)){ b.cyl(0.2, 6, 40, 3, -38, '#22262c', 0, 0, 0, 'cyl6'); b.box(3.2, 2.2, 0.2, 40, 6.4, -37.4, '#f4f4f4'); b.add('tor', 0.7, 0.7, 0.7, 40, 5.6, -36.6, '#e07a22', PI/2, 0, 0); }   // basketball hoop
    },
    field:function(tr, b, g, rnd){
      for(var i = 0; i < 40; i++){ var a = i/40*PI*2, ca = Math.cos(a), sa = Math.sin(a); for(var t = 0; t < 3; t++){ var x = ca*(78 + t*7), z = sa*(52 + t*7), h = 4 + t*3.4; b.box(13, h, 7.4, x, h/2, z, '#8d9399', -a + PI/2); var fsc = ['#ba0c2f', '#e8e8e8', '#c8102e'][(i + t) % 3], fc1 = ['#c8102e', '#f2c400', '#ffffff', '#2c3a4a'][(i*3 + t) % 4], fc2 = ['#ffffff', '#c8102e', '#a7b1b7', '#e07a22'][(i + t*2) % 4];
        if(S(b, 'seats', {c:fsc}, x, h, z, -a + PI/2, 12.4, 1, 1)){ if(crowd(x, h, z, ca, sa, a, 12.4, i*0.37 + t*0.21)) continue; S(b, 'fan', {c:fc1, skin:SKIN[(i + t) % 4]}, x + ca, h + 1.1, z + sa, -a - PI/2, 1.25); S(b, (i + t) % 2 ? 'fan2' : 'fan', {c:fc2, skin:SKIN[(i*3 + t + 1) % 4]}, x - sa*4, h + 0.8, z + ca*4, -a - PI/2, 1.25); S(b, 'fan', {c:fc1, skin:SKIN[(i + t + 2) % 4]}, x + sa*4 - ca*1.6, h + 0.5, z - ca*4 - sa*1.6, -a - PI/2, 1.25); }
        else { b.box(12.4, 0.8, 6.6, x, h + 0.4, z, fsc, -a + PI/2); b.box(1.6, 1.1, 1.6, x + ca, h + 1.3, z + sa, fc1); b.box(1.6, 1.1, 1.6, x - sa*4, h + 1.3, z + ca*4, fc2); } } }
      P.goal(b, -60, 0, PI/2); P.goal(b, 60, 0, PI/2);
    },
    moon:function(tr, b, g, rnd){
      P.planet(b, -150, 70, -160, 40, '#3f7fe0'); P.planet(b, 190, 40, 80, 30, '#e8a04a', '#c9b38a');
      for(var i = 0; i < 26; i++){ var a = rnd()*PI*2, r = 56 + rnd()*40; var m1 = 2 + rnd()*4, m2 = 1.5 + rnd()*3, m3 = 2 + rnd()*4, m4 = -2 + rnd()*3, m5 = rnd()*6; if(!S(b, 'rock', {c:'#8d8f98'}, Math.cos(a)*r, m4, Math.sin(a)*r, m5, m1, m2, m3)) b.add('sphLo', m1, m2, m3, Math.cos(a)*r, m4, Math.sin(a)*r, '#8d8f98', 0, m5, 0); }
      if(!S(b, 'toyrocket', null, 60, 0, -50, 0.6, 0.42)){ b.cyl(1.2, 5, 60, 2.5, -50, '#e8e8ee'); b.cone(1.2, 2.4, 60, 6.2, -50, '#c8102e'); }
      if(!S(g, 'flag', null, -58, 0, 40)){ b.box(0.2, 3, 0.2, -58, 1.5, 40, '#ccc'); g.box(2, 1.2, 0.1, -57, 2.6, 40, '#c8102e'); }
    }
  };

  function skyTex(def){
    if(def.sky === 'room') return KC.canvasTex(512, 256, function(c){ var gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3f8fe0'); gr.addColorStop(0.8, '#62a8ee'); gr.addColorStop(0.81, '#f4f1e8'); gr.addColorStop(0.86, '#f4f1e8'); gr.addColorStop(0.87, '#b9773f'); gr.addColorStop(1, '#b9773f'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
      c.fillStyle = '#ffd23a'; for(var i = 0; i < 9; i++){ var x = 30 + i*57, y = 40 + (i % 3)*30; c.beginPath(); for(var k = 0; k < 10; k++){ var a = -Math.PI/2 + k*Math.PI/5, r = k % 2 ? 5 : 12; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r, y + Math.sin(a)*r); } c.fill(); }
      c.fillStyle = '#f4f1e8'; c.fillRect(200, 60, 110, 100); c.fillStyle = '#9fe0ff'; c.fillRect(208, 68, 44, 84); c.fillRect(258, 68, 44, 84); c.fillStyle = '#c8102e'; c.fillRect(180, 50, 26, 130); c.fillRect(304, 50, 26, 130); });
    var s2 = def.sky2 || def.sky;
    if(KC.pic('sky2-' + s2)){   // the painted skies: twice round the sky, hills (bottom of the picture) on the horizon; space is mirrored below
      var t = KC.tex('tex/sky2-' + s2 + '.webp'); t.wrapS = T.RepeatWrapping;
      if(s2 === 'space'){ t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(2, 2); }
      else { t.wrapT = T.ClampToEdgeWrapping; t.repeat.set(2, 1/0.56); t.offset.set(0, -0.44/0.56); }
      return t;
    }
    return KC.tex('tex/sky-' + def.sky + '.webp', false);
  }

  // everything that is not a kart: sky, light, ground, road, scenery
  KC.buildWorld = function(def, opt){
    opt = opt || {};
    var scene = new T.Scene(), night = !!def.night, space = def.sky === 'space';
    KC.quadStart();
    scene.fog = new T.Fog(def.fog || '#bfe6ff', space ? 160 : 90, space ? 520 : 330);
    scene.background = new T.Color(def.fog || '#bfe6ff');
    scene.add(new T.HemisphereLight(night ? '#9fb0ff' : '#ffffff', night ? '#3a3560' : '#9aa48a', night ? 1.7 : 2.0));
    var sun = new T.DirectionalLight(night ? '#b8c4ff' : '#fff4dc', night ? 1.0 : 2.1); sun.position.set(60, 120, 40); scene.add(sun);
    var sky = new T.Mesh(new T.SphereGeometry(600, 20, 12), new T.MeshBasicMaterial({map:skyTex(def), side:T.BackSide, fog:false, depthWrite:false}));
    sky.renderOrder = -10; scene.add(sky);
    var tr = def.shape ? KC.buildArena(def) : KC.buildTrack(def, opt);
    tr.sky = sky; tr.scene = scene; scene.add(tr.group);
    // centre and size of the track (for the map and the ground)
    var minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
    if(tr.S) tr.S.forEach(function(q){ minx = Math.min(minx, q.p.x); maxx = Math.max(maxx, q.p.x); minz = Math.min(minz, q.p.z); maxz = Math.max(maxz, q.p.z); }); else { minx = -(def.hx || def.r); maxx = -minx; minz = -(def.hz || def.r); maxz = -minz; }
    tr.box = {minx:minx, maxx:maxx, minz:minz, maxz:maxz}; tr.cz = (minz + maxz)/2;
    var gm = KC.groundMat(def);
    if(gm){
      var gs = def.ground === 'candy' ? 40 : 14, pg = new T.PlaneGeometry(1500, 1500), uv = pg.attributes.uv; for(var i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5)*1500/gs, (uv.getY(i) - 0.5)*-1500/gs);
      var ground = new T.Mesh(pg, gm); ground.rotation.x = -Math.PI/2; ground.position.y = -0.05; tr.group.add(ground);
      if(def.sky === 'room') sky.position.y = 60;
    }
    var deco = tr.deco || new KC.Batch(), glow = tr.glow || new KC.Batch(), rnd = KC.rng(def.seed || (def.name || 'x').length*977 + 13);
    if(def.scen && SCEN[def.scen] && !opt.noScenery) SCEN[def.scen](tr, deco, glow, rnd);
    else if(def.theme && !opt.noScenery) KC.themeScenery(def.theme, tr, deco, glow, rnd);
    if(!opt.noScenery) boards(tr, def, deco);
    KC.quadMeshes(tr.group, night);
    if(deco.n) tr.group.add(deco.mesh());
    if(glow.n) tr.group.add(glow.mesh(new T.MeshBasicMaterial({vertexColors:true})));
    return tr;
  };
  // custom tracks: light scenery by theme
  KC.themeScenery = function(th, tr, b, g, rnd){
    var cc = ['#ff4f6a', '#ffb02e', '#5dc8ff', '#8e5bd6', '#5fd65a', '#ff7ac8'];
    var bx = tr.box, cx = (bx.minx + bx.maxx)/2, cz = (bx.minz + bx.maxz)/2, i;
    if(th === 'stadium'){   // stands with a crowd all the way round, floodlights in the corners
      var rx = (bx.maxx - bx.minx)/2 + 46, rz = (bx.maxz - bx.minz)/2 + 46, segs = Math.max(24, Math.round((rx + rz)*PI/15));
      for(i = 0; i < segs; i++){ var a = i/segs*PI*2, ca = Math.cos(a), sa = Math.sin(a); for(var t = 0; t < 3; t++){ var x = cx + ca*(rx + t*7), z = cz + sa*(rz + t*7), h = 4 + t*3.4, w = 2*PI*((rx + rz)/2 + t*7)/segs + 0.6, ry = Math.atan2(ca*rz, sa*rx);
        b.box(w, h, 7.4, x, h/2, z, t === 2 ? '#a7b1b7' : '#8d9399', -a + PI/2); var sc = ['#ba0c2f', '#e8e8e8', '#c8102e'][(i + t) % 3];
        if(!S(b, 'seats', {c:sc}, x, h, z, -a + PI/2, w*0.96, 1, 1)) b.box(w*0.96, 0.8, 6.6, x, h + 0.4, z, sc, -a + PI/2);
        if(!crowd(x, h, z, ca, sa, a, w*0.96, i*0.37 + t*0.21)) b.box(1.6, 1.1, 1.6, x, h + 1.3, z, ['#c8102e', '#f2c400', '#ffffff', '#2c3a4a'][(i + t) % 4], -a + PI/2); } }
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(q){ var fx = cx + q[0]*(rx + 10), fz = cz + q[1]*(rz + 10); if(!S(b, 'floodlight', null, fx, 0, fz, Math.atan2(cx - fx, cz - fz))) b.cyl(0.8, 32, fx, 16, fz, '#8d9399', 0, 0, 0, 'cyl6'); g.box(9, 4, 1, fx, 33, fz, '#fff6c8', Math.atan2(cx - fx, cz - fz)); });
      scatter(tr, rnd, 18, tr.hw + 12, 34, 220, function(x, z, r){ P.bush(b, x, z, 1 + r()); });
    }
    else if(th === 'town'){   // shops with their signs by the start line, houses, street lamps and trees
      var cols = ['#a8503f', '#b86a4a', '#c9b38a', '#8f4a3e', '#b0806a', '#9a9da4'], awn = ['#f2c400', '#1f6fe0', '#c8102e', '#3fae3a'], ns = 0;
      [-0.045, -0.02, 0.012, 0.036].forEach(function(df){ for(var sd = -1; sd <= 1; sd += 2){ var o = tr.at((df < 0 ? 1 + df : df)*tr.L, sd*(tr.hw + 13), 0); if(tr.distTo(o.p.x, o.p.z) < tr.hw + 11 || o.p.y > 0.5) continue; P.building(b, o.p.x, o.p.z, Math.atan2(o.t.x, o.t.z) + (sd > 0 ? -PI/2 : PI/2), 12.5, 9 + (ns % 3)*3, 11, cols[ns % 6], awn[ns % 4], ns); ns++; } });
      for(var f2 = 0.06; f2 < 0.95; f2 += 0.06){ var o2 = tr.at(f2*tr.L, (tr.hw + 6.5)*(Math.round(f2*100) % 2 ? 1 : -1), 0); if(tr.S[o2.i].tun || o2.p.y > 0.5 || tr.distTo(o2.p.x, o2.p.z) < tr.hw + 5) continue; P.lamp(b, g, o2.p.x, o2.p.z, 0); }
      scatter(tr, rnd, 12, tr.hw + 24, 80, 220, function(x, z, r){ P.house(b, x, z, r()*6, ['#e8dcc0', '#c9d4e0', '#d8c0b0'][Math.floor(r()*3)], ['#7a3a34', '#4a5a6a', '#c8102e'][Math.floor(r()*3)]); });
      scatter(tr, rnd, 36, tr.hw + 16, 200, 240, function(x, z, r){ P.tree(b, x, z, 1.4 + r()); });
    }
    else if(th === 'quarry'){
      scatter(tr, rnd, 60, tr.hw + 9, 40, 220, function(x, z, r){ var s = 2 + r()*3, qc = ['#8d9096', '#9a9da2', '#7f8288'][Math.floor(r()*3)], qr = r()*6; if(!S(b, 'rock', {c:qc}, x, 1.2*s, z, qr, 3*s, 2.2*s, 2.6*s)) b.add('sphLo', 3*s, 2.2*s, 2.6*s, x, 1.2*s, z, qc, 0, qr, 0); });
      scatter(tr, rnd, 40, tr.hw + 16, 200, 240, function(x, z, r){ if(r() < 0.6) P.pine(b, x, z, 1.3 + r()*0.9); else P.tree(b, x, z, 1.3 + r()); });
    }
    else if(th === 'toy'){
      var tc = ['#e02b2b', '#1f6fe0', '#ffd23a', '#2fb84a'];
      scatter(tr, rnd, 40, tr.hw + 8, 110, 220, function(x, z, r){ var w = 3 + Math.floor(r()*3)*1.6; P.block(b, x, z, w, 1.6 + Math.floor(r()*2)*1.6, 3.2, tc[Math.floor(r()*4)], r()*6); });
      scatter(tr, rnd, 8, tr.hw + 11, 90, 200, function(x, z, r){ var ry = r()*6, nb = 1 + Math.floor(r()*3); for(var j = 0; j < nb; j++) P.book(b, x, z, ry + j*0.2, tc[(j + Math.floor(r()*4)) % 4], j*1.3); });
    }
    if(th === 'backyard') scatter(tr, rnd, 50, tr.hw + 12, 90, 220, function(x, z, r){ if(r() < 0.5) P.tree(b, x, z, 1.2 + r()); else P.bush(b, x, z, 1 + r()); });
    else if(th === 'corn'){ scatter(tr, rnd, 600, tr.hw + 8, 60, 220, function(x, z, r){ P.corn(b, x, z, 0.9 + r()*0.4); }); scatter(tr, rnd, 2, tr.hw + 20, 60, 150, function(x, z, r){ P.barn(b, x, z, r()*6); }); }
    else if(th === 'snow'){ scatter(tr, rnd, 70, tr.hw + 12, 120, 240, function(x, z, r){ P.pine(b, x, z, 1.2 + r(), true); }); scatter(tr, rnd, 8, tr.hw + 10, 30, 200, function(x, z, r){ P.snowman(b, x, z, 1 + r()*0.4); }); }
    else if(th === 'candy'){ scatter(tr, rnd, 40, tr.hw + 10, 80, 220, function(x, z, r){ P.lolly(b, x, z, 1 + r(), cc[Math.floor(r()*6)]); }); scatter(tr, rnd, 50, tr.hw + 8, 50, 220, function(x, z, r){ P.gumdrop(b, x, z, 1 + r()*1.4, cc[Math.floor(r()*6)]); }); }
    else if(th === 'barn'){ scatter(tr, rnd, 70, tr.hw + 8, 40, 220, function(x, z, r){ P.pumpkin(b, x, z, 0.8 + r()); }); scatter(tr, rnd, 30, tr.hw + 12, 120, 240, function(x, z, r){ P.autumn(b, x, z, 1.4 + r()); }); scatter(tr, rnd, 24, tr.hw + 6, tr.hw + 9, 220, function(x, z, r){ P.lantern(b, g, x, z); }); }
    else if(th === 'star'){ P.planet(b, -210, 60, -160, 46, '#e8a04a', '#c9b38a'); P.planet(b, 230, 20, 60, 34, '#3f7fe0'); for(var i = 0; i < 40; i++){ var a = rnd()*6.28, r = 80 + rnd()*200; var t1 = 2 + rnd()*3, t3 = 2 + rnd()*2, t4 = -30 + rnd()*40, t5 = rnd()*6, t6 = rnd()*6; if(!S(b, 'rock', {c:'#7a7388'}, Math.cos(a)*r, t4, Math.sin(a)*r, t6, t1, 2, t3, t5)) b.add('sphLo', t1, 2, t3, Math.cos(a)*r, t4, Math.sin(a)*r, '#7a7388', t5, t6, 0); } }
  };

  // one block of an arena's wall: L long, turned by ry
  function wallBlock(b, L, x, z, c, ry){ if(!S(b, 'awall', {c:c}, x, 0, z, ry + Math.PI/2, 1, 1, L)) b.box(L, 1.3, 1, x, 0.65, z, c, ry); }
  // ---- battle arenas: a flat floor with a wall round it and a few things to drive round
  KC.buildArena = function(def){
    var tr = {def:def, arena:true, group:new T.Group(), lowg:!!def.lowg, items:[], obs:[], tick:[], hw:8, w:16};
    var floorT = def.floor === 'asphalt' ? KC.tex('tex/asphalt.webp') : def.floor === 'field' ? KC.canvasTex(256, 128, function(c){ c.fillStyle = '#3f9e3a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#48aa42'; for(var i = 0; i < 8; i += 2) c.fillRect(i*32, 0, 32, 128); c.fillStyle = '#ba0c2f'; c.fillRect(0, 0, 20, 128); c.fillRect(236, 0, 20, 128); c.fillStyle = '#fff'; for(i = 1; i < 12; i++) c.fillRect(20 + i*18 - 1, 0, 2, 128); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(2, 2, 252, 124); c.beginPath(); c.arc(128, 64, 16, 0, 7); c.stroke(); })
      : KC.canvasTex(256, 256, function(c){ c.fillStyle = '#b9bcc6'; c.fillRect(0, 0, 256, 256); var r = KC.rng(4); for(var i = 0; i < 26; i++){ var x = r()*256, y = r()*256, s = 6 + r()*22; c.fillStyle = '#9d9fab'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); c.fillStyle = '#c9ccd6'; c.beginPath(); c.arc(x - s*0.12, y - s*0.12, s*0.78, 0, 7); c.fill(); } }, true);
    var b = new KC.Batch(), g = new KC.Batch(), i, fm = new T.MeshLambertMaterial({map:floorT});
    if(def.shape === 'round'){
      var cg = new T.CircleGeometry(def.r + 1, 40); if(def.floor === 'moon'){ var uv = cg.attributes.uv; for(i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*3, uv.getY(i)*3); }
      var fl = new T.Mesh(cg, fm); fl.rotation.x = -Math.PI/2; tr.group.add(fl);
      for(i = 0; i < 40; i++){ var a = i/40*Math.PI*2; wallBlock(b, 7.2, Math.cos(a)*(def.r + 1.2), Math.sin(a)*(def.r + 1.2), i % 2 ? '#e02b2b' : '#f4f4f4', -a + Math.PI/2); }
      b.cyl(def.r + 2, 6, 0, -3.05, 0, '#8d8f98');
    } else {
      if(def.floor === 'asphalt') floorT.repeat.set(def.hx/6, def.hz/6);
      var fl2 = new T.Mesh(new T.PlaneGeometry(def.hx*2 + 2, def.hz*2 + 2), fm); fl2.rotation.x = -Math.PI/2; fl2.position.y = 0.02; tr.group.add(fl2);
      for(i = -def.hx; i < def.hx; i += 6){ wallBlock(b, 6, i + 3, -def.hz - 1.2, (i/6 & 1) ? '#e02b2b' : '#f4f4f4', 0); wallBlock(b, 6, i + 3, def.hz + 1.2, (i/6 & 1) ? '#f4f4f4' : '#e02b2b', 0); }
      for(i = -def.hz; i < def.hz; i += 6){ wallBlock(b, 6, -def.hx - 1.2, i + 3, (i/6 & 1) ? '#e02b2b' : '#f4f4f4', Math.PI/2); wallBlock(b, 6, def.hx + 1.2, i + 3, (i/6 & 1) ? '#f4f4f4' : '#e02b2b', Math.PI/2); }
    }
    // round obstacles: {x, z, r}
    var O = def.id === 'driveway' ? [[-20, -10, 4.2, 'car'], [20, 12, 4.2, 'car'], [0, 22, 2.2, 'bin'], [0, -22, 2.2, 'bin'], [-32, 20, 2.2, 'bin'], [32, -20, 2.2, 'bin']]
      : def.id === 'field' ? [[-28, 0, 2.5, 'cooler'], [28, 0, 2.5, 'cooler'], [0, 16, 2.5, 'cooler'], [0, -16, 2.5, 'cooler']]
      : [[-18, -14, 5, 'crater'], [16, 18, 5, 'crater'], [20, -20, 3.4, 'rock'], [-20, 20, 3.4, 'rock']];
    O.forEach(function(o){
      tr.obs.push({x:o[0], z:o[1], r:o[2]});
      if(o[3] === 'car' && S(b, 'car', null, o[0], 0, o[1], 0.3)){}
      else if(o[3] === 'bin' && S(b, 'bin', null, o[0], 0, o[1], o[0])){}
      else if(o[3] === 'cooler' && S(b, 'cooler', null, o[0], 0, o[1], o[1])){}
      else if(o[3] === 'crater' && S(b, 'crater', null, o[0], 0, o[1], 0, o[2], 3.4, o[2])){}
      else if(o[3] === 'car'){ b.box(5, 1.6, 7.6, o[0], 1.2, o[1], '#1f6fe0', 0.3); b.box(4.4, 1.4, 3.8, o[0], 2.6, o[1], '#9fd0ff', 0.3); for(var k = 0; k < 4; k++) b.add('cyl', 0.8, 0.6, 0.8, o[0] + (k % 2 ? 2.4 : -2.4), 0.8, o[1] + (k < 2 ? 2.4 : -2.4), '#22262c', 0, 0.3, Math.PI/2); }
      else if(o[3] === 'bin'){ b.cyl(1.8, 3.2, o[0], 1.6, o[1], '#2f7d3a'); b.cyl(1.95, 0.3, o[0], 3.3, o[1], '#3f9a4a'); }
      else if(o[3] === 'cooler'){ b.cyl(2.1, 3, o[0], 1.5, o[1], '#e07a22'); b.cyl(2.2, 0.4, o[0], 3.1, o[1], '#f4f4f4'); }
      else if(o[3] === 'crater'){ b.add('tor', o[2], o[2], 3.4, o[0], 0.2, o[1], '#9d9fab', Math.PI/2, 0, 0); b.add('sphLo', o[2]*0.8, 2.6, o[2]*0.8, o[0], 0.6, o[1], '#8d8f98', 0, 0, 0); }
      else P.rock(b, o[0], o[1], 2.6, '#8d8f98');
    });
    // item box spots and start places
    var R = def.shape === 'round' ? def.r*0.62 : Math.min(def.hx, def.hz)*0.74, RX = def.shape === 'round' ? R : def.hx*0.74;
    for(i = 0; i < 8; i++){ var a2 = i/8*Math.PI*2 + 0.39; tr.items.push({x:Math.cos(a2)*RX*(i % 2 ? 0.55 : 1), z:Math.sin(a2)*R*(i % 2 ? 0.55 : 1)}); }
    tr.spawn = function(slot){ var a3 = slot/4*Math.PI*2 + Math.PI/4, rx = def.shape === 'round' ? def.r*0.8 : def.hx*0.82, rz = def.shape === 'round' ? def.r*0.8 : def.hz*0.8; return {x:Math.cos(a3)*rx, y:0, z:Math.sin(a3)*rz, h:Math.atan2(-Math.cos(a3), -Math.sin(a3))}; };
    tr.deco = b; tr.glow = g;
    return tr;
  };
})();
