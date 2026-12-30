// The twelve chapters and the family's side quests. Each chapter is a list of steps:
//   a blank step  {blank:{text, blanks:{key:type}}, when, then}   Uncle Courtnee stops and Oliver fills in the words
//   a doing step  {goal, at, enter, tick, done, page}             something to do in the world, built from those words
// Words are kept in G.w under their key, so later steps (and later chapters) can use them again.
'use strict';
var CHAPTERS = [null];
// the page before chapter 1, shown when a new story starts
var OPENING = 'It was a quiet morning in the Kingdom of Maybe. Uncle Courtnee opened his big storybook, cleared his throat, and began to read. There was just one problem. Somebody had left blanks all over the story...';
function WD(k){ return G.w[k]; }
function npcPos(id){ for(var i = 0; i < npcs.length; i++) if(npcs[i].id === id) return npcs[i]; }
function ensureWords(o){ for(var k in o) if(!G.w[k]){ G.w[k] = pick(Object.keys(WORDS[o[k]])); G.wt[k] = o[k]; } }
function goPlace(id){ var a = ARRIVE[id] || ARRIVE.village; placeP(a[0], a[1], id === 'clouds' ? CLOUD_Y : undefined); P.onCloud = id === 'clouds'; setSky((PL[id] || PL.village).sky); ST.respawn = id === 'clouds' ? [a[0], a[1], CLOUD_Y] : a; if(G.been.indexOf(id) < 0) G.been.push(id); G.flags.place = id; }
function arenaOf(id){ var a = ARENA[id] || ARENA.village; return a; }
function nearestOf(list){ var b = null, bd = 1e9; list.forEach(function(o){ if(!o) return; var d = dist(o.x, o.z, P.x, P.z); if(d < bd){ bd = d; b = o; } }); return b; }
function itemsTagged(tag){ return items.filter(function(i){ return i.tag === tag; }); }
function entsTagged(tag){ return ents.filter(function(e){ return !e.gone && e.state !== 'leave' && e.tag === tag; }); }
function bossAt(){ return BOSS && !BOSS.gone ? BOSS : null; }
function reBoss(o, frac){ var x = o.x, z = o.z; if(BOSS && !BOSS.gone){ frac = BOSS.hp/BOSS.max; x = BOSS.x; z = BOSS.z; BOSS.onGone = null; goneE(BOSS, 'clear'); } o.x = x; o.z = z; return ensureBoss(o, frac); }
var TCOLL = [];
function tempSolid(x, z, r){ var c = solid(x, z, r); TCOLL.push(c); return c; }
function dropSolid(c){ var i = COLL.indexOf(c); if(i >= 0) COLL.splice(i, 1); }
function askName(kind, after){ ST.busy = true; nameIt(kind, function(){ ST.busy = false; after(); }); }
function mods2(a, b){ return a === b ? [a] : [a, b]; }
// gold rings to ride through, one after another
function ringCourse(pts, tag){ return pts.map(function(p, i){ var y = groundAt(p[0], p[1]), m = new T.Mesh(GEO.tor, B(0xffd84a)); m.scale.set(5.6, 5.6, 3); m.position.set(p[0], y + 2.6, p[1]); var n = pts[(i + 1) % pts.length], pr = pts[(i + pts.length - 1) % pts.length]; m.rotation.y = Math.atan2(n[0] - pr[0], n[1] - pr[1]); if(tag) { m.userData.tag = tag; } extra(m); return {x:p[0], z:p[1], m:m}; }); }
function ringShow(rings, cur){ rings.forEach(function(r, i){ r.m.visible = i >= cur; r.m.material = B(i === cur ? 0xffd84a : 0xb8a878); if(i === cur) r.m.rotation.z += .03; }); }
var MEADOW_RING = [0, 1, 2, 3, 4, 5, 6, 7].map(function(k){ var a = k*Math.PI/4 + Math.PI; return [84 + Math.sin(a)*20, 166 + Math.cos(a)*14]; });

// ================= 1. ONCE UPON A WHOOPS =================
CHAPTERS[1] = {title:'Once Upon a Whoops', place:'village', sky:'day', start:[0, 139], face:0,
  intro:'The story began in a sleepy little village, on a morning when nothing at all was supposed to go wrong. Oliver was still in bed. The story, however, was already wide awake...',
  steps:[
    {blank:{text:'Once upon a time, in the Kingdom of Maybe, a boy named Oliver woke up feeling very {feel}.', blanks:{feel:['mod', ['giant', 'tiny', 'sparkly', 'bouncy', 'ghostly', 'sleepy', 'stinky', 'backwards', 'polite', 'fiery']]}}, then:function(){ G.feel = WD('feel'); }},
    {goal:'Find Rick the blacksmith at his forge', at:function(){ return npcPos('rick'); }, say:'Every hero needs something to swing. Rick the blacksmith would know what to do.', talk:{rick:'Morning, Oliver! Feeling {feel} today, I hear. Every hero needs something to swing. Let me see what I have in the back...'}, done:function(){ return ST.v.talk_rick; }},
    {blank:{text:'Rick said: "Every hero needs something to swing!" And he handed Oliver a trusty {weapon}.', blanks:{weapon:'thing'}}, then:function(){ G.weapon = WD('weapon'); showWeapon(); askName('weapon', nextStep); }},
    {blank:{text:'And whenever Oliver swung it, he shouted: "{shout}!"', blanks:{shout:'exclaim'}}, then:function(){ G.exclaim = WD('shout'); }},
    {goal:function(){ return 'Try it out! Bonk the straw dummies (' + (ST.v.d || 0) + ' of 3)'; }, say:'Go on, Oliver. Give it a swing!', at:function(){ return nearestOf(targets.filter(function(t){ return !t.done; })); },
      enter:function(){ ST.v.d = 0; [[-6, 116], [-2, 119], [-9, 112]].forEach(function(p){ target(p[0], p[1], 'dummy', function(t){ t.n = (t.n || 0) + 1; if(t.n >= 2 && !t.done){ t.done = true; ST.v.d++; t.mesh.rotation.x = 1.2; msg('Dummy down!'); } }, 'step'); }); },
      done:function(){ return ST.v.d >= 3; }, exit:function(){ clearTargets('step'); }, page:'Oliver tried out {wname} on three straw dummies. Bonk. Bonk. Bonk.'},
    {goal:'Walk over to the market stall', at:function(){ return {x:12, z:134}; }, when:function(){ return near(12, 134, 8); }, blank:{text:'Just then a {m1} {c1} ran through the market and grabbed every last {loot} in the village!', blanks:{m1:'mod', c1:'creature', loot:'thing'}}},
    {goal:function(){ return fill('Get the {loot:pl} back from the {m1} {c1} and its pals (' + (ST.v.got || 0) + ' of 3)'); }, say:'After it, Oliver!',
      at:function(){ return nearestOf(itemsTagged('story').concat(entsTagged('step'))); },
      enter:function(){ ST.v.got = 0; var each = function(e){ storyItem(WD('loot'), e.x, e.z, function(){ ST.v.got++; msg(fill('Got a {loot} back!')); }); };
        pack({kind:WD('c1'), mods:[WD('m1')], hp:1.4, each:each}, 1, 6, 112, 1); pack({kind:WD('c1'), mods:[], scale:.8, each:each}, 2, 4, 108, 6); },
      done:function(){ return ST.v.got >= 3; }, page:'Oliver chased them down and got every single {loot} back. The whole village cheered. And that was only the beginning.'}
  ]};

// ================= 2. THE FOREST OF ______ =================
CHAPTERS[2] = {title:'The Forest of ______', place:'forest', sky:'day', start:[-50, 114], face:1.35,
  intro:'West of the village stood a forest of huge, twisty trees. Karah the archer kept watch at the edge. Today she looked worried.',
  steps:[
    {goal:'Talk to Karah the archer', at:function(){ return npcPos('karah'); }, talk:{karah:'Shh! Oliver, the forest is acting strange. Something is filling it up from root to treetop. Uncle Courtnee... what IS it?'}, done:function(){ return ST.v.talk_karah; }},
    {blank:{text:'That morning the forest was full of {m2} {c2:pl}, and the weather was {wx2}.', blanks:{m2:'mod', c2:'creature', wx2:'weather'}}, then:function(){ setWeather(WD('wx2')); G.titles[2] = 'The Forest of ' + cap(W_('mod', WD('m2')).n) + ' ' + cap(W_('creature', WD('c2')).pl); }},
    {blank:{text:'Karah whispered: "You do not have to bonk them. They will happily go home if you {act2}."', blanks:{act2:'action'}}, then:function(){ G.action = WD('act2'); }},
    {goal:function(){ return fill('Get past the {m2} {c2:pl}: bonk them, or press ACTION to {act2} (' + Math.min(5, ST.v.gone || 0) + ' of 5)'); }, say:'Stand close to a creature and press the ACTION button to {act2}.',
      at:function(){ return nearestOf(entsTagged('step')) || {x:-112, z:101}; },
      enter:function(){ [[-72, 113], [-80, 105], [-88, 111], [-94, 101], [-100, 109], [-103, 97], [-96, 117]].forEach(function(p){ pack({kind:WD('c2'), mods:[WD('m2')]}, 1, p[0], p[1], 1); }); },
      done:function(){ return ST.v.gone >= 5; }, page:'One by one, Oliver sent the {m2} {c2:pl} home.'},
    {goal:'Go to the big twisty tree', at:function(){ return {x:-112, z:101}; }, when:function(){ return near(-112, 101, 13); }, blank:{text:'At the big twisty tree waited their leader, who was even more {m2b} than the rest.', blanks:{m2b:['mod', null, ['m2']]}}},
    {goal:function(){ return fill('Send the {m2}, {m2b} leader home!'); }, at:bossAt, respawn:[-90, 106],
      enter:function(){ ensureBoss({kind:WD('c2'), mods:mods2(WD('m2'), WD('m2b')), x:-111, z:100, hp:2.4, scale:1.5}); },
      done:function(){ return ST.v.bossGone; }, page:'Then he sent the {m2}, {m2b} leader packing too, and the forest was quiet again. Mostly.'}
  ]};

