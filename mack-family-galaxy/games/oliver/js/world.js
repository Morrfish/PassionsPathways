// The Kingdom of Maybe: three.js set-up, the ground, the places, the models and the weather.
'use strict';
var T = THREE, W = 960, H = 560;
var cv = $('c'), touch = matchMedia('(pointer:coarse)').matches;
var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
var renderer = new T.WebGLRenderer({canvas:cv, antialias:!touch, powerPreference:'high-performance'});
var scene = new T.Scene(), cam = new T.PerspectiveCamera(62, W/H, .25, 420);
scene.fog = new T.Fog(0xbfe0f0, 50, 190);
var hemi = new T.HemisphereLight(0xffffff, 0x9aa890, 1.75), sun = new T.DirectionalLight(0xfff2d8, 1.5); sun.position.set(.5, .8, .3); scene.add(hemi, sun);
var lastW = 0, lastH = 0;
function resize(){ var w = cv.clientWidth, h = cv.clientHeight; if(!w || (w === lastW && h === lastH)) return; lastW = w; lastH = h; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2)); renderer.setSize(w, h, false); }

// one repeatable random stream so the kingdom is the same every time
var seed = 2468; function srnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
function sr(a, b){ return a + srnd()*(b - a); }
function hash(x, z){ var s = Math.sin(x*127.1 + z*311.7)*43758.5453; return s - Math.floor(s); }
function vnoise(x, z){ var xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf*xf*(3 - 2*xf), v = zf*zf*(3 - 2*zf); return lerp(lerp(hash(xi, zi), hash(xi + 1, zi), u), lerp(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v); }
function fbm(x, z){ return vnoise(x, z)*.6 + vnoise(x*2.1 + 7, z*2.1 + 3)*.3 + vnoise(x*4.3 + 1, z*4.3 + 5)*.1; }
function smooth(k){ k = clamp(k, 0, 1); return k*k*(3 - 2*k); }

// ---------- where everything is ----------
var PL = {
  village:{x:0, z:130, n:'the village', sky:'day'}, meadow:{x:78, z:150, n:'the meadow', sky:'day'}, forest:{x:-105, z:105, n:'the forest', sky:'day'},
  swamp:{x:-150, z:-10, n:'the swamp', sky:'sunset'}, castle:{x:0, z:10, n:'the castle', sky:'day'}, desert:{x:150, z:-20, n:'the desert', sky:'day'},
  icecave:{x:-100, z:-150, n:'the ice cave', sky:'night'}, volcano:{x:100, z:-150, n:'the volcano', sky:'sunset'}, paper:{x:0, z:-178, n:'the paper land', sky:'paper'},
  hill:{x:0, z:-95, n:'Last Page Hill', sky:'sunset'}, bean:{x:165, z:95, n:'the beanstalk', sky:'day'}, clouds:{x:165, z:95, n:'the cloud land', sky:'day'}
};
var CLOUD_Y = 80, BRIDGE = {x:-150, z:-10};
// where you land when the story (or the map) sends you to a place, and where a fight there happens
var ARRIVE = {village:[0, 136], meadow:[70, 150], forest:[-66, 112], swamp:[-112, -10], castle:[0, 50], desert:[108, -20], icecave:[-74, -130], volcano:[70, -122], paper:[0, -150], hill:[0, -70], bean:[150, 104], clouds:[165, 120]};
var ARENA = {village:[0, 130], forest:[-112, 100], swamp:[-118, -12], castle:[0, 14], desert:[150, -20], icecave:[-102, -152], volcano:[100, -150], clouds:[165, 110], meadow:[84, 166], paper:[0, -178], hill:[0, -95]};
var PATHS = [
  [[0, 130], [0, 96], [0, 60], [0, 40]], [[0, 130], [-30, 124], [-62, 112], [-90, 104], [-112, 100]], [[0, 130], [34, 138], [60, 148], [78, 150]],
  [[0, 12], [-40, 8], [-80, -4], [-112, -10], [-143, -10]], [[-157, -10], [-186, -10]], [[0, 12], [40, 2], [80, -12], [108, -20], [150, -20]],
  [[0, -18], [0, -50], [0, -72], [0, -95]], [[0, -95], [0, -130], [0, -150]], [[0, -72], [-40, -104], [-74, -130], [-100, -150]], [[0, -72], [40, -100], [70, -122], [84, -134]],
  [[78, 150], [120, 130], [150, 104], [160, 98]], [[150, -20], [160, 40], [158, 88]]
];
function segD(px, pz, a, b){ var dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((px - a[0])*dx + (pz - a[1])*dz)/(dx*dx + dz*dz), 0, 1); return Math.hypot(px - a[0] - dx*t, pz - a[1] - dz*t); }
function onPath(x, z, w){ for(var i = 0; i < PATHS.length; i++) for(var j = 0; j < PATHS[i].length - 1; j++) if(segD(x, z, PATHS[i][j], PATHS[i][j + 1]) < w) return true; return false; }
function flatTo(h, x, z, c, R, to, soft){ var d = dist(x, z, c.x, c.z); if(d >= R) return h; return lerp(h, to, smooth((R - d)/(R*(soft || .35)))); }
function heightW(x, z){
  var h = 1.2 + 4.6*fbm(x*.022 + 5, z*.022 + 9), d, k;
  d = dist(x, z, 150, -20); if(d < 72) h = lerp(h, 2.4 + 1.9*Math.sin(x*.17 + z*.05)*Math.cos(z*.14), smooth((72 - d)/26));
  h = flatTo(h, x, z, PL.village, 40, 2); h = flatTo(h, x, z, PL.meadow, 40, 2.2); h = flatTo(h, x, z, PL.bean, 28, 2.2);
  h = flatTo(h, x, z, PL.forest, 60, 2.6 + 1.4*fbm(x*.08, z*.08), .5);
  d = dist(x, z, 0, 10); if(d < 56) h = lerp(h, 7, smooth((56 - d)/22));
  h = flatTo(h, x, z, PL.swamp, 62, .55 + .5*fbm(x*.11, z*.11), .3);
  if(z > -70 && z < 50){ d = Math.abs(x + 150 + 4*Math.sin(z*.07)); if(d < 9) h = lerp(-1.7, h, smooth(d/9)*smooth(Math.min(z + 70, 50 - z)/8) + (1 - smooth(Math.min(z + 70, 50 - z)/8))); }
  h = flatTo(h, x, z, PL.icecave, 48, 1.4, .3); h = flatTo(h, x, z, PL.paper, 42, 2, .3);
  d = dist(x, z, 0, -95); if(d < 30) h = Math.max(h, lerp(h, 12, smooth((30 - d)/20)));
  d = dist(x, z, 100, -150); if(d < 58){ k = d > 25 ? 19*(58 - d)/33 : d > 20 ? 19 - (25 - d) : 14; h = d > 25 ? Math.max(h, k) : k; }
  k = Math.max(Math.abs(x), Math.abs(z)); if(k > 208) h += Math.pow(k - 208, 1.35)*1.5;
  return h;
}
function region(x, z){
  var k = Math.max(Math.abs(x), Math.abs(z));
  if(k > 212) return 'rock';
  if(dist(x, z, 100, -150) < 58) return 'lava';
  if(dist(x, z, -100, -150) < 48) return 'ice';
  if(dist(x, z, 0, -178) < 42) return 'paper';
  if(dist(x, z, 150, -20) < 68) return 'sand';
  if(dist(x, z, -150, -10) < 62) return 'swamp';
  if(dist(x, z, 0, 130) < 24 || dist(x, z, 0, 10) < 33) return 'cobble';
  if(onPath(x, z, 3.2)) return 'path';
  if(dist(x, z, -105, 105) < 62) return 'forest';
  return 'grass';
}
var REG = {grass:[0xffffff, 'tex-grass'], forest:[0xb8d8a8, 'tex-grass'], path:[0xffffff, 'tex-path'], cobble:[0xffffff, 'tex-cobble'], swamp:[0xffffff, 'tex-swamp'], sand:[0xffffff, 'tex-sand'], ice:[0xffffff, 'tex-ice'], lava:[0xffffff, 'tex-lava'], paper:[0xffffff, 'tex-paper'], rock:[0xa89a8a, 'tex-castle']};
var FLAT = {'tex-grass':0x6fb04a, 'tex-path':0xc49a62, 'tex-cobble':0x9a9a9a, 'tex-swamp':0x4a6a3a, 'tex-sand':0xe6c66a, 'tex-ice':0xa8dcf4, 'tex-lava':0x4a2a20, 'tex-paper':0xf2e8cc, 'tex-castle':0xb8b8b8, 'tex-wood':0x9a6234, 'tex-thatch':0xd8a83a, 'tex-bark':0x6a4426, 'tex-leaves':0x3f8a3a, 'tex-cloud':0xffffff};

