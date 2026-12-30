// Felix's Cosmic Kart Cup - menus: title, set-up, racer select, garage, track pickers, results, trophies.
'use strict';
(function(){
  var A = FK.App, el = FK.el, btn = FK.btn, q = new URLSearchParams(location.search);
  var M = FK.Menus = {}, S = {mode:'race', n:1, cls:FK.load('cls', 0), mirror:false, battle:'balloon', p:0};
  var MODES = {gp:'Grand Prix', race:'Single Race', ko:'Knockout', battle:'Battle', tt:'Time Trial'};
  var BACK = '<a class="back" href="../../#shelf">&larr; Back to the library</a>';

  // ---- saved things
  var profs = FK.load('profiles', null) || ['felix', 'oliver', 'eli', 'karah'].map(function(id){ return {racer:id, looks:{}}; });
  function saveProfs(){ FK.save('profiles', profs); }
  function look(p, id){ var P = profs[p], R = FK.racer(id || P.racer), L = P.looks[R.id]; if(!L) L = P.looks[R.id] = {suit:R.suit, hat:R.hat || 0, kart:R.kart, wheels:0, paint:R.paint, pattern:0, sticker:0, trail:'#ffd23a', horn:0, glasses:0, dance:FK.danceOf(R.id)}; if(L.glasses == null) L.glasses = 0; if(L.dance == null) L.dance = FK.danceOf(R.id); return L; }
  M.profile = function(p){
    var L = look(p), o = {racer:profs[p].racer}; for(var k in L) o[k] = L[k];
    if(!FK.smashOn()){ var SM = FK.SMASH; if(o.kart === SM.kart) o.kart = FK.racer(o.racer).kart; if(o.wheels === SM.wheel) o.wheels = 0; if(o.pattern === SM.pattern) o.pattern = 0; if(o.sticker === SM.sticker) o.sticker = 0; }   // Smash Mode parts are only worn while Smash Mode is on (the save keeps them)
    return o;
  };
  function unlockedN(){ if(FK.debug && q.has('unlock')) return 99; var t = FK.load('tokens', {}), c = FK.load('cups', {}), n = 0, k; for(k in t) n++; for(k in c) if(c[k].place === 1) n += 2; return n; }
  function locked(kind, i){ for(var j = 0; j < FK.LOCKS.length; j++) if(FK.LOCKS[j][0] === kind && FK.LOCKS[j][1] === i) return j >= unlockedN(); return false; }
  function pic(name, word){ return FK.pic('sprites/' + name, word); }
  // the painted icon of the Blender-built kart (tex/kart-icon-N.webp) when it exists, or the older picture
  function kartPic(i){ return FK.HAVE['tex/kart-icon-' + i] ? 'tex/kart-icon-' + i + '.webp' : pic('kart-' + i, FK.KARTS[i]); }
  function faceImg(id){ return '<img alt="" data-face="' + id + '" src="' + FK.faceSrc(id) + '">'; }

  // ---- title
  var title = A.addScreen('title');
  title.innerHTML = (FK.HAVE['sprites/logo'] ? '<img class="logo" alt="Felix\'s Cosmic Kart Cup" src="sprites/logo.webp">' : '<h1 class="logo">Felix\'s Cosmic Kart Cup</h1>') + '<div class="menu"></div><div class="bar"><div>' + BACK + ' <span class="turnhint">Tip: turn your phone sideways</span></div><div class="row" id="tcorner"></div></div>';
  var menu = title.querySelector('.menu');
  [['gp', 'Grand Prix', 'go'], ['race', 'Single Race', ''], ['ko', 'Knockout', ''], ['battle', 'Battle', ''], ['tt', 'Time Trial', ''], ['build', 'Track Builder', '']].forEach(function(m){
    btn(m[1], 'btn ' + m[2], function(){ if(m[0] === 'build') FK.Builder.open(); else openSetup(m[0]); }, menu); });
  btn('Garage', 'btn alt', function(){ S.p = 0; openGarage('title'); }, menu);
  btn('Trophies', 'btn alt', function(){ openTrophies(); }, menu);
  var corner = title.querySelector('#tcorner');
  btn('How to play', 'btn alt sm', function(){ A.show('help'); }, corner);
  btn('Options', 'btn alt sm', function(){ openOptions('title'); }, corner);
  if(window.MackPad) btn('Phone controllers', 'btn alt sm', function(){ MackPad.open(); }, corner);
  var muteB = btn('', 'btn alt sm', function(){ FK.setMute(!FK.muted); syncSound(); if(!FK.muted) FK.music('menu'); }, corner);
  function syncSound(){ muteB.textContent = FK.muted ? 'Sound: off' : 'Sound: on'; muteB.setAttribute('aria-pressed', !FK.muted); }
  syncSound();

  // ---- set-up: players, speed, extras
  var setup = A.addScreen('setup', 'dim');
  function seg(parent, labels, cur, fn){ var s = el('div', 'seg', null, parent); labels.forEach(function(l, i){ var b = btn(l, i === cur ? 'sel' : '', function(){ Array.prototype.forEach.call(s.children, function(c){ c.classList.remove('sel'); }); b.classList.add('sel'); fn(i); }, s); }); return s; }
  function openSetup(mode){
    S.mode = mode; if(mode === 'tt') S.n = 1; if(FK.touch && !A.padCount() && S.n > 1 && !FK.load('multi', false)) S.n = 1;
    setup.innerHTML = '<h2>' + MODES[mode] + '</h2><p class="sub">' + {gp:'Three races in a row. Score points in every race to win the cup. Win all four cups to open the Galaxy Cup: all twelve tracks!', race:'One race on any track, with seven computer racers.', ko:'After every lap the racer in last place is knocked out. Be the last one driving!', battle:'A small arena, four karts and lots of items.', tt:'Just you, three Rocket Fizz boosts and the clock. Race the ghost of your best run.'}[mode] + '</p>';
    var body = el('div', '', null, setup); body.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em;min-height:0';
    var dev = el('p', 'sub');
    function devs(){ dev.innerHTML = S.n === 1 ? 'One player: touch, keyboard or a controller.' : A.devices(S.n).map(function(d, i){ return '<b style="color:' + FK.PCOL[i] + '">P' + (i + 1) + '</b> ' + A.devName(d); }).join(' &nbsp; '); }
    if(mode !== 'tt'){ var r1 = el('div', 'row', '<span class="lbl">Players</span>', body); seg(r1, ['1', '2', '3', '4'], S.n - 1, function(i){ S.n = i + 1; FK.save('multi', true); devs(); }); body.appendChild(dev); devs(); }
    if(mode === 'battle'){ var r2 = el('div', 'row', '<span class="lbl">Game</span>', body), bd = el('p', 'sub'), bi = 0; FK.BATTLES.forEach(function(b, i){ if(b.id === S.battle) bi = i; }); seg(r2, FK.BATTLES.map(function(b){ return b.n; }), bi, function(i){ S.battle = FK.BATTLES[i].id; bd.textContent = FK.BATTLES[i].d; }); bd.textContent = FK.BATTLES[bi].d; body.appendChild(bd); }
    else { var r3 = el('div', 'row', '<span class="lbl">Speed</span>', body); seg(r3, FK.CLASSES.map(function(c){ return c.n; }), S.cls, function(i){ S.cls = i; FK.save('cls', i); });
      if(mode !== 'tt'){ var r4 = el('div', 'row', '<span class="lbl">Mirror tracks</span>', body); seg(r4, ['Off', 'On'], S.mirror ? 1 : 0, function(i){ S.mirror = !!i; }); } }
    var bar = el('div', 'row', null, setup); btn('Back', 'btn alt', function(){ A.show('title'); }, bar).setAttribute('data-back', ''); btn('Next', 'btn go', function(){ S.p = 0; openRacers(); }, bar);
    A.show('setup');
  }

  // ---- racer select (each player in turn)
  var racers = A.addScreen('racers', 'dim');
  function openRacers(){
    var p = S.p, P = profs[p], taken = {}; for(var i = 0; i < p; i++) taken[profs[i].racer] = i + 1;
    if(taken[P.racer]){ P.racer = FK.RACERS.filter(function(r){ return !taken[r.id]; })[0].id; }
    racers.innerHTML = '<h2 style="color:' + (S.n > 1 ? FK.PCOL[p] : '') + '">' + (S.n > 1 ? 'Player ' + (p + 1) + ': ' : '') + 'Pick your racer</h2><div class="wrap"><div id="rgrid"></div><div id="rinfo"></div></div>';
    var grid = racers.querySelector('#rgrid'), info = racers.querySelector('#rinfo'), faces = {};
    function show(){
      var R = FK.racer(P.racer); Object.keys(faces).forEach(function(k){ faces[k].classList.toggle('sel', k === R.id); });
      info.innerHTML = '<div class="nm">' + R.name + '</div>' + ['Speed', 'Zip', 'Steering', 'Weight'].map(function(n, i){ return '<div class="stat"><span>' + n + '</span><i><b style="width:' + R.st[i]*20 + '%"></b></i></div>'; }).join('') + '<p class="spc"><b>Special: ' + R.sp + '</b><br>' + R.spd + '</p><div style="flex:1"></div>';
      var row = el('div', 'row', null, info);
      btn('Customize', 'btn alt sm', function(){ saveProfs(); openGarage('racers'); }, row);
      btn(p < S.n - 1 ? 'Next player' : 'OK!', 'btn go sm', function(){ saveProfs(); if(S.p < S.n - 1){ S.p++; openRacers(); } else afterRacers(); }, row);
    }
    FK.RACERS.forEach(function(R){
      var b = btn(faceImg(R.id) + (taken[R.id] ? '<span class="tag" style="background:' + FK.PCOL[taken[R.id] - 1] + '">P' + taken[R.id] + '</span>' : ''), 'face' + (taken[R.id] ? ' taken' : ''), function(){ if(taken[R.id]) return; P.racer = R.id; show(); }, grid);
      b.setAttribute('aria-label', R.name); faces[R.id] = b; });
    var bb = btn('Back', 'btn alt sm', function(){ if(S.p > 0){ S.p--; openRacers(); } else openSetup(S.mode); }, racers); bb.setAttribute('data-back', ''); bb.style.cssText = 'position:absolute;left:calc(var(--u)*3);top:calc(var(--u)*2.5)';
    show(); A.show('racers');
  }
  function afterRacers(){ if(S.mode === 'gp') openCups(); else if(S.mode === 'battle') openPick('arena'); else openPick('track'); }

  // ---- garage
  var garage = A.addScreen('garage');
  garage.innerHTML = '<div id="gname"></div><div id="gpanel"><div id="gtabs"></div><div id="gbody"></div><div id="ghint"></div><div class="row" id="gbar"></div></div>';
  var gTab = 0, gFrom = 'title';
  function openGarage(from){
    gFrom = from; var p = S.p, P = profs[p], L = look(p), R = FK.racer(P.racer), tabs = garage.querySelector('#gtabs'), body = garage.querySelector('#gbody'), hint = garage.querySelector('#ghint'), bar = garage.querySelector('#gbar');
    garage.querySelector('#gname').innerHTML = (from === 'title' ? '<span style="color:' + FK.PCOL[p] + '">Player ' + (p + 1) + '</span> &middot; ' : '') + R.name;
    var hintNext = '';
    function redo(){ saveProfs(); A.preview.set(M.profile(p)); hint.textContent = hintNext; hintNext = ''; }
    function opts(titleText, n, cur, cell, pick, kind, cls, smashAt){   // smashAt(i): is choice i a Smash Mode part? (it gets a SMASH tag)
      el('h3', '', titleText, body); var g = el('div', 'opts', null, body);
      for(var i = 0; i < n; i++)(function(i){ var lk = kind && locked(kind, i), b = btn(cell(i), 'opt ' + (cls || '') + (i === cur() ? ' sel' : '') + (lk ? ' lock' : '') + (smashAt && smashAt(i) ? ' smash' : ''), function(){ if(lk){ hint.textContent = 'Locked! Find hidden tokens on the tracks or win a cup to open it.'; return; } pick(i); Array.prototype.forEach.call(g.children, function(c){ c.classList.remove('sel'); }); b.classList.add('sel'); hint.textContent = ''; redo(); }, g); if(!b.textContent.trim() && !b.querySelector('img[alt]:not([alt=""])')) { var ri = b.querySelector('[role="img"][aria-label]'); b.setAttribute('aria-label', ri ? ri.getAttribute('aria-label') : titleText + ' ' + (i + 1)); } })(i);
    }
    function sw(c){ return '<span style="display:block;width:100%;height:100%;border-radius:.3em;background:' + c + '"></span>'; }
    function fill(){
      var SM = FK.SMASH, smOn = FK.smashOn();
      body.innerHTML = ''; hint.textContent = ''; Array.prototype.forEach.call(tabs.children, function(c, i){ c.classList.toggle('sel', i === gTab); });
      if(gTab === 0){
        if(from === 'title'){ el('h3', '', 'Who is driving', body); var g = el('div', 'opts', null, body); g.style.gridTemplateColumns = 'repeat(8,1fr)'; FK.RACERS.forEach(function(r){ btn(faceImg(r.id), 'opt' + (r.id === P.racer ? ' sel' : ''), function(){ P.racer = r.id; saveProfs(); openGarage(from); }, g).setAttribute('aria-label', r.name); }); }
        opts('Outfit color', FK.PAINTS.length, function(){ return FK.PAINTS.indexOf(L.suit); }, function(i){ return sw(FK.PAINTS[i]); }, function(i){ L.suit = FK.PAINTS[i]; }, null, 'sw');
        opts('Hat', FK.HATS.length, function(){ return L.hat; }, function(i){ return i ? '<img alt="' + FK.HATS[i] + '" src="' + pic('hat-' + i, FK.HATS[i]) + '">' : 'None'; }, function(i){ L.hat = i; hintNext = FK.HATS[i]; }, 'hat');
        opts('Glasses', FK.GLASSES.length, function(){ return L.glasses; }, function(i){ return FK.GLASSES[i]; }, function(i){ L.glasses = i; }, null, 'sw');
        opts('Victory dance', FK.DANCES.length, function(){ return L.dance; }, function(i){ return FK.DANCES[i]; }, function(i){ L.dance = i; hintNext = 'You will see it when you win!'; }, null, 'sw');
      } else if(gTab === 1){
        // the Smash Truck (kart 12) and the Smash Monster wheels (8) are on the end of the lists, only in Smash Mode
        opts('Kart', smOn ? SM.kart + 1 : SM.kart, function(){ return L.kart; }, function(i){ return '<img alt="' + FK.KARTS[i] + '" src="' + kartPic(i) + '">'; }, function(i){ L.kart = i; hintNext = i === SM.kart ? 'Smash Truck: unlimited turbo and the SMASH ground pound. Its race times are not kept as records.' : FK.KARTS[i]; }, 'kart', 'kt', function(i){ return i === SM.kart; });
        opts('Wheels', smOn ? SM.wheel + 1 : SM.wheel, function(){ return L.wheels; }, function(i){ var wp = i === SM.wheel ? (FK.HAVE['tex/wheel-icon-smash'] ? 'tex/wheel-icon-smash.webp' : '') : FK.HAVE['sprites/wheel-' + i] ? 'sprites/wheel-' + i + '.webp' : ''; return wp ? '<img alt="' + FK.WHEELS[i].n + '" src="' + wp + '">' : FK.WHEELS[i].n; }, function(i){ L.wheels = i; hintNext = FK.WHEELS[i].n; }, 'wheel', FK.HAVE['sprites/wheel-0'] ? 'wh' : '', function(i){ return i === SM.wheel; });
      } else {
        opts('Paint', FK.PAINTS.length, function(){ return FK.PAINTS.indexOf(L.paint); }, function(i){ return sw(FK.PAINTS[i]); }, function(i){ L.paint = FK.PAINTS[i]; }, null, 'sw');
        // patterns 3 and up are painted pictures (tex/kart-paint-<n>.webp), shown when those exist
        // pats / stks: the pattern and sticker numbers on offer, in order (the Smash ones last, only in Smash Mode)
        var nPat = FK.patternCount(), pats = [], stks = [], li;
        for(li = 0; li < nPat; li++) pats.push(li); if(smOn && FK.HAVE['tex/kart-paint-' + (SM.pattern - 3)]) pats.push(SM.pattern);
        opts('Pattern', pats.length, function(){ return Math.max(0, pats.indexOf(L.pattern)); }, function(j){ var i = pats[j]; return i < 3 ? FK.PATTERNS[i] : '<span role="img" aria-label="' + FK.PATTERNS[i] + '" title="' + FK.PATTERNS[i] + '" style="display:block;width:100%;height:100%;border-radius:.3em;background:url(tex/kart-paint-' + (i - 3) + '.webp) center/150% auto"></span>'; }, function(j){ var i = pats[j]; L.pattern = i; hintNext = i < 3 ? '' : FK.PATTERNS[i] + (FK.PAINTPAT[i - 3][0] < 0.2 ? ': it takes your paint color' : ''); }, null, 'sw', function(j){ return pats[j] === SM.pattern; });
        var nSt = FK.STICKERS.length, decals = FK.HAVE['tex/kart-decals'] ? 16 : 0;   // 16 more choices when tex/kart-decals.webp (a 4 x 4 sheet) exists
        for(li = 0; li < nSt + decals; li++) stks.push(li); if(smOn && FK.HAVE['tex/sticker-smash']) stks.push(SM.sticker);
        opts('Sticker', stks.length, function(){ return Math.max(0, stks.indexOf(L.sticker)); }, function(j){ var i = stks[j]; if(i === SM.sticker) return '<img alt="Smash" src="tex/sticker-smash.webp">'; if(i >= nSt){ var d = i - nSt; return '<span role="img" aria-label="Decal ' + (d + 1) + '" style="display:block;width:100%;height:100%;background:url(tex/kart-decals.webp) ' + (d % 4)*100/3 + '% ' + Math.floor(d/4)*100/3 + '% / 400% 400% no-repeat"></span>'; } return i ? '<img alt="' + FK.STICKERS[i] + '" src="' + pic('sticker-' + i, FK.STICKERS[i]) + '">' : 'None'; }, function(j){ L.sticker = stks[j]; }, null, '', function(j){ return stks[j] === SM.sticker; });
        opts('Boost flame', FK.TRAILS.length, function(){ return FK.TRAILS.indexOf(L.trail); }, function(i){ return sw(FK.TRAILS[i]); }, function(i){ L.trail = FK.TRAILS[i]; }, null, 'sw');
        opts('Horn', FK.HORNS.length, function(){ return L.horn; }, function(i){ return FK.HORNS[i]; }, function(i){ L.horn = i; FK.sfx('horn' + i); }, null, 'sw');
      }
    }
    tabs.innerHTML = ''; ['Racer', 'Kart', 'Paint'].forEach(function(t, i){ btn(t, '', function(){ gTab = i; fill(); }, tabs); });
    bar.innerHTML = '';
    if(from === 'title'){ var sg = seg(bar, ['P1', 'P2', 'P3', 'P4'], p, function(i){ S.p = i; openGarage(from); }); sg.title = 'Each player keeps their own racer and kart'; }
    btn('Reset', 'btn alt sm', function(){ delete P.looks[R.id]; saveProfs(); openGarage(from); }, bar);
    btn('Done', 'btn go sm', function(){ A.preview.show(false); if(from === 'racers') openRacers(); else A.show('title'); }, bar).setAttribute('data-back', '');
    fill(); A.show('garage'); A.preview.set(M.profile(p)); A.preview.show(true, [0, 0.08, 0.46, 0.92]);
  }

  // ---- pickers: cups, tracks, arenas
  var pick = A.addScreen('pick', 'dim');
  function head(text, sub){ pick.innerHTML = '<h2>' + text + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : ''); var g = el('div', 'grid', null, pick); var bar = el('div', 'row', null, pick); btn('Back', 'btn alt sm', function(){ S.p = S.n - 1; openRacers(); }, bar).setAttribute('data-back', ''); return g; }
  function openCups(){
    var g = head('Pick a cup', FK.CLASSES[S.cls].n + ' speed' + (S.mirror ? ', mirror tracks' : '')), cups = FK.load('cups', {}); g.style.gridTemplateColumns = 'repeat(3,1fr)'; g.style.alignContent = 'center';
    FK.CUPS.forEach(function(c){
      var best = cups[c.id], lk = c.needs && !(FK.debug && q.has('unlock')) && !c.needs.every(function(id){ return cups[id]; });
      btn('<img alt="" src="' + pic(c.img, c.name) + '"' + (lk ? ' style="filter:brightness(.25)"' : '') + '>' + (best && best.place <= 3 ? '<img class="medal" alt="" src="' + pic('medal-' + best.place, '' + best.place) + '">' : '') + '<span class="t">' + c.name + '</span><small>' + (lk ? 'Locked: finish the other four cups first' : c.tracks.length + ' races' + (best ? ' &middot; best: ' + ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][best.place - 1] : '')) + '</small>', 'card cup', function(){ if(lk){ FK.toast('Finish the Rocket, Comet, Nebula and Mack Cups to open the Galaxy Cup.'); return; } startGP(c); }, g); });
    btn('<img alt="" src="' + pic('item-box', 'My Cup') + '"><span class="t">My Cup</span><small>Pick 3 to 5 tracks</small>', 'card cup', function(){ openMyCup(); }, g);
    A.show('pick');
  }
  // the card picture of a Smash Mode track: tex/track-smash.webp when it exists, or a purple and green stand-in
  function smashPic(t){ return t.img && FK.HAVE[t.img] ? t.img + '.webp' : FK.pic('sprites/none', t.name, '#5a1fc8'); }
  // every track that can be raced: the twelve built-in ones and the ones saved in the Track Builder
  function allTracks(){
    var out = FK.TRACKS.map(function(t, i){ return {def:t, key:t.id, img:pic('track-' + (i < 9 ? '0' : '') + (i + 1), t.name), tag:'' + (i + 1)}; });
    FK.smashTracks().forEach(function(t){ out.push({def:t, key:t.id, img:smashPic(t), tag:'SMASH', smash:true}); });   // only while Smash Mode is on
    FK.Builder.list().forEach(function(t, i){ var def = FK.Builder.def(t, i); if(def.ok) out.push({def:def, key:def.id, img:FK.Builder.thumb(t, 240, 160), tag:'My'}); });
    return out;
  }
  // My Cup: tap 3 to 5 tracks in the order to race them
  function openMyCup(){
    var all = allTracks(), sel = (FK.load('mycup', []) || []).filter(function(k){ return all.some(function(t){ return t.key === k; }); }).slice(0, 5), cards = {};
    pick.innerHTML = '<h2>My Cup</h2><p class="sub" id="mcsub"></p>'; var g = el('div', 'grid', null, pick); g.style.gridTemplateColumns = FK.smashTracks().length ? 'repeat(7,1fr)' : 'repeat(6,1fr)';
    var bar = el('div', 'row', null, pick), sub = pick.querySelector('#mcsub');
    btn('Back', 'btn alt sm', function(){ openCups(); }, bar).setAttribute('data-back', '');
    btn('Clear', 'btn alt sm', function(){ sel = []; sync(); }, bar);
    var go = btn('Start My Cup', 'btn go sm', function(){ if(sel.length < 3) return; FK.save('mycup', sel); startGP({id:'mycup', own:true, name:'My Cup', img:'medal-1', tracks:sel.map(function(k){ return all.filter(function(t){ return t.key === k; })[0].def; })}); }, bar);
    function sync(){
      all.forEach(function(t){ var n = sel.indexOf(t.key), c = cards[t.key]; c.classList.toggle('sel', n >= 0); c.setAttribute('aria-pressed', n >= 0); c.querySelector('.ord').textContent = n >= 0 ? n + 1 : ''; });
      go.disabled = sel.length < 3;
      sub.textContent = sel.length < 3 ? 'Tap 3 to 5 tracks in the order you want to race them. ' + sel.length + ' picked so far.' : sel.length + ' races picked. ' + (sel.length < 5 ? 'Add more or start!' : 'That is a full cup. Start!');
    }
    all.forEach(function(t){ cards[t.key] = btn('<img alt="" src="' + t.img + '"><span class="n' + (t.smash ? ' smn' : '') + '">' + t.tag + '</span><span class="ord"></span><span class="t">' + t.def.name + '</span>', 'card', function(){ var n = sel.indexOf(t.key); if(n >= 0) sel.splice(n, 1); else if(sel.length < 5) sel.push(t.key); else FK.toast('Five tracks is a full cup. Tap one to take it out.'); sync(); }, g); });
    sync(); A.show('pick');
  }
  function openPick(kind){
    var arena = kind === 'arena', g = head(arena ? 'Pick an arena' : 'Pick a track', arena ? '' : MODES[S.mode] + ' &middot; ' + FK.CLASSES[S.cls].n), recs = FK.load('records', {}); g.style.gridTemplateColumns = arena ? 'repeat(4,1fr)' : FK.smashTracks().length ? 'repeat(7,1fr)' : 'repeat(6,1fr)';   // seven across while the Smash Mode track is listed, so thirteen cards still fit in two rows if(arena) g.style.alignContent = 'center';
    if(arena){ FK.ARENAS.forEach(function(a, i){ btn('<img alt="" src="' + arenaThumb(a) + '"><span class="t">' + a.name + '</span>', 'card', function(){ startBattle(a); }, g); }); }
    else {
      FK.TRACKS.forEach(function(t, i){ var r = recs[t.id + '-' + S.cls]; btn('<img alt="" src="' + pic('track-' + (i < 9 ? '0' : '') + (i + 1), t.name) + '"><span class="n">' + (i + 1) + '</span>' + (r ? '<span class="rec">' + FK.fmtTime(r) + '</span>' : '') + '<span class="t">' + t.name + '</span>', 'card', function(){ startRace(t); }, g).title = t.blurb; });
      FK.smashTracks().forEach(function(t){ var r = recs[t.id + '-' + S.cls]; btn('<img alt="" src="' + smashPic(t) + '"><span class="n smn">SMASH</span>' + (r ? '<span class="rec">' + FK.fmtTime(r) + '</span>' : '') + '<span class="t">' + t.name + '</span>', 'card smcardt', function(){ startRace(t); }, g).title = t.blurb; });   // Smash Mode tracks, only while Smash Mode is on
      FK.Builder.list().forEach(function(t, i){ var def = FK.Builder.def(t, i); if(!def.ok) return; var r = recs[def.id + '-' + S.cls]; btn('<img alt="" src="' + FK.Builder.thumb(t, 240, 160) + '"><span class="n">My</span>' + (r ? '<span class="rec">' + FK.fmtTime(r) + '</span>' : '') + '<span class="t">' + t.name + '</span>', 'card', function(){ startRace(def); }, g); });
    }
    A.show('pick');
  }
  function arenaThumb(a){ var c = document.createElement('canvas'); c.width = 240; c.height = 160; var x = c.getContext('2d'); x.fillStyle = a.night ? '#1a1040' : a.id === 'pan' ? '#c8502e' : '#4aa83e'; x.fillRect(0, 0, 240, 160);
    if(a.night){ x.fillStyle = '#fff'; for(var i = 0; i < 40; i++) x.fillRect((i*67) % 240, (i*41) % 160, 2, 2); }
    x.fillStyle = a.col || '#6a6f78'; x.strokeStyle = a.night ? '#9dff3b' : '#fff'; x.lineWidth = 4; x.beginPath(); if(a.shape === 'round') x.arc(120, 80, 62, 0, 7); else x.rect(30, 26, 180, 108); x.fill(); x.stroke();
    if(a.hub){ x.fillStyle = '#9fd0ff'; x.beginPath(); x.arc(120, 80, 20, 0, 7); x.fill(); x.stroke(); }
    x.fillStyle = '#ff5a3a'; x.beginPath(); x.arc(78, 62, 9, 0, 7); x.fill(); x.fillStyle = '#3b9bff'; x.beginPath(); x.arc(160, 100, 9, 0, 7); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(150, 46, 9, 0, 7); x.fill(); return c.toDataURL(); }
  function players(){ var out = []; for(var i = 0; i < S.n; i++) out.push({prof:M.profile(i)}); return out; }

  // ---- starting things
  function toMenu(){ A.stop(); A.show('title'); }
  function startRace(def){
    S.def = def; var ghost = null;
    if(S.mode === 'tt'){ var g = FK.load('ghost-' + def.id + '-' + S.cls, null); if(g) ghost = g; }
    A.start({mode:S.mode, def:def, cls:S.cls, mirror:S.mode !== 'tt' && S.mirror, players:players(), ghost:ghost, quit:toMenu, restart:function(){ startRace(def); }, onEnd:function(res, G){ raceDone(res, G); }});
  }
  function startBattle(a){ S.def = a; A.start({mode:'battle', battle:S.battle, def:a, cls:1, players:players(), quit:toMenu, restart:function(){ startBattle(a); }, onEnd:function(res, G){ showResults(res, G, {title:(res[0].human >= 0 ? (S.n > 1 ? 'Player ' + (res[0].human + 1) : 'You') + ' won!' : res[0].name + ' wins!'), again:function(){ startBattle(a); }}); }}); }
  function startGP(cup){ S.gp = {cup:cup, i:0, pts:{}, field:null}; gpRace(); }
  function gpRace(){
    var gp = S.gp, def = gp.cup.tracks[gp.i]; if(typeof def === 'number') def = FK.TRACKS[def];
    A.start({mode:'gp', def:def, cls:S.cls, mirror:S.mirror, players:players(), field:gp.field, quit:toMenu, onEnd:function(res, G){
      gp.field = G.field; if(G.usedSmash) gp.smash = true; res.forEach(function(r, i){ r.add = FK.POINTS[i] || 0; gp.pts[r.racer] = (gp.pts[r.racer] || 0) + r.add; r.total = gp.pts[r.racer]; });
      saveRecord(res, G); gp.i++;
      var last = gp.i >= gp.cup.tracks.length;
      showResults(res, G, {title:def.name + ' (' + gp.i + ' of ' + gp.cup.tracks.length + ')', next:last ? gpEnd : gpRace, nextLabel:last ? 'Trophy time!' : 'Next race'});
    }});
  }
  function gpEnd(){
    var gp = S.gp, rows = Object.keys(gp.pts).map(function(id){ return {racer:id, name:FK.racer(id).name, total:gp.pts[id], human:-1}; }).sort(function(a, b){ return b.total - a.total; });
    var best = 9; for(var i = 0; i < S.n; i++) rows.forEach(function(r, j){ if(r.racer === profs[i].racer){ r.human = i; best = Math.min(best, j + 1); } });
    var cups = FK.load('cups', {}), old = cups[gp.cup.id], before = unlockedN(); if(!gp.cup.own && (!old || best < old.place || (best === old.place && old.smash && !gp.smash))){ cups[gp.cup.id] = {place:best, cls:S.cls}; if(gp.smash) cups[gp.cup.id].smash = 1; FK.save('cups', cups); }   // a cup raced with the Smash Truck is kept with a Smash tag; the same place without the truck takes the tag off   // My Cup wins no trophies or parts
    A.stop(); FK.sfx(best <= 3 ? 'finish' : 'lose');
    showResults(rows, null, {title:gp.cup.name + ': ' + (best === 1 ? 'You won the cup!' : best <= 3 ? 'On the podium!' : 'Final standings'), img:best <= 3 ? pic(best === 1 && !gp.cup.own ? gp.cup.img : 'medal-' + best, '' + best) : null, final:true, again:function(){ startGP(gp.cup); }});
    if(unlockedN() > before) FK.toast('New kart parts unlocked in the Garage!', 4);
  }
  function saveRecord(res, G){
    var k = G.humans[0]; if(!k.finished || G.cfg.mirror || k.smash) return false;   // no best times with the Smash Truck (unlimited turbo)
    var key = G.cfg.def.id + '-' + S.cls, recs = FK.load('records', {}); if(recs[key] && recs[key] <= k.ftime) return false; recs[key] = Math.round(k.ftime*100)/100; FK.save('records', recs); return true;
  }
  function raceDone(res, G){
    var rec = S.mode !== 'ko' && saveRecord(res, G), k = G.humans[0], t;
    if(S.mode === 'tt'){ if(!k.smash && (rec || !G.cfg.ghost)){ FK.save('ghost-' + G.cfg.def.id + '-' + S.cls, {t:k.ftime, d:G.rec, prof:k.prof}); } t = 'Time: ' + FK.fmtTime(k.ftime) + (k.smash ? ' (Smash Truck: just for fun, not a record)' : rec ? ' - new best!' : ''); }
    else if(S.mode === 'ko') t = res[0].human >= 0 ? 'Last one driving: ' + (S.n > 1 ? 'Player ' + (res[0].human + 1) : 'you') + '!' : res[0].name + ' wins the Knockout';
    else t = G.cfg.def.name + (rec ? ' - new best time!' : '');
    showResults(res, G, {title:t, again:function(){ startRace(S.def); }});
  }

  // ---- results
  var results = A.addScreen('results', 'dim');
  function showResults(rows, G, o){
    // the race is over: a last picture of the track stays up as the backdrop and the winner's kart dances on it
    var snap = A.race && rows[0].kart ? A.snapshot(rows[0].kart) : null;
    if(A.race) A.stop(true);
    A.backdrop(snap); results.snap = !!snap;
    var win = rows[0], wprof = win.kart ? win.kart.prof : win.human >= 0 ? M.profile(win.human) : FK.aiProfile(win.racer), wdance = wprof.dance != null ? wprof.dance : FK.danceOf(win.racer);
    results.innerHTML = '<div id="resTop">' + (o.img ? '<img alt="" src="' + o.img + '">' : '') + '<h2>' + o.title + '</h2></div><div id="resWrap"><div id="resWin"><div class="who"><img alt="" src="' + FK.reactSrc(win.racer, 'happy') + '"><span><small>' + (G && G.mode === 'tt' ? 'Victory dance: ' : 'Winner! Dance: ') + FK.DANCES[wdance] + '</small>' + win.name + '</span></div></div><div id="resList"></div></div>';
    var list = results.querySelector('#resList'), ord = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
    rows.forEach(function(r, i){
      var extra = '';
      if(G && G.battle) extra = G.battle === 'coins' ? r.coins + ' stars' : r.out ? 'out' : r.balloons + ' balloons';
      else if(G && G.mode === 'tt') extra = 'best lap ' + (r.best ? FK.fmtTime(r.best) : '-');
      else if(G) extra = r.time != null ? FK.fmtTime(r.time) : r.out ? 'knocked out' : '';
      el('div', 'res' + (r.human >= 0 ? ' me' : ''), '<span class="pl">' + ord[i] + '</span><img alt="" src="' + FK.reactSrc(r.racer, i === 0 || (i < 3 && rows.length > 4) ? 'happy' : (i === rows.length - 1 && rows.length > 1) || i > 2 ? 'lose' : '') + '">' + '<span>' + r.name + (r.human >= 0 && S.n > 1 ? ' <b style="color:' + FK.PCOL[r.human] + ';background:#14161e;border-radius:.5em;padding:0 .35em;font-size:.85em">P' + (r.human + 1) + '</b>' : '') + '</span><span>' + extra + '</span><span class="pt">' + (r.total != null ? (r.add != null ? '+' + r.add + ' = ' : '') + r.total + ' pts' : '') + '</span>', list);
    });
    var bar = el('div', 'row', null, results);
    if(o.next) btn(o.nextLabel, 'btn go', o.next, bar);
    if(o.again) btn(o.final ? 'Race the cup again' : 'Again', 'btn' + (o.next ? ' alt' : ' go'), o.again, bar);
    if(!o.next && !o.final && S.mode !== 'gp') btn(S.mode === 'battle' ? 'Other arena' : 'Other track', 'btn alt', function(){ A.stop(); openPick(S.mode === 'battle' ? 'arena' : 'track'); }, bar);
    btn('Menu', 'btn alt', toMenu, bar).setAttribute('data-back', '');
    A.show('results');
    A.preview.set(wprof, wdance); A.preview.show(true, [0.01, 0.14, 0.36, 0.6]);
  }

  if(FK.debug) M.showResults = showResults;   // lets a test put up the results screen without racing

  // ---- trophies and records
  var troph = A.addScreen('trophies', 'dim');
  function openTrophies(){
    var cups = FK.load('cups', {}), tok = FK.load('tokens', {}), recs = FK.load('records', {}), nt = Object.keys(tok).length;
    troph.innerHTML = '<h2>Trophies</h2><p class="sub">Hidden tokens found: ' + nt + ' of ' + FK.TRACKS.length + ' &middot; Garage parts unlocked: ' + Math.min(FK.LOCKS.length, unlockedN()) + ' of ' + FK.LOCKS.length + '</p>';
    var g = el('div', 'grid', null, troph); g.style.gridTemplateColumns = 'repeat(3,1fr)';
    FK.CUPS.forEach(function(c){ var b = cups[c.id]; el('div', 'card cup', '<img alt="" src="' + pic(c.img, c.name) + '" style="' + (b && b.place === 1 ? '' : 'filter:brightness(.25)') + '">' + (b && b.place <= 3 ? '<img class="medal" alt="" src="' + pic('medal-' + b.place, '' + b.place) + '">' : '') + (b && b.smash ? '<b class="smtag cuptag">SMASH</b>' : '') + '<span class="t">' + c.name + '</span><small>' + (b ? 'Best finish: place ' + b.place + ' on ' + FK.CLASSES[b.cls].n + (b.smash ? ' <b class="smtag">SMASH</b>' : '') : 'Not raced yet') + '</small>', g); });
    var rt = el('div', 'card', null, g); rt.style.cssText = 'grid-column:1/4;padding:.5em .8em;font-size:calc(var(--u)*2.6);line-height:1.5';
    rt.innerHTML = '<b style="color:#ffd23a">Best race times</b> (Easy / Fast / Turbo)<br>' + FK.TRACKS.concat(FK.smashTracks()).map(function(t){ return t.name + ': ' + [0, 1, 2].map(function(c){ var r = recs[t.id + '-' + c]; return r ? FK.fmtTime(r) : '-'; }).join(' / ') + (tok[t.id] ? ' &#11088;' : ''); }).join(' &nbsp;&middot;&nbsp; ');
    btn('Back', 'btn alt', function(){ A.show('title'); }, el('div', 'row', null, troph)).setAttribute('data-back', '');
    A.show('trophies');
  }

  // ---- help, options, pause
  var WAYTIP = 'the arrow on the item shows where it will go. Hold Down (S, the down arrow, or the stick pulled back) as you use a Comet Ball, Space Squid or Goo Goggles to send it behind you. Press Q or the full stop key (or hold the stick up) to lob a Slime Puddle ahead. Touch: slide ITEM up or down.';
  var LOOKTIP = 'hold R or C (arrow-key player: L or comma), Back on a controller, or LOOK BACK on a touch screen. An item used while you look back goes behind you.';
  var PAUSETIP = FK.touch ? 'Look back: hold LOOK BACK. Items: slide the ITEM button up to throw ahead, or down to throw behind.' : 'Look back: hold R / C, or L / comma, or Back on a controller. Items: hold Down to throw behind, Q or full stop to lob a puddle ahead.';
  var help = A.addScreen('help', 'dim');
  help.innerHTML = '<h2>How to play</h2><div id="help"><b>Drive:</b> on a phone the kart drives by itself. Slide the left pad to steer. On a keyboard use the arrow keys or WASD. A controller works too.<br><b>Drift:</b> hold DRIFT in a corner and steer. Sparks turn blue, then orange, then pink. Let go for a boost!<br><b>Items:</b> drive through a star box, then tap the item (keys: E or Enter, controller: X or LB). Each racer also has a special move. A Warp Gate jumps you ahead two places, and a Mini Black Hole drags the leader backwards!<br><b>Throw ahead or behind:</b> ' + WAYTIP + '<br><b>Look back:</b> ' + LOOKTIP + '<br><b>Rocket start:</b> press the gas just as the countdown shows 1.<br><b>More players:</b> pick 2 to 4 players. Controllers first, then the keyboard: WASD + Left Shift + E, and arrows + Right Shift + Enter.<br><b>Look for:</b> one hidden gold token on every track. Tokens and cups unlock new kart parts.<br><b>Pause:</b> the II button, Esc, or Start.<span id="helpSmash"></span></div>';
  btn('Got it', 'btn go', function(){ A.show('title'); }, el('div', 'row', null, help)).setAttribute('data-back', '');
  var options = A.addScreen('options', 'dim'), pause = A.addScreen('pause', 'dim');
  function soundRows(parent){
    var r = el('div', 'row', null, parent);
    el('span', 'lbl', 'Sound', r); seg(r, ['On', 'Off'], FK.muted ? 1 : 0, function(i){ FK.setMute(!!i); syncSound(); });
    el('span', 'lbl', '&nbsp; Music', r); seg(r, ['On', 'Off'], FK.musicOn ? 0 : 1, function(i){ FK.setMusic(!i); });
    var r2 = el('div', 'row', null, parent);
    el('span', 'lbl', 'Gas pedal', r2); seg(r2, ['Automatic', 'I press it'], A.opts.autogas ? 0 : 1, function(i){ A.opts.autogas = !i; FK.save('opts', A.opts); document.getElementById('tGas').style.display = A.opts.autogas ? 'none' : 'block'; });
    if(FK.touch){ el('span', 'lbl', '&nbsp; Tilt to steer', r2); seg(r2, ['Off', 'On'], A.opts.tilt ? 1 : 0, function(i){ if(i) A.askTilt(function(ok){ A.opts.tilt = ok; FK.save('opts', A.opts); if(!ok) FK.toast('This device did not allow tilt steering.'); }); else { A.opts.tilt = false; FK.save('opts', A.opts); } }); }
  }
  function openOptions(from){
    options.innerHTML = '<h2>Options</h2>'; var body = el('div', '', null, options); body.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em';
    soundRows(body);
    var r = el('div', 'row', null, body);
    if(document.documentElement.requestFullscreen) btn('Full screen', 'btn alt sm', function(){ if(document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function(){}); }, r);
    btn('Erase all saved progress', 'btn alt sm', function(ev, b){ if(b.textContent !== 'Tap again to erase'){ b.textContent = 'Tap again to erase'; return; } try{ Object.keys(localStorage).forEach(function(k){ if(k.indexOf('mfg-felix-') === 0) localStorage.removeItem(k); }); }catch(e){} location.reload(); }, r);
    var r3 = el('div', 'row', null, body), on = FK.smashOn();
    btn(on ? 'Secret code: <b class="smtag">SMASH MODE ON</b>' : 'Secret code', 'btn alt sm', function(){ openCode(); }, r3);
    btn('Back', 'btn go', function(){ A.show('title'); }, el('div', 'row', null, options)).setAttribute('data-back', '');
    A.show('options');
  }
  // ---- Smash Mode: the secret code screen (letters to tap, or type on a keyboard) and the "unlocked" banner
  var codeScr = A.addScreen('code', 'dim'), smashScr = A.addScreen('smashb', 'dim'), codeTxt = '', codeSync = null;
  function openCode(){
    codeTxt = '';
    codeScr.innerHTML = '<h2>Secret code</h2><p class="sub">Found a secret code in the Mack Family Galaxy library? Spell it here.</p><div id="codeBox" aria-live="polite"></div><div id="codeKeys"></div><p class="sub" id="codeMsg">&nbsp;</p>';
    var box = codeScr.querySelector('#codeBox'), keysEl = codeScr.querySelector('#codeKeys'), msg = codeScr.querySelector('#codeMsg');
    function check(final){
      if(codeTxt.replace(/[^A-Z]/g, '') === FK.SMASH.code){ unlockSmash(); return; }
      if(final){ msg.textContent = codeTxt ? 'That is not a secret code. Try again!' : 'Tap the letters to spell the code.'; FK.sfx('bump'); }
    }
    codeSync = function(ch){
      if(ch === 'DEL') codeTxt = codeTxt.slice(0, -1); else if(ch === 'CLR') codeTxt = ''; else if(ch && codeTxt.length < 20) codeTxt += ch;
      box.textContent = codeTxt.replace(/ /g, '\u00a0') || '\u00a0'; box.classList.toggle('empty', !codeTxt); if(ch) msg.innerHTML = '&nbsp;';
      if(ch && ch.length === 1) check(false);
    };
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(c){ btn(c, 'key', function(){ codeSync(c); }, keysEl); });
    btn('Space', 'key wide', function(){ codeSync(' '); }, keysEl); btn('Delete', 'key wide', function(){ codeSync('DEL'); }, keysEl);
    var bar = el('div', 'row', null, codeScr);
    btn('Back', 'btn alt sm', function(){ openOptions(); }, bar).setAttribute('data-back', '');
    btn('Clear', 'btn alt sm', function(){ codeSync('CLR'); }, bar);
    btn('OK', 'btn go sm', function(){ check(true); }, bar);
    codeSync(''); A.show('code');
  }
  window.addEventListener('keydown', function(e){   // a real keyboard can type the code too
    if(A.screen !== 'code' || !codeSync || e.ctrlKey || e.metaKey || e.altKey) return;
    if(/^Key[A-Z]$/.test(e.code)){ codeSync(e.code.slice(3)); e.preventDefault(); } else if(e.code === 'Backspace'){ codeSync('DEL'); e.preventDefault(); }
  });
  function unlockSmash(){
    try{ localStorage.setItem(FK.SMASH.key, '1'); }catch(e){} FK.SMASH.session = true;
    FK.sfx('token'); showSmashBanner();
  }
  function showSmashBanner(){
    FK.save('smashSeen', 1);
    smashScr.innerHTML = '<div class="smcard"><p class="kick">SECRET CODE</p><h2>SMASH MODE UNLOCKED!</h2>' + (FK.HAVE['tex/kart-icon-' + FK.SMASH.kart] ? '<img alt="The Smash Truck" src="tex/kart-icon-' + FK.SMASH.kart + '.webp">' : '') +
      '<p class="sub">New in the Garage: the <b>Smash Truck</b>, a purple and green monster truck with <b>unlimited turbo</b> and a <b>SMASH</b> ground pound that bumps the karts near you. Plus Smash Monster wheels, the Smash pattern and the Smash sticker!</p><p class="sub">New track: <b>Smash City</b>, a giant purple and green figure-eight with a broken bridge to jump and Mega Courtnee cheering you on. Find it at the end of the track list in Single Race, Knockout and Time Trial.</p><div class="row"></div></div>';
    var bar = smashScr.querySelector('.row');
    btn('To the Garage', 'btn go', function(){ S.p = 0; gTab = 1; openGarage('title'); }, bar);
    btn('OK', 'btn alt', function(){ A.show('title'); }, bar).setAttribute('data-back', '');
    A.show('smashb');
  }
  var showBase = A.show;
  A.show = function(id, keep){
    if(id !== 'results' && results.snap){ results.snap = false; A.backdrop(null); }
    if(id === 'pause'){
      var G = A.race, cfg = G.cfg; pause.innerHTML = '<h2>Paused</h2>'; var body = el('div', '', null, pause); body.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3em';
      var r = el('div', 'row', null, body);
      btn('Keep racing', 'btn go', function(){ A.pause(false); }, r).setAttribute('data-back', '');
      if(cfg.restart) btn('Start over', 'btn alt', function(){ cfg.restart(); }, r);
      btn(cfg.mode === 'test' ? 'Back to the builder' : 'Quit to menu', 'btn alt', function(){ A.stop(); (cfg.quit || toMenu)(); }, r);
      soundRows(body); el('p', 'sub', PAUSETIP, body); if(G.usedSmash) el('p', 'sub', 'Smash Truck: the item button with an empty slot is turbo. SMASH: H, M, D-pad up, Horn on a phone, or the SMASH button.', body); el('p', 'sub', BACK, body);
    }
    if(id === 'help'){ var hs = help.querySelector('#helpSmash'); if(hs) hs.innerHTML = FK.smashOn() ? '<br><b>Smash Truck:</b> pick it in the Garage. Turbo: use the item button when your item slot is empty, as often as you like. SMASH: press H (arrow-key player: M), D-pad up on a controller, Horn on a phone controller, or the SMASH button on a touch screen. Every kart close by is bumped. Times with the Smash Truck are not kept as records.<br><b>Smash City:</b> the secret track, at the end of the track list in Single Race, Knockout, Time Trial and My Cup. Rubble piles burst when you drive through them, green barrels bounce you, and the big ramps jump the broken road.' : ''; }
    if(id !== 'garage' && id !== 'results') A.preview.show(false);
    showBase(id, keep);
  };
  if(FK.HAVE['tex/icon-wheel']){ var fav = document.createElement('link'); fav.rel = 'icon'; fav.type = 'image/webp'; fav.href = 'tex/icon-wheel.webp'; document.head.appendChild(fav); }   // the page's icon
  A.addScreen('loading', 'dim').innerHTML = '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">' + (FK.HAVE['tex/icon-wheel'] ? '<img class="lwheel" alt="" src="tex/icon-wheel.webp">' : '') + '<h2>Get ready...</h2></div>';

  // ---- go
  A.boot();
  document.addEventListener('pointerdown', function first(){ document.removeEventListener('pointerdown', first); FK.audio(); FK.music('menu'); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden && A.race && !A.paused && A.race.state === 'run') A.pause(true); });
  var t = q.get('race');
  if(FK.debug && t){   // testing shortcut: ?debug&race=<track or arena id>&mode=..&n=2&auto&speed=4
    var def = FK.TRACKS.filter(function(d){ return d.id === t; })[0] || FK.smashTracks().filter(function(d){ return d.id === t; })[0] || FK.ARENAS.filter(function(d){ return d.id === t; })[0] || (/^custom\d$/.test(t) && FK.Builder.list()[+t.slice(6)] ? FK.Builder.def(FK.Builder.list()[+t.slice(6)], +t.slice(6)) : FK.TRACKS[0]);
    S.n = +(q.get('n') || 1); S.mode = q.get('mode') || 'race'; S.cls = +(q.get('cls') || 1); S.def = def; S.battle = q.get('battle') || 'balloon'; S.mirror = q.has('mirror');
    if(S.mode === 'battle') startBattle(def); else if(S.mode === 'gp') startGP(FK.CUPS[0]); else startRace(def);
  } else {
    A.show('title');
    // the first time the game starts with Smash Mode unlocked (by the library or by the code): say so, once
    var realKey = false; try{ realKey = localStorage.getItem(FK.SMASH.key) === '1'; }catch(e){}
    if(realKey && FK.smashOn() && !FK.load('smashSeen', 0)) showSmashBanner();
  }
})();

// ---- phones as controllers (pad/host.js): the wheel layout while racing, a menu pad the rest of the time
if(window.MackPad) MackPad.init({
  playing:function(){ var A = FK.App, G = A.race; return !!(G && !A.paused && G.state !== 'done'); },
  wheel:{gas:[7], brake:[6], buttons:[{b:5, label:'Drift', side:'l'}, {b:8, label:'Look back', side:'l'}, {b:2, label:'Item', side:'r'}, {b:12, label:FK.smashOn() ? 'Horn/Smash' : 'Horn', side:'r'}, {b:11, label:'Throw ahead', side:'c'}]},
  pad:{labels:{0:'Gas', 1:'Brake', 2:'Item', 3:'Drift', 5:'Drift', 4:'Item', 8:'Look back', 9:'Pause'}, extra:[{b:12, label:FK.smashOn() ? 'Horn/Smash' : 'Horn'}]}
});
