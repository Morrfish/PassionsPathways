/* Extraordinary Bricks: the four boss fights (Clockwork Kraken, Mr. Hyde, Colonel Moran, the Clockwork Colossus). */
(function (X) {
'use strict';
const T = THREE, W = X.W, rnd = X.rnd;
const B = X.Bosses = {};
const V = (x, y, z) => new T.Vector3(x, y, z);

function segDist2D(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
  const t = X.clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}
function warnDisc(x, y, z, r) {
  const m = new T.Mesh(new T.RingGeometry(r * 0.15, r, 28), new T.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.05, z); W.root.add(m); return m;
}
function stars(parent, y) {
  const g = new T.Group(); g.position.y = y;
  for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.OctahedronGeometry(0.12), X.mat('#ffe040', 'glow')); const a = i / 4 * Math.PI * 2; s.position.set(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); g.add(s); }
  parent.add(g); g.visible = false; return g;
}
function bigFinish(pos, value, colors) {
  X.sfx('boom'); X.G.shake = 1;
  for (let i = 0; i < 4; i++) setTimeout(() => { W.debris(pos.clone().add(V(rnd(-2, 2), rnd(0, 3), rnd(-2, 2))), colors, 16, 1.6); X.sfx('break'); }, i * 180);
  W.studBurst(pos, value);
}

