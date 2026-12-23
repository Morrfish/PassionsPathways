// Erica: Hometown Hero - 3D building blocks: shared materials, a geometry batcher, people, animals, vehicles and props.
(function(){
'use strict';
var T = THREE, E = window.E, G = E.gfx = {};
var loader = new T.TextureLoader();
// material table: map = texture file in tex/, fb = flat stand-in colour if the picture is missing
var MATS = {
  plain:{}, bplain:{}, wall:{},
  brick:{map:'brick', fb:0xb5452f}, siding:{map:'siding', fb:0xf4f4f4}, shingles:{map:'shingles', fb:0x55585f}, barn:{map:'barn', fb:0xc0392b},
  wood:{map:'wood-floor', fb:0xd98a2b}, carpet:{map:'carpet', fb:0xe9d2ac}, tile:{map:'tile', fb:0xf2f2f2},
  grass:{map:'grass', fb:0x4fae2a}, field:{map:'field', fb:0x8a6a32}, road:{map:'road', fb:0x3a3b40}, sidewalk:{map:'sidewalk', fb:0xbdbab6}, water:{map:'water', fb:0x1fa6a8},
  glass:{color:0x9fd4ee, opacity:.4}
};
var mats = {};
G.mat = function(k){
  if(mats[k]) return mats[k];
  var d = MATS[k] || {}, m = new T.MeshLambertMaterial({vertexColors:true});
  if(d.opacity){ m.transparent = true; m.opacity = d.opacity; m.depthWrite = false; m.color.set(d.color); m.vertexColors = false; }
  if(d.map){
    m.color.set(d.fb);
    loader.load('tex/' + d.map + '.webp', function(t){ t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 2; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }, undefined, function(){});
  }
  m.userData.key = k; mats[k] = m; return m;
};
G.XRAY_KEYS = ['brick', 'siding', 'shingles', 'barn', 'bplain', 'wall'];
G.setXray = function(on){ G.XRAY_KEYS.forEach(function(k){ var m = G.mat(k); m.transparent = on; m.opacity = on ? .22 : 1; m.depthWrite = !on; m.needsUpdate = true; }); };
G.skyTex = {};
G.sky = function(n){ if(!G.skyTex[n]){ var t = loader.load('tex/sky-' + n + '.webp', undefined, undefined, function(){}); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; G.skyTex[n] = t; } return G.skyTex[n]; };
G.icon = function(n){ var t = loader.load('sprites/icon/' + n + '.webp'); t.colorSpace = T.SRGBColorSpace; return t; };

// ---------- geometry batcher: many shapes -> one mesh per material ----------
var tc = new T.Color();
function GB(){ this.p = {}; this.m = new T.Matrix4(); }
G.GB = GB;
GB.prototype.at = function(x, y, z, ry){ this.m.makeRotationY(ry || 0); this.m.setPosition(x, y, z); return this; };
GB.prototype.push = function(geo, mat, color, uvw){
  geo.applyMatrix4(this.m);
  var P = this.p[mat] || (this.p[mat] = {pos:[], nor:[], uv:[], col:[], idx:[], n:0});
  var pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, idx = geo.index, base = P.n, i;
  tc.set(color === undefined ? 0xffffff : color);
  for(i = 0; i < pos.count; i++){
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    P.pos.push(x, y, z); P.nor.push(nx, ny, nz); P.col.push(tc.r, tc.g, tc.b);
    if(uvw){ var ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); if(ay >= ax && ay >= az) P.uv.push(x/uvw, z/uvw); else if(ax > az) P.uv.push(z/uvw, y/uvw); else P.uv.push(x/uvw, y/uvw); }
    else if(uv) P.uv.push(uv.getX(i), uv.getY(i)); else P.uv.push(0, 0);
  }
  if(idx){ for(i = 0; i < idx.count; i++) P.idx.push(idx.getX(i) + base); } else { for(i = 0; i < pos.count; i++) P.idx.push(base + i); }
  P.n += pos.count; geo.dispose(); return this;
};
GB.prototype.box = function(mat, col, cx, cy, cz, sx, sy, sz, uvw, ry){ var g = new T.BoxGeometry(sx, sy, sz); if(ry) g.rotateY(ry); g.translate(cx, cy, cz); return this.push(g, mat, col, uvw); };
GB.prototype.cyl = function(mat, col, cx, cy, cz, rt, rb, h, seg, uvw){ var g = new T.CylinderGeometry(rt, rb, h, seg || 8); g.translate(cx, cy, cz); return this.push(g, mat, col, uvw); };
GB.prototype.cylx = function(mat, col, cx, cy, cz, r, len, seg){ var g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI/2); g.translate(cx, cy, cz); return this.push(g, mat, col); };
GB.prototype.sph = function(mat, col, cx, cy, cz, r, sx, sy, sz){ var g = new T.SphereGeometry(r, 8, 6); if(sx) g.scale(sx, sy, sz); g.translate(cx, cy, cz); return this.push(g, mat, col); };
GB.prototype.pyr = function(mat, col, cx, y0, cz, sx, h, sz, uvw){ var g = new T.ConeGeometry(.7071, h, 4); g.rotateY(Math.PI/4); g.scale(sx, 1, sz); g.translate(cx, y0 + h/2, cz); g = g.toNonIndexed(); g.computeVertexNormals(); return this.push(g, mat, col, uvw); };
// gable roof: a triangular prism, ridge along 'x' or 'z'
GB.prototype.prism = function(mat, col, cx, y0, cz, sx, h, sz, axis, uvw){
  var a = axis === 'z', hx = (a ? sz : sx)/2, hz = (a ? sx : sz)/2, y1 = y0 + h;
  var A = [-hx, y0, hz], B = [hx, y0, hz], C = [hx, y0, -hz], D = [-hx, y0, -hz], R1 = [-hx, y1, 0], R2 = [hx, y1, 0], v = [];
  [[A, B, R2], [A, R2, R1], [C, D, R1], [C, R1, R2], [D, A, R1], [B, C, R2]].forEach(function(t){ t.forEach(function(p){ v.push(p[0], p[1], p[2]); }); });
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  if(a) g.rotateY(Math.PI/2); g.translate(cx, 0, cz); return this.push(g, mat, col, uvw);
};
// flat quad on the ground (y up)
GB.prototype.quad = function(mat, col, x0, z0, x1, z1, y, uvw){
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0], 3));
  g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); return this.push(g, mat, col, uvw);
};
// upright quad between two ground points, facing by winding (used for house walls)
GB.prototype.vquad = function(mat, col, x0, z0, x1, z1, y0, y1, uvw){
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0], 3)); g.computeVertexNormals(); return this.push(g, mat, col, uvw);
};
GB.prototype.build = function(group){
  group = group || new T.Group();
  for(var k in this.p){ var P = this.p[k]; if(!P.n) continue;
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(P.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(P.col, 3)); g.setIndex(P.idx);
    var m = new T.Mesh(g, G.mat(k)); m.name = k; if(k === 'glass') m.renderOrder = 2; group.add(m);
  }
  return group;
};
G.one = function(fn, mat){ var b = new GB(); fn(b); var g = b.build(); return g.children.length === 1 ? g.children[0] : g; };
G.dispose = function(o){ o.traverse(function(c){ if(c.geometry && !c.geometry.userData.shared) c.geometry.dispose(); }); if(o.parent) o.parent.remove(o); };

