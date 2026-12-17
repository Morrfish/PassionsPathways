// TITAN WASTE LAND - game flow: screens, level script, HUD, garage, saving.
var TW = window.TW || (window.TW = {});

(function () {
  var V3 = THREE.Vector3, W = TW.world, I = TW.input, P = TW.player, A = TW.audio;
  var $ = function (id) { return document.getElementById(id); };

  // ---------------------------------------------------------------- save (autosaves, like the PS4's hard drive)
  var SAVE_KEY = 'titanWasteLand.v1';
  var DEFAULT_SAVE = {
    armor: 'violet', visor: 'cyan',
    mech: { primary: 'bone', accent: 'violet', eye: 'cyan', right: 'mechRifle', left: 'fist', legs: 'standard', name: 'ZYRA' },
    unlocks: { plasmaCannon: false, mace: false, wheels: false },
    run: 1, best: 0, totalKills: 0, runsCleared: 0,
    settings: { res: 1080, shadows: true, post: true, sens: 1, invert: false, music: 0.55, sfx: 0.9, fps: false }
  };
  function loadSave() {
    var s = JSON.parse(JSON.stringify(DEFAULT_SAVE));
    try { var d = JSON.parse(localStorage.getItem(SAVE_KEY)); if (d) { for (var k in d) if (typeof d[k] === 'object' && !Array.isArray(d[k]) && s[k]) Object.assign(s[k], d[k]); else s[k] = d[k]; } } catch (e) { }
    return s;
  }
  TW.save = loadSave();
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(TW.save)); showSaveIcon(); } catch (e) { } }
  function showSaveIcon() { var el = $('saveIcon'); el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 1600); }

  // ---------------------------------------------------------------- renderer (1080p minimum, up to 4K)
  var canvas = $('game');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.autoClear = false;
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(75, 16 / 9, 0.08, 4000);
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    var targetH = TW.save.settings.res;                 // render height in real pixels: 1080, 1440 or 2160
    renderer.setPixelRatio(targetH / h);
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); TW.vm.cam.aspect = w / h; TW.vm.cam.updateProjectionMatrix();
    var mm = $('minimap'), r = Math.min(2, window.devicePixelRatio || 1); mm.width = mm.height = Math.round(200 * r);
    document.documentElement.style.setProperty('--u', Math.min(w / 1280, h / 720) + 'px');
    $('resLabel').textContent = (Math.round(w * targetH / h)) + ' × ' + targetH + ' (' + (targetH >= 2160 ? '4K' : targetH + 'p') + ')';
  }
  window.addEventListener('resize', resize);

  // ---------------------------------------------------------------- game state
  var G = TW.G = {
    state: 'loading', score: 0, difficulty: 1, parts: 0, partsNeeded: 5, partNames: [], stats: null, levelIdx: 0,
    phase: 'scavenge', extractT: 0, timeT: 0, waveT: 0, radioQ: [], radioT: 0, noiseList: []
  };
  var level = null;

  G.addScore = function (n, label) {
    G.score += n; $('scoreNum').textContent = G.score.toLocaleString();
    if (label) { var d = document.createElement('div'); d.className = 'pop'; d.innerHTML = '<b>+' + n + '</b> ' + label; $('pops').prepend(d); setTimeout(function () { d.remove(); }, 2200); while ($('pops').children.length > 5) $('pops').lastChild.remove(); }
  };
  G.toast = function (t) { var el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 1800); };
  G.hitMarker = function (head, killed) {
    var el = $('hitmark'); el.className = killed ? 'kill' : head ? 'head' : 'hit'; void el.offsetWidth; el.classList.add('show');
    A.play(head ? 'head' : 'hit'); if (head) G.stats.heads++;
  };
  G.damageFrom = function (from) {
    if (!from) return;
    var a = Math.atan2(from.x - P.pos.x, from.z - P.pos.z) - Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
    var d = document.createElement('div'); d.className = 'dmgarc'; d.style.transform = 'translate(-50%,-50%) rotate(' + (-a) + 'rad)';
    $('dmgDir').appendChild(d); setTimeout(function () { d.remove(); }, 900);
  };
  G.noise = function (pos, r) { for (var i = 0; i < TW.enemies.length; i++) { var e = TW.enemies[i]; if (e.alive && e.state === 'idle' && e.pos.distanceTo(pos) < r * 0.6) e.alert(false); } };
  G.radio = function (who, text, dur) { G.radioQ.push({ who: who, text: text, dur: dur || 4.5 }); };
  G.canBuild = function () { return G.phase === 'build' && TW.myMech && !TW.myMech.built; };

  // ---------------------------------------------------------------- Zyra's mech (lives in the world)
  function makeMyMech() {
    var m = TW.save.mech;
    var model = TW.makeMech({ primary: m.primary, secondary: 'graphite', accent: m.accent, eye: TW.GLOWS[m.eye], right: m.right, left: m.left, legs: m.legs, name: m.name });
    return model;
  }
  function placeMyMech(built) {
    var old = TW.myMech; if (old) scene.remove(old.model);
    var model = makeMyMech(); var g = W.gantry;
    model.position.set(g.x, W.height(g.x, g.z), g.z); model.rotation.y = Math.PI * 0.85; scene.add(model);
    TW.myMech = { model: model, built: built, dead: false };
    setFrame(model, !built);
    return TW.myMech;
  }
  // an unfinished frame: only legs and spine until you bring the parts back
  function setFrame(model, frame) { var j = model.userData.j; j.shoulderL.visible = j.shoulderR.visible = j.head.visible = !frame; j.torso.children.forEach(function (c, i) { if (i > 1 && c.isMesh) c.visible = !frame; }); }

  // third-person Zyra used on the title / garage screens
  var showZyra = null;
  function makeShowZyra() {
    if (showZyra) scene.remove(showZyra);
    showZyra = TW.makeHuman({ kind: 'zyra', accent: TW.save.armor, visor: TW.GLOWS[TW.save.visor] });
    var g = W.gantry; showZyra.position.set(g.x - 4.6, W.height(g.x - 4.6, g.z + 2.5), g.z + 2.5); showZyra.rotation.y = Math.PI * 0.75;
    var j = showZyra.userData.j; j.shoulderR.rotation.set(0.1, 0, 0.15); j.shoulderL.rotation.set(0.1, 0, -0.15); j.head.rotation.y = -0.3;
    var gun = TW.makeGun('carbine', TW.save.armor); gun.rotation.set(-1.4, 0, 0.3); gun.position.set(0, -0.05, 0.1); j.handR.add(gun);
    scene.add(showZyra);
  }

  // drop ship that flies you out at the extract
  function makeDropship() { return TW.makeDropship(); }

  // ---------------------------------------------------------------- level script
  function startLevel() {
    level = TW.LEVELS[G.levelIdx];
    TW.clearActors();
    G.difficulty = TW.save.run; G.score = 0; G.parts = 0; G.partNames = []; G.phase = 'scavenge'; G.extractT = 0; G.timeT = 0; G.waveT = 0; G.radioQ = []; G.radioT = 0;
    G.stats = { kills: 0, heads: 0, mechs: 0, deaths: G.stats && G.restarting ? G.stats.deaths : 0 };
    G.restarting = false;
    $('scoreNum').textContent = '0'; $('pops').innerHTML = '';
    if (showZyra) showZyra.visible = false;
    placeMyMech(false);
    if (G.dropship) { scene.remove(G.dropship); G.dropship = null; }
    if (G.extractRing) G.extractRing.visible = false;
    P.buildViewModels();
    P.reset(level.camp[0] - 2, level.camp[1] - 8, 0);
    // parts
    level.parts.forEach(function (p, i) { var pk = TW.spawnPickup('part', p[0], p[1], p[2]); pk.idx = i; });
    level.weapons.forEach(function (w) { TW.spawnPickup('weapon', w[0], w[1], w[2]); });
    level.grenades.forEach(function (g) { TW.spawnPickup('grenade', g[0], g[1], g[2]); });
    // raider squads: more of them, and better armed, every run
    var extra = Math.min(3, G.difficulty - 1);
    level.squads.forEach(function (s, i) {
      var n = s[2] + (i % 2 === 0 ? extra : Math.floor(extra / 2));
      for (var k = 0; k < n; k++) { var a = k / n * 6.28 + Math.random(), d = 5 + Math.random() * 6; TW.spawnEnemy('raider', s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d); }
    });
    // later runs: raiders start bringing their own mechs (Evan's "gets harder" rule)
    if (G.difficulty >= 2) TW.spawnEnemy('raiderMech', level.parts[2][0] + 18, level.parts[2][1] - 10);
    if (G.difficulty >= 3) TW.spawnEnemy('raiderMech', level.parts[4][0] - 15, level.parts[4][1] + 12);
    if (G.difficulty >= 4) TW.spawnEnemy('raiderMech', level.parts[1][0] - 15, level.parts[1][1] - 12);
    setObjective('Scavenge mech parts', '0 / ' + G.partsNeeded);
    G.radio('OLD MOTT', 'Morning, Zyra. Five crates of Titan parts got dumped across the Rust Flats. Follow the blue beacons.', 5.5);
    G.radio('OLD MOTT', 'Raiders are camped on every one of them. Bring the parts back to the gantry and we finish your mech.', 5.5);
    if (G.difficulty > 1) G.radio('OLD MOTT', 'Word travels. The raiders are better armed this run' + (G.difficulty >= 2 ? ', and they brought mechs of their own.' : '.'), 5);
    updateHudStatic();
    A.music('explore');
  }
  function setObjective(t, sub) { $('objTitle').textContent = t; $('objSub').textContent = sub || ''; $('objective').classList.remove('flash'); void $('objective').offsetWidth; $('objective').classList.add('flash'); }

  G.collectPart = function (p) {
    TW.removePickup(p); G.parts++; G.partNames.push(p.data); G.addScore(250, 'SALVAGED ' + p.data.toUpperCase()); A.play('part');
    updateHudStatic(); save();
    if (G.parts >= G.partsNeeded) {
      G.phase = 'build'; setObjective('Return to camp', 'Build your Titan at the gantry');
      G.radio('OLD MOTT', 'That\'s all five! Get back to camp and we\'ll bolt her together.', 4.5);
    } else setObjective('Scavenge mech parts', G.parts + ' / ' + G.partsNeeded);
  };
  G.openBuild = function () { openGarage('build'); };
  function mechAssembled() {
    placeMyMech(true); TW.myMech.built = true; save();
    P.buildViewModels();
    G.phase = 'raid'; setObjective('Hop into your Titan', 'Square / E');
    A.play('enter'); A.play('alarm');
    G.addScore(500, 'TITAN BUILT');
    G.radio('OLD MOTT', 'She\'s alive! Climb in. Square to hop in.', 3.5);
    G.radio('OLD MOTT', 'Uh oh. Raiders saw the reactor light up. A raider mech is coming for her!', 4.5);
    G.radio('OLD MOTT', 'Dropship is waiting at the south landing pad. Fight your way to the extract!', 4.5);
    // the raid: a raider mech + squads between camp and the extract
    var ex = level.extract;
    var rm = TW.spawnEnemy('raiderMech', level.camp[0] + 30, level.camp[1] - 70, { hunting: true }); rm.state = 'combat';
    for (var i = 0; i < 4 + G.difficulty; i++) TW.spawnEnemy('raider', level.camp[0] + (Math.random() - 0.5) * 60, level.camp[1] - 50 - Math.random() * 30).alert(false);
    for (i = 0; i < 4 + G.difficulty; i++) TW.spawnEnemy('raider', ex[0] + (Math.random() - 0.5) * 40, ex[1] + 25 + Math.random() * 20);
    if (G.difficulty >= 2) TW.spawnEnemy('raiderMech', ex[0] - 25, ex[1] + 30);
    G.extractOn = true; if (G.extractRing) G.extractRing.visible = true;
  }
  G.onMechKilled = function () {
    if (!TW.save.unlocks.plasmaCannon) { TW.save.unlocks.plasmaCannon = true; save(); G.radio('OLD MOTT', 'You ripped the Plasma Cannon Arm off that wreck! It\'s in the garage now.', 5); G.toast('UNLOCKED: PLASMA CANNON ARM'); }
  };
  G.mechDestroyed = function () {
    TW.fx.explosion(P.pos.clone().add(new V3(0, 3, 0)), 6); A.play('explode', 1);
    TW.myMech.dead = true; scene.remove(TW.myMech.model);
    P.exitMech(true); P.hp = Math.min(P.hp, 60);
    G.toast('TITAN DESTROYED - EJECT!'); G.radio('OLD MOTT', 'Your Titan is scrap! Get to the dropship on foot!', 4);
  };

  function updateLevel(dt) {
    G.timeT += dt;
    // radio subtitles
    if (G.radioT > 0) { G.radioT -= dt; if (G.radioT <= 0) $('radio').classList.remove('on'); }
    else if (G.radioQ.length) { var r = G.radioQ.shift(); $('radioWho').textContent = r.who; $('radioText').textContent = r.text; $('radio').classList.add('on'); G.radioT = r.dur; A.play('radio'); }
    if (G.phase === 'raid' && P.inMech && $('objTitle').textContent === 'Hop into your Titan') setObjective('Reach the extract', 'South landing pad');
    if (G.phase === 'raid' && !P.inMech && (TW.myMech.dead) && $('objTitle').textContent === 'Hop into your Titan') setObjective('Reach the extract', 'South landing pad');
    // extract
    if (G.extractOn) {
      var ex = level.extract, d = Math.hypot(P.pos.x - ex[0], P.pos.z - ex[1]);
      if (d < 12) {
        if (G.phase === 'raid') {
          G.phase = 'hold'; G.extractT = 0; G.waveT = 2; setObjective('Hold the landing pad', 'Dropship inbound');
          G.radio('PILOT', 'Dropship Kestrel-6 inbound. Keep that pad clear for fifteen seconds!', 4.5);
          G.dropship = makeDropship(); G.dropship.position.set(ex[0] + 160, 120, ex[1] + 80); scene.add(G.dropship);
        }
        G.extractT += dt;
      }
      if (G.phase === 'hold') {
        G.waveT -= dt;
        if (G.waveT <= 0 && G.extractT < 13) { G.waveT = 5; for (var i = 0; i < 2 + Math.floor(G.difficulty / 2); i++) { var a = Math.random() * 6.28; TW.spawnEnemy('raider', ex[0] + Math.cos(a) * 45, ex[1] + Math.sin(a) * 45).alert(false); } }
        var k = Math.min(1, G.extractT / 15);
        $('extractFill').style.width = (k * 100) + '%'; $('extractBar').classList.add('on');
        $('objSub').textContent = d < 12 ? 'Dropship landing... ' + Math.ceil(15 - G.extractT) + 's' : 'Get back on the pad!';
        // fly the dropship in
        var ds = G.dropship, tgt = new V3(ex[0], W.height(ex[0], ex[1]) + 6 + (1 - k) * 30, ex[1]);
        ds.position.lerp(tgt, Math.min(1, dt * (0.4 + k))); ds.lookAt(tgt.x, ds.position.y, tgt.z - 50); ds.rotation.z = Math.sin(G.timeT) * 0.03;
        if (Math.random() < 0.5) TW.fx.spawn({ pos: ds.position.clone().add(new V3((Math.random() - 0.5) * 16, -2, 0)), vel: new V3(0, -10, 0), life: 0.4, size: 1.2, color: 0x60c8ff });
        if (G.extractT >= 15) levelComplete();
      }
    }
    // offscreen noise from far raiders etc. could go here
  }

  // ---------------------------------------------------------------- end screens
  G.gameOver = function () {
    if (G.state !== 'play') return;
    G.stats.deaths++;
    setState('dead'); A.music('lose'); A.jet(false);
    $('deadScore').textContent = G.score.toLocaleString();
    $('deadTip').textContent = ['Crouch (O / C) to stay hidden and make raiders miss more.', 'Your health comes back if you avoid getting shot for a few seconds.', 'Slide (hold O while running) to dodge enemy fire.', 'The Long Range Railgun can drop a raider mech in a few shots.', 'Throw an Imploder (D-pad right, then R2) into a group of raiders.', 'Hop into your Titan before taking on a raider mech.'][(Math.random() * 6) | 0];
    if (document.exitPointerLock) document.exitPointerLock();
  };
  function levelComplete() {
    G.phase = 'done';
    var bonus = 1000 + Math.round(P.hp) * 5 + (P.inMech ? Math.round(P.hull) : 0);
    G.addScore(bonus, 'EXTRACTED');
    var s = TW.save; s.totalKills += G.stats.kills; s.runsCleared++;
    var unlockMsg = [];
    if (!s.unlocks.wheels) { s.unlocks.wheels = true; unlockMsg.push('WHEELIE LEGS'); }
    if (!s.unlocks.mace && s.totalKills >= 25) { s.unlocks.mace = true; unlockMsg.push('ARM MACE'); }
    var newBest = G.score > s.best; if (newBest) s.best = G.score;
    s.run++; save();
    setState('win'); A.music('win'); A.jet(false);
    var m = Math.floor(G.timeT / 60), sec = Math.floor(G.timeT % 60);
    $('winStats').innerHTML =
      '<tr><td>Raiders taken down</td><td>' + G.stats.kills + '</td></tr>' +
      '<tr><td>Headshots</td><td>' + G.stats.heads + '</td></tr>' +
      '<tr><td>Raider mechs destroyed</td><td>' + G.stats.mechs + '</td></tr>' +
      '<tr><td>Parts salvaged</td><td>' + G.parts + ' / ' + G.partsNeeded + '</td></tr>' +
      '<tr><td>Time</td><td>' + m + ':' + (sec < 10 ? '0' : '') + sec + '</td></tr>' +
      '<tr><td>Restarts</td><td>' + G.stats.deaths + '</td></tr>' +
      '<tr><td>Extract bonus</td><td>+' + bonus + '</td></tr>' +
      '<tr class="tot"><td>SCORE</td><td>' + G.score.toLocaleString() + (newBest ? ' <span class="best">NEW BEST</span>' : '') + '</td></tr>';
    $('winUnlock').innerHTML = unlockMsg.length ? 'Unlocked in the garage: <b>' + unlockMsg.join(', ') + '</b>' : '';
    $('winNext').textContent = 'Run ' + s.run + ': the raiders get tougher and bring more mechs.';
    if (document.exitPointerLock) document.exitPointerLock();
  }

  // ---------------------------------------------------------------- HUD
  var mm, mmc;
  function updateHudStatic() {
    var html = '';
    for (var i = 0; i < G.partsNeeded; i++) html += '<span class="pt' + (i < G.parts ? ' got' : '') + '" title="' + (level.parts[i][2]) + '"></span>';
    $('partPips').innerHTML = html; $('partCount').textContent = G.parts + ' / ' + G.partsNeeded;
    $('runLabel').textContent = 'RUN ' + TW.save.run + ' · BEST ' + TW.save.best.toLocaleString();
  }
  var BTN_GLYPH = { square: '<i class="g sq"></i>', cross: '<i class="g x"></i>', circle: '<i class="g o"></i>', triangle: '<i class="g tr"></i>' };
  function key(k) { return I.usingPad ? '' : ' <kbd>' + k + '</kbd>'; }
  var hudT = 0;
  function updateHud(dt) {
    hudT += dt;
    // health / jet / hull
    $('hpFill').style.width = (P.hp / P.maxHp * 100) + '%'; $('hpFill').classList.toggle('low', P.hp < 35);
    $('jetFill').style.width = ((P.inMech ? P.mechFuel : P.fuel)) + '%';
    $('hullWrap').style.display = TW.myMech && TW.myMech.built && !TW.myMech.dead ? 'block' : 'none';
    $('hullFill').style.width = (P.hull / P.maxHull * 100) + '%';
    $('hudName').textContent = P.inMech ? 'TITAN · ' + TW.save.mech.name : 'ZYRA';
    $('vignette').style.opacity = P.inMech ? (P.hull < P.maxHull * 0.3 ? 0.35 + Math.sin(hudT * 8) * 0.15 : 0) : Math.max(0, (1 - P.hp / P.maxHp) * 0.9 - 0.1) + P.hurtT;
    P.hurtT = Math.max(0, P.hurtT - dt);
    // weapon
    var wn, ammo = '', res = '';
    if (P.inMech) {
      var part = P.mechSlot === 0 ? TW.save.mech.right : TW.save.mech.left; wn = TW.MECH_WEAPONS[part].name; ammo = TW.MECH_WEAPONS[part].melee ? '' : '∞';
    } else {
      var cur = P.current();
      if (P.grenMode) { wn = TW.GRENADES[cur]; ammo = P.grenades[cur]; res = 'R2 throw'; }
      else if (cur === 'spork') { wn = TW.WEAPONS.spork.name; res = 'R2 stab · L2+R2 throw'; }
      else { var g = P.gun(); wn = TW.WEAPONS[g.id].name; ammo = P.reloadT > 0 ? '--' : g.mag; res = g.reserve; }
    }
    $('wName').textContent = wn; $('mag').textContent = ammo; $('reserve').textContent = res;
    var gn = P.gun(); $('mag').classList.toggle('low', !!(gn && !P.inMech && !P.grenMode && gn.mag <= TW.WEAPONS[gn.id].mag * 0.25));
    $('gImp').textContent = P.grenades.imploder; $('gBee').textContent = P.grenades.beehive;
    $('gImpW').classList.toggle('sel', P.grenMode && P.grenType === 'imploder'); $('gBeeW').classList.toggle('sel', P.grenMode && P.grenType === 'beehive');
    // items held
    var held = '';
    if (!P.inMech) {
      [0, 1].forEach(function (i) { var g = P.guns[i]; held += '<span class="it' + (!P.grenMode && P.slot === i ? ' sel' : '') + '">' + (g ? TW.WEAPONS[g.id].name : '— empty —') + '</span>'; });
      if (P.hasSpork) held += '<span class="it' + (!P.grenMode && P.slot === 2 ? ' sel' : '') + '">SPORK</span>';
    } else {
      held = '<span class="it' + (P.mechSlot === 0 ? ' sel' : '') + '">R ARM · ' + TW.MECH_WEAPONS[TW.save.mech.right].name + '</span><span class="it' + (P.mechSlot === 1 ? ' sel' : '') + '">L ARM · ' + TW.MECH_WEAPONS[TW.save.mech.left].name + '</span>';
    }
    if ($('held')._h !== held) { $('held').innerHTML = held; $('held')._h = held; }
    // crosshair
    var def = TW.WEAPONS[P.current()];
    var spread = P.inMech ? 14 : def && def.spread ? (def.spread[0] + (def.spread[1] - def.spread[0]) * P.ads) * 8 + Math.hypot(P.vel.x, P.vel.z) * 1.4 * (1 - P.ads) + (P.onGround ? 0 : 12) : 8;
    $('cross').style.setProperty('--s', (6 + spread) + 'px');
    $('cross').style.opacity = P.ads > 0.6 && !P.inMech ? 0.25 : (P.sprint ? 0 : 1);
    $('cross').classList.toggle('mech', P.inMech);
    var scope = !P.inMech && def && def.scope && P.ads > 0.85; $('scope').style.display = scope ? 'block' : 'none';
    $('chargeBar').style.display = P.charge > 0 && def && def.charge ? 'block' : 'none';
    if (def && def.charge) $('chargeFill').style.width = Math.min(100, P.charge / def.charge * 100) + '%';
    // interact prompt
    var it = P.interact, pr = '';
    if (it) {
      if (it.type === 'weapon') { var full = P.guns[0] && P.guns[1] && !P.guns.some(function (g) { return g && g.id === it.p.data; }); pr = BTN_GLYPH.square + key('E') + (full ? ' Swap for ' : ' Pick up ') + '<b>' + TW.WEAPONS[it.p.data].name + '</b>'; }
      if (it.type === 'part') pr = BTN_GLYPH.square + key('E') + ' Salvage <b>' + it.p.data.toUpperCase() + '</b>';
      if (it.type === 'mech') pr = BTN_GLYPH.square + key('E') + ' Hop into your <b>Titan</b>';
      if (it.type === 'build') pr = BTN_GLYPH.square + key('E') + ' <b>Build your Titan</b>';
    } else if (P.inMech) pr = '<span class="dim">' + BTN_GLYPH.square + key('E') + ' Climb out</span>';
    else { var gg = P.gun(); if (gg && gg.mag === 0 && gg.reserve === 0 && !P.grenMode) pr = '<span class="warn">OUT OF AMMO · ' + BTN_GLYPH.triangle + key('Q') + ' switch weapon</span>'; else if (gg && !P.grenMode && gg.mag <= TW.WEAPONS[gg.id].mag * 0.25 && gg.reserve > 0 && P.reloadT <= 0) pr = '<span class="warn">' + BTN_GLYPH.square + key('R') + ' Reload</span>'; }
    if ($('prompt')._h !== pr) { $('prompt').innerHTML = pr; $('prompt')._h = pr; }
    $('fps').style.display = TW.save.settings.fps ? 'block' : 'none';
    drawMinimap(); drawCompass(); drawMarkers();
  }

  function drawMinimap() {
    var c = $('minimap'), g = c.getContext('2d'), S = c.width, R = S / 2, range = P.inMech ? 120 : 85, k = R / range;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S);
    g.save(); g.beginPath(); g.arc(R, R, R - 2, 0, 7); g.clip();
    g.fillStyle = 'rgba(20,18,16,0.72)'; g.fillRect(0, 0, S, S);
    g.translate(R, R); g.rotate(P.yaw); // map turns with you (up = the way you're facing)
    function pt(x, z) { return [(x - P.pos.x) * k, (z - P.pos.z) * k]; }
    // grid
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1;
    for (var gx = Math.floor((P.pos.x - range) / 25) * 25; gx < P.pos.x + range; gx += 25) { var a = pt(gx, 0); g.beginPath(); g.moveTo(a[0], -R * 2); g.lineTo(a[0], R * 2); g.stroke(); }
    for (var gz = Math.floor((P.pos.z - range) / 25) * 25; gz < P.pos.z + range; gz += 25) { var b = pt(0, gz); g.beginPath(); g.moveTo(-R * 2, b[1]); g.lineTo(R * 2, b[1]); g.stroke(); }
    // scrap and walls
    g.fillStyle = 'rgba(170,140,110,0.35)';
    for (var i = 0; i < W.colliders.length; i++) {
      var cl = W.colliders[i];
      if (cl.t === 'c') { if (Math.abs(cl.x - P.pos.x) > range * 1.5 || Math.abs(cl.z - P.pos.z) > range * 1.5) continue; var p = pt(cl.x, cl.z); g.beginPath(); g.arc(p[0], p[1], Math.max(1.5, cl.r * k), 0, 7); g.fill(); }
      else { var cx = (cl.min.x + cl.max.x) / 2, cz = (cl.min.z + cl.max.z) / 2; if (Math.abs(cx - P.pos.x) > range * 1.5 || Math.abs(cz - P.pos.z) > range * 1.5) continue; var q = pt(cl.min.x, cl.min.z); g.fillRect(q[0], q[1], (cl.max.x - cl.min.x) * k, (cl.max.z - cl.min.z) * k); }
    }
    // boundary
    g.strokeStyle = 'rgba(255,90,60,0.5)'; g.lineWidth = 2; var o = pt(0, 0); g.beginPath(); g.arc(o[0], o[1], W.bound * k, 0, 7); g.stroke();
    g.restore();
    // icons (drawn upright, clamped to the edge)
    function icon(x, z, draw, clamp) {
      var dx = (x - P.pos.x) * k, dz = (z - P.pos.z) * k, cs = Math.cos(P.yaw), sn = Math.sin(P.yaw);
      var rx = dx * cs - dz * sn, ry = dx * sn + dz * cs, L = Math.hypot(rx, ry);
      if (L > R - 10) { if (!clamp) return; rx *= (R - 10) / L; ry *= (R - 10) / L; }
      g.save(); g.translate(R + rx, R + ry); draw(g); g.restore();
    }
    var u = S / 200;
    TW.enemies.forEach(function (e) {
      if (!e.alive) return; var d = e.pos.distanceTo(P.pos);
      if (e.state === 'combat' || d < 40 || e.big) icon(e.pos.x, e.pos.z, function (g) { g.fillStyle = e.big ? '#ff6a30' : '#ff3a30'; g.beginPath(); g.arc(0, 0, (e.big ? 5 : 3) * u, 0, 7); g.fill(); }, e.big);
    });
    TW.pickups.forEach(function (p) {
      if (p.kind === 'part') icon(p.pos.x, p.pos.z, function (g) { g.fillStyle = '#40e8ff'; g.rotate(Math.PI / 4); g.fillRect(-4.5 * u, -4.5 * u, 9 * u, 9 * u); g.strokeStyle = '#003a44'; g.strokeRect(-4.5 * u, -4.5 * u, 9 * u, 9 * u); }, true);
      else if (p.kind === 'weapon') icon(p.pos.x, p.pos.z, function (g) { g.fillStyle = '#ffd060'; g.fillRect(-3 * u, -1.5 * u, 6 * u, 3 * u); }, false);
    });
    if (W.gantry) icon(W.gantry.x, W.gantry.z, function (g) { g.fillStyle = G.phase === 'build' ? '#ffd060' : '#9ab0c0'; g.font = 'bold ' + (11 * u) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⌂', 0, 0); }, G.phase === 'build');
    if (TW.myMech && TW.myMech.built && !TW.myMech.dead && !P.inMech) icon(TW.myMech.model.position.x, TW.myMech.model.position.z, function (g) { g.fillStyle = '#b080ff'; g.fillRect(-4 * u, -4 * u, 8 * u, 8 * u); }, true);
    if (G.extractOn) icon(level.extract[0], level.extract[1], function (g) { g.strokeStyle = '#50ff80'; g.lineWidth = 2 * u; g.beginPath(); g.arc(0, 0, 6 * u, 0, 7); g.stroke(); g.fillStyle = '#50ff80'; g.fillRect(-2 * u, -2 * u, 4 * u, 4 * u); }, true);
    // player arrow
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(R, R - 8 * u); g.lineTo(R + 5 * u, R + 6 * u); g.lineTo(R, R + 3 * u); g.lineTo(R - 5 * u, R + 6 * u); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; g.beginPath(); g.arc(R, R, R - 2, 0, 7); g.stroke();
  }
  function drawCompass() {
    var deg = ((-P.yaw * 180 / Math.PI) % 360 + 360) % 360; // 0 = facing -z = "north"
    var el = $('compassStrip'); el.style.transform = 'translateX(' + (-deg * 3) + 'px)';
  }
  var _p = new V3();
  function drawMarkers() {
    var list = [];
    if (G.phase === 'scavenge') TW.pickups.forEach(function (p) { if (p.kind === 'part') list.push({ pos: p.pos, h: 3, cls: 'mk part', label: '' }); });
    if (G.phase === 'build' && W.gantry) list.push({ pos: W.gantry, h: 10, cls: 'mk build', label: 'BUILD' });
    if ((G.phase === 'raid' || G.phase === 'hold') && TW.myMech && TW.myMech.built && !TW.myMech.dead && !P.inMech) list.push({ pos: TW.myMech.model.position, h: 7, cls: 'mk mech', label: 'TITAN' });
    if (G.extractOn) list.push({ pos: new V3(level.extract[0], W.height(level.extract[0], level.extract[1]), level.extract[1]), h: 4, cls: 'mk ex', label: 'EXTRACT' });
    var box = $('markers'), w = window.innerWidth, h = window.innerHeight;
    while (box.children.length < list.length) { var d = document.createElement('div'); d.innerHTML = '<i></i><span></span>'; box.appendChild(d); }
    for (var i = 0; i < box.children.length; i++) {
      var el = box.children[i], m = list[i]; if (!m) { el.style.display = 'none'; continue; }
      _p.set(m.pos.x, m.pos.y + m.h, m.pos.z).project(cam);
      var behind = _p.z > 1; var x = (_p.x * 0.5 + 0.5) * w, y = (-_p.y * 0.5 + 0.5) * h;
      if (behind) { x = w - x; y = h - 40; }
      x = Math.max(40, Math.min(w - 40, x)); y = Math.max(60, Math.min(h - 60, y));
      el.style.display = 'block'; el.className = m.cls; el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      var dist = Math.round(Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z));
      el.lastChild.textContent = (m.label ? m.label + ' ' : '') + dist + 'm';
    }
  }

  // ---------------------------------------------------------------- screens & menus
  var screens = ['loading', 'boot', 'title', 'garage', 'howto', 'settings', 'about', 'pause', 'dead', 'win', 'bigmap'];
  var prevState = 'title';
  function setState(s) {
    if (G.state !== 'garage' && G.state !== 'howto' && G.state !== 'settings' && G.state !== 'about') prevState = G.state;
    G.state = s;
    screens.forEach(function (n) { var el = $(n); if (el) el.style.display = n === s ? 'flex' : 'none'; });
    $('hud').style.display = s === 'play' || s === 'bigmap' ? 'block' : 'none';
    $('touch').classList.toggle('show', s === 'play' && I.touch);
    var menu = $(s) && $(s).querySelector('.menu'); if (menu) selectItem(menu, 0);
  }
  function selectItem(menu, i) {
    var items = menu.querySelectorAll('.mi:not([disabled])'); if (!items.length) return;
    i = (i + items.length) % items.length; items.forEach(function (it, k) { it.classList.toggle('sel', k === i); }); menu._i = i;
  }
  function menuNav() {
    var el = $(G.state); if (!el) return; var menu = el.querySelector('.menu'); if (!menu) return;
    var items = menu.querySelectorAll('.mi:not([disabled])');
    if (I.menu('up')) { selectItem(menu, (menu._i || 0) - 1); A.play('uiMove'); }
    if (I.menu('down')) { selectItem(menu, (menu._i || 0) + 1); A.play('uiMove'); }
    var cur = items[menu._i || 0];
    if (cur && cur.dataset.opt && (I.menu('left') || I.menu('right'))) { changeOpt(cur, I.menu('left') ? -1 : 1); A.play('uiMove'); }
    if ((I.pressed('cross') || I.pressed('start')) && cur) { cur.click(); }
    if (I.pressed('circle') && el.dataset.back) { A.play('uiBack'); el.querySelector('[data-act="back"]') ? el.querySelector('[data-act="back"]').click() : null; }
  }
  document.addEventListener('mouseover', function (e) { var mi = e.target.closest && e.target.closest('.mi'); if (!mi) return; var menu = mi.closest('.menu'); var items = Array.prototype.slice.call(menu.querySelectorAll('.mi:not([disabled])')); var i = items.indexOf(mi); if (i >= 0 && i !== menu._i) selectItem(menu, i); });

  // menu actions
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act]'); if (!b) return;
    A.init();
    var act = b.dataset.act;
    if (b.dataset.opt) { changeOpt(b, 1); A.play('uiMove'); return; }
    A.play(act === 'back' ? 'uiBack' : 'uiOk');
    if (act === 'start') { setState('play'); startLevel(); lockPointer(); }
    else if (act === 'garage') openGarage('menu');
    else if (act === 'howto' || act === 'settings' || act === 'about') { G.returnTo = G.state; buildSettings(); setState(act); }
    else if (act === 'back') { setState(G.returnTo || 'title'); if (G.state === 'title') refreshTitle(); }
    else if (act === 'resume') { setState('play'); lockPointer(); }
    else if (act === 'restart') { G.restarting = true; setState('play'); startLevel(); lockPointer(); }
    else if (act === 'quit') { toTitle(); }
    else if (act === 'nextrun') { setState('play'); startLevel(); lockPointer(); }
    else if (act === 'assemble') { closeGarage(true); }
    else if (act === 'garageDone') { closeGarage(false); }
  });
  function lockPointer() { if (!I.touch && canvas.requestPointerLock) { try { var p = canvas.requestPointerLock(); if (p && p.catch) p.catch(function () { }); } catch (e) { } } }
  canvas.addEventListener('click', function () { if (G.state === 'play' && !I.locked) lockPointer(); });
  var hadLock = false;
  document.addEventListener('pointerlockchange', function () { if (document.pointerLockElement) hadLock = true; else if (hadLock && G.state === 'play') { hadLock = false; setState('pause'); } });

  function toTitle() {
    TW.clearActors(); A.jet(false);
    placeMyMech(true); makeShowZyra(); showZyra.visible = true;
    if (G.dropship) { scene.remove(G.dropship); G.dropship = null; }
    G.extractOn = false; if (G.extractRing) G.extractRing.visible = false;
    setState('title'); refreshTitle(); A.music('title');
  }
  function refreshTitle() {
    $('startBtn').textContent = TW.save.run > 1 ? 'HEAD OUT · RUN ' + TW.save.run : 'START GAME';
    $('titleBest').textContent = TW.save.best ? 'BEST SCORE ' + TW.save.best.toLocaleString() + ' · RUNS CLEARED ' + TW.save.runsCleared : '';
  }

  // ---------------------------------------------------------------- settings
  var OPTS = {
    res: { label: 'Resolution', vals: [1080, 1440, 2160], names: ['1080p (Full HD)', '1440p', '2160p (4K)'] },
    shadows: { label: 'Shadows', vals: [true, false], names: ['On', 'Off'] },
    sens: { label: 'Look sensitivity', vals: [0.4, 0.6, 0.8, 1, 1.25, 1.5, 2, 2.5], names: null },
    invert: { label: 'Invert look (Y)', vals: [false, true], names: ['Off', 'On'] },
    music: { label: 'Music volume', vals: [0, 0.2, 0.4, 0.55, 0.7, 0.85, 1], names: null },
    sfx: { label: 'Sound effects volume', vals: [0, 0.3, 0.6, 0.9, 1], names: null },
    post: { label: 'PS4 effects (bloom, film grade)', vals: [true, false], names: ['On', 'Off'] },
    fps: { label: 'Show frame rate', vals: [false, true], names: ['Off', 'On'] }
  };
  function optText(k) { var o = OPTS[k], v = TW.save.settings[k], i = o.vals.indexOf(v); if (i < 0) i = 0; return o.names ? o.names[i] : (k === 'sens' ? v.toFixed(2) + '×' : Math.round(v * 100) + '%'); }
  function buildSettings() {
    var html = '';
    for (var k in OPTS) html += '<button class="mi opt" data-act="opt" data-opt="' + k + '"><span>' + OPTS[k].label + '</span><b>◀ ' + optText(k) + ' ▶</b></button>';
    html += '<button class="mi" data-act="back">BACK</button>';
    $('setMenu').innerHTML = html;
  }
  function changeOpt(btn, dir) {
    var k = btn.dataset.opt;
    if (OPTS[k]) {
      var o = OPTS[k], i = o.vals.indexOf(TW.save.settings[k]); i = (i + dir + o.vals.length) % o.vals.length; TW.save.settings[k] = o.vals[i];
      btn.querySelector('b').textContent = '◀ ' + optText(k) + ' ▶';
      applySettings(); save();
    } else garageChange(btn, dir);
  }
  function applySettings() {
    var s = TW.save.settings;
    renderer.shadowMap.enabled = s.shadows; if (W.sun) W.sun.castShadow = s.shadows;
    scene.traverse(function (o) { if (o.material && o.material.needsUpdate !== undefined && o.isMesh) o.material.needsUpdate = true; });
    A.setVol('music', s.music); A.setVol('sfx', s.sfx); TW.post.enabled = s.post !== false;
    resize();
  }

  // ---------------------------------------------------------------- garage (customize Zyra's armor and the mech)
  var GOPTS = [
    { key: 'armor', label: 'Zyra armor', vals: ['violet', 'crimson', 'amber', 'cyan', 'bone', 'olive'] },
    { key: 'visor', label: 'Zyra visor glow', vals: ['cyan', 'amber', 'violet', 'green', 'red'] },
    { key: 'mech.primary', label: 'Titan paint', vals: ['bone', 'sand', 'graphite', 'olive', 'crimson'] },
    { key: 'mech.accent', label: 'Titan stripes', vals: ['violet', 'crimson', 'amber', 'cyan', 'graphite'] },
    { key: 'mech.eye', label: 'Titan eye', vals: ['cyan', 'amber', 'violet', 'red', 'green'] },
    { key: 'mech.right', label: 'Right arm', vals: ['mechRifle', 'sword*', 'minigun*'], names: { mechRifle: 'Carbine Mech Rifle', 'sword*': 'Sword Arm (deeper wasteland)', 'minigun*': 'Brutus\'s Minigun (beat Brutus)' } },
    { key: 'mech.left', label: 'Left arm', vals: ['fist', 'plasmaCannon', 'mace', 'rope*', 'ivy*', 'buddy*'], names: { fist: 'Titan Fist', plasmaCannon: 'Plasma Cannon Arm', mace: 'Arm Mace', 'rope*': 'Rope Cannon (deeper wasteland)', 'ivy*': 'Ivy\'s Sword (beat Ivy)', 'buddy*': 'Buddy\'s Laser Hands (beat Buddy)' } },
    { key: 'mech.legs', label: 'Legs', vals: ['standard', 'wheels'], names: { standard: 'Standard Legs', wheels: 'Wheelie Legs' } },
    { key: 'mech.name', label: 'Chest stencil', vals: ['ZYRA', 'TITAN', 'RUST', 'NOVA', 'GRIT'] }
  ];
  function locked(v) {
    if (v.slice(-1) === '*') return true;
    var u = TW.save.unlocks;
    if (v === 'plasmaCannon') return !u.plasmaCannon; if (v === 'mace') return !u.mace; if (v === 'wheels') return !u.wheels;
    return false;
  }
  function lockHint(v) { return v === 'plasmaCannon' ? 'destroy a raider mech' : v === 'mace' ? 'take down 25 raiders' : v === 'wheels' ? 'finish a run' : 'coming in a later update'; }
  function gget(k) { var p = k.split('.'); return p.length > 1 ? TW.save[p[0]][p[1]] : TW.save[k]; }
  function gset(k, v) { var p = k.split('.'); if (p.length > 1) TW.save[p[0]][p[1]] = v; else TW.save[k] = v; }
  var garageView = {};   // what's shown (may be a locked preview)
  function gText(o) { var v = garageView[o.key]; var n = o.names ? o.names[v] : v.charAt(0).toUpperCase() + v.slice(1); return n + (locked(v) ? '  🔒 ' + lockHint(v) : ''); }
  function openGarage(mode) {
    G.garageMode = mode; G.returnTo = G.state === 'play' ? 'play' : G.state;
    GOPTS.forEach(function (o) { garageView[o.key] = gget(o.key); });
    var html = '';
    GOPTS.forEach(function (o, i) { html += '<button class="mi opt" data-act="g" data-opt="g' + i + '"><span>' + o.label + '</span><b>◀ ' + gText(o) + ' ▶</b></button>'; });
    html += mode === 'build' ? '<button class="mi big" data-act="assemble">ASSEMBLE TITAN</button>' : '<button class="mi" data-act="garageDone">DONE</button>';
    $('garMenu').innerHTML = html;
    $('garTitle').textContent = mode === 'build' ? 'BUILD YOUR TITAN' : 'GARAGE';
    $('garSub').textContent = mode === 'build' ? 'All 5 parts salvaged. Make her yours, then assemble.' : 'Customize Zyra and her Titan. Salvage unlocks new parts.';
    $('garage').dataset.back = mode === 'build' ? '' : '1';
    if (document.exitPointerLock) document.exitPointerLock();
    if (!showZyra || !showZyra.parent) makeShowZyra();
    showZyra.visible = true; placeMyMech(true);
    G.garageSpin = 0;
    setState('garage');
    if (mode === 'build') A.music('title');
  }
  function garageChange(btn, dir) {
    var o = GOPTS[+btn.dataset.opt.slice(1)];
    var i = o.vals.indexOf(garageView[o.key]); i = (i + dir + o.vals.length) % o.vals.length;
    var v = o.vals[i]; garageView[o.key] = v;
    if (!locked(v)) gset(o.key, v);
    btn.querySelector('b').textContent = '◀ ' + gText(o) + ' ▶';
    btn.classList.toggle('locked', locked(v));
    if (o.key === 'armor' || o.key === 'visor') makeShowZyra(); else if (!locked(v)) placeMyMech(true);
    save();
  }
  function closeGarage(assemble) {
    if (G.garageMode === 'build') {
      if (showZyra) showZyra.visible = false;
      setState('play'); mechAssembled(); lockPointer(); A.music('combat');
    } else {
      if (G.returnTo === 'play' || prevState === 'play') { setState('play'); } else { setState('title'); refreshTitle(); }
    }
  }

  // ---------------------------------------------------------------- pause / title cameras
  var camT = 0;
  function titleCam(dt) {
    camT += dt;
    var g = W.gantry; var a = camT * 0.08 + 2.4, r = 17;
    cam.position.set(g.x + Math.cos(a) * r, W.height(g.x, g.z) + 4.2 + Math.sin(camT * 0.2) * 0.8, g.z + Math.sin(a) * r);
    cam.lookAt(g.x - 1.5, W.height(g.x, g.z) + 3.6, g.z);
    cam.fov = 55; cam.updateProjectionMatrix();
  }
  function garageCam(dt) {
    G.garageSpin += dt;
    var g = W.gantry; var a = 2.2 + Math.sin(G.garageSpin * 0.25) * 0.6, r = 13;
    cam.position.set(g.x + Math.cos(a) * r, W.height(g.x, g.z) + 3.8, g.z + Math.sin(a) * r);
    cam.lookAt(g.x - 3.5, W.height(g.x, g.z) + 3, g.z);
    cam.fov = 50; cam.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- main loop
  var last = performance.now(), fpsT = 0, fpsN = 0, timeAll = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000); last = now; timeAll += dt;
    fpsT += dt; fpsN++; if (fpsT > 0.5) { $('fps').textContent = Math.round(fpsN / fpsT) + ' FPS'; fpsT = 0; fpsN = 0; }
    I.update();
    var s = G.state;
    if (s === 'boot') { if (I.pressed('cross') || I.pressed('start')) bootGo(); }
    else if (s === 'play') {
      if (I.pressed('start')) { setState('pause'); if (document.exitPointerLock) document.exitPointerLock(); }
      else if (I.held('select')) { setState('bigmap'); }
      else {
        P.update(dt, cam);
        for (var i = TW.enemies.length - 1; i >= 0; i--) { var e = TW.enemies[i]; e.update(dt); if (e.remove) TW.enemies.splice(i, 1); }
        TW.updateProjectiles(dt); TW.updatePickups(dt);
        updateLevel(dt);
        // combat music when raiders are on to you
        var fighting = TW.enemies.some(function (e) { return e.alive && e.state === 'combat' && e.pos.distanceTo(P.pos) < 80; });
        if (G.state === 'play') A.music(fighting || G.phase === 'hold' ? 'combat' : 'explore');
        if (G.state === 'play') updateHud(dt);
      }
    }
    else if (s === 'bigmap') { if (!I.held('select')) setState('play'); drawBigMap(); }
    else if (s === 'title' || s === 'howto' || s === 'settings' || s === 'about') { if (G.returnTo !== 'play' && G.returnTo !== 'pause') titleCam(dt); menuNav(); }
    else if (s === 'garage') { garageCam(dt); menuNav(); }
    else if (s === 'pause' || s === 'dead' || s === 'win') { menuNav(); }
    TW.fx.update(s === 'play' ? dt : (s === 'title' || s === 'garage' ? dt : 0));
    // world animation
    if (W.sky) W.sky.material.uniforms.time.value = timeAll;
    W.banners.forEach(function (b) { TW.waveBanner(b, timeAll); });
    if (G.extractRing) { G.extractRing.rotation.y += dt * 0.5; G.extractRing.children[1].material.opacity = 0.18 + Math.sin(timeAll * 3) * 0.08; }
    // keep the sun's shadow box around the camera
    if (W.sun) { var c = s === 'play' ? P.pos : W.gantry; W.sun.target.position.set(c.x, c.y, c.z); W.sun.position.set(c.x, c.y, c.z).addScaledVector(W.levelDef.sunDir, 120); }
    if (showZyra && showZyra.visible) { var j = showZyra.userData.j; j.chest.rotation.x = Math.sin(timeAll * 1.5) * 0.02; }
    if (s === 'dead' || s === 'win') { cam.position.y += dt * 0.6; cam.rotation.x -= dt * 0.02; }
    var showVm = (s === 'play' || s === 'pause') && !P.dead;
    TW.post.render(function () {
      renderer.render(scene, cam);
      if (showVm) { renderer.clearDepth(); renderer.render(TW.vm.scene, TW.vm.cam); }
    }, dt, s === 'play' && !P.inMech ? Math.min(0.8, P.hurtT * 1.5 + Math.max(0, 0.35 - P.hp / P.maxHp) * 1.5) : 0);
  }

  function drawBigMap() {
    var c = $('bigmapCanvas'), g = c.getContext('2d'), S = c.width = c.height = Math.min(window.innerWidth, window.innerHeight) * 0.8, k = S / 2 / 250;
    g.fillStyle = '#17130f'; g.fillRect(0, 0, S, S);
    function pt(x, z) { return [S / 2 + x * k, S / 2 + z * k]; }
    g.fillStyle = 'rgba(170,140,110,0.4)';
    W.colliders.forEach(function (cl) { if (cl.t === 'c') { var p = pt(cl.x, cl.z); g.beginPath(); g.arc(p[0], p[1], Math.max(1, cl.r * k), 0, 7); g.fill(); } else { var q = pt(cl.min.x, cl.min.z); g.fillRect(q[0], q[1], (cl.max.x - cl.min.x) * k, (cl.max.z - cl.min.z) * k); } });
    g.strokeStyle = '#ff5a3c'; g.lineWidth = 2; g.beginPath(); g.arc(S / 2, S / 2, W.bound * k, 0, 7); g.stroke();
    TW.pickups.forEach(function (p) { if (p.kind !== 'part') return; var q = pt(p.pos.x, p.pos.z); g.fillStyle = '#40e8ff'; g.fillRect(q[0] - 6, q[1] - 6, 12, 12); g.fillStyle = '#cfefff'; g.font = '14px Arial'; g.fillText(p.data, q[0] + 10, q[1] + 5); });
    var cp = pt(W.gantry.x, W.gantry.z); g.fillStyle = '#ffd060'; g.font = 'bold 16px Arial'; g.fillText('⌂ CAMP', cp[0] - 20, cp[1] + 24);
    if (G.extractOn) { var e = pt(level.extract[0], level.extract[1]); g.strokeStyle = '#50ff80'; g.beginPath(); g.arc(e[0], e[1], 12, 0, 7); g.stroke(); g.fillStyle = '#50ff80'; g.fillText('EXTRACT', e[0] + 16, e[1] + 5); }
    TW.enemies.forEach(function (en) { if (!en.alive || (en.state !== 'combat' && !en.big)) return; var q = pt(en.pos.x, en.pos.z); g.fillStyle = en.big ? '#ff8a30' : '#ff3a30'; g.beginPath(); g.arc(q[0], q[1], en.big ? 7 : 4, 0, 7); g.fill(); });
    var pp = pt(P.pos.x, P.pos.z); g.save(); g.translate(pp[0], pp[1]); g.rotate(-P.yaw); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
  }

  // ---------------------------------------------------------------- boot
  function bootGo() {
    A.init(); A.play('boot'); A.setVol('music', TW.save.settings.music); A.setVol('sfx', TW.save.settings.sfx);
    $('boot').classList.add('go');
    setTimeout(function () { setState('title'); refreshTitle(); A.music('title'); }, 2600);
    G.state = 'booting';
  }
  $('boot').addEventListener('click', function () { if (G.state === 'boot') bootGo(); });

  // ---------------------------------------------------------------- start up
  function init() {
    resize();
    TW.post.init(renderer);
    TW.fx.init(scene);
    W.renderer = renderer;
    W.build(TW.LEVELS[0], scene);
    TW.vm.scene.environment = scene.environment;
    level = TW.LEVELS[0];
    // extract pad ring (shown once the extract is live)
    var ex = level.extract, ring = new THREE.Group();
    var pad = new THREE.Mesh(new THREE.RingGeometry(11, 12, 48), new THREE.MeshBasicMaterial({ color: 0x50ff80, side: THREE.DoubleSide, transparent: true, opacity: 0.8, toneMapped: false })); pad.rotation.x = -Math.PI / 2; ring.add(pad);
    var wall = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 8, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x50ff80, side: THREE.DoubleSide, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); wall.position.y = 4; ring.add(wall);
    ring.position.set(ex[0], W.height(ex[0], ex[1]) + 0.1, ex[1]); ring.visible = false; scene.add(ring); G.extractRing = ring;
    placeMyMech(true); makeShowZyra();
    P.buildViewModels();
    applySettings();
    I.setupTouch($('touch'));
    // warm up shaders
    titleCam(0); renderer.compile(scene, cam); renderer.render(scene, cam);
    setState('boot');
    requestAnimationFrame(loop);
  }
  window.addEventListener('load', function () {
    $('loadText').textContent = 'LOADING BLENDER MODELS...';
    setTimeout(function () {
      TW.loadModels().then(function () { $('loadText').textContent = 'BUILDING THE WASTELAND...'; setTimeout(init, 30); })
        .catch(function (e) { $('loadText').textContent = 'Could not load models: ' + e; console.error(e); });
    }, 30);
  });
  TW.debug = { startLevel: startLevel, setState: setState, G: G, mechAssembled: mechAssembled, levelComplete: levelComplete, openGarage: openGarage };
})();