/* ================= Clockwork Kraken (level 2) ================= */
B.kraken = function (o) {
  const cz = o.z, y0 = o.y || 0.5;
  const head = new T.Group(); head.position.set(0, -3, cz - 18); W.root.add(head);
  const dome = new T.Mesh(new T.SphereGeometry(3.2, 24, 16), X.mat('#a8822c', 'shiny')); dome.scale.y = 1.2; head.add(dome);
  for (let i = 0; i < 12; i++) { const r = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), X.mat('#5a4a2a', 'shiny')); const a = i / 12 * Math.PI * 2; r.position.set(Math.cos(a) * 3.2, 0.4, Math.sin(a) * 3.2); head.add(r); }
  [-1.2, 1.2].forEach(x => { const e = new T.Mesh(new T.SphereGeometry(0.75, 16, 12), X.mat('#ff3a1a', 'glow')); e.position.set(x, 1.2, 2.7); head.add(e); const p = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), X.mat('#200', 'plain')); p.position.set(x, 1.2, 3.35); head.add(p); });
  const bases = [[-8.6, cz + 5], [8.6, cz + 5], [-8.6, cz - 5], [8.6, cz - 5], [0, cz - 12.5]];
  const TG = new T.CylinderGeometry(0.28, 0.65, 1, 12); TG.translate(0, 0.5, 0); TG.rotateX(Math.PI / 2);
  const tents = bases.map((b, i) => {
    const g = new T.Group(); W.root.add(g);
    const mesh = new T.Mesh(TG, X.mat('#8a6a32', 'shiny').clone()); mesh.castShadow = true; g.add(mesh);
    const rings = []; for (let k = 1; k < 6; k++) { const r = new T.Mesh(new T.TorusGeometry(0.5 - k * 0.04, 0.06, 6, 14), X.mat('#c8a040', 'shiny')); g.add(r); rings.push(r); }
    return { base: V(b[0], -1.2, b[1]), tip: V(b[0], 5, b[1]), state: 'idle', t: rnd(0, 2), mesh, rings, g, target: null, disc: null, sway: rnd(0, 6) };
  });
  const k = { name: 'The Clockwork Kraken', hp: 7, maxHp: 7, t: 0, next: 2, dying: 0 };
  function place(tn) {
    const d = tn.tip.clone().sub(tn.base), len = d.length();
    tn.mesh.position.copy(tn.base); tn.mesh.scale.set(1, 1, len); tn.mesh.lookAt(tn.tip);
    tn.rings.forEach((r, i) => { r.position.copy(tn.base).lerp(tn.tip, (i + 1) / 6); r.lookAt(tn.tip); });
  }
  function hitT(tn) {
    if (tn.state !== 'stuck') return false;
    k.hp--; tn.state = 'retract'; tn.t = 0; X.sfx('hit'); X.sfx('clank');
    W.debris(tn.tip.clone(), ['#8a6a32', '#c8a040'], 8);
    W.studBurst(tn.tip.clone().setY(y0 + 0.5), 300);
    if (k.hp <= 0) { k.dying = 2.2; X.sfx('roar'); }
    return true;
  }
  k.update = function (dt, p) {
    k.t += dt;
    head.position.y = -2.4 + Math.sin(k.t * 1.3) * 0.4 - (k.dying ? (2.2 - k.dying) * 3 : 0);
    head.rotation.y = Math.sin(k.t * 0.5) * 0.15;
    if (k.dying) {
      k.dying -= dt;
      tents.forEach(tn => { tn.tip.lerp(tn.base, dt * 2); place(tn); });
      if (Math.random() < 0.3) W.puff(V(rnd(-4, 4), 0, cz - 18 + rnd(-3, 3)), 0xffffff, 1.2, 1);
      if (k.dying <= 0) { tents.forEach(tn => W.root.remove(tn.g)); W.root.remove(head); bigFinish(V(0, y0 + 1, cz - 6), 5000, ['#8a6a32', '#c8a040', '#ff3a1a']); X.G.bossDefeated(); }
      return;
    }
    k.next -= dt;
    if (k.next <= 0) {
      const idle = tents.filter(t => t.state === 'idle');
      if (idle.length) {
        idle.sort((a, b) => a.base.distanceTo(p.pos) - b.base.distanceTo(p.pos));
        const tn = idle[Math.random() < 0.7 ? 0 : Math.floor(Math.random() * idle.length)];
        tn.state = 'warn'; tn.t = 0;
        tn.target = V(X.clamp(p.pos.x, -6.5, 6.5), y0 + 0.5, X.clamp(p.pos.z, cz - 10, cz + 10));
        tn.disc = warnDisc(tn.target.x, y0, tn.target.z, 1.7);
      }
      k.next = 1.4 + k.hp * 0.2;
    }
    tents.forEach(tn => {
      tn.t += dt;
      const up = tn.base.clone().add(V(Math.sin(k.t + tn.sway) * 1.2, 6.5, Math.cos(k.t * 0.8 + tn.sway) * 1.2));
      if (tn.state === 'idle') { tn.tip.lerp(up, dt * 3); }
      else if (tn.state === 'warn') {
        const over = tn.target.clone().add(V(0, 6, 0));
        tn.tip.lerp(over, dt * 4);
        if (tn.disc) tn.disc.material.opacity = 0.3 + Math.sin(tn.t * 20) * 0.2;
        if (tn.t > 1.3) { tn.state = 'slam'; tn.t = 0; }
      } else if (tn.state === 'slam') {
        tn.tip.lerp(tn.target, Math.min(1, dt * 25));
        if (tn.t > 0.12) {
          tn.state = 'stuck'; tn.t = 0; X.sfx('boom'); X.G.shake = 0.35;
          if (tn.disc) { W.root.remove(tn.disc); tn.disc = null; }
          if (!p.dead && Math.hypot(p.pos.x - tn.target.x, p.pos.z - tn.target.z) < 1.8) X.G.hurtPlayer(1, tn.target);
          for (let i = 0; i < 6; i++) W.puff(tn.target.clone(), 0xcfe8ff, 0.7, 0.6, V(rnd(-3, 3), rnd(1, 3), rnd(-3, 3)));
          tn.mesh.material.emissive.setHex(0x886600);
        }
      } else if (tn.state === 'stuck') {
        tn.mesh.material.emissiveIntensity = 0.5 + Math.sin(tn.t * 12) * 0.5;
        if (tn.t > 2.8) { tn.state = 'retract'; tn.t = 0; }
      } else if (tn.state === 'retract') {
        tn.mesh.material.emissive.setHex(0);
        tn.tip.lerp(up, dt * 4);
        if (tn.t > 0.8) { tn.state = 'idle'; tn.t = 0; }
      }
      place(tn);
    });
  };
  k.hitMelee = function (a, reach) {
    for (const tn of tents) if (tn.state === 'stuck' && segDist2D(a.pos.x, a.pos.z, tn.base.x, tn.base.z, tn.tip.x, tn.tip.z) < reach + 0.5) return hitT(tn);
    return false;
  };
  k.hitShot = function (s) {
    for (const tn of tents) if (tn.state === 'stuck' && segDist2D(s.pos.x, s.pos.z, tn.base.x, tn.base.z, tn.tip.x, tn.tip.z) < 0.7 && s.pos.y < y0 + 2.5) return hitT(tn);
    return false;
  };
  k.aimPoints = () => tents.filter(t => t.state === 'stuck').map(t => t.tip.clone().lerp(t.base, 0.15));
  tents.forEach(place);
  X.G.message('When a tentacle slams down and glows, <b>hit it</b>!', 4);
  return k;
};