// ================= 3. A RIDE SHOWS UP =================
function wildRide(){ if(ST.v.wild) return ST.v.wild; var m = extra(rideModel(WD('ride3'))); m.position.set(84, groundAt(84, 166), 166); ST.v.wild = m; ST.v.wt = 0; return m; }
function raceSetup(){ if(ST.v.rings) return; ST.v.rings = ringCourse(MEADOW_RING); ST.v.ring = ST.v.ring || 0; ST.v.riv = 0; ST.v.rk = 0; G.ride = WD('ride3'); showRide(); P.riding = true;
  ST.v.rival = spawn({kind:WD('c3'), mods:[WD('m3')], x:MEADOW_RING[0][0] + 3, z:MEADOW_RING[0][1] + 3, still:true, calm:true, calmSay:'No bonking in a race!', tag:'rival'}); }
function raceTick(dt, from, to){ var v = ST.v, R = RIDE[G.ride]; ringShow(v.rings, v.ring); var r = v.rings[v.ring];
  if(r && near(r.x, r.z, 4)){ v.ring++; SFX.coin(); floatAt(r.x, P.y + 3, r.z, v.ring + '!', '#ffd84a', true); }
  // Felix's creature runs the same rings, a bit slower than your ride
  var e = v.rival, tgt = MEADOW_RING[Math.min(7, Math.floor(v.riv))], n2 = MEADOW_RING[Math.min(7, Math.floor(v.riv) + 1)]; if(e && !e.gone && v.riv < to){ var dx = tgt[0] - e.x, dz = tgt[1] - e.z, d = Math.hypot(dx, dz) || 1, sp = R.spd*Math.max(.28, .6 - (v.rk || 0)*.09); e.x += dx/d*sp*dt; e.z += dz/d*sp*dt; e.hx = dx/d; e.hz = dz/d; if(d < 2) v.riv = Math.floor(v.riv) + 1;
    if(v.riv >= to && v.ring < to){ v.riv = from; v.ring = from; e.x = MEADOW_RING[from][0] + 3; e.z = MEADOW_RING[from][1] + 3; v.rk = (v.rk || 0) + 1; caption(fill('The {c3} got there first! Felix says: "Again, again!"'), 4); SFX.no(); } } }
CHAPTERS[3] = {title:'A Ride Shows Up', place:'meadow', sky:'day', start:[62, 149], face:-1.57,
  intro:'The road to the castle is long, and Oliver\'s legs are short. Out by the stable, somebody was running in circles with an important message.',
  steps:[
    {goal:'Talk to Eli the royal messenger', at:function(){ return npcPos('eli'); }, talk:{eli:'Oliver! *huff* Message from Queen Laurel! *puff* There is a guest at the castle who will NOT leave! It is a long way. You need a ride. I saw something strange behind the stable...'}, done:function(){ return ST.v.talk_eli; }},
    {blank:{text:'Out in the meadow, munching the grass, stood {ride3:a}. It would only let Oliver climb on if he brought it {bait3:a}.', blanks:{ride3:'ride', bait3:'thing'}}},
    {goal:function(){ return fill('Find {bait3:a} in the meadow'); }, at:function(){ return nearestOf(itemsTagged('story')); },
      enter:function(){ wildRide(); ST.v.have3 = 0; [[102, 158], [68, 176], [94, 184]].forEach(function(p){ storyItem(WD('bait3'), p[0], p[1], function(){ ST.v.have3 = 1; clearItems('story'); msg(fill('Got {bait3:a}!')); }); }); },
      tick:function(dt){ var m = wildRide(); ST.v.wt += dt; var a = ST.v.wt*.5; m.position.set(84 + Math.cos(a)*7, groundAt(84 + Math.cos(a)*7, 166 + Math.sin(a)*5), 166 + Math.sin(a)*5); m.rotation.y = Math.atan2(-Math.sin(a)*7, Math.cos(a)*5); },
      done:function(){ return ST.v.have3; }},
    {goal:function(){ return fill('Bring the {bait3} to the {ride3}'); }, at:function(){ var m = wildRide(); return {x:m.position.x, z:m.position.z}; }, enter:function(){ wildRide(); },
      done:function(){ var m = wildRide(); return near(m.position.x, m.position.z, 4.5); },
      exit:function(){ var m = ST.v.wild; puff(m.position.x, m.position.y + 1.5, m.position.z, [0xff8ab0, 0xffd84a], 12, 4); scene.remove(m); G.ride = WD('ride3'); showRide(); P.riding = true; SFX.win(); },
      page:'Oliver held out the {bait3}. The {ride3} sniffed it, gobbled it up, and let him climb aboard.'},
    {enter:function(){ G.ride = WD('ride3'); showRide(); askName('ride', function(){ ST.v.named = 1; }); }, done:function(){ return ST.v.named; }, page:'He named it {rname}.'},
    {blank:{text:'Just then Felix the squire rolled up in his cart, pulled by a {m3} {c3}, and shouted: "Race you around the meadow!"', blanks:{m3:'mod', c3:'creature'}}},
    {goal:function(){ return 'Race! Ride through the gold rings (' + (ST.v.ring || 0) + ' of 8)'; }, say:'Press the RIDE button to hop on and off. Go, {rname}, go!', at:function(){ var r = ST.v.rings && ST.v.rings[ST.v.ring]; return r; },
      enter:function(){ ST.v.ring = 0; raceSetup(); }, tick:function(dt){ raceTick(dt, 0, 4); }, done:function(){ return ST.v.ring >= 4; }},
    {blank:{text:'Halfway around, the weather turned {wx3}.', blanks:{wx3:'weather'}}, enter:function(){ ST.v.ring = Math.max(4, ST.v.ring || 0); raceSetup(); ST.v.riv = Math.max(ST.v.riv, 3); }, then:function(){ setWeather(WD('wx3')); }},
    {goal:function(){ return 'Keep going! (' + (ST.v.ring || 0) + ' of 8)'; }, at:function(){ var r = ST.v.rings && ST.v.rings[ST.v.ring]; return r; },
      enter:function(){ ST.v.ring = Math.max(4, ST.v.ring || 0); raceSetup(); }, tick:function(dt){ raceTick(dt, 4, 8); }, done:function(){ return ST.v.ring >= 8; },
      exit:function(){ if(ST.v.rival) leave(ST.v.rival, 'Good race!'); }, page:'Oliver and {rname} zoomed across the finish line just ahead of the {m3} {c3}. Felix laughed so hard he fell out of his cart.'}
  ]};

