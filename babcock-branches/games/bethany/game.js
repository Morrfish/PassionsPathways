// BETHANY: ISLE OF EMBERMOSS. An original 3D open-world fantasy adventure for Babcock Branches.
// The models come from Blender (blender/build_models.py writes models.js). Pictures come from tex/ when they
// are listed in window.BETHANY_TEX (see index.html); anything missing is drawn in flat colours.
(function(){
'use strict';
var T = THREE, W = 960, H = 560;
var cv = document.getElementById('c'), hud = document.getElementById('hud'), g = hud.getContext('2d');
var HAVE = (window.BETHANY_TEX || '').split(' ').filter(Boolean);
function have(n){ return HAVE.indexOf(n) >= 0; }
var touch = matchMedia('(pointer:coarse)').matches;
function $(id){ return document.getElementById(id); }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function lerp(a, b, k){ return a + (b - a)*k; }
function dist(ax, az, bx, bz){ return Math.hypot(ax - bx, az - bz); }
var FONT = '"Trebuchet MS", system-ui, sans-serif';
// one repeatable random stream for building the world, so the island is the same every time
var seed = 12345; function srnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
function sr(a, b){ return a + srnd()*(b - a); }

// ---------- the shape of the island ----------
var VIL = {x:0, z:45}, FOR = {x:-62, z:5}, FEN = {x:62, z:35}, RUI = {x:5, z:-68}, BAR = {x:68, z:-38}, SHR = {x:-30, z:70};
var GATE = {x:5, z:-41}, CAMP = {x:-38, z:14}, BX = 400, BZ = 0, CELL = 4;
function hash(x, z){ var s = Math.sin(x*127.1 + z*311.7)*43758.5453; return s - Math.floor(s); }
function vnoise(x, z){ var xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi; xf = xf*xf*(3 - 2*xf); zf = zf*zf*(3 - 2*zf);
  return lerp(lerp(hash(xi, zi), hash(xi + 1, zi), xf), lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), xf), zf); }
function fbm(x, z){ return vnoise(x, z)*.6 + vnoise(x*2.1 + 7, z*2.1 + 3)*.3 + vnoise(x*4.3 + 1, z*4.3 + 5)*.1; }
function flat(h, x, z, c, R, to){ var d = dist(x, z, c.x, c.z); if(d >= R) return h; var k = clamp((R - d)/(R*.4), 0, 1); k = k*k*(3 - 2*k); return lerp(h, to, k); }
function heightW(x, z){
  var r = Math.hypot(x, z), h = 2 + 7*fbm(x*.03 + 5, z*.03 + 9) + clamp((-z - 15)/50, 0, 1)*4;
  var e = clamp((118 - (r + (fbm(x*.02 + 40, z*.02 + 40) - .5)*30))/26, 0, 1); e = e*e*(3 - 2*e);
  h = h*e - (1 - e)*3;
  h = flat(h, x, z, VIL, 30, 3.2); h = flat(h, x, z, RUI, 46, 9); h = flat(h, x, z, FEN, 40, .5 + vnoise(x*.25, z*.25)*.55);
  h = flat(h, x, z, BAR, 12, 6.5); h = flat(h, x, z, SHR, 9, 3.4); h = flat(h, x, z, CAMP, 9, heightBase(CAMP));
  return h;
}
function heightBase(c){ return 2 + 7*fbm(c.x*.03 + 5, c.z*.03 + 9); }
var PATHS = [[[0, 45], [-18, 34], [-30, 22], [-38, 16]], [[0, 45], [30, 44], [48, 38], [62, 40]], [[0, 45], [3, 20], [6, -10], [5, -40]], [[5, -34], [30, -36], [50, -38], [64, -38]], [[0, 45], [-14, 58], [-28, 68]], [[0, 45], [0, 80]]];
function segD(px, pz, a, b){ var dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((px - a[0])*dx + (pz - a[1])*dz)/(dx*dx + dz*dz), 0, 1); return Math.hypot(px - a[0] - dx*t, pz - a[1] - dz*t); }
function onPath(x, z, w){ for(var i = 0; i < PATHS.length; i++) for(var j = 0; j < PATHS[i].length - 1; j++) if(segD(x, z, PATHS[i][j], PATHS[i][j + 1]) < w) return true; return false; }
function region(x, z, h){
  if(dist(x, z, RUI.x, RUI.z) < 28) return 'ruins';
  if(dist(x, z, FEN.x, FEN.z) < 37) return onPath(x, z, 1.3) ? 'path' : 'marsh';
  if(h < 1.1) return 'sand';
  if(dist(x, z, VIL.x, VIL.z) < 13 || onPath(x, z, 1.5)) return 'path';
  if(dist(x, z, FOR.x, FOR.z) < 46) return 'forest';
  if(h > 10.8 || dist(x, z, BAR.x, BAR.z) < 14) return 'rock';
  return 'grass';
}
var REG = {grass:{c:0x6aa84a, t:'ground-grass'}, forest:{c:0x3f7a3a, t:'ground-forest'}, marsh:{c:0x4a6a4a, t:'ground-marsh'}, path:{c:0xa8875a, t:'ground-path'}, sand:{c:0xe2cf9a, t:'ground-sand'}, rock:{c:0x8a8a84, t:'ground-rock'}, ruins:{c:0xa9a596, t:'ground-ruins'}};
var REGN = Object.keys(REG);

// the Hollowbarrow is its own little place, far off to the side of the island
var BMAP = ["###########", "#M...#...c#", "#....#.w..#", "#....#....#", "##.###.####", "#..w...w..#", "#.####.##.#", "#.#c.#..#.#", "#E#..w..#.#", "###########"];
function bcell(x, z){ return {c:Math.floor((x - BX)/CELL), r:Math.floor((z - BZ)/CELL)}; }
function bsolid(c, r){ return r < 0 || r >= BMAP.length || c < 0 || c >= BMAP[0].length || BMAP[r][c] === '#'; }
function bpos(c, r){ return {x:BX + (c + .5)*CELL, z:BZ + (r + .5)*CELL}; }
function findB(ch){ var out = []; BMAP.forEach(function(row, r){ for(var c = 0; c < row.length; c++) if(row[c] === ch) out.push(bpos(c, r)); }); return out; }
var BENT = findB('E')[0];
function height(x, z, zone){ return zone === 'barrow' ? 0 : heightW(x, z); }

// ---------- renderer ----------
var renderer = new T.WebGLRenderer({canvas:cv, antialias:false, powerPreference:'high-performance'});
var scene = new T.Scene(), cam = new T.PerspectiveCamera(62, W/H, .2, 300);
scene.fog = new T.Fog(0x9fc8d8, 40, 150); scene.background = new T.Color(0x9fc8d8);
var hemi = new T.HemisphereLight(0xffffff, 0x8a9a80, 1.7), sun = new T.DirectionalLight(0xfff2d8, 1.6); sun.position.set(.5, .8, .3); scene.add(hemi, sun);
var torch = new T.PointLight(0xffb060, 0, 26, 1.2); scene.add(torch);
var lastW = 0, lastH = 0;
function resize(){ var w = cv.clientWidth, h = cv.clientHeight; if(!w || (w === lastW && h === lastH)) return; lastW = w; lastH = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.25 : 1.5)); renderer.setSize(w, h, false); }

// ---------- pictures ----------
var loader = new T.TextureLoader();
function tex(n, cb){ if(!have(n)) return; loader.load('tex/' + n + '.webp', function(t){ t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); cb(t); }); }
function cmat(color, name, rep, opt){ var m = new T.MeshLambertMaterial(Object.assign({color:color}, opt || {})); if(name) tex(name, function(t){ if(rep) t.repeat.set(rep, rep); m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }); return m; }
var IMG = {};
var SHEET = {'icons-items':[4, 2], 'icons-items-2':[4, 2], 'icons-skills':[4, 2], 'icons-finds':[4, 2], 'npc-portraits-a':[3, 2], 'npc-portraits-b':[3, 1], 'Bethany-faces':[4, 1], 'creatures':[7, 1]};
function sprCss(sh, i){ var d = SHEET[sh], c = i % d[0], r = Math.floor(i/d[0]); return 'background-image:url(tex/' + sh + '.webp);background-size:' + d[0]*100 + '% ' + d[1]*100 + '%;background-position:' + (d[0] > 1 ? c*100/(d[0] - 1) : 0) + '% ' + (d[1] > 1 ? r*100/(d[1] - 1) : 0) + '%'; }
function spr(sh, i, cls){ return have(sh) ? '<i class="ic' + (cls ? ' ' + cls : '') + '" style="' + sprCss(sh, i) + '"></i>' : ''; }
function drawSpr(ctx, sh, i, x, y, w){ var im = IMG[sh]; if(!im) return false; var d = SHEET[sh], cw = im.width/d[0], ch = im.height/d[1]; ctx.drawImage(im, (i % d[0])*cw, Math.floor(i/d[0])*ch, cw, ch, x, y, w, w); return true; }
var PORT = {elder:['npc-portraits-a', 0], smith:['npc-portraits-a', 1], healer:['npc-portraits-a', 2], farmer:['npc-portraits-a', 3], hunter:['npc-portraits-a', 4], witch:['npc-portraits-a', 5], merchant:['npc-portraits-b', 0], keeper:['npc-portraits-b', 1]};
var QICON = {blade:['icons-items', 1], moss:['icons-finds', 4], hermit:['icons-finds', 6], key:['icons-items-2', 7], lantern:['icons-finds', 7], goat:['icons-finds', 3], glow:['icons-finds', 0], bow:['icons-items-2', 0], bounty:['icons-items-2', 3], runes:['icons-finds', 1]};
var SKICON = {might:0, aim:1, lore:2, vigor:3}, SPICON = {spark:4, mend:5, frost:6}, CHICON = {moss:4, fen:5, ember:6}, FINDICON = {glowcap:0, rune:1, chest:2, goat:3, lantern:7};
// the picture for a line of shop or reward text, found by the name of the thing in it
function textIcon(s){ var i;
  for(i = 0; i < WEAPONS.length; i++) if(s.indexOf(WEAPONS[i].n) >= 0) return spr('icons-items', i);
  for(i = 0; i < ARMOURS.length; i++) if(s.indexOf(ARMOURS[i].n) >= 0) return spr('icons-items', 4 + i);
  for(i = 1; i < BOWS.length; i++) if(s.indexOf(BOWS[i].n) >= 0) return spr('icons-items-2', i - 1);
  for(i in CHARMS) if(i !== 'none' && s.indexOf(CHARMS[i].n) >= 0) return spr('icons-items-2', CHICON[i]);
  for(i in SPELLS) if(s.indexOf('learn ' + SPELLS[i].n) >= 0 || s.indexOf('Learn ' + SPELLS[i].n) >= 0) return spr('icons-skills', SPICON[i]);
  if(/potion/i.test(s)) return spr('icons-items-2', 2); return ''; }
['Bethany-faces', 'icons-items-2', 'icons-skills', 'icons-finds', 'map-parchment'].forEach(function(n){ if(!have(n)) return; var i = new Image(); i.onload = function(){ IMG[n] = i; }; i.src = 'tex/' + n + '.webp'; });

// ---------- models from Blender ----------
var MAT_V = new T.MeshLambertMaterial({vertexColors:true}), MAT_G = new T.MeshBasicMaterial({vertexColors:true});
var GEO = {}, tmpC = new T.Color();
// metres one copy of each texture covers on a model, and its average colour (so a face's own colour can tint it)
var TEXI = {'tex-plaster':[3, 232, 190, 134], 'tex-thatch':[2.4, 201, 124, 38], 'tex-roof-moss':[2.4, 103, 71, 37], 'tex-wood':[1.8, 137, 67, 26], 'tex-stone':[2.6, 145, 139, 79], 'tex-stone-dark':[2.6, 80, 57, 53], 'tex-metal':[1.3, 58, 53, 47],
  'tex-bark':[1.5, 123, 67, 33], 'tex-pine':[.95, 38, 61, 32], 'tex-leaves':[1.05, 70, 87, 24], 'tex-moss-fur':[1.3, 101, 125, 8], 'tex-cloth':[.55, 95, 23, 43], 'tex-golem':[1.7, 87, 100, 91], 'tex-ember':[1.7, 93, 53, 52], 'ground-rock':[1.8, 112, 102, 85], 'ground-grass':[2.5, 99, 116, 30]};
var TN = window.BETHANY_MODEL_TEX || [], TMAT = {};
function tmat(n){
  if(!n) return MAT_V;
  if(!TMAT[n]){ var face = n === 'Bethany-face', m = TMAT[n] = new T.MeshLambertMaterial(face ? {transparent:true, alphaTest:.04} : {vertexColors:true}); tex(n, function(t){ if(face) t.wrapS = t.wrapT = T.ClampToEdgeWrapping; m.map = t; m.needsUpdate = true; }); }
  return TMAT[n];
}
// one geometry for a list of model parts; faces are grouped by texture. off: add each part's pivot (for whole, unjointed models)
function buildGeo(list, off){
  var bk = {}, names = [];
  list.forEach(function(p){
    if(p.uv) return;   // the painted face patch is no longer used
    var nf = p.v.length/9, ft = [], r = p.t || [], i, k, v = p.v, px = p.p[0], py = p.p[1], pz = p.p[2], ox = off ? px : 0, oy = off ? py : 0, oz = off ? pz : 0;
    for(i = 0; i < r.length; i += 2) for(k = 0; k < r[i + 1]; k++) ft.push(r[i]);
    for(i = 0; i < nf; i++){
      var tn = p.uv ? 'Bethany-face' : (TN[ft[i] || 0] || ''), cr = p.c[i*3], cg = p.c[i*3 + 1], cb = p.c[i*3 + 2], a = i*9, I = null;
      if(tn && !have(tn)){ if(p.uv){ cr = 226; cg = 168; cb = 130; } tn = ''; }
      if(tn && !p.uv){ I = TEXI[tn]; cr = clamp(1 + (cr/I[1] - 1)*.55, .45, 1.3)*255; cg = clamp(1 + (cg/I[2] - 1)*.55, .45, 1.3)*255; cb = clamp(1 + (cb/I[3] - 1)*.55, .45, 1.3)*255; }
      var b = bk[tn]; if(!b){ b = bk[tn] = {pos:[], col:[], uv:[]}; names.push(tn); }
      tmpC.setRGB(cr/255, cg/255, cb/255, T.SRGBColorSpace);
      var ux = v[a + 3] - v[a], uy = v[a + 4] - v[a + 1], uz = v[a + 5] - v[a + 2], wx = v[a + 6] - v[a], wy = v[a + 7] - v[a + 1], wz = v[a + 8] - v[a + 2];
      var nx = Math.abs(uy*wz - uz*wy), ny = Math.abs(uz*wx - ux*wz), nz = Math.abs(ux*wy - uy*wx);
      for(k = 0; k < 3; k++){ var x = v[a + k*3], y = v[a + k*3 + 1], z = v[a + k*3 + 2]; b.pos.push(x + ox, y + oy, z + oz); b.col.push(tmpC.r, tmpC.g, tmpC.b);
        if(p.uv) b.uv.push(p.uv[i*6 + k*2], p.uv[i*6 + k*2 + 1]); else if(I){ x += px; y += py; z += pz; if(ny >= nx && ny >= nz) b.uv.push(x/I[0], z/I[0]); else if(nx >= nz) b.uv.push(z/I[0], y/I[0]); else b.uv.push(x/I[0], y/I[0]); } else b.uv.push(0, 0); }
    }
  });
  var pos = [], col = [], uv = [], geo = new T.BufferGeometry(), mats = [];
  names.forEach(function(n, mi){ var b = bk[n]; geo.addGroup(pos.length/3, b.pos.length/3, mi); pos = pos.concat(b.pos); col = col.concat(b.col); uv = uv.concat(b.uv); mats.push(tmat(n)); });
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  return {geo:geo, mats:mats};
}
function model(name, s){
  var def = window.BETHANY_MODELS[name], grp = new T.Group(), parts = {}; if(!GEO[name]) GEO[name] = def.map(function(p){ return buildGeo([p]); });
  def.forEach(function(p, i){ var pg = new T.Group(), q = GEO[name][i]; pg.add(new T.Mesh(q.geo, p.n.indexOf('glow') === 0 ? MAT_G : q.mats)); parts[p.n] = pg; pg.userData.piv = p.p; });
  def.forEach(function(p){ var pg = parts[p.n], par = p.par && parts[p.par]; if(par){ var q = par.userData.piv; pg.position.set(p.p[0] - q[0], p.p[1] - q[1], p.p[2] - q[2]); par.add(pg); } else { pg.position.set(p.p[0], p.p[1], p.p[2]); grp.add(pg); } });
  grp.parts = parts; if(s) grp.scale.setScalar(s); return grp;
}
function mergedGeo(name){ return buildGeo(window.BETHANY_MODELS[name], true); }
var COLL = [];   // things you cannot walk through on the island: circles {x, z, r}
var dummy = new T.Object3D();
function scatter(name, list){
  if(!list.length) return; var mg = mergedGeo(name), im = new T.InstancedMesh(mg.geo, mg.mats, list.length);
  list.forEach(function(o, i){ dummy.position.set(o.x, o.y !== undefined ? o.y : heightW(o.x, o.z) - .05, o.z); dummy.rotation.set(0, o.yaw || 0, 0); dummy.scale.setScalar(o.s || 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); if(o.r) COLL.push({x:o.x, z:o.z, r:o.r}); });
  im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; scene.add(im); return im;
}
function place(name, x, z, yaw, s, r){ var m = model(name, s); m.position.set(x, x > 300 ? 0 : heightW(x, z) - .03, z); m.rotation.y = yaw || 0; scene.add(m); if(r) COLL.push({x:x, z:z, r:r}); return m; }

