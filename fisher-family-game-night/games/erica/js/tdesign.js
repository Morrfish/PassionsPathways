// Erica: Hometown Hero - Build the Town: lay out roads, fields, water and buildings from above.
(function(){
'use strict';
var E = window.E, TW = E.towns, $ = E.$, TD = E.td = {};
var cv = $('tcv'), cx = cv.getContext('2d'), t, tool = 'move', undo = [], Z = 14, vx = 0, vy = 0, cw = 0, chh = 0, dpr = 1, occ = null;
var sel = {tile:1, b:'farmhouse', rot:0}, drag = null, hover = null, dirty = false, imgs = {}, ptrs = {};
var TOOLS = [['move', 'Move', null, 'Drag to slide the map around. + and \u2212 zoom.'], ['paint', 'Ground', 'road', 'Pick roads, lawn, fields, water or tracks below, then drag on the map.'], ['build', 'Build', null, 'Pick a building below and tap the map. Turn spins it.'], ['erase', 'Bulldoze', 'remove', 'Tap a building to take it away.']];
var CATC = {Homes:'#e8d8b8', 'Main Street':'#c87858', Town:'#b8bcc8', Farm:'#c8504a', Park:'#8ad06a'};
function img(n){ if(!imgs[n]){ var i = new Image(); i.onload = function(){ i.ok = true; draw(); }; i.src = 'sprites/thumb/' + n + '.webp'; imgs[n] = i; } return imgs[n]; }
function snap(){ undo.push(JSON.stringify(TW.pack(t))); if(undo.length > 25) undo.shift(); dirty = true; }
TD.open = function(id, from){
  TD.from = from || 'title'; t = TW.get(id); TD.id = id; undo = []; drag = null; occ = TW.occ(t); E.mode = 'tdes';
  $('tdttl').textContent = t.name; E.ui.open('tdes'); buildTools(); setTool('move'); setTimeout(function(){ resize(); fitView(); draw(); }, 30);
};
function fitView(){ if(!cw) return; Z = Math.max(6, Math.min(cw/t.w, chh/t.h)*1.6); var h = home(); vx = (h ? h.x + 1.5 : t.w/2) - cw/Z/2; vy = (h ? h.y + 1.5 : t.h/2) - chh/Z/2; clampView(); }
function home(){ for(var i = 0; i < t.blds.length; i++) if(t.blds[i].t === 'home') return t.blds[i]; return null; }
function clampView(){ var mw = cw/Z, mh = chh/Z; vx = mw >= t.w + 4 ? (t.w - mw)/2 : E.clamp(vx, -2, t.w + 2 - mw); vy = mh >= t.h + 4 ? (t.h - mh)/2 : E.clamp(vy, -2, t.h + 2 - mh); }
function buildTools(){
  var box = $('ttools'); box.innerHTML = '';
  TOOLS.forEach(function(d){ var b = document.createElement('button'); b.className = 'tb' + (d[2] ? '' : ' txt'); b.dataset.tool = d[0]; b.setAttribute('aria-label', d[1]); if(d[2]) b.innerHTML = '<img src="sprites/icon/' + d[2] + '.webp" alt="">'; else b.textContent = d[1]; b.onclick = function(){ E.sfx('click'); setTool(d[0]); }; box.appendChild(b); });
}
function setTool(n){
  tool = n; Array.prototype.forEach.call($('ttools').children, function(b){ b.classList.toggle('sel', b.dataset.tool === n); });
  var info = TOOLS.filter(function(x){ return x[0] === n; })[0]; $('thint').textContent = info[1] + ': ' + info[3] + (E.inp.usedPad ? '  \u2022  Controller: LB/RB tool, LT/RT options, stick + A on the plan' : '');
  var o = $('topts'); o.innerHTML = '';
  function ob(label, on, fn, css){ var b = document.createElement('button'); b.className = 'ob' + (on ? ' sel' : ''); if(css) b.style.background = css; b.innerHTML = label; b.onclick = function(){ E.sfx('click'); fn(); setTool(tool); draw(); }; o.appendChild(b); return b; }
  if(n === 'paint') TW.TILES.forEach(function(d, i){ var b = ob('<span style="background:rgba(0,0,0,.45);border-radius:.3em;padding:.1em .3em">' + d.n + '</span>', sel.tile === i, function(){ sel.tile = i; }, d.css); b.style.color = '#fff'; });
  else if(n === 'build'){ if(!TW.B[sel.b]) sel.b = 'farmhouse'; ob('Turn \u21BB', false, function(){ sel.rot = (sel.rot + 1) % 4; });
    ob('<b style="font-size:1.5em;line-height:.8">+</b><span>Keystone file</span>', false, function(){ TW.save(t); E.arch.pickFile(); });
    ob('<b style="font-size:1.5em;line-height:.8">+</b><span>My house</span>', false, function(){ var k = E.arch.houseBlueprint(); if(k){ sel.b = k; E.ui.toast('A copy of Erica\u2019s house is a blueprint now. Tap the map to place it.'); } else { E.sfx('no'); E.ui.toast('The blueprint shelf is full (10). Pick one and press Delete blueprint.'); } });
    if(TW.B[sel.b].model) ob('\u2715 Delete blueprint', false, function(){ var key = sel.b, nm = TW.B[key].n; E.ui.confirm('Delete \u201C' + nm + '\u201D?', 'The blueprint and every copy of it standing in your towns will be taken away.', [['Keep it', null, 'go', 1], ['Delete it', function(){ TW.save(t); E.arch.delModel(key); t = TW.get(TD.id); undo = []; occ = TW.occ(t); sel.b = 'farmhouse'; setTool('build'); draw(); }, 'alt']]); }); TW.ORDER.forEach(function(k){ var d = TW.B[k]; ob((d.thumb ? '<img src="sprites/thumb/' + d.thumb + '.webp" alt="">' : d.model ? '<i style="font-style:normal;font-size:1.6em;line-height:1">\u2302</i>' : '') + '<span>' + (k === 'home' ? 'Move Erica\u2019s house' : esc(d.n)) + '</span>', sel.b === k, function(){ sel.b = k; }); }); }
  else { var s = document.createElement('span'); s.style.cssText = 'font-size:calc(var(--u)*2.7);padding:0 .4em'; s.textContent = n === 'move' ? 'Drag the map. Two fingers or + and \u2212 to zoom. Controller: right stick slides the map.' : 'Tap buildings to remove them. Erica\u2019s house can be moved, not removed.'; o.appendChild(s); }
  if(E.ui.top() === 'tdes') E.ui.refocus();
}
function resize(){ var w = $('twrap'); cw = w.clientWidth; chh = w.clientHeight; if(!cw || !chh) return; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = cw*dpr; cv.height = chh*dpr; cv.style.width = cw + 'px'; cv.style.height = chh + 'px'; if(t){ clampView(); draw(); } }
TD.resize = resize;
function cell(e){ var r = cv.getBoundingClientRect(); return {x:Math.floor((e.clientX - r.left)/Z + vx), y:Math.floor((e.clientY - r.top)/Z + vy)}; }
function inMap(c){ return c.x >= 0 && c.y >= 0 && c.x < t.w && c.y < t.h; }
function paint(c){
  if(!inMap(c)) return; var i = c.y*t.w + c.x, code = sel.tile; if(t.tiles[i] === code) return;
  if(occ[i]){ var b = t.blds[occ[i] - 1], water = TW.B[b.t].water; if(water ? code !== 3 : (code === 1 || code === 3 || code === 5)) return; }
  t.tiles[i] = code;
}
function place(c){
  var d = TW.B[sel.b], r = sel.b === 'home' ? 0 : sel.rot, f = (r & 1) ? [d.fd, d.fw] : [d.fw, d.fd], x = c.x - Math.floor((f[0] - 1)/2), y = c.y - Math.floor((f[1] - 1)/2);
  var o = occ, old = -1;
  if(d.unique){ old = t.blds.indexOf(home()); if(old >= 0){ var keep = t.blds[old]; t.blds.splice(old, 1); o = TW.occ(t); if(!TW.canPut(t, sel.b, x, y, r, o)){ t.blds.splice(old, 0, keep); return false; } t.blds.splice(old, 0, keep); } }
  else if(!TW.canPut(t, sel.b, x, y, r, o)) return false;
  snap(); if(old >= 0) t.blds.splice(old, 1); TW.put(t, sel.b, x, y, r); occ = TW.occ(t); return true;
}
function ghost(c){ var d = TW.B[sel.b], r = sel.b === 'home' ? 0 : sel.rot, f = (r & 1) ? [d.fd, d.fw] : [d.fw, d.fd]; return {x:c.x - Math.floor((f[0] - 1)/2), y:c.y - Math.floor((f[1] - 1)/2), w:f[0], h:f[1], r:r}; }
cv.addEventListener('pointerdown', function(e){
  e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
  ptrs[e.pointerId] = {x:e.clientX, y:e.clientY}; var n = Object.keys(ptrs).length, c = cell(e);
  if(n === 2){ var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]]; if(drag && drag.t === 'paint' && undo.length){ /* keep what was painted */ } drag = {t:'pinch', d:Math.hypot(a.x - b.x, a.y - b.y), z:Z}; return; }
  if(tool === 'move'){ drag = {t:'pan', x:e.clientX, y:e.clientY}; }
  else if(tool === 'paint'){ snap(); paint(c); drag = {t:'paint', last:c}; }
  else if(tool === 'build'){ if(inMap(c)){ if(place(c)) E.sfx('drop'); else { E.sfx('no'); $('thint').textContent = TW.B[sel.b].water ? 'A dock has to go on water.' : 'No room there. Buildings cannot sit on roads, tracks, water or each other.'; } } }
  else if(tool === 'erase'){ if(inMap(c) && occ[c.y*t.w + c.x]){ var bi = occ[c.y*t.w + c.x] - 1; if(t.blds[bi].t === 'home'){ E.sfx('no'); $('thint').textContent = 'Erica\u2019s house stays, but you can move it: Build, then Move Erica\u2019s house.'; } else { snap(); t.blds.splice(bi, 1); occ = TW.occ(t); E.sfx('pick'); } } drag = {t:'erase'}; }
  hover = c; draw();
});
cv.addEventListener('pointermove', function(e){
  var c = cell(e); if(ptrs[e.pointerId]){ var p = ptrs[e.pointerId]; var ox = p.x, oy = p.y; p.x = e.clientX; p.y = e.clientY;
    if(drag && drag.t === 'pinch'){ var k = Object.keys(ptrs); if(k.length >= 2){ var a = ptrs[k[0]], b = ptrs[k[1]]; zoomTo(drag.z*Math.hypot(a.x - b.x, a.y - b.y)/Math.max(20, drag.d)); } draw(); return; }
    if(drag && drag.t === 'pan'){ vx -= (e.clientX - ox)/Z; vy -= (e.clientY - oy)/Z; clampView(); }
    else if(drag && drag.t === 'paint'){ var l = drag.last, n = Math.max(Math.abs(c.x - l.x), Math.abs(c.y - l.y), 1); for(var i = 1; i <= n; i++) paint({x:Math.round(l.x + (c.x - l.x)*i/n), y:Math.round(l.y + (c.y - l.y)*i/n)}); drag.last = c; }
  }
  hover = c; draw();
});
function up(e){ delete ptrs[e.pointerId]; if(drag && (drag.t !== 'pinch' || !Object.keys(ptrs).length)) drag = null; draw(); }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', function(){ hover = null; draw(); });
cv.addEventListener('wheel', function(e){ e.preventDefault(); zoomTo(Z*(e.deltaY < 0 ? 1.15 : .87)); draw(); }, {passive:false});
function zoomTo(z){ var mx = vx + cw/Z/2, my = vy + chh/Z/2; Z = E.clamp(z, Math.max(4, Math.min(cw/(t.w + 4), chh/(t.h + 4))), 46); vx = mx - cw/Z/2; vy = my - chh/Z/2; clampView(); }
TD.update = function(dt){ if(E.ui.top() !== 'tdes') return; var I = E.inp; if(I.rx || I.ry){ vx += I.rx*dt*420/Z; vy += I.ry*dt*420/Z; clampView(); draw(); } };

