// Felix's Cosmic Kart Cup - the Blender-made models: trackside scenery (models/props.glb) and kart bodies
// (models/karts.glb), made by tools/build_props.py and tools/build_karts.py. The files are read once, every object
// is turned into plain arrays, and the game merges copies of them into a few big meshes (see FK.Batch).
// If the files cannot be read the game falls back to its code-built shapes, so nothing here is required.
'use strict';
(function(){
  var MM = window.MackModels, VER = 2, col = new T.Color();
  var M = FK.MODELS = {};          // name -> {lit, glow, img, r, h, tris}
  FK.noModels = /[?&]nomodels/.test(location.search);   // testing: use the code-built shapes
  function part(){ return {pos:[], nor:[], pal:[], uv:[], idx:[], n:0, map:{}}; }
  function seal(p, pal, hasUv){
    if(!p.n) return null;
    var out = {n:p.n, pos:new Float32Array(p.pos), nor:new Float32Array(p.nor), pal:new Uint16Array(p.pal), idx:p.n > 65535 ? new Uint32Array(p.idx) : new Uint16Array(p.idx), uv:hasUv ? new Float32Array(p.uv) : null, col:new Float32Array(p.n*3), names:pal};
    for(var i = 0; i < p.n; i++){ var c = palCol(pal[p.pal[i]]); out.col[i*3] = c[0]; out.col[i*3 + 1] = c[1]; out.col[i*3 + 2] = c[2]; }
    return out;
  }
  var palCache = {};
  function palCol(name){   // '#rrggbb' or 'G#rrggbb' -> linear rgb; slot names (PAINT...) are grey until the game fills them in
    var c = palCache[name]; if(c) return c;
    var hex = /#[0-9a-f]{6}$/i.test(name) ? name.slice(-7) : '#9a9aa0'; col.set(hex);
    return (palCache[name] = [col.r, col.g, col.b]);
  }
  FK.linCol = palCol;
  // one object of a .glb -> {lit, glow, img}: three lists of triangles (lit colours, glowing colours, picture quads)
  function convert(g){
    var pal = (g.userData && g.userData.palette) || [];
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(function(o){
      if(!o.isMesh || !o.geometry.attributes._pal) return;
      var ge = o.geometry, A = ge.attributes, P = A.position, N = A.normal, C = A._pal, U = A.uv, I = ge.index, s = o.scale.x, n = P.count, i, k;
      var parts = {lit:part(), glow:part(), img:part()}, where = new Int32Array(n), which = [];
      for(i = 0; i < n; i++){
        var name = pal[C.getX(i)] || '#808080', p = name === 'IMG' ? parts.img : name.charAt(0) === 'G' ? parts.glow : parts.lit;
        var nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), nl = Math.hypot(nx, ny, nz) || 1;
        p.pos.push(P.getX(i)*s, P.getY(i)*s, P.getZ(i)*s); p.nor.push(nx/nl, ny/nl, nz/nl); p.pal.push(C.getX(i));
        if(U) p.uv.push(U.getX(i), 1 - U.getY(i));   // glTF counts v from the top, the game's pictures from the bottom
        where[i] = p.n++; which.push(p);
      }
      for(i = 0; i < I.count; i += 3){ var pp = which[I.getX(i)]; for(k = 0; k < 3; k++) pp.idx.push(where[I.getX(i + k)]); }
      var base = o.name.replace(/__img$/, ''), rec = M[base] || (M[base] = {name:base, r:0, h:0, tris:0});
      if(/__img$/.test(o.name)) rec.img = seal(parts.img, pal, true);
      else {
        rec.lit = seal(parts.lit, pal, !!U); rec.glow = seal(parts.glow, pal, !!U);
        var r2 = 0, h = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for(i = 0; i < n; i++){ var x = P.getX(i)*s, y = P.getY(i)*s, z = P.getZ(i)*s; r2 = Math.max(r2, x*x + z*z); h = Math.max(h, y); if(y < 4){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } }
        rec.r = Math.sqrt(r2); rec.h = h; rec.tris = I.count/3; rec.box = x0 > x1 ? [-rec.r, rec.r, -rec.r, rec.r] : [x0, x1, z0, z1];   // the box is the footprint of the part below 4 m (what a kart could touch)
      }
    });
  }
  function load(file){
    return MM.loadGLB('models/' + file + '.glb?v=' + VER, {pack:'models/pack.js?v=' + VER}).then(function(g){ convert(g); return true; });
  }
  function quiet(file, flag){ return load(file).then(function(){ FK[flag] = true; }, function(e){ if(FK.debug) console.warn(file + '.glb not loaded', e); }); }
  FK.propsOK = FK.kartsOK = false;
  FK.modelsReady = MM && MM.loadGLB && !FK.noModels ? Promise.all([quiet('props', 'propsOK'), quiet('karts', 'kartsOK')]).then(function(){ return FK.propsOK; }) : Promise.resolve(false);

  // ---- merging copies of a model into a Batch
  var m4 = new T.Matrix4(), n3 = new T.Matrix3(), v3 = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3();
  // recol: {'#3f9a3a':'#ff7ab8', PAINT:'#d11f3a'} swaps colours by their name in the Blender file
  FK.Batch.prototype.addPart = function(p, mat, recol){
    if(!p) return this;
    n3.getNormalMatrix(mat);
    var base = this.n, P = p.pos, N = p.nor, C = p.col, i, n = p.n, pos = this.pos, nor = this.nor, cl = this.col, idx = this.idx, me = mat.elements, ne = n3.elements, swap = null;
    if(recol){ swap = {}; for(i = 0; i < p.names.length; i++){ var to = recol[p.names[i]] || recol[p.names[i].replace(/^G/, '')]; if(to) swap[i] = palCol(to); } }
    for(i = 0; i < n; i++){
      var x = P[i*3], y = P[i*3 + 1], z = P[i*3 + 2];
      pos.push(me[0]*x + me[4]*y + me[8]*z + me[12], me[1]*x + me[5]*y + me[9]*z + me[13], me[2]*x + me[6]*y + me[10]*z + me[14]);
      x = N[i*3]; y = N[i*3 + 1]; z = N[i*3 + 2];
      var a = ne[0]*x + ne[3]*y + ne[6]*z, b = ne[1]*x + ne[4]*y + ne[7]*z, c = ne[2]*x + ne[5]*y + ne[8]*z, l = Math.sqrt(a*a + b*b + c*c) || 1;
      nor.push(a/l, b/l, c/l);
      var sw = swap && swap[p.pal[i]];
      if(sw) cl.push(sw[0], sw[1], sw[2]); else cl.push(C[i*3], C[i*3 + 1], C[i*3 + 2]);
    }
    for(i = 0; i < p.idx.length; i++) idx.push(base + p.idx[i]);
    this.n += n; return this;
  };
  FK.modelMatrix = function(x, y, z, s, ry, o){
    o = o || {};
    e.set(o.rx || 0, ry || 0, o.rz || 0, 'YXZ'); q.setFromEuler(e); v3.set(x, y, z); sc.set((o.sx || 1)*s, (o.sy || 1)*s, (o.sz || 1)*s);
    return m4.compose(v3, q, sc);
  };

  // ================================================================ scenery made of the Blender props
  var PI = Math.PI, CELL = 90;
  // Everything a theme places goes through a Ctx: it knows where the road, its shoulders and its banks are, so
  // nothing can end up on them, and it sorts the props into a grid of meshes so the ones behind the camera are skipped.
  function Ctx(def, tr, rnd, opt){
    this.def = def; this.tr = tr; this.rnd = rnd; this.mir = opt.mirror && !def.shape ? -1 : 1; this.cells = {}; this.pics = {banner:[], billboard:[]}; this.n = 0; this.tris = 0; this.list = [];
    if(tr.S){
      var S = tr.S, sh = def.shoulder || 0; this.edge = tr.hw + 2.2 + sh; this.flat = [];
      for(var i = 0; i < tr.n; i++){ var q = S[i]; this.flat.push(!(q.bridge || def.raised || q.tun === 'x' || q.loop || def.nowalls)); }
    }
  }
  var C = Ctx.prototype;
  // what is at (x, z) for something r wide: blocked (road, shoulder, under a bridge), on a bank (slope), the ground height y, the distance d to the road's middle
  C.info = function(x, z, r, out){
    var tr = this.tr, def = this.def; out = out || {}; out.blocked = false; out.slope = false; out.y = 0; out.d = 1e9;
    if(tr.arena){
      var dd = def.shape === 'round' ? Math.hypot(x, z) - def.r : Math.max(Math.abs(x) - def.hx, Math.abs(z) - def.hz);
      out.d = dd; out.blocked = dd - r < 4; if(def.ground === 'none' || !def.ground) out.y = 0; return out;
    }
    var S = tr.S, n = tr.n, hw = tr.hw, edge = this.edge, best = 1e9, y = 0, i;
    for(i = 0; i < n; i += 2){
      var q = S[i], dx = x - q.p.x, dz = z - q.p.z, d = Math.sqrt(dx*dx + dz*dz); if(d < best) best = d;
      if(!this.flat[i]){ if(d - r < hw + 3) out.blocked = true; continue; }
      if(d - r < edge + 0.7){ out.blocked = true; continue; }
      var run = Math.max(1, (q.p.y + 0.35)*1.7);
      if(q.p.y > 0.5 && d - r < edge + run) out.slope = true;
      if(d < edge + run){ var h = q.p.y + 0.02 - (q.p.y + 0.32)*(d - edge)/run; if(h > y) y = h; }
    }
    if(def.bh && Math.hypot(x - def.bh[0]*this.mir, z - def.bh[2]) - r < 40) out.blocked = true;
    out.y = y; out.d = best; return out;
  };
  var inf = {};
  C.batch = function(x, z, glow, big){
    var k = (big ? 'far' : Math.floor(x/CELL) + ',' + Math.floor(z/CELL)) + (glow ? 'g' : ''), b = this.cells[k];
    if(!b){ b = this.cells[k] = new FK.Batch(); b.glow = glow; }
    return b;
  };
  // put one prop. o: {y (else the ground), free (no checks), flat:false (may stand on a bank), recol, sx sy sz rx rz, sink, r, pic}
  // The footprint that is checked is the model's own box (a row of circles along its longer side), or the circle o.r.
  var foot = [];
  C.put = function(name, x, z, s, ry, o){
    var m = M[name]; if(!m) return false; o = o || {}; s = s || 1; ry = ry || 0;
    var y = o.y, R = m.r*s*Math.max(o.sx || 1, o.sz || 1), i, k, occ = this.occ || (this.occ = []);
    if(!o.free){
      foot.length = 0;
      if(o.r != null) foot.push(x, z, o.r);
      else {
        var B = m.box, sx = s*(o.sx || 1), sz = s*(o.sz || 1), hx = (B[1] - B[0])/2*sx, hz = (B[3] - B[2])/2*sz, cx = (B[0] + B[1])/2*sx, cz = (B[2] + B[3])/2*sz, cs = Math.cos(ry), sn = Math.sin(ry);
        var rr = Math.max(0.3, Math.min(hx, hz)), span = Math.max(hx, hz) - rr, cnt = Math.min(12, Math.ceil(span/rr) + 1);
        for(i = 0; i < cnt; i++){ var t = cnt === 1 ? 0 : -span + 2*span*i/(cnt - 1), lx = cx + (hx >= hz ? t : 0), lz = cz + (hx >= hz ? 0 : t); foot.push(x + lx*cs + lz*sn, z - lx*sn + lz*cs, rr*1.08); }
      }
      var top = 0, slope = false;
      for(i = 0; i < foot.length; i += 3){
        this.info(foot[i], foot[i + 1], foot[i + 2], inf); if(inf.blocked) return false;
        if(inf.slope) slope = true; if(inf.y > top) top = inf.y;
        if(!o.over) for(k = 0; k < occ.length; k += 3){ var dx = foot[i] - occ[k], dz = foot[i + 1] - occ[k + 1], lim = (foot[i + 2] + occ[k + 2])*0.9; if(dx*dx + dz*dz < lim*lim) return false; }
      }
      if(slope && o.flat !== false) return false;
      if(y == null) y = top - (top > 0.05 ? 0.3 : 0);
      for(i = 0; i < foot.length; i += 3) if(foot[i + 2] >= 1.2 || foot.length > 3) occ.push(foot[i], foot[i + 1], foot[i + 2]);
    }
    if(y == null) y = 0;
    y -= o.sink == null ? 0.05 : o.sink;
    var mat = FK.modelMatrix(x, y, z, s, ry, o), big = R > 40;
    if(m.lit) this.batch(x, z, false, big).addPart(m.lit, mat, o.recol);
    if(m.glow) this.batch(x, z, true, big).addPart(m.glow, mat, o.recol);
    if(m.img){ var list = this.pics[name]; if(list){ var pi = o.pic == null ? list.length : o.pic, I = m.img, e2 = mat.elements, pos = []; for(i = 0; i < I.n; i++){ var px = I.pos[i*3], py = I.pos[i*3 + 1], pz = I.pos[i*3 + 2]; pos.push(e2[0]*px + e2[4]*py + e2[8]*pz + e2[12], e2[1]*px + e2[5]*py + e2[9]*pz + e2[13], e2[2]*px + e2[6]*py + e2[10]*pz + e2[14]); } list.push({pos:pos, uv:I.uv, idx:I.idx, pic:pi}); } }
    this.n++; this.tris += m.tris; if(FK.debug) this.list.push({n:name, x:x, z:z, r:R, y:y, free:!!o.free});
    return true;
  };
  // a fixed spot of the map (mirrored with the track); when it is taken, the nearest free spot round it
  C.land = function(name, x, z, s, ry, o){
    x *= this.mir; ry = (ry || 0)*this.mir; o = o || {};
    if(this.put(name, x, z, s, ry, o)) return {x:x, z:z};
    if(o.stay) return null;
    for(var ring = 1; ring <= 14; ring++) for(var k = 0; k < 10; k++){ var a = k/10*PI*2 + ring, xx = x + Math.cos(a)*ring*14, zz = z + Math.sin(a)*ring*14; if(this.put(name, xx, zz, s, ry, o)) return {x:xx, z:zz}; }
    return null;
  };
  // beside the road at fraction f of the lap, lat metres from the middle (+ and - are the two sides); moves outward until it fits
  C.side = function(f, lat){ return this.tr.at(f*this.tr.L, lat*this.mir, 0); };
  C.near = function(name, f, lat, s, ry, o){
    var tr = this.tr, sg = lat < 0 ? -1 : 1; o = o || {};
    for(var k = 0; k < (o.tries || 9); k++){
      var q = tr.at(f*tr.L, (lat + sg*k*3)*this.mir, 0), face = Math.atan2(-q.n.x*sg*this.mir, -q.n.z*sg*this.mir);   // face: looking at the road
      if(this.put(name, q.p.x, q.p.z, s, face + (ry || 0), o)) return q;
    }
    return null;
  };
  C.scatter = function(count, minD, maxD, R, fn){
    var tr = this.tr, rnd = this.rnd, tries = 0, made = 0, cz = tr.cz || 0;
    while(made < count && tries++ < count*24){
      var x = (rnd()*2 - 1)*R, z = (rnd()*2 - 1)*R + cz, d = tr.arena ? Math.hypot(x, z) : tr.distTo(x, z);
      if(d < minD || d > maxD) continue;
      if(fn(x, z, rnd) !== false) made++;
    }
  };
  C.finish = function(group){
    var gm = glowMat || (glowMat = new T.MeshBasicMaterial({vertexColors:true}));
    for(var k in this.cells){ var b = this.cells[k]; if(b.n) group.add(b.mesh(b.glow ? gm : null)); }
    var self = this;
    [['banner', 'banners', 4, 2], ['billboard', 'billboards', 3, 2]].forEach(function(S){
      var list = self.pics[S[0]]; if(!list.length) return;
      var pos = [], uv = [], idx = [], n = 0;
      list.forEach(function(q){ var cell = q.pic % (S[2]*S[3]), cx = cell % S[2], cy = Math.floor(cell/S[2]), i; for(i = 0; i < q.pos.length; i++) pos.push(q.pos[i]); for(i = 0; i < q.uv.length; i += 2) uv.push((cx + q.uv[i])/S[2], 1 - (cy + 1 - q.uv[i + 1])/S[3]); for(i = 0; i < q.idx.length; i++) idx.push(n + q.idx[i]); n += q.pos.length/3; });
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      group.add(new T.Mesh(g, new T.MeshBasicMaterial({map:FK.sheetTex(S[1])})));
    });
  };
  var glowMat = null, sheets = {};
  // the sheet of trackside banners (4 x 2) or billboards (3 x 2): tex/banners.webp and tex/billboards.webp when they
  // exist, otherwise cheerful stand-ins drawn here
  FK.sheetTex = function(name){
    if(sheets[name]) return sheets[name];
    if(FK.HAVE && FK.HAVE['tex/' + name]) return (sheets[name] = FK.tex('tex/' + name + '.webp', false));
    var ban = name === 'banners', cols = ban ? 4 : 3, cw = 256, ch = ban ? 128 : 256;
    var WORDS = ban ? ['GO GO GO!', 'COSMIC KART CUP', 'ZOOM!', 'STAR LAP', 'TURBO TIME', 'WHEEEE!', 'ROCKET FIZZ', 'FAST LANE'] : ['COSMIC|KART|CUP', 'GO|FELIX!', 'STAR|SNACKS', 'COMET|COLA', 'MOON|MILK', 'TURBO|TOAST'];
    var COL = [['#6a2fc0', '#9dff3b'], ['#ff7a1a', '#fff6c8'], ['#1f6fe0', '#ffd23a'], ['#d11f3a', '#ffffff'], ['#19a0a8', '#fff6c8'], ['#f2c400', '#3a1470'], ['#ff4f9a', '#ffffff'], ['#3fae3a', '#fff6c8']];
    return (sheets[name] = FK.canvasTex(cw*cols, ch*2, function(c){
      WORDS.forEach(function(w, i){
        var x = (i % cols)*cw, y = Math.floor(i/cols)*ch, cc = COL[i % COL.length], lines = w.split('|');
        c.save(); c.beginPath(); c.rect(x, y, cw, ch); c.clip();
        c.fillStyle = cc[0]; c.fillRect(x, y, cw, ch);
        c.fillStyle = 'rgba(255,255,255,.16)'; for(var k = -2; k < 10; k++){ c.beginPath(); c.moveTo(x + k*40, y + ch); c.lineTo(x + k*40 + 20, y + ch); c.lineTo(x + k*40 + 20 + ch*0.6, y); c.lineTo(x + k*40 + ch*0.6, y); c.fill(); }
        c.strokeStyle = cc[1]; c.lineWidth = 8; c.strokeRect(x + 6, y + 6, cw - 12, ch - 12);
        c.fillStyle = cc[1]; star(c, x + 30, y + 30, 14); star(c, x + cw - 30, y + ch - 30, 14);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        var fs = ban ? 34 : 52; c.font = 'italic bold ' + fs + 'px "Trebuchet MS","Segoe UI",sans-serif';
        lines.forEach(function(t, li){ var ty = y + ch/2 + (li - (lines.length - 1)/2)*fs*1.08, tw = c.measureText(t).width, k2 = Math.min(1, (cw - 44)/tw); c.save(); c.translate(x + cw/2, ty); c.scale(k2, 1); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 7; c.strokeText(t, 0, 2); c.fillStyle = cc[1]; c.fillText(t, 0, 0); c.restore(); });
        c.restore();
      });
    }));
  };
  function star(c, x, y, r){ c.beginPath(); for(var i = 0; i < 10; i++){ var a = -PI/2 + i*PI/5, rr = i % 2 ? r*0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath(); c.fill(); }

  // ---- the things beside every race track: the arch, a grandstand, tyre walls and arrows on the bends, banners and billboards
  FK.archModels = function(tr, deco, glow){   // called by the track builder in place of the plain gantry
    if(!FK.propsOK || !M.arch_post) return false;
    var o = tr.at(0, 0, 0), q0 = tr.S[0], hw = tr.hw, base = new T.Matrix4().makeBasis(q0.n, q0.u, q0.t).setPosition(o.p), m = new T.Matrix4();
    [-1, 1].forEach(function(sd){ m.makeTranslation(sd*(hw + 1.6), 0, 0).premultiply(base); deco.addPart(M.arch_post.lit, m); glow.addPart(M.arch_post.glow, m); });
    m.makeScale(tr.hw*2 + 3.2, 1, 1).premultiply(base); deco.addPart(M.arch_beam.lit, m); glow.addPart(M.arch_beam.glow, m);
    return true;
  };
  function trackside(c, tr, def){
    if(def.raised || def.nowalls || def.ground === 'none' || !def.ground) return;
    var S = tr.S, n = tr.n, L = tr.L, hw = tr.hw, edge = c.edge, i, k, mir = c.mir, rnd = c.rnd;
    function low(s, span){ for(var d = -span; d <= span; d += 5){ var q = S[tr.idxAt(s + d)]; if(q.p.y > 0.7 || q.loop || q.bridge || q.tun) return false; } return true; }
    // the grandstand beside the grid (the side away from Uncle Courtnee), or the first free place after the line
    var gsD = M.grandstand ? (M.grandstand.box[3] - M.grandstand.box[2])/2 + Math.abs(M.grandstand.box[3] + M.grandstand.box[2])/2 : 5;
    var gs = [[L - 14, 1], [L - 30, 1], [26, 1], [L - 14, -1], [44, 1], [L - 46, 1], [60, -1]];
    for(i = 0; i < gs.length; i++){
      if(!low(gs[i][0], 12)) continue;
      for(k = 0; k < 4; k++){ var q = tr.at(gs[i][0], gs[i][1]*(edge + gsD + 1.2 + k*2.5), 0); if(c.put('grandstand', q.p.x, q.p.z, 1, Math.atan2(-q.n.x*gs[i][1], -q.n.z*gs[i][1]))){ c.stand = gs[i][0]; break; } }
      if(c.stand != null) break;
    }
    // bends: a tyre wall and an arrow board on the outside of the tightest ones
    var bends = [], used = [];
    for(i = 0; i < n; i++){ var a = S[i].ac; if(a > 0.014 && a >= S[(i + 1) % n].ac && a > S[(i + n - 1) % n].ac) bends.push({i:i, a:a}); }
    bends.sort(function(x, y){ return y.a - x.a; });
    bends.forEach(function(bd){
      if(used.length >= 7) return;
      for(k = 0; k < used.length; k++){ var gap = Math.abs(used[k] - bd.i); if(Math.min(gap, n - gap) < 16) return; }
      var q = S[bd.i], out = q.curv > 0 ? -1 : 1, s = q.s; if(!low(s, 12)) return;
      used.push(bd.i);
      for(k = -3; k <= 3; k++){ var t = tr.at(s + k*2.0, out*(edge + 2.2), 0); c.put('tyres', t.p.x, t.p.z, 1.35, k, {r:1.0, over:true, recol:k % 2 ? {'#d11f3a':'#1f6fe0'} : null}); }
      var e = tr.at(s - 4, out*(edge + 5.2), 0), ry = Math.atan2(-e.t.x, -e.t.z) + (out < 0 ? PI : 0);
      c.put('arrow', e.p.x, e.p.z, 1.25, ry) || c.put('arrow', e.p.x + e.n.x*out*3, e.p.z + e.n.z*out*3, 1.25, ry);
    });
    // banners along the straighter parts, on alternating sides, and billboards further back
    var nb = 0, nB = 0, sd = 1, last = -99;
    for(var s2 = 40; s2 < L - 30 && nb < 8; s2 += 9){
      var qi = S[tr.idxAt(s2)]; if(qi.ac > 0.012 || s2 - last < 52 || !low(s2, 6)) continue;
      var t2 = tr.at(s2, sd*(edge + 3.4), 0);
      if(c.put('banner', t2.p.x, t2.p.z, 1.15, Math.atan2(-t2.n.x*sd, -t2.n.z*sd), {pic:nb})){ nb++; last = s2; sd = -sd; }
    }
    for(k = 0; k < 6; k++){
      var s3 = L*(0.08 + k*0.155) + 12, sg = k % 2 ? 1 : -1, done = false;
      for(var tryi = 0; tryi < 6 && !done; tryi++){ var t3 = tr.at(s3 + tryi*9, sg*(edge + 9 + tryi), 0), ahead = tr.at(s3 + tryi*9 - 30, 0, 0); done = c.put('billboard', t3.p.x, t3.p.z, 1, Math.atan2(ahead.p.x - t3.p.x, ahead.p.z - t3.p.z), {pic:nB}); }
      if(done) nB++;
    }
  }

  var TREE_G = [null, {'#3f9a3a':'#4aa83e', '#56b548':'#6ac24e', '#4aa83e':'#3f9a3a'}, {'#3f9a3a':'#2f8a4a', '#56b548':'#3f9a3a', '#4aa83e':'#56b548'}];
  var BUSH_C = [null, {'#ff7ab8':'#ffd23a'}, {'#ff7ab8':'#ffffff', '#3f9a3a':'#2f8a4a'}, {'#ff7ab8':'#8e5bd6'}, {'#ff7ab8':'#ff5a3a', '#56b548':'#3f9a3a'}];
  var GLOWS = ['#5dd6ff', '#b05cff', '#ff5ca8', '#5dff9a'];
  function pick(a, r){ return a[Math.floor(r()*a.length) % a.length]; }
  function trees(c, n, minD, maxD, R, s0, s1){ c.scatter(n, minD, maxD, R, function(x, z, r){ return c.put('tree', x, z, s0 + r()*s1, r()*6, {flat:false, recol:pick(TREE_G, r)}); }); }
  function bushes(c, n, minD, maxD, R){ c.scatter(n, minD, maxD, R, function(x, z, r){ return c.put('bush', x, z, 0.8 + r()*0.7, r()*6, {flat:false, recol:pick(BUSH_C, r)}); }); }
  function rocks(c, n, minD, maxD, R, name, s0, s1, recol){ c.scatter(n, minD, maxD, R, function(x, z, r){ return c.put(name, x, z, s0 + r()*s1, r()*6, {flat:false, recol:recol, sink:0.15}); }); }
  function fenceBox(b, x0, z0, x1, z1, col){ var P = FK.props; P.fence(b, x0, z0, x1, z0, col); P.fence(b, x1, z0, x1, z1, col); P.fence(b, x1, z1, x0, z1, col); P.fence(b, x0, z1, x0, z0, col); }
  function picket(c, x0, z0, x1, z1, recol){ var Lr = Math.hypot(x1 - x0, z1 - z0), np = Math.max(1, Math.round(Lr/6)), ry = Math.atan2(-(z1 - z0), x1 - x0); for(var i = 0; i < np; i++){ var f = (i + 0.5)/np; c.put('fence', x0 + (x1 - x0)*f, z0 + (z1 - z0)*f, 1, ry, {sx:Lr/np/6, r:1.2, recol:recol}); } }
  function sky(c, name, x, y, z, s, o){ o = o || {}; o.free = true; o.y = y; o.sink = 0; return c.put(name, x*c.mir, z, s, o.ry || 0, o); }

  // b and g: the plain merged batches (lit and glowing) for the few shapes that are still built in code
  var THEME = {
    backyard:function(c, tr, b, g, rnd, own){
      var hs = c.land('house', 6, 0, 1.3, 0.2, {r:21});
      if(own){
        // the garden sprinkler beside the wet bit of road, with its arcs of water
        [0.21, 0.24].forEach(function(f, i){ var sgn = (i ? 1 : -1), o = c.side(f, sgn*(tr.hw + 3)), nx = o.n.x*c.mir, nz = o.n.z*c.mir; c.put('sprinkler', o.p.x, o.p.z, 1, i*2, {free:true, y:o.p.y}); for(var k = 0; k < 9; k++){ var a = k/8*PI - PI/2; g.sph(0.28, o.p.x - nx*sgn*Math.sin(a + PI/2)*7*k/8, 0.8 + Math.cos(a)*4.2, o.p.z - nz*sgn*Math.sin(a + PI/2)*7*k/8, k % 2 ? '#bfeaff' : '#7fd0ff', 1, 1, true); } });
        // deck rails where the road goes over the deck
        for(var f = 0.405; f < 0.49; f += 0.012){ [-1, 1].forEach(function(sd){ var o = c.side(f, sd*(tr.hw + 1.4)); b.box(0.4, 2.2, 0.4, o.p.x, o.p.y + 1.1, o.p.z, '#8a5a2c'); }); }
      }
      c.near('picnic', 0.445, tr.hw + 12, 1.1, 0.4);
      c.near('swing', 0.62, -17, 1.1, 0);
      c.near('grill', 0.47, tr.hw + 12, 1.3, 2.4);
      c.near('trampoline', 0.7, 16, 1.2, 0);
      c.near('doghouse', 0.03, tr.hw + 14, 1.3, 0.5);
      c.near('picnic', 0.9, -(tr.hw + 12), 1.1, 1.2);
      if(hs){ var ry = 0.2*c.mir, cs = Math.cos(ry)*1.3, sn = Math.sin(ry)*1.3, w = function(lx, lz){ return [hs.x + lx*cs + lz*sn, hs.z - lx*sn + lz*cs]; };   // a picket fence round the front garden
        [[-16, 13, 17, 13], [17, 13, 17, 1], [-16, 13, -16, 8]].forEach(function(q){ var p0 = w(q[0], q[1]), p1 = w(q[2], q[3]); picket(c, p0[0], p0[1], p1[0], p1[1], {'#a8733f':'#f4f4f4'}); }); }
      if(own){ var R = 135; fenceBox(b, -R, -R + 20, R, R, '#a8733f'); }
      trees(c, own ? 26 : 34, tr.hw + 12, own ? 60 : 90, own ? 128 : 220, 1.2, 0.8);
      bushes(c, own ? 40 : 30, tr.hw + 8, 40, own ? 122 : 220);
    },
    playground:function(c, tr, b, g, rnd, own){
      var o = c.side(0.64, -(tr.hw + 15)), ry = Math.atan2(o.n.x*c.mir, o.n.z*c.mir);
      c.put('playtower', o.p.x, o.p.z, 1, ry, {y:0, flat:false, r:6});
      if(own) for(var f = 0.66; f < 0.735; f += 0.01){ [-1, 1].forEach(function(sd){ var q = c.side(f, sd*(tr.hw + 1.2)); b.box(0.5, 1.6, 2.6, q.p.x, q.p.y + 0.8, q.p.z, '#ff7a1a', Math.atan2(q.t.x, q.t.z)); }); }
      c.near('swing', 0.12, -18, 1.25, 0, {recol:{'#f2c400':'#1f6fe0', '#d11f3a':'#f2c400', '#1f6fe0':'#d11f3a'}});
      c.near('seesaw', 0.45, -16, 1.1, 0.5);
      c.near('climber', 0.33, 22, 1, 0);
      c.near('merrygo', 0.2, 17, 1.1, 0);
      c.near('springer', 0.52, 15, 1.2, 0.4); c.near('springer', 0.535, 15, 1.2, -0.5, {recol:{'#8e5bd6':'#ff7a1a'}});
      c.near('bench', 0.05, tr.hw + 9, 1.1, 0); c.near('bench', 0.38, -(tr.hw + 9), 1.1, 0); c.near('bench', 0.97, -(tr.hw + 9), 1.1, 0);
      c.near('trampoline', 0.78, -(tr.hw + 12), 1.2, 0);
      [0.84, 0.87, 0.9].forEach(function(f2, i2){ var sd = i2 % 2 ? 1 : -1; c.near('sandcastle', f2, sd*(tr.hw + 8), 1.1, i2); c.near('bucket', f2 + 0.012, sd*(tr.hw + 7), 1.3, i2*2, {recol:i2 % 2 ? {'#1f6fe0':'#d11f3a', '#d11f3a':'#3fae3a'} : null}); });
      trees(c, 30, tr.hw + 12, 300, 220, 1.4, 1.0);
      bushes(c, 30, tr.hw + 7, 30, 150);
      if(own) fenceBox(b, -150, -110, 150, 150, '#f4f4f4');
    },
    pizza:function(c, tr, b, g, rnd, own){
      var SC = [null, {'#d11f3a':'#1f6fe0'}, {'#d11f3a':'#3fae3a'}, {'#d11f3a':'#ff7a1a'}];
      sky(c, 'oven', 30, 0, -150, 1); b.box(260, 3, 14, 0, -1.5, 160, '#8a5a2c');   // the oven at the back, the edge of the counter in front
      c.scatter(4, tr.hw + 22, 90, 122, function(x, z, r){ return c.put('pizza', x, z, 0.8 + r()*0.35, r()*6, {sink:0}); });
      c.scatter(2, tr.hw + 30, 100, 122, function(x, z, r){ return c.put('pizzabox', x, z, 0.9 + r()*0.2, r()*6, {sink:0}); });
      c.scatter(8, tr.hw + 8, 60, 150, function(x, z, r){ return c.put('soda', x, z, 0.9 + r()*0.4, r()*6, {recol:pick(SC, r), sink:0}); });
      c.scatter(9, tr.hw + 6, 45, 150, function(x, z, r){ return c.put('shaker', x, z, 0.9 + r()*0.3, r()*6, {recol:r() < 0.5 ? {'#f2e6b8':'#c8502e'} : null, sink:0}); });
      c.scatter(3, tr.hw + 10, 70, 150, function(x, z, r){ return c.put('napkins', x, z, 1, r()*6, {sink:0}); });
      c.scatter(2, tr.hw + 14, 80, 150, function(x, z, r){ return c.put('rollingpin', x, z, 1, r()*6, {sink:0}); });
      c.scatter(34, tr.hw + 5, 100, 170, function(x, z, r){ return c.put(pick(['tomato', 'olive', 'pepper', 'mushroomslice', 'olive', 'tomato'], r), x, z, 0.7 + r()*0.7, r()*6, {sink:0.02}); });
    },
    dino:function(c, tr, b, g, rnd, own){
      c.near('skull', 0.06, -30, 1.3, 0.5, {r:9}); c.near('skull', 0.7, 26, 0.85, -0.6, {r:6});
      for(var i = 0; i < 5; i++) c.land('ribs', -18 + i*10, 30 + Math.sin(i*0.9)*4, 1.5, PI/2 + (i % 2)*0.2, {stay:true, r:5});
      c.near('tent', 0.42, tr.hw + 14, 1, 0, {r:6}); c.near('tent', 0.93, tr.hw + 14, 1, 0.4, {r:6});
      c.near('digkit', 0.44, tr.hw + 10, 1.2, 1); c.near('digkit', 0.25, -(tr.hw + 10), 1.2, 2); c.near('digkit', 0.78, -(tr.hw + 10), 1.2, 0);
      c.scatter(5, tr.hw + 8, 50, 160, function(x, z, r){ return c.put('ammonite', x, z, 1 + r()*0.5, r()*6); });
      c.scatter(20, tr.hw + 7, 40, 160, function(x, z, r){ return c.put('bone', x, z, 0.7 + r()*0.8, r()*6, {flat:false}); });
      c.scatter(30, tr.hw + 8, 90, 180, function(x, z, r){ return c.put('cactus', x, z, 0.9 + r()*0.7, r()*6, {flat:false}); });
      rocks(c, 30, tr.hw + 7, 60, 170, 'rock', 0.8, 1.6);
      c.scatter(12, tr.hw + 40, 150, 230, function(x, z, r){ return c.put('mesa', x, z, 0.9 + r()*0.9, r()*6, {sy:0.6 + r()*0.9}); });
    },
    pirate:function(c, tr, b, g, rnd, own){
      var grey = {'#c98f5a':'#9a9da4', '#b98350':'#8a8d94'}, sx = 150*c.mir, w = own ? tr.at(0.345*tr.L, 0, 0) : null;
      if(own){
        // the cove: sea out to one side, and the lagoon the road wades through
        var sea = new T.Mesh(new T.CircleGeometry(170, 30), new T.MeshLambertMaterial({color:'#2aa7d9', transparent:true, opacity:0.88})); sea.rotation.x = -PI/2; sea.position.set(sx, 0.1, 70); tr.group.add(sea);
        var sea2 = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshLambertMaterial({color:'#3fc0e8', transparent:true, opacity:0.8})); sea2.rotation.x = -PI/2; sea2.position.set(w.p.x, 0.07, w.p.z); tr.group.add(sea2);
        // the wreck: masts, a crow's nest and a torn sail over the tunnel, a bow sticking out
        var m = tr.at(0.6*tr.L, 0, 0), ry = Math.atan2(m.t.x, m.t.z);
        [-10, 8].forEach(function(dz, i){ var x = m.p.x + m.t.x*dz, z = m.p.z + m.t.z*dz; b.cyl(0.6, 22, x, 19, z, '#6b4020', 0, 0, 0, 'cyl6'); b.box(12, 0.5, 0.5, x, 22, z, '#6b4020', ry + PI/2); b.box(10, 7, 0.2, x, 18, z, i ? '#e8dcc0' : '#d8ccb0', ry + PI/2); b.cyl(1.4, 1, x, 27, z, '#8a5630'); });
        g.box(2.6, 1.8, 0.2, m.p.x + m.t.x*8, 31, m.p.z + m.t.z*8, '#22262c', ry + PI/2);
        b.add('cone', 6, 14, 5, m.p.x + m.t.x*26 + m.n.x*10, 4, m.p.z + m.t.z*26 + m.n.z*10, '#7a4a26', PI/2 - 0.3, ry, 0);
        // dock posts with rope lights along the first stretch
        for(var f = 0.02; f < 0.26; f += 0.02){ [-1, 1].forEach(function(sd){ var q = c.side(f, sd*(tr.hw + 1.6)); b.cyl(0.5, 3, q.p.x, q.p.y + 1.2, q.p.z, '#6b4020', 0, 0, 0, 'cyl6'); if(Math.round(f*50) % 2) g.sph(0.35, q.p.x, q.p.y + 3, q.p.z, '#ffc24a', 1, 1, true); }); }
      }
      function dry(x, z, r){ return !own || (Math.hypot(x - sx, z - 70) > 172 + r && Math.hypot(x - w.p.x, z - w.p.z) > 62 + r); }
      if(own){
        // the ship lies at anchor out in the cove, a lighthouse on its rock behind it, a rowing boat near the shore
        var spots = [[236, 60, -1.2], [215, 150, -2.0], [250, -30, -0.7]], shipped = false;
        spots.forEach(function(q){ if(!shipped && tr.distTo(q[0]*c.mir, q[1]) > 70){ shipped = sky(c, 'ship', q[0], -0.3, q[1], 1.5, {ry:q[2]*c.mir}); } });
        [[292, 110], [280, -40]].some(function(q){ return tr.distTo(q[0]*c.mir, q[1]) > 60 && sky(c, 'lighthouse', q[0], 0.4, q[1], 1.6); });
      }
      c.near('chest', 0.72, tr.hw + 9, 1.3, 0);
      c.near('cannon', 0.12, -(tr.hw + 9), 1.4, 0.3); c.near('cannon', 0.14, -(tr.hw + 9), 1.4, -0.2); c.near('cannon', 0.8, tr.hw + 9, 1.4, 0.2);
      c.near('anchor', 0.5, -(tr.hw + 9), 1.3, 0.4, {rz:0.5, sink:0.5}); c.near('anchor', 0.95, tr.hw + 9, 1.3, -0.4, {rz:-0.45, sink:0.5});
      c.near('rowboat', 0.42, tr.hw + 10, 1.4, 1.1); c.near('rowboat', 0.67, -(tr.hw + 10), 1.4, 0.4, {rz:0.3});
      c.scatter(34, tr.hw + 9, 80, 170, function(x, z, r){ var s = 1.2 + r()*0.7; return dry(x, z, 3*s) && c.put('palm', x, z, s, r()*6, {flat:false}); });
      c.scatter(26, tr.hw + 6, 40, 160, function(x, z, r){ if(!dry(x, z, 2)) return false; return r() < 0.5 ? c.put('barrel', x, z, 0.9 + r()*0.3, r()*6) : c.put('rock', x, z, 0.8 + r(), r()*6, {flat:false, recol:grey, sink:0.15}); });
      if(own) c.scatter(6, tr.hw + 30, 200, 240, function(x, z, r){ if(Math.hypot(x - sx, z - 70) < 190) return false; b.add('sphLo', 26 + r()*20, 14 + r()*14, 24 + r()*16, x, 0, z, '#7a9a6a', 0, r()*6, 0); });
    },
    volcano:function(c, tr, b, g, rnd, own){
      var vx = 0, vz = 5, away = function(x, z, r){ return Math.hypot(x - vx, z - vz) > r; };
      if(own) sky(c, 'volcano', 0, 0, 5, 1);
      else { var vs = c.land('volcano', 0, 5, 0.62, 0, {r:44, y:0, flat:false}); if(vs){ vx = vs.x; vz = vs.z; } else vx = 1e6; }
      var keep = own ? 72 : 46;
      c.scatter(14, tr.hw + 10, 60, 170, function(x, z, r){ return away(x, z, keep + 6) && c.put('lavapool', x, z, 0.7 + r()*0.8, r()*6, {sink:0}); });
      c.scatter(44, tr.hw + 7, 70, 180, function(x, z, r){ return away(x, z, keep) && c.put('lavarock', x, z, 0.8 + r()*1.5, r()*6, {flat:false, sink:0.2}); });
      c.scatter(16, tr.hw + 9, 80, 180, function(x, z, r){ return away(x, z, keep) && c.put('spire', x, z, 0.7 + r()*0.9, r()*6, {flat:false, sink:0.3}); });
      c.scatter(18, tr.hw + 9, 60, 175, function(x, z, r){ return away(x, z, keep) && c.put('deadtree', x, z, 1 + r()*0.8, r()*6, {flat:false}); });
      c.scatter(10, tr.hw + 9, 50, 170, function(x, z, r){ return away(x, z, keep) && c.put('vent', x, z, 0.9 + r()*0.7, r()*6, {flat:false, sink:0.2}); });
      c.scatter(14, tr.hw + 8, 50, 170, function(x, z, r){ return away(x, z, keep) && c.put('shard', x, z, 0.8 + r()*0.9, r()*6, {flat:false, sink:0.2}); });
      if(own) for(var f = 0.03; f < 1; f += 0.06){ var o = c.side(f, (tr.hw + 5)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.4, 2.4, o.p.x, o.p.y + 1.2, o.p.z, '#4a3630', 0, 0, 0, 'cyl6'); g.cone(0.6, 1.4, o.p.x, o.p.y + 3, o.p.z, '#ffb02e'); }   // torches
    },
    blizzard:function(c, tr, b, g, rnd, own){
      var lk = own ? tr.at(0.64*tr.L, 0, 0) : null, lx = lk ? lk.p.x : 1e6, lz = lk ? lk.p.z - 14 : 0, dry = function(x, z, r){ return Math.hypot(x - lx, z - lz) > 48 + r; };
      if(own){ var pond = new T.Mesh(new T.CircleGeometry(46, 26), new T.MeshLambertMaterial({color:'#9fd8f2'})); pond.rotation.x = -PI/2; pond.position.set(lx, 0.08, lz); tr.group.add(pond); }
      c.near('cabin', 0.83, tr.hw + 14, 1, 0.3, {r:7}); c.near('sled', 0.835, tr.hw + 9, 1.3, 1.2);
      c.near('igloo', 0.5, -(tr.hw + 14), 1, 0.2, {r:7}); c.near('igloo', 0.1, tr.hw + 16, 0.8, -0.4, {r:6});
      c.near('skisign', 0.02, tr.hw + 7, 1.3, 0); c.near('skisign', 0.3, -(tr.hw + 7), 1.3, 0); c.near('skisign', 0.74, tr.hw + 7, 1.3, 0);
      c.scatter(90, tr.hw + 10, 220, 220, function(x, z, r){ var s = 1.2 + r()*1.1; return dry(x, z, 3) && c.put('pine', x, z, s, r()*6, {flat:false, sink:0.2}); });
      c.scatter(8, tr.hw + 10, 40, 150, function(x, z, r){ return dry(x, z, 2) && c.put('snowman', x, z, 1 + r()*0.5, Math.atan2(-x, -z) + r() - 0.5); });
      c.scatter(16, tr.hw + 9, 70, 170, function(x, z, r){ return dry(x, z, 3) && c.put('icespike', x, z, 0.7 + r()*0.9, r()*6, {flat:false, sink:0.2}); });
      c.scatter(22, tr.hw + 9, 60, 170, function(x, z, r){ return dry(x, z, 3) && c.put('snowrock', x, z, 0.8 + r()*1.3, r()*6, {flat:false, sink:0.15}); });
      [[-190, -150, 0.9], [-60, -230, 1.15], [120, -220, 1.0], [230, -90, 0.85], [-240, 20, 0.72]].forEach(function(q, i){ if(own || tr.distTo(q[0]*c.mir, q[1]) > 110) sky(c, 'peak', q[0], 0, q[1], q[2], {ry:i*1.3}); });
      if(own) for(var f = 0.05; f < 1; f += 0.08){ var o = c.side(f, (tr.hw + 5.4)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.1, 3.4, o.p.x, o.p.y + 1.7, o.p.z, '#8a5a2c', 0, 0, 0, 'cyl6'); b.box(1.6, 1, 0.1, o.p.x + 0.8, o.p.y + 3, o.p.z, f*100 % 16 < 8 ? '#ff7a1a' : '#d11f3a'); }   // slalom flags
    },
    cave:function(c, tr, b, g, rnd, own){
      function glo(r){ var k = pick(GLOWS, r); return {'#5dd6ff':k, '#b05cff':k, '#5dff9a':pick(GLOWS, r), '#ff5ca8':k}; }
      c.scatter(34, tr.hw + 7, 60, 170, function(x, z, r){ return c.put('mushroom', x, z, 0.8 + r()*1.8, r()*6, {flat:false, recol:glo(r)}); });
      c.scatter(26, tr.hw + 6, 50, 170, function(x, z, r){ return c.put('mushrooms', x, z, 0.8 + r()*1.2, r()*6, {flat:false, recol:glo(r)}); });
      c.scatter(54, tr.hw + 6, 80, 180, function(x, z, r){ return c.put('crystals', x, z, 0.8 + r()*1.5, r()*6, {flat:false, recol:glo(r), sink:0.2}); });
      c.scatter(60, tr.hw + 8, 110, 200, function(x, z, r){ return c.put('stalagmite', x, z, 0.6 + r()*1.3, r()*6, {flat:false, sink:0.3}); });
      c.scatter(8, tr.hw + 8, 50, 170, function(x, z, r){ return c.put('geode', x, z, 0.9 + r()*0.8, r()*6, {recol:glo(r)}); });
      c.near('minecart', 0.15, tr.hw + 9, 1.2, PI/2); c.near('minecart', 0.52, -(tr.hw + 9), 1.2, PI/2); c.near('minecart', 0.8, tr.hw + 9, 1.2, PI/2);
      for(var f = 0.04; f < 1; f += 0.09){ var sd = Math.round(f*100) % 2 ? 1 : -1; c.near('lantern', f, sd*(tr.hw + 7), 1.3, PI/2, {tries:2}); }
      // big rock walls far out, stalactites hanging overhead and the roof
      for(var i = 0; i < 26; i++){ var a = i/26*PI*2, R = 205 + (i % 3)*14; sky(c, 'cavewall', Math.cos(a)*R, 0, Math.sin(a)*R + 15, 0.78, {ry:a*3, recol:i % 2 ? null : {'#2f1c54':'#3a2462'}}); }
      for(i = 0; i < 40; i++){ var x = (rnd()*2 - 1)*170, z = (rnd()*2 - 1)*170 + 15, s2 = 0.8 + rnd()*1.3; sky(c, 'stalactite', x, 62.5, z, s2, {ry:rnd()*6, recol:glo(rnd)}); }
      b.box(600, 2, 600, 0, 63, 15, '#24143f');
    },
    factory:function(c, tr, b, g, rnd, own){
      var CR = [null, {'#c98a4b':'#1f6fe0', '#8a5a2c':'#164a9a'}, {'#c98a4b':'#f2b800', '#8a5a2c':'#a87a00'}, {'#c98a4b':'#d11f3a', '#8a5a2c':'#8a1426'}], DR = [null, {'#d11f3a':'#1f6fe0', '#8a1a26':'#164a9a'}, {'#d11f3a':'#f2b800', '#8a1a26':'#a87a00'}, {'#d11f3a':'#3fae3a', '#8a1a26':'#2a7a2a'}];
      c.scatter(12, tr.hw + 8, 50, 170, function(x, z, r){ return c.put('robotarm', x, z, 1.2 + r()*0.6, r()*6); });
      c.scatter(12, tr.hw + 7, 40, 160, function(x, z, r){ return c.put('robot', x, z, 1 + r()*0.5, r()*6, {recol:pick([null, {'#e9edf2':'#ffd23a'}, {'#e9edf2':'#9fe0ff'}], r)}); });
      c.scatter(40, tr.hw + 6, 60, 170, function(x, z, r){ var s = 1 + r()*1.2, rc = pick(CR, r), ry = r()*3; if(!c.put('crate', x, z, s, ry, {recol:rc})) return false; if(r() < 0.35) c.put('crate', x, z, s*0.75, ry + 0.5, {free:true, y:s*2, recol:pick(CR, r)}); });
      c.scatter(22, tr.hw + 6, 60, 170, function(x, z, r){ return c.put('drum', x, z, 0.9 + r()*0.4, r()*6, {recol:pick(DR, r)}); });
      c.scatter(8, tr.hw + 12, 100, 180, function(x, z, r){ return c.put('gear', x, z, 1 + r()*0.7, r()*6); });
      c.scatter(7, tr.hw + 10, 90, 180, function(x, z, r){ return c.put('tank', x, z, 1 + r()*0.8, r()*6, {recol:pick([null, {'#9fb4c8':'#e8dcc0'}, {'#9fb4c8':'#c8502e'}], r)}); });
      c.scatter(8, tr.hw + 10, 80, 180, function(x, z, r){ return c.put('pipes', x, z, 1 + r()*0.5, r()*6, {r:7.5}); });
      c.scatter(6, tr.hw + 7, 45, 170, function(x, z, r){ return c.put('panel', x, z, 1.3, Math.atan2(-x, -z)); });
      c.scatter(4, tr.hw + 8, 50, 170, function(x, z, r){ return c.put('forklift', x, z, 1.3, r()*6); });
      if(own){
        // the factory walls, windows and roof beams (no walls when the painted factory hall, tex/sky-factory.webp, is the view)
        if(!(FK.HAVE && FK.HAVE['tex/sky-factory'])) [[0, -175, 0], [0, 205, 0], [-215, 15, PI/2], [215, 15, PI/2]].forEach(function(q){ b.box(440, 60, 4, q[0], 30, q[1], '#5a6a86', q[2]); for(var k = -4; k <= 4; k++) g.box(22, 12, 0.6, q[0] + (q[2] ? (q[0] > 0 ? -2.4 : 2.4) : k*44), 34, q[1] + (q[2] ? k*40 : (q[1] > 0 ? -2.4 : 2.4)), '#bfe6ff', q[2]); });
        for(var i = -3; i <= 3; i++){ b.box(440, 2, 3, 0, 58, 15 + i*55, '#3a4660'); if(i % 2 === 0) for(var k2 = -3; k2 <= 3; k2++) g.box(8, 0.6, 3, k2*55, 56.6, 15 + i*55, '#fff6c8'); }
        // belt rollers beside the conveyor stretches
        [[0.03, 0.1], [0.64, 0.69]].forEach(function(rg){ for(var f = rg[0]; f < rg[1]; f += 0.008){ [-1, 1].forEach(function(sd){ var o = c.side(f, sd*(tr.hw + 1.9)); b.add('cyl6', 0.7, 0.8, 0.7, o.p.x, o.p.y + 0.7, o.p.z, '#f2b800', PI/2, Math.atan2(o.n.x, o.n.z), 0); }); } });
      }
    },
    launch:function(c, tr, b, g, rnd, own){
      var pad = c.land('gantry', 34, -15, 1, PI/2, {r:24});   // the tower with the rocket on its pad beside it
      if(pad){ var a = (PI/2)*c.mir, px = pad.x - Math.cos(a)*9, pz = pad.z + Math.sin(a)*9; c.put('rocket', px, pz, 2.7, 0.4, {free:true, y:1.2}); }
      c.land('tower', -20, 60, 1, 0, {r:6}); c.land('hangar', 62, -2, 1, -0.6, {r:14}); c.land('fueltank', -42, 22, 1.1, 0.5, {r:9}); c.land('fueltank', 74, 84, 1.1, 2, {r:9});
      [[-40, 20], [70, 80], [-110, 60], [100, -90]].forEach(function(q, i){ c.land('dish', q[0] + 14, q[1] + 10, 1 + (i % 2)*0.3, i*1.4, {r:5}); });
      c.near('windsock', 0.05, tr.hw + 8, 1.3, 0); c.near('windsock', 0.55, -(tr.hw + 8), 1.3, 0);
      for(var f = 0.06; f < 1; f += 0.125){ var sd = Math.round(f*100) % 2 ? 1 : -1; c.near('floodlight', f, sd*(tr.hw + 9), 1, 0, {tries:3, flat:false}); }
      if(own){
        for(f = 0.02; f < 1; f += 0.035){ var o = c.side(f, (tr.hw + 5.6)*(Math.round(f*100) % 2 ? 1 : -1)); FK.props.lamp(b, g, o.p.x, o.p.z, o.p.y, Math.round(f*200) % 3 ? '#9dff3b' : '#5dd6ff'); }
        // lights up the launch ramp, pointing at the sky
        for(f = 0.8; f < 0.925; f += 0.012){ [-1, 1].forEach(function(sd2){ var q = c.side(f, sd2*(tr.hw + 1.5)); g.sph(0.45, q.p.x, q.p.y + 1.3, q.p.z, '#ff7a1a', 1, 1, true); }); }
      }
      var CR = [{'#c98a4b':'#f2b800', '#8a5a2c':'#a87a00'}, {'#c98a4b':'#8d96a4', '#8a5a2c':'#5a626c'}];
      c.scatter(30, tr.hw + 8, 60, 170, function(x, z, r){ return r() < 0.5 ? c.put('crate', x, z, 1 + r(), r()*3, {recol:pick(CR, r)}) : c.put('drum', x, z, 1 + r()*0.4, r()*6); });
      trees(c, 30, tr.hw + 30, 300, 230, 1.5, 1.0);
    },
    moon:function(c, tr, b, g, rnd, own){
      // the home world and a ringed neighbour in the sky
      sky(c, 'earth', -260, 130, -200, 1, {ry:0.6, rx:0.3}); sky(c, 'ringplanet', 250, 60, 120, 2.6, {rx:0.35, rz:0.25});
      c.scatter(36, tr.hw + 10, 90, 180, function(x, z, r){ return c.put('crater', x, z, 0.6 + r()*1.4, r()*6, {sink:0.1}); });
      rocks(c, 50, tr.hw + 8, 100, 190, 'moonrock', 0.8, 2.0);
      if(own) tr.jumps.forEach(function(ju){ var o = tr.at(ju.s + 16, 0, 0); c.put('crater', o.p.x + o.n.x*(tr.hw + 14), o.p.z + o.n.z*(tr.hw + 14), 1.5, 0, {sink:0.1}); c.put('crater', o.p.x - o.n.x*(tr.hw + 14), o.p.z - o.n.z*(tr.hw + 14), 1.3, 1, {sink:0.1}); });
      var d = c.near('dome', 0.03, -(tr.hw + 24), 1.05, 0, {r:13});
      if(d){ var q = c.side(0.03, -(tr.hw + 24)); c.near('dome', 0.075, -(tr.hw + 22), 0.6, 0.3, {r:8}); c.near('solar', 0.11, -(tr.hw + 14), 1.2, 0.2, {r:8}); }
      c.near('flag', 0.52, tr.hw + 8, 1.2, PI/2);
      c.near('lander', 0.75, -(tr.hw + 14), 1.3, 0.6, {r:7}); c.near('rover', 0.4, tr.hw + 10, 1.3, 2.2); c.near('rover', 0.9, tr.hw + 10, 1.3, 0.7);
      c.near('antenna', 0.2, tr.hw + 9, 1.2, 0); c.near('antenna', 0.62, -(tr.hw + 9), 1.2, 0); c.near('solar', 0.3, -(tr.hw + 12), 1.2, 0, {r:8});
      c.near('dome', 0.58, tr.hw + 22, 0.7, -0.3, {r:9});
      if(own) for(var f = 0.02; f < 1; f += 0.05){ var o = c.side(f, (tr.hw + 5.6)*(Math.round(f*100) % 2 ? 1 : -1)); b.cyl(0.14, 2, o.p.x, o.p.y + 1, o.p.z, '#8d96a4', 0, 0, 0, 'cyl6'); g.sph(0.4, o.p.x, o.p.y + 2.2, o.p.z, '#5dd6ff', 1, 1, true); }
    },
    cosmic:function(c, tr, b, g, rnd, own){
      sky(c, 'ringplanet', -230, 70, -170, 4.6, {rx:0.4, rz:0.3}); sky(c, 'planet', 250, 20, 80, 3.4, {rx:0.2, rz:0.35, recol:{'#e8a04a':'#3f7fe0', '#d98a3a':'#2f6ad0', '#f0b868':'#6aa0f0', '#c9783a':'#2a55c8', '#f0c888':'#8fc0ff', '#c8502e':'#ffffff'}});
      sky(c, 'moonlet', 60, -70, 260, 5.2); sky(c, 'planet', -80, 100, 260, 1.6, {rz:0.5}); sky(c, 'moonlet', 190, 120, -200, 1.2, {recol:{'#9a6ad8':'#5dd65a', '#7a4ab8':'#3fae3a'}});
      var i, a, r, x, y, z;
      function clear(x, y, z, rad){ return !(tr.distTo(x, z) < tr.hw + 12 + rad && y > -8 - rad && y < 40 + rad); }
      for(i = 0; i < 54; i++){ a = rnd()*PI*2; r = 80 + rnd()*220; y = -30 + rnd()*90; x = Math.cos(a)*r; z = Math.sin(a)*r; var s = 0.8 + rnd()*1.6; if(clear(x, y, z, 3*s)) c.put(i % 2 ? 'asteroid' : 'asteroid2', x, z, s, rnd()*6, {free:true, y:y, sink:0, rx:rnd()*6, rz:rnd()*6}); }
      for(i = 0; i < 46; i++){ a = rnd()*PI*2; r = 60 + rnd()*210; y = -20 + rnd()*100; x = Math.cos(a)*r; z = Math.sin(a)*r; if(clear(x, y, z, 2)) c.put('star', x, z, 0.8 + rnd()*0.8, rnd()*6, {free:true, y:y, sink:0, rz:rnd()*6, recol:{'#fff6a0':pick(['#fff6a0', '#a0e8ff', '#ffb0e0', '#9dff3b'], rnd)}}); }
      [[-150, 34, 120, 1.0], [170, 46, -140, 0.8]].forEach(function(q, k){ if(clear(q[0]*c.mir, q[1], q[2], 26)) sky(c, 'station', q[0], q[1], q[2], q[3], {rx:0.5 + k*0.4, rz:0.3, ry:k}); });
      [[40, 44, -150], [-190, 30, -40], [150, 50, 150], [-40, 60, 170], [200, 36, -20]].forEach(function(q, k){ if(clear(q[0]*c.mir, q[1], q[2], 8)) sky(c, 'satellite', q[0], q[1], q[2], 1.3, {ry:k*1.3, rz:0.3 + k*0.2}); });
      [[-110, 60, -180, 0.8], [220, 80, 60, -2.2], [-40, 90, 230, 2.6]].forEach(function(q, k){ if(clear(q[0]*c.mir, q[1], q[2], 14)) sky(c, 'comet', q[0], q[1], q[2], 1.6, {ry:q[3]*c.mir, rx:-0.2}); });
      [[90, 48, -170, 0.5], [-200, 40, 110, 2]].forEach(function(q, k){ if(clear(q[0]*c.mir, q[1], q[2], 8)) sky(c, 'ufo', q[0], q[1], q[2], 1.4, {ry:q[3], rz:0.2}); });
    },
    // ---- arenas
    driveway:function(c, tr, b, g){
      c.put('house', -4, -62, 1, 0, {free:true});
      for(var i = 0; i < 16; i++){ var a = i/16*PI*2; c.put('tree', Math.cos(a)*78, Math.sin(a)*66 + (Math.sin(a) < -0.5 ? -34 : 0), 1.5 + (i % 3)*0.4, i, {free:true, recol:TREE_G[i % 3]}); }
      for(i = 0; i < 12; i++){ var a2 = i/12*PI*2 + 0.2; c.put('bush', Math.cos(a2)*62, Math.sin(a2)*50 + (Math.sin(a2) < -0.5 ? -8 : 0), 1 + (i % 3)*0.3, i, {recol:BUSH_C[i % 5]}); }
      b.cyl(0.2, 6, 40, 3, -38, '#22262c', 0, 0, 0, 'cyl6'); b.box(3.2, 2.2, 0.2, 40, 6.4, -37.4, '#f4f4f4'); b.add('tor', 0.7, 0.7, 0.7, 40, 5.6, -36.6, '#e07a22', PI/2, 0, 0);   // basketball hoop
      c.put('grill', 56, 20, 1.3, 2); c.put('picnic', -58, 18, 1.1, 0.4); c.put('doghouse', 58, -8, 1.3, -1.2); c.put('trampoline', -60, -6, 1.2, 0);
    },
    pan:function(c, tr, b, g){
      b.cyl(47, 3, 0, -1.6, 0, '#3a3f48'); b.box(30, 2, 7, 60, -1.2, 0, '#3a3f48');   // the pan and its handle
      var SC = [null, {'#d11f3a':'#1f6fe0'}, {'#d11f3a':'#3fae3a'}];
      for(var i = 0; i < 9; i++){ var a = i/9*PI*2 + 0.3, R = 70 + (i % 3)*10; if(i % 3 === 0) c.put('soda', Math.cos(a)*R, Math.sin(a)*R, 1.5, i, {free:true, recol:SC[i/3 | 0]}); else c.put('shaker', Math.cos(a)*R, Math.sin(a)*R, 1.8, i, {free:true, recol:i % 2 ? null : {'#f2e6b8':'#c8502e'}}); }
      c.put('pizza', -98, -44, 1.3, 1, {free:true}); c.put('pizzabox', 86, 98, 1, -2.4, {free:true}); c.put('napkins', -70, 60, 1.4, 0.8, {free:true});
      for(i = 0; i < 12; i++){ var a2 = i*0.53 + 0.1, R2 = 56 + (i % 4)*6; c.put(['tomato', 'olive', 'pepper', 'mushroomslice'][i % 4], Math.cos(a2)*R2, Math.sin(a2)*R2, 1 + (i % 3)*0.3, i, {free:true}); }
    },
    crater:function(c, tr, b, g, rnd){
      sky(c, 'earth', -170, 80, -180, 0.77, {ry:0.6, rx:0.3}); sky(c, 'ringplanet', 190, 40, 80, 3, {rx:0.35, rz:0.25});
      for(var i = 0; i < 26; i++){ var a = rnd()*PI*2, r = 56 + rnd()*40; c.put('moonrock', Math.cos(a)*r, Math.sin(a)*r, 1.2 + rnd()*2, rnd()*6, {free:true, y:-2 + rnd()*2.4}); }
      c.put('lander', 64, -54, 1.3, -0.8, {free:true, y:-0.4}); c.put('flag', -60, 42, 1.2, 0.6, {free:true, y:-0.6}); c.put('rover', -66, -40, 1.3, 0.9, {free:true, y:-0.4}); c.put('antenna', 52, 62, 1.2, 0, {free:true, y:-0.5});
    },
    station:function(c, tr, b, g, rnd){
      sky(c, 'planet', -210, 30, -160, 6, {rx:0.2, rz:0.35, recol:{'#e8a04a':'#3f7fe0', '#d98a3a':'#2f6ad0', '#f0b868':'#6aa0f0', '#c9783a':'#2a55c8', '#f0c888':'#8fc0ff', '#c8502e':'#ffffff'}}); sky(c, 'ringplanet', 220, 90, 120, 3, {rx:0.35, rz:0.25});
      b.cyl(13.5, 8, 0, 4, 0, '#cfd6e0'); b.add('dome', 13.5, 9, 13.5, 0, 8, 0, '#9fd0ff'); b.cyl(0.6, 14, 0, 22, 0, '#8d96a4', 0, 0, 0, 'cyl6'); g.sph(1, 0, 29.6, 0, '#ff5a3a', 1, 1, true);
      var i;
      for(i = 0; i < 12; i++){ var a = i/12*PI*2; g.box(2.4, 1.4, 0.4, Math.cos(a)*13.7, 4.4, Math.sin(a)*13.7, i % 2 ? '#9dff3b' : '#5dd6ff', -a + PI/2); }
      for(i = 0; i < 4; i++){ var a2 = i*PI/2 + PI/4; b.box(4, 1, 26, Math.cos(a2)*68, -1, Math.sin(a2)*68, '#8d96a4', -a2 + PI/2); b.box(26, 0.4, 12, Math.cos(a2)*88, -1, Math.sin(a2)*88, '#2a55c8', -a2 + PI/2); }   // solar panels
      for(i = 0; i < 40; i++){ var a3 = rnd()*PI*2, r3 = 80 + rnd()*160; c.put('star', Math.cos(a3)*r3, Math.sin(a3)*r3, 0.9 + rnd()*0.8, rnd()*6, {free:true, y:-30 + rnd()*90, rz:rnd()*6, recol:{'#fff6a0':['#fff6a0', '#a0e8ff', '#ffb0e0'][i % 3]}}); }
      for(i = 0; i < 14; i++){ var a4 = rnd()*PI*2, r4 = 90 + rnd()*120; c.put(i % 2 ? 'asteroid' : 'asteroid2', Math.cos(a4)*r4, Math.sin(a4)*r4, 1 + rnd()*1.6, rnd()*6, {free:true, y:-30 + rnd()*60, rx:rnd()*6}); }
      sky(c, 'satellite', 110, 26, -60, 1.4, {ry:1, rz:0.4}); sky(c, 'satellite', -120, 18, 70, 1.4, {ry:2.4, rz:0.2}); sky(c, 'comet', -60, 70, -150, 1.6, {ry:0.8}); sky(c, 'ufo', 90, 30, 110, 1.4, {rz:0.2});
    }
  };
  // Smash City (the Smash Mode track): the city itself is built in js/scenery.js (FK.smashCity), and it is the same on
  // the mirrored track; here the Blender props are added to it, repainted purple and green
  THEME.smash = function(c, tr, b, g, rnd, own){
    FK.smashCity(tr, b, g, rnd, c);
    var CR = [{'#c98a4b':'#7b2ff7', '#8a5a2c':'#4a1fa0'}, {'#c98a4b':'#3ddc4a', '#8a5a2c':'#1f8f2c'}, {'#c98a4b':'#55448a', '#8a5a2c':'#2c2146'}], DR = [{'#d11f3a':'#3ddc4a', '#8a1a26':'#1f8f2c'}, {'#d11f3a':'#7b2ff7', '#8a1a26':'#4a1fa0'}];
    c.scatter(34, tr.hw + 7, 55, 210, function(x, z, r){ var s = 1 + r()*1.1, ry = r()*3; if(!c.put('crate', x, z, s, ry, {recol:pick(CR, r)})) return false; if(r() < 0.3) c.put('crate', x, z, s*0.75, ry + 0.5, {free:true, y:s*2, recol:pick(CR, r)}); });
    c.scatter(26, tr.hw + 7, 55, 210, function(x, z, r){ return c.put('drum', x, z, 0.9 + r()*0.5, r()*6, {recol:pick(DR, r)}); });
    for(var f = 0.08; f < 1; f += 0.17){ var sd = Math.round(f*100) % 2 ? 1 : -1; c.near('floodlight', f, sd*(tr.hw + 10), 1, 0, {tries:3}); }
  };
  THEME.launch.trees = 1;
  // called by FK.buildWorld. Returns true when the scenery was made here (false: the code-built scenery is used)
  FK.scenery2 = function(def, tr, b, g, rnd, opt){
    if(!FK.propsOK) return false;
    var own = !!def.scen && !opt.mirror || !!def.shape, th = def.scen || def.theme, fn = THEME[th];
    if(!fn) return false;
    var c = new Ctx(def, tr, rnd, opt); tr.ctx = c;
    fn(c, tr, b, g, rnd, own && !def.custom);
    if(!tr.arena) trackside(c, tr, def);
    c.finish(tr.group);
    return true;
  };
})();
