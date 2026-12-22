// ANDY: HYDRO DIG. A 3D first person digging game. The ground is a grid of heights that the water jet
// really lowers. Models are built here from simple shapes; pictures come from tex/ when they are listed
// in window.ANDY_TEX (see index.html). Anything missing is drawn in code.
(function(){
'use strict';
var T = THREE, W = 960, H = 560, N = 81, CELL = .4, HALF = (N - 1)/2*CELL, EYE = 1.6, OUT = .45, RANGE = 9;
var cv = document.getElementById('c'), hud = document.getElementById('hud'), g = hud.getContext('2d');
var HAVE = (window.ANDY_TEX || '').split(' ');
function have(n){ return HAVE.indexOf(n) >= 0; }
var touch = matchMedia('(pointer:coarse)').matches;
function $(id){ return document.getElementById(id); }
function rnd(a, b){ return a + Math.random()*(b - a); }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }

// ---------- renderer ----------
var renderer = new T.WebGLRenderer({canvas:cv, antialias:false, powerPreference:'high-performance'});
renderer.autoClear = false;
var scene = new T.Scene(), cam = new T.PerspectiveCamera(70, W/H, .1, 420); cam.rotation.order = 'YXZ';
var vscene = new T.Scene(), vcam = new T.PerspectiveCamera(70, W/H, .05, 20);
var SUN = new T.Vector3(.45, .8, .35).normalize();
scene.add(new T.HemisphereLight(0xffffff, 0xb0a890, 2)); var sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.copy(SUN); scene.add(sun);
vscene.add(new T.HemisphereLight(0xffffff, 0x777788, 1.8)); var vsun = new T.DirectionalLight(0xffffff, 1.2); vsun.position.set(-.4, 1, .6); vscene.add(vsun);
var lastW = 0, lastH = 0;
function resize(){ var w = cv.clientWidth, h = cv.clientHeight; if(!w || (w === lastW && h === lastH)) return; lastW = w; lastH = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.25 : 1.5)); renderer.setSize(w, h, false); }

// ---------- pictures ----------
var loader = new T.TextureLoader(), TEX = {};
function tex(n, cb){
  if(!have(n)) return;
  var e = TEX[n]; if(!e){ e = TEX[n] = {t:null, cbs:[]}; loader.load('tex/' + n + '.webp', function(t){ t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; e.t = t; e.cbs.forEach(function(f){ f(t); }); e.cbs = []; }); }
  if(e.t) cb(e.t); else e.cbs.push(cb);
}
var MATS = {};
function mat(n, color, rep, opt){
  var rot = opt && opt.rot, key = n + '|' + color + '|' + (rep || 1) + '|' + (rot || 0); if(MATS[key]) return MATS[key];
  if(rot){ opt = Object.assign({}, opt); delete opt.rot; }
  var m = MATS[key] = new T.MeshLambertMaterial(Object.assign({color:color}, opt || {}));
  // rep is how many times the picture repeats (one number, or [across, up]); rot turns it
  if(n) tex(n, function(t){ if(rep || rot){ t = t.clone(); var r = rep || 1; t.repeat.set(r[0] || r, r[1] || r); if(rot){ t.center.set(.5, .5); t.rotation = rot; } t.needsUpdate = true; } m.map = t; m.color.set(0xffffff); m.needsUpdate = true; });
  return m;
}
var IMG = {};
['icons','Andy-faces','finds-a','finds-b','finds-c','fx-sparkle','shapes','shapes-2','icon-finder'].forEach(function(n){ if(!have(n)) return; var i = new Image(); i.onload = function(){ IMG[n] = i; }; i.src = 'tex/' + n + '.webp'; });
var dot = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();

// 2 by 2 sheets of splashes: one flat picture that always faces you, showing one of the four at a time
function fxSprite(n, size){
  if(!have(n)) return null;
  var m = new T.SpriteMaterial({transparent:true, depthWrite:false, fog:false, opacity:0}), sp = new T.Sprite(m); sp.scale.setScalar(size); sp.visible = false; sp.frustumCulled = false;
  loader.load('tex/' + n + '.webp', function(t){ t.colorSpace = T.SRGBColorSpace; t.repeat.set(.5, .5); m.map = t; m.opacity = 1; m.needsUpdate = true; });
  sp.frame = function(i){ if(m.map) m.map.offset.set((i % 2)*.5, i < 2 ? .5 : 0); };
  return sp;
}
// ---------- the kinds of ground ----------
// hard: how slowly it washes away. spray: how much flies around.
var GROUND = {
  grass:   {name:'grass',    c:'#479d02', s:['#2c8503','#469d02','#66b601'], hard:1.1},
  topsoil: {name:'topsoil',  c:'#522812', s:['#391a0b','#512711','#6c3719'], hard:1},
  clay:    {name:'clay',     c:'#d25215', s:['#bd410b','#d55214','#e46221'], hard:1.6, blob:1},
  sand:    {name:'sand',     c:'#f1c05c', s:['#e5ac47','#f2c059','#fbd475'], hard:.7},
  gravel:  {name:'gravel',   c:'#76685f', s:['#50433b','#73655c','#a09187'], hard:1.4, blob:2, spray:3},
  rock:    {name:'rock',     c:'#5b5a5c', s:['#424144','#5b5a5c','#757274'], hard:3, crack:1, rock:1},
  mud:     {name:'mud',      c:'#5d3c2c', s:['#482b1d','#5d3a29','#715042'], hard:.6, blob:1},
  asphalt: {name:'asphalt',  c:'#454241', s:['#353539','#3e3d41','#63574a'], hard:2.6},
  concrete:{name:'concrete', c:'#beb8b0', s:['#ada7a0','#c0bab1','#ccc5bc'], hard:2.6, slab:1},
  snow:    {name:'snow',     c:'#d8e4f8', s:['#c0d4f0','#dbe6f9','#ecf1fc'], hard:.5}
};
var GTEX = {};
function groundTex(k){
  if(GTEX[k]) return GTEX[k];
  var G = GROUND[k], c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), i;
  x.fillStyle = G.c; x.fillRect(0, 0, 128, 128);
  var seed = k.length*7919 + k.charCodeAt(0)*31; function r(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
  for(i = 0; i < (G.blob ? 260 : 1300); i++){
    x.fillStyle = G.s[r()*G.s.length|0]; var px = r()*128, py = r()*128, s = G.blob === 2 ? 4 + r()*5 : G.blob ? 5 + r()*9 : 1 + r()*2.4;
    for(var a = -1; a <= 1; a++) for(var b = -1; b <= 1; b++){ x.beginPath(); x.arc(px + a*128, py + b*128, s, 0, 7); x.fill(); }
    if(G.blob === 2){ x.strokeStyle = 'rgba(40,36,30,.5)'; x.lineWidth = 1; x.stroke(); }
  }
  if(G.crack){ x.strokeStyle = 'rgba(30,32,38,.7)'; x.lineWidth = 1.5; for(i = 0; i < 7; i++){ x.beginPath(); var cx = r()*128, cy = r()*128; x.moveTo(cx, cy); for(var j = 0; j < 4; j++){ cx += (r() - .5)*50; cy += (r() - .5)*50; x.lineTo(cx, cy); } x.stroke(); } }
  if(G.slab){ x.strokeStyle = 'rgba(90,88,80,.8)'; x.lineWidth = 2; x.strokeRect(1, 1, 126, 126); x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 128); x.stroke(); }
  var t = GTEX[k] = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
var GREP = {grass:.62, topsoil:.5, clay:.4, sand:.42, gravel:.5, rock:.36, mud:.42, asphalt:.25, concrete:.4, snow:.3};
function setGround(u, k, axis){ GU.rp.value[axis] = have('ground-' + k) ? GREP[k] : .33; u.value = groundTex(k); tex('ground-' + k, function(t){ u.value = t; }); }

// ---------- things to find ----------
// sheet + index: where the picture is on ChatGPT's sheets (4 across, 2 down). dino: a piece of the skeleton.
var FINDS = [
  {id:'chest', name:'Treasure chest', v:90, sh:'finds-a', i:0}, {id:'goldchest', name:'Chest of gold', v:150, sh:'finds-a', i:1},
  {id:'coins', name:'Old gold coins', v:50, sh:'finds-a', i:2}, {id:'capsule', name:'Time capsule', v:60, sh:'finds-a', i:3},
  {id:'boot', name:'Old boot', v:15, sh:'finds-a', i:4}, {id:'robot', name:'Rusty toy robot', v:45, sh:'finds-a', i:5},
  {id:'bottle', name:'Message in a bottle', v:40, sh:'finds-a', i:6}, {id:'crystal', name:'Giant crystal', v:80, sh:'finds-a', i:7},
  {id:'skull', name:'Dinosaur skull', v:120, sh:'finds-b', i:0, dino:1}, {id:'ribs', name:'Dinosaur ribs', v:90, sh:'finds-b', i:1, dino:1},
  {id:'leg', name:'Dinosaur leg bone', v:70, sh:'finds-b', i:2, dino:1}, {id:'tail', name:'Dinosaur tail', v:70, sh:'finds-b', i:3, dino:1},
  {id:'claw', name:'Dinosaur claw', v:60, sh:'finds-b', i:4, dino:1}, {id:'ammonite', name:'Fossil shell', v:50, sh:'finds-b', i:5},
  {id:'tusk', name:'Mammoth tusk', v:80, sh:'finds-b', i:6}, {id:'egg', name:'Dinosaur egg', v:70, sh:'finds-b', i:7},
  {id:'arrowhead', name:'Arrowhead', v:30, sh:'finds-c', i:0}, {id:'key', name:'Old key', v:30, sh:'finds-c', i:1},
  {id:'watch', name:'Pocket watch', v:55, sh:'finds-c', i:2}, {id:'gnome', name:'Garden gnome', v:35, sh:'finds-c', i:3},
  {id:'sword', name:'Pirate sword', v:75, sh:'finds-c', i:4}, {id:'lunchbox', name:'Lunch box', v:25, sh:'finds-c', i:5},
  {id:'duck', name:'Rubber duck', v:20, sh:'finds-c', i:6}, {id:'goldhat', name:'Golden hard hat', v:200, sh:'finds-c', i:7}
], FIND = {}; FINDS.forEach(function(f){ FIND[f.id] = f; });

