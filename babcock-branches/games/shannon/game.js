// SHANNON: CRYPTID FRIENDS - find clues, work out who it is, track it down and make friends. Made for Babcock Branches.
(function(){
'use strict';
var W = 960, H = 560, cv = document.getElementById('c'), g = cv.getContext('2d');
var UI = '"Trebuchet MS", system-ui, sans-serif', INK = '#2c2416', CREAM = '#fff6dc', GOLD = '#ffe08a', GREEN = '#5d9a3c';

// ---------- art ----------
// Pictures load by fixed name from sprites/<name>.webp, only when listed in window.SHANNON_ART (index.html). Everything has a code-drawn stand-in.
//   shannon-idle, shannon-walk, shannon-search, shannon-sneak, shannon-kind, shannon-faces: sheets 2x2   shannon-portrait, shannon-win, story-intro, story-end, logo, journal-page: single
//   cryptid-<id>: sheet 2x2 (shy, startled, happy, resting)   bg-<place>, bg-cabin, bg-map, bg-trail: backgrounds
//   tracks 5x2 (cryptid order), tracks-other 2x2 (boot, tyre, bird, raccoon), clues 3x2, snacks 5x2 (cryptid order), tools 3x2, times 2x2, spots 3x2, hello 2x2, fx 2x2, icons 3x2
var img = {};
(window.SHANNON_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; bgCache = {}; titleArt(); }; i.src = 'sprites/' + n + '.webp?v=2'; });
function titleArt(){
  [['logo', 'logo', 'Shannon: Cryptid Friends'], ['shannon-portrait', 'titlePic', 'Shannon'], ['story-intro', 'storyPic', 'Shannon at her cabin'], ['story-end', 'endPic', 'Shannon and her friends'], ['shannon-win', 'winPic', 'Shannon and friends on the porch']].forEach(function(a){
    var e = document.getElementById(a[1]); if(e && img[a[0]] && !e.querySelector('img')){ e.innerHTML = ''; var p = img[a[0]].cloneNode(); p.alt = a[2]; e.appendChild(p); } });
}
// frame i of an even grid sheet, fitted inside a w x h box centred on x,y (bottom-aligned if foot is true)
function sheet(name, i, cols, rows, x, y, w, h, foot, flip){
  var im = img[name]; if(!im) return false;
  var cw = im.width/cols, ch = im.height/rows, k = Math.min(w/cw, h/ch), dw = cw*k, dh = ch*k;
  g.save(); g.translate(x, foot ? y - dh/2 : y); if(flip) g.scale(-1, 1); g.drawImage(im, (i % cols)*cw, Math.floor(i/cols)*ch, cw, ch, -dw/2, -dh/2, dw, dh); g.restore(); return true;
}
function icon(i, x, y, size, a){ if(!img.icons) return false; g.save(); if(a != null) g.globalAlpha = a; sheet('icons', i, 3, 2, x, y, size, size); g.restore(); return true; }   // 0 journal, 1 cabin, 2 map, 3 star, 4 paw, 5 sun
function faceIcon(i, x, y, size){ return sheet('shannon-faces', i, 2, 2, x, y, size, size); }   // 0 smile, 1 curious, 2 surprised, 3 delighted
function fx(i, x, y, size, a){ if(!img.fx) return false; g.save(); if(a != null) g.globalAlpha = a; sheet('fx', i, 2, 2, x, y, size, size); g.restore(); return true; }   // 0 heart, 1 sparkle, 2 !, 3 zzz
// the open field journal, placed so its two blank pages cover the given box
function book(px, py, pw, ph){
  var im = img['journal-page']; if(!im) return false;
  var w = pw/BOOK.w, h = ph/BOOK.h; g.drawImage(im, px - BOOK.x*w, py - BOOK.y*h, w, h); return true;
}
var BOOK = {x:.075, y:.03, w:.85, h:.74};   // where the pages sit inside the picture
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, align, bold){ g.font = (bold === false ? '' : 'bold ') + size + 'px ' + UI; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(s, x, y); }
function wrap(s, x, y, maxw, lh, size, col, align, bold){
  g.font = (bold === false ? '' : 'bold ') + size + 'px ' + UI; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff';
  var n = 0, line = ''; String(s).split(' ').forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ g.fillText(line, x, y + n*lh); n++; line = w; } else line = t; });
  g.fillText(line, x, y + n*lh); return n + 1;
}
function circ(x, y, r, col){ g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function ell(x, y, rx, ry, col, rot){ g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); }
function rnd(seed){ seed = seed % 2147483647; if(seed <= 0) seed += 2147483646; return function(){ seed = seed*16807 % 2147483647; return (seed - 1)/2147483646; }; }

// ---------- sound ----------
var AC = null;
function beep(f, d, type, vol, slide){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), a = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = f; if(slide) o.frequency.exponentialRampToValueAtTime(slide, AC.currentTime + d);
    a.gain.value = vol || .05; a.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d);
    o.connect(a); a.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  }catch(e){}
}
function chime(){ beep(660, .12, 'sine', .06); setTimeout(function(){ beep(880, .18, 'sine', .06); }, 110); }
function fanfare(){ [523, 659, 784, 1047].forEach(function(f, i){ setTimeout(function(){ beep(f, .22, 'triangle', .07); }, i*130); }); }
function nope(){ beep(220, .18, 'triangle', .05, 150); }

// ---------- the cryptids ----------
var TOOLS = ['hand', 'flashlight', 'magnifier', 'camera', 'recorder', 'goggles'];
var TOOLNAME = {hand:'Hand', flashlight:'Flashlight', magnifier:'Magnifier', camera:'Trail camera', recorder:'Recorder', goggles:'Night goggles'};
var TOOLAT = {hand:0, flashlight:0, magnifier:1, camera:2, recorder:4, goggles:6};   // friends needed before the tool is in the pack
var TOOLTIP = {magnifier:'Use it on patches of tiny marks.', camera:'Strap it to a post to snap a photo.', recorder:'Use it where music notes float up.', goggles:'Put them on to see warm glowing spots.'};
var TIMES = ['dawn', 'day', 'dusk', 'night'];
var HELLO = ['Wave', 'Hum', 'Clap', 'Bow'];
// clue = [tool, kind, title, text]; kinds: track, trace, time, snack, sound
var CR = [
  {id:'bigfoot', name:'Bigfoot', nick:'Biggs', place:'Redwood Forest', bg:'forest', snack:'Blueberries', time:'dusk', skill:'reach up high', need:'jackalope',
   clues:[['hand', 'track', 'Giant footprint', 'A bare footprint as long as your arm, with five round toes.'],
          ['hand', 'trace', 'Tuft of fur', 'Long reddish-brown fur snagged on the bark, way above your head.'],
          ['flashlight', 'snack', 'Berry stash', 'Inside the hollow log: a neat pile of blueberry stems. Somebody loves blueberries.'],
          ['flashlight', 'time', 'Camper\'s note', '"Saw a very tall shape stroll past at DUSK, just as the sun went down."'],
          ['hand', 'sound', 'Bent sapling', 'A young tree bent into an arch. Something tall and strong walks upright here.']],
   bonus:['Something is buried under the big roots.', 'Buried basket', 'Jack digs up a little basket woven from pine needles. Bigfoot is a weaver!'],
   facts:'Tall, fluffy and very polite. Weaves baskets and never steps on flowers.'},
  {id:'jackalope', name:'Jackalope', nick:'Jack', place:'Golden Prairie', bg:'prairie', snack:'Carrots', time:'dawn', skill:'dig', need:'bigfoot',
   clues:[['hand', 'track', 'Hopping tracks', 'Pairs of long hind feet, like a rabbit\'s, in a zig-zag hop.'],
          ['magnifier', 'trace', 'Scraped fence post', 'Tiny antler scratches on a fence post, only knee high.'],
          ['flashlight', 'snack', 'Burrow pantry', 'Down the burrow: nibbled carrot tops, lined up in a row.'],
          ['magnifier', 'time', 'Dew prints', 'Fresh prints pressed into the morning dew. It was here at DAWN.'],
          ['hand', 'sound', 'Rancher\'s note', '"Something small with antlers sings along when I whistle."']],
   bonus:['Something is on top of the windmill.', 'Windmill nest', 'Biggs lifts down a nest of soft fur with one tiny shed antler inside.'],
   facts:'A jackrabbit with antlers. Loves to sing along and can dig faster than a shovel.'},
  {id:'serpent', name:'Lake Monster', nick:'Pearl', place:'Misty Lake', bg:'lake', snack:'Fish', time:'day', skill:'dive underwater', need:'frogman',
   clues:[['hand', 'track', 'Slither trail', 'A wide wavy groove in the sand that goes straight into the water.'],
          ['magnifier', 'trace', 'Shiny scale', 'A blue-green scale as big as a coin, smooth and shimmering.'],
          ['camera', 'time', 'Trail camera photo', 'Click! Three humps and a long neck out on the water in the middle of the DAY.'],
          ['flashlight', 'snack', 'Boathouse bucket', 'In the dark boathouse: a bait bucket licked clean. It loves fish.'],
          ['hand', 'sound', 'Fisher\'s note', '"Gentle as a cow. Long neck. Followed my boat, humming."']],
   bonus:['Something sits far out on the lily pads.', 'Lily pad gift', 'Lou hops out and finds a ring of pretty pebbles. The lake monster makes art!'],
   facts:'Long neck, three humps and a lovely singing voice. Arranges pebbles into patterns.'},
  {id:'mothman', name:'Mothman', nick:'Dusty', place:'Old Bridge', bg:'bridge', snack:'Honey', time:'night', skill:'light up dark places', need:'serpent',
   clues:[['flashlight', 'track', 'Prints on the rail', 'Two-toed claw prints on top of the bridge rail, with wing brush marks beside them.'],
          ['magnifier', 'trace', 'Dusty flecks', 'Soft grey powder like a moth\'s wing, but each fleck is as big as a sequin.'],
          ['camera', 'time', 'Trail camera photo', 'Click! Two round red eyes glowing under the street lamp at NIGHT.'],
          ['hand', 'snack', 'Sticky jar', 'An empty honey jar on the bench, with the lid carefully screwed back on.'],
          ['flashlight', 'sound', 'Driver\'s note', '"Huge wings. Red eyes. It only wanted to look at my headlights."']],
   bonus:['Something shines deep under the bridge.', 'Sunken lantern', 'Pearl dives down and brings up a lost lantern. Mothman collects lights.'],
   facts:'Big soft wings and glowing eyes. Can\'t resist a porch light and collects lanterns.'},
  {id:'frogman', name:'Frogman', nick:'Lou', place:'Mossy Swamp', bg:'swamp', snack:'Gummy worms', time:'dusk', skill:'hop across lily pads', need:'mothman',
   clues:[['recorder', 'sound', 'Recording', 'RIBBIT... ribbit... and then a little cough, like someone clearing their throat.'],
          ['magnifier', 'track', 'Webbed prints', 'Webbed three-toed prints, but it walks on two legs like a person.'],
          ['camera', 'time', 'Trail camera photo', 'Click! A frog as tall as a kid, standing up and waving a stick at DUSK.'],
          ['hand', 'snack', 'Candy wrapper', 'A torn gummy worm bag on a lily pad. Every single worm is gone.'],
          ['flashlight', 'trace', 'Slippery log', 'A hollow log slick with green slime, and a tiny umbrella made from a leaf.']],
   bonus:['Something is hidden in the pitch-dark reeds.', 'Bottle cap pile', 'Dusty\'s glowing eyes show a pile of bottle caps, sorted by colour.'],
   facts:'A frog who walks on two legs and carries a stick like a wand. Very tidy.'},
  {id:'chupacabra', name:'Chupacabra', nick:'Chupie', place:'Desert Ranch', bg:'ranch', snack:'Cheese', time:'night', skill:'sniff things out', need:'pinedevil',
   clues:[['recorder', 'sound', 'Recording', 'A soft "yip-yip-purr", and goats bleating happily. They are not scared at all.'],
          ['magnifier', 'track', 'Clawed paw prints', 'Dog-like paw prints with long claw marks in front of the toes.'],
          ['camera', 'time', 'Trail camera photo', 'Click! A spiky-backed shape with big eyes tiptoeing past the barn at NIGHT.'],
          ['flashlight', 'snack', 'Barn corner', 'In the dark barn corner: cheese rinds. Someone has been sharing the goat cheese.'],
          ['hand', 'trace', 'Bendy quill', 'A soft quill, like a porcupine\'s but bendy, caught on the fence wire.']],
   bonus:['Something is behind the thorny brambles.', 'Hay bed', 'Jersey squeezes through and finds a bed of hay with a goat bell for a pillow.'],
   facts:'Looks spiky, feels soft. Best friends with every goat on the ranch.'},
  {id:'pinedevil', name:'Pine Devil', nick:'Jersey', place:'Pine Barrens', bg:'pines', snack:'Cranberries', time:'dawn', skill:'squeeze through brambles', need:'chupacabra',
   clues:[['goggles', 'trace', 'Warm glow', 'The goggles show a warm patch on a branch where something with wings was just sitting.'],
          ['recorder', 'sound', 'Recording', 'A squeaky whinny, like a pony learning to whistle.'],
          ['magnifier', 'track', 'Hoof prints', 'Small split hoof prints that stop suddenly, as if it flew away.'],
          ['camera', 'time', 'Trail camera photo', 'Click! Little horns, bat wings and a horsey face at DAWN.'],
          ['hand', 'snack', 'Bog basket', 'A spilled basket by the bog with a few cranberries left. The rest were eaten.']],
   bonus:['Something smells interesting, but where?', 'Secret jam', 'Chupie sniffs out a hidden jar of cranberry jam with tiny hoof prints on the lid.'],
   facts:'Pony face, little horns, bat wings. Shy about its whistle but practises every morning.'},
  {id:'thunderbird', name:'Thunderbird', nick:'Rumble', place:'Red Canyon', bg:'canyon', snack:'Corn', time:'day', skill:'fly up high', need:'wampus',
   clues:[['goggles', 'trace', 'Warm glow', 'The goggles show a huge warm nest on the cliff ledge, as big as a car.'],
          ['recorder', 'sound', 'Recording', 'A long rumble like far-away thunder, but the sky is clear.'],
          ['magnifier', 'track', 'Giant bird prints', 'Three-toed bird prints, each one bigger than a dinner plate.'],
          ['camera', 'time', 'Trail camera photo', 'Click! A shadow with wide wings crossing the canyon in the bright DAY.'],
          ['flashlight', 'snack', 'Cave crumbs', 'In the little cave: corn cobs picked perfectly clean.']],
   bonus:['Something is on a ledge up the cliff.', 'Giant feather', 'Whiskers climbs up and finds a feather as long as a canoe paddle.'],
   facts:'A bird as big as a small plane. Its wingbeats sound like thunder, its heart is pure sunshine.'},
  {id:'wampus', name:'Wampus Cat', nick:'Whiskers', place:'Smoky Hills', bg:'hills', snack:'Marshmallows', time:'night', skill:'climb cliffs', need:'yeti',
   clues:[['goggles', 'trace', 'Warm glow', 'The goggles show a warm cat shape curled on a rock. Wait, it has six legs!'],
          ['recorder', 'sound', 'Recording', 'A deep rumbling purr that shakes the leaves.'],
          ['magnifier', 'track', 'Big cat prints', 'Round paw prints the size of your hand, in two rows side by side.'],
          ['camera', 'time', 'Trail camera photo', 'Click! Two green eyes shining by the campfire ring at NIGHT.'],
          ['hand', 'snack', 'Roasting sticks', 'Roasting sticks with sticky white ends. Someone toasts marshmallows here.']],
   bonus:['Something is under the heavy boulder.', 'Giant yarn ball', 'Snowball rolls the boulder aside: a ball of yarn the size of a pumpkin.'],
   facts:'A six-legged mountain cat with a purr like a tractor. Toasts a perfect marshmallow.'},
  {id:'yeti', name:'Yeti', nick:'Snowball', place:'Snowy Mountain', bg:'mountain', snack:'Snow cones', time:'dawn', skill:'push heavy things', need:'thunderbird',
   clues:[['goggles', 'trace', 'Warm glow', 'The goggles show a big warm shape behind the snowdrift. It ducks away.'],
          ['recorder', 'sound', 'Recording', 'A happy hum and the scrunch, scrunch of somebody rolling a snowball.'],
          ['magnifier', 'track', 'Snow prints', 'Wide bare footprints with four toes, pressed deep in the snow.'],
          ['camera', 'time', 'Trail camera photo', 'Click! A fluffy white giant building a snowman at DAWN.'],
          ['flashlight', 'snack', 'Ice cave', 'In the ice cave: paper cones and bottles of berry syrup. It makes snow cones!']],
   bonus:['Something is up on the icy peak.', 'Scarf snowman', 'Rumble flies up and finds a snowman wearing a scarf. The yeti makes friends of its own.'],
   facts:'Fluffy, white and always humming. Builds snowmen so the mountain is never lonely.'}
];
var BYID = {}; CR.forEach(function(c, i){ c.i = i; BYID[c.id] = c; });
var DECOY = ['boot', 'tyre', 'bird', 'raccoon'], DECOYNAME = {boot:'hiking boot prints', tyre:'bicycle tracks', bird:'little bird prints', raccoon:'raccoon prints'};

