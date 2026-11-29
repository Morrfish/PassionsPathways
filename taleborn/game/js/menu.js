// Taleborn pause menu: Echoes, Bag, Lorebook, Save.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = 1920, H = 1080;

  function listScene(title, rows, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      let sel = 0, top = 0;
      const per = opts.per || 7;
      const scene = {
        modal: true,
        draw() {
          ctx.fillStyle = "rgba(20,10,30,0.55)"; ctx.fillRect(0, 0, W, H);
          const x = opts.x || 360, y = 80, w = opts.w || 1200, rh = opts.rh || 120;
          const h = Math.min(rows.length, per) * rh + 140;
          TB.rr(x, y, w, h, 30, "#fffaf2", "#3a2a48", 8);
          TB.text(title, x + 50, y + 30, 48, "#3a2a48", "left", 800);
          if (sel < top) top = sel; if (sel >= top + per) top = sel - per + 1;
          TB.hits = [];
          rows.slice(top, top + per).forEach((r, j) => {
            const i = top + j, ry = y + 110 + j * rh;
            if (i === sel) TB.rr(x + 24, ry, w - 48, rh - 10, 18, "#ffe0ec", "#e0507a", 4);
            if (r.icon) TB.drawIcon(r.icon, x + 40, ry + (rh - 10 - 90) / 2, 90, Math.floor(performance.now() / 400) % 2 && i === sel ? 1 : 0);
            TB.text(r.label, x + (r.icon ? 150 : 50), ry + 14, 40, r.dim ? "#a8a0b0" : "#2a2030", "left", 800);
            if (r.sub) TB.text(r.sub, x + (r.icon ? 150 : 50), ry + 62, 28, "#6a5a78", "left", 700);
            if (r.right) TB.text(r.right, x + w - 50, ry + 30, 34, "#3a2a48", "right", 800);
            if (r.hp !== undefined) {
              const p = r.hp; TB.rr(x + w - 380, ry + 76, 320, 18, 9, "#d8d0e0");
              if (p > 0) TB.rr(x + w - 380, ry + 76, Math.max(10, 320 * p), 18, 9, p > 0.5 ? "#4cc86a" : p > 0.2 ? "#f2c232" : "#ef4a4a");
            }
            TB.hits.push({ x: x + 24, y: ry, w: w - 48, h: rh - 10, fn: () => { sel = i; scene.key("ok"); } });
          });
          if (opts.footer) TB.text(opts.footer, x + w / 2, y + h - 52, 28, "#7a6a88", "center", 700);
        },
        key(k) {
          if (k === "up") sel = (sel + rows.length - 1) % rows.length;
          if (k === "down") sel = (sel + 1) % rows.length;
          if (k === "ok") { TB.hits = []; TB.pop(scene); resolve(sel); }
          if (k === "back" || k === "menu") { TB.hits = []; TB.pop(scene); resolve(-1); }
        },
      };
      TB.push(scene);
    });
  }
  TB.listScene = listScene;

  async function partyMenu() {
    const S = TB.S;
    while (true) {
      const rows = S.party.map((m) => ({
        icon: m.species, label: TB.monName(m) + "   Lv " + m.level,
        sub: TB.CREATURES[m.species].types.join(" / ") + "    HP " + m.hp + "/" + m.maxhp, hp: m.hp / m.maxhp,
      }));
      const i = await listScene("Your Echoes", rows, { footer: "OK: details / move to front    X: back" });
      if (i < 0) return;
      const m = S.party[i];
      const pick = await TB.choose(["Summary", "Move to front", "Back"], TB.monName(m) + "?");
      if (pick === 0) await summary(m);
      if (pick === 1 && i > 0) { S.party.splice(i, 1); S.party.unshift(m); await TB.say(TB.monName(m) + " is now leading. It'll walk with you!"); }
    }
  }
  function summary(m) {
    return new Promise((resolve) => {
      const c = TB.CREATURES[m.species];
      const scene = {
        modal: true,
        draw() {
          ctx.fillStyle = "rgba(20,10,30,0.6)"; ctx.fillRect(0, 0, W, H);
          TB.rr(160, 70, W - 320, H - 140, 30, "#fffaf2", "#3a2a48", 8);
          TB.drawCreature(m.species, "front", 220, 150, 520);
          TB.text(TB.monName(m), 820, 120, 64, "#2a2030", "left", 800);
          TB.text(c.name + "  ·  Lv " + m.level + "  ·  #" + c.dex, 820, 200, 34, "#6a5a78", "left", 700);
          c.types.forEach((t, i) => TB.typeBadge(t, 820 + i * 140, 250, 130));
          const st = [["HP", m.hp + "/" + m.maxhp], ["Attack", m.atk], ["Defense", m.def], ["Focus", m.foc], ["Will", m.wil], ["Speed", m.spd]];
          st.forEach(([k, v], i) => { TB.text(k, 820 + (i % 2) * 420, 320 + Math.floor(i / 2) * 56, 34, "#3a2a48", "left", 800); TB.text(String(v), 1180 + (i % 2) * 420, 320 + Math.floor(i / 2) * 56, 34, "#2a2030", "right", 700); });
          TB.text("Moves", 820, 500, 38, "#3a2a48", "left", 800);
          m.moves.forEach((mv, i) => {
            const M = TB.MOVES[mv.id];
            TB.rr(820 + (i % 2) * 450, 556 + Math.floor(i / 2) * 90, 430, 76, 16, "#f4eee6", "#d8ccc0", 3);
            TB.text(M.name, 840 + (i % 2) * 450, 566 + Math.floor(i / 2) * 90, 32, "#2a2030", "left", 800);
            TB.text((M.cat === "status" ? "Status" : "Pow " + M.power) + "  PP " + mv.pp + "/" + M.pp, 840 + (i % 2) * 450, 604 + Math.floor(i / 2) * 90, 24, "#6a5a78", "left", 700);
          });
          const next = c.evoText && c.evoText !== "-" ? "Ascends: " + c.evoText : "Final stage";
          TB.wrap(next, 1500, 30).forEach((l, i) => TB.text(l, 220, 760 + i * 40, 30, "#6a5a78", "left", 700));
          TB.wrap(c.look, 1500, 26).slice(0, 2).forEach((l, i) => TB.text(l, 220, 860 + i * 36, 26, "#8a7a98", "left", 600));
          TB.hits = [{ x: 0, y: 0, w: W, h: H, fn: () => scene.key("ok") }];
        },
        key(k) { if (k === "ok" || k === "back" || k === "menu") { TB.hits = []; TB.pop(scene); resolve(); } },
      };
      TB.push(scene);
    });
  }
  TB.summary = summary;

  async function bagMenu() {
    const S = TB.S;
    while (true) {
      const ids = Object.keys(S.bag).filter((k) => S.bag[k] > 0);
      if (!ids.length) { await TB.say("Your bag is empty."); return; }
      const rows = ids.map((k) => ({ label: TB.ITEMS[k].name, sub: TB.ITEMS[k].desc, right: "x" + S.bag[k] }));
      const i = await listScene("Bag   (Coins: " + S.coins + ")", rows);
      if (i < 0) return;
      const id = ids[i], it = TB.ITEMS[id];
      if (it.heal) {
        const rows2 = S.party.map((m) => ({ icon: m.species, label: TB.monName(m), sub: "HP " + m.hp + "/" + m.maxhp, hp: m.hp / m.maxhp }));
        const j = await listScene("Use " + it.name + " on...", rows2);
        if (j < 0) continue;
        const m = S.party[j];
        if (m.hp >= m.maxhp || m.hp <= 0) { await TB.say(m.hp <= 0 ? "It's fainted. Rest at an inn!" : "It's already full of energy!"); continue; }
        S.bag[id]--; const b = m.hp; m.hp = Math.min(m.maxhp, m.hp + it.heal);
        await TB.say(TB.monName(m) + " recovered " + (m.hp - b) + " HP!");
      } else if (it.candy) {
        const rows2 = S.party.map((m) => ({ icon: m.species, label: TB.monName(m) + "  Lv" + m.level, sub: TB.CREATURES[m.species].name }));
        const j = await listScene("Give " + it.name + " to...", rows2);
        if (j < 0) continue;
        const m = S.party[j];
        if (m.level >= 100) { await TB.say(TB.monName(m) + " is already level 100!"); continue; }
        S.bag[id]--;
        await TB.levelUp(m, it.candy);
      } else if (it.evo) {
        const rows2 = S.party.map((m) => ({ icon: m.species, label: TB.monName(m) + "  Lv" + m.level, sub: TB.CREATURES[m.species].evoText || "" }));
        const j = await listScene("Give " + it.name + " to...", rows2);
        if (j < 0) continue;
        const m = S.party[j], c = TB.CREATURES[m.species];
        const need = TB.evoItemNeed(c, it.evo);
        if (need === null) { await TB.say(TB.monName(m) + " sniffs the " + it.name + ". Nothing happens."); continue; }
        if (m.level < need) { await TB.say(TB.monName(m) + " isn't ready yet. It needs to be Lv " + need + "."); continue; }
        if (!(await TB.ascendScene(m.species, c.next, TB.monName(m)))) continue;
        S.bag[id]--;
        const wasNamed = m.nick === c.name, ratio = m.hp / m.maxhp;
        m.species = c.next; if (wasNamed) m.nick = TB.CREATURES[c.next].name;
        TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
        S.seen[m.species] = true; S.caught[m.species] = true;
        const newMoves = TB.catchUpMoves(m);
        if (newMoves.length) await TB.say(TB.monName(m) + " learned " + newMoves.join(" and ") + "!");
      } else await TB.say(it.ink ? "Use Ink in battle, after tiring out a wild Echo." : it.desc);
    }
  }

  async function lorebook() {
    const S = TB.S;
    const ids = Object.keys(TB.CREATURES).filter((k) => S.seen[k]);
    if (!ids.length) { await TB.say("Your Lorebook is empty. Go meet some Echoes!"); return; }
    ids.sort();
    const rows = ids.map((k) => ({ icon: k, label: "#" + TB.CREATURES[k].dex + "  " + TB.CREATURES[k].name, sub: TB.CREATURES[k].region + "  ·  " + TB.CREATURES[k].types.join(" / "), right: S.caught[k] ? "Inscribed" : "Seen" }));
    const caught = ids.filter((k) => S.caught[k]).length;
    while (true) {
      const i = await listScene("Lorebook   Seen " + ids.length + "  ·  Inscribed " + caught, rows);
      if (i < 0) return;
      const c = TB.CREATURES[ids[i]];
      await TB.say(c.name + ": " + c.look + ".");
    }
  }

  TB.openMenu = async function () {
    if (!TB.S.party.length) {
      const items = TB.debugOn() ? ["Wardrobe", "Save", "Debug", "Title Screen", "Close"] : ["Wardrobe", "Save", "Title Screen", "Close"];
      const p = await TB.choose(items, "Menu");
      if (p === 0) await TB.wardrobe();
      if (p === 1) await TB.say(TB.save() ? "Game saved!" : "Saving isn't available in this browser.");
      if (items[p] === "Debug") await TB.debugMenu();
      if (items[p] === "Title Screen") await returnToTitle();
      return;
    }
    while (true) {
      const items = ["Echoes", "Bag", "Journal", "Wardrobe", "Lorebook", "Save", "Title Screen", "Close"];
      if (!TB.SAK || !TB.flag("SAK_ARRIVED")) items.splice(2, 1);
      if (TB.debugOn()) items.splice(items.length - 1, 0, "Debug");
      const p0 = await TB.choose(items, null, { cancel: items.length - 1 });
      const pick = p0 < 0 ? "Close" : items[p0];
      if (pick === "Debug") { await TB.debugMenu(); continue; }
      if (pick === "Echoes") await partyMenu();
      if (pick === "Bag") await bagMenu();
      if (pick === "Journal") await TB.SAK.journal();
      if (pick === "Wardrobe") await TB.wardrobe();
      if (pick === "Lorebook") await lorebook();
      if (pick === "Save") { await TB.say(TB.save() ? "Game saved! Your story is safe." : "Saving isn't available in this browser."); }
      if (pick === "Title Screen") await returnToTitle();
      if (pick === "Close") return;
    }
  };

  // back to the title screen: offer to save, then restart the game page fresh
  async function returnToTitle() {
    const p = await TB.choose(["Save and go to title", "Go without saving", "Cancel"], "Return to the title screen?", { cancel: 2 });
    if (p === 2 || p < 0) return;
    if (p === 0 && !TB.save()) { await TB.say("Saving isn't available in this browser."); return; }
    await TB.fade(400, true);
    location.reload();
    await new Promise(() => {});
  }
  TB.returnToTitle = returnToTitle;

  // shop
  TB.shop = async function (stock) {
    const S = TB.S;
    while (true) {
      const cost = (k) => Math.round((TB.ITEMS[k] || TB.GEAR[k]).price * TB.gearFx("shop"));
      const rows = stock.map((k) => {
        const it = TB.ITEMS[k] || TB.GEAR[k];
        const owned = TB.GEAR[k] && S.wardrobe && S.wardrobe.includes(k);
        return { label: it.name + (TB.GEAR[k] ? "  [" + it.slot + "]" : ""), sub: it.desc, right: owned ? "owned" : cost(k) + " c" };
      });
      const i = await listScene("Shop   (You have " + S.coins + " coins)", rows);
      if (i < 0) return;
      const id = stock[i], price = cost(id);
      if (TB.GEAR[id]) {
        if (S.wardrobe.includes(id)) { await TB.say("You already have that one."); continue; }
        if (S.coins < price) { await TB.say("You don't have enough coins."); continue; }
        const ok = await TB.choose(["Buy it (" + price + ")", "Never mind"], TB.GEAR[id].name + "?");
        if (ok !== 0) continue;
        S.coins -= price; await TB.giveGear(id); continue;
      }
      const q = await TB.choose(["Buy 1 (" + price + ")", "Buy 5 (" + price * 5 + ")", "Never mind"], TB.ITEMS[id].name + "?");
      const n = q === 0 ? 1 : q === 1 ? 5 : 0;
      if (!n) continue;
      if (S.coins < price * n) { await TB.say("You don't have enough coins."); continue; }
      S.coins -= price * n; TB.give(id, n);
      await TB.say("Thank you! Here you go.");
    }
  };
})(window.TB);