var M = {
  gold: mat('tex-gold', 0xf2c12e), wood: mat('tex-wood', 0x8a5a2b), bone: mat('tex-bone', 0xefe6cf), iron: mat('', 0x6d7480), rust: mat('', 0xa5583a),
  red: mat('', 0xd8342c), black: mat('', 0x26262a), white: mat('', 0xf4f4f0), yellow: mat('', 0xf5cf2a), blue: mat('', 0x3d7fd8), green: mat('', 0x3f9a4a),
  leather: mat('', 0x5a3a22), glass: mat('', 0x7fd6b8, 0, {transparent:true, opacity:.7}), crystal: mat('', 0xc86cf0, 0, {transparent:true, opacity:.85}),
  paper: mat('', 0xf3e2b0), orange: mat('', 0xf08a1c), skin: mat('', 0xf2c9a0), steel: mat('tex-tank', 0xb9c0c8)
};
var GEO = {box:new T.BoxGeometry(1, 1, 1), sph:new T.SphereGeometry(1, 12, 9), cyl:new T.CylinderGeometry(1, 1, 1, 12), cone:new T.ConeGeometry(1, 1, 10)};
function part(G, geo, m, sx, sy, sz, x, y, z, rx, ry, rz){ var o = new T.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); G.add(o); return o; }
function box(G, m, w, h, d, x, y, z, rx, ry, rz){ return part(G, GEO.box, m, w, h, d, x, y, z, rx, ry, rz); }
function sph(G, m, sx, sy, sz, x, y, z){ return part(G, GEO.sph, m, sx, sy, sz, x, y, z); }
function cyl(G, m, r, h, x, y, z, rx, ry, rz){ return part(G, GEO.cyl, m, r, h, r, x, y, z, rx, ry, rz); }
function cone(G, m, r, h, x, y, z, rx, ry, rz){ return part(G, GEO.cone, m, r, h, r, x, y, z, rx, ry, rz); }
function tor(G, m, R, r, arc, x, y, z, rx, ry, rz){ var o = new T.Mesh(new T.TorusGeometry(R, r, 7, 14, arc || 6.2832), m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); G.add(o); return o; }
function boneAt(G, len, r, x, y, z, rx, ry, rz){ var b = new T.Group(); cyl(b, M.bone, r, len, 0, 0, 0); [-1, 1].forEach(function(s){ sph(b, M.bone, r*1.7, r*1.5, r*1.7, r*.9, s*len/2, 0); sph(b, M.bone, r*1.7, r*1.5, r*1.7, -r*.9, s*len/2, 0); }); b.position.set(x || 0, y || 0, z || 0); b.rotation.set(rx || 0, ry || 0, rz || 0); G.add(b); return b; }
var MODELS = {
  chest: function(G){ box(G, M.wood, .7, .34, .44, 0, .17, 0); var l = cyl(G, M.wood, .22, .7, 0, .34, 0, 0, 0, 1.5708); l.scale.y = .7; l.scale.x = .22; l.scale.z = .22; [-.24, .24].forEach(function(x){ box(G, M.gold, .07, .37, .47, x, .18, 0); }); box(G, M.gold, .12, .14, .05, 0, .3, .23); },
  goldchest: function(G){ box(G, M.wood, .7, .34, .44, 0, .17, 0); box(G, M.wood, .7, .08, .44, 0, .52, -.26, -1.1); [-.24, .24].forEach(function(x){ box(G, M.gold, .07, .37, .47, x, .18, 0); }); for(var i = 0; i < 9; i++) sph(G, M.gold, .09, .07, .09, -.24 + (i % 3)*.24 + (i > 5 ? .1 : 0), .37 + (i/3|0)*.04, -.1 + (i*37 % 3)*.1); },
  coins: function(G){ for(var i = 0; i < 7; i++) cyl(G, M.gold, .12, .035, [-.2, .08, .26, -.05, .2, -.24, 0][i], .02 + (i % 3)*.04, [-.1, .12, -.14, -.2, .16, .14, 0][i], i*.07, 0, i*.05); cyl(G, M.gold, .12, .035, .05, .13, .03, 1.2, 0, .3); },
  capsule: function(G){ cyl(G, M.steel, .14, .5, 0, .16, 0, 0, 0, 1.5708); sph(G, M.red, .14, .14, .14, -.25, .16, 0); sph(G, M.red, .14, .14, .14, .25, .16, 0); tor(G, M.gold, .145, .02, 0, 0, .16, 0, 0, 1.5708); },
  boot: function(G){ box(G, M.leather, .24, .4, .26, -.12, .3, 0); box(G, M.leather, .5, .2, .26, .04, .12, 0); sph(G, M.leather, .16, .12, .13, .26, .14, 0); box(G, M.black, .56, .05, .28, .05, .025, 0); },
  robot: function(G){ box(G, M.rust, .3, .34, .22, 0, .34, 0); box(G, M.iron, .24, .2, .2, 0, .62, 0); [-.07, .07].forEach(function(x){ sph(G, M.yellow, .035, .035, .035, x, .64, .1); box(G, M.iron, .09, .2, .1, x*1.3, .09, 0); box(G, M.iron, .07, .26, .08, x*3.1, .36, 0); }); cyl(G, M.red, .015, .12, 0, .78, 0); sph(G, M.red, .035, .035, .035, 0, .85, 0); },
  bottle: function(G){ cyl(G, M.glass, .11, .36, 0, .13, 0, 0, 0, 1.5708); cyl(G, M.glass, .045, .16, .25, .13, 0, 0, 0, 1.5708); cyl(G, M.wood, .05, .05, .35, .13, 0, 0, 0, 1.5708); cyl(G, M.paper, .06, .22, -.02, .13, 0, 0, 0, 1.5708); },
  crystal: function(G){ [[0, 0, .18, .62, 0], [-.17, .05, .11, .4, .45], [.16, -.04, .12, .46, -.4], [.02, .15, .09, .3, .2]].forEach(function(c){ var o = new T.Mesh(new T.OctahedronGeometry(1), M.crystal); o.scale.set(c[2], c[3], c[2]); o.position.set(c[0], c[3]*.6, c[1]); o.rotation.z = c[4]; G.add(o); }); },
  skull: function(G){ sph(G, M.bone, .24, .2, .2, -.12, .24, 0); box(G, M.bone, .4, .16, .22, .2, .22, 0); box(G, M.bone, .36, .07, .18, .2, .08, 0, 0, 0, -.12); [-.08, .08].forEach(function(z){ sph(G, M.black, .055, .06, .03, -.04, .3, z*1.6); }); for(var i = 0; i < 5; i++) cone(G, M.white, .022, .07, .08 + i*.07, .13, .08, 3.14); for(i = 0; i < 5; i++) cone(G, M.white, .022, .07, .08 + i*.07, .13, -.08, 3.14); },
  ribs: function(G){ cyl(G, M.bone, .04, .7, 0, .36, 0, 0, 0, 1.5708); for(var i = 0; i < 5; i++){ tor(G, M.bone, .2 - Math.abs(i - 2)*.02, .025, 3.9, -.26 + i*.13, .2, 0, 0, 1.5708, -.4); } },
  leg: function(G){ boneAt(G, .6, .055, 0, .09, 0, 0, .3, 1.5708); },
  tail: function(G){ for(var i = 0; i < 8; i++){ var s = .1 - i*.009; sph(G, M.bone, s, s*.8, s, -.34 + i*.1, .08 + Math.sin(i*.6)*.03, Math.sin(i*.5)*.08); cone(G, M.bone, s*.3, s*1.4, -.34 + i*.1, .08 + s + Math.sin(i*.6)*.03, Math.sin(i*.5)*.08); } },
  claw: function(G){ var o = tor(G, M.bone, .22, .06, 1.9, 0, .06, 0, 1.5708, 0, .5); o.scale.set(1, 1, .8); sph(G, M.bone, .09, .09, .09, .2, .06, .1); },
  ammonite: function(G){ tor(G, M.bone, .2, .08, 0, 0, .09, 0, 1.5708); tor(G, M.rust, .09, .06, 0, 0, .1, 0, 1.5708); sph(G, M.bone, .05, .05, .05, 0, .11, 0); for(var i = 0; i < 10; i++) box(G, M.rust, .02, .17, .1, Math.cos(i*.628)*.2, .09, Math.sin(i*.628)*.2, 0, -i*.628, 0); },
  tusk: function(G){ var o = tor(G, M.bone, .34, .06, 2.4, -.05, .07, .12, 1.5708, 0, .3); o.scale.set(1, 1, 1); cone(G, M.bone, .06, .16, .285, .07, -.07, 1.5708, 0, 2.5); },
  egg: function(G){ sph(G, M.bone, .19, .26, .19, 0, .24, 0); for(var i = 0; i < 7; i++) sph(G, M.green, .035, .02, .035, Math.cos(i*2.4)*.15, .16 + i*.03, Math.sin(i*2.4)*.15); },
  arrowhead: function(G){ var o = cone(G, M.iron, .14, .4, 0, .04, 0, 1.5708, 0, 0); o.scale.z = .035; o.scale.set(.14, .4, .04); box(G, M.iron, .08, .04, .1, 0, .04, .22); },
  key: function(G){ tor(G, M.gold, .09, .03, 0, -.2, .04, 0, 1.5708); cyl(G, M.gold, .028, .4, .06, .04, 0, 0, 0, 1.5708); box(G, M.gold, .05, .04, .1, .2, .04, .06); box(G, M.gold, .05, .04, .07, .11, .04, .05); },
  watch: function(G){ cyl(G, M.gold, .2, .05, 0, .05, 0); cyl(G, M.white, .16, .052, 0, .055, 0); box(G, M.black, .02, .01, .12, 0, .085, -.05); box(G, M.black, .09, .01, .02, .04, .085, 0); tor(G, M.gold, .05, .015, 0, 0, .05, -.26, 1.5708); cyl(G, M.gold, .03, .06, 0, .05, -.21, 1.5708); },
  gnome: function(G){ cyl(G, M.blue, .15, .3, 0, .15, 0); sph(G, M.skin, .13, .13, .13, 0, .38, 0); cone(G, M.red, .15, .36, 0, .64, 0); sph(G, M.white, .11, .13, .08, 0, .3, .08); sph(G, M.skin, .035, .035, .035, 0, .38, .13); },
  sword: function(G){ box(G, M.iron, .7, .03, .09, .1, .04, 0); box(G, M.gold, .05, .05, .3, -.27, .04, 0); cyl(G, M.leather, .03, .2, -.39, .04, 0, 0, 0, 1.5708); sph(G, M.gold, .05, .05, .05, -.5, .04, 0); },
  lunchbox: function(G){ box(G, M.red, .5, .26, .28, 0, .13, 0); var l = cyl(G, M.red, .14, .5, 0, .26, 0, 0, 0, 1.5708); l.scale.set(.14, .5, .14); tor(G, M.iron, .08, .015, 3.14, 0, .4, 0); box(G, M.iron, .08, .06, .02, 0, .2, .145); },
  duck: function(G){ sph(G, M.yellow, .2, .15, .15, 0, .15, 0); sph(G, M.yellow, .11, .11, .11, .13, .34, 0); cone(G, M.orange, .045, .11, .26, .33, 0, 0, 0, -1.5708); cone(G, M.yellow, .07, .14, -.2, .22, 0, 0, 0, .9); [-.06, .06].forEach(function(z){ sph(G, M.black, .02, .02, .02, .2, .38, z); }); },
  goldhat: function(G){ var d = new T.Mesh(new T.SphereGeometry(.24, 14, 8, 0, 6.2832, 0, 1.5708), M.gold); d.position.y = .05; G.add(d); cyl(G, M.gold, .31, .03, .04, .05, 0); box(G, M.gold, .08, .05, .4, 0, .28, 0); }
};
function findModel(id){ var G = new T.Group(); MODELS[id](G); return G; }
// small pictures of each find for the book and the pop-up: from ChatGPT's sheets when they exist, else a photo of the 3D model
var THUMB = {};
function thumbs(){
  var sc = new T.Scene(), c = new T.PerspectiveCamera(30, 1, .1, 10); sc.add(new T.HemisphereLight(0xffffff, 0x998866, 2.2)); var d = new T.DirectionalLight(0xffffff, 1.6); d.position.set(.5, 1, .8); sc.add(d);
  c.position.set(.9, 1.0, 1.5); c.lookAt(0, .2, 0);
  var w = cv.width, h = cv.height, s = Math.min(w, h), tc = document.createElement('canvas'); tc.width = tc.height = 112; var x = tc.getContext('2d');
  renderer.setClearColor(0xf3e6c4, 1); renderer.setViewport((w - s)/2/renderer.getPixelRatio(), (h - s)/2/renderer.getPixelRatio(), s/renderer.getPixelRatio(), s/renderer.getPixelRatio());
  FINDS.forEach(function(f){ var m = findModel(f.id); sc.add(m); renderer.clear(); renderer.render(sc, c); x.drawImage(cv, (w - s)/2, (h - s)/2, s, s, 0, 0, 112, 112); THUMB[f.id] = tc.toDataURL(); sc.remove(m); });
  renderer.setViewport(0, 0, w/renderer.getPixelRatio(), h/renderer.getPixelRatio()); renderer.setClearColor(0, 1); renderer.clear();
}
var THI = {};
function thumbImg(id){ if(!THI[id] && THUMB[id]){ THI[id] = new Image(); THI[id].src = THUMB[id]; } return THI[id]; }
function drawFind(id, x, y, s){ var f = FIND[id], sh = IMG[f.sh]; if(sh){ var cw = sh.width/4, ch = sh.height/2; g.drawImage(sh, (f.i % 4)*cw, (f.i/4|0)*ch, cw, ch, x - s/2, y - s/2, s, s); return; } var im = thumbImg(id); if(im && im.complete && im.width) g.drawImage(im, x - s/2, y - s/2, s, s); }

