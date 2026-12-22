// DOM: DEATH TO UNICORNS. A 3D first person shooter. Models are built here from simple shapes;
// the pictures wrapped onto them come from tex/ (see HAVE). Anything missing falls back to a plain colour.
(function(){
'use strict';
var T = THREE, W = 960, H = 560, CS = 4, WH = 5;
var cv = document.getElementById('c'), hud = document.getElementById('hud'), g = hud.getContext('2d');
var HAVE = (window.DOM_TEX || '').split(' ');
function have(n){ return HAVE.indexOf(n) >= 0; }
var touch = matchMedia('(pointer:coarse)').matches;

// ---------- renderer ----------
var renderer = new T.WebGLRenderer({canvas:cv, antialias:false, powerPreference:'high-performance'});
renderer.autoClear = false;
var scene = new T.Scene(), cam = new T.PerspectiveCamera(72, W/H, .1, 400); cam.rotation.order = 'YXZ';
var vscene = new T.Scene(), vcam = new T.PerspectiveCamera(55, W/H, .05, 20);
scene.add(new T.HemisphereLight(0xffffff, 0xb0a0c0, 2.1)); var sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(.5, 1, .3); scene.add(sun);
vscene.add(new T.HemisphereLight(0xffffff, 0x777788, 1.7)); var vsun = new T.DirectionalLight(0xffffff, 1.2); vsun.position.set(-.4, 1, .6); vscene.add(vsun);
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
function mat(n, color, rx, ry){
  var key = n + '|' + color + '|' + (rx || 1) + '|' + (ry || 1); if(MATS[key]) return MATS[key];
  var m = MATS[key] = new T.MeshLambertMaterial({color:color});
  if(n) tex(n, function(t){ if(rx){ t = t.clone(); t.repeat.set(rx, ry || rx); t.needsUpdate = true; } m.map = t; m.color.set(0xffffff); m.needsUpdate = true; });
  return m;
}
function faceMat(n, cols, i){
  var key = 'face|' + n + '|' + i; if(MATS[key]) return MATS[key];
  var m = MATS[key] = new T.MeshBasicMaterial({transparent:true, alphaTest:.35, visible:false});
  tex(n, function(t){ if(cols){ t = t.clone(); t.repeat.set(1/cols, 1/cols); t.offset.set((i % cols)/cols, 1 - ((i/cols|0) + 1)/cols); t.needsUpdate = true; } m.map = t; m.visible = true; m.needsUpdate = true; });
  return m;
}
function sheetTex(n, cols, i, cb){ tex(n, function(t){ t = t.clone(); t.repeat.set(1/cols, 1/cols); t.offset.set((i % cols)/cols, 1 - ((i/cols|0) + 1)/cols); t.needsUpdate = true; cb(t); }); }
var IMG = {};
['dom-faces','icons','crosshair','story-intro','story-end','icon-sniper','tex-scope'].forEach(function(n){ if(!have(n)) return; var i = new Image(); i.onload = function(){ IMG[n] = i; }; i.src = 'tex/' + n + '.webp'; });
var dot = (function(){ var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .04; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function rnd(a, b){ return a + Math.random()*(b - a); }
function pick(a){ return a[Math.random()*a.length|0]; }

// ---------- the game's data ----------
var WEAPONS = [
  {id:'pistol',  name:'Hand gun',        rate:.26, dmg:20, ammo:-1},
  {id:'mg',      name:'Machine gun',     rate:.085, dmg:12, ammo:160, max:400, give:60, spread:.025},
  {id:'grenade', name:'Grenades',        rate:.8,  dmg:150, ammo:6,  max:15,  give:3},
  {id:'flame',   name:'Flamethrower',    rate:.05, dmg:8,  ammo:150, max:300, give:60},
  {id:'rocket',  name:'Rocket launcher', rate:.9,  dmg:230, ammo:5,  max:20,  give:3},
  {id:'sniper',  name:'Sniper rifle',    rate:1.1, dmg:260, ammo:12, max:30,  give:5}
];
// ang = which square of the angry faces sheet; shot = what it throws; fly = floats this high
var TYPES = {
  bunny:{hp:30, sp:5.2, dmg:6, r:.55, col:0xffffff, ang:0},
  kitten:{hp:40, sp:6.4, dmg:7, r:.55, col:0xf2a04a, ang:1},
  chick:{hp:14, sp:7.4, dmg:4, r:.38, col:0xffe14a, ang:2},
  puppy:{hp:55, sp:6, dmg:8, r:.6, col:0xc98a3c, ang:3},
  teddy:{hp:110, sp:3.6, dmg:12, r:.8, col:0x8a5a2b, ang:4, shot:0},
  lamb:{hp:70, sp:5, dmg:9, r:.65, col:0xffffff, ang:5},
  cloud:{hp:35, sp:4, dmg:0, r:.7, col:0xeaf6ff, fly:2.3, shot:1},
  penguin:{hp:50, sp:8, dmg:7, r:.5, col:0x9aa3ad, ang:6},
  poodle:{hp:60, sp:5, dmg:7, r:.6, col:0xff7ac8, ang:7, shot:2},
  unicorn:{hp:95, sp:7, dmg:11, r:.7, col:0xffffff, ang:8, shot:1, quad:1},
  fluffington:{hp:1100, sp:4.2, dmg:12, r:.55, scale:3.6, col:0xdddddd, boss:1, shot:2, look:'kitten', spawn:'kitten', name:'Sir Fluffington'},
  megateddy:{hp:1700, sp:3.4, dmg:14, r:.8, scale:3.2, col:0x5a3a7a, boss:1, shot:0, look:'teddy', spawn:'teddy', name:'Mega Teddy'},
  king:{hp:2800, sp:5.4, dmg:14, r:.7, scale:3, col:0xffffff, boss:1, shot:1, quad:1, spawn:'unicorn', name:'The Unicorn King'}
};
var LEVELS = [
  {name:'Marshmallow Meadow', ground:'meadow',  wall:'wall-hedge',   sky:'day',    fog:0xbfe3ff, rooms:4, mobs:{bunny:13}},
  {name:'Bunny Burrow Hills', ground:'hills',   wall:'wall-hedge',   sky:'day',    fog:0xbfe3ff, rooms:5, mobs:{bunny:12, chick:10}, gun:1},
  {name:'Kitten Village',     ground:'village', wall:'wall-cottage', sky:'day',    fog:0xbfe3ff, rooms:5, mobs:{kitten:14, chick:6}, boss:'fluffington', gun:2},
  {name:'Candy Forest',       ground:'candy',   wall:'wall-candy',   sky:'candy',  fog:0xffc9a8, rooms:6, mobs:{puppy:14, chick:12}, gun:3},
  {name:'Teddy Toy Factory',  ground:'factory', wall:'wall-factory', sky:'candy',  fog:0xffc9a8, rooms:6, mobs:{teddy:13, puppy:8}, gun:4},
  {name:'Cotton Cloud Sky',   ground:'cloud',   wall:'fur-cloud',    sky:'high',   fog:0xd8ecff, rooms:6, mobs:{lamb:13, cloud:10}, boss:'megateddy', gun:5},
  {name:'Bubblegum Swamp',    ground:'swamp',   wall:'wall-candy',   sky:'candy',  fog:0xffb8d8, rooms:7, mobs:{penguin:15, poodle:11}},
  {name:'Glitter Caves',      ground:'cave',    wall:'wall-cave',    sky:'cave',   fog:0x3a2458, rooms:7, mobs:{bunny:6, kitten:6, puppy:6, teddy:5, penguin:5, poodle:5, cloud:4}},
  {name:'Rainbow Bridge',     ground:'bridge',  wall:'tex-rainbow',  sky:'high',   fog:0xd8ecff, rooms:7, mobs:{unicorn:16, cloud:9}},
  {name:'Unicorn Castle',     ground:'castle',  wall:'wall-castle',  sky:'castle', fog:0x8a5aa8, rooms:6, mobs:{unicorn:11, poodle:7}, boss:'king'}
];
var CALLS = ['POP!', 'FLUFF EXPLOSION!', 'STUFFING EVERYWHERE!', 'SO NOT CUTE!', 'GLITTER BOMB!', 'NO MORE CUDDLES!'];
var unlocked = 1; try{ unlocked = Math.max(1, Math.min(LEVELS.length, +localStorage.getItem('dom-level') || 1)); }catch(e){}

// ---------- shapes ----------
var SPH = new T.SphereGeometry(1, 14, 10), CONE = new T.ConeGeometry(1, 1, 10), CYL = new T.CylinderGeometry(1, 1, 1, 12), BOX = new T.BoxGeometry(1, 1, 1);
var FACE = new T.SphereGeometry(1.03, 12, 10, Math.PI/2 - .95, 1.9, Math.PI/2 - .9, 1.8);
function part(p, geo, m, x, y, z, sx, sy, sz){ var o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); p.add(o); return o; }
var UP = new T.Vector3(0, 1, 0);
function limb(p, m, a, b, r){ var A = new T.Vector3(a[0], a[1], a[2]), B = new T.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), o = new T.Mesh(CYL, m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, d.clone().normalize()); o.scale.set(r, d.length(), r); p.add(o); return o; }
function basic(c){ var k = 'b' + c; return MATS[k] || (MATS[k] = new T.MeshLambertMaterial({color:c})); }

// A creature, facing +z, feet at y = 0. Returns {g, face, calm, angry, legs}
function creature(type){
  var Tp = TYPES[type], look = Tp.look || type, R = Tp.r, G = new T.Group(), fur = mat('fur-' + type, Tp.col), o = {g:G, legs:[]}, hy, hr, hz = 0;
  var calm = faceMat('face-' + type), angry = type === 'king' ? faceMat('face-king-angry') : Tp.ang !== undefined && have('faces-angry') ? faceMat('faces-angry', 3, Tp.ang) : calm;
  if(Tp.quad){
    var gold = mat(type === 'king' ? 'tex-gold' : 'tex-rainbow', type === 'king' ? 0xffd040 : 0xff9ad5), mane = mat('tex-rainbow', 0xff7ac8);
    part(G, SPH, fur, 0, R*1.75, 0, R*.8, R*.8, R*1.35);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function(s){ var l = new T.Group(); l.position.set(s[0]*R*.45, R*1.3, s[1]*R*.85); part(l, CYL, fur, 0, -R*.6, 0, R*.2, R*1.2, R*.2); part(l, SPH, gold, 0, -R*1.2, 0, R*.24, R*.16, R*.24); G.add(l); o.legs.push(l); });
    limb(G, fur, [0, R*2, R*1], [0, R*3, R*1.5], R*.36);
    hy = R*3.2; hr = R*.62; hz = R*1.7;
    part(G, SPH, fur, 0, hy, hz, hr, hr, hr*1.1);
    part(G, CONE, gold, 0, hy + hr*1.55, hz + hr*.3, hr*.2, hr*1.5, hr*.2).rotation.x = .35;
    part(G, CONE, fur, -hr*.6, hy + hr*.95, hz - hr*.1, hr*.22, hr*.5, hr*.22); part(G, CONE, fur, hr*.6, hy + hr*.95, hz - hr*.1, hr*.22, hr*.5, hr*.22);
    for(var i = 0; i < 4; i++) part(G, SPH, mane, 0, R*(3.3 - i*.4), R*(1.25 - i*.2), R*.3, R*.36, R*.3);
    limb(G, mane, [0, R*2, -R*1.2], [0, R*1.1, -R*2], R*.2);
    if(type === 'king'){ part(G, CYL, gold, 0, hy + hr*.95, hz - hr*.25, hr*.55, hr*.45, hr*.55); var cape = mat('tex-cape', 0x7a2aa8); part(G, SPH, cape, 0, R*2.05, -R*.25, R*.95, R*.75, R*1.2); }
  } else if(look === 'cloud'){
    hy = Tp.fly; hr = R; part(G, SPH, fur, 0, hy, 0, R);
    [[-.8, -.1, -.1, .7], [.8, -.1, -.1, .7], [-.4, .5, -.2, .6], [.4, .5, -.2, .6], [0, -.45, -.2, .7]].forEach(function(c){ part(G, SPH, fur, c[0]*R, hy + c[1]*R, c[2]*R, c[3]*R); });
  } else {
    var dark = basic(look === 'puppy' ? 0x7a4a1c : look === 'penguin' ? 0x5a646e : look === 'kitten' && type === 'kitten' ? 0xd98028 : Tp.col), white = basic(0xffffff), orange = basic(0xff9a1c);
    part(G, SPH, fur, 0, R*1.05, 0, R, R*1.08, R*.9);
    hy = R*2.4; hr = R*.82;
    part(G, SPH, look === 'lamb' ? basic(0xf3e3c8) : fur, 0, hy, 0, hr);
    part(G, SPH, fur, -R*.5, R*.2, R*.15, R*.34, R*.22, R*.45); part(G, SPH, fur, R*.5, R*.2, R*.15, R*.34, R*.22, R*.45);
    o.legs.push(part(G, SPH, fur, -R*.95, R*1.25, R*.1, R*.3, R*.42, R*.3), part(G, SPH, fur, R*.95, R*1.25, R*.1, R*.3, R*.42, R*.3));
    if(look === 'bunny'){ [-1, 1].forEach(function(s){ part(G, SPH, fur, s*hr*.42, hy + hr*1.5, 0, hr*.22, hr*.85, hr*.16).rotation.z = -s*.18; }); part(G, SPH, fur, 0, R*.8, -R*.9, R*.28); }
    if(look === 'kitten'){ [-1, 1].forEach(function(s){ part(G, CONE, fur, s*hr*.6, hy + hr*.95, 0, hr*.36, hr*.6, hr*.3); }); limb(G, fur, [0, R*.6, -R*.8], [0, R*1.9, -R*1.5], R*.14); }
    if(look === 'puppy'){ [-1, 1].forEach(function(s){ part(G, SPH, dark, s*hr*.95, hy + hr*.15, 0, hr*.26, hr*.6, hr*.36); }); limb(G, fur, [0, R*.7, -R*.8], [0, R*1.5, -R*1.3], R*.12); }
    if(look === 'teddy'){ [-1, 1].forEach(function(s){ part(G, SPH, fur, s*hr*.75, hy + hr*.8, 0, hr*.36, hr*.36, hr*.22); }); part(G, SPH, basic(type === 'megateddy' ? 0x8a6ab0 : 0xd9b27c), 0, R*1, R*.5, R*.6, R*.7, R*.5); }
    if(look === 'penguin'){ part(G, SPH, white, 0, R*1, R*.42, R*.72, R*.85, R*.6); part(G, CONE, orange, 0, hy - hr*.1, hr*1.05, hr*.18, hr*.4, hr*.18).rotation.x = 1.57; }
    if(look === 'chick'){ part(G, CONE, orange, 0, hy - hr*.12, hr*1.05, hr*.2, hr*.42, hr*.2).rotation.x = 1.57; part(G, CONE, fur, 0, hy + hr*1.1, 0, hr*.2, hr*.5, hr*.2); }
    if(look === 'poodle'){ part(G, SPH, fur, 0, hy + hr*1, 0, hr*.6); [-1, 1].forEach(function(s){ part(G, SPH, fur, s*hr*1.05, hy - hr*.2, 0, hr*.42); }); part(G, SPH, fur, 0, R*1.6, -R*1.1, R*.32); }
    if(look === 'lamb'){ part(G, SPH, fur, 0, hy + hr*.7, -hr*.15, hr*.75, hr*.55, hr*.75); [-1, 1].forEach(function(s){ part(G, SPH, basic(0xf3e3c8), s*hr*1, hy + hr*.1, 0, hr*.34, hr*.2, hr*.2); }); }
  }
  o.face = part(G, FACE, calm, 0, hy, hz, hr, hr, Tp.quad ? hr*1.1 : hr); o.calm = calm; o.angry = angry;
  if(Tp.scale) G.scale.setScalar(Tp.scale);
  return o;
}

// ---------- Dom's arms and weapons (drawn over everything else) ----------
var VW = [], MUZ = [[.3, -.22, -1.25], [.28, -.26, -1.6], [.3, -.2, -1.1], [.28, -.3, -1.55], [.34, -.2, -1.6]], flash = null;
(function(){
  var skin = mat('dom-arm-skin', 0xf2a986), glove = mat('dom-glove', 0x222222), metal = mat('tex-gunmetal', 0x4a4f58), grip = mat('tex-gungrip', 0x1c1c1c), camo = mat('dom-camo', 0x4a6a2c);
  function arm(G, from, to, big){ limb(G, skin, from, to, big || .11); part(G, SPH, glove, to[0], to[1], to[2], .115); var m = [from[0] + (from[0] - to[0])*.25, from[1] + (from[1] - to[1])*.25, from[2] + (from[2] - to[2])*.25]; limb(G, camo, m, [from[0] + (to[0] - from[0])*.12, from[1] + (to[1] - from[1])*.12, from[2] + (to[2] - from[2])*.12], (big || .11)*1.25); }
  function zc(G, m, x, y, z, r, len){ var o = part(G, CYL, m, x, y, z, r, len, r); o.rotation.x = 1.5708; return o; }
  var G;
  G = new T.Group(); G.position.set(.3, -.3, -.9);                                             // hand gun
  part(G, BOX, metal, 0, .07, -.1, .09, .11, .44); part(G, BOX, grip, 0, -.07, .08, .08, .2, .11).rotation.x = .25; arm(G, [.22, -.55, .8], [0, -.1, .1]); VW.push(G);
  G = new T.Group(); G.position.set(.28, -.33, -.85);                                          // machine gun
  part(G, BOX, metal, 0, .06, -.15, .11, .15, .72); zc(G, metal, 0, .08, -.72, .03, .5); part(G, BOX, grip, 0, -.12, -.2, .07, .24, .11).rotation.x = -.2; part(G, BOX, grip, 0, 0, .32, .09, .13, .3); part(G, BOX, grip, 0, -.08, .08, .07, .16, .09);
  arm(G, [.25, -.55, .8], [0, -.1, .1]); arm(G, [-.8, -.6, .5], [-.02, -.06, -.45]); VW.push(G);
  G = new T.Group(); G.position.set(.3, -.36, -.8);                                            // grenade
  var gr = mat('tex-grenade', 0x3f6a2a); arm(G, [.25, -.6, .8], [0, 0, 0], .12); part(G, SPH, gr, 0, .17, -.02, .13, .15, .13); part(G, CYL, metal, 0, .33, -.02, .045, .07, .045); part(G, BOX, basic(0xffd040), .06, .36, -.02, .1, .02, .03); VW.push(G);
  G = new T.Group(); G.position.set(.28, -.34, -.8);                                           // flamethrower
  zc(G, mat('tex-flame-tank', 0xd03a2a), 0, .02, .08, .12, .55); zc(G, metal, 0, .04, -.5, .045, .65); zc(G, basic(0xff9a1c), 0, .04, -.86, .06, .1); part(G, BOX, grip, 0, -.14, .1, .07, .18, .09);
  arm(G, [.25, -.55, .8], [0, -.12, .12]); arm(G, [-.8, -.6, .5], [-.02, -.04, -.4]); VW.push(G);
  G = new T.Group(); G.position.set(.36, -.2, -.75);                                           // rocket launcher
  zc(G, mat('tex-rocket', 0x5a7a34), 0, 0, -.1, .13, 1.4); var tip = part(G, CONE, basic(0xe0362a), 0, 0, -.92, .1, .28, .1); tip.rotation.x = -1.5708; part(G, BOX, metal, .0, .17, -.1, .07, .08, .3); part(G, BOX, grip, 0, -.2, .1, .07, .2, .09);
  arm(G, [.2, -.6, .85], [0, -.2, .12]); arm(G, [-.85, -.6, .5], [-.04, -.12, -.4]); VW.push(G);
  G = new T.Group(); G.position.set(.26, -.3, -.8);                                            // sniper rifle
  part(G, BOX, mat('tex-wood', 0x7a4a22), 0, .02, .1, .09, .13, .75); zc(G, metal, 0, .07, -.85, .028, 1.3); zc(G, metal, 0, .07, -1.52, .045, .12); zc(G, grip, 0, .2, -.1, .05, .5); zc(G, basic(0x49c8ff), 0, .2, .16, .046, .02); part(G, BOX, metal, 0, .13, -.25, .03, .08, .04); part(G, BOX, metal, 0, .13, .05, .03, .08, .04); part(G, BOX, grip, 0, -.13, .12, .07, .18, .09);
  arm(G, [.25, -.55, .8], [0, -.1, .14]); arm(G, [-.8, -.6, .5], [-.02, -.06, -.5]); VW.push(G);
  VW.forEach(function(G){ G.userData.home = G.position.clone(); G.visible = false; vscene.add(G); });
  var fm = new T.SpriteMaterial({map:dot, color:0xffd24a, transparent:true, depthTest:false, blending:T.AdditiveBlending}); flash = new T.Sprite(fm); flash.visible = false; vscene.add(flash);
  if(have('fx-muzzle')) sheetTex('fx-muzzle', 2, 0, function(t){ fm.map = t; fm.color.set(0xffffff); fm.blending = T.NormalBlending; fm.needsUpdate = true; });
})();

// ---------- particles and effects (pools) ----------
var parts = [], PCOL = [0xffffff, 0xffffff, 0xff7ac8, 0x7ad8ff, 0xffe14a, 0x9aff7a, 0xc89aff], pmats = PCOL.map(function(c, i){ return new T.SpriteMaterial({map:i < 2 ? dot : null, color:c}); });
var fmat = [0xff7a1c, 0xffc21c, 0xff4a1c].map(function(c){ return new T.SpriteMaterial({map:dot, color:c, transparent:true, blending:T.AdditiveBlending, depthWrite:false}); });
function spark(x, y, z, vx, vy, vz, m, size, life, grav){
  var p = null, i; for(i = 0; i < parts.length; i++) if(!parts[i].on){ p = parts[i]; break; }
  if(!p){ if(parts.length > 260) return; p = {s:new T.Sprite(pmats[0])}; scene.add(p.s); parts.push(p); }
  p.on = true; p.s.visible = true; p.s.material = m; p.s.position.set(x, y, z); p.vx = vx; p.vy = vy; p.vz = vz; p.size = size; p.grow = 0; p.t = 0; p.life = life; p.grav = grav === undefined ? 14 : grav; p.s.scale.setScalar(size); return p;
}
function pop(x, y, z, big){
  var n = big ? 34 : 13; for(var i = 0; i < n; i++){ var a = rnd(0, 6.283), v = rnd(2, big ? 13 : 7); spark(x, y, z, Math.cos(a)*v, rnd(2, big ? 13 : 8), Math.sin(a)*v, pmats[Math.random()*pmats.length|0], rnd(.08, .2)*(big ? 1.8 : 1), rnd(.6, 1.3)); }
  boom(x, y, z, big ? 5 : 2.2, 'fx-pop');
}
var booms = [];
function boom(x, y, z, size, sheet){
  if(!have(sheet)) return;
  var b = null, i; for(i = 0; i < booms.length; i++) if(!booms[i].on && booms[i].sheet === sheet){ b = booms[i]; break; }
  if(!b){ b = {s:new T.Sprite(new T.SpriteMaterial({transparent:true, depthWrite:false})), sheet:sheet, fr:[]}; for(i = 0; i < 4; i++) (function(i){ sheetTex(sheet, 2, i, function(t){ b.fr[i] = t; }); })(i); scene.add(b.s); booms.push(b); }
  b.on = true; b.t = 0; b.size = size; b.s.position.set(x, y, z); b.s.visible = true;
}
function explode(x, y, z, rad, dmg){
  boom(x, Math.max(y, 1.2), z, rad*1.5, 'fx-explosion'); S.shake = .35; beep(70, .5, 'sawtooth', .1, 30);
  for(var i = 0; i < 18; i++){ var a = rnd(0, 6.283), v = rnd(3, 12); spark(x, y + .5, z, Math.cos(a)*v, rnd(3, 11), Math.sin(a)*v, fmat[i % 3], rnd(.8, 1.8), rnd(.3, .6), 6); }
  S.mobs.slice().forEach(function(e){ var d = Math.hypot(e.x - x, e.z - z) - e.rad; if(d < rad) hit(e, dmg*(1 - Math.max(0, d)/rad*.6)); });
}

// ---------- building a level ----------
var world = null;
function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
function gen(n){
  var L = LEVELS[n], R = mulberry(n*7919 + 31), GW = 120, GH = 80, grid = [], rooms = [], i, x, y, tries;
  function ri(a, b){ return a + (R()*(b - a + 1)|0); }
  for(i = 0; i < GW*GH; i++) grid[i] = 1;
  function carve(x0, y0, w, h){ for(var yy = y0; yy < y0 + h; yy++) for(var xx = x0; xx < x0 + w; xx++) grid[yy*GW + xx] = 0; }
  function clash(r){ if(r.x < 2 || r.y < 2 || r.x + r.w > GW - 2 || r.y + r.h > GH - 2) return true; return rooms.some(function(o){ return r.x < o.x + o.w + 2 && r.x + r.w + 2 > o.x && r.y < o.y + o.h + 2 && r.y + r.h + 2 > o.y; }); }
  rooms.push({x:4, y:GH/2 - 2, w:5, h:5}); carve(4, GH/2 - 2, 5, 5);
  for(i = 1; i < L.rooms; i++){
    var p = rooms[i - 1], last = i === L.rooms - 1, r = null;
    for(tries = 0; tries < 60 && !r; tries++){
      var w = last && L.boss ? 11 : ri(5, 8), h = last && L.boss ? 11 : ri(5, 8), dir = tries > 40 ? 0 : [0, 0, 0, 1, 2][ri(0, 4)], len = ri(2, 4), c;
      if(dir === 0){ c = {x:p.x + p.w + len, y:p.y + ri(-(h - 3), p.h - 3), w:w, h:h}; if(!clash(c)){ var cy = Math.max(c.y, p.y) + ((Math.min(c.y + h, p.y + p.h) - Math.max(c.y, p.y) - 2)/2|0); carve(p.x + p.w, cy, len, 2); r = c; } }
      else { var up = dir === 1; c = {x:p.x + ri(-(w - 3), p.w - 3), y:up ? p.y - len - h : p.y + p.h + len, w:w, h:h}; if(!clash(c)){ var cx = Math.max(c.x, p.x) + ((Math.min(c.x + w, p.x + p.w) - Math.max(c.x, p.x) - 2)/2|0); carve(cx, up ? p.y - len : p.y + p.h, 2, len); r = c; } }
    }
    if(!r) break; carve(r.x, r.y, r.w, r.h); rooms.push(r);
    if(!(last && L.boss) && r.w >= 6 && r.h >= 6) for(var k = 0; k < 2; k++){ x = r.x + ri(1, r.w - 2); y = r.y + ri(1, r.h - 2); if(Math.abs(x - (r.x + r.w/2)) > 1) grid[y*GW + x] = 2; }
  }
  // crop to what was used
  var x0 = GW, y0 = GH, x1 = 0, y1 = 0; rooms.forEach(function(r){ x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }); x0 -= 2; y0 -= 2; x1 += 2; y1 += 2;
  var w2 = x1 - x0, h2 = y1 - y0, g2 = []; for(y = 0; y < h2; y++) for(x = 0; x < w2; x++) g2.push(grid[(y + y0)*GW + x + x0]);
  rooms.forEach(function(r){ r.x -= x0; r.y -= y0; });
  return {w:w2, h:h2, grid:g2, rooms:rooms, rnd:R};
}
function solid(x, z){ var cx = Math.floor(x/CS), cz = Math.floor(z/CS); return cx < 0 || cz < 0 || cx >= S.map.w || cz >= S.map.h || S.map.grid[cz*S.map.w + cx] !== 0; }
function blocked(x, z, r){ return solid(x - r, z - r) || solid(x + r, z - r) || solid(x - r, z + r) || solid(x + r, z + r); }
function los(x0, z0, x1, z1){ var d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d/.7), i; for(i = 1; i < n; i++) if(solid(x0 + (x1 - x0)*i/n, z0 + (z1 - z0)*i/n)) return false; return true; }
function roomAt(x, z){ var cx = x/CS, cz = z/CS, rs = S.map.rooms; for(var i = 0; i < rs.length; i++) if(cx >= rs[i].x && cx < rs[i].x + rs[i].w && cz >= rs[i].y && cz < rs[i].y + rs[i].h) return i; return -1; }
function build(n){
  var L = LEVELS[n], M = gen(n), x, y, i;
  if(world){ scene.remove(world); world.traverse(function(o){ if(o.geometry && o.userData.own) o.geometry.dispose(); }); }
  world = new T.Group(); scene.add(world);
  var floor = new T.Mesh(new T.PlaneGeometry(M.w*CS, M.h*CS), mat('ground-' + L.ground, 0x6fbf4a, M.w, M.h)); floor.rotation.x = -1.5708; floor.position.set(M.w*CS/2, 0, M.h*CS/2); floor.userData.own = true; world.add(floor);
  var pos = [], uv = [], nor = [];
  function quad(ax, az, bx, bz, nx, nz){ pos.push(ax, 0, az, bx, 0, bz, bx, WH, bz, ax, 0, az, bx, WH, bz, ax, WH, az); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); for(var k = 0; k < 6; k++) nor.push(nx, 0, nz); }
  function wall(cx, cy){ return cx < 0 || cy < 0 || cx >= M.w || cy >= M.h || M.grid[cy*M.w + cx] === 1; }
  var crate = mat('tex-crate', 0xb07a3c);
  for(y = 0; y < M.h; y++) for(x = 0; x < M.w; x++){
    var c = M.grid[y*M.w + x]; if(c === 1) continue;
    if(c === 2){ var b = part(world, BOX, crate, (x + .5)*CS, 1.7, (y + .5)*CS, 3.4); b.rotation.y = (x*7 + y*3) % 5*.1; }
    var X = x*CS, Z = y*CS;
    if(wall(x, y - 1)) quad(X, Z, X + CS, Z, 0, 1); if(wall(x, y + 1)) quad(X + CS, Z + CS, X, Z + CS, 0, -1);
    if(wall(x - 1, y)) quad(X, Z + CS, X, Z, 1, 0); if(wall(x + 1, y)) quad(X + CS, Z, X + CS, Z + CS, -1, 0);
  }
  var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); wg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  var wm = new T.Mesh(wg, mat(L.wall, 0x4a9a3a)); wm.userData.own = true; world.add(wm);
  scene.background = new T.Color(L.fog); scene.fog = new T.Fog(L.fog, 30, 110);
  tex('sky-' + L.sky, function(t){ if(S && S.n === n){ t.mapping = T.EquirectangularReflectionMapping; scene.background = t; } });
  return M;
}

