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
  };
  const CELL = {};
  for (const [k, list] of Object.entries(KITS)) { CELL[k] = {}; list.forEach((c, i) => { CELL[k][c] = i; }); }
  const PRO_MAPS = new Set(["village", "bakery", "lab", "pv_inn", "pv_shop"]);
  // chars with no cell of their own: draw this cell instead (objects are drawn on top by the map)
  const UNDER = { R: ".", Y: ".", G: "K", q: "=", "#": "s", s: "#", m: "F", P: "F", O: "W", h: '"' };
  function hash(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

  TB.artTile = function (ch, px, py, tx, ty, m, time) {
    const kit = m.artKit; if (!kit) return false;
    const im = img("tiles/" + kit + ".png"); if (!im) return false;
    const cells = CELL[kit], h = hash(tx, ty);
    let key = ch;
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
    const cs = im.naturalWidth / 4;
    ctx.drawImage(im, (i % 4) * cs, Math.floor(i / 4) * cs, cs, cs, px, py, T, T);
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
  };
  TB.artBuilding = function (b, x, y) {
    const im = b.art && img("buildings/" + b.art + ".png"); if (!im) return false;
    ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.fillRect(x + 8, y + 12, b.w * T, b.h * T);
    ctx.drawImage(im, x, y, b.w * T, b.h * T);
    return true;
  };
  const OBJ = { gate: "BLD-PRO-08_rift_gate", torii: "BLD-SAK-07_rift_gate_torii", well: "OBJ-SAK-01_village_well",
    scarecrow: "OBJ-SAK-02_scarecrow", case: "OBJ-PRO-01_lab_display_case" };
  // draw an object w tiles wide, h tiles tall, standing on the bottom of the tile at (px, py)
  TB.artObject = function (kind, px, py, w, h) {
    const im = img("objects/" + OBJ[kind] + ".png"); if (!im) return false;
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
  };
  const LOOK_ART = { grunt: "PRO/NPC-PRO-008", kage: "SAK/NPC-SAK-001", professor: "PRO/NPC-PRO-003", grandpa: "PRO/NPC-PRO-002",
    sage: "PRO/NPC-PRO-001", hayate: "SAK/NPC-SAK-002", taro: "SAK/NPC-SAK-007" };
  // speaker name in the text box -> portrait
  const SPEAKER = { GRANDPA: "PRO/NPC-PRO-002", PROFESSOR: "PRO/NPC-PRO-003", SAGE: "PRO/NPC-PRO-001", RORY: null, PIP: "PRO/NPC-PRO-021",
    "MRS. BRAMBLE": "PRO/NPC-PRO-012", "NURSE COMFORT": "PRO/NPC-PRO-016", DOT: "PRO/NPC-PRO-015", "REDACTOR GRUNT": "PRO/NPC-PRO-008",
    GRUNT: "PRO/NPC-PRO-008", "GRUNT A": "PRO/NPC-PRO-008", "GRUNT B": "PRO/NPC-PRO-008", KAGE: "SAK/NPC-SAK-001", HAYATE: "SAK/NPC-SAK-002",
    TARO: "SAK/NPC-SAK-007", "GRANDMA FUMIKO": "SAK/NPC-SAK-009", DAISUKE: "SAK/NPC-SAK-023", "GRANNY INE": "SAK/NPC-SAK-031",
    NUIKO: "SAK/NPC-SAK-056", "GATE KEEPER RYO": "SAK/NPC-SAK-057", "STONEKEEPER MOCHIZUKI": "SAK/NPC-SAK-060", "INNKEEPER HANA": "SAK/NPC-SAK-066",
    "CLERK KENJI": "SAK/NPC-SAK-101", "TRADE KID MIO": "SAK/NPC-SAK-102", "TIP-GIVER EMI": "SAK/NPC-SAK-103", "OLD MAN GENJI": "SAK/NPC-SAK-104",
    "FARMER ISAMU": "SAK/NPC-SAK-105", "MRS. ISAMU": "SAK/NPC-SAK-106", "VILLAGER SORA": "SAK/NPC-SAK-122", "VILLAGER TOMO": "SAK/NPC-SAK-123",
    "NOODLE FAN": "SAK/NPC-SAK-124", MOMO: "SAK/NPC-SAK-112",
    "RIN": "SAK/NPC-SAK-003", "CAPTAIN RIN": "SAK/NPC-SAK-003", "MASTER OBORO": "SAK/NPC-SAK-010", "EXAMINER GANTETSU": "SAK/NPC-SAK-015", "PIPI KUROGANE": "SAK/NPC-SAK-016", "CAFÉ OWNER KUMO": "SAK/NPC-SAK-020", "ACE PILOT SHIDEN": "SAK/NPC-SAK-035", "SUZU": "SAK/NPC-SAK-040", "FOREMAN DULL": "SAK/NPC-SAK-041", "OLD TETSU": "SAK/NPC-SAK-050", "KENTA": "SAK/NPC-SAK-064", "PRINCIPAL HOSHI": "SAK/NPC-SAK-065", "MECHANIC MIKA": "SAK/NPC-SAK-067", "NOODLE STALL HIROSHI": "SAK/NPC-SAK-069", "GOSSIP AUNTIE RIE": "SAK/NPC-SAK-073", "ARCADE KID YUTO": "SAK/NPC-SAK-082", "SALARYMAN TAKASHI": "SAK/NPC-SAK-084", "MONORAIL CONDUCTOR AYAKO": "SAK/NPC-SAK-086", "INN NURSE MAYU": "SAK/NPC-SAK-087", "NINJA HAYATO": "SAK/NPC-SAK-126", "LOST HIKER": "SAK/NPC-SAK-127", "NINJA GRANDPA TOBI": "SAK/NPC-SAK-128", "NINJA RIKO": "SAK/NPC-SAK-129", "TIP-GIVER DAIKI": "SAK/NPC-SAK-130", "MECHA CADET NORI": "SAK/NPC-SAK-131", "MECHA CADET NORIKO": "SAK/NPC-SAK-132", "INK SHOP OWNER JUN": "SAK/NPC-SAK-133", "NOODLE COOK HANAE": "SAK/NPC-SAK-134", "NIGHT-OWL POET": "SAK/NPC-SAK-135", "ANNOUNCER SUMI": "SAK/NPC-SAK-136", "CAMERA OPERATOR KEN": "SAK/NPC-SAK-137", "MRS. AOKI": "SAK/NPC-SAK-138", "KID REN": "SAK/NPC-SAK-139", "GAMER SHIRO-KUN": "SAK/NPC-SAK-140", "PRIZE CLERK": "SAK/NPC-SAK-141", "BALLER JUNPEI": "SAK/NPC-SAK-142", "BENCH KID": "SAK/NPC-SAK-143", "COMMUTER HIDEO": "SAK/NPC-SAK-144", "STUDENT MEGU": "SAK/NPC-SAK-145", "OFF-DUTY PILOT KAI": "SAK/NPC-SAK-146", "MECHANIC GONTA": "SAK/NPC-SAK-147", "ENGINEER SAYA": "SAK/NPC-SAK-148", "FAN CLUB PRESIDENT AI": "SAK/NPC-SAK-149", "JANITOR GORO": "SAK/NPC-SAK-150", "IDOL TRAINEE RUI": "SAK/NPC-SAK-151", "SLEEPY STUDENT TOMO": "SAK/NPC-SAK-152", "GUITARIST NAO": "SAK/NPC-SAK-153", "TEA CLUB PRESIDENT KANOKO": "SAK/NPC-SAK-154", "DANCER RIKO": "SAK/NPC-SAK-155", "DANCER SUZUNE": "SAK/NPC-SAK-156", "STAGE MANAGER TAKU": "SAK/NPC-SAK-157", "BOOKWORM KID": "SAK/NPC-SAK-158", "VOLLEYBALL ROOKIE": "SAK/NPC-SAK-159", "STARLIGHT SQUAD MEMBER": "SAK/NPC-SAK-160", "KURO": "SAK/NPC-SAK-004", "KURO THE RONIN": "SAK/NPC-SAK-004", "SORA": "SAK/NPC-SAK-042", "CAPTAIN NANAMI": "SAK/NPC-SAK-043", "BOUNTY BROKER GINKO": "SAK/NPC-SAK-021", "POSTMISTRESS KAEDE": "SAK/NPC-SAK-036", "BATH KEEPER OYU": "SAK/NPC-SAK-034", "GRANDMA KIKU": "SAK/NPC-SAK-029", "SWORDSMITH KANETSUGU": "SAK/NPC-SAK-030", "RONIN ELDER SAKON": "SAK/NPC-SAK-019", "GARDENER HIMARI": "SAK/NPC-SAK-017", "SWORDMASTER ITTO": "SAK/NPC-SAK-028", "GRANDMA TSUKI": "SAK/NPC-SAK-051", "DUNGEON CHEF MOGU": "SAK/NPC-SAK-061", "SPIRIT KID NANASHI": "SAK/NPC-SAK-048", "SHRINE KEEPER YUKO": "SAK/NPC-SAK-063", "LANTERN MAKER HIDE": "SAK/NPC-SAK-083", "FISHERWOMAN KIMI": "SAK/NPC-SAK-161", "OLD CAPTAIN SHIRO": "SAK/NPC-SAK-162", "SEAGULL-WATCHER BEN": "SAK/NPC-SAK-163", "SWIMMER MINA": "SAK/NPC-SAK-164", "SURF COOK HAJIME": "SAK/NPC-SAK-165", "SPELUNKER MEG": "SAK/NPC-SAK-166", "INN NURSE KAI": "SAK/NPC-SAK-167", "INK SHOP OWNER TAMA": "SAK/NPC-SAK-168", "HARBOR MASTER JO": "SAK/NPC-SAK-169", "DECKHAND TORA": "SAK/NPC-SAK-170", "HIKER OKI": "SAK/NPC-SAK-171", "TUNNEL DELVER RIKU": "SAK/NPC-SAK-172", "CAVE DIVER KAITO": "SAK/NPC-SAK-173", "MINER SHIZUKA": "SAK/NPC-SAK-174", "INN NURSE AYA": "SAK/NPC-SAK-175", "INK SHOP OWNER BUNTA": "SAK/NPC-SAK-176", "TEA HOUSE OWNER CHIYO": "SAK/NPC-SAK-177", "STORYTELLER BOY JUN": "SAK/NPC-SAK-178", "RONIN DAIGO": "SAK/NPC-SAK-179", "LANTERN KID": "SAK/NPC-SAK-180", "SHRINE ACOLYTE HOTARU": "SAK/NPC-SAK-181", "WANDERING RONIN JUBEI": "SAK/NPC-SAK-182", "FACELESS GUEST": "SAK/NPC-SAK-183", "CASTLE GUARD BOKU": "SAK/NPC-SAK-075", "FAN CLUB KID POCHI": "SAK/NPC-SAK-049", "TOWNSPERSON": "SAK/NPC-SAK-184", "POND KEEPER": "SAK/NPC-SAK-185", "INN NURSE CHIHARU": "SAK/NPC-SAK-186", "QUARTERMASTER BUNZO": "SAK/NPC-SAK-187", "MOCHI MAKER FUKU": "SAK/NPC-SAK-188", "SHOGUN AKARI": "SAK/NPC-SAK-006", "AKARI": "SAK/NPC-SAK-006", "COURT POET HARUKI": "SAK/NPC-SAK-089", "HEAD CHEF NOBU": "SAK/NPC-SAK-071", "ARMOR POLISHER KENZO": "SAK/NPC-SAK-189", "CASTLE GUARD": "SAK/NPC-SAK-190", "DOJO STUDENT KEN": "SAK/NPC-SAK-191", "DOJO STUDENT AYA": "SAK/NPC-SAK-192", "OLD SENSEI GORO": "SAK/NPC-SAK-193", "NINJA RIKO": "SAK/NPC-SAK-194", "DRIFT KID KAZE": "SAK/NPC-SAK-195", "WEARY CLIMBER": "SAK/NPC-SAK-196", "TOFU MAKER BUNJI": "SAK/NPC-SAK-058", "CLIMBING GUARD MARU": "SAK/NPC-SAK-197", "MOUNTAIN MONK SEIJI": "SAK/NPC-SAK-198", "CLIMBER NAO": "SAK/NPC-SAK-199", "GRUNT PIP": "SAK/NPC-SAK-078", "GRUNT MOTT": "SAK/NPC-SAK-079", "GRUNT TWINS ANA & BO": "SAK/NPC-SAK-080", "ADMIN KAGE": "SAK/NPC-SAK-001", LEXA: "PRO/NPC-PRO-005", "MIRA": "SAK/NPC-SAK-005", "MIRA STARLIGHT": "SAK/NPC-SAK-005", "MIRA (singing)": "SAK/NPC-SAK-005", "VICE PRINCIPAL KIRIN": "SAK/NPC-SAK-022", "VOICE COACH HIBIKI": "SAK/NPC-SAK-032", "VOLLEYBALL CAPTAIN TAKANE": "SAK/NPC-SAK-037", "IDOL CLUB PRESIDENT UTAKO": "SAK/NPC-SAK-038", "STATS CLUB PRESIDENT KAZUHA": "SAK/NPC-SAK-047", "TRANSFER STUDENT YUKI": "SAK/NPC-SAK-070", "CLASS REP SATO": "SAK/NPC-SAK-074",
    "ADMIN NULL": "CAP/NPC-CAP-001", "QUEEN MAYHEM": "CAP/NPC-CAP-002", "CAPTAIN VALOR": "CAP/NPC-CAP-003", "CAPTAIN VALOR (behind the door)": "CAP/NPC-CAP-003", "THE NIGHTJAR": "CAP/NPC-CAP-004", "DR. VOLTA": "CAP/NPC-CAP-005", "DR. VOLTA (loudspeaker)": "CAP/NPC-CAP-005", "COMMISSIONER STEELE": "CAP/NPC-CAP-006", "COMMISSIONER STEELE (Pageturner)": "CAP/NPC-CAP-006", "DASH DAWSON": "CAP/NPC-CAP-008", "GUS PANELLI": "CAP/NPC-CAP-009", "OFFICER BREE BRIGHTLY": "CAP/NPC-CAP-010", "DOME TRAINER OFFICER BREE": "CAP/NPC-CAP-010", "ROBBIE ROOK": "CAP/NPC-CAP-011", "CURATOR OPAL GLINT": "CAP/NPC-CAP-012", "REDACTOR GRUNT GARY": "CAP/NPC-CAP-016", "THE GREAT FANFARE": "CAP/NPC-CAP-018", "BAKER BENEDETTA": "CAP/NPC-CAP-021", "INTERN OHMAR": "CAP/NPC-CAP-047", "SWAP-SHOP SALLY": "CAP/NPC-CAP-048", "INSPECTOR GREY": "CAP/NPC-CAP-052", "MR. MONEYBAGS": "CAP/NPC-CAP-054", "PROFESSOR PONDER": "CAP/NPC-CAP-055", "PARKING ATTENDANT DOT": "CAP/NPC-CAP-100", "ROOKIE HERO MAX": "CAP/NPC-CAP-101", "SIDEKICK SUE": "CAP/NPC-CAP-102", "BILLBOARD PAINTER LOU": "CAP/NPC-CAP-103", "NIGHT-SHIFT COP RITA": "CAP/NPC-CAP-104", "KID FAN TOMMY": "CAP/NPC-CAP-105", "JOGGER JO": "CAP/NPC-CAP-106", "NURSE PATCH": "CAP/NPC-CAP-107", "PENNY": "CAP/NPC-CAP-108", "MR. CHATTERLY": "CAP/NPC-CAP-109", "MRS. FITZGERALD": "CAP/NPC-CAP-110", "EDITOR": "CAP/NPC-CAP-111", "GAZETTE EDITOR": "CAP/NPC-CAP-111", "RECEPTIONIST": "CAP/NPC-CAP-112", "CADET JUNE": "CAP/NPC-CAP-113", "CADET MARCUS": "CAP/NPC-CAP-114", "DOME CADET": "CAP/NPC-CAP-115", "FAN": "CAP/NPC-CAP-116", "YOUNGSTER KEVIN": "CAP/NPC-CAP-117", "COSPLAYER JUNE": "CAP/NPC-CAP-118", "RIVER FISHER TY": "CAP/NPC-CAP-119", "MAIL CARRIER MO": "CAP/NPC-CAP-120", "CHEF KWAN": "CAP/NPC-CAP-121", "STREET MUSICIAN SAX SANCHEZ": "CAP/NPC-CAP-122", "SAX SANCHEZ": "CAP/NPC-CAP-122", "NEWSIE LIL' PETE": "CAP/NPC-CAP-123", "ROSA": "CAP/NPC-CAP-124", "MRS. GUBBINS": "CAP/NPC-CAP-125", "PICKPOCKET KAT": "CAP/NPC-CAP-126", "BOUNCER BRUNO": "CAP/NPC-CAP-127", "NURSE MONA": "CAP/NPC-CAP-128", "MR. INKWELL": "CAP/NPC-CAP-129", "MR. FUMBLE": "CAP/NPC-CAP-130", "MRS. PRUITT": "CAP/NPC-CAP-131", "ROOFTOP RUNNER DEX": "CAP/NPC-CAP-132", "WANNABE VILLAIN MORT": "CAP/NPC-CAP-133", "PARKOUR PAIGE": "CAP/NPC-CAP-134", "WINDOW WASHER WALT": "CAP/NPC-CAP-135", "LAB ASSISTANT NEWT": "CAP/NPC-CAP-136", "LAB ASSISTANT VOLTAIRE": "CAP/NPC-CAP-137", "LAB ASSISTANT HERTZ": "CAP/NPC-CAP-138", "DR. QUARK": "CAP/NPC-CAP-139", "BOLT-E": "CAP/NPC-CAP-140", "ADA-MAE": "CAP/NPC-CAP-141", "PROFESSOR FIZZ": "CAP/NPC-CAP-142", "NURSE AMPERE": "CAP/NPC-CAP-143", "CLERK NILS": "CAP/NPC-CAP-144", "MAX THRUST": "CAP/NPC-CAP-145", "TEST PILOT MAX THRUST": "CAP/NPC-CAP-145", "LAB ASSISTANT IGOR-NOT-THAT-IGOR": "CAP/NPC-CAP-146", "INTERN PRIYA": "CAP/NPC-CAP-147", "BIG LOU": "CAP/NPC-CAP-148", "DOCK WORKER BENNY": "CAP/NPC-CAP-149", "OLD SALT SAL": "CAP/NPC-CAP-150", "CAPTAIN RUTH": "CAP/NPC-CAP-151", "MILO": "CAP/NPC-CAP-152", "SAILOR GRETA": "CAP/NPC-CAP-153", "SCIENTIST HANK": "CAP/NPC-CAP-154", "NURSE MARINA": "CAP/NPC-CAP-155", "HARBOR MASTER INES": "CAP/NPC-CAP-156", "MADAME WHISPER": "CAP/NPC-CAP-157", "ACADEMY STUDENT LULU": "CAP/NPC-CAP-158", "ACADEMY STUDENT VEX": "CAP/NPC-CAP-159", "PEMBERTON": "CAP/NPC-CAP-160", "ACADEMY STUDENT BRICK": "CAP/NPC-CAP-161", "ACADEMY STUDENT": "CAP/NPC-CAP-161", "ACADEMY STUDENT CLARICE": "CAP/NPC-CAP-162", "REFORMED JESTER JAX": "CAP/NPC-CAP-163", "REFORMED SAFECRACKER LOLA": "CAP/NPC-CAP-164", "HEAD PREFECT GEMMA": "CAP/NPC-CAP-165", "NURSE VILLAINELLE": "CAP/NPC-CAP-166", "SNIDELY JR.": "CAP/NPC-CAP-167", "MR. MOPSWORTH": "CAP/NPC-CAP-168",
    "ADMIN SMUDGE": "TOO/NPC-TOO-001", "SMUDGE": "TOO/NPC-TOO-001", "PROFESSOR WACKOFF": "TOO/NPC-TOO-002", "MAYOR GIGGLESWORTH": "TOO/NPC-TOO-003", "MADAME MYSTERY": "TOO/NPC-TOO-004", "CAPTAIN BARNACLE": "TOO/NPC-TOO-005", "DIRECTOR REEL": "TOO/NPC-TOO-006", "GAGSMITH GERTIE": "TOO/NPC-TOO-007", "NANA NIB": "TOO/NPC-TOO-009", "PIP NEWSREEL": "TOO/NPC-TOO-010", "PIP NEWSREEL (in a tiny submarine)": "TOO/NPC-TOO-010", "SHELBY CLUE": "TOO/NPC-TOO-016", "FLICKER": "TOO/NPC-TOO-017", "POSTMASTER PARCEL PETE": "TOO/NPC-TOO-028", "MERCH MARLA": "TOO/NPC-TOO-034", "SHEETSWORTH": "TOO/NPC-TOO-035", "CORNELIUS COINSWORTH": "TOO/NPC-TOO-040", "PROJECTIONIST PETE": "TOO/NPC-TOO-100", "VAUDEVILLE KID VERA": "TOO/NPC-TOO-101", "HOBO HOPS": "TOO/NPC-TOO-102", "PIE-THROWER PERCY": "TOO/NPC-TOO-103", "SILENT SAM": "TOO/NPC-TOO-104", "TINY TIMMY TOOT": "TOO/NPC-TOO-105", "GOSSIP GRETA": "TOO/NPC-TOO-106", "TIP-GIVER TESS": "TOO/NPC-TOO-107", "NURSE BELLE": "TOO/NPC-TOO-109", "HANK": "TOO/NPC-TOO-110", "CLERK SPINDLE": "TOO/NPC-TOO-111", "THE WHISTLING MILKMAN": "TOO/NPC-TOO-112", "EDITOR FLICKER": "TOO/NPC-TOO-113", "OLD MAN CRANK": "TOO/NPC-TOO-114", "FIREFIGHTER SMOKEY": "TOO/NPC-TOO-115", "BAND USHER": "TOO/NPC-TOO-116", "TUBA PLAYER TOOTS": "TOO/NPC-TOO-117", "FIRE CHIEF BELLOWS": "TOO/NPC-TOO-118", "BANDLEADER BOB": "TOO/NPC-TOO-119", "TREE HUGGER TRUDY": "TOO/NPC-TOO-120", "BUGLE BOY BENNY": "TOO/NPC-TOO-121", "UNICYCLIST UMA": "TOO/NPC-TOO-122", "LUMBERJACK LEFTY": "TOO/NPC-TOO-123", "FILM BUFF FELIX": "TOO/NPC-TOO-124", "PAINTER'S APPRENTICE PIA": "TOO/NPC-TOO-125", "NURSE PRISM": "TOO/NPC-TOO-127", "KELLY": "TOO/NPC-TOO-128", "FOLEY FRAN": "TOO/NPC-TOO-130", "MR. HUE": "TOO/NPC-TOO-131", "GRANNY TINT": "TOO/NPC-TOO-132", "GRIT McGUFFIN": "TOO/NPC-TOO-133", "COWPOKE CODY": "TOO/NPC-TOO-134", "STUNT RIDER ROSA": "TOO/NPC-TOO-135", "PROSPECTOR HATTIE": "TOO/NPC-TOO-136", "PAINTER PAM": "TOO/NPC-TOO-137", "WACKO INTERN DOT": "TOO/NPC-TOO-139", "NURSE CLIFFORD": "TOO/NPC-TOO-140", "SLIM": "TOO/NPC-TOO-141", "OLD LADY GALE": "TOO/NPC-TOO-142", "HANK HANGWELL": "TOO/NPC-TOO-143", "WACKO TESTER": "TOO/NPC-TOO-144", "SAFETY INSPECTOR SPRINGS": "TOO/NPC-TOO-145", "ROCKET RIDER RITA": "TOO/NPC-TOO-146", "HEAD TESTER DUD": "TOO/NPC-TOO-147", "REDACTOR GRUNT BRENDA": "TOO/NPC-TOO-148", "REDACTOR GRUNT CHUCK": "TOO/NPC-TOO-149", "SNORKELER SID": "TOO/NPC-TOO-150", "PEARL DIVER PEARL": "TOO/NPC-TOO-151", "JELLYFISH JOCKEY JO": "TOO/NPC-TOO-152", "KELP FARMER KIP": "TOO/NPC-TOO-153", "CORAL KID": "TOO/NPC-TOO-154", "SAILOR MABEL": "TOO/NPC-TOO-155", "NURSE CORALINE": "TOO/NPC-TOO-156", "MR. KRILL": "TOO/NPC-TOO-157", "COACH SUDS": "TOO/NPC-TOO-158", "MRS. CONCH": "TOO/NPC-TOO-159", "DECKHAND DORY-NOT-THAT-ONE": "TOO/NPC-TOO-161", "LIFEGUARD LULU": "TOO/NPC-TOO-162", "FIRST MATE FINNEGAN": "TOO/NPC-TOO-163", "PINEAPPLE PERCY": "TOO/NPC-TOO-164", "OWL WATCHER OLIVE": "TOO/NPC-TOO-165", "GHOST TOUR GUIDE GWEN": "TOO/NPC-TOO-166", "FOGGY FRED": "TOO/NPC-TOO-167", "LANKY": "TOO/NPC-TOO-168", "JUMPY KID": "TOO/NPC-TOO-169", "NURSE HOLLOWAY": "TOO/NPC-TOO-170", "SHOPKEEPER MOSS": "TOO/NPC-TOO-171", "GIFT SHOP LADY": "TOO/NPC-TOO-172", "REAL ESTATE AGENT": "TOO/NPC-TOO-173", "THE BUTLER": "TOO/NPC-TOO-174", "GROUNDSKEEPER GRUMBLE": "TOO/NPC-TOO-175", "GHOST-HUNTER GIGI": "TOO/NPC-TOO-176", "PENCIL IN A GOLF CART": "TOO/NPC-TOO-177", "STUNT DOUBLE DEX": "TOO/NPC-TOO-178", "VOICE ACTOR VIV": "TOO/NPC-TOO-179", "PROP MASTER PAULIE": "TOO/NPC-TOO-180", "NURSE STORYBOARD": "TOO/NPC-TOO-181", "FILM EDITOR": "TOO/NPC-TOO-182" };
  const DIRS = { PRO: "npcs/prologue/", SAK: "npcs/sakuraden/", CAP: "npcs/capeworth/", TOO: "npcs/toonvale/", PAN: "npcs/pantheos/" };
  function files(ref) {
    if (!ref) return null;
    const [realm, id] = ref.split("/"), dir = DIRS[realm];
    const find = (suffix) => { const pre = dir + id + suffix; for (const f of HAVE) if (f.startsWith(pre)) return f; return null; };
    const out = { sheetArt: find("-W_"), portraitArt: find("-P_"), battleArt: find("-B_") };
    return out.sheetArt || out.portraitArt || out.battleArt ? out : null;
  }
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
    const im = TB.img(look.sheet); if (!im) return false;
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
  TB.drawPortrait = function (speaker, x, y, size) {
    const im = TB.portraitFor(speaker); if (!im) return false;
    const n = Math.max(1, Math.round(im.naturalWidth / im.naturalHeight)); // expression sheets: use the first face
    const sw = im.naturalWidth / n;
    TB.rr(x - 6, y - 6, size + 12, size + 12, 22, "#fffaf2", "#3a2a48", 6);
    ctx.drawImage(im, 0, 0, sw, im.naturalHeight, x, y, size, size);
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
      const realm = PRO_MAPS.has(id) ? "PRO" : ({ Capeworth: "CAP", Toonvale: "TOO", Pantheos: "PAN" })[m.realm] || "SAK";
      m.artKit = "TILE-" + realm + (m.indoor ? "-INT" : "") + "-01";
      for (const b of m.buildings || []) { const a = BLD[id + "|" + b.label]; if (a) b.art = a; }
      const list = Array.isArray(m.npcs) ? m.npcs : [];
      for (const n of list) if (NPC[n.id]) n.look = dress(n.look, NPC[n.id]);
      if (m.extra && Array.isArray(m.extra.npcs)) for (const n of m.extra.npcs) if (NPC[n.id]) n.look = dress(n.look, NPC[n.id]);
    }
    for (const [k, ref] of Object.entries(LOOK_ART)) if (TB.LOOKS[k]) Object.assign(TB.LOOKS[k], dress({}, ref));
  };
  TB.artInit();
})(window.TB);
