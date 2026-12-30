// Smash Mode: the secret unlock shared by the whole library (localStorage "mfg-smash" = "1").
// In this game Uncle Courtnee gives Oliver the STORY BEAST: a button that turns him big, green and unbonkable,
// with a ground pound, a boulder throw, a super jump and a roar. Nothing in here runs while Smash Mode is locked.
'use strict';
var SMASH = {force:null, mem:false, PURPLE:0x7b2ff7, GREEN:0x3ddc4a};
(function(){ try{ var q = /[?&]smash=([01])(&|$)/.exec(location.search); if(q) SMASH.force = q[1] === '1'; }catch(e){} })();   // ?smash=1 / ?smash=0 for tests (never written down)
function smashOn(){ if(SMASH.force !== null) return SMASH.force; if(SMASH.mem) return true; try{ return localStorage.getItem('mfg-smash') === '1'; }catch(e){ return false; } }
function smashCode(s){ return String(s || '').toUpperCase().replace(/[^A-Z]/g, '') === 'COURTNEESMASH'; }
function smashUnlock(){ SMASH.mem = true; if(SMASH.force === false) SMASH.force = null; try{ localStorage.setItem('mfg-smash', '1'); }catch(e){} }

// ---------- the Story Beast ----------
// Painted pictures are optional (prompts are with the art notes): sprites/teller-beast.webp replaces the storyteller picture
// on the page that introduces the beast, and sprites/oliver-face-beast.webp replaces the green-tinted face in the corner.
// Each is used as soon as its name is in sprites/have.js.
var BE = {on:false, k:0, pound:0, rock:0, roar:0, roarT:0, throwT:0, boing:0, rocks:[], tip:false, bulk:1};
var BEAST = {scale:1.7, poundCd:.9, rockCd:2.5, roarCd:8, jump:17.5, skin:'#4fc24a', skin2:'#3a9a3c', purple:'#7b2ff7'};
var BEAST_INTRO = {text:'...and then Oliver felt a rumble in his tummy. A BIG rumble. He grew, and he grew, and he turned as green as a pickle, until he was a great big STORY BEAST!', blanks:{}, say:'Is that in the book? Well, it is now! Nothing can bonk the Story Beast. Press the same button to shrink back.', pose:3};
function beastOk(){ return smashOn() && running && G && !paused; }
function beastToggle(){
  if(!beastOk()) return;
  var st = ST.step; if(!BE.on && !META.beastIntro && st && st.blank && !ST.blankDone){ beastSet(true); return; }   // Uncle Courtnee is about to stop the story anyway: save his beast page for next time
  if(!BE.on && !META.beastIntro){ META.beastIntro = 1; lsSet('meta', META); BEAST_INTRO.pose = have('teller-beast') ? 'beast' : 3; openBlank(BEAST_INTRO, function(){ beastSet(true); }); return; }   // the first time, Uncle Courtnee stops the story to say so
  beastSet(!BE.on);
}
function beastSet(on, quiet){
  on = !!on; if(BE.on === on) return; BE.on = on;
  if(on){ P.riding = false; P.stink = P.chill = 0; P.inv = 0; }
  beastLook(on);
  if(quiet) return;
  puff(P.x, P.y + 1.4, P.z, [SMASH.GREEN, SMASH.PURPLE], 16, 6); ringFx(P.x, P.y, P.z, on ? 5 : 3, .5, on ? SMASH.GREEN : SMASH.PURPLE);
  floatAt(P.x, P.y + (on ? 4.2 : 2.6), P.z, on ? 'STORY BEAST!' : 'Back to Oliver!', on ? '#8dff7a' : '#d8b8ff', true);
  if(on){ beep(90, .5, 'sawtooth', .07, 240); whoosh(.5, .12, 300); if(!calm) shake = Math.max(shake, .35); } else beep(420, .25, 'triangle', .05, 200);
}
// green skin, bare arms and feet, torn purple shorts and a purple story-cape: the same Oliver, same face and hair
var BEAST_COL = {Skin:BEAST.skin, Hand:BEAST.skin, Shirt:BEAST.skin, Sleeve:BEAST.skin, Leg:BEAST.skin, Shoes:BEAST.skin2, Pants:BEAST.purple, Belt:'#4a1fa0', Accent:BEAST.purple, Brow:'#2a5a26', Mouth:'#1f5a22'};
function beastLook(on){
  var mp = hero.userData.mp, gr = hero.userData.gear, k;
  if(mp){
    if(on){ BE.saved = {}; for(k in BEAST_COL) BE.saved[k] = mp.colors[k]; mp.setColors(BEAST_COL);
      if(gr && gr.cape){ gr.cape.visible = true; omTint(gr.cape, SMASH.PURPLE); } if(gr && gr.bag) gr.bag.visible = false;
      holdModel(hero, null); beastRags(mp, true); }
    else { if(BE.saved) mp.setColors(BE.saved); BE.saved = null; if(gr && gr.bag) gr.bag.visible = true; beastRags(mp, false); beastBulk(mp, 1); dress(HP, META.custom); showWeapon(); }
  } else {   // the simple stand-in body (no models): swap the skin and the tunic
    hero.traverse(function(c){ if(!c.isMesh) return; if(on){ if(c.userData.bm === undefined){ var isSkin = c.material === C(SKIN), isTop = c.material === HP.mTop; c.userData.bm = isSkin || isTop ? c.material : null; if(isSkin) c.userData.bt = C(0x4fc24a); else if(isTop) c.userData.bt = C(0x4fc24a); } if(c.userData.bm) c.material = c.userData.bt; } else if(c.userData.bm) c.material = c.userData.bm; });
    if(HP.cape){ if(on){ HP.cape.visible = true; BE.capeC = HP.cape.material.color.getHex(); HP.cape.material.color.set(SMASH.PURPLE); } else dress(HP, META.custom); }
  }
  weaponM.visible = !on && !!(G && G.weapon);
}
// the torn hems of his shorts: little purple rags round each knee
function beastRags(mp, on){
  if(!BE.rags){ BE.rags = []; var mat = new T.MeshLambertMaterial({color:SMASH.PURPLE}), geo = new T.ConeGeometry(.034, .075, 4);
    ['UpperLeg.L', 'UpperLeg.R'].forEach(function(bn){ var b = mp.bones[bn]; if(!b) return; var len = mp.info.hipY - mp.info.kneeY, gp = new T.Group();
      for(var i = 0; i < 7; i++){ var a = i/7*6.283, m = new T.Mesh(geo, mat); m.position.set(Math.sin(a)*.058, -len*.8 - (i % 2)*.016, Math.cos(a)*.058); m.rotation.set(Math.PI + Math.cos(a)*.3, 0, -Math.sin(a)*.3); gp.add(m); }
      b.add(gp); BE.rags.push(gp); }); }
  BE.rags.forEach(function(r){ r.visible = on; });
}
// a bigger chest, thick arms and legs, big fists and feet, on the same head
function beastBulk(mp, k){ var B_ = mp.bones, c = B_.Chest, n = B_.Neck, f = (k - 1)/.34, a = 1 + f*.5, l = 1 + f*.38; if(c) c.scale.setScalar(k); if(n) n.scale.setScalar(1/k*(1 + (k - 1)*.25));
  ['UpperArm.L', 'UpperArm.R'].forEach(function(b){ if(B_[b]) B_[b].scale.set(a, 1, a); }); ['UpperLeg.L', 'UpperLeg.R'].forEach(function(b){ if(B_[b]) B_[b].scale.set(l, 1, l); }); }