// ---------- build the island ----------
var SKY = null;
(function(){
  var N = 130, S = 260, geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI/2);
  var pos = geo.attributes.position, n = pos.count, col = new Float32Array(n*3), uv = geo.attributes.uv, i;
  for(i = 0; i < n; i++){ var x = pos.getX(i), z = pos.getZ(i), h = heightW(x, z); pos.setY(i, h); var s = .82 + hash(x*1.7, z*1.3)*.18 + clamp(h*.012, -.05, .1); col[i*3] = col[i*3 + 1] = col[i*3 + 2] = s; uv.setXY(i, x/4.5, z/4.5); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  var idx = geo.index.array, by = {}; REGN.forEach(function(k){ by[k] = []; });
  for(i = 0; i < idx.length; i += 3){ var a = idx[i], b = idx[i + 1], c = idx[i + 2], cx = (pos.getX(a) + pos.getX(b) + pos.getX(c))/3, cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c))/3, ch = (pos.getY(a) + pos.getY(b) + pos.getY(c))/3; if(ch < -2.6) continue; by[region(cx, cz, ch)].push(a, b, c); }
  var all = [], mats = []; REGN.forEach(function(k, mi){ geo.addGroup(all.length, by[k].length, mi); all = all.concat(by[k]); mats.push(cmat(REG[k].c, REG[k].t, 1, {vertexColors:true})); });
  geo.setIndex(all); geo.computeVertexNormals(); scene.add(new T.Mesh(geo, mats));
  var sea = new T.Mesh(new T.PlaneGeometry(700, 700), cmat(0x3f9ab0, 'water', 60, {transparent:true, opacity:.86})); sea.rotation.x = -Math.PI/2; sea.position.y = 0; scene.add(sea);
  var pond = new T.Mesh(new T.CircleGeometry(39, 24), cmat(0x3a7a78, 'water', 8, {transparent:true, opacity:.72})); pond.rotation.x = -Math.PI/2; pond.position.set(FEN.x, .72, FEN.z); scene.add(pond);
  if(have('sky-day') && have('sky-dusk') && have('sky-night')){ SKY = {m:[], t:{}, cur:[null, null]};
    for(var si = 0; si < 2; si++){ var sm = new T.Mesh(new T.SphereGeometry(240 - si*5, 24, 12, 0, 6.2832, 0, 1.8), new T.MeshBasicMaterial({side:T.BackSide, fog:false, depthWrite:false, transparent:si === 1})); sm.renderOrder = si - 5; sm.visible = false; scene.add(sm); SKY.m.push(sm); }
    ['sky-day', 'sky-dusk', 'sky-night'].forEach(function(nm){ tex(nm, function(t){ SKY.t[nm] = t; }); }); }
})();
function clearOf(x, z, r){ for(var i = 0; i < KEEP.length; i++) if(dist(x, z, KEEP[i][0], KEEP[i][1]) < KEEP[i][2] + r) return false; return !onPath(x, z, 2.6 + r); }
var KEEP = [[VIL.x, VIL.z, 22], [RUI.x, RUI.z, 31], [BAR.x, BAR.z, 9], [SHR.x, SHR.z, 7], [CAMP.x, CAMP.z, 6], [66, 41, 6], [-78, -8, 4], [-80, 28, 4], [-55, -25, 3], [80, 20, 3], [-35, -55, 3]];
(function(){
  var pine = [], oak = [], dead = [], rock = [], bush = [], reed = [], i, x, z, h, a, r;
  for(i = 0; i < 900 && pine.length + oak.length < 210; i++){ a = srnd()*6.283; r = Math.sqrt(srnd())*46; x = FOR.x + Math.cos(a)*r; z = FOR.z + Math.sin(a)*r; h = heightW(x, z); if(h < 1.2 || !clearOf(x, z, 1)) continue; (srnd() < .62 ? pine : oak).push({x:x, z:z, yaw:srnd()*6.3, s:sr(.85, 1.5), r:.55}); }
  for(i = 0; i < 1500 && (pine.length + oak.length < 300 || rock.length < 60 || bush.length < 90); i++){ x = sr(-115, 115); z = sr(-115, 115); h = heightW(x, z); var rg = region(x, z, h); if(h < 1.3 || rg === 'ruins' || rg === 'marsh' || rg === 'path' || !clearOf(x, z, 1)) continue; var k = srnd();
    if(k < .3 && pine.length + oak.length < 300) (z < -10 ? pine : oak).push({x:x, z:z, yaw:srnd()*6.3, s:sr(.8, 1.3), r:.55}); else if(k < .5 && rock.length < 60){ var s = sr(.6, 1.8); rock.push({x:x, z:z, yaw:srnd()*6.3, s:s, r:.8*s}); } else if(bush.length < 90) bush.push({x:x, z:z, yaw:srnd()*6.3, s:sr(.7, 1.3)}); }
  for(i = 0; i < 600 && (dead.length < 34 || reed.length < 90); i++){ a = srnd()*6.283; r = Math.sqrt(srnd())*37; x = FEN.x + Math.cos(a)*r; z = FEN.z + Math.sin(a)*r; if(!clearOf(x, z, 1)) continue; if(srnd() < .3 && dead.length < 34) dead.push({x:x, z:z, yaw:srnd()*6.3, s:sr(.8, 1.4), r:.45}); else if(reed.length < 90) reed.push({x:x, z:z, yaw:srnd()*6.3, s:sr(.8, 1.4), y:Math.max(heightW(x, z), .7) - .1}); }
  scatter('pine', pine); scatter('oak', oak); scatter('deadtree', dead); scatter('rock', rock); scatter('bush', bush); scatter('reeds', reed);
  // the old wall round the Sunken Crown, with one way in
  var wall = []; for(i = 0; i < 44; i++){ a = i/44*6.283; x = RUI.x + Math.sin(a)*27; z = RUI.z + Math.cos(a)*27; if(dist(x, z, GATE.x, GATE.z) < 3.4) continue; wall.push({x:x, z:z, yaw:a, r:2.1, s:1}); }
  scatter('ruinwall', wall);
  var pil = [], pilb = []; for(i = 0; i < 8; i++){ a = i/8*6.283 + .39; (i % 3 === 1 ? pilb : pil).push({x:RUI.x + Math.sin(a)*15, z:RUI.z + Math.cos(a)*15, yaw:a, r:.7}); }
  [[-3, -22], [13, -24], [-2, -34], [12, -35]].forEach(function(p, j){ (j % 2 ? pilb : pil).push({x:p[0], z:p[1], yaw:j, r:.7}); });
  scatter('pillar', pil); scatter('pillarbroken', pilb);
  var fen = []; [[-18, 50, 0], [-18, 54.6, 1.57], [-13.4, 56, 0]].forEach(function(p){ fen.push({x:p[0], z:p[1], yaw:p[2]}); }); scatter('fence', fen);
})();
place('house2', 0, 31, 0, 1, 3.1); place('house', -16, 39, 1.57, 1, 2.8); place('forge', -11.5, 44.5, 1.57, 1, 1.3); place('house', 13, 40, -1.57, 1, 2.8);
place('stall', 9, 54, 3.14, 1, 1.5); place('house', -11, 58, 3.14, 1, 2.8); place('well', 0, 45, 0, 1, 1.2); place('signpost', 3.5, 27, 0, 1, .3);
place('tent', CAMP.x - 1.5, CAMP.z - 1.5, .6, 1, 1.4); place('campfire', CAMP.x + 1.2, CAMP.z + 1.2, 0, 1, .6);
place('hut', 66, 41, -1.2, 1, 2.3); place('shrine', SHR.x, SHR.z, 0, 1, 1.7); place('arch', GATE.x, GATE.z, 0, 1); COLL.push({x:GATE.x - 2.1, z:GATE.z, r:.9}, {x:GATE.x + 2.1, z:GATE.z, r:.9});
var gateM = place('gate', GATE.x, GATE.z, 0, 1), gateC = {x:GATE.x, z:GATE.z, r:1.7}; COLL.push(gateC);
var lanternM = place('lantern', RUI.x, RUI.z, 0, 1.2, 2.6); lanternM.parts.glowflame.visible = false;
place('barrowdoor', BAR.x, BAR.z, -1.57, 1, 3.4);
var boatZ = 80; while(heightW(0, boatZ) > .25 && boatZ < 125) boatZ += .5; place('boat', 1.5, boatZ + .4, .4, 1).position.y = .1;
var beam = new T.Mesh(new T.CylinderGeometry(.5, .5, 60, 8, 1, true), new T.MeshBasicMaterial({color:0xffe08a, transparent:true, opacity:.28, depthWrite:false, fog:false})); scene.add(beam);

// ---------- build the Hollowbarrow ----------
(function(){
  var cells = []; BMAP.forEach(function(row, r){ for(var c = 0; c < row.length; c++) if(row[c] === '#') cells.push({c:c, r:r}); });
  var im = new T.InstancedMesh(new T.BoxGeometry(CELL, 3.4, CELL), cmat(0x7a7a92, 'tex-stone-dark', 1), cells.length);
  cells.forEach(function(o, i){ var p = bpos(o.c, o.r); dummy.position.set(p.x, 1.7, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.frustumCulled = false; scene.add(im);
  var fl = new T.Mesh(new T.PlaneGeometry(BMAP[0].length*CELL, BMAP.length*CELL), cmat(0x3a3a48, 'ground-barrow', 10)); fl.rotation.x = -Math.PI/2; fl.position.set(BX + BMAP[0].length*CELL/2, 0, BZ + BMAP.length*CELL/2); scene.add(fl);
  [[1, 5], [4, 5], [8, 5], [3, 2], [7, 2], [6, 8], [9, 7], [1, 7]].forEach(function(t){ var p = bpos(t[0], t[1]); place('torch', p.x - 1.7, p.z - 1.7, 0, 1); });
  [[2, 2], [3, 3], [7, 3]].forEach(function(t, i){ var p = bpos(t[0], t[1]); place(i === 2 ? 'bonepile' : 'coffin', p.x + 1, p.z, i, 1); });
})();

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, to){ try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), q = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, AC.currentTime); if(to) o.frequency.exponentialRampToValueAtTime(to, AC.currentTime + d); q.gain.setValueAtTime(vol || .05, AC.currentTime); q.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(q); q.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); }catch(e){} }

// ---------- things you can own ----------
var WEAPONS = [{n:'Worn Knife', d:5}, {n:'Iron Blade', d:9}, {n:'Steel Blade', d:14, cost:110}, {n:'Dawnsteel Blade', d:21, cost:300}];
var ARMOURS = [{n:"Traveler's Clothes", a:0}, {n:'Leather Jerkin', a:2, cost:70}, {n:'Ringmail Shirt', a:4, cost:190}, {n:'Wardenscale', a:7, cost:400}];
var BOWS = [null, {n:"Hunter's Bow", d:8}, {n:'Yew Longbow', d:13, cost:170}];
var CHARMS = {none:{n:'none'}, moss:{n:'Moss Charm', t:'+25 health', cost:120}, fen:{n:'Fen Charm', t:'mana comes back twice as fast', cost:150}, ember:{n:'Ember Charm', t:'+15% damage', cost:240}};
var SPELLS = {spark:{n:'Spark', cost:8, t:'A bolt of lightning that seeks out the nearest foe.'}, mend:{n:'Mend', cost:14, t:'Heals you.'}, frost:{n:'Frost Ring', cost:20, t:'A ring of ice that hurts and slows everything close by.'}};
var SKILLS = {might:['Might', 'sword damage'], aim:['Aim', 'bow damage'], lore:['Lore', 'spell power and mana'], vigor:['Vigor', 'health']};
var POTION = 22;

// ---------- creatures ----------
var KIND = {
  mossling:  {n:'Mossling',    hp:26,  dmg:7,  sp:3.4, reach:1.5, wind:.4,  cd:1.0, aggro:11, xp:9,  gold:[2, 6],   h:1.0, s:1},
  thornback: {n:'Thornback',   hp:72,  dmg:14, sp:4.6, reach:2.0, wind:.5,  cd:1.3, aggro:13, xp:22, gold:[6, 14],  h:1.2, s:1.15},
  fenhopper: {n:'Fenhopper',   hp:46,  dmg:11,  sp:3.8, reach:1.8, wind:.45, cd:1.2, aggro:12, xp:15, gold:[4, 10],  h:1.0, s:1.1, hop:1},
  wisp:      {n:'Barrow Wisp', hp:36,  dmg:11,  sp:2.6, reach:9,   wind:.5,  cd:2.0, aggro:13, xp:17, gold:[5, 12],  h:1.5, s:1, shoot:1, fly:1},
  sentinel:  {n:'Stone Sentinel', hp:150, dmg:21, sp:2.6, reach:2.6, wind:.8, cd:1.6, aggro:12, xp:45, gold:[14, 26], h:2.7, s:1},
  wispmother:{n:'The Wisp Mother', hp:520, dmg:14, sp:2.2, reach:11, wind:.6, cd:2.2, aggro:16, xp:120, gold:[60, 60], h:3.6, s:2.3, shoot:3, fly:1, boss:1},
  warden:    {n:'The Ember Warden', hp:1100, dmg:32, sp:3.0, reach:3.4, wind:1.0, cd:1.5, aggro:30, xp:300, gold:[150, 150], h:4.4, s:1.6, boss:1, slam:5.2}
};
var SPAWNS = [];
(function(){
  function ring(kind, c, n, r0, r1){ for(var i = 0; i < n*40 && n > 0; i++){ var a = srnd()*6.283, r = sr(r0, r1), x = c.x + Math.cos(a)*r, z = c.z + Math.sin(a)*r; if(heightW(x, z) < 1 && kind !== 'fenhopper' && kind !== 'wisp') continue; if(dist(x, z, VIL.x, VIL.z) < 30 || dist(x, z, CAMP.x, CAMP.z) < 14 || dist(x, z, 66, 41) < 10) continue; SPAWNS.push({kind:kind, x:x, z:z, zone:'world'}); n--; } }
  ring('mossling', FOR, 9, 8, 40); ring('thornback', {x:-80, z:28}, 2, 4, 9); ring('thornback', {x:-40, z:-40}, 2, 3, 12); ring('thornback', {x:35, z:-5}, 2, 3, 12);
  ring('fenhopper', FEN, 6, 8, 32); ring('wisp', {x:78, z:22}, 2, 3, 8); ring('mossling', {x:-20, z:-15}, 2, 2, 8);
  SPAWNS.push({kind:'sentinel', x:9, z:-24, zone:'world'}, {kind:'sentinel', x:1, z:-33, zone:'world'});
  findB('w').forEach(function(p){ SPAWNS.push({kind:'wisp', x:p.x, z:p.z, zone:'barrow'}); });
  var mp = findB('M')[0]; SPAWNS.push({kind:'wispmother', x:mp.x + 4, z:mp.z + 4, zone:'barrow', once:'mother'});
  SPAWNS.push({kind:'warden', x:RUI.x, z:RUI.z + 9, zone:'world', once:'warden', need:'gate'});
})();

