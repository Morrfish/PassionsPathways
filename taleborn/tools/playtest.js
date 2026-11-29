// Taleborn automated playtest.
//   node tools/playtest.js            (from taleborn/; needs Playwright, which the cloud sessions have)
// 1. Map check: every map's doors, warps, NPCs and objects can be reached on foot from where you enter.
// 2. Sakuraden run: a bot plays the whole Sakuraden opening (Torii Path -> Petalfall -> errands ->
//    Blossom Road -> Seal gauntlet -> Hayate) with a starter only, no items in battle, and reports
//    every battle, every loss and the levels it took. Use it to spot Seals that are too easy or broken.
// Options: --starter Kipkip   --team 3 (1 = starter only, no rotation)   --json out.json
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

function serve() {
  const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".css": "text/css", ".json": "application/json" };
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r(srv)));
}

(async () => {
  const srv = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.addInitScript(() => { window.TB_NO_AUTOSTART = true; });
  await page.goto("http://localhost:" + srv.address().port + "/game/index.html");
  await page.waitForFunction(() => window.TB && TB.MAPS && TB.MAPS.petalfall && TB.SAK);

  // ---------- 1. map check ----------
  const mapReport = await page.evaluate(() => {
    const out = [];
    const W = TB.world;
    for (const id of Object.keys(TB.MAPS)) {
      const m = TB.MAPS[id];
      W.map = m; m.h = m.tiles.length; m.w = m.tiles[0].length;
      // entry points: every warp in any map that lands here
      const entries = [];
      for (const k in TB.MAPS) {
        const o = TB.MAPS[k];
        for (const w of [...(o.warps || []), ...(o.buildings || []).map((b) => b.door).filter((d) => d && d.to)]) if (w.to === id) entries.push([w.tx, w.ty, k]);
      }
      if (!entries.length) continue;
      const seen = new Set(), q = [];
      const key = (x, y) => x + "," + y;
      for (const [x, y] of entries) { seen.add(key(x, y)); q.push([x, y]); }
      while (q.length) {
        const [x, y] = q.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h || seen.has(key(nx, ny))) continue;
          const solid = TB.isSolidTile(m.tiles[ny][nx]) && !(m.warps || []).some((w) => w.x === nx && w.y === ny);
          const inBuilding = (m.buildings || []).some((b) => nx >= b.x && nx < b.x + b.w && ny >= b.y && ny < b.y + b.h && !(b.door && b.door.x === nx && b.door.y === ny));
          if (solid || inBuilding) continue;
          seen.add(key(nx, ny));
          const isDoor = (m.buildings || []).some((b) => b.door && b.door.x === nx && b.door.y === ny) || (m.warps || []).some((w) => w.x === nx && w.y === ny);
          if (!isDoor) q.push([nx, ny]); // you leave the map on a door, you don't walk past it
        }
      }
      const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(key(x + dx, y + dy)));
      const bad = [];
      for (const w of m.warps || []) if (!seen.has(key(w.x, w.y)) && !near(w.x, w.y)) bad.push("warp to " + w.to + " at " + w.x + "," + w.y);
      for (const b of m.buildings || []) if (b.door && b.door.to && !seen.has(key(b.door.x, b.door.y))) bad.push("door of " + (b.label || "?") + " at " + b.door.x + "," + b.door.y);
      for (const n of m.npcs || []) { if (!n.talk) continue; const x = typeof n.x === "function" ? n.x() : n.x, y = typeof n.y === "function" ? n.y() : n.y; if (!near(x, y)) bad.push("NPC " + n.id + " at " + x + "," + y); }
      for (const o of m.objects || []) if (o.use && !near(o.x, o.y) && !seen.has(key(o.x, o.y))) bad.push("object at " + o.x + "," + o.y);
      for (const s of m.signs || []) if (!near(s.x, s.y)) bad.push("sign at " + s.x + "," + s.y);
      out.push({ id, name: m.name, reachable: seen.size, problems: bad });
    }
    W.map = null;
    return out;
  });

  // ---------- 2. Sakuraden bot run ----------
  const starter = arg("--starter", "Kipkip");
  const team = +arg("--team", "3");
  const run = await page.evaluate(async ([starter, team]) => {
    const log = [], battles = [];
    TB.wait = () => Promise.resolve(); TB.fade = () => Promise.resolve(); TB.EVO_FAST = true;
    // dialogue bot: advance text, pick the first choice
    setInterval(() => { const t = TB.top(); if (t && t !== TB.world && t.key && t.modal) { if ("done" in t) t.done = true; t.key("ok"); } }, 1);
    // battle bot: always Fight, best damaging move, next healthy Echo
    TB.autoPick = (items, B, o) => {
      const heals = Object.keys(TB.S.bag).filter((k) => TB.S.bag[k] > 0 && TB.ITEMS[k] && TB.ITEMS[k].heal);
      if (items[0] && items[0].label === "Fight") { if (B.me.hp < B.me.maxhp * 0.3 && heals.length && !B.botHealed) { B.botHealed = true; return 1; } B.botHealed = false; return 0; }
      if (items.some((it) => /^(Honey Bun|Tonic|Rice Ball|Plain Ink|Sakura Ink)/.test(it.label))) { const i = items.findIndex((it) => /^(Tonic|Rice Ball|Honey Bun)/.test(it.label)); return i; }
      if (o && o.prompt && /which Echo/.test(o.prompt)) { const i = TB.S.party.indexOf(B.me); return items[i] && !items[i].disabled ? i : -1; }
      if (items.some((it) => /Power|Status/.test(it.sub || ""))) {
        const foe = TB.CREATURES[B.foe().species].types, mine = TB.CREATURES[B.me.species].types;
        let best = -1, bs = -1;
        B.me.moves.forEach((mv, i) => { const M = TB.MOVES[mv.id]; if (mv.pp <= 0) return; const sc = M.power * TB.typeEffect(M.type, foe) * (mine.includes(M.type) ? 1.5 : 1) * (M.acc / 100) + (M.power ? 0 : 1); if (sc > bs) { bs = sc; best = i; } });
        return best >= 0 ? best : items.findIndex((it) => !it.disabled);
      }
      return items.findIndex((it) => !it.disabled);
    };
    const idle = async () => { for (let i = 0; i < 4000; i++) { if (!TB.world.busy && TB.top() === TB.world) return; await new Promise((r) => setTimeout(r, 2)); } throw new Error("stuck at " + (TB.world.map && TB.world.map.name)); };
    const party = () => TB.S.party.map((m) => TB.monName(m) + " " + m.level).join(", ");
    const realBattle = TB.battle;
    let label = "";
    TB.battle = async (o) => { const r = await realBattle(o); battles.push({ where: TB.world.map && TB.world.map.name, who: label || (o.trainer ? o.trainer.name : "wild " + TB.CREATURES[o.wild.species].name), result: r, party: party() }); label = ""; return r; };
    const go = async (map, x, y) => { TB.world.load(map, x, y, "down"); await idle(); };
    const npc = (id) => { const n = TB.world.map.npcs.find((n) => n.id === id); if (!n) throw new Error("no NPC " + id + " on " + TB.world.map.name + " log " + log.join(" / ")); return n; };
    const talk = async (id) => { const here = [TB.S.map, TB.S.x, TB.S.y]; const n = npc(id); await TB.world.run(() => n.talk(n)); await idle(); if (TB.S.map !== here[0]) await go(...here); };
    // like a player: give Ascension items when ready, eat Chapter Candy on the weakest Echo
    const useItems = async () => {
      for (const id of Object.keys(TB.S.bag)) {
        const it = TB.ITEMS[id];
        if (it && it.evo) for (const m of TB.S.party) { const c = TB.CREATURES[m.species], need = TB.evoItemNeed(c, it.evo); if (need !== null && m.level >= need && TB.S.bag[id] > 0) { TB.S.bag[id]--; m.species = c.next; m.nick = TB.CREATURES[c.next].name; TB.calcStats(m); TB.catchUpMoves(m); log.push("Gave a " + it.name + ": now " + TB.CREATURES[m.species].name + " Lv " + m.level); } }
      }
      while ((TB.S.bag.chaptercandy || 0) > 0) { TB.S.bag.chaptercandy--; const low = TB.S.party.slice().sort((a, b) => a.level - b.level)[0]; await TB.levelUp(low, 1, true); }
    };
    // a comeback quest after two losses: go do it, then come back
    const doHelpQuest = async () => {
      const h = TB.S.flags.help; if (!h || !h.active) return;
      const q = h.active, here = [TB.S.map, TB.S.x, TB.S.y];
      const wildHere = !!TB.world.map.encounters;
      await go(wildHere ? TB.S.map : "torii_path", wildHere ? TB.S.x : 12, wildHere ? TB.S.y : 14);
      if (q === "road") await TB.HELP.bump("catch"); // the bot never throws Ink; count the catch a player would make
      for (let i = 0; i < 40 && h.active; i++) { await TB.world.run(() => TB.wildBattle(TB.world.map.encounters.table)); await idle(); TB.healParty(); }
      log.push("Comeback quest " + q + (h.active ? " NOT finished" : " finished") + ", party " + party());
      await useItems(); await go(...here);
    };
    const untilWin = async (id, tries) => { const here = [TB.S.map, TB.S.x, TB.S.y]; for (let i = 0; i < (tries || 6); i++) { if (TB.S.map !== here[0]) await go(...here); const n = npc(id); label = n.trainer.name; const r = await TB.trainerChallenge(n, false); await idle(); await useItems(); if (TB.trainerBeaten(n)) return i; TB.healParty(); await doHelpQuest(); } return -1; };
    const wild = async (n) => { const here = [TB.S.map, TB.S.x, TB.S.y]; for (let i = 0; i < n; i++) { if (TB.S.map !== here[0]) await go(...here); await TB.world.run(() => TB.wildBattle(TB.world.map.encounters.table)); await idle(); await useItems(); } };

    TB.S = TB.newState(); TB.ensureStyle(); TB.S.name = "Bot"; TB.save = () => {};
    const m0 = TB.makeMon(TB.findSpecies(starter), 5); TB.S.party = [m0]; TB.S.starterUid = m0.uid; TB.S.rivalStarter = TB.findSpecies("Squeakit");
    Object.assign(TB.S.flags, { PROLOGUE_DONE: true, RIFT_OPEN: true, FIRST_REALM: "Sakuraden", LAB_DONE: true }); TB.give("plainink", 5);
    if (TB.evoItemNeed(TB.CREATURES[m0.species], "Grow Shroom")) TB.give("growshroom", 1); // Grandpa's gift
    if (team > 1) { for (const n of ["Tobikko", "Mewlet", "Kunikit", "Fledgedge", "Ottskip"].slice(0, team - 1)) TB.S.party.push(TB.makeMon(TB.findSpecies(n), 4)); }
    // a typical player rotates the lead so the whole team grows; the solo bot keeps the starter in front
    const lead = () => { if (team > 1) { const alive = TB.S.party.filter((m) => m.hp > 0); const low = alive.sort((a, b) => a.level - b.level)[0]; if (low) { TB.S.party.splice(TB.S.party.indexOf(low), 1); TB.S.party.unshift(low); } } };
    const realChallenge = TB.trainerChallenge;
    TB.trainerChallenge = async (n, s) => { lead(); return realChallenge(n, s); };
    TB.push(TB.world);
    await go("torii_path", 12, 5); log.push("Arrived on the Torii Path. SAK_ARRIVED=" + TB.flag("SAK_ARRIVED"));
    await wild(6);
    for (const t of ["tp_yuna", "tp_kota", "tp_hina", "tp_renji"]) await untilWin(t);
    TB.healParty();
    await go("petalfall", 21, 2); log.push("Ramen welcome seen: " + TB.flag("SAK_RAMEN"));
    await go("dojo", 7, 3);
    await talk("hayate"); log.push("Taro spar: " + TB.flag("TARO_SPAR") + ", scroll: " + TB.flag("SAK_SCROLL"));
    await talk("hayate"); log.push("Hayate before stamps: scroll done = " + TB.SAK.scrollDone() + ", seal = " + TB.flag("SAK_SEAL_1"));
    TB.healParty();
    await go("petalfall", 36, 8); await untilWin("kotone");
    await go("sak_genji", 5, 4); await untilWin("genji");
    await go("sak_twins", 5, 5); await untilWin("haru"); await untilWin("natsu"); TB.healParty();
    // errands
    await go("paddies", 8, 9); await talk("ine");
    for (const i of [1, 2, 3]) { for (let k = 0; k < 4 && !TB.flag("SAK_PEST_" + i); k++) { await talk("pest" + i); TB.healParty(); } }
    await talk("ine"); await untilWin("isamu"); await wild(4); TB.healParty();
    await go("sak_ramen", 5, 4); await talk("daisuke"); await go("torii_path", 14, 4); await talk("ryo");
    await go("sak_tailor", 5, 4); await talk("nuiko");
    for (const w of ["fumiko", "well", "shrine"]) await TB.SAK.pin(w);
    await go("sak_tailor", 5, 4); await talk("nuiko");
    await go("sak_shrine", 6, 9); await talk("mochizuki"); for (let i = 0; i < 12; i++) await TB.SAK.stone(i); await talk("mochizuki");
    log.push("Errands: " + ["SAK_ERR_PESTS", "SAK_ERR_DELIVERY", "SAK_ERR_PINS", "SAK_ERR_STONES"].map((f) => f + "=" + TB.flag(f)).join(" "));
    // Blossom Road
    await go("blossom", 11, 2); await TB.world.run(() => TB.STORY.blankBlossoms()); await idle();
    for (const [x, y] of [[6, 18], [7, 18], [8, 18], [14, 20], [15, 20]]) await TB.STORY.restoreTree(x, y);
    await wild(6);
    for (const t of ["br_ken", "br_aoi", "br_jiro", "br_momo", "br_sho", "br_ayame"]) await untilWin(t);
    TB.healParty();
    log.push("Stamps: " + TB.SAK.stamps().map((s) => s.name + " " + Math.min(s.now, s.need) + "/" + s.need).join(", "));
    // a player spends prize money on Tonics before the gauntlet
    const buy = Math.min(8, Math.floor(TB.S.coins / 250)); TB.S.coins -= buy * 250; TB.give("tonic", buy);
    log.push("Before the gauntlet: coins " + TB.S.coins + ", bag " + JSON.stringify(TB.S.bag) + ", party " + party());
    // gauntlet: no free heals between students unless you lose
    await go("dojo", 7, 11); await talk("hayate").catch(() => {});
    const g = {};
    for (const t of ["keiko", "daigo", "yumi", "taro_g"]) g[t] = await untilWin(t, 8);
    log.push("Gauntlet losses before each win: " + JSON.stringify(g));
    let hay = 0; for (; hay < 8 && !TB.flag("SAK_SEAL_1") && TB.flag("TR_dj_taro"); hay++) { label = "SENSEI HAYATE"; await go("dojo", 7, 3); await talk("hayate"); TB.healParty(); }
    log.push("Hayate attempts: " + hay + ", Fist Seal = " + TB.flag("SAK_SEAL_1") + ", party: " + party());
    return { log, battles };
  }, [starter, team]);

  await browser.close(); srv.close();
  const lost = run.battles.filter((b) => b.result === "lose");
  console.log("\n=== Map check ===");
  for (const m of mapReport) console.log((m.problems.length ? "PROBLEM " : "ok      ") + m.name + (m.problems.length ? ": " + m.problems.join("; ") : ""));
  console.log("\n=== Sakuraden bot run (" + starter + ", team of " + team + ") ===");
  run.log.forEach((l) => console.log("- " + l));
  console.log("- Battles: " + run.battles.length + ", lost: " + lost.length);
  for (const b of run.battles.filter((b) => !/^wild/.test(b.who))) console.log("   " + b.result.padEnd(6) + b.who + "  [" + b.party + "]");
  console.log("\n=== Errors ===\n" + (errors.length ? errors.join("\n") : "none"));
  const out = arg("--json"); if (out) fs.writeFileSync(out, JSON.stringify({ mapReport, run, errors }, null, 1));
})();
