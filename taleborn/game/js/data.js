// Taleborn: rules data (types, moves, items) and creature math.
window.TB = window.TB || {};
(function (TB) {
  "use strict";

  // ---------- types ----------
  TB.TYPE_COLORS = {
    Blaze: "#f0603a", Tide: "#3c8ef0", Verdant: "#4cb85a", Volt: "#f2c232", Frost: "#7fd8f0",
    Stone: "#a8845a", Gale: "#9bc7d8", Brawl: "#c8503c", Venom: "#a056c8", Mind: "#f06aa8",
    Spirit: "#8a7ae0", Shadow: "#4a4466", Metal: "#9aa6b4", Radiant: "#ffd36a",
    Ki: "#ff8a2a", Cape: "#e03a4a", Toon: "#222222", Divine: "#e8c050", Pixel: "#3cd07a",
    Dread: "#5a6a4a", Fright: "#b0203a", None: "#b8b0a8",
  };
  const BEATS = {
    Blaze: ["Verdant", "Frost", "Metal", "Toon"], Tide: ["Blaze", "Stone", "Pixel"],
    Verdant: ["Tide", "Stone"], Volt: ["Tide", "Gale", "Metal"], Frost: ["Verdant", "Gale", "Divine"],
    Stone: ["Blaze", "Gale", "Frost"], Gale: ["Verdant", "Brawl"],
    Brawl: ["Stone", "Metal", "Frost", "Shadow", "Fright"], Venom: ["Verdant", "Toon", "Cape"],
    Mind: ["Brawl", "Venom", "Ki"], Spirit: ["Mind", "Spirit", "Divine"], Shadow: ["Mind", "Spirit"],
    Metal: ["Frost", "Stone", "Radiant"], Radiant: ["Shadow", "Dread", "Spirit", "Fright"],
    // the Genre Cycle: Cape > Dread > Divine > Pixel > Toon > Ki > Cape
    Cape: ["Dread"], Dread: ["Divine"], Divine: ["Pixel", "Fright"], Pixel: ["Toon"], Toon: ["Ki"], Ki: ["Cape"],
    Fright: ["Mind", "Cape", "Toon"],
  };
  const GENRES = ["Ki", "Cape", "Toon", "Divine", "Pixel", "Dread", "Fright"];
  TB.typeEffect = function (atk, defTypes) {
    if (!atk || atk === "None") return 1;
    let m = 1;
    for (const d of defTypes) {
      if ((BEATS[atk] || []).includes(d)) m *= 2;
      else if ((BEATS[d] || []).includes(atk) || (atk === d && GENRES.includes(d))) m *= 0.5;
    }
    return m;
  };

  // ---------- moves ----------
  // cat: "phys" uses Attack/Defense, "spec" uses Focus/Will, "status" changes stages
  const MOVE_NAMES = {
    Blaze: ["Ember Flick", "Flame Wheel", "Inferno Burst"], Tide: ["Splash Shot", "Tide Crash", "Tsunami Roar"],
    Verdant: ["Leaf Toss", "Vine Lash", "Bloom Cannon"], Volt: ["Static Pop", "Spark Bolt", "Thunder Drop"],
    Frost: ["Frost Breath", "Ice Fang", "Blizzard Burst"], Stone: ["Pebble Toss", "Rock Slam", "Landslide"],
    Gale: ["Gust", "Wind Slice", "Cyclone"], Brawl: ["Jab", "Power Punch", "Mountain Throw"],
    Venom: ["Sting", "Toxic Bite", "Venom Wave"], Mind: ["Mind Spark", "Psy Beam", "Mind Storm"],
    Spirit: ["Spirit Flick", "Soul Slash", "Phantom Rite"], Shadow: ["Shade Swipe", "Night Fang", "Eclipse"],
    Metal: ["Iron Tap", "Steel Claw", "Gear Grind"], Radiant: ["Glimmer", "Prism Ray", "Starfall"],
    Ki: ["Ki Punch", "Spirit Palm", "Limit Break"], Cape: ["Hero Kick", "Justice Dive", "Final Rescue"],
    Toon: ["Pie Toss", "Anvil Drop", "Cartoon Chaos"], Divine: ["Holy Spark", "Sacred Wind", "Myth Strike"],
    Pixel: ["Bit Blast", "Combo Hit", "Game Over"], Dread: ["Spook", "Cryptid Claw", "Legend Howl"],
    Fright: ["Jump Scare", "Slasher Rush", "Final Scream"],
  };
  const PHYS = ["Brawl", "Stone", "Metal", "Ki", "Cape", "Dread", "Fright", "Venom", "Gale", "Toon"];
  TB.MOVES = {
    nudge: { name: "Nudge", type: "None", power: 40, acc: 100, cat: "phys", pp: 35 },
    psych: { name: "Psych Up", type: "None", power: 0, acc: 100, cat: "status", pp: 20, stat: "atk", stages: 1, target: "self", text: "got pumped up!" },
    glare: { name: "Stare Down", type: "None", power: 0, acc: 100, cat: "status", pp: 20, stat: "def", stages: -1, target: "foe", text: "flinched back!" },
  };
  for (const t in MOVE_NAMES) {
    const powers = [40, 70, 100], accs = [100, 95, 85];
    MOVE_NAMES[t].forEach((n, i) => {
      TB.MOVES[t + i] = { name: n, type: t, power: powers[i], acc: accs[i],
        cat: (PHYS.includes(t) ? (i === 1 && t === "Gale" ? "spec" : "phys") : "spec"), pp: [30, 20, 10][i] };
    });
  }
  // learnset generated from types: [level, moveId]
  TB.learnset = function (c) {
    const [a, b] = c.types;
    const L = [[1, a + "0"], [1, "nudge"], [6, "psych"], [10, (b || a) + (b ? "0" : "1")],
      [16, a + "1"], [22, "glare"], [28, (b || a) + "1"], [40, a + "2"], [52, (b || a) + "2"]];
    return L;
  };

  // ---------- items ----------
  TB.ITEMS = {
    honeybun: { name: "Honey Bun", desc: "Grandpa's bun. Restores 30 HP.", heal: 30, price: 150 },
    tonic: { name: "Tonic", desc: "Restores 50 HP.", heal: 50, price: 250 },
    riceball: { name: "Rice Ball", desc: "Restores 40 HP. Made with love.", heal: 40, price: 200 },
    plainink: { name: "Plain Ink", desc: "Inscribes a wild Echo. A basic Rune Ring.", ink: 1.0, price: 200 },
    sakuraink: { name: "Sakura Ink", desc: "Pink Ink. Much stronger in Sakuraden.", ink: 1.0, realmInk: "Sakuraden", price: 400 },
    // Ascension items: an Echo whose evoText says "Use a <name> (Lv N+)" Ascends when given one at Lv N or higher
    growshroom: { name: "Grow Shroom", desc: "A bouncy power-up mushroom. Shroomy Ascends when it eats one at Lv 15+.", evo: "Grow Shroom", price: 1500 },
    flamebloom: { name: "Flame Bloom", desc: "A flower that burns without burning out. Jumpcap Ascends with it at Lv 30+.", evo: "Flame Bloom", price: 4000 },
  };

  // ---------- creature math ----------
  TB.expFor = (lvl) => Math.floor(lvl * lvl * lvl * 0.8);
  TB.calcStats = function (mon) {
    const base = TB.CREATURES[mon.species].stats;
    const L = mon.level;
    const s = base.map((b, i) => i === 0 ? Math.floor((2 * b * L) / 100) + L + 15 : Math.floor((2 * b * L) / 100) + 5);
    mon.maxhp = s[0]; mon.atk = s[1]; mon.def = s[2]; mon.foc = s[3]; mon.wil = s[4]; mon.spd = s[5];
    if (mon.hp === undefined || mon.hp > mon.maxhp) mon.hp = mon.maxhp;
    return mon;
  };
  TB.makeMon = function (species, level, opts) {
    opts = opts || {};
    const c = TB.CREATURES[species];
    if (!c) throw new Error("unknown creature " + species);
    const mon = { species, nick: opts.nick || c.name, level, exp: TB.expFor(level), moves: [], uid: Math.random().toString(36).slice(2) };
    for (const [lv, mv] of TB.learnset(c)) {
      if (lv <= level && !mon.moves.find((m) => m.id === mv)) {
        mon.moves.push({ id: mv, pp: TB.MOVES[mv].pp });
        if (mon.moves.length > 4) mon.moves.shift();
      }
    }
    if (opts.moves) mon.moves = opts.moves.map((id) => ({ id, pp: TB.MOVES[id].pp }));
    TB.calcStats(mon);
    mon.hp = mon.maxhp;
    return mon;
  };
  // "Use a Grow Shroom (Lv 15+)" -> 15 for the Grow Shroom; null when that item does nothing for it
  TB.evoItemNeed = function (c, itemName) {
    const m = c && c.next && /^Use an? (.+?)(?: \(Lv (\d+)\+\))?$/.exec(c.evoText || "");
    return m && m[1] === itemName ? +(m[2] || 1) : null;
  };
  // "Level 14 at night" / "Level 20 in daytime": the level, when the time is right (night = the map says so)
  TB.timedEvoLevel = function (c) {
    const m = c && c.next && /^Level (\d+) (at night|in daytime)$/.exec(c.evoText || "");
    if (!m) return null;
    const night = TB.isNight ? TB.isNight() : false;
    return (m[2] === "at night") === night ? +m[1] : null;
  };
  // after an item Ascension: learn the new form's moves up to its level that it never got (better ones replace the weakest)
  TB.catchUpMoves = function (m) {
    const learned = [];
    for (const [lv, id] of TB.learnset(TB.CREATURES[m.species])) {
      if (lv > m.level || m.moves.find((x) => x.id === id)) continue;
      if (m.moves.length < 4) { m.moves.push({ id, pp: TB.MOVES[id].pp }); learned.push(id); continue; }
      const weakest = m.moves.reduce((a, b) => (TB.MOVES[a.id].power <= TB.MOVES[b.id].power ? a : b));
      if (TB.MOVES[id].power > TB.MOVES[weakest.id].power) { weakest.id = id; weakest.pp = TB.MOVES[id].pp; learned.push(id); }
    }
    return learned.map((id) => TB.MOVES[id].name);
  };
  TB.monName = (mon) => mon.nick || TB.CREATURES[mon.species].name;
  TB.spriteUrl = function (species, kind) {
    const c = TB.CREATURES[species];
    return c && c.art[kind] ? "../assets/creatures/" + kind + "/" + species + ".png" : null;
  };
  TB.findSpecies = function (name) {
    for (const k in TB.CREATURES) if (TB.CREATURES[k].name === name && !k.endsWith("_a")) return k;
    throw new Error("no species named " + name);
  };
})(window.TB);