// ---------- the game state ----------
var KEY = 'bethany-save', G = null, P = null, running = false, manual = false, paused = false, solver = false;
var ents = [], shots = [], floats = [], rings = [], msgs = [], npcs = [], things = [];
function fresh(){
  return {v:1, time:.2, p:{x:0, z:boatZ - 5, zone:'world', hp:60, mp:30, lvl:1, xp:0, pts:0, sk:{might:0, aim:0, lore:0, vigor:0}, gold:15, pot:2, weapon:0, armour:0, bow:0, charm:'none', charms:[], spells:[], spell:null, useBow:false},
    q:{}, track:null, flags:{}, kills:0};
}
function save(){ if(!G || G.dead) return; G.goat = qActive('goat', 1) ? {x:goat.x, z:goat.z} : null; G.p.x = P.x; G.p.z = P.z; G.p.zone = P.zone; try{ localStorage.setItem(KEY, JSON.stringify(G)); }catch(e){} }
function load(){ try{ var s = JSON.parse(localStorage.getItem(KEY)); if(s && s.v === 1 && s.p) return s; }catch(e){} return null; }
function maxHp(){ return 60 + G.p.sk.vigor*14 + (G.p.lvl - 1)*5 + (G.p.charm === 'moss' ? 25 : 0); }
function maxMp(){ return 30 + G.p.sk.lore*8 + (G.p.lvl - 1)*2; }
function dmgMul(){ return G.p.charm === 'ember' ? 1.15 : 1; }
function meleeDmg(){ return WEAPONS[G.p.weapon].d*(1 + G.p.sk.might*.1)*dmgMul(); }
function bowDmg(){ return BOWS[G.p.bow] ? BOWS[G.p.bow].d*(1 + G.p.sk.aim*.14)*dmgMul() : 0; }
function spellPow(){ return (1 + G.p.sk.lore*.16)*dmgMul(); }
function xpNeed(l){ return 30 + l*40; }
var lvlT = 0, lvlTimer = 0;
function lvlCard(){ var el = $('lvl'); lvlT = Date.now() + 4000; if(!el || !have('Bethany-faces')) return false;
  el.innerHTML = spr('Bethany-faces', 1, 'big') + '<div><b>Level ' + G.p.lvl + '!</b><br>Health and mana refilled. One skill point to spend:<br>' + Object.keys(SKILLS).map(function(k){ return spr('icons-skills', SKICON[k]) + ' ' + SKILLS[k][0]; }).join(' &nbsp; ') + '</div>';
  el.classList.add('on'); clearTimeout(lvlTimer); lvlTimer = setTimeout(function(){ el.classList.remove('on'); }, 4200); return true; }
function msg(s, big){ msgs.push({s:s, t:big ? 4.5 : 3.2, big:big}); if(msgs.length > 4) msgs.shift(); }
function addXp(n){ G.p.xp += n; while(G.p.lvl < 12 && G.p.xp >= xpNeed(G.p.lvl)){ G.p.xp -= xpNeed(G.p.lvl); G.p.lvl++; G.p.pts++; G.p.hp = maxHp(); G.p.mp = maxMp(); if(!lvlCard()) msg('Level ' + G.p.lvl + '! You have a skill point to spend (open the book).', true); beep(520, .5, 'triangle', .07, 1040); } }

// ---------- quests ----------
// each stage: t = what the journal says, at = where the marker points
function npcAt(id){ return function(){ var n = npcBy(id); return {x:n.x, z:n.z, zone:'world'}; }; }
function nearestKind(kind, fb){ return function(){ var b = null, bd = 1e9; ents.forEach(function(e){ if(e.kind === kind && !e.dead && e.zone === P.zone){ var d = dist(e.x, e.z, P.x, P.z); if(d < bd){ bd = d; b = e; } } }); return b ? {x:b.x, z:b.z, zone:b.zone} : fb; }; }
function nearestThing(kind){ return function(){ var b = null, bd = 1e9; things.forEach(function(t){ if(t.kind === kind && !t.gone){ var d = dist(t.x, t.z, P.x, P.z); if(d < bd){ bd = d; b = t; } } }); return b ? {x:b.x, z:b.z, zone:'world'} : null; }; }
var QUESTS = {
  blade:   {n:'A Blade for the Road', main:1, giver:'elder', st:[{t:'Ask Dorrin the smith for a proper blade.', at:npcAt('smith')}], done:'Dorrin gave you an Iron Blade.'},
  moss:    {n:'Moss Trouble', main:1, giver:'elder', st:[{t:'Drive off 5 mosslings in Mossback Wood, west of the village.', at:nearestKind('mossling', {x:FOR.x, z:FOR.z, zone:'world'}), kill:'mossling', n:5}, {t:'Tell Elder Maren the wood is safer.', at:npcAt('elder')}], done:'The wood is quieter now.'},
  hermit:  {n:'The Fen Hermit', main:1, giver:'elder', st:[{t:'Find Yssa the hermit in the Glimmerfen, east of the village.', at:npcAt('witch')}], done:'Yssa taught you the Spark spell.'},
  key:     {n:'The Crown Key', main:1, giver:'witch', st:[{t:'Go into the Hollowbarrow, north-east of the island.', at:function(){ return {x:BAR.x - 3.6, z:BAR.z, zone:'world'}; }}, {t:'Defeat the Wisp Mother deep in the barrow.', at:nearestKind('wispmother', null), kill:'wispmother', n:1}], done:'You hold the Crown Key.'},
  lantern: {n:'Light the Lantern', main:1, giver:'witch', st:[{t:'Unlock the gate of the Sunken Crown, north of the village.', at:function(){ return {x:GATE.x, z:GATE.z + 2.4, zone:'world'}; }}, {t:'Defeat the Ember Warden.', at:nearestKind('warden', {x:RUI.x, z:RUI.z + 9, zone:'world'}), kill:'warden', n:1}, {t:'Light the Great Lantern.', at:function(){ return {x:RUI.x, z:RUI.z + 3.6, zone:'world'}; }}], done:'The Great Lantern shines over Embermoss again.'},
  goat:    {n:'Buttercup', giver:'farmer', st:[{t:"Find Tobin's goat Buttercup in Mossback Wood.", at:function(){ return {x:goat.x, z:goat.z, zone:'world'}; }}, {t:'Lead Buttercup home to Tobin in Hearthwick. Stay close so she follows.', at:npcAt('farmer')}], done:'Buttercup is home.'},
  glow:    {n:'Glowcaps', giver:'healer', st:[{t:'Gather 4 glowcap mushrooms in the Glimmerfen.', at:nearestThing('glowcap'), n:4}, {t:'Bring the glowcaps to Pella the healer.', at:npcAt('healer')}], done:'Pella taught you the Mend spell.'},
  bow:     {n:"Kessa's Bow", giver:'hunter', st:[{t:"Find Kessa's bow near the thornback den, west of her camp.", at:nearestThing('lostbow')}, {t:'Take the bow back to Kessa at her camp.', at:npcAt('hunter')}], done:'Kessa let you keep a bow of your own.'},
  bounty:  {n:'Thornback Bounty', giver:'hunter', st:[{t:'Hunt 3 thornbacks.', at:nearestKind('thornback', {x:-80, z:28, zone:'world'}), kill:'thornback', n:3}, {t:'Collect the bounty from Kessa.', at:npcAt('hunter')}], done:'Bounty paid.'},
  runes:   {n:'The Three Runes', giver:'keeper', st:[{t:'Touch the three rune stones: one in the wood, one in the fen, one in the northern hills.', at:nearestThing('rune'), n:3}, {t:'Return to Brannoch at the shrine.', at:npcAt('keeper')}], done:'Brannoch taught you the Frost Ring spell.'}
};
var QORDER = ['blade', 'moss', 'hermit', 'key', 'lantern', 'goat', 'glow', 'bow', 'bounty', 'runes'];
function qs(id){ return G.q[id]; }
function qActive(id, stage){ var q = G.q[id]; return q && !q.done && (stage === undefined || q.st === stage); }
function qDone(id){ return G.q[id] && G.q[id].done; }
function startQ(id){ if(G.q[id]) return; G.q[id] = {st:0, n:0}; G.track = id; msg('New quest: ' + QUESTS[id].n, true); beep(660, .25, 'triangle', .06, 880); save(); }
function advQ(id){ var q = G.q[id]; if(!q || q.done) return; q.st++; q.n = 0; if(q.st >= QUESTS[id].st.length){ q.done = true; msg('Quest complete: ' + QUESTS[id].n, true); beep(520, .6, 'triangle', .07, 1040); if(G.track === id){ G.track = null; QORDER.forEach(function(k){ if(!G.track && qActive(k)) G.track = k; }); } } else G.track = id; save(); }
function countQ(id, stage){ var q = G.q[id], S = QUESTS[id].st[stage]; if(!qActive(id, stage)) return; q.n++; if(q.n >= S.n) advQ(id); else msg(QUESTS[id].n + ': ' + q.n + ' of ' + S.n); }
function onKill(kind){ QORDER.forEach(function(id){ var q = G.q[id]; if(q && !q.done && QUESTS[id].st[q.st].kill === kind) countQ(id, q.st); }); }
function marker(){ var id = G.track; if(!id || !qActive(id)) return null; var m = QUESTS[id].st[G.q[id].st].at(); if(!m) return null;
  if(m.zone !== P.zone) return P.zone === 'barrow' ? {x:BENT.x, z:BENT.z, zone:'barrow'} : {x:BAR.x - 3.6, z:BAR.z, zone:'world'}; return m; }
function reward(gold, xp){ if(gold){ G.p.gold += gold; msg('+' + gold + ' gold'); } if(xp) addXp(xp); }

// ---------- people ----------
var NPCS = [
  {id:'elder', n:'Elder Maren', m:'elder', x:1.5, z:36.5, yaw:.2}, {id:'smith', n:'Dorrin the smith', m:'smith', x:-9.5, z:46, yaw:1.2}, {id:'healer', n:'Pella the healer', m:'healer', x:9.4, z:41.5, yaw:-1.3},
  {id:'merchant', n:'Quill the trader', m:'merchant', x:9, z:52.2, yaw:3.14}, {id:'farmer', n:'Tobin the farmer', m:'farmer', x:-8, z:53, yaw:2.2}, {id:'hunter', n:'Kessa the hunter', m:'hunter', x:CAMP.x + 2.6, z:CAMP.z - .6, yaw:.9},
  {id:'witch', n:'Yssa the fen hermit', m:'witch', x:62.6, z:43, yaw:-.9}, {id:'keeper', n:'Brannoch the shrine keeper', m:'keeper', x:SHR.x + 3, z:SHR.z - 1.5, yaw:.6}
];
function npcBy(id){ for(var i = 0; i < NPCS.length; i++) if(NPCS[i].id === id) return NPCS[i]; }
NPCS.forEach(function(n){ n.mesh = place(n.m, n.x, n.z, n.yaw, 1.08, .5); n.zone = 'world'; });
var goat = {x:-78, z:-8, mesh:place('goat', -78, -8, 1, 1.1), t:0};

// what each person says. A talk returns {t: words, o: [[label, what happens, kind]]}; kind 'q' moves a quest on, 'buy' is a purchase
function buyRow(o, label, cost, fn){ o.push([label + ' (' + cost + ' gold)', function(){ if(G.p.gold < cost){ msg('Not enough gold.'); return true; } G.p.gold -= cost; fn(); beep(880, .15, 'square', .04); save(); return true; }, G.p.gold >= cost ? 'buy' : 'no']); }
var TALK = {
  elder:function(){
    var o = [];
    if(!qs('blade')) return {t:"Bethany! Thank the tides you came. The Great Lantern in the Sunken Crown has gone dark, and without its light the wild things grow bold.\n\nYou will need more than that little knife. Go and see Dorrin at the forge, and tell him I sent you.", o:[['I will see Dorrin.', function(){ startQ('blade'); }, 'q'], ['What is the Great Lantern?', "It has burned on the hill since before the village was built. Its light keeps the island's old magic asleep. Now something has snuffed it out."]]};
    if(qActive('moss', 1)) return {t:'You look like you have been wrestling a hedge. Is the wood safer?', o:[['The mosslings are driven off.', function(){ advQ('moss'); reward(50, 40); startQ('hermit'); return "Well done. Take this for your trouble.\n\nNow, only one person knows the old ways of the lantern: Yssa, the hermit of the Glimmerfen. Follow the east road and find her hut."; }, 'q']]};
    if(qDone('lantern')) return {t:'The lantern burns again. Embermoss will remember your name, Bethany.', o:[]};
    if(qActive('hermit')) o.push(['Where is Yssa?', 'East, in the Glimmerfen. Her hut stands on a dry hummock among the reeds. Mind the fenhoppers.']);
    if(qActive('blade')) o.push(['Where is the forge?', 'Just west of the well. Follow the sound of the hammer.']);
    return {t:'May the light find you, Bethany.', o:o};
  },
  smith:function(){
    var o = [], p = G.p;
    if(qActive('blade', 0)) return {t:'Maren sent you? Then you will be wanting this. Iron, plain and honest. Keep the edge clean.', o:[['Thank you, Dorrin.', function(){ p.weapon = Math.max(p.weapon, 1); advQ('blade'); reward(0, 25); startQ('moss'); return 'One more thing. Maren says the mosslings are thick in Mossback Wood, west of here. Thin them out and she will make it worth your while. Come back when you have gold: I sell better steel.'; }, 'q']]};
    if(p.weapon < 3) buyRow(o, 'Buy ' + WEAPONS[p.weapon + 1].n, WEAPONS[p.weapon + 1].cost, function(){ p.weapon++; msg('You now carry the ' + WEAPONS[p.weapon].n + '.'); });
    if(p.armour < 3) buyRow(o, 'Buy ' + ARMOURS[p.armour + 1].n, ARMOURS[p.armour + 1].cost, function(){ p.armour++; msg('You now wear the ' + ARMOURS[p.armour].n + '.'); });
    return {t:'Blades and armour, made to last. You have ' + p.gold + ' gold.', o:o};
  },
  healer:function(){
    var o = [], p = G.p;
    if(!qs('glow')) o.push(['Do you need any help?', function(){ startQ('glow'); return 'I do! My salves need glowcaps, the bright teal mushrooms that grow in the Glimmerfen. Bring me four and I will teach you a healing charm.'; }, 'q']);
    if(qActive('glow', 1)) return {t:'Oh, you found them! They are perfect.', o:[['Here are the glowcaps.', function(){ advQ('glow'); if(p.spells.indexOf('mend') < 0) p.spells.push('mend'); p.spell = p.spell || 'mend'; p.pot += 2; reward(20, 45); return 'Hold out your hand... there. That is Mend. It knits small hurts. And take two potions as well.'; }, 'q']]};
    buyRow(o, 'Buy a health potion', POTION, function(){ p.pot++; });
    return {t:'Potions for scrapes, bites and burns. You have ' + p.pot + ' potions and ' + p.gold + ' gold.', o:o};
  },
  merchant:function(){
    var o = [], p = G.p;
    ['moss', 'fen', 'ember'].forEach(function(c){ if(p.charms.indexOf(c) < 0) buyRow(o, 'Buy ' + CHARMS[c].n + ': ' + CHARMS[c].t, CHARMS[c].cost, function(){ p.charms.push(c); p.charm = c; msg('You put on the ' + CHARMS[c].n + '.'); }); });
    if(p.bow === 1) buyRow(o, 'Buy ' + BOWS[2].n, BOWS[2].cost, function(){ p.bow = 2; msg('You now carry the Yew Longbow.'); });
    buyRow(o, 'Buy a health potion', POTION + 3, function(){ p.pot++; });
    return {t:'Charms, bows and oddments from across the water! You have ' + p.gold + ' gold.', o:o};
  },
  farmer:function(){
    if(!qs('goat')) return {t:'Have you seen a goat? White, bossy, answers to Buttercup? She wandered off toward Mossback Wood and I dare not go after her with those mosslings about.', o:[['I will find Buttercup.', function(){ startQ('goat'); }, 'q']]};
    if(qActive('goat', 1) && dist(goat.x, goat.z, P.x, P.z) < 14) return {t:'Buttercup! You silly old thing. Bethany, thank you.', o:[['Glad to help.', function(){ advQ('goat'); G.flags.goatHome = 1; G.p.pot++; reward(55, 40); return 'Here, some coin and a potion from my wife. You are always welcome at our table.'; }, 'q']]};
    if(qActive('goat', 1)) return {t:'Did you find her? I do not see her with you.', o:[]};
    if(qActive('goat', 0)) return {t:'She went west, into the wood. Deep in, I fear.', o:[]};
    return {t:'Buttercup has not left the yard since. Thank you again.', o:[]};
  },
  hunter:function(){
    var o = [], p = G.p;
    if(!qs('bow')) return {t:'Quiet. You will scare the game. ...I am Kessa. A thornback charged me yesterday and I dropped my best bow by its den, west of here. Fetch it back and I will give you a bow of your own.', o:[['I will find your bow.', function(){ startQ('bow'); }, 'q']]};
    if(qActive('bow', 1)) return {t:'That is it! Not a scratch on her.', o:[['Here is your bow.', function(){ advQ('bow'); p.bow = Math.max(p.bow, 1); reward(20, 45); return "A deal is a deal. This hunter's bow is yours. Swap between sword and bow whenever you like."; }, 'q']]};
    if(qDone('bow') && !qs('bounty')) o.push(['Any more work?', function(){ startQ('bounty'); return 'Thornbacks. Too many of them this year. Hunt three and I will pay a bounty. There is a den to the west, and more in the north and east.'; }, 'q']);
    if(qActive('bounty', 1)) return {t:'Three thornbacks? I can smell them on you.', o:[['Pay up, Kessa.', function(){ advQ('bounty'); reward(95, 60); return 'Fairly earned.'; }, 'q']]};
    return {t:'Walk softly, Bethany.', o:o};
  },
  witch:function(){
    var p = G.p;
    if(qActive('hermit', 0)) return {t:'So. Maren sends a girl with a sword to mend the oldest light on the island. Hm. You have steady eyes. Hold still.\n\nThere: Spark. Point and it bites.\n\nThe lantern was put out by its own guardian, the Ember Warden, gone sour with age. The gate to the Sunken Crown needs the Crown Key, and the Wisp Mother keeps that in the Hollowbarrow.', o:[['I will get the key.', function(){ advQ('hermit'); if(p.spells.indexOf('spark') < 0) p.spells.push('spark'); p.spell = 'spark'; reward(0, 50); startQ('key'); return 'The barrow lies north-east. Take the road north from the village and turn east before the ruins. Bring light in your head, for there is none in there.'; }, 'q']]};
    if(qDone('key') && !qs('lantern')) return {t:'You have the key. Good.', o:[['What now?', function(){ startQ('lantern'); }, 'q']]};
    if(qActive('lantern')) return {t:'Unlock the gate, put the Warden to rest, and light the lantern with your own hand. Buy the best steel you can first.', o:[]};
    if(qDone('lantern')) return {t:'I can see it from my door. Well done, girl.', o:[]};
    return {t:'The fen keeps its own counsel. So do I.', o:[]};
  },
  keeper:function(){
    var p = G.p;
    if(!qs('runes')) return {t:'Welcome to the old shrine. Three rune stones once sang to this place: one in Mossback Wood, one in the Glimmerfen, one in the northern hills. Touch all three and their song will wake again.', o:[['I will find the rune stones.', function(){ startQ('runes'); }, 'q']]};
    if(qActive('runes', 1)) return {t:'I hear them! All three!', o:[['The runes are awake.', function(){ advQ('runes'); if(p.spells.indexOf('frost') < 0) p.spells.push('frost'); if(p.charms.indexOf('moss') < 0) p.charms.push('moss'); if(p.charm === 'none') p.charm = 'moss'; reward(40, 60); return 'Then take what the shrine has kept: the Frost Ring, a spell of winter, and this Moss Charm.'; }, 'q']]};
    return {t:'Peace of the shrine to you.', o:[]};
  }
};

