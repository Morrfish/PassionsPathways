// Erica: Hometown Hero - opening projects from Mr. Morris' Keystone BIM Lab, and the blueprint shelf for town buildings.
// A Keystone project (.keystone.json) can become Erica's own house (fitted to her grid plan, so the family can live in it)
// or a blueprint: a building that is placed on a lot in any town.
(function(){
'use strict';
var E = window.E, G = E.gfx, T = THREE, A = E.arch, K = A.geo, P = E.plan, TW = E.towns, $ = E.$, FT = A.FT;
function r3(v){ return Math.round(v*1000)/1000; }
function plural(n, one, many){ return n + ' ' + (n === 1 ? one : (many || one + 's')); }
function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
// Keystone's type tables (only what is needed to read a project)
var WALLMAT = {gen6:'paint', ext12:'brick', extStucco:'stucco', extSiding:'siding', extStone:'stone', int4:'paint', conc8:'concrete', cmu8:'cmu', glass:'glass'};
var DOORS = {s36:{mat:'wood'}, s30:{mat:'wood'}, d72:{mat:'wood'}, fr60:{mat:'vinyl', glass:1}, sg72:{mat:'blackMetal', glass:1}, g16:{mat:'vinyl', garage:1}, op36:{open:1}, op72:{open:1}, hall4:{open:1, full:1}, hall8:{open:1, full:1}};
var WINS = {dh32:'h', sl48:'v'};
var FLOORMAT = {slab6:'concrete', wood12:'wood', tile6:'tileFloor', carpet12:'carpet', lawn:'grass', patio:'pavers', deck:'woodLight', patioConc:'concrete', patioBrick:'brick', asphalt:'asphalt'};
var ROOFMAT = {asph:'shingle', metal:'seam', clay:'clay', memb:'concrete'};
var COLMAT = {c12:'concrete', s10:'metal', t8:'wood', porch:'vinyl'}, BEAMMAT = {w12:'metal', glu:'wood', cb:'concrete'};
function matId(e){ if(e.mat) return e.mat; switch(e.kind){ case 'wall': return WALLMAT[e.type] || 'paint'; case 'floor': return FLOORMAT[e.type] || 'concrete'; case 'roof': return ROOFMAT[e.type] || 'shingle'; case 'column': return COLMAT[e.type] || 'concrete'; case 'beam': return BEAMMAT[e.type] || 'metal'; case 'door': return (DOORS[e.type] || {}).mat || 'wood'; case 'window': return 'vinyl'; case 'stair': return 'concrete'; } return 'paint'; }
function kmat(e){ var id = matId(e); if(String(id).indexOf('custom:') === 0) return ['bplain', 0xd8d4cc, 0]; return A.kmat(id, e.color); }

A.ksKind = function(o){
  if(!o || typeof o !== 'object') return null;
  if(o.app === 'keystone-bim' && Array.isArray(o.levels) && Array.isArray(o.elements) && o.levels.length) return 'bim';
  if((o.app === 'keystone-towns' && Array.isArray(o.list)) || (o.app === 'keystone-town' && Array.isArray(o.models))) return 'town';
  return null;
};
function sortedLevels(o){ return o.levels.slice().sort(function(a, b){ return a.elev - b.elev; }); }
function groundIndex(lv){ for(var i = 0; i < lv.length; i++) if(lv[i].elev >= -.01) return i; return lv.length - 1; }
function defHeight(lv, i){ return lv[i + 1] ? Math.max(1, lv[i + 1].elev - lv[i].elev) : 10; }
// what is in a project, for the question "house or town building?"
A.ksSummary = function(o){
  var c = {}; o.elements.forEach(function(e){ c[e.kind] = (c[e.kind] || 0) + 1; });
  var parts = [plural(o.levels.length, 'level')]; if(c.wall) parts.push(plural(c.wall, 'wall')); if((c.door || 0) + (c.window || 0)) parts.push(plural((c.door || 0) + (c.window || 0), 'door and window', 'doors and windows')); if(c.floor) parts.push(plural(c.floor, 'floor')); if(c.stair) parts.push(plural(c.stair, 'stair')); if(c.roof) parts.push(plural(c.roof, 'roof'));
  return list(parts);
};

// ---------- a project as a free-standing building model (metres, centred, front toward +z) ----------
A.ksModel = function(o){
  var lv = sortedLevels(o), g0 = groundIndex(lv), keep = {}, skipped = {}, notes = [], i;
  lv.forEach(function(l, i2){ if(i2 >= g0) keep[l.id] = {elev:l.elev - lv[g0].elev, h:defHeight(lv, i2)}; });
  if(g0 > 0) notes.push(g0 === 1 ? 'the basement' : g0 + ' basement levels');
  function skip(k){ skipped[k] = (skipped[k] || 0) + 1; }
  var els = o.elements, byId = {}, walls = [], hosted = {}; els.forEach(function(e){ byId[e.id] = e; if(e.host) (hosted[e.host] || (hosted[e.host] = [])).push(e); });
  els.forEach(function(e){ if(e.kind === 'wall' && keep[e.level] && Math.hypot(e.x2 - e.x1, e.y2 - e.y1) > .01) walls.push(e); });
  if(!walls.length) return {error:'This project has no walls above the ground yet, so there is nothing to build.'};
  // size and centre, from the walls and the roofs
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; function ext(x, y){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  walls.forEach(function(w){ ext(w.x1, w.y1); ext(w.x2, w.y2); });
  var bw = x1 - x0, bd = y1 - y0, area = Math.max(1, bw*bd);
  els.forEach(function(e){ if(e.kind === 'roof' && keep[e.level] && e.pts) e.pts.forEach(function(p){ var ov = e.overhang || 0; ext(p[0] - ov, p[1] - ov); ext(p[0] + ov, p[1] + ov); }); if(e.kind === 'column' && keep[e.level]) ext(e.x, e.y); });
  var cx = (x0 + x1)/2, cy = (y0 + y1)/2, sc = FT, big = Math.max((x1 - x0)*FT, (y1 - y0)*FT);
  if(big > 62){ sc = FT*62/big; notes.push('it was shrunk to fit on a town lot'); }
  function X(v){ return r3((v - cx)*sc); } function Y(v){ return r3((v - cy)*sc); } function S(v){ return r3(v*sc); }
  function PT(p){ return [X(p[0]), Y(p[1])]; }
  var m = {v:1, n:String(o.name || 'Keystone building').slice(0, 28), w:S(x1 - x0), d:S(y1 - y0), top:0, W:[], F:[], R:[], S:[], C:[], B:[], T:[], sol:[]};
  function topAt(h){ m.top = Math.max(m.top, h); }
  // walls with their doors and windows (Keystone: joinExt, openIntervals, fitOpening)
  var wallLen = {};
  walls.forEach(function(w){
    var L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1), lev = keep[w.level], H = w.height || lev.h, ex = K.joinExt(w, walls), mat = kmat(w), ops = (hosted[w.id] || []).filter(function(q){ return q.kind === 'door' || q.kind === 'window'; });
    var o2 = K.openIntervals(w, ops.map(function(q){ var ww = Math.min(q.w, Math.max(.5, L - .1)), mg = ww/2/L; return {t:Math.max(mg, Math.min(1 - mg, q.t)), w:ww, src:q}; })).map(function(iv){ var q = iv.o.src, d = DOORS[q.type] || {}, isD = q.kind === 'door', sill = isD ? 0 : (q.sill || 0), head = Math.min(H, sill + (q.h || 7));
      return {a:S(iv.a), b:S(iv.b), s:S(sill), hd:S(head), k:isD ? (d.open ? 'o' : d.garage ? 'g' : d.glass ? 'gd' : 'd') : 'w', c:kmat(q)[1], mu:isD ? 0 : (WINS[q.type] || 0), fl:q.flip ? 1 : 0}; });
    m.W.push({x1:X(w.x1), y1:Y(w.y1), x2:X(w.x2), y2:Y(w.y2), th:S(w.th || .5), y:S(lev.elev), h:S(H), e:[S(ex[0]), S(ex[1])], m:mat, o:o2});
    topAt(S(lev.elev + H)); if(mat[0] !== 'glass' && (w.th || 0) > .4) wallLen[mat.join('|')] = (wallLen[mat.join('|')] || 0) + L;
  });
  var dom = null, domL = 0; for(var k in wallLen) if(wallLen[k] > domL){ domL = wallLen[k]; dom = k; }
  m.dom = dom ? dom.split('|').map(function(v, i2){ return i2 ? +v : v; }) : m.W[0].m;
  var stairs = els.filter(function(e){ return e.kind === 'stair' && keep[e.level]; });
  els.forEach(function(e){
    var lev = keep[e.host ? (byId[e.host] || {}).level : e.level];
    switch(e.kind){
      case 'wall': if(!lev) skip('wall'); break;
      case 'door': case 'window': if(!lev) skip('open'); break;
      case 'floor': {
        if(!lev){ skip('floor'); break; } var id = matId(e), shapes = [{pts:e.pts, holes:e.holes || []}].concat(e.parts || []), far = false;
        var ar = Math.abs(K.sArea(e.pts)); if(id === 'grass' || e.type === 'lawn' || ar > area*4) far = true;
        if(far){ skip('ground'); break; }
        var E0 = lev.elev + (e.off || 0), auto = [];   // openings where a stair comes up through this floor (Keystone: stairHolesFor)
        stairs.forEach(function(s){ var sl = keep[s.level]; if(Math.abs(sl.elev + s.height - E0) < .7){ var sp = K.stairPoly(s); if(sp.every(function(q){ return K.inPoly(q[0], q[1], e.pts); })) auto.push(sp); } });
        shapes.forEach(function(fs, si){ if(!fs.pts || fs.pts.length < 3) return; m.F.push({p:fs.pts.map(PT), ho:(fs.holes || []).concat(si === 0 ? auto : []).map(function(h){ return h.map(PT); }), y:S(E0), th:S(Math.max(.05, e.th || .5)), m:kmat(e)}); });
        break; }
      case 'roof': if(!lev){ skip('roof'); break; } if(!e.pts || e.pts.length < 3) break;
        m.R.push({p:e.pts.map(PT), y:S(lev.elev + (e.off || 0)), sh:e.shape === 'hip' || e.shape === 'flat' ? e.shape : 'gable', sl:r3((e.slope == null ? 6 : e.slope)/12), ov:S(e.overhang || 0), th:S(e.th || .75), rf:r3((e.ridge == null ? 50 : e.ridge)/100), m:kmat(e)});
        topAt(S(lev.elev + (e.off || 0) + (e.th || .75)) + (e.shape === 'flat' ? 0 : (e.slope == null ? 6 : e.slope)/12*Math.min(m.w, m.d)/2)); break;
      case 'stair': if(!lev){ skip('stair'); break; } m.S.push({x1:X(e.x1), y1:Y(e.y1), x2:X(e.x2), y2:Y(e.y2), w:S(e.width || 3.5), y:S(lev.elev), h:S(e.height || lev.h), m:kmat(e)}); break;
      case 'column': if(!lev){ skip('column'); break; } m.C.push({x:X(e.x), y:Y(e.y), s:S(e.size || 1), h:S(e.height || lev.h), yb:S(lev.elev), rd:e.shape === 'rd' ? 1 : 0, m:kmat(e)}); break;
      case 'beam': if(!lev){ skip('beam'); break; } m.B.push({x1:X(e.x1), y1:Y(e.y1), x2:X(e.x2), y2:Y(e.y2), top:S(lev.elev + (e.top || lev.h)), bw:S(e.bw || .5), bd:S(e.bd || 1), m:kmat(e)}); break;
      case 'comp': if(lev && lev.elev === 0 && (e.fam === 'tree' || e.fam === 'pine' || e.fam === 'shrub') && Math.abs(e.x - cx) < bw/2 + 26 && Math.abs(e.y - cy) < bd/2 + 26 && m.T.length < 12) m.T.push([e.fam, X(e.x), Y(e.y), r3(Math.max(.6, Math.min(1.6, (e.h || 18)/18)))]); else skip('comp'); break;
      case 'room': case 'grid': case 'dim': case 'text': skip('note'); break;
      default: skip('other');
    }
  });
  if((o.customMats || []).length) notes.push('custom patterns (shown as plain colors)');
  if(skipped.comp) notes.push(plural(skipped.comp, 'furniture, people and yard piece', 'furniture, people and yard pieces'));
  if(skipped.ground) notes.push(skipped.ground === 1 ? 'the lawn' : 'the lawn and paving around it');
  if(skipped.note) notes.push('room names, grid lines and dimensions');
  if(skipped.other) notes.push(plural(skipped.other, 'other item'));
  // what Erica bumps into: the walls (not the door openings), upper floors and the roof slabs
  m.W.forEach(function(w){ var d = K.wdir(w), cur = -w.e[0], end = d.L + w.e[1];
    function piece(a, b, yb, yt){ if(b - a < .02) return; var n = Math.max(1, Math.ceil((b - a)/(Math.abs(d.dx) < .02 || Math.abs(d.dy) < .02 ? 99 : 1.2))), i2; for(i2 = 0; i2 < n; i2++){ var a2 = a + (b - a)*i2/n, b2 = a + (b - a)*(i2 + 1)/n, hx = Math.abs(d.nx)*w.th/2, hy = Math.abs(d.ny)*w.th/2, ax = w.x1 + d.dx*a2, ay = w.y1 + d.dy*a2, bx = w.x1 + d.dx*b2, by = w.y1 + d.dy*b2; m.sol.push([r3(Math.min(ax, bx) - hx), r3(Math.min(ay, by) - hy), r3(Math.max(ax, bx) + hx), r3(Math.max(ay, by) + hy), r3(yt), r3(yb)]); } }
    w.o.forEach(function(q){ if(q.a > cur) piece(cur, q.a, w.y, w.y + w.h); if(q.k === 'd' || q.k === 'o'){ if(q.hd < w.h - .05) piece(q.a, q.b, w.y + q.hd, w.y + w.h); } else piece(q.a, q.b, w.y, w.y + w.h); cur = Math.max(cur, q.b); });
    piece(cur, end, w.y, w.y + w.h); });
  function bbox(p){ var a = [1e9, 1e9, -1e9, -1e9]; p.forEach(function(q){ a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); }); return a; }
  m.F.forEach(function(f){ if(f.y > 1.2 && !f.ho.length){ var q = bbox(f.p); m.sol.push([q[0], q[1], q[2], q[3], f.y, r3(f.y - Math.max(.1, f.th))]); } });
  m.R.forEach(function(r){ var q = bbox(r.p); m.sol.push([q[0], q[1], q[2], q[3], r3(r.y + r.th), r.y]); });
  m.S.forEach(function(s){ var q = bbox([[s.x1, s.y1], [s.x2, s.y2]]); m.sol.push([q[0] - s.w/3, q[1] - s.w/3, q[2] + s.w/3, q[3] + s.w/3, s.y + s.h/2, s.y]); });
  m.C.forEach(function(c){ m.sol.push([c.x - c.s/2, c.y - c.s/2, c.x + c.s/2, c.y + c.s/2, c.yb + c.h, c.yb]); });
  m.top = r3(m.top);
  return {m:m, notes:notes, count:{walls:m.W.length, open:m.W.reduce(function(n, w){ return n + w.o.length; }, 0), floors:m.F.length, roofs:m.R.length, stairs:m.S.length}};
};
// draw a model into a geometry batch (the batch is already moved and turned to the lot)
var WIN = 0x3f5f80, TRIM = 0xf4f4f0;
A.buildModel = function(b, m){
  m.W.forEach(function(w){
    var d = K.wdir(w), rot = Math.atan2(-d.dy, d.dx), mat = w.m, glassWall = mat[0] === 'glass';
    function lb(mm, col, al, off, yy, sal, sy, sac, uvw){ if(sal < .004 || sy < .004) return; b.box(mm, col, w.x1 + d.dx*al + d.nx*off, w.y + yy, w.y1 + d.dy*al + d.ny*off, sal, sy, sac, uvw, rot); }
    function seg(a, bb, z0, z1){ if(bb - a < .004 || z1 - z0 < .004) return; if(glassWall){ lb('bplain', WIN, (a + bb)/2, 0, (z0 + z1)/2, bb - a, z1 - z0, w.th*.6); } else lb(mat[0], mat[1], (a + bb)/2, 0, (z0 + z1)/2, bb - a, z1 - z0, w.th, mat[2]); }
    var cur = -w.e[0];
    w.o.forEach(function(q){
      if(q.a > cur) seg(cur, q.a, 0, w.h); if(q.s > 0) seg(q.a, q.b, 0, q.s); if(q.hd < w.h) seg(q.a, q.b, q.hd, w.h);
      var W2 = q.b - q.a, mid = (q.a + q.b)/2, hh = q.hd - q.s, my = (q.s + q.hd)/2, sg = q.fl ? -1 : 1;
      if(q.k === 'w'){ lb('plain', TRIM, mid, 0, my, W2, hh, Math.min(w.th, .12)); lb('bplain', WIN, mid, 0, my, W2 - .1, hh - .1, Math.min(w.th, .12) + .03); lb('plain', TRIM, mid, 0, q.s - .01, W2 + .08, .06, w.th + .08);
        if(q.mu === 'h') lb('plain', TRIM, mid, 0, my, W2, .04, Math.min(w.th, .12) + .05); else if(q.mu === 'v') lb('plain', TRIM, mid, 0, my, .04, hh, Math.min(w.th, .12) + .05); }
      else if(q.k === 'g'){ lb('plain', 0xf0f0ee, mid, 0, my, W2, hh, .07); for(var gi = 1; gi < 4; gi++) lb('plain', 0xc9cdd0, mid, 0, q.s + hh*gi/4, W2, .04, .1); }
      else if(q.k === 'gd'){ lb('plain', q.c, mid, 0, my, W2, hh, .1); lb('bplain', WIN, mid, 0, my, W2 - .14, hh - .14, .13); lb('plain', q.c, mid, 0, my, .05, hh, .14); }
      else if(q.k === 'd'){ lb('plain', q.c, q.a + .03, sg*W2/2, my, .05, hh - .03, W2 - .04); lb('plain', TRIM, mid, 0, q.hd + .04, W2 + .16, .08, w.th + .05); lb('plain', TRIM, q.a - .04, 0, my, .08, hh, w.th + .05); lb('plain', TRIM, q.b + .04, 0, my, .08, hh, w.th + .05); }
      cur = Math.max(cur, q.b);
    });
    if(d.L + w.e[1] > cur) seg(cur, d.L + w.e[1], 0, w.h);
  });
  m.F.forEach(function(f){
    var cont = f.p.map(function(p){ return new T.Vector2(p[0], p[1]); }), holes = f.ho.map(function(h){ return h.map(function(p){ return new T.Vector2(p[0], p[1]); }); });
    if(T.ShapeUtils.isClockWise(cont)) cont.reverse(); holes.forEach(function(h){ if(!T.ShapeUtils.isClockWise(h)) h.reverse(); });
    var all = cont.slice(); holes.forEach(function(h){ all = all.concat(h); });
    var idx = T.ShapeUtils.triangulateShape(cont, holes), up = [], dn = [];
    idx.forEach(function(t){ var a = all[t[0]], c = all[t[1]], e = all[t[2]], cr = (c.x - a.x)*(e.y - a.y) - (c.y - a.y)*(e.x - a.x);   // seen from above (x right, z toward you) a face is up when it winds clockwise in (x, z)
      if(cr > 0){ var q = c; c = e; e = q; } up.push(a.x, f.y, a.y, c.x, f.y, c.y, e.x, f.y, e.y); if(f.y > 1) dn.push(a.x, f.y - f.th, a.y, e.x, f.y - f.th, e.y, c.x, f.y - f.th, c.y); });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(up.concat(dn), 3)); g.computeVertexNormals(); b.push(g, f.m[0], f.m[1], f.m[2]);
    var sg = K.sArea(f.p) > 0 ? 1 : -1; f.p.forEach(function(p, i){ var q = f.p[(i + 1) % f.p.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if(L < .02) return; var nx = sg*(q[1] - p[1])/L, nz = -sg*(q[0] - p[0])/L, y0 = f.y - f.th;
      var pts = [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], f.y, q[1]], [p[0], f.y, p[1]]], ux = q[0] - p[0], uz = q[1] - p[1]; if(-uz*nx + ux*nz < 0) pts.reverse(); A.poly(b, f.m[0], f.m[1], pts, f.m[2]); });
  });
  m.R.forEach(function(r){ A.roof(b, {pts:r.p, y:r.y, shape:r.sh, slope:r.sl, ov:r.ov, th:Math.max(.08, r.th), mat:r.m[0], col:r.m[1], uvw:r.m[2], rf:r.rf, wall:m.dom}); });
  m.S.forEach(function(s){ var dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy) || 1, N = Math.max(2, Math.min(24, Math.ceil(s.h/.19))), rot = Math.atan2(-dy, dx), tr = L/N; for(var i = 0; i < N; i++){ var h = (i + 1)*s.h/N, mm = (i + .5)*tr; b.box(s.m[0], s.m[1], s.x1 + dx/L*mm, s.y + h/2, s.y1 + dy/L*mm, tr, h, s.w, s.m[2], rot); } });
  m.C.forEach(function(c){ if(c.rd) b.cyl(c.m[0], c.m[1], c.x, c.yb + c.h/2, c.y, c.s/2, c.s/2, c.h, 10, c.m[2]); else b.box(c.m[0], c.m[1], c.x, c.yb + c.h/2, c.y, c.s, c.h, c.s, c.m[2]); });
  m.B.forEach(function(q){ var dx = q.x2 - q.x1, dy = q.y2 - q.y1; b.box(q.m[0], q.m[1], (q.x1 + q.x2)/2, q.top - q.bd/2, (q.y1 + q.y2)/2, Math.hypot(dx, dy), q.bd, q.bw, q.m[2], Math.atan2(-dy, dx)); });
  m.T.forEach(function(t){ if(t[0] === 'shrub') b.sph('plain', 0x3f9a34, t[1], .4, t[2], .7, 1, .7, 1); else G.tree(b, t[1], t[2], t[3], t[0] === 'pine' ? 1 : 0); });
};

