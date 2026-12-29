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
  glass:{color:0x9fd4ee, opacity:.4},
  // wallpapers (grey pattern on white, tinted by the room's wall colour)
  'wp-stripes':{map:'wp-stripes', fb:0xffffff}, 'wp-dots':{map:'wp-dots', fb:0xffffff}, 'wp-plaid':{map:'wp-plaid', fb:0xffffff},
  'wp-diamonds':{map:'wp-diamonds', fb:0xffffff}, 'wp-stars':{map:'wp-stars', fb:0xffffff}, 'wp-vines':{map:'wp-vines', fb:0xffffff}
};
var mats = {};
G.mat = function(k){
  if(mats[k]) return mats[k];
  var d = MATS[k] || {}, m = new T.MeshLambertMaterial({vertexColors:true});
  if(d.opacity){ m.transparent = true; m.opacity = d.opacity; m.depthWrite = false; m.color.set(d.color); m.vertexColors = false; }
  if(d.cv){ var ct = new T.CanvasTexture(d.cv()); ct.colorSpace = T.SRGBColorSpace; ct.wrapS = ct.wrapT = T.RepeatWrapping; ct.anisotropy = 2; m.map = ct; }
  if(d.map){
    m.color.set(d.fb);
    loader.load('tex/' + d.map + '.webp', function(t){ t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 2; m.map = t; m.color.set(0xffffff); m.needsUpdate = true; }, undefined, function(){});
  }
  m.userData.key = k; mats[k] = m; return m;
};
G.XRAY_KEYS = ['brick', 'siding', 'shingles', 'barn', 'bplain', 'wall', 'wp-stripes', 'wp-dots', 'wp-plaid', 'wp-diamonds', 'wp-stars', 'wp-vines'];
G.MATS = MATS;
G.setXray = function(on){ G.XRAY_KEYS.forEach(function(k){ if(!mats[k] && (k.indexOf('wp-') === 0 || k.charAt(0) === 'k')) return; var m = G.mat(k); m.transparent = on; m.opacity = on ? .22 : 1; m.depthWrite = !on; m.needsUpdate = true; }); };
G.skyTex = {};
G.sky = function(n){ if(!G.skyTex[n]){ var t = loader.load('tex/sky-' + n + '.webp', undefined, undefined, function(){}); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; G.skyTex[n] = t; } return G.skyTex[n]; };
G.icon = function(n){ var t = loader.load('sprites/icon/' + n + '.webp'); t.colorSpace = T.SRGBColorSpace; return t; };