// ---------- state ----------
var S = null, running = false, last = 0, keys = {}, look = {x:0, y:0}, stick = null, firing = false, locked = false;
function start(n){
  var L = LEVELS[n], i;
  S = {n:n, L:L, t:0, P:{x:0, z:0, yaw:-1.5708, pitch:0, hp:100, bob:0}, mobs:[], shots:[], bombs:[], picks:[], w:0, cd:0, kick:0, swap:0, ammo:[], guns:1, kills:0, total:0,
       msg:'', msgT:0, big:'', bigT:0, hurt:0, hitm:0, shake:0, over:false, done:0, face:0, faceT:0, boss:null, fieldT:0, field:null, story:n === 0 && IMG['story-intro'] ? 'story-intro' : null, flameT:0, room:0};
  S.map = build(n);
  for(i = 1; i <= 5; i++) if(LEVELS.slice(0, n + 1).some(function(l){ return l.gun === i; })) S.guns = i + 1;
  WEAPONS.forEach(function(w, i){ S.ammo[i] = w.ammo; });
  var M = S.map, r0 = M.rooms[0], R = M.rnd; S.P.x = (r0.x + r0.w/2)*CS; S.P.z = (r0.y + r0.h/2)*CS;
  function free(r){ for(var k = 0; k < 30; k++){ var cx = r.x + (R()*r.w|0), cy = r.y + (R()*r.h|0); if(M.grid[cy*M.w + cx] === 0) return {x:(cx + .2 + R()*.6)*CS, z:(cy + .2 + R()*.6)*CS}; } return {x:(r.x + r.w/2)*CS, z:(r.y + r.h/2)*CS}; }
  var list = [], k; for(k in L.mobs) for(i = 0; i < L.mobs[k]; i++) list.push(k);
  list.sort(function(){ return R() - .5; });
  var area = 0; M.rooms.forEach(function(r, i){ if(i) area += r.w*r.h; }); var at = 0;
  M.rooms.forEach(function(r, ri){ if(!ri) return; var cnt = ri === M.rooms.length - 1 ? list.length - at : Math.round(list.length*r.w*r.h/area); if(L.boss && ri === M.rooms.length - 1) cnt = Math.min(cnt, 4);
    for(i = 0; i < cnt && at < list.length; i++, at++){ var p = free(r); spawn(list[at], p.x, p.z, ri); }
    if(R() < .6){ p = free(r); drop(p.x, p.z, 'ammo'); } if(R() < .4){ p = free(r); drop(p.x, p.z, 'health'); } });
  while(at < list.length){ var rr = 1 + (R()*(M.rooms.length - 1)|0), q = free(M.rooms[rr]); spawn(list[at++], q.x, q.z, rr); }
  if(L.boss){ var br = M.rooms[M.rooms.length - 1]; S.boss = spawn(L.boss, (br.x + br.w/2)*CS, (br.y + br.h/2)*CS, M.rooms.length - 1); drop((br.x + 1.5)*CS, (br.y + 1.5)*CS, 'ammo'); drop((br.x + br.w - 1.5)*CS, (br.y + br.h - 1.5)*CS, 'health'); drop((br.x + 1.5)*CS, (br.y + br.h - 1.5)*CS, 'ammo'); drop((br.x + br.w - 1.5)*CS, (br.y + 1.5)*CS, 'health'); }
  S.total = S.mobs.length; S.w = L.gun || 0; setGun(S.w);
  S.big = 'Level ' + (n + 1) + ': ' + L.name; S.bigT = 3; if(L.gun){ S.msg = 'New weapon: ' + WEAPONS[L.gun].name.toUpperCase() + '!'; S.msgT = 4; }
  running = true; show(null);
}
function spawn(type, x, z, room){
  var Tp = TYPES[type], m = creature(type), sc = Tp.scale || 1, e = {type:type, T:Tp, m:m, x:x, z:z, hp:Tp.hp, max:Tp.hp, room:room, awake:false, t:rnd(0, 6), cd:rnd(.5, 1.5), scd:rnd(1.5, 3), see:false, seeT:0, punch:0, rad:Tp.r*sc*1.25, top:Tp.r*sc*(Tp.quad ? 3.6 : 3.1), mad:false, sum:6, ry:rnd(0, 6.283)};
  m.g.position.set(x, 0, z); m.g.rotation.y = e.ry; scene.add(m.g); S.mobs.push(e); return e;
}
function drop(x, z, kind){ var o = part(scene, BOX, mat(kind === 'ammo' ? 'tex-ammo' : 'tex-health', kind === 'ammo' ? 0x4a7a2c : 0xffffff), x, .8, z, 1, .8, 1); S.picks.push({o:o, x:x, z:z, kind:kind}); }
function clear(){ if(!S) return; S.mobs.forEach(function(e){ scene.remove(e.m.g); }); S.shots.forEach(function(s){ scene.remove(s.o); }); S.bombs.forEach(function(b){ scene.remove(b.o); }); S.picks.forEach(function(p){ scene.remove(p.o); }); parts.forEach(function(p){ p.on = false; p.s.visible = false; }); booms.forEach(function(b){ b.on = false; b.s.visible = false; }); }
function setGun(i){ if(i >= S.guns || i < 0) return; S.zoom = false; S.w = i; S.swap = .25; S.cd = Math.max(S.cd, .25); VW.forEach(function(G, k){ G.visible = k === i; }); if(i < 2 || i === 5){ VW[i].add(flash); flash.position.set(0, .08, i === 5 ? -1.62 : i ? -1.02 : -.38); } beep(500, .05, 'square', .03); }
function nextGun(d){ var i = S.w; for(var k = 0; k < 6; k++){ i = (i + d + S.guns) % S.guns; if(S.ammo[i] !== 0) break; } setGun(i); }
function say(m, t){ S.msg = m; S.msgT = t || 2; }