// ---------- save ----------
var KEY = 'shannon-save', SV = {st:{}, found:{}, helper:null, intro:0, end:0};
try{ var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if(o && o.st){ SV = o; SV.found = SV.found || {}; } }catch(e){}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(SV)); }catch(e){} }
function friends(){ return CR.filter(function(c){ return SV.st[c.id]; }).length; }
function open(i){ return i === 0 || !!SV.st[CR[i - 1].id]; }
function hasTool(t){ return friends() >= TOOLAT[t]; }
function totalStars(){ var n = 0; CR.forEach(function(c){ n += SV.st[c.id] || 0; }); return n; }

// ---------- state ----------
var S = {mode:'map', t:0, msg:'', msgT:0}, running = false, manual = false, hits = [], holding = false;
function say(s, t){ S.msg = s; S.msgT = t || 4; }
function $(id){ return document.getElementById(id); }
function show(id){ ['title', 'story', 'end'].forEach(function(k){ $(k).classList.toggle('on', k === id); }); running = !id; $('back').style.display = id === 'title' ? '' : 'none'; }
function goMap(){ S = {mode:'map', t:0, msg:'', msgT:0}; show(null); }
function goCabin(){ S = {mode:'cabin', t:0, msg:'', msgT:0}; show(null); }
var LOWGROUND = {lake:46, bridge:44, pines:42, canyon:26, hills:14, mountain:10};
function spots(i){   // where the six clue spots sit in the scene (5 clues + the bonus)
  var r = rnd(i*97 + 13), base = [[240, 388], [358, 336], [482, 392], [608, 338], [738, 390], [868, 338]];
  return base.map(function(p){ return [Math.round(p[0] + (r() - .5)*44), Math.min(424, Math.round(p[1] + (r() - .5)*24) + (LOWGROUND[CR[i].bg] || 0))]; });   // keep them on the ground of each painted place
}
function startExp(i){
  var c = CR[i], r = rnd(i*31 + 7 + Math.floor(Math.random()*1000)), saved = SV.found[c.id] || [];
  function pick(pool, good, n){ var a = pool.filter(function(x){ return x !== good; }), out = [good]; while(out.length < n){ out.push(a.splice(Math.floor(r()*a.length), 1)[0]); } for(var k = out.length - 1; k > 0; k--){ var j = Math.floor(r()*(k + 1)), t = out[k]; out[k] = out[j]; out[j] = t; } return out; }
  S = {mode:'search', i:i, c:c, t:0, msg:'', msgT:0, tool:'hand', day:10, card:null, use:0,
    found:[0, 1, 2, 3, 4, 5].map(function(k){ return !!saved[k]; }), sp:spots(i),
    opts:{who:pick(CR.map(function(x){ return x.id; }), c.id, 4), snack:pick(CR.map(function(x){ return x.snack; }), c.snack, 4), when:TIMES.slice()},
    ans:{who:false, snack:false, when:false}, bad:{}, rs:r};
  var nt = TOOLS.filter(function(t){ return TOOLAT[t] === i && i > 0; })[0];
  show(null); say(nt ? 'New tool: ' + TOOLNAME[nt].toLowerCase() + '! ' + TOOLTIP[nt] : 'Pick a tool, then tap the scene to look for clues.', 7);
}
function need(){ return S.found.slice(0, 5).filter(Boolean).length; }
function lose(n){ S.day = Math.max(0, S.day - (n || 1)); }
function collect(k){
  var c = S.c, cl = k < 5 ? c.clues[k] : null;
  S.found[k] = true; chime();
  S.card = k < 5 ? {kind:cl[1], title:cl[2], text:cl[3], tool:cl[0]} : {kind:'bonus', title:c.bonus[1], text:c.bonus[2], tool:'helper'};
}
function tapSpot(k){
  if(S.found[k]){ say('Already in the journal.', 2); return; }
  var c = S.c;
  if(k === 5){
    if(SV.helper === c.need) collect(5);
    else { nope(); say(c.bonus[0] + ' A friend who can ' + BYID[c.need].skill + ' could help' + (SV.st[c.need] ? ': bring ' + BYID[c.need].nick + ' from the cabin.' : '. Come back later.'), 6); }
    return;
  }
  var t = c.clues[k][0];
  if(S.tool === t) collect(k);
  else { nope(); say(t === 'hand' ? 'Put the tool away and use your hand here.' : 'There is something here. Try the ' + TOOLNAME[t].toLowerCase() + '.', 4); }
}
function answer(q, v){
  if(S.ans[q] || S.bad[q + v]) return;
  var good = q === 'who' ? S.c.id : q === 'snack' ? S.c.snack : S.c.time;
  if(v === good){ S.ans[q] = true; chime(); say(q === 'who' ? 'Yes! It must be the ' + S.c.name + '.' : q === 'snack' ? 'Right. Pack the ' + S.c.snack.toLowerCase() + '.' : 'Right. It comes out at ' + S.c.time + '.', 3); }
  else { S.bad[q + v] = 1; lose(); nope(); say('The clues don\'t fit that. Read them again. (A little daylight slips away.)', 4); }
}
function startFork(n){
  var r = S.rs, d = DECOY.slice(), a = [S.c.id, d.splice(Math.floor(r()*d.length), 1)[0], d.splice(Math.floor(r()*d.length), 1)[0]];
  for(var k = 2; k > 0; k--){ var j = Math.floor(r()*(k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; }
  S.mode = 'fork'; S.fork = {n:n, opts:a, good:a.indexOf(S.c.id), dead:{}, walk:0}; if(n === 0) say('Three paths. Which tracks belong to the ' + S.c.name + '?', 5);
}
function pickPath(k){
  var f = S.fork; if(f.walk > 0 || f.dead[k]) return;
  if(k === f.good){ f.walk = .9; chime(); }
  else { f.dead[k] = 1; lose(); nope(); say('Those are ' + DECOYNAME[f.opts[k]] + '. Back to the fork.', 3); }
}
function startSneak(){ S.mode = 'sneak'; S.sn = {d:100, st:'calm', tmr:2.2, spooks:0, step:0, flash:0}; holding = false; say('Hold to tiptoe closer. Let go when it looks back!', 6); }
function startBefriend(){
  var i = S.i; holding = false;
  S.mode = 'befriend'; S.bf = i % 2 === 0 ? {type:'offer', hearts:0, p:0, dir:1, zone:.5, wz:Math.max(.13, .22 - i*.008), sp:.8 + i*.04, flash:0}
    : {type:'hello', round:0, seq:[], show:0, inp:0, phase:'show', lit:-1, flash:0};
  if(S.bf.type === 'hello') newRound();
  say(S.bf.type === 'offer' ? 'Hold out the ' + S.c.snack.toLowerCase() + ' gently: tap when the marker is in the green.' : 'It says hello in its own way. Watch, then copy it.', 6);
}
function newRound(){ var b = S.bf, n = 2 + b.round; b.seq = []; for(var k = 0; k < n; k++) b.seq.push(Math.floor(S.rs()*4)); b.phase = 'show'; b.show = -.6; b.inp = 0; }
function offer(){
  var b = S.bf; if(b.type !== 'offer' || b.hearts >= 5) return;
  if(Math.abs(b.p - b.zone) <= b.wz/2){ b.hearts++; b.flash = .4; chime(); b.zone = .2 + S.rs()*.6; if(b.hearts >= 5) win(); }
  else { b.hearts = Math.max(0, b.hearts - 1); b.flash = -.4; nope(); say('Too sudden! Nice and gentle.', 2); }
}
function hello(k){
  var b = S.bf; if(b.type !== 'hello' || b.phase !== 'input') return;
  b.lit = k; b.litT = .25; beep(400 + k*110, .15, 'sine', .06);
  if(k === b.seq[b.inp]){ b.inp++; if(b.inp >= b.seq.length){ b.round++; if(b.round >= 3) win(); else { b.phase = 'wait'; b.show = 0; chime(); } } }
  else { lose(); nope(); say('Not quite. Watch again.', 2); b.phase = 'show'; b.show = -.8; b.inp = 0; }
}
function win(){
  var c = S.c, all = S.found.every(Boolean), stars = 1 + (all ? 1 : 0) + (S.day >= 6 ? 1 : 0), before = friends(), isNew = !SV.st[c.id];
  SV.st[c.id] = Math.max(SV.st[c.id] || 0, stars); SV.found[c.id] = S.found.map(function(f, k){ return f || !!(SV.found[c.id] || [])[k]; }); save();
  var gained = TOOLS.filter(function(t){ return TOOLAT[t] > before && TOOLAT[t] <= friends(); });
  S.mode = 'result'; S.res = {stars:stars, all:all, day:S.day >= 6, isNew:isNew, tool:gained[0] || null, t:0}; fanfare();
}
function afterResult(to){
  if(friends() === CR.length && !SV.end){ SV.end = 1; save(); titleArt(); show('end'); return; }
  if(to === 'cabin') goCabin(); else goMap();
}

// ---------- update ----------
function update(dt){
  S.t += dt; if(S.msgT > 0) S.msgT -= dt;
  if(S.mode === 'fork'){ var f = S.fork; if(f.walk > 0){ f.walk -= dt; if(f.walk <= 0){ if(f.n >= 2) startSneak(); else startFork(f.n + 1); } } }
  else if(S.mode === 'sneak'){
    var s = S.sn, i = S.i; s.tmr -= dt; if(s.flash > 0) s.flash -= dt;
    if(s.st === 'calm' && s.tmr <= 0){ s.st = 'warn'; s.tmr = Math.max(.45, .75 - i*.025); beep(520, .08, 'sine', .04); }
    else if(s.st === 'warn' && s.tmr <= 0){ s.st = 'look'; s.tmr = 1 + S.rs()*.6; s.lt = 0; }
    else if(s.st === 'look'){ s.lt += dt; if(s.tmr <= 0){ s.st = 'calm'; s.tmr = 1.3 + S.rs()*1.6; } }
    if(holding){
      if(s.st === 'look' && s.lt > .12){
        s.spooks++; lose(); nope(); s.flash = .6; s.d = Math.min(100, s.d + 18); s.st = 'calm'; s.tmr = 1.6; holding = false;
        if(s.spooks >= 3){ s.spooks = 0; s.d = 100; say('It scampered further up the trail. Take a breath and try again.', 4); } else say('Eek! It saw you move. Freeze when it looks back.', 3);
      } else { s.d -= 22*dt; s.step += dt; if(s.d <= 0){ s.d = 0; startBefriend(); } }
    }
  }
  else if(S.mode === 'befriend'){
    var b = S.bf; if(b.flash > 0) b.flash = Math.max(0, b.flash - dt); else if(b.flash < 0) b.flash = Math.min(0, b.flash + dt);
    if(b.type === 'offer'){ b.p += b.dir*b.sp*dt; if(b.p > 1){ b.p = 1; b.dir = -1; } if(b.p < 0){ b.p = 0; b.dir = 1; } }
    else {
      if(b.litT > 0){ b.litT -= dt; if(b.litT <= 0) b.lit = -1; }
      if(b.phase === 'wait'){ b.show += dt; if(b.show > .7) newRound(); }
      else if(b.phase === 'show'){ var k0 = Math.floor(b.show/.7); b.show += dt; var k1 = Math.floor(b.show/.7); if(k1 !== k0 && k1 >= 0 && k1 < b.seq.length) beep(400 + b.seq[k1]*110, .2, 'sine', .06); if(b.show >= b.seq.length*.7){ b.phase = 'input'; b.inp = 0; } }
    }
  }
  else if(S.mode === 'result') S.res.t += dt;
  if(S.use > 0) S.use -= dt;
}

// ---------- backgrounds ----------
var LOC = {
  forest:{sky:['#a9d8f5', '#e4f4d2'], far:'#6d9b6a', ground:'#5b8a48', tree:'redwood'},
  prairie:{sky:['#ffd49a', '#fff2c4'], far:'#d2b56a', ground:'#c9ad55', tree:'tuft', extra:'windmill'},
  lake:{sky:['#c6e4f2', '#f0f8fb'], far:'#7fa2a8', ground:'#d9c99a', tree:'pine', water:1},
  bridge:{sky:['#262c55', '#6a5a8c'], far:'#20264a', ground:'#4b4b5c', tree:'none', extra:'bridge'},
  swamp:{sky:['#b4cf9c', '#e2ecc2'], far:'#5c7a4a', ground:'#4f6a3a', tree:'bare', water:1},
  ranch:{sky:['#ffc88e', '#ffe8bf'], far:'#c98a5a', ground:'#cf9a5f', tree:'cactus', extra:'barn'},
  pines:{sky:['#f5c2cd', '#fff0e0'], far:'#4d6a55', ground:'#8a7850', tree:'pine'},
  canyon:{sky:['#86c9fb', '#e4f4ff'], far:'#c96a44', ground:'#dba062', tree:'cactus', extra:'mesa'},
  hills:{sky:['#22284f', '#55467a'], far:'#2c3a55', ground:'#3d5a45', tree:'pine', extra:'fire'},
  mountain:{sky:['#b4d4fb', '#ffffff'], far:'#9fb6d6', ground:'#f0f5fb', tree:'pine', extra:'peaks'},
  cabin:{sky:['#7a4a2a', '#9a6238'], far:'#6a3f22', ground:'#b5824e', tree:'none', extra:'cabin'}
};
var bgCache = {};
function tree(x, y, kind, s){
  if(kind === 'redwood'){ g.fillStyle = '#7a4326'; g.fillRect(x - 16*s, y - 250*s, 32*s, 250*s); g.fillStyle = '#5d3018'; g.fillRect(x - 5*s, y - 250*s, 5*s, 250*s); circ(x, y - 250*s, 48*s, '#3f7a3c'); circ(x - 30*s, y - 220*s, 34*s, '#4a8a44'); circ(x + 32*s, y - 226*s, 36*s, '#35703a'); }
  else if(kind === 'pine'){ g.fillStyle = '#5a3a22'; g.fillRect(x - 5*s, y - 30*s, 10*s, 30*s); g.fillStyle = '#2f6a45'; for(var k = 0; k < 3; k++){ g.beginPath(); g.moveTo(x, y - (140 - k*8)*s); g.lineTo(x - (22 + k*12)*s, y - (95 - k*35)*s); g.lineTo(x + (22 + k*12)*s, y - (95 - k*35)*s); g.fill(); } }
  else if(kind === 'cactus'){ g.strokeStyle = '#4f8a4a'; g.lineCap = 'round'; g.lineWidth = 16*s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 90*s); g.stroke(); g.lineWidth = 11*s; g.beginPath(); g.moveTo(x, y - 40*s); g.lineTo(x - 24*s, y - 40*s); g.lineTo(x - 24*s, y - 68*s); g.moveTo(x, y - 55*s); g.lineTo(x + 22*s, y - 55*s); g.lineTo(x + 22*s, y - 80*s); g.stroke(); }
  else if(kind === 'bare'){ g.strokeStyle = '#4a3a28'; g.lineCap = 'round'; g.lineWidth = 14*s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6*s, y - 150*s); g.stroke(); g.lineWidth = 7*s; g.beginPath(); g.moveTo(x + 4*s, y - 100*s); g.lineTo(x - 46*s, y - 140*s); g.moveTo(x + 5*s, y - 125*s); g.lineTo(x + 50*s, y - 160*s); g.stroke(); g.strokeStyle = '#7a9a5a'; g.lineWidth = 4*s; [-40, -20, 30, 46].forEach(function(dx, q){ g.beginPath(); g.moveTo(x + dx*s, y - (132 + q*5)*s); g.lineTo(x + dx*s, y - (95 + q*4)*s); g.stroke(); }); }
  else if(kind === 'tuft'){ g.strokeStyle = '#a88a3a'; g.lineWidth = 3; for(var q = -2; q <= 2; q++){ g.beginPath(); g.moveTo(x + q*4, y); g.lineTo(x + q*9, y - 24*s); g.stroke(); } }
}
function makeBg(name){
  var L = LOC[name], c = document.createElement('canvas'), old = g, r = rnd(name.length*131 + name.charCodeAt(0)), k, x;
  c.width = W; c.height = H; g = c.getContext('2d');
  var gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, L.sky[0]); gr.addColorStop(1, L.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if(name === 'cabin'){
    g.strokeStyle = '#5a341a'; g.lineWidth = 3; for(k = 0; k < 8; k++){ g.beginPath(); g.moveTo(0, k*40 + 20); g.lineTo(W, k*40 + 20); g.stroke(); }
    g.fillStyle = L.ground; g.fillRect(0, 320, W, 240); g.fillStyle = '#a06f3c'; for(k = 0; k < 7; k++) g.fillRect(0, 320 + k*40, W, 3);
    g.fillStyle = '#9fd0f0'; rr(90, 70, 190, 130, 10); g.fill(); g.strokeStyle = '#5a341a'; g.lineWidth = 10; g.stroke(); g.beginPath(); g.moveTo(185, 70); g.lineTo(185, 200); g.moveTo(90, 135); g.lineTo(280, 135); g.stroke();
    g.fillStyle = '#6a6a72'; rr(700, 110, 190, 215, 12); g.fill(); g.fillStyle = '#2a1a12'; rr(735, 190, 120, 135, 50); g.fill(); ell(795, 300, 34, 40, '#ff9a3a'); ell(795, 308, 18, 26, '#ffe08a');
    ell(480, 440, 300, 70, '#b54a3a'); ell(480, 440, 250, 54, '#d87a5a');
    for(k = 0; k < 14; k++) circ(300 + k*30, 40 + Math.sin(k)*8, 5, ['#ffe08a', '#ff9a9a', '#9adfff'][k % 3]);
  } else {
    if(L.extra === 'peaks'){ g.fillStyle = '#c9d8ee'; g.beginPath(); g.moveTo(0, 320); g.lineTo(180, 110); g.lineTo(330, 250); g.lineTo(520, 70); g.lineTo(720, 260); g.lineTo(840, 150); g.lineTo(960, 280); g.lineTo(960, 320); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(520, 70); g.lineTo(476, 112); g.lineTo(520, 104); g.lineTo(566, 114); g.fill(); }
    if(L.extra === 'mesa'){ g.fillStyle = L.far; g.fillRect(0, 150, 250, 180); g.fillRect(660, 110, 300, 220); g.fillStyle = '#a8552f'; g.fillRect(0, 150, 250, 14); g.fillRect(660, 110, 300, 14); g.fillStyle = '#5a2a18'; ell(760, 300, 44, 34, '#5a2a18'); g.fillStyle = '#b8603a'; g.fillRect(700, 205, 150, 12); }
    g.fillStyle = L.far; g.beginPath(); g.moveTo(0, 330); for(x = 0; x <= W; x += 40) g.lineTo(x, 270 + Math.sin(x*.011 + name.length)*26 + Math.sin(x*.03)*8); g.lineTo(W, 330); g.fill();
    if(name === 'bridge' || name === 'hills') for(k = 0; k < 40; k++) circ(r()*W, r()*210, r()*1.6 + .5, '#fff');
    g.fillStyle = L.ground; g.fillRect(0, 320, W, 240);
    if(L.water){ g.fillStyle = name === 'swamp' ? '#5f8a6a' : '#6fb0d0'; g.fillRect(0, 320, W, name === 'lake' ? 70 : 46); g.fillStyle = 'rgba(255,255,255,.3)'; for(k = 0; k < 12; k++) g.fillRect(r()*W, 328 + r()*36, 40, 3); }
    if(L.extra === 'bridge'){ g.fillStyle = '#34406a'; g.fillRect(0, 320, W, 60); g.fillStyle = '#2b2b38'; g.fillRect(0, 300, W, 26); g.strokeStyle = '#6a6a80'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 250); g.lineTo(W, 250); for(x = 30; x < W; x += 90){ g.moveTo(x, 250); g.lineTo(x, 300); g.moveTo(x, 300); g.lineTo(x + 90, 250); } g.stroke(); g.fillStyle = '#55556a'; g.fillRect(596, 120, 8, 180); circ(600, 118, 16, '#ffe9a0'); g.fillStyle = 'rgba(255,233,160,.16)'; g.beginPath(); g.moveTo(600, 118); g.lineTo(500, 330); g.lineTo(700, 330); g.fill(); g.fillStyle = '#6a4a2a'; g.fillRect(250, 372, 110, 10); g.fillRect(258, 382, 8, 22); g.fillRect(344, 382, 8, 22); }
    var n = L.tree === 'none' ? 0 : L.tree === 'tuft' ? 16 : 7;
    for(k = 0; k < n; k++){ x = (k + .5)*W/n + (r() - .5)*60; tree(x, 322 + r()*14, L.tree, .7 + r()*.5); }
    if(L.extra === 'windmill'){ g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(520, 322); g.lineTo(548, 150); g.lineTo(572, 150); g.lineTo(600, 322); g.fill(); g.strokeStyle = '#d8d0c0'; g.lineWidth = 8; g.lineCap = 'round'; for(k = 0; k < 4; k++){ g.beginPath(); g.moveTo(560, 150); g.lineTo(560 + Math.cos(k*1.57 + .4)*60, 150 + Math.sin(k*1.57 + .4)*60); g.stroke(); } g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 345); g.lineTo(W, 345); for(x = 30; x < W; x += 70){ g.moveTo(x, 322); g.lineTo(x, 362); } g.stroke(); }
    if(L.extra === 'barn'){ g.fillStyle = '#b5402e'; g.fillRect(90, 200, 200, 130); g.beginPath(); g.moveTo(80, 200); g.lineTo(190, 130); g.lineTo(300, 200); g.fill(); g.fillStyle = '#3a1a12'; g.fillRect(160, 250, 60, 80); g.strokeStyle = '#8a8a8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(300, 330); g.lineTo(W, 330); g.moveTo(300, 345); g.lineTo(W, 345); g.stroke(); }
    if(L.extra === 'fire'){ ell(480, 400, 46, 14, '#5a5a62'); ell(480, 388, 14, 24, '#ff9a3a'); ell(480, 394, 7, 14, '#ffe08a'); ell(760, 360, 60, 44, '#6a6a76'); }
    if(name === 'mountain'){ ell(250, 350, 120, 40, '#ffffff'); ell(780, 330, 70, 50, '#cfe2f5'); ell(780, 338, 40, 34, '#7fa0c8'); }
    if(name === 'forest'){ g.fillStyle = '#6a4326'; rr(560, 380, 190, 50, 24); g.fill(); ell(750, 405, 14, 25, '#3a2414'); }
    if(name === 'swamp' || name === 'lake') for(k = 0; k < 6; k++) ell(120 + k*150 + r()*40, 345 + r()*14, 22, 7, '#4f9a4a');
    g.fillStyle = 'rgba(0,0,0,.06)'; for(k = 0; k < 40; k++) g.fillRect(r()*W, 400 + r()*150, 30, 3);
  }
  g = old; return c;
}
function bg(name){
  var im = img['bg-' + name]; if(im){ g.drawImage(im, 0, 0, W, H); return; }
  if(!bgCache[name]) bgCache[name] = makeBg(name); g.drawImage(bgCache[name], 0, 0);
}
var NIGHTBG = {bridge:1, hills:1};
function tint(time, place){ if(place && NIGHTBG[place] && img['bg-' + place]) return; var c = {dawn:'rgba(255,150,170,.2)', dusk:'rgba(255,110,30,.26)', night:'rgba(8,12,60,.5)'}[time]; if(c){ g.fillStyle = c; g.fillRect(0, 0, W, H); } }