// ---------- shapes to dig (lists of corner points; x is left-right, z is up-down on the map) ----------
function rect(cx, cz, w, h){ return [[cx - w/2, cz - h/2], [cx + w/2, cz - h/2], [cx + w/2, cz + h/2], [cx - w/2, cz + h/2]]; }
function ell(cx, cz, rx, rz, rot, n){ var p = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0); n = n || 28; for(var i = 0; i < n; i++){ var a = i/n*6.2832, x = Math.cos(a)*rx, z = Math.sin(a)*rz; p.push([cx + x*c - z*s, cz + x*s + z*c]); } return p; }
function star(cx, cz, R, r, n){ var p = []; for(var i = 0; i < n*2; i++){ var a = i/(n*2)*6.2832 - 1.5708, q = i % 2 ? r : R; p.push([cx + Math.cos(a)*q, cz + Math.sin(a)*q]); } return p; }
function heart(s){ var p = []; for(var i = 0; i < 40; i++){ var t = i/40*6.2832; p.push([16*Math.pow(Math.sin(t), 3)*s, -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t))*s - .4]); } return p; }
var LSHAPE = [[-3, -3], [-.8, -3], [-.8, .8], [3, .8], [3, 3], [-3, 3]],
    TSHAPE = [[-3.6, -2.8], [3.6, -2.8], [3.6, -.8], [1, -.8], [1, 3], [-1, 3], [-1, -.8], [-3.6, -.8]],
    PLUS = [[-1, -3.4], [1, -3.4], [1, -1], [3.4, -1], [3.4, 1], [1, 1], [1, 3.4], [-1, 3.4], [-1, 1], [-3.4, 1], [-3.4, -1], [-1, -1]],
    USHAPE = [[-3.4, -3], [-1.4, -3], [-1.4, .8], [1.4, .8], [1.4, -3], [3.4, -3], [3.4, 3], [-3.4, 3]];

// ---------- the jobs ----------
// lay: what is under the top, as [kind, down to this depth]. finds: [id, x, z, how deep its top is].
// pipes: [x1, z1, x2, z2, depth, 'pipe' or 'cable'].
var LEVELS = [
  {name:'Backyard Square', what:'square', sky:'day', surf:'grass', lay:[['topsoil', 9]], D:.8, polys:[rect(0, 0, 5, 5)], finds:[['boot', -1.2, .8, .3], ['coins', 1.3, -1, .5]], pipes:[], pay:30},
  {name:'The Long Trench', what:'trench', sky:'day', surf:'grass', lay:[['topsoil', 9]], D:1, polys:[rect(0, 0, 9, 1.8)], finds:[['key', -2.8, .1, .4], ['bottle', 2.6, -.1, .65]], pipes:[], pay:40},
  {name:'Round Pond', what:'circle', sky:'day', surf:'grass', lay:[['topsoil', .5], ['clay', 9]], D:1, polys:[ell(0, 0, 2.9, 2.9)], finds:[['duck', -1.1, -1, .25], ['egg', 1, 1.1, .65]], pipes:[], pay:50},
  {name:'L-Shaped Footing', what:'L shape', sky:'day', surf:'sand', lay:[['sand', .45], ['clay', 9]], D:.9, polys:[LSHAPE], finds:[['arrowhead', -1.9, -1.8, .35], ['capsule', 1.6, 1.9, .55]], pipes:[[-6, -.6, 2, -.6, .55, 'pipe']], pay:60},
  {name:'Sidewalk Fix', what:'T shape', sky:'day', surf:'concrete', lay:[['gravel', .4], ['topsoil', 9]], D:.9, polys:[TSHAPE], finds:[['watch', -2.4, -1.8, .4], ['lunchbox', 0, 2, .5]], pipes:[[2.2, -6, 2.2, 2, .5, 'cable']], pay:70},
  {name:'Star Garden', what:'star', sky:'sunset', surf:'grass', lay:[['topsoil', .6], ['clay', 9]], D:1, polys:[star(0, 0, 3.8, 1.8, 5)], finds:[['gnome', 0, -2.2, .2], ['crystal', .3, .6, .65]], pipes:[], pay:80},
  {name:'Road Crossing', what:'trench', sky:'day', surf:'asphalt', lay:[['gravel', .45], ['clay', 9]], D:1.1, polys:[rect(0, 0, 10, 2.2)], finds:[['robot', -3.6, .2, .45], ['claw', 3.8, -.2, .75]], pipes:[[-1.8, -5, -1.8, 5, .6, 'pipe'], [.4, -5, .4, 5, .5, 'cable'], [2.4, -5, 2.4, 5, .7, 'pipe']], pay:95},
  {name:'Beach Heart', what:'heart', sky:'sunset', surf:'sand', lay:[['sand', .6], ['mud', 9]], D:1.1, polys:[heart(.2)], finds:[['sword', -1.5, -.9, .35], ['chest', .2, .6, .7], ['ammonite', 1.6, -1, .5]], pipes:[], pay:105},
  {name:'Snow Day', what:'plus sign', sky:'snow', surf:'snow', lay:[['topsoil', .4], ['clay', 9]], D:1, polys:[PLUS], finds:[['tusk', 0, -2.2, .45], ['leg', 2.2, 0, .6]], pipes:[[-6, 2.3, 6, 2.3, .55, 'pipe']], pay:115},
  {name:'Quarry Pit', what:'big square', sky:'day', surf:'gravel', lay:[['gravel', .5], ['rock', .85], ['clay', 9]], D:1.3, polys:[rect(0, 0, 5.2, 5.2)], finds:[['ribs', -1.3, 1.1, .9], ['tail', 1.3, -1.1, 1]], pipes:[], pay:130},
  {name:'Dinosaur Track', what:'dinosaur footprint', sky:'sunset', surf:'grass', lay:[['clay', .7], ['rock', 9]], D:1.2, polys:[ell(0, 1.3, 2.1, 1.8), ell(-2, -1.7, .8, 1.3, .35), ell(0, -2.4, .85, 1.4), ell(2, -1.7, .8, 1.3, -.35)], finds:[['skull', 0, 1.4, .7], ['goldchest', 0, -2.4, .75]], pipes:[], pay:145},
  {name:'The Big One', what:'giant U', sky:'sunset', surf:'asphalt', lay:[['gravel', .4], ['clay', 1.05], ['rock', 9]], D:1.2, polys:[USHAPE], finds:[['goldhat', 0, 1.6, .85], ['chest', -2.7, -1.8, .75], ['coins', 2, -1.6, .55]], pipes:[[-6, 2.4, 6, 2.4, .6, 'pipe'], [-1.9, -6, -1.9, .2, .55, 'cable'], [2.8, -6, 2.8, 0, .7, 'pipe']], pay:170}
];
var UPG = [
  {id:'wide', name:'Wide spray', what:'A wider nozzle washes away more ground at once.', cost:[80, 220]},
  {id:'turbo', name:'Turbo nozzle', what:'More pressure. Digs faster and cuts through rock.', cost:[120, 300]},
  {id:'tank', name:'Bigger tank', what:'Spray for longer before the water runs low.', cost:[60, 160]},
  {id:'finder', name:'Pipe finder', what:'Shows buried pipes and cables on the map.', cost:[100]}
];

