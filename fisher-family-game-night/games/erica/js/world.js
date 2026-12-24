// Erica: Hometown Hero - the living 3D world: walking, driving and flying around a town, the family, neighbours, and the ten powers.
(function(){
'use strict';
var T = THREE, E = window.E, G = E.gfx, P = E.plan, TW = E.towns, $ = E.$;
var W = E.world = {};
E.POWERS = [
  {id:'speed', n:'Super Speed', d:'Dash across town in seconds. Press it to switch speed on and off.'},
  {id:'strength', n:'Super Strength', d:'Lift cars, tractors and fallen trees. Press it next to something heavy.'},
  {id:'flight', n:'Flight', d:'Take off and soar. Up and Down buttons change your height.'},
  {id:'fixit', n:'Fix-It Beam', d:'Repairs anything broken nearby. Press it and stay close until it is fixed.'},
  {id:'tele', n:'Telekinesis', d:'Moves things from far away, and tidies a whole mess at once.'},
  {id:'freeze', n:'Freeze Time', d:'Stops everything but Erica for a few seconds.'},
  {id:'weather', n:'Weather Control', d:'Clears a storm, melts snow, or brings rain for the crops.'},
  {id:'green', n:'Green Thumb', d:'Makes gardens and crops grow instantly.'},
  {id:'xray', n:'X-Ray Vision', d:'See through walls to find lost and hidden things.'},
  {id:'shout', n:'Super Mom Shout', d:'Calls the whole family to where Erica is, right now.'}
];
E.power = function(id){ for(var i = 0; i < E.POWERS.length; i++) if(E.POWERS[i].id === id) return E.POWERS[i]; };
E.hasPower = function(id){ return E.S.pow.indexOf(id) >= 0; };
E.OUTFIT = {
  shirt:[0x8d9199, 0xffffff, 0x2f4a7a, 0xf2c400, 0x3a8a5a, 0xe86a9a, 0x7a4ab0, 0x2a2a30], sleeve:[0xba0c2f, 0x8d9199, 0x2f4a7a, 0xffffff, 0xf2c400, 0x3a8a5a, 0xe86a9a, 0x2a2a30],
  pants:[0x2f4a7a, 0x3a3a44, 0x8a6a4a, 0xa7b1b7, 0x4a7a4a, 0x7a2a3a], cape:[0xba0c2f, 0xf2c400, 0x2f5ad0, 0x8a3ab0, 0x2f9a5a, 0xe86a9a, 0xffffff, 0x20b0c0, 0xf07a20, 0x2a2a30]
};
E.outfitLock = function(kind, i){ var need = kind === 'cape' ? [0, 0, 2, 3, 4, 5, 6, 7, 8, 9][i] : kind === 'pants' ? [0, 0, 2, 3, 4, 6][i] : [0, 0, 0, 2, 3, 4, 5, 7][i]; return E.heartLevel().lvl < need ? need : 0; };
// whole outfits (the pictures on the closet cards). 'Everyday' is the raglan shirt and jeans whose colours the player picks.
var JEANS = 0x34507e, JCUFF = 0x5f7dab;
E.LOOKS = [
  {id:'classic', n:'Everyday', need:0},
  {id:'sweater', n:'Cozy sweater', need:0, def:{shirt:0xefe6d2, sleeve:0xefe6d2, lower:0xefe6d2, ribs:0xdccfb4, hem:0xe4d9c0, pants:JEANS, cuff:JCUFF, shoes:0xf5f5f5}},
  {id:'gameday', n:'Game day', need:0, def:{shirt:0xba0c2f, sleeve:0x8d9199, lower:0x8d9199, armStripes:[0xba0c2f, 0xffffff], wrist:0xba0c2f, hem:0x9a0a26, zip:0xe8e8e8, scarf:[0xba0c2f, 0xa7b1b7], pants:JEANS, cuff:JCUFF, shoes:0xf5f5f5}},
  {id:'sundress', n:'Sundress', need:2, def:{shirt:0xc8262e, sleeve:0xc8262e, short:1, skirt:{col:0xc8262e, len:.5, flare:.37}, dots:0xfff0d8, belt:0xa3141e, bow:1, vneck:1, bare:1, sandal:1, shoes:0x9a5a30}},
  {id:'workout', n:'Workout', need:3, def:{shirt:0x8a8d94, sleeve:0x8a8d94, lower:0x8a8d94, zip:0x5a5d64, tee:0xba0c2f, hem:0x7c7f86, pants:0x2a2a30, shoes:0x9da0a8, sole:0xba0c2f}},
  {id:'garden', n:'Gardener', need:4, def:{shirt:0xd96a66, sleeve:0xd96a66, plaid:[0xf6ead8, 0xa83030], apron:{col:0x5f7a3a, pocket:0x4f6a2e, len:.4, stuff:'garden'}, hat:{col:0xe6c878, band:0x3a3a44}, gloves:0xe8dcc0, pants:JEANS, cuff:JCUFF, boot:0x7a5a38, shoes:0x7a5a38}},
  {id:'evening', n:'Evening dress', need:6, def:{shirt:0x1f2a55, sleeve:0x36437a, lower:0x36437a, skirt:{col:0x1f2a55, len:.68, flare:.43}, belt:0x2c3a70, vneck:1, necklace:0xf2c400, bare:1, shoes:0x1f2a55}}
];
E.CAPES = [{id:'cape-long', n:'Long cape', need:0}, {id:'cape-short', n:'Short cape', need:2}, {id:'cape-hood', n:'Hooded cloak', need:5}, {id:'cape-scarf', n:'Hero scarf', need:3}];
E.EXTRAS = [{id:'mask', n:'Mask', need:0}, {id:'tiara', n:'Tiara', need:3}, {id:'heart', n:'Heart badge', need:0}, {id:'star', n:'Star badge', need:4}];
E.needLock = function(need){ return E.heartLevel().lvl < need ? need : 0; };
// old saves have no look / cape style / extras: they read as 0 (the outfit they already had)
E.ericaDef = function(){
  var d = {}, b = G.PEOPLE.erica, o = E.S.outfit, k, look = E.LOOKS[o.look | 0] || E.LOOKS[0];
  for(k in b) d[k] = b[k];
  if(look.def){ for(k in look.def) d[k] = look.def[k]; }
  else { d.shirt = E.OUTFIT.shirt[o.shirt] || b.shirt; d.sleeve = E.OUTFIT.sleeve[o.sleeve] || b.sleeve; d.pants = E.OUTFIT.pants[o.pants] || b.pants; d.cuff = new T.Color(d.pants).lerp(new T.Color(0xffffff), .28).getHex(); }   // rolled jeans cuffs, like her picture
  var hc = E.OUTFIT.cape[o.cape] || E.OUTFIT.cape[0];
  if(o.mask) d.mask = hc; if(o.tiara) d.tiara = 0xf2c400; if(o.badge) d.emblem = {t:o.badge === 2 ? 'star' : 'heart', col:hc === d.shirt ? 0xf2c400 : hc};
  return d;
};
E.dressErica = function(P2){ var o = E.S.outfit; P2.setCape(o.capeOn ? E.OUTFIT.cape[o.cape] : null, o.capeStyle | 0); };

var scene, camera, renderer, sun, hemi, skyMesh, sparks, beam, beacon, wxPts, wxPos, snowPlane, icoTex = {};
var solids = [], plates = [], hash = {}, HS = 8;
var pl = W.pl = {x:0, y:0, z:0, vy:0, yaw:0, fly:false, speedOn:false, ground:true, carry:null, veh:null, moving:false, mode:'walk'};
var cam = W.cam = {yaw:Math.PI, pitch:.35, dist:6.5, fp:false};
W.ents = []; W.npcs = []; W.target = null; W.wx = 'day'; W.sky = 'day'; W.freezeT = 0; W.xray = false; W.time = 0; W.walkMode = false; W.loaded = false;
var chan = null, pcd = {}, followT = 0, vAng = new T.Vector3(), up = new T.Vector3(0, 1, 0), tmpV = new T.Vector3(), decor = [];

W.init = function(){
  var dpr = window.devicePixelRatio || 1;
  renderer = W.renderer = new T.WebGLRenderer({canvas:$('c'), antialias:dpr < 2, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(dpr, 1.6));
  scene = W.scene = new T.Scene(); scene.fog = new T.Fog(0xcfe6fa, 140, 620);
  camera = W.camera = new T.PerspectiveCamera(62, 1, .25, 2400);
  hemi = new T.HemisphereLight(0xffffff, 0x8a9a70, 1.9); scene.add(hemi);
  sun = new T.DirectionalLight(0xfff4e0, 2.2); sun.position.set(60, 120, 40); scene.add(sun);
  var sg = new T.SphereGeometry(1900, 24, 10, 0, Math.PI*2, 0, Math.PI*.535);
  skyMesh = new T.Mesh(sg, new T.MeshBasicMaterial({map:G.sky('day'), side:T.BackSide, fog:false, depthWrite:false, color:0xffffff})); skyMesh.renderOrder = -5; scene.add(skyMesh);
  sparks = W.sparks = new G.Sparks(scene, 320);
  beam = new T.Mesh(new T.CylinderGeometry(.07, .07, 1, 6), new T.MeshBasicMaterial({color:0xffe36a, transparent:true, opacity:.85})); beam.visible = false; scene.add(beam);
  var bg = new T.CylinderGeometry(.5, .5, 60, 8, 1, true); bg.translate(0, 30, 0);
  beacon = new T.Mesh(bg, new T.MeshBasicMaterial({color:0xffd23a, transparent:true, opacity:.28, depthWrite:false, side:T.DoubleSide, fog:false})); beacon.visible = false; scene.add(beacon);
  // rain / snow
  var n = 500; wxPos = new Float32Array(n*3); for(var i = 0; i < n; i++){ wxPos[i*3] = (Math.random() - .5)*60; wxPos[i*3 + 1] = Math.random()*30; wxPos[i*3 + 2] = (Math.random() - .5)*60; }
  var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wxPos, 3));
  wxPts = new T.Points(wg, new T.PointsMaterial({color:0xcfe4ff, size:.22, transparent:true, opacity:.8, depthWrite:false})); wxPts.frustumCulled = false; wxPts.visible = false; scene.add(wxPts);
  snowPlane = new T.Mesh(new T.PlaneGeometry(2800, 2800), new T.MeshLambertMaterial({color:0xffffff, transparent:true, opacity:.86, depthWrite:false})); snowPlane.rotation.x = -Math.PI/2; snowPlane.position.y = .06; snowPlane.visible = false; snowPlane.renderOrder = 1; scene.add(snowPlane);
  W.resize();
};
W.resize = function(){ if(!renderer) return; var w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w/h; camera.fov = w < h ? 78 : 62; camera.updateProjectionMatrix(); };
function ico(n){ if(!icoTex[n]) icoTex[n] = G.icon(n); return icoTex[n]; }
function sprite(icon, s){ var sp = new T.Sprite(new T.SpriteMaterial({map:ico(icon), depthTest:false, fog:false})); sp.scale.setScalar(s || .9); sp.renderOrder = 9; return sp; }

// ---------- sky and weather ----------
var SKIES = {day:{fog:0xcfe6fa, hemi:1.9, sun:2.2, tint:0xffffff}, storm:{fog:0x6f8088, hemi:1.15, sun:.7, tint:0xdde6ea}, sunset:{fog:0xf2a878, hemi:1.5, sun:1.6, tint:0xffe0c8}};
W.setSky = function(n){ W.sky = n; var s = SKIES[n]; skyMesh.material.map = G.sky(n); skyMesh.material.needsUpdate = true; scene.fog.color.set(s.fog); hemi.intensity = s.hemi; sun.intensity = s.sun; sun.color.set(n === 'sunset' ? 0xffc890 : 0xfff4e0); };
// 'day' | 'rain' | 'storm' | 'snow' | 'sunset'
W.setWx = function(w){ W.wx = w; W.setSky(w === 'day' ? 'day' : w === 'sunset' ? 'sunset' : 'storm'); wxPts.visible = w === 'rain' || w === 'storm' || w === 'snow'; wxPts.material.size = w === 'snow' ? .3 : .2; wxPts.material.color.set(w === 'snow' ? 0xffffff : 0xbfd8f4); snowPlane.visible = w === 'snow'; if(w === 'snow'){ scene.fog.color.set(0xdfe6ee); hemi.intensity = 1.7; } };

// ---------- collision ----------
function addHash(s){ var x0 = Math.floor(s.x0/HS), x1 = Math.floor(s.x1/HS), z0 = Math.floor(s.z0/HS), z1 = Math.floor(s.z1/HS); for(var z = z0; z <= z1; z++) for(var x = x0; x <= x1; x++){ var k = x + ',' + z; (hash[k] = hash[k] || []).push(s); } }
function near(x, z){ return hash[Math.floor(x/HS) + ',' + Math.floor(z/HS)]; }
function collide(x, z, feet, r, head){
  head = head || 1.7;
  for(var pass = 0; pass < 2; pass++){
    var cx = Math.floor(x/HS), cz = Math.floor(z/HS);
    for(var gz = cz - 1; gz <= cz + 1; gz++) for(var gx = cx - 1; gx <= cx + 1; gx++){
      var L = hash[gx + ',' + gz]; if(!L) continue;
      for(var i = 0; i < L.length; i++){ var s = L[i];
        if(feet >= s.y1 - .55 || feet + head <= s.y0) continue;
        var nx = E.clamp(x, s.x0, s.x1), nz = E.clamp(z, s.z0, s.z1), dx = x - nx, dz = z - nz, d2 = dx*dx + dz*dz;
        if(d2 >= r*r) continue;
        if(d2 > 1e-8){ var d = Math.sqrt(d2); x = nx + dx/d*r; z = nz + dz/d*r; }
        else { var a = x - s.x0, b = s.x1 - x, c = z - s.z0, e = s.z1 - z, m = Math.min(a, b, c, e); if(m === a) x = s.x0 - r; else if(m === b) x = s.x1 + r; else if(m === c) z = s.z0 - r; else z = s.z1 + r; }
      }
    }
  }
  return [x, z];
}
W.collide = collide;
function tileAt(x, z){ var t = W.town; return TW.tile(t, Math.floor(x/TW.CELL + t.w/2), Math.floor(z/TW.CELL + t.h/2)); }
W.tileAt = tileAt;
function inSolid(x, y, z){ var L = near(x, z); if(!L) return false; for(var i = 0; i < L.length; i++){ var s = L[i]; if(x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && y > s.y0 && y < s.y1) return true; } return false; }
function blockedAt(x, z, r){ var L = near(x, z); if(!L) return false; for(var i = 0; i < L.length; i++){ var s = L[i]; if(s.y0 > 1) continue; if(x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return true; } return false; }
W.blockedAt = blockedAt;
// ground height under a spot for something whose feet are at `feet`; also the ceiling above it
var gr = {y:0, ceil:999};
function groundAt(x, z, feet){
  var g = tileAt(x, z) === 3 ? -.7 : 0, ceil = 999, i, s, L = near(x, z);
  if(L) for(i = 0; i < L.length; i++){ s = L[i]; if(s.home && !s.item) continue; if(x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1){ if(s.y1 <= feet + .55){ if(s.y1 > g) g = s.y1; } else if(s.y0 > feet + .55 && s.y0 < ceil) ceil = s.y0; } }
  for(i = 0; i < plates.length; i++){ s = plates[i]; if(x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
    var py = s.y; if(s.ramp){ var p = s.ramp.ax === 'x' ? x : z; py = s.y*E.clamp((p - s.ramp.a)/(s.ramp.b - s.ramp.a), 0, 1); }
    if(py <= feet + .55){ if(py > g) g = py; } else if(!s.ramp && py < ceil) ceil = py; }
  gr.y = g; gr.ceil = ceil; return gr;
}
W.groundAt = function(x, z, feet){ return groundAt(x, z, feet === undefined ? 0 : feet).y; };
// a free spot close to (x,z)
W.freeSpot = function(x, z, r){ r = r || .6; if(!blockedAt(x, z, r) && tileAt(x, z) !== 3) return {x:x, z:z}; for(var d = 1.5; d < 30; d += 1.5) for(var a = 0; a < 8; a++){ var px = x + Math.cos(a*.785 + d)*d, pz = z + Math.sin(a*.785 + d)*d; if(!blockedAt(px, pz, r) && tileAt(px, pz) !== 3 && tileAt(px, pz) !== -1) return {x:px, z:pz}; } return {x:x, z:z}; };

// ---------- loading a town ----------
W.unload = function(){
  if(!scene) return;
  W.ents.slice().forEach(function(e){ W.removeEnt(e); }); W.npcs.forEach(function(n){ scene.remove(n.P.g); G.dispose(n.P.g); }); W.npcs = [];
  ['Tg', 'h1', 'h2', 'hr'].forEach(function(k){ if(W[k]){ G.dispose(W[k]); W[k] = null; } });
  if(pl.P){ scene.remove(pl.P.g); G.dispose(pl.P.g); pl.P = null; }
  decor = []; solids = []; plates = []; hash = {}; chan = null; beam.visible = false; W.target = null; W.gameShop = null; pl.carry = null; pl.veh = null; pl.fly = false; pl.speedOn = false; W.loaded = false;
  if(W.xray){ W.xray = false; G.setXray(false); } W.freezeT = 0; followT = 0;
};
function yardTown(){ var t = {id:'yard', name:'Your yard', w:12, h:12, tiles:new Uint8Array(144), blds:[{t:'home', x:4, y:4, r:0, c:0}]}; [[1, 1], [9, 2], [2, 9], [10, 9], [0, 5], [6, 0]].forEach(function(p, i){ t.blds.push({t:i % 3 ? 'tree' : 'pine', x:p[0], y:p[1], r:0, c:i}); }); for(var i = 0; i < 12; i++) t.tiles[11*12 + i] = 1; return t; }
W.load = function(id, opt){
  opt = opt || {}; W.unload(); W.walkMode = id === 'yard';
  var town = W.town = id === 'yard' ? yardTown() : TW.get(id); W.id = id;
  var Tb = W.T = TW.build(town); W.Tg = Tb.group; scene.add(W.Tg);
  var hp = Tb.home || {x:0, z:0}; W.lot = hp;
  var H = W.home = P.build(P.get(), hp.x, hp.z); W.h1 = H.l1; W.h2 = H.l2; W.hr = H.roof; scene.add(H.l1); scene.add(H.l2); scene.add(H.roof);
  solids = Tb.solids.concat(H.solids); plates = H.plates; hash = {}; solids.forEach(addHash);
  W.half = {x:town.w*TW.CELL/2 + 70, z:town.h*TW.CELL/2 + 70};
  // Erica
  pl.P = G.person(E.ericaDef()); E.dressErica(pl.P); scene.add(pl.P.g);
  var ddx = H.door.x - H.door.ix, ddz = H.door.z - H.door.iz, ddl = Math.hypot(ddx, ddz) || 1;
  var sp = opt.inside ? {x:H.door.ix, z:H.door.iz} : W.freeSpot(H.door.x + ddx/ddl*3, H.door.z + ddz/ddl*3, .5);
  pl.x = sp.x; pl.z = sp.z; pl.y = 0; pl.vy = 0; pl.yaw = Math.atan2(ddx, ddz); cam.yaw = pl.yaw + Math.PI; cam.pitch = .22; cam.fp = !!E.S.fp; cam.k = 1;
  // vehicles
  var vp = W.freeSpot(hp.x + 10, hp.z + 8.5, 2.2); W.van = W.addEnt({prop:'van', x:vp.x, z:vp.z, yaw:0, veh:1, heavy:1, liftable:1, rad:2.2, keep:1});
  if(!W.walkMode){
    var A = Tb.anchors, k;
    (A.school || []).slice(0, 1).forEach(function(a){ var p = W.freeSpot(a.front.x + a.dir.z*11, a.front.z - a.dir.x*11 + a.dir.z*0, 3); W.addEnt({prop:'bus', x:p.x, z:p.z, yaw:Math.atan2(a.dir.z, -a.dir.x), heavy:1, liftable:1, rad:3.2, keep:1, name:'bus'}); });
    (A.barn || []).slice(0, 3).forEach(function(a){ var p = W.freeSpot(a.front.x + a.dir.x*3, a.front.z + a.dir.z*3, 2.5); W.addEnt({prop:'tractor', x:p.x, z:p.z, yaw:Math.atan2(a.dir.x, a.dir.z) + .6, heavy:1, liftable:1, rad:2.2, keep:1, name:'tractor', veh:1}); });
    (A.farmhouse || []).forEach(function(a, i){ if(i % 4 !== 1) return; var p = W.freeSpot(a.front.x + a.dir.z*5.5 + a.dir.x*2, a.front.z - a.dir.x*5.5 + a.dir.z*2, 2.2); W.addEnt({prop:'pickup', x:p.x, z:p.z, yaw:Math.atan2(a.dir.x, a.dir.z), heavy:1, liftable:1, rad:2.3, keep:1, veh:1}); });
    // neighbours
    var spots = {farmer:['elevator', 'barn'], teacher:['school', 'college'], mail:['shop', 'farmhouse'], cook:['diner', 'shop'], busdriver:['school', 'firestation'], mayor:['shop', 'church', 'firestation']}, used = 0;
    for(k in spots){ var a2 = null; spots[k].some(function(tp, j){ var L = A[tp]; if(L && L.length){ a2 = L[(used + j) % L.length]; return true; } return false; }); used++;
      var q = a2 ? W.freeSpot(a2.front.x + (used % 3 - 1)*2.2, a2.front.z + (used % 2)*1.5, .5) : W.freeSpot(hp.x + 20 + used*3, hp.z + 16, .5);
      addNpc(k, q.x, q.z, false); }
    gameShop(A, hp);
  }
  // the family
  ['gideon', 'claire', 'caleb', 'corbin'].forEach(function(id2, i){ var c = H.free.length ? H.free[(i*7 + 3) % H.free.length] : {x:H.door.x + i - 1.5, z:H.door.z + 1}; addNpc(id2, c.x, c.z, true); });
  W.setWx('day'); W.loaded = true; pl.inside = 0;
  if(E.Q) E.Q.onLoad();
  W.syncHud(); pl.P.g.position.set(pl.x, pl.y, pl.z); pl.P.g.rotation.y = pl.yaw; updateCamera(0);
};
// Uncle Courtnee's Game Shop: the first Main Street shop gets his sign (a little stand by Erica's house if the town has no shop), and he stands out front.
var signTex = null;
function shopSign(){
  if(signTex) return signTex;
  var c = document.createElement('canvas'); c.width = 512; c.height = 96; var x = c.getContext('2d');
  x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, 512, 96); x.strokeStyle = '#ba0c2f'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 84);
  x.fillStyle = '#ba0c2f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 21px "Trebuchet MS", "Segoe UI", sans-serif'; x.fillText('UNCLE COURTNEE\u2019S', 256, 30);
  x.fillStyle = '#2b2f36'; x.font = 'bold 37px "Trebuchet MS", "Segoe UI", sans-serif'; x.fillText('GAME SHOP', 256, 63);
  [[40, 48, '#ba0c2f'], [472, 48, '#2f5ad0']].forEach(function(d){ x.fillStyle = '#fff'; x.strokeStyle = d[2]; x.lineWidth = 4; x.beginPath(); x.rect(d[0] - 17, d[1] - 17, 34, 34); x.fill(); x.stroke(); x.fillStyle = d[2]; [[-8, -8], [8, 8], [0, 0], [-8, 8], [8, -8]].forEach(function(q){ x.beginPath(); x.arc(d[0] + q[0], d[1] + q[1], 3.4, 0, 7); x.fill(); }); });
  signTex = new T.CanvasTexture(c); signTex.colorSpace = T.SRGBColorSpace; signTex.anisotropy = 4; return signTex;
}
var signMat = null, signGeo = null;
function gameShop(A, hp){
  var a = A.shop && A.shop[0], g = new T.Group(), pos, yaw, stand;
  if(!signMat){ signMat = new T.MeshBasicMaterial({map:shopSign()}); signGeo = new T.PlaneGeometry(1, 1); signGeo.userData.shared = true; }
  var sign = new T.Mesh(signGeo, signMat);
  if(a){ yaw = Math.atan2(a.dir.x, a.dir.z); g.position.set(a.cx, 0, a.cz); g.rotation.y = yaw; sign.scale.set(6.4, 1.2, 1); sign.position.set(0, 4.25, 4.5);
    stand = {x:a.cx + a.dir.x*6.9 + a.dir.z*1.7, z:a.cz + a.dir.z*6.9 - a.dir.x*1.7}; }
  else { var q = W.freeSpot(hp.x - 13, hp.z + 11, 1.6); yaw = 0; g.position.set(q.x, 0, q.z); g.add(G.prop('booth', 0x2f5ad0)); sign.scale.set(2.4, .45, 1); sign.position.set(0, 2.72, .62); stand = {x:q.x + 1.9, z:q.z + .9}; }
  g.add(sign);
  // a big die and a stack of game boxes by the door
  g.add(G.one(function(b){ var ox = a ? 2.9 : -1.6, oz = a ? 5.5 : .9;
    b.box('plain', 0xffffff, ox, .3, oz, .6, .6, .6); [[0, 0], [-.17, .17], [.17, -.17]].forEach(function(d){ b.sph('plain', 0xba0c2f, ox + d[0], .3 + d[1], oz + .3, .06, 1, 1, .4); b.sph('plain', 0x2f5ad0, ox + d[0], .6, oz + d[1], .06, 1, .4, 1); });
    b.box('plain', 0x2f5ad0, ox - .1, .68, oz, .5, .14, .36, 0, .2); b.box('plain', 0xf2c400, ox - .05, .82, oz, .46, .12, .34, 0, -.25); b.box('plain', 0x3a8a5a, ox - .1, .95, oz, .42, .12, .3, 0, .1); }));
  W.Tg.add(g);
  var p = W.freeSpot(stand.x, stand.z, .4), n = addNpc('courtnee', p.x, p.z, false); n.yaw = yaw; n.shop = {x:p.x, z:p.z, yaw:yaw};
  W.gameShop = {x:g.position.x, z:g.position.z};
  if(Math.random() < .28) W.courtneeVisit(true);
}
// he drops by the house sometimes
W.courtneeVisit = function(on){
  var n = W.npc('courtnee'); if(!n) return; var H = W.home, p;
  if(on){ var dx = H.door.x - H.door.ix, dz = H.door.z - H.door.iz, l = Math.hypot(dx, dz) || 1; p = W.freeSpot(H.door.x + dx/l*2.2 - dz/l*1.8, H.door.z + dz/l*2.2 + dx/l*1.8, .4); n.yaw = Math.atan2(dx, dz); }
  else { p = n.shop; n.yaw = n.shop.yaw; }
  n.x = p.x; n.z = p.z; n.y = 0; n.home = {x:p.x, z:p.z}; n.visiting = !!on; n.P.g.position.set(n.x, 0, n.z); if(n.P.apron) n.P.apron.visible = !on;   // the apron stays at the shop
};
function addNpc(id, x, z, fam){
  var Pm = G.person(id), n = {id:id, P:Pm, x:x, y:0, z:z, yaw:Math.random()*6, fam:fam, state:'idle', wait:1 + Math.random()*5, path:null, home:{x:x, z:z}, speed:fam ? (id === 'gideon' ? 1.5 : 2) : 1.2, mark:null, moving:false};
  Pm.g.position.set(x, 0, z); scene.add(Pm.g); W.npcs.push(n); return n;
}
W.npc = function(id){ for(var i = 0; i < W.npcs.length; i++) if(W.npcs[i].id === id) return W.npcs[i]; return null; };
W.setMark = function(n, icon){ if(n.mark){ n.P.g.remove(n.mark); n.mark.material.dispose(); n.mark = null; } if(icon){ n.mark = sprite(icon, .8); n.mark.position.y = n.P.h + .75; n.P.g.add(n.mark); } };
W.placeNpc = function(n, x, z){ var p = W.freeSpot(x, z, .4); n.x = p.x; n.z = p.z; n.y = 0; n.path = null; n.state = 'stay'; n.home = {x:p.x, z:p.z}; };

// ---------- entities ----------
// def: {prop, arg, x, y, z, yaw, liftable, heavy, rad, broken, mess, plot, hidden, run, scale, keep}
W.addEnt = function(d){
  var e = {}; for(var k in d) e[k] = d[k];
  e.mesh = G.prop(d.prop, d.arg); if(d.scale) e.mesh.scale.setScalar(d.scale);
  e.y = d.y === undefined ? W.groundAt(d.x, d.z, d.gy || 0) : d.y; e.yaw = d.yaw || 0; e.rad = d.rad || .6;
  e.mesh.position.set(e.x, e.y, e.z); e.mesh.rotation.y = e.yaw; if(d.hidden) e.mesh.visible = W.xray;
  scene.add(e.mesh); W.ents.push(e); return e;
};
W.removeEnt = function(e){ var i = W.ents.indexOf(e); if(i >= 0) W.ents.splice(i, 1); if(pl.carry === e) pl.carry = null; if(pl.veh === e) pl.veh = null; if(e.mesh){ scene.remove(e.mesh); G.dispose(e.mesh); } if(e.extra){ scene.remove(e.extra); G.dispose(e.extra); } e.dead = true; };
function dist2(a, b){ var dx = a.x - b.x, dz = a.z - b.z; return dx*dx + dz*dz; }
W.dist = function(a, b){ return Math.sqrt(dist2(a, b)); };

// ---------- where things are ("location specs" used by the story) ----------
function hsh(i){ var x = Math.sin((i + 1)*127.1 + W.town.w*3.7)*43758.5453; return x - Math.floor(x); }
function tilePick(code, i){
  var t = W.town, list = [], x, y; for(y = 1; y < t.h - 1; y++) for(x = 1; x < t.w - 1; x++) if(t.tiles[y*t.w + x] === code) list.push(y*t.w + x);
  if(!list.length) return null; var c = list[Math.floor(hsh(i)*list.length)]; x = c % t.w; y = (c - x)/t.w; return {x:(x + .5 - t.w/2)*TW.CELL, y:0, z:(y + .5 - t.h/2)*TW.CELL};
}
W.loc = function(spec, i){
  i = i || 0; var A = W.T.anchors, H = W.home, pr = spec.split(':'), k = pr[0], arg = pr[1], a, p;
  var fallback = function(){ var q = W.freeSpot(H.door.x, H.door.z + 3, .6); return {x:q.x, y:0, z:q.z}; };
  if(k === 'home.front'){ p = W.freeSpot(H.door.x + (hsh(i) - .5)*3, H.door.z + (hsh(i + 9) - .5)*3, .6); return {x:p.x, y:0, z:p.z}; }
  if(k === 'home.yard'){ p = W.freeSpot(W.lot.x + (hsh(i) - .5)*18, W.lot.z + 9 + hsh(i + 5)*2.5, .7); return {x:p.x, y:0, z:p.z}; }
  if(k === 'home.in'){ if(!H.free.length) return fallback(); a = H.free[Math.floor(hsh(i + (arg ? +arg : 0))*H.free.length)]; return {x:a.x, y:0, z:a.z, inside:1}; }
  if(k === 'home.item'){ var L = H.items[arg]; if(!L || !L.length) return W.loc('home.in', i + 3); a = L[i % L.length]; if(a.l !== 0){ return {x:a.x, y:a.y, z:a.z, inside:1, on:1}; }
    // stand-in-front spot: the nearest free cell
    var best = null, bd = 1e9; H.free.forEach(function(c){ var d = (c.x - a.x)*(c.x - a.x) + (c.z - a.z)*(c.z - a.z); if(d < bd){ bd = d; best = c; } }); return best ? {x:best.x, y:0, z:best.z, inside:1, item:a} : fallback(); }
  if(k === 'b' || k === 'top'){
    var names = arg.split('|'), found = null; names.some(function(nm){ if(nm === 'home'){ found = {front:{x:H.door.x, z:H.door.z}, top:{x:W.lot.x, y:(H.has2 ? 2 : 1)*P.LH, z:W.lot.z}}; return true; } if(A[nm] && A[nm].length){ found = A[nm][i % A[nm].length]; return true; } return false; });
    if(!found){ var tall = null; for(var t in A) A[t].forEach(function(q){ if(!tall || q.h > tall.h) tall = q; }); found = tall; }
    if(!found) return k === 'top' ? {x:W.lot.x, y:(H.has2 ? 2 : 1)*P.LH, z:W.lot.z} : fallback();
    if(k === 'top') return {x:found.top.x, y:found.top.y, z:found.top.z};
    p = W.freeSpot(found.front.x, found.front.z, .6); return {x:p.x, y:0, z:p.z};
  }
  if(k === 'main') return W.loc('b:shop|diner|church|school', i);
  if(k === 'park') return W.loc('b:shelter|playground|ballfield|garden', i);
  if(k === 'road' || k === 'field' || k === 'lawn'){ a = tilePick(k === 'road' ? 1 : k === 'field' ? 2 : 0, i); if(!a) return fallback(); if(k !== 'field'){ p = W.freeSpot(a.x, a.z, 1); a.x = p.x; a.z = p.z; } return a; }
  if(k === 'player') return {x:pl.x, y:0, z:pl.z};
  if(k === 'away'){ // a clear spot on the ground a short walk (about 30 m) from another place
    var base = W.loc(spec.slice(5), i), best2 = null;
    for(var tr = 0; tr < 16 && !best2; tr++){ var ang = hsh(i + tr*3)*6.283, dd2 = 30 - (tr >> 2)*5, qx = base.x + Math.cos(ang)*dd2, qz = base.z + Math.sin(ang)*dd2, tt = tileAt(qx, qz); if(tt === -1 || tt === 3 || tt === 5 || blockedAt(qx, qz, 2.5) || P.insideAt(H, qx, qz)) continue; best2 = {x:qx, y:0, z:qz}; }
    if(!best2){ p = W.freeSpot(base.x + 14, base.z + 6, 1); best2 = {x:p.x, y:0, z:p.z}; }
    return best2; }
  if(k === 'npc'){ a = W.npc(arg); return a ? {x:a.x, y:a.y, z:a.z} : fallback(); }
  return fallback();
};
// n spots in a ring around p
W.ring = function(p, n, r, i){ var a = i/n*Math.PI*2 + hsh(i)*.8, d = r*(.5 + hsh(i + 31)*.5), q = p.inside ? W.loc('home.in', i + 11) : W.freeSpot(p.x + Math.cos(a)*d, p.z + Math.sin(a)*d, .5); return {x:q.x, y:p.inside ? 0 : (p.y > 1 ? p.y : 0), z:q.z, inside:p.inside}; };

// ---------- HUD ----------
W.syncHud = function(){
  var hl = E.heartLevel(); $('hlvl').textContent = 'Heart ' + hl.lvl; $('hbar').style.width = Math.round(hl.frac*100) + '%';
  var hud = $('hud'); hud.classList.toggle('haspow', E.S.pow.length > 0 && !W.walkMode);
  if(E.S.pow.length && !E.hasPower(E.S.sel)) E.S.sel = E.S.pow[0];
  if(E.S.sel) $('powimg').src = 'sprites/icon/' + E.S.sel + '.webp';
  $('bCam').firstChild.nodeValue = cam.fp ? '\uD83D\uDC64' : '\uD83D\uDC41';
};
W.addHeart = function(n){ var b = E.heartLevel().lvl; E.S.heart += n; E.saveNow(); var a = E.heartLevel().lvl; W.syncHud(); if(a > b){ E.sfx('fanfare'); E.ui.toast('\u2665 Heart level ' + a + '! New things in Erica\'s Closet.', 3200); } else E.sfx('heart'); sparks.burst(pl.x, pl.y + 1.8, pl.z, 14, 0xff6a8a, 2.5); };
var lastAct = '';
function setAct(label){ if(label === lastAct) return; lastAct = label; $('actlbl').textContent = label || ''; $('bAct').classList.toggle('off', !label); }

// ---------- player ----------
function angLerp(a, b, t){ var d = ((b - a + Math.PI) % (Math.PI*2) + Math.PI*2) % (Math.PI*2) - Math.PI; return a + d*t; }
W.setCam = function(fp){ cam.fp = fp; E.S.fp = fp ? 1 : 0; E.saveNow(); W.syncHud(); };
function enterVeh(v){ if(pl.carry) return; pl.veh = v; v.speed = 0; pl.fly = false; cam.yaw = v.yaw; E.sfx('engine'); E.ui.toast('Driving! Stick steers. Action button gets out.'); }
function exitVeh(){ var v = pl.veh; pl.veh = null; var p = W.freeSpot(v.x + Math.cos(v.yaw)*2.4, v.z - Math.sin(v.yaw)*2.4, .5); pl.x = p.x; pl.z = p.z; pl.y = 0; }
function pick(e){ if(e.heavy && !E.hasPower('strength')){ E.ui.toast('Too heavy... for now!'); E.sfx('no'); return; } pl.carry = e; e.carried = true; e.flyTo = null; E.sfx('pick'); if(e.heavy) sparks.burst(e.x, e.y + 1, e.z, 12, 0xffe36a, 3); if(E.Q) E.Q.onPick(e); }
function drop(thrown){
  var e = pl.carry; if(!e) return; pl.carry = null; e.carried = false;
  var d = (e.heavy ? e.rad + 1.2 : 1) + (thrown ? 7 : 0), p = W.freeSpot(pl.x + Math.sin(pl.yaw)*d, pl.z + Math.cos(pl.yaw)*d, Math.min(1.2, e.rad));
  e.x = p.x; e.z = p.z; e.y = Math.max(W.groundAt(p.x, p.z, pl.y), pl.fly ? W.groundAt(p.x, p.z, 0) : -1); e.mesh.rotation.set(0, e.yaw, 0);
  E.sfx(thrown ? 'whoosh' : 'drop'); if(E.Q) E.Q.onDrop(e);
}
W.dropCarry = function(){ if(pl.carry){ var e = pl.carry; pl.carry = null; e.carried = false; return e; } };
function interact(){
  var c = E.Q && !W.walkMode ? E.Q.interact() : null; if(c) return c;
  if(pl.veh) return {label:'Get out', fn:exitVeh};
  if(pl.carry) return {label:pl.carry.heavy ? 'Set down' : 'Drop', fn:function(){ drop(false); }};
  var best = null, bd = 9, i, e, d, be = null, bd2 = 1e9;
  for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(e.carried || (e.hidden && !W.xray)) continue; if(!(e.liftable || e.veh)) continue; d = Math.sqrt(dist2(e, pl)) - e.rad - (e.keep ? 0 : 1); if(d < 1.5 && d < bd2 && Math.abs(e.y - pl.y) < 2.5){ bd2 = d; be = e; } }
  for(i = 0; i < W.npcs.length; i++){ var n = W.npcs[i]; if(n.hiddenNpc) continue; d = dist2(n, pl); if(d < bd && Math.abs(n.y - pl.y) < 2){ bd = d; best = n; } }
  if(best && !(be && !be.keep)) return {label:'Talk', fn:function(){ if(E.Q) E.Q.talk(best); }};
  if(be){ if(be === W.van || (be.veh && !E.hasPower('strength'))) return {label:'Drive', fn:function(){ enterVeh(be); }}; return {label:be.heavy ? 'Lift' : 'Pick up', fn:function(){ pick(be); }}; }
  return null;
}
function updatePlayer(dt){
  var I = E.inp; cam.yaw -= I.lx; cam.pitch += I.ly; I.lx = I.ly = 0;
  if(I.zoom){ cam.dist = E.clamp(cam.dist + I.zoom, 3.5, 16); I.zoom = 0; }
  cam.pitch = cam.fp ? E.clamp(cam.pitch, -1.2, 1.2) : E.clamp(cam.pitch, -.12, 1.35);
  var fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  if(pl.veh){ drive(dt, I); return; }
  var mx = rx*I.mx + fx*(-I.my), mz = rz*I.mx + fz*(-I.my), len = Math.hypot(mx, mz), hl = E.heartLevel().lvl;
  pl.moving = len > .12;
  var g0 = groundAt(pl.x, pl.z, pl.y), wade = g0.y < -.3 && !pl.fly;
  var speed = pl.fly ? (pl.speedOn ? 26 : 12) : (pl.speedOn ? 15 + hl*.4 : 5.2); if(wade) speed *= .55; if(pl.carry && pl.carry.heavy) speed *= .8;
  var nx = pl.x + mx*speed*dt, nz = pl.z + mz*speed*dt, r = collide(nx, nz, pl.y, .35); nx = E.clamp(r[0], -W.half.x, W.half.x); nz = E.clamp(r[1], -W.half.z, W.half.z);
  var prevY = pl.y, g;
  if(pl.fly){
    var v = (I.jump ? 1 : 0) - (I.down ? 1 : 0); pl.y += v*(pl.speedOn ? 14 : 9)*dt; g = groundAt(nx, nz, Math.max(prevY, pl.y));
    if(pl.y <= g.y){ pl.y = g.y; if(I.down && g.y <= .01 + 0 || (I.down && v < 0)){ pl.fly = false; E.sfx('drop'); } }
    if(pl.y > 160) pl.y = 160; I.hit('jump'); I.hit('down');
  } else {
    if(I.hit('jump')){ if(pl.ground){ pl.vy = 7.6; pl.ground = false; E.sfx('jump'); } else if(E.hasPower('flight') && !W.walkMode){ pl.fly = true; pl.vy = 0; E.sfx('whoosh'); } }
    I.hit('down');
    pl.vy -= 22*dt; pl.y += pl.vy*dt; g = groundAt(nx, nz, prevY);
    if(pl.y <= g.y){ pl.y = g.y; pl.vy = 0; pl.ground = true; } else pl.ground = pl.y - g.y < .08 && pl.vy <= 0;
  }
  if(g.ceil < 900 && pl.y + 1.8 > g.ceil){ pl.y = Math.max(g.y, g.ceil - 1.8); if(pl.vy > 0) pl.vy = 0; }
  pl.x = nx; pl.z = nz;
  if(cam.fp) pl.yaw = cam.yaw; else if(pl.moving) pl.yaw = angLerp(pl.yaw, Math.atan2(mx, mz), Math.min(1, dt*12));
  if(pl.moving && pl.ground && !pl.fly){ pl.stepT = (pl.stepT || 0) - dt*(pl.speedOn ? 2.2 : 1); if(pl.stepT <= 0){ pl.stepT = .32; E.sfx('step'); } }
  if(pl.speedOn && pl.moving && Math.random() < .5) sparks.burst(pl.x, pl.y + .3, pl.z, 1, 0xffe36a, 1, .5);
}
function drive(dt, I){
  var v = pl.veh, max = v.prop === 'tractor' ? 9 : 19;
  v.speed += (-I.my)*14*dt; v.speed *= (1 - Math.min(1, dt*(Math.abs(I.my) > .1 ? .35 : 1.6))); v.speed = E.clamp(v.speed, -6, max);
  v.yaw -= I.mx*dt*1.9*E.clamp(v.speed/5, -1, 1);
  var nx = v.x + Math.sin(v.yaw)*v.speed*dt, nz = v.z + Math.cos(v.yaw)*v.speed*dt, r = collide(nx, nz, 0, 1.5);
  if(Math.abs(r[0] - nx) + Math.abs(r[1] - nz) > .02) v.speed *= .5;
  if(tileAt(r[0], r[1]) === 3){ r[0] = v.x; r[1] = v.z; v.speed = 0; }
  v.x = E.clamp(r[0], -W.half.x, W.half.x); v.z = E.clamp(r[1], -W.half.z, W.half.z); v.y = 0;
  pl.x = v.x; pl.z = v.z; pl.y = 0; pl.yaw = v.yaw; pl.moving = false;
  if(Math.abs(v.speed) > 1) cam.yaw = angLerp(cam.yaw, v.yaw, Math.min(1, dt*2.2));
  if(Math.abs(v.speed) > 2 && Math.random() < dt*5) E.sfx('engine');
  I.hit('jump'); I.hit('down');
}
function updateCamera(dt){
  var hy = pl.P.h*.93, inside = P.insideAt(W.home, pl.x, pl.z), under = inside && pl.y < (W.home.has2 ? 2 : 1)*P.LH - .3; pl.inside = under ? (pl.y > 1.6 ? 2 : 1) : 0;
  var fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  if(cam.fp && !pl.veh){
    camera.position.set(pl.x + fx*.12, pl.y + hy + (pl.fly ? .35 : 0), pl.z + fz*.12);
    tmpV.set(pl.x + fx*Math.cos(cam.pitch)*10, pl.y + hy - Math.sin(cam.pitch)*10, pl.z + fz*Math.cos(cam.pitch)*10); camera.lookAt(tmpV);
    pl.P.g.visible = false; W.hr.visible = true; W.h2.visible = true;
  } else {
    pl.P.g.visible = !pl.veh;
    var pitch = cam.pitch, dist = cam.dist + (pl.veh ? 4 : 0) + (pl.fly ? 2 : 0) + (pl.carry && pl.carry.heavy ? 3 : 0);
    if(pl.inside){ pitch = Math.max(pitch, .95); dist = Math.min(dist, 7.5); }
    var tx = pl.x, ty = pl.y + 1.45 + (pl.veh ? .6 : 0), tz = pl.z, cp = Math.cos(pitch), sp = Math.sin(pitch), k = 1;
    if(!pl.inside){ for(var s = 1; s <= 10; s++){ var q = s/10, px = tx - fx*cp*dist*q, py = ty + sp*dist*q, pz = tz - fz*cp*dist*q; if(inSolid(px, py, pz)){ k = Math.max(.12, (s - 1)/10); break; } } }
    cam.k = E.lerp(cam.k === undefined ? 1 : cam.k, k, k < (cam.k || 1) ? 1 : Math.min(1, dt*4));
    var D = dist*cam.k; camera.position.set(tx - fx*cp*D, Math.max(ty + sp*D, .4), tz - fz*cp*D); tmpV.set(tx, ty, tz); camera.lookAt(tmpV);
    var bb = W.home.bbox, ci = bb && camera.position.x > bb.x0 - .6 && camera.position.x < bb.x1 + .6 && camera.position.z > bb.z0 - .6 && camera.position.z < bb.z1 + .6 && camera.position.y < (W.home.roofTop || 6) + .5;
    W.hr.visible = !pl.inside && !ci; W.h2.visible = pl.inside ? pl.inside !== 1 : !(ci && pl.y < 2);
  }
  $('cross').style.display = cam.fp ? 'block' : 'none';
  skyMesh.position.set(camera.position.x, -30, camera.position.z);
}

