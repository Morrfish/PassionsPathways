// Erica: Hometown Hero - start-up, the main loop, and all the menus.
(function(){
'use strict';
var E = window.E, W = E.world, Q = E.Q, TW = E.towns, P = E.plan, $ = E.$, ui = E.ui, M = E.main = {};
var last = 0, closetFrom = '', townsFor = 'live', walkFrom = 'title';

function hud(on){ $('hud').classList.toggle('on', !!on); }
function toTitle(){ Q.cancel(); W.unload(); E.mode = 'title'; hud(false); ui.closeAll(); ui.open('title'); E.music(false); M.confetti(false); $('c').style.visibility = 'hidden'; }
function play(){ E.mode = 'play'; ui.closeAll(); hud(true); $('c').style.visibility = 'visible'; E.music(true); W.resize(); }

// ---------- Live There ----------
M.live = function(id){
  ui.fade('Heading to ' + TW.name(id) + '...', function(){
    play(); E.S.town = id; E.saveNow();
    if(W.walkMode || !W.loaded || W.id !== id){ if(Q.cur && Q.cur.kind !== 'story') Q.cancel(); W.load(id); }
    Q.setObj();
    if(E.S.ch === 0 && !Q.cur) Q.startStory(0);
    else if(!E.S.seenHelp){ }
  });
};
M.travel = function(id){ if(id === W.id) return; E.sfx('whoosh'); ui.fade('Off to ' + TW.name(id) + '...', function(){ play(); E.S.town = id; E.saveNow(); W.load(id); }); };
// ---------- house designer ----------
M.openHouse = function(from, fromWalk){ if(fromWalk) from = walkFrom; hud(false); ui.closeAll(); if(W.walkMode) W.unload(); E.hd.open(from); };
M.afterHouse = function(from){
  if(from === 'live'){ ui.fade('Building...', function(){ play(); W.load(E.S.town, {inside:false}); }); }
  else toTitle();
};
M.walkHouse = function(from){ walkFrom = from; ui.fade('Stepping inside...', function(){ play(); if(Q.cur && Q.cur.kind !== 'story') Q.cancel(); W.load('yard'); E.music(false); }); };
// ---------- town designer ----------
M.afterTown = function(from, id){ if(from === 'live'){ ui.fade('Building...', function(){ play(); E.S.town = id; E.saveNow(); W.load(id); }); } else toTitle(); };

// ---------- town picker ----------
function openTowns(mode){
  townsFor = mode; $('townsttl').textContent = mode === 'live' ? 'Where does Erica live?' : 'Which town do you want to build?';
  $('townssub').textContent = mode === 'live' ? 'Her house is in every town. You can travel between them any time from the map.' : 'Change roads, fields and buildings, add your own, and give the town a new name.';
  var box = $('towncards'); box.innerHTML = '';
  TW.IDS.forEach(function(id){ var b = document.createElement('button'); b.className = 'card' + (mode === 'live' && id === E.S.town ? ' sel' : ''); b.innerHTML = '<b>' + esc(TW.name(id)) + '</b><span>' + TW.INFO[id] + '</span>' + (mode === 'live' && id === E.S.town ? '<span style="color:#ba0c2f;font-weight:bold">You were here last</span>' : '');
    b.onclick = function(){ E.sfx('click'); if(mode === 'live') M.live(id); else { ui.closeAll(); E.td.open(id, 'title'); } }; box.appendChild(b); });
  ui.open('towns');
}
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }

// ---------- chapters ----------
function grantUpTo(i){ for(var j = 0; j < i; j++) Q.CH[j].steps.forEach(function(s){ if(s.t === 'power' && !E.hasPower(s.p)) E.S.pow.push(s.p); }); E.saveNow(); W.syncHud(); }
function openChapters(){
  var box = $('chapcards'); box.innerHTML = '';
  Q.CH.forEach(function(c, i){ var open = i <= E.S.ch || E.debug, b = document.createElement('button'); b.className = 'card' + (i < E.S.ch ? ' done' : '') + (open ? '' : ' lock'); b.disabled = !open;
    b.innerHTML = '<b>' + (i + 1) + '. ' + c.title + '</b><span>' + (open ? (c.town ? 'In ' + esc(TW.name(c.town)) : 'Starts at home') + (i < E.S.ch ? ' \u2014 play again' : '') : 'Finish chapter ' + i + ' first') + '</span>';
    b.onclick = function(){ E.sfx('click'); ui.closeAll(); grantUpTo(i); Q.startStory(i); }; box.appendChild(b); });
  ui.open('chapters'); var cur = box.children[Math.min(E.S.ch, 14)]; if(cur){ cur.scrollIntoView({block:'center'}); ui.setFocus(cur); }
}
// ---------- powers picker ----------
function openPowers(){
  var g = $('pgrid'); g.innerHTML = '';
  E.POWERS.forEach(function(p){ var has = E.hasPower(p.id), b = document.createElement('button'); b.className = 'pw' + (has ? '' : ' lock') + (E.S.sel === p.id ? ' sel' : ''); b.innerHTML = '<img src="sprites/icon/' + p.id + '.webp" alt="">' + (has ? p.n : '???');
    b.onclick = function(){ if(!has){ E.sfx('no'); $('pdesc').textContent = 'Not unlocked yet. Keep playing the story!'; return; } E.sfx('click'); if(E.S.sel === p.id){ ui.close('powers'); return; } W.selectPower(p.id); Array.prototype.forEach.call(g.children, function(c){ c.classList.remove('sel'); }); b.classList.add('sel'); $('pdesc').textContent = p.n + ': ' + p.d + ' (Press it again to close.)'; };
    g.appendChild(b); });
  var cur = E.power(E.S.sel); $('pdesc').textContent = cur ? cur.n + ': ' + cur.d : 'No powers yet. Play the story to unlock them!';
  ui.open('powers');
}
// ---------- who to play as ----------
function openWho(){
  var row = $('whorow'); row.innerHTML = ''; $('whonote').textContent = 'Erica keeps the super powers. Everybody else has a move of their own on the power button.';
  E.FAMILY.forEach(function(f){ var ok = E.canPlay(f.id), here = f.id === 'erica' || !!W.npc(f.id) || E.who() === f.id, b = document.createElement('button'); b.className = 'cl-card' + (ok ? '' : ' lock') + (E.who() === f.id ? ' sel' : '');
    b.setAttribute('aria-label', f.n + (ok ? '' : ' locked')); b.innerHTML = '<img src="sprites/face/' + f.id + '-happy.webp" alt=""><span>' + (ok ? f.n : '\uD83D\uDD12 ' + f.n) + '</span>';
    b.onclick = function(){ if(!ok){ E.sfx('no'); $('whonote').textContent = f.n + ': ' + f.how + '.'; return; } if(!here){ E.sfx('no'); $('whonote').textContent = f.n + ' is not here right now. Find ' + (f.id === 'courtnee' ? 'him at his Game Shop in town.' : 'them in town.'); return; }
      if(Q.cur && f.id !== 'erica'){ E.sfx('no'); $('whonote').textContent = 'Erica is in the middle of helping. Finish that first (or press Stop helping).'; return; }
      ui.close('who'); if(E.who() !== f.id){ W.setPlayer(f.id); ui.toast('Now playing as ' + f.n + (f.move ? '. Power button: ' + f.move + '!' : '.'), 3000); } };
    row.appendChild(b); });
  ui.open('who');
}
$('whoback').onclick = function(){ E.sfx('click'); ui.close('who'); };
// ---------- map ----------
function openMap(){
  var t = W.town, c = $('mapcv'), x = c.getContext('2d'), s = Math.min(c.width/t.w, c.height/t.h), ox = (c.width - t.w*s)/2, oy = (c.height - t.h*s)/2, i, j;
  $('mapttl').textContent = t.name; x.fillStyle = '#7d8c35'; x.fillRect(0, 0, c.width, c.height);
  for(j = 0; j < t.h; j++) for(i = 0; i < t.w; i++){ x.fillStyle = TW.TILES[t.tiles[j*t.w + i]].css; x.fillRect(ox + i*s, oy + j*s, s + .5, s + .5); }
  t.blds.forEach(function(b){ var f = TW.foot(b); if(b.t === 'tree' || b.t === 'pine'){ x.fillStyle = '#1f6a3a'; x.fillRect(ox + (b.x + .25)*s, oy + (b.y + .25)*s, s*.5, s*.5); return; } x.fillStyle = b.t === 'home' ? '#ffd23a' : '#e8e0d0'; x.strokeStyle = '#333'; x.lineWidth = 1; x.fillRect(ox + b.x*s + 1, oy + b.y*s + 1, f[0]*s - 2, f[1]*s - 2); x.strokeRect(ox + b.x*s + 1, oy + b.y*s + 1, f[0]*s - 2, f[1]*s - 2); });
  function dot(p, col, r, lab){ var px = ox + (p.x/TW.CELL + t.w/2)*s, py = oy + (p.z/TW.CELL + t.h/2)*s; px = E.clamp(px, 6, c.width - 6); py = E.clamp(py, 6, c.height - 6); x.fillStyle = col; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.stroke(); if(lab){ x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.strokeStyle = '#000'; x.lineWidth = 3; x.strokeText(lab, px, py - r - 4); x.fillText(lab, px, py - r - 4); } }
  if(W.gameShop) dot(W.gameShop, '#2f5ad0', 6, 'Game Shop');
  if(W.target) dot(W.target, '#ffd23a', 8, '!');
  dot(W.pl, '#ba0c2f', 7, (E.fam(E.who()) || {n:'Erica'}).n.replace('Uncle ', ''));
  var side = $('mapside'); side.innerHTML = '<p class="sub" style="margin:0 0 .3em">Travel to another town:</p>';
  TW.IDS.forEach(function(id){ var b = document.createElement('button'); b.className = 'btn sm' + (id === W.id ? ' alt' : ''); b.textContent = id === W.id ? TW.name(id) + ' (here)' : TW.name(id); b.disabled = id === W.id; b.onclick = function(){ M.travel(id); }; side.appendChild(b); });
  var hb = document.createElement('button'); hb.className = 'btn sm alt'; hb.textContent = 'Zip home'; hb.onclick = function(){ E.sfx('whoosh'); W.unstick(); ui.closeAll(); }; side.appendChild(hb);
  if(E.extras) E.extras.map(dot, side);
  ui.open('map');
}
// ---------- closet ----------
function openCloset(from){
  closetFrom = from;
  if(from !== 'title' && E.who() !== 'erica') W.setPlayer('erica', true);
  if(from === 'title'){ ui.closeAll(); W.load('yard', {as:'erica'}); E.mode = 'closet'; $('c').style.visibility = 'visible'; W.resize(); }
  buildCloset(); ui.open('closet');
}
function buildCloset(){
  var box = $('closetrows'); box.innerHTML = ''; var o = E.S.outfit, look = o.look | 0;
  function note(need, what){ E.sfx('no'); $('closetnote').textContent = what + ' unlocks at Heart level ' + need + '. Help the family and the town to fill your Heart!'; }
  // a row of picture cards. items: [{id, n, need}], isSel(i), pick(i)
  function cards(title, items, isSel, pick, dark){
    var h = document.createElement('div'); h.className = 'cl-h'; h.textContent = title; box.appendChild(h);
    var row = document.createElement('div'); row.className = 'cl-cards'; box.appendChild(row);
    items.forEach(function(it, i){ var need = it.need ? E.needLock(it.need) : 0, b = document.createElement('button'); b.className = 'cl-card' + (dark ? ' dk' : '') + (need ? ' lock' : '') + (isSel(i) ? ' sel' : '');
      b.setAttribute('aria-label', it.n + (need ? ' locked' : '')); b.innerHTML = (it.id ? '<img src="sprites/outfit/' + it.id + '.webp" alt="">' : '<i>\u2715</i>') + '<span>' + (need ? '\uD83D\uDD12 Heart ' + need : it.n) + '</span>';
      b.onclick = function(){ if(need){ note(need, it.n); return; } E.sfx('click'); pick(i); apply(); }; row.appendChild(b); });
  }
  cards('Outfit', E.LOOKS, function(i){ return look === i; }, function(i){ o.look = i; });
  var hh = document.createElement('div'); hh.className = 'cl-h'; hh.textContent = look ? 'Hero colors' : 'Colors'; box.appendChild(hh);
  [['shirt', 'Shirt'], ['sleeve', 'Sleeves'], ['pants', 'Pants'], ['cape', 'Cape']].forEach(function(k){
    if(look && k[0] !== 'cape') return;
    var row = document.createElement('div'); row.className = 'sw'; row.innerHTML = '<span>' + k[1] + '</span>';
    if(k[0] === 'cape'){ var nb = document.createElement('button'); nb.style.background = '#55606c'; nb.textContent = '\u2715'; nb.setAttribute('aria-label', 'No cape'); nb.className = o.capeOn ? '' : 'sel'; nb.onclick = function(){ E.sfx('click'); o.capeOn = 0; apply(); }; row.appendChild(nb); }
    E.OUTFIT[k[0]].forEach(function(col, i){ var need = E.outfitLock(k[0], i), b = document.createElement('button'); b.style.background = P.hex(col); b.setAttribute('aria-label', k[1] + ' color ' + (i + 1) + (need ? ' locked' : ''));
      b.className = (need ? 'lock ' : '') + (o[k[0]] === i && (k[0] !== 'cape' || o.capeOn) ? 'sel' : '');
      b.onclick = function(){ if(need){ note(need, 'That color'); return; } E.sfx('click'); o[k[0]] = i; if(k[0] === 'cape') o.capeOn = 1; apply(); };
      row.appendChild(b); });
    box.appendChild(row);
  });
  cards('Cape style', [{id:'', n:'No cape'}].concat(E.CAPES), function(i){ return i ? o.capeOn && (o.capeStyle | 0) === i - 1 : !o.capeOn; }, function(i){ if(i){ o.capeOn = 1; o.capeStyle = i - 1; } else o.capeOn = 0; }, true);
  cards('Hero extras (tap to put on or take off)', E.EXTRAS, function(i){ return i === 0 ? !!o.mask : i === 1 ? !!o.tiara : (o.badge | 0) === i - 1; }, function(i){ if(i === 0) o.mask = o.mask ? 0 : 1; else if(i === 1) o.tiara = o.tiara ? 0 : 1; else o.badge = (o.badge | 0) === i - 1 ? 0 : i - 1; }, true);
  if(!$('closetnote').textContent) $('closetnote').textContent = 'Heart level ' + E.heartLevel().lvl + '. More outfits, hero parts and colors unlock as your Heart grows.';
  function apply(){ E.saveNow(); W.refreshErica(); var f = ui.focusEl, idx = f ? Array.prototype.indexOf.call(box.querySelectorAll('button'), f) : -1; buildCloset(); if(idx >= 0){ ui.focusEl = null; ui.setFocus(box.querySelectorAll('button')[idx]); } }
}
$('closetback').onclick = function(){ E.sfx('click'); $('closetnote').textContent = ''; ui.close('closet'); if(closetFrom === 'title') toTitle(); };
// ---------- help ----------
var HELP = '<p><b>Erica</b> is a mom with secret super powers. Build her house, build her town, then live there: help the family, fix problems, and follow the story.</p>' +
 '<p><b>Touch:</b> left stick walks; push it past its ring to sprint. Drag the picture to look around. Big buttons: Action (talk, pick up, drive), Jump, the round Power button, and \u21C4 to choose a power. The eye button switches between seeing Erica and seeing through her eyes.</p>' +
 '<p><b>Everything does something:</b> walk up to furniture, doors, lamps, the TV, benches, swings, mailboxes, trees and more, and the Action button shows what you can do.</p>' +
 '<p><b>Play as the family:</b> tap the face at the top (T on a keyboard, d-pad left on a controller) to be Gideon, Claire, Caleb or Corbin as the story goes on. Go into Uncle Courtnee\u2019s Game Shop on Main Street: he has five little jobs around town, and each one you finish unlocks one of his five games. The first job also lets you play as him.</p>' +
 '<p><b>Hidden things:</b> every town hides ten treasures, behind buildings, under trees, even on a roof. They sparkle and chime when you are close. The map has a checklist, each one fills your Heart, and a whole town\u2019s set puts a trophy on your porch.</p>' +
 '<p><b>Keyboard:</b> W A S D walk, hold Shift to sprint, arrow keys look, Space jump (twice to fly), E action, F power, Q choose power, 1-0 pick a power, V camera, M map, G next story step, Esc pause.</p>' +
 '<p><b>Controller:</b> left stick walk (click it to sprint), right stick look, A jump / up, B down, X action, RT power, RB choose power, LB next power, Y camera, Back map, D-pad up story button, Start pause. In menus: D-pad or stick to move, A to press, B to go back. In the builders, the left stick moves a pointer and A presses.</p>' +
 '<p><b>Building:</b> in Build a House, drag rooms on the grid, then add doors, windows, a garage door, a roof shape, brick, stone or siding, a chimney and a porch. More \u2192 Open a Keystone project turns a building drawn in Keystone BIM Lab (a .keystone.json file) into Erica\u2019s house or a town building; on a computer you can also drop the file onto the game. Building tools based on Mr. Morris\u2019 Keystone BIM Lab.</p>' +
 '<p><b>Follow the gold arrow</b> and the gold beam of light to the next thing to do. Nothing can go wrong for good: if a timer runs out you just try again.</p>';
function openHelp(){ $('helptxt').innerHTML = HELP; ui.open('help'); }

// ---------- pause ----------
function openPause(){ E.sfx('click'); if(E.extras) E.extras.pauseNote(); $('pTown').style.display = W.walkMode ? 'none' : ''; $('pStory').style.display = W.walkMode ? 'none' : ''; $('pMap').style.display = W.walkMode ? 'none' : ''; ui.open('pause'); }
function wire(id, fn){ $(id).onclick = function(e){ E.sfx('click'); fn(e); }; }
wire('pResume', function(){ ui.close('pause'); });
wire('pStory', openChapters); wire('pMap', openMap); wire('pCloset', function(){ ui.close('pause'); openCloset('play'); });
wire('pHouse', function(){ M.openHouse(W.walkMode ? walkFrom : 'live'); });
wire('pTown', function(){ hud(false); ui.closeAll(); E.td.open(W.id, 'live'); });
wire('pUnstick', function(){ W.unstick(); ui.closeAll(); ui.toast('Back at the front door.'); });
wire('pSound', function(){ E.setMute(!E.S.mute); }); wire('bSound', function(){ E.setMute(!E.S.mute); });
wire('pHelp', openHelp); wire('tHelp', openHelp); wire('pQuit', toTitle);
['townsback', 'chapback', 'mapback', 'powback', 'helpback'].forEach(function(id){ wire(id, function(){ ui.close($(id).closest('.scr').id); }); });
wire('tLive', function(){ openTowns('live'); }); wire('tTown', function(){ openTowns('build'); });
wire('tHouse', function(){ ui.closeAll(); E.hd.open('title'); }); wire('tCloset', function(){ openCloset('title'); });

// ---------- confetti ----------
var conf = {on:false, p:[]};
M.confetti = function(on){ var c = $('confetti'); conf.on = on && !E.reduced; c.style.display = conf.on ? 'block' : 'none'; if(conf.on){ c.width = innerWidth; c.height = innerHeight; conf.p = []; for(var i = 0; i < 90; i++) conf.p.push({x:Math.random()*c.width, y:Math.random()*c.height, v:60 + Math.random()*90, s:4 + Math.random()*6, c:['#ba0c2f', '#a7b1b7', '#ffd23a', '#ffffff', '#3a8ae0'][i % 5], a:Math.random()*6}); } };
function confTick(dt){ var c = $('confetti'), x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); conf.p.forEach(function(p){ p.y += p.v*dt; p.a += dt*3; p.x += Math.sin(p.a)*40*dt; if(p.y > c.height){ p.y = -10; p.x = Math.random()*c.width; } x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s*(.4 + Math.abs(Math.sin(p.a))*.6)); }); }