// ---------- pictures ----------
var loader = new T.TextureLoader();
var PACK = window.OLIVER_PACK || {};
var ARTV = '?v=2';   // bump when pictures in sprites/ are redone, so browsers fetch the new ones
function loadTex(path, cb){ loader.load(PACK[path] || path, function(t){ t.colorSpace = T.SRGBColorSpace; cb(t); }, undefined, function(){}); }
var MATS = {};
// a shared material with a texture from tex/ (or its flat colour until, or instead of, the picture)
function M(name, rep, color, opt){
  var key = name + '|' + (rep || 1) + '|' + (color || 0) + '|' + (opt ? JSON.stringify(opt) : '');
  if(MATS[key]) return MATS[key];
  var isTex = typeof name === 'string', hasT = isTex && have('tex/' + name);
  var m = new T.MeshLambertMaterial(Object.assign({color:isTex ? (hasT ? 0xffffff : FLAT[name] || 0xcccccc) : name}, opt || {}));
  if(isTex && color && !hasT) m.color.multiply(new T.Color(color));
  if(hasT){ m.color.set(FLAT[name] || 0xcccccc); loadTex('tex/' + name + '.webp', function(t){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep || 1, rep || 1); t.anisotropy = 4; m.map = t; m.color.set(color || 0xffffff); m.needsUpdate = true; }); }
  return MATS[key] = m;
}
// billboard pictures from sprites/. Missing ones get a friendly blob drawn in code.
var STEX = {};
function blobTex(name){ var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), hue = 0; for(var i = 0; i < name.length; i++) hue = (hue*31 + name.charCodeAt(i)) % 360;
  x.fillStyle = 'hsl(' + hue + ',60%,55%)'; x.beginPath(); x.ellipse(64, 74, 46, 50, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(48, 62, 11, 0, 7); x.arc(80, 62, 11, 0, 7); x.fill(); x.fillStyle = '#222'; x.beginPath(); x.arc(50, 64, 5, 0, 7); x.arc(82, 64, 5, 0, 7); x.fill();
  x.strokeStyle = '#222'; x.lineWidth = 4; x.beginPath(); x.arc(64, 84, 14, .3, 2.8); x.stroke(); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function stex(name){
  if(STEX[name]) return STEX[name];
  var o = STEX[name] = {t:null, flip:null, asp:1, ok:false};
  if(!have(name)){ o.t = o.flip = blobTex(name); o.ok = true; return o; }
  o.t = loader.load(PACK['sprites/' + name + '.webp'] || 'sprites/' + name + '.webp' + ARTV, function(t){ o.asp = t.image.width/t.image.height; o.ok = true; o.flip = t.clone(); o.flip.wrapS = T.RepeatWrapping; o.flip.repeat.x = -1; o.flip.offset.x = 1; o.flip.needsUpdate = true; if(o.cb) o.cb.forEach(function(f){ f(o); }); o.cb = null; }, undefined, function(){});
  o.t.colorSpace = T.SRGBColorSpace; o.flip = o.t; return o;
}
function whenTex(o, f){ if(o.ok) f(o); else (o.cb = o.cb || []).push(f); }
// 2D pictures for the HUD canvas
var IMG = {};
function img(name){ if(IMG[name] !== undefined) return IMG[name] && IMG[name].complete && IMG[name].naturalWidth ? IMG[name] : null; if(!have(name)){ IMG[name] = null; return null; } var i = new Image(); i.src = 'sprites/' + name + '.webp' + ARTV; IMG[name] = i; return null; }
function src(name){ return have(name) ? 'sprites/' + name + '.webp' + ARTV : ''; }

// ---------- building blocks ----------
var GEO = {box:new T.BoxGeometry(1, 1, 1), cyl:new T.CylinderGeometry(.5, .5, 1, 10), cyl6:new T.CylinderGeometry(.5, .5, 1, 6), taper:new T.CylinderGeometry(.34, .5, 1, 10), cone:new T.ConeGeometry(.5, 1, 10), cone4:new T.ConeGeometry(.5, 1, 4), sph:new T.SphereGeometry(.5, 12, 9), half:new T.SphereGeometry(.5, 12, 6, 0, 6.2832, 0, 1.5708), rock:new T.DodecahedronGeometry(.5, 0), disc:new T.CylinderGeometry(.5, .5, 1, 14), tor:new T.TorusGeometry(.5, .12, 6, 14), plane:new T.PlaneGeometry(1, 1)};
function C(c, opt){ var k = 'c' + c + (opt ? JSON.stringify(opt) : ''); return MATS[k] || (MATS[k] = new T.MeshLambertMaterial(Object.assign({color:c}, opt || {}))); }
function B(c, opt){ var k = 'b' + c + (opt ? JSON.stringify(opt) : ''); return MATS[k] || (MATS[k] = new T.MeshBasicMaterial(Object.assign({color:c}, opt || {}))); }
function add(par, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz){ var m = new T.Mesh(GEO[geo] || geo, mat); m.position.set(x || 0, y || 0, z || 0); m.scale.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz); if(rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); par.add(m); return m; }
function grp(par, x, y, z){ var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if(par) par.add(g); return g; }
var COLL = [];      // things you cannot walk through: circles {x, z, r} (y0,y1 optional: only when you are between those heights)
var PLAT = [];      // things you can stand on above the ground: {x, z, r, y} discs
var RG = {};        // one group of props per place, hidden when far away
function rg(name){ if(!RG[name]){ RG[name] = new T.Group(); RG[name].userData.c = PL[name]; scene.add(RG[name]); } return RG[name]; }
function solid(x, z, r){ var c = {x:x, z:z, r:r}; COLL.push(c); return c; }
function wall(x0, z0, x1, z1, r){ var n = Math.ceil(dist(x0, z0, x1, z1)/(r*1.4)); for(var i = 0; i <= n; i++) solid(lerp(x0, x1, i/n), lerp(z0, z1, i/n), r); }
function platY(x, z, y){ var best = -1e9; for(var i = 0; i < PLAT.length; i++){ var p = PLAT[i]; if(p.off) continue; if(y >= p.y - 1.1 && p.y > best && dist(x, z, p.x, p.z) < p.r) best = p.y; } return best; }
function groundAt(x, z, y){ var h = heightW(x, z); if(y === undefined) return h; var p = platY(x, z, y); return p > h ? p : h; }
function platAt(x, z, y){ var b = null; for(var i = 0; i < PLAT.length; i++){ var p = PLAT[i]; if(!p.off && Math.abs(p.y - y) < .3 && dist(x, z, p.x, p.z) < p.r) b = p; } return b; }

