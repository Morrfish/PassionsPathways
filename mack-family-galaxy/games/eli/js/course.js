// ELI: RUN FOR THE PLANET - course engine: the path, the ground, obstacles, pickups, scenery pieces.
// A course is a centre line sampled every 2 metres. Runners live at (s = metres along, lat = metres to the right).
'use strict';
(function(){
  var PI = Math.PI, DS = 2, clamp = EL.clamp, lerp = EL.lerp;
  var TEXCOL = {track:0xc8402e, road:0x55585f, trail:0x8a5a3a, grass:0x58b830, sand:0xe8782a, ice:0xbfe6f7, stone:0x8a8f86, moon:0xa0a0a8, mars:0xc04a22, alien:0x6a3a9a, glow:0x2a8cff, roof:0x6a6a70};
  var surfMats = {};
  function surfMat(name, tint){
    var k = name + '|' + (tint || '');
    if(surfMats[k]) return surfMats[k];
    var t = EL.tex('tex/' + name, true);
    return surfMats[k] = new T.MeshLambertMaterial({map:t || null, color:t ? (tint || 0xffffff) : (TEXCOL[name] || 0x888888), side:T.DoubleSide});
  }

  // ---- obstacle catalogue. mode: jump (clear by jumping), slide (clear by sliding), block (go around), bump (slows),
  // pit (must be in the air), zone (slows or pushes while you are on it). w: half width, l: half length.
  var OB = {
    hurdle:{mode:'jump', w:1.0, l:0.25, h:0.5, geo:function(b){ b.box(0.08, 0.95, 0.08, -0.95, 0.47, 0, 0x2a4ad0); b.box(0.08, 0.95, 0.08, 0.95, 0.47, 0, 0x2a4ad0); b.box(0.1, 0.06, 0.5, -0.95, 0.03, 0.1, 0x2a4ad0); b.box(0.1, 0.06, 0.5, 0.95, 0.03, 0.1, 0x2a4ad0); for(var i = 0; i < 6; i++) b.box(0.34, 0.16, 0.06, -0.85 + i*0.34, 0.9, 0, i % 2 ? 0xffffff : 0xe03a3a); }},
    log:{mode:'jump', w:1.0, l:0.35, h:0.45, geo:function(b){ b.cyl(0.3, 2, 0, 0.3, 0, 0x7a4a26, 0, 0, PI/2); b.cyl(0.31, 0.05, 1.0, 0.3, 0, 0xd9b27a, 0, 0, PI/2); b.cyl(0.31, 0.05, -1.0, 0.3, 0, 0xd9b27a, 0, 0, PI/2); b.cyl(0.07, 0.3, 0.4, 0.55, 0.1, 0x6a3e1e, 0.5); }},
    barrier:{mode:'jump', w:1.0, l:0.3, h:0.55, geo:function(b){ for(var i = 0; i < 5; i++) b.box(0.4, 0.3, 0.1, -0.8 + i*0.4, 0.7, 0, i % 2 ? 0xffffff : 0xff8a1f); b.box(0.1, 0.8, 0.5, -0.85, 0.4, 0, 0x8a8f96); b.box(0.1, 0.8, 0.5, 0.85, 0.4, 0, 0x8a8f96); }},
    cone:{mode:'bump', w:0.3, l:0.3, top:1.0, geo:function(b){ b.box(0.5, 0.05, 0.5, 0, 0.03, 0, 0xff7a1a); b.cone(0.2, 0.65, 0, 0.36, 0, 0xff7a1a); b.cyl(0.13, 0.1, 0, 0.36, 0, 0xffffff); }},
    bar:{mode:'slide', w:1.0, l:0.3, geo:function(b){ b.cyl(0.07, 2.2, -1.0, 1.1, 0, 0x7a8088); b.cyl(0.07, 2.2, 1.0, 1.1, 0, 0x7a8088); b.cyl(0.12, 2.1, 0, 1.35, 0, 0xb04a2a, 0, 0, PI/2); for(var i = 0; i < 5; i++) b.box(0.4, 0.28, 0.04, -0.8 + i*0.4, 1.1, 0, i % 2 ? 0x222222 : 0xffd21f); }},
    vine:{mode:'slide', w:1.0, l:0.3, geo:function(b){ b.cyl(0.07, 2.1, 0, 1.4, 0, 0x3f8a2a, 0, 0, PI/2); for(var i = 0; i < 7; i++){ b.cyl(0.035, 0.5 + (i % 3)*0.15, -0.9 + i*0.3, 1.12 - (i % 3)*0.07, 0, 0x4fa832); b.sph(0.12, -0.9 + i*0.3, 0.85 - (i % 3)*0.15, 0, 0x6fc83a); } }},
    rock:{mode:'block', w:0.7, l:0.7, top:1.5, geo:function(b){ b.add('rock', 0.8, 0.7, 0.8, 0, 0.55, 0, 0x8a8a8a, 0.3, 0.5, 0); b.add('rock', 0.4, 0.35, 0.4, 0.55, 0.25, 0.3, 0x7a7a7a, 0, 1, 0); }},
    redrock:{mode:'block', w:0.7, l:0.7, top:1.5, geo:function(b){ b.add('rock', 0.8, 0.75, 0.8, 0, 0.55, 0, 0xb8482a, 0.3, 0.5, 0); b.add('rock', 0.4, 0.35, 0.4, -0.5, 0.25, 0.3, 0x9a3a20, 0, 1, 0); }},
    moonrock:{mode:'block', w:0.7, l:0.7, top:1.4, geo:function(b){ b.add('rock', 0.8, 0.65, 0.8, 0, 0.5, 0, 0x8f8f9a, 0.3, 0.5, 0); b.add('rock', 0.35, 0.3, 0.35, 0.55, 0.22, -0.3, 0x7a7a86, 0, 1, 0); }},
    cactus:{mode:'block', w:0.45, l:0.45, top:2.2, geo:function(b){ b.cyl(0.28, 1.9, 0, 0.95, 0, 0x3f9a3a); b.sph(0.28, 0, 1.9, 0, 0x3f9a3a); b.cyl(0.14, 0.6, 0.45, 1.3, 0, 0x3f9a3a); b.cyl(0.14, 0.4, 0.3, 1.05, 0, 0x3f9a3a, 0, 0, PI/2); b.cyl(0.14, 0.5, -0.45, 1.0, 0, 0x3f9a3a); b.cyl(0.14, 0.4, -0.3, 0.8, 0, 0x3f9a3a, 0, 0, PI/2); b.sph(0.1, 0, 2.2, 0, 0xff5fa2); }},
    iceblock:{mode:'block', w:0.7, l:0.7, top:1.5, geo:function(b){ b.box(1.3, 1.2, 1.3, 0, 0.6, 0, 0x9fdcff, 0.3); b.box(0.7, 0.6, 0.7, 0.3, 1.4, 0.1, 0xcff0ff, 0.8); }},
    crate:{mode:'block', w:0.6, l:0.6, top:1.3, geo:function(b){ b.box(1.1, 1.1, 1.1, 0, 0.55, 0, 0xb8863a); b.box(1.16, 0.12, 1.16, 0, 0.55, 0, 0x8a5e22); b.box(0.12, 1.16, 1.16, 0, 0.55, 0, 0x8a5e22); }},
    cart:{mode:'block', w:0.9, l:1.0, top:2.6, geo:function(b){ b.box(1.6, 0.9, 1.0, 0, 0.75, 0, 0xe03a3a); b.box(1.7, 0.1, 1.1, 0, 1.25, 0, 0xd9d9d9); b.cyl(0.04, 1.5, 0, 2.0, 0, 0x8a8f96); b.cone(1.2, 0.5, 0, 2.7, 0, 0xffd21f); b.cone(1.21, 0.15, 0, 2.5, 0, 0xe03a3a); b.cyl(0.28, 0.1, -0.6, 0.28, 0.5, 0x333333, PI/2); b.cyl(0.28, 0.1, 0.6, 0.28, 0.5, 0x333333, PI/2); b.cyl(0.12, 0.6, 0.3, 1.36, 0.1, 0xd98a4a, 0, 0, PI/2); }},
    pole:{mode:'block', w:0.2, l:0.2, top:9, geo:function(b){ b.cyl(0.07, 2.6, 0, 1.3, 0, 0xd0d6de); b.cyl(0.1, 0.06, 0, 0.03, 0, 0x8a8f96); }},
    seat:{mode:'block', w:0.5, l:0.9, top:1.2, geo:function(b){ b.box(0.9, 0.5, 1.8, 0, 0.3, 0, 0x2a6ae0); b.box(0.15, 0.7, 1.8, -0.4, 0.8, 0, 0x2a6ae0); }},
    vent:{mode:'jump', w:1.0, l:0.4, h:0.55, geo:function(b){ b.box(2.0, 0.6, 0.8, 0, 0.3, 0, 0x9aa0a8); b.box(1.8, 0.08, 0.6, 0, 0.62, 0, 0x6a7078); for(var i = 0; i < 5; i++) b.box(0.06, 0.4, 0.82, -0.8 + i*0.4, 0.3, 0, 0x7a8088); }},
    manhole:{mode:'pit', w:0.75, l:0.75, flat:true, geo:function(b){ b.cyl(0.8, 0.04, 0, 0.03, 0, 0x16181c); b.add('tor', 0.8, 0.8, 0.5, 0, 0.04, 0, 0x8a8f96, PI/2); b.cyl(0.8, 0.06, 1.3, 0.05, 0.6, 0x6a7078, 0.1); }},
    puddle:{mode:'zone', w:1.0, l:1.0, flat:true, slow:0.62, kind:'mud', geo:function(b){ b.cyl(1, 0.03, 0, 0.025, 0, 0x5a3a1e, 0, 0, 0, 'cyl'); b.cyl(0.6, 0.035, 0.2, 0.03, -0.1, 0x6e4a28); b.cyl(0.25, 0.04, -0.4, 0.035, 0.35, 0x7a5632); }},
    sandpit:{mode:'zone', w:1.0, l:1.0, flat:true, slow:0.68, kind:'sand', geo:function(b){ b.cyl(1, 0.03, 0, 0.025, 0, 0xf0c070); b.cyl(0.7, 0.035, -0.1, 0.03, 0.15, 0xf8d490); b.cyl(0.3, 0.04, 0.4, 0.035, -0.3, 0xe0aa58); }},
    crack:{mode:'zone', w:1.0, l:1.0, flat:true, slow:0.75, kind:'crack', geo:function(b){ b.cyl(1, 0.02, 0, 0.02, 0, 0x4aa0d8); b.cyl(0.7, 0.025, 0.1, 0.025, 0, 0x1a5a9a); b.box(1.9, 0.03, 0.12, 0, 0.03, 0.2, 0x1a5a9a, 0.5); b.box(1.6, 0.03, 0.1, 0.1, 0.03, -0.3, 0x1a5a9a, -0.7); }},
    crater:{mode:'zone', w:1.0, l:1.0, flat:true, slow:0.6, kind:'crater', geo:function(b){ b.cyl(1, 0.03, 0, 0.025, 0, 0x55555e); b.cyl(0.75, 0.035, 0, 0.03, 0, 0x3a3a44); b.add('tor', 1, 1, 1.2, 0, 0.06, 0, 0xb0b0ba, PI/2); }},
    water:{mode:'pit', w:1.0, l:1.0, flat:true, splash:true, geo:function(b){ b.box(2, 0.04, 2, 0, 0.03, 0, 0x3a9ae8); b.box(2, 0.05, 0.3, 0, 0.035, -0.5, 0x8ad0ff); b.box(2, 0.05, 0.2, 0, 0.035, 0.4, 0x8ad0ff); }},
    taxi:{mode:'block', w:2.0, l:1.0, top:1.8, geo:function(b){ b.box(4.0, 0.7, 1.7, 0, 0.6, 0, 0xffc81f); b.box(2.2, 0.6, 1.5, -0.1, 1.2, 0, 0xffc81f); b.box(2.24, 0.4, 1.3, -0.1, 1.25, 0, 0x6ab0e0); b.box(1.9, 0.42, 1.54, -0.1, 1.25, 0, 0x6ab0e0); b.box(0.5, 0.18, 0.3, -0.1, 1.6, 0, 0xffffff);
      [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]].forEach(function(p){ b.cyl(0.33, 0.2, p[0], 0.33, p[1], 0x222222, PI/2); }); for(var i = 0; i < 8; i++) b.box(0.25, 0.14, 1.72, -1.75 + i*0.5, 0.62, 0, i % 2 ? 0x222222 : 0xffc81f); }},
    boulder:{mode:'block', w:1.0, l:1.0, top:9, spin:true, geo:function(b){ b.add('rock', 1.15, 1.15, 1.15, 0, 0, 0, 0x8a8478, 0.2, 0.3, 0.1); b.add('rock', 0.5, 0.5, 0.5, 0.7, 0.5, 0.3, 0x7a7468); b.add('rock', 0.5, 0.5, 0.5, -0.6, -0.5, -0.4, 0x9a9488); }},
    tumble:{mode:'jump', w:0.6, l:0.6, h:0.7, spin:true, geo:function(b){ for(var i = 0; i < 5; i++) b.add('tor', 0.5, 0.5, 0.5, 0, 0, 0, i % 2 ? 0x9a7a4a : 0xb89a60, i*0.63, i*1.1, 0); }},
    asteroid:{mode:'jump', w:0.7, l:0.7, h:0.9, spin:true, geo:function(b){ b.add('rock', 0.65, 0.6, 0.65, 0, 0, 0, 0x8a7aa8, 0.2, 0.3, 0.1); b.add('rock', 0.3, 0.3, 0.3, 0.4, 0.3, 0.2, 0xb0a0d0); }},
    shock:{mode:'jump', w:1.0, l:0.5, h:0.3, glow:true, geo:function(b){ b.box(2, 0.25, 0.3, 0, 0.14, 0, 0xffb040); b.box(2, 0.12, 0.7, 0, 0.07, 0, 0xff7a1a); }},
    laserL:{mode:'jump', w:1.0, l:0.25, h:0.45, glow:true, geo:function(b){ b.box(2, 0.1, 0.1, 0, 0.45, 0, 0xff3a5a); b.box(2, 0.22, 0.04, 0, 0.45, 0, 0xff9aa8); }},
    laserH:{mode:'slide', w:1.0, l:0.25, glow:true, geo:function(b){ b.box(2, 0.1, 0.1, 0, 1.25, 0, 0x3aff8a); b.box(2, 0.1, 0.1, 0, 1.6, 0, 0x3aff8a); b.box(2, 0.1, 0.1, 0, 1.95, 0, 0x3aff8a); }},
    laserV:{mode:'block', w:0.35, l:0.25, top:9, glow:true, geo:function(b){ b.box(0.12, 3, 0.12, 0, 1.5, 0, 0xffe03a); b.box(0.5, 0.2, 0.5, 0, 0.1, 0, 0xb8860a); b.box(0.3, 3, 0.04, 0, 1.5, 0, 0xfff3a0); }},
    emit:{mode:'fx', w:0.2, l:0.2, geo:function(b){ b.box(0.3, 2.2, 0.4, 0, 1.1, 0, 0x4a2a7a); b.box(0.34, 0.2, 0.44, 0, 2.2, 0, 0xf2c230); }},
    belt:{mode:'zone', w:1.0, l:1.0, flat:true, glow:true, kind:'belt', geo:function(b){ b.box(2, 0.03, 2, 0, 0.02, 0, 0x2a1a4a); for(var i = 0; i < 3; i++) b.add('cone', 0.3, 0.02, 0.3, -0.55 + i*0.55, 0.045, 0, 0x4ae0ff, 0, 0, 0); }},
    boost:{mode:'zone', w:1.0, l:1.0, flat:true, glow:true, kind:'boost', geo:function(b){ b.box(2, 0.03, 2, 0, 0.02, 0, 0x1a4a2a); for(var i = 0; i < 3; i++){ b.box(1.1, 0.02, 0.18, -0.38, 0.045, -0.6 + i*0.6, 0xa8ff3a, 0.7); b.box(1.1, 0.02, 0.18, 0.38, 0.045, -0.6 + i*0.6, 0xa8ff3a, -0.7); } }},
    beam:{mode:'zone', w:1.0, l:1.0, flat:true, glow:true, slow:0.55, kind:'beam', geo:function(b){ b.cyl(1, 0.03, 0, 0.03, 0, 0xb98bff); b.cyl(0.7, 0.04, 0, 0.035, 0, 0xe0c8ff); b.add('cyl', 0.9, 14, 0.9, 0, 7, 0, 0x8a5ae0); }},
    banana:{mode:'peel', w:0.5, l:0.5, geo:function(b){ b.cone(0.12, 0.4, 0.12, 0.1, 0, 0xffe03a, 0, 0, 1.2); b.cone(0.12, 0.4, -0.12, 0.1, 0, 0xffe03a, 0, 0, -1.2); b.cone(0.12, 0.4, 0, 0.1, 0.14, 0xffe03a, -1.2); b.sph(0.1, 0, 0.14, 0, 0xc9a81a); }}
  };
  EL.OB = OB;
  var obGeo = {};
  function obMesh(type){
    var d = OB[type], g = obGeo[type];
    if(!g){ var b = new EL.Batch(); d.geo(b); g = obGeo[type] = b.geometry(); }
    g.userData.shared = true;
    var m = new T.Mesh(g, d.glow ? (type === 'beam' ? beamMat() : EL.vcGlow()) : EL.vcMat());
    return m;
  }
  var _beam = null; function beamMat(){ return _beam || (_beam = new T.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:0.4, depthWrite:false})); }

  // ---- scenery pieces, all added into a Batch in a local frame (x across, z along the course, y up)
  var PR = EL.PR = {
    tree:function(b, x, z, s, c1, c2){ s = s || 1; b.cyl(0.25*s, 2.2*s, x, 1.1*s, z, 0x7a4a26, 0, 0, 0, 'cyl6'); b.sph(1.5*s, x, 3.2*s, z, c1 || 0x3fa83a); b.sph(1.1*s, x + 0.7*s, 4.0*s, z + 0.3*s, c2 || 0x58c048); b.sph(1.0*s, x - 0.8*s, 3.7*s, z - 0.4*s, c2 || 0x58c048); },
    pine:function(b, x, z, s, c){ s = s || 1; b.cyl(0.22*s, 1.2*s, x, 0.6*s, z, 0x6a4020, 0, 0, 0, 'cyl6'); b.cone(1.5*s, 2.2*s, x, 2.1*s, z, c || 0x2f7a3a); b.cone(1.15*s, 1.9*s, x, 3.4*s, z, c || 0x2f7a3a); b.cone(0.75*s, 1.6*s, x, 4.6*s, z, c || 0x3a8a44); },
    palm:function(b, x, z, s){ s = s || 1; b.cyl(0.22*s, 5*s, x, 2.5*s, z, 0x8a6a3a, 0.08, 0, 0, 'cyl6'); for(var i = 0; i < 6; i++){ var a = i/6*PI*2; b.add('cone', 0.5*s, 2.6*s, 0.15*s, x + Math.cos(a)*1.1*s, 4.9*s, z + 0.2*s + Math.sin(a)*1.1*s, i % 2 ? 0x2f9a3a : 0x48b848, Math.sin(a)*1.2, 0, -Math.cos(a)*1.2); } },
    bush:function(b, x, z, s, c){ s = s || 1; b.sph(0.8*s, x, 0.5*s, z, c || 0x3f9a3a, 0.8); b.sph(0.6*s, x + 0.6*s, 0.4*s, z + 0.2*s, c || 0x4fb040, 0.8); },
    crowd:function(b, x0, x1, y, z, rnd){ var cols = [0xe03a3a, 0x2a6ae0, 0xffd21f, 0x3bb54a, 0xff8a1f, 0xffffff, 0x7b3fd0, 0xff5fa2]; for(var x = x0; x < x1; x += 0.75){ var c = cols[(rnd()*8) | 0], j = rnd()*0.15; b.box(0.45, 0.6, 0.3, x, y + 0.3 + j, z, c); b.box(0.3, 0.3, 0.3, x, y + 0.78 + j, z, [0xe6b58e, 0x8a5a3c, 0xd9a06b][(rnd()*3) | 0]); } },
    // out = which way is away from the course in the local frame (+1 or -1 along x). Pieces start at x = 0 and go outward.
    bleacher:function(b, out, z0, z1, rows, rnd, col){ var cols = [0xe03a3a, 0x2a6ae0, 0xffd21f, 0x3bb54a, 0xff8a1f, 0xffffff, 0x7b3fd0, 0xff5fa2], skin = [0xe6b58e, 0x8a5a3c, 0xd9a06b];
      for(var r = 0; r < rows; r++){ var xx = out*(0.45 + r*0.9), hh = 0.5 + r*0.55; b.box(0.9, hh, z1 - z0, xx, hh/2, (z0 + z1)/2, col || 0x9aa0a8);
        for(var z = z0 + 0.4; z < z1; z += 0.8){ if(rnd() < 0.15) continue; b.box(0.3, 0.6, 0.45, xx, hh + 0.3, z, cols[(rnd()*8) | 0]); b.box(0.28, 0.28, 0.28, xx, hh + 0.75, z, skin[(rnd()*3) | 0]); } }
      b.box(0.3, rows*0.55 + 1.6, z1 - z0, out*(rows*0.9 + 0.15), (rows*0.55 + 1.6)/2, (z0 + z1)/2, col || 0x7a8088); },
    house:function(b, out, w, h, d, c, roof){ var x = out*w/2; b.box(w, h, d, x, h/2, 0, c); b.add('cone', w*0.8, h*0.5, d*0.8, x, h + h*0.25, 0, roof || 0x8a3a2a, 0, PI/4, 0); b.box(0.12, 1.7, 0.9, 0, 0.85, 0, 0x5a3a22); b.box(0.1, 0.9, 0.9, 0, h*0.6, d*0.3, 0xbfe6ff); b.box(0.1, 0.9, 0.9, 0, h*0.6, -d*0.3, 0xbfe6ff); },
    tower:function(b, out, w, h, d, c, win){ var x = out*w/2; b.box(w, h, d, x, h/2, 0, c); for(var y = 3; y < h - 1.5; y += 3.2) b.box(0.1, 1.5, d*0.82, -out*0.02, y, 0, win || 0x9fd8ff); b.box(w*0.5, 1.2, d*0.5, x, h + 0.6, 0, 0x6a7078); },
    lamp:function(b, out, c){ b.cyl(0.08, 4.5, 0, 2.25, 0, 0x3a4048, 0, 0, 0, 'cyl6'); b.box(0.9, 0.1, 0.12, -out*0.4, 4.5, 0, 0x3a4048); b.sph(0.22, -out*0.8, 4.4, 0, c || 0xfff2b0); },
    flag:function(b, x, z, c, h){ h = h || 3; b.cyl(0.05, h, x, h/2, z, 0xd0d0d0, 0, 0, 0, 'cyl6'); b.box(0.04, 0.6, 1.0, x, h - 0.4, z + 0.5, c); },
    gate:function(b, hw, h, c1, c2, check){ b.cyl(0.3, h, -hw - 0.3, h/2, 0, c1); b.cyl(0.3, h, hw + 0.3, h/2, 0, c1); b.box(hw*2 + 1.2, 1.1, 0.5, 0, h, 0, c2);
      if(check){ var n = Math.round(hw*2/0.55); for(var i = 0; i < n; i++) for(var j = 0; j < 2; j++) b.box(0.55, 0.5, 0.54, -hw + 0.27 + i*0.55, h - 0.25 + j*0.5, 0, (i + j) % 2 ? 0x16181c : 0xffffff); } },
    rockArch:function(b, hw, h, c){ b.add('rock', 2.2, h*0.75, 2.4, -hw - 1.8, h*0.5, 0, c); b.add('rock', 2.2, h*0.75, 2.4, hw + 1.8, h*0.5, 0, c, 0, 1, 0); b.add('rock', hw + 3.2, 1.6, 2.2, 0, h + 0.6, 0, c, 0, 0.3, 0); },
    mesa:function(b, x, z, w, h, c, c2){ b.add('cyl6', w, h, w*0.8, x, h/2, z, c, 0, 0.4, 0); b.add('cyl6', w*0.85, h*0.2, w*0.7, x, h*1.05, z, c2 || c, 0, 0.9, 0); },
    berg:function(b, x, z, s){ b.add('cone', 3*s, 6*s, 2.4*s, x, 3*s, z, 0xbfe9ff, 0, 0.5, 0); b.add('cone', 2*s, 3.5*s, 2*s, x + 2*s, 1.75*s, z + s, 0xe6f7ff, 0, 1.2, 0); },
    crater:function(b, x, z, r){ b.add('tor', r, r, r*2.5, x, 0.1, z, 0x8a8a94, PI/2, 0, 0); b.cyl(r*0.9, 0.05, x, 0.03, z, 0x60606a); },
    crystal:function(b, x, z, s, c){ b.add('cone', 0.5*s, 2.4*s, 0.5*s, x, 1.2*s, z, c || 0xb98bff, 0.15, 0, 0.1); b.add('cone', 0.35*s, 1.5*s, 0.35*s, x + 0.6*s, 0.75*s, z + 0.2*s, c || 0xd8b8ff, -0.2, 0, -0.3); },
    column:function(b, x, z, h, c){ b.cyl(0.5, h, x, h/2, z, c || 0xf0f0f0); b.box(1.4, 0.4, 1.4, x, h + 0.2, z, c || 0xf0f0f0); b.box(1.4, 0.4, 1.4, x, 0.2, z, c || 0xf0f0f0); },
    hallArch:function(b, hw, h, c, glow){ b.box(0.8, h, 1.2, -hw - 0.4, h/2, 0, c); b.box(0.8, h, 1.2, hw + 0.4, h/2, 0, c); b.box(hw*2 + 1.6, 0.8, 1.2, 0, h + 0.4, 0, c); },
    stall:function(b, x, z, c){ b.box(2.4, 1.0, 1.4, x, 0.5, z, 0xd8c8a0); b.box(2.8, 0.15, 1.9, x, 2.5, z, c); b.cyl(0.05, 2.5, x - 1.1, 1.25, z - 0.6, 0x8a8f96); b.cyl(0.05, 2.5, x + 1.1, 1.25, z + 0.6, 0x8a8f96); }
  };

  // ---- the course object
  function Course(def, opt){
    this.def = def; this.opt = opt || {}; this.secs = []; this.loop = false; this.laps = 1;
    this.group = new T.Group(); this.obs = []; this.picks = []; this.lace = []; this.bills = []; this.shouts = []; this.movers = [];
    this.B = new EL.Batch(); this.BG = new EL.Batch(); this.gim = {}; this.gravity = 28; this.slip = 0; this.lapGroups = null;
    this.rnd = EL.rng((this.opt.seed || 7) + (def ? def.n*101 : 0));
  }
  var CP = Course.prototype;
  // a stretch of course: length, turn in degrees (+ = left), rise in metres, o = {w: half width, tex, stairs, gap}
  CP.sec = function(len, turn, rise, o){ this.secs.push({len:len, turn:turn || 0, rise:rise || 0, o:o || {}}); return this; };
  CP.oval = function(straight, c, o){ this.sec(straight/2, 0, 0, o).sec(c, 180, 0, o).sec(straight, 0, 0, o).sec(c, 180, 0, o).sec(straight/2, 0, 0, o); this.loop = true; return this; };

  // turn the list of stretches into samples and build the ground. P: {tex, w, shoulder, shoulderW, shoulderTex, ground, rail, skirt, lines, dash, sky, fog, amb, sun, laps, far}
  CP.lay = function(P){
    var C = this, secs = C.secs, i, j, total = 0;
    C.P = P; C.w0 = P.w || 5; C.laps = P.laps || 1;
    for(i = 0; i < secs.length; i++) total += secs[i].len;
    var nReal = Math.round(total/DS); C.len = nReal*DS; C.total = C.len*C.laps;
    var runout = C.loop ? 0 : 90, n = nReal + (C.loop ? 0 : runout/DS), N = n + 1;
    C.n = n; C.nReal = nReal;
    var px = C.px = new Float32Array(N), py = C.py = new Float32Array(N), pz = C.pz = new Float32Array(N), hd = C.hd = new Float32Array(N), wd = C.wd = new Float32Array(N), cv = C.cv = new Float32Array(N);
    var tx = C.tx = new Uint8Array(N), st = C.st = new Uint8Array(N), gp = C.gp = new Uint8Array(N);
    C.texs = [P.tex];
    var x = 0, y = 0, z = 0, h = 0, si = 0, into = 0, s;
    for(i = 0; i < N; i++){
      px[i] = x; py[i] = y; pz[i] = z; hd[i] = h;
      var sc = secs[Math.min(si, secs.length - 1)], o = i >= nReal && !C.loop ? {} : sc.o, real = i < nReal || C.loop;
      wd[i] = o.w || C.w0; st[i] = o.stairs && real ? 1 : 0; gp[i] = o.gap && real ? 1 : 0;
      var tn = o.tex || P.tex, ti = C.texs.indexOf(tn); if(ti < 0){ ti = C.texs.length; C.texs.push(tn); } tx[i] = ti;
      var dh = real ? sc.turn*PI/180*DS/sc.len : 0, dy = real ? sc.rise*DS/sc.len : 0;
      cv[i] = dh/DS;
      x += Math.sin(h + dh/2)*DS; z += Math.cos(h + dh/2)*DS; h += dh; y += dy;
      into += DS; while(si < secs.length && into >= secs[si].len - 0.001){ into -= secs[si].len; si++; }
    }
    if(C.loop){ px[n] = px[0]; py[n] = py[0]; pz[n] = pz[0]; hd[n] = hd[0] + PI*2; wd[n] = wd[0]; }
    // smooth the width changes
    var w2 = new Float32Array(N); for(i = 0; i < N; i++){ var a = 0, c = 0; for(j = -3; j <= 3; j++){ var k = i + j; if(C.loop) k = (k % n + n) % n; else k = clamp(k, 0, N - 1); a += wd[k]; c++; } w2[i] = a/c; } C.wd = wd = w2;
    var minY = 1e9, cx = 0, cz = 0; for(i = 0; i < N; i++){ if(py[i] < minY) minY = py[i]; cx += px[i]; cz += pz[i]; } C.minY = minY; C.cx = cx/N; C.cz = cz/N;
    var ext = 0; for(i = 0; i < N; i++){ var dd = Math.hypot(px[i] - C.cx, pz[i] - C.cz); if(dd > ext) ext = dd; } C.ext = ext;

    // ---- ground
    var g = C.group, last = C.loop ? n : N - 1;
    function ribbon(latA, latB, yo, uvS, keep, stairs){
      var pos = [], uv = [], idx = [], idxAt = new Uint32Array(last + 1), A = {}, Bq = {}, Cq = {}, D = {};
      function quad(s0, s1, ya, yb, la0, lb0, la1, lb1, v0, v1){
        C.at(s0, la0, A); C.at(s0, lb0, Bq); C.at(s1, la1, Cq); C.at(s1, lb1, D);
        var b0 = pos.length/3; pos.push(A.x, ya, A.z, Bq.x, ya, Bq.z, Cq.x, yb, Cq.z, D.x, yb, D.z);
        uv.push(la0/uvS, v0, lb0/uvS, v0, la1/uvS, v1, lb1/uvS, v1); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2);
      }
      for(var i = 0; i < last; i++){
        idxAt[i] = idx.length;
        if(keep && !keep(i)) continue;
        var s0 = i*DS, s1 = s0 + DS, ya = py[i] + yo, yb = py[i + 1] + yo, a0 = latA(i), b0 = latB(i), a1 = latA(i + 1), b1 = latB(i + 1);
        if(stairs && st[i]){
          var steps = 4;
          for(var k = 0; k < steps; k++){ var f0 = k/steps, f1 = (k + 1)/steps, yy = lerp(ya, yb, f1), sa = s0 + DS*f0, sb = s0 + DS*f1, la = lerp(a0, a1, f0), lb = lerp(b0, b1, f0), lc = lerp(a0, a1, f1), ld = lerp(b0, b1, f1);
            quad(sa, sa, lerp(ya, yb, f0), yy, la, lb, la, lb, sa/uvS, sa/uvS + 0.06); quad(sa, sb, yy, yy, la, lb, lc, ld, sa/uvS + 0.06, sb/uvS); }
        } else quad(s0, s1, ya, yb, a0, b0, a1, b1, s0/uvS, s1/uvS);
      }
      idxAt[last] = idx.length;
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(pos.length/3 > 65535 ? new T.Uint32BufferAttribute(idx, 1) : new T.Uint16BufferAttribute(idx, 1)); geo.computeVertexNormals(); geo.computeBoundingSphere();
      geo.userData.idxAt = idxAt; return geo;
    }
    C.ribbons = [];
    var negW = function(i){ return -wd[i]; }, posW = function(i){ return wd[i]; };
    C.texs.forEach(function(tn, ti){
      var geo = ribbon(negW, posW, 0, P.uv || 6, function(i){ return tx[i] === ti && !gp[i]; }, true);
      if(!geo.index.count) return;
      var m = new T.Mesh(geo, surfMat(tn, ti === 0 ? P.tint : null)); m.userData.ti = ti; g.add(m); C.ribbons.push(m);
    });
    C.surf = C.ribbons[0];
    if(P.shoulder){
      var SW = P.shoulderW || 45, sm = surfMat(P.shoulder, P.shoulderTint), keepS = function(i){ return !gp[i]; };
      var m1 = new T.Mesh(ribbon(function(i){ return -wd[i] - SW; }, negW, -0.06, 9, keepS), sm), m2 = new T.Mesh(ribbon(posW, function(i){ return wd[i] + SW; }, -0.06, 9, keepS), sm);
      g.add(m1); g.add(m2); C.ribbons.push(m1, m2);
    }
    if(P.ground){
      var gs = (ext + 400)*2, gt = EL.tex('tex/' + P.ground, true), gm = new T.MeshLambertMaterial({map:gt || null, color:gt ? (P.groundTint || 0xffffff) : (TEXCOL[P.ground] || 0x66aa44)});
      var pg = new T.PlaneGeometry(gs, gs); pg.rotateX(-PI/2); var uvA = pg.attributes.uv; for(i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i)*gs/10, uvA.getY(i)*gs/10);
      var gm2 = new T.Mesh(pg, gm); gm2.position.set(C.cx, minY - 0.08 + (P.groundY || 0), C.cz); g.add(gm2);
    }
    if(P.farGround != null){ var fg = new T.Mesh(new T.PlaneGeometry(9000, 9000).rotateX(-PI/2), new T.MeshBasicMaterial({color:P.farGround})); fg.position.set(C.cx, minY - (P.farY || 0.5), C.cz); g.add(fg); }
    if(P.rail != null){
      var rm = new T.MeshBasicMaterial({color:P.rail, side:T.DoubleSide}), keepR = function(i){ return !gp[i]; };
      var r1 = new T.Mesh(ribbon(function(i){ return -wd[i] - 0.35; }, negW, 0.06, 4, keepR), rm), r2 = new T.Mesh(ribbon(posW, function(i){ return wd[i] + 0.35; }, 0.06, 4, keepR), rm);
      g.add(r1); g.add(r2); C.ribbons.push(r1, r2);
    }
    // side walls: d > 0 hangs down from the edges (a thick deck, a building), d < 0 stands up (a hallway). from/to limit it to a stretch.
    (P.skirts || (P.skirt ? [P.skirt] : [])).forEach(function(SKP){
      var sd = SKP.d, A2 = {}, B2 = {}, pos2 = [], idx2 = [], idxAt2 = new Uint32Array(last + 1), i0 = SKP.from != null ? SKP.from/DS : 0, i1 = SKP.to != null ? SKP.to/DS : last, e = SKP.out != null ? SKP.out : 0.35;
      var wall = function(sa, la, sb, lb, ya, yb){ C.at(sa, la, A2); C.at(sb, lb, B2); var b0 = pos2.length/3; pos2.push(A2.x, ya, A2.z, B2.x, yb, B2.z, A2.x, ya - sd, A2.z, B2.x, yb - sd, B2.z); idx2.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); };
      for(i = 0; i < last; i++){
        idxAt2[i] = idx2.length; if(gp[i] || i < i0 || i >= i1) continue;
        wall(i*DS, -wd[i] - e, i*DS + DS, -wd[i + 1] - e, py[i] - 0.02, py[i + 1] - 0.02); wall(i*DS, wd[i] + e, i*DS + DS, wd[i + 1] + e, py[i] - 0.02, py[i + 1] - 0.02);
        if(sd > 0 && (i === 0 || gp[i - 1])) wall(i*DS, -wd[i] - e, i*DS, wd[i] + e, py[i] - 0.02, py[i] - 0.02);
        if(sd > 0 && (i === last - 1 || gp[i + 1])) wall(i*DS + DS, -wd[i + 1] - e, i*DS + DS, wd[i + 1] + e, py[i + 1] - 0.02, py[i + 1] - 0.02);
      }
      idxAt2[last] = idx2.length;
      var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); sg.setIndex(idx2); sg.computeVertexNormals(); sg.userData.idxAt = idxAt2;
      var skm = new T.Mesh(sg, new T.MeshLambertMaterial({color:SKP.c, side:T.DoubleSide})); g.add(skm); if(sd > 0) C.ribbons.push(skm);
    });
    if(P.ceil){ var ci0 = P.ceil.from != null ? P.ceil.from/DS : 0, ci1 = P.ceil.to != null ? P.ceil.to/DS : last;
      g.add(new T.Mesh(ribbon(function(i){ return -wd[i] - 0.4; }, function(i){ return wd[i] + 0.4; }, P.ceil.y, 6, function(i){ return i >= ci0 && i < ci1; }), surfMat(P.ceil.tex, P.ceil.tint))); }
    if(P.lines){
      var lm = new T.MeshBasicMaterial({color:P.lineColor || 0xffffff, side:T.DoubleSide});
      P.lines.forEach(function(L){ var lat = L, dash = P.dash && L === 0; g.add(new T.Mesh(ribbon(function(){ return lat - 0.06; }, function(){ return lat + 0.06; }, 0.03, 4, function(i){ return !gp[i] && !st[i] && i < nReal && (!dash || i % 4 < 2); }), lm)); });
    }
    // ---- sky, fog, light
    C.fog = new T.Fog(P.fog[0], P.fog[1], P.fog[2]); C.bg = new T.Color(P.fog[0]);
    C.skyMesh = null;
    var skyT = EL.tex('tex/sky-' + P.sky);
    if(skyT){
      var full = P.skyFull, sgeo = new T.SphereGeometry(2600, 32, 16, 0, PI*2, 0, full ? PI : PI*0.53);
      if(full){ skyT.wrapT = T.MirroredRepeatWrapping; var su = sgeo.attributes.uv; for(i = 0; i < su.count; i++) su.setY(i, su.getY(i)*2 - 1 < 0 ? -(su.getY(i)*2 - 1) : su.getY(i)*2 - 1); }
      C.skyMesh = new T.Mesh(sgeo, new T.MeshBasicMaterial({map:skyT, side:T.BackSide, fog:false, depthWrite:false, color:P.skyTint || 0xffffff}));
      C.skyMesh.position.set(C.cx, minY - (full ? 0 : 60), C.cz); C.skyMesh.rotation.y = P.skyRot || 0; C.skyMesh.renderOrder = -10; g.add(C.skyMesh);
    }
    if(P.stars){ var sp = [], rr = EL.rng(99); for(i = 0; i < 700; i++){ var a1 = rr()*PI*2, a2 = Math.acos(rr()*2 - 1), R0 = 1500; sp.push(C.cx + R0*Math.sin(a2)*Math.cos(a1), minY + R0*Math.cos(a2), C.cz + R0*Math.sin(a2)*Math.sin(a1)); }
      var stg = new T.BufferGeometry(); stg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); g.add(new T.Points(stg, new T.PointsMaterial({color:0xffffff, size:3, sizeAttenuation:false, fog:false}))); }
    C.hemi = new T.HemisphereLight(P.amb ? P.amb[0] : 0xffffff, P.amb ? P.amb[1] : 0x8a9a7a, P.amb ? P.amb[2] : 1.5);
    C.sun = new T.DirectionalLight(P.sun ? P.sun[0] : 0xffffff, P.sun ? P.sun[1] : 1.6); C.sun.position.set(0.5, 1, 0.3);
    g.add(C.hemi); g.add(C.sun);
    C.side = P.side != null ? P.side : 1.7;   // how far outside the edge the sideline people stand
    return C;
  };

  // world position for (s, lat): out.x, out.y, out.z, out.h (heading)
  CP.at = function(s, lat, out){
    var n = this.n, f = s/DS, i, t;
    if(this.loop){ f = ((f % n) + n) % n; i = f | 0; t = f - i; }
    else { i = f | 0; if(i < 0) i = 0; if(i > n - 1) i = n - 1; t = f - i; }
    var j = i + 1, h = this.hd[i] + (this.hd[j] - this.hd[i])*t;
    out.x = this.px[i] + (this.px[j] - this.px[i])*t - Math.cos(h)*lat;
    out.z = this.pz[i] + (this.pz[j] - this.pz[i])*t + Math.sin(h)*lat;
    out.y = this.py[i] + (this.py[j] - this.py[i])*t; out.h = h; return out;
  };
  CP.idx = function(s){ var n = this.n, i = Math.floor(s/DS); if(this.loop) i = ((i % n) + n) % n; else i = clamp(i, 0, n - 1); return i; };
  CP.width = function(s){ var n = this.n, f = s/DS, i; if(this.loop){ f = ((f % n) + n) % n; } else f = clamp(f, 0, n - 1); i = f | 0; return this.wd[i] + (this.wd[Math.min(i + 1, n)] - this.wd[i])*(f - i); };
  CP.curv = function(s){ return this.cv[this.idx(s)]; };
  CP.slope = function(s){ var i = this.idx(s); return (this.py[i + 1] - this.py[i])/DS; };
  CP.isGap = function(s){ return this.gp[this.idx(s)] === 1; };
  CP.isStairs = function(s){ return this.st[this.idx(s)] === 1; };
  // end of the gap that contains s
  CP.gapEnd = function(s){ var i = this.idx(s), k = 0; while(this.gp[i] && k++ < 200) i++; return i*DS; };

  // ---- obstacles
  var tmp = {};
  // o: {w, l, lap, mv:{kind,...}, ...extra}
  CP.ob = function(type, s, lat, o){
    var d = OB[type], ob = {type:type, d:d, s:s, lat:lat || 0, w:d.w, l:d.l, mode:d.mode, h:d.h || 0, top:d.top || 9, on:true, lap:-1, s0:s, lat0:lat || 0, yo:0};
    if(o) for(var k in o) ob[k] = o[k];
    var m = ob.mesh = obMesh(type);
    if(d.flat) m.scale.set(ob.w/d.w, 1, ob.l/d.l); else if(ob.w !== d.w && !d.spin) m.scale.x = ob.w/d.w; else if(d.spin){ var sc = ob.w/d.w; m.scale.setScalar(sc); }
    if(ob.sy) m.scale.y = ob.sy;
    this.placeOb(ob);
    (ob.lap >= 0 && this.lapGroups ? this.lapGroups[ob.lap] : this.group).add(m);
    this.obs.push(ob); if(ob.mv) this.movers.push(ob);
    return ob;
  };
  CP.placeOb = function(ob){
    this.at(ob.s, ob.lat, tmp); var m = ob.mesh;
    m.position.set(tmp.x, tmp.y + (ob.d.spin ? ob.w*(ob.type === 'boulder' ? 1.1 : 0.8) : 0) + ob.yo, tmp.z);
    if(!ob.d.spin) m.rotation.y = tmp.h + (ob.rot || 0);
  };
  CP.removeOb = function(ob){ ob.on = false; ob.dead = true; if(ob.mesh.parent) ob.mesh.parent.remove(ob.mesh); };
  // a row across the course leaving out gaps: e.g. hurdles in every lane
  CP.row = function(type, s, lats, o){ for(var i = 0; i < lats.length; i++) this.ob(type, s, lats[i], o); };
  // moving obstacles
  CP.update = function(dt, time, slowK){
    var mv = this.movers, i, ob, m, d2 = dt*slowK;
    for(i = 0; i < mv.length; i++){
      ob = mv[i]; if(ob.dead) continue; m = ob.mv;
      m.t = (m.t || 0) + d2;
      if(m.kind === 'cross'){ ob.lat = ob.lat0 + m.amp*Math.sin(m.t*m.sp + (m.ph || 0)); ob.mesh.rotation.z = 0; if(ob.d.spin){ ob.mesh.rotation.x += d2*4; } }
      else if(m.kind === 'drive'){ var u = ((m.t*m.sp + (m.ph || 0)) % 2 + 2) % 2, tri = u < 1 ? u : 2 - u, e = tri*tri*(3 - 2*tri); ob.lat = ob.lat0 + m.amp*(e*2 - 1); ob.rot = u < 1 ? 0 : PI; }
      else if(m.kind === 'roll'){ ob.s = ob.s0 - ((m.t*m.sp + (m.ph || 0)) % m.range); ob.mesh.rotation.x -= d2*m.sp/1.1; if(ob.s < 4) ob.s += m.range; }
      else if(m.kind === 'jog'){ if(ob.slowT > 0) ob.slowT -= d2; ob.s += m.sp*d2; ob.lat = ob.lat0 + Math.sin(m.t*m.wob + m.ph)*m.wa; }
      else if(m.kind === 'back'){ ob.s -= m.sp*d2; m.life -= d2; if(m.life <= 0){ this.removeOb(ob); continue; } }
      else if(m.kind === 'blink'){ var on = ((m.t + (m.ph || 0)) % m.per) < m.on; ob.on = on; ob.mesh.visible = on; }
      else if(m.kind === 'life'){ m.life -= dt; if(m.life <= 0){ this.removeOb(ob); continue; } }
      if(m.kind !== 'blink' && m.kind !== 'life') this.placeOb(ob);
    }
    if(this.anim) this.anim(dt, time);
  };

  // ---- pickups
  CP.laces = function(s, count, lat, o){
    o = o || {}; var gapS = o.gap || 2.4;
    for(var i = 0; i < count; i++){ var ss = s + i*gapS, la = lat + (o.dlat || 0)*i + (o.wave ? Math.sin(i*0.7)*o.wave : 0), y = 0.9 + (o.arc ? Math.sin(i/(count - 1)*PI)*o.arc : 0) + (o.y || 0);
      this.lace.push({s:ss, lat:la, y:y, alive:true, i:this.lace.length, lap:o.lap == null ? -1 : o.lap}); }
  };
  CP.pick = function(type, s, lat, o){ if(type === 'box' && this.opt.noItems) return; var p = {type:type, s:s, lat:lat || 0, alive:true, t0:0, lap:-1, y:type === 'box' ? 1.1 : 1.0}; if(o) for(var k in o) p[k] = o[k]; this.picks.push(p); return p; };
  // a standing picture beside the course (always faces the camera)
  CP.bill = function(name, s, lat, h, o){
    if(!EL.have(name)) return null;
    var sp = new T.Sprite(EL.spriteMat(name)); this.at(s, lat, tmp);
    var t = sp.material.map, hh = h || 2; sp.center.set(0.5, 0); sp.position.set(tmp.x, tmp.y + ((o && o.y) || 0), tmp.z); sp.scale.set(hh*0.6, hh, 1);
    var fix = function(){ var im = t.image; if(im && im.width) sp.scale.set(hh*im.width/im.height, hh, 1); };
    if(t.image && t.image.width) fix(); else { var iv = setInterval(function(){ if(t.image && t.image.width){ fix(); clearInterval(iv); } }, 200); setTimeout(function(){ clearInterval(iv); }, 8000); }
    this.group.add(sp); var b = {sp:sp, s:s, lat:lat, name:name, h:hh}; this.bills.push(b); return b;
  };
  // put scenery into the merged batch at (s, lat); fn(batch) draws in the local frame
  CP.prop = function(s, lat, fn, glow, yo){ this.at(s, lat, tmp); var b = glow ? this.BG : this.B; b.at(tmp.x, tmp.y + (yo || 0), tmp.z, tmp.h); fn(b); b.xf = null; };
  // both sides of the course every `step` metres: fn(batch, side(-1/1), i, s)
  CP.sides = function(s0, s1, step, off, fn, glow){ var k = 0; for(var s = s0; s < s1; s += step, k++){ for(var sd = -1; sd <= 1; sd += 2){ var C = this, ww = C.width(s); (function(sd){ C.prop(s, sd*(ww + off), function(b){ fn(b, sd, k, s); }, glow); })(sd); } } };
  // a person on the sideline who calls out when the runner goes by
  CP.cheer = function(name, s, side, h, who, text, face){
    var w = this.width(s), lat = side*(w + this.side);
    if(this.P.void && this.side > 0) this.prop(s, lat, function(b){ b.cyl(1.3, 0.3, 0, -0.17, 0, 0x4a2a8a); b.cyl(1.0, 0.5, 0, -0.5, 0, 0x2a1a5a); });
    this.bill(name, s, lat, h);
    this.shouts.push({s:s, who:who, text:text, face:face || name, lap:-1});
  };

  // finish building: merged scenery meshes, the gold laces, pickup sprites
  CP.seal = function(){
    var C = this, g = C.group, i;
    if(C.B.n) g.add(C.B.mesh());
    if(C.BG.n) g.add(C.BG.mesh(EL.vcGlow()));
    C.B = C.BG = null;
    // gold laces: one instanced mesh of crossed pictures
    var L = C.lace, n = L.length;
    if(n){
      var pg = new T.PlaneGeometry(0.75, 0.66), p2 = pg.clone().rotateY(PI/2), pos = [], uv = [], idx = [], k;
      [pg, p2].forEach(function(q, qi){ var P = q.attributes.position, U = q.attributes.uv; for(k = 0; k < P.count; k++){ pos.push(P.getX(k), P.getY(k), P.getZ(k)); uv.push(U.getX(k), U.getY(k)); } for(k = 0; k < q.index.count; k++) idx.push(q.index.getX(k) + qi*4); });
      var lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); lg.setIndex(idx);
      var lt = EL.tex('pick-lace'), lmat = new T.MeshBasicMaterial({map:lt || null, color:lt ? 0xffffff : 0xffd21f, transparent:true, alphaTest:0.4, side:T.DoubleSide});
      var im = C.laceMesh = new T.InstancedMesh(lg, lmat, n), m4 = new T.Matrix4(); im.frustumCulled = false;
      for(i = 0; i < n; i++){ C.at(L[i].s, L[i].lat, tmp); L[i].x = tmp.x; L[i].yw = tmp.y + L[i].y; L[i].z = tmp.z; m4.makeRotationY(tmp.h + i*0.5); m4.setPosition(tmp.x, L[i].yw, tmp.z); im.setMatrixAt(i, m4); }
      g.add(im);
    }
    var names = {box:'pick-box', cup:'pick-cup', star:'pick-star', crystal:'pick-crystal'}, sizes = {box:1.25, cup:0.8, star:1.0, crystal:1.0};
    C.picks.forEach(function(p){ var sp = new T.Sprite(EL.spriteMat(names[p.type], p.type === 'box' ? '#ff8a1f' : '#5ad0ff')); C.at(p.s, p.lat, tmp); sp.position.set(tmp.x, tmp.y + p.y, tmp.z); sp.scale.setScalar(sizes[p.type]); p.sp = sp; p.by = tmp.y + p.y; g.add(sp); });
    C.obs.sort(function(a, b){ return a.s - b.s; });
    C.lace.sort(function(a, b){ return a.s - b.s; });
    return C;
  };
  var hide = new T.Matrix4().makeScale(0, 0, 0), show = new T.Matrix4();
  CP.takeLace = function(l){ l.alive = false; this.laceMesh.setMatrixAt(l.i, hide); this.laceMesh.instanceMatrix.needsUpdate = true; };
  CP.resetLaces = function(lap){ var L = this.lace; if(!this.laceMesh) return; for(var i = 0; i < L.length; i++){ var l = L[i]; if(!l.alive){ l.alive = true; show.makeRotationY(i*0.5); show.setPosition(l.x, l.yw, l.z); this.laceMesh.setMatrixAt(l.i, show); } } this.laceMesh.instanceMatrix.needsUpdate = true; };
  // hide the ground behind `s` (the comet breaking up)
  CP.cutBehind = function(s){ var i = clamp(Math.floor(s/DS), 0, this.n - 1); this.ribbons.forEach(function(m){ var ia = m.geometry.userData.idxAt; if(ia) m.geometry.setDrawRange(ia[i], Infinity); }); };
  CP.dispose = function(){ this.group.children.forEach(function(o){ if((o.isMesh || o.isPoints) && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); };

  EL.Course = Course; EL.DS = DS;
})();