// ---------- things in the world you can use ----------
function thing(kind, x, z, zone, mdl, label, fn, yaw){ var t = {kind:kind, x:x, z:z, zone:zone || 'world', label:label, fn:fn, id:kind + things.length}; if(mdl) t.mesh = place(mdl, x, z, yaw || 0, 1); things.push(t); return t; }
function gone(t){ t.gone = true; if(t.mesh) t.mesh.visible = false; G.flags[t.id] = 1; }
[[58, 22], [72, 28], [50, 40], [66, 52], [78, 40], [56, 50]].forEach(function(p){ thing('glowcap', p[0], p[1], 'world', 'glowcap', 'Pick the glowcap', function(t){ if(!qActive('glow', 0)){ msg('A glowing mushroom. Someone might want these.'); return; } gone(t); beep(700, .12, 'sine', .05, 900); countQ('glow', 0); }); });
thing('lostbow', -80, 28, 'world', 'chest', "Take Kessa's bow", function(t){ if(!qActive('bow', 0)){ msg('A hunting bow lies in an old box. It is not yours.'); return; } gone(t); msg("You found Kessa's bow."); advQ('bow'); }, 2);
[[-55, -25], [80, 20], [-35, -55]].forEach(function(p){ thing('rune', p[0], p[1], 'world', 'runestone', 'Touch the rune stone', function(t){ if(!qActive('runes', 0)){ msg('Old carvings. They hum faintly.'); return; } gone(t); t.mesh.visible = true; t.mesh.parts.glowrune.visible = false; beep(440, .5, 'sine', .06, 880); countQ('runes', 0); }, p[0]); });
function chest(x, z, zone, gold, pot){ thing('chest', x, z, zone, 'chest', 'Open the chest', function(t){ t.gone = true; G.flags[t.id] = 1; t.mesh.parts.lid.rotation.x = -1.2; G.p.gold += gold; if(pot) G.p.pot += pot; msg('You found ' + gold + ' gold' + (pot ? ' and a potion' : '') + '.'); beep(880, .2, 'triangle', .06, 1320); save(); }, Math.PI); }
chest(-70, 20, 'world', 35, 0); chest(84, 44, 'world', 40, 1); chest(-20, -58, 'world', 45, 0); chest(40, -62, 'world', 30, 1); chest(-52, 70, 'world', 30, 0);
findB('c').forEach(function(p, i){ chest(p.x, p.z, 'barrow', 55 + i*15, 1); });
thing('door', BAR.x - 3.4, BAR.z, 'world', null, 'Enter the Hollowbarrow', function(){ setZone('barrow', BENT.x, BENT.z); if(qActive('key', 0)) advQ('key'); msg('The Hollowbarrow. It is cold and very dark.'); });
thing('door', BENT.x, BENT.z + 1, 'barrow', null, 'Leave the barrow', function(){ setZone('world', BAR.x - 5, BAR.z); });
thing('gate', GATE.x, GATE.z + 1.8, 'world', null, 'Unlock the gate', function(t){ if(!G.flags.key){ msg('The gate is locked. It needs the Crown Key.'); return; } gone(t); openGate(); msg('The Crown Key turns. The gate grinds open.'); beep(200, .6, 'sawtooth', .05, 90); if(qActive('lantern', 0)) advQ('lantern'); });
thing('lantern', RUI.x, RUI.z + 3.4, 'world', null, 'Light the Great Lantern', function(t){ if(!qActive('lantern', 2)){ msg(qDone('lantern') ? 'The lantern burns warm and bright.' : 'The Great Lantern is cold and dark.'); return; } advQ('lantern'); lanternM.parts.glowflame.visible = true; G.flags.lit = 1; reward(0, 200); save(); ending(); });
thing('goat', goat.x, goat.z, 'world', null, 'Call Buttercup', function(t){ if(!qActive('goat', 0)){ msg('Meh-eh-eh.'); return; } advQ('goat'); msg('Buttercup trots after you.'); beep(500, .2, 'square', .04, 700); });
function openGate(){ G.flags.gate = 1; gateM.visible = false; var i = COLL.indexOf(gateC); if(i >= 0) COLL.splice(i, 1); }
function setZone(z, x, zz){ P.zone = z; P.x = x; P.z = zz; P.y = height(x, zz, z); P.vy = 0; camSnap = true; applyZone(); save(); }
function applyZone(){ var b = P.zone === 'barrow'; scene.fog.near = b ? 6 : 40; scene.fog.far = b ? 34 : 150; torch.intensity = b ? 60 : 0; }

// ---------- creatures in play ----------
function spawn(sp){
  var k = KIND[sp.kind], e = {kind:sp.kind, k:k, sp:sp, x:sp.x, z:sp.z, y:0, zone:sp.zone, yaw:srnd()*6.3, hp:k.hp, st:'idle', t:sr(0, 3), wx:sp.x, wz:sp.z, anim:srnd()*9, hit:0, slow:0, n:0};
  e.mesh = model(sp.kind, k.s); scene.add(e.mesh); sp.e = e; ents.push(e); return e;
}
function resetEnts(){ ents.forEach(function(e){ scene.remove(e.mesh); }); ents = []; SPAWNS.forEach(function(sp){ sp.e = null; sp.dead = 0; if(sp.once && G.flags[sp.once]) return; if(sp.need && !G.flags[sp.need]) return; spawn(sp); }); }
function hurtEnt(e, d, kx, kz){
  if(e.dead) return; d = Math.max(1, Math.round(d)); e.hp -= d; e.hit = .18; if(e.st === 'idle') e.st = 'chase'; floats.push({x:e.x, y:e.y + e.k.h, z:e.z, s:'' + d, t:.8, c:'#ffe08a'});
  if(!e.k.boss && kx !== undefined){ e.x += kx*.5; e.z += kz*.5; }
  beep(180, .08, 'square', .04, 90);
  if(e.hp <= 0){ e.dead = true; e.st = 'dead'; e.t = 0; e.sp.dead = 1; e.sp.at = G.clock; var gold = Math.round(lerp(e.k.gold[0], e.k.gold[1], Math.random())); G.p.gold += gold; G.kills++; floats.push({x:e.x, y:e.y + e.k.h + .5, z:e.z, s:'+' + gold + ' gold', t:1.2, c:'#ffd84a'}); addXp(e.k.xp);
    if(e.sp.once) G.flags[e.sp.once] = 1;
    if(e.kind === 'wispmother'){ G.flags.key = 1; msg('The Wisp Mother fades. She drops the Crown Key!', true); }
    if(e.kind === 'warden') msg('The Ember Warden crumbles into quiet stone.', true);
    onKill(e.kind); beep(300, .3, 'sawtooth', .05, 60); save(); }
}
function hurtPlayer(d){
  if(P.inv > 0 || G.dead) return; d = Math.max(1, Math.round(d - ARMOURS[G.p.armour].a)); G.p.hp -= d; P.inv = .5; P.flash = .3; floats.push({x:P.x, y:P.y + 2, z:P.z, s:'-' + d, t:.8, c:'#ff7a6a'}); beep(140, .15, 'sawtooth', .06, 70);
  if(G.p.hp <= 0){ G.p.hp = 0; die(); }
}
function shot(o){ var m = o.kind === 'arrow' ? model('arrow') : new T.Mesh(SHOTGEO, o.kind === 'spark' ? SHOTM[0] : o.kind === 'ember' ? SHOTM[2] : SHOTM[1]); if(o.kind === 'arrow') m.rotation.y = Math.atan2(o.vx, o.vz); m.position.set(o.x, o.y, o.z); scene.add(m); o.mesh = m; o.life = o.life || 2.2; shots.push(o); }
var SHOTGEO = new T.IcosahedronGeometry(.22, 0), SHOTM = [new T.MeshBasicMaterial({color:0xfff27a}), new T.MeshBasicMaterial({color:0x8ae8ff}), new T.MeshBasicMaterial({color:0xff8a3a})];
var RINGGEO = new T.RingGeometry(.9, 1, 28); RINGGEO.rotateX(-Math.PI/2);
function ring(x, y, z, r, t, col, grow){ var m = new T.Mesh(RINGGEO, new T.MeshBasicMaterial({color:col, transparent:true, opacity:.8, depthWrite:false, side:T.DoubleSide})); m.position.set(x, y + .12, z); m.scale.setScalar(grow ? .1 : r); scene.add(m); rings.push({m:m, r:r, t:t, max:t, grow:grow}); }
function moveEnt(e, dx, dz){
  var nx = e.x + dx, nz = e.z + dz;
  if(e.zone === 'barrow'){ var R = .5; if(!bsolid(Math.floor((nx + Math.sign(dx)*R - BX)/CELL), Math.floor((e.z - BZ)/CELL))) e.x = nx; if(!bsolid(Math.floor((e.x - BX)/CELL), Math.floor((nz + Math.sign(dz)*R - BZ)/CELL))) e.z = nz; return; }
  if(!e.k.fly && heightW(nx, nz) < -.3) return;
  if(dist(nx, nz, VIL.x, VIL.z) < 24){ e.st = 'home'; return; }
  e.x = nx; e.z = nz; if(!e.k.fly) for(var i = 0; i < COLL.length; i++){ var c = COLL[i], d = dist(e.x, e.z, c.x, c.z), r = c.r + .5; if(d < r && d > .001){ e.x = c.x + (e.x - c.x)/d*r; e.z = c.z + (e.z - c.z)/d*r; } }
}
function updEnt(e, dt){
  var k = e.k, m = e.mesh, pd = e.zone === P.zone ? dist(e.x, e.z, P.x, P.z) : 1e9;
  if(e.dead){ e.t += dt; m.scale.setScalar(Math.max(.01, k.s*(1 - e.t*1.6))); m.position.y = e.y; if(e.t > .6) m.visible = false; return; }
  if(pd > 75){ m.visible = false; return; } m.visible = true;
  e.anim += dt; e.hit -= dt; e.slow -= dt; var spd = k.sp*(e.slow > 0 ? .45 : 1)*(e.rage ? 1.25 : 1), dx = P.x - e.x, dz = P.z - e.z, face = Math.atan2(dx, dz), moving = false;
  if(G.dead || paused) pd = 1e9;
  if(e.st === 'idle'){ e.t -= dt; if(e.t <= 0){ e.t = sr(2, 5); var a = Math.random()*6.283, rr = Math.random()*5; e.wx = e.sp.x + Math.cos(a)*rr; e.wz = e.sp.z + Math.sin(a)*rr; }
    var wd = dist(e.x, e.z, e.wx, e.wz); if(wd > .6 && !k.boss){ e.yaw = Math.atan2(e.wx - e.x, e.wz - e.z); moveEnt(e, Math.sin(e.yaw)*spd*.35*dt, Math.cos(e.yaw)*spd*.35*dt); moving = true; }
    if(pd < k.aggro) e.st = 'chase'; }
  else if(e.st === 'home'){ var hd = dist(e.x, e.z, e.sp.x, e.sp.z); e.yaw = Math.atan2(e.sp.x - e.x, e.sp.z - e.z); e.x += Math.sin(e.yaw)*spd*dt; e.z += Math.cos(e.yaw)*spd*dt; moving = true; e.hp = Math.min(k.hp, e.hp + k.hp*.25*dt); if(hd < 2){ e.st = 'idle'; e.t = 1; } }
  else if(e.st === 'chase'){
    e.yaw = face; e.cdT = (e.cdT || 0) - dt;
    if(dist(e.x, e.z, e.sp.x, e.sp.z) > (k.boss ? 26 : 42) || pd > 60){ e.st = 'home'; }
    else if(k.shoot){ if(pd > 8.5){ moveEnt(e, Math.sin(face)*spd*dt, Math.cos(face)*spd*dt); moving = true; } else if(pd < 5){ moveEnt(e, -Math.sin(face)*spd*dt, -Math.cos(face)*spd*dt); moving = true; } if(e.cdT <= 0 && pd < k.reach + 2){ e.st = 'wind'; e.t = k.wind; } }
    else { if(pd > k.reach*.8){ var hopOk = !k.hop || Math.sin(e.anim*5) > -.2; if(hopOk){ moveEnt(e, Math.sin(face)*spd*(k.hop ? 1.5 : 1)*dt, Math.cos(face)*spd*(k.hop ? 1.5 : 1)*dt); moving = true; } }
      if(pd < k.reach && e.cdT <= 0){ e.st = 'wind'; e.t = k.wind; e.n++; if(k.slam){ if(e.n % 3 === 0){ e.volley = 1; e.t = .8; } else { e.volley = 0; ring(e.x, e.y, e.z, k.slam, k.wind, 0xff5a2a, false); } } } } }
  else if(e.st === 'wind'){ e.t -= dt; if(!k.slam || e.volley) e.yaw = face;
    if(e.t <= 0){ e.st = 'chase'; e.cdT = k.cd*(e.rage ? .7 : 1);
      if(k.shoot){ for(var i = 0; i < k.shoot; i++){ var a2 = face + (i - (k.shoot - 1)/2)*.28; shot({kind:'bolt', x:e.x, y:e.y + k.h*.55, z:e.z, vx:Math.sin(a2)*11, vz:Math.cos(a2)*11, vy:0, hostile:1, dmg:k.dmg, zone:e.zone}); } beep(700, .15, 'sine', .04, 300);
        if(e.kind === 'wispmother'){ e.sum = (e.sum || 0) + 1; if(e.sum % 4 === 0 && ents.filter(function(o){ return o.sum1 && !o.dead; }).length < 2){ var w = spawn({kind:'wisp', x:e.x + sr(-3, 3), z:e.z + sr(-3, 3), zone:e.zone}); w.sum1 = 1; w.st = 'chase'; SPAWNS.length; } } }
      else if(k.slam && e.volley){ for(var j = 0; j < 5; j++){ var a3 = face + (j - 2)*.24; shot({kind:'ember', x:e.x, y:e.y + 2.4, z:e.z, vx:Math.sin(a3)*13, vz:Math.cos(a3)*13, vy:0, hostile:1, dmg:18, zone:e.zone}); } beep(240, .3, 'sawtooth', .05, 120); }
      else if(k.slam){ if(pd < k.slam) hurtPlayer(k.dmg); shake = .35; beep(90, .4, 'sawtooth', .08, 40); }
      else if(pd < k.reach + .7) hurtPlayer(k.dmg); } }
  if(k.boss && !e.rage && e.hp < k.hp*.5 && e.kind === 'warden'){ e.rage = 1; msg('The Ember Warden roars! It is faster now.', true); }
  e.y = height(e.x, e.z, e.zone) + (k.fly ? .5 + Math.sin(e.anim*2)*.25 : 0) + (k.hop && moving ? Math.max(0, Math.sin(e.anim*5))*.7 : 0);
  m.position.set(e.x, e.y, e.z); var dy = e.yaw - m.rotation.y; while(dy > Math.PI) dy -= 6.283; while(dy < -Math.PI) dy += 6.283; m.rotation.y += dy*Math.min(1, dt*9);
  var pr = m.parts, sw = moving ? Math.sin(e.anim*9)*.6 : 0, wnd = e.st === 'wind' ? 1 - e.t/k.wind : 0;
  if(pr.legL){ pr.legL.rotation.x = sw; pr.legR.rotation.x = -sw; } if(pr.leg1){ pr.leg1.rotation.x = sw; pr.leg2.rotation.x = -sw; pr.leg3.rotation.x = -sw; pr.leg4.rotation.x = sw; }
  if(pr.armL){ pr.armL.rotation.x = -sw - wnd*2.6; pr.armR.rotation.x = sw - wnd*2.6; } if(pr.glowring) pr.glowring.rotation.y = e.anim*2.2; if(pr.crown) pr.crown.rotation.y = -e.anim;
  var sc = k.s*(e.hit > 0 ? 1.12 : 1)*(1 + (pr.armL ? 0 : wnd*.18)); m.scale.set(sc, k.s*(e.hit > 0 ? .9 : 1), sc);
}

