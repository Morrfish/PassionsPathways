// Megan: The Locked Library. Escape game: search rooms, solve word puzzles, send Krillan the cat where Megan can't go.
(function(){
'use strict';
var W = 960, H = 560, cv = document.getElementById('c'), g = cv.getContext('2d');
var UI = '"Trebuchet MS", system-ui, sans-serif', SERIF = 'Georgia, system-ui, sans-serif';
var INK = '#3b2412', GOLD = '#ffd27a';

// ---------- art ----------
// Pictures load by fixed name from sprites/<name>.webp, only when listed in window.MEGAN_ART (index.html).
// Megan's sheets (grid across x down, frames in order), each still has a code-drawn stand-in if the picture is missing:
//   megan-idle 2x2 (standing with book, looking around, thinking, pointing)   megan-walk 2x2   megan-solve 2x2 (writing, aha, key, door)
//   megan-faces 2x2 (happy, puzzled, surprised, delighted)   megan-portrait, megan-win, megan-stuck, megan-krillan, story-intro, story-end: single
var img = {}, META = window.MEGAN_META || {};
(window.MEGAN_ART || []).forEach(function(n){ var i = new Image(); i.onload = function(){ img[n] = i; if(n === 'logo' || n === 'megan-portrait' || n === 'megan-win') titleArt(); }; i.src = 'sprites/' + n + '.webp'; });
var WORDS = new Set((window.MEGAN_WORDS || '').split(' '));
function titleArt(){ var h = document.getElementById('logo'); if(img.logo && h && !h.querySelector('img')){ h.innerHTML = ''; var l = img.logo.cloneNode(); l.alt = 'Megan: The Locked Library'; h.appendChild(l); }
  [['megan-portrait', 'titlePic', 'Megan'], ['megan-win', 'endPic', 'Megan and Krillan']].forEach(function(a){ var e = document.getElementById(a[1]); if(e && img[a[0]] && !e.firstChild){ var p = img[a[0]].cloneNode(); p.alt = a[2]; e.appendChild(p); } });
}
// a whole picture drawn h tall with its bottom centre at x,y
function pic(name, x, y, h, flip){
  var im = img[name]; if(!im) return false; var w = im.width*h/im.height;
  g.save(); g.translate(x, y); if(flip) g.scale(-1, 1); g.drawImage(im, -w/2, -h, w, h); g.restore(); return true;
}
// frame i of a sheet, drawn h tall with its bottom centre at x,y
function cell(name, i, x, y, h, flip, alpha){
  var m = META[name], im = img[name]; if(!im || !m || !m[i]) return false;
  var f = m[i], k = h/f[3], w = f[2]*k;
  g.save(); g.translate(x, y); if(flip) g.scale(-1, 1); if(alpha != null) g.globalAlpha = alpha;
  g.drawImage(im, f[0], f[1], f[2], f[3], -w/2, -h, w, h); g.restore(); return true;
}
function cellBox(name, i, x, y, w, h){   // fit inside w x h, centred on x,y
  var m = META[name], im = img[name]; if(!im || !m || !m[i]) return false;
  var f = m[i], k = Math.min(w/f[2], h/f[3]); g.drawImage(im, f[0], f[1], f[2], f[3], x - f[2]*k/2, y - f[3]*k/2, f[2]*k, f[3]*k); return true;
}
function rr(x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(s, x, y, size, col, align, font, bold){
  g.font = (bold === false ? '' : 'bold ') + size + 'px ' + (font || UI); g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(s, x, y);
}
function wrap(s, x, y, maxw, lh, size, col, align, font, bold){
  g.font = (bold === false ? '' : 'bold ') + size + 'px ' + (font || UI); g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff';
  var n = 0; String(s).split('\n').forEach(function(par){
    var line = ''; par.split(' ').forEach(function(w){ var t = line ? line + ' ' + w : w; if(g.measureText(t).width > maxw && line){ g.fillText(line, x, y + n*lh); n++; line = w; } else line = t; });
    g.fillText(line, x, y + n*lh); n++;
  });
  return n;
}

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
function buzz(){ beep(160, .18, 'sawtooth', .04, 110); }

// ---------- puzzles ----------
// Every puzzle is hand-written and checked by verify() below (and by the test script).
var PUZ = {
  hunt1: {k:'hunt', title:'The letter tray', g:'PGEDARANOBITKOHE', t:['BOOK', 'PAGE', 'READ'], clue:['You open a', 'You turn a', 'What you do with it'],
    done:"The tray clicks! Krillan's sun charm is glowing. Turn on the BEAM (sun button) and look for hidden writing.", note:'Word hunt solved: BOOK, PAGE, READ.'},
  jum1: {k:'jum', title:'The jumble card', w:[['NOVEL', 'LEVON', [1]], ['CHAIR', 'RCIAH', [4]], ['FAIRY', 'YRIFA', [4]], ['GHOST', 'TSGOH', [3, 4]]], f:'STORY', clue:'Every book tells one',
    done:'STORY! That must be the word for the door lock.', note:'Jumble answer: STORY'},
  cw1: {k:'cw', title:'The little crossword', rows:[['PUPPY', 1, 'A baby dog'], ['PENCIL', 2, 'You draw with it'], ['KITE', 1, 'It flies on a string'], ['CRAYON', 0, 'A waxy colouring stick'],
      ['ROBOT', 1, 'A metal helper that beeps'], ['TREE', 1, 'It has leaves and a trunk'], ['BUNNY', 2, 'A hopping pet with long ears']], m:'UNICORN',
    done:'The gold squares spell UNICORN! Try it on the door lock.', note:'Crossword gold squares: UNICORN'},
  hunt3: {k:'hunt', title:'The map tray', g:'STMAOANPCRESLPIH', t:['MAP', 'SHIP', 'COAST'], clue:['A drawing of the world', 'It sails the sea', 'Where land meets sea'],
    done:'A drawer pops open with a chart of letters. But where do I start? One corner of the wall map looks strangely blank...', note:'Word hunt solved: MAP, SHIP, COAST. A letter chart is in the drawers.'},
  route: {k:'route', title:'The letter chart', rows:['ETARS', 'LIMED', 'NUPOW', 'CHKAY', '*BGFJ'], path:[[2, 0], [2, 3], [0, 3], [0, 1], [3, 1]], word:'NORTH',
    done:'N-O-R-T-H. NORTH! The compass always knows.', note:'Letter chart path spells: NORTH'},
  jum2: {k:'jum', title:'The jumble in the glass box', w:[['GLOBE', 'BOGEL', [3]], ['COVER', 'VOCER', [1, 4]], ['WIZARD', 'DRAWIZ', [0]], ['INDEX', 'DEXIN', [1]]], f:'BROWN', clue:'The colour of the books that matter',
    done:'BROWN. So I should read the BROWN books on the big shelves, left to right.', note:'Jumble answer: BROWN (read the brown books, left to right)'},
  spines: {k:'spines', title:'The big shelves', books:[['Bears', 1], ['Trains', 0], ['Oceans', 1], ['Owls', 1], ['Apples', 2], ['Kites', 1], ['Stars', 3], ['Winter', 1], ['Dragons', 0], ['Oaks', 1], ['Hats', 2], ['Rivers', 1], ['Lions', 3], ['Moons', 1]], word:'BOOKWORM',
    done:'I wrote down the titles. The first letters must spell the lock word.', note:'Big shelves, left to right: Bears, Trains, Oceans, Owls, Apples, Kites, Stars, Winter, Dragons, Oaks, Hats, Rivers, Lions, Moons'},
  cw2: {k:'cw', title:"The librarian's crossword", rows:[['LETTER', 2, 'You post it in an envelope'], ['CHAIR', 1, 'You sit on it'], ['DRAWER', 1, 'It slides out of a desk'], ['DESK', 1, 'A table for working'], ['PAPER', 3, 'You write on it']], m:'THREE',
    done:'The gold squares spell THREE. A number... for the decoder wheel?', note:'Crossword gold squares: THREE'},
  caesar: {k:'caesar', title:'The decoder wheel', c:'HVFDSH', shift:3, word:'ESCAPE',
    done:'ESCAPE! What a perfect word for a door.', note:'Decoded strip: ESCAPE'},
  hunt6: {k:'hunt', title:'The clockwork tray', g:'DSWDHACKOERISUMT', t:['TIME', 'HOUR', 'TICK'], clue:['A clock tells it', 'Sixty minutes', 'A clock goes ____ tock'],
    done:'The clock strikes and stamps a ribbon of numbers: 1 - 12 - 1 - 18 - 13.', note:'Number ribbon from the clock: 1 - 12 - 1 - 18 - 13'},
  jum3: {k:'jum', title:'The trunk jumble', w:[['RHYME', 'MYREH', [3, 2]], ['STARS', 'RATSS', [0, 1]], ['QUEST', 'TUSEQ', [2]], ['IVORY', 'YVOIR', [3, 4]]], f:'MYSTERY', clue:'A puzzling kind of story',
    done:'MYSTERY. My favourite kind of book!', note:'Jumble answer: MYSTERY'},
  hunt8: {k:'hunt', title:'The tray in the floor', g:'DOYNEROEMXTPHOIS', t:['HOME', 'EXIT', 'DOOR', 'OPEN'], clue:['Where we want to go', 'The way out', 'It is locked!', 'The opposite of shut'],
    done:'The floor star lights up: "Seven rooms, seven words. Let the sun read your notebook." Open the notes and turn on the BEAM!', note:'Floor star: "Seven rooms, seven words. Let the sun read your notebook."'}
};
var BOOKCOL = ['#a8442c', '#7a5230', '#4f7a46', '#3d5f8f'];   // red, brown, green, blue

// ---------- rooms ----------
// r = [x, y, w, h] on the 1920x1080 background picture. Spots are tried in order; the first one that is open to tap and not finished wins.
var ROOMS = [
  {id:'reading', name:'Reading Room', bg:'bg-reading', lock:'STORY', intro:"Oh no, the doors locked themselves! Stay close, Krillan. Let's look around. (Tap things to search.)", spots:[
    {id:'lamp', label:'the green lamp', r:[600, 630, 220, 280], set:'lamp', say:'A note is taped under the lamp: "Words open doors. Start with the letter tray under the books."', note:'Note under the lamp: "Words open doors. Start with the letter tray under the books."'},
    {id:'tray', label:'the books on the table', r:[780, 815, 200, 100], need:'lamp', needSay:'A pile of books. Is there a clue nearby?', open:'hunt1'},
    {id:'ladder', label:'the ladder', hidden:true, r:[110, 380, 240, 360], ink:'A jumble card\nis hidden here', need:'p_hunt1', open:'jum1'},
    {id:'ladder2', r:[110, 230, 240, 780], say:'A rolling ladder. The top shelves are very high.'},
    {id:'moon', r:[1400, 60, 250, 560], say:'A full moon. It must be very late.'},
    {id:'chand', r:[1040, 0, 310, 240], say:'The chandelier hums softly.'}
  ]},
  {id:'kids', name:"Children's Corner", bg:'bg-kids', right:true, lock:'UNICORN', intro:"The Children's Corner. So cosy! But this door is locked too.", spots:[
    {id:'house', label:'the little house', r:[780, 240, 190, 180], set:'house', say:'A card inside the tiny house says: "The crossword hides in the pencil cup."', note:'Card in the little house: "The crossword hides in the pencil cup."'},
    {id:'cup', label:'the pencil cup', r:[1040, 620, 130, 160], need:'house', needSay:'Coloured pencils, all sharpened.', set:'tin', say:'A crossword is locked in a little tin under the pencils! The key is gone... something glints under the low shelf on the left.', note:'The crossword tin is locked. Something glints under the low shelf.'},
    {id:'gap', label:'the gap under the low shelf', r:[40, 900, 340, 140], need:'tin', needSay:'A shelf of picture books.', cat:'under', set:'gap', say:"The key is far under the shelf. Too small a gap for me... Krillan, your turn! (Tap the cat button.)"},
    {id:'cup2', label:'the crossword tin', r:[1040, 620, 130, 160], need:'c_under', open:'cw1'},
    {id:'star', label:'the paper star', hidden:true, r:[1730, 240, 140, 140], ink:'Read the\ngold squares', set:'star', say:'Hidden writing on the star: "Read the gold squares."', note:'Hidden on the star: "Read the gold squares."'},
    {id:'basket', r:[1480, 650, 260, 200], say:'Balls of wool. Krillan looks VERY interested.'},
    {id:'bag', r:[360, 680, 400, 310], say:'The squashiest bean bag in the world.'},
    {id:'tree', r:[1420, 300, 240, 340], say:'A tree made of folded paper. Lovely.'}
  ]},
  {id:'map', name:'Map Room', bg:'bg-map', lock:'NORTH', intro:'The Map Room. Maps, scrolls and a great big globe.', spots:[
    {id:'globe', label:'the globe', r:[200, 260, 450, 500], set:'globe', say:'I spin the globe. A paper strip is stuck to it: "Find three sea words in the tray on the table map."', note:'Strip on the globe: "Find three sea words in the tray on the table map."'},
    {id:'table', label:'the map on the table', r:[880, 800, 600, 230], need:'globe', needSay:'An old sea chart. Something square is under it.', open:'hunt3'},
    {id:'wall', label:'the wall map', hidden:true, r:[1240, 60, 650, 490], ink:'Start on the star.\nNorth 2, East 3, North 2,\nWest 2, South 3', need:'p_hunt3', set:'dir', say:'Hidden directions! "Start on the star. North 2, East 3, North 2, West 2, South 3."', note:'Hidden on the wall map: Start on the star. North 2, East 3, North 2, West 2, South 3.'},
    {id:'drawers', label:'the drawers', r:[660, 560, 370, 190], need:'p_hunt3', needSay:'The drawers are stuck shut.', open:'route'},
    {id:'wall2', r:[1240, 60, 650, 490], say:'A map of the whole world. One corner looks strangely blank.'},
    {id:'mag', r:[1480, 880, 260, 130], say:'A magnifying glass. Everything looks enormous!'},
    {id:'jar', r:[1060, 250, 160, 500], say:'Rolled-up maps of faraway places.'}
  ]},
  {id:'stacks', name:'The Stacks', bg:'bg-stacks', lock:'BOOKWORM', intro:'The Stacks. Thousands of books... and one more locked door.', spots:[
    {id:'ladder', label:'the ladder', r:[1360, 30, 320, 980], cat:'top', set:'top', say:'From the ladder I can see a tiny key on top of the shelves, far out of reach. Krillan could walk along the shelf tops! (Tap the cat button.)'},
    {id:'case', label:'the glass box on the left shelf', r:[0, 380, 250, 210], need:'c_top', needSay:'A locked glass box with a card inside. It needs a tiny key.', open:'jum2'},
    {id:'shelves', label:'the big shelves', r:[1100, 30, 250, 850], need:'p_jum2', needSay:'So many books! Which ones matter?', open:'spines'},
    {id:'nook', r:[440, 600, 220, 220], say:'A reading nook, far down the aisle.'},
    {id:'sconce', r:[260, 190, 150, 210], say:'The lamps flicker, but they stay on. Phew.'}
  ]},
  {id:'office', name:"Librarian's Office", bg:'bg-office', lock:'ESCAPE', intro:"The Librarian's Office. I hope she doesn't mind us looking.", spots:[
    {id:'cards', label:'the card drawers', r:[130, 270, 430, 630], set:'strip', say:'One little drawer is open. Inside is a strip of strange letters: H V F D S H.', note:'Strip from the card drawers: H V F D S H'},
    {id:'book', label:'the open book', r:[870, 640, 300, 110], open:'cw2'},
    {id:'clock', label:'the wall clock', hidden:true, r:[1370, 20, 250, 460], ink:'Every letter stepped\nFORWARD.\nStep them BACK.', set:'back', say:'Hidden by the clock: "Every letter stepped FORWARD. Step them BACK."', note:'Hidden by the clock: "Every letter stepped FORWARD. Step them BACK."'},
    {id:'desk', label:'the desk drawer', r:[480, 760, 1160, 280], need:'strip', needSay:'The desk drawer holds a wheel of letters. I need something to decode first.', open:'caesar'},
    {id:'clock2', r:[1370, 20, 250, 460], say:'Tick, tock. The clock is the only sound.'},
    {id:'vase', r:[1690, 300, 220, 370], say:'Fresh flowers. Somebody loves this office.'},
    {id:'chair', r:[840, 520, 290, 120], say:'A very grand chair. I will not sit in it. (I sat in it.)'}
  ]},
  {id:'clock', name:'Clock Tower', bg:'bg-clock', lock:'ALARM', intro:'The Clock Tower! Look at all those gears.', spots:[
    {id:'gears', label:'the gears', r:[40, 30, 580, 900], set:'stuck', say:'The gears will not turn. The winding key is missing! I heard something clatter down the floor grate.', note:'The clock needs its winding key. It fell down the floor grate.'},
    {id:'grate', label:'the floor grate', r:[1440, 960, 340, 110], need:'stuck', needSay:'A grate in the floor. Air is blowing through it.', cat:'vent', set:'grate', say:'The winding key is down in the vent. Krillan can squeeze in! (Tap the cat button.)'},
    {id:'gears2', label:'the gears', r:[40, 30, 580, 900], need:'c_vent', open:'hunt6'},
    {id:'face', label:'the clock window', hidden:true, r:[1220, 70, 540, 710], ink:'A=1  B=2  C=3\n... Z=26', set:'key', say:'Hidden on the clock face: "A=1, B=2, C=3 ... Z=26".', note:'Hidden on the clock face: A=1, B=2, C=3 ... Z=26'},
    {id:'face2', r:[1220, 70, 540, 710], say:'The town is asleep out there. We will be home soon, Krillan.'},
    {id:'lantern', r:[790, 30, 160, 270], say:'A warm old lantern.'}
  ]},
  {id:'study', name:'Secret Study', bg:'bg-study', lock:'MYSTERY', intro:'A secret study behind the bookshelf! Nobody has been here for years.', spots:[
    {id:'trunk', label:'the trunk', r:[1510, 660, 380, 310], set:'card', say:'The trunk holds a jumble card, but its four words have faded away. They must be hidden around the room. Use the BEAM!', note:'The trunk jumble needs four hidden words. Use the beam.'},
    {id:'w1', label:'the scroll on the desk', hidden:true, r:[1040, 440, 300, 150], ink:'MYREH', need:'card', set:'w1', say:'A hidden word on the scroll: MYREH.', note:'Hidden word: MYREH'},
    {id:'w2', label:'the telescope', hidden:true, r:[1540, 220, 290, 300], ink:'RATSS', need:'card', set:'w2', say:'A hidden word on the telescope: RATSS.', note:'Hidden word: RATSS'},
    {id:'w3', label:'the secret door', hidden:true, r:[400, 320, 340, 200], ink:'TUSEQ', need:'card', set:'w3', say:'A hidden word on the secret door: TUSEQ.', note:'Hidden word: TUSEQ'},
    {id:'w4', label:'the lantern', hidden:true, r:[90, 60, 220, 380], ink:'YVOIR', need:'card', set:'w4', say:'A hidden word by the lantern: YVOIR.', note:'Hidden word: YVOIR'},
    {id:'trunk2', label:'the trunk', r:[1510, 660, 380, 310], need:['w1', 'w2', 'w3', 'w4'], needSay:'I still need all four hidden words. (Turn on the BEAM and look around.)', open:'jum3'},
    {id:'tele', r:[1540, 220, 290, 440], say:'I can see the moon through the telescope.'},
    {id:'candles', r:[1400, 300, 120, 240], say:'The candles are still burning. Spooky... no, cosy. Definitely cosy.'}
  ]},
  {id:'hall', name:'Grand Hall', bg:'bg-hall', lock:'SUNBEAM', intro:'The Grand Hall! Those are the front doors. One last lock, Krillan.', spots:[
    {id:'floor', label:'the star in the floor', r:[620, 850, 740, 160], open:'hunt8'},
    {id:'lock', label:'the big padlock', r:[870, 470, 180, 180], say:'The last lock wants one more word. Seven letters.'},
    {id:'candle', r:[470, 250, 130, 320], say:'Candles for a midnight escape.'},
    {id:'candle2', r:[1320, 250, 130, 320], say:'Candles for a midnight escape.'},
    {id:'stairs', r:[0, 350, 330, 540], say:'The stairs lead back to the rooms we escaped.'}
  ]}
];

// Krillan's side-scrolling crawls. x in pixels along the tunnel; the key is at the far end and has to come back to the start.
var CATS = {
  under: {bg:'bg-undershelf', name:'Under the shelves', len:2300, things:[{k:'yarn', x:340}, {k:'books', x:620}, {k:'web', x:930}, {k:'bunny', x:1230, a:110}, {k:'books', x:1560}, {k:'web', x:1840}],
    done:'Krillan trots back with the little key in his mouth. Good cat! Now the crossword tin will open.', note:'Krillan fetched the key for the crossword tin.'},
  top: {bg:'bg-shelftop', name:'Along the shelf tops', len:2500, things:[{k:'books', x:420}, {k:'bunny', x:760, a:120}, {k:'web', x:1080}, {k:'yarn', x:1250}, {k:'books', x:1480}, {k:'bunny', x:1830, a:130}, {k:'web', x:2140}],
    done:'Krillan drops the tiny key at my feet. That will open the glass box on the left shelf!', note:'Krillan fetched the key for the glass case.'},
  vent: {bg:'bg-vent', name:'Inside the vent', len:2700, things:[{k:'web', x:420}, {k:'bunny', x:740, a:120}, {k:'books', x:1050}, {k:'switch', x:1300}, {k:'gate', x:1560}, {k:'yarn', x:1700}, {k:'bunny', x:1960, a:140}, {k:'web', x:2300}],
    done:'Krillan pops out of the grate with the winding key. Now the gears can turn!', note:'Krillan fetched the winding key.'}
};

// ---------- save ----------
var SAVE;
function fresh(){ return {un:1, done:[], f:{}, n:{}, pz:{}, bonus:0, intro:0}; }
try{ SAVE = JSON.parse(localStorage.getItem('megan-save')) || fresh(); }catch(e){ SAVE = fresh(); }
function save(){ try{ localStorage.setItem('megan-save', JSON.stringify(SAVE)); }catch(e){} }

// ---------- state ----------
var S = null, running = false, manual = false;
function R(){ return ROOMS[S.ri]; }
function F(){ return SAVE.f[S.ri] || (SAVE.f[S.ri] = {}); }
function has(n){ var f = F(); return Array.isArray(n) ? n.every(function(x){ return f[x]; }) : !!f[n]; }
function box(s){ return {x:s.r[0]/2, y:s.r[1]*H/1080, w:s.r[2]/2, h:s.r[3]*H/1080}; }
function mid(s){ var b = box(s); return {x:b.x + b.w/2, y:b.y + b.h/2}; }
function avail(s){ return !s.need || has(s.need); }
function done(s){ var f = F(); if(s.open) return !!f['p_' + s.open]; if(s.cat) return !!f['c_' + s.cat]; if(s.set) return !!f[s.set]; return true; }
function say(m, t, pose){ S.msg = m; S.msgT = t || 9; S.pose = pose || ''; }
function note(n){ if(!n) return; var a = SAVE.n[S.ri] || (SAVE.n[S.ri] = []); if(a.indexOf(n) < 0) a.push(n); }
function spark(x, y){ S.fx.push({x:x, y:y, t:0, d:.9}); }

function goto(i, replay){
  S = {mode:'room', ri:i, ov:null, msg:'', msgT:0, beam:false, ptr:{x:480, y:300}, hintT:0, fx:[], t:0, cat:null, won:0};
  if(replay || SAVE.done[i]){ SAVE.f[i] = {}; SAVE.n[i] = []; Object.keys(PUZ).forEach(function(k){ if(roomOf(k) === i) delete SAVE.pz[k]; }); }
  say(R().intro, 12); running = true; show(null); save();
}
function roomOf(pid){ for(var i = 0; i < ROOMS.length; i++) if(ROOMS[i].spots.some(function(s){ return s.open === pid; })) return i; return -1; }
function show(id){
  ['title', 'end'].forEach(function(k){ document.getElementById(k).classList.toggle('on', k === id); });
  document.getElementById('back').style.display = id === 'title' ? '' : 'none';
}
function menu(){
  running = false; var el = document.getElementById('rooms'); el.innerHTML = '';
  ROOMS.forEach(function(r, i){
    var b = document.createElement('button'), open = i < SAVE.un;
    b.className = 'lv' + (SAVE.done[i] ? ' done' : '') + (open ? '' : ' lock'); b.textContent = (i + 1) + '. ' + r.name + (open ? '' : ' \uD83D\uDD12');
    if(open) b.onclick = function(){ if(i === 0 && !SAVE.intro) story('intro'); else goto(i); };
    el.appendChild(b);
  });
  show('title');
}

// ---------- story ----------
var STORY = {
  intro: {art:'story-intro', bg:'bg-reading', pages:[
    'Megan curled up in the old library with a very good mystery. Krillan the cat purred on her lap, his little sun charm glinting.',
    'She read one more chapter. Then just one more. Outside the tall windows, the moon came up...',
    'CLUNK. The great doors swung shut and locked themselves. "Uh oh," said Megan. "Mrow," said Krillan.',
    'Every door in this library opens with a secret word. Find the clues, solve the puzzles and escape, room by room!'], next:function(){ SAVE.intro = 1; save(); goto(0); }},
  end: {art:'story-end', bg:'bg-hall', pages:[
    'S-U-N-B-E-A-M. The great padlock clicked, and the front doors swung open.',
    'The sun was just coming up. Megan walked down the library steps with her book under her arm and Krillan riding on her shoulder, his charm shining.',
    '"Best night ever," said Megan. "Same time next week?" Krillan was already asleep.'], next:function(){ finish(); }}
};
function story(k){ S = {mode:'story', st:STORY[k], pg:0, t:0, fx:[], ptr:{x:0, y:0}, ri:k === 'end' ? 7 : 0}; running = true; show(null); }
function finish(){
  running = false; document.getElementById('endT').textContent = 'You escaped the library!';
  document.getElementById('endP').textContent = 'Megan and Krillan are home in time for breakfast. Bonus words found along the way: ' + (SAVE.bonus || 0) + '.';
  show('end');
}
document.getElementById('endA').onclick = function(){ SAVE.intro = 0; story('intro'); };
document.getElementById('endB').onclick = menu;

// ---------- room: taps ----------
var HUD = [{k:'lock', x:916, ic:3, tip:'Lock'}, {k:'notes', x:852, ic:4, tip:'Notes'}, {k:'hint', x:788, ic:5, tip:'Hint'}, {k:'beam', x:724, ic:1, tip:'Beam'}, {k:'cat', x:660, ic:0, tip:'Cat'}], HY = 38, HR = 28;
function tapRoom(p){
  if(S.won){ if(S.won > 1) nextRoom(); return; }
  for(var i = 0; i < HUD.length; i++) if(Math.hypot(p.x - HUD[i].x, p.y - HY) < HR + 4) return hud(HUD[i].k);
  if(p.x < 110 && p.y < 54){ menu(); return; }
  var c = R().spots.filter(function(s){ var b = box(s); return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; });
  var a = c.filter(function(s){ return avail(s) && !done(s) && (!s.hidden || S.beam); })[0];
  if(a) return act(a);
  var b2 = c.filter(function(s){ return !avail(s) && !s.hidden; })[0];
  if(b2) return say(b2.needSay || 'Nothing useful here yet.');
  var d = c.filter(function(s){ return avail(s) && !s.hidden; }); d = d[d.length - 1];
  if(d){ if(d.open) return openPuzzle(d.open); return say(d.say || 'Nothing more here.'); }
  if(S.beam && c.some(function(s){ return s.hidden && avail(s) && done(s); })) return say('I already copied that hidden writing into my notes.');
}
function act(s){
  var f = F(), m = mid(s);
  if(s.cat){ f[s.set] = 1; say(s.say, 0, 'point'); spark(m.x, m.y); chime(); save(); return; }
  if(s.set && !f[s.set]){ f[s.set] = 1; spark(m.x, m.y); chime(); }
  if(s.open){ openPuzzle(s.open); save(); return; }
  note(s.note); say(s.say, 0, 'point'); save();
}
function hud(k){
  if(k === 'lock') return openLock();
  if(k === 'notes'){ S.ov = {k:'notes'}; if(S.ri === 7 && S.beam && has('p_hunt8')) shine(); return; }
  if(k === 'beam'){ S.beam = !S.beam; beep(S.beam ? 900 : 500, .12); say(S.beam ? "Krillan's charm shines a warm beam. Move it around (or tap) to look for hidden writing." : 'Beam off.', 6); return; }
  if(k === 'hint'){ hint(); S.pose = 'stuck'; return; }
  if(k === 'cat'){
    var s = R().spots.filter(function(x){ return x.cat; })[0], f = F();
    if(s && f[s.set] && !f['c_' + s.cat]) return startCat(s.cat);
    if(s && !f['c_' + s.cat]) return say('Krillan stretches and waits. First find a place only a cat can reach!');
    return say(['Krillan purrs.', 'Krillan rubs against my ankle.', 'Krillan bats at his sun charm.'][Math.floor(Math.random()*3)], 4);
  }
}
function shine(){ var f = F(); if(!f.shine){ f.shine = 1; note('The beam lit the first letter of each word in my notebook: S, U, N, B, E, A, M.'); chime(); save(); } }
function nextStep(){ return R().spots.filter(function(s){ return avail(s) && !done(s); })[0]; }
function hint(){
  if(S.hintT > 0) return say('The sun charm is still warming up... (' + Math.ceil(S.hintT) + ' seconds)', 3);
  S.hintT = 20; chime();
  var s = nextStep(), f = F();
  if(!s){
    if(S.ri === 7 && !f.shine) return say('Charm hint: open the notes (envelope button) while the BEAM is on.');
    return say('Charm hint: everything here is found. Open the door lock (key button). The word is in the notes!');
  }
  var m = mid(s); spark(m.x, m.y); S.fx.push({x:m.x, y:m.y, t:0, d:4, ring:1});
  if(s.hidden && !S.beam) return say('Charm hint: something is hidden near ' + s.label + '. Turn on the BEAM (sun button) and tap there.');
  if(s.cat && f[s.set]) return say('Charm hint: tap the cat button to send Krillan in.');
  say('Charm hint: take a look at ' + s.label + '.');
}
function glow(){   // 0, 1 or 2: how close the pointer is to something not found yet
  var d = 1e9; R().spots.forEach(function(s){ if(avail(s) && !done(s)){ var b = box(s), dx = Math.max(b.x - S.ptr.x, 0, S.ptr.x - b.x - b.w), dy = Math.max(b.y - S.ptr.y, 0, S.ptr.y - b.y - b.h); d = Math.min(d, Math.hypot(dx, dy)); } });
  return d < 30 ? 2 : d < 170 ? 1 : 0;
}

// ---------- overlays ----------
function pstate(id){ return SAVE.pz[id] || (SAVE.pz[id] = {}); }
function openPuzzle(id){
  var P = PUZ[id], st = pstate(id), o = {k:P.k, id:id, P:P, st:st, t:0};
  if(P.k === 'hunt'){ st.found = st.found || {}; st.bonus = st.bonus || []; o.path = []; o.flash = 0; }
  if(P.k === 'cw'){ st.rows = st.rows || P.rows.map(function(){ return ''; }); o.row = firstOpen(P.rows.map(function(r){ return r[0]; }), st.rows); }
  if(P.k === 'jum'){ st.rows = st.rows || P.w.map(function(){ return ''; }); st.fin = st.fin || ''; o.row = firstOpen(P.w.map(function(r){ return r[0]; }), st.rows); }
  if(P.k === 'route') o.sel = [];
  if(P.k === 'caesar') o.shift = st.shift || 0;
  S.ov = o;
}
function firstOpen(words, rows){ for(var i = 0; i < words.length; i++) if(rows[i] !== words[i]) return i; return words.length; }
function solved(id){
  var P = PUZ[id], f = F(); if(f['p_' + id]) return;
  f['p_' + id] = 1; note(P.note); S.ov.win = 1; S.ov.wt = 0; fanfare(); save();
}
function closeOv(){
  var o = S.ov; if(!o) return;
  if(o.k === 'spines') { solvedQuiet('spines'); }
  if(o.id && F()['p_' + o.id]) say(o.P.done, 12, 'aha');
  S.ov = null; save();
}
function solvedQuiet(id){ var f = F(); if(!f['p_' + id]){ f['p_' + id] = 1; note(PUZ[id].note); chime(); } }
function openLock(){ S.ov = {k:'lock', typed:'', bad:0, t:0}; }
function nextRoom(){ if(S.ri + 1 < ROOMS.length) goto(S.ri + 1); else story('end'); }

var KB = ['QWERTYUIOP', 'ASDFGHJKL', '<ZXCVBNM>'], KY = 404, KW = 44, KH = 40, KG = 4;
function kbKeys(){
  var out = []; KB.forEach(function(row, r){
    var ws = row.split('').map(function(c){ return c === '<' || c === '>' ? 70 : KW; }), tot = ws.reduce(function(a, b){ return a + b + KG; }, -KG), x = (W - tot)/2;
    row.split('').forEach(function(c, i){ out.push({c:c === '<' ? 'BACK' : c === '>' ? 'OK' : c, x:x, y:KY + r*(KH + KG), w:ws[i], h:KH}); x += ws[i] + KG; });
  }); return out;
}
var KEYS = kbKeys();
function drawKb(){
  KEYS.forEach(function(k){
    g.fillStyle = k.c === 'OK' ? '#4f7a46' : k.c === 'BACK' ? '#a8542a' : '#fff6de'; rr(k.x, k.y, k.w, k.h, 8); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    txt(k.c === 'BACK' ? '\u232B' : k.c, k.x + k.w/2, k.y + k.h/2 + 1, k.c.length > 1 ? 18 : 22, k.c.length > 1 ? '#fff' : INK);
  });
}
function kbHit(p){ for(var i = 0; i < KEYS.length; i++){ var k = KEYS[i]; if(p.x >= k.x - 2 && p.x <= k.x + k.w + 2 && p.y >= k.y - 2 && p.y <= k.y + k.h + 2) return k.c; } return null; }

var CLOSE = {x:884, y:58, r:22}, HINTB = {x:800, y:58, w:96, h:34};
function ovDown(p){
  var o = S.ov;
  if(Math.hypot(p.x - CLOSE.x, p.y - CLOSE.y) < CLOSE.r + 6) return closeOv();
  if(o.win){ if(o.wt > .5) closeOv(); return; }
  if(o.id && Math.abs(p.x - HINTB.x) < HINTB.w/2 && Math.abs(p.y - HINTB.y) < HINTB.h/2) return ovHint();
  var k = kbHit(p);
  if(o.k === 'lock' || o.k === 'cw' || o.k === 'jum'){ if(k) return ovKey(k); }
  if(o.k === 'hunt') return huntDown(p);
  if(o.k === 'cw'){ var r = Math.floor((p.y - CW.y)/CW.s); if(r >= 0 && r < o.P.rows.length && p.y < CW.y + o.P.rows.length*CW.s) o.row = r; return; }
  if(o.k === 'jum'){ var r2 = Math.floor((p.y - JM.y)/JM.s); if(r2 >= 0 && r2 <= o.P.w.length && p.y < KY - 6){ if(r2 < o.P.w.length || jumReady(o)) o.row = r2; } return; }
  if(o.k === 'route') return routeDown(p);
  if(o.k === 'caesar'){
    if(Math.hypot(p.x - 330, p.y - 250) < 34) o.shift = (o.shift + 25) % 26; else if(Math.hypot(p.x - 630, p.y - 250) < 34) o.shift = (o.shift + 1) % 26; else return;
    beep(500 + o.shift*20, .06); o.st.shift = o.shift; if(o.shift === o.P.shift) solved(o.id); return;
  }
  if(o.k === 'notes' && S.ri === 7 && has('p_hunt8') && Math.abs(p.x - 480) < 110 && Math.abs(p.y - 500) < 24){ S.beam = !S.beam; beep(S.beam ? 900 : 500, .12); if(S.beam) shine(); }
}
function ovKey(c){
  var o = S.ov; if(!o || o.win) return;
  if(o.k === 'lock'){
    var w = R().lock; if(o.bad > 0) return;
    if(c === 'BACK') o.typed = o.typed.slice(0, -1); else if(c.length === 1 && o.typed.length < w.length){ o.typed += c; beep(520, .04); }
    if(o.typed.length === w.length && (c === 'OK' || c.length === 1)){
      if(o.typed === w){ S.ov = null; SAVE.done[S.ri] = 1; SAVE.un = Math.max(SAVE.un, Math.min(ROOMS.length, S.ri + 2)); S.won = 1; S.wt = 0; fanfare(); save(); }
      else { o.bad = .7; buzz(); }
    }
    return;
  }
  if(o.k === 'cw' || o.k === 'jum'){
    var words = o.k === 'cw' ? o.P.rows.map(function(r){ return r[0]; }) : o.P.w.map(function(r){ return r[0]; }), st = o.st;
    if(o.k === 'jum' && o.row === words.length){   // final answer
      if(c === 'BACK') st.fin = st.fin.slice(0, -1); else if(c.length === 1 && st.fin.length < o.P.f.length){ st.fin += c; beep(520, .04); }
      if(st.fin.length === o.P.f.length){ if(st.fin === o.P.f) solved(o.id); else { buzz(); o.badT = .7; } }
      return;
    }
    if(o.row >= words.length) return;
    var w2 = words[o.row]; if(st.rows[o.row] === w2) return;
    if(c === 'BACK') st.rows[o.row] = st.rows[o.row].slice(0, -1);
    else if(c.length === 1){ if(st.rows[o.row].length >= w2.length) st.rows[o.row] = ''; st.rows[o.row] += c; beep(520, .04); }
    if(st.rows[o.row] === w2){
      chime(); var n = firstOpen(words, st.rows);
      if(o.k === 'cw'){ if(n === words.length) solved(o.id); else o.row = n; }
      else o.row = n;   // n === words.length means the final answer row
    } else if(st.rows[o.row].length === w2.length) buzz();
  }
}
function jumReady(o){ return firstOpen(o.P.w.map(function(r){ return r[0]; }), o.st.rows) === o.P.w.length; }
function jumCircled(P){ var s = ''; P.w.forEach(function(r){ r[2].forEach(function(i){ s += r[0][i]; }); }); return s; }
function ovHint(){
  var o = S.ov, P = o.P;
  if(S.hintT > 0){ o.tip = 'The charm is warming up... ' + Math.ceil(S.hintT) + 's'; o.tipT = 2.5; return; }
  S.hintT = 20; chime(); o.tipT = 7;
  if(o.k === 'hunt'){ var t = P.t.filter(function(w){ return !o.st.found[w]; })[0]; if(!t){ o.tip = 'All found!'; return; } var path = tracePath(P.g, t); o.flash = 3; o.flashCell = path[0]; o.tip = 'The glowing tile starts a ' + t.length + '-letter word: ' + t[0] + '...'; }
  else if(o.k === 'cw'){ if(o.row < P.rows.length){ var w = P.rows[o.row][0], cur = o.st.rows[o.row]; var n = 0; while(n < cur.length && cur[n] === w[n]) n++; o.st.rows[o.row] = w.slice(0, n + 1); if(o.st.rows[o.row] === w) ovKeyDone(o); o.tip = 'The charm writes in a letter.'; } }
  else if(o.k === 'jum'){
    if(o.row < P.w.length){ var w3 = P.w[o.row][0], c3 = o.st.rows[o.row], n3 = 0; while(n3 < c3.length && c3[n3] === w3[n3]) n3++; o.st.rows[o.row] = w3.slice(0, n3 + 1); if(o.st.rows[o.row] === w3) ovKeyDone(o); o.tip = 'The charm writes in a letter.'; }
    else o.tip = 'The answer starts with ' + P.f[0] + ' and ends with ' + P.f[P.f.length - 1] + '.';
  }
  else if(o.k === 'route'){ o.tip = has('dir') ? 'North is up, east is right. Count squares from the star, and tap each square you land on.' : 'The directions are hidden on the wall map. Close this and use the BEAM.'; }
  else if(o.k === 'caesar'){ o.tip = has('p_cw2') ? 'Step back by the crossword number: THREE.' : 'How many steps? The crossword in the open book has the number.'; }
  else if(o.k === 'spines'){ o.tip = 'Read only the BROWN books, left to right. Take the first letter of each title.'; }
}
function ovKeyDone(o){ chime(); var words = o.k === 'cw' ? o.P.rows.map(function(r){ return r[0]; }) : o.P.w.map(function(r){ return r[0]; }), n = firstOpen(words, o.st.rows); if(o.k === 'cw' && n === words.length) solved(o.id); else o.row = n; }

// word hunt
var HT = {x:64, y:92, s:330};
function hcell(i){ var c = i % 4, r = (i - c)/4; return {x:HT.x + HT.s*(.2 + .2*c), y:HT.y + HT.s*(.2 + .2*r)}; }
function hpick(p){ for(var i = 0; i < 16; i++){ var c = hcell(i); if(Math.hypot(p.x - c.x, p.y - c.y) < 27) return i; } return -1; }
function adj(a, b){ return a !== b && Math.abs((a % 4) - (b % 4)) <= 1 && Math.abs(Math.floor(a/4) - Math.floor(b/4)) <= 1; }
function huntDown(p){ var o = S.ov, i = hpick(p); if(i < 0) return; o.path = [i]; o.drag = true; beep(500, .04); }
function huntMove(p){
  var o = S.ov, i = hpick(p); if(i < 0 || !o.drag) return; var n = o.path.length;
  if(n > 1 && o.path[n - 2] === i){ o.path.pop(); return; }
  if(o.path.indexOf(i) < 0 && adj(o.path[n - 1], i)){ o.path.push(i); beep(500 + o.path.length*40, .04); }
}
function huntUp(){
  var o = S.ov; if(!o || o.k !== 'hunt' || !o.drag) return; o.drag = false;
  var w = o.path.map(function(i){ return o.P.g[i]; }).join(''), st = o.st; o.path = [];
  if(w.length < 3){ if(w.length) o.tip = 'Drag across touching letters to make a word.', o.tipT = 3; return; }
  if(o.P.t.indexOf(w) >= 0){ if(st.found[w]){ o.tip = 'Already found!'; o.tipT = 2; return; } st.found[w] = 1; chime(); o.tip = w + '! That is one of the words.'; o.tipT = 3; if(o.P.t.every(function(t){ return st.found[t]; })) solved(o.id); save(); return; }
  if(WORDS.has(w.toLowerCase())){ if(st.bonus.indexOf(w) >= 0){ o.tip = 'Already found!'; o.tipT = 2; return; } st.bonus.push(w); SAVE.bonus = (SAVE.bonus || 0) + 1; beep(700, .1); o.tip = 'Bonus word: ' + w + '!'; o.tipT = 3; save(); return; }
  buzz(); o.tip = '"' + w + '" is not in my dictionary.'; o.tipT = 3;
}
function tracePath(grid, w){   // cells that spell w, or null
  var res = null;
  function go(i, k, used){ if(grid[i] !== w[k]) return false; used.push(i); if(k === w.length - 1){ res = used.slice(); return true; } for(var j = 0; j < 16; j++) if(used.indexOf(j) < 0 && adj(i, j) && go(j, k + 1, used)) return true; used.pop(); return false; }
  for(var i = 0; i < 16 && !res; i++) go(i, 0, []);
  return res;
}
// letter chart
var RT = {x:96, y:122, s:58};
function routeDown(p){
  var o = S.ov, c = Math.floor((p.x - RT.x)/RT.s), r = Math.floor((p.y - RT.y)/RT.s);
  if(Math.abs(p.x - 700) < 70 && Math.abs(p.y - 360) < 22){ o.sel = []; return; }
  if(c < 0 || c > 4 || r < 0 || r > 4) return;
  if(o.P.rows[r][c] === '*'){ o.sel = []; beep(440, .05); return; }
  o.sel.push([r, c]); beep(500 + o.sel.length*50, .05);
  if(o.sel.length === o.P.path.length){
    if(o.sel.every(function(s, i){ return s[0] === o.P.path[i][0] && s[1] === o.P.path[i][1]; })) solved(o.id);
    else { buzz(); o.tip = 'That path does not spell a word. Start again from the star.'; o.tipT = 4; o.sel = []; }
  }
}
var CW = {x:60, y:84, s:42}, JM = {x:60, y:84, s:60};

// ---------- Krillan's crawl ----------
var GROUND = 420, CBT = [{k:'l', x:70, y:492, r:42, s:'\u25C0'}, {k:'r', x:172, y:492, r:42, s:'\u25B6'}, {k:'d', x:690, y:500, r:38, s:'DUCK'}, {k:'s', x:792, y:500, r:38, s:'PAW'}, {k:'j', x:894, y:492, r:42, s:'JUMP'}];
function startCat(id){
  var D = CATS[id];
  S.cat = {id:id, D:D, x:70, y:0, vy:0, dir:1, sw:0, sneeze:0, carry:false, cam:0, keys:{}, ptrs:{}, t:0, nap:0, fin:0, yarn:0, msg:'Fetch the key at the far end and bring it back! Jump or paw the books, duck under cobwebs, and mind the dust bunnies.', msgT:8,
    things:D.things.map(function(t){ return {k:t.k, x:t.x, x0:t.x, a:t.a || 0, off:false, ph:Math.random()*6}; })};
  S.mode = 'cat'; S.ov = null; beep(700, .15, 'triangle', .06, 1000);
}
function catKey(k, on){ var c = S.cat; if(!c || c.nap > 0 || c.fin > 0) return; if(k === 'j'){ if(on && c.y === 0){ c.vy = 640; beep(600, .12, 'sine', .05, 900); } return; } if(k === 's'){ if(on && c.sw <= 0){ c.sw = .35; beep(300, .08, 'square', .04); swipe(); } return; } c.keys[k] = on; }
function swipe(){ var c = S.cat; c.things.forEach(function(t){ if(t.off) return; var dx = (t.x - c.x)*c.dir; if(dx > -20 && dx < 110 && (t.k === 'books' || t.k === 'bunny')){ t.off = true; S.fx.push({x:t.x, y:GROUND - 30, t:0, d:.6, puff:1, world:1}); beep(t.k === 'books' ? 140 : 800, .12, 'square', .05); } }); }
function catUpdate(dt){
  var c = S.cat, D = c.D; c.t += dt; if(c.msgT > 0) c.msgT -= dt;
  if(c.fin > 0){ c.fin += dt; if(c.fin > 1.4){ var f = F(); f['c_' + c.id] = 1; note(D.note); S.mode = 'room'; S.cat = null; say(D.done, 12, 'key'); fanfare(); save(); } return; }
  if(c.nap > 0){ c.nap -= dt; if(c.nap <= 0) startCat(c.id); return; }
  var duck = !!c.keys.d && c.y === 0, sp = (duck ? 130 : 240)*((c.keys.r ? 1 : 0) - (c.keys.l ? 1 : 0)), ox = c.x;
  if(sp) c.dir = sp > 0 ? 1 : -1; c.duck = duck; c.moving = !!sp;
  c.x = Math.max(40, Math.min(D.len - 40, c.x + sp*dt));
  if(c.y > 0 || c.vy > 0){ c.vy -= 1500*dt; c.y += c.vy*dt; if(c.y <= 0){ c.y = 0; c.vy = 0; } }
  if(c.sw > 0) c.sw -= dt;
  var gateOpen = c.things.some(function(t){ return t.k === 'switch' && t.off; });
  c.things.forEach(function(t){
    if(t.k === 'bunny' && !t.off) t.x = t.x0 + Math.sin(c.t*1.1 + t.ph)*t.a;
    if(t.off && t.k !== 'switch') return;
    var dx = Math.abs(t.x - c.x);
    if(t.k === 'yarn' && dx < 40 && c.y < 60){ t.off = true; c.yarn++; chime(); c.msg = 'A ball of wool! Krillan is delighted.'; c.msgT = 3; }
    if(t.k === 'books' && dx < 46 && c.y < 58){ c.x = ox; c.msg = 'Books in the way! JUMP over them or knock them down with PAW.'; c.msgT = 3; }
    if(t.k === 'web' && dx < 40 && !duck){ c.x = ox; c.msg = 'A low cobweb. Hold DUCK to crawl under it.'; c.msgT = 3; }
    if(t.k === 'gate' && dx < 40 && !gateOpen){ c.x = ox; c.msg = 'A grate blocks the vent. Step on the button behind you!'; c.msgT = 3; }
    if(t.k === 'switch' && !t.off && dx < 34 && c.y < 10){ t.off = true; chime(); c.msg = 'Click! The grate slides open.'; c.msgT = 3; }
    if(t.k === 'bunny' && dx < 46 && c.y < 46){
      c.sneeze++; c.x = Math.max(40, Math.min(D.len - 40, c.x - Math.sign(t.x - c.x || 1)*130)); beep(900, .2, 'sawtooth', .05, 300); S.fx.push({x:c.x, y:GROUND - 40, t:0, d:.6, puff:1, world:1});
      if(c.sneeze >= 3){ c.nap = 2.2; c.msg = 'Achoo! Too much dust. Krillan needs a little nap... then he will try again.'; c.msgT = 3; }
      else { c.msg = 'Achoo! A dust bunny. Jump over it or shoo it with PAW. (Sneezes: ' + c.sneeze + ' of 3)'; c.msgT = 3; }
    }
  });
  if(!c.carry && c.x > D.len - 110){ c.carry = true; fanfare(); c.msg = 'Got the key! Now carry it all the way back.'; c.msgT = 4; }
  if(c.carry && c.x < 80) c.fin = .01;
  c.cam = Math.max(0, Math.min(D.len - W, c.x - W*.4));
}
function catDown(p, id){
  var c = S.cat; if(p.x > 852 && p.y < 60){ S.mode = 'room'; S.cat = null; say('Krillan came back. We can try again any time.'); return; }
  for(var i = 0; i < CBT.length; i++){ var b = CBT[i]; if(Math.hypot(p.x - b.x, p.y - b.y) < b.r + 10){ c.ptrs[id] = b.k; catKey(b.k, true); return; } }
}
function catUp(id){ var c = S.cat; if(!c) return; var k = c.ptrs[id]; if(k){ delete c.ptrs[id]; catKey(k, false); } }

// ---------- update ----------
function update(dt){
  S.t += dt; S.fx.forEach(function(f){ f.t += dt; }); S.fx = S.fx.filter(function(f){ return f.t < f.d; });
  if(S.mode === 'story') return;
  if(S.hintT > 0) S.hintT -= dt; if(S.msgT > 0) S.msgT -= dt;
  if(S.mode === 'cat') return catUpdate(dt);
  if(S.won){ S.wt += dt; if(S.wt > .8) S.won = 2; }
  var o = S.ov; if(o){ o.t += dt; if(o.bad > 0){ o.bad -= dt; if(o.bad <= 0) o.typed = ''; } if(o.tipT > 0) o.tipT -= dt; if(o.flash > 0) o.flash -= dt; if(o.win) o.wt += dt; if(o.badT > 0){ o.badT -= dt; if(o.badT <= 0) o.st.fin = ''; } }
}

// ---------- drawing ----------
function megan(x, y, s, mood, flip){   // Megan, feet at x,y. mood: '', look, think, point, write, aha, key, door, walk
  var hh = 190*s, sv = {write:0, aha:1, key:2, door:3}[mood];
  if(mood === 'walk' && cell('megan-walk', Math.floor(S.t*7) % 4, x, y, hh, flip)) return;
  if(sv != null && cell('megan-solve', sv, x, y, hh, flip)) return;
  if(cell('megan-idle', {look:1, think:2, point:3}[mood] || 0, x, y, hh, flip)) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = INK;
  g.fillStyle = '#3d5a80'; rr(-20, -78, 17, 74, 6); g.fill(); g.stroke(); rr(3, -78, 17, 74, 6); g.fill(); g.stroke();          // jeans
  g.fillStyle = '#6b3f22'; rr(-24, -10, 22, 10, 5); g.fill(); g.stroke(); rr(2, -10, 22, 10, 5); g.fill(); g.stroke();          // shoes
  g.fillStyle = '#2f8f83'; rr(-27, -140, 54, 70, 14); g.fill(); g.stroke();                                                       // cardigan
  g.fillStyle = '#fff6de'; g.beginPath(); g.moveTo(-8, -140); g.lineTo(8, -140); g.lineTo(0, -108); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#7a4a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, -138); g.lineTo(24, -84); g.stroke();                    // bag strap
  g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#a8642c'; rr(14, -92, 30, 28, 6); g.fill(); g.stroke();                    // book bag
  g.fillStyle = '#2f8f83'; rr(-38, -134, 14, 50, 7); g.fill(); g.stroke();                                                         // arm
  g.fillStyle = '#a8442c'; rr(-48, -98, 26, 20, 3); g.fill(); g.stroke();                                                          // book
  g.fillStyle = '#6b3f22'; g.beginPath(); g.arc(0, -160, 27, 0, 7); g.fill(); g.stroke(); rr(-27, -164, 54, 50, 12); g.fill(); g.stroke();   // hair
  g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(0, -158, 21, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6b3f22'; g.beginPath(); g.arc(0, -165, 22, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-8, -155, 2.6, 0, 7); g.arc(8, -155, 2.6, 0, 7); g.fill();
  g.lineWidth = 2.5; g.beginPath(); if(mood === 'think') g.arc(1, -148, 4, 0, 7); else g.arc(0, -151, 8, .3, Math.PI - .3); g.stroke();
  g.restore();
}
function catPic(x, y, c){   // Krillan in the crawl, feet at x,y
  var fl = c.dir < 0, ok;
  if(c.nap > 0) ok = cell('krillan-moves', 5, x, y, 62, fl);
  else if(c.sw > 0) ok = cell('krillan-moves', 3, x, y, 100, fl);
  else if(c.y > 0) ok = cell('krillan-moves', 2, x, y - c.y, 76, fl);
  else if(c.duck) ok = cell('krillan-moves', 1, x, y, 46, fl);
  else if(c.carry) ok = cell('krillan-moves', 4, x, y - (c.moving ? Math.abs(Math.sin(c.t*12))*4 : 0), 92, fl);
  else ok = cell('krillan-walk', c.moving ? Math.floor(c.t*9) % 4 : 0, x, y, 100, fl);
  if(ok) return;
  g.save(); g.translate(x, y - c.y); if(fl) g.scale(-1, 1); g.fillStyle = '#e8862a'; g.strokeStyle = INK; g.lineWidth = 3;
  var hh = c.duck ? 30 : 46; g.beginPath(); g.ellipse(0, -hh/2 - 6, 42, hh/2, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(36, -hh - 4, 18, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(26, -hh - 18); g.lineTo(30, -hh - 36); g.lineTo(40, -hh - 20); g.fill(); g.stroke();
  g.strokeStyle = '#e8862a'; g.lineWidth = 9; g.beginPath(); g.moveTo(-40, -hh/2 - 8); g.quadraticCurveTo(-66, -hh - 20, -52, -hh - 40); g.stroke();
  g.fillStyle = '#3f8a3a'; g.fillRect(22, -hh + 10, 20, 6); g.restore();
}
function icon(i, x, y, r, on){
  g.save(); if(on){ g.shadowColor = GOLD; g.shadowBlur = 18; }
  if(!cellBox('icons', i, x, y, r*2, r*2)){ g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#1f4a44'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c89a3a'; g.stroke(); txt(['CAT', 'SUN', '', 'KEY', 'NOTE', '?'][i], x, y, 12, GOLD); }
  g.restore();
}
function tile(ch, x, y, s, col, ring){   // a letter tile centred on x,y
  if(img['letter-tile'] && !col) g.drawImage(img['letter-tile'], x - s/2, y - s/2, s, s);
  else { g.fillStyle = col || '#f6dfa6'; rr(x - s/2, y - s/2, s, s, s*.18); g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a4a1c'; g.stroke(); }
  if(ring){ g.beginPath(); g.arc(x, y, s*.42, 0, 7); g.lineWidth = 3; g.strokeStyle = '#d0902a'; g.stroke(); }
  if(ch) txt(ch, x, y + 1, s*.56, INK, 'center', SERIF);
}
function slot(ch, x, y, s, state, ring){   // an answer square: state 0 empty/typing, 1 right, 2 wrong, 3 gold
  g.fillStyle = state === 1 ? '#cfe8b8' : state === 2 ? '#f0b8a8' : state === 3 ? '#ffe08a' : '#fffaf0'; rr(x - s/2 + 1, y - s/2 + 1, s - 2, s - 2, 5); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  if(ring){ g.beginPath(); g.arc(x, y, s*.44, 0, 7); g.lineWidth = 3; g.strokeStyle = '#d0902a'; g.stroke(); }
  if(ch) txt(ch, x, y + 1, s*.58, INK, 'center', SERIF);
}
function panel(title){
  g.fillStyle = 'rgba(20,10,4,.72)'; g.fillRect(0, 0, W, H);
  if(img.paper){ g.save(); g.translate(480, 280); g.rotate(-Math.PI/2); g.drawImage(img.paper, -272, -470, 544, 940); g.restore(); }
  else { g.fillStyle = '#f3e2b8'; rr(24, 16, 912, 528, 18); g.fill(); g.lineWidth = 5; g.strokeStyle = '#7a4a1c'; g.stroke(); }
  txt(title, 70, 58, 26, INK, 'left', SERIF);
  g.beginPath(); g.arc(CLOSE.x, CLOSE.y, CLOSE.r, 0, 7); g.fillStyle = '#a8442c'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt('\u2715', CLOSE.x, CLOSE.y + 1, 22, '#fff');
}
function hintBtn(){
  var rdy = S.hintT <= 0; g.fillStyle = rdy ? '#e0a83a' : '#b8a88a'; rr(HINTB.x - HINTB.w/2, HINTB.y - HINTB.h/2, HINTB.w, HINTB.h, 17); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  txt(rdy ? '\u2600 Hint' : 'Hint ' + Math.ceil(S.hintT) + 's', HINTB.x, HINTB.y + 1, 17, INK);
}
function tipLine(o, y, dflt){ var s = o.tipT > 0 ? o.tip : dflt; if(s) wrap(s, 480, y, 820, 20, 17, o.tipT > 0 ? '#8a3a12' : INK, 'center'); }

function drawOv(){
  var o = S.ov, P = o.P, i, j;
  if(o.k === 'lock'){
    var w = R().lock, n = w.length, s = Math.min(64, 620/n), x0 = 480 - n*s/2 + s/2, sh = o.bad > 0 ? Math.sin(o.t*60)*8 : 0;
    panel('The door lock');
    cellBox('items', 6, 480, 150, 130, 130); cellBox('megan-faces', o.bad > 0 ? 1 : 0, 330, 150, 110, 120);
    for(i = 0; i < n; i++) slot(o.typed[i] || '', x0 + i*s + sh, 270, s, o.bad > 0 ? 2 : 0);
    wrap(o.bad > 0 ? 'The lock rattles. That is not the word.' : 'This door opens with a ' + n + '-letter word. Solve the puzzles in this room to find it. (The notes button keeps every clue.)', 480, 336, 780, 22, 17, o.bad > 0 ? '#8a3a12' : INK, 'center');
    drawKb(); return;
  }
  if(o.k === 'notes'){
    panel('My notebook: ' + R().name);
    var y = 100, notes = SAVE.n[S.ri] || [];
    var nw = cell('megan-solve', 0, 852, 530, 150) ? 716 : 780;   // Megan writing in her notebook, kept clear of the words
    if(!notes.length) wrap('Nothing yet. Tap around the room to search for clues.', 80, y, nw, 22, 17, INK), y += 30;
    notes.slice(-9).forEach(function(t){ g.fillStyle = '#a8542a'; g.beginPath(); g.arc(78, y, 4, 0, 7); g.fill(); y += wrap(t, 92, y, nw, 21, 16, INK, 'left', UI, false)*21 + 7; });
    var ws = ROOMS.filter(function(r, k){ return SAVE.done[k] && k < 7; }).map(function(r){ return r.lock; });
    if(ws.length){
      var lit = S.ri === 7 && has('shine') && S.beam;
      txt('Words that opened doors:', 80, 440, 17, '#7a4a1c', 'left');
      var x = 80; ws.forEach(function(wd){ g.font = 'bold 19px ' + SERIF; var fw = g.measureText(wd[0]).width, tw = g.measureText(wd).width;
        if(lit){ g.save(); g.shadowColor = '#ffb020'; g.shadowBlur = 16; g.fillStyle = '#ffd040'; g.beginPath(); g.arc(x + fw/2, 468, 15, 0, 7); g.fill(); g.restore(); }
        txt(wd[0], x, 468, 19, lit ? '#8a3a00' : INK, 'left', SERIF); txt(wd.slice(1), x + fw, 468, 19, INK, 'left', SERIF, lit ? false : true); x += tw + 22; });
      if(S.ri === 7 && has('p_hunt8')){ g.fillStyle = S.beam ? '#ffd040' : '#e0c890'; rr(370, 478, 220, 44, 22); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt(S.beam ? '\u2600 Beam is ON' : '\u2600 Turn on the beam', 480, 501, 17, INK); }
    }
    return;
  }
  panel(P.title); hintBtn();
  if(o.k === 'hunt'){
    var st = o.st;
    if(img['cube-tray']) g.drawImage(img['cube-tray'], HT.x, HT.y, HT.s, HT.s); else { g.fillStyle = '#8a5a2a'; rr(HT.x, HT.y, HT.s, HT.s, 16); g.fill(); }
    if(o.path.length > 1){ g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,208,64,.75)'; g.beginPath(); o.path.forEach(function(k, q){ var c = hcell(k); if(q) g.lineTo(c.x, c.y); else g.moveTo(c.x, c.y); }); g.stroke(); }
    for(i = 0; i < 16; i++){ var c = hcell(i), on = o.path.indexOf(i) >= 0, fl = o.flash > 0 && o.flashCell === i && Math.sin(o.t*10) > 0;
      if(on || fl){ g.save(); g.shadowColor = '#ffb020'; g.shadowBlur = 18; tile(P.g[i], c.x, c.y, 60); g.restore(); } else tile(P.g[i], c.x, c.y, 56); }
    var cur = o.path.map(function(k){ return P.g[k]; }).join('');
    txt(cur || 'Drag across touching letters', 660, 110, cur ? 34 : 18, cur ? '#8a3a12' : '#7a5a3a', 'center', SERIF);
    txt('Find these words:', 450, 160, 18, '#7a4a1c', 'left');
    P.t.forEach(function(t, q){ var yy = 194 + q*38, f = st.found[t]; txt(P.clue[q], 450, yy, 17, INK, 'left', UI, false); for(j = 0; j < t.length; j++) slot(f ? t[j] : '', 716 + j*32, yy, 30, f ? 1 : 0); });
    var by = 194 + P.t.length*38 + 8; txt('Bonus words: ' + st.bonus.length, 450, by, 17, '#7a4a1c', 'left');
    wrap(st.bonus.slice(-14).join('  '), 450, by + 26, 430, 20, 15, INK, 'left', UI, false);
    tipLine(o, 462, 'Any real word of 3 letters or more counts as a bonus.');
  }
  if(o.k === 'cw'){
    var rows = P.rows, mx = Math.max.apply(null, rows.map(function(r){ return r[1]; }));
    rows.forEach(function(r, q){
      var off = mx - r[1], yy = CW.y + q*CW.s + CW.s/2, typed = o.st.rows[q], right = typed === r[0], act = o.row === q;
      if(act){ g.fillStyle = 'rgba(255,208,64,.35)'; rr(CW.x - 30, yy - CW.s/2 + 1, 880, CW.s - 2, 8); g.fill(); }
      txt(String(q + 1), CW.x - 14, yy, 15, '#7a4a1c');
      for(j = 0; j < r[0].length; j++) slot(typed[j] || '', CW.x + 22 + (off + j)*40, yy, 38, right ? (j === r[1] ? 3 : 1) : (typed.length === r[0].length ? 2 : (j === r[1] ? 3 : 0)));
      txt(r[2] + ' (' + r[0].length + ')', 470, yy, 17, INK, 'left', UI, act);
    });
    tipLine(o, 386, 'Tap a row, then type. The gold squares, top to bottom, are the answer.');
    drawKb();
  }
  if(o.k === 'jum'){
    var done2 = jumReady(o);
    P.w.forEach(function(r, q){
      var yy = JM.y + q*JM.s + JM.s/2, typed = o.st.rows[q], right = typed === r[0], act = o.row === q;
      if(act){ g.fillStyle = 'rgba(255,208,64,.35)'; rr(JM.x - 14, yy - JM.s/2 + 3, 850, JM.s - 6, 8); g.fill(); }
      for(j = 0; j < r[1].length; j++) tile(r[1][j], JM.x + 30 + j*46, yy, 44);
      txt('\u2192', 420, yy, 30, '#7a4a1c');
      for(j = 0; j < r[0].length; j++) slot(typed[j] || '', 500 + j*46, yy, 44, right ? 1 : (typed.length === r[0].length ? 2 : 0), r[2].indexOf(j) >= 0);
    });
    var fy = JM.y + P.w.length*JM.s + 30, circ = jumCircled(P), actF = o.row === P.w.length;
    if(actF){ g.fillStyle = 'rgba(255,208,64,.35)'; rr(JM.x - 14, fy - 27, 850, 54, 8); g.fill(); }
    txt(P.clue + ':', JM.x, fy - 12, 16, INK, 'left'); txt(done2 ? 'Circled letters: ' + circ.split('').join(' ') : 'Unscramble all four words first.', JM.x, fy + 11, 15, '#7a4a1c', 'left', UI, false);
    var fs = Math.min(44, 300/P.f.length); for(j = 0; j < P.f.length; j++) slot(o.st.fin[j] || '', 900 - (P.f.length - j)*fs + fs/2 - 20, fy, fs, o.badT > 0 ? 2 : (o.win ? 1 : 3));
    if(o.tipT > 0) tipLine(o, 392, '');
    drawKb();
  }
  if(o.k === 'route'){
    g.fillStyle = '#fff6de'; rr(RT.x - 10, RT.y - 10, RT.s*5 + 20, RT.s*5 + 20, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = '#7a4a1c'; g.stroke();
    for(i = 0; i < 5; i++) for(j = 0; j < 5; j++){
      var ch = P.rows[i][j], cx = RT.x + j*RT.s + RT.s/2, cy = RT.y + i*RT.s + RT.s/2, q2 = -1; o.sel.forEach(function(s2, k){ if(s2[0] === i && s2[1] === j) q2 = k; });
      g.fillStyle = q2 >= 0 || (o.win && P.path.some(function(pp){ return pp[0] === i && pp[1] === j; })) ? '#ffd86a' : (i + j) % 2 ? '#f0dcae' : '#f8ebc8'; g.fillRect(cx - RT.s/2, cy - RT.s/2, RT.s, RT.s); g.lineWidth = 1; g.strokeStyle = '#b8935a'; g.strokeRect(cx - RT.s/2, cy - RT.s/2, RT.s, RT.s);
      if(ch === '*'){ if(!cellBox('fx', 0, cx, cy, 46, 46)) txt('\u2605', cx, cy, 34, '#d0902a'); } else txt(ch, cx, cy + 1, 30, INK, 'center', SERIF);
    }
    txt('N', RT.x + RT.s*2.5, RT.y - 24, 18, '#a8442c'); txt('\u2191', RT.x + RT.s*2.5 + 18, RT.y - 25, 18, '#a8442c');
    wrap(has('dir') ? 'Directions from the wall map:\nStart on the star. North 2, East 3, North 2, West 2, South 3.\n\nTap each square you land on.' : 'A chart of letters with a star. I need directions! One corner of the wall map looked blank... (close this and use the BEAM)', 440, 130, 440, 24, 18, INK, 'left');
    txt('Letters: ' + (o.win ? P.word.split('').join(' ') : o.sel.map(function(s2){ return P.rows[s2[0]][s2[1]]; }).join(' ')), 440, 300, 24, '#8a3a12', 'left', SERIF);
    g.fillStyle = '#e0c890'; rr(630, 338, 140, 44, 22); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt('Start again', 700, 361, 17, INK);
    tipLine(o, 440, '');
  }
  if(o.k === 'spines'){
    var bw = 56, bx = 480 - P.books.length*bw/2;
    g.fillStyle = '#5a3418'; rr(bx - 16, 92, P.books.length*bw + 32, 330, 8); g.fill(); g.fillStyle = '#3a200e'; g.fillRect(bx - 6, 100, P.books.length*bw + 12, 306);
    P.books.forEach(function(b, q){
      var hh = 250 + ((q*37) % 5)*11, x = bx + q*bw + 3, yb = 404;
      g.fillStyle = BOOKCOL[b[1]]; rr(x, yb - hh, bw - 6, hh, 5); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.fillStyle = 'rgba(255,220,150,.75)'; g.fillRect(x + 4, yb - hh + 14, bw - 14, 4); g.fillRect(x + 4, yb - 22, bw - 14, 4);
      g.save(); g.translate(x + (bw - 6)/2, yb - hh/2); g.rotate(-Math.PI/2); txt(b[0], 0, 1, 23, '#fff6de', 'center', SERIF); g.restore();
    });
    tipLine(o, 452, 'Fourteen books in a row. Which ones matter? The jumble card said a colour... (I will copy the titles into my notes.)');
  }
  if(o.k === 'caesar'){
    var dec = P.c.split('').map(function(ch2){ return String.fromCharCode((ch2.charCodeAt(0) - 65 - o.shift + 26) % 26 + 65); }).join('');
    txt('The strip from the card drawers:', 480, 108, 18, '#7a4a1c');
    for(j = 0; j < P.c.length; j++) tile(P.c[j], 480 - P.c.length*29 + 29 + j*58, 160, 54);
    [[330, '\u2212'], [630, '+']].forEach(function(b){ g.beginPath(); g.arc(b[0], 250, 32, 0, 7); g.fillStyle = '#e0a83a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt(b[1], b[0], 251, 36, INK); });
    txt('Step back: ' + o.shift, 480, 250, 26, INK, 'center', SERIF);
    for(j = 0; j < dec.length; j++) slot(dec[j], 480 - dec.length*29 + 29 + j*58, 340, 54, o.shift === P.shift ? 1 : 3);
    tipLine(o, 430, 'Turn the wheel with + and \u2212 until the letters make a real word. How many steps? Another clue in this room knows.');
  }
  if(o.win){
    var mk = img['megan-krillan'] ? 1 : 0, tx = mk ? 566 : 480;   // Megan and Krillan read the clue together
    g.fillStyle = 'rgba(40,24,8,.92)'; rr(mk ? 130 : 190, mk ? 190 : 200, mk ? 700 : 580, mk ? 180 : 150, 20); g.fill(); g.lineWidth = 4; g.strokeStyle = GOLD; g.stroke();
    if(mk) pic('megan-krillan', 232, 364, 166);
    txt('Solved!', tx, mk ? 226 : 232, 30, GOLD, 'center', SERIF); wrap(P.done, tx, mk ? 266 : 270, mk ? 460 : 530, 21, 16, '#fff6de', 'center', UI, false); txt('Tap to go on', tx, mk ? 350 : 334, 14, '#e0c890');
  }
}
function drawBg(name, dx){
  if(img[name]) g.drawImage(img[name], dx || 0, 0, W, H);
  else { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2414'); gr.addColorStop(1, '#6b4424'); g.fillStyle = gr; g.fillRect(dx || 0, 0, W, H); }
}
function msgBar(m, x){
  g.fillStyle = 'rgba(30,16,6,.88)'; rr(x, 474, 744, 76, 16); g.fill(); g.lineWidth = 3; g.strokeStyle = '#c89a3a'; g.stroke();
  var fc = img['megan-faces'] && META['megan-faces'] ? 70 : 0;
  if(fc) cellBox('megan-faces', {stuck:1, aha:3, key:3, point:2}[S.pose] || 0, x + 42, 512, 62, 70);
  wrap(m, x + 18 + fc, 494, 712 - fc, 20, 16, '#fff6de', 'left', UI, false);
}
function drawRoom(){
  var r = R(), f = F(), o = S.ov;
  drawBg(r.bg);
  // hidden writing only shows inside the beam
  r.spots.forEach(function(s){
    if(!s.hidden || !avail(s)) return; var b = box(s), fd = done(s);
    if(!S.beam && !fd) return;
    g.save(); if(S.beam && !fd){ g.beginPath(); g.arc(S.ptr.x, S.ptr.y, 96, 0, 7); g.clip(); } else g.globalAlpha = S.beam ? .9 : .28;
    var lines = s.ink.split('\n'), size = s.ink.length < 8 ? 30 : 19; lines.forEach(function(l, k){ g.font = 'italic bold ' + size + 'px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(60,30,0,.85)'; g.strokeText(l, b.x + b.w/2, b.y + b.h/2 + (k - (lines.length - 1)/2)*(size + 5)); g.fillStyle = '#ffe9a0'; g.fillText(l, b.x + b.w/2, b.y + b.h/2 + (k - (lines.length - 1)/2)*(size + 5)); });
    g.restore();
  });
  // the key Krillan fetched, the tray, and so on: a glint on the next thing to tap would give the game away, so only a soft sparkle on new finds
  S.fx.forEach(function(e){
    if(e.world || e.puff) return; var k = e.t/e.d;
    if(e.ring){ g.beginPath(); g.arc(e.x, e.y, 24 + Math.sin(S.t*6)*6, 0, 7); g.lineWidth = 4; g.strokeStyle = 'rgba(255,210,90,' + (1 - k) + ')'; g.stroke(); return; }
    g.save(); g.globalAlpha = 1 - k; if(!cellBox('fx', 0, e.x, e.y - k*30, 50 + k*30, 50 + k*30)) txt('\u2726', e.x, e.y - k*30, 40, GOLD); g.restore();
  });
  if(S.beam && !o){ var gr = g.createRadialGradient(S.ptr.x, S.ptr.y, 10, S.ptr.x, S.ptr.y, 100); gr.addColorStop(0, 'rgba(255,230,140,.38)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(S.ptr.x, S.ptr.y, 100, 0, 7); g.fill(); }
  if(r.id === 'stacks'){   // the locked glass box on the left shelf
    var gb = img['megan-glassbox'];
    if(gb && !f.p_jum2){ var gw = 124, gh = gw*gb.height/gb.width; g.drawImage(gb, 61 - gw/2, 282 - gh, gw, gh); }   // her own picture of the box while it is still locked
    else {
    g.fillStyle = 'rgba(190,230,235,.55)'; rr(22, 222, 78, 52, 6); g.fill(); g.lineWidth = 4; g.strokeStyle = '#c89a3a'; g.stroke(); g.fillStyle = '#fff6de'; g.fillRect(40, 236, 42, 28); g.strokeStyle = '#7a4a1c'; g.lineWidth = 1.5; g.strokeRect(40, 236, 42, 28);
    if(!f.p_jum2) cellBox('items', 6, 61, 262, 30, 30);
    }
  }
  var mx = r.right ? 890 : 70, kx = r.right ? 808 : 152;
  // Megan walks in, then shows what she is up to: stuck with the hint, holding the key Krillan fetched, pointing at a new find, thinking when all is found
  var fl = !!r.right, walkIn = Math.max(0, 1 - S.t/1.1), talk = S.msgT > 0 && S.msg && !o, pose = S.pose || '';
  if(!talk) pose = '';
  var duo = pose === 'stuck' && img['megan-stuck'] && !walkIn;
  if(duo) pic('megan-stuck', r.right ? 880 : 114, 554, r.right ? 176 : 212, fl);
  else if(walkIn) megan(mx + (fl ? 1 : -1)*walkIn*150, 552, 1.04, 'walk', fl);
  else megan(mx, 552, 1.04, pose && pose !== 'stuck' ? pose : !nextStep() ? 'think' : Math.floor(S.t/3.5) % 3 === 2 ? 'look' : '', fl);
  if(duo){} else if(!cell('krillan-moves', 0, kx, 552, 86, !!r.right)){ g.fillStyle = '#e8862a'; g.beginPath(); g.ellipse(kx, 520, 24, 32, 0, 0, 7); g.fill(); g.beginPath(); g.arc(kx, 482, 18, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(30,16,6,.55)'; rr(626, 4, 326, 88, 20); g.fill();
  // top bar
  g.fillStyle = 'rgba(30,16,6,.8)'; rr(8, 10, 100, 40, 20); g.fill(); g.lineWidth = 2; g.strokeStyle = '#c89a3a'; g.stroke(); txt('\u2630 Rooms', 58, 31, 16, '#fff6de');
  g.font = 'bold 20px ' + SERIF; var nw = g.measureText((S.ri + 1) + '. ' + r.name).width; g.fillStyle = 'rgba(30,16,6,.7)'; rr(118, 12, nw + 28, 36, 18); g.fill(); txt((S.ri + 1) + '. ' + r.name, 132, 31, 20, GOLD, 'left', SERIF);
  var gl = glow();
  HUD.forEach(function(b){
    if(b.k === 'hint'){
      g.save(); if(gl){ g.shadowColor = '#ffc040'; g.shadowBlur = gl*14 + Math.sin(S.t*6)*4; }
      if(!cellBox('charm', S.hintT > 0 ? 0 : 0, b.x, HY, 60, 60)) icon(5, b.x, HY, HR); g.restore();
      if(gl){ g.save(); g.globalAlpha = gl === 2 ? .9 : .45; cellBox('fx', 0, b.x + 18, HY - 18, 26, 26); g.restore(); }
      if(S.hintT > 0){ g.beginPath(); g.moveTo(b.x, HY); g.arc(b.x, HY, HR + 2, -Math.PI/2, -Math.PI/2 + Math.PI*2*(S.hintT/20)); g.closePath(); g.fillStyle = 'rgba(20,10,4,.55)'; g.fill(); }
    } else icon(b.ic, b.x, HY, HR, b.k === 'beam' && S.beam);
    txt(b.tip, b.x, HY + 38, 13, '#fff6de');
    var cs = b.k === 'cat' && r.spots.filter(function(x){ return x.cat; })[0];
    if(cs && f[cs.set] && !f['c_' + cs.cat]){ g.beginPath(); g.arc(b.x + 20, HY - 20, 9, 0, 7); g.fillStyle = '#e2574c'; g.fill(); txt('!', b.x + 20, HY - 19, 14, '#fff'); }
  });
  if(S.msgT > 0 && S.msg && !o) msgBar(S.msg, r.right ? 20 : 196);
  if(o) drawOv();
  if(S.won){
    g.fillStyle = 'rgba(20,10,4,.78)'; g.fillRect(0, 0, W, H); if(!cell('megan-solve', 3, 480, 240, 222)) cellBox('items', 0, 480, 150, 150, 150);
    txt('The door swings open!', 480, 270, 40, GOLD, 'center', SERIF); txt('"' + r.lock + '" was the word.', 480, 318, 22, '#fff6de', 'center', SERIF);
    if(S.won > 1){ g.fillStyle = '#c8862a'; rr(350, 372, 260, 56, 28); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); txt(S.ri + 1 < ROOMS.length ? 'Next room \u25B6' : 'Step outside \u25B6', 480, 401, 22, '#fff'); }
  }
}
function drawCat(){
  var c = S.cat, D = c.D, k, cam = c.cam;
  for(k = Math.floor(cam/W); k <= Math.floor((cam + W)/W); k++){   // every other copy is mirrored so the edges meet
    g.save(); g.translate(k*W - cam, 0); if(k % 2){ g.translate(W, 0); g.scale(-1, 1); } drawBg(D.bg); g.restore();
  }
  var gateOpen = c.things.some(function(t){ return t.k === 'switch' && t.off; });
  // start mat and the key
  g.fillStyle = 'rgba(255,220,120,.25)'; g.beginPath(); g.ellipse(60 - cam, GROUND + 4, 60, 12, 0, 0, 7); g.fill(); txt('START', 60 - cam, GROUND + 28, 14, GOLD);
  if(!c.carry){ var kx = D.len - 80 - cam; g.save(); g.shadowColor = '#ffc040'; g.shadowBlur = 20; if(!cellBox('items', 0, kx, GROUND - 40 + Math.sin(c.t*3)*5, 60, 60)) txt('KEY', kx, GROUND - 40, 20, GOLD); g.restore(); }
  c.things.forEach(function(t){
    var x = t.x - cam; if(x < -120 || x > W + 120) return;
    if(t.k === 'yarn'){ if(!t.off && !cell('cat-things', 0, x, GROUND + 4, 50)){ g.fillStyle = '#d0562a'; g.beginPath(); g.arc(x, GROUND - 22, 22, 0, 7); g.fill(); } }
    if(t.k === 'books'){ if(t.off){ g.save(); g.translate(x + 20, GROUND + 2); g.rotate(1.35); cell('cat-things', 1, 0, 30, 60, false, .9); g.restore(); } else if(!cell('cat-things', 1, x, GROUND + 4, 78)){ g.fillStyle = '#7a4a2a'; g.fillRect(x - 30, GROUND - 60, 60, 60); } }
    if(t.k === 'web'){ g.save(); g.translate(x, GROUND - 44); if(!cellBox('cat-things', 5, 0, -90, 180, 190)){ g.strokeStyle = '#ddd'; g.lineWidth = 2; g.strokeRect(-40, -200, 80, 200); } g.restore(); g.fillStyle = 'rgba(240,235,220,.5)'; g.fillRect(x - 34, GROUND - 60, 68, 4); }
    if(t.k === 'bunny' && !t.off){ if(!cell('cat-things', 3, x, GROUND + 4 - Math.abs(Math.sin(c.t*5 + t.ph))*6, 58)){ g.fillStyle = '#a89888'; g.beginPath(); g.arc(x, GROUND - 26, 26, 0, 7); g.fill(); } }
    if(t.k === 'switch'){ if(!cell('cat-things', 2, x, GROUND + 6 + (t.off ? 8 : 0), 34)){ g.fillStyle = '#c0392b'; g.fillRect(x - 24, GROUND - 12, 48, 12); } }
    if(t.k === 'gate' && !gateOpen){ if(!cellBox('objects', 2, x, GROUND - 100, 150, 210)){ g.fillStyle = '#6a5a3a'; g.fillRect(x - 30, GROUND - 200, 60, 200); } }
  });
  S.fx.forEach(function(e){ if(!e.puff) return; var kk = e.t/e.d; g.save(); g.globalAlpha = 1 - kk; if(!cellBox('fx', 2, e.x - cam, e.y - kk*20, 70 + kk*50, 60 + kk*40)){ g.fillStyle = '#d8c8a8'; g.beginPath(); g.arc(e.x - cam, e.y, 30 + kk*20, 0, 7); g.fill(); } g.restore(); });
  catPic(c.x - cam, GROUND + 4, c);
  if(c.nap > 0) txt('z z z', c.x - cam + 40, GROUND - 70, 24, '#fff6de');
  // top bar
  g.fillStyle = 'rgba(30,16,6,.8)'; rr(8, 10, 330, 40, 20); g.fill(); cellBox('krillan-faces', c.sneeze ? 1 : 0, 34, 30, 40, 40); txt('Krillan: ' + D.name, 60, 31, 18, GOLD, 'left', SERIF);
  var prog = c.carry ? 1 - c.x/D.len : c.x/D.len; g.fillStyle = 'rgba(30,16,6,.8)'; rr(350, 18, 330, 24, 12); g.fill(); g.fillStyle = c.carry ? '#ffd040' : '#6fbf73'; rr(354, 22, Math.max(16, 322*prog), 16, 8); g.fill();
  txt(c.carry ? 'Bring the key back!' : 'Find the key', 515, 31, 14, '#fff');
  txt('Sneezes ' + c.sneeze + '/3', 760, 31, 15, '#fff6de');
  g.fillStyle = 'rgba(30,16,6,.8)'; rr(858, 10, 94, 40, 20); g.fill(); txt('Back', 905, 31, 16, '#fff6de');
  if(c.msgT > 0){ g.fillStyle = 'rgba(30,16,6,.85)'; rr(150, 64, 660, 54, 14); g.fill(); wrap(c.msg, 480, 82, 630, 19, 15, '#fff6de', 'center', UI, false); }
  CBT.forEach(function(b){ var on = b.k === 'j' || b.k === 's' ? false : c.keys[b.k]; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fillStyle = on ? 'rgba(255,208,64,.85)' : 'rgba(30,16,6,.6)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ffd27a'; g.stroke(); txt(b.s, b.x, b.y + 1, b.s.length > 1 ? 15 : 28, '#fff'); });
  if(c.fin > 0){ g.fillStyle = 'rgba(20,10,4,' + Math.min(.8, c.fin) + ')'; g.fillRect(0, 0, W, H); txt('Good cat!', 480, 280, 44, GOLD, 'center', SERIF); }
}
function drawStory(){
  var st = S.st;
  if(img[st.art]) g.drawImage(img[st.art], 0, 0, W, H); else { drawBg(st.bg); g.fillStyle = 'rgba(16,8,24,.45)'; g.fillRect(0, 0, W, H); megan(330, 394, 1.2); if(!cell('krillan-moves', st === STORY.end ? 4 : 5, 520, 392, st === STORY.end ? 150 : 110)) txt('Krillan', 520, 370, 20, GOLD); }
  g.fillStyle = 'rgba(30,16,6,.9)'; rr(60, 400, 840, 140, 18); g.fill(); g.lineWidth = 3; g.strokeStyle = '#c89a3a'; g.stroke();
  wrap(st.pages[S.pg], 86, 430, 790, 26, 20, '#fff6de', 'left', SERIF, false);
  txt(S.pg + 1 < st.pages.length ? 'Tap to go on \u25B6' : st === STORY.end ? 'The end \u25B6' : 'Tap to begin \u25B6', 870, 520, 15, GOLD, 'right');
}
function draw(){
  g.clearRect(0, 0, W, H); if(!S) return;
  if(S.mode === 'story') drawStory(); else if(S.mode === 'cat') drawCat(); else drawRoom();
}

// ---------- input ----------
function pos(e){ var r = cv.getBoundingClientRect();
  if(document.documentElement.classList.contains('turn')) return {x:(e.clientY - r.top)*W/r.height, y:(r.right - e.clientX)*H/r.width};   // game is turned sideways
  return {x:(e.clientX - r.left)*W/r.width, y:(e.clientY - r.top)*H/r.height}; }
function down(p, id){
  if(!S || !running) return; S.ptr = p;
  if(S.mode === 'story'){ beep(600, .05); if(++S.pg >= S.st.pages.length){ S.pg--; S.st.next(); } return; }
  if(S.mode === 'cat') return catDown(p, id);
  if(S.ov) return ovDown(p);
  tapRoom(p);
}
function move(p){ if(!S || !running) return; S.ptr = p; if(S.ov && S.ov.k === 'hunt') huntMove(p); }
function up(id){ if(!S || !running) return; if(S.mode === 'cat') return catUp(id); huntUp(); }
cv.addEventListener('pointerdown', function(e){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} down(pos(e), e.pointerId); });
cv.addEventListener('pointermove', function(e){ move(pos(e)); });
cv.addEventListener('pointerup', function(e){ up(e.pointerId); });
cv.addEventListener('pointercancel', function(e){ up(e.pointerId); });
cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
var CK = {ArrowLeft:'l', KeyA:'l', ArrowRight:'r', KeyD:'r', ArrowDown:'d', KeyS:'d', ArrowUp:'j', KeyW:'j', Space:'j', KeyX:'s', Enter:'s'};
function key(code, on){
  if(!S || !running) return false;
  if(S.mode === 'cat'){ if(CK[code]){ catKey(CK[code], on); return true; } if(code === 'Escape' && on){ catDown({x:900, y:30}, 0); } return false; }
  if(!on) return false;
  if(S.mode === 'story'){ if(code === 'Space' || code === 'Enter'){ down({x:0, y:0}, 0); return true; } return false; }
  var o = S.ov; if(!o) return false;
  if(code === 'Escape'){ closeOv(); return true; }
  if(o.win){ if(code === 'Enter' || code === 'Space'){ closeOv(); return true; } return false; }
  if(/^Key[A-Z]$/.test(code)){ ovKey(code.slice(3)); return true; }
  if(code === 'Backspace'){ ovKey('BACK'); return true; }
  if(code === 'Enter'){ ovKey('OK'); return true; }
  if(o.k === 'cw' || o.k === 'jum'){ var n = (o.k === 'cw' ? o.P.rows.length - 1 : o.P.w.length - (jumReady(o) ? 0 : 1)); if(code === 'ArrowUp'){ o.row = Math.max(0, o.row - 1); return true; } if(code === 'ArrowDown'){ o.row = Math.min(n, o.row + 1); return true; } }
  return false;
}
addEventListener('keydown', function(e){ if(key(e.code, true)) e.preventDefault(); });
addEventListener('keyup', function(e){ key(e.code, false); });

// ---------- checks: every puzzle really has its answer ----------
function verify(){
  var bad = [];
  Object.keys(PUZ).forEach(function(id){
    var P = PUZ[id];
    if(P.k === 'hunt'){ if(P.g.length !== 16) bad.push(id + ' grid'); P.t.forEach(function(t){ if(!tracePath(P.g, t)) bad.push(id + ' missing ' + t); if(!WORDS.has(t.toLowerCase())) bad.push(id + ' not a word ' + t); }); }
    if(P.k === 'cw'){ var m = ''; P.rows.forEach(function(r){ m += r[0][r[1]]; }); if(m !== P.m) bad.push(id + ' column ' + m); }
    if(P.k === 'jum'){ P.w.forEach(function(r){ if(r[0].split('').sort().join('') !== r[1].split('').sort().join('') || r[0] === r[1]) bad.push(id + ' scramble ' + r[0]); }); if(jumCircled(P).split('').sort().join('') !== P.f.split('').sort().join('')) bad.push(id + ' circles'); }
    if(P.k === 'route'){ var w = P.path.map(function(c){ return P.rows[c[0]][c[1]]; }).join(''); if(w !== P.word) bad.push(id + ' path ' + w); }
    if(P.k === 'spines'){ var s = P.books.filter(function(b){ return b[1] === 1; }).map(function(b){ return b[0][0]; }).join(''); if(s !== P.word) bad.push(id + ' ' + s); }
    if(P.k === 'caesar'){ var d = P.c.split('').map(function(c){ return String.fromCharCode((c.charCodeAt(0) - 65 - P.shift + 26) % 26 + 65); }).join(''); if(d !== P.word) bad.push(id + ' ' + d); }
    if(roomOf(id) < 0) bad.push(id + ' not used');
  });
  if(ROOMS.slice(0, 7).map(function(r){ return r.lock[0]; }).join('') + '' !== 'SUNBEAM') bad.push('initials');
  return bad;
}

// ---------- loop ----------
var last = 0;
function frame(ts){
  var dt = Math.min(.05, (ts - last)/1000 || 0); last = ts;
  if(S && running && !manual) update(dt);
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
menu();

// test hook
window.__megan = {
  goto:function(i, replay){ goto(i, replay); }, story:story, menu:menu, manual:function(b){ manual = b; },
  step:function(dt){ var n = Math.max(1, Math.round(dt/.02)); for(var i = 0; i < n; i++) update(dt/n); draw(); },
  down:function(x, y, id){ down({x:x, y:y}, id || 1); }, move:function(x, y){ move({x:x, y:y}); }, up:function(id){ up(id || 1); }, key:key,
  state:function(){ return {mode:S && S.mode, room:S && S.ri, flags:S && SAVE.f[S.ri], ov:S && S.ov ? {k:S.ov.k, id:S.ov.id, win:!!S.ov.win, row:S.ov.row, tip:S.ov.tipT > 0 ? S.ov.tip : ''} : null, msg:S && S.msg, beam:S && S.beam, won:S && S.won, hintT:S && S.hintT,
    cat:S && S.cat ? {x:S.cat.x, y:S.cat.y, carry:S.cat.carry, sneeze:S.cat.sneeze, nap:S.cat.nap, fin:S.cat.fin, things:S.cat.things.map(function(t){ return {k:t.k, x:t.x, off:t.off}; })} : null, save:SAVE, running:running}; },
  data:{ROOMS:ROOMS, PUZ:PUZ, CATS:CATS, HUD:HUD, HY:HY, KEYS:KEYS, RT:RT}, box:box, hcell:hcell, tracePath:tracePath, verify:verify, isWord:function(w){ return WORDS.has(w); },
  reset:function(){ SAVE = fresh(); save(); }, coolHint:function(){ if(S) S.hintT = 0; }
};
})();
