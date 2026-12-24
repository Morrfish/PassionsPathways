// Erica: Hometown Hero - building tools based on Mr. Morris' Keystone BIM Lab.
// The geometry routines in the first half are ported from Keystone (walls with thickness and openings, roofs that follow the
// outline, pattern materials); the second half fits them to this game's grid houses and town lots.
(function(){
'use strict';
var E = window.E, G = E.gfx, T = THREE, A = E.arch = {};
A.FT = 0.3048;

// =====================================================================================================
// Ported from Keystone BIM Lab
// =====================================================================================================
function dist(x1, y1, x2, y2){ return Math.hypot(x2 - x1, y2 - y1); }
function r6(v){ return Math.round(v*1e6)/1e6; }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function inPoly(x, y, p){ var c = false; for(var i = 0, j = p.length - 1; i < p.length; j = i++){ var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1]; if((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) c = !c; } return c; }
function segDist(px, py, x1, y1, x2, y2){ var dx = x2 - x1, dy = y2 - y1, l = dx*dx + dy*dy, t = l ? clamp(((px - x1)*dx + (py - y1)*dy)/l, 0, 1) : 0; return Math.hypot(px - x1 - dx*t, py - y1 - dy*t); }
function sArea(p){ var a = 0; for(var i = 0; i < p.length; i++){ var q = p[(i + 1) % p.length]; a += p[i][0]*q[1] - q[0]*p[i][1]; } return a/2; }
// drop repeated and collinear points (th = an optional value per edge that is carried along)
function cleanPoly(p, th){
  var out = [], t = [];
  p.forEach(function(q, i){ var l = out[out.length - 1]; if(!l || dist(l[0], l[1], q[0], q[1]) > 1e-4){ out.push([q[0], q[1]]); t.push(th ? th[i] : 0); } });
  if(out.length > 1 && dist(out[0][0], out[0][1], out[out.length - 1][0], out[out.length - 1][1]) < 1e-4){ out.pop(); t.pop(); }
  var ch = true;
  while(ch && out.length > 3){ ch = false;
    for(var i = 0; i < out.length; i++){ var n = out.length, a = out[(i - 1 + n) % n], b = out[i], c = out[(i + 1) % n], cr = (b[0] - a[0])*(c[1] - b[1]) - (b[1] - a[1])*(c[0] - b[0]);
      if(Math.abs(cr) < 1e-5*Math.max(1, dist(a[0], a[1], c[0], c[1]))){ out.splice(i, 1); t.splice(i, 1); ch = true; break; } } }
  return th ? {p:out, t:t} : out;
}
// grow (d > 0) or shrink a polygon; d may be one distance per edge
function offsetPoly(p, d){
  if(!Array.isArray(d)) p = cleanPoly(p);
  var n = p.length; if(n < 3) return p; var sg = sArea(p) > 0 ? 1 : -1, lines = [], i;
  for(i = 0; i < n; i++){ var a = p[i], b = p[(i + 1) % n], L = dist(a[0], a[1], b[0], b[1]) || 1, dd = Array.isArray(d) ? d[i] : d, nx = sg*(b[1] - a[1])/L, ny = -sg*(b[0] - a[0])/L; lines.push({a:[a[0] + nx*dd, a[1] + ny*dd], u:[(b[0] - a[0])/L, (b[1] - a[1])/L]}); }
  return lines.map(function(l, k){ var m = lines[(k - 1 + n) % n], den = m.u[0]*l.u[1] - m.u[1]*l.u[0]; if(Math.abs(den) < 1e-9) return [l.a[0], l.a[1]]; var t = ((l.a[0] - m.a[0])*l.u[1] - (l.a[1] - m.a[1])*l.u[0])/den; return [r6(m.a[0] + m.u[0]*t), r6(m.a[1] + m.u[1]*t)]; });
}
// the biggest rectangles that fit inside a square-cornered outline (they may overlap): one roof per rectangle
function maxRects(p){
  function r4(v){ return Math.round(v*1e4)/1e4; }
  function uniq(a){ return a.filter(function(v, i){ return a.indexOf(v) === i; }).sort(function(x, y){ return x - y; }); }
  var xs = uniq(p.map(function(q){ return r4(q[0]); })), ys = uniq(p.map(function(q){ return r4(q[1]); })), nx = xs.length - 1, ny = ys.length - 1, ins = [], i, j, rects = {};
  for(i = 0; i < nx; i++){ ins[i] = []; for(j = 0; j < ny; j++) ins[i][j] = inPoly((xs[i] + xs[i + 1])/2, (ys[j] + ys[j + 1])/2, p); }
  function add(a, b, c, d){ rects[[a, b, c, d].join()] = {i0:a, i1:b, j0:c, j1:d}; }
  for(i = 0; i < nx; i++) for(j = 0; j < ny; j++){
    if(!ins[i][j]) continue; var a = i, b = i, c = j, d = j, k;
    while(a > 0 && ins[a - 1][j]) a--; while(b < nx - 1 && ins[b + 1][j]) b++;
    var rowOk = function(jj){ for(k = a; k <= b; k++) if(!ins[k][jj]) return false; return true; };
    while(c > 0 && rowOk(c - 1)) c--; while(d < ny - 1 && rowOk(d + 1)) d++; add(a, b, c, d);
    c = j; d = j; while(c > 0 && ins[i][c - 1]) c--; while(d < ny - 1 && ins[i][d + 1]) d++; a = i; b = i;
    var colOk = function(ii){ for(k = c; k <= d; k++) if(!ins[ii][k]) return false; return true; };
    while(a > 0 && colOk(a - 1)) a--; while(b < nx - 1 && colOk(b + 1)) b++; add(a, b, c, d);
  }
  var arr = Object.keys(rects).map(function(k2){ return rects[k2]; });
  return arr.filter(function(r){ return !arr.some(function(o){ return o !== r && o.i0 <= r.i0 && o.i1 >= r.i1 && o.j0 <= r.j0 && o.j1 >= r.j1; }); }).map(function(r){ return {x0:xs[r.i0], x1:xs[r.i1 + 1], y0:ys[r.j0], y1:ys[r.j1 + 1]}; });
}
// how a roof covers its outline: flat slab, a set of rectangles (square-cornered outlines), or an "envelope" roof for any other shape
function roofParts(r){
  var out = offsetPoly(r.pts, r.overhang || 0), v;
  if(r.shape === 'flat' || out.length < 3) return {outline:out};
  var best = 0, ang = 0;
  out.forEach(function(p, i){ var q = out[(i + 1) % out.length], L = dist(p[0], p[1], q[0], q[1]); if(L > best){ best = L; ang = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
  var c = Math.cos(-ang), s = Math.sin(-ang), loc = out.map(function(p){ return [p[0]*c - p[1]*s, p[0]*s + p[1]*c]; });
  var orth = loc.every(function(p, i){ var q = loc[(i + 1) % loc.length]; return Math.abs(q[0] - p[0]) < 2e-3 || Math.abs(q[1] - p[1]) < 2e-3; });
  v = orth ? {outline:out, ang:ang, rects:maxRects(loc)} : {outline:out, env:true};
  return v;
}
// ridge and hip lines of one roof rectangle, for drawing on a plan
function rectLines(rc, shape, rf){
  rf = rf == null ? .5 : rf; var x0 = rc.x0, x1 = rc.x1, y0 = rc.y0, y1 = rc.y1, Aw = x1 - x0, B = y1 - y0, ins = shape === 'hip' ? Math.min(Aw, B)/2 : 0, my = y0 + B*rf, mx = x0 + Aw*rf, L = [];
  if(Aw >= B){ L.push([x0 + ins, my, x1 - ins, my]); if(ins) [[x0, y0, x0 + ins], [x0, y1, x0 + ins], [x1, y0, x1 - ins], [x1, y1, x1 - ins]].forEach(function(q){ L.push([q[0], q[1], q[2], my]); }); }
  else { L.push([mx, y0 + ins, mx, y1 - ins]); if(ins) [[x0, y0, y0 + ins], [x1, y0, y0 + ins], [x0, y1, y1 - ins], [x1, y1, y1 - ins]].forEach(function(q){ L.push([q[0], q[1], mx, q[2]]); }); }
  return L;
}
function roofLines(r){
  var pr = roofParts(r), out = [];
  if(pr.rects){ var c = Math.cos(pr.ang), s = Math.sin(pr.ang); pr.rects.forEach(function(rc){ rectLines(rc, r.shape, r.rf).forEach(function(q){ out.push([q[0]*c - q[1]*s, q[0]*s + q[1]*c, q[2]*c - q[3]*s, q[2]*s + q[3]*c]); }); }); }
  else if(pr.env) envFaces(pr.outline).forEach(function(f){ f.pts.forEach(function(p, i){ var q = f.pts[(i + 1) % f.pts.length]; out.push([p[0], p[1], q[0], q[1]]); }); });
  return out;
}
// envelope roof: every edge gets a plane rising inward; each face is the part of the outline where its own plane is the lowest
function envFaces(poly){
  var n = poly.length, sg = sArea(poly) > 0 ? 1 : -1, L = [], i, j;
  for(i = 0; i < n; i++){ var a = poly[i], b = poly[(i + 1) % n], len = dist(a[0], a[1], b[0], b[1]) || 1, nx = -sg*(b[1] - a[1])/len, ny = sg*(b[0] - a[0])/len; L.push({nx:nx, ny:ny, c:-(nx*a[0] + ny*a[1])}); }
  function clip(pl, Aq, B, C){ var out = [], v = function(q){ return Aq*q[0] + B*q[1] + C; }; for(var k = 0; k < pl.length; k++){ var p = pl[k], q = pl[(k + 1) % pl.length], vp = v(p), vq = v(q); if(vp <= 1e-9) out.push(p); if((vp <= 1e-9) !== (vq <= 1e-9)){ var t = vp/(vp - vq); out.push([p[0] + (q[0] - p[0])*t, p[1] + (q[1] - p[1])*t]); } } return out; }
  var faces = [];
  for(i = 0; i < n; i++){ var f = poly.map(function(q){ return [q[0], q[1]]; }); for(j = 0; j < n && f.length >= 3; j++) if(j !== i) f = clip(f, L[i].nx - L[j].nx, L[i].ny - L[j].ny, L[i].c - L[j].c); if(f.length >= 3) faces.push({pts:f, l:L[i]}); }
  return faces;
}
function wdir(w){ var dx = w.x2 - w.x1, dy = w.y2 - w.y1, L = Math.hypot(dx, dy) || 1e-9; return {L:L, dx:dx/L, dy:dy/L, nx:-dy/L, ny:dx/L}; }
// how far a wall runs on past each end so that it meets the wall it joins with a clean corner
function joinExt(w, walls){
  var e1 = 0, e2 = 0;
  for(var i = 0; i < walls.length; i++){ var o = walls[i]; if(o === w || o.level !== w.level) continue;
    [[o.x1, o.y1], [o.x2, o.y2]].forEach(function(p){ if(dist(p[0], p[1], w.x1, w.y1) < .05) e1 = Math.max(e1, o.th/2); if(dist(p[0], p[1], w.x2, w.y2) < .05) e2 = Math.max(e2, o.th/2); }); }
  return [e1, e2];
}
// the doors and windows of a wall as stretches along it, in order
function openIntervals(w, ops){ var L = wdir(w).L; return ops.map(function(o){ return {o:o, a:o.t*L - o.w/2, b:o.t*L + o.w/2}; }).sort(function(p, q){ return p.a - q.a; }); }
function stairInfo(s){ var dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy) || 1e-9, N = Math.max(2, Math.ceil(s.height/(7/12))); return {L:L, dx:dx/L, dy:dy/L, nx:-dy/L, ny:dx/L, N:N, riser:s.height/N, tread:L/N}; }
function stairPoly(s){ var d = stairInfo(s), h = s.width/2; return [[s.x1 + d.nx*h, s.y1 + d.ny*h], [s.x2 + d.nx*h, s.y2 + d.ny*h], [s.x2 - d.nx*h, s.y2 - d.ny*h], [s.x1 - d.nx*h, s.y1 - d.ny*h]]; }
// the outside line of a set of joined walls (used to put a floor or a roof on walls that have none)
function wallOutline(ws){
  var VV = {}, keys = [];
  function vid(x, y){ var k = Math.round(x*50) + ',' + Math.round(y*50); if(!VV[k]){ VV[k] = {x:x, y:y, k:k, adj:[]}; keys.push(k); } return VV[k]; }
  ws.forEach(function(w){ if(dist(w.x1, w.y1, w.x2, w.y2) < .01) return; var a = vid(w.x1, w.y1), b = vid(w.x2, w.y2); if(a === b) return; a.adj.push({v:b, w:w}); b.adj.push({v:a, w:w}); });
  keys.forEach(function(k){ var v = VV[k]; v.adj.sort(function(p, q){ return Math.atan2(p.v.y - v.y, p.v.x - v.x) - Math.atan2(q.v.y - v.y, q.v.x - v.x); }); });
  var used = {}, best = null, bestA = 0;
  keys.forEach(function(k0){ var v0 = VV[k0]; v0.adj.forEach(function(h0){
    if(used[v0.k + '>' + h0.v.k]) return; var loop = [], th = [], u = v0, h = h0, g = 0;
    while(g++ < 4000){ var k = u.k + '>' + h.v.k; if(used[k]) break; used[k] = 1; loop.push([u.x, u.y]); th.push(h.w.th/2); var v = h.v, idx = -1; for(var i = 0; i < v.adj.length; i++) if(v.adj[i].v === u){ idx = i; break; } h = v.adj[(idx - 1 + v.adj.length) % v.adj.length]; u = v; }
    var Ar = Math.abs(sArea(loop)); if(loop.length >= 3 && Ar > bestA){ bestA = Ar; best = {loop:loop, th:th}; } }); });
  if(!best || bestA < 1) return null; var c = cleanPoly(best.loop, best.th); return offsetPoly(c.p, c.t);
}
A.geo = {dist:dist, inPoly:inPoly, sArea:sArea, cleanPoly:cleanPoly, offsetPoly:offsetPoly, maxRects:maxRects, roofParts:roofParts, roofLines:roofLines, envFaces:envFaces, wdir:wdir, joinExt:joinExt, openIntervals:openIntervals, stairInfo:stairInfo, stairPoly:stairPoly, wallOutline:wallOutline, segDist:segDist};

// ---------- pattern materials (Keystone's patCanvas) ----------
function hexRgb(h){ h = String(h).replace('#', ''); if(h.length === 3) h = h.split('').map(function(c){ return c + c; }).join(''); var n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function shade(hex, k){ var c = hexRgb(hex); function f(v){ return clamp(Math.round(k >= 0 ? v + (255 - v)*k : v*(1 + k)), 0, 255); } return 'rgb(' + f(c[0]) + ',' + f(c[1]) + ',' + f(c[2]) + ')'; }
var seed = 1; function rnd(){ seed = (seed*16807) % 2147483647; return (seed - 1)/2147483646; }
var PAT = {
  brick:function(c, col, N){ seed = 7; var rows = 9, cols = 3, rh = N/rows, cw = N/cols; c.fillStyle = '#CFC9BF'; c.fillRect(0, 0, N, N); for(var r = 0; r < rows; r++){ var off = (r % 2)*cw/2; for(var i = -1; i <= cols; i++){ c.fillStyle = shade(col, (rnd() - .5)*.24); c.fillRect(i*cw + off + 1.5, r*rh + 1.5, cw - 3, rh - 3); } } },
  block:function(c, col, N){ seed = 9; var rows = 6, cols = 3, rh = N/rows, cw = N/cols; c.fillStyle = shade(col, -.25); c.fillRect(0, 0, N, N); for(var r = 0; r < rows; r++){ var off = (r % 2)*cw/2; for(var i = -1; i <= cols; i++){ c.fillStyle = shade(col, (rnd() - .5)*.12); c.fillRect(i*cw + off + 2, r*rh + 2, cw - 4, rh - 4); } } },
  stone:function(c, col, N){ seed = 3; c.fillStyle = shade(col, -.4); c.fillRect(0, 0, N, N); var y = 0; while(y < N){ var h = 22 + rnd()*30; if(y + h > N - 12) h = N - y; var x = -rnd()*40; while(x < N){ var w = 28 + rnd()*52; c.fillStyle = shade(col, (rnd() - .5)*.4); c.beginPath(); if(c.roundRect) c.roundRect(x + 2, y + 2, w - 4, h - 4, 5); else c.rect(x + 2, y + 2, w - 4, h - 4); c.fill(); x += w; } y += h; } },
  siding:function(c, col, N){ seed = 5; var n = 4, h = N/n; for(var i = 0; i < n; i++){ c.fillStyle = shade(col, (rnd() - .5)*.06); c.fillRect(0, i*h, N, h); c.fillStyle = shade(col, .18); c.fillRect(0, i*h, N, 2); c.fillStyle = shade(col, -.35); c.fillRect(0, i*h + h - 5, N, 5); } },
  shingle:function(c, col, N){ seed = 11; var rows = 8, h = N/rows, w = N/4; for(var r = 0; r < rows; r++){ var off = (r % 2)*w/2; for(var i = -1; i <= 4; i++){ c.fillStyle = shade(col, (rnd() - .5)*.22); c.fillRect(i*w + off, r*h, w, h); c.fillStyle = shade(col, -.5); c.fillRect(i*w + off, r*h, 2, h); } c.fillStyle = shade(col, -.45); c.fillRect(0, r*h + h - 3, N, 3); } },
  tile:function(c, col, N){ var rows = 6, cols = 4, h = N/rows, w = N/cols; for(var r = 0; r < rows; r++) for(var i = 0; i < cols; i++){ var g = c.createLinearGradient(i*w, 0, i*w + w, 0); g.addColorStop(0, shade(col, -.35)); g.addColorStop(.5, shade(col, .12)); g.addColorStop(1, shade(col, -.35)); c.fillStyle = g; c.fillRect(i*w, r*h, w, h); c.fillStyle = shade(col, -.5); c.fillRect(i*w, r*h + h - 3, w, 3); } },
  seam:function(c, col, N){ c.fillStyle = col; c.fillRect(0, 0, N, N); for(var i = 0; i < 3; i++){ var x = i*N/3 + N/6; c.fillStyle = shade(col, .28); c.fillRect(x, 0, 4, N); c.fillStyle = shade(col, -.3); c.fillRect(x + 4, 0, 3, N); } },
  wood:function(c, col, N){ seed = 13; var n = 6, h = N/n; for(var i = 0; i < n; i++){ var base = (rnd() - .5)*.16; c.fillStyle = shade(col, base); c.fillRect(0, i*h, N, h); c.strokeStyle = shade(col, base - .14); c.globalAlpha = .6; c.lineWidth = 1; for(var k = 0; k < 6; k++){ var y = i*h + 3 + rnd()*(h - 6); c.beginPath(); c.moveTo(0, y); for(var x = 0; x <= N; x += 16) c.lineTo(x, y + Math.sin(x*.05 + k)*1.5); c.stroke(); } c.globalAlpha = 1; c.fillStyle = shade(col, -.4); c.fillRect(0, i*h + h - 1.5, N, 1.5); var jx = rnd()*N; c.fillRect(jx, i*h, 1.5, h); } },
  noise:function(c, col, N){ c.fillStyle = col; c.fillRect(0, 0, N, N); seed = 29; for(var i = 0; i < 2600; i++){ c.fillStyle = shade(col, (rnd() - .5)*.28); c.fillRect(rnd()*N, rnd()*N, 2, 2); } }
};
function patCanvas(pat, col, N){ N = N || 256; var cv = document.createElement('canvas'); cv.width = cv.height = N; var c = cv.getContext('2d'); if(PAT[pat]) PAT[pat](c, col, N); else { c.fillStyle = col; c.fillRect(0, 0, N, N); } return cv; }
A.patCanvas = patCanvas; A.shade = shade;
// game materials made from those patterns. Tinted ones are drawn light grey and coloured per building, so one material serves every colour.
var TINT = '#e2e2e2';
function reg(key, pat, col){ G.MATS[key] = {cv:function(){ return patCanvas(pat, col); }}; G.XRAY_KEYS.push(key); }
reg('kbrick', 'brick', '#A9553C'); reg('kbrickTan', 'brick', '#C7A27A'); reg('kbrickWhite', 'brick', '#E9E6DF'); reg('kstone', 'stone', '#9C968C'); reg('kblock', 'block', '#B9BAB5');
reg('kstucco', 'noise', TINT); reg('ksiding', 'siding', TINT); reg('kshingle', 'shingle', TINT); reg('kseam', 'seam', TINT); reg('kclay', 'tile', TINT); reg('kwood', 'wood', TINT);
// shop signs: one shared picture with all the names, so every sign in a town is still one draw call
var SIGNS = A.SIGNS = ['BAKERY', 'HARDWARE', 'BOOKS', 'BARBER', 'FLOWERS', 'TOYS', 'MARKET', 'ICE CREAM', 'SCHOOL', 'LIBRARY', 'POST OFFICE', 'GAME SHOP'];
var SIGNC = ['#7a2a2a', '#2f4a3a', '#2a3a5a', '#3a3a3a', '#8a3a6a', '#2a5a7a', '#2f5a2f', '#b0506a', '#5a3a2a', '#3a3050', '#2a3a5a', '#4a3024'];
G.MATS.ksign = {cv:function(){ var cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; var c = cv.getContext('2d'), h = 1024/16; c.textAlign = 'center'; c.textBaseline = 'middle';
  SIGNS.forEach(function(s, i){ c.fillStyle = SIGNC[i]; c.fillRect(0, i*h, 512, h); c.strokeStyle = '#e8d8a0'; c.lineWidth = 4; c.strokeRect(5, i*h + 5, 502, h - 10); c.fillStyle = '#f6ecc8'; c.font = 'bold 40px Georgia, serif'; c.fillText(s, 256, i*h + h/2 + 2, 470); }); return cv; }};
// a sign board: a w x h panel facing +z at (x, y, z); n = which name
A.sign = function(b, n, x, y, z, w, h){
  var i = ((n % SIGNS.length) + SIGNS.length) % SIGNS.length, v0 = 1 - (i + 1)/16, v1 = 1 - i/16, g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([x - w/2, y - h/2, z, x + w/2, y - h/2, z, x + w/2, y + h/2, z, x - w/2, y - h/2, z, x + w/2, y + h/2, z, x - w/2, y + h/2, z], 3));
  g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1], 2));
  b.push(g, 'ksign', 0xffffff); b.box('bplain', 0x2a2420, x, y, z - .06, w + .16, h + .16, .1);
};
// Keystone material id (+ colour) -> this game's material, colour and texture size in metres
var KM = {brick:['kbrick', 1], brickTan:['kbrickTan', 1], brickWhite:['kbrickWhite', 1], stone:['kstone', 2], cmu:['kblock', 1.8], concrete:['kstucco', 2.4, '#A9ADB0'], stucco:['kstucco', 2, '#E2D6C1'],
  siding:['ksiding', 1, '#D7DCD5'], sidingBlue:['ksiding', 1, '#5E7A92'], cedar:['ksiding', 1, '#A8744A'], wood:['kwood', 1.8, '#B07D4F'], woodDark:['kwood', 1.8, '#5E3B24'], woodLight:['kwood', 1.8, '#D9B98C'],
  shingle:['kshingle', 1.5, '#5B6168'], shingleBrown:['kshingle', 1.5, '#6E5443'], clay:['kclay', 1.4, '#B5532F'], seam:['kseam', 1.8, '#4F6B62'], glass:['glass', 0, '#8FC3E0'], carpet:['kstucco', 1.5, '#8C8F9A'], asphalt:['kstucco', 2.4, '#4C5157'], gravel:['kstucco', 1.5, '#A8A196']};
var KCOL = {paint:'#EEEBE4', vinyl:'#F4F4F0', metal:'#A4ACB4', blackMetal:'#2C3238', tileFloor:'#E5E1D8', marble:'#ECEAE6', porcelain:'#F7F7F5', pavers:'#B9A58C', bark:'#6B4A33', fabric:'#4E6E8E', leather:'#7A4A2E', carPaint:'#B8322A', mulch:'#5C3D2A', foliage:'#4F7F3A', grass:'#6E9A4F', water:'#3E9BD0'};
function hexNum(h){ var c = hexRgb(h); return (c[0] << 16) | (c[1] << 8) | c[2]; }
A.tint = function(n){ var r = Math.min(255, Math.round((n >> 16 & 255)/.886)), g = Math.min(255, Math.round((n >> 8 & 255)/.886)), b = Math.min(255, Math.round((n & 255)/.886)); return (r << 16) | (g << 8) | b; };
// returns [material key, colour number, texture size]
A.kmat = function(id, color){
  var k = KM[id];
  if(k){ if(k.length < 3){ if(color && /^brick/.test(id)) return ['kbrickWhite', hexNum(color), 1]; return [k[0], 0xffffff, k[1]]; } if(k[0] === 'glass') return ['glass', 0, 0]; return [k[0], A.tint(hexNum(color || k[2])), k[1]]; }
  return ['bplain', hexNum(color || KCOL[id] || '#D8D4CC'), 0];
};

// =====================================================================================================
// Geometry helpers for this game
// =====================================================================================================
// flat faces collected as strips and joined end to end, so a long wall is two triangles instead of one box per metre
function Faces(){ this.v = {}; this.h = {}; }
A.Faces = Faces;
// upright face on the plane (axis 'x': x = c, axis 'z': z = c), looking toward s (+1 / -1), from a to b along the other axis
Faces.prototype.wall = function(m, axis, c, s, a, b, y0, y1){
  if(b - a < 1e-4 || y1 - y0 < 1e-4) return; var k = [m[0], m[1], m[2] || 0, axis, Math.round(c*1000), s, Math.round(y0*1000), Math.round(y1*1000)].join('|'); (this.v[k] || (this.v[k] = [])).push([a, b]);
};
// level face looking up (s = 1) or down (s = -1) at height y
Faces.prototype.flat = function(m, y, s, x0, z0, x1, z1){
  if(x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; var k = [m[0], m[1], m[2] || 0, Math.round(y*1000), s, Math.round(z0*1000), Math.round(z1*1000)].join('|'); (this.h[k] || (this.h[k] = [])).push([x0, x1]);
};
function mergeRuns(L){ L.sort(function(p, q){ return p[0] - q[0]; }); var out = [], cur = null; L.forEach(function(r){ if(cur && r[0] <= cur[1] + 1e-4) cur[1] = Math.max(cur[1], r[1]); else { cur = [r[0], r[1]]; out.push(cur); } }); return out; }
Faces.prototype.emit = function(b){
  var k, p, n = 0;
  for(k in this.v){ p = k.split('|'); var mat = p[0], col = +p[1], uvw = +p[2], ax = p[3], c = +p[4]/1000, s = +p[5], y0 = +p[6]/1000, y1 = +p[7]/1000;
    mergeRuns(this.v[k]).forEach(function(r){ n++; if(ax === 'z'){ if(s > 0) b.vquad(mat, col, r[0], c, r[1], c, y0, y1, uvw); else b.vquad(mat, col, r[1], c, r[0], c, y0, y1, uvw); } else { if(s > 0) b.vquad(mat, col, c, r[1], c, r[0], y0, y1, uvw); else b.vquad(mat, col, c, r[0], c, r[1], y0, y1, uvw); } }); }
  for(k in this.h){ p = k.split('|'); var mat2 = p[0], col2 = +p[1], uvw2 = +p[2], y = +p[3]/1000, s2 = +p[4], z0 = +p[5]/1000, z1 = +p[6]/1000;
    mergeRuns(this.h[k]).forEach(function(r){ n++; if(s2 > 0) b.quad(mat2, col2, r[0], z0, r[1], z1, y, uvw2); else A.poly(b, mat2, col2, [[r[0], y, z0], [r[1], y, z0], [r[1], y, z1], [r[0], y, z1]], uvw2); }); }
  this.v = {}; this.h = {}; return n;
};
// a flat polygon from 3D points (a fan), facing by winding (counter-clockwise seen from the front)
A.poly = function(b, mat, col, pts, uvw){
  var v = [], i; for(i = 1; i < pts.length - 1; i++) v.push(pts[0][0], pts[0][1], pts[0][2], pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); b.push(g, mat, col, uvw);
};
// triangles (arrays of three [x,y,z]) turned so that they face away from (or toward) a point
function orient(tris, cx, cy, cz, inward){
  var v = [];
  tris.forEach(function(t){ var a = t[0], b = t[1], c = t[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
    var d = nx*((a[0] + b[0] + c[0])/3 - cx) + ny*((a[1] + b[1] + c[1])/3 - cy) + nz*((a[2] + b[2] + c[2])/3 - cz); if((d < 0) !== !!inward){ var q = b; b = c; c = q; }
    v.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); });
  return v;
}
function pushTris(b, mat, col, v, uvw, ang, y){ if(!v.length) return; var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); if(ang) g.rotateY(ang); if(y) g.translate(0, y, 0); g.computeVertexNormals(); b.push(g, mat, col, uvw); }
function quadT(a, b, c, d){ return [[a, b, c], [a, c, d]]; }

// One roof rectangle (Keystone's roofGeo, opened up so the gable ends can be real walls and the eaves have an underside).
// rect in plan coordinates; rise = height per metre of run; rf = where the ridge sits across the short side (0.5 = middle).
function roofRect(b, rc, o, ang, y){
  var x0 = rc.x0, z0 = rc.y0, lx = rc.x1 - rc.x0, lz = rc.y1 - rc.y0, alongX = o.along ? o.along === 'x' : lx >= lz, Al = alongX ? lx : lz, B = alongX ? lz : lx, rf = o.rf == null ? .5 : o.rf, th = o.th, rise = o.slope;
  if(o.maxRise && rise*B/2 > o.maxRise) rise = o.maxRise/(B/2);
  var h = rise*B/2, ins = o.shape === 'hip' ? B/2 : 0;
  function Pp(a, c, yy){ return alongX ? [x0 + a, yy, z0 + c] : [x0 + c, yy, z0 + a]; }
  var c1 = Pp(0, 0, th), c2 = Pp(Al, 0, th), c3 = Pp(Al, B, th), c4 = Pp(0, B, th), r1 = Pp(ins, B*rf, h + th), r2 = Pp(Al - ins, B*rf, h + th), b1 = Pp(0, 0, 0), b2 = Pp(Al, 0, 0), b3 = Pp(Al, B, 0), b4 = Pp(0, B, 0);
  var ctr = Pp(Al/2, B/2, (h + th)*.3), roof = [], trim = [], wall = [];
  roof = roof.concat(quadT(c1, c2, r2, r1), quadT(c3, c4, r1, r2));
  trim = trim.concat(quadT(b1, b2, c2, c1), quadT(b3, b4, c4, c3));
  if(ins){ roof.push([c4, c1, r1], [c2, c3, r2]); trim = trim.concat(quadT(b2, b3, c3, c2), quadT(b4, b1, c1, c4), quadT(b1, b2, b3, b4)); }
  else {
    var q1 = Pp(0, B*rf, h), q2 = Pp(Al, B*rf, h), under = quadT(b1, b2, q2, q1).concat(quadT(b3, b4, q1, q2));
    trim = trim.concat(quadT(b1, q1, r1, c1), quadT(q1, b4, c4, r1), quadT(b2, q2, r2, c2), quadT(q2, b3, c3, r2));
    pushTris(b, 'plain', o.trim, orient(under, ctr[0], 1e4, ctr[2], false), 0, ang, y);
    var ov = o.ovn || 0;
    // The underside climbs from the edge of the overhang, so over the wall it is already a little above the wall top.
    // Carry the wall (or a trim board) up to meet it along both eaves; without this the roof looks like it floats.
    if(ov > .01 && B > ov*2 + .2 && Al > ov*2 + .05){
      var hE = function(a){ return a <= B*rf ? h*a/(B*rf) : h*(B - a)/(B*(1 - rf)); }, wm = o.wall || ['plain', o.trim, 0];
      [ov, B - ov].forEach(function(cc, i){ var hh = hE(cc); if(hh < .01) return; var sk = quadT(Pp(ov, cc, 0), Pp(Al - ov, cc, 0), Pp(Al - ov, cc, hh), Pp(ov, cc, hh)), away = Pp(Al/2, i ? -1e4 : 1e4, 0); pushTris(b, wm[0], wm[1], orient(sk, away[0], away[1], away[2], false), wm[2], ang, y); });
    }
    if(o.wall && B > ov*2 + .2){
      var hu = function(a){ return a <= B*rf ? h*a/(B*rf) : h*(B - a)/(B*(1 - rf)); };
      [ov, Al - ov].forEach(function(a, i){ var pts = [Pp(a, ov, 0), Pp(a, B - ov, 0), Pp(a, B - ov, hu(B - ov)), Pp(a, B*rf, h), Pp(a, ov, hu(ov))], tr = [[pts[0], pts[1], pts[2]], [pts[0], pts[2], pts[3]], [pts[0], pts[3], pts[4]]], away = Pp(i ? -1e4 : 1e4, B/2, 0); pushTris(b, o.wall[0], o.wall[1], orient(tr, away[0], away[1], away[2], false), o.wall[2], ang, y); });
    }
  }
  pushTris(b, o.mat, o.col, orient(roof, ctr[0], ctr[1], ctr[2], false), o.uvw, ang, y);
  pushTris(b, 'plain', o.trim, orient(trim, ctr[0], ctr[1], ctr[2], false), 0, ang, y);
  return h + th;
}
// A roof on a plain box of walls (x0..x1, z0..z1), for the town's stock buildings. o: {shape, slope, ov, along:'x'|'z', mat, col, uvw, wall:[mat,col,uvw], th, trim}
A.roofBox = function(b, x0, z0, x1, z1, y, o){
  var ov = o.ov === undefined ? .5 : o.ov; return y + roofRect(b, {x0:x0 - ov, y0:z0 - ov, x1:x1 + ov, y1:z1 + ov}, {shape:o.shape || 'gable', slope:o.slope || .6, th:o.th || .16, mat:o.mat, col:o.col, uvw:o.uvw, trim:o.trim === undefined ? 0xf4f4f4 : o.trim, wall:o.wall, ovn:ov, along:o.along, rf:o.rf}, 0, y);
};
// A roof over any outline. o: {pts:[[x,z]..], y, shape:'gable'|'hip'|'flat'|'saltbox', slope, ov (one number or one per edge), ovn, th, mat, col, uvw, trim, wall:[mat,col,uvw], maxRise, parapet}
// Returns the height of the highest point.
A.roof = function(b, o){
  var shape = o.shape === 'saltbox' ? 'gable' : o.shape, pr = roofParts({pts:o.pts, overhang:o.ov, shape:shape}), out = pr.outline, top = 0;
  if(out.length < 3) return o.y;
  var oo = {shape:shape, slope:o.slope, th:o.th || .12, mat:o.mat, col:o.col, uvw:o.uvw, trim:o.trim === undefined ? 0xf4f4f4 : o.trim, wall:o.wall, maxRise:o.maxRise, rf:o.shape === 'saltbox' ? .3 : o.rf, ovn:o.ovn === undefined ? (Array.isArray(o.ov) ? 0 : o.ov || 0) : o.ovn};
  if(shape === 'flat'){
    var th = oo.th, idx = T.ShapeUtils.triangulateShape(out.map(function(p){ return new T.Vector2(p[0], p[1]); }), []), tr = [], sides = [], cx = 0, cz = 0;
    out.forEach(function(p){ cx += p[0]/out.length; cz += p[1]/out.length; });
    idx.forEach(function(t){ tr.push([[out[t[0]][0], th, out[t[0]][1]], [out[t[1]][0], th, out[t[1]][1]], [out[t[2]][0], th, out[t[2]][1]]]); });
    pushTris(b, o.mat, o.col, orient(tr, cx, -1e4, cz, false), o.uvw, 0, o.y);
    // the underside too: without it the overhang is see-through from the ground and the slab looks like it floats
    pushTris(b, 'plain', oo.trim, orient(tr.map(function(t){ return t.map(function(v){ return [v[0], 0, v[2]]; }); }), cx, 1e4, cz, false), 0, 0, o.y);
    var sg = sArea(out) > 0 ? 1 : -1;
    out.forEach(function(p, i){ var q = out[(i + 1) % out.length], t2 = quadT([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], th, q[1]], [p[0], th, p[1]]), nx = sg*(q[1] - p[1]), nz = -sg*(q[0] - p[0]), mx = (p[0] + q[0])/2, mz = (p[1] + q[1])/2; sides.push.apply(sides, orient(t2, mx - nx, th/2, mz - nz, false)); });
    pushTris(b, 'plain', oo.trim, sides, 0, 0, o.y);
    if(o.parapet){ var ph = o.parapet, w = o.wall || ['plain', oo.trim, 0], inn = offsetPoly(out, -.11);
      inn.forEach(function(p, i){ var q = inn[(i + 1) % inn.length], L = dist(p[0], p[1], q[0], q[1]), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); if(L < .05) return;
        b.box(w[0], w[1], (p[0] + q[0])/2, o.y + ph/2, (p[1] + q[1])/2, L + .22, ph, .22, w[2], a); b.box('plain', oo.trim, (p[0] + q[0])/2, o.y + ph + .04, (p[1] + q[1])/2, L + .3, .08, .3, 0, a); });
      return o.y + ph + .08; }
    return o.y + th;
  }
  if(pr.rects) pr.rects.forEach(function(rc){ top = Math.max(top, roofRect(b, rc, oo, -pr.ang, o.y)); });
  else { // envelope roof (Keystone's envRoofGeo)
    var faces = envFaces(out), th2 = oo.th, tris = [], low = [], cx2 = 0, cz2 = 0; out.forEach(function(p){ cx2 += p[0]/out.length; cz2 += p[1]/out.length; });
    faces.forEach(function(f){ var id2 = T.ShapeUtils.triangulateShape(f.pts.map(function(p){ return new T.Vector2(p[0], p[1]); }), []); function H(p){ var hh = Math.max(0, f.l.nx*p[0] + f.l.ny*p[1] + f.l.c)*oo.slope; if(oo.maxRise) hh = Math.min(hh, oo.maxRise); top = Math.max(top, hh + th2); return hh + th2; }
      id2.forEach(function(t){ tris.push([[f.pts[t[0]][0], H(f.pts[t[0]]), f.pts[t[0]][1]], [f.pts[t[1]][0], H(f.pts[t[1]]), f.pts[t[1]][1]], [f.pts[t[2]][0], H(f.pts[t[2]]), f.pts[t[2]][1]]]); }); });
    pushTris(b, o.mat, o.col, orient(tris, cx2, -1e4, cz2, false), o.uvw, 0, o.y);
    T.ShapeUtils.triangulateShape(out.map(function(p){ return new T.Vector2(p[0], p[1]); }), []).forEach(function(t){ low.push([[out[t[0]][0], 0, out[t[0]][1]], [out[t[1]][0], 0, out[t[1]][1]], [out[t[2]][0], 0, out[t[2]][1]]]); });
    var lv = orient(low, cx2, 1e4, cz2, false), sg2 = sArea(out) > 0 ? 1 : -1;
    out.forEach(function(p, i){ var q = out[(i + 1) % out.length], t2 = quadT([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], th2, q[1]], [p[0], th2, p[1]]), nx = sg2*(q[1] - p[1]), nz = -sg2*(q[0] - p[0]); lv.push.apply(lv, orient(t2, (p[0] + q[0])/2 - nx, th2/2, (p[1] + q[1])/2 - nz, false)); });
    pushTris(b, 'plain', oo.trim, lv, 0, 0, o.y);
  }
  return o.y + top;
};