// ---------- a project as Erica's own house: fitted onto her 16 x 12 metre grid ----------
var FURN = {sofa:'couch', sectional:'couch', loveseat:'couch', armchair:'armchair', recliner:'armchair', tvStand:'tv', coffeeTable:'coffee', rug:'rug', dining:'table', diningTable:'table', chair:'chair', fridge:'fridge', range:'stove', stove:'stove', kitchenSink:'sink', counter:'counter', island:'counter',
  bedQueen:'bed', bedKing:'bed', bedFull:'bed', bedTwin:'kidbed', bunk:'kidbed', crib:'kidbed', dresser:'dresser', bookshelf:'shelf', desk:'desk', floorLamp:'lamp', lamp:'lamp', plant:'plant', toilet:'toilet', bathtub:'tub', shower:'tub', vanity:'vanity', washer:'washer', dryer:'washer', piano:'piano', toyBox:'toybox', toybox:'toybox'};
var EXTMAP = {brick:10, brickTan:11, brickWhite:12, stone:13, stucco:14, concrete:15, cmu:15, siding:0, sidingBlue:17, cedar:16, paint:1, vinyl:0, wood:16, woodLight:16, woodDark:16};
var ROOFMAP = {shingle:5, shingleBrown:6, clay:7, seam:8, concrete:0};
A.ksToPlan = function(o){
  var lv = sortedLevels(o), g0 = groundIndex(lv), els = o.elements, byId = {}, notes = [], n = {ang:0, comp:0, placed:0, stairsExtra:0, far:0};
  els.forEach(function(e){ byId[e.id] = e; });
  var lid = [lv[g0].id, lv[g0 + 1] ? lv[g0 + 1].id : null];
  function wallsOf(id){ return els.filter(function(e){ return e.kind === 'wall' && e.level === id && Math.hypot(e.x2 - e.x1, e.y2 - e.y1) > .3; }); }
  var w0 = wallsOf(lid[0]); if(!w0.length) return {error:'This project has no walls on its first level yet, so there is no house to build.'};
  // the house is the biggest group of joined walls that are tall enough to be house walls (garden walls stay outside)
  var tall = w0.filter(function(w){ return (w.height || 10) >= 6; }); if(!tall.length) tall = w0;
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; tall.forEach(function(w){ [[w.x1, w.y1], [w.x2, w.y2]].forEach(function(p){ x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
  var Wm = (x1 - x0)*FT, Dm = (y1 - y0)*FT, s = Math.min(1, (P.W - 1)/Wm, (P.H - 1)/Dm), gw = Math.max(1, Math.round(Wm*s)), gd = Math.max(1, Math.round(Dm*s));
  if(s < .97) notes.push('it was shrunk to fit Erica\u2019s lot (' + Math.round(Wm) + ' m \u00D7 ' + Math.round(Dm) + ' m is bigger than her ' + P.W + ' m \u00D7 ' + P.H + ' m yard)');
  var ox = Math.floor((P.W - gw)/2), oy = Math.max(0, Math.min(P.H - gd, Math.round((P.H - gd)/2))), kx = gw/Math.max(.01, x1 - x0), ky = gd/Math.max(.01, y1 - y0);
  function gx(x){ return ox + (x - x0)*kx; } function gy(y){ return oy + (y - y0)*ky; }
  var plan = P.blank(), upper = lid[1] ? wallsOf(lid[1]).length > 0 : false;
  if(lv.length - g0 > 3 || (lv.length - g0 === 3 && wallsOf(lv[g0 + 2].id).length)) notes.push('the levels above the second floor');
  if(g0 > 0) notes.push(g0 === 1 ? 'the basement' : 'the basement levels');
  for(var li = 0; li < 2; li++){
    if(li === 1 && !upper) break; var L = plan.lv[li], ws = wallsOf(lid[li]);
    ws.forEach(function(w){
      var ax = gx(w.x1), ay = gy(w.y1), bx = gx(w.x2), by = gy(w.y2), dx = Math.abs(bx - ax), dy = Math.abs(by - ay), hz, c, a, b, i;
      if(dy < Math.max(.35, dx*.12)) hz = true; else if(dx < Math.max(.35, dy*.12)) hz = false; else { n.ang++; return; }
      c = Math.round(hz ? (ay + by)/2 : (ax + bx)/2); a = Math.round(Math.min(hz ? ax : ay, hz ? bx : by)); b = Math.round(Math.max(hz ? ax : ay, hz ? bx : by));
      if(c < 0 || c > (hz ? P.H : P.W)){ n.far++; return; } a = Math.max(0, a); b = Math.min(hz ? P.W : P.H, b); if(b <= a){ if((w.height || 10) < 6) n.far++; return; }
      if((w.height || 10) < 6 && li === 0){ n.far++; return; }
      var glass = w.type === 'glass';
      for(i = a; i < b; i++){ var k = hz ? i + ',' + c + ',h' : c + ',' + i + ',v'; if(!L.e[k] || glass) L.e[k] = glass ? 3 : 1; }
      els.forEach(function(q){ if(q.host !== w.id || (q.kind !== 'door' && q.kind !== 'window')) return;
        var px = w.x1 + (w.x2 - w.x1)*q.t, py = w.y1 + (w.y2 - w.y1)*q.t, pos = hz ? gx(px) : gy(py), half = 0, d = DOORS[q.type] || {}, ty = q.kind === 'window' ? 3 : d.garage ? 4 : 2;
        half = (q.w || 3)*(hz ? kx : ky)/2; var i0 = Math.floor(pos), i1 = i0; if(ty !== 2 && half*2 > 1.4){ i0 = Math.round(pos - half); i1 = Math.max(i0, Math.round(pos + half) - 1); }
        for(var j = Math.max(a, i0); j <= Math.min(b - 1, i1); j++){ var k2 = hz ? j + ',' + c + ',h' : c + ',' + j + ',v'; if(L.e[k2] !== 2) L.e[k2] = ty; } });
    });
    // rooms: every square that is closed in by walls gets a floor (Keystone: fill from walls)
    var seen = {}, st = [[-1, -1]], q2; seen['-1,-1'] = 1;
    while(st.length){ q2 = st.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = q2[0] + d[0], ny = q2[1] + d[1], key = nx + ',' + ny; if(nx < -1 || ny < -1 || nx > P.W || ny > P.H || seen[key]) return;
      var ek = d[0] ? Math.max(q2[0], nx) + ',' + q2[1] + ',v' : q2[0] + ',' + Math.max(q2[1], ny) + ',h'; if(L.e[ek]) return; seen[key] = 1; st.push([nx, ny]); }); }
    var floors = els.filter(function(e){ return e.kind === 'floor' && e.level === lid[li] && e.type !== 'lawn' && e.pts; }).sort(function(a, b){ return Math.abs(K.sArea(a.pts)) - Math.abs(K.sArea(b.pts)); });
    for(var cy = 0; cy < P.H; cy++) for(var cx = 0; cx < P.W; cx++){ if(seen[cx + ',' + cy]) continue;
      var fx = x0 + (cx + .5 - ox)/kx, fy = y0 + (cy + .5 - oy)/ky, code = li ? 3 : 1;
      for(var fi = 0; fi < floors.length; fi++) if(K.inPoly(fx, fy, floors[fi].pts)){ var mid = matId(floors[fi]); code = /tile|marble|concrete|pavers|brick/i.test(mid) ? 8 : /carpet/.test(mid) ? 3 : mid === 'woodDark' ? 2 : 1; break; }
      L.f[cx + ',' + cy] = code; }
  }
  if(!Object.keys(plan.lv[0].f).length) return {error:'The walls on the first level do not close into rooms yet. In Keystone, join the outside walls all the way around, then save again.'};
  if(n.ang) notes.push(plural(n.ang, 'slanted or curved wall') + ' (Erica\u2019s plan only has straight walls on the grid)');
  if(n.far) notes.push(plural(n.far, 'low or outside wall'));
  // stairs
  function fits(Lv, li2, it, skipIdx){ var f = P.foot(it), x, y, i; if(it.x < 0 || it.y < 0 || it.x + f[0] > P.W || it.y + f[1] > P.H) return false; for(y = 0; y < f[1]; y++) for(x = 0; x < f[0]; x++) if(!Lv.f[(it.x + x) + ',' + (it.y + y)]) return false;
    for(i = 0; i < Lv.it.length; i++){ var o2 = Lv.it[i], g = P.foot(o2); if((o2.t === 'rug') !== (it.t === 'rug')) continue; if(it.x < o2.x + g[0] && o2.x < it.x + f[0] && it.y < o2.y + g[1] && o2.y < it.y + f[1]) return false; } return true; }
  var stairs = els.filter(function(e){ return e.kind === 'stair' && e.level === lid[0]; });
  if(upper && stairs.length){ var sEl = stairs[0], dx2 = gx(sEl.x2) - gx(sEl.x1), dy2 = gy(sEl.y2) - gy(sEl.y1), mx = (gx(sEl.x1) + gx(sEl.x2))/2, my = (gy(sEl.y1) + gy(sEl.y2))/2, vert = Math.abs(dy2) >= Math.abs(dx2), r = vert ? (dy2 < 0 ? 0 : 2) : (dx2 < 0 ? 1 : 3), done = false;
    var base = vert ? {x:Math.floor(mx), y:Math.round(my - 1.5)} : {x:Math.round(mx - 1.5), y:Math.floor(my)};
    [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2], [-2, 0], [2, 0]].forEach(function(d){ if(done) return; var it = {t:'stairs', x:base.x + d[0], y:base.y + d[1], r:r}; if(fits(plan.lv[0], 0, it)){ plan.lv[0].it.push(it); done = true; } });
    if(!done) notes.push('the stairs (no room for them on the grid: add Stairs from Furniture)'); if(stairs.length > 1) notes.push(plural(stairs.length - 1, 'extra stair'));
  } else if(upper) notes.push('a way upstairs (add Stairs from Furniture so Erica can reach the second floor)');
  else if(stairs.length) notes.push(plural(stairs.length, 'stair') + ' (there is no second floor for them to reach)');
  // furniture that this game also has
  var stairC = P.stairCells(plan);
  els.forEach(function(e){ if(e.kind !== 'comp') return; var li2 = e.level === lid[0] ? 0 : e.level === lid[1] && upper ? 1 : -1, tname = FURN[e.fam]; if(li2 < 0 || !tname){ n.comp++; return; }
    var Lv = plan.lv[li2], rr = ((4 - Math.round((e.rot || 0)/(Math.PI/2))) % 4 + 4) % 4, it = {t:tname, x:0, y:0, r:rr}, f = P.foot(it), bx2 = Math.round(gx(e.x) - f[0]/2), by2 = Math.round(gy(e.y) - f[1]/2), ok = false;
    [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ if(ok) return; it.x = bx2 + d[0]; it.y = by2 + d[1]; var clash = false; if(li2 === 1) for(var yy = 0; yy < f[1]; yy++) for(var xx = 0; xx < f[0]; xx++) if(stairC[(it.x + xx) + ',' + (it.y + yy)]) clash = true; if(!clash && fits(Lv, li2, it)) ok = true; });
    if(ok){ Lv.it.push(it); n.placed++; } else n.comp++; });
  if(n.comp) notes.push(plural(n.comp, 'furniture, people or yard piece', 'furniture, people and yard pieces') + ' this game does not have or had no room for');
  // outside finish, roof and extras
  var best = {}, bl = 0, bm = 'siding'; w0.forEach(function(w){ if((w.th || 0) < .45) return; var id = matId(w), L2 = Math.hypot(w.x2 - w.x1, w.y2 - w.y1); best[id] = (best[id] || 0) + L2; if(best[id] > bl){ bl = best[id]; bm = id; } });
  plan.ext = EXTMAP[bm] === undefined ? 0 : EXTMAP[bm];
  var roofs = els.filter(function(e){ return e.kind === 'roof'; }).sort(function(a, b){ return Math.abs(K.sArea(b.pts || [])) - Math.abs(K.sArea(a.pts || [])); });
  if(roofs.length){ var rf = roofs[0]; plan.roof = rf.shape === 'hip' ? 1 : rf.shape === 'flat' ? 2 : (rf.ridge != null && Math.abs(rf.ridge - 50) > 12 ? 3 : 0); var sl = (rf.slope == null ? 6 : rf.slope)/12; plan.pitch = sl < .45 ? 0 : sl < .75 ? 1 : 2; var rm = ROOFMAP[matId(rf)]; plan.roofCol = rm === undefined ? 0 : rm; if(roofs.length > 1) notes.push(plural(roofs.length - 1, 'smaller roof') + ' (Erica\u2019s roof follows the outline of the house by itself)'); }
  plan.x = {}; if(els.some(function(e){ return e.kind === 'column' && e.type === 'porch'; })) plan.x.porch = 1;
  var cnt = {}; els.forEach(function(e){ cnt[e.kind] = (cnt[e.kind] || 0) + 1; }); if((cnt.room || 0) + (cnt.grid || 0) + (cnt.dim || 0) + (cnt.text || 0)) notes.push('room names, grid lines and dimensions'); if((cnt.column || 0) + (cnt.beam || 0)) notes.push('columns and beams');
  if(els.some(function(e){ return e.kind === 'floor' && e.type === 'lawn'; })) notes.push('the lawn');
  return {plan:plan, notes:notes, placed:n.placed};
};