// ---------- people ----------
var shadowGeo = new T.CircleGeometry(.38, 12); shadowGeo.rotateX(-Math.PI/2); shadowGeo.userData.shared = true;
var shadowMat = new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.25, depthWrite:false});
G.shadow = function(s){ var m = new T.Mesh(shadowGeo, shadowMat); m.scale.setScalar(s || 1); m.position.y = .03; m.renderOrder = 1; return m; };
G.PEOPLE = {
  erica:{h:1.65, skin:0xf2c6a0, hair:0x8a5a34, style:'curly', glasses:0xf3e4e8, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5},
  gideon:{h:1.84, skin:0xeebf9a, hair:0x8a5d3a, style:'bald', beard:0x7a5234, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, wide:1.12},
  claire:{h:1.5, skin:0xf2c6a0, hair:0xb07a45, style:'long', glasses:0xf3e4e8, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.08},
  caleb:{h:1.34, skin:0xf2c6a0, hair:0xa87440, style:'short', glasses:0x222222, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.16},
  corbin:{h:1.1, skin:0xf2c6a0, hair:0x8f6238, style:'short', shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.28},
  farmer:{h:1.72, skin:0xeab890, hair:0xe8e8e8, style:'short', cap:0x4a8a3a, beard:0xe8e8e8, stache:1, shirt:0x3f6fb0, sleeve:0xb03a3a, pants:0x3f6fb0, shoes:0x5a4030, wide:1.1},
  teacher:{h:1.62, skin:0xf2c6a0, hair:0x6a4028, style:'bun', glasses:0x4a2a1a, shirt:0xf0d8b8, sleeve:0x7a3f9a, pants:0x4a4a5a, shoes:0x3a2a2a},
  mail:{h:1.76, skin:0xf0c098, hair:0x5a3a22, style:'short', cap:0x2f4a8a, shirt:0x6f9ad0, sleeve:0x6f9ad0, pants:0x2f3f6a, shoes:0x222222},
  cook:{h:1.6, skin:0xf5c8a8, hair:0xe8c860, style:'curly', cap:0xd03030, shirt:0xf5f5f5, sleeve:0xf5f5f5, pants:0xd03030, shoes:0xf5f5f5, wide:1.12},
  busdriver:{h:1.7, skin:0xeab890, hair:0xb0b0b0, style:'short', cap:0x2a3050, glasses:0x222222, stache:1, beard:0, shirt:0x2a3050, sleeve:0x2a3050, pants:0x3a3a44, shoes:0x222222, wide:1.15},
  mayor:{h:1.6, skin:0xf2c6a0, hair:0xc8c8cc, style:'bob', glasses:0x7a3a2a, shirt:0x9a2a4a, sleeve:0x9a2a4a, pants:0x4a4a55, shoes:0x3a2a2a}
};
G.person = function(def, opts){
  opts = opts || {};
  var d = typeof def === 'string' ? G.PEOPLE[def] : def, s = d.h/1.7, kid = d.kid || 1, wide = d.wide || 1;
  var root = new T.Group(), body = new T.Group(); root.add(body); body.scale.setScalar(s);
  var M = G.mat('plain');
  function part(fn){ var b = new GB(); fn(b); var g = b.build(); var m = g.children[0]; g.remove(m); return m; }
  // torso + head (one mesh)
  var hy = 1.6, hr = .17*kid;
  var torso = part(function(b){
    b.box('plain', d.shirt, 0, 1.13, 0, .42*wide, .56, .25*wide);
    b.box('plain', d.sleeve, 0, 1.39, 0, .44*wide, .06, .26*wide);        // raglan collar band
    b.cyl('plain', d.skin, 0, 1.44, 0, .06, .07, .08, 8);
    b.sph('plain', d.skin, 0, hy, 0, hr, 1, 1.08, 1);
    b.sph('plain', 0x2a2420, -.06*kid, hy + .02, hr*.9, .022); b.sph('plain', 0x2a2420, .06*kid, hy + .02, hr*.9, .022);
    b.box('plain', 0xb8544a, 0, hy - .075*kid, hr*.93, .075, .018, .02);
    var hc = d.hair, r = hr;
    if(d.style === 'curly'){ [[0, .12, 0, 1.05], [-.13, .05, -.02, .8], [.13, .05, -.02, .8], [0, .03, -.13, .95], [-.1, -.08, -.08, .75], [.1, -.08, -.08, .75], [-.16, -.07, .02, .6], [.16, -.07, .02, .6], [-.08, .13, .08, .6], [.08, .13, .08, .6], [0, -.12, -.13, .7]].forEach(function(c){ b.sph('plain', hc, c[0]*kid, hy + c[1]*kid, c[2]*kid, r*c[3]*.72); }); }
    else if(d.style === 'long'){ b.sph('plain', hc, 0, hy + .04, -.02, r*1.06, 1.04, 1, 1.04); b.box('plain', hc, 0, hy - .2, -.1*kid, .3*kid, .46, .1); b.box('plain', hc, -.15*kid, hy - .12, 0, .06, .34, .16); b.box('plain', hc, .15*kid, hy - .12, 0, .06, .34, .16); }
    else if(d.style === 'short'){ b.sph('plain', hc, 0, hy + .05, -.02, r*1.03, 1.03, .9, 1.05); }
    else if(d.style === 'bun'){ b.sph('plain', hc, 0, hy + .04, -.02, r*1.05, 1.04, .95, 1.05); b.sph('plain', hc, 0, hy + .21, -.04, .08); }
    else if(d.style === 'bob'){ b.sph('plain', hc, 0, hy + .03, -.02, r*1.1, 1.08, 1, 1.05); b.box('plain', hc, 0, hy - .08, -.1, .34, .2, .1); }
    else if(d.style === 'bald'){ b.sph('plain', hc, 0, hy - .01, -.035, r*1.02, 1.04, .7, 1); }
    if(d.beard){ b.sph('plain', d.beard, 0, hy - .09, .03, r*.95, 1.02, .62, 1); }
    if(d.stache){ b.box('plain', d.beard || d.hair, 0, hy - .045, hr*.95, .1, .03, .03); }
    if(d.glasses !== undefined){ b.box('plain', d.glasses, -.065*kid, hy + .02, hr*.98, .075, .05, .012); b.box('plain', d.glasses, .065*kid, hy + .02, hr*.98, .075, .05, .012); b.box('plain', d.glasses, 0, hy + .025, hr*.98, .06, .012, .012); }
    if(d.cap){ b.sph('plain', d.cap, 0, hy + .07, 0, r*1.08, 1.03, .7, 1.03); b.box('plain', d.cap, 0, hy + .08, r*1.05, .2, .025, .16); }
  });
  body.add(torso);
  function limb(x, y, fn){ var g = new T.Group(); g.position.set(x, y, 0); g.add(part(fn)); body.add(g); return g; }
  var legL = limb(-.105*wide, .86, function(b){ b.box('plain', d.pants, 0, -.4, 0, .17*wide, .8, .19); b.box('plain', d.shoes, 0, -.81, .04, .18, .1, .29); });
  var legR = limb(.105*wide, .86, function(b){ b.box('plain', d.pants, 0, -.4, 0, .17*wide, .8, .19); b.box('plain', d.shoes, 0, -.81, .04, .18, .1, .29); });
  var armL = limb(-.275*wide, 1.36, function(b){ b.box('plain', d.sleeve, 0, -.15, 0, .12, .32, .13); b.box('plain', d.skin, 0, -.44, 0, .095, .3, .1); });
  var armR = limb(.275*wide, 1.36, function(b){ b.box('plain', d.sleeve, 0, -.15, 0, .12, .32, .13); b.box('plain', d.skin, 0, -.44, 0, .095, .3, .1); });
  armL.rotation.z = -.12; armR.rotation.z = .12;
  var sh = G.shadow(s); root.add(sh);
  var P = {g:root, body:body, legL:legL, legR:legR, armL:armL, armR:armR, shadow:sh, cape:null, capeMat:null, h:d.h, ph:Math.random()*6};
  P.setCape = function(color){
    if(P.cape){ body.remove(P.cape); P.cape.children[0].geometry.dispose(); P.cape = null; }
    if(color === null || color === undefined) return;
    var cg = new T.Group(); cg.position.set(0, 1.4, -.14);
    cg.add(part(function(b){ b.box('plain', color, 0, -.4, -.02, .5, .8, .025); b.box('plain', color, 0, -.02, .05, .46, .07, .2); b.sph('plain', 0xf2c400, 0, -.02, .28, .035); }));
    cg.rotation.x = .12; body.add(cg); P.cape = cg;
  };
  // mode: 'idle' | 'walk' | 'run' | 'fly' | 'carry' | 'lift' | 'beam'
  P.pose = function(t, mode, moving, dt){
    var w = moving ? (mode === 'run' ? 16 : 9) : 0; P.ph += (dt || .016)*w;
    var a = moving ? (mode === 'run' ? 1.0 : .6) : 0, sw = Math.sin(P.ph)*a;
    var fly = mode === 'fly';
    body.rotation.x = E.lerp(body.rotation.x, fly ? (moving ? 1.15 : .25) : (mode === 'run' && moving ? .22 : 0), .15);
    body.position.y = fly ? .35 + Math.sin(t*2)*.05 : (moving ? Math.abs(Math.cos(P.ph))*.04*s : 0);
    legL.rotation.x = fly ? .15 : sw; legR.rotation.x = fly ? -.1 : -sw;
    var up = mode === 'lift' ? Math.PI : mode === 'carry' ? -1.3 : null;
    if(up !== null){ armL.rotation.x = E.lerp(armL.rotation.x, up, .2); armR.rotation.x = E.lerp(armR.rotation.x, up, .2); }
    else if(fly){ armR.rotation.x = E.lerp(armR.rotation.x, moving ? -2.9 : -.2, .15); armL.rotation.x = E.lerp(armL.rotation.x, .3, .15); }
    else if(mode === 'beam'){ armR.rotation.x = E.lerp(armR.rotation.x, -1.55, .3); armL.rotation.x = E.lerp(armL.rotation.x, 0, .2); }
    else { armL.rotation.x = E.lerp(armL.rotation.x, -sw, .4); armR.rotation.x = E.lerp(armR.rotation.x, sw, .4); }
    if(P.cape) P.cape.rotation.x = E.lerp(P.cape.rotation.x, fly ? .1 : (moving ? (mode === 'run' ? 1.1 : .55) + Math.sin(t*9)*.08 : .12 + Math.sin(t*1.5)*.03), .12);
  };
  return P;
};