function draw(){
  if(!t || !cw) return; var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#7d8c35'; c.fillRect(0, 0, cw, chh);
  var x0 = Math.max(0, Math.floor(vx)), y0 = Math.max(0, Math.floor(vy)), x1 = Math.min(t.w - 1, Math.ceil(vx + cw/Z)), y1 = Math.min(t.h - 1, Math.ceil(vy + chh/Z)), x, y, T = TW.TILES;
  for(y = y0; y <= y1; y++) for(x = x0; x <= x1; x++){ var code = t.tiles[y*t.w + x]; c.fillStyle = T[code].css; c.fillRect((x - vx)*Z, (y - vy)*Z, Z + .6, Z + .6);
    if(code === 2 && Z > 9){ c.fillStyle = 'rgba(0,0,0,.1)'; for(var i = 1; i < 4; i++) c.fillRect((x - vx)*Z, (y - vy + i/4)*Z, Z, 1); }
    else if(code === 5 && Z > 9){ c.fillStyle = '#4a4038'; c.fillRect((x - vx)*Z, (y - vy + .3)*Z, Z, 2); c.fillRect((x - vx)*Z, (y - vy + .7)*Z, Z, 2); } }
  if(Z > 11){ c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1; c.beginPath(); for(x = x0; x <= x1 + 1; x++){ c.moveTo((x - vx)*Z, (y0 - vy)*Z); c.lineTo((x - vx)*Z, (y1 + 1 - vy)*Z); } for(y = y0; y <= y1 + 1; y++){ c.moveTo((x0 - vx)*Z, (y - vy)*Z); c.lineTo((x1 + 1 - vx)*Z, (y - vy)*Z); } c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(-vx*Z, -vy*Z, t.w*Z, t.h*Z);
  t.blds.forEach(function(b){
    var d = TW.B[b.t], f = TW.foot(b), X = (b.x - vx)*Z, Y = (b.y - vy)*Z, w = f[0]*Z, h = f[1]*Z; if(X > cw || Y > chh || X + w < 0 || Y + h < 0) return;
    if(b.t === 'tree' || b.t === 'pine'){ c.fillStyle = b.t === 'pine' ? '#1f6a3a' : '#2f8a34'; c.beginPath(); c.arc(X + w/2, Y + h/2, Z*.4, 0, 7); c.fill(); return; }
    c.fillStyle = b.t === 'home' ? '#ffd23a' : (CATC[d.cat] || '#ddd'); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.5; c.fillRect(X + 1.5, Y + 1.5, w - 3, h - 3); c.strokeRect(X + 1.5, Y + 1.5, w - 3, h - 3);
    // which side is the front
    c.fillStyle = '#ba0c2f'; var fr = [[X + w*.3, Y + h - 4, w*.4, 3], [X + w - 4, Y + h*.3, 3, h*.4], [X + w*.3, Y + 1, w*.4, 3], [X + 1, Y + h*.3, 3, h*.4]][b.r & 3]; c.fillRect(fr[0], fr[1], fr[2], fr[3]);
    var im = d.thumb ? img(d.thumb) : null, s = Math.min(w, h) - 4;
    if(im && im.ok && s > 14) c.drawImage(im, X + w/2 - s/2, Y + h/2 - s/2, s, s);
    else if(Z > 9 && b.t !== 'home'){ c.fillStyle = '#1a1a1a'; c.font = 'bold ' + Math.max(8, Math.min(13, Z*.42)) + 'px sans-serif'; c.textAlign = 'center'; c.fillText(b.t === 'home' ? 'Erica' : d.n.split(' ')[0], X + w/2, Y + h/2 + 4); }
    if(b.t === 'home' && Z > 7){ c.fillStyle = '#1a1a1a'; c.font = 'bold ' + Math.max(9, Math.min(14, Z*.4)) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('Erica\u2019s house', X + w/2, Y + h/2 + 4); }
  });
  if(hover && inMap(hover) && !(drag && (drag.t === 'pan' || drag.t === 'pinch'))){
    if(tool === 'build'){ var g = ghost(hover), ok; if(sel.b === 'home'){ var hb = home(), ix = t.blds.indexOf(hb); if(ix >= 0){ t.blds.splice(ix, 1); ok = TW.canPut(t, 'home', g.x, g.y, 0); t.blds.splice(ix, 0, hb); } else ok = TW.canPut(t, 'home', g.x, g.y, 0); } else ok = TW.canPut(t, sel.b, g.x, g.y, g.r, occ);
      c.fillStyle = ok ? 'rgba(255,210,58,.55)' : 'rgba(220,40,40,.45)'; c.fillRect((g.x - vx)*Z, (g.y - vy)*Z, g.w*Z, g.h*Z); c.fillStyle = '#ba0c2f'; var gx = (g.x - vx)*Z, gy = (g.y - vy)*Z, gw = g.w*Z, gh = g.h*Z, q = [[gx + gw*.3, gy + gh - 4, gw*.4, 4], [gx + gw - 4, gy + gh*.3, 4, gh*.4], [gx + gw*.3, gy, gw*.4, 4], [gx, gy + gh*.3, 4, gh*.4]][g.r]; c.fillRect(q[0], q[1], q[2], q[3]); }
    else if(tool !== 'move'){ c.strokeStyle = '#ffd23a'; c.lineWidth = 3; c.strokeRect((hover.x - vx)*Z, (hover.y - vy)*Z, Z, Z); }
  }
}
TD.draw = draw;
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
// choose a blueprint for placing (after a file was opened)
TD.pick = function(key){ if(E.ui.top() !== 'tdes') return; if(key && TW.B[key]) sel.b = key; setTool('build'); draw(); };
function done(){ TW.save(t); E.ui.close('tdes'); var d = dirty; dirty = false; E.main.afterTown(TD.from, TD.id, d); }
$('tdName').onclick = function(){ E.sfx('click'); E.ui.confirm('Name your town', 'What is this town called?', [['Save name', function(v){ v = (v || '').replace(/[<>]/g, '').trim().slice(0, 18); if(v){ t.name = v; $('tdttl').textContent = v; dirty = true; TW.save(t); } }, 'go'], ['Cancel', null, 'alt', 1]], t.name); };
$('tdUndo').onclick = function(){ if(!undo.length){ E.sfx('no'); return; } E.sfx('click'); var s = JSON.parse(undo.pop()); t = TW.unpack(TD.id, s); TW.save(t); occ = TW.occ(t); draw(); };
$('tdZin').onclick = function(){ E.sfx('click'); zoomTo(Z*1.3); draw(); };
$('tdZout').onclick = function(){ E.sfx('click'); zoomTo(Z/1.3); draw(); };
$('tdMore').onclick = function(){ E.sfx('click'); E.ui.confirm(t.name, 'Put this town back the way it started? Everything you built here will be cleared.', [['Keep my town', null, 'go', 1], ['Start this town over', function(){ snap(); t = TW.reset(TD.id); occ = TW.occ(t); $('tdttl').textContent = t.name; fitView(); draw(); }, 'alt']]); };
$('tdVisit').onclick = function(){ E.sfx('click'); TW.save(t); E.ui.close('tdes'); dirty = false; E.main.live(TD.id); };
$('tdBack').onclick = function(){ E.sfx('click'); done(); };
})();