/* ================= Mr. Hyde on the loose (level 3) ================= */
B.hyde = function (o) {
  const cz = o.z, xr = o.xr || 8.5, z1 = cz + (o.zr || 13), z2 = cz - (o.zr || 13);
  const f = X.makeFig('hyde'); f.root.scale.setScalar(2.1); f.root.position.set(0, 0, cz - 6); W.root.add(f.root);
  const st = stars(f.root, 1.7);
  const pillarsAt = o.pillars || [[-4.5, cz + 6], [4.5, cz + 6], [-4.5, cz - 6], [4.5, cz - 6]];
  const pillars = pillarsAt.map(p => ({ x: p[0], z: p[1], up: false, t: 0, b: null }));
  function raise(pl) {
    pl.b = W.box(pl.x, 0, pl.z, 1.4, 4, 1.4, '#cfc6b4');
    pl.up = true; W.sparkle(V(pl.x, 1, pl.z), 0xffffff, 8);
  }
  pillars.forEach(raise);
  const h = { name: 'Mr. Hyde, the Beast of Paris', hp: 4, maxHp: 4, state: 'intro', t: 0, dir: V(), pos: f.root.position, yaw: 0, hitOnce: false, told: false, dying: 0 };
  h.update = function (dt, p) {
    h.t += dt;
    pillars.forEach(pl => { if (!pl.up) { pl.t -= dt; if (pl.t <= 0) raise(pl); } });
    const toP = V(p.pos.x - h.pos.x, 0, p.pos.z - h.pos.z);
    let speed = 0, anim = {};
    if (h.dying) {
      h.dying -= dt;
      const s = Math.max(1, 2.1 * h.dying / 1.5 + 1 * (1 - h.dying / 1.5)); f.root.scale.setScalar(s);
      if (Math.random() < 0.5) W.puff(V(h.pos.x + rnd(-1, 1), rnd(0.5, 3), h.pos.z + rnd(-1, 1)), 0x7aff5a, 0.7, 0.7);
      if (h.dying <= 0) {
        W.root.remove(f.root);
        const j = X.makeFig('jekyll'); j.root.position.copy(h.pos); j.root.rotation.y = h.yaw; W.root.add(j.root); h.jekyll = j;
        bigFinish(V(h.pos.x, 1, h.pos.z), 5000, ['#5d5d66', '#b9a98e']);
        X.G.bossDefeated();
      }
      X.animFig(f, { stun: true }, dt);
      return;
    }
    if (h.jekyll) return;
    switch (h.state) {
      case 'intro': if (h.t > 1.2) { h.state = 'roar'; h.t = 0; } break;
      case 'roar':
        h.yaw = Math.atan2(toP.x, toP.z);
        if (h.t < 0.05) { X.sfx('roar'); X.G.shake = 0.4; }
        anim.cheer = true;
        if (h.t > 1.1) { h.state = 'charge'; h.t = 0; h.dir.copy(toP).normalize(); h.hitOnce = false; }
        break;
      case 'charge': {
        speed = 13; h.yaw = Math.atan2(h.dir.x, h.dir.z);
        h.pos.x += h.dir.x * speed * dt; h.pos.z += h.dir.z * speed * dt;
        if (Math.random() < 0.5) W.puff(V(h.pos.x, 0.2, h.pos.z), 0xb8ae9a, 0.6, 0.5);
        for (const pl of pillars) if (pl.up && Math.abs(h.pos.x - pl.x) < 1.6 && Math.abs(h.pos.z - pl.z) < 1.6) {
          pl.up = false; pl.t = 6; pl.b.solid.on = false; W.root.remove(pl.b.mesh);
          W.debris(V(pl.x, 2, pl.z), ['#cfc6b4', '#9a9282'], 18, 1.4); X.sfx('break'); X.sfx('boom'); X.G.shake = 0.6;
          h.state = 'stun'; h.t = 0; st.visible = true;
          X.G.message('Hyde is dazed. <b>Hit him now!</b>', 2);
          break;
        }
        if (h.state !== 'charge') break;
        if (h.pos.x < -xr || h.pos.x > xr || h.pos.z > z1 || h.pos.z < z2 || h.t > 2.2) {
          h.pos.x = X.clamp(h.pos.x, -xr, xr); h.pos.z = X.clamp(h.pos.z, z2, z1);
          h.state = 'recover'; h.t = 0; X.sfx('clank'); X.G.shake = 0.3;
        }
        if (!h.hitOnce && !p.dead && Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) < 1.5 && p.pos.y < 2.5) { h.hitOnce = true; X.G.hurtPlayer(1, h.pos); }
        break;
      }
      case 'recover': if (h.t > 0.9) { h.state = 'roar'; h.t = 0; } break;
      case 'stun': anim.stun = true; if (h.t > 3.4) { st.visible = false; h.state = 'roar'; h.t = 0; } break;
      case 'hurt': anim.stun = true; if (h.t > 0.7) { st.visible = false; h.state = 'roar'; h.t = 0; } break;
    }
    st.rotation.y += dt * 5;
    f.root.rotation.y += ((h.yaw - f.root.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 10);
    anim.speed = speed; anim.big = true;
    X.animFig(f, anim, dt);
    X.tintFig(f, h.state === 'hurt' ? 0xff2020 : 0, h.state === 'hurt' ? 0.6 : 0);
  };
  function hurt(from) {
    if (h.state !== 'stun') {
      if (!h.told) { h.told = true; X.G.message('Too strong to hurt! Dodge his charge so he <b>slams into a pillar</b>.', 3.5); }
      X.sfx('clank'); return false;
    }
    h.hp--; h.state = 'hurt'; h.t = 0; X.sfx('hit'); X.sfx('roar');
    W.studBurst(V(h.pos.x, 2, h.pos.z), 500);
    if (h.hp <= 0) { h.dying = 1.5; st.visible = false; }
    return true;
  }
  h.hitMelee = function (a, reach) { if (h.jekyll || h.dying) return false; if (Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) < reach + 1) return hurt(a.pos); return false; };
  h.hitShot = function (s) { if (h.jekyll || h.dying) return false; if (Math.hypot(s.pos.x - h.pos.x, s.pos.z - h.pos.z) < 1.1 && s.pos.y < 4) { hurt(s.pos); return true; } return false; };
  h.aimPoints = () => (h.jekyll || h.dying) ? [] : [V(h.pos.x, 2.2, h.pos.z)];
  return h;
};