// ================= 4. THE SWAMP PROBLEM =================
var BX = -147.5;
function sitter4(){ if(ST.v.sit && !ST.v.sit.gone) return ST.v.sit; ST.v.sit = spawn({kind:WD('c4'), mods:[WD('m4')], x:BX, z:-10, y:1.08, still:true, calm:true, calmSay:'I am NOT moving.', tag:'sit'}); ST.v.block = tempSolid(BX, -10, 2.3); return ST.v.sit; }
CHAPTERS[4] = {title:'The Swamp Problem', place:'swamp', sky:'sunset', start:[-110, -10], face:1.57,
  intro:'The fastest way to the castle went straight through the swamp, over an old rope bridge. The swamp was murky, bubbly and smelled a little like socks.',
  steps:[
    {goal:'Follow the path to the old rope bridge', at:function(){ return {x:-135, z:-10}; }, when:function(){ return near(-134, -10, 8); }, blank:{text:'The old rope bridge was stuck. A {m4} {c4} was sitting right in the middle of it, and it would not budge until somebody brought it {want4:a}.', blanks:{m4:'mod', c4:'creature', want4:'thing'}}},
    {enter:sitter4, blank:{text:'The only {want4} in the whole swamp was guarded by a gang of {c4b:pl}.', blanks:{c4b:'creature'}}},
    {goal:function(){ return fill('Get the {want4} from the {c4b:pl} in the reeds'); }, at:function(){ return nearestOf(itemsTagged('story')) || {x:-122, z:18}; }, respawn:[-112, -10],
      enter:function(){ sitter4(); ST.v.have4 = 0; storyItem(WD('want4'), -122, 20, function(){ ST.v.have4 = 1; msg(fill('Got the {want4}!')); }); pack({kind:WD('c4b'), mods:[]}, 4, -122, 18, 6); },
      done:function(){ return ST.v.have4; }},
    {goal:function(){ return fill('Bring the {want4} to the {c4} on the bridge'); }, at:function(){ return {x:BX, z:-10}; }, enter:sitter4, done:function(){ return near(BX, -10, 6.5); }},
    {enter:sitter4, blank:{text:'It gobbled up the {want4} and said: "Thank you. But I STILL will not move. Unless... you {act4} for me."', blanks:{act4:'action'}}, then:function(){ G.action = WD('act4'); }},
    {goal:function(){ return fill('Stand by the {c4} and press ACTION to {act4}!'); }, at:function(){ return {x:BX, z:-10}; }, enter:sitter4, actHard:1, acted:function(){ if(near(BX, -10, 10)) ST.v.did4 = 1; }, done:function(){ return ST.v.did4; },
      exit:function(){ var e = ST.v.sit; if(e){ e.calm = false; leave(e, 'Hee hee! Okay, okay!'); } dropSolid(ST.v.block); }, page:'So Oliver did. The {m4} {c4} clapped, giggled, and waddled right off the bridge.'},
    {goal:'Cross the bridge', at:function(){ return {x:-166, z:-10}; }, when:function(){ return P.x < -160; }, blank:{text:'On the far side the swamp turned {wx4}, and out of the mud popped a bunch of {m4b} {c4c:pl}!', blanks:{wx4:'weather', m4b:'mod', c4c:'creature'}}, then:function(){ setWeather(WD('wx4')); }},
    {goal:'Get past them to the glowing shrine', at:function(){ return {x:-186, z:-10}; }, respawn:[-164, -10], enter:function(){ pack({kind:WD('c4c'), mods:[WD('m4b')]}, 5, -174, -10, 9); },
      done:function(){ return near(-186, -10, 6); }, page:'Oliver made it to the glowing shrine. Its light spread across the swamp, and the road to the castle was open.'}
  ]};

// ================= 5. THE CASTLE HAS A GUEST =================
function boss5(frac){ return ensureBoss({kind:WD('c5'), mods:mods2(WD('m5'), WD('m5b')), x:0, z:-3, hp:3, scale:1.6, shield:true}, frac); }
CHAPTERS[5] = {title:'The Castle Has a Guest', place:'castle', sky:'storm', start:[0, 53], face:0,
  intro:'At last, the castle! Purple flags, tall towers, and a throne made of stacked-up books. But Queen Laurel was standing outside her own front gate.',
  steps:[
    {goal:'Talk to Queen Laurel at the castle gate', at:function(){ return npcPos('laurel'); }, talk:{laurel:'Oliver, thank goodness! There is a guest on my throne and it will NOT leave. It has eaten all the royal snacks! Uncle Courtnee, tell him what it is.'}, done:function(){ return ST.v.talk_laurel; }},
    {blank:{text:'On the throne sat a {m5}, {m5b} {c5}, munching the royal snacks.', blanks:{m5:'mod', m5b:['mod', null, ['m5']], c5:'creature'}}},
    {blank:{text:'The only thing it could not stand was people who {act5}.', blanks:{act5:'action'}}, then:function(){ G.action = WD('act5'); }},
    {goal:'Go into the throne room', at:function(){ return {x:0, z:8}; }, enter:function(){ boss5().state = 'still'; }, done:function(){ return near(0, 4, 17) && P.z < 30; }},
    {goal:function(){ return fill('Press ACTION to {act5} and make it dizzy. Then bonk it!'); }, say:'It is too tough to bonk! Make it dizzy first: press ACTION to {act5}.', at:bossAt, respawn:[0, 28],
      enter:function(){ var b = boss5(); b.state = 'chase'; }, done:function(){ return ST.v.bossGone || (BOSS && BOSS.hp <= BOSS.max*.5); }},
    {enter:function(){ boss5(.5).state = 'still'; }, blank:{text:'It yelled for help, and down the chimney came a bunch of {m5c} {c5b:pl}!', blanks:{m5c:'mod', c5b:'creature'}}},
    {goal:'Send the throne guest packing!', at:bossAt, respawn:[0, 28], enter:function(){ var b = boss5(.5); b.state = 'chase'; pack({kind:WD('c5b'), mods:[WD('m5c')], scale:.8}, 4, 0, 10, 9); },
      done:function(){ return ST.v.bossGone; }, page:'With one last bonk, the {m5}, {m5b} {c5} tumbled off the throne and ran all the way home.'},
    {blank:{text:'Queen Laurel thanked Oliver with the royal {gift5}, and one more heart for being so brave.', blanks:{gift5:'thing'}}, then:function(){ G.maxHp += 2; G.hp = G.maxHp; msg('One more heart!'); }}
  ]};

// ================= 6. THE STORYTELLER SNEEZES =================
function mash6(extraMods){ return {kind:WD('c6a'), kind2:WD('c6b'), mods:[WD('m6')].concat(extraMods || [])}; }
function arena6(){ return arenaOf(G.flags.place || 'village'); }
CHAPTERS[6] = {title:'The Storyteller Sneezes', place:'castle', sky:'storm', start:[0, 53], face:0,
  intro:'Everything was going fine. Too fine. Then Uncle Courtnee\'s nose began to tickle. "Ah... ah... AH..."',
  steps:[
    {blank:{text:'AH-CHOO! Uncle Courtnee sneezed so hard that the pages got all mixed up. Suddenly Oliver was in {pl6}, and it was {wx6}!', blanks:{pl6:['place', ['village', 'forest', 'swamp', 'desert', 'icecave', 'volcano', 'castle']], wx6:'weather'}}, then:function(){ goPlace(WD('pl6')); setWeather(WD('wx6')); }},
    {enter:function(){ if(G.flags.place) setSky(PL[G.flags.place].sky); }, blank:{text:'Two pages were stuck together. So instead of {c6a:a} or {c6b:a}, Oliver met a whole herd of {m6} {c6a}-{c6b:pl}!', blanks:{c6a:'creature', c6b:['creature', null, ['c6a']], m6:'mod'}}},
    {goal:function(){ return fill('Catch the loose pages (' + (ST.v.pg || 0) + ' of 5). Watch out for the {c6a}-{c6b:pl}!'); }, at:function(){ return nearestOf(itemsTagged('story')); }, respawn:function(){ return ARRIVE[G.flags.place || 'village']; },
      enter:function(){ var a = arena6(); if(G.flags.place) setSky(PL[G.flags.place].sky); ST.v.pg = 0; ST.v.wxT = 16; pack(mash6(), 5, a[0], a[1], 13);
        for(var i = 0; i < 5; i++){ var it = item('page', a[0], a[1], {icon:'ui-scroll', h:1.1, tag:'story', fn:function(){ ST.v.pg++; SFX.page(); msg('Caught a page!'); }}); it.a = i*1.26; it.r = 7 + i*2.2; it.cx = a[0]; it.cz = a[1]; it.move = function(q, dt){ q.a += dt*.35; var x = q.cx + Math.cos(q.a)*q.r, z = q.cz + Math.sin(q.a)*q.r; if(heightW(x, z) > -.4){ q.x = x; q.z = z; } q.y = groundAt(q.x, q.z) + .8; }; } },
      tick:function(dt){ ST.v.wxT -= dt; if(ST.v.wxT <= 0){ ST.v.wxT = 16; var k = pick(Object.keys(WORDS.weather).filter(function(w){ return w !== G.weather; })); setWeather(k, true); caption('The weather cannot make up its mind! Now it is ' + W_('weather', k).n + '.', 3.5); } },
      done:function(){ return ST.v.pg >= 5; }, page:'Oliver grabbed all five loose pages while the weather kept changing its mind.'},
    {blank:{text:'To shake the stuck pages apart, Oliver had to {act6} harder than anyone had ever done before.', blanks:{act6:'action'}}, then:function(){ G.action = WD('act6'); }},
    {goal:function(){ return fill('Press ACTION and {act6}!'); }, actHard:1, acted:function(){ ST.v.did6 = 1; ents.forEach(function(e){ if(e.tag === 'step') leave(e, 'Un-mixed!'); }); }, done:function(){ return ST.v.did6; }, page:'And he did! The herd came apart with a POP.'},
    {blank:{text:'But the last two pages stayed stuck, and made one {m6b} {c6a}-{c6b} as big as a house.', blanks:{m6b:['mod', null, ['m6']]}}},
    {goal:function(){ return fill('Un-stick the giant {c6a}-{c6b}!'); }, at:bossAt, respawn:function(){ return ARRIVE[G.flags.place || 'village']; },
      enter:function(){ var a = arena6(); if(G.flags.place) setSky(PL[G.flags.place].sky); ensureBoss({kind:WD('c6a'), kind2:WD('c6b'), mods:mods2('giant', WD('m6b')), x:a[0], z:a[1], hp:1.5, scale:1}); },
      done:function(){ return ST.v.bossGone; }, page:'With one last bonk the pages came apart. Uncle Courtnee blew his nose, said excuse me, and found his place again.'}
  ]};

