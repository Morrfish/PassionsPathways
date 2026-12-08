// Taleborn: ChatGPT art hooks. Every tile, building, map object, NPC, portrait and story moment in the game has an art ID
// (WORLD_ART_PROMPTS.md Section 0). When that file is in assets/ (listed in art_manifest.js), the game draws it;
// until then it keeps its drawn stand-in. Owner request 2026-11-30: everything in the game should be ChatGPT art.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = TB.W || 1920, H = TB.H || 1080, T = TB.TILE || 64;
  const A = "../assets/";
  const HAVE = new Set(TB.ART_FILES || []);
  const has = (p) => HAVE.has(p);
  const img = (p) => (p && has(p) ? TB.img(A + p) : null);
  TB.artHas = has;
  // a file by its art ID, whatever slug follows the ID (world_art.csv and this file spell a few names differently)
  const byId = (dir, name) => {
    if (has(dir + name + ".png")) return dir + name + ".png";
    const pre = dir + name.split("_")[0] + "_";
    for (const f of HAVE) if (f.startsWith(pre)) return f;
    return null;
  };

  // ---------- battle backgrounds (BG-<REALM>-NN, -N at night) ----------
  // Prologue Village: BG-PRO-01 field (BG-PRO-01-N at night), BG-PRO-03 in Quill Square, BG-PRO-04 by the Mill Pond,
  // BG-PRO-02 inside the village's buildings. The drawn gradient stays everywhere else.
  const PRO_BG_MAPS = new Set(["village", "bakery", "lab", "pv_inn", "pv_shop"]);
  TB.artBattleBg = (kind) => {
    const w = TB.world, m = w && w.map;
    if (!m || !TB.MAPS) return null;
    const id = Object.keys(TB.MAPS).find((k) => TB.MAPS[k] === m);
    if (m.realm === "Sakuraden" && /^TILE-SAK-(INT-)?01$/.test(m.artKit || "")) return sakBattleBg(id, m, kind);
    if (m.realm === "Capeworth") return capBattleBg(id, m, kind);
    if (m.realm === "Toonvale") return tooBattleBg(id, m, kind);
    if (m.realm === "Pantheos") return panBattleBg(id, m, kind);
    if (!PRO_BG_MAPS.has(id)) return null;
    const dir = "battle_bg/prologue/";
    if (m.indoor || kind === "lab") return img(byId(dir, "BG-PRO-02_indoor"));
    if (kind !== "grass" && kind !== "night") return null;
    const night = kind === "night" || (TB.isNight ? TB.isNight() : false);
    if (night) return img(byId(dir, "BG-PRO-01-N_field_night"));
    const tx = Math.round(w.px / 64), ty = Math.round(w.py / 64);
    const by = (name) => img(byId(dir, name)) || img(byId(dir, "BG-PRO-01_field"));
    if (tx >= 14 && tx <= 21 && ty >= 9 && ty <= 15) return by("BG-PRO-03_town");   // Quill Square
    if (tx >= 2 && tx <= 10 && ty >= 18 && ty <= 26) return by("BG-PRO-04_water");  // Mill Pond
    return img(byId(dir, "BG-PRO-01_field"));
  };

  // Sakuraden: BG-SAK-01 routes, 02 towns, 03 Kagemori Forest, 04 indoors, 05 Shiokaze Harbor, 06 Moonless Tunnel,
  // 07 Ichiban Steps and Final Arc Peak (08 Yukimi snow is stored for later); -N versions at night where drawn.
  const SAK_BG = { kagemori: "BG-SAK-03_forest", moonless: "BG-SAK-06_cave", shiokaze: "BG-SAK-05_water",
    ichiban: "BG-SAK-07_mountain", finalarc: "BG-SAK-07_mountain", petalfall: "BG-SAK-02_town", kizuna: "BG-SAK-02_town",
    yuugure: "BG-SAK-02_town", hinode: "BG-SAK-02_town", sf_roof: "BG-SAK-02_town" };
  function sakBattleBg(id, m, kind) {
    const dir = "battle_bg/sakuraden/";
    if (m.indoor) return img(byId(dir, "BG-SAK-04_indoor"));
    const day = SAK_BG[id] || "BG-SAK-01_field";
    const night = kind === "night" || (TB.isNight ? TB.isNight() : false);
    if (night) { const n = byId(dir, day.replace(/^(BG-SAK-\d+)/, "$1-N")); if (n) return img(n); }
    return img(byId(dir, day));
  }

  // Capeworth: BG-CAP-01 routes, 02 town streets, 03 bridge and rooftops, 04 harbor and Mayhem Isle, 05 indoors,
  // 06 caves (Undertow Grotto, the Reject Pile, the Depths), 07 Bramblemire Bayou; -N versions at night where drawn.
  const CAP_BG = { cap_plaza: "BG-CAP-02_town", cap_alley: "BG-CAP-02_town", cap_sparkton: "BG-CAP-02_town",
    cap_bridge: "BG-CAP-03_sky", cap_rooftops: "BG-CAP-03_sky", cap_harbor: "BG-CAP-04_water", cap_isle: "BG-CAP-04_water",
    cap_drain: "BG-CAP-06_cave" };
  function capBattleBg(id, m, kind) {
    const dir = "battle_bg/capeworth/", name = (m.name || "") + " " + (id || "");
    if (kind === "space") return null;  // the Sentinel keeps its drawn starfield
    if ((m.indoor && !m.deepKit) || kind === "lab") return img(byId(dir, "BG-CAP-05_indoor"));
    let day = CAP_BG[id];
    if (!day) {
      if (m.deepKit || /grotto|undertow|reject|cave|tunnel|sewer|drain/i.test(name)) day = "BG-CAP-06_cave";
      else if (/bayou|bramble|swamp|bog/i.test(name)) day = "BG-CAP-07_swamp";
      else if (/harbor|isle|pier|dock|lighthouse|phoenix/i.test(name)) day = "BG-CAP-04_water";
      else if (/roof|bridge|sentinel/i.test(name)) day = "BG-CAP-03_sky";
      else day = "BG-CAP-01_field";
    }
    const night = kind === "night" || (TB.isNight ? TB.isNight() : false);
    if (night) { const n = byId(dir, day.replace(/^(BG-CAP-\d+)/, "$1-N")); if (n) return img(n); }
    return img(byId(dir, day));
  }

  // Toonvale: BG-TOO-01 towns, 02 Inkdrip Trail and other routes, 03 canyons and the Clayhand Workshop, 04 shore and sea,
  // 05 forests, 06 indoors, 07 Jinglemoor snow, 08 Mudgrumble Bog; -N versions at night where drawn.
  const TOO_BG = { too_landing: "BG-TOO-02_field", too_giggles: "BG-TOO-01_town", too_whistle: "BG-TOO-01_town",
    too_tech: "BG-TOO-01_town", too_village: "BG-TOO-01_town", too_canyon: "BG-TOO-03_desert", too_gulch: "BG-TOO-03_desert",
    too_kelp: "BG-TOO-04_water", too_bubble: "BG-TOO-04_water", too_reef: "BG-TOO-04_water", too_mistwood: "BG-TOO-05_forest" };
  function tooBattleBg(id, m, kind) {
    const dir = "battle_bg/toonvale/", name = (m.name || "") + " " + (id || "");
    if (kind === "space") return null;
    if (m.indoor || kind === "lab") return img(byId(dir, "BG-TOO-06_indoor"));
    let day = TOO_BG[id];
    if (!day) {
      if (/jingle|snow|frost|ice/i.test(name)) day = "BG-TOO-07_snow";
      else if (/mudgrumble|bog|swamp|marsh/i.test(name)) day = "BG-TOO-08_swamp";
      else if (/canyon|gulch|clayhand|desert|mesa/i.test(name)) day = "BG-TOO-03_desert";
      else if (/kelp|bubble|reef|pier|isle|harbor|shore|sea|beach/i.test(name)) day = "BG-TOO-04_water";
      else if (/mistwood|pastel|wood|forest|grove/i.test(name)) day = "BG-TOO-05_forest";
      else if (/burg|town|lane|landing|crossing|village|square|studio/i.test(name)) day = "BG-TOO-01_town";
      else day = "BG-TOO-02_field";
    }
    const night = kind === "night" || (TB.isNight ? TB.isNight() : false);
    if (night) { const n = byId(dir, day.replace(/^(BG-TOO-\d+)/, "$1-N")); if (n) return img(n); }
    return img(byId(dir, day));
  }

  // Pantheos: BG-PAN-01 Concordia/Delphos streets, 02 the Spans and the Keystone Arch, 03 Sunreed, 04 Skaldhall snow,
  // 05 Jade Moon Terraces, 06 caves (Lethe Cistern, Great Pyramid floors, the Depths), 07 shore, 08 Glenmorrow woods,
  // 09 the Pilgrim's Stair, Featherstep and other routes, 10 indoors; -N versions at night where drawn (01/02/03/05/07/08).
  const PAN_BG = { pan_concordia: "BG-PAN-01_town", pan_delphos: "BG-PAN-01_town", pan_keystone: "BG-PAN-02_sky",
    pan_sunreed: "BG-PAN-03_desert", pan_skald: "BG-PAN-04_snow", pan_jade: "BG-PAN-05_mountain", pan_glen: "BG-PAN-08_forest",
    pan_feather: "BG-PAN-09_field", pan_threshold: "BG-PAN-09_field" };
  function panBattleBg(id, m, kind) {
    const dir = "battle_bg/pantheos/", name = (m.name || "") + " " + (id || "");
    if (kind === "space") return null;
    if ((m.indoor && !m.deepKit) || kind === "lab") return img(byId(dir, "BG-PAN-10_indoor"));
    let day = PAN_BG[id];
    if (!day) {
      if (m.deepKit || /^(lc_|pp_)|cistern|pyramid|cave|tunnel|mine|deep|salt|iron|gate/i.test(name)) day = "BG-PAN-06_cave";
      else if (/^span_|span|bridge|arch|sky/i.test(name)) day = "BG-PAN-02_sky";
      else if (/harbor|shore|sea|beach|pier/i.test(name)) day = "BG-PAN-07_water";
      else if (/skald|snow|frost|ice/i.test(name)) day = "BG-PAN-04_snow";
      else if (/glen|wood|forest|oak|grove/i.test(name)) day = "BG-PAN-08_forest";
      else if (/sunreed|desert|sand/i.test(name)) day = "BG-PAN-03_desert";
      else if (/jade|terrace|mountain|peak/i.test(name)) day = "BG-PAN-05_mountain";
      else day = "BG-PAN-09_field";
    }
    const night = kind === "night" || (TB.isNight ? TB.isNight() : false);
    if (night) { const n = byId(dir, day.replace(/^(BG-PAN-\d+)/, "$1-N")); if (n) return img(n); }
    return img(byId(dir, day));
  }

  // ---------- tiles ----------
  const KITS = {
    "TILE-PRO-01": [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "#", "f", "L", "n", "q", "q2", "x"],
    "TILE-SAK-01": [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "s", "b", "h", "f", "L", "n", "x"],
    "TILE-PRO-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "G", "O", "B", "P", "case", "pot", "win", "stool", "side"],
    "TILE-SAK-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "m2", "O", "lamp", "Y", "pot", "alcove", "noren"],
    "TILE-CAP-01": [".", ".2", '"', '"2', "=", "=2", "~", "~2", "#", "L", "n", "q", "q2", "|", "f", "x"],
    "TILE-CAP-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "m2", "O", "lamp", "Y", "pot", "alcove", "noren"],
    "TILE-TOO-01": [".", ".2", ",", '"', '"2', "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "x"],
    "TILE-TOO-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "O", "proj", "pot", "clock", "win", "stool", "side"],
    "TILE-PAN-01": [".", ".2", "\"", "\"2", "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "s", "x"],
    "TILE-PAN-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "O", "~", "~2", "pot", "win", "lamp", "side"],
    "TILE-RES-01": [".", ".2", "\"", "\"2", "=", "=2", "~", "~2", "#", "|", "n", "q", "P", "qb", "glitch", "x"],
    "TILE-RES-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "Y", "cab", "pot", "win", "lamp", "side", "x"],
    "TILE-HOL-KIT-01": [".", ".2", "\"", "\"2", "=", "=2", "~", "~2", "#", "|", "L", "n", "q", "m", "s", "x"],
    "TILE-HOL-KIT-INT-01": ["F", "F2", "W", "|", "c", "T", "K", "B", "m", "~", "~2", "pot", "win", "lamp", "side", "x"],
  };
  // the Depths (depths.js): one 4x4 kit per place, floor and wall tiles plus that place's own stairs, switches, gates and chests
  const DEEP_CELLS = ["F", "F2", "W", "~", "~2", "K", "c", "down", "up", "switch_off", "switch_on", "gate", "door", "riddle", "rubble", "chest"];
  for (const r of ["SAK-01", "SAK-02", "SAK-03", "CAP-01", "CAP-02", "CAP-03", "TOO-01", "TOO-02", "TOO-03", "TOO-04", "PAN-01", "PAN-02", "PAN-03",
    "RES-01", "RES-02", "HOL-01", "HOL-02", "HOL-03", "HOL-04", "MAR-01", "MAR-02", "MAR-03"]) KITS["TILE-DEEP-" + r] = DEEP_CELLS;
  const CELL = {};
  for (const [k, list] of Object.entries(KITS)) { CELL[k] = {}; list.forEach((c, i) => { CELL[k][c] = i; }); }
  const PRO_MAPS = new Set(["village", "bakery", "lab", "pv_inn", "pv_shop"]);
  // chars with no cell of their own: draw this cell instead (objects are drawn on top by the map)
  const UNDER = { Q: "=", R: ".", Y: ".", G: "K", q: "=", "#": "s", s: "#", m: "F", P: "F", O: "W", h: '"' };
  function hash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

  TB.artTile = function (ch, px, py, tx, ty, m, time) {
    const kit = m.artKit; if (!kit) return false;
    const im = img("tiles/" + kit + ".png"); if (!im) return false;
    const cells = CELL[kit], h = hash(tx, ty);
    let key = ch;
    if (ch === "d" || (m.decorCover && m.decorCover.has(tx + "," + ty))) key = "F";
    if (ch === "G" && cells.G !== undefined && !(TB.flag("INDEX_STOLEN") && !TB.flag("GERTRUDE_RESTORED"))) key = "K";
    if (ch === "Y") key = m.indoor ? "F" : ".";
    if (cells[key] === undefined) key = UNDER[key] && cells[UNDER[key]] !== undefined ? UNDER[key] : (m.indoor ? "F" : ".");
    if (cells[key] === undefined) return false;
    // animation frames and variants
    if (key === "~" && Math.floor(time * 2 + (tx + ty) * 0.3) % 2) key = "~2";
    else if (key === '"' && Math.floor(time * 1.6 + tx * 0.5) % 2) key = '"2';
    else if (key === "q" && Math.floor(time * 4) % 2) key = "q2";
    else if (key === "." && h % 7 === 0) key = ".2";
    else if (key === "=" && h % 5 === 0) key = "=2";
    else if (key === "F" && h % 6 === 0) key = "F2";
    else if (key === "m" && (tx + ty) % 2) key = cells.m2 !== undefined ? "m2" : "m";
    const i = cells[key] !== undefined ? cells[key] : cells[ch];
    const cs = im.naturalWidth / 4, e = cs / 128; // read 1 px inside the cell so scaling never pulls in the next cell's edge (no grid lines)
    ctx.drawImage(im, (i % 4) * cs + e, Math.floor(i / 4) * cs + e, cs - 2 * e, cs - 2 * e, px, py, T, T);
    return true;
  };

  // ---------- buildings and objects ----------
  const BLD = {
    "village|Rise & Shine": "BLD-PRO-01_rise_shine", "village|Library-Lab": "BLD-PRO-02_library_lab", "village|Clocktower": "BLD-PRO-03_clocktower",
    "village|Ink Shop": "BLD-PRO-04_ink_shop", "village|Healing Inn": "BLD-PRO-05_healing_inn", "village|Bindery": "BLD-PRO-06_bindery",
    "village|Sage's House": "BLD-PRO-07_sages_house", "petalfall|Ippo Dojo": "BLD-SAK-09_ippo_dojo", "petalfall|Fumiko": "BLD-SAK-10_fumiko",
    "petalfall|Healing Inn": "BLD-SAK-01_healing_inn", "petalfall|Ink Shop": "BLD-SAK-02_ink_shop", "petalfall|Ramen Daisuke": "BLD-SAK-29_ramen_daisuke",
    "petalfall|Tailors": "BLD-SAK-30_tailors", "petalfall|Twelve Stones": "BLD-SAK-11_twelve_stones", "petalfall|Genji": "BLD-SAK-12_genji",
    "petalfall|Haru & Natsu": "BLD-SAK-13_haru_natsu", "petalfall|Farmhouse": "BLD-SAK-14_farmhouse",
    "kizuna|Neon Hangar": "BLD-SAK-61_neon_hangar", "kizuna|Healing Inn": "BLD-SAK-62_healing_inn", "kizuna|Ink Shop": "BLD-SAK-63_ink_shop",
    "kizuna|Hero Office": "BLD-SAK-64_hero_office", "kizuna|Monorail Station": "BLD-SAK-65_monorail_station", "kizuna|Pipi's Garage": "BLD-SAK-66_pipis_garage",
    "kizuna|Noodles": "BLD-SAK-67_noodles", "kizuna|Arcade": "BLD-SAK-68_arcade", "kizuna|Café Kumo": "BLD-SAK-69_caf_kumo", "kizuna|Court Gym": "BLD-SAK-70_court_gym",
    "kizuna|Broadcast Tower": "BLD-SAK-71_broadcast_tower", "kizuna|Apartments": "BLD-SAK-72_apartments", "kizuna|Starfall Academy": "BLD-SAK-73_starfall_academy", "shiokaze|Healing Inn": "BLD-SAK-74_healing_inn", "shiokaze|Ink Shop": "BLD-SAK-75_ink_shop", "shiokaze|Sun-Dango": "BLD-SAK-76_sun_dango", "shiokaze|Post Office": "BLD-SAK-77_post_office", "shiokaze|Favor Board": "BLD-SAK-78_favor_board", "shiokaze|Harbor Master": "BLD-SAK-79_harbor_master", "shiokaze|Nanami's Boathouse": "BLD-SAK-80_nanami_s_boathouse", "yuugure|Tea House": "BLD-SAK-81_tea_house", "yuugure|Forge": "BLD-SAK-82_forge", "yuugure|Spirit Baths": "BLD-SAK-83_spirit_baths", "yuugure|Shrine Office": "BLD-SAK-84_shrine_office", "yuugure|Healing Inn": "BLD-SAK-85_healing_inn", "yuugure|Ink Shop": "BLD-SAK-86_ink_shop", "yuugure|Homes": "BLD-SAK-87_homes", "yuugure|Sunflower Shed": "BLD-SAK-88_sunflower_shed", "hinode|Hinode Castle": "BLD-SAK-89_hinode_castle", "hinode|Healing Inn": "BLD-SAK-90_healing_inn", "hinode|Ink Shop": "BLD-SAK-91_ink_shop", "hinode|Mochi Shop": "BLD-SAK-92_mochi_shop", "ichiban|Tofu Shop": "BLD-SAK-93_tofu_shop", "finalarc|Blank Pagoda": "BLD-SAK-94_blank_pagoda", "finalarc|Sakura Spire": "BLD-SAK-95_sakura_spire",
    "cap_plaza|Healing Inn": "BLD-CAP-60_healing_inn", "cap_plaza|Valor Dome": "BLD-CAP-61_valor_dome", "cap_plaza|Ink Shop": "BLD-CAP-62_ink_shop", "cap_plaza|Steele Tower": "BLD-CAP-63_steele_tower", "cap_plaza|Holy Rolls": "BLD-CAP-64_holy_rolls", "cap_plaza|Back Issues": "BLD-CAP-65_back_issues", "cap_plaza|Capeworth Gazette": "BLD-CAP-66_capeworth_gazette", "cap_plaza|Newsstand": "BLD-CAP-67_newsstand", "cap_plaza|Fitzgerald Apartments": "BLD-CAP-68_fitzgerald_apartments", "cap_alley|The Roost": "BLD-CAP-69_the_roost", "cap_alley|Healing Inn": "BLD-CAP-70_healing_inn", "cap_alley|Ink Shop": "BLD-CAP-71_ink_shop", "cap_alley|Gadget Pawn": "BLD-CAP-72_gadget_pawn", "cap_alley|Fumble's Store": "BLD-CAP-73_fumbles_store", "cap_alley|Pruitt Walk-Ups": "BLD-CAP-74_pruitt_walk_ups", "cap_sparkton|Volta Labs": "BLD-CAP-75_volta_labs", "cap_sparkton|Healing Inn": "BLD-CAP-76_healing_inn", "cap_sparkton|Ink Shop": "BLD-CAP-77_ink_shop", "cap_sparkton|Swap-Shop": "BLD-CAP-78_swap_shop", "cap_sparkton|Test Range": "BLD-CAP-79_test_range", "cap_harbor|Glint Museum": "BLD-CAP-80_glint_museum", "cap_harbor|Harbor Master": "BLD-CAP-81_harbor_master", "cap_harbor|Dockside Inn": "BLD-CAP-82_dockside_inn", "cap_harbor|The Cancelled Issue": "BLD-CAP-83_the_cancelled_issue", "cap_isle|Mayhem Manor": "BLD-CAP-84_mayhem_manor", "cap_isle|Healing Inn": "BLD-CAP-85_healing_inn", "cap_isle|Ink Shop": "BLD-CAP-86_ink_shop",
    "too_giggles|Healing Inn": "BLD-TOO-60_healing_inn", "too_giggles|Ink Shop": "BLD-TOO-61_ink_shop", "too_giggles|Gag Shop": "BLD-TOO-62_gag_shop", "too_giggles|Town Hall": "BLD-TOO-63_town_hall", "too_giggles|The Bandstand": "BLD-TOO-64_the_bandstand", "too_giggles|Nana Nib's": "BLD-TOO-65_nana_nibs", "too_giggles|Milk Depot": "BLD-TOO-66_milk_depot", "too_giggles|Newsreel": "BLD-TOO-67_newsreel", "too_giggles|Crank's Porch": "BLD-TOO-68_cranks_porch", "too_giggles|Firehouse": "BLD-TOO-69_firehouse", "too_tech|Healing Inn": "BLD-TOO-70_healing_inn", "too_tech|Ink Shop": "BLD-TOO-71_ink_shop", "too_tech|The Bijou": "BLD-TOO-72_the_bijou", "too_tech|Foley Shed": "BLD-TOO-73_foley_shed", "too_tech|Pigment & Paint": "BLD-TOO-74_pigment_and_paint", "too_tech|Crossing Flats": "BLD-TOO-75_crossing_flats", "too_gulch|Healing Inn": "BLD-TOO-76_healing_inn", "too_gulch|Ink Shop": "BLD-TOO-77_ink_shop", "too_gulch|Post Office": "BLD-TOO-78_post_office", "too_gulch|Gale's House": "BLD-TOO-79_gales_house", "too_gulch|One-Nail House": "BLD-TOO-80_one_nail_house", "too_gulch|WACKO Factory": "BLD-TOO-81_wacko_factory", "too_gulch|Testing Range": "BLD-TOO-82_testing_range", "too_bubble|Healing Inn": "BLD-TOO-83_healing_inn", "too_bubble|Ink Shop": "BLD-TOO-84_ink_shop", "too_bubble|Bubble Bar": "BLD-TOO-85_bubble_bar", "too_bubble|Bubbleton Bank": "BLD-TOO-86_bubbleton_bank", "too_bubble|Conch House": "BLD-TOO-87_conch_house", "too_bubble|Old Shipwreck Arena": "BLD-TOO-88_old_shipwreck_arena", "too_mistwood|Snack Club": "BLD-TOO-89_snack_club", "too_village|Healing Inn": "BLD-TOO-90_healing_inn", "too_village|Moss's Shop": "BLD-TOO-91_mosss_shop", "too_village|Gift Shop": "BLD-TOO-92_gift_shop", "too_village|FOR SALE": "BLD-TOO-93_for_sale", "too_village|Spookington Manor": "BLD-TOO-94_spookington_manor", "too_studios|Healing Inn": "BLD-TOO-95_healing_inn", "too_studios|Gift Shop": "BLD-TOO-96_gift_shop", "too_studios|Sound Stage One": "BLD-TOO-97_sound_stage_one", "too_studios|Cutting Room": "BLD-TOO-98_cutting_room", "too_studios|Sound Stage Zero": "BLD-TOO-99_sound_stage_zero",
    "pan_concordia|Shrine of First Offerings": "BLD-PAN-60_shrine_of_first_offerings", "pan_concordia|Ink Shop": "BLD-PAN-61_ink_shop", "pan_concordia|Hall of Many Voices": "BLD-PAN-62_hall_of_many_voices", "pan_concordia|Healing Inn": "BLD-PAN-63_healing_inn", "pan_concordia|Pilgrims' Hostel": "BLD-PAN-64_pilgrims_hostel", "pan_concordia|Bakery of Many Breads": "BLD-PAN-65_bakery_of_many_breads", "pan_concordia|Scribes' Library": "BLD-PAN-66_scribes_library", "pan_concordia|Lamp-Lighters' Tower": "BLD-PAN-67_lamp_lighters_tower", "pan_delphos|Healing Inn": "BLD-PAN-68_healing_inn", "pan_delphos|Agora Ink Shop": "BLD-PAN-69_agora_ink_shop", "pan_delphos|Potters' Row": "BLD-PAN-70_potters_row", "pan_delphos|Open-Air Theater": "BLD-PAN-71_open_air_theater", "pan_delphos|Oracle's Spring": "BLD-PAN-72_oracles_spring", "pan_sunreed|Healing Inn": "BLD-PAN-73_healing_inn", "pan_sunreed|Ink Shop": "BLD-PAN-74_ink_shop", "pan_sunreed|Hall of Scales": "BLD-PAN-75_hall_of_scales", "pan_sunreed|Senet House": "BLD-PAN-76_senet_house", "pan_sunreed|Henu's Bakery": "BLD-PAN-77_henus_bakery", "pan_sunreed|The Great Pyramid": "BLD-PAN-78_the_great_pyramid", "pan_jade|Healing Inn": "BLD-PAN-79_healing_inn", "pan_jade|Ink Shop": "BLD-PAN-80_ink_shop", "pan_jade|Osmanthus Tea House": "BLD-PAN-81_osmanthus_tea_house", "pan_jade|Moon Pavilion Observatory": "BLD-PAN-82_moon_pavilion_observatory", "pan_jade|Auntie Fang's Mooncakes": "BLD-PAN-83_auntie_fangs_mooncakes", "pan_jade|Calligraphy Hall": "BLD-PAN-84_calligraphy_hall", "pan_skald|The Longhall": "BLD-PAN-85_the_longhall", "pan_skald|Healing Inn": "BLD-PAN-86_healing_inn", "pan_skald|Ink Shop": "BLD-PAN-87_ink_shop", "pan_skald|Rune Forge": "BLD-PAN-88_rune_forge", "pan_skald|Winter Shrine": "BLD-PAN-89_winter_shrine", "pan_glen|Healing Inn": "BLD-PAN-90_healing_inn", "pan_glen|Harper's Cottage": "BLD-PAN-91_harpers_cottage", "pan_glen|General Store": "BLD-PAN-92_general_store", "pan_feather|Healing Inn": "BLD-PAN-93_healing_inn", "pan_feather|Ink Shop": "BLD-PAN-94_ink_shop", "pan_feather|The Wind Temple": "BLD-PAN-95_the_wind_temple", "pan_feather|Feather Market": "BLD-PAN-96_feather_market", "pan_feather|The Ballcourt": "BLD-PAN-97_the_ballcourt", "pan_feather|The Sun Pyramid": "BLD-PAN-98_the_sun_pyramid", "res_spawn|Save Point Inn": "BLD-RES-60_save_point_inn", "res_spawn|Ink Shop": "BLD-RES-61_ink_shop", "res_spawn|Item Shop": "BLD-RES-62_item_shop", "res_spawn|Mayor's House": "BLD-RES-63_mayors_house", "res_spawn|House": "BLD-RES-65_house", "res_spawn|Square Cow Barn": "BLD-RES-66_square_cow_barn", "res_spawn|Bug Report Office": "BLD-RES-67_bug_report_office", "res_spawn|Options Menu Hall": "BLD-RES-68_options_menu_hall", "res_spawn|Tutorial School": "BLD-RES-69_tutorial_school", "res_sporeburg|Healing Inn": "BLD-RES-70_healing_inn", "res_sporeburg|Ink Shop": "BLD-RES-71_ink_shop", "res_sporeburg|Elder Truffle's": "BLD-RES-72_elder_truffles", "res_sporeburg|Cap House": "BLD-RES-74_cap_house", "res_turbo|Pit Stop Inn": "BLD-RES-75_pit_stop_inn", "res_turbo|Ink Shop": "BLD-RES-76_ink_shop", "res_turbo|Grandstand": "BLD-RES-77_grandstand", "res_turbo|Pit Garage": "BLD-RES-78_pit_garage", "res_turbo|Gears' Tune-Ups": "BLD-RES-79_gears_tune_ups", "res_turbo|Racer Flat": "BLD-RES-80_racer_flat", "res_blockton|Block Inn": "BLD-RES-81_block_inn", "res_blockton|Ink Shop": "BLD-RES-82_ink_shop", "res_blockton|Architect's Office": "BLD-RES-83_architects_office", "res_blockton|Dirt House": "BLD-RES-84_dirt_house", "res_blockton|Builders' Hall": "BLD-RES-85_builders_hall", "res_coinop|Continue Inn": "BLD-RES-86_continue_inn", "res_coinop|Ink Shop": "BLD-RES-87_ink_shop", "res_coinop|Joystick Palace": "BLD-RES-88_joystick_palace", "res_coinop|Claw Parlor": "BLD-RES-89_claw_parlor", "res_coinop|Prize Counter": "BLD-RES-90_prize_counter", "res_coinop|High Score Hall": "BLD-RES-91_high_score_hall", "res_coinop|Gamer Pad": "BLD-RES-92_gamer_pad", "res_keep|Checkpoint Inn": "BLD-RES-93_checkpoint_inn", "res_keep|Ink Shop": "BLD-RES-94_ink_shop", "res_keep|Rhoda's Workshop": "BLD-RES-95_rhodas_workshop", "res_keep|Lockett's Chests": "BLD-RES-96_locketts_chests", "res_keep|The Den": "BLD-RES-97_the_den", "res_keep|Lever Hall": "BLD-RES-98_lever_hall", "res_keep|Riddle Rooms": "BLD-RES-99_riddle_rooms", "res_keep|Dark Cellar": "BLD-RES-100_dark_cellar",
    "hol_pinecrook|Ranger Station": "BLD-HOL-60_ranger_station", "hol_pinecrook|Sighting Diner": "BLD-HOL-61_sighting_diner", "hol_pinecrook|Gizzard's Ink & Bait": "BLD-HOL-62_gizzards_ink_and_bait", "hol_pinecrook|Snug Bear Inn": "BLD-HOL-63_snug_bear_inn", "hol_pinecrook|General Store": "BLD-HOL-64_general_store", "hol_pinecrook|Log Cabin": "BLD-HOL-65_log_cabin", "hol_pinecrook|Radio KFOG": "BLD-HOL-66_radio_kfog", "hol_pinecrook|Post Office": "BLD-HOL-67_post_office", "hol_pinecrook|Log Cabin": "BLD-HOL-68_log_cabin", "hol_pinecrook|Town Hall": "BLD-HOL-69_town_hall", "hol_pinecrook|Lumberyard": "BLD-HOL-70_lumberyard", "hol_morrowby|Lochside Inn": "BLD-HOL-71_lochside_inn", "hol_morrowby|Ink & Notebooks": "BLD-HOL-72_ink_and_notebooks", "hol_morrowby|Fogg Institute of Lochology": "BLD-HOL-73_fogg_institute_of_lochology", "hol_morrowby|Fish Market": "BLD-HOL-74_fish_market", "hol_morrowby|Kettleby Barn": "BLD-HOL-75_kettleby_barn", "hol_morrowby|Fisher's Cottage": "BLD-HOL-76_fishers_cottage", "hol_morrowby|Net Loft": "BLD-HOL-77_net_loft", "hol_morrowby|Morrowby Lighthouse": "BLD-HOL-78_morrowby_lighthouse", "hol_barrens|Thirteen Pines": "BLD-HOL-79_thirteen_pines", "hol_barrens|Totally a Weather Station": "BLD-HOL-80_totally_a_weather_station", "hol_graven|Castle Nocturne": "BLD-HOL-81_castle_nocturne", "hol_graven|The Stormtower": "BLD-HOL-82_the_stormtower", "hol_graven|Hilde's Bakery": "BLD-HOL-83_hildes_bakery", "hol_graven|Old Tom's House": "BLD-HOL-84_old_toms_house", "hol_graven|Odile's House": "BLD-HOL-85_odiles_house", "hol_graven|Crag Inn": "BLD-HOL-86_crag_inn", "hol_graven|Gravenhollow Ink": "BLD-HOL-87_gravenhollow_ink",
  };
  TB.artBuilding = function (b, x, y) {
    const im = b.art && img(byId("buildings/", b.art)); if (!im) return false;
    ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.fillRect(x + 8, y + 12, b.w * T, b.h * T);
    ctx.drawImage(im, x, y, b.w * T, b.h * T);
    return true;
  };
  const OBJ = { gate: "BLD-PRO-08_rift_gate", torii: "BLD-SAK-07_rift_gate_torii", well: "OBJ-SAK-01_village_well",
    scarecrow: "OBJ-SAK-02_scarecrow", case: "OBJ-PRO-01_lab_display_case" };
  // draw an object w tiles wide, h tiles tall, standing on the bottom of the tile at (px, py)
  TB.artObject = function (kind, px, py, w, h) {
    const im = OBJ[kind] && img(byId("objects/", OBJ[kind])); if (!im) return false;
    ctx.drawImage(im, px, py + T - h * T, w * T, h * T);
    return true;
  };
  // the 4x4 sheet OBJ-SAK-03: 12 zodiac stones, 2 sparkle frames, a sandbag
  TB.artSheetCell = function (i, px, py, w, h) {
    const im = img("objects/OBJ-SAK-03.png"); if (!im) return false;
    const cs = im.naturalWidth / 4;
    ctx.drawImage(im, (i % 4) * cs, Math.floor(i / 4) * cs, cs, cs, px, py + T - (h || 1) * T, (w || 1) * T, (h || 1) * T);
    return true;
  };

  // ---------- interior decor: no more rows of identical furniture (owner 2026-12-03) ----------
  // Maps keep their layout and collision. Each shelf (K), table (T) and oven (O) tile is dressed with a prop that fits
  // the building (bakery, library, shop, inn, workshop, home...), cut from ChatGPT's furniture and area sheets by
  // tools/cut_props.py into assets/props/. Neighbours never repeat, and long rows get long desks and counters.
  // Top corners of a room get a plant, lamp or globe. New prop sheets: add them to cut_props.py and the list below.
  const PROPS = {}; // "TILE-PRO-A01__big_oven" -> file
  for (const f of HAVE) { const mm = /^props\/(.+)\.png$/.exec(f); if (mm) PROPS[mm[1]] = f; }
  TB.artProp = function (name, px, py, w, h) { // standing on the bottom of the tile at (px, py)
    const im = PROPS[name] && img(PROPS[name]); if (!im) return false;
    ctx.drawImage(im, px, py + T - h * T, w * T, h * T);
    return true;
  };
  // [prop, slot, w, h, themes]  slot: K shelf-like, T table-like, O hearth, C corner piece
  // themes: food study shop inn craft home play any
  const P = (sheet, list) => list.map(([n, s, w, h, th]) => ({ id: sheet + "__" + n, s, w, h, th: th.split(" ") }));
  const DECOR = {
    PRO: [].concat(
      P("TILE-PRO-INT-02", [["long_desk", "T", 3, 1, "study home"], ["shop_counter", "T", 3, 1, "shop inn food"], ["tall_bookshelf", "K", 1, 2, "study home inn"],
        ["cabinet", "K", 1, 1, "any"], ["potted_plant", "C", 1, 1, "any"], ["table_lamp", "C", 1, 1, "home inn study"], ["fireplace", "O", 1, 1, "home inn"],
        ["writing_desk", "T", 1, 1, "study home inn"], ["scroll_rack", "K", 1, 1, "study shop"], ["book_stool", "T", 1, 1, "study home"], ["page_press", "T", 1, 1, "craft"]]),
      P("TILE-PRO-A01", [["big_oven", "O", 2, 2, "food"], ["croissant_basket", "T", 1, 1, "food"], ["flour_sack", "T", 1, 1, "food"], ["mixing_bowl", "T", 1, 1, "food"],
        ["bread_rack", "K", 1, 1, "food"], ["bell_counter", "T", 1, 1, "shop food inn"], ["low_bookcase", "K", 1, 1, "home study"], ["rolling_board", "T", 1, 1, "food"],
        ["pastry_case", "T", 1, 1, "food shop"]]),
      P("TILE-PRO-A02", [["grand_bookcase", "K", 2, 2, "study"], ["lectern", "T", 1, 1, "study"], ["study_desk", "T", 1, 1, "study home"], ["armillary", "C", 1, 1, "study"],
        ["telescope", "C", 1, 1, "study home"], ["book_cart", "K", 1, 1, "study shop"], ["quill_lamp", "C", 1, 1, "study"], ["glass_case", "T", 1, 1, "shop study"]]),
      P("TILE-PRO-A03", [["binding_press", "K", 2, 2, "craft"], ["sewing_frame", "T", 1, 1, "craft"], ["leather_rolls", "T", 1, 1, "craft shop"], ["paper_stack", "T", 1, 1, "craft study shop"],
        ["glue_pot", "T", 1, 1, "craft"], ["thread_spools", "T", 1, 1, "craft shop"], ["book_row", "K", 1, 1, "study shop home"], ["book_stand", "T", 1, 1, "study"],
        ["hydrangea_pot", "C", 1, 1, "any"]])),
    SAK: [].concat(
      P("TILE-SAK-INT-02", [["low_table", "T", 3, 1, "home food inn study"], ["tansu_counter", "T", 3, 1, "shop food inn"], ["tall_bookshelf", "K", 1, 2, "study home"],
        ["cabinet", "K", 1, 1, "any"], ["bonsai", "C", 1, 1, "any"], ["floor_lantern", "C", 1, 1, "home inn food"], ["irori_hearth", "O", 1, 1, "home food inn"],
        ["tea_table", "T", 1, 1, "food home inn"], ["training_dummy", "C", 1, 1, "play"], ["bamboo_screen", "K", 1, 1, "home inn food"]]),
      P("TILE-SAK-A18", [["espresso_bar", "K", 2, 2, "cafe"], ["round_table", "T", 1, 1, "cafe food"], ["coffee_jar", "T", 1, 1, "food shop"], ["record_player", "T", 1, 1, "home play cafe"],
        ["chalkboard", "C", 1, 1, "food shop"]]),
      P("TILE-SAK-A19", [["wash_bucket", "C", 1, 1, "inn"], ["towel_basket", "T", 1, 1, "inn"], ["bath_stool", "T", 1, 1, "inn home"]]),
      P("TILE-SAK-A07", [["mic_stand", "C", 1, 1, "play"], ["speaker", "K", 1, 1, "play"], ["notice_board", "K", 1, 1, "study"], ["school_bench", "T", 1, 1, "play study"],
        ["school_desk", "T", 1, 1, "study"], ["sakura_planter", "C", 1, 1, "any"]]),
      P("TILE-SAK-A06", [["ramen_cart", "T", 1, 1, "noodle"], ["arcade_cabinet", "K", 1, 1, "play"], ["ticket_machine", "K", 1, 1, "shop play"], ["trash_bin", "C", 1, 1, "play shop"]])),
  };
  // ChatGPT's TILE-<REALM>-PROPS-0N sheets (tools/interior_props_pack.py, game/js/art_props.js): 24 pieces each, used once cut
  for (const sh of TB.PROP_SHEETS || []) {
    const fam = sh.realm;
    DECOR[fam] = (DECOR[fam] || []).concat(sh.props.map(([n, s]) => ({ id: sh.id + "__" + n, s, w: 1, h: 1, th: sh.themes.concat(s === "C" ? ["any"] : []) })));
  }
  const THEMES = [
    ["cafe", /caf|kumo|coffee|bubble bar|video|snack/i],
    ["noodle", /noodle|ramen|tofu|mess/i],
    ["food", /bak|bread|roll|dango|mochi|mooncake|tofu|noodle|ramen|caf|kumo|tea|diner|concession|mess|kitchen|snack|bar\b|milk/i],
    ["craft", /bindery|forge|tailor|garage|workshop|foley|paint|potter|tune|pit|craft|lumber|press|hangar|repair|costume|prop/i],
    ["study", /lab|librar|school|academy|office|post|gazette|news|comic|scribe|club|bug|architect|radio|institute|observ|calligraph|archive|hall|tower|station|museum/i],
    ["inn", /inn|hostel|green room|bath/i],
    ["shop", /shop|store|market|pawn|swap|gift|prize|item|chest|counter|booth|video|stall/i],
    ["play", /dojo|gym|arcade|music|arena|stage|band/i],
  ];
  // a room can fit several themes (a café is food too); "home" when nothing else fits
  function themesOf(id, m) {
    const s = id + " " + (m.name || ""), out = THEMES.filter(([, re]) => re.test(s)).map(([t]) => t);
    if (out.includes("cafe") || out.includes("noodle")) out.push("food");
    return out.length ? out : ["home"];
  }
  const isWall = (ch) => ch === "W" || ch === "|" || ch === "x";
  function dressRoom(id, m) {
    const fm = /^TILE-([A-Z]+)(-KIT)?-INT-/.exec(m.artKit || ""), fam = fm && fm[1];
    if (!fam || !DECOR[fam] || !DECOR[fam].some((p) => PROPS[p.id])) return; // nothing drawn for this realm yet
    const themes = themesOf(id, m), fitsTheme = (p) => p.th.some((t) => t === "any" || themes.includes(t));
    let pool = DECOR[fam].filter((p) => PROPS[p.id] && fitsTheme(p));
    // a thin pool would repeat itself: lend it the home pieces too
    if (pool.filter((p) => p.s !== "C").length < 6) pool = pool.concat(DECOR[fam].filter((p) => PROPS[p.id] && !pool.includes(p) && p.th.includes("home") && p.s !== "O"));
    if (!pool.length) return;
    const t = m.tiles, H = t.length, Wd = t[0].length, at = (x, y) => (y < 0 || x < 0 || y >= H || x >= Wd ? "x" : t[y][x]);
    const taken = new Set();
    for (const o of m.objects || []) if (o.draw) taken.add(o.x + "," + o.y);
    let seed = 0; for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) / 16777216; };
    const used = {}, decor = [], cover = new Set(), above = {};
    const fits = (p, x, y, ch) => {
      for (let i = 0; i < p.w; i++) {
        if (at(x + i, y) !== ch || taken.has(x + i + "," + y) || cover.has(x + i + "," + y)) return false;
        for (let j = 1; j < p.h; j++) if (!isWall(at(x + i, y - j))) return false; // tall pieces only stand against a wall
      }
      return true;
    };
    const pick = (cands, avoid) => {
      // big pieces (an oven, a grand bookcase) stand once per room
      cands = cands.filter((p) => !avoid.has(p.id) && !(p.w * p.h >= 3 && used[p.id]));
      if (!cands.length) return null;
      const least = Math.min(...cands.map((p) => used[p.id] || 0));
      const best = cands.filter((p) => (used[p.id] || 0) === least);
      // wide pieces first when they fit, so long rows read as one long desk or counter
      const wide = best.filter((p) => p.w > 1);
      const from = wide.length && rnd() < 0.7 ? wide : best;
      return from[Math.floor(rnd() * from.length)];
    };
    for (let y = 0; y < H; y++) {
      let prev = null;
      for (let x = 0; x < Wd; x++) {
        const ch = at(x, y);
        if (!"KTO".includes(ch) || taken.has(x + "," + y) || cover.has(x + "," + y)) { prev = null; continue; }
        const slots = ch === "O" ? ["O", "K"] : [ch];
        const kit = { id: "kit", w: 1, h: 1 };
        const cands = pool.filter((p) => slots.includes(p.s) && (ch !== "O" || p.s === "O" || fitsTheme(p)) && fits(p, x, y, ch));
        const avoid = new Set([prev, above[x]].filter(Boolean));
        // the kit's own shelf/table/oven stays in the mix, but only once in a while
        const all = cands.concat((used.kit || 0) <= decor.length / 4 ? [kit] : []);
        const p = pick(all, avoid) || kit;
        used[p.id] = (used[p.id] || 0) + 1;
        if (p.id !== "kit") {
          decor.push({ id: p.id, x, y, w: p.w, h: p.h });
          for (let i = 0; i < p.w; i++) cover.add(x + i + "," + y);
        }
        for (let i = 0; i < p.w; i++) above[x + i] = p.id;
        prev = p.id;
        x += p.w - 1;
      }
      for (let x = 0; x < Wd; x++) if (!"KTO".includes(at(x, y))) delete above[x];
    }
    // the top corners of the room: a plant, a lamp, a globe (only where nothing else stands or walks)
    const corners = pool.filter((p) => p.s === "C");
    const free = (x, y) => at(x, y) === "F" && !(m.objects || []).some((o) => o.x === x && o.y === y) && !(m.warps || []).some((w) => w.x === x && w.y === y) &&
      !(m.npcs || []).some((n) => n.x === x && n.y === y) && !(m.triggers || []).some((g) => x >= g.x && x < g.x + (g.w || 1) && y >= g.y && y < g.y + (g.h || 1)) &&
      !(m.spawn && m.spawn.x === x && m.spawn.y === y);
    // a corner piece stands in a top corner of the room, with open floor in front of it
    const spots = [];
    for (const [x, side] of [[1, 0], [Wd - 2, Wd - 1]]) {
      if (isWall(at(x, 0)) && isWall(at(side, 1)) && at(x, 1) === "F" && at(x, 2) === "F" && free(x, 1) && free(x, 2)) spots.push([x, 1]);
    }
    if (corners.length && Wd >= 9 && H >= 7) {
      const rows = t.map((r) => r.split(""));
      // never cut the room in two: the open tiles around the corner must still reach each other without it
      const open = (x, y) => y >= 0 && x >= 0 && y < H && x < Wd && !(TB.isSolidTile ? TB.isSolidTile(rows[y][x]) : "KTOBWx|".includes(rows[y][x]));
      const staysJoined = (x, y) => {
        const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => open(a, b));
        if (nb.length < 2) return true;
        const seen = new Set([x + "," + y, nb[0].join()]), q = [nb[0]];
        while (q.length) {
          const [a, b] = q.shift();
          for (const [c, e] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (open(c, e) && !seen.has(c + "," + e)) { seen.add(c + "," + e); q.push([c, e]); }
        }
        return nb.every(([a, b]) => seen.has(a + "," + b));
      };
      for (const [x, y] of spots) {
        if (!staysJoined(x, y)) continue;
        const p = pick(corners, new Set()); used[p.id] = (used[p.id] || 0) + 1;
        rows[y][x] = "d"; decor.push({ id: p.id, x, y, w: 1, h: 1 });
      }
      m.tiles = rows.map((r) => r.join(""));
    }
    m.decor = decor; m.decorCover = cover;
  }
  TB.artDecor = function (m, cx, cy) {
    for (const d of m.decor || []) TB.artProp(d.id, d.x * T - cx, d.y * T - cy, d.w, d.h);
  };

  // ---------- the Depths and the Myths ----------
  // OBJ-DEEP-01 (4x4, shared by every Depths place): 0 open chest, 1 heal stone, 2 key, 3 cave mouth, 4 stairs down, 5 door (3..5 are 1x2 tall)
  const DEEP_SHARED = { chest_open: 0, heal: 1, key: 2, entrance_cave: 3, entrance_stairs: 4, entrance_door: 5 };
  // OBJ-MYTH-01 (4x4): 0..7 a story-stone for each Realm (SAK CAP TOO PAN RES HOL MAR, then Quillion), 8 the glow when a chapter is ready, 9 the rune of a told chapter
  const MYTH_STONE = { SAK: 0, CAP: 1, TOO: 2, PAN: 3, RES: 4, HOL: 5, MAR: 6, ALL: 7 };
  function sheetCell(file, i, px, py, w, h) {
    const im = img(file); if (!im) return false;
    const cs = im.naturalWidth / 4;
    ctx.drawImage(im, (i % 4) * cs, Math.floor(i / 4) * cs, cs, cs, px, py, (w || 1) * T, (h || 1) * T);
    return true;
  }
  TB.artDeep = function (m, cell, px, py, w, h, extra) {
    const kit = m && m.deepKit; if (!kit) return false;
    if (kit === "OBJ-MYTH-01") {
      const i = MYTH_STONE[cell]; if (i === undefined) return false;
      if (!sheetCell("objects/OBJ-MYTH-01.png", i, px, py, w, h)) return false;
      if (extra && extra.open) { ctx.globalAlpha = 0.6 + Math.sin(performance.now() / 300) * 0.3; sheetCell("objects/OBJ-MYTH-01.png", 8, px, py, w, h); ctx.globalAlpha = 1; }
      if (extra && extra.done) sheetCell("objects/OBJ-MYTH-01.png", 9, px, py, w, h);
      return true;
    }
    if (CELL[kit] && CELL[kit][cell] !== undefined && sheetCell("tiles/" + kit + ".png", CELL[kit][cell], px, py, w, h)) return true;
    if (DEEP_SHARED[cell] !== undefined) return sheetCell("objects/OBJ-DEEP-01.png", DEEP_SHARED[cell], px, py, w, h);
    return false;
  };

  // ---------- people ----------
  const NPC = {
    sage_square: "PRO/NPC-PRO-001", sage_gate: "PRO/NPC-PRO-001", grandpa: "PRO/NPC-PRO-002", grandpa_gate: "PRO/NPC-PRO-002",
    prof: "PRO/NPC-PRO-003", prof_gate: "PRO/NPC-PRO-003", elder: "PRO/NPC-PRO-012", kid1: "PRO/NPC-PRO-021",
    pv_inn_k: "PRO/NPC-PRO-016", pv_shop_k: "PRO/NPC-PRO-015",
    hayate: "SAK/NPC-SAK-002", taro: "SAK/NPC-SAK-007", taro_road: "SAK/NPC-SAK-007", taro_g: "SAK/NPC-SAK-007",
    fumiko_out: "SAK/NPC-SAK-009", fumiko_in: "SAK/NPC-SAK-009", kotone: "SAK/NPC-SAK-011", daisuke: "SAK/NPC-SAK-023",
    ine: "SAK/NPC-SAK-031", nuiko: "SAK/NPC-SAK-056", ryo: "SAK/NPC-SAK-057", mochizuki: "SAK/NPC-SAK-060", sak_inn_k: "SAK/NPC-SAK-066",
    sak_shop_k: "SAK/NPC-SAK-101", mio: "SAK/NPC-SAK-102", emi: "SAK/NPC-SAK-103", genji: "SAK/NPC-SAK-104", genji_out: "SAK/NPC-SAK-104",
    isamu: "SAK/NPC-SAK-105", isamu_out: "SAK/NPC-SAK-105", isamu_wife: "SAK/NPC-SAK-106", haru: "SAK/NPC-SAK-107", natsu: "SAK/NPC-SAK-108",
    br_ken: "SAK/NPC-SAK-109", br_aoi: "SAK/NPC-SAK-110", br_jiro: "SAK/NPC-SAK-111", br_momo: "SAK/NPC-SAK-112", br_sho: "SAK/NPC-SAK-113",
    br_ayame: "SAK/NPC-SAK-114", tp_yuna: "SAK/NPC-SAK-115", tp_kota: "SAK/NPC-SAK-116", tp_hina: "SAK/NPC-SAK-117", tp_renji: "SAK/NPC-SAK-118",
    keiko: "SAK/NPC-SAK-119", daigo: "SAK/NPC-SAK-120", yumi: "SAK/NPC-SAK-121", villager1: "SAK/NPC-SAK-122", villager2: "SAK/NPC-SAK-123",
    ramen_kid: "SAK/NPC-SAK-124",
    rin: "SAK/NPC-SAK-003", rin_reactor: "SAK/NPC-SAK-003", oboro: "SAK/NPC-SAK-010", gantetsu: "SAK/NPC-SAK-015", pipi: "SAK/NPC-SAK-016", kumo_owner: "SAK/NPC-SAK-020", shiden: "SAK/NPC-SAK-035", suzu: "SAK/NPC-SAK-040", suzu_c: "SAK/NPC-SAK-040", dull: "SAK/NPC-SAK-041", apt_grandpa: "SAK/NPC-SAK-050", kenta: "SAK/NPC-SAK-064", kenta_c: "SAK/NPC-SAK-064", principal: "SAK/NPC-SAK-065", mika: "SAK/NPC-SAK-067", hiroshi: "SAK/NPC-SAK-069", rie: "SAK/NPC-SAK-073", kz_yuto: "SAK/NPC-SAK-082", takashi: "SAK/NPC-SAK-084", ayako: "SAK/NPC-SAK-086", kz_inn_k: "SAK/NPC-SAK-087", momo_n: "SAK/NPC-SAK-125", momo_c: "SAK/NPC-SAK-125", kf_hayato: "SAK/NPC-SAK-126", hiker: "SAK/NPC-SAK-127", tobi: "SAK/NPC-SAK-128", riko: "SAK/NPC-SAK-129", daiki: "SAK/NPC-SAK-130", nori: "SAK/NPC-SAK-131", kz_noriko: "SAK/NPC-SAK-132", kz_shop_k: "SAK/NPC-SAK-133", kz_noodle_cook: "SAK/NPC-SAK-134", kumo_poet: "SAK/NPC-SAK-135", kz_announcer: "SAK/NPC-SAK-136", kz_tower_cam: "SAK/NPC-SAK-137", apt_mom: "SAK/NPC-SAK-138", kz_apt_kid: "SAK/NPC-SAK-139", kz_shiro: "SAK/NPC-SAK-140", kz_prize: "SAK/NPC-SAK-141", kz_junpei: "SAK/NPC-SAK-142", kz_gym_kid: "SAK/NPC-SAK-143", kz_plat1: "SAK/NPC-SAK-144", kz_plat2: "SAK/NPC-SAK-145", kz_plat3: "SAK/NPC-SAK-146", gonta: "SAK/NPC-SAK-147", saya: "SAK/NPC-SAK-148", mira: "SAK/NPC-SAK-005", kirin: "SAK/NPC-SAK-022", hibiki: "SAK/NPC-SAK-032", sf_takane: "SAK/NPC-SAK-037", utako: "SAK/NPC-SAK-038", kazuha: "SAK/NPC-SAK-047", sf_yuki: "SAK/NPC-SAK-070", sf_sato: "SAK/NPC-SAK-074", sf_ai: "SAK/NPC-SAK-149", sf_goro: "SAK/NPC-SAK-150", sf_rui: "SAK/NPC-SAK-151", sf_tomo: "SAK/NPC-SAK-152", sf_nao: "SAK/NPC-SAK-153", kanoko: "SAK/NPC-SAK-154", riko_d: "SAK/NPC-SAK-155", suzune: "SAK/NPC-SAK-156", taku: "SAK/NPC-SAK-157", sf_lib_kid: "SAK/NPC-SAK-158", sf_gym_kid: "SAK/NPC-SAK-159", sf_roof_fan: "SAK/NPC-SAK-160", kuro: "SAK/NPC-SAK-004", sora: "SAK/NPC-SAK-042", sora_gate: "SAK/NPC-SAK-042", nanami: "SAK/NPC-SAK-043", ginko: "SAK/NPC-SAK-021", kaede: "SAK/NPC-SAK-036", oyu: "SAK/NPC-SAK-034", kiku: "SAK/NPC-SAK-029", kanetsugu: "SAK/NPC-SAK-030", sakon: "SAK/NPC-SAK-019", himari: "SAK/NPC-SAK-017", itto: "SAK/NPC-SAK-028", tsuki: "SAK/NPC-SAK-051", mogu: "SAK/NPC-SAK-061", nanashi: "SAK/NPC-SAK-048", yuko: "SAK/NPC-SAK-063", hide: "SAK/NPC-SAK-083", kimi: "SAK/NPC-SAK-161", shiro_old: "SAK/NPC-SAK-162", ben: "SAK/NPC-SAK-163", sh_mina: "SAK/NPC-SAK-164", sh_hajime: "SAK/NPC-SAK-165", sh_meg: "SAK/NPC-SAK-166", sh_inn_k: "SAK/NPC-SAK-167", sh_shop_k: "SAK/NPC-SAK-168", jo: "SAK/NPC-SAK-169", sh_deckhand: "SAK/NPC-SAK-170", oki: "SAK/NPC-SAK-171", mt_riku: "SAK/NPC-SAK-172", mt_kaito: "SAK/NPC-SAK-173", mt_shizuka: "SAK/NPC-SAK-174", yu_inn_k: "SAK/NPC-SAK-175", yu_shop_k: "SAK/NPC-SAK-176", chiyo: "SAK/NPC-SAK-177", jun_story: "SAK/NPC-SAK-178", yu_daigo: "SAK/NPC-SAK-179", yu_lantern_kid: "SAK/NPC-SAK-180", hotaru: "SAK/NPC-SAK-181", jubei: "SAK/NPC-SAK-182", yu_spirit: "SAK/NPC-SAK-183", boku: "SAK/NPC-SAK-075", pochi: "SAK/NPC-SAK-049", hn_walker: "SAK/NPC-SAK-184", hn_fisher: "SAK/NPC-SAK-185", hn_inn_k: "SAK/NPC-SAK-186", hn_shop_k: "SAK/NPC-SAK-187", hn_mochik: "SAK/NPC-SAK-188", akari: "SAK/NPC-SAK-006", haruki: "SAK/NPC-SAK-089", nobu: "SAK/NPC-SAK-071", kenzo: "SAK/NPC-SAK-189", hn_guard2: "SAK/NPC-SAK-190", ic_ken: "SAK/NPC-SAK-191", ic_aya: "SAK/NPC-SAK-192", ic_goro: "SAK/NPC-SAK-193", ic_riko: "SAK/NPC-SAK-194", ic_taro: "SAK/NPC-SAK-007", ic_kaze: "SAK/NPC-SAK-195", ic_climber: "SAK/NPC-SAK-196", bunji: "SAK/NPC-SAK-058", maru: "SAK/NPC-SAK-197", fa_seiji: "SAK/NPC-SAK-198", fa_nao: "SAK/NPC-SAK-199", pg_pip: "SAK/NPC-SAK-078", pg_mott: "SAK/NPC-SAK-079", pg_twins: "SAK/NPC-SAK-080", pg_dull: "SAK/NPC-SAK-041", sp_kage: "SAK/NPC-SAK-001", kage_post: "SAK/NPC-SAK-001", fa_sage: "PRO/NPC-PRO-001", fa_sage2: "PRO/NPC-PRO-001",
    ci_null: "CAP/NPC-CAP-001", sn_null: "CAP/NPC-CAP-001", mayhem: "CAP/NPC-CAP-002", mi_mayhem1: "CAP/NPC-CAP-002", valor: "CAP/NPC-CAP-003", nightjar: "CAP/NPC-CAP-004", volta: "CAP/NPC-CAP-005", steele: "CAP/NPC-CAP-006", ga_dash: "CAP/NPC-CAP-008", cp_dash: "CAP/NPC-CAP-008", cp_gus: "CAP/NPC-CAP-009", cp_bree: "CAP/NPC-CAP-010", cd_bree: "CAP/NPC-CAP-010", ga_robbie: "CAP/NPC-CAP-011", gr_robbie: "CAP/NPC-CAP-011", hb_opal: "CAP/NPC-CAP-012", ci_gary: "CAP/NPC-CAP-016", mi_fanfare: "CAP/NPC-CAP-018", benedetta: "CAP/NPC-CAP-021", sp_ohmar: "CAP/NPC-CAP-047", sp_sally: "CAP/NPC-CAP-048", ga_grey: "CAP/NPC-CAP-052", cp_money: "CAP/NPC-CAP-054", mi_ponder: "CAP/NPC-CAP-055", cap_dot: "CAP/NPC-CAP-100", co_max: "CAP/NPC-CAP-101", co_sue: "CAP/NPC-CAP-102", co_lou: "CAP/NPC-CAP-103", co_rita: "CAP/NPC-CAP-104", cp_tommy: "CAP/NPC-CAP-105", cp_jo: "CAP/NPC-CAP-106", cp_inn_k: "CAP/NPC-CAP-107", cp_shop_k: "CAP/NPC-CAP-108", chatterly: "CAP/NPC-CAP-109", fitzgerald: "CAP/NPC-CAP-110", cp_editor: "CAP/NPC-CAP-111", cp_reception: "CAP/NPC-CAP-112", cd_june: "CAP/NPC-CAP-113", cd_marcus: "CAP/NPC-CAP-114", cp_domeguard: "CAP/NPC-CAP-115", cp_fan: "CAP/NPC-CAP-116", cb_kevin: "CAP/NPC-CAP-117", cb_june: "CAP/NPC-CAP-118", cb_ty: "CAP/NPC-CAP-119", cb_mo: "CAP/NPC-CAP-120", ga_kwan: "CAP/NPC-CAP-121", ga_sax: "CAP/NPC-CAP-122", gr_sax: "CAP/NPC-CAP-122", ga_pete: "CAP/NPC-CAP-123", gr_pete: "CAP/NPC-CAP-123", ga_rosa: "CAP/NPC-CAP-124", ga_gubbins: "CAP/NPC-CAP-125", ga_kat: "CAP/NPC-CAP-126", ga_bruno: "CAP/NPC-CAP-127", ga_inn_k: "CAP/NPC-CAP-128", ga_shop_k: "CAP/NPC-CAP-129", ga_fumbler: "CAP/NPC-CAP-130", ga_pruitt: "CAP/NPC-CAP-131", rr_dex: "CAP/NPC-CAP-132", rr_mort: "CAP/NPC-CAP-133", rr_paige: "CAP/NPC-CAP-134", rr_walt: "CAP/NPC-CAP-135", sp_gen1: "CAP/NPC-CAP-136", sp_gen2: "CAP/NPC-CAP-137", sp_gen3: "CAP/NPC-CAP-138", sp_quark: "CAP/NPC-CAP-139", sp_bolte: "CAP/NPC-CAP-140", sp_ada: "CAP/NPC-CAP-141", sp_fizz: "CAP/NPC-CAP-142", sp_inn_k: "CAP/NPC-CAP-143", sp_shop_k: "CAP/NPC-CAP-144", sp_thrust: "CAP/NPC-CAP-145", sl_max: "CAP/NPC-CAP-145", sl_igor: "CAP/NPC-CAP-146", sl_priya: "CAP/NPC-CAP-147", hb_lou: "CAP/NPC-CAP-148", hb_benny: "CAP/NPC-CAP-149", hb_sal: "CAP/NPC-CAP-150", hb_ruth: "CAP/NPC-CAP-151", hb_milo: "CAP/NPC-CAP-152", hb_greta: "CAP/NPC-CAP-153", hb_hank: "CAP/NPC-CAP-154", hb_inn_k: "CAP/NPC-CAP-155", hb_ines: "CAP/NPC-CAP-156", mi_whisper: "CAP/NPC-CAP-157", mi_lulu: "CAP/NPC-CAP-158", mi_vex: "CAP/NPC-CAP-159", mi_pemberton: "CAP/NPC-CAP-160", mi_brick: "CAP/NPC-CAP-161", mi_brick2: "CAP/NPC-CAP-161", mi_clarice: "CAP/NPC-CAP-162", mm_jax: "CAP/NPC-CAP-163", mm_lola: "CAP/NPC-CAP-164", mm_gemma: "CAP/NPC-CAP-165", mi_inn_k: "CAP/NPC-CAP-166", mi_shop_k: "CAP/NPC-CAP-167", sn_mop: "CAP/NPC-CAP-168",
    sp_smudge: "TOO/NPC-TOO-001", ls_smudge: "TOO/NPC-TOO-001", gr_smudge: "TOO/NPC-TOO-001", gr_smudge2: "TOO/NPC-TOO-001", wackoff: "TOO/NPC-TOO-002", wf_wackoff_tied: "TOO/NPC-TOO-002", tg_mayor_out: "TOO/NPC-TOO-003", mayor: "TOO/NPC-TOO-003", sm_mystery: "TOO/NPC-TOO-004", mystery: "TOO/NPC-TOO-004", bb_barnacle: "TOO/NPC-TOO-005", barnacle: "TOO/NPC-TOO-005", reel: "TOO/NPC-TOO-006", gertie: "TOO/NPC-TOO-007", nana: "TOO/NPC-TOO-009", tg_pip: "TOO/NPC-TOO-010", bb_pip: "TOO/NPC-TOO-010", shelby: "TOO/NPC-TOO-016", flicker: "TOO/NPC-TOO-017", parcelpete: "TOO/NPC-TOO-028", cg_pete_out: "TOO/NPC-TOO-028", marla: "TOO/NPC-TOO-034", coinsworth: "TOO/NPC-TOO-040", too_pete: "TOO/NPC-TOO-100", id_vera: "TOO/NPC-TOO-101", id_hops: "TOO/NPC-TOO-102", id_percy: "TOO/NPC-TOO-103", id_sam: "TOO/NPC-TOO-104", tg_timmy: "TOO/NPC-TOO-105", tg_greta: "TOO/NPC-TOO-106", tg_tess: "TOO/NPC-TOO-107", tg_folk1: "TOO/NPC-TOO-108", tg_folk2: "TOO/NPC-TOO-108", tg_inn_k: "TOO/NPC-TOO-109", tg_shop_k: "TOO/NPC-TOO-110", tg_spindle: "TOO/NPC-TOO-111", milkman: "TOO/NPC-TOO-112", tg_editor: "TOO/NPC-TOO-113", tg_crank: "TOO/NPC-TOO-114", tg_smokey: "TOO/NPC-TOO-115", bs_usher: "TOO/NPC-TOO-116", bs_toots: "TOO/NPC-TOO-117", bs_bellows: "TOO/NPC-TOO-118", bs_bob: "TOO/NPC-TOO-119", wl_trudy: "TOO/NPC-TOO-120", wl_benny: "TOO/NPC-TOO-121", wl_uma: "TOO/NPC-TOO-122", wl_lefty: "TOO/NPC-TOO-123", tc_felix: "TOO/NPC-TOO-124", tc_pia: "TOO/NPC-TOO-125", tc_kid: "TOO/NPC-TOO-126", tc_inn_k: "TOO/NPC-TOO-127", tc_shop_k: "TOO/NPC-TOO-128", tc_moviegoer: "TOO/NPC-TOO-129", fran: "TOO/NPC-TOO-130", tc_hue: "TOO/NPC-TOO-131", tc_tenant: "TOO/NPC-TOO-132", grit: "TOO/NPC-TOO-133", dc_cody: "TOO/NPC-TOO-134", dc_rosa: "TOO/NPC-TOO-135", dc_hattie: "TOO/NPC-TOO-136", dc_pam: "TOO/NPC-TOO-137", cg_miner: "TOO/NPC-TOO-138", cg_dot: "TOO/NPC-TOO-139", cg_inn_k: "TOO/NPC-TOO-140", cg_shop_k: "TOO/NPC-TOO-141", gale: "TOO/NPC-TOO-142", cg_nailman: "TOO/NPC-TOO-143", wf_springman: "TOO/NPC-TOO-144", wf_tester2: "TOO/NPC-TOO-144", wf_tester3: "TOO/NPC-TOO-144", tr_usher: "TOO/NPC-TOO-144", tr_springs: "TOO/NPC-TOO-145", tr_rita: "TOO/NPC-TOO-146", tr_dud: "TOO/NPC-TOO-147", wf_brenda: "TOO/NPC-TOO-148", gr_brenda: "TOO/NPC-TOO-148", wf_chuck: "TOO/NPC-TOO-149", kh_sid: "TOO/NPC-TOO-150", kh_pearl: "TOO/NPC-TOO-151", kh_jo: "TOO/NPC-TOO-152", kh_kip: "TOO/NPC-TOO-153", bb_coralkid: "TOO/NPC-TOO-154", bb_mabel: "TOO/NPC-TOO-155", bb_inn_k: "TOO/NPC-TOO-156", bb_shop_k: "TOO/NPC-TOO-157", suds: "TOO/NPC-TOO-158", conch: "TOO/NPC-TOO-159", sa_usher: "TOO/NPC-TOO-160", sa_dory: "TOO/NPC-TOO-161", sa_lulu: "TOO/NPC-TOO-162", sa_finn: "TOO/NPC-TOO-163", pr_percy: "TOO/NPC-TOO-164", mw_olive: "TOO/NPC-TOO-165", mw_gwen: "TOO/NPC-TOO-166", mw_fred: "TOO/NPC-TOO-167", mw_lanky: "TOO/NPC-TOO-168", mv_kid: "TOO/NPC-TOO-169", mv_inn_k: "TOO/NPC-TOO-170", moss: "TOO/NPC-TOO-171", mv_giftk: "TOO/NPC-TOO-172", mv_agent: "TOO/NPC-TOO-173", sm_cook: "TOO/NPC-TOO-174", sp_butler: "TOO/NPC-TOO-174", sp_usher: "TOO/NPC-TOO-174", sp_grumble: "TOO/NPC-TOO-175", sp_gigi: "TOO/NPC-TOO-176", ls_pencil: "TOO/NPC-TOO-177", ls_stunt: "TOO/NPC-TOO-178", ls_voice: "TOO/NPC-TOO-179", ls_paulie: "TOO/NPC-TOO-180", ls_inn_k: "TOO/NPC-TOO-181", ls_editor: "TOO/NPC-TOO-182", pr_gary: "CAP/NPC-CAP-016",
    pc_selene: "PAN/NPC-PAN-001", pc_oblivia: "PAN/NPC-PAN-002", ks_oblivia: "PAN/NPC-PAN-002", lr_oblivia: "PAN/NPC-PAN-002", lh_bjorn: "PAN/NPC-PAN-003", os_delphine: "PAN/NPC-PAN-004", hs_sefu: "PAN/NPC-PAN-005", pp_sefu: "PAN/NPC-PAN-005", wt_itzel: "PAN/NPC-PAN-006", pc_thea: "PAN/NPC-PAN-007", su_meri: "PAN/NPC-PAN-011", gl_aoife: "PAN/NPC-PAN-014", fs_xochitl: "PAN/NPC-PAN-015", sl_warden: "PAN/NPC-PAN-016", sk_ingrid: "PAN/NPC-PAN-017", fs_yaretzi: "PAN/NPC-PAN-018", pc_kallias: "PAN/NPC-PAN-020", jm_chen: "PAN/NPC-PAN-027", jm_meilin: "PAN/NPC-PAN-034", pd_kostas: "PAN/NPC-PAN-035", sn_wei: "PAN/NPC-PAN-040", pd_ione: "PAN/NPC-PAN-042", gl_rowan: "PAN/NPC-PAN-047", sk_ulf: "PAN/NPC-PAN-048", sk_sigrun_w: "PAN/NPC-PAN-051", su_amun: "PAN/NPC-PAN-058", su_tiye: "PAN/NPC-PAN-059", su_henu: "PAN/NPC-PAN-060", su_tawy: "PAN/NPC-PAN-061", su_paneb: "PAN/NPC-PAN-062", pc_citlali: "PAN/NPC-PAN-066", pc_kleon: "PAN/NPC-PAN-068", sk_torvald: "PAN/NPC-PAN-069", pc_toon: "PAN/NPC-PAN-070", pc_kidtheo: "PAN/NPC-PAN-071", pc_lysander: "PAN/NPC-PAN-072", pc_ptolemy: "PAN/NPC-PAN-073", pt_ianus: "PAN/NPC-PAN-100", ps_theo: "PAN/NPC-PAN-101", ps_daphne: "PAN/NPC-PAN-102", ps_arne: "PAN/NPC-PAN-103", ps_wen: "PAN/NPC-PAN-104", pc_phoebe: "PAN/NPC-PAN-105", pc_ama: "PAN/NPC-PAN-106", pc_hermia: "PAN/NPC-PAN-107", pc_selim: "PAN/NPC-PAN-108", pc_meret: "PAN/NPC-PAN-109", pc_ulf: "PAN/NPC-PAN-110", pc_mei: "PAN/NPC-PAN-111", pc_aoife: "PAN/NPC-PAN-112", pc_inn_k: "PAN/NPC-PAN-113", pd_inn_k: "PAN/NPC-PAN-113", su_inn_k: "PAN/NPC-PAN-113", jm_inn_k: "PAN/NPC-PAN-113", sk_inn_k: "PAN/NPC-PAN-113", gl_inn_k: "PAN/NPC-PAN-113", fs_inn_k: "PAN/NPC-PAN-113", pc_shop_k: "PAN/NPC-PAN-114", pd_shop_k: "PAN/NPC-PAN-114", su_shop_k: "PAN/NPC-PAN-114", jm_shop_k: "PAN/NPC-PAN-114", sk_shop_k: "PAN/NPC-PAN-114", gl_shop_k: "PAN/NPC-PAN-114", fs_shop_k: "PAN/NPC-PAN-114", pc_hostkeep: "PAN/NPC-PAN-115", pc_pilgrim: "PAN/NPC-PAN-116", pc_baker: "PAN/NPC-PAN-117", pc_menna: "PAN/NPC-PAN-118", pc_lamplighter: "PAN/NPC-PAN-119", sl_petra: "PAN/NPC-PAN-120", sl_nikos: "PAN/NPC-PAN-121", pd_damon: "PAN/NPC-PAN-122", pd_chloe: "PAN/NPC-PAN-123", pd_zeno: "PAN/NPC-PAN-124", pd_iris: "PAN/NPC-PAN-125", pd_thalia: "PAN/NPC-PAN-126", pd_kyros: "PAN/NPC-PAN-127", pd_xanthe: "PAN/NPC-PAN-128", pd_chorus: "PAN/NPC-PAN-129", os_usher: "PAN/NPC-PAN-130", hs_herald: "PAN/NPC-PAN-130", lh_herald: "PAN/NPC-PAN-130", wt_herald: "PAN/NPC-PAN-130", os_irene: "PAN/NPC-PAN-131", os_niko: "PAN/NPC-PAN-131", os_aphra: "PAN/NPC-PAN-132", sr_khafre: "PAN/NPC-PAN-133", sr_nebet: "PAN/NPC-PAN-134", su_djedi: "PAN/NPC-PAN-135", su_djedi2: "PAN/NPC-PAN-135", su_wab: "PAN/NPC-PAN-136", su_ahmose: "PAN/NPC-PAN-137", su_hapi: "PAN/NPC-PAN-138", hs_khay: "PAN/NPC-PAN-139", hs_neb: "PAN/NPC-PAN-140", hs_tiye: "PAN/NPC-PAN-141", os_grunt: "PAN/NPC-PAN-142", pp_grunt: "PAN/NPC-PAN-142", lc_dave: "PAN/NPC-PAN-142", lc_relax: "PAN/NPC-PAN-142", lc_door: "PAN/NPC-PAN-142", sn_lan: "PAN/NPC-PAN-143", jm_xiu: "PAN/NPC-PAN-144", jm_meimei: "PAN/NPC-PAN-145", jm_jun: "PAN/NPC-PAN-146", jm_ying: "PAN/NPC-PAN-147", jm_liang: "PAN/NPC-PAN-148", jm_fang: "PAN/NPC-PAN-149", jm_bo: "PAN/NPC-PAN-150", jm_inkstone: "PAN/NPC-PAN-151", ks_calla: "PAN/NPC-PAN-152", su_leif: "PAN/NPC-PAN-153", su_halvard: "PAN/NPC-PAN-154", sk_freya: "PAN/NPC-PAN-155", sk_erik: "PAN/NPC-PAN-155", sk_halla: "PAN/NPC-PAN-156", sk_gudrun: "PAN/NPC-PAN-157", sk_bragi: "PAN/NPC-PAN-158", lh_astrid: "PAN/NPC-PAN-159", lh_olaf: "PAN/NPC-PAN-160", lh_sigrun: "PAN/NPC-PAN-161", so_fergus: "PAN/NPC-PAN-162", so_niamh: "PAN/NPC-PAN-163", gl_dougal: "PAN/NPC-PAN-164", gl_ciara: "PAN/NPC-PAN-165", gl_rory: "PAN/NPC-PAN-165", gl_maeve: "PAN/NPC-PAN-166", gl_cormac: "PAN/NPC-PAN-167", sp_tlaloc: "PAN/NPC-PAN-168", sp_yaotl: "PAN/NPC-PAN-169", fs_mateo: "PAN/NPC-PAN-170", fs_tonatiuh: "PAN/NPC-PAN-171", fs_nayeli: "PAN/NPC-PAN-171", fs_paloma: "PAN/NPC-PAN-172", fs_cuauh: "PAN/NPC-PAN-173", fs_itza: "PAN/NPC-PAN-174", fs_tecuani: "PAN/NPC-PAN-175", wt_tochtli: "PAN/NPC-PAN-176", wt_xochi: "PAN/NPC-PAN-177", wt_ehecatl: "PAN/NPC-PAN-178", ks_sage: "PRO/NPC-PRO-001", db_undo: "RES/NPC-RES-001", tp_zip: "RES/NPC-RES-002", bt_bex: "RES/NPC-RES-003", pa_pix: "RES/NPC-RES-004", dn_lyle: "RES/NPC-RES-005", rh_rhoda: "RES/NPC-RES-008", co_joy_o: "RES/NPC-RES-009", pa_joy: "RES/NPC-RES-009", pl_hana: "RES/NPC-RES-011", tl_vox: "RES/NPC-RES-030", tg_vox: "RES/NPC-RES-030", mn_moxie: "RES/NPC-RES-031", sb_truffle: "RES/NPC-RES-043", sp_bales: "RES/NPC-RES-052", res_inn_k: "RES/NPC-RES-057", bh_dawdle: "RES/NPC-RES-058", res_sb_inn_k: "RES/NPC-RES-140", res_tl_inn_k: "RES/NPC-RES-140", res_bt_inn_k: "RES/NPC-RES-140", res_co_inn_k: "RES/NPC-RES-140", res_ck_inn_k: "RES/NPC-RES-140", res_shop_k: "RES/NPC-RES-141", res_sb_shop_k: "RES/NPC-RES-141", res_tl_shop_k: "RES/NPC-RES-141", res_bt_shop_k: "RES/NPC-RES-141", res_ck_shop_k: "RES/NPC-RES-141", rs_frames: "RES/NPC-RES-142", rs_bea: "RES/NPC-RES-143", rs_carl: "RES/NPC-RES-144", rs_npc: "RES/NPC-RES-145", sp_dev: "RES/NPC-RES-146", sp_ringman: "RES/NPC-RES-147", sp_grandson: "RES/NPC-RES-148", sp_itemk: "RES/NPC-RES-149", sp_mayor: "RES/NPC-RES-150", sp_mom: "RES/NPC-RES-151", sp_gamerdad: "RES/NPC-RES-152", sp_pat: "RES/NPC-RES-153", sp_bugsby: "RES/NPC-RES-154", sp_opt1: "RES/NPC-RES-155", sp_opt2: "RES/NPC-RES-156", sp_teacher: "RES/NPC-RES-157", sp_pupil: "RES/NPC-RES-158", pl_cora: "RES/NPC-RES-159", pl_brandt: "RES/NPC-RES-160", pl_skip: "RES/NPC-RES-161", sw_morella: "RES/NPC-RES-162", sb_moss: "RES/NPC-RES-162", sb_chanty: "RES/NPC-RES-162", sb_sleepy: "RES/NPC-RES-162", sw_vern: "RES/NPC-RES-163", sw_spencer: "RES/NPC-RES-164", sb_kid: "RES/NPC-RES-165", sb_porcini: "RES/NPC-RES-166", sb_granny: "RES/NPC-RES-167", tl_tick: "RES/NPC-RES-168", tl_gus: "RES/NPC-RES-169", tl_rhea: "RES/NPC-RES-170", tl_drift: "RES/NPC-RES-170", tl_loopy: "RES/NPC-RES-171", tl_fan: "RES/NPC-RES-172", tg_teddy: "RES/NPC-RES-173", tp_teddy: "RES/NPC-RES-173", tl_piston: "RES/NPC-RES-174", tt_gears: "RES/NPC-RES-174", tl_laps: "RES/NPC-RES-175", tf_nan: "RES/NPC-RES-176", bt_morta: "RES/NPC-RES-177", bt_plank: "RES/NPC-RES-177", bt_slate: "RES/NPC-RES-177", bt_bricks: "RES/NPC-RES-177", bt_stack: "RES/NPC-RES-177", bt_cube: "RES/NPC-RES-178", bt_stevie_o: "RES/NPC-RES-179", ba_arlo: "RES/NPC-RES-180", bs_mom: "RES/NPC-RES-181", mn_digby: "RES/NPC-RES-182", mn_clay: "RES/NPC-RES-182", mn_opal: "RES/NPC-RES-182", mn_bud: "RES/NPC-RES-182", mn_cobble: "RES/NPC-RES-183", mn_shaft: "RES/NPC-RES-183", co_glitter: "RES/NPC-RES-184", co_kai: "RES/NPC-RES-185", co_jade: "RES/NPC-RES-186", co_cole: "RES/NPC-RES-187", co_noah: "RES/NPC-RES-188", co_bit: "RES/NPC-RES-189", co_gigi: "RES/NPC-RES-189", cl_kid: "RES/NPC-RES-190", pa_fan2: "RES/NPC-RES-190", pr_trixie: "RES/NPC-RES-191", hs_board: "RES/NPC-RES-192", pa_coinslot: "RES/NPC-RES-193", pa_grabby: "RES/NPC-RES-194", pa_ace: "RES/NPC-RES-195", mz_a: "RES/NPC-RES-196", mz_b: "RES/NPC-RES-196", gf_alpha: "RES/NPC-RES-196", gf_beta: "RES/NPC-RES-196", gf_louise: "RES/NPC-RES-196", ck_fern: "RES/NPC-RES-197", ck_ned: "RES/NPC-RES-197", ck_gwen: "RES/NPC-RES-197", ck_kid1: "RES/NPC-RES-198", ck_kid2: "RES/NPC-RES-198", ck_kid3: "RES/NPC-RES-198", ck_bard: "RES/NPC-RES-199", lk_lockett: "RES/NPC-RES-200", rh_tam: "RES/NPC-RES-201", dn_stealtha: "RES/NPC-RES-202", dn_healia: "RES/NPC-RES-203", dn_checksum: "RES/NPC-RES-204", gf_glitched: "RES/NPC-RES-205", gf_glitchkid: "RES/NPC-RES-206",
    br_barrow: "HOL/NPC-HOL-001", wp_shush: "HOL/NPC-HOL-002", ws_shush: "HOL/NPC-HOL-002", lv_shush: "HOL/NPC-HOL-002", dh_shush: "HOL/NPC-HOL-002", ll_shush: "HOL/NPC-HOL-002", pc_hollis: "HOL/NPC-HOL-003", mb_fogg: "HOL/NPC-HOL-004", mb_fogg2: "HOL/NPC-HOL-004", cn_vesper: "HOL/NPC-HOL-005", lb_galvani: "HOL/NPC-HOL-006", gh_galvsign: "HOL/NPC-HOL-006", pc_marge: "HOL/NPC-HOL-007", pc_marge2: "HOL/NPC-HOL-007", mb_dot: "HOL/NPC-HOL-013", wp_nell: "HOL/NPC-HOL-016", gg_mabel: "HOL/NPC-HOL-019", pc_gizzard2: "HOL/NPC-HOL-020", hol_inkbait_k: "HOL/NPC-HOL-020", br_climber: "HOL/NPC-HOL-025", mb_angus: "HOL/NPC-HOL-026", gh_angus: "HOL/NPC-HOL-026", mb_fergus: "HOL/NPC-HOL-032", hol_inn_k: "HOL/NPC-HOL-034", pb_larkin: "HOL/NPC-HOL-042", wp_ezra: "HOL/NPC-HOL-044", br_lou: "HOL/NPC-HOL-045", gh_greaves: "HOL/NPC-HOL-064", cn_greaves: "HOL/NPC-HOL-064", ll_wick: "HOL/NPC-HOL-066", gh_odile: "HOL/NPC-HOL-067", pc_skip: "HOL/NPC-HOL-069", pc_tilly: "HOL/NPC-HOL-070", wp_ros: "HOL/NPC-HOL-071", gh_hilde: "HOL/NPC-HOL-072", gh_tom: "HOL/NPC-HOL-073", pc_ray: "HOL/NPC-HOL-078", pc_gladys: "HOL/NPC-HOL-079", pc_hank: "HOL/NPC-HOL-080", pb_kid7: "HOL/NPC-HOL-090", pc_june: "HOL/NPC-HOL-091", mb_paddy: "HOL/NPC-HOL-092", hol_minn_k: "HOL/NPC-HOL-093", hol_mshop_k: "HOL/NPC-HOL-094", mb_betty: "HOL/NPC-HOL-095", mb_seamus: "HOL/NPC-HOL-096", mb_moira: "HOL/NPC-HOL-097", hol_ginn_k: "HOL/NPC-HOL-098", wp_milo: "HOL/NPC-HOL-103", pc_foreman: "HOL/NPC-HOL-104", gg_sage: "PRO/NPC-PRO-001", mb_sage: "PRO/NPC-PRO-001", ll_lexa: "PRO/NPC-PRO-005", ll_grunt: "PRO/NPC-PRO-008", wp_gruntc: "PRO/NPC-PRO-008", mb_gruntd: "PRO/NPC-PRO-008", mb_grunte: "PRO/NPC-PRO-008", mb_gruntf: "PRO/NPC-PRO-008", pb_gruntg: "PRO/NPC-PRO-008", ws_grunth: "PRO/NPC-PRO-008", ws_grunti: "PRO/NPC-PRO-008", cr_gruntj: "PRO/NPC-PRO-008", cr_gruntk: "PRO/NPC-PRO-008", om_grunts: "PRO/NPC-PRO-008", om_grunts2: "PRO/NPC-PRO-008", om_gruntsafter: "PRO/NPC-PRO-008", lr_gus: "HOL/NPC-HOL-114", lr_hiker: "HOL/NPC-HOL-115", lr_sales: "HOL/NPC-HOL-116", lr_fish1: "HOL/NPC-HOL-117", lr_fish2: "HOL/NPC-HOL-117", lr_fish3: "HOL/NPC-HOL-117", lr_kayla: "HOL/NPC-HOL-118", lr_brad: "HOL/NPC-HOL-119", lr_bev: "HOL/NPC-HOL-120", lr_noah: "HOL/NPC-HOL-121", hol_store_k: "HOL/NPC-HOL-122", pc_mae: "HOL/NPC-HOL-123", pc_oakley: "HOL/NPC-HOL-124", pc_pip: "HOL/NPC-HOL-124", pc_dottie: "HOL/NPC-HOL-125", pc_dj: "HOL/NPC-HOL-126", pc_djbattle: "HOL/NPC-HOL-126", pc_postie: "HOL/NPC-HOL-127", pc_mayor: "HOL/NPC-HOL-128", wp_dale: "HOL/NPC-HOL-129", wp_kevin: "HOL/NPC-HOL-130", mb_kieran: "HOL/NPC-HOL-131", mb_lorna: "HOL/NPC-HOL-132", mb_niall: "HOL/NPC-HOL-133", mb_granny: "HOL/NPC-HOL-134", mb_finn: "HOL/NPC-HOL-135", mb_abe: "HOL/NPC-HOL-136", mb_marina: "HOL/NPC-HOL-137", mb_len: "HOL/NPC-HOL-138", gg_cass: "HOL/NPC-HOL-139", gg_millie: "HOL/NPC-HOL-140", gg_bart: "HOL/NPC-HOL-141", pb_hiker: "HOL/NPC-HOL-142", pb_birder: "HOL/NPC-HOL-143", gh_hugo: "HOL/NPC-HOL-144", gh_gossip: "HOL/NPC-HOL-145", hol_gshop_k: "HOL/NPC-HOL-146", cn_ashby: "HOL/NPC-HOL-147", cn_marguerite: "HOL/NPC-HOL-148", cn_hobbes: "HOL/NPC-HOL-149", st_fritz: "HOL/NPC-HOL-150", st_voltaire: "HOL/NPC-HOL-151", st_igor: "HOL/NPC-HOL-152", br_kid: "HOL/NPC-HOL-153", br_yeti: "HOL/NPC-HOL-154", ag_sage: "PRO/NPC-PRO-001", at_sage: "PRO/NPC-PRO-001", cr_sage: "PRO/NPC-PRO-001", at_lexa: "PRO/NPC-PRO-005", al_marginalia: "PRO/NPC-PRO-022", cr_grunt: "PRO/NPC-PRO-008", ah_akari: "SAK/NPC-SAK-006", ah_steele: "CAP/NPC-CAP-006", ah_reel: "TOO/NPC-TOO-006", ah_selene: "PAN/NPC-PAN-001", ah_zero: "RES/NPC-RES-006", ah_barrow: "HOL/NPC-HOL-001", cr_kage: "SAK/NPC-SAK-001", cr_smudge: "TOO/NPC-TOO-001", cr_shush: "HOL/NPC-HOL-002", eg_fumiko: "SAK/NPC-SAK-200", eg_ember: "CAP/NPC-CAP-169", eg_serene: "CAP/NPC-CAP-170", eg_gangs: "CAP/NPC-CAP-171", eg_bully: "CAP/NPC-CAP-172", eg_gavelle: "CAP/NPC-CAP-173", eg_pencilworth: "TOO/NPC-TOO-183", eg_hiker: "HOL/NPC-HOL-142", eg_lexa: "PRO/NPC-PRO-005", eg_shoreham: "MAR/NPC-MAR-100", eg_marlo: "MAR/NPC-MAR-101", eg_mullins: "MAR/NPC-MAR-102", th_kai: "MAR/NPC-MAR-103", th_vera: "MAR/NPC-MAR-104", cut_null: "CAP/NPC-CAP-001", cut_oblivia: "PAN/NPC-PAN-002", cut_undo: "RES/NPC-RES-001",
  };
  const LOOK_ART = { grunt: "PRO/NPC-PRO-008", gruntStrike: "PRO/NPC-PRO-101", gruntTally: "PRO/NPC-PRO-102", kage: "SAK/NPC-SAK-001", professor: "PRO/NPC-PRO-003", grandpa: "PRO/NPC-PRO-002",
    sage: "PRO/NPC-PRO-001", hayate: "SAK/NPC-SAK-002", taro: "SAK/NPC-SAK-007" };
  // speaker name in the text box -> portrait
  const SPEAKER = { GRANDPA: "PRO/NPC-PRO-002", PROFESSOR: "PRO/NPC-PRO-003", SAGE: "PRO/NPC-PRO-001", RORY: null, PIP: "PRO/NPC-PRO-021",
    "MRS. BRAMBLE": "PRO/NPC-PRO-012", "NURSE COMFORT": "PRO/NPC-PRO-016", DOT: "PRO/NPC-PRO-015", "REDACTOR GRUNT": "PRO/NPC-PRO-008",
    GRUNT: "PRO/NPC-PRO-008", "GRUNT STRIKE": "PRO/NPC-PRO-101", "GRUNT TALLY": "PRO/NPC-PRO-102", "GRUNT A": "PRO/NPC-PRO-008", "GRUNT B": "PRO/NPC-PRO-008", KAGE: "SAK/NPC-SAK-001", HAYATE: "SAK/NPC-SAK-002",
    TARO: "SAK/NPC-SAK-007", "GRANDMA FUMIKO": "SAK/NPC-SAK-009", DAISUKE: "SAK/NPC-SAK-023", "GRANNY INE": "SAK/NPC-SAK-031",
    NUIKO: "SAK/NPC-SAK-056", "GATE KEEPER RYO": "SAK/NPC-SAK-057", "STONEKEEPER MOCHIZUKI": "SAK/NPC-SAK-060", "INNKEEPER HANA": "SAK/NPC-SAK-066",
    "CLERK KENJI": "SAK/NPC-SAK-101", "TRADE KID MIO": "SAK/NPC-SAK-102", "TIP-GIVER EMI": "SAK/NPC-SAK-103", "OLD MAN GENJI": "SAK/NPC-SAK-104",
    "FARMER ISAMU": "SAK/NPC-SAK-105", "MRS. ISAMU": "SAK/NPC-SAK-106", "VILLAGER SORA": "SAK/NPC-SAK-122", "VILLAGER TOMO": "SAK/NPC-SAK-123",
    "NOODLE FAN": "SAK/NPC-SAK-124", MOMO: "SAK/NPC-SAK-112",
    "RIN": "SAK/NPC-SAK-003", "CAPTAIN RIN": "SAK/NPC-SAK-003", "MASTER OBORO": "SAK/NPC-SAK-010", "EXAMINER GANTETSU": "SAK/NPC-SAK-015", "PIPI KUROGANE": "SAK/NPC-SAK-016", "CAFÉ OWNER KUMO": "SAK/NPC-SAK-020", "ACE PILOT SHIDEN": "SAK/NPC-SAK-035", "SUZU": "SAK/NPC-SAK-040", "FOREMAN DULL": "SAK/NPC-SAK-041", "OLD TETSU": "SAK/NPC-SAK-050", "KENTA": "SAK/NPC-SAK-064", "PRINCIPAL HOSHI": "SAK/NPC-SAK-065", "MECHANIC MIKA": "SAK/NPC-SAK-067", "NOODLE STALL HIROSHI": "SAK/NPC-SAK-069", "GOSSIP AUNTIE RIE": "SAK/NPC-SAK-073", "ARCADE KID YUTO": "SAK/NPC-SAK-082", "SALARYMAN TAKASHI": "SAK/NPC-SAK-084", "MONORAIL CONDUCTOR AYAKO": "SAK/NPC-SAK-086", "INN NURSE MAYU": "SAK/NPC-SAK-087", "NINJA HAYATO": "SAK/NPC-SAK-126", "LOST HIKER": "SAK/NPC-SAK-127", "NINJA GRANDPA TOBI": "SAK/NPC-SAK-128", "NINJA RIKO": "SAK/NPC-SAK-129", "TIP-GIVER DAIKI": "SAK/NPC-SAK-130", "MECHA CADET NORI": "SAK/NPC-SAK-131", "MECHA CADET NORIKO": "SAK/NPC-SAK-132", "INK SHOP OWNER JUN": "SAK/NPC-SAK-133", "NOODLE COOK HANAE": "SAK/NPC-SAK-134", "NIGHT-OWL POET": "SAK/NPC-SAK-135", "ANNOUNCER SUMI": "SAK/NPC-SAK-136", "CAMERA OPERATOR KEN": "SAK/NPC-SAK-137", "MRS. AOKI": "SAK/NPC-SAK-138", "KID REN": "SAK/NPC-SAK-139", "GAMER SHIRO-KUN": "SAK/NPC-SAK-140", "PRIZE CLERK": "SAK/NPC-SAK-141", "BALLER JUNPEI": "SAK/NPC-SAK-142", "BENCH KID": "SAK/NPC-SAK-143", "COMMUTER HIDEO": "SAK/NPC-SAK-144", "STUDENT MEGU": "SAK/NPC-SAK-145", "OFF-DUTY PILOT KAI": "SAK/NPC-SAK-146", "MECHANIC GONTA": "SAK/NPC-SAK-147", "ENGINEER SAYA": "SAK/NPC-SAK-148", "FAN CLUB PRESIDENT AI": "SAK/NPC-SAK-149", "JANITOR GORO": "SAK/NPC-SAK-150", "IDOL TRAINEE RUI": "SAK/NPC-SAK-151", "SLEEPY STUDENT TOMO": "SAK/NPC-SAK-152", "GUITARIST NAO": "SAK/NPC-SAK-153", "TEA CLUB PRESIDENT KANOKO": "SAK/NPC-SAK-154", "DANCER RIKO": "SAK/NPC-SAK-155", "DANCER SUZUNE": "SAK/NPC-SAK-156", "STAGE MANAGER TAKU": "SAK/NPC-SAK-157", "BOOKWORM KID": "SAK/NPC-SAK-158", "VOLLEYBALL ROOKIE": "SAK/NPC-SAK-159", "STARLIGHT SQUAD MEMBER": "SAK/NPC-SAK-160", "KURO": "SAK/NPC-SAK-004", "KURO THE RONIN": "SAK/NPC-SAK-004", "SORA": "SAK/NPC-SAK-042", "CAPTAIN NANAMI": "SAK/NPC-SAK-043", "BOUNTY BROKER GINKO": "SAK/NPC-SAK-021", "POSTMISTRESS KAEDE": "SAK/NPC-SAK-036", "BATH KEEPER OYU": "SAK/NPC-SAK-034", "GRANDMA KIKU": "SAK/NPC-SAK-029", "SWORDSMITH KANETSUGU": "SAK/NPC-SAK-030", "RONIN ELDER SAKON": "SAK/NPC-SAK-019", "GARDENER HIMARI": "SAK/NPC-SAK-017", "SWORDMASTER ITTO": "SAK/NPC-SAK-028", "GRANDMA TSUKI": "SAK/NPC-SAK-051", "DUNGEON CHEF MOGU": "SAK/NPC-SAK-061", "SPIRIT KID NANASHI": "SAK/NPC-SAK-048", "SHRINE KEEPER YUKO": "SAK/NPC-SAK-063", "LANTERN MAKER HIDE": "SAK/NPC-SAK-083", "FISHERWOMAN KIMI": "SAK/NPC-SAK-161", "OLD CAPTAIN SHIRO": "SAK/NPC-SAK-162", "SEAGULL-WATCHER BEN": "SAK/NPC-SAK-163", "SWIMMER MINA": "SAK/NPC-SAK-164", "SURF COOK HAJIME": "SAK/NPC-SAK-165", "SPELUNKER MEG": "SAK/NPC-SAK-166", "INN NURSE KAI": "SAK/NPC-SAK-167", "INK SHOP OWNER TAMA": "SAK/NPC-SAK-168", "HARBOR MASTER JO": "SAK/NPC-SAK-169", "DECKHAND TORA": "SAK/NPC-SAK-170", "HIKER OKI": "SAK/NPC-SAK-171", "TUNNEL DELVER RIKU": "SAK/NPC-SAK-172", "CAVE DIVER KAITO": "SAK/NPC-SAK-173", "MINER SHIZUKA": "SAK/NPC-SAK-174", "INN NURSE AYA": "SAK/NPC-SAK-175", "INK SHOP OWNER BUNTA": "SAK/NPC-SAK-176", "TEA HOUSE OWNER CHIYO": "SAK/NPC-SAK-177", "STORYTELLER BOY JUN": "SAK/NPC-SAK-178", "RONIN DAIGO": "SAK/NPC-SAK-179", "LANTERN KID": "SAK/NPC-SAK-180", "SHRINE ACOLYTE HOTARU": "SAK/NPC-SAK-181", "WANDERING RONIN JUBEI": "SAK/NPC-SAK-182", "FACELESS GUEST": "SAK/NPC-SAK-183", "CASTLE GUARD BOKU": "SAK/NPC-SAK-075", "FAN CLUB KID POCHI": "SAK/NPC-SAK-049", "TOWNSPERSON": "SAK/NPC-SAK-184", "POND KEEPER": "SAK/NPC-SAK-185", "INN NURSE CHIHARU": "SAK/NPC-SAK-186", "QUARTERMASTER BUNZO": "SAK/NPC-SAK-187", "MOCHI MAKER FUKU": "SAK/NPC-SAK-188", "SHOGUN AKARI": "SAK/NPC-SAK-006", "AKARI": "SAK/NPC-SAK-006", "COURT POET HARUKI": "SAK/NPC-SAK-089", "HEAD CHEF NOBU": "SAK/NPC-SAK-071", "ARMOR POLISHER KENZO": "SAK/NPC-SAK-189", "CASTLE GUARD": "SAK/NPC-SAK-190", "DOJO STUDENT KEN": "SAK/NPC-SAK-191", "DOJO STUDENT AYA": "SAK/NPC-SAK-192", "OLD SENSEI GORO": "SAK/NPC-SAK-193", "NINJA RIKO": "SAK/NPC-SAK-194", "DRIFT KID KAZE": "SAK/NPC-SAK-195", "WEARY CLIMBER": "SAK/NPC-SAK-196", "TOFU MAKER BUNJI": "SAK/NPC-SAK-058", "CLIMBING GUARD MARU": "SAK/NPC-SAK-197", "MOUNTAIN MONK SEIJI": "SAK/NPC-SAK-198", "CLIMBER NAO": "SAK/NPC-SAK-199", "GRUNT PIP": "SAK/NPC-SAK-078", "GRUNT MOTT": "SAK/NPC-SAK-079", "GRUNT TWINS ANA & BO": "SAK/NPC-SAK-080", "ADMIN KAGE": "SAK/NPC-SAK-001", LEXA: "PRO/NPC-PRO-005", "MIRA": "SAK/NPC-SAK-005", "MIRA STARLIGHT": "SAK/NPC-SAK-005", "MIRA (singing)": "SAK/NPC-SAK-005", "VICE PRINCIPAL KIRIN": "SAK/NPC-SAK-022", "VOICE COACH HIBIKI": "SAK/NPC-SAK-032", "VOLLEYBALL CAPTAIN TAKANE": "SAK/NPC-SAK-037", "IDOL CLUB PRESIDENT UTAKO": "SAK/NPC-SAK-038", "STATS CLUB PRESIDENT KAZUHA": "SAK/NPC-SAK-047", "TRANSFER STUDENT YUKI": "SAK/NPC-SAK-070", "CLASS REP SATO": "SAK/NPC-SAK-074",
    "ADMIN NULL": "CAP/NPC-CAP-001", "QUEEN MAYHEM": "CAP/NPC-CAP-002", "CAPTAIN VALOR": "CAP/NPC-CAP-003", "CAPTAIN VALOR (behind the door)": "CAP/NPC-CAP-003", "THE NIGHTJAR": "CAP/NPC-CAP-004", "DR. VOLTA": "CAP/NPC-CAP-005", "DR. VOLTA (loudspeaker)": "CAP/NPC-CAP-005", "COMMISSIONER STEELE": "CAP/NPC-CAP-006", "COMMISSIONER STEELE (Pageturner)": "CAP/NPC-CAP-006", "DASH DAWSON": "CAP/NPC-CAP-008", "GUS PANELLI": "CAP/NPC-CAP-009", "OFFICER BREE BRIGHTLY": "CAP/NPC-CAP-010", "DOME TRAINER OFFICER BREE": "CAP/NPC-CAP-010", "ROBBIE ROOK": "CAP/NPC-CAP-011", "CURATOR OPAL GLINT": "CAP/NPC-CAP-012", "REDACTOR GRUNT GARY": "CAP/NPC-CAP-016", "THE GREAT FANFARE": "CAP/NPC-CAP-018", "BAKER BENEDETTA": "CAP/NPC-CAP-021", "INTERN OHMAR": "CAP/NPC-CAP-047", "SWAP-SHOP SALLY": "CAP/NPC-CAP-048", "INSPECTOR GREY": "CAP/NPC-CAP-052", "MR. MONEYBAGS": "CAP/NPC-CAP-054", "PROFESSOR PONDER": "CAP/NPC-CAP-055", "PARKING ATTENDANT DOT": "CAP/NPC-CAP-100", "ROOKIE HERO MAX": "CAP/NPC-CAP-101", "SIDEKICK SUE": "CAP/NPC-CAP-102", "BILLBOARD PAINTER LOU": "CAP/NPC-CAP-103", "NIGHT-SHIFT COP RITA": "CAP/NPC-CAP-104", "KID FAN TOMMY": "CAP/NPC-CAP-105", "JOGGER JO": "CAP/NPC-CAP-106", "NURSE PATCH": "CAP/NPC-CAP-107", "PENNY": "CAP/NPC-CAP-108", "MR. CHATTERLY": "CAP/NPC-CAP-109", "MRS. FITZGERALD": "CAP/NPC-CAP-110", "EDITOR": "CAP/NPC-CAP-111", "GAZETTE EDITOR": "CAP/NPC-CAP-111", "RECEPTIONIST": "CAP/NPC-CAP-112", "CADET JUNE": "CAP/NPC-CAP-113", "CADET MARCUS": "CAP/NPC-CAP-114", "DOME CADET": "CAP/NPC-CAP-115", "FAN": "CAP/NPC-CAP-116", "YOUNGSTER KEVIN": "CAP/NPC-CAP-117", "COSPLAYER JUNE": "CAP/NPC-CAP-118", "RIVER FISHER TY": "CAP/NPC-CAP-119", "MAIL CARRIER MO": "CAP/NPC-CAP-120", "CHEF KWAN": "CAP/NPC-CAP-121", "STREET MUSICIAN SAX SANCHEZ": "CAP/NPC-CAP-122", "SAX SANCHEZ": "CAP/NPC-CAP-122", "NEWSIE LIL' PETE": "CAP/NPC-CAP-123", "ROSA": "CAP/NPC-CAP-124", "MRS. GUBBINS": "CAP/NPC-CAP-125", "PICKPOCKET KAT": "CAP/NPC-CAP-126", "BOUNCER BRUNO": "CAP/NPC-CAP-127", "NURSE MONA": "CAP/NPC-CAP-128", "MR. INKWELL": "CAP/NPC-CAP-129", "MR. FUMBLE": "CAP/NPC-CAP-130", "MRS. PRUITT": "CAP/NPC-CAP-131", "ROOFTOP RUNNER DEX": "CAP/NPC-CAP-132", "WANNABE VILLAIN MORT": "CAP/NPC-CAP-133", "PARKOUR PAIGE": "CAP/NPC-CAP-134", "WINDOW WASHER WALT": "CAP/NPC-CAP-135", "LAB ASSISTANT NEWT": "CAP/NPC-CAP-136", "LAB ASSISTANT VOLTAIRE": "CAP/NPC-CAP-137", "LAB ASSISTANT HERTZ": "CAP/NPC-CAP-138", "DR. QUARK": "CAP/NPC-CAP-139", "BOLT-E": "CAP/NPC-CAP-140", "ADA-MAE": "CAP/NPC-CAP-141", "PROFESSOR FIZZ": "CAP/NPC-CAP-142", "NURSE AMPERE": "CAP/NPC-CAP-143", "CLERK NILS": "CAP/NPC-CAP-144", "MAX THRUST": "CAP/NPC-CAP-145", "TEST PILOT MAX THRUST": "CAP/NPC-CAP-145", "LAB ASSISTANT IGOR-NOT-THAT-IGOR": "CAP/NPC-CAP-146", "INTERN PRIYA": "CAP/NPC-CAP-147", "BIG LOU": "CAP/NPC-CAP-148", "DOCK WORKER BENNY": "CAP/NPC-CAP-149", "OLD SALT SAL": "CAP/NPC-CAP-150", "CAPTAIN RUTH": "CAP/NPC-CAP-151", "MILO": "CAP/NPC-CAP-152", "SAILOR GRETA": "CAP/NPC-CAP-153", "SCIENTIST HANK": "CAP/NPC-CAP-154", "NURSE MARINA": "CAP/NPC-CAP-155", "HARBOR MASTER INES": "CAP/NPC-CAP-156", "MADAME WHISPER": "CAP/NPC-CAP-157", "ACADEMY STUDENT LULU": "CAP/NPC-CAP-158", "ACADEMY STUDENT VEX": "CAP/NPC-CAP-159", "PEMBERTON": "CAP/NPC-CAP-160", "ACADEMY STUDENT BRICK": "CAP/NPC-CAP-161", "ACADEMY STUDENT": "CAP/NPC-CAP-161", "ACADEMY STUDENT CLARICE": "CAP/NPC-CAP-162", "REFORMED JESTER JAX": "CAP/NPC-CAP-163", "REFORMED SAFECRACKER LOLA": "CAP/NPC-CAP-164", "HEAD PREFECT GEMMA": "CAP/NPC-CAP-165", "NURSE VILLAINELLE": "CAP/NPC-CAP-166", "SNIDELY JR.": "CAP/NPC-CAP-167", "MR. MOPSWORTH": "CAP/NPC-CAP-168",
    "ADMIN SMUDGE": "TOO/NPC-TOO-001", "SMUDGE": "TOO/NPC-TOO-001", "PROFESSOR WACKOFF": "TOO/NPC-TOO-002", "MAYOR GIGGLESWORTH": "TOO/NPC-TOO-003", "MADAME MYSTERY": "TOO/NPC-TOO-004", "CAPTAIN BARNACLE": "TOO/NPC-TOO-005", "DIRECTOR REEL": "TOO/NPC-TOO-006", "GAGSMITH GERTIE": "TOO/NPC-TOO-007", "NANA NIB": "TOO/NPC-TOO-009", "PIP NEWSREEL": "TOO/NPC-TOO-010", "PIP NEWSREEL (in a tiny submarine)": "TOO/NPC-TOO-010", "SHELBY CLUE": "TOO/NPC-TOO-016", "FLICKER": "TOO/NPC-TOO-017", "POSTMASTER PARCEL PETE": "TOO/NPC-TOO-028", "MERCH MARLA": "TOO/NPC-TOO-034", "SHEETSWORTH": "TOO/NPC-TOO-035", "CORNELIUS COINSWORTH": "TOO/NPC-TOO-040", "PROJECTIONIST PETE": "TOO/NPC-TOO-100", "VAUDEVILLE KID VERA": "TOO/NPC-TOO-101", "HOBO HOPS": "TOO/NPC-TOO-102", "PIE-THROWER PERCY": "TOO/NPC-TOO-103", "SILENT SAM": "TOO/NPC-TOO-104", "TINY TIMMY TOOT": "TOO/NPC-TOO-105", "GOSSIP GRETA": "TOO/NPC-TOO-106", "TIP-GIVER TESS": "TOO/NPC-TOO-107", "NURSE BELLE": "TOO/NPC-TOO-109", "HANK": "TOO/NPC-TOO-110", "CLERK SPINDLE": "TOO/NPC-TOO-111", "THE WHISTLING MILKMAN": "TOO/NPC-TOO-112", "EDITOR FLICKER": "TOO/NPC-TOO-113", "OLD MAN CRANK": "TOO/NPC-TOO-114", "FIREFIGHTER SMOKEY": "TOO/NPC-TOO-115", "BAND USHER": "TOO/NPC-TOO-116", "TUBA PLAYER TOOTS": "TOO/NPC-TOO-117", "FIRE CHIEF BELLOWS": "TOO/NPC-TOO-118", "BANDLEADER BOB": "TOO/NPC-TOO-119", "TREE HUGGER TRUDY": "TOO/NPC-TOO-120", "BUGLE BOY BENNY": "TOO/NPC-TOO-121", "UNICYCLIST UMA": "TOO/NPC-TOO-122", "LUMBERJACK LEFTY": "TOO/NPC-TOO-123", "FILM BUFF FELIX": "TOO/NPC-TOO-124", "PAINTER'S APPRENTICE PIA": "TOO/NPC-TOO-125", "NURSE PRISM": "TOO/NPC-TOO-127", "KELLY": "TOO/NPC-TOO-128", "FOLEY FRAN": "TOO/NPC-TOO-130", "MR. HUE": "TOO/NPC-TOO-131", "GRANNY TINT": "TOO/NPC-TOO-132", "GRIT McGUFFIN": "TOO/NPC-TOO-133", "COWPOKE CODY": "TOO/NPC-TOO-134", "STUNT RIDER ROSA": "TOO/NPC-TOO-135", "PROSPECTOR HATTIE": "TOO/NPC-TOO-136", "PAINTER PAM": "TOO/NPC-TOO-137", "WACKO INTERN DOT": "TOO/NPC-TOO-139", "NURSE CLIFFORD": "TOO/NPC-TOO-140", "SLIM": "TOO/NPC-TOO-141", "OLD LADY GALE": "TOO/NPC-TOO-142", "HANK HANGWELL": "TOO/NPC-TOO-143", "WACKO TESTER": "TOO/NPC-TOO-144", "SAFETY INSPECTOR SPRINGS": "TOO/NPC-TOO-145", "ROCKET RIDER RITA": "TOO/NPC-TOO-146", "HEAD TESTER DUD": "TOO/NPC-TOO-147", "REDACTOR GRUNT BRENDA": "TOO/NPC-TOO-148", "REDACTOR GRUNT CHUCK": "TOO/NPC-TOO-149", "SNORKELER SID": "TOO/NPC-TOO-150", "PEARL DIVER PEARL": "TOO/NPC-TOO-151", "JELLYFISH JOCKEY JO": "TOO/NPC-TOO-152", "KELP FARMER KIP": "TOO/NPC-TOO-153", "CORAL KID": "TOO/NPC-TOO-154", "SAILOR MABEL": "TOO/NPC-TOO-155", "NURSE CORALINE": "TOO/NPC-TOO-156", "MR. KRILL": "TOO/NPC-TOO-157", "COACH SUDS": "TOO/NPC-TOO-158", "MRS. CONCH": "TOO/NPC-TOO-159", "DECKHAND DORY-NOT-THAT-ONE": "TOO/NPC-TOO-161", "LIFEGUARD LULU": "TOO/NPC-TOO-162", "FIRST MATE FINNEGAN": "TOO/NPC-TOO-163", "PINEAPPLE PERCY": "TOO/NPC-TOO-164", "OWL WATCHER OLIVE": "TOO/NPC-TOO-165", "GHOST TOUR GUIDE GWEN": "TOO/NPC-TOO-166", "FOGGY FRED": "TOO/NPC-TOO-167", "LANKY": "TOO/NPC-TOO-168", "JUMPY KID": "TOO/NPC-TOO-169", "NURSE HOLLOWAY": "TOO/NPC-TOO-170", "SHOPKEEPER MOSS": "TOO/NPC-TOO-171", "GIFT SHOP LADY": "TOO/NPC-TOO-172", "REAL ESTATE AGENT": "TOO/NPC-TOO-173", "THE BUTLER": "TOO/NPC-TOO-174", "GROUNDSKEEPER GRUMBLE": "TOO/NPC-TOO-175", "GHOST-HUNTER GIGI": "TOO/NPC-TOO-176", "PENCIL IN A GOLF CART": "TOO/NPC-TOO-177", "STUNT DOUBLE DEX": "TOO/NPC-TOO-178", "VOICE ACTOR VIV": "TOO/NPC-TOO-179", "PROP MASTER PAULIE": "TOO/NPC-TOO-180", "NURSE STORYBOARD": "TOO/NPC-TOO-181", "FILM EDITOR": "TOO/NPC-TOO-182",
    "HIGH ARCHON SELENE": "PAN/NPC-PAN-001", "SELENE": "PAN/NPC-PAN-001", "ADMIN OBLIVIA": "PAN/NPC-PAN-002", "OBLIVIA": "PAN/NPC-PAN-002", "SKALD BJORN": "PAN/NPC-PAN-003", "BJORN": "PAN/NPC-PAN-003", "ORACLE DELPHINE": "PAN/NPC-PAN-004", "DELPHINE": "PAN/NPC-PAN-004", "PHARAOH SEFU": "PAN/NPC-PAN-005", "SEFU": "PAN/NPC-PAN-005", "PRIESTESS ITZEL": "PAN/NPC-PAN-006", "ITZEL": "PAN/NPC-PAN-006", "SHRINE KEEPER THEA": "PAN/NPC-PAN-007", "THEA": "PAN/NPC-PAN-007", "SCRIBE MERI": "PAN/NPC-PAN-011", "HARPER AOIFE": "PAN/NPC-PAN-014", "ABUELA XOCHITL": "PAN/NPC-PAN-015", "BRIDGEWARDEN HECTOR": "PAN/NPC-PAN-016", "SMITH INGRID": "PAN/NPC-PAN-017", "COACH YARETZI": "PAN/NPC-PAN-018", "OLD KALLIAS": "PAN/NPC-PAN-020", "GRANNY CHEN": "PAN/NPC-PAN-027", "ASTRONOMER MEI LIN": "PAN/NPC-PAN-034", "POTTER KOSTAS": "PAN/NPC-PAN-035", "LANTERN-MAKER WEI": "PAN/NPC-PAN-040", "POTTER IONE": "PAN/NPC-PAN-042", "OAK-KEEPER ROWAN": "PAN/NPC-PAN-047", "RUNE-CARVER ULF": "PAN/NPC-PAN-048", "WEATHERWIFE SIGRUN": "PAN/NPC-PAN-051", "OLD FISHERMAN AMUN": "PAN/NPC-PAN-058", "GUARD TIYE": "PAN/NPC-PAN-059", "BAKER HENU": "PAN/NPC-PAN-060", "GOATHERD TAWY": "PAN/NPC-PAN-061", "LITTLE PANEB": "PAN/NPC-PAN-062", "VISITOR CITLALI OF FEATHERSTEP": "PAN/NPC-PAN-066", "VISITOR KLEON OF DELPHOS": "PAN/NPC-PAN-068", "FISHERMAN TORVALD": "PAN/NPC-PAN-069", "TRAVELER FROM TOONVALE": "PAN/NPC-PAN-070", "KID THEO": "PAN/NPC-PAN-071", "ACOLYTE LYSANDER": "PAN/NPC-PAN-072", "ELDER PTOLEMY": "PAN/NPC-PAN-073", "GATEKEEPER IANUS": "PAN/NPC-PAN-100", "PILGRIM THEO": "PAN/NPC-PAN-101", "OLIVE-PICKER DAPHNE": "PAN/NPC-PAN-102", "YOUNG SKALD ARNE": "PAN/NPC-PAN-103", "LANTERN-SELLER WEN": "PAN/NPC-PAN-104", "GOSSIP PHOEBE": "PAN/NPC-PAN-105", "KID AMA": "PAN/NPC-PAN-106", "TIP-GIVER HERMIA": "PAN/NPC-PAN-107", "REDACTOR-WATCHER SELIM": "PAN/NPC-PAN-108", "VISITOR MERET OF SUNREED": "PAN/NPC-PAN-109", "VISITOR ULF OF SKALDHALL": "PAN/NPC-PAN-110", "VISITOR XIAO MEI OF JADE MOON": "PAN/NPC-PAN-111", "VISITOR AOIFE OF GLENMORROW": "PAN/NPC-PAN-112", "HOSTEL-KEEPER MYRON": "PAN/NPC-PAN-115", "PILGRIM PELAGIA": "PAN/NPC-PAN-116", "BAKER ANTHOUSA": "PAN/NPC-PAN-117", "SCRIBE MENNA": "PAN/NPC-PAN-118", "LAMP-LIGHTER ORESTES": "PAN/NPC-PAN-119", "SCHOLAR PETRA": "PAN/NPC-PAN-120", "RUNNER NIKOS": "PAN/NPC-PAN-121", "OWL-KEEPER DAMON": "PAN/NPC-PAN-122", "OLIVE FARMER CHLOE": "PAN/NPC-PAN-123", "PHILOSOPHER ZENO": "PAN/NPC-PAN-124", "KID IRIS": "PAN/NPC-PAN-125", "GOSSIP THALIA": "PAN/NPC-PAN-126", "DISCUS THROWER KYROS": "PAN/NPC-PAN-127", "THEATER-GIRL XANTHE": "PAN/NPC-PAN-128", "CHORUS LEADER MELPO": "PAN/NPC-PAN-129", "HALL HERALD": "PAN/NPC-PAN-130", "TEMPLE GREETER": "PAN/NPC-PAN-130", "ACOLYTE IRENE": "PAN/NPC-PAN-131", "ACOLYTE NIKO": "PAN/NPC-PAN-131", "SIBYL APHRA": "PAN/NPC-PAN-132", "BOATMAN KHAFRE": "PAN/NPC-PAN-133", "SCRIBE APPRENTICE NEBET": "PAN/NPC-PAN-134", "FERRYMAN DJEDI": "PAN/NPC-PAN-135", "GOSSIP WAB": "PAN/NPC-PAN-136", "SENET PLAYER AHMOSE": "PAN/NPC-PAN-137", "REED-CUTTER HAPI": "PAN/NPC-PAN-138", "SCRIBE KHAY": "PAN/NPC-PAN-139", "TOMB GUARD NEB": "PAN/NPC-PAN-140", "VIZIER TIYE": "PAN/NPC-PAN-141", "KITE-FLYER LAN": "PAN/NPC-PAN-143", "KID XIU": "PAN/NPC-PAN-144", "GOSSIP MEI-MEI": "PAN/NPC-PAN-145", "KID JUN": "PAN/NPC-PAN-146", "TERRACE FARMER YING": "PAN/NPC-PAN-147", "TEA SELLER GRANDPA LIANG": "PAN/NPC-PAN-148", "AUNTIE FANG": "PAN/NPC-PAN-149", "CALLIGRAPHER BO": "PAN/NPC-PAN-150", "STUDENT LIHUA": "PAN/NPC-PAN-151", "BRIDGEWARDEN CALLA": "PAN/NPC-PAN-152", "SNOWBALL KID LEIF": "PAN/NPC-PAN-153", "SKI-RUNNER HALVARD": "PAN/NPC-PAN-154", "KID FREYA": "PAN/NPC-PAN-155", "KID ERIK": "PAN/NPC-PAN-155", "GOSSIP HALLA": "PAN/NPC-PAN-156", "SHIELD-BEARER GUDRUN": "PAN/NPC-PAN-157", "WANDERING SKALD BRAGI": "PAN/NPC-PAN-158", "SHIELD-MAIDEN ASTRID": "PAN/NPC-PAN-159", "RUNESMITH OLAF": "PAN/NPC-PAN-160", "SAGA-KEEPER SIGRUN": "PAN/NPC-PAN-161", "BARD FERGUS": "PAN/NPC-PAN-162", "BEEKEEPER NIAMH": "PAN/NPC-PAN-163", "SHEPHERD DOUGAL": "PAN/NPC-PAN-164", "KID CIARA": "PAN/NPC-PAN-165", "KID RORY": "PAN/NPC-PAN-165", "GOSSIP MAEVE": "PAN/NPC-PAN-166", "STONE-WALKER CORMAC": "PAN/NPC-PAN-167", "FEATHER-MERCHANT TLALOC": "PAN/NPC-PAN-168", "NIGHT-RUNNER YAOTL": "PAN/NPC-PAN-169", "CACAO SELLER DON MATEO": "PAN/NPC-PAN-170", "KID TONATIUH": "PAN/NPC-PAN-171", "KID NAYELI": "PAN/NPC-PAN-171", "GOSSIP PALOMA": "PAN/NPC-PAN-172", "TERRACE FARMER CUAUH": "PAN/NPC-PAN-173", "MOSAIC APPRENTICE IXCHEL": "PAN/NPC-PAN-174", "FEATHER-SELLER TECUANI": "PAN/NPC-PAN-175", "BALLPLAYER TOCHTLI": "PAN/NPC-PAN-176", "FEATHER-WEAVER XOCHI": "PAN/NPC-PAN-177", "WIND-KEEPER EHECATL": "PAN/NPC-PAN-178", "ADMIN UNDO": "RES/NPC-RES-001", "SPEEDRUNNER ZIP": "RES/NPC-RES-002", "BUILDER BEX": "RES/NPC-RES-003", "ARCADE KING PIX": "RES/NPC-RES-004", "DUNGEON MASTER LYLE": "RES/NPC-RES-005", "RETRO RHODA": "RES/NPC-RES-008", "GRANNY JOY": "RES/NPC-RES-009", "HI-SCORE HANA": "RES/NPC-RES-011", "ANNOUNCER VOX": "RES/NPC-RES-030", "MINER MOXIE": "RES/NPC-RES-031", "ELDER TRUFFLE": "RES/NPC-RES-043", "FARMER BALES": "RES/NPC-RES-052", "INNKEEPER HARTLEY": "RES/NPC-RES-057", "GRANDPA DAWDLE": "RES/NPC-RES-058", "NURSE PORTOBELLA": "RES/NPC-RES-140", "NURSE PITSTOP": "RES/NPC-RES-140", "NURSE MORTAR": "RES/NPC-RES-140", "NURSE PLAYER-TWO": "RES/NPC-RES-140", "NURSE RESPAWNA": "RES/NPC-RES-140", "CLERK BUTTON": "RES/NPC-RES-141", "INK SHOP CLERK REVV": "RES/NPC-RES-141", "INK SHOP CLERK GRAVEL": "RES/NPC-RES-141", "INK SHOP CLERK MOAT": "RES/NPC-RES-141", "SPEEDRUN KID FRAMES": "RES/NPC-RES-142", "BUTTON-MASHER BEA": "RES/NPC-RES-143", "COMPLETIONIST CARL": "RES/NPC-RES-144", "NPC NPC": "RES/NPC-RES-145", "KID (DEV)": "RES/NPC-RES-146", "RING COUNTER RICK": "RES/NPC-RES-147", "SPEEDY SAMMY": "RES/NPC-RES-148", "CLERK INFINITY": "RES/NPC-RES-149", "MAYOR SQUARE": "RES/NPC-RES-150", "MOM (OF DEV)": "RES/NPC-RES-151", "RETIRED PRO PEDRO": "RES/NPC-RES-152", "BARN KID PIXEL PAT": "RES/NPC-RES-153", "BUG REPORTER BUGSBY": "RES/NPC-RES-154", "TEXT SPEED TESS": "RES/NPC-RES-155", "VOLUME VERNON": "RES/NPC-RES-156", "TEACHER TUTORIA": "RES/NPC-RES-157", "PUPIL PIXEL": "RES/NPC-RES-158", "COIN COLLECTOR CORA": "RES/NPC-RES-159", "BLOCK-BOPPER BRANDT": "RES/NPC-RES-160", "SPEEDRUNNER-IN-TRAINING SKIP": "RES/NPC-RES-161", "MUSHROOM PICKER MORELLA": "RES/NPC-RES-162", "VILLAGER (MOSS)": "RES/NPC-RES-162", "VILLAGER (CHANTERELLE)": "RES/NPC-RES-162", "SLEEPY SHIITAKE": "RES/NPC-RES-162", "VINE SWINGER VERN": "RES/NPC-RES-163", "SPORE SCOUT SPENCER": "RES/NPC-RES-164", "SPORE KID": "RES/NPC-RES-165", "CAP COLLECTOR PORCINI": "RES/NPC-RES-166", "GRANNY CHANTERELLE": "RES/NPC-RES-167", "TIMEKEEPER TICK": "RES/NPC-RES-168", "GOSSIP GUS": "RES/NPC-RES-169", "RACER RHEA": "RES/NPC-RES-170", "RIVAL RACER DRIFT": "RES/NPC-RES-170", "STUNT RIDER LOOPY": "RES/NPC-RES-171", "RACE FAN FERN": "RES/NPC-RES-172", "TEDDY": "RES/NPC-RES-173", "PIT CREW PISTON": "RES/NPC-RES-174", "PIT MECHANIC GEARS": "RES/NPC-RES-174", "TEAM MANAGER LAPS": "RES/NPC-RES-175", "NANA NITRO": "RES/NPC-RES-176", "MASON MORTA": "RES/NPC-RES-177", "CARPENTER PLANK": "RES/NPC-RES-177", "ROOFER SLATE": "RES/NPC-RES-177", "FOREWOMAN BRICKS": "RES/NPC-RES-177", "CRANE OPERATOR STACK": "RES/NPC-RES-177", "HALL FOREMAN": "RES/NPC-RES-177", "APPRENTICE CUBE": "RES/NPC-RES-178", "BLOCK KID STEVIE": "RES/NPC-RES-179", "ARCHITECT ARLO": "RES/NPC-RES-180", "STEVIE'S MOM": "RES/NPC-RES-181", "MINER DIGBY": "RES/NPC-RES-182", "MINER CLAY": "RES/NPC-RES-182", "MINER OPAL": "RES/NPC-RES-182", "OLD MINER BUD": "RES/NPC-RES-182", "HIKER COBBLE": "RES/NPC-RES-183", "SPELUNKER SHAFT": "RES/NPC-RES-183", "GOSSIP GLITTER": "RES/NPC-RES-184", "GAMER KAI": "RES/NPC-RES-185", "JOYPAD JADE": "RES/NPC-RES-186", "COIN-SLOT COLE": "RES/NPC-RES-187", "NIGHT OWL NOAH": "RES/NPC-RES-188", "CHIPTUNE BITSY": "RES/NPC-RES-189", "GAMER GIRL GIGI": "RES/NPC-RES-189", "CLAW KID": "RES/NPC-RES-190", "PLUSHIE KID": "RES/NPC-RES-190", "TRADER TRIXIE": "RES/NPC-RES-191", "SCOREKEEPER": "RES/NPC-RES-192", "CHAMP OF FLOOR 1 COINSLOT": "RES/NPC-RES-193", "CLAW MACHINE QUEEN GRABBY": "RES/NPC-RES-194", "HIGH-SCORE HOLDER ACE": "RES/NPC-RES-195", "REDACTOR GRUNT (MAZE A)": "RES/NPC-RES-196", "REDACTOR GRUNT (MAZE B)": "RES/NPC-RES-196", "GRUNT (ALPHA)": "RES/NPC-RES-196", "GRUNT (BETA)": "RES/NPC-RES-196", "LOST GRUNT (LOU-ISE)": "RES/NPC-RES-196", "GRUNT 1": "RES/NPC-RES-196", "GRUNT 2": "RES/NPC-RES-196", "FLAG KEEPER FERN": "RES/NPC-RES-197", "KNIGHT SQUIRE NED": "RES/NPC-RES-197", "KNIGHT GWEN": "RES/NPC-RES-197", "KID (PIP)": "RES/NPC-RES-198", "GAMER (DOT)": "RES/NPC-RES-198", "GAMER (MAX)": "RES/NPC-RES-198", "BARD BALLAD": "RES/NPC-RES-199", "LOCKETT": "RES/NPC-RES-200", "TAM": "RES/NPC-RES-201", "ROGUE STEALTHA": "RES/NPC-RES-202", "CLERIC HEALIA": "RES/NPC-RES-203", "PALADIN SIR CHECKSUM": "RES/NPC-RES-204", "GLITCHED NPC (???)": "RES/NPC-RES-205", "SPEEDGLITCHER SKIP-2": "RES/NPC-RES-206", "PLAYER ZERO": "RES/NPC-RES-006", "MR. MARGINALIA": "PRO/NPC-PRO-022", "GRAND CHAMPION LEXA": "PRO/NPC-PRO-005", "TIPS": "RES/NPC-RES-007",
    "GRANDMA FUMIKO": "SAK/NPC-SAK-200", "EMBER OKAFOR": "CAP/NPC-CAP-169", "DR. MIRA SERENE": "CAP/NPC-CAP-170", "STREET TOUGH": "CAP/NPC-CAP-171", "ROOFTOP BULLY BRAD": "CAP/NPC-CAP-172", "JUDGE GAVELLE": "CAP/NPC-CAP-173", "MISS PENCILWORTH": "TOO/NPC-TOO-183", "MAYOR SHOREHAM": "MAR/NPC-MAR-100", "MARLO PIKE": "MAR/NPC-MAR-101", "GAFFER MULLINS": "MAR/NPC-MAR-102", "CLOUD SURFER KAI": "MAR/NPC-MAR-103", "BEACH VOLLEY VERA": "MAR/NPC-MAR-104", "OLD MAN BARROW": "HOL/NPC-HOL-001", "SHUSH": "HOL/NPC-HOL-002", "ADMIN SHUSH": "HOL/NPC-HOL-002", "HOLLIS": "HOL/NPC-HOL-003", "RANGER HOLLIS": "HOL/NPC-HOL-003", "FOGG": "HOL/NPC-HOL-004", "PROFESSOR FOGG": "HOL/NPC-HOL-004", "VESPER": "HOL/NPC-HOL-005", "COUNTESS VESPER": "HOL/NPC-HOL-005", "GALVANI": "HOL/NPC-HOL-006", "DR. ADA GALVANI": "HOL/NPC-HOL-006", "MARGE": "HOL/NPC-HOL-007", "DOT KETTLEBY": "HOL/NPC-HOL-013", "BOG FISHER NELL": "HOL/NPC-HOL-016", "MABEL": "HOL/NPC-HOL-019", "GIZZARD": "HOL/NPC-HOL-020", "SUMMIT CLIMBER SVEN": "HOL/NPC-HOL-025", "FERRYMAN ANGUS": "HOL/NPC-HOL-026", "FERGUS": "HOL/NPC-HOL-032", "INNKEEPER BEA": "HOL/NPC-HOL-034", "MA LARKIN": "HOL/NPC-HOL-042", "FARMER EZRA COYLE": "HOL/NPC-HOL-044", "AUNT LOU": "HOL/NPC-HOL-045", "GREAVES": "HOL/NPC-HOL-064", "WICK PENHALLOW": "HOL/NPC-HOL-066", "LITTLE ODILE": "HOL/NPC-HOL-067", "KID SKIP": "HOL/NPC-HOL-069", "SCOUT TILLY": "HOL/NPC-HOL-070", "SCOUT ROSALIND": "HOL/NPC-HOL-071", "BAKER HILDE": "HOL/NPC-HOL-072", "OLD TOM GRUBB": "HOL/NPC-HOL-073", "SCOUT BENNY": "HOL/NPC-HOL-077", "DEPUTY RAY": "HOL/NPC-HOL-078", "GOSSIP GLADYS": "HOL/NPC-HOL-079", "OLD HANK": "HOL/NPC-HOL-080", "LARKIN KID 7": "HOL/NPC-HOL-090", "KID JUNE": "HOL/NPC-HOL-091", "FISHMONGER PADDY": "HOL/NPC-HOL-092", "INNKEEPER OONA": "HOL/NPC-HOL-093", "INK SHOP CLERK ROWAN": "HOL/NPC-HOL-094", "TOURIST BETTY": "HOL/NPC-HOL-095", "OLD SEAMUS": "HOL/NPC-HOL-096", "KID MOIRA": "HOL/NPC-HOL-097", "INNKEEPER MORWENNA": "HOL/NPC-HOL-098", "CROW-COUNTER MILO": "HOL/NPC-HOL-103", "LUMBERYARD FOREMAN OLE": "HOL/NPC-HOL-104", "BUS DRIVER GUS": "HOL/NPC-HOL-114", "WAITING HIKER": "HOL/NPC-HOL-115", "TRAVELING SALESMAN": "HOL/NPC-HOL-116", "FISHER": "HOL/NPC-HOL-117", "CRYPTID HUNTER KAYLA": "HOL/NPC-HOL-118", "SCOUT TROOP LEADER BRAD": "HOL/NPC-HOL-119", "BIRDWATCHER BEV": "HOL/NPC-HOL-120", "NIGHT HIKER NOAH": "HOL/NPC-HOL-121", "STOREKEEPER ETTA": "HOL/NPC-HOL-122", "TRAIL CAPTAIN MAE": "HOL/NPC-HOL-123", "JUNIOR RANGER OAKLEY": "HOL/NPC-HOL-124", "JUNIOR RANGER PIP": "HOL/NPC-HOL-124", "WAITRESS DOTTIE": "HOL/NPC-HOL-125", "RADIO DJ FOGGY FRAN": "HOL/NPC-HOL-126", "DJ FOGGY FRAN": "HOL/NPC-HOL-126", "POSTMASTER PEARL": "HOL/NPC-HOL-127", "MAYOR PRUITT": "HOL/NPC-HOL-128", "HIKER DALE": "HOL/NPC-HOL-129", "CRYPTO-KID KEVIN": "HOL/NPC-HOL-130", "KAYAK KID KIERAN": "HOL/NPC-HOL-131", "LOCH WATCHER LORNA": "HOL/NPC-HOL-132", "NET MENDER NIALL": "HOL/NPC-HOL-133", "GRANNY MAIRI": "HOL/NPC-HOL-134", "SAILOR FINN": "HOL/NPC-HOL-135", "LIGHTHOUSE KEEPER ABE": "HOL/NPC-HOL-136", "DIVER MARINA": "HOL/NPC-HOL-137", "GRAD STUDENT LEN": "HOL/NPC-HOL-138", "CLIFF CLIMBER CASS": "HOL/NPC-HOL-139", "MOTH-WATCHER MILLIE": "HOL/NPC-HOL-140", "BRIDGE PAINTER BART": "HOL/NPC-HOL-141", "PINE BARRENS HIKER": "HOL/NPC-HOL-142", "NIGHT BIRDER NOREEN": "HOL/NPC-HOL-143", "LAMPWRIGHT HUGO": "HOL/NPC-HOL-144", "CRAG GOSSIP": "HOL/NPC-HOL-145", "INK SELLER IGNATZ": "HOL/NPC-HOL-146", "GHOSTLY GUEST LORD ASHBY": "HOL/NPC-HOL-147", "COOK MARGUERITE": "HOL/NPC-HOL-148", "UNDER-BUTLER HOBBES": "HOL/NPC-HOL-149", "LAB ASSISTANT FRITZ": "HOL/NPC-HOL-150", "ELECTRICIAN VOLTAIRE": "HOL/NPC-HOL-151", "ASSISTANT IGOR (YES, THAT ONE)": "HOL/NPC-HOL-152", "CAMPFIRE KID": "HOL/NPC-HOL-153", "YETI SPOTTER YVONNE": "HOL/NPC-HOL-154" };
  // the Depths and the Myths (tools/ingame_art.py DEEP_NEW / DEEP_SPEAKERS)
  Object.assign(NPC, {"dp_oto": "SAK/NPC-SAK-300", "dp_oto_arc": "SAK/NPC-SAK-300", "dp_hiatus_roof": "SAK/NPC-SAK-301", "dp_hiatus_host": "SAK/NPC-SAK-301", "dp_laughtrack": "SAK/NPC-SAK-302", "dp_mika": "SAK/NPC-SAK-303", "dp_kamejii": "SAK/NPC-SAK-304", "dp_kenta": "SAK/NPC-SAK-305", "dp_bilge1": "SAK/NPC-SAK-306", "dp_bilge2": "SAK/NPC-SAK-306", "dp_bilge3": "SAK/NPC-SAK-306", "dp_prim_top": "CAP/NPC-CAP-300", "dp_prim_plaza": "CAP/NPC-CAP-300", "dp_sp_dock1": "CAP/NPC-CAP-301", "dp_sp_dock2": "CAP/NPC-CAP-301", "dp_dimmer_press": "CAP/NPC-CAP-302", "dp_forgeworth": "CAP/NPC-CAP-303", "dp_clem": "CAP/NPC-CAP-304", "dp_frosty": "CAP/NPC-CAP-305", "dp_stet_chair": "TOO/NPC-TOO-300", "dp_stet_register": "TOO/NPC-TOO-300", "dp_stet_grey": "TOO/NPC-TOO-300", "dp_stet_archivist": "TOO/NPC-TOO-300", "dp_mop_base": "TOO/NPC-TOO-301", "dp_mop": "TOO/NPC-TOO-301", "dp_fiddlesnoot": "TOO/NPC-TOO-302", "dp_beep": "TOO/NPC-TOO-303", "dp_marla": "TOO/NPC-TOO-304", "dp_tobias": "TOO/NPC-TOO-305", "dp_sid": "TOO/NPC-TOO-306", "dp_ff_hench1": "TOO/NPC-TOO-307", "dp_ff_hench2": "TOO/NPC-TOO-307", "dp_ff_hench3": "TOO/NPC-TOO-307", "dp_ff_hench4": "TOO/NPC-TOO-307", "dp_belit": "PAN/NPC-PAN-300", "dp_ennu": "PAN/NPC-PAN-301", "dp_vell": "PAN/NPC-PAN-302", "dp_kunle": "PAN/NPC-PAN-303", "dp_ip_kunle": "PAN/NPC-PAN-303", "dp_buffering": "RES/NPC-RES-300", "dp_lt_dex": "RES/NPC-RES-301", "dp_ud_miner": "RES/NPC-RES-301", "dp_wick": "RES/NPC-RES-302", "dp_tock": "RES/NPC-RES-303", "dp_verity": "HOL/NPC-HOL-300", "dp_verity_office": "HOL/NPC-HOL-300", "dp_dash": "HOL/NPC-HOL-301", "dp_priya": "HOL/NPC-HOL-302", "dp_gm_miner": "HOL/NPC-HOL-303", "dp_lb_diver": "HOL/NPC-HOL-303", "dp_hap": "MAR/NPC-MAR-300", "dp_pw_clown": "MAR/NPC-MAR-301", "dp_pw_testpilot": "MAR/NPC-MAR-301", "dp_cr_usher": "MAR/NPC-MAR-302", "dp_cr_projector": "MAR/NPC-MAR-302"});
  Object.assign(SPEAKER, {"OTO": "SAK/NPC-SAK-300", "HIATUS": "SAK/NPC-SAK-301", "GRUNT LAUGH-TRACK": "SAK/NPC-SAK-302", "MECHANIC MIKA": "SAK/NPC-SAK-303", "OLD SHIELDBEARER KAMEJII": "SAK/NPC-SAK-304", "KENTA": "SAK/NPC-SAK-305", "BILGE BOSS BARNABY": "SAK/NPC-SAK-306", "PRIM": "CAP/NPC-CAP-300", "PROOFREADER PRIM": "CAP/NPC-CAP-300", "SUB-PROOFER": "CAP/NPC-CAP-301", "AGENT DIMMER": "CAP/NPC-CAP-302", "FORGEWORTH": "CAP/NPC-CAP-303", "DR. INGOT FORGEWORTH": "CAP/NPC-CAP-303", "CLEM": "CAP/NPC-CAP-304", "CORPORAL CLEM HARTLEY": "CAP/NPC-CAP-304", "SUPERVISOR STET": "TOO/NPC-TOO-300", "MISTER MOP": "TOO/NPC-TOO-301", "AGENT MOP": "TOO/NPC-TOO-301", "DOCTOR FIDDLESNOOT": "TOO/NPC-TOO-302", "BEEP BOLTON": "TOO/NPC-TOO-303", "MERCH MARLA": "TOO/NPC-TOO-304", "TOYMAKER TOBIAS": "TOO/NPC-TOO-305", "SILENT SID": "TOO/NPC-TOO-306", "BELIT": "PAN/NPC-PAN-300", "TABLET-KEEPER BELIT": "PAN/NPC-PAN-300", "ENNU": "PAN/NPC-PAN-301", "VELL": "PAN/NPC-PAN-302", "CENSOR VELL": "PAN/NPC-PAN-302", "KUNLE": "PAN/NPC-PAN-303", "SMITH KUNLE": "PAN/NPC-PAN-303", "SIR BUFFERING": "RES/NPC-RES-300", "LAMPLIGHTER WICK": "RES/NPC-RES-302", "CHRONICLER TOCK": "RES/NPC-RES-303", "VERITY": "HOL/NPC-HOL-300", "AGENT VERITY": "HOL/NPC-HOL-300", "DASH HUXLEY": "HOL/NPC-HOL-301", "PRIYA": "HOL/NPC-HOL-302", "HAP HOLLISTER": "MAR/NPC-MAR-300"});
  // Site Zero (tools/ingame_art.py SZ_NEW / SZ_SPEAKERS)
  Object.assign(NPC, {"dp_sz_lorna": "HOL/NPC-HOL-304", "dp_sz_guard1": "HOL/NPC-HOL-305", "dp_sz_guard2": "HOL/NPC-HOL-305", "dp_sz_agent": "HOL/NPC-HOL-305", "dp_sz_pike": "HOL/NPC-HOL-306", "dp_sz_sci": "HOL/NPC-HOL-307", "dp_sz_mech": "HOL/NPC-HOL-307"});
  Object.assign(SPEAKER, {"STARGAZER LORNA": "HOL/NPC-HOL-304", "AGENT IN GREY": "HOL/NPC-HOL-305", "AGENTS IN GREY": "HOL/NPC-HOL-305", "SEARCHLIGHT GUARD GUS": "HOL/NPC-HOL-305", "SEARCHLIGHT GUARD GWEN": "HOL/NPC-HOL-305", "AGENT IN GREY NUMBER 9": "HOL/NPC-HOL-305", "DIRECTOR PIKE": "HOL/NPC-HOL-306", "LAB SCIENTIST DR. PRIM": "HOL/NPC-HOL-307", "HANGAR MECHANIC MOE": "HOL/NPC-HOL-307"});
  const DIRS = { PRO: "npcs/prologue/", SAK: "npcs/sakuraden/", CAP: "npcs/capeworth/", TOO: "npcs/toonvale/", PAN: "npcs/pantheos/", RES: "npcs/respawn/", HOL: "npcs/hollowmere/", MAR: "npcs/marquee/" };
  function files(ref) {
    if (!ref) return null;
    const [realm, id] = ref.split("/"), dir = DIRS[realm];
    const find = (suffix) => { const pre = dir + id + suffix; for (const f of HAVE) if (f.startsWith(pre)) return f; return null; };
    const out = { sheetArt: find("-W_"), portraitArt: find("-P_"), battleArt: find("-B_") };
    if (out.sheetArt || out.portraitArt || out.battleArt) return out;
    return SAME_AS[ref] ? files(SAME_AS[ref]) : null;
  }
  // Characters the game gave a second ID (depths, eggs, side areas) who were drawn under their guide ID: until art for
  // the second ID arrives, use the guide drawing (2026-12-04, batches 27-34).
  const SAME_AS = { "CAP/NPC-CAP-300": "CAP/NPC-CAP-007", "CAP/NPC-CAP-302": "CAP/NPC-CAP-022", "CAP/NPC-CAP-303": "CAP/NPC-CAP-032",
    "CAP/NPC-CAP-304": "CAP/NPC-CAP-028", "CAP/NPC-CAP-169": "CAP/NPC-CAP-017", "CAP/NPC-CAP-170": "CAP/NPC-CAP-027",
    "CAP/NPC-CAP-145": "CAP/NPC-CAP-061", "CAP/NPC-CAP-160": "CAP/NPC-CAP-064", "CAP/NPC-CAP-148": "CAP/NPC-CAP-065",
    "CAP/NPC-CAP-173": "CAP/NPC-CAP-013" };
  function dress(look, ref) {
    const f = files(ref); if (!f) return look;
    const o = Object.assign({}, look);
    if (f.sheetArt) o.sheet = A + f.sheetArt;
    if (f.portraitArt) o.portrait = A + f.portraitArt;
    if (f.battleArt) o.battle = A + f.battleArt;
    return o;
  }
  // overworld sheet: 3 rows (down, up, left; right = mirrored left) x 3 columns (stand, step L, step R)
  TB.artPerson = function (look, px, py, dir, step, scale) {
    if (!look || !look.sheet) return false;
    const im = TB.img(look.sheet); if (!im) return TB.imgLoading(look.sheet); // loading: draw nothing, not the stand-in
    scale = scale || 1;
    const fw = im.naturalWidth / 3, fh = im.naturalHeight / 3;
    const row = dir === "up" ? 1 : (dir === "left" || dir === "right") ? 2 : 0;
    const col = step ? (Math.floor(step * 2) % 2 ? 2 : 1) : 0;
    const dw = 64 * scale, dh = dw * fh / fw, cx = px + 32 * scale, base = py + 62 * scale;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base, 20 * scale, 7 * scale, 0, 0, 7); ctx.fill();
    ctx.save();
    if (dir === "right") { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); }
    ctx.drawImage(im, col * fw, row * fh, fw, fh, cx - dw / 2, base - dh, dw, dh);
    ctx.restore();
    return true;
  };
  TB.portraitFor = function (speaker) {
    let key = (speaker || "").toUpperCase();
    if (TB.rivalName && key === TB.rivalName().toUpperCase()) key = "SAGE";
    if (key === "RORY" && TB.LOOKS.rory && TB.LOOKS.rory.portrait) return TB.img(TB.LOOKS.rory.portrait);
    const ref = SPEAKER[key];
    const f = files(ref); return f && f.portraitArt ? TB.img(A + f.portraitArt) : null;
  };
  // Portraits face in toward the middle of the screen (owner 2026-12-03). ChatGPT drew almost every portrait turned to
  // the viewer's right, so a portrait on the right side of the screen is mirrored. These few already look left.
  const PORTRAIT_LOOKS_LEFT = ["NPC-PRO-006", "NPC-PRO-021"];
  TB.drawPortrait = function (speaker, x, y, size, face) {
    const im = TB.portraitFor(speaker); if (!im) return false;
    const n = Math.max(1, Math.round(im.naturalWidth / im.naturalHeight)); // expression sheets: use the first face
    const sw = im.naturalWidth / n;
    const looksLeft = PORTRAIT_LOOKS_LEFT.some((k) => (im.src || "").indexOf(k) >= 0);
    TB.rr(x - 6, y - 6, size + 12, size + 12, 22, "#fffaf2", "#3a2a48", 6);
    ctx.save();
    if ((face || "left") === "left" ? !looksLeft : looksLeft) { ctx.translate(x + size / 2, 0); ctx.scale(-1, 1); ctx.translate(-(x + size / 2), 0); }
    ctx.drawImage(im, 0, 0, sw, im.naturalHeight, x, y, size, size);
    ctx.restore();
    return true;
  };

  // ---------- big story moments: a full-screen picture behind the dialogue ----------
  const MOMENTS = {};
  for (const f of HAVE) { const m = /^story\/(SP-[A-Z]+-\d+)_/.exec(f); if (m) MOMENTS[m[1]] = f; }
  // the opening panels already drawn for the attack double as its story moments (owner 2026-11-30)
  const REUSE = { "SP-PRO-01": "opening/OPN-09_opening_9_the_attack.png", "SP-PRO-03": "opening/OPN-10_opening_10_the_everbook_is_torn.png",
    "SP-PRO-06": "opening/OPN-11_opening_11_the_town_goes_blank.png" };
  for (const [id, f] of Object.entries(REUSE)) if (!MOMENTS[id] && has(f)) MOMENTS[id] = f;
  let current = null;
  TB.moment = function (id, fx) {
    if (current) { TB.pop(current); current = null; }
    if (!id || !MOMENTS[id]) return Promise.resolve(false);
    const url = A + MOMENTS[id];
    return TB.preload([url]).then(() => {
      const im = TB.img(url); if (!im) return false;
      const sc = {
        t: 0, full: true,
        update(dt) {
          this.t += dt;
          // nothing on top for a moment (the scene moved on): step aside so the map shows again
          if (TB.top() === this) { this.idle = (this.idle || 0) + dt; if (this.idle > 0.3) { TB.pop(this); if (current === this) current = null; } } else this.idle = 0;
        },
        draw() {
          const t = this.t, z = 1.06 - Math.min(1, t / 6) * 0.06;
          const sh = fx === "shake" && t < 0.6 ? Math.sin(t * 90) * 18 * (1 - t / 0.6) : 0;
          ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
          ctx.drawImage(im, (W - W * z) / 2 + sh, (H - H * z) / 2, W * z, H * z);
          const fl = fx === "flash" || fx === "shake" ? Math.max(0, 1 - t / 0.35) : Math.max(0, 1 - t / 0.5) * 0.6;
          if (fl > 0) { ctx.fillStyle = (fx ? "rgba(255,255,255," : "rgba(10,5,15,") + fl + ")"; ctx.fillRect(0, 0, W, H); }
        },
        key() {},
      };
      current = sc;
      // sit under whatever is on top (the dialogue box comes next)
      TB.push(sc);
      return true;
    });
  };
  TB.momentArt = (id) => (MOMENTS[id] ? TB.img(A + MOMENTS[id]) : null);

  // ---------- hook everything up once the maps exist ----------
  TB.artInit = function () {
    for (const [id, m] of Object.entries(TB.MAPS || {})) {
      const realm = PRO_MAPS.has(id) ? "PRO" : ({ Capeworth: "CAP", Toonvale: "TOO", Pantheos: "PAN", "Respawn Reach": "RES", Hollowmere: "HOL" })[m.realm] || "SAK";
      m.artKit = m.deepKit || ("TILE-" + realm + (realm === "HOL" ? "-KIT" : "") + (m.indoor ? "-INT" : "") + "-01");
      if (m.indoor && !m.noDecor) dressRoom(id, m);
      for (const b of m.buildings || []) { const a = BLD[id + "|" + b.label]; if (a) b.art = a; }
      const list = Array.isArray(m.npcs) ? m.npcs : [];
      for (const n of list) if (NPC[n.id]) n.look = dress(n.look, NPC[n.id]);
      if (m.extra && Array.isArray(m.extra.npcs)) for (const n of m.extra.npcs) if (NPC[n.id]) n.look = dress(n.look, NPC[n.id]);
    }
    for (const [k, ref] of Object.entries(LOOK_ART)) if (TB.LOOKS[k]) Object.assign(TB.LOOKS[k], dress({}, ref));
  };
  TB.artInit();

  // every art file a map draws: its tile kit, buildings, people and the small object sheets.
  // world.js waits for these before showing the map, so the drawn stand-ins never flash first (owner 2026-12-03).
  const OBJECT_FILES = [...HAVE].filter((f) => f.startsWith("objects/")).map((f) => A + f);
  TB.mapArtUrls = function (m) {
    if (!m) return [];
    const out = OBJECT_FILES.slice();
    if (m.artKit && has("tiles/" + m.artKit + ".png")) out.push(A + "tiles/" + m.artKit + ".png");
    for (const b of m.buildings || []) { const f = b.art && byId("buildings/", b.art); if (f) out.push(A + f); }
    const people = (Array.isArray(m.npcs) ? m.npcs : []).concat(m.extra && Array.isArray(m.extra.npcs) ? m.extra.npcs : []);
    for (const n of people) if (n.look && n.look.sheet) out.push(n.look.sheet);
    return out;
  };
})(window.TB);
