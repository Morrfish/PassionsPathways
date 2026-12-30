// Corbin's Kart Clash - turns a track definition into a centre line the karts can follow and the 3D road.
'use strict';
(function(){
  var SP = 2.5;            // spacing of centre-line samples
  var V = function(x, y, z){ return new T.Vector3(x, y, z); };

  function catmull(p0, p1, p2, p3, t){
    var t2 = t*t, t3 = t2*t;
    return 0.5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t2 + (-p0 + 3*p1 - 3*p2 + p3)*t3);
  }
  // closed smooth curve through the control points, as a dense list of points
  function dense(pts){
    var out = [], n = pts.length, i, k;
    for(i = 0; i < n; i++){
      var a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
      for(k = 0; k < 14; k++){ var t = k/14; out.push(V(catmull(a.x, b.x, c.x, d.x, t), catmull(a.y, b.y, c.y, d.y, t), catmull(a.z, b.z, c.z, d.z, t))); }
    }
    return out;
  }
  // even spacing along a closed list of points
  function resample(poly){
    var n = poly.length, cum = [0], i, L;
    for(i = 0; i < n; i++) cum.push(cum[i] + poly[i].distanceTo(poly[(i + 1) % n]));
    L = cum[n]; var cnt = Math.max(24, Math.round(L/SP)), out = [], j = 0;
    for(i = 0; i < cnt; i++){
      var s = L*i/cnt; while(cum[j + 1] < s) j++;
      var f = (s - cum[j])/Math.max(1e-6, cum[j + 1] - cum[j]);
      out.push(poly[j].clone().lerp(poly[(j + 1) % n], f));
    }
    return out;
  }

  KC.buildTrack = function(def, opt){
    opt = opt || {};
    var mir = opt.mirror ? -1 : 1, i, j, k;
    var tr = {def:def, w:def.w, hw:def.w/2, group:new T.Group(), items:[], boosts:[], jumps:[], zones:[], obst:[], tunnels:[], token:null, lowg:!!def.lowg, nowalls:!!def.nowalls, tick:[]};
    var pts = def.poly ? def.poly.map(function(p){ return V(p[0]*mir, p[2] || 0, p[1]); }) : resample(dense(def.pts.map(function(p){ return V(p[0]*mir, p[2] || 0, p[1]); })));
    if(def.poly) pts = resample(pts);
    // gentle smoothing of heights so hills have no creases
    for(k = 0; k < 3; k++){ var ys = pts.map(function(p){ return p.y; }); for(i = 0; i < pts.length; i++) pts[i].y = (ys[(i + pts.length - 1) % pts.length] + 2*ys[i] + ys[(i + 1) % pts.length])/4; }

    var S = pts.map(function(p){ return {p:p, rail:false}; });
    var n0 = S.length;
    function hframe(i, n){ var a = S[(i + n - 1) % n].p, b = S[(i + 1) % n].p, t = V(b.x - a.x, 0, b.z - a.z).normalize(); return {t:t, n:V(t.z, 0, -t.x)}; }

    // ---- loop-the-loops: real 3D samples; karts ride them on rails
    var feats = (def.feats || []).slice(), loops = feats.filter(function(f){ return f.t === 'loop'; }).sort(function(a, b){ return b.f - a.f; });
    var Lpre = n0*SP;
    feats.forEach(function(f){ ['f', 'f0', 'f1'].forEach(function(key){ if(f[key] != null) f['_' + key] = f[key]*Lpre; }); });   // remember as distances before loops change the length
    var loopAdd = [];
    loops.forEach(function(lp){
      var n = S.length, i0 = Math.round(lp.f*n0) % n, fr = hframe(i0, n), R = 11, K = Math.round(2*Math.PI*R/SP), shift = (def.w + 3)*(lp.side || 1)*mir, P0 = S[i0].p.clone(), ins = [], J = 26;
      for(k = 1; k <= K; k++){
        var th = 2*Math.PI*k/K, p = P0.clone().addScaledVector(fr.t, R*Math.sin(th)).addScaledVector(fr.n, shift*k/K); p.y += R*(1 - Math.cos(th));
        ins.push({p:p, rail:true, lt:V(fr.t.x*Math.cos(th), Math.sin(th), fr.t.z*Math.cos(th)), ln:fr.n.clone(), loop:true});
      }
      for(j = 1; j <= J; j++){ var q = S[(i0 + j) % n], e = j/J, sm = 1 - e*e*(3 - 2*e); q.p.addScaledVector(fr.n, shift*sm); }
      // the lead-in and lead-out ride on rails too so the hand-over is smooth
      for(j = -2; j <= 0; j++) S[(i0 + j + n) % n].rail = true;
      S[(i0 + 1) % n].rail = true;
      S.splice.apply(S, [i0 + 1, 0].concat(ins));
      loopAdd.push({at:i0*SP, len:K*SP});
    });
    var n = S.length;
    tr.n = n; tr.S = S;

    // ---- frames, distances, curvature
    var s = 0;
    for(i = 0; i < n; i++){
      var a = S[(i + n - 1) % n].p, b = S[(i + 1) % n].p, sm0 = S[i];
      if(sm0.loop){ sm0.t = sm0.lt; sm0.n = sm0.ln; }
      else { sm0.t = V(b.x - a.x, b.y - a.y, b.z - a.z).normalize(); sm0.n = V(sm0.t.z, 0, -sm0.t.x).normalize(); }
      sm0.u = V().crossVectors(sm0.t, sm0.n).normalize();
      sm0.s = s; sm0.len = S[i].p.distanceTo(S[(i + 1) % n].p); s += sm0.len;
    }
    tr.L = s;
    for(i = 0; i < n; i++){
      var t0 = S[(i + n - 2) % n].t, t1 = S[(i + 2) % n].t, da = KC.wrapA(Math.atan2(t1.x, t1.z) - Math.atan2(t0.x, t0.z));
      S[i].curv = S[i].loop ? 0 : da/(4*SP);   // signed: + turns toward +h
    }
    for(i = 0; i < n; i++){ S[i].ac = (Math.abs(S[(i + n - 1) % n].curv) + Math.abs(S[i].curv) + Math.abs(S[(i + 1) % n].curv))/3; }

    // fraction of the lap (given before loops were added) -> distance now
    function dist(key, f){ var d = f['_' + key]; loopAdd.forEach(function(l){ if(d > l.at) d += l.len; }); return d; }
    tr.idxAt = function(sd){ sd = ((sd % tr.L) + tr.L) % tr.L; var lo = 0, hi = n - 1; while(lo < hi){ var mid = (lo + hi + 1) >> 1; if(S[mid].s <= sd) lo = mid; else hi = mid - 1; } return lo; };
    // position and frame at distance sd, sideways offset d, height h above the road
    var _a = V(), _b = V();
    tr.at = function(sd, d, h, out){
      sd = ((sd % tr.L) + tr.L) % tr.L;
      var i = tr.idxAt(sd), A = S[i], B = S[(i + 1) % n], f = KC.clamp((sd - A.s)/Math.max(1e-6, A.len), 0, 1);
      out = out || {p:V(), t:V(), n:V(), u:V()};
      out.t.copy(A.t).lerp(B.t, f).normalize(); out.n.copy(A.n).lerp(B.n, f).normalize(); out.u.copy(A.u).lerp(B.u, f).normalize();
      out.p.copy(A.p).lerp(B.p, f).addScaledVector(out.n, d || 0).addScaledVector(out.u, h || 0);
      out.i = i; out.rail = A.rail; return out;
    };
    // nearest bit of track to (x,z), searching near a known sample; fills out.i, out.s, out.d, out.y
    tr.locate = function(x, z, hint, out, win){
      var best = 1e9, bi = hint, W = win || 10, ii;
      for(k = -W; k <= W; k++){
        ii = ((hint + k) % n + n) % n; var q = S[ii]; if(q.loop) continue;
        var dx = x - q.p.x, dz = z - q.p.z, dd = dx*dx + dz*dz; if(dd < best){ best = dd; bi = ii; }
      }
      // project on the segment before or after the nearest sample
      var A = S[bi], along = (x - A.p.x)*A.t.x + (z - A.p.z)*A.t.z;
      if(along < 0){ bi = (bi + n - 1) % n; if(S[bi].loop){ bi = (bi + 1) % n; } A = S[bi]; along = (x - A.p.x)*A.t.x + (z - A.p.z)*A.t.z; }
      var B = S[(bi + 1) % n], f = KC.clamp(along/Math.max(1e-6, A.len), 0, 1);
      var px = KC.lerp(A.p.x, B.p.x, f), pz = KC.lerp(A.p.z, B.p.z, f), nx = KC.lerp(A.n.x, B.n.x, f), nz = KC.lerp(A.n.z, B.n.z, f);
      out.i = bi; out.f = f; out.s = A.s + A.len*f; out.d = (x - px)*nx + (z - pz)*nz; out.y = KC.lerp(A.p.y, B.p.y, f);
      out.tx = KC.lerp(A.t.x, B.t.x, f); out.tz = KC.lerp(A.t.z, B.t.z, f); out.ty = KC.lerp(A.t.y, B.t.y, f); out.nx = nx; out.nz = nz;
      out.lim = KC.lerp(A.lim, B.lim, f); out.zone = A.zone; out.rail = A.rail && B.rail; out.tun = A.tun;
      return out;
    };
    // distance from any point to the centre line (for placing scenery)
    tr.distTo = function(x, z){ var best = 1e9; for(var ii = 0; ii < n; ii += 2){ var q = S[ii].p, dx = x - q.x, dz = z - q.z, dd = dx*dx + dz*dz; if(dd < best) best = dd; } return Math.sqrt(best); };

    // ---- bridges: a high bit of road passing over another bit
    for(i = 0; i < n; i++){ S[i].bridge = false; S[i].zone = null; S[i].tun = null; }
    for(i = 0; i < n; i++){
      if(S[i].loop) continue;
      for(j = 0; j < n; j++){
        var gap = Math.abs(i - j); gap = Math.min(gap, n - gap); if(gap < 24 || S[j].loop) continue;
        var dx = S[i].p.x - S[j].p.x, dz = S[i].p.z - S[j].p.z;
        if(dx*dx + dz*dz < (tr.hw*2 + 8)*(tr.hw*2 + 8) && S[i].p.y - S[j].p.y > 3){ for(k = -4; k <= 4; k++) S[(i + k + n) % n].bridge = true; break; }
      }
    }
    // ---- features
    feats.forEach(function(f){
      var a, b, ii;
      if(f.t === 'zone' || f.t === 'tunnel'){
        a = tr.idxAt(dist('f0', f)); b = tr.idxAt(dist('f1', f));
        for(ii = a; ii !== (b + 1) % n; ii = (ii + 1) % n){ if(f.t === 'zone') S[ii].zone = f.k; else S[ii].tun = f.k; }
        (f.t === 'zone' ? tr.zones : tr.tunnels).push({k:f.k, a:a, b:b});
      } else if(f.t === 'items') tr.items.push({s:dist('f', f)});
      else if(f.t === 'boost') tr.boosts.push({s:dist('f', f), d:(f.d || 0)*mir});
      else if(f.t === 'jump') tr.jumps.push({s:dist('f', f)});
      else if(f.t === 'obst') tr.obst.push({k:f.k, s:dist('f', f), d:(f.d || 0)*mir, move:f.move || 0, ph:Math.random()*6});
      else if(f.t === 'token') tr.token = {s:dist('f', f), d:(f.d || 0)*mir, h:f.h || 1.2};
    });
    // how far sideways a kart can go before the wall (or the edge)
    var sh = def.shoulder || 0;
    for(i = 0; i < n; i++){
      var q = S[i], lim = tr.hw + 0.4 + ((q.bridge || def.raised || q.tun || q.loop || def.nowalls) ? 0 : sh);
      q.lim0 = lim;
    }
    for(i = 0; i < n; i++){ var m = 1e9; for(k = -2; k <= 2; k++) m = Math.min(m, S[(i + k + n) % n].lim0); S[i].lim = m; }
    tr.start = function(slot){   // grid positions behind the line, two columns
      var row = Math.floor(slot/2), side = slot % 2 ? 1 : -1, o = tr.at(tr.L - 6 - row*5 - (slot % 2)*2, side*tr.hw*0.42, 0);
      return {x:o.p.x, y:o.p.y, z:o.p.z, h:Math.atan2(o.t.x, o.t.z), s:tr.L - 6 - row*5 - (slot % 2)*2};
    };
    KC.roadMeshes(tr, opt);
    return tr;
  };

  // ---------------------------------------------------------------- meshes
  function ribbon(){ return {pos:[], uv:[], idx:[], nor:[], n:0}; }
  function rbPush(r, a, b, ua, ub, v, nrm){
    r.pos.push(a.x, a.y, a.z, b.x, b.y, b.z); r.uv.push(ua, v, ub, v);
    r.nor.push(nrm.x, nrm.y, nrm.z, nrm.x, nrm.y, nrm.z); r.n += 2;
  }
  function rbLink(r){ var k = r.n - 4; if(k >= 0) r.idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  function rbGeo(r, flip){
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(r.pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(r.uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(r.nor, 3));
    g.setIndex(r.idx); return g;
  }
  var GROUND = {
    grass:function(){ return KC.tex('tex/grass.webp'); }, snow:function(){ return KC.tex('tex/snow.webp'); }, candy:function(){ return KC.tex('tex/candy.webp'); },
    nightgrass:function(){ return KC.tex('tex/grass.webp'); },
    rock:function(){ return KC.canvasTex(128, 128, function(c){ c.fillStyle = '#8f9486'; c.fillRect(0, 0, 128, 128); var r = KC.rng(5); for(var i = 0; i < 260; i++){ c.fillStyle = ['#7f8478', '#9da293', '#868b7c', '#a3a694'][i % 4]; c.beginPath(); c.arc(r()*128, r()*128, 2 + r()*7, 0, 7); c.fill(); } }, true); },
    wood:function(){ return KC.canvasTex(256, 256, function(c){ for(var i = 0; i < 4; i++){ c.fillStyle = ['#c98a4b', '#bf7f42', '#d09456', '#c58647'][i]; c.fillRect(0, i*64, 256, 64); c.fillStyle = 'rgba(90,50,20,.5)'; c.fillRect(0, i*64, 256, 2); c.fillRect((i*90 + 40) % 256, i*64, 2, 64); } var r = KC.rng(9); c.strokeStyle = 'rgba(120,70,30,.25)'; for(i = 0; i < 40; i++){ c.beginPath(); var y = r()*256; c.moveTo(0, y); c.bezierCurveTo(80, y + r()*6, 170, y - r()*6, 256, y); c.stroke(); } }, true); }
  };
  var ROAD = {
    asphalt:function(){ return KC.tex('tex/asphalt.webp'); }, dirt:function(){ return KC.tex('tex/dirt.webp'); }, star:function(){ return KC.tex('tex/star-road.webp'); },
    brick:function(){ return KC.canvasTex(128, 128, function(c){ c.fillStyle = '#7a3a34'; c.fillRect(0, 0, 128, 128); var r = KC.rng(3); for(var y = 0; y < 8; y++) for(var x = -1; x < 4; x++){ c.fillStyle = ['#a04a40', '#93433a', '#ab5246', '#8a3e36'][Math.floor(r()*4)]; c.fillRect(x*32 + (y % 2)*16 + 1, y*16 + 1, 30, 14); } }, true); },
    ice:function(){ return KC.canvasTex(128, 128, function(c){ c.fillStyle = '#aab7c8'; c.fillRect(0, 0, 128, 128); var r = KC.rng(7); for(var i = 0; i < 70; i++){ c.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,140,170,.3)'; c.lineWidth = 1 + r()*2; c.beginPath(); var x = r()*128; c.moveTo(x, 0); c.lineTo(x + r()*10 - 5, 128); c.stroke(); } }, true); }
  };
  var chevTex = null, starBoxTex = null;
  KC.chevTex = function(){ return chevTex || (chevTex = KC.canvasTex(64, 128, function(c){ c.fillStyle = '#20232a'; c.fillRect(0, 0, 64, 128); c.strokeStyle = '#ffd23a'; c.lineWidth = 11; c.lineJoin = 'miter'; for(var i = 0; i < 3; i++){ c.beginPath(); c.moveTo(8, 118 - i*40); c.lineTo(32, 94 - i*40); c.lineTo(56, 118 - i*40); c.stroke(); } c.strokeStyle = '#5dd6ff'; c.lineWidth = 3; c.strokeRect(2, 2, 60, 124); })); };
  KC.starBoxTex = function(){ return starBoxTex || (starBoxTex = KC.canvasTex(64, 64, function(c){ c.fillStyle = '#e8243a'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#ffd23a'; c.lineWidth = 8; c.strokeRect(4, 4, 56, 56); c.fillStyle = '#fff'; c.beginPath(); for(var i = 0; i < 10; i++){ var a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 9 : 21; c[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a)*r, 34 + Math.sin(a)*r); } c.closePath(); c.fill(); })); };

  KC.groundMat = function(def){
    if(!def.ground || def.ground === 'none') return null;
    var t = GROUND[def.ground](), m = new T.MeshLambertMaterial({map:t});
    if(def.ground === 'nightgrass') m.color.set('#5a6f9a');
    if(def.ground === 'candy') m.color.set('#ffe9f2');
    return m;
  };

  KC.roadMeshes = function(tr, opt){
    var def = tr.def, S = tr.S, n = tr.n, hw = tr.hw, G = tr.group, i, k, up = new T.Vector3(0, 1, 0);
    var road = ribbon(), curbL = ribbon(), curbR = ribbon(), shL = ribbon(), shR = ribbon(), skL = ribbon(), skR = ribbon(), wall = ribbon(), under = ribbon();
    var zoneR = {}, sh = def.shoulder || 0, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3();
    var groundMat = KC.groundMat(def), gs = def.ground === 'candy' ? 40 : 14;
    function P(q, lat, h, out){ return out.copy(q.p).addScaledVector(q.n, lat).addScaledVector(q.u, h); }
    function brk(r){ r.n += 0; r.gap = true; }
    var prev = {};
    for(i = 0; i <= n; i++){
      var q = S[i % n], v = (i === n ? tr.L : q.s), flat = !(q.bridge || def.raised || q.tun === 'x' || q.loop || def.nowalls), nx = S[(i + 1) % n];
      rbPush(road, P(q, -hw, 0.03, a), P(q, hw, 0.03, b), 0, def.w/8, v/8, q.u); rbLink(road);
      rbPush(curbL, P(q, -hw - 1, 0.07, a), P(q, -hw, 0.09, b), 0, 1, v/3, q.u); rbLink(curbL);
      rbPush(curbR, P(q, hw, 0.09, a), P(q, hw + 1, 0.07, b), 0, 1, v/3, q.u); rbLink(curbR);
      if(q.zone){ var zr = zoneR[q.zone] || (zoneR[q.zone] = ribbon()); if(prev.zone !== q.zone) zr.n0 = zr.n; rbPush(zr, P(q, -hw, 0.06, a), P(q, hw, 0.06, b), 0, 1, v/8, q.u); if(zr.n - zr.n0 >= 4) rbLink(zr); }
      prev.zone = q.zone;
      // underside for raised road and loops
      if(!flat && def.ground !== 'none' || q.loop){ if(!prev.under) under.n0 = under.n; rbPush(under, P(q, hw + 1, -0.5, a), P(q, -hw - 1, -0.5, b), 0, 1, v/8, c.copy(q.u).negate()); if(under.n - under.n0 >= 4) rbLink(under); prev.under = true; } else prev.under = false;
      // shoulders and banks (only where the road sits on the ground)
      if(flat && groundMat){
        if(!prev.sh){ shL.n0 = shL.n; shR.n0 = shR.n; skL.n0 = skL.n; skR.n0 = skR.n; }
        var ext = sh + 1.2, drop = q.p.y + 0.35, run = Math.max(1, drop*1.7);
        P(q, -hw - 1 - ext, 0.02, a); P(q, -hw - 1, 0.02, b); rbPush(shL, a, b, a.x/gs, b.x/gs, 0, up); shL.uv.splice(-4, 4, a.x/gs, a.z/gs, b.x/gs, b.z/gs); if(shL.n - shL.n0 >= 4) rbLink(shL);
        P(q, hw + 1, 0.02, a); P(q, hw + 1 + ext, 0.02, b); rbPush(shR, a, b, 0, 0, 0, up); shR.uv.splice(-4, 4, a.x/gs, a.z/gs, b.x/gs, b.z/gs); if(shR.n - shR.n0 >= 4) rbLink(shR);
        P(q, -hw - 1 - ext - run, 0, a); a.y = -0.3; P(q, -hw - 1 - ext, 0.02, b); rbPush(skL, a, b, 0, 0, 0, up); skL.uv.splice(-4, 4, a.x/gs, a.z/gs, b.x/gs, b.z/gs); if(skL.n - skL.n0 >= 4) rbLink(skL);
        P(q, hw + 1 + ext, 0.02, a); P(q, hw + 1 + ext + run, 0, b); b.y = -0.3; rbPush(skR, a, b, 0, 0, 0, up); skR.uv.splice(-4, 4, a.x/gs, a.z/gs, b.x/gs, b.z/gs); if(skR.n - skR.n0 >= 4) rbLink(skR);
        prev.sh = true;
      } else prev.sh = false;
      // walls (two ribbons in one buffer: left then right, stitched per side)
      if(!def.nowalls){
        var wl = q.lim0 + 0.9, wh = q.loop ? 0.5 : 1.0;
        P(q, -wl, 0, a); P(q, -wl, wh, b); P(q, wl, 0, c); P(q, wl, wh, d);
        wall.pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z);
        wall.uv.push(v/2.5, 0, v/2.5, 1, v/2.5, 0, v/2.5, 1);
        wall.nor.push(q.n.x, 0, q.n.z, q.n.x, 0, q.n.z, -q.n.x, 0, -q.n.z, -q.n.x, 0, -q.n.z); wall.n += 4;
        if(i > 0){ k = wall.n - 8; wall.idx.push(k, k + 1, k + 4, k + 1, k + 5, k + 4, k + 2, k + 6, k + 3, k + 3, k + 6, k + 7); }
      }
    }
    var star = def.road === 'star';
    var roadMat = star ? new T.MeshBasicMaterial({map:ROAD.star(), transparent:true, opacity:0.93, side:T.DoubleSide}) : new T.MeshLambertMaterial({map:ROAD[def.road || 'asphalt'](), side:T.DoubleSide});
    var rm = new T.Mesh(rbGeo(road), roadMat); G.add(rm);
    var curbMat = star ? new T.MeshBasicMaterial({color:'#ffe066', side:T.DoubleSide}) : new T.MeshLambertMaterial({map:KC.tex('tex/curb.webp'), side:T.DoubleSide});
    G.add(new T.Mesh(rbGeo(curbL), curbMat)); G.add(new T.Mesh(rbGeo(curbR), curbMat));
    if(groundMat){ [shL, shR, skL, skR].forEach(function(r){ if(r.n >= 4){ var m = new T.Mesh(rbGeo(r), groundMat); G.add(m); } }); }
    if(under.n >= 4) G.add(new T.Mesh(rbGeo(under), new T.MeshLambertMaterial({color:star ? '#3a2a8a' : def.raised ? '#d23a3a' : '#7a7f86'})));
    if(wall.n){ var wm = def.night && !star ? new T.MeshLambertMaterial({color:'#6a4a32', side:T.DoubleSide}) : new T.MeshLambertMaterial({map:KC.canvasTex(32, 16, function(cx){ cx.fillStyle = '#e02b2b'; cx.fillRect(0, 0, 16, 16); cx.fillStyle = '#f4f4f4'; cx.fillRect(16, 0, 16, 16); cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(0, 0, 32, 3); }, true), side:T.DoubleSide}); G.add(new T.Mesh(rbGeo(wall), wm)); }
    var ZC = {sand:['#e6c98a', 1], water:['#3fb6e8', 0.55], ice:['#dff4ff', 0.75], choc:['#5a2f18', 0.9]};
    Object.keys(zoneR).forEach(function(z){ var zm = new T.Mesh(rbGeo(zoneR[z]), new T.MeshLambertMaterial({color:ZC[z][0], transparent:ZC[z][1] < 1, opacity:ZC[z][1], side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2})); G.add(zm); });

    // start line and gantry
    var o = tr.at(0, 0, 0), q0 = S[0];
    var sl = new T.Mesh(new T.PlaneGeometry(def.w, 3), new T.MeshLambertMaterial({map:(function(){ var t = new T.TextureLoader().load('tex/checker.webp'); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(def.w/3, 1); return t; })(), polygonOffset:true, polygonOffsetFactor:-3}));
    sl.position.copy(o.p).addScaledVector(q0.u, 0.07); sl.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q0.n, q0.t, q0.u)); G.add(sl);
    var deco = new KC.Batch(), glow = new KC.Batch();
    deco.xf = new T.Matrix4().makeBasis(q0.n, q0.u, q0.t).setPosition(o.p);
    if(!KC.stamp(deco, 'gantry', null, 0, 0, 0, 0, (hw + 1.6)/10.1, 1, 1)){
    deco.cyl(0.35, 7, -hw - 1.6, 3.5, 0, '#c8102e').cyl(0.35, 7, hw + 1.6, 3.5, 0, '#c8102e').box(def.w + 4, 1.6, 0.5, 0, 7, 0, '#20232a');
    for(i = 0; i < 12; i++) deco.box((def.w + 3.4)/12, 0.7, 0.56, -hw - 1.7 + (def.w + 3.4)/12*(i + 0.5), 7 + (i % 2 ? 0.36 : -0.36), 0, '#f4f4f4');
    }
    deco.xf = null;
    // the painted banner over the start line, readable from both sides
    (function(){ var bw = def.w + 3.2, c = o.p.clone().addScaledVector(q0.u, 8.05), n = q0.n, u = q0.u, t = q0.t;
      if(KC.quad('banner', c.x - t.x*0.34, c.y - t.y*0.34, c.z - t.z*0.34, -n.x, -n.y, -n.z, u.x, u.y, u.z, bw, 3.5, 0, 0, 1, 1)) KC.quad('banner', c.x + t.x*0.34, c.y + t.y*0.34, c.z + t.z*0.34, n.x, n.y, n.z, u.x, u.y, u.z, bw, 3.5, 0, 0, 1, 1); })();

    // boost pads
    if(tr.boosts.length){
      var bp = ribbon();
      tr.boosts.forEach(function(bo){
        for(k = 0; k <= 3; k++){ var f = tr.at(bo.s - 3.5 + k*7/3, bo.d, 0.1); a.copy(f.p).addScaledVector(f.n, -2.4); b.copy(f.p).addScaledVector(f.n, 2.4); rbPush(bp, a, b, 0, 1, k/3, f.u); if(k) rbLink(bp); }
      });
      var bm = new T.Mesh(rbGeo(bp), new T.MeshBasicMaterial({map:KC.chevTex(), side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4})); G.add(bm);
    }
    // jump ramps: a wedge across the road
    tr.jumps.forEach(function(ju){
      var f = tr.at(ju.s, 0, 0), m = new T.Matrix4().makeBasis(f.n, f.u, f.t).setPosition(f.p);
      deco.xf = m;
      if(KC.stamp(deco, 'ramp', null, 0, 0, 0, 0, def.w, 1, 1)){ for(k = -1; k <= 1; k++) KC.stamp(deco, 'arrow', null, k*def.w*0.3, 0.93, -1.9, 0, 1, 1, 1, -0.2); }
      else {
      deco.add('box', def.w, 0.25, 6, 0, 0.55, -3, '#c98a4b', -0.2, 0, 0);
      for(k = -1; k <= 1; k++) deco.add('box', 2.4, 0.27, 1.1, k*def.w*0.3, 0.86, -1.6, '#ffd23a', -0.2, 0, 0);
      deco.box(def.w, 1.1, 0.4, 0, 0.55, -0.2, '#8a5a2c');
      }
      deco.xf = null;
    });
    // tunnels
    tr.tunnels.forEach(function(tu){ KC.tunnelMesh(tr, tu, deco, glow); });
    // loop supports and pillars under raised road
    for(i = 0; i < n; i += 6){
      var qq = S[i];
      if(qq.loop || (!def.raised && !qq.bridge) || qq.p.y < 1.2 || def.ground === 'none') continue;
      var over = false; for(k = 0; k < n; k += 2){ var g2 = Math.abs(i - k); g2 = Math.min(g2, n - g2); if(g2 > 20 && !S[k].loop && S[k].p.y < qq.p.y - 2 && Math.abs(S[k].p.x - qq.p.x) < hw + 3 && Math.abs(S[k].p.z - qq.p.z) < hw + 3){ over = true; break; } }
      if(over) continue;
      if(def.raised){ var cols = ['#e02b2b', '#1f6fe0', '#ffd23a', '#2fb84a'], hgt = qq.p.y - 0.5, nb = Math.max(1, Math.round(hgt/1.6)); for(k = 0; k < nb; k++) deco.box(def.w*0.7, hgt/nb - 0.06, 3, qq.p.x, hgt/nb*(k + 0.5), qq.p.z, cols[(k + i) % 4], Math.atan2(qq.t.x, qq.t.z)); }
      else deco.cyl(1.1, qq.p.y - 0.4, qq.p.x, (qq.p.y - 0.4)/2, qq.p.z, '#9a9fa6');
    }
    if(star){ for(i = 0; i < n; i += 14){ var q3 = S[i]; if(q3.loop) continue; glow.cyl(0.6, 30, q3.p.x, q3.p.y - 15.6, q3.p.z, i % 28 ? '#7a5cff' : '#ff5ca8', 0, 0, 0, 'cyl6'); } }
    tr.deco = deco; tr.glow = glow;
  };

  KC.tunnelMesh = function(tr, tu, deco, glow){
    var S = tr.S, n = tr.n, hw = tr.hw, len = ((tu.b - tu.a + n) % n), i, k;
    if(tu.k === 'tramp'){   // a trampoline standing over the road
      var mid = S[(tu.a + (len >> 1)) % n], r = hw + 4.5;
      if(KC.stamp(deco, 'tramp', null, mid.p.x, mid.p.y, mid.p.z, Math.atan2(mid.t.x, mid.t.z), r, 1, r)) return;
      deco.cyl(r, 0.5, mid.p.x, mid.p.y + 5.2, mid.p.z, '#1f6fe0'); deco.cyl(r - 1.4, 0.52, mid.p.x, mid.p.y + 5.22, mid.p.z, '#2a2f3a');
      for(k = 0; k < 6; k++){ var an = k*Math.PI/3 + Math.atan2(mid.t.x, mid.t.z) + Math.PI/6; deco.cyl(0.3, 5.2, mid.p.x + Math.sin(an)*(r - 0.6), mid.p.y + 2.6, mid.p.z + Math.cos(an)*(r - 0.6), '#f2c400', 0, 0, 0, 'cyl6'); deco.cyl(0.14, 3, mid.p.x + Math.sin(an)*(r - 0.3), mid.p.y + 6.9, mid.p.z + Math.cos(an)*(r - 0.3), '#2a2f3a', 0, 0, 0, 'cyl6'); }
      return;
    }
    var barn = tu.k === 'barn', wallC = barn ? '#9c2a22' : '#b8bcc2', roofC = barn ? '#3a3f4a' : '#ba0c2f', H = barn ? 7 : 6;
    for(i = 0; i <= len; i += 2){
      var q = S[(tu.a + i) % n], ry = Math.atan2(q.t.x, q.t.z), L = 5.3, off = hw + 2.2;
      deco.box(1.4, H, L, q.p.x + q.n.x*off, q.p.y + H/2, q.p.z + q.n.z*off, wallC, ry);
      deco.box(1.4, H, L, q.p.x - q.n.x*off, q.p.y + H/2, q.p.z - q.n.z*off, wallC, ry);
      if(barn){
        deco.add('box', off + 1.6, 0.5, L, q.p.x + q.n.x*off*0.5, q.p.y + H + 1.9, q.p.z + q.n.z*off*0.5, roofC, 0, ry, -0.5);
        deco.add('box', off + 1.6, 0.5, L, q.p.x - q.n.x*off*0.5, q.p.y + H + 1.9, q.p.z - q.n.z*off*0.5, roofC, 0, ry, 0.5);
        if(i % 4 === 0) glow.box(0.5, 0.7, 0.5, q.p.x, q.p.y + H + 0.6, q.p.z, '#ffd470');
      } else deco.box(off*2 + 1.4, 1.2, L, q.p.x, q.p.y + H + 0.6, q.p.z, roofC, ry);
      if(i === 0 || i >= len - 1){ deco.box(off*2 + 1.8, 1.6, 0.6, q.p.x, q.p.y + H + 0.2, q.p.z, barn ? '#f4f1e8' : '#f4f4f4', ry); }
    }
  };
})();