// ---------- blueprints: buildings to place in a town ----------
var MAXM = 10;
A.models = E.store.get('models', null); if(!Array.isArray(A.models)) A.models = [];
function saveModels(){ E.store.set('models', A.models); }
function planBox(plan){ var b = [99, 99, -1, -1], k, q; for(var l = 0; l < 2; l++) for(k in plan.lv[l].f){ q = k.split(','); b[0] = Math.min(b[0], +q[0]); b[1] = Math.min(b[1], +q[1]); b[2] = Math.max(b[2], +q[0] + 1); b[3] = Math.max(b[3], +q[1] + 1); } return b[2] < 0 ? null : b; }
function register(md){
  var key = 'm_' + md.id, C = TW.CELL, d;
  if(md.k === 'plan'){ var bb = planBox(md.d); if(!bb) return; var cx = (bb[0] + bb[2])/2, cy = (bb[1] + bb[3])/2, has2 = Object.keys(md.d.lv[1].f).length > 0, sol = [], well = P.stairCells(md.d);
    [0, 1].forEach(function(l){ if(l && !has2) return; var cells = {}, k; for(k in md.d.lv[l].f) cells[k] = 1; if(l) for(k in well) cells[k] = 1; A.cellOutlines(cells).forEach(function(o){ K.maxRects(o.pts).forEach(function(r){ sol.push([(r.x0 - cx)*P.S, (r.y0 - cy)*P.S, (r.x1 - cx)*P.S, (r.y1 - cy)*P.S, l*P.LH + 2.8*P.SY, l*P.LH]); }); }); });
    d = {n:md.n, fw:Math.max(1, Math.ceil(((bb[2] - bb[0])*P.S + 1.6)/C)), fd:Math.max(1, Math.ceil(((bb[3] - bb[1])*P.S + 2.4)/C)), h:has2 ? 10 : 7, cat:'Homes', model:md.id, solids:sol, build:function(b){ b.scl(P.S, P.SY, P.S); A.house(md.d, b, b, b, {shell:true, cx:cx, cy:cy}); }}; }
  else { var m = md.d; d = {n:md.n, fw:Math.max(1, Math.min(8, Math.ceil((m.w + 1.5)/C))), fd:Math.max(1, Math.min(8, Math.ceil((m.d + 1.5)/C))), h:Math.max(4, m.top), cat:'Homes', model:md.id, solids:m.sol, build:function(b){ A.buildModel(b, m); }}; }
  TW.B[key] = d; if(TW.ORDER.indexOf(key) < 0) TW.ORDER.splice(TW.ORDER.indexOf('home'), 0, key);
}
A.models = A.models.filter(function(md){ try{ register(md); return !!TW.B['m_' + md.id]; }catch(e){ return false; } });
A.addModel = function(k, name, data){
  if(A.models.length >= MAXM) return null; var id = Date.now().toString(36) + Math.floor(Math.random()*1296).toString(36), md = {id:id, n:String(name || 'Blueprint').replace(/[<>&"]/g, '').slice(0, 24) || 'Blueprint', k:k, d:data};
  try{ register(md); }catch(e){ return null; } if(!TW.B['m_' + id]) return null; A.models.push(md); saveModels(); return 'm_' + id;
};
A.delModel = function(key){ var id = key.slice(2); A.models = A.models.filter(function(m){ return m.id !== id; }); saveModels(); delete TW.B[key]; var i = TW.ORDER.indexOf(key); if(i >= 0) TW.ORDER.splice(i, 1);
  TW.IDS.forEach(function(tid){ var t = TW.get(tid), n = t.blds.length; t.blds = t.blds.filter(function(b){ return b.t !== key; }); if(t.blds.length !== n) TW.save(t); }); };
A.houseBlueprint = function(){ var plan = JSON.parse(JSON.stringify(P.get())); if(!planBox(plan)) return null; plan.lv.forEach(function(L){ L.it = L.it.filter(function(it){ return it.t === 'stairs'; }); }); return A.addModel('plan', 'My house ' + (A.models.filter(function(m){ return m.k === 'plan'; }).length + 1), plan); };

// ---------- opening a file ----------
var after = null;   // what to do when a file has been turned into something: {house:fn, model:fn}
function where(){ var t = E.ui.top(); return t === 'hdes' || E.mode === 'hdes' ? 'hdes' : t === 'tdes' || E.mode === 'tdes' ? 'tdes' : E.mode === 'title' ? 'title' : null; }
// Browsers only open the file chooser after a real tap, click or key press: a game controller button does not count.
A.pickFile = function(again){ var f = $('ksFile'), ua = navigator.userActivation;
  if(ua && !ua.isActive){ if(again === true) E.ui.toast('Tap or click the button, or press Enter on a keyboard.'); E.ui.confirm('Choose the file', 'A game controller can\u2019t open the file chooser by itself. Tap or click \u201CChoose file\u201D, or press Enter on a keyboard.', [['Choose file', function(){ A.pickFile(true); }, 'go'], ['Cancel', null, 'alt', 1]]); return; }
  f.value = ''; f.click(); };
function sayNotes(title, lead, notes, done){ E.ui.confirm(title, lead + (notes.length ? ' Left out: ' + list(notes) + '.' : ' Everything in the file was used.'), [['OK', done || null, 'go', 1]]); }
function asHouse(o){
  var r = A.ksToPlan(o); if(r.error){ E.ui.confirm('Not a house yet', r.error, [['OK', null, 'go', 1]]); return; }
  var w = where(); E.store.set('house-prev', P.get()); P.cur = r.plan; P.save(); E.S.house = 1; E.saveNow();
  if(w === 'tdes'){ E.ui.closeAll(); } if(w !== 'hdes') { E.ui.closeAll(); E.hd.open(w === 'tdes' ? 'title' : 'title'); } else E.hd.reload();
  sayNotes('\u201C' + (o.name || 'Keystone project') + '\u201D is Erica\u2019s house now', 'Its walls, doors, windows, floors' + (r.placed ? ', ' + plural(r.placed, 'piece') + ' of furniture' : '') + ' and roof were fitted to her grid. Your old house is kept: More \u2192 Bring back my last house.', r.notes);
}
function asModel(o, quiet){
  var r = A.ksModel(o); if(r.error){ if(!quiet) E.ui.confirm('Nothing to build yet', r.error, [['OK', null, 'go', 1]]); return null; }
  if(A.models.length >= MAXM){ if(!quiet) E.ui.confirm('The blueprint shelf is full', 'There is room for ' + MAXM + ' blueprints. In Build the Town, pick one and press Delete blueprint, then open the file again.', [['OK', null, 'go', 1]]); return null; }
  var key = A.addModel('ks', r.m.n, r.m); if(!key){ if(!quiet) E.ui.confirm('That did not work', 'The building could not be saved on this device (it may be out of space).', [['OK', null, 'go', 1]]); return null; }
  if(!quiet){ var w = where(); sayNotes('\u201C' + r.m.n + '\u201D is a blueprint now', 'It has ' + plural(r.count.walls, 'wall') + ', ' + plural(r.count.open, 'door and window', 'doors and windows') + ', ' + plural(r.count.floors, 'floor') + ' and ' + plural(r.count.roofs, 'roof') + '. ' + (w === 'tdes' ? 'Tap the map to place it.' : 'Open Build the Town, pick Build, and choose it from the list.'), r.notes, function(){ if(where() === 'tdes' && E.td.pick) E.td.pick(key); }); }
  return key;
}
A.ksOpen = function(o, fname){
  var kind = A.ksKind(o), ui = E.ui;
  if(!kind){ ui.confirm('That file can\u2019t be opened', 'Choose a project file (.keystone.json) saved from Mr. Morris\u2019 Keystone BIM Lab: File \u2192 Save project.', [['OK', null, 'go', 1]]); return; }
  if(kind === 'town'){ var ms = []; (o.list || [o]).forEach(function(t){ (t.models || []).forEach(function(m){ if(m && m.data && A.ksKind(m.data) === 'bim') ms.push(m); }); });
    if(!ms.length){ ui.confirm('A Keystone town', 'This town file has no building models in it. Roads and lots are not brought over: build those here with Ground and Build.', [['OK', null, 'go', 1]]); return; }
    ui.confirm('A Keystone town', 'This town file has ' + plural(ms.length, 'building model') + ': ' + list(ms.slice(0, 6).map(function(m){ return '\u201C' + (m.name || m.data.name || 'building') + '\u201D'; })) + '. Add ' + (ms.length === 1 ? 'it' : 'them') + ' as blueprints? (Its roads, lots and placed buildings are not brought over.)',
      [['Add as blueprints', function(){ var n = 0; ms.slice(0, 6).forEach(function(m){ var d = m.data; if(!d.name) d.name = m.name; if(asModel(d, true)) n++; }); ui.confirm('Blueprints added', n ? plural(n, 'building') + ' from the town file ' + (n === 1 ? 'is' : 'are') + ' on the blueprint shelf. In Build the Town, pick Build and choose one.' : 'None of them could be added (no walls yet, or the shelf is full).', [['OK', function(){ if(where() === 'tdes' && E.td.pick) E.td.pick(null); }, 'go', 1]]); }, 'go'], ['Cancel', null, 'alt', 1]]);
    return; }
  ui.confirm('\u201C' + String(o.name || fname || 'Keystone project').slice(0, 40) + '\u201D', 'A Keystone BIM Lab project with ' + A.ksSummary(o) + '. What should it be?',
    [['Erica\u2019s house', function(){ asHouse(o); }, 'go'], ['A town building', function(){ asModel(o); }, 'go'], ['Cancel', null, 'alt', 1]]);
};
A.readFile = function(file){
  if(!file) return; if(file.size > 12e6){ E.ui.confirm('That file is too big', 'Keystone project files are small. Choose a .keystone.json file.', [['OK', null, 'go', 1]]); return; }
  var r = new FileReader(); r.onload = function(){ var o = null; try{ o = JSON.parse(r.result); }catch(e){ o = null; } A.ksOpen(o, file.name); }; r.onerror = function(){ A.ksOpen(null); }; r.readAsText(file);
};
$('ksFile').addEventListener('change', function(e){ var f = e.target.files && e.target.files[0]; e.target.value = ''; A.readFile(f); });
// drag a file onto the game (desktop)
function dragOK(){ return !!where() && (!E.ui.top() || ['title', 'hdes', 'tdes'].indexOf(E.ui.top()) >= 0); }
window.addEventListener('dragover', function(e){ if(e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0){ e.preventDefault(); e.dataTransfer.dropEffect = dragOK() ? 'copy' : 'none'; $('dropnote').classList.toggle('on', dragOK()); } });
window.addEventListener('dragleave', function(e){ if(!e.relatedTarget) $('dropnote').classList.remove('on'); });
window.addEventListener('drop', function(e){ if(!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return; e.preventDefault(); $('dropnote').classList.remove('on'); if(!dragOK()){ E.ui.toast('Open Build a House or Build the Town first, then drop the file.'); return; } A.readFile(e.dataTransfer.files[0]); });
})();