// ================= 7. DESERT OF LOST THINGS =================
var XS = [[140, -8], [158, -26], [146, -38], [171, -20], [136, -26], [160, 4]], SPOTS7 = [[133, -33], [166, -9], [154, -45]];
function xMark(x, z){ var g = new T.Group(), y = groundAt(x, z) + .08; g.position.set(x, y, z); add(g, 'box', C(0xd63a36), 0, 0, 0, 2.6, .06, .5, 0, .785); add(g, 'box', C(0xd63a36), 0, 0, 0, 2.6, .06, .5, 0, -.785); return extra(g); }
function chest7(){ if(ST.v.chest) return; var c = G.flags.c7 || XS[0], y = groundAt(c[0], c[1]), mo = omMake('chest'); if(mo){ mo.position.set(c[0], y, c[1]); mo.rotation.y = Math.atan2(P.x - c[0], P.z - c[1]); ST.v.chest = extra(mo); } else ST.v.chest = extra(billboard('chest', 2.2, null, c[0], y, c[1])); tempSolid(c[0], c[1], 1); }
CHAPTERS[7] = {title:'Desert of Lost Things', place:'desert', sky:'day', start:[108, -20], face:-1.57,
  intro:'Beyond the castle lay the Desert of Lost Things, where everything anybody ever lost ends up: one giant spoon, one giant boot, one giant teapot, and an awful lot of sand.',
  steps:[
    {blank:{text:'Somewhere under the sand lay the long-lost Golden {gold7}. But the treasure map had been torn into three pieces and carried off by {m7} {c7:pl}.', blanks:{gold7:'thing', m7:'mod', c7:'creature'}}},
    {goal:function(){ return fill('Get the map pieces back from the {m7} {c7:pl} (' + (ST.v.map || 0) + ' of 3)'); }, at:function(){ return nearestOf(itemsTagged('story').concat(entsTagged('step'))); },
      enter:function(){ ST.v.map = 0; SPOTS7.forEach(function(p){ var grp2 = {n:2}; pack({kind:WD('c7'), mods:[WD('m7')], each:function(e){ if(--grp2.n === 0) item('map', e.x, e.z, {icon:'ui-scroll', h:1.1, tag:'story', fn:function(){ ST.v.map++; SFX.pick(); msg('A piece of the map!'); }}); }}, 2, p[0], p[1], 4); }); },
      done:function(){ return ST.v.map >= 3; }, page:'Oliver got all three pieces back and stuck the map together.'},
    {blank:{text:'The map said: dig at the X. But then the weather turned {wx7}, and X marks popped up all over the dunes!', blanks:{wx7:'weather'}}, then:function(){ setWeather(WD('wx7')); }},
    {goal:'Dig at the X marks. Watch the treasure meter: warmer means closer!', say:'Walk up to an X and press USE to dig.', at:function(){ return null; },
      enter:function(){ if(G.flags.x7 === undefined) G.flags.x7 = Math.floor(Math.random()*XS.length); var real = XS[G.flags.x7]; ST.hot = function(){ return clamp(1 - dist(P.x, P.z, real[0], real[1])/60, 0, 1); };
        XS.forEach(function(p, i){ var m = xMark(p[0], p[1]); thing({x:p[0], z:p[1], r:3, tag:'x7', label:function(){ return 'Dig here'; }, fn:function(t){ whoosh(.2, .1, 400); puff(p[0], groundAt(p[0], p[1]) + .4, p[1], 0xe6c66a, 12, 5); removeThing(t); scene.remove(m);
          if(i === G.flags.x7){ G.flags.c7 = p; ST.v.found7 = 1; msg('You found the chest!'); }
          else { var r = Math.random(); if(r < .4){ dropCoins(p[0], 0, p[1], 6); msg('Some old coins!'); } else if(r < .75){ var c = spawn({kind:WD('c7'), mods:[], x:p[0], z:p[1], tag:'step'}); c.state = 'chase'; c.vy = 8; msg(fill('A {c7} was napping down there!')); } else msg(pick(['Just an old sock.', 'A very nice rock. Not treasure.', 'Somebody\'s lost left shoe.'])); } }}); }); },
      done:function(){ return ST.v.found7; }, exit:function(){ ST.hot = null; clearThings('x7'); }, page:'Oliver dug, and dug, and dug. And there it was: a purple chest with a storybook lock.'},
    {enter:chest7, blank:{text:'The chest was guarded by a {m7b} {c7b} who loved to {act7}.', blanks:{m7b:'mod', c7b:'creature', act7:'action'}}, then:function(){ G.action = WD('act7'); }},
    {goal:function(){ return ST.v.bossGone ? 'Open the chest!' : fill('Get past the {m7b} {c7b}'); }, at:function(){ return bossAt() || {x:G.flags.c7[0], z:G.flags.c7[1]}; }, respawn:[120, -20],
      enter:function(){ chest7(); var c = G.flags.c7 || XS[0]; G.flags.c7 = c; ensureBoss({kind:WD('c7b'), mods:[WD('m7b')], x:c[0] + 3, z:c[1] + 3, hp:2, scale:1.35});
        thing({x:c[0], z:c[1], r:4, tag:'x7', cond:function(){ return ST.v.bossGone; }, label:function(){ return 'Open the chest'; }, fn:function(){ ST.v.open7 = 1; puff(c[0], groundAt(c[0], c[1]) + 1.5, c[1], [0xffd84a, 0xfff27a], 30, 8); } }); },
      done:function(){ return ST.v.open7; }, exit:function(){ G.buff.dmg += .25; G.coins += 50; clearThings('x7'); msg('The Golden ' + W_('thing', WD('gold7')).n + '! Your swings hit harder now.'); },
      page:'Inside was the Golden {gold7}, shining like the sun. From then on, every swing Oliver took hit a little harder.'}
  ]};

// ================= 8. THE ICE CAVE ECHO =================
var LAN8 = [[-91, -141], [-113, -147], [-99, -165]];
function lanterns8(){ if(ST.v.lan) return; ST.v.lan = LAN8.map(function(p, i){ var g = new T.Group(), y = groundAt(p[0], p[1]); g.position.set(p[0], y, p[1]); add(g, 'cyl6', C(0x8a9ab0), 0, 1.1, 0, .3, 2.2, .3); var b = add(g, 'sph', B(0x9ab8c8), 0, 2.6, 0, 1.1); extra(g); return {x:p[0], z:p[1], b:b, lit:false}; });
  var f = new T.Group(); f.position.set(-76, groundAt(-76, -133), -133); add(f, 'cone', B(0xff8a2a), 0, .7, 0, 1.2, 1.6, 1.2); add(f, 'cone', B(0xffd84a), 0, .5, 0, .7, 1, .7); for(var i = 0; i < 5; i++) add(f, 'cyl6', M('tex-wood', 1), Math.cos(i*1.26)*.7, .15, Math.sin(i*1.26)*.7, .2, 1, .2, 1.57, i*1.26); extra(f); }