// ---------- shooting ----------
function aimDir(spread){ var y = S.P.yaw + rnd(-1, 1)*(spread || 0), p = S.P.pitch + rnd(-1, 1)*(spread || 0), c = Math.cos(p); return {x:-Math.sin(y)*c, y:Math.sin(p), z:-Math.cos(y)*c}; }
function wallDist(d, max){ var P = S.P, h = Math.hypot(d.x, d.z) || 1e-6, t; for(t = .4; t < max; t += .4){ var y = 1.6 + d.y*t; if(y < 0 || y > WH*3) return t; if(y < WH && solid(P.x + d.x*t, P.z + d.z*t)) return t; } return max; }
function rayMob(d, max, fat, skip){
  var P = S.P, best = null, bt = max;
  S.mobs.forEach(function(e){ if(skip && skip.indexOf(e) >= 0) return; var cy = (e.T.fly || 0)*(e.T.scale || 1) + e.top*.5 - (e.T.fly ? e.top*.5 : 0), ox = e.x - P.x, oy = (e.T.fly ? e.T.fly : cy) - 1.6, oz = e.z - P.z, t = ox*d.x + oy*d.y + oz*d.z; if(t < 0 || t > bt) return;
    var r = (e.T.fly ? e.T.r*1.4 : e.top*.52)*fat, px = ox - d.x*t, py = (oy - d.y*t)*(e.T.fly ? 1 : .8), pz = oz - d.z*t; if(px*px + py*py + pz*pz < r*r){ bt = t; best = e; } });
  return best ? {e:best, t:bt} : null;
}
function hit(e, dmg){
  if(e.hp <= 0) return; e.hp -= dmg; e.punch = .12; S.hitm = .12; wake(e);
  var y = e.T.fly || e.top*.5; for(var i = 0; i < 3; i++) spark(e.x, y, e.z, rnd(-3, 3), rnd(2, 6), rnd(-3, 3), pmats[0], rnd(.15, .3), .5);
  if(e.T.boss && e.hp > 0){ var st = Math.ceil(e.hp/e.max*4); if(e.stage && st < e.stage){ var da = rnd(0, 6.283); drop(e.x + Math.cos(da)*(e.rad + 2), e.z + Math.sin(da)*(e.rad + 2), 'health'); drop(e.x - Math.cos(da)*(e.rad + 2), e.z - Math.sin(da)*(e.rad + 2), 'ammo'); } e.stage = st; }
  if(e.hp > 0){ if(e.T.boss && !e.mad && e.hp < e.max*.5){ e.mad = true; e.m.face.material = e.m.angry; say(e.T.name + ' is FURIOUS!', 2.5); beep(90, .6, 'sawtooth', .08, 200); } return; }
  scene.remove(e.m.g); S.mobs.splice(S.mobs.indexOf(e), 1); S.kills++; pop(e.x, y, e.z, !!e.T.boss); beep(e.T.boss ? 60 : rnd(500, 800), e.T.boss ? .8 : .12, e.T.boss ? 'sawtooth' : 'square', .07, e.T.boss ? 30 : 200);
  S.face = 1; S.faceT = .8; if(e.T.boss){ S.boss = null; S.big = e.T.name + ' is stuffing now!'; S.bigT = 3; S.shake = .6; } else if(S.kills % 6 === 0) say(pick(CALLS), 1.4);
  var r = Math.random(); if(!e.T.boss && r < .1) drop(e.x, e.z, 'ammo'); else if(!e.T.boss && r < .17) drop(e.x, e.z, 'health');
  if(!S.mobs.length && !S.done){ S.done = 2.2; S.big = 'ALL FLUFFIES POPPED!'; S.bigT = 2.2; }
}
function wake(e){ if(e.awake) return; e.awake = true; if(e.m.angry !== e.m.calm && !e.T.boss) e.m.face.material = e.m.angry; if(e.T.boss){ S.big = e.T.name + '!'; S.bigT = 2.5; beep(110, .7, 'sawtooth', .08, 55); } }
function fire(){
  var w = WEAPONS[S.w], P = S.P, d, r;
  if(S.cd > 0 || S.swap > 0) return;
  if(S.ammo[S.w] === 0){ nextGun(-1); return; }
  S.cd = w.rate; if(S.ammo[S.w] > 0) S.ammo[S.w]--;
  if(w.id === 'pistol' || w.id === 'mg'){
    d = aimDir(w.spread); var wd = wallDist(d, 90); r = rayMob(d, wd, S.auto ? 1.5 : 1.15);
    if(r) hit(r.e, w.dmg); else if(wd < 90) spark(P.x + d.x*wd, 1.6 + d.y*wd, P.z + d.z*wd, 0, 1, 0, pmats[0], .25, .25, 0);
    S.kick = 1; flash.visible = true; S.flashT = .05; beep(w.id === 'mg' ? 240 : 320, .07, 'square', .05, 90);
  } else if(w.id === 'sniper'){                       // one huge shot that goes through every fluffy in a line
    d = aimDir(0); var sd = wallDist(d, 160), done = [], h2; while(done.length < 6 && (h2 = rayMob(d, sd, S.zoom ? 1.1 : 1.3, done))){ done.push(h2.e); hit(h2.e, w.dmg); }
    for(var q = 3; q < sd; q += 3) spark(P.x + d.x*q, 1.5 + d.y*q, P.z + d.z*q, 0, 0, 0, pmats[0], .16, .35, 0);
    if(done.length > 1) say(done.length + ' IN ONE SHOT!', 1.6);
    S.kick = 2; flash.visible = true; S.flashT = .07; S.shake = Math.max(S.shake, .12); beep(140, .35, 'sawtooth', .09, 40);
  } else if(w.id === 'flame'){
    d = aimDir(.05); S.kick = .3; S.flameT = .12;
    var rt = {x:Math.cos(P.yaw), z:-Math.sin(P.yaw)}; var f = spark(P.x + d.x*1.2 + rt.x*.35, 1.3 + d.y*1.2, P.z + d.z*1.2 + rt.z*.35, d.x*24 + rnd(-2, 2), d.y*24 + rnd(-1, 2), d.z*24 + rnd(-2, 2), pick(fmat), .5, .5, -2); if(f) f.grow = 6;
    var reach = Math.min(13, wallDist(d, 13) + .5);
    S.mobs.slice().forEach(function(e){ var ox = e.x - P.x, oz = e.z - P.z, dist = Math.hypot(ox, oz); if(dist - e.rad > reach) return; var dotp = (ox*d.x + oz*d.z)/(dist || 1); if(dotp > .9 || dist < e.rad + 1.5) hit(e, w.dmg); });
    if((S.t*20|0) % 3 === 0) beep(rnd(90, 140), .1, 'sawtooth', .04);
  } else {
    d = aimDir(0); var rocket = w.id === 'rocket', o = rocket ? new T.Group() : new T.Mesh(SPH, mat('tex-grenade', 0x3f6a2a));
    if(rocket){ var body = part(o, CYL, mat('tex-rocket', 0x5a7a34), 0, 0, 0, .14, .8, .14); body.rotation.x = 1.5708; var tp = part(o, CONE, basic(0xe0362a), 0, 0, -.55, .14, .35, .14); tp.rotation.x = -1.5708; o.rotation.order = 'YXZ'; o.rotation.set(P.pitch, P.yaw, 0); } else o.scale.setScalar(.22);
    var sp = rocket ? 46 : 21; o.position.set(P.x + d.x*1.2, 1.4 + d.y*1.2, P.z + d.z*1.2); scene.add(o);
    S.bombs.push({o:o, rocket:rocket, vx:d.x*sp, vy:d.y*sp + (rocket ? 0 : 6), vz:d.z*sp, t:0, dmg:w.dmg}); S.kick = 1.4; beep(rocket ? 160 : 260, .25, 'sawtooth', .06, rocket ? 60 : 120);
  }
  if(S.ammo[S.w] === 0){ say('Out of ammo! Switching.', 1.5); }
}