// ---------- characters ----------
// pose -> [sheet, frame, stand-in pose]
var POSE = {idle:['shannon-idle', 0], look:['shannon-idle', 1, 'idle'], think:['shannon-idle', 2, 'idle'], point:['shannon-idle', 3, 'idle'], walk:['shannon-walk', 0], sneak:['shannon-sneak', 0],
  search:['shannon-search', 0], light:['shannon-search', 0, 'search'], peer:['shannon-search', 1, 'search'], cam:['shannon-search', 2, 'search'], hush:['shannon-search', 3, 'idle'],
  kind:['shannon-kind', 0], wave:['shannon-kind', 1, 'kind'], clap:['shannon-kind', 2, 'kind'], bow:['shannon-kind', 3, 'kind']};
var TOOLPOSE = {hand:'look', flashlight:'light', magnifier:'peer', camera:'cam', recorder:'think', goggles:'look'};
function shannon(x, y, s, pose, t, flip){   // feet at x,y, about 150*s tall
  var P = POSE[pose] || POSE.idle, n = P[0], fr = pose === 'walk' || pose === 'sneak' ? Math.floor(t*7) % 4 : P[1];
  if(sheet(n, fr, 2, 2, x, y, 600*s, 150*s, true, flip)) return;
  pose = P[2] || pose;
  g.save(); g.translate(x, y); g.scale((flip ? -1 : 1)*s, s); if(pose === 'sneak'){ g.translate(0, 0); g.scale(1, .86); g.rotate(.12); }
  var sw = pose === 'walk' || pose === 'sneak' ? Math.sin(t*9)*10 : 0;
  g.lineCap = 'round'; g.strokeStyle = '#6a5a3a'; g.lineWidth = 13; g.beginPath(); g.moveTo(-7, -62); g.lineTo(-7 - sw, -8); g.moveTo(7, -62); g.lineTo(7 + sw, -8); g.stroke();
  ell(-7 - sw + 3, -4, 11, 6, '#5a3a22'); ell(7 + sw + 3, -4, 11, 6, '#5a3a22');
  g.fillStyle = '#8a6a3a'; rr(-26, -108, 16, 34, 6); g.fill();                                   // backpack
  g.fillStyle = '#e8dcc0'; rr(-17, -112, 34, 54, 12); g.fill(); g.fillStyle = '#4f8a45'; rr(-17, -112, 13, 54, 8); g.fill(); rr(4, -112, 13, 54, 8); g.fill();   // shirt and vest
  g.strokeStyle = '#e8dcc0'; g.lineWidth = 9; g.beginPath(); g.moveTo(10, -100); if(pose === 'kind' || pose === 'search') g.lineTo(38, -92); else g.lineTo(16 + sw*.5, -72); g.stroke(); circ(pose === 'kind' || pose === 'search' ? 40 : 17 + sw*.5, pose === 'kind' || pose === 'search' ? -92 : -70, 5, '#f2c9a5');
  circ(2, -128, 17, '#f2c9a5'); g.fillStyle = '#d9d9de'; g.beginPath(); g.arc(0, -129, 18, Math.PI*.75, Math.PI*2.02); g.lineTo(-6, -122); g.fill();   // head and silver hair
  circ(9, -129, 2.2, INK); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(8, -123, 5, .2, 1.8); g.stroke();
  ell(1, -142, 28, 6, '#c9a56a'); g.fillStyle = '#c9a56a'; rr(-14, -156, 30, 16, 8); g.fill(); g.fillStyle = '#7a5a2a'; g.fillRect(-14, -146, 30, 4);   // sun hat
  g.restore();
}
// eyes and mouth for a stand-in creature
function face(x, y, r, mood, eye){
  var dx = r*.42, er = r*.2;
  if(mood === 'happy'){ g.strokeStyle = INK; g.lineWidth = Math.max(2, r*.1); g.lineCap = 'round'; g.beginPath(); g.arc(x - dx, y, er, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x + dx, y, er, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x, y + r*.3, r*.3, .15, Math.PI - .15); g.stroke(); circ(x - dx*1.7, y + r*.3, er*.8, 'rgba(255,120,140,.5)'); circ(x + dx*1.7, y + r*.3, er*.8, 'rgba(255,120,140,.5)'); return; }
  var big = mood === 'alert' ? 1.35 : 1;
  circ(x - dx, y, er*1.5*big, '#fff'); circ(x + dx, y, er*1.5*big, '#fff'); circ(x - dx + (mood === 'shy' ? -er*.5 : 0), y, er*.85, eye || INK); circ(x + dx + (mood === 'shy' ? -er*.5 : 0), y, er*.85, eye || INK);
  g.strokeStyle = INK; g.lineWidth = Math.max(2, r*.09); g.beginPath(); if(mood === 'alert') g.arc(x, y + r*.45, r*.12, 0, 7); else { g.moveTo(x - r*.15, y + r*.42); g.lineTo(x + r*.15, y + r*.42); } g.stroke();
  if(mood === 'shy'){ circ(x - dx*1.7, y + r*.3, er*.8, 'rgba(255,120,140,.55)'); circ(x + dx*1.7, y + r*.3, er*.8, 'rgba(255,120,140,.55)'); }
}
var LOOK = {bigfoot:{col:'#8a5230', k:1.25}, jackalope:{col:'#c9a678', k:.6}, serpent:{col:'#3fa69a', k:1.1}, mothman:{col:'#77778a', k:1, eye:'#e23a3a'}, frogman:{col:'#5fae4a', k:.8},
  chupacabra:{col:'#c9a070', k:.7}, pinedevil:{col:'#9a6a4a', k:.75}, thunderbird:{col:'#4a6aa8', k:1.3}, wampus:{col:'#8a8a94', k:.95, eye:'#3fbf5a'}, yeti:{col:'#f4f8ff', k:1.3}};
