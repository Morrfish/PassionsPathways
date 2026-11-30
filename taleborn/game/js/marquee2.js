// Taleborn: the Midnight Marquee part 2. Camp Blackwater (MAR-M02 "Lights Out", the Final Girl tutorial; the three
// cabin lanterns; MAR-C1 "The Last Campfire": logs, stones and a matchbook, the masked bear's marshmallow, the
// fire-ring gauntlet and Scout Calloway), Dreamlane Suburbs (MAR-S01 "Lullaby Lane" with the dream, the three
// missing dolls, the Big House bed), and Dollhouse Manor (MAR-C2 "Play With Me": the footprint trail, the tea
// party in the blank nursery, the dollhouse gauntlet and Madame Marionette).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const MK = TB.MAR_KIT, REALM = MK.REALM;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo, rows } = MK.K;
  const L = TB.LOOKS;
  const NIGHT = { grass: "#2a2a3a", grass2: "#262634", path: "#6a5a4a", tall: "#3a4a3a", wall: "#14141c", water: "#1a1a2a", battleBg: "night", realm: REALM, dark: true };

  Object.assign(TB.ITEMS, {
    drylogs: { name: "Dry Logs", desc: "Firewood from Cabin 3. Smells like old socks. Burns fine.", key: true, price: 0 },
    firestones: { name: "Fire Stones", desc: "Round stones for a fire ring. One of them is an oar. It'll do.", key: true, price: 0 },
    matchbook: { name: "Matchbook", desc: "CAMP BLACKWATER MESS HALL. One match left. Make it count.", key: true, price: 0 },
    ragribbon: { name: "Rag Ribbon", desc: "From Madame Marionette's first doll. Spirit Echoes love it.", key: true, price: 0 },
    musicbox: { name: "Broken Music Box", desc: "Wendell's grandma's music box. It plays one note, sometimes. Dream-Echoes love that note.", key: true, price: 0 },
    sleepmask: { name: "Sleep Mask", desc: "Wendell says you look tired. Being brave is tiring.", key: true, price: 0 },
    lostdoll: { name: "Lost Doll", desc: "One of Madame Marionette's dolls, out for a midnight walk.", key: true, price: 0 },
  });

  // ---------- a Night Master battle: team scaled by Stubs held, Stub + autograph on a win ----------
  async function nightMaster(o) {
    const r = await TB.battle({ bg: "night", noWhiteout: true, trainer: { name: o.name, look: o.look, team: o.team(), prize: 8000, lastLine: o.lastLine, winLines: o.win, loseLines: o.lose } });
    if (r !== "win") { if (r === "lose") await TB.whiteout(); return false; }
    TB.setFlag(o.flag); TB.give("ticketstub", 1); S().coins = (S().coins || 0) + 8000;
    for (const l of o.after || []) await say(o.name, l);
    await notice("Got the " + o.stub + "! (" + MK.stubs() + " / 4 Ticket Stubs)");
    if (o.prize) { TB.give(o.prize, 1); await notice("Got the " + TB.ITEMS[o.prize].name + "!"); }
    if (MK.stubs() === 4) { await say("(Your Pageturner rings.)"); await say("MISS MATINEE", "Four stubs! A full ticket! Showtime! The Tower gate's glowing, sweetheart. Come on back to the Lobby!"); }
    TB.save();
    return true;
  }
  MK.nightMaster = nightMaster;
  // a gauntlet trainer who blocks the way until beaten
  const gauntlet = (o) => tr(Object.assign({ dir: "down" }, o, { trainer: Object.assign({ sight: 2, prize: 2600 }, o.trainer) }));

  // ======================================================================
  //  CAMP BLACKWATER
  // ======================================================================
  const CB = {
    cabin1: { x: 3, y: 3, w: 4, h: 3, roof: "#4a3a2a", wall: "#8a6a4a", label: "Cabin 1" },
    cabin2: { x: 9, y: 3, w: 4, h: 3, roof: "#4a3a2a", wall: "#8a6a4a", label: "Cabin 2" },
    cabin3: { x: 15, y: 3, w: 4, h: 3, roof: "#4a3a2a", wall: "#8a6a4a", label: "Cabin 3" },
    mess: { x: 22, y: 3, w: 7, h: 4, roof: "#5a2a2a", wall: "#a8805a", label: "Mess Hall" },
    craft: { x: 3, y: 10, w: 5, h: 3, roof: "#3a5a3a", wall: "#a8905a", label: "Craft Hut" },
  };
  const CABINS = [{ x: 5, y: 7 }, { x: 11, y: 7 }, { x: 17, y: 7 }];
  const lanternLit = (i) => !!(S().marCabin || {})[i];
  const fireLit = () => TB.flag("MAR_FIRE_LIT");
  function drawCabinLamp(px, py, t, lit) {
    ctx.fillStyle = "#3a2a1a"; ctx.fillRect(px + 28, py - 10, 8, 50);
    TB.rr(px + 18, py - 30, 28, 26, 6, lit ? "#f2c232" : "#4a4a4a", "#1a1a1a", 3);
    if (lit) { const g = ctx.createRadialGradient(px + 32, py - 18, 4, px + 32, py - 18, 90); g.addColorStop(0, "rgba(255,200,100,0.45)"); g.addColorStop(1, "rgba(255,200,100,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py - 18, 90, 0, 7); ctx.fill(); }
  }
  function drawFireRing(px, py, t) {
    ctx.strokeStyle = fireLit() ? "#6a6a6a" : "#c8c8c8"; ctx.lineWidth = 6; ctx.setLineDash(fireLit() ? [] : [6, 6]);
    ctx.beginPath(); ctx.ellipse(px + 32, py + 40, 46, 22, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (fireLit()) {
      for (let i = 0; i < 4; i++) { ctx.fillStyle = ["#ff6a2a", "#ffa02a", "#ffd04a", "#ff8a2a"][i]; ctx.beginPath(); ctx.ellipse(px + 20 + i * 8, py + 26 - Math.abs(Math.sin(t * 6 + i)) * 14, 9, 18, 0, 0, 7); ctx.fill(); }
      const g = ctx.createRadialGradient(px + 32, py + 30, 10, px + 32, py + 30, 200); g.addColorStop(0, "rgba(255,170,80,0.35)"); g.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py + 30, 200, 0, 7); ctx.fill();
    }
  }
  function drawBear(px, py, t) {
    TB.rr(px + 6, py - 10, 52, 66, 20, "#4a3a2a", "#1a1008", 4);
    TB.rr(px + 14, py - 34, 36, 34, 12, "#f4f4ea", "#1a1008", 3);
    ctx.fillStyle = "#1a1008"; for (const [x, y] of [[20, -24], [32, -24], [44, -24], [26, -12], [38, -12]]) { ctx.beginPath(); ctx.arc(px + x, py + y, 2.5, 0, 7); ctx.fill(); }
  }
  (function () {
    const W = 32, H = 26, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#");
    rect(g, 1, 8, W - 1, 9, "="); rect(g, 13, 9, 14, 20, "="); put(g, W - 1, 14, "="); rect(g, 15, 14, W - 1, 14, "=");
    rect(g, 2, 17, 11, 24, "~"); rect(g, 6, 16, 6, 21, "="); // the lake and its dock
    rect(g, 20, 17, 29, 23, '"'); rect(g, 22, 11, 29, 12, '"');
    for (const [x, y] of [[1, 1], [8, 13], [19, 1], [30, 1], [17, 23], [30, 24], [15, 24]]) put(g, x, y, "#");
    put(g, 12, 10, "n");
    TB.MAPS.mar_camp = Object.assign({}, NIGHT, {
      name: "Camp Blackwater", tiles: strs(g), overlay: MK.darkFx(1),
      encounters: { rate: 0.13, table: [["Campcub", 93, 95, 4], ["Lakelurk", 94, 96, 2], ["Wellwisp", 94, 95, 2], ["Grizzlemask", 95, 96, 2], ["Napcoon", 93, 94, 2]] },
      buildings: [door(CB.cabin1, "mar_cabin1", { x: 4, y: 5 }), door(CB.cabin2, "mar_cabin2", { x: 4, y: 5 }), door(CB.cabin3, "mar_cabin3", { x: 4, y: 5 }), door(CB.mess, "mar_mess"), door(CB.craft, "mar_craft", { x: 4, y: 5 })],
      signs: [{ x: 12, y: 10, text: ["CAMP BLACKWATER. EST. ????", "Rule one: stay in the light. Rule two: no swimming after dark. Rule three: ask Scout Calloway about rule three."] }],
      warps: [{ x: W - 1, y: 14, to: "mar_lobby", tx: 1, ty: 8, dir: "right" }],
      objects: [
        ...CABINS.map((c, i) => ({ x: c.x, y: c.y, draw: (px, py, t) => drawCabinLamp(px, py, t, lanternLit(i)), use: () => TB.MAR2.cabinLamp(i) })),
        { x: 18, y: 12, draw: (px, py, t) => drawFireRing(px, py, t), use: () => TB.MAR2.fireRing() },
        { x: 6, y: 21, use: () => TB.MAR2.dock() },
        { x: 20, y: 11, cond: () => TB.flag("MAR_STUB_1"), draw: (px, py, t) => drawBear(px, py, t), use: () => TB.MAR2.bear() },
      ],
      npcs: [
        { id: "cb_calloway", x: () => (TB.flag("SURVIVE_TUTORIAL") ? 18 : 28), y: () => (TB.flag("SURVIVE_TUTORIAL") ? 11 : 13), look: L.calloway, dir: "down", talk: () => TB.MAR2.calloway() },
        { id: "cb_dex", x: 8, y: 10, look: L.camper, dir: "down", talk: async () => { await say("JUNIOR COUNSELOR DEX", "I'm a junior counselor! I've never left the cabin! The bears are scary! I'm very proud of my lanyard!"); } },
        { id: "cb_toast", x: 10, y: 13, look: L.kid, dir: "left", talk: async () => { await say("KID CAMPER TOAST", "I'm not scared of the masked bear. I'm scared of the swim test."); } },
        { id: "cb_wade", x: 7, y: 15, look: L.fisher, dir: "down", talk: async () => { await say("CANOE INSTRUCTOR WADE", "If you see a hand come out of the lake, high-five it. They like that."); } },
        { id: "cb_opal", x: 21, y: 15, look: L.cardkid, dir: "down", talk: async () => { await say("GHOST-STORY GIRL OPAL", "Wanna hear a scary story? Once upon a time, someone left their towel on the dock. ALL NIGHT."); } },
        gauntlet({ id: "cb_cody", x: 16, y: 13, look: L.camper, dir: "left", cond: () => fireLit(), trainer: { id: "cb_cody", name: "CAMP COUNSELOR CODY", team: () => [raw("Campcub", 96), raw("Grizzlemask", 96), raw("Lakelurk", 97)],
          intro: ["Lights out was an hour ago, camper! ...Fine. One battle. Then bed."], winLines: ["You earned a merit badge. It's for staying up late."] } }),
        gauntlet({ id: "cb_lana", x: 20, y: 13, look: L.scream, dir: "right", cond: () => fireLit(), trainer: { id: "cb_lana", name: "LIFEGUARD LANA", team: () => [raw("Wellwisp", 96), raw("Lakelurk", 97), raw("Capelagic", 97)],
          intro: ["No running by the lake! No splashing! No... losing to me, ideally."], winLines: ["Okay, okay. You can swim with the big kids."] } }),
        gauntlet({ id: "cb_griswold", x: 18, y: 14, look: L.chef, dir: "up", cond: () => fireLit(), trainer: { id: "cb_griswold", name: "CAMP COOK GRISWOLD", team: () => [raw("Unstoppabear", 97), raw("Hollowhead", 97), raw("Revhog", 97)],
          intro: ["Mystery stew's on. The mystery is how hard I'm about to battle."], winLines: ["Seconds? No? You've had enough. I can tell."] } }),
      ],
      onEnter: async () => { TB.banner("Camp Blackwater"); if (!TB.flag("SURVIVE_TUTORIAL")) await TB.MAR2.m02(); },
    });
  })();
  const cx = (b) => out(b, "mar_camp");
  const CABIN = { floor: "#8a6a4a", floor2: "#7a5a3a", wall: "#3a2a1a", carpet: "#5a3a2a" };
  room("mar_cabin1", Object.assign({ name: "Cabin 1", w: 9, h: 7, exit: cx(CB.cabin1), build: (g) => { put(g, 1, 1, "B"); put(g, 7, 1, "B"); } }, CABIN, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "c1_kid", x: 4, y: 2, look: L.kid, dir: "down", talk: async () => { await say("SLEEPY CAMPER", "Is it morning? It's never morning. Night night."); } }] } }));
  room("mar_cabin2", Object.assign({ name: "Cabin 2", w: 9, h: 7, exit: cx(CB.cabin2), build: (g) => { put(g, 1, 1, "B"); put(g, 7, 1, "B"); } }, CABIN, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "c2_craft", x: 4, y: 2, look: L.granny, dir: "down", talk: async () => { await say("CABIN MOM PRUDENCE", "Lights out, lights out. ...Unless you're fixing the lanterns. Then lights ON, dear."); } }] } }));
  room("mar_cabin3", Object.assign({ name: "Cabin 3", w: 9, h: 7, exit: cx(CB.cabin3), build: (g) => { put(g, 1, 1, "B"); put(g, 7, 1, "K"); put(g, 2, 4, "K"); } }, CABIN, { extra: { realm: REALM, battleBg: "night",
    objects: [{ x: 6, y: 1, cond: () => TB.flag("MAR_C1_ON") && !TB.flag("MAR_LOGS"), draw: (px, py) => { for (let i = 0; i < 3; i++) TB.rr(px + 6, py + 24 + i * 10, 52, 10, 4, "#8a5a2a", "#3a2010", 2); }, use: () => TB.MAR2.logs() }] } }));
  room("mar_mess", Object.assign({ name: "Mess Hall", w: 13, h: 8, exit: cx(CB.mess), build: (g) => { rect(g, 2, 3, 10, 3, "T"); rect(g, 2, 5, 10, 5, "T"); rect(g, 1, 1, 3, 1, "K"); } }, CABIN, { extra: { realm: REALM, battleBg: "night",
    objects: [{ x: 9, y: 1, cond: () => TB.flag("MAR_C1_ON") && !TB.flag("MAR_MATCH"), draw: (px, py) => { TB.rr(px + 22, py + 30, 22, 14, 3, "#c8202e", "#3a1010", 2); }, use: () => TB.MAR2.match() }],
    npcs: [{ id: "mm_bertha", x: 6, y: 1, look: L.chef, dir: "down", talk: async () => { await say("CAMP COOK BERTHA", "Mystery stew tonight. The mystery is that it's actually pretty good."); TB.healParty(); await say("(A bowl of stew each. Your Echoes are fully rested!)"); } }] } }));
  room("mar_craft", Object.assign({ name: "Craft Hut", w: 9, h: 7, exit: cx(CB.craft), build: (g) => { rect(g, 2, 2, 6, 2, "T"); } }, CABIN, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "mc_lady", x: 4, y: 1, look: L.tailor, dir: "down", talk: async () => { await say("CRAFT HUT LADY", "Make a friendship bracelet for your Echo! It's good for Bond. And for wrists."); } }] } }));

  // ======================================================================
  //  DREAMLANE SUBURBS
  // ======================================================================
  const DB = {
    h1: { x: 3, y: 3, w: 5, h: 4, roof: "#6a5a9a", wall: "#d8d0e8", label: "Wendell's House" },
    h2: { x: 10, y: 3, w: 5, h: 4, roof: "#5a7a9a", wall: "#e8e0d0", label: "Pillowby House" },
    h3: { x: 19, y: 3, w: 5, h: 4, roof: "#9a5a7a", wall: "#e8d8d8", label: "Amos's House" },
    big: { x: 25, y: 2, w: 7, h: 5, roof: "#3a2a4a", wall: "#b8b0c8", label: "The Big House" },
    h5: { x: 3, y: 13, w: 5, h: 4, roof: "#7a6a5a", wall: "#e0d8c8", label: "Yarrow House" },
  };
  const DOLLS = [{ map: "mar_dreamlane", x: 9, y: 19 }, { map: "mar_dreamlane", x: 29, y: 15 }, { map: "mar_amos", x: 1, y: 2 }];
  const dollObj = (i) => ({ x: DOLLS[i].x, y: DOLLS[i].y, cond: () => TB.flag("MAR_C2_ON") && !(S().marDolls || {})[i], draw: (px, py, t) => { TB.rr(px + 20, py + 20 + Math.sin(t * 3 + i) * 2, 24, 32, 8, "#f4c8d8", "#5a2a3a", 3); ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 22, py + 16, 20, 8); }, use: () => TB.MAR2.doll(i) });
  (function () {
    const W = 34, H = 24, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 9, W - 2, 10, "="); rect(g, 15, 9, 16, H - 1, "="); put(g, 0, 9, "="); put(g, W - 1, 10, "=");
    rect(g, 18, 14, 25, 20, '"'); rect(g, 26, 12, 31, 13, '"');
    for (const [x, y] of [[9, 2], [17, 2], [2, 19], [31, 21], [12, 15], [26, 20]]) put(g, x, y, "#");
    put(g, 14, 11, "n");
    TB.MAPS.mar_dreamlane = Object.assign({}, NIGHT, {
      name: "Dreamlane Suburbs", tiles: strs(g), grass: "#2a2a4a", grass2: "#262644", path: "#4a4a6a", tall: "#3a3a6a",
      overlay: (cx2, cy2, t) => { // a ceiling of floating doors
        MK.darkFx(0.7)(cx2, cy2, t);
        for (let i = 0; i < 8; i++) { const x = ((i * 241 + t * 8) % (TB.W / TB.ZOOM + 80)) - 40, y = 20 + (i % 3) * 30 + Math.sin(t + i) * 6; TB.rr(x, y, 26, 40, 3, "rgba(120,100,180,0.45)", "rgba(40,30,60,0.6)", 2); }
      },
      encounters: { rate: 0.12, table: [["Napcoon", 93, 95, 4], ["Dozeclaw", 94, 96, 3], ["Nightmaroon", 95, 96, 2], ["Dollypop", 93, 95, 3]] },
      buildings: [door(DB.h1, "mar_wendell"), door(DB.h2, "mar_pillowby"), door(DB.h3, "mar_amos"), door(DB.big, "mar_bighouse", { x: 5, y: 6 }), door(DB.h5, "mar_yarrow")],
      signs: [{ x: 14, y: 11, text: ["DREAMLANE. Shh. Everyone's dreaming.", "WEST: rope bridge to Dollhouse Manor. EAST: rope bridge to the Ring Road Cul-de-sac. SOUTH: cable car to the Lobby."] }],
      warps: [
        { x: 15, y: H - 1, to: "mar_lobby", tx: 16, ty: 1, dir: "down" }, { x: 16, y: H - 1, to: "mar_lobby", tx: 16, ty: 1, dir: "down" },
        { x: 0, y: 9, to: "mar_manor", tx: 26, ty: 12, dir: "left" },
        { x: W - 1, y: 10, to: "mar_ringroad", tx: 1, ty: 12, dir: "right", cond: () => TB.flag("MAR_TRAILER_SEEN") && !!TB.MAPS.mar_ringroad, blockedText: ["(The rope bridge to the Ring Road is knotted shut. A sign: CLOSED UNTIL FURTHER RINGING.)"] },
      ],
      objects: [
        { x: 21, y: 12, use: () => TB.MAR2.bench(), draw: (px, py) => { TB.rr(px + 4, py + 26, 56, 14, 4, "#6a4a3a", "#2a1a10", 3); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(px + 8, py + 40, 6, 14); ctx.fillRect(px + 50, py + 40, 6, 14); } },
        dollObj(0), dollObj(1),
      ],
      npcs: [
        { id: "dl_wendell", x: 5, y: 8, look: L.kid, dir: "down", talk: () => TB.MAR2.wendell() },
        { id: "dl_pillowby", x: 12, y: 8, look: L.granny, dir: "down", talk: async () => { await say("MRS. PILLOWBY", "Shh. Everyone's dreaming. Step softly, dear."); await say("MRS. PILLOWBY", "A Dozeclaw that sees its friend asleep gets jealous of the dream. Level it up while another Echo in your party is Asleep, and it changes."); } },
        { id: "dl_dunmore", x: 22, y: 11, look: L.elder, dir: "left", talk: async () => { await say("SLEEPWALKING MR. DUNMORE", "Zzz... the meeting's... in the bathtub... zzz..."); } },
        { id: "dl_teddy", x: 18, y: 8, look: L.schoolkid, dir: "down", talk: async () => { await say("PAPERBOY TEDDY", "I deliver newspapers to dreams. The headlines are always weird. Today's says: FISH ELECTED MAYOR."); } },
        { id: "dl_ivy", x: 10, y: 15, look: L.cardkid, dir: "up", talk: async () => { await say("KID IN A TENT, IVY", "My closet door opens at night by itself. Then my Napcoon comes out and tucks me in. It's fine."); } },
        tr({ id: "dl_sleeper", x: 24, y: 17, look: L.student, dir: "left", trainer: { id: "dl_sleeper", name: "SLEEPWALKER SAL", sight: 3, team: () => [raw("Napsloth", 95), raw("Dozeclaw", 95), raw("Somnamble", 96)],
          intro: ["Zzz... battle... zzz... I battle in my sleep. I'm very good at it. Zzz."], winLines: ["Zzz... I'll... win... in the dream..."], prize: 2100 } }),
        tr({ id: "dl_pjs", x: 28, y: 11, look: L.kid, dir: "down", trainer: { id: "dl_pjs", name: "PAJAMA KID PJ", sight: 3, team: () => [raw("Nightmaroon", 95), raw("Cracklette", 96), raw("Napcoon", 96)],
          intro: ["It's past my bedtime! That makes me SUPER strong!"], winLines: ["Okay. Bedtime. For real this time."], prize: 2100 } }),
      ],
      onEnter: async () => { TB.banner("Dreamlane Suburbs"); },
    });
  })();
  const dx = (b) => out(b, "mar_dreamlane");
  const HOUSE = { floor: "#c8b8d8", floor2: "#b8a8c8", wall: "#3a2a4a", carpet: "#6a4a8a" };
  room("mar_wendell", Object.assign({ name: "Wendell's House", exit: dx(DB.h1), build: (g) => { put(g, 1, 1, "B"); rect(g, 7, 1, 9, 1, "K"); } }, HOUSE, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "wh_mom", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => { await say("WENDELL'S MOM", "He won't sleep. Not since the music box broke. He's out at the window again, isn't he."); } }] } }));
  room("mar_pillowby", Object.assign({ name: "Pillowby House", exit: dx(DB.h2), build: (g) => { put(g, 1, 1, "B"); put(g, 2, 1, "B"); } }, HOUSE, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "ph_cat", x: 5, y: 3, look: L.elder, dir: "down", talk: async () => { await say("MR. PILLOWBY", "Zzz. Zzz. ...I'm awake. I'm always awake. Zzz."); } }] } }));
  room("mar_amos", Object.assign({ name: "Amos's House", exit: dx(DB.h3), build: (g) => { rect(g, 3, 1, 9, 1, "K"); } }, HOUSE, { extra: { realm: REALM, battleBg: "night", objects: [dollObj(2)],
    npcs: [{ id: "ah_amos", x: 6, y: 3, look: L.elder, dir: "down", talk: async () => { await say("INSOMNIAC GRANDPA AMOS", "Haven't slept since the seal shut. I've read every book on this street. Twice. The phone book was the best."); } }] } }));
  room("mar_yarrow", Object.assign({ name: "Yarrow House", exit: dx(DB.h5) }, HOUSE, { extra: { realm: REALM, battleBg: "night",
    npcs: [{ id: "yh_yarrow", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => { await say("MRS. YARROW", "They say the biggest bed on the street has something under it. I say it's dust bunnies. BIG dust bunnies."); } }] } }));
  room("mar_bighouse", Object.assign({ name: "The Big House", w: 13, h: 9, exit: dx(DB.big), build: (g) => { rect(g, 3, 1, 9, 3, "B"); } }, HOUSE, { extra: { realm: REALM, battleBg: "night", floor: "#3a3048", floor2: "#342a42",
    objects: [{ x: 6, y: 4, use: () => (TB.MAR4 && TB.MAR4.underBed ? TB.MAR4.underBed() : say("(A bed the size of a boat. Something under it breathes, very slowly. Then stops, like it's listening.)")) }],
    onEnter: async () => { TB.banner("The Big House"); } } }));
  // the dream: rest on the park bench (MAR-S01)
  (function () {
    const W = 21, H = 15, g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, "F");
    rect(g, 4, 3, 4, 11, "x"); rect(g, 10, 1, 10, 9, "x"); rect(g, 16, 4, 16, 13, "x");
    TB.MAPS.mar_dream = {
      name: "The Dream", indoor: true, tiles: strs(g), floor: "#6a4a9a", floor2: "#5a3a8a", wall: "#2a1a3a", carpet: "#c84a8a", realm: REALM, battleBg: "night",
      overlay: (cx2, cy2, t) => { ctx.fillStyle = "rgba(120,60,180," + (0.15 + Math.sin(t) * 0.05) + ")"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      encounters: { rate: 0.1, table: [["Dozeclaw", 95, 96, 3], ["Nightmaroon", 95, 97, 3], ["Dreamslash", 96, 97, 1]] },
      warps: [],
      objects: [
        { x: 2, y: 12, use: () => TB.MAR2.wake(), draw: (px, py, t) => { TB.rr(px + 8, py + 10, 48, 50, 8, "#f4ecd8", "#3a2a4a", 3); TB.text("WAKE", px + 32, py + 24, 14, "#3a2a4a", "center", 900); } },
        { x: 7, y: 1, cond: () => !(S().marBox || {}).key, draw: (px, py, t) => { ctx.fillStyle = "#f2c232"; ctx.fillRect(px + 20, py + 28 + Math.sin(t * 3) * 3, 24, 8); }, use: () => TB.MAR2.piece("key") },
        { x: 13, y: 12, cond: () => !(S().marBox || {}).dancer, draw: (px, py, t) => { TB.rr(px + 10, py + 30, 44, 26, 8, "#f4d0e0", "#8a3a5a", 3); ctx.fillStyle = "#c84a8a"; ctx.fillRect(px + 28, py + 10 + Math.sin(t * 4) * 3, 8, 20); }, use: () => TB.MAR2.piece("dancer") },
        { x: 19, y: 2, cond: () => !(S().marBox || {}).drum, draw: (px, py, t) => { TB.rr(px + 16, py + 26, 32, 24, 6, "#c8202e", "#3a1010", 3); }, use: () => TB.MAR2.piece("drum") },
      ],
      npcs: [],
      onEnter: async () => { TB.banner("The Dream"); },
    };
  })();

  // ======================================================================
  //  DOLLHOUSE MANOR (one whole wall missing, so you can see in)
  // ======================================================================
  (function () {
    const W = 28, H = 15, g = G(W, H, "W");
    rect(g, 1, 1, W - 2, H - 2, "F");
    rect(g, 1, 5, 20, 5, "W"); rect(g, 1, 9, 20, 9, "W"); rect(g, 7, 1, 7, 4, "W"); rect(g, 14, 1, 14, 4, "W"); rect(g, 10, 6, 10, 8, "W");
    for (const [x, y] of [[4, 5], [17, 5], [5, 9], [15, 9], [11, 2]]) put(g, x, y, "F");
    rect(g, 21, 1, 26, H - 2, "c"); put(g, W - 1, 12, "c");
    for (const [x, y] of [[2, 1], [5, 1], [9, 1], [12, 1], [16, 1], [19, 1], [2, 6], [8, 6], [12, 6], [18, 6]]) put(g, x, y, "K");
    TB.MAPS.mar_manor = {
      name: "Dollhouse Manor", indoor: true, tiles: strs(g), floor: "#e8d0b8", floor2: "#d8c0a8", wall: "#5a2a3a", carpet: "#8a2a4a", realm: REALM, battleBg: "night",
      overlay: (cx2, cy2, t) => {
        ctx.fillStyle = "rgba(20,6,14,0.25)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
        if (!TB.flag("MAR_NURSERY")) { const x = 15 * T - cx2, y = 1 * T - cy2; ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillRect(x, y, 5 * T, 4 * T); ctx.strokeStyle = "#a8a8a8"; ctx.setLineDash([8, 6]); ctx.strokeRect(x + 6, y + 6, 5 * T - 12, 4 * T - 12); ctx.setLineDash([]); }
      },
      warps: [{ x: W - 1, y: 12, to: "mar_dreamlane", tx: 1, ty: 9, dir: "right" }],
      objects: [
        { x: 3, y: 12, use: () => TB.MAR2.footprints(), draw: (px, py, t) => { if (!TB.flag("MAR_C2_ON") || TB.flag("MAR_NURSERY")) return; ctx.fillStyle = "rgba(90,40,60,0.5)"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(px + 14 + i * 12, py + 40 - (i % 2) * 10, 4, 6, 0, 0, 7); ctx.fill(); } } },
        { x: 17, y: 2, use: () => TB.MAR2.nursery() },
      ],
      npcs: [
        { id: "dm_marionette", x: () => (TB.flag("MAR_NURSERY") ? 18 : 23), y: () => (TB.flag("MAR_NURSERY") ? 3 : 3), look: L.marionette, dir: "down", talk: () => TB.MAR2.marionette() },
        { id: "dm_pembrook", x: 24, y: 7, look: L.usher, dir: "left", talk: async () => { await say("BUTLER PEMBROOK", "I dust the dolls. They dust me back. Nobody asked them to."); } },
        { id: "dm_clementine", x: 3, y: 7, look: L.tailor, dir: "down", talk: async () => { await say("DOLL-REPAIR GIRL CLEMENTINE", "If your Echo's sad, give it attention. Dolls fall apart when nobody plays. So do people."); } },
        { id: "dm_hortensia", x: 12, y: 11, look: L.nurse, dir: "down", talk: async () => { await say("MAID HORTENSIA", "The dolls rearranged the parlor again. Honestly? It looks better."); TB.healParty(); await say("(She tidies your team up too. Your Echoes are fully rested!)"); } },
        gauntlet({ id: "dm_toby", x: 22, y: 9, look: L.mallcop, dir: "left", cond: () => TB.flag("MAR_NURSERY"), trainer: { id: "dm_toby", name: "TIN SOLDIER TOBY", team: () => [raw("Gearsqueak", 96), raw("Chainsnout", 96), raw("Trapwheel", 97)],
          intro: ["Halt! Who goes there? ...A guest. Right. Atten-SHUN! Battle!"], winLines: ["At ease. At... very much ease."] } }),
        gauntlet({ id: "dm_rosie", x: 25, y: 6, look: L.doll, dir: "left", cond: () => TB.flag("MAR_NURSERY"), trainer: { id: "dm_rosie", name: "RAG DOLL ROSIE", team: () => [raw("Dollypop", 96), raw("Cracklette", 97), raw("Hauntstead", 97)],
          intro: ["Play with me! Play with me! ...This is how I play."], winLines: ["That was the best game ever. Again tomorrow?"] } }),
        gauntlet({ id: "dm_jack", x: 22, y: 4, look: L.stunt, dir: "down", cond: () => TB.flag("MAR_NURSERY"), trainer: { id: "dm_jack", name: "JACK-IN-THE-BOX JACK", team: () => [raw("Porcelurk", 97), raw("Marionix", 97), raw("Balloonatic", 97)],
          intro: ["POP! Goes the battle!"], winLines: ["Back in the box. Crank me later."] } }),
      ],
      onEnter: async () => { TB.banner("Dollhouse Manor"); },
    };
  })();

  // ======================================================================
  //  STORY
  // ======================================================================
  const pierChallengers = () => ["mp_scarlett", "mp_doug", "mp_baron", "mp_poppy"].filter((id) => beat(id)).length;
  TB.MAR2 = {
    // ---------- MAR-M02: "Lights Out" ----------
    async m02() {
      if (TB.flag("SURVIVE_TUTORIAL")) return;
      await say("(The camp is quiet. Cabins with dark windows. A lake as black as ink. A sign: CAMP BLACKWATER, EST. ????)");
      await TB.moment("SP-MAR-04");
      await say("(Something big moves between the trees. A shape in a goalie mask. It's coming closer.)");
      await say("(A flashlight beam hits you in the face.)");
      TB.moment(null);
      const c = (t) => say("SCOUT CALLOWAY", t);
      await c("DON'T. MOVE. Lantern up. Higher. Good.");
      await c("The masked ones only chase what's in the dark. Rule one: stay in the light.");
      await say("(The shape stops at the edge of the Lantern light, tilts its head, and lumbers away.)");
      await c("Scout Calloway. Head counselor. Also the only counselor. Long story.");
      await c("Every counselor's in the same movie: everybody runs, one stays. I stayed.");
      await c("So. You want to catch Echoes up here? You have to learn to survive the night.");
      await c("Rule one: stay in the light. Your Lantern burns oil. Keep it topped up.");
      await c("If your light's out when a fight starts, it's a jump scare. Your lead gets Fear.");
      await c("Rule two: they hunt you. If one chases you, hide. Lockers, closets, under beds. Or turn around and fight.");
      await c("Rule three, the big one. The Final Girl rule.");
      await c("A Fright Echo won't let you write it down until it knows you can last.");
      await c("Your lead has to survive three of its turns. Three. Then Ink works.");
      await c("The one who's still standing at the end of the movie? That's who gets the story.");
      await c("A Campcub's been splashing around in the lake all night. Go on. Try it.");
      TB.setFlag("SURVIVE_TUTORIAL");
      await say("(The Lantern flickers. A small bear cub in a cracked goalie mask pops out of the lake.)");
      const cub = TB.makeMon(TB.findSpecies("Campcub"), 92);
      const r = await TB.battle(Object.assign({ wild: cub, bg: "night" }, MK.marBattleOpts(cub)));
      if (r === "caught") await c("Ha! Look at it. It wanted to be in somebody's story so bad.");
      else if (r === "lose") { await TB.whiteout(); }
      else await c("It'll be back. They always come back. That's kind of the whole point of them.");
      TB.give("lanternoil", 5); TB.give("reelink", 5); TB.give("campwhistle", 1);
      await c("Here. Oil, Ink, and my old Camp Whistle.");
      await notice("Got 5 Lantern Oil, 5 Reel Ink and the Camp Whistle!");
      await c("Now. You want a Ticket Stub? Help me with my campfire first. Come find me at the fire ring.");
      TB.save();
    },
    async calloway() {
      const c = (t) => say("SCOUT CALLOWAY", t);
      if (TB.flag("MAR_STUB_1")) { await c("Stay in the light, camper."); return; }
      if (!TB.flag("SURVIVE_TUTORIAL")) return this.m02();
      if (!TB.flag("MAR_C1_ON")) {
        TB.setFlag("MAR_C1_ON");
        await say("(The fire ring is a blank white sketch. The logs, the stones, the flames: all just pencil lines.)");
        await c("That's my campfire. Was. The beam came through and snip. Cut.");
        await c("Camp stories end at the campfire. No campfire, no ending. We're stuck in the middle.");
        await c("And the big guy in the mask? He's been waiting for the ending longer than anybody.");
        await c("His movie got sealed right at 'he rises out of the lake.' Forty years of rising.");
        await c("He's not mean. He's just never gotten to the part where he gets to sit down.");
        await c("Help me find three things to rebuild the fire: Dry Logs in Cabin 3, Fire Stones off the dock, a Matchbook in the Mess Hall.");
        await c("And light the three cabin lanterns while you're at it. Campers need to find their way back.");
        await c("Oh, and the folks on the Red Carpet Pier. Beat their Challengers. A camp needs to know you can hold your own.");
        return;
      }
      const tasks = this.campTasks();
      if (!tasks.every(K2done)) {
        await c("Still need: " + tasks.filter((t) => !K2done(t)).map((t) => t.name).join(", ") + ". Stay in the light.");
        return;
      }
      if (!fireLit()) return this.fireRing();
      if (!["cb_cody", "cb_lana", "cb_griswold"].every(beat)) { await c("My counselors want a crack at you first. Cody, Lana, Griswold. Then me."); return; }
      await c("Okay. Now I owe you a battle. Night Masters don't give stubs away. You earn the ending.");
      await c("I'm the counselor who stayed. Let's see if you're the camper who lasts.");
      await nightMaster({ name: "NIGHT MASTER SCOUT CALLOWAY", look: L.calloway, flag: "MAR_STUB_1", stub: "Campfire Stub", prize: null,
        team: () => [MK.nm("Lakelurk", 95), MK.nm("Wellwisp", 95), MK.nm("Grizzlemask", 96), MK.nm("Unstoppabear", 96), MK.nm("Sequelbear", 97)],
        lastLine: "Sequelbear always comes back. That's not a threat. It's a promise.",
        win: ["Sunrise. You're still standing. Camp rules: that makes you the Final Camper."], lose: ["Nobody gets the ending on the first try. Rest at the Mess Hall and come back."],
        after: ["Here. The Campfire Stub. Light beats dark. Every time.", "And I'll sign Tilly's book. She's been asking for forty years."] });
    },
    campTasks() {
      return [
        { name: "the Pier Challengers", how: "Scarlett, Doug, the Baron and Poppy on the Red Carpet Pier", now: pierChallengers(), need: 4 },
        { name: "the cabin lanterns", how: "Light the lanterns outside Cabins 1, 2 and 3", now: Object.keys(S().marCabin || {}).length, need: 3 },
        { name: "the campfire things", how: "Dry Logs (Cabin 3), Fire Stones (the dock), a Matchbook (Mess Hall)", now: ["MAR_LOGS", "MAR_STONES", "MAR_MATCH"].filter(TB.flag).length, need: 3 },
      ];
    },
    async cabinLamp(i) {
      const d = S().marCabin = S().marCabin || {};
      if (d[i]) { await say("(The cabin lantern glows warm. A camper waves from the window.)"); return; }
      if (!TB.flag("MAR_C1_ON")) { await say("(A dark cabin lantern. The wick's dry.)"); return; }
      if (MK.oil() <= 0) { await say("(Your Lantern's out. You'll need oil to light this.)"); return; }
      d[i] = true; MK.setOil(MK.oil() - 1);
      await say("(You tip a little of your Lantern's flame into the cabin lantern. It catches! " + Object.keys(d).length + " / 3)");
    },
    async logs() {
      await say("(Cabin 3. A stack of dry logs in the corner. Then a huge shape fills the doorway behind you. A Grizzlemask!)");
      const p = await choose(["Hide in the footlocker", "Turn and fight"]);
      if (p === 0) { await say("TRAILER VOICE", "She hid in the footlocker. The footlocker... smelled like old socks."); await say("(The Grizzlemask sniffs, shrugs, and lumbers away.)"); }
      else { const m = TB.makeMon(TB.findSpecies("Grizzlemask"), 95); const r = await TB.battle(Object.assign({ wild: m, bg: "night" }, MK.marBattleOpts(m))); if (r === "lose") { await TB.whiteout(); return; } }
      TB.setFlag("MAR_LOGS"); TB.give("drylogs", 1); await notice("Got the Dry Logs!");
    },
    async dock() {
      if (!TB.flag("MAR_C1_ON") || TB.flag("MAR_STONES")) { await say("(The dock creaks. The lake is very, very still.)"); return; }
      await say("(The end of the dock. A pile of round fire stones. A Lakelurk rises out of the water, holding a broken oar. It just... holds it out.)");
      await say("SCOUT CALLOWAY", "(on the Pageturner) Is it giving you the oar? Take the oar. That's an oar for the fire.");
      TB.setFlag("MAR_STONES"); TB.give("firestones", 1); await notice("Got the Fire Stones! (And an oar.)");
    },
    async match() {
      await say("(A Matchbook on a shelf. A Campcub is sitting next to it, holding a marshmallow stick. It slides the Matchbook over to you.)");
      TB.setFlag("MAR_MATCH"); TB.give("matchbook", 1); await notice("Got the Matchbook!");
    },
    async fireRing() {
      if (fireLit()) { await say("(The campfire crackles. Warm and orange, and very much not a sketch anymore.)"); return; }
      if (!TB.flag("MAR_C1_ON")) { await say("(A fire ring drawn in blank pencil lines.)"); return; }
      const tasks = this.campTasks();
      if (!tasks.every(K2done)) { await say("(The blank fire ring. You'll need logs, stones and a match. And Scout Calloway wants the camp ready first.)"); return; }
      await say("(You set down the logs and the stones. Scout Calloway strikes the last match. The sketch fills in with colour and warm orange light.)");
      TB.setFlag("MAR_FIRE_LIT");
      const c = (t) => say("SCOUT CALLOWAY", t);
      await c("There. A campfire. Now, the ending. Every camp movie ends one way.");
      await c("Sunrise. Everybody who's left sits by the fire. And somebody says...");
      await TB.moment("SP-MAR-05");
      await say("(The huge masked bear lumbers out of the trees. It stops at the edge of the firelight. It doesn't move.)");
      const p = await choose(["Want to sit with us?", "Offer it a marshmallow."]);
      await say(p === 0 ? "(The bear sits. The log creaks. It holds out a marshmallow stick.)" : "(The bear takes it very, very gently. It sits.)");
      TB.moment(null);
      await c("...Forty years. Forty years I've been running from that guy.");
      await c("Turns out he just wanted a marshmallow.");
      await say("(The sky turns pink. Camp Blackwater fills in with colour: canoes, flags, a lake that sparkles.)");
      await say("TRAILER VOICE", "THE END. ...of Part One.");
      await c("My counselors will want a crack at you. Then me. At the fire.");
    },
    async bear() {
      await say("(The masked bear sits by the campfire. \"...\" It offers you a marshmallow.)");
      const today = Math.floor(Date.now() / 86400000);
      if (S().marBearDay !== today) { S().marBearDay = today; TB.healParty(); await say("(You share it with your team. Everyone feels warm and rested.)"); }
    },
    // ---------- MAR-S01: "Lullaby Lane" ----------
    async wendell() {
      const w = (t) => say("WENDELL", t);
      if (TB.flag("MAR_S01")) { await w("I slept eight whole hours! I dreamed about pancakes!"); return; }
      const box = S().marBox || {};
      if (box.key && box.dancer && box.drum) {
        await w("You got them! All three! ...Oh. It's still broken. The spring's snapped.");
        await w("That's okay. I think I figured something out. The raccoon was scary...");
        await w("But you went into the dream, and you came back. So I can too.");
        await w("Keep the music box. My grandma said a broken thing can still do something big.");
        await w("It plays one note, sometimes. Dream-Echoes LOVE that note. Night night!");
        TB.give("musicbox", 1); TB.give("sleepmask", 1); TB.setFlag("MAR_S01");
        await notice("Got the BROKEN MUSIC BOX and a Sleep Mask!");
        return;
      }
      if (!TB.flag("MAR_S01_ON")) {
        TB.setFlag("MAR_S01_ON");
        await say("(A boy in pajamas leans out of a window. Every window on the street has a sleeping kid. Except his.)");
        await w("Psst. You're awake too? Nobody's awake on Dreamlane. It's the rule.");
        await w("If you fall asleep on Dreamlane, you go into the dream. And the dream has the raccoon in it.");
        await w("The one in the striped sweater. With the claw glove. He scrapes it on the walls. Skreeeee.");
        await w("My grandma's music box used to play me to sleep. But it broke. Now I'm too scared to sleep.");
        await w("The pieces fell into the dream. The key, the dancer and the little drum. Can you get them?");
        await w("You get in by resting on the bench in the park. Don't tell my mom I told you.");
        return;
      }
      await w("The key, the dancer and the drum. They're in the dream. The park bench. Please?");
    },
    async bench() {
      if (!TB.flag("MAR_S01_ON") || TB.flag("MAR_S01")) { await say("(A park bench. Very comfy. Suspiciously comfy.)"); return; }
      const p = await choose(["Rest on the bench", "Stay awake"]);
      if (p !== 0) return;
      await say("(You close your eyes for one second. The world turns purple and upside down. Doors float in the sky.)");
      await fadeTo("mar_dream", 2, 11, "up");
    },
    async wake() { await say("(You wake up on the park bench, blinking.)"); await fadeTo("mar_dreamlane", 21, 13, "down"); },
    async piece(k) {
      const box = S().marBox = S().marBox || {};
      if (k === "key") await say("(A room where the ceiling is the floor. A little brass key spins in the air. You grab it.)");
      if (k === "dancer") await say("(On top of a giant slice of birthday cake: the tiny dancer. Frosting everywhere.)");
      if (k === "drum") {
        await say("(A Napcoon in a striped sweater holds the little drum. It looks at you, very seriously.)");
        const p = await choose(["Hum a lullaby.", "\"Can I have that?\""]);
        await say(p === 0 ? "(The Napcoon's eyes droop. It yawns, drops the drum, and curls up asleep in its sweater.)" : "(The Napcoon thinks about it. It hands it over and waves its claw glove. Bye.)");
      }
      box[k] = true;
      await notice("Got the music box " + k + "! (" + Object.keys(box).length + " / 3)");
    },
    // ---------- MAR-C2: "Play With Me" ----------
    async doll(i) {
      const d = S().marDolls = S().marDolls || {};
      d[i] = true; TB.give("lostdoll", 1);
      await say("(" + ["A porcelain doll sitting on the curb, watching the floating doors.", "A rag doll asleep in the tall grass. It is snoring. Dolls don't snore.", "A doll on Amos's bookshelf, reading the phone book."][i] + " A Lost Doll! " + Object.keys(d).length + " / 3)");
    },
    async marionette() {
      const m = (t) => say("MADAME MARIONETTE", t);
      if (TB.flag("MAR_STUB_2")) { await m("Tea at midnight, darling. The dolls insist. Wear something nice."); return; }
      if (!TB.flag("MAR_C2_ON")) {
        TB.setFlag("MAR_C2_ON");
        await say("(The Manor is a dollhouse the size of a real house, with one whole wall missing. Every room is full of glass cases. Every case holds a doll. Every doll is facing you.)");
        await say("(A doll's head turns. Click.)");
        await say("TRAILER VOICE", "She told herself it was just the wind. There... was no wind.");
        await m("Do not touch the glass, darling. Fingerprints. Ghastly.");
        await m("Madame Marionette. Collector. Curator. Connoisseur of the porcelain arts.");
        await m("Three hundred and twelve dolls. Mint condition. Not one has ever been... played with.");
        await m("And now they are moving at night. Climbing out. Three are missing entirely. Somewhere on Dreamlane, I suspect.");
        await m("Last night, someone made me a cup of tea. Darling, I live alone.");
        await m("And the Projectionist cut my nursery. Snip. One white room. I cannot bear it.");
        await m("Bring my three dolls home. Help that sleepless boy on Dreamlane, too: his grandmother's music box was one of mine, long ago.");
        await m("Then find out why my dolls are restless, and I shall consider battling you.");
        return;
      }
      const tasks = this.manorTasks();
      if (!tasks.every(K2done)) { await m("Still missing, darling: " + tasks.filter((t) => !K2done(t)).map((t) => t.name).join(", ") + "."); return; }
      if (!TB.flag("MAR_NURSERY")) { await m("Three dolls home, and the music box found. And yet... tiny footprints, darling. In the parlor. Follow them."); return; }
      if (!["dm_toby", "dm_rosie", "dm_jack"].every(beat)) { await m("My Tin Soldier, my Rag Doll and my Jack-in-the-Box want to perform first. Curtain up, darling."); return; }
      await m("Now. You have earned a battle. My dolls have earned a performance. Curtain!");
      await nightMaster({ name: "NIGHT MASTER MADAME MARIONETTE", look: L.marionette, flag: "MAR_STUB_2", stub: "Puppet Stub", prize: "ragribbon",
        team: () => [MK.nm("Porcelurk", 95), MK.nm("Hauntstead", 95), MK.nm("Marionix", 96), MK.nm("Poltermanor", 96), MK.nm("Dollmother", 97)],
        lastLine: "Mother of all dolls, darling. She tucks in every one of them.",
        win: ["Bravo. Bravissimo. Even the dolls are clapping. That's new."], lose: ["Rest, darling. Nobody ever won a scene with a scuffed costume."],
        after: ["The Puppet Stub. And a Rag Ribbon, from the first doll I ever owned. Take care of it.", "And an autograph for Tilly. In lace."] });
    },
    manorTasks() {
      return [
        { name: "the three lost dolls", how: "Out on Dreamlane (and one indoors)", now: Object.keys(S().marDolls || {}).length, need: 3 },
        { name: "the music box", how: "Help Wendell on Dreamlane (Lullaby Lane)", now: TB.flag("MAR_S01") ? 1 : 0, need: 1 },
      ];
    },
    async footprints() {
      if (!TB.flag("MAR_C2_ON")) { await say("(A dusty parlor floor.)"); return; }
      if (!this.manorTasks().every(K2done)) { await say("(Tiny footprints in the dust, going round and round. You should finish Madame's errands first.)"); return; }
      if (TB.flag("MAR_NURSERY")) { await say("(The footprints are scuffed into a dance now.)"); return; }
      await say("(Tiny footprints in the dust. They lead upstairs. A Porcelurk walks past the doorway, very slowly.)");
      const p = await choose(["Hide in the wardrobe", "Stand very still"]);
      await say(p === 0 ? "(You squeeze into the wardrobe between two hundred lace dresses. The Porcelurk passes.)" : "(You stand very still. So does it. For a long time. Then it nods politely and walks on.)");
      await say("(The trail ends at the blank white nursery upstairs.)");
      return this.nursery(true);
    },
    async nursery(fromTrail) {
      if (TB.flag("MAR_NURSERY")) { await say("(The nursery: a rocking horse, wallpaper with moons, a little table set for twelve. A tea party is very much in progress.)"); return; }
      if (!fromTrail) { await say("(A nursery drawn in blank white pencil lines. Something small is sitting in the middle of it.)"); if (!this.manorTasks().every(K2done)) return; }
      await TB.moment("SP-MAR-06");
      await say("(A little rag doll, a Dollypop, sits on the white sketch floor, holding a sketch of a teacup. It holds the teacup up to you. Its tiny smile wobbles.)");
      const p = await choose(["Pretend to sip the tea.", "\"Madame! Come look!\""]);
      await say(p === 0 ? "(The Dollypop claps its tiny cloth hands. The sketch teacup fills in with colour.)" : "(Madame Marionette appears in the doorway, fan frozen mid-flutter.)");
      TB.moment(null);
      await say("(Madame Marionette steps in. Behind her, dozens of dolls peek around the doorframe.)");
      const m = (t) => say("MADAME MARIONETTE", t);
      await m("They... wanted a tea party?");
      const q = await choose(["They wanted you to play with them.", "Dolls are for playing, not looking at."]);
      await m(q === 0 ? "Play. With them. Out of the boxes." : "That is... a very rude thing to say. And probably true.");
      await m("Darling, I was so afraid of them getting scuffed that I never once picked one up.");
      await m("Their story is 'the toys that come alive.' Of course they came alive. Nobody played.");
      await say("(She kneels, stiffly, and takes the tiny teacup. She sips nothing. The doll beams.)");
      await say("(The nursery fills in: rocking horse, wallpaper with moons, a little table set for twelve.)");
      TB.setFlag("MAR_NURSERY");
      await m("A warning, darling, one collector to another. Dolls remember.");
      await m("A Dollypop cracks into a Cracklette all on its own, as it grows. Treat a Cracklette coldly, and it becomes a Porcelurk.");
      await m("You can always mend its heart after, darling. Treats, walks, kind words.");
      await m("My dolls will want to perform for you first. Then me, in the parlor.");
    },
  };
  const K2done = (c) => c.now >= c.need;

  // the Journal rows for these islands
  const prevRows = TB.MAR.questRows;
  TB.MAR.questRows = function () {
    const out2 = prevRows ? prevRows() : [];
    if (TB.flag("MAR_C1_ON") && !TB.flag("MAR_STUB_1")) out2.push(...rows(TB.MAR2.campTasks()), { label: (["cb_cody", "cb_lana", "cb_griswold"].every(beat) ? "✓ " : "○ ") + "The fire-ring gauntlet", sub: "Cody, Lana and Griswold, then Scout Calloway" });
    if (TB.flag("MAR_C2_ON") && !TB.flag("MAR_STUB_2")) out2.push(...rows(TB.MAR2.manorTasks()), { label: (TB.flag("MAR_NURSERY") ? "✓ " : "○ ") + "Why are the dolls restless?", sub: "Follow the footprints in the Manor" });
    if (TB.flag("MAR_S01_ON") && !TB.flag("MAR_S01")) out2.push({ label: "○ Lullaby Lane", sub: "Find the music box key, dancer and drum in the dream (Dreamlane's park bench)", right: Object.keys(S().marBox || {}).length + " / 3" });
    return out2;
  };
})(window.TB);
