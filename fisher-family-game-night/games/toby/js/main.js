// Toby Rules the House - the game loop, menus, Toby's List, the scrapbook, the closet and daily wishes.
'use strict';
(function(){
  var g = T.g, V = T.V, I = T.I, S = T.S, W = T.W, $ = T.$, F = 900/1774;
  T.mode = 'title';
  var mini = null, cur = 0, paused = false, last = 0;

  function ov(id, on){ $(id).classList.toggle('on', on); paused = !!document.querySelector('.ov.on'); if(!paused) T.flush(); }
  function playing(on){ document.body.classList.toggle('play', on); }

  // ---------- daily wishes ----------
  var WISHES = [
    {k:'nap', goal:3, text:'Take 3 naps'}, {k:'treat', goal:25, text:'Eat 25 treats'}, {k:'knock', goal:4, text:'Knock 4 things onto the floor'},
    {k:'pet', goal:3, text:'Get pets 3 times'}, {k:'zoom', goal:1, text:'Get the zoomies'}, {k:'stare', goal:2, text:'Give The Stare twice'},
    {k:'room', goal:6, text:'Visit 6 different places'}, {k:'job', goal:1, text:'Do one big job'}, {k:'nap', goal:5, text:'Take 5 naps'}, {k:'treat', goal:40, text:'Eat 40 treats'},
    {k:'uclap', goal:1, text:'Nap on Uncle Courtnee'}, {k:'ucwow', goal:1, text:'Startle Uncle Courtnee'}
  ];
  function wishes(){
    var d = T.today();
    if(!S.wish || S.wish.day !== d){
      var a = WISHES.map(function(w, i){ return {i:i, h:T.hash(d + 'w' + i)}; }).sort(function(x, y){ return x.h - y.h; }), items = [], used = {};
      a.forEach(function(o){ var w = WISHES[o.i]; if(items.length < 3 && !used[w.k]){ used[w.k] = 1; items.push({k:w.k, goal:w.goal, text:w.text, n:0, done:false, seen:{}}); } });
      S.wish = {day:d, items:items}; T.save();
    }
    return S.wish.items;
  }
  T.wish = function(k, n, extra){
    wishes().forEach(function(w){
      if(w.k !== k || w.done) return;
      if(k === 'room'){ if(w.seen[extra]) return; w.seen[extra] = 1; }
      w.n += n;
      if(w.n >= w.goal){ w.done = true; S.treats += 15; T.sfx('yay'); W.toast('Wish granted: ' + w.text + '!  +15 treats', 3.5); }
      T.save();
    });
  };

  // ---------- starting and finishing the big jobs ----------
  function markOf(n){ return W.marks.filter(function(m){ return m.n === n; })[0]; }
  function home(n){ var m = markOf(n); if(m){ var t = W.t; t.strip = m.strip; t.x = m.x + 46; t.y = m.y; t.on = 'floor'; t.state = 'idle'; t.vx = t.vy = 0; T.camX = T.clamp(t.x - V.VW/2, 0, 1e9); } }
  T.offer = function(n){
    var a = T.ACTS[n]; cur = n;
    $('iTitle').textContent = n + '. ' + a.name; $('iText').textContent = a.how; ov('intro', true);
  };
  function startAct(n){
    var a = T.ACTS[n]; cur = n; ov('intro', false); ov('panel', false); ov('menu', false); ov('result', false);
    endQuest();
    if(a.kind === 'mini') runMini(a.id, function(stars, text){ finish(n, stars, text); });
    else { T.mode = 'world'; document.body.classList.remove('mini'); W.quest = T.QUESTS[a.id](); W.quest.n = n; T.setLabels(); }
    T.flush();
  }
  function endQuest(){ if(W.quest){ if(W.quest.end) W.quest.end(); W.quest = null; } W.t.zoomT = 0; W.t.carry = W.t.carry; }
  function runMini(id, cb){
    var def = T.MINIS[id];
    mini = {id:id, def:def, t:0, noteT:0, note:'', cb:cb, over:false};
    mini.win = function(stars, text){ if(mini.over) return; mini.over = true; var m = mini; setTimeout(function(){ if(mini === m){ mini = null; T.mode = 'world'; document.body.classList.remove('mini'); T.setLabels(); T.musicHold = false; } m.cb(stars, text); }, 0); };
    T.mode = 'mini'; document.body.classList.add('mini'); T.setLabels.apply(null, def.labels || ['JUMP', 'PAW']);
    def.init(mini); T.flush();
  }
  T.subMini = function(id, cb){ if(T.mode !== 'world' || !W.quest) return; runMini(id, function(stars){ cb(stars); T.flush(); }); };
  W.questDone = function(stars, text){ var n = W.quest ? W.quest.n : cur; endQuest(); finish(n, stars, text); };
  function finish(n, stars, text){
    var a = T.ACTS[n], first = !S.done[n], gain = stars*10 + (first ? 10 : 0);
    S.done[n] = Math.max(S.done[n] || 0, stars); S.treats += gain; if(n === 15) S.ended = true; T.save(); T.wish('job', 1);
    home(n); T.mode = 'world';
    $('rTitle').textContent = a.name + ': done!';
    $('rStars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
    var more = ''; if(first){ var c = T.count(S.done); more = c === 14 ? ' Every job is done... and something special is waiting in the living room.' : c < 14 ? ' A new picture is in the scrapbook.' : ''; }
    $('rText').textContent = (text || 'Nicely done, Toby.') + ' +' + gain + ' treats.' + more;
    T.sfx('win'); ov('result', true);
  }
  $('iGo').onclick = function(){ T.wake(); startAct(cur); };
  $('iNo').onclick = function(){ ov('intro', false); };
  $('rOk').onclick = function(){ ov('result', false); if(cur === 15) W.toast('Free roaming forever. Check Toby\'s List for daily wishes.', 5); };
  $('rAgain').onclick = function(){ startAct(cur); };

  // ---------- menus ----------
  T.onEsc = function(){
    if(T.mode === 'title') return;
    if($('panel').classList.contains('on')){ ov('panel', false); return; }
    if($('intro').classList.contains('on') || $('result').classList.contains('on')) return;
    var on = !$('menu').classList.contains('on'); $('mQuit').style.display = (mini || W.quest) ? 'block' : 'none'; sndLabel(); ov('menu', on);
  };
  $('bMenu').onclick = T.onEsc;
  $('bMute').onclick = function(){ T.wake(); T.setMute(!S.mute); };
  function sndLabel(){ $('mSound').textContent = 'Sound: ' + (S.mute ? 'off' : 'on'); }
  $('mSound').onclick = function(){ T.wake(); T.setMute(!S.mute); sndLabel(); };
  $('mResume').onclick = function(){ ov('menu', false); };
  $('mQuit').onclick = function(){ if(mini){ mini.over = true; mini = null; T.musicHold = false; } endQuest(); T.mode = 'world'; document.body.classList.remove('mini'); T.setLabels(); home(cur); ov('menu', false); };
  $('pClose').onclick = function(){ ov('panel', false); };
  function panel(html){ $('panelBody').innerHTML = html; ov('menu', false); ov('panel', true); $('panel').scrollTop = 0; }

  var HOW = '<h2>How to be Toby</h2>' +
    '<p><b>Walk</b> with the stick, the arrow keys or A / D. <b>Jump</b> with JUMP or SPACE. Toby is old and wise: he does not jump high, he finds the clever way up. Hop from chair to table to counter.</p>' +
    '<p><b>Climb</b>: hold UP at the cat tree, the curtains, a tree trunk, a bunk-bed ladder or the laundry pile. Hold UP at the front-hall stairs to go upstairs. Press DOWN to hop down through a shelf.</p>' +
    '<p><b>PAW</b> (X) does whatever makes sense: nap in a nap spot, get pets, knock a thing off a shelf, pick up a gift, start a big job at a numbered paw sign.</p>' +
    '<p><b>Nap Meter</b>: naps fill it. When it is full, press ZOOM (Z) for <b>the Zoomies</b>: super speed and super jumps, for the highest shelves.</p>' +
    '<p><b>The Stare</b> (hold STARE or C): stare at a family member and they sit down so you can nap on their lap. Stare again for treats.</p>' +
    '<p><b>Uncle Courtnee</b> knocks on the front door now and then and wanders the living room and kitchen. Stare at him for a treat (then he sits on the big red couch), nap on his lap, bring him the jingle ball from the kitchen, or startle him: knock something off a shelf near him or zoom past his feet.</p>' +
    '<p><b>Controller</b>: stick or d-pad walks, A jumps, X is the paw, hold Y to stare, RB zooms, Start opens the menu. In menus the d-pad moves the gold ring, A presses and B goes back.</p>' +
    '<p>Find 20 nap spots, 60 hidden toys and 5 gifts to deliver. Do all 15 big jobs. Toby can never lose: if something goes wrong he flops, sighs and tries again.</p>';
  $('mHow').onclick = $('tHow').onclick = function(){ panel(HOW); };

  function listPanel(){
    var h = '<h2>Toby\'s List</h2><p><b>Today\'s little wishes</b></p>';
    wishes().forEach(function(w){ h += '<div class="wish' + (w.done ? ' done' : '') + '">' + (w.done ? '✓ ' : '○ ') + w.text + ' <small>(' + Math.min(w.n, w.goal) + '/' + w.goal + ')</small></div>'; });
    h += '<p style="margin-top:10px"><b>The 15 big jobs</b> <small>(tap one to go do it)</small></p><div class="list">';
    for(var n = 1; n <= 15; n++){ var a = T.ACTS[n], ok = T.unlocked(n), d = S.done[n];
      h += '<button class="act' + (d ? ' done' : '') + (ok ? '' : ' lock') + '" data-n="' + n + '"><span class="n">' + (d ? '✓' : ok ? n : '🔒') + '</span><span><b>' + a.name + '</b><small>' + (d ? '★★★'.slice(0, d) + '☆☆☆'.slice(0, 3 - d) : ok ? 'Ready!' : n === 15 ? 'Finish all the others first' : 'Finish another job to open') + '</small></span></button>'; }
    h += '</div>';
    panel(h);
    Array.prototype.forEach.call($('panelBody').querySelectorAll('.act'), function(b){ b.onclick = function(){ var n = +b.getAttribute('data-n'); if(T.unlocked(n)){ ov('panel', false); T.offer(n); } }; });
  }
  $('mList').onclick = listPanel;

  $('mBook').onclick = function(){
    var h = '<h2>Toby\'s Scrapbook</h2><p>Nap spots ' + T.napCount() + '/20 &nbsp; Hidden toys ' + T.count(S.toys) + '/60 &nbsp; Gifts delivered ' + T.giftCount() + '/5 &nbsp; Things knocked over ' + S.knocked + '</p>' +
      '<p>Uncle Courtnee bonus: lap nap ' + (S.naps['lap-courtnee'] ? '✓' : '○') + ' &nbsp; jingle-ball gift ' + (S.gifts.jingle ? '✓' : '○') + '</p><div class="book">';
    for(var n = 1; n <= 15; n++){ var a = T.ACTS[n], d = S.done[n];
      if(d) h += '<div class="snap"><div class="pic" style="background-image:url(sprites/' + a.bg + '.webp)"><img src="sprites/' + a.pose + '.webp" alt=""></div>' + a.name + '<br><span style="color:#e8a200">' + '★★★'.slice(0, d) + '</span></div>';
      else h += '<div class="snap empty"><div class="pic">?</div>' + n + '. not yet</div>'; }
    panel(h + '</div>');
  };

  // ---------- the closet ----------
  var BOWLS = [['Scarlet', null], ['Blue', '#2f6fd0'], ['Green', '#3d9a56'], ['Gold', '#e6b422']], BEDS = [['Cat bed', 'n-bed', 74], ['A box', 'n-box', 78], ['Towel basket', 'n-basket', 70]], FAVS = [['Toy mouse', 't-mouse'], ['Yarn', 't-yarn'], ['Jingle ball', 't-jingle'], ['Catnip', 't-catnip'], ['Feather wand', 't-wand']];
  T.FAVS = FAVS;
  var bowlCv = null;
  function applyHome(){
    var bed = W.naps.filter(function(n){ return n.id === 'bed'; })[0]; if(bed){ bed.prop = BEDS[S.bed][1]; bed.pw = BEDS[S.bed][2]; }
    bowlCv = null; var c = BOWLS[S.bowl][1];
    if(c && T.ok('t-bowl')){ var im = T.IMG['t-bowl']; bowlCv = document.createElement('canvas'); bowlCv.width = im.naturalWidth; bowlCv.height = im.naturalHeight; var x = bowlCv.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.55; x.fillStyle = c; x.fillRect(0, bowlCv.height*0.38, bowlCv.width, bowlCv.height); }
  }
  T.drawHomeBits = function(){   // Toby's bowl in the kitchen and his favourite toy by his bed
    var t = W.t, K = W.ROOM.kitchen, H = W.ROOM.stairs;
    if(t.strip !== 'down') return;
    var bx = K.ox + 1518*F, by = 818*F;
    if(bowlCv) g.drawImage(bowlCv, bx - 22, by - 31, 44, 31); else T.spr('t-bowl', bx, by, {w:44});
    T.spr(FAVS[S.fav][1], H.ox + 1140*F, H.fl + 3, {h:20});
  };
  function closet(){
    var h = '<h2>Toby\'s Closet</h2><canvas id="prev" width="360" height="260"></canvas><p>You have <b>' + S.treats + '</b> treats. Tap something to wear it or take it off.</p>';
    [['neck', 'Around the neck'], ['head', 'On the head'], ['body', 'On the back']].forEach(function(sl){
      h += '<p><b>' + sl[1] + '</b></p><div class="wear">';
      T.OUTFITS.filter(function(o){ return o.slot === sl[0]; }).forEach(function(o){ var own = S.own[o.id] || o.cost === 0;
        h += '<button class="it' + (S.wear[o.slot] === o.id ? ' on' : '') + (own || S.treats >= o.cost ? '' : ' no') + '" data-o="' + o.id + '"><img src="sprites/o-' + o.id + '.webp" alt="">' + o.name + '<br>' + (own ? (S.wear[o.slot] === o.id ? 'wearing' : 'yours') : o.cost + ' treats') + '</button>'; });
      h += '</div>'; });
    h += '<p><b>Food bowl</b></p><div class="wear">'; BOWLS.forEach(function(b, i){ h += '<button class="it' + (S.bowl === i ? ' on' : '') + '" data-bowl="' + i + '"><span class="sw" style="background:' + (b[1] || '#BA0C2F') + '"></span>' + b[0] + '</button>'; });
    h += '</div><p><b>Toby\'s own bed</b> <small>(in the front hall)</small></p><div class="wear">'; BEDS.forEach(function(b, i){ h += '<button class="it' + (S.bed === i ? ' on' : '') + '" data-bed="' + i + '"><img src="sprites/' + b[1] + '.webp" alt="">' + b[0] + '</button>'; });
    h += '</div><p><b>Favorite toy</b></p><div class="wear">'; FAVS.forEach(function(b, i){ h += '<button class="it' + (S.fav === i ? ' on' : '') + '" data-fav="' + i + '"><img src="sprites/' + b[1] + '.webp" alt="">' + b[0] + '</button>'; });
    h += '</div>';
    var keep = $('panel').scrollTop; panel(h); $('panel').scrollTop = keep; var card = $('panel').querySelector('.card'); card.scrollTop = closet.sc || 0;
    var c = $('prev'), x = c.getContext('2d'); T.useCtx(x); x.save(); x.fillStyle = '#ffe2b0'; x.fillRect(0, 0, 360, 260); x.translate(180, 235); x.scale(2.3, 2.3); T.toby('stand', 0, 0, 1, 1); x.restore(); T.useCtx(null);
    Array.prototype.forEach.call($('panelBody').querySelectorAll('.it'), function(b){ b.onclick = function(){
      closet.sc = card.scrollTop;
      var id = b.getAttribute('data-o');
      if(id){ var o = T.OUTFITS.filter(function(q){ return q.id === id; })[0], own = S.own[id] || o.cost === 0;
        if(!own){ if(S.treats < o.cost){ T.sfx('no'); b.lastChild.textContent = 'need ' + (o.cost - S.treats) + ' more'; return; } S.treats -= o.cost; S.own[id] = 1; T.sfx('yay'); }
        S.wear[o.slot] = S.wear[o.slot] === id ? '' : id; }
      if(b.hasAttribute('data-bowl')) S.bowl = +b.getAttribute('data-bowl');
      if(b.hasAttribute('data-bed')) S.bed = +b.getAttribute('data-bed');
      if(b.hasAttribute('data-fav')) S.fav = +b.getAttribute('data-fav');
      T.sfx('pop'); T.save(); applyHome(); closet(); }; });
  }
  $('mWear').onclick = function(){ closet.sc = 0; closet(); };

  // ---------- title ----------
  $('tPlay').onclick = function(){
    T.wake(); T.music(true); ov('title', false); playing(true); T.mode = 'world'; T.flush();
    if(!S.seen.intro){ S.seen.intro = 1; T.save(); W.toast('Good morning, Toby. This is your house. Walk up to a paw sign and press PAW.', 6); }
  };

  // ---------- the loop ----------
  function frame(now){
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last)/1000 || 0.016); last = now;
    T.pollInput();
    if(!paused && T.mode !== 'title'){
      if(T.mode === 'mini' && mini){ mini.t += dt; if(mini.noteT > 0) mini.noteT -= dt; mini.def.update(mini, dt); }
      else if(T.mode === 'world'){ W.update(dt); var c = W.ctx, pb = $('bPaw'); if(c && pb.textContent !== c.label) T.setLabels('JUMP', c.label); }
    }
    g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, V.W, V.H);
    if(T.mode !== 'title'){
      g.save(); g.beginPath(); g.rect(V.x, V.y, V.w, V.h); g.clip(); g.translate(V.x, V.y); g.scale(V.s, V.s);
      if(T.mode === 'mini' && mini){ var cam = T.camX; T.camX = 0; mini.def.draw(mini); T.camX = cam; }
      else { W.drawExtra = T.drawHomeBits; W.draw(); }
      g.restore();
      if(V.portrait){
        var y = V.h, gr = g.createLinearGradient(0, y, 0, V.H); gr.addColorStop(0, '#5a3a20'); gr.addColorStop(1, '#2a1a10'); g.fillStyle = gr; g.fillRect(0, y, V.W, V.H - y);
        g.fillStyle = '#8a5a30'; g.fillRect(0, y, V.W, 5);
        if(!T.touch) T.wrap('Arrows or A / D walk, SPACE jumps, X is the paw, C stares, Z zooms.', V.W/2, y + 40, 14, V.W - 40, '#ffe9c4', false);
      }
    }
    T.clearInput();
  }

  T.resize();
  T.load(function(){
    W.init(); wishes(); applyHome();
    var start = /[?&]at=(\w+)/.exec(location.search);
    W.place(start ? start[1] : 'living', 760);
    W.t.nap = 60;
    $('title').style.backgroundImage = 'url(sprites/banner.webp)';
    $('bMute').textContent = S.mute ? '🔇' : '🔊';
    $('loading').style.display = 'none';
    last = performance.now(); requestAnimationFrame(frame);
    if(T.debug){ window.addEventListener('keydown', function(e){ if(e.code === 'KeyG') T.showGeo = !T.showGeo; if(e.code === 'KeyN') W.t.nap = 100; });
      T._mini = function(){ return mini; };
      T.dbg = {start:startAct, finish:finish, mini:function(){ return mini; }, play:function(){ $('tPlay').click(); }}; if(/[?&]geo/.test(location.search)) T.showGeo = true; }
  });
})();
