// ELI: RUN FOR THE PLANET - the 20 courses (and the endless one), each built from the course engine.
'use strict';
(function(){
  var PR = EL.PR, PI = Math.PI, B = {};
  function U(r, a, b){ return a + (b - a)*r(); }
  function pk(r, arr){ return arr[(r()*arr.length) | 0]; }
  function free(C, s, lat, ds, dl){ var o = C.obs; for(var i = 0; i < o.length; i++){ if(Math.abs(o[i].s0 - s) < ds + o[i].l && Math.abs(o[i].lat0 - lat) < dl + o[i].w) return false; } return !C.isGap(s) && !C.isGap(s - 8) && !C.isGap(s + 6); }
  // one obstacle about every `every` metres between s0 and s1 at a free spot; o may be a function(i) giving options
  function scatter(C, r, types, s0, s1, every, o, margin){
    var k = 0; for(var s = s0 + U(r, 0, every*0.5); s < s1; s += every*U(r, 0.7, 1.3), k++){
      var type = typeof types === 'string' ? types : pk(r, types), w = C.width(s), d = EL.OB[type], oo = typeof o === 'function' ? o(k, type) : o, hw = (oo && oo.w) || d.w;
      for(var tries = 0; tries < 6; tries++){ var lat = U(r, -(w - hw - (margin || 0.2)), w - hw - (margin || 0.2)); if(free(C, s, lat, 5, hw + 0.4)){ C.ob(type, s, lat, oo); break; } }
    }
  }
  var AUT = [[0xe8742a, 0xf2a03a], [0xd4402a, 0xe8642a], [0xf2c230, 0xf2d85a], [0xc8581a, 0xe88a2a]];

  // ================= PART 1: THE REAL RACE =================
  B.track = function(C, r){
    C.oval(100, 100); var W = 4.9, i;
    C.lay({tex:'track', w:W, ground:'grass', lines:[-4.9, -3.675, -2.45, -1.225, 0, 1.225, 2.45, 3.675, 4.9], sky:'day', fog:[0xcfe8ff, 220, 1300]});
    [[352, 46], [2, 46]].forEach(function(z){ C.prop(z[0], W + 3, function(b){ PR.bleacher(b, -1, 0, z[1], 6, r, 0x5a7ac8); }); });
    C.prop(0, W + 22, function(b){ PR.tower(b, -1, 12, 9, 46, 0xb8643a, 0xcfe8ff); b.box(13, 0.6, 47, -6, 9.3, 0, 0xe8e0d0); });
    for(i = 0; i < 400; i += 18){ if(i > 330 || i < 70) continue; (function(i){ C.prop(i, W + 9 + U(r, 0, 12), function(b){ PR.tree(b, 0, 0, U(r, 0.9, 1.5), 0x3fa83a, pk(r, [0x58c048, 0xf08aa8, 0x58c048])); }); })(i); }
    C.prop(0, -31.8, function(b){ [-46, 46].forEach(function(z){ b.cyl(0.12, 3, 0, 1.5, z, 0xffd21f); b.box(5.6, 0.14, 0.14, 0, 3, z, 0xffd21f); b.cyl(0.1, 4, 2.8, 5, z, 0xffd21f); b.cyl(0.1, 4, -2.8, 5, z, 0xffd21f); });
      for(var z = -40; z <= 40; z += 10) b.box(40, 0.02, 0.25, 0, 0.0, z, 0xffffff); b.box(0.25, 0.02, 92, 20, 0, 0, 0xffffff); b.box(0.25, 0.02, 92, -20, 0, 0, 0xffffff); });
    for(i = 0; i < 8; i++) (function(i){ C.prop(i*50 + 25, W + 5, function(b){ PR.flag(b, 0, 0, pk(r, [0xe03a3a, 0x2a6ae0, 0xffd21f]), 4); }); })(i);
    C.laces(20, 8, -1.2); C.laces(58, 14, -4.2, {gap:3}); C.laces(160, 10, 0, {wave:1.5}); C.laces(262, 12, -4.2, {gap:3}); C.laces(340, 8, 1.2);
    C.pick('box', 110, -3); C.pick('box', 110, 0); C.pick('box', 110, 3); C.pick('box', 300, -2); C.pick('box', 300, 2);
    C.hints = [{s:6, t:'Steer left and right to change lanes'}, {s:52, t:'Run on the INSIDE of the turn: it is shorter!'}, {s:150, t:'Hold SPRINT to go faster. Watch your stamina bar!'}, {s:215, t:'Run right behind someone to DRAFT and save stamina'}, {s:320, t:'Last straight: SPRINT for the line!'}];
    C.noAuto = true;
  };

  B.xc = function(C, r){
    C.sec(60).sec(60, 60, 4).sec(80, 0, 5).sec(60, -50, -2).sec(60, 0, -5).sec(50, 30, 2).sec(40).sec(80, -70, 0).sec(60, 0, 3).sec(60, 40, 2).sec(80, 0, -6).sec(50, -30, -1).sec(40, 20, 0).sec(120, 0, -2);
    var W = 4.5;
    C.lay({tex:'trail', w:W, shoulder:'grass', shoulderW:46, farGround:0x58a838, farY:9, sky:'day', fog:[0xd8ecff, 170, 900]});
    C.sides(4, C.len + 60, 13, 3, function(b, sd, k){ var a = pk(r, AUT); if(r() < 0.8) PR.tree(b, -sd*U(r, 0, 16), U(r, -4, 4), U(r, 0.9, 1.7), a[0], a[1]); if(r() < 0.4) PR.bush(b, -sd*U(r, -1.5, 3), U(r, -5, 5), U(r, 0.7, 1.2), pk(r, [0xd8642a, 0x3f9a3a])); if(r() < 0.25) b.add('rock', 0.9, 0.6, 0.9, -sd*U(r, 0, 6), 0.3, U(r, -4, 4), 0x8a8a8a); });
    C.sides(30, C.len, 40, 0.5, function(b, sd, k){ PR.flag(b, 0, 0, (k + (sd > 0 ? 1 : 0)) % 2 ? 0xe03a3a : 0xffd21f, 2.6); });
    [[380, 1.6], [742, 1.4]].forEach(function(c){ C.ob('water', c[0], 0, {w:W + 0.3, l:c[1]}); C.sides(c[0], c[0] + 1, 5, 3, function(b, sd){ b.box(60, 0.05, c[1]*2, -sd*30, -0.02, 0, 0x3a9ae8); b.add('rock', 1, 0.6, 0.8, -sd*-1.6, 0.2, -c[1] - 0.6, 0x8a8a8a); b.add('rock', 0.8, 0.5, 0.8, -sd*-1.2, 0.2, c[1] + 0.7, 0x7a7a7a); }); C.laces(c[0] - 4, 5, 0, {arc:1.2, gap:2}); });
    [[100, -1.5, 2], [150, 2.2, 1.6], [235, 0, 2.2], [300, -2.4, 1.8], [470, 1.5, 2.4], [540, -1.8, 2], [630, 2.3, 1.8], [690, -0.5, 2.2], [820, 1.8, 2]].forEach(function(p){ C.ob('puddle', p[0], p[1], {w:p[2], l:p[2]*1.3}); });
    [[125, 2.2], [200, -2.2], [270, 2.2], [345, -2.0], [450, -2.3], [520, 2.2], [600, -2.2], [665, 2.3], [790, -2.2], [850, 2.2]].forEach(function(p){ C.ob('log', p[0], p[1], {w:2.2}); });
    scatter(C, r, 'rock', 60, 860, 70);
  };

  B.hurdles = function(C, r){
    C.sec(300); var W = 4.9, lanes = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2], i;
    C.lay({tex:'track', w:W, ground:'grass', lines:[-4.9, -3.5, -2.1, -0.7, 0.7, 2.1, 3.5, 4.9], sky:'day', fog:[0xcfe8ff, 200, 1200]});
    for(i = 0; i < 11; i++){ var s = 34 + i*22; C.row('hurdle', s, lanes, {w:0.68}); if(i % 2 === 0) C.laces(s - 3.2, 4, lanes[(i*3 + 1) % 7], {arc:1.0, gap:2.1}); }
    for(i = -40; i < 380; i += 46) (function(i){ [-1, 1].forEach(function(sd){ C.prop(i, sd*(W + 4), function(b){ PR.bleacher(b, -sd, 0, 44, 9, r, sd > 0 ? 0x4a8a5a : 0x5a7ac8); }); }); })(i);
    C.sides(0, 300, 30, 2.4, function(b, sd, k){ PR.flag(b, 0, 0, pk(r, [0x3bb54a, 0x2a6ae0, 0xffd21f]), 5); });
    C.pick('box', 20, -2.8); C.pick('box', 20, 2.8); C.pick('box', 20, 0); C.pick('box', 155, -1.4); C.pick('box', 155, 1.4);
    C.hints = [{s:10, t:'JUMP just before each hurdle!'}];
    C.noAuto = true;
  };

  B.town = function(C, r){
    C.sec(120).sec(24, 90).sec(140).sec(24, -90).sec(160).sec(24, -90).sec(120).sec(24, 90).sec(150).sec(24, 90).sec(130).sec(24, -90).sec(136);
    var W = 5, cols = [0xf2e0c0, 0xd8e8f0, 0xf0c8b8, 0xc8e0b8, 0xf8f0d0, 0xe0c8e8];
    C.lay({tex:'road', w:W, shoulder:'roof', shoulderTint:0xe8e4dc, shoulderW:3, ground:'grass', lines:[0], dash:true, lineColor:0xffe680, sky:'day', fog:[0xd8ecff, 180, 1000]});
    C.sides(8, C.len + 80, 17, 5, function(b, sd, k, s){ if(Math.abs(C.curv(s)) > 0.01 || Math.abs(C.curv(s + 14)) > 0.01 || Math.abs(C.curv(s - 14)) > 0.01) { PR.tree(b, -sd*6, 0, 1.2); return; }
      PR.house(b, -sd, U(r, 8, 11), U(r, 4.5, 7), U(r, 9, 12), pk(r, cols), pk(r, [0x8a3a2a, 0x4a5a6a, 0x6a4a3a])); PR.tree(b, -sd*-1.5, 8.5, U(r, 0.8, 1.1)); if(k % 2) PR.lamp(b, sd, 0xfff2b0); });
    C.sides(40, C.len, 50, 3.4, function(b, sd, k){ [0xe03a3a, 0xffd21f, 0x2a6ae0].forEach(function(c, j){ b.sph(0.35, -sd*(j*0.3 - 0.3), 2.4 + j*0.35, j*0.2, c); }); b.cyl(0.02, 2.4, 0, 1.2, 0, 0xffffff); });
    [150, 330, 520, 700, 900].forEach(function(s, i){ var side = i % 2 ? 1 : -1; for(var k = 0; k < 6; k++) C.ob('cone', s + k*3.2, side*(W - 0.6 - k*0.55)); C.ob('barrier', s + 26, -side*2.4, {w:2.2}); C.laces(s + 20, 5, side*2.2, {arc:0}); });
    [[250, -3.8], [430, 3.8], [640, -3.8], [820, 3.8], [1000, -3.6]].forEach(function(p){ C.ob('cart', p[0], p[1], {rot:PI/2}); });
    scatter(C, r, 'cone', 60, 1040, 55);
  };

  B.state = function(C, r){
    C.oval(100, 100); var W = 4.9, i;
    C.lay({tex:'track-blue', w:W, ground:'grass', groundTint:0x7a9a8a, laps:2, lines:[-4.9, -3.675, -2.45, -1.225, 0, 1.225, 2.45, 3.675, 4.9], sky:'none', stars:true, fog:[0x0c1436, 160, 900], amb:[0xa8b8ff, 0x303850, 1.5], sun:[0xfff4d8, 1.5]});
    for(i = 0; i < 400; i += 10) (function(i){ C.prop(i, W + 4, function(b){ PR.bleacher(b, -1, -5.2, 5.2, 10, r, 0x2a3a7a); }); })(i);
    [40, 160, 240, 360].forEach(function(s){ C.prop(s, W + 18, function(b){ b.cyl(0.4, 26, 0, 13, 0, 0x6a7078); b.box(1, 3, 7, 0, 27, 0, 0x3a4048); }); C.prop(s, W + 17.3, function(b){ for(var y = 0; y < 3; y++) for(var z = 0; z < 6; z++) b.sph(0.4, 0.3, 26 + y, -2.9 + z*1.15, 0xfffbe0); }, true); });
    C.prop(0, -31.8, function(b){ b.box(14, 8, 1, 0, 10, 0, 0x1a2450, PI/2); b.cyl(0.3, 6, 0, 3, 3, 0x6a7078); b.cyl(0.3, 6, 0, 3, -3, 0x6a7078); });
    C.prop(0, -31.0, function(b){ b.box(13, 7, 0.2, 0, 10, 0, 0xf2c230, PI/2); b.box(4, 4, 0.3, 0, 10, 0, 0x1a2450, PI/2); }, true);
    C.laces(30, 8, -3.6); C.laces(60, 14, -4.2, {gap:3}); C.laces(170, 10, 0, {wave:2}); C.laces(262, 12, -4.2, {gap:3}); C.laces(350, 8, 2);
    C.pick('box', 120, -3); C.pick('box', 120, 0); C.pick('box', 120, 3); C.pick('box', 320, -2.4); C.pick('box', 320, 2.4);
    C.noAuto = true;
  };

  // ================= PART 2: THE BIG CITY =================
  B.bridge = function(C, r){
    C.sec(100).sec(300, 0, 10).sec(200).sec(300, 0, -10).sec(100); var W = 7, i;
    C.lay({tex:'road', w:W, lines:[0], dash:true, skirt:{d:2.5, c:0x8a2a1a, out:0.6}, farGround:0x3a7ac8, farY:46, sky:'city', fog:[0xffc8a0, 170, 1100], amb:[0xffe8d0, 0x806858, 1.5], side:-0.9});
    C.sides(0, C.len + 80, 6, 0.35, function(b, sd, k){ b.box(0.2, 1.2, 0.2, 0, 0.6, 0, 0xc83a22); b.box(0.12, 0.12, 6, 0, 1.15, 3, 0xc83a22); b.box(0.08, 0.08, 6, 0, 0.6, 3, 0xc83a22); });
    [300, 700].forEach(function(s){ C.prop(s, 0, function(b){ [-1, 1].forEach(function(sd){ b.box(2.2, 70, 3, sd*(W + 1.8), 10, 0, 0xc83a22); }); [14, 28, 43].forEach(function(y){ b.box(W*2 + 5, 2.2, 2.6, 0, y, 0, 0xc83a22); });
        [-1, 1].forEach(function(sd){ for(var k = 1; k < 9; k++){ var d = k*22, top = 44 - 42*Math.sqrt(k/9); [-1, 1].forEach(function(dir){ b.box(0.12, top, 0.12, sd*(W + 0.9), top/2 + 1, dir*d, 0x8a2a1a); }); } }); }); });
    for(i = 0; i < 26; i++) (function(i){ var sd = i % 2 ? 1 : -1; C.prop(C.len + 10 + (i % 5)*26, sd*(W + 12 + (i*37 % 60)), function(b){ PR.tower(b, -sd, U(r, 12, 20), U(r, 30, 100), U(r, 12, 20), pk(r, [0x7a8aa8, 0x9aa8c0, 0x5a6a8a, 0xb8a898]), 0xffe8a0); }, false, -42); })(i);
    for(i = 0; i < 46; i++){ var s = 34 + i*19.5 + U(r, -5, 5), lat = U(r, -W + 0.8, W - 0.8); C.jogger(s, lat, U(r, 4.4, 6.2), i); }
    for(i = 0; i < 9; i++) C.laces(70 + i*100, 6, U(r, -5, 5), {dlat:U(r, -0.5, 0.5)});
  };

  B.downtown = function(C, r){
    C.sec(160).sec(30, -90).sec(200).sec(30, 90).sec(240).sec(30, 90).sec(180).sec(30, -90).sec(200); var W = 6;
    var cross = [90, 262, 345, 480, 610, 728, 800, 965, 1030];
    C.lay({tex:'road', w:W, shoulder:'roof', shoulderTint:0xd8d4cc, shoulderW:3.5, ground:'road', groundTint:0xb0b0b0, lines:[0], dash:true, lineColor:0xffe680, sky:'city', fog:[0xffd8b8, 150, 800], amb:[0xffe8d8, 0x807068, 1.5]});
    function nearCross(s){ for(var i = 0; i < cross.length; i++) if(Math.abs(cross[i] - s) < 11) return true; return false; }
    C.sides(6, C.len + 80, 16, 4, function(b, sd, k, s){ if(nearCross(s) || Math.abs(C.curv(s)) > 0.01 || Math.abs(C.curv(s + 14)) > 0.01 || Math.abs(C.curv(s - 14)) > 0.01) return;
      PR.tower(b, -sd, U(r, 10, 16), U(r, 14, 55), 15, pk(r, [0x9a6a5a, 0x7a8aa8, 0xb8a898, 0x8a5a4a, 0x5a6a8a, 0xc8b8a0]), pk(r, [0x9fd8ff, 0xffe8a0])); if(k % 2 === 0) b.box(3, 0.2, 5, -sd*-1.5, 3, 0, pk(r, [0xe03a3a, 0x2a8a4a, 0x2a6ae0])); if(k % 3 === 0) PR.lamp(b, sd); });
    cross.forEach(function(s, i){ C.prop(s, 0, function(b){ for(var x = -W + 0.6; x < W; x += 1.2){ b.box(0.6, 0.02, 3, x, 0.02, -5.5, 0xffffff); b.box(0.6, 0.02, 3, x, 0.02, 5.5, 0xffffff); } b.box(120, 0.03, 8, 0, -0.03, 0, 0x4a4d54); });
      C.ob('taxi', s, 0, {mv:{kind:'drive', amp:W + 5, sp:U(r, 0.2, 0.3), ph:U(r, 0, 2)}}); });
    [[40, 4.4], [130, -4.4], [215, 4.4], [300, -4.4], [420, 4.4], [530, -4.4], [660, 4.4], [760, -4.4], [880, 4.4], [1000, -4.4]].forEach(function(p){ C.ob('cart', p[0], p[1], {rot:PI/2}); });
    [[60, -1.5], [180, 1.8], [240, -2.5], [390, 0.5], [445, -3], [575, 2.5], [690, -1], [850, 1.5], [920, -2.5], [1060, 0]].forEach(function(p){ C.ob('manhole', p[0], p[1]); });
    [110, 320, 500, 640, 770, 900].forEach(function(s){ C.ob('pigeons', s, U(r, -3, 3)); });
    scatter(C, r, ['cone', 'crate'], 50, 1050, 60);
  };

  B.subway = function(C, r){
    C.sec(80, 0, 0, {tex:'road', w:6}).sec(40, 0, -10, {stairs:true, tex:'stone'}).sec(300).sec(200, 0, 0, {w:1.9, tex:'moon'}).sec(160).sec(40, 0, 10, {stairs:true, tex:'stone'}).sec(180, 0, 0, {tex:'road', w:6});
    var W = 4, i;
    C.lay({tex:'ice', tint:0xe8dcc8, w:W, lines:[], ground:'road', groundTint:0xb0b0b0, groundY:10, sky:'city', fog:[0xffd8b8, 150, 800],
      skirts:[{d:-5.2, c:0xd8d4c8, from:84, to:416}, {d:-5.2, c:0xd8d4c8, from:624, to:816}, {d:9, c:0x6a6a70, from:0, to:84, out:0.2}, {d:9, c:0x6a6a70, from:812, to:1090, out:0.2}], ceil:{y:5.2, tex:'roof', tint:0x9a9aa0, from:96, to:806}, side:-0.8});
    C.env = [{s0:104, s1:800, fog:[0x20242e, 30, 260], sky:false}];
    C.gim.train = [420, 620];
    // street parts
    [[0, 76], [826, 1080]].forEach(function(z){ C.sides(z[0], z[1], 18, 2, function(b, sd, k){ PR.tower(b, -sd, 12, U(r, 16, 45), 15, pk(r, [0x9a6a5a, 0x7a8aa8, 0xb8a898]), 0x9fd8ff); }); });
    [78, 822].forEach(function(s, i){ C.prop(s, 0, function(b){ PR.gate(b, 5, 4.4, 0x2a8a4a, 0x2a8a4a); b.sph(0.6, -5.3, 5.2, 0, 0xffffff); b.sph(0.6, 5.3, 5.2, 0, 0xffffff); }); });
    // platform: tile stripes, lights, benches, pillars
    C.sides(124, 800, 8, 0.3, function(b, sd, k, s){ if(s > 412 && s < 628) return; b.box(0.1, 0.5, 8, 0, 1.6, 0, 0x2a6ae0); b.box(0.1, 0.25, 8, 0, 2.3, 0, 0x3bb54a); if(k % 3 === 0) b.box(0.12, 1.2, 2.4, 0, 3.2, 0, pk(r, [0xffd21f, 0xff8a1f, 0xff5fa2])); });
    for(i = 110; i < 800; i += 12) (function(i){ if(i > 416 && i < 624) return; C.prop(i, 0, function(b){ b.box(1.2, 0.12, 4, 0, 5.05, 0, 0xfffbe0); }, true); })(i);
    C.sides(130, 800, 30, -0.9, function(b, sd, k, s){ if(s > 400 && s < 640) return; b.box(0.9, 0.12, 2.4, 0, 0.5, 0, 0x8a5a2a); b.box(0.12, 0.6, 2.4, -sd*-0.4, 0.8, 0, 0x8a5a2a); b.box(0.1, 0.5, 0.1, 0, 0.25, 1, 0x3a4048); b.box(0.1, 0.5, 0.1, 0, 0.25, -1, 0x3a4048); });
    C.sides(120, 800, 4, -0.5, function(b, sd, k, s){ if(s > 416 && s < 624) return; b.box(0.4, 0.02, 4, 0, 0.02, 0, 0xffd21f); });
    for(i = 150; i < 400; i += 34) C.ob('pillar', i, (i/34 | 0) % 2 ? 1.6 : -1.6);
    for(i = 650; i < 780; i += 34) C.ob('pillar', i, (i/34 | 0) % 2 ? 1.6 : -1.6);
    scatter(C, r, 'crate', 140, 400, 44); scatter(C, r, 'crate', 640, 780, 44);
    // the train you run through: walls with windows, seats, roof, poles to dodge
    C.sides(420, 620, 4, 0.25, function(b, sd, k){ b.box(0.2, 1.0, 4, 0, 0.5, 0, 0xc8ced8); b.box(0.2, 0.7, 4, 0, 2.55, 0, 0xc8ced8); b.box(0.2, 1.3, 0.5, 0, 1.6, -2, 0xc8ced8); b.box(0.12, 0.3, 4, 0, 0.9, 0, 0xe03a3a); b.box(0.7, 0.45, 3.4, -sd*-0.42, 0.42, 0, 0x2a6ae0); if(k % 5 === 4) b.box(0.3, 2.9, 0.3, 0, 1.45, 2, 0x6a7078); });
    for(i = 420; i < 620; i += 4) (function(i){ C.prop(i, 0, function(b){ b.box(4.6, 0.2, 4, 0, 3.0, 2, 0xb8bec8); }); if(i % 8 === 0) C.prop(i, 0, function(b){ b.box(0.5, 0.06, 2.4, 0, 2.86, 2, 0xfffbe0); }, true); })(i);
    C.prop(420, 0, function(b){ b.box(0.9, 2.9, 0.4, -2.0, 1.45, 0, 0xe8c81f); b.box(0.9, 2.9, 0.4, 2.0, 1.45, 0, 0xe8c81f); b.box(4.6, 0.7, 0.4, 0, 3.0, 0, 0xe8c81f); });
    for(i = 436; i < 610; i += 13) C.ob('pole', i, ((i - 436)/13 | 0) % 2 ? 0.75 : -0.75);
    // tunnel lights streaming past the train windows
    var lights = new T.Group(), lb = new EL.Batch(); for(i = 0; i < 16; i++){ lb.box(0.2, 0.5, 3, 4.6, 1.7, i*14, 0xffe8a0); lb.box(0.2, 0.5, 3, -4.6, 1.7, i*14 + 7, 0x8ad8ff); }
    var lm = lb.mesh(EL.vcGlow()), A = C.at(420, 0, {}); lm.position.set(A.x, A.y, A.z); lights.add(lm); C.group.add(lights); lm.frustumCulled = false;
    C.anim = function(dt, t){ lm.position.z = A.z - ((t*34) % 14); };
    [[30, 3], [50, -3]].forEach(function(p){ C.ob('cone', p[0], p[1]); }); C.ob('barrier', 900, -2.5, {w:2}); C.ob('barrier', 960, 2.5, {w:2});
    C.laces(124, 10, 0, {wave:2}); C.laces(424, 30, 0, {gap:6, wave:0.8}); C.laces(86, 12, 0, {gap:3});
    C.hints = [{s:400, t:'Into the train! It is moving, so you get a free push. Dodge the poles!'}];
  };

  B.roof = function(C, r){
    var tot = 0, k = 0, roofs = [];
    C.sec(60); tot = 60; roofs.push([0, 60]);
    while(tot < 930){ var g = k % 3 === 2 ? 5 : 4, drop = [-1.2, -0.6, 0.5, -1.5, 0, -0.8][k % 6]; C.sec(g, 0, drop, {gap:true}); tot += g;
      var L = [48, 56, 44, 60, 52][k % 5], turn = [0, 18, -24, 0, 22, -16][k % 6]; if(tot + L > 950) L = 1000 - tot; C.sec(L, turn, 0); roofs.push([tot, tot + L]); tot += L; k++; }
    if(tot < 1000) C.sec(1000 - tot);
    var W = 4.5;
    C.lay({tex:'roof', w:W, skirt:{d:90, c:0x8a4a3a, out:0.45}, farGround:0x3a3440, farY:90, sky:'city', skyTint:0xffd8c8, fog:[0xffb890, 150, 900], amb:[0xffe0c8, 0x806060, 1.5], void:true, side:-0.8});
    C.sides(0, C.len + 80, 4, 0.2, function(b, sd, k2, s){ if(C.isGap(s) || C.isGap(s + 3)) return; b.box(0.4, 0.35, 4, 0, 0.17, 2, 0x9a5a48); });
    roofs.forEach(function(R, i){
      var a = R[0], b2 = R[1], L = b2 - a, mid = a + L/2;
      if(i > 0){ C.laces(a - 6.5, 5, 0, {arc:1.3, gap:2.2}); }
      if(L < 40) return;
      var kind = i % 4;
      if(kind === 0){ C.ob('vent', a + 16, -2.2, {w:2.1}); C.ob('vent', a + 28, 2.2, {w:2.1}); }
      else if(kind === 1){ C.ob('bar', mid - 4, 0, {w:W}); [-1, 1].forEach(function(sd){ C.prop(mid - 4, sd*(W + 2.6), function(b){ b.cyl(1.8, 3.4, 0, 3.6, 0, 0x8a5a3a); b.cone(2.0, 1.2, 0, 5.9, 0, 0x6a4028); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function(p){ b.box(0.2, 2, 0.2, p[0]*1.1, 1, p[1]*1.1, 0x4a4a52); }); b.box(4, 0.3, 4, 0, -0.15, 0, 0x7a4038); b.box(3.6, 80, 3.6, 0, -40.3, 0, 0x7a4038); }); }); }
      else if(kind === 2){ C.ob('crate', a + 14, -1.5); C.ob('crate', a + 14, 1.5); C.ob('vent', a + 27, 0, {w:1.6}); }
      else { C.ob('bar', a + 14, 0, {w:W}); C.ob('crate', a + 26, U(r, -3, 3)); }
      if(i % 2 === 1 && L > 44) C.laces(a + 8, 4, U(r, -3, 3));
    });
    for(var i = 0; i < 60; i++) (function(i){ var sd = i % 2 ? 1 : -1, s = i*18; C.prop(s, sd*(W + 9 + (i*53 % 50)), function(b){ var h = U(r, 40, 100); b.box(U(r, 8, 14), h, U(r, 8, 14), 0, -90 + h/2, 0, pk(r, [0x8a5a4a, 0x6a6a7a, 0x9a7a6a, 0x5a5a6a])); }); })(i);
    C.hints = [{s:40, t:'JUMP the gap! Sprint first for a longer jump.'}];
  };

  B.capitol = function(C, r){
    C.sec(200).sec(60, 25).sec(200).sec(60, -25).sec(300).sec(40, -20).sec(120).sec(40, 20).sec(220).sec(60, 0, 9, {stairs:true, tex:'ice'});
    var W = 7, i;
    C.lay({tex:'road', w:W, shoulder:'grass', shoulderW:30, farGround:0x58a838, farY:0.6, lines:[0], dash:true, sky:'day', fog:[0xd8ecff, 180, 1100]});
    C.sides(6, 1230, 15, 2, function(b, sd, k){ if(k % 2){ PR.tree(b, -sd*3, 0, 1.3); } else { PR.lamp(b, sd, 0xfff2b0); PR.flag(b, -sd*1.2, 0, k % 4 ? 0x2a4ad0 : 0xe03a3a, 4.5); } if(k % 3 === 0) PR.crowd(b, -3, 3, 0, 0, r); });
    C.sides(1236, 1300, 6, 1, function(b, sd, k){ PR.column(b, 0, 0, 7 + k*0.9, 0xf4f4f0); });
    C.prop(C.len + 86, 0, function(b){ b.box(80, 16, 26, 0, 8, 12, 0xf4f4f0); b.box(84, 1.6, 30, 0, 16.8, 12, 0xe4e4e0); b.cyl(13, 8, 0, 21, 12, 0xf4f4f0); b.add('dome', 12, 14, 12, 0, 25, 12, 0xe8e8e4); b.cyl(1.2, 5, 0, 40, 12, 0xf4f4f0); b.sph(1.5, 0, 43, 12, 0xf2c230);
      for(var x = -30; x <= 30; x += 6) PR.column(b, x, -3, 13, 0xf4f4f0); b.box(70, 2.5, 5, 0, 14.5, -3, 0xf4f4f0); b.add('cone', 22, 6, 3, 0, 19, -3, 0xf4f4f0, 0, 0, 0); });
    C.prop(C.len + 40, 0, function(b){ b.box(60, 0.3, 90, 0, -0.2, 20, 0xe8e8e4); });
    [120, 300, 470, 650].forEach(function(s, k){ var side = k % 2 ? 1 : -1; C.ob('barrier', s, side*3.5, {w:3}); C.ob('barrier', s + 40, -side*3.5, {w:3}); for(var j = 0; j < 5; j++) C.ob('cone', s + 70 + j*3, side*(1 + j)); });
    // after the ship arrives: tractor beams wander across the road
    C.eventObs = [];
    [640, 720, 800, 880, 960, 1040, 1120, 1190].forEach(function(s, k){ var o = C.ob('beam', s, 0, {w:1.8, l:1.8, on:false, mv:{kind:'cross', amp:W - 2, sp:U(r, 0.5, 0.9), ph:k*1.3}}); o.mesh.visible = false; C.eventObs.push(o); });
    C.gim.event = {at:0.42, sky:'invasion', fog:[0x6a3a9a, 120, 800], amb:[0xd8b8ff, 0x403060, 1.3], msg:'WHAT IS THAT?!', msg2:'Alien beams! Keep out of the purple light!'};
    scatter(C, r, ['cone', 'crate'], 720, 1200, 70);
  };

  // ================= PART 3: EARTH VS. THE ZOOMARI =================
  B.desert = function(C, r){
    C.sec(80).sec(80, 50, 2).sec(60).sec(100, -80, -2).sec(80, 0, 3).sec(80, 60).sec(60, 0, -3).sec(100, -70).sec(80).sec(80, 40, 2).sec(100, -50, -2).sec(100, 45).sec(200);
    var W = 5.2, RC = [0xc8582a, 0xb84a22, 0xd86a32, 0xa84020];
    C.lay({tex:'sand', w:W, shoulder:'mars', shoulderTint:0xffc8a0, shoulderW:38, farGround:0xd06a32, farY:6, sky:'day', skyTint:0xffe8c8, fog:[0xffd8a8, 160, 950], amb:[0xfff0d8, 0xb07850, 1.6]});
    C.sides(0, C.len + 80, 22, 7, function(b, sd, k){ if(r() < 0.75) PR.mesa(b, -sd*U(r, 4, 24), U(r, -6, 6), U(r, 4, 9), U(r, 5, 22), pk(r, RC), pk(r, RC)); if(r() < 0.5){ var x = -sd*U(r, -4, 2), z = U(r, -8, 8); b.cyl(0.3, 2.2, x, 1.1, z, 0x3f9a3a); b.sph(0.3, x, 2.2, z, 0x3f9a3a); b.cyl(0.15, 0.7, x + 0.5, 1.4, z, 0x3f9a3a); } if(r() < 0.4) b.add('rock', 1, 0.7, 1, -sd*U(r, -3, 4), 0.4, U(r, -8, 8), pk(r, RC)); });
    [150, 420, 700, 980].forEach(function(s){ C.prop(s, 0, function(b){ PR.rockArch(b, C.width(s), 7.5, pk(r, RC)); }); });
    for(var s = 60, k = 0; s < 1130; s += 62, k++){ var side = k % 2 ? 1 : -1; C.ob('sandpit', s, side*U(r, 1.6, 2.8), {w:U(r, 2.2, 2.9), l:U(r, 5, 8)}); }
    [110, 260, 380, 520, 640, 790, 900, 1050].forEach(function(s2, k2){ C.ob('tumble', s2, 0, {w:0.6, mv:{kind:'cross', amp:W - 0.8, sp:U(r, 0.7, 1.1), ph:k2*2.1}}); });
    scatter(C, r, ['cactus', 'redrock'], 50, 1150, 48);
  };

  B.ice = function(C, r){
    C.sec(100).sec(120, 120).sec(80).sec(140, -140).sec(100).sec(100, 90).sec(60).sec(120, -110).sec(80).sec(100, 80).sec(200);
    var W = 6.5;
    C.lay({tex:'ice', w:W, shoulder:'ice', shoulderTint:0xf4fbff, shoulderW:30, farGround:0xe4f4ff, farY:1, sky:'day', skyTint:0xe8f4ff, fog:[0xe8f4ff, 150, 850], amb:[0xffffff, 0xa8c8e8, 1.7]});
    C.slip = 0.8;
    C.sides(0, C.len + 80, 12, 0.6, function(b, sd, k){ PR.flag(b, 0, 0, k % 2 ? 0xe03a3a : 0xffd21f, 2.4); if(k % 2 === 0) b.box(0.08, 0.3, 12, 0, 1.0, 6, 0xff8a1f); });
    C.sides(10, C.len + 80, 34, 9, function(b, sd, k){ if(r() < 0.8) PR.berg(b, -sd*U(r, 0, 20), U(r, -8, 8), U(r, 0.7, 2.2)); if(r() < 0.5) b.add('rock', 1.5, 0.8, 1.5, -sd*U(r, -4, 4), 0.3, U(r, -10, 10), 0xffffff); });
    scatter(C, r, 'iceblock', 60, 1150, 44);
    scatter(C, r, 'crack', 80, 1150, 52, function(){ return {w:U(r, 1.6, 2.4), l:U(r, 2, 3.5)}; });
    C.hints = [{s:70, t:'Slippery! Start steering before the turn.'}];
  };

  B.jungle = function(C, r){
    C.sec(100).sec(60, 40, 2).sec(140, 0, 8).sec(60, -60).sec(80, 0, -3).sec(60, 50).sec(160, 0, 9).sec(60, -40, -4).sec(100, 0, -6).sec(60, 30).sec(160, 0, 8).sec(160);
    var W = 4.8, LN = [-3.2, 0, 3.2], runs = [[170, 290], [410, 550], [790, 930]];
    C.lay({tex:'stone', w:W, shoulder:'grass', shoulderTint:0x8ab878, shoulderW:30, farGround:0x3a7a34, farY:10, sky:'day', skyTint:0xd8f0c8, fog:[0xb8e0a8, 100, 620], amb:[0xe8ffd8, 0x507840, 1.6]});
    C.sides(0, C.len + 80, 9, 2.5, function(b, sd, k){ var q = r(); if(q < 0.45) PR.palm(b, -sd*U(r, 0, 9), U(r, -3, 3), U(r, 0.9, 1.5)); else if(q < 0.8) PR.tree(b, -sd*U(r, 2, 14), U(r, -3, 3), U(r, 1.2, 2.2), 0x2a8a3a, 0x3fa848); PR.bush(b, -sd*U(r, -1.5, 1), U(r, -4, 4), U(r, 0.8, 1.4), pk(r, [0x2a8a3a, 0x3fa848, 0x48b848])); if(r() < 0.2) b.sph(0.3, -sd*U(r, -1, 1), 1, U(r, -4, 4), pk(r, [0xff4a6a, 0xff9a2a])); });
    [96, 300, 560, 770, 1040].forEach(function(s){ C.prop(s, 0, function(b){ PR.gate(b, W, 5.5, 0x8a8f86, 0x7a8076); b.add('rock', 1.4, 1.2, 1.2, 0, 7, 0, 0x8a8f86); b.sph(0.35, -0.5, 7.2, -1, 0xffa02a); b.sph(0.35, 0.5, 7.2, -1, 0xffa02a); }); });
    C.prop(C.len + 96, 0, function(b){ for(var i = 0; i < 6; i++) b.box(44 - i*6, 3.2, 30 - i*4, 0, 1.6 + i*3.2, 10, i % 2 ? 0x8a8f86 : 0x7a8076); b.box(6, 5, 6, 0, 21.5, 10, 0x6a7066); b.box(3, 5, 0.6, 0, 2.5, -5.1, 0x2a2a2a); });
    runs.forEach(function(R, ri){ var range = R[1] - R[0]; for(var j = 0; j < 3; j++){ [j % 3, (j + 1) % 3].forEach(function(ln){ C.ob('boulder', R[1], LN[ln], {w:1.25, s0:R[1], mv:{kind:'roll', sp:8.5, range:range, ph:j*range/3 + ri*7}}); }); }
      C.prop(R[1] + 3, 0, function(b){ b.box(W*2 + 1, 2.4, 1.5, 0, 1.2, 0, 0x6a7066); for(var i = 0; i < 3; i++) b.cyl(1.3, 1.6, LN[i]*-1, 1.4, 0, 0x16181c, PI/2); }); });
    [[60, 'vine'], [330, 'vine'], [370, 'log'], [600, 'vine'], [650, 'log'], [700, 'vine'], [740, 'log'], [970, 'vine'], [1010, 'log'], [1080, 'vine']].forEach(function(p, i){ if(p[1] === 'vine') C.ob('vine', p[0], 0, {w:W}); else C.ob('log', p[0], i % 2 ? 2.3 : -2.3, {w:2.4}); });
    C.hints = [{s:150, t:'Boulders! Get into the empty lane.'}];
    C.autoSkip = runs;
  };

  B.stairs = function(C, r){
    for(var i = 0; i < 9; i++){ C.sec(80, 0, 22, {stairs:true}); C.sec(30, i % 2 ? 25 : -25, 0); } C.sec(10);
    var W = 4, RC = [0x7a7a70, 0x8a8a80, 0x6a6a62];
    C.lay({tex:'stone', w:W, skirt:{d:16, c:0x70706a, out:0.5}, farGround:0x5a9a4a, farY:3, sky:'day', fog:[0xe0f0ff, 130, 750], amb:[0xffffff, 0x8a9aa8, 1.6], side:-0.7});
    C.gim.climb = true;
    C.sides(0, C.len + 80, 10, 2.5, function(b, sd, k){ var y = -U(r, 2, 7); b.add('rock', U(r, 3, 6), U(r, 3, 6), U(r, 3, 6), -sd*U(r, 0, 6), y, U(r, -4, 4), pk(r, RC), r(), r(), 0); if(r() < 0.5) PR.pine(b, -sd*U(r, 3, 10), U(r, -4, 4), U(r, 0.8, 1.4)); if(r() < 0.3) b.add('rock', 8, 12, 8, -sd*U(r, 10, 24), -6, 0, pk(r, RC)); });
    for(i = 0; i < 9; i++) (function(i){ var s = i*110 + 84; C.prop(s, 0, function(b){ [-1, 1].forEach(function(sd){ b.cyl(0.15, 5, sd*(W + 0.3), 2.5, 0, 0x8a5a2a, 0, 0, 0, 'cyl6'); }); var cols = [0xe03a3a, 0xffd21f, 0x2a6ae0, 0x3bb54a, 0xffffff, 0xff8a1f]; for(var k = 0; k < 12; k++){ var x = -W + 0.35 + k*(W*2 - 0.7)/11, sag = Math.sin(k/11*PI)*0.9; b.box(0.5, 0.6, 0.04, x, 4.6 - sag, 0, cols[k % 6], 0, 0, 0); } });
      C.pick('cup', s + 12, -2); C.pick('cup', s + 12, 2); C.laces(s + 2, 6, 0, {wave:2}); })(i);
    for(i = 0; i < 16; i++) (function(i){ C.prop(40 + i*60, (i % 2 ? 1 : -1)*U(r, 20, 60), function(b){ b.sph(U(r, 5, 9), 0, 0, 0, 0xffffff, 0.5); b.sph(U(r, 4, 6), 5, 1, 2, 0xffffff, 0.5); b.sph(U(r, 3, 5), -5, 0.5, -2, 0xffffff, 0.5); }, true, -U(r, 4, 14)); })(i);
    for(i = 0; i < 9; i++){ var a = i*110; C.ob('rock', a + 26, i % 2 ? 1.8 : -1.8); C.ob('rock', a + 52, i % 3 ? -1.2 : 2.2); if(i > 2) C.ob('rock', a + 68, i % 2 ? -2.6 : 0.6); }
    C.prop(C.len + 60, 0, function(b){ PR.gate(b, W + 1, 7, 0xc83a22, 0xc83a22); b.box(W*2 + 6, 0.5, 2.2, 0, 8.2, 0, 0x8a2a1a); });
    C.hints = [{s:20, t:'Climbing burns stamina. Catch your breath on the flat landings.'}];
    C.autoBoxEvery = 110; C.autoBoxAt = 96;
  };

  // ================= PART 4: RACE FOR THE PLANET =================
  B.moon = function(C, r){
    C.sec(120).sec(80, 40).sec(100, 0, 3).sec(12, 0, 0, {gap:true}).sec(100, -60, -3).sec(140).sec(14, 0, 0, {gap:true}).sec(80, 50).sec(120, 0, 4).sec(16, 0, -2, {gap:true}).sec(100, -30).sec(120).sec(14, 0, 0, {gap:true}).sec(80, -40, -2).sec(204);
    var W = 5.5;
    C.lay({tex:'moon', tint:0xd8e4ff, w:W, rail:0x4ae0ff, shoulder:'moon', shoulderTint:0x9a9aa8, shoulderW:36, skirt:{d:40, c:0x4a4a54, out:36}, sky:'space', skyFull:true, stars:true, fog:[0x05060f, 200, 1300], amb:[0xd8e0ff, 0x404058, 1.5], sun:[0xffffff, 1.9]});
    C.gravity = 9;
    C.sides(0, C.len + 80, 20, 5, function(b, sd, k, s){ if(C.isGap(s) || C.isGap(s + 8) || C.isGap(s - 8)) return; if(r() < 0.6) PR.crater(b, -sd*U(r, 3, 22), U(r, -6, 6), U(r, 1.5, 5)); if(r() < 0.6) b.add('rock', U(r, 0.6, 2), U(r, 0.5, 1.5), U(r, 0.6, 2), -sd*U(r, 0, 18), 0.4, U(r, -8, 8), 0x8a8a94, r(), r(), 0); if(k % 4 === 0){ PR.flag(b, -sd*-3.5, 0, 0xff8a1f, 3); } });
    [118, 330, 610, 900, 1180].forEach(function(s){ C.prop(s, 0, function(b){ PR.gate(b, C.width(s), 6, 0xff8a1f, 0x3a3a48); }); C.prop(s, 0, function(b){ b.box(C.width(s)*2, 0.3, 0.6, 0, 5.3, 0, 0x4ae0ff); }, true); });
    C.prop(60, 22, function(b){ b.cyl(2.2, 3, 0, 4, 0, 0xe8e8e8); b.cone(2.2, 2.4, 0, 6.7, 0, 0xe03a3a); [0, 1, 2, 3].forEach(function(i){ var a = i*PI/2 + 0.7; b.box(0.2, 3.4, 0.2, Math.cos(a)*2.6, 1.6, Math.sin(a)*2.6, 0xc8c8c8, 0, 0, 0); }); b.box(0.1, 3, 0.1, 4, 1.5, 0, 0xd0d0d0); b.box(1.4, 0.9, 0.05, 4.7, 2.5, 0, 0x2a4ad0); });
    [300, 484, 720, 968].forEach(function(s, i){ var g = [12, 14, 16, 14][i]; C.laces(s - 6, 8, 0, {arc:3.2, gap:(g + 10)/7}); });
    scatter(C, r, 'crater', 40, 1240, 46, function(){ return {w:U(r, 1.6, 2.4), l:U(r, 1.6, 2.4)}; });
    scatter(C, r, ['moonrock', 'barrier'], 60, 1240, 52, function(k, t){ return t === 'barrier' ? {w:2.4} : null; });
    for(var s = 80; s < 1200; s += 95) C.laces(s, 6, U(r, -3, 3), {arc:2.4, gap:3});
    C.hints = [{s:30, t:'Low gravity! Jumps go high and far.'}, {s:270, t:'A big gap is coming. JUMP!'}];
  };

  B.mars = function(C, r){
    var N = {w:3.3};
    C.sec(100).sec(100, -50, 2).sec(80, 0, -2, N).sec(120, 70, 0).sec(100, 0, 3).sec(80, -40, 0, N).sec(120, 0, -3).sec(100, 60).sec(100, 0, 0, N).sec(120, -80, 2).sec(120, 0, -2).sec(100, 40).sec(160);
    var W = 6, RC = [0xb84a22, 0xa03a1a, 0xc85a2a, 0x8a3018];
    C.lay({tex:'mars', w:W, shoulder:'sand', shoulderTint:0xd06a40, shoulderW:36, farGround:0xa84a22, farY:5, sky:'day', skyTint:0xffa870, fog:[0xe89060, 150, 850], amb:[0xffd8c0, 0x804030, 1.5], sun:[0xffe0c0, 1.6]});
    C.gim.storm = {per:26, len:9, far:42};
    C.sides(0, C.len + 80, 16, 3, function(b, sd, k, s){ var narrow = C.width(s) < 4.5; if(narrow){ PR.mesa(b, -sd*U(r, 5, 8), 0, U(r, 6, 9), U(r, 10, 24), pk(r, RC), pk(r, RC)); return; } if(r() < 0.55) PR.mesa(b, -sd*U(r, 8, 30), U(r, -5, 5), U(r, 4, 8), U(r, 4, 16), pk(r, RC), pk(r, RC)); if(r() < 0.5) b.add('rock', U(r, 0.6, 1.6), U(r, 0.5, 1.2), U(r, 0.6, 1.6), -sd*U(r, 0, 10), 0.4, U(r, -6, 6), pk(r, RC), r(), r(), 0); if(r() < 0.25) PR.crystal(b, -sd*U(r, 1, 6), U(r, -5, 5), U(r, 0.8, 1.5), 0x5ad8ff); });
    [198, 498, 898, 1238].forEach(function(s){ C.prop(s, 0, function(b){ PR.rockArch(b, C.width(s), 8, pk(r, RC)); }); });
    C.prop(700, 300, function(b){ b.sph(22, 0, 190, 0, 0xd8c8b8); }, true); C.prop(300, -420, function(b){ b.sph(12, 0, 230, 0, 0xb8a898); }, true);
    scatter(C, r, 'redrock', 50, 1340, 40);
    scatter(C, r, 'sandpit', 70, 1340, 66, function(){ return {w:U(r, 1.6, 2.2), l:U(r, 3, 5)}; });
    for(var s = 120; s < 1300; s += 110){ C.pick('crystal', s, U(r, -2.5, 2.5)); C.pick('crystal', s + 4, U(r, -2.5, 2.5)); }
  };

  B.ring = function(C, r){
    C.sec(150, 90).sec(150, 90).sec(150, 90).sec(150, 90); C.loop = true;
    var W = 5.5, Rr = 600/(2*PI), i;
    C.lay({tex:'ice', tint:0xc8f0ff, w:W, laps:2, rail:0x8af0ff, skirt:{d:1.6, c:0x5aa8e0, out:0.45}, sky:'space', skyFull:true, stars:true, fog:[0x070818, 220, 1500], amb:[0xd8e8ff, 0x505078, 1.6], sun:[0xfff0d8, 1.7], void:true, skyRot:1.5});
    C.slip = 0.45;
    C.prop(0, -Rr, function(b){ b.sph(58, 0, -52, 0, 0xe8a050, 1, 1, 'sph'); b.sph(58.4, 0, -40, 0, 0xf2c078, 0.25, 1, 'sph'); b.sph(58.6, 0, -66, 0, 0xc8783a, 0.2, 1, 'sph'); b.sph(57, 0, -28, 0, 0xd88a48, 0.18, 0.96, 'sph'); });
    C.prop(0, -Rr, function(b){ for(var k = 0; k < 4; k++) b.add('tor', 118 + k*13, 118 + k*13, 3, 0, -46, 0, [0xf2d8a0, 0xd8b078, 0xf8e8c0, 0xc89a60][k], PI/2 + 0.12, 0, 0.06); }, true);
    for(i = 0; i < 40; i++) (function(i){ C.prop(i*15, (i % 2 ? 1 : -1)*U(r, 9, 40) + (i % 2 ? 0 : -6), function(b){ b.add('rock', U(r, 0.8, 3), U(r, 0.8, 2.4), U(r, 0.8, 3), 0, U(r, -8, 10), 0, pk(r, [0xbfe9ff, 0xe6f7ff, 0x9fd0f0]), r()*3, r()*3, 0); }); })(i);
    for(i = 0; i < 12; i++) (function(i){ C.prop(i*50, 0, function(b){ [-1, 1].forEach(function(sd){ b.add('cone', 0.5, 2.2, 0.5, sd*(W + 1), 1.1, 0, 0xcff4ff); }); }); })(i);
    [60, 135, 210, 290, 365, 440, 515, 580].forEach(function(s, k){ C.ob('asteroid', s, 0, {mv:{kind:'cross', amp:W - 0.9, sp:U(r, 0.8, 1.2), ph:k*1.7}}); });
    [30, 180, 330, 480].forEach(function(s, k){ C.ob('boost', s, (k % 2 ? 2.5 : -2.5), {w:1.5, l:3}); });
    scatter(C, r, 'iceblock', 40, 580, 50);
    for(i = 0; i < 6; i++) C.laces(20 + i*100, 7, U(r, -3.5, 3.5), {wave:1});
    [100, 250, 400, 550].forEach(function(s){ C.pick('box', s, -3); C.pick('box', s, 0); C.pick('box', s, 3); });
    C.noAuto = true;
  };

  B.comet = function(C, r){
    C.sec(140).sec(100, 35, 3).sec(4, 0, 0, {gap:true}).sec(120, -50, -2).sec(100).sec(4, 0, 0, {gap:true}).sec(120, 40, 4).sec(100, -30).sec(6, 0, -1, {gap:true}).sec(140, 0, -3).sec(100, 45).sec(4, 0, 0, {gap:true}).sec(120, -40, 2).sec(6, 0, 0, {gap:true}).sec(336);
    var W = 5, i;
    C.lay({tex:'glow', w:W, rail:0xe0ffff, skirt:{d:2.2, c:0x2a6ac8, out:0.45}, sky:'space', skyFull:true, stars:true, skyRot:3.4, fog:[0x06081c, 200, 1400], amb:[0xc8e8ff, 0x405088, 1.7], void:true});
    C.gim.collapse = {start:-90, k:0.9};
    for(i = 0; i < 70; i++) (function(i){ C.prop(i*20, (i % 2 ? 1 : -1)*U(r, 8, 34), function(b){ b.add('rock', U(r, 0.6, 2.6), U(r, 0.6, 2.2), U(r, 0.6, 2.6), 0, U(r, -10, 9), 0, pk(r, [0xbfe9ff, 0x8ad0ff, 0xe6f7ff]), r()*3, r()*3, 0); }, i % 3 === 0); })(i);
    C.prop(C.len + 220, 30, function(b){ b.sph(70, 0, 30, 0, 0xcff4ff, 1, 1, 'sph'); b.sph(90, 0, 30, -40, 0x8ad8ff, 0.8, 1.4, 'sph'); }, true);
    [240, 468, 694, 938, 1062].forEach(function(s){ C.laces(s - 4.5, 5, 0, {arc:1.3, gap:2.3}); });
    [80, 320, 560, 800, 1000, 1160].forEach(function(s, k){ C.ob('boost', s, (k % 2 ? 2 : -2), {w:1.6, l:3}); });
    scatter(C, r, 'iceblock', 50, 1340, 42);
    for(var s = 100; s < 1300; s += 90){ C.pick('crystal', s, U(r, -3, 3)); C.pick('star', s + 40, U(r, -3, 3)); }
    C.hints = [{s:30, t:'The comet is breaking up behind you. Do not slow down!'}];
  };

  B.ship = function(C, r){
    C.sec(120).sec(24, 90).sec(100).sec(24, -90).sec(160).sec(24, -90).sec(120).sec(24, 90).sec(140).sec(24, 90).sec(100).sec(24, -90).sec(160).sec(24, -90).sec(100).sec(24, 90).sec(208);
    var W = 4.5, i;
    C.lay({tex:'alien', w:W, skirts:[{d:-6.2, c:0x3a2068, out:0.4}], ceil:{y:6.2, tex:'alien', tint:0x7a6aa8}, sky:'none', fog:[0x1c0c34, 70, 420], amb:[0xe0c8ff, 0x503878, 1.7], sun:[0xffe8ff, 1.2], side:-0.8});
    for(i = 0; i < C.len + 80; i += 16) (function(i){ if(Math.abs(C.curv(i)) > 0.01) return; C.prop(i, 0, function(b){ PR.hallArch(b, W - 0.3, 5.2, 0x4a2a7a); }); C.prop(i, 0, function(b){ b.box(W*2 - 1, 0.25, 0.5, 0, 5.1, 0, 0xf2c230); b.box(0.2, 3.4, 0.5, -W + 0.55, 2.4, 0, 0xffe680); b.box(0.2, 3.4, 0.5, W - 0.55, 2.4, 0, 0xffe680); }, true); })(i);
    C.sides(8, C.len + 80, 16, 0.3, function(b, sd){ b.box(0.1, 1.6, 7, 0, 2.6, 0, 0x8a5ae0); }, true);
    var s = 50, k = 0, seq = ['laserL', 'laserH', 'belt', 'laserV', 'laserL', 'boost', 'laserH', 'blink', 'belt', 'laserV', 'laserL', 'laserH'];
    while(s < C.len - 70){
      if(Math.abs(C.curv(s)) > 0.01 || Math.abs(C.curv(s + 8)) > 0.01 || Math.abs(C.curv(s - 8)) > 0.01){ s += 6; continue; }
      var t = seq[k % seq.length]; k++;
      if(t === 'laserL' || t === 'laserH'){ C.ob(t, s, 0, {w:W}); C.ob('emit', s, -W + 0.2); C.ob('emit', s, W - 0.2); }
      else if(t === 'blink'){ C.ob('laserL', s, 0, {w:W, mv:{kind:'blink', per:2.2, on:1.3, ph:0}}); C.ob('laserH', s + 9, 0, {w:W, mv:{kind:'blink', per:2.2, on:1.3, ph:1.1}}); C.ob('emit', s, -W + 0.2); C.ob('emit', s + 9, W - 0.2); }
      else if(t === 'laserV'){ C.ob('laserV', s, 0, {mv:{kind:'cross', amp:W - 0.8, sp:1.1, ph:k}}); C.ob('laserV', s + 7, 0, {mv:{kind:'cross', amp:W - 0.8, sp:1.1, ph:k + PI}}); }
      else if(t === 'belt'){ var dir = k % 2 ? 1 : -1; C.ob('belt', s + 5, 0, {w:W, l:7, push:dir*5.5, rot:dir > 0 ? PI/2 : -PI/2}); C.laces(s - 1, 6, dir*-2.6); }
      else if(t === 'boost'){ C.ob('boost', s, U(r, -2, 2), {w:1.6, l:3}); }
      s += t === 'belt' ? 34 : 27;
    }
    C.hints = [{s:25, t:'Red lasers: JUMP. Green lasers: SLIDE. Yellow lasers: go around!'}];
  };

  B.final = function(C, r){
    C.oval(150, 100); var W = 6, i;
    C.lapGroups = [new T.Group(), new T.Group(), new T.Group()];
    C.lay({tex:'glow', w:W, laps:3, rail:0xf2c230, skirt:{d:1.4, c:0x4a2a8a, out:0.45}, sky:'alien', skyFull:true, fog:[0x1a0a38, 200, 1500], amb:[0xf0e0ff, 0x604890, 1.8], sun:[0xffffff, 1.4], void:true, side:1.4});
    C.lapGroups.forEach(function(g){ C.group.add(g); });
    for(i = 0; i < 500; i += 10) (function(i){ C.prop(i, W + 4.5, function(b){ PR.bleacher(b, -1, -5.2, 5.2, 9, r, 0x4a2a8a); }, false, -1); })(i);
    C.prop(0, -31.8, function(b){ b.cyl(14, 1.5, 0, -1, 0, 0x4a2a8a); b.cyl(2, 14, 0, 6, 0, 0x6a3ab8); });
    C.prop(0, -31.8, function(b){ b.sph(6, 0, 18, 0, 0x4ae0ff); b.add('tor', 9, 9, 3, 0, 18, 0, 0xf2c230, PI/2 + 0.3, 0, 0); for(var z = -60; z <= 60; z += 20) b.box(0.6, 0.6, 0.6, 0, 1, z, 0xf2c230); }, true);
    for(i = 0; i < 20; i++) (function(i){ C.prop(i*25, W + 1.2, function(b){ b.cyl(0.12, 5, 0, 2.5, 0, 0xf2c230); b.sph(0.45, 0, 5.2, 0, i % 2 ? 0xff5fa2 : 0x4ae0ff); }, true); })(i);
    var lanes = [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5];
    // lap 1: hurdles and speed pads
    [40, 90, 150, 300, 350, 410, 455].forEach(function(s, k){ lanes.forEach(function(l, j){ if((j + k) % 3 !== 0) C.ob('hurdle', s, l, {w:0.86, lap:0}); }); });
    [120, 250, 380].forEach(function(s, k){ C.ob('boost', s, k % 2 ? -3 : 3, {w:1.6, l:3, lap:0}); });
    // lap 2: lasers and moving floors
    [40, 100, 150, 300, 350, 420].forEach(function(s, k){ C.ob(k % 2 ? 'laserH' : 'laserL', s, 0, {w:W, lap:1}); C.ob('emit', s, -W + 0.2, {lap:1}); C.ob('emit', s, W - 0.2, {lap:1}); });
    [70, 330, 450].forEach(function(s, k){ C.ob('laserV', s, 0, {lap:1, mv:{kind:'cross', amp:W - 0.8, sp:1.2, ph:k*2}}); });
    [125, 385].forEach(function(s, k){ var d = k % 2 ? 1 : -1; C.ob('belt', s, 0, {w:W, l:6, push:d*5.5, rot:d > 0 ? PI/2 : -PI/2, lap:1}); });
    // lap 3: low gravity, space rocks, craters
    [40, 95, 150, 300, 355, 410, 460].forEach(function(s, k){ C.ob('asteroid', s, 0, {lap:2, mv:{kind:'cross', amp:W - 0.9, sp:U(r, 0.9, 1.3), ph:k*1.9}}); });
    [70, 125, 330, 385, 435].forEach(function(s, k){ C.ob('crater', s, k % 2 ? 2.5 : -2.5, {w:2, l:2, lap:2}); });
    C.gim.lapGravity = [28, 28, 10]; C.gim.lapTint = [0xffffff, 0xffc8f0, 0xfff0a0];
    C.gim.lapMsg = ['', 'LAP 2: The track changed! Lasers and moving floors!', 'FINAL LAP: Low gravity! Jump the space rocks!'];
    for(i = 0; i < 5; i++) C.laces(20 + i*100, 7, [-3.5, 3, 0, -2, 3.5][i], {wave:0.8});
    [200, 240, 480].forEach(function(s){ C.pick('box', s, -3.2); C.pick('box', s, 0); C.pick('box', s, 3.2); });
    C.noAuto = true;
  };

  // ================= ENDLESS RUN =================
  B.endless = function(C, r){
    var TX = ['track', 'trail', 'road', 'sand', 'ice', 'stone', 'moon', 'mars', 'glow', 'alien'], tot = 0, k = 0, turnSum = 0;
    C.sec(120, 0, 0, {tex:'track'}); tot = 120;
    while(tot < 4800){ var L = pk(r, [120, 140, 160, 180]), turn = Math.round(U(r, -55, 55)); if(Math.abs(turnSum + turn) > 100) turn = -turn; turnSum += turn; C.sec(L, r() < 0.3 ? 0 : turn, Math.round(U(r, -3, 3)), {tex:TX[Math.floor(k/2) % TX.length]}); tot += L; k++; }
    var W = 5;
    C.lay({tex:'track', w:W, rail:0xffffff, skirt:{d:2, c:0x5a7ae0, out:0.45}, farGround:0xa8d8ff, farY:260, sky:'day', fog:[0xcfe8ff, 200, 1300], void:true});
    for(var i = 0; i < C.len; i += 26) (function(i){ C.prop(i, (i/26 % 2 ? 1 : -1)*U(r, 12, 45), function(b){ b.sph(U(r, 4, 8), 0, 0, 0, 0xffffff, 0.5); b.sph(U(r, 3, 5), 5, 1, 2, 0xffffff, 0.5); b.sph(U(r, 3, 5), -4, 0.5, -2, 0xf4faff, 0.5); }, true, -U(r, 3, 16)); })(i);
    for(i = 400; i < C.len; i += 400) (function(i){ C.prop(i, 0, function(b){ PR.gate(b, W, 6, 0xffd21f, 0x2a6ae0, true); }); })(i);
    var s = 60, n = 0;
    while(s < C.len - 40){
      var prog = s/C.len, gap = 44 - prog*26, pool = ['hurdle', 'log', 'rock', 'crate', 'bar', 'cone', 'puddle', 'iceblock', 'barrier'];
      if(prog > 0.15) pool.push('tumble', 'laserL', 'cactus'); if(prog > 0.3) pool.push('laserH', 'laserV', 'asteroid');
      var t = pk(r, pool), w = C.width(s), lat = U(r, -3.2, 3.2);
      if(t === 'bar' || t === 'laserL' || t === 'laserH') C.ob(t, s, 0, {w:w});
      else if(t === 'hurdle'){ var hole = (r()*6) | 0; for(var j = 0; j < 6; j++) if(j !== hole || prog > 0.5) C.ob('hurdle', s, -4.1 + j*1.64, {w:0.8}); }
      else if(t === 'log' || t === 'barrier') C.ob(t, s, lat > 0 ? 2.3 : -2.3, {w:2.5});
      else if(t === 'tumble' || t === 'asteroid' || t === 'laserV') C.ob(t, s, 0, {mv:{kind:'cross', amp:w - 0.9, sp:U(r, 0.7, 1.2), ph:n}});
      else if(t === 'puddle') C.ob(t, s, lat, {w:2, l:2.6});
      else { C.ob(t, s, lat); if(prog > 0.4) C.ob(t, s, lat > 0 ? lat - 3.4 : lat + 3.4); }
      if(n % 3 === 0) C.laces(s + 8, 5, U(r, -3.5, 3.5), {wave:0.6});
      if(n % 7 === 3){ C.pick('box', s + gap/2, -2.5); C.pick('box', s + gap/2, 2.5); }
      if(n % 9 === 5) C.pick('cup', s + gap/2, U(r, -3, 3));
      s += gap*U(r, 0.8, 1.2); n++;
    }
    C.noAuto = true; C.endless = true;
  };

  // ---- things every course gets: finish arch, Coach Courtnee, the family and their water table, laces and gift boxes
  function common(C, def, r){
    var W = C.w0, len = C.len, i, part = def ? def.part : 1;
    var fs = C.loop ? 0 : len;
    C.prop(fs, 0, function(b){ PR.gate(b, C.width(fs) + 0.2, 5.6, part >= 4 ? 0x6a3ab8 : 0x2a6ae0, part >= 3 ? 0xf2c230 : 0xffffff, true); for(var x = -C.width(fs); x < C.width(fs); x += 0.6) for(var j = 0; j < 2; j++) b.box(0.6, 0.02, 0.6, x + 0.3, 0.035, j*0.6 - 0.3, ((x/0.6 | 0) + j) % 2 ? 0x16181c : 0xffffff); });
    if(!C.loop) C.prop(1.5, 0, function(b){ b.box(C.width(0)*2, 0.02, 0.3, 0, 0.035, 0, 0xffffff); });
    C.bill('riv-blip', fs + 1, -(C.width(fs) + (C.side < 0 ? -1.2 : 1.6)), 2.2, {y:C.side < 0 ? 0.3 : 1.2});
    if(C.endless) return;
    // Coach Courtnee (from the alien races on, in costume)
    var spots = C.loop ? [0.2, 0.7] : [0.14, 0.36, 0.6, 0.84], used = {};
    spots.forEach(function(f, k){
      var s = Math.round(len*f), side = k % 2 ? 1 : -1;
      if(part >= 3){ var ci; do { ci = (r()*12) | 0; } while(used[ci]); used[ci] = 1; var c = EL.COSTUMES[ci]; C.cheer('cos-' + (ci + 1), s, side, 2.3, 'Uncle Courtnee, dressed as ' + c.n, c.s, 'cos-' + (ci + 1)); }
      else { var fan = C.fan('courtnee', s, side*(C.width(s) + C.side), {Shirt:'#f2c230', Sleeve:'#f2c230', Pants:'#243a73', Leg:'#243a73', Shoes:'#ffffff'}); C.cheer(fan ? null : (k % 2 ? 'coach-side' : 'coach-front'), s, side, 2.2, 'Coach Courtnee', EL.SHOUTS[(r()*EL.SHOUTS.length) | 0], 'coach-cheer'); }
    });
    // the family, cheering with a table of water cups
    if(part <= 3 || def.id === 'final'){
      var fsS = Math.round(len*(C.loop ? 0.45 : 0.5)), sd = 1, who = ['fam-rick', 'fam-laurel', 'fam-karah', 'fam-oliver', 'fam-felix'], wl = C.width(fsS);
      who.forEach(function(n, k){ var ss = fsS + k*1.3, la = sd*(wl + C.side + (k % 2)*0.5); if(!C.fan(n.slice(4), ss, la)) C.bill(n, ss, la, [2.3, 2.1, 2.05, 1.85, 1.6][k]); });
      C.prop(fsS - 3, sd*(wl + C.side), function(b){ b.box(1, 0.9, 2.4, 0, 0.45, 0, 0xffffff); b.box(1.1, 0.06, 2.5, 0, 0.93, 0, 0x2a6ae0); for(var z = -0.9; z <= 0.9; z += 0.45) b.cyl(0.09, 0.2, 0, 1.06, z, 0xe8f4ff); });
      C.shouts.push({s:fsS - 4, who:'The Mack family', text:pk(r, ['GO ELI GO! Grab some water!', 'Water here! You have got this!', 'That is our runner! Drink up!']), face:'face-felix', lap:-1, fam:true});
      if(def.id !== 'final') for(i = 0; i < 3; i++) C.pick('cup', fsS - 3 + i*4, sd*(wl - 0.9 - i*0.5));
    }
    if(C.noAuto) return;
    // laces and gift boxes wherever there is room
    var skip = function(s){ if(!C.autoSkip) return false; for(var k = 0; k < C.autoSkip.length; k++) if(s > C.autoSkip[k][0] - 12 && s < C.autoSkip[k][1] + 4) return true; return false; };
    for(var s = 36; s < len - 50; s += 40 + r()*16){ if(skip(s)) continue; for(var t = 0; t < 5; t++){ var lat = U(r, -(C.width(s) - 1), C.width(s) - 1), ok = true; for(var q = 0; q < 5; q++) if(!free(C, s + q*2.4, lat, 1.5, 0.6)) ok = false; if(ok){ C.laces(s, 5, lat); break; } } }
    C.obs.forEach(function(o, k){ if(o.mode === 'jump' && !o.mv && k % 3 === 0 && o.lap < 0) C.laces(o.s - 3.2, 4, o.lat, {arc:1.0, gap:2.1}); });
    var every = C.autoBoxEvery || 150;
    for(s = C.autoBoxAt || 110; s < len - 60; s += every){ var ww = C.width(s); [-ww*0.55, 0, ww*0.55].forEach(function(lat){ var ss = s; for(var t = 0; t < 4; t++){ if(free(C, ss, lat, 4, 0.8)){ C.pick('box', ss, lat); break; } ss += 7; } }); }
  }

  // def: a race from EL.RACES, or {id:'endless'}. opt: {noItems, seed}
  EL.buildCourse = function(def, opt){
    var C = new EL.Course(def.id === 'endless' ? null : def, opt);
    C.id = def.id;
    // extra obstacle kinds that are not simple meshes
    C.jogger = function(s, lat, sp, i){ var rig = EL.makeJogger(i), ob = {type:'jogger', d:{}, s:s, lat:lat, w:0.45, l:0.5, mode:'bump', h:0, top:9, on:true, lap:-1, s0:s, lat0:lat, yo:0, rig:rig, mesh:rig.root, ph:i*1.3, sp:sp, mv:{kind:'jog', sp:sp, wob:0.3 + (i % 5)*0.07, wa:0.5, ph:i}};
      C.group.add(rig.root); C.obs.push(ob); C.movers.push(ob); (C.joggers || (C.joggers = [])).push(ob); return ob; };
    // a family model cheering beside the course (false if the model is not there: the caller puts the picture up instead)
    C.fans = [];
    C.fan = function(id, s, lat, colors){ var rig = EL.makeFan ? EL.makeFan(id, colors) : null; if(!rig) return null; var a = {}, b = {}; C.at(s, lat, a); C.at(s + 3, lat*0.2, b);
      rig.root.position.set(a.x, a.y + (C.P.void && C.side > 0 ? 0.0 : 0), a.z); rig.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); C.group.add(rig.root); C.fans.push({rig:rig, s:s, t:Math.random()*5}); return rig; };
    B[def.id](C, C.rnd);
    common(C, def.id === 'endless' ? null : def, C.rnd);
    return C.seal();
  };
  // pigeons and pillars are extra catalogue entries
  EL.OB.pigeons = {mode:'fx', w:1.2, l:1.2, geo:function(b){ for(var i = 0; i < 7; i++){ var x = Math.cos(i*2.4)*0.9*(i % 3)/2, z = Math.sin(i*2.4)*0.9*(i % 3)/2; b.sph(0.14, x, 0.16, z, 0x8a8f9a, 0.8, 1.4); b.sph(0.08, x, 0.3, z + 0.14, 0x6a7080); b.cone(0.04, 0.08, x, 0.29, z + 0.24, 0xffa02a, PI/2); } }};
  EL.OB.pillar = {mode:'block', w:0.5, l:0.5, top:9, geo:function(b){ b.box(0.9, 5.2, 0.9, 0, 2.6, 0, 0xe8e8e0); b.box(0.94, 1.2, 0.94, 0, 1.2, 0, 0x2a6ae0); b.box(1.1, 0.3, 1.1, 0, 0.15, 0, 0xb8b8b0); }};
})();