CHAPTERS[8] = {title:'The Ice Cave Echo', place:'icecave', sky:'night', start:[-73, -129], face:.92,
  intro:'North of the swamp was a cave of sparkling blue ice. It was very quiet inside. Too quiet. Every word that had ever been read out loud was still bouncing around in there...',
  steps:[
    {enter:function(){ ensureWords({m2:'mod', c2:'creature', m2b:'mod'}); }, blank:{text:'A cold echo rolled through the cave... and out of the ice stepped {m2} {c2:pl}. The very same ones from the forest! Only now they were frozen.', blanks:{}, say:'Wait a minute. I have read these words before...', pose:4}},
    {blank:{text:'To melt the ice, Oliver needed something warm: a hot, steaming {warm8}. His teeth chattered so hard that he started to {act8}.', blanks:{warm8:'thing', act8:'action'}}, then:function(){ G.action = WD('act8'); }},
    {goal:function(){ return fill('Carry the hot {warm8} to the ice lanterns (' + (ST.v.lit || 0) + ' of 3)'); }, say:'If it gets cold, warm it up again at the campfire by the cave door.', at:function(){ return ST.v.warm > 0 ? nearestOf(ST.v.lan.filter(function(l){ return !l.lit; })) : {x:-76, z:-133}; }, respawn:[-73, -129],
      enter:function(){ ensureWords({m2:'mod', c2:'creature'}); lanterns8(); ST.v.lit = 0; ST.v.warm = 50; pack({kind:WD('c2'), mods:mods2(WD('m2'), 'frozen')}, 6, -102, -152, 17); ST.meter = function(){ return {label:fill('Hot {warm8}'), k:ST.v.warm/50, icon:'ic-' + WD('warm8')}; }; },
      tick:function(dt){ var v = ST.v; if(v.warm > 0){ v.warm -= dt; if(v.warm <= 0) caption(fill('Brrr! The {warm8} went cold. Warm it up at the campfire.'), 4); } if(near(-76, -133, 4) && v.warm < 49){ if(v.warm <= 0) SFX.heal(); v.warm = 50; }
        v.lan.forEach(function(l){ if(!l.lit && v.warm > 0 && near(l.x, l.z, 3.4)){ l.lit = true; l.b.material = B(0xffb03a); v.lit++; SFX.win(); ringFx(l.x, groundAt(l.x, l.z), l.z, 14, .8, 0xffb03a); ents.forEach(function(e){ if(!e.gone && dist(e.x, e.z, l.x, l.z) < 14){ e.ice = 0; e.stun = 2; sayE(e, 'Ahh, toasty!', '#ffb03a'); } }); } }); },
      done:function(){ return ST.v.lit >= 3; }, exit:function(){ ST.meter = null; }, page:'Oliver lit all three ice lanterns with the hot {warm8}, and the frozen {c2:pl} thawed out, one drip at a time.'},
    {goal:'Go to the middle of the cave', at:function(){ return {x:-102, z:-152}; }, when:function(){ return near(-102, -152, 14); }, blank:{text:'Then the frozen leader woke up. It was still {m2}, but now it was {m8} too. And the echo made it {wx8} inside the cave!', blanks:{m8:['mod', null, ['m2'], ['frozen']], wx8:'weather'}}, then:function(){ setWeather(WD('wx8')); }},
    {goal:'Thaw out the frozen leader!', at:bossAt, respawn:[-80, -134], enter:function(){ ensureWords({m2:'mod', c2:'creature'}); ensureBoss({kind:WD('c2'), mods:[WD('m2'), 'frozen', WD('m8')].filter(function(m, i, a){ return a.indexOf(m) === i; }), x:-103, z:-155, hp:2.6, scale:1.55}); },
      done:function(){ return ST.v.bossGone; }, page:'The leader melted into a puddle of giggles and slid away home. The echo said "home... home... home..." and was quiet.'}
  ]};

// ================= 9. VOLCANO BAKE-OFF =================
var POT = [89, -141];
function chef9(){ var b = ensureBoss({kind:WD('c9'), mods:['fiery'], hat:true, x:100, z:-160, hp:2.4, scale:1.4, shield:true, shieldSay:'The chef is too tough! Put food in the pot!'}); b.noActDmg = true; return b; }
function judges9(){ if(ST.v.judges) return; ST.v.judges = [[109, -161], [112, -156], [114, -151]].map(function(p){ return spawn({kind:WD('c9j'), mods:[], x:p[0], z:p[1], still:true, calm:true, calmSay:'We are the judges!', tag:'judge', scale:.9}); }); }
function food9(){ if(itemsTagged('story').length || ST.v.carry) return; var a = rnd(0, 6.28), r = rnd(7, 14); storyItem(WD('food9'), 100 + Math.cos(a)*r, -150 + Math.sin(a)*r, function(){ ST.v.carry = 1; msg(fill('Got {food9:a}! Take it to the big pot.')); }); }
CHAPTERS[9] = {title:'Volcano Bake-Off', place:'volcano', sky:'sunset', start:[66, -119], face:-.82,
  intro:'On top of the volcano was the hottest kitchen in the kingdom, with a giant stone oven and lava bubbling like soup. Today was the big bake-off.',
  steps:[
    {goal:'Climb up to the crater kitchen', at:function(){ return {x:100, z:-150}; }, when:function(){ return near(100, -150, 23); }, blank:{text:'In the crater kitchen stood the volcano chef: a fiery {c9} in a tall white hat. Today\'s bake-off recipe was {m9} {food9} soup.', blanks:{c9:'creature', m9:'mod', food9:'thing'}}},
    {enter:function(){ chef9().state = 'still'; }, blank:{text:'The three judges were {c9j:pl}, and the weather over the volcano was {wx9}.', blanks:{c9j:'creature', wx9:'weather'}}, then:function(){ setWeather(WD('wx9')); }},
    {goal:function(){ return fill(ST.v.carry ? 'Toss the {food9} into the big pot! (' + (ST.v.soup || 0) + ' of 3)' : 'Find {food9:a} for the soup (' + (ST.v.soup || 0) + ' of 3)'); }, say:'Grab the food and drop it in the big pot. The chef will try to stop you!', respawn:[84, -134],
      at:function(){ return ST.v.carry ? {x:POT[0], z:POT[1]} : nearestOf(itemsTagged('story')); },
      enter:function(){ ST.v.soup = 0; ST.v.carry = 0; chef9().state = 'chase'; judges9(); food9(); },
      tick:function(){ var v = ST.v; food9(); if(v.carry && near(POT[0], POT[1], 4.2)){ v.carry = 0; v.soup++; SFX.win(); beep(120, .5, 'sawtooth', .08, 60); ringFx(POT[0], 14.2, POT[1], 12, .8, 0x8ad84a); floatAt(POT[0], 17, POT[1], 'BURP!', '#8f8', true);
          var b = chef9(); b.hp = Math.max(1, b.max*(1 - v.soup/3)); b.dizzy = 5; b.stun = 3; sayE(b, 'My soup!', '#ffd84a');
          if(v.soup < 3) for(var i = 0; i < 2; i++){ var s = spawn({kind:'slime', mods:[WD('m9')], x:POT[0] + 2 + i, z:POT[1] + 2, tag:'step', scale:.8}); s.state = 'chase'; s.vy = 9; } } },
      done:function(){ return ST.v.soup >= 3; }, exit:function(){ var b = bossAt(); if(b){ b.onGone = null; leave(b, 'Delicious! You win, Oliver!'); } clearEnts('step'); clearItems('story'); },
      page:'Plop, plop, plop. The {m9} {food9} soup bubbled, burped, and was perfect. Even the chef had to agree.'},
    {enter:judges9, blank:{text:'The judges tasted the soup. They loved it so much that they all began to {act9}.', blanks:{act9:'action'}}, then:function(){ G.action = WD('act9'); }},
    {goal:function(){ return fill('Join the party: press ACTION and {act9}!'); }, enter:judges9, acted:function(){ ST.v.did9 = 1; }, done:function(){ return ST.v.did9; },
      exit:function(){ G.maxHp += 2; G.hp = G.maxHp; (ST.v.judges || []).forEach(function(e){ e.calm = false; leave(e, 'Ten out of ten!'); }); msg('The Golden Ladle! One more heart.'); }, page:'Oliver joined in, won the Golden Ladle, and got one more heart for his trouble.'}
  ]};

// ================= 10. UP THE BEANSTALK-ISH =================
function leafMod(){ var m = WD('m10'); ST.climb = !P.onCloud; if(ST.v.leafed) return; ST.v.leafed = 1;
  beanLeaves.forEach(function(p, i){ p.bouncy = m === 'bouncy'; p.icy = m === 'frozen'; if(m === 'giant'){ p.r = 3.5; p.mesh.scale.set(7, .3, 7); } if(m === 'tiny'){ p.r = 2.0; p.mesh.scale.set(4, .3, 4); }
    p.mesh.material = m === 'bouncy' ? C(0xf48ab0) : m === 'frozen' ? C(0xa8e0f8) : m === 'ghostly' ? C(0xd8f0ff, {transparent:true, opacity:.6}) : m === 'sparkly' ? C(0xf2d84a) : C(0x6ac84a);
    if(m === 'sparkly' && i % 2 === 1) item('coin', p.x, p.z, {icon:'ui-coin', h:.6, y:p.y, tag:'leafcoin', fn:function(){ G.coins += 2; SFX.coin(); }}); }); }