// ---------- every frame ----------
var V = new T.Vector3();
function field(){
  var M = S.map, n = M.w*M.h, f = S.field && S.field.length === n ? S.field : (S.field = new Int16Array(n)), q = [], i, c, x, y;
  for(i = 0; i < n; i++) f[i] = -1;
  c = Math.floor(S.P.z/CS)*M.w + Math.floor(S.P.x/CS); f[c] = 0; q.push(c);
  for(i = 0; i < q.length; i++){ c = q[i]; x = c % M.w; y = c/M.w|0; var d = f[c] + 1;
    if(x > 0 && f[c - 1] < 0 && M.grid[c - 1] === 0){ f[c - 1] = d; q.push(c - 1); } if(x < M.w - 1 && f[c + 1] < 0 && M.grid[c + 1] === 0){ f[c + 1] = d; q.push(c + 1); }
    if(y > 0 && f[c - M.w] < 0 && M.grid[c - M.w] === 0){ f[c - M.w] = d; q.push(c - M.w); } if(y < M.h - 1 && f[c + M.w] < 0 && M.grid[c + M.w] === 0){ f[c + M.w] = d; q.push(c + M.w); } }
}
function move(o, dx, dz, r){ if(!blocked(o.x + dx, o.z, r)) o.x += dx; if(!blocked(o.x, o.z + dz, r)) o.z += dz; }
function damage(n, why){ if(S.over || S.done) return; S.P.hp -= n; S.hurt = .35; S.face = 2; S.faceT = .7; S.shake = Math.max(S.shake, .15); beep(130, .2, 'sawtooth', .07, 70); if(S.P.hp <= 0){ S.P.hp = 0; finish(false); } }
function throwAt(e, ang){
  var P = S.P, y = e.T.fly || e.top*.6, dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz) + (ang || 0), sp = 13;
  var m = new T.SpriteMaterial({map:dot, color:[0xff5a9a, 0xffe14a, 0x9a7aff][e.T.shot], transparent:true}), o = new T.Sprite(m); if(have('fx-enemy-shots')) sheetTex('fx-enemy-shots', 2, e.T.shot, function(t){ m.map = t; m.color.set(0xffffff); m.needsUpdate = true; });
  var big = e.T.boss ? 1.8 : 1; o.scale.setScalar(.9*big); o.position.set(e.x, y, e.z); scene.add(o);
  S.shots.push({o:o, vx:Math.sin(a)*sp, vz:Math.cos(a)*sp, vy:(1.3 - y)/(d/sp), t:0, dmg:e.T.boss ? 6 : 5, r:.8*big}); beep(700, .1, 'sine', .03, 400);
}
function update(dt){
  var P = S.P, i, e;
  S.t += dt; if(S.msgT > 0) S.msgT -= dt; if(S.bigT > 0) S.bigT -= dt; if(S.hurt > 0) S.hurt -= dt; if(S.hitm > 0) S.hitm -= dt; if(S.shake > 0) S.shake -= dt; if(S.cd > 0) S.cd -= dt; if(S.swap > 0) S.swap -= dt; if(S.kick > 0) S.kick = Math.max(0, S.kick - dt*7);
  if(S.faceT > 0){ S.faceT -= dt; if(S.faceT <= 0) S.face = 0; } if(S.flashT > 0){ S.flashT -= dt; if(S.flashT <= 0) flash.visible = false; } if(S.flameT > 0) S.flameT -= dt;
  if(S.story || S.frozen) return;
  // looking and walking
  var turn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0); var zk = S.zoom ? .3 : 1; P.yaw += turn*2.4*dt*zk + look.x*zk; P.pitch = Math.max(-.7, Math.min(.7, P.pitch + look.y*zk)); look.x = look.y = 0;
  var fw = (keys.w || keys.ArrowUp ? 1 : 0) - (keys.s || keys.ArrowDown ? 1 : 0), st = (keys.d ? 1 : 0) - (keys.a ? 1 : 0); if(stick){ fw = -stick.y; st = stick.x; }
  var len = Math.hypot(fw, st); if(len > 1){ fw /= len; st /= len; }
  var sp = 9.5*dt, sx = -Math.sin(P.yaw), sz = -Math.cos(P.yaw); move(P, (sx*fw + Math.cos(P.yaw)*st)*sp, (sz*fw - Math.sin(P.yaw)*st)*sp, .6); if(len > .1) P.bob += dt*10;
  var room = roomAt(P.x, P.z); if(room >= 0) S.room = room;
  // auto fire on phones when something fluffy is in the sights
  S.auto = false; if(touch && !firing){ var ad = aimDir(0), r0 = rayMob(ad, Math.min(S.w === 3 ? 12 : 60, wallDist(ad, 60)), 1.5); if(r0 && r0.e.awake) S.auto = true; }
  if((firing || keys[' '] || S.auto) && !S.done) fire();
  S.fieldT -= dt; if(S.fieldT <= 0){ S.fieldT = .3; field(); }
  // creatures
  var M = S.map;
  for(i = S.mobs.length - 1; i >= 0; i--){
    e = S.mobs[i]; if(!e) continue; var Tp = e.T, dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .001, G = e.m.g, sc = Tp.scale || 1; e.t += dt; if(e.punch > 0) e.punch -= dt;
    e.seeT -= dt; if(e.seeT <= 0){ e.seeT = .2 + Math.random()*.1; e.see = d < 60 && los(e.x, e.z, P.x, P.z); }
    if(!e.awake){ if(e.room === S.room || (e.see && d < 26)) wake(e); G.position.y = Math.abs(Math.sin(e.t*2))*.08; G.rotation.y = e.ry + Math.sin(e.t*.7)*.5; continue; }
    var want = Math.atan2(dx, dz), tx = dx/d, tz = dz/d, moving = true, reach = e.rad + 1.1;
    if(!e.see){ var cx = Math.floor(e.x/CS), cz = Math.floor(e.z/CS), c = cz*M.w + cx, best = S.field[c] < 0 ? 9999 : S.field[c], bx = cx, bz = cz;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(o){ var v = S.field[(cz + o[1])*M.w + cx + o[0]]; if(v >= 0 && v < best){ best = v; bx = cx + o[0]; bz = cz + o[1]; } });
      var gx = (bx + .5)*CS - e.x, gz = (bz + .5)*CS - e.z, gl = Math.hypot(gx, gz) || 1; tx = gx/gl; tz = gz/gl; want = Math.atan2(tx, tz); }
    if(Tp.shot !== undefined && e.see && d < 24){ e.scd -= dt; if(d < (Tp.dmg ? 5 : 9) + e.rad && !Tp.boss) moving = Tp.dmg > 0 && d > reach;
      if(e.scd <= 0){ e.scd = Tp.boss ? (e.mad ? 1.6 : 2.3) : rnd(2, 3.2); if(Tp.boss){ throwAt(e, -.22); throwAt(e, 0); throwAt(e, .22); if(e.mad){ throwAt(e, -.45); throwAt(e, .45); } } else throwAt(e); } }
    if(d < reach){ moving = false; e.cd -= dt; if(e.cd <= 0 && Tp.dmg){ e.cd = 1; damage(Tp.dmg); e.punch = .15; } }
    if(Tp.boss){ e.sum -= dt; if(e.sum <= 0 && S.mobs.length < 9){ e.sum = e.mad ? 6 : 9; for(var k = 0; k < 2; k++){ var a = rnd(0, 6.283), nx = e.x + Math.cos(a)*(e.rad + 2), nz = e.z + Math.sin(a)*(e.rad + 2); if(!blocked(nx, nz, .8)){ var m2 = spawn(Tp.spawn, nx, nz, e.room); wake(m2); pop(nx, 1, nz); } } say(Tp.name + ' called for help!', 1.6); } }
    if(moving){ var v = Tp.sp*(e.mad ? 1.35 : 1)*dt; move(e, tx*v, tz*v, Math.min(e.rad, 1.5)); }
    for(var j = i - 1; j >= 0; j--){ var o2 = S.mobs[j], ex = e.x - o2.x, ez = e.z - o2.z, ed = Math.hypot(ex, ez) || .01, mn = (e.rad + o2.rad)*.8; if(ed < mn && o2.awake){ var push = (mn - ed)*.5; move(e, ex/ed*push, ez/ed*push, .4); move(o2, -ex/ed*push, -ez/ed*push, .4); } }
    var da = want - G.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); G.rotation.y += da*Math.min(1, dt*8);
    var hop = Tp.quad || Tp.fly ? Math.sin(e.t*(Tp.fly ? 3 : 9))*.12 : Math.abs(Math.sin(e.t*(Tp.sp + 3)))*(moving ? .45 : .1)*Tp.r*1.6;
    G.position.set(e.x, hop*sc, e.z); G.rotation.z = Tp.quad || Tp.fly ? 0 : Math.sin(e.t*(Tp.sp + 3))*.1; var ps = 1 + (e.punch > 0 ? .12 : 0); G.scale.setScalar(sc*ps);
    if(Tp.quad) e.m.legs.forEach(function(l, k){ l.rotation.x = moving ? Math.sin(e.t*11 + (k % 3 ? 3.14 : 0))*.6 : 0; });
  }
  // things thrown at Dom
  for(i = S.shots.length - 1; i >= 0; i--){ var s = S.shots[i]; s.t += dt; s.o.position.x += s.vx*dt; s.o.position.z += s.vz*dt; s.o.position.y += s.vy*dt; s.o.material.rotation += dt*5;
    var hx = s.o.position.x - P.x, hz2 = s.o.position.z - P.z, gone = s.t > 4 || solid(s.o.position.x, s.o.position.z);
    if(hx*hx + hz2*hz2 < s.r*s.r + .3){ damage(s.dmg); gone = true; } if(gone){ scene.remove(s.o); S.shots.splice(i, 1); } }
  // grenades and rockets
  for(i = S.bombs.length - 1; i >= 0; i--){ var b = S.bombs[i], bp = b.o.position, go = false; b.t += dt; if(!b.rocket) b.vy -= 22*dt; bp.x += b.vx*dt; bp.y += b.vy*dt; bp.z += b.vz*dt;
    if(b.rocket){ if(Math.random() < .7) spark(bp.x, bp.y, bp.z, rnd(-1, 1), rnd(0, 1), rnd(-1, 1), fmat[1], .5, .3, -1); } else { b.o.rotation.x += dt*9; if(bp.y < .25){ bp.y = .25; b.vy = Math.abs(b.vy)*.35; b.vx *= .6; b.vz *= .6; } }
    if(solid(bp.x, bp.z) && bp.y < WH){ if(b.rocket) go = true; else { bp.x -= b.vx*dt; bp.z -= b.vz*dt; b.vx *= -.4; b.vz *= -.4; } }
    if(bp.y < .2 && b.rocket) go = true; if(b.t > (b.rocket ? 3 : 1.5)) go = true;
    S.mobs.forEach(function(e){ var top = (e.T.fly || 0) + e.top; if(Math.hypot(e.x - bp.x, e.z - bp.z) < e.rad + .5 && bp.y < top + .5) go = true; });
    if(go){ scene.remove(b.o); S.bombs.splice(i, 1); explode(bp.x, bp.y, bp.z, b.rocket ? 8.5 : 7.5, b.dmg); } }
  // boxes to pick up
  for(i = S.picks.length - 1; i >= 0; i--){ var pk = S.picks[i]; pk.o.rotation.y += dt*2; pk.o.position.y = .8 + Math.sin(S.t*3 + i)*.15;
    if(Math.hypot(pk.x - P.x, pk.z - P.z) < 1.8){ if(pk.kind === 'health'){ if(P.hp >= 100) continue; P.hp = Math.min(100, P.hp + 35); say('+35 health', 1.2); } else { var got = false; WEAPONS.forEach(function(w, k){ if(k && k < S.guns && S.ammo[k] < w.max){ S.ammo[k] = Math.min(w.max, S.ammo[k] + w.give); got = true; } }); if(!got && S.guns > 1) continue; say(S.guns > 1 ? 'Ammo!' : 'Ammo! (your hand gun never runs out)', 1.2); }
      beep(660, .08, 'triangle', .05); beep(990, .12, 'triangle', .04); scene.remove(pk.o); S.picks.splice(i, 1); } }
  // sparks
  parts.forEach(function(p){ if(!p.on) return; p.t += dt; if(p.t > p.life){ p.on = false; p.s.visible = false; return; } p.vy -= p.grav*dt; var q = p.s.position; q.x += p.vx*dt; q.y += p.vy*dt; q.z += p.vz*dt; if(q.y < .05 && p.grav > 0){ q.y = .05; p.vy = 0; p.vx *= .8; p.vz *= .8; } p.s.scale.setScalar((p.size + p.grow*p.t)*(p.t > p.life*.7 ? (p.life - p.t)/(p.life*.3) : 1)); });
  booms.forEach(function(b){ if(!b.on) return; b.t += dt; var f = b.t/.1|0; if(f > 3){ b.on = false; b.s.visible = false; return; } if(b.fr[f]){ b.s.material.map = b.fr[f]; b.s.material.needsUpdate = true; } b.s.scale.setScalar(b.size*(1 + b.t)); });
  if(S.done){ S.done -= dt; if(S.done <= 0) finish(true); }
}
function finish(won){
  S.over = true; running = false; firing = false; stick = null; if(document.exitPointerLock) document.exitPointerLock();
  var n = S.n, lastL = n === LEVELS.length - 1;
  if(won && n + 2 > unlocked){ unlocked = Math.min(LEVELS.length, n + 2); try{ localStorage.setItem('dom-level', unlocked); }catch(e){} }
  var im = document.getElementById('endI'), f = won ? 'dom-win' : 'dom-lose'; im.style.display = have(f) ? '' : 'none'; if(have(f)) im.src = 'tex/' + f + '.webp';
  document.getElementById('endT').textContent = won ? (lastL ? 'The Unicorn King is stuffing!' : S.L.name + ' is clear!') : 'Cuddled to defeat!';
  document.getElementById('endP').textContent = won ? (lastL ? 'Dom popped every fluffy thing in the land and took the crown. Death to unicorns!' : 'Dom popped ' + S.kills + ' fluffy things. Next stop: ' + LEVELS[n + 1].name + '.') : 'The fluffies got Dom on ' + S.L.name + '. Keep moving, grab the heart boxes, and use your big weapons on crowds.';
  var b = document.getElementById('endA'); b.textContent = won ? (lastL ? 'Play again' : 'Next level') : 'Try again'; b.onclick = function(){ clear(); start(won ? (lastL ? 0 : n + 1) : n); };
  show('end'); beep(won ? 880 : 110, .5, won ? 'triangle' : 'sawtooth', .07);
}

