/* The Awakening: a watercolour comic you run across, panel to panel. A 2D side-scroller on a canvas.
   Levels are written as short recipes (see build()). Rick draws ladders, bridges and boxes; Courtnee slashes.
   cfg.rule changes the page: dream, late, race, sneak, invade, dodge, boss, power. */
(function () {
  "use strict";
  const R = window.R, G = R.G, TS = 60, ROWS = 12;
  const POSE = [{ stand: "r-stand", run: "r-run", jump: "r-jump", act: "r-draw", happy: "r-laugh" }, { stand: "c-stand", run: "c-run", jump: "c-jump", act: "c-sword", happy: "c-laugh" }];

  function build(recipe) {
    const L = { gr: [], walls: {}, ladders: [], bubbles: [], picks: [], foes: [], hides: [], marks: [], orbs: [], exit: 0, start: 2 };
    let h = 3; const col = () => L.gr.length;
    recipe.split(/\s+/).forEach(function (tok) {
      if (!tok) return; const k = tok[0], ink = tok[1] === "i", n = parseInt(tok.replace(/[^0-9]/g, ""), 10) || 0;
      if (k === "F") { for (let i = 0; i < n; i++) { if (ink && i > 0 && i < n - 1) L.picks.push({ t: "i", x: (col() + 0.5) * TS, y: (ROWS - h) * TS - 70 }); L.gr.push(h); } }
      else if (k === "U") { if (n > 2) { L.marks.push({ t: "ladder", c: col() - 1, top: h + n }); } h += n; }
      else if (k === "D") h = Math.max(1, h - n);
      else if (k === "G") { if (n >= 4) L.marks.push({ t: "bridge", c: col() - 1, n: n, h: h }); for (let i = 0; i < n; i++) { if (n < 4 && i === Math.floor(n / 2)) L.picks.push({ t: "i", x: (col() + 0.5) * TS, y: (ROWS - h) * TS - 190 }); L.gr.push(0); } }
      else if (k === "V") { L.walls[col()] = { t: "vine", h: h }; L.gr.push(h); }
      else if (k === "X") { L.walls[col()] = { t: "gutter", h: h, push: 0 }; L.gr.push(h); }
      else if (k === "S") { for (let i = 0; i < n; i++) { L.bubbles.push({ x: (col() + 1 + i * 2.6) * TS, y: (ROWS - h - 2.2 - i * 1.9) * TS, w: 130 }); } }
      else if (k === "P") L.picks.push({ t: "p", x: (col() + 0.5) * TS, y: (ROWS - h) * TS - (n || 5) * TS });
      else if (k === "Q") L.picks.push({ t: "g", x: (col() + 0.5) * TS, y: (ROWS - h) * TS - (n || 5) * TS });
      else if (k === "H") L.hides.push(col());
      else if (k === "E") L.foes.push({ t: "scout", c: col() }); else if (k === "M") L.foes.push({ t: "big", c: col() });
      else if (k === "O") L.orbs.push({ x: (col() + 0.5) * TS, y: (ROWS - h) * TS - (n || 1.5) * TS, got: false });
      else if (k === "T") L.exit = col();
    });
    for (let i = 0; i < 16; i++) L.gr.push(h);
    if (!L.exit) L.exit = L.gr.length - 14;
    return L;
  }

  // a green copy of one of Uncle Courtnee's pictures (made once, kept)
  const megaPics = {};
  function megaPic(name) {
    if (name in megaPics) return megaPics[name]; const i = R.img(name); if (!R.ok(i)) return null;
    try { const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext("2d"); x.drawImage(i, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(52,205,60,.56)"; x.fillRect(0, 0, c.width, c.height); return megaPics[name] = c; } catch (e) { return megaPics[name] = null; }
  }
  R.modes.comic = function (cfg) {
    const V = G.V, L = build(cfg.recipe || "F20 T"), rule = cfg.rule || "", NC = L.gr.length;
    let t = 0, done = false, camX = 0, timer = cfg.time || 0, lookT = 3, looking = false, wave = 0, waveT = 3, gateHp = 10, hazT = 2, choice = null;
    const tmp = {}, drawnList = [], foes = [], haz = [], melt = {}, fxs = []; let shakeT = 0;
    const top = c => { if (c < 0 || c >= NC) return 99; if (L.walls[c]) return 99; const g = tmp[c] != null ? tmp[c] : (melt[c] > 0 ? 0 : L.gr[c]); return g; };       // ground height in tiles (99 = wall)
    const gy = c => { const g = top(c); return g === 99 ? -9999 : g <= 0 ? 9999 : (ROWS - g) * TS; };      // y of the floor in that column
    const hs = [0, 1].map(i => ({ i: i, x: (L.start + i * 1.2) * TS, y: gy(L.start) - 1, vx: 0, vy: 0, on: true, face: 1, hp: 4, inv: 0, act: 0, cd: 0, duck: false, ladder: null, safe: L.start * TS, stuck: 0, out: 0, five: 0, hide: false, fin: false, mega: false, mg: 0 }));
    L.foes.forEach(f => foes.push({ t: f.t, x: (f.c + 0.5) * TS, y: gy(f.c), hx: (f.c + 0.5) * TS, dir: -1, hp: f.t === "big" ? 3 : 1, stun: 0 }));
    const boss = rule === "boss" ? { x: (L.exit - 6) * TS, y: gy(L.exit - 6), hp: 4, st: "walk", t: 2.5, dir: -1, hitT: 0 } : null;
    const gateX = rule === "invade" ? 5 * TS : 0;
    if (cfg.tipText) G.hint(cfg.tipText, cfg.tipFace || "cc-squire", 9);
    function fx(x, y, col, n) { for (let i = 0; i < (n || 8); i++) fxs.push({ x: x, y: y, vx: R.rand(-200, 200), vy: R.rand(-320, -40), t: 0.5, c: col }); }
    function hurt(h, fromX) { if (h.inv > 0 || done || h.out > 0) return; if (h.mega) return;      /* nothing hurts Mega Courtnee */ h.hp--; h.inv = 1.5; h.vy = -420; h.vx = (h.x < fromX ? -1 : 1) * 380; h.on = false; h.ladder = null; R.sfx("hurt"); if (h.hp <= 0) { h.out = 1.2; G.fell(h.i); fx(h.x, h.y - 50, "#f2c21b", 12); } }
    function redraw(h, x) { const c = Math.floor(x / TS); let cc = c; for (let k = 0; k < 12 && (top(cc) <= 0 || top(cc) === 99); k++) cc = c - k; h.x = (cc + 0.5) * TS; h.y = gy(cc) - 2; h.vx = h.vy = 0; h.inv = 1.5; h.ladder = null; h.stuck = 0; fx(h.x, h.y - 50, "#f2c21b", 10); R.sfx("draw"); }
    function drawTool(h) {      // Rick's pencil: a bridge at a gap, a ladder at a wall, else a box
      if (h.cd > 0) return false; const c = Math.floor(h.x / TS), f = h.face, g = top(c);
      let n = 0; while (n < 9 && top(c + f * (n + 1)) <= 0) n++;
      if (n > 0 && top(c + f * (n + 1)) !== 99) { for (let k = 1; k <= n; k++) { tmp[c + f * k] = g; } drawnList.push({ t: "bridge", cols: Array.from({ length: n }, (_, k) => c + f * (k + 1)), g: g, until: t + 16 }); h.cd = 0.6; h.act = 0.4; R.sfx("draw"); return true; }
      const nx = top(c + f);
      if (nx !== 99 && nx > g + 2) { L.ladders.push({ c: c + f, x: (c + (f > 0 ? 1 : 0)) * TS - f * 16, y0: (ROWS - nx) * TS, y1: (ROWS - g) * TS, until: t + 20 }); h.cd = 0.6; h.act = 0.4; R.sfx("draw"); return true; }
      if (nx !== 99 && nx === g && !drawnList.some(d => d.t === "box" && d.c === c + f * 2)) { const bc = c + f * 2; if (top(bc) === g) { tmp[bc] = g + 2; drawnList.push({ t: "box", c: bc, cols: [bc], g: g, until: t + 9 }); h.cd = 0.8; h.act = 0.4; R.sfx("draw"); return true; } }
      return false;
    }
    function slash(h) {
      if (h.cd > 0) return; h.cd = 0.4; h.act = 0.3; R.sfx("slash"); const c = Math.floor(h.x / TS);
      for (let k = 0; k <= 2; k++) { const w = L.walls[c + h.face * k]; if (w && w.t === "vine") { delete L.walls[c + h.face * k]; fx((c + h.face * k + 0.5) * TS, h.y - 80, "#15151f", 14); R.sfx("hit"); G.ink(1, 1); } }
      foes.forEach(f => { if (f.hp > 0 && Math.abs(f.x - (h.x + h.face * 60)) < (h.mega ? 170 : 100) && Math.abs(f.y - h.y) < 130) { f.hp -= h.mega ? 3 : 1; f.stun = 0.5; f.x += h.face * 50; fx(f.x, f.y - 50, "#15151f", 8); R.sfx("hit"); if (f.hp <= 0) { G.ink(1, 1); R.sfx("splat"); } } });
      haz.forEach(z => { if (z.k === "arrow" && Math.abs(z.x - h.x) < 120 && Math.abs(z.y - (h.y - 70)) < 80) z.dead = true; });
      if (boss && boss.hp > 0 && Math.abs(boss.x - (h.x + h.face * 60)) < 150) { if (boss.st === "down") { boss.hp--; if (h.mega && boss.hp > 1) { boss.hp--; G.toast("Mega hit! Double!"); } boss.hitT = 0.7; boss.st = "walk"; boss.t = 2; R.sfx("boom"); fx(boss.x, boss.y - 120, "#e2504a", 18); G.ink(1, 2); G.ink(0, 2); G.toast(boss.hp > 0 ? "The Grand Master kicks too!" : "It's kick butt time!"); if (boss.hp <= 0) finish(); } else if (G.human(1)) G.hint("His armor is too thick! Rick: draw a BOX in his way so he trips.", "draw-box", 4); }
    }
    function finish() { if (done) return; done = true; if (rule === "late" && timer > 0) G.page(); if (rule === "race") { } G.win(); }

    function stepHero(h, dt) {
      const c0 = G.ctl(h.i), o = hs[1 - h.i];
      if (h.out > 0) { h.out -= dt; if (h.out <= 0) { h.hp = 4; redraw(h, o.out > 0 ? h.safe : o.x - 60); } return; }
      h.inv -= dt; h.act -= dt; h.cd -= dt; h.five -= dt;
      let mx = c0.x, my = c0.y; if (done || choice) { mx = 0; my = 0; }
      if (h.fin) { mx = 0; my = 0; }
      const col = Math.floor(h.x / TS), spotted = rule === "sneak" && looking;
      h.hide = L.hides.some(q => Math.abs((q + 0.5) * TS - h.x) < 55) && h.on;
      h.duck = my > 0.5 && h.on && !h.ladder;
      if (Math.abs(mx) > 0.2) h.face = mx > 0 ? 1 : -1;
      // ladders
      const lad = L.ladders.find(l => Math.abs(l.x - h.x) < 34 && h.y > l.y0 - 4 && h.y <= l.y1 + 4);
      if (lad && my < -0.4) h.ladder = lad; if (h.ladder && (!lad || c0.pa)) h.ladder = null;
      if (h.ladder) { h.vy = 0; h.y += my * 260 * dt; h.x += (h.ladder.x - h.x) * Math.min(1, dt * 10); if (h.y <= h.ladder.y0 + 2) { h.y = h.ladder.y0 - 2; h.x = (h.ladder.c + 0.5) * TS; h.ladder = null; h.on = true; } else if (h.y >= h.ladder.y1) { h.y = h.ladder.y1; h.ladder = null; } }
      else {
        const sp = h.duck ? 0 : 340; h.vx += (mx * sp - h.vx) * Math.min(1, dt * (h.on ? 14 : 5));
        let nx = h.x + h.vx * dt; const lead = nx + Math.sign(h.vx) * 22, lc = Math.floor(lead / TS), fl = gy(lc);
        if (fl < h.y - 22) {      // a wall ahead
          const w = L.walls[lc]; nx = h.x; h.vx = 0;
          if (w && w.t === "vine" && h.mega) { delete L.walls[lc]; fx((lc + 0.5) * TS, h.y - 80, "#15151f", 14); R.sfx("hit"); G.ink(1, 1); shakeT = 0.25; }      // Mega Courtnee walks through ink vines
          if (w && w.t === "gutter" && Math.abs(mx) > 0.5) w.push = Math.max(w.push, 0) + 1;
        }
        if (nx < camX + 30) nx = camX + 30; if (nx > camX + V.w - 30 && !G.two() && !G.human(h.i)) nx = h.x; if (nx > camX + V.w - 30) nx = camX + V.w - 30;
        h.x = R.clamp(nx, 30, NC * TS - 30);
        const f1 = gy(Math.floor((h.x - 18) / TS)), f2 = gy(Math.floor((h.x + 18) / TS)); let floor = Math.min(f1 < h.y - 22 ? 9999 : f1, f2 < h.y - 22 ? 9999 : f2);
        if (!h.duck || true) L.bubbles.forEach(b => { if (Math.abs(b.x - h.x) < b.w / 2 && h.y <= b.y + 6 && h.vy >= 0 && b.y < floor && !(my > 0.5 && c0.pa)) floor = b.y; });
        if (h.on && floor > h.y + 4) h.on = false;
        if (!h.on) { h.vy += 1900 * dt; h.y += h.vy * dt; if (h.y >= floor && h.vy >= 0) { h.y = floor; h.vy = 0; h.on = true; } }
        else { h.y = floor; if (c0.pa && !done && !h.duck) { h.vy = -780; h.on = false; R.sfx("jump"); } if ((rule === "dream" || cfg.dream) && tmp[col] == null && L.gr[col] > 0 && melt[col] == null && cfg.melt && col > 6 && col < L.exit - 2 && (col % 3 !== 0)) melt[col] = -1.1; }
        if (h.on && top(col) > 0 && tmp[col] == null) h.safe = h.x;
      }
      if (h.y > 760) { if (G.human(h.i)) G.fell(h.i); h.out = 0.7; return; }
      if (!done && !choice) {
        if (c0.pb) { if (h.i === 0 || cfg.bothDraw) { if (!drawTool(h) && G.human(0)) R.sfx("bad"); } else slash(h); }
        if (c0.pt) h.five = 1.2;
      }
      for (let k = L.picks.length - 1; k >= 0; k--) { const p = L.picks[k]; if (Math.abs(p.x - h.x) < 46 && Math.abs(p.y - (h.y - 55)) < 80) { L.picks.splice(k, 1); if (p.t === "i") G.ink(h.i, 1); else if (p.t === "g") { G.ink(h.i, 5); G.toast("Gold ink! +5"); } else G.page(); } }
      L.orbs.forEach(q => { if (!q.got && Math.abs(q.x - h.x) < 50 && Math.abs(q.y - (h.y - 55)) < 90) { q.got = true; G.ink(h.i, 3); R.sfx("gold"); G.toast(L.orbs.every(z => z.got) ? "Both signs found! To the page corner!" : "A sign! One more to find"); } });
      if (spotted && !h.hide && (Math.abs(h.vx) > 40 || !h.on) && h.inv <= 0 && h.x > 6 * TS && h.x < (L.exit - 3) * TS) { G.toast("Spotted! Back to the last bush"); R.sfx("bad"); G.st[h.i].falls++; const back = L.hides.filter(q => (q + 0.5) * TS < h.x - 30).pop(); redraw(h, back != null ? (back + 0.5) * TS : 4 * TS); }
      if (!h.fin && h.x > L.exit * TS && (rule !== "chosen" || L.orbs.every(z => z.got))) { h.fin = true; if (cfg.versus && !o.fin) { G.vsWin = h.i; G.st[h.i].ink += 10; finish(); } else if (rule === "race" && !o.fin) { G.ink(h.i, 5); G.toast(G.heroes[h.i].name + " wins the race to the temple!"); R.sfx("gold"); } }
    }
    function stepAI(h, dt) {
      const a = G.resetAI(h.i), o = hs[1 - h.i]; if (h.out > 0 || done || choice) return;
      const col = Math.floor(h.x / TS), d = o.x - h.x;
      if (rule === "sneak" && looking && !h.hide) return;
      if (rule === "race") { if (cfg.bothDraw || h.i === 0) { let n = 0; while (n < 9 && top(col + n + 1) <= 0) n++; if (n > 4 && h.on && h.cd <= 0) { h.face = 1; a.pb = 1; return; } } a.x = 1; const fl = top(col + 1), g = top(col); if (h.on && (fl <= 0 || fl > g) && Math.random() < 0.9) a.pa = 1; if (fl === 99 || (fl > g + 2 && fl !== 99)) { a.pb = 1; a.y = -1; } if (h.ladder) a.y = -1; const w = L.walls[col + 1]; if (w) a.pb = 1; return; }
      if (boss && boss.hp > 0) {
        if (h.i === 0) { if (boss.st === "walk" && Math.abs(boss.x - h.x) < 420 && Math.abs(boss.x - h.x) > 150 && h.cd <= 0) { h.face = boss.x > h.x ? 1 : -1; a.pb = 1; } a.x = R.clamp((boss.x - Math.sign(boss.x - h.x) * 300 - h.x) / 60, -1, 1); return; }
        if (boss.st === "down") { a.x = R.clamp((boss.x - h.x) / 60, -1, 1); if (Math.abs(boss.x - h.x) < 130) { h.face = boss.x > h.x ? 1 : -1; a.pb = 1; } } else a.x = R.clamp((boss.x - Math.sign(boss.x - h.x) * 380 - h.x) / 60, -1, 1);
        if (boss.st === "charge" && Math.abs(boss.x - h.x) < 200 && h.on) a.pa = 1; return;
      }
      if (rule === "invade") {
        const f = foes.filter(q => q.hp > 0).sort((p, q) => p.x - q.x)[0];
        if (h.i === 1) { const tx = f ? f.x - 70 : gateX + 200; a.x = R.clamp((tx - h.x) / 50, -1, 1); if (f && Math.abs(f.x - h.x) < 130) { h.face = f.x > h.x ? 1 : -1; a.pb = 1; } }
        else { a.x = R.clamp((gateX + 260 - h.x) / 50, -1, 1); if (f && f.x - h.x < 520 && f.x > h.x + 150 && h.cd <= 0 && Math.abs(gateX + 260 - h.x) < 40) { h.face = 1; a.pb = 1; } }
        return;
      }
      // jobs for the other hero
      if (h.i === 1) {
        let vc = null; for (let k = -3; k <= 3; k++) { const w = L.walls[Math.floor(o.x / TS) + k]; if (w && w.t === "vine") vc = Math.floor(o.x / TS) + k; }
        if (vc != null && Math.abs(o.y - gy(vc - 1)) < 200) { const tx = (vc - 0.6) * TS; if (Math.abs(tx - h.x) > 30) { a.x = Math.sign(tx - h.x); if (Math.abs(tx - h.x) > 300 || h.stuck > 1) redraw(h, tx); } else { h.face = 1; a.pb = 1; } trackStuck(h, dt, true); return; }
        const f = foes.find(q => q.hp > 0 && Math.abs(q.x - h.x) < 150 && Math.abs(q.y - h.y) < 120); if (f) { h.face = f.x > h.x ? 1 : -1; a.pb = 1; }
      } else {
        const m = L.marks.find(q => Math.abs((q.c + 0.5) * TS - o.x) < 5 * TS && o.x < (q.c + 1.2) * TS && !q.busy(t));
        if (m && Math.abs(o.y - gy(m.c)) < 150) { const tx = (m.c + 0.5) * TS; if (Math.abs(tx - h.x) > 16) { a.x = Math.sign(tx - h.x); if (Math.abs(tx - h.x) > 320 || h.stuck > 1 || Math.abs(h.y - gy(m.c)) > 80) redraw(h, tx); } else if (h.on && h.cd <= 0) { h.face = 1; a.pb = 1; } trackStuck(h, dt, true); return; }
      }
      const gw = L.walls[col + 1] || L.walls[col + 2] || L.walls[col + 3] || L.walls[col + 4]; if (gw && gw.t === "gutter" && Math.abs(d) < 300) { a.x = 1; return; }
      // follow
      if (Math.abs(d) > 110) a.x = Math.sign(d) * (Math.abs(d) > 200 ? 1 : 0.6);
      const ahead = top(col + Math.sign(a.x || 1)), g = top(col);
      if (h.on && a.x && (ahead <= 0 || (ahead > g && ahead !== 99)) && !(ahead > g + 2)) a.pa = 1;
      if (o.ladder || (h.ladder)) { const l = L.ladders.find(q => Math.abs(q.x - h.x) < 200 && h.y > q.y0); if (l) { a.x = R.clamp((l.x - h.x) / 20, -1, 1); if (Math.abs(l.x - h.x) < 30) a.y = -1; } }
      if (o.y < h.y - 150 && o.on) { const l = L.ladders.find(q => Math.abs(q.x - h.x) < 500 && h.y > q.y0 + 10); if (l) { a.x = R.clamp((l.x - h.x) / 20, -1, 1); if (Math.abs(l.x - h.x) < 30) a.y = -1; } }
      if (rule === "dodge") { const z = haz.find(q => q.k === "arrow" && Math.abs(q.x - h.x) < 260); if (z) { a.x = 0; a.y = 1; } }
      if (o.five > 0 && Math.abs(d) < 140) a.pt = 1;
      trackStuck(h, dt, Math.abs(d) > 150);
      if ((h.stuck > 1.6 || Math.abs(d) > V.w * 0.8 || (Math.abs(o.y - h.y) > 240 && o.on && h.on && !L.ladders.some(q => Math.abs(q.x - h.x) < 500))) && o.on && o.out <= 0 && !o.ladder) redraw(h, o.x - 70);
    }
    function trackStuck(h, dt, want) { if (want && Math.abs(h.x - (h._lx || 0)) < 0.5) h.stuck += dt; else h.stuck = Math.max(0, h.stuck - dt); h._lx = h.x; }
    L.marks.forEach(function (m) { m.busy = function (now) { return m.t === "ladder" ? L.ladders.some(l => l.c === m.c + 1 && l.until > now + 2) : tmp[m.c + 1] != null; }; });

    function update(dt) {
      t += dt;
      for (let i = 0; i < 2; i++) { if (!G.human(i)) stepAI(hs[i], dt); stepHero(hs[i], dt); }
      const a = hs[0], b = hs[1];
      { const tg = b.mega ? 1 : 0; b.mg = R.reduced ? tg : tg > b.mg ? Math.min(1, b.mg + dt / 0.5) : Math.max(0, b.mg - dt / 0.35); shakeT = Math.max(0, shakeT - dt);
        if (b.mega && b.on && !b.wasOn && b.out <= 0) { fx(b.x, b.y - 6, "#d8cfb4", 12); shakeT = 0.25; R.sfx("stomp"); } b.wasOn = b.on; }
      if (a.five > 0 && b.five > 0 && Math.abs(a.x - b.x) < 150 && (update.fc || 0) < t) { update.fc = t + 6; a.five = b.five = 0; a.hp = Math.min(4, a.hp + 1); b.hp = Math.min(4, b.hp + 1); G.five(); fx((a.x + b.x) / 2, a.y - 120, "#f2c21b", 14); }
      // gutters: both have to push
      for (const k in L.walls) { const w = L.walls[k]; if (w.t !== "gutter") continue; if (w.push >= 2) { w.open = (w.open || 0) + dt; if (w.open > 0.7) { delete L.walls[k]; R.sfx("open"); G.toast("Pushed apart!"); } } else if (w.push === 1 && (w.told || 0) < t) { w.told = t + 6; G.hint("The panel gutter is heavy. BOTH heroes have to push it at the same time.", "face-both", 4); } w.push = 0; }
      for (let i = drawnList.length - 1; i >= 0; i--) { const d = drawnList[i]; if (d.until < t) { d.cols.forEach(c => delete tmp[c]); drawnList.splice(i, 1); } }
      for (let i = L.ladders.length - 1; i >= 0; i--) if (L.ladders[i].until < t) L.ladders.splice(i, 1);
      for (const c in melt) { if (melt[c] < 0) { melt[c] += dt; if (melt[c] >= 0) melt[c] = 3; } else { melt[c] -= dt; if (melt[c] <= 0) delete melt[c]; } }
      // enemies
      foes.forEach(function (f) {
        if (f.hp <= 0) return; f.stun -= dt;
        if (f.stun <= 0) {
          const sp = f.t === "big" ? 70 : 110;
          if (rule === "invade") { f.x -= sp * dt; const bx = drawnList.find(d => d.t === "box" && Math.abs((d.c + 0.5) * TS - f.x) < 60); if (bx) f.x += sp * dt; if (f.x < gateX + 60) { f.hp = 0; gateHp--; R.sfx("hurt"); G.toast("They hit the gate!"); } }
          else { const nx = f.x + f.dir * sp * dt, nc = Math.floor((nx + f.dir * 30) / TS); if (top(nc) !== top(Math.floor(f.x / TS)) || Math.abs(nx - f.hx) > 220) f.dir *= -1; else f.x = nx; }
        }
        hs.forEach(h => { if (f.hp <= 0) return; if (h.mega && h.out <= 0 && Math.abs(h.x - f.x) < 80 && Math.abs(h.y - f.y) < 190) { f.hp = 0; fx(f.x, f.y - 50, "#15151f", 12); R.sfx("splat"); G.ink(1, 1); shakeT = 0.2; return; }
          if (h.out > 0 || Math.abs(h.x - f.x) > 50 || Math.abs(h.y - f.y) > 110) return; if (h.vy > 100 && h.y < f.y - 40) { f.hp--; f.stun = 0.6; h.vy = -560; R.sfx("splat"); fx(f.x, f.y - 50, "#15151f", 8); if (f.hp <= 0) G.ink(h.i, 1); } else hurt(h, f.x); });
      });
      if (rule === "invade" && !done) {
        if (!foes.some(f => f.hp > 0)) { waveT -= dt; if (waveT <= 0) { if (wave >= 3) finish(); else { wave++; waveT = 2.5; G.toast("Wave " + wave + " of 3!"); for (let k = 0; k < 2 + wave * 2; k++) foes.push({ t: k % 4 === 3 ? "big" : "scout", x: camX + V.w + 80 + k * 190, y: gy(10), hx: 0, dir: -1, hp: k % 4 === 3 ? 3 : 1, stun: 0 }); } } }
        if (gateHp <= 0) { gateHp = 10; foes.length = 0; wave = Math.max(0, wave - 1); waveT = 2; G.toast("The gate is mended. Try that wave again!"); }
        G.center("Defend the temple · wave <b>" + wave + "</b>/3<br>Gate " + "♥".repeat(Math.max(0, Math.ceil(gateHp / 2))));
      }
      if (rule === "dodge" && !done) {
        hazT -= dt; if (hazT <= 0) { hazT = R.rand(0.7, 1.3); if (Math.random() < 0.5) haz.push({ k: "rock", x: camX + R.rand(100, V.w - 60), y: -40, vy: 0 }); else { const hh = hs[Math.random() < 0.5 ? 0 : 1]; haz.push({ k: "arrow", x: camX + V.w + 40, y: hh.y - 78, vx: -620, warn: 0.5 }); } }
      }
      for (let i = haz.length - 1; i >= 0; i--) {
        const z = haz[i]; if (z.k === "rock") { z.vy += 900 * dt; z.y += z.vy * dt; if (z.y > gy(Math.floor(z.x / TS)) || z.y > 760) { z.dead = true; fx(z.x, z.y, "#8d939c", 6); } } else { z.x += z.vx * dt; if (z.x < camX - 80) z.dead = true; }
        hs.forEach(h => { if (z.dead || h.out > 0) return; if (z.k === "rock" && Math.abs(z.x - h.x) < 42 && z.y > h.y - 110 && z.y < h.y) { hurt(h, z.x); z.dead = true; } if (z.k === "arrow" && Math.abs(z.x - h.x) < 30 && !h.duck && z.y > h.y - 110 && z.y < h.y - 20) { hurt(h, z.x + 50); z.dead = true; } });
        if (z.dead) haz.splice(i, 1);
      }
      if (boss && boss.hp > 0) {
        boss.t -= dt; boss.hitT -= dt;
        const tg = Math.abs(a.x - boss.x) < Math.abs(b.x - boss.x) ? a : b;
        if (boss.st === "walk") { boss.dir = tg.x > boss.x ? 1 : -1; boss.x += boss.dir * 60 * dt; if (boss.t <= 0) { boss.st = "wind"; boss.t = 0.9; R.sfx("bad"); } }
        else if (boss.st === "wind") { if (boss.t <= 0) { boss.st = "charge"; boss.t = 1.6; } }
        else if (boss.st === "charge") { boss.x += boss.dir * 470 * dt; const c = Math.floor((boss.x + boss.dir * 60) / TS); const bx = drawnList.find(d => d.t === "box" && Math.abs(d.c - c) <= 1); if (bx) { bx.until = 0; boss.st = "down"; boss.t = 4.5; R.sfx("boom"); G.toast("He trips! Courtnee, now!"); fx(boss.x, boss.y - 60, "#f2c21b", 14); } else if (boss.t <= 0 || boss.x < camX + 80 || boss.x > camX + V.w - 80) { boss.st = "walk"; boss.t = 2.2; } }
        else if (boss.st === "down" && boss.t <= 0) { boss.st = "walk"; boss.t = 2; }
        boss.x = R.clamp(boss.x, camX + 80, camX + V.w - 80);
        if (boss.st !== "down") hs.forEach(h => { if (h.out <= 0 && Math.abs(h.x - boss.x) < 80 && h.y > boss.y - 190) hurt(h, boss.x); });
        let s = ""; for (let i = 0; i < 4; i++) s += i < boss.hp ? "●" : "○"; G.center("The Invader Chief<br><b>" + s + "</b>");
      }
      if (rule === "sneak") { lookT -= dt; if (lookT <= 0) { looking = !looking; lookT = looking ? 2.2 : R.rand(3, 4.2); R.sfx(looking ? "bad" : "tick"); } G.center(looking ? "<b>He is LOOKING!</b><br>Hide in a bush or freeze" : "He is dozing…<br>Sneak! " + Math.ceil(lookT)); }
      if (rule === "late" || rule === "race") { if (!done) timer -= dt; G.center((rule === "race" ? "Race to the temple!" : "You are LATE!") + "<br><b>" + Math.max(0, Math.ceil(timer)) + "</b>"); if (timer <= 0 && !update.told) { update.told = 1; G.hint(rule === "race" ? "Time is up, but the temple waits for both of you." : "Late anyway! The squire says: nobody starts without you two.", "cc-squire", 5); } }
      if (rule === "chosen") G.center("Signs found: <b>" + L.orbs.filter(q => q.got).length + "</b> of " + L.orbs.length);
      if (rule === "power" && !choice && !done && Math.abs(a.x - b.x) < 420 && a.x > (L.exit - 3) * TS - 600 && Math.abs((a.x + b.x) / 2 - (L.exit - 4) * TS) < 260) askPower();
      if (!done && a.fin && b.fin && rule !== "power" && rule !== "invade" && !(boss && boss.hp > 0)) finish();
      if (!done && (a.fin || b.fin) && !G.two() && rule !== "power" && rule !== "invade" && !(boss && boss.hp > 0)) { const me = a.fin ? a : b, ot = a.fin ? b : a; if (G.human(me.i) && !ot.fin && ot.out <= 0) { if (Math.abs(ot.x - me.x) > 60) redraw(ot, me.x - 30); ot.fin = true; } }
      for (let i = fxs.length - 1; i >= 0; i--) { const p = fxs[i]; p.t -= dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) fxs.splice(i, 1); }
      const lead = G.two() ? (a.x + b.x) / 2 : hs[G.active].x, maxCam = (rule === "invade" ? 0 : NC * TS - V.w);
      camX += (R.clamp(lead - V.w * 0.42, 0, Math.max(0, maxCam)) - camX) * Math.min(1, dt * 5);
      for (let i = 0; i < 2; i++) G.hud(i, { hp: hs[i].hp, max: 4, tool: i ? "s-sword" : "pen-" + (R.S.pencil || 0), tname: i && !cfg.bothDraw ? R.btn("b") + ": slash" : R.btn("b") + ": draw (bridge, ladder, box)" });
    }
    function askPower() {
      choice = { pick: -1 };
      const opts = [["share", "Share it with everyone", "The light splits into a thousand sparks, one for every creature in the land."], ["land", "Give it back to the land", "The light sinks into the hills. Flowers open and the rivers shine."], ["lantern", "Make it a lantern to light the way", "The light shrinks into a small friendly lantern that anyone may carry."]];
      const e = R.el("div", "scr dim on", '<div class="panel"><h2>Ultimate Power</h2><p class="sub">This is where the old comic stopped. What is power, who should have it, and what do they do with it once they have got it? You two decide.</p>' +
        opts.map((o, i) => '<button class="btn fx' + (i ? " alt" : "") + '" data-i="' + i + '"' + (i ? "" : " data-first") + ">" + o[1] + "</button>").join("") + "</div>", R.$("#screens")); e.id = "power";
      R.$$("button", e).forEach(bt => bt.onclick = function () { const o = opts[+bt.dataset.i]; R.S.ending = o[0]; R.save(); e.remove(); G.show(null); choice.pick = +bt.dataset.i; choice.text = o[2]; G.hint(o[2], "cc-orb", 7); R.sfx("gold"); setTimeout(finish, 2600); });
      G.show("power");
    }

    function render(g, W, H) {
      // paper, sky and far hills
      const sky = R.img(R.have("bg-storybook") ? "bg-storybook" : "sky-comic"), paper = R.stageBits.pat(g, "paper", "#fff4d6");
      g.fillStyle = paper; g.fillRect(0, 0, W, H);
      if (R.ok(sky)) { const sw = Math.round(H * sky.naturalWidth / sky.naturalHeight), k0 = Math.floor(camX * 0.25 / sw);      // every other copy is mirrored, so a painting that does not repeat shows no seam
        for (let k = k0; k * sw - camX * 0.25 < W; k++) { const x = Math.round(k * sw - camX * 0.25); if (k % 2 && sky !== R.img("sky-comic")) { g.save(); g.translate(x + sw, 0); g.scale(-1, 1); g.drawImage(sky, 0, 0, sw + 1, H); g.restore(); } else g.drawImage(sky, x, 0, sw + 1, H); } }
      if (R.dress) { if (R.have("cp-cloud")) { const cl = R.img("cp-cloud"); if (R.ok(cl)) { const gap = 560, sh = camX * 0.12 + t * 12, k0 = Math.floor(sh / gap) - 1; g.globalAlpha = 0.92;      // a few drifting clouds, each its own size and height
          for (let k = k0; k * gap - sh < W + 200; k++) { const q = ((k * 2654435761) >>> 0) % 97, ch = 70 + q % 50, cw = ch * cl.naturalWidth / cl.naturalHeight; g.drawImage(cl, k * gap - sh + q * 2, 40 + (q * 7) % 150, cw, ch); } g.globalAlpha = 1; } } R.dress.layer(g, "par-hills", camX, 0.45, H - 330, 300, W, cfg.wash === "paper" ? 0.35 : 0.8); }
      if (rule === "dream" || cfg.dream) { g.fillStyle = "hsla(" + (R.reduced ? 260 : (t * 30) % 360) + ",60%,55%,.22)"; g.fillRect(0, 0, W, H); }
      g.save(); g.translate(-Math.round(camX) + (shakeT > 0 && !R.reduced ? Math.sin(t * 80) * 7 * Math.min(1, shakeT * 5) : 0), shakeT > 0 && !R.reduced ? Math.cos(t * 67) * 6 * Math.min(1, shakeT * 5) : 0);
      const c0 = Math.max(0, Math.floor(camX / TS) - 1), c1 = Math.min(NC - 1, Math.floor((camX + W) / TS) + 1);
      // ground as watercolour blocks with an ink line on top
      const earth = !cfg.wash && R.img("comicground") ? "comicground" : null;      // painted earth under the platforms, when it is there
      const wash = R.stageBits.pat(g, earth || cfg.wash || "halftone", "#7fc8c0"), wash2 = R.stageBits.pat(g, earth || "crosshatch", "#d8b060"), turf = R.stageBits.pat(g, "grass", "#5fb86a");
      for (let c = c0; c <= c1; c++) {
        let gh = L.gr[c]; if (melt[c] > 0) gh = 0; if (gh <= 0) continue; const y = (ROWS - gh) * TS, wob = Math.sin(c * 1.7) * 5;
        g.globalAlpha = melt[c] < 0 ? 0.35 + 0.3 * Math.sin(t * 20) : 1; g.fillStyle = (c % 14 < 7) ? wash : wash2; g.fillRect(c * TS, y + wob * 0.3, TS + 1, H - y);
        if (cfg.wash !== "paper" && !melt[c]) { g.fillStyle = turf; g.fillRect(c * TS, y + wob * 0.3, TS + 1, 20); g.fillStyle = "rgba(34,38,74,.5)"; for (let k = 0; k < 4; k++) g.fillRect(c * TS + 6 + k * 15, y + wob * 0.3 + 18 + ((c + k) % 2) * 4, 9, 3); }
        g.globalAlpha = 1; g.fillStyle = "#22264a"; g.fillRect(c * TS, y - 3 + wob * 0.3, TS + 1, 6);
        if (L.gr[c - 1] !== gh || melt[c - 1] > 0) g.fillRect(c * TS - 3, y, 6, H - y); if (L.gr[c + 1] !== gh) g.fillRect((c + 1) * TS - 3, y, 6, H - y);
        // strata lines in the earth and little things growing on top (comic-props.png replaces the drawn ones)
        g.fillStyle = "rgba(34,38,74,.28)"; for (let k = 1; k < 5; k++) { const yy = y + k * 46 + ((c * 7 + k * 13) % 17); if (yy < H) g.fillRect(c * TS + ((c + k) % 3) * 9, yy, TS - 22, 3); }
        if (R.dress && !melt[c] && cfg.wash !== "paper") { const q = (c * 2654435761 >>> 0) % 11; if (q < 5 && !L.walls[c]) { const sx = c * TS + 14 + (q * 9) % 30, sy = y + wob * 0.3 - 2;
          const pic = [c % 3 ? "cp-grass" : "cp-mushroom", "cp-grass", "cp-rock", "cp-tree", "cp-flower"][q]; if (R.have(pic)) R.draw(g, pic, sx, sy + 4, q === 3 ? 150 : 46); else R.dress.sprig(g, sx, sy, q === 3 ? (c % 4 === 0 ? 3 : 0) : q === 2 ? 2 : q === 4 ? 1 : 0, t); } }
      }
      // panel gutters: white strips, as if running across a comic page
      for (let c = 14 * Math.floor(c0 / 14); c <= c1; c += 14) { if (c <= 0) continue; g.fillStyle = "rgba(255,250,235,.85)"; g.fillRect(c * TS - 9, 0, 18, H); g.fillStyle = "#22264a"; g.fillRect(c * TS - 11, 0, 3, H); g.fillRect(c * TS + 8, 0, 3, H); }
      drawnList.forEach(function (d) { const blink = d.until - t < 3 && Math.floor(t * 6) % 2; g.globalAlpha = blink ? 0.3 : 0.85; g.fillStyle = "#ffd23a"; g.strokeStyle = "#fff6b0"; g.lineWidth = 4; if (d.t === "bridge") { const x = Math.min.apply(null, d.cols) * TS, y = (ROWS - d.g) * TS; g.fillRect(x, y, d.cols.length * TS, 14); g.strokeRect(x, y, d.cols.length * TS, 14); } else { const y = (ROWS - d.g - 2) * TS; g.fillRect(d.c * TS + 4, y, TS - 8, TS * 2); g.strokeRect(d.c * TS + 4, y, TS - 8, TS * 2); } g.globalAlpha = 1; });
      L.ladders.forEach(function (l) { g.globalAlpha = l.until - t < 3 && Math.floor(t * 6) % 2 ? 0.3 : 1; g.strokeStyle = "#ffd23a"; g.lineWidth = 7; g.beginPath(); g.moveTo(l.x - 18, l.y0 - 10); g.lineTo(l.x - 18, l.y1); g.moveTo(l.x + 18, l.y0 - 10); g.lineTo(l.x + 18, l.y1); for (let y = l.y1 - 20; y > l.y0; y -= 36) { g.moveTo(l.x - 18, y); g.lineTo(l.x + 18, y); } g.stroke(); g.globalAlpha = 1; });
      L.marks.forEach(function (m) { if (m.busy(t)) return; const x = (m.c + 0.5) * TS, y = gy(m.c); if (y > 9000 || x < camX - 100 || x > camX + W + 100) return; g.globalAlpha = 0.7; R.draw(g, m.t === "ladder" ? "draw-ladder" : "draw-bridge", x + 40, y - 150 + Math.sin(t * 3) * 8, 70); g.globalAlpha = 1; });
      for (const k in L.walls) { const w = L.walls[k], x = k * TS, y = (ROWS - w.h) * TS; if (x < camX - 100 || x > camX + W + 100) continue; if (w.t === "vine" && R.have("cp-vine")) R.draw(g, "cp-vine", x + 30, y, 300); else if (w.t === "vine") { g.fillStyle = "#15151f"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + 30 + Math.sin(t * 2 + i) * 8, y - 30 - i * 56, 34, 40, 0, 0, 7); g.fill(); } g.fillStyle = "#fffbe8"; g.beginPath(); g.arc(x + 20, y - 150, 7, 0, 7); g.arc(x + 42, y - 150, 7, 0, 7); g.fill(); } else { g.fillStyle = "#fffaf0"; g.fillRect(x + 14 + (w.open ? w.open * 30 : 0), 0, 32, y); g.strokeStyle = "#22264a"; g.lineWidth = 5; g.strokeRect(x + 14 + (w.open ? w.open * 30 : 0), -5, 32, y + 5); R.draw(g, "hud-hand", x + 30, y - 150, 60); } }
      L.bubbles.forEach(function (b) { const i = R.img("hud-speech"); if (R.ok(i)) g.drawImage(i, b.x - b.w / 2 - 8, b.y - 12, b.w + 16, 86); else { g.fillStyle = "#fff"; g.fillRect(b.x - b.w / 2, b.y, b.w, 30); } });
      L.hides.forEach(function (q) { const x = (q + 0.5) * TS, y = gy(q); if (R.have("cp-bush")) { R.draw(g, "cp-bush", x, y + 6, 120); return; } const blob = function () { g.beginPath(); [[-28, -30, 40], [26, -34, 44], [0, -70, 42]].forEach(function (q) { g.moveTo(x + q[0] + q[2], y + q[1]); g.arc(x + q[0], y + q[1], q[2], 0, 7); }); };
        g.strokeStyle = "#22264a"; g.lineWidth = 9; blob(); g.stroke(); g.fillStyle = R.stageBits.pat(g, "leaves", "#3f8a4a"); blob(); g.fill();
        g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.arc(x - 12, y - 78, 16, 0, 7); g.arc(x + 30, y - 50, 12, 0, 7); g.fill(); });
      L.picks.forEach(p => { if (p.x > camX - 60 && p.x < camX + W + 60) R.draw(g, p.t === "i" ? "it-ink" : p.t === "g" ? "it-gold" : "it-page", p.x, p.y + Math.sin(t * 3 + p.x) * 6, p.t === "i" ? 44 : 60, false, true); });
      L.orbs.forEach(q => { if (!q.got) R.draw(g, "cc-orb", q.x, q.y + Math.sin(t * 2) * 8, 110, false, true); });
      // the cast of this page
      const ex = L.exit * TS, ey = gy(L.exit);
      if (rule === "race" || rule === "invade" || rule === "boss" || rule === "power" || rule === "sneak") R.draw(g, "cc-gate", rule === "invade" ? gateX - 20 : ex + 200, rule === "invade" ? gy(2) : ey, 330);
      if (rule === "sneak") { R.draw(g, "cc-elder", camX + W - 150, 300, 230, true); g.fillStyle = looking ? "#e2504a" : "#6dd66a"; g.beginPath(); g.arc(camX + W - 150, 60, 22, 0, 7); g.fill(); R.stageBits.label(g, looking ? "!" : "z", camX + W - 150, 72, 30, "#fff"); }
      if (rule === "boss") R.draw(g, "cc-master", camX + 90, gy(Math.floor((camX + 90) / TS)), 210);
      if (rule === "power") { R.draw(g, "cc-orb", ex - 4 * TS, ey - 60 + Math.sin(t * 2) * 10, 220); R.draw(g, "cc-elder", ex - 9 * TS, ey, 200); }
      if (rule === "late") R.draw(g, "cc-mouse", 5 * TS + Math.min(t * 500, 99999), gy(5), 120);
      if (rule !== "race" && rule !== "power") { g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(ex + 20, ey); g.lineTo(ex + 150, ey); g.lineTo(ex + 150, ey - 130); g.closePath(); g.fill(); g.strokeStyle = "#22264a"; g.lineWidth = 5; g.stroke(); R.stageBits.label(g, "➜", ex + 108, ey - 22, 44, "#e2504a"); }
      foes.forEach(f => { if (f.hp > 0) R.draw(g, f.t === "big" ? "cc-invader" : "cc-scout", f.x, f.y + Math.abs(Math.sin(t * 8 + f.x)) * -6, f.t === "big" ? 190 : 120, f.dir > 0 && rule !== "invade"); });
      if (boss) { if (boss.hp > 0) { g.globalAlpha = boss.hitT > 0 && Math.floor(t * 14) % 2 ? 0.3 : 1; R.draw(g, "cc-invader", boss.x + (boss.st === "wind" ? Math.sin(t * 50) * 5 : 0), boss.y, 290, boss.dir > 0, false, boss.st === "down" ? 1.3 : 0); g.globalAlpha = 1; if (boss.st === "wind") R.stageBits.label(g, "!", boss.x, boss.y - 300, 60, "#e2504a"); } }
      haz.forEach(z => { if (z.k === "rock") { g.fillStyle = "#8d939c"; g.strokeStyle = "#22264a"; g.lineWidth = 4; g.beginPath(); g.arc(z.x, z.y, 26, 0, 7); g.fill(); g.stroke(); } else { g.strokeStyle = "#22264a"; g.lineWidth = 6; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x + 70, z.y); g.stroke(); g.fillStyle = "#e2504a"; g.beginPath(); g.moveTo(z.x - 14, z.y); g.lineTo(z.x + 6, z.y - 10); g.lineTo(z.x + 6, z.y + 10); g.fill(); } });
      // the squire tags along
      const ld = hs[G.two() ? 0 : G.active]; R.draw(g, "cc-squire", ld.x - ld.face * 90, Math.min(ld.y, gy(Math.floor((ld.x - ld.face * 90) / TS)) > 9000 ? ld.y : gy(Math.floor((ld.x - ld.face * 90) / TS))) - Math.abs(Math.sin(t * 7)) * 10, 84, ld.face < 0);
      if (R.S.doodle) R.draw(g, R.S.doodle, ld.x + ld.face * 60, ld.y - 130 + Math.sin(t * 4) * 8, 60, false, true);
      hs.forEach(function (h) {
        if (h.out > 0 || (h.inv > 0 && Math.floor(h.inv * 12) % 2)) return;
        const pose = h.act > 0 ? "act" : !h.on && !h.ladder ? "jump" : Math.abs(h.vx) > 60 ? "run" : done ? "happy" : "stand";
        g.globalAlpha = h.hide ? 0.55 : 1;
        if (h.mg > 0) {      // Mega Courtnee: his picture grows and turns green, with a glow behind him
          const k = 1 + 0.7 * (h.mega ? Math.min(1, h.mg * 1.15) : h.mg), hh = (h.duck ? 78 : 124) * k, pic = megaPic(POSE[h.i][pose]);
          const gl = g.createRadialGradient(h.x, h.y - hh / 2, 10, h.x, h.y - hh / 2, hh * 0.75); gl.addColorStop(0, "rgba(61,220,74," + 0.5 * h.mg + ")"); gl.addColorStop(1, "rgba(123,47,247,0)"); g.fillStyle = gl; g.beginPath(); g.arc(h.x, h.y - hh / 2, hh * 0.75, 0, 7); g.fill();
          if (pic) { const w = hh * pic.width / pic.height; g.save(); g.translate(h.x, h.y - hh / 2); if (h.face < 0) g.scale(-1, 1); g.drawImage(pic, -w / 2, -hh / 2, w, hh); g.restore(); } else R.draw(g, POSE[h.i][pose], h.x, h.y, hh, h.face < 0);
        } else R.draw(g, POSE[h.i][pose], h.x, h.y + (h.duck ? 0 : 0), h.duck ? 78 : 124, h.face < 0);
        g.globalAlpha = 1;
        if (h.act > 0 && h.i === 1) { g.strokeStyle = "rgba(155,226,255,.9)"; g.lineWidth = 10; g.beginPath(); g.arc(h.x + h.face * 20, h.y - 60, 80, h.face > 0 ? -1 : Math.PI - 1, h.face > 0 ? 1 : Math.PI + 1); g.stroke(); }
        if (!G.two() && h.i === G.active) { g.fillStyle = "#f2c21b"; g.beginPath(); g.moveTo(h.x - 10, h.y - 146); g.lineTo(h.x + 10, h.y - 146); g.lineTo(h.x, h.y - 132); g.fill(); }
      });
      fxs.forEach(p => { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 6, 0, 7); g.fill(); });
      g.restore();
      // page title, hand lettered in a caption box
      const cap = R.img("hud-caption"); if (R.ok(cap)) g.drawImage(cap, 6, 80, 400, 84); else { g.fillStyle = "#f2c21b"; g.fillRect(14, 90, 320, 60); }
      g.font = "bold 19px 'Comic Sans MS','Trebuchet MS',sans-serif"; g.textAlign = "center"; g.fillStyle = "#22264a"; g.fillText(cfg.title || "", 200, 129, 300);
      if (choice && choice.text) { g.fillStyle = "rgba(111,208,255," + (R.reduced ? 0.3 : 0.25 + 0.2 * Math.sin(t * 5)) + ")"; g.fillRect(0, 0, W, H); }
    }
    // Smash Mode on the comic pages (not in the versus race): Uncle Courtnee's picture grows and turns green
    const sm = hs[1], smash = cfg.versus ? null : { kind: "grow", active: () => sm.mega, toggle: function () {
      if (done) return "The page is over"; if (!sm.mega && sm.out > 0) return "Wait until Uncle Courtnee is back";
      sm.mega = !sm.mega; fx(sm.x, sm.y - 80, sm.mega ? "#3ddc4a" : "#9b5fff", 16); shakeT = sm.mega ? 0.4 : 0.15; R.sfx(sm.mega ? "grow" : "shrink"); if (sm.mega) { G.smashUsed = true; G.toast("COURTNEE SMASH!"); } return "";
    } };
    return { gl: false, update: update, smash: smash, smashNo: cfg.versus ? "No Mega Courtnee in a versus game: fair is fair!" : "", render: render, dispose: function () { G.center(""); const e = R.$("#power"); if (e) e.remove(); },
      peek: function () { return { hs: hs, rule: rule, top: top, tmp: c => tmp[c], looking: () => looking, haz: () => haz, foes: () => foes, boss: () => boss, orbs: () => L.orbs, ladders: () => L.ladders, gateX: gateX }; } };
  };
})();