// ---------- loop ----------
function frame(ts){
  requestAnimationFrame(frame);
  var dt = Math.min(.05, (ts - last)/1000 || .016); last = ts;
  E.readInput(dt);
  if(E.mode === 'play' && W.loaded && ui.isOpen('arcade')){ /* inside the Game Shop: the town waits, and is not drawn */ }
  else if(E.mode === 'play' && W.loaded){
    if(E.playing()){
      var I = E.inp;
      if(I.hit('pause')) openPause(); else if(I.hit('who')) openWho(); else if(I.hit('map') && !W.walkMode) openMap(); else if(I.hit('pick') && E.S.pow.length && !W.walkMode) openPowers(); else if(I.hit('story')) Q.button();
      if(E.debug && I.hit('skip')) Q.done();
      if(E.playing()) W.update(dt);
    } else if(ui.isOpen('closet')) W.preview(dt);
    W.render();
  } else if(E.mode === 'closet'){ W.preview(dt); W.render(); }
  else if(E.mode === 'tdes') E.td.update(dt);
  if(conf.on) confTick(dt);
}
E.onResize = function(){ W.resize(); if(E.mode === 'hdes') E.hd.resize(); if(E.mode === 'tdes') E.td.resize(); if(conf.on){ $('confetti').width = innerWidth; $('confetti').height = innerHeight; } };
document.addEventListener('visibilitychange', function(){ if(document.hidden && E.playing()) openPause(); });
if(E.debug) window.addEventListener('keydown', function(e){ if(e.code === 'KeyK') E.inp.fire('skip'); });

W.init(); E.setMute(!!E.S.mute); E.mode = 'title'; $('c').style.visibility = 'hidden'; ui.open('title'); E.fit(); requestAnimationFrame(frame);
})();
