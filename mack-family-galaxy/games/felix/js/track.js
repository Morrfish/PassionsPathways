// Felix's Cosmic Kart Cup - turns a track definition into a centre line the karts can follow and the 3D road.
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

  FK.buildTrack = function(def, opt){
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
      var t0 = S[(i + n - 2) % n].t, t1 = S[(i + 2) % n].t, da = FK.wrapA(Math.atan2(t1.x, t1.z) - Math.atan2(t0.x, t0.z));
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
      var i = tr.idxAt(sd), A = S[i], B = S[(i + 1) % n], f = FK.clamp((sd - A.s)/Math.max(1e-6, A.len), 0, 1);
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
      var B = S[(bi + 1) % n], f = FK.clamp(along/Math.max(1e-6, A.len), 0, 1);
      var px = FK.lerp(A.p.x, B.p.x, f), pz = FK.lerp(A.p.z, B.p.z, f), nx = FK.lerp(A.n.x, B.n.x, f), nz = FK.lerp(A.n.z, B.n.z, f);
      out.i = bi; out.f = f; out.s = A.s + A.len*f; out.d = (x - px)*nx + (z - pz)*nz; out.y = FK.lerp(A.p.y, B.p.y, f);
      out.tx = FK.lerp(A.t.x, B.t.x, f); out.tz = FK.lerp(A.t.z, B.t.z, f); out.ty = FK.lerp(A.t.y, B.t.y, f); out.nx = nx; out.nz = nz;
      out.lim = FK.lerp(A.lim, B.lim, f); out.zone = A.zone && (!A.zh || out.d*A.zh > 0) ? A.zone : null; out.rail = A.rail && B.rail; out.tun = A.tun;
      return out;
    };
    // distance from any point to the centre line (for placing scenery)
    tr.distTo = function(x, z){ var best = 1e9; for(var ii = 0; ii < n; ii += 2){ var q = S[ii].p, dx = x - q.x, dz = z - q.z, dd = dx*dx + dz*dz; if(dd < best) best = dd; } return Math.sqrt(best); };

    // ---- bridges: a high bit of road passing over another bit
    for(i = 0; i < n; i++){ S[i].bridge = false; S[i].zone = null; S[i].zh = 0; S[i].zw = 0; S[i].tun = null; }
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
        for(ii = a; ii !== (b + 1) % n; ii = (ii + 1) % n){ if(f.t === 'zone'){ S[ii].zone = f.k; S[ii].zh = (f.half || 0)*mir; S[ii].zw = f.wide || 0; } else S[ii].tun = f.k; }
        (f.t === 'zone' ? tr.zones : tr.tunnels).push({k:f.k, a:a, b:b});
      } else if(f.t === 'items') tr.items.push({s:dist('f', f)});
      else if(f.t === 'boost') tr.boosts.push({s:dist('f', f), d:(f.d || 0)*mir});
      else if(f.t === 'jump') tr.jumps.push({s:dist('f', f), k:f.k});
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
    FK.roadMeshes(tr, opt);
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
  function has(n){ return FK.HAVE && FK.HAVE[n]; }
  // a picture texture if the file exists, otherwise a speckled stand-in drawn here
  function texOr(name, base, dots){
    if(has('tex/' + name)) return FK.tex('tex/' + name + '.webp');
    return FK.canvasTex(128, 128, function(c){ c.fillStyle = base; c.fillRect(0, 0, 128, 128); var r = FK.rng(name.length*7 + 3); for(var i = 0; i < 220; i++){ c.fillStyle = dots[i % dots.length]; c.beginPath(); c.arc(r()*128, r()*128, 1 + r()*5, 0, 7); c.fill(); } }, true);
  }
  var GROUND = {
    grass:function(){ return texOr('grass', '#4aa83e', ['#3f9a3a', '#56b548']); }, snow:function(){ return texOr('snow', '#eef4fb', ['#dfe8f2', '#ffffff']); },
    desert:function(){ return texOr('sand', '#e6c98a', ['#d9b872', '#f0d8a0']); }, beach:function(){ return texOr('sand', '#e6c98a', ['#d9b872', '#f0d8a0']); },
    lava:function(){ return texOr('lava-rock', '#2a2420', ['#ff7a1a', '#1c1814']); }, crystal:function(){ return texOr('crystal', '#3a2068', ['#5dd6ff', '#2a1650']); },
    metal:function(){ return texOr('metal', '#8d96a4', ['#7a828e', '#a0a8b4']); }, moon:function(){ return texOr('moon', '#b9bcc6', ['#9d9fab', '#c9ccd6']); },
    smash:function(){ return texOr('ground-smash', '#3a2c5e', ['#2f2450', '#46376e', '#3ddc4a']); },   // Smash City: cracked purple pavement
    cloth:function(){ return FK.canvasTex(128, 128, function(c){ c.fillStyle = '#f6f1e6'; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(200,16,46,.55)'; c.fillRect(0, 0, 64, 128); c.fillRect(0, 0, 128, 64); }, true); },
    concrete:function(){ return FK.canvasTex(128, 128, function(c){ c.fillStyle = '#8a8f9a'; c.fillRect(0, 0, 128, 128); var r = FK.rng(5); for(var i = 0; i < 200; i++){ c.fillStyle = ['#7f8490', '#959aa6', '#868b96'][i % 3]; c.fillRect(r()*128, r()*128, 2 + r()*4, 2 + r()*4); } c.strokeStyle = '#6a6f7a'; c.lineWidth = 2; c.strokeRect(1, 1, 126, 126); }, true); }
  };
  var ROAD = {
    asphalt:function(){ return texOr('asphalt', '#3a3d44', ['#44474e', '#303238']); }, dirt:function(){ return texOr('dirt', '#c98f5a', ['#b98350', '#d9a06a']); },
    moonroad:function(){ return texOr('asphalt', '#3a3d44', ['#44474e', '#303238']); },
    smash:function(){ return texOr('road-smash', '#3b2a63', ['#46347a', '#2f2250', '#3ddc4a']); },   // Smash City: purple road with glowing green cracks
    star:function(){ return texOr('star-road', '#6a5cff', ['#5dff9a', '#b05cff']); },
    wood:function(){ return FK.canvasTex(128, 128, function(c){ for(var i = 0; i < 8; i++){ c.fillStyle = ['#b98350', '#a8733f', '#c48f58', '#b07a46'][i % 4]; c.fillRect(0, i*16, 128, 16); c.fillStyle = 'rgba(70,40,16,.55)'; c.fillRect(0, i*16, 128, 2); c.fillRect((i*53 + 20) % 128, i*16, 2, 16); } }, true); },
    ice:function(){ return FK.canvasTex(128, 128, function(c){ c.fillStyle = '#aab7c8'; c.fillRect(0, 0, 128, 128); var r = FK.rng(7); for(var i = 0; i < 70; i++){ c.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(120,140,170,.3)'; c.lineWidth = 1 + r()*2; c.beginPath(); var x = r()*128; c.moveTo(x, 0); c.lineTo(x + r()*10 - 5, 128); c.stroke(); } }, true); }
  };
  var GTINT = {desert:'#ffcf9a', beach:'#fff2d8'}, RTINT = {moonroad:'#8ea0d8'};
  var chevTex = null, starBoxTex = null, chevSmash = null;
  // Smash City's boost pads: green arrows on purple
  FK.chevSmashTex = function(){ return chevSmash || (chevSmash = FK.canvasTex(64, 128, function(c){ c.fillStyle = '#2c1560'; c.fillRect(0, 0, 64, 128); c.strokeStyle = '#3ddc4a'; c.lineWidth = 11; c.lineJoin = 'miter'; for(var i = 0; i < 3; i++){ c.beginPath(); c.moveTo(8, 118 - i*40); c.lineTo(32, 94 - i*40); c.lineTo(56, 118 - i*40); c.stroke(); } c.strokeStyle = '#b6f03c'; c.lineWidth = 3; c.strokeRect(2, 2, 60, 124); })); };
  FK.chevTex = function(){ return chevTex || (chevTex = FK.canvasTex(64, 128, function(c){ c.fillStyle = '#20232a'; c.fillRect(0, 0, 64, 128); c.strokeStyle = '#ffd23a'; c.lineWidth = 11; c.lineJoin = 'miter'; for(var i = 0; i < 3; i++){ c.beginPath(); c.moveTo(8, 118 - i*40); c.lineTo(32, 94 - i*40); c.lineTo(56, 118 - i*40); c.stroke(); } c.strokeStyle = '#5dd6ff'; c.lineWidth = 3; c.strokeRect(2, 2, 60, 124); })); };
  FK.starBoxTex = function(){ return starBoxTex || (starBoxTex = FK.canvasTex(64, 64, function(c){ c.fillStyle = '#6a2fc0'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#9dff3b'; c.lineWidth = 8; c.strokeRect(4, 4, 56, 56); c.fillStyle = '#fff'; c.beginPath(); for(var i = 0; i < 10; i++){ var a = -Math.PI/2 + i*Math.PI/5, r = i % 2 ? 9 : 21; c[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a)*r, 34 + Math.sin(a)*r); } c.closePath(); c.fill(); })); };

  // the painted second grounds (tex/ground2-<theme>.webp): how many metres one picture covers, at its two sizes (one
  // size = a ruled pattern, laid once); battle arenas borrow the ground of the track they look like
  var G2SIZE = {grass:[20, 31], desert:[22, 35], beach:[22, 35], snow:[24, 38], lava:[30, 47], crystal:[28, 44], moon:[38, 60], metal:[26], cloth:[44], concrete:[30]};
  var G2ALIAS = {driveway:'backyard', pan:'pizza'};
  // the painted road pictures (tex/road-<kind>.webp): [picture, metres wide (0 = half the road, so the boardwalk's nails
  // sit at the edges and down the middle), metres long, how much of it shows over the first road picture]
  var ROAD2 = {asphalt:['road-asphalt', 11, 24.75, 0.5], moonroad:['road-asphalt', 11, 24.75, 0.5], dirt:['road-dirt', 8, 18, 0.72], wood:['road-wood', 0, 0.875, 1], ice:['road-ice', 12, 12, 0.88]};
  FK.groundScale = function(def){ return {lava:34, crystal:34, moon:40, metal:16, cloth:22, concrete:18}[def.ground] || 14; };
  // verge: the copy used for the strips beside the road, which get darker toward the road (vertex colours)
  FK.groundMat = function(def, verge){
    if(!def.ground || def.ground === 'none') return null;
    var t = (GROUND[def.ground] || GROUND.grass)(), m = new T.MeshLambertMaterial({map:t, vertexColors:!!verge});
    if(GTINT[def.ground]) m.color.set(GTINT[def.ground]);
    // Ground variety: tex/ground-detail.webp is laid over the ground again at a much larger scale (soft light and dark
    // patches, fine mottling), so the ground is not one flat repeat. If tex/ground2-<theme>.webp exists, that painted
    // ground is the main one: it covers about four fifths of the ground and the first ground shows in the patches
    // between. So that it does not look like one stamp repeated, it is laid twice - at two sizes, the second copy
    // turned a quarter - and the two swap in soft patches. Grounds with a ruled pattern (the tablecloth, the metal
    // floor, the concrete slabs) are laid once, everywhere, so their lines stay straight.
    if(has('tex/ground-detail')){
      var th = def.scen || def.theme || def.id; th = G2ALIAS[th] || th;
      var g2 = has('tex/ground2-' + th) ? FK.tex('tex/ground2-' + th + '.webp') : null, gs = FK.groundScale(def), G2 = G2SIZE[def.ground] || [20, 31], ruled = g2 && G2.length < 2;
      var k = {cloth:0.35, concrete:0.6, metal:0.6}[def.ground] || 1; if(ruled) k *= 0.6;
      var un = {gdMap:{value:FK.tex('tex/ground-detail.webp')}, gdScale:{value:gs/170}, gdK:{value:k}, g2Map:{value:g2}, g2S:{value:new T.Vector2(gs/G2[0], gs/(G2[1] || G2[0]))}};
      m.onBeforeCompile = function(sh){
        sh.uniforms.gdMap = un.gdMap; sh.uniforms.gdScale = un.gdScale; sh.uniforms.gdK = un.gdK; if(g2){ sh.uniforms.g2Map = un.g2Map; sh.uniforms.g2S = un.g2S; }
        sh.fragmentShader = 'uniform sampler2D gdMap;\nuniform float gdScale;\nuniform float gdK;\n' + (g2 ? 'uniform sampler2D g2Map;\nuniform vec2 g2S;\n' : '') + sh.fragmentShader.replace('#include <map_fragment>',
          '#include <map_fragment>\n  vec4 gdA = texture2D(gdMap, vMapUv*gdScale);\n  vec4 gdB = texture2D(gdMap, vMapUv*gdScale*4.7 + 0.37);\n' +
          (!g2 ? '' : ruled ? '  diffuseColor.rgb = texture2D(g2Map, vMapUv*g2S.x).rgb;\n' :
            '  vec3 g2c = mix(texture2D(g2Map, vMapUv*g2S.x).rgb, texture2D(g2Map, vec2(-vMapUv.y, vMapUv.x)*g2S.y + 0.31).rgb, smoothstep(0.5, 0.64, texture2D(gdMap, vMapUv*gdScale*1.9 + 0.5).r));\n' +
            '  diffuseColor.rgb = mix(diffuseColor.rgb, g2c, smoothstep(0.30, 0.46, gdA.r));\n') +
          '  diffuseColor.rgb *= 1.0 + gdK*((gdA.r - 0.5)*0.42 + (gdB.g - 0.5)*0.2);');
      };
      m.customProgramCacheKey = function(){ return 'fk-ground' + (!g2 ? 1 : ruled ? 3 : 2) + (verge ? 'v' : ''); };
    }
    return m;
  };

  FK.roadMeshes = function(tr, opt){
    var def = tr.def, S = tr.S, n = tr.n, hw = tr.hw, G = tr.group, i, k, up = new T.Vector3(0, 1, 0);
    var road = ribbon(), curbL = ribbon(), curbR = ribbon(), shL = ribbon(), shR = ribbon(), skL = ribbon(), skR = ribbon(), wall = ribbon(), under = ribbon();
    var zoneR = {}, sh = def.shoulder || 0, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3();
    var groundMat = FK.groundMat(def), gs = FK.groundScale(def);
    function P(q, lat, h, out){ return out.copy(q.p).addScaledVector(q.n, lat).addScaledVector(q.u, h); }
    function brk(r){ r.n += 0; r.gap = true; }
    var prev = {};
    for(i = 0; i <= n; i++){
      var q = S[i % n], v = (i === n ? tr.L : q.s), flat = !(q.bridge || def.raised || q.tun === 'x' || q.loop || def.nowalls), nx = S[(i + 1) % n];
      rbPush(road, P(q, -hw, 0.03, a), P(q, hw, 0.03, b), 0, def.w/8, v/8, q.u); rbLink(road);
      rbPush(curbL, P(q, -hw - 1, 0.07, a), P(q, -hw, 0.09, b), 0, 1, v/3, q.u); rbLink(curbL);
      rbPush(curbR, P(q, hw, 0.09, a), P(q, hw + 1, 0.07, b), 0, 1, v/3, q.u); rbLink(curbR);
      if(q.zone){ var zr = zoneR[q.zone] || (zoneR[q.zone] = ribbon()); if(prev.zone !== q.zone) zr.n0 = zr.n; var zx = q.zw ? hw + 1 + (def.shoulder || 0) : hw; rbPush(zr, P(q, q.zh > 0 ? 0 : -zx, 0.06, a), P(q, q.zh < 0 ? 0 : zx, 0.06, b), 0, q.zh ? 1 : 2, v/8, q.u); if(zr.n - zr.n0 >= 4) rbLink(zr); }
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
    var roadMat = star ? new T.MeshBasicMaterial({map:ROAD.star(), transparent:true, opacity:0.93, side:T.DoubleSide}) : new T.MeshLambertMaterial({map:(ROAD[def.road] || ROAD.asphalt)(), side:T.DoubleSide}); if(RTINT[def.road]) roadMat.color.set(RTINT[def.road]);
    // a painted road picture (skid marks, ruts, planks, cracked ice) laid over the first one at its own, larger size.
    // Boost pads, zones and the start line are separate pieces on top of the road and are not touched.
    var R2 = !star && ROAD2[def.road];
    if(R2 && has('tex/' + R2[0])){
      var rw = R2[1] || def.w/2, rl = R2[1] ? R2[2] : rw*R2[2], rdU = {rdMap:{value:FK.tex('tex/' + R2[0] + '.webp')}, rdS:{value:new T.Vector3(8/rw, 8/rl, R2[3])}};
      roadMat.onBeforeCompile = function(sh){
        sh.uniforms.rdMap = rdU.rdMap; sh.uniforms.rdS = rdU.rdS;
        sh.fragmentShader = 'uniform sampler2D rdMap;\nuniform vec3 rdS;\n' + sh.fragmentShader.replace('#include <map_fragment>',
          '  vec4 sampledDiffuseColor = texture2D(map, vMapUv);\n  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, texture2D(rdMap, vMapUv*rdS.xy).rgb, rdS.z);\n  diffuseColor *= sampledDiffuseColor;');
      };
      roadMat.customProgramCacheKey = function(){ return 'fk-road'; };
    }
    var rm = new T.Mesh(rbGeo(road), roadMat); G.add(rm);
    var curbMat = star ? new T.MeshBasicMaterial({color:'#ffe066', side:T.DoubleSide}) : new T.MeshLambertMaterial(has('tex/curb') ? {map:FK.tex('tex/curb.webp'), side:T.DoubleSide} : {color:'#ff7a1a', side:T.DoubleSide});
    if(def.curb && !star) curbMat.color.set(def.curb);
    G.add(new T.Mesh(rbGeo(curbL), curbMat)); G.add(new T.Mesh(rbGeo(curbR), curbMat));
    if(groundMat){
      // the strips beside the road: a darker, worn verge next to the curb that fades out into the ground
      var vergeMat = FK.groundMat(def, true), VC = [[0.92, 0.74], [0.74, 0.92], [1, 0.92], [0.92, 1]];
      [shL, shR, skL, skR].forEach(function(r, ri){ if(r.n >= 4){ var ge = rbGeo(r), cl = new Float32Array(r.n*3); for(var ci = 0; ci < r.n; ci++){ cl[ci*3] = cl[ci*3 + 1] = cl[ci*3 + 2] = VC[ri][ci % 2]; } ge.setAttribute('color', new T.BufferAttribute(cl, 3)); G.add(new T.Mesh(ge, vergeMat)); } });
    }
    if(under.n >= 4) G.add(new T.Mesh(rbGeo(under), new T.MeshLambertMaterial({color:star ? '#3a2a8a' : def.raised ? '#8a5a2c' : '#7a7f86'})));
    var trimName = 'tex/trim-' + (def.scen || def.theme || def.id), trimTex = null;
    // a painted strip for the walls, 1 m high: a picture 4 times as wide as it is high covers 4 m of wall
    if(has(trimName)){ trimTex = FK.tex(trimName + '.webp', true, function(t){ t.repeat.set(2.5*t.image.height/t.image.width, 1); }); trimTex.anisotropy = 4; }
    if(wall.n){ var wm = new T.MeshLambertMaterial({map:trimTex || FK.canvasTex(32, 16, function(cx){ cx.fillStyle = '#ff7a1a'; cx.fillRect(0, 0, 16, 16); cx.fillStyle = '#f4f4f4'; cx.fillRect(16, 0, 16, 16); cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(0, 0, 32, 3); }, true), side:T.DoubleSide}); G.add(new T.Mesh(rbGeo(wall), wm)); }
    // zones: [colour, opacity, picture or 'belt', glows]
    var ZC = {sand:['#e6c98a', 1, 'sand'], water:['#3fb6e8', 0.55], ice:['#dff4ff', 0.75], cheese:['#f2b83a', 1, 'cheese'], lava:['#ff6a1a', 1, null, 1], conv:['#5a626c', 1, 'belt'], convb:['#7a4a52', 1, 'belt'],
      wood:['#b98350', 1, 'road-wood'], slide:['#ffd23a', 1], pull:['#b05cff', 0.4, null, 1], crack:['#ffffff', 1, 'crack', 1]};
    Object.keys(zoneR).forEach(function(z){
      var zc = ZC[z] || ZC.sand, o = {color:zc[0], transparent:zc[1] < 1, opacity:zc[1], side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2}, mat;
      if(zc[2] === 'belt'){ var bt = FK.canvasTex(64, 64, function(c){ c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, 64, 6); c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(32, 14); c.lineTo(50, 44); c.lineTo(14, 44); c.fill(); }, true); o.map = bt; var dir = z === 'conv' ? 1 : -1; if(dir < 0) bt.rotation = Math.PI; tr.tick.push(function(dt){ bt.offset.y = (bt.offset.y - dt*1.6 + 1) % 1; }); }
      else if(zc[2] === 'crack'){   // Smash City: a broken gap in the road, glowing green from below
        o.map = FK.canvasTex(128, 128, function(c){ c.fillStyle = '#12082a'; c.fillRect(0, 0, 128, 128); var r = FK.rng(41), i, k2; for(i = 0; i < 9; i++){ var x = r()*128, y = 0; c.beginPath(); c.moveTo(x, 0); for(k2 = 0; k2 < 9; k2++){ x += (r() - 0.5)*44; y += 16; c.lineTo(x, y); } c.strokeStyle = 'rgba(61,220,74,.35)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#b6f03c'; c.lineWidth = 2.5; c.stroke(); } for(i = 0; i < 26; i++){ c.fillStyle = i % 3 ? '#3a2a66' : '#55409a'; c.beginPath(); var bx = r()*128, by = r()*128, bs = 4 + r()*9; c.moveTo(bx, by - bs); c.lineTo(bx + bs, by); c.lineTo(bx + bs*0.3, by + bs); c.lineTo(bx - bs, by + bs*0.4); c.fill(); } }, true);
      }
      else if(zc[2] && has('tex/' + zc[2])){ o.map = FK.tex('tex/' + zc[2] + '.webp'); o.color = '#ffffff'; }
      mat = zc[3] ? new T.MeshBasicMaterial(o) : new T.MeshLambertMaterial(o);
      if(z === 'lava') tr.tick.push(function(dt, t){ mat.color.setRGB(1, 0.36 + Math.sin(t*4)*0.1, 0.08); });
      if(z === 'crack') tr.tick.push(function(dt, t){ var p = 0.8 + Math.sin(t*3)*0.2; mat.color.setRGB(p, p, p); });
      G.add(new T.Mesh(rbGeo(zoneR[z]), mat));
    });

    // start line and gantry
    var o = tr.at(0, 0, 0), q0 = S[0];
    var sl = new T.Mesh(new T.PlaneGeometry(def.w, 3), new T.MeshLambertMaterial({map:(function(){ var t = FK.canvasTex(32, 32, function(c){ c.fillStyle = '#fff'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#16181d'; c.fillRect(0, 0, 16, 16); c.fillRect(16, 16, 16, 16); }, true); t.repeat.set(def.w/3, 1); return t; })(), polygonOffset:true, polygonOffsetFactor:-3}));
    sl.position.copy(o.p).addScaledVector(q0.u, 0.07); sl.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(q0.n, q0.t, q0.u)); G.add(sl);
    var deco = new FK.Batch(), glow = new FK.Batch();
    deco.xf = new T.Matrix4().makeBasis(q0.n, q0.u, q0.t).setPosition(o.p);
    if(!(FK.archModels && FK.archModels(tr, deco, glow))){
      deco.cyl(0.35, 7, -hw - 1.6, 3.5, 0, '#6a2fc0').cyl(0.35, 7, hw + 1.6, 3.5, 0, '#6a2fc0').box(def.w + 4, 1.6, 0.5, 0, 7, 0, '#20232a'); glow.xf = deco.xf; glow.sph(0.5, -hw - 1.6, 7.3, 0, '#9dff3b', 1, 1).sph(0.5, hw + 1.6, 7.3, 0, '#9dff3b', 1, 1); glow.xf = null;
      for(i = 0; i < 12; i++) deco.box((def.w + 3.4)/12, 0.7, 0.56, -hw - 1.7 + (def.w + 3.4)/12*(i + 0.5), 7 + (i % 2 ? 0.36 : -0.36), 0, '#f4f4f4');
    }
    deco.xf = null;

    // boost pads
    if(tr.boosts.length){
      var bp = ribbon();
      tr.boosts.forEach(function(bo){
        for(k = 0; k <= 3; k++){ var f = tr.at(bo.s - 3.5 + k*7/3, bo.d, 0.1); a.copy(f.p).addScaledVector(f.n, -2.4); b.copy(f.p).addScaledVector(f.n, 2.4); rbPush(bp, a, b, 0, 1, k/3, f.u); if(k) rbLink(bp); }
      });
      var bm = new T.Mesh(rbGeo(bp), new T.MeshBasicMaterial({map:def.chev === 'smash' ? FK.chevSmashTex() : FK.chevTex(), side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4})); G.add(bm);
    }
    // jump ramps: a wedge across the road
    tr.jumps.forEach(function(ju){
      var f = tr.at(ju.s, 0, 0), m = new T.Matrix4().makeBasis(f.n, f.u, f.t).setPosition(f.p);
      var JC = ju.k === 'bone' ? ['#f0e8d0', '#d8ccb0', '#fff8e8'] : ju.k === 'crater' ? ['#a8abb8', '#8d8f98', '#5dd6ff'] : ju.k === 'smash' ? ['#5a3fa8', '#2c1560', '#3ddc4a'] : ['#c98a4b', '#8a5a2c', '#ffd23a'];
      deco.xf = m; deco.add('box', def.w, 0.25, 6, 0, 0.55, -3, JC[0], -0.2, 0, 0);
      for(k = -1; k <= 1; k++) deco.add('box', 2.4, 0.27, 1.1, k*def.w*0.3, 0.86, -1.6, JC[2], -0.2, 0, 0);
      deco.box(def.w, 1.1, 0.4, 0, 0.55, -0.2, JC[1]);
      if(ju.k === 'bone'){ deco.sph(1.3, -hw - 0.6, 0.9, -0.2, '#f0e8d0', 1, 1).sph(1.3, hw + 0.6, 0.9, -0.2, '#f0e8d0', 1, 1); }
      deco.xf = null;
    });
    // tunnels
    tr.tunnels.forEach(function(tu){ FK.tunnelMesh(tr, tu, deco, glow); });
    // loop supports and pillars under raised road
    for(i = 0; i < n; i += 6){
      var qq = S[i];
      if(qq.loop || (!def.raised && !qq.bridge) || qq.p.y < 1.2 || def.ground === 'none') continue;
      var over = false; for(k = 0; k < n; k += 2){ var g2 = Math.abs(i - k); g2 = Math.min(g2, n - g2); if(g2 > 20 && !S[k].loop && S[k].p.y < qq.p.y - 2 && Math.abs(S[k].p.x - qq.p.x) < hw + (def.pillarGap || 3) && Math.abs(S[k].p.z - qq.p.z) < hw + (def.pillarGap || 3)){ over = true; break; } }
      if(over) continue;
      if(def.raised){ var cols = ['#e8d2a0', '#c8102e', '#f4f4f4', '#3f9a3a'], hgt = qq.p.y - 0.5, nb = Math.max(1, Math.round(hgt/1.6)); for(k = 0; k < nb; k++) deco.box(def.w*0.7, hgt/nb - 0.06, 3, qq.p.x, hgt/nb*(k + 0.5), qq.p.z, cols[(k + i) % 4], Math.atan2(qq.t.x, qq.t.z)); }
      else deco.cyl(1.1, qq.p.y - 0.4, qq.p.x, (qq.p.y - 0.4)/2, qq.p.z, '#9a9fa6');
    }
    if(star){ for(i = 0; i < n; i += 14){ var q3 = S[i]; if(q3.loop) continue; glow.cyl(0.6, 30, q3.p.x, q3.p.y - 15.6, q3.p.z, i % 28 ? '#7a5cff' : '#ff5ca8', 0, 0, 0, 'cyl6'); } }
    tr.deco = deco; tr.glow = glow;
  };

  FK.tunnelMesh = function(tr, tu, deco, glow){
    var S = tr.S, n = tr.n, hw = tr.hw, len = ((tu.b - tu.a + n) % n), i, k = tu.k;
    for(i = 0; i <= len; i += 2){
      var q = S[(tu.a + i) % n], ry = Math.atan2(q.t.x, q.t.z), L = 5.3, off = hw + 2.2, x = q.p.x, y = q.p.y, z = q.p.z, nx = q.n.x, nz = q.n.z, end = i === 0 || i >= len - 1;
      if(k === 'ribs'){   // a giant ribcage: pairs of curved bones meeting over the road, and a spine along the top
        if(i % 4 === 0){ [-1, 1].forEach(function(sd){ deco.add('cyl6', 0.55, 7.6, 0.55, x + nx*off*sd, y + 3.6, z + nz*off*sd, '#f0e8d0', 0, ry, 0); deco.add('cyl6', 0.5, off + 1.4, 0.5, x + nx*off*0.5*sd, y + 8.4, z + nz*off*0.5*sd, '#e8dfc4', 0, ry, Math.PI/2 - sd*0.42); deco.sph(0.8, x + nx*off*sd, y + 7.4, z + nz*off*sd, '#f0e8d0', 1, 1, true); }); }
        deco.box(1.5, 1.1, L, x, y + 10.3, z, '#f0e8d0', ry); if(i % 4 === 0) deco.sph(1.2, x, y + 10.4, z, '#fff8e8', 0.8, 1, true);
      } else if(k === 'ship'){   // the wrecked hull: plank walls leaning out, deck beams over the top
        [-1, 1].forEach(function(sd){ deco.add('box', 1.2, 7.5, L, x + nx*(off + 0.8)*sd, y + 3.6, z + nz*(off + 0.8)*sd, i % 4 ? '#7a4a26' : '#8a5630', 0, ry, -sd*0.16); deco.box(1.5, 0.5, L, x + nx*(off + 1.3)*sd, y + 5.2, z + nz*(off + 1.3)*sd, '#5a3418', ry); });
        if(i % 4 === 0) deco.box(off*2 + 3.4, 0.8, 1.4, x, y + 7.6, z, '#5a3418', ry);
        if(i % 6 === 0) glow.box(0.6, 0.8, 0.6, x + nx*(off - 0.4), y + 5.6, z + nz*(off - 0.4), '#ffc24a');
        if(end){ deco.box(off*2 + 4, 1.4, 0.8, x, y + 8.2, z, '#8a5630', ry); }
      } else if(k === 'cave'){   // a rock arch with glowing crystals
        [-1, 1].forEach(function(sd){ deco.add('sphLo', 2.6, 4.6, 3.6, x + nx*(off + 1)*sd, y + 3, z + nz*(off + 1)*sd, i % 4 ? '#4a2f7a' : '#3f2868', 0, ry + i, 0); });
        deco.add('sphLo', off + 3.2, 2.4, 3.8, x, y + 8.3, z, '#3a2462', 0, ry, 0);
        if(i % 4 === 0){ glow.add('cone', 0.5, 1.8, 0.5, x + nx*(off - 0.6), y + 6.2, z + nz*(off - 0.6), '#5dd6ff', Math.PI, 0, 0.3); glow.add('cone', 0.45, 1.5, 0.45, x - nx*(off - 0.6), y + 6.3, z - nz*(off - 0.6), '#b05cff', Math.PI, 0, -0.3); }
      } else if(k === 'smash'){   // Smash City: the road goes straight through a smashed building
        var wc = ['#4a3a78', '#3a2d5c', '#55448a'][(i/2) % 3], hh = [9, 7.2, 10.4, 8][(i/2) % 4];
        [-1, 1].forEach(function(sd){
          deco.box(1.8, hh, L, x + nx*(off + 0.6)*sd, y + hh/2, z + nz*(off + 0.6)*sd, wc, ry);
          deco.add('cone', 1.3, 2.2, 1.3, x + nx*(off + 0.6)*sd, y + hh + 0.9, z + nz*(off + 0.6)*sd, wc, 0, ry + i, sd*0.25);   // jagged broken tops
          if(i % 4 === 0) glow.box(0.3, 2, 2.2, x + nx*(off - 0.36)*sd, y + 4.2, z + nz*(off - 0.36)*sd, i % 8 ? '#3ddc4a' : '#b98cff', ry);   // lit windows
        });
        if(i % 6 !== 4) deco.add('box', off*2 + 3, 0.8, L, x, y + 8.4, z, '#2c2146', 0, ry, (i % 4 ? 0.03 : -0.05));   // floor slabs overhead (some have fallen out)
        if(i % 4 === 2) deco.box(off*2 + 3, 1, 1.2, x, y + 7.5, z, '#6a55a8', ry);
        if(i % 6 === 0) glow.box(2.6, 0.3, 0.8, x, y + 6.9, z, '#3ddc4a', ry);
        if(end){ [-1, 1].forEach(function(sd){ deco.box(3, 13, 2.4, x + nx*(off + 1.4)*sd, y + 6.5, z + nz*(off + 1.4)*sd, '#55448a', ry); glow.box(0.5, 9, 0.5, x + nx*(off - 0.3)*sd, y + 5, z + nz*(off - 0.3)*sd, '#3ddc4a', ry); }); deco.box(off*2 + 6, 3, 2.4, x, y + 11.5, z, '#3a2d5c', ry); for(var jg = -2; jg <= 2; jg++) deco.add('cone', 1.6, 3, 1.6, x + nx*jg*off*0.4, y + 9.4, z + nz*jg*off*0.4, '#3a2d5c', Math.PI, 0, jg*0.2); }
        if(i === Math.floor(len/4)*2){ deco.add('box', off*2 + 7, 13, len*2.5*0.62, x, y + 15.6, z, '#3a2d5c', 0.03, ry, 0.04);   // the upper floors, leaning a little
          [-1, 1].forEach(function(sd){ for(var fl = 0; fl < 3; fl++) glow.add('box', 0.3, 1.5, len*2.5*0.5, x + nx*(off + 3.75)*sd, y + 12 + fl*3.6, z + nz*(off + 3.75)*sd, fl === 1 ? '#b98cff' : '#3ddc4a', 0.03, ry, 0.04); });
          [-1, 1].forEach(function(e2){ for(var fl = 0; fl < 3; fl++) for(var wn = -2; wn <= 2; wn++) if((fl + wn + (e2 > 0 ? 1 : 0)) % 4) glow.box(3, 1.7, 0.3, x + nx*wn*(off*2 + 7)/5.6 + Math.sin(ry)*e2*(len*2.5*0.31 + 0.3), y + 12 + fl*3.6, z + nz*wn*(off*2 + 7)/5.6 + Math.cos(ry)*e2*(len*2.5*0.31 + 0.3), (fl + wn) % 3 ? '#3ddc4a' : '#ffe08a', ry); }); }
      } else {   // a space-base tube with lights
        deco.box(1.4, 6, L, x + nx*off, y + 3, z + nz*off, '#8d96a4', ry); deco.box(1.4, 6, L, x - nx*off, y + 3, z - nz*off, '#8d96a4', ry);
        deco.box(off*2 + 1.4, 1.2, L, x, y + 6.6, z, '#6a2fc0', ry);
        if(i % 4 === 0) glow.box(1.6, 0.3, 0.8, x, y + 5.9, z, '#9dff3b', ry);
        if(end) deco.box(off*2 + 1.8, 1.6, 0.6, x, y + 6.2, z, '#ff7a1a', ry);
      }
    }
  };
})();
