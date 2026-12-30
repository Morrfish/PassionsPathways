// The game itself: saving, sound, Oliver, creatures built from words, weapons, rides, weather and the story engine.
'use strict';
var KEYP = 'mfg-oliver-';
function lsGet(k){ try{ return JSON.parse(localStorage.getItem(KEYP + k)); }catch(e){ return null; } }
function lsSet(k, v){ try{ localStorage.setItem(KEYP + k, JSON.stringify(v)); }catch(e){} }
var META = (function(){ var m = lsGet('meta') || {}; if(m.sound === undefined) m.sound = true; m.custom = m.custom || {tunic:0, cape:0, hat:0, bag:0}; m.found = m.found || []; m.books = m.books || []; m.stories = m.stories || 0; return m; })();
var G = null, running = false, paused = false;
function fresh(){ META.stories++; return {v:1, ch:1, step:0, maxCh:1, w:{}, wt:{}, cnt:{}, pages:{}, titles:{}, hp:10, maxHp:10, coins:0, weapon:null, wname:'', ride:null, rname:'', action:null, exclaim:null, weather:'sunny', feel:null, q:{}, flags:{}, buff:{dmg:0, run:0, ride:0, reach:0, luck:0}, been:['village'], no:META.stories, pos:null}; }
function save(){ if(G && running){ G.pos = [P.x, P.z, P.y]; lsSet('save', G); } lsSet('meta', META); }
function loadSave(){ var s = lsGet('save'); return s && s.v === 1 && s.w ? s : null; }

// ---------- sound: little beeps and a music box, all made in code ----------
var AC = null;
function audio(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } if(AC && AC.state === 'suspended') AC.resume(); return AC; }
function beep(f, d, type, vol, to, when){ if(!META.sound || !AC) return; try{ var t = AC.currentTime + (when || 0), o = AC.createOscillator(), q = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if(to) o.frequency.exponentialRampToValueAtTime(to, t + d); q.gain.setValueAtTime(vol || .05, t); q.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q); q.connect(AC.destination); o.start(t); o.stop(t + d + .02); }catch(e){} }
var NOISE = null;
function whoosh(d, vol, f){ if(!META.sound || !AC) return; try{ if(!NOISE){ NOISE = AC.createBuffer(1, AC.sampleRate*.5, AC.sampleRate); var a = NOISE.getChannelData(0); for(var i = 0; i < a.length; i++) a[i] = Math.random()*2 - 1; } var s = AC.createBufferSource(), b = AC.createBiquadFilter(), q = AC.createGain(), t = AC.currentTime; s.buffer = NOISE; b.type = 'bandpass'; b.frequency.value = f || 900; q.gain.setValueAtTime(vol || .08, t); q.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(q); q.connect(AC.destination); s.start(t); s.stop(t + d); }catch(e){} }
var SFX = {
  pick:function(){ beep(660, .12, 'triangle', .07, 990); }, card:function(){ beep(520, .06, 'square', .03); }, coin:function(){ beep(988, .07, 'square', .04); beep(1319, .12, 'square', .04, 0, .07); },
  bonk:function(){ beep(220, .12, 'square', .07, 90); whoosh(.1, .06, 500); }, swing:function(){ whoosh(.16, .05, 1400); }, hurt:function(){ beep(300, .25, 'sawtooth', .06, 110); },
  poof:function(){ whoosh(.3, .09, 700); beep(520, .2, 'triangle', .05, 1040); }, jump:function(){ beep(330, .12, 'sine', .04, 520); }, heal:function(){ beep(523, .1, 'triangle', .05); beep(784, .16, 'triangle', .05, 0, .1); },
  win:function(){ [523, 659, 784, 1047].forEach(function(f, i){ beep(f, .22, 'triangle', .06, 0, i*.12); }); }, lose:function(){ beep(392, .2, 'triangle', .06, 196); beep(262, .4, 'triangle', .06, 131, .2); },
  teller:function(){ beep(180, .08, 'square', .04); beep(240, .1, 'square', .04, 0, .09); beep(200, .12, 'square', .04, 0, .2); }, squeak:function(){ beep(900, .14, 'sawtooth', .05, 1700); }, toot:function(){ beep(160, .4, 'sawtooth', .08, 120); },
  shout:function(){ beep(300, .3, 'sawtooth', .06, 520); beep(450, .3, 'square', .03, 700); }, page:function(){ whoosh(.25, .07, 2200); }, star:function(){ beep(1200, .15, 'sine', .05, 2000); }, crack:function(){ whoosh(.12, .1, 3000); },
  ribbit:function(){ beep(190, .08, 'square', .05, 260); beep(190, .1, 'square', .05, 280, .1); }, no:function(){ beep(200, .15, 'square', .04, 150); }
};
// the music box: a gentle tune that changes with the place and gets busier in a fight
var MUS = {t:0, i:0, mood:'calm'}, SCALES = {calm:[262, 294, 330, 392, 440, 523, 587, 659], fight:[220, 262, 294, 330, 392, 440, 523, 587], paper:[262, 311, 349, 392, 466, 523, 622, 698]};
var TUNE = [0, 2, 4, 2, 5, 4, 2, -1, 0, 2, 4, 5, 7, 5, 4, -1, 3, 5, 7, 5, 4, 2, 4, -1, 2, 4, 3, 1, 0, -1, 0, -1];
function music(){ if(!META.sound || !AC || paused && !running) return; var now = AC.currentTime; if(MUS.t < now) MUS.t = now; var step = MUS.mood === 'fight' ? .17 : .27;
  while(MUS.t < now + .25){ var n = TUNE[MUS.i % TUNE.length], sc = SCALES[MUS.mood] || SCALES.calm, w = MUS.t - now; if(n >= 0) beep(sc[n], step*1.6, 'triangle', .022, 0, w); if(MUS.i % 4 === 0) beep(sc[0]/2*(MUS.i % 16 === 8 ? 1.5 : 1), step*3, 'sine', .03, 0, w); MUS.i++; MUS.t += step; } }

// ---------- Oliver ----------
var hero = figure('oliver', {top:TUNICS[0], legs:0x5a4630, boots:0x6a4226, hair:0xa8642c, cape:0xb83a34, bag:0x8a5a34, sleeve:0xf2e2c8, s:.95}); scene.add(hero);
var HP = hero.userData.parts;
(function(){ for(var i = 0; i < 9; i++){ var a = i*.7 + .35; add(HP.head, 'sph', C(0xa8642c), Math.sin(a)*.29, .02 + (i % 3)*.1, Math.cos(a)*.24 - .1, .26); } add(HP.head, 'sph', C(0xa8642c), .1, .24, .2, .3, .16, .2); add(HP.head, 'sph', C(0xa8642c), -.12, .25, .19, .28, .16, .2); })();
var weaponM = new T.Mesh(GEO.plane, new T.MeshBasicMaterial({transparent:true, alphaTest:.3, side:T.DoubleSide})); weaponM.visible = false; weaponM.position.set(0, .35, .25); weaponM.rotation.set(0, Math.PI/2, .5); weaponM.scale.setScalar(1.25); HP.hand.add(weaponM);
var heroShadow = shadow(1.1), rideM = null, rideKind = null;
hero.userData.onModel = function(){ dress(HP, META.custom); showWeapon(); }; if(hero.userData.mp) hero.userData.onModel();
function showWeapon(){ var w = G && !BE.on && G.weapon; if(hero.userData.mp) holdModel(hero, w || null); weaponM.visible = !!w; if(w){ var o = stex('ic-' + w); weaponM.material.map = o.t; weaponM.material.needsUpdate = true; weaponM.scale.setScalar(w === 'noodle' || w === 'fishingpole' || w === 'mop' || w === 'baguette' ? 1.7 : 1.3); } }
function showRide(){ var k = G && G.ride; if(rideKind === k) return; if(rideM){ scene.remove(rideM); rideM = null; } rideKind = k; if(k){ rideM = rideModel(k); rideM.visible = false; scene.add(rideM); } }
var P = {x:0, y:2, z:136, vx:0, vz:0, vy:0, yaw:Math.PI, ground:true, walk:0, atk:0, atkCd:0, inv:0, stink:0, chill:0, riding:false, combo:0, lastLeaf:null, hits:0, lureCd:0, actCd:0, spd:0, bow:0};
var camYaw = 0, camPitch = .3, camSnap = true, shake = 0, camPos = new T.Vector3(), lookIdle = 9, camFace = 0;
var IN = {mx:0, mz:0, lx:0, ly:0, jump:0, attack:0, use:0, action:0, ride:0, view:0, sneak:0, beast:0, rock:0, roar:0}, PREV = {};
function edge(k){ return IN[k] && !PREV[k]; }
var ents = [], shots = [], zones = [], items = [], things = [], targets = [], floats = [], npcs = [];
function floatAt(x, y, z, s, col, big){ floats.push({x:x, y:y, z:z, s:s, col:col || '#fff', t:big ? 1.6 : 1.1, t0:big ? 1.6 : 1.1, big:big}); if(floats.length > 24) floats.shift(); }
function sayE(e, s, col){ floatAt(e.x, e.y + e.h + .5, e.z, s, col || '#fff'); }
function placeP(x, z, y){ P.x = x; P.z = z; P.y = y === undefined ? groundAt(x, z) : y; P.vx = P.vz = P.vy = 0; camSnap = true; P.lastLeaf = null; }
function feel(){ return G && G.feel && ST.ch === 1 ? G.feel : null; }
function heal(n){ G.hp = Math.min(G.maxHp, G.hp + n); }
function hurtPlayer(d, x, z, push){
  if(P.inv > 0 || !running || paused) return;
  if(BE.on){ beastBoing(x, z); return; }   // Smash Mode: nothing hurts the Story Beast
  var R = P.riding && RIDE[G.ride];
  G.hp -= d; P.inv = 1.3; SFX.hurt(); if(!calm) shake = .3; floatAt(P.x, P.y + 2.2, P.z, 'Ouch!', '#ff8a7a');
  if(!(R && R.sticky)){ var dx = P.x - x, dz = P.z - z, l = Math.hypot(dx, dz) || 1; P.vx += dx/l*(push || 8); P.vz += dz/l*(push || 8); if(P.ground) P.vy = 5; }
  if(G.hp <= 0) oops();
}
// never a dead end: Uncle Courtnee just reads that part again
function oops(){ G.hp = G.maxHp; P.inv = 3; var s = ST.step, r = (s && s.respawn) || ST.respawn || ARRIVE.village; if(typeof r === 'function') r = r(); placeP(r[0], r[1], r[2]); ents.forEach(function(e){ if(!e.still && e.state !== 'leave') { e.x = e.home.x; e.z = e.home.z; e.state = e.f.sleep ? 'sleep' : 'idle'; } }); SFX.lose(); caption(pick(OOPS), 4); if(s && s.onOops) s.onOops(); }