/* ================= Colonel Moran on the balcony (level 4) ================= */
B.moran = function (o) {
  const bz = o.z, by = o.y || 4, xs = o.xs || [-5, 0, 5];
  const f = X.makeFig('moran'); f.root.position.set(0, by, bz); W.root.add(f.root);
  const st = stars(f.root, 1.7);
  const laser = new T.Line(new T.BufferGeometry().setFromPoints([V(), V()]), new T.LineBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.7 }));
  W.root.add(laser); laser.visible = false;
  const chans = xs.map((x, i) => {
    const g = new T.Group(); g.position.set(x, by + 4.2, bz); W.root.add(g);
    const ring = new T.Mesh(new T.TorusGeometry(0.9, 0.1, 8, 20), X.mat('#d4a017', 'shiny')); ring.rotation.x = Math.PI / 2; g.add(ring);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const c = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.3, 6), X.mat('#fff8e0')); c.position.set(Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9); g.add(c); const fl = new T.Mesh(new T.SphereGeometry(0.06, 6, 4), X.mat('#ffb030', 'glow')); fl.position.set(Math.cos(a) * 0.9, 0.4, Math.sin(a) * 0.9); g.add(fl); }
    const crystal = new T.Mesh(new T.OctahedronGeometry(0.35), X.mat('#cfefff', 'shiny')); crystal.position.y = -0.4; g.add(crystal);
    const chain = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 3, 6), X.mat('#555', 'shiny')); chain.position.set(x, by + 6.5, bz); W.root.add(chain);
    const ch = { g, x, chain, state: 'hung', vy: 0, t: 0 };
    ch.target = W.target(x, by + 2.9, bz + 0.6, null, { noHint: true, onHit: () => { ch.state = 'fall'; ch.vy = 0; chain.visible = false; X.sfx('chain'); } });
    return ch;
  });
  const hintI = W.hintIcon(0, by + 1, bz + 2, 'quatermain');
  const m = { name: 'Colonel Moran, the Sharpshooter', hp: 3, maxHp: 3, state: 'aim', t: 0, at: 1, goal: 1, cycles: 0, pos: f.root.position, lock: null, dying: 0 };
  m.update = function (dt, p) {
    m.t += dt;
    st.rotation.y += dt * 5;
    chans.forEach(ch => {
      if (ch.state === 'fall') {
        ch.vy -= 25 * dt; ch.g.position.y += ch.vy * dt;
        if (ch.g.position.y <= by + 0.5) {
          ch.state = 'gone'; ch.t = 7; ch.g.visible = false; X.sfx('break'); X.G.shake = 0.5;
          W.debris(V(ch.x, by + 0.6, bz), ['#d4a017', '#cfefff', '#fff8e0'], 16, 1.2);
          if (!m.dying && Math.abs(m.pos.x - ch.x) < 1.7) hitMoran();
          else X.G.message('Missed him! Wait until Moran stands right <b>under</b> a chandelier.', 2.5);
        }
      } else if (ch.state === 'gone') {
        ch.t -= dt;
        if (ch.t <= 0) { ch.state = 'hung'; ch.g.visible = true; ch.g.position.y = by + 4.2; ch.chain.visible = true; ch.target.reset(); }
      }
    });
    if (m.dying) {
      m.dying -= dt; f.root.rotation.z = Math.min(1.5, f.root.rotation.z + dt * 2); laser.visible = false;
      if (m.dying <= 0) { bigFinish(V(m.pos.x, by + 1, bz), 5000, ['#5e5232', '#3d3524']); X.G.bossDefeated(); m.dying = 0; m.done = true; hintI.hide(); }
      return;
    }
    if (m.done) return;
    let anim = { aim: false, speed: 0 };
    const tx = xs[m.goal];
    if (m.state === 'walk') {
      const d = tx - m.pos.x; const s = Math.sign(d) * Math.min(Math.abs(d), dt * 2.4);
      m.pos.x += s; anim.speed = 2.4; f.root.rotation.y = d > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (Math.abs(d) < 0.02) { m.at = m.goal; m.state = 'aim'; m.t = 0; }
    } else if (m.state === 'aim') {
      anim.aim = true;
      const from = V(m.pos.x, by + 1.2, bz + 0.4);
      if (m.t < 1.6 || !m.lock) m.lock = V(p.pos.x, p.pos.y + 0.8, p.pos.z);
      f.root.rotation.y = Math.atan2(m.lock.x - m.pos.x, m.lock.z - bz);
      laser.visible = true; laser.geometry.setFromPoints([from, m.lock]);
      laser.material.opacity = m.t > 1.6 ? (Math.floor(m.t * 16) % 2 ? 1 : 0.2) : 0.5;
      if (m.t > 2.2) {
        laser.visible = false; X.sfx('gun');
        W.shot(from, m.lock.clone().add(m.lock.clone().sub(from).normalize().multiplyScalar(4)), { owner: 'enemy', speed: 30, color: 0xff4020, trail: 0xff8040 });
        m.cycles++; m.t = 0;
        if (m.cycles >= 2) { m.cycles = 0; let g; do { g = Math.floor(Math.random() * xs.length); } while (g === m.at); m.goal = g; m.state = 'walk'; }
      }
    } else if (m.state === 'stun') {
      anim.stun = true; laser.visible = false;
      if (m.t > 2.2) { st.visible = false; m.state = 'aim'; m.t = 0; }
    }
    hintI.sp.position.x = hintI.ring.position.x = m.pos.x;
    X.animFig(f, anim, dt);
  };
  function hitMoran() {
    m.hp--; X.sfx('hit'); m.state = 'stun'; m.t = 0; st.visible = true; laser.visible = false;
    W.studBurst(V(m.pos.x, by + 1, bz + 1), 600);
    if (m.hp <= 0) { m.dying = 1.6; st.visible = false; X.sfx('roar'); return; }
    X.G.message('Direct hit! Moran calls for help!', 2);
    [[-4, bz + 12], [4, bz + 12]].forEach(s => { const e = W.enemy(m.hp === 1 ? 'rifleman' : 'constable', s[0], s[1], { y: 2, awake: true }); W.sparkle(e.pos, 0xffdd88, 8); });
  }
  m.hitMelee = function (a, reach) { if (m.dying || m.done) return false; if (Math.hypot(a.pos.x - m.pos.x, a.pos.z - bz) < reach + 0.6 && Math.abs(a.pos.y - by) < 1.5 && m.state !== 'stun') { hitMoran(); return true; } return false; };
  m.aimPoints = function () {
    if (m.dying || m.done) return [];
    let best = null, bd = 99;
    chans.forEach(ch => { if (ch.state === 'hung') { const d = Math.abs(ch.x - xs[m.state === 'walk' ? m.goal : m.at]); if (d < bd) { bd = d; best = ch; } } });
    return best ? [best.target.pos()] : [];
  };
  X.G.message('Shoot a chandelier chain when Moran stands <b>under</b> it!', 4);
  return m;
};