// outlines of a set of grid cells ({'x,y':1}): one polygon per connected patch (holes are left out)
A.cellOutlines = function(cells){
  var seen = {}, out = [], k;
  for(k in cells){ if(seen[k]) continue; var comp = {}, st = [k]; seen[k] = 1;
    while(st.length){ var c = st.pop(); comp[c] = 1; var q = c.split(','), x = +q[0], y = +q[1]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var n = (x + d[0]) + ',' + (y + d[1]); if(cells[n] && !seen[n]){ seen[n] = 1; st.push(n); } }); }
    var nxt = {}, c2, add = function(x0, y0, x1, y1){ (nxt[x0 + ',' + y0] || (nxt[x0 + ',' + y0] = [])).push(x1 + ',' + y1); };
    for(c2 in comp){ var p = c2.split(','), cx = +p[0], cy = +p[1];
      if(!comp[cx + ',' + (cy - 1)]) add(cx, cy, cx + 1, cy); if(!comp[(cx + 1) + ',' + cy]) add(cx + 1, cy, cx + 1, cy + 1);
      if(!comp[cx + ',' + (cy + 1)]) add(cx + 1, cy + 1, cx, cy + 1); if(!comp[(cx - 1) + ',' + cy]) add(cx, cy + 1, cx, cy); }
    var best = null, bestA = 0, s;
    for(s in nxt){ while(nxt[s].length){ var loop = [], cur = s, g = 0; while(nxt[cur] && nxt[cur].length && g++ < 5000){ var pp = cur.split(','); loop.push([+pp[0], +pp[1]]); cur = nxt[cur].pop(); if(cur === s) break; }
      var ar = Math.abs(sArea(loop)); if(loop.length >= 4 && ar > bestA){ bestA = ar; best = loop; } } }
    if(best) out.push({pts:cleanPoly(best), raw:best, cells:comp});
  }
  return out;
};