function updPlayer(dt){
  var R = P.riding && G.ride ? RIDE[G.ride] : null, fp = META.fp, mx = IN.mx, mz = IN.mz, l = Math.hypot(mx, mz), fl = feel();
  if(l > 1){ mx /= l; mz /= l; l = 1; }
  var fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw), wx = rx*mx + fx*mz, wz = rz*mx + fz*mz;
  var spd = R ? R.spd*(1 + G.buff.ride) : 7.4*(1 + G.buff.run);
  if(BE.on) spd *= 1.25; else if(IN.sneak && !R) spd *= .38; if(P.stink > 0) spd *= .62; if(P.chill > 0) spd *= .6; if(fl === 'tiny') spd *= .85; if(fl === 'sleepy') spd *= .9;
  var hW = heightW(P.x, P.z), inWater = hW < .4 && P.y < .5 && !(R && R.fly); if(inWater) spd *= .7;
  var wet = G.weather === 'snowing' && G.weapon !== 'umbrella' && !(R && R.sticky), grip = (R ? R.grip : 1)*(wet ? .22 : 1);
  if(R && R.hill){ var ahead = heightW(P.x + Math.sin(P.yaw)*2, P.z + Math.cos(P.yaw)*2); spd *= clamp(1 + (P.y - ahead)*.35, .8, 1.6); }
  var tvx = 0, tvz = 0;
  if(R){ // rides steer: they turn toward where you point at their own pace
    if(l > .1){ var want = Math.atan2(wx, wz), dy = angDiff(want, P.yaw), st = R.turn*dt*(1 + G.buff.ride*.5); P.yaw += clamp(dy, -st, st); }
    tvx = Math.sin(P.yaw)*spd*l; tvz = Math.cos(P.yaw)*spd*l;
  } else { tvx = wx*spd; tvz = wz*spd; if(fp) P.yaw = camYaw + Math.PI; else if(l > .1) P.yaw += angDiff(Math.atan2(wx, wz), P.yaw)*Math.min(1, dt*14); }
  var pl0 = P.ground ? platAt(P.x, P.z, P.y) : null; if(pl0 && pl0.icy) grip *= .25;
  var k = Math.min(1, dt*(R ? R.acc/R.spd*5 : 13)*grip*(P.ground || (R && R.fly) ? 1 : .35)); P.vx += (tvx - P.vx)*k; P.vz += (tvz - P.vz)*k;
  if(G.weather === 'windy' && G.weapon !== 'umbrella' && !(R && R.sticky)){ P.x += (P.ground ? 1.5 : 4)*dt; }
  // jump, float, fly
  var jv = R ? R.jump : 10.6; if(fl === 'bouncy') jv *= 1.35; if(fl === 'giant') jv *= 1.15; if(BE.on && !R) jv = BEAST.jump;
  var pl = P.ground ? platAt(P.x, P.z, P.y) : null; if(pl && pl.bouncy) jv *= 1.45;
  if(edge('jump') && P.ground && jv > 0){ P.vy = jv; P.ground = false; SFX.jump(); }
  if(R && R.fly){ var gh = Math.max(groundAt(P.x, P.z, P.y), .45), want2 = gh + (IN.jump ? 6 : 1.1); P.vy = (want2 - P.y)*3; P.ground = true; }
  else { P.vy -= 26*dt; if(G.weapon === 'umbrella' && IN.jump && P.vy < -3) P.vy = -3; }
  // move, bumping into solid things and staying out of deep water
  var nx = P.x + P.vx*dt, nz = P.z + P.vz*dt, i, c, d, rad = R ? .9 : .5;
  for(i = 0; i < COLL.length; i++){ c = COLL[i]; d = dist(nx, nz, c.x, c.z); if(d < c.r + rad && d > .001){ if(c.top !== undefined && P.y > c.top) continue; nx = c.x + (nx - c.x)/d*(c.r + rad); nz = c.z + (nz - c.z)/d*(c.r + rad); } }
  if(!(R && R.fly) && heightW(nx, nz) < -.5 && platY(nx, nz, P.y) < -100 && heightW(P.x, P.z) >= -.5){ nx = P.x; nz = P.z; P.vx *= .3; P.vz *= .3; if(!(P.deepT > performance.now())){ P.deepT = performance.now() + 6000; msg('Too deep to wade! Look for the bridge.'); } }
  nx = clamp(nx, -214, 214); nz = clamp(nz, -214, 214);
  if(P.y > CLOUD_Y - 2 && P.onCloud){ d = dist(nx, nz, 165, 95); if(d > 57){ nx = 165 + (nx - 165)/d*57; nz = 95 + (nz - 95)/d*57; } }
  P.x = nx; P.z = nz; P.y += P.vy*dt;
  var gy = groundAt(P.x, P.z, P.y);
  if(!(R && R.fly)){ if(P.y <= gy){ if(!P.ground && P.vy < -12){ puff(P.x, gy + .2, P.z, 0xf4ead8, 5, 3); if(BE.on) beastLand(P.vy); } P.y = gy; P.vy = 0; P.ground = true; var lp = platAt(P.x, P.z, P.y); if(lp && lp.leaf !== undefined) P.lastLeaf = lp; P.onCloud = !!(lp && lp.cloud); if(!lp) P.onCloud = false; } else if(P.y > gy + .25) P.ground = false; }
  if(ST.climb && P.lastLeaf && P.y < P.lastLeaf.y - 7 && !P.onCloud){ placeP(P.lastLeaf.x, P.lastLeaf.z, P.lastLeaf.y); caption('Whoops! Back on the leaf you go.', 2.5); }
  if(ST.climb && P.riding){ P.riding = false; msg('No rides on the beanstalk. Hop!'); }
  if(P.onCloud && P.riding && G.ride !== 'carpet') { /* clouds hold anything */ }
  P.spd = Math.hypot(P.vx, P.vz); P.walk += dt*(4 + P.spd*1.1)*(P.spd > .3 ? 1 : 0);
  if(P.atkCd > 0) P.atkCd -= dt; if(P.atk > 0) P.atk -= dt; if(P.inv > 0) P.inv -= dt; if(P.stink > 0) P.stink -= dt; if(P.chill > 0) P.chill -= dt; if(P.actCd > 0) P.actCd -= dt; if(P.lureCd > 0) P.lureCd -= dt; if(P.bow > 0) P.bow -= dt;
  if(IN.attack && P.atkCd <= 0) doAttack();
  if(edge('action')) doAction();
  if(edge('ride')) toggleRide();
  if(edge('view')){ META.fp = !META.fp; camSnap = true; msg(META.fp ? 'Looking through Oliver\'s eyes' : 'Looking over Oliver\'s shoulder'); }
  if(edge('use')){ var t = nearThing(); if(t) t.fn(t); }
  beastTick(dt);
  // cart rams, snail slimes
  if(R && R.ram && P.spd > 9) ents.forEach(function(e){ if(!e.gone && !e.friendly && !e.calm && e.state !== 'leave' && dist(e.x, e.z, P.x, P.z) < 1.4 + e.h*.4 && !(e.ramT > 0)){ e.ramT = .8; hitEnt(e, 1.5, {push:10}, true); } });
  // pick things up
  for(i = items.length - 1; i >= 0; i--){ var it = items[i]; if(!it) continue; d = dist(it.x, it.z, P.x, P.z); if(it.magnet && d < 5 && d > .1){ it.x += (P.x - it.x)/d*dt*9; it.z += (P.z - it.z)/d*dt*9; } if(d < (R ? 2.4 : 1.7) && Math.abs(it.y - P.y) < 3 && !(it.wait > 0)){ if(it.fn(it) !== false){ scene.remove(it.spr); var ix = items.indexOf(it); if(ix >= 0) items.splice(ix, 1); } } }
}
function drawPlayer(dt){
  var R = P.riding && G.ride ? RIDE[G.ride] : null, fl = feel(), sc = (fl === 'giant' ? 1.7 : fl === 'tiny' ? .5 : 1)*beastScale(), seat = 0, t = performance.now()*.001;
  if(rideM){ rideM.visible = !!R; if(R){ var bob = G.ride === 'carpet' ? Math.sin(t*3)*.12 : G.ride === 'ostrich' || G.ride === 'horse' ? Math.abs(Math.sin(P.walk))*.14 : 0; rideM.position.set(P.x, P.y + bob, P.z); rideM.rotation.y = P.yaw; seat = rideM.userData.seat + bob; var lg = rideM.userData.parts.legs; if(lg) lg.forEach(function(q, i){ q.rotation.x = Math.sin(P.walk + i*3.14)*.7*(P.spd > .5 ? 1 : 0); }); } }
  fpHand(META.fp && G && !paused, G && !BE.on && G.weapon, P.atk, G && G.weapon && THING[G.weapon] ? THING[G.weapon].kind : 'swing', t, P.spd);
  hero.visible = !META.fp && !(P.inv > 0 && P.inv < 1.3 && Math.floor(t*14) % 2 === 0 && !calm);
  hero.position.set(P.x, P.y + seat + (fl === 'ghostly' ? .5 + Math.sin(t*2)*.15 : 0), P.z); hero.rotation.y = P.yaw + (fl === 'backwards' ? Math.PI : 0); hero.scale.setScalar(sc);
  var sit = R && !rideM.userData.stand;
  if(hero.userData.mp) heroAnim(dt, R, sit, fl, t);
  else if(sit){ HP.legL.rotation.x = HP.legR.rotation.x = -1.3; HP.legL.rotation.z = -.35; HP.legR.rotation.z = .35; HP.armL.rotation.x = -.5; if(!(P.atk > 0)) HP.armR.rotation.x = -.5; }
  else { HP.legL.rotation.z = HP.legR.rotation.z = 0; walkAnim(HP, P.walk, R ? 0 : Math.min(.9, P.spd*.14)); if(!P.ground && !R){ HP.legL.rotation.x = .5; HP.legR.rotation.x = -.3; } }
  if(hero.userData.mp){ /* done above */ } else { HP.busy = P.atk > 0; if(P.atk > 0){ var a = 1 - P.atk/.3; HP.armR.rotation.x = -2.4 + a*2.6; HP.armR.rotation.z = .16 - Math.sin(a*3.14)*.5; } else HP.armR.rotation.z = .16;
  HP.body.rotation.x = P.bow > 0 ? Math.sin(Math.min(1, (1.2 - P.bow)*3)*1.57)*.7*(P.bow > .3 ? 1 : P.bow/.3) : 0;
  HP.cape.rotation.x = .16 + Math.min(.9, P.spd*.06) + Math.sin(t*5)*.04; }
  heroShadow.position.set(P.x, groundAt(P.x, P.z, P.y) + .06, P.z); heroShadow.scale.setScalar(R ? 2 : 1.1*sc); heroShadow.visible = true;
  if(fl === 'sparkly' && Math.random() < dt*6) puff(P.x, P.y + 1, P.z, 0xfff27a, 1, 2);
  if(fl === 'stinky' && Math.random() < dt*3) puff(P.x, P.y + .6, P.z, 0x9ac84a, 1, 1.5);
  if(fl === 'fiery' && Math.random() < dt*5) puff(P.x, P.y + .8, P.z, 0xff8a2a, 1, 1.5);
}
// Oliver as the Blender model: pick the clip, then lay the weapon swing, the bow and the riding seat over it
function heroAnim(dt, R, sit, fl, t){
  var m = hero.userData.mp, I = m.info, S = OM.scale, clip = 'Idle', sp = 0, carpet = R && G.ride === 'carpet', talk = typeof DLG !== 'undefined' && DLG && !DLG.cameo;
  if(R) clip = carpet ? 'Drive' : sit ? 'Sit' : 'Idle';
  else if(!P.ground) clip = P.vy < -11 ? 'Fall' : 'Jump';
  else if(P.cheer > 0) clip = 'Cheer';
  else if(P.spd > 4.4){ clip = 'Run'; sp = clamp(P.spd/7.4, .7, 1.8); }
  else if(P.spd > .5){ clip = 'Walk'; sp = clamp(P.spd/2.6, .6, 1.8); }
  else if(talk) clip = 'Talk';
  else if(P.wave > 0) clip = 'Wave';
  if(P.cheer > 0) P.cheer -= dt; if(P.wave > 0) P.wave -= dt;
  mplay(m, clip, clip === 'Jump' || clip === 'Fall' ? .08 : .16, sp); m.update(dt);
  m.root.position.y = R && sit && !carpet ? -I.sitSeatY*S : 0;
  if(R && sit && !carpet){ boneAdd(m, 'UpperLeg.L', 0, .5, 0, true); boneAdd(m, 'UpperLeg.R', 0, -.5, 0, true); }
  if(carpet){ boneTo(m, 'UpperArm.L', -.5, 0, .1, .8); boneTo(m, 'UpperArm.R', -.5, 0, -.1, .8); boneTo(m, 'LowerArm.L', -.4, 0, 0, .8); boneTo(m, 'LowerArm.R', -.4, 0, 0, .8); }
  // the weapon arm: elbow bent so the thing stands up out of the fist, then the swing, poke or toot laid over it
  var wk = G && !BE.on && G.weapon, kind = wk && THING[wk] ? THING[wk].kind : 'swing';
  if(wk && clip !== 'Cheer' && clip !== 'Fall'){ var sw = clip === 'Run' || clip === 'Walk' ? Math.sin(m.mixer ? m.mixer.time*9 : t*9)*.08 : Math.sin(t*2)*.03; boneTo(m, 'UpperArm.R', .15 + sw, 0, -.12, .92); boneTo(m, 'LowerArm.R', -1.75 + sw, 0, 0, .92); boneTo(m, 'Hand.R', 0, 0, 0, .9); }
  if(P.atk > 0){ var a = 1 - P.atk/.3, w = Math.min(1, a*8, (1 - a)*5 + .15), e = a*a*(3 - 2*a);
    if(kind === 'cone'){ boneTo(m, 'UpperArm.R', -.75, 0, .3, w); boneTo(m, 'LowerArm.R', -1.7, 0, 0, w); boneTo(m, 'Hand.R', 1.4, 0, 0, w); boneAdd(m, 'Spine', -.12*w, 0, 0); }
    else if(kind === 'boom' || kind === 'hook'){ boneTo(m, 'UpperArm.R', -2.6 + e*1.6, 0, -.3, w); boneTo(m, 'LowerArm.R', -1.2 + e*1.0, 0, 0, w); boneTo(m, 'Hand.R', 0, 0, 0, w); boneAdd(m, 'Spine', 0, (e - .5)*-.6*w, 0); }
    else if(kind === 'shot'){ boneTo(m, 'UpperArm.R', -1.5 + Math.sin(a*3.14)*.25, 0, -.05, w); boneTo(m, 'LowerArm.R', -.25, 0, 0, w); }
    else if(kind === 'spin'){ boneTo(m, 'UpperArm.R', -.9, 0, -1.1, w); boneTo(m, 'LowerArm.R', -.5, 0, 0, w); }
    else { boneTo(m, 'UpperArm.R', -2.7 + e*2.5, 0, -.3 + Math.sin(a*3.14)*.35, w); boneTo(m, 'LowerArm.R', -1.0 + e*.75, 0, 0, w); boneAdd(m, 'Spine', (e - .4)*.3*w, (e - .5)*-.5*w, 0); }
    if(kind !== 'cone') boneTo(m, 'Hand.R', 0, 0, 0, w); }
  if(P.bow > 0) boneAdd(m, 'Spine', Math.sin(Math.min(1, (1.2 - P.bow)*3)*1.57)*.8*(P.bow > .3 ? 1 : P.bow/.3), 0, 0);
  if(BE.k > 0) beastPose(m, t);
  var cp = hero.userData.cape; if(cp) cp.rotation.x = .04 + Math.min(.95, P.spd*.07) + Math.sin(t*5)*.04*(1 + P.spd*.2) + (P.ground ? 0 : .35);
}
function updCam(dt){
  var R = P.riding && G && G.ride, seat = R && rideM ? rideM.userData.seat : 0, bk = BE.k, tx = P.x, ty = P.y + 1.7 + seat + bk*.75, tz = P.z;   // bk: the Story Beast is taller, so the camera sits higher and further back
  if(camFace > 0){ // a slow turn around Oliver while he is being dressed
    var a = P.yaw + .5 + Math.sin(performance.now()*.0004)*.5; cam.position.set(P.x + Math.sin(a)*4.6 + Math.cos(a)*1.6, P.y + 1.9, P.z + Math.cos(a)*4.6 - Math.sin(a)*1.6); cam.lookAt(P.x + Math.cos(a)*1.6, P.y + 1.1, P.z - Math.sin(a)*1.6); return; }   // Oliver stands to the left of the dress-up panel
  if(META.fp){ var pp = -(camPitch - .25)*1.3; cam.position.set(tx, P.y + 1.55 + seat + bk*1.05, tz); cam.lookAt(tx - Math.sin(camYaw)*Math.cos(pp), P.y + 1.55 + seat + bk*1.05 + Math.sin(pp), tz - Math.cos(camYaw)*Math.cos(pp)); }
  else {
    lookIdle += dt; if(lookIdle > 1.2 && P.spd > 2){ camYaw += angDiff(P.yaw + Math.PI, camYaw)*Math.min(1, dt*(R ? 2.2 : 1.1)); }
    var dd = (R ? 9 : 7) + bk*3.4, cx = tx + Math.sin(camYaw)*Math.cos(camPitch)*dd, cy = ty + Math.sin(camPitch)*dd, cz = tz + Math.cos(camYaw)*Math.cos(camPitch)*dd, gh = groundAt(cx, cz, cy + 1) + .7; if(cy < gh) cy = gh;
    if(camSnap){ camPos.set(cx, cy, cz); camSnap = false; } else { camPos.x += (cx - camPos.x)*Math.min(1, dt*12); camPos.y += (cy - camPos.y)*Math.min(1, dt*12); camPos.z += (cz - camPos.z)*Math.min(1, dt*12); }
    cam.position.copy(camPos); cam.lookAt(tx, ty, tz);
  }
  if(shake > 0){ shake -= dt; cam.position.x += (Math.random() - .5)*shake; cam.position.y += (Math.random() - .5)*shake; }
}
function toggleRide(){ if(BE.on){ msg('The Story Beast is too big to ride. Shrink back first!'); return; } if(!G.ride){ msg('No ride yet. One shows up in chapter 3!'); return; } if(ST.climb){ msg('No rides on the beanstalk. Hop!'); return; } P.riding = !P.riding; beep(P.riding ? 440 : 330, .15, 'triangle', .05, P.riding ? 660 : 220); if(P.riding){ floatAt(P.x, P.y + 3, P.z, (G.rname || W_('ride', G.ride).n) + '!', '#8af0d8'); } }

