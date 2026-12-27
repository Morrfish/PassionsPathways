/* Bosses that live in the grid world. Each one needs both heroes: one stuns it, the other lands the hit. */
(function () {
  "use strict";
  const R = window.R, T = window.THREE, G = R.G, G3 = R.G3;
  function bar(name, hp, max) { let s = ""; for (let i = 0; i < max; i++) s += i < hp ? "●" : "○"; G.center(name + "<br><b>" + s + "</b>"); }
  function nearest(W, x, z, pref) { let best = null, bd = 1e9; W.hs.forEach(h => { if (h.out > 0) return; let d = Math.hypot(h.x - x, h.z - z); if (pref === h.i) d *= 0.5; if (d < bd) { bd = d; best = h; } }); return best; }
  function flash(o, t) { o.visible = R.reduced || t <= 0 || Math.floor(t * 14) % 2 === 0; }

  /* Chapter 1: the Giant Eraser. It charges in a straight line. Rick draws a box in its way: it bonks and is
     dizzy. Then Uncle Courtnee (space knight) slashes its belt buckle. */
  R.bosses.eraser = function (W, at) {
    const m = G3.prop("eraserboss", 0.85), aL = G3.part(m, "eraserboss_armL"), aR = G3.part(m, "eraserboss_armR");
    const B = { x: at[0], z: at[1], y: W.ground(at[0], at[1]), hp: 5, max: 5, st: "walk", t: 3, dx: 0, dz: 1, hitT: 0, told: 0, face: 0 };
    m.position.set(B.x, B.y, B.z); W.scene.add(m);
    const sh = G3.shadow(2); W.scene.add(sh);
    const lane = new T.Mesh(new T.PlaneGeometry(3, 30), new T.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.3, depthWrite: false })); lane.rotation.x = -Math.PI / 2; lane.visible = false; W.scene.add(lane);
    G.hint("The Giant Eraser charges in a straight line. Rick: draw a BOX in its way. Then Courtnee: slash it while it is dizzy!", "boss-eraser", 9);
    B.update = function (dt) {
      if (B.hp <= 0) { m.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.5)); m.rotation.y += dt * 8; return; }
      B.t -= dt; B.hitT -= dt; flash(m, B.hitT);
      const tgt = nearest(W, B.x, B.z, 0);
      if (B.st === "walk") {
        if (tgt) { const d = Math.hypot(tgt.x - B.x, tgt.z - B.z) || 1; if (d > 5) { B.x += (tgt.x - B.x) / d * 1.6 * dt; B.z += (tgt.z - B.z) / d * 1.6 * dt; } B.face = Math.atan2(tgt.x - B.x, tgt.z - B.z); }
        if (B.t <= 0 && tgt) { const ax = tgt.x - B.x, az = tgt.z - B.z; if (Math.abs(ax) > Math.abs(az)) { B.dx = Math.sign(ax); B.dz = 0; } else { B.dx = 0; B.dz = Math.sign(az); } B.st = "wind"; B.t = 1.5; B.face = Math.atan2(B.dx, B.dz); R.sfx("bad"); }
      } else if (B.st === "wind") {
        lane.visible = true; lane.position.set(B.x + B.dx * 15, B.y + 0.05, B.z + B.dz * 15); lane.rotation.z = B.dx ? Math.PI / 2 : 0;
        m.position.x = B.x + Math.sin(W.t * 40) * 0.08;
        if (B.t <= 0) { B.st = "charge"; B.t = 2.2; lane.visible = false; }
      } else if (B.st === "charge") {
        const nx = B.x + B.dx * 12 * dt, nz = B.z + B.dz * 12 * dt;
        const box = W.drawn.box.find(b => Math.abs(b.cx * W.CS - nx - B.dx * 1.6) < 2.3 && Math.abs(b.cz * W.CS - nz - B.dz * 1.6) < 2.3);
        if (box) { B.st = "dizzy"; B.t = 5.5; box.until = 0; R.sfx("boom"); W.fx(B.x, B.y + 2, B.z, 0xffd23a, 16); G.toast("Bonk! It is dizzy!"); if (!B.told++) G.hint("Now, Courtnee! Space knight costume, then slash!", "pow-knight", 5); }
        else if (Math.abs(W.ground(nx + B.dx * 2, nz + B.dz * 2) - B.y) > 0.3 || B.t <= 0) { B.st = "walk"; B.t = 2.5; }
        else { B.x = nx; B.z = nz; }
      } else if (B.st === "dizzy") { m.rotation.z = Math.sin(W.t * 6) * 0.12; if (B.t <= 0) { B.st = "walk"; B.t = 2; m.rotation.z = 0; } }
      W.hs.forEach(h => { if (h.out <= 0 && B.st !== "dizzy" && Math.hypot(h.x - B.x, h.z - B.z) < 2.3 && Math.abs(h.y - B.y) < 3) W.hurt(h, B.x, B.z, B.st === "charge" ? 2 : 1); });
      m.position.z = B.z; if (B.st !== "wind") m.position.x = B.x; m.position.y = B.y + (B.st === "charge" ? Math.abs(Math.sin(W.t * 18)) * 0.3 : Math.abs(Math.sin(W.t * 4)) * 0.15);
      let d = B.face - m.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; m.rotation.y += d * Math.min(1, dt * 6);
      if (aL) { aL.rotation.x = B.st === "charge" ? -1.4 : Math.sin(W.t * 4) * 0.4; aR.rotation.x = B.st === "charge" ? -1.4 : -Math.sin(W.t * 4) * 0.4; }
      sh.position.set(B.x, B.y + 0.04, B.z); bar("Giant Eraser", B.hp, B.max);
    };
    B.onSlash = function (h, x, z, rr, strong) {
      if (B.hp <= 0 || Math.hypot(B.x - x, B.z - z) > rr + 2) return;
      if (B.st !== "dizzy") { if (G.human(h.i)) G.hint("It is too bouncy! Rick has to make it bonk into a drawn box first.", "draw-box", 4); return; }
      if (!strong) return;
      B.hp--; B.hitT = 0.6; B.st = "walk"; B.t = 2.2; m.rotation.z = 0; R.sfx("boom"); W.fx(B.x, B.y + 2, B.z, 0xf08ea0, 18); G.ink(h.i, 2);
      if (B.hp <= 0) { G.toast("Rubbed out!"); bar("Giant Eraser", 0, B.max); W.finish(); }
    };
    B.ai = function (h, a, o, dt, go) {
      if (B.st !== "dizzy" && Math.hypot(h.x - B.x, h.z - B.z) < 4.5) { h.near = (h.near || 0) + dt; if (h.near > 1.6) { h.near = 0; W.escape(h, B.x, B.z); } } else h.near = 0;
      if (h.i === 0) {      // computer Rick: draw a box on the charge lane
        const onLane = W.drawn.box.some(b => B.dx ? (b.cz === W.cellOf(B.z) && Math.sign(b.cx - W.cellOf(B.x)) === B.dx) : (b.cx === W.cellOf(B.x) && Math.sign(b.cz - W.cellOf(B.z)) === B.dz));
        if (B.st === "wind" && !onLane && h.cd <= 0) {
          W.setTool(h, "box");
          for (const n of [3, 2, 4]) { const cx = W.cellOf(B.x) + B.dx * n, cz = W.cellOf(B.z) + B.dz * n; if (W.drawThing("box", cx - B.dx, cz - B.dz, [B.dx, B.dz], B.y)) { h.cd = 0.5; h.act = 0.5; R.sfx("draw"); h.face = Math.atan2(B.x - h.x, B.z - h.z); break; } }
        }
        if (Math.hypot(h.x - B.x, h.z - B.z) < 6 && B.st !== "dizzy") { const d = Math.hypot(h.x - B.x, h.z - B.z) || 1; a.x = (h.x - B.x) / d; a.y = (h.z - B.z) / d; return true; }
        return false;
      }
      if (B.st === "dizzy") { W.setTool(h, "knight"); if (go(h, a, B.x, B.z, 3)) { h.face = Math.atan2(B.x - h.x, B.z - h.z); if (h.cd <= 0) a.pb = 1; } return true; }
      if (Math.hypot(h.x - B.x, h.z - B.z) < 6) { const d = Math.hypot(h.x - B.x, h.z - B.z) || 1; a.x = (h.x - B.x) / d + (B.dz ? 0.6 : 0); a.y = (h.z - B.z) / d + (B.dx ? 0.6 : 0); return true; }
      return false;
    };
    return B;
  };
  /* Chapter 2: the Scrap Baron's junk walker. Courtnee bats its junk shots back (space knight slash). Three
     hits and it kneels. Then somebody has to land on the cockpit: Rick's spring, or a fur suit toss. */
  R.bosses.walker = function (W, at) {
    const m = G3.prop("walker", 0.85), lL = G3.part(m, "walker_legL"), lR = G3.part(m, "walker_legR"), body = G3.part(m, "walker_body");
    const B = { x: at[0], z: at[1], y: W.ground(at[0], at[1]), hp: 4, max: 4, st: "walk", t: 2, stag: 0, hitT: 0, cx: at[0], cz: at[1], n: 0 };
    m.position.set(B.x, B.y, B.z); W.scene.add(m); const sh = G3.shadow(2.2); W.scene.add(sh);
    const baron = G3.sprite("boss-baron", 2.6); baron.visible = false; W.scene.add(baron);
    G.hint("The Baron's walker throws junk. Courtnee: bat it back with the space knight slash! When it kneels, bounce onto the cockpit (Rick's spring, or a fur suit toss).", "boss-baron", 10);
    B.update = function (dt) {
      if (B.hp <= 0) { m.rotation.z += dt * 0.6; m.position.y -= dt * 0.8; baron.visible = true; baron.position.set(B.x + 3, B.y, B.z + 2); return; }
      B.t -= dt; B.hitT -= dt; flash(m, B.hitT);
      if (B.st === "walk") {
        B.x = B.cx + Math.sin(W.t * 0.4) * 5; B.z = B.cz + Math.sin(W.t * 0.27) * 1.5;
        if (lL) { lL.rotation.x = Math.sin(W.t * 4) * 0.5; lR.rotation.x = -Math.sin(W.t * 4) * 0.5; } m.position.y = B.y + Math.abs(Math.sin(W.t * 4)) * 0.2;
        if (B.t <= 0) { B.t = 2.4; B.n++; const tg = W.hs[B.n % 2].out > 0 ? W.hs[(B.n + 1) % 2] : W.hs[B.n % 2]; for (let k = -1; k <= 1; k++) { const dx = tg.x - B.x + k * 2.2, dz = tg.z - B.z, d = Math.hypot(dx, dz) || 1; W.shoot(B.x, B.y + 1.2, B.z + 1.5, dx / d * 7.5, dz / d * 7.5, { prop: "junk", scale: 0.45, owner: B, life: 5 }); } R.sfx("shoot"); }
      } else if (B.st === "kneel") {
        m.position.y = B.y - 1.5; if (lL) { lL.rotation.x = 1.0; lR.rotation.x = 1.0; } m.rotation.z = Math.sin(W.t * 5) * 0.04;
        W.hs.forEach(function (h) { if (h.out <= 0 && h.vy < 0 && h.y > B.y + 1.6 && h.y < B.y + 4.5 && Math.hypot(h.x - B.x, h.z - B.z) < 3) { B.hp--; B.hitT = 0.7; B.st = "walk"; B.t = 3; B.stag = 0; m.rotation.z = 0; h.vy = 10; h.kx = (h.x - B.x) * 3; h.kz = 6; R.sfx("boom"); W.fx(B.x, B.y + 3, B.z, 0xffb03a, 20); G.ink(h.i, 2); G.toast("Bonk!"); if (B.hp <= 0) { bar("The Scrap Baron", 0, B.max); W.finish(); } } });
        if (B.t <= 0) { B.st = "walk"; B.t = 2; B.stag = 0; m.rotation.z = 0; }
      }
      if (B.st === "walk") W.hs.forEach(h => { if (h.out <= 0 && Math.hypot(h.x - B.x, h.z - B.z) < 2.2 && h.y < B.y + 1.5) W.hurt(h, B.x, B.z); });
      m.position.x = B.x; m.position.z = B.z; sh.position.set(B.x, B.y + 0.04, B.z);
      bar("The Scrap Baron" + (B.st === "kneel" ? " (kneeling!)" : " · bat back " + B.stag + "/3"), B.hp, B.max);
    };
    B.onShot = function (s) {
      if (B.st !== "walk" || B.hp <= 0 || Math.hypot(s.x - B.x, s.z - B.z) > 2.6) return false;
      B.stag++; B.hitT = 0.3; R.sfx("hit"); W.fx(B.x, B.y + 2.5, B.z, 0xffb03a, 8); if (s.by != null) G.ink(s.by, 1);
      if (B.stag >= 3) { B.st = "kneel"; B.t = 9; G.toast("It kneels! Bounce on the cockpit!"); R.sfx("open"); }
      return true;
    };
    B.ai = function (h, a, o, dt, go) {
      if (h.i === 0 && B.st === "kneel") {
        const sp = W.drawn.spring[0]; W.setTool(h, "spring");
        if (!sp) { const tx = B.x, tz = B.z + 4.2; if (go(h, a, tx, tz, 0.6)) { h.dir = [0, -1]; h.face = Math.PI; if (h.cd <= 0 && h.on) { if (W.drawThing("spring", W.cellOf(h.x), W.cellOf(h.z), [0, -1], h.y)) { h.cd = 0.5; h.act = 0.4; R.sfx("draw"); } } } else if ((h.aiK = (h.aiK || 0) + dt) > 2) { h.aiK = 0; h.x = tx; h.z = tz; } }
        else if (h.on) go(h, a, sp.cx * W.CS, sp.cz * W.CS, 0.1); else { a.y = -1; }
        return true;
      }
      if (h.i === 1 && B.st === "walk") {
        W.setTool(h, "knight"); const s = W.shots.find(q => !q.friend && Math.hypot(q.x - h.x, q.z - h.z) < 3.2);
        if (s) { h.face = Math.atan2(s.x - h.x, s.z - h.z); if (h.cd <= 0) a.pb = 1; return true; }
        const s2 = W.shots.find(q => !q.friend); if (s2) { const d = Math.hypot(s2.x - h.x, s2.z - h.z) || 1; if (d < 9) { a.x = (s2.x - h.x) / d * 0.6; a.y = (s2.z - h.z) / d * 0.6; return true; } }
        if (Math.hypot(h.x - B.x, h.z - B.z) < 6) { a.y = 1; return true; }
      }
      return false;
    };
    return B;
  };

  /* Chapter 3: the Stone Giant. Its two shoulder crystals have to be hit at the same moment:
     Rick's drawn arrows on one, Courtnee's boomerang on the other. */
  R.bosses.giant = function (W, at) {
    const m = G3.prop("giant", 0.8), aL = G3.part(m, "giant_armL"), aR = G3.part(m, "giant_armR"), cr = [G3.part(m, "giant_crystalL"), G3.part(m, "giant_crystalR")];
    const B = { x: at[0], z: at[1], y: W.ground(at[0], at[1]), hp: 3, max: 3, t: 3, lit: [0, 0], hitT: 0, slams: [], cx: at[0] };
    m.position.set(B.x, B.y, B.z); W.scene.add(m);
    const ringGeo = new T.RingGeometry(2.2, 2.8, 24), ringMat = new T.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false });
    const glow = [0, 1].map(function (i) { const g = new T.Mesh(new T.SphereGeometry(1.1, 10, 8), new T.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.7 })); g.visible = false; W.scene.add(g); return g; });
    G.hint("The Stone Giant has two crystals. Hit BOTH at the same moment: Rick's arrows on one, Courtnee's boomerang on the other. Step out of the red rings!", "boss-giant", 10);
    const cpos = i => [B.x + (i ? 1 : -1) * 2.0, B.z + 0.3];
    B.update = function (dt) {
      if (B.hp <= 0) { m.position.y -= dt * 1.2; m.rotation.x = Math.min(0.5, m.rotation.x + dt * 0.3); return; }
      B.t -= dt; B.hitT -= dt; flash(m, B.hitT); B.x = B.cx + Math.sin(W.t * 0.35) * 3; m.position.x = B.x; m.position.y = B.y + Math.abs(Math.sin(W.t * 2)) * 0.1;
      const up = B.t < 1 ? -2.4 : Math.sin(W.t * 2) * 0.15; if (aL) { aL.rotation.x += (up - aL.rotation.x) * dt * 6; aR.rotation.x = aL.rotation.x; }
      if (B.t <= 0) { B.t = 3.6 - (B.max - B.hp) * 0.4; W.hs.forEach(function (h) { if (h.out > 0) return; const r = new T.Mesh(ringGeo, ringMat); r.rotation.x = -Math.PI / 2; r.position.set(h.x, h.y + 0.06, h.z); W.scene.add(r); B.slams.push({ r: r, t: 1.3, x: h.x, z: h.z }); }); R.sfx("bad");
        if (W.foes.length < 2 && Math.random() < 0.6) W.foe("e", B.x + R.rand(-6, 6), B.z + 5); }
      for (let i = B.slams.length - 1; i >= 0; i--) { const s = B.slams[i]; s.t -= dt; s.r.scale.setScalar(1 + Math.sin(s.t * 20) * 0.05); if (s.t <= 0) { W.scene.remove(s.r); B.slams.splice(i, 1); R.sfx("boom"); W.fx(s.x, B.y + 0.5, s.z, 0x8d939c, 12); W.hs.forEach(h => { if (h.out <= 0 && Math.hypot(h.x - s.x, h.z - s.z) < 2.7) W.hurt(h, s.x, s.z); }); } }
      for (let i = 0; i < 2; i++) { B.lit[i] -= dt; const p = cpos(i); glow[i].visible = B.lit[i] > 0; glow[i].position.set(p[0], B.y + 4.1, p[1]); if (cr[i]) cr[i].scale.setScalar(B.lit[i] > 0 ? 1.3 : 1); }
      if (B.lit[0] > 0 && B.lit[1] > 0) { B.lit[0] = B.lit[1] = 0; B.hp--; B.hitT = 0.8; R.sfx("boom"); W.fx(B.x, B.y + 4, B.z, 0x6fd0ff, 24); G.toast("Both at once!"); G.st[0].ink += 2; G.st[1].ink += 2; if (B.hp <= 0) { bar("Stone Giant", 0, B.max); W.finish(); } }
      bar("Stone Giant", B.hp, B.max);
    };
    B.onShot = function (s) {
      if (B.hp <= 0) return false;
      for (let i = 0; i < 2; i++) { const p = cpos(i); if (Math.hypot(s.x - p[0], s.z - p[1]) < 1.9 && B.lit[i] <= 0.2) { B.lit[i] = 1.6; R.sfx("n" + (i * 2 + 1)); return true; } }
      if (Math.hypot(s.x - B.x, s.z - B.z) < 1.5) return true;
      return false;
    };
    B.ai = function (h, a, o, dt, go) {
      const mine = o.x < B.x ? 1 : 0, p = cpos(mine), tx = p[0], tz = p[1] + 7;
      const s = B.slams.find(q => Math.hypot(q.x - h.x, q.z - h.z) < 3.2);
      if (s) { const d = Math.hypot(h.x - s.x, h.z - s.z) || 1; a.x = (h.x - s.x) / d || 1; a.y = (h.z - s.z) / d; return true; }
      W.setTool(h, h.i ? "boomerang" : "bow");
      if (go(h, a, tx, tz, 0.7)) { h.face = Math.PI; if (h.cd <= 0 && (B.lit[1 - mine] > 0.3 || Math.random() < dt * 0.5)) a.pb = 1; }
      return true;
    };
    return B;
  };

  /* Chapter 7: the Ink Twin, a copy of both heroes. A high five nearby stuns it (it cannot copy friendship).
     Then both heroes have to whack it at almost the same time. */
  R.bosses.twin = function (W, at) {
    const s = G3.sprite(W.cfg.bossArt || "boss-twin", 4.6), B = { x: at[0], z: at[1], y: W.ground(at[0], at[1]), hp: 4, max: 4, stun: 0, by: [0, 0], hitT: 0, t: 4, name: W.cfg.bossName || "The Ink Twin" };
    W.scene.add(s); const sh = G3.shadow(1.6); W.scene.add(sh);
    G.hint(W.cfg.bossTip || "The Ink Twin copies everything, except friendship. Stand together and HIGH FIVE ([T]) near it to stun it. Then BOTH of you whack it with [A]!", W.cfg.bossArt || "boss-twin", 10);
    B.update = function (dt) {
      if (B.hp <= 0) { s.scale.multiplyScalar(Math.max(0.01, 1 - dt * 2)); return; }
      B.stun -= dt; B.hitT -= dt; B.t -= dt; B.by[0] -= dt; B.by[1] -= dt; flash(s, B.hitT);
      if (B.stun <= 0) {
        const tg = nearest(W, B.x, B.z); if (tg) { const d = Math.hypot(tg.x - B.x, tg.z - B.z) || 1, sp = 2.6 + (B.max - B.hp) * 0.3, nx = B.x + (tg.x - B.x) / d * sp * dt, nz = B.z + (tg.z - B.z) / d * sp * dt; if (Math.abs(W.ground(nx, nz) - B.y) < 0.3) { B.x = nx; B.z = nz; } }
        W.hs.forEach(h => { if (h.out <= 0 && Math.hypot(h.x - B.x, h.z - B.z) < 1.7) W.hurt(h, B.x, B.z); });
        if (B.t <= 0) { B.t = 5; if (W.foes.length < 3) W.foe("e", B.x + R.rand(-3, 3), B.z + R.rand(-3, 3)); }
      }
      if (B.by[0] > 0 && B.by[1] > 0 && B.stun > 0) { B.by[0] = B.by[1] = 0; B.hp--; B.hitT = 0.8; B.stun = 0.6; R.sfx("boom"); W.fx(B.x, B.y + 2, B.z, 0x15151f, 24); G.toast("Together!"); G.st[0].ink += 2; G.st[1].ink += 2; if (B.hp <= 0) { bar(B.name, 0, B.max); W.finish(); } }
      s.position.set(B.x + (B.stun > 0 ? Math.sin(W.t * 30) * 0.1 : 0), B.y + Math.abs(Math.sin(W.t * 3)) * 0.2, B.z); sh.position.set(B.x, B.y + 0.04, B.z);
      bar(B.name + (B.stun > 0 ? " (stunned!)" : ""), B.hp, B.max);
    };
    B.onFive = function () { const a = W.hs[0]; if (Math.hypot(a.x - B.x, a.z - B.z) < 12 && B.hp > 0) { B.stun = 6; W.fx(B.x, B.y + 2, B.z, 0xffd23a, 16); G.toast("Stunned! Both whack it!"); } };
    B.onSlash = function (h, x, z, rr) { if (B.hp > 0 && Math.hypot(B.x - x, B.z - z) < rr + 1.2) { if (B.stun > 0) { B.by[h.i] = 1.3; W.fx(B.x, B.y + 2, B.z, 0xffffff, 5); } else if (G.human(h.i)) G.hint("It just copies you! High five first ([T], side by side).", "hud-hand", 3); } };
    B.ai = function (h, a, o, dt, go) {
      if (B.stun > 0.4) { if (go(h, a, B.x, B.z, 2.2)) { h.face = Math.atan2(B.x - h.x, B.z - h.z); if (h.cd <= 0 && (B.by[o.i] > 0 || Math.random() < dt * 2)) { a.pa = 1; a.pb = h.i === 1 ? 1 : 0; } } return true; }
      if (Math.hypot(o.x - h.x, o.z - h.z) < 2.6) { a.pt = 1; h.five = 1.2; } else go(h, a, o.x, o.z, 1.8);
      return true;
    };
    return B;
  };

  /* Chapter 8: the Paper King guards the Blot. Stand on BOTH buttons at once to drop his page shield, then whack. */
  R.bosses.king = function (W, at) {
    const s = G3.sprite("boss-king", 4.4), B = { x: at[0], z: at[1], y: W.ground(at[0], at[1]), hp: 4, max: 4, open: 0, hitT: 0, t: 2 };
    s.position.set(B.x, B.y, B.z); W.scene.add(s);
    const shield = new T.Mesh(new T.SphereGeometry(3.2, 16, 10), new T.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.45, depthWrite: false })); shield.position.set(B.x, B.y + 1.5, B.z); W.scene.add(shield);
    G.hint("The Paper King hides in a shield of pages. Stand on BOTH buttons at the same time to drop it, then run in and whack him with [A]!", "boss-king", 10);
    B.update = function (dt) {
      if (B.hp <= 0) { s.scale.multiplyScalar(Math.max(0.01, 1 - dt * 2)); shield.visible = false; return; }
      B.t -= dt; B.open -= dt; B.hitT -= dt; flash(s, B.hitT);
      const sw = W.switches; if (sw.length && sw.every(q => q.down) && B.open <= 0) { B.open = 7; R.sfx("open"); G.toast("The shield is down!"); }
      shield.visible = B.open <= 0; shield.rotation.y += dt;
      if (B.open <= 0) sw.forEach(q => { q.latched = false; });
      if (B.t <= 0) { B.t = 2.8; const tg = nearest(W, B.x, B.z); if (tg) { const d = Math.hypot(tg.x - B.x, tg.z - B.z) || 1; W.shoot(B.x, B.y + 1, B.z, (tg.x - B.x) / d * 7, (tg.z - B.z) / d * 7, { owner: B }); R.sfx("shoot"); } if (W.foes.length < 2) W.foe("e", B.x + R.rand(-5, 5), B.z + 4); }
      if (B.open <= 0) W.hs.forEach(h => { if (h.out <= 0 && Math.hypot(h.x - B.x, h.z - B.z) < 3.3) { const d = Math.hypot(h.x - B.x, h.z - B.z) || 1; h.kx = (h.x - B.x) / d * 8; h.kz = (h.z - B.z) / d * 8; } });
      bar("The Paper King" + (B.open > 0 ? " (shield down!)" : ""), B.hp, B.max);
    };
    B.onSlash = function (h, x, z, rr) { if (B.hp > 0 && B.open > 0 && B.hitT <= 0 && Math.hypot(B.x - x, B.z - z) < rr + 1.4) { B.hp--; B.hitT = 0.8; B.open = 0; R.sfx("boom"); W.fx(B.x, B.y + 2, B.z, 0xfff4d6, 20); G.ink(h.i, 2); if (B.hp <= 0) { bar("The Paper King", 0, B.max); W.finish(); } } };
    B.ai = function (h, a, o, dt, go) {
      if (B.open > 0.5) { if (go(h, a, B.x, B.z + 1, 2.3)) { h.face = Math.atan2(B.x - h.x, B.z - h.z); if (h.cd <= 0) a.pa = 1; } return true; }
      const sw = W.switches, mine = sw.slice().sort((p, q) => Math.hypot(q.cx * W.CS - o.x, q.cz * W.CS - o.z) - Math.hypot(p.cx * W.CS - o.x, p.cz * W.CS - o.z))[0];
      if (mine) { go(h, a, mine.cx * W.CS, mine.cz * W.CS, 0.3); return true; }
      return false;
    };
    return B;
  };
})();
