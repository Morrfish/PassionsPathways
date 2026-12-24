// Erica: Hometown Hero - Build a House: a floor-plan designer on a grid (walls, doors, windows, floors, paint, furniture, second floor, roof).
(function(){
'use strict';
var E = window.E, P = E.plan, $ = E.$, HD = E.hd = {};
var cv = $('hcv'), cx = cv.getContext('2d'), plan, lvl = 0, tool = 'room', undo = [], S = 20, OX = 0, OY = 0, cw = 0, chh = 0, dpr = 1;
var sel = {floor:1, item:'couch', rot:0, paint:'ext', door:2}, guides = [], drag = null, hover = null, dirty = false;
var TOOLS = [['room', 'Room', null, 'Drag a box to make a room with walls and a floor.'], ['wall', 'Wall', 'wall', 'Tap or drag along the grid lines to add walls.'], ['door', 'Door', 'door', 'Tap a wall (or any grid line) to put a door there. Pick Garage door below for a wide car door.'],
  ['window', 'Window', 'window', 'Tap a wall to put a window there.'], ['floor', 'Floor', null, 'Pick a floor below, then drag over the squares.'], ['item', 'Furniture', 'furniture', 'Pick a thing below and tap a square. Tap it again to turn it.'],
  ['paint', 'Paint', 'paint', 'Pick siding, brick, stone or stucco for the outside, and colors for the inside walls.'], ['roof', 'Roof', 'roof', 'Pick the shape, the slope and the covering of the roof.'], ['extras', 'Extras', null, 'Add a chimney, a front porch or shutters. Tap again to take one away.'], ['erase', 'Erase', 'remove', 'Tap furniture, walls or floor squares to take them away.']];
var ICOL = {couch:'#5a7fb0', armchair:'#b0584a', tv:'#333', coffee:'#9a6a3c', table:'#9a6a3c', chair:'#b98a54', bed:'#e8e8f4', kidbed:'#9ad0f0', dresser:'#8a5a30', shelf:'#8a5a30', fridge:'#e8ecf0', stove:'#c8ccd0', sink:'#d8dce0', counter:'#d8c8a8', toilet:'#fff', tub:'#fff', vanity:'#d8c8a8', desk:'#9a6a3c', lamp:'#f2d24a', plant:'#4a9a4a', rug:'#c8504a', washer:'#e8ecf0', piano:'#2a2a2a', toybox:'#e8a030', stairs:'#c8a070'};

function snap(){ undo.push(JSON.stringify(plan)); if(undo.length > 40) undo.shift(); dirty = true; }
function commit(){ P.cur = plan; P.save(); E.S.house = 1; E.saveNow(); }
HD.open = function(from){
  HD.from = from || 'title'; plan = P.get(); lvl = 0; undo = []; drag = null; E.mode = 'hdes';
  E.ui.open('hdes'); buildTools(); setTool(tool); setTimeout(resize, 30);
};
HD.reload = function(){ plan = P.get(); lvl = 0; undo = []; drag = null; dirty = true; setTool(tool); draw(); };
function close(){ commit(); E.ui.close('hdes'); E.main.afterHouse(HD.from, dirty); dirty = false; }
function buildTools(){
  var box = $('htools'); box.innerHTML = '';
  TOOLS.forEach(function(t){ var b = document.createElement('button'); b.className = 'tb' + (t[2] ? '' : ' txt'); b.dataset.tool = t[0]; b.setAttribute('aria-label', t[1]); if(t[2]) b.innerHTML = '<img src="sprites/icon/' + t[2] + '.webp" alt="">'; else b.textContent = t[1]; b.onclick = function(){ E.sfx('click'); setTool(t[0]); }; box.appendChild(b); });
}
function setTool(t){
  tool = t; Array.prototype.forEach.call($('htools').children, function(b){ b.classList.toggle('sel', b.dataset.tool === t); });
  var info = TOOLS.filter(function(x){ return x[0] === t; })[0]; $('hhint').textContent = info[1] + ': ' + info[3] + (E.inp.usedPad ? '  \u2022  Controller: LB/RB tool, LT/RT options, stick + A on the plan' : '');
  $('hLevel').textContent = lvl ? 'Floor 2 \u21C5' : 'Floor 1 \u21C5';
  var o = $('hopts'); o.innerHTML = '';
  function ob(label, selOn, fn, css, cls){ var b = document.createElement('button'); b.className = 'ob' + (cls ? ' ' + cls : '') + (selOn ? ' sel' : ''); if(css) b.style.background = css; b.innerHTML = label; b.onclick = function(){ E.sfx('click'); fn(); setTool(tool); draw(); }; o.appendChild(b); return b; }
  function lab(tx){ var s = document.createElement('span'); s.textContent = tx; s.style.cssText = 'flex:none;font-size:calc(var(--u)*2.7);padding:0 .3em'; o.appendChild(s); }
  if(t === 'room' || t === 'floor') P.FLOORS.forEach(function(f, i){ var b = ob('', sel.floor === i + 1, function(){ sel.floor = i + 1; }, f.css, 'col'); b.setAttribute('aria-label', f.n); b.title = f.n; });
  else if(t === 'item'){ ob('Turn \u21BB', false, function(){ sel.rot = (sel.rot + 1) % 4; }); P.ITEM_ORDER.forEach(function(k){ if(k === 'stairs' && lvl === 1) return; ob('<i style="width:2.2em;height:1.4em;border-radius:.2em;background:' + ICOL[k] + ';display:block;border:1px solid #0006"></i>' + P.ITEMS[k].n, sel.item === k, function(){ sel.item = k; }); }); }
  else if(t === 'paint'){
    lab('Outside'); P.EXT.forEach(function(c, i){ var b = ob(c.tag ? '<span style="font-size:.72em;line-height:1;color:' + (c.dark ? '#222' : '#fff') + '">' + c.tag + '</span>' : '', plan.ext === i, function(){ snap(); plan.ext = i; }, c.css || P.hex(c.col), 'col'); b.setAttribute('aria-label', 'Outside ' + c.n); b.title = c.n; });
    lab('Inside walls'); P.INT.forEach(function(c, i){ var b = ob('', plan.int[lvl] === i, function(){ snap(); plan.int[lvl] = i; }, P.hex(c.col), 'col'); b.setAttribute('aria-label', 'Inside ' + c.n); });
    lab('Wallpaper'); var curWp = (plan.wp || [])[lvl] | 0, wcol = P.hex((P.INT[plan.int[lvl]] || P.INT[0]).col);
    P.WALLP.forEach(function(w, i){ var need = w.need && E.heartLevel().lvl < w.need ? w.need : 0;
      var b = ob(i ? (need ? '<span style="font-size:.8em;background:#000a;border-radius:.3em;padding:.1em .3em">\uD83D\uDD12 ' + need + '</span>' : '') : '<span style="font-size:.8em;color:#333">None</span>', curWp === i, function(){ if(need){ E.sfx('no'); E.ui.toast(w.n + ' wallpaper unlocks at Heart level ' + need + '.'); return; } snap(); if(!plan.wp) plan.wp = [0, 0]; plan.wp[lvl] = i; }, wcol, 'wp');
      if(i) b.style.backgroundImage = 'url(tex/' + w.mat + '.webp)'; b.setAttribute('aria-label', (i ? w.n + ' wallpaper' : 'No wallpaper') + (need ? ' locked' : '')); b.title = w.n; });
  }
  else if(t === 'roof'){
    P.ROOFS.forEach(function(r, i){ ob(['Gable', 'Hip', 'Flat', 'Saltbox'][i], plan.roof === i, function(){ snap(); plan.roof = i; }); });
    lab('Slope'); ['Low', 'Medium', 'Steep'].forEach(function(n, i){ ob(n, (plan.pitch === undefined ? 1 : plan.pitch) === i, function(){ snap(); plan.pitch = i; }); });
    lab('Roof color'); P.ROOFC.forEach(function(c, i){ var b = ob('', plan.roofCol === i, function(){ snap(); plan.roofCol = i; }, c.css || (i === 0 ? '#7a7e86' : P.hex(c.col)), 'col'); b.setAttribute('aria-label', 'Roof ' + c.n); b.title = c.n; });
  }
  else if(t === 'extras'){ var X = plan.x || {};
    [['chimney', 'Chimney'], ['porch', 'Front porch'], ['shutters', 'Shutters']].forEach(function(q){ ob((X[q[0]] ? '\u2714 ' : '') + q[1], !!X[q[0]], function(){ snap(); if(!plan.x) plan.x = {}; plan.x[q[0]] = plan.x[q[0]] ? 0 : 1; }); });
    lab('The porch goes at the front door. Walk through it to see them.');
  }
  else if(t === 'door'){ ob('Door', sel.door === 2, function(){ sel.door = 2; }); ob('Garage door', sel.door === 4, function(){ sel.door = 4; }); lab(sel.door === 4 ? 'Tap a wall. The garage door comes out two squares wide so the van fits. Tap the next square to make it wider.' : 'Tap a grid line.'); }
  else lab(t === 'erase' ? 'Tap or drag over things to remove them.' : t === 'wall' ? 'Tap a grid line: wall on / off. Drag to draw a long wall.' : 'Tap a grid line.');
  if(E.ui.top() === 'hdes') E.ui.refocus();
}
function resize(){
  var w = $('hwrap'); cw = w.clientWidth; chh = w.clientHeight; if(!cw || !chh) return; dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cw*dpr; cv.height = chh*dpr; cv.style.width = cw + 'px'; cv.style.height = chh + 'px';
  S = Math.floor(Math.min(cw/(P.W + 1.2), (chh - 22)/(P.H + 1.2))); OX = Math.round((cw - S*P.W)/2); OY = Math.round((chh - 18 - S*P.H)/2); draw();
}
HD.resize = resize;
function pos(e){ var r = cv.getBoundingClientRect(); return {x:(e.clientX - r.left - OX)/S, y:(e.clientY - r.top - OY)/S}; }
function cellOf(p){ return {x:Math.floor(p.x), y:Math.floor(p.y)}; }
function inGrid(c){ return c.x >= 0 && c.y >= 0 && c.x < P.W && c.y < P.H; }
function edgeOf(p){
  var x = Math.floor(p.x), y = Math.floor(p.y), fx = p.x - x, fy = p.y - y, c = [[fy, x + ',' + y + ',h', x, y, 'h'], [1 - fy, x + ',' + (y + 1) + ',h', x, y + 1, 'h'], [fx, x + ',' + y + ',v', x, y, 'v'], [1 - fx, (x + 1) + ',' + y + ',v', x + 1, y, 'v']];
  c.sort(function(a, b){ return a[0] - b[0]; }); var b = c[0];
  if(b[4] === 'h' ? (b[2] < 0 || b[2] >= P.W || b[3] < 0 || b[3] > P.H) : (b[2] < 0 || b[2] > P.W || b[3] < 0 || b[3] >= P.H)) return null; return b[1];
}
function itemAt(c){ var L = plan.lv[lvl].it; for(var i = L.length - 1; i >= 0; i--){ var f = P.foot(L[i]); if(c.x >= L[i].x && c.y >= L[i].y && c.x < L[i].x + f[0] && c.y < L[i].y + f[1]) return i; } return -1; }
function canPlace(it, skip){
  var f = P.foot(it), L = plan.lv[lvl], x, y; if(it.x < 0 || it.y < 0 || it.x + f[0] > P.W || it.y + f[1] > P.H) return false;
  var rug = it.t === 'rug';
  for(var i = 0; i < L.it.length; i++){ if(i === skip) continue; var o = L.it[i], g = P.foot(o); if((o.t === 'rug') !== rug) continue; if(it.x < o.x + g[0] && o.x < it.x + f[0] && it.y < o.y + g[1] && o.y < it.y + f[1]) return false; }
  if(lvl === 1){ var well = P.stairCells(plan); for(y = 0; y < f[1]; y++) for(x = 0; x < f[0]; x++) if(well[(it.x + x) + ',' + (it.y + y)]) return false; }
  return true;
}
function needFloor(it){ var f = P.foot(it), L = plan.lv[lvl]; for(var y = 0; y < f[1]; y++) for(var x = 0; x < f[0]; x++) if(!L.f[(it.x + x) + ',' + (it.y + y)]) L.f[(it.x + x) + ',' + (it.y + y)] = sel.floor; }
function eraseAt(p){
  var L = plan.lv[lvl], c = cellOf(p), i = itemAt(c), fx = p.x - c.x, fy = p.y - c.y, nearEdge = Math.min(fx, 1 - fx, fy, 1 - fy) < .22, k = edgeOf(p);
  if(nearEdge && k && L.e[k]){ delete L.e[k]; return true; }
  if(i >= 0){ L.it.splice(i, 1); return true; }
  if(inGrid(c) && L.f[c.x + ',' + c.y]){ delete L.f[c.x + ',' + c.y]; return true; }
  if(k && L.e[k]){ delete L.e[k]; return true; }
  return false;
}
cv.addEventListener('pointerdown', function(e){
  e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
  var p = pos(e), c = cellOf(p), L = plan.lv[lvl], k;
  if(tool === 'room'){ if(inGrid(c)) drag = {t:'room', a:c, b:c}; }
  else if(tool === 'floor'){ if(inGrid(c)){ snap(); L.f[c.x + ',' + c.y] = sel.floor; drag = {t:'floor'}; } }
  else if(tool === 'wall'){ k = edgeOf(p); if(k){ snap(); var on = L.e[k] !== 1; if(on) L.e[k] = 1; else delete L.e[k]; drag = {t:'wall', on:on, n:on ? 1 : 0}; } }
  else if(tool === 'door' || tool === 'window'){ k = edgeOf(p); if(k){ snap(); var v = tool === 'door' ? sel.door : 3; if(v === 4 && L.e[k] === 4) P.noGarage(L, k); else { L.e[k] = L.e[k] === v ? 1 : v; if(v === 4) P.wideGarage(L, k); } E.sfx('drop'); } }
  else if(tool === 'item'){
    var i = itemAt(c);
    if(i >= 0 && L.it[i].t === sel.item){ snap(); var it = L.it[i], old = it.r; for(var n = 0; n < 3; n++){ it.r = (it.r + 1) % 4; if(canPlace(it, i)) break; it.r = old; } needFloor(it); E.sfx('click'); }
    else if(inGrid(c)){ var ni = {t:sel.item, x:c.x, y:c.y, r:sel.rot}, f = P.foot(ni); ni.x = E.clamp(ni.x, 0, P.W - f[0]); ni.y = E.clamp(ni.y, 0, P.H - f[1]);
      if(canPlace(ni, -1)){ snap(); L.it.push(ni); needFloor(ni); E.sfx('drop'); if(ni.t === 'stairs'){ $('hhint').textContent = 'Stairs! Press Floor 1 at the top to switch to Floor 2 and add rooms upstairs.'; } } else { E.sfx('no'); $('hhint').textContent = 'Something is already there. Try another square, or Turn it.'; } }
  }
  else if(tool === 'erase'){ snap(); if(eraseAt(p)) E.sfx('pick'); drag = {t:'erase'}; }
  draw();
});
cv.addEventListener('pointermove', function(e){
  var p = pos(e), c = cellOf(p), L = plan.lv[lvl], k; hover = p;
  if(drag){
    if(drag.t === 'room'){ drag.b = {x:E.clamp(c.x, 0, P.W - 1), y:E.clamp(c.y, 0, P.H - 1)}; }
    else if(drag.t === 'floor'){ if(inGrid(c)) L.f[c.x + ',' + c.y] = sel.floor; }
    else if(drag.t === 'wall'){ k = edgeOf(p); var fx = p.x - c.x, fy = p.y - c.y; if(k && Math.min(fx, 1 - fx, fy, 1 - fy) < .3){ if(drag.on){ if(!L.e[k]){ L.e[k] = 1; drag.n++; } } else if(L.e[k] === 1) delete L.e[k]; } }
    else if(drag.t === 'erase'){ var i = itemAt(c); if(i >= 0) L.it.splice(i, 1); else if(inGrid(c) && L.f[c.x + ',' + c.y]) delete L.f[c.x + ',' + c.y]; }
  }
  draw();
});
function up(){
  if(drag && drag.t === 'room'){ var a = drag.a, b = drag.b, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); snap(); P.room(plan, lvl, x0, y0, x1, y1, sel.floor); E.sfx('drop'); }
  if(drag) cleanItems(); drag = null; draw();
}
function cleanItems(){ // furniture can only stand on a floor; upstairs needs stairs to be useful
  plan.lv.forEach(function(L){ L.it = L.it.filter(function(it){ var f = P.foot(it); for(var y = 0; y < f[1]; y++) for(var x = 0; x < f[0]; x++) if(!L.f[(it.x + x) + ',' + (it.y + y)]) return false; return true; }); });
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', function(){ hover = null; if(!drag) draw(); });

function draw(){
  if(!plan || !cw) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#4f9c3a'; c.fillRect(0, 0, cw, chh);
  c.translate(OX, OY);
  c.fillStyle = '#62b048'; c.fillRect(0, 0, P.W*S, P.H*S);
  var L = plan.lv[lvl], k, pr, x, y, well = P.stairCells(plan);
  if(lvl === 1){ c.globalAlpha = .35; for(k in plan.lv[0].f){ pr = k.split(','); c.fillStyle = '#d8d8d8'; c.fillRect(pr[0]*S, pr[1]*S, S, S); } c.globalAlpha = 1; }
  for(k in L.f){ pr = k.split(','); c.fillStyle = (P.FLOORS[L.f[k] - 1] || P.FLOORS[0]).css; c.fillRect(pr[0]*S, pr[1]*S, S + .5, S + .5); }
  if(lvl === 1) for(k in well){ pr = k.split(','); c.fillStyle = '#7a8a9a'; c.fillRect(pr[0]*S, pr[1]*S, S, S); c.fillStyle = '#fff'; c.font = 'bold ' + Math.round(S*.32) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('stairs', (+pr[0] + .5)*S, (+pr[1] + .6)*S); }
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; c.beginPath(); for(x = 0; x <= P.W; x++){ c.moveTo(x*S + .5, 0); c.lineTo(x*S + .5, P.H*S); } for(y = 0; y <= P.H; y++){ c.moveTo(0, y*S + .5); c.lineTo(P.W*S, y*S + .5); } c.stroke();
  // furniture (rugs first)
  var its = L.it.slice().sort(function(a, b){ return (b.t === 'rug') - (a.t === 'rug'); });
  its.forEach(function(it){ drawItem(it, 1); });
  // walls
  c.lineCap = 'round';
  for(k in L.e){ pr = k.split(','); x = +pr[0]; y = +pr[1]; var hz = pr[2] === 'h', t = L.e[k], x1 = hz ? x + 1 : x, y1 = hz ? y : y + 1;
    if(t === 1){ c.strokeStyle = '#27303a'; c.lineWidth = Math.max(3, S*.2); line(x, y, x1, y1); }
    else if(t === 4){ c.strokeStyle = '#27303a'; c.lineWidth = Math.max(3, S*.2); line(x, y, x1, y1); c.strokeStyle = '#f2f2f2'; c.lineWidth = Math.max(2, S*.12); c.setLineDash([S*.16, S*.1]); line(E.lerp(x, x1, .04), E.lerp(y, y1, .04), E.lerp(x, x1, .96), E.lerp(y, y1, .96)); c.setLineDash([]); }
    else if(t === 3){ c.strokeStyle = '#27303a'; c.lineWidth = Math.max(3, S*.2); line(x, y, x1, y1); c.strokeStyle = '#8fd8ff'; c.lineWidth = Math.max(2, S*.12); line(E.lerp(x, x1, .15), E.lerp(y, y1, .15), E.lerp(x, x1, .85), E.lerp(y, y1, .85)); }
    else { c.strokeStyle = '#27303a'; c.lineWidth = Math.max(3, S*.2); line(x, y, E.lerp(x, x1, .1), E.lerp(y, y1, .1)); line(E.lerp(x, x1, .9), E.lerp(y, y1, .9), x1, y1); c.strokeStyle = '#ba0c2f'; c.lineWidth = Math.max(2, S*.1); c.beginPath(); if(hz){ c.moveTo((x + .1)*S, y*S); c.lineTo((x + .1)*S, (y + .7)*S); } else { c.moveTo(x*S, (y + .1)*S); c.lineTo((x + .7)*S, (y + .1)*S); } c.stroke(); }
  }
  // sizes of the whole floor (dimension lines in the style of Keystone BIM Lab)
  var bb = bounds(L);
  if(bb && S >= 13){ var dy0 = bb.y0 - .42, dx0 = bb.x0 - .42; dim(bb.x0, dy0, bb.x1, dy0, '#fff'); dim(dx0, bb.y0, dx0, bb.y1, '#fff'); }
  // previews
  if(drag && drag.t === 'room'){ var a = drag.a, b = drag.b; c.fillStyle = 'rgba(255,210,58,.4)'; c.strokeStyle = '#ffd23a'; c.lineWidth = 3; var rx = Math.min(a.x, b.x)*S, ry = Math.min(a.y, b.y)*S, rw = (Math.abs(a.x - b.x) + 1)*S, rh = (Math.abs(a.y - b.y) + 1)*S; c.fillRect(rx, ry, rw, rh); c.strokeRect(rx, ry, rw, rh);
    // smart guides: dashed lines where the new room lines up with walls that are already there, and its size while dragging
    var gx0 = Math.min(a.x, b.x), gx1 = Math.max(a.x, b.x) + 1, gy0 = Math.min(a.y, b.y), gy1 = Math.max(a.y, b.y) + 1, al = alignLines(L); c.strokeStyle = '#ff5ad0'; c.lineWidth = 1.5; c.setLineDash([6, 5]);
    [gx0, gx1].forEach(function(v){ if(al.x[v]){ c.beginPath(); c.moveTo(v*S, 0); c.lineTo(v*S, P.H*S); c.stroke(); } }); [gy0, gy1].forEach(function(v){ if(al.y[v]){ c.beginPath(); c.moveTo(0, v*S); c.lineTo(P.W*S, v*S); c.stroke(); } }); c.setLineDash([]);
    dim(gx0, gy0 - .3, gx1, gy0 - .3, '#ffd23a'); dim(gx1 + .3, gy0, gx1 + .3, gy1, '#ffd23a');
    var same = (al.len[gx1 - gx0] || al.len[gy1 - gy0]) ? '  \u2022  same length as a wall you already have' : '';
    $('hhint').textContent = 'Room: ' + sizeTxt(gx1 - gx0) + ' wide \u00D7 ' + sizeTxt(gy1 - gy0) + ' deep' + same; }
  else if(drag && drag.t === 'wall' && drag.n){ $('hhint').textContent = 'Wall: ' + sizeTxt(drag.n) + ' long'; }
  else if(hover && !drag){
    var hc = cellOf(hover);
    if(tool === 'item' && inGrid(hc) && itemAt(hc) < 0){ var ni = {t:sel.item, x:hc.x, y:hc.y, r:sel.rot}, f = P.foot(ni); ni.x = E.clamp(ni.x, 0, P.W - f[0]); ni.y = E.clamp(ni.y, 0, P.H - f[1]); drawItem(ni, canPlace(ni, -1) ? .6 : .25); }
    else if(tool === 'wall' || tool === 'door' || tool === 'window'){ var ek = edgeOf(hover); if(ek){ pr = ek.split(','); x = +pr[0]; y = +pr[1]; c.strokeStyle = 'rgba(255,210,58,.9)'; c.lineWidth = Math.max(3, S*.22); line(x, y, pr[2] === 'h' ? x + 1 : x, pr[2] === 'h' ? y : y + 1); } }
    else if((tool === 'room' || tool === 'floor' || tool === 'erase') && inGrid(hc)){ c.strokeStyle = '#ffd23a'; c.lineWidth = 3; c.strokeRect(hc.x*S, hc.y*S, S, S); }
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'left'; c.fillText((lvl ? 'Floor 2 (upstairs)' : 'Floor 1') + '   \u2193 street side', OX, OY - 6 > 12 ? OY - 6 : 12);
  function line(ax, ay, bx, by){ c.beginPath(); c.moveTo(ax*S, ay*S); c.lineTo(bx*S, by*S); c.stroke(); }
  // a dimension line with slanted ticks and its length written in the middle
  function dim(x1, y1, x2, y2, col){
    var Ld = Math.hypot(x2 - x1, y2 - y1); if(Ld < .5) return; var an = Math.atan2(y2 - y1, x2 - x1), tx = sizeTxt(Math.round(Ld)); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.2; c.lineCap = 'butt'; line(x1, y1, x2, y2);
    [[x1, y1], [x2, y2]].forEach(function(q){ var px = q[0]*S, py = q[1]*S; c.beginPath(); c.moveTo(px - Math.cos(an + Math.PI/4)*5, py - Math.sin(an + Math.PI/4)*5); c.lineTo(px + Math.cos(an + Math.PI/4)*5, py + Math.sin(an + Math.PI/4)*5); c.moveTo(px - Math.cos(an + Math.PI/2)*6, py - Math.sin(an + Math.PI/2)*6); c.lineTo(px + Math.cos(an + Math.PI/2)*6, py + Math.sin(an + Math.PI/2)*6); c.stroke(); });
    c.font = 'bold ' + Math.max(10, Math.min(13, Math.round(S*.42))) + 'px sans-serif'; c.textAlign = 'center'; var mx = (x1 + x2)/2*S, my = (y1 + y2)/2*S, tw = c.measureText(tx).width + 8; c.save(); c.translate(mx, my); if(Math.abs(y2 - y1) > Math.abs(x2 - x1)) c.rotate(-Math.PI/2); c.fillStyle = 'rgba(24,34,46,.85)'; c.fillRect(-tw/2, -8, tw, 16); c.fillStyle = col; c.fillText(tx, 0, 4); c.restore(); c.lineCap = 'round';
  }
  function drawItem(it, al){
    var f = P.foot(it), d = P.ITEMS[it.t], X = it.x*S, Y = it.y*S, w = f[0]*S, h = f[1]*S, m = it.t === 'rug' ? 1 : Math.max(2, S*.1);
    c.globalAlpha = al; c.fillStyle = ICOL[it.t] || '#aaa'; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.5; rr(X + m, Y + m, w - m*2, h - m*2, S*.14); c.fill(); c.stroke();
    if(it.t === 'stairs'){ c.strokeStyle = 'rgba(0,0,0,.4)'; for(var i = 1; i < 6; i++){ c.beginPath(); if(it.r & 1){ c.moveTo(X + w*i/6, Y + m); c.lineTo(X + w*i/6, Y + h - m); } else { c.moveTo(X + m, Y + h*i/6); c.lineTo(X + w - m, Y + h*i/6); } c.stroke(); }
      var ax = [0, -1, 0, 1][it.r], ay = [-1, 0, 1, 0][it.r]; c.fillStyle = '#27303a'; c.font = 'bold ' + Math.round(S*.5) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(['\u2191', '\u2190', '\u2193', '\u2192'][it.r], X + w/2 + ax*w*.25, Y + h/2 + ay*h*.25 + S*.18); }
    else { // a mark on the front side
      var fr = [[X + w*.25, Y + h - m - 3, w*.5, 3], [X + w - m - 3, Y + h*.25, 3, h*.5], [X + w*.25, Y + m, w*.5, 3], [X + m, Y + h*.25, 3, h*.5]][it.r]; c.fillStyle = 'rgba(0,0,0,.45)'; if(it.t !== 'rug' && it.t !== 'plant' && it.t !== 'lamp') c.fillRect(fr[0], fr[1], fr[2], fr[3]);
      if(S >= 16){ var dark = /^#(3|2)/.test(ICOL[it.t]) || it.t === 'dresser' || it.t === 'shelf'; c.fillStyle = dark ? '#fff' : '#1a1a1a'; c.font = Math.max(8, Math.round(S*.3)) + 'px sans-serif'; c.textAlign = 'center'; var nm = d.n; if(w < S*1.5 && nm.length > 6) nm = nm.slice(0, 5) + '.'; c.fillText(nm, X + w/2, Y + h/2 + S*.1); } }
    c.globalAlpha = 1;
  }
  function rr(x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
}
HD.draw = draw;
function sizeTxt(n){ var m = n*P.S; return (Math.round(m*10)/10) + ' m (' + Math.round(m*3.281) + ' ft)'; }
function bounds(L){ var x0 = 99, y0 = 99, x1 = -1, y1 = -1, k, pr; for(k in L.f){ pr = k.split(','); x0 = Math.min(x0, +pr[0]); x1 = Math.max(x1, +pr[0] + 1); y0 = Math.min(y0, +pr[1]); y1 = Math.max(y1, +pr[1] + 1); } return x1 < 0 ? null : {x0:x0, y0:y0, x1:x1, y1:y1}; }
// grid lines that already carry a wall (to line a new room up with), and the lengths of the straight walls
function alignLines(L){
  var o = {x:{}, y:{}, len:{}}, k, pr, runs = {};
  for(k in L.e){ pr = k.split(','); var x = +pr[0], y = +pr[1]; if(pr[2] === 'h'){ o.y[y] = 1; (runs['h' + y] || (runs['h' + y] = [])).push(x); } else { o.x[x] = 1; (runs['v' + x] || (runs['v' + x] = [])).push(y); } }
  for(k in runs){ var r = runs[k].sort(function(p, q){ return p - q; }), n = 1; for(var i = 1; i <= r.length; i++){ if(i < r.length && r[i] === r[i - 1] + 1) n++; else { if(n > 1) o.len[n] = 1; n = 1; } } }
  return o;
}
function check(){ // gentle fixes so a house can always be walked into
  var L = plan.lv[0], any = Object.keys(L.f).length > 0; if(!any) return 'empty';
  var hasDoor = false, k, pr, x, y; function fl(a, b){ return !!L.f[a + ',' + b]; }
  for(k in L.e){ if(L.e[k] !== 2) continue; pr = k.split(','); x = +pr[0]; y = +pr[1]; if(pr[2] === 'h' ? fl(x, y - 1) !== fl(x, y) : fl(x - 1, y) !== fl(x, y)) hasDoor = true; }
  if(!hasDoor){ // put a front door on the lowest outside wall
    var best = null; for(k in L.f){ pr = k.split(','); x = +pr[0]; y = +pr[1]; if(!fl(x, y + 1) && (!best || y > best[1] || (y === best[1] && Math.abs(x - 7.5) < Math.abs(best[0] - 7.5)))) best = [x, y]; }
    if(best){ L.e[best[0] + ',' + (best[1] + 1) + ',h'] = 2; return 'door'; }
  }
  return fixStairs() ? 'stairs' : '';
}
// stairs only work if there is floor to step onto at the top and no wall across either end: quietly make it so
function fixStairs(){
  var U = plan.lv[1], L = plan.lv[0], changed = false; if(!Object.keys(U.f).length) return false;
  var moved = 0, removed = 0, keep = [{}, {}];   // keep: the tiles at the foot and the head of every staircase
  L.it.forEach(function(it){ if(it.t !== 'stairs') return; var r = it.r; keep[0][r === 0 ? it.x + ',' + (it.y + 3) : r === 2 ? it.x + ',' + (it.y - 1) : r === 1 ? (it.x + 3) + ',' + it.y : (it.x - 1) + ',' + it.y] = 1; keep[1][r === 0 ? it.x + ',' + (it.y - 1) : r === 2 ? it.x + ',' + (it.y + 3) : r === 1 ? (it.x - 1) + ',' + it.y : (it.x + 3) + ',' + it.y] = 1; });
  function fits(lv, o, x, y){ var Lv = plan.lv[lv], f = P.foot(o), a, b2, i, well = lv === 1 ? P.stairCells(plan) : {}; if(x < 0 || y < 0 || x + f[0] > P.W || y + f[1] > P.H) return false;
    for(b2 = 0; b2 < f[1]; b2++) for(a = 0; a < f[0]; a++){ var k2 = (x + a) + ',' + (y + b2); if(!Lv.f[k2] || keep[lv][k2] || well[k2]) return false; }
    for(i = 0; i < Lv.it.length; i++){ var o2 = Lv.it[i], g = P.foot(o2); if(o2 === o || o2.t === 'rug') continue; if(x < o2.x + g[0] && o2.x < x + f[0] && y < o2.y + g[1] && o2.y < y + f[1]) return false; }
    return true; }
  function nearestFree(lv, o){ var best = null, bd = 1e9, x, y; for(y = 0; y < P.H; y++) for(x = 0; x < P.W; x++){ var dd = (x - o.x)*(x - o.x) + (y - o.y)*(y - o.y); if(dd < bd && fits(lv, o, x, y)){ bd = dd; best = [x, y]; } } return best; }
  function ek(a, b){ return a[0] !== b[0] ? Math.max(a[0], b[0]) + ',' + a[1] + ',v' : a[0] + ',' + Math.max(a[1], b[1]) + ',h'; }
  L.it.forEach(function(it){ if(it.t !== 'stairs') return; var bot, top, bs, ts;
    if(it.r === 0){ bot = [it.x, it.y + 3]; bs = [it.x, it.y + 2]; top = [it.x, it.y - 1]; ts = [it.x, it.y]; }
    else if(it.r === 2){ bot = [it.x, it.y - 1]; bs = [it.x, it.y]; top = [it.x, it.y + 3]; ts = [it.x, it.y + 2]; }
    else if(it.r === 1){ bot = [it.x + 3, it.y]; bs = [it.x + 2, it.y]; top = [it.x - 1, it.y]; ts = [it.x, it.y]; }
    else { bot = [it.x - 1, it.y]; bs = [it.x, it.y]; top = [it.x + 3, it.y]; ts = [it.x + 2, it.y]; }
    if(top[0] < 0 || top[1] < 0 || top[0] >= P.W || top[1] >= P.H) return;
    var tk = top[0] + ',' + top[1], k;
    if(!U.f[tk]){ U.f[tk] = sel.floor || 1; changed = true; }
    k = ek(top, ts); if(U.e[k] === 1 || U.e[k] === 3 || U.e[k] === 4){ delete U.e[k]; changed = true; }
    k = ek(bot, bs); if(L.e[k] === 1 || L.e[k] === 3 || L.e[k] === 4){ L.e[k] = 2; changed = true; }
    // furniture standing right at the top or the bottom of the stairs moves to the nearest free tile (it is only removed if the floor is full)
    [[1, top], [0, bot]].forEach(function(q){ var lv = q[0], c = q[1], Lv = plan.lv[lv];
      Lv.it.slice().forEach(function(o){ var d = P.ITEMS[o.t], f = P.foot(o); if(!(d.h > 0) || d.stairs || !(c[0] >= o.x && c[1] >= o.y && c[0] < o.x + f[0] && c[1] < o.y + f[1])) return;
        var spot = nearestFree(lv, o); if(spot){ o.x = spot[0]; o.y = spot[1]; moved++; } else { Lv.it.splice(Lv.it.indexOf(o), 1); removed++; } changed = true; }); });
  });
  fixStairs.note = removed ? 'I cleared the way at the stairs so Erica can get upstairs (one thing had no room and was put away).' : moved ? 'I slid the furniture off the stair landing so Erica can get upstairs.' : 'I cleared the way at the stairs so Erica can get upstairs.';
  return changed;
}
$('hLevel').onclick = function(){ E.sfx('click'); if(lvl === 0 && !Object.keys(P.stairCells(plan)).length){ $('hhint').textContent = 'Tip: put Stairs (in Furniture) on Floor 1 so Erica can get upstairs.'; } lvl = 1 - lvl; if(sel.item === 'stairs' && lvl === 1) sel.item = 'bed'; setTool(tool); if(lvl === 0 && !Object.keys(P.stairCells(plan)).length) $('hhint').textContent = 'Floor 1.'; draw(); };
$('hUndo').onclick = function(){ if(!undo.length){ E.sfx('no'); return; } E.sfx('click'); plan = JSON.parse(undo.pop()); P.cur = plan; setTool(tool); draw(); };
$('hMore').onclick = function(){ E.sfx('click'); var prev = E.store.get('house-prev', null), btns = [['Keep building', null, 'go', 1], ['Empty lot', function(){ snap(); plan = P.blank(); P.cur = plan; lvl = 0; setTool(tool); draw(); }, 'alt'], ['Starter house', function(){ snap(); plan = P.starter(); P.cur = plan; lvl = 0; setTool(tool); draw(); }, 'alt'],
  ['Open a Keystone project', function(){ commit(); E.arch.pickFile(); }, 'alt'], ['Save as a town blueprint', function(){ commit(); var k = E.arch.houseBlueprint(); E.ui.confirm(k ? 'Blueprint saved' : 'Could not save it', k ? 'A copy of this house is on the blueprint shelf. In Build the Town, pick Build and choose it to put it on a lot.' : 'Draw a room first, or delete a blueprint in Build the Town (the shelf holds 10).', [['OK', null, 'go', 1]]); }, 'alt']];
  if(prev && prev.lv) btns.push(['Bring back my last house', function(){ snap(); var cur = JSON.parse(JSON.stringify(plan)); plan = prev; P.cur = plan; E.store.set('house-prev', cur); lvl = 0; setTool(tool); draw(); }, 'alt']);
  E.ui.confirm('House plans', 'Start over, open a building drawn in Mr. Morris\u2019 Keystone BIM Lab (a .keystone.json file), or save this house as a blueprint for your towns.', btns); };
function ready(fn){ var r = check(); if(r === 'empty'){ E.sfx('no'); E.ui.confirm('No house yet', 'Draw at least one room first: pick Room and drag a box on the grid.', [['OK', null, 'go', 1], ['Use the starter house', function(){ plan = P.starter(); P.cur = plan; draw(); }, 'alt']]); return; } if(r === 'door'){ fixStairs(); draw(); E.ui.toast('I added a front door so Erica can get in.'); } else if(r === 'stairs'){ draw(); E.ui.toast(fixStairs.note); } fn(); }
$('hWalk').onclick = function(){ E.sfx('click'); ready(function(){ commit(); E.ui.close('hdes'); E.main.walkHouse(HD.from); }); };
$('hBack').onclick = function(){ E.sfx('click'); ready(close); };
})();