// ---------- weapons: every THING swings its own way ----------
var BARE = {kind:'swing', dmg:.7, reach:2.2, arc:.9, cd:.4};
function nearestFoe(x, z, range, cone, yaw){ var b = null, bd = 1e9; ents.forEach(function(e){ if(e.gone || e.friendly || e.calm || e.state === 'leave') return; var dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz) - e.h*.3; if(d > range) return; if(cone !== undefined && d > 1.2 && Math.abs(angDiff(Math.atan2(dx, dz), yaw)) > cone) return; if(d < bd){ bd = d; b = e; } }); return b; }
function doAttack(){
  if(BE.on){ beastPound(); return; }
  var w = (G.weapon && THING[G.weapon]) || BARE, reach = w.reach*(1 + G.buff.reach)*(feel() === 'giant' ? 1.5 : 1), e;
  P.atkCd = w.cd; P.atk = .3;
  // turn to face the nearest creature so swings land
  e = nearestFoe(P.x, P.z, w.kind === 'swing' || w.kind === 'spin' || w.kind === 'lure' ? reach + 2.5 : reach, 1.9, META.fp ? P.yaw : P.yaw);
  if(e && !META.fp && !(P.riding && RIDE[G.ride])) P.yaw = Math.atan2(e.x - P.x, e.z - P.z);
  var fy = e ? Math.atan2(e.x - P.x, e.z - P.z) : P.yaw;
  if(feel() === 'polite'){ P.bow = 1.2; floatAt(P.x, P.y + 2.4, P.z, 'Pardon me!', '#fff'); }
  if(G.exclaim && (++P.hits % 4 === 1) && (e || w.kind !== 'swing')){ floatAt(P.x, P.y + 2.8, P.z, W_('exclaim', G.exclaim).n + '!', '#ffd84a', true); SFX.shout(); }
  if(w.kind === 'swing' || w.kind === 'lure'){ SFX.swing(); if(G.weapon === 'rubberchicken') SFX.squeak(); hitArc(reach, w.arc, w.dmg, w, fy);
    if(w.kind === 'lure' && P.lureCd <= 0 && nearestFoe(P.x, P.z, 16)){ P.lureCd = 7; zone('lure', P.x + Math.sin(fy)*6, P.z + Math.cos(fy)*6, 1.2, 6); floatAt(P.x, P.y + 2.4, P.z, 'Snack time!', '#ffe08a'); } }
  else if(w.kind === 'spin'){ SFX.swing(); hitArc(reach, 3.2, w.dmg, w, fy); ringFx(P.x, P.y, P.z, reach, .35, 0x8ad8ff); zone('puddle', P.x, P.z, 2.6, 5); P.yaw += 3.1; }
  else if(w.kind === 'cone'){ SFX.toot(); hitArc(reach, w.arc, w.dmg, w, fy, true); for(var i = 1; i <= 3; i++) ringFx(P.x + Math.sin(fy)*i*2.4, P.y + .8, P.z + Math.cos(fy)*i*2.4, i*1.1, .4, 0xffd84a); }
  else if(w.kind === 'shot'){ SFX.star(); shot({x:P.x, y:P.y + 1.3, z:P.z, yaw:fy, spd:26, dmg:w.dmg, life:.9, kind:'star', mine:true}); }
  else if(w.kind === 'boom'){ SFX.swing(); shot({x:P.x, y:P.y + 1.2, z:P.z, yaw:fy, spd:22, dmg:w.dmg, life:1.3, kind:'boom', mine:true}); }
  else if(w.kind === 'hook'){ SFX.swing(); e = nearestFoe(P.x, P.z, reach, .7, fy); if(e){ ringFx(e.x, e.y + .5, e.z, 1.2, .3, 0xffffff); if(hitEnt(e, w.dmg, w, true) && !e.gone && !e.boss){ e.x = P.x + Math.sin(fy)*2.2; e.z = P.z + Math.cos(fy)*2.2; e.stun = Math.max(e.stun, .8); sayE(e, 'Yoink!', '#8af0d8'); } } else floatAt(P.x + Math.sin(fy)*4, P.y + 1.5, P.z + Math.cos(fy)*4, 'Plop.', '#cfe'); }
}
function hitArc(reach, arc, dmg, w, yaw, magic){ var any = false;
  ents.forEach(function(e){ if(e.gone || e.friendly || e.state === 'leave') return; var dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if(d > reach + e.h*.35 || Math.abs(e.y - P.y) > 3 + e.h) return; if(d > 1.3 && Math.abs(angDiff(Math.atan2(dx, dz), yaw)) > arc) return; if(hitEnt(e, dmg, w, magic)) any = true; });
  targets.forEach(function(t){ if(t.done) return; var dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz); if(d > reach + .8) return; if(d > 1.3 && Math.abs(angDiff(Math.atan2(dx, dz), yaw)) > arc) return; t.hit(t); any = true; });
  return any; }
