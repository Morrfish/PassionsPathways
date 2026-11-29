// Taleborn: Debug Mode (testing tools) and Chapter Candy (our level-up candy).
// Turn Debug Mode on from the title screen. Then the pause menu has a "Debug" page, and F9 opens it anywhere.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const KEY = "taleborn_debug";
  TB.debugOn = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  TB.setDebug = (on) => { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { /* no storage */ } };
  TB.DBG = { noEncounters: false, walkThroughWalls: false, alwaysCatch: false, oneHitWins: false, autoCatch: true };

  // ---------- Chapter Candy: +1 level, outside battle ----------
  TB.ITEMS.chaptercandy = { name: "Chapter Candy", desc: "A sweet that skips ahead one chapter. Raises an Echo's level by 1.", candy: 1, price: 4800 };

  // Level an Echo up outside battle: learns new moves (keeps the 4 newest) and Ascends when ready.
  TB.levelUp = async function (m, n, quiet) {
    const say = quiet ? async () => {} : TB.say;
    for (let i = 0; i < n && m.level < 100; i++) {
      const oldMax = m.maxhp;
      m.level++; m.exp = Math.max(m.exp, TB.expFor(m.level));
      TB.calcStats(m); m.hp = Math.min(m.maxhp, m.hp + (m.maxhp - oldMax));
      for (const [lv, id] of TB.learnset(TB.CREATURES[m.species])) {
        if (lv !== m.level || m.moves.find((x) => x.id === id)) continue;
        if (m.moves.length >= 4) m.moves.shift();
        m.moves.push({ id, pp: TB.MOVES[id].pp });
        await say(TB.monName(m) + " learned " + TB.MOVES[id].name + "!");
      }
      const c = TB.CREATURES[m.species];
      if (c.evoLevel && m.level >= c.evoLevel && c.next) {
        const nc = TB.CREATURES[c.next], wasNamed = m.nick === c.name;
        if (!quiet && !(await TB.ascendScene(m.species, c.next, TB.monName(m)))) continue;
        m.species = c.next; if (wasNamed) m.nick = nc.name;
        TB.calcStats(m); m.hp = m.maxhp;
        TB.S.seen[m.species] = true; TB.S.caught[m.species] = true;
      }
    }
    if (!quiet) await TB.say(TB.monName(m) + " is now level " + m.level + "!");
  };

  // Force one evolution step (debug): next stage, or pick a split/form path.
  async function forceEvolve(m) {
    const c = TB.CREATURES[m.species];
    const opts = [];
    if (c.next) opts.push({ to: c.next, how: c.evoText });
    for (const a of c.alts || []) opts.push({ to: a.to, how: a.how });
    if (!opts.length) { await TB.say(TB.monName(m) + " has no further stage."); return; }
    let pick = 0;
    if (opts.length > 1) {
      pick = await TB.choose(opts.map((o) => TB.CREATURES[o.to].name).concat(["Cancel"]), "Ascend into which?", { cancel: opts.length });
      if (pick < 0 || pick === opts.length) return;
    }
    const nc = TB.CREATURES[opts[pick].to], wasNamed = m.nick === c.name;
    if (!(await TB.ascendScene(m.species, opts[pick].to, TB.monName(m)))) return;
    m.species = opts[pick].to; if (wasNamed) m.nick = nc.name;
    TB.calcStats(m); m.hp = m.maxhp;
    TB.S.seen[m.species] = true; TB.S.caught[m.species] = true;
  }

  // ---------- pick an Echo from all 1,500+ by realm, then family, then stage ----------
  async function pickSpecies() {
    const all = Object.values(TB.CREATURES);
    const realms = [...new Set(all.map((c) => c.region))];
    const ri = await TB.listScene("Debug: which realm?", realms.map((r) => ({ label: r, right: all.filter((c) => c.region === r).length + "" })));
    if (ri < 0) return null;
    const inRealm = all.filter((c) => c.region === realms[ri]);
    const lines = [...new Set(inRealm.map((c) => c.kind + "|" + c.line))];
    const li = await TB.listScene("Debug: which family? (" + lines.length + ")", lines.map((k) => {
      const [kind, line] = k.split("|");
      const n = inRealm.filter((c) => c.line === line && c.kind === kind).length;
      return { label: line, sub: kind, right: n + " forms", icon: inRealm.find((c) => c.line === line && c.kind === kind).id };
    }));
    if (li < 0) return null;
    const [kind, line] = lines[li].split("|");
    const forms = inRealm.filter((c) => c.line === line && c.kind === kind);
    const fi = await TB.listScene("Debug: which form?", forms.map((c) => ({ label: c.name, sub: c.types.join("/") + "  ·  stage " + c.stage, icon: c.id })));
    return fi < 0 ? null : forms[fi].id;
  }
  async function pickLevel(prompt) {
    const lv = [5, 15, 30, 50, 75, 100];
    const i = await TB.choose(lv.map((x) => "Lv " + x).concat(["Cancel"]), prompt, { cancel: lv.length });
    return i < 0 || i === lv.length ? null : lv[i];
  }
  async function pickPartyMon(title) {
    const S = TB.S;
    if (!S.party.length) { await TB.say("Your party is empty."); return null; }
    const i = await TB.listScene(title, S.party.map((m) => ({ icon: m.species, label: TB.monName(m) + "  Lv" + m.level, sub: TB.CREATURES[m.species].name })));
    return i < 0 ? null : S.party[i];
  }

  // ---------- the Debug page ----------
  TB.debugMenu = async function () {
    const S = TB.S;
    TB.ensureStyle();
    while (true) {
      const tog = (on) => (on ? "ON" : "off");
      const groups = {
        "Items and gear": ["Get Chapter Candy x99", "Get any item", "Get every item x99", "Get every gear piece", "+100,000 coins"],
        "Echoes": ["Add any Echo", "Level up an Echo", "Max out my party (Lv 100)", "Force an Ascension", "Heal my party", "Fill the Lorebook"],
        "World and cheats": ["Teleport", "No wild encounters: " + tog(TB.DBG.noEncounters), "Walk through walls: " + tog(TB.DBG.walkThroughWalls),
          "Automatic catch: " + tog(TB.DBG.autoCatch), "Ink always works: " + tog(TB.DBG.alwaysCatch), "One-hit wins: " + tog(TB.DBG.oneHitWins)],
      };
      const gnames = Object.keys(groups).concat(["Close"]);
      const g = await TB.choose(gnames, "DEBUG MODE", { cancel: gnames.length - 1 });
      if (g < 0 || g === gnames.length - 1) return;
      const opts = groups[gnames[g]].concat(["Back"]);
      const p = await TB.choose(opts, gnames[g], { cancel: opts.length - 1 });
      if (p < 0 || p === opts.length - 1) continue;
      const o = opts[p];
      if (o.startsWith("Get Chapter")) { TB.give("chaptercandy", 99); await TB.say("Got 99 Chapter Candy!"); }
      else if (o === "Get any item") {
        const ids = Object.keys(TB.ITEMS);
        const i = await TB.listScene("Debug: get which item?", ids.map((k) => ({ label: TB.ITEMS[k].name, sub: TB.ITEMS[k].desc, right: "x" + (S.bag[k] || 0) })));
        if (i >= 0) { TB.give(ids[i], 10); await TB.say("Got 10 " + TB.ITEMS[ids[i]].name + "!"); }
      }
      else if (o.startsWith("Get every item")) { for (const k in TB.ITEMS) TB.give(k, 99); await TB.say("Got 99 of every item!"); }
      else if (o.startsWith("Get every gear")) { for (const k in TB.GEAR) if (!S.wardrobe.includes(k)) S.wardrobe.push(k); await TB.say("Every gear piece is in your Wardrobe!"); }
      else if (o === "Add any Echo") {
        const sp = await pickSpecies(); if (!sp) continue;
        const lv = await pickLevel("At what level?"); if (!lv) continue;
        const mon = TB.makeMon(sp, lv);
        S.seen[sp] = true; S.caught[sp] = true;
        if (S.party.length < 6) S.party.push(mon); else S.box.push(mon);
        await TB.say(TB.CREATURES[sp].name + " (Lv " + lv + ") joined " + (S.party.length <= 6 && S.party.includes(mon) ? "your party!" : "your box!"));
      }
      else if (o === "Level up an Echo") {
        const m = await pickPartyMon("Level up which Echo?"); if (!m) continue;
        const n = await TB.choose(["+1", "+5", "+10", "To Lv 100", "Cancel"], TB.monName(m) + " is Lv " + m.level, { cancel: 4 });
        if (n < 0 || n === 4) continue;
        await TB.levelUp(m, [1, 5, 10, 100 - m.level][n]);
      }
      else if (o.startsWith("Max out")) { for (const m of S.party) await TB.levelUp(m, 100 - m.level, true); TB.healParty(); await TB.say("Your whole party is Lv 100!"); }
      else if (o === "Force an Ascension") { const m = await pickPartyMon("Ascend which Echo?"); if (m) await forceEvolve(m); }
      else if (o === "Heal my party") { TB.healParty(); await TB.say("Your party is fully healed."); }
      else if (o.startsWith("+100,000")) { S.coins += 100000; await TB.say("Coins: " + S.coins); }
      else if (o === "Fill the Lorebook") { for (const k in TB.CREATURES) { S.seen[k] = true; S.caught[k] = true; } await TB.say("Every Echo is now in your Lorebook."); }
      else if (o === "Teleport") {
        const ids = Object.keys(TB.MAPS);
        const i = await TB.listScene("Debug: go where?", ids.map((k) => ({ label: TB.MAPS[k].name || k, sub: k })));
        if (i >= 0) {
          const m = TB.MAPS[ids[i]];
          // nearest walkable tile to the middle of the map
          const cx = Math.floor(m.tiles[0].length / 2), cy = Math.floor(m.tiles.length / 2);
          let sp = { x: cx, y: cy }, best = 1e9;
          m.tiles.forEach((row, y) => [...row].forEach((ch, x) => {
            const d = Math.abs(x - cx) + Math.abs(y - cy);
            if (!TB.isSolidTile(ch) && ch !== "x" && d < best) { best = d; sp = { x, y }; }
          }));
          TB.world.load(ids[i], sp.x, sp.y, "down");
          return;
        }
      }
      else if (o.startsWith("No wild")) TB.DBG.noEncounters = !TB.DBG.noEncounters;
      else if (o.startsWith("Walk through")) TB.DBG.walkThroughWalls = !TB.DBG.walkThroughWalls;
      else if (o.startsWith("Automatic catch")) TB.DBG.autoCatch = !TB.DBG.autoCatch;
      else if (o.startsWith("Ink always")) TB.DBG.alwaysCatch = !TB.DBG.alwaysCatch;
      else if (o.startsWith("One-hit")) TB.DBG.oneHitWins = !TB.DBG.oneHitWins;
    }
  };

  // F9 opens the Debug page while walking around (Debug Mode only)
  window.addEventListener("keydown", (e) => {
    if (e.code !== "F9" || !TB.debugOn() || !TB.world || !TB.world.map || TB.world.busy) return;
    e.preventDefault();
    TB.world.run(() => TB.debugMenu());
  });
})(window.TB);