function leafTick(){ if(WD('m10') !== 'ghostly') return; var t = performance.now()*.001; beanLeaves.forEach(function(p, i){ var off = i % 3 === 2 && ((t + i) % 5) > 3.6 && P.lastLeaf !== p; p.off = off; p.mesh.visible = !off; }); }
function pctUp(){ return Math.round(clamp((P.y - 2)/(CLOUD_Y - 2), 0, 1)*100); }
var LOST10 = [[128, 120], [203, 108], [196, 62], [134, 70]];
CHAPTERS[10] = {title:'Up the Beanstalk-ish', place:'bean', sky:'day', start:[150, 105], face:-1.03,
  intro:'There was only one place left to look for the Storyteller\'s missing pencil: up. Way, way up. All Oliver needed was something to plant.',
  steps:[
    {blank:{text:'Oliver planted {seed10:a} in the field. By morning it had grown into a giant {seed10}-stalk with {m10} leaves, all the way up to the clouds.', blanks:{seed10:'thing', m10:['mod', ['giant', 'tiny', 'bouncy', 'frozen', 'ghostly', 'sparkly']]}}},
    {goal:function(){ return fill('Climb the {seed10}-stalk! Hop from leaf to leaf (' + pctUp() + '% of the way up)'); }, say:'Jump from leaf to leaf, round and round. If you fall, you pop back to your last leaf.', at:function(){ var i = P.lastLeaf ? P.lastLeaf.leaf + 1 : 0; return beanLeaves[Math.min(40, i)]; },
      enter:leafMod, tick:leafTick, done:function(){ return P.y > 36 && P.ground; }},
    {enter:leafMod, blank:{text:'Halfway up lived a {m10b} {c10} who kept dropping {drop10:pl} on Oliver\'s head.', blanks:{m10b:'mod', c10:'creature', drop10:'thing'}}},
    {goal:function(){ return fill('Keep climbing! Dodge the falling {drop10:pl} (' + pctUp() + '% of the way up)'); }, at:function(){ var i = P.lastLeaf ? P.lastLeaf.leaf + 1 : 0; return i > 40 ? {x:165, z:104} : beanLeaves[Math.min(40, i)]; },
      enter:function(){ leafMod(); var p = beanLeaves[31]; ST.v.dropper = spawn({kind:WD('c10'), mods:[WD('m10b')], x:p.x, z:p.z, y:p.y, still:true, calm:true, calmSay:'Oh! Hello. Sorry about the mess.', tag:'drop', scale:.8}); ST.v.dt = 2; },
      tick:function(dt){ leafTick(); var v = ST.v, e = v.dropper; v.dt -= dt; if(v.dt <= 0 && e && !e.gone && P.y < e.y - 3 && !P.onCloud){ v.dt = 2.4; ringFx(P.x, P.y, P.z, 1.4, .9, 0xff8a7a); var it = item('drop', P.x, P.z, {icon:'ic-' + WD('drop10'), h:1, y:P.y + 13, vy:-3, life:2.2, fn:function(q){ if(q.vy === undefined) return false; P.vx += rnd(-5, 5); P.vz += rnd(-5, 5); floatAt(P.x, P.y + 2.3, P.z, 'Bonk!', '#ffb0a0'); SFX.bonk(); }}); it.wait = .5; }
        if(e && !e.gone && e.state === 'still' && P.y > e.y - 1 && near(e.x, e.z, 5)){ e.calm = false; leave(e, 'Oh! Hello. Sorry about that!'); } },
      done:function(){ return P.onCloud; }, exit:function(){ ST.climb = false; clearEnts('drop'); }, page:'Oliver dodged every last {drop10} (well, most of them) and popped out on top of the clouds.'},
    {enter:function(){ ST.climb = false; }, blank:{text:'The cloud castle belonged to a giant {c10b} who was crying, because it had lost its favorite {lost10}. Up here the weather was {wx10}.', blanks:{c10b:'creature', lost10:'thing', wx10:'weather'}}, then:function(){ setWeather(WD('wx10')); }},
    {goal:function(){ return fill('Find the lost {lost10} somewhere on the clouds'); }, at:function(){ return nearestOf(itemsTagged('story')); }, respawn:[165, 112, CLOUD_Y],
      enter:function(){ ST.climb = false; ST.v.have10 = 0; ST.v.giant = spawn({kind:WD('c10b'), mods:['giant'], x:165, z:67, y:CLOUD_Y, still:true, calm:true, calmSay:'*sniff* Have you seen it?', tag:'giant'}); if(G.flags.l10 === undefined) G.flags.l10 = Math.floor(Math.random()*4); var p = LOST10[G.flags.l10];
        item('thing', p[0], p[1], {icon:'ic-' + WD('lost10'), h:1.3, y:CLOUD_Y, tag:'story', fn:function(){ ST.v.have10 = 1; SFX.pick(); msg(fill('Found the {lost10}!')); }}); var pk = pack({kind:WD('c10'), mods:[WD('m10b')]}, 4, p[0], p[1], 6, {y:CLOUD_Y}); },
      done:function(){ return ST.v.have10; }},
    {goal:function(){ return fill('Bring the {lost10} back to the giant {c10b}'); }, at:function(){ return {x:165, z:68}; }, respawn:[165, 112, CLOUD_Y],
      enter:function(){ ST.climb = false; if(!ST.v.giant) ST.v.giant = spawn({kind:WD('c10b'), mods:['giant'], x:165, z:67, y:CLOUD_Y, still:true, calm:true, tag:'giant'}); },
      done:function(){ return P.onCloud && near(165, 68, 8); }, exit:function(){ G.coins += 100; if(ST.v.giant) sayE(ST.v.giant, 'THANK YOU!', '#8f8'); msg('The Storyteller\'s pencil! And 100 coins.'); },
      page:'The giant {c10b} hugged its {lost10} and gave Oliver a present: the Storyteller\'s missing pencil.'}
  ]};

// ================= 11. THE ERASER =================
var QB11 = [
  {text:'The sky over the paper land turned {q_wx}.', blanks:{q_wx:'weather'}, fx:function(){ setWeather(WD('q_wx')); }},
  {text:'Oliver pulled out a brand new {q_th}.', blanks:{q_th:'thing'}, fx:function(){ G.weapon = WD('q_th'); showWeapon(); msg('New weapon: ' + W_('thing', G.weapon).n + '!'); }},
  {text:'A {q_m} {q_c} jumped in to help!', blanks:{q_m:'mod', q_c:'creature'}, fx:function(){ var e = spawn({kind:WD('q_c'), mods:[WD('q_m')], x:P.x + 2, z:P.z + 2, friendly:true, tag:'pal', life:40, hp:3}); e.state = 'chase'; sayE(e, 'I will help!', '#8f8'); }},
  {text:'He hopped onto {q_r:a}.', blanks:{q_r:'ride'}, fx:function(){ G.ride = WD('q_r'); G.rname = ''; showRide(); P.riding = true; }},
  {text:'He yelled: "{q_ex}!"', blanks:{q_ex:'exclaim'}, fx:function(){ G.exclaim = WD('q_ex'); floatAt(P.x, P.y + 2.8, P.z, W_('exclaim', G.exclaim).n + '!', '#ffd84a', true); SFX.shout(); }},
  {text:'The scribbles were scared of anybody who would {q_a}.', blanks:{q_a:'action'}, fx:function(){ G.action = WD('q_a'); }},
  {text:'A {q_m2} {q_c2} showed up to help too!', blanks:{q_m2:'mod', q_c2:'creature'}, fx:function(){ var e = spawn({kind:WD('q_c2'), mods:[WD('q_m2')], x:P.x - 2, z:P.z + 2, friendly:true, tag:'pal', life:40, hp:3}); e.state = 'chase'; sayE(e, 'Me too!', '#8f8'); }},
  {text:'And then it started {q_wx2} right on the Eraser\'s head.', blanks:{q_wx2:'weather'}, fx:function(){ setWeather(WD('q_wx2')); var b = bossAt(); if(b){ b.stun = 3; sayE(b, 'Hey! Not fair!'); } }}
];
function eraser11(){ if(BOSS && !BOSS.gone) return BOSS; var b = spawn({kind:'eraser', mods:[], x:0, z:-178, boss:true, tag:'boss', leash:99}); b.noJump = true; b.shield = true; b.shieldSay = 'Bonks bounce off! Fill in the stones!'; b.noActDmg = true; b.onGone = function(){ ST.v.bossGone = true; }; b.rub = 0; b.sc = 6; MUS.mood = 'fight';
  b.upd = function(e, dt){ if(ST.i !== 1 || paused) return e.state === 'still'; if(e.stun > 0){ e.stun -= dt; return true; }
    var lit = pedestals.filter(function(p){ return !p.erased; }), t = nearestOf(lit); e.sc -= dt; if(e.sc <= 0){ e.sc = 9; if(entsTagged('scrib').length < 3){ var s = spawn({kind:'scribble', mods:[], x:e.x + 2, z:e.z + 2, tag:'scrib'}); s.state = 'chase'; } }
    if(!t) return true; var dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz) || 1, sp = 2.4 + (ST.v.fill || 0)*.28; e.hx = dx/d; e.hz = dz/d;
    if(d > 3.4){ e.x += dx/d*sp*dt; e.z += dz/d*sp*dt; e.rub = 0; } else { e.rub += dt; if(Math.random() < dt*8) puff(t.x, t.y + 2, t.z, [0xf48ab0, 0xcccccc], 1, 2); if(!(e.sayT > 0)){ e.sayT = 1.2; sayE(e, 'Rub rub rub!', '#f48ab0'); } if(e.rub > 3.2){ e.rub = 0; lightStone(t, false); SFX.no(); msg('A story stone was rubbed out! Fill it in again.'); } }
    return true; };
  return b; }
