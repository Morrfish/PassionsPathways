// Felix's Cosmic Kart Cup - sky, ground, lights and the scenery of each track and arena.
'use strict';
(function(){
  var PI = Math.PI;
  function has(n){ return FK.HAVE && FK.HAVE[n]; }
  // ---- props (b is a Batch, g a Batch drawn unlit so it glows)
  var P = FK.props = {
    tree:function(b, x, z, s, y){ y = y || 0; b.cyl(0.35*s, 2.4*s, x, y + 1.2*s, z, '#7a5230', 0, 0, 0, 'cyl6'); b.sph(1.9*s, x, y + 3.4*s, z, '#3f9a3a', 0.9, 1, 1); b.sph(1.3*s, x + 0.9*s, y + 4.3*s, z + 0.3*s, '#56b548', 0.9, 1, 1); },
    pine:function(b, x, z, s, snow, y){ y = y || 0; b.cyl(0.3*s, 1.2*s, x, y + 0.6*s, z, '#6b4a2c', 0, 0, 0, 'cyl6'); b.cone(1.9*s, 2.6*s, x, y + 2.2*s, z, '#2f7d3a'); b.cone(1.4*s, 2.2*s, x, y + 3.7*s, z, '#368a42'); b.cone(0.9*s, 1.8*s, x, y + 5*s, z, snow ? '#f4f8ff' : '#3f9a4a'); },
    palm:function(b, x, z, s){ b.add('cyl6', 0.3*s, 5*s, 0.3*s, x, 2.5*s, z, '#a8733f', 0, 0, 0.12); for(var i = 0; i < 6; i++){ var a = i*PI/3; b.add('sphLo', 2.2*s, 0.25*s, 0.7*s, x + 0.6*s + Math.cos(a)*1.6*s, 4.9*s, z + Math.sin(a)*1.6*s, i % 2 ? '#3f9a3a' : '#56b548', 0, -a, -0.35); } b.sph(0.35*s, x + 0.5*s, 4.7*s, z, '#6b4020', 1, 1, true); },
    cactus:function(b, x, z, s){ b.cyl(0.5*s, 3.4*s, x, 1.7*s, z, '#4a9a4a'); b.sph(0.5*s, x, 3.4*s, z, '#4a9a4a', 1, 1, true); b.cyl(0.3*s, 1.4*s, x + 1.0*s, 2.3*s, z, '#56a856'); b.add('cyl', 0.3*s, 0.9*s, 0.3*s, x + 0.6*s, 1.7*s, z, '#56a856', 0, 0, PI/2); },
    bush:function(b, x, z, s, c){ b.sph(1.1*s, x, 0.7*s, z, c || '#3f9a3a', 0.8, 1, 1); },
    rock:function(b, x, z, s, c, y){ b.add('sphLo', 1.4*s, 0.9*s, 1.1*s, x, (y || 0) + 0.5*s, z, c || '#8d9096', 0, x, 0); },
    house:function(b, x, z, ry, wall, roof){
      b.box(18, 7, 12, x, 3.5, z, wall || '#f2e2a8', ry); b.add('box', 13.5, 0.6, 13, x - Math.cos(ry)*4.6, 9, z + Math.sin(ry)*4.6, roof || '#4a5a8a', 0, ry, 0.62); b.add('box', 13.5, 0.6, 13, x + Math.cos(ry)*4.6, 9, z - Math.sin(ry)*4.6, roof || '#4a5a8a', 0, ry, -0.62);
      b.box(1.8, 3.2, 0.3, x + Math.sin(ry)*6.1, 1.6, z + Math.cos(ry)*6.1, '#c8502e', ry);
      for(var i = -1; i <= 1; i += 2) b.box(2.4, 2, 0.3, x + Math.sin(ry)*6.1 + Math.cos(ry)*5*i, 4, z + Math.cos(ry)*6.1 - Math.sin(ry)*5*i, '#bfe6ff', ry);
    },
    lamp:function(b, g, x, z, y, c){ y = y || 0; b.cyl(0.14, 4.4, x, y + 2.2, z, '#22262c', 0, 0, 0, 'cyl6'); g.sph(0.5, x, y + 4.7, z, c || '#ffe08a', 1, 1, 1); },
    snowman:function(b, x, z, s, y){ y = y || 0; b.sph(1.2*s, x, y + 1*s, z, '#ffffff', 1, 1, 1); b.sph(0.85*s, x, y + 2.5*s, z, '#ffffff', 1, 1, 1); b.sph(0.6*s, x, y + 3.6*s, z, '#ffffff', 1, 1, 1); b.cone(0.14*s, 0.7*s, x, y + 3.6*s, z + 0.8*s, '#ff7a1a', PI/2); b.cyl(0.62*s, 0.5*s, x, y + 4.2*s, z, '#2a55c8'); b.cyl(0.9*s, 0.25*s, x, y + 3.05*s, z, '#d11f3a'); },
    mesa:function(b, x, z, r, h){ b.cyl(r, h, x, h/2, z, '#c9783a'); b.cyl(r*1.02, h*0.22, x, h*0.5, z, '#a8552a'); b.cyl(r*1.06, 0.9, x, h + 0.2, z, '#e09a5a'); },
    planet:function(b, x, y, z, r, c, ring){ b.sph(r, x, y, z, c, 1, 1); if(ring) b.add('tor', r*1.7, r*1.7, r*0.5, x, y, z, ring, PI/2.3, 0, 0.3); },
    fence:function(b, x0, z0, x1, z1, c){ var L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0); b.box(0.25, 0.4, L, (x0 + x1)/2, 1.3, (z0 + z1)/2, c || '#9a6a3a', ry); b.box(0.25, 0.4, L, (x0 + x1)/2, 0.6, (z0 + z1)/2, c || '#9a6a3a', ry); var np = Math.max(1, Math.round(L/5)); for(var i = 0; i <= np; i++) b.box(0.45, 1.9, 0.45, x0 + (x1 - x0)*i/np, 0.95, z0 + (z1 - z0)*i/np, c || '#9a6a3a', ry); },
    mushroom:function(b, g, x, z, s, c){ b.cyl(0.45*s, 2.6*s, x, 1.3*s, z, '#e8e0f4', 0, 0, 0, 'cyl6'); g.add('dome', 1.9*s, 1.3*s, 1.9*s, x, 2.5*s, z, c); g.sph(0.3*s, x + 0.9*s, 3.3*s, z + 0.3*s, '#ffffff', 0.5, 1, true); g.sph(0.25*s, x - 0.7*s, 3.4*s, z - 0.6*s, '#ffffff', 0.5, 1, true); },
    crystal:function(g, x, z, s, c, y){ g.add('cyl6', 0.01, 3*s, 0.7*s, x, (y || 0) + 1.3*s, z, c, 0.15, x, 0.1); g.add('cyl6', 0.01, 2*s, 0.5*s, x + 0.8*s, (y || 0) + 0.9*s, z + 0.3*s, c, -0.3, z, 0.4); },
    bone:function(b, x, z, L, ry, y){ b.add('cyl6', 0.45, L, 0.45, x, (y || 0) + 0.5, z, '#f0e8d0', PI/2, ry, 0); var dx = Math.sin(ry)*L/2, dz = Math.cos(ry)*L/2; [-1, 1].forEach(function(e){ b.sph(0.8, x + dx*e + Math.cos(ry)*0.5, (y || 0) + 0.6, z + dz*e - Math.sin(ry)*0.5, '#f0e8d0', 1, 1, true); b.sph(0.8, x + dx*e - Math.cos(ry)*0.5, (y || 0) + 0.6, z + dz*e + Math.sin(ry)*0.5, '#f0e8d0', 1, 1, true); }); },
    skull:function(b, x, z, s, ry){ b.add('sphLo', 4*s, 3.2*s, 4.6*s, x, 3*s, z, '#f0e8d0', 0, ry, 0); b.add('box', 5*s, 1.6*s, 5*s, x + Math.sin(ry)*3.5*s, 1.6*s, z + Math.cos(ry)*3.5*s, '#e8dfc4', 0, ry, 0); [-1, 1].forEach(function(e){ b.sph(1*s, x + Math.sin(ry)*2.6*s + Math.cos(ry)*1.8*s*e, 3.9*s, z + Math.cos(ry)*2.6*s - Math.sin(ry)*1.8*s*e, '#3a2a22', 1, 0.6, true); }); for(var i = -2; i <= 2; i++) b.cone(0.35*s, 1.2*s, x + Math.sin(ry)*5.6*s + Math.cos(ry)*i*0.9*s, 0.9*s, z + Math.cos(ry)*5.6*s - Math.sin(ry)*i*0.9*s, '#fff8e8', PI); },
    cup:function(b, x, z, s, c){ b.add('cyl', 3.2*s, 9*s, 3.2*s, x, 4.5*s, z, '#f4f4f4'); for(var i = 0; i < 3; i++) b.cyl(3.25*s, 1.2*s, x, (2 + i*2.6)*s, z, c || '#d11f3a'); b.cyl(3.4*s, 0.5*s, x, 9.2*s, z, '#e9edf2'); b.add('cyl6', 0.35*s, 5*s, 0.35*s, x + 1*s, 11*s, z, '#ff4f9a', 0, 0, -0.2); },
    pizza:function(b, x, z, r, y){ y = y || 0; b.cyl(r, 0.5, x, y + 0.25, z, '#d9a45a'); b.cyl(r*0.9, 0.52, x, y + 0.27, z, '#f2c84a'); for(var i = 0; i < 7; i++){ var a = i*0.9, rr = i ? r*0.55 : 0; b.cyl(r*0.13, 0.56, x + Math.cos(a)*rr, y + 0.29, z + Math.sin(a)*rr, '#c8281e'); } },
    crate:function(b, x, z, s, c, ry, y){ b.box(s, s, s, x, (y || 0) + s/2, z, c || '#c98a4b', ry || 0); b.box(s*1.04, s*0.14, s*1.04, x, (y || 0) + s*0.5, z, '#8a5a2c', ry || 0); },
    arm:function(b, g, x, z, ry, s){ b.cyl(1.3*s, 1*s, x, 0.5*s, z, '#3a3f4a'); b.add('box', 0.9*s, 5*s, 0.9*s, x, 3*s, z, '#f2b800', 0, ry, 0.25); var ex = x - Math.cos(ry)*1.3*s, ez = z + Math.sin(ry)*1.3*s; b.sph(0.8*s, ex, 5.4*s, ez, '#3a3f4a', 1, 1, true); b.add('box', 0.8*s, 4*s, 0.8*s, ex + Math.cos(ry)*1.6*s, 6*s, ez - Math.sin(ry)*1.6*s, '#f2b800', 0, ry, -1.1); g.sph(0.35*s, ex + Math.cos(ry)*3.4*s, 6.9*s, ez - Math.sin(ry)*3.4*s, '#5dd6ff', 1, 1, true); },
    robot:function(b, g, x, z, s, c, y){ y = y || 0; b.box(1.6*s, 1.8*s, 1.2*s, x, y + 1.6*s, z, c || '#e9edf2'); b.box(1.3*s, 1*s, 1.1*s, x, y + 3.1*s, z, '#c9ccd2'); g.box(0.9*s, 0.4*s, 0.1*s, x, y + 3.1*s, z + 0.6*s, '#5dd6ff'); b.cyl(0.5*s, 0.7*s, x - 0.5*s, y + 0.35*s, z, '#3a3f4a'); b.cyl(0.5*s, 0.7*s, x + 0.5*s, y + 0.35*s, z, '#3a3f4a'); b.cyl(0.05*s, 0.8*s, x, y + 4*s, z, '#8d9399', 0, 0, 0, 'cyl6'); g.sph(0.18*s, x, y + 4.5*s, z, '#ff7a1a', 1, 1, true); },
    crater:function(b, x, z, r, y){ b.add('tor', r, r, r*0.5, x, (y || 0) + 0.1, z, '#a8abb8', PI/2, 0, 0); b.cyl(r*0.86, 0.1, x, (y || 0) + 0.06, z, '#7a7c88'); },
    dome:function(b, g, x, z, r){ b.add('dome', r, r, r, x, 0, z, '#cfe6f4'); b.cyl(r*1.04, 1, x, 0.5, z, '#8d96a4'); g.box(1.6, 2.2, 0.3, x, 1.1, z + r*1.02, '#9dff3b'); },
    rocket:function(b, g, x, z, s, y){ y = y || 0; b.cyl(1.6*s, 9*s, x, y + 6.5*s, z, '#f4f4f4'); b.cone(1.6*s, 3.6*s, x, y + 12.8*s, z, '#d11f3a'); b.cyl(1.65*s, 1*s, x, y + 9*s, z, '#d11f3a'); g.sph(0.7*s, x, y + 7.6*s, z + 1.4*s, '#5dd6ff', 1, 0.5, true); for(var i = 0; i < 3; i++){ var a = i*PI*2/3; b.add('box', 0.3*s, 3.4*s, 2*s, x + Math.sin(a)*1.9*s, y + 2.6*s, z + Math.cos(a)*1.9*s, '#d11f3a', 0, a, 0); } b.cyl(1.1*s, 1.2*s, x, y + 1.5*s, z, '#5a626c'); }
  };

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
  function side(tr, f, lat){ return tr.at(f*tr.L, lat, 0); }
  function far(x, z, cx, cz, r){ return Math.hypot(x - cx, z - cz) > r; }
  // a picture that always faces the camera, standing on the ground (Uncle Courtnee in a costume)
  FK.billboard = function(group, name, x, y, z, h){
    if(!has('sprites/' + name)) return null;
    var m = new T.SpriteMaterial({map:FK.tex('sprites/' + name + '.webp', false), transparent:true, alphaTest:0.25}), s = new T.Sprite(m);
    s.center.set(0.5, 0); s.scale.set(h*0.62, h, 1); s.position.set(x, y, z); group.add(s); return s;
  };

  var SCEN = {
    backyard:function(tr, b, g, rnd){
      P.house(b, 10, 0, 0.2);
      b.box(8, 4.6, 9, -8, 2.3, 4, '#e8dcc0', 0.2); b.box(5.4, 3, 0.3, -7, 1.6, 8.6, '#f4f4f4', 0.2);   // garage
      // the garden sprinkler beside the wet bit of road
      [0.21, 0.24].forEach(function(f, i){ var o = side(tr, f, (i ? 1 : -1)*(tr.hw + 3)); b.cyl(0.3, 0.8, o.p.x, 0.4, o.p.z, '#3a3f4a'); for(var k = 0; k < 9; k++){ var a = k/8*PI - PI/2; g.sph(0.28, o.p.x - o.n.x*(i ? 1 : -1)*Math.sin(a + PI/2)*7*k/8, 0.8 + Math.cos(a)*4.2, o.p.z - o.n.z*(i ? 1 : -1)*Math.sin(a + PI/2)*7*k/8, k % 2 ? '#bfeaff' : '#7fd0ff', 1, 1, true); } });
      // deck rails where the road goes over the deck
      for(var f = 0.405; f < 0.49; f += 0.012){ [-1, 1].forEach(function(sd){ var o = side(tr, f, sd*(tr.hw + 1.4)); b.box(0.4, 2.2, 0.4, o.p.x, o.p.y + 1.1, o.p.z, '#8a5a2c'); }); }
      var um = side(tr, 0.445, tr.hw + 9); b.cyl(0.12, 4, um.p.x, 2, um.p.z, '#888', 0, 0, 0, 'cyl6'); b.cone(3, 1.2, um.p.x, 4.4, um.p.z, '#d11f3a'); b.cyl(1.6, 0.2, um.p.x, 1.4, um.p.z, '#e8dcc0');
      // swing set
      var sw = side(tr, 0.62, -17); b.box(8, 0.3, 0.3, sw.p.x, 5, sw.p.z, '#f2c400'); [[-4, -1.6], [-4, 1.6], [4, -1.6], [4, 1.6]].forEach(function(q){ b.add('cyl6', 0.18, 5.4, 0.18, sw.p.x + q[0], 2.5, sw.p.z + q[1], '#d11f3a', q[1] > 0 ? -0.3 : 0.3, 0, 0); }); b.box(1.2, 0.15, 0.5, sw.p.x - 1.5, 1.2, sw.p.z, '#1f6fe0'); b.box(1.2, 0.15, 0.5, sw.p.x + 1.5, 1.2, sw.p.z, '#1f6fe0');
      var R = 135; P.fence(b, -R, -R + 20, R, -R + 20, '#a8733f'); P.fence(b, R, -R + 20, R, R, '#a8733f'); P.fence(b, R, R, -R, R, '#a8733f'); P.fence(b, -R, R, -R, -R + 20, '#a8733f');
      scatter(tr, rnd, 26, tr.hw + 12, 60, 128, function(x, z, r){ P.tree(b, x, z, 1.2 + r()*0.8); }, function(x, z){ return far(x, z, 10, 0, 20); });
      scatter(tr, rnd, 44, tr.hw + 8, 40, 122, function(x, z, r){ P.bush(b, x, z, 0.8 + r()*0.7, ['#8e5bd6', '#3f9a3a', '#ff7ab8', '#3f9a3a'][Math.floor(r()*4)]); }, function(x, z){ return far(x, z, 10, 0, 18); });
    },
    playground:function(tr, b, g, rnd){
      // the slide tower beside the top of the slide, with a roof
      var o = side(tr, 0.64, -(tr.hw + 8)); b.box(6, 12, 6, o.p.x, 6, o.p.z, '#d11f3a'); b.cone(5.4, 4, o.p.x, 14, o.p.z, '#f2c400'); b.box(6.4, 0.6, 6.4, o.p.x, 10, o.p.z, '#1f6fe0');
      for(var f = 0.66; f < 0.735; f += 0.01){ [-1, 1].forEach(function(sd){ var q = side(tr, f, sd*(tr.hw + 1.2)); b.box(0.5, 1.6, 2.6, q.p.x, q.p.y + 0.8, q.p.z, '#ff7a1a', Math.atan2(q.t.x, q.t.z)); }); }
      // swings, a seesaw and a climbing dome
      var sw = side(tr, 0.12, -18); b.box(10, 0.3, 0.3, sw.p.x, 6, sw.p.z, '#1f6fe0'); [[-5, -2], [-5, 2], [5, -2], [5, 2]].forEach(function(q){ b.add('cyl6', 0.2, 6.6, 0.2, sw.p.x + q[0], 3, sw.p.z + q[1], '#f2c400', q[1] > 0 ? -0.3 : 0.3, 0, 0); }); [-2.5, 0, 2.5].forEach(function(dx){ b.box(1.3, 0.15, 0.5, sw.p.x + dx, 1.3, sw.p.z, '#d11f3a'); });
      var ss = side(tr, 0.45, -16); b.add('box', 9, 0.3, 0.9, ss.p.x, 1.6, ss.p.z, '#3fae3a', 0, 0, 0.18); b.cyl(0.5, 1.4, ss.p.x, 0.7, ss.p.z, '#f2c400');
      var cd = side(tr, 0.33, 22); for(var i = 0; i < 6; i++) b.add('tor', 4.2, 4.2, 0.9, cd.p.x, 0, cd.p.z, ['#d11f3a', '#1f6fe0', '#f2c400'][i % 3], 0, i*PI/6, 0);
      // sand castles beside the sandbox, and a bucket
      [0.84, 0.87, 0.9].forEach(function(f2, i2){ var q = side(tr, f2, (i2 % 2 ? 1 : -1)*(tr.hw + 3.5)); b.cyl(1.1, 1.6, q.p.x, 0.8, q.p.z, '#e6c98a'); b.cone(0.9, 1.1, q.p.x, 2.1, q.p.z, '#d9b872'); b.cyl(0.6, 1, q.p.x + 2, 0.5, q.p.z + 1, '#1f6fe0'); });
      scatter(tr, rnd, 30, tr.hw + 12, 300, 220, function(x, z, r){ P.tree(b, x, z, 1.4 + r()); });
      scatter(tr, rnd, 30, tr.hw + 7, 30, 150, function(x, z, r){ P.bush(b, x, z, 0.8 + r()*0.6, r() < 0.4 ? '#f2c41e' : '#3f9a3a'); });
      P.fence(b, -150, -110, 150, -110, '#f4f4f4'); P.fence(b, 150, -110, 150, 150, '#f4f4f4'); P.fence(b, 150, 150, -150, 150, '#f4f4f4'); P.fence(b, -150, 150, -150, -110, '#f4f4f4');
    },
    pizza:function(tr, b, g, rnd){
      scatter(tr, rnd, 7, tr.hw + 16, 80, 140, function(x, z, r){ P.pizza(b, x, z, 9 + r()*5, 0.2); });
      scatter(tr, rnd, 8, tr.hw + 8, 60, 150, function(x, z, r){ P.cup(b, x, z, 1 + r()*0.4, ['#d11f3a', '#1f6fe0', '#3fae3a'][Math.floor(r()*3)]); });
      scatter(tr, rnd, 10, tr.hw + 6, 40, 150, function(x, z, r){ b.cyl(1.8, 5, x, 2.5, z, r() < 0.5 ? '#e8e0d0' : '#c8502e'); b.add('dome', 1.9, 1.5, 1.9, x, 5, z, '#b9bec6'); });   // shakers
      // the pizza oven at the back: a brick dome with a glowing mouth
      b.add('dome', 46, 40, 46, 30, 0, -150, '#b8603a'); g.add('dome', 20, 16, 4, 30, 0, -106, '#ff9a2e'); b.box(60, 6, 10, 30, 3, -104, '#8a4a2a');
      b.box(260, 3, 14, 0, -1.5, 160, '#8a5a2c');   // the edge of the counter
      scatter(tr, rnd, 40, tr.hw + 5, 100, 170, function(x, z, r){ b.sph(0.9 + r()*0.8, x, 0.4, z, ['#3f9a3a', '#c8281e', '#3a2a22', '#f2c84a'][Math.floor(r()*4)], 0.5, 1, true); });   // olives, peppers and crumbs
    },
    dino:function(tr, b, g, rnd){
      var o = side(tr, 0.06, -30); P.skull(b, o.p.x, o.p.z, 2.2, 0.6);
      var o2 = side(tr, 0.7, 26); P.skull(b, o2.p.x, o2.p.z, 1.3, 2.4);
      // a long spine and ribs lying in the middle
      for(var i = 0; i < 9; i++){ var x = -20 + i*6, z = 30 + Math.sin(i*0.5)*4; if(tr.distTo(x, z) < tr.hw + 6) continue; b.sph(1.4, x, 1.2, z, '#f0e8d0', 1, 1, true); b.add('cyl6', 0.4, 6, 0.4, x, 3, z - 2.4, '#e8dfc4', -0.7, 0, 0); b.add('cyl6', 0.4, 6, 0.4, x, 3, z + 2.4, '#e8dfc4', 0.7, 0, 0); }
      scatter(tr, rnd, 22, tr.hw + 7, 40, 160, function(x, z, r){ P.bone(b, x, z, 3 + r()*4, r()*6); });
      scatter(tr, rnd, 30, tr.hw + 8, 90, 180, function(x, z, r){ P.cactus(b, x, z, 0.9 + r()*0.7); });
      scatter(tr, rnd, 30, tr.hw + 7, 60, 170, function(x, z, r){ P.rock(b, x, z, 0.8 + r()*1.6, '#c98f5a'); });
      scatter(tr, rnd, 12, tr.hw + 40, 150, 230, function(x, z, r){ P.mesa(b, x, z, 12 + r()*12, 12 + r()*18); });
      // dig tents and a ladder
      [0.42, 0.93].forEach(function(f){ var q = side(tr, f, tr.hw + 12); b.add('cone', 4.5, 4.5, 4.5, q.p.x, 2.25, q.p.z, '#e8dcc0'); b.box(2.4, 1.4, 1.6, q.p.x + 6, 0.7, q.p.z, '#8a5a2c'); P.lamp(b, g, q.p.x - 5, q.p.z, 0); });
    },
    pirate:function(tr, b, g, rnd){
      // the cove: sea out to one side
      var sea = new T.Mesh(new T.CircleGeometry(170, 30), new T.MeshLambertMaterial({color:'#2aa7d9', transparent:true, opacity:0.88})); sea.rotation.x = -PI/2; sea.position.set(150, 0.1, 70); tr.group.add(sea);
      var sea2 = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshLambertMaterial({color:'#3fc0e8', transparent:true, opacity:0.8})); sea2.rotation.x = -PI/2; var w = tr.at(0.345*tr.L, 0, 0); sea2.position.set(w.p.x, 0.07, w.p.z); tr.group.add(sea2);
      // the wreck: masts, a crow's nest and a torn sail over the tunnel, a bow sticking out
      var m = tr.at(0.6*tr.L, 0, 0), ry = Math.atan2(m.t.x, m.t.z);
      [-10, 8].forEach(function(dz, i){ var x = m.p.x + m.t.x*dz, z = m.p.z + m.t.z*dz; b.cyl(0.6, 22, x, 19, z, '#6b4020', 0, 0, 0, 'cyl6'); b.box(12, 0.5, 0.5, x, 22, z, '#6b4020', ry + PI/2); b.box(10, 7, 0.2, x, 18, z, i ? '#e8dcc0' : '#d8ccb0', ry + PI/2); b.cyl(1.4, 1, x, 27, z, '#8a5630'); });
      g.box(2.6, 1.8, 0.2, m.p.x + m.t.x*8, 31, m.p.z + m.t.z*8, '#22262c', ry + PI/2);
      b.add('cone', 6, 14, 5, m.p.x + m.t.x*26 + m.n.x*10, 4, m.p.z + m.t.z*26 + m.n.z*10, '#7a4a26', PI/2 - 0.3, ry, 0);
      // dock posts with rope lights along the first stretch
      for(var f = 0.02; f < 0.26; f += 0.02){ [-1, 1].forEach(function(sd){ var q = side(tr, f, sd*(tr.hw + 1.6)); b.cyl(0.5, 3, q.p.x, q.p.y + 1.2, q.p.z, '#6b4020', 0, 0, 0, 'cyl6'); if(Math.round(f*50) % 2) g.sph(0.35, q.p.x, q.p.y + 3, q.p.z, '#ffc24a', 1, 1, true); }); }
      scatter(tr, rnd, 34, tr.hw + 9, 80, 170, function(x, z, r){ P.palm(b, x, z, 1.2 + r()*0.7); }, function(x, z){ return far(x, z, 150, 70, 172) && far(x, z, w.p.x, w.p.z, 62); });
      scatter(tr, rnd, 26, tr.hw + 6, 40, 160, function(x, z, r){ if(r() < 0.5) b.cyl(1, 1.8, x, 0.9, z, '#8a5630'); else P.rock(b, x, z, 0.8 + r(), '#9a9da4'); });
      var ch = side(tr, 0.72, tr.hw + 7); b.box(3, 1.6, 2, ch.p.x, 0.8, ch.p.z, '#8a5630'); b.box(3.1, 0.5, 2.1, ch.p.x, 1.8, ch.p.z, '#e8b020'); g.sph(0.7, ch.p.x, 2.3, ch.p.z, '#ffe24a', 0.6, 1, true);   // treasure
      scatter(tr, rnd, 6, tr.hw + 30, 200, 240, function(x, z, r){ b.add('sphLo', 26 + r()*20, 14 + r()*14, 24 + r()*16, x, 0, z, '#7a9a6a', 0, r()*6, 0); }, function(x, z){ return far(x, z, 150, 70, 190); });
    },
    volcano:function(tr, b, g, rnd){
      b.add('cone', 66, 70, 66, 0, 26, 5, '#3a2a26'); b.cyl(20, 12, 0, 55, 5, '#2a201c'); g.cyl(17, 2, 0, 61, 5, '#ff7a1a'); g.sph(8, 0, 64, 5, '#ffb02e', 0.7, 1);
      for(var i = 0; i < 7; i++){ var a = i*0.9 + 0.3; g.add('box', 3.4, 0.6, 46, Math.sin(a)*34, 34, 5 + Math.cos(a)*34, i % 2 ? '#ff7a1a' : '#ffa02e', -0.76, a, 0); }
      // glowing lava pools and smoking rocks
      scatter(tr, rnd, 16, tr.hw + 10, 60, 170, function(x, z, r){ g.cyl(3 + r()*4, 0.16, x, 0.1, z, r() < 0.5 ? '#ff6a1a' : '#ffa02e'); }, function(x, z){ return far(x, z, 0, 5, 70); });
      scatter(tr, rnd, 60, tr.hw + 7, 70, 180, function(x, z, r){ var s = 1 + r()*2.4; b.add('sphLo', 1.6*s, 1.4*s, 1.5*s, x, 0.6*s, z, ['#3a2a26', '#4a3630', '#2a201c'][Math.floor(r()*3)], 0, r()*6, 0); }, function(x, z){ return far(x, z, 0, 5, 68); });
      scatter(tr, rnd, 14, tr.hw + 12, 50, 170, function(x, z, r){ P.palm(b, x, z, 1 + r()*0.5); }, function(x, z){ return far(x, z, 0, 5, 72); });
      for(var f = 0.03; f < 1; f += 0.06){ var o = side(tr, f, (tr.hw + 5)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.4, 2.4, o.p.x, o.p.y + 1.2, o.p.z, '#4a3630', 0, 0, 0, 'cyl6'); g.cone(0.6, 1.4, o.p.x, o.p.y + 3, o.p.z, '#ffb02e'); }   // torches
    },
    blizzard:function(tr, b, g, rnd){
      var lk = tr.at(0.64*tr.L, 0, 0), pond = new T.Mesh(new T.CircleGeometry(46, 26), new T.MeshLambertMaterial({color:'#9fd8f2'})); pond.rotation.x = -PI/2; pond.position.set(lk.p.x, 0.08, lk.p.z - 14); tr.group.add(pond);
      scatter(tr, rnd, 100, tr.hw + 12, 220, 220, function(x, z, r){ P.pine(b, x, z, 1.2 + r()*1.1, true); }, function(x, z){ return far(x, z, lk.p.x, lk.p.z - 14, 48); });
      scatter(tr, rnd, 8, tr.hw + 10, 40, 150, function(x, z, r){ P.snowman(b, x, z, 1 + r()*0.5); }, function(x, z){ return far(x, z, lk.p.x, lk.p.z - 14, 48); });
      scatter(tr, rnd, 24, tr.hw + 9, 60, 170, function(x, z, r){ P.rock(b, x, z, 1 + r()*1.5, '#e8eef6'); });
      [[-190, -150, 70, 90], [-60, -230, 90, 120], [120, -220, 80, 100], [230, -90, 70, 80], [-240, 20, 60, 70]].forEach(function(q){ b.add('cone', q[2], q[3], q[2], q[0], q[3]/2 - 4, q[1], '#c9d4e4'); b.add('cone', q[2]*0.45, q[3]*0.45, q[2]*0.45, q[0], q[3]*0.78 - 4, q[1], '#ffffff'); });
      var ig = side(tr, 0.83, tr.hw + 12); b.add('dome', 5, 4.4, 5, ig.p.x, 0, ig.p.z, '#eef4fb'); b.box(2.4, 2.4, 3, ig.p.x, 1.2, ig.p.z + 4.6, '#dfe8f2');
      for(var f = 0.05; f < 1; f += 0.08){ var o = side(tr, f, (tr.hw + 5.4)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.1, 3.4, o.p.x, o.p.y + 1.7, o.p.z, '#8a5a2c', 0, 0, 0, 'cyl6'); b.box(1.6, 1, 0.1, o.p.x + 0.8, o.p.y + 3, o.p.z, f*100 % 16 < 8 ? '#ff7a1a' : '#d11f3a'); }   // slalom flags
    },
    cave:function(tr, b, g, rnd){
      var mc = ['#5dd6ff', '#b05cff', '#ff5ca8', '#5dff9a'];
      scatter(tr, rnd, 46, tr.hw + 7, 60, 170, function(x, z, r){ P.mushroom(b, g, x, z, 0.8 + r()*2, mc[Math.floor(r()*4)]); });
      scatter(tr, rnd, 60, tr.hw + 6, 80, 180, function(x, z, r){ P.crystal(g, x, z, 0.8 + r()*1.6, mc[Math.floor(r()*4)]); });
      scatter(tr, rnd, 70, tr.hw + 8, 110, 200, function(x, z, r){ var s = 1 + r()*2.6; b.cone(1.6*s, 5*s, x, 2.5*s, z, ['#3a2462', '#4a2f7a', '#2f1c54'][Math.floor(r()*3)]); });
      // big rock walls far out and stalactites hanging overhead
      for(var i = 0; i < 26; i++){ var a = i/26*PI*2, R = 205 + (i % 3)*14; b.add('sphLo', 46, 60, 46, Math.cos(a)*R, 10, Math.sin(a)*R + 15, i % 2 ? '#2f1c54' : '#3a2462', 0, a, 0); }
      for(i = 0; i < 40; i++){ var x = (rnd()*2 - 1)*170, z = (rnd()*2 - 1)*170 + 15, s2 = 2 + rnd()*4; b.add('cone', 1.6*s2, 7*s2, 1.6*s2, x, 62 - 3.5*s2, z, '#3a2462', PI, 0, 0); if(i % 3 === 0) g.add('cone', 0.5*s2, 2.4*s2, 0.5*s2, x + 2, 60 - 5*s2, z, mc[i % 4], PI, 0, 0); }
      b.box(600, 2, 600, 0, 63, 15, '#24143f');
    },
    factory:function(tr, b, g, rnd){
      scatter(tr, rnd, 16, tr.hw + 8, 50, 170, function(x, z, r){ P.arm(b, g, x, z, r()*6, 1.2 + r()*0.8); });
      scatter(tr, rnd, 46, tr.hw + 6, 60, 170, function(x, z, r){ var s = 2 + r()*2.4; P.crate(b, x, z, s, ['#c98a4b', '#1f6fe0', '#f2b800', '#d11f3a'][Math.floor(r()*4)], r()*3); if(r() < 0.3) P.crate(b, x, z, s*0.8, '#c98a4b', r()*3, s); });
      scatter(tr, rnd, 14, tr.hw + 7, 40, 160, function(x, z, r){ P.robot(b, g, x, z, 1 + r()*0.5, ['#e9edf2', '#ffd23a', '#9fe0ff'][Math.floor(r()*3)]); });
      scatter(tr, rnd, 10, tr.hw + 14, 100, 180, function(x, z, r){ var rr = 4 + r()*3; b.add('cyl', rr, 1.4, rr, x, rr + 1, z, '#8d96a4', PI/2, r()*3, 0); for(var k = 0; k < 8; k++) b.add('box', 1.6, 1.6, 1.4, x, rr + 1, z, '#7a828e', PI/2, 0, k*PI/4); b.cyl(1, rr + 1, x, (rr + 1)/2, z, '#5a626c'); });   // gears on stands
      // the factory walls, windows and roof beams
      [[0, -175, 0], [0, 205, 0], [-215, 15, PI/2], [215, 15, PI/2]].forEach(function(q){ b.box(440, 60, 4, q[0], 30, q[1], '#5a6a86', q[2]); for(var k = -4; k <= 4; k++) g.box(22, 12, 0.6, q[0] + (q[2] ? (q[0] > 0 ? -2.4 : 2.4) : k*44), 34, q[1] + (q[2] ? k*40 : (q[1] > 0 ? -2.4 : 2.4)), '#bfe6ff', q[2]); });
      for(var i = -3; i <= 3; i++){ b.box(440, 2, 3, 0, 58, 15 + i*55, '#3a4660'); if(i % 2 === 0) for(var k2 = -3; k2 <= 3; k2++) g.box(8, 0.6, 3, k2*55, 56.6, 15 + i*55, '#fff6c8'); }
      // belt rollers beside the conveyor stretches
      [[0.03, 0.1], [0.64, 0.69]].forEach(function(rg){ for(var f = rg[0]; f < rg[1]; f += 0.008){ [-1, 1].forEach(function(sd){ var o = side(tr, f, sd*(tr.hw + 1.9)); b.add('cyl6', 0.7, 0.8, 0.7, o.p.x, o.p.y + 0.7, o.p.z, '#f2b800', PI/2, Math.atan2(o.n.x, o.n.z), 0); }); } });
    },
    launch:function(tr, b, g, rnd){
      P.rocket(b, g, 20, -15, 3.2); b.cyl(14, 1.2, 20, 0.6, -15, '#5a626c');
      b.box(3, 44, 3, 34, 22, -15, '#c8502e'); for(var i = 0; i < 5; i++){ b.box(11, 0.6, 2.4, 29, 8 + i*8, -15, '#8d96a4'); g.sph(0.5, 34, 10 + i*8, -13, '#ff5a3a', 1, 1, true); }   // launch tower
      P.dome(b, g, -20, 60, 10); P.dome(b, g, 60, -5, 6);
      [[-40, 20], [70, 80], [-110, 60]].forEach(function(q){ if(tr.distTo(q[0], q[1]) < tr.hw + 12) return; b.cyl(0.6, 8, q[0], 4, q[1], '#8d96a4', 0, 0, 0, 'cyl6'); b.add('dome', 5, 2, 5, q[0], 9.6, q[1], '#e9edf2', PI*0.8, 0, 0); });   // radar dishes
      for(var f = 0.02; f < 1; f += 0.035){ var o = side(tr, f, (tr.hw + 5.6)*(Math.round(f*100) % 2 ? 1 : -1)); P.lamp(b, g, o.p.x, o.p.z, o.p.y, Math.round(f*200) % 3 ? '#9dff3b' : '#5dd6ff'); }
      // lights up the launch ramp, pointing at the sky
      for(f = 0.8; f < 0.925; f += 0.012){ [-1, 1].forEach(function(sd){ var q = side(tr, f, sd*(tr.hw + 1.5)); g.sph(0.45, q.p.x, q.p.y + 1.3, q.p.z, '#ff7a1a', 1, 1, true); }); }
      scatter(tr, rnd, 30, tr.hw + 8, 60, 170, function(x, z, r){ if(r() < 0.5) P.crate(b, x, z, 2 + r()*2, r() < 0.5 ? '#f2b800' : '#8d96a4', r()*3); else b.cyl(1.6, 3.2, x, 1.6, z, '#d11f3a'); }, function(x, z){ return far(x, z, 20, -15, 22) && far(x, z, -20, 60, 14); });
      scatter(tr, rnd, 30, tr.hw + 30, 300, 230, function(x, z, r){ P.tree(b, x, z, 1.5 + r()); }, function(x, z){ return far(x, z, 20, -15, 30); });
    },
    moon:function(tr, b, g, rnd){
      // Earth and a couple of worlds in the sky
      b.sph(60, -260, 130, -200, '#2a6fd8', 1, 1); b.add('sphLo', 34, 22, 30, -236, 150, -170, '#3fae3a', 0.4, 0.3, 0); b.add('sphLo', 26, 16, 24, -262, 108, -150, '#3fae3a', 0, 1, 0); b.add('sphLo', 40, 6, 30, -250, 172, -176, '#ffffff', 0.2, 0, 0);
      P.planet(b, 250, 60, 120, 26, '#e8a04a', '#c9b38a');
      scatter(tr, rnd, 40, tr.hw + 10, 90, 180, function(x, z, r){ P.crater(b, x, z, 3 + r()*7); });
      scatter(tr, rnd, 50, tr.hw + 8, 100, 190, function(x, z, r){ P.rock(b, x, z, 0.8 + r()*2, '#9d9fab'); });
      tr.jumps.forEach(function(ju){ var o = tr.at(ju.s + 16, 0, 0); P.crater(b, o.p.x + o.n.x*(tr.hw + 12), o.p.z + o.n.z*(tr.hw + 12), 8); P.crater(b, o.p.x - o.n.x*(tr.hw + 13), o.p.z - o.n.z*(tr.hw + 13), 7); });
      var d = side(tr, 0.03, -(tr.hw + 22)); P.dome(b, g, d.p.x, d.p.z, 11); P.dome(b, g, d.p.x + 16, d.p.z + 8, 6); b.add('cyl', 1.4, 12, 1.4, d.p.x + 8, 3, d.p.z + 4, '#cfe6f4', 0, 0.5, PI/2);
      var fl = side(tr, 0.52, tr.hw + 8); b.cyl(0.12, 6, fl.p.x, 3, fl.p.z, '#e9edf2', 0, 0, 0, 'cyl6'); g.box(3, 1.8, 0.1, fl.p.x + 1.5, 5, fl.p.z, '#9dff3b');
      var rk = side(tr, 0.75, -(tr.hw + 14)); P.rocket(b, g, rk.p.x, rk.p.z, 1.2);
      for(var f = 0.02; f < 1; f += 0.05){ var o = side(tr, f, (tr.hw + 5.6)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.14, 2, o.p.x, o.p.y + 1, o.p.z, '#8d96a4', 0, 0, 0, 'cyl6'); g.sph(0.4, o.p.x, o.p.y + 2.2, o.p.z, '#5dd6ff', 1, 1, true); }
    },
    cosmic:function(tr, b, g, rnd){
      P.planet(b, -230, 70, -170, 46, '#e8a04a', '#c9b38a'); P.planet(b, 250, 20, 80, 34, '#3f7fe0'); P.planet(b, 60, -70, 260, 52, '#9a6ad8'); P.planet(b, -80, 100, 260, 16, '#c8502e'); P.planet(b, 190, 120, -200, 12, '#5dd65a');
      for(var i = 0; i < 60; i++){ var a = rnd()*PI*2, r = 80 + rnd()*220, y = -30 + rnd()*90, x = Math.cos(a)*r, z = Math.sin(a)*r; if(tr.distTo(x, z) < tr.hw + 14 && y > -4 && y < 34) continue; b.add('sphLo', 1.5 + rnd()*3, 1.2 + rnd()*2, 1.5 + rnd()*2, x, y, z, '#7a7388', rnd()*6, rnd()*6, 0); }
      for(i = 0; i < 50; i++){ var a2 = rnd()*PI*2, r2 = 60 + rnd()*210; g.add('sphLo', 0.6, 0.6, 0.6, Math.cos(a2)*r2, -20 + rnd()*100, Math.sin(a2)*r2, ['#fff6a0', '#a0e8ff', '#ffb0e0', '#9dff3b'][i % 4], 0, 0, 0); }
    },
    // ---- arenas
    driveway:function(tr, b, g, rnd){
      P.house(b, 0, -58, 0); b.box(16, 6, 10, -30, 3, -52, '#e8dcc0'); b.box(11, 4, 0.3, -30, 2.1, -46.9, '#f4f4f4');
      for(var i = 0; i < 16; i++){ var a = i/16*PI*2; P.tree(b, Math.cos(a)*78, Math.sin(a)*66 + (Math.sin(a) < -0.5 ? -30 : 0), 1.5 + (i % 3)*0.4); }
      b.cyl(0.2, 6, 40, 3, -38, '#22262c', 0, 0, 0, 'cyl6'); b.box(3.2, 2.2, 0.2, 40, 6.4, -37.4, '#f4f4f4'); b.add('tor', 0.7, 0.7, 0.7, 40, 5.6, -36.6, '#e07a22', PI/2, 0, 0);   // basketball hoop
    },
    pan:function(tr, b, g, rnd){
      b.cyl(47, 3, 0, -1.6, 0, '#3a3f48'); b.box(30, 2, 7, 60, -1.2, 0, '#3a3f48');   // the pan and its handle
      for(var i = 0; i < 9; i++){ var a = i/9*PI*2 + 0.3, R = 70 + (i % 3)*10; if(i % 3 === 0) P.cup(b, Math.cos(a)*R, Math.sin(a)*R, 1.5, ['#d11f3a', '#1f6fe0', '#3fae3a'][i/3 | 0]); else { b.cyl(3.4, 9, Math.cos(a)*R, 4.5, Math.sin(a)*R, i % 2 ? '#e8e0d0' : '#c8502e'); b.add('dome', 3.6, 2.8, 3.6, Math.cos(a)*R, 9, Math.sin(a)*R, '#b9bec6'); } }
      P.pizza(b, -95, -40, 16, 0.2); P.pizza(b, 80, 95, 13, 0.2);
    },
    crater:function(tr, b, g, rnd){
      b.sph(46, -170, 80, -180, '#2a6fd8', 1, 1); b.add('sphLo', 26, 16, 22, -152, 96, -156, '#3fae3a', 0.4, 0.3, 0); P.planet(b, 190, 40, 80, 30, '#e8a04a', '#c9b38a');
      for(var i = 0; i < 26; i++){ var a = rnd()*PI*2, r = 56 + rnd()*40; b.add('sphLo', 2 + rnd()*4, 1.5 + rnd()*3, 2 + rnd()*4, Math.cos(a)*r, -2 + rnd()*3, Math.sin(a)*r, '#8d8f98', 0, rnd()*6, 0); }
      P.rocket(b, g, 62, -52, 1); b.cyl(0.12, 5, -60, 0, 42, '#ccc', 0, 0, 0, 'cyl6'); g.box(2.4, 1.4, 0.1, -58.8, 1.8, 42, '#9dff3b');
    },
    station:function(tr, b, g, rnd){
      P.planet(b, -210, 30, -160, 60, '#3f7fe0'); P.planet(b, 220, 90, 120, 30, '#e8a04a', '#c9b38a');
      b.cyl(13.5, 8, 0, 4, 0, '#cfd6e0'); b.add('dome', 13.5, 9, 13.5, 0, 8, 0, '#9fd0ff'); b.cyl(0.6, 14, 0, 22, 0, '#8d96a4', 0, 0, 0, 'cyl6'); g.sph(1, 0, 29.6, 0, '#ff5a3a', 1, 1, true);
      for(var i = 0; i < 12; i++){ var a = i/12*PI*2; g.box(2.4, 1.4, 0.4, Math.cos(a)*13.7, 4.4, Math.sin(a)*13.7, i % 2 ? '#9dff3b' : '#5dd6ff', -a + PI/2); }
      for(i = 0; i < 4; i++){ var a2 = i*PI/2 + PI/4; b.box(4, 1, 26, Math.cos(a2)*68, -1, Math.sin(a2)*68, '#8d96a4', -a2 + PI/2); b.box(26, 0.4, 12, Math.cos(a2)*88, -1, Math.sin(a2)*88, '#2a55c8', -a2 + PI/2); }   // solar panels
      for(i = 0; i < 40; i++){ var a3 = rnd()*PI*2, r3 = 80 + rnd()*160; g.add('sphLo', 0.7, 0.7, 0.7, Math.cos(a3)*r3, -30 + rnd()*90, Math.sin(a3)*r3, ['#fff6a0', '#a0e8ff', '#ffb0e0'][i % 3], 0, 0, 0); }
    },
    // ---- Smash City (the Smash Mode track): everything is placed from the road itself, so it also fits the mirrored
    // track. c is the prop placer of js/props.js when the Blender props are in use (its grid of meshes and its list
    // of taken places are shared), or nothing when the scenery is all built here.
    smash:function(tr, b, g, rnd, c){
      var S = tr.S, n = tr.n, L = tr.L, hw = tr.hw, sh = tr.def.shoulder || 0, PUR = '#7b2ff7', GRN = '#3ddc4a', LIME = '#b6f03c', i, k;
      var WALL = ['#4a3a78', '#3a2d5c', '#55448a', '#2f2450', '#62509c'], occ = [];
      function LB(x, z){ return c ? c.batch(x, z, false) : b; }
      function GB(x, z){ return c ? c.batch(x, z, true, true) : g; }   // everything that glows is one mesh (few triangles, one draw call)
      // is a circle of radius r at (x, z) clear of the road, its shoulders and banks, and of everything placed so far?
      function clear(x, z, r, noOcc){
        for(var ii = 0; ii < n; ii += 2){
          var q = S[ii], d = Math.hypot(x - q.p.x, z - q.p.z) - r, flat = !(q.bridge || q.tun === 'x' || q.loop);
          if(d < (flat ? hw + 1 + sh + 1.2 + (q.p.y > 0.3 ? Math.max(1, (q.p.y + 0.35)*1.7) : 0) + 1.6 : hw + 3.5)) return false;
        }
        if(!noOcc) for(var j = 0; j < occ.length; j += 3) if(Math.hypot(x - occ[j], z - occ[j + 1]) < r + occ[j + 2]) return false;
        return true;
      }
      function take(x, z, r){ occ.push(x, z, r); if(c){ (c.occ || (c.occ = [])).push(x, z, r); } }
      function place(x, z, r){ if(!clear(x, z, r)) return false; take(x, z, r); return true; }
      // a frame standing beside the road: X along the road, Y up, Z away from the road
      var _m = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);
      function frame(x, y, z, ox, oz, s){ var Z = new T.Vector3(ox, 0, oz).normalize(), X = new T.Vector3().crossVectors(UP, Z); return new T.Matrix4().makeBasis(X, UP, Z).scale(new T.Vector3(s || 1, s || 1, s || 1)).setPosition(x, y, z); }
      function withXf(bt, m, fn){ var old = bt.xf; bt.xf = m; fn(bt); bt.xf = old; }
      var cx = (tr.box.minx + tr.box.maxx)/2, cz = (tr.box.minz + tr.box.maxz)/2;
      function inner(s){ var a = tr.at(s, 40, 0), b2 = tr.at(s, -40, 0); return Math.hypot(a.p.x - cx, a.p.z - cz) < Math.hypot(b2.p.x - cx, b2.p.z - cz) ? 1 : -1; }   // which side of the road looks at the middle of the map

      // ---- the stadium round the start and finish: stands full of fans on both sides, with floodlights
      var CROWD = [PUR, GRN, '#ffffff', '#ffd23a', LIME, '#b98cff', '#ff7ab8'];
      function stand(s, sd, len){
        var q = tr.at(s, sd*(hw + sh + 9.5), 0), ox = q.n.x*sd, oz = q.n.z*sd; if(q.p.y > 0.7) return;
        for(k = -1; k <= 1; k++){ var qq = tr.at(s + k*len*0.36, sd*(hw + sh + 12), 0); if(!clear(qq.p.x, qq.p.z, 6.2)) return; }
        for(k = -1; k <= 1; k++){ var q2 = tr.at(s + k*len*0.36, sd*(hw + sh + 12), 0); take(q2.p.x, q2.p.z, 6.2); }
        var m = frame(q.p.x, 0, q.p.z, ox, oz);
        withXf(LB(q.p.x, q.p.z), m, function(bt){
          for(var r = 0; r < 5; r++){
            bt.box(len, 1.1*(r + 1), 1.7, 0, 0.55*(r + 1), r*1.7, r % 2 ? '#3a2d5c' : '#4a3a78');
            for(var h = 0; h < Math.floor(len/1.5); h++){ var hx = -len/2 + 0.9 + h*1.5 + (r % 2)*0.4, col = CROWD[Math.floor(rnd()*CROWD.length)]; bt.box(0.8, 0.9, 0.6, hx, 1.1*(r + 1) + 0.45, r*1.7, col); bt.box(0.5, 0.5, 0.5, hx, 1.1*(r + 1) + 1.18, r*1.7, ['#f4c9a4', '#e8b890', '#c68a5e', '#8a5a3a'][Math.floor(rnd()*4)], 0.6); }
          }
          bt.box(len + 1, 8.4, 0.7, 0, 4.2, 8.8, '#2c2146'); bt.add('box', len + 2, 0.5, 9.5, 0, 9.2, 4.6, PUR, -0.12, 0, 0);   // back wall and roof
          [-1, 1].forEach(function(e){ bt.box(0.6, 9, 0.6, e*(len/2 + 0.3), 4.5, 0.2, '#2c2146'); bt.cyl(0.3, 17, e*(len/2 + 1.6), 8.5, 9.4, '#2c2146', 0, 0, 0, 'cyl6'); bt.box(3.6, 2, 0.6, e*(len/2 + 1.6), 17.4, 9.2, '#3a2d5c'); });
        });
        withXf(GB(q.p.x, q.p.z), m, function(gt){
          gt.box(len + 2, 0.5, 0.4, 0, 8.7, -0.1, GRN);
          [-1, 1].forEach(function(e){ for(var u = -1; u <= 1; u++) gt.sph(0.55, e*(len/2 + 1.6) + u*1.1, 17.4, 8.8, '#f4ffe0', 1, 0.5, true); });
          for(var f2 = 0; f2 < 5; f2++) gt.add('box', 1.8, 1.2, 0.1, -len/2 + len*(f2 + 0.5)/5, 6.3, 8.4, f2 % 2 ? GRN : '#b98cff', 0, 0, 0.12*(f2 % 2 ? 1 : -1));   // pennants
        });
      }
      [[L - 44, 1], [L - 44, -1], [38, 1], [38, -1], [66, 1], [66, -1], [L - 72, 1], [L - 72, -1]].forEach(function(q){ stand(q[0], q[1], 24); });

      // ---- Mega Courtnee: a giant friendly green statue with purple shorts, cheering beside the start straight
      (function(){
        var sd = inner(L - 20), q = null, lat;
        for(lat = 58; lat <= 82 && !q; lat += 6){ var t = tr.at(L - 20, sd*lat, 0); if(clear(t.p.x, t.p.z, 15)) q = t; }
        if(!q) return;
        take(q.p.x, q.p.z, 15); tr.mega = {x:q.p.x, z:q.p.z};
        var SK = GRN, SK2 = '#2fb83c', m = frame(q.p.x, 0, q.p.z, -q.n.x*sd, -q.n.z*sd, 0.86);   // he looks at the start straight
        withXf(LB(q.p.x, q.p.z), m, function(bt){
          bt.cyl(12, 2, 0, 1, 0, '#4a3a78').cyl(10.4, 0.6, 0, 2.3, 0, '#62509c');
          [-1, 1].forEach(function(e){
            bt.box(4.6, 2, 7.4, e*4.2, 3.6, 1.2, SK2); bt.cyl(2.6, 8, e*4.2, 8.4, 0, SK); bt.cyl(3.3, 3.6, e*4.2, 12.6, 0, PUR);
            for(var j = 0; j < 7; j++){ var a = j/7*PI*2; bt.add('cone', 1.1, 2, 1.1, e*4.2 + Math.cos(a)*2.5, 10.2, Math.sin(a)*2.5, PUR, PI, 0, 0); }   // torn hems
            bt.sph(3.5, e*8.8, 26, 0, SK, 1, 1); bt.add('cyl', 2.3, 7.4, 2.3, e*11.6, 28.2, 0, SK, 0, 0, -e*0.95); bt.sph(2.5, e*14.4, 30.3, 0, SK2, 1, 1);
            bt.add('cyl', 2.05, 7, 2.05, e*15.2, 34, 0, SK, 0, 0, e*0.2); bt.add('sph', 2.6, 2.9, 1.5, e*14.6, 39, 0, SK, 0, 0, 0);   // open hands
            for(j = 0; j < 4; j++) bt.add('cyl', 0.55, 2.6, 0.55, e*14.6 + (j - 1.5)*1.15, 41.8, 0, SK2, 0, 0, -(j - 1.5)*0.12);
            bt.add('cyl', 0.6, 2.2, 0.6, e*14.6 - e*2.6, 39.6, 0, SK2, 0, 0, e*0.9);
            bt.sph(0.95, e*4.7, 33, 0.2, SK2, 1, 0.6); bt.sph(0.3, e*5.2, 32.2, 0.4, '#22262c', 1, 1, true);   // ears, ear studs
            bt.sph(1.0, e*1.75, 33.6, 4.1, '#ffffff', 1, 0.5); bt.sph(0.5, e*1.7, 33.6, 4.65, '#3a2a1e', 1, 0.6); bt.add('box', 2, 0.4, 0.4, e*1.8, 35.1, 4.2, '#3a2a1e', 0, 0, e*0.22);   // eyes and happy eyebrows
          });
          bt.box(13.4, 5.6, 7.8, 0, 15.4, 0, PUR); bt.box(13.8, 1, 8.2, 0, 18, 0, '#d8a43a');
          bt.sph(7.6, 0, 21.6, 0, '#6b4a2c', 0.9, 0.7); bt.sph(8.6, 0, 24.6, 0, '#6b4a2c', 0.56, 0.66); bt.add('tor', 3.4, 3.4, 3.4, 0, 28, 0, '#d8a43a', PI/2, 0, 0);   // his brown racing vest with gold trim
          bt.box(1.2, 8.6, 0.5, 0, 22.6, 4.9, '#d8a43a'); [-1, 1].forEach(function(e){ for(var j = 0; j < 4; j++) bt.box(1.5, 1.5, 0.4, e*(2.6 + (j % 2)*1.5), 25.6 - (j >> 1)*1.5, 5.1 - (j % 2)*0.25, (j % 3) ? '#f4f4f4' : '#22262c'); });   // zip and checkered chest patches
          bt.cyl(2.4, 2.4, 0, 29, 0, SK2); bt.sph(4.7, 0, 32.8, 0.3, SK, 1.06, 1); bt.add('dome', 4.82, 4.4, 4.82, 0, 33.6, 0, '#3a2a1e');   // head and short hair
          bt.sph(0.75, 0, 32.2, 4.9, SK2, 1, 1); bt.add('sph', 2.3, 1.5, 0.7, 0, 30.4, 4.2, '#5a1420', 0, 0, 0); bt.box(3.4, 0.6, 0.5, 0, 31.1, 4.5, '#ffffff'); bt.add('sph', 1.3, 0.6, 0.5, 0, 29.9, 4.5, '#ff7a8a', 0, 0, 0);   // nose and a big open smile
          bt.box(1.7, 1.5, 0.8, 0, 28.6, 3.9, '#3a2a1e');   // goatee
        });
        withXf(GB(q.p.x, q.p.z), m, function(gt){ gt.add('tor', 11.4, 11.4, 2, 0, 2.2, 0, GRN, PI/2, 0, 0); for(var j = 0; j < 8; j++){ var a = j/8*PI*2; gt.sph(0.8, Math.cos(a)*12.6, 0.9, Math.sin(a)*12.6, j % 2 ? LIME : '#b98cff', 1, 1, true); } });
        // his footprints, walking off across the city
        var dx = -q.n.x*sd, dz = -q.n.z*sd, px = -dz, pz = dx;
        for(k = 1; k <= 9; k++){ var e2 = k % 2 ? 1 : -1; foot(q.p.x - dx*(10 + k*17) + px*e2*8, q.p.z - dz*(10 + k*17) + pz*e2*8, Math.atan2(dx, dz), e2, 1.5); }
      })();
      // a giant footprint pressed into the ground (ry: the way the toes point)
      function foot(x, z, ry, e, s){
        if(!place(x, z, 5.4*s)) return false;
        var m = new T.Matrix4().makeRotationY(ry).setPosition(x, 0, z), lb = LB(x, z), gb = GB(x, z);
        withXf(gb, m, function(gt){ gt.add('cyl', 3.2*s, 0.06, 4.6*s, 0, 0.0, 0, '#2fb83c'); gt.add('cyl', 2.5*s, 0.06, 2.6*s, 0, 0.0, -3.4*s, '#2fb83c'); });
        withXf(lb, m, function(bt){
          bt.add('cyl', 2.8*s, 0.1, 4.2*s, 0, 0.06, 0, '#1c1238'); bt.add('cyl', 2.1*s, 0.1, 2.2*s, 0, 0.06, -3.4*s, '#1c1238');
          for(var j = 0; j < 5; j++) bt.add('cyl', (j === (e > 0 ? 0 : 4) ? 1.15 : 0.8)*s, 0.1, (j === (e > 0 ? 0 : 4) ? 1.25 : 0.9)*s, (j - 2)*1.45*s, 0.06, (5.3 - Math.abs(j - 2)*0.35)*s, '#1c1238');
          for(j = 0; j < 6; j++){ var a = j*1.1 + x; bt.add('box', 1.1*s, 0.5*s, 0.8*s, Math.cos(a)*4.4*s, 0.2, Math.sin(a)*5.6*s, WALL[j % 5], j, a, 0.3); }
        });
        return true;
      }
      // a stomp crater: a cracked ring with a green glow in the middle
      function crater(x, z, r){
        if(!place(x, z, r*1.25)) return false;
        var lb = LB(x, z), gb = GB(x, z);
        lb.add('tor', r, r, r*0.42, x, 0.1, z, '#46376e', PI/2, 0, 0); lb.cyl(r*0.9, 0.1, x, 0.05, z, '#1c1238');
        gb.cyl(r*0.42, 0.1, x, 0.1, z, GRN, 0, 0, 0, 'cyl6'); gb.cyl(r*0.2, 0.12, x, 0.12, z, LIME, 0, 0, 0, 'cyl6');
        for(var j = 0; j < 7; j++){ var a = j*0.9 + r; if(j < 5) gb.add('box', 0.3, 0.06, r*0.5, x + Math.cos(a*1.4)*r*0.62, 0.12, z + Math.sin(a*1.4)*r*0.62, GRN, 0, -a*1.4 + PI/2, 0); lb.add('box', 1.2, 0.8, 1, x + Math.cos(a + 0.4)*r*1.12, 0.3, z + Math.sin(a + 0.4)*r*1.12, WALL[j % 5], j, a, 0.4); }
        return true;
      }
      // beside the road: craters and footprints
      [0.1, 0.19, 0.36, 0.43, 0.5, 0.58, 0.64, 0.7, 0.87, 0.93].forEach(function(f, j){ var sd = j % 2 ? 1 : -1, q = tr.at(f*L, sd*(hw + sh + 13 + (j % 3)*3), 0); if(q.p.y < 0.7) crater(q.p.x, q.p.z, 5 + (j % 3)*1.6); });
      [0.14, 0.4, 0.47, 0.55, 0.67, 0.9].forEach(function(f, j){ var sd = j % 2 ? -1 : 1, q = tr.at(f*L, sd*(hw + sh + 13), 0); if(q.p.y < 0.7) foot(q.p.x, q.p.z, Math.atan2(q.t.x, q.t.z) + 0.3*sd, sd, 1.1); });

      // ---- the broken bridge: tall towers at the top of the hill, with snapped cables
      tr.jumps.forEach(function(ju){
        var q0 = tr.at(ju.s, 0, 0); if(q0.p.y < 4) return;
        [-24, 26].forEach(function(ds){ [-1, 1].forEach(function(sd){
          var q = tr.at(ju.s + ds, 0, 0), ok = true; q = tr.at(ju.s + ds, sd*(S[q.i].lim0 + 2.7), 0);
          for(var ii = 0; ii < n; ii += 2){ var p = S[ii].p; if(p.y < q.p.y - 3 && Math.hypot(p.x - q.p.x, p.z - q.p.z) < hw + sh + 3.2) ok = false; }   // never on the road underneath
          if(!ok) return;
          var ry = Math.atan2(q.t.x, q.t.z), lb = LB(q.p.x, q.p.z), gb = GB(q.p.x, q.p.z), top = q.p.y + 15;
          lb.box(2.4, top, 2.4, q.p.x, top/2, q.p.z, '#55448a', ry); lb.box(3, 1, 3, q.p.x, top, q.p.z, '#3a2d5c', ry); gb.sph(0.9, q.p.x, top + 1.3, q.p.z, GRN, 1, 1, true);
          lb.add('cyl6', 0.22, 15, 0.22, q.p.x - q.t.x*(ds < 0 ? -6 : 6), q.p.y + 8.6, q.p.z - q.t.z*(ds < 0 ? -6 : 6), '#b98cff', (ds < 0 ? 1 : -1)*0.9, ry, 0);   // a cable, hanging loose
          gb.box(0.3, top - q.p.y - 3, 0.3, q.p.x + q.n.x*sd*1.3, q.p.y + (top - q.p.y)/2, q.p.z + q.n.z*sd*1.3, GRN, ry);
        }); });
      });

      // ---- the city: blocks of purple buildings with lit windows; every third one has been smashed
      function building(x, z, w, d, h, ry, smashed){
        var lb = LB(x, z), gb = GB(x, z), wc = WALL[Math.floor(rnd()*5)], cs = Math.cos(ry), sn = Math.sin(ry), gl = [GRN, '#b98cff', '#ffe08a', LIME][Math.floor(rnd()*4)], f, e;
        lb.box(w, h, d, x, h/2, z, wc, ry);
        if(smashed){ lb.add('box', w*0.9, h*0.34, d*0.9, x + cs*w*0.16, h + h*0.1, z - sn*w*0.16, wc, 0.1, ry, 0.34); for(e = 0; e < 5; e++) lb.add('cone', w*0.16, h*0.16, w*0.16, x + cs*(e - 2)*w*0.2, h + h*0.06, z - sn*(e - 2)*w*0.2, wc, 0, e, (e - 2)*0.12); gb.add('box', 0.5, h*0.7, 0.3, x + sn*(d/2 + 0.1), h*0.55, z + cs*(d/2 + 0.1), GRN, 0, ry, 0.5); gb.add('box', 0.5, h*0.5, 0.3, x - sn*(d/2 + 0.1), h*0.5, z - cs*(d/2 + 0.1), GRN, 0, ry, -0.4); }
        else { lb.box(w*0.6, 2, d*0.6, x, h + 1, z, '#2c2146', ry); gb.sph(0.5, x, h + 2.6, z, '#ff5ca8', 1, 1, true); }
        for(f = 4; f < h - 2; f += 4.5) gb.box(w + 0.24, 1.5, d + 0.24, x, f, z, gl, ry);   // rows of lit windows on all four sides
      }
      var made = 0, tries = 0;
      while(made < 46 && tries++ < 1400){
        var bx = cx + (rnd()*2 - 1)*250, bz = cz + (rnd()*2 - 1)*225, w = 11 + rnd()*9, d = 11 + rnd()*9, rr = Math.hypot(w, d)/2 + 1.5, dd = tr.distTo(bx, bz);
        if(dd > 95 || !place(bx, bz, rr)) continue;
        building(bx, bz, w, d, 13 + rnd()*26 + (dd > 50 ? 12 : 0), rnd()*PI, made % 3 === 1); made++;
      }
      // field craters, green puddles and loose rubble
      for(i = 0, tries = 0; i < 14 && tries < 400; tries++){ var x1 = cx + (rnd()*2 - 1)*210, z1 = cz + (rnd()*2 - 1)*190; if(tr.distTo(x1, z1) < 80 && crater(x1, z1, 4 + rnd()*5)) i++; }
      for(i = 0, tries = 0; i < 16 && tries < 400; tries++){ var x2 = cx + (rnd()*2 - 1)*210, z2 = cz + (rnd()*2 - 1)*190, r2 = 2.5 + rnd()*3.5; if(tr.distTo(x2, z2) < 70 && place(x2, z2, r2)){ GB(x2, z2).cyl(r2, 0.08, x2, 0.04, z2, i % 2 ? GRN : '#2fb83c'); i++; } }
      for(i = 0, tries = 0; i < 90 && tries < 1500; tries++){ var x3 = cx + (rnd()*2 - 1)*210, z3 = cz + (rnd()*2 - 1)*190, s3 = 0.8 + rnd()*1.8; if(tr.distTo(x3, z3) < 60 && clear(x3, z3, s3)){ LB(x3, z3).add('box', 1.5*s3, 1*s3, 1.2*s3, x3, 0.35*s3, z3, WALL[i % 5], rnd()*0.6, rnd()*6, rnd()*0.6); if(i % 5 === 0) GB(x3, z3).add('cone', 0.4*s3, 1.6*s3, 0.4*s3, x3 + s3, 0.7*s3, z3, GRN, 0.2, 0, 0.3); i++; } }

      // ---- street lamps that wobble (two meshes for all of them: posts, and lamps that glow)
      var lamps = [];
      for(var f3 = 0.02; f3 < 1; f3 += 0.042){ var sd3 = Math.round(f3*1000) % 2 ? 1 : -1, ql = tr.at(f3*L, sd3*(hw + sh + 3.6), 0), qi = S[ql.i]; if(qi.bridge || qi.tun || ql.p.y > 0.7 || tr.distTo(ql.p.x, ql.p.z) < hw + sh + 3.2) continue; lamps.push({x:ql.p.x, y:ql.p.y, z:ql.p.z, ry:Math.atan2(-ql.n.x*sd3, -ql.n.z*sd3), ph:f3*40}); }
      if(lamps.length){
        var pb = new FK.Batch(), hb = new FK.Batch();
        pb.cyl(0.2, 6.4, 0, 3.2, 0, '#2c2146', 0, 0, 0, 'cyl6').add('box', 0.22, 0.22, 2.4, 0, 6.4, 1.1, '#2c2146', -0.2, 0, 0).cyl(0.42, 0.5, 0, 0.25, 0, '#55448a', 0, 0, 0, 'cyl6');
        hb.add('sphLo', 0.62, 0.5, 0.62, 0, 6.5, 2.2, LIME, 0, 0, 0);
        var im1 = new T.InstancedMesh(pb.geometry(), FK.vcMat(), lamps.length), im2 = new T.InstancedMesh(hb.geometry(), new T.MeshBasicMaterial({vertexColors:true}), lamps.length), eu = new T.Euler(), qt = new T.Quaternion(), v1 = new T.Vector3(), one = new T.Vector3(1, 1, 1);
        im1.frustumCulled = im2.frustumCulled = false; tr.group.add(im1); tr.group.add(im2);
        var setL = function(t){ for(var li = 0; li < lamps.length; li++){ var lp = lamps[li]; eu.set(Math.sin(t*2.1 + lp.ph)*0.09, lp.ry, Math.sin(t*1.7 + lp.ph*1.3)*0.11, 'YXZ'); qt.setFromEuler(eu); _m.compose(v1.set(lp.x, lp.y, lp.z), qt, one); im1.setMatrixAt(li, _m); im2.setMatrixAt(li, _m); } im1.instanceMatrix.needsUpdate = im2.instanceMatrix.needsUpdate = true; };
        setL(0); if(!FK.reduced) tr.tick.push(function(dt, t){ setL(t); });
      }
    }
  };

  // the two indoor "skies" are painted rooms (tex/sky-parlor.webp, tex/sky-factory.webp): the picture goes four times
  // round, every second copy mirrored so the copies join without a seam, and sits as a band 52 degrees high with its
  // floor line (PAN: how far down the picture that is) on the horizon; its top line is stretched up to the top of the sky
  var PAN = {parlor:0.69, factory:0.80};
  function skyTex(def){
    if(PAN[def.sky] && has('tex/sky-' + def.sky)){
      var pt = FK.tex('tex/sky-' + def.sky + '.webp', false), span = 52, eTop = 3 + PAN[def.sky]*span, vb = 0.5 + (eTop - span)/180;
      pt.wrapS = T.MirroredRepeatWrapping; pt.wrapT = T.ClampToEdgeWrapping; pt.repeat.set(4, 180/span); pt.offset.set(0, -vb*180/span);
      return pt;
    }
    if(def.sky === 'parlor') return FK.canvasTex(512, 256, function(c){ var gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7a2a1e'); gr.addColorStop(0.5, '#c8683a'); gr.addColorStop(0.8, '#e8b06a'); gr.addColorStop(0.81, '#5a3418'); gr.addColorStop(1, '#3a2010'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
      for(var i = 0; i < 8; i++){ var x = 10 + i*64; c.fillStyle = '#f6e9c8'; c.fillRect(x, 70, 44, 90); c.fillStyle = i % 2 ? '#bfe6ff' : '#9fd0ff'; c.fillRect(x + 4, 74, 36, 82); c.fillStyle = '#f6e9c8'; c.fillRect(x + 20, 74, 4, 82); c.fillRect(x + 4, 112, 36, 4); c.fillStyle = i % 2 ? '#c8102e' : '#3fae3a'; c.beginPath(); c.moveTo(x - 6, 70); c.lineTo(x + 50, 70); c.lineTo(x + 44, 54); c.lineTo(x, 54); c.fill(); }
      for(i = 0; i < 26; i++){ c.fillStyle = ['#c8102e', '#f4f4f4', '#3fae3a'][i % 3]; c.beginPath(); c.moveTo(i*20, 20 + Math.sin(i*0.6)*6); c.lineTo(i*20 + 16, 20 + Math.sin(i*0.6 + 0.5)*6); c.lineTo(i*20 + 8, 40 + Math.sin(i*0.6)*6); c.fill(); } });
    if(def.sky === 'factory') return FK.canvasTex(512, 256, function(c){ var gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a4660'); gr.addColorStop(0.75, '#7a8ca8'); gr.addColorStop(1, '#5a6a86'); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
      for(var i = 0; i < 8; i++){ c.fillStyle = '#bfe6ff'; c.fillRect(8 + i*64, 110, 48, 60); c.fillStyle = '#5a6a86'; c.fillRect(30 + i*64, 110, 4, 60); c.fillRect(8 + i*64, 138, 48, 4); } c.fillStyle = '#f2b800'; for(i = 0; i < 26; i++){ c.save(); c.translate(i*20, 190); c.transform(1, 0, -0.6, 1, 0, 0); c.fillRect(0, 0, 10, 14); c.restore(); } });
    return has('tex/sky-' + def.sky) ? FK.tex('tex/sky-' + def.sky + '.webp', false) : FK.canvasTex(64, 128, function(c){ var gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, def.night ? '#0a0a2a' : '#3f8fe0'); gr.addColorStop(1, def.fog || '#bfe6ff'); c.fillStyle = gr; c.fillRect(0, 0, 64, 128); });
  }

  // everything that is not a kart: sky, light, ground, road, scenery
  FK.buildWorld = function(def, opt){
    opt = opt || {};
    var scene = new T.Scene(), night = !!def.night, space = def.sky === 'space';
    scene.fog = new T.Fog(def.fog || '#bfe6ff', space ? 160 : 90, space ? 520 : 330);
    scene.background = new T.Color(def.fog || '#bfe6ff');
    scene.add(new T.HemisphereLight(night ? '#b8c0ff' : '#ffffff', night ? '#4a3f70' : '#9aa48a', night ? 1.9 : 2.0));
    var sun = new T.DirectionalLight(night ? '#c8d0ff' : def.sky === 'sunset' ? '#ffd8b0' : '#fff4dc', night ? 1.2 : 2.1); sun.position.set(60, 120, 40); scene.add(sun);
    var sky = new T.Mesh(new T.SphereGeometry(600, 20, 12), new T.MeshBasicMaterial({map:skyTex(def), side:T.BackSide, fog:false, depthWrite:false}));
    sky.renderOrder = -10; scene.add(sky);
    var tr = def.shape ? FK.buildArena(def) : FK.buildTrack(def, opt);
    tr.sky = sky; tr.scene = scene; scene.add(tr.group);
    // centre and size of the track (for the map and the ground)
    var minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
    if(tr.S) tr.S.forEach(function(q){ minx = Math.min(minx, q.p.x); maxx = Math.max(maxx, q.p.x); minz = Math.min(minz, q.p.z); maxz = Math.max(maxz, q.p.z); }); else { minx = -(def.hx || def.r); maxx = -minx; minz = -(def.hz || def.r); maxz = -minz; }
    tr.box = {minx:minx, maxx:maxx, minz:minz, maxz:maxz}; tr.cz = (minz + maxz)/2;
    var gm = FK.groundMat(def);
    if(gm){
      var gs = FK.groundScale(def), pg = new T.PlaneGeometry(1500, 1500), uv = pg.attributes.uv; for(var i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5)*1500/gs, (uv.getY(i) - 0.5)*-1500/gs);
      var ground = new T.Mesh(pg, gm); ground.rotation.x = -Math.PI/2; ground.position.y = -0.05; tr.group.add(ground);
    }
    var deco = tr.deco || new FK.Batch(), glow = tr.glow || new FK.Batch(), rnd = FK.rng(def.seed || (def.name || 'x').length*977 + 13);
    if(!opt.noScenery){
      // a mirrored track keeps only the scenery that is placed along the road, so nothing ends up standing on it
      if(FK.scenery2 && FK.scenery2(def, tr, deco, glow, rnd, opt)){ /* made of the Blender props (js/props.js) */ }
      else if(def.scen && SCEN[def.scen] && (def.scen === 'smash' || !(opt.mirror && !def.shape))) SCEN[def.scen](tr, deco, glow, rnd);
      else if(def.scen || def.theme) FK.themeScenery(def.scen || def.theme, tr, deco, glow, rnd);
    }
    // the black hole: a dark ball with a bright spinning ring
    if(def.bh){
      var bx = def.bh[0]*(opt.mirror ? -1 : 1), bg = new T.Group(); bg.position.set(bx, def.bh[1], def.bh[2]);
      bg.add(new T.Mesh(new T.SphereGeometry(15, 20, 14), new T.MeshBasicMaterial({color:'#05010f', fog:false})));
      var rb = new FK.Batch(); rb.add('tor', 24, 24, 9, 0, 0, 0, '#ff9a2e', PI/2, 0, 0); rb.add('tor', 33, 33, 6, 0, 0, 0, '#b05cff', PI/2, 0, 0); rb.add('tor', 19, 19, 4, 0, 0, 0, '#fff2a0', PI/2, 0, 0);
      for(var k = 0; k < 14; k++){ var an = k*0.45; rb.add('sphLo', 1.2, 0.5, 2.6, Math.cos(an)*(26 + k % 3*5), 0, Math.sin(an)*(26 + k % 3*5), '#ffffff', 0, -an, 0); }
      var ring = rb.mesh(new T.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0.85, fog:false})); ring.rotation.z = 0.28; bg.add(ring); tr.group.add(bg);
      tr.bh = {x:bx, z:def.bh[2]}; tr.tick.push(function(dt){ ring.rotation.y -= dt*0.5; });
    }
    // Uncle Courtnee stands by the start line of every track, in a different costume each time
    if(!def.shape && !opt.noScenery){
      var ci = Math.max(0, FK.TRACKS.indexOf(def)), o = tr.at(14, -(tr.hw + (def.nowalls || def.raised ? -1.8 : 3.4)), 0);
      tr.fan = FK.billboard(tr.group, 'costume-' + (def.custom ? (def.name || '').length % 12 : ci % 12), o.p.x, o.p.y + 0.1, o.p.z, 5.4);
      if(tr.fan){ var y0 = tr.fan.position.y; tr.tick.push(function(dt, t){ tr.fan.position.y = y0 + Math.abs(Math.sin(t*5))*0.5; }); }
    }
    if(deco.n) tr.group.add(deco.mesh());
    if(glow.n) tr.group.add(glow.mesh(new T.MeshBasicMaterial({vertexColors:true})));
    return tr;
  };
  // custom tracks (and mirrored ones): light scenery by theme, placed only where the road is not
  FK.smashCity = SCEN.smash;   // js/props.js adds the Blender props to it
  FK.themeScenery = function(th, tr, b, g, rnd){
    var mc = ['#5dd6ff', '#b05cff', '#ff5ca8', '#5dff9a'];
    if(th === 'backyard' || th === 'playground' || th === 'launch') scatter(tr, rnd, 60, tr.hw + 12, 90, 220, function(x, z, r){ if(r() < 0.5) P.tree(b, x, z, 1.2 + r()); else P.bush(b, x, z, 1 + r(), r() < 0.3 ? '#8e5bd6' : '#3f9a3a'); });
    else if(th === 'dino'){ scatter(tr, rnd, 40, tr.hw + 8, 90, 220, function(x, z, r){ if(r() < 0.5) P.cactus(b, x, z, 0.9 + r()*0.7); else P.bone(b, x, z, 3 + r()*4, r()*6); }); scatter(tr, rnd, 3, tr.hw + 20, 60, 150, function(x, z, r){ P.skull(b, x, z, 1.4, r()*6); }); scatter(tr, rnd, 10, tr.hw + 40, 150, 260, function(x, z, r){ P.mesa(b, x, z, 12 + r()*12, 12 + r()*18); }); }
    else if(th === 'pirate'){ scatter(tr, rnd, 50, tr.hw + 9, 90, 220, function(x, z, r){ P.palm(b, x, z, 1.2 + r()*0.7); }); scatter(tr, rnd, 30, tr.hw + 6, 40, 200, function(x, z, r){ b.cyl(1, 1.8, x, 0.9, z, '#8a5630'); }); }
    else if(th === 'blizzard'){ scatter(tr, rnd, 80, tr.hw + 12, 120, 240, function(x, z, r){ P.pine(b, x, z, 1.2 + r(), true); }); scatter(tr, rnd, 8, tr.hw + 10, 30, 200, function(x, z, r){ P.snowman(b, x, z, 1 + r()*0.4); }); }
    else if(th === 'volcano'){ scatter(tr, rnd, 70, tr.hw + 7, 80, 240, function(x, z, r){ var s = 1 + r()*2.4; b.add('sphLo', 1.6*s, 1.4*s, 1.5*s, x, 0.6*s, z, ['#3a2a26', '#4a3630', '#2a201c'][Math.floor(r()*3)], 0, r()*6, 0); }); scatter(tr, rnd, 20, tr.hw + 10, 60, 220, function(x, z, r){ g.cyl(3 + r()*4, 0.16, x, 0.1, z, r() < 0.5 ? '#ff6a1a' : '#ffa02e'); }); scatter(tr, rnd, 3, tr.hw + 50, 140, 260, function(x, z, r){ b.add('cone', 40, 46, 40, x, 20, z, '#3a2a26'); g.cyl(9, 2, x, 43, z, '#ff7a1a'); }); }
    else if(th === 'cave'){ scatter(tr, rnd, 50, tr.hw + 7, 60, 220, function(x, z, r){ P.mushroom(b, g, x, z, 0.8 + r()*2, mc[Math.floor(r()*4)]); }); scatter(tr, rnd, 60, tr.hw + 6, 80, 220, function(x, z, r){ P.crystal(g, x, z, 0.8 + r()*1.6, mc[Math.floor(r()*4)]); }); scatter(tr, rnd, 60, tr.hw + 8, 110, 240, function(x, z, r){ var s = 1 + r()*2.6; b.cone(1.6*s, 5*s, x, 2.5*s, z, '#3a2462'); }); }
    else if(th === 'pizza'){ scatter(tr, rnd, 7, tr.hw + 16, 80, 160, function(x, z, r){ P.pizza(b, x, z, 9 + r()*5, 0.2); }); scatter(tr, rnd, 8, tr.hw + 8, 60, 170, function(x, z, r){ P.cup(b, x, z, 1 + r()*0.4); }); }
    else if(th === 'factory'){ scatter(tr, rnd, 16, tr.hw + 8, 50, 190, function(x, z, r){ P.arm(b, g, x, z, r()*6, 1.2 + r()*0.8); }); scatter(tr, rnd, 46, tr.hw + 6, 60, 190, function(x, z, r){ P.crate(b, x, z, 2 + r()*2.4, ['#c98a4b', '#1f6fe0', '#f2b800'][Math.floor(r()*3)], r()*3); }); }
    else if(th === 'moon'){ scatter(tr, rnd, 40, tr.hw + 10, 90, 220, function(x, z, r){ P.crater(b, x, z, 3 + r()*7); }); scatter(tr, rnd, 50, tr.hw + 8, 100, 220, function(x, z, r){ P.rock(b, x, z, 0.8 + r()*2, '#9d9fab'); }); b.sph(60, -260, 130, -200, '#2a6fd8', 1, 1); scatter(tr, rnd, 2, tr.hw + 20, 60, 160, function(x, z){ P.dome(b, g, x, z, 9); }); }
    else if(th === 'cosmic'){ P.planet(b, -230, 70, -170, 46, '#e8a04a', '#c9b38a'); P.planet(b, 250, 20, 80, 34, '#3f7fe0'); for(var i = 0; i < 40; i++){ var a = rnd()*6.28, r = 80 + rnd()*200; b.add('sphLo', 2 + rnd()*3, 2, 2 + rnd()*2, Math.cos(a)*r, -30 + rnd()*40, Math.sin(a)*r, '#7a7388', rnd()*6, rnd()*6, 0); } for(i = 0; i < 40; i++){ var a2 = rnd()*6.28, r2 = 60 + rnd()*200; g.add('sphLo', 0.6, 0.6, 0.6, Math.cos(a2)*r2, -20 + rnd()*100, Math.sin(a2)*r2, ['#fff6a0', '#a0e8ff', '#ffb0e0'][i % 3], 0, 0, 0); } }
  };

  // ---- battle arenas: a flat floor with a wall round it and a few things to drive round
  FK.buildArena = function(def){
    var tr = {def:def, arena:true, group:new T.Group(), lowg:!!def.lowg, items:[], obs:[], tick:[], hw:8, w:16};
    var FT = {asphalt:['asphalt', '#5a5f68'], cheese:['cheese', '#f2b83a'], moon:['moon', '#b9bcc6'], metal:['metal', '#8d96a4']}[def.floor] || ['asphalt', '#5a5f68'];
    var fm = has('tex/' + FT[0]) ? new T.MeshLambertMaterial({map:FK.tex('tex/' + FT[0] + '.webp')}) : new T.MeshLambertMaterial({color:FT[1]});
    var b = new FK.Batch(), g = new FK.Batch(), i, WC = def.night ? ['#b05cff', '#9dff3b'] : ['#ff7a1a', '#f4f4f4'];
    if(def.shape === 'round'){
      var cg = new T.CircleGeometry(def.r + 1, 40), uv = cg.attributes.uv, rep = def.floor === 'metal' ? 7 : 3; for(i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*rep, uv.getY(i)*rep);
      var fl = new T.Mesh(cg, fm); fl.rotation.x = -Math.PI/2; tr.group.add(fl);
      for(i = 0; i < 40; i++){ var a = i/40*Math.PI*2; (def.night ? g : b).box((def.r + 1.2)*0.164, 1.3, 1, Math.cos(a)*(def.r + 1.2), 0.65, Math.sin(a)*(def.r + 1.2), WC[i % 2], -a + Math.PI/2); }
      if(def.floor !== 'cheese') b.cyl(def.r + 2, 6, 0, -3.05, 0, def.floor === 'metal' ? '#5a626c' : '#8d8f98');
    } else {
      var pg2 = new T.PlaneGeometry(def.hx*2 + 2, def.hz*2 + 2), uv2 = pg2.attributes.uv; for(i = 0; i < uv2.count; i++) uv2.setXY(i, uv2.getX(i)*def.hx/6, uv2.getY(i)*def.hz/6);
      var fl2 = new T.Mesh(pg2, fm); fl2.rotation.x = -Math.PI/2; fl2.position.y = 0.02; tr.group.add(fl2);
      for(i = -def.hx; i < def.hx; i += 6){ b.box(6, 1.3, 1, i + 3, 0.65, -def.hz - 1.2, WC[(i/6 & 1)]); b.box(6, 1.3, 1, i + 3, 0.65, def.hz + 1.2, WC[1 - (i/6 & 1)]); }
      for(i = -def.hz; i < def.hz; i += 6){ b.box(1, 1.3, 6, -def.hx - 1.2, 0.65, i + 3, WC[(i/6 & 1)]); b.box(1, 1.3, 6, def.hx + 1.2, 0.65, i + 3, WC[1 - (i/6 & 1)]); }
    }
    // round obstacles: [x, z, r, kind]
    var O = def.id === 'driveway' ? [[-20, -10, 4.2, 'car'], [20, 12, 4.2, 'car'], [0, 22, 2.2, 'bin'], [0, -22, 2.2, 'bin'], [-32, 20, 2.2, 'bin'], [32, -20, 2.2, 'bin']]
      : def.id === 'pan' ? [[-18, 0, 3.4, 'pep'], [18, 0, 3.4, 'pep'], [0, 20, 2.6, 'olive'], [0, -20, 2.6, 'olive'], [-22, 22, 2.4, 'shroom'], [22, -22, 2.4, 'shroom']]
      : def.id === 'station' ? [[0, 0, def.hub, 'hub'], [-32, 0, 2.4, 'pod'], [32, 0, 2.4, 'pod'], [0, 32, 2.4, 'pod'], [0, -32, 2.4, 'pod']]
      : [[-18, -14, 5, 'crater'], [16, 18, 5, 'crater'], [20, -20, 3.4, 'rock'], [-20, 20, 3.4, 'rock']];
    O.forEach(function(o){
      tr.obs.push({x:o[0], z:o[1], r:o[2]});
      if(o[3] === 'car'){ b.box(5, 1.6, 7.6, o[0], 1.2, o[1], '#1f6fe0', 0.3); b.box(4.4, 1.4, 3.8, o[0], 2.6, o[1], '#9fd0ff', 0.3); for(var k = 0; k < 4; k++) b.add('cyl', 0.8, 0.6, 0.8, o[0] + (k % 2 ? 2.4 : -2.4), 0.8, o[1] + (k < 2 ? 2.4 : -2.4), '#22262c', 0, 0.3, Math.PI/2); }
      else if(o[3] === 'bin'){ b.cyl(1.8, 3.2, o[0], 1.6, o[1], '#2f7d3a'); b.cyl(1.95, 0.3, o[0], 3.3, o[1], '#3f9a4a'); }
      else if(o[3] === 'pep'){ b.cyl(o[2], 1.6, o[0], 0.8, o[1], '#c8281e'); b.cyl(o[2]*0.8, 1.7, o[0], 0.85, o[1], '#d8402e'); }
      else if(o[3] === 'olive'){ b.sph(o[2], o[0], o[2]*0.8, o[1], '#3a2a22', 0.8, 1); b.cyl(o[2]*0.4, 0.3, o[0], o[2]*1.6, o[1], '#c8281e'); }
      else if(o[3] === 'shroom'){ b.cyl(o[2]*0.5, 2, o[0], 1, o[1], '#e8e0d0'); b.add('dome', o[2], o[2]*0.8, o[2], o[0], 1.8, o[1], '#b9a48a'); }
      else if(o[3] === 'pod'){ b.cyl(o[2]*0.8, 3, o[0], 1.5, o[1], '#cfd6e0'); g.sph(o[2]*0.7, o[0], 3.4, o[1], '#5dd6ff', 0.8, 1); }
      else if(o[3] === 'crater'){ b.add('tor', o[2], o[2], 3.4, o[0], 0.2, o[1], '#9d9fab', Math.PI/2, 0, 0); b.add('sphLo', o[2]*0.8, 2.6, o[2]*0.8, o[0], 0.6, o[1], '#8d8f98', 0, 0, 0); }
      else if(o[3] === 'rock') P.rock(b, o[0], o[1], 2.6, '#8d8f98');
    });
    // item box spots and start places
    var R = def.shape === 'round' ? def.r*(def.hub ? 0.66 : 0.62) : Math.min(def.hx, def.hz)*0.74, RX = def.shape === 'round' ? R : def.hx*0.74, inner = def.hub ? 0.9 : 0.55;
    for(i = 0; i < 8; i++){ var a2 = i/8*Math.PI*2 + 0.39; tr.items.push({x:Math.cos(a2)*RX*(i % 2 ? inner : 1), z:Math.sin(a2)*R*(i % 2 ? inner : 1)}); }
    tr.spawn = function(slot){ var a3 = slot/4*Math.PI*2 + Math.PI/4, rx = def.shape === 'round' ? def.r*0.8 : def.hx*0.82, rz = def.shape === 'round' ? def.r*0.8 : def.hz*0.8; return {x:Math.cos(a3)*rx, y:0, z:Math.sin(a3)*rz, h:Math.atan2(-Math.cos(a3), -Math.sin(a3)) + (def.hub ? 1.1 : 0)}; };
    tr.deco = b; tr.glow = g;
    return tr;
  };
})();
