// Claire's World, challenge 3: Beauty Salon. Hair, makeup and nails on mannequins, the family and customers.
// The heads, wigs, hands, tools, stickers and the salon room are pictures (sprites/); everything is also drawn in code here,
// and that drawing is used whenever a picture is missing.
(function () {
  "use strict";
  var $ = CW.$, clamp = CW.clamp, rand = CW.rand, shade = CW.shade;
  var cv = $("salCanvas"), x = cv.getContext("2d");
  var HW = 600, HH = 700;
  function mk(w, h) { var c = document.createElement("canvas"); c.width = w || HW; c.height = h || HH; return c; }
  var cHair = mk(), cFace = mk(), xHair = cHair.getContext("2d"), xFace = cFace.getContext("2d");

  // colors, each with the family the request cards talk about
  var SC = [["#16161c", "black"], ["#5a3a22", "brown"], ["#8b4a1e", "brown"], ["#d9b24a", "blond"], ["#f3e0a0", "blond"], ["#ba0c2f", "red"], ["#e0332f", "red"], ["#ff7a1a", "orange"],
    ["#ffd23f", "yellow"], ["#2fae62", "green"], ["#12a5a5", "teal"], ["#3aa0f0", "blue"], ["#2f4fd8", "blue"], ["#8a4fe0", "purple"], ["#ff3e8f", "pink"], ["#ffb3d1", "pink"], ["#a7b1b7", "gray"], ["#ffffff", "white"]];
  var BLUSH = [["#ff8fb5", "pink"], ["#ff9d7a", "peach"], ["#e8607a", "rose"], ["#d98ad9", "plum"]];
  function fam(hex) { for (var i = 0; i < SC.length; i++) if (SC[i][0] === hex) return SC[i][1]; return "other"; }
  function mix(a, b, t) {
    var p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
    function f(s) { return Math.round(((p >> s) & 255) * (1 - t) + ((q >> s) & 255) * t); }
    return "#" + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
  }

  var WHO = {
    m0: { name: "Practice Head", kind: "m", skin: "#f6d7bd", hair: { len: 3, tex: 0, color: "#b07a3e" }, eye: "#5a7a9a" },
    m1: { name: "Practice Head", kind: "m", skin: "#d9a070", hair: { len: 3, tex: 0, color: "#3a2416" }, eye: "#5a3a1a" },
    m2: { name: "Practice Head", kind: "m", skin: "#8d5a3b", hair: { len: 3, tex: 1, color: "#16161c" }, eye: "#3b2a1a" },
    ava: { name: "Ava", skin: "#f7d7b8", hair: { len: 3, tex: 0, color: "#d9b24a" }, eye: "#3a7bd5" },
    maya: { name: "Maya", skin: "#c98d5e", hair: { len: 3, tex: 2, color: "#2a1b14" }, eye: "#5a3a1a" },
    zoe: { name: "Zoe", skin: "#8d5a3b", hair: { len: 2, tex: 1, color: "#1d1412" }, eye: "#3b2a1a" },
    erica: { name: "Erica", skin: "#f6cfae", hair: { len: 2, tex: 2, color: "#7a4a2a" }, eye: "#4a8a3a", glasses: "rgba(235,225,235,.9)", face: 1 },
    gideon: { name: "Gideon", skin: "#f2c3a0", hair: { len: 0, tex: 0, color: "#7a4a2a", style: "buzz" }, eye: "#4a78b0", beard: "#7a4a2a", face: 1 },
    caleb: { name: "Caleb", skin: "#f6cfae", hair: { len: 0, tex: 0, color: "#b07a3e" }, eye: "#6a4a2a", glasses: "#23232b", face: 1 },
    corbin: { name: "Corbin", skin: "#f6cfae", hair: { len: 0, tex: 0, color: "#8a5a30", style: "spiky" }, eye: "#5a3a1a", face: 1 },
    courtnee: { name: "Uncle Courtnee", skin: "#f0b890", hair: { len: 0, tex: 0, color: "#5a4a42", style: "buzz" }, eye: "#6a4a2a", beard: "#5a4a42", face: 1 }
  };
  // Uncle Courtnee's own request card (a bonus button on the salon's level list; its stars are kept in S.uncle.salon)
  function uncleCard() { return { who: "courtnee", st: "hmn", say: "I never get to have big hair. Grow it out, then give me teal space buns and a star clip, rosy cheeks, and Buckeye nails!",
    req: [{ t: "Grow his hair (tap it with Grow)", ok: function (C) { return C.hair.len >= 1 && !C.own; } }, R.style("buns", "Space buns"), R.color("teal"), R.acc("star", "A star clip"), R.blush(), R.nails2("red", "gray")] }; }

  // ---------- the real pictures ----------
  // cut_art.py puts every head and wig on one shared canvas: in head space (600 wide) the eyes are at (240,310) and (360,310).
  // F = where the features are: eyes, eye size, mouth, cheeks, the face oval (makeup stays inside it), wig size and lift.
  var DRAWN = { ey: 300, eL: 238, eR: 362, er: [25, 17], lx: 300, ly: 414, chL: [208, 366], chR: [392, 366] };
  var MANF = { ey: 310, eL: 240, eR: 360, er: [27, 18], lx: 300, ly: 403, chL: [212, 371], chR: [388, 371], face: [300, 300, 136, 176], ws: 1, wx: 0, wy: 0 };
  var REAL = {
    m0: ["m0", 0], m1: ["m1", 1], m2: ["m2", 2], ava: ["c0", 0], maya: ["c1", 1], zoe: ["c2", 2],
    erica: ["erica", 0, { er: [24, 14], lx: 317, ly: 415, chL: [232, 377], chR: [403, 367], face: [309, 340, 115, 155], capeY: 522, ws: .95, wx: 8, wy: 0, own: 1 }],
    gideon: ["gideon", 0, { er: [22, 11], lx: 307, ly: 430, chL: [217, 367], chR: [394, 367], face: [310, 352, 152, 194], capeY: 549, ws: 1.12, wx: 10, wy: 0, own: 1 }],
    caleb: ["caleb", 0, { er: [22, 13], lx: 309, ly: 406, chL: [227, 366], chR: [392, 366], face: [293, 322, 140, 161], capeY: 502, ws: 1.05, wx: 4, wy: 0, own: 1 }],
    corbin: ["corbin", 0, { er: [22, 12], lx: 311, ly: 418, chL: [222, 368], chR: [386, 368], face: [306, 325, 134, 170], capeY: 492, ws: 1.0, wx: 6, wy: 0, own: 1 }],
    // bald: a second picture of him with no hair at all, used whole under a wig (the others get their own hair masked off)
    courtnee: ["courtnee", 0, { er: [26, 13], lx: 300, ly: 430, chL: [212, 372], chR: [388, 372], face: [300, 350, 135, 195], capeY: 600, ws: 1.08, wx: 0, wy: -4, own: 1, bald: "courtnee-bald" }]
  };
  var WIGS = ["long-straight", "long-curly", "ponytail", "braids", "bob", "bun", "wavy-bangs", "buns", "updo", "pixie", "sidebraid", "spiky"];
  var UPWIG = { pony: "ponytail", braids: "braids", bun: "bun", buns: "buns", updo: "updo", side: "sidebraid", spiky: "spiky" };
  function realFor(id) {
    var r = REAL[id]; if (!r || !CW.img("head-" + r[0]) || !CW.img("lips-" + r[0])) return null;
    for (var i = 0; i < WIGS.length; i++) if (!CW.img("wig-" + WIGS[i])) return null;
    var o = { art: r[0] }, k; for (k in MANF) o[k] = MANF[k]; if (r[2]) for (k in r[2]) o[k] = r[2][k]; return o;
  }
  var cWig = mk(720, 760), xWig = cWig.getContext("2d"), cTint = mk(720, 760), xTint = cTint.getContext("2d"), cTmp = mk(720, 760), xTmp = cTmp.getContext("2d");

  // ---------- request building blocks ----------
  function nailsWith(C, f) { return C.nails.filter(function (n) { return n.fam === f; }).length; }
  var R = {
    wash: function () { return { t: "Wash the hair", ok: function (C) { return C.washed; } }; },
    len: function (n, t) { return { t: t, ok: function (C) { return C.hair.len === n; } }; },
    tex: function (n, t) { return { t: t, ok: function (C) { return C.hair.tex === n; } }; },
    style: function (s, t) { return { t: t, ok: function (C) { return C.hair.style === s; } }; },
    bangs: function () { return { t: "Give her bangs", ok: function (C) { return C.hair.bangs; } }; },
    color: function (f) { return { t: "Color the hair " + f, ok: function (C) { return fam(C.hair.color) === f && !C.hair.to; } }; },
    hl: function (f) { return { t: "Paint " + f + " highlights", ok: function (C) { return C.hlN > 250 && C.hlFam === f; } }; },
    acc: function (type, t) { return { t: t, ok: function (C) { return C.acc.some(function (a) { return !type || a.type === type; }); } }; },
    blush: function () { return { t: "Blush on both cheeks", ok: function (C) { return C.z.blushL >= 5 && C.z.blushR >= 5; } }; },
    shadow: function (f) { return { t: (f ? f.charAt(0).toUpperCase() + f.slice(1) + " eye shadow" : "Eye shadow") + " on both eyes", ok: function (C) { return C.z.shL >= 4 && C.z.shR >= 4 && (!f || C.fShadow === f); } }; },
    lips: function (f) { return { t: f ? f.charAt(0).toUpperCase() + f.slice(1) + " lipstick" : "Lipstick", ok: function (C) { return C.z.lips >= 8 && (!f || C.fLips === f); } }; },
    mascara: function () { return { t: "Mascara on the lashes", ok: function (C) { return C.mascara >= 1; } }; },
    liner: function () { return { t: "Eye liner", ok: function (C) { return C.z.liner >= 60; } }; },
    gems: function (n) { return { t: n + " face gem" + (n > 1 ? "s" : ""), ok: function (C) { return C.gems.length >= n; } }; },
    nails: function (f) { return { t: "Paint all five nails " + f, ok: function (C) { return nailsWith(C, f) === 5; } }; },
    nailsAny: function () { return { t: "Paint all five nails", ok: function (C) { return C.nails.every(function (n) { return n.color; }); } }; },
    nails2: function (a, b) { return { t: "Nails in " + a + " and " + b, ok: function (C) { return nailsWith(C, a) >= 2 && nailsWith(C, b) >= 2 && nailsWith(C, a) + nailsWith(C, b) === 5; } }; },
    shape: function (s) { return { t: "File the nails " + s, ok: function (C) { return C.shape === s; } }; },
    sticker: function (s, n, t) { return { t: t, ok: function (C) { return C.nails.filter(function (q) { return s ? q.sticker === s : q.sticker; }).length >= n; } }; },
    glitter: function (n) { return { t: "Glitter on " + n + " nails", ok: function (C) { return C.nails.filter(function (q) { return q.glitter; }).length >= n; } }; },
    ngem: function (n) { return { t: "Gems on " + n + " nails", ok: function (C) { return C.nails.filter(function (q) { return q.gem; }).length >= n; } }; },
    design: function (d, n, t) { return { t: t, ok: function (C) { return C.nails.filter(function (q) { return q.design === d; }).length >= n; } }; }
  };
  var LEVELS = CW.SALON_LEVELS = [
    { name: "Mannequin Practice", desc: "Learn every tool on a practice head.", clients: [
      { who: "m1", st: "hmn", say: "Try out every tool!", req: [R.wash(), R.len(2, "Cut the hair to the shoulders"), R.tex(2, "Curl the hair"), R.color("pink"), R.acc("bow", "Add a bow"), R.blush(), R.lips(), R.nailsAny(), R.sticker(null, 1, "Put a sticker on a nail")] }] },
    { name: "Nail Bar", desc: "Five nail requests.", clients: [
      { who: "m0", st: "n", say: "Pink and sparkly, please!", req: [R.nails("pink"), R.glitter(3)] },
      { who: "corbin", st: "n", say: "Lightning nails! Blue with lightning bolts!", req: [R.nails("blue"), R.sticker("bolt", 2, "Lightning bolt stickers on 2 nails")] },
      { who: "erica", st: "n", say: "Round nails with French tips and a daisy.", req: [R.shape("round"), R.design("french", 3, "French tips on 3 nails"), R.sticker("daisy", 1, "A daisy sticker")] },
      { who: "gideon", st: "n", say: "A Buckeye manicure! Scarlet and gray with a buckeye leaf.", req: [R.nails2("red", "gray"), R.sticker("leaf", 1, "A buckeye leaf sticker")] },
      { who: "maya", st: "n", say: "Something sparkly for a dance!", req: [R.nails("purple"), R.shape("pointy"), R.ngem(3)] }] },
    { name: "Hair Day", desc: "Cuts, color and braids.", clients: [
      { who: "ava", st: "h", say: "A bob with bangs, please.", req: [R.wash(), R.len(1, "Cut it into a bob (chin length)"), R.bangs()] },
      { who: "zoe", st: "h", say: "A softball game-day look: two braids, teal streaks and a bow!", req: [R.style("braids", "Two braids"), R.hl("teal"), R.acc("bow", "Add a bow")] },
      { who: "erica", st: "h", say: "Smooth out my curls and make me a redhead!", req: [R.tex(0, "Straighten the hair"), R.color("red"), R.style("pony", "Put it in a ponytail")] }] },
    { name: "Makeup Artist", desc: "Full faces for three clients.", clients: [
      { who: "maya", st: "m", say: "Rosy cheeks and pink lips, please.", req: [R.blush(), R.lips("pink")] },
      { who: "ava", st: "m", say: "Blue eye shadow, mascara and red lips!", req: [R.shadow("blue"), R.mascara(), R.lips("red")] },
      { who: "erica", st: "m", say: "Date night! The full face, with sparkles.", req: [R.blush(), R.shadow("purple"), R.liner(), R.mascara(), R.lips(), R.gems(2)] }] },
    { name: "Grand Opening", desc: "Hair, makeup and nails for a line of clients. Beat the clock!", time: 480, clients: [
      { who: "zoe", st: "hmn", say: "Something sparkly for a dance!", req: [R.style("updo", "A fancy updo"), R.acc("star", "A star clip"), R.shadow("purple"), R.gems(2), R.nails("purple"), R.glitter(3)] },
      { who: "corbin", st: "hmn", say: "Spiky blue hair and lightning nails!", req: [R.style("spiky", "Spiky hair"), R.color("blue"), R.gems(1), R.sticker("bolt", 2, "Lightning bolts on 2 nails")] },
      { who: "erica", st: "hmn", say: "A softball game-day look for the big game.", req: [R.style("pony", "A ponytail"), R.acc("bow", "A bow"), R.blush(), R.lips("red"), R.nails2("red", "gray"), R.sticker("softball", 1, "A softball sticker")] }] }
  ];

  var TOOLS = {
    h: [["wash", "Wash", "Rub the hair to wash it"], ["cut", "Cut", "Swipe across the hair to snip it shorter"], ["grow", "Grow", "Tap the hair to grow it back"], ["curl", "Curl", "Rub the hair to curl it"],
      ["straight", "Smooth", "Rub the hair to straighten it"], ["style", "Style"], ["color", "Color", "Pick a color, then rub it into the hair"], ["streaks", "Streaks", "Pick a color and paint highlights"], ["clips", "Clips"]],
    m: [["found", "Base", "Brush foundation on the face"], ["blush", "Blush"], ["shadow", "Shadow"], ["liner", "Liner", "Draw along the eyes"], ["mascara", "Mascara", "Rub the eyelashes"], ["lipstick", "Lips"], ["gems", "Gems"], ["wipe", "Wipe", "Rub to wipe makeup off"]],
    n: [["shape", "Shape"], ["polish", "Polish"], ["design", "Design"], ["sticker", "Sticker"], ["glitter", "Glitter", "Brush glitter onto a nail"], ["ngem", "Gems", "Tap a nail to add a gem"], ["remover", "Remover", "Tap a nail to clean it off"]]
  };
  var STYLES = [["down", "Down"], ["pony", "Ponytail"], ["braids", "Two braids"], ["bun", "Messy bun"], ["buns", "Space buns"], ["updo", "Updo"], ["side", "Side braid"], ["spiky", "Spiky"]];
  var CLIPS = ["bow", "star", "flower", "heart", "softball"], GEMS = ["diamond", "heart", "star"];
  var SHAPES = ["round", "square", "almond", "pointy"], DESIGNS = [["plain", "Plain"], ["french", "French tip"], ["stripes", "Stripes"], ["dots", "Dots"], ["ombre", "Ombre"]];
  var NSTICK = ["daisy", "heart", "star", "softball", "rainbow", "bolt", "leaf", "smiley"];
  var REAL_ICON = { cut: "stool-cut", style: "stool-comb", wash: "stool-dry", curl: "stool-curl", color: "stool-color", clips: "stool-clip", blush: "stool-blush", shadow: "stool-shadow", mascara: "stool-mascara", lipstick: "stool-lipstick", polish: "stool-polish", ngem: "stool-gems", gems: "stool-gems" };

  var S = null; // session: {lv, ci, clients, C, station, tool, ...}
  var C = null; // the client in the chair
  var parts = [], need = true, raf = 0, view = { s: 1, ox: 0, oy: 0 };

  function newClient(def) {
    var w = WHO[def.who], h = w.hair;
    C = { id: def.who, w: w, def: def, hair: { len: h.len, tex: h.tex, color: h.color, style: h.style || "down", bangs: false, to: null, prog: 0 }, washed: false, wash: 0,
      hl: mk(), hlN: 0, hlFam: null, acc: [], mkc: mk(), lipc: mk(), lin: mk(), z: { blushL: 0, blushR: 0, shL: 0, shR: 0, lips: 0, liner: 0, found: 0 }, fShadow: null, fLips: null, mascara: 0, gems: [],
      shape: "round", nails: [], done: {}, rub: 0 };
    C.R = realFor(def.who); C.F = C.R || DRAWN; C.own = !!(C.R && C.R.own); C.handArt = REAL[def.who] ? "hand-" + REAL[def.who][1] : null;
    for (var i = 0; i < 5; i++) C.nails.push({ color: null, fam: null, p: 0, pc: null, design: "plain", sticker: null, glitter: false, gp: 0, gem: false });
    parts = []; need = true;
  }

  // ---------- drawing: hair ----------
  function tube(c, a, b, d, e, r0, r1, bump, col, dk) {
    var pts = [], n = 36, i, t, u;
    for (i = 0; i <= n; i++) { t = i / n; u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * d[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * d[1] + t * t * t * e[1], (r0 + (r1 - r0) * t) * (1 + bump * Math.sin(i * 1.3))]); }
    c.fillStyle = dk; for (i = 0; i <= n; i++) { c.beginPath(); c.arc(pts[i][0], pts[i][1], pts[i][2] + 3, 0, 7); c.fill(); }
    c.fillStyle = col; for (i = 0; i <= n; i++) { c.beginPath(); c.arc(pts[i][0], pts[i][1], pts[i][2], 0, 7); c.fill(); }
  }
  function braid(c, x0, y0, x1, y1, n, col, dk) {
    c.lineWidth = 3; c.strokeStyle = dk;
    for (var k = 0; k < n; k++) { var t = n > 1 ? k / (n - 1) : 0, bx = x0 + (x1 - x0) * t + (k % 2 ? 6 : -6), by = y0 + (y1 - y0) * t; c.fillStyle = col; c.beginPath(); c.ellipse(bx, by, 22 - t * 5, 17, k % 2 ? .55 : -.55, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = "#ff3e8f"; CW.rr(c, x1 - 13, y1 + 12, 26, 11, 4); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(x1 - 10, y1 + 23); c.lineTo(x1 + 10, y1 + 23); c.lineTo(x1 + 4, y1 + 50); c.lineTo(x1 - 6, y1 + 48); c.closePath(); c.fill(); c.stroke();
  }
  var UP = { pony: 1, braids: 1, bun: 1, buns: 1, updo: 1, side: 1 };
  var ENDY = [300, 430, 545, 668], HWB = [156, 172, 186, 196];
  function hairCol(h) { return h.to ? mix(h.color, h.to, clamp(h.prog, 0, 1)) : h.color; }
  function hairBack(c, h) {
    var col = hairCol(h), dk = shade(col, -.38), st = h.style, len = h.len, tex = h.tex, i, y;
    if (st === "buzz") return;
    c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = dk; c.fillStyle = col;
    if (st === "pony") tube(c, [330, 118], [470, 50], [520, 210], [462, 215 + [0, 90, 190, 300][len]], 42, 15, tex * .09, col, dk);
    if (st === "bun") { c.beginPath(); c.arc(300, 92, 64, 0, 7); c.fill(); c.stroke(); c.globalAlpha = .5; for (i = 0; i < 4; i++) { c.beginPath(); c.arc(300 + (i - 1.5) * 14, 92 + (i % 2) * 10, 40 - i * 7, i, i + 3.6); c.stroke(); } c.globalAlpha = 1;
      c.beginPath(); c.moveTo(250, 52); c.quadraticCurveTo(232, 30, 244, 14); c.moveTo(352, 54); c.quadraticCurveTo(372, 34, 360, 18); c.stroke(); }
    if (st === "buns") [172, 428].forEach(function (bx) { c.beginPath(); c.arc(bx, 122, 52, 0, 7); c.fill(); c.stroke(); c.globalAlpha = .5; c.beginPath(); c.arc(bx, 122, 32, 0, 4.4); c.stroke(); c.beginPath(); c.arc(bx + 3, 124, 15, 1, 5.6); c.stroke(); c.globalAlpha = 1; });
    if (st === "updo") { [[300, 78, 74], [222, 108, 52], [378, 108, 52], [262, 40, 38], [340, 40, 38]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); c.stroke(); });
      c.fillStyle = col; c.beginPath(); c.arc(300, 86, 66, 0, 7); c.fill(); c.globalAlpha = .5; [[300, 78, 40], [240, 100, 26], [360, 100, 26], [300, 50, 20]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], .6, 5); c.stroke(); }); c.globalAlpha = 1; }
    var up = UP[st], endY = up ? 335 : ENDY[len], hwT = 160 + (up ? 0 : tex * 9), hwB = up ? 150 : HWB[len] + tex * 12;
    function wave(yy) { return up ? 0 : tex === 1 ? Math.sin(yy / 26) * 9 : tex === 2 ? Math.abs(Math.sin(yy / 17)) * 17 : 0; }
    c.beginPath(); c.moveTo(300, 98); c.bezierCurveTo(300 + hwT * .85, 98, 300 + hwT, 180, 300 + hwT, 262);
    for (y = 282; y < endY; y += 10) c.lineTo(300 + hwT + (hwB - hwT) * (y - 262) / Math.max(1, endY - 262) + wave(y), y);
    c.lineTo(300 + hwB, endY); c.quadraticCurveTo(300, endY + (len > 0 && !up ? 22 : 8), 300 - hwB, endY);
    for (y = endY - (endY - 282) % 10; y >= 282; y -= 10) c.lineTo(300 - hwT - (hwB - hwT) * (y - 262) / Math.max(1, endY - 262) - wave(y), y);
    c.lineTo(300 - hwT, 262); c.bezierCurveTo(300 - hwT, 180, 300 - hwT * .85, 98, 300, 98); c.closePath(); c.fill(); c.stroke();
    if (!up && len > 0) { // strands
      c.globalAlpha = .4; c.lineWidth = 3;
      for (var s = -1; s <= 1; s += 2) for (i = 0; i < 2; i++) { c.beginPath(); var bxx = 300 + s * (hwT - 22 - i * 20);
        for (y = 250; y < endY - 12; y += 12) { var xx = bxx + s * ((hwB - hwT) * (y - 262) / Math.max(1, endY - 262)) + (tex === 1 ? Math.sin(y / 26 + i) * 8 : tex === 2 ? Math.sin(y / 9 + i) * 9 : 0); if (y === 250) c.moveTo(xx, y); else c.lineTo(xx, y); }
        c.stroke(); }
      c.globalAlpha = 1;
    }
  }
  function hairFront(c, h) {
    var col = hairCol(h), dk = shade(col, -.38), st = h.style, len = h.len, tex = h.tex, i;
    c.lineJoin = "round"; c.lineWidth = 4; c.strokeStyle = dk; c.fillStyle = col;
    if (st === "buzz") { c.globalAlpha = .62; c.beginPath(); c.moveTo(166, 262); c.bezierCurveTo(160, 160, 240, 128, 300, 128); c.bezierCurveTo(360, 128, 440, 160, 434, 262); c.bezierCurveTo(424, 200, 370, 178, 300, 178); c.bezierCurveTo(230, 178, 176, 200, 166, 262); c.fill(); c.globalAlpha = 1; return; }
    var tY = len === 0 && !UP[st] ? 262 : 300;
    if (st === "spiky") { for (i = -4; i <= 4; i++) { var a = -Math.PI / 2 + i * .27, bx = 300 + Math.cos(a) * 150, by = 262 + Math.sin(a) * 158; c.beginPath(); c.moveTo(bx - 24, by + 14); c.lineTo(300 + Math.cos(a) * 218 + i * 3, 262 + Math.sin(a) * 222); c.lineTo(bx + 24, by + 14); c.closePath(); c.fill(); c.stroke(); } }
    c.beginPath(); c.moveTo(154, tY); c.bezierCurveTo(134, 150, 228, 96, 300, 96); c.bezierCurveTo(372, 96, 466, 150, 446, tY);
    if (h.bangs) { c.quadraticCurveTo(440, 262, 426, 250); for (i = 0; i < 8; i++) { c.lineTo(426 - i * 31.5 - 15, 262); c.lineTo(426 - (i + 1) * 31.5, 248); } c.quadraticCurveTo(160, 262, 154, tY); }
    else if (st === "spiky" || (len === 0 && !UP[st])) { c.bezierCurveTo(430, 205, 380, 190, 330, 196); c.quadraticCurveTo(300, 176, 250, 200); c.bezierCurveTo(210, 196, 170, 215, 154, tY); }
    else { c.bezierCurveTo(432, 215, 362, 182, 300, 172); c.bezierCurveTo(238, 182, 168, 215, 154, tY); }
    c.closePath(); c.fill(); c.stroke();
    if (!h.bangs && st !== "spiky" && len > 0) { c.globalAlpha = .4; c.beginPath(); c.moveTo(300, 100); c.lineTo(300, 172); c.stroke(); c.globalAlpha = 1; }
    if (st === "down" && len >= 2) { var eY = ENDY[len] - 14; [-1, 1].forEach(function (s) { tube(c, [300 + s * 140, 300], [300 + s * 152, 380], [300 + s * (158 + tex * 5), eY - 80], [300 + s * (150 + tex * 6), eY], 26, 15, tex * .1, col, dk); }); }
    if (st === "braids") { var n = [0, 4, 7, 10][len]; braid(c, 158, 330, 150, 330 + n * 26, n, col, dk); braid(c, 442, 330, 450, 330 + n * 26, n, col, dk); }
    if (st === "side") { var n2 = [0, 4, 7, 10][len]; braid(c, 440, 325, 408, 325 + n2 * 27, n2, col, dk); }
    if (st === "updo") { [-1, 1].forEach(function (s) { tube(c, [300 + s * 142, 290], [300 + s * 160, 330], [300 + s * 132, 370], [300 + s * 150, 415], 8, 4, 0, col, dk); }); }
  }

  // ---------- drawing: face ----------
  function facePath(c) { c.beginPath(); c.moveTo(160, 290); c.bezierCurveTo(160, 170, 230, 138, 300, 138); c.bezierCurveTo(370, 138, 440, 170, 440, 290); c.bezierCurveTo(440, 400, 380, 482, 300, 482); c.bezierCurveTo(220, 482, 160, 400, 160, 290); c.closePath(); }
  function lipsPath(c) { c.beginPath(); c.moveTo(260, 411); c.quadraticCurveTo(282, 395, 300, 402); c.quadraticCurveTo(318, 395, 340, 411); c.quadraticCurveTo(300, 444, 260, 411); c.closePath(); }
  function drawFace(c, Cl) {
    var w = Cl.w, skin = w.skin, dk = shade(skin, -.3), i, s;
    c.lineJoin = c.lineCap = "round"; c.lineWidth = 4; c.strokeStyle = dk; c.fillStyle = skin;
    CW.rr(c, 252, 440, 96, 110, 20); c.fill(); c.stroke();
    [-1, 1].forEach(function (q) { c.beginPath(); c.ellipse(300 + q * 146, 312, 22, 32, 0, 0, 7); c.fill(); c.stroke(); });
    facePath(c); c.fill(); c.stroke();
    // lips in their natural color, then the makeup, painted only where there is skin
    c.fillStyle = mix(skin.length === 7 ? skin : "#f2c9a0", "#c2506c", .38); lipsPath(c); c.fill();
    c.globalCompositeOperation = "source-atop"; c.drawImage(Cl.mkc, 0, 0); c.globalCompositeOperation = "source-over";
    // shoulders: a cape for clients, a smooth bust on a stand for the practice heads
    if (w.kind === "m") { c.fillStyle = skin; c.beginPath(); c.moveTo(110, 700); c.quadraticCurveTo(120, 560, 252, 530); c.lineTo(348, 530); c.quadraticCurveTo(480, 560, 490, 700); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#3a3f55"; c.fillRect(250, 668, 100, 32); }
    else { var cape = CW.SALONC[CW.S.custom.salon2][2]; c.fillStyle = cape; c.strokeStyle = shade(cape.length === 7 ? cape : "#ff5fa2", -.35); c.beginPath(); c.moveTo(40, 700); c.quadraticCurveTo(70, 548, 250, 518); c.quadraticCurveTo(300, 560, 350, 518); c.quadraticCurveTo(530, 548, 560, 700); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(244, 516); c.quadraticCurveTo(300, 572, 356, 516); c.quadraticCurveTo(300, 548, 244, 516); c.fill(); c.stroke(); c.strokeStyle = dk; }
    // eyes
    [-1, 1].forEach(function (q) {
      var ex = 300 + q * 62, ey = 300;
      c.fillStyle = "#fff"; c.strokeStyle = "#2a2230"; c.lineWidth = 3.5; c.beginPath(); c.ellipse(ex, ey, 25, 17, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = w.eye; c.beginPath(); c.arc(ex, ey + 1, 12, 0, 7); c.fill(); c.fillStyle = "#16161c"; c.beginPath(); c.arc(ex, ey + 1, 6, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + 4, ey - 4, 3, 0, 7); c.fill();
      c.lineWidth = 5; c.beginPath(); c.ellipse(ex, ey, 25, 17, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
      if (Cl.mascara > 0) { c.lineWidth = 3.2; var L = 6 + 12 * Math.min(1, Cl.mascara); for (i = 0; i < 6; i++) { var a = Math.PI * (1.14 + i * .145), sx = ex + Math.cos(a) * 25, sy = ey + Math.sin(a) * 17; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - q * .25) * L, sy + Math.sin(a) * L); c.stroke(); } }
      c.strokeStyle = shade(Cl.hair.color.length === 7 ? Cl.hair.color : "#5a3a22", -.25); c.lineWidth = 6; c.beginPath(); c.moveTo(ex - q * 30, 266); c.quadraticCurveTo(ex, 252, ex + q * 28, 262); c.stroke();
    });
    c.drawImage(Cl.lin, 0, 0);
    c.strokeStyle = dk; c.lineWidth = 4; c.beginPath(); c.moveTo(292, 356); c.quadraticCurveTo(300, 364, 310, 355); c.stroke();
    if (w.beard) { c.fillStyle = w.beard; c.strokeStyle = shade(w.beard, -.3); c.lineWidth = 3; c.beginPath(); c.moveTo(166, 330); c.bezierCurveTo(175, 440, 240, 492, 300, 492); c.bezierCurveTo(360, 492, 425, 440, 434, 330); c.bezierCurveTo(420, 400, 380, 395, 352, 392); c.quadraticCurveTo(300, 372, 248, 392); c.bezierCurveTo(220, 395, 180, 400, 166, 330); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = mix(w.skin, "#c2506c", .38); c.beginPath(); c.ellipse(300, 414, 40, 17, 0, 0, 7); c.fill(); c.save(); lipsPath(c); c.clip(); c.drawImage(Cl.mkc, 0, 0); c.restore(); }
    c.strokeStyle = "#7a2a3a"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(260, 411); c.quadraticCurveTo(300, 424, 340, 411); c.stroke();
    if (w.glasses) { c.strokeStyle = w.glasses; c.lineWidth = 8; [-1, 1].forEach(function (q) { CW.rr(c, 300 + q * 62 - 42, 270, 84, 60, 16); c.stroke(); }); c.beginPath(); c.moveTo(280, 296); c.lineTo(320, 296); c.stroke();
      c.strokeStyle = "rgba(40,30,50,.55)"; c.lineWidth = 2; [-1, 1].forEach(function (q) { CW.rr(c, 300 + q * 62 - 46, 266, 92, 68, 19); c.stroke(); }); }
  }
  function clip(c, type, px, py, r) {
    c.save(); c.lineWidth = 3; c.strokeStyle = "#23314a"; c.lineJoin = "round";
    var bowPic = type === "bow" && CW.img("stool-clip");
    if (bowPic) { var bw = r * 3.3; c.drawImage(bowPic, px - bw / 2, py - bw * bowPic.height / bowPic.width / 2, bw, bw * bowPic.height / bowPic.width); }
    else if (type === "bow") { c.fillStyle = "#ff3e8f"; [-1, 1].forEach(function (q) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + q * r * 1.5, py - r); c.quadraticCurveTo(px + q * r * 1.2, py, px + q * r * 1.5, py + r); c.closePath(); c.fill(); c.stroke(); }); c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(px, py, r * .42, 0, 7); c.fill(); c.stroke(); }
    else if (type === "diamond") { c.fillStyle = "#bfeaff"; c.beginPath(); c.moveTo(px, py - r); c.lineTo(px + r * .8, py); c.lineTo(px, py + r); c.lineTo(px - r * .8, py); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px - r * .2, py - r * .3, r * .22, 0, 7); c.fill(); }
    else CW.drawStamp(c, type, px, py, r, { star: "#ffd23f", flower: "#ffffff", heart: "#ff5fa2" }[type] || "#fff");
    c.restore();
  }
  // the whole head, in head coordinates (0..600, 0..700), onto any context
  // the wig for the hair as it is now, tinted, cut to length and with the streaks, into cTint (wig-picture coordinates)
  function buildWig(Cl) {
    var h = Cl.hair, R = Cl.R, st = h.style, name, cutY = 0, wave = false, im, y;
    if (UPWIG[st]) name = UPWIG[st];
    else if (h.len === 0 || st === "buzz") name = "pixie";
    else if (h.tex === 2) { name = "long-curly"; cutY = h.len === 1 ? 492 : h.len === 2 ? 566 : 0; }
    else { name = h.len === 1 ? "bob" : "long-straight"; cutY = h.len === 2 ? 572 : 0; wave = h.tex === 1; }
    im = CW.img("wig-" + name);
    xWig.setTransform(1, 0, 0, 1, 0, 0); xWig.globalCompositeOperation = "source-over"; xWig.clearRect(0, 0, 720, 760);
    if (wave) for (y = 0; y < 760; y += 3) xWig.drawImage(im, 0, y, 720, 3, Math.sin(y / 21) * 10 * clamp((y - 255) / 110, 0, 1), y, 720, 3);
    else xWig.drawImage(im, 0, 0);
    if (h.bangs && name !== "spiky" && name !== "pixie") { // the fringe comes from the wavy wig, faded in over the top of this one
      xTmp.setTransform(1, 0, 0, 1, 0, 0); xTmp.globalCompositeOperation = "source-over"; xTmp.clearRect(0, 0, 720, 760); xTmp.drawImage(CW.img("wig-wavy-bangs"), 0, 0);
      xTmp.globalCompositeOperation = "destination-in"; xTmp.save(); xTmp.translate(360, 182); xTmp.scale(1, .82);
      var g = xTmp.createRadialGradient(0, 0, 70, 0, 0, 124); g.addColorStop(0, "#000"); g.addColorStop(.8, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); xTmp.fillStyle = g; xTmp.fillRect(-200, -200, 400, 400); xTmp.restore();
      xTmp.globalCompositeOperation = "source-over"; xWig.drawImage(cTmp, 0, 0);
    }
    if (cutY) { // a fresh cut: everything under the line goes, and the new edge gets an outline
      xWig.beginPath(); xWig.moveTo(0, cutY); for (y = 0; y < 720; y += 36) xWig.quadraticCurveTo(y + 18, cutY + 13, y + 36, cutY);
      xWig.lineTo(720, 760); xWig.lineTo(0, 760); xWig.closePath();
      xWig.globalCompositeOperation = "destination-out"; xWig.fill();
      xWig.globalCompositeOperation = "source-atop"; xWig.strokeStyle = "#4a4a4a"; xWig.lineWidth = 7; xWig.stroke(); xWig.globalCompositeOperation = "source-over";
    }
    xTint.setTransform(1, 0, 0, 1, 0, 0); xTint.globalCompositeOperation = "source-over"; xTint.clearRect(0, 0, 720, 760); xTint.drawImage(cWig, 0, 0);
    xTint.globalCompositeOperation = "multiply"; xTint.fillStyle = hairCol(h); xTint.fillRect(0, 0, 720, 760);
    xTint.globalCompositeOperation = "destination-in"; xTint.drawImage(cWig, 0, 0);
    xTint.globalCompositeOperation = "source-atop"; var k = 1 / R.ws; xTint.setTransform(k, 0, 0, k, 360 - (300 + R.wx) * k, 310 - (310 + R.wy) * k); xTint.drawImage(Cl.hl, 0, 0);
    xTint.setTransform(1, 0, 0, 1, 0, 0); xTint.globalCompositeOperation = "source-over";
  }
  function renderReal(c, Cl) {
    var R = Cl.R, bald = !Cl.own && R.bald && CW.img("head-" + R.bald), head = bald || CW.img("head-" + R.art), f = R.face, i, gl = CW.img("glasses-" + R.art);
    c.save(); c.translate(-60, 0);   // from here on: the pictures' own coordinates (720 wide, eyes at 300 and 420)
    xTmp.setTransform(1, 0, 0, 1, 0, 0); xTmp.globalCompositeOperation = "source-over"; xTmp.clearRect(0, 0, 720, 760); xTmp.drawImage(head, 0, 0);
    if (!Cl.own && R.own && !bald) { // wearing a wig: keep the face, the neck and the cape, hide their own hair
      xTmp.globalCompositeOperation = "destination-in"; xTmp.beginPath(); xTmp.ellipse(f[0] + 60, f[1], f[2], f[3], 0, 0, 7); xTmp.rect(0, R.capeY, 720, 760); xTmp.rect(f[0] + 60 - 70, f[1] + f[3] - 60, 140, 200); xTmp.fill(); xTmp.globalCompositeOperation = "source-over";
    }
    c.drawImage(cTmp, 0, 0);
    // makeup, only inside the face
    c.save(); c.beginPath(); c.ellipse(f[0] + 60, f[1], f[2], f[3], 0, 0, 7); c.clip(); c.drawImage(Cl.mkc, 60, 0); c.restore();
    xTmp.clearRect(0, 0, 720, 760); xTmp.drawImage(Cl.lipc, 60, 0); xTmp.globalCompositeOperation = "destination-in"; xTmp.drawImage(CW.img("lips-" + R.art), 0, 0); xTmp.globalCompositeOperation = "source-over"; c.drawImage(cTmp, 0, 0);
    // the eyes stay clean, then lashes and liner
    c.save(); c.beginPath(); [R.eL, R.eR].forEach(function (ex) { c.moveTo(ex + 60 + R.er[0] * .86, R.ey + 2); c.ellipse(ex + 60, R.ey + 2, R.er[0] * .86, R.er[1] * .8, 0, 0, 7); }); c.clip(); c.drawImage(head, 0, 0); c.restore();
    if (Cl.mascara > 0) { c.strokeStyle = "#1a1620"; c.lineCap = "round"; c.lineWidth = 3.2; var L = 5 + 11 * Math.min(1, Cl.mascara);
      [[R.eL, -1], [R.eR, 1]].forEach(function (e) { for (i = 0; i < 6; i++) { var a = Math.PI * (1.14 + i * .145), sx = e[0] + 60 + Math.cos(a) * R.er[0], sy = R.ey + Math.sin(a) * R.er[1]; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - e[1] * .25) * L, sy + Math.sin(a) * L); c.stroke(); } }); }
    c.drawImage(Cl.lin, 60, 0);
    if (gl) c.drawImage(gl, 0, 0);   // glasses go back on top: the makeup is on the face underneath them
    Cl.gems.forEach(function (g) { clip(c, g.type, g.x + 60, g.y, 9); });
    if (!Cl.own) { buildWig(Cl); c.save(); c.translate(360 + R.wx, 310 + R.wy); c.scale(R.ws, R.ws); c.translate(-360, -310); c.drawImage(cTint, 0, 0); c.restore(); }
    c.restore();
    Cl.acc.forEach(function (a) { clip(c, a.type, a.x, a.y, 22); });
  }
  function renderHead(c, Cl) {
    if (Cl.R) return renderReal(c, Cl);
    xHair.clearRect(0, 0, HW, HH); hairBack(xHair, Cl.hair); xHair.globalCompositeOperation = "source-atop"; xHair.drawImage(Cl.hl, 0, 0); xHair.globalCompositeOperation = "source-over"; c.drawImage(cHair, 0, 0);
    xFace.clearRect(0, 0, HW, HH); drawFace(xFace, Cl); c.drawImage(cFace, 0, 0);
    Cl.gems.forEach(function (g) { clip(c, g.type, g.x, g.y, 9); });
    xHair.clearRect(0, 0, HW, HH); hairFront(xHair, Cl.hair); xHair.globalCompositeOperation = "source-atop"; xHair.drawImage(Cl.hl, 0, 0); xHair.globalCompositeOperation = "source-over"; c.drawImage(cHair, 0, 0);
    Cl.acc.forEach(function (a) { clip(c, a.type, a.x, a.y, 22); });
  }

  // ---------- drawing: the hand ----------
  var FING = [{ bx: 168, by: 548, a: -52, l: 165, w: 64 }, { bx: 212, by: 420, a: -13, l: 215, w: 56 }, { bx: 288, by: 402, a: -1, l: 240, w: 58 }, { bx: 362, by: 414, a: 11, l: 218, w: 56 }, { bx: 428, by: 452, a: 24, l: 170, w: 50 }];
  function nailPath(c, w, shape) { // local: base of the nail at y=0, growing toward -y
    var hw = w * .37, h = w * .95;
    c.beginPath(); c.moveTo(-hw, 0); c.quadraticCurveTo(0, 10, hw, 0);
    if (shape === "square") { c.lineTo(hw, -h - 8); c.quadraticCurveTo(0, -h - 12, -hw, -h - 8); }
    else if (shape === "almond") { c.lineTo(hw, -h * .5); c.quadraticCurveTo(hw * .8, -h - 16, 0, -h - 22); c.quadraticCurveTo(-hw * .8, -h - 16, -hw, -h * .5); }
    else if (shape === "pointy") { c.lineTo(hw, -h * .45); c.lineTo(0, -h - 36); c.lineTo(-hw, -h * .45); }
    else { c.lineTo(hw, -h * .6); c.bezierCurveTo(hw, -h - 6, -hw, -h - 6, -hw, -h * .6); }
    c.closePath();
  }
  function nailTop(shape, w) { var h = w * .95; return shape === "pointy" ? h + 36 : shape === "almond" ? h + 22 : shape === "square" ? h + 10 : h + 2; }
  function nsticker(c, id, r) {
    var im = CW.img("nsticker-" + id); if (im) { c.drawImage(im, -r, -r, r * 2, r * 2); return; }
    if (id === "daisy") CW.drawStamp(c, "flower", 0, 0, r, "#fff");
    else if (id === "rainbow") { c.lineWidth = r * .22; ["#e0332f", "#ffd23f", "#2fae62", "#3aa0f0"].forEach(function (col, i) { c.strokeStyle = col; c.beginPath(); c.arc(0, r * .4, r * (1 - i * .23), Math.PI, 0); c.stroke(); }); }
    else if (id === "leaf") { c.fillStyle = "#2f8f3a"; c.strokeStyle = "#14501e"; c.lineWidth = 1.5; for (var i = -2; i <= 2; i++) { c.save(); c.rotate(i * .5); c.beginPath(); c.ellipse(0, -r * .55, r * .2, r * .5, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } c.fillStyle = "#7a4a1e"; c.beginPath(); c.arc(0, r * .35, r * .3, 0, 7); c.fill(); c.stroke(); }
    else CW.drawStamp(c, id, 0, 0, r, { heart: "#ff3e8f", star: "#ffd23f", bolt: "#ffd23f" }[id] || "#fff");
  }
  // where the five nails are on the hand pictures (600x720, the same for all three): centre, tilt, width
  var NAILR = [{ x: 110, y: 322, a: -40, w: 62 }, { x: 205, y: 113, a: -7, w: 60 }, { x: 309, y: 77, a: 0, w: 66 }, { x: 412, y: 115, a: 8, w: 60 }, { x: 494, y: 219, a: 22, w: 52 }];
  function paintNail(c, n, i, w, shape, dk, bare) {
    var top = nailTop(shape, w), hw = w * .37;
    if (!bare) { nailPath(c, w, shape); c.fillStyle = n.color || "#f9e2d8"; c.fill(); }
    c.save(); nailPath(c, w, shape); c.clip();
    if (n.pc && n.p > 0) { c.fillStyle = n.pc; c.fillRect(-hw - 2, -top * Math.min(1, n.p), hw * 2 + 4, top + 12); }
    if (n.design === "french") { c.fillStyle = "#fff"; c.fillRect(-hw - 2, -top - 4, hw * 2 + 4, top * .3); }
    if (n.design === "stripes") { c.strokeStyle = "#fff"; c.lineWidth = 4; for (var k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-hw - 4, -k * top * .3); c.lineTo(hw + 4, -k * top * .3 - 14); c.stroke(); } }
    if (n.design === "dots") { c.fillStyle = "#fff"; for (var d = 0; d < 6; d++) { c.beginPath(); c.arc((d % 2 ? .45 : -.45) * hw, -8 - d * top * .15, 3.4, 0, 7); c.fill(); } }
    if (n.design === "ombre") { var g = c.createLinearGradient(0, 0, 0, -top); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.85)"); c.fillStyle = g; c.fillRect(-hw - 2, -top - 4, hw * 2 + 4, top + 14); }
    if (n.glitter || n.gp > 0) { var cnt = n.glitter ? 26 : Math.floor(n.gp * 26); for (var q = 0; q < cnt; q++) { c.fillStyle = q % 3 ? "#fff" : "#ffe46b"; c.fillRect(((q * 53 + i * 17) % 100 / 100 * 2 - 1) * hw, -((q * 37 + i * 11) % 100 / 100) * top, 3, 3); } }
    if (!bare) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-hw * .7, -top * .85, hw * .3, top * .6); }
    c.restore();
    if (!bare) { c.strokeStyle = n.color ? shade(n.color.length === 7 ? n.color : "#888888", -.4) : dk; c.lineWidth = 2.5; nailPath(c, w, shape); c.stroke(); }
    if (n.sticker) { c.save(); c.translate(0, -top * .5); nsticker(c, n.sticker, hw * .82); c.restore(); }
    if (n.gem) clip(c, "diamond", 0, -top * .14, 7);
  }
  function handImg(Cl) { return Cl.handArt && CW.img(Cl.handArt); }
  function renderHand(c, Cl) {
    var im = handImg(Cl);
    if (im) {
      c.drawImage(im, 0, 0);
      NAILR.forEach(function (f, i) { var n = Cl.nails[i]; c.save(); c.translate(f.x, f.y); c.rotate(f.a * Math.PI / 180); c.translate(0, f.w * .95 * .5 + 3);
        paintNail(c, n, i, f.w, Cl.shape, "#8a5a4a", !n.color && Cl.shape === "round" && n.design === "plain"); c.restore(); });
      return;
    }
    var skin = Cl.w.skin, dk = shade(skin, -.3);
    c.lineJoin = c.lineCap = "round"; c.lineWidth = 4; c.strokeStyle = dk; c.fillStyle = skin;
    if (Cl.w.kind !== "m") { var cape = CW.SALONC[CW.S.custom.salon2][2]; c.fillStyle = cape; CW.rr(c, 190, 640, 240, 90, 20); c.fill(); c.stroke(); c.fillStyle = skin; }
    CW.rr(c, 215, 560, 190, 150, 40); c.fill(); c.stroke();
    FING.forEach(function (f) { c.save(); c.translate(f.bx, f.by); c.rotate(f.a * Math.PI / 180); CW.rr(c, -f.w / 2, -f.l, f.w, f.l + 40, f.w / 2); c.fill(); c.stroke(); c.restore(); });
    c.beginPath(); c.moveTo(178, 470); c.bezierCurveTo(180, 400, 250, 385, 300, 388); c.bezierCurveTo(360, 385, 450, 405, 452, 480); c.bezierCurveTo(456, 560, 420, 640, 310, 645); c.bezierCurveTo(215, 648, 172, 560, 178, 470); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(452, 480); c.bezierCurveTo(456, 560, 420, 640, 310, 645); c.bezierCurveTo(240, 646, 196, 600, 184, 560); c.stroke();
    FING.forEach(function (f, i) {
      var n = Cl.nails[i]; c.save(); c.translate(f.bx, f.by); c.rotate(f.a * Math.PI / 180);
      c.strokeStyle = dk; c.lineWidth = 2.5; c.globalAlpha = .6; c.beginPath(); c.moveTo(-f.w * .25, -f.l * .42); c.lineTo(f.w * .25, -f.l * .42); c.moveTo(-f.w * .22, -f.l * .46); c.lineTo(f.w * .22, -f.l * .46); c.stroke(); c.globalAlpha = 1;
      c.translate(0, -f.l + f.w * 1.02); // base of the nail
      paintNail(c, n, i, f.w, Cl.shape, dk, false);
      c.restore();
    });
  }
  function nailAt(p) {
    var best = -1, bd = 70;
    if (handImg(C)) { NAILR.forEach(function (f, i) { var q = Math.hypot(p.x - f.x, p.y - f.y); if (q < bd) { bd = q; best = i; } }); return best; }
    FING.forEach(function (f, i) { var a = f.a * Math.PI / 180, d = f.l - f.w * .55, nx = f.bx + Math.sin(a) * d, ny = f.by - Math.cos(a) * d, q = Math.hypot(p.x - nx, p.y - ny); if (q < bd) { bd = q; best = i; } });
    return best;
  }

  // ---------- the salon room ----------
  function room(c, W, H) {
    var bg = CW.img("bg-salon"), col = CW.SALONC[CW.S.custom.salon], acc = CW.SALONC[CW.S.custom.salon2][2];
    if (bg) { var key = CW.S.custom.salon + "/" + CW.S.custom.salon2;
      if (room.key !== key) { room.key = key; var hue = function (hex) { var n = parseInt(hex.slice(1), 16); return CW.rgb2hsl(n >> 16, (n >> 8) & 255, n & 255)[0]; };   // the walls and the pink trim in her colors
        room.pic = CW.recolor(bg, [{ from: 160, to: 200, minS: .25, hue: CW.SALONC[CW.S.custom.salon][0] === "Teal" ? null : hue(col[2]) }, { from: 310, to: 352, minS: .3, hue: CW.SALONC[CW.S.custom.salon2][0] === "Pink" ? null : hue(acc) }]); }
      bg = room.pic; var s = Math.max(W / bg.width, H / bg.height); c.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2, bg.width * s, bg.height * s); return; }
    c.fillStyle = col[1]; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.35)"; for (var i = 0; i < W; i += 46) c.fillRect(i, 0, 18, H);
    var mw = Math.min(W * .86, H * .8), mh = H * .82, mx = (W - mw) / 2, my = H * .04;
    c.fillStyle = "#fff"; c.strokeStyle = "#23314a"; c.lineWidth = Math.max(3, W * .006); CW.rr(c, mx - 14, my - 14, mw + 28, mh + 28, 30); c.fill(); c.stroke();
    var g = c.createLinearGradient(mx, my, mx + mw, my + mh); g.addColorStop(0, "#eaf7ff"); g.addColorStop(.5, "#cfe9f7"); g.addColorStop(1, "#f4fbff"); c.fillStyle = g; CW.rr(c, mx, my, mw, mh, 20); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.moveTo(mx + mw * .12, my + 8); c.lineTo(mx + mw * .3, my + 8); c.lineTo(mx + mw * .08, my + mh * .5); c.lineTo(mx + 8, my + mh * .5); c.closePath(); c.fill();
    var n = Math.max(4, Math.round(mw / 70)); c.lineWidth = 2;
    for (i = 0; i <= n; i++) { [my - 7, my + mh + 7].forEach(function (yy) { c.fillStyle = "#fff6c4"; c.beginPath(); c.arc(mx + mw * i / n, yy, Math.min(9, W * .016), 0, 7); c.fill(); c.stroke(); }); }
    c.fillStyle = acc; c.fillRect(0, H * .93, W, H * .07); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, H * .93, W, 4);
  }

  // ---------- screen ----------
  function layout() { var d = CW.fit(cv), W = cv.width, H = cv.height, s = Math.min(W / HW, H / HH) * .98; view = { s: s, ox: (W - HW * s) / 2, oy: (H - HH * s) / 2 + H * .01, d: d }; }
  // for the phone salon screen (js/phone.js): the tool in hand, its colours, and where the head or hand sits on the canvas
  CW.salPeek = function () { return S && C ? { tool: S.tool, station: S.station, col: S.col, view: view, cv: cv, w: HW, h: HH, skin: C.w.skin, hair: C.hair.color, name: C.w.name, say: C.def.req ? C.def.say : "Free style: anything goes!" } : null; };
  function toH(e) { var r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * view.d - view.ox) / view.s, y: ((e.clientY - r.top) * view.d - view.oy) / view.s }; }
  function draw() {
    layout(); x.setTransform(1, 0, 0, 1, 0, 0); room(x, cv.width, cv.height);
    x.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    if (S.station === "n") renderHand(x, C); else renderHead(x, C);
    for (var i = 0; i < parts.length; i++) { var p = parts[i]; x.globalAlpha = clamp(p.life * 2, 0, 1);
      if (p.k === "bub") { x.fillStyle = "rgba(255,255,255,.85)"; x.strokeStyle = "#9fd8f5"; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.stroke(); }
      else if (p.k === "spark") { x.fillStyle = p.c; CW.star(x, p.x, p.y, p.r, 4, .3); x.fill(); }
      else { x.fillStyle = p.c; x.fillRect(p.x, p.y, p.r, p.r * 2.4); } }
    x.globalAlpha = 1;
  }
  function loop(now) {
    if (!S || CW.screen() !== "salon") return;
    raf = requestAnimationFrame(loop);
    var dt = loop.l ? Math.min(.05, (now - loop.l) / 1000) : 0; loop.l = now;
    if (parts.length) { need = true; for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life -= dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.k === "bit") p.vy += 600 * dt; if (p.life <= 0) parts.splice(i, 1); } }
    if (S.timeLeft != null && !CW.paused && !$("ovMsg").classList.contains("on")) {
      S.timeLeft -= dt; var s = Math.max(0, Math.ceil(S.timeLeft)), el = $("salTimer"), txt = Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60;
      if (el.textContent !== txt) { el.textContent = txt; el.classList.toggle("low", s <= 20); if (s <= 10 && s > 0) CW.sfx("tick"); }
      if (S.timeLeft <= 0) { S.timeLeft = null; S.timeUp = true; CW.toast("Time's up! Closing time!"); doneClient(); return; }
    }
    if (need) { need = false; draw(); }
  }
  function sparkle(px, py, n, c) { if (CW.reduced) n = Math.min(n, 3); for (var i = 0; i < n; i++) parts.push({ k: "spark", x: px + rand(-50, 50), y: py + rand(-50, 50), r: rand(6, 14), vy: -30, life: rand(.4, .9), c: c || "#ffd23f" }); }

  // ---------- tool icons ----------
  function icon(id, c0) {
    var c = c0.getContext("2d"), real = REAL_ICON[id] && CW.img(REAL_ICON[id]); c.clearRect(0, 0, 60, 60);
    if (real) { c.drawImage(real, 2, 2, 56, 56); return; }
    c.save(); c.lineWidth = 3; c.strokeStyle = "#23314a"; c.lineJoin = c.lineCap = "round"; c.fillStyle = "#ff3e8f";
    function bottle(col) { c.fillStyle = col; CW.rr(c, 18, 24, 24, 30, 6); c.fill(); c.stroke(); c.fillStyle = "#23314a"; CW.rr(c, 24, 8, 12, 16, 3); c.fill(); }
    switch (id) {
      case "wash": c.fillStyle = "#e9f8ff"; [[20, 38, 14], [38, 30, 12], [30, 16, 9], [46, 46, 7]].forEach(function (b) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 7); c.fill(); c.stroke(); }); break;
      case "cut": c.beginPath(); c.moveTo(16, 8); c.lineTo(40, 40); c.moveTo(44, 8); c.lineTo(20, 40); c.stroke(); c.fillStyle = "#ff3e8f"; c.beginPath(); c.arc(16, 46, 8, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(44, 46, 8, 0, 7); c.fill(); c.stroke(); break;
      case "grow": bottle("#7bd13c"); c.fillStyle = "#ffd23f"; CW.star(c, 46, 14, 9, 4, .3); c.fill(); c.stroke(); break;
      case "curl": c.translate(30, 30); c.rotate(-.7); c.fillStyle = "#b9c2cc"; CW.rr(c, -5, -26, 10, 34, 4); c.fill(); c.stroke(); c.fillStyle = "#ff3e8f"; CW.rr(c, -7, 8, 14, 20, 4); c.fill(); c.stroke(); c.strokeStyle = "#8b4a1e"; c.beginPath(); c.arc(0, -10, 12, .4, 5.4); c.stroke(); break;
      case "straight": c.translate(30, 30); c.rotate(-.7); c.fillStyle = "#8a4fe0"; CW.rr(c, -11, -26, 9, 52, 4); c.fill(); c.stroke(); CW.rr(c, 2, -26, 9, 52, 4); c.fill(); c.stroke(); break;
      case "style": c.fillStyle = "#12a5a5"; CW.rr(c, 8, 12, 44, 12, 4); c.fill(); c.stroke(); for (var i = 0; i < 7; i++) { c.beginPath(); c.moveTo(12 + i * 6, 24); c.lineTo(12 + i * 6, 46); c.stroke(); } break;
      case "color": bottle("#8a4fe0"); c.fillStyle = "#ff3e8f"; c.beginPath(); c.moveTo(48, 30); c.quadraticCurveTo(56, 42, 48, 46); c.quadraticCurveTo(40, 42, 48, 30); c.fill(); c.stroke(); break;
      case "streaks": c.strokeStyle = "#12a5a5"; c.lineWidth = 5; [14, 26, 38].forEach(function (q) { c.beginPath(); c.moveTo(q, 12); c.quadraticCurveTo(q + 10, 30, q, 50); c.stroke(); }); break;
      case "clips": c.restore(); clip(c, "bow", 30, 30, 15); c.save(); break;
      case "found": c.fillStyle = "#f2c9a0"; c.beginPath(); c.ellipse(30, 32, 20, 16, -.3, 0, 7); c.fill(); c.stroke(); break;
      case "blush": c.fillStyle = "#c9691c"; CW.rr(c, 26, 28, 8, 26, 3); c.fill(); c.stroke(); c.fillStyle = "#ff8fb5"; c.beginPath(); c.ellipse(30, 18, 15, 13, 0, 0, 7); c.fill(); c.stroke(); break;
      case "shadow": c.fillStyle = "#23314a"; CW.rr(c, 8, 16, 44, 28, 5); c.fill(); ["#8a4fe0", "#3aa0f0", "#ff3e8f"].forEach(function (col, i) { c.fillStyle = col; c.fillRect(12 + i * 13, 21, 10, 18); }); break;
      case "liner": c.translate(30, 30); c.rotate(.8); c.fillStyle = "#23314a"; CW.rr(c, -4, -24, 8, 40, 2); c.fill(); c.beginPath(); c.moveTo(-4, 16); c.lineTo(0, 26); c.lineTo(4, 16); c.fill(); break;
      case "mascara": c.translate(30, 30); c.rotate(.8); c.fillStyle = "#ff3e8f"; CW.rr(c, -6, 4, 12, 24, 3); c.fill(); c.stroke(); c.lineWidth = 2; for (var k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-7, -24 + k * 4.5); c.lineTo(7, -22 + k * 4.5); c.stroke(); } c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 4); c.stroke(); break;
      case "lipstick": c.fillStyle = "#ffd23f"; CW.rr(c, 20, 30, 20, 24, 3); c.fill(); c.stroke(); c.fillStyle = "#e0332f"; c.beginPath(); c.moveTo(23, 30); c.lineTo(23, 16); c.lineTo(37, 8); c.lineTo(37, 30); c.closePath(); c.fill(); c.stroke(); break;
      case "gems": case "ngem": c.restore(); clip(c, "diamond", 30, 30, 20); c.save(); break;
      case "wipe": c.fillStyle = "#fff"; c.beginPath(); c.arc(30, 30, 20, 0, 7); c.fill(); c.stroke(); c.globalAlpha = .4; c.beginPath(); c.arc(30, 30, 12, 0, 7); c.stroke(); break;
      case "shape": c.translate(30, 30); c.rotate(.7); c.fillStyle = "#b9c2cc"; CW.rr(c, -6, -26, 12, 40, 6); c.fill(); c.stroke(); c.fillStyle = "#ff3e8f"; CW.rr(c, -5, 12, 10, 16, 4); c.fill(); c.stroke(); break;
      case "polish": bottle("#ff3e8f"); break;
      case "design": c.translate(30, 52); c.fillStyle = "#12a5a5"; nailPath(c, 46, "round"); c.fill(); c.stroke(); c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(-12, -14); c.lineTo(12, -22); c.moveTo(-12, -28); c.lineTo(12, -36); c.stroke(); break;
      case "sticker": c.fillStyle = "#fff"; CW.rr(c, 8, 8, 44, 44, 10); c.fill(); c.stroke(); c.fillStyle = "#ffd23f"; CW.star(c, 30, 30, 15); c.fill(); c.stroke(); break;
      case "glitter": [[18, 18, 10], [42, 26, 8], [26, 44, 9]].forEach(function (g) { c.fillStyle = "#ffd23f"; CW.star(c, g[0], g[1], g[2], 4, .3); c.fill(); c.stroke(); }); break;
      case "remover": c.fillStyle = "#cfe9f7"; CW.rr(c, 16, 22, 28, 32, 6); c.fill(); c.stroke(); c.fillStyle = "#fff"; CW.rr(c, 24, 8, 12, 14, 3); c.fill(); c.stroke(); break;
    }
    c.restore();
  }

  // ---------- UI ----------
  function ui() {
    var st = C.def.st, el = $("salTabs"); el.innerHTML = "";
    [["h", "Hair"], ["m", "Makeup"], ["n", "Nails"]].forEach(function (t) {
      var b = document.createElement("button"); b.textContent = t[1]; b.className = S.station === t[0] ? "sel" : ""; b.disabled = st.indexOf(t[0]) < 0;
      b.onclick = function () { S.station = t[0]; S.tool = TOOLS[t[0]][0][0]; CW.sfx("tap"); ui(); need = true; }; el.appendChild(b);
    });
    el = $("salTools"); el.innerHTML = "";
    TOOLS[S.station].forEach(function (T) {
      var b = document.createElement("button"), c = document.createElement("canvas"); c.width = c.height = 60; icon(T[0], c);
      b.className = "tool" + (S.tool === T[0] ? " sel" : ""); b.dataset.tool = T[0]; b.appendChild(c); b.appendChild(document.createTextNode(T[1]));
      b.onclick = function () { S.tool = T[0]; CW.sfx("tap"); ui(); }; el.appendChild(b);
    });
    opts(); reqCard();
  }
  function chips(el, list, sel, cb) { list.forEach(function (it) { var b = document.createElement("button"); b.className = "chip" + (sel === it[0] ? " sel" : ""); b.textContent = it[1]; b.dataset.v = it[0]; b.onclick = function () { CW.sfx("tap"); cb(it[0]); }; el.appendChild(b); }); }
  function swatch(el, list, key) {
    list.forEach(function (it) { var b = document.createElement("button"); b.className = "colb" + (S.col[key] === it[0] ? " sel" : ""); b.style.background = it[0]; b.dataset.fam = it[1]; b.title = it[1]; b.setAttribute("aria-label", it[1] + " " + it[0]);
      b.onclick = function () { S.col[key] = it[0]; CW.sfx("tap"); opts(); }; el.appendChild(b); });
  }
  function stampBtns(el, list, sel, cb, drawer) {
    list.forEach(function (id) { var b = document.createElement("button"), c = document.createElement("canvas"); c.width = c.height = 60; drawer(c.getContext("2d"), id);
      b.className = "stb" + (sel === id ? " sel" : ""); b.dataset.v = id; b.setAttribute("aria-label", id); b.appendChild(c); b.onclick = function () { CW.sfx("tap"); cb(id); }; el.appendChild(b); });
  }
  function label(el, t) { var s = document.createElement("span"); s.className = "optlabel"; s.textContent = t; el.appendChild(s); }
  function opts() {
    var el = $("salOpts"), t = S.tool; el.innerHTML = "";
    var T = TOOLS[S.station].filter(function (q) { return q[0] === t; })[0];
    if (t === "style") { chips(el, STYLES, C.hair.style, setStyle); chips(el, [["bangs", C.hair.bangs ? "Bangs: on" : "Bangs: off"]], C.hair.bangs ? "bangs" : "", function () { C.hair.bangs = !C.hair.bangs; C.own = false; CW.sfx("snip"); changed(); opts(); }); }
    else if (t === "color") swatch(el, SC, "hair");
    else if (t === "streaks") { swatch(el, SC, "hl"); chips(el, [["x", "Wash out"]], "", function () { C.hl.getContext("2d").clearRect(0, 0, HW, HH); C.hlN = 0; changed(); }); }
    else if (t === "clips") { stampBtns(el, CLIPS, S.clip, function (v) { S.clip = v; opts(); }, function (c, id) { clip(c, id, 30, 30, 15); }); chips(el, [["u", "Undo"]], "", function () { C.acc.pop(); changed(); }); label(el, "Tap the hair to clip it on"); }
    else if (t === "blush") { swatch(el, BLUSH, "blush"); label(el, "Brush it on the cheeks"); }
    else if (t === "shadow") swatch(el, SC.slice(1), "shadow");
    else if (t === "lipstick") swatch(el, [["#e0332f", "red"], ["#ba0c2f", "red"], ["#ff3e8f", "pink"], ["#ffb3d1", "pink"], ["#ff7a1a", "orange"], ["#8a4fe0", "purple"], ["#8b4a1e", "brown"], ["#12a5a5", "teal"]], "lips");
    else if (t === "gems") { stampBtns(el, GEMS, S.gem, function (v) { S.gem = v; opts(); }, function (c, id) { clip(c, id, 30, 30, 16); }); chips(el, [["u", "Undo"]], "", function () { C.gems.pop(); changed(); }); label(el, "Tap the face"); }
    else if (t === "shape") chips(el, SHAPES.map(function (s) { return [s, s.charAt(0).toUpperCase() + s.slice(1)]; }), C.shape, function (v) { C.shape = v; CW.sfx("snip"); changed(); opts(); });
    else if (t === "polish") swatch(el, SC, "polish");
    else if (t === "design") { chips(el, DESIGNS, S.design, function (v) { S.design = v; opts(); }); label(el, "Tap a nail"); }
    else if (t === "sticker") { stampBtns(el, NSTICK, S.sticker, function (v) { S.sticker = v; opts(); }, function (c, id) { c.translate(30, 30); nsticker(c, id, 20); }); label(el, "Tap a nail"); }
    else label(el, T && T[2] || "");
  }
  function setStyle(v) {
    var h = C.hair;
    if ((v === "pony" || v === "braids" || v === "side" || v === "bun" || v === "buns" || v === "updo") && h.len < 1) { CW.toast("The hair is too short for that. Use Grow first!"); return; }
    if (v === "spiky" && h.len > 0) { CW.toast("Spikes need short hair. Cut it first!"); return; }
    if (v === "down" && h.len === 0 && h.style === "spiky") { h.style = "down"; } else h.style = v;
    C.own = false; CW.sfx("pick"); sparkle(300, 150, 6); changed(); opts();
  }
  function count() { return C.def.req ? C.def.req.filter(function (r) { return r.ok(C); }).length : 0; }
  function reqCard() {
    var el = $("salReq"), d = C.def, img = C.w.face && CW.has("face-" + C.id) ? '<img src="' + CW.url("face-" + C.id) + '" alt="">' : "";
    el.innerHTML = img + '<span class="rq"><b>' + C.w.name + (S.clients.length > 1 ? " (" + (S.ci + 1) + " of " + S.clients.length + ")" : "") + "</b><span>" + (d.req ? d.say : "Free style: anything goes!") + "</span></span>" +
      (d.req ? '<span class="cnt">' + count() + "/" + d.req.length + " &#10003;</span>" : "");
  }
  function reqList() { return '<ul class="reqlist">' + C.def.req.map(function (r) { return '<li class="' + (r.ok(C) ? "ok" : "") + '">' + r.t + "</li>"; }).join("") + "</ul>"; }
  $("salReq").onclick = function () { if (!C) return; CW.sfx("tap"); CW.msg("<h2>" + C.w.name + "</h2><p>\u201c" + (C.def.req ? C.def.say : "Do whatever you like!") + "\u201d</p>" + (C.def.req ? reqList() : ""), [["OK", null, "pink"]]); };
  function changed() {
    need = true; if (!C.def.req) return;
    C.def.req.forEach(function (r, i) { var ok = r.ok(C); if (ok && !C.done[i]) { C.done[i] = 1; CW.sfx("check"); CW.toast("\u2713 " + r.t, 1300); } else if (!ok) C.done[i] = 0; });
    reqCard();
  }

  // ---------- touch ----------
  var D = null;
  function soft(c, px, py, r, col, a) { var g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(255,255,255,0)"); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); c.globalAlpha = 1; }
  function inEl(p, cx, cy, rx, ry) { var a = (p.x - cx) / rx, b = (p.y - cy) / ry; return a * a + b * b <= 1; }
  function paintAt(p, d) {
    var t = S.tool, h = C.hair, m = C.mkc.getContext("2d"), z = C.z, F = C.F, n, nl;
    switch (t) {
      case "wash": C.wash += d; if (Math.random() < .5) parts.push({ k: "bub", x: p.x + rand(-30, 30), y: p.y + rand(-30, 30), r: rand(6, 18), vy: -20, life: rand(.6, 1.4) });
        if (!C.washed && C.wash > 900) { C.washed = true; CW.sfx("sparkle"); sparkle(300, 200, 14, "#9fd8f5"); CW.toast("Squeaky clean!"); changed(); } break;
      case "curl": case "straight": C.rub += d; if (Math.random() < .2) parts.push({ k: "spark", x: p.x, y: p.y, r: 8, vy: -40, life: .5, c: "#ffd23f" });
        if (C.rub > 520) { C.rub = 0; C.own = false; var was = h.tex; h.tex = clamp(h.tex + (t === "curl" ? 1 : -1), 0, 2); if (h.tex !== was) { CW.sfx("sparkle"); CW.toast(["Straight and smooth", "Soft waves", "Bouncy curls!"][h.tex], 1100); changed(); } } break;
      case "color": if (!h.to || h.to !== S.col.hair) { if (S.col.hair === h.color) break; h.to = S.col.hair; h.prog = 0; } C.own = false;
        h.prog += d / 650; if (h.prog >= 1) { h.color = h.to; h.to = null; h.prog = 0; CW.sfx("sparkle"); sparkle(300, 220, 12, h.color); changed(); } break;
      case "streaks": C.own = false; var hc = C.hl.getContext("2d"); hc.strokeStyle = S.col.hl; hc.lineWidth = 16; hc.lineCap = "round"; hc.globalAlpha = .9; hc.beginPath(); hc.moveTo(D.last.x, D.last.y); hc.lineTo(p.x, p.y); hc.stroke();
        C.hlN += d; C.hlFam = fam(S.col.hl); if (C.hlN > 250 && C.hlN - d <= 250) changed(); break;
      case "found": soft(m, p.x, p.y, 52, shade(C.w.skin, .35), .07); z.found++; break;
      case "blush": soft(m, p.x, p.y, 40, S.col.blush, .11); if (inEl(p, F.chL[0], F.chL[1], 56, 44)) z.blushL++; if (inEl(p, F.chR[0], F.chR[1], 56, 44)) z.blushR++; if (z.blushL === 5 || z.blushR === 5) changed(); break;
      case "shadow": soft(m, p.x, p.y, 17, S.col.shadow, .2); n = 0; if (inEl(p, F.eL, F.ey - 28, 46, 30)) { z.shL++; n = 1; } if (inEl(p, F.eR, F.ey - 28, 46, 30)) { z.shR++; n = 1; } if (n) { C.fShadow = fam(S.col.shadow); if (z.shL === 4 || z.shR === 4 || (z.shL > 4 && z.shR > 4)) changed(); } break;
      case "lipstick": if (C.R) m = C.lipc.getContext("2d"); m.save(); if (!C.R) { lipsPath(m); m.clip(); } m.fillStyle = S.col.lips; m.globalAlpha = .55; m.beginPath(); m.arc(p.x, p.y, C.R ? 17 : 13, 0, 7); m.fill(); m.restore(); if (inEl(p, F.lx, F.ly, 56, 32)) { z.lips++; C.fLips = fam(S.col.lips); if (z.lips === 8 || z.lips % 6 === 0) changed(); } break;
      case "liner": var lc = C.lin.getContext("2d"); lc.strokeStyle = "#16161c"; lc.lineWidth = 4; lc.lineCap = "round"; lc.beginPath(); lc.moveTo(D.last.x, D.last.y); lc.lineTo(p.x, p.y); lc.stroke(); if (p.y > F.ey - 50 && p.y < F.ey + 40) { z.liner += d; if (z.liner >= 60 && z.liner - d < 60) changed(); } break;
      case "mascara": if (inEl(p, F.eL, F.ey - 8, 60, 44) || inEl(p, F.eR, F.ey - 8, 60, 44)) { var b4 = C.mascara; C.mascara = Math.min(1, C.mascara + d / 260); if (C.mascara >= 1 && b4 < 1) { CW.sfx("sparkle"); changed(); } } break;
      case "wipe": [m, C.lin.getContext("2d"), C.lipc.getContext("2d")].forEach(function (q) { q.save(); q.globalCompositeOperation = "destination-out"; q.beginPath(); q.arc(p.x, p.y, 32, 0, 7); q.fill(); q.restore(); });
        if (inEl(p, F.chL[0], F.chL[1], 60, 50)) z.blushL = 0; if (inEl(p, F.chR[0], F.chR[1], 60, 50)) z.blushR = 0; if (inEl(p, F.eL, F.ey - 28, 50, 36)) z.shL = 0; if (inEl(p, F.eR, F.ey - 28, 50, 36)) z.shR = 0; if (inEl(p, F.lx, F.ly, 56, 34)) z.lips = 0;
        if (p.y > F.ey - 50 && p.y < F.ey + 40) z.liner = 0; if (inEl(p, F.eL, F.ey - 8, 50, 36) || inEl(p, F.eR, F.ey - 8, 50, 36)) C.mascara = 0;
        C.gems = C.gems.filter(function (g) { return Math.hypot(g.x - p.x, g.y - p.y) > 30; }); changed(); break;
      case "polish": n = nailAt(p); if (n < 0) break; nl = C.nails[n]; if (nl.color === S.col.polish) break; if (nl.pc !== S.col.polish) { nl.pc = S.col.polish; nl.p = 0; }
        nl.p += Math.max(d, 2) / 55; if (nl.p >= 1) { nl.color = nl.pc; nl.fam = fam(nl.color); nl.pc = null; nl.p = 0; CW.sfx("pop"); changed(); } break;
      case "glitter": n = nailAt(p); if (n < 0) break; nl = C.nails[n]; if (nl.glitter) break; nl.gp += Math.max(d, 2) / 55; if (nl.gp >= 1) { nl.glitter = true; nl.gp = 0; CW.sfx("sparkle"); changed(); } break;
    }
    need = true;
  }
  function tapAt(p) {
    var t = S.tool, h = C.hair, n, nl;
    switch (t) {
      case "grow": if (h.len < 3) { C.own = false; h.len++; if (h.style === "spiky") h.style = "down"; if (h.style === "buzz") h.style = "down"; CW.sfx("sparkle"); sparkle(p.x, p.y, 10, "#7bd13c"); changed(); } else CW.toast("That's as long as it gets!"); break;
      case "clips": if (C.acc.length < 12 && p.y < 690) { C.acc.push({ type: S.clip, x: p.x, y: p.y }); CW.sfx("pop"); changed(); } break;
      case "gems": if (C.gems.length < 16 && inEl(p, 300, 310, 150, 180)) { C.gems.push({ type: S.gem, x: p.x, y: p.y }); CW.sfx("pop"); changed(); } break;
      case "design": n = nailAt(p); if (n >= 0) { C.nails[n].design = S.design; CW.sfx("pop"); changed(); } break;
      case "sticker": n = nailAt(p); if (n >= 0) { C.nails[n].sticker = S.sticker; CW.sfx("pop"); changed(); } break;
      case "ngem": n = nailAt(p); if (n >= 0) { C.nails[n].gem = !C.nails[n].gem; CW.sfx("pop"); changed(); } break;
      case "remover": n = nailAt(p); if (n >= 0) { nl = C.nails[n]; nl.color = nl.fam = nl.pc = nl.sticker = null; nl.p = nl.gp = 0; nl.design = "plain"; nl.glitter = nl.gem = false; CW.sfx("back"); changed(); } break;
      default: paintAt(p, 3);
    }
  }
  function snip() {
    var h = C.hair;
    if (h.style === "buzz" || h.len === 0) { CW.toast("It can't get any shorter. Try Grow!"); return; }
    C.own = false; h.len--; if (h.len === 0 && UP[h.style]) h.style = "down";
    CW.sfx("snip"); var col = hairCol(h);
    if (!CW.reduced) for (var i = 0; i < 16; i++) parts.push({ k: "bit", x: rand(140, 460), y: ENDY[h.len] + rand(-10, 30), r: rand(3, 6), vx: rand(-40, 40), vy: rand(-80, 40), life: rand(.6, 1.1), c: col });
    CW.toast(["Short crop", "Chin-length bob", "Shoulder length"][h.len], 1100); changed();
  }
  cv.addEventListener("pointerdown", function (e) {
    if (!S || D || CW.paused) return; e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    var p = toH(e); D = { id: e.pointerId, last: p, start: p, dist: 0 };
    if (S.tool !== "cut") tapAt(p);
  });
  cv.addEventListener("pointermove", function (e) {
    if (!D || e.pointerId !== D.id) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e];
    for (var i = 0; i < evs.length; i++) {
      var p = toH(evs[i]), d = Math.hypot(p.x - D.last.x, p.y - D.last.y); if (d < 2) continue;
      D.dist += d;
      if (S.tool === "cut") { if (D.dist > 130 && !D.cut) { D.cut = true; snip(); } }
      else if ({ grow: 1, clips: 1, gems: 1, design: 1, sticker: 1, ngem: 1, remover: 1, shape: 1, style: 1 }[S.tool]) { /* tap tools */ }
      else { var steps = Math.max(1, Math.round(d / 9)); for (var k = 1; k <= steps; k++) { var q = { x: D.last.x + (p.x - D.last.x) * k / steps, y: D.last.y + (p.y - D.last.y) * k / steps }; paintAt(q, d / steps); D.last = q; } }
      D.last = p;
    }
  });
  function up(e) { if (D && (!e || e.pointerId === D.id)) { if (S && S.tool === "cut" && !D.cut && D.dist < 130) CW.toast("Swipe all the way across the hair to snip"); D = null; } }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  window.addEventListener("resize", function () { need = true; });
  window.addEventListener("keydown", function (e) { if (CW.screen() === "salon" && S && e.key === "Escape") CW.pause(!CW.paused); });

  // ---------- flow ----------
  var ALLART = ["frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5", "bg-salon", "face-erica", "face-gideon", "face-caleb", "face-corbin", "face-courtnee", "head-courtnee-bald", "glasses-erica", "glasses-caleb", "claire-present", "claire-spray", "bg-gallery"].concat(Object.keys(REAL_ICON).map(function (k) { return REAL_ICON[k]; })).concat(NSTICK.map(function (s) { return "nsticker-" + s; }))
    .concat(WIGS.map(function (s) { return "wig-" + s; })).concat(["hand-0", "hand-1", "hand-2"]).concat(Object.keys(REAL).map(function (k) { return "head-" + REAL[k][0]; })).concat(Object.keys(REAL).map(function (k) { return "lips-" + REAL[k][0]; }));
  CW.startSalon = function (opt) {
    CW.loadArt(ALLART, function () {
      if (opt.free) return pickFree();
      if (opt.uncle) { S = { lv: -1, uncle: true, ci: 0, clients: [uncleCard()], got: 0, of: 0, timeLeft: null, col: {}, photos: [] }; return seat(); }
      var L = LEVELS[opt.level];
      S = { lv: opt.level, ci: 0, clients: L.clients, got: 0, of: 0, timeLeft: L.time || null, col: {}, photos: [] };
      seat();
    });
  };
  function pickFree() {
    var html = "<h2>Free style</h2><p>Who's in the chair?</p><div class='row wrap'>";
    Object.keys(WHO).forEach(function (id) { html += '<button class="pill" data-w="' + id + '" style="border-radius:14px">' + (WHO[id].kind === "m" ? "Head " + (+id.charAt(1) + 1) : WHO[id].name) + "</button>"; });
    CW.msg(html + "</div>", [["Back", function () { CW.openLevels("salon"); }]]);
    var bs = $("msgBox").querySelectorAll("[data-w]");
    for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { CW.closeMsg(); CW.sfx("pick"); S = { lv: -1, ci: 0, clients: [{ who: this.dataset.w, st: "hmn" }], got: 0, of: 0, timeLeft: null, col: {}, photos: [] }; seat(); };
  }
  function seat() {
    var d = S.clients[S.ci]; newClient(d);
    S.station = d.st.charAt(0); S.tool = TOOLS[S.station][0][0];
    S.col = { hair: "#ff3e8f", hl: "#12a5a5", blush: BLUSH[0][0], shadow: "#8a4fe0", lips: "#e0332f", polish: "#ff3e8f" }; S.clip = "bow"; S.gem = "diamond"; S.design = "french"; S.sticker = "star";
    $("salTimer").hidden = S.timeLeft == null; $("salTimer").textContent = "";
    $("scr-salon").style.background = CW.SALONC[CW.S.custom.salon][1];
    CW.show("salon"); ui(); need = true; cancelAnimationFrame(raf); loop.l = 0; raf = requestAnimationFrame(loop);
    if (d.req) {
      var img = C.w.face && CW.has("face-" + C.id) ? '<img class="pose" style="height:110px" src="' + CW.url("face-" + C.id) + '" alt="">' : "";
      CW.msg(CW.poses(img, true) + "<h2>" + C.w.name + (S.clients.length > 1 ? " <small>(" + (S.ci + 1) + " of " + S.clients.length + ")</small>" : "") + "</h2><p>\u201c" + d.say + "\u201d</p>" + reqList() + "<p><small>Tap the card at the top any time to see this list.</small></p>", [["Let's go!", null, "pink"]]);
    }
  }
  function photo() {
    var c = mk(640, 480), q = c.getContext("2d"); room(q, 640, 480);
    var st = C.def.st, s;
    if (st === "n") { s = 480 / HH * .98; q.setTransform(s, 0, 0, s, (640 - HW * s) / 2, 4); renderHand(q, C); }
    else { s = 480 / HH * .98; q.setTransform(s, 0, 0, s, (640 - HW * s) / 2 - (st.indexOf("n") >= 0 ? 70 : 0), 6); renderHead(q, C);
      if (st.indexOf("n") >= 0) { q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = "#fff"; q.strokeStyle = "#23314a"; q.lineWidth = 4; CW.rr(q, 440, 250, 186, 216, 14); q.fill(); q.stroke(); q.save(); CW.rr(q, 440, 250, 186, 216, 14); q.clip(); q.setTransform(.3, 0, 0, .3, 443, 256); renderHand(q, C); q.restore(); } }
    q.setTransform(1, 0, 0, 1, 0, 0); return c;
  }
  function doneClient() {
    var d = C.def, n = d.req ? count() : 0, of = d.req ? d.req.length : 0, f = of ? n / of : 1, stars = !d.req ? 3 : f >= .99 ? 3 : f >= .6 ? 2 : f >= .3 ? 1 : 0;
    S.got += n; S.of += of;
    if (S.uncle && stars > (CW.S.uncle.salon || 0)) { CW.S.uncle.salon = stars; CW.save(); }
    var pic = photo(); CW.sfx("camera");
    var prev = document.createElement("canvas"); prev.width = 320; prev.height = 250; CW.framed(prev.getContext("2d"), pic, 4, 4, 4, 308, 236);
    var last = S.ci + 1 >= S.clients.length || S.timeUp;
    function next() { if (S.lv < 0) return CW.openLevels("salon"); if (last) return finishLevel(); S.ci++; seat(); }
    var html = "<h2>" + (d.req ? (stars === 3 ? "Perfect! " + C.w.name + " loves it!" : stars ? C.w.name + " likes it!" : "Hmm, not what " + C.w.name + " asked for") : "What a look!") + "</h2><div id='salPhoto'></div>" +
      (d.req ? '<div class="bigstars">' + CW.starsHTML(stars) + "</div>" + reqList() : "");
    CW.msg(html, [["Hang the photo", function () { CW.hang({ pic: pic, kind: "salon", ideas: [C.w.name + "'s New Look", "Salon Day"], done: next }); }], [S.lv < 0 ? "Done" : last ? "Finish" : "Next client", next, "pink"]]);
    $("salPhoto").appendChild(prev); prev.style.cssText = "width:min(100%,250px);height:auto";
  }
  $("salDone").onclick = function () {
    if (!C) return; CW.sfx("tap");
    var d = C.def;
    if (d.req && count() < d.req.length) CW.msg("<h2>All done?</h2><p>" + count() + " of " + d.req.length + " things on the card are finished.</p>" + reqList(), [["Take the photo", doneClient, "pink"], ["Keep working"]]);
    else doneClient();
  };
  function finishLevel() {
    var f = S.of ? S.got / S.of : 1, stars = f >= .9 ? 3 : f >= .6 ? 2 : f >= .3 ? 1 : 0, lv = S.lv, L = LEVELS[lv];
    if (stars) { CW.setStars("salon", lv, stars); CW.sfx("win"); } else CW.sfx("aww");
    var pose = CW.has("claire-present") ? '<img class="pose" src="' + CW.url("claire-present") + '" alt="">' : "", btns = [];
    if (stars && lv < 4) btns.push(["Next level", function () { CW.startSalon({ level: lv + 1 }); }, "pink"]);
    btns.push([stars ? "Play again" : "Try again", function () { CW.startSalon({ level: lv }); }, stars && lv < 4 ? "" : "pink"]); btns.push(["Back", function () { CW.openLevels("salon"); }]);
    CW.msg(CW.poses(pose) + "<h2>" + L.name + (stars ? " done!" : "") + "</h2><div class='bigstars'>" + CW.starsHTML(stars) + "</div><p>" + S.got + " of " + S.of + " requests matched." + (S.timeUp ? " The clock ran out!" : "") + "</p>" + (stars ? "" : "<p>Read each card and tick off the list. You can do it!</p>"), btns);
    S = null; C = null;
  }
  CW.salonDebug = function () { return { S: S, C: C, changed: changed, count: count }; };
  CW.salonIcon = icon;
})();