function stones11(){ if(ST.v.st) return; ST.v.st = 1; pedestals.forEach(function(p, i){ lightStone(p, i < 3); thing({x:p.x, z:p.z, r:4.2, tag:'st11', cond:function(){ return p.erased && ST.i === 1; }, label:function(){ return 'Fill in the blank!'; }, fn:function(){ var q = QB11[(ST.v.qi = (ST.v.qi || 0) + 1) % QB11.length]; ST.busy = true; openBlank({text:q.text, blanks:q.blanks, timer:12, say:'Quick, Oliver! Before he rubs out more!'}, function(){ ST.busy = false; pageAdd(q.text); q.fx(); lightStone(p, true); ST.v.fill = (ST.v.fill || 0) + 1; SFX.win(); ringFx(p.x, p.y, p.z, 8, .6, 0xffd84a); var b = bossAt(); if(b){ b.stun = Math.max(b.stun, 1.6); b.hp = b.max*Math.max(.05, 1 - ST.v.fill/8); sayE(b, 'Hey! I just rubbed that out!', '#f48ab0'); } }); }}); }); }
CHAPTERS[11] = {title:'The Eraser', place:'paper', sky:'paper', start:[0, -148], face:0,
  intro:'Past Last Page Hill the land turned to plain paper. The trees were only pencil lines. And the farther Oliver walked, the more of the story was simply... gone.',
  steps:[
    {blank:{text:'The paper land was going blank. A giant grumpy pink rubber villain was rubbing out the whole story, with pencil scribbles scurrying around his feet. His name was the Eraser.', blanks:{}, say:'Oh no. Not HIM. He rubbed out my grocery list once.', pose:4}},
    {goal:function(){ return 'Fill in the gray story stones faster than the Eraser rubs them out! (' + (ST.v.fill || 0) + ' of 8)'; }, say:'Run to a gray stone and press USE to fill in its blank. Bonk the scribbles if they bug you.', respawn:[0, -150],
      at:function(){ return nearestOf(pedestals.filter(function(p){ return p.erased; })); },
      enter:function(){ ST.v.fill = ST.v.fill || 0; eraser11().state = 'chase'; stones11(); },
      tick:function(dt){ if(!pedestals.some(function(p){ return p.erased; }) && !ST.busy){ ST.v.idle = (ST.v.idle || 0) + (dt || .016); if(ST.v.idle > 5){ ST.v.idle = 0; var lp = pick(pedestals); lightStone(lp, false); SFX.no(); puff(lp.x, lp.y + 2, lp.z, [0xf48ab0, 0xcccccc], 14, 4); msg('The Eraser flicked a crumb and rubbed out a stone! Fill it in again.'); } } else ST.v.idle = 0;
        if(!pedestals.some(function(p){ return !p.erased; })){ caption('Whoops! He rubbed out every stone. Let me scribble a few back in.', 4); SFX.lose(); pedestals.forEach(function(p, i){ lightStone(p, i < 3); }); ST.v.fill = Math.max(0, ST.v.fill - 2); } },
      done:function(){ return ST.v.fill >= 8; }, exit:function(){ clearThings('st11'); clearEnts('scrib'); pedestals.forEach(function(p){ lightStone(p, true); }); }, page:'Eight times Oliver filled in the blanks, faster than the Eraser could rub them out.'},
    {enter:function(){ var b = eraser11(); b.state = 'still'; b.dizzy = 999; }, blank:{text:'With the story full again, the Eraser got dizzy. Oliver finished him off with the mightiest {act11} the kingdom had ever seen.', blanks:{act11:'action'}}, then:function(){ G.action = WD('act11'); }},
    {goal:function(){ return fill('Stand next to the Eraser and press ACTION to {act11}!'); }, at:bossAt, actHard:1, enter:function(){ var b = eraser11(); b.state = 'still'; b.dizzy = 999; },
      acted:function(){ var b = bossAt(); if(b && near(b.x, b.z, 14)){ b.hp = 0; defeat(b); puff(b.x, b.y + 3, b.z, [0xf48ab0, 0xf48ab0, 0xcccccc], 40, 9); } else msg('Get closer to the Eraser!'); },
      done:function(){ return ST.v.bossGone; }, page:'The Eraser crumbled into a pile of pink crumbs, and every word in the kingdom came back.'}
  ]};

// ================= 12. THE END (MAYBE) =================
function favs(){ if(G.w.f_c) return; var m = topWords('mod', 2), set = function(k, t, id){ G.w[k] = id; G.wt[k] = t; }; set('f_m1', 'mod', m[0]); set('f_m2', 'mod', m[1]); set('f_c', 'creature', topWords('creature', 1)[0]); set('f_t', 'thing', topWords('thing', 1)[0]); }
function arena12(){ return arenaOf(G.flags.place12 || 'hill'); }
function final12(mods, frac){ var a = arena12(); favs(); var b = reBoss({kind:WD('f_c'), mods:mods, x:a[0], z:a[1] - 4, hp:4.2, scale:1.7, y:G.flags.place12 === 'clouds' ? CLOUD_Y : undefined}, frac); b.state = 'chase'; return b; }
function family12(){ if(ST.v.fam) return; ST.v.fam = 1; var a = arena12(), y0 = G.flags.place12 === 'clouds' ? CLOUD_Y : undefined; [{top:0x3a4a7a, apron:0x8a5a34, hair:0x5a5a5a, short:1, beard:0x8a8a8a, s:1.12}, {top:0x7a3a9a, gown:1, crown:1, hair:0x6a4226, long:1, s:1.05}, {top:0x4a7a3a, hood:0x3f6a34, hair:0x6a4226, long:1, s:1}, {top:0x2a4a9a, legs:0x2a3050, hair:0x4a3020, s:1.02}, {top:0xe8791c, hair:0xd8a84a, s:.8}].forEach(function(o, i){ var m = figure(['rick', 'laurel', 'karah', 'eli', 'felix'][i], o), an = i*1.256, x = a[0] + Math.cos(an)*13, z = a[1] + Math.sin(an)*13; m.position.set(x, groundAt(x, z, y0), z); m.rotation.y = Math.atan2(a[0] - x, a[1] - z); m.userData.cheer = i; extra(m); }); }
CHAPTERS[12] = {title:'The End (Maybe)', place:'hill', sky:'sunset', start:[0, -68], face:0,
  intro:'One page left. It stood on a hilltop at sunset, as tall as a doorway, glowing gold. Uncle Courtnee turned to it very, very carefully.',
  steps:[
    {enter:favs, blank:function(){ favs(); return {text:'Uncle Courtnee was all out of ideas. So for the very last page he used Oliver\'s favorite words. Out of the page stepped a {f_m1}, {f_m2} {f_c}, waving a giant {f_t}.', blanks:{}, say:'I counted. These are the words you picked the most!', pose:5}; }},
    {blank:{text:'The last battle happened in {pl12}, and the sky was {wx12}.', blanks:{pl12:['place', ['village', 'forest', 'castle', 'desert', 'icecave', 'volcano', 'clouds', 'swamp']], wx12:'weather'}}, then:function(){ G.flags.place12 = WD('pl12'); goPlace(WD('pl12')); setWeather(WD('wx12')); }},
    {goal:'The Last Boss! Bonk it, and use your ACTION word to make it dizzy', at:bossAt, respawn:function(){ return ST.respawn; },
      enter:function(){ if(G.flags.place12){ setSky(PL[G.flags.place12].sky); } if(!G.action) G.action = topWords('action', 1)[0]; final12([WD('f_m1'), WD('f_m2')]); },
      done:function(){ return ST.v.bossGone || (BOSS && BOSS.hp <= BOSS.max*.66); }},
    {enter:function(){ if(!bossAt()) final12([WD('f_m1'), WD('f_m2')], .66); BOSS.state = 'still'; }, blank:{text:'But the story was not done misbehaving. The boss turned {m12} and called a crowd of {c12:pl} to help!', blanks:{m12:['mod', null, ['f_m1', 'f_m2']], c12:'creature'}}},
    {goal:function(){ return fill('Part two! Now it is {m12} too'); }, at:bossAt, respawn:function(){ return ST.respawn; },
      enter:function(){ var b = final12([WD('f_m1'), WD('f_m2'), WD('m12')], .66), a = arena12(); pack({kind:WD('c12'), mods:[], scale:.85}, 4, a[0], a[1], 10, {y:G.flags.place12 === 'clouds' ? CLOUD_Y : undefined}); },
      done:function(){ return ST.v.bossGone || (BOSS && BOSS.hp <= BOSS.max*.33); }},
    {enter:function(){ if(!bossAt()) final12([WD('f_m1'), WD('f_m2'), WD('m12')], .33); BOSS.state = 'still'; family12(); }, blank:{text:'Then the whole family ran in to help, and Oliver knew just what to do: {act12}!', blanks:{act12:'action'}}, then:function(){ G.action = WD('act12'); }},
    {goal:function(){ return fill('Press ACTION to {act12} with the family. Then finish it!'); }, at:bossAt, respawn:function(){ return ST.respawn; },
      enter:function(){ family12(); var b = bossAt() || final12([WD('f_m1'), WD('f_m2'), WD('m12')], .33); b.state = 'chase'; },
      acted:function(){ var b = bossAt(); if(b){ b.hp -= b.max*.12; b.dizzy = 9; if(b.hp <= 0) defeat(b); } },
      done:function(){ return ST.v.bossGone; }, page:'Rick, Laurel, Karah, Eli and Felix cheered. The last boss took a bow and walked back into the page.'},
    {blank:{text:'And so Oliver, his family and one very tired uncle all lived {m12e:ly} ever after. The End. (Maybe.)', blanks:{m12e:'mod'}}}
  ]};