function critter(id, x, y, s, mood, t, flip){   // feet at x,y; mood: shy, alert, happy, rest
  var L = LOOK[id], k = s*L.k, mi = {shy:0, alert:1, happy:2, rest:3}[mood] || 0;
  if(sheet('cryptid-' + id, mi, 2, 2, x, y, 600*k, 170*k, true, flip)){
    var fs = Math.max(16, 32*Math.min(1, s*1.2));
    if(mood === 'happy' && !fx(0, x + 50*k, y - 168*k + Math.sin(t*4)*4, fs)) heart(x + 46*k, y - 150*k - 6 + Math.sin(t*4)*4, 12, '#ff6a8a');
    if(mood === 'alert') fx(2, x - 52*k, y - 170*k + 4, fs*1.3);
    if(mood === 'rest') fx(3, x + 46*k, y - 112*k + Math.sin(t*2)*3, fs*1.2, .9);
    return;
  }
  var m = mood === 'rest' ? 'happy' : mood, bob = mood === 'happy' ? Math.abs(Math.sin(t*5))*-6 : mood === 'shy' ? Math.sin(t*14)*1.2 : 0, c = L.col;
  g.save(); g.translate(x, y + bob); g.scale((flip ? -1 : 1)*k, k);
  g.lineCap = 'round';
  if(id === 'bigfoot' || id === 'yeti'){
    var dk = id === 'yeti' ? '#cfdcf0' : '#6a3c20', fc = id === 'yeti' ? '#a9c6ea' : '#c99a70';
    if(id === 'yeti'){ ell(0, -62, 43, 61, '#b4c6e4'); ell(0, -122, 33, 31, '#b4c6e4'); }
    ell(-18, -8, 16, 9, dk); ell(18, -8, 16, 9, dk); ell(0, -62, 40, 58, c); g.strokeStyle = c; g.lineWidth = 18; g.beginPath(); g.moveTo(-36, -84); g.lineTo(-48, -36); g.moveTo(36, -84); g.lineTo(m === 'happy' ? 58 : 48, m === 'happy' ? -118 : -36); g.stroke();
    ell(0, -122, 30, 28, c); ell(0, -116, 21, 19, fc); face(0, -120, 20, m);
  } else if(id === 'jackalope'){
    ell(0, -34, 34, 30, c); circ(-30, -28, 10, '#fff'); ell(22, -72, 22, 20, c); ell(12, -108, 6, 22, c, -.15); ell(30, -108, 6, 22, c, .15);
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 4; [[16, -1], [28, 1]].forEach(function(a){ g.beginPath(); g.moveTo(a[0] + 4, -92); g.lineTo(a[0] + 4 + a[1]*10, -126); g.lineTo(a[0] + 4 + a[1]*20, -134); g.moveTo(a[0] + 4 + a[1]*6, -112); g.lineTo(a[0] + 4 + a[1]*16, -112); g.stroke(); });
    ell(-12, -6, 14, 7, c); ell(16, -6, 14, 7, c); face(24, -72, 15, m);
  } else if(id === 'serpent'){
    ell(-60, -14, 24, 16, c); ell(-20, -18, 28, 20, c); g.strokeStyle = c; g.lineWidth = 22; g.beginPath(); g.moveTo(14, -14); g.quadraticCurveTo(30, -90, 40, -120); g.stroke(); ell(46, -128, 24, 18, c); ell(-8, -10, 60, 6, 'rgba(255,255,255,.25)'); face(50, -130, 14, m);
  } else if(id === 'mothman'){
    var fl = mood === 'happy' ? Math.sin(t*10)*.15 : 0; ell(-40, -80, 34, 50, '#9a9aae', -.3 + fl); ell(40, -80, 34, 50, '#9a9aae', .3 - fl); ell(-34, -40, 22, 30, '#8a8a9e', .3); ell(34, -40, 22, 30, '#8a8a9e', -.3);
    ell(0, -56, 22, 46, c); circ(0, -108, 22, c); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -126); g.quadraticCurveTo(-18, -146, -28, -140); g.moveTo(8, -126); g.quadraticCurveTo(18, -146, 28, -140); g.stroke(); ell(-8, -6, 9, 6, c); ell(8, -6, 9, 6, c); face(0, -108, 17, m, L.eye);
  } else if(id === 'frogman'){
    ell(-14, -6, 16, 7, '#4a9a3a'); ell(14, -6, 16, 7, '#4a9a3a'); ell(0, -50, 32, 44, c); ell(0, -44, 22, 30, '#d9eeb0'); ell(0, -96, 34, 24, c); circ(-18, -116, 12, c); circ(18, -116, 12, c);
    g.strokeStyle = '#7a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -60); g.lineTo(48, -110); g.stroke(); circ(48, -112, 4, GOLD); face(0, -106, 22, m);
  } else if(id === 'chupacabra'){
    ell(0, -44, 46, 26, c); g.fillStyle = '#e8cfa8'; for(var q = 0; q < 6; q++){ g.beginPath(); g.moveTo(-36 + q*13, -64); g.lineTo(-30 + q*13, -88); g.lineTo(-24 + q*13, -64); g.fill(); }
    g.strokeStyle = c; g.lineWidth = 11; g.beginPath(); g.moveTo(-30, -30); g.lineTo(-30, -6); g.moveTo(-10, -26); g.lineTo(-10, -6); g.moveTo(18, -26); g.lineTo(18, -6); g.moveTo(34, -30); g.lineTo(34, -6); g.stroke();
    ell(48, -78, 24, 20, c); g.fillStyle = c; g.beginPath(); g.moveTo(34, -90); g.lineTo(30, -122); g.lineTo(46, -96); g.moveTo(56, -96); g.lineTo(68, -122); g.lineTo(66, -88); g.fill(); face(50, -78, 16, m);
  } else if(id === 'pinedevil'){
    ell(-34, -86, 30, 16, '#6a4030', -.5); ell(-20, -70, 24, 12, '#6a4030', -.2); ell(0, -46, 30, 30, c); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(-12, -22); g.lineTo(-12, -6); g.moveTo(12, -22); g.lineTo(12, -6); g.stroke(); g.fillStyle = INK; g.fillRect(-17, -8, 10, 8); g.fillRect(7, -8, 10, 8);
    ell(20, -90, 18, 26, c, .35); ell(30, -76, 12, 10, '#c9a080'); g.strokeStyle = '#e8e0d0'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, -110); g.lineTo(4, -126); g.moveTo(22, -114); g.lineTo(24, -130); g.stroke(); face(18, -96, 12, m);
  } else if(id === 'thunderbird'){
    ell(-8, -60, 44, 50, c); ell(-38, -58, 22, 44, '#3a558a', .25); g.strokeStyle = '#e8b83a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, -14); g.lineTo(-14, -2); g.moveTo(8, -14); g.lineTo(8, -2); g.stroke();
    circ(18, -116, 24, c); g.fillStyle = '#e8b83a'; g.beginPath(); g.moveTo(38, -120); g.lineTo(64, -110); g.lineTo(38, -102); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(4, -136); g.lineTo(0, -160); g.lineTo(14, -142); g.lineTo(18, -164); g.lineTo(26, -138); g.fill(); face(20, -118, 15, m);
  } else if(id === 'wampus'){
    ell(0, -44, 50, 26, c); g.strokeStyle = c; g.lineWidth = 10; [-38, -24, -6, 8, 26, 40].forEach(function(dx){ g.beginPath(); g.moveTo(dx, -28); g.lineTo(dx, -6); g.stroke(); });
    g.lineWidth = 9; g.beginPath(); g.moveTo(-48, -50); g.quadraticCurveTo(-78, -70, -66, -100); g.stroke(); circ(46, -80, 24, c); g.fillStyle = c; g.beginPath(); g.moveTo(28, -96); g.lineTo(30, -118); g.lineTo(44, -100); g.moveTo(50, -100); g.lineTo(64, -118); g.lineTo(64, -94); g.fill(); face(48, -80, 17, m, L.eye);
  }
  g.restore();
  if(mood === 'alert'){ g.save(); txt('!', x + 10, y - 160*k - 14, 38, '#e23a3a'); g.restore(); }
  if(mood === 'happy' && !sheet('fx', 0, 2, 2, x + 46*k, y - 150*k - 6 + Math.sin(t*4)*4, 30, 30)) heart(x + 46*k, y - 150*k - 6 + Math.sin(t*4)*4, 12, '#ff6a8a');
}
function heart(x, y, r, col){ g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r*1.6, y - r*.2, x - r*.7, y - r*1.3, x, y - r*.4); g.bezierCurveTo(x + r*.7, y - r*1.3, x + r*1.6, y - r*.2, x, y + r); g.fill(); }
function star(x, y, r, on){ g.fillStyle = on ? '#ffd23a' : 'rgba(0,0,0,.22)'; g.beginPath(); for(var k = 0; k < 10; k++){ var a = -Math.PI/2 + k*Math.PI/5, q = k % 2 ? r*.45 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.fill(); }

// ---------- small pictures ----------
function track(kind, x, y, s){   // a footprint about 80*s across
  var ti = CR.map(function(c){ return c.id; }).indexOf(kind), di = DECOY.indexOf(kind);
  if(ti >= 0 && sheet('tracks', ti, 5, 2, x, y, 90*s, 90*s)) return;
  if(di >= 0 && img['tracks-other']){ if(kind === 'bird'){ sheet('tracks-other', di, 2, 2, x - 22*s, y + 10*s, 42*s, 42*s); sheet('tracks-other', di, 2, 2, x + 20*s, y - 14*s, 42*s, 42*s); } else sheet('tracks-other', di, 2, 2, x, y, 90*s, 90*s); return; }   // little bird prints stay little
  var c = '#4a3622', q; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
  if(kind === 'bigfoot'){ ell(0, 8, 20, 32, c); for(q = 0; q < 5; q++) circ(-18 + q*9, -30 + Math.abs(q - 1.5)*3, 6 - q*.5, c); }
  else if(kind === 'yeti'){ ell(0, 8, 28, 28, c); for(q = 0; q < 4; q++) circ(-21 + q*14, -28, 8, c); }
  else if(kind === 'jackalope'){ ell(-12, -6, 7, 26, c, .12); ell(12, -6, 7, 26, c, -.12); circ(-6, 30, 5, c); circ(8, 34, 5, c); }
  else if(kind === 'serpent'){ g.lineWidth = 14; g.beginPath(); g.moveTo(-36, 16); g.bezierCurveTo(-18, -34, 0, 40, 16, -6); g.quadraticCurveTo(26, -30, 38, -10); g.stroke(); }
  else if(kind === 'mothman'){ g.lineWidth = 7; [-14, 14].forEach(function(dx){ g.beginPath(); g.moveTo(dx, 16); g.lineTo(dx - 7, -12); g.moveTo(dx, 16); g.lineTo(dx + 7, -12); g.stroke(); }); g.lineWidth = 2; for(q = 0; q < 3; q++){ g.beginPath(); g.arc(-34, 0, 10 + q*6, -1, 1); g.stroke(); g.beginPath(); g.arc(34, 0, 10 + q*6, 2.14, 4.14); g.stroke(); } }
  else if(kind === 'frogman'){ g.beginPath(); g.moveTo(0, 30); g.lineTo(-30, -18); g.lineTo(0, -30); g.lineTo(30, -18); g.fill(); circ(-30, -18, 7, c); circ(0, -30, 7, c); circ(30, -18, 7, c); }
  else if(kind === 'chupacabra'){ ell(0, 12, 16, 14, c); g.lineWidth = 3; for(q = 0; q < 4; q++){ var ax = -18 + q*12, ay = -8 - (q === 1 || q === 2 ? 8 : 0); circ(ax, ay, 6, c); g.beginPath(); g.moveTo(ax, ay - 6); g.lineTo(ax, ay - 20); g.stroke(); } }
  else if(kind === 'wampus'){ [-18, 18].forEach(function(dx){ ell(dx, 10, 12, 11, c); for(q = 0; q < 4; q++) circ(dx - 11 + q*7.3, -8 - (q === 1 || q === 2 ? 5 : 0), 4.6, c); }); }
  else if(kind === 'pinedevil'){ ell(-9, 0, 9, 22, c, -.12); ell(9, 0, 9, 22, c, .12); circ(-9, 30, 3, c); circ(9, 30, 3, c); }
  else if(kind === 'thunderbird'){ g.lineWidth = 9; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, -34); g.moveTo(0, 14); g.lineTo(-26, -22); g.moveTo(0, 14); g.lineTo(26, -22); g.moveTo(0, 14); g.lineTo(0, 34); g.stroke(); }
  else if(kind === 'bird'){ g.lineWidth = 3; g.beginPath(); g.moveTo(0, 5); g.lineTo(0, -12); g.moveTo(0, 5); g.lineTo(-9, -7); g.moveTo(0, 5); g.lineTo(9, -7); g.moveTo(0, 5); g.lineTo(0, 12); g.stroke(); }
  else if(kind === 'boot'){ rr(-15, -32, 30, 40, 13); g.fill(); rr(-13, 14, 26, 18, 8); g.fill(); g.strokeStyle = '#d9c9a0'; g.lineWidth = 3; for(q = 0; q < 4; q++){ g.beginPath(); g.moveTo(-9, -22 + q*8); g.lineTo(9, -22 + q*8); g.stroke(); } }
  else if(kind === 'tyre'){ g.lineWidth = 4; [-8, 8].forEach(function(dx){ g.beginPath(); for(q = 0; q < 9; q++) g.lineTo(dx + (q % 2 ? 5 : -5), -34 + q*8.5); g.stroke(); }); }
  else if(kind === 'raccoon'){ ell(0, 8, 10, 12, c); g.lineWidth = 4; for(q = 0; q < 5; q++){ var an = -1.2 + q*.6; g.beginPath(); g.moveTo(Math.sin(an)*8, -2); g.lineTo(Math.sin(an)*22, -2 - Math.cos(an)*22); g.stroke(); } }
  g.restore();
}
function snack(name, x, y, s){
  var i = CR.map(function(c){ return c.snack; }).indexOf(name), q; if(sheet('snacks', i, 5, 2, x, y, 70*s, 70*s)) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  if(i === 0){ circ(-10, 4, 11, '#3a55b8'); circ(10, 6, 11, '#4a65c8'); circ(0, -10, 11, '#34489a'); }
  else if(i === 1){ g.fillStyle = '#f08a2a'; g.beginPath(); g.moveTo(-22, 20); g.lineTo(8, -4); g.lineTo(16, 6); g.fill(); g.strokeStyle = '#4f9a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(12, 0); g.lineTo(26, -16); g.moveTo(12, 0); g.lineTo(28, -4); g.stroke(); }
  else if(i === 2){ ell(-4, 0, 22, 12, '#6ab0d8'); g.fillStyle = '#6ab0d8'; g.beginPath(); g.moveTo(14, 0); g.lineTo(30, -12); g.lineTo(30, 12); g.fill(); circ(-14, -3, 2.5, INK); }
  else if(i === 3){ g.fillStyle = '#f2b02a'; rr(-16, -14, 32, 34, 8); g.fill(); g.fillStyle = '#8a5a2a'; g.fillRect(-13, -22, 26, 9); }
  else if(i === 4){ g.lineWidth = 7; ['#e23a5a', '#3ab85a', '#f2b02a'].forEach(function(c, k){ g.strokeStyle = c; g.beginPath(); g.moveTo(-24, -14 + k*14); g.bezierCurveTo(-8, -28 + k*14, 6, 2 + k*14, 24, -12 + k*14); g.stroke(); }); }
  else if(i === 5){ g.fillStyle = '#f7c84a'; g.beginPath(); g.moveTo(-24, 14); g.lineTo(22, -14); g.lineTo(22, 14); g.fill(); circ(8, 6, 4, '#d9a02a'); circ(-6, 8, 3, '#d9a02a'); }
  else if(i === 6){ circ(-10, 4, 10, '#c22a3a'); circ(10, 6, 10, '#d23a4a'); circ(0, -10, 10, '#b21a2a'); }
  else if(i === 7){ ell(0, 0, 12, 26, '#f7d23a', .5); g.strokeStyle = '#5fae4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-14, 22); g.quadraticCurveTo(-18, 2, -4, -6); g.stroke(); }
  else if(i === 8){ g.strokeStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, 22); g.lineTo(22, -18); g.stroke(); g.fillStyle = '#fff'; rr(-8, -18, 20, 18, 6); g.fill(); rr(8, -30, 18, 16, 6); g.fill(); }
  else if(i === 9){ g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-14, -4); g.lineTo(0, 28); g.lineTo(14, -4); g.fill(); circ(0, -8, 16, '#ff7aa0'); circ(-6, -14, 6, '#ffb0c8'); }
  g.restore();
}
function timeIcon(tm, x, y, s){
  var i = TIMES.indexOf(tm); if(sheet('times', i, 2, 2, x, y, 70*s, 70*s)) return;
  g.save(); g.translate(x, y); g.scale(s, s);
  circ(0, 0, 30, ['#ffc0c8', '#8fd0ff', '#ff9a4a', '#2a2f6a'][i]);
  if(i === 3){ circ(-4, -2, 13, '#fff6c8'); circ(3, -6, 11, '#2a2f6a'); circ(14, 10, 2, '#fff'); circ(10, -14, 1.6, '#fff'); }
  else if(i === 1) circ(0, 0, 13, '#ffe04a');
  else { g.save(); g.beginPath(); g.rect(-30, -30, 60, 38); g.clip(); circ(0, 8, 14, i === 0 ? '#fff0a0' : '#ffd23a'); g.restore(); g.fillStyle = i === 0 ? '#e88aa0' : '#8a4a6a'; g.beginPath(); g.arc(0, 0, 30, .28, Math.PI - .28); g.fill(); }
  g.restore();
}
function toolIcon(t, x, y, s){
  var i = TOOLS.indexOf(t); if(sheet('tools', i, 3, 2, x, y, 64*s, 64*s)) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  if(t === 'hand'){ ell(0, 8, 13, 15, '#f2c9a5'); g.strokeStyle = '#f2c9a5'; g.lineWidth = 6; for(var q = 0; q < 4; q++){ g.beginPath(); g.moveTo(-9 + q*6, 0); g.lineTo(-11 + q*7, -20 + Math.abs(q - 1.5)*4); g.stroke(); } g.beginPath(); g.moveTo(-12, 8); g.lineTo(-22, 0); g.stroke(); }
  else if(t === 'flashlight'){ g.fillStyle = '#4a4a5a'; rr(-22, -6, 26, 14, 4); g.fill(); g.fillStyle = '#8a8a9a'; g.beginPath(); g.moveTo(4, -10); g.lineTo(14, -14); g.lineTo(14, 16); g.lineTo(4, 12); g.fill(); g.fillStyle = 'rgba(255,230,120,.8)'; g.beginPath(); g.moveTo(14, -10); g.lineTo(30, -20); g.lineTo(30, 22); g.lineTo(14, 12); g.fill(); }
  else if(t === 'magnifier'){ g.strokeStyle = '#8a5a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(8, 8); g.lineTo(22, 22); g.stroke(); circ(-4, -4, 16, '#cfeeff'); g.strokeStyle = '#4a4a5a'; g.lineWidth = 4; g.beginPath(); g.arc(-4, -4, 16, 0, 7); g.stroke(); }
  else if(t === 'camera'){ g.fillStyle = '#5a6a3a'; rr(-18, -16, 36, 34, 6); g.fill(); circ(0, -2, 10, '#22262a'); circ(0, -2, 5, '#5a8ab8'); circ(11, -11, 2.5, '#e23a3a'); }
  else if(t === 'recorder'){ g.fillStyle = '#3a3a4a'; rr(-10, -2, 20, 24, 5); g.fill(); ell(0, -12, 9, 12, '#9a9aa8'); g.strokeStyle = '#e23a5a'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -12, 17, -1, 1); g.stroke(); g.beginPath(); g.arc(0, -12, 17, 2.14, 4.14); g.stroke(); }
  else if(t === 'goggles'){ g.fillStyle = '#3a3a4a'; rr(-26, -10, 52, 14, 5); g.fill(); circ(-11, 0, 12, '#22262a'); circ(11, 0, 12, '#22262a'); circ(-11, 0, 8, '#4fd86a'); circ(11, 0, 8, '#4fd86a'); }
  g.restore();
}
function clueIcon(kind, x, y, s, tool){
  var k = {trace:0, sound:4, time:3, bonus:5}[kind];
  if(img.clues){   // pictures: 0 fur, 1 scale, 2 note, 3 photo, 4 recording, 5 feather
    if(kind === 'bonus'){ if(sheet('spots', 5, 3, 2, x, y, 80*s, 80*s)) return; }
    else if(tool === 'camera') k = 3; else if(tool === 'recorder') k = 4; else if(kind === 'time' || kind === 'sound') k = 2;
    else if(kind === 'trace') k = {serpent:1, frogman:1, mothman:5, thunderbird:5}[S.c.id] || 0;
  }
  if(kind === 'track'){ track(S.c.id, x, y, s); return; }
  if(kind === 'snack'){ snack(S.c.snack, x, y, s); return; }
  if(sheet('clues', k, 3, 2, x, y, 80*s, 80*s)) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  if(kind === 'trace'){ g.strokeStyle = LOOK[S.c.id].col; g.lineWidth = 5; for(var q = 0; q < 7; q++){ g.beginPath(); g.moveTo(-4 + q, 20); g.quadraticCurveTo(-30 + q*10, -6, -24 + q*8, -28); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 22); g.lineTo(14, 22); g.stroke(); }
  else if(kind === 'sound'){ g.strokeStyle = '#e23a5a'; g.lineWidth = 5; [8, 22, 34, 18, 28, 10].forEach(function(h, q){ g.beginPath(); g.moveTo(-25 + q*10, -h/2 - 0); g.lineTo(-25 + q*10, h/2); g.stroke(); }); }
  else if(kind === 'time'){ g.fillStyle = '#fff'; rr(-30, -26, 60, 52, 4); g.fill(); g.fillStyle = '#3a4a5a'; g.fillRect(-25, -21, 50, 34); ell(0, -2, 12, 9, '#9aa8b8'); }
  else { g.fillStyle = '#b5824e'; rr(-24, -22, 48, 34, 6); g.fill(); g.fillRect(-3, 12, 6, 16); paw(0, -6, 9, '#fff6dc'); }
  g.restore();
}
function paw(x, y, r, col){ ell(x, y + r*.4, r*.75, r*.6, col); [-1, -.35, .35, 1].forEach(function(d, q){ circ(x + d*r*.85, y - r*.4 - (q === 1 || q === 2 ? r*.3 : 0), r*.3, col); }); }