// ---------- geometry batcher: many shapes -> one mesh per material ----------
var tc = new T.Color();
function GB(){ this.p = {}; this.m = new T.Matrix4(); }
G.GB = GB;
GB.prototype.at = function(x, y, z, ry){ this.m.makeRotationY(ry || 0); this.m.setPosition(x, y, z); return this; };
var sclV = new T.Vector3();
// stretch what is drawn next (about the spot given to at); at() clears it
GB.prototype.scl = function(sx, sy, sz){ this.m.scale(sclV.set(sx, sy, sz)); return this; };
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
// a box with rounded edges (r in x/z, rv up and down); smooth normals, so limbs and bodies do not look like bricks
GB.prototype.rbox = function(mat, col, cx, cy, cz, sx, sy, sz, r, rv, seg){
  var hx = sx/2, hy = sy/2, hz = sz/2; r = Math.min(r === undefined ? .04 : r, hx, hz); rv = Math.min(rv === undefined ? r : rv, hy);
  seg = seg || 2; var g = new T.BoxGeometry(sx, sy, sz, seg, sy < .09 ? 1 : seg, seg), pos = g.attributes.position, nor = g.attributes.normal, i;
  for(i = 0; i < pos.count; i++){
    var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ix = Math.max(-hx + r, Math.min(hx - r, x)), iy = Math.max(-hy + rv, Math.min(hy - rv, y)), iz = Math.max(-hz + r, Math.min(hz - r, z));
    var dx = (x - ix)/r, dy = (y - iy)/rv, dz = (z - iz)/r, l = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1; dx /= l; dy /= l; dz /= l;
    pos.setXYZ(i, ix + dx*r, iy + dy*rv, iz + dz*r); nor.setXYZ(i, dx, dy, dz);
  }
  g.translate(cx, cy, cz); return this.push(g, mat, col);
};
GB.prototype.sph = function(mat, col, cx, cy, cz, r, sx, sy, sz, ws){ var g = new T.SphereGeometry(r, ws || 8, ws ? Math.max(3, Math.round(ws*.7)) : 6); if(sx) g.scale(sx, sy, sz); g.translate(cx, cy, cz); return this.push(g, mat, col); };
GB.prototype.pyr = function(mat, col, cx, y0, cz, sx, h, sz, uvw){ var g = new T.ConeGeometry(.7071, h, 4); g.rotateY(Math.PI/4); g.scale(sx, 1, sz); g.translate(cx, y0 + h/2, cz); g = g.toNonIndexed(); g.computeVertexNormals(); return this.push(g, mat, col, uvw); };
// gable roof: a triangular prism, ridge along 'x' or 'z'
GB.prototype.prism = function(mat, col, cx, y0, cz, sx, h, sz, axis, uvw){
  var a = axis === 'z', hx = (a ? sz : sx)/2, hz = (a ? sx : sz)/2, y1 = y0 + h;
  var A = [-hx, y0, hz], B = [hx, y0, hz], C = [hx, y0, -hz], D = [-hx, y0, -hz], R1 = [-hx, y1, 0], R2 = [hx, y1, 0], v = [];
  [[A, B, R2], [A, R2, R1], [C, D, R1], [C, R1, R2], [D, A, R1], [B, C, R2], [A, D, C], [A, C, B]].forEach(function(t){ t.forEach(function(p){ v.push(p[0], p[1], p[2]); }); });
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
// ---------- smooth models made in Blender (tools/blender -> models/*.js, loaded by <script> tags before this file) ----------
// E.MODELS[set] = {pal:[role, ...], parts:{name:{p, n, c, i}}}: int16 positions (1/4096), int8 normals, one palette byte per vertex, uint16 indices.
// A role is a colour name the game fills in ('skin', 'shirt', 'c' ...) or a fixed colour like '#9a6a3c'.
// If a file did not load (or the address ends in ?blocky=1) G.model gives null and everything is built in code the old way.
var MD = {}, BLOCKY = /[?&]blocky=1/.test(location.search);
function b64(s, Type){ var bin = atob(s), n = bin.length, u = new Uint8Array(n), i; for(i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return new Type(u.buffer); }
G.model = function(set, name){
  var c = MD[set] || (MD[set] = {}); if(c[name] !== undefined) return c[name];
  var m = !BLOCKY && E.MODELS && E.MODELS[set], sp = m && m.parts && m.parts[name], out = null;
  if(sp){ try{
    var p16 = b64(sp.p, Int16Array), n8 = b64(sp.n, Int8Array), pos = new Float32Array(p16.length), nor = new Float32Array(n8.length), i;
    for(i = 0; i < p16.length; i++) pos[i] = p16[i]/4096;
    for(i = 0; i < n8.length; i++) nor[i] = n8[i]/127;
    out = {pos:pos, nor:nor, ci:b64(sp.c, Uint8Array), idx:b64(sp.i, Uint16Array), pal:m.pal, n:pos.length/3};
    if(out.ci.length !== out.n || nor.length !== pos.length || !out.idx.length || out.idx.length % 3) out = null;
    else { for(i = 0; i < out.idx.length; i++) if(out.idx[i] >= out.n){ out = null; break; } if(out) for(i = 0; i < out.n; i++) if(out.ci[i] >= m.pal.length){ out = null; break; } }
  }catch(err){ out = null; } }
  return (c[name] = out);
};
G.hasModels = function(set, names){ for(var i = 0; i < names.length; i++) if(!G.model(set, names[i])) return false; return true; };
// draw a model part: cols = {role: colour}; moved to (ox, oy, oz) and stretched by (sx, sy, sz) before the batcher's own at()/scl()
var blN = new T.Matrix3(), blLut = [];
GB.prototype.bl = function(set, name, cols, ox, oy, oz, sx, sy, sz, mat){
  var mp = G.model(set, name); if(!mp) return false;
  ox = ox || 0; oy = oy || 0; oz = oz || 0; sx = sx === undefined ? 1 : sx; sy = sy === undefined ? sx : sy; sz = sz === undefined ? sx : sz; mat = mat || 'plain';
  var P = this.p[mat] || (this.p[mat] = {pos:[], nor:[], uv:[], col:[], idx:[], n:0}), base = P.n, e = this.m.elements, ne = blN.getNormalMatrix(this.m).elements, i, k, pal = mp.pal;
  for(i = 0; i < pal.length; i++){ var r = pal[i], cv = cols && cols[r]; if(cv === undefined || cv === null) cv = r.charAt(0) === '#' ? parseInt(r.slice(1), 16) : 0xff00ff; tc.set(cv); blLut[i*3] = tc.r; blLut[i*3 + 1] = tc.g; blLut[i*3 + 2] = tc.b; }
  var pos = mp.pos, nor = mp.nor, ci = mp.ci, idx = mp.idx;
  for(i = 0; i < mp.n; i++){ k = i*3;
    var x = pos[k]*sx + ox, y = pos[k + 1]*sy + oy, z = pos[k + 2]*sz + oz, nx = nor[k]/sx, ny = nor[k + 1]/sy, nz = nor[k + 2]/sz;
    P.pos.push(e[0]*x + e[4]*y + e[8]*z + e[12], e[1]*x + e[5]*y + e[9]*z + e[13], e[2]*x + e[6]*y + e[10]*z + e[14]);
    var ax = ne[0]*nx + ne[3]*ny + ne[6]*nz, ay = ne[1]*nx + ne[4]*ny + ne[7]*nz, az = ne[2]*nx + ne[5]*ny + ne[8]*nz, l = Math.sqrt(ax*ax + ay*ay + az*az) || 1;
    P.nor.push(ax/l, ay/l, az/l); P.uv.push(0, 0); k = ci[i]*3; P.col.push(blLut[k], blLut[k + 1], blLut[k + 2]);
  }
  for(i = 0; i < idx.length; i++) P.idx.push(idx[i] + base);
  P.n += mp.n; return true;
};
// draw a 'unit' part (a window, a door, a post: one unit wide and high in the model) fitted to w x h at (cx, cy, cz), turned ry about y.
// Only the middle stretches: everything within a quarter unit of an edge keeps its distance from that edge, so frames keep their thickness.
// w null: the width is left as modelled (times s); h null the same for the height.
GB.prototype.fit = function(set, name, cols, cx, cy, cz, w, h, mat, ry, s){
  var mp = G.model(set, name); if(!mp) return false; mat = mat || 'plain'; s = s || 1;
  var P = this.p[mat] || (this.p[mat] = {pos:[], nor:[], uv:[], col:[], idx:[], n:0}), base = P.n, e = this.m.elements, ne = blN.getNormalMatrix(this.m).elements, i, k, pal = mp.pal, c = Math.cos(ry || 0), sn = Math.sin(ry || 0);
  for(i = 0; i < pal.length; i++){ var r = pal[i], cv = cols && cols[r]; if(cv === undefined || cv === null) cv = r.charAt(0) === '#' ? parseInt(r.slice(1), 16) : 0xff00ff; tc.set(cv); blLut[i*3] = tc.r; blLut[i*3 + 1] = tc.g; blLut[i*3 + 2] = tc.b; }
  var pos = mp.pos, nor = mp.nor, ci = mp.ci, idx = mp.idx, kw = w == null ? 0 : (w/2 - .25)/.25, kh = h == null ? 0 : (h/2 - .25)/.25;
  for(i = 0; i < mp.n; i++){ k = i*3;
    var x = pos[k], y = pos[k + 1], z = pos[k + 2], a;
    if(w == null){ x *= s; z *= s; } else { a = Math.abs(x); x = a >= .25 ? (x < 0 ? -1 : 1)*(w/2 - (.5 - a)) : x*kw; }
    if(h == null) y *= s; else { a = Math.abs(y); y = a >= .25 ? (y < 0 ? -1 : 1)*(h/2 - (.5 - a)) : y*kh; }
    var X = x*c + z*sn + cx, Z = -x*sn + z*c + cz, Y = y + cy, nx = nor[k]*c + nor[k + 2]*sn, ny = nor[k + 1], nz = -nor[k]*sn + nor[k + 2]*c;
    P.pos.push(e[0]*X + e[4]*Y + e[8]*Z + e[12], e[1]*X + e[5]*Y + e[9]*Z + e[13], e[2]*X + e[6]*Y + e[10]*Z + e[14]);
    var ax = ne[0]*nx + ne[3]*ny + ne[6]*nz, ay = ne[1]*nx + ne[4]*ny + ne[7]*nz, az = ne[2]*nx + ne[5]*ny + ne[8]*nz, l = Math.sqrt(ax*ax + ay*ay + az*az) || 1;
    P.nor.push(ax/l, ay/l, az/l); P.uv.push(0, 0); k = ci[i]*3; P.col.push(blLut[k], blLut[k + 1], blLut[k + 2]);
  }
  for(i = 0; i < idx.length; i++) P.idx.push(idx[i] + base);
  P.n += mp.n; return true;
};
G.one = function(fn, mat){ var b = new GB(); fn(b); var g = b.build(); return g.children.length === 1 ? g.children[0] : g; };
G.dispose = function(o){ o.traverse(function(c){ if(c.geometry && !c.geometry.userData.shared) c.geometry.dispose(); }); if(o.parent) o.parent.remove(o); };

// ---------- people ----------
var shadowGeo = new T.CircleGeometry(.38, 12); shadowGeo.rotateX(-Math.PI/2); shadowGeo.userData.shared = true;
var shadowMat = new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.25, depthWrite:false});
G.shadow = function(s){ var m = new T.Mesh(shadowGeo, shadowMat); m.scale.setScalar(s || 1); m.position.y = .03; m.renderOrder = 1; return m; };
G.PEOPLE = {
  erica:{h:1.65, skin:0xf2c6a0, hair:0x8a5a34, style:'curly', glasses:0xe6c4cc, eye:0x4f7a4a, studs:0xf6f2ea, cuff:0x5f7fb0, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5},
  gideon:{h:1.84, skin:0xeebf9a, hair:0x8a5d3a, style:'crown', beard:0x7a5234, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, wide:1.12},
  claire:{h:1.5, skin:0xf2c6a0, hair:0xb07a45, style:'long', glasses:0xe6c4cc, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.08},
  caleb:{h:1.34, skin:0xf2c6a0, hair:0xa87440, style:'short', tuft:1, glasses:0x222222, thick:1, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.16},
  corbin:{h:1.1, skin:0xf2c6a0, hair:0x8f6238, style:'short', ears:1, shirt:0x8d9199, sleeve:0xba0c2f, pants:0x2f4a7a, shoes:0xf5f5f5, kid:1.28},
  farmer:{h:1.72, skin:0xeab890, hair:0xe8e8e8, style:'short', cap:0x4a8a3a, beard:0xe8e8e8, stache:1, shirt:0x3f6fb0, sleeve:0xb03a3a, pants:0x3f6fb0, shoes:0x5a4030, wide:1.1},
  teacher:{h:1.62, skin:0xf2c6a0, hair:0x6a4028, style:'bun', glasses:0x4a2a1a, shirt:0xf0d8b8, sleeve:0x7a3f9a, pants:0x4a4a5a, shoes:0x3a2a2a},
  mail:{h:1.76, skin:0xf0c098, hair:0x5a3a22, style:'short', cap:0x2f4a8a, shirt:0x6f9ad0, sleeve:0x6f9ad0, pants:0x2f3f6a, shoes:0x222222},
  cook:{h:1.6, skin:0xf5c8a8, hair:0xe8c860, style:'curly', cap:0xd03030, shirt:0xf5f5f5, sleeve:0xf5f5f5, pants:0xd03030, shoes:0xf5f5f5, wide:1.12},
  busdriver:{h:1.7, skin:0xeab890, hair:0xb0b0b0, style:'short', cap:0x2a3050, glasses:0x222222, stache:1, beard:0, shirt:0x2a3050, sleeve:0x2a3050, pants:0x3a3a44, shoes:0x222222, wide:1.15},
  mayor:{h:1.6, skin:0xf2c6a0, hair:0xc8c8cc, style:'bob', glasses:0x7a3a2a, shirt:0x9a2a4a, sleeve:0x9a2a4a, pants:0x4a4a55, shoes:0x3a2a2a},
  // Uncle Courtnee: buzzed hair, goatee, the red and grey hoodie from his portraits. At the game shop he wears the brown shop apron over it.
  courtnee:{h:1.78, skin:0xeeb590, hair:0x5e4a3c, style:'buzz', side:0xc9b09e, goatee:0x8a6a52, ears:1, earrings:0x1a1a1a, shirt:0x9a9da6, sleeve:0xb5202e, lower:0xb5202e, hood:0xb5202e, strings:0xf2f2f2, pouch:0x8e919a, shopApron:1,
    pants:0x44648f, shoes:0x4a4a50, sole:0xf2f2f2}
};
// flat badge shapes for the hero emblem
function emblemGeo(kind, r){
  var sh = new T.Shape(), i;
  if(kind === 'star'){ for(i = 0; i < 10; i++){ var a = i*Math.PI/5 + Math.PI/2, q = i % 2 ? r*.45 : r; if(i) sh.lineTo(Math.cos(a)*q, Math.sin(a)*q); else sh.moveTo(Math.cos(a)*q, Math.sin(a)*q); } sh.closePath(); }
  else { sh.moveTo(0, -r); sh.bezierCurveTo(-r*1.5, -r*.1, -r*.9, r*1.05, 0, r*.45); sh.bezierCurveTo(r*.9, r*1.05, r*1.5, -r*.1, 0, -r); }
  return new T.ExtrudeGeometry(sh, {depth:.025, bevelEnabled:false, curveSegments:6});
}
G.SHOP_APRON = {col:0x4a3024, pocket:0x3a241a, len:.6, stuff:'shop'};
function shade(c, f){ var k = new T.Color(c); k.multiplyScalar(f); return k.getHex(); }
function mixc(a, b, t){ return new T.Color(a).lerp(new T.Color(b), t).getHex(); }
G.person = function(def, opts){
  opts = opts || {};
  var d = typeof def === 'string' ? G.PEOPLE[def] : def, s = d.h/1.7, kid = d.kid || 1, wide = d.wide || 1;
  var root = new T.Group(), body = new T.Group(); root.add(body); body.scale.setScalar(s);
  var M = G.mat('plain');
  // the smooth body parts made in Blender (models/people.js). If any is missing this person is built in code as before.
  var HAIRM = {curly:d.cap || d.hat ? 'hairCurlyCov' : 'hairCurly', long:'hairLong', short:d.cap || d.hat ? 'hairShortCov' : d.tuft ? 'hairShortTuft' : 'hairShort', crown:'hairCrown', bun:'hairBun', bob:'hairBob', buzz:'hairBuzz'}[d.style];
  var MP = !!HAIRM && G.hasModels('people', ['torso', 'thigh', 'shin', 'shoe', 'upArm', 'upArmShort', 'foreArm', 'foreSleeve', 'hood', 'head', 'ears', 'earsBig', 'eyes', 'mouth', 'glasses', 'glassesThick', 'glassArms',
    'beard', 'stache', 'goatee', 'studs', 'earrings', 'mask', 'tiara', 'cap', 'sunhat', HAIRM]);
  var C = !MP ? null : {skin:d.skin, nose:shade(d.skin, .93), blush:mixc(d.skin, 0xe8707a, .22), white:0xffffff, eye:d.eye || 0x5a4028, pupil:0x15110e, lid:shade(d.skin, .6), teeth:0xffffff, lip:0xa8443c,
    brow:shade(d.hair, d.hair > 0xc00000 && (d.hair & 0xff00) > 0xc000 ? .6 : .72), hair:d.hair, hair2:shade(d.hair, .87), side:d.side || d.hair, thin:mixc(d.skin, d.hair, .5),
    beard:d.beard, stache:d.beard || d.hair, goatee:d.goatee, glasses:d.glasses, earring:d.earrings !== undefined ? d.earrings : d.studs, cap:d.cap, cap2:shade(d.cap || 0, .86),
    hat:d.hat && d.hat.col, band:d.hat && d.hat.band, mask:d.mask, tiara:d.tiara, gem:0xff5a8a, hood:d.hood, shirt:d.shirt, hips:d.skirt || d.bare ? d.shirt : d.pants, collar:d.sleeve,
    pants:d.bare ? d.skin : d.pants, shoes:d.shoes, sole:d.sole !== undefined ? d.sole : shade(d.shoes, .8), sleeve:d.sleeve, lower:d.lower, wrist:d.wrist !== undefined ? d.wrist : d.lower, hand:d.gloves !== undefined ? d.gloves : d.skin};
  function bl(b, name, x, y, z, sx, sy, sz){ return b.bl('people', name, C, x, y, z, sx, sy, sz); }
  function part(fn){ var b = new GB(); fn(b); var g = b.build(); var m = g.children[0]; g.remove(m); return m; }
  // the smooth clothes made in Blender (models/wear.js) go on the smooth body; each falls back to the code-built one that follows it
  function wr(b, name, cols, x, y, z, sx, sy, sz){ return MP && b.bl('wear', name, cols, x || 0, y || 0, z || 0, sx === undefined ? wide : sx, sy === undefined ? 1 : sy, sz === undefined ? wide : sz); }
  // outfit and costume details (all optional; only Erica's closet and Uncle Courtnee use them)
  function band(b, col, y, h, grow){ b.rbox('plain', col, 0, y, 0, .42*wide + grow*2, h, .25*wide + grow*2, .07 + grow, .004); }
  function apronParts(b, ap){ var fz = .125*wide, az = fz + .014; if(wr(b, ap.stuff === 'shop' ? 'apronShop' : 'apronGarden', {apron:ap.col, pocket:ap.pocket})) return;
      b.box('plain', ap.col, 0, 1.13, az, .27*wide, .4, .02); b.box('plain', ap.col, 0, .93 - ap.len/2, az + .02, .4*wide, ap.len + .06, .02);
      b.box('plain', ap.col, -.115*wide, 1.37, 0, .03, .03, .27*wide + .03); b.box('plain', ap.col, .115*wide, 1.37, 0, .03, .03, .27*wide + .03);   // straps over the shoulders
      b.box('plain', ap.col, -.115*wide, 1.36, az, .03, .08, .02); b.box('plain', ap.col, .115*wide, 1.36, az, .03, .08, .02);
      band(b, ap.col, .95, .04, .02); b.box('plain', ap.col, 0, .93, -fz - .03, .14, .09, .03); b.box('plain', ap.col, -.04, .82, -fz - .03, .035, .18, .02); b.box('plain', ap.col, .04, .82, -fz - .03, .035, .18, .02);   // tie and bow at the back
      var py = .93 - ap.len*.42; b.box('plain', ap.pocket, -.1*wide, py, az + .035, .13, .13, .012); b.box('plain', ap.pocket, .1*wide, py, az + .035, .13, .13, .012);
      if(ap.stuff === 'shop'){ b.box('plain', 0xf2c400, -.13*wide, py + .1, az + .04, .016, .1, .016); b.box('plain', 0xe88a8a, -.13*wide, py + .155, az + .04, .018, .02, .018); b.box('plain', 0xf3ead2, .1*wide, py + .09, az + .04, .08, .08, .014); b.box('plain', 0xe0b040, -.105*wide, 1.3, az + .012, .028, .028, .01); b.box('plain', 0xe0b040, .105*wide, 1.3, az + .012, .028, .028, .01); }
      if(ap.stuff === 'garden'){ b.box('plain', 0xb8bcc2, -.1*wide, py + .1, az + .04, .04, .1, .014); b.box('plain', 0x7a5230, -.1*wide, py + .17, az + .04, .02, .05, .016); b.box('plain', 0xd03030, .1*wide, py + .09, az + .04, .05, .07, .014); } }
  function extras(b, hc, r){
    var fz = .125*wide, tw = .42*wide, g, i;
    if(MP){   // head things from the smooth parts
      if(d.earrings !== undefined) bl(b, 'earrings', 0, hy, 0, kid); if(d.goatee) bl(b, 'goatee', 0, hy, 0, kid);
      if(d.hat) bl(b, 'sunhat', 0, hy, 0, kid); if(d.mask !== undefined) bl(b, 'mask', 0, hy, 0, kid);
      if(d.tiara !== undefined && !d.hat) bl(b, 'tiara', 0, hy, 0, kid); if(d.hood !== undefined) bl(b, 'hood');
    }
    else if(d.earrings !== undefined){ b.sph('plain', d.earrings, -r*1.04, hy - .05, .005, .024); b.sph('plain', d.earrings, r*1.04, hy - .05, .005, .024); }
    if(d.goatee && !MP){ b.sph('plain', d.goatee, 0, hy - .15*kid, r*.74, .045, 1, 1.1, .7); }
    if(d.tee !== undefined && !wr(b, 'tee', {tee:d.tee})) b.box('plain', d.tee, 0, 1.385, fz*.93, .11, .08, .03);
    if(d.vneck && !wr(b, 'vneck', {skin:d.skin})) b.box('plain', d.skin, 0, 1.37, fz - .005, .12, .1, .03);
    if(d.necklace !== undefined && !wr(b, 'necklace', {necklace:d.necklace})) b.sph('plain', d.necklace, 0, 1.36, fz + .012, .022);
    if(d.zip !== undefined && !wr(b, 'zip', {zip:d.zip})) b.box('plain', d.zip, 0, 1.12, fz + .004, .024, .52, .012);
    if(d.hem !== undefined && !wr(b, 'hem', {hem:d.hem})) band(b, d.hem, .875, .06, .012);
    if(d.ribs !== undefined && !wr(b, 'ribs', {ribs:d.ribs})) for(i = -1; i <= 1; i++){ b.box('plain', d.ribs, i*.1*wide, 1.12, fz + .003, .035, .46, .012); b.box('plain', d.ribs, i*.1*wide, 1.12, -fz - .003, .035, .46, .012); }
    if(d.plaid && !wr(b, 'plaid', {plaid0:d.plaid[0], plaid1:d.plaid[1]})){ [1.0, 1.14, 1.28].forEach(function(y){ band(b, d.plaid[0], y, .022, .008); });
      [-.11, 0, .11].forEach(function(x){ b.box('plain', d.plaid[1], x*wide, 1.13, 0, .016, .5, .25*wide + .012); }); }
    if(d.skirt && !wr(b, d.skirt.len < .6 ? 'skirtSun' : 'skirtEve', {skirt:d.skirt.col, dots:d.dots !== undefined ? d.dots : d.skirt.col})){ var sk = d.skirt; g = new T.CylinderGeometry(.215*wide, sk.flare, sk.len, 12); g.scale(1, 1, .82); g.translate(0, .97 - sk.len/2, 0); b.push(g, 'plain', sk.col);
      if(d.dots !== undefined) for(i = 0; i < 14; i++){ var a = i*2.4, t2 = .2 + (i*.37) % .75, rr = (.215*wide + (sk.flare - .215*wide)*t2)*1.0; b.sph('plain', d.dots, Math.sin(a)*rr, .97 - sk.len*t2, Math.cos(a)*rr*.82, .03, 1, 1, .5); } }
    if(d.dots !== undefined && !wr(b, 'dots', {dots:d.dots})){ [[-.1, 1.26], [.11, 1.14], [-.05, 1.04], [.12, 1.3], [-.14, 1.12]].forEach(function(q){ b.sph('plain', d.dots, q[0]*wide, q[1], fz, .028, 1, 1, .4); b.sph('plain', d.dots, -q[0]*wide, q[1] - .03, -fz, .028, 1, 1, .4); }); }
    if(d.belt !== undefined && !(wr(b, 'belt', {belt:d.belt}) && (!d.bow || wr(b, 'bow', {belt:d.belt})))){ band(b, d.belt, .98, .05, .014); if(d.bow){ b.box('plain', d.belt, .1, .97, fz + .02, .1, .07, .03); b.box('plain', d.belt, .08, .88, fz + .02, .03, .16, .02); b.box('plain', d.belt, .13, .9, fz + .02, .03, .12, .02); } }
    if(d.apron) apronParts(b, d.apron);
    if(d.scarf && !wr(b, 'scarf', {scarf0:d.scarf[0], scarf1:d.scarf[1]})){ b.box('plain', d.scarf[0], 0, 1.425, .005, .3, .085, .3); for(i = 0; i < 5; i++){ b.box('plain', d.scarf[i % 2], -.09, 1.35 - i*.085, fz + .03, .085, .085, .03); if(i < 3) b.box('plain', d.scarf[(i + 1) % 2], .07, 1.36 - i*.085, fz + .028, .08, .085, .028); } }
    if(d.hat && !MP){ var hb = hy + r*.92;   // a sun hat: the brim rests on the hair above the forehead, the crown covers the top of the head
      b.cyl('plain', d.hat.col, 0, hb, -.01, .33, .34, .022, 16); b.cyl('plain', d.hat.col, 0, hb + .075, -.01, r*.98, r*1.08, .15, 14); b.cyl('plain', d.hat.band, 0, hb + .03, -.01, r*1.1, r*1.1, .04, 14); }
    if(d.mask !== undefined && !MP){ g = new T.SphereGeometry(r*1.035, 16, 3, 0, Math.PI*2, 1.2, .5); g.scale(1, 1.08, 1); g.translate(0, hy, 0); b.push(g, 'plain', d.mask); }
    if(d.tiara !== undefined && !d.hat && !MP){ g = new T.TorusGeometry(r*1.2, .017, 5, 14, Math.PI); g.translate(0, hy + .03, .075*kid); b.push(g, 'plain', d.tiara); b.sph('plain', 0xff5a8a, 0, hy + .03 + r*1.2, .075*kid + .01, .03); }
    if(d.hood !== undefined && !MP){ b.sph('plain', d.hood, 0, 1.42, -.1*wide, .13, 1.25, .62, .8, 10); g = new T.TorusGeometry(.105, .034, 6, 12); g.rotateX(Math.PI/2); g.scale(1, 1, 1.05); g.translate(0, 1.415, .0); b.push(g, 'plain', d.hood); }
    if(d.strings !== undefined && wr(b, d.apron ? 'stringsShort' : 'strings', {strings:d.strings})){ }
    else if(d.strings !== undefined && !d.apron){ b.box('plain', d.strings, -.045, 1.3, fz + .006, .014, .16, .01); b.box('plain', d.strings, .045, 1.3, fz + .006, .014, .16, .01); }
    else if(d.strings !== undefined && d.apron){ b.box('plain', d.strings, -.045, 1.365, fz + .008, .014, .05, .01); b.box('plain', d.strings, .045, 1.365, fz + .008, .014, .05, .01); }
    if(d.pouch !== undefined && !d.apron && !wr(b, 'pouch', {pouch:d.pouch})) b.rbox('plain', d.pouch, 0, 1.0, fz + .004, .26*wide, .13, .02, .01);
    if(d.emblem && !wr(b, d.emblem.t === 'star' ? 'badgeStar' : 'badgeHeart', {badge:d.emblem.col}, 0, 1.2, fz + (d.apron ? .04 : .004), 1, 1, 1)){ g = emblemGeo(d.emblem.t, .075); g.translate(0, 1.2, fz + (d.apron ? .04 : .006)); b.push(g, 'plain', d.emblem.col); }
  }
  // torso + head (one mesh)
  var hy = 1.625, hr = .188*kid;
  function fzs(dx, dy){ return hr*Math.sqrt(Math.max(.05, 1 - dx*dx/(hr*hr) - dy*dy/(hr*hr*1.17))); }   // how far forward the face is at a spot
  function face(b){
    var out = d.mask !== undefined ? .012 : 0, ex = .062*kid, ey = hy + .018, brow = shade(d.hair, d.hair > 0xc00000 && (d.hair & 0xff00) > 0xc000 ? .6 : .72), bz = d.beard ? .012 : 0;
    [-1, 1].forEach(function(sd){ var x = sd*ex, z = fzs(x, .018) + out;
      b.sph('plain', 0xffffff, x, ey, z - .012, .034*kid, 1, 1.12, .5, 8); b.sph('plain', d.eye || 0x5a4028, x, ey, z + .0035, .0195*kid, 1, 1, .5, 7); b.sph('plain', 0x15110e, x, ey, z + .0095, .0105*kid, 1, 1, .5, 6);
      var g = new T.BoxGeometry(.05*kid, .011, .012); g.rotateZ(-sd*.14); g.translate(x, ey + .056*kid, fzs(x, .07) - .003 + out); b.push(g, 'plain', brow);
      b.sph('plain', mixc(d.skin, 0xe8707a, .2), sd*.105*kid, hy - .05*kid, fzs(.105*kid, -.05*kid) - .018, .032*kid, 1, .75, .45);
      b.sph('plain', d.skin, sd*hr*.99, hy - .005, -.005, (d.ears ? .046 : .036)*kid, .5, 1, .8); });
    b.sph('plain', shade(d.skin, .93), 0, hy - .03*kid, fzs(0, -.03*kid) - .004, .024*kid, 1, .85, 1);
    // open smile: teeth with a lip line under them
    var my = hy - .062*kid, mz = fzs(0, -.075*kid) + .003 + bz, g2 = new T.CircleGeometry(.04*kid, 10, Math.PI, Math.PI); g2.scale(1, .62, 1); g2.rotateX(.3); g2.translate(0, my, mz + .001); b.push(g2, 'plain', 0xffffff);
    g2 = new T.TorusGeometry(.042*kid, .0075, 4, 10, Math.PI*.9); g2.rotateZ(Math.PI*1.05); g2.scale(1, .68, 1); g2.rotateX(.3); g2.translate(0, my + .003, mz); b.push(g2, 'plain', 0xa8443c);
    b.box('plain', 0xa8443c, 0, my + .002, mz + .002, .082*kid, .008, .008);
  }
  // A cap of hair (or a hat) with a real hairline: a round shell whose lower edge follows `line`, a list of [degrees round from the
  // nose, height] pairs (height in head radii above the middle of the head). Nothing of it hangs over the forehead, brows, glasses or cheeks.
  var HAIRLINE = {
    short:[[0, .7], [42, .7], [60, .56], [74, .34], [106, .34], [126, -.1], [150, -.42], [180, -.5]],
    bun:[[0, .7], [42, .68], [62, .5], [76, .32], [106, .32], [126, -.15], [150, -.45], [180, -.5]],
    bob:[[0, .72], [36, .7], [50, .6], [60, .3], [68, -.25], [76, -.62], [180, -.66]],
    long:[[0, .72], [36, .7], [50, .6], [60, .3], [68, -.3], [76, -.75], [180, -.8]],
    cap:[[0, .66], [70, .62], [120, .54], [180, .46]]
  };
  function lineAt(line, deg){ for(var i = 1; i < line.length; i++) if(deg <= line[i][0]){ var a = line[i - 1], c = line[i]; return a[1] + (c[1] - a[1])*(deg - a[0])/(c[0] - a[0]); } return line[line.length - 1][1]; }
  function shell(b, col, line, R, sx, sy, sz, cy, cz){
    var g = new T.SphereGeometry(R, 28, 16); g.scale(sx, sy, sz); var p = g.attributes.position, i, x, y, z, m;
    for(i = 0; i < p.count; i++){ x = p.getX(i); y = p.getY(i) + cy; z = p.getZ(i) + cz; m = lineAt(line, Math.abs(Math.atan2(x, z))*57.2958)*hr; if(y < m) p.setY(i, m - cy); }
    g.computeVertexNormals(); g.translate(0, hy + cy, cz); b.push(g, 'plain', col);
  }
  function hair(b, hc, r){
    var st = d.style, g, i, covered = !!(d.cap || d.hat);
    if(st === 'curly'){   // a big round head of curls, wide at the sides and down to the jaw
      var dk = shade(hc, .86), n = 0;
      [[.17, .4, 5, 0, .5], [.1, .92, 9, .72, .5], [-.0, 1.16, 9, 1.3, .52], [-.1, 1.14, 8, 1.36, .5], [-.19, .92, 6, 1.45, .44]].forEach(function(ring, ri){
        if(covered && ri < 2) return;   // a cap or a hat sits on top: the curls come out from under it at the sides and back
        for(i = 0; i < ring[2]; i++){ var a0 = ring[3], a = a0 + (Math.PI*2 - a0*2)*(i + (ring[3] ? .0 : .5))/(ring[3] ? ring[2] - 1 : ring[2]), q = r*ring[1];
          b.sph('plain', n++ % 3 === 1 ? dk : hc, Math.sin(a)*q*1.06, hy + ring[0]*kid, Math.cos(a)*q*(Math.cos(a) > 0 ? .86 : 1) - .012, r*ring[4]*(1 + (i % 2)*.1), 1, 1, 1, 6); } });
      if(!covered){ b.sph('plain', hc, 0, hy + .2*kid, -.02, r*.52); b.sph('plain', dk, -.07*kid, hy + .165*kid, .09*kid, r*.36); b.sph('plain', hc, .06*kid, hy + .17*kid, .085*kid, r*.38); }
      if(covered) shell(b, hc, HAIRLINE.bob, r*1.03, 1.02, 1.08, 1.02, 0, -.012); else b.sph('plain', hc, 0, hy + .03, -.05, r*1.04, 1.02, 1, .98, 10);
    }
    else if(st === 'long'){   // long wavy hair past the shoulders
      shell(b, hc, HAIRLINE.long, r*1.075, 1.05, 1.1, 1.06, .01, -.012); b.rbox('plain', hc, 0, hy - .2, -.1*kid, .33*kid, .5, .13, .06);
      b.sph('plain', shade(hc, .93), .05*kid, hy + .165*kid, .058*kid, r*.5, 1.5, .4, 1); b.sph('plain', hc, -.07*kid, hy + .16*kid, .045*kid, r*.42, 1.3, .4, 1);
      for(i = 0; i < 6; i++){ var wv = Math.sin(i*1.9)*.012, rr = .058 + (i % 2)*.008; b.sph('plain', i % 2 ? shade(hc, .9) : hc, -(.158*kid + wv), hy - .03 - i*.075, .03 - i*.012, rr, 1, 1.1, 1.1, 6); b.sph('plain', i % 2 ? hc : shade(hc, .9), .158*kid + wv, hy - .03 - i*.075, .03 - i*.012, rr, 1, 1.1, 1.1, 6); }
      for(i = 0; i < 4; i++) b.sph('plain', i % 2 ? shade(hc, .9) : hc, (i - 1.5)*.085*kid, hy - .44, -.11*kid, .062);
    }
    else if(st === 'short'){ shell(b, hc, HAIRLINE.short, r*(covered ? 1.03 : 1.05), 1.03, 1.1, 1.04, .008, -.012);
      // the fringe sits up on the hair, clear of the eyebrows
      if(d.tuft){ b.sph('plain', hc, .03*kid, hy + .165*kid, .05*kid, r*.5, 1.5, .5, 1.05); b.sph('plain', shade(hc, .92), -.06*kid, hy + .16*kid, .04*kid, r*.4, 1.3, .5, 1); }
      else if(!covered) b.sph('plain', hc, 0, hy + .16*kid, .045*kid, r*.48, 1.5, .42, 1); }
    else if(st === 'crown'){   // thin on top, short on the sides and back
      g = new T.SphereGeometry(r*1.04, 14, 4, Math.PI/2 + .95, Math.PI*2 - 1.9, .75, 1.15); g.scale(1, 1.08, 1); g.translate(0, hy, -.004); b.push(g, 'plain', hc);
      g = new T.SphereGeometry(r*1.012, 12, 3, 0, Math.PI*2, 0, .8); g.scale(1, 1.08, 1); g.translate(0, hy, -.018); b.push(g, 'plain', mixc(d.skin, hc, .5)); }
    else if(st === 'bun'){ shell(b, hc, HAIRLINE.bun, r*1.055, 1.03, 1.1, 1.04, .008, -.012); b.sph('plain', hc, 0, hy + .215*kid, -.05, .08); }
    else if(st === 'bob'){   // a chin-length bob: over the top and down past the ears, the whole face left open, a soft sweep of fringe at the hairline
      shell(b, hc, HAIRLINE.bob, r*1.09, 1.06, 1.1, 1.06, .012, -.014); b.rbox('plain', hc, 0, hy - .06, -.1, .32, .16, .1, .04);
      b.sph('plain', shade(hc, .95), .05, hy + .165, .06, r*.5, 1.5, .4, 1); b.sph('plain', hc, -.07, hy + .16, .045, r*.42, 1.3, .4, 1); }
    else if(st === 'bald'){ b.sph('plain', hc, 0, hy - .01, -.035, r*1.02, 1.04, .7, 1, 10); }
    else if(st === 'buzz'){ b.sph('plain', d.side || hc, 0, hy - .005, -.03, r*1.02, 1.03, .78, 1, 12); b.sph('plain', hc, 0, hy + .06, -.02, r*1.012, .93, .82, 1.0, 12); }
    if(d.beard){ g = new T.SphereGeometry(r*1.035, 14, 4, 0, Math.PI*2, 1.75, 1.1); g.scale(1, 1.1, 1.02); g.translate(0, hy, .002); b.push(g, 'plain', d.beard);
 }
    if(d.stache || d.beard){ g = new T.TorusGeometry(.05*kid, .012, 4, 8, Math.PI*.8); g.rotateZ(Math.PI*.1); g.scale(1, .5, 1); g.translate(0, hy - .068*kid, fzs(0, -.05*kid) + (d.beard ? .012 : .002)); b.push(g, 'plain', d.beard || d.hair); }
    if(d.glasses !== undefined){ var tb = d.thick ? .0095 : .0065, gz;
      [-1, 1].forEach(function(sd){ gz = fzs(.064*kid, .018) + .018; g = new T.TorusGeometry(.04*kid, tb, 5, 12); g.scale(1.08, .92, 1); g.translate(sd*.064*kid, hy + .016, gz); b.push(g, 'plain', d.glasses);
        if(d.style !== 'curly'){   // the arms run round the side of the head to the ear (they used to cut straight through the temple)
          var pts = [[.108*kid, gz]], k2; for(k2 = 1; k2 <= 3; k2++){ var aa = (.62 + (1.5 - .62)*k2/3), rr2 = hr*1.035; pts.push([Math.sin(aa)*rr2, Math.cos(aa)*rr2]); }
          for(k2 = 0; k2 < 3; k2++){ var x0 = sd*pts[k2][0], z0 = pts[k2][1], x1 = sd*pts[k2 + 1][0], z1 = pts[k2 + 1][1], ln = Math.hypot(x1 - x0, z1 - z0) + .006; g = new T.BoxGeometry(.01, .012, ln); g.rotateY(Math.atan2(x1 - x0, z1 - z0)); g.translate((x0 + x1)/2, hy + .02, (z0 + z1)/2); b.push(g, 'plain', d.glasses); } } });
      b.box('plain', d.glasses, 0, hy + .024, fzs(.064*kid, .018) + .018, .05*kid, tb*1.6, .01); }
    if(d.studs !== undefined){ b.sph('plain', d.studs, -hr*1.0, hy - .045*kid, .012, .017); b.sph('plain', d.studs, hr*1.0, hy - .045*kid, .012, .017); }
    if(d.cap){   // a ball cap: sits on the head above the eyebrows, the hair shows under its edge, the bill comes off the front edge
      shell(b, d.cap, HAIRLINE.cap, r*1.1, 1.03, 1.12, 1.05, .008, -.012);
      g = new T.CylinderGeometry(r*.78, r*.78, .02, 14, 1, false, -Math.PI/2, Math.PI); g.scale(1.05, 1, 1.25); g.rotateX(.12); g.translate(0, hy + r*.66 + .004, r*.74); b.push(g, 'plain', shade(d.cap, .88));
      b.sph('plain', shade(d.cap, .88), 0, hy + r*1.24, -.012, .018); }
  }
  var torso = part(function(b){
    if(MP){   // one smooth torso, a head with a jaw, ears, a face, one hair style and whatever is worn on the head
      bl(b, 'torso', 0, 0, 0, wide, 1, wide);
      bl(b, 'head', 0, hy, 0, kid); bl(b, d.ears ? 'earsBig' : 'ears', 0, hy, 0, kid); bl(b, HAIRM, 0, hy, 0, kid);
      bl(b, 'eyes', 0, hy, d.mask !== undefined ? .012 : 0, kid); bl(b, 'mouth', 0, hy, d.beard ? .013 : 0, kid);
      if(d.beard) bl(b, 'beard', 0, hy, 0, kid); if(d.stache || d.beard) bl(b, 'stache', 0, hy, d.beard ? .011 : 0, kid);
      if(d.glasses !== undefined){ bl(b, d.thick ? 'glassesThick' : 'glasses', 0, hy, d.mask !== undefined ? .006 : 0, kid); if(d.style !== 'curly') bl(b, 'glassArms', 0, hy, 0, kid); }
      if(d.studs !== undefined) bl(b, 'studs', 0, hy, 0, kid); if(d.cap) bl(b, 'cap', 0, hy, 0, kid);
      extras(b, d.hair, hr); return;
    }
    b.rbox('plain', d.shirt, 0, 1.13, 0, .42*wide, .57, .25*wide, .075, .075, 4);
    b.rbox('plain', d.skirt || d.bare ? d.shirt : d.pants, 0, .87, 0, .4*wide, .14, .235*wide, .07);   // hips, so the legs do not start in thin air
    var g = new T.TorusGeometry(.085, .028, 6, 12); g.rotateX(Math.PI/2); g.translate(0, 1.405, 0); b.push(g, 'plain', d.sleeve);   // raglan collar
    b.cyl('plain', d.skin, 0, 1.44, 0, .06, .07, .1, 10);
    b.sph('plain', d.skin, 0, hy, 0, hr, 1, 1.08, 1, 16);
    hair(b, d.hair, hr); face(b);
    extras(b, d.hair, hr);
  });
  body.add(torso);
  function limb(x, y, fn, par){ var g = new T.Group(); g.position.set(x, y, 0); g.add(part(fn)); (par || body).add(g); return g; }
  // legs and arms are two pieces each, so knees and elbows bend
  var KN = .42, EL = .29;
  function thigh(b){ var c = d.bare ? d.skin : d.pants, w = (d.bare ? .13 : .17)*wide, dp = d.bare ? .14 : .19; if(MP){ bl(b, 'thigh', 0, 0, 0, wide*(d.bare ? .76 : 1), 1, d.bare ? .74 : 1); return; } b.rbox('plain', c, 0, -KN/2 + .02, 0, w, KN + .1, dp, .07); }
  function shin(b){
    var c = d.bare ? d.skin : d.pants, w = (d.bare ? .125 : .168)*wide, dp = d.bare ? .135 : .187;
    if(MP) bl(b, 'shin', 0, 0, 0, wide*(d.bare ? .76 : 1), 1, d.bare ? .74 : 1); else
    b.rbox('plain', c, 0, -.17, 0, w, .42, dp, .065);
    if(d.cuff !== undefined && !(MP && (d.bare || d.boot !== undefined)) && !wr(b, 'cuff', {cuff:d.cuff}, 0, 0, 0, wide, 1, 1)) b.rbox('plain', d.cuff, 0, -.3, 0, w + .02, .07, dp + .02, .07, .012);
    if(d.boot !== undefined && !wr(b, 'boot', {boot:d.boot}, 0, 0, 0, wide, 1, 1)) b.rbox('plain', d.boot, 0, -.26, 0, .18*wide, .2, .2, .07, .02);
    if(d.sandal && wr(b, 'sandal', {shoes:d.shoes, skin:d.skin}, 0, 0, 0, 1, 1, 1)){ }
    else if(d.sandal){ b.rbox('plain', d.shoes, 0, -.42, .04, .16, .04, .28, .06, .015); b.box('plain', d.shoes, 0, -.37, .1, .15, .03, .04); b.rbox('plain', d.skin, 0, -.38, .06, .12, .06, .22, .05, .025); }
    else if(MP) bl(b, 'shoe');
    else { b.rbox('plain', d.shoes, 0, -.385, .045, .18, .11, .3, .08, .045); if(d.sole !== undefined) b.rbox('plain', d.sole, 0, -.43, .045, .19, .035, .31, .08, .012); }
  }
  function upArm(b){
    var sl = d.short ? .16 : .32;
    if(MP) bl(b, d.short ? 'upArmShort' : 'upArm'); else {
    b.sph('plain', d.sleeve, 0, -.01, 0, .071, 1, 1, 1.02, 10);   // round shoulder
    b.rbox('plain', d.sleeve, 0, -Math.min(sl, EL + .04)/2, 0, .125, Math.min(sl, EL + .04) + .04, .135, .06);
    if(sl < EL) b.rbox('plain', d.skin, 0, -(sl + EL)/2 - .02, 0, .1, EL - sl + .08, .105, .05); }
    if(d.armStripes && !wr(b, 'armStripes', {stripe0:d.armStripes[0], stripe1:d.armStripes[1]}, 0, 0, 0, 1, 1, 1)){ b.rbox('plain', d.armStripes[0], 0, -.2, 0, .132, .035, .142, .064, .006); b.rbox('plain', d.armStripes[1], 0, -.25, 0, .132, .025, .142, .064, .006); }
    if(d.plaid && !wr(b, 'plaidArm', {plaid0:d.plaid[0], plaid1:d.plaid[1]}, 0, 0, 0, 1, 1, 1)){ b.rbox('plain', d.plaid[0], 0, -.1, 0, .132, .02, .142, .064, .006); b.rbox('plain', d.plaid[0], 0, -.22, 0, .132, .02, .142, .064, .006); b.box('plain', d.plaid[1], 0, -.15, 0, .016, .28, .14); }
  }
  function foreArm(b){
    var sl = d.short ? .16 : .32, hand = d.gloves !== undefined ? d.gloves : d.skin;
    if(MP){ bl(b, d.lower !== undefined ? 'foreSleeve' : 'foreArm'); if(d.gloves !== undefined && d.lower === undefined && !wr(b, 'gloveCuff', {gloves:d.gloves}, 0, 0, 0, 1, 1, 1)) b.rbox('plain', d.gloves, 0, -.2, 0, .112, .1, .117, .055, .02); return; }
    if(d.lower !== undefined){ b.rbox('plain', d.lower, 0, -.11, 0, .11, .26, .115, .055); if(d.wrist !== undefined) b.rbox('plain', d.wrist, 0, -.21, 0, .118, .05, .123, .058, .01); }
    else { b.rbox('plain', d.skin, 0, -.11, 0, .095, .26, .1, .047); if(sl > EL) b.rbox('plain', d.sleeve, 0, -(sl - EL)/2 + .015, 0, .125, sl - EL + .05, .135, .06, .015); if(d.gloves !== undefined) b.rbox('plain', d.gloves, 0, -.2, 0, .112, .1, .117, .055, .02); }
    b.sph('plain', hand, 0, -.275, .004, .058, .9, 1.15, 1);
  }
  var legL = limb(-.105*wide, .86, thigh), legR = limb(.105*wide, .86, thigh), shinL = limb(0, -KN, shin, legL), shinR = limb(0, -KN, shin, legR);
  var armL = limb(-.272*wide, 1.355, upArm), armR = limb(.272*wide, 1.355, upArm), foreL = limb(0, -EL, foreArm, armL), foreR = limb(0, -EL, foreArm, armR);
  armL.rotation.z = -.12; armR.rotation.z = .12;
  var apronM = null; if(d.shopApron){ apronM = part(function(b){ apronParts(b, G.SHOP_APRON); }); body.add(apronM); }
  var sh = G.shadow(s); root.add(sh);
  var P = {g:root, body:body, legL:legL, legR:legR, armL:armL, armR:armR, shadow:sh, cape:null, capeMat:null, apron:apronM, h:d.h, ph:Math.random()*6};
  // style: 0 long cape, 1 short capelet, 2 hooded cloak, 3 flying scarf
  P.setCape = function(color, style){
    if(P.cape){ body.remove(P.cape); P.cape.children[0].geometry.dispose(); P.cape = null; }
    if(color === null || color === undefined) return;
    var cg = new T.Group(); cg.position.set(0, 1.4, -.14);
    cg.add(part(function(b){
      if(wr(b, ['capeLong', 'capeShort', 'capeHood', 'capeScarf'][style | 0] || 'capeLong', {cape:color}, 0, 0, 0, 1, 1, 1)) return;
      if(style === 1){ b.box('plain', color, 0, -.17, -.02, .58, .36, .025); b.box('plain', color, -.27, -.13, .1, .025, .26, .24); b.box('plain', color, .27, -.13, .1, .025, .26, .24); b.box('plain', color, 0, -.02, .05, .5, .07, .22); b.sph('plain', 0xf2c400, 0, -.02, .28, .035); }
      else if(style === 2){ b.box('plain', color, 0, -.45, -.03, .6, .92, .025); b.box('plain', color, -.29, -.4, .08, .025, .78, .2); b.box('plain', color, .29, -.4, .08, .025, .78, .2); b.box('plain', color, 0, -.02, .05, .5, .07, .22); b.sph('plain', color, 0, -.07, -.075, .17, 1.35, .62, .8, 10); b.rbox('plain', color, 0, .0, .04, .56, .09, .3, .1, .04); b.sph('plain', 0xf2c400, 0, -.02, .28, .035); }   // hood worn down on the shoulders
      else if(style === 3){ b.box('plain', color, 0, .03, .14, .3, .085, .3); b.box('plain', color, -.08, -.3, -.02, .11, .62, .022); b.box('plain', color, .07, -.24, -.035, .1, .5, .022); }
      else { b.box('plain', color, 0, -.4, -.02, .5, .8, .025); b.box('plain', color, 0, -.02, .05, .46, .07, .2); b.sph('plain', 0xf2c400, 0, -.02, .28, .035); }
    }));
    cg.rotation.x = .12; body.add(cg); P.cape = cg;
  };
  // mode: 'idle' | 'walk' | 'run' | 'fly' | 'carry' | 'lift' | 'beam'
  P.amp = 0;
  root.rotation.order = 'YXZ'; P.hip = .86*s;
  P.pose = function(t, mode, moving, dt){
    dt = dt || .016; var k = Math.min(1, dt*60), run = mode === 'run', fly = mode === 'fly';
    if(mode === 'sit' || mode === 'lie' || mode === 'use' || mode === 'wave' || mode === 'cheer'){   // still poses for using things
      var sit = mode === 'sit', lie = mode === 'lie', q = .25*k; P.amp = 0;
      body.rotation.x = E.lerp(body.rotation.x, 0, q); body.rotation.y = 0; body.rotation.z = 0; body.position.y = mode === 'cheer' ? Math.abs(Math.sin(t*7))*.12*s : 0;
      legL.rotation.x = E.lerp(legL.rotation.x, sit ? -1.5 : 0, q); legR.rotation.x = E.lerp(legR.rotation.x, sit ? -1.5 : 0, q); shinL.rotation.x = E.lerp(shinL.rotation.x, sit ? 1.5 : 0, q); shinR.rotation.x = E.lerp(shinR.rotation.x, sit ? 1.5 : 0, q);
      var ar = mode === 'use' ? -1.1 + Math.sin(t*9)*.18 : mode === 'wave' ? -2.7 : mode === 'cheer' ? -2.9 : sit ? -.5 : 0, al = mode === 'use' ? -1.1 - Math.sin(t*9)*.18 : mode === 'cheer' ? -2.9 : sit ? -.5 : 0;
      armR.rotation.x = E.lerp(armR.rotation.x, ar, q); armL.rotation.x = E.lerp(armL.rotation.x, al, q); armR.rotation.z = mode === 'wave' ? .12 + Math.sin(t*10)*.35 : .12;
      foreL.rotation.x = E.lerp(foreL.rotation.x, mode === 'use' ? -.9 : sit ? -.6 : -.1, q); foreR.rotation.x = E.lerp(foreR.rotation.x, mode === 'use' ? -.9 : sit ? -.6 : -.1, q);
      if(P.cape) P.cape.rotation.x = E.lerp(P.cape.rotation.x, .1, .1*k); return;
    }
    armR.rotation.z = .12;
    P.amp = E.lerp(P.amp, moving && !fly ? (run ? .95 : .58) : 0, .16*k);       // ease in and out of the stride instead of snapping
    if(moving || P.amp > .03) P.ph += dt*(run ? 15 : 8.5);
    var a = P.amp, sn = Math.sin(P.ph), cs = Math.cos(P.ph), sw = sn*a, idle = Math.sin(t*1.6 + P.h*7)*.035*(1 - Math.min(1, a*3));
    body.rotation.x = E.lerp(body.rotation.x, fly ? (moving ? 1.15 : .25) : (run && moving ? .2 : moving ? .04 : 0), .15*k);
    body.rotation.y = fly ? 0 : sn*a*.09; body.rotation.z = fly ? 0 : -cs*a*.03;
    body.position.y = fly ? .35 + Math.sin(t*2)*.05 : Math.abs(cs)*a*.065*s;
    if(fly){ legL.rotation.x = E.lerp(legL.rotation.x, .15, .2*k); legR.rotation.x = E.lerp(legR.rotation.x, -.1, .2*k); shinL.rotation.x = E.lerp(shinL.rotation.x, .1, .2*k); shinR.rotation.x = E.lerp(shinR.rotation.x, .35, .2*k); }
    else { legL.rotation.x = sw*.95; legR.rotation.x = -sw*.95; shinL.rotation.x = Math.max(0, -cs)*a*(run ? 1.5 : 1.15) + a*.08; shinR.rotation.x = Math.max(0, cs)*a*(run ? 1.5 : 1.15) + a*.08; }
    var up = mode === 'lift' ? Math.PI : mode === 'carry' ? -1.3 : null, el, er;
    if(up !== null){ armL.rotation.x = E.lerp(armL.rotation.x, up, .2*k); armR.rotation.x = E.lerp(armR.rotation.x, up, .2*k); el = er = mode === 'carry' ? -.35 : -.06; }
    else if(fly){ armR.rotation.x = E.lerp(armR.rotation.x, moving ? -2.9 : -.2, .15*k); armL.rotation.x = E.lerp(armL.rotation.x, .3, .15*k); er = 0; el = -.35; }
    else if(mode === 'beam'){ armR.rotation.x = E.lerp(armR.rotation.x, -1.55, .3*k); armL.rotation.x = E.lerp(armL.rotation.x, 0, .2*k); er = 0; el = -.15; }
    else { armL.rotation.x = E.lerp(armL.rotation.x, -sw*.85 + idle, .4*k); armR.rotation.x = E.lerp(armR.rotation.x, sw*.85 - idle, .4*k);
      var bend = run ? 1.25 : .18 + a*.45; el = -(bend + Math.max(0, sn)*a*.45); er = -(bend + Math.max(0, -sn)*a*.45); }
    foreL.rotation.x = E.lerp(foreL.rotation.x, el, .3*k); foreR.rotation.x = E.lerp(foreR.rotation.x, er, .3*k);
    if(P.cape) P.cape.rotation.x = E.lerp(P.cape.rotation.x, fly ? .1 : (moving ? (run ? 1.1 : .55) + Math.sin(t*9)*.08 : .12 + Math.sin(t*1.5)*.03), .12*k);
  };
  return P;
};

