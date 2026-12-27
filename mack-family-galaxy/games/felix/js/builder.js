// Felix's Cosmic Kart Cup - Track Builder: snap road pieces together, test drive, save, then race it.
'use strict';
(function(){
  var A = FK.App, PI = Math.PI, B = FK.Builder = {cur:null, flip:false};
  var PIECES = B.PIECES = {
    straight:{n:'Straight', len:32}, gentle:{n:'Easy turn', turn:PI/4, r:44}, sharp:{n:'Sharp turn', turn:PI/2, r:24}, hill:{n:'Hill', len:56, hill:6.5},
    jump:{n:'Jump', len:40, feat:'jump'}, loop:{n:'Loop', len:84, feat:'loop'}, tunnel:{n:'Tunnel', len:36, feat:'tunnel'}, boost:{n:'Boost', len:26, feat:'boost'}, items:{n:'Items', len:26, feat:'items'},
    bridge:{n:'Bridge', len:124, bridge:8}   // up a ramp, a long flat top that other road may pass under, and down again
  };
  var ORDER = ['straight', 'gentle', 'sharp', 'hill', 'bridge', 'jump', 'loop', 'tunnel', 'boost', 'items'];
  var CLEAR = 6;   // road this much higher than the road under it counts as a bridge, not a crash
  function ramp(u){ var e = u < 0.3 ? u/0.3 : u > 0.7 ? (1 - u)/0.3 : 1; return e*e*(3 - 2*e); }
  B.list = function(){ return FK.load('tracks', []); };
  function blank(){ return {name:'My Track ' + (B.list().length + 1), theme:'backyard', pieces:[]}; }

  // walk the pieces like a turtle; returns the centre line, the features and whether the loop can be closed
  B.layout = function(t){
    var x = 0, z = 0, h = 0, s = 0, pts = [], feats = [], STEP = 4, i, k;
    function put(y){ pts.push([x, z, y || 0, s]); }
    function fwd(len, yf, mark){ var n = Math.round(len/STEP), d = len/n; for(var j = 0; j < n; j++){ x += Math.sin(h)*d; z += Math.cos(h)*d; s += d; put(yf ? yf((j + 1)/n) : 0); } }
    put(0); fwd(28);   // the start straight is always there
    t.pieces.forEach(function(pc){
      var P = PIECES[pc.k], s0 = s;
      if(P.turn){ var arc = P.turn*P.r, n = Math.round(arc/STEP), d = arc/n, dh = P.turn/n*(pc.l ? 1 : -1); for(k = 0; k < n; k++){ h += dh/2; x += Math.sin(h)*d; z += Math.cos(h)*d; h += dh/2; s += d; put(0); } }
      else if(P.hill) fwd(P.len, function(u){ return P.hill*Math.pow(Math.sin(PI*u), 2); });
      else if(P.bridge) fwd(P.len, function(u){ return P.bridge*ramp(u); });
      else fwd(P.len);
      if(P.feat === 'jump') feats.push({t:'jump', s:s0 + P.len*0.45});
      else if(P.feat === 'loop') feats.push({t:'loop', s:s0 + 8});
      else if(P.feat === 'tunnel') feats.push({t:'tunnel', s0:s0 + 3, s1:s0 + P.len - 3});
      else if(P.feat === 'boost') feats.push({t:'boost', s:s0 + P.len/2, d:0});
      else if(P.feat === 'items') feats.push({t:'items', s:s0 + P.len/2});
    });
    var open = pts.length, ex = x, ez = z, eh = h;
    // the last stretch: a smooth curve from the end of the last piece back to just behind the start line
    var tx = 0, tz = -26, dist = Math.hypot(tx - ex, tz - ez), c = Math.max(14, dist*0.42), ok = true, why = '';
    var p0 = [ex, ez], p1 = [ex + Math.sin(eh)*c, ez + Math.cos(eh)*c], p2 = [tx, tz - c], p3 = [tx, tz];
    var n2 = Math.max(4, Math.round(dist*1.25/STEP)), prev = [ex, ez], closeLen = 0, minR = 1e9, ph = eh;
    for(i = 1; i <= n2; i++){ var u = i/n2, a = 1 - u, bx = a*a*a*p0[0] + 3*a*a*u*p1[0] + 3*a*u*u*p2[0] + u*u*u*p3[0], bz = a*a*a*p0[1] + 3*a*a*u*p1[1] + 3*a*u*u*p2[1] + u*u*u*p3[1], dl = Math.hypot(bx - prev[0], bz - prev[1]);
      var hh = Math.atan2(bx - prev[0], bz - prev[1]), dh2 = Math.abs(FK.wrapA(hh - ph)); if(i > 1 && dh2 > 1e-4) minR = Math.min(minR, dl/dh2); ph = hh;
      closeLen += dl; s += dl; pts.push([bx, bz, 0, s]); prev = [bx, bz]; }
    // from there straight up to the line
    var back = Math.round(26/STEP); for(i = 1; i < back; i++){ s += 26/back; pts.push([0, -26 + i*26/back, 0, s]); }
    s += 26/back;
    if(t.pieces.length < 3){ ok = false; why = 'Add at least 3 pieces.'; }
    else if(minR < 13){ ok = false; why = 'The way back to the start is too tight. Add or undo a piece.'; }
    else {
      // the road may not run into itself; it may cross under the high flat top of a bridge
      var W2 = 19*19;
      outer: for(i = 0; i < pts.length; i += 2){ for(var j = i + 2; j < pts.length; j += 2){ var along = Math.min(pts[j][3] - pts[i][3], s - (pts[j][3] - pts[i][3])); if(along < 46) continue; var dx = pts[i][0] - pts[j][0], dz = pts[i][1] - pts[j][1]; if(dx*dx + dz*dz < W2 && Math.abs(pts[i][2] - pts[j][2]) < CLEAR){ ok = false; why = pts[i][2] > 1 || pts[j][2] > 1 ? 'Cross under the flat top of the bridge, not its ramps (red).' : 'The road runs into itself (red). Undo, turn the other way, or go over it with a Bridge.'; B.clash = [pts[i], pts[j]]; break outer; } } }
    }
    if(ok) B.clash = null;
    return {pts:pts, feats:feats, L:s, open:open, ok:ok, why:why};
  };
  // a track the race code can build
  B.def = function(t, idx){
    var lay = B.layout(t), th = FK.THEMES.filter(function(q){ return q.id === t.theme; })[0] || FK.THEMES[0], L = lay.L;
    var feats = lay.feats.map(function(f){ var o = {t:f.t}; if(f.k) o.k = f.k; if(f.s != null) o.f = f.s/L; if(f.s0 != null){ o.f0 = f.s0/L; o.f1 = f.s1/L; } if(f.d != null) o.d = f.d; return o; });
    if(!feats.some(function(f){ return f.t === 'items'; })){ feats.push({t:'items', f:0.3}); feats.push({t:'items', f:0.7}); }
    return {id:'custom' + (idx == null ? '' : idx), custom:true, name:t.name, blurb:'Built in the Track Builder.', poly:lay.pts.map(function(p){ return [p[0], p[1], p[2]]; }), w:16, shoulder:3.5,
      sky:th.sky, ground:th.ground, road:th.road, fog:th.fog, music:th.music, night:th.night, lowg:th.lowg, theme:th.id, feats:feats, ok:lay.ok};
  };
  // a little top-down picture of a saved track
  B.thumb = function(t, w, h){
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c, t, true); return c.toDataURL();
  };
  var THCOL = {}; FK.THEMES.forEach(function(t){ THCOL[t.id] = t.col; });
  function dark(t){ return t.theme === 'cosmic' || t.theme === 'cave' || t.theme === 'moon'; }
  function draw(c, t, small){
    var x = c.getContext('2d'), W = c.width, H = c.height, lay = B.layout(t), p = lay.pts, i, minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
    for(i = 0; i < p.length; i++){ minx = Math.min(minx, p[i][0]); maxx = Math.max(maxx, p[i][0]); minz = Math.min(minz, p[i][1]); maxz = Math.max(maxz, p[i][1]); }
    var pad = small ? 10 : 46, sc = Math.min((W - pad*2)/Math.max(60, maxx - minx), (H - pad*2)/Math.max(60, maxz - minz)), ox = W/2 + (minx + maxx)/2*sc, oy = H/2 + (minz + maxz)/2*sc;
    function X(v){ return ox - v*sc; } function Y(v){ return oy - v*sc; }   // forward is up, a left turn goes left
    x.fillStyle = THCOL[t.theme] || '#3f9e3a'; x.fillRect(0, 0, W, H);
    if(!small){ x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; for(i = -20; i <= 20; i++){ x.beginPath(); x.moveTo(X(i*40), 0); x.lineTo(X(i*40), H); x.moveTo(0, Y(i*40)); x.lineTo(W, Y(i*40)); x.stroke(); } }
    var rw = Math.max(3, 16*sc);
    function path(a, b){ x.beginPath(); for(var j = a; j < b; j++){ if(j === a) x.moveTo(X(p[j][0]), Y(p[j][1])); else x.lineTo(X(p[j][0]), Y(p[j][1])); } }
    x.lineJoin = x.lineCap = 'round';
    // the way back (dashed until the track is good)
    path(lay.open - 1, p.length); x.lineTo(X(0), Y(0)); x.strokeStyle = lay.ok ? '#fff' : 'rgba(255,255,255,.55)'; x.lineWidth = rw + 3; if(!lay.ok && !small) x.setLineDash([rw*0.8, rw*0.9]); x.stroke(); x.strokeStyle = lay.ok ? (t.theme === 'star' ? '#4a6ae8' : '#555b66') : 'rgba(60,66,76,.6)'; x.lineWidth = rw; x.stroke(); x.setLineDash([]);
    path(0, lay.open); x.strokeStyle = '#fff'; x.lineWidth = rw + 3; x.stroke(); x.strokeStyle = t.theme === 'cosmic' ? '#4a6ae8' : t.theme === 'blizzard' ? '#9fc4e0' : '#555b66'; x.lineWidth = rw; x.stroke();
    // a bridge top is drawn again on top, with dark edges, so it reads as going over the road below
    var hi = false, anyHi = false; x.beginPath(); for(i = 0; i < lay.open; i++){ if(p[i][2] >= CLEAR){ if(hi) x.lineTo(X(p[i][0]), Y(p[i][1])); else { x.moveTo(X(p[i][0]), Y(p[i][1])); hi = true; anyHi = true; } } else hi = false; }
    if(anyHi){ x.lineCap = 'butt'; x.strokeStyle = '#20242c'; x.lineWidth = rw + 5; x.stroke(); x.strokeStyle = '#ffe9a0'; x.lineWidth = rw + 1.5; x.stroke(); x.strokeStyle = t.theme === 'cosmic' ? '#6a86ff' : '#7a808c'; x.lineWidth = rw - 1; x.stroke(); x.lineCap = 'round'; }
    // features
    function at(s){ for(var j = 1; j < p.length; j++) if(p[j][3] >= s) return p[j]; return p[p.length - 1]; }
    lay.feats.forEach(function(f){ var q = at(f.s != null ? f.s : (f.s0 + f.s1)/2), cx = X(q[0]), cy = Y(q[1]), r = Math.max(3, rw*0.42); x.beginPath();
      if(f.t === 'loop'){ var q2 = at(f.s + 34); x.arc(X(q2[0]), Y(q2[1]), r*1.5, 0, 7); x.strokeStyle = '#ffd23a'; x.lineWidth = Math.max(2, r*0.6); x.stroke(); return; }
      x.arc(cx, cy, r, 0, 7); x.fillStyle = f.t === 'jump' ? '#ff7a1a' : f.t === 'boost' ? '#ffd23a' : f.t === 'items' ? '#5dd6ff' : '#7a4a2a'; x.fill(); });
    // hills are a lighter stretch
    x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = rw*0.5; x.beginPath(); var on = false; for(i = 0; i < lay.open; i++){ if(p[i][2] > 0.5){ if(on) x.lineTo(X(p[i][0]), Y(p[i][1])); else { x.moveTo(X(p[i][0]), Y(p[i][1])); on = true; } } else on = false; } x.stroke();
    if(B.clash && !small && !lay.ok){ x.fillStyle = 'rgba(255,40,60,.75)'; B.clash.forEach(function(q){ x.beginPath(); x.arc(X(q[0]), Y(q[1]), rw*0.9, 0, 7); x.fill(); }); }
    // start line and the arrow at the end of the road
    x.strokeStyle = '#ffd23a'; x.lineWidth = Math.max(2, rw*0.3); x.beginPath(); x.moveTo(X(-9), Y(0)); x.lineTo(X(9), Y(0)); x.stroke();
    if(!small){ var e = p[lay.open - 1], e0 = p[lay.open - 2], ang = Math.atan2(Y(e[1]) - Y(e0[1]), X(e[0]) - X(e0[0])); x.save(); x.translate(X(e[0]), Y(e[1])); x.rotate(ang); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(rw*0.9, 0); x.lineTo(-rw*0.3, -rw*0.6); x.lineTo(-rw*0.3, rw*0.6); x.fill(); x.restore(); }
    return lay;
  }

  // ---- the screen
  var scr = A.addScreen('builder', 'dim');
  scr.innerHTML = '<div id="bwrap"><div id="bmap"><canvas></canvas><div id="bmsg"></div></div><div id="bside"><div id="bpieces"></div><div class="row" id="brow1"></div><div class="row" id="brow2"></div><div id="bslots"></div></div></div>';
  var cv = scr.querySelector('canvas'), msg = scr.querySelector('#bmsg'), pcs = scr.querySelector('#bpieces'), row1 = scr.querySelector('#brow1'), row2 = scr.querySelector('#brow2'), slots = scr.querySelector('#bslots'), pcBtns = {}, flipB, themeB, testB, saveB;
  // stand-in drawing, only used if sprites/piece-bridge.webp has not been made by tools/cut_art.py
  function bridgeIcon(){
    var c = document.createElement('canvas'); c.width = 128; c.height = 96; var x = c.getContext('2d');
    x.lineCap = 'round'; x.strokeStyle = '#2c3138'; x.lineWidth = 30; x.beginPath(); x.moveTo(64, 92); x.lineTo(64, 6); x.stroke(); x.strokeStyle = '#6a7079'; x.lineWidth = 24; x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(64, 92); x.lineTo(64, 6); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#8d9399'; x.fillRect(22, 58, 9, 30); x.fillRect(97, 58, 9, 30);
    x.strokeStyle = '#7a1a22'; x.lineWidth = 34; x.beginPath(); x.moveTo(4, 70); x.quadraticCurveTo(64, 14, 124, 70); x.stroke(); x.strokeStyle = '#c8102e'; x.lineWidth = 28; x.stroke(); x.strokeStyle = '#59606a'; x.lineWidth = 20; x.stroke();
    x.strokeStyle = '#ffd23a'; x.lineWidth = 3; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(4, 70); x.quadraticCurveTo(64, 14, 124, 70); x.stroke();
    return c.toDataURL();
  }
  ORDER.forEach(function(k){
    var b = FK.btn('<img alt="" src="' + (FK.HAVE['sprites/piece-' + k] ? 'sprites/piece-' + k + '.webp' : k === 'bridge' ? bridgeIcon() : FK.pic('sprites/piece-' + k, PIECES[k].n)) + '">' + PIECES[k].n, 'pc', function(){ if(B.cur.pieces.length >= 40){ FK.toast('That is a lot of road! 40 pieces is the most.'); return; } B.cur.pieces.push({k:k, l:B.flip ? 1 : 0}); B.dirty = true; refresh(); }, pcs); pcBtns[k] = b;
  });
  flipB = FK.btn('', 'pc', function(){ B.flip = !B.flip; refresh(); }, pcs);
  FK.btn('Undo', 'btn alt sm', function(){ B.cur.pieces.pop(); B.dirty = true; refresh(); }, row1);
  FK.btn('Clear', 'btn alt sm', function(){ B.cur.pieces = []; B.dirty = true; refresh(); }, row1);
  themeB = FK.btn('', 'btn alt sm', function(){ var i = 0; FK.THEMES.forEach(function(t, j){ if(t.id === B.cur.theme) i = j; }); B.cur.theme = FK.THEMES[(i + 1) % FK.THEMES.length].id; B.dirty = true; refresh(); }, row1);
  testB = FK.btn('Test Drive', 'btn go sm', function(){ B.test(); }, row2);
  saveB = FK.btn('Save', 'btn sm', function(){ save(); }, row2);
  FK.btn('New', 'btn alt sm', function(){ B.cur = blank(); B.slot = -1; refresh(); }, row2);
  var backB = FK.btn('Back', 'btn alt sm', function(){ A.show('title'); }, row2); backB.setAttribute('data-back', '');
  function save(){
    var list = B.list(); if(!B.layout(B.cur).ok){ FK.toast('Finish the loop first: ' + B.layout(B.cur).why); return false; }
    if(B.slot >= 0 && list[B.slot]) list[B.slot] = B.cur; else { if(list.length >= 8){ FK.toast('All 8 save spots are full. Delete one first.'); return false; } list.push(B.cur); B.slot = list.length - 1; }
    FK.save('tracks', list); B.dirty = false; FK.toast('Saved "' + B.cur.name + '". Find it in Single Race, Knockout, Time Trial and My Cup.'); refresh(); return true;
  }
  function refresh(){
    var r = cv.parentNode.getBoundingClientRect(), w = A.turn ? r.height : r.width, h = A.turn ? r.width : r.height; if(w < 10) return;
    cv.width = Math.round(w); cv.height = Math.round(h);
    var lay = draw(cv, B.cur, false);
    msg.textContent = B.cur.name + ' - ' + Math.round(lay.L) + ' m - ' + (lay.ok ? 'Ready to race!' : lay.why);
    msg.style.color = lay.ok ? '#b8ffb0' : '#ffe9a0';
    flipB.innerHTML = '<span style="font-size:2em;line-height:1">' + (B.flip ? '&#8630;' : '&#8631;') + '</span>Turns go ' + (B.flip ? 'LEFT' : 'RIGHT');
    pcBtns.gentle.classList.toggle('flip', B.flip); pcBtns.sharp.classList.toggle('flip', B.flip);
    themeB.textContent = 'Theme: ' + (FK.THEMES.filter(function(t){ return t.id === B.cur.theme; })[0] || FK.THEMES[0]).n;
    testB.disabled = !lay.ok; saveB.disabled = !lay.ok;
    slots.innerHTML = '';
    var list = B.list(); if(!list.length) slots.innerHTML = '<div class="slot"><span>No saved tracks yet. Lay road, then Save.</span></div>';
    list.forEach(function(t, i){ var d = FK.el('div', 'slot', null, slots); FK.el('span', '', (i === B.slot ? '&#9654; ' : '') + t.name, d);
      FK.btn('Edit', '', function(){ B.cur = JSON.parse(JSON.stringify(t)); B.slot = i; refresh(); }, d);
      FK.btn('Name', '', function(){ var nm = window.prompt('Name this track:', t.name); if(nm){ nm = nm.replace(/[<>&]/g, '').slice(0, 20).trim(); if(nm){ var l = B.list(); l[i].name = nm; FK.save('tracks', l); if(B.slot === i) B.cur.name = nm; refresh(); } } }, d);
      FK.btn('Delete', '', function(ev, b){ if(b.textContent !== 'Sure?'){ b.textContent = 'Sure?'; return; } var l = B.list(); l.splice(i, 1); FK.save('tracks', l); FK.del('ghost-custom' + i); if(B.slot === i) B.slot = -1; else if(B.slot > i) B.slot--; refresh(); }, d); });
  }
  B.open = function(){ if(!B.cur){ B.cur = blank(); B.slot = -1; } A.show('builder'); refresh(); };
  B.test = function(){
    var def = B.def(B.cur); if(!def.ok) return;
    A.start({mode:'test', def:def, cls:1, laps:1, players:[{prof:FK.Menus.profile(0)}], quit:function(){ B.open(); }, onEnd:function(){ A.stop(); B.open(); FK.toast('Nice drive! Save it to race it in the other modes.'); }});
  };
  FK.onResize = function(){ if(A.screen === 'builder') refresh(); };
})();