// ---------- powers ----------
function ready(id, cd){ if(pcd[id] > 0){ E.ui.toast('Recharging... ' + Math.ceil(pcd[id]) + 's'); E.sfx('no'); return false; } pcd[id] = cd; return true; }
W.usePower = function(id){
  if(!id || !E.hasPower(id) || W.walkMode) return;
  var i, e, d, hl = E.heartLevel().lvl, hx = pl.x, hy = pl.y + 1.2, hz = pl.z;
  if(id === 'speed'){ pl.speedOn = !pl.speedOn; E.sfx('whoosh'); E.ui.toast(pl.speedOn ? 'Super Speed ON!' : 'Super Speed off'); sparks.burst(hx, hy, hz, 16, 0xffe36a, 4); }
  else if(id === 'strength'){
    if(pl.carry && pl.carry.heavy){ drop(true); }
    else { var be = null, bd = 6; for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(!e.heavy || !e.liftable || e.carried) continue; d = W.dist(e, pl) - e.rad; if(d < bd){ bd = d; be = e; } }
      if(be){ if(pl.veh) exitVeh(); if(pl.carry) drop(false); pick(be); E.sfx('power'); } else { E.sfx('power'); sparks.burst(hx, hy + .6, hz, 10, 0xff8a5a, 3); E.ui.toast('Nothing heavy close by.'); } }
  }
  else if(id === 'flight'){ if(pl.veh) exitVeh(); pl.fly = !pl.fly; if(pl.fly){ pl.y += .4; pl.vy = 0; E.ui.toast('Flying! Up and Down change your height.'); } E.sfx('whoosh'); sparks.burst(hx, hy, hz, 14, 0xffffff, 3); }
  else if(id === 'fixit'){
    var bt = null, bd2 = 24; for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(!e.broken) continue; d = Math.sqrt(dist2(e, pl) + (e.y - pl.y)*(e.y - pl.y)); if(d < bd2){ bd2 = d; bt = e; } }
    if(bt){ if(!chan || chan.target !== bt) chan = {t:0, target:bt}; E.sfx('power'); } else { E.sfx('zap'); sparks.burst(hx + Math.sin(pl.yaw)*2, hy, hz + Math.cos(pl.yaw)*2, 14, 0xffe36a, 3); E.ui.toast('Nothing is broken near here.'); }
  }
  else if(id === 'tele'){
    var any = false; for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(e.mess && !e.tidied && !e.carried && W.dist(e, pl) < 22){ e.flyTo = {x:e.mess.x + (Math.random() - .5)*.5, y:(e.mess.y || 0) + .5, z:e.mess.z + (Math.random() - .5)*.5, t:0, sx:e.x, sy:e.y, sz:e.z, delay:Math.random()*.5}; any = true; } }
    if(!any && !pl.carry){ var bl = null, b3 = 30; for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(!e.liftable || e.carried || (e.hidden && !W.xray)) continue; if(e.heavy && !E.hasPower('strength')) continue; d = W.dist(e, pl); if(d > 2 && d < b3){ b3 = d; bl = e; } }
      if(bl){ sparks.burst(bl.x, bl.y + 1, bl.z, 14, 0xc890ff, 3); pick(bl); any = true; } }
    E.sfx('power'); sparks.burst(hx, hy + .5, hz, 16, 0xc890ff, 4); if(!any) E.ui.toast('Nothing to move right here.');
  }
  else if(id === 'freeze'){ if(!ready('freeze', 16)) return; W.freezeT = 8 + hl*.5; E.sfx('freeze'); E.ui.toast('Time is frozen!'); $('tint').className = 'on'; }
  else if(id === 'weather'){ if(!ready('weather', 3)) return; var to = W.wx === 'day' || W.wx === 'sunset' ? 'rain' : 'day'; W.setWx(to); E.sfx(to === 'rain' ? 'thunder' : 'good'); E.ui.toast(to === 'rain' ? 'A gentle rain for the crops.' : 'The sky clears!'); sparks.burst(hx, hy + 2, hz, 24, to === 'rain' ? 0x8ac0ff : 0xffe36a, 6, 5); }
  else if(id === 'green'){
    var grew = 0; for(i = 0; i < W.ents.length; i++){ e = W.ents[i]; if(e.plot && !e.grown && W.dist(e, pl) < 14){ W.grow(e); grew++; } }
    if(!grew){ var tl = tileAt(pl.x, pl.z); for(i = 0; i < 5; i++){ var a = Math.random()*6.3, rr = 1.5 + Math.random()*3, px = pl.x + Math.cos(a)*rr, pz = pl.z + Math.sin(a)*rr; if(blockedAt(px, pz, .3) || tileAt(px, pz) === 1 || tileAt(px, pz) === 3) continue; if(decor.length > 60) W.removeEnt(decor.shift()); var de = W.addEnt({prop:tl === 2 ? 'corn' : 'plant', arg:[0xff6a9a, 0xffd23a, 0xffffff, 0x9a6ae0, 0xff8a3a][i], x:px, z:pz, growT:0}); de.mesh.scale.setScalar(.01); decor.push(de); } }
    E.sfx('grow'); sparks.burst(hx, pl.y + .4, hz, 18, 0x6ae060, 5, 1);
  }
  else if(id === 'xray'){ W.xray = !W.xray; G.setXray(W.xray); W.ents.forEach(function(en){ if(en.hidden) en.mesh.visible = W.xray; }); $('tint').className = W.xray ? 'xr on' : (W.freezeT > 0 ? 'on' : ''); E.sfx('power'); E.ui.toast(W.xray ? 'X-Ray Vision ON: hidden things glow green.' : 'X-Ray Vision off'); }
  else if(id === 'shout'){ if(!ready('shout', 6)) return; E.sfx('shout'); E.ui.toast('"FAMILY! Over here, please!"'); followT = 30; sparks.burst(hx, hy + .8, hz, 26, 0xff6a8a, 7);
    W.npcs.forEach(function(n, k){ if(!n.fam) return; var a = k*1.6 + cam.yaw, p = W.freeSpot(pl.x + Math.cos(a)*2.4, pl.z + Math.sin(a)*2.4, .4); sparks.burst(n.x, n.y + 1, n.z, 8, 0xffffff, 2); n.x = p.x; n.z = p.z; n.y = W.groundAt(p.x, p.z, pl.y); n.path = null; n.state = 'follow'; sparks.burst(n.x, n.y + 1, n.z, 10, 0xff6a8a, 2); }); }
  if(E.Q) E.Q.onPower(id);
};
W.grow = function(e){ e.grown = true; e.extra = G.prop('plant', e.color || 0xff6a9a); e.extra.position.set(e.x, e.y + .15, e.z); e.extra.scale.setScalar(.01); e.growT = 0; scene.add(e.extra); sparks.burst(e.x, e.y + .5, e.z, 10, 0x6ae060, 2); };
W.selectPower = function(id){ if(!E.hasPower(id)) return; E.S.sel = id; E.saveNow(); W.syncHud(); };