// ---------- Bethany ----------
var hero = model('bethany', 1.05); scene.add(hero);
var camYaw = Math.PI, camPitch = .32, camDist = 6.2, camSnap = true, shake = 0, camPos = new T.Vector3();
function resetP(){ P = {x:G.p.x, z:G.p.z, y:0, vy:0, zone:G.p.zone, yaw:Math.PI, walk:0, atk:0, atkCd:0, castCd:0, inv:0, flash:0, ground:true, mvx:0, mvz:0}; P.y = height(P.x, P.z, P.zone); applyZone(); camSnap = true; camYaw = 0; }
var IN = {mx:0, mz:0, attack:0, cast:0, jump:0, use:0, potion:0, swap:0, next:0}, PREV = {}, hook = {}, botIn = null;
function edge(k){ return IN[k] && !PREV[k]; }
function aimTarget(range, cone){ var b = null, bs = 1e9, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), cx = -Math.sin(camYaw), cz = -Math.cos(camYaw);
  ents.forEach(function(e){ if(e.dead || e.zone !== P.zone) return; var dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if(d > range) return; var dotc = (dx*cx + dz*cz)/(d || 1), dotf = (dx*fx + dz*fz)/(d || 1), dot = Math.max(dotc, dotf); if(dot < cone && d > 2.2) return; var s = d*(1.6 - dot); if(s < bs){ bs = s; b = e; } }); return b; }
function doAttack(){
  if(P.atkCd > 0) return; var p = G.p;
  // no aim help: she swings or shoots the way the camera is looking
  var dx = -Math.sin(camYaw), dz = -Math.cos(camYaw); P.yaw = Math.atan2(dx, dz);
  if(p.useBow && p.bow){ P.atk = .3; P.atkCd = .65; P.atkKind = 'bow'; shot({kind:'arrow', x:P.x + dx*.6, y:P.y + 1.3, z:P.z + dz*.6, vx:dx*32, vz:dz*32, vy:0, hug:P.zone !== 'barrow', dmg:bowDmg(), zone:P.zone, life:1.3}); beep(600, .1, 'triangle', .04, 300); return; }
  P.atk = .32; P.atkCd = .52; P.atkKind = 'sword'; P.swung = false; beep(380, .08, 'triangle', .03, 200);
}
function swing(){ var fx = Math.sin(P.yaw), fz = Math.cos(P.yaw), any = false; ents.forEach(function(e){ if(e.dead || e.zone !== P.zone) return; var dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz), reach = 2.5 + e.k.s*.5; if(d > reach) return; if(d > .8 && (dx*fx + dz*fz)/d < .25) return; hurtEnt(e, meleeDmg()*(.9 + Math.random()*.2), dx/(d || 1), dz/(d || 1)); any = true; }); if(any) shake = Math.max(shake, .08); }
function doCast(){
  var p = G.p, id = p.spell; if(!id){ msg('You do not know any spells yet.'); return; } if(P.castCd > 0) return; var sp = SPELLS[id];
  if(p.mp < sp.cost){ msg('Not enough mana.'); P.castCd = .4; return; }
  if(id === 'mend'){ if(p.hp >= maxHp()){ return; } p.mp -= sp.cost; p.hp = Math.min(maxHp(), p.hp + 30 + p.sk.lore*7); ring(P.x, P.y, P.z, 1.6, .6, 0x7af0a0, true); beep(520, .4, 'sine', .06, 1040); P.castCd = .8; return; }
  p.mp -= sp.cost; P.castCd = .7; P.atk = .3; P.atkKind = 'cast';
  if(id === 'spark'){ var t = aimTarget(32, .7), dx, dz; if(t){ dx = t.x - P.x; dz = t.z - P.z; var d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; } else { dx = -Math.sin(camYaw); dz = -Math.cos(camYaw); } P.yaw = Math.atan2(dx, dz);
    shot({kind:'spark', x:P.x + dx*.6, y:P.y + 1.3, z:P.z + dz*.6, vx:dx*24, vz:dz*24, vy:0, dmg:14*spellPow(), zone:P.zone, seek:t, life:1.6}); beep(900, .2, 'sawtooth', .04, 200); }
  if(id === 'frost'){ ring(P.x, P.y, P.z, 6.5, .7, 0x8ae8ff, true); ents.forEach(function(e){ if(!e.dead && e.zone === P.zone && dist(e.x, e.z, P.x, P.z) < 6.5){ hurtEnt(e, 17*spellPow()); e.slow = 4.5; } }); beep(1200, .5, 'sine', .05, 300); }
}
function usePotion(){ var p = G.p; if(p.pot <= 0){ msg('No potions left.'); return; } if(p.hp >= maxHp()) return; p.pot--; p.hp = Math.min(maxHp(), p.hp + 45); ring(P.x, P.y, P.z, 1.4, .5, 0xff7a8a, true); beep(440, .3, 'sine', .06, 880); }
function nearThing(){ var b = null, bd = 3.3; things.forEach(function(t){ if(t.gone || t.zone !== P.zone) return; if(t.kind === 'goat' && !qActive('goat', 0)) return; if(t.kind === 'lantern' && !qActive('lantern', 2) && !qDone('lantern')) return; var d = dist(t.x, t.z, P.x, P.z); if(d < bd){ bd = d; b = t; } });
  if(P.zone === 'world') NPCS.forEach(function(n){ var d = dist(n.x, n.z, P.x, P.z); if(d < bd){ bd = d; b = n; } }); return b; }
function interact(){ var t = nearThing(); if(!t) return; if(t.fn) t.fn(t); else openTalk(t); }
function updPlayer(dt){
  var p = G.p, mx = IN.mx, mz = IN.mz, len = Math.hypot(mx, mz), wx = 0, wz = 0;
  if(botIn && botIn.dir){ wx = botIn.dir.x; wz = botIn.dir.z; len = Math.hypot(wx, wz); }
  else if(len > .05){ if(len > 1){ mx /= len; mz /= len; len = 1; } var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); wx = fx*mz + -fz*mx; wz = fz*mz + fx*mx; }
  P.moving = len > .05; var spd = 6.6*(P.atk > 0 && P.atkKind !== 'bow' ? .55 : 1)*(P.zone === 'world' && P.y < .74 && dist(P.x, P.z, FEN.x, FEN.z) < 39 ? .72 : 1);
  if(P.moving){ var dx = wx*spd*dt, dz = wz*spd*dt, ox = P.x, oz = P.z;
    if(P.zone === 'barrow'){ var R = .45; if(!bsolid(Math.floor((P.x + dx + Math.sign(dx)*R - BX)/CELL), Math.floor((P.z - R - BZ)/CELL)) && !bsolid(Math.floor((P.x + dx + Math.sign(dx)*R - BX)/CELL), Math.floor((P.z + R - BZ)/CELL))) P.x += dx;
      if(!bsolid(Math.floor((P.x - R - BX)/CELL), Math.floor((P.z + dz + Math.sign(dz)*R - BZ)/CELL)) && !bsolid(Math.floor((P.x + R - BX)/CELL), Math.floor((P.z + dz + Math.sign(dz)*R - BZ)/CELL))) P.z += dz; }
    else { P.x += dx; P.z += dz; for(var i = 0; i < COLL.length; i++){ var c = COLL[i], d = dist(P.x, P.z, c.x, c.z), r = c.r + .4; if(d < r && d > .001){ P.x = c.x + (P.x - c.x)/d*r; P.z = c.z + (P.z - c.z)/d*r; } }
      if(heightW(P.x, P.z) < -.55){ P.x = ox; P.z = oz; } }
    if(P.atk <= 0){ var ty = Math.atan2(wx, wz), dy = ty - P.yaw; while(dy > Math.PI) dy -= 6.283; while(dy < -Math.PI) dy += 6.283; P.yaw += dy*Math.min(1, dt*12); }
    P.walk += dt*spd*1.5; }
  var gh = height(P.x, P.z, P.zone); P.vy -= 22*dt; P.y += P.vy*dt; if(P.y <= gh){ P.y = gh; P.vy = 0; P.ground = true; } else P.ground = P.y - gh < .15;
  if(edge('jump') && P.ground){ P.vy = 8.2; P.ground = false; beep(300, .1, 'sine', .03, 500); }
  P.atkCd -= dt; P.castCd -= dt; P.inv -= dt; P.flash -= dt;
  if(P.atk > 0){ P.atk -= dt; if(P.atkKind === 'sword' && !P.swung && P.atk < .18){ P.swung = true; swing(); } }
  if(botIn ? IN.attack : edge('attack')) doAttack(); if(edge('cast')) doCast(); if(edge('use')) interact(); if(edge('potion')) usePotion();
  if(edge('swap')){ if(p.bow){ p.useBow = !p.useBow; msg(p.useBow ? BOWS[p.bow].n + ' ready.' : WEAPONS[p.weapon].n + ' ready.'); } else msg('You do not have a bow yet.'); }
  if(edge('next') && p.spells.length){ p.spell = p.spells[(p.spells.indexOf(p.spell) + 1) % p.spells.length]; msg('Spell: ' + SPELLS[p.spell].n); }
  p.mp = Math.min(maxMp(), p.mp + dt*(1.3 + p.sk.lore*.25)*(p.charm === 'fen' ? 2 : 1)); if(!ents.some(function(e){ return !e.dead && e.st !== 'idle' && e.st !== 'home' && e.zone === P.zone; })) p.hp = Math.min(maxHp(), p.hp + dt*1.2);
  // the model
  hero.position.set(P.x, P.y, P.z); hero.rotation.y = P.yaw; hero.visible = !(P.inv > 0 && Math.floor(P.inv*20) % 2);
  var pr = hero.parts, sw = P.moving && P.ground ? Math.sin(P.walk)*.8 : 0, a = P.atk > 0 ? P.atk/.32 : 0;
  pr.legL.rotation.x = sw; pr.legR.rotation.x = -sw; pr.armL.rotation.x = -sw*.7; pr.armR.rotation.x = sw*.7; pr.armR.rotation.z = 0;
  if(!P.ground){ pr.legL.rotation.x = .5; pr.legR.rotation.x = -.3; }
  pr.sword.visible = !p.useBow; pr.bow.visible = p.useBow && p.bow > 0; pr.quiver.visible = p.bow > 0;
  if(P.atk > 0){ if(P.atkKind === 'sword'){ pr.armR.rotation.x = -2.6 + (1 - a)*2.4; pr.armR.rotation.z = -.3 + (1 - a)*.6; } else if(P.atkKind === 'bow'){ pr.armL.rotation.x = -1.5; pr.armR.rotation.x = -1.2; } else { pr.armL.rotation.x = -2.4; pr.armR.rotation.x = -2.4; } }
  // goat follows
  if(qActive('goat', 1) && P.zone === 'world'){ var gd = dist(goat.x, goat.z, P.x, P.z); if(gd > 3 && gd < 24){ var ga = Math.atan2(P.x - goat.x, P.z - goat.z); goat.x += Math.sin(ga)*Math.min(7.5, gd*1.6)*dt; goat.z += Math.cos(ga)*Math.min(7.5, gd*1.6)*dt; goat.mesh.rotation.y = ga; goat.t += dt*10; var gl = goat.mesh.parts; gl.leg1.rotation.x = Math.sin(goat.t)*.6; gl.leg4.rotation.x = Math.sin(goat.t)*.6; gl.leg2.rotation.x = -Math.sin(goat.t)*.6; gl.leg3.rotation.x = -Math.sin(goat.t)*.6; } goat.mesh.position.set(goat.x, heightW(goat.x, goat.z), goat.z); }
}
function updCam(dt){
  var b = P.zone === 'barrow', pitch = b ? Math.max(camPitch, .95) : camPitch, dist2 = b ? 7.5 : camDist;
  var tx = P.x, ty = P.y + 1.6, tz = P.z, cx = tx + Math.sin(camYaw)*Math.cos(pitch)*dist2, cy = ty + Math.sin(pitch)*dist2, cz = tz + Math.cos(camYaw)*Math.cos(pitch)*dist2;
  var gh = height(cx, cz, P.zone) + .6; if(cy < gh) cy = gh; if(!b && cy < .9) cy = .9;
  if(camSnap){ camPos.set(cx, cy, cz); camSnap = false; } else camPos.lerp(new T.Vector3(cx, cy, cz), Math.min(1, dt*14));
  cam.position.copy(camPos); if(shake > 0){ shake -= dt; cam.position.x += (Math.random() - .5)*shake*1.5; cam.position.y += (Math.random() - .5)*shake*1.5; }
  cam.lookAt(tx, ty, tz);
}