// ---------- UI helpers ----------
function hit(id, x, y, w, h, fn){ hits.push({id:id, x:x, y:y, w:w, h:h, fn:fn}); }
function button(id, x, y, w, h, label, fn, col, size){
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(x, y + 4, w, h, h/2); g.fill(); g.fillStyle = col || GREEN; rr(x, y, w, h, h/2); g.fill();
  txt(label, x + w/2, y + h/2 + 1, size || 20, '#fff'); hit(id, x, y, w, h, fn);
}
function panel(x, y, w, h, col){ g.fillStyle = 'rgba(0,0,0,.28)'; rr(x + 4, y + 6, w, h, 18); g.fill(); g.fillStyle = col || CREAM; rr(x, y, w, h, 18); g.fill(); g.strokeStyle = '#b8935a'; g.lineWidth = 3; g.stroke(); }
function mapButton(){ if(img.icons){ button('map', 8, 6, 90, 32, '     Map', goMap, '#8a6a3c', 16); icon(2, 28, 22, 30); } else button('map', 8, 6, 84, 32, '\u2630 Map', goMap, '#8a6a3c', 16); }
function topBar(title){
  g.fillStyle = 'rgba(20,34,24,.78)'; g.fillRect(0, 0, W, 44);
  mapButton();
  txt(title, 110, 23, 20, GOLD, 'left');
  // daylight
  txt('Daylight', 700, 23, 15, '#fff', 'right');
  for(var k = 0; k < 10; k++){ if(icon(5, 720 + k*24, 22, 25, k < S.day ? 1 : .22)) continue; g.fillStyle = k < S.day ? '#ffd23a' : 'rgba(255,255,255,.2)'; rr(710 + k*24, 14, 20, 16, 5); g.fill(); }
}
function message(y){
  if(S.msgT <= 0 || !S.msg) return;
  g.font = 'bold 17px ' + UI; var w = Math.min(900, g.measureText(S.msg).width + 40), lines = g.measureText(S.msg).width > 860 ? 2 : 1;
  g.fillStyle = 'rgba(20,34,24,.86)'; rr(480 - w/2, y - 16*lines, w, 32*lines, 14); g.fill();
  if(lines === 1) txt(S.msg, 480, y, 17, '#fff'); else wrap(S.msg, 480, y - 11, 860, 22, 17, '#fff', 'center');
}