// ---------- saved progress ----------
function load(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
function save(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
var unlocked = clamp(load('andy-level', 1)|0, 1, LEVELS.length), stars = load('andy-stars', []), coins = load('andy-coins', 0)|0, up = load('andy-up', {}), found = load('andy-finds', []);
function lvl(id){ return up[id] | 0; }

// ---------- sound ----------
var AC = null, hiss = null;
function audio(){ try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} return AC; }
function beep(f, d, type, vol, slide){
  try{
    if(!audio()) return; var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .04; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function spraySound(on){
  try{
    if(!hiss){ if(!on || !audio()) return; var b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
      var s = AC.createBufferSource(); s.buffer = b; s.loop = true; var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .6; hiss = AC.createGain(); hiss.gain.value = 0; s.connect(f); f.connect(hiss); hiss.connect(AC.destination); s.start(); }
    hiss.gain.setTargetAtTime(on ? .07 : 0, AC.currentTime, .05);
  }catch(e){}
}

// ---------- the ground ----------
var dep = new Float32Array(N*N), tgt = new Float32Array(N*N), cap = new Float32Array(N*N), ins = new Uint8Array(N*N);
var geo = new T.BufferGeometry(), POS = new Float32Array(N*N*3), NOR = new Float32Array(N*N*3);
(function(){
  var idx = [], i, j;
  for(j = 0; j < N; j++) for(i = 0; i < N; i++){ var k = j*N + i; POS[k*3] = (i - (N - 1)/2)*CELL; POS[k*3 + 2] = (j - (N - 1)/2)*CELL; NOR[k*3 + 1] = 1; }
  for(j = 0; j < N - 1; j++) for(i = 0; i < N - 1; i++){ var a = j*N + i; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
  geo.setIndex(idx); geo.setAttribute('position', new T.BufferAttribute(POS, 3)); geo.setAttribute('normal', new T.BufferAttribute(NOR, 3));
  geo.setAttribute('adep', new T.BufferAttribute(dep, 1)); geo.setAttribute('atgt', new T.BufferAttribute(tgt, 1));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), HALF*1.6);
})();
var GU = {t0:{value:null}, t1:{value:null}, t2:{value:null}, t3:{value:null}, d1:{value:9}, d2:{value:9}, rp:{value:new T.Vector4(.33, .33, .33, .33)}, sun:{value:SUN}, fogC:{value:new T.Color(0xbfe0ff)}, fogN:{value:40}, fogF:{value:170}, time:{value:0}};
var gmat = new T.ShaderMaterial({uniforms:GU,
  vertexShader:'attribute float adep; attribute float atgt; varying vec2 vUv; varying vec3 vN; varying float vD; varying float vT; varying float vF;' +
    'void main(){ vUv = position.xz; vN = normal; vD = adep; vT = atgt; vec4 mv = modelViewMatrix*vec4(position, 1.); vF = -mv.z; gl_Position = projectionMatrix*mv; }',
  fragmentShader:'uniform sampler2D t0; uniform sampler2D t1; uniform sampler2D t2; uniform sampler2D t3; uniform vec4 rp; uniform float d1; uniform float d2; uniform float time; uniform float fogN; uniform float fogF; uniform vec3 fogC; uniform vec3 sun;' +
    'varying vec2 vUv; varying vec3 vN; varying float vD; varying float vT; varying float vF;' +
    'void main(){ vec3 c = texture2D(t0, vUv*rp.x).rgb;' +
    ' c = mix(c, texture2D(t1, vUv*rp.y).rgb, smoothstep(.03, .1, vD));' +
    ' c = mix(c, texture2D(t2, vUv*rp.z).rgb, smoothstep(d1 - .05, d1 + .05, vD));' +
    ' c = mix(c, texture2D(t3, vUv*rp.w).rgb, smoothstep(d2 - .05, d2 + .05, vD));' +
    ' float inside = step(.01, vT), done = inside*smoothstep(vT - .09, vT - .02, vD);' +
    ' c = mix(c, c*vec3(.5, .62, .85) + vec3(0., .02, .06), done*.6);' +          // finished floor looks dark and wet
    ' c += inside*(1. - done)*vec3(.1, .085, 0.)*(.6 + .4*sin(time*3.));' +       // the part still to dig glows a little
    ' float l = .42 + .75*max(dot(normalize(vN), sun), 0.);' +
    ' l *= 1. - .45*clamp(vD/1.5, 0., 1.);' +
    ' c *= l; c = mix(c, fogC, smoothstep(fogN, fogF, vF)); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}'});
var ground = new T.Mesh(geo, gmat); ground.frustumCulled = false; scene.add(ground);
(function(){ // the flat land around the dig site
  var B = 200, p = [], q = [[-B, -B, B, -HALF], [-B, HALF, B, B], [-B, -HALF, -HALF, HALF], [HALF, -HALF, B, HALF]], idx = [];
  q.forEach(function(r, i){ p.push(r[0], 0, r[1], r[2], 0, r[1], r[2], 0, r[3], r[0], 0, r[3]); idx.push(i*4, i*4 + 3, i*4 + 1, i*4 + 1, i*4 + 3, i*4 + 2); });
  var sg = new T.BufferGeometry(), n = []; for(var i = 0; i < 16; i++) n.push(0, 1, 0);
  sg.setIndex(idx); sg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); sg.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); sg.setAttribute('adep', new T.Float32BufferAttribute(new Float32Array(16), 1)); sg.setAttribute('atgt', new T.Float32BufferAttribute(new Float32Array(16), 1));
  var m = new T.Mesh(sg, gmat); m.frustumCulled = false; scene.add(m);
})();
function gi(x){ return clamp(Math.round(x/CELL + (N - 1)/2), 0, N - 1); }
function hAt(x, z){ // height of the ground at any spot
  var fx = x/CELL + (N - 1)/2, fz = z/CELL + (N - 1)/2; if(fx < 0 || fz < 0 || fx > N - 1 || fz > N - 1) return 0;
  var i = Math.min(N - 2, fx|0), j = Math.min(N - 2, fz|0), a = fx - i, b = fz - j, k = j*N + i;
  return -((dep[k]*(1 - a) + dep[k + 1]*a)*(1 - b) + (dep[k + N]*(1 - a) + dep[k + N + 1]*a)*b);
}
function inPoly(P, x, z){ var c = false; for(var i = 0, j = P.length - 1; i < P.length; j = i++){ var a = P[i], b = P[j]; if((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0])*(z - a[1])/(b[1] - a[1]) + a[0]) c = !c; } return c; }
function segDist(p, x, z){ var dx = p.x2 - p.x1, dz = p.z2 - p.z1, t = clamp(((x - p.x1)*dx + (z - p.z1)*dz)/(dx*dx + dz*dz), 0, 1); return Math.hypot(x - p.x1 - dx*t, z - p.z1 - dz*t); }
function kindAt(d){ var L = S.L; if(d < .05) return GROUND[L.surf]; for(var i = 0; i < L.lay.length; i++) if(d < L.lay[i][1]) return GROUND[L.lay[i][0]]; return GROUND[L.lay[L.lay.length - 1][0]]; }

// ---------- particles (water, mud, sparkles): one cloud of points ----------
var PN = 280, pp = new Float32Array(PN*3), pc = new Float32Array(PN*3), pv = new Float32Array(PN*3), pl = new Float32Array(PN), pnext = 0;
var pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.BufferAttribute(pp, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pc, 3));
var points = new T.Points(pgeo, new T.PointsMaterial({size:.17, map:dot, vertexColors:true, transparent:true, depthWrite:false, sizeAttenuation:true})); points.frustumCulled = false; scene.add(points);
for(var pi = 0; pi < PN; pi++) pp[pi*3 + 1] = -99;
var tmpC = new T.Color();
function puff(x, y, z, col, sp, upv, life){ var i = pnext; pnext = (pnext + 1) % PN; pp[i*3] = x; pp[i*3 + 1] = y; pp[i*3 + 2] = z; var a = rnd(0, 6.283), s = rnd(.2, 1)*sp; pv[i*3] = Math.cos(a)*s; pv[i*3 + 1] = rnd(.5, 1)*upv; pv[i*3 + 2] = Math.sin(a)*s; tmpC.set(col); pc[i*3] = tmpC.r; pc[i*3 + 1] = tmpC.g; pc[i*3 + 2] = tmpC.b; pl[i] = life || rnd(.4, .8); }
function stepPuffs(dt){ for(var i = 0; i < PN; i++){ if(pl[i] <= 0) continue; pl[i] -= dt; if(pl[i] <= 0){ pp[i*3 + 1] = -99; continue; } pv[i*3 + 1] -= 9*dt; pp[i*3] += pv[i*3]*dt; pp[i*3 + 1] += pv[i*3 + 1]*dt; pp[i*3 + 2] += pv[i*3 + 2]*dt; } pgeo.attributes.position.needsUpdate = true; pgeo.attributes.color.needsUpdate = true; }

// ---------- the wand in Andy's hands, and the jet ----------
var wand = new T.Group();
(function(){
  var silver = mat('tex-wand', 0xc3cad2), grip = mat('tex-wand-grip', 0x222226), glove = mat('tex-glove', 0xc99a5a), hose = mat('tex-hose', 0xf2c21a, [1, .7], {rot:1.5708}), vest = mat('', 0xe7a478);
  cyl(wand, silver, .022, 1.15, 0, 0, -.35, 1.5708); cyl(wand, grip, .032, .3, 0, 0, .12, 1.5708); cyl(wand, grip, .03, .16, 0, -.07, -.3, 0);
  cone(wand, mat('', 0xe0a020), .045, .12, 0, 0, -.96, -1.5708); cyl(wand, hose, .03, .5, 0, -.14, .38, .6);
  sph(wand, glove, .06, .055, .08, 0, -.01, .12); sph(wand, glove, .058, .055, .07, 0, -.1, -.3);
  cyl(wand, vest, .05, .5, .05, -.2, .42, .9, 0, -.2); cyl(wand, vest, .05, .5, -.12, -.3, -.02, 1.2, 0, .5);
  wand.position.set(.26, -.26, -.42); wand.rotation.set(-.08, .13, 0); vscene.add(wand);
})();
var jetGeo = new T.CylinderGeometry(.15, .03, 1, 8, 1, true); jetGeo.rotateX(Math.PI/2);
var jet = new T.Mesh(jetGeo, new T.MeshBasicMaterial({color:0xcfefff, transparent:true, opacity:.62, depthWrite:false})), jet2 = new T.Mesh(jetGeo, new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.8, depthWrite:false}));
jet.visible = jet2.visible = false; jet.frustumCulled = jet2.frustumCulled = false; scene.add(jet); scene.add(jet2);
var splash = fxSprite('fx-water', 1.3), mudS = fxSprite('fx-mud', 1.1); if(splash) scene.add(splash); if(mudS) scene.add(mudS);

// ---------- scenery ----------
var sky = new T.Mesh(new T.SphereGeometry(300, 24, 12), new T.MeshBasicMaterial({side:T.BackSide, fog:false, depthWrite:false})); scene.add(sky);
var SKY = {day:['#2f7fe0', '#8cc4f5', '#d8efff', 0x9bdcfb], sunset:['#4a4a9a', '#f08a5a', '#ffd9a0', 0xfbc070], snow:['#9aa7b5', '#c9d2dc', '#eef2f6', 0xc3d0e4]}, SKYT = {};
function skyTex(k){ if(SKYT[k]) return SKYT[k]; var c = document.createElement('canvas'); c.width = 16; c.height = 256; var x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, SKY[k][0]); gr.addColorStop(.42, SKY[k][1]); gr.addColorStop(.5, SKY[k][2]); gr.addColorStop(1, SKY[k][2]); x.fillStyle = gr; x.fillRect(0, 0, 16, 256); var t = SKYT[k] = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
var world = new T.Group(); scene.add(world);
function truck(){
  var G = new T.Group(), white = mat('tex-truck', 0xf2f2ee), stripe = mat('tex-truck-stripe', 0xe8b21a, [14, 1]), stripe2 = mat('tex-truck-stripe', 0xe8b21a, [3, 2]), tank = mat('tex-tank', 0xb9c0c8, [2, 2]);
  box(G, white, 2.2, 2, 2.3, 2.9, 1.5, 0); box(G, mat('', 0x9fd0ee), 1.2, .8, 2.32, 3.3, 2, 0); box(G, mat('', 0x33363c), 6.6, .4, 2.2, .6, .7, 0);
  cyl(G, tank, 1.05, 3.8, -.6, 2, 0, 0, 0, 1.5708); box(G, stripe, 6.6, .3, 2.34, .6, 1.02, 0); box(G, stripe2, .1, 1.2, 2.3, -2.72, 1.6, 0);
  [-1.9, -.6, 2.8].forEach(function(x){ [-1.05, 1.05].forEach(function(z){ cyl(G, M.black, .5, .35, x, .5, z, 1.5708); }); });
  cyl(G, M.orange, .12, .1, 2.9, 2.55, 0); return G;
}
function cone3(x, z){ var G = new T.Group(), m = mat('tex-cone', 0xf2761a); box(G, m, .36, .04, .36, 0, .02, 0); cone(G, m, .14, .5, 0, .29, 0); cyl(G, M.white, .085, .08, 0, .26, 0); G.position.set(x, 0, z); return G; }
function barrier(x, z, ry){ var G = new T.Group(), leg = mat('', 0x33363c); box(G, mat('tex-vest', 0xd7f032, [2, 1]), 1.6, .5, .05, 0, .78, 0); [-.7, .7].forEach(function(q){ box(G, leg, .06, 1.05, .06, q, .52, .12, .22); box(G, leg, .06, 1.05, .06, q, .52, -.12, -.22); }); G.position.set(x, 0, z); G.rotation.y = ry || 0; return G; }
function tree(x, z, s, snow){ var G = new T.Group(); cyl(G, mat('', 0x6b4a2a), .22*s, 1.4*s, 0, .7*s, 0); cone(G, mat('', snow ? 0xdfeaf2 : 0x2f8a3a), 1.3*s, 2.4*s, 0, 2.4*s, 0); cone(G, mat('', snow ? 0xf4f8fb : 0x3a9c46), 1*s, 1.9*s, 0, 3.6*s, 0); G.position.set(x, 0, z); return G; }