// ---------- animals, vehicles, props (each one mesh, 'plain' material) ----------
function mk(fn){ var b = new GB(); fn(b); var g = b.build(); if(g.children.length === 1){ var m = g.children[0]; g.remove(m); return m; } return g; }
var PROPS = {
  dog:function(b){ b.box('plain', 0xc89a5a, 0, .32, 0, .26, .26, .6); b.box('plain', 0xc89a5a, 0, .5, .36, .24, .24, .26); b.box('plain', 0x8a5a2a, 0, .46, .52, .12, .1, .12); b.box('plain', 0x8a5a2a, -.12, .62, .32, .06, .14, .08); b.box('plain', 0x8a5a2a, .12, .62, .32, .06, .14, .08); [[-.09, .22], [.09, .22], [-.09, -.22], [.09, -.22]].forEach(function(p){ b.box('plain', 0xc89a5a, p[0], .1, p[1], .08, .2, .08); }); b.box('plain', 0xc89a5a, 0, .48, -.34, .06, .22, .06); b.box('plain', 0xba0c2f, 0, .42, .24, .27, .05, .06); },
  cat:function(b, c){ c = c || 0xe8943a; b.box('plain', c, 0, .2, 0, .16, .16, .4); b.box('plain', c, 0, .32, .24, .17, .16, .16); b.box('plain', c, -.06, .43, .24, .05, .07, .04); b.box('plain', c, .06, .43, .24, .05, .07, .04); [[-.05, .15], [.05, .15], [-.05, -.15], [.05, -.15]].forEach(function(p){ b.box('plain', c, p[0], .06, p[1], .05, .12, .05); }); b.box('plain', c, 0, .32, -.26, .04, .26, .04); b.box('plain', 0xffffff, 0, .28, .33, .08, .05, .02); },
  raccoon:function(b){ PROPS.cat(b, 0x8a8a90); b.box('plain', 0x222222, 0, .34, .325, .17, .05, .02); b.box('plain', 0x222222, 0, .36, -.26, .05, .06, .05); },
  box:function(b){ b.box('plain', 0xc49a5c, 0, .25, 0, .55, .5, .45); b.box('plain', 0xe8d8a8, 0, .505, 0, .1, .01, .45); },
  log:function(b){ var g = new T.CylinderGeometry(.35, .42, 5, 8); g.rotateZ(Math.PI/2); g.translate(0, .42, 0); b.push(g, 'plain', 0x7a5230); b.sph('plain', 0x3f8f2f, 2.9, .9, 0, 1.3, 1, .8, 1); b.sph('plain', 0x4fa53a, 3.6, .8, .5, .9); b.box('plain', 0x7a5230, -1, .8, .3, .15, .7, .15); },
  generator:function(b){ b.box('plain', 0xd0a020, 0, .45, 0, 1, .7, .7); b.box('plain', 0x333333, 0, .08, 0, 1.1, .16, .8); b.cyl('plain', 0x555555, .3, .95, 0, .08, .08, .3); b.box('plain', 0x222222, -.2, .5, .36, .3, .2, .02); },
  furnace:function(b){ b.box('plain', 0x8a9098, 0, .8, 0, .9, 1.6, .8); b.cyl('plain', 0x6a7078, 0, 1.9, 0, .15, .15, .7); b.box('plain', 0x303438, 0, .5, .41, .5, .4, .02); b.box('plain', 0xd04020, 0, .5, .42, .3, .2, .02); },
  breaker:function(b){ b.box('plain', 0x7a8088, 0, .6, 0, .12, 1.2, .12); b.box('plain', 0x9aa0a8, 0, 1.3, 0, .6, .7, .25); b.box('plain', 0xd03030, .1, 1.3, .13, .12, .25, .04); },
  lampfix:function(b){ b.cyl('plain', 0x2a2a2e, 0, 1.7, 0, .07, .1, 3.4); b.sph('plain', 0x777777, 0, 3.55, 0, .26); b.cyl('plain', 0x2a2a2e, 0, 3.8, 0, .02, .16, .16); },
  toy:function(b, c){ b.sph('plain', c || 0x3a8ae0, 0, .16, 0, .16); b.box('plain', 0xf2c400, 0, .16, 0, .34, .05, .05); },
  sock:function(b, c){ b.box('plain', c || 0xf0f0f0, 0, .06, 0, .12, .1, .3); b.box('plain', 0xba0c2f, 0, .06, .16, .13, .11, .05); },
  plot:function(b){ b.box('plain', 0x6a4424, 0, .08, 0, 1.6, .16, 1.6); b.box('plain', 0x8a5a30, 0, .17, 0, 1.4, .02, 1.4); },
  plant:function(b, c){ b.cyl('plain', 0x3a9a3a, 0, .35, 0, .04, .05, .7, 6); b.sph('plain', 0x4ab040, .18, .3, 0, .16, 1, .4, .7); b.sph('plain', 0x4ab040, -.18, .42, 0, .16, 1, .4, .7); b.sph('plain', c || 0xff6a9a, 0, .8, 0, .2); b.sph('plain', 0xffd23a, 0, .82, .12, .09); },
  corn:function(b){ b.cyl('plain', 0x5aa53a, 0, .9, 0, .04, .06, 1.8, 6); b.box('plain', 0x6ab848, .2, 1, 0, .5, .04, .12, 0, 0); b.box('plain', 0x6ab848, -.2, 1.3, 0, .5, .04, .12); b.box('plain', 0xf2d040, .08, 1.1, .05, .1, .3, .1); },
  trophy:function(b){ b.box('plain', 0x5a3a20, 0, .06, 0, .3, .12, .3); b.cyl('plain', 0xf2c400, 0, .22, 0, .04, .08, .2); b.cyl('plain', 0xf2c400, 0, .46, 0, .18, .06, .3, 10); b.box('plain', 0xf2c400, .2, .46, 0, .08, .18, .04); b.box('plain', 0xf2c400, -.2, .46, 0, .08, .18, .04); },
  lunch:function(b){ b.box('plain', 0x3a8ae0, 0, .13, 0, .34, .26, .2); b.box('plain', 0xf2c400, 0, .29, 0, .16, .05, .04); },
  folder:function(b){ b.box('plain', 0xf2c400, 0, .03, 0, .32, .05, .42); b.box('plain', 0xffffff, 0, .06, 0, .26, .02, .36); },
  pie:function(b){ b.cyl('plain', 0xc8c8cc, 0, .04, 0, .22, .18, .08, 12); b.cyl('plain', 0xd89a4a, 0, .1, 0, .2, .2, .06, 12); b.sph('plain', 0xb03030, 0, .13, 0, .1, 1, .3, 1); },
  booth:function(b, c){ c = c || 0xba0c2f; b.box('plain', 0xe8d8b0, 0, .5, 0, 2.2, 1, .9); [[-1.05, -.4], [1.05, -.4], [-1.05, .4], [1.05, .4]].forEach(function(p){ b.box('plain', 0xf5f5f5, p[0], 1.2, p[1], .07, 2.4, .07); }); b.prism('plain', c, 0, 2.4, 0, 2.5, .6, 1.2, 'x'); b.box('plain', 0xffffff, 0, 2.38, .56, 2.5, .25, .04); },
  crate:function(b){ b.box('plain', 0xb07a3a, 0, .2, 0, .5, .4, .5); b.sph('plain', 0xd03030, -.1, .43, 0, .1); b.sph('plain', 0xe0a020, .1, .43, .05, .1); b.sph('plain', 0x50a030, 0, .43, -.12, .1); },
  bag:function(b){ b.sph('plain', 0xd8c090, 0, .22, 0, .3, 1, .7, .75); b.box('plain', 0xb89a60, 0, .44, 0, .2, .08, .16); },
  sign:function(b){ b.box('plain', 0x8a8a8a, 0, .9, 0, .08, 1.8, .08); b.box('plain', 0xf2c400, 0, 1.9, 0, 1.2, .7, .06); b.box('plain', 0x222222, 0, 1.9, .04, .9, .1, .02); },
  tire:function(b){ var g = new T.TorusGeometry(.34, .14, 6, 12); g.rotateX(Math.PI/2); g.translate(0, .14, 0); b.push(g, 'plain', 0x222222); },
  leak:function(b){ b.cyl('plain', 0x8a9098, 0, .2, 0, .06, .06, .4); b.cyl('plain', 0x5ab8f0, 0, .9, 0, .5, .04, 1, 8); b.cyl('plain', 0x5ab8f0, 0, .02, 0, 1.3, 1.3, .03, 12); },
  smoke:function(b){ b.sph('plain', 0x555555, 0, .5, 0, .35); b.sph('plain', 0x777777, .2, .9, 0, .3); b.sph('plain', 0x666666, -.15, 1.2, .1, .28); b.sph('plain', 0x888888, .05, 1.6, 0, .22); },
  mud:function(b){ b.cyl('plain', 0x5a3c1e, 0, .03, 0, 3.2, 3.4, .06, 14); b.sph('plain', 0x6a4826, 1.4, .1, .6, .5, 1, .3, 1); b.sph('plain', 0x6a4826, -1.2, .1, -1, .6, 1, .3, 1); },
  basket:function(b){ b.cyl('plain', 0xc89a5a, 0, .25, 0, .45, .35, .5, 10); b.cyl('plain', 0x8a6a3a, 0, .51, 0, .47, .47, .04, 10); },
  flag:function(b){ b.cyl('plain', 0xdddddd, 0, 1.5, 0, .04, .04, 3, 6); b.box('plain', 0xba0c2f, .45, 2.6, 0, .9, .6, .03); },
  gear:function(b){ b.cyl('plain', 0x9a9aa0, 0, .5, 0, .5, .5, .2, 10); b.box('plain', 0x9a9aa0, 0, .5, 0, 1.3, .18, .2); b.box('plain', 0x9a9aa0, 0, .5, 0, .2, .18, 1.3); },
  shoe:function(b){ b.box('plain', 0x3a8ae0, 0, .06, 0, .13, .12, .3); b.box('plain', 0xffffff, 0, .02, 0, .14, .04, .31); },
  tv:function(b){ b.box('plain', 0x222226, 0, .5, 0, 1.1, .65, .08); b.box('plain', 0x3a6ab0, 0, .5, .045, 1, .55, .01); b.box('plain', 0x222226, 0, .1, 0, .4, .2, .2); },
  clue:function(b){ b.sph('plain', 0x60f080, 0, .3, 0, .22); b.box('plain', 0xffffff, 0, .3, 0, .08, .5, .08); },
  float:function(b){ b.box('plain', 0xba0c2f, 0, .6, 0, 2.4, .7, 4); b.box('plain', 0xffffff, 0, 1, 0, 2.5, .12, 4.1); b.sph('plain', 0xf2c400, 0, 1.7, 0, .7); b.cyl('plain', 0x222222, -1.1, .3, 1.2, .3, .3, .3); b.cyl('plain', 0x222222, 1.1, .3, 1.2, .3, .3, .3); b.cyl('plain', 0x222222, -1.1, .3, -1.2, .3, .3, .3); b.cyl('plain', 0x222222, 1.1, .3, -1.2, .3, .3, .3); },
  tornado:function(b){ for(var i = 0; i < 9; i++){ b.cyl('plain', i % 2 ? 0x4a5458 : 0x5a666a, Math.sin(i*1.3)*i*.35, 2 + i*4, Math.cos(i*1.7)*i*.35, 2.5 + i*1.8, 1.5 + i*1.6, 4.2, 10); } }
};
function wheels(b, xs, zs, r, w){ xs.forEach(function(x){ zs.forEach(function(z){ b.cylx('plain', 0x1f1f22, x, r, z, r, w || .28, 10); b.cylx('plain', 0xb8b8bc, x + (x > 0 ? .01 : -.01)*((w || .28)*50), r, z, r*.5, .02, 8); }); }); }
var VEH = {
  van:function(b){ b.box('plain', 0xb9bec6, 0, .75, 0, 1.8, .7, 4.4); b.box('plain', 0xb9bec6, 0, 1.4, -.3, 1.7, .65, 3.2); b.box('plain', 0x4a6a8a, 0, 1.42, 1.32, 1.5, .5, .06); b.box('plain', 0x4a6a8a, .86, 1.45, -.3, .02, .42, 2.8); b.box('plain', 0x4a6a8a, -.86, 1.45, -.3, .02, .42, 2.8); b.box('plain', 0xfff2a8, .6, .8, 2.21, .35, .16, .03); b.box('plain', 0xfff2a8, -.6, .8, 2.21, .35, .16, .03); b.box('plain', 0xc03030, .65, .85, -2.21, .3, .16, .03); b.box('plain', 0xc03030, -.65, .85, -2.21, .3, .16, .03); wheels(b, [-.9, .9], [1.4, -1.4], .36); },
  pickup:function(b){ b.box('plain', 0xc8281e, 0, .75, 0, 1.8, .6, 4.6); b.box('plain', 0xc8281e, 0, 1.35, .5, 1.65, .65, 1.5); b.box('plain', 0x4a6a8a, 0, 1.4, 1.26, 1.45, .45, .04); b.box('plain', 0x4a6a8a, 0, 1.4, -.26, 1.45, .45, .04); b.box('plain', 0x8a1a14, 0, 1.08, -1.4, 1.6, .08, 1.7); b.box('plain', 0xd8d8d8, 0, .62, 2.32, 1.7, .22, .06); b.sph('plain', 0xfff2a8, .62, .9, 2.28, .13); b.sph('plain', 0xfff2a8, -.62, .9, 2.28, .13); wheels(b, [-.9, .9], [1.45, -1.45], .4); },
  tractor:function(b){ b.box('plain', 0x2f8a2f, 0, 1.15, .7, .9, .7, 2); b.box('plain', 0x2f8a2f, 0, 1.2, -.7, 1.3, .5, 1.2); b.box('plain', 0x2f8a2f, 0, 2.4, -.7, 1.3, .1, 1.3); [[-.6, -1.25], [.6, -1.25], [-.6, -.15], [.6, -.15]].forEach(function(p){ b.box('plain', 0x1f5a1f, p[0], 1.9, p[1], .07, 1, .07); }); b.box('plain', 0x9fd4ee, 0, 1.9, -.15, 1.1, .8, .03); b.box('plain', 0xf2c400, 0, 1.15, 1.71, .7, .4, .03); b.cyl('plain', 0x333333, .3, 1.9, 1.2, .05, .05, .8); wheels(b, [-.85, .85], [-.75], .85, .45); wheels(b, [-.7, .7], [1.3], .5, .3); },
  bus:function(b){ b.box('plain', 0xf2b400, 0, 1.55, -.6, 2.3, 2.1, 7.4); b.box('plain', 0xf2b400, 0, 1.05, 3.6, 2.2, 1.1, 1.2); b.box('plain', 0x222222, 0, 1.2, -.6, 2.33, .1, 7.4); b.box('plain', 0x4a6a8a, 0, 2.05, 3.11, 2, .8, .04); for(var i = 0; i < 5; i++){ b.box('plain', 0x4a6a8a, 1.16, 2.05, 2.2 - i*1.3, .02, .65, 1); b.box('plain', 0x4a6a8a, -1.16, 2.05, 2.2 - i*1.3, .02, .65, 1); } b.box('plain', 0xd03030, .8, 2.45, 3.12, .22, .16, .03); b.box('plain', 0xd03030, -.8, 2.45, 3.12, .22, .16, .03); wheels(b, [-1.1, 1.1], [3, -2.8], .5, .35); }
};
G.VEH_SIZE = {van:[1.9, 1.75, 4.5], pickup:[1.9, 1.7, 4.7], tractor:[1.9, 2.5, 3.6], bus:[2.4, 2.7, 8.8]};
G.prop = function(name, arg){ var f = PROPS[name] || VEH[name] || PROPS.box; return mk(function(b){ f(b, arg); }); };
G.tree = function(b, x, z, s, kind){
  s = s || 1;
  if(kind === 1){ b.cyl('plain', 0x6a4a2a, x, 1*s, z, .16*s, .22*s, 2*s, 6); b.pyr('plain', 0x2f7a3a, x, 1.4*s, z, 3*s, 2.6*s, 3*s); b.pyr('plain', 0x378a42, x, 3*s, z, 2.2*s, 2.4*s, 2.2*s); }
  else { b.cyl('plain', 0x6a4a2a, x, 1.3*s, z, .2*s, .3*s, 2.6*s, 6); b.sph('plain', 0x3f9a34, x, 3.6*s, z, 1.9*s, 1, .85, 1); b.sph('plain', 0x4fae40, x + .9*s, 3*s, z + .4*s, 1.2*s); b.sph('plain', 0x378a2e, x - .8*s, 3.1*s, z - .5*s, 1.3*s); }
};
// little bursts of sparkles (Points) used by powers
G.Sparks = function(scene, max){
  this.max = max || 240; this.pos = new Float32Array(this.max*3); this.col = new Float32Array(this.max*3); this.vel = new Float32Array(this.max*3); this.life = new Float32Array(this.max); this.i = 0;
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, 3));
  for(var i = 0; i < this.max; i++) this.pos[i*3 + 1] = -999;
  this.pts = new T.Points(g, new T.PointsMaterial({size:.28, vertexColors:true, transparent:true, opacity:.95, depthWrite:false})); this.pts.frustumCulled = false; scene.add(this.pts);
};
G.Sparks.prototype.burst = function(x, y, z, n, color, spread, up){
  tc.set(color); if(E.reduced) n = Math.ceil(n/3);
  for(var k = 0; k < n; k++){ var i = this.i; this.i = (this.i + 1) % this.max; this.pos[i*3] = x; this.pos[i*3 + 1] = y; this.pos[i*3 + 2] = z; var s = spread || 3;
    this.vel[i*3] = (Math.random() - .5)*s; this.vel[i*3 + 1] = (up === undefined ? 2 : up) + Math.random()*s*.6; this.vel[i*3 + 2] = (Math.random() - .5)*s; this.life[i] = .6 + Math.random()*.7;
    this.col[i*3] = tc.r; this.col[i*3 + 1] = tc.g; this.col[i*3 + 2] = tc.b; }
};
G.Sparks.prototype.update = function(dt){
  for(var i = 0; i < this.max; i++){ if(this.life[i] <= 0) continue; this.life[i] -= dt; if(this.life[i] <= 0){ this.pos[i*3 + 1] = -999; continue; }
    this.vel[i*3 + 1] -= 4*dt; this.pos[i*3] += this.vel[i*3]*dt; this.pos[i*3 + 1] += this.vel[i*3 + 1]*dt; this.pos[i*3 + 2] += this.vel[i*3 + 2]*dt; }
  this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
};
})();
