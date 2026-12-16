/* Sunclaw Squad: the boss fights. A charging duel (Bosun Bristle, Captain Ratchet) and a villain up high who gets lanterns dropped on them (Ratchet's crow's nest, Countess Nocturna). */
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

/* ================= A charging duel: the boss charges; dodge so they crash into a pillar, then hit them ================= */
B.duel = function (o) {
  const cz = o.z, xr = o.xr || 8.5, z1 = cz + (o.zr || 13), z2 = cz - (o.zr || 13);
  const f = X.makeFig(o.fig || 'bristle'); const SC = o.scale || 1.5; f.root.scale.setScalar(SC); f.root.position.set(0, 0, cz - 6); W.root.add(f.root);
  const st = stars(f.root, 1.7);
  const pillarsAt = o.pillars || [[-4.5, cz + 6], [4.5, cz + 6], [-4.5, cz - 6], [4.5, cz - 6]];
  const pillars = pillarsAt.map(p => ({ x: p[0], z: p[1], up: false, t: 0, b: null }));
  function raise(pl) {
    pl.b = W.box(pl.x, 0, pl.z, 1.4, 4, 1.4, o.pillarColor || '#cfc6b4');
    pl.up = true; W.sparkle(V(pl.x, 1, pl.z), 0xffffff, 8);
  }
  pillars.forEach(raise);
  const h = { name: o.name || 'Bosun Bristle', hp: o.hp || 4, maxHp: o.hp || 4, state: 'intro', t: 0, dir: V(), pos: f.root.position, yaw: 0, hitOnce: false, told: false, dying: 0 };
  h.update = function (dt, p) {
    h.t += dt;
    pillars.forEach(pl => { if (!pl.up) { pl.t -= dt; if (pl.t <= 0) raise(pl); } });
    const toP = V(p.pos.x - h.pos.x, 0, p.pos.z - h.pos.z);
    let speed = 0, anim = {};
    if (h.dying) {
      h.dying -= dt;
      f.root.rotation.z = Math.min(1.4, f.root.rotation.z + dt * 1.2);
      if (h.dying <= 0) {
        W.root.remove(f.root); h.jekyll = true;
        bigFinish(V(h.pos.x, 1, h.pos.z), 5000, [f.def.torso, f.def.legs, f.def.hat.color]);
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
        if (h.t < 0.05) { X.sfx('sword'); }
        anim.aim = true;
        if (h.t > 1.1) { h.state = 'charge'; h.t = 0; h.dir.copy(toP).normalize(); h.hitOnce = false; }
        break;
      case 'charge': {
        speed = o.speed || 12; h.yaw = Math.atan2(h.dir.x, h.dir.z);
        h.pos.x += h.dir.x * speed * dt; h.pos.z += h.dir.z * speed * dt;
        if (Math.random() < 0.5) W.puff(V(h.pos.x, 0.2, h.pos.z), 0xd8ccb0, 0.5, 0.5);
        anim.attack = 0.5;
        for (const pl of pillars) if (pl.up && Math.abs(h.pos.x - pl.x) < 1.6 && Math.abs(h.pos.z - pl.z) < 1.6) {
          pl.up = false; pl.t = 6; pl.b.solid.on = false; W.root.remove(pl.b.mesh);
          W.debris(V(pl.x, 2, pl.z), [o.pillarColor || '#cfc6b4', '#9a9282'], 18, 1.4); X.sfx('break'); X.sfx('clank'); X.G.shake = 0.5;
          h.state = 'stun'; h.t = 0; st.visible = true;
          X.G.message(o.stuckMsg || `${f.def.short} is stuck in the pillar! <b>Hit now!</b>`, 2);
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
    anim.speed = speed;
    X.animFig(f, anim, dt);
    X.tintFig(f, h.state === 'hurt' ? 0xff2020 : 0, h.state === 'hurt' ? 0.6 : 0);
  };
  function hurt(from) {
    if (h.state !== 'stun') {
      if (!h.told) { h.told = true; X.G.message(`${f.def.short} blocks every blow! Dodge the charge so they <b>crash into a pillar</b>.`, 3.5); }
      X.sfx('clank'); return false;
    }
    h.hp--; h.state = 'hurt'; h.t = 0; X.sfx('hit');
    W.studBurst(V(h.pos.x, 2, h.pos.z), 500);
    if (h.hp <= 0) { h.dying = 1.5; st.visible = false; X.sfx('die'); }
    return true;
  }
  h.hitMelee = function (a, reach) { if (h.jekyll || h.dying) return false; if (Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) < reach + 1) return hurt(a.pos); return false; };
  h.hitShot = function (s) { if (h.jekyll || h.dying) return false; if (Math.hypot(s.pos.x - h.pos.x, s.pos.z - h.pos.z) < 1.1 && s.pos.y < 4) { hurt(s.pos); return true; } return false; };
  h.aimPoints = () => (h.jekyll || h.dying) ? [] : [V(h.pos.x, 1.6, h.pos.z)];
  X.G.message(o.intro || 'Dodge the charge so they <b>crash into a pillar</b>, then hit them!', 4);
  return h;
};

/* ================= A boss up on a high deck: sling the hanging lanterns' chains when the boss stands under one ================= */
B.gallery = function (o) {
  const bz = o.z, by = o.y || 4, xs = o.xs || [-5, 0, 5];
  const f = X.makeFig(o.fig || 'ratchet'); f.root.position.set(0, by, bz); W.root.add(f.root);
  const st = stars(f.root, 1.7);
  const laser = new T.Line(new T.BufferGeometry().setFromPoints([V(), V()]), new T.LineBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.7 }));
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
  const hintI = W.hintIcon(0, by + 1, bz + 2, 'tansy');
  const m = { name: o.name || 'Captain Ratchet', hp: 3, maxHp: 3, state: 'aim', t: 0, at: 1, goal: 1, cycles: 0, pos: f.root.position, lock: null, dying: 0 };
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
          else X.G.message(`Missed! Wait until ${f.def.short} stands right <b>under</b> a lantern.`, 2.5);
        }
      } else if (ch.state === 'gone') {
        ch.t -= dt;
        if (ch.t <= 0) { ch.state = 'hung'; ch.g.visible = true; ch.g.position.y = by + 4.2; ch.chain.visible = true; ch.target.reset(); }
      }
    });
    if (m.dying) {
      m.dying -= dt; f.root.rotation.z = Math.min(1.5, f.root.rotation.z + dt * 2); laser.visible = false;
      if (m.dying <= 0) { bigFinish(V(m.pos.x, by + 1, bz), 5000, [f.def.torso, f.def.legs]); W.root.remove(f.root); X.G.bossDefeated(); m.dying = 0; m.done = true; hintI.hide(); }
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
        laser.visible = false; X.sfx('whoosh');
        W.shot(from, m.lock.clone().add(m.lock.clone().sub(from).normalize().multiplyScalar(4)), { owner: 'enemy', speed: 24, color: o.shotColor || 0xd4a017, trail: o.trail || 0xffe080, size: 1.6 });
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
    if (m.hp <= 0) { m.dying = 1.6; st.visible = false; X.sfx('clank'); return; }
    X.G.message(o.hitMsg || `Direct hit! ${f.def.short} calls for help!`, 2);
    [[-4, bz + 12], [4, bz + 12]].forEach(s => { const e = W.enemy(m.hp === 1 ? (o.helper2 || 'archer') : (o.helper || 'guard'), s[0], s[1], { y: 2, awake: true }); W.sparkle(e.pos, 0xffdd88, 8); });
  }
  m.hitMelee = function (a, reach) { if (m.dying || m.done) return false; if (Math.hypot(a.pos.x - m.pos.x, a.pos.z - bz) < reach + 0.6 && Math.abs(a.pos.y - by) < 1.5 && m.state !== 'stun') { hitMoran(); return true; } return false; };
  m.aimPoints = function () {
    if (m.dying || m.done) return [];
    let best = null, bd = 99;
    chans.forEach(ch => { if (ch.state === 'hung') { const d = Math.abs(ch.x - xs[m.state === 'walk' ? m.goal : m.at]); if (d < bd) { bd = d; best = ch; } } });
    return best ? [best.target.pos()] : [];
  };
  X.G.message(o.intro || `${f.def.short} is throwing things! Sling a lantern chain when they stand <b>under</b> it!`, 4);
  return m;
};

})(window.XB);