var BONKS = ['Bonk!', 'Whap!', 'Thwack!', 'Boop!', 'Pow!', 'Whomp!'];
function hitEnt(e, dmg, w, magic){
  var f = e.f; w = w || {};
  if(e.calm){ if(!(e.sayT > 0)){ e.sayT = 1.5; sayE(e, e.calmSay || pick(['Hey!', 'Be nice!', 'Excuse me?'])); } return false; }
  if(f.ghost && !(e.solid > 0) && !magic && !e.boss){ sayE(e, 'Whoosh!', '#cfe8ff'); return false; }
  if(f.bounce && e.air && !magic && !e.boss){ sayE(e, 'Too bouncy!', '#cfe8ff'); return false; }
  if(e.state === 'sleep'){ e.state = 'chase'; e.awake = 0; }
  if(e.ice > 0){ e.ice--; sayE(e, e.ice ? 'Crack!' : 'CRACK! The ice breaks!', '#8ad8ff'); SFX.crack(); puff(e.x, e.y + e.h*.5, e.z, 0xbfe8ff, 6, 4); e.flash = .15; return true; }
  if(e.shield && !(e.dizzy > 0)){ dmg *= .25; if(!(e.sayT > 0)){ e.sayT = 1.2; sayE(e, e.shieldSay || 'Too tough! Use your ACTION word!', '#ffd84a'); } }
  dmg *= 1 + G.buff.dmg; if(G.weapon === 'sword' && w === THING.sword && (++P.combo % 3 === 0)){ dmg *= 2; sayE(e, 'BIG HIT!', '#ffd84a'); } else sayE(e, pick(BONKS), '#fff');
  if(feel() === 'giant') dmg *= 1.5; if(feel() === 'tiny') dmg *= .7;
  if(w.bite && (++P.combo % 5 === 0)){ heal(1); floatAt(P.x, P.y + 2.4, P.z, 'Nom. +health', '#8f8'); SFX.heal(); }
  e.hp -= dmg; e.flash = .18; SFX.bonk(); if(e.state === 'idle') e.state = 'chase';
  var dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz) || 1, k = (w.push || 3.5)*(e.boss ? .25 : 1)/Math.max(1, e.s*.8)*(f.back ? -1 : 1); e.vx += dx/l*k; e.vz += dz/l*k; e.kb = .25;
  if(w.stun) e.stun = Math.max(e.stun, w.stun*(e.boss ? .4 : 1)); if(w.flip){ e.vy = e.boss ? 5 : 10; e.y += .1; e.stun = Math.max(e.stun, .9); }
  if(e.hp <= 0) defeat(e);
  return true;
}
function dropCoins(x, y, z, n){ for(var i = 0; i < n; i++){ var a = rnd(0, 6.28), r = rnd(.5, 2); item('coin', x + Math.cos(a)*r, z + Math.sin(a)*r, {icon:'ui-coin', h:.6, magnet:true, life:20, wait:.3, fn:function(){ G.coins += 1; SFX.coin(); }}); } }
function defeat(e){
  var K = e.K;
  if(K.revive && !e.revived && !e.child){ e.revived = true; e.hp = e.max*.5; e.stun = 2; sayE(e, 'Pulls self back together!', '#fff'); puff(e.x, e.y + 1, e.z, 0xf4ead8, 8, 5); return; }
  puff(e.x, e.y + e.h*.5, e.z, CONF, e.boss ? 40 : 14, e.boss ? 9 : 5); SFX.poof(); sayE(e, e.boss ? 'POOF!' : 'Poof!', '#ffd84a');
  dropCoins(e.x, e.y, e.z, Math.round(((e.f.coins || 1) + (G.weather === 'sunny' ? 1 : 0) + (Math.random() < .5 ? 1 : 0))*(e.boss ? 8 : 1)*(1 + G.buff.luck)));
  if(Math.random() < .14 || e.boss) item('heart', e.x, e.z, {icon:'ui-heart', h:.7, life:20, wait:.3, fn:function(){ if(G.hp >= G.maxHp) return false; heal(2); SFX.heal(); }});
  if(K.split && e.s > .5 && !e.child && !e.boss) for(var i = 0; i < 2; i++){ var c = spawn({kind:e.kind, kind2:e.kind2, mods:e.mods, x:e.x + (i ? 1 : -1), z:e.z, scale:.55, hp:.4, child:true}); c.s = e.s*.55; c.h = c.K.h*c.s; c.state = 'chase'; c.vy = 6; }
  goneE(e, 'bonk');
}
function goneE(e, how){ if(e.gone) return; e.gone = true; e.how = how; removeSprites(e); if(e.onGone) e.onGone(e, how); if(e === BOSS) BOSS = null; }
function removeSprites(e){ scene.remove(e.spr); if(e.spr2) scene.remove(e.spr2); if(e.sh) scene.remove(e.sh); if(e.iceM) scene.remove(e.iceM); if(e.hatM) scene.remove(e.hatM); if(e.badges) e.badges.forEach(function(b){ scene.remove(b); }); e.mat.dispose(); }
function leave(e, say){ if(e.gone || e.state === 'leave') return; e.state = 'leave'; e.fade = 2.4; if(say !== false) sayE(e, say || pick(['Bye!', 'Wheee!', 'That was fun!', 'See you!']), '#8f8'); puff(e.x, e.y + e.h, e.z, [0xff8ab0, 0xffd84a], 6, 3); if(e.onGone){ e.onGone(e, 'charm'); e.onGone = null; } if(e === BOSS) BOSS = null; }
function clearEnts(tag){ ents.forEach(function(e){ if(!tag || e.tag === tag){ e.onGone = null; goneE(e, 'clear'); } }); }

// ---------- the ACTION word: a little game that sends creatures home happy ----------
function doAction(){
  if(!G.action){ msg('No action word yet. Uncle Courtnee will ask for one soon.'); return; }
  if(P.actCd > 0) return; P.actCd = 2.5;
  var s = ST.step, hard = (s && s.actHard) || (BOSS && dist(BOSS.x, BOSS.z, P.x, P.z) < 16 ? 1 : 0), A = W_('action', G.action);
  startMini(G.action, hard, function(ok){
    if(!ok){ floatAt(P.x, P.y + 2.6, P.z, 'Almost! Try again.', '#ffb0a0'); SFX.no(); return; }
    SFX.win(); floatAt(P.x, P.y + 2.8, P.z, cap(A.ing) + '!', '#8f8', true); ringFx(P.x, P.y, P.z, 10, .7, 0xff8ab0);
    var n = 0; ents.slice().forEach(function(e){ if(e.gone || e.friendly || e.calm || e.state === 'leave') return; var d = dist(e.x, e.z, P.x, P.z);
      if(e.boss){ if(d < 18){ e.dizzy = 7; e.stun = 4; sayE(e, 'So dizzy...', '#ffd84a'); if(!e.noActDmg){ e.hp -= e.max*.12; if(e.hp <= 0) defeat(e); } } }
      else if(d < 11){ leave(e, 'Aww, okay! Bye!'); n++; } });
    if(s && s.acted) s.acted(n);
  });
}

// ---------- things that fly, things on the ground, things to pick up ----------
var SHOTG = new T.IcosahedronGeometry(.3, 0), SHOTC = {fire:0xff8a2a, bone:0xf4ead8, spit:0x9ad84a, star:0xffe04a, boom:0xc8763a, scrib:0x555555, drop:0xd8a83a};
function shot(o){ var m = new T.Mesh(SHOTG, B(SHOTC[o.kind] || 0xffffff)); if(o.kind === 'boom') m.scale.set(1.6, .3, .6); if(o.big) m.scale.setScalar(o.big); m.position.set(o.x, o.y, o.z); scene.add(m); o.m = m; o.vx = Math.sin(o.yaw)*o.spd; o.vz = Math.cos(o.yaw)*o.spd; o.t = 0; o.hit = []; shots.push(o); return o; }
function updShots(dt){ for(var i = shots.length - 1; i >= 0; i--){ var s = shots[i], dead = false; s.t += dt;
  if(s.kind === 'boom' && s.t > s.life*.45){ var dx = P.x - s.x, dz = P.z - s.z, l = Math.hypot(dx, dz) || 1; s.vx = dx/l*24; s.vz = dz/l*24; if(l < 1.2) dead = true; if(!s.back){ s.back = true; s.hit = []; } }
  if(s.vy !== undefined){ s.vy -= 20*dt; s.y += s.vy*dt; }
  if(G.weather === 'windy') s.x += 3*dt;
  s.x += s.vx*dt; s.z += s.vz*dt; s.m.position.set(s.x, s.y, s.z); s.m.rotation.y += dt*14; s.m.rotation.x += dt*9;
  if(s.mine){ ents.forEach(function(e){ if(e.gone || e.friendly || e.state === 'leave' || s.hit.indexOf(e) >= 0) return; if(dist(e.x, e.z, s.x, s.z) < .8 + e.h*.35 && s.y > e.y - .5 && s.y < e.y + e.h + 1){ s.hit.push(e); hitEnt(e, s.dmg, {push:4}, true); if(s.kind === 'star'){ dead = true; puff(s.x, s.y, s.z, 0xffe04a, 5, 4); } } });
    targets.forEach(function(t){ if(!t.done && dist(t.x, t.z, s.x, s.z) < 1.3 && s.hit.indexOf(t) < 0){ s.hit.push(t); t.hit(t); } }); }
  else { if(dist(P.x, P.z, s.x, s.z) < .9 && s.y > P.y - .3 && s.y < P.y + 2.2){ hurtPlayer(s.dmg, s.x - s.vx, s.z - s.vz, s.push || 5); dead = true; } ents.forEach(function(e){ if(e.friendly && !e.gone && dist(e.x, e.z, s.x, s.z) < 1 + e.h*.3){ e.hp -= 1; dead = true; if(e.hp <= 0){ sayE(e, 'I will be back!'); goneE(e, 'tired'); } } }); }
  if(s.t > s.life || s.y < groundAt(s.x, s.z, s.y + 1) - .2) dead = true;
  if(dead){ if(s.onEnd) s.onEnd(s); scene.remove(s.m); shots.splice(i, 1); } } }
var ZONEC = {fire:0xff7a1a, puddle:0x8ad8ff, lure:0xffe08a};
function zone(kind, x, z, r, t){ var m = new T.Mesh(SHADOW, new T.MeshBasicMaterial({color:ZONEC[kind], transparent:true, opacity:.6, depthWrite:false})); m.scale.setScalar(r*2); m.position.set(x, groundAt(x, z) + .08, z); scene.add(m); var zn = {kind:kind, x:x, z:z, r:r, t:t, m:m}; if(kind === 'lure'){ zn.spr = billboard('ic-sandwich', 1, scene, x, groundAt(x, z), z); } zones.push(zn); return zn; }
function updZones(dt){ for(var i = zones.length - 1; i >= 0; i--){ var zn = zones[i]; zn.t -= dt; if(zn.kind === 'fire'){ zn.m.material.opacity = .4 + Math.random()*.3; if(P.ground && dist(P.x, P.z, zn.x, zn.z) < zn.r + .3 && Math.abs(P.y - zn.m.position.y) < 1.5) hurtPlayer(1, zn.x, zn.z, 5); if(Math.random() < dt*4) puff(zn.x, zn.m.position.y + .3, zn.z, 0xffb03a, 1, 1.5); }
  if(zn.t <= 0){ scene.remove(zn.m); zn.m.material.dispose(); if(zn.spr) scene.remove(zn.spr); zones.splice(i, 1); } } }
function item(kind, x, z, o){ var y = o.y !== undefined ? o.y : groundAt(x, z); var it = {kind:kind, x:x, z:z, y:y, fn:o.fn, t:rnd(0, 6), life:o.life, magnet:o.magnet, wait:o.wait || 0, tag:o.tag, vy:o.vy, h:o.h || .9}; if(o.mesh){ it.spr = o.mesh; o.mesh.position.set(x, y + .3, z); scene.add(o.mesh); } else it.spr = billboard(o.icon, it.h, scene, x, y + .3, z); items.push(it); return it; }
function updItems(dt){ for(var i = items.length - 1; i >= 0; i--){ var it = items[i]; it.t += dt; if(it.wait > 0) it.wait -= dt; if(it.vy !== undefined){ var g = groundAt(it.x, it.z, it.y + 1); it.vy -= 22*dt; it.y += it.vy*dt; if(it.y <= g){ it.y = g; if(it.land){ it.land(it); it.land = null; } it.vy = undefined; } } if(it.move) it.move(it, dt);
  it.spr.position.set(it.x, it.y + .35 + Math.sin(it.t*3)*.12, it.z); if(it.life !== undefined){ it.life -= dt; if(it.life < 2) it.spr.visible = Math.floor(it.t*8) % 2 === 0; if(it.life <= 0){ scene.remove(it.spr); items.splice(i, 1); } } } }