// ---------- a job ----------
var LINE = {sand:0xff2a7a, snow:0xff2a7a, concrete:0xff2a7a, grass:0xff2a7a, asphalt:0xff2a7a, gravel:0xff2a7a};
var S = null, running = false, firing = false, keys = {}, stick = null, look = {x:0, y:0}, locked = false, last = 0;
function clearWorld(){ if(splash) splash.visible = false; if(mudS) mudS.visible = false; while(world.children.length) world.remove(world.children[0]); for(var i = 0; i < PN; i++){ pl[i] = 0; pp[i*3 + 1] = -99; } jet.visible = jet2.visible = false; }
var mini = document.createElement('canvas'); mini.width = mini.height = N; var mx = mini.getContext('2d'), mdata = mx.createImageData(N, N);
function start(n){
  audio(); clearWorld(); var L = LEVELS[n], i, j, k;
  S = {n:n, L:L, t:0, P:{x:0, z:0, y:EYE, yaw:0, pitch:-.45, bob:0}, tank:1, wait:0, done:0, mess:0, insN:0, ring:0, doneSum:0, strikes:0, finds:[], pipes:[], got:[], toast:null, warn:0, shake:0, over:false, winT:0, hit:null, dirty:true, mapT:0, spraying:false, sprayT:0};
  S.rad = [.62, .8, .98][lvl('wide')]; S.pow = [.95, 1.3, 1.75][lvl('turbo')]; S.tankMax = [40, 62, 90][lvl('tank')];
  // layers and looks
  setGround(GU.t0, L.surf, 'x'); setGround(GU.t1, L.lay[0][0], 'y'); setGround(GU.t2, (L.lay[1] || L.lay[0])[0], 'z'); setGround(GU.t3, (L.lay[2] || L.lay[1] || L.lay[0])[0], 'w');
  GU.d1.value = L.lay[1] ? L.lay[0][1] : 9; GU.d2.value = L.lay[2] ? L.lay[1][1] : 9;
  var sk = SKY[L.sky]; sky.material.map = skyTex(L.sky); tex('sky-' + L.sky, function(t){ t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(1, 2); t.offset.set(0, -1); sky.material.map = t; sky.material.needsUpdate = true; }); sky.material.needsUpdate = true;
  GU.fogC.value.set(sk[3]); renderer.setClearColor(sk[3], 1);
  // pipes and cables
  L.pipes.forEach(function(p){
    var q = {x1:p[0], z1:p[1], x2:p[2], z2:p[3], d:p[4], kind:p[5], r:p[5] === 'cable' ? .09 : .14, stress:0, safe:0, seen:false};
    var len = Math.hypot(q.x2 - q.x1, q.z2 - q.z1), m = cyl(world, p[5] === 'cable' ? mat('tex-cable', 0xf07a1a, [1, Math.round(len)]) : mat('tex-pipe', 0x3f9a8a, [1, Math.max(1, Math.round(len/2))]), q.r, len, (q.x1 + q.x2)/2, -q.d, (q.z1 + q.z2)/2, 1.5708, 0, 0);
    m.rotation.set(0, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(q.x2 - q.x1, q.z2 - q.z1); m.rotation.x = 1.5708; S.pipes.push(q);
    if(p[5] === 'pipe') for(var s = 1; s < len; s += 2){ var c = cyl(world, mat('', 0x2f7a6c), q.r*1.25, .12, q.x1 + (q.x2 - q.x1)*s/len, -q.d, q.z1 + (q.z2 - q.z1)*s/len); c.rotation.order = 'YXZ'; c.rotation.y = m.rotation.y; c.rotation.x = 1.5708; }
  });
  // the shape: which points are inside, and how deep each may go
  for(j = 0; j < N; j++) for(i = 0; i < N; i++){
    k = j*N + i; var x = POS[k*3], z = POS[k*3 + 2], inside = false;
    for(var p = 0; p < L.polys.length; p++) if(inPoly(L.polys[p], x, z)){ inside = true; break; }
    ins[k] = inside ? 1 : 0; dep[k] = 0; cap[k] = inside ? L.D : OUT; POS[k*3 + 1] = 0; NOR[k*3] = 0; NOR[k*3 + 1] = 1; NOR[k*3 + 2] = 0;
    for(p = 0; p < S.pipes.length; p++){ var q = S.pipes[p]; if(segDist(q, x, z) < .3) cap[k] = Math.min(cap[k], q.d - q.r*.3); }
    tgt[k] = inside ? cap[k] : 0; if(inside) S.insN++;
  }
  for(j = 1; j < N - 1; j++) for(i = 1; i < N - 1; i++){ k = j*N + i; if(ins[k]) continue; if(ins[k - 1] || ins[k + 1] || ins[k - N] || ins[k + N] || ins[k - N - 1] || ins[k - N + 1] || ins[k + N - 1] || ins[k + N + 1]) S.ring++; }
  S.tol = Math.max(.2*S.insN, .5*S.ring);
  ['position', 'normal', 'adep', 'atgt'].forEach(function(a){ geo.attributes[a].needsUpdate = true; });
  // the glowing outline
  var op = [], oi = [], lm = new T.MeshBasicMaterial({color:LINE[L.surf] || 0xffe23a, fog:false, transparent:true, opacity:.95, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}), minx = 9, maxx = -9, minz = 9, maxz = -9;
  L.polys.forEach(function(P){ for(var a = 0; a < P.length; a++){ var A = P[a], B = P[(a + 1) % P.length], dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), nx = -dz/l*.08, nz = dx/l*.08, ex = dx/l*.08, ez = dz/l*.08, b = op.length/3;
    op.push(A[0] - ex + nx, .04, A[1] - ez + nz, A[0] - ex - nx, .04, A[1] - ez - nz, B[0] + ex - nx, .04, B[1] + ez - nz, B[0] + ex + nx, .04, B[1] + ez + nz); oi.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2);
    minx = Math.min(minx, A[0]); maxx = Math.max(maxx, A[0]); minz = Math.min(minz, A[1]); maxz = Math.max(maxz, A[1]); } });
  var og = new T.BufferGeometry(); og.setIndex(oi); og.setAttribute('position', new T.Float32BufferAttribute(op, 3)); S.outline = new T.Mesh(og, lm); world.add(S.outline);
  S.box = {x0:minx, x1:maxx, z0:minz, z1:maxz};
  // cones, truck, hose, trees
  [[minx - 1, minz - 1], [maxx + 1, minz - 1], [minx - 1, maxz + 1], [maxx + 1, maxz + 1]].forEach(function(c){ world.add(cone3(c[0], c[1])); });
  world.add(barrier(minx - 2.2, minz - 1.6, .5)); world.add(barrier(maxx + 2.2, minz - 1.6, -.5));
  var tr = truck(); tr.position.set(-9.5, 0, maxz + 6.5); tr.rotation.y = .5; world.add(tr); S.truck = {x:-9.5, z:maxz + 6.5};
  var curve = new T.CatmullRomCurve3([new T.Vector3(-11, 1.2, maxz + 5.4), new T.Vector3(-10, .12, maxz + 3.6), new T.Vector3(-6.5, .1, maxz + 2.6), new T.Vector3(minx - 1.6, .1, maxz + 1.4), new T.Vector3(minx - .7, .1, (minz + maxz)/2)]);
  world.add(new T.Mesh(new T.TubeGeometry(curve, 28, .11, 7), mat('tex-hose', 0xf2c21a, [26, 1])));
  var seed = n*97 + 13; function r(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
  if(L.surf !== 'asphalt' && L.surf !== 'concrete' && L.surf !== 'sand') for(i = 0; i < 16; i++){ var a = r()*6.283, d = 22 + r()*40; world.add(tree(Math.cos(a)*d, Math.sin(a)*d, .8 + r()*.9, L.sky === 'snow')); }
  else for(i = 0; i < 9; i++){ var a2 = r()*6.283, d2 = 26 + r()*40, hgt = 3 + r()*5, b2 = box(world, mat('', [0xd9c7a8, 0xc9d4dc, 0xe2b48c, 0xb9c4a8][i % 4]), 6 + r()*5, hgt, 6 + r()*5, Math.cos(a2)*d2, hgt/2, Math.sin(a2)*d2); b2.rotation.y = r()*3; }
  // buried things
  L.finds.forEach(function(f){ var m = findModel(f[0]); m.position.set(f[1], -(f[3] + .32), f[2]); m.rotation.y = r()*6.28; m.rotation.z = (r() - .5)*.3; m.scale.setScalar(.9); world.add(m); S.finds.push({id:f[0], x:f[1], z:f[2], d:f[3], m:m, got:false, fly:0}); });
  // Andy starts on the near side, looking at the shape
  S.P.z = maxz + 3.2; S.P.x = (minx + maxx)/2; look.x = look.y = 0; firing = false; stick = null; keys = {};
  for(k = 0; k < N*N; k++) paint(k); S.dirty = true;
  $('back').style.display = 'none'; show(null); running = true;
}
function paint(k){ // one dot of the map
  var o = k*4, d = dep[k], D = mdata.data;
  if(ins[k]){ var f = clamp(d/tgt[k], 0, 1); if(f > .93){ D[o] = 70; D[o + 1] = 200; D[o + 2] = 90; } else { D[o] = 255; D[o + 1] = 190 - 110*f; D[o + 2] = 40; } D[o + 3] = 255; }
  else if(d > .06){ D[o] = 230; D[o + 1] = 50; D[o + 2] = 40; D[o + 3] = 255; }
  else { D[o] = 20; D[o + 1] = 24; D[o + 2] = 20; D[o + 3] = 170; }
}
function normalAt(i, j){ var k = j*N + i, l = dep[k - (i > 0 ? 1 : 0)], r = dep[k + (i < N - 1 ? 1 : 0)], u = dep[k - (j > 0 ? N : 0)], d = dep[k + (j < N - 1 ? N : 0)], nx = r - l, nz = d - u, ny = 2*CELL, m = Math.hypot(nx, ny, nz); NOR[k*3] = nx/m; NOR[k*3 + 1] = ny/m; NOR[k*3 + 2] = nz/m; }
function dig(x, z, dt, power){ // wash the ground away around (x, z); returns how much went
  var r = S.rad, ci = x/CELL + (N - 1)/2, cj = z/CELL + (N - 1)/2, n = Math.ceil(r/CELL), i0 = Math.max(0, Math.floor(ci - n)), i1 = Math.min(N - 1, Math.ceil(ci + n)), j0 = Math.max(0, Math.floor(cj - n)), j1 = Math.min(N - 1, Math.ceil(cj + n)), moved = 0, i, j;
  for(j = j0; j <= j1; j++) for(i = i0; i <= i1; i++){
    var k = j*N + i, d = Math.hypot(POS[k*3] - x, POS[k*3 + 2] - z); if(d >= r) continue;
    var old = dep[k]; if(old >= cap[k]) continue;
    var G = kindAt(old), hard = G.rock ? [3, 1.8, 1.2][lvl('turbo')] : G.hard, f = d < r*.5 ? 1 : (r - d)/(r*.5), nd = Math.min(cap[k], old + power*f/hard*(ins[k] ? 1 : .4)*dt);
    dep[k] = nd; POS[k*3 + 1] = -nd; moved += nd - old;
    if(ins[k]) S.doneSum += (nd - old)/tgt[k]; else S.mess += (nd - old)/S.L.D;
    paint(k);
  }
  if(moved > 0){
    for(j = Math.max(0, j0 - 1); j <= Math.min(N - 1, j1 + 1); j++) for(i = Math.max(0, i0 - 1); i <= Math.min(N - 1, i1 + 1); i++) normalAt(i, j);
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.adep.needsUpdate = true; S.dirty = true;
    S.done = S.doneSum/S.insN;
  }
  return moved;
}
function neat(){ return clamp(1 - S.mess/S.tol, 0, 1); }
var dirV = new T.Vector3(), tmp = new T.Vector3(), tmp2 = new T.Vector3();
function aimRay(){ // where the middle of the screen meets the ground
  var P = S.P, cp = Math.cos(P.pitch); dirV.set(-Math.sin(P.yaw)*cp, Math.sin(P.pitch), -Math.cos(P.yaw)*cp);
  var ox = P.x, oy = P.y, oz = P.z, t, pt = .3;
  for(t = .3; t <= RANGE; t += .12){
    var x = ox + dirV.x*t, y = oy + dirV.y*t, z = oz + dirV.z*t;
    if(y < hAt(x, z)){ var a = pt, b = t; for(var i = 0; i < 5; i++){ var m = (a + b)/2; if(oy + dirV.y*m < hAt(ox + dirV.x*m, oz + dirV.z*m)) b = m; else a = m; } return {x:ox + dirV.x*b, y:oy + dirV.y*b, z:oz + dirV.z*b, t:b, on:Math.abs(ox + dirV.x*b) < HALF && Math.abs(oz + dirV.z*b) < HALF}; }
    pt = t;
  }
  return null;
}
function toast(a, b, id){ S.toast = {a:a, b:b, id:id, t:3.2}; }
function collect(f){
  if(f.got) return; f.got = true; f.fly = 1.4; var F = FIND[f.id], first = found.indexOf(f.id) < 0, pay = first ? F.v : Math.round(F.v*.25);
  if(first){ found.push(f.id); save('andy-finds', found); }
  if(have('fx-sparkle')){ f.sp = fxSprite('fx-sparkle', 1.2); f.sp.visible = true; world.add(f.sp); }
  S.got.push({id:f.id, pay:pay, first:first}); toast((first ? 'NEW FIND! ' : 'Found: ') + F.name, '+' + pay + ' coins', f.id);
  for(var i = 0; i < 26; i++) puff(f.x + rnd(-.3, .3), -f.d + rnd(0, .4), f.z + rnd(-.3, .3), i % 2 ? '#ffe14a' : '#fff6c0', 1.6, 4.5, rnd(.5, 1.1));
  beep(660, .12, 'triangle', .07); setTimeout(function(){ beep(880, .12, 'triangle', .07); }, 110); setTimeout(function(){ beep(1320, .25, 'triangle', .07); }, 220);
}
function strike(q, x, z){
  S.strikes++; q.stress = 0; q.safe = 2; S.shake = .5; var water = q.kind === 'pipe';
  for(var i = 0; i < 50; i++) puff(x + rnd(-.2, .2), -q.d + .1, z + rnd(-.2, .2), water ? (i % 2 ? '#bfe9ff' : '#ffffff') : (i % 2 ? '#ffe14a' : '#ff8a1a'), water ? 1.3 : 2.6, water ? 9 : 5, rnd(.6, 1.3));
  toast(water ? 'You burst the pipe!' : 'You cut the cable!', 'Pipe hit ' + S.strikes + ' of 3', null); beep(180, .5, 'sawtooth', .08, 60);
  if(S.strikes >= 3){ S.over = true; setTimeout(function(){ finish(false); }, 900); }
}
function update(dt){
  if(!S || S.over && !S.winT) { if(S) stepPuffs(dt); return; }
  var P = S.P, L = S.L, i; S.t += dt; GU.time.value = S.t;
  // looking and walking
  P.yaw += look.x; P.pitch = clamp(P.pitch + look.y, -1.45, 1.1); look.x = look.y = 0;
  if(keys.ArrowLeft) P.yaw += 1.9*dt; if(keys.ArrowRight) P.yaw -= 1.9*dt;
  var f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  if(stick){ f -= stick.y; s += stick.x; }
  var l = Math.hypot(f, s); if(l > 1){ f /= l; s /= l; }
  if(l > .05){ var sp = 4.2*dt; P.x += (-Math.sin(P.yaw)*f + Math.cos(P.yaw)*s)*sp; P.z += (-Math.cos(P.yaw)*f - Math.sin(P.yaw)*s)*sp; P.bob += dt*9*Math.min(1, l); }
  P.x = clamp(P.x, -HALF + 1, HALF - 1); P.z = clamp(P.z, -HALF + 1, HALF - 1);
  P.y += (hAt(P.x, P.z) + EYE - P.y)*Math.min(1, dt*9);
  // spraying
  var hit = aimRay(); S.hit = hit; var want = !!((firing || keys.Space) && !S.winT), spraying = want && S.tank > 0 && S.wait <= 0;
  if(want && S.tank <= 0){ S.wait = 1.2; }
  if(S.wait > 0) S.wait -= dt;
  S.spraying = spraying; spraySound(spraying);
  var near = Math.hypot(P.x - S.truck.x, P.z - S.truck.z) < 6;
  if(spraying){
    S.tank = Math.max(0, S.tank - dt/S.tankMax); S.sprayT += dt;
    if(hit && hit.on){
      var G = kindAt(dep[gi(hit.z)*N + gi(hit.x)]), moved = dig(hit.x, hit.z, dt, S.pow);
      var n = moved > 0 ? (G.spray || 1) : 0; for(i = 0; i < 2; i++) puff(hit.x, hit.y + .05, hit.z, i ? '#ffffff' : '#bfe6ff', 1.5, 3.4);
      for(i = 0; i < n; i++) puff(hit.x, hit.y + .05, hit.z, G.s[Math.random()*G.s.length|0], 1.2 + (G.spray || 0)*.6, 2.6 + (G.spray || 0)*.5);
      // pipes and cables: fine to uncover, not fine to keep blasting
      for(i = 0; i < S.pipes.length; i++){ var q = S.pipes[i], k = gi(hit.z)*N + gi(hit.x);
        if(q.safe <= 0 && segDist(q, hit.x, hit.z) < q.r + .3 && dep[k] >= cap[k] - .04 && cap[k] < (ins[k] ? S.L.D : OUT)){ q.stress += dt*1.4; q.seen = true; S.warn = .25; if(q.stress >= 1) strike(q, hit.x, hit.z); } }
    } else if(hit){ for(i = 0; i < 2; i++) puff(hit.x, hit.y + .05, hit.z, '#dff2ff', 1.5, 3); }
  } else S.tank = Math.min(1, S.tank + dt*(near ? .5 : .2)*40/S.tankMax);
  for(i = 0; i < S.pipes.length; i++){ var q2 = S.pipes[i]; q2.stress = Math.max(0, q2.stress - dt*.55); if(q2.safe > 0) q2.safe -= dt; }
  if(S.warn > 0){ S.warn -= dt; if((S.t*8|0) % 2 === 0 && ((S.t - dt)*8|0) % 2 !== 0) beep(880, .06, 'square', .05); }
  if(S.shake > 0) S.shake -= dt;
  // things coming out of the ground
  for(i = 0; i < S.finds.length; i++){ var F = S.finds[i];
    if(!F.got){ var c = gi(F.z)*N + gi(F.x), a = (dep[c] + dep[c - 1] + dep[c + 1] + dep[c - N] + dep[c + N])/5; if(a >= F.d + .12) collect(F); }
    else if(F.fly > 0){ F.fly -= dt; F.m.position.y += dt*1.5; F.m.rotation.y += dt*7; F.m.scale.setScalar(.9 + (1.4 - F.fly)*.5); if(F.sp){ F.sp.position.copy(F.m.position); F.sp.position.y += .25; F.sp.frame((S.t*9|0) % 4); F.sp.scale.setScalar(.8 + (1.4 - F.fly)*.7); if(F.fly <= 0) world.remove(F.sp); } if(F.fly <= 0) world.remove(F.m); }
  }
  if(S.toast){ S.toast.t -= dt; if(S.toast.t <= 0) S.toast = null; }
  stepPuffs(dt);
  // finished?
  if(!S.winT && S.done >= .965){ S.winT = .01; S.finds.forEach(collect); beep(523, .15, 'triangle', .07); setTimeout(function(){ beep(784, .3, 'triangle', .07); }, 150); }
  if(S.winT){ S.winT += dt; if(S.winT > 1.6 && !S.over){ S.over = true; finish(true); } }
}
function finish(won){
  running = false; firing = false; spraySound(false); if(document.exitPointerLock) document.exitPointerLock();
  var n = S.n, L = S.L, nt = Math.round(neat()*100), st = 0, pay = 0, finds = S.got.reduce(function(a, b){ return a + b.pay; }, 0);
  if(won){
    st = nt >= 85 && S.strikes === 0 ? 3 : nt >= 60 && S.strikes <= 1 ? 2 : 1; pay = Math.max(5, Math.round(L.pay*(.4 + .2*st)) - 15*S.strikes);
    coins += pay + finds; save('andy-coins', coins); if(!(stars[n] >= st)){ stars[n] = st; save('andy-stars', stars); }
    if(n + 2 > unlocked && n + 1 < LEVELS.length){ unlocked = n + 2; save('andy-level', unlocked); }
  } else { coins += finds; save('andy-coins', coins); }
  S.result = {won:won, stars:st, neat:nt, pay:pay, finds:finds};
  $('stars').innerHTML = won ? '\u2605'.repeat(st) + '<i>' + '\u2605'.repeat(3 - st) + '</i>' : '';
  $('endT').textContent = won ? (st === 3 ? 'Perfect hole!' : st === 2 ? 'Nice digging!' : 'Hole done!') : 'Too many pipe hits!';
  var names = S.got.map(function(q){ return FIND[q.id].name; });
  $('endP').innerHTML = won ? L.name + ': neat edges ' + nt + '%, pipe hits ' + S.strikes + '.<br>Pay <b>' + pay + '</b> coins' + (finds ? ' + <b>' + finds + '</b> for what you found (' + names.join(', ') + ')' : '') + '.' + (st < 3 ? '<br>For 3 stars keep the water inside the line' + (L.pipes.length ? ' and off the pipes.' : '.') : '')
    : 'Three pipe hits and the job gets shut down. Uncover pipes and cables with short sprays, then move on.' + (finds ? '<br>You still keep <b>' + finds + '</b> coins for what you found.' : '');
  var im = $('endI'), pic = won ? 'Andy-win' : 'Andy-oops'; if(have(pic)){ im.src = 'tex/' + pic + '.webp'; im.hidden = false; } else im.hidden = true;
  var A = $('endA'); if(won && n + 1 < LEVELS.length){ A.textContent = 'Next job \u25B6'; A.onclick = function(){ start(n + 1); }; } else if(won){ A.textContent = 'Dig it again'; A.onclick = function(){ start(n); }; } else { A.textContent = 'Try again'; A.onclick = function(){ start(n); }; }
  show('end');
}