function beastScale(){ return 1 + (BEAST.scale - 1)*BE.k; }
// laid over the clip each frame: the bulk, the two-fisted pound, the overhand throw and the roar
function beastPose(m, t){
  var k = BE.k, e, w; beastBulk(m, 1 + .34*k); if(!BE.on) return;
  if(P.atk > 0){ var a = 1 - P.atk/.3; e = a*a*(3 - 2*a); w = Math.min(1, a*8, (1 - a)*5 + .15);
    boneTo(m, 'UpperArm.R', -2.8 + e*2.5, 0, -.25, w); boneTo(m, 'UpperArm.L', -2.8 + e*2.5, 0, .25, w); boneTo(m, 'LowerArm.R', -.9 + e*.7, 0, 0, w); boneTo(m, 'LowerArm.L', -.9 + e*.7, 0, 0, w); boneAdd(m, 'Spine', (e - .35)*.6*w, 0, 0); }
  else if(BE.throwT > 0){ var b = 1 - BE.throwT/.4; e = b*b*(3 - 2*b); w = Math.min(1, b*8, (1 - b)*5 + .15);
    boneTo(m, 'UpperArm.R', -2.9 + e*1.9, 0, -.3, w); boneTo(m, 'LowerArm.R', -1.2 + e*1.0, 0, 0, w); boneAdd(m, 'Spine', 0, (e - .5)*-.7*w, 0); }
  else if(BE.roarT > 0){ w = Math.min(1, BE.roarT*5, (.9 - BE.roarT)*8); var sh = Math.sin(t*38)*.05;
    boneTo(m, 'UpperArm.R', -.5 + sh, 0, -1.25, w); boneTo(m, 'UpperArm.L', -.5 - sh, 0, 1.25, w); boneTo(m, 'LowerArm.R', -1.5, 0, 0, w); boneTo(m, 'LowerArm.L', -1.5, 0, 0, w); boneAdd(m, 'Spine', -.28*w, 0, 0); boneAdd(m, 'Head', -.3*w, 0, 0); }
}
function beastFoes(x, z, r, fn){ ents.slice().forEach(function(e){ if(e.gone || e.friendly || e.state === 'leave') return; var d = dist(e.x, e.z, x, z); if(d <= r + e.h*.35) fn(e, d); }); }
function beastTargets(x, z, r){ targets.forEach(function(t){ if(!t.done && dist(t.x, t.z, x, z) < r + .8) t.hit(t); }); }
// 1. ground pound: both fists down, a shockwave all the way round
function beastPound(){
  P.atkCd = BE.pound = BEAST.poundCd; P.atk = .3;
  var gy = groundAt(P.x, P.z, P.y); ringFx(P.x, gy, P.z, 6.5, .45, SMASH.GREEN); ringFx(P.x, gy, P.z, 4, .3, SMASH.PURPLE); puff(P.x, gy + .3, P.z, [0xcfc0a0, SMASH.GREEN], 10, 7);
  beep(70, .3, 'sawtooth', .08, 40); whoosh(.3, .14, 180); if(!calm) shake = Math.max(shake, .4);
  floatAt(P.x, P.y + 4.4, P.z, pick(['SMASH!', 'WHOMP!', 'KA-BOOM!', 'THUMP!']), '#8dff7a', true);
  beastFoes(P.x, P.z, 6.5, function(e){ if(Math.abs(e.y - P.y) < 5 + e.h) hitEnt(e, 2.2, {push:9, stun:.8}, true); }); beastTargets(P.x, P.z, 6.5);
}
// 2. boulder throw: lobs a rock at the nearest creature in front (or straight ahead), which bursts where it lands
function beastRock(){
  if(BE.rock > 0) return; BE.rock = BEAST.rockCd; BE.throwT = .4;
  var e = nearestFoe(P.x, P.z, 30, 1.2, P.yaw), yaw = P.yaw, d = 13;
  if(e){ yaw = Math.atan2(e.x - P.x, e.z - P.z); d = clamp(dist(e.x, e.z, P.x, P.z), 3, 30); if(!META.fp) P.yaw = yaw; }
  var x0 = P.x + Math.sin(yaw)*1.2, z0 = P.z + Math.cos(yaw)*1.2, y0 = P.y + 3.4, tx = P.x + Math.sin(yaw)*d, tz = P.z + Math.cos(yaw)*d, ty = e ? e.y : groundAt(tx, tz, P.y + 2), tt = clamp(d/17, .45, 1.6);
  var m = new T.Mesh(GEO.rock, M('tex-cobble', 1, 0xb0a890)); m.scale.setScalar(1.5); m.position.set(x0, y0, z0); scene.add(m);
  BE.rocks.push({m:m, x:x0, y:y0, z:z0, vx:(tx - x0)/tt, vz:(tz - z0)/tt, vy:(ty - y0)/tt + 13*tt, t:0});
  whoosh(.3, .1, 500); beep(200, .2, 'triangle', .05, 90); floatAt(P.x, P.y + 4.4, P.z, 'HEAVE!', '#d8b8ff');
}
function beastRocks(dt){
  for(var i = BE.rocks.length - 1; i >= 0; i--){ var r = BE.rocks[i]; r.t += dt; r.vy -= 26*dt; r.x += r.vx*dt; r.y += r.vy*dt; r.z += r.vz*dt; r.m.position.set(r.x, r.y, r.z); r.m.rotation.x += dt*7; r.m.rotation.z += dt*4;
    var gy = groundAt(r.x, r.z, r.y + 1), hit = r.y <= gy + .4 || r.t > 4;
    if(!hit) beastFoes(r.x, r.z, .8, function(e){ if(r.y < e.y + e.h + .6 && r.y > e.y - .5) hit = true; });
    if(hit){ scene.remove(r.m); BE.rocks.splice(i, 1); ringFx(r.x, Math.max(gy, r.y - .4), r.z, 4, .4, 0xffe08a); puff(r.x, r.y + .3, r.z, [0xb0a890, 0x8a8270, SMASH.GREEN], 12, 7); beep(110, .25, 'square', .06, 50); whoosh(.25, .12, 240); if(!calm && dist(r.x, r.z, P.x, P.z) < 30) shake = Math.max(shake, .25);
      floatAt(r.x, r.y + 1.6, r.z, 'CRASH!', '#ffe08a'); beastFoes(r.x, r.z, 4, function(e){ hitEnt(e, 3, {push:8, stun:.6}, true); }); beastTargets(r.x, r.z, 4); } }
}
// 3. super jump: the jump itself is in updPlayer; landing from high up thumps the ground
function beastLand(vy){ if(vy > -15) return; var gy = groundAt(P.x, P.z, P.y); ringFx(P.x, gy, P.z, 4.5, .4, SMASH.GREEN); whoosh(.25, .12, 160); beep(80, .2, 'sawtooth', .06, 45); if(!calm) shake = Math.max(shake, .3); beastFoes(P.x, P.z, 4.5, function(e){ if(Math.abs(e.y - P.y) < 4 + e.h) hitEnt(e, 1.2, {push:7, stun:.6}, true); }); }
// 4. roar: creatures nearby run away for a while (bosses just freeze for a moment)
function beastRoar(){
  if(BE.roar > 0) return; BE.roar = BEAST.roarCd; BE.roarT = .9; var n = 0;
  for(var i = 1; i <= 3; i++) ringFx(P.x, P.y + 1.5, P.z, i*5, .35 + i*.12, i % 2 ? SMASH.PURPLE : SMASH.GREEN);
  beep(140, .9, 'sawtooth', .09, 60); beep(95, .9, 'square', .05, 50); whoosh(.8, .14, 260); if(!calm) shake = Math.max(shake, .35);
  floatAt(P.x, P.y + 4.6, P.z, 'ROOOAAAR!', '#8dff7a', true);
  beastFoes(P.x, P.z, 15, function(e){ if(e.calm || e.state === 'still') return;
    if(e.boss){ e.stun = Math.max(e.stun, 1.6); sayE(e, 'Eep!', '#ffd84a'); return; }
    if(e.state === 'sleep'){ e.state = 'chase'; e.awake = 0; } e.scare = 5; e.stun = 0; if(e.state === 'wind' || e.state === 'bow' || e.state === 'dash') e.state = 'chase'; e.vy = 7; e.y += .08; sayE(e, pick(['EEK!', 'Yikes!', 'Run!', 'Too scary!', 'Mommy!']), '#ffd84a'); n++; });
  if(!n) floatAt(P.x, P.y + 3.4, P.z, '(nobody to scare)', '#d8b8ff');
}
// a scared creature runs straight away from Oliver, then wanders home (called from updEnt)
function beastScared(e, dt, gy){
  e.scare -= dt; var ax = e.x - P.x, az = e.z - P.z, al = Math.hypot(ax, az) || 1; e.hx = ax/al; e.hz = az/al;
  moveE(e, e.hx*Math.max(e.spd, 4)*1.6*dt, e.hz*Math.max(e.spd, 4)*1.6*dt); if(e.y <= gy + .05 && Math.random() < dt*3) e.vy = 5;
  if(e.scare <= 0){ e.scare = 0; e.state = 'home'; e.cd = 1.5; }
}
// nothing hurts the Story Beast
function beastBoing(x, z){ if(BE.boing > 0) return; BE.boing = .8; floatAt(P.x, P.y + 4, P.z, pick(['Boing!', 'Tickles!', 'Nope!', 'Ha!']), '#8dff7a'); beep(300, .12, 'triangle', .04, 500); }
// every frame of play (from updPlayer)
function beastTick(dt){
  if(BE.pound > 0) BE.pound -= dt; if(BE.rock > 0) BE.rock -= dt; if(BE.roar > 0) BE.roar -= dt; if(BE.roarT > 0) BE.roarT -= dt; if(BE.throwT > 0) BE.throwT -= dt; if(BE.boing > 0) BE.boing -= dt;
  BE.k = clamp(BE.k + (BE.on ? dt : -dt)*3, 0, 1);
  if(BE.rocks.length) beastRocks(dt);
  if(!smashOn()){ if(BE.on) beastSet(false, true); return; }
  if(!BE.tip && !BE.on && P.spd > 1){ BE.tip = true; msg('Smash Mode: press ' + hint('beast') + ' to become the Story Beast!'); }   // once each visit, when Oliver first walks
  if(edge('beast')) beastToggle();
  if(!BE.on) return;
  if(P.riding){ P.riding = false; }
  P.stink = P.chill = 0;
  if(edge('rock')) beastRock();
  if(edge('roar')) beastRoar();
  if(Math.random() < dt*2) puff(P.x + rnd(-1, 1), P.y + rnd(.5, 3), P.z + rnd(-1, 1), Math.random() < .5 ? SMASH.GREEN : SMASH.PURPLE, 1, 1.2);
}
// leaving play (menus, a new chapter, quitting): rocks go away; the beast stays as he is
function beastClear(){ BE.rocks.forEach(function(r){ scene.remove(r.m); }); BE.rocks = []; }