function clearItems(tag){ for(var i = items.length - 1; i >= 0; i--) if(!tag || items[i].tag === tag){ scene.remove(items[i].spr); items.splice(i, 1); } }
// a THING lying in the world for the story (it bobs and glows a little)
function storyItem(thingId, x, z, fn, tag){ return item('thing', x, z, {icon:'ic-' + thingId, h:1.3, tag:tag || 'story', fn:function(it){ SFX.pick(); puff(it.x, it.y + 1, it.z, 0xffe04a, 6, 3); return fn(it); }}); }
function thing(o){ things.push(o); return o; }
function nearThing(){ var b = null, bd = 1e9; for(var i = 0; i < things.length; i++){ var t = things[i]; if(t.off || (t.cond && !t.cond())) continue; var d = dist(t.x, t.z, P.x, P.z); if(d < (t.r || 3.4) && Math.abs((t.y === undefined ? P.y : t.y) - P.y) < 6 && d < bd){ bd = d; b = t; } } return b; }
function removeThing(t){ var i = things.indexOf(t); if(i >= 0) things.splice(i, 1); if(t.mesh) scene.remove(t.mesh); }
function clearThings(tag){ for(var i = things.length - 1; i >= 0; i--) if(things[i].tag === tag) removeThing(things[i]); }
// something to bonk that is not a creature: straw dummies and archery targets
function target(x, z, kind, hit, tag){ var g = new T.Group(), h = groundAt(x, z), mo = omMake(kind === 'dummy' ? 'dummy' : 'target'); g.position.set(x, h, z);
  if(mo) g.add(mo);
  else if(kind === 'dummy'){ add(g, 'cyl6', M('tex-wood', 1), 0, .9, 0, .16, 1.8, .16); add(g, 'sph', M('tex-thatch', 1), 0, 1.3, 0, .9, 1.1, .7); add(g, 'sph', M('tex-thatch', 1), 0, 2.1, 0, .6); add(g, 'box', M('tex-wood', 1), 0, 1.5, 0, 1.6, .12, .12); add(g, 'cone', C(0x8a4fc8), 0, 2.55, 0, .7, .5, .7); }
  else { add(g, 'cyl6', M('tex-wood', 1), 0, .8, 0, .14, 1.6, .14); var d = add(g, 'cyl', C(0xf4ead8), 0, 1.9, 0, 1.5, .12, 1.5, 1.57); add(g, 'cyl', C(0xd63a36), 0, 1.9, .07, 1, .02, 1, 1.57); add(g, 'cyl', C(0xf2c230), 0, 1.9, .09, .4, .02, .4, 1.57); }
  scene.add(g); var t = {x:x, z:z, mesh:g, hit:function(t){ t.wob = .5; SFX.bonk(); puff(x, h + 1.6, z, 0xd8a83a, 6, 4); hit(t); }, tag:tag, wob:0}; targets.push(t); return t; }
function clearTargets(tag){ for(var i = targets.length - 1; i >= 0; i--) if(!tag || targets[i].tag === tag){ scene.remove(targets[i].mesh); targets.splice(i, 1); } }

// ---------- creatures built from words ----------
var BOSS = null;
function spawn(o){
  if(!KIND[o.kind]) o.kind = pick(Object.keys(KIND));
  var K = KIND[o.kind], mods = (o.mods || []).filter(function(m, i, a){ return m && MOD[m] && a.indexOf(m) === i; }), f = {}, s = o.scale || 1, hp = K.hp*(o.hp || 1), spd = K.spd, tint = new T.Color(0xffffff), dmg = 1, cdm = 1;
  mods.forEach(function(m){ var d = MOD[m]; for(var k in d) if(k !== 's' && k !== 'hp' && k !== 'spd' && k !== 'tint' && k !== 'say' && k !== 'dmg' && k !== 'cd') f[k] = d[k]; if(d.s) s *= d.s; if(d.hp) hp *= d.hp; if(d.spd) spd *= d.spd; if(d.tint) tint.multiply(new T.Color(d.tint)); if(d.dmg) dmg += d.dmg; if(d.cd) cdm *= d.cd; });
  if(o.boss) f.stomp = 1;
  if(f.fire && (G.weather === 'snowing' || G.weather === 'meatballs' || G.weather === 'frogs')) hp *= .75;
  var y = o.y !== undefined ? o.y : groundAt(o.x, o.z);
  var e = {kind:o.kind, kind2:o.kind2, mods:mods, f:f, K:K, x:o.x, z:o.z, y:y, vx:0, vz:0, vy:0, hp:hp, max:hp, s:s, h:K.h*s, spd:spd, dmg:dmg, cdm:cdm, state:o.still ? 'still' : f.sleep ? 'sleep' : 'idle', t:rnd(0, 6), cd:1, stun:0, home:{x:o.x, z:o.z},
    boss:!!o.boss, tag:o.tag, calm:!!o.calm, friendly:!!o.friendly, ice:f.ice || 0, name:o.name, hx:0, hz:1, shield:o.shield, leash:o.leash || 42, onGone:o.onGone, life:o.life, child:o.child, awake:0, side:1, hopT:0, upd:o.upd, calmSay:o.calmSay, hat:o.hat, K2:o.kind2 ? KIND[o.kind2] : null};
  if(e.K2){ e.spd = e.K2.spd*spd/K.spd; }
  e.of = stex('cr-' + o.kind + '-f'); e.os = stex('cr-' + o.kind + '-s');
  e.mat = new T.SpriteMaterial({map:e.of.t, color:tint, transparent:true, alphaTest:f.ghost ? .02 : .1, opacity:f.ghost ? .5 : 1}); e.spr = new T.Sprite(e.mat); e.spr.center.set(.5, 0); scene.add(e.spr);
  if(o.kind2){ var ob = stex('cr-' + o.kind2 + '-f'); e.ob = ob; e.mat2 = e.mat; e.matB = new T.SpriteMaterial({map:ob.t, color:tint, transparent:true, alphaTest:.1}); e.spr2 = e.spr; e.spr = new T.Sprite(e.matB); e.spr.center.set(.5, 0); scene.add(e.spr); e.mat = e.matB;
    whenTex(e.of, function(q){ var t = q.t.clone(); t.repeat.y = .5; t.offset.y = .5; t.needsUpdate = true; e.mat2.map = t; }); whenTex(ob, function(q){ var t = q.t.clone(); t.repeat.y = .5; t.needsUpdate = true; e.matB.map = t; }); }
  e.sh = shadow(e.h*.7);
  e.badges = mods.slice(0, 3).map(function(m){ var b = new T.Sprite(new T.SpriteMaterial({map:stex('ic-' + m).t, transparent:true, alphaTest:.1, depthTest:false})); b.scale.setScalar(.75); b.renderOrder = 3; scene.add(b); return b; });
  if(e.ice){ e.iceM = new T.Mesh(GEO.box, M('tex-ice', 1, 0xffffff, {transparent:true, opacity:.5})); scene.add(e.iceM); }
  if(o.hat){ e.hatM = new T.Group(); add(e.hatM, 'cyl', C(0xffffff), 0, .25, 0, .7, .5, .7); add(e.hatM, 'sph', C(0xffffff), 0, .62, 0, 1.05, .6, 1.05); scene.add(e.hatM); }
  ents.push(e); if(o.boss) BOSS = e; return e;
}
function stomp(e){ var r = 3 + e.s*1.6; ringFx(e.x, e.y, e.z, r, .5, 0xffe08a); whoosh(.25, .1, 200); if(!calm && dist(e.x, e.z, P.x, P.z) < 30) shake = Math.max(shake, .25); if(!e.friendly && !e.calm && P.ground && dist(e.x, e.z, P.x, P.z) < r) hurtPlayer(e.dmg, e.x, e.z, 9); }
function strike(e, tx, tz, isP, ally){ // the hit at the end of a wind-up
  var reach = 1.4 + e.h*.5; e.solid = 1.6;
  if(e.f.stomp && !e.boss) stomp(e);
  if(isP){ if(dist(e.x, e.z, P.x, P.z) < reach + .9 && Math.abs(P.y - e.y) < e.h + 1.5){ hurtPlayer(e.dmg, e.x, e.z, e.K.heavy ? 12 : 7); if(e.f.ice !== undefined || e.f.slide) P.chill = 2.5; if(e.f.polite) sayE(e, 'So sorry!'); if(e.kind === 'goblin' && G.coins > 0 && !BE.on){ var n = Math.min(3, G.coins); G.coins -= n; e.loot = (e.loot || 0) + n; sayE(e, 'Mine! (' + n + ' coins)', '#ffd84a'); } } }
  else if(ally && !ally.gone && dist(e.x, e.z, ally.x, ally.z) < reach + 1){ ally.hp -= e.dmg; ally.flash = .15; if(ally.hp <= 0){ sayE(ally, 'I will be back!'); goneE(ally, 'tired'); } }
}
function updEnt(e, dt){
  var f = e.f, K = e.K2 || e.K, A = e.K, i;
  e.t += dt; e.cd -= dt; if(e.flash > 0) e.flash -= dt; if(e.solid > 0) e.solid -= dt; if(e.sayT > 0) e.sayT -= dt; if(e.dizzy > 0) e.dizzy -= dt; if(e.ramT > 0) e.ramT -= dt; if(e.kb > 0) e.kb -= dt;
  if(e.life !== undefined){ e.life -= dt; if(e.life <= 0){ leave(e, 'Time to go!'); e.life = undefined; } }
  var hover = f.ghost ? 1 + .3*Math.sin(e.t*2) : 0, gy = groundAt(e.x, e.z, e.y + .5) + hover;
  if(e.y > gy + .02 || e.vy > 0){ e.vy -= 26*dt; e.y += e.vy*dt; if(e.y <= gy){ if(e.vy < -9 && f.stomp) stomp(e); e.y = gy; e.vy = 0; } } else e.y = gy;
  if(f.bounce && e.y <= gy + .02 && e.state !== 'still' && e.state !== 'sleep' && !(e.stun > 0)) e.vy = 8.5 + (e.t*7 % 3);
  e.air = e.y > gy + 1.3;
  if(e.upd && e.upd(e, dt) === true) return;
  if(e.state === 'still') return;
  if(e.state === 'leave'){ var ax = e.x - P.x, az = e.z - P.z, al = Math.hypot(ax, az) || 1; e.hx = ax/al; e.hz = az/al; e.x += e.hx*e.spd*1.5*dt; e.z += e.hz*e.spd*1.5*dt; if(e.y <= gy + .05) e.vy = 6; e.fade -= dt; if(e.fade <= 0) goneE(e, 'charm'); return; }
  e.vx *= Math.max(0, 1 - dt*(f.slide ? 1.5 : 6)); e.vz *= Math.max(0, 1 - dt*(f.slide ? 1.5 : 6));
  if(e.stun > 0){ e.stun -= dt; moveE(e, e.vx*dt, e.vz*dt); return; }
  if(e.scare > 0){ beastScared(e, dt, gy); return; }   // Smash Mode: the Story Beast roared
  // who is it after?
  var tx = P.x, tz = P.z, isP = true, ally = null, lure = null;
  if(e.friendly){ var foe = nearestFoe(e.x, e.z, 26); isP = false; if(foe){ tx = foe.x; tz = foe.z; ally = foe; } else if(dist(e.x, e.z, P.x, P.z) < 5){ e.state = 'idle'; return; } }
  else if(!e.calm){ for(i = 0; i < zones.length; i++) if(zones[i].kind === 'lure' && dist(e.x, e.z, zones[i].x, zones[i].z) < 16 && !e.boss){ lure = zones[i]; tx = lure.x; tz = lure.z; isP = false; }
    if(!lure) for(i = 0; i < ents.length; i++){ var o = ents[i]; if(o.friendly && !o.gone && dist(e.x, e.z, o.x, o.z) < Math.min(10, dist(e.x, e.z, P.x, P.z))){ tx = o.x; tz = o.z; isP = false; ally = o; } } }
  var dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz) || .001, ux = dx/d, uz = dz/d, spd = e.spd*(e.slowT > 0 ? .5 : 1);
  if(e.slowT > 0) e.slowT -= dt; for(i = 0; i < zones.length; i++) if(zones[i].kind === 'puddle' && dist(e.x, e.z, zones[i].x, zones[i].z) < zones[i].r) e.slowT = .3;
  if(e.state === 'sleep'){ if(isP && d < 3.5 + e.s && P.spd > 3.4){ e.state = 'chase'; e.awake = 0; sayE(e, 'Huh? Wha?'); } return; }
  if(e.calm || e.state === 'idle' || e.state === 'home'){
    var aggro = (G.weather === 'foggy' ? 9 : 21)*(e.boss ? 1.6 : 1);
    if(!e.calm && e.state === 'idle' && (d < aggro || e.friendly) && Math.abs(P.y - e.y) < 9){ e.state = 'chase'; if(Math.random() < .5) sayE(e, pick((MOD[e.mods[0]] || {}).say || A.say)); return; }
    var hd = dist(e.x, e.z, e.home.x, e.home.z); if(e.state === 'home' && hd < 5) e.state = 'idle';
    if(e.state === 'home' || hd > 9){ var hx = (e.home.x - e.x)/hd, hz = (e.home.z - e.z)/hd; moveE(e, hx*spd*dt, hz*spd*dt); e.hx = hx; e.hz = hz; } else { var wa = e.t*.5 + e.home.x; e.hx = Math.cos(wa); e.hz = Math.sin(wa); if(Math.sin(e.t*.7 + e.home.z) > 0) moveE(e, e.hx*spd*.3*dt, e.hz*spd*.3*dt); }
    return;
  }
  if(!e.friendly && dist(e.x, e.z, e.home.x, e.home.z) > e.leash && !e.boss){ e.state = 'home'; return; }
  if(f.sleep){ e.awake += dt; if(e.awake > 9){ e.state = 'sleep'; e.awake = 0; sayE(e, 'Zzz...'); return; } }
  if(K.wind && (e.t % 8) > 6.2){ if(!(e.sayT > 0)){ e.sayT = 2; sayE(e, 'Wind... me... up...'); } return; }
  if(f.stink && isP && d < 3.2 + e.s){ P.stink = .3; if(Math.random() < dt) floatAt(P.x, P.y + 2.3, P.z, 'Pee-yew!', '#b8e070'); }
  if(f.fire && (e.t % 1.5) < dt && !(G.weather === 'snowing' || G.weather === 'meatballs' || G.weather === 'frogs') && e.y <= gy + .1) zone('fire', e.x, e.z, .8 + e.s*.4, 3.5);
  if(lure && d < 1.8){ e.hx = ux; e.hz = uz; if(!(e.sayT > 0)){ e.sayT = 1.5; sayE(e, 'Nom nom!', '#ffe08a'); } return; }
  e.hx = ux; e.hz = uz;
  var reach = 1.4 + e.h*.5, mv = K.move;
  // wind-ups and special moves in progress
  if(e.state === 'bow'){ e.st -= dt; if(e.st <= 0){ e.state = 'wind'; e.st = .5; } return; }
  if(e.state === 'wind'){ e.st -= dt; if(e.st <= 0){ e.state = 'chase'; e.cd = 1.7*e.cdm;
      if(e.windFor === 'shot'){ var sy = Math.atan2(dx, dz); shot({x:e.x, y:e.y + e.h*.6, z:e.z, yaw:sy, spd:11, dmg:e.dmg, life:2.2, kind:A.shot || K.shot}); if(e.boss){ shot({x:e.x, y:e.y + e.h*.6, z:e.z, yaw:sy + .35, spd:11, dmg:e.dmg, life:2.2, kind:A.shot || K.shot}); shot({x:e.x, y:e.y + e.h*.6, z:e.z, yaw:sy - .35, spd:11, dmg:e.dmg, life:2.2, kind:A.shot || K.shot}); } beep(500, .12, 'square', .03, 300); }
      else if(e.windFor === 'dash'){ e.state = 'dash'; e.st = .9; e.dx = ux; e.dz = uz; sayE(e, pick(A.say)); }
      else if(e.windFor === 'jump'){ e.vy = 13; e.y += .1; e.vx = ux*Math.min(d, 9)*1.0; e.vz = uz*Math.min(d, 9)*1.0; e.kb = 1; }
      else strike(e, tx, tz, isP, ally); } return; }
  if(e.state === 'dash'){ e.st -= dt; moveE(e, e.dx*spd*3.3*dt, e.dz*spd*3.3*dt); e.hx = e.dx; e.hz = e.dz; if(isP && dist(e.x, e.z, P.x, P.z) < reach && !(e.hitT > 0)){ e.hitT = 1; hurtPlayer(K.soft ? .5 : e.dmg, e.x, e.z, K.soft ? 16 : 10); } if(e.hitT > 0) e.hitT -= dt; if(e.st <= 0){ e.state = 'chase'; e.stun = 1.2; e.cd = 2.4*e.cdm; } return; }
  // bosses jump and slam now and then: hop over the ring
  if(e.boss && !e.noJump && e.cd <= 0 && d > 5 && d < 22 && (e.t % 9) < 3 && e.y <= gy + .1){ e.state = 'wind'; e.st = .7; e.windFor = 'jump'; sayE(e, 'Here I come!', '#ffb0a0'); return; }
  if(e.kb > 0){ moveE(e, e.vx*dt, e.vz*dt); return; }
  var shooter = (A.shot || K.shot) && mv === 'keep';
  if(shooter){ var want = d < 7 ? -1 : d > 12 ? 1 : 0, px = -uz*e.side, pz = ux*e.side; if(Math.sin(e.t*.6) > .95) e.side = -e.side; moveE(e, (ux*want + px*.5)*spd*dt, (uz*want + pz*.5)*spd*dt); if(e.cd <= 0 && d < 18){ e.state = f.polite ? 'bow' : 'wind'; e.st = f.polite ? 1.2 : .55; e.windFor = 'shot'; if(f.polite) sayE(e, pick(MOD.polite.say)); } return; }
  if(mv === 'charge'){ if(d > 11) moveE(e, ux*spd*dt, uz*spd*dt); else if(e.cd <= 0){ e.state = f.polite ? 'bow' : 'wind'; e.st = f.polite ? 1.3 : .7; e.windFor = 'dash'; if(f.polite) sayE(e, pick(MOD.polite.say)); } else { moveE(e, -uz*e.side*spd*.5*dt, ux*e.side*spd*.5*dt); } return; }
  if(d < reach && e.cd <= 0 && (!isP || Math.abs(P.y - e.y) < e.h + 2)){ e.state = f.polite ? 'bow' : 'wind'; e.st = f.polite ? 1.4 : .55; e.windFor = 'hit'; if(f.polite) sayE(e, pick(MOD.polite.say)); return; }
  if(d < reach*.7) return;
  if(mv === 'hop' && !f.bounce){ if(e.y <= gy + .05){ e.hopT -= dt; if(e.hopT <= 0){ e.vy = K.far ? 9 : 7; e.y += .06; e.hopT = K.far ? 1.1 : .7; e.jx = ux*spd*(K.far ? 2.1 : 1.5); e.jz = uz*spd*(K.far ? 2.1 : 1.5); } } else moveE(e, e.jx*dt, e.jz*dt); return; }
  var lx = 0, lz = 0; if(mv === 'zig'){ var zg = Math.sin(e.t*5)*.9; lx = -uz*zg; lz = ux*zg; } else if(mv === 'strafe'){ if(Math.sin(e.t*.8) > .9) e.side = -e.side; lx = -uz*.8*e.side; lz = ux*.8*e.side; }
  if(f.slide){ e.vx += (ux + lx)*spd*2.2*dt; e.vz += (uz + lz)*spd*2.2*dt; var vl = Math.hypot(e.vx, e.vz); if(vl > spd*1.5){ e.vx *= spd*1.5/vl; e.vz *= spd*1.5/vl; } moveE(e, e.vx*dt, e.vz*dt); }
  else moveE(e, (ux + lx)*spd*dt, (uz + lz)*spd*dt);
}
function moveE(e, mx, mz){ var nx = e.x + mx, nz = e.z + mz, i, c, d;
  if(!e.f.ghost) for(i = 0; i < COLL.length; i++){ c = COLL[i]; d = dist(nx, nz, c.x, c.z); if(d < c.r + .5 && d > .001){ nx = c.x + (nx - c.x)/d*(c.r + .5); nz = c.z + (nz - c.z)/d*(c.r + .5); } }
  if(heightW(nx, nz) < -.5 && platY(nx, nz, e.y + .5) < -100 && !e.f.ghost) return;
  if(e.y > CLOUD_Y - 3){ d = dist(nx, nz, 165, 95); if(d > 56) return; }
  e.x = clamp(nx, -212, 212); e.z = clamp(nz, -212, 212); }