// ---------- everything else that moves ----------
function updShots(dt){
  for(var i = shots.length - 1; i >= 0; i--){ var s = shots[i], hit = false; s.life -= dt;
    if(s.seek && !s.seek.dead){ var dx = s.seek.x - s.x, dz = s.seek.z - s.z, d = Math.hypot(dx, dz) || 1, sp = Math.hypot(s.vx, s.vz); s.vx = lerp(s.vx, dx/d*sp, dt*6); s.vz = lerp(s.vz, dz/d*sp, dt*6); s.y = lerp(s.y, s.seek.y + s.seek.k.h*.5, dt*5); }
    s.x += s.vx*dt; s.z += s.vz*dt; s.y += (s.vy || 0)*dt; if(s.hug) s.y = heightW(s.x, s.z) + 1.2; s.mesh.position.set(s.x, s.y, s.z); if(s.kind !== 'arrow') s.mesh.rotation.y += dt*9;
    if(s.zone === 'barrow'){ if(bsolid(Math.floor((s.x - BX)/CELL), Math.floor((s.z - BZ)/CELL))) hit = true; } else if(s.y < heightW(s.x, s.z)) hit = true;
    if(!hit && s.hostile){ if(s.zone === P.zone && dist(s.x, s.z, P.x, P.z) < .8 && Math.abs(s.y - (P.y + 1)) < 1.4){ hurtPlayer(s.dmg); hit = true; } }
    else if(!hit) for(var j = 0; j < ents.length; j++){ var e = ents[j]; if(e.dead || e.zone !== s.zone) continue; if(dist(s.x, s.z, e.x, e.z) < .6 + e.k.s*.45 && (s.hug ? Math.abs(s.y - e.y) < 4 : s.y > e.y - .3 && s.y < e.y + e.k.h + .6)){ hurtEnt(e, s.dmg, s.vx*.02, s.vz*.02); hit = true; break; } }
    if(hit || s.life <= 0){ scene.remove(s.mesh); shots.splice(i, 1); } }
  for(i = rings.length - 1; i >= 0; i--){ var r = rings[i]; r.t -= dt; var k = 1 - r.t/r.max; r.m.scale.setScalar(r.grow ? Math.max(.1, r.r*k) : r.r); r.m.material.opacity = r.grow ? .8*(1 - k) : .35 + .45*k; if(r.t <= 0){ scene.remove(r.m); r.m.material.dispose(); rings.splice(i, 1); } }
  for(i = floats.length - 1; i >= 0; i--){ floats[i].t -= dt; floats[i].y += dt*1.4; if(floats[i].t <= 0) floats.splice(i, 1); }
  for(i = msgs.length - 1; i >= 0; i--){ msgs[i].t -= dt; if(msgs[i].t <= 0) msgs.splice(i, 1); }
}
var DAY = [[0, 0x1e2846, .55, .28, 'sky-night'], [.12, 0xe89d6d, 1.0, .9, 'sky-dusk'], [.2, 0x9fc8d8, 1.7, 1.6, 'sky-day'], [.62, 0x9fc8d8, 1.7, 1.6, 'sky-day'], [.72, 0xe89d6d, 1.2, 1.0, 'sky-dusk'], [.8, 0x1e2846, .62, .3, 'sky-night'], [1, 0x1e2846, .55, .28, 'sky-night']], cA = new T.Color(), cB = new T.Color();
function skyMap(i, n){ var t = SKY.t[n], m = SKY.m[i]; if(t && SKY.cur[i] !== n){ SKY.cur[i] = n; m.material.map = t; m.material.needsUpdate = true; } return !!t && SKY.cur[i] === n; }
function updSky(){
  if(SKY){ SKY.m[0].visible = SKY.m[1].visible = false; }
  if(P.zone === 'barrow'){ scene.background.set(0x07070c); scene.fog.color.set(0x07070c); hemi.intensity = .9; sun.intensity = .25; return; }
  var t = G.time % 1, i = 0; while(i < DAY.length - 2 && DAY[i + 1][0] <= t) i++; var a = DAY[i], b = DAY[i + 1], k = (t - a[0])/(b[0] - a[0]);
  cA.set(a[1]); cB.set(b[1]); cA.lerp(cB, k); scene.background.copy(cA); scene.fog.color.copy(cA); hemi.intensity = lerp(a[2], b[2], k); sun.intensity = lerp(a[3], b[3], k);
  if(SKY){ SKY.m[0].position.set(cam.position.x, 0, cam.position.z); SKY.m[1].position.copy(SKY.m[0].position); SKY.m[0].visible = skyMap(0, a[4]); SKY.m[1].visible = SKY.m[0].visible && a[4] !== b[4] && k > .01 && skyMap(1, b[4]); SKY.m[1].material.opacity = k; }
}
function update(dt){
  if(!running) return;
  if(solver){ if($('story').classList.contains('on')){ $('storyB').onclick(); return; } if(DLG){ botTalk(); return; } if(G.dead){ revive(); return; } }
  if(paused || G.dead) return;
  G.clock = (G.clock || 0) + dt; G.time += dt/420;
  if(solver) bot(dt);
  updPlayer(dt); if(G.dead) return;
  for(var i = 0; i < ents.length; i++) updEnt(ents[i], dt);
  updShots(dt);
  // creatures come back after a while, away from you
  SPAWNS.forEach(function(sp){ if(sp.dead && !sp.once && G.clock - sp.at > 100 && (sp.zone !== P.zone || dist(sp.x, sp.z, P.x, P.z) > 55)){ var j = ents.indexOf(sp.e); if(j >= 0){ scene.remove(sp.e.mesh); ents.splice(j, 1); } sp.dead = 0; spawn(sp); } });
  if(G.flags.gate && !SPAWNS[SPAWNS.length - 1].e && !G.flags.warden) spawn(SPAWNS[SPAWNS.length - 1]);
  NPCS.forEach(function(n){ var d = dist(n.x, n.z, P.x, P.z); if(d < 7 && P.zone === 'world'){ var a = Math.atan2(P.x - n.x, P.z - n.z), dy = a - n.mesh.rotation.y; while(dy > Math.PI) dy -= 6.283; while(dy < -Math.PI) dy += 6.283; n.mesh.rotation.y += dy*Math.min(1, dt*4); } });
  var m = marker(); beam.visible = !!m && dist(m.x, m.z, P.x, P.z) > 5; if(m) beam.position.set(m.x, height(m.x, m.z, m.zone) + 30, m.z);
  G.saveT = (G.saveT || 0) + dt; if(G.saveT > 20){ G.saveT = 0; save(); }
  for(var k in IN) PREV[k] = IN[k];
}
function die(){ G.dead = true; G.deaths = (G.deaths || 0) + 1; var lost = Math.floor(G.p.gold*.1); $('deadP').textContent = 'She wakes by the well in Hearthwick with a sore head' + (lost ? ', ' + lost + ' gold lighter.' : '.'); G.lost = lost; if(document.exitPointerLock) document.exitPointerLock(); show('dead'); beep(200, .8, 'sawtooth', .07, 50); }
function revive(){ G.dead = false; G.p.gold -= G.lost || 0; G.p.hp = maxHp(); G.p.mp = maxMp(); P.zone = 'world'; P.x = 2.5; P.z = 47.5; P.y = heightW(P.x, P.z); P.inv = 1; camSnap = true; applyZone(); shots.forEach(function(s){ scene.remove(s.mesh); }); shots = []; resetEnts(); show(null); save(); }

// ---------- the bot that plays the quests (used for testing) ----------
var BOT = {stuck:0, lx:0, lz:0, side:0, t:0}, BOTPRI = ['blade', 'moss', 'goat', 'bow', 'bounty', 'runes', 'hermit', 'glow', 'key', 'lantern'];
function bpath(tx, tz){ var s = bcell(P.x, P.z), e = bcell(tx, tz), key = function(c, r){ return r*20 + c; }, prev = {}, q = [s]; prev[key(s.c, s.r)] = -1;
  while(q.length){ var c = q.shift(); if(c.c === e.c && c.r === e.r) break; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nc = c.c + d[0], nr = c.r + d[1]; if(bsolid(nc, nr) || prev[key(nc, nr)] !== undefined) return; prev[key(nc, nr)] = c; q.push({c:nc, r:nr}); }); }
  var cur = e, last = e; if(prev[key(e.c, e.r)] === undefined) return null; while(prev[key(cur.c, cur.r)] !== -1){ last = cur; cur = prev[key(cur.c, cur.r)]; } return (last.c === s.c && last.r === s.r) ? {x:tx, z:tz} : bpos(last.c, last.r); }
function bot(dt){
  var p = G.p, k; for(k in IN) IN[k] = 0; botIn = {dir:null};
  while(p.pts > 0){ var order = ['might', 'vigor', 'might', 'lore', 'vigor', 'might'], pick = order[(p.sk.might + p.sk.vigor + p.sk.lore + p.sk.aim) % order.length]; p.sk[pick]++; p.pts--; }
  if(p.hp < maxHp()*.45){ if(p.spells.indexOf('mend') >= 0 && p.mp >= 14 && P.castCd <= 0){ p.spell = 'mend'; IN.cast = BOT.t++ % 2; } else if(p.pot > 0) IN.potion = BOT.t++ % 2; }
  var tgt = null, td = 1e9; ents.forEach(function(e){ if(e.dead || e.zone !== P.zone) return; var d = dist(e.x, e.z, P.x, P.z); if((d < 13 || (e.st !== 'idle' && e.st !== 'home' && d < 30)) && d < td){ td = d; tgt = e; } });
  var goal = null, want = null, giver = null;
  for(var qi = 0; qi < BOTPRI.length; qi++){ var qid = BOTPRI[qi]; if(qDone(qid)) continue; if(qActive(qid)){ G.track = qid; break; } if(npcMark(QUESTS[qid].giver) === '!'){ giver = QUESTS[qid].giver; break; } }
  var m = giver ? null : marker();
  if(P.zone === 'world' && !tgt && !qActive('goat', 1)){ if(p.weapon < 3 && p.weapon >= 1 && p.gold >= WEAPONS[p.weapon + 1].cost) want = 'smith'; else if(p.armour < 3 && p.weapon >= 2 && p.gold >= ARMOURS[p.armour + 1].cost) want = 'smith'; else if(p.pot < 3 && p.gold >= POTION + 30 && (qs('key') || qs('lantern'))) want = 'healer'; }
  if(want && dist(P.x, P.z, VIL.x, VIL.z) > 70) want = null;
  if(tgt){ var e = tgt, face = {x:(e.x - P.x)/(td || 1), z:(e.z - P.z)/(td || 1)}, reach = 2.2 + e.k.s*.4;
    camYaw = Math.atan2(-face.x, -face.z);
    if(e.k.slam && e.st === 'wind' && !e.volley && td < e.k.slam + 1.2) botIn.dir = {x:-face.x, z:-face.z};
    else if(e.k.slam && e.st === 'wind' && e.volley) botIn.dir = {x:-face.z, z:face.x};
    else if(td > reach){ botIn.dir = face; if(P.zone === 'barrow'){ var wp = bpath(e.x, e.z); if(wp){ var wd = dist(wp.x, wp.z, P.x, P.z) || 1; botIn.dir = {x:(wp.x - P.x)/wd, z:(wp.z - P.z)/wd}; } } if(p.spells.indexOf('spark') >= 0 && p.mp >= 8 + (p.spells.indexOf('mend') >= 0 ? 14 : 0) && td < 20 && P.castCd <= 0 && p.hp >= maxHp()*.45){ p.spell = 'spark'; IN.cast = BOT.t++ % 2; } }
    else { IN.attack = 1; if(e.k.shoot || e.k.boss) botIn.dir = null; }
    if(p.useBow) p.useBow = false; }
  else { if(want){ var n = npcBy(want); goal = {x:n.x, z:n.z}; } else if(giver){ var n2 = npcBy(giver); goal = P.zone === 'world' ? {x:n2.x, z:n2.z} : {x:BENT.x, z:BENT.z}; } else if(m) goal = m;
    if(goal){ var gx = goal.x, gz = goal.z; if(P.zone === 'barrow'){ var w2 = bpath(gx, gz); if(w2){ gx = w2.x; gz = w2.z; } }
      var gd = dist(gx, gz, P.x, P.z), nt = nearThing(), fd = dist(goal.x, goal.z, P.x, P.z);
      if(nt && fd < 3.6 && (want ? nt.id === want : true)){ if(!BOT.used || BOT.used < G.clock - .6){ IN.use = 1; BOT.used = G.clock; } }
      else if(gd > .4){ botIn.dir = {x:(gx - P.x)/gd, z:(gz - P.z)/gd}; camYaw = Math.atan2(-botIn.dir.x, -botIn.dir.z); } } }
  // unstick: if she is pushing but not moving, slide sideways for a moment
  if(botIn.dir){ BOT.stuck += dt; if(BOT.stuck > 1){ var mv = dist(P.x, P.z, BOT.lx, BOT.lz); BOT.lx = P.x; BOT.lz = P.z; BOT.stuck = 0; if(mv < 1.2){ BOT.side = 1.1; BOT.sgn = Math.random() < .5 ? 1 : -1; } }
    if(BOT.side > 0){ BOT.side -= dt; botIn.dir = {x:botIn.dir.x*.25 - botIn.dir.z*BOT.sgn, z:botIn.dir.z*.25 + botIn.dir.x*BOT.sgn}; IN.jump = Math.floor(BOT.side*6) % 2; } }
  PREV.cast = 0; PREV.potion = 0; PREV.use = 0;
}
function botTalk(){ if(!solver || !DLG) return; var o = DLG.o, i, pick = -1; for(i = 0; i < o.length; i++) if(o[i][2] === 'q'){ pick = i; break; } if(pick < 0) for(i = 0; i < o.length; i++) if(o[i][2] === 'buy' && o[i][0].indexOf('Charm') < 0 && (o[i][0].indexOf('potion') < 0 || G.p.pot < 4)){ pick = i; break; } if(pick < 0) pick = o.length - 1; chooseTalk(pick); }

// ---------- talking ----------
var DLG = null;
function openTalk(n, node){ node = node || TALK[n.id](); var o = (node.o || []).slice(); o.push(['Goodbye.', null, 'bye']); DLG = {n:n, o:o}; paused = true; if(document.exitPointerLock) document.exitPointerLock();
  $('dlgN').textContent = n.n; $('dlgT').textContent = node.t; var box = $('dlgO'); box.innerHTML = '';
  o.forEach(function(op, i){ var b = document.createElement('button'); b.className = 'btn' + (op[2] === 'q' ? ' q' : op[2] === 'bye' ? ' bye' : op[2] === 'no' ? ' alt' : ' alt'); b.innerHTML = textIcon(op[0]) + '<span></span>'; b.lastChild.textContent = op[0]; if(op[2] === 'no') b.disabled = true; b.onclick = function(){ chooseTalk(i); }; box.appendChild(b); });
  var pt = PORT[n.id], dp = $('dlgP'), db = $('dlgB'); dp.style.cssText = pt && have(pt[0]) ? sprCss(pt[0], pt[1]) : 'display:none'; db.style.cssText = have('Bethany-faces') ? sprCss('Bethany-faces', node.o ? (G.p.hp < maxHp()*.35 ? 2 : 0) : 1) : 'display:none';
  $('dlg').classList.add('on'); }
function closeTalk(){ DLG = null; paused = false; $('dlg').classList.remove('on'); for(var k in IN){ IN[k] = 0; PREV[k] = 1; } }
function chooseTalk(i){ if(!DLG) return; var op = DLG.o[i], n = DLG.n, r; if(!op || op[1] === null){ closeTalk(); return; }
  r = typeof op[1] === 'function' ? op[1]() : op[1];
  if(typeof r === 'string'){ openTalk(n, {t:r, o:[]}); } else if(r === true){ openTalk(n); } else closeTalk(); }