// ================= the family's side quests =================
function qItem(id, x, z, mesh, fn){ var st = G.q[id]; return item('q', x, z, {mesh:mesh, tag:'q_' + id, fn:function(){ st.n++; SFX.pick(); fn && fn(); msg(QUESTS[id].n + ': ' + st.n + ' of ' + QUESTS[id].need); save(); }}); }
function potMesh(){ var g = new T.Group(); add(g, 'cyl', C(0xb8bcc4), 0, .3, 0, .7, .5, .7); add(g, 'cyl6', C(0x6a6a72), .6, .4, 0, .1, .7, .1, 0, 0, 1.57); return g; }
function gemMesh(c){ var g = new T.Group(); add(g, new T.OctahedronGeometry(.4), B(c), 0, .5, 0); return g; }
function appleMesh(){ var g = new T.Group(); add(g, 'sph', B(0xf2c230), 0, .45, 0, .7); add(g, 'cyl6', C(0x6a4226), 0, .85, 0, .06, .2, .06); return g; }
function letterMesh(){ var g = new T.Group(); add(g, 'cyl6', M('tex-wood', 1), 0, .5, 0, .14, 1, .14); add(g, 'box', C(0x3a6ad0), 0, 1.2, 0, .8, .6, .5); add(g, 'box', C(0xd63a36), .45, 1.4, 0, .06, .4, .3); return g; }
var QUESTS = {
  rick:{n:'Pots and Pans', need:5, ask:'Oliver! That clanky robot knight keeps dropping bits of itself. Bring me 5 shiny pots from around the village and the forest road, and I will polish your weapon until it bonks harder.',
    spots:[[10, 108], [-24, 140], [-40, 120], [22, 152], [-58, 122]], start:function(st){ this.spots.slice(st.n).forEach(function(p){ qItem('rick', p[0], p[1], potMesh()); }); },
    ready:function(){ return G.q.rick.n >= 5; }, wait:'Five pots, Oliver. Look around the village and along the forest road.', thanks:'Five fine pots! Hand over that weapon... there. Polished! It will bonk harder now.', reward:function(){ G.buff.dmg += .25; }, after:['Still bonking well?', 'A clean weapon is a happy weapon.']},
  laurel:{n:'The Crown Jewels', need:4, ask:'Oh, Oliver. When that guest sat on my throne, four of my crown jewels rolled right down the castle hill. Could you find them? They sparkle in the grass outside the walls.',
    spots:[[-34, 18, 0x4ad8ff], [36, 4, 0xff6ab0], [-10, -28, 0x8aff6a], [30, 40, 0xffd84a]], start:function(st){ this.spots.slice(st.n).forEach(function(p){ qItem('laurel', p[0], p[1], gemMesh(p[2])); }); },
    ready:function(){ return G.q.laurel.n >= 4; }, wait:'Four jewels, somewhere on the hill outside the castle walls.', thanks:'All four! You are a true hero of the kingdom. Take this: one more heart.', reward:function(){ G.maxHp += 2; G.hp = G.maxHp; }, after:['The castle is always open to you, Oliver.', 'My crown has never looked better.']},
  karah:{n:'Target Practice', need:5, ask:'Think you can hit what you aim at? I hid 5 archery targets in the forest. Bonk every one with whatever you carry and I will teach you my long-reach trick.',
    spots:[[-70, 100], [-84, 118], [-98, 92], [-120, 112], [-108, 124]], start:function(st){ this.spots.forEach(function(p, i){ if(i < st.n) return; target(p[0], p[1], 'archery', function(t){ if(t.done) return; t.done = true; t.mesh.visible = false; st.n++; msg('Target Practice: ' + st.n + ' of 5'); save(); }, 'q_karah'); }); },
    ready:function(){ return G.q.karah.n >= 5; }, wait:'Five targets, all in the forest. Keep your eyes open.', thanks:'Every single one! Here is the trick: reach a little farther than you think you can. And take these coins.', reward:function(){ G.buff.reach += .15; G.coins += 60; }, after:['Nice shooting. I mean bonking.', 'The forest feels safer with you around.']},
  eli:{n:'Special Delivery', need:3, ask:'Oliver! *huff* Three letters, and I only have two legs! Deliver them for me: the village signpost, the stable, and the castle gate. But they are due in 90 seconds!',
    spots:[[4, 112], [78, 144], [-3, 47]], start:function(){}, againLabel:'Ready, set, GO!', again:function(){ var st = G.q.eli, me = this; st.n = 0; clearItems('q_eli'); this.spots.forEach(function(p){ qItem('eli', p[0], p[1], letterMesh()); }); ST.timer = {t:90, q:'eli', label:'Special Delivery', out:function(){ if(st.n < 3){ clearItems('q_eli'); st.n = 0; msg('Out of time! Talk to Eli to try again.'); SFX.no(); } }}; },
    ready:function(){ return G.q.eli.n >= 3; }, wait:'Signpost, stable, castle gate. 90 seconds. A ride helps! Ready?', thanks:'You did it! *huff* You are nearly as fast as me. Here: my secret running trick.', reward:function(){ G.buff.run += .12; }, after:['Can not stop! Running!', 'Left, right, left, right...']},
  felix:{n:'Squire Sprint', need:8, ask:'Race me! Well, race my BEST TIME. Eight rings around the meadow in 45 seconds. You will need a ride!',
    start:function(){}, againLabel:'Start the sprint!', again:function(){ var st = G.q.felix; if(!G.ride){ msg('You need a ride first. One shows up in chapter 3.'); return; } st.n = 0; EXTRA.filter(function(m){ return m.userData.tag === 'felix'; }).forEach(function(m){ scene.remove(m); }); var rings = ringCourse(MEADOW_RING, 'felix'); P.riding = true;
      ST.timer = {t:45, q:'felix', label:'Squire Sprint', rings:rings, tick:function(){ ringShow(rings, st.n); var r = rings[st.n]; if(r && near(r.x, r.z, 4)){ st.n++; SFX.coin(); } if(st.n >= 8){ ST.timer = null; rings.forEach(function(q){ scene.remove(q.m); }); msg('You beat the time! Tell Felix.'); SFX.win(); } }, out:function(){ rings.forEach(function(q){ scene.remove(q.m); }); if(st.n < 8){ st.n = 0; msg('Out of time! Talk to Felix to try again.'); SFX.no(); } }}; },
    ready:function(){ return G.q.felix.n >= 8; }, wait:'Eight rings, 45 seconds, on your ride. Ready?', thanks:'WHOA. You beat my best time! Okay, okay. Here is my secret: lean forward. Your ride will go faster now.', reward:function(){ G.buff.ride += .12; }, after:['Race you later!', 'One day I will have a ride as cool as yours.']},
  granny:{n:'Golden Apples', need:6, ask:'My six golden apples rolled away, dearie, clear across the kingdom! One by the big twisty tree, one at the swamp shrine, one by the giant teapot, one at the ice cave door, one at the foot of the volcano and one in the beanstalk field.',
    spots:[[-106, 106], [-182, -4], [152, -40], [-70, -126], [64, -112], [156, 100]], start:function(st){ var got = st.got = st.got || []; this.spots.forEach(function(p, i){ if(got.indexOf(i) >= 0) return; qItem('granny', p[0], p[1], appleMesh(), function(){ got.push(i); }); }); },
    ready:function(){ return G.q.granny.n >= 6; }, wait:'Six golden apples: the big tree, the swamp shrine, the giant teapot, the ice cave door, the volcano and the beanstalk field.', thanks:'All six! Bless you, dearie. Take my lucky basket. Coins will find you twice as easily now.', reward:function(){ G.buff.luck = 1; }, after:['Have a pie, dearie.']}
};