// ---------- menus ----------
function show(id){ ['title', 'end', 'shop', 'book'].forEach(function(n){ $(n).classList.toggle('on', n === id); }); }
function menu(){
  if(document.exitPointerLock) document.exitPointerLock(); spraySound(false); running = false; firing = false; S = null; clearWorld(); renderer.setClearColor(0, 1); renderer.clear(); g.clearRect(0, 0, W, H);
  var boxEl = $('levels'); boxEl.innerHTML = '';
  LEVELS.forEach(function(L, i){ var b = document.createElement('button'), open = i < unlocked, st = stars[i] | 0; b.className = 'lv' + (open ? (st ? ' done' : ' now') : ' lock'); b.innerHTML = (open ? (i + 1) : '\uD83D\uDD12') + '<small>' + (st ? '\u2605'.repeat(st) : '') + '</small>'; b.disabled = !open; b.setAttribute('aria-label', 'Job ' + (i + 1) + ', ' + L.name); b.onclick = function(){ start(i); }; boxEl.appendChild(b); });
  $('coins').textContent = '\uD83E\uDE99 ' + coins; $('back').style.display = ''; show('title');
}
var ICON = {wide:1, turbo:2, tank:3, finder:4};
function shop(){
  $('shopC').textContent = 'You have ' + coins + ' coins. Finish jobs and dig up finds to earn more.'; var Lst = $('shopL'); Lst.innerHTML = '';
  UPG.forEach(function(u){ var lv = lvl(u.id), max = lv >= u.cost.length, row = document.createElement('div'); row.className = 'row';
    row.innerHTML = (u.id === 'finder' && have('icon-finder') ? '<i class="ic" style="background:url(tex/icon-finder.webp) center/contain no-repeat"></i>' : have('icons') ? '<i class="ic" style="background-position:' + ICON[u.id] % 3*50 + '% ' + (ICON[u.id]/3|0)*100 + '%"></i>' : '') + '<span><b>' + u.name + '</b> ' + (u.cost.length > 1 ? '(level ' + lv + ' of ' + u.cost.length + ')' : (lv ? '(owned)' : '')) + '<br>' + u.what + '</span>';
    var b = document.createElement('button'); b.className = 'btn'; b.textContent = max ? 'Got it' : 'Buy: ' + u.cost[lv]; b.disabled = max || coins < u.cost[lv]; b.onclick = function(){ buy(u.id); shop(); }; row.appendChild(b); Lst.appendChild(row); });
  show('shop');
}
function buy(id){ var u = UPG.filter(function(q){ return q.id === id; })[0], lv = lvl(id); if(!u || lv >= u.cost.length || coins < u.cost[lv]) return false; coins -= u.cost[lv]; up[id] = lv + 1; save('andy-coins', coins); save('andy-up', up); beep(880, .15, 'triangle', .06); return true; }
function book(){
  var G = $('grid'); G.innerHTML = ''; if(!THUMB.chest) thumbs();
  FINDS.forEach(function(f){ var c = document.createElement('div'), got = found.indexOf(f.id) >= 0; c.className = 'cell' + (got ? '' : ' no');
    if(got){ if(have(f.sh)){ c.style.backgroundImage = 'url(tex/' + f.sh + '.webp)'; c.style.backgroundSize = '400% 200%'; c.style.backgroundPosition = (f.i % 4)/3*100 + '% ' + (f.i/4|0)*100 + '%'; } else c.style.backgroundImage = 'url(' + THUMB[f.id] + ')'; c.innerHTML = '<em>' + f.name + '</em>'; }
    G.appendChild(c); });
  var bones = FINDS.filter(function(f){ return f.dino; }), nb = bones.filter(function(f){ return found.indexOf(f.id) >= 0; }).length, all = nb === bones.length;
  $('dino').textContent = found.length + ' of ' + FINDS.length + ' found. Dinosaur bones: ' + nb + ' of ' + bones.length + (all ? '. You built the whole skeleton!' : '. Find them all to build the skeleton.');
  var di = $('dinoI'); if(all && have('dino-complete')){ di.src = 'tex/dino-complete.webp'; di.hidden = false; } else di.hidden = true;
  show('book');
}
$('endB').onclick = menu; $('shopB').onclick = shop; $('bookB').onclick = book; $('shopX').onclick = menu; $('bookX').onclick = menu;
if(have('Andy-hero')){ $('hero').src = 'tex/Andy-hero.webp'; $('hero').hidden = false; $('title').classList.add('hero'); }
if(have('Andy-portrait')){ $('shopI').src = 'tex/Andy-portrait.webp'; $('shopI').hidden = false; }
if(have('book')) $('book').classList.add('pic');
if(have('Andy-logo')) $('logo').innerHTML = '<img src="tex/Andy-logo.webp" alt="Andy: Hydro Dig">';