function drawEnt(e, t){
  var f = e.f, o = e.of, flip = false, hx = e.hx, hz = e.hz;
  if(!e.kind2){ var rx = Math.cos(camYaw), rz = -Math.sin(camYaw), side = hx*rx + hz*rz; if(f.back) side = -side; if(Math.abs(side) > .62 && e.state !== 'still' && e.state !== 'sleep'){ o = e.os; flip = side < 0; } var map = flip ? o.flip : o.t; if(e.mat.map !== map) e.mat.map = map; }
  var sq = 1 + Math.sin(e.t*4)*.03, wd = 1; if(e.state === 'wind' || e.state === 'bow'){ sq = e.state === 'bow' ? .72 : .84 + Math.sin(e.t*40)*.03; wd = 1.12; } if(e.flash > 0){ sq *= 1.12; wd *= .9; } if(e.state === 'dash'){ sq = .8; wd = 1.25; }
  var h = e.h, yy = e.y;
  if(e.kind2){ var hb = h*.5; e.spr.scale.set(h*e.ob.asp*wd, hb*sq, 1); e.spr.position.set(e.x, yy, e.z); e.spr2.scale.set(h*e.of.asp*wd, hb*sq, 1); e.spr2.position.set(e.x, yy + hb*sq - .02, e.z); e.mat2.rotation = 0; }
  else { e.spr.scale.set(h*o.asp*wd, h*sq, 1); e.spr.position.set(e.x, yy, e.z); }
  var rot = 0; if(e.state === 'sleep') rot = 1.35; else if(e.stun > 0 || e.dizzy > 0) rot = Math.sin(e.t*9)*.22; else if(e.state === 'leave') rot = Math.sin(e.t*12)*.3; else if(f.back) rot = Math.sin(e.t*3)*.06;
  e.mat.rotation = rot; if(e.state === 'sleep'){ e.spr.position.y += h*.25; e.spr.position.x += Math.cos(camYaw)*h*.3; e.spr.position.z -= Math.sin(camYaw)*h*.3; }
  var op = f.ghost ? (e.solid > 0 ? .95 : .45) : 1; if(e.state === 'leave') op *= clamp(e.fade/1.2, 0, 1); e.mat.opacity = op; if(e.mat2 && e.mat2 !== e.mat) e.mat2.opacity = op;
  e.sh.position.set(e.x, groundAt(e.x, e.z, e.y + .5) + .05, e.z);
  var by = yy + h*sq + .55, n = e.badges.length, bx = Math.cos(camYaw), bz = -Math.sin(camYaw); for(var i = 0; i < n; i++){ var off = (i - (n - 1)/2)*.8; e.badges[i].position.set(e.x + bx*off, by + Math.sin(t*3 + i)*.06, e.z + bz*off); }
  if(e.iceM){ e.iceM.visible = e.ice > 0; e.iceM.position.set(e.x, yy + h*.5, e.z); e.iceM.scale.set(h*.9, h*1.05, h*.9); }
  if(e.hatM){ e.hatM.position.set(e.x, yy + h*sq - .1*e.s, e.z); e.hatM.scale.setScalar(e.s*.8); }
  if(f.sparkle && Math.random() < .08) puff(e.x + rnd(-1, 1)*e.s, yy + rnd(.3, 1)*h, e.z, 0xfff27a, 1, 1);
  if(f.stink && Math.random() < .05) puff(e.x, yy + h*.4, e.z, 0x9ac84a, 1, 1.5);
  if(f.fire && Math.random() < .08) puff(e.x, yy + h*.6, e.z, 0xff8a2a, 1, 1.5);
  if(e.state === 'sleep' && (e.t % 1.6) < .02) sayE(e, 'Zzz', '#c8c8ff');
}
function phrase(mods, kind, plural, kind2){ var w = W_('creature', kind), n = kind2 ? w.n + '-' + (plural ? W_('creature', kind2).pl : W_('creature', kind2).n) : plural ? w.pl : w.n; return mods.filter(Boolean).map(function(m){ return W_('mod', m).n; }).join(' ') + (mods.filter(Boolean).length ? ' ' : '') + n; }