// ---------- the ground ----------
var SKYM = null, SKYT = {}, skyNow = '';
(function(){
  var N = 116, S = 464, geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI/2);
  var pos = geo.attributes.position, n = pos.count, col = new Float32Array(n*3), uv = geo.attributes.uv, i;
  for(i = 0; i < n; i++){ var x = pos.getX(i), z = pos.getZ(i), h = heightW(x, z); pos.setY(i, h); var s = .84 + hash(x*1.7, z*1.3)*.16 + clamp(h*.01, -.05, .1); col[i*3] = col[i*3 + 1] = col[i*3 + 2] = s; uv.setXY(i, x/4, z/4); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  var idx = geo.index.array, by = {}, names = Object.keys(REG); names.forEach(function(k){ by[k] = []; });
  for(i = 0; i < idx.length; i += 3){ var a = idx[i], b = idx[i + 1], c = idx[i + 2]; by[region((pos.getX(a) + pos.getX(b) + pos.getX(c))/3, (pos.getZ(a) + pos.getZ(b) + pos.getZ(c))/3)].push(a, b, c); }
  var all = [], mats = []; names.forEach(function(k, mi){ geo.addGroup(all.length, by[k].length, mi); all = all.concat(by[k]); mats.push(M(REG[k][1], 1, REG[k][0], {vertexColors:true})); });
  geo.setIndex(all); geo.computeVertexNormals(); scene.add(new T.Mesh(geo, mats));
  // water in the swamp and river, lava in the crater
  var wat = new T.Mesh(new T.CircleGeometry(66, 28), C(0x3a6a52, {transparent:true, opacity:.78})); wat.rotation.x = -Math.PI/2; wat.position.set(-150, .42, -10); scene.add(wat);
  var lava = new T.Mesh(new T.CircleGeometry(3.4, 20), new T.MeshBasicMaterial({color:0xff8a2a})); lava.rotation.x = -Math.PI/2; lava.position.set(100, 14.12, -150); rg('volcano').add(lava);
  // the sky: one big ball with a painted picture
  SKYM = new T.Mesh(new T.SphereGeometry(380, 24, 12, 0, 6.2832, 0, 1.75), new T.MeshBasicMaterial({side:T.BackSide, fog:false, depthWrite:false, color:0x9fd0f0})); SKYM.renderOrder = -5; scene.add(SKYM);
})();
var SKIES = {day:[0xbfe0f0, 1.75, 1.5, 0xffffff], sunset:[0xf2b890, 1.45, 1.3, 0xffd8b0], night:[0x2a3668, 1.05, .7, 0xa8b8ff], storm:[0x8a82aa, 1.3, .9, 0xd8d0ff], paper:[0xf2ead2, 1.8, 1.2, 0xffffff]};
function setSky(n){ if(skyNow === n) return; skyNow = n; var s = SKIES[n] || SKIES.day; scene.fog.color.set(s[0]); hemi.intensity = s[1]; sun.intensity = s[2]; hemi.color.set(s[3]); SKYM.material.color.set(s[0]);
  if(SKYT[n]){ SKYM.material.map = SKYT[n]; SKYM.material.color.set(0xffffff); SKYM.material.needsUpdate = true; }
  else if(have('tex/sky-' + n)) loadTex('tex/sky-' + n + '.webp', function(t){ SKYT[n] = t; if(skyNow === n){ SKYM.material.map = t; SKYM.material.color.set(0xffffff); SKYM.material.needsUpdate = true; } });
  else { SKYM.material.map = null; SKYM.material.needsUpdate = true; } }

