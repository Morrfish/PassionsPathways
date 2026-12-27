/* The Felt Theater: 2D stage acts drawn on a canvas. Every act gives the two heroes different jobs.
   cfg.act: "spot" (spotlight and dance), "pies" (pies and tomatoes), "band" (rhythm), "cannon", "diva" (boss). */
(function () {
  "use strict";
  const R = window.R, G = R.G;
  const POSE = [{ stand: "r-stand", run: "r-run", jump: "r-jump", act: "r-draw", happy: "r-laugh" }, { stand: "c-stand", run: "c-run", jump: "c-jump", act: "c-bow", happy: "c-laugh" }];
  function pat(g, name, fallback) { const i = R.img(name); if (!R.ok(i)) return fallback; try { return g.createPattern(i, "repeat"); } catch (e) { return fallback; } }
  function backdrop(g, W, H, t, art) {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, art && art.sky0 || "#2a1640"); bg.addColorStop(1, art && art.sky1 || "#5a2a50"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // the painted set behind the act: ChatGPT's bg-theater when it is there, the world picture until then
    const back = art && art.back || (art && art.sky0 ? "" : R.have("bg-theater") ? "bg-theater" : "world-04");
    if (back && R.dress && R.dress.cover(g, back, 0, 0, W, 478)) { const sh = g.createLinearGradient(0, 0, 0, 478); sh.addColorStop(0, "rgba(20,8,34,.5)"); sh.addColorStop(0.6, "rgba(20,8,34,.28)"); sh.addColorStop(1, "rgba(20,8,34,.55)"); g.fillStyle = sh; g.fillRect(0, 0, W, 478); }
    for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(255,240,180," + (0.25 + 0.2 * Math.sin(t * 2 + i)) + ")"; g.beginPath(); g.arc((i * 137) % W, 70 + (i * 71) % 300, 3, 0, 7); g.fill(); }
    g.fillStyle = pat(g, art && art.floor || "stage", "#a8642a"); g.save(); g.translate(0, 470); g.scale(0.5, 0.5); g.fillRect(0, 0, W * 2, 400); g.restore();
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, 470, W, 8);
    // footlights along the front of the stage
    for (let x = 60; x < W; x += 120) { const glow = g.createRadialGradient(x, 474, 2, x, 474, 60); glow.addColorStop(0, "rgba(255,236,150,.5)"); glow.addColorStop(1, "rgba(255,236,150,0)"); g.fillStyle = glow; g.fillRect(x - 60, 414, 120, 120); g.fillStyle = "#f2c21b"; g.beginPath(); g.arc(x, 476, 7, Math.PI, 0); g.fill(); g.strokeStyle = "#3a2a20"; g.lineWidth = 2; g.stroke(); }
  }
  function curtains(g, W, H, art) {
    g.fillStyle = pat(g, art && art.curtain || "felt", "#b01818");
    g.save(); g.scale(0.5, 0.5); g.fillRect(0, 0, 150, H * 2); g.fillRect(W * 2 - 150, 0, 150, H * 2); g.fillRect(0, 0, W * 2, 110); g.restore();
    g.fillStyle = "rgba(0,0,0,.2)"; for (let x = 0; x < 75; x += 25) { g.fillRect(x, 0, 6, H); g.fillRect(W - x - 6, 0, 6, H); }
    // a scalloped pelmet with gold trim and tassels along the top
    g.fillStyle = pat(g, art && art.curtain || "felt", "#b01818"); g.strokeStyle = "#f2c21b"; g.lineWidth = 5;
    for (let x = 0; x < W; x += 107) { g.beginPath(); g.moveTo(x, 50); g.quadraticCurveTo(x + 53, 104, x + 107, 50); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, 54); g.quadraticCurveTo(x + 53, 104, x + 107, 54); g.stroke(); }
    g.fillStyle = "#f2c21b"; g.fillRect(0, 50, W, 7); for (let x = 0; x <= W; x += 107) { g.beginPath(); g.arc(x, 62, 8, 0, 7); g.fill(); g.fillRect(x - 3, 62, 6, 20); }
    // the audience, front row
    const crowd = art && art.crowd || ["p-manager", "p-drummer", "p-mouse", "p-rabbit", "p-chef", "p-chicken"];
    for (let i = 0; i < 9; i++) R.draw(g, crowd[i % crowd.length], 60 + i * (W - 120) / 8, H + 62, 120);
    g.fillStyle = "rgba(20,10,30,.45)"; g.fillRect(0, H - 62, W, 62);
  }
  function hero(g, i, x, y, h, pose, flip) { R.draw(g, POSE[i][pose] || POSE[i].stand, x, y, h, flip); }
  function label(g, text, x, y, size, col) { g.font = "bold " + size + "px 'Comic Sans MS','Trebuchet MS',sans-serif"; g.textAlign = "center"; g.lineWidth = size / 5; g.strokeStyle = "#1b1b22"; g.strokeText(text, x, y); g.fillStyle = col || "#fff"; g.fillText(text, x, y); }
  function meter(v, goal, word) { let s = ""; const n = 10, f = Math.min(n, Math.floor(v / goal * n)); for (let i = 0; i < n; i++) s += i < f ? "■" : "□"; return (word || "Applause") + "<br><b>" + s + "</b>"; }
  const ARROWS = [["←", -1, 0], ["→", 1, 0], ["↑", 0, -1], ["↓", 0, 1]];

  R.modes.stage = function (cfg) {
    const act = cfg.act, vs = !!cfg.versus, V = G.V; let t = 0, done = false, sub = null;
    const st = { score: 0, goal: cfg.goal || 100 };
    function win(w) { if (done) return; done = true; if (vs) G.vsWin = w; if (!vs && cfg.pageAt && st.bonus) G.page(); G.win(); }
    const edge = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    function dirEdge(i) {      // a fresh push of the stick in one direction: returns index into ARROWS or -1
      const c = G.ctl(i), e = edge[i]; let r = -1; const dx = Math.abs(c.x) > 0.6 ? Math.sign(c.x) : 0, dy = Math.abs(c.y) > 0.6 ? Math.sign(c.y) : 0;
      if (dx && dx !== e.x) r = dx < 0 ? 0 : 1; else if (dy && dy !== e.y) r = dy < 0 ? 2 : 3; e.x = dx; e.y = dy; return r;
    }

    /* ---------- spotlight and dance ---------- */
    if (act === "spot") {
      let dancer = 1, dx = V.w / 2, lx = V.w / 2, ly = 520, prompt = -1, pT = 1.5, pose = "stand", poseT = 0, jump = 0, half = false, aiT = 0, lit = false, combo = 0;
      G.hint("One hero DANCES: push the stick the way the arrow shows. The other runs the SPOTLIGHT: keep the dancer in the light, or the steps do not count!", "p-manager", 9);
      sub = {
        update: function (dt) {
          const lightman = 1 - dancer, D = G.ctl(dancer), L = G.ctl(lightman);
          if (!G.human(lightman)) { const a = G.resetAI(lightman); a.x = R.clamp((dx - lx) / 60, -1, 1); a.y = R.clamp((440 - jump - ly) / 60, -1, 1); }
          lx = R.clamp(lx + L.x * 560 * dt, 80, V.w - 80); ly = R.clamp(ly + L.y * 420 * dt, 260, 620);
          lit = Math.hypot(lx - dx, ly - (440 - jump)) < 135;
          pT -= dt; poseT -= dt; jump = Math.max(0, jump - 300 * dt);
          if (prompt < 0 && pT <= 0) { prompt = Math.floor(Math.random() * 4); if ((dx < 220 && prompt === 0) || (dx > V.w - 220 && prompt === 1)) prompt = 1 - prompt; pT = 1.6; aiT = R.rand(0.3, 0.8); }
          else if (prompt >= 0 && pT <= 0) { prompt = -1; pT = 0.5; combo = 0; }
          let press = dirEdge(dancer);
          if (!G.human(dancer) && prompt >= 0) { aiT -= dt; if (aiT <= 0) { press = Math.random() < 0.88 ? prompt : (prompt + 1) % 4; aiT = 9; } }
          if (prompt >= 0 && press >= 0) {
            if (press === prompt) {
              const a = ARROWS[prompt]; dx = R.clamp(dx + a[1] * 120, 150, V.w - 150); if (a[2] < 0) jump = 110; pose = a[2] > 0 ? "act" : a[2] < 0 ? "jump" : "run"; poseT = 0.45; combo++;
              if (lit) { st.score += 4 + Math.min(4, combo); G.ink(dancer, 1); G.st[lightman].ink += 1; R.sfx("n" + prompt); } else { R.sfx("bad"); G.toast("In the dark! Light the dancer!"); }
            } else { R.sfx("bad"); combo = 0; }
            prompt = -1; pT = 0.55;
          }
          if (!half && st.score >= st.goal / 2) { half = true; dancer = 1 - dancer; G.toast("Swap! " + G.heroes[dancer].name + " dances!"); R.sfx("swap"); prompt = -1; pT = 1.5; }
          if (st.score >= st.goal) { st.bonus = true; win(); }
          G.center(meter(st.score, st.goal));
          for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: i === dancer ? "p-chicken" : "hud-burst", tname: i === dancer ? "DANCER: follow the arrows" : "SPOTLIGHT: light the dancer" });
        },
        render: function (g, W, H) {
          backdrop(g, W, H, t); const lm = 1 - dancer;
          hero(g, lm, lm ? W - 150 : 150, 640, 190, "act", lm === 1);
          hero(g, dancer, dx, 600 - jump, 230, poseT > 0 ? pose : "stand", Math.sin(t * 3) > 0);
          // darkness with a hole of light
          g.save(); g.fillStyle = "rgba(10,6,24,.72)"; g.beginPath(); g.rect(0, 0, W, H); g.arc(lx, ly, 135, 0, Math.PI * 2, true); g.fill("evenodd"); g.restore();
          g.strokeStyle = "rgba(255,240,170,.9)"; g.lineWidth = 5; g.beginPath(); g.arc(lx, ly, 135, 0, 7); g.stroke();
          g.fillStyle = "rgba(255,240,170,.12)"; g.beginPath(); g.moveTo(lm ? W - 150 : 150, 470); g.lineTo(lx - 135, ly); g.lineTo(lx + 135, ly); g.fill();
          if (prompt >= 0) { g.fillStyle = "#fff4d6"; g.strokeStyle = "#1b1b22"; g.lineWidth = 6; g.beginPath(); g.arc(dx, 300 - jump, 52, 0, 7); g.fill(); g.stroke(); label(g, ARROWS[prompt][0], dx, 326 - jump, 72, "#e2504a"); g.fillStyle = "#f2c21b"; g.fillRect(dx - 50, 360 - jump, 100 * Math.max(0, pT / 1.6), 8); }
          curtains(g, W, H);
        }
      };
    }

    /* ---------- pies and tomatoes ---------- */
    if (act === "pies") {
      const things = [], pos = [V.w * 0.4, V.w * 0.6], stun = [0, 0], up = [0, 0]; let spawnT = 1, tomT = 3, LEN = cfg.time || 60, caught = [0, 0];
      G.hint(vs ? "Catch more pies than your friend! Hold [B] to hide under your umbrella when tomatoes fly." : "Courtnee: catch the flying PIES. Rick: hold [B] to draw an umbrella and block the critics' TOMATOES before they hit Courtnee!", "it-pie", 9);
      sub = {
        update: function (dt) {
          spawnT -= dt; tomT -= dt;
          if (spawnT <= 0) { spawnT = R.rand(0.7, 1.3); const fromL = Math.random() < 0.5; things.push({ k: "pie", x: fromL ? 60 : V.w - 60, y: R.rand(200, 320), vx: (fromL ? 1 : -1) * R.rand(160, 420), vy: -R.rand(160, 300) }); }
          if (tomT <= 0) { tomT = R.rand(1.6, 2.6); const tg = vs ? (Math.random() < 0.5 ? 0 : 1) : 1, sx = Math.random() < 0.5 ? 130 : V.w - 130; things.push({ k: "tom", x: sx, y: 130, vx: (pos[tg] - sx) / 1.1, vy: 60, tg: tg }); R.sfx("shoot"); }
          for (let i = 0; i < 2; i++) {
            const c = G.ctl(i);
            if (!G.human(i)) {
              const a = G.resetAI(i); let tx = pos[i];
              if (i === 0 && !vs) { const tm = things.find(q => q.k === "tom"); tx = tm ? pos[1] : pos[1] - 110; a.b = tm && tm.y > 200 ? 1 : 0; }
              else { let best = null; things.forEach(q => { if (q.k === "pie" && q.y > 150 && (!best || q.y > best.y)) best = q; }); if (best) tx = best.x + best.vx * 0.25; const tm = things.find(q => q.k === "tom" && q.tg === i && q.y > 300); a.b = vs && tm ? 1 : 0; }
              a.x = R.clamp((tx - pos[i]) / 50, -1, 1);
            }
            stun[i] -= dt; up[i] = c.b ? 1 : 0;
            if (stun[i] <= 0) pos[i] = R.clamp(pos[i] + c.x * (up[i] ? 260 : 480) * dt, 110, V.w - 110);
          }
          for (let k = things.length - 1; k >= 0; k--) {
            const o = things[k]; o.vy += 520 * dt; o.x += o.vx * dt; o.y += o.vy * dt; let dead = o.y > 640 || o.x < 40 || o.x > V.w - 40;
            for (let i = 0; i < 2 && !dead; i++) {
              const dxp = Math.abs(o.x - pos[i]);
              if (o.k === "pie" && o.vy > 0 && o.y > 400 && o.y < 520 && dxp < 70 && stun[i] <= 0) {
                if (!vs && i === 0) { if (o.y > 430) { dead = true; stun[0] = 0.8; R.sfx("splat"); G.toast("Splat! Right in Rick's face"); G.st[0].falls++; } }
                else if (!up[i]) { dead = true; caught[i]++; G.ink(i, 1); st.score += vs ? 0 : 7; }
              }
              if (o.k === "tom" && o.y > 330 && o.y < 520) {
                const ux = (!vs ? pos[0] : pos[i]), blocker = !vs ? 0 : i;
                if (up[blocker] && Math.abs(o.x - ux) < 95 && o.y < 420) { dead = true; G.ink(blocker, 1); R.sfx("hit"); st.score += vs ? 0 : 3; }
                else if (o.y > 420 && dxp < 55 && (vs || i === 1) && stun[i] <= 0) { dead = true; stun[i] = 1.1; R.sfx("splat"); G.st[i].falls++; }
              }
            }
            if (dead) things.splice(k, 1);
          }
          if (vs) { G.center("Pie catch<br><b>" + Math.max(0, Math.ceil(LEN - t)) + "</b>"); if (t > LEN) win(caught[0] === caught[1] ? -1 : caught[0] > caught[1] ? 0 : 1); }
          else { G.center(meter(st.score, st.goal)); if (st.score >= st.goal) { st.bonus = G.st[1].falls < 3; win(); } }
          for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: (!vs && i === 0) ? "draw-umbrella" : "it-pie", tname: (!vs && i === 0) ? "Hold " + R.btn("b") + ": umbrella" : vs ? "Catch pies, " + R.btn("b") + " = umbrella" : "Catch the pies!" });
        },
        render: function (g, W, H) {
          backdrop(g, W, H, t);
          R.draw(g, "p-twins", 130, 170, 150); R.draw(g, "p-twins", W - 130, 170, 150, true);
          for (let i = 0; i < 2; i++) {
            hero(g, i, pos[i], 620, 210, stun[i] > 0 ? "happy" : Math.abs(G.ctl(i).x) > 0.2 ? "run" : "stand", G.ctl(i).x < 0);
            if (up[i]) R.draw(g, "draw-umbrella", pos[i], 440, 170);
            if (stun[i] > 0) R.draw(g, (!vs && i === 0) ? "it-pie" : "p-tomato", pos[i], 470, 70);
          }
          things.forEach(o => R.draw(g, o.k === "pie" ? "it-pie" : "p-tomato", o.x, o.y, o.k === "pie" ? 64 : 58, false, true, t * 5));
          curtains(g, W, H);
        }
      };
    }

    /* ---------- the band: a rhythm number ---------- */
    if (act === "band") {
      const notes = [], beat = 60 / (cfg.bpm || 112), total = cfg.beats || 96, hitY = 560, speed = 330, flash = [0, 0, 0, 0], score = [0, 0], miss = [0, 0]; let seed = cfg.seed || 11;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let b = 6; b < total; b++) { for (let p = 0; p < 2; p++) { const r = rnd(); if (r < 0.62) notes.push({ lane: p * 2 + (rnd() < 0.5 ? 0 : 1), t: b * beat, hit: 0 }); else if (r < 0.74 && b % 2 === 0) notes.push({ lane: p * 2 + (rnd() < 0.5 ? 0 : 1), t: (b + 0.5) * beat, hit: 0 }); } }
      const art = cfg.art || ["p-drummer", "p-mouse"], names = cfg.names || ["Rick", "Courtnee"], LX = i => V.w / 2 + (i - 1.5) * 150;
      G.hint(cfg.tipText || "Play along with the band! Each hero has two notes: [A] and [B]. Press when a note reaches the line.", art[0], 9);
      sub = {
        update: function (dt) {
          for (let p = 0; p < 2; p++) {
            const c = G.ctl(p);
            if (!G.human(p)) { const a = G.resetAI(p); notes.forEach(function (n) { if (!n.hit && Math.floor(n.lane / 2) === p && Math.abs(n.t - t) < 0.03 && !n.ai) { n.ai = 1; if (Math.random() < (vs ? 0.8 : 0.9)) { if (n.lane % 2 === 0) a.pa = 1; else a.pb = 1; } } }); }
            [c.pa, c.pb].forEach(function (pr, k) {
              if (!pr) return; const lane = p * 2 + k; flash[lane] = 0.15; let best = null;
              notes.forEach(n => { if (!n.hit && n.lane === lane && Math.abs(n.t - t) < 0.2 && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n; });
              if (best) { best.hit = 1; score[p]++; G.ink(p, 1); R.sfx("n" + lane); st.score++; } else R.sfx("tick");
            });
          }
          notes.forEach(n => { if (!n.hit && t - n.t > 0.22) { n.hit = -1; miss[Math.floor(n.lane / 2)]++; } });
          for (let i = 0; i < 4; i++) flash[i] -= dt;
          const left = notes.filter(n => !n.hit).length;
          G.center(vs ? "Rhythm battle<br><b>" + score[0] + " – " + score[1] + "</b>" : meter(st.score, Math.floor(notes.length * 0.55), cfg.word || "Applause"));
          if (!left && t > total * beat + 1) { if (vs) win(score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1); else { st.bonus = st.score >= notes.length * 0.8; win(); } }
          for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: art[i], tname: names[i] + ": " + R.btn("a") + " and " + R.btn("b") });
        },
        render: function (g, W, H) {
          backdrop(g, W, H, t, cfg.look); const bob = Math.abs(Math.sin(t * Math.PI / beat)) * 14;
          (cfg.band || ["p-drummer", "p-mouse", "p-chicken"]).forEach((n, i, a) => R.draw(g, n, W / 2 + (i - (a.length - 1) / 2) * 250, 300 - (i % 2 ? bob : 14 - bob), 190));
          hero(g, 0, 130, 640 - bob * 0.5, 230, "happy"); hero(g, 1, W - 130, 640 - (14 - bob) * 0.5, 230, "happy", true);
          for (let i = 0; i < 4; i++) {
            const x = LX(i), col = ["#f2c21b", "#e2504a", "#4f8fe8", "#6dd66a"][i];
            g.fillStyle = "rgba(16,20,44,.55)"; g.fillRect(x - 55, 110, 110, 520); g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.arc(x, hitY, 44, 0, 7); g.stroke();
            if (flash[i] > 0) { g.fillStyle = col; g.globalAlpha = 0.6; g.beginPath(); g.arc(x, hitY, 44, 0, 7); g.fill(); g.globalAlpha = 1; }
            label(g, i % 2 === 0 ? (i < 2 ? R.btn("a").split(" / ")[0] : R.btn("a").split(" / ").pop()) : (i < 2 ? R.btn("b").split(" / ")[0] : R.btn("b").split(" / ").pop()), x, hitY + 82, 30, col);
          }
          label(g, names[0], (LX(0) + LX(1)) / 2, 100, 30, "#f2c21b"); label(g, names[1], (LX(2) + LX(3)) / 2, 100, 30, "#4f8fe8");
          notes.forEach(function (n) { if (n.hit) return; const y = hitY - (n.t - t) * speed; if (y < 100 || y > 660) return; g.fillStyle = ["#f2c21b", "#e2504a", "#4f8fe8", "#6dd66a"][n.lane]; g.strokeStyle = "#1b1b22"; g.lineWidth = 5; g.beginPath(); g.arc(LX(n.lane), y, 34, 0, 7); g.fill(); g.stroke(); });
          curtains(g, W, H, cfg.look);
        }
      };
    }

    /* ---------- the cannon act ---------- */
    if (act === "cannon") {
      let ang = 0.8, pow = 0, charging = false, shot = null, hoop = null, shots = cfg.shots || 8, hits = 0, turn = 0, aiHold = 0, wait = 0, score = [0, 0];
      const GRAV = 700, cx = 190, cy = 560;
      const newHoop = () => { hoop = { x: R.rand(V.w * 0.5, V.w - 170), y: R.rand(180, 430) }; };
      newHoop();
      const need = function (a) { const dx = hoop.x - cx - Math.cos(a) * 90, dy = cy - Math.sin(a) * 90 - hoop.y, c = Math.cos(a), k = dx * Math.tan(a) - dy; if (k <= 0) return null; return Math.sqrt(GRAV * dx * dx / (2 * c * c * k)); };
      G.hint(vs ? "Take turns: aim with the stick, hold [A] for power and let go. Most hoops wins!" : "Fire the stunt chicken through the hoops! Rick AIMS the cannon (stick up and down). Courtnee holds [A] for POWER and lets go.", "p-chicken", 9);
      sub = {
        update: function (dt) {
          const aimer = vs ? turn : 0, firer = vs ? turn : 1, A = G.ctl(aimer), F = G.ctl(firer);
          wait -= dt;
          if (!shot && wait <= 0) {
            const wantA = Math.atan2(cy - hoop.y, hoop.x - cx) + 0.42, v = need(ang), wantP = v ? R.clamp((v - 500) / 700, 0, 1) : 1;
            if (!G.human(aimer)) { const a = G.resetAI(aimer); a.y = R.clamp((ang - wantA) * 6, -1, 1); if (vs) { a.a = (Math.abs(ang - wantA) < 0.05 && pow < wantP + R.rand(-0.05, 0.05)) || (charging && pow < wantP) ? 1 : 0; } }
            if (!vs && !G.human(firer)) { const a = G.resetAI(firer); aiHold += dt; a.a = (v && aiHold > 1 && pow < wantP + 0.02) ? 1 : 0; if (charging && !a.a) aiHold = 0; }
            ang = R.clamp(ang - A.y * 0.9 * dt, 0.2, 1.4);
            if (F.a) { charging = true; pow = Math.min(1, pow + dt * 0.6); }
            else if (charging) { charging = false; const v0 = 500 + pow * 700; shot = { x: cx + Math.cos(ang) * 90, y: cy - Math.sin(ang) * 90, vx: Math.cos(ang) * v0, vy: -Math.sin(ang) * v0, done: false }; pow = 0; shots--; R.sfx("boom"); }
          }
          if (shot) {
            const px = shot.x; shot.vy += GRAV * dt; shot.x += shot.vx * dt; shot.y += shot.vy * dt;
            if (!shot.done && px < hoop.x && shot.x >= hoop.x && Math.abs(shot.y - hoop.y) < 62) { shot.done = true; hits++; score[firer]++; G.ink(aimer, 2); if (!vs) G.ink(firer, 2); R.sfx("gold"); G.toast("Through the hoop!"); }
            if (shot.y > 660 || shot.x > V.w + 60) { if (!shot.done) R.sfx("bad"); else newHoop(); shot = null; wait = 0.6; if (vs) turn = 1 - turn; }
          }
          if (!shot && wait <= 0 && !done) { if (vs) { if (shots <= 0) win(score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1); } else if (hits >= (cfg.need || 4)) { st.bonus = shots >= 2; win(); } else if (shots <= 0) { shots = 3; G.toast("Three more chickens!"); } }
          G.center(vs ? G.heroes[turn].name + "'s shot<br><b>" + score[0] + " – " + score[1] + "</b> · " + shots + " left" : "Hoops <b>" + hits + "</b> of " + (cfg.need || 4) + "<br>Chickens left: " + shots);
          for (let i = 0; i < 2; i++) G.hud(i, { hp: 0, max: 0, tool: "p-chicken", tname: vs ? (i === turn ? "Your shot!" : "Wait…") : i === 0 ? "AIM: stick up and down" : "POWER: hold " + R.btn("a") + ", let go" });
        },
        render: function (g, W, H) {
          backdrop(g, W, H, t);
          hero(g, 0, 90, 640, 200, "act"); hero(g, 1, 300, 640, 200, charging ? "jump" : "stand", true);
          // a dotted start of the path
          const v0 = 500 + (charging ? pow : 0.5) * 700; g.fillStyle = "rgba(255,255,255,.7)";
          for (let k = 1; k < 9; k++) { const tt = k * 0.07, x = cx + Math.cos(ang) * (90 + v0 * tt), y = cy - Math.sin(ang) * (90 + v0 * tt) + 0.5 * GRAV * tt * tt; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
          g.save(); g.translate(cx, cy); g.rotate(-ang); g.fillStyle = "#3a3a44"; g.strokeStyle = "#1b1b22"; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(-30, -34, 150, 68, 20) : g.rect(-30, -34, 150, 68); g.fill(); g.stroke(); g.fillStyle = "#f2c21b"; g.fillRect(96, -38, 16, 76); g.restore();
          g.fillStyle = "#8a5a2b"; g.beginPath(); g.arc(cx, cy + 30, 44, 0, 7); g.fill(); g.stroke();
          g.fillStyle = "#1b1b22"; g.fillRect(cx - 80, cy + 84, 160, 16); g.fillStyle = "#e2504a"; g.fillRect(cx - 77, cy + 87, 154 * pow, 10);
          g.strokeStyle = "#f2c21b"; g.lineWidth = 12; g.beginPath(); g.ellipse(hoop.x, hoop.y, 20, 66, 0, 0, 7); g.stroke(); g.strokeStyle = "#e2504a"; g.lineWidth = 5; g.beginPath(); g.ellipse(hoop.x, hoop.y, 20, 66, 0, 0, 7); g.stroke();
          g.fillStyle = "#8a5a2b"; g.fillRect(hoop.x - 5, hoop.y + 66, 10, 470 - hoop.y - 66 > 0 ? 470 - hoop.y - 66 + 60 : 60);
          if (shot) R.draw(g, "p-chicken", shot.x, shot.y, 90, false, true, t * 6);
          curtains(g, W, H);
        }
      };
    }

    /* ---------- boss: the Diva ---------- */
    if (act === "diva") {
      const pos = [V.w * 0.3, V.w * 0.7], stun = [0, 0], notes = []; let dx = V.w / 2, lx = V.w / 2, hp = 3, trap = V.w * 0.25, lever = V.w - 150, noteT = 2, fall = 0, pulled = 0;
      const place = function () { trap = R.rand(0.22, 0.78) * V.w; lever = trap < V.w / 2 ? V.w - 150 : 150; };
      place();
      G.hint("The Diva will not leave the stage, but she LOVES the spotlight. Rick: steer the light onto the trapdoor (the X). Courtnee: run to the lever and pull it with [A] when she stands on the X!", "boss-diva", 11);
      sub = {
        update: function (dt) {
          const Rk = G.ctl(0), Ct = G.ctl(1);
          if (!G.human(0)) { const a = G.resetAI(0); a.x = R.clamp((trap - lx) / 40, -1, 1); }
          if (!G.human(1)) { const a = G.resetAI(1); const n = notes.find(q => Math.abs(q.x - pos[1]) < 90 && q.y > 380); a.x = R.clamp((lever - pos[1]) / 40, -1, 1); if (n && Math.abs(lever - pos[1]) > 60) a.x = n.x > pos[1] ? -1 : 1; a.pa = (Math.abs(pos[1] - lever) < 70 && Math.abs(dx - trap) < 45 && fall <= 0) ? 1 : 0; }
          stun[0] -= dt; stun[1] -= dt; fall -= dt; pulled -= dt;
          if (stun[0] <= 0) lx = R.clamp(lx + Rk.x * 520 * dt, 110, V.w - 110);
          if (stun[1] <= 0) pos[1] = R.clamp(pos[1] + Ct.x * 460 * dt, 110, V.w - 110);
          pos[0] = 130 + (lx / V.w) * 60;
          if (fall <= 0 && stun[0] <= 0) { const d = lx - dx; dx += R.clamp(d, -1, 1) * Math.min(Math.abs(d), (150 + (3 - hp) * 40) * dt); }
          if (Ct.pa && Math.abs(pos[1] - lever) < 80 && fall <= 0) {
            pulled = 0.4; R.sfx("open");
            if (Math.abs(dx - trap) < 60) { hp--; fall = 2.2; R.sfx("fall"); G.ink(0, 2); G.ink(1, 2); G.toast(hp > 0 ? "Down she goes! …and back up" : "Exit, stage down!"); if (hp <= 0) { st.bonus = G.st[0].falls + G.st[1].falls < 4; win(); } }
            else G.toast("Not yet! She is not on the X");
          }
          if (fall > 0 && fall - dt <= 0 && hp > 0) { place(); dx = V.w / 2; }
          noteT -= dt; if (noteT <= 0 && fall <= 0 && !done) { noteT = R.lerp(1.5, 0.8, (3 - hp) / 3); const tg = Math.random() < 0.6 ? pos[1] : pos[0]; notes.push({ x: dx, y: 330, vx: (tg - dx) / 1.3, vy: -120, s: Math.random() < 0.5 ? "♪" : "♫" }); }
          for (let k = notes.length - 1; k >= 0; k--) { const n = notes[k]; n.vy += 420 * dt; n.x += n.vx * dt; n.y += n.vy * dt; let dead = n.y > 640;
            for (let i = 0; i < 2 && !dead; i++) if (stun[i] <= 0 && n.y > 430 && n.y < 620 && Math.abs(n.x - pos[i]) < 50) { dead = true; stun[i] = 1; R.sfx("hurt"); G.st[i].falls++; G.toast(i ? "Courtnee is dizzy!" : "The spotlight flickers!"); }
            if (dead) notes.splice(k, 1); }
          let s = ""; for (let i = 0; i < 3; i++) s += i < hp ? "●" : "○"; G.center("The Diva<br><b>" + s + "</b>");
          G.hud(0, { hp: 0, max: 0, tool: "hud-burst", tname: "SPOTLIGHT: lead her to the X" }); G.hud(1, { hp: 0, max: 0, tool: "it-key", tname: "LEVER: " + R.btn("a") + " when she is on the X" });
        },
        render: function (g, W, H) {
          backdrop(g, W, H, t);
          g.fillStyle = "#5a3520"; g.fillRect(trap - 70, 596, 140, 22); g.strokeStyle = "#f2c21b"; g.lineWidth = 8; g.beginPath(); g.moveTo(trap - 40, 590); g.lineTo(trap + 40, 624); g.moveTo(trap + 40, 590); g.lineTo(trap - 40, 624); g.stroke();
          g.fillStyle = "#55585f"; g.fillRect(lever - 30, 600, 60, 26); g.strokeStyle = "#b9bec8"; g.lineWidth = 10; g.beginPath(); g.moveTo(lever, 606); g.lineTo(lever + (pulled > 0 ? 34 : -34), 540); g.stroke(); g.fillStyle = "#e2504a"; g.beginPath(); g.arc(lever + (pulled > 0 ? 34 : -34), 540, 16, 0, 7); g.fill();
          const sink = fall > 0 ? Math.min(1, (2.2 - fall) * 2) * 320 * (fall < 0.5 ? fall * 2 : 1) : 0;
          g.save(); g.beginPath(); g.rect(0, 0, W, 612); g.clip(); R.draw(g, "boss-diva", dx, 612 + sink + Math.sin(t * 6) * 4, 330, lx < dx); g.restore();
          hero(g, 0, pos[0], 640, 180, stun[0] > 0 ? "happy" : "act"); hero(g, 1, pos[1], 628, 210, stun[1] > 0 ? "happy" : Math.abs(G.ctl(1).x) > 0.2 ? "run" : "stand", G.ctl(1).x < 0);
          g.save(); g.fillStyle = "rgba(10,6,24,.5)"; g.beginPath(); g.rect(0, 0, W, H); g.ellipse(lx, 470, stun[0] > 0 ? 20 : 150, stun[0] > 0 ? 30 : 230, 0, 0, Math.PI * 2, true); g.fill("evenodd"); g.restore();
          notes.forEach(n => label(g, n.s, n.x, n.y, 58, "#c98bff"));
          curtains(g, W, H);
        }
      };
    }

    if (!sub) return null;
    return {
      gl: false, noSwap: false,
      update: function (dt) { t += dt; if (!done) sub.update(dt); },
      render: function (g, W, H) { sub.render(g, W, H); },
      dispose: function () { G.center(""); }
    };
  };
  R.stageBits = { backdrop: backdrop, curtains: curtains, hero: hero, label: label, meter: meter, pat: pat };
})();