// ---------- weather that changes how you play ----------
var wxT = 0;
function setWeather(k, quiet){ if(!WORDS.weather[k]) k = 'sunny'; G.weather = k; setWeatherLook(k); wxT = 0; if(!quiet) msg('The weather is now: ' + W_('weather', k).n + '!'); }
function updWeatherPlay(dt){
  wxT -= dt; if(wxT > 0) return;
  var a = rnd(0, 6.28), r = rnd(2, 12), x = P.x + Math.cos(a)*r, z = P.z + Math.sin(a)*r;
  if(G.weather === 'meatballs'){ wxT = 1.1; if(items.length < 40) item('meat', x, z, {icon:'ic-meatballs', h:.8, y:P.y + 16, vy:-4, life:10, fn:function(){ if(G.hp >= G.maxHp){ G.coins++; SFX.coin(); return; } heal(1); SFX.heal(); floatAt(P.x, P.y + 2.3, P.z, 'Yum! +health', '#8f8'); }}); }
  else if(G.weather === 'frogs'){ wxT = 1.3; var foe = Math.random() < .6 ? nearestFoe(P.x, P.z, 20) : null; if(foe){ x = foe.x + rnd(-1, 1); z = foe.z + rnd(-1, 1); }
    var it = item('frog', x, z, {icon:'cr-frog-f', h:.8, y:P.y + 16, vy:-6, life:3, fn:function(){ return false; }}); it.land = function(q){ SFX.ribbit(); ringFx(q.x, q.y, q.z, 2, .3, 0x6ad84a); ents.forEach(function(e){ if(!e.gone && !e.friendly && !e.calm && e.state !== 'leave' && dist(e.x, e.z, q.x, q.z) < 1.6 + e.h*.3){ hitEnt(e, 1, {push:2, stun:.7}, true); sayE(e, 'Ribbit?!', '#8f8'); } }); if(dist(P.x, P.z, q.x, q.z) < 1.2 && P.ground){ P.vy = 7; P.ground = false; floatAt(P.x, P.y + 2.3, P.z, 'Boing!', '#8f8'); } q.move = function(m, dt2){ m.x += Math.cos(m.t*3)*dt2*3; m.z += Math.sin(m.t*2)*dt2*3; }; }; }
  else wxT = 2;
}

// ---------- the story engine: chapters are lists of steps; a step is a blank to fill or a thing to do ----------
var ST = {ch:0, i:0, step:null, blankDone:false, v:{}, respawn:null, climb:false, busy:false, hot:null, timer:null};
function word(key){ return G.w[key]; }
// fill {key} or {key:form} from Oliver's words. forms: pl ing a cap. With mark, picked words are wrapped for the storybook.
function fill(text, mark){ return text.replace(/\{(\w+)(?::(\w+))?\}/g, function(m, key, form){ var id = G.w[key], t = G.wt[key], w = t ? W_(t, id) : null, s = w ? w.n : (G.w[key] || '???');
  if(w){ if(form === 'pl') s = w.pl || w.n + 's'; else if(form === 'ing') s = w.ing || w.n; else if(form === 'a') s = aAn(w.n); else if(form === 'cap') s = cap(w.n); else if(form === 'ly') s = LY[w.id] || w.n + 'ly'; }
  return mark ? '[[' + (t || 'x') + '|' + s + ']]' : s; }); }
var LY = {giant:'gigantically', tiny:'tinily', sparkly:'sparklingly', grumpy:'grumpily', sleepy:'sleepily', bouncy:'bouncily', stinky:'stinkily', ghostly:'ghostily', fiery:'fierily', frozen:'frozenly', polite:'politely', backwards:'backwardsly'};
function pageAdd(text){ if(!text) return; (G.pages[ST.ch] = G.pages[ST.ch] || []).push(fill(text, true)); }
function setWord(key, type, id){ G.w[key] = id; G.wt[key] = type; var c = G.cnt[type] = G.cnt[type] || {}; c[id] = (c[id] || 0) + 1; }
function topWords(type, n, not){ var c = G.cnt[type] || {}, ks = Object.keys(c).filter(function(k){ return !not || not.indexOf(k) < 0; }).sort(function(a, b){ return c[b] - c[a]; }); var all = shuffle(Object.keys(WORDS[type])); while(ks.length < n){ var k = all.pop(); if(ks.indexOf(k) < 0 && (!not || not.indexOf(k) < 0)) ks.push(k); } return ks.slice(0, n); }
function near(x, z, r){ return dist(P.x, P.z, x, z) < (r || 6); }
function startChapter(n, stepI, keepPos){
  clearWorld(); ST.ch = n; ST.v = {}; ST.climb = false; ST.hot = null; ST.timer = null; G.ch = n; if(n > G.maxCh) G.maxCh = n;
  var C_ = CHAPTERS[n]; ST.respawn = C_.start; setSky(C_.sky); if(!stepI){ G.pages[n] = []; G.titles[n] = C_.title; setWeather(C_.weather || 'sunny', true); } else setWeather(G.weather, true);
  if(G.been.indexOf(C_.place) < 0) G.been.push(C_.place);
  if(!keepPos || !G.pos) placeP(C_.start[0], C_.start[1]); else placeP(G.pos[0], G.pos[1], G.pos[2]);
  camYaw = C_.face === undefined ? 0 : C_.face; P.yaw = camYaw + Math.PI; P.riding = false;
  if(C_.setup) C_.setup();
  enterStep(stepI || 0); showWeapon(); showRide(); questRestore(); MUS.mood = n === 11 ? 'paper' : 'calm';
}
function enterStep(i){ var C_ = CHAPTERS[ST.ch]; ST.i = i; G.step = i; ST.step = C_.steps[i]; ST.blankDone = false; ST.v.gone = 0; ST.entered = performance.now(); var s = ST.step; if(!s){ chapterEnd(); return; } if(s.respawn) ST.respawn = typeof s.respawn === 'function' ? s.respawn() : s.respawn; if(s.enter) s.enter(); if(s.say) caption(fill(s.say), 6); save(); }
function nextStep(){ var s = ST.step; if(s.exit) s.exit(); if(s.page) pageAdd(typeof s.page === 'function' ? s.page() : s.page); enterStep(ST.i + 1); }
function updStory(dt){
  var s = ST.step; if(!s || ST.busy) return;
  if(s.blank){ if(!ST.blankDone && (!s.when || s.when())){ ST.busy = true; var def = typeof s.blank === 'function' ? s.blank() : s.blank; openBlank(def, function(){ ST.busy = false; ST.blankDone = true; pageAdd(def.text); if(s.then) s.then(); if(!ST.busy) nextStepSoon(); }); } }
  else { if(s.tick) s.tick(dt); if(s.goal && (!s.done || s.done())){ SFX.win(); P.cheer = 1.5; nextStep(); } else if(!s.goal && (!s.done || s.done())) nextStep(); }
}
function nextStepSoon(){ nextStep(); }
function chapterEnd(){ var n = ST.ch; running = true; paused = true; SFX.win(); if(n >= G.maxCh && n < 12) G.maxCh = n + 1; G.ch = Math.min(12, n + 1); G.step = 0; G.pos = null; lsSet('save', G); lsSet('meta', META); showStoryPage(n, true); }
function clearWorld(){ beastClear(); ents.forEach(function(e){ if(!e.gone){ e.onGone = null; e.gone = true; removeSprites(e); } }); ents = []; BOSS = null; shots.forEach(function(s){ scene.remove(s.m); }); shots = []; zones.forEach(function(z){ scene.remove(z.m); if(z.spr) scene.remove(z.spr); }); zones = []; clearItems(); clearTargets();
  for(var i = things.length - 1; i >= 0; i--) if(things[i].tag){ removeThing(things[i]); } floats = []; ST.meter = null; ST.hot = null; ST.timer = null; if(window.TCOLL){ TCOLL.forEach(dropSolid); TCOLL.length = 0; } EXTRA.forEach(function(m){ scene.remove(m); figFree(m); }); EXTRA = []; beanLeaves.forEach(function(p){ p.r = 2.7; p.off = false; p.bouncy = false; p.icy = false; p.mesh.scale.set(5.4, .3, 5.4); p.mesh.visible = true; p.mesh.material = C(0x6ac84a); }); pedestals.forEach(function(p){ lightStone(p, true); }); }
var EXTRA = [];   // extra models a chapter adds, removed when the chapter is left
function extra(m){ EXTRA.push(m); scene.add(m); return m; }
function lightStone(p, on){ p.erased = !on; p.glow.material = B(on ? 0xffd84a : 0x9a9a9a); p.page.visible = on; }
// packs of creatures for a step: counts how many are gone
function pack(o, n, cx, cz, rad, extra2){ var out = []; ST.v.gone = ST.v.gone || 0; for(var i = 0; i < n; i++){ var a = i/n*6.283 + rnd(0, .5), r = rad*(.4 + .6*((i*7) % 5)/4), x = cx + Math.cos(a)*r, z = cz + Math.sin(a)*r, tries = 0; while(heightW(x, z) < -.3 && tries++ < 8){ x = cx + rnd(-rad, rad); z = cz + rnd(-rad, rad); }
    out.push(spawn(Object.assign({x:x, z:z, tag:'step', onGone:function(e, how){ ST.v.gone++; if(o.each) o.each(e, how); }}, o, extra2 || {}))); } return out; }
function alive(tag){ var n = 0; ents.forEach(function(e){ if(!e.gone && e.state !== 'leave' && e.tag === (tag || 'step')) n++; }); return n; }
function bossSpec(o){ return Object.assign({boss:true, tag:'boss', hp:3, scale:1.6, leash:70}, o); }
function ensureBoss(o, frac){ if(BOSS && !BOSS.gone) return BOSS; var b = spawn(bossSpec(o)); if(frac){ b.hp = b.max*frac; } b.onGone = function(){ ST.v.bossGone = true; }; MUS.mood = 'fight'; return b; }

// ---------- the family: people to talk to, each with a side quest ----------
function addNpc(id, x, z, yaw, model){ var n = {id:id, x:x, z:z, y:groundAt(x, z), yaw:yaw, model:model, home:{x:x, z:z}, t:0}; model.position.set(x, n.y, z); model.rotation.y = yaw; scene.add(model); npcs.push(n); solid(x, z, .7);
  thing({x:x, z:z, r:3.6, npc:n, label:function(){ return 'Talk to ' + PEOPLE[id].n.split(' ')[0]; }, fn:function(){ npcTalk(id); }}); return n; }
