// Taleborn: the Midnight Marquee part 3. The Carnival of Grins (MAR-S02 "Three Red Balloons": the funhouse, the
// ferris wheel and the storm drain), Static Video & the Old Well (five overdue tapes, the Wellwisp's tangled tape
// and the rewind, the shelf gauntlet and MAR-C3 Professor Static; MAR-S03 the Cursed Tape), Deadmart Mall (a Night
// Ferry stop: three wings of shopping zombie-bunnies, the food court's lost recipe, the food-court gauntlet and
// MAR-C4 Bonnie Graves) and the Old Farmhouse & Cornfield (a Night Ferry stop with its own Challengers).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const MK = TB.MAR_KIT, REALM = MK.REALM;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo, rows } = MK.K;
  const L = TB.LOOKS;
  const NIGHT = { grass: "#3a2030", grass2: "#341c2c", path: "#7a4a5a", tall: "#5a3a4a", wall: "#14101a", water: "#1a1a2a", battleBg: "night", realm: REALM, dark: true };
  const done = (c) => c.now >= c.need;
  const gauntlet = (o) => tr(Object.assign({ dir: "down" }, o, { trainer: Object.assign({ sight: 2, prize: 2600 }, o.trainer) }));

  Object.assign(TB.ITEMS, {
    redballoon: { name: "Red Balloon", desc: "One of Pip's red balloons. A Balloonatic holding three floats down a storm drain and comes up a Grinmire.", key: true, price: 0 },
    carnivalpass: { name: "Carnival Pass", desc: "Free funhouse rides forever. Pip won't be joining you.", key: true, price: 0 },
    overduetape: { name: "Overdue Tape", desc: "A Static Video tape, forty years overdue.", key: true, price: 0 },
    cursedtape: { name: "Cursed Tape", desc: "A blank black tape. Show it to a Tapehaunt and wait seven days.", key: true, price: 0 },
    staticcoil: { name: "Static Coil", desc: "From the back of the old TV. Volt Echoes love it. Don't lick it.", key: true, price: 0 },
    survivorkit: { name: "Survivor's Kit", desc: "Bandages, a granola bar and a whistle. Never leave home without it.", key: true, price: 0 },
    lostrecipe: { name: "Lost Recipe", desc: "DEADMART FOOD COURT: WORLD-FAMOUS PRETZELS. The secret ingredient is 'more butter.'", key: true, price: 0 },
  });

  // ======================================================================
  //  THE CARNIVAL OF GRINS
  // ======================================================================
  function drawWheel(px, py, t) {
    ctx.strokeStyle = "#c8a040"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px + 32, py - 90, 110, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = t * 0.2 + (i * Math.PI) / 4; ctx.beginPath(); ctx.moveTo(px + 32, py - 90); ctx.lineTo(px + 32 + Math.cos(a) * 110, py - 90 + Math.sin(a) * 110); ctx.stroke();
      ctx.fillStyle = i % 2 ? "#e83a3a" : "#f2c232"; ctx.fillRect(px + 22 + Math.cos(a) * 110, py - 98 + Math.sin(a) * 110, 20, 16); }
  }
  function drawTent(px, py, t) { for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#e83a3a" : "#fff4d0"; ctx.beginPath(); ctx.moveTo(px + 32, py - 120); ctx.lineTo(px - 70 + i * 34, py + 40); ctx.lineTo(px - 36 + i * 34, py + 40); ctx.fill(); } }
  function drawDrain(px, py) { TB.rr(px + 10, py + 26, 44, 24, 6, "#2a2a30", "#0a0a10", 3); ctx.strokeStyle = "#5a5a64"; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px + 16 + i * 10, py + 28); ctx.lineTo(px + 16 + i * 10, py + 48); ctx.stroke(); } }
  const balloons = () => Object.keys(S().marBalloons || {}).length;
  (function () {
    const W = 30, H = 24, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 0, 12, W - 1, 12, "="); rect(g, 14, 3, 15, 20, "="); put(g, W - 1, 12, "=");
    rect(g, 3, 15, 10, 20, '"'); rect(g, 19, 15, 26, 20, '"');
    for (const [x, y] of [[2, 2], [27, 2], [6, 9], [23, 9]]) put(g, x, y, "L");
    put(g, 12, 13, "n");
    const tents = { fun: { x: 3, y: 3, w: 6, h: 4, roof: "#e83a3a", wall: "#fff4d0", label: "Funhouse" }, fortune: { x: 21, y: 4, w: 4, h: 3, roof: "#5a2a8a", wall: "#e8d8f0", label: "Fortune Teller" } };
    TB.MAPS.mar_carnival = Object.assign({}, NIGHT, {
      name: "Carnival of Grins", tiles: strs(g), overlay: MK.darkFx(0.7), grass: "#2a1a2a", grass2: "#261626",
      encounters: { rate: 0.12, table: [["Croakle", 93, 95, 4], ["Balloonatic", 94, 96, 3], ["Grinmire", 95, 96, 2], ["Fuzzlet", 93, 95, 3]] },
      buildings: [door(tents.fun, "mar_funhouse", { x: 5, y: 6 }), door(tents.fortune, "mar_fortune", { x: 4, y: 5 })],
      signs: [{ x: 12, y: 13, text: ["CARNIVAL OF GRINS. Smile! (Mandatory.)", "WEST: cable car to the Lobby. EAST: rope bridge to Static Video and the Old Well."] }],
      warps: [{ x: 0, y: 12, to: "mar_lobby", tx: 33, ty: 14, dir: "left" }, { x: W - 1, y: 12, to: "mar_static", tx: 1, ty: 10, dir: "right" }],
      objects: [
        { x: 15, y: 3, draw: (px, py, t) => drawWheel(px, py, t), use: () => TB.MAR3.balloon(1) },
        { x: 9, y: 9, draw: (px, py, t) => drawTent(px, py, t) },
        { x: 24, y: 21, draw: (px, py) => drawDrain(px, py), use: () => TB.MAR3.balloon(2) },
      ],
      npcs: [
        { id: "cg_pip", x: 13, y: 15, look: L.vendor, dir: "down", talk: () => TB.MAR3.pip() },
        { id: "cg_lou", x: 18, y: 11, look: L.challenger2, dir: "down", talk: async () => { await say("RING-TOSS BARKER LOU", "Step right up! Win a prize! The prizes are haunted! Step right up!"); } },
        { id: "cg_gus", x: 17, y: 4, look: L.elder, dir: "left", talk: async () => { await say("FERRIS WHEEL OPERATOR GUS", "Wheel's been stuck at the top for forty years. Eh. Great view."); } },
        { id: "cg_mo", x: 10, y: 13, look: L.kid, dir: "right", talk: async () => { await say("COTTON CANDY KID MO", "It's blue cotton candy. It glows. I've eaten nine. I can see sounds."); } },
        { id: "cg_bruno", x: 25, y: 13, look: L.logger || L.challenger, dir: "down", talk: async () => { await say("STRONGMAN BRUNO", "I'm the strongest man in the carnival! I'm also very scared of the storm drains. Both things."); } },
        tr({ id: "cg_clown", x: 6, y: 14, look: L.vendor, dir: "right", trainer: { id: "cg_clown", name: "CLOWN CAR CLAUDE", sight: 3, team: () => [raw("Balloonatic", 95), raw("Croakle", 95), raw("Grinmire", 96)],
          intro: ["HONK! Fourteen of us came out of the car. I'm the one who battles."], winLines: ["HONK. ...sad honk."], prize: 2150 } }),
        tr({ id: "cg_acrobat", x: 22, y: 17, look: L.scream, dir: "left", trainer: { id: "cg_acrobat", name: "TRAPEZE ARTIST TESS", sight: 3, team: () => [raw("Ringeye", 95), raw("Balloonatic", 96), raw("Bigtopor", 96)],
          intro: ["No net! No fear! A little fear. Battle!"], winLines: ["And she sticks the landing! ...On the loss. Ow."], prize: 2150 } }),
      ],
      onEnter: async () => { TB.banner("Carnival of Grins"); },
    });
    const ox = (b) => out(b, "mar_carnival");
    room("mar_funhouse", { name: "Funhouse", w: 13, h: 9, exit: ox(tents.fun), floor: "#e8d8f0", floor2: "#d8c8e0", wall: "#5a2a5a", carpet: "#e83a3a",
      build: (g) => { for (let x = 1; x <= 11; x += 2) put(g, x, 2, "K"); rect(g, 3, 4, 9, 4, "K"); put(g, 6, 4, "F"); },
      extra: { realm: REALM, battleBg: "night",
        objects: [{ x: 6, y: 1, use: () => TB.MAR3.balloon(0), draw: (px, py, t) => { if (!(S().marBalloons || {})[0] && TB.flag("MAR_S02_ON")) { ctx.fillStyle = "#e0303a"; ctx.beginPath(); ctx.ellipse(px + 32, py + 10 + Math.sin(t * 2) * 4, 14, 18, 0, 0, 7); ctx.fill(); } } }],
        npcs: [{ id: "fh_mirror", x: 2, y: 5, look: L.buff, dir: "right", talk: async () => { await say("FUNHOUSE MIRROR GUY", "Every mirror shows you a little scarier. The last one shows you a little braver. Nobody gets to the last one."); } }] } });
    room("mar_fortune", { name: "Fortune Teller", w: 9, h: 7, exit: ox(tents.fortune), floor: "#3a2a4a", floor2: "#342644", wall: "#1a1024", carpet: "#8a3aa8",
      build: (g) => { put(g, 4, 3, "T"); },
      extra: { realm: REALM, battleBg: "night", npcs: [{ id: "ft_zinnia", x: 4, y: 2, look: L.costume, dir: "down", talk: async () => {
        await say("FORTUNE TELLER ZINNIA", "Cross my palm with a coin, dear. Or a cookie. Mostly cookies.");
        await say("FORTUNE TELLER ZINNIA", "I see... a Grinmire... leveling up here, at night, under the big top... and turning into a great clown toad.");
      } }] } });
  })();

  // ======================================================================
  //  STATIC VIDEO & THE OLD WELL
  // ======================================================================
  function drawWell(px, py, t) {
    TB.rr(px - 4, py + 6, 72, 52, 14, "#6a7a6a", "#2a3a2a", 5);
    ctx.fillStyle = "#0a1418"; ctx.beginPath(); ctx.ellipse(px + 32, py + 22, 26, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#4a3a2a"; ctx.fillRect(px - 2, py - 50, 8, 60); ctx.fillRect(px + 58, py - 50, 8, 60); ctx.fillRect(px - 6, py - 56, 76, 10);
    if (!TB.flag("MAR_REWOUND")) { ctx.fillStyle = "rgba(200,220,230," + (0.15 + Math.random() * 0.1) + ")"; ctx.fillRect(px - 10, py - 70, 84, 130); }
  }
  const SV = { store: { x: 4, y: 3, w: 8, h: 5, roof: "#3a4a8a", wall: "#d8d8e8", label: "Static Video" }, repair: { x: 15, y: 3, w: 5, h: 4, roof: "#5a5a6a", wall: "#c8c8c8", label: "TV Repair" } };
  (function () {
    const W = 26, H = 20, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 0, 10, 22, 10, "="); rect(g, 8, 8, 8, 10, "="); rect(g, 17, 7, 17, 10, "=");
    rect(g, 3, 13, 10, 17, '"'); rect(g, 18, 12, 23, 17, '"');
    put(g, 6, 11, "n");
    TB.MAPS.mar_static = Object.assign({}, NIGHT, {
      name: "Static Video & the Old Well", tiles: strs(g), overlay: MK.darkFx(0.8), grass: "#1e2a26", grass2: "#1a2622", path: "#4a5a5a", tall: "#2a4a3a",
      encounters: { rate: 0.12, table: [["Wellwisp", 94, 96, 3], ["Tapehaunt", 95, 96, 3], ["Dialhoot", 93, 95, 2], ["Ringeye", 94, 96, 2], ["Fuzzlet", 93, 94, 2]] },
      buildings: [door(SV.store, "mar_videostore", { x: 6, y: 8 }), door(SV.repair, "mar_tvrepair")],
      signs: [{ x: 6, y: 11, text: ["STATIC VIDEO. Be kind, rewind. EAST: the Old Well. Do not lean over the Old Well."] }],
      warps: [{ x: 0, y: 10, to: "mar_carnival", tx: 28, ty: 12, dir: "left" }],
      objects: [{ x: 22, y: 8, draw: (px, py, t) => drawWell(px, py, t), use: () => TB.MAR3.well() }],
      npcs: [
        { id: "sv_mossman", x: 20, y: 9, look: L.elder, dir: "right", talk: async () => { await say("WELL-KEEPER OLD MOSSMAN", "Don't lean over the Well. You'll see your reflection. Then you'll see someone ELSE'S. Then you'll scream. Then it'll wave."); } },
        { id: "sv_nell", x: 12, y: 12, look: L.cardkid, dir: "down", talk: async () => { await say("KID NELL", "I wished in the Well for a pony. A ghost jellyfish came out. Close enough."); } },
        tr({ id: "sv_vcr", x: 14, y: 15, look: L.buff, dir: "left", trainer: { id: "sv_vcr", name: "VCR COLLECTOR VERN", sight: 3, team: () => [raw("Tapehaunt", 95), raw("Screencrawl", 96), raw("Dialupwing", 96)],
          intro: ["Mint condition, still in the shrink-wrap. Like my battle skills. Unopened. Until NOW."], winLines: ["Ejected."], prize: 2150 } }),
      ],
      onEnter: async () => { TB.banner("Static Video & the Old Well"); },
    });
    const sx = (b) => out(b, "mar_static");
    room("mar_videostore", { name: "Static Video", w: 13, h: 10, exit: sx(SV.store), floor: "#d8d0b8", floor2: "#c8c0a8", wall: "#2a2a4a", carpet: "#3a4a8a",
      build: (g) => { for (const y of [3, 5]) { rect(g, 1, y, 4, y, "K"); rect(g, 8, y, 11, y, "K"); } rect(g, 4, 1, 8, 1, "T"); put(g, 11, 1, "K"); },
      extra: { realm: REALM, battleBg: "night",
        overlay: (cx, cy, t) => { const x = 11 * T - cx, y = 1 * T - cy; ctx.fillStyle = TB.flag("MAR_REWOUND") ? "#8ac8e8" : "rgba(" + (150 + Math.random() * 100 | 0) + "," + (150 + Math.random() * 100 | 0) + "," + (150 + Math.random() * 100 | 0) + ",0.9)"; ctx.fillRect(x + 10, y - 4, 44, 32); },
        npcs: [
          { id: "vs_static", x: 6, y: 2, look: L.static, dir: "down", talk: () => TB.MAR3.static() },
          { id: "vs_gloria", x: 2, y: 7, look: L.granny, dir: "right", talk: async () => { await say("REGULAR CUSTOMER GLORIA", "I've rented the same tape every day for forty years. Today I'm trying a new one. I'm so nervous."); } },
          { id: "vs_jules", x: 10, y: 7, look: L.student2, dir: "left", talk: async () => { await say("TEEN CLERK JULES", "Horror section? Everything's the horror section. We're in the sky over a haunted ocean."); } },
          gauntlet({ id: "vs_vicky", x: 3, y: 4, look: L.clerk, dir: "right", cond: () => TB.flag("MAR_REWOUND"), trainer: { id: "vs_vicky", name: "CLERK VHS VICKY", team: () => [raw("Tapehaunt", 96), raw("Ringeye", 96), raw("Screencrawl", 97)],
            intro: ["Be kind. Rewind. Battle."], winLines: ["Rewinding... my dignity."] } }),
          gauntlet({ id: "vs_larry", x: 9, y: 4, look: L.baron, dir: "left", cond: () => TB.flag("MAR_REWOUND"), trainer: { id: "vs_larry", name: "LATE-FEE LARRY", team: () => [raw("Puzzlecage", 96), raw("Gearsqueak", 97), raw("Phantomcaller", 97)],
            intro: ["You owe forty years of late fees! Payable in battle!"], winLines: ["Fees... waived. Begrudgingly."] } }),
          gauntlet({ id: "vs_betty", x: 6, y: 6, look: L.granny, dir: "down", cond: () => TB.flag("MAR_REWOUND"), trainer: { id: "vs_betty", name: "BETAMAX BETTY", team: () => [raw("Broadcurse", 97), raw("Lastcall", 97), raw("Tapesealed", 97)],
            intro: ["Betamax was BETTER, dear. And so am I. Let's see."], winLines: ["Fine. VHS wins. Again. As usual."] } }),
        ] } });
    room("mar_tvrepair", { name: "TV Repair", w: 11, h: 8, exit: sx(SV.repair), floor: "#c8c8c8", floor2: "#b8b8b8", wall: "#3a3a4a", carpet: "#5a5a6a",
      build: (g) => { rect(g, 1, 1, 9, 1, "K"); },
      extra: { realm: REALM, battleBg: "night", npcs: [{ id: "tv_hank", x: 5, y: 3, look: L.challenger3, dir: "down", talk: async () => { await say("TV REPAIRMAN HANK", "Every TV up here shows static. I fixed one once. It showed a ghost waving. I put the static back."); } }] } });
  })();

  // ======================================================================
  //  DEADMART MALL (a Night Ferry stop)
  // ======================================================================
  const WINGS = [{ name: "the Hat Wing", x: 4, y: 4 }, { name: "the Shoe Wing", x: 24, y: 4 }, { name: "the Toy Wing", x: 4, y: 17 }];
  (function () {
    const W = 29, H = 24, g = G(W, H, "W");
    rect(g, 1, 1, W - 2, H - 2, "F");
    rect(g, 1, 8, 10, 8, "W"); rect(g, 18, 8, 27, 8, "W"); rect(g, 1, 14, 10, 14, "W"); put(g, 5, 8, "F"); put(g, 23, 8, "F"); put(g, 5, 14, "F");
    rect(g, 11, 9, 17, 13, "c"); rect(g, 12, 15, 16, 15, "T"); // the food court and its counters
    rect(g, 13, 22, 15, 22, "c");
    for (const [x, y] of [[2, 2], [8, 2], [20, 2], [26, 2], [2, 16], [8, 16], [20, 18], [26, 18]]) put(g, x, y, "K");
    TB.MAPS.mar_deadmart = {
      name: "Deadmart Mall", indoor: true, tiles: strs(g), floor: "#c8c0b0", floor2: "#b8b0a0", wall: "#3a3a44", carpet: "#8a6a3a", realm: REALM, battleBg: "night", dark: true,
      overlay: (cx, cy, t) => { MK.darkFx(0.5)(cx, cy, t); if (Math.floor(t * 3) % 7 === 0) { ctx.fillStyle = "rgba(255,255,220,0.06)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      encounters: null,
      warps: [],
      objects: [
        { x: 14, y: 23, use: () => TB.MAR.board(), draw: (px, py, t) => { TB.text("FERRY", px + 32, py + 20, 14, "#f2c232", "center", 900); } },
        ...WINGS.map((w, i) => ({ x: w.x, y: w.y, use: () => TB.MAR3.wing(i), draw: (px, py, t) => { if ((S().marWings || {})[i]) return; for (let k = 0; k < 3; k++) { ctx.fillStyle = "#d8e0c8"; ctx.beginPath(); ctx.ellipse(px + 14 + k * 18, py + 36 + Math.sin(t * 4 + k) * 3, 9, 13, 0, 0, 7); ctx.fill(); ctx.fillRect(px + 9 + k * 18, py + 16, 4, 12); ctx.fillRect(px + 15 + k * 18, py + 16, 4, 12); } } })),
        { x: 25, y: 20, cond: () => TB.flag("MAR_C4_ON") && !TB.flag("MAR_RECIPE"), draw: (px, py) => { ctx.fillStyle = "#f4ecd8"; ctx.fillRect(px + 18, py + 24, 28, 20); }, use: () => TB.MAR3.recipe() },
        { x: 14, y: 14, use: () => TB.MAR3.register(), draw: (px, py, t) => { if (!TB.flag("MAR_CHECKOUT")) { ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(px - 64, py - 10, 3 * T, 40); } } },
      ],
      npcs: [
        { id: "dm_bonnie", x: () => (TB.flag("MAR_CHECKOUT") ? 13 : 14), y: () => (TB.flag("MAR_CHECKOUT") ? 11 : 16), look: L.bonnie, dir: "down", talk: () => TB.MAR3.bonnie() },
        { id: "dm_sage", x: 15, y: 12, look: L.sage, dir: "down", cond: () => TB.flag("MAR_C4_ON") && !TB.flag("MAR_STUB_4"), talk: async () => { await say("SAGE", TB.flag("MAR_CHECKOUT") ? "Plot twist: the real zombie apocalypse was customer service." : "Hi. I'm fine. Totally fine. They just keep... handing me these coupons."); } },
        { id: "dm_shop", x: 20, y: 11, look: L.shop, dir: "left", cond: () => TB.flag("MAR_STUB_4"), talk: async () => { await say("SHAMBLEBUN CLERK", "...Hats? Snacks? Lantern Oil? ...Hrrrn. Have a nice day."); await TB.shop(["lanternoil", "popcorn", "reelink", "grandtonic"]); } },
        gauntlet({ id: "dd_milo", x: 11, y: 10, look: L.mallcop, dir: "right", cond: () => TB.flag("MAR_CHECKOUT"), trainer: { id: "dd_milo", name: "MALL COP MILO", team: () => [raw("Shamblebun", 96), raw("Hordelings", 96), raw("Swarmbun", 97)],
          intro: ["Halt! Mall's closed. Has been for forty years. Battle's open, though."], winLines: ["Have a nice day. Seriously. You earned it."] } }),
        gauntlet({ id: "dd_piper", x: 17, y: 10, look: L.vendor, dir: "left", cond: () => TB.flag("MAR_CHECKOUT"), trainer: { id: "dd_piper", name: "PRETZEL GIRL PIPER", team: () => [raw("Grinmire", 96), raw("Mallhorde", 97), raw("Gloopling", 97)],
          intro: ["Want a pretzel? You have to beat me first. That's the deal. That's always been the deal."], winLines: ["Fine. Free pretzel. With MORE butter."] } }),
        gauntlet({ id: "dd_june", x: 14, y: 9, look: L.granny, dir: "down", cond: () => TB.flag("MAR_CHECKOUT"), trainer: { id: "dd_june", name: "JANITOR JUNE", team: () => [raw("Oozeplop", 97), raw("Carnivoad", 97), raw("Apocalypsebun", 97)],
          intro: ["Forty years of mopping up after the horde. Let's see if you make a mess."], winLines: ["Clean win. I appreciate that."] } }),
      ],
      onEnter: async () => { TB.banner("Deadmart Mall"); if (!TB.flag("MAR_C4_ON")) await TB.MAR3.c4start(); },
    };
  })();

  // ======================================================================
  //  THE OLD FARMHOUSE & CORNFIELD (a Night Ferry stop)
  // ======================================================================
  (function () {
    const W = 26, H = 22, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 11, 6, 13, H - 2, "="); rect(g, 3, 10, 22, 10, "=");
    rect(g, 15, 12, 23, 19, '"'); rect(g, 2, 13, 9, 19, '"'); rect(g, 16, 2, 23, 7, '"');
    for (let y = 13; y <= 19; y += 2) put(g, 19, y, "#");
    const farm = { x: 3, y: 2, w: 7, h: 5, roof: "#8a2a1a", wall: "#d8c0a0", label: "The Old Farmhouse" };
    TB.MAPS.mar_farm = Object.assign({}, NIGHT, {
      name: "The Old Farmhouse & Cornfield", tiles: strs(g), overlay: MK.darkFx(0.8), grass: "#2a2a1a", grass2: "#262616", path: "#6a5a3a", tall: "#8a7a2a",
      encounters: { rate: 0.13, table: [["Jackolette", 93, 95, 4], ["Gourdghast", 95, 96, 2], ["Cornstalker", 95, 96, 2], ["Sawlet", 93, 95, 3], ["Revhog", 95, 96, 1]] },
      buildings: [door(farm, "mar_farmhouse")],
      warps: [],
      objects: [{ x: 12, y: 21, use: () => TB.MAR.board(), draw: (px, py) => { TB.text("FERRY", px + 32, py + 20, 14, "#f2c232", "center", 900); } }],
      npcs: [
        { id: "mf_barney", x: 14, y: 11, look: L.farmer, dir: "down", talk: async () => { await say("SCARECROW BARNEY", "I'm not a scarecrow. I'm a guy. I've just been standing here a while. The crows respect me."); } },
        { id: "mf_ida", x: 5, y: 11, look: L.granny, dir: "down", talk: async () => { await say("CHICKEN KEEPER IDA", "The chickens aren't scared of the motor-tusk boars. The boars are scared of the chickens."); } },
        { id: "mf_penny", x: 21, y: 18, look: L.kid, dir: "left", talk: async () => { await say("LOST CORN-MAZE KID PENNY", "I've been in the maze since Tuesday. Which Tuesday? Yes."); } },
        tr({ id: "mf_earl", x: 8, y: 9, look: L.farmer, dir: "right", trainer: { id: "mf_earl", name: "HAYRIDE DRIVER EARL", sight: 3, team: () => [raw("Revhog", 96), raw("Gourdghast", 96), raw("Chainsnout", 96)],
          intro: ["Hayride! Spooky hayride! The spooky part is my driving!"], winLines: ["Everybody off. I need a minute."], prize: 2150 } }),
        tr({ id: "mf_otis", x: 17, y: 9, look: L.farmer, dir: "left", trainer: { id: "mf_otis", name: "FARMHAND OTIS", sight: 3, team: () => [raw("Sawlet", 96), raw("Sawtusk", 97)],
          intro: ["Easy, easy. They're just singing. ...They're battling now. That's different."], winLines: ["Good engine on you. Real good."], prize: 2150 } }),
      ],
      onEnter: async () => { TB.banner("The Old Farmhouse & Cornfield"); },
    });
    room("mar_farmhouse", { name: "The Old Farmhouse", exit: out(farm, "mar_farm"), floor: "#c8a878", floor2: "#b89868", wall: "#4a2a1a", carpet: "#8a3a2a",
      build: (g) => { rect(g, 2, 3, 4, 3, "T"); put(g, 8, 1, "B"); },
      extra: { realm: REALM, battleBg: "night", npcs: [{ id: "fh_mabel", x: 6, y: 2, look: L.granny, dir: "down", talk: async () => {
        await say("GRANDMA MABEL FURROW", "Boo! Hee hee. Got ya again.");
        TB.healParty(); MK.setOil(MK.OIL_MAX); TB.S.lastHeal = { map: "mar_farm", x: 6, y: 7 };
        await say("GRANDMA MABEL FURROW", "Sit, sit. Pie and a lamp refill. Nobody leaves my kitchen hungry or in the dark.");
        await say("(Your Echoes are fully rested and your Lantern is full!)");
      } }] } });
  })();

  // ======================================================================
  //  STORY
  // ======================================================================
  TB.MAR3 = {
    // ---------- MAR-S02: "Three Red Balloons" ----------
    async pip() {
      const p = (t) => say("PIP", t);
      if (TB.flag("MAR_S02")) { await p("Don't look at my face. AAAH. I looked at my own face again."); return; }
      if (balloons() >= 3) {
        await p("Three! You got three! You're the bravest guest we've ever had! And the only one!");
        await p("Carnival secret: a Balloonatic holding three red balloons floats down into the storm drain and comes up a Grinmire.");
        await p("Keep them. And take a Carnival Pass. Ride the funhouse free forever. I'll be... over here. Not in it.");
        TB.give("redballoon", 3); TB.give("carnivalpass", 1); TB.setFlag("MAR_S02");
        await notice("Got 3 RED BALLOONS and a Carnival Pass!");
        return;
      }
      if (!TB.flag("MAR_S02_ON")) {
        TB.setFlag("MAR_S02_ON");
        await say("(A carnival under the red moon. Calliope music, slightly off-key. A clown sits on an upturned bucket, sniffling, holding one string with no balloon on it.)");
        await p("Oh! A guest! Hello! Don't look at my face. I'm a clown. I'm scared of clowns.");
        await p("My job is giving out red balloons. But my last three floated away. Into the scary parts.");
        await p("One's in the funhouse. One's on the ferris wheel. One went... down the storm drain.");
        await p("Can you get them? I'd go, but I'd see my reflection. AAAH. See, I just imagined it.");
        return;
      }
      await p("The funhouse, the ferris wheel and the storm drain. (" + balloons() + " / 3) I'll be here. Not looking at anything.");
    },
    async balloon(i) {
      const b = S().marBalloons = S().marBalloons || {};
      if (!TB.flag("MAR_S02_ON") || b[i]) { await say(["(Mirrors. Lots of mirrors. All of them grinning.)", "(The ferris wheel creaks. Way up top, a light blinks.)", "(A storm drain. Something down there is breathing, very cheerfully.)"][i]); return; }
      if (i === 0) {
        await say("TRAILER VOICE", "In the hall of mirrors... nothing... is what it seems.");
        await say("(Every mirror shows a Croakle grinning, holding a red balloon. Only one balloon is real.)");
        let got = false;
        for (let tries = 0; tries < 3 && !got; tries++) {
          const p = await choose(["The left mirror", "The middle mirror", "The right mirror"], "Which one is the real balloon?");
          got = p === (S().marMirror === undefined ? (S().marMirror = Math.floor(Math.random() * 3)) : S().marMirror);
          if (!got) await say("(Your hand bonks the glass. The Croakle in it grins wider.)");
        }
        if (!got) { await say("(The balloons all wobble and swap places. Try again later.)"); S().marMirror = undefined; return; }
      }
      if (i === 1) await say("(The wheel stops with you at the top. A Balloonatic floats by, offers the balloon, and floats away giggling.)");
      if (i === 2) {
        await say("(A Grinmire peeks out of the drain with an enormous toothy grin. It holds the balloon string.)");
        const p = await choose(["\"Can I have the balloon?\"", "Battle it."]);
        if (p === 0) await say("(The Grinmire's grin gets even BIGGER. It lets go. The balloon floats up into your hand.)");
        else { const m = TB.makeMon(TB.findSpecies("Grinmire"), 95); const r = await TB.battle(Object.assign({ wild: m, bg: "night" }, MK.marBattleOpts(m))); if (r === "lose") { await TB.whiteout(); return; } await say("(It drops the balloon and hides, grinning.)"); }
      }
      b[i] = true; await notice("Got a red balloon! (" + balloons() + " / 3)");
    },
    // ---------- MAR-C3: "Please Rewind" and MAR-S03: "Late Fees" ----------
    async static() {
      const p = (t) => say("PROFESSOR STATIC", t);
      if (TB.flag("MAR_STUB_3")) return this.lateFees();
      if (!TB.flag("MAR_C3_ON")) {
        TB.setFlag("MAR_C3_ON");
        await say("(A tiny video store. Shelves of boxy tapes with hand-drawn covers. A TV in the corner shows only static. A bell jingles over the door.)");
        await p("Welcome to Static Video! Rule number one: no talking during the trailers.");
        await say("(A skinny man in big glasses and a cardigan covered in tape-reel patches pops up from behind the counter.)");
        await p("Rule number two: never read the Latin out loud. Rule number three: never say 'I'll be right back.'");
        await p("I'm Professor Static. Not a real professor. I have a degree in Knowing The Rules.");
        await p("None of the stories up here have endings! Quillion sealed them mid-reel! Do you know how annoying that is?!");
        await p("And now the Projectionist's beam is erasing my tapes. Look.");
        await say("(He holds up a tape. The label is blank. Half the shelves are white sketches.)");
        await p("The beam goes through the Old Well's signal. Something down there keeps 'broadcasting.' If we tune it, we block the beam.");
        await p("Rule number four: never go down the Well. So we're going to the Well. But we're not going DOWN.");
        await p("Oh, and five overdue tapes need rewinding before anything plays right. They're on the counter. Rewind them for me?");
        return;
      }
      const tasks = this.storeTasks();
      if (!tasks[0].now) { return this.rewindTapes(); }
      if (!TB.flag("MAR_REWOUND")) { await p("The Old Well! East of the store! I'll be right behind you. Which is a thing you should never say. I KNOW."); return; }
      if (!["vs_vicky", "vs_larry", "vs_betty"].every(beat)) { await p("Rule number six: the person who saves the store gets a battle. But my staff want one first! Vicky, Larry, Betty!"); return; }
      await p("Okay. Okay okay okay. Rule number six: the person who saves the store gets a battle.");
      await p("That's not a real rule. I just really want to battle you.");
      await MK.nightMaster({ name: "NIGHT MASTER PROFESSOR STATIC", look: L.static, flag: "MAR_STUB_3", stub: "Rewind Stub", prize: "staticcoil",
        team: () => [MK.nm("Ringeye", 95), MK.nm("Tapehaunt", 95), MK.nm("Screencrawl", 96), MK.nm("Puzzlecage", 96), MK.nm("Broadcurse", 97)],
        lastLine: "A hundred channels, and they're all scary! Please stay tuned!",
        win: ["Rule number seven: the hero wins the battle and gets the Stub. That one's real."], lose: ["The first half of a story is always the worst. Come back for the second half!"],
        after: ["Rewind Stub. And a Static Coil from the back of the old TV. Don't lick it.", "And an autograph for Tilly. On a VHS sleeve. She'll love it."] });
    },
    storeTasks() {
      return [
        { name: "Rewind the 5 overdue tapes", how: "On Static Video's counter", now: TB.flag("MAR_TAPES_REWOUND") ? 5 : 0, need: 5 },
        { name: "The Old Well's broadcast", how: "Untangle the Wellwisp's tape", now: TB.flag("MAR_REWOUND") ? 1 : 0, need: 1 },
      ];
    },
    async rewindTapes() {
      await say("(Five boxy tapes on the counter. Each one needs rewinding, to the beat of the whirring reels.)");
      const ok = await (TB.RES_ARCADE ? TB.RES_ARCADE({ title: "REWIND!", need: 5, zone: 0.24, speed: 0.8, lives: 3, color: "#8ac8e8" }) : Promise.resolve(true));
      if (!ok) { await say("PROFESSOR STATIC", "You tangled one! It's fine. It's FINE. Rule number ten: try again."); return; }
      TB.setFlag("MAR_TAPES_REWOUND");
      await say("PROFESSOR STATIC", "Five tapes! Rewound! Perfectly! I could cry! Now the Well. East of the store.");
    },
    async well() {
      if (TB.flag("MAR_REWOUND")) {
        if (TB.flag("MAR_S03_ON") && !TB.flag("MAR_S03_WELL")) { TB.setFlag("MAR_S03_WELL"); await say("(A Wellwisp rises, holding a blank black tape in its hair. It gives you the tape.)"); await say("PROFESSOR STATIC", "(on the Pageturner) DON'T WATCH IT. Rule number nine: never watch the unlabeled tape!"); TB.give("overduetape", 1); return; }
        await say("(The Old Well. Your reflection waves. A second one waves too. It's friendly.)"); return;
      }
      if (!TB.flag("MAR_TAPES_REWOUND")) { await say("(The Old Well hisses with static. Professor Static will know what to do.)"); return; }
      await say("(A Wellwisp rises, long wet hair over its face. Professor Static, right behind you, screams and hides behind you.)");
      await say("PROFESSOR STATIC", "That's the ghost! The ghost from the tape! Seven days, it comes out of the TV, and...");
      await say("PROFESSOR STATIC", "...and I actually don't know. The tape stops right there. Seven days and then WHAT?");
      await say("(The Wellwisp holds out a tangle of videotape ribbon. It looks hopeful.)");
      const p = await choose(["Help untangle the tape.", "\"Professor, you do it.\""]);
      if (p === 1) await say("PROFESSOR STATIC", "Me? Touch it? ...Fine. FINE. Rule number five: be brave in the second act.");
      const ok = await (TB.RES_ARCADE ? TB.RES_ARCADE({ title: "REWIND THE REEL", need: 4, zone: 0.22, speed: 0.9, lives: 3, color: "#8ac8e8" }) : Promise.resolve(true));
      if (!ok) { await say("(The tape snarls up again. The Wellwisp waits, very patiently, the way only a ghost can.)"); return; }
      await TB.moment("SP-MAR-07");
      await say("(The tape rewinds. Back at the store the TV flickers, and for the first time in forty years it shows a picture: a ghost climbing out of a TV... to hand someone a lost hair clip. The END.)");
      TB.moment(null);
      await say("PROFESSOR STATIC", "...She was returning a hair clip. Seven days to return a HAIR CLIP.");
      await say("PROFESSOR STATIC", "That's the worst ending I've ever seen. I love it. I LOVE it.");
      await say("(The store fills in with colour. The static on every TV in the Marquee turns to clear screens for a moment.)");
      TB.setFlag("MAR_REWOUND");
      await say("PROFESSOR STATIC", "Back to the store! My staff will want to battle you. Then me!");
    },
    async lateFees() {
      const p = (t) => say("PROFESSOR STATIC", t);
      if (TB.flag("MAR_S03")) { await p("Rule number twelve: popcorn goes in the bowl, not the VCR."); return; }
      if (!TB.flag("MAR_S03_ON")) {
        TB.setFlag("MAR_S03_ON");
        await p("Rule number eight: always return your tapes. People up here have NOT been returning their tapes.");
        await p("Five overdue tapes! Forty years overdue! I'm not gonna charge anybody. I just want my tapes back.");
        await p("Scout Calloway, Madame Marionette, Bonnie Graves, Pip at the carnival... and something at the bottom of the Old Well.");
        return;
      }
      const have = ["MAR_STUB_1", "MAR_STUB_2", "MAR_STUB_4", "MAR_S02", "MAR_S03_WELL"].filter(TB.flag).length;
      if (have < 5) { await p("Tapes back so far: " + have + " / 5. (They hand them over once you know them: the other Night Masters, Pip, and the Well.)"); return; }
      await p("You got all five! You legend. Okay. That last one. That's the Cursed Tape.");
      await p("Keep it away from TVs. Unless you have a Tapehaunt. Show it the tape, then wait seven days. On the seventh day it crawls out of the screen.");
      TB.give("cursedtape", 1); TB.give("reelink", 5); TB.setFlag("MAR_S03");
      await notice("Got the CURSED TAPE and 5 Reel Ink!");
    },
    // ---------- MAR-C4: "Clean-Up on Aisle Nine" ----------
    async c4start() {
      TB.setFlag("MAR_C4_ON");
      await say("(A dim mall. Elevator music. A fountain full of pennies. Shuffling sounds from every direction.)");
      await say("(A shopping cart barricade blocks the food court. A woman in a hard hat and a vest full of pockets peeks over it.)");
      const b = (t) => say("BONNIE GRAVES", t);
      await b("Password!");
      const p = await choose(["Um... popcorn?", "There's a password?"]);
      await b(p === 0 ? "Wrong, but you're clearly not a zombie. Zombies don't say 'um.' Get in!" : "No. But I always wanted to ask. Get in!");
      await b("Bonnie Graves. Survivor. Mall security, ex. Mall survivor, current.");
      await b("Rule of the mall: aim low, stay calm, and never, EVER go to the basement.");
      await b("Out there? The horde. Hundreds of 'em. Shuffling. Groaning. Moving in packs.");
      await say("(A Shamblebun hops past the barricade. Slowly. Arms out. It stops at a store window full of hats.)");
      await b("See? Window shopping. Every single day. It's horrifying.");
      await say("SAGE", "(on the Pageturner) {PLAYER}! I'm on the second floor of some mall! There are BUNNIES! They keep trying to give me coupons! Plot twist?!");
      await b("And now the beam's cut the whole checkout. Snip. The horde can't buy anything. They've been grumpy ever since.");
      await b("Clear the three wings so we can get through. Gently! And find my lost pretzel recipe, it's somewhere in the Toy Wing. Then the checkout.");
    },
    mallTasks() {
      return [
        { name: "Clear the three mall wings", how: "The Hat, Shoe and Toy Wings (gentle battles)", now: Object.keys(S().marWings || {}).length, need: 3 },
        { name: "The food court's lost recipe", how: "Somewhere past the Toy Wing", now: TB.flag("MAR_RECIPE") ? 1 : 0, need: 1 },
      ];
    },
    async wing(i) {
      const w = S().marWings = S().marWings || {};
      if (w[i]) { await say("(The " + WINGS[i].name.slice(4) + " is quiet. A Shamblebun is trying on a hat. It looks great.)"); return; }
      if (!TB.flag("MAR_C4_ON")) return;
      await say("(A pack of shopping zombie-bunnies blocks " + WINGS[i].name + ". They shuffle closer, holding out coupons.)");
      const team = [[raw("Shamblebun", 95), raw("Hordelings", 95)], [raw("Hordelings", 95), raw("Swarmbun", 96)], [raw("Shamblebun", 95), raw("Mallhorde", 96)]][i];
      const r = await TB.battle({ bg: "night", trainer: { name: "THE HORDE", look: L.mallcop, team, winLines: ["...hrrrn. (It hops off to look at scarves.)"], loseLines: ["...hrrrn."], prize: 1500 } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      w[i] = true; await say("(The bunnies shuffle aside, very politely. " + WINGS[i].name + " is clear! " + Object.keys(w).length + " / 3)");
    },
    async recipe() {
      if (!(S().marWings || {})[2]) { await say("(A paper past the Toy Wing's horde. You can't reach it yet.)"); return; }
      TB.setFlag("MAR_RECIPE"); TB.give("lostrecipe", 1);
      await notice("Got the Lost Recipe! WORLD-FAMOUS PRETZELS. The secret ingredient is 'more butter.'");
    },
    async register() {
      if (TB.flag("MAR_CHECKOUT")) { await say("(The register beeps happily. A Shamblebun is buying a single sock.)"); return; }
      if (!this.mallTasks().every(done)) { await say("(The checkout counter is a blank white sketch. Bonnie wants the wings clear and the recipe found first.)"); return; }
      await say("(At the blank checkout, Sage is standing on a counter, surrounded by bunnies holding coupons.)");
      await say("SAGE", "Hi. I'm fine. Totally fine. They just keep... handing me these.");
      await say("BONNIE GRAVES", "Okay, Echoweaver. Ink, Lantern, whatever it takes. Fill in that register.");
      await TB.moment("SP-MAR-08");
      await say("(You shine the Lantern on the blank register. Sage holds the second light. The checkout fills in with colour, beeping and glowing.)");
      await say("(The bunnies form a perfectly polite line. One by one, they 'buy' a hat and shuffle off, happy.)");
      TB.moment(null);
      TB.setFlag("MAR_CHECKOUT");
      await say("BONNIE GRAVES", "...They're queuing. They're the most polite horde I've ever seen.");
      await say("BONNIE GRAVES", "Forty years. I could've just opened a register.");
      await say("SAGE", "Plot twist: the real zombie apocalypse was customer service.");
      await say("BONNIE GRAVES", "I like this one. My crew wants a go at you first: Milo, Piper, June. Then me.");
    },
    async bonnie() {
      const b = (t) => say("BONNIE GRAVES", t);
      if (TB.flag("MAR_STUB_4")) { await b("Aim low, stay calm, and never go to the basement. The basement's a gift shop now. Still don't go."); return; }
      if (!TB.flag("MAR_CHECKOUT")) { const t = this.mallTasks().filter((c) => !done(c)); await b(t.length ? "Still to do: " + t.map((c) => c.name).join(", ") + ". Stay behind me. I'll stay behind you." : "The checkout! Fill in that register!"); return; }
      if (!["dd_milo", "dd_piper", "dd_june"].every(beat)) { await b("Beat my crew first. Survivors don't hand out Stubs. They make you survive."); return; }
      await b("Okay, Echoweaver. Last Stub. Survivors don't hand 'em out. They make you survive.");
      await MK.nightMaster({ name: "NIGHT MASTER BONNIE GRAVES", look: L.bonnie, flag: "MAR_STUB_4", stub: "Survivor Stub", prize: "survivorkit",
        team: () => [MK.nm("Swarmbun", 95), MK.nm("Grinmire", 95), MK.nm("Mallhorde", 96), MK.nm("Carnivoad", 96), MK.nm("Apocalypsebun", 97)],
        lastLine: "Every bunny in the mall, all at once! Hold the line!",
        win: ["You survived the horde. You survived ME. Here. The Survivor Stub."], lose: ["Fall back to the food court! Regroup! Snack! Try again!"],
        after: ["And my Survivor's Kit. Bandages, a granola bar, and a whistle. Never leave home without it."] });
    },
  };

  const prevRows = TB.MAR.questRows;
  TB.MAR.questRows = function () {
    const out2 = prevRows ? prevRows() : [];
    if (TB.flag("MAR_C3_ON") && !TB.flag("MAR_STUB_3")) out2.push(...rows(TB.MAR3.storeTasks()), { label: (["vs_vicky", "vs_larry", "vs_betty"].every(beat) ? "✓ " : "○ ") + "The shelf gauntlet", sub: "Vicky, Larry and Betty, then Professor Static" });
    if (TB.flag("MAR_C4_ON") && !TB.flag("MAR_STUB_4")) out2.push(...rows(TB.MAR3.mallTasks()), { label: (TB.flag("MAR_CHECKOUT") ? "✓ " : "○ ") + "Fix the checkout", sub: "Deadmart's food court" });
    if (TB.flag("MAR_S02_ON") && !TB.flag("MAR_S02")) out2.push({ label: "○ Three Red Balloons", sub: "Funhouse, ferris wheel, storm drain (Carnival of Grins)", right: balloons() + " / 3" });
    if (TB.flag("MAR_S03_ON") && !TB.flag("MAR_S03")) out2.push({ label: "○ Late Fees", sub: "Five overdue tapes for Professor Static" });
    return out2;
  };
})(window.TB);