// ---------- menus ----------
function show(id){ ['title','end'].forEach(function(n){ document.getElementById(n).classList.toggle('on', n === id); }); }
function menu(){
  clear(); S = null; running = false; var box = document.getElementById('levels'); box.innerHTML = '';
  LEVELS.forEach(function(L, i){ var b = document.createElement('button'), open = i < unlocked; b.className = 'lv' + (open ? (i < unlocked - 1 ? ' done' : ' now') : ' lock'); b.textContent = open ? (i + 1) : '\uD83D\uDD12'; b.disabled = !open; b.setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + L.name); b.onclick = function(){ start(i); }; box.appendChild(b); });
  show('title');
}
document.getElementById('endB').onclick = menu;

// ---------- controls ----------
var FIRE = {x:858, y:446, r:62}, SWAP = {x:880, y:312, r:40}, ZOOM = {x:770, y:330, r:40}, ptr = {};
function zoom(){ if(S && S.w === 5){ S.zoom = !S.zoom; beep(S.zoom ? 700 : 500, .05, 'sine', .04); } }
function pos(e){ var r = hud.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function slot(p){ if(p.y < 492) return -1; var x0 = W/2 - S.guns*31; return p.x >= x0 && p.x < x0 + S.guns*62 ? (p.x - x0)/62|0 : -1; }
hud.addEventListener('pointerdown', function(e){
  if(!S || S.over || !running) return; e.preventDefault(); var p = pos(e);
  if(S.story){ S.story = null; return; }
  if(e.pointerType === 'mouse' && e.button === 2){ zoom(); return; }
  if(e.pointerType === 'mouse'){ if(hud.requestPointerLock && !locked){ try{ var q = hud.requestPointerLock(); if(q && q.catch) q.catch(function(){}); }catch(err){} } var sl = locked ? -1 : slot(p); if(sl >= 0) setGun(sl); else firing = true; ptr[e.pointerId] = {k:'mouse', x:p.x, y:p.y}; return; }
  var s = slot(p), k = 'look';
  if(s >= 0){ setGun(s); return; }
  if(Math.hypot(p.x - SWAP.x, p.y - SWAP.y) < SWAP.r + 10){ nextGun(1); return; }
  if(S.w === 5 && Math.hypot(p.x - ZOOM.x, p.y - ZOOM.y) < ZOOM.r + 8){ zoom(); return; }
  if(Math.hypot(p.x - FIRE.x, p.y - FIRE.y) < FIRE.r + 14){ k = 'fire'; firing = true; }
  else if(p.x < 400 && !stick){ k = 'stick'; stick = {ox:p.x, oy:p.y, x:0, y:0}; }
  ptr[e.pointerId] = {k:k, x:p.x, y:p.y};
});
hud.addEventListener('pointermove', function(e){
  var t = ptr[e.pointerId]; if(!t || !S) return; var p = pos(e);
  if(t.k === 'stick' && stick){ var dx = (p.x - stick.ox)/60, dy = (p.y - stick.oy)/60, l = Math.hypot(dx, dy); if(l > 1){ dx /= l; dy /= l; } stick.x = dx; stick.y = dy; }
  else if(t.k !== 'mouse' || !locked){ var k = t.k === 'mouse' ? .004 : .0075; look.x -= (p.x - t.x)*k; look.y -= (p.y - t.y)*k*.7; }
  t.x = p.x; t.y = p.y;
});
function up(e){ var t = ptr[e.pointerId]; if(!t) return; delete ptr[e.pointerId]; if(t.k === 'stick') stick = null; if(t.k === 'fire' || t.k === 'mouse') firing = false; }
hud.addEventListener('pointerup', up); hud.addEventListener('pointercancel', up);
document.addEventListener('pointerlockchange', function(){ locked = document.pointerLockElement === hud; if(!locked) firing = false; });
document.addEventListener('mousemove', function(e){ if(locked && S && running){ look.x -= e.movementX*.0024; look.y -= e.movementY*.0022; } });
hud.addEventListener('contextmenu', function(e){ e.preventDefault(); });
hud.addEventListener('wheel', function(e){ if(S && running){ e.preventDefault(); nextGun(e.deltaY > 0 ? 1 : -1); } }, {passive:false});
addEventListener('keydown', function(e){
  var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true; if(!S || !running) return;
  if(k === ' ' || k.indexOf('Arrow') === 0) e.preventDefault();
  if(S.story && (k === ' ' || k === 'Enter')){ S.story = null; keys[' '] = false; return; }
  if(k >= '1' && k <= '6') setGun(+k - 1); else if(k === 'z' || k === 'Shift') zoom(); else if(k === 'q') nextGun(-1); else if(k === 'e') nextGun(1);
});
addEventListener('keyup', function(e){ keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
addEventListener('blur', function(){ keys = {}; firing = false; });

// ---------- drawing ----------
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(s, x, y, size, col, align){ g.font = 'bold ' + size + 'px Trebuchet MS, system-ui, sans-serif'; g.textAlign = align || 'center'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size/5); g.strokeStyle = 'rgba(10,14,8,.9)'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function icon(i, x, y, s){ var im = IMG.icons; if(!im) return false; var cw = im.width/3, ch = im.height/2, k = Math.min(cw, ch)*.86; g.drawImage(im, (i % 3)*cw + (cw - k)/2, (i/3|0)*ch + (ch - k)/2, k, k, x - s/2, y - s/2, s, s); return true; }
var ICON = [0, 1, 3, 2, 4, 9];   // weapon number -> square on the icons sheet
function drawHud(){
  var P = S.P, i;
  g.clearRect(0, 0, W, H);
  if(S.story){ var im = IMG[S.story]; if(im){ var sc = Math.max(W/im.width, H/im.height); g.drawImage(im, W/2 - im.width*sc/2, H/2 - im.height*sc/2, im.width*sc, im.height*sc); }
    g.fillStyle = 'rgba(6,10,4,.78)'; g.fillRect(0, H - 150, W, 150); text('It started with one slice of pizza...', 40, H - 108, 28, '#ffd84a', 'left');
    g.font = '20px Trebuchet MS, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('The Unicorn King galloped off with Dom\u2019s last slice, and every fluffy thing in the land laughed.', 40, H - 74); g.fillText('Nobody laughs at Dom. Time to pop some fluff.', 40, H - 46);
    if((S.t*2|0) % 2 === 0) text(touch ? 'Tap to start \u25B6' : 'Click to start \u25B6', W - 30, 40, 20, '#fff', 'right'); return; }
  if(S.hurt > 0){ var gr = g.createRadialGradient(W/2, H/2, 180, W/2, H/2, 560); gr.addColorStop(0, 'rgba(255,60,120,0)'); gr.addColorStop(1, 'rgba(255,60,120,' + Math.min(.6, S.hurt*2) + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if(S.zoom && IMG['tex-scope']){ var zs = 498; g.fillStyle = '#000'; g.fillRect(0, 0, W/2 - zs/2 + 2, H); g.fillRect(W/2 + zs/2 - 2, 0, W/2 - zs/2 + 2, H); g.fillRect(0, 0, W, H/2 - zs/2 + 2); g.fillRect(0, H/2 + zs/2 - 2, W, H/2 - zs/2 + 2); g.drawImage(IMG['tex-scope'], W/2 - zs/2, H/2 - zs/2, zs, zs); }
  else if(S.zoom){ g.fillStyle = '#05070a'; g.beginPath(); g.rect(0, 0, W, H); g.arc(W/2, H/2, 235, 0, 7); g.fill('evenodd'); g.strokeStyle = '#05070a'; g.lineWidth = 10; g.beginPath(); g.arc(W/2, H/2, 235, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(W/2 - 235, H/2); g.lineTo(W/2 + 235, H/2); g.moveTo(W/2, H/2 - 235); g.lineTo(W/2, H/2 + 235); g.stroke(); }
  // crosshair
  var hc = S.hitm > 0 ? '#ff4a4a' : S.auto ? '#ffd84a' : '#fff';
  if(IMG.crosshair && S.hitm <= 0 && !S.auto) g.drawImage(IMG.crosshair, W/2 - 20, H/2 - 20, 40, 40); else { g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 6; for(i = 0; i < 2; i++){ g.beginPath(); g.moveTo(W/2 - 16, H/2); g.lineTo(W/2 - 5, H/2); g.moveTo(W/2 + 5, H/2); g.lineTo(W/2 + 16, H/2); g.moveTo(W/2, H/2 - 16); g.lineTo(W/2, H/2 - 5); g.moveTo(W/2, H/2 + 5); g.lineTo(W/2, H/2 + 16); g.stroke(); g.strokeStyle = hc; g.lineWidth = 3; } }
  // Dom's face and health
  g.fillStyle = 'rgba(10,14,8,.7)'; rr(10, 10, 262, 72, 16); g.fill();
  g.save(); g.beginPath(); g.arc(46, 46, 31, 0, 7); g.clip(); g.fillStyle = '#4a6a2c'; g.fillRect(10, 10, 80, 80);
  var fi = IMG['dom-faces'], f = P.hp < 30 && S.face === 0 ? 3 : S.face; if(fi){ var q = fi.width/2; g.drawImage(fi, (f % 2)*q + q*.2, (f/2|0)*q + q*.02, q*.6, q*.6, 15, 15, 62, 62); } g.restore();
  g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.beginPath(); g.arc(46, 46, 31, 0, 7); g.stroke();
  g.fillStyle = '#31180f'; rr(88, 34, 170, 24, 8); g.fill(); g.fillStyle = P.hp > 50 ? '#5ad84a' : P.hp > 25 ? '#ffc21c' : '#ff4a3a'; if(P.hp > 0){ rr(88, 34, Math.max(16, 170*P.hp/100), 24, 8); g.fill(); } text(Math.ceil(P.hp) + '', 173, 53, 18, '#fff');
  text('DOM', 88, 28, 15, '#ffd84a', 'left');
  // what is left
  g.fillStyle = 'rgba(10,14,8,.7)'; rr(W - 232, 10, 222, 44, 14); g.fill(); text('Fluffies left: ' + S.mobs.length, W - 121, 40, 20, '#fff');
  if(S.boss && S.boss.awake){ g.fillStyle = 'rgba(10,14,8,.7)'; rr(300, 10, 360, 44, 14); g.fill(); text(S.boss.T.name, 480, 29, 17, '#ff9ad5'); g.fillStyle = '#3a1230'; rr(314, 35, 332, 12, 6); g.fill(); g.fillStyle = '#ff5ab0'; rr(314, 35, Math.max(12, 332*S.boss.hp/S.boss.max), 12, 6); g.fill(); }
  // arrow to the nearest fluffy when few are left
  if(S.mobs.length && (S.mobs.length <= 4 || !S.mobs.some(function(e){ return e.awake; }))){ var n = null, nd = 1e9; S.mobs.forEach(function(e){ var d = S.field ? S.field[Math.floor(e.z/CS)*S.map.w + Math.floor(e.x/CS)] : 0; if(d >= 0 && d < nd){ nd = d; n = e; } });
    if(n){ var tx = n.x, tz = n.z; if(S.field && !n.see){ var cx = Math.floor(P.x/CS), cz = Math.floor(P.z/CS), M = S.map, tf = new Int16Array(0); tx = n.x; tz = n.z; }
      var a = Math.atan2(tx - P.x, -(tz - P.z)) + P.yaw; g.save(); g.translate(W/2, 96); g.rotate(a); g.fillStyle = '#ffd84a'; g.strokeStyle = 'rgba(10,14,8,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -20); g.lineTo(14, 12); g.lineTo(0, 5); g.lineTo(-14, 12); g.closePath(); g.stroke(); g.fill(); g.restore(); text('nearest fluffy', W/2, 134, 13, '#ffd84a'); } }
  // weapons
  var x0 = W/2 - S.guns*31;
  for(i = 0; i < S.guns; i++){ var x = x0 + i*62, cur = i === S.w, emp = S.ammo[i] === 0; g.globalAlpha = emp ? .4 : 1; g.fillStyle = cur ? 'rgba(255,216,74,.92)' : 'rgba(10,14,8,.7)'; rr(x + 3, 496, 56, 58, 10); g.fill();
    if(i === 5){ if(IMG['icon-sniper']) g.drawImage(IMG['icon-sniper'], x + 11, 498, 40, 40); else { g.save(); g.translate(x + 31, 520); g.rotate(-.35); g.fillStyle = '#7a4a22'; g.fillRect(-20, -1, 16, 8); g.fillStyle = '#3a3f48'; g.fillRect(-6, -2, 28, 5); g.fillRect(-8, -9, 16, 5); g.fillStyle = '#49c8ff'; g.fillRect(-10, -9, 3, 5); g.strokeStyle = '#111'; g.lineWidth = 1.5; g.strokeRect(-20, -2, 42, 8); g.restore(); } }
    else if(!icon(ICON[i], x + 31, 518, 40)) text(WEAPONS[i].name.split(' ')[0], x + 31, 522, 12, '#fff'); text(S.ammo[i] < 0 ? '\u221E' : S.ammo[i] + '', x + 31, 550, 15, cur ? '#1a1a1a' : '#fff'); if(!touch) text(i + 1 + '', x + 12, 510, 11, cur ? '#1a1a1a' : '#cfd8c0'); g.globalAlpha = 1; }
  if(touch){
    g.globalAlpha = .55; g.fillStyle = firing ? '#ff5a3a' : '#c8281c'; g.beginPath(); g.arc(FIRE.x, FIRE.y, FIRE.r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.globalAlpha = .9; text('FIRE', FIRE.x, FIRE.y + 9, 26, '#fff');
    if(S.w === 5){ g.globalAlpha = .55; g.fillStyle = S.zoom ? '#49c8ff' : '#1c3a4a'; g.beginPath(); g.arc(ZOOM.x, ZOOM.y, ZOOM.r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.globalAlpha = .9; text('ZOOM', ZOOM.x, ZOOM.y + 6, 17, '#fff'); }
    if(S.guns > 1){ g.globalAlpha = .55; g.fillStyle = '#2b4a1c'; g.beginPath(); g.arc(SWAP.x, SWAP.y, SWAP.r, 0, 7); g.fill(); g.stroke(); g.globalAlpha = .9; text('SWAP', SWAP.x, SWAP.y + 6, 17, '#fff'); }
    g.globalAlpha = .4; var sx = stick ? stick.ox : 130, sy = stick ? stick.oy : 430; g.fillStyle = '#000'; g.beginPath(); g.arc(sx, sy, 70, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = .7; g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + (stick ? stick.x*55 : 0), sy + (stick ? stick.y*55 : 0), 30, 0, 7); g.fill(); g.globalAlpha = 1;
    if(!stick && S.t < 8) text('MOVE', 130, 438, 16, '#222');
  }
  if(S.bigT > 0){ g.globalAlpha = Math.min(1, S.bigT*2); text(S.big, W/2, 200, 40, '#ffd84a'); g.globalAlpha = 1; }
  if(S.msgT > 0){ g.font = 'bold 22px Trebuchet MS, system-ui, sans-serif'; var w = g.measureText(S.msg).width + 40; g.fillStyle = 'rgba(10,14,8,.8)'; rr(W/2 - w/2, 150 - (S.bigT > 0 ? 90 : 0), w, 36, 18); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(S.msg, W/2, 175 - (S.bigT > 0 ? 90 : 0)); }
  if(!touch && !locked && S.t < 6 && !S.story) text('WASD to move, mouse to aim, click to shoot, 1-6 to change weapon', W/2, 470, 17, '#fff');
}
function render(){
  var P = S.P, sh = S.shake > 0 ? S.shake*.5 : 0;
  cam.position.set(P.x + rnd(-sh, sh), 1.6 + Math.sin(P.bob)*.05 + rnd(-sh, sh), P.z); cam.rotation.set(P.pitch, P.yaw, 0);
  var G = VW[S.w], h = G.userData.home, drop = S.swap > 0 ? S.swap*2 : 0;
  G.position.set(h.x + Math.cos(P.bob*.5)*.012, h.y + Math.abs(Math.sin(P.bob*.5))*.014 - drop, h.z + S.kick*.07); G.rotation.y = .14; G.rotation.x = S.kick*.09 + (S.w === 2 && S.cd > .5 ? -(S.cd - .5)*2 : 0);
  if(flash.visible){ flash.scale.setScalar(rnd(.3, .45)); flash.material.rotation = rnd(0, 6); }
  var fov = S.zoom ? 20 : 72; if(cam.fov !== fov){ cam.fov = fov; cam.updateProjectionMatrix(); }
  renderer.clear(); renderer.render(scene, cam); renderer.clearDepth(); if(!S.story && !S.zoom) renderer.render(vscene, vcam);
}
function loop(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts; resize();
  if(S){ if(running) update(dt); if(S){ render(); drawHud(); } }
  requestAnimationFrame(loop);
}
function gallery(types, dist, angry){ S.mobs.slice().forEach(function(e){ scene.remove(e.m.g); }); S.mobs = []; S.frozen = true; types.forEach(function(t, i){ var e = spawn(t, S.P.x + dist, S.P.z + (i - (types.length - 1)/2)*dist*.42, 0); e.m.g.rotation.y = e.ry = -1.5708; if(angry) e.m.face.material = e.m.angry; }); }
window.__dom = {gallery:gallery, start:start, state:function(){ return S; }, step:function(dt){ update(dt); }, fire:fire, gun:setGun, levels:LEVELS.length, look:function(x, y){ look.x += x; look.y += y; }, hold:function(v){ firing = v; }, key:function(k, v){ keys[k] = v; }, menu:menu};
menu(); requestAnimationFrame(loop);
})();