// ---------- per-frame updates ----------
function updateEnts(dt, frozen){
  var t = W.time, i, e;
  for(i = 0; i < W.ents.length; i++){
    e = W.ents[i];
    if(e.carried){ var hv = e.heavy, f = hv ? 0 : .75; e.x = pl.x + Math.sin(pl.yaw)*f; e.z = pl.z + Math.cos(pl.yaw)*f; e.y = pl.y + (hv ? 2.05 + (pl.fly ? .3 : 0) : 1 + (pl.fly ? .35 : 0)); e.mesh.rotation.y = pl.yaw + (hv ? 0 : 0); if(e.veh || e.prop === 'bus') e.yaw = pl.yaw; }
    else if(e.flyTo){ var ft = e.flyTo; ft.delay -= dt; if(ft.delay <= 0){ ft.t += dt*1.1; var q = Math.min(1, ft.t), s = q*q*(3 - 2*q); e.x = E.lerp(ft.sx, ft.x, s); e.z = E.lerp(ft.sz, ft.z, s); e.y = E.lerp(ft.sy, ft.y, s) + Math.sin(q*Math.PI)*2.2; e.mesh.rotation.y += dt*6; if(Math.random() < .3) sparks.burst(e.x, e.y, e.z, 1, 0xc890ff, .6, 0); if(q >= 1){ e.flyTo = null; e.tidied = true; e.liftable = false; E.sfx('pick'); } } }
    else if(e.run && !frozen && !e.caught){ // a runaway: keeps away from Erica
      var d = W.dist(e, pl), R = e.run; R.t -= dt;
      if(d < R.scare){ R.dir = Math.atan2(e.x - pl.x, e.z - pl.z) + Math.sin(t*1.3 + i)*.7; R.t = .4; R.go = 1; }
      else if(R.t <= 0){ R.t = 1 + Math.random()*2; R.go = Math.random() < .6 ? .45 : 0; R.dir = Math.atan2(R.home.x - e.x, R.home.z - e.z) + (Math.random() - .5)*2.4; }
      if(W.dist(e, R.home) > R.leash){ R.dir = Math.atan2(R.home.x - e.x, R.home.z - e.z) + (d < R.scare ? (Math.random() < .5 ? .9 : -.9) : 0); }
      var sp = R.speed*(R.go || 0), nx = e.x + Math.sin(R.dir)*sp*dt, nz = e.z + Math.cos(R.dir)*sp*dt, c = collide(nx, nz, 0, .4);
      if(Math.abs(c[0] - nx) + Math.abs(c[1] - nz) > .01) R.dir += 1.4; if(tileAt(c[0], c[1]) === 3){ c[0] = e.x; c[1] = e.z; R.dir += 2; }
      e.x = c[0]; e.z = c[1]; e.yaw = R.dir; e.mesh.rotation.y = e.yaw; e.y = Math.abs(Math.sin(t*12))*.12*(R.go || 0);
      if(d < 1.4 && Math.abs(pl.y - e.y) < 2){ e.caught = true; if(E.Q) E.Q.onCatch(e); }
    }
    else if(e.follow && !frozen){ var d2 = W.dist(e, pl); if(d2 > 2.2){ var a = Math.atan2(pl.x - e.x, pl.z - e.z), s2 = Math.min(d2*2.5, 16), c2 = collide(e.x + Math.sin(a)*s2*dt, e.z + Math.cos(a)*s2*dt, 0, .3); e.x = c2[0]; e.z = c2[1]; e.yaw = a; e.mesh.rotation.y = a; e.y = Math.abs(Math.sin(t*12))*.1; if(d2 > 40){ e.x = pl.x - 1; e.z = pl.z - 1; } } }
    else if(e.spin && !frozen){ e.mesh.rotation.y += dt*e.spin; }
    if(e.broken && Math.random() < dt*2.5) sparks.burst(e.x + (Math.random() - .5)*e.rad, e.y + (e.sparkY || 1), e.z + (Math.random() - .5)*e.rad, 2, e.smoke ? 0x555555 : 0xff9a3a, 1.2, e.smoke ? 2 : 1);
    if(e.hidden && W.xray && Math.random() < dt*3) sparks.burst(e.x, e.y + .5, e.z, 2, 0x60ff80, 1, 1.5);
    if(e.growT !== undefined && e.growT < 1){ e.growT = Math.min(1, e.growT + dt*1.6); var gs = 1 - Math.pow(1 - e.growT, 3); (e.extra || e.mesh).scale.setScalar(Math.max(.01, gs*(e.gscale || 1))); }
    if(e.bob){ e.mesh.position.set(e.x, e.y + .15 + Math.sin(t*3 + i)*.08, e.z); } else e.mesh.position.set(e.x, e.y, e.z);
    if(e.veh && !e.carried) e.mesh.rotation.y = e.yaw;
  }
}
// where a family member heads next: mostly to the things they like (couch, toy box, desk, their bed...), on either floor; sometimes the yard.
var FAVS = {gideon:['couch', 'tv', 'fridge', 'armchair', 'bed', 'table'], claire:['desk', 'piano', 'shelf', 'table', 'kidbed', 'plant'], caleb:['tv', 'desk', 'kidbed', 'couch', 'fridge'], corbin:['toybox', 'kidbed', 'rug', 'tub', 'couch', 'table']};
function famTarget(n, i){
  var H = W.home, r = Math.random(), down = n.pending || n.mark, pool = H.free.concat(down ? [] : H.free2 || []), M = P.MARGIN - 1;
  if(r < .15 || !pool.length) return {x:H.ox + (Math.random() - .5)*(H.plan.w + M*2), z:H.oz + H.plan.h/2 + .5 + Math.random()*(M - .5), l:0};
  if(r < .7){ var fv = FAVS[n.id] || [], t = fv[Math.floor(Math.random()*fv.length)], L = H.items[t];
    if(L && L.length){ var it = L[Math.floor(Math.random()*L.length)], best = null, bd = 1e9; if(!(down && it.l)) pool.forEach(function(c){ if((c.l || 0) !== it.l) return; var d = (c.x - it.x)*(c.x - it.x) + (c.z - it.z)*(c.z - it.z) + Math.random()*.8; if(d < bd){ bd = d; best = c; } }); if(best && bd < 9) return {x:best.x, z:best.z, l:best.l || 0}; } }
  var c2 = pool[Math.floor(Math.random()*pool.length)]; return {x:c2.x, z:c2.z, l:c2.l || 0};
}
// someone the player needs should not be upstairs: walk them down to the ground floor (used when a story step or a want starts)
W.settle = function(n){
  var H = W.home; n.path = null; if(!n.fam || n.y < 1.5 || !H.free.length) return;
  var c = H.free[Math.floor(Math.random()*H.free.length)], p = P.path3(H, {x:n.x, z:n.z, l:1}, {x:c.x, z:c.z, l:0});
  if(p) n.path = p; else { n.x = c.x; n.z = c.z; n.y = 0; }
};
function updateNpcs(dt, frozen){
  var t = W.time, H = W.home; if(followT > 0) followT -= dt;
  for(var i = 0; i < W.npcs.length; i++){
    var n = W.npcs[i], moving = false;
    if(!frozen){
      if(n.state === 'follow'){ n.path = null;
        var d = W.dist(n, pl); if(followT <= 0 && !n.hold){ n.state = 'idle'; n.wait = 2; if(n.fam && d > 0){ var onLot = Math.abs(n.x - W.lot.x) < 13 && Math.abs(n.z - W.lot.z) < 13; if(!onLot){ var c0 = H.free.length ? H.free[(i*5 + 1) % H.free.length] : H.door; sparks.burst(n.x, n.y + 1, n.z, 8, 0xffffff, 2); n.x = c0.x; n.z = c0.z; n.y = 0; } } }
        else if(d > 2.6 + (i % 3)*.7){ var a = Math.atan2(pl.x - n.x, pl.z - n.z), sp = Math.min(Math.max(2.5, d*1.6), 20), c = collide(n.x + Math.sin(a)*sp*dt, n.z + Math.cos(a)*sp*dt, n.y, .3); n.x = c[0]; n.z = c[1]; n.yaw = a; moving = true; var g = groundAt(n.x, n.z, n.y + .2).y; n.y = pl.fly ? Math.min(g, n.y) : g; if(d > 45 || Math.abs(pl.y - n.y) > 3.5 && !pl.fly && d < 6){ var p = W.freeSpot(pl.x - Math.sin(pl.yaw)*2, pl.z - Math.cos(pl.yaw)*2, .4); n.x = p.x; n.z = p.z; n.y = W.groundAt(p.x, p.z, pl.y); } }
        else n.yaw = angLerp(n.yaw, Math.atan2(pl.x - n.x, pl.z - n.z), .1);
      } else if(n.fam && n.path && n.path.length){   // walking a route through the house (also when asked to wait: they finish coming downstairs first)
        var w = n.path[0], dx = w.x - n.x, dz = w.z - n.z, dd = Math.hypot(dx, dz), stp = n.speed*dt;
        if(dd > 6) n.path = null; else if(dd <= Math.max(.15, stp)){ n.path.shift(); } else { n.x += dx/dd*stp; n.z += dz/dd*stp; n.yaw = angLerp(n.yaw, Math.atan2(dx, dz), .25); moving = true; }
        n.y = groundAt(n.x, n.z, n.y + .25).y;
      } else if(n.fam && n.state !== 'stay'){
        n.wait -= dt; if(n.wait <= 0){ n.wait = 5 + Math.random()*10; var tgt = famTarget(n, i), onGrid = Math.abs(n.x - H.ox) < H.plan.w/2 + P.MARGIN && Math.abs(n.z - H.oz) < H.plan.h/2 + P.MARGIN;
          if(tgt && onGrid){ n.path = P.path3(H, {x:n.x, z:n.z, l:n.y > 1.5 ? 1 : 0}, tgt); if(n.path && n.path.length > 60) n.path = null; } }
      } else if(Math.abs(n.x - pl.x) < 7 && Math.abs(n.z - pl.z) < 7) n.yaw = angLerp(n.yaw, Math.atan2(pl.x - n.x, pl.z - n.z), .08);
    }
    n.P.g.position.set(n.x, n.y, n.z); n.P.g.rotation.y = n.yaw; n.P.pose(t, n.state === 'follow' && moving ? 'run' : 'walk', moving, frozen ? 0 : dt);
    if(n.mark) n.mark.position.y = n.P.h + .75 + Math.sin(t*3 + i)*.08;
    // family upstairs or indoors are hidden with the storey that is hidden
    n.P.g.visible = !(n.hiddenNpc) && (n.y < 1.5 || W.h2.visible);
  }
}
function updateFx(dt){
  if(chan){ var e = chan.target, d = Math.sqrt(dist2(e, pl) + (e.y - pl.y)*(e.y - pl.y));
    if(e.dead || !e.broken || d > 30){ chan = null; beam.visible = false; $('prog').style.display = 'none'; }
    else { chan.t += dt; var sx = pl.x + Math.sin(pl.yaw)*.4, sy = pl.y + 1.3, sz = pl.z + Math.cos(pl.yaw)*.4, ty = e.y + (e.sparkY || 1);
      vAng.set(e.x - sx, ty - sy, e.z - sz); var L = vAng.length(); beam.position.set((sx + e.x)/2, (sy + ty)/2, (sz + e.z)/2); beam.scale.set(1 + Math.sin(W.time*30)*.3, L, 1 + Math.sin(W.time*30)*.3); beam.quaternion.setFromUnitVectors(up, vAng.normalize()); beam.visible = true;
      if(!cam.fp) pl.yaw = angLerp(pl.yaw, Math.atan2(e.x - pl.x, e.z - pl.z), .3);
      if(Math.random() < .6) sparks.burst(e.x, ty, e.z, 2, 0xffe36a, 2.5); if(Math.random() < dt*8) E.sfx('zap');
      $('prog').style.display = 'block'; $('prog').firstChild.style.width = Math.min(100, chan.t/1.8*100) + '%';
      if(chan.t >= 1.8){ e.broken = false; chan = null; beam.visible = false; $('prog').style.display = 'none'; E.sfx('ding'); sparks.burst(e.x, ty, e.z, 30, 0xffffff, 5); if(E.Q) E.Q.onFixed(e); } }
  }
  for(var k in pcd) if(pcd[k] > 0) pcd[k] -= dt;
  $('bPow').classList.toggle('cd', pcd[E.S.sel] > 0); $('bPow').classList.toggle('onp', (E.S.sel === 'speed' && pl.speedOn) || (E.S.sel === 'flight' && pl.fly) || (E.S.sel === 'xray' && W.xray));
  if(W.freezeT > 0){ W.freezeT -= dt; if(W.freezeT <= 0){ $('tint').className = W.xray ? 'xr on' : ''; E.ui.toast('Time moves again.'); } }
  if(wxPts.visible){ var sn = W.wx === 'snow', v = sn ? 3 : 26; for(var i = 0; i < wxPos.length; i += 3){ wxPos[i + 1] -= v*dt; if(sn) wxPos[i] += Math.sin(W.time + i)*dt; if(wxPos[i + 1] < 0){ wxPos[i + 1] = 28 + Math.random()*4; wxPos[i] = (Math.random() - .5)*60; wxPos[i + 2] = (Math.random() - .5)*60; } } wxPts.geometry.attributes.position.needsUpdate = true; wxPts.position.set(camera.position.x, Math.max(0, camera.position.y - 12), camera.position.z); }
  sparks.update(dt);
}
function updateArrow(){
  var a = $('arrow'), tg = W.target;
  if(tg){ beacon.visible = true; beacon.position.set(tg.x, tg.y || 0, tg.z); beacon.material.opacity = .2 + Math.sin(W.time*4)*.08; } else beacon.visible = false;
  if(!tg){ a.style.display = 'none'; return; }
  tmpV.set(tg.x, (tg.y || 0) + 2.2, tg.z).project(camera);
  var w = innerWidth, h = innerHeight, x = tmpV.x, y = tmpV.y, behind = tmpV.z > 1; if(behind){ x = -x; y = -y; }
  var on = !behind && Math.abs(x) < .92 && Math.abs(y) < .8, rot = 180, d = Math.round(Math.sqrt(dist2(tg, pl) + Math.pow((tg.y || 0) - pl.y, 2)));
  if(!on){ var m = Math.max(Math.abs(x)/.86, Math.abs(y)/.7, .001); if(behind && m < 1) m = .3; x /= m; y /= m; rot = Math.atan2(x, y)*180/Math.PI; if(behind && Math.abs(x) < .2 && y > 0){ y = -.7; rot = 180; } }
  a.style.display = d < 3 ? 'none' : 'block'; a.style.left = ((x*.5 + .5)*w) + 'px'; a.style.top = ((-y*.5 + .5)*h) + 'px'; a.firstElementChild.style.transform = 'rotate(' + rot + 'deg)'; a.lastElementChild.textContent = d + ' m';
}
var actCand = null;
W.update = function(dt){
  if(!W.loaded) return; W.time += dt; var I = E.inp, frozen = W.freezeT > 0;
  if(I.hit('cam')){ W.setCam(!cam.fp); E.sfx('click'); }
  if(I.hit('pow')) W.usePower(E.S.sel);
  if(I.hit('speed') && E.hasPower('speed')) W.usePower('speed');
  if(I.hit('next') && E.S.pow.length){ var ix = (E.S.pow.indexOf(E.S.sel) + 1) % E.S.pow.length; W.selectPower(E.S.pow[ix]); E.ui.toast(E.power(E.S.sel).n); E.sfx('click'); }
  for(var d = 0; d <= 9; d++) if(I.hit('p' + d)){ var pw = E.POWERS[(d + 9) % 10]; if(E.hasPower(pw.id)){ W.selectPower(pw.id); E.ui.toast(pw.n); } }
  updatePlayer(dt);
  actCand = interact(); setAct(actCand ? actCand.label : '');
  if(I.hit('act')){ if(actCand){ actCand.fn(); } }
  updateEnts(dt, frozen); updateNpcs(dt, frozen);
  if(E.Q && !W.walkMode) E.Q.update(dt, frozen);
  // Erica's pose
  var mode = pl.fly ? 'fly' : pl.carry ? (pl.carry.heavy ? 'lift' : 'carry') : chan ? 'beam' : pl.speedOn ? 'run' : 'walk';
  pl.P.g.position.set(pl.x, pl.y, pl.z); pl.P.g.rotation.y = pl.yaw; pl.P.pose(W.time, mode, pl.moving, dt);
  pl.P.shadow.position.y = .03 + (W.groundAt(pl.x, pl.z, pl.y) - pl.y); pl.P.shadow.visible = pl.y - W.groundAt(pl.x, pl.z, pl.y) < 30;
  $('hud').classList.toggle('fly', pl.fly); $('jumplbl').textContent = pl.fly ? 'Up' : 'Jump';
  updateCamera(dt); updateFx(dt); updateArrow();
};
W.render = function(){ if(renderer && W.loaded) renderer.render(scene, camera); };
// used by the closet: show only Erica, turning slowly
W.preview = function(dt){
  if(!W.loaded) return; W.time += dt; var tx = pl.x, tz = pl.z, a = W.time*.6;
  pl.P.g.visible = true; pl.P.g.position.set(pl.x, pl.y, pl.z); pl.P.g.rotation.y = a; pl.P.pose(W.time, 'walk', false, dt);
  var off = innerWidth > innerHeight ? -1.3 : 0, fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  // on a tall screen the closet panel covers the lower half, so the camera looks low and Erica stands whole in the upper half
  camera.position.set(tx - fx*(off ? 4.2 : 4.6) + fz*off, pl.y + (off ? 1.5 : 1.15), tz - fz*(off ? 4.2 : 4.6) - fx*off); tmpV.set(tx + fz*off, pl.y + (off ? 1 : -.95), tz - fx*off); camera.lookAt(tmpV);
  W.hr.visible = true; W.h2.visible = true; skyMesh.position.set(camera.position.x, -30, camera.position.z); sparks.update(dt);
};
W.refreshErica = function(){ if(!pl.P) return; var g = pl.P.g; scene.remove(g); G.dispose(g); pl.P = G.person(E.ericaDef()); E.dressErica(pl.P); scene.add(pl.P.g); };
W.unstick = function(){ var p = W.freeSpot(W.home.door.x, W.home.door.z, .5); if(pl.veh) pl.veh = null; pl.x = p.x; pl.z = p.z; pl.y = 0; pl.vy = 0; pl.fly = false; };
W.dbg = function(){ return {camera:camera, renderer:renderer, scene:scene}; };
W.debugState = function(){ return {x:pl.x, y:pl.y, z:pl.z, yaw:pl.yaw, fly:pl.fly, veh:!!pl.veh, carry:pl.carry ? pl.carry.prop : null, inside:pl.inside, town:W.id, wx:W.wx, ents:W.ents.length, npcs:W.npcs.length, calls:renderer.info.render.calls, tris:renderer.info.render.triangles, act:lastAct, fp:cam.fp}; };
})();