// ---------- journal, skills and map ----------
var tab = 'quests';
function show(id){ ['title', 'story', 'dead', 'book'].forEach(function(k){ $(k).classList.toggle('on', k === id); }); $('back').style.display = id === 'title' ? '' : 'none'; }
var bookAt = 0;
function openBook(t){ if(!running || G.dead || DLG) return; bookAt = Date.now(); tab = t || tab; paused = true; if(document.exitPointerLock) document.exitPointerLock(); show('book'); drawBook(); }
function closeBook(){ paused = false; show(null); for(var k in IN){ IN[k] = 0; PREV[k] = 1; } save(); }
function drawBook(){
  var pg = $('page'), p = G.p, h = ''; Array.prototype.forEach.call(document.querySelectorAll('#tabs .btn'), function(b){ b.classList.toggle('cur', b.dataset.t === tab); });
  if(tab === 'quests'){ var act = QORDER.filter(function(id){ return qActive(id); }), done = QORDER.filter(qDone);
    h += '<h3>Quests (tap one to follow it)</h3>'; if(!act.length) h += '<p>No quests right now. Talk to the people of Hearthwick.</p>';
    act.forEach(function(id){ var q = G.q[id], S = QUESTS[id].st[q.st]; h += '<div class="q' + (G.track === id ? ' cur' : '') + '" data-pad data-q="' + id + '">' + spr(QICON[id][0], QICON[id][1], 'l') + '<b>' + QUESTS[id].n + (QUESTS[id].main ? ' (main story)' : '') + '</b><br>' + S.t + (S.n > 1 ? ' (' + q.n + ' of ' + S.n + ')' : '') + '</div>'; });
    if(done.length){ h += '<h3>Finished</h3>'; done.forEach(function(id){ h += '<div class="q done">' + spr(QICON[id][0], QICON[id][1], 'l') + '<b>' + QUESTS[id].n + '</b><br>' + QUESTS[id].done + '</div>'; }); } }
  else if(tab === 'hero'){
    if(have('Bethany-turnaround')) h += '<img class="doll" src="tex/Bethany-turnaround.webp" alt="">';
    h += '<h3>' + (have('Bethany-portrait') ? '<img class="av" src="tex/Bethany-portrait.webp" alt=""> ' : '') + 'Bethany, level ' + p.lvl + '</h3><p>' + spr('icons-skills', 3) + ' Health ' + Math.ceil(p.hp) + ' of ' + maxHp() + ' &nbsp; Mana ' + Math.floor(p.mp) + ' of ' + maxMp() + ' &nbsp; ' + spr('icons-items-2', 3) + ' Gold ' + p.gold + ' &nbsp; ' + spr('icons-items-2', 2) + ' Potions ' + p.pot + '<br>' + (p.lvl < 12 ? 'Experience ' + p.xp + ' of ' + xpNeed(p.lvl) : 'Top level reached') + '</p>';
    h += '<h3>Skills' + (p.pts ? ' (' + p.pts + ' point' + (p.pts > 1 ? 's' : '') + ' to spend)' : '') + '</h3>';
    Object.keys(SKILLS).forEach(function(k){ h += '<div class="row">' + spr('icons-skills', SKICON[k]) + '<span><b>' + SKILLS[k][0] + ' ' + p.sk[k] + '</b> &nbsp; ' + SKILLS[k][1] + '</span><button class="btn" data-sk="' + k + '"' + (p.pts ? '' : ' disabled') + '>+1</button></div>'; });
    h += '<h3>Gear</h3><div class="gear"><div>' + spr('icons-items', p.weapon, 'big') + '<br>' + WEAPONS[p.weapon].n + '</div><div>' + (p.bow ? spr('icons-items-2', p.bow - 1, 'big') + '<br>' + BOWS[p.bow].n : '<i class="ic big"></i><br>No bow yet') + '</div><div>' + spr('icons-items', 4 + p.armour, 'big') + '<br>' + ARMOURS[p.armour].n + '</div>' + (G.flags.key ? '<div>' + spr('icons-items-2', 7, 'big') + '<br>Crown Key</div>' : '') + '</div>';
    if(p.charms.length){ h += '<h3>Charm</h3>'; p.charms.forEach(function(c){ h += '<div class="row">' + spr('icons-items-2', CHICON[c]) + '<span><b>' + CHARMS[c].n + '</b> &nbsp; ' + CHARMS[c].t + '</span><button class="btn" data-ch="' + c + '"' + (p.charm === c ? ' disabled' : '') + '>' + (p.charm === c ? 'Wearing' : 'Wear') + '</button></div>'; }); }
    h += '<h3>Spells</h3>' + (p.spells.length ? '' : '<p>None yet. The fen hermit knows some.</p>'); p.spells.forEach(function(s){ h += '<div class="row">' + spr('icons-skills', SPICON[s]) + '<span><b>' + SPELLS[s].n + '</b> (' + SPELLS[s].cost + ' mana) &nbsp; ' + SPELLS[s].t + '</span><button class="btn" data-sp="' + s + '"' + (p.spell === s ? ' disabled' : '') + '>' + (p.spell === s ? 'Ready' : 'Use') + '</button></div>'; }); }
  else if(tab === 'map'){ h = '<canvas id="mapc" width="520" height="520"></canvas>'; }
  else h = '<h3>How to play</h3><p>' + $('how').innerHTML + '</p><p>Talk to people with a gold ! over their heads. Follow the golden beam of light to your quest. Buy better gear from Dorrin and Quill, potions from Pella. If you are knocked out you wake up in the village.</p>' + (have('creatures') ? '<h3>Creatures of the isle</h3><div class="gear">' + ['mossling', 'thornback', 'fenhopper', 'wisp', 'sentinel', 'wispmother', 'warden'].map(function(k, i){ return '<div>' + spr('creatures', i, 'big') + '<br>' + KIND[k].n + '</div>'; }).join('') + '</div>' : '') + '<p><button class="btn alt" id="quitB">Save and go to the title screen</button></p>';
  pg.innerHTML = h; if(tab === 'map') drawMap($('mapc'));
}
$('page').addEventListener('click', function(e){ var t = e.target, q = t.closest ? t.closest('[data-q]') : null, p = G.p;
  if(q){ G.track = q.dataset.q; drawBook(); } else if(t.dataset.sk && p.pts > 0){ p.sk[t.dataset.sk]++; p.pts--; beep(700, .1, 'triangle', .05); drawBook(); } else if(t.dataset.ch){ p.charm = t.dataset.ch; p.hp = Math.min(p.hp, maxHp()); drawBook(); } else if(t.dataset.sp){ p.spell = t.dataset.sp; drawBook(); } else if(t.id === 'quitB'){ save(); running = false; paused = false; menu(); } });
Array.prototype.forEach.call(document.querySelectorAll('#tabs .btn'), function(b){ b.onclick = function(){ tab = b.dataset.t; drawBook(); }; });
$('bookX').onclick = function(){ if(Date.now() - bookAt > 450) closeBook(); };   // the tap that opened the book must not also close it
var mapImg = null;
function mapBase(){ if(mapImg) return mapImg; var c = document.createElement('canvas'), n = 130; c.width = c.height = n; var x = c.getContext('2d'), im = x.createImageData(n, n), col = new T.Color();
  for(var j = 0; j < n; j++) for(var i = 0; i < n; i++){ var wx = (i/n - .5)*260, wz = (j/n - .5)*260, h = heightW(wx, wz), o = (j*n + i)*4; if(h < 0) col.set(0x3f8aa0); else { col.set(REG[region(wx, wz, h)].c); col.multiplyScalar(.8 + clamp(h*.03, 0, .3)); } im.data[o] = col.r*255; im.data[o + 1] = col.g*255; im.data[o + 2] = col.b*255; im.data[o + 3] = h < 0 && have('map-parchment') ? 0 : 255; }
  x.putImageData(im, 0, 0); mapImg = c; return c; }
function drawMap(c){ var x = c.getContext('2d'), S = c.width, k = S/260; x.imageSmoothingEnabled = true; if(IMG['map-parchment']) x.drawImage(IMG['map-parchment'], 0, 0, S, S); else { x.fillStyle = '#d9c79a'; x.fillRect(0, 0, S, S); }
  var par = !!IMG['map-parchment'], mo = par ? S*.085 : 0; x.save(); if(par){ x.textAlign = 'center'; x.font = 'bold ' + S*.04 + 'px ' + FONT; x.fillStyle = '#4a2a12'; x.fillText('Isle of Embermoss', S/2, S*.105); x.globalAlpha = .9; x.translate(mo, mo*1.55); x.scale(1 - mo*2/S, 1 - mo*2.45/S); } x.drawImage(mapBase(), 0, 0, S, S); x.font = 'bold 14px ' + FONT; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = 'rgba(20,20,20,.8)'; x.fillStyle = '#fff';
  [['Hearthwick', VIL], ['Mossback Wood', FOR], ['Glimmerfen', FEN], ['Sunken Crown', RUI], ['Hollowbarrow', BAR], ['Old Shrine', SHR], ["Kessa's camp", CAMP]].forEach(function(l){ var px = (l[1].x + 130)*k, pz = (l[1].z + 130)*k; x.strokeText(l[0], px, pz - 8); x.fillText(l[0], px, pz - 8); x.beginPath(); x.arc(px, pz, 3, 0, 7); x.fill(); });
  var m = marker(); if(m){ var mx = m.zone === 'world' ? m.x : BAR.x, mz = m.zone === 'world' ? m.z : BAR.z; x.fillStyle = '#ffd84a'; x.beginPath(); x.arc((mx + 130)*k, (mz + 130)*k, 7, 0, 7); x.fill(); x.stroke(); }
  var px2 = P.zone === 'world' ? P.x : BAR.x, pz2 = P.zone === 'world' ? P.z : BAR.z; x.save(); x.translate((px2 + 130)*k, (pz2 + 130)*k); x.rotate(-P.yaw + Math.PI); x.fillStyle = '#ff5a4a'; x.beginPath(); x.moveTo(0, -11); x.lineTo(7, 8); x.lineTo(-7, 8); x.closePath(); x.fill(); x.stroke(); x.restore(); x.restore(); }