// ---------- animals, vehicles, props (each one mesh, 'plain' material) ----------
function mk(fn){ var b = new GB(); fn(b); var g = b.build(); if(g.children.length === 1){ var m = g.children[0]; g.remove(m); return m; } return g; }
var PROPS = {
  dog:function(b){ if(b.bl('pets', 'dog', {c:0xc89a5a, dk:0x8a5a2a, collar:0xba0c2f, white:0xffffff, pupil:0x1a1410, nose:0x1a1410, tongue:0xe8707a})) return;   /* the smooth dog from models/pets.js (Mailman Joe's Rocket); the boxes are the stand-in */
    b.box('plain', 0xc89a5a, 0, .32, 0, .26, .26, .6); b.box('plain', 0xc89a5a, 0, .5, .36, .24, .24, .26); b.box('plain', 0x8a5a2a, 0, .46, .52, .12, .1, .12); b.box('plain', 0x8a5a2a, -.12, .62, .32, .06, .14, .08); b.box('plain', 0x8a5a2a, .12, .62, .32, .06, .14, .08); [[-.09, .22], [.09, .22], [-.09, -.22], [.09, -.22]].forEach(function(p){ b.box('plain', 0xc89a5a, p[0], .1, p[1], .08, .2, .08); }); b.box('plain', 0xc89a5a, 0, .48, -.34, .06, .22, .06); b.box('plain', 0xba0c2f, 0, .42, .24, .27, .05, .06);
    [-1, 1].forEach(function(sd){ b.box('plain', 0xffffff, sd*.066, .555, .491, .05, .052, .012); b.box('plain', 0x1a1410, sd*.066, .553, .497, .03, .036, .01); b.box('plain', 0x8a5a2a, sd*.066, .592, .492, .056, .012, .014); });   // eyes and brows
    b.box('plain', 0x1a1410, 0, .5, .578, .052, .034, .02); b.box('plain', 0xe8707a, 0, .422, .575, .04, .03, .016); },
  cat:function(b, c, coon){ c = c || 0xe8943a;
    if(b.bl('pets', 'cat', {c:c, dk:coon ? shade(c, .8) : shade(c, .7), mask:coon ? 0x222222 : c, tail2:coon ? 0x222222 : shade(c, .78), white:0xffffff, eye:coon ? 0xffffff : 0xd8e86a, pupil:0x15110e, nose:coon ? 0x222222 : 0xe8707a, ear:0xf0a8a0})) return;   /* the smooth cat from models/pets.js; the boxes below are the stand-in */
    b.box('plain', c, 0, .2, 0, .16, .16, .4); b.box('plain', c, 0, .32, .24, .17, .16, .16); b.box('plain', c, -.06, .43, .24, .05, .07, .04); b.box('plain', c, .06, .43, .24, .05, .07, .04); [[-.05, .15], [.05, .15], [-.05, -.15], [.05, -.15]].forEach(function(p){ b.box('plain', c, p[0], .06, p[1], .05, .12, .05); }); b.box('plain', c, 0, .32, -.26, .04, .26, .04); b.box('plain', 0xffffff, 0, .28, .33, .08, .05, .02);
    var dk = shade(c, .78);   // a face (eyes, nose, inner ears) and tabby stripes
    [-1, 1].forEach(function(sd){ b.box('plain', 0xd8e86a, sd*.045, .345, .321, .036, .034, .01); b.box('plain', 0x15110e, sd*.045, .345, .326, .014, .03, .006); b.box('plain', 0xf0a8a0, sd*.06, .428, .262, .026, .04, .006); });
    b.box('plain', 0xe8707a, 0, .303, .342, .024, .016, .008);
    [-.12, -.02, .08].forEach(function(z){ b.box('plain', dk, 0, .245, z, .164, .08, .028); }); b.box('plain', dk, 0, .385, .24, .03, .034, .1); b.box('plain', dk, 0, .4, -.26, .044, .03, .044); b.box('plain', dk, 0, .33, -.26, .044, .03, .044); },
  raccoon:function(b){ if(G.model('pets', 'cat')){ PROPS.cat(b, 0x8a8a90, 1); return; } PROPS.cat(b, 0x8a8a90); b.box('plain', 0x222222, 0, .345, .322, .172, .05, .016); b.box('plain', 0x222222, 0, .36, -.26, .05, .06, .05);
    [-1, 1].forEach(function(sd){ b.box('plain', 0xffffff, sd*.045, .345, .332, .03, .03, .006); b.box('plain', 0x15110e, sd*.045, .345, .336, .014, .018, .004); }); },   /* bright eyes in the mask */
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
// the smooth props from models/town.js stand in front of the code-built ones above (which stay as the stand-in)
var PROP_COL = {toy:0x3a8ae0, sock:0xf0f0f0, plant:0xff6a9a, booth:0xba0c2f};
['box', 'log', 'generator', 'furnace', 'breaker', 'lampfix', 'toy', 'sock', 'plot', 'plant', 'corn', 'trophy', 'lunch', 'folder', 'pie', 'booth', 'crate', 'bag', 'sign', 'basket', 'flag', 'gear', 'shoe', 'float'].forEach(function(k){
  var old = PROPS[k]; PROPS[k] = function(b, c){ if(b.bl('town', k, {c:c || PROP_COL[k] || 0xffffff})) return; old(b, c); }; });
// and the ones from models/rest.js: the last props, the trouble effects and the four vehicles (the bus is stored half size, the tornado one sixth)
var REST_S = {bus:2};
['tire', 'tv', 'clue'].forEach(function(k){ var old = PROPS[k]; PROPS[k] = function(b, c){ if(b.bl('rest', k, null, 0, 0, 0, REST_S[k] || 1)) return; old(b, c); }; });
['van', 'pickup', 'tractor', 'bus'].forEach(function(k){ var old = VEH[k]; VEH[k] = function(b){ if(b.bl('rest', k, null, 0, 0, 0, REST_S[k] || 1)) return; old(b); }; });
G.prop = function(name, arg){ var f = PROPS[name] || VEH[name] || PROPS.box; return mk(function(b){ f(b, arg); }); };
G.tree = function(b, x, z, s, kind){
  s = s || 1;
  if(b.bl('town', kind === 1 ? 'pine' : 'tree', null, x, 0, z, s)) return;   /* the smooth trees from models/town.js; the shapes below are the stand-in */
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
