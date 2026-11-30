// Taleborn: Paragon Eggs. The egg system (carry an egg, it counts your steps, then the hatching scene) and
// the Paragon Notes in the bag, plus the Sakuraden and Capeworth Paragon Egg quests:
// SAK-P "Seven Stars, One Wish" (Grandma Fumiko, the seven Blossom Beads, Starbead), CAP-P "Rise from the Ashes"
// (Ember Okafor, the five Beacons, Cindrel) and CAP-P2 "Keep Calm" (Dr. Mira Serene, the four Calm Trials, Calmlet).
// The other Realms' quests are in eggs2.js and eggs3.js. Each Paragon Egg can be earned once per save file.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64, W = 1920, H = 1080;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const L = TB.LOOKS;
  const sp = (n) => TB.findSpecies(n);

  // ======================================================================
  //  THE EGGS
  // ======================================================================
  const EGGS = {
    sak: { name: "Sakuraden Paragon Egg", species: "Starbead", steps: 6000, flag: "SAK_PARAGON", c1: "#f6a640", c2: "#d8322a", pat: "star", art: "EGG-SAK-01", realm: "Sakuraden",
      desc: "Orange and warm, with a red star inside. It came down from the sky dragon." },
    cap: { name: "Capeworth Paragon Egg", species: "Cindrel", steps: 5120, flag: "CAP_EGG", c1: "#f2c232", c2: "#e2402a", pat: "flame", art: "EGG-CAP-01", realm: "Capeworth",
      desc: "Red-gold and always warm. Ember kept it in the lighthouse lamp for twenty years." },
    cap2: { name: "Calmlet Paragon Egg", species: "Calmlet", steps: 5120, flag: "CAP_EGG2", c1: "#bfe8cf", c2: "#5a9a7a", pat: "calm", art: "EGG-CAP-02", realm: "Capeworth",
      desc: "Mint-green, with a soft light through one crack. It goes very still when you talk quietly." },
    too: { name: "Doodlet Egg", species: "Doodlet", steps: 5000, flag: "TOO_PARAGON_EGG", c1: "#f6f0e0", c2: "#2a2a2a", pat: "scribble", art: "EGG-TOO-01", realm: "Toonvale",
      desc: "A folded page covered in pencil scribbles. It wiggles when you laugh." },
    pan: { name: "Pantheos Paragon Egg", species: "Quetzlet", steps: 7000, flag: "PAN_PARAGON_EGG", c1: "#4ab07a", c2: "#f2c232", pat: "feather", art: "EGG-PAN-01", realm: "Pantheos",
      desc: "Jade-green and warm as fresh tortillas. It leans toward the wind." },
    res: { name: "Bitling Paragon Egg", species: "Bitling", steps: 5000, flag: "RES_EGG", c1: "#5a8ad8", c2: "#f2c232", pat: "pixel", art: "EGG-RES-01", realm: "Respawn Reach",
      desc: "Big chunky pixels, only four colours. It beeps, very quietly, in 8-bit." },
    hol: { name: "Kaijuvi Paragon Egg", species: "Kaijuvi", steps: 7000, flag: "HOL_PARAGON_EGG", c1: "#9aa6b0", c2: "#3a5a8a", pat: "speckle", art: "EGG-HOL-01", realm: "Hollowmere",
      desc: "Big, grey-and-blue speckled. Sometimes it hops on its own. A tiny roar inside." },
    mar: { name: "Midnight Paragon Egg", species: "Finlet", steps: 6000, flag: "MAR_PARAGON", c1: "#a0a6ae", c2: "#4a5058", pat: "fin", art: "EGG-MAR-01", realm: "The Midnight Marquee",
      desc: "Grey and speckled, with a little fin-shaped ridge. It's happiest when you keep moving." },
  };
  const eggs = () => (S().eggs = S().eggs || []);
  const left = (e) => Math.max(0, EGGS[e.k].steps - (e.steps || 0));
  function status(e) {
    const f = (e.steps || 0) / EGGS[e.k].steps;
    return f >= 0.9 ? "It's moving a lot. It will hatch very soon!" : f >= 0.6 ? "Little sounds come from inside. It's getting close." : f >= 0.3 ? "It wiggles now and then. It's growing." : "It sits quietly. It has a long way to go.";
  }
  for (const [k, e] of Object.entries(EGGS)) {
    TB.ITEMS["egg_" + k] = { name: e.name, desc: e.desc + " Walk with it and it will hatch.", key: true, price: 0,
      fieldUse: async () => { const x = eggs().find((q) => q.k === k); await say("(" + e.name + ". " + (x ? status(x) : "It's quiet.") + ")"); } };
  }

  // the Paragon Notes: every Paragon Egg quest you've started, in one place (bag item)
  const QUESTS = [];
  TB.ITEMS.paragonnotes = { name: "Paragon Notes", desc: "Notes on the legendary Paragon Eggs, one per Realm. Open it to see where each quest stands.", key: true, price: 0,
    fieldUse: async () => {
      const rows = [];
      for (const q of QUESTS) if (q.started()) rows.push(...q.rows());
      for (const e of eggs()) rows.push({ label: "♥ " + EGGS[e.k].name, sub: status(e), right: (e.steps || 0) + " / " + EGGS[e.k].steps });
      if (!rows.length) rows.push({ label: "No Paragon quests yet", sub: "Every Realm has one legendary egg. Talk to people." });
      await TB.listScene("Paragon Notes", rows, { per: 7, rh: 110, footer: "X: back" });
    } };
  function notes() { if (!S().bag.paragonnotes) { TB.give("paragonnotes", 1); return notice("Got the PARAGON NOTES! (Bag > Paragon Notes shows every egg quest.)"); } }
  // rows helper: [label, done, sub]
  const row = (label, done, sub, right) => ({ label: (done ? "✓ " : "○ ") + label, sub: sub || "", right: right || "", dim: !!done });

  async function giveEgg(k) {
    const e = EGGS[k];
    if (TB.flag(e.flag)) return;
    TB.setFlag(e.flag);
    eggs().push({ k, steps: 0 });
    TB.give("egg_" + k, 1);
    await notice("Got the " + e.name.toUpperCase() + "! (It hatches after about " + e.steps.toLocaleString() + " steps.)");
    await notes();
    TB.save();
  }

  // ---------- steps: every tile you walk warms every egg you carry ----------
  const prevArrive = TB.world.arrive;
  TB.world.arrive = function () {
    for (const e of eggs()) e.steps = (e.steps || 0) + 1;
    const r = prevArrive.apply(this, arguments);
    if (r || this.busy) return r;
    const ready = eggs().find((e) => left(e) <= 0);
    if (ready) return this.run(() => hatch(ready));
    return r;
  };

  // ---------- the hatching scene ----------
  function eggArt(k) {
    const id = EGGS[k].art, f = (TB.ART_FILES || []).find((p) => p.startsWith("eggs/" + id + "_"));
    return f ? TB.img("../assets/" + f) : null;
  }
  function drawEgg(k, cx, cy, s, rot, crack) {
    const e = EGGS[k], rx = 150 * s, ry = 190 * s;
    ctx.save(); ctx.translate(cx, cy + ry); ctx.rotate(rot); ctx.translate(0, -ry);
    const im = eggArt(k);
    if (im) ctx.drawImage(im, -ry * 1.1, -ry * 1.1, ry * 2.2, ry * 2.2);
    else {
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fillStyle = e.c1; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = e.c2; ctx.strokeStyle = e.c2;
      if (e.pat === "star") { for (const [x, y, r] of [[0, -20, 46], [-80, 70, 18], [70, 90, 14], [60, -110, 12]]) star(x, y, r); }
      if (e.pat === "flame") { for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 60 - 30, ry); ctx.quadraticCurveTo(i * 60, 40 - Math.abs(i) * 30, i * 60 + 30, ry); ctx.fill(); } }
      if (e.pat === "calm") { ctx.fillRect(-rx, -10, rx * 2, 26); ctx.globalAlpha = 0.35; ctx.fillRect(-rx, 60, rx * 2, 12); }
      if (e.pat === "scribble") { ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-rx, -ry + i * 45); for (let x = -rx; x < rx; x += 26) ctx.lineTo(x, -ry + i * 45 + ((x / 26) % 2 ? 14 : -14)); ctx.stroke(); } }
      if (e.pat === "feather") { ctx.lineWidth = 8; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(i * 44, 40, 14, 70, i * 0.15, 0, 7); ctx.stroke(); } }
      if (e.pat === "pixel") { for (let y = -ry; y < ry; y += 40) for (let x = -rx; x < rx; x += 40) if (((x + y) / 40) % 3 === 0) ctx.fillRect(x, y, 40, 40); }
      if (e.pat === "speckle") { for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 7.3) * rx, Math.cos(i * 3.1) * ry, 8 + (i % 4) * 3, 0, 7); ctx.fill(); } }
      if (e.pat === "fin") { ctx.beginPath(); ctx.moveTo(-30, -ry); ctx.lineTo(10, -ry - 10); ctx.lineTo(50, -40); ctx.lineTo(-30, -40); ctx.fill(); for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 5.7) * rx, Math.cos(i * 2.3) * ry, 6, 0, 7); ctx.fill(); } }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.lineWidth = 10; ctx.strokeStyle = "#1a1424"; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-rx * 0.4, -ry * 0.45, rx * 0.18, ry * 0.12, -0.5, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fill();
    }
    if (crack > 0) {
      ctx.strokeStyle = "#1a1424"; ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.beginPath();
      const pts = [[-rx, -10], [-rx * 0.6, -40], [-rx * 0.3, 10], [0, -30], [rx * 0.3, 15], [rx * 0.6, -35], [rx, -5]];
      const n = Math.max(1, Math.floor(pts.length * Math.min(1, crack)));
      ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
      if (crack > 1) { ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-20, -90); ctx.lineTo(10, -140); ctx.moveTo(rx * 0.3, 15); ctx.lineTo(rx * 0.25, 80); ctx.stroke(); }
    }
    ctx.restore();
    function star(x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.fill(); }
  }
  const T_WOBBLE = 2.6, T_CRACK = 4.6, T_FLASH = 5.2, T_SHOW = 5.6;
  function hatchScene(k, species) {
    if (TB.EVO_FAST) return Promise.resolve();
    TB.img(TB.spriteUrl(species, "front"));
    return new Promise((resolve) => {
      let t = 0, done = false;
      const motes = []; for (let i = 0; i < 50; i++) motes.push({ a: Math.random() * 7, r: 100 + Math.random() * 500, s: 0.2 + Math.random() * 0.7 });
      const scene = {
        full: true, modal: true,
        update(dt) { t += dt; if (t > T_SHOW + 3.5) finish(); },
        key(k2) { if (k2 === "ok" && t > T_SHOW + 0.5) finish(); },
        draw() {
          ctx.fillStyle = "#1e1830"; ctx.fillRect(0, 0, W, H);
          const glow = Math.min(1, t / T_FLASH);
          const rg = ctx.createRadialGradient(960, 470, 30, 960, 470, 600 + glow * 300);
          rg.addColorStop(0, "rgba(255,236,190," + (0.15 + glow * 0.55) + ")"); rg.addColorStop(1, "rgba(30,24,48,0)");
          ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
          for (const m of motes) { const a = m.a + t * m.s; ctx.fillStyle = "rgba(255,240,200," + (0.3 + glow * 0.5) + ")"; ctx.beginPath(); ctx.arc(960 + Math.cos(a) * m.r, 470 + Math.sin(a) * m.r * 0.6, 4, 0, 7); ctx.fill(); }
          if (t < T_FLASH) {
            const wob = t < 0.6 ? 0 : Math.sin(t * (t < T_WOBBLE ? 9 : 22)) * (t < T_WOBBLE ? 0.08 : 0.16) * (Math.floor(t * 1.3) % 2 ? 1 : 0.3);
            drawEgg(k, 960, 470, 1, wob, t < T_WOBBLE ? 0 : (t - T_WOBBLE) / (T_CRACK - T_WOBBLE) * 2);
            TB.text(t < T_WOBBLE ? "Oh? The egg is moving!" : "It's hatching!", 960, 880, 54, "#fff4dc", "center", 900);
          } else {
            const f = Math.max(0, 1 - (t - T_FLASH) / 0.6);
            if (t >= T_SHOW - 0.2) TB.drawCreature(species, "front", 960 - 300, 470 - 300, 600, false, Math.min(1, (t - T_SHOW + 0.2) * 2));
            if (f > 0) { ctx.fillStyle = "rgba(255,255,255," + f + ")"; ctx.fillRect(0, 0, W, H); }
            if (t > T_SHOW) TB.text(TB.CREATURES[species].name + " hatched!", 960, 880, 60, "#fff4dc", "center", 900);
          }
        },
      };
      function finish() { if (done) return; done = true; TB.pop(scene); TB.clearKeys && TB.clearKeys(); resolve(); }
      TB.push(scene);
    });
  }
  async function hatch(e) {
    const def = EGGS[e.k], species = sp(def.species);
    await say("(Your " + def.name + " is wiggling. Something is tapping from the inside!)");
    await hatchScene(e.k, species);
    S().eggs = eggs().filter((x) => x !== e);
    S().bag["egg_" + e.k] = 0;
    const m = TB.makeMon(species, 1);
    m.paragon = e.k; m.metAt = def.realm;
    S().caught[species] = true; S().seen[species] = true;
    TB.setFlag(def.flag + "_HATCHED");
    if (S().party.length < 6) { S().party.push(m); await notice(m.nick + " hatched from the " + def.name + " and joined your team!"); }
    else { S().box.push(m); await notice(m.nick + " hatched from the " + def.name + "! Your team is full, so it went to your Lorebook's storage pages."); }
    if (HATCH_LINES[e.k]) await HATCH_LINES[e.k]();
    TB.save();
  }
  const HATCH_LINES = {};

  // ---------- Paragon Ascensions that need a special moment (checked when an Echo levels up after a battle) ----------
  const prevTimed = TB.timedEvoLevel;
  const SPECIAL = {
    Ryuuden: () => TB.flag("SAK_BEADS_7") && !!S().bag.beadcase,
    Mindflare: (m) => !!(m && m.moves.some((mv) => TB.MOVES[mv.id] && TB.MOVES[mv.id].type === "Mind")) && TB.flag("CAP_EGG_BLESSED"),
    Featherwyrm: () => TB.world.map === TB.MAPS.fs_sun && TB.EGG.dawn(),
    Cloudjaw: () => TB.world.map === TB.MAPS.mar_thunder && TB.EGG.storm(),
  };
  let checking = null;
  TB.timedEvoLevel = function (c) {
    const base = prevTimed ? prevTimed(c) : null;
    if (base != null) return base;
    const f = c && c.next && SPECIAL[c.name];
    return f && f(checking) ? 1 : null;
  };
  // battle.js checks Ascensions member by member (it passes only the species): find that member for the rules above
  {
    const prevT = TB.timedEvoLevel;
    TB.timedEvoLevel = function (c) {
      checking = c ? S().party.find((m) => m.species === c.id) || null : null;
      return prevT(c);
    };
  }

  // ======================================================================
  //  MAP HELPERS: put new people and things on existing maps, on a free tile you can actually reach
  // ======================================================================
  const npcOf = (map, id) => (TB.MAPS[map].npcs || []).find((n) => n.id === id);
  function hook(map, id, fn) {
    const n = npcOf(map, id); if (!n) { console.warn("eggs: no npc " + map + "/" + id); return; }
    const prev = n.talk; n.talk = async (nn) => { if (await fn(nn)) return; return prev(nn); };
  }
  function hookObj(map, x, y, fn) {
    const o = (TB.MAPS[map].objects || []).find((q) => q.x === x && q.y === y && q.use); if (!o) { console.warn("eggs: no object " + map + " " + x + "," + y); return; }
    const prev = o.use; o.use = async () => { if (await fn()) return; return prev(); };
  }
  function spot(map, x, y, roomy) {
    const M = TB.MAPS[map], rows = M.tiles, h = rows.length, w = rows[0].length;
    const bl = new Set(), occ = new Set();
    for (const b of M.buildings || []) { for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) bl.add(xx + "," + yy); if (b.door) occ.add(b.door.x + "," + (b.door.y + 1)); }
    for (const n of M.npcs || []) { const nx = typeof n.x === "function" ? n.x() : n.x, ny = typeof n.y === "function" ? n.y() : n.y; occ.add(nx + "," + ny); }
    for (const o of M.objects || []) occ.add(o.x + "," + o.y);
    for (const s of M.signs || []) occ.add(s.x + "," + s.y);
    for (const wp of M.warps || []) { occ.add(wp.x + "," + wp.y); occ.add(wp.x + "," + (wp.y - 1)); occ.add(wp.x + "," + (wp.y + 1)); }
    for (const t of M.triggers || []) for (let yy = t.y; yy < t.y + (t.h || 1); yy++) for (let xx = t.x; xx < t.x + (t.w || 1); xx++) occ.add(xx + "," + yy);
    const free = (xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && !TB.isSolidTile(rows[yy][xx]) && !bl.has(xx + "," + yy);
    // everything you can walk to from the ways in
    const reach = new Set(), q = [];
    for (const wp of M.warps || []) if (free(wp.x, wp.y)) { reach.add(wp.x + "," + wp.y); q.push([wp.x, wp.y]); }
    if (!q.length && free(x, y)) { reach.add(x + "," + y); q.push([x, y]); }
    while (q.length) { const [cx, cy] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, k = nx + "," + ny; if (!reach.has(k) && free(nx, ny)) { reach.add(k); q.push([nx, ny]); } } }
    const ok = (xx, yy) => reach.has(xx + "," + yy) && !occ.has(xx + "," + yy) && rows[yy][xx] !== '"' &&
      (!roomy || [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => free(xx + dx, yy + dy)).length >= 3);
    for (let r = 0; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (ok(x + dx, y + dy)) return [x + dx, y + dy];
    }
    console.warn("eggs: no free spot on " + map); return [x, y];
  }
  function addObj(map, x, y, o) { const [sx, sy] = spot(map, x, y); const ob = Object.assign({ x: sx, y: sy }, o); (TB.MAPS[map].objects = TB.MAPS[map].objects || []).push(ob); return ob; }
  function addNpc(map, x, y, n) { const [sx, sy] = spot(map, x, y, true); const nn = Object.assign({ x: sx, y: sy, dir: "down" }, n); (TB.MAPS[map].npcs = TB.MAPS[map].npcs || []).push(nn); return nn; }
  function glint(px, py, t, color) {
    const a = 0.5 + Math.sin(t * 5 + px) * 0.4;
    ctx.fillStyle = color || "rgba(255,240,170," + a + ")";
    ctx.beginPath(); ctx.moveTo(px + 32, py + 14); ctx.lineTo(px + 38, py + 30); ctx.lineTo(px + 54, py + 36); ctx.lineTo(px + 38, py + 42); ctx.lineTo(px + 32, py + 58); ctx.lineTo(px + 26, py + 42); ctx.lineTo(px + 10, py + 36); ctx.lineTo(px + 26, py + 30); ctx.fill();
  }
  function drawBead(px, py, t, n) {
    ctx.fillStyle = "rgba(246,166,64," + (0.75 + Math.sin(t * 3) * 0.2) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 36, 14, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a3a10"; ctx.lineWidth = 3; ctx.stroke();
    TB.text(String(n), px + 32, py + 44, 16, "#d8322a", "center", 900);
  }
  const hour = () => (TB.EGG && TB.EGG.clock ? TB.EGG.clock() : new Date().getHours());

  async function ascend(m) {
    const c = TB.CREATURES[m.species]; if (!c || !c.next) return false;
    const nc = TB.CREATURES[c.next];
    if (!(await TB.ascendScene(m.species, c.next, TB.monName(m)))) return false;
    const wasNamed = m.nick === c.name, ratio = m.hp / m.maxhp;
    m.species = c.next; if (wasNamed) m.nick = nc.name;
    TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
    S().seen[m.species] = true; S().caught[m.species] = true;
    const nm = TB.catchUpMoves(m); if (nm.length) await say(TB.monName(m) + " learned " + nm.join(" and ") + "!");
    return true;
  }

  TB.EGG = { EGGS, QUESTS, giveEgg, notes, row, hook, hookObj, spot, addObj, addNpc, glint, npcOf, eggs, hatch, HATCH_LINES, ascend,
    clock: null, dawn: () => { const h = hour(); return h >= 5 && h < 9; }, storm: () => true };

  // ======================================================================
  //  SAK-P: "Seven Stars, One Wish"
  // ======================================================================
  TB.ITEMS.cluebook = { name: "Fumiko's Clue Book", desc: "Three generations of clues to the Seven Blossom Beads. Each one is a little poem.", key: true, price: 0,
    fieldUse: async () => { for (let i = 0; i < 7; i++) if (!(S().sakBeads || {})[i + 1]) { await say("(Clue " + (i + 1) + ": " + CLUES[i] + ")"); return; } await say("(Every clue is ticked off. Fumiko is waiting at the Wishing Well.)"); } };
  TB.ITEMS.beadcase = { name: "Blossom Bead Case", desc: "Holds the Seven Blossom Beads. They hum warmly. A Ryuuden grows stronger near all seven.", key: true, price: 0 };
  const CLUES = [
    "\"Where the first bowl steams and the broth never sleeps, look under the stool the old chef keeps.\"",
    "\"Two white trees on the pink road wait. Bring them colour, and they'll show you their weight.\"",
    "\"Three little shadows guard a log. Ask the grandma, not the frog.\"",
    "\"In the city of lights, where the giants sleep, the fourth star glows in the scrap heap deep.\"",
    "\"Five o'clock bell, school's out, they say. The roof keeps a secret at the end of the day.\"",
    "\"Six fathoms down where the otters play, a shell holds a sun that won't wash away.\"",
    "\"The last star sleeps where the light goes dead. Bring your own, or go back to bed.\"",
  ];
  const beads = () => Object.keys(S().sakBeads || {}).length;
  const fum = (t) => say("GRANDMA FUMIKO", t);
  async function bead(n) {
    const b = S().sakBeads = S().sakBeads || {};
    if (b[n]) return;
    b[n] = true;
    await notice("You found the " + n + "-Blossom Bead! (" + beads() + " / 7) The Case hums warmly.");
    if (beads() === 4 && !TB.flag("SAK_P_COOKIES")) { TB.setFlag("SAK_P_COOKIES"); await say("(Your Pageturner rings.)"); await fum("FOUR?! I've been looking for sixty years! I'm making you cookies. You can't stop me."); }
    if (beads() === 7) await say("(All seven! The Case is glowing. Fumiko will want to see this at the Wishing Well.)");
    TB.save();
  }
  const sakOn = () => TB.flag("SAK_P_ON") && !TB.flag("SAK_PARAGON");
  async function sakWell() {
    if (!TB.flag("SAK_ARRIVED")) return false;
    if (TB.flag("SAK_PARAGON")) { await fum("Sixty years of looking, and look at you. Come back for cookies, dear. I wasn't joking about the cookies."); return true; }
    if (!TB.flag("SAK_P_ON")) {
      await say("(An old woman with a cane hurries over from the porch next door.)");
      await fum("Ah! You're staring at my well. It's a wishing well. You can't have it.");
      await fum("Do you know the story of the Seven Blossom Beads?");
      await fum("Long ago, a great sky dragon slept inside one small glowing bead.");
      await fum("It split its power into seven beads and hid them all over Sakuraden. Like a game.");
      await fum("Whoever finds all seven, the legend says, gets a wish.");
      await fum("My grandmother looked for them. My mother looked. I looked. We found... zero.");
      await fum("But every generation left a clue. Here. Take my notebook. My knees are too old for treasure hunts.");
      TB.setFlag("SAK_P_ON"); TB.give("cluebook", 1); TB.give("beadcase", 1);
      await notice("Got FUMIKO'S CLUE BOOK and the BLOSSOM BEAD CASE!");
      await say("(Each clue is a little poem. Each bead glows orange, with red stars inside: one star, two stars, up to seven.)");
      await notes();
      return true;
    }
    if (beads() < 7) { await fum("How many beads, dear? " + beads() + "? Keep going. Read the clues out loud. They like that."); return true; }
    await TB.moment("SP-EGG-01");
    await say("(Night falls over the Wishing Well. The seven beads rise out of the Case and spin in a ring.)");
    await say("(The sky goes dark. Clouds gather. A long green shape coils high above, too big to see all of it.)");
    await fum("Oh my. Oh my oh my oh my. It's real.");
    await say("(A deep rumble makes every wind chime in Petalfall ring at once.)");
    await say("VOICE FROM THE SKY", "SPEAK YOUR WISH.");
    const p = await choose(["Fumiko's wish should come true.", "I wish to protect all the Realms.", "I wish for unlimited ramen!"]);
    if (p === 0) await fum("...Me? Child, my wish already came true. I got to see this.");
    if (p === 1) await say("VOICE FROM THE SKY", "A BIG WISH. YOU WILL HAVE TO GRANT IT YOURSELF. HERE IS HELP.");
    if (p === 2) { await say("VOICE FROM THE SKY", "...NO."); await say("DAISUKE", "(faintly, from his shop) I HEARD THAT. ANYTIME, KID!"); }
    await say("VOICE FROM THE SKY", "A WISH IS A STORY THAT HASN'T HAPPENED YET. TAKE THIS STORY. RAISE IT WELL.");
    await say("(The seven beads glow. One small light breaks off from the dragon in the sky and floats down. It becomes an egg: orange and warm, with a red star inside.)");
    TB.moment(null);
    await say("(The beads drift back into the Case. The dragon is gone. The stars come back.)");
    TB.setFlag("SAK_BEADS_7"); S().bag.cluebook = 0;
    await giveEgg("sak");
    await fum("Sixty years of looking, and a child finds them in a week.");
    await fum("Keep those beads, dear. The legend says a young dragon grows stronger when its seven stars are near.");
    await fum("...And come back for cookies. I wasn't joking about the cookies.");
    return true;
  }
  hookObj("petalfall", 18, 12, sakWell);
  // 1: under Daisuke's stool
  hook("sak_ramen", "daisuke", async () => {
    if (!sakOn() || (S().sakBeads || {})[1]) return false;
    await say("(You check under the old chef's stool. Something round and orange is wedged under the leg.)");
    await say("DAISUKE", "My lucky stool! THAT'S why it's been so lucky!");
    await bead(1); return true;
  });
  // 2: the two biggest trees on Blossom Road, once the blank trees are pink again
  addObj("blossom", 12, 19, { cond: () => sakOn() && !(S().sakBeads || {})[2] && TB.flag("SAK_TREES_DONE"), draw: (px, py, t) => drawBead(px, py, t, 2),
    use: async () => { await say("(The two biggest cherry trees sway. Pink petals shower down... and something heavier with them.)"); await bead(2); } });
  addObj("blossom", 12, 19, { cond: () => sakOn() && !(S().sakBeads || {})[2] && !TB.flag("SAK_TREES_DONE"),
    use: async () => { await say("(Two big blank trees. \"Bring them colour, and they'll show you their weight.\" Grandma Fumiko's trees still need their Ink.)"); } });
  // 3: Master Oboro, found among her clones
  hook("kagemori", "oboro", async () => {
    if (!sakOn() || (S().sakBeads || {})[3] || !TB.flag("SAK_FOREST_DONE")) return false;
    await say("MASTER OBORO", "A bead? The frog statue doesn't have it. Nobody ever asks the grandma.");
    await say("MASTER OBORO", "But a ninja doesn't just hand things over. Find me first.");
    await say("(POOF. Three Oboros stand in a row, all leaning on the same cane, all smiling the same smile.)");
    const real = S().sakOboro === undefined ? (S().sakOboro = Math.floor(Math.random() * 3)) : S().sakOboro;
    for (let tries = 0; tries < 3; tries++) {
      const p = await choose(["The one on the left", "The one in the middle", "The one on the right"], "Which one is the real Master Oboro?");
      if (p === real) {
        await say("MASTER OBORO", "Hm! You watched the cane, not the face. Good. Faces lie. Canes don't.");
        await say("(She pulls a glowing bead out of her sleeve. Three little stars inside.)");
        S().sakOboro = undefined; await bead(3); return true;
      }
      await say("(POOF. That one was a log in a hat.)");
    }
    S().sakOboro = undefined;
    await say("MASTER OBORO", "Ha! Come back when your eyes are sharper. Or when I'm sleepier.");
    return true;
  });
  // 4: the Neon Hangar scrap heap
  addObj("kz_hangar", 16, 14, { cond: () => sakOn() && !(S().sakBeads || {})[4], draw: (px, py, t) => { TB.rr(px + 4, py + 26, 56, 30, 8, "#6a6a72", "#2a2a30", 3); if (TB.flag("SAK_CITY_SAVED")) drawBead(px, py - 10, t, 4); },
    use: async () => {
      if (!TB.flag("SAK_CITY_SAVED")) { await say("(A scrap heap of bolts and old mech parts. Something glows deep inside, but Kizuna's still in trouble. Later.)"); return; }
      await say("(You dig through the scrap heap. Bolts, a mech's left eyebrow, a lunchbox... and a glowing orange bead.)");
      await say("OLD TETSU", "(from the doorway) Oh, THAT glowy thing? I thought it was a nightlight.");
      await bead(4);
    } });
  // 5: the Starfall rooftop bell frame, after five o'clock
  addObj("sf_roof", 9, 4, { cond: () => sakOn() && !(S().sakBeads || {})[5],
    use: async () => {
      if (!TB.flag("SAK_KAGE_1_BEATEN")) { await say("(The bell frame. Kage is still up here causing trouble.)"); return; }
      if (hour() >= 5 && hour() < 17) { await say("(The bell frame is cold. \"The roof keeps a secret at the end of the day.\" Come back after five o'clock.)"); return; }
      await say("(The sun is low. The bell frame's shadow stretches across the roof, and inside the frame something catches the last light.)");
      await bead(5);
    } });
  // 6: Shiokaze Bay, the dark swirl off the pier
  addObj("shiokaze", 30, 22, { cond: () => sakOn() && !(S().sakBeads || {})[6], draw: (px, py, t) => { ctx.strokeStyle = "rgba(20,40,90,0.7)"; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px + 32, py + 36, 8 + i * 8 + Math.sin(t * 3) * 2, t + i, t + i + 4); ctx.stroke(); } },
    use: async () => {
      if (!TB.flag("SAK_SEAL_3")) { await say("(A dark swirl in the water. Too deep to reach yet.)"); return; }
      const p = await choose(["Dive", "Stay dry"], "A dark swirl in the water. Six fathoms down, maybe?");
      if (p !== 0) return;
      await say("(You take a huge breath and dive. Otter-Echoes spin around you. At the bottom, a giant clam opens and shows you a little sun.)");
      await say("(You kick back up, gasping, holding a bead with six red stars.)");
      await bead(6);
    } });
  // 7: the deepest room of the Moonless Tunnel, a pedestal only light can show
  addObj("moonless", 26, 22, { cond: () => sakOn() && !(S().sakBeads || {})[7], draw: (px, py, t) => { if (TB.flag("SAK_SEAL_3")) { TB.rr(px + 14, py + 30, 36, 26, 6, "#8a8a9a", "#2a2a3a", 3); drawBead(px, py - 8, t, 7); } },
    use: async () => {
      if (!TB.flag("SAK_SEAL_3")) { await say("(It's pitch black. \"Bring your own, or go back to bed.\")"); return; }
      await say("(Your Star Seal lights the dark. A stone pedestal stands in the deepest corner, and on it, the last bead.)");
      await bead(7);
    } });
  HATCH_LINES.sak = async () => { await say("(Far away in Petalfall, every wind chime rings once.)"); };
  QUESTS.push({ started: () => TB.flag("SAK_P_ON"), rows: () => {
    if (TB.flag("SAK_PARAGON")) return [row("Seven Stars, One Wish (Sakuraden)", true, "The egg came down from the sky dragon.")];
    const b = S().sakBeads || {}, out = [row("Seven Stars, One Wish (Sakuraden)", false, "Find the Seven Blossom Beads, then go back to Fumiko's Wishing Well", beads() + " / 7")];
    const where = ["Ramen Daisuke, Petalfall", "Blossom Road's biggest trees", "Master Oboro, Kagemori", "Neon Hangar scrap heap, Kizuna", "Starfall rooftop, after 5 o'clock", "Shiokaze Bay, off the pier", "Moonless Tunnel, deepest room"];
    for (let i = 0; i < 7; i++) out.push(row((i + 1) + "-Blossom Bead", b[i + 1], b[i + 1] ? where[i] : CLUES[i]));
    return out;
  } });

  // ======================================================================
  //  CAP-P: "Rise from the Ashes" (Ember Okafor, Phoenix Point)
  // ======================================================================
  const emb = (t) => say("EMBER OKAFOR", t);
  const BEACONS = ["Splash Page Plaza (the Valor Dome)", "Gutter Alley (the Clocktower)", "Sparkton (Volta Labs roof)", "Halftone Harbor (the old crane)", "Mayhem Isle (the Manor tower)"];
  const lit = () => Object.keys(S().capBeacons || {}).length;
  const capOn = () => TB.flag("CAP_P_ON") && !TB.flag("CAP_EGG");
  async function beacon(i, lines) {
    const b = S().capBeacons = S().capBeacons || {};
    if (b[i]) return;
    for (const [who, l] of lines) await say(who, l);
    b[i] = true;
    await say("(The Beacon roars alight. A ribbon of flame shoots into the sky over " + BEACONS[i].split(" (")[0] + ". " + lit() + " / 5)");
    if (lit() === 5) await say("(From the harbor you can see it: five ribbons of fire drawing one giant bird across the night. Ember will be watching from Phoenix Point.)");
    TB.save();
  }
  async function ember() {
    if (TB.flag("CAP_EGG")) {
      if (S().party.some((m) => TB.CREATURES[m.species].name === "Mindflare") && !TB.flag("CAP_EGG_BLESSED")) {
        TB.setFlag("CAP_EGG_BLESSED");
        await emb("A Mindflare. Look at her think. She wants to understand everything.");
        await emb("Teach her a Mind move and keep her close. Next time she wins, she'll be ready to fly as a Phoenixa.");
        return;
      }
      if (TB.flag("CAP_EGG_HATCHED")) { await emb("Look at those little closed eyes. Dreaming already."); await emb("When she's grown into a Mindflare, she'll want to think. Teach her a Mind move, then come and show me."); return; }
      await emb("Keep it warm. Walk with it. Talk to it. It hatches when it trusts the world.");
      return;
    }
    if (!TB.flag("CAP_SEAL_2")) { await emb("Careful on the rocks. The gulls here are villains. Every one of them."); await emb("Come back when this city knows your name a little better."); return; }
    if (!TB.flag("CAP_P_ON")) {
      await emb("Careful on the rocks. The gulls here are villains. Every one of them.");
      await emb("You're the Echoweaver who's been fixing capes all over town. I've heard.");
      await emb("I'm Ember. Used to fly with a firebird. The brightest thing you ever saw.");
      await emb("But she got too bright. Too strong. People got scared. I got scared.");
      await emb("So she flew up into the sun. To keep us all safe. And she left me this.");
      await say("(Inside the lighthouse lamp, a tiny glowing egg, red-gold, rests in a nest of old capes.)");
      await emb("Twenty years, and it won't hatch. I think it's waiting.");
      await emb("Waiting for proof that this city won't be scared of something bright.");
      const p = await choose(["How do I prove it?", "Maybe you have to stop being scared, too."]);
      await emb(p === 0 ? "Light the five Beacons. Old hero towers. One in each district." : "...Maybe. Light the Beacons first. Then we'll talk about me.");
      await emb("Each Beacon needs a spark, and a person to say yes to it. Go on. I'll keep the egg warm.");
      TB.setFlag("CAP_P_ON"); await notes();
      return;
    }
    if (lit() < 5) { await emb("Beacons lit: " + lit() + " of 5. The city's thinking about it. Cities think slowly."); return; }
    await TB.moment("SP-EGG-02");
    await say("(Phoenix Point, at night. The firebird shape glows across the whole sky.)");
    await emb("Look at that. The whole city lit a fire for her. Nobody's running.");
    await emb("I've been holding onto this egg like holding my breath. Twenty years.");
    await emb("It's time I let go. Not because I'm scared of her. Because she deserves to fly with someone brave.");
    TB.moment(null);
    await say("(The egg glows brighter. It rolls gently out of the nest, toward you.)");
    await emb("It chose. Of course it chose you.");
    await giveEgg("cap");
    await emb("Keep it warm. Walk with it. Talk to it. It hatches when it trusts the world.");
    await emb("And Echoweaver? When it grows up, it may get very strong. Very bright.");
    await emb("Don't be scared of it. Just love it. That's the whole secret.");
    await say("CAPTION", "AND SO, A NEW LEGEND BEGINS... AS AN EGG. ALL THE BEST ONES DO.");
    return;
  }
  addNpc("cap_isle", 30, 4, { id: "eg_ember", look: L.hero2 || L.hero, talk: () => ember() });
  hookObj("cap_isle", 31, 3, async () => { await ember(); return true; });
  hook("cp_dome", "valor", async () => {
    if (!capOn() || (S().capBeacons || {})[0]) return false;
    await beacon(0, [["CAPTAIN VALOR", "A firebird? The one that scared the whole city twenty years ago?"], ["CAPTAIN VALOR", "...I was scared too. I was wrong to be. Stand tall, citizen. Light it!"]]);
    return true;
  });
  hook("ga_r4", "nightjar", async () => {
    if (!capOn() || (S().capBeacons || {})[1]) return false;
    await say("(The Nightjar climbs to the top of the Clocktower and lights the old Beacon without a word.)");
    await beacon(1, [["NIGHTJAR", "Everyone's afraid of the dark. Some of us are afraid of the light. Both pass."]]);
    return true;
  });
  hook("sp_lab", "volta", async () => {
    if (!capOn() || (S().capBeacons || {})[2]) return false;
    await say("DR. VOLTA", "A bright thing that scares people? Darling, that's every invention ever.");
    await say("DR. VOLTA", "But the roof Beacon's fuse is fried. Three wires. Red, yellow, blue. Connect them in the right order or... pop.");
    const order = [1, 0, 2]; let ok = true;
    for (let i = 0; i < 3 && ok; i++) {
      const p = await choose(["Red wire", "Yellow wire", "Blue wire"], "Wire " + (i + 1) + " of 3. (Dr. Volta's note: \"Sunrise first. Then fire. Then the sky.\")");
      if (p !== order[i]) ok = false;
    }
    if (!ok) { await say("(POP. A tiny puff of smoke. Dr. Volta pats out your eyebrows.)"); await say("DR. VOLTA", "Sunrise, fire, sky, darling. Yellow, red, blue. Again whenever you're ready."); return true; }
    await beacon(2, [["DR. VOLTA", "Contact! Light her up!"]]);
    return true;
  });
  hook("cap_harbor", "hb_lou", async () => {
    if (!capOn() || (S().capBeacons || {})[3]) return false;
    await say("BIG LOU", "Light the crane Beacon? For the FIREBIRD? No way.");
    const p = await choose(["Please?", "She deserves a second chance."]);
    if (p === 0) { await say("BIG LOU", "Nope."); await say("BIG LOU", "...Ask me nicer. With a reason."); return true; }
    await beacon(3, [["BIG LOU", "That bird melted my lunchbox in '06!"], ["BIG LOU", "...Okay, it was a cheap lunchbox. Fine. Light it."]]);
    return true;
  });
  hook("mi_manor", "mayhem", async () => {
    if (!capOn() || (S().capBeacons || {})[4]) return false;
    await beacon(4, [["QUEEN MAYHEM", "You want ME to welcome something powerful and scary? Darling, that's my whole brand."], ["QUEEN MAYHEM", "Everyone deserves a second chance. Even fire. ESPECIALLY fire."]]);
    return true;
  });
  HATCH_LINES.cap = async () => { await say("(For one second every streetlight in Capeworth glows red-gold.)"); };
  QUESTS.push({ started: () => TB.flag("CAP_P_ON"), rows: () => {
    if (TB.flag("CAP_EGG")) return [row("Rise from the Ashes (Capeworth)", true, "Ember gave you her firebird's egg.")];
    const b = S().capBeacons || {};
    return [row("Rise from the Ashes (Capeworth)", false, "Light the five Beacons, then go back to Ember at Phoenix Point", lit() + " / 5")]
      .concat(BEACONS.map((n, i) => row("Beacon: " + n, b[i], ["Captain Valor must agree", "The Nightjar, at the Roost", "Dr. Volta, and a fried fuse", "Big Lou won't say yes easily", "Queen Mayhem, at her Manor"][i])));
  } });

  // ======================================================================
  //  CAP-P2: "Keep Calm" (Dr. Mira Serene, the Isolation Lab under Volta Labs)
  // ======================================================================
  TB.ITEMS.gavel = { name: "Gavel", desc: "Judge Gavelle's own gavel. Order in the court. (Verdicta's Ascension item.)", key: true, price: 0 };
  TB.ITEMS.rageisotope = { name: "Rage Isotope", desc: "A glowing green vial. Dr. Serene keeps it for a Ragerilla who has learned to breathe.", evo: "Rage Isotope", price: 0 };
  const ser = (t) => say("DR. MIRA SERENE", t);
  const calm = () => ["CAP_CALM_1", "CAP_CALM_2", "CAP_CALM_3", "CAP_CALM_4"].filter(TB.flag).length;
  const calmOn = () => TB.flag("CAP_P2_ON") && !TB.flag("CAP_EGG2");
  async function serene() {
    if (TB.flag("CAP_EGG2")) {
      if (S().party.some((m) => TB.CREATURES[m.species].name === "Ragerilla") && !TB.flag("CAP_ISOTOPE")) {
        TB.setFlag("CAP_ISOTOPE"); TB.give("rageisotope", 1);
        await ser("A Ragerilla. Big. Bright. And... calm. Look at it, breathing slow.");
        await ser("Here. The Rage Isotope. It started all this. It's yours to finish.");
        await notice("Got the RAGE ISOTOPE!");
        await ser("A Rampageon can become many things. Night, heat, kindness, the law, a hundred wins. Whatever you let its anger turn into.");
        return;
      }
      await ser(TB.flag("CAP_EGG2_HATCHED") ? "Shh. Look at it sleep. Talk softly. When it grows big and red, bring it here." : "Walk with it. Talk softly. When it grows, it will get angry sometimes. Everyone does.");
      return;
    }
    if (!TB.flag("CAP_SEAL_2") || !TB.flag("CAP_M03_DONE")) { await ser("Shh. Quietly, please. The lab is closed. Something in here hears everything."); return; }
    if (!TB.flag("CAP_P2_ON")) {
      await say("(Padded green walls, a cracked observation window, and a heavy egg in a steel cradle, humming.)");
      await ser("Shh. Quietly, please. It hears everything.");
      await ser("That egg is my old partner. A sweet, nervous little gorilla. Clever as anyone in this building.");
      await ser("And when it got angry, it got big. Then bigger. Then it stopped being able to stop.");
      await ser("So it locked itself away. Its own idea. That's the saddest part.");
      const p = await choose(["Anger isn't a crime.", "Is it dangerous?"]);
      await ser(p === 0 ? "No. But it needs somewhere safe to go. That's what I never built." : "Everything strong is dangerous. That's why it needs someone steady.");
      await ser("Prove the city can be calm around it. Four calm things. Then we'll see if it opens.");
      TB.setFlag("CAP_P2_ON"); await notes();
      return;
    }
    if (calm() < 4) { await ser("Calm Trials: " + calm() + " of 4. Breathe in for four. Out for four. Then the next one."); return; }
    await TB.moment("SP-EGG-03");
    await say("(The Isolation Lab. The egg has stopped humming. A soft green light glows through a crack.)");
    await ser("Listen. Nothing. It's never been this quiet.");
    await ser("It isn't angry anymore. It's waiting for someone.");
    TB.moment(null);
    await say("(The egg rocks once, gently, toward you.)");
    await ser("Take it. Walk with it. Talk softly. When it grows, it will get angry sometimes. Everyone does.");
    await ser("Don't fight the anger. Give it somewhere to go. That's the whole secret.");
    await giveEgg("cap2");
    await say("CAPTION", "SOME HEROES ARE BORN. THIS ONE HAD TO LEARN TO BREATHE FIRST.");
  }
  addNpc("sp_lab", 12, 8, { id: "eg_serene", look: L.labcoat, talk: () => serene() });
  // 1. Gutter Alley: the Shouting Match
  addNpc("cap_alley", 18, 20, { id: "eg_gangs", look: L.grey || L.runner, talk: async () => {
    if (!calmOn() || TB.flag("CAP_CALM_1")) { await say("STREET TOUGH", TB.flag("CAP_CALM_1") ? "We share the parking spot now. Mondays it's his. Tuesdays it's mine. Wednesdays we fight about Wednesdays. Calmly." : "This is MY parking spot. I don't even have a car."); return; }
    await say("(Two street gangs are yelling over one parking spot. Neither of them has a car.)");
    await say("STREET TOUGH", "IT'S MINE!"); await say("OTHER STREET TOUGH", "IT'S MINE-ER!");
    const rounds = [["\"Can everybody take one breath?\"", "\"BOTH OF YOU, BE QUIET!\"", "\"Fight for it!\""], ["\"What if you took turns?\"", "\"That's the dumbest fight ever!\"", "\"I'll take the spot then!\""], ["\"You both just want somewhere to stand.\"", "\"I'm calling Steele!\"", "\"Whoever yells loudest wins!\""]];
    for (const opts of rounds) {
      const order = [0, 1, 2].sort(() => Math.random() - 0.5);
      const p = await choose(order.map((i) => opts[i]), "Stay calm...");
      if (order[p] !== 0) { await say("(Everybody starts shouting again, louder. Back to the start.)"); return; }
      await say("(The yelling gets a little quieter.)");
    }
    TB.setFlag("CAP_CALM_1");
    await say("STREET TOUGH", "...Huh. Turns. Like on a swing."); await say("OTHER STREET TOUGH", "I always liked swings.");
    await say("(Calm Trial 1 of 4: the Shouting Match. Settled without a single battle.)");
  } });
  // 2. Halftone Harbor: the Long Wait (stand still while Big Lou tells his fishing story)
  addObj("cap_harbor", 12, 21, { draw: (px, py, t) => { if (calmOn() && !TB.flag("CAP_CALM_2")) glint(px, py, t, "rgba(160,230,200,0.7)"); },
    use: async () => {
      if (!calmOn() || TB.flag("CAP_CALM_2")) { await say("(The end of the pier. The water slaps the posts. Very, very relaxing.)"); return; }
      await say("BIG LOU", "Waitin' for the fish? Stand still, then. I'll tell you about the one that got away. It's long. Don't move or you'll scare 'em.");
      const story = ["So there I was. 1987. Sun's coming up.", "Big one bites. BIG one. Bigger than this pier.", "I pull. It pulls. I pull. It pulls.", "Three hours, kid. Three hours, we pulled.", "Then it looks up at me. Right in the eyes.", "And it says... nothing. It's a fish.", "So I let it go. Nicest fish I ever met."];
      for (const l of story) {
        await say("BIG LOU", l);
        const p = await choose(["Stand still", "Walk off"], "(Your feet are getting restless...)");
        if (p !== 0) { await say("BIG LOU", "Hey! You moved! Now I gotta start over. 1987. Sun's coming up..."); await say("(You'll have to try the Long Wait again.)"); return; }
      }
      TB.setFlag("CAP_CALM_2");
      await say("BIG LOU", "...You stood still for the whole thing. Nobody's ever done that. Not even my wife.");
      await say("(Calm Trial 2 of 4: the Long Wait.)");
    } });
  // 3. Rooftop Run: the Bully Battle (win without a single Brawl move)
  addNpc("cap_rooftops", 15, 16, { id: "eg_bully", look: L.villainkid || L.challenger, talk: async () => {
    if (!calmOn() || TB.flag("CAP_CALM_3")) { await say("ROOFTOP BULLY BRAD", TB.flag("CAP_CALM_3") ? "You didn't even get mad. That's... really annoying. Respect." : "What're YOU looking at?"); return; }
    await say("ROOFTOP BULLY BRAD", "Ooh, a hero! Gonna punch me? Go on. PUNCH me. I DARE you.");
    await say("(Dr. Serene, on the Pageturner: \"Don't let him make you angry. No Brawl moves. Not one.\")");
    let broke = false;
    const taunts = ["Is that it? My GRANDMA hits harder!", "Come on, get MAD!", "Your Echo looks like a sock!", "BORING! Fight like you MEAN it!", "Why so calm? Scared?"];
    const r = await TB.battle({ noWhiteout: true, trainer: { name: "ROOFTOP BULLY BRAD", look: L.villainkid || L.challenger, team: [TB.makeMon(sp("Grizzlemask"), Math.max(40, Math.min(70, S().party[0].level))), TB.makeMon(sp("Revhog"), Math.max(40, Math.min(70, S().party[0].level)))], prize: 1500,
      winLines: ["You... didn't even get mad."], loseLines: ["HA! Too easy!"] },
      onTurn: async (B) => { if (B.lastMyType === "Brawl") broke = true; await say("ROOFTOP BULLY BRAD", taunts[(B.turn || 0) % taunts.length]); } });
    if (r === "lose") { await TB.whiteout(); return; }
    if (r !== "win") return;
    if (broke) { await say("ROOFTOP BULLY BRAD", "HA! You threw a punch! I KNEW you'd get mad!"); await say("(You won, but you used a Brawl move. Dr. Serene sighs on the Pageturner. Try again.)"); return; }
    TB.setFlag("CAP_CALM_3");
    await say("(Calm Trial 3 of 4: the Bully Battle. Not one punch thrown.)");
  } });
  // 4. Judge Gavelle: order in the panel
  addNpc("cap_plaza", 14, 26, { id: "eg_gavelle", look: L.steele || L.elder, talk: async () => {
    const j = (t) => say("JUDGE GAVELLE", t);
    if (!calmOn() || TB.flag("CAP_CALM_4")) { await j(TB.flag("CAP_CALM_4") ? "Order! ...Oh, it's still orderly. You've ruined me. I love it." : "Order in the plaza! ...It's a plaza. I'll allow it."); return; }
    await j("Judge Verity Gavelle. I hold court out here in the plaza now. The courthouse got a little... exploded.");
    await j("Today's case: a cat accused of knocking a cup off a table. The crowd is ROWDY. Keep them quiet for one case?");
    const outbursts = [["(A man stands up: \"THAT CAT IS INNOCENT!\")", "\"Sir, sit down. We'll hear you soon.\"", "\"SHUT UP!\""], ["(A woman starts booing the cat.)", "\"Booing the cat won't help the cup.\"", "\"Boo YOU!\""], ["(The cat knocks the judge's water off the bench. Gasps.)", "Say nothing. Hand her a napkin.", "\"GUILTY! GUILTY!\""]];
    for (const [what, good, bad] of outbursts) {
      await say(what);
      const flip = Math.random() < 0.5; const p = await choose(flip ? [bad, good] : [good, bad]);
      if ((p === 0) === flip) { await j("ORDER! ...Oh dear. Adjourned. Try again another day."); return; }
    }
    TB.setFlag("CAP_CALM_4"); TB.give("gavel", 1);
    await j("Order! ...Oh, you did it without me. Keep the gavel. You've earned it more than I have.");
    await notice("Got the GAVEL! (Calm Trial 4 of 4.)");
  } });
  HATCH_LINES.cap2 = async () => { await say("(Somewhere in Sparkton, a very quiet lab is very, very quiet. Dr. Serene smiles.)"); };
  QUESTS.push({ started: () => TB.flag("CAP_P2_ON"), rows: () => {
    if (TB.flag("CAP_EGG2")) return [row("Keep Calm (Capeworth)", true, "Dr. Serene gave you the Calmlet egg.")];
    return [row("Keep Calm (Capeworth)", false, "Four Calm Trials, then back to Dr. Serene in Volta Labs", calm() + " / 4"),
      row("The Shouting Match", TB.flag("CAP_CALM_1"), "Gutter Alley: settle it without a battle"), row("The Long Wait", TB.flag("CAP_CALM_2"), "Halftone Harbor, end of the pier: stand still for Big Lou's story"),
      row("The Bully Battle", TB.flag("CAP_CALM_3"), "Rooftop Run: win without one Brawl move"), row("Order in the Panel", TB.flag("CAP_CALM_4"), "Judge Gavelle, Splash Page Plaza")];
  } });
})(window.TB);
