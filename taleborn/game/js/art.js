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
    "RIN": "SAK/NPC-SAK-003", "CAPTAIN RIN": "SAK/NPC-SAK-003", "MASTER OBORO": "SAK/NPC-SAK-010", "EXAMINER GANTETSU": "SAK/NPC-SAK-015", "PIPI KUROGANE": "SAK/NPC-SAK-016", "CAFÉ OWNER KUMO": "SAK/NPC-SAK-020", "ACE PILOT SHIDEN": "SAK/NPC-SAK-035", "SUZU": "SAK/NPC-SAK-040", "FOREMAN DULL": "SAK/NPC-SAK-041", "OLD TETSU": "SAK/NPC-SAK-050", "KENTA": "SAK/NPC-SAK-064", "PRINCIPAL HOSHI": "SAK/NPC-SAK-065", "MECHANIC MIKA": "SAK/NPC-SAK-067", "NOODLE STALL HIROSHI": "SAK/NPC-SAK-069", "GOSSIP AUNTIE RIE": "SAK/NPC-SAK-073", "ARCADE KID YUTO": "SAK/NPC-SAK-082", "SALARYMAN TAKASHI": "SAK/NPC-SAK-084", "MONORAIL CONDUCTOR AYAKO": "SAK/NPC-SAK-086", "INN NURSE MAYU": "SAK/NPC-SAK-087", "NINJA HAYATO": "SAK/NPC-SAK-126", "LOST HIKER": "SAK/NPC-SAK-127", "NINJA GRANDPA TOBI": "SAK/NPC-SAK-128", "NINJA RIKO": "SAK/NPC-SAK-129", "TIP-GIVER DAIKI": "SAK/NPC-SAK-130", "MECHA CADET NORI": "SAK/NPC-SAK-131", "MECHA CADET NORIKO": "SAK/NPC-SAK-132", "INK SHOP OWNER JUN": "SAK/NPC-SAK-133", "NOODLE COOK HANAE": "SAK/NPC-SAK-134", "NIGHT-OWL POET": "SAK/NPC-SAK-135", "ANNOUNCER SUMI": "SAK/NPC-SAK-136", "CAMERA OPERATOR KEN": "SAK/NPC-SAK-137", "MRS. AOKI": "SAK/NPC-SAK-138", "KID REN": "SAK/NPC-SAK-139", "GAMER SHIRO-KUN": "SAK/NPC-SAK-140", "PRIZE CLERK": "SAK/NPC-SAK-141", "BALLER JUNPEI": "SAK/NPC-SAK-142", "BENCH KID": "SAK/NPC-SAK-143", "COMMUTER HIDEO": "SAK/NPC-SAK-144", "STUDENT MEGU": "SAK/NPC-SAK-145", "OFF-DUTY PILOT KAI": "SAK/NPC-SAK-146", "MECHANIC GONTA": "SAK/NPC-SAK-147", "ENGINEER SAYA": "SAK/NPC-SAK-148", "FAN CLUB PRESIDENT AI": "SAK/NPC-SAK-149", "JANITOR GORO": "SAK/NPC-SAK-150", "IDOL TRAINEE RUI": "SAK/NPC-SAK-151", "SLEEPY STUDENT TOMO": "SAK/NPC-SAK-152", "GUITARIST NAO": "SAK/NPC-SAK-153", "TEA CLUB PRESIDENT KANOKO": "SAK/NPC-SAK-154", "DANCER RIKO": "SAK/NPC-SAK-155", "DANCER SUZUNE": "SAK/NPC-SAK-156", "STAGE MANAGER TAKU": "SAK/NPC-SAK-157", "BOOKWORM KID": "SAK/NPC-SAK-158", "VOLLEYBALL ROOKIE": "SAK/NPC-SAK-159", "STARLIGHT SQUAD MEMBER": "SAK/NPC-SAK-160", "KURO": "SAK/NPC-SAK-004", "KURO THE RONIN": "SAK/NPC-SAK-004", "SORA": "SAK/NPC-SAK-042", "CAPTAIN NANAMI": "SAK/NPC-SAK-043", "BOUNTY BROKER GINKO": "SAK/NPC-SAK-021", "POSTMISTRESS KAEDE": "SAK/NPC-SAK-036", "BATH KEEPER OYU": "SAK/NPC-SAK-034", "GRANDMA KIKU": "SAK/NPC-SAK-029", "SWORDSMITH KANETSUGU": "SAK/NPC-SAK-030", "RONIN ELDER SAKON": "SAK/NPC-SAK-019", "GARDENER HIMARI": "SAK/NPC-SAK-017", "SWORDMASTER ITTO": "SAK/NPC-SAK-028", "GRANDMA TSUKI": "SAK/NPC-SAK-051", "DUNGEON CHEF MOGU": "SAK/NPC-SAK-061", "SPIRIT KID NANASHI": "SAK/NPC-SAK-048", "SHRINE KEEPER YUKO": "SAK/NPC-SAK-063", "LANTERN MAKER HIDE": "SAK/NPC-SAK-083", "FISHERWOMAN KIMI": "SAK/NPC-SAK-161", "OLD CAPTAIN SHIRO": "SAK/NPC-SAK-162", "SEAGULL-WATCHER BEN": "SAK/NPC-SAK-163", "SWIMMER MINA": "SAK/NPC-SAK-164", "SURF COOK HAJIME": "SAK/NPC-SAK-165", "SPELUNKER MEG": "SAK/NPC-SAK-166", "INN NURSE KAI": "SAK/NPC-SAK-167", "INK SHOP OWNER TAMA": "SAK/NPC-SAK-168", "HARBOR MASTER JO": "SAK/NPC-SAK-169", "DECKHAND TORA": "SAK/NPC-SAK-170", "HIKER OKI": "SAK/NPC-SAK-171", "TUNNEL DELVER RIKU": "SAK/NPC-SAK-172", "CAVE DIVER KAITO": "SAK/NPC-SAK-173", "MINER SHIZUKA": "SAK/NPC-SAK-174", "INN NURSE AYA": "SAK/NPC-SAK-175", "INK SHOP OWNER BUNTA": "SAK/NPC-SAK-176", "TEA HOUSE OWNER CHIYO": "SAK/NPC-SAK-177", "STORYTELLER BOY JUN": "SAK/NPC-SAK-178", "RONIN DAIGO": "SAK/NPC-SAK-179", "LANTERN KID": "SAK/NPC-SAK-180", "SHRINE ACOLYTE HOTARU": "SAK/NPC-SAK-181", "WANDERING RONIN JUBEI": "SAK/NPC-SAK-182", "FACELESS GUEST": "SAK/NPC-SAK-183", "CASTLE GUARD BOKU": "SAK/NPC-SAK-075", "FAN CLUB KID POCHI": "SAK/NPC-SAK-049", "TOWNSPERSON": "SAK/NPC-SAK-184", "POND KEEPER": "SAK/NPC-SAK-185", "INN NURSE CHIHARU": "SAK/NPC-SAK-186", "QUARTERMASTER BUNZO": "SAK/NPC-SAK-187", "MOCHI MAKER FUKU": "SAK/NPC-SAK-188", "SHOGUN AKARI": "SAK/NPC-SAK-006", "AKARI": "SAK/NPC-SAK-006", "COURT POET HARUKI": "SAK/NPC-SAK-089", "HEAD CHEF NOBU": "SAK/NPC-SAK-071", "ARMOR POLISHER KENZO": "SAK/NPC-SAK-189", "CASTLE GUARD": "SAK/NPC-SAK-190", "DOJO STUDENT KEN": "SAK/NPC-SAK-191", "DOJO STUDENT AYA": "SAK/NPC-SAK-192", "OLD SENSEI GORO": "SAK/NPC-SAK-193", "NINJA RIKO": "SAK/NPC-SAK-194", "DRIFT KID KAZE": "SAK/NPC-SAK-195", "WEARY CLIMBER": "SAK/NPC-SAK-196", "TOFU MAKER BUNJI": "SAK/NPC-SAK-058", "CLIMBING GUARD MARU": "SAK/NPC-SAK-197", "MOUNTAIN MONK SEIJI": "SAK/NPC-SAK-198", "CLIMBER NAO": "SAK/NPC-SAK-199", "GRUNT PIP": "SAK/NPC-SAK-078", "GRUNT MOTT": "SAK/NPC-SAK-079", "GRUNT TWINS ANA & BO": "SAK/NPC-SAK-080", "ADMIN KAGE": "SAK/NPC-SAK-001", LEXA: "PRO/NPC-PRO-005", "MIRA": "SAK/NPC-SAK-005", "MIRA STARLIGHT": "SAK/NPC-SAK-005", "MIRA (singing)": "SAK/NPC-SAK-005", "VICE PRINCIPAL KIRIN": "SAK/NPC-SAK-022", "VOICE COACH HIBIKI": "SAK/NPC-SAK-032", "VOLLEYBALL CAPTAIN TAKANE": "SAK/NPC-SAK-037", "IDOL CLUB PRESIDENT UTAKO": "SAK/NPC-SAK-038", "STATS CLUB PRESIDENT KAZUHA": "SAK/NPC-SAK-047", "TRANSFER STUDENT YUKI": "SAK/NPC-SAK-070", "CLASS REP SATO": "SAK/NPC-SAK-074" };
  const DIRS = { PRO: "npcs/prologue/", SAK: "npcs/sakuraden/" };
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
      const realm = PRO_MAPS.has(id) ? "PRO" : "SAK";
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