/* ================= The Clockwork Colossus (level 5) ================= */
B.colossus = function (o) {
  const cz = o.z, xr = o.xr || 5;
  const root = new T.Group(); root.position.set(0, 0, cz); W.root.add(root);
  const body = new T.Group(); root.add(body);
  const brass = '#b8902c', dark = '#4a3a2a', iron = '#5a5a66';
  const bx = (p, w, h, d, c, x, y, z) => { const m = new T.Mesh(X.brickGeo(w, h, d), X.brickMats(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const legL = new T.Group(), legR = new T.Group(); legL.position.set(-2, 0, 0); legR.position.set(2, 0, 0); root.add(legL, legR);
  [legL, legR].forEach(l => { bx(l, 1.6, 4.2, 1.8, iron, 0, 2.1, 0); bx(l, 2.2, 0.6, 2.6, dark, 0, 0.3, 0.2); bx(l, 1.8, 0.8, 1.8, brass, 0, 3, 0); });
  bx(body, 6, 3.8, 3.2, brass, 0, 6.1, 0);
  bx(body, 6.4, 0.5, 3.4, dark, 0, 4.4, 0);
  bx(body, 1.2, 2.4, 1, iron, -3.6, 6.4, 0.3); bx(body, 1.2, 2.4, 1, iron, 3.6, 6.4, 0.3);
  const cannon = []; [-3.6, 3.6].forEach(x => { const c = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 2, 12), X.mat('#2a2a2a', 'shiny')); c.rotation.x = Math.PI / 2; c.position.set(x, 5.2, 1.2); body.add(c); cannon.push(c); });
  for (let i = 0; i < 3; i++) { const s = new T.Mesh(new T.CylinderGeometry(0.25, 0.3, 1.6, 10), X.mat(dark, 'shiny')); s.position.set(-1.5 + i * 1.5, 8.6, -1); body.add(s); }
  const dome = new T.Mesh(new T.SphereGeometry(1.3, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), X.mat('#bfe6ff', 'glass')); dome.position.set(0, 8, 0.4); body.add(dome);
  const mor = X.makeFig('moriarty'); mor.root.position.set(0, 7.9, 0.4); body.add(mor.root);
  // boiler: hidden behind a plate until the Colossus kneels
  const boiler = bx(body, 2.2, 1.6, 0.5, '#9a9aa6', 0, 5.6, 1.7); boiler.material = X.brickMats('#9a9aa6', true, 'crack');
  const plate = bx(body, 2.6, 2, 0.4, '#d4a017', 0, 5.6, 1.95);
  const gears = [];
  [[-1.8, 7, 1.65], [1.8, 7, 1.65], [0, 7.4, 1.65]].forEach((p, i) => {
    const t = W.target(p[0], p[1], p[2], null, { parent: body, noHint: true, r: 1.0, onHit: () => { gears.push(i); c.hp--; X.sfx('boom'); W.debris(t.pos(), ['#d4a017', '#ff8a20'], 10, 1.2); t.g.visible = false; W.studBurst(t.pos().setY(2), 400); if (gears.length >= 3) phase2(); } });
    t.g.scale.setScalar(1.5);
  });
  const ring = W.ring(0, 1.6, 1, null, { parent: legR, noHint: true, onPull: () => kneel() });
  ring.g.visible = false;
  const hintQ = W.hintIcon(0, 10.5, cz + 2, 'quatermain'), hintN = W.hintIcon(0, 4, cz + 2, 'nemo'), hintJ = W.hintIcon(0, 6, cz + 3, 'jekyll');
  hintN.hide(); hintJ.hide();
  const solids = [W.addSolid(0, 0, 0, 0, 0, 0), W.addSolid(0, 0, 0, 0, 0, 0)];
  const c = { name: 'Professor Moriarty and the Clockwork Colossus', hp: 7, maxHp: 7, t: 0, phase: 1, mortar: 2, wave: 4, kneelT: 0, boilerHp: 3, pulled: false, drops: [], waves: [], dying: 0, x: 0, dir: 1, bodyY: 0 };
  function phase2() {
    c.phase = 2; ring.g.visible = true; ring.done = false; hintQ.hide(); hintN.on = true; hintN.sp.visible = hintN.ring.visible = true;
    X.G.message("The gears are smashed! Now hook the Colossus's <b>leg</b> with Nemo's harpoon!", 4);
    [[-6, cz + 12], [6, cz + 12]].forEach(s => W.enemy('constable', s[0], s[1], { y: 2, awake: true }));
  }
  function kneel() {
    if (c.phase !== 2) return;
    if (!c.pulled) { c.pulled = true; c.hp--; }
    c.phase = 3; c.kneelT = 10; X.sfx('boom'); X.G.shake = 0.8;
    hintN.hide(); hintJ.on = true; hintJ.sp.visible = hintJ.ring.visible = true;
    plate.visible = false;
    X.G.message('It fell to its knees! <b>Mr. Hyde</b>, smash the cracked boiler!', 4);
  }
  function stand() {
    c.phase = 2; ring.done = false; ring.g.visible = true; plate.visible = true;
    hintJ.hide(); hintN.on = true; hintN.sp.visible = hintN.ring.visible = true;
    X.G.message('It got back up! Hook its leg again!', 3);
  }
  function boilerPos() { return boiler.getWorldPosition(V()); }
  c.update = function (dt, p) {
    c.t += dt;
    if (c.dying) {
      c.dying -= dt;
      root.position.x += rnd(-0.1, 0.1); body.rotation.z = Math.sin(c.t * 30) * 0.03;
      if (Math.random() < 0.4) { W.puff(V(root.position.x + rnd(-3, 3), rnd(2, 8), cz + rnd(-1, 1)), 0xff8a20, 1.2, 0.6, null, true); X.sfx('break'); }
      if (c.dying <= 0) {
        W.root.remove(root); solids.forEach(s => s.on = false);
        bigFinish(V(c.x, 3, cz), 10000, [brass, dark, iron, '#d4a017']);
        const mf = X.makeFig('moriarty'); mf.root.position.set(c.x, 0, cz + 3); W.root.add(mf.root); c.mor = mf;
        X.G.bossDefeated();
      }
      return;
    }
    if (c.mor) return;
    // walk side to side unless kneeling
    if (c.phase !== 3) { c.x += c.dir * dt * 1.4; if (Math.abs(c.x) > xr) c.dir *= -1; }
    root.position.x = c.x;
    const step = c.phase === 3 ? 0 : Math.sin(c.t * 2.8);
    legL.position.y = Math.max(0, step) * 0.5; legR.position.y = Math.max(0, -step) * 0.5;
    const targetY = c.phase === 3 ? -3.2 : 0;
    c.bodyY += (targetY - c.bodyY) * Math.min(1, dt * 4); body.position.y = c.bodyY;
    body.rotation.y = Math.atan2(p.pos.x - c.x, p.pos.z - cz) * 0.4;
    mor.armR.rotation.x = -1.5 + Math.sin(c.t * 6) * 0.4;
    // leg solids
    W.syncSolid(solids[0], c.x - 2, 0, cz, 2, 4.4, 2.2); W.syncSolid(solids[1], c.x + 2, 0, cz, 2, 4.4, 2.2);
    // hint icons follow
    [[hintQ, 10.5, 2], [hintN, 4.2, 2.2], [hintJ, 4.6, 3]].forEach(([h, y, dz]) => { h.sp.position.x = h.ring.position.x = c.x + (h === hintN ? 2 : 0); h.sp.position.z = h.ring.position.z = cz + dz; h.base = y; });
    if (c.phase === 3) { c.kneelT -= dt; if (c.kneelT <= 0) stand(); }
    // mortar shells
    c.mortar -= dt;
    if (c.mortar <= 0 && !p.dead) {
      c.mortar = c.phase === 3 ? 3.4 : 2.4;
      const tx = X.clamp(p.pos.x + p.vel.x * 0.5, -9, 9), tz = X.clamp(p.pos.z + p.vel.z * 0.5, cz + 2, cz + 34);
      const ball = new T.Mesh(new T.SphereGeometry(0.45, 12, 10), X.mat('#1a1a1a', 'shiny')); ball.position.set(tx, 16, tz); W.root.add(ball);
      c.drops.push({ ball, disc: warnDisc(tx, 0, tz, 1.8), x: tx, z: tz, t: 1.3 });
      X.sfx('gun'); W.puff(V(c.x + 3.6, 5 + c.bodyY, cz + 2), 0xcccccc, 1, 0.6);
    }
    for (let i = c.drops.length - 1; i >= 0; i--) {
      const d = c.drops[i]; d.t -= dt;
      d.ball.position.y = Math.max(0.4, 0.4 + d.t / 1.3 * 15.6);
      d.disc.material.opacity = 0.3 + Math.sin(d.t * 25) * 0.2;
      if (d.t <= 0) {
        W.root.remove(d.ball); W.root.remove(d.disc); c.drops.splice(i, 1); X.sfx('boom'); X.G.shake = 0.25;
        for (let k = 0; k < 6; k++) W.puff(V(d.x, 0.5, d.z), 0xff8a20, 0.8, 0.5, V(rnd(-3, 3), rnd(1, 4), rnd(-3, 3)), true);
        if (!p.dead && Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 1.8 && p.pos.y < 1.5) X.G.hurtPlayer(1, V(d.x, 0, d.z));
      }
    }
    // stomp shockwaves in phase 2
    if (c.phase === 2) {
      c.wave -= dt;
      if (c.wave <= 0) {
        c.wave = 4.5; X.sfx('boom'); X.G.shake = 0.5;
        const m = new T.Mesh(new T.TorusGeometry(1, 0.12, 6, 48), new T.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.8 }));
        m.rotation.x = Math.PI / 2; m.position.set(c.x, 0.25, cz); W.root.add(m);
        c.waves.push({ m, r: 1, x: c.x, hit: false });
        X.G.message('<b>Jump</b> over the shockwave!', 1.5);
      }
    }
    for (let i = c.waves.length - 1; i >= 0; i--) {
      const w = c.waves[i]; w.r += dt * 9; w.m.scale.set(w.r, w.r, 1); w.m.material.opacity = Math.max(0, 0.8 - w.r / 40);
      const d = Math.hypot(p.pos.x - w.x, p.pos.z - cz);
      if (!w.hit && Math.abs(d - w.r) < 0.6 && p.pos.y < 0.6 && !p.dead) { w.hit = true; X.G.hurtPlayer(1, V(w.x, 0, cz)); }
      if (w.r > 40) { W.root.remove(w.m); c.waves.splice(i, 1); }
    }
  };
  c.hitMelee = function (a, reach) {
    if (c.phase !== 3 || c.dying || c.mor) return false;
    const bp = boilerPos();
    if (Math.hypot(a.pos.x - bp.x, a.pos.z - bp.z) > reach + 1.2) return false;
    if (a.form !== 'hyde') { if (a.isPlayer) { X.sfx('clank'); X.G.message('Only <b>Mr. Hyde</b> can smash the boiler!', 2); } return false; }
    c.boilerHp--; c.hp--; X.sfx('break'); X.G.shake = 0.4;
    W.debris(bp, ['#9a9aa6', '#ff8a20'], 10, 1.2); W.studBurst(V(bp.x, 1, bp.z + 1), 500);
    if (c.boilerHp <= 0) { c.dying = 2.5; hintJ.hide(); X.sfx('boom'); X.G.message('The boiler is bursting!', 2); }
    return true;
  };
  c.aimPoints = () => [];
  X.G.message("Shoot the three glowing <b>gears</b> on the Colossus's chest!", 4);
  return c;
};
})(window.XB);
