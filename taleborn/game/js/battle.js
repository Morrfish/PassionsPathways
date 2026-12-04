// Taleborn battles: turn-based 1v1, types, EXP, level-ups, evolution, Inscribing with the Rune Ring.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = 1920, H = 1080;
  const STAGE_MULT = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s));

  function bgDraw(kind, time) {
    const art = TB.artBattleBg && TB.artBattleBg(kind);
    if (art) { ctx.drawImage(art, 0, 0, W, H); return; } // ChatGPT battle background (has its own pads)
    const sets = {
      grass: ["#bfe8ff", "#e9f8ff", "#8fd16a", "#6fb84e"],
      sakura: ["#ffd6e6", "#fff2f7", "#a6dc80", "#86c460"],
      lab: ["#e8dcff", "#f8f2ff", "#d9b88a", "#c09a68"],
      dojo: ["#f6e2b8", "#fff6e2", "#e6d79a", "#c8b878"],
      night: ["#2a2050", "#4a3a78", "#4a6a50", "#3a5a40"],
      forest: ["#9fd0a0", "#d8f0d0", "#5a9a48", "#3f7a36"],
      city: ["#2a2a5a", "#6a4a9a", "#8a8a9a", "#6a6a7a"],
      hangar: ["#5a6a7a", "#9aa8b8", "#7a7a84", "#5a5a64"],
      comic: ["#3cb4ff", "#bfe8ff", "#f2c232", "#e0a020"],
      comicnight: ["#3a2a7a", "#7a4ab8", "#5a5a7a", "#3a3a5a"],
      space: ["#0a0a2a", "#2a2a5a", "#c8c8d8", "#9a9aac"],
      sky: ["#ffcf7a", "#fff4dc", "#f6efe0", "#e4d6b8"],
      pixel: ["#4a7af0", "#9ad0ff", "#6ad04a", "#4ab03a"],
      glitch: ["#2a2a3a", "#5a5a7a", "#3a3a4a", "#2a2a36"],
    };
    const c = sets[kind] || sets.grass;
    let g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
    g = ctx.createLinearGradient(0, 500, 0, 800); g.addColorStop(0, c[2]); g.addColorStop(1, c[3]);
    ctx.fillStyle = g; ctx.fillRect(0, 500, W, 300);
    if (kind === "sakura") {
      for (let i = 0; i < 28; i++) {
        const x = ((i * 241 + time * 40 * (1 + (i % 3))) % (W + 100)) - 50, y = ((i * 137 + time * 60) % 760);
        ctx.fillStyle = "rgba(255,170,200,0.8)"; ctx.beginPath(); ctx.ellipse(x, y, 9, 5, i + time, 0, 7); ctx.fill();
      }
    }
    if (kind === "comic" || kind === "comicnight") {
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      for (let y = 20; y < 540; y += 36) for (let x = (y / 36) % 2 ? 18 : 0; x < W; x += 36) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
    }
    if (kind === "sky") { // Pantheos: gold-lit clouds drifting under white stone
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      for (let i = 0; i < 9; i++) { const x = ((i * 293 + time * 18) % (W + 300)) - 150, y = 330 + (i % 3) * 60; ctx.beginPath(); ctx.ellipse(x, y, 130, 26, 0, 0, 7); ctx.ellipse(x + 60, y - 14, 70, 22, 0, 0, 7); ctx.fill(); }
    }
    if (kind === "pixel") { // Respawn Reach: the same three blocky clouds, scrolling forever
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 3; i++) { const x = ((i * 640 + time * 40) % (W + 300)) - 150, y = 90 + i * 70; ctx.fillRect(x, y, 160, 32); ctx.fillRect(x + 32, y - 32, 96, 32); }
    }
    if (kind === "glitch") { // the Glitch Fields: a missing sky, a checkerboard and flickering tiles
      for (let y = 0; y < 540; y += 60) for (let x = (y / 60) % 2 ? 60 : 0; x < W; x += 120) { ctx.fillStyle = "rgba(255,0,255,0.12)"; ctx.fillRect(x, y, 60, 60); }
      if (Math.floor(time * 7) % 5 === 0) { ctx.fillStyle = "rgba(80,255,160,0.25)"; ctx.fillRect(0, (time * 900) % 540, W, 14); }
    }
    if (kind === "space") { ctx.fillStyle = "#fff"; for (let i = 0; i < 60; i++) ctx.fillRect((i * 331) % W, (i * 157) % 520, 3, 3); }
    // ground pads
    ctx.fillStyle = "rgba(0,0,0,0.13)";
    ctx.beginPath(); ctx.ellipse(1370, 430, 300, 70, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(460, 700, 360, 70, 0, 0, 7); ctx.fill();
  }

  function hpColor(p) { return p > 0.5 ? "#4cc86a" : p > 0.2 ? "#f2c232" : "#ef4a4a"; }
  function hpBox(mon, x, y, full) {
    const c = TB.CREATURES[mon.species];
    TB.rr(x + 6, y + 8, 640, full ? 170 : 130, 24, "rgba(30,20,40,0.3)");
    TB.rr(x, y, 640, full ? 170 : 130, 24, "#fffaf2", "#3a2a48", 6);
    TB.text(TB.monName(mon), x + 30, y + 18, 42, "#2a2030", "left", 800);
    TB.text("Lv " + mon.level, x + 610, y + 22, 36, "#3a2a48", "right", 800);
    c.types.forEach((t, i) => TB.typeBadge(t, x + 30 + i * 130, y + (full ? 120 : 82), 120));
    const bx = x + 290, by = y + (full ? 82 : 88), bw = 320;
    TB.rr(bx - 70, by - 6, bw + 84, 36, 18, "#3a2a48");
    TB.text("HP", bx - 58, by - 4, 26, "#ffd36a", "left", 800);
    const p = Math.max(0, mon.disp === undefined ? mon.hp / mon.maxhp : mon.disp / mon.maxhp);
    TB.rr(bx, by, bw, 24, 12, "#5a4a68");
    if (p > 0) TB.rr(bx, by, Math.max(14, bw * p), 24, 12, hpColor(p));
    if (full) {
      TB.text(Math.ceil(mon.disp === undefined ? mon.hp : mon.disp) + " / " + mon.maxhp, x + 610, y + 124, 32, "#3a2a48", "right", 800);
      const e0 = TB.expFor(mon.level), e1 = TB.expFor(mon.level + 1);
      const ep = Math.max(0, Math.min(1, (mon.exp - e0) / (e1 - e0)));
      TB.rr(x + 290, y + 160, 320, 8, 4, "#d8d0e0"); TB.rr(x + 290, y + 160, Math.max(8, 320 * ep), 8, 4, "#5aa8f0");
    }
  }

  // ---------------------------------------------------------------------------
  TB.battle = function (opts) {
    return new Promise((resolve) => {
      const S = TB.S;
      const B = {
        full: true, time: 0, opts,
        foeTeam: opts.trainer ? opts.trainer.team : [opts.wild],
        foeIdx: 0, me: S.party.find((m) => m.hp > 0),
        shake: { foe: 0, me: 0 }, flash: { foe: 0, me: 0 }, slide: 0, menu: null,
        foeStages: { atk: 0, def: 0 }, meStages: { atk: 0, def: 0 }, participants: new Set(),
        endureUsed: false, hideFoe: false, hideMe: false, redeem: 0,
      };
      B.foe = () => B.foeTeam[B.foeIdx];
      // the Echoes slide in only once their sprites have loaded (no circle stand-ins first, owner 2026-12-03)
      const artUrls = B.foeTeam.filter(Boolean).map((m) => TB.spriteUrl(m.species, "front"))
        .concat(S.party.map((m) => TB.spriteUrl(m.species, "back")), S.party.map((m) => TB.spriteUrl(m.species, "icon")));
      B.artReady = TB.artLoaded(artUrls);
      if (!B.artReady) TB.waitArt(artUrls, 6000).then(() => { B.artReady = true; });
      const scene = {
        full: true,
        update(dt) {
          B.time += dt; B.slide = B.artReady ? Math.min(1, B.slide + dt * 2.2) : 0;
          for (const k of ["foe", "me"]) { B.shake[k] = Math.max(0, B.shake[k] - dt); B.flash[k] = Math.max(0, B.flash[k] - dt); }
          for (const m of [B.me, B.foe()]) if (m) {
            if (m.disp === undefined) m.disp = m.hp;
            if (Math.abs(m.disp - m.hp) > 0.5) m.disp += Math.sign(m.hp - m.disp) * Math.max(0.6, Math.abs(m.hp - m.disp) * dt * 4); else m.disp = m.hp;
          }
        },
        draw() {
          bgDraw(opts.bg || "grass", B.time);
          const foe = B.foe();
          // foe
          if (foe && !B.hideFoe) {
            const sx = 1180 + (1 - B.slide) * 900 + (B.shake.foe > 0 ? Math.sin(B.time * 80) * 14 : 0);
            const flick = B.flash.foe > 0 && Math.floor(B.time * 20) % 2;
            if (!flick) TB.drawCreature(foe.species, "front", sx, 60 + Math.sin(B.time * 2) * 4, 384, false, B.foeAlpha);
            hpBox(foe, 70 - (1 - B.slide) * 900, 70, false);
            if (opts.redeem) {
              const rx = 70 - (1 - B.slide) * 900, ry = 214;
              TB.rr(rx, ry, 640, 52, 20, "#fffaf2", "#3a2a48", 5);
              TB.text(B.redeem >= 3 ? "Halo! Ink it!" : "Redemption", rx + 24, ry + 10, 28, "#3a2a48", "left", 800);
              for (let i = 0; i < 3; i++) TB.rr(rx + 300 + i * 104, ry + 12, 96, 28, 12, i < B.redeem ? "#ffd36a" : "#5a4a68");
            }
          }
          if (opts.trainer && B.showTrainer) {
            const tim = opts.trainer.look && TB.img(opts.trainer.look.battle);
            if (tim) { const tw = tim.naturalWidth ? 400 * tim.naturalWidth / tim.naturalHeight : 300; ctx.drawImage(tim, 1632 - tw / 2, 40, tw, 400); } else TB.drawPerson(opts.trainer.look, 1530, 150, "down", 0, 3.2);
          }
          // me
          if (B.me && !B.hideMe) {
            const sx = 220 - (1 - B.slide) * 900 + (B.shake.me > 0 ? Math.sin(B.time * 80) * 14 : 0);
            const flick = B.flash.me > 0 && Math.floor(B.time * 20) % 2;
            if (!flick) TB.drawCreature(B.me.species, "back", sx, 250 + Math.sin(B.time * 2 + 1) * 4, 470);
            hpBox(B.me, 1190 + (1 - B.slide) * 900, 560, true);
          }
          if (opts.hud) { const t = opts.hud(B); if (t) { TB.rr(W / 2 - 330, 14, 660, 64, 18, "rgba(30,16,40,0.8)", "#ffd36a", 4); TB.text(t, W / 2, 28, 36, "#ffd36a", "center"); } }
          if (B.menu) B.menu.draw();
          if (B.ring) B.ring.draw();
        },
        key(k) { if (B.menu) B.menu.key(k); else if (B.ring) B.ring.key(k); },
      };
      TB.push(scene);
      const say = (m) => TB.say(m);

      // ---------- menus ----------
      function grid(items, onPick, onBack, opts2) {
        return new Promise((res) => {
          // test hook: the automated playtest (tools/playtest.js) answers battle menus itself
          if (TB.autoPick) { const r = TB.autoPick(items, B, opts2); if (r !== undefined) { setTimeout(() => res(r), 0); return; } }
          let sel = Math.max(0, items.findIndex((it) => !it.disabled));
          B.menu = {
            draw() {
              const rows = Math.ceil(items.length / 2), extra = Math.max(0, rows - 2) * 112;
              const x = 120, y = H - 300 - extra, w = W - 240, h = 260 + extra;
              TB.rr(x, y, w, h, 28, "#fffaf2", "#3a2a48", 8);
              if (opts2 && opts2.prompt) TB.text(TB.fill(opts2.prompt), x + 50, y + 40, 42, "#2a2030", "left", 700);
              const gx = opts2 && opts2.prompt ? x + w - 900 : x + 40, gw = opts2 && opts2.prompt ? 860 : w - 80;
              const cw = gw / 2, ch = 104;
              TB.hits = [];
              items.forEach((it, i) => {
                const cx = gx + (i % 2) * cw, cy = y + 24 + Math.floor(i / 2) * (ch + 8);
                const on = i === sel;
                TB.rr(cx + 6, cy, cw - 12, ch, 18, on ? (it.color || "#ffe0ec") : "#f4eee6", on ? "#e0507a" : "#d8ccc0", on ? 5 : 3);
                TB.text(it.label, cx + 30, cy + 14, 40, it.disabled ? "#b0a8b8" : "#2a2030", "left", 800);
                if (it.sub) TB.text(it.sub, cx + 30, cy + 62, 26, "#6a5a78", "left", 700);
                if (it.badge) TB.typeBadge(it.badge, cx + cw - 150, cy + 18, 120);
                TB.hits.push({ x: cx + 6, y: cy, w: cw - 12, h: ch, fn: () => { sel = i; B.menu.key("ok"); } });
              });
            },
            key(k) {
              const n = items.length;
              if (k === "ok" && items[sel].disabled) { const j = items.findIndex((it) => !it.disabled); if (j >= 0) sel = j; return; }
              if (k === "left" && sel % 2 === 1) sel--;
              if (k === "right" && sel % 2 === 0 && sel + 1 < n) sel++;
              if (k === "up" && sel >= 2) sel -= 2;
              if (k === "down" && sel + 2 < n) sel += 2;
              if (k === "ok" && !items[sel].disabled) { B.menu = null; TB.hits = []; res(sel); }
              if ((k === "back" || k === "menu") && onBack) { B.menu = null; TB.hits = []; res(-1); }
            },
          };
        });
      }

      async function chooseMove() {
        // out of PP on every move: fall back to Nudge so a battle can never get stuck
        if (!B.me.moves.some((mv) => mv.pp > 0)) { await say(TB.monName(B.me) + " is out of PP! It gives a big Nudge instead."); return { id: "nudge", pp: 99 }; }
        const items = B.me.moves.map((mv) => {
          const M = TB.MOVES[mv.id];
          return { label: M.name, sub: (M.cat === "status" ? "Status" : "Power " + M.power) + "   PP " + mv.pp + "/" + M.pp, badge: M.type !== "None" ? M.type : null, disabled: mv.pp <= 0 };
        });
        const i = await grid(items, null, true);
        return i < 0 ? null : B.me.moves[i];
      }

      async function choosePartyMon(prompt, allowBack) {
        const items = S.party.map((m) => ({
          label: TB.monName(m) + "  Lv" + m.level, sub: m.hp > 0 ? "HP " + m.hp + "/" + m.maxhp : "Fainted",
          disabled: m.hp <= 0 || m === B.me,
        }));
        const i = await grid(items, null, allowBack, { prompt });
        return i < 0 ? null : S.party[i];
      }

      // ---------- damage ----------
      function doMove(user, target, mvSlot, userIsMe) {
        const M = TB.MOVES[mvSlot.id];
        mvSlot.pp = Math.max(0, mvSlot.pp - 1);
        const ustg = userIsMe ? B.meStages : B.foeStages, tstg = userIsMe ? B.foeStages : B.meStages;
        const res = { msgs: [], dmg: 0 };
        if (Math.random() * 100 >= M.acc) { res.msgs.push(TB.monName(user) + "'s attack missed!"); return res; }
        if (M.cat === "status") {
          const st = M.target === "self" ? ustg : tstg;
          const who = M.target === "self" ? user : target;
          st[M.stat] = Math.max(-6, Math.min(6, st[M.stat] + M.stages));
          res.msgs.push(TB.monName(who) + " " + M.text);
          return res;
        }
        const uc = TB.CREATURES[user.species], tc = TB.CREATURES[target.species];
        const A = (M.cat === "phys" ? user.atk : user.foc) * STAGE_MULT(ustg.atk);
        const D = (M.cat === "phys" ? target.def : target.wil) * STAGE_MULT(tstg.def);
        let dmg = ((2 * user.level / 5 + 2) * M.power * A / D) / 50 + 2;
        if (uc.types.includes(M.type)) dmg *= 1.5;
        const eff = TB.typeEffect(M.type, tc.types);
        dmg *= eff;
        let crit = Math.random() < 1 / 16;
        if (userIsMe && B.forceCrit) { crit = true; B.forceCrit = false; }
        if (crit) dmg *= 1.5;
        dmg *= 0.85 + Math.random() * 0.15;
        dmg = Math.max(1, Math.floor(dmg));
        res.dmg = dmg; res.eff = eff;
        if (crit) res.msgs.push("A critical hit!");
        if (eff > 1) res.msgs.push("It's super effective!");
        if (eff < 1) res.msgs.push("It's not very effective...");
        return res;
      }

      async function attack(userIsMe, mvSlot) {
        const user = userIsMe ? B.me : B.foe(), target = userIsMe ? B.foe() : B.me;
        if (user.hp <= 0 || target.hp <= 0) return;
        if (!userIsMe && B.skipFoe) { B.skipFoe = false; await say(TB.monName(user) + " lets the turn pass."); return; }
        // special rules: opts.myMove(B, mvSlot) can stop your move with a message (Verity's Fact-Check)
        if (userIsMe && opts.myMove) { const blk = await opts.myMove(B, mvSlot); if (blk) { await say(blk); return; } }
        const M = TB.MOVES[mvSlot.id];
        await say((userIsMe || opts.sovereign ? "" : (opts.wild ? "The wild " : "The foe's ")) + TB.monName(user) + " used " + M.name + "!");
        const r = doMove(user, target, mvSlot, userIsMe);
        if (r.dmg) {
          let dmg = r.dmg;
          if (userIsMe && TB.DBG && TB.DBG.oneHitWins) dmg = target.hp;
          if (userIsMe && opts.endure && !B.endureUsed && target.hp - dmg <= 0) { dmg = target.hp - 1; B.endureUsed = true; B.endureNow = true; }
          if (opts.dmgMod) dmg = Math.max(1, Math.floor(opts.dmgMod(B, userIsMe, dmg)));
          // special rules (Sovereign Trials): opts.spare(B, mon) can leave your Echo at 1 HP instead of fainting it
          if (!userIsMe && opts.spare && target.hp - dmg <= 0 && opts.spare(B, target)) { dmg = target.hp - 1; B.spareNow = target; }
          if (userIsMe) { B.lastHitter = user; B.lastMyType = M.type; }
          if (userIsMe && opts.redeem && B.redeem < 3 && (M.type === "Cape" || M.type === "Radiant")) { B.redeem++; B.redeemMsg = true; }
          target.hp = Math.max(0, target.hp - dmg);
          B.shake[userIsMe ? "foe" : "me"] = 0.4; B.flash[userIsMe ? "foe" : "me"] = 0.5;
          await TB.wait(450);
        }
        for (const m of r.msgs) await say(m);
        if (B.redeemMsg) { B.redeemMsg = false; await say(B.redeem >= 3 ? "Good-guy energy! " + TB.monName(B.foe()) + " glows with a tiny halo!" : "Good-guy energy! The Redemption bar fills a little."); }
        if (B.spareNow) { const m = B.spareNow; B.spareNow = null; await say(TB.monName(m) + " hung on with 1 HP!"); }
        if (B.endureNow) { B.endureNow = false; await opts.endure(); }
      }

      function foeMove() {
        const foe = B.foe();
        const avail = foe.moves.filter((m) => m.pp > 0);
        if (!avail.length) return { id: "nudge", pp: 99 };
        let best = null, bestScore = -1;
        for (const mv of avail) {
          const M = TB.MOVES[mv.id];
          let sc = M.cat === "status" ? 30 : M.power * TB.typeEffect(M.type, TB.CREATURES[B.me.species].types) * (TB.CREATURES[foe.species].types.includes(M.type) ? 1.5 : 1);
          if (opts.trainer && opts.trainer.genreHalf && TB.typeEffect(M.type, TB.CREATURES[B.me.species].types) > 1 && Math.random() < 0.7) sc = 10;
          sc *= 0.6 + Math.random() * 0.8;
          if (sc > bestScore) { bestScore = sc; best = mv; }
        }
        return best;
      }

      // ---------- EXP, level up, moves ----------
      async function gainExp(foe) {
        const c = TB.CREATURES[foe.species];
        const base = 50 + 25 * Math.min(c.stage, 5);
        const total = Math.floor(base * foe.level / 6 * (opts.trainer ? 1.5 : 1));
        const parts = [...B.participants].filter((m) => m.hp > 0);
        if (!parts.length) return;
        for (const m of parts) {
          const share = Math.max(1, Math.floor(total / parts.length * TB.gearFx("exp", { types: TB.CREATURES[m.species].types })));
          m.exp += share;
          await say(TB.monName(m) + " gained " + share + " EXP!");
          while (m.level < 100 && m.exp >= TB.expFor(m.level + 1)) {
            const oldMax = m.maxhp;
            m.level++; TB.calcStats(m); m.hp += m.maxhp - oldMax;
            await say(TB.monName(m) + " grew to level " + m.level + "!");
            await learnMoves(m);
          }
        }
      }
      async function learnMoves(m) {
        for (const [lv, id] of TB.learnset(TB.CREATURES[m.species])) {
          if (lv !== m.level || m.moves.find((x) => x.id === id)) continue;
          if (m.moves.length < 4) { m.moves.push({ id, pp: TB.MOVES[id].pp }); await say(TB.monName(m) + " learned " + TB.MOVES[id].name + "!"); }
          else {
            const weakest = m.moves.reduce((a, b) => (TB.MOVES[a.id].power <= TB.MOVES[b.id].power ? a : b));
            const pick = await TB.choose(["Forget " + TB.MOVES[weakest.id].name, "Keep my moves"], TB.monName(m) + " wants to learn " + TB.MOVES[id].name + ". Make room?");
            if (pick === 0) { await say(TB.monName(m) + " forgot " + TB.MOVES[weakest.id].name + " and learned " + TB.MOVES[id].name + "!"); weakest.id = id; weakest.pp = TB.MOVES[id].pp; }
          }
        }
      }

      // ---------- Inscribing: the Rune Ring ----------
      function runeRing(foe, inkId) {
        return new Promise((resolve) => {
          const c = TB.CREATURES[foe.species];
          const hpFrac = foe.hp / foe.maxhp;
          const ink = TB.ITEMS[inkId];
          let zone = 0.34 + 0.9 * (1 - hpFrac);
          if (ink.realmInk && ink.realmInk === c.region) zone *= 1.35;
          if (ink.lines && ink.lines.includes(c.line)) zone *= 1.5; // Star Ink and other one-kind Inks
          if (ink.boost) zone *= ink.boost;
          if (S.caught[foe.species]) zone *= 1.2;
          zone *= TB.gearFx("ink", { realm: c.region });
          zone *= (1.15 - Math.min(c.stage, 5) * 0.08);
          zone = Math.max(0.3, Math.min(1.7, zone));
          if (ink.master) zone = Math.PI * 2;
          if (opts.rescue) zone = Math.max(zone * 2.5, 4.4);
          if (opts.dizzy) zone *= 1.6; // Toonvale: a runner stopped by a gag is seeing stars
          if (opts.trust) zone *= 2; // Pantheos: a shrine Offering and a right riddle answer
          if (TB.DBG && TB.DBG.alwaysCatch) zone = Math.PI * 2;
          let ang = 0, speed = 3.2, hits = 0, zoneStart = Math.random() * Math.PI * 2, done = false, msgT = 0, msg = "";
          // Respawn Reach's High Score: Pixel Echoes treat the ring as an arcade round, and say "Again?" once (Pixel Ink: twice)
          const hs = opts.highScore; let lives = hs ? 1 + (inkId === "pixelink" ? 1 : 0) : 0;
          B.ring = {
            draw() {
              if (!done) ang += speed / 60;
              const cx = W / 2, cy = 380, R = 230;
              ctx.fillStyle = "rgba(20,10,30,0.55)"; ctx.fillRect(0, 0, W, H);
              ctx.lineWidth = 34; ctx.strokeStyle = "#3a2a48"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
              ctx.strokeStyle = hs ? "#5aff8a" : "#ffd36a"; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(cx, cy, R, zoneStart, zoneStart + zone); ctx.stroke();
              ctx.lineWidth = 6; ctx.strokeStyle = "#f3c7d8"; ctx.beginPath(); ctx.arc(cx, cy, R - 40, 0, 7); ctx.stroke();
              // runes
              for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; TB.text("✦", cx + Math.cos(a) * (R + 50) - 10, cy + Math.sin(a) * (R + 50) - 16, 28, "#f3c7d8"); }
              // needle
              ctx.strokeStyle = "#fff"; ctx.lineWidth = 12; ctx.lineCap = "round";
              ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (R + 10), cy + Math.sin(ang) * (R + 10)); ctx.stroke(); ctx.lineCap = "butt";
              ctx.fillStyle = "#e0507a"; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
              for (let i = 0; i < 3; i++) TB.rr(cx - 120 + i * 90, cy + R + 70, 60, 60, 30, i < hits ? "#ffd36a" : "#5a4a68", "#fff", 4);
              if (hs) { TB.text("HIGH SCORE: " + hs.toUpperCase() + "!  Hit the green zone! (" + hits + "/3)", cx, 60, 44, "#5aff8a", "center", 800); TB.text("SCORE " + String(hits * 1000).padStart(6, "0") + "   LIVES " + "♥".repeat(lives + 1), cx, 118, 32, "#fff", "center", 700); }
              else TB.text("Press OK when the needle is in the gold zone! (" + hits + "/3)", cx, 60, 44, "#fff", "center", 800);
              if (msgT > 0) { msgT -= 1 / 60; TB.text(msg, cx, cy - 30, 60, "#ffd36a", "center", 800); }
              TB.hits = [{ x: 0, y: 0, w: W, h: H, fn: () => B.ring.key("ok") }];
            },
            key(k) {
              if (k !== "ok" || done) return;
              const a = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              let rel = a - zoneStart; rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
              if (rel <= zone) {
                hits++; msg = (hs ? ["+1000!", "+2000!", "NEW HIGH SCORE!"] : ["One line!", "Two lines!", "Inscribed!"])[hits - 1]; msgT = 0.7;
                speed *= 1.25; zoneStart = Math.random() * Math.PI * 2;
                if (hits >= 3) { done = true; setTimeout(() => { B.ring = null; TB.hits = []; resolve(true); }, 700); }
              } else if (lives > 0) { lives--; msg = "AGAIN?"; msgT = 0.9; zoneStart = Math.random() * Math.PI * 2; }
              else { done = true; msg = hs ? "GAME OVER!" : "The ink smudged!"; msgT = 0.9; setTimeout(() => { B.ring = null; TB.hits = []; resolve(false); }, 900); }
            },
          };
        });
      }

      async function addToTeam(mon, viaRespect) {
        S.caught[mon.species] = true; S.seen[mon.species] = true;
        mon.disp = undefined;
        if (S.party.length < 6) { S.party.push(mon); await say(TB.monName(mon) + " joined your team!"); }
        else { S.box.push(mon); await say(TB.monName(mon) + " was written into your Lorebook's storage pages."); }
      }

      // ---------- evolution ----------
      async function evolveCheck() {
        for (const m of S.party) {
          const c = TB.CREATURES[m.species];
          const lv = c.evoLevel || (TB.timedEvoLevel ? TB.timedEvoLevel(c) : null);
          if (lv && m.level >= lv && c.next && m.hp > 0) {
            const nc = TB.CREATURES[c.next];
            // the Ascension animation (evolve.js); B stops it, and it will try again after the next win
            if (!(await TB.ascendScene(m.species, c.next, TB.monName(m)))) continue;
            const wasNamed = m.nick === c.name;
            const ratio = m.hp / m.maxhp;
            m.species = c.next; if (wasNamed) m.nick = nc.name;
            TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
            S.caught[m.species] = true; S.seen[m.species] = true;
            await learnMoves(m);
          }
        }
      }

      // ---------- the battle flow ----------
      (async function flow() {
        let result = "win";
        S.seen[B.foe().species] = true;
        B.participants.add(B.me);
        if (opts.trainer) {
          B.showTrainer = true; B.hideFoe = true;
          await TB.wait(400);
          for (const l of [].concat(opts.trainer.intro || [])) await TB.say(opts.trainer.name, l);
          await say(opts.trainer.name + " wants to battle!");
          B.showTrainer = false; B.hideFoe = false;
          await say(opts.trainer.name + " sent out " + TB.monName(B.foe()) + "!");
        } else {
          await TB.wait(350);
          if (opts.sovereign) await say(opts.sovereignIntro || (TB.monName(B.foe()) + " descends!")); else await say((opts.respect ? "A wild " + TB.monName(B.foe()) + " wearing a red headband challenges you to a duel!" : "A wild " + TB.monName(B.foe()) + " appeared!"));
        }
        await say("Go, " + TB.monName(B.me) + "!");
        if (opts.onStart) await opts.onStart(B);

        battleLoop: while (true) {
          // ---- player action ----
          let action = null;
          while (!action) {
            const canRun = !opts.trainer && !opts.respect && !opts.sovereign;
            const items = [
              { label: "Fight", sub: "Use a move", color: "#ffe0ec" },
              { label: "Bag", sub: opts.respect || opts.duel ? "Not in a duel!" : "Items and Ink", disabled: !!opts.respect || !!opts.noBag || !!opts.duel, color: "#fff2c8" },
              { label: "Echoes", sub: opts.respect || opts.duel ? "No switching!" : "Switch partner", disabled: !!opts.respect || !!opts.duel, color: "#dff2ff" },
              { label: "Run", sub: canRun ? "Get away" : "Can't run!", disabled: !canRun, color: "#e2f6dc" },
            ];
            if (TB.debugOn && TB.debugOn() && TB.DBG.autoCatch && (opts.wild || opts.trainer)) items.push({ label: "Catch!", sub: opts.trainer ? "Debug: copy their Echo" : "Debug: instant catch", color: "#e8dcff" });
            const pick = await grid(items, null, false, { prompt: "What will " + TB.monName(B.me) + " do?" });
            if (pick === 0) { const mv = await chooseMove(); if (mv) action = { type: "move", mv }; }
            if (pick === 1) action = await bagMenu();
            if (pick === 2) { const m = await choosePartyMon("Switch to which Echo?", true); if (m) action = { type: "switch", mon: m }; }
            if (pick === 3) action = { type: "run" };
            if (pick === 4) action = { type: "debugcatch" };
          }
          const foeMv = foeMove();
          // ---- resolve ----
          if (action.type === "run") {
            if (Math.random() < 0.85) { await say("Got away safely!"); result = "run"; break battleLoop; }
            await say("Couldn't get away!");
          } else if (action.type === "switch") {
            await say(TB.monName(B.me) + ", come back!"); B.me = action.mon; B.meStages = { atk: 0, def: 0 }; B.participants.add(B.me);
            await say("Go, " + TB.monName(B.me) + "!");
          } else if (action.type === "item") {
            // already applied inside bagMenu
          } else if (action.type === "debugcatch" && opts.trainer) {
            // debug: a trainer keeps their Echo, you get your own copy of it and the battle goes on
            const foe = B.foe(), copy = JSON.parse(JSON.stringify(foe));
            copy.uid = Math.random().toString(36).slice(2); copy.nick = TB.CREATURES[foe.species].name;
            delete copy.status; TB.calcStats(copy); copy.hp = copy.maxhp; copy.moves.forEach((m) => { m.pp = TB.MOVES[m.id].pp; });
            await say("Debug catch! The Ink copies " + opts.trainer.name + "'s " + TB.monName(foe) + " into your Lorebook...");
            await addToTeam(copy);
            continue battleLoop;
          } else if (action.type === "ink" || action.type === "debugcatch") {
            const auto = action.type === "debugcatch" || (TB.DBG && TB.DBG.autoCatch);
            if (!auto) await say("You opened the " + TB.ITEMS[action.ink].name + "... The Rune Ring appears!");
            else await say("Debug catch! The Ink writes itself into the page...");
            const ok = auto ? true : await runeRing(B.foe(), action.ink);
            if (ok) {
              const mon = B.foe();
              await say("Yes! " + TB.monName(mon) + " was written into your Lorebook!");
              mon.disp = undefined; await addToTeam(mon);
              await gainExp(mon); await evolveCheck();
              result = "caught"; break battleLoop;
            } else {
              await say("Oh no! The ink smudged and " + TB.monName(B.foe()) + " broke free!");
              if (Math.random() < 0.15) { await say("The wild " + TB.monName(B.foe()) + " ran away!"); result = "run"; break battleLoop; }
            }
          }
          if (action.type === "move") {
            const meFirst = B.me.spd * STAGE_MULT(0) >= B.foe().spd || Math.random() < 0.1;
            const order = meFirst ? [[true, action.mv], [false, foeMv]] : [[false, foeMv], [true, action.mv]];
            for (const [isMe, mv] of order) { await attack(isMe, mv); if (B.me.hp <= 0 || B.foe().hp <= 0) break; }
          } else if (action.type !== "run" || result !== "run") {
            await attack(false, foeMv);
          }
          // a friend cheers once when your last Echo is in trouble (opts.cheer = {who, line, after})
          if (opts.cheer && !B.cheered && B.me.hp > 0 && B.me.hp < B.me.maxhp * 0.4 && !S.party.some((m) => m !== B.me && m.hp > 0)) {
            B.cheered = true;
            await TB.say(opts.cheer.who, TB.fill(opts.cheer.line.replace(/\{LEAD\}/g, TB.monName(B.me))));
            B.meStages.atk = Math.min(6, B.meStages.atk + 1);
            await say(TB.monName(B.me) + " glows! Its Attack rose!");
            if (opts.cheer.after) await TB.say(opts.trainer ? opts.trainer.name : "", opts.cheer.after);
          }
          B.turn = (B.turn || 0) + 1;
          if (opts.onTurn && B.me.hp > 0 && B.foe().hp > 0) await opts.onTurn(B);
          if (B.forceEnd) { result = B.forceEnd; break battleLoop; }
          if (B.foe().hp <= 0 && opts.revive && (await opts.revive(B))) { B.flash.foe = 0.6; }
          // ---- faints ----
          if (B.foe().hp <= 0) {
            B.foeAlpha = 0.3;
            await say((opts.sovereign ? "" : opts.wild ? "The wild " : "The foe's ") + TB.monName(B.foe()) + (opts.sovereign ? " is down!" : " fainted!"));
            await gainExp(B.foe());
            B.foeAlpha = 1;
            if (opts.trainer && B.foeIdx + 1 < B.foeTeam.length) {
              B.foeIdx++; B.foeStages = { atk: 0, def: 0 }; S.seen[B.foe().species] = true;
              B.participants = new Set([B.me]);
              if (opts.trainer.lastLine && B.foeIdx === B.foeTeam.length - 1) await TB.say(opts.trainer.name, opts.trainer.lastLine);
              await say(opts.trainer.name + " sent out " + TB.monName(B.foe()) + "!");
            } else {
              if (opts.respect) {
                await say("The " + TB.monName(B.foe()) + " bows deeply... and walks into your Lorebook by itself!");
                const mon = B.foe(); mon.hp = Math.max(1, Math.floor(mon.maxhp / 2)); await addToTeam(mon);
              }
              result = "win"; break battleLoop;
            }
          }
          if (B.me.hp <= 0) {
            await say(TB.monName(B.me) + " fainted!");
            if (opts.duel) { result = "lose"; break battleLoop; }
            if (S.party.some((m) => m.hp > 0)) {
              const m = await choosePartyMon("Choose your next Echo!", false);
              B.me = m; B.meStages = { atk: 0, def: 0 }; B.participants.add(B.me);
              await say("Go, " + TB.monName(B.me) + "!");
            } else { result = "lose"; break battleLoop; }
          }
        }
        if (result === "win" && opts.trainer) {
          for (const l of [].concat(opts.trainer.winLines || [])) await TB.say(opts.trainer.name, l);
          if (opts.trainer.prize) { S.coins += opts.trainer.prize; await say("You got " + opts.trainer.prize + " coins for winning!"); }
        }
        if (result === "lose") {
          if (opts.trainer) for (const l of [].concat(opts.trainer.loseLines || [])) await TB.say(opts.trainer.name, l);
          if (!opts.noWhiteout) {
            await say("You're out of Echoes that can fight... You hurry back to rest.");
          }
        }
        if (result !== "lose") await evolveCheck();
        for (const m of S.party) { m.disp = undefined; }
        TB.pop(scene); TB.hits = [];
        resolve(result);
      })();

      async function bagMenu() {
        const usable = Object.keys(S.bag).filter((k) => S.bag[k] > 0 && (TB.ITEMS[k].heal || (TB.ITEMS[k].ink && opts.wild && !opts.respect && !opts.sovereign)));
        if (opts.redeem) for (const k of Object.keys(S.bag)) if (S.bag[k] > 0 && TB.ITEMS[k] && TB.ITEMS[k].redeem && !usable.includes(k)) usable.push(k);
        if (!usable.length) { await say("Nothing useful in your bag right now."); return null; }
        const items = usable.map((k) => ({ label: TB.ITEMS[k].name + "  x" + S.bag[k], sub: TB.ITEMS[k].desc.slice(0, 40) }));
        const i = await grid(items, null, true);
        if (i < 0) return null;
        const id = usable[i];
        if (TB.ITEMS[id].ink) {
          if (opts.inkGate) { const why = opts.inkGate(B); if (why) { await say(why); return null; } }
          if (opts.redeem && B.redeem < 3) { await say("The Ink won't stick! Fill its Redemption bar first (Cape or Radiant hits, or a Hero Snack)."); return null; }
          S.bag[id]--; return { type: "ink", ink: id };
        }
        if (TB.ITEMS[id].redeem) { S.bag[id]--; B.redeem = Math.min(3, B.redeem + TB.ITEMS[id].redeem); await say("You toss a Hero Snack! " + TB.monName(B.foe()) + " munches it thoughtfully." + (B.redeem >= 3 ? " A little halo appears!" : "")); return { type: "item" }; }
        const m = await choosePartyMonHeal();
        if (!m) return null;
        S.bag[id]--;
        const before = m.hp; m.hp = Math.min(m.maxhp, m.hp + TB.ITEMS[id].heal + TB.gearFx("heal"));
        await say(TB.monName(m) + " recovered " + (m.hp - before) + " HP!");
        return { type: "item" };
      }
      async function choosePartyMonHeal() {
        const items = S.party.map((m) => ({ label: TB.monName(m) + "  Lv" + m.level, sub: "HP " + m.hp + "/" + m.maxhp, disabled: m.hp <= 0 || m.hp >= m.maxhp }));
        const i = await grid(items, null, true, { prompt: "Use it on which Echo?" });
        return i < 0 ? null : S.party[i];
      }
    });
  };

  // a wild battle from an encounter table [[speciesName, minLv, maxLv, weight], ...]
  TB.wildBattle = async function (table) {
    // lucky gear makes the rarer rows (lowest weight) more likely
    const minW = Math.min(...table.map((t) => t[3] || 1)), luck = TB.gearFx("luck");
    const wt = (t) => (t[3] || 1) * ((t[3] || 1) === minW ? luck : 1);
    const total = table.reduce((a, t) => a + wt(t), 0);
    let r = Math.random() * total, row = table[0];
    for (const t of table) { r -= wt(t); if (r <= 0) { row = t; break; } }
    const lvl = row[1] + Math.floor(Math.random() * (row[2] - row[1] + 1));
    const mon = TB.makeMon(TB.findSpecies(row[0]), lvl);
    const respect = TB.flag("SAK_RESPECT_ON") && row[4] === "respect" && Math.random() < 0.5;
    // Capeworth: Hero Echoes are easy to Inscribe (Rescue), Villain Echoes need their Redemption bar filled first (Reform)
    const kind = TB.world.map.realm === "Capeworth" && TB.capeKind ? TB.capeKind(mon) : null;
    // a Realm can step in first (Toonvale's Chase): return false to skip the battle, or extra battle options
    let extra = null;
    if (TB.wildHook) { extra = await TB.wildHook(mon); if (extra === false) return "run"; }
    const res = await TB.battle(Object.assign({ wild: mon, bg: TB.world.map.battleBg || "grass", respect, redeem: kind === "villain", rescue: kind === "hero" }, extra || {}));
    if (extra && extra.after) await extra.after(res);
    if (res === "lose") await TB.whiteout();
    return res;
  };
  TB.whiteout = async function () {
    const home = TB.S.lastHeal || { map: "bakery", x: 7, y: 5 };
    TB.healParty();
    await TB.fade(300, true);
    TB.world.load(home.map, home.x, home.y, "down");
    await TB.fade(300, false);
    await TB.say("Your Echoes are rested and ready. Never give up!");
  };
})(window.TB);
