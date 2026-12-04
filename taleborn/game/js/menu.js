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
          if (opts.onSel) opts.onSel(sel);
          if (!opts.noDim) { ctx.fillStyle = "rgba(20,10,30,0.55)"; ctx.fillRect(0, 0, W, H); }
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

  // Echoes menu. The party holds 6; extra Echoes live in the Lorebook's storage pages.
  // Swap party members with stored ones here (owner 2026-11-30 asked how to switch the party).
  const monRow = (m) => ({
    icon: m.species, label: TB.monName(m) + "   Lv " + m.level,
    sub: TB.CREATURES[m.species].types.join(" / ") + "    HP " + m.hp + "/" + m.maxhp, hp: m.hp / m.maxhp,
  });
  async function partyMenu() {
    const S = TB.S; S.box = S.box || [];
    while (true) {
      const rows = S.party.map(monRow);
      rows.push({ label: "Storage pages", sub: S.box.length ? S.box.length + " Echo" + (S.box.length > 1 ? "es" : "") + " waiting. Swap them into your party here." : "Empty. Echoes you Inscribe with a full party go here.", right: String(S.box.length) });
      const i = await listScene("Your Echoes", rows, { footer: "OK: pick an Echo or open Storage pages    X: back" });
      if (i < 0) return;
      if (i === S.party.length) { await storageMenu(); continue; }
      const m = S.party[i];
      const opts = ["Summary", "Move to front", "Swap with a stored Echo", "Put in storage", "Back"];
      const pick = opts[await TB.choose(opts, TB.monName(m) + "?", { cancel: opts.length - 1 })];
      if (pick === "Summary") await summary(m);
      if (pick === "Move to front" && i > 0) { S.party.splice(i, 1); S.party.unshift(m); await TB.say(TB.monName(m) + " is now leading. It'll walk with you!"); }
      if (pick === "Swap with a stored Echo") {
        if (!S.box.length) { await TB.say("Your storage pages are empty. Inscribe more Echoes to fill them!"); continue; }
        const j = await listScene("Swap " + TB.monName(m) + " with...", S.box.map(monRow));
        if (j < 0) continue;
        const n = S.box[j]; S.box[j] = m; S.party[i] = n;
        await TB.say(TB.monName(n) + " joined your party. " + TB.monName(m) + " is resting in the storage pages.");
      }
      if (pick === "Put in storage") {
        if (S.party.length <= 1) { await TB.say("You need at least one Echo with you!"); continue; }
        if (S.party.filter((x) => x !== m && x.hp > 0).length === 0) { await TB.say("Keep at least one Echo that can still battle!"); continue; }
        S.party.splice(i, 1); S.box.push(m);
        await TB.say(TB.monName(m) + " is resting in the storage pages.");
      }
    }
  }
  async function storageMenu() {
    const S = TB.S;
    while (true) {
      if (!S.box.length) { await TB.say("Your storage pages are empty. When your party is full, new Echoes you Inscribe are kept here."); return; }
      const j = await listScene("Storage pages  (" + S.box.length + ")", S.box.map(monRow), { footer: "OK: choose an Echo    X: back" });
      if (j < 0) return;
      const m = S.box[j];
      const opts = [S.party.length < 6 ? "Add to party" : "Swap with a party Echo", "Summary", "Back"];
      const pick = opts[await TB.choose(opts, TB.monName(m) + "?", { cancel: opts.length - 1 })];
      if (pick === "Summary") await summary(m);
      if (pick === "Add to party") { S.box.splice(j, 1); S.party.push(m); await TB.say(TB.monName(m) + " joined your party!"); }
      if (pick === "Swap with a party Echo") {
        const i = await listScene("Swap " + TB.monName(m) + " with...", S.party.map(monRow));
        if (i < 0) continue;
        const n = S.party[i]; S.party[i] = m; S.box[j] = n;
        await TB.say(TB.monName(m) + " joined your party. " + TB.monName(n) + " is resting in the storage pages.");
      }
    }
  }
  TB.partyMenu = partyMenu;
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
      if (it.fieldUse) { await it.fieldUse(); continue; }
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

  // Lorebook: every Echo has a spot on a page. Unmet Echoes are dark silhouettes, Echoes you have
  // seen are in colour, and Echoes you have Inscribed get a green check (owner 2026-11-30).
  const silCache = {};
  function darkIcon(species) {
    if (silCache[species]) return silCache[species];
    const im = TB.img(TB.spriteUrl(species, "icon"));
    if (!im || !im.naturalWidth) return null;
    const fw = im.naturalWidth / 2, c = document.createElement("canvas"); c.width = fw; c.height = im.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(im, 0, 0, fw, im.naturalHeight, 0, 0, fw, im.naturalHeight);
    g.globalCompositeOperation = "source-in"; g.fillStyle = "#2a2234"; g.fillRect(0, 0, c.width, c.height);
    return (silCache[species] = c);
  }
  function lorebookOrder() {
    const C = TB.CREATURES;
    return Object.keys(C).sort((a, b) => (parseInt(C[a].dex, 10) || 0) - (parseInt(C[b].dex, 10) || 0) || (a < b ? -1 : 1));
  }
  TB.lorebookOrder = lorebookOrder;
  function lorebook() {
    const S = TB.S, C = TB.CREATURES, ids = lorebookOrder();
    const COLS = 6, ROWS = 3, PER = COLS * ROWS, pages = Math.ceil(ids.length / PER);
    const seenN = ids.filter((k) => S.seen[k] || S.caught[k]).length, caughtN = ids.filter((k) => S.caught[k]).length;
    let sel = Math.max(0, ids.findIndex((k) => S.seen[k]));
    return new Promise((resolve) => {
      const close = () => { TB.hits = []; TB.pop(scene); resolve(); };
      const scene = {
        modal: true, busy: false,
        draw() {
          ctx.fillStyle = "rgba(20,10,30,0.6)"; ctx.fillRect(0, 0, W, H);
          const X = 120, Y = 50, BW = W - 240, BH = H - 100;
          TB.rr(X, Y, BW, BH, 30, "#f6ecd8", "#5a3a28", 8);
          ctx.fillStyle = "rgba(90,58,40,0.25)"; ctx.fillRect(W / 2 - 3, Y + 100, 6, BH - 180);
          const page = Math.floor(sel / PER);
          TB.text("Lorebook", X + 50, Y + 26, 48, "#3a2a48", "left", 800);
          TB.text("Seen " + seenN + "   Inscribed " + caughtN + "   of " + ids.length, X + BW - 50, Y + 36, 32, "#5a4a68", "right", 800);
          TB.hits = [];
          const gx = X + 70, gy = Y + 110, cw = (BW - 140) / COLS, ch = (BH - 200) / ROWS;
          for (let j = 0; j < PER; j++) {
            const i = page * PER + j; if (i >= ids.length) break;
            const k = ids[i], c = C[k], cx = gx + (j % COLS) * cw, cy = gy + Math.floor(j / COLS) * ch;
            const caught = !!S.caught[k], seen = caught || !!S.seen[k];
            TB.rr(cx + 8, cy + 8, cw - 16, ch - 16, 18, i === sel ? "#ffe0ec" : seen ? "#fffaf2" : "#e4d8c4", i === sel ? "#e0507a" : "#c8b498", i === sel ? 5 : 3);
            const sz = Math.min(cw, ch) - 90, ix = cx + (cw - sz) / 2, iy = cy + 20;
            if (seen) TB.drawIcon(k, ix, iy, sz, i === sel ? Math.floor(performance.now() / 400) % 2 : 0);
            else {
              const d = c.art && c.art.icon ? darkIcon(k) : null;
              if (d) ctx.drawImage(d, ix, iy, sz, sz);
              else { ctx.fillStyle = "#2a2234"; ctx.beginPath(); ctx.arc(ix + sz / 2, iy + sz * 0.58, sz * 0.34, 0, 7); ctx.fill(); }
            }
            TB.text("#" + c.dex, cx + 22, cy + 18, 22, "#7a6a88", "left", 800);
            TB.text(seen ? c.name : "???", cx + cw / 2, cy + ch - 62, 26, seen ? "#2a2030" : "#8a7a98", "center", 800);
            if (caught) {
              const bx = cx + cw - 58, by = cy + 16;
              ctx.fillStyle = "#3cb45a"; ctx.beginPath(); ctx.arc(bx + 20, by + 20, 20, 0, 7); ctx.fill();
              ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath();
              ctx.moveTo(bx + 10, by + 21); ctx.lineTo(bx + 18, by + 29); ctx.lineTo(bx + 31, by + 12); ctx.stroke();
            }
            TB.hits.push({ x: cx, y: cy, w: cw, h: ch, fn: () => { if (sel === i) scene.key("ok"); else sel = i; } });
          }
          const fy = Y + BH - 70;
          TB.text("Page " + (page + 1) + " of " + pages + (C[ids[sel]] && S.seen[ids[sel]] ? "   ·   " + C[ids[sel]].region : ""), W / 2, fy, 30, "#5a4a68", "center", 800);
          TB.text("<", X + 60, fy - 14, 60, "#5a3a28", "center", 800); TB.text(">", X + BW - 60, fy - 14, 60, "#5a3a28", "center", 800);
          TB.hits.push({ x: X, y: fy - 40, w: 160, h: 100, fn: () => flip(-1) }, { x: X + BW - 160, y: fy - 40, w: 160, h: 100, fn: () => flip(1) });
          TB.text("Arrows: move · edge flips page · OK: read · X: close", W / 2, fy + 40, 22, "#8a7a98", "center", 700);
        },
        async key(k) {
          if (scene.busy) return;
          const col = sel % COLS;
          if (k === "left") { if (col === 0) flip(-1); else sel--; }
          if (k === "right") { if (col === COLS - 1 || sel === ids.length - 1) flip(1); else sel++; }
          if (k === "up") sel = Math.max(0, sel - COLS);
          if (k === "down") sel = Math.min(ids.length - 1, sel + COLS);
          if (k === "back" || k === "menu") close();
          if (k === "ok") {
            const id = ids[sel], c = C[id];
            scene.busy = true;
            if (!S.seen[id] && !S.caught[id]) await TB.say("#" + c.dex + " ???  You haven't met this Echo yet. Keep exploring!");
            else await TB.say("#" + c.dex + " " + c.name + " (" + c.types.join(" / ") + ", " + c.region + ")" + (S.caught[id] ? ", Inscribed. " : ", seen. ") + c.look + ".");
            scene.busy = false;
          }
        },
      };
      function flip(d) {
        const page = Math.floor(sel / PER), np = (page + d + pages) % pages;
        sel = Math.min(ids.length - 1, np * PER + (sel % PER));
      }
      TB.push(scene);
    });
  }
  TB.lorebook = lorebook;

  TB.openMenu = async function () {
    if (!TB.S.party.length) {
      const items = TB.debugOn() ? ["Wardrobe", "Save", "Debug", "Title Screen", "Close"] : ["Wardrobe", "Save", "Title Screen", "Close"];
      const p = await TB.choose(items, "Menu", { cancel: items.length - 1 });
      if (p === 0) await TB.wardrobe();
      if (p === 1) await TB.say(TB.save() ? "Game saved!" + savedWhere() : "Saving isn't available in this browser.");
      if (items[p] === "Debug") await TB.debugMenu();
      if (items[p] === "Title Screen") await returnToTitle();
      return;
    }
    while (true) {
      const items = ["Echoes", "Bag", "Journal", "Wardrobe", "Lorebook", "Save", "Back Up Save", "Title Screen", "Close"];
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
      if (pick === "Save") await TB.say(TB.save() ? "Game saved! Your story is safe." + savedWhere() : "Saving isn't available in this browser.");
      if (pick === "Back Up Save") await backUpSave();
      if (pick === "Title Screen") await returnToTitle();
      if (pick === "Close") return;
    }
  };

  const savedWhere = () => (TB.saveFileWhere && TB.saveFileWhere() ? " It's in a save file in " + TB.saveFileWhere() + "." : "");
  // a copy of the save the player keeps: a save file, or the old save code on the clipboard
  async function backUpSave() {
    const p = await TB.choose(["Save file", "Save code (copy and paste)", "Cancel"], "How do you want to back up your save?", { cancel: 2 });
    if (p === 0) {
      const msg = await TB.exportSaveFile();
      if (msg === "cancel") return;
      await TB.say(msg ? msg + " To load it, pick Restore Save on the title screen." : "Couldn't write a save file on this device. Try a save code instead.");
    }
    if (p === 1) await TB.say((await TB.exportSave()) ? "Your save code is copied! Paste it somewhere safe, like a note or a text to yourself. To get it back, pick Restore Save on the title screen." : "Couldn't copy the save code on this device.");
  }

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