// ---------- controls ----------
var FIRE = {x:852, y:446, r:66}, MENU = {x:14, y:84, w:92, h:34}, ptr = {};
function pos(e){ var r = hud.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
hud.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault(); var p = pos(e);
  if(p.x >= MENU.x && p.x <= MENU.x + MENU.w && p.y >= MENU.y && p.y <= MENU.y + MENU.h){ menu(); return; }
  if(e.pointerType === 'mouse'){ if(hud.requestPointerLock && !locked){ try{ var q = hud.requestPointerLock(); if(q && q.catch) q.catch(function(){}); }catch(err){} } firing = true; ptr[e.pointerId] = {k:'mouse', x:p.x, y:p.y}; return; }
  var k = 'look';
  if(Math.hypot(p.x - FIRE.x, p.y - FIRE.y) < FIRE.r + 16){ k = 'fire'; firing = true; }
  else if(p.x < 400 && !stick){ k = 'stick'; stick = {ox:p.x, oy:p.y, x:0, y:0}; }
  ptr[e.pointerId] = {k:k, x:p.x, y:p.y};
});
hud.addEventListener('pointermove', function(e){
  var t = ptr[e.pointerId]; if(!t || !S) return; var p = pos(e);
  if(t.k === 'stick' && stick){ var dx = (p.x - stick.ox)/60, dy = (p.y - stick.oy)/60, l = Math.hypot(dx, dy); if(l > 1){ dx /= l; dy /= l; } stick.x = dx; stick.y = dy; }
  else if(t.k !== 'mouse' || !locked){ var k = t.k === 'mouse' ? .004 : t.k === 'fire' ? .0045 : .007; look.x -= (p.x - t.x)*k; look.y -= (p.y - t.y)*k*.8; }
  t.x = p.x; t.y = p.y;
});
function upPtr(e){ var t = ptr[e.pointerId]; if(!t) return; delete ptr[e.pointerId]; if(t.k === 'stick') stick = null; if(t.k === 'fire' || t.k === 'mouse') firing = false; }
hud.addEventListener('pointerup', upPtr); hud.addEventListener('pointercancel', upPtr);
var skipMove = false;
document.addEventListener('pointerlockchange', function(){ locked = document.pointerLockElement === hud; skipMove = locked; if(!locked) firing = false; });
document.addEventListener('mousemove', function(e){ if(skipMove){ skipMove = false; return; } if(locked && S && running && Math.abs(e.movementX) < 300 && Math.abs(e.movementY) < 300){ look.x -= e.movementX*.0024; look.y -= e.movementY*.0022; } });
hud.addEventListener('contextmenu', function(e){ e.preventDefault(); });
document.addEventListener('keydown', function(e){ if(!S || !running) return; keys[e.code] = true; if(e.code === 'KeyM'){ menu(); return; } if(e.code === 'Space' || e.code.indexOf('Arrow') === 0) e.preventDefault(); });
document.addEventListener('keyup', function(e){ keys[e.code] = false; });
window.addEventListener('blur', function(){ keys = {}; firing = false; });

