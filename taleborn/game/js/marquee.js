// Taleborn: the Midnight Marquee part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The seventh Realm, the post-game. The Night Ferry from the Top Page (MAR-M01 "Now Boarding", Sage stows away),
// the Red Carpet Pier (arrival route: popcorn drifts, four Challengers, Usher Velvet's bench), the Lobby (ten
// rooms: Ticket Booth, Concessions, the Green Room, the Projection Hall, Costume Closet, Makeup Room, Prop
// Warehouse, Screens 1 and 2, Lost and Found) with its four errands, and MAR-M03 "Coming Soon: THE END".
// Shared systems for every Marquee file: the Lantern (oil drains on dark islands; a battle that starts with the
// light out is a jump scare), the Final Girl rule (a wild Fright Echo can't be Inked until your lead has lived
// through three of its turns), Ticket Stubs, and the Night Master helper.
// Story source: story/08_MIDNIGHT_MARQUEE.md (main missions, NPC lines, and "Realm layout" at the end).
// Levels: the player arrives as Grand Champion (Lexa was Lv 100), so the Marquee runs at the top of the ladder:
// wild Echoes 92 to 97, Challengers 95 to 96, gauntlets 96 to 98, Night Master aces 97 to 100 (+1 per Stub held),
// the Projectionist and the Sovereigns Lv 100.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const REALM = "The Midnight Marquee";
  const K = TB.KIT(REALM, { battleBg: "night", floor: "#5a2030", floor2: "#4a1828", wall: "#2a1018", carpet: "#c8202e" });
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    gloam: { shirt: "#8a9098", hair: "#e8e8ec", hat: "#3a3a44", pants: "#4a4a54", skin: "#e8e4ea" },
    matinee: { shirt: "#c8202e", hair: "#f2c232", hat: "#c8202e", pants: "#2a1018" },
    usher: { shirt: "#8a1a2a", hair: "#2a1a1a", hat: "#8a1a2a", pants: "#1a1a22" },
    calloway: { shirt: "#4a6a3a", hair: "#a8582a", hat: "#c8a040", pants: "#5a4a2a" },
    marionette: { shirt: "#1a1a22", hair: "#2a2a2a", hat: "#1a1a22", pants: "#1a1a22", glasses: true },
    static: { shirt: "#8a6a4a", hair: "#3a2a1a", glasses: true, pants: "#4a4a5a" },
    bonnie: { shirt: "#e8a020", hair: "#5a3a2a", hat: "#f2d02a", pants: "#3a4a5a" },
    dot: { shirt: "#5a8ac8", hair: "#c8582a", pants: "#3a3a5a", glasses: true },
    edmund: { shirt: "#f4f4f4", hair: "#c8c8c8", pants: "#e8e8e8" },
    buff: { shirt: "#4a3a6a", hair: "#2a2a2a", glasses: true, pants: "#2a2a3a" },
    scream: { shirt: "#f4f4f4", hair: "#f2d040", pants: "#3a6ac8" },
    stunt: { shirt: "#c84a2a", hair: "#4a2a1a", hat: "#f4f4f4", pants: "#2a2a3a" },
    baron: { shirt: "#2a1a2a", hair: "#1a1a1a", hat: "#1a1a1a", pants: "#2a1a2a" },
    vendor: { shirt: "#f4f4f4", hair: "#c8702a", hat: "#c8202e", apron: "#f2c232" },
    costume: { shirt: "#8a3a8a", hair: "#e8e8e8", apron: "#f4e0ec" },
    camper: { shirt: "#e8783a", hair: "#4a2a1a", hat: "#3a6a3a", pants: "#4a5a3a" },
    doll: { shirt: "#f4c8d8", hair: "#f2c232", pants: "#f4f4f4" },
    clerk: { shirt: "#3a8ac8", hair: "#2a2a2a", hat: "#3a8ac8", pants: "#2a2a3a" },
    mallcop: { shirt: "#3a4a6a", hair: "#3a2a1a", hat: "#2a3a5a", pants: "#2a2a3a" },
  });

  // ---------- items ----------
  Object.assign(TB.ITEMS, {
    lantern: { name: "Lantern", desc: "Miss Matinee's old brass Lantern. It burns Lantern Oil. Dark is where the scary parts live.", key: true, price: 0 },
    lanternoil: { name: "Lantern Oil", desc: "A tin of oil. Use it in the field to refill your Lantern.", price: 300 },
    reelink: { name: "Reel Ink", desc: "Film-ink. Much stronger on Marquee folk.", ink: 1.0, realmInk: REALM, price: 520 },
    popcorn: { name: "Popcorn", desc: "A striped bag from Concessions. Restores 150 HP.", heal: 150, price: 600 },
    camphotdog: { name: "Campfire Hot Dog", desc: "Slightly burnt. Restores 300 HP.", heal: 300, price: 900 },
    campwhistle: { name: "Camp Whistle", desc: "Scout Calloway's old whistle. One blast and a chaser thinks twice.", key: true, price: 0 },
    ticketstub: { name: "Ticket Stub", desc: "A torn stub from a Night Master. Four make a full ticket to the Tower.", key: true, price: 0 },
    hushticket: { name: "Hush's Ticket", desc: "An old faded stub, in a child's handwriting: HUSH + EDMUND. ADMIT TWO.", key: true, price: 0 },
    lostprop: { name: "Lost Prop", desc: "A prop from the Prop Warehouse, a long way from home.", key: true, price: 0 },
    reelpage: { name: "Reel Page", desc: "A loose strip of film from the Projection Hall.", key: true, price: 0 },
  });

  // ======================================================================
  //  SHARED SYSTEMS
  // ======================================================================
  const oil = () => (S().oil === undefined ? 0 : S().oil);
  const OIL_MAX = 10;
  const setOil = (n) => { S().oil = Math.max(0, Math.min(OIL_MAX, n)); };
  const inMarquee = () => TB.world && TB.world.map && TB.world.map.realm === REALM;
  const stubs = () => ["MAR_STUB_1", "MAR_STUB_2", "MAR_STUB_3", "MAR_STUB_4"].filter((f) => TB.flag(f)).length;
  // dark islands: a vignette around you, wider while the Lantern burns; oil drains as you walk
  function darkFx(strength) {
    return (cx, cy, t) => {
      const day = TB.flag("MAR_SHARD") && (S().marDay || 0) % 2 === 1;
      const w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM;
      if (day) { ctx.fillStyle = "rgba(255,200,120,0.12)"; ctx.fillRect(0, 0, w, h); return; }
      const lit = TB.flag("MAR_LANTERN") && oil() > 0;
      const x = TB.S.x * T - cx + 32, y = TB.S.y * T - cy + 32, r = lit ? 260 : 120;
      const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r * 1.6);
      g.addColorStop(0, "rgba(10,4,14,0)"); g.addColorStop(1, "rgba(10,4,14," + (0.55 + 0.3 * (strength || 1) * (lit ? 0.6 : 1)) + ")");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      if (lit) { ctx.fillStyle = "rgba(255,190,90," + (0.05 + Math.sin(t * 9) * 0.015) + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      if (TB.flag("MAR_LANTERN")) { // the oil bar
        TB.rr(16, 16, 196, 30, 8, "rgba(20,10,20,0.75)", "#f2c232", 3);
        ctx.fillStyle = oil() > 2 ? "#f2a032" : "#e0303a"; ctx.fillRect(22, 22, 184 * oil() / OIL_MAX, 18);
        TB.text("LANTERN", 114, 20, 18, "#fff2d0", "center", 900);
      }
    };
  }
  const prevArrive = TB.world.arrive;
  TB.world.arrive = function () {
    const m = this.map;
    if (m && m.realm === REALM && m.dark && TB.flag("MAR_LANTERN") && oil() > 0) {
      S().oilSteps = (S().oilSteps || 0) + 1;
      if (S().oilSteps >= 14) { S().oilSteps = 0; setOil(oil() - 1); if (oil() === 0) TB.banner("Your Lantern went out!"); }
    }
    return prevArrive.apply(this, arguments);
  };
  // Lantern Oil works from the bag (menu.js uses heal items; this one is used from the field)
  TB.MAR_USE_OIL = async function () {
    if (!S().bag.lanternoil) { await say("You don't have any Lantern Oil."); return; }
    if (oil() >= OIL_MAX) { await say("Your Lantern is already full."); return; }
    S().bag.lanternoil--; setOil(OIL_MAX); await say("(You top up the Lantern. The flame stands up tall.)");
  };
  TB.ITEMS.lanternoil.fieldUse = () => TB.MAR_USE_OIL();
  const isFright = (m) => { const c = TB.CREATURES[m.species]; return !!c && c.types.indexOf("Fright") >= 0; };
  // wild battles here: a jump scare if the light is out, and the Final Girl rule for Fright Echoes
  const prevHook = TB.wildHook;
  TB.wildHook = async function (m) {
    if (!inMarquee()) return prevHook ? prevHook.apply(this, arguments) : null;
    return marBattleOpts(m);
  };
  function marBattleOpts(m, extra) {
    const fg = isFright(m) && TB.flag("SURVIVE_TUTORIAL");
    const scare = TB.world.map && TB.world.map.dark && !(TB.flag("MAR_LANTERN") && oil() > 0) && !(TB.flag("MAR_SHARD") && (S().marDay || 0) % 2 === 1);
    return Object.assign({
      hud: fg ? (B) => "FINAL GIRL  " + Math.min(3, B.turn || 0) + " / 3" + ((B.turn || 0) >= 3 ? "   Ink works!" : "") : undefined,
      inkGate: fg ? (B) => ((B.turn || 0) < 3 ? "It won't let you write it down yet! Your lead has to survive " + (3 - (B.turn || 0)) + " more of its turns. (The Final Girl rule.)" : null) : undefined,
      onStart: scare ? async (B) => {
        const c = TB.CREATURES[B.me.species];
        if (c && c.types.indexOf("Fright") >= 0) { await say("BOO! ..." + TB.monName(B.me) + " has seen worse."); return; }
        await say("BOO! Your Lantern is out. It's a jump scare!");
        B.meStages.atk = Math.max(-6, B.meStages.atk - 2); B.meStages.def = Math.max(-6, B.meStages.def - 1);
        await say(TB.monName(B.me) + " is gripped by Fear! Its Attack and Defense fell!");
      } : undefined,
    }, extra || {});
  }
  // Night Masters scale with the Stubs you already hold (+1 a Stub, never past Lv 100)
  const nm = (n, l) => raw(n, Math.min(100, l + stubs()));

  TB.MAR_KIT = { K, REALM, oil, setOil, OIL_MAX, stubs, darkFx, isFright, marBattleOpts, nm };

  // a gauntlet and Night Master helper: tasks (rows), three gauntlet trainers, then the Master
  TB.MAR_KIT.stubRows = (list) => K.rows(list);

  // ======================================================================
  //  THE NIGHT FERRY (boarding at the Top Page) and MAR-M01 "Now Boarding"
  // ======================================================================
  const FERRY_STOPS = [
    { name: "The Red Carpet Pier (Lobby)", map: "mar_pier", x: 12, y: 27, ok: () => true },
    { name: "Deadmart Mall", map: "mar_deadmart", x: 14, y: 22, ok: () => TB.flag("MAR_ARRIVED") && !!TB.MAPS.mar_deadmart },
    { name: "The Old Farmhouse", map: "mar_farm", x: 12, y: 20, ok: () => TB.flag("MAR_ARRIVED") && !!TB.MAPS.mar_farm },
    { name: "The Grand Anthology (home)", map: "ant_top", x: 6, y: 3, ok: () => true },
  ];
  TB.MAR = TB.MAR || {};
  TB.MAR_FERRY = FERRY_STOPS;
  TB.MAR.board = async function () {
    if (!TB.flag("MAR_ARRIVED")) return TB.MAR.m01();
    const here = TB.world.map.name;
    const list = FERRY_STOPS.filter((d) => d.ok() && TB.MAPS[d.map] && TB.MAPS[d.map].name !== here);
    const p = await choose(list.map((d) => d.name).concat(["Stay here"]), "CAPTAIN GLOAM: Where to? Mind the gap.");
    if (p < 0 || p >= list.length) return;
    await fadeTo(list[p].map, list[p].x, list[p].y, "up");
  };
  TB.MAR.m01 = async function () {
    await say("(Midnight. Fog rolls across the dock. A foghorn blows, low and long.)");
    await TB.moment("SP-MAR-01");
    await say("(An old airship slides out of the storm clouds. Its balloon is patched velvet. Its lamps glow red.)");
    await say("TRAILER VOICE", "IN A WORLD... where six Realms thought they were alone...");
    await say("TRAILER VOICE", "...one Echoweaver... holds a ticket... to the SEVENTH.");
    TB.moment(null);
    await say("(A gangplank drops with a THUNK. A tall, pale man in a fog-grey coat steps down.)");
    await say("CAPTAIN GLOAM", "Ticket, please. Mind the gap between the clouds.");
    await say("CAPTAIN GLOAM", "Ah. One admit. Signed by the Champion herself. You're the one, then.");
    await say("CAPTAIN GLOAM", "Bartholomew Gloam, captain of the Night Ferry. Don't worry about the pale.");
    await say("CAPTAIN GLOAM", "I'm not a ghost. I just haven't seen the sun in thirty years. Mind the gap.");
    let p = await choose(["Who was that voice?", "Is it safe up there?"]);
    await say("CAPTAIN GLOAM", p === 0 ? "That's Vincent. He narrates. You'll get used to him. I didn't." : "Safe as a sleepover. Lots of screaming. Nobody gets hurt.");
    await say("???", "Wait! WAIT! Hold the boat! Plot twist!");
    await say("(Sage sprints down the dock, hoodie flapping, and leaps the gap. They land on the deck. Barely.)");
    await say("SAGE", "Did you really think you were going up there without me? After everything?");
    await say("SAGE", "Lexa gave YOU the ticket. Fine. I gave ME a ticket. It's called jumping.");
    await say("CAPTAIN GLOAM", "Stowaway. Second one this year. Mind the gap next time.");
    await say("SAGE", "He's gonna say that every time, isn't he.");
    await say("(The Ferry lifts. The Anthology shrinks below. Lightning flashes, and for a moment the clouds look like a face.)");
    await say("SAGE", "Hey, {PLAYER}. You think he's up there? Edmund?");
    await say("SAGE", "He went up the red beam. Your grandpa looked like he wanted to jump in after him.");
    p = await choose(["We'll find him.", "I'm a little scared."]);
    await say("SAGE", p === 0 ? "Yeah. And then we'll find the owl. That's the whole movie, right?" : "Good. That means you're the main character. Side characters are never scared until it's too late.");
    await TB.moment("SP-MAR-02");
    await say("(The Ferry breaks through the clouds. A red moon hangs huge and low. Below it: islands, floating, glittering, every one a different movie set.)");
    await say("TRAILER VOICE", "THE MIDNIGHT MARQUEE. Now showing.");
    TB.moment(null);
    await say("SAGE", "...Okay. That's actually amazing. Don't tell anyone I said that.");
    TB.setFlag("MAR_ARRIVED");
    S().lastHeal = { map: "mar_pier", x: 12, y: 26 };
    await fadeTo("mar_pier", 12, 27, "up");
    await say("(The Ferry bumps against the far end of a long pier of red carpet and velvet ropes. Spotlights sweep the clouds.)");
    await say("SAGE", "The Lobby's up the pier. I can see a ticket booth glowing. Race you! ...Kidding. Walk with me. It's creepy.");
    TB.save();
  };

  // ======================================================================
  //  THE RED CARPET PIER (arrival route)
  // ======================================================================
  const NIGHT = { grass: "#3a1a2a", grass2: "#341626", path: "#a81a2a", tall: "#f4e8c0", wall: "#1a0a12", water: "#3a3048", battleBg: "night", realm: REALM, paved: true, dark: true };
  function drawFerry(px, py, t) {
    const bob = Math.sin(t * 1.5) * 4;
    TB.rr(px - 120, py + 10 + bob, T + 240, 56, 26, "#4a2a3a", "#1a0a12", 5);
    ctx.fillStyle = "rgba(160,40,60,0.85)"; ctx.beginPath(); ctx.ellipse(px + 32, py - 90 + bob, 130, 70, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,90,90," + (0.6 + Math.sin(t * 4) * 0.3) + ")"; for (const x of [-80, -10, 70, 140]) { ctx.beginPath(); ctx.arc(px + x, py + 30 + bob, 7, 0, 7); ctx.fill(); }
  }
  function drawPoster(px, py, t, txt) {
    TB.rr(px + 6, py - 40, 52, 86, 4, "#2a1a2a", "#f2c232", 3);
    ctx.fillStyle = "rgba(200,30,40," + (0.4 + Math.sin(t * 2 + px) * 0.2) + ")"; ctx.fillRect(px + 12, py - 30, 40, 50);
    TB.text(txt || "SOON", px + 32, py + 26, 12, "#f2c232", "center", 900);
  }
  function drawDrift(px, py) { ctx.fillStyle = "#fff4d0"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(px + 12 + (i % 3) * 18, py + 24 + Math.floor(i / 3) * 12, 9, 0, 7); ctx.fill(); } }
  const POSTERS = ["THE LAKE", "DOLLS", "REWIND", "AISLE 9"];
  const DRIFTS = [{ x: 4, y: 20 }, { x: 19, y: 16 }, { x: 5, y: 6 }];
  (function () {
    const W = 24, H = 30, g = G(W, H, "~");
    rect(g, 9, 1, 15, 28, "="); rect(g, 2, 4, 21, 8, "."); rect(g, 2, 16, 21, 22, ".");
    rect(g, 3, 5, 7, 7, '"'); rect(g, 16, 5, 20, 7, '"'); rect(g, 3, 17, 8, 21, '"'); rect(g, 16, 17, 21, 21, '"'); rect(g, 10, 10, 14, 13, '"');
    for (const x of [9, 15]) for (let y = 2; y < 28; y += 3) if (g[y][x] === "=") put(g, x, y, "L");
    put(g, 13, 26, "n");
    TB.MAPS.mar_pier = Object.assign({}, NIGHT, {
      name: "The Red Carpet Pier", tiles: strs(g), overlay: darkFx(0.8),
      encounters: { rate: 0.12, table: [["Campcub", 92, 94, 4], ["Napcoon", 92, 94, 4], ["Dollypop", 92, 94, 3], ["Croakle", 92, 94, 3], ["Tickit", 93, 94, 2], ["Mothlet", 92, 93, 1]] },
      signs: [{ x: 13, y: 26, text: ["THE RED CARPET PIER. Please keep your hands inside the velvet ropes.", "THE LOBBY: straight ahead. NIGHT FERRY: behind you. POPCORN: everywhere, apparently."] }],
      warps: [{ x: 12, y: 0, to: "mar_lobby", tx: 16, ty: 24, dir: "up" }, { x: 11, y: 0, to: "mar_lobby", tx: 15, ty: 24, dir: "up" }, { x: 13, y: 0, to: "mar_lobby", tx: 17, ty: 24, dir: "up" }],
      objects: [
        { x: 12, y: 28, draw: (px, py, t) => drawFerry(px, py, t), use: () => TB.MAR.board() },
        ...POSTERS.map((p, i) => ({ x: [8, 16, 8, 16][i], y: [10, 10, 24, 24][i], draw: (px, py, t) => drawPoster(px, py, t, p), use: async () => { await say("(A coming-attraction poster: " + p + ". It whispers. \"...coming soon... coming soon...\")"); } })),
        ...DRIFTS.map((d, i) => ({ x: d.x, y: d.y, cond: () => TB.flag("MAR_POPCORN_ON") && !(S().marDrift || {})[i], draw: (px, py) => drawDrift(px, py), use: () => TB.MAR.drift(i) })),
      ],
      npcs: [
        { id: "mp_velvet", x: 14, y: 25, look: L.usher, dir: "left", talk: async () => {
          await say("USHER VELVET", "Long trip? Have a sit on the velvet bench. Sit. Sit. Very plush. Your Echoes look like they need a rest.");
          TB.healParty(); setOil(Math.max(oil(), TB.flag("MAR_LANTERN") ? OIL_MAX : 0)); S().lastHeal = { map: "mar_pier", x: 12, y: 26 };
          await say("(Your Echoes sink into the velvet. They're fully rested!" + (TB.flag("MAR_LANTERN") ? " Velvet tops up your Lantern too." : "") + ")");
        } },
        { id: "mp_sage", x: 11, y: 25, look: L.sage, dir: "up", cond: () => TB.flag("MAR_ARRIVED") && !TB.flag("MAR_M01_DONE"), talk: async () => { await say("SAGE", "Popcorn drifts. Whispering posters. A red carpet over a cloud. I LOVE it here. I'm terrified."); } },
        tr({ id: "mp_scarlett", x: 10, y: 19, look: L.scream, dir: "right", trainer: { id: "mp_scarlett", name: "SCREAM QUEEN SCARLETT", sight: 3, team: () => [raw("Lakelurk", 95), raw("Cracklette", 95), raw("Dozeclaw", 96)],
          intro: ["Our eyes met in the dark! That's a jump scare! And a battle!"], winLines: ["AAAAAH! ...Sorry. Reflex. Good battle!"], prize: 2000 } }),
        tr({ id: "mp_doug", x: 14, y: 15, look: L.stunt, dir: "left", trainer: { id: "mp_doug", name: "STUNT DOUBLE DOUG", sight: 3, team: () => [raw("Revhog", 95), raw("Grizzlemask", 95), raw("Balloonatic", 96)],
          intro: ["I do the falls so the stars don't have to. Today I'm falling for YOU. In a battle way."], winLines: ["Nailed the landing. On my face. Professional."], prize: 2000 } }),
        tr({ id: "mp_baron", x: 10, y: 9, look: L.baron, dir: "right", trainer: { id: "mp_baron", name: "B-MOVIE BARON", sight: 3, team: () => [raw("Gearsqueak", 95), raw("Hauntstead", 95), raw("Grinmire", 96)],
          intro: ["Behold my budget of eleven coins and one rubber mask! MWAHAHA!"], winLines: ["Cut! Print! We'll fix it in post!"], prize: 2000 } }),
        tr({ id: "mp_poppy", x: 14, y: 4, look: L.vendor, dir: "left", trainer: { id: "mp_poppy", name: "POPCORN VENDOR POPPY", sight: 3, team: () => [raw("Jackolette", 95), raw("Ringeye", 96), raw("Spookshack", 96)],
          intro: ["Popcorn! Peanuts! Pulse-pounding battles! Two out of three are free!"], winLines: ["Okay, have a free bag. You earned it. Butter's extra. Kidding."], prize: 2050 } }),
      ],
      onEnter: async () => { TB.banner("The Red Carpet Pier"); },
    });
  })();

  // ======================================================================
  //  THE LOBBY (hub island, ten rooms)
  // ======================================================================
  const LB = {
    booth: { x: 13, y: 2, w: 7, h: 4, roof: "#c8202e", wall: "#f2c232", label: "Ticket Booth" },
    conc: { x: 3, y: 3, w: 6, h: 4, roof: "#e83a3a", wall: "#fff4d0", label: "Concessions" },
    green: { x: 24, y: 3, w: 6, h: 4, roof: "#3a7a4a", wall: "#e8d8c0", label: "The Green Room" },
    hall: { x: 3, y: 10, w: 7, h: 4, roof: "#4a2a5a", wall: "#d8c8a8", label: "Projection Hall" },
    costume: { x: 24, y: 10, w: 5, h: 4, roof: "#8a3a8a", wall: "#e8d0e8", label: "Costume Closet" },
    makeup: { x: 29, y: 10, w: 4, h: 4, roof: "#c84a8a", wall: "#f4e0ea", label: "Makeup Room" },
    props: { x: 3, y: 16, w: 7, h: 4, roof: "#6a4a2a", wall: "#c8a878", label: "Prop Warehouse" },
    screen1: { x: 21, y: 16, w: 5, h: 4, roof: "#2a2a3a", wall: "#a8a8b8", label: "Screen 1" },
    screen2: { x: 27, y: 16, w: 5, h: 4, roof: "#2a2a3a", wall: "#a8a8b8", label: "Screen 2" },
    lost: { x: 11, y: 16, w: 4, h: 3, roof: "#5a5a6a", wall: "#d8d8e0", label: "Lost and Found" },
  };
  function drawMarquee(px, py, t) {
    TB.rr(px - 150, py - 120, 364, 90, 10, "#2a1018", "#f2c232", 6);
    for (let i = 0; i < 18; i++) { ctx.fillStyle = (Math.floor(t * 4) + i) % 3 ? "#f2c232" : "#fff4d0"; ctx.beginPath(); ctx.arc(px - 138 + i * 20, py - 112, 4, 0, 7); ctx.arc(px - 138 + i * 20, py - 38, 4, 0, 7); ctx.fill(); }
    const now = TB.flag("MAR_REEL") ? "EVERYTHING" : "________";
    TB.text("NOW SHOWING: " + now, px + 32, py - 104, 18, "#fff4d0", "center", 900);
    TB.text(TB.flag("MAR_REEL") ? "COMING SOON: THE NEXT PAGE" : "COMING SOON: THE END", px + 32, py - 76, 18, "#e0303a", "center", 900);
  }
  function drawGate(px, py, t) {
    const open = TB.flag("MAR_GATE_OPEN");
    TB.rr(px - 10, py - 70, 84, 130, 14, open ? "#f2c232" : "#a88a2a", "#3a2a10", 5);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = TB.flag("MAR_STUB_" + (i + 1)) ? "#c8202e" : "#3a2a10"; ctx.fillRect(px + 4 + i * 16, py - 40, 10, 26); }
    if (open) { ctx.fillStyle = "rgba(255,240,180," + (0.3 + Math.sin(t * 3) * 0.2) + ")"; ctx.fillRect(px + 6, py, 52, 56); }
  }
  function drawRiftDoor(px, py, t) {
    if (!TB.flag("MAR_REEL")) return;
    TB.rr(px + 4, py - 60, 56, 116, 24, "#8a1a2a", "#2a0a10", 5);
    const g = ctx.createRadialGradient(px + 32, py, 4, px + 32, py, 50); g.addColorStop(0, "rgba(255,120,120," + (0.7 + Math.sin(t * 3) * 0.2) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py, 50, 0, 7); ctx.fill();
  }
  const PAGES = [{ map: "mar_lobby", x: 33, y: 22 }, { map: "mar_pier", x: 20, y: 5 }, { map: "mar_lost", x: 9, y: 2 }];
  const PROPS = [{ map: "mar_pier", x: 3, y: 16 }, { map: "mar_lobby", x: 1, y: 23 }, { map: "mar_makeup", x: 1, y: 2 }];
  const pageObj = (i) => ({ x: PAGES[i].x, y: PAGES[i].y, cond: () => TB.flag("MAR_PAGES_ON") && !(S().marPages || {})[i], draw: (px, py, t) => { ctx.fillStyle = "#e8e0c8"; ctx.save(); ctx.translate(px + 32, py + 32); ctx.rotate(Math.sin(t * 2 + i) * 0.3); ctx.fillRect(-22, -8, 44, 16); ctx.fillStyle = "#2a1a2a"; for (let k = 0; k < 4; k++) ctx.fillRect(-18 + k * 11, -5, 6, 10); ctx.restore(); }, use: () => TB.MAR.page(i) });
  const propObj = (i) => ({ x: PROPS[i].x, y: PROPS[i].y, cond: () => TB.flag("MAR_PROPS_ON") && !(S().marProps || {})[i], draw: (px, py, t) => { TB.rr(px + 16, py + 20, 32, 32, 6, ["#c8a040", "#8a8a9a", "#c84a8a"][i], "#2a1a1a", 3); }, use: () => TB.MAR.prop(i) });
  (function () {
    const W = 35, H = 26, g = G(W, H, "~");
    rect(g, 1, 1, W - 2, H - 3, "."); rect(g, 15, 1, 17, H - 1, "="); rect(g, 1, 8, W - 2, 8, "="); rect(g, 1, 14, W - 2, 14, "=");
    rect(g, 13, 22, 19, 23, "c");
    for (const [x, y] of [[11, 7], [20, 7], [11, 13], [20, 13], [2, 21], [32, 21]]) put(g, x, y, "L");
    put(g, 18, 9, "n");
    const B = LB;
    TB.MAPS.mar_lobby = Object.assign({}, NIGHT, {
      name: "The Lobby", tiles: strs(g), dark: false, grass: "#5a1a28", grass2: "#521624", path: "#c8202e",
      overlay: (cx, cy, t) => { ctx.fillStyle = "rgba(20,6,14,0.22)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      buildings: [door(B.booth, "mar_booth"), door(B.conc, "mar_conc"), door(B.green, "mar_green"), door(B.hall, "mar_hall"), door(B.costume, "mar_costume"), door(B.makeup, "mar_makeup"),
        door(B.props, "mar_props"), door(B.screen1, "mar_screen1"), door(B.screen2, "mar_screen2"), door(B.lost, "mar_lost", { x: 4, y: 5 })],
      signs: [{ x: 18, y: 9, text: ["THE LOBBY. WEST: rope bridge to Camp Blackwater. NORTH: cable car to Dreamlane Suburbs. EAST: cable car to the Carnival of Grins.", "SOUTH: the Red Carpet Pier and the Night Ferry."] }],
      warps: [
        { x: 15, y: H - 1, to: "mar_pier", tx: 11, ty: 1, dir: "down" }, { x: 16, y: H - 1, to: "mar_pier", tx: 12, ty: 1, dir: "down" }, { x: 17, y: H - 1, to: "mar_pier", tx: 13, ty: 1, dir: "down" },
        { x: 0, y: 8, to: "mar_camp", tx: 30, ty: 14, dir: "left", cond: () => !!TB.MAPS.mar_camp, blockedText: ["(The rope bridge is still being tied.)"] },
        { x: 16, y: 0, to: "mar_dreamlane", tx: 15, ty: 22, dir: "up", cond: () => !!TB.MAPS.mar_dreamlane, blockedText: ["(The cable car is still coming.)"] },
        { x: W - 1, y: 14, to: "mar_carnival", tx: 1, ty: 12, dir: "right", cond: () => !!TB.MAPS.mar_carnival, blockedText: ["(The cable car is still coming.)"] },
      ],
      objects: [
        { x: 16, y: 6, draw: (px, py, t) => drawMarquee(px, py, t) },
        { x: 21, y: 4, draw: (px, py, t) => drawGate(px, py, t), use: () => (TB.MAR.gate ? TB.MAR.gate() : say("(A gold gate shaped like a giant ticket. Four empty slots.)")) },
        { x: 9, y: 21, draw: (px, py, t) => drawRiftDoor(px, py, t), use: async () => { if (TB.flag("MAR_REEL")) return TB.STORY.riftGate(); await say("(A doorway-shaped patch of red in the air. It's sealed.)"); } },
        pageObj(0), propObj(1),
      ],
      npcs: [
        { id: "ml_sage", x: 18, y: 18, look: L.sage, dir: "left", cond: () => TB.flag("MAR_ARRIVED") && !TB.flag("MAR_M01_DONE"), talk: () => TB.MAR.matineeIntro() },
        { id: "ml_buff1", x: 20, y: 10, look: L.buff, dir: "down", talk: async () => { await say("FILM BUFF FRANK", "Rule of the Marquee: when the lights go out, DON'T say 'I'll be right back.' Nobody's ever right back."); } },
        tr({ id: "ml_buff2", x: 12, y: 11, look: L.buff, dir: "down", trainer: { id: "ml_buff2", name: "FILM BUFF FIONA", sight: 2, team: () => [raw("Tapehaunt", 96), raw("Marionix", 96), raw("Screencrawl", 96)],
          intro: ["Seen every first half up here forty times. Let's see YOUR first half."], winLines: ["Two thumbs up. Way up."], prize: 2100 } }),
        tr({ id: "ml_usher", x: 30, y: 15, look: L.usher, dir: "left", trainer: { id: "ml_usher", name: "LATE-SHIFT USHER LEO", sight: 3, team: () => [raw("Dozeclaw", 96), raw("Chainsnout", 96), raw("Hordelings", 96)],
          intro: ["The late show's the best show. And the late usher's the best battler. Probably."], winLines: ["Please exit to the left. I'm going to have a little lie down."], prize: 2100 } }),
        { id: "ml_grandpa", x: 14, y: 20, look: L.grandpa, dir: "down", cond: () => TB.flag("HUSH_HOME"), talk: async () => { await say("GRANDPA", "Sprout! The Ferry's comfy. Bartholomew lets me steer. Badly. Loaf you."); } },
      ],
      onEnter: async () => {
        TB.banner("The Lobby");
        if (TB.flag("MAR_ARRIVED") && !TB.flag("MAR_M01_DONE")) await TB.MAR.matineeIntro();
        else if (stubs() >= 1 && !TB.flag("MAR_TRAILER_SEEN")) await TB.MAR.m03();
        else if (TB.MAR.lobbyHook) await TB.MAR.lobbyHook();
      },
    });
  })();
  const lx = (b) => out(b, "mar_lobby");
  inn("mar_green", "The Green Room", L.nurse, "NURSE ENCORE", ["The Green Room! Every star rests here between scenes. Even the scary ones."], lx(LB.green), "inn");
  TB.MAPS.mar_green.npcs[0].talk = async () => {
    await say("NURSE ENCORE", "The Green Room! Every star rests here between scenes. Even the scary ones.");
    const p = await choose(["Yes, please", "No thanks"], "Rest your Echoes?");
    if (p === 0) { TB.healParty(); if (TB.flag("MAR_LANTERN")) setOil(OIL_MAX); S().lastHeal = { map: "mar_lobby", x: 27, y: 8 }; await say("NURSE ENCORE", "Fluffed, powdered, rested. And your Lantern's full. Break a leg! Not literally."); }
  };
  inn("mar_conc", "Concessions", L.vendor, "CONCESSIONS CLERK", ["Popcorn, Reel Ink, Lantern Oil. The three food groups."], lx(LB.conc), "shop", ["reelink", "lanternoil", "popcorn", "fineink", "gildedink", "grandtonic"]);
  TB.MAPS.mar_conc.npcs.push({ id: "mc_popcorn", x: 8, y: 4, look: L.vendor, dir: "left", talk: () => TB.MAR.popcornErrand() });

  room("mar_booth", { name: "Ticket Booth", w: 11, h: 8, exit: lx(LB.booth), floor: "#5a1a28", floor2: "#4a1424", wall: "#2a1018", carpet: "#f2c232",
    build: (g) => { rect(g, 2, 2, 4, 2, "T"); rect(g, 6, 2, 8, 2, "T"); put(g, 1, 1, "K"); put(g, 9, 1, "K"); },
    extra: { realm: REALM, battleBg: "night", npcs: [{ id: "mb_matinee", x: 5, y: 2, look: L.matinee, dir: "down", talk: () => TB.MAR.matinee() }] } });
  room("mar_hall", { name: "Projection Hall", w: 13, h: 9, exit: lx(LB.hall), floor: "#2a1a2a", floor2: "#221622", wall: "#1a0a12", carpet: "#8a1a2a",
    build: (g) => { rect(g, 2, 1, 10, 1, "K"); rect(g, 3, 4, 9, 4, "T"); rect(g, 3, 6, 9, 6, "T"); },
    extra: { realm: REALM, battleBg: "night", npcs: [{ id: "mh_reelkeeper", x: 6, y: 2, look: L.usher, dir: "down", talk: () => TB.MAR.pagesErrand() }] } });
  room("mar_costume", { name: "Costume Closet", w: 11, h: 8, exit: lx(LB.costume), floor: "#e8d0e8", floor2: "#dcc0dc", wall: "#5a2a5a", carpet: "#8a3a8a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); },
    extra: { realm: REALM, battleBg: "night", npcs: [tr({ id: "mx_mistress", x: 5, y: 3, look: L.costume, dir: "down", trainer: { id: "mx_mistress", name: "COSTUME MISTRESS MAUD", sight: 2, team: () => [raw("Hollowhead", 96), raw("Marionix", 96), raw("Cornstalker", 97)],
      intro: ["Every monster up here wears one of MY masks. Let's see what yours looks like under pressure."], winLines: ["Divine. Dreadful. Divinely dreadful. Take a bow."], prize: 2200 } })] } });
  room("mar_makeup", { name: "Makeup Room", w: 11, h: 8, exit: lx(LB.makeup), floor: "#f4e0ea", floor2: "#ead0dc", wall: "#5a2a3a", carpet: "#c84a8a",
    build: (g) => { rect(g, 3, 1, 9, 1, "K"); },
    extra: { realm: REALM, battleBg: "night", objects: [propObj(2)], npcs: [{ id: "mk_artist", x: 6, y: 3, look: L.tailor, dir: "down", talk: async () => { await say("MAKEUP ARTIST GIGI", "Fake cobwebs, fake scars, fake fangs. Real talent. Sit still, hon, you've got a smudge. ...It's ink. Of course it's ink."); } }] } });
  room("mar_props", { name: "Prop Warehouse", w: 13, h: 9, exit: lx(LB.props), floor: "#c8a878", floor2: "#b89868", wall: "#4a3a2a", carpet: "#6a4a2a",
    build: (g) => { rect(g, 1, 1, 3, 2, "K"); rect(g, 9, 1, 11, 2, "K"); rect(g, 1, 5, 2, 6, "K"); },
    extra: { realm: REALM, battleBg: "night", npcs: [
      { id: "mw_master", x: 6, y: 2, look: L.elder, dir: "down", talk: () => TB.MAR.propsErrand() },
      tr({ id: "mw_hand", x: 10, y: 5, look: L.challenger2, dir: "left", trainer: { id: "mw_hand", name: "PROP MASTER PERCY", sight: 2, team: () => [raw("Trapwheel", 96), raw("Puzzlecage", 97)],
        intro: ["Careful! Everything in here is fake except my Echoes!"], winLines: ["That was a real loss. I checked."], prize: 2150 } }),
    ] } });
  room("mar_lost", { name: "Lost and Found", w: 11, h: 7, exit: lx(LB.lost), floor: "#d8d8e0", floor2: "#c8c8d0", wall: "#3a3a4a", carpet: "#5a5a6a",
    build: (g) => { rect(g, 1, 1, 7, 1, "K"); },
    extra: { realm: REALM, battleBg: "night", objects: [pageObj(2)], npcs: [{ id: "mf_clerk", x: 5, y: 2, look: L.granny, dir: "down", talk: async () => {
      await say("LOST-AND-FOUND LOIS", "Forty years of lost things. One left shoe. Two hundred umbrellas. A whole lot of courage. People drop that here a lot.");
      if (!TB.flag("MAR_LOST_GIFT")) { TB.setFlag("MAR_LOST_GIFT"); TB.give("lanternoil", 2); await notice("Got 2 Lantern Oil! \"Somebody left these. Forty years ago. Still good.\""); }
    } }] } });
  // Screens 1 and 2: a short battle "feature" each
  for (const [id, b, name, team, title] of [["mar_screen1", LB.screen1, "PROJECTED HERO", () => [raw("Unstoppabear", 97), raw("Dreamslash", 97)], "TONIGHT: THE BEAR THAT KEPT COMING BACK"],
    ["mar_screen2", LB.screen2, "PROJECTED VILLAIN", () => [raw("Bigtopor", 97), raw("Broadcurse", 97)], "TONIGHT: DON'T CHANGE THE CHANNEL"]]) {
    room(id, { name: b.label, w: 13, h: 9, exit: lx(b), floor: "#2a1a2a", floor2: "#241424", wall: "#0a0a10", carpet: "#8a1a2a",
      build: (g) => { for (let y = 4; y <= 6; y += 2) rect(g, 2, y, 10, y, "T"); put(g, 6, 4, "F"); put(g, 6, 6, "F"); },
      extra: { realm: REALM, battleBg: "night",
        overlay: (cx, cy, t) => { const x = 6 * T - cx + 32, y = T - cy; ctx.fillStyle = "rgba(230,230,255," + (0.5 + Math.sin(t * 13) * 0.05) + ")"; ctx.fillRect(x - 240, y - 30, 480, 90); TB.text(title, x, y, 16, "#2a1a2a", "center", 900); },
        npcs: [{ id: id + "_feat", x: 6, y: 2, look: L.baron, dir: "down", talk: async () => {
          if (TB.flag(id.toUpperCase() + "_WON")) { await say("(The screen shows the credits. Your name is in them. Near the bottom. But it's there!)"); return; }
          await say("(The screen flickers. The " + name.toLowerCase() + " steps OUT of it, blinking in the light.)");
          const r = await TB.battle({ bg: "night", trainer: { name, look: L.baron, team: team(), winLines: ["...Roll credits."], loseLines: ["Same time tomorrow."], prize: 3000 } });
          if (r === "win") { TB.setFlag(id.toUpperCase() + "_WON"); TB.give("reelink", 3); await notice("Got 3 Reel Ink! The feature's prize."); } else if (r === "lose") await TB.whiteout();
        } }] } });
  }

  // ======================================================================
  //  STORY AND ERRANDS
  // ======================================================================
  Object.assign(TB.MAR, {
    async matineeIntro() {
      if (TB.flag("MAR_M01_DONE")) return;
      await say("(A grand movie-palace foyer sits on a cloud, all red carpet and gold rails. A ticket booth glows.)");
      await say("MISS MATINEE", "Showtime! Oh, look at you two, real live audience members!");
      await say("MISS MATINEE", "Tilly Matinee, Ticket Booth. I punch the tickets, I keep the calendar, I know every showtime.");
      await say("MISS MATINEE", "Nobody's bought a ticket in forty years. Then the seal popped. Showtime!");
      await say("MISS MATINEE", "You'll need a Lantern. It's dark up here. Dark is where the scary parts live.");
      TB.give("lantern", 1); TB.give("lanternoil", 5); TB.setFlag("MAR_LANTERN"); setOil(OIL_MAX);
      await notice("Got the LANTERN and 5 LANTERN OIL!");
      TB.give("reelink", 10);
      await say("MISS MATINEE", "And 10 Reel Ink, on the house. Our Echoes like to be written in film-ink. Showtime!");
      await say("SAGE", "What happened up here? The signs are all... blank.");
      await say("(The big marquee sign over the Lobby reads: NOW SHOWING: ________. COMING SOON: THE END.)");
      await say("MISS MATINEE", "The Projectionist. He showed up in the Tower when the seal broke.");
      await say("MISS MATINEE", "Every night his beam sweeps the islands and cuts a scene. Snip. Blank.");
      await say("MISS MATINEE", "The Camp's campfire, gone. Half the Carnival, gone. It's like he's editing us.");
      await say("SAGE", "Editing. Plot twist: I bet I know who that is.");
      await say("MISS MATINEE", "The Tower gate only opens for a full ticket. Four Ticket Stubs from four Night Masters.");
      await say("MISS MATINEE", "Scout Calloway's at Camp Blackwater. Start there. She'll teach you how to survive.");
      await say("SAGE", "I'll take the other side of the islands. I'll find out who the Night Masters are.");
      await say("SAGE", "Race you to four stubs. Loser buys the popcorn. Don't die. I mean, you can't. But don't.");
      await say("(Sage jogs off toward the cable cars.)");
      await say("TRAILER VOICE", "They split up. Which... is never a good idea.");
      await say("SAGE", "(from far away) I HEARD THAT, VINCENT.");
      await say("(Your Lantern shows how much oil it has left. It burns down on dark islands; the Green Room, Usher Velvet and Lantern Oil fill it. The Lobby's people have errands: see the Journal.)");
      TB.setFlag("MAR_M01_DONE"); TB.setFlag("MAR_POPCORN_ON"); TB.setFlag("MAR_PAGES_ON"); TB.setFlag("MAR_PROPS_ON");
      S().lastHeal = { map: "mar_lobby", x: 27, y: 8 };
      TB.save();
    },
    async matinee() {
      if (!TB.flag("MAR_M01_DONE")) return this.matineeIntro();
      if (TB.flag("MAR_SHARD") && !TB.flag("MAR_LEGEND")) {
        TB.setFlag("MAR_LEGEND");
        for (const l of ["Want the legend, sweetheart? Grab a seat. Front row. Showtime.", "When Quillion wrote the scary stories, they were too scary for anyone to finish.",
          "People read up to the dark part, the chase, the creak on the stairs... and closed the book.", "So Quillion put them up here, paused, until someone brave enough came along.",
          "All that unfinished fear piled up in one corner. It grew long arms and a hundred masks.", "That's Bogeyreign. Not evil. Just the scary part, with nowhere to go.",
          "But every scary story has one more character. The one who stays. The one who keeps the light on.", "That's Lastlight. She's been walking these islands every night, keeping one lantern lit.",
          "The Final Girl and the Boogeyman. You can't have one without the other. Showtime."]) await say("MISS MATINEE", l);
        return;
      }
      if (TB.flag("MAR_AUTOGRAPHS_ON") || stubs() >= 1) return this.autographs();
      await say("MISS MATINEE", "Four Night Masters, four Ticket Stubs, one full ticket. Camp Blackwater's west over the rope bridge. Showtime!");
    },
    // the Lobby errands: popcorn from the pier drifts, three reel pages, three lost props, three autographs
    async popcornErrand() {
      const got = Object.keys(S().marDrift || {}).length;
      if (TB.flag("MAR_POPCORN_DONE")) { await say("CONCESSIONS CLERK", "The machine's full! Pier-fresh. Don't ask what 'pier-fresh' means."); return; }
      if (got < 3) { await say("CONCESSIONS CLERK", "The popcorn machine's empty! The good stuff drifts up on the pier. Scoop me three drifts? (" + got + " / 3)"); return; }
      TB.setFlag("MAR_POPCORN_DONE"); TB.give("popcorn", 5); TB.give("lanternoil", 2);
      await say("CONCESSIONS CLERK", "Three drifts! The machine's popping! Here, five bags and some oil. Showtime, as Tilly says.");
      await notice("Got 5 Popcorn and 2 Lantern Oil!");
    },
    async drift(i) {
      const d = S().marDrift = S().marDrift || {};
      d[i] = true; await say("(You scoop up a drift of warm, buttery popcorn. " + Object.keys(d).length + " / 3 for Concessions.)");
    },
    async pagesErrand() {
      const got = Object.keys(S().marPages || {}).length;
      if (TB.flag("MAR_PAGES_DONE")) { await say("REEL KEEPER ROLAND", "The newsreel runs again! It's mostly pigeons. But it RUNS."); return; }
      if (got < 3) { await say("REEL KEEPER ROLAND", "The beam blew three pages of my newsreel right out the window. Pier, Lobby, the Lost and Found, I'd guess. (" + got + " / 3)"); return; }
      TB.setFlag("MAR_PAGES_DONE"); TB.give("gildedink", 2);
      await say("REEL KEEPER ROLAND", "All three! Spliced and spinning. Take these Gilded Inks. They were for a premiere that never happened.");
      await notice("Got 2 Gilded Ink!");
    },
    async page(i) { const d = S().marPages = S().marPages || {}; d[i] = true; TB.give("reelpage", 1); await say("(A loose strip of film flaps against your boot. A Reel Page! " + Object.keys(d).length + " / 3)"); },
    async propsErrand() {
      const got = Object.keys(S().marProps || {}).length;
      if (TB.flag("MAR_PROPS_DONE")) { await say("PROP MASTER ORSON", "Every prop on its shelf. Except the fog machine. The fog machine goes where it wants."); return; }
      if (got < 3) { await say("PROP MASTER ORSON", "Three props walked off. A brass candlestick, a rubber hand and a feather boa. One's on the pier, one in the Lobby, one in Makeup. (" + got + " / 3)"); return; }
      TB.setFlag("MAR_PROPS_DONE"); TB.give("camphotdog", 3); S().coins = (S().coins || 0) + 3000;
      await say("PROP MASTER ORSON", "All home! Here: 3,000 coins and some Campfire Hot Dogs. Props. Real hot dogs, though.");
      await notice("Got 3,000 coins and 3 Campfire Hot Dogs!");
    },
    async prop(i) { const d = S().marProps = S().marProps || {}; d[i] = true; TB.give("lostprop", 1); await say("(" + ["A brass candlestick, lying in the popcorn.", "A rubber hand, waving at nobody.", "A feather boa, draped over a mirror."][i] + " A Lost Prop! " + Object.keys(d).length + " / 3)"); },
    async autographs() {
      const who = [["MAR_STUB_1", "Scout Calloway"], ["MAR_STUB_2", "Madame Marionette"], ["MAR_STUB_3", "Professor Static"]];
      TB.setFlag("MAR_AUTOGRAPHS_ON");
      const n = who.filter(([f]) => TB.flag(f)).length;
      if (TB.flag("MAR_AUTOGRAPHS_DONE")) { await say("MISS MATINEE", "Three autographs, framed over the booth. Showtime every time I look at them!"); return; }
      if (n < 3) { await say("MISS MATINEE", "Sweetheart, when you meet Scout Calloway, Madame Marionette and Professor Static, get me their autographs? (" + n + " / 3: they sign when you earn their Stub.)"); return; }
      TB.setFlag("MAR_AUTOGRAPHS_DONE"); TB.give("masterink", 1);
      await say("MISS MATINEE", "All three! Oh, I could scream. In a good way. Here, a Master Ink. Somebody left it at the booth in the old days.");
      await notice("Got a Master Ink!");
    },
    // ---------- MAR-M03: "Coming Soon: THE END" ----------
    async m03() {
      TB.setFlag("MAR_TRAILER_SEEN");
      await say("(Midnight. The Lobby's big screen flickers on by itself. Every lamp and window on every island goes dark at once.)");
      await say("TRAILER VOICE", "IN A WORLD... where every story has an ending... one man... has decided...");
      await say("???", "That's enough, Vincent.");
      await TB.moment("SP-MAR-03");
      await say("(On the screen: a figure in a projection booth, lit from behind by a blinding beam. A long coat. A mask made of a film reel, with one empty frame for a face.)");
      await say("THE PROJECTIONIST", "Good evening, audience. Please silence your Pageturners.");
      await say("THE PROJECTIONIST", "Tonight's feature is ~~a happy ending~~ a short one. It is called THE END.");
      await say("THE PROJECTIONIST", "Every night, I cut one more scene. Soon the six Realms below will be ~~home~~ blank.");
      await say("THE PROJECTIONIST", "When the last scene is cut, the last seal falls. And what was lost comes home.");
      await say("THE PROJECTIONIST", "I see a new face in the seats. A young Echoweaver. With Wren's ~~eyes~~ stubbornness.");
      await say("THE PROJECTIONIST", "Go home, child. This is not ~~your story~~ a story for children.");
      TB.moment(null);
      await say("(The screen cuts to static. Behind the static, faint, something hoots once. The lights come back on.)");
      await say("MISS MATINEE", "...Did that screen just hoot at us?");
      const p = await choose(["That was Edmund.", "Did you hear the owl?"]);
      await say("MISS MATINEE", p === 0 ? "Edmund? The boy with the owl? I punched his ticket forty years ago!" : "I did. And I know that hoot. That's the owl from forty years ago.");
      await say("MISS MATINEE", "A boy and his owl. The owl flew in. The boy never did. The seal shut on him.");
      await say("MISS MATINEE", "I've been holding that owl's ticket stub in my drawer the whole time.");
      await say("(She slides an old, faded ticket stub under the glass. In pencil, in a kid's handwriting: HUSH + EDMUND. ADMIT TWO.)");
      TB.give("hushticket", 1);
      await notice("Got HUSH'S TICKET!");
      await say("MISS MATINEE", "That hoot came in through the Ring Road phones. That cul-de-sac has rung every midnight for forty years.");
      await say("MISS MATINEE", "I always thought it was a prank caller. The rope bridge from Dreamlane goes there. Showtime... I think?");
      TB.save();
    },
  });

  // ---------- the Journal for the Marquee ----------
  TB.MAR.journalRows = function () {
    const rows = [];
    const cnt = (k) => Object.keys(S()[k] || {}).length;
    rows.push({ label: "Ticket Stubs: " + stubs() + " / 4", sub: "Scout Calloway (Camp), Madame Marionette (Dollhouse), Professor Static (Static Video), Bonnie Graves (Deadmart)" });
    if (TB.MAR.questRows) rows.push(...TB.MAR.questRows());
    if (TB.flag("MAR_M01_DONE")) {
      rows.push({ label: (TB.flag("MAR_POPCORN_DONE") ? "✓ " : "○ ") + "Popcorn for Concessions", sub: "Scoop three drifts on the pier", right: Math.min(3, cnt("marDrift")) + " / 3", dim: TB.flag("MAR_POPCORN_DONE") });
      rows.push({ label: (TB.flag("MAR_PAGES_DONE") ? "✓ " : "○ ") + "The Projection Hall's reel pages", sub: "Pier, Lobby, Lost and Found", right: Math.min(3, cnt("marPages")) + " / 3", dim: TB.flag("MAR_PAGES_DONE") });
      rows.push({ label: (TB.flag("MAR_PROPS_DONE") ? "✓ " : "○ ") + "Lost props for the Prop Warehouse", sub: "Pier, Lobby, Makeup Room", right: Math.min(3, cnt("marProps")) + " / 3", dim: TB.flag("MAR_PROPS_DONE") });
    }
    return rows;
  };
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== REALM) return prevJournal.call(TB.SAK);
    await TB.listScene("Journal: The Midnight Marquee", TB.MAR.journalRows(), { per: 7, rh: 110, footer: "X: back" });
  };
  TB.ANT.ferry = async function () {
    if (!TB.flag("CREDITS_DONE")) return;
    await say("(The Night Ferry creaks at the dock, lanterns glowing green. The gangplank is down.)");
    return TB.MAR.board();
  };
  TB.RIFT_DEST.push({ name: "The Midnight Marquee", map: "mar_lobby", x: 9, y: 22, ok: () => TB.flag("MAR_REEL") });
})(window.TB);
