// ELI: RUN FOR THE PLANET - every menu: title, map, story pages, results, training, locker.
'use strict';
(function(){
  var S = EL.S, SCR = EL.SCR, A = EL.A, R = EL.RACES;
  function im(name, cls, alt){ var s = EL.img(name); return s ? '<img src="' + s + '"' + (cls ? ' class="' + cls + '"' : '') + ' alt="' + (alt || '') + '">' : ''; }
  function wallet(){ return '<div class="wallet">' + (im('pick-lace') || '') + '<span>' + S.laces + '</span></div>'; }
  function on(elx, sel, fn){ var l = elx.querySelectorAll(sel); for(var i = 0; i < l.length; i++) (function(b, i){ b.addEventListener('click', function(){ fn(b, i); }); })(l[i], i); }
  var MEDAL = ['', 'medal-bronze', 'medal-silver', 'medal-gold'], MNAME = ['', 'Bronze', 'Silver', 'Gold'];
  function unlocked(id){ return S.won >= EL.UNLOCK[id]; }
  function raceOpen(i, mode){ return mode === 'story' ? i <= S.won : mode === 'quick' ? (i < S.won || i === 0) : i < Math.max(S.won, 5); }
  var ses = {mode:'story', chars:['eli'], victory:false, sel:Math.min(S.won, 19)};   // what is being set up right now
  var ENDLESS = {id:'endless', name:'Endless Run', music:'space'};
  // Smash Mode bits: the little tag, and the Smash Suit picture (a painted sprites/smash-suit.webp replaces the drawn one when it is listed in have.js)
  var SMTAG = '<i class="smash">SMASH</i>';
  function suitPic(){ if(EL.have('smash-suit')) return im('smash-suit', 'suitpic');
    return '<svg class="suitpic" viewBox="0 0 64 64" aria-hidden="true"><path d="M23 7h18l13 11-6 9-5-4v11l3 25H35l-3-19-3 19H18l3-25V23l-5 4-6-9z" fill="#7b2ff7" stroke="#2a0f5a" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M10 18l3-3 6 8-3 4zM54 18l-3-3-6 8 3 4zM18.4 54h11l-.6 5H18zM34.6 54h11l.4 5H35.4zM21 31h22v4H21zM27 7l5 7 5-7z" fill="#3ddc4a"/>' +
      '<path d="M32 16l1.8 3.6 4-.9-1.9 3.6 3 2.8-4 .6-.3 4.1-2.6-3.1-2.6 3.1-.3-4.1-4-.6 3-2.8-1.9-3.6 4 .9z" fill="#9dff6a" stroke="#2a0f5a" stroke-width=".8"/></svg>'; }

  // ---------------- title
  SCR.title = {preview:true, hint:'<i class="gl gA">A</i> Pick', build:function(elx){
    var started = S.won > 0 || S.seenPre[1];
    elx.innerHTML = (EL.have('logo') ? im('logo', 'logo', 'Eli: Run for the Planet') : '<div class="logoT">ELI:<br>RUN FOR THE PLANET</div>') +
      '<div class="menu"><button class="btn go wide" data-a="story" data-f="1">' + (S.won >= 20 ? 'Story Map' : started ? 'Continue Story' : 'Start Story') + '</button>' +
      '<button class="btn" data-a="quick">Quick Race</button><button class="btn" data-a="tt">Time Trial</button><button class="btn" data-a="endless">Endless Run</button><button class="btn" data-a="2p">2 Players</button>' +
      '<button class="btn alt" data-a="train">Training</button><button class="btn alt" data-a="locker">Locker</button><button class="btn alt wide" data-a="how">How to Play</button></div>' +
      '<button class="btn alt sm snd" data-a="snd">Sound: ' + (EL.muted ? 'Off' : 'On') + '</button>' + (window.MackPad ? '<button class="btn alt sm ph" data-a="phone">Phone controller</button>' : '') + '<button class="btn alt sm sc' + (window.MackPad ? '' : ' up') + '" data-a="code">Secret code' + (EL.smash ? ' ' + SMTAG : '') + '</button>' + '<button class="btn alt sm lib" data-a="lib">&#9664; Back to the library</button>' + wallet();
    on(elx, 'button', function(b){ var a = b.getAttribute('data-a'); EL.sfx('click');
      if(a === 'story'){ ses.mode = 'story'; ses.chars = ['eli']; ses.victory = false; ses.sel = Math.min(S.won, 19); EL.show('map'); }
      else if(a === 'quick' || a === 'tt' || a === 'endless' || a === '2p'){ ses.mode = a; ses.chars = []; ses.victory = false; EL.show('who', 0); }
      else if(a === 'train') EL.show('train', 'title'); else if(a === 'locker') EL.show('locker', 'title'); else if(a === 'how') EL.show('how');
      else if(a === 'snd'){ EL.setMute(!EL.muted); b.textContent = 'Sound: ' + (EL.muted ? 'Off' : 'On'); if(!EL.muted) EL.music('menu'); }
      else if(a === 'phone') EL.show('phone');
      else if(a === 'code') EL.show('code');
      else if(a === 'lib'){ location.href = '../../#shelf'; } });
    EL.preview({id:'eli', rect:[0.03, 0.2, 0.42, 0.9], pose:'run'}); EL.music('menu');
  }, back:function(){}};

  // ---------------- story map
  SCR.map = {bg:false, hint:'<i class="gl gA">A</i> Race &nbsp; <i class="gl gB">B</i> Back', build:function(elx){
    var html = '<div id="mapbox"' + (EL.img('map') ? ' style="background-image:url(' + EL.img('map') + ')"' : '') + '>';
    R.forEach(function(r, i){ var m = S.medals[r.id] || 0, open = i <= S.won; html += '<button class="stop' + (open ? '' : ' lock') + (m ? ' m' + m : '') + (i === S.won && S.won < 20 ? ' next' : '') + '" data-i="' + i + '" style="left:' + (r.mx*100) + '%;top:' + (r.my*100) + '%"' + (i === ses.sel ? ' data-f="1"' : '') + '>' + (i + 1) + (m ? im(MEDAL[m]) : '') + (S.vl[r.id] ? '<i class="vl">&#9733;</i>' : '') + '</button>'; });
    html += '<div id="mapinfo"></div></div><div class="bar2"><button class="btn alt sm bk" data-a="back">&#9664; Menu</button><span><button class="btn alt sm" data-a="train">Training</button><button class="btn alt sm" data-a="locker">Locker</button></span></div>' + wallet();
    elx.innerHTML = html;
    var info = elx.querySelector('#mapinfo');
    function tell(i){ var r = R[i], m = S.medals[r.id] || 0, open = i <= S.won; info.innerHTML = '<b>' + (i + 1) + '. ' + r.name + '</b><span>' + EL.PARTS[r.part] + '</span>' + (open ? r.dist + (m ? ' &middot; ' + MNAME[m] + ' medal' : '') + (S.best[r.id] ? ' &middot; Best ' + EL.fmt(S.best[r.id]) : '') : 'Locked: finish race ' + i + ' in the top 3'); }
    var stops = elx.querySelectorAll('.stop');
    for(var i = 0; i < stops.length; i++) (function(b, i){ b.onfocusnav = function(){ tell(i); }; b.addEventListener('pointerenter', function(){ tell(i); });
      b.addEventListener('click', function(){ tell(i); if(i > S.won){ EL.sfx('no'); return; } EL.sfx('click'); ses.sel = i; ses.victory = false; EL.show('pre', R[i]); }); })(stops[i], i);
    tell(ses.sel);
    on(elx, '[data-a]', function(b){ var a = b.getAttribute('data-a'); EL.sfx('click'); if(a === 'back') EL.show('title'); else EL.show(a, 'map'); });
    EL.music('menu');
  }, back:function(){ EL.show('title'); }};

  // ---------------- before a race: picture, coach tip, who you are up against
  SCR.pre = {hint:'<i class="gl gA">A</i> Run &nbsp; <i class="gl gB">B</i> Back', build:function(elx, def){
    ses.def = def; var endless = def.id === 'endless', m = S.medals[def.id] || 0, mode = ses.mode, fails = (S.fails[def.id] || 0);
    var canVL = S.won >= 20 && !endless && (mode === 'story' || mode === 'quick');
    var tip = endless ? 'How far can you go? The course keeps getting faster. Three trips and you are out!' : mode === 'tt' ? 'Just you and the clock. Beat your best time and race your own ghost!' : mode === '2p' ? 'Player 1 on the left, Player 2 on the right. First across the line wins!' : def.tip;
    if(mode === 'story' && fails >= 2) tip += ' (Coach gave the rivals heavy shoes this time.)';
    var pic = endless ? 'banner' : def.pic;
    var html = '<h2>' + (endless ? 'Endless Run' : def.name) + '</h2><div class="card"><div class="pic"' + (EL.img(pic) ? ' style="background-image:url(' + EL.img(pic) + ')"' : '') + '>' +
      (endless ? '' : '<div class="tag">Race ' + def.n + ' &middot; ' + def.dist + '</div>') + (m && mode !== 'tt' ? im(MEDAL[m], 'medal') : '') +
      '<div class="best">' + (endless ? 'Best: ' + (S.endless || 0) + ' m' : mode === 'tt' ? 'Best time: ' + EL.fmt(S.tt[def.id]) : 'Best: ' + EL.fmt(S.best[def.id])) + '</div>' + (EL.suitOn() && mode !== '2p' ? '<div class="smtag">' + SMTAG + ' suit on: bests are not saved</div>' : '') + '</div><div class="info">' +
      '<div class="tip">' + im('coach-talk') + '<div><b>Coach Courtnee</b>' + tip + '</div></div>';
    if(!endless && mode !== 'tt'){ html += '<div class="rivals">'; var seen = {}; def.rivals.forEach(function(id){ if(seen[id]) return; seen[id] = 1; var c = EL.CH[id], boss = def.boss === id; html += '<div' + (boss ? ' class="boss"' : '') + '>' + (im(boss ? c.pic : c.face || '') || '<i></i>') + (c.short || c.name) + '</div>'; }); html += '</div>'; }
    html += '<div class="row" style="margin-top:auto">' + (canVL ? '<button class="btn alt sm" data-a="vl">Victory Lap: ' + (ses.victory ? 'ON' : 'off') + '</button>' : '') + '<button class="btn alt sm bk" data-a="back">Back</button>' + (mode === 'story' || mode === 'quick' ? '<button class="btn alt sm" data-a="train">Training</button>' : '') + '<button class="btn go" data-a="go" data-f="1">RUN!</button></div></div></div>';
    elx.innerHTML = html;
    on(elx, '[data-a]', function(b){ var a = b.getAttribute('data-a'); EL.sfx('click');
      if(a === 'back') SCR.pre.back(); else if(a === 'train') EL.show('train', 'pre'); else if(a === 'vl'){ ses.victory = !ses.victory; EL.show('pre', def); }
      else begin(def); });
  }, back:function(){ if(ses.mode === 'story') EL.show('map'); else if(ses.def && ses.def.id === 'endless') EL.show('who', 0); else EL.show('quick'); }};
  function ease(def){ var f = S.fails[def.id] || 0; return ses.mode === 'story' && f >= 2 ? 1 - Math.min(0.12, 0.03*(f - 1)) : 1; }
  function begin(def){
    var n = def.n, go = function(){ EL.startRace({def:def, mode:ses.mode, chars:ses.chars.slice(), victory:ses.victory, ease:ease(def)}); };
    if(ses.mode === 'story' && EL.STORY.pre[n] && !S.seenPre[n]){ S.seenPre[n] = 1; EL.saveS(); EL.story(EL.STORY.pre[n], go); } else go();
  }

  // ---------------- story pages (every page shows a picture)
  var st = {pages:[], i:0, done:null};
  SCR.story = {bg:false, hint:'<i class="gl gA">A</i> Next &nbsp; <i class="gl gB">B</i> Skip', build:function(elx){
    elx.innerHTML = '<div id="storypic"><div id="storyblur"></div><img id="storyimg" alt=""></div><div id="storybox"><img id="storyface" alt=""><div id="storytext"><b></b><span></span></div><div id="storybtns"><button class="btn go" id="storynext" data-f="1">Next &#9654;</button><button class="btn alt sm bk" id="storyskip">Skip &#9654;&#9654;</button></div></div>';
    elx.querySelector('#storynext').onclick = function(){ EL.sfx('click'); st.i++; page(elx); };
    elx.querySelector('#storyskip').onclick = function(){ EL.sfx('back'); st.i = st.pages.length; page(elx); };
    st.pic = EL.img('banner') ? 'banner' : 'bg-menu'; shape(); page(elx);
  }, back:function(){ st.i = st.pages.length; page(document.querySelector('#s-story')); }};
  function page(elx){
    if(st.i >= st.pages.length){ var d = st.done; st.done = null; if(d) d(); return; }
    var p = st.pages[st.i], pic = p.pic === 'bg' ? 'bg-menu' : p.pic;
    if(pic && EL.img(pic)) st.pic = pic;
    var src0 = EL.img(st.pic), im0 = elx.querySelector('#storyimg');
    if(src0){ if(im0.getAttribute('src') !== src0) im0.src = src0; im0.style.display = ''; } else im0.style.display = 'none';
    elx.querySelector('#storyblur').style.backgroundImage = src0 ? 'url(' + src0 + ')' : 'none';
    var f = elx.querySelector('#storyface'), src = EL.img(p.who); if(src){ f.src = src; f.style.display = ''; } else f.style.display = 'none';
    elx.querySelector('#storytext b').textContent = p.name; elx.querySelector('#storytext span').textContent = p.text;
    EL.sfx(p.who.indexOf('zoom') > 0 ? 'alien' : 'talk');
  }
  // the picture is never cropped: beside the words on a wide short screen, above them otherwise
  function shape(){ var elx = document.querySelector('#s-story'), w = elx.clientWidth, h = elx.clientHeight; if(!w || !h){ var f = elx.parentNode; w = f.clientWidth; h = f.clientHeight; } elx.classList.toggle('stwide', w > h*1.72); elx.classList.toggle('sttall', h > w*1.05); }
  window.addEventListener('resize', function(){ setTimeout(shape, 0); });
  EL.story = function(pages, done){ st.pages = pages; st.i = 0; st.done = done; EL.show('story'); };

  // ---------------- after a race
  EL.onRaceEnd = function(res){
    var def = res.def, mode = res.mode, me = res.humans[0], notes = [], place = me.place, earned = 0, medal = 0, newBest = false, shoe = EL.SHOES[S.shoe] || {}, mult = shoe.k === 'lucky' ? 1.25 : shoe.k === 'gold' ? 1.2 : 1, bonus = 0;
    var wonBefore = S.won, ptsBefore = EL.medalPts(), goldBefore = EL.allGold(), advanced = false;
    var collected = 0; res.humans.forEach(function(h){ collected += h.laces; });
    // the fair rule for the Smash Suit: medals, story progress and laces all count, but a run in the suit never sets a best time, a time trial record or ghost, or an Endless best
    var suit = !!me.smash;
    if(mode === 'story' || mode === 'quick'){
      medal = place <= 3 ? 4 - place : 0; bonus = [60, 40, 25][place - 1] || 10;
      if(medal > (S.medals[def.id] || 0)){ S.medals[def.id] = medal; notes.push('New ' + MNAME[medal] + ' medal!'); }
      if(place <= 3 && !suit && (!S.best[def.id] || me.time < S.best[def.id])){ S.best[def.id] = Math.round(me.time*100)/100; newBest = true; }
      if(mode === 'story'){ if(place <= 3){ if(def.n - 1 === S.won){ S.won++; advanced = true; ses.sel = Math.min(S.won, 19); } S.fails[def.id] = 0; } else S.fails[def.id] = (S.fails[def.id] || 0) + 1; }
      if(A.lastCfg.victory && place === 1 && !S.vl[def.id]){ S.vl[def.id] = 1; notes.push('Victory Lap star!'); }
      earned = Math.round(collected*mult) + bonus; if(A.lastCfg.victory) earned *= 2;
    } else if(mode === 'tt'){
      if(!suit && (!S.tt[def.id] || me.time < S.tt[def.id])){ S.tt[def.id] = Math.round(me.time*100)/100; newBest = true; bonus = 20; if(res.rec && res.rec.length < 12000) EL.save('ghost-' + def.id, {t:me.time, d:res.rec}); }
      earned = Math.round(collected*mult) + bonus;
    } else if(mode === 'endless'){
      var dist = Math.floor(me.dist); bonus = Math.floor(dist/100)*2; if(!suit && dist > (S.endless || 0)){ S.endless = dist; newBest = true; } earned = Math.round(collected*mult) + bonus;
    } else { bonus = 20; earned = collected + bonus; }
    S.laces += earned; S.total = (S.total || 0) + earned;
    EL.FAMILY.forEach(function(id){ if(id !== 'eli' && wonBefore < EL.UNLOCK[id] && S.won >= EL.UNLOCK[id]) notes.push(EL.CH[id].name + ' can now run in Quick Race!'); });
    var pts = EL.medalPts(); EL.TRAILS.forEach(function(t){ if(t.need > ptsBefore && t.need <= pts) notes.push('New trail in the Locker: ' + t.name + '!'); });
    if(!goldBefore && EL.allGold()){ S.shoes[11] = 1; notes.push('ALL GOLD! Secret Gold Wing Shoes unlocked!'); }
    EL.saveS();
    A.paused = true; EL.hideHud();
    EL.show('results', {res:res, place:place, medal:medal, earned:earned, collected:collected, bonus:bonus, notes:notes, newBest:newBest, advanced:advanced, suit:suit && mode !== '2p'});
    EL.music('menu');
  };
  SCR.results = {bg:false, hint:'<i class="gl gA">A</i> Pick', build:function(elx, d){
    var res = d.res, def = res.def, mode = res.mode, me = res.humans[0], good = mode === 'story' || mode === 'quick' ? d.place <= 3 : true, html;
    html = '<h2>' + (mode === 'endless' ? 'Endless Run' : def.name) + '</h2><div class="cols"><div class="big">';
    if(mode === 'endless') html += '<div class="pl">' + Math.floor(me.dist) + ' m</div><div class="ln">Best: <b>' + (S.endless || 0) + ' m</b></div>';
    else if(mode === 'tt') html += im('trophy-1', 'medal') + '<div class="pl">' + EL.fmt(me.time) + '</div><div class="ln">Best: <b>' + EL.fmt(S.tt[def.id]) + '</b></div>';
    else if(mode === '2p'){ var w = res.humans.slice().sort(function(a, b){ return a.place - b.place; })[0]; html += im(EL.CH[w.id].pic || '', 'medal') + '<div class="pl">Player ' + (w.pi + 1) + ' wins!</div><div class="ln">' + EL.CH[w.id].name + ' finished ' + EL.ord(w.place) + '</div>'; }
    else html += (d.medal ? im(MEDAL[d.medal], 'medal') : im('pose-tired', 'medal')) + '<div class="pl">' + EL.ord(d.place) + ' place</div><div class="ln">Time: <b>' + EL.fmt(me.time) + '</b></div>';
    if(d.newBest) html += '<div class="new">New best!</div>';
    html += '<div class="ln">Gold laces: <b>+' + d.earned + '</b> <small>(' + d.collected + ' picked up' + (d.bonus ? ' + ' + d.bonus + ' bonus' : '') + ')</small></div>';
    d.notes.forEach(function(n){ html += '<div class="new">' + n + '</div>'; });
    if(d.suit) html += '<div class="ln smln">' + SMTAG + ' Smash Suit run: ' + (mode === 'endless' ? 'best distances' : 'best times') + ' are not saved.</div>';
    if(mode === 'story' && !good) html += '<div class="ln">Finish in the top 3 to move on. Try the Training room!</div>';
    html += '</div>';
    if(mode !== 'endless' && mode !== 'tt'){ html += '<div class="list">'; res.list.forEach(function(r){ html += '<div class="' + (r.human ? (r.pi ? 'p2' : 'me') : '') + '"><b>' + r.place + '</b>' + (im(r.face || '') || '<i></i>') + '<span>' + r.name + (r.human && res.humans.length > 1 ? ' (P' + (r.pi + 1) + ')' : '') + '</span>' + EL.fmt(r.time) + '</div>'; }); html += '</div>'; }
    else html += '<div class="list" style="align-items:center">' + im(mode === 'tt' ? 'pose-sprint' : 'pose-win', 'medal') + '</div>';
    html += '</div><div class="row">' + '<button class="btn alt" data-a="again">Run Again</button>' + (mode === 'story' || mode === 'quick' ? '<button class="btn alt" data-a="train">Training</button>' : '') + '<button class="btn go" data-a="go" data-f="1">' + (mode === 'story' ? (good ? 'Continue' : 'Back to the Map') : 'Done') + '</button></div>';
    elx.innerHTML = html;
    on(elx, '[data-a]', function(b){ var a = b.getAttribute('data-a'); EL.sfx('click');
      if(a === 'again'){ var cfg = A.lastCfg; EL.endRace(); EL.startRace({def:cfg.def, mode:cfg.mode, chars:cfg.chars, victory:cfg.victory, ease:ease(def)}); return; }
      EL.endRace();
      if(a === 'train'){ EL.show('train', mode === 'story' ? 'map' : 'quick'); return; }
      if(mode === 'story'){ var n = def.n, after = function(){ if(d.advanced && S.won < 20) ses.sel = S.won; EL.show('map'); };
        if(good && EL.STORY.post[n] && !S.seenPost[n]){ S.seenPost[n] = 1; EL.saveS(); EL.story(EL.STORY.post[n], after); } else after(); }
      else if(mode === 'endless') EL.show('pre', ENDLESS); else EL.show('quick'); });
    EL.sfx(good ? 'finish' : 'lose');
  }, back:function(){}};

  // ---------------- pick a race (quick race, time trial, two players)
  SCR.quick = {build:function(elx){
    var mode = ses.mode, names = {quick:'Quick Race', tt:'Time Trial', '2p':'Two Player Race'};
    var html = '<h2>' + names[mode] + '</h2><p class="sub">' + (mode === 'quick' ? 'Run any race you have finished in Story.' : mode === 'tt' ? 'No rivals, no gift boxes. Just you, the clock and your ghost.' : 'Split screen. Two controllers, or share the keyboard (see How to Play).') + '</p><div class="grid g5">';
    R.forEach(function(r, i){ var open = raceOpen(i, mode), m = S.medals[r.id] || 0; html += '<button class="cardb' + (open ? '' : ' lock') + '" data-i="' + i + '"' + (i === ses.sel || (i === 0 && !raceOpen(ses.sel, mode)) ? ' data-f="1"' : '') + '><div class="ph"' + (EL.img(r.pic) ? ' style="background-image:url(' + EL.img(r.pic) + ')"' : '') + '></div>' + (m && mode === 'quick' ? im(MEDAL[m], 'md') : '') + '<span>' + (i + 1) + '. ' + r.name + (mode === 'tt' && S.tt[r.id] ? '<br>' + EL.fmt(S.tt[r.id]) : '') + '</span></button>'; });
    html += '</div><div class="row"><button class="btn alt sm bk" data-a="back">&#9664; Back</button></div>';
    elx.innerHTML = html;
    on(elx, '.cardb', function(b, i){ if(!raceOpen(i, mode)){ EL.sfx('no'); return; } EL.sfx('click'); ses.sel = i; EL.show('pre', R[i]); });
    on(elx, '[data-a]', function(){ EL.sfx('back'); SCR.quick.back(); });
  }, back:function(){ EL.show('who', ses.mode === '2p' ? 1 : 0); }};

  // ---------------- pick a runner
  var PV = [0.02, 0.12, 0.4, 0.92];
  SCR.who = {preview:true, build:function(elx, pi){
    pi = pi || 0; var two = ses.mode === '2p';
    var html = '<div class="side"><h2>' + (two ? 'Player ' + (pi + 1) + ': pick a runner' : 'Pick your runner') + '</h2><p class="sub">' + (two ? 'Everyone can run in a two player race.' : 'Win Story races to unlock the whole family.') + '</p><div class="grid" style="grid-template-columns:repeat(3,1fr)">';
    EL.FAMILY.forEach(function(id, i){ var c = EL.CH[id], open = unlocked(id) || two; html += '<button class="cardb who' + (open ? '' : ' lock') + '" data-id="' + id + '"' + (i === 0 ? ' data-f="1"' : '') + '>' + im(c.pic || '') + '<span>' + c.name + '</span><small>' + (open ? EL.FAMSTAT[id] : 'Win ' + EL.UNLOCK[id] + ' Story races') + '</small></button>'; });
    html += '</div><div class="row"><button class="btn alt sm bk" data-a="back">&#9664; Back</button></div></div>';
    elx.innerHTML = html;
    var cards = elx.querySelectorAll('.cardb');
    for(var i = 0; i < cards.length; i++) (function(b){ var id = b.getAttribute('data-id'), show = function(){ EL.preview({id:id, rect:PV, pose:'run'}); }; b.onfocusnav = show; b.addEventListener('pointerenter', show);
      b.addEventListener('click', function(){ if(!(unlocked(id) || two)){ EL.sfx('no'); return; } EL.sfx('click'); ses.chars[pi] = id; ses.chars.length = pi + 1;
        if(two && pi === 0) EL.show('who', 1); else if(ses.mode === 'endless') EL.show('pre', ENDLESS); else EL.show('quick'); }); })(cards[i]);
    on(elx, '[data-a]', function(){ EL.sfx('back'); SCR.who.back(); });
    SCR.who.pi = pi; EL.preview({id:'eli', rect:PV, pose:'run'});
  }, back:function(){ if(SCR.who.pi) EL.show('who', 0); else EL.show('title'); }};

  // ---------------- training room
  var trainFrom = 'title';
  SCR.train = {preview:true, build:function(elx, from){
    if(from) trainFrom = from;
    var html = '<div class="side"><h2>Training Room</h2><p class="sub">Spend gold laces to make Eli (and the whole family) better.</p>';
    EL.UPG.forEach(function(u, i){ var lv = S.upg[i], cost = EL.UPGCOST[lv], pips = ''; for(var k = 0; k < 5; k++) pips += '<i class="' + (k < lv ? 'on' : '') + '"></i>';
      html += '<div class="upg"><b>' + u.name + '</b><small>' + u.tip + '</small><div class="pips">' + pips + '</div><button class="btn sm' + (lv < 5 && S.laces >= cost ? ' go' : ' alt') + '" data-i="' + i + '"' + (i === (SCR.train.last || 0) ? ' data-f="1"' : '') + '>' + (lv >= 5 ? 'MAX' : cost + ' laces') + '</button></div>'; });
    html += '<div class="row" style="margin-top:.4em"><button class="btn alt sm bk" data-a="back">&#9664; Back</button></div></div>' + wallet();
    elx.innerHTML = html;
    on(elx, '.upg .btn', function(b, i){ var lv = S.upg[i], cost = EL.UPGCOST[lv]; SCR.train.last = i; if(lv >= 5 || S.laces < cost){ EL.sfx('no'); return; } S.laces -= cost; S.upg[i]++; EL.saveS(); EL.sfx('buy'); EL.show('train'); });
    on(elx, '[data-a]', function(){ EL.sfx('back'); SCR.train.back(); });
    EL.preview({id:'eli', rect:PV, pose:'cheer', spin:false});
  }, back:function(){ if(trainFrom === 'pre' && ses.def) EL.show('pre', ses.def); else EL.show(trainFrom === 'pre' ? 'title' : trainFrom); }};

  // ---------------- locker: shoes, colours, headgear, bib, trail
  var lockFrom = 'title', tab = 0;
  function hex(c){ return '#' + ('00000' + c.toString(16)).slice(-6); }
  SCR.locker = {preview:true, build:function(elx, from){
    if(from) lockFrom = from;
    var tabs = ['Shoes', 'Colors', 'Headgear', 'Bib', 'Trail'], keep, html; if(EL.smash) tabs.push('Outfit'); else if(tab > 4) tab = 0;
    keep = SCR.locker.keep; html = '<div class="side"><h2>Eli\'s Locker</h2><div class="tabs">';
    function F(k){ return keep === k ? ' data-f="1"' : ''; }
    tabs.forEach(function(t, i){ html += '<button class="btn sm' + (i === tab ? ' on' : ' alt') + '" data-t="' + i + '"' + (i === tab && !keep ? ' data-f="1"' : '') + '>' + t + (i === 5 ? ' ' + SMTAG : '') + '</button>'; });
    html += '</div>';
    if(tab === 0){ html += '<div class="grid g4">'; EL.SHOES.forEach(function(s, i){ var own = S.shoes[i], sel = S.shoe === i, secret = s.need && !own; html += '<button class="cardb item' + (own ? ' own' : '') + (sel ? ' sel' : '') + '" data-shoe="' + i + '"' + F('s' + i) + '>' + (im(s.pic) || '') + '<span>' + s.name + '</span><small>' + (secret ? 'Win gold on every race' : s.perk) + '</small><em>' + (sel ? 'Wearing' : own ? 'Wear' : secret ? 'Secret' : s.cost + ' laces') + '</em></button>'; }); html += '</div>'; }
    else if(tab === 1){ ['top', 'shorts'].forEach(function(part){ html += '<p class="sub" style="margin-top:.5em">' + (part === 'top' ? 'Singlet' : 'Shorts') + '</p><div class="row">'; EL.COLORS.forEach(function(c, i){ html += '<button class="swatch' + (S[part] === i ? ' sel' : '') + '" data-col="' + part + i + '" style="background:' + hex(c) + '" aria-label="' + EL.COLNAMES[i] + '"' + F(part + i) + '></button>'; }); html += '</div>'; }); }
    else if(tab === 2){ html += '<div class="grid g4">'; EL.GEAR.forEach(function(g, i){ var own = S.gear.indexOf(g.id) >= 0, sel = S.gearOn === g.id; html += '<button class="cardb item' + (own ? ' own' : '') + (sel ? ' sel' : '') + '" data-gear="' + i + '"' + F('g' + i) + '>' + (im(g.pic) || '<div style="height:calc(var(--u)*8.5)"></div>') + '<span>' + g.name + '</span><em>' + (sel ? 'Wearing' : own ? 'Wear' : g.cost + ' laces') + '</em></button>'; }); html += '</div>'; }
    else if(tab === 3){ var bp = EL.img('gear-8'); html += '<p class="sub" style="margin-top:1em">Eli\'s race number (it is on his back!)</p><div class="row"><button class="btn" data-bib="-10">-10</button><button class="btn" data-bib="-1"' + F('b-1') + '>-1</button><div style="position:relative;display:inline-block">' + (bp ? '<img src="' + bp + '" alt="" style="height:calc(var(--u)*22);display:block">' : '') + '<b style="position:' + (bp ? 'absolute;left:0;right:0;top:34%' : 'static') + ';text-align:center;color:#111;font-size:calc(var(--u)*8);background:' + (bp ? 'none' : '#fff') + ';padding:0 .3em">' + S.bib + '</b></div><button class="btn" data-bib="1"' + F('b1') + '>+1</button><button class="btn" data-bib="10">+10</button></div>'; }
    else if(tab === 4){ var pts = EL.medalPts(); html += '<p class="sub">Medal points: ' + pts + ' (bronze 1, silver 2, gold 3)</p><div class="grid g4">'; EL.TRAILS.forEach(function(t, i){ var own = pts >= t.need, sel = S.trail === i, cs = t.c ? (t.c.length < 2 ? t.c.concat(t.c) : t.c).map(hex).join(',') : ''; html += '<button class="cardb item' + (own ? ' own' : '') + (sel ? ' sel' : '') + '" data-trail="' + i + '"' + F('t' + i) + '><div style="height:calc(var(--u)*7);width:80%;border-radius:99px;position:relative;background:' + (cs ? 'linear-gradient(90deg,' + cs + ')' : '#333') + '"></div><span>' + t.name + '</span><em>' + (sel ? 'On' : own ? 'Use' : t.need + ' medal points') + '</em></button>'; }); html += '</div>'; }
    else { var so = EL.suitOn();
      html += '<p class="sub" style="margin-top:.4em">A secret outfit! Everyone in the family can wear it.</p><div class="grid" style="grid-template-columns:1fr 1fr;flex:0 1 auto">' +
        '<button class="cardb item suit own' + (so ? '' : ' sel') + '" data-suit="0"' + F('u0') + '>' + (im('eli-front') || '') + '<span>Team Colors</span><small>The singlet and shorts you picked.</small><em>' + (so ? 'Wear' : 'Wearing') + '</em></button>' +
        '<button class="cardb item suit own' + (so ? ' sel' : '') + '" data-suit="1"' + F('u1') + '>' + SMTAG + suitPic() + '<span>Smash Suit</span><small>Never out of breath. Faster top speed.</small><em>' + (so ? 'Wearing' : 'Wear') + '</em></button></div>' +
        '<p class="smnote">Medals and gold laces still count in the Smash Suit. Best times are only saved without it.</p>'; }
    html += '<div class="row" style="margin-top:auto"><button class="btn alt sm bk" data-a="back">&#9664; Back</button></div></div>' + wallet();
    elx.innerHTML = html; SCR.locker.keep = null;
    function redo(k){ SCR.locker.keep = k; EL.saveS(); EL.show('locker'); }
    on(elx, '[data-t]', function(b, i){ EL.sfx('click'); tab = i; redo(null); });
    on(elx, '[data-shoe]', function(b, i){ var s = EL.SHOES[i]; if(S.shoes[i]){ S.shoe = i; EL.sfx('click'); } else if(s.need){ EL.sfx('no'); return; } else if(S.laces >= s.cost){ S.laces -= s.cost; S.shoes[i] = 1; S.shoe = i; EL.sfx('buy'); } else { EL.sfx('no'); return; } redo('s' + i); });
    on(elx, '[data-col]', function(b){ var k = b.getAttribute('data-col'), part = k.indexOf('top') === 0 ? 'top' : 'shorts', i = +k.slice(part.length); S[part] = i; EL.sfx('click'); redo(k); });
    on(elx, '[data-gear]', function(b, i){ var g = EL.GEAR[i]; if(S.gear.indexOf(g.id) >= 0){ S.gearOn = g.id; EL.sfx('click'); } else if(S.laces >= g.cost){ S.laces -= g.cost; S.gear.push(g.id); S.gearOn = g.id; EL.sfx('buy'); } else { EL.sfx('no'); return; } redo('g' + i); });
    on(elx, '[data-bib]', function(b){ var d = +b.getAttribute('data-bib'); S.bib = ((S.bib + d - 1) % 99 + 99) % 99 + 1; EL.sfx('click'); redo(Math.abs(d) === 1 ? 'b' + d : null); });
    on(elx, '[data-suit]', function(b, i){ S.suit = i ? 1 : 0; EL.sfx(i ? 'grow' : 'click'); redo('u' + i); });
    on(elx, '[data-trail]', function(b, i){ if(EL.medalPts() >= EL.TRAILS[i].need){ S.trail = i; EL.sfx('click'); redo('t' + i); } else EL.sfx('no'); });
    on(elx, '[data-a]', function(){ EL.sfx('back'); SCR.locker.back(); });
    EL.preview({id:'eli', rect:PV, pose:tab >= 4 ? 'run' : 'idle'});
  }, back:function(){ EL.show(lockFrom); }};

  // ---------------- how to play
  SCR.how = {build:function(elx){
    elx.innerHTML = '<h2>How to Play</h2><div class="how">' +
      '<h3>Controls</h3><div><b>Keyboard:</b> <kbd>A</kbd> <kbd>D</kbd> or arrows steer, <kbd>W</kbd> / <kbd>Space</kbd> jump, <kbd>S</kbd> slide, hold <kbd>Shift</kbd> to sprint, <kbd>E</kbd> or <kbd>Enter</kbd> uses a power-up, <kbd>P</kbd> pauses.</div>' +
      '<div><b>Controller:</b> stick or d-pad steers, <i class="gl gA">A</i> jump, <i class="gl gB">B</i> slide, hold <i class="gl gX">X</i> or RT to sprint, <i class="gl gY">Y</i> uses a power-up, Start pauses.</div>' +
      '<div><b>Phone or tablet:</b> drag the left pad to steer. JUMP, SLIDE, hold SPRINT, and USE for power-ups are on the right.</div>' +
      '<div><b>Two players:</b> Player 1 uses <kbd>A</kbd> <kbd>D</kbd> <kbd>W</kbd> <kbd>S</kbd>, left <kbd>Shift</kbd>, <kbd>E</kbd>. Player 2 uses the arrow keys, right <kbd>Shift</kbd>, <kbd>Enter</kbd>. Or plug in two controllers, or use two phones.</div>' +
      '<div><b>Phone as a controller:</b> pick Phone controller on the first screen (or press <kbd>F2</kbd>), then scan the square with a phone. It can be a gamepad, or you can tilt it to steer.</div>' +
      '<h3>Running smart</h3><div><b>The start:</b> tap JUMP in time with the four beats (3, 2, 1, GO) for a perfect launch.</div>' +
      '<div><b>Stamina:</b> sprinting drains the green bar. Run it empty and you are out of breath for a moment. Save some for the end!</div>' +
      '<div><b>Drafting:</b> run right behind someone and the bar turns blue: sprinting costs half as much.</div>' +
      '<div><b>The final kick:</b> near the finish the bar turns gold. Sprint now for extra speed. Train your Kick to make it stronger.</div>' +
      '<div><b>Turns:</b> the inside of a turn is shorter. Take it!</div>' +
      '<div><b>Gold laces</b> buy training and gear. <b>Gift boxes</b> hold power-ups. <b>Water cups</b> refill stamina.</div>' +
      '<div><b>Medals:</b> finish in the top 3 to move on in Story. Gold on every race unlocks secret shoes.</div>' +
      '<div><b>Stuck?</b> Visit the Training room. If a race beats you twice, Coach slows the rivals down a little.</div>' +
      '</div><div class="row"><button class="btn go" data-f="1">Got it!</button></div>';
    on(elx, 'button', function(){ EL.sfx('click'); EL.show('title'); });
    setTimeout(function(){ var hw = elx.querySelector('.how'); if(hw && hw.scrollHeight > hw.clientHeight + 4) hw.classList.add('more'); }, 80);   // it does not all fit: show the "slide to read the rest" strip
  }, back:function(){ EL.show('title'); }};

  // ---------------- phones as controllers: join with a code, and pick buttons or tilt
  SCR.phone = {build:function(elx){
    var tilt = EL.phoneStyle(), n = window.MackPad ? MackPad.count() : 0;
    elx.innerHTML = '<h2>Phone Controller</h2><div class="how phn">' +
      '<div><b>Any phone can be the controller.</b> Pick Connect a phone, then scan the square with the phone (or type the 4 letter code on it). ' + (n ? '<b>' + n + (n === 1 ? ' phone is' : ' phones are') + ' in.</b>' : '') + ' In a two player race, phone 1 is Player 1 and phone 2 is Player 2.</div>' +
      '<div><b>' + (tilt ? 'Tilt style:' : 'Buttons style:') + '</b> ' + (tilt ? 'tilt the phone left and right to steer. Hold it level to run straight. Big JUMP and SLIDE buttons, plus Use (power-up) and Sprint.' : 'the stick or d-pad steers, <i class="gl gA">A</i> jump, <i class="gl gB">B</i> slide, hold <i class="gl gX">X</i> to sprint, <i class="gl gY">Y</i> uses a power-up, Start pauses.') + '</div>' +
      '</div><div class="row"><button class="btn alt sm bk" data-a="back">&#9664; Back</button><button class="btn" data-a="style"' + (SCR.phone.keep ? ' data-f="1"' : '') + '>Style: ' + (tilt ? 'Tilt to steer' : 'Buttons') + '</button><button class="btn go" data-a="join"' + (SCR.phone.keep ? '' : ' data-f="1"') + '>Connect a phone</button></div>';
    SCR.phone.keep = false;
    on(elx, '[data-a]', function(b){ var a = b.getAttribute('data-a');
      if(a === 'back'){ EL.sfx('back'); EL.show('title'); }
      else if(a === 'style'){ EL.sfx('click'); EL.phoneStyle(!tilt); SCR.phone.keep = true; EL.show('phone'); }
      else { EL.sfx('click'); if(window.MackPad) MackPad.open(); } });
  }, back:function(){ EL.show('title'); }};
  if(window.MackPad) MackPad.on('change', function(){ if(A.cur === 'phone' && !A.over && !MackPad.isOpen()) EL.show('phone'); });
  if(window.MackPad) MackPad.on('close', function(){ if(A.cur === 'phone' && !A.over) EL.show('phone'); });

  // ---------------- secret code: an on-screen letter pad (controller, phone, touch) that a keyboard can also type into
  var CODE = 'COURTNEESMASH', code = {txt:''};
  SCR.code = {build:function(elx){
    code.txt = '';
    if(EL.smash){ elx.innerHTML = '<h2>Secret Code</h2><div style="margin:auto;display:flex;flex-direction:column;align-items:center">' + suitPic() + '<p class="sub" style="margin-top:.6em">' + SMTAG + ' Smash Mode is unlocked! The Smash Suit is in the Locker, under Outfit.</p><div class="row"><button class="btn alt sm bk" data-a="back">&#9664; Back</button><button class="btn go" data-a="locker" data-f="1">Open the Locker</button></div></div>';
      on(elx, '[data-a]', function(b){ if(b.getAttribute('data-a') === 'locker'){ EL.sfx('click'); tab = 5; EL.show('locker', 'title'); } else { EL.sfx('back'); EL.show('title'); } }); return; }
    var html = '<h2>Secret Code</h2><p class="sub" id="codemsg">Found a secret code in the library? Spell it here.</p><div id="codeshow"></div><div class="keys">';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(ch, i){ html += '<button class="btn" data-k="' + ch + '"' + (i === 0 ? ' data-f="1"' : '') + '>' + ch + '</button>'; });
    html += '<button class="btn alt w1" data-k=" ">Space</button><button class="btn alt w2 w1 bk" data-k="back">&#9664; Back</button><button class="btn alt w3 w1" data-k="del">Delete</button><button class="btn go w3 w1" data-k="ok" id="codeok">Enter</button></div>';
    elx.innerHTML = html;
    on(elx, '[data-k]', function(b){ codeKey(b.getAttribute('data-k')); });
  }, back:function(){ EL.show('title'); }};
  function codeKey(k){
    var show = document.querySelector('#codeshow'), msg = document.querySelector('#codemsg'); if(!show) return;
    if(k === 'back'){ EL.sfx('back'); EL.show('title'); return; }
    if(k === 'ok'){ codeTry(true); return; }
    show.classList.remove('bad');
    if(k === 'del') code.txt = code.txt.slice(0, -1); else if(code.txt.length < 20 && !(k === ' ' && (!code.txt || code.txt.slice(-1) === ' '))) code.txt += k;
    EL.sfx('click'); show.textContent = code.txt; msg.textContent = 'Found a secret code in the library? Spell it here.';
    codeTry(false);
  }
  function codeTry(pressed){
    if(code.txt.replace(/[^A-Z]/g, '') === CODE){ EL.unlockSmash(); EL.sfx('buy'); EL.show('title'); smashBanner(); return; }
    if(!pressed) return;
    var show = document.querySelector('#codeshow'), msg = document.querySelector('#codemsg'); EL.sfx('no'); code.txt = ''; show.textContent = ''; show.classList.add('bad');
    msg.textContent = 'That is not it. Uncle Courtnee knows the code: look for him in the library!';
  }
  // typing on a real keyboard goes into the code box (arrow keys and Enter still work the letter pad)
  window.addEventListener('keydown', function(e){
    if(A.cur !== 'code' || A.over || EL.smash || e.ctrlKey || e.metaKey || e.altKey) return;
    var c = e.code, k = /^Key[A-Z]$/.test(c) ? c.slice(3) : c === 'Space' ? ' ' : c === 'Backspace' ? 'del' : null; if(!k) return;
    e.preventDefault(); e.stopImmediatePropagation(); if(e.repeat) return; EL.audio();
    codeKey(k); var ok = document.querySelector('#codeok'); if(ok && A.cur === 'code') EL.setFocus(ok, true);
  }, true);

  // ---------------- "SMASH MODE UNLOCKED!": shown once (remembered in this game's own save)
  SCR.smash = {build:function(elx){
    elx.innerHTML = '<div class="box"><h2>SMASH MODE UNLOCKED!</h2>' + suitPic() + '<p class="sub">' + SMTAG + ' A purple and green <b>Smash Suit</b> is waiting in the Locker. Wear it and you never run out of breath, and you run faster too!</p><div class="row"><button class="btn alt" data-a="later">Later</button><button class="btn go" data-a="locker" data-f="1">Open the Locker</button></div></div>';
    on(elx, '[data-a]', function(b){ EL.sfx('click'); EL.over(null); if(b.getAttribute('data-a') === 'locker'){ tab = 5; EL.show('locker', 'title'); } });
    EL.setHint('<i class="gl gA">A</i> Pick &nbsp; <i class="gl gB">B</i> Later');
  }, back:function(){ EL.over(null); }};
  function smashBanner(){ if(EL.smashKey()){ S.smashSeen = 1; EL.saveS(); } EL.over('smash'); EL.sfx('grow'); }

  // ---------------- pause
  SCR.pause = {build:function(elx){
    elx.innerHTML = '<div class="box"><h2>Paused</h2><button class="btn go" data-a="go" data-f="1">Keep Running</button><button class="btn" data-a="again">Start Over</button><button class="btn alt" data-a="snd">Sound: ' + (EL.muted ? 'Off' : 'On') + '</button>' + (window.MackPad ? '<button class="btn alt" data-a="phone">Phone controller</button>' : '') + '<button class="btn alt" data-a="quit">Quit Race</button></div>';
    on(elx, 'button', function(b){ var a = b.getAttribute('data-a'); EL.sfx('click');
      if(a === 'go') EL.pause(false); else if(a === 'snd'){ EL.setMute(!EL.muted); b.textContent = 'Sound: ' + (EL.muted ? 'Off' : 'On'); }
      else if(a === 'phone'){ if(window.MackPad) MackPad.open(); }
      else if(a === 'again'){ var cfg = A.lastCfg; EL.over(null); EL.endRace(); EL.startRace({def:cfg.def, mode:cfg.mode, chars:cfg.chars, victory:cfg.victory, ease:cfg.ease}); }
      else { var mode = A.lastCfg.mode; EL.over(null); EL.endRace(); EL.music('menu'); if(mode === 'story') EL.show('map'); else if(mode === 'endless') EL.show('title'); else EL.show('quick'); } });
    EL.setHint('<i class="gl gA">A</i> Pick &nbsp; <i class="gl gB">B</i> Keep running');
  }, back:function(){ EL.pause(false); }};

  // ---------------- go
  EL.boot();
  var qr = EL.q('race'), qm = EL.q('mode'), qs = EL.q('story');
  if(qr !== null || qm){   // test hook: ?race=7 or ?mode=endless|tt|2p (add &auto to let the game steer)
    var def = qm === 'endless' ? ENDLESS : R[Math.max(0, Math.min(19, (+qr || 1) - 1))];
    ses.mode = qm || 'story'; ses.chars = qm === '2p' ? ['eli', EL.q('p2') || 'felix'] : [EL.q('as') || 'eli']; ses.def = def; ses.sel = def.n ? def.n - 1 : 0;
    EL.startRace({def:def, mode:ses.mode, chars:ses.chars, victory:EL.q('vl') !== null});
  } else if(qs !== null){   // test hook: ?story=pre11 or ?story=post5 shows that story part
    var sm = /^(pre|post)(\d+)$/.exec(qs), sp = sm && EL.STORY[sm[1]][+sm[2]];
    if(sp) EL.story(sp, function(){ EL.show('title'); }); else EL.show('title');
  } else EL.show('title');
  if(EL.smash && !S.smashSeen && A.cur === 'title' && !A.race) smashBanner();
})();