// ---------- screens ----------
function drawMap(){
  if(img['bg-map']) g.drawImage(img['bg-map'], 0, 0, W, H);
  else { g.fillStyle = '#ecd9a6'; g.fillRect(0, 0, W, H); var r = rnd(5); g.fillStyle = 'rgba(120,90,40,.12)'; for(var q = 0; q < 60; q++) circ(r()*W, r()*H, 4 + r()*30, 'rgba(120,90,40,.07)'); }
  g.fillStyle = 'rgba(20,34,24,.78)'; g.fillRect(0, 0, W, 50);
  txt('Pick an expedition', 24, 26, 24, GOLD, 'left'); if(!icon(3, 698, 25, 34)) star(700, 25, 13, true); txt(totalStars() + ' / 30', 720, 26, 20, '#fff', 'left');
  button('cabin', 800, 8, 146, 34, (img.icons ? '     ' : '') + 'Cabin (' + friends() + ')', goCabin, '#8a6a3c', 17); icon(1, 822, 25, 32);
  var pos = CR.map(function(c, i){ return [112 + (i % 5)*184, i < 5 ? 170 : 370]; });
  if(!img['bg-map']){ g.strokeStyle = '#9a7a45'; g.lineWidth = 5; g.setLineDash([4, 12]); g.lineCap = 'round'; g.beginPath(); pos.forEach(function(p, i){ if(i === 5){ g.lineTo(880, 270); g.lineTo(80, 270); } g.lineTo(p[0], p[1]); }); g.stroke(); g.setLineDash([]); }
  CR.forEach(function(c, i){
    var p = pos[i], ok = open(i), st = SV.st[c.id] || 0;
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(p[0] - 80, p[1] - 72 + 5, 160, 150, 16); g.fill(); g.fillStyle = ok ? CREAM : '#c9bfa5'; rr(p[0] - 80, p[1] - 72, 160, 150, 16); g.fill(); g.strokeStyle = st ? GREEN : '#b8935a'; g.lineWidth = st ? 5 : 3; g.stroke();
    if(st){ critter(c.id, p[0], p[1] + 12, .42, 'happy', S.t + i, false); }
    else if(ok){ g.save(); g.globalAlpha = .9; txt('?', p[0], p[1] - 22, 54, '#8a6a3c'); g.restore(); }
    else { g.fillStyle = '#8a8272'; rr(p[0] - 14, p[1] - 30, 28, 24, 5); g.fill(); g.strokeStyle = '#8a8272'; g.lineWidth = 5; g.beginPath(); g.arc(p[0], p[1] - 30, 9, Math.PI, 0); g.stroke(); }
    txt((i + 1) + '. ' + c.place, p[0], p[1] + 30, 15, ok ? INK : '#7a705e');
    txt(st ? c.nick + ' the ' + c.name : ok ? 'Who is out there?' : 'Locked', p[0], p[1] + 48, 12, ok ? '#6a5a3a' : '#7a705e', 'center', false);
    for(var k = 0; k < 3; k++) star(p[0] - 22 + k*22, p[1] + 66, 9, k < st);
    if(ok) hit('exp-' + i, p[0] - 80, p[1] - 72, 160, 150, function(){ startExp(i); });
  });
  var h = SV.helper ? BYID[SV.helper] : null;
  var ht = h ? 'Helper: ' + h.nick + ' (can ' + h.skill + ')' : friends() ? 'No helper with you. Pick one at the cabin.' : 'Make a friend to get a helper.';
  if(img['bg-map']){ g.font = 'bold 16px ' + UI; var hw = g.measureText(ht).width + 36; g.fillStyle = 'rgba(255,246,220,.9)'; rr(480 - hw/2, 486, hw, 28, 14); g.fill(); }
  txt(ht, 480, 500, 16, '#5a4a2a');
  button('title', 400, 518, 160, 32, 'How to play', function(){ show('title'); }, '#8a6a3c', 15);
}
function spotDraw(k, x, y){
  var c = S.c, t = k < 5 ? c.clues[k][0] : 'helper', done = S.found[k], q, si = {hand:0, flashlight:1, magnifier:2, camera:3, recorder:4, helper:5}[t];
  if(done){ circ(x, y, 20, 'rgba(93,154,60,.85)'); g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 2, y + 8); g.lineTo(x + 10, y - 8); g.stroke(); return; }
  if(t === 'goggles'){ if(S.tool === 'goggles'){ var p = 1 + Math.sin(S.t*4)*.12; circ(x, y, 34*p, 'rgba(255,150,40,.45)'); circ(x, y, 20*p, 'rgba(255,220,90,.8)'); } return; }
  if(si != null && sheet('spots', si, 3, 2, x, y, 76, 76)) return;
  if(t === 'hand'){ var a = .6 + Math.sin(S.t*5 + k)*.4; g.save(); g.globalAlpha = a; star(x, y, 17, true); circ(x, y, 5, '#fff'); g.restore(); }
  else if(t === 'flashlight'){ ell(x, y, 40, 26, '#1c140c'); ell(x, y, 30, 18, '#0a0604'); if(S.tool === 'flashlight'){ g.fillStyle = 'rgba(255,230,120,.25)'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); } }
  else if(t === 'magnifier'){ g.strokeStyle = 'rgba(60,40,20,.75)'; g.lineWidth = 2; for(q = 0; q < 7; q++){ g.beginPath(); g.moveTo(x - 22 + q*7, y - 8 + (q % 3)*6); g.lineTo(x - 18 + q*7, y - 2 + (q % 3)*6); g.stroke(); } g.strokeStyle = 'rgba(60,40,20,.55)'; g.setLineDash([4, 5]); g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineDashOffset = 4.5; g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke(); g.lineDashOffset = 0; g.setLineDash([]); }
  else if(t === 'camera'){ g.fillStyle = '#7a5a3a'; g.fillRect(x - 6, y - 34, 12, 68); g.fillStyle = '#c9b08a'; g.fillRect(x - 9, y - 14, 18, 6); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.setLineDash([4, 5]); g.strokeRect(x - 16, y - 34, 32, 22); g.setLineDash([]); }
  else if(t === 'recorder'){ for(q = 0; q < 3; q++){ var ph = (S.t*.6 + q/3) % 1; g.save(); g.globalAlpha = 1 - ph; txt('\u266A', x - 13 + q*14, y + 11 - ph*34, 24, '#2c2416'); txt('\u266A', x - 14 + q*14, y + 10 - ph*34, 24, '#fff'); g.restore(); } }
  else { g.fillStyle = '#7a5a3a'; g.fillRect(x - 3, y, 6, 30); g.fillStyle = '#b5824e'; rr(x - 24, y - 24, 48, 34, 6); g.fill(); paw(x, y - 8, 9, SV.helper === c.need ? '#ffe08a' : '#fff6dc'); }
}
function drawSearch(){
  var c = S.c, k;
  bg(c.bg);
  if(S.tool === 'goggles'){ g.fillStyle = 'rgba(20,90,40,.55)'; g.fillRect(0, 44, W, 420); }
  S.sp.forEach(function(p, i){ spotDraw(i, p[0], p[1]); hit('spot-' + i, p[0] - 44, p[1] - 44, 88, 88, function(){ S.use = .3; tapSpot(i); }); });
  shannon(70, 458, 1.1, TOOLPOSE[S.tool] || 'search', S.t, false);
  if(SV.helper) critter(SV.helper, 166, 458, .4, 'happy', S.t, false);
  topBar(c.place + '   Clues ' + need() + ' / 5' + (S.found[5] ? '  + bonus' : ''));
  // tool belt
  g.fillStyle = 'rgba(20,34,24,.78)'; g.fillRect(0, 464, W, 96);
  TOOLS.forEach(function(t, i){
    var x = 150 + i*96, ok = hasTool(t), sel = S.tool === t;
    g.fillStyle = sel ? GOLD : ok ? CREAM : '#6a6a62'; rr(x - 42, 472, 84, 80, 14); g.fill(); if(sel){ g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
    if(ok){ toolIcon(t, x, 502, .95); txt(TOOLNAME[t], x, 540, 11.5, INK); hit('tool-' + t, x - 42, 472, 84, 80, function(){ S.tool = t; beep(500, .06, 'square', .03); say(TOOLNAME[t] + ' ready.', 1.5); }); }
    else { txt('?', x, 502, 30, '#3a3a36'); txt(TOOLAT[t] + ' friends', x, 540, 11.5, '#2a2a26'); hit('tool-' + t, x - 42, 472, 84, 80, function(){ say('The ' + TOOLNAME[t].toLowerCase() + ' joins your pack after ' + TOOLAT[t] + ' friends.', 3); }); }
  });
  if(need() >= 5){ var pu = 1 + Math.sin(S.t*5)*.04; g.save(); g.translate(828, 512); g.scale(pu, pu); g.translate(-828, -512); button('journal', 724, 484, 208, 56, (img.icons ? '      ' : '') + 'Open journal \u25B6', function(){ S.mode = 'deduce'; say('Read the clues. Who is it, what does it eat, and when is it out?', 6); }, GREEN, img.icons ? 19 : 21); icon(0, 752, 512, 46); g.restore(); }
  else { txt('Find ' + (5 - need()) + ' more', 828, 502, 17, '#fff'); txt('to open the journal', 828, 524, 13, '#cfd8c0', 'center', false); }
  message(440);
  if(S.card) drawCard();
}
function drawCard(){
  var d = S.card; hits = [];
  g.fillStyle = 'rgba(10,20,14,.6)'; g.fillRect(0, 0, W, H);
  panel(230, 110, 500, 330);
  txt(d.kind === 'bonus' ? 'Bonus clue!' : 'Clue found!', 480, 142, 16, '#8a6a3c');
  txt(d.title, 480, 172, 26, INK);
  circ(480, 252, 52, '#f0e2b8'); clueIcon(d.kind, 480, 252, 1, d.tool);
  fx(1, 406, 222, 30 + Math.sin(S.t*5)*5); fx(1, 556, 280, 24 + Math.cos(S.t*5)*5); faceIcon(d.kind === 'bonus' ? 3 : 2, 276, 150, 92);
  wrap(d.text, 480, 326, 440, 23, 17, '#3a3020', 'center', false);
  button('card-ok', 380, 384, 200, 44, 'Add to journal', function(){ S.card = null; if(need() >= 5 && !S.told){ S.told = 1; say('That is enough to work it out. Open the journal!', 5); } }, GREEN, 19);
}
function drawDeduce(){
  var c = S.c, y, k;
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, W, H);
  if(!book(10, 36, 940, 518)){ panel(16, 54, 446, 496); panel(476, 54, 468, 496); }
  topBar('Field journal: ' + c.place);
  txt('Clues', 239, 76, 19, '#8a6a3c'); y = 94;
  [0, 1, 2, 3, 4, 5].forEach(function(i){
    if(!S.found[i]) return; var cl = i < 5 ? c.clues[i] : ['', 'bonus', c.bonus[1], c.bonus[2]];
    circ(52, y + 24, 26, '#f0e2b8'); clueIcon(cl[1], 52, y + 24, .55, cl[0]);
    txt(cl[2], 88, y + 6, 14, INK, 'left'); wrap(cl[3], 88, y + 25, 356, 16, 12.5, '#4a3f2a', 'left', false);
    y += 66;
  });
  var Q = [['who', 'Who is it?'], ['snack', 'What snack does it like?'], ['when', 'When does it come out?']];
  Q.forEach(function(q, qi){
    var y0 = 66 + qi*146, done = S.ans[q[0]];
    txt(q[1], 492, y0 + 12, 17, done ? GREEN : '#8a6a3c', 'left'); if(done) txt('\u2713', 926, y0 + 12, 22, GREEN, 'right');
    S.opts[q[0]].forEach(function(v, vi){
      var x = 488 + vi*112, bad = S.bad[q[0] + v], good = done && v === (q[0] === 'who' ? c.id : q[0] === 'snack' ? c.snack : c.time);
      g.fillStyle = good ? '#cdeab8' : bad ? '#d8cfc0' : '#fffdf2'; rr(x, y0 + 26, 106, 112, 12); g.fill(); g.strokeStyle = good ? GREEN : '#c9b08a'; g.lineWidth = good ? 4 : 2; g.stroke();
      g.save(); if(bad || (done && !good)) g.globalAlpha = .35;
      if(q[0] === 'who'){ critter(v, x + 53, y0 + 110, .4/Math.max(1, LOOK[v].k*.85), 'shy', 0, false); txt(BYID[v].name, x + 53, y0 + 126, 12, INK); }
      else if(q[0] === 'snack'){ snack(v, x + 53, y0 + 76, 1); txt(v, x + 53, y0 + 126, 12.5, INK); }
      else { timeIcon(v, x + 53, y0 + 76, 1); txt(v.charAt(0).toUpperCase() + v.slice(1), x + 53, y0 + 126, 13, INK); }
      g.restore();
      if(bad){ g.strokeStyle = '#c23a3a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 30, y0 + 56); g.lineTo(x + 76, y0 + 106); g.moveTo(x + 76, y0 + 56); g.lineTo(x + 30, y0 + 106); g.stroke(); }
      hit('opt-' + q[0] + '-' + vi, x, y0 + 26, 106, 112, function(){ answer(q[0], v); });
    });
  });
  if(S.ans.who && S.ans.snack && S.ans.when){
    g.fillStyle = 'rgba(10,20,14,.45)'; g.fillRect(0, 44, W, H); hits = hits.filter(function(h){ return h.id === 'map'; });
    panel(250, 190, 460, 190); txt('Mystery solved!', 480, 224, 26, INK); faceIcon(3, 268, 204, 84);
    wrap('It is the ' + c.name + '. Pack the ' + c.snack.toLowerCase() + ' and set out at ' + c.time + '.', 480, 262, 410, 23, 17, '#3a3020', 'center', false);
    button('setout', 380, 318, 200, 46, 'Follow the tracks', function(){ startFork(0); }, GREEN, 19);
  } else button('back-search', 470, 6, 150, 32, '\u25C0 Look again', function(){ S.mode = 'search'; }, '#8a6a3c', 15);
  message(524);
}
function drawFork(){
  var c = S.c, f = S.fork;
  if(img['bg-trail']) g.drawImage(img['bg-trail'], 0, 0, W, H); else bg(c.bg);
  tint(c.time); g.fillStyle = 'rgba(10,20,14,.3)'; g.fillRect(0, 0, W, H);
  topBar('On the trail   Fork ' + (f.n + 1) + ' of 3');
  txt('Which way did it go? Tap the ' + c.name + '\'s tracks.', 480, 78, 22, '#fff');
  f.opts.forEach(function(kind, k){
    var x = 110 + k*260, dead = f.dead[k], go = f.walk > 0 && k === f.good;
    g.fillStyle = 'rgba(0,0,0,.3)'; rr(x + 4, 116, 220, 270, 18); g.fill(); g.fillStyle = go ? '#cdeab8' : dead ? '#b8ad98' : '#e4d0a0'; rr(x, 110, 220, 270, 18); g.fill(); g.strokeStyle = go ? GREEN : '#9a7a45'; g.lineWidth = 4; g.stroke();
    g.save(); if(dead) g.globalAlpha = .35; track(kind, x + 110, 192, 1.3); track(kind, x + 78, 292, .7); track(kind, x + 142, 314, .7); g.restore();
    txt(['Left path', 'Middle path', 'Right path'][k], x + 110, 362, 16, dead ? '#7a705e' : INK);
    hit('path-' + k, x, 110, 220, 270, function(){ pickPath(k); });
  });
  shannon(480 + (f.walk > 0 ? (f.good - 1)*260*(1 - f.walk/.9) : 0), 548, .86, f.walk > 0 ? 'walk' : 'think', S.t, f.walk > 0 && f.good === 0);
  message(402);
}
function drawSneak(){
  var c = S.c, s = S.sn, x = 110 + (1 - s.d/100)*540, mood = s.st === 'look' ? 'alert' : 'shy';
  bg(c.bg); tint(c.time, c.bg);
  topBar('Tiptoe closer');
  // the snack waiting on the trail
  snack(c.snack, 730, 436, .7);
  critter(c.id, 820, 452, 1, s.st === 'look' ? 'alert' : 'shy', S.t, img['cryptid-' + c.id] ? false : s.st !== 'look');
  if(s.st === 'warn') txt('?', 820, 452 - 170*LOOK[c.id].k - 14, 40, '#ffd23a');
  shannon(x, 452, 1.25, holding ? 'sneak' : 'hush', holding ? s.step : 0, false);
  if(s.flash > 0){ g.fillStyle = 'rgba(255,80,80,' + (s.flash*.35) + ')'; g.fillRect(0, 0, W, H); }
  // status
  panel(280, 56, 400, 62, 'rgba(255,246,220,.94)'); faceIcon(s.st === 'look' ? 2 : s.st === 'warn' ? 1 : 0, 252, 86, 76);
  txt(s.st === 'look' ? 'It is LOOKING. Freeze!' : s.st === 'warn' ? 'Its ears perk up...' : 'It is not looking. Hold to tiptoe.', 480, 78, 18, s.st === 'look' ? '#c23a3a' : s.st === 'warn' ? '#b87a1a' : '#3a6a2a');
  for(var k = 0; k < 3; k++) paw(440 + k*40, 102, 8, k < s.spooks ? '#c23a3a' : '#cfc4a8');
  g.fillStyle = 'rgba(20,34,24,.78)'; rr(330, 490, 300, 50, 25); g.fill(); txt(holding ? 'Tiptoeing...' : 'HOLD anywhere to tiptoe', 480, 516, 19, holding ? GOLD : '#fff');
  message(150);
}
function drawBefriend(){
  var c = S.c, b = S.bf, k;
  bg(c.bg); tint(c.time, c.bg);
  topBar('Make friends with the ' + c.name);
  var sp = img['cryptid-' + c.id];
  shannon(250, 452, 1.3, b.type === 'offer' ? 'kind' : b.lit >= 0 ? ['wave', 'idle', 'clap', 'bow'][b.lit] : b.phase === 'input' || b.phase === 'show' ? 'idle' : 'clap', S.t, false);
  if(b.type === 'offer'){
    if(img['shannon-kind']) snack(c.snack, 330, 348, .55); else snack(c.snack, 300, 356, .7);
    critter(c.id, 640 - b.hearts*22, 452, 1.1, b.flash < 0 ? 'alert' : b.hearts >= 3 ? 'happy' : 'shy', S.t, !(sp && b.flash < 0));
    for(k = 0; k < 5; k++) if(!fx(0, 400 + k*40, 78, 30, k < b.hearts ? 1 : .3)) heart(400 + k*40, 78, 13, k < b.hearts ? '#ff6a8a' : 'rgba(255,255,255,.4)');
    g.fillStyle = 'rgba(20,34,24,.8)'; rr(180, 470, 600, 40, 20); g.fill();
    g.fillStyle = '#6fd060'; rr(190 + (b.zone - b.wz/2)*580, 476, b.wz*580, 28, 12); g.fill();
    g.fillStyle = '#fff'; rr(190 + b.p*580 - 6, 468, 12, 44, 6); g.fill();
    button('offer', 380, 514, 200, 40, 'Offer gently', offer, '#c8862a', 18);
    hit('offer', 0, 44, W, 420, offer);
  } else {
    critter(c.id, 640, 452, 1.1, b.phase === 'input' ? 'shy' : 'happy', S.t, true);
    for(k = 0; k < 3; k++) if(!fx(0, 440 + k*40, 78, 30, k < b.round ? 1 : .3)) heart(440 + k*40, 78, 13, k < b.round ? '#ff6a8a' : 'rgba(255,255,255,.4)');
    var showing = b.phase === 'show' && b.show >= 0 ? Math.floor(b.show/.7) : -1, lit = showing >= 0 && showing < b.seq.length && (b.show % .7) < .5 ? b.seq[showing] : -1;
    txt(b.phase === 'show' ? 'Watch...' : b.phase === 'input' ? 'Your turn: ' + b.inp + ' / ' + b.seq.length : 'Lovely!', 480, 120, 22, '#fff');
    HELLO.forEach(function(name, i){
      var x = 216 + i*136, on = lit === i || b.lit === i;
      g.fillStyle = on ? GOLD : b.phase === 'input' ? CREAM : '#cfc4a8'; rr(x, 468, 124, 84, 16); g.fill(); g.strokeStyle = on ? '#fff' : '#9a7a45'; g.lineWidth = on ? 5 : 3; g.stroke();
      if(!sheet('hello', i, 2, 2, x + 62, 500, 54, 54)) txt(['\u270B', '\u266B', '\u2728', '\u2935'][i], x + 62, 498, 30, ['#c8862a', '#3a6ab8', '#b83a8a', '#3a8a5a'][i]);
      txt(name, x + 62, 536, 15, INK);
      hit('hello-' + i, x, 468, 124, 84, function(){ hello(i); });
      if(on && b.phase === 'show'){ g.save(); txt(name + '!', 640, 452 - 170*1.1*LOOK[c.id].k - 30, 24, GOLD); g.restore(); }
    });
  }
  message(160);
}
function drawResult(){
  var c = S.c, r = S.res, k;
  bg('cabin'); g.fillStyle = 'rgba(10,20,14,.35)'; g.fillRect(0, 0, W, H);
  panel(180, 40, 600, 480);
  txt(r.isNew ? 'New friend!' : 'Friends again!', 480, 76, 20, '#8a6a3c');
  txt(c.nick + ' the ' + c.name, 480, 110, 32, INK);
  critter(c.id, 400, 312, .76/Math.max(1, LOOK[c.id].k*.85), 'happy', S.t, false); shannon(570, 312, 1.12, 'wave', S.t, true);
  for(k = 0; k < 3; k++) if(!(k < r.stars && r.t > .3 + k*.35 && icon(3, 420 + k*60, 340, 54))) star(420 + k*60, 340, 24, k < r.stars && r.t > .3 + k*.35);
  txt('\u2605 Made a friend', 480, 384, 15, '#3a6a2a');
  txt((r.all ? '\u2605 ' : '\u2606 ') + (r.all ? 'Found every clue, bonus included' : 'Bonus clue still out there: bring ' + (SV.st[c.need] ? BYID[c.need].nick : 'a friend who can ' + BYID[c.need].skill)), 480, 406, 15, r.all ? '#3a6a2a' : '#8a7a5a');
  txt((r.day ? '\u2605 ' : '\u2606 ') + (r.day ? 'Plenty of daylight left' : 'Finish with 6 or more daylight'), 480, 428, 15, r.day ? '#3a6a2a' : '#8a7a5a');
  if(r.tool) txt('New in your pack: ' + TOOLNAME[r.tool] + '!', 480, 452, 16, '#b8621a');
  button('res-cabin', 250, 468, 200, 42, 'To the cabin', function(){ afterResult('cabin'); }, '#8a6a3c', 18);
  button('res-map', 510, 468, 200, 42, 'Next expedition', function(){ afterResult('map'); }, GREEN, 18);
}
function drawCabin(){
  bg('cabin');
  g.fillStyle = 'rgba(20,34,24,.78)'; g.fillRect(0, 0, W, 44);
  mapButton();
  txt('Shannon\'s cabin   ' + friends() + ' / 10 friends', 110, 23, 20, GOLD, 'left');
  if(!friends()) txt('Nobody has moved in yet. Go and make a friend!', 480, 250, 22, '#fff6dc');
  CR.forEach(function(c, i){
    var x = 112 + (i % 5)*184, y = i < 5 ? 312 : 500, here = !!SV.st[c.id];
    ell(x, y - 2, 62, 16, img['bg-cabin'] ? 'rgba(40,20,8,.28)' : here ? '#8a5a3a' : 'rgba(60,30,14,.45)');
    if(here){ critter(c.id, x, y, .72, SV.helper === c.id ? 'happy' : 'rest', S.t + i, i % 2 === 1); if(img['bg-cabin']){ g.font = 'bold 15px ' + UI; var nw = g.measureText(c.nick).width + 22; g.fillStyle = 'rgba(30,18,8,.62)'; rr(x - nw/2, y + 11, nw, 22, 11); g.fill(); } txt(c.nick, x, y + 22, 15, '#fff6dc'); if(SV.helper === c.id){ g.fillStyle = GOLD; rr(x - 38, y - 178, 76, 22, 11); g.fill(); txt('Helper', x, y - 166, 13, INK); }
      hit('friend-' + i, x - 70, y - 150, 140, 180, function(){ S.mode = 'page'; S.pg = i; }); }
    else txt('?', x, y - 40, 40, 'rgba(255,246,220,.35)');
  });
  shannon(204, 424, 1.05, 'idle', S.t, false);
  message(70);
}
function drawPage(){
  var c = CR[S.pg], f = SV.found[c.id] || [], n = f.filter(Boolean).length, isH = SV.helper === c.id;
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, W, H);
  if(!book(34, 22, 892, 516)){ panel(40, 30, 880, 500);
  g.strokeStyle = '#d9c9a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(480, 44); g.lineTo(480, 516); g.stroke(); }
  circ(260, 250, 150, '#f0e2b8'); critter(c.id, 260, 360, 1.15/Math.max(1, LOOK[c.id].k*.9), 'happy', S.t, false);
  txt(c.nick, 260, 72, 34, INK); txt('the ' + c.name, 260, 104, 17, '#8a6a3c');
  for(var k = 0; k < 3; k++) star(220 + k*40, 440, 15, k < (SV.st[c.id] || 0));
  txt('Found in the ' + c.place, 260, 480, 15, '#6a5a3a');
  txt('Field notes', 700, 72, 22, '#8a6a3c');
  wrap(c.facts, 510, 112, 380, 23, 17, '#3a3020', 'left', false);
  snack(c.snack, 540, 220, .7); txt('Favourite snack: ' + c.snack, 580, 220, 16, INK, 'left');
  timeIcon(c.time, 540, 280, .7); txt('Comes out at ' + c.time, 580, 280, 16, INK, 'left');
  if(!icon(4, 540, 340, 44)) paw(540, 338, 14, '#8a6a3c'); txt('Helper skill: can ' + c.skill, 580, 340, 16, INK, 'left');
  txt('Clues in the journal: ' + n + ' / 6', 510, 392, 15, '#6a5a3a', 'left');
  button('bring', 510, 426, 240, 46, isH ? 'Stay at the cabin' : 'Bring ' + c.nick + ' along', function(){ SV.helper = isH ? null : c.id; save(); chime(); }, isH ? '#8a6a3c' : GREEN, 18);
  button('page-back', 770, 426, 120, 46, 'Back', function(){ S.mode = 'cabin'; }, '#8a6a3c', 18);
  if(isH) txt(c.nick + ' is coming on the next expedition.', 700, 494, 14, '#3a6a2a');
}
function draw(){
  hits = []; g.clearRect(0, 0, W, H);
  ({map:drawMap, search:drawSearch, deduce:drawDeduce, fork:drawFork, sneak:drawSneak, befriend:drawBefriend, result:drawResult, cabin:drawCabin, page:drawPage})[S.mode]();
}

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function press(x, y){
  for(var k = hits.length - 1; k >= 0; k--){ var h = hits[k]; if(x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h){ h.fn(); return h.id; } }
  if(S.mode === 'sneak'){ holding = true; return 'hold'; }
  return null;
}
cv.addEventListener('pointerdown', function(e){ if(!running) return; e.preventDefault(); var p = pos(e); press(p.x, p.y); try{ cv.setPointerCapture(e.pointerId); }catch(x){} });
function release(){ holding = false; }
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
addEventListener('keydown', function(e){
  if(!running) return;
  if(e.code === 'Escape'){ goMap(); return; }
  if(e.code === 'Space'){ e.preventDefault(); if(S.mode === 'sneak') holding = true; else if(S.mode === 'befriend' && S.bf.type === 'offer' && !e.repeat) offer(); }
});
addEventListener('keyup', function(e){ if(e.code === 'Space') holding = false; });
addEventListener('blur', release);

// ---------- loop ----------
var last = 0;
function frame(ts){
  requestAnimationFrame(frame);
  var dt = last ? Math.min(.05, (ts - last)/1000) : 0; last = ts;
  if(running && !manual && dt > 0){ var n = Math.ceil(dt*45 - 1e-9) || 1; for(var k = 0; k < n; k++) update(dt/n); }   // equal-sized steps
  if(running) draw();
}
$('play').onclick = function(){ if(!SV.intro){ SV.intro = 1; save(); titleArt(); show('story'); } else goMap(); };
$('storyGo').onclick = goMap;
$('cabinB').onclick = goCabin;
$('endA').onclick = goCabin; $('endB').onclick = goMap;
titleArt(); requestAnimationFrame(frame);

// ---------- test hook ----------
function nextMove(){   // the next correct thing to do, as a spot on the canvas
  function at(id){ draw(); for(var k = hits.length - 1; k >= 0; k--) if(hits[k].id === id) return {id:id, x:hits[k].x + hits[k].w/2, y:hits[k].y + hits[k].h/2}; return {wait:true, missing:id}; }
  var c = S.c, k;
  if(S.mode === 'map'){ for(k = 0; k < CR.length; k++) if(!SV.st[CR[k].id]) return at('exp-' + k); return {done:true}; }
  if(S.mode === 'search'){
    if(S.card) return at('card-ok');
    for(k = 0; k < 6; k++){ if(S.found[k]) continue; if(k === 5){ if(SV.helper !== c.need) continue; return at('spot-5'); } var t = c.clues[k][0]; return S.tool === t ? at('spot-' + k) : at('tool-' + t); }
    return at('journal');
  }
  if(S.mode === 'deduce'){
    if(!S.ans.who) return at('opt-who-' + S.opts.who.indexOf(c.id)); if(!S.ans.snack) return at('opt-snack-' + S.opts.snack.indexOf(c.snack)); if(!S.ans.when) return at('opt-when-' + S.opts.when.indexOf(c.time));
    return at('setout');
  }
  if(S.mode === 'fork') return S.fork.walk > 0 ? {wait:true} : at('path-' + S.fork.good);
  if(S.mode === 'sneak') return {hold:S.sn.st === 'calm', x:480, y:300};
  if(S.mode === 'befriend'){ var b = S.bf; if(b.type === 'offer') return Math.abs(b.p - b.zone) <= b.wz/2*.7 ? at('offer') : {wait:true}; return b.phase === 'input' && !(b.litT > 0) ? at('hello-' + b.seq[b.inp]) : {wait:true}; }
  if(S.mode === 'result') return at('res-map');
  return {wait:true};
}
window.__shannon = {
  start:function(i){ startExp(i); }, map:goMap, cabin:goCabin, manual:function(b){ manual = !!b; }, step:function(dt){ update(dt); }, draw:draw,
  tap:function(x, y){ draw(); return press(x, y); }, down:function(x, y){ draw(); return press(x, y); }, up:release,
  next:nextMove,
  solve:function(){ var m = nextMove(); if(m.id){ draw(); return press(m.x, m.y); } if('hold' in m){ holding = m.hold; return 'hold:' + m.hold; } return m.done ? 'done' : 'wait'; },
  helper:function(id){ SV.helper = id; save(); }, reset:function(){ SV = {st:{}, found:{}, helper:null, intro:1, end:0}; save(); goMap(); },
  state:function(){ return {running:running, mode:S.mode, i:S.i, tool:S.tool, day:S.day, found:S.found, need:S.c ? need() : 0, card:!!S.card, ans:S.ans, msg:S.msgT > 0 ? S.msg : '',
    fork:S.fork ? {n:S.fork.n, good:S.fork.good, walk:S.fork.walk} : null, sn:S.sn ? {d:S.sn.d, st:S.sn.st, spooks:S.sn.spooks} : null,
    bf:S.bf ? {type:S.bf.type, hearts:S.bf.hearts, round:S.bf.round, phase:S.bf.phase, p:S.bf.p, zone:S.bf.zone} : null, res:S.res || null, holding:holding,
    sv:JSON.parse(JSON.stringify(SV)), friends:friends(), stars:totalStars(), hits:hits.map(function(h){ return {id:h.id, x:h.x, y:h.y, w:h.w, h:h.h}; })}; }
};
})();
