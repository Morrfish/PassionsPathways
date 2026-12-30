/* Hall of Sparks extras and the finale: the relay race (Eli), the fill-in story (Oliver), the last panel
   against the Great Blot, and choosing how the comic ends. All 2D on the canvas. */
(function () {
  "use strict";
  const R = window.R, G = R.G, SB = () => R.stageBits;
  const ARROWS = [["←", -1, 0], ["→", 1, 0], ["↑", 0, -1], ["↓", 0, 1]];

  /* ---------- relay foot race: tap to run, the partner cheers, pass the pencil baton ---------- */
  R.modes.relay = function (cfg) {
    const V = G.V, vs = !!cfg.versus, LEG = 100, LEGS = vs ? 1 : 4; let t = 0, done = false, go = 2.5;
    const run = [{ d: 0, v: 0, tap: 0, leg: 0, fum: 0 }, { d: 0, v: 0, tap: 0, leg: 0, fum: 0 }];      // in story mode only run[0] is used (the team)
    const eli = { d: 0, v: 7.6 }; let prompt = -1, pT = 2, cheerAI = 0, last = [0, 0], edge = [{ x: 0, y: 0 }, { x: 0, y: 0 }], handT = 0;
    const total = LEG * LEGS;
    G.hint(vs ? "Sprint! Tap [A] as fast as you can." : "Relay race against Eli! The RUNNER taps [A] fast. The partner CHEERS: push the stick the way the arrow shows for a speed boost. Each leg, you swap.", "sk-eli", 9);
    function dirEdge(i) { const c = G.ctl(i), e = edge[i]; let r = -1; const dx = Math.abs(c.x) > 0.6 ? Math.sign(c.x) : 0, dy = Math.abs(c.y) > 0.6 ? Math.sign(c.y) : 0; if (dx && dx !== e.x) r = dx < 0 ? 0 : 1; else if (dy && dy !== e.y) r = dy < 0 ? 2 : 3; e.x = dx; e.y = dy; return r; }
    function stepRunner(r, hero, dt) {
      const c = G.ctl(hero); r.fum -= dt;
      if (!G.human(hero)) { r.v += ((vs ? 7.9 : 8.2) + Math.sin(t * 1.3) * 0.5 - r.v) * dt * 3; }
      else { if (c.pa) { r.v = Math.min(10.5, r.v + 1.15); r.tap = 0.12; } r.v = Math.max(0, r.v - (2.2 + r.v * 0.55) * dt); }
      r.tap -= dt; if (r.fum > 0) r.v *= 0.5; if (go <= 0 && !done) r.d += r.v * dt;
    }
    function update(dt) {
      t += dt; if (go > 0) { go -= dt; G.center("<b>" + (go > 0.6 ? Math.ceil(go - 0.5) : "GO!") + "</b>"); if (go > 0.6) return; }
      if (vs) {
        for (let i = 0; i < 2; i++) { stepRunner(run[i], i, dt); G.hud(i, { hp: 0, max: 0, tool: "sk-eli", tname: "Tap " + R.btn("a") + " fast!" }); }
        G.center("Sprint <b>" + Math.max(0, Math.round(LEG - Math.max(run[0].d, run[1].d))) + "</b> m");
        if (!done && (run[0].d >= LEG || run[1].d >= LEG)) { done = true; G.vsWin = run[0].d > run[1].d ? 0 : 1; G.st[G.vsWin].ink += 10; G.win(); }
        return;
      }
      const r = run[0], leg = Math.min(LEGS - 1, Math.floor(r.d / LEG)), runner = leg % 2, fan = 1 - runner;
      if (leg !== r.leg) { r.leg = leg; handT = 1.2; R.sfx("swap"); G.toast("Pencil passed! " + G.heroes[runner].name + " runs!"); r.v = Math.max(r.v, 6); prompt = -1; pT = 1.5; }
      handT -= dt; stepRunner(r, runner, dt);
      pT -= dt;
      if (prompt < 0 && pT <= 0) { prompt = Math.floor(Math.random() * 4); pT = 1.7; cheerAI = R.rand(0.4, 0.9); } else if (prompt >= 0 && pT <= 0) { prompt = -1; pT = 0.7; }
      let press = dirEdge(fan); if (!G.human(fan) && prompt >= 0) { cheerAI -= dt; if (cheerAI <= 0) { press = Math.random() < 0.85 ? prompt : (prompt + 1) % 4; cheerAI = 9; } }
      if (prompt >= 0 && press >= 0) { if (press === prompt) { r.v = Math.min(12, r.v + 2.4); G.ink(fan, 1); R.sfx("n" + prompt); } else R.sfx("bad"); prompt = -1; pT = 0.8; }
      if (Math.floor(r.d / 10) > last[0]) { last[0] = Math.floor(r.d / 10); G.st[runner].ink++; }
      if (go <= 0 && !done) eli.d += (eli.v + Math.sin(t * 0.7) * 0.4 + (eli.d < r.d - 25 ? 0.9 : eli.d > r.d + 25 ? -0.9 : 0)) * dt;
      G.center("Leg <b>" + (leg + 1) + "</b> of 4 · " + Math.max(0, Math.round(total - r.d)) + " m<br>" + (r.d >= eli.d ? "Ahead of Eli!" : "Eli is ahead!"));
      for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: i === runner ? "pen-0" : "hud-hand", tname: i === runner ? "RUNNER: tap " + R.btn("a") + " fast" : "CHEER: follow the arrow" });
      if (!done && r.d >= total) { done = true; if (r.d > eli.d) { G.toast("You beat Eli!"); G.page(); } else G.toast("So close! Eli is fast."); G.win(); }
      update.runner = runner; update.prompt = prompt; update.pT = pT;
    }
    function render(g, W, H) {
      const sky = R.img("sky-kingdom"); g.fillStyle = "#8fd0f5"; g.fillRect(0, 0, W, H); if (R.ok(sky)) g.drawImage(sky, 0, 0, W, 400);
      const lead = vs ? Math.max(run[0].d, run[1].d) : run[0].d, PX = 26, camD = lead - (W * 0.35) / PX, sx = d => (d - camD) * PX;
      if (R.dress) { if (R.have("bg-stadium")) R.dress.cover(g, "bg-stadium", 0, 0, W, 400, null, 0.1); else R.dress.layer(g, "par-hills", camD * PX, 0.2, 196, 200, W); }      // the painted stadium has its own field: flags and grandstand kept in view
      g.fillStyle = SB().pat(g, "grass", "#4fae4a"); g.fillRect(0, 380, W, H - 380);
      // a white rail fence and bunting between the crowd and the track
      g.strokeStyle = "#22264a"; g.lineWidth = 2; for (let x = -((camD * PX * 0.6) % 46); x < W; x += 46) { g.fillStyle = "#fffaf0"; g.fillRect(x, 392, 8, 44); g.strokeRect(x, 392, 8, 44); }
      g.fillStyle = "#fffaf0"; g.fillRect(0, 400, W, 7); g.fillRect(0, 418, W, 7); g.fillStyle = "rgba(34,38,74,.5)"; g.fillRect(0, 407, W, 2); g.fillRect(0, 425, W, 2);
      for (let x = -((camD * PX * 0.6) % 60), k = Math.floor(camD * PX * 0.6 / 60); x < W; x += 60, k++) { g.fillStyle = ["#e2504a", "#f2c21b", "#3f8fd8", "#6dc45a", "#9b5fd0"][((k % 5) + 5) % 5]; g.beginPath(); g.moveTo(x, 372); g.lineTo(x + 44, 372); g.lineTo(x + 22, 398); g.closePath(); g.fill(); g.stroke(); }
      g.strokeStyle = "#22264a"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 372); g.lineTo(W, 372); g.stroke();
      g.fillStyle = "#c8553a"; g.fillRect(0, 440, W, 200); g.strokeStyle = "#fff"; g.lineWidth = 4; [440, 506, 572, 640].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
      for (let d = Math.floor(camD / 10) * 10; d < camD + W / PX + 10; d += 10) { const x = sx(d); g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(x, 440, 3, 200); if (d % 100 === 0 && d > 0 && d <= total) { g.fillStyle = d >= total ? "#1b1b22" : "#f2c21b"; g.fillRect(x - 6, 440, 12, 200); SB().label(g, d >= total ? "FINISH" : "PASS!", x, 425, 30, "#fff"); } }
      ["sk-karah", "sk-felix", "sk-oliver", "sk-laurel", "sk-dog"].forEach((n, i) => R.draw(g, n, sx(Math.floor(camD / 40) * 40 + 20 + i * 14) % (W + 200), 420 + (i % 2) * 8 - Math.abs(Math.sin(t * 6 + i)) * 10, 120));
      if (vs) { for (let i = 0; i < 2; i++) { const r = run[i], bob = Math.abs(Math.sin(t * (6 + r.v))) * 8; R.draw(g, i ? "c-run" : "r-run", sx(r.d), 520 + i * 100 - bob, 150); } }
      else {
        const r = run[0], runner = update.runner || 0, bob = Math.abs(Math.sin(t * (6 + r.v))) * 8;
        R.draw(g, "sk-eli", sx(eli.d), 520 - Math.abs(Math.sin(t * 13)) * 8, 150);
        R.draw(g, runner ? "c-run" : "r-run", sx(r.d), 624 - bob, 160);
        const nextPass = (Math.floor(r.d / LEG) + 1) * LEG; if (nextPass < total) R.draw(g, runner ? "r-stand" : "c-stand", sx(nextPass) + 30, 624, 150, true);
        const fan = 1 - runner; R.draw(g, fan ? "c-laugh" : "r-laugh", 110, 700, 190);
        if (update.prompt >= 0) { g.fillStyle = "#fff4d6"; g.strokeStyle = "#1b1b22"; g.lineWidth = 6; g.beginPath(); g.arc(250, 560, 54, 0, 7); g.fill(); g.stroke(); SB().label(g, ARROWS[update.prompt][0], 250, 586, 74, "#e2504a"); g.fillStyle = "#f2c21b"; g.fillRect(200, 624, 100 * Math.max(0, update.pT / 1.7), 8); }
        g.fillStyle = "#1b1b22"; g.fillRect(W / 2 - 152, 660, 304, 22); g.fillStyle = r.v > 8 ? "#6dd66a" : "#f2c21b"; g.fillRect(W / 2 - 150, 662, 300 * Math.min(1, r.v / 11), 18);
      }
    }
    return { gl: false, update: update, render: render, dispose: function () { G.center(""); } };
  };

  /* ---------- Oliver's fill-in story: take turns wrecking it ---------- */
  const TALES = [
    ["Once upon a time, a brave knight named Sir {0} rode a {1} all the way to the Castle of {2}. At the gate stood a dragon who was {3}. \"Halt!\" said the dragon. \"Nobody gets in without a {4}!\" So the knight gave it one, and they shared a plate of {5} and were friends forever.",
      [["Noodle", "Fluffernutter", "Rick the Unready", "Burp"], ["giant chicken", "squeaky shopping cart", "very slow snail", "rocket couch"], ["Stinky Socks", "Eternal Mondays", "Mashed Potatoes", "Wobble"], ["knitting a sweater", "afraid of butterflies", "practicing the tuba", "doing a handstand"], ["rubber duck", "signed permission slip", "juggling pickle", "secret handshake"], ["glitter spaghetti", "moon cheese", "pancakes with ketchup", "pizza crusts"]]],
    ["Captain {0} flew the starship {1} to the planet of {2}. The aliens there only spoke in {3}. \"Take us to your {4},\" said the captain. The aliens laughed so hard they turned {5}, and that is how the first space party started.",
      [["Courtnee of the Hood", "Wigglebottom", "Bob", "Sneezy McGee"], ["Flying Meatball", "Rusty Bathtub", "Mighty Pencil", "Banana One"], ["Lost Left Shoes", "Jelly", "Loud Chewing", "Naps"], ["burps", "opera songs", "dad jokes", "kazoo honks"], ["snack drawer", "best dancer", "grandma", "biggest pillow"], ["purple with polka dots", "into tiny puppets", "inside out", "sparkly"]]]
  ];
  R.modes.story = function (cfg) {
    const tale = TALES[(cfg.tale || 0) % TALES.length], picks = []; let t = 0, turn = 0, wait = 0.8, shown = false, aiT = 0, reading = 0, done = false;
    function ask() {
      shown = true; const hero = turn % 2, opts = tale[1][turn];
      const e = R.el("div", "scr dim on", '<div class="panel"><h2>' + G.heroes[hero].name + ', wreck the story!</h2><p class="sub">' + preview() + '</p><div class="row" style="max-width:36em">' +
        opts.map((o, i) => '<button class="btn fx' + (hero ? " blue" : "") + '" data-i="' + i + '"' + (i ? "" : " data-first") + ' style="min-width:11em">' + o + "</button>").join("") + "</div></div>", R.$("#screens")); e.id = "mad";
      R.$$("button", e).forEach(bt => bt.onclick = () => choose(+bt.dataset.i));
      G.show("mad"); aiT = 1.6;
    }
    function choose(i) { const hero = turn % 2; picks.push(tale[1][turn][i]); G.ink(hero, 2 + (i % 3)); const e = R.$("#mad"); if (e) e.remove(); G.show(null); shown = false; turn++; wait = 0.5; if (turn >= tale[1].length) { reading = 0.01; R.sfx("win"); } }
    function preview() { return tale[0].replace(/\{(\d)\}/g, (m, k) => picks[+k] ? "<b>" + picks[+k] + "</b>" : (+k === turn ? "<b>[ ??? ]</b>" : "____")); }
    G.hint("Oliver's storybook has holes in it! Take turns picking the silliest word for each blank.", "sk-oliver", 6);
    return {
      gl: false, noSwap: true,
      update: function (dt) {
        t += dt;
        if (reading > 0) { reading += dt; if (reading > 3 && !done && (G.ctl(0).pa || G.ctl(1).pa || R.nav.ok || reading > 16)) { done = true; G.page(); G.win(); } return; }
        if (!shown) { wait -= dt; if (wait <= 0) ask(); }
        G.center("Blank <b>" + Math.min(turn + 1, 6) + "</b> of 6");
        for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: "sk-oliver", tname: i === turn % 2 ? "Your pick!" : "Wait…" });
      },
      uiTick: function (dt) { if (shown && !G.human(turn % 2)) { aiT -= dt; if (aiT <= 0) choose(Math.floor(Math.random() * 4)); } },
      render: function (g, W, H) {
        const FONT = "'Comic Sans MS','Trebuchet MS',sans-serif", RED = w => w === w.toUpperCase() && /[A-Z]{2}/.test(w);
        const words = tale[0].replace(/\{(\d)\}/g, (m, k) => picks[+k] ? picks[+k].toUpperCase() : "____").split(" "), title = reading > 0 ? "The story, wrecked:" : "Oliver's Story";
        const bg = R.img("bg-storytime");
        if (R.ok(bg) && R.dress && R.dress.cover(g, "bg-storytime", 0, 0, W, H, null, 0.5)) {
          // the painted storytelling corner: the story is written on the two blank pages of the big open book
          const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), u = bg.naturalWidth / 1536, ox = (W - bg.naturalWidth * k) / 2, oy = (H - bg.naturalHeight * k) / 2;
          const px = v => ox + v * u * k, py = v => oy + v * u * k;
          const cols = [[Math.max(20, px(304)), Math.min(W - 20, px(742))], [Math.max(20, px(808)), Math.min(W - 20, px(1240))]], top = Math.max(70, py(262)), bot = Math.min(H - 60, py(735));
          R.draw(g, "sk-oliver", 92, H - 6, 210); R.draw(g, "r-laugh", W - 150, H - 4, 150); R.draw(g, "c-laugh", W - 62, H - 4, 150, true);
          let size = 28, lines;
          for (; size >= 15; size -= 1) {          // the biggest letters with which the whole story fits on the two pages
            g.font = size + "px " + FONT; const lh = Math.round(size * 1.42), per = Math.floor((bot - top - size * 1.3) / lh); lines = [[], []]; let c = 0, row = 0, x = cols[0][0], fits = true;
            for (const w of words) { const ww = g.measureText(w + " ").width; if (x + ww > cols[c][1] + size * 0.3) { row++; if (row >= per) { c++; row = 0; if (c > 1) { fits = false; break; } } x = cols[c][0]; } lines[c].push([w, x, top + size * 1.3 + (row + 1) * lh]); x += ww; }
            if (fits) break;
          }
          g.textAlign = "left"; g.fillStyle = "#22264a"; g.font = "bold " + Math.round(size * 1.15) + "px " + FONT; g.fillText(title, cols[0][0], top + size * 1.1);
          g.font = size + "px " + FONT; lines.forEach(col => col.forEach(function (q) { g.fillStyle = RED(q[0]) ? "#c8322c" : "#22264a"; g.fillText(q[0], q[1], q[2]); }));
        } else {
          g.fillStyle = SB().pat(g, "paper", "#fff4d6"); g.fillRect(0, 0, W, H);
          R.draw(g, "sk-oliver", 150, H - 40, 330); R.draw(g, "r-laugh", W - 250, H - 30, 220); R.draw(g, "c-laugh", W - 110, H - 30, 220, true);
          g.fillStyle = "#22264a"; g.textAlign = "left"; g.font = "bold 34px " + FONT; g.fillText(title, 300, 90);
          g.font = "28px " + FONT; let x = 300, y = 150; const maxX = W - 320;
          words.forEach(function (w) { const ww = g.measureText(w + " ").width; if (x + ww > maxX) { x = 300; y += 42; } g.fillStyle = RED(w) ? "#e2504a" : "#22264a"; g.fillText(w, x, y); x += ww; });
        }
        if (reading > 3) SB().label(g, "Press " + R.btn("a").split(" / ")[0] + " to go on", W / 2, H - 30, 28, "#f2c21b");
      },
      dispose: function () { G.center(""); const e = R.$("#mad"); if (e) e.remove(); }
    };
  };

  /* ---------- the last panel: Rick draws the line through the Great Blot while Courtnee guards the pencil ---------- */
  R.modes.lastpanel = function (cfg) {
    const V = G.V; let t = 0, done = false, round = 0, prog = 0, px = 120, py = 400, sx = V.w * 0.6, sy = 420, blobT = 1.5, stunT = 0, five = [0, 0], fin = false;
    const blobs = [], fxs = [], ROUNDS = 3, N = 26, ART = ["blot-crown", "blot-blob", "blot-puddle"];
    const path = i => { const u = i / (N - 1), x = 110 + u * (V.w - 220); return [x, 390 + Math.sin(u * Math.PI * (2 + round)) * (120 + round * 20)]; };
    G.hint("The last panel! Rick: draw the line through the Great Blot, dot by dot. Courtnee: move the light sword to pop the ink blobs before they hit the pencil!", "blot-crown", 10);
    function update(dt) {
      t += dt; const Rk = G.ctl(0), Ct = G.ctl(1);
      if (fin) {
        five[0] -= dt; five[1] -= dt; if (Rk.pt || Rk.pa) five[0] = 1.5; if (Ct.pt || Ct.pa) five[1] = 1.5;
        if (!G.human(0) && five[1] > 0) five[0] = 1; if (!G.human(1) && five[0] > 0) five[1] = 1;
        G.center("<b>HIGH FIVE!</b><br>Both press " + R.btn("t"));
        if (five[0] > 0 && five[1] > 0 && !done) { done = true; G.five(); G.page(); G.win(); }
        return;
      }
      const tgt = path(Math.min(N - 1, prog));
      if (!G.human(0)) { const a = G.resetAI(0); a.x = R.clamp((tgt[0] - px) / 30, -1, 1); a.y = R.clamp((tgt[1] - py) / 30, -1, 1); }
      if (!G.human(1)) { const a = G.resetAI(1); let b = null, bd = 1e9; blobs.forEach(q => { const d = Math.hypot(q.x - px, q.y - py); if (d < bd) { bd = d; b = q; } }); const tx = b ? b.x : px + 80, ty = b ? b.y : py - 60; a.x = R.clamp((tx - sx) / 30, -1, 1); a.y = R.clamp((ty - sy) / 30, -1, 1); }
      stunT -= dt;
      if (stunT <= 0) { px = R.clamp(px + Rk.x * 330 * dt, 60, V.w - 60); py = R.clamp(py + Rk.y * 330 * dt, 150, 640); }
      sx = R.clamp(sx + Ct.x * 620 * dt, 60, V.w - 60); sy = R.clamp(sy + Ct.y * 620 * dt, 130, 650);
      if (Math.hypot(tgt[0] - px, tgt[1] - py) < 46 && stunT <= 0) { prog++; G.st[0].ink++; R.sfx("tick"); if (prog >= N) { round++; prog = 0; blobs.length = 0; R.sfx("boom"); G.toast(round < ROUNDS ? "The line cuts through! It shrinks!" : "One more thing…"); if (round >= ROUNDS) { fin = true; R.sfx("win"); } } }
      blobT -= dt; if (blobT <= 0) { blobT = R.lerp(1.5, 0.85, round / ROUNDS) * (G.two() ? 1 : 1.15); const bx = V.w / 2 + R.rand(-80, 80), by = 330; const d = Math.hypot(px - bx, py - by) || 1; blobs.push({ x: bx, y: by, vx: (px - bx) / d * (190 + round * 30), vy: (py - by) / d * (190 + round * 30), t: 5 }); R.sfx("shoot"); }
      for (let i = blobs.length - 1; i >= 0; i--) { const b = blobs[i]; b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; let dead = b.t <= 0 || b.x < 0 || b.x > V.w || b.y > 720 || b.y < 60;
        if (!dead && Math.hypot(b.x - sx, b.y - sy) < 74) { dead = true; G.ink(1, 1); R.sfx("hit"); for (let k = 0; k < 6; k++) fxs.push({ x: b.x, y: b.y, vx: R.rand(-200, 200), vy: R.rand(-200, 200), t: 0.4 }); }
        if (!dead && Math.hypot(b.x - px, b.y - py) < 40) { dead = true; stunT = 0.8; prog = Math.max(0, prog - 3); R.sfx("splat"); G.st[1].falls++; G.toast("Splat! The line smudged"); }
        if (dead) blobs.splice(i, 1); }
      for (let i = fxs.length - 1; i >= 0; i--) { const p = fxs[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t <= 0) fxs.splice(i, 1); }
      let s = ""; for (let i = 0; i < ROUNDS; i++) s += i < ROUNDS - round ? "●" : "○"; G.center("The Great Blot<br><b>" + s + "</b>");
      G.hud(0, { hp: 0, max: 0, tool: "pen-" + (R.S.pencil || 0), tname: "PENCIL: follow the dots" }); G.hud(1, { hp: 0, max: 0, tool: "s-sword", tname: "SWORD: pop the ink blobs" });
    }
    function render(g, W, H) {
      g.fillStyle = "#0e0e1c"; g.fillRect(0, 0, W, H); const ink = SB().pat(g, "ink", "#15151f"); g.fillStyle = ink; g.fillRect(0, 0, W, H);
      g.fillStyle = SB().pat(g, R.img("papercrumple") ? "papercrumple" : "paper", "#fff4d6"); g.fillRect(40, 110, W - 80, 570); g.strokeStyle = "#22264a"; g.lineWidth = 8; g.strokeRect(40, 110, W - 80, 570);
      const sc = fin ? 0.25 : 1 - round * 0.25; R.draw(g, fin ? "blot-shrink" : ART[Math.min(2, round)], W / 2 + Math.sin(t * 2) * 10, fin ? 330 : 560, 420 * sc + 60);
      if (!fin) { for (let i = 0; i < N; i++) { const p = path(i); if (i < prog) { if (i > 0) { const q = path(i - 1); g.strokeStyle = "#f2c21b"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.stroke(); } } else { g.fillStyle = i === prog ? "#e2504a" : "rgba(34,38,74,.45)"; g.beginPath(); g.arc(p[0], p[1], i === prog ? 14 + Math.sin(t * 8) * 4 : 7, 0, 7); g.fill(); } } }
      blobs.forEach(b => R.draw(g, "ink-drop", b.x, b.y, 64, false, true, t * 4));
      fxs.forEach(p => { g.fillStyle = "#15151f"; g.beginPath(); g.arc(p.x, p.y, 7, 0, 7); g.fill(); });
      if (!fin) { R.draw(g, "s-sword", sx, sy, 150, false, true, 0.5); g.strokeStyle = "rgba(111,208,255,.6)"; g.lineWidth = 5; g.beginPath(); g.arc(sx, sy, 74, 0, 7); g.stroke();
      g.globalAlpha = stunT > 0 && Math.floor(t * 14) % 2 ? 0.3 : 1; R.draw(g, "pen-" + (R.S.pencil || 0), px + 26, py - 62, 150, false, true, 2.5); g.globalAlpha = 1; }
      R.draw(g, fin ? "tm-highfive" : "r-draw", fin ? W / 2 : 110, H + 20, fin ? 330 : 200); if (!fin) R.draw(g, "c-sword", W - 110, H + 20, 200, true);
      g.font = "bold 24px 'Comic Sans MS','Trebuchet MS',sans-serif"; g.textAlign = "left"; g.fillStyle = "#f2c21b"; g.fillText("THE LAST PANEL", 54, 96);
    }
    return { gl: false, update: update, render: render, dispose: function () { G.center(""); } };
  };

  /* ---------- how does the comic end? the players choose the last panels ---------- */
  R.ENDINGS = {
    friends: ["Everybody gets a pencil", "On the last page, Rick and Courtnee hand a pencil to every creature in the sketchbook. Now everybody draws. Even the Blot gets a small one."],
    sequel: ["To be continued!", "On the last page, a door opens on a brand new chapter nobody has drawn yet. The two friends look at each other. TO BE CONTINUED…"],
    home: ["Home in time for breakfast", "On the last page, the two friends step out of the book just as the sun comes up, and the whole family finds them asleep at the drawing table, smiling."]
  };
  R.modes.finale = function () {
    let shown = false, t = 0, done = false, aiT = 0;
    function pick(k) { R.S.ending2 = k; R.save(); const e = R.$("#fin"); if (e) e.remove(); G.show(null); if (!done) { done = true; G.win(); } }
    return {
      gl: false, noSwap: true,
      update: function (dt) {
        t += dt; if (shown || t < 0.6) return; shown = true;
        const e = R.el("div", "scr dim on", '<div class="panel"><h2>Finish the comic</h2><p class="sub">The Great Blot is just a small, friendly puddle now. The last page is still empty. One of you draws, one of you letters. How does the comic end?</p>' +
          Object.keys(R.ENDINGS).map((k, i) => '<button class="btn fx' + (i ? " alt" : "") + '" data-k="' + k + '"' + (i ? "" : " data-first") + ">" + R.ENDINGS[k][0] + "</button>").join("") + "</div>", R.$("#screens")); e.id = "fin";
        R.$$("button", e).forEach(bt => bt.onclick = () => pick(bt.dataset.k)); G.show("fin");
      },
      render: function (g, W, H) { g.fillStyle = SB().pat(g, "paper", "#fff4d6"); g.fillRect(0, 0, W, H); R.draw(g, "blot-puddle", W / 2, H / 2 + 60, 200); R.draw(g, "tm-bow", W / 2, H - 20, 300); },
      dispose: function () { const e = R.$("#fin"); if (e) e.remove(); }
    };
  };
})();
