// TITAN WASTE LAND - enemies, projectiles, pickups and effects.
// New enemy types (Brutus, Ivy, Buddy, Dominion troops) plug into TW.ENEMY_TYPES.
var TW = window.TW || (window.TW = {});

(function () {
  var V3 = THREE.Vector3, W = TW.world;
  var tmp = new V3(), tmp2 = new V3();

  TW.enemies = []; TW.projectiles = []; TW.pickups = []; TW.particles = [];

  // ================================================================ effects
  var fx = TW.fx = {
    scene: null, pool: [], tracers: [],
    init: function (scene) {
      fx.scene = scene; fx.pool = []; fx.tracers = [];
      for (var i = 0; i < 220; i++) {
        var m = new THREE.SpriteMaterial({ map: TW.tex.glow(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
        var s = new THREE.Sprite(m); s.visible = false; scene.add(s); fx.pool.push({ s: s, life: 0 });
      }
      var tm = new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      for (i = 0; i < 40; i++) { var t = new THREE.Mesh(TW.GEO.BOX, tm.clone()); t.visible = false; scene.add(t); fx.tracers.push({ m: t, life: 0 }); }
      fx.light = new THREE.PointLight(0xffaa55, 0, 30, 2); scene.add(fx.light); fx.lightT = 0;
    },
    // p: {pos, vel, life, size, grow, color, smoke, gravity}
    spawn: function (p) {
      for (var i = 0; i < fx.pool.length; i++) {
        var o = fx.pool[i]; if (o.life > 0) continue;
        o.life = o.max = p.life || 0.5; o.vel = (p.vel || new V3()).clone(); o.grow = p.grow || 0; o.size = p.size || 1; o.g = p.gravity || 0; o.drag = p.drag || 0;
        o.s.position.copy(p.pos); o.s.scale.setScalar(o.size); o.s.visible = true;
        var m = o.s.material; m.color.set(p.color || 0xffffff); m.map = p.smoke ? TW.tex.smoke() : TW.tex.glow();
        m.blending = p.smoke ? THREE.NormalBlending : THREE.AdditiveBlending; m.opacity = p.opacity || 1; o.op = m.opacity; m.rotation = Math.random() * 6;
        return o;
      }
    },
    tracer: function (a, b, color, w) {
      for (var i = 0; i < fx.tracers.length; i++) {
        var t = fx.tracers[i]; if (t.life > 0) continue;
        var L = a.distanceTo(b); t.m.scale.set(w || 0.04, w || 0.04, L); t.m.position.copy(a).add(b).multiplyScalar(0.5); t.m.lookAt(b);
        t.m.material.color.set(color || 0xffd080); t.m.material.opacity = 1; t.m.visible = true; t.life = t.max = 0.07; return;
      }
    },
    flash: function (pos, color, intensity) { fx.light.position.copy(pos); fx.light.color.set(color || 0xffaa55); fx.light.intensity = intensity || 3; fx.lightT = 0.06; },
    impact: function (pos, normalish, kind) {
      var n = kind === 'blood' ? 6 : 8;
      for (var i = 0; i < n; i++) {
        var v = new V3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).multiplyScalar(kind === 'dirt' ? 4 : 7);
        fx.spawn({ pos: pos, vel: v, life: 0.25 + Math.random() * 0.2, size: kind === 'dirt' ? 0.25 : 0.12, color: kind === 'blood' ? 0x701010 : kind === 'dirt' ? 0x8a6a50 : kind === 'plasma' ? 0x40b0ff : 0xffc060, gravity: 12, smoke: kind === 'dirt' || kind === 'blood' });
      }
      fx.spawn({ pos: pos, life: 0.5, size: 0.6, grow: 1.5, color: 0x9a8a7a, smoke: true, opacity: 0.5 });
    },
    explosion: function (pos, r, color) {
      r = r || 4;
      for (var i = 0; i < 18; i++) fx.spawn({ pos: pos.clone().add(new V3(Math.random() - 0.5, Math.random() * 0.5, Math.random() - 0.5).multiplyScalar(r * 0.6)), vel: new V3(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(r * 2), life: 0.5 + Math.random() * 0.4, size: r * 0.7, grow: r * 0.8, color: color || (i % 2 ? 0xff8a30 : 0xffd060), drag: 2.5 });
      for (i = 0; i < 14; i++) fx.spawn({ pos: pos.clone().add(new V3(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(r)), vel: new V3(Math.random() - 0.5, 0.6 + Math.random(), Math.random() - 0.5).multiplyScalar(r * 0.8), life: 2 + Math.random() * 1.5, size: r * 0.8, grow: r * 0.9, color: 0x3a3430, smoke: true, opacity: 0.7, drag: 1.2 });
      for (i = 0; i < 24; i++) fx.spawn({ pos: pos, vel: new V3(Math.random() - 0.5, Math.random() * 1.2, Math.random() - 0.5).multiplyScalar(r * 6), life: 0.6 + Math.random() * 0.6, size: 0.15, color: 0xffc070, gravity: 20 });
      fx.flash(pos.clone().add(new V3(0, 1, 0)), color || 0xff8a40, 8); fx.lightT = 0.25;
    },
    update: function (dt) {
      for (var i = 0; i < fx.pool.length; i++) {
        var o = fx.pool[i]; if (o.life <= 0) continue;
        o.life -= dt; if (o.life <= 0) { o.s.visible = false; continue; }
        o.vel.y -= o.g * dt; if (o.drag) o.vel.multiplyScalar(Math.max(0, 1 - o.drag * dt));
        o.s.position.addScaledVector(o.vel, dt); o.size += o.grow * dt; o.s.scale.setScalar(o.size);
        o.s.material.opacity = o.op * Math.min(1, o.life / o.max * 1.6);
      }
      for (i = 0; i < fx.tracers.length; i++) { var t = fx.tracers[i]; if (t.life <= 0) continue; t.life -= dt; t.m.material.opacity = Math.max(0, t.life / t.max); if (t.life <= 0) t.m.visible = false; }
      if (fx.lightT > 0) { fx.lightT -= dt; if (fx.lightT <= 0) fx.light.intensity = 0; else fx.light.intensity *= 0.85; }
    }
  };

  // ================================================================ helpers
  // point-in-front distance of a ray to a sphere
  function raySphere(o, d, c, r) {
    var ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
    var b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, h = b * b - cc;
    if (h < 0) return Infinity; var t = -b - Math.sqrt(h); if (t < 0) t = -b + Math.sqrt(h); return t < 0 ? Infinity : t;
  }
  TW.raySphere = raySphere;
  TW.rayEnemies = function (o, d, maxD, ignore) {
    var best = { t: maxD, e: null, zone: null };
    for (var i = 0; i < TW.enemies.length; i++) {
      var e = TW.enemies[i]; if (!e.alive || e === ignore) continue;
      if (e.pos.distanceToSquared(o) > (maxD + 8) * (maxD + 8)) continue;
      var hs = e.hitSpheres();
      for (var k = 0; k < hs.length; k++) { var t = raySphere(o, d, hs[k].c, hs[k].r); if (t < best.t) { best.t = t; best.e = e; best.zone = hs[k].z; } }
    }
    return best;
  };
  // splash damage to enemies (and the player, if hurtsPlayer)
  TW.splash = function (pos, r, dmg, src, hurtsPlayer) {
    for (var i = 0; i < TW.enemies.length; i++) {
      var e = TW.enemies[i]; if (!e.alive) continue;
      var d = e.pos.distanceTo(pos) - (e.big ? 2.5 : 0.4);
      if (d < r) e.damage(dmg * (1 - Math.max(0, d) / r * 0.7), 'body', tmp.subVectors(e.pos, pos).normalize(), src || 'splash');
    }
    if (hurtsPlayer && TW.player) { var pd = TW.player.pos.distanceTo(pos); if (pd < r) TW.player.hurt(dmg * 0.5 * (1 - pd / r), pos); }
    var pdist = TW.player ? TW.player.pos.distanceTo(pos) : 99;
    if (TW.player) TW.player.shake(Math.max(0, 1.2 - pdist / 40) * (r / 4));
  };
  function panFor(pos) { if (!TW.player) return 0; var p = TW.player; tmp.subVectors(pos, p.pos); var right = Math.cos(p.yaw) * tmp.x - Math.sin(p.yaw) * tmp.z; return Math.max(-1, Math.min(1, right / (tmp.length() + 1))); }
  function volFor(pos) { return TW.player ? Math.max(0.05, Math.min(1, 25 / (TW.player.pos.distanceTo(pos) + 5))) : 1; }
  TW.panFor = panFor; TW.volFor = volFor;

  // ================================================================ enemy: raider
  var RAIDER_WEAPONS = {
    rifle: { range: 18, burst: 3, gap: 0.12, cd: [1.3, 2.4], dmg: 6, gun: 'carbine' },
    shotgun: { range: 8, burst: 1, gap: 0, cd: [1.2, 1.8], dmg: 18, gun: 'hammer' },
    melee: { range: 1.6, burst: 1, gap: 0, cd: [0.9, 1.1], dmg: 16, gun: 'spork' }
  };
  function Raider(x, z, opts) {
    opts = opts || {};
    var diff = TW.G.difficulty;
    this.kind = 'raider'; this.big = false;
    this.wName = opts.weapon || (Math.random() < 0.18 ? 'melee' : Math.random() < 0.3 ? 'shotgun' : 'rifle');
    this.w = RAIDER_WEAPONS[this.wName];
    this.variant = (Math.random() * 3) | 0;
    this.model = TW.makeHuman({ kind: 'raider', variant: this.variant, accent: ['crimson', 'sand', 'olive'][this.variant] });
    this.gun = TW.makeGun(this.w.gun, 'bone'); this.gun.scale.setScalar(this.wName === 'melee' ? 1.4 : 1);
    this.model.userData.j.handR.add(this.gun);
    this.pos = new V3(x, W.height(x, z), z); this.vel = new V3(); this.yaw = Math.random() * 6;
    this.model.position.copy(this.pos); W.scene.add(this.model);
    this.home = this.pos.clone(); this.state = 'idle'; this.alive = true;
    this.maxHp = this.hp = 100 * (1 + (diff - 1) * 0.3); this.acc = 0.5 + (diff - 1) * 0.08; this.dmgMul = 1 + (diff - 1) * 0.2;
    this.fireCd = 1 + Math.random() * 2; this.burst = 0; this.burstT = 0; this.strafe = Math.random() < 0.5 ? 1 : -1; this.strafeT = 0;
    this.phase = 0; this.losT = 0; this.canSee = false; this.wanderT = 0; this.target = this.pos.clone(); this.deadT = 0; this.stagger = 0;
    this.speed = this.wName === 'melee' ? 7.2 : 4.6;
    this.hs = [{ c: new V3(), r: 0.2, z: 'head' }, { c: new V3(), r: 0.38, z: 'body' }, { c: new V3(), r: 0.32, z: 'leg' }];
  }
  Raider.prototype.hitSpheres = function () {
    var cr = this.stagger > 0 ? 0.4 : 0;
    this.hs[0].c.set(this.pos.x, this.pos.y + 1.66 - cr, this.pos.z); this.hs[1].c.set(this.pos.x, this.pos.y + 1.2 - cr, this.pos.z); this.hs[2].c.set(this.pos.x, this.pos.y + 0.55, this.pos.z);
    return this.hs;
  };
  Raider.prototype.alert = function (spread) {
    if (this.state !== 'combat') { this.state = 'combat'; this.fireCd = 0.6 + Math.random(); }
    if (spread) for (var i = 0; i < TW.enemies.length; i++) { var e = TW.enemies[i]; if (e !== this && e.alive && e.pos.distanceTo(this.pos) < 35) e.alert(false); }
  };
  Raider.prototype.damage = function (dmg, zone, dir, src) {
    if (!this.alive) return false;
    var m = zone === 'head' ? 2.2 : zone === 'leg' ? 0.75 : 1;
    this.hp -= dmg * m; this.alert(true);
    if (zone === 'leg' && Math.random() < 0.5) this.stagger = 1.2;  // knocked to a knee (Evan's "falling from being shot in the leg")
    TW.fx.impact(this.hs[zone === 'head' ? 0 : zone === 'leg' ? 2 : 1].c, null, 'blood');
    if (this.hp <= 0) { this.die(zone, src, dir); return true; }
    return false;
  };
  Raider.prototype.die = function (zone, src, dir) {
    this.alive = false; this.deadT = 0; this.fallDir = dir ? Math.atan2(dir.x, dir.z) : 0;
    var pts = 100, label = 'RAIDER DOWN';
    if (zone === 'head') { pts += 50; label = 'HEADSHOT'; }
    if (src === 'melee') { pts += 75; label = 'MELEE KILL'; }
    if (src === 'mech') label = 'CRUSHED';
    TW.G.addScore(pts, label); TW.G.stats.kills++;
    TW.audio.play('kill');
    // drops
    var r = Math.random();
    if (r < 0.45) TW.spawnPickup('ammo', this.pos.x, this.pos.z);
    else if (r < 0.6) TW.spawnPickup('health', this.pos.x, this.pos.z);
    else if (r < 0.68) TW.spawnPickup('grenade', this.pos.x, this.pos.z, Math.random() < 0.5 ? 'imploder' : 'beehive');
  };
  Raider.prototype.update = function (dt) {
    var j = this.model.userData.j, P = TW.player;
    if (!this.alive) {
      this.deadT += dt;
      var k = Math.min(1, this.deadT / 0.6);
      this.model.rotation.set(-k * k * 1.5, this.yaw, 0, 'YXZ');
      j.shoulderL.rotation.x = j.shoulderR.rotation.x = 2.6 * k;
      if (this.deadT > 10) this.model.position.y -= dt * 0.3;
      if (this.deadT > 14) { W.scene.remove(this.model); this.remove = true; }
      return;
    }
    var toP = tmp.subVectors(P.eye, this.pos); var dist = Math.hypot(toP.x, toP.z);
    // perception
    this.losT -= dt;
    if (this.losT <= 0) {
      this.losT = 0.25 + Math.random() * 0.15;
      tmp2.set(this.pos.x, this.pos.y + 1.6, this.pos.z);
      this.canSee = dist < 120 && W.los(tmp2, P.eye);
      var sight = (P.crouch ? 30 : 48) * (P.inMech ? 1.8 : 1);
      if (this.state === 'idle' && this.canSee && dist < sight) this.alert(true);
    }
    if (P.dead) this.state = 'idle';
    var move = new V3(), want = 0;
    if (this.stagger > 0) this.stagger -= dt;
    if (this.state === 'idle') {
      this.wanderT -= dt;
      if (this.wanderT <= 0) { this.wanderT = 3 + Math.random() * 5; var a = Math.random() * 6.28, rr = Math.random() * 8; this.target.set(this.home.x + Math.cos(a) * rr, 0, this.home.z + Math.sin(a) * rr); }
      tmp2.set(this.target.x - this.pos.x, 0, this.target.z - this.pos.z);
      if (tmp2.length() > 1) { move.copy(tmp2.normalize()); want = 0.35; this.yaw = lerpAng(this.yaw, Math.atan2(-move.x, -move.z), dt * 3); }
    } else {
      var face = Math.atan2(-toP.x, -toP.z); this.yaw = lerpAng(this.yaw, face, dt * 8);
      var fwd = tmp2.set(toP.x, 0, toP.z).normalize();
      var range = this.w.range * (P.inMech ? 1.8 : 1);
      if (dist > range + 4) move.add(fwd); else if (dist < range - 3) move.sub(fwd);
      this.strafeT -= dt; if (this.strafeT <= 0) { this.strafeT = 1 + Math.random() * 2; this.strafe *= -1; }
      if (this.wName !== 'melee') move.add(new V3(-fwd.z * this.strafe * 0.8, 0, fwd.x * this.strafe * 0.8));
      if (!this.canSee && dist < 140) move.add(fwd);       // hunt the player down
      if (move.lengthSq() > 0) move.normalize();
      want = this.stagger > 0 ? 0 : 1;
      // shooting
      this.fireCd -= dt;
      if (this.burst > 0) {
        this.burstT -= dt;
        if (this.burstT <= 0) { this.burstT = this.w.gap; this.burst--; this.shoot(dist); }
      } else if (this.fireCd <= 0 && this.canSee && dist < (this.wName === 'melee' ? this.w.range + 0.6 : 75) && this.stagger <= 0) {
        this.burst = this.w.burst; this.burstT = 0; this.fireCd = TW.rr(this.w.cd[0], this.w.cd[1]) / (1 + (TW.G.difficulty - 1) * 0.15);
      }
    }
    // movement
    var sp = this.speed * want;
    this.vel.x += (move.x * sp - this.vel.x) * Math.min(1, dt * 6); this.vel.z += (move.z * sp - this.vel.z) * Math.min(1, dt * 6);
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    W.collide(this.pos, 0.4, 1.8, this.vel);
    var R = Math.hypot(this.pos.x, this.pos.z); if (R > W.bound) { this.pos.x *= W.bound / R; this.pos.z *= W.bound / R; }
    this.pos.y = W.height(this.pos.x, this.pos.z);
    var spd = Math.hypot(this.vel.x, this.vel.z);
    this.phase += spd * dt * 1.7;
    this.model.position.copy(this.pos); this.model.rotation.set(0, this.yaw, 0);
    var pitch = this.state === 'combat' ? Math.atan2(toP.y - 1.4, dist) : -0.3;
    TW.poseHuman(this.model, this.phase, Math.min(1, spd / 4), pitch, this.stagger > 0 ? 0.6 : 0);
    if (this.wName === 'melee' && this.burst > 0) j.shoulderR.rotation.x = 2.6;
    this.gun.rotation.x = -(j.shoulderR.rotation.x + j.elbowR.rotation.x) + Math.PI / 2 - Math.PI / 2;
  };
  Raider.prototype.shoot = function (dist) {
    var P = TW.player;
    var mz = this.gun.userData.muzzle.getWorldPosition(new V3());
    if (this.wName === 'melee') {
      if (dist < this.w.range + 0.8) { P.hurt(this.w.dmg * this.dmgMul, this.pos); TW.audio.play('stab'); } else TW.audio.play('swing');
      return;
    }
    TW.audio.play('enemyShot', volFor(this.pos) * 0.8, panFor(this.pos));
    TW.fx.spawn({ pos: mz, life: 0.05, size: 0.5, color: 0xffb050 });
    var speedPen = Math.hypot(P.vel.x, P.vel.z) * 0.018;
    var p = this.acc - dist / 110 - speedPen + (P.inMech ? 0.25 : 0) - (P.crouch ? 0.08 : 0) - (P.sliding ? 0.2 : 0);
    if (this.wName === 'shotgun') p = dist < 10 ? 0.85 : 0.2;
    var hit = Math.random() < Math.max(0.06, Math.min(0.85, p));
    var end = P.eye.clone().add(new V3(0, -0.3, 0));
    if (!hit) { end.add(new V3((Math.random() - 0.5) * 3, (Math.random() - 0.3) * 2, (Math.random() - 0.5) * 3)); if (dist < 25 && Math.random() < 0.4) TW.audio.play('whiz'); }
    TW.fx.tracer(mz, end, 0xffb060, 0.03);
    if (hit) P.hurt(this.w.dmg * this.dmgMul * (this.wName === 'shotgun' ? Math.max(0.3, 1 - dist / 12) : 1), this.pos);
    else TW.fx.impact(end, null, 'dirt');
  };

  // ================================================================ enemy: grunt raider mech
  function RaiderMech(x, z, opts) {
    opts = opts || {};
    var diff = TW.G.difficulty;
    this.kind = 'mech'; this.big = true;
    this.model = TW.makeMech({ primary: 'sand', secondary: 'graphite', accent: 'crimson', eye: 0xff4020, right: 'mechRifle', left: Math.random() < 0.5 ? 'fist' : 'mace', scale: 0.92 });
    this.pos = new V3(x, W.height(x, z), z); this.vel = new V3(); this.yaw = Math.random() * 6;
    this.model.position.copy(this.pos); W.scene.add(this.model);
    this.state = opts.hunting ? 'combat' : 'idle'; this.alive = true; this.home = this.pos.clone();
    this.maxHp = this.hp = 1400 * (1 + (diff - 1) * 0.35);
    this.fireCd = 2; this.burst = 0; this.burstT = 0; this.phase = 0; this.stepSide = 0; this.losT = 0; this.canSee = false; this.deadT = 0; this.strafe = 1; this.strafeT = 0;
    this.hs = [{ c: new V3(), r: 0.75, z: 'head' }, { c: new V3(), r: 1.5, z: 'body' }, { c: new V3(), r: 1.1, z: 'leg' }];
  }
  RaiderMech.prototype.hitSpheres = function () {
    var s = 0.92;
    this.hs[0].c.set(this.pos.x, this.pos.y + 5.6 * s, this.pos.z); this.hs[1].c.set(this.pos.x, this.pos.y + 4.1 * s, this.pos.z); this.hs[2].c.set(this.pos.x, this.pos.y + 1.6 * s, this.pos.z);
    return this.hs;
  };
  RaiderMech.prototype.alert = function () { this.state = 'combat'; };
  RaiderMech.prototype.damage = function (dmg, zone, dir, src) {
    if (!this.alive) return false;
    this.hp -= dmg * (zone === 'head' ? 1.6 : 1); this.state = 'combat';
    TW.fx.impact(this.hs[zone === 'head' ? 0 : zone === 'leg' ? 2 : 1].c.clone().addScaledVector(dir || tmp.set(0, 0, 0), -1), null, 'spark');
    if (this.hp <= 0) { this.die(); return true; }
    return false;
  };
  RaiderMech.prototype.die = function () {
    this.alive = false; this.deadT = 0;
    TW.fx.explosion(this.pos.clone().add(new V3(0, 4, 0)), 7); TW.audio.play('explode', 1);
    TW.G.addScore(1000, 'RAIDER MECH DESTROYED'); TW.G.stats.mechs++;
    TW.splash(this.pos, 8, 60, 'boom', true);
    TW.spawnPickup('ammo', this.pos.x + 3, this.pos.z); TW.spawnPickup('health', this.pos.x - 3, this.pos.z);
    if (TW.G.onMechKilled) TW.G.onMechKilled(this);
  };
  RaiderMech.prototype.update = function (dt) {
    var P = TW.player, j = this.model.userData.j;
    if (!this.alive) {
      this.deadT += dt;
      var k = Math.min(1, this.deadT / 1.5);
      j.pelvis.position.y = 2.6 - k * 1.8; j.torso.rotation.x = k * 0.7; j.head.rotation.x = k * 0.5;
      j.thighL.rotation.x = j.thighR.rotation.x = k * 1.2; j.shinL.rotation.x = j.shinR.rotation.x = -k * 1.8;
      if (Math.random() < dt * 6 && this.deadT < 8) TW.fx.spawn({ pos: this.pos.clone().add(new V3(Math.random() - 0.5, 3 + Math.random() * 2, Math.random() - 0.5)), vel: new V3(0, 3, 0), life: 2.5, size: 1.5, grow: 2, color: 0x2a2624, smoke: true, opacity: 0.6 });
      if (Math.random() < dt * 3 && this.deadT < 6) TW.fx.spawn({ pos: this.pos.clone().add(new V3(Math.random() - 0.5, 3, Math.random() - 0.5)), vel: new V3(0, 2, 0), life: 0.5, size: 0.9, color: 0xff7020 });
      if (this.deadT > 25) { this.model.position.y -= dt * 0.4; }
      if (this.deadT > 32) { W.scene.remove(this.model); this.remove = true; }
      return;
    }
    var toP = tmp.subVectors(P.eye, this.pos), dist = Math.hypot(toP.x, toP.z);
    this.losT -= dt;
    if (this.losT <= 0) { this.losT = 0.35; tmp2.set(this.pos.x, this.pos.y + 5, this.pos.z); this.canSee = W.los(tmp2, P.eye); if (this.canSee && dist < 70) this.state = 'combat'; }
    var move = new V3(), want = 0;
    if (this.state === 'combat' && !P.dead) {
      var face = Math.atan2(-toP.x, -toP.z); this.yaw = lerpAng(this.yaw, face, dt * 1.6);
      var fwd = tmp2.set(toP.x, 0, toP.z).normalize();
      if (dist > 32 || !this.canSee) move.add(fwd); else if (dist < 16) move.sub(fwd);
      this.strafeT -= dt; if (this.strafeT <= 0) { this.strafeT = 3 + Math.random() * 3; this.strafe *= -1; }
      move.add(new V3(-fwd.z * this.strafe * 0.5, 0, fwd.x * this.strafe * 0.5)); if (move.lengthSq()) move.normalize(); want = 1;
      this.fireCd -= dt;
      if (this.burst > 0) { this.burstT -= dt; if (this.burstT <= 0) { this.burstT = 0.22; this.burst--; this.shoot(dist); } }
      else if (this.fireCd <= 0 && this.canSee && dist < 110) { this.burst = 5; this.fireCd = 3 + Math.random() * 1.5; }
      // stomp the player if they get under foot
      if (dist < 4.2 && !P.inMech && P.pos.y < this.pos.y + 2) { P.hurt(25 * dt * 4, this.pos); }
    }
    var sp = 4.2 * want;
    this.vel.x += (move.x * sp - this.vel.x) * Math.min(1, dt * 2); this.vel.z += (move.z * sp - this.vel.z) * Math.min(1, dt * 2);
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    W.collide(this.pos, 2.0, 6, this.vel);
    var R = Math.hypot(this.pos.x, this.pos.z); if (R > W.bound) { this.pos.x *= W.bound / R; this.pos.z *= W.bound / R; }
    this.pos.y = W.height(this.pos.x, this.pos.z);
    var spd = Math.hypot(this.vel.x, this.vel.z), oldPh = this.phase;
    this.phase += spd * dt * 0.75;
    if (Math.floor(oldPh / Math.PI) !== Math.floor(this.phase / Math.PI)) {   // footfall
      TW.audio.play('mechStep', volFor(this.pos), panFor(this.pos));
      if (P) P.shake(Math.max(0, 0.5 - P.pos.distanceTo(this.pos) / 60));
    }
    this.model.position.copy(this.pos); this.model.rotation.y = this.yaw;
    TW.poseMech(this.model, this.phase, Math.min(1, spd / 3), this.state === 'combat' ? Math.atan2(toP.y - 5, dist) * 0.8 : 0);
  };
  RaiderMech.prototype.shoot = function (dist) {
    var mz = this.model.userData.j.gunR.userData.muzzle.getWorldPosition(new V3());
    var P = TW.player, target = P.eye.clone().add(new V3(0, -0.6, 0));
    // lead the target a little + spread
    target.addScaledVector(P.vel, dist / 70 * 0.6).add(new V3((Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 2.5));
    var dir = target.sub(mz).normalize();
    TW.fireProjectile({ kind: 'shell', pos: mz, vel: dir.multiplyScalar(70), owner: 'enemy', dmg: 16 * (1 + (TW.G.difficulty - 1) * 0.2), splash: 3, life: 3 });
    TW.audio.play('mechGun', volFor(this.pos), panFor(this.pos));
    TW.fx.spawn({ pos: mz, life: 0.08, size: 2.2, color: 0xffa040 }); TW.fx.flash(mz, 0xffa040, 4);
  };

  TW.ENEMY_TYPES = { raider: Raider, raiderMech: RaiderMech };
  TW.spawnEnemy = function (type, x, z, opts) { var e = new TW.ENEMY_TYPES[type](x, z, opts); TW.enemies.push(e); return e; };

  // ================================================================ projectiles
  var projGeo = new THREE.SphereGeometry(0.5, 10, 8);
  TW.fireProjectile = function (o) {
    var p = { kind: o.kind, pos: o.pos.clone(), vel: o.vel.clone(), owner: o.owner, dmg: o.dmg, splash: o.splash || 0, life: o.life || 4, grav: o.grav || 0, bounce: o.bounce || false, fuse: o.fuse, target: null, t: 0 };
    var m;
    if (o.kind === 'plasma' || o.kind === 'bigPlasma') { m = new THREE.Mesh(projGeo, TW.mats.glow(0x60c8ff)); m.scale.setScalar(o.kind === 'bigPlasma' ? 0.9 : 0.18); }
    else if (o.kind === 'shell') { m = new THREE.Mesh(projGeo, TW.mats.glow(0xffa040)); m.scale.set(0.25, 0.25, 0.9); }
    else if (o.kind === 'bolt' || o.kind === 'spork') { m = o.kind === 'spork' ? TW.makeGun('spork') : new THREE.Mesh(TW.GEO.BOX, TW.mats.dark()); if (o.kind === 'bolt') m.scale.set(0.03, 0.03, 0.6); else m.scale.setScalar(1.5); }
    else if (o.kind === 'imploder' || o.kind === 'beehive') { m = TW.makeGun(o.kind); m.scale.setScalar(1.6); }
    else if (o.kind === 'bee') { m = new THREE.Mesh(projGeo, TW.mats.glow(0xff6020)); m.scale.setScalar(0.16); }
    p.mesh = m; m.position.copy(p.pos); W.scene.add(m);
    TW.projectiles.push(p); return p;
  };
  var segDir = new V3();
  function explodeProjectile(p, at) {
    var P = TW.player;
    if (p.kind === 'imploder') {
      // Imploder: sucks everything in, then a big blast
      p.imploding = 1.0; p.vel.set(0, 0, 0); p.pos.copy(at); TW.audio.play('implode'); return false;
    }
    if (p.kind === 'beehive') {
      TW.audio.play('explode', 0.5);
      TW.fx.explosion(at, 1.5, 0xffa030);
      for (var i = 0; i < 7; i++) { var a = i / 7 * 6.28; TW.fireProjectile({ kind: 'bee', pos: at.clone().add(new V3(0, 0.6, 0)), vel: new V3(Math.cos(a) * 6, 8 + Math.random() * 3, Math.sin(a) * 6), owner: 'player', dmg: 70, splash: 3, life: 4.5, grav: 10 }); }
      return true;
    }
    var r = p.splash;
    if (r > 0) {
      TW.fx.explosion(at, r * 0.8, p.kind === 'bigPlasma' || p.kind === 'plasma' ? 0x60b8ff : undefined);
      TW.audio.play('explode', Math.min(1, volFor(at) * (r / 3)), panFor(at));
      if (p.owner === 'player') TW.splash(at, r, p.dmg, 'boom', p.kind !== 'bigPlasma' && !P.inMech);
      else { var d = P.eye.distanceTo(at); if (d < r + 0.6) P.hurt(p.dmg * (1 - d / (r + 0.6) * 0.6), at); }
    } else TW.fx.impact(at, null, p.kind === 'plasma' ? 'plasma' : 'spark');
    return true;
  }
  TW.updateProjectiles = function (dt) {
    var P = TW.player;
    for (var i = TW.projectiles.length - 1; i >= 0; i--) {
      var p = TW.projectiles[i], done = false;
      p.t += dt;
      if (p.imploding != null) {
        p.imploding -= dt;
        // pull enemies (and loose stuff) toward the core
        for (var k = 0; k < TW.enemies.length; k++) { var e = TW.enemies[k]; if (!e.alive || e.big) continue; var d = e.pos.distanceTo(p.pos); if (d < 12 && d > 0.5) { tmp.subVectors(p.pos, e.pos).setY(0).normalize(); e.pos.addScaledVector(tmp, dt * (14 - d)); e.alert(false); } }
        if (Math.random() < 0.8) TW.fx.spawn({ pos: p.pos.clone().add(new V3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(10)), vel: new V3(), life: 0.3, size: 0.4, color: 0xb060ff });
        p.mesh.rotation.y += dt * 20; p.mesh.scale.setScalar(1.6 + (1 - p.imploding) * 2);
        if (p.imploding <= 0) { p.splash = 9; p.dmg = 260; p.imploding = null; TW.fx.explosion(p.pos, 6, 0xb060ff); TW.audio.play('explode', 1); TW.splash(p.pos, 9, 260, 'boom', !P.inMech); done = true; }
      } else {
        p.vel.y -= p.grav * dt;
        // homing bees
        if (p.kind === 'bee' && p.t > 0.45) {
          if (!p.target || !p.target.alive) { var best = 40, bt = null; for (k = 0; k < TW.enemies.length; k++) { var en = TW.enemies[k]; if (!en.alive) continue; var dd = en.pos.distanceTo(p.pos); if (dd < best) { best = dd; bt = en; } } p.target = bt; }
          if (p.target) { tmp.copy(p.target.pos).add(new V3(0, p.target.big ? 3.5 : 1.1, 0)).sub(p.pos).normalize().multiplyScalar(26); p.vel.lerp(tmp, Math.min(1, dt * 4)); p.grav = 0; }
        }
        var step = p.vel.length() * dt;
        segDir.copy(p.vel).normalize();
        // hit world?
        var tw = W.rayHit(p.pos, segDir, step + 0.01);
        var hitE = null, te = Infinity;
        if (p.owner === 'player') { var r = TW.rayEnemies(p.pos, segDir, step + 0.3); if (r.e) { hitE = r; te = r.t; } }
        else {
          // player: sphere around the eye (bigger if in the mech)
          var tp = raySphere(p.pos, segDir, tmp2.copy(P.eye).add(new V3(0, P.inMech ? -1.8 : -0.6, 0)), P.inMech ? 2.4 : 0.7);
          if (tp <= step) { P.hurt(p.dmg, p.pos); done = true; if (p.splash) explodeProjectile(p, p.pos.clone().addScaledVector(segDir, tp)); }
        }
        if (!done && hitE && te <= tw) {
          var at = p.pos.clone().addScaledVector(segDir, te);
          if (p.kind === 'imploder' || p.kind === 'beehive') { done = explodeProjectile(p, at); }
          else {
            var killed = hitE.e.damage(p.dmg, hitE.zone, segDir, p.kind === 'spork' ? 'melee' : 'gun');
            TW.G.hitMarker(hitE.zone === 'head', killed);
            if (p.splash) explodeProjectile(p, at); else TW.fx.impact(at, null, p.kind === 'plasma' ? 'plasma' : 'spark');
            if (p.kind === 'spork') TW.spawnPickup('weapon', at.x, at.z, 'spork');
            done = true;
          }
        } else if (!done && tw <= step) {
          var at2 = p.pos.clone().addScaledVector(segDir, tw);
          if ((p.kind === 'imploder' || p.kind === 'beehive') && p.t < 1.6 && p.vel.length() > 3) {
            // bounce
            p.pos.copy(at2).addScaledVector(segDir, -0.1); p.vel.multiplyScalar(-0.35); p.vel.y = Math.abs(p.vel.y) + 2;
          } else if (p.kind === 'imploder' || p.kind === 'beehive') { done = explodeProjectile(p, at2); }
          else { if (p.kind === 'spork') TW.spawnPickup('weapon', at2.x, at2.z, 'spork'); explodeProjectile(p, at2); done = true; }
        } else if (!done) p.pos.addScaledVector(p.vel, dt);
        if (p.kind === 'imploder' || p.kind === 'beehive') { if (p.t > 2.2 && p.imploding == null && !done) done = explodeProjectile(p, p.pos.clone()); }
        p.mesh.position.copy(p.pos);
        if (p.kind === 'shell' || p.kind === 'bolt') p.mesh.lookAt(tmp.copy(p.pos).add(p.vel));
        if (p.kind === 'spork' || p.kind === 'imploder' || p.kind === 'beehive') { p.mesh.rotation.x += dt * 14; }
        if ((p.kind === 'plasma' || p.kind === 'bigPlasma' || p.kind === 'bee' || p.kind === 'shell') && Math.random() < 0.6) TW.fx.spawn({ pos: p.pos, life: 0.18, size: p.kind === 'bigPlasma' ? 1.2 : 0.3, color: p.kind === 'shell' ? 0xff9040 : p.kind === 'bee' ? 0xff6020 : 0x50b0ff });
        p.life -= dt; if (p.life <= 0) done = true;
      }
      if (done) { W.scene.remove(p.mesh); TW.projectiles.splice(i, 1); }
    }
  };

  // ================================================================ pickups
  var beamGeo = new THREE.CylinderGeometry(0.6, 0.6, 60, 12, 1, true);
  TW.spawnPickup = function (kind, x, z, data) {
    var y = W.height(x, z), g = new THREE.Group(), p = { kind: kind, data: data, pos: new V3(x, y, z), t: Math.random() * 6, model: null };
    if (kind === 'part') {
      var c = new THREE.Mesh(TW.GEO.BOX, TW.mats.paint('amber', { hazard: true, chips: 150 })); c.scale.set(1.6, 1.0, 1.1); c.position.y = 0.5; c.castShadow = true; g.add(c);
      var lid = new THREE.Mesh(TW.GEO.BOX, TW.mats.dark()); lid.scale.set(1.7, 0.15, 1.2); lid.position.y = 1.05; g.add(lid);
      var core = new THREE.Mesh(TW.GEO.SPH, TW.mats.glow(0x40e8ff)); core.scale.setScalar(0.35); core.position.y = 1.7; g.add(core); p.model = core;
      var beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x40e8ff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
      beam.position.y = 30; g.add(beam); p.beam = beam;
      var L = new THREE.PointLight(0x40e8ff, 1.2, 12, 2); L.position.y = 2; g.add(L);
      W.addBox(x, y + 0.5, z, 1.6, 1, 1.1, 'part');
    } else if (kind === 'weapon') {
      var gun = TW.makeGun(data, 'bone'); gun.scale.setScalar(1.6); gun.position.y = 0.9; g.add(gun); p.model = gun;
      var ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.65, 24), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.7, side: THREE.DoubleSide, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    } else if (kind === 'grenade') {
      var gr = TW.makeGun(data); gr.scale.setScalar(2.2); gr.position.y = 0.6; g.add(gr); p.model = gr;
    } else if (kind === 'ammo') {
      var a = new THREE.Mesh(TW.GEO.BOX, TW.mats.paint('olive', { chips: 50, seams: false })); a.scale.set(0.5, 0.3, 0.3); a.position.y = 0.3; g.add(a); p.model = a;
      var s = new THREE.Mesh(TW.GEO.BOX, TW.mats.glow(0xffd060)); s.scale.set(0.52, 0.06, 0.32); s.position.y = 0.36; g.add(s);
    } else if (kind === 'health') {
      var h = new THREE.Mesh(TW.GEO.BOX, TW.mats.paint('bone', { chips: 40, seams: false })); h.scale.set(0.45, 0.3, 0.3); h.position.y = 0.3; g.add(h); p.model = h;
      var cr = new THREE.Mesh(TW.GEO.BOX, TW.mats.glow(0x50ff80)); cr.scale.set(0.3, 0.08, 0.1); cr.position.set(0, 0.3, -0.16); g.add(cr);
      var cr2 = cr.clone(); cr2.scale.set(0.1, 0.24, 0.1); g.add(cr2);
    }
    g.position.copy(p.pos); W.scene.add(g); p.group = g; TW.pickups.push(p); return p;
  };
  TW.removePickup = function (p) { W.scene.remove(p.group); var i = TW.pickups.indexOf(p); if (i >= 0) TW.pickups.splice(i, 1); if (p.kind === 'part') W.colliders = W.colliders.filter(function (c) { return !(c.tag === 'part' && Math.abs(c.min.x + 0.8 - p.pos.x) < 0.01 && Math.abs(c.min.z + 0.55 - p.pos.z) < 0.01); }); };
  TW.updatePickups = function (dt) {
    for (var i = 0; i < TW.pickups.length; i++) {
      var p = TW.pickups[i]; p.t += dt;
      if (p.model) { p.model.rotation.y += dt * 1.6; if (p.kind === 'part') p.model.position.y = 1.7 + Math.sin(p.t * 2) * 0.15; else if (p.kind === 'weapon' || p.kind === 'grenade') p.model.position.y = 0.9 + Math.sin(p.t * 2.4) * 0.1; }
      if (p.beam) p.beam.material.opacity = 0.12 + Math.sin(p.t * 3) * 0.05;
    }
  };

  function lerpAng(a, b, t) { var d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * Math.min(1, t); }
  TW.lerpAng = lerpAng;

  TW.clearActors = function () {
    TW.enemies.forEach(function (e) { W.scene && W.scene.remove(e.model); });
    TW.projectiles.forEach(function (p) { W.scene && W.scene.remove(p.mesh); });
    TW.pickups.forEach(function (p) { W.scene && W.scene.remove(p.group); });
    TW.enemies.length = 0; TW.projectiles.length = 0; TW.pickups.length = 0;
  };
})();
