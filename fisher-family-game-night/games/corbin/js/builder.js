// Corbin's Kart Clash - Track Builder: snap road pieces together, test drive, save, then race it.
'use strict';
(function(){
  var A = KC.App, PI = Math.PI, B = KC.Builder = {cur:null, flip:false};
  var PIECES = B.PIECES = {
    straight:{n:'Straight', len:32}, gentle:{n:'Easy turn', turn:PI/4, r:44}, sharp:{n:'Sharp turn', turn:PI/2, r:24}, hill:{n:'Hill', len:56, hill:6.5},
    jump:{n:'Jump', len:40, feat:'jump'}, loop:{n:'Loop', len:84, feat:'loop'}, tunnel:{n:'Tunnel', len:36, feat:'tunnel'}, boost:{n:'Boost', len:26, feat:'boost'}, items:{n:'Items', len:26, feat:'items'},
    bridge:{n:'Bridge', len:124, bridge:8}   // up a ramp, a long flat top that other road may pass under, and down again
  };
  var ORDER = ['straight', 'gentle', 'sharp', 'hill', 'bridge', 'jump', 'loop', 'tunnel', 'boost', 'items'];
  var CLEAR = 6;   // road this much higher than the road under it counts as a bridge, not a crash
  function ramp(u){ var e = u < 0.3 ? u/0.3 : u > 0.7 ? (1 - u)/0.3 : 1; return e*e*(3 - 2*e); }
  B.list = function(){ return KC.load('tracks', []); };
  function blank(){ return {name:'My Track ' + (B.list().length + 1), theme:'backyard', pieces:[]}; }

  // walk the pieces like a turtle; returns the centre line, the features and whether the loop can be closed
  B.layout = function(t){
    var x = 0, z = 0, h = 0, s = 0, pts = [], feats = [], marks = [], STEP = 4, i, k;
    function put(y){ pts.push([x, z, y || 0, s]); }
    function fwd(len, yf, mark){ var n = Math.round(len/STEP), d = len/n; for(var j = 0; j < n; j++){ x += Math.sin(h)*d; z += Math.cos(h)*d; s += d; put(yf ? yf((j + 1)/n) : 0); } }
    put(0); fwd(28);   // the start straight is always there
    t.pieces.forEach(function(pc){
      var P = PIECES[pc.k], s0 = s, i0 = pts.length - 1; if(!P) return;
      if(P.turn){ var arc = P.turn*P.r, n = Math.round(arc/STEP), d = arc/n, dh = P.turn/n*(pc.l ? 1 : -1); for(k = 0; k < n; k++){ h += dh/2; x += Math.sin(h)*d; z += Math.cos(h)*d; h += dh/2; s += d; put(0); } }
      else if(P.hill) fwd(P.len, function(u){ return P.hill*Math.pow(Math.sin(PI*u), 2); });
      else if(P.bridge) fwd(P.len, function(u){ return P.bridge*ramp(u); });
      else fwd(P.len);
      if(P.feat === 'jump') feats.push({t:'jump', s:s0 + P.len*0.45});
      else if(P.feat === 'loop') feats.push({t:'loop', s:s0 + 8});
      else if(P.feat === 'tunnel') feats.push({t:'tunnel', k:'barn', s0:s0 + 3, s1:s0 + P.len - 3});
      else if(P.feat === 'boost') feats.push({t:'boost', s:s0 + P.len/2, d:0});
      else if(P.feat === 'items') feats.push({t:'items', s:s0 + P.len/2});
      marks.push([i0, pts.length - 1]);
    });
    var open = pts.length, ex = x, ez = z, eh = h;
    // the last stretch: a smooth curve from the end of the last piece back to just behind the start line
    var tx = 0, tz = -26, dist = Math.hypot(tx - ex, tz - ez), c = Math.max(14, dist*0.42), ok = true, why = '';
    var p0 = [ex, ez], p1 = [ex + Math.sin(eh)*c, ez + Math.cos(eh)*c], p2 = [tx, tz - c], p3 = [tx, tz];
    var n2 = Math.max(4, Math.round(dist*1.25/STEP)), prev = [ex, ez], closeLen = 0, minR = 1e9, ph = eh;
    for(i = 1; i <= n2; i++){ var u = i/n2, a = 1 - u, bx = a*a*a*p0[0] + 3*a*a*u*p1[0] + 3*a*u*u*p2[0] + u*u*u*p3[0], bz = a*a*a*p0[1] + 3*a*a*u*p1[1] + 3*a*u*u*p2[1] + u*u*u*p3[1], dl = Math.hypot(bx - prev[0], bz - prev[1]);
      var hh = Math.atan2(bx - prev[0], bz - prev[1]), dh2 = Math.abs(KC.wrapA(hh - ph)); if(i > 1 && dh2 > 1e-4) minR = Math.min(minR, dl/dh2); ph = hh;
      closeLen += dl; s += dl; pts.push([bx, bz, 0, s]); prev = [bx, bz]; }
    // from there straight up to the line
    var back = Math.round(26/STEP); for(i = 1; i < back; i++){ s += 26/back; pts.push([0, -26 + i*26/back, 0, s]); }
    s += 26/back;
    if(t.pieces.length < 3){ ok = false; why = 'Add at least 3 pieces.'; }
    else if(minR < 13){ ok = false; var fwdGap = (tx - ex)*Math.sin(eh) + (tz - ez)*Math.cos(eh); why = dist < 44 ? 'Not closed: the road ends too close to the start line to curve back in. Add a Straight, or delete the last piece.' : fwdGap < 0 ? 'Not closed: the road is heading away from the start. Add turns until the arrow points back toward the yellow start line.' : 'Not closed: the way back to the start is too tight a bend. Add a turn toward the yellow start line, or a Straight.'; }
    else {
      // the road may not run into itself; it may cross under the high flat top of a bridge
      var W2 = 19*19;
      outer: for(i = 0; i < pts.length; i += 2){ for(var j = i + 2; j < pts.length; j += 2){ var along = Math.min(pts[j][3] - pts[i][3], s - (pts[j][3] - pts[i][3])); if(along < 46) continue; var dx = pts[i][0] - pts[j][0], dz = pts[i][1] - pts[j][1]; if(dx*dx + dz*dz < W2 && Math.abs(pts[i][2] - pts[j][2]) < CLEAR){ ok = false; why = pts[i][2] > 1 || pts[j][2] > 1 ? 'Cross under the flat top of the bridge, not its ramps (red).' : 'The road runs into itself (red). Undo, turn the other way, or go over it with a Bridge.'; B.clash = [pts[i], pts[j]]; break outer; } } }
    }
    if(ok) B.clash = null;
    return {pts:pts, feats:feats, marks:marks, L:s, open:open, ok:ok, why:why};
  };
  // a track the race code can build
  B.def = function(t, idx){
    var lay = B.layout(t), th = KC.THEMES.filter(function(q){ return q.id === t.theme; })[0] || KC.THEMES[0], L = lay.L;
    var feats = lay.feats.map(function(f){ var o = {t:f.t}; if(f.k) o.k = f.k; if(f.s != null) o.f = f.s/L; if(f.s0 != null){ o.f0 = f.s0/L; o.f1 = f.s1/L; } if(f.d != null) o.d = f.d; return o; });
    if(!feats.some(function(f){ return f.t === 'items'; })){ feats.push({t:'items', f:0.3}); feats.push({t:'items', f:0.7}); }
    return {id:'custom' + (idx == null ? '' : idx), custom:true, name:t.name, blurb:'Built in the Track Builder.', poly:lay.pts.map(function(p){ return [p[0], p[1], p[2]]; }), w:16, shoulder:3.5,
      sky:th.sky, sky2:th.sky2, laps:Math.max(1, Math.min(9, t.laps || 3)), ground:th.ground, road:th.road, fog:th.fog, music:th.music, night:th.night, lowg:th.lowg, theme:th.id, feats:feats, ok:lay.ok};
  };
  // a little top-down picture of a saved track
  B.thumb = function(t, w, h){
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c, t, true); return c.toDataURL();
  };
  var THCOL = B.THCOL = {backyard:'#3f9e3a', corn:'#7a9a3a', stadium:'#3a8f3a', town:'#5a9a4a', quarry:'#8d9096', snow:'#dfe8f2', candy:'#ffb8d8', toy:'#b9773f', barn:'#1f2a4a', star:'#1a1040'};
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
    path(0, lay.open); x.strokeStyle = '#fff'; x.lineWidth = rw + 3; x.stroke(); x.strokeStyle = t.theme === 'star' ? '#4a6ae8' : t.theme === 'snow' ? '#9fc4e0' : '#555b66'; x.lineWidth = rw; x.stroke();
    // a bridge top is drawn again on top, with dark edges, so it reads as going over the road below
    var hi = false, anyHi = false; x.beginPath(); for(i = 0; i < lay.open; i++){ if(p[i][2] >= CLEAR){ if(hi) x.lineTo(X(p[i][0]), Y(p[i][1])); else { x.moveTo(X(p[i][0]), Y(p[i][1])); hi = true; anyHi = true; } } else hi = false; }
    if(anyHi){ x.lineCap = 'butt'; x.strokeStyle = '#20242c'; x.lineWidth = rw + 5; x.stroke(); x.strokeStyle = '#ffe9a0'; x.lineWidth = rw + 1.5; x.stroke(); x.strokeStyle = t.theme === 'star' ? '#6a86ff' : '#7a808c'; x.lineWidth = rw - 1; x.stroke(); x.lineCap = 'round'; }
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
    if(!small && B.at > 0 && lay.marks[B.at - 1]){ var mk = lay.marks[B.at - 1]; path(mk[0], mk[1] + 1); x.strokeStyle = 'rgba(255,210,58,.95)'; x.lineWidth = Math.max(2, rw*0.28); x.setLineDash([rw*0.5, rw*0.4]); x.stroke(); x.setLineDash([]); }
    if(!small){ var ci = B.at != null && B.at < t.pieces.length ? (B.at > 0 ? lay.marks[B.at - 1][1] : lay.marks[0] ? lay.marks[0][0] : lay.open - 1) : lay.open - 1, e = p[ci], e0 = p[Math.max(0, ci - 1)], ang = Math.atan2(Y(e[1]) - Y(e0[1]), X(e[0]) - X(e0[0])); x.save(); x.translate(X(e[0]), Y(e[1])); x.rotate(ang); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(rw*0.9, 0); x.lineTo(-rw*0.3, -rw*0.6); x.lineTo(-rw*0.3, rw*0.6); x.fill(); x.restore(); }
    return lay;
  }

  // ---- the screen
  var scr = A.addScreen('builder', 'dim');
  scr.innerHTML = '<div id="bwrap"><div id="bmap"><canvas></canvas><div id="bmsg"></div><div id="bstat"></div></div><div id="bside"><div id="bpieces"></div><div class="brow" id="brow0"></div><div class="brow" id="brow1"></div><div class="brow" id="brow2"></div><div class="brow" id="brow3"></div><div id="bhelp"><b>How to build:</b> 1. Tap pieces to lay road from the yellow arrow. 2. Steer the road back round toward the yellow start line; the dashed road shows how it will join up. 3. When it says <i>Loop closed</i>, Test Drive it, Save it, then race it from My Tracks.<br><b>Fixing:</b> Back and On move the arrow along the road, so you can add or delete a piece in the middle. Flip turn swaps left and right.</div></div></div>';
  var cv = scr.querySelector('canvas'), msg = scr.querySelector('#bmsg'), stat = scr.querySelector('#bstat'), pcs = scr.querySelector('#bpieces'), rows = [0, 1, 2, 3].map(function(i){ return scr.querySelector('#brow' + i); }), pcBtns = {}, flipB, themeB, lapsB, nameB, testB, saveB, undoB, redoB, delB, flipPB, listB, prevB, nextB;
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
  // ---- undo and redo: every change is a snapshot
  var hist = [], hi = -1;
  function snap(){ hist = hist.slice(0, hi + 1); hist.push(JSON.stringify({c:B.cur, at:B.at})); if(hist.length > 100) hist.shift(); hi = hist.length - 1; }
  function back(i){ var o = JSON.parse(hist[i]); B.cur = o.c; B.at = o.at; hi = i; B.dirty = true; refresh(); }
  function change(fn){ fn(); B.dirty = true; snap(); refresh(); }
  function load(t, slot){ B.cur = JSON.parse(JSON.stringify(t)); if(!B.cur.pieces) B.cur.pieces = []; B.cur.pieces = B.cur.pieces.filter(function(pc){ return pc && PIECES[pc.k]; }); B.slot = slot; B.at = B.cur.pieces.length; hist = []; hi = -1; snap(); B.dirty = false; }
  function theme(id){ return KC.THEMES.filter(function(t){ return t.id === id; })[0] || KC.THEMES[0]; }

  ORDER.forEach(function(k){
    var b = KC.btn('<img alt="" src="' + (k === 'bridge' && !(KC.HAVE && KC.HAVE.bridge) ? bridgeIcon() : 'sprites/' + (k === 'items' ? 'item-box' : 'piece-' + k) + '.webp') + '">' + PIECES[k].n, 'pc', function(){ if(B.cur.pieces.length >= 40){ KC.toast('That is a lot of road! 40 pieces is the most.'); return; } change(function(){ B.cur.pieces.splice(B.at, 0, {k:k, l:B.flip ? 1 : 0}); B.at++; }); }, pcs); pcBtns[k] = b;
  });
  flipB = KC.btn('', 'pc', function(){ B.flip = !B.flip; refresh(); }, pcs);
  delB = KC.btn('<span class="big">&#10006;</span>Delete piece', 'pc del', function(){ if(B.at < 1) return; change(function(){ B.cur.pieces.splice(B.at - 1, 1); B.at--; }); }, pcs);
  // moving along the road, and changing what is there
  prevB = KC.btn('&#9664; Back', 'btn alt sm', function(){ if(B.at > 0){ B.at--; refresh(); } }, rows[0]); prevB.setAttribute('aria-label', 'Move back one piece');
  nextB = KC.btn('On &#9654;', 'btn alt sm', function(){ if(B.at < B.cur.pieces.length){ B.at++; refresh(); } }, rows[0]); nextB.setAttribute('aria-label', 'Move on one piece');
  flipPB = KC.btn('Flip turn', 'btn alt sm', function(){ var pc = B.cur.pieces[B.at - 1]; if(!pc || !PIECES[pc.k].turn) return; change(function(){ pc = B.cur.pieces[B.at - 1]; pc.l = pc.l ? 0 : 1; }); }, rows[0]);
  undoB = KC.btn('Undo', 'btn alt sm', function(){ if(hi > 0) back(hi - 1); }, rows[0]);
  redoB = KC.btn('Redo', 'btn alt sm', function(){ if(hi < hist.length - 1) back(hi + 1); }, rows[0]);
  themeB = KC.btn('', 'btn alt sm', function(){ openThemes(); }, rows[1]);
  lapsB = KC.btn('', 'btn alt sm', function(){ change(function(){ B.cur.laps = ((B.cur.laps || 3) % 5) + 1; }); }, rows[1]);
  nameB = KC.btn('Name', 'btn alt sm', function(){ openName(); }, rows[1]);
  KC.btn('Mirror', 'btn alt sm', function(){ if(!B.cur.pieces.length) return; change(function(){ B.cur.pieces.forEach(function(pc){ if(PIECES[pc.k].turn) pc.l = pc.l ? 0 : 1; }); }); }, rows[2]).title = 'Swap every left turn for a right turn';
  KC.btn('Clear', 'btn alt sm', function(){ if(!B.cur.pieces.length) return; change(function(){ B.cur.pieces = []; B.at = 0; }); }, rows[2]);
  testB = KC.btn('Test Drive', 'btn go sm', function(){ B.test(); }, rows[3]);
  saveB = KC.btn('Save', 'btn sm', function(){ save(); }, rows[3]);
  listB = KC.btn('My Tracks', 'btn alt sm', function(){ openList(B.slot); }, rows[2]);
  KC.btn('New', 'btn alt sm', function(){ load(blank(), -1); refresh(); }, rows[2]);
  var backB = KC.btn('Menu', 'btn alt sm', function(){ A.show('title'); }, rows[3]); backB.setAttribute('data-back', '');
  // times and ghosts belong to the road as it was: forget them when a saved track changes shape
  function forget(i){ var recs = KC.load('records', {}), ch = false; for(var c = 0; c < 6; c++){ KC.del('ghost-custom' + i + '-' + c); if(recs['custom' + i + '-' + c] != null){ delete recs['custom' + i + '-' + c]; ch = true; } } if(ch) KC.save('records', recs); }
  function save(){
    var list = B.list(), lay = B.layout(B.cur); if(!lay.ok){ KC.toast('Close the loop first. ' + lay.why, 5); return false; }
    var t = JSON.parse(JSON.stringify(B.cur));
    if(B.slot >= 0 && list[B.slot]){ if(JSON.stringify(list[B.slot].pieces) !== JSON.stringify(t.pieces) || (list[B.slot].laps || 3) !== (t.laps || 3)) forget(B.slot); list[B.slot] = t; }
    else { if(list.length >= 8){ KC.toast('All 8 save spots are full. Open My Tracks and delete one first.', 5); return false; } list.push(t); B.slot = list.length - 1; }
    KC.save('tracks', list); B.dirty = false; KC.toast('Saved "' + B.cur.name + '". Race it from My Tracks, or find it in Single Race, Knockout, Time Trial and My Cup.', 5); refresh(); return true;
  }
  function refresh(){
    if(A.screen !== 'builder') return;
    var r = cv.parentNode.getBoundingClientRect(), w = A.turn ? r.height : r.width, h = A.turn ? r.width : r.height; if(w < 10) return;
    cv.width = Math.round(w); cv.height = Math.round(h);
    var lay = draw(cv, B.cur, false), n = B.cur.pieces.length, sel = B.cur.pieces[B.at - 1], th = theme(B.cur.theme);
    msg.textContent = B.cur.name + (B.dirty ? ' *' : '') + ' \u00b7 ' + th.n + ' \u00b7 ' + (B.cur.laps || 3) + ' laps \u00b7 ' + Math.round(lay.L) + ' m \u00b7 ' + n + '/40 pieces';
    stat.textContent = lay.ok ? '\u2714 Loop closed: ready to race!' : (n < 3 ? '' : '\u2716 ') + lay.why; stat.className = lay.ok ? 'ok' : 'no';
    flipB.innerHTML = '<span class="big">' + (B.flip ? '&#8630;' : '&#8631;') + '</span>Turns go ' + (B.flip ? 'LEFT' : 'RIGHT');
    pcBtns.gentle.classList.toggle('flip', B.flip); pcBtns.sharp.classList.toggle('flip', B.flip);
    themeB.textContent = 'Theme: ' + th.n; lapsB.textContent = 'Laps: ' + (B.cur.laps || 3); listB.textContent = 'My Tracks (' + B.list().length + ')';
    testB.disabled = !lay.ok; saveB.disabled = !lay.ok; undoB.disabled = hi <= 0; redoB.disabled = hi >= hist.length - 1; delB.disabled = B.at < 1; prevB.disabled = B.at < 1; nextB.disabled = B.at >= n; flipPB.disabled = !(sel && PIECES[sel.k].turn);
    Object.keys(pcBtns).forEach(function(k){ pcBtns[k].classList.toggle('cur', !!sel && sel.k === k); });
  }
  B.open = function(){ if(!B.cur) load(blank(), -1); A.show('builder'); refresh(); };
  B.test = function(){
    var def = B.def(B.cur); if(!def.ok) return;
    A.start({mode:'test', def:def, cls:1, laps:1, players:[{prof:KC.Menus.profile(0)}], quit:function(){ B.open(); }, onEnd:function(){ A.stop(); B.open(); KC.toast(B.dirty ? 'Nice drive! Save it to race it in the other modes.' : 'Nice drive!'); }});
  };

  // ---- pick a theme: the ground, road, sky and scenery of the track
  var thScr = A.addScreen('bthemes', 'dim');
  function swatch(th){
    var c = document.createElement('canvas'); c.width = 120; c.height = 80; var x = c.getContext('2d'), SKY = {day:['#3fa9f5', '#bfe6ff'], sunset:['#ff5a7a', '#ffb347'], snow:['#aeb6c2', '#e6edf5'], night:['#0c1238', '#2a3470'], space:['#1a0b4a', '#4a1a7a'], room:['#3f8fe0', '#62a8ee']}[th.sky2 || th.sky] || ['#3fa9f5', '#bfe6ff'];
    var g = x.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, SKY[0]); g.addColorStop(1, SKY[1]); x.fillStyle = g; x.fillRect(0, 0, 120, 46);
    if(th.sky === 'space' || th.sky === 'night'){ x.fillStyle = '#fff'; for(var i = 0; i < 14; i++) x.fillRect((i*37) % 118, (i*23) % 40, 2, 2); }
    x.fillStyle = THCOL[th.id] || '#3f9e3a'; x.fillRect(0, 46, 120, 34);
    x.fillStyle = {asphalt:'#555b66', dirt:'#a0623a', brick:'#b0503c', ice:'#9fc4e0', star:'#4a6ae8'}[th.road] || '#555b66'; x.beginPath(); x.moveTo(48, 46); x.lineTo(72, 46); x.lineTo(104, 80); x.lineTo(16, 80); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(48, 46); x.lineTo(16, 80); x.moveTo(72, 46); x.lineTo(104, 80); x.stroke();
    return c.toDataURL();
  }
  var THSAY = {backyard:'Trees and bushes', corn:'Tall corn and barns', stadium:'Stands full of fans', town:'Shops, houses, street lamps', quarry:'Rocks and pines at sunset', snow:'Icy road, snowmen', candy:'Lollipops and gumdrops', toy:'Giant blocks and books', barn:'Night, pumpkins, lanterns', star:'Floaty jumps in space'};
  function openThemes(){
    thScr.innerHTML = '<h2>Pick a theme</h2><p class="sub">The ground, the road, the sky and what stands beside your track.</p>'; var g = KC.el('div', 'grid', null, thScr); g.style.gridTemplateColumns = 'repeat(5,1fr)'; g.style.alignContent = 'center';
    KC.THEMES.forEach(function(th){ KC.btn('<img alt="" src="' + swatch(th) + '"><span class="t">' + th.n + '</span><small>' + (THSAY[th.id] || '') + '</small>', 'card cup' + (th.id === B.cur.theme ? ' sel' : ''), function(){ if(th.id !== B.cur.theme){ B.cur.theme = th.id; B.dirty = true; snap(); } B.open(); }, g); });
    KC.btn('Back', 'btn alt sm', function(){ B.open(); }, KC.el('div', 'row', null, thScr)).setAttribute('data-back', '');
    A.show('bthemes');
  }

  // ---- name the track: two word wheels (so a controller can do it), or type one
  var nmScr = A.addScreen('bname', 'dim'), W1 = ['Fisher', 'Corbin\'s', 'Caleb\'s', 'Claire\'s', 'Buckeye', 'Turbo', 'Twisty', 'Loopy', 'Mega', 'Speedy', 'Snowy', 'Spooky', 'Starry', 'Candy', 'Muddy', 'Wild', 'Toby\'s', 'Super'], W2 = ['Speedway', 'Loop', 'Dash', 'Raceway', 'Circuit', 'Rally', 'Run', 'Ring', 'Twister', 'Canyon', 'Cup Track', 'Drag Strip', 'Zoomer', 'Derby'];
  function openName(){
    var nm = B.cur.name, i1 = Math.max(0, W1.indexOf(nm.split(' ')[0])), i2 = Math.max(0, W2.indexOf(nm.split(' ').slice(1).join(' ')));
    nmScr.innerHTML = '<h2>Name your track</h2>'; var body = KC.el('div', '', null, nmScr); body.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5em';
    var show = KC.el('div', 'bnm', '', body);
    function set(v){ nm = v; show.textContent = nm; }
    function wheel(list, get, put){ var r = KC.el('div', 'row', null, body); KC.btn('&#9664;', 'btn alt sm', function(){ put((get() + list.length - 1) % list.length); set(W1[i1] + ' ' + W2[i2]); }, r); var lab = KC.el('span', 'lbl', '', r); lab.style.minWidth = '7em'; lab.style.textAlign = 'center'; KC.btn('&#9654;', 'btn alt sm', function(){ put((get() + 1) % list.length); set(W1[i1] + ' ' + W2[i2]); }, r); return function(){ lab.textContent = list[get()]; }; }
    var s1 = wheel(W1, function(){ return i1; }, function(v){ i1 = v; s1(); }), s2 = wheel(W2, function(){ return i2; }, function(v){ i2 = v; s2(); }); s1(); s2(); set(nm);
    var r = KC.el('div', 'row', null, nmScr);
    KC.btn('Type a name', 'btn alt sm', function(){ var v = window.prompt('Name this track:', nm); if(v){ v = v.replace(/[<>&]/g, '').slice(0, 20).trim(); if(v) set(v); } }, r);
    KC.btn('Cancel', 'btn alt sm', function(){ B.open(); }, r).setAttribute('data-back', '');
    KC.btn('OK', 'btn go sm', function(){ if(nm !== B.cur.name){ B.cur.name = nm; B.dirty = true; snap(); if(B.slot >= 0){ var l = B.list(); if(l[B.slot]){ l[B.slot].name = nm; KC.save('tracks', l); } } } B.open(); }, r);
    A.show('bname');
  }

  // ---- my tracks: edit, race, copy, delete
  var lsScr = A.addScreen('btracks', 'dim'), lsSel = 0;
  function openList(pick){
    var list = B.list(); lsSel = Math.max(0, Math.min(list.length - 1, pick != null && pick >= 0 ? pick : lsSel));
    lsScr.innerHTML = '<h2>My Tracks</h2><p class="sub" id="lssub"></p>'; var g = KC.el('div', 'grid', null, lsScr); g.style.gridTemplateColumns = 'repeat(4,1fr)'; g.style.alignContent = 'center';
    var sub = lsScr.querySelector('#lssub'), cards = [], bar = KC.el('div', 'row', null, lsScr), acts = [];
    function sync(){ cards.forEach(function(c, i){ c.classList.toggle('sel', i === lsSel); }); var t = list[lsSel], ok = t && B.layout(t).ok; sub.textContent = !list.length ? 'No saved tracks yet. Build one, close the loop and press Save.' : 'Picked: ' + t.name + ' \u00b7 ' + theme(t.theme).n + ' \u00b7 ' + (t.laps || 3) + ' laps' + (ok ? '' : ' \u00b7 the loop is not closed yet, so it cannot be raced'); acts.forEach(function(b){ b.disabled = !t || (b.needOk && !ok); }); }
    list.forEach(function(t, i){ cards.push(KC.btn('<img alt="" src="' + B.thumb(t, 240, 160) + '"><span class="n">' + (i + 1) + '</span><span class="t">' + t.name + '</span>', 'card', function(){ lsSel = i; sync(); }, g)); });
    function act(label, cls, needOk, fn){ var b = KC.btn(label, cls, function(ev, bb){ if(list[lsSel]) fn(list[lsSel], lsSel, bb); }, bar); b.needOk = needOk; acts.push(b); return b; }
    KC.btn('Back', 'btn alt sm', function(){ B.open(); }, bar).setAttribute('data-back', '');
    act('Edit', 'btn sm', false, function(t, i){ load(t, i); B.open(); });
    act('Race', 'btn go sm', true, function(t, i){ KC.Menus.raceTrack(B.def(t, i), 'race'); });
    act('Time Trial', 'btn alt sm', true, function(t, i){ KC.Menus.raceTrack(B.def(t, i), 'tt'); });
    act('Copy', 'btn alt sm', false, function(t){ var l = B.list(); if(l.length >= 8){ KC.toast('All 8 save spots are full. Delete one first.'); return; } var c = JSON.parse(JSON.stringify(t)); c.name = (t.name.replace(/ copy$/, '') + ' copy').slice(0, 24); l.push(c); KC.save('tracks', l); lsSel = l.length - 1; openList(); KC.toast('Copied. Edit the copy to change it.'); });
    act('Delete', 'btn alt sm', false, function(t, i, b){
      if(b.textContent !== 'Sure?'){ b.textContent = 'Sure?'; setTimeout(function(){ b.textContent = 'Delete'; }, 3000); return; }
      var l = B.list(); l.splice(i, 1); KC.save('tracks', l); for(var j = i; j < 9; j++) forget(j); KC.del('ghost-custom' + i);
      var mc = KC.load('mycup', []) || []; KC.save('mycup', mc.filter(function(k){ return !/^custom/.test(k) || +k.slice(6) < i; }));
      if(B.slot === i){ B.slot = -1; B.dirty = true; } else if(B.slot > i) B.slot--; openList();
    });
    sync(); A.show('btracks');
  }
  B.openList = function(){ openList(); };
  // the picture on the main menu's Build a Track card: the newest saved track, or a sample one
  B.cardPic = function(){ var l = B.list(), t = l.length ? l[l.length - 1] : {name:'', theme:'backyard', pieces:[{k:'straight'}, {k:'sharp'}, {k:'jump'}, {k:'sharp'}, {k:'boost'}, {k:'straight'}, {k:'straight'}, {k:'sharp'}, {k:'items'}]}; var at = B.at; B.at = null; var u = B.thumb(t, 200, 130); B.at = at; return u; };
  KC.onResize = function(){ if(A.screen === 'builder') refresh(); };
})();