// ---------- the screen on top of the 3D ----------
var BTN = {attack:{x:880, y:470, r:56, s:'ATTACK'}, cast:{x:770, y:505, r:42, s:'SPELL'}, jump:{x:905, y:352, r:40, s:'JUMP'}, use:{x:795, y:398, r:42, s:'TALK'}, potion:{x:690, y:520, r:30, s:'POTION'}, swap:{x:932, y:262, r:26, s:'BOW'}, next:{x:700, y:452, r:26, s:'NEXT'}, book:{x:925, y:36, r:26, s:'BOOK'}};
var showTouch = touch, v3 = new T.Vector3(), stick = null;
function proj(x, y, z){ v3.set(x, y, z).project(cam); if(v3.z > 1) return null; return {x:(v3.x + 1)/2*W, y:(1 - v3.y)/2*H}; }
function bar(x, y, w, h, k, col, label){ g.fillStyle = 'rgba(10,16,14,.7)'; rr(x - 2, y - 2, w + 4, h + 4, 6); g.fill(); g.fillStyle = col; rr(x, y, Math.max(0, w*clamp(k, 0, 1)), h, 4); g.fill(); if(label){ g.fillStyle = '#fff'; g.font = 'bold 12px ' + FONT; g.textAlign = 'center'; g.fillText(label, x + w/2, y + h - 3); } }
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawHud(){
  g.clearRect(0, 0, W, H); if(!running || !G) return; var p = G.p, i;
  if(P.flash > 0){ g.fillStyle = 'rgba(255,40,30,' + (P.flash*.8) + ')'; g.fillRect(0, 0, W, H); }
  // creatures: health bars; people: quest marks
  ents.forEach(function(e){ if(e.dead || !e.mesh.visible || e.zone !== P.zone || e.k.boss) return; if(e.hp >= e.k.hp && e.st === 'idle') return; var s = proj(e.x, e.y + e.k.h + .4, e.z); if(!s) return; bar(s.x - 24, s.y, 48, 6, e.hp/e.k.hp, '#e2574c'); });
  if(P.zone === 'world') NPCS.forEach(function(n){ var d = dist(n.x, n.z, P.x, P.z); if(d > 45) return; var s = proj(n.x, heightW(n.x, n.z) + 2.5, n.z); if(!s) return; var mk = npcMark(n.id); if(mk){ g.font = 'bold 30px ' + FONT; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#3a2a08'; g.fillStyle = mk === '?' ? '#8fe0c8' : '#ffd84a'; g.strokeText(mk, s.x, s.y); g.fillText(mk, s.x, s.y); } if(d < 9){ g.font = 'bold 13px ' + FONT; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.fillStyle = '#fff'; g.strokeText(n.n, s.x, s.y + 16); g.fillText(n.n, s.x, s.y + 16); } });
  floats.forEach(function(f){ var s = proj(f.x, f.y, f.z); if(!s) return; g.font = 'bold 20px ' + FONT; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.fillStyle = f.c; g.globalAlpha = clamp(f.t*2, 0, 1); g.strokeText(f.s, s.x, s.y); g.fillText(f.s, s.x, s.y); g.globalAlpha = 1; });
  // bars
  var hx = 16; if(IMG['Bethany-faces']){ g.fillStyle = 'rgba(10,16,14,.6)'; g.beginPath(); g.arc(45, 41, 34, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(45, 41, 32, 0, 7); g.clip(); drawSpr(g, 'Bethany-faces', P.flash > 0 || p.hp < maxHp()*.3 ? 2 : P.atk > 0 ? 3 : lvlT > Date.now() ? 1 : 0, 9, 3, 72); g.restore(); g.lineWidth = 2.5; g.strokeStyle = '#c9a24a'; g.beginPath(); g.arc(45, 41, 33, 0, 7); g.stroke(); hx = 88; }
  bar(hx, 14, 230, 16, p.hp/maxHp(), '#e2574c', Math.ceil(p.hp) + ' / ' + maxHp()); bar(hx, 36, 180, 13, p.mp/maxMp(), '#4a9ae8', Math.floor(p.mp) + ' / ' + maxMp()); bar(hx, 55, 180, 7, p.lvl < 12 ? p.xp/xpNeed(p.lvl) : 1, '#f2c95a');
  g.font = 'bold 14px ' + FONT; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.fillStyle = '#fff'; var l1 = 'Level ' + p.lvl, gx = hx + g.measureText(l1 + '  ').width; g.strokeText(l1, hx, 82); g.fillText(l1, hx, 82); [[3, p.gold, 'Gold '], [2, p.pot, 'Potions ']].forEach(function(q){ var s2 = drawSpr(g, 'icons-items-2', q[0], gx, 65, 22) ? ' ' + q[1] : q[2] + q[1]; if(s2.charAt(0) === ' ') gx += 22; g.strokeText(s2, gx, 82); g.fillText(s2, gx, 82); gx += g.measureText(s2 + '   ').width; });
  var l2 = (p.useBow && p.bow ? BOWS[p.bow].n : WEAPONS[p.weapon].n) + (p.spell ? '   Spell: ' + SPELLS[p.spell].n : ''); g.fillStyle = '#cfe8dc'; g.strokeText(l2, hx, 100); g.fillText(l2, hx, 100);
  if(p.pts){ g.fillStyle = '#ffd84a'; var l3 = 'Skill point to spend! Open the book' + (showTouch ? '' : ' (J)'); g.strokeText(l3, hx, 118); g.fillText(l3, hx, 118); }
  // boss bar
  var boss = null; ents.forEach(function(e){ if(e.k.boss && !e.dead && e.zone === P.zone && e.st !== 'idle' && e.st !== 'home') boss = e; });
  if(boss){ bar(280, 40, 400, 16, boss.hp/boss.k.hp, '#c9508f', boss.k.n); }
  // quest tracker
  var id = G.track; if(id && qActive(id)){ var q = G.q[id], S = QUESTS[id].st[q.st], txt = S.t + (S.n > 1 ? ' (' + q.n + '/' + S.n + ')' : ''), m = marker();
    g.font = 'bold 14px ' + FONT; var lines = wrap(txt, 250), bh = 30 + lines.length*17 + (m ? 18 : 0), bx = W - 300 - (showTouch ? 50 : 0); g.fillStyle = 'rgba(10,16,14,.62)'; rr(bx, 10, 284, bh, 10); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#f2c95a'; g.fillText(QUESTS[id].n, bx + 12, 29); g.fillStyle = '#fff'; g.font = '13px ' + FONT; lines.forEach(function(s, j){ g.fillText(s, bx + 12, 47 + j*17); });
    if(m){ var d = dist(m.x, m.z, P.x, P.z), ang = Math.atan2(m.x - P.x, m.z - P.z) - (camYaw + Math.PI), cx = bx + 22, cy = 40 + lines.length*17; g.save(); g.translate(cx, cy); g.rotate(-ang); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#ffe9a8'; g.font = 'bold 13px ' + FONT; g.fillText(Math.round(d) + ' steps away', bx + 38, cy + 5); } }
  // messages
  g.textAlign = 'center'; msgs.forEach(function(m2, j){ g.font = 'bold ' + (m2.big ? 22 : 17) + 'px ' + FONT; g.globalAlpha = clamp(m2.t, 0, 1); g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.8)'; g.fillStyle = m2.big ? '#ffd84a' : '#fff'; g.strokeText(m2.s, W/2, 150 + j*28); g.fillText(m2.s, W/2, 150 + j*28); g.globalAlpha = 1; });
  // what you can do here
  var nt = paused ? null : nearThing(); if(nt){ var lab = (showTouch ? '' : 'E: ') + (nt.label || 'Talk to ' + nt.n); g.font = 'bold 18px ' + FONT; var tw = g.measureText(lab).width + 30; g.fillStyle = 'rgba(10,16,14,.75)'; rr(W/2 - tw/2, H - 150, tw, 32, 16); g.fill(); g.fillStyle = '#ffe9a8'; g.fillText(lab, W/2, H - 128); if(FINDICON[nt.kind] !== undefined) drawSpr(g, 'icons-finds', FINDICON[nt.kind], W/2 - tw/2 - 46, H - 158, 46); }
  if(!showTouch && !paused && document.pointerLockElement !== cv && G.clock < 25){ g.font = '14px ' + FONT; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Click the game to look around with the mouse (Esc lets go). Arrow keys turn too.', W/2, H - 20); }
  // touch buttons
  if(showTouch && !paused){ for(var k in BTN){ var b = BTN[k]; if(k === 'use' && !nt) continue; if(k === 'swap' && !p.bow) continue; if(k === 'next' && p.spells.length < 2) continue; if(k === 'cast' && !p.spell) continue; if(k === 'potion' && !p.pot) continue;
      g.globalAlpha = IN[k] ? .9 : .55; g.fillStyle = k === 'attack' ? '#e2574c' : k === 'cast' ? '#4a9ae8' : k === 'use' ? '#f2c95a' : '#2a3a36'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); g.globalAlpha = 1;
      g.fillStyle = k === 'use' ? '#2a1a04' : '#fff'; g.font = 'bold ' + (b.r > 40 ? 15 : 11) + 'px ' + FONT; g.textAlign = 'center'; g.fillText(k === 'swap' ? (p.useBow ? 'SWORD' : 'BOW') : b.s, b.x, b.y + 5); }
    var sx = stick ? stick.ox : 120, sy = stick ? stick.oy : 440; g.globalAlpha = .4; g.fillStyle = '#1a2a26'; g.beginPath(); g.arc(sx, sy, 62, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.globalAlpha = .75; g.fillStyle = '#e6f0d8'; g.beginPath(); g.arc(sx + (stick ? stick.dx : 0), sy + (stick ? stick.dy : 0), 28, 0, 7); g.fill(); g.globalAlpha = 1; }
}
function wrap(s, w){ var out = [], line = ''; s.split(' ').forEach(function(wd){ if(g.measureText(line + wd).width > w && line){ out.push(line.trim()); line = ''; } line += wd + ' '; }); if(line.trim()) out.push(line.trim()); return out; }
function npcMark(id){
  if(id === 'elder') return !qs('blade') ? '!' : qActive('moss', 1) ? '?' : null; if(id === 'smith') return qActive('blade', 0) ? '?' : null;
  if(id === 'healer') return !qs('glow') ? '!' : qActive('glow', 1) ? '?' : null; if(id === 'farmer') return !qs('goat') ? '!' : qActive('goat', 1) ? '?' : null;
  if(id === 'hunter') return !qs('bow') || (qDone('bow') && !qs('bounty')) ? '!' : qActive('bow', 1) || qActive('bounty', 1) ? '?' : null;
  if(id === 'witch') return qActive('hermit', 0) ? '?' : qDone('key') && !qs('lantern') ? '!' : null; if(id === 'keeper') return !qs('runes') ? '!' : qActive('runes', 1) ? '?' : null; return null;
}

// ---------- controls ----------
var keys = {}, quick = {}, quickT = {};   // quick = pressed and let go again before the game looked, so a fast tap still counts
function readKeys(){
  if(solver) return; var k = Object.assign({}, quick, keys), h = hook, TB = Object.assign({}, quickT, TBH);
  IN.mx = (k.KeyD || h.right ? 1 : 0) - (k.KeyA || h.left ? 1 : 0); IN.mz = (k.KeyW || h.up ? 1 : 0) - (k.KeyS || h.down ? 1 : 0);
  if(stick){ IN.mx = clamp(stick.dx/50, -1, 1); IN.mz = clamp(-stick.dy/50, -1, 1); }
  IN.attack = k.KeyF || k.mouse || h.attack || TB.attack ? 1 : 0; IN.cast = k.KeyR || h.cast || TB.cast ? 1 : 0; IN.jump = k.Space || h.jump || TB.jump ? 1 : 0; IN.use = k.KeyE || k.Enter || h.use || TB.use ? 1 : 0;
  IN.potion = k.KeyQ || h.potion || TB.potion ? 1 : 0; IN.swap = k.Digit1 || k.Tab || h.swap || TB.swap ? 1 : 0; IN.next = k.Digit2 || h.next || TB.next ? 1 : 0;
}
var TBH = {}, ptr = {};
addEventListener('keydown', function(e){ if(!running) return; if(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab'].indexOf(e.code) >= 0) e.preventDefault(); keys[e.code] = 1; if(!e.repeat) quick[e.code] = 1;
  if(e.repeat) return; if(DLG){ var n = parseInt(e.key, 10); if(n >= 1 && n <= DLG.o.length) chooseTalk(n - 1); else if(e.code === 'Escape') closeTalk(); return; }
  if($('book').classList.contains('on')){ if(e.code === 'Escape' || e.code === 'KeyJ' || e.code === 'KeyM' || e.code === 'KeyC') closeBook(); return; }
  if(e.code === 'KeyJ') openBook('quests'); else if(e.code === 'KeyM') openBook('map'); else if(e.code === 'KeyC') openBook('hero'); });
addEventListener('keyup', function(e){ delete keys[e.code]; });
addEventListener('blur', function(){ keys = {}; TBH = {}; stick = null; ptr = {}; });
function pos(e){ var r = hud.getBoundingClientRect(); if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width}; return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function whichBtn(p){ var best = null, bd = 1e9; for(var k in BTN){ var b = BTN[k], d = Math.hypot(p.x - b.x, p.y - b.y) - b.r; if(d < 10 && d < bd){ bd = d; best = k; } } return best; }
hud.addEventListener('pointerdown', function(e){
  if(!running || paused || G.dead) return; e.preventDefault(); var p = pos(e);
  if(e.pointerType === 'mouse'){ if(document.pointerLockElement !== cv && cv.requestPointerLock && !manual){ try{ var pr = cv.requestPointerLock(); if(pr && pr.catch) pr.catch(function(){}); }catch(x){} } if(e.button === 0){ keys.mouse = 1; quick.mouse = 1; } ptr[e.pointerId] = {look:1, x:e.clientX, y:e.clientY}; return; }
  showTouch = true; var b = whichBtn(p);
  if(b === 'book'){ openBook(); return; }
  if(b){ TBH[b] = 1; quickT[b] = 1; ptr[e.pointerId] = {btn:b}; } else if(p.x < W*.42){ stick = {id:e.pointerId, ox:p.x, oy:p.y, dx:0, dy:0}; ptr[e.pointerId] = {stick:1}; } else ptr[e.pointerId] = {look:1, x:p.x, y:p.y, t:1};
  try{ hud.setPointerCapture(e.pointerId); }catch(x){}
});
hud.addEventListener('pointermove', function(e){ var q = ptr[e.pointerId]; if(!q) return; var p = pos(e);
  if(q.stick && stick){ var dx = p.x - stick.ox, dy = p.y - stick.oy, l = Math.hypot(dx, dy); if(l > 55){ dx *= 55/l; dy *= 55/l; } stick.dx = dx; stick.dy = dy; }
  else if(q.look && q.t){ camYaw -= (p.x - q.x)*.008; camPitch = clamp(camPitch + (p.y - q.y)*.006, -.15, 1.2); q.x = p.x; q.y = p.y; }
  else if(q.look && document.pointerLockElement !== cv && e.buttons){ camYaw -= (e.clientX - q.x)*.006; camPitch = clamp(camPitch + (e.clientY - q.y)*.005, -.15, 1.2); q.x = e.clientX; q.y = e.clientY; } });
function pup(e){ var q = ptr[e.pointerId]; if(e.pointerType === 'mouse') delete keys.mouse; if(!q) return; if(q.btn) delete TBH[q.btn]; if(q.stick) stick = null; delete ptr[e.pointerId]; }
hud.addEventListener('pointerup', pup); hud.addEventListener('pointercancel', pup);
document.addEventListener('mousemove', function(e){ if(document.pointerLockElement === cv && running && !paused){ camYaw -= e.movementX*.0032; camPitch = clamp(camPitch + e.movementY*.0028, -.15, 1.2); } });
hud.addEventListener('contextmenu', function(e){ e.preventDefault(); });
hud.addEventListener('wheel', function(e){ camDist = clamp(camDist + e.deltaY*.005, 3.5, 11); }, {passive:true});

// ---------- start, title, endings ----------
function begin(state){
  G = state; things.forEach(function(t){ t.gone = !!G.flags[t.id]; if(t.mesh){ t.mesh.visible = !t.gone || t.kind === 'chest' || t.kind === 'rune'; if(t.kind === 'chest') t.mesh.parts.lid.rotation.x = t.gone ? -1.2 : 0; if(t.kind === 'rune') t.mesh.parts.glowrune.visible = !t.gone; } });
  gateM.visible = !G.flags.gate; if(G.flags.gate){ var i = COLL.indexOf(gateC); if(i >= 0) COLL.splice(i, 1); } else if(COLL.indexOf(gateC) < 0) COLL.push(gateC);
  lanternM.parts.glowflame.visible = !!G.flags.lit; goat.x = G.flags.goatHome ? -15.5 : (G.goat ? G.goat.x : -78); goat.z = G.flags.goatHome ? 53 : (G.goat ? G.goat.z : -8); goat.mesh.position.set(goat.x, heightW(goat.x, goat.z), goat.z); things.forEach(function(t){ if(t.kind === 'goat'){ t.x = goat.x; t.z = goat.z; } });
  shots.forEach(function(s){ scene.remove(s.mesh); }); shots = []; floats = []; msgs = []; G.dead = false; G.clock = 0;
  resetP(); resetEnts(); running = true; paused = false; show(null); for(var k in IN){ IN[k] = 0; PREV[k] = 1; }
}
function story(h, p, pic, cb){ $('storyH').textContent = h; $('storyP').innerHTML = p; var s = $('story'); s.classList.toggle('pic', have(pic)); s.style.backgroundImage = have(pic) ? 'linear-gradient(rgba(8,14,12,.55),rgba(8,14,12,.8)),url(tex/' + pic + '.webp)' : ''; var si = $('storyI'), wn = pic === 'story-end' && have('Bethany-win'); si.hidden = !wn; if(wn) si.src = 'tex/Bethany-win.webp'; paused = true; show('story'); $('storyB').onclick = function(){ paused = false; show(null); if(cb) cb(); }; }
function ending(){ if(document.exitPointerLock) document.exitPointerLock(); story('The Great Lantern is lit!', 'Golden light pours over the Isle of Embermoss. The mosslings scurry back to their burrows, the fen falls quiet, and down in Hearthwick the whole village is cheering your name.<br><br>You finished the main story, Bethany. You can keep exploring, finish the other quests and find every chest.', 'story-end'); beep(392, 1.2, 'triangle', .07, 784); }
function menu(){ running = false; if(document.exitPointerLock) document.exitPointerLock(); $('contB').style.display = load() ? '' : 'none'; show('title'); }
var newArm = 0;
$('newB').onclick = function(){
  if(load() && Date.now() > newArm){ newArm = Date.now() + 5000; $('newB').style.minWidth = $('newB').offsetWidth + 'px'; $('newB').textContent = 'Erase save?'; setTimeout(function(){ if(Date.now() >= newArm){ newArm = 0; $('newB').textContent = 'New adventure'; } }, 5100); return; }   // a second press confirms (works with touch and a controller)
  newArm = 0; $('newB').textContent = 'New adventure'; begin(fresh()); save();
  story('The Isle of Embermoss', 'Your little boat scrapes onto the southern beach. Up the path lies the village of Hearthwick, and above it, on the northern hill, the Great Lantern that has always shone over the island.<br><br>Tonight it is dark. Elder Maren sent for you. Find her in the village.', 'story-intro'); };
$('contB').onclick = function(){ var s = load(); if(s) begin(s); };
$('deadB').onclick = revive;
if(have('Bethany-logo')) $('logo').innerHTML = '<img src="tex/Bethany-logo.webp" alt="Bethany: Isle of Embermoss">';
if(have('Bethany-hero')){ $('heroBig').src = 'tex/Bethany-hero.webp'; $('heroBig').hidden = false; $('title').classList.add('art'); } else if(have('Bethany-portrait')){ $('hero').src = 'tex/Bethany-portrait.webp'; $('hero').hidden = false; }
if(have('panel')) $('book').classList.add('art');
Array.prototype.forEach.call(document.querySelectorAll('#tabs .btn'), function(b){ var q = {quests:['icons-finds', 5], hero:['icons-skills', 3], map:['icons-finds', 4], help:['icons-finds', 7]}[b.dataset.t]; if(q) b.innerHTML = spr(q[0], q[1]) + ' ' + b.innerHTML; });
if(have('Bethany-oops')){ $('deadI').src = 'tex/Bethany-oops.webp'; $('deadI').hidden = false; }

// ---------- the loop ----------
var last = 0;
function step(dt){ var n = Math.ceil(dt*45 - 1e-9) || 1, s = dt/n; while(n-- > 0){ readKeys(); if(keys.ArrowLeft) camYaw += s*2.2; if(keys.ArrowRight) camYaw -= s*2.2; if(keys.ArrowUp) camPitch = clamp(camPitch - s, -.15, 1.2); if(keys.ArrowDown) camPitch = clamp(camPitch + s, -.15, 1.2); update(s); quick = {}; quickT = {}; } }
function frame(ts){
  requestAnimationFrame(frame); resize();
  if(running && !manual){ var dt = last ? Math.min(.06, (ts - last)/1000) : 0; last = ts; if(dt > 0) step(dt); } else last = 0;
  render();
}
function render(){ if(G && P){ updSky(); updCam(.016); torch.position.set(P.x, P.y + 5, P.z); } renderer.render(scene, cam); drawHud(); }
G = load() || fresh(); resetP(); G = null; cam.position.set(20, 16, boatZ + 22); cam.lookAt(0, 4, 40);
menu(); requestAnimationFrame(frame);
addEventListener('pagehide', save);

// ---------- for testing ----------
var showM = null;
window.__bethany = {
  start:function(cont){ manual = true; begin(cont ? (load() || fresh()) : fresh()); }, manual:function(b){ manual = !!b; }, solver:function(b){ solver = !!b; botIn = null; for(var k in IN) IN[k] = 0; }, menu:menu,
  step:function(dt){ step(dt); }, draw:render, key:function(k, d){ hook[k] = d ? 1 : 0; }, look:function(yaw, pitch){ camYaw = yaw; if(pitch !== undefined) camPitch = pitch; },
  teleport:function(x, z, zone){ if(zone && zone !== P.zone) setZone(zone, x, z); else { P.x = x; P.z = z; P.y = height(x, z, P.zone); camSnap = true; } },
  talk:function(id){ openTalk(npcBy(id)); }, choose:chooseTalk, book:openBook, closeBook:closeBook, save:save, give:function(o){ for(var k in o) G.p[k] = o[k]; }, hurt:function(d){ hurtPlayer(d); }, revive:revive, place:function(name){ return {VIL:VIL, FOR:FOR, FEN:FEN, RUI:RUI, BAR:BAR, SHR:SHR, CAMP:CAMP, GATE:GATE}[name]; },
  height:heightW, time:function(t){ G.time = t; }, zoom:function(d){ camDist = d; }, face:function(y){ P.yaw = y; hero.rotation.y = y; },
  showModel:function(name, sc, dx, dz){ if(showM) scene.remove(showM); showM = null; if(name){ showM = model(name, sc || 1); showM.position.set(P.x + dx, P.y, P.z + dz); showM.rotation.y = Math.atan2(-dx, -dz); scene.add(showM); } }, xp:function(n){ addXp(n); }, ending:ending,
  state:function(){ var p = G.p, m = marker(); return {running:running, paused:paused, dead:!!G.dead, atk:P.atk > 0, useBow:G.p.useBow, spell:G.p.spell, overlay:['title', 'story', 'dead', 'book'].filter(function(k){ return $(k).classList.contains('on'); })[0] || null, zone:P.zone, x:P.x, y:P.y, z:P.z, yaw:P.yaw, camYaw:camYaw, hp:p.hp, maxHp:maxHp(), mp:p.mp, lvl:p.lvl, xp:p.xp, pts:p.pts, sk:p.sk, gold:p.gold, pot:p.pot, weapon:WEAPONS[p.weapon].n, armour:ARMOURS[p.armour].n, bow:p.bow, spells:p.spells.slice(), charm:p.charm, track:G.track,
    quests:QORDER.map(function(id){ var q = G.q[id]; return id + ':' + (!q ? '-' : q.done ? 'done' : q.st + '/' + q.n); }), done:QORDER.filter(qDone).length, total:QORDER.length, flags:Object.keys(G.flags), kills:G.kills, deaths:G.deaths || 0, clock:G.clock, time:G.time, marker:m, dialog:DLG ? {who:DLG.n.id, text:$('dlgT').textContent, opts:DLG.o.map(function(o){ return o[0]; })} : null,
    near:(function(){ var t = nearThing(); return t ? (t.label || t.n) : null; })(), ents:ents.filter(function(e){ return !e.dead && e.zone === P.zone && dist(e.x, e.z, P.x, P.z) < 40; }).map(function(e){ return {kind:e.kind, x:e.x, z:e.z, hp:e.hp, st:e.st}; })}; }
};
})();