// ---------- the screen ----------
function text(s, x, y, size, col, align, noline){ g.font = 'bold ' + size + 'px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = align || 'center'; g.textBaseline = 'middle'; if(!noline){ g.lineWidth = Math.max(3, size/5); g.strokeStyle = 'rgba(10,10,10,.85)'; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function bar(x, y, w, h, f, col, label){ g.fillStyle = 'rgba(0,0,0,.6)'; rr(x - 3, y - 3, w + 6, h + 6, 9); g.fill(); g.fillStyle = '#3a3a3a'; rr(x, y, w, h, 6); g.fill(); if(f > .005){ g.fillStyle = col; rr(x, y, Math.max(12, w*clamp(f, 0, 1)), h, 6); g.fill(); } text(label, x + w/2, y + h/2 + 1, h*.72, '#fff'); }
var SHAPEI = {'square':0, 'big square':0, 'trench':1, 'L shape':2, 'circle':3, 'star':4, 'T shape':5, 'dinosaur footprint':6, 'heart':7};
function sheet(n, cols, rows, i, x, y, s){ var im = IMG[n]; if(!im) return; var cw = im.width/cols, ch = im.height/rows; g.drawImage(im, (i % cols)*cw, (i/cols|0)*ch, cw, ch, x - s/2, y - s/2, s, s); }
function drawHud(){
  g.clearRect(0, 0, W, H); if(!S) return; var L = S.L, P = S.P, i;
  // job name, and what to dig
  g.fillStyle = 'rgba(0,0,0,.5)'; rr(8, 8, 300, 66, 12); g.fill();
  text('Job ' + (S.n + 1) + ': ' + L.name, 18, 28, 21, '#ffd21f', 'left'); text('Dig the ' + L.what + ' ' + L.D.toFixed(1) + ' m deep', 18, 55, 17, '#fff', 'left');
  g.fillStyle = 'rgba(0,0,0,.55)'; rr(MENU.x, MENU.y, MENU.w, MENU.h, 10); g.fill(); text(touch ? '\u2630 Menu' : 'M: Menu', MENU.x + MENU.w/2, MENU.y + MENU.h/2 + 1, 16, '#fff');
  var SH2 = {'plus sign':0, 'giant U':1};
  if(SH2[L.what] != null && IMG['shapes-2']){ g.fillStyle = 'rgba(0,0,0,.5)'; rr(MENU.x + MENU.w + 8, MENU.y - 4, 50, 50, 10); g.fill(); sheet('shapes-2', 2, 1, SH2[L.what], MENU.x + MENU.w + 33, MENU.y + 21, 42); }
  else if(SHAPEI[L.what] != null && IMG.shapes){ g.fillStyle = 'rgba(0,0,0,.5)'; rr(MENU.x + MENU.w + 8, MENU.y - 4, 50, 50, 10); g.fill(); sheet('shapes', 4, 2, SHAPEI[L.what], MENU.x + MENU.w + 33, MENU.y + 21, 42); }
  // progress
  bar(330, 12, 300, 32, S.done/.965, '#3fb950', 'DUG ' + Math.min(100, Math.round(S.done/.965*100)) + '%');
  var nt = neat(); bar(380, 54, 200, 22, nt, nt >= .85 ? '#3d9be0' : nt >= .6 ? '#e0a020' : '#e0503a', 'NEAT ' + Math.round(nt*100) + '%');
  // map
  var MS = 138, MX = W - MS - 12, MY = 12; if(S.dirty && S.t - S.mapT > .12){ mx.putImageData(mdata, 0, 0); S.dirty = false; S.mapT = S.t; }
  var b = S.box, cxm = (b.x0 + b.x1)/2, czm = (b.z0 + b.z1)/2, span = Math.max(b.x1 - b.x0, b.z1 - b.z0) + 3.2, sc = MS/span;
  g.fillStyle = 'rgba(0,0,0,.6)'; rr(MX - 4, MY - 4, MS + 8, MS + 8, 10); g.fill(); g.save(); g.beginPath(); g.rect(MX, MY, MS, MS); g.clip(); g.imageSmoothingEnabled = false;
  var ox = MX + MS/2 - cxm*sc, oz = MY + MS/2 - czm*sc; g.drawImage(mini, ox - (HALF + CELL/2)*sc, oz - (HALF + CELL/2)*sc, N*CELL*sc, N*CELL*sc);
  g.lineWidth = 2; g.strokeStyle = LINE[L.surf] ? '#ff2a7a' : '#ffe23a'; L.polys.forEach(function(Pg){ g.beginPath(); Pg.forEach(function(p, j){ if(j) g.lineTo(ox + p[0]*sc, oz + p[1]*sc); else g.moveTo(ox + p[0]*sc, oz + p[1]*sc); }); g.closePath(); g.stroke(); });
  S.pipes.forEach(function(q){ if(!q.seen && !lvl('finder')) return; g.strokeStyle = q.kind === 'cable' ? '#ff8a1a' : '#39c9d8'; g.lineWidth = 4; g.beginPath(); g.moveTo(ox + q.x1*sc, oz + q.z1*sc); g.lineTo(ox + q.x2*sc, oz + q.z2*sc); g.stroke(); });
  g.translate(clamp(ox + P.x*sc, MX + 6, MX + MS - 6), clamp(oz + P.z*sc, MY + 6, MY + MS - 6)); g.rotate(-P.yaw); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 7); g.lineTo(0, 3); g.lineTo(-6, 7); g.closePath(); g.fill(); g.stroke(); g.restore();
  text('Finds ' + S.got.length + '/' + L.finds.length, MX + MS/2 + (IMG.icons ? 12 : 0), MY + MS + 18, 17, '#ffe9a8'); sheet('icons', 3, 2, 5, MX + MS/2 - 44, MY + MS + 16, 26);
  if(L.pipes.length) text('Pipe hits ' + S.strikes + '/3', MX + MS/2, MY + MS + 40, 17, S.strikes ? '#ff8a6a' : '#fff');
  // crosshair, and how deep it is where you are aiming
  var cx = W/2, cy = H/2; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 2, 0, 7); g.fill();
  if(S.hit && S.hit.on && !S.winT){ var k = gi(S.hit.z)*N + gi(S.hit.x); if(ins[k]) text(dep[k] >= tgt[k] - .03 ? 'deep enough \u2713' : dep[k].toFixed(1) + ' of ' + tgt[k].toFixed(1) + ' m', cx, cy + 34, 16, dep[k] >= tgt[k] - .03 ? '#7dff9a' : '#fff'); else if(dep[k] > .06) text('outside the line!', cx, cy + 34, 16, '#ff8a6a'); }
  else if(!S.hit && S.spraying) text('too far', cx, cy + 34, 16, '#fff');
  var st = 0; S.pipes.forEach(function(q){ st = Math.max(st, q.stress); });
  if(st > .02){ g.lineWidth = 6; g.strokeStyle = st > .6 ? '#ff3a2a' : '#ffb020'; g.beginPath(); g.arc(cx, cy, 24, -1.5708, -1.5708 + 6.2832*Math.min(1, st)); g.stroke(); }
  if(S.warn > 0 && (S.t*6|0) % 2 === 0) text('CAREFUL! ' + (S.pipes.some(function(q){ return q.kind === 'cable' && q.stress > .02; }) ? 'CABLE' : 'PIPE'), cx, 150, 34, '#ff5a3a');
  // water tank
  var low = S.tank < .2; bar(W/2 - 130, H - 40, 260, 26, S.tank, low ? '#e0503a' : '#3d9be0', S.tank <= 0 || S.wait > 0 ? 'REFILLING...' : 'WATER'); sheet('icons', 3, 2, 0, W/2 - 148, H - 28, 42);
  // Andy's face shows how it is going
  sheet('Andy-faces', 2, 2, S.shake > 0 || (S.over && !S.winT) ? 3 : S.warn > 0 ? 2 : (S.toast && S.toast.id) || S.winT ? 1 : 0, W/2 - 212, H - 44, 80);
  // the find pop-up
  if(S.toast){ var tt = S.toast, a = Math.min(1, tt.t*3, (3.2 - tt.t)*5), w = 430; g.globalAlpha = a; g.fillStyle = 'rgba(20,16,8,.85)'; rr(W/2 - w/2, 196, w, 78, 14); g.fill(); g.strokeStyle = '#ffd21f'; g.lineWidth = 3; g.stroke();
    if(tt.id){ g.fillStyle = '#f3e6c4'; rr(W/2 - w/2 + 9, 205, 60, 60, 8); g.fill(); drawFind(tt.id, W/2 - w/2 + 39, 235, 56); }
    if(tt.id){ sheet('fx-sparkle', 2, 2, (S.t*6|0) % 4, W/2 - w/2 + 6, 200, 56); sheet('fx-sparkle', 2, 2, (S.t*6 + 2|0) % 4, W/2 + w/2 - 8, 268, 46); }
    text(tt.a, W/2 + (tt.id ? 32 : 0), 222, 22, '#ffd21f'); text(tt.b, W/2 + (tt.id ? 32 : 0), 252, 19, '#fff'); g.globalAlpha = 1; }
  if(S.winT) text('HOLE DONE!', W/2, 120, 54, '#ffd21f');
  // touch controls
  if(touch){
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.4)'; var bx = stick ? stick.ox : 130, by = stick ? stick.oy : 430; g.beginPath(); g.arc(bx, by, 60, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(bx + (stick ? stick.x*60 : 0), by + (stick ? stick.y*60 : 0), 26, 0, 7); g.fill();
    g.fillStyle = firing ? 'rgba(61,155,224,.85)' : 'rgba(61,155,224,.55)'; g.beginPath(); g.arc(FIRE.x, FIRE.y, FIRE.r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); text('SPRAY', FIRE.x, FIRE.y, 24, '#fff');
  } else if(S.t < 7 && !locked) text('Click to start. W A S D to walk, mouse to aim, hold the button to spray', W/2, H - 98, 18, '#fff');
}
function render(){
  var P = S.P, sh = S.shake > 0 ? S.shake*.08 : 0;
  cam.position.set(P.x + rnd(-sh, sh), P.y + Math.sin(P.bob)*.04 + rnd(-sh, sh), P.z); cam.rotation.set(P.pitch, P.yaw, 0); cam.updateMatrixWorld();
  sky.position.set(P.x, 0, P.z);
  wand.position.set(.26 + (S.spraying ? rnd(-.004, .004) : 0), -.26 + Math.abs(Math.sin(P.bob*.5))*.012 + (S.spraying ? rnd(-.004, .004) : 0), -.42 + (S.spraying ? .02 : 0));
  S.outline.material.opacity = .75 + .25*Math.sin(S.t*4);
  jet.visible = jet2.visible = !!S.spraying;
  if(S.spraying){
    wand.updateMatrixWorld(); tmp.set(0, 0, -1.03).applyMatrix4(wand.matrixWorld).applyMatrix4(cam.matrixWorld);
    if(S.hit) tmp2.set(S.hit.x, S.hit.y, S.hit.z); else tmp2.copy(dirV).multiplyScalar(RANGE).add(cam.position);
    var len = tmp.distanceTo(tmp2); jet.position.copy(tmp).lerp(tmp2, .5); jet.lookAt(tmp2); jet.scale.set(rnd(.9, 1.15), rnd(.9, 1.15), len);
    jet2.position.copy(jet.position); jet2.quaternion.copy(jet.quaternion); jet2.scale.set(.4, .4, len);
  }
  // splash where the water lands, and mud flying out of soft ground
  if(splash){ splash.visible = !!(S.spraying && S.hit); if(splash.visible){ splash.position.set(S.hit.x, S.hit.y + .32, S.hit.z); splash.frame(3); splash.material.rotation = rnd(0, 6.28); splash.scale.setScalar(rnd(.9, 1.3)); } }
  if(mudS){ var gk = S.spraying && S.hit && S.hit.on ? kindAt(dep[gi(S.hit.z)*N + gi(S.hit.x)]).name : ''; mudS.visible = gk === 'topsoil' || gk === 'clay' || gk === 'mud';
    if(mudS.visible){ mudS.position.set(S.hit.x, S.hit.y + .42, S.hit.z); mudS.frame((S.t*11|0) % 3); mudS.scale.setScalar(rnd(.9, 1.15)); } }
  renderer.clear(); renderer.render(scene, cam); renderer.clearDepth(); renderer.render(vscene, vcam);
}
function loop(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts; resize();
  if(S){ if(running) update(dt); if(S){ render(); drawHud(); } }
  requestAnimationFrame(loop);
}
// for testing
window.__andy = {start:start, menu:menu, state:function(){ return S; }, step:function(dt){ update(dt); }, levels:LEVELS.length, look:function(x, y){ look.x += x; look.y += y; },
  aim:function(x, z){ var P = S.P, y = hAt(x, z) - .06; P.yaw = Math.atan2(-(x - P.x), -(z - P.z)); P.pitch = Math.atan2(y - P.y, Math.hypot(x - P.x, z - P.z)); },
  spray:function(v){ firing = !!v; }, key:function(k, v){ keys[k] = v; }, buy:buy, shop:shop, book:book,
  grid:{N:N, CELL:CELL, dep:dep, tgt:tgt, cap:cap, ins:ins, POS:POS}, save:function(){ return {unlocked:unlocked, stars:stars, coins:coins, up:up, found:found}; }, coins:function(v){ coins = v; save('andy-coins', coins); }};
resize(); thumbs(); menu(); requestAnimationFrame(loop);
})();