// =====================================================================================================
// Erica's house from her grid plan: thick walls with clean corners, cut openings, a roof that follows the outline
// =====================================================================================================
var TRIM = ['plain', 0xf6f6f2, 0], FND = ['kblock', 0xffffff, 1.6], TOPM = ['plain', 0x8d949c, 0];
A.PITCH = [.38, .62, .9];   // rise per metre of run: low, medium, steep
// g0 / g1 / gr: geometry batches for the ground floor, upstairs and the roof (already moved to the house's spot).
// opt.shell: outside only, for copies of the house standing in a town (all three batches may be the same one).
A.house = function(plan, g0, g1, gr, opt){
  opt = opt || {}; var P = E.plan, LH = P.LH0, hw = opt.cx === undefined ? plan.w/2 : opt.cx, hh = opt.cy === undefined ? plan.h/2 : opt.cy, t = .1, H = 2.7, GH = 2.25, shell = !!opt.shell, X = plan.x || {};
  var well = P.stairCells(plan), has2 = Object.keys(plan.lv[1].f).length > 0, ext = P.EXT[plan.ext] || P.EXT[0], extM = [ext.mat, ext.col, ext.uvw || 2], res = {doors:[]};
  function fl(l, x, y){ return !!plan.lv[l].f[x + ',' + y] || (l === 1 && has2 && !!well[x + ',' + y]); }
  // A stair well with no upstairs room over it becomes a little stair tower: walls on every open side, roofed with the upstairs.
  var towerLv = plan.lv[1];
  if(has2){ var te = null; for(var wk in well){ if(plan.lv[1].f[wk]) continue; var wq = wk.split(','), wx = +wq[0], wy = +wq[1];
    [[wx, wy - 1, wx + ',' + wy + ',h'], [wx, wy + 1, wx + ',' + (wy + 1) + ',h'], [wx - 1, wy, wx + ',' + wy + ',v'], [wx + 1, wy, (wx + 1) + ',' + wy + ',v']].forEach(function(n){
      if(fl(1, n[0], n[1]) || plan.lv[1].e[n[2]]) return; if(!te){ te = {}; for(var ek in plan.lv[1].e) te[ek] = plan.lv[1].e[ek]; } te[n[2]] = 1; }); }
    if(te) towerLv = {f:plan.lv[1].f, e:te, it:plan.lv[1].it}; }
  for(var l = 0; l < 2; l++) (function(l){
    var L = l ? towerLv : plan.lv[l], b = l ? g1 : g0, F = new Faces(), Y = l*LH, ic = (P.INT[plan.int[l]] || P.INT[0]).col, wp = P.WALLP[(plan.wp || [])[l] | 0] || P.WALLP[0], intM = [wp.mat || 'wall', ic, wp.mat ? wp.uvw : 0], k, pr, x, y, verts = {};
    function he(x, y){ return L.e[x + ',' + y + ',h'] | 0; } function ve(x, y){ return L.e[x + ',' + y + ',v'] | 0; }
    // an upright face that borders one cell: inside paint or outside cladding (with the foundation course at the ground)
    function vf(cx, cy, axis, c, s, a, bb, y0, y1){
      var inside = fl(l, cx, cy); if(shell && inside) return; if(has2 && l === 0 && y1 === H && (shell || !inside)) y1 = LH;   // outside, the cladding runs unbroken up to the next storey (no slit between the floors)
      if(axis === 'x') F.wall(inside ? intM : extM, 'x', c - hw, s, a - hh, bb - hh, y0, y1); else F.wall(inside ? intM : extM, 'z', c - hh, s, a - hw, bb - hw, y0, y1);
      if(!inside && l === 0 && y0 === 0){ if(axis === 'x') F.wall(FND, 'x', c - hw + s*.025, s, a - hh - .025, bb - hh + .025, 0, .3); else F.wall(FND, 'z', c - hh + s*.025, s, a - hw - .025, bb - hw + .025, 0, .3); }
    }
    function trimV(axis, c, s, a, bb, y0, y1){ if(axis === 'x') F.wall(TRIM, 'x', c - hw, s, a - hh, bb - hh, y0, y1); else F.wall(TRIM, 'z', c - hh, s, a - hw, bb - hw, y0, y1); }
    function flat(m, yy, s, x0, y0, x1, y1){ F.flat(m, yy, s, x0 - hw, y0 - hh, x1 - hw, y1 - hh); }
    function gmid(x, y){ var a = he(x - 1, y), c = he(x, y), n = ve(x, y - 1), s2 = ve(x, y); return (a === 4 && c === 4 && !n && !s2) || (n === 4 && s2 === 4 && !a && !c); }
    for(k in L.e){ pr = k.split(','); x = +pr[0]; y = +pr[1]; if(!L.e[k]) continue; verts[x + ',' + y] = 1; verts[(pr[2] === 'h' ? x + 1 : x) + ',' + (pr[2] === 'h' ? y : y + 1)] = 1; }
    // corner posts
    for(k in verts){ pr = k.split(','); x = +pr[0]; y = +pr[1]; var y0p = gmid(x, y) ? Y + GH : Y, y1p = Y + H;
      if(!he(x, y)){ vf(x, y - 1, 'x', x + t, 1, y - t, y, y0p, y1p); vf(x, y, 'x', x + t, 1, y, y + t, y0p, y1p); }
      if(!he(x - 1, y)){ vf(x - 1, y - 1, 'x', x - t, -1, y - t, y, y0p, y1p); vf(x - 1, y, 'x', x - t, -1, y, y + t, y0p, y1p); }
      if(!ve(x, y)){ vf(x - 1, y, 'z', y + t, 1, x - t, x, y0p, y1p); vf(x, y, 'z', y + t, 1, x, x + t, y0p, y1p); }
      if(!ve(x, y - 1)){ vf(x - 1, y - 1, 'z', y - t, -1, x - t, x, y0p, y1p); vf(x, y - 1, 'z', y - t, -1, x, x + t, y0p, y1p); }
      if(!shell) flat(TOPM, y1p, 1, x - t, y - t, x + t, y + t);
    }
    // the walls between the posts, with their openings
    for(k in L.e){
      pr = k.split(','); x = +pr[0]; y = +pr[1]; var hz = pr[2] === 'h', ty = L.e[k]; if(!ty) continue;
      var a0 = (hz ? x : y) + t, a1 = (hz ? x : y) + 1 - t, cA = hz ? [x, y - 1] : [x - 1, y], cB = [x, y], inA = fl(l, cA[0], cA[1]), inB = fl(l, cB[0], cB[1]), c = hz ? y : x, ax = hz ? 'z' : 'x', jx = hz ? 'x' : 'z', mid = (a0 + a1)/2;
      if(ty === 4){ if(gmid(hz ? x : x, hz ? y : y)) a0 -= t; if(gmid(hz ? x + 1 : x, hz ? y : y + 1)) a1 += t; }
      var side = function(y0, y1){ vf(cA[0], cA[1], ax, c - t, -1, a0, a1, Y + y0, Y + y1); vf(cB[0], cB[1], ax, c + t, 1, a0, a1, Y + y0, Y + y1); };
      var across = function(m, yy, s){ if(hz) flat(m, Y + yy, s, a0, c - t, a1, c + t); else flat(m, Y + yy, s, c - t, a0, c + t, a1); };
      var jambs = function(y0, y1){ trimV(jx, a0, 1, c - t, c + t, Y + y0, Y + y1); trimV(jx, a1, -1, c - t, c + t, Y + y0, Y + y1); };
      // a box given along / across / up sizes on this wall
      var bx = function(m, col, al, off, yy, sal, sy, sac){ if(hz) b.box(m, col, al - hw, Y + yy, c + off - hh, sal, sy, sac); else b.box(m, col, c + off - hw, Y + yy, al - hh, sac, sy, sal); };
      if(!shell) across(TOPM, H, 1);
      if(ty === 1) side(0, H);
      else if(ty === 3){
        side(0, .9); side(2.1, H); across(TRIM, .9, 1); across(TRIM, 2.1, -1); jambs(.9, 2.1);
        if(shell) bx('bplain', 0x3f5f80, mid, 0, 1.5, .8, 1.2, .04); else bx('glass', 0, mid, 0, 1.5, .8, 1.2, .03);
        bx('plain', 0xffffff, mid, 0, 1.5, .8, .05, .08); bx('plain', 0xffffff, mid, 0, 1.5, .05, 1.2, .08);
        [[inA, -1], [inB, 1]].forEach(function(q){ if(q[0]) return; var o = q[1]*(t + .03);
          bx('plain', 0xffffff, mid, o, .88, .98, .06, .1); bx('plain', 0xffffff, mid, q[1]*(t + .015), 2.16, .98, .12, .04);
          if(X.shutters){ var sc = ext.shut || 0x34506a; bx('plain', sc, a0 - .1, q[1]*(t + .02), 1.5, .19, 1.24, .04); bx('plain', sc, a1 + .1, q[1]*(t + .02), 1.5, .19, 1.24, .04); } });
      }
      else if(ty === 2){
        side(2.1, H); across(TRIM, 2.1, -1); jambs(0, 2.1); across(['plain', 0xb9b2a4, 0], .022, 1);
        if(inA !== inB){ res.doors.push({x:x, y:y, hz:hz, out:inB ? -1 : 1, l:l}); var o2 = inB ? -1 : 1; bx('plain', 0xffffff, mid, o2*(t + .015), 2.17, 1, .14, .04);
          if(shell) bx('plain', 0xba0c2f, mid, 0, 1.05, .8, 2.1, .06); }
      }
      else if(ty === 4){
        side(GH, H); across(TRIM, GH, -1); if(!opt.dyn){ bx('plain', 0xf0f0ee, mid, 0, GH/2, a1 - a0, GH, .06);
        for(var gi = 1; gi < 4; gi++) bx('plain', 0xc9cdd0, mid, 0, GH*gi/4, a1 - a0, .035, .09); }
        if(!gmid(hz ? x : x, hz ? y : y)) trimV(jx, a0, 1, c - t, c + t, Y, Y + GH); if(!gmid(hz ? x + 1 : x, hz ? y : y + 1)) trimV(jx, a1, -1, c - t, c + t, Y, Y + GH);
      }
    }
    F.emit(b);
  })(l);
  // ---- roofs ----
  var rc = P.ROOFC[plan.roofCol] || P.ROOFC[0], roofM = [rc.mat, rc.col, rc.uvw || 2], cols = {}, key, tl = has2 ? 1 : 0, topC = {}, wingC = {}, style = P.ROOFS[plan.roof] || 'gable', slope = A.PITCH[plan.pitch === undefined ? 1 : plan.pitch] || A.PITCH[1];
  for(key in plan.lv[0].f) cols[key] = 0; for(key in plan.lv[1].f) cols[key] = 1;
  // The stair tower (a well outside the upstairs rooms) is roofed with the upstairs.
  // A gable over the tower's odd outline leaves loose rake boards where the two ridges cross, so a house with a tower gets a hip roof upstairs.
  if(has2) for(key in well){ if(!plan.lv[1].f[key] && (style === 'gable' || style === 'saltbox')) style = 'hip'; cols[key] = 1; }
  var RF = new Faces(), ry = tl*LH + H, top = ry, minx = 99, miny = 99, maxx = -1, maxy = -1;
  for(key in cols){ var q = key.split(','), cx = +q[0], cy = +q[1]; if(cols[key] === tl){ topC[key] = 1; minx = Math.min(minx, cx); maxx = Math.max(maxx, cx); miny = Math.min(miny, cy); maxy = Math.max(maxy, cy); } else wingC[key] = 1;
    if(!shell) RF.flat(['wall', 0xf4f4f4, 0], cols[key]*LH + H, -1, cx - hw, cy - hh, cx + 1 - hw, cy + 1 - hh); }
  RF.emit(gr);
  function shift(p){ return p.map(function(v){ return [v[0] - hw, v[1] - hh]; }); }
  var ov = style === 'flat' ? .2 : .45, mainRect = null;
  A.cellOutlines(topC).forEach(function(o){
    top = Math.max(top, A.roof(gr, {pts:shift(o.pts), y:ry, shape:style, slope:slope, ov:ov, th:style === 'flat' ? .24 : .12, mat:roofM[0], col:roofM[1], uvw:roofM[2], wall:extM}));
    if(X.chimney && style !== 'flat'){ var pr = roofParts({pts:shift(o.pts), overhang:ov, shape:'gable'}); if(pr.rects) pr.rects.forEach(function(r){ var ar = (r.x1 - r.x0)*(r.y1 - r.y0); if(!mainRect || ar > mainRect.ar) mainRect = {r:r, ar:ar, ang:pr.ang}; }); }
  });
  if(mainRect){ var r = mainRect.r, lx = r.x1 - r.x0, lz = r.y1 - r.y0, alongX = lx >= lz, Bs = Math.min(lx, lz), hr = slope*Bs/2, rf = style === 'saltbox' ? .3 : .5, al = (alongX ? lx : lz)*.28, ac = Bs*rf + .55;
    var px = alongX ? r.x0 + al : r.x0 + ac, pz = alongX ? r.y0 + ac : r.y0 + al, ca = Math.cos(mainRect.ang), sa = Math.sin(mainRect.ang), wx = px*ca - pz*sa, wz = px*sa + pz*ca, ch = hr + .75;
    gr.box('kbrick', 0xffffff, wx, ry + ch/2, wz, .62, ch, .62, 1); gr.box('plain', 0x8a8580, wx, ry + ch + .04, wz, .74, .08, .74); gr.box('plain', 0x3a3632, wx, ry + ch + .12, wz, .4, .1, .4); top = Math.max(top, ry + ch + .15); }
  // lower roofs over the parts that are only one storey high
  A.cellOutlines(wingC).forEach(function(o){
    var raw = o.raw, flags = raw.map(function(p, i){ var n = raw[(i + 1) % raw.length], dx = n[0] - p[0], dy = n[1] - p[1], oc = dx > 0 ? [p[0], p[1] - 1] : dx < 0 ? [n[0], p[1]] : dy > 0 ? [p[0], p[1]] : [p[0] - 1, n[1]]; return topC[oc[0] + ',' + oc[1]] ? 0 : (style === 'flat' ? .2 : .4); });
    var cp = cleanPoly(raw, flags);
    A.roof(gr, {pts:shift(cp.p), y:H, shape:style === 'flat' ? 'flat' : 'hip', slope:slope, ov:cp.t, ovn:0, th:style === 'flat' ? .2 : .1, mat:roofM[0], col:roofM[1], uvw:roofM[2], maxRise:1});
  });
  // ---- porch at the front door ----
  var doors = res.doors.filter(function(d){ return d.l === 0; }), fd = null;
  doors.forEach(function(d){ if(!fd || (d.hz && d.out > 0 && !(fd.hz && fd.out > 0 && fd.y >= d.y))) fd = d; });
  res.front = fd;
  if(X.porch && fd){
    var L0 = plan.lv[0], n0 = fd.hz ? fd.x : fd.y, lo = n0, hi = n0, okc = function(n){ var inC = fd.hz ? [n, fd.out > 0 ? fd.y - 1 : fd.y] : [fd.out > 0 ? fd.x - 1 : fd.x, n], outC = fd.hz ? [n, fd.out > 0 ? fd.y : fd.y - 1] : [fd.out > 0 ? fd.x : fd.x - 1, n]; return fl(0, inC[0], inC[1]) && !fl(0, outC[0], outC[1]) && !!L0.e[fd.hz ? n + ',' + fd.y + ',h' : fd.x + ',' + n + ',v']; };
    if(okc(lo - 1)) lo--; if(okc(hi + 1)) hi++; if(hi - lo < 2){ if(okc(lo - 1)) lo--; else if(okc(hi + 1)) hi++; }
    var c0 = fd.hz ? fd.y : fd.x, dep = 1.5, s = fd.out, u0 = lo - .05, u1 = hi + 1.05, w0 = s > 0 ? c0 + .1 : c0 - .1 - dep, w1 = s > 0 ? c0 + .1 + dep : c0 - .1;
    var R = function(ua, wa, ub, wb){ return fd.hz ? [ua - hw, wa - hh, ub - hw, wb - hh] : [wa - hw, ua - hh, wb - hw, ub - hh]; }, dk = R(u0, w0, u1, w1), pm = A.kmat('woodLight');
    g0.box(pm[0], pm[1], (dk[0] + dk[2])/2, .075, (dk[1] + dk[3])/2, dk[2] - dk[0], .15, dk[3] - dk[1], pm[2]);
    var st = R((u0 + u1)/2 - .7, s > 0 ? w1 : w0 - .35, (u0 + u1)/2 + .7, s > 0 ? w1 + .35 : w0); g0.box('plain', 0xb9b2a4, (st[0] + st[2])/2, .04, (st[1] + st[3])/2, st[2] - st[0], .08, st[3] - st[1]);
    var posts = [], wo = s > 0 ? w1 - .12 : w0 + .12; [u0 + .12, u1 - .12].concat(hi - lo >= 3 ? [(u0 + u1)/2 - .75, (u0 + u1)/2 + .75] : []).forEach(function(u){ var pp = fd.hz ? [u - hw, wo - hh] : [wo - hw, u - hh]; posts.push(pp); g0.box('plain', 0xf6f6f2, pp[0], 1.22, pp[1], .13, 2.14, .13); g0.box('plain', 0xf6f6f2, pp[0], .2, pp[1], .2, .1, .2); });
    var rr = R(u0 - .2, s > 0 ? w0 - .1 : w0 - .25, u1 + .2, s > 0 ? w1 + .25 : w1 + .1);
    A.roof(g0, {pts:[[rr[0], rr[1]], [rr[2], rr[1]], [rr[2], rr[3]], [rr[0], rr[3]]], y:2.3, shape:'hip', slope:.3, ov:0, th:.1, mat:roofM[0], col:roofM[1], uvw:roofM[2], maxRise:.42});
    res.porch = {x0:Math.min(dk[0], dk[2]), z0:Math.min(dk[1], dk[3]), x1:Math.max(dk[0], dk[2]), z1:Math.max(dk[1], dk[3]), posts:posts, h:.15,
      step:{x0:Math.min(st[0], st[2]), z0:Math.min(st[1], st[3]), x1:Math.max(st[0], st[2]), z1:Math.max(st[1], st[3]), h:.08}, roof:{x0:Math.min(rr[0], rr[2]), z0:Math.min(rr[1], rr[3]), x1:Math.max(rr[0], rr[2]), z1:Math.max(rr[1], rr[3]), y:2.3}};
  }
  res.roofTop = top; res.empty = maxx < 0; res.box = [minx, miny, maxx + 1, maxy + 1]; res.tl = tl;
  return res;
};
})();
