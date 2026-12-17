// TITAN WASTE LAND - Zyra: on-foot movement, weapons, grenades, and piloting her mech.
var TW = window.TW || (window.TW = {});

(function () {
  var V3 = THREE.Vector3, W = TW.world, I = TW.input;

  // ---------------------------------------------------------------- weapon table (from Evan's item list)
  TW.WEAPONS = {
    carbine: { name: 'CARBINE', auto: true, rate: 0.095, dmg: 24, mag: 30, reserve: 180, spread: [2.2, 0.35], reload: 1.7, kick: 0.014, sound: 'carbine', ads: [0, -0.112, -0.34], fov: 52 },
    pistol: { name: 'PLASMA PISTOL', auto: false, rate: 0.15, dmg: 34, mag: 16, reserve: 96, proj: 'plasma', speed: 120, spread: [1.3, 0.3], reload: 1.3, kick: 0.012, sound: 'pistol', ads: [0, -0.085, -0.32], fov: 58 },
    hammer: { name: 'THE HAMMER', auto: false, rate: 0.42, dmg: 85, mag: 6, reserve: 42, spread: [1.0, 0.12], reload: 2.1, kick: 0.06, sound: 'hammer', ads: [0, -0.115, -0.34], fov: 56 },
    railgun: { name: 'LONG RANGE RAILGUN', charge: 0.7, rate: 0.9, dmg: 280, mag: 4, reserve: 20, pierce: true, spread: [3.0, 0], reload: 2.4, kick: 0.07, sound: 'rail', ads: [0, -0.165, -0.2], fov: 18, scope: true },
    bow: { name: 'BOLT BOW', auto: false, rate: 0.65, dmg: 100, mag: 1, reserve: 24, proj: 'bolt', speed: 80, grav: 7, spread: [0.9, 0.1], reload: 0.55, kick: 0.02, sound: 'bow', ads: [0, -0.1, -0.34], fov: 50 },
    spork: { name: 'DEADLY WEAPON (SPORK)', melee: true, dmg: 75, rate: 0.5 }
  };
  TW.GRENADES = { imploder: 'IMPLODER', beehive: 'BEE HIVE' };
  TW.MECH_WEAPONS = {
    mechRifle: { name: 'CARBINE MECH RIFLE', auto: true, rate: 0.13, dmg: 55, splash: 1.6, sound: 'mechGun' },
    plasmaCannon: { name: 'PLASMA CANNON ARM', auto: false, rate: 1.0, dmg: 240, splash: 5, proj: 'bigPlasma', speed: 90, sound: 'plasmaCannon' },
    fist: { name: 'TITAN FIST', melee: true, rate: 0.8, dmg: 320 },
    mace: { name: 'ARM MACE', melee: true, rate: 1.0, dmg: 420 }
  };

  var P = TW.player = {
    pos: new V3(), vel: new V3(), eye: new V3(), yaw: 0, pitch: 0,
    hp: 100, maxHp: 100, fuel: 100, onGround: true, crouch: false, sliding: 0, sprint: false, dead: false,
    inMech: false, hull: 0, maxHull: 900, mechFuel: 100,
    guns: [], slot: 0, hasSpork: true, grenMode: false, grenType: 'imploder', grenades: { imploder: 2, beehive: 1 },
    fireCd: 0, reloadT: 0, switchT: 0, charge: 0, ads: 0, recoil: 0, meleeT: 0, throwT: 0,
    bob: 0, shakeAmt: 0, landDip: 0, hurtT: 0, lastHurt: 99, tilt: 0, interact: null,
    mechSlot: 0
  };

  // ---------------------------------------------------------------- view model (gun in hands / mech cockpit)
  var vm = TW.vm = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(55, 16 / 9, 0.02, 50), root: new THREE.Group(), items: {} };
  vm.scene.add(vm.root);
  vm.scene.add(new THREE.HemisphereLight(0xd8c8c0, 0x3a2a20, 1.1));
  var vmSun = new THREE.DirectionalLight(0xffc090, 1.6); vmSun.position.set(-1, 1.5, 1); vm.scene.add(vmSun);
  vm.flash = new THREE.PointLight(0xffaa55, 0, 3, 2); vm.flash.position.set(0.2, -0.1, -0.8); vm.scene.add(vm.flash);
  var flashSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, color: 0xffc070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); flashSprite.visible = false; vm.scene.add(flashSprite);

  function makeArms(accent, gunId) {
    var g = new THREE.Group();
    var gun = TW.makeGun(gunId === 'imploder' || gunId === 'beehive' ? gunId : gunId, accent);
    if (gunId === 'imploder' || gunId === 'beehive') gun.scale.setScalar(1.2);
    g.add(gun); g.userData.gun = gun;
    // right hand on the grip, forearm running back to the camera (Blender model)
    var rh = TW.makeFPArm('R', accent); rh.position.set(0.0, -0.1, 0.05); g.add(rh);
    if (gunId !== 'imploder' && gunId !== 'beehive' && gunId !== 'spork' && gunId !== 'pistol' && gunId !== 'hammer') {
      var lh = TW.makeFPArm('L', accent); lh.position.set(-0.03, -0.06, -0.3); lh.rotation.y = 0.15; g.add(lh);
    }
    g.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
    return g;
  }
  P.buildViewModels = function () {
    vm.root.clear();
    var acc = TW.save.armor;
    vm.items = {};
    ['carbine', 'pistol', 'hammer', 'railgun', 'bow', 'spork', 'imploder', 'beehive'].forEach(function (id) { var a = makeArms(acc, id); a.visible = false; vm.root.add(a); vm.items[id] = a; });
    // mech cockpit + arms
    var m = TW.save.mech;
    var ck = TW.makeCockpit({ primary: m.primary, accent: m.accent }); ck.visible = false; vm.root.add(ck); vm.items.cockpit = ck;
    var armR = new THREE.Group(), armL = new THREE.Group();
    [[armR, m.right, 1], [armL, m.left, -1]].forEach(function (a) {
      var grp = a[0], part = a[1], s = a[2];
      // the Titan's own forearm from the Blender mech, pointing forward
      var mech = TW.makeMech({ primary: m.primary, accent: m.accent, right: part, left: part });
      var el = mech.userData.j[s > 0 ? 'elbowR' : 'elbowL'];
      el.parent.remove(el); el.position.set(0, 0, 0); el.rotation.set(Math.PI / 2 - 0.1, 0, 0);
      el.traverse(function (o) { if (o.isMesh) o.castShadow = false; });
      grp.add(el); grp.userData.gun = mech.userData.j[s > 0 ? 'gunR' : 'gunL'];
      grp.position.set(2.0 * s, -1.75, -0.9); grp.scale.setScalar(0.85); grp.visible = false; vm.root.add(grp);
    });
    vm.items.armR = armR; vm.items.armL = armL;
  };

  // ---------------------------------------------------------------- spawn / reset
  P.reset = function (x, z, yaw) {
    P.pos.set(x, W.height(x, z), z); P.vel.set(0, 0, 0); P.yaw = yaw || 0; P.pitch = 0;
    P.hp = P.maxHp; P.fuel = 100; P.dead = false; P.inMech = false; P.crouch = false; P.sliding = 0; P.sprint = false;
    P.guns = [{ id: 'carbine', mag: 30, reserve: 150 }, null]; P.slot = 0; P.hasSpork = true; P.grenMode = false;
    P.grenades = { imploder: 2, beehive: 1 }; P.grenType = 'imploder';
    P.fireCd = 0; P.reloadT = 0; P.switchT = 0.4; P.charge = 0; P.ads = 0; P.recoil = 0; P.meleeT = 0; P.throwT = 0; P.hurtT = 0; P.lastHurt = 99; P.shakeAmt = 0;
    P.hull = P.maxHull; P.mechFuel = 100; P.mechSlot = 0;
  };

  P.current = function () {
    if (P.inMech) return null;
    if (P.grenMode) return P.grenType;
    if (P.slot === 2) return 'spork';
    var g = P.guns[P.slot]; return g ? g.id : 'spork';
  };
  P.gun = function () { return P.slot < 2 && !P.grenMode ? P.guns[P.slot] : null; };

  P.shake = function (a) { P.shakeAmt = Math.min(1.5, P.shakeAmt + a); };
  P.hurt = function (dmg, from) {
    if (P.dead || TW.G.state !== 'play') return;
    if (P.inMech) {
      P.hull -= dmg * 0.8; TW.G.damageFrom(from); P.shake(0.15);
      if (P.hull <= 0) { P.hull = 0; TW.G.mechDestroyed(); }
      return;
    }
    P.hp -= dmg; P.hurtT = 0.4; P.lastHurt = 0; TW.audio.play('hurt'); TW.G.damageFrom(from); P.shake(0.12);
    if (P.hp <= 0) { P.hp = 0; P.dead = true; TW.G.gameOver(); }
  };

  // ---------------------------------------------------------------- per frame
  var fwd = new V3(), right = new V3(), wish = new V3(), dir = new V3(), tmp = new V3();
  P.update = function (dt, cam) {
    if (P.dead) return;
    var look = I.takeLook(), sens = TW.save.settings.sens, inv = TW.save.settings.invert ? -1 : 1;
    var adsSlow = P.ads > 0.5 ? (P.current() === 'railgun' ? 0.3 : 0.6) : 1;
    var lookMul = P.inMech ? 0.75 : 1;
    P.yaw -= (look.dx * 0.0022 * sens + I.ax.rx * 2.8 * sens * dt) * adsSlow * lookMul;
    P.pitch -= (look.dy * 0.0022 * sens + I.ax.ry * 2.2 * sens * dt) * adsSlow * inv * lookMul;
    P.pitch = Math.max(-1.45, Math.min(1.45, P.pitch));
    P.lastHurt += dt;
    if (P.inMech) updateMech(dt); else updateFoot(dt);
    updateInteract();
    // camera
    var eyeH = P.inMech ? 5.1 : (P.sliding > 0 ? 0.8 : P.crouch ? 1.05 : 1.62);
    P.eyeH = P.eyeH == null ? eyeH : P.eyeH + (eyeH - P.eyeH) * Math.min(1, dt * 12);
    P.eye.set(P.pos.x, P.pos.y + P.eyeH, P.pos.z);
    var bobA = P.onGround ? Math.min(1, Math.hypot(P.vel.x, P.vel.z) / 10) : 0;
    var bobY = Math.sin(P.bob * 2) * 0.045 * bobA * (P.inMech ? 3 : 1) * (1 - P.ads * 0.8);
    P.shakeAmt = Math.max(0, P.shakeAmt - dt * 2.5);
    var sh = P.shakeAmt * P.shakeAmt * 0.25;
    cam.position.set(P.eye.x + (Math.random() - 0.5) * sh, P.eye.y + bobY - P.landDip + (Math.random() - 0.5) * sh, P.eye.z + (Math.random() - 0.5) * sh);
    P.landDip = Math.max(0, P.landDip - dt * 1.5);
    P.tilt += ((P.sliding > 0 ? 0.08 : 0) - P.tilt) * Math.min(1, dt * 8);
    cam.rotation.set(P.pitch + P.recoil, P.yaw, P.tilt, 'YXZ');
    P.recoil *= Math.max(0, 1 - dt * 10);
    var w = P.current(), def = w && TW.WEAPONS[w];
    var targetFov = P.inMech ? (I.held('l2') ? 40 : 75) : (def && def.fov && P.ads > 0 ? 75 + (def.fov - 75) * P.ads : 75) + (P.sprint && !P.ads ? 6 : 0);
    cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 14); cam.updateProjectionMatrix();
    updateViewModel(dt);
  };

  // ---------------------------------------------------------------- on foot
  function updateFoot(dt) {
    var mx = I.ax.lx, my = I.ax.ly, mag = Math.hypot(mx, my);
    fwd.set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); right.set(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    wish.set(0, 0, 0).addScaledVector(fwd, -my).addScaledVector(right, mx);
    // L3 = run (press to start running, it stays on until you stop)
    if (I.pressed('l3')) P.sprint = !P.sprint || I.held('l3');
    if (I.held('l3')) P.sprint = true;
    if (mag < 0.3 || my > 0.2 || P.ads > 0.3 || (I.held('r2') && P.current() !== 'spork')) P.sprint = false;
    if (P.sprint) P.crouch = false;
    // O = crouch (tap) / slide (hold O while running)
    if (I.pressed('circle')) {
      if (P.sprint && P.onGround && P.sliding <= 0) { P.sliding = 1.0; var sp = Math.hypot(P.vel.x, P.vel.z); var b = Math.max(sp, 10) + 4.5; tmp.copy(fwd); P.vel.x = tmp.x * b; P.vel.z = tmp.z * b; P.sprint = false; TW.audio.play('slide'); }
      else if (P.sliding <= 0) P.crouch = !P.crouch;
    }
    if (P.sliding > 0) { P.sliding -= dt; if (!I.held('circle') && P.sliding < 0.6) P.sliding = 0; if (P.sliding <= 0) { P.sliding = 0; P.crouch = I.held('circle'); } }
    var speed = P.sprint ? 11 : P.crouch ? 3.4 : 6.8;
    speed *= 1 - P.ads * 0.4;
    // fast and slippery: low friction, quick acceleration
    var accel = P.onGround ? (P.sliding > 0 ? 0.6 : 9) : 2.2;
    if (mag > 0.05) wish.normalize().multiplyScalar(speed * Math.min(1, mag));
    if (P.sliding > 0) { var drag = Math.max(0, 1 - dt * 1.1); P.vel.x *= drag; P.vel.z *= drag; P.vel.x += wish.x * dt * 1.5; P.vel.z += wish.z * dt * 1.5; }
    else { P.vel.x += (wish.x - P.vel.x) * Math.min(1, accel * dt); P.vel.z += (wish.z - P.vel.z) * Math.min(1, accel * dt); }
    // X = jump, hold X in the air = jump pack
    var jetting = false;
    if (I.pressed('cross') && P.onGround) { P.vel.y = 6.4; P.onGround = false; P.crouch = false; if (P.sliding > 0) { P.sliding = 0; P.vel.y = 6.8; } }
    else if (!P.onGround && I.held('cross') && P.fuel > 0 && (P.vel.y < 2.5 || P.jetOn)) {
      P.vel.y += 30 * dt; if (P.vel.y > 7) P.vel.y = 7; P.fuel -= 38 * dt; jetting = true;
      P.vel.x += wish.x * dt * 1.2; P.vel.z += wish.z * dt * 1.2;
      if (Math.random() < 0.7) TW.fx.spawn({ pos: P.pos.clone().add(new V3((Math.random() - 0.5) * 0.4, 0.6, 0)).addScaledVector(fwd, 0.4), vel: new V3((Math.random() - 0.5) * 2, -8, (Math.random() - 0.5) * 2), life: 0.25, size: 0.35, color: 0x40c8ff });
    }
    if (jetting !== P.jetOn) { TW.audio.jet(jetting); P.jetOn = jetting; }
    if (P.onGround) { P.fuel = Math.min(100, P.fuel + 30 * dt); }
    P.vel.y -= 18 * dt;
    moveBody(dt, 0.4, 1.7);
    // health regenerates when you avoid getting shot for a few seconds
    if (P.lastHurt > 4.5 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + 18 * dt);
    weapons(dt);
    if (P.onGround) {
      var spd = Math.hypot(P.vel.x, P.vel.z), ob = P.bob; P.bob += spd * dt * 0.55;
      if (Math.floor(ob / Math.PI) !== Math.floor(P.bob / Math.PI) && spd > 2 && P.sliding <= 0) TW.audio.play('step', P.sprint ? 1.3 : 0.8);
    }
  }

  function moveBody(dt, r, h) {
    var wasAir = !P.onGround, vy = P.vel.y;
    P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt; P.pos.y += P.vel.y * dt;
    var top = W.collide(P.pos, r, h, P.vel);
    var R = Math.hypot(P.pos.x, P.pos.z); if (R > W.bound) { P.pos.x *= W.bound / R; P.pos.z *= W.bound / R; }
    var g = Math.max(W.height(P.pos.x, P.pos.z), top);
    if (P.pos.y <= g + (P.onGround && P.vel.y <= 0 ? 0.35 : 0)) {
      P.pos.y = g; if (P.vel.y < 0) P.vel.y = 0;
      if (wasAir && vy < -6) { P.landDip = Math.min(0.25, -vy * 0.015); TW.audio.play(P.inMech ? 'mechStep' : 'land', 1); if (P.inMech) P.shake(0.6); }
      P.onGround = true;
    } else P.onGround = false;
  }

  // ---------------------------------------------------------------- weapons
  function weapons(dt) {
    P.fireCd -= dt; P.switchT = Math.max(0, P.switchT - dt); P.meleeT = Math.max(0, P.meleeT - dt); P.throwT = Math.max(0, P.throwT - dt);
    var cur = P.current(), def = TW.WEAPONS[cur], gun = P.gun();
    // reload in progress
    if (P.reloadT > 0) {
      P.reloadT -= dt;
      if (P.reloadT <= 0 && gun) { var need = def.mag - gun.mag, take = Math.min(need, gun.reserve); gun.mag += take; gun.reserve -= take; }
    }
    // Triangle: switch weapons
    if (I.pressed('triangle')) {
      P.grenMode = false;
      var order = [0, 1, 2], i = order.indexOf(P.slot);
      for (var k = 1; k <= 3; k++) { var n = order[(i + k) % 3]; if (n === 2 ? P.hasSpork : P.guns[n]) { P.slot = n; break; } }
      P.switchT = 0.35; P.reloadT = 0; P.charge = 0; TW.audio.play('uiMove');
    }
    // D-pad right: swap to grenade (press again to change grenade type / back to gun)
    if (I.pressed('right')) {
      var types = ['imploder', 'beehive'];
      if (!P.grenMode) { var t0 = types.filter(function (t) { return P.grenades[t] > 0; })[0]; if (t0) { P.grenMode = true; P.grenType = t0; } else TW.G.toast('No grenades'); }
      else { var other = P.grenType === 'imploder' ? 'beehive' : 'imploder'; if (P.grenades[other] > 0) P.grenType = other; else P.grenMode = false; }
      P.switchT = 0.3; P.reloadT = 0; TW.audio.play('uiMove');
    }
    cur = P.current(); def = TW.WEAPONS[cur]; gun = P.gun();
    // L2 aim down sights
    var adsT = I.held('l2') && P.sliding <= 0 && P.reloadT <= 0 && !P.grenMode && cur !== 'spork' ? 1 : 0;
    P.ads += (adsT - P.ads) * Math.min(1, dt * 14);
    if (P.switchT > 0) return;
    // R1: quick melee with anything
    if (I.pressed('r1') && P.meleeT <= 0) melee();
    // L1: quick-throw your grenade
    if (I.pressed('l1') && P.throwT <= 0 && P.grenades[P.grenType] > 0) throwGrenade(P.grenType);
    // R2 = fire / throw grenade / melee
    if (P.grenMode) {
      if (I.pressed('r2') && P.throwT <= 0) { throwGrenade(P.grenType); if (P.grenades[P.grenType] <= 0) { var o = P.grenType === 'imploder' ? 'beehive' : 'imploder'; if (P.grenades[o] > 0) P.grenType = o; else P.grenMode = false; } }
      return;
    }
    if (cur === 'spork') {
      if (I.held('l2') && I.pressed('r2')) { // aim + fire = throw the spork
        var d = aimDir(0.2); TW.fireProjectile({ kind: 'spork', pos: P.eye.clone().addScaledVector(d, 0.6), vel: d.multiplyScalar(40).add(new V3(0, 2, 0)), owner: 'player', dmg: 130, grav: 6, life: 3 });
        P.hasSpork = false; P.slot = P.guns[0] ? 0 : 1; P.switchT = 0.3; TW.audio.play('throwIt'); return;
      }
      if (I.pressed('r2') && P.meleeT <= 0) melee();
      return;
    }
    if (!gun) return;
    if (P.reloadT > 0) return;
    if (gun.mag <= 0) { if (I.pressed('r2')) { TW.audio.play('empty'); if (gun.reserve > 0) startReload(); } return; }
    if (def.charge) {
      if (I.held('r2')) { if (P.charge === 0) TW.audio.play('railCharge'); P.charge += dt; }
      else if (P.charge > 0) { if (P.charge >= def.charge && P.fireCd <= 0) fire(def, gun); P.charge = 0; }
      return;
    }
    var trig = def.auto ? I.held('r2') : I.pressed('r2');
    if (trig && P.fireCd <= 0) fire(def, gun);
  }
  P.startReload = startReload;
  function startReload() {
    var gun = P.gun(); if (!gun) return; var def = TW.WEAPONS[gun.id];
    if (gun.mag >= def.mag || gun.reserve <= 0 || P.reloadT > 0) return;
    P.reloadT = def.reload; P.charge = 0; TW.audio.play('reload');
  }
  function aimDir(spreadDeg) {
    var d = new V3(0, 0, -1).applyEuler(new THREE.Euler(P.pitch + P.recoil, P.yaw, 0, 'YXZ'));
    if (spreadDeg) { var s = spreadDeg * Math.PI / 180; d.x += (Math.random() - 0.5) * s * 2; d.y += (Math.random() - 0.5) * s * 2; d.z += (Math.random() - 0.5) * s * 2; d.normalize(); }
    return d;
  }
  P.aimDir = aimDir;
  function muzzleWorld() {
    // approximate muzzle position in the world (a bit in front, right and down of the eye)
    var d = aimDir(0), r = new V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    return P.eye.clone().addScaledVector(d, 0.8).addScaledVector(r, 0.18 * (1 - P.ads)).add(new V3(0, -0.15 * (1 - P.ads), 0));
  }
  function fire(def, gun) {
    P.fireCd = def.rate; gun.mag--;
    var moving = Math.hypot(P.vel.x, P.vel.z) / 11;
    var spread = def.spread[0] + (def.spread[1] - def.spread[0]) * P.ads + moving * 1.5 * (1 - P.ads) + (P.onGround ? 0 : 1.5) - (P.crouch ? 0.3 : 0);
    var d = aimDir(Math.max(0, spread)), mz = muzzleWorld();
    TW.audio.play(def.sound);
    P.recoil += def.kick * (1 - P.ads * 0.4); vm.kick = 1;
    vm.flash.intensity = 2.5; flashSprite.visible = true; flashSprite.userData.t = 0.05;
    TW.fx.flash(mz, def.proj === 'plasma' ? 0x60b0ff : 0xffaa55, 2);
    TW.G.noise(P.pos, 70);
    if (def.proj) {
      TW.fireProjectile({ kind: def.proj, pos: mz, vel: d.multiplyScalar(def.speed), owner: 'player', dmg: def.dmg, grav: def.grav || 0, life: 3 });
    } else {
      hitscan(P.eye.clone(), d, def.dmg, def.pierce, mz, def.pierce ? 0x60f0ff : 0xffd080);
    }
    if (gun.mag <= 0 && gun.reserve > 0 && gun.id !== 'bow') setTimeout(function () { if (P.gun() === gun) startReload(); }, 250);
    if (gun.id === 'bow' && gun.reserve > 0) { P.reloadT = def.reload; }
  }
  function hitscan(o, d, dmg, pierce, mz, color) {
    var maxD = 300, tw = W.rayHit(o, d, maxD), ignore = [], end = tw, hits = 0;
    for (var n = 0; n < (pierce ? 4 : 1); n++) {
      var r = TW.rayEnemies(o, d, tw, null);
      // skip already-hit enemies when piercing
      if (r.e && ignore.indexOf(r.e) >= 0) { r = rayExcluding(o, d, tw, ignore); }
      if (!r.e) break;
      var killed = r.e.damage(dmg, r.zone, d, 'gun'); hits++;
      TW.G.hitMarker(r.zone === 'head', killed);
      ignore.push(r.e); if (!pierce) { end = r.t; break; }
    }
    var hitPos = o.clone().addScaledVector(d, end);
    TW.fx.tracer(mz, hitPos, color, pierce ? 0.08 : 0.025);
    if (!hits || pierce) { if (end < maxD) TW.fx.impact(hitPos, null, hitPos.y < W.height(hitPos.x, hitPos.z) + 0.3 ? 'dirt' : 'spark'); }
    if (pierce) for (var s = 0; s < end; s += 1.2) TW.fx.spawn({ pos: o.clone().addScaledVector(d, s), life: 0.6, size: 0.25, grow: 0.3, color: 0x60e0ff });
  }
  function rayExcluding(o, d, maxD, ex) {
    var best = { t: maxD, e: null };
    TW.enemies.forEach(function (e) { if (!e.alive || ex.indexOf(e) >= 0) return; e.hitSpheres().forEach(function (h) { var t = TW.raySphere(o, d, h.c, h.r); if (t < best.t) { best.t = t; best.e = e; best.zone = h.z; } }); });
    return best;
  }
  function melee() {
    P.meleeT = 0.55; vm.melee = 1; TW.audio.play('swing');
    var d = aimDir(0), hit = null, best = 3.0;
    TW.enemies.forEach(function (e) { if (!e.alive) return; var hs = e.hitSpheres(); for (var k = 0; k < hs.length; k++) { tmp.subVectors(hs[k].c, P.eye); var dist = tmp.length() - hs[k].r; if (dist < best && tmp.normalize().dot(d) > 0.6) { best = dist; hit = { e: e, z: hs[k].z }; } } });
    if (hit) {
      var dmg = P.current() === 'spork' ? TW.WEAPONS.spork.dmg : 55;
      if (!hit.e.big) dmg *= 1.6; // one solid stab drops a raider
      var killed = hit.e.damage(dmg, hit.z === 'head' ? 'head' : 'body', d, 'melee');
      TW.G.hitMarker(false, killed); setTimeout(function () { TW.audio.play('stab'); }, 80);
      if (!hit.e.big) hit.e.pos.addScaledVector(new V3(d.x, 0, d.z).normalize(), 1.2);
    }
  }
  function throwGrenade(type) {
    if (P.grenades[type] <= 0) return;
    P.grenades[type]--; P.throwT = 0.7; vm.throwAnim = 1; TW.audio.play('throwIt');
    var d = aimDir(0); d.y += 0.18; d.normalize();
    TW.fireProjectile({ kind: type, pos: P.eye.clone().addScaledVector(d, 0.7), vel: d.multiplyScalar(22).add(new V3(P.vel.x * 0.5, 0, P.vel.z * 0.5)), owner: 'player', dmg: 0, grav: 14, life: 6 });
  }

  // ---------------------------------------------------------------- piloting the mech
  P.enterMech = function () {
    var m = TW.myMech; if (!m || !m.built || m.dead) return;
    P.inMech = true; P.pos.copy(m.model.position); P.yaw = m.model.rotation.y; P.vel.set(0, 0, 0); P.crouch = false; P.sliding = 0; P.grenMode = false;
    m.model.visible = false; P.mechSlot = 0; P.fireCd = 0.5; P.eyeH = 1.6; TW.audio.play('enter'); TW.audio.jet(false); P.jetOn = false;
    TW.G.toast('TITAN ONLINE'); P.shake(0.5);
  };
  P.exitMech = function (eject) {
    var m = TW.myMech; P.inMech = false;
    if (m && !m.dead) { m.model.position.copy(P.pos); m.model.rotation.y = P.yaw; m.model.visible = true; TW.poseMech(m.model, 0, 0, 0); }
    var r = new V3(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    P.pos.addScaledVector(r, -4); P.vel.set(0, eject ? 12 : 4, 0); P.onGround = false; P.eyeH = 4; P.switchT = 0.4;
    TW.audio.play('enter');
  };
  function updateMech(dt) {
    var m = TW.myMech, mx = I.ax.lx, my = I.ax.ly, mag = Math.hypot(mx, my);
    fwd.set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); right.set(Math.cos(P.yaw), 0, -Math.sin(P.yaw));
    wish.set(0, 0, 0).addScaledVector(fwd, -my).addScaledVector(right, mx);
    var wheels = TW.save.mech.legs === 'wheels';
    var speed = (I.held('l3') || P.sprint ? (wheels ? 17 : 12) : (wheels ? 10 : 7.5));
    if (I.pressed('l3')) P.sprint = !P.sprint; if (mag < 0.3) P.sprint = false;
    if (mag > 0.05) wish.normalize().multiplyScalar(speed * Math.min(1, mag));
    var acc = P.onGround ? (wheels ? 1.6 : 3) : 0.8;
    P.vel.x += (wish.x - P.vel.x) * Math.min(1, acc * dt); P.vel.z += (wish.z - P.vel.z) * Math.min(1, acc * dt);
    // X = jump jets, O = dash
    if (I.pressed('cross') && P.onGround && P.mechFuel > 30) { P.vel.y = 9; P.mechFuel -= 30; P.onGround = false; TW.audio.play('jet'); }
    if (I.pressed('circle') && P.mechFuel > 25) { var dd = mag > 0.1 ? wish.clone().normalize() : fwd.clone(); P.vel.x = dd.x * 26; P.vel.z = dd.z * 26; P.mechFuel -= 25; TW.audio.play('slide'); P.shake(0.3); }
    P.mechFuel = Math.min(100, P.mechFuel + 12 * dt);
    P.vel.y -= 22 * dt;
    moveBody(dt, 2.0, 6);
    // crush raiders that are underfoot
    TW.enemies.forEach(function (e) { if (e.alive && !e.big && e.pos.distanceTo(P.pos) < 2.4 && Math.hypot(P.vel.x, P.vel.z) > 4) e.damage(999, 'body', fwd, 'mech'); });
    var spd = Math.hypot(P.vel.x, P.vel.z), ob = P.bob; P.bob += spd * dt * 0.35;
    if (P.onGround && Math.floor(ob / Math.PI) !== Math.floor(P.bob / Math.PI) && spd > 1.5) { if (!wheels) { TW.audio.play('mechStep', 0.8); P.shake(0.25); } }
    // weapons: R2 fires the selected arm, Triangle swaps arms
    if (I.pressed('triangle')) { P.mechSlot = 1 - P.mechSlot; TW.audio.play('uiMove'); }
    P.fireCd -= dt; P.meleeT = Math.max(0, P.meleeT - dt);
    var part = P.mechSlot === 0 ? TW.save.mech.right : TW.save.mech.left, def = TW.MECH_WEAPONS[part];
    var trig = def.auto ? I.held('r2') : I.pressed('r2');
    if (trig && P.fireCd <= 0) {
      P.fireCd = def.rate; vm.kick = 1; TW.G.noise(P.pos, 120);
      var d = aimDir(def.auto ? 0.8 : 0.2);
      var arm = P.mechSlot === 0 ? 1 : -1;
      var mz = P.eye.clone().addScaledVector(d, 4).addScaledVector(right, 1.6 * arm).add(new V3(0, -1.2, 0));
      if (def.melee) {
        P.meleeT = 0.5; vm.melee = 1; TW.audio.play('swing');
        TW.enemies.forEach(function (e) { if (!e.alive) return; tmp.subVectors(e.pos, P.pos); if (tmp.length() < (e.big ? 8 : 6.5) && tmp.normalize().dot(fwd) > 0.4) { var k = e.damage(def.dmg, 'body', fwd, 'mech'); TW.G.hitMarker(false, k); TW.audio.play('mechStep', 1); P.shake(0.4); if (!e.big) e.pos.addScaledVector(fwd, 4); } });
      } else if (def.proj) {
        TW.fireProjectile({ kind: def.proj, pos: mz, vel: d.multiplyScalar(def.speed), owner: 'player', dmg: def.dmg, splash: def.splash, life: 4 });
        TW.audio.play(def.sound); P.recoil += 0.03; P.shake(0.3); TW.fx.flash(mz, 0x60b0ff, 5);
      } else {
        TW.audio.play(def.sound, 0.8);
        var tw = W.rayHit(P.eye, d, 300), r = TW.rayEnemies(P.eye, d, tw), end = r.e ? r.t : tw;
        var hp = P.eye.clone().addScaledVector(d, end);
        if (r.e) { var kk = r.e.damage(def.dmg, r.zone, d, 'gun'); TW.G.hitMarker(r.zone === 'head', kk); }
        // small splash for big rounds
        TW.enemies.forEach(function (e) { if (e.alive && e !== r.e && e.pos.distanceTo(hp) < def.splash + 0.5) e.damage(def.dmg * 0.4, 'body', d, 'boom'); });
        TW.fx.tracer(mz, hp, 0xffc060, 0.12); TW.fx.impact(hp, null, 'spark'); TW.fx.spawn({ pos: hp, life: 0.3, size: 1.6, grow: 2, color: 0xffa040 });
        TW.fx.spawn({ pos: mz, life: 0.06, size: 2, color: 0xffb060 }); TW.fx.flash(mz, 0xffa040, 4); P.recoil += 0.006;
      }
    }
    if (m) m.model.position.copy(P.pos);
  }

  // ---------------------------------------------------------------- things you can interact with (Square)
  function updateInteract() {
    var best = null, bd = 99;
    if (!P.inMech) {
      TW.pickups.forEach(function (p) {
        var d = Math.hypot(p.pos.x - P.pos.x, p.pos.z - P.pos.z);
        if ((p.kind === 'ammo' || p.kind === 'health' || p.kind === 'grenade') && d < 1.6 && Math.abs(p.pos.y - P.pos.y) < 2) { autoPickup(p); return; }
        if (p.kind === 'weapon' && p.data === 'spork' && d < 1.6) { P.hasSpork = true; TW.removePickup(p); TW.audio.play('pickup'); TW.G.toast('Got your spork back'); return; }
        var reach = p.kind === 'part' ? 3.2 : 2.3;
        if ((p.kind === 'weapon' || p.kind === 'part') && d < reach && d < bd) { bd = d; best = { type: p.kind, p: p }; }
      });
      var m = TW.myMech;
      if (m && m.built && !m.dead) { var dm = Math.hypot(m.model.position.x - P.pos.x, m.model.position.z - P.pos.z); if (dm < 5.5 && dm < bd + 2) { best = { type: 'mech' }; bd = dm; } }
      if (W.gantry && TW.G.canBuild()) { var dg = Math.hypot(W.gantry.x - P.pos.x, W.gantry.z - P.pos.z); if (dg < 9) best = { type: 'build' }; }
    }
    P.interact = best;
    if (I.pressed('square')) {
      if (P.inMech) { P.exitMech(false); return; }
      if (!best) { startReload(); return; }
      if (best.type === 'weapon') takeWeapon(best.p);
      else if (best.type === 'part') TW.G.collectPart(best.p);
      else if (best.type === 'mech') P.enterMech();
      else if (best.type === 'build') TW.G.openBuild();
    }
  }
  function takeWeapon(p) {
    var id = p.data, def = TW.WEAPONS[id];
    var have = P.guns.findIndex(function (g) { return g && g.id === id; });
    if (have >= 0) { P.guns[have].reserve += def.mag * 2; TW.G.toast('+ ' + def.name + ' ammo'); TW.removePickup(p); TW.audio.play('pickup'); return; }
    var slot = P.guns[0] == null ? 0 : P.guns[1] == null ? 1 : (P.slot < 2 ? P.slot : 0);
    var old = P.guns[slot];
    P.guns[slot] = { id: id, mag: def.mag, reserve: def.reserve };
    TW.removePickup(p);
    if (old) TW.spawnPickup('weapon', P.pos.x + Math.sin(P.yaw) * 1.2, P.pos.z + Math.cos(P.yaw) * 1.2, old.id);   // drop the swapped gun
    P.slot = slot; P.grenMode = false; P.switchT = 0.4; P.reloadT = 0;
    TW.audio.play('pickup'); TW.G.toast('Picked up ' + def.name);
  }
  function autoPickup(p) {
    if (p.kind === 'ammo') { P.guns.forEach(function (g) { if (g) g.reserve += Math.ceil(TW.WEAPONS[g.id].mag * 0.8); }); TW.G.toast('+ AMMO'); }
    if (p.kind === 'health') { if (P.hp >= P.maxHp) return; P.hp = Math.min(P.maxHp, P.hp + 40); TW.G.toast('+ 40 HEALTH'); }
    if (p.kind === 'grenade') { if (P.grenades[p.data] >= 4) return; P.grenades[p.data]++; TW.G.toast('+ ' + TW.GRENADES[p.data]); }
    TW.removePickup(p); TW.audio.play('pickup'); TW.G.addScore(10);
  }

  // ---------------------------------------------------------------- view model animation
  var vmT = 0;
  function updateViewModel(dt) {
    vmT += dt;
    var items = vm.items; for (var k in items) items[k].visible = false;
    if (P.inMech) {
      items.cockpit.visible = true; items.armR.visible = true; items.armL.visible = true;
      var bob = Math.sin(P.bob * 2) * 0.05 * Math.min(1, Math.hypot(P.vel.x, P.vel.z) / 6);
      vm.kick = Math.max(0, (vm.kick || 0) - dt * 8); vm.melee = Math.max(0, (vm.melee || 0) - dt * 2.5);
      items.cockpit.position.set(0, bob * 0.5, 0);
      var sel = P.mechSlot === 0 ? items.armR : items.armL, other = P.mechSlot === 0 ? items.armL : items.armR;
      sel.position.z = -0.9 + vm.kick * 0.25 - Math.sin(vm.melee * Math.PI) * 1.2; sel.position.y = -1.7 + bob;
      other.position.z = -0.7; other.position.y = -1.85 + bob;
      // screens pulse
      items.cockpit.userData.screens.forEach(function (s, i) { s.material.color.setHSL(0.52, 0.8, 0.08 + Math.sin(vmT * 3 + i) * 0.03 + (P.hull / P.maxHull < 0.3 ? Math.abs(Math.sin(vmT * 8)) * 0.15 : 0)); });
      vm.cam.fov = 70; vm.cam.updateProjectionMatrix();
      return;
    }
    vm.cam.fov = 55; vm.cam.updateProjectionMatrix();
    var id = P.current(), it = items[id]; if (!it) return;
    it.visible = !(TW.WEAPONS[id] && TW.WEAPONS[id].scope && P.ads > 0.85);
    var def = TW.WEAPONS[id] || {};
    var spd = Math.hypot(P.vel.x, P.vel.z), bobA = P.onGround ? Math.min(1, spd / 8) : 0.2;
    var hip = id === 'spork' ? [0.26, -0.26, -0.5] : id === 'imploder' || id === 'beehive' ? [0.26, -0.24, -0.45] : [0.2, -0.23, -0.72];
    var ads = def.ads || hip, a = P.ads;
    var x = hip[0] + (ads[0] - hip[0]) * a, y = hip[1] + (ads[1] - hip[1]) * a, z = hip[2] + (ads[2] - hip[2]) * a;
    var bx = Math.sin(P.bob) * 0.018 * bobA * (1 - a * 0.9), by = Math.abs(Math.cos(P.bob)) * 0.022 * bobA * (1 - a * 0.9);
    var idle = Math.sin(vmT * 1.6) * 0.004 * (1 - a);
    vm.kick = Math.max(0, (vm.kick || 0) - dt * 10); vm.melee = Math.max(0, (vm.melee || 0) - dt * 2.2); vm.throwAnim = Math.max(0, (vm.throwAnim || 0) - dt * 1.6);
    var sw = P.switchT > 0 ? P.switchT / 0.4 : 0;
    var rl = P.reloadT > 0 ? Math.sin(Math.min(1, (1 - P.reloadT / (def.reload || 1))) * Math.PI) : 0;
    var sprintPose = P.sprint ? 1 : 0; vm.sp = (vm.sp || 0) + (sprintPose - (vm.sp || 0)) * Math.min(1, dt * 8);
    it.position.set(x + bx - vm.sp * 0.06, y + by + idle - sw * 0.35 - rl * 0.12 - vm.sp * 0.05, z + vm.kick * 0.05 * (1 - a * 0.5));
    it.rotation.set(vm.kick * 0.08 + rl * 0.5 - sw * 0.6 + vm.sp * -0.25, vm.sp * 0.6, rl * 0.5 + (P.sliding > 0 ? 0.3 : 0));
    if (P.charge > 0 && def.charge) { it.position.x += (Math.random() - 0.5) * 0.004 * Math.min(1, P.charge / def.charge); }
    var ml = Math.sin(vm.melee * Math.PI);
    if (ml > 0) { it.position.x -= ml * 0.15; it.position.z -= ml * 0.25; it.rotation.y += ml * 0.6; it.rotation.x -= ml * 0.4; }
    var th = Math.sin(vm.throwAnim * Math.PI);
    if (th > 0) { it.position.y += th * 0.12; it.position.z -= th * 0.2; it.rotation.x -= th * 0.8; }
    // muzzle flash sprite
    if (flashSprite.visible) {
      flashSprite.userData.t -= dt; if (flashSprite.userData.t <= 0) { flashSprite.visible = false; vm.flash.intensity = 0; }
      var mz = it.userData.gun.userData.muzzle; it.updateMatrixWorld(true); mz.getWorldPosition(flashSprite.position);
      flashSprite.material.map = TW.tex.glow(); flashSprite.material.color.set(def.proj === 'plasma' ? 0x70c0ff : 0xffb060); flashSprite.scale.setScalar(0.18 + Math.random() * 0.08);
    }
  }
})();