(function(){
  addNpc('rick', -12.4, 123.4, 2.2, figure('rick', {top:0x3a4a7a, legs:0x4a3a2a, apron:0x8a5a34, hair:0x5a5a5a, short:1, beard:0x8a8a8a, s:1.12, prop:'hammer'}));
  addNpc('laurel', 3.4, 44.5, 0, figure('laurel', {top:0x7a3a9a, gown:1, crown:1, hair:0x6a4226, long:1, s:1.05}));
  addNpc('karah', -59, 110, 1.2, figure('karah', {top:0x4a7a3a, legs:0x5a4630, hood:0x3f6a34, hair:0x6a4226, long:1, cape:0x3f6a34, s:1, prop:'bow'}));
  addNpc('eli', 66, 146, -1.2, figure('eli', {top:0x2a4a9a, legs:0x2a3050, boots:0xf4f4f4, hair:0x4a3020, s:1.02, prop:'scroll', bag:0x8a5a34}));
  addNpc('felix', 87, 147, -2.4, figure('felix', {top:0xe8791c, legs:0x6a4a2a, hair:0xd8a84a, s:.8}));
  addNpc('granny', 12.4, 136.8, -2.6, figure('granny', {top:0x8a5a44, gown:1, apron:0xf2e2c0, hair:0xb8b8b8, hood:0xf2e2c0, s:.92}));
  prop('handcart', scene, 89.4, groundAt(89.4, 148.6), 148.6, -2.4, 1, 0, function(cart){ add(cart, 'box', M('tex-wood', 1), 0, .7, 0, 1.3, .7, 1.9); [[-.7, .6], [.7, .6], [-.7, -.6], [.7, -.6]].forEach(function(w){ add(cart, 'cyl', C(0x6a4226), w[0], .4, w[1], .8, .14, .8, 0, 0, 1.57); }); add(cart, 'box', C(0x3a6ad0), 0, 1.2, -.3, .9, .4, .7); }); solid(89.4, 148.6, 1.2);
})();
function npcTalk(id){
  var s = ST.step, who = PEOPLE[id], q = QUESTS[id], st = G.q[id];
  if(s && s.talk && s.talk[id]){ var line = s.talk[id]; openTalk(id, fill(typeof line === 'function' ? line() : line), [['Okay!', function(){ ST.v['talk_' + id] = 1; }]]); return; }
  if(id === 'granny' && !(st && !st.done && q.ready && q.ready())){ grannyShop(); return; }
  if(!q){ openTalk(id, 'Hello, Oliver!', [['Bye!', null]]); return; }
  if(!st){ openTalk(id, q.ask, [['I will help!', function(){ G.q[id] = {n:0, done:false}; questStart(id); msg('New side quest: ' + q.n); SFX.pick(); save(); }], ['Maybe later', null]]); return; }
  if(st.done){ openTalk(id, pick(q.after), [['Bye!', null]]); return; }
  if(q.ready && q.ready()){ st.done = true; questStop(id); q.reward(); SFX.win(); openTalk(id, q.thanks, [['Hooray!', null]]); save(); return; }
  if(q.again){ openTalk(id, q.wait, [[q.againLabel || 'Start!', function(){ q.again(); }], ['Not now', null]]); return; }
  openTalk(id, q.wait, [['On it!', null]]);
}
function grannyShop(){ var q = QUESTS.granny, st = G.q.granny, o = [];
  o.push(['Snack pie: fill my hearts (10 coins)', function(){ if(G.coins < 10){ msg('Not enough coins.'); SFX.no(); } else if(G.hp >= G.maxHp){ msg('Your hearts are already full.'); } else { G.coins -= 10; G.hp = G.maxHp; SFX.heal(); msg('Yum! All better.'); } }]);
  if((G.flags.bought || 0) < 3) o.push(['Hearty stew: one more heart (' + (60 + (G.flags.bought || 0)*40) + ' coins)', function(){ var c = 60 + (G.flags.bought || 0)*40; if(G.coins < c){ msg('Not enough coins.'); SFX.no(); } else { G.coins -= c; G.flags.bought = (G.flags.bought || 0) + 1; G.maxHp += 2; G.hp = G.maxHp; SFX.win(); msg('One more heart!'); save(); } }]);
  if(!st) o.push(['Do you need any help?', function(){ G.q.granny = {n:0, done:false}; questStart('granny'); msg('New side quest: ' + q.n); setTimeout(function(){ openTalk('granny', q.ask, [['I will find them!', null]]); }, 50); }]);
  else if(!st.done) o.push(['About those apples...', function(){ setTimeout(function(){ openTalk('granny', q.wait, [['On it!', null]]); }, 50); }]);
  o.push(['Bye!', null]);
  openTalk('granny', 'Hello, dearie! Pies, stew, and the best apples in the Kingdom of Maybe. You have ' + G.coins + ' coins.', o);
}
function questStart(id){ var q = QUESTS[id]; if(q.start) q.start(G.q[id]); }
function questStop(id){ clearItems('q_' + id); clearTargets('q_' + id); clearThings('q_' + id); if(ST.timer && ST.timer.q === id) ST.timer = null; }
function questRestore(){ for(var id in G.q) if(!G.q[id].done){ questStop(id); questStart(id); } }
// the family as Blender models: stand, walk (Eli), wave when Oliver comes close, talk while the speech box is open
function npcAnim(n, dt, walking){
  var m = n.model.userData.mp, d = dist(P.x, P.z, n.x, n.z); n.model.visible = d < 230; if(d > 90) return;
  var talk = typeof DLG !== 'undefined' && DLG && DLG.id === n.id, clip = 'Idle';
  if(d < 9 && !n.near){ n.wave = 2.2; } n.near = d < 12; if(n.wave > 0) n.wave -= dt;
  if(talk) clip = 'Talk'; else if(walking) clip = 'Walk'; else if(n.wave > 0) clip = 'Wave';
  mplay(m, clip, .2); m.update(dt);
  var cp = n.model.userData.cape; if(cp) cp.rotation.x = .05 + Math.sin(performance.now()*.002 + n.x)*.03;
}
function updNpcs(dt, t){ npcs.forEach(function(n){ var p = n.model.userData.parts, mp = n.model.userData.mp;
  if(mp){ var walking = false;
    if(n.id === 'eli' && !paused){ n.t += dt; var a2 = n.t*.9; if(dist(P.x, P.z, n.x, n.z) > 4.5){ walking = true; n.x = n.home.x + Math.cos(a2)*5; n.z = n.home.z + Math.sin(a2)*3; n.model.rotation.y = Math.atan2(-Math.sin(a2)*5, Math.cos(a2)*3); } else n.model.rotation.y += angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.model.rotation.y)*Math.min(1, dt*6); n.y = groundAt(n.x, n.z); n.model.position.set(n.x, n.y, n.z); var th2 = things.filter(function(q){ return q.npc === n; })[0]; if(th2){ th2.x = n.x; th2.z = n.z; } }
    else if(dist(P.x, P.z, n.x, n.z) < 8) n.model.rotation.y += angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.model.rotation.y)*Math.min(1, dt*4);
    npcAnim(n, dt, walking); return; }
  if(n.id === 'eli' && !(paused)){ n.t += dt; var a = n.t*.9; if(dist(P.x, P.z, n.x, n.z) > 4.5){ n.x = n.home.x + Math.cos(a)*5; n.z = n.home.z + Math.sin(a)*3; n.model.rotation.y = Math.atan2(-Math.sin(a)*5, Math.cos(a)*3); walkAnim(p, n.t*11, .8); } else { walkAnim(p, n.t*11, .15); n.model.rotation.y = Math.atan2(P.x - n.x, P.z - n.z); } n.y = groundAt(n.x, n.z); n.model.position.set(n.x, n.y + Math.abs(Math.sin(n.t*11))*.06, n.z); var th = things.filter(function(q){ return q.npc === n; })[0]; if(th){ th.x = n.x; th.z = n.z; } }
  else { p.head.rotation.y = Math.sin(t*.7 + n.x)*.3; p.armL.rotation.x = Math.sin(t*1.3 + n.z)*.12; if(dist(P.x, P.z, n.x, n.z) < 8) n.model.rotation.y += angDiff(Math.atan2(P.x - n.x, P.z - n.z), n.model.rotation.y)*Math.min(1, dt*4); } }); }

// ---------- Uncle Courtnee's costume hunt: 12 cameos that do not belong in a fantasy story ----------
var CAMEO = [[8, 117, 0], [18.5, 143, 0], [-84, 95, 6.2], [-127, 19, 0], [14, 24, 0], [97, 177, 0], [165, -34, 0], [-88, -141, 0], [61, -115, 0], [153, 87, 0], [25, -158, 0], [9, -87, 0]], cameos = [];
(function(){
  var h = heightW(-84, 95); prop('tree_a', scene, -84, h, 95, 1.2, 1.25, 0, function(q){ q.scale.setScalar(1); add(q, 'cyl6', M('tex-bark', 1), 0, 3.2, 0, 1.1, 6.4, 1.1); add(q, 'rock', M('tex-leaves', 1), 0, 7.4, -1.4, 6, 4, 5); }); solid(-84, 95, 1);
  CAMEO.forEach(function(c, i){ var y = groundAt(c[0], c[1]) + c[2], s = billboard('costume-' + i, 2.5, scene, c[0], y, c[1]); cameos.push({i:i, x:c[0], z:c[1], y:y, spr:s, bx:c[0], bz:c[1]});
    thing({x:c[0], z:c[1], r:i === 2 ? 5 : 3.6, cameo:i, label:function(){ return META.found.indexOf(i) >= 0 ? 'Say hi to ' + COSTUMES[i].n : 'Who is THAT?'; }, fn:function(){ foundCostume(i); }}); });
})();
function foundCostume(i){ var isNew = META.found.indexOf(i) < 0, c = COSTUMES[i]; if(isNew){ META.found.push(i); SFX.win(); lsSet('meta', META); }
  openTalk('costume' + i, c.line, [[isNew ? 'Costume ' + META.found.length + ' of 12 found!' : 'Bye, Uncle Courtnee!', function(){ if(isNew && META.found.length === 12 && !META.prize){ META.prize = true; lsSet('meta', META); if(G) G.coins += 300; setTimeout(function(){ openTalk('courtnee', 'You found ALL TWELVE of my costumes! I worked hard on those. Here is your prize: a real space helmet for Oliver (look in Dress Oliver) and 300 shiny coins. May the snacks be with you!', [['Wow!', null]]); }, 60); } }]], c.n, 'costume-' + i); }
function updCameos(t){ cameos.forEach(function(c){ if(c.i === 5){ c.x = c.bx + Math.cos(t*.5)*5; c.z = c.bz + Math.sin(t*.5)*5; c.y = groundAt(c.x, c.z); var th = things.filter(function(q){ return q.cameo === 5; })[0]; if(th){ th.x = c.x; th.z = c.z; } } c.spr.position.set(c.x, c.y + (c.i === 2 ? Math.sin(t*2)*.1 : Math.abs(Math.sin(t*1.5 + c.i))*.08), c.z); }); }

// ---------- one tick of the world ----------
function update(dt){
  var t = performance.now()*.001, i;
  updPlayer(dt);
  for(i = 0; i < ents.length; i++) if(!ents[i].gone) updEnt(ents[i], dt);
  // creatures do not stand inside each other or inside Oliver
  for(i = 0; i < ents.length; i++){ var a = ents[i]; if(a.gone || a.state === 'still') continue; for(var j = i + 1; j < ents.length; j++){ var b = ents[j]; if(b.gone || b.state === 'still') continue; var dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = (a.h + b.h)*.28; if(d < m && d > .01){ var k = (m - d)/d*.5; a.x -= dx*k; a.z -= dz*k; b.x += dx*k; b.z += dz*k; } } }
  for(i = ents.length - 1; i >= 0; i--) if(ents[i].gone) ents.splice(i, 1);
  updShots(dt); updZones(dt); updItems(dt); updWeatherPlay(dt); updNpcs(dt, t); updCameos(t); updStory(dt);
  for(i = 0; i < targets.length; i++){ var tg = targets[i]; if(tg.wob > 0){ tg.wob -= dt; tg.mesh.rotation.z = Math.sin(tg.wob*30)*tg.wob*.6; } }
  for(i = floats.length - 1; i >= 0; i--){ floats[i].t -= dt; floats[i].y += dt*1.2; if(floats[i].t <= 0) floats.splice(i, 1); }
  if(ST.timer && ST.timer.tick) ST.timer.tick(); if(ST.timer){ ST.timer.t -= dt; if(ST.timer.t <= 0){ var tm = ST.timer; ST.timer = null; tm.out(); } }
  if(!BOSS && MUS.mood === 'fight') MUS.mood = ST.ch === 11 ? 'paper' : 'calm';
}
function drawWorld(dt){ var t = performance.now()*.001; drawPlayer(dt); for(var i = 0; i < ents.length; i++) if(!ents[i].gone) drawEnt(ents[i], t); updFx(dt); updWeather(dt, P.x, P.y, P.z); for(var j = 0; j < EXTRA.length; j++){ var m = EXTRA[j]; if(m.userData.cheer !== undefined){ if(m.userData.y0 === undefined) m.userData.y0 = m.position.y; if(m.userData.mp){ mplay(m.userData.mp, 'Cheer', .2); m.userData.mp.update(dt*(.9 + m.userData.cheer*.05)); m.position.y = m.userData.y0 + Math.abs(Math.sin(t*5 + m.userData.cheer))*.15; } else { m.position.y = m.userData.y0 + Math.abs(Math.sin(t*5 + m.userData.cheer))*.5; var pp = m.userData.parts; pp.armL.rotation.x = pp.armR.rotation.x = -2.8; } } } cull(P.x, P.z); SKYM.position.set(cam.position.x, 0, cam.position.z); }