// ---------- lots of the same thing (trees, rocks...) drawn in one go ----------
var dummy = new T.Object3D();
function many(geo, mat, list, par){ if(!list.length) return; var m = new T.InstancedMesh(GEO[geo] || geo, mat, list.length); list.forEach(function(o, i){ dummy.position.set(o[0], o[1], o[2]); dummy.scale.set(o[3], o[4] === undefined ? o[3] : o[4], o[5] === undefined ? o[3] : o[5]); dummy.rotation.set(o[7] || 0, o[6] || 0, o[8] || 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; (par || scene).add(m); return m; }
var KEEP = [[0, 130, 34], [78, 150, 26], [0, 10, 40], [-112, 100, 13], [165, 95, 16], [0, -95, 12], [-150, -10, 12], [100, -150, 60], [84, 166, 30]];
function clearOf(x, z, r){ for(var i = 0; i < KEEP.length; i++) if(dist(x, z, KEEP[i][0], KEEP[i][1]) < KEEP[i][2] + r) return false; return !onPath(x, z, 3.6 + r); }
(function(){
  var trunks = [], tops = [], tops2 = [], rocks = [], shrooms = [], caps = [], cacti = [], cactiA = [], spikes = [], pads = [], reeds = [], lrocks = [], ptrees = [], ptops = [], flowers = [], treesA = [], treesB = [], snags = [], shr = [], rks = [], cac = [], swt = [], i, x, z, r, h, s, reg;
  for(i = 0; i < 2600; i++){
    x = sr(-205, 205); z = sr(-205, 205); reg = region(x, z); h = heightW(x, z);
    if(reg === 'forest' || (reg === 'grass' && srnd() < .2)){ if(!clearOf(x, z, 1.5)) continue; if(reg === 'forest' && srnd() < .45){ shr.push([x, h, z, 1, hash(x, z)*6]); shrooms.push([x, h + .25, z, .22, .5, .22]); caps.push([x, h + .55, z, .8, .45, .8]); continue; }
      s = sr(.8, 1.5)*(reg === 'forest' ? 1.25 : 1); trunks.push([x, h + 1.6*s, z, .7*s, 3.4*s, .7*s, 0, sr(-.08, .08), sr(-.08, .08)]); tops.push([x, h + 4.3*s, z, 4.2*s, 3.6*s, 4.2*s, sr(0, 6)]); tops2.push([x + sr(-.6, .6)*s, h + 6*s, z + sr(-.6, .6)*s, 2.8*s, 2.6*s, 2.8*s, sr(0, 6)]); (hash(x*3.1, z*1.7) < (reg === 'forest' ? .42 : .14) ? treesB : treesA).push([x, h, z, s, hash(z, x)*6.28]); solid(x, z, .7*s); }
    else if(reg === 'grass' && srnd() < .1){ if(clearOf(x, z, 1)){ s = sr(.7, 1.8); rks.push([x, h, z, s, hash(x, z)*6]); rocks.push([x, h + .2*s, z, s, s*.7, s, sr(0, 6)]); if(s > 1.2) solid(x, z, s*.45); } }
    else if(reg === 'grass' && srnd() < .25){ flowers.push([x, h + .18, z, .28, .28, .28]); }
    else if(reg === 'sand' && srnd() < .13){ if(dist(x, z, 150, -20) < 14 || onPath(x, z, 4)) continue; s = sr(.8, 1.5); cac.push([x, h, z, s, hash(x, z)*6]); cacti.push([x, h + 1.3*s, z, .7*s, 2.8*s, .7*s]); cactiA.push([x + .55*s, h + 1.7*s, z, .35*s, 1.1*s, .35*s]); solid(x, z, .5*s); }
    else if(reg === 'ice' && srnd() < .3){ r = dist(x, z, -100, -150); if((r < 34 && srnd() < .8) || onPath(x, z, 5)) continue; s = sr(1, 2.6)*(r > 36 ? 2.4 : 1); spikes.push([x, h + 1.7*s, z, 1.3*s, 3.6*s, 1.3*s, 0, sr(-.2, .2), sr(-.2, .2)]); solid(x, z, .55*s); }
    else if(reg === 'swamp' && srnd() < .35){ if(dist(x, z, -150, -10) < 9 || onPath(x, z, 3.5)) continue; if(h < .45) pads.push([x, .46, z, sr(1, 1.8), .06, sr(1, 1.8), sr(0, 6)]); else if(srnd() < .5){ s = sr(.7, 1.2); snags.push([x, h, z, s, hash(x, z)*6]); swt.push([x, h + 1.4*s, z, .5*s, 3*s, .5*s, 0, sr(-.2, .2), sr(-.2, .2)]); solid(x, z, .5*s); } else reeds.push([x, h + .7, z, .12, 1.5, .12]); }
    else if(reg === 'lava' && srnd() < .16){ r = dist(x, z, 100, -150); if(r < 27 || onPath(x, z, 5)) continue; s = sr(.8, 2); lrocks.push([x, h + .25*s, z, s, s*.9, s, sr(0, 6)]); }
    else if(reg === 'paper' && srnd() < .2){ if(dist(x, z, 0, -178) < 24) continue; s = sr(.8, 1.4); ptrees.push([x, h + 1.3*s, z, .35*s, 2.6*s, .35*s]); ptops.push([x, h + 3.6*s, z, 2.6*s, 3.2*s, 2.6*s]); solid(x, z, .5*s); }
  }
  // trees, mushrooms, rocks and cacti: the Blender models, or the old simple shapes when they did not arrive
  OM.ready.then(function(ok){
    if(ok && OM.lib.tree_a && OM.lib.tree_b){ scatter('tree_a', treesA); scatter('tree_b', treesB); scatter('snag', snags, 1000); scatter('mushroom', shr, 1000); scatter('rock', rks, 1000); scatter('cactus', cac, 1000); }
    else { many('cyl6', M('tex-bark', 1), trunks.concat(swt)); many('rock', M('tex-leaves', 1), tops); many('rock', M('tex-leaves', 1, 0xc8f0a8), tops2); many('rock', C(0x9a9a92), rocks); many('cyl6', C(0xf4ead8), shrooms); many('half', C(0xd8463a), caps); many('cyl', C(0x4a9a4a), cacti); many('cyl', C(0x4a9a4a), cactiA); }
  });
  many('rock', C(0xf48ab0), flowers);
  many('cone', M('tex-ice', 1, 0xffffff, {transparent:true, opacity:.9}), spikes);
  many('disc', C(0x5aa84a), pads); many('cyl6', C(0x7a9a4a), reeds); many('rock', M('tex-lava', 1), lrocks);
  many('cyl6', M('tex-paper', 1, 0xd8d0c0), ptrees); many('cone', M('tex-paper', 1), ptops);
})();

// ---------- the places ----------
// Each thing is a Blender model (prop); the function after it builds the old simple shapes if the model did not arrive.
function cottage(par, x, z, yaw, s, roofCol){ prop(roofCol ? 'cottage_red' : 'cottage', par, x, heightW(x, z), z, yaw, s || 1, 0, function(g){
    add(g, 'box', C(0xf2e2c0), 0, 1.6, 0, 5.4, 3.2, 4.6); add(g, 'box', M('tex-wood', 1), 0, .3, 0, 5.6, .6, 4.8); add(g, 'box', M('tex-wood', 1), 0, 1.1, 2.33, 1.2, 2.2, .12); add(g, 'box', C(0x8ad0f0), 1.7, 1.9, 2.33, .9, .9, .1); add(g, 'box', C(0x8ad0f0), -1.7, 1.9, 2.33, .9, .9, .1);
    var roof = add(g, 'cone4', roofCol ? C(roofCol) : M('tex-thatch', 2), 0, 4.5, 0, 8.6, 2.8, 7.6); roof.rotation.y = Math.PI/4; add(g, 'box', C(0xb86a4a), 1.6, 4.8, -.8, .7, 1.6, .7); });
  solid(x, z, 3.4*(s || 1)); }
function lantern(par, x, z, col){ prop('lantern', par, x, heightW(x, z), z, 0, 1, col || 0xffe08a, function(g){ add(g, 'cyl6', M('tex-wood', 1), 0, 1.1, 0, .16, 2.2, .16); add(g, 'sph', B(col || 0xffe08a), 0, 2.4, 0, .5); }); }
function sign(par, x, z, yaw){ prop('sign', par, x, heightW(x, z), z, yaw || 0, 1, 0, function(g){ add(g, 'cyl6', M('tex-wood', 1), 0, 1.2, 0, .18, 2.4, .18); add(g, 'box', C(0xf2e2c0), .5, 2.1, 0, 1.3, .4, .08); add(g, 'box', C(0xf2e2c0), -.5, 1.55, 0, 1.3, .4, .08); }); }
var SPR_GEO = null;
function billboard(name, h, par, x, y, z){ var o = stex(name), m = new T.SpriteMaterial({map:o.t, transparent:true, alphaTest:.08}), s = new T.Sprite(m); s.center.set(.5, 0); s.scale.set(h, h, 1); whenTex(o, function(){ s.scale.set(h*o.asp, h, 1); }); s.position.set(x || 0, y || 0, z || 0); if(par) par.add(s); s.userData.o = o; s.userData.h = h; return s; }
var beanLeaves = [], cloudDisc = null, bridgeBlock = null, lastPage = null, pedestals = [], throneSpr = null;
(function(){
  var g, i, a, x, z, h;
  // ----- the village: cottages around a square with a well, a market stall and a forge
  g = rg('village');
  [[.45, 25], [1.1, 27], [1.75, 25], [2.6, 26], [3.4, 27], [4.4, 26], [5.2, 27], [5.85, 25]].forEach(function(o, k){ a = o[0]; cottage(g, Math.sin(a)*o[1], 130 + Math.cos(a)*o[1], a + Math.PI, 1, k % 3 === 1 ? 0xc85a4a : 0); });
  prop('well', g, 0, heightW(0, 130), 130, 0, 1, 0, function(q){ add(q, 'cyl', M('tex-cobble', 1), 0, .5, 0, 3, 1, 3); add(q, 'cyl', C(0x4aa8d8), 0, 1.01, 0, 2.4, .05, 2.4); add(q, 'cyl6', M('tex-wood', 1), -1.4, 1.8, 0, .2, 2.6, .2); add(q, 'cyl6', M('tex-wood', 1), 1.4, 1.8, 0, .2, 2.6, .2); add(q, 'cone4', M('tex-thatch', 1), 0, 3.6, 0, 4.4, 1.4, 4.4, 0, Math.PI/4); }); solid(0, 130, 2);
  // market stall
  prop('stall', g, 14, heightW(14, 139), 139, -.5, 1, 0, function(st){ add(st, 'box', M('tex-wood', 1), 0, .6, 0, 4.4, 1.2, 1.8); [-2, 2].forEach(function(sx){ add(st, 'cyl6', M('tex-wood', 1), sx, 1.7, -.8, .14, 3.4, .14); add(st, 'cyl6', M('tex-wood', 1), sx, 1.5, .8, .14, 3, .14); });
    add(st, 'box', C(0xd63a36), 0, 3.25, 0, 4.8, .12, 2.4, .2); add(st, 'box', C(0xf4ead8), -1.2, 3.3, 0, 1.2, .13, 2.42, .2); add(st, 'box', C(0xf4ead8), 1.2, 3.3, 0, 1.2, .13, 2.42, .2);
    [[-1.4, 0xe8463a], [-.5, 0xf2a83a], [.4, 0x6ab84a], [1.3, 0xe8463a]].forEach(function(o){ add(st, 'sph', C(o[1]), o[0], 1.35, 0, .45); }); }); solid(14, 139, 2.4);
  // the forge
  prop('forge', g, -15, heightW(-15, 121), 121, .7, 1, 0, function(fo){ add(fo, 'box', M('tex-castle', 1), 0, 1, 0, 2.4, 2, 2); add(fo, 'box', B(0xff8a2a), 0, 1, 1.01, 1.2, .9, .05); add(fo, 'box', M('tex-castle', 1), 0, 3, 0, 1, 2.4, 1); add(fo, 'box', C(0x4a4a52), 2.4, .7, .8, 1.2, .5, .6); add(fo, 'box', M('tex-wood', 1), 2.4, .25, .8, .7, .5, .5); }); solid(-15, 121, 1.8);
  sign(g, 4, 110, 0); sign(g, -22, 127, 1.2); sign(g, 24, 134, -1.2);
  for(i = 0; i < 6; i++){ a = i*1.05 + .3; lantern(g, Math.sin(a)*13, 130 + Math.cos(a)*13); }
  // ----- the meadow: a stable, a fence and a race ring
  g = rg('meadow'); prop('stable', g, 78, heightW(78, 140), 138, 0, 1, 0, function(sb){ add(sb, 'box', M('tex-wood', 2), 0, 1.7, 0, 9, 3.4, 5); add(sb, 'cone4', M('tex-thatch', 2), 0, 4.6, 0, 13, 2.6, 8, 0, Math.PI/4); add(sb, 'box', C(0x3a2a1a), -2, 1.3, 2.52, 2.2, 2.6, .1); add(sb, 'box', C(0x3a2a1a), 2, 1.3, 2.52, 2.2, 2.6, .1); }); wall(74.5, 138, 81.5, 138, 2.6);
  for(i = 0; i < 26; i++){ a = i/26*6.2832; if(Math.abs(angDiff(a, 3.1416)) < .5) continue; x = 84 + Math.sin(a)*26; z = 166 + Math.cos(a)*20; prop('fence', g, x, heightW(x, z), z, a, 1, 0, function(q){ add(q, 'cyl6', M('tex-wood', 1), 0, .6, 0, .2, 1.2, .2); add(q, 'box', M('tex-wood', 1), 0, .9, 0, 5.4, .14, .12); }); }
  // ----- the forest: one huge twisty tree in the middle, and Karah's lookout
  g = rg('forest'); prop('bigtree', g, -112, heightW(-112, 100), 92, 0, 1, 0, function(bt){ add(bt, 'cyl', M('tex-bark', 2), 0, 5, 0, 4.4, 10, 4.4, 0, 0, .1); add(bt, 'cyl', M('tex-bark', 2), .8, 11.5, 0, 3, 6, 3, 0, 0, -.25); add(bt, 'rock', M('tex-leaves', 3), 0, 17, 0, 16, 9, 16); add(bt, 'rock', M('tex-leaves', 2, 0xc8f0a8), 5, 14, 3, 9, 6, 9); add(bt, 'rock', M('tex-leaves', 2, 0xc8f0a8), -5, 15, -2, 9, 6, 9); add(bt, 'box', C(0x2a1a10), 0, 1.5, 2.15, 1.4, 2.4, .2); }); solid(-112, 92, 2.6);
  for(i = 0; i < 9; i++){ a = i*.7; x = -112 + Math.sin(a)*(7 + i % 3); z = 100 + Math.cos(a)*(7 + i % 3); (function(i){ prop(i % 2 ? 'mushroom' : 'mushroom_p', g, x, heightW(x, z), z, i*1.3, 1.9, 0, function(q){ q.scale.setScalar(1); add(q, 'cyl6', C(0xf4ead8), 0, .5, 0, .4, 1, .4); add(q, 'half', C(i % 2 ? 0xd8463a : 0x8a4fc8), 0, 1, 0, 1.6, .9, 1.6); }); })(i); }
  sign(g, -60, 115, .8); lantern(g, -64, 109, 0xb8ff8a); lantern(g, -88, 108, 0xb8ff8a); lantern(g, -102, 104, 0xb8ff8a);
  // ----- the swamp: a rope bridge over the river, lanterns and a little shrine
  g = rg('swamp'); prop('bridge', g, -147.5, 0, -10, 0, 1, 0, function(br){ for(var i = -7; i <= 7; i++) add(br, 'box', M('tex-wood', 1), i*1.5, 1.0 - Math.abs(i)*.02, 0, 1.3, .16, 3.4);
    [-11, 11].forEach(function(sx){ [-1.8, 1.8].forEach(function(sz){ add(br, 'cyl6', M('tex-wood', 1), sx, 1.4, sz, .3, 2.6, .3); }); }); [-1.8, 1.8].forEach(function(sz){ add(br, 'box', C(0xc8a86a), 0, 2.2, sz, 22, .08, .08); }); });
  for(i = -8; i <= 8; i++) PLAT.push({x:-147.5 + i*1.3, z:-10, r:1.75, y:1.08});
  for(i = 0; i < 9; i++){ a = i*.7; lantern(g, -150 + Math.sin(a)*(22 + (i % 3)*11), -10 + Math.cos(a)*(18 + (i % 4)*9), 0xa8ffb0); }
  prop('shrine', g, -188, heightW(-188, -10), -10, 0, 1, 0, function(q){ add(q, 'cyl', M('tex-castle', 1), 0, .3, 0, 5, .6, 5); for(var i = 0; i < 4; i++){ var a = i*1.5708 + .78; add(q, 'cyl', M('tex-castle', 1), Math.sin(a)*2, 2, Math.cos(a)*2, .5, 3.4, .5); } add(q, 'cone', C(0x6a5aa8), 0, 4.6, 0, 5.4, 1.8, 5.4); add(q, 'sph', B(0xa8ffb0), 0, 1.6, 0, .9); });
  // ----- the castle: walls, four towers, banners, a red carpet and the throne made of books
  g = rg('castle'); h = 7; var wm = M('tex-castle', 3), pm = C(0x7a4fc0);
  prop('castle', g, 0, h, 0, 0, 1, 0, function(q){
    [[-22, -14, 22, -14], [-22, -14, -22, 34], [22, -14, 22, 34], [-22, 34, -4.5, 34], [4.5, 34, 22, 34]].forEach(function(w){ var len = dist(w[0], w[1], w[2], w[3]); add(q, 'box', wm, (w[0] + w[2])/2, 3, (w[1] + w[3])/2, w[0] === w[2] ? 1.6 : len, 6, w[0] === w[2] ? len : 1.6); });
    [[-22, -14], [22, -14], [-22, 34], [22, 34]].forEach(function(t){ add(q, 'cyl', wm, t[0], 5, t[1], 5.6, 10, 5.6); add(q, 'cone', pm, t[0], 12, t[1], 7, 4.4, 7); });
    add(q, 'box', wm, 0, 7, 34, 11, 2, 1.8); [-5.2, 5.2].forEach(function(sx){ add(q, 'box', wm, sx, 4, 34, 1.6, 8, 2.2); });
    add(q, 'box', C(0xc8303a), 0, .04, 12, 4, .06, 40); add(q, 'box', M('tex-castle', 2), 0, .4, -8, 12, .8, 8); });
  [[-22, -14, 22, -14], [-22, -14, -22, 34], [22, -14, 22, 34], [-22, 34, -4.5, 34], [4.5, 34, 22, 34]].forEach(function(w){ wall(w[0], w[1], w[2], w[3], 1.1); });
  [[-22, -14], [22, -14], [-22, 34], [22, 34]].forEach(function(t){ solid(t[0], t[1], 3); });
  prop('throne', g, 0, h + .8, -9.4, 0, 1, 0, function(q){ throneSpr = billboard('throne', 6, q, 0, 0, .4); });
  for(i = 0; i < 6; i++){ x = i % 2 ? 12 : -12; z = -6 + Math.floor(i/2)*13; (function(i){ prop('pillar', g, x, h, z, 0, 1, i % 2 ? 0x7a4fc0 : 0xd8a83a, function(q){ add(q, 'cyl', wm, 0, 3, 0, 1.2, 6, 1.2); add(q, 'box', i % 2 ? pm : C(0xd8a83a), 0, 4.4, .7, 1.6, 3, .08); }); })(i); solid(x, z, .9); }
  [-9, 9].forEach(function(sx){ lantern(g, sx, 40, 0xffe08a); });
  // ----- the desert: giant lost things half buried in the sand
  g = rg('desert');
  prop('spoon', g, 132, heightW(132, -40), -40, .6, 1, 0, function(sp){ add(sp, 'cyl', C(0xd8dde4), 0, 5, 0, .9, 10, .5); add(sp, 'sph', C(0xd8dde4), 0, 11.5, 0, 4.4, 5.6, 1.2); }, {rz:.5}); solid(132, -40, 1.6);
  prop('boot', g, 172, heightW(172, -4) - .4, -4, -.7, 1, 0, function(bo){ add(bo, 'box', C(0x8a5a34), 0, 3, 0, 4, 6.4, 4.4); add(bo, 'box', C(0x8a5a34), 0, 1.2, 3.2, 3.8, 2.6, 5); add(bo, 'box', C(0x4a2e1a), 0, .15, 1.4, 4.2, .5, 8); add(bo, 'tor', C(0xd8c8a8), 0, 6.2, 0, 4, 4, 4, 1.5708); }); solid(172, -4, 3.2); solid(170, -1, 2.4);
  prop('teapot', g, 160, heightW(160, -52) + .2, -52, 0, 1, 0, function(tp){ tp.position.y += .8; add(tp, 'sph', C(0x4aa8c8), 0, 2.4, 0, 7, 6, 7); add(tp, 'cyl', C(0x4aa8c8), 3.8, 3, 0, .9, 4, .9, 0, 0, -1); add(tp, 'tor', C(0x4aa8c8), -3.6, 2.6, 0, 3, 3, 3); add(tp, 'sph', C(0xf2c95a), 0, 5.6, 0, 1.2); }, {rz:.25}); solid(160, -52, 3.6);
  prop('button', g, 126, heightW(126, 0) + 1.2, 0, 0, 1, 0, function(bt2){ bt2.position.y -= 1.2; bt2.rotation.x = 0; add(bt2, 'cyl', C(0xd63a36), 0, .5, 0, 5, 1.4, 5, 1.2); for(var i = 0; i < 4; i++) add(bt2, 'sph', C(0xf4ead8), Math.sin(i*1.57 + .7)*.9, .9, Math.cos(i*1.57 + .7)*.9 + .9, .5); }, {rx:1.2}); solid(126, 0, 2.2);
  // ----- the ice cave: tall blue walls, frozen lumps and a glowing path
  g = rg('icecave'); var im = M('tex-ice', 2, 0xffffff, {transparent:true, opacity:.88});
  for(i = 0; i < 26; i++){ a = i/26*6.2832; if(Math.abs(angDiff(a, .86)) < .34) continue; x = -100 + Math.sin(a)*44; z = -150 + Math.cos(a)*44; h = heightW(x, z); add(g, 'cone', im, x, h + 9, z, 13, 22 + (i % 3)*6, 13); solid(x, z, 5.4); }
  for(i = 0; i < 7; i++){ a = i*.9 + .4; x = -100 + Math.sin(a)*(12 + i*2.4); z = -150 + Math.cos(a)*(12 + i*2.4); add(g, 'sph', B(0x8af0ff), x, heightW(x, z) + .25, z, .7, .3, .7); }
  // ----- the volcano: a kitchen in the crater with a giant stone oven, pots and a chef's hat on a rock
  g = rg('volcano'); h = 14;
  prop('oven', g, 100, h, -167, 0, 1, 0, function(ov){ add(ov, 'box', M('tex-castle', 2, 0x9a8a80), 0, 2.6, 0, 9, 5.2, 4); add(ov, 'half', M('tex-castle', 2, 0x9a8a80), 0, 5.2, 0, 9, 5, 4); add(ov, 'box', B(0xff9a2a), 0, 1.8, 2.02, 4, 2.6, .1); add(ov, 'cyl', M('tex-castle', 1, 0x9a8a80), 3, 8, -.6, 1.4, 5, 1.4); }); wall(96, -167, 104, -167, 2.2);
  prop('hatrock', g, 115, h, -143, 0, 1, 0, function(q){ add(q, 'rock', M('tex-lava', 1), 0, .8, 0, 2.6, 1.8, 2.6); add(q, 'cyl', C(0xffffff), 0, 2.2, 0, 1.1, 1, 1.1); add(q, 'sph', C(0xffffff), 0, 2.9, 0, 1.7, 1, 1.7); }); solid(115, -143, 1.4);
  [[89, -141], [87, -158]].forEach(function(p){ prop('pot', g, p[0], h, p[1], p[0], 1, 0, function(q){ add(q, 'cyl', C(0x4a4a52), 0, .8, 0, 2.2, 1.6, 2.2); add(q, 'cyl', C(0xd88a3a), 0, 1.62, 0, 1.9, .04, 1.9); }); solid(p[0], p[1], 1.3); });
  // ----- the beanstalk and the cloud land on top of it
  g = rg('bean'); var gm = C(0x4aa83a), lm = C(0x6ac84a);
  prop('beanstalk', g, 165, 2, 95, 0, 1, 0, function(q){ for(var i = 0; i < 20; i++){ var a = i*.8; add(q, 'cyl', gm, Math.sin(a)*1.1, i*4.1 + 2, Math.cos(a)*1.1, 4.2 - i*.06, 4.6, 4.2 - i*.06, .12*Math.cos(a), 0, .12*Math.sin(a)); } });
  solid(165, 95, 2.6);
  for(i = 0; i < 41; i++){ a = i*.82; x = 165 + Math.sin(a)*6.4; z = 95 + Math.cos(a)*6.4; var ly = 3.4 + i*1.86, lf = add(g, 'disc', lm, x, ly - .15, z, 5.4, .3, 5.4), pl = {x:x, z:z, r:2.7, y:ly, leaf:i, mesh:lf}; lf.rotation.y = a; lf.userData.p = pl; PLAT.push(pl); beanLeaves.push(pl); }
  OM.ready.then(function(ok){ if(ok && OM.lib.leaf){ var d = omDraws('leaf')[0].geo; beanLeaves.forEach(function(p){ p.mesh.geometry = d; }); } });
  g = rg('clouds'); g.userData.c = {x:165, z:95};
  cloudDisc = add(g, new T.CylinderGeometry(62, 58, 1, 28), M('tex-cloud', 10), 165, CLOUD_Y - .5, 95); PLAT.push({x:165, z:95, r:60, y:CLOUD_Y, cloud:1});
  var cm = M('tex-cloud', 2);
  prop('cloudcastle', g, 165, CLOUD_Y, 58, 0, 1, 0, function(cc){ add(cc, 'box', cm, 0, 4, 0, 18, 8, 10); [-10, 10].forEach(function(sx){ add(cc, 'cyl', cm, sx, 6, 3, 5, 12, 5); add(cc, 'cone', C(0xf4a8c8), sx, 14, 3, 6.4, 4, 6.4); }); add(cc, 'cone', C(0xf4a8c8), 0, 10.5, 0, 12, 5, 9); add(cc, 'box', C(0x8a6ac8), 0, 2, 5.05, 3, 4, .1); }); wall(156, 58, 174, 58, 4.2);
  var puffs = []; for(i = 0; i < 16; i++){ a = i*.9; x = 165 + Math.sin(a)*(24 + (i % 4)*8); z = 95 + Math.cos(a)*(24 + (i % 4)*8); puffs.push([x, CLOUD_Y + 1, z, 5 + (i % 3)*2, 3.6, 5 + (i % 2)*2]); } many('sph', cm, puffs, g);
  // ----- the paper land: five story stones in a ring
  g = rg('paper');
  for(i = 0; i < 5; i++){ a = i/5*6.2832; x = Math.sin(a)*17; z = -178 + Math.cos(a)*17; h = heightW(x, z); add(g, 'cyl', M('tex-castle', 1), x, h + .5, z, 2.4, 1, 2.4); var glow = add(g, 'sph', B(0xffd84a), x, h + 2, z, 1.2); var pg = add(g, 'box', M('tex-paper', 1), x, h + 2, z, 1.5, 2, .1); pedestals.push({x:x, z:z, y:h, glow:glow, page:pg, erased:false}); solid(x, z, 1.3); }
  // ----- Last Page Hill: one giant glowing page standing like a doorway
  g = rg('hill'); h = heightW(0, -95); lastPage = grp(g, 0, h, -99); add(lastPage, 'box', M('tex-paper', 2), 0, 6, 0, 8.4, 12, .5); add(lastPage, 'box', B(0xffe08a, {transparent:true, opacity:.75}), 0, 5.4, .3, 5, 9.6, .1); add(lastPage, 'box', C(0x7a4fc0), -4.5, 6, 0, .7, 12.4, .8); add(lastPage, 'box', C(0x7a4fc0), 4.5, 6, 0, .7, 12.4, .8); add(lastPage, 'box', C(0x7a4fc0), 0, 12.3, 0, 9.7, .7, .8); wall(-4.5, -99, 4.5, -99, 1);
})();
function cull(px, pz){ for(var k in RG){ var g = RG[k], c = g.userData.c; g.visible = !c || dist(px, pz, c.x, c.z) < 215; } scatterCull(px, pz); }

// ---------- people built from simple shapes: the stand-ins for the Blender family models (see figure() in models.js) ----------
var SKIN = 0xf2c8a0;
function person(o){
  var g = new T.Group(), s = o.s || 1, p = g.userData.parts = {};
  var body = grp(g, 0, 0, 0); p.body = body; body.scale.setScalar(s);
  var mTop = new T.MeshLambertMaterial({color:o.top}), mLeg = C(o.legs || 0x5a4630), mBoot = C(o.boots || 0x6a4226), mSkin = C(o.skin || SKIN), mHair = C(o.hair || 0x9a6234);
  p.mTop = mTop;
  ['L', 'R'].forEach(function(sd, i){ var sx = i ? .17 : -.17, leg = grp(body, sx, .78, 0); if(!o.gown){ add(leg, 'cyl', mLeg, 0, -.3, 0, .2, .6, .2); add(leg, 'box', mBoot, 0, -.66, .05, .22, .26, .36); } p['leg' + sd] = leg;
    var arm = grp(body, i ? .33 : -.33, 1.28, 0); add(arm, 'cyl', o.sleeve ? C(o.sleeve) : mTop, 0, -.24, 0, .15, .5, .15); add(arm, 'sph', mSkin, 0, -.54, 0, .17); arm.rotation.z = i ? .16 : -.16; p['arm' + sd] = arm; });
  if(o.gown){ add(body, 'cone', mTop, 0, .62, 0, 1.25, 1.3, 1.25); add(body, 'cyl', mTop, 0, 1.12, 0, .52, .5, .4); }
  else { add(body, 'taper', mTop, 0, 1.06, 0, .62, .66, .46); add(body, 'cyl', mTop, 0, .7, 0, .66, .22, .5); add(body, 'cyl', C(o.belt || 0x6a4226), 0, .82, 0, .66, .08, .5); }
  if(o.apron) add(body, 'box', C(o.apron), 0, .92, .23, .44, .78, .06);
  var head = grp(body, 0, 1.72, 0); p.head = head; add(head, 'sph', mSkin, 0, 0, 0, .62, .64, .6);
  var hairM = add(head, 'sph', mHair, 0, .1, -.05, .68, .62, .66); p.hair = hairM;
  if(o.long){ add(head, 'sph', mHair, 0, -.25, -.16, .66, .9, .44); }
  if(o.short) hairM.scale.set(.64, .5, .62);
  [-.12, .12].forEach(function(ex){ add(head, 'sph', C(0x2a1a10), ex, .02, .27, .07, .09, .05); }); add(head, 'box', C(0xb8504a), 0, -.14, .28, .14, .035, .03);
  if(o.beard) add(head, 'sph', C(o.beard), 0, -.2, .12, .5, .36, .42);
  if(o.crown){ add(head, 'cyl', C(0xf2c230), 0, .4, 0, .36, .16, .36); }
  if(o.hood){ add(head, 'sph', C(o.hood), 0, .08, -.06, .76, .74, .74); add(body, 'cone', C(o.hood), 0, 1.25, -.12, .8, .7, .5); }
  // cape, bag and hat can be changed any time (see dress)
  p.cape = add(body, 'box', new T.MeshLambertMaterial({color:o.cape || 0xb83a34}), 0, 1.0, -.27, .62, .78, .05, .16); p.cape.visible = !!o.cape;
  p.collar = add(body, 'cyl', p.cape.material, 0, 1.4, 0, .5, .12, .46); p.collar.visible = !!o.cape;
  p.bag = add(body, 'box', new T.MeshLambertMaterial({color:o.bag || 0x8a5a34}), .34, .78, -.02, .16, .3, .34); p.bag.visible = !!o.bag;
  p.hat = grp(head, 0, .28, 0);
  p.hand = grp(p.armR, 0, -.56, .05);
  if(o.prop === 'hammer'){ add(p.hand, 'cyl6', M('tex-wood', 1), 0, 0, .25, .06, .7, .06, 1.57); add(p.hand, 'box', C(0x6a6a72), 0, 0, .6, .3, .22, .22); }
  if(o.prop === 'bow'){ var bw = add(p.armL, 'tor', C(0x8a5a34), 0, -.5, .1, 1.1, 1.1, .6); bw.rotation.y = 1.57; }
  if(o.prop === 'scroll'){ add(p.hand, 'cyl', C(0xf4ead8), 0, 0, .12, .1, .4, .1, 0, 0, 1.57); }
  return g;
}
var HATS = ['none', 'feather cap', 'wizard hat', 'paper crown', 'chef hat', 'pot helmet', 'space helmet'];
function setHat(p, kind, col){ var h = p.hat; while(h.children.length) h.remove(h.children[0]);
  if(kind === 1){ add(h, 'cone', C(col || 0x3f8a3a), 0, .12, -.04, .62, .34, .7); add(h, 'box', C(0xd63a36), .2, .3, -.1, .04, .4, .12, 0, 0, -.5); }
  else if(kind === 2){ add(h, 'cyl', C(0x4a3aa8), 0, .02, 0, .95, .05, .95); add(h, 'cone', C(0x4a3aa8), 0, .42, 0, .56, .8, .56); add(h, 'sph', C(0xf2c230), 0, .82, 0, .12); }
  else if(kind === 3){ add(h, 'cyl', C(0xf2c230), 0, .1, 0, .5, .2, .5); for(var i = 0; i < 5; i++) add(h, 'cone4', C(0xf2c230), Math.sin(i*1.257)*.21, .26, Math.cos(i*1.257)*.21, .12, .18, .12); }
  else if(kind === 4){ add(h, 'cyl', C(0xffffff), 0, .14, 0, .44, .3, .44); add(h, 'sph', C(0xffffff), 0, .4, 0, .66, .4, .66); }
  else if(kind === 5){ add(h, 'half', C(0x9a9aa2), 0, -.02, 0, .72, .7, .72); add(h, 'cyl', C(0x6a6a72), 0, 0, .44, .08, .08, .3, 1.57); }
  else if(kind === 6){ add(h, 'sph', C(0xd8e8ff, {transparent:true, opacity:.45}), 0, -.2, 0, .95); add(h, 'cyl', C(0xe8791c), 0, -.52, 0, .7, .1, .7); }
}
var TUNICS = [0x5a8a3a, 0x3a6ad0, 0xd63a36, 0x8a4fc8, 0xe8791c, 0x1fa39a, 0x3a3a44, 0xf2c230], CAPES = [0xb83a34, 0x3a6ad0, 0x5a8a3a, 0x8a4fc8, 0xf2c230, 0x2a2a34, 0xf4ead8, 0], BAGS = [0x8a5a34, 0x3a3a44, 0xd63a36, 0x1fa39a];
function dress(p, c){ if(p.g && p.g.userData.mp) dressModel(p.g, c); p.mTop.color.set(TUNICS[c.tunic] || TUNICS[0]); var cc = CAPES[c.cape]; p.cape.visible = p.collar.visible = !!cc; if(cc) p.cape.material.color.set(cc); p.bag.material.color.set(BAGS[c.bag] || BAGS[0]); setHat(p, c.hat || 0); }
function walkAnim(p, ph, amt){ var s = Math.sin(ph)*amt; p.legL.rotation.x = s; p.legR.rotation.x = -s; p.armL.rotation.x = -s*.8; if(!p.busy) p.armR.rotation.x = s*.8; }

// ---------- rides built from simple shapes (matched to rides.png) ----------
var RIDESEAT = {snail:[2.07], ostrich:[2.38], skateboard:[.37, 1], carpet:[.57, 0, 1], cart:[.75, 1], horse:[1.38]};
function rideModel(kind){
  var mo = omMake(kind), rs = RIDESEAT[kind];
  if(mo && rs){ mo.userData.seat = rs[0]; if(rs[1]) mo.userData.stand = 1; if(rs[2]) mo.userData.sit = 1; var lg = mo.children.filter(function(c){ return /_leg\d/.test(c.name); }); mo.userData.parts = {legs:lg.length ? lg : null}; return mo; }
  var g = new T.Group(), p = g.userData.parts = {}, i;
  if(kind === 'snail'){ add(g, 'sph', C(0xf2c95a), 0, .4, .3, 1.1, .6, 2.6); add(g, 'sph', C(0xd8662a), 0, 1.15, -.3, 1.5, 1.7, 1.7); add(g, 'sph', C(0xb8461a), 0, 1.15, -.3, 1.56, 1.1, 1.1); add(g, 'sph', C(0xf2c95a), 0, 1.0, 1.4, .7); [-.2, .2].forEach(function(x){ add(g, 'cyl6', C(0xf2c95a), x, 1.6, 1.5, .08, .7, .08); add(g, 'sph', C(0x2a1a10), x, 2, 1.5, .16); }); add(g, 'box', C(0x7a4fc0), 0, 2.02, -.2, .8, .12, .9); g.userData.seat = 2.0; }
  else if(kind === 'ostrich'){ add(g, 'sph', C(0x3a3a6a), 0, 1.7, 0, 1.2, 1.1, 1.7); add(g, 'sph', C(0xf4ead8), 0, 1.8, -.9, .9, .8, .7); add(g, 'cyl6', C(0xf4ead8), 0, 2.6, .9, .2, 1.6, .2, .3); add(g, 'sph', C(0xf4ead8), 0, 3.4, 1.2, .5); add(g, 'cone', C(0xf2a83a), 0, 3.4, 1.6, .2, .5, .2, 1.57); p.legs = [-.3, .3].map(function(x){ var l = grp(g, x, 1.3, 0); add(l, 'cyl6', C(0xf2a83a), 0, -.65, 0, .1, 1.3, .1); add(l, 'box', C(0xf2a83a), 0, -1.27, .15, .2, .06, .5); return l; }); add(g, 'box', C(0x7a4fc0), 0, 2.28, 0, .8, .12, .8); g.userData.seat = 2.25; }
  else if(kind === 'skateboard'){ add(g, 'box', C(0xd63a36), 0, .3, 0, .7, .08, 2.2); add(g, 'box', C(0xf2c230), 0, .345, 0, .3, .02, 1.4); [[-.3, .7], [.3, .7], [-.3, -.7], [.3, -.7]].forEach(function(w){ add(g, 'cyl', C(0xb82a2a), w[0], .14, w[1], .28, .16, .28, 0, 0, 1.57); }); g.userData.seat = .36; g.userData.stand = 1; }
  else if(kind === 'carpet'){ p.rug = add(g, 'box', C(0x7a4fc0), 0, .5, 0, 1.7, .08, 2.6); add(g, 'box', C(0xd63a36), 0, .55, 0, 1.3, .02, 2.1); add(g, 'cone4', C(0xf2c230), 0, .57, 0, .9, .02, .9); [[-.8, 1.3], [.8, 1.3], [-.8, -1.3], [.8, -1.3]].forEach(function(w){ add(g, 'cone', C(0xf2c230), w[0], .42, w[1], .16, .3, .16, 3.14); }); g.userData.seat = .56; g.userData.sit = 1; }
  else if(kind === 'cart'){ var wm = C(0xb8bcc4); add(g, 'box', wm, 0, .7, 0, 1.1, .06, 1.7); [[-.55, 0, .06, 1.7], [.55, 0, .06, 1.7], [0, .85, 1.1, .06], [0, -.85, 1.1, .06]].forEach(function(w){ var m = add(g, 'box', C(0xb8bcc4, {transparent:true, opacity:.6}), w[0], 1.1, w[1], w[2], .8, w[3]); }); add(g, 'box', C(0xd63a36), 0, 1.6, -.95, 1.2, .1, .1); [[-.5, .7], [.5, .7], [-.5, -.7], [.5, -.7]].forEach(function(w){ add(g, 'cyl', C(0xb82a2a), w[0], .22, w[1], .44, .14, .44, 0, 0, 1.57); }); add(g, 'cyl6', C(0xd8a83a), .5, 2, .8, .05, 1.6, .05); add(g, 'box', C(0xd63a36), .5, 2.6, .5, .04, .4, .6); g.userData.seat = .75; g.userData.stand = 1; }
  else { add(g, 'sph', C(0xf2e2c0), 0, .85, 0, .8, .7, 1.3); add(g, 'sph', C(0xf2e2c0), 0, 1.25, .75, .55, .6, .7); add(g, 'sph', C(0xf2d488), 0, 1.5, .55, .5, .5, .5); add(g, 'sph', C(0xf2d488), 0, .9, -.75, .3, .7, .3); p.legs = [[-.25, .4], [.25, .4], [-.25, -.4], [.25, -.4]].map(function(w){ var l = grp(g, w[0], .6, w[1]); add(l, 'cyl6', C(0xf2e2c0), 0, -.3, 0, .16, .6, .16); return l; }); add(g, 'box', C(0xd63a36), 0, 1.22, -.05, .7, .1, .7); add(g, 'box', C(0x3a6ad0), 0, 1.0, -.05, .86, .4, .5); g.userData.seat = 1.2; }
  return g;
}

// ---------- weather you can see ----------
var WX = {n:700, pts:null, vel:null, kind:'sunny', wind:{x:0, z:0}};
(function(){ var geo = new T.BufferGeometry(), a = new Float32Array(WX.n*3); for(var i = 0; i < WX.n; i++){ a[i*3] = rnd(-40, 40); a[i*3 + 1] = rnd(0, 30); a[i*3 + 2] = rnd(-40, 40); } geo.setAttribute('position', new T.BufferAttribute(a, 3));
  var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 14, 0, 7); x.fill();
  WX.pts = new T.Points(geo, new T.PointsMaterial({size:.5, map:new T.CanvasTexture(c), transparent:true, alphaTest:.3, color:0xffffff, depthWrite:false})); WX.pts.frustumCulled = false; WX.pts.visible = false; scene.add(WX.pts); })();
var WXLOOK = {sunny:null, snowing:[0xffffff, .34, 5, 50, 190], meatballs:[0x8a4a2a, .8, 16, 50, 190], foggy:[0xffffff, .0, 0, 6, 46], windy:[0xe8a83a, .4, 3, 50, 190], frogs:[0x4ab83a, .7, 14, 50, 190]};
function setWeatherLook(kind){ WX.kind = kind; var l = WXLOOK[kind]; WX.pts.visible = !!l && l[1] > 0; if(l){ WX.pts.material.color.set(l[0]); WX.pts.material.size = l[1] || .1; } scene.fog.near = l ? l[3] : 50; scene.fog.far = l ? l[4] : 190; }
function updWeather(dt, cx, cy, cz){ var l = WXLOOK[WX.kind]; if(!l || !l[1]) return; var a = WX.pts.geometry.attributes.position.array, fall = l[2], wx = WX.kind === 'windy' ? 14 : WX.kind === 'snowing' ? 1.5 : 0, t = performance.now()*.001;
  for(var i = 0; i < WX.n; i++){ var j = i*3; a[j + 1] -= fall*dt*(.7 + (i % 5)*.12); a[j] += (wx + Math.sin(t + i)*.8)*dt; if(WX.kind === 'windy') a[j + 1] += Math.sin(t*2 + i)*dt*2;
    if(a[j + 1] < cy - 6 || a[j] > cx + 40){ a[j] = cx + rnd(-40, WX.kind === 'windy' ? 0 : 40); a[j + 1] = cy + rnd(WX.kind === 'windy' ? -4 : 12, 26); a[j + 2] = cz + rnd(-40, 40); }
    if(a[j] < cx - 42) a[j] += 80; if(a[j + 2] < cz - 42) a[j + 2] += 80; else if(a[j + 2] > cz + 42) a[j + 2] -= 80; }
  WX.pts.geometry.attributes.position.needsUpdate = true; }

// ---------- little effects: confetti puffs, rings and floating words ----------
var FX = [], RINGGEO = new T.RingGeometry(.86, 1, 28); RINGGEO.rotateX(-Math.PI/2);
function ringFx(x, y, z, r, t, col){ var m = new T.Mesh(RINGGEO, new T.MeshBasicMaterial({color:col, transparent:true, opacity:.8, depthWrite:false, side:T.DoubleSide})); m.position.set(x, y + .12, z); scene.add(m); FX.push({m:m, t:t, t0:t, r:r, kind:'ring'}); }
var PUFFGEO = new T.PlaneGeometry(.28, .28);
function puff(x, y, z, col, n, sp){ for(var i = 0; i < (n || 8); i++){ var m = new T.Mesh(PUFFGEO, B(Array.isArray(col) ? col[i % col.length] : col, {side:T.DoubleSide})); m.position.set(x, y, z); m.rotation.set(rnd(0, 6), rnd(0, 6), 0); scene.add(m); var a = rnd(0, 6.28), v = rnd(1, sp || 5); FX.push({m:m, t:.8, t0:.8, kind:'bit', vx:Math.cos(a)*v, vz:Math.sin(a)*v, vy:rnd(2, 7)}); } }
var CONF = [0xf2c230, 0xd63a36, 0x3a6ad0, 0x5ab84a, 0xf4ead8, 0xe0559a];
function updFx(dt){ for(var i = FX.length - 1; i >= 0; i--){ var f = FX[i]; f.t -= dt; if(f.t <= 0){ scene.remove(f.m); if(f.kind === 'ring') f.m.material.dispose(); FX.splice(i, 1); continue; }
  if(f.kind === 'ring'){ var k = 1 - f.t/f.t0; f.m.scale.setScalar(.3 + f.r*k); f.m.material.opacity = .8*(1 - k); } else { f.vy -= 16*dt; f.m.position.x += f.vx*dt; f.m.position.y += f.vy*dt; f.m.position.z += f.vz*dt; f.m.rotation.x += dt*8; f.m.rotation.y += dt*6; } } }
var SHADOW = new T.CircleGeometry(.5, 14); SHADOW.rotateX(-Math.PI/2);
var SHADM = new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.24, depthWrite:false});
function shadow(r){ var m = new T.Mesh(SHADOW, SHADM); m.scale.setScalar(r); m.renderOrder = 1; scene.add(m); return m; }
