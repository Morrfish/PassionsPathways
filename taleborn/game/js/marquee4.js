// Taleborn: the Midnight Marquee part 4, and the true ending. The Ring Road Cul-de-sac (MAR-M04 "Wrong Number":
// Operator Dot, the phone booth, the Phantomcaller), the Ticket Gate and Sage's warm-up battle (MAR-M05), the
// Projection Tower (the Reel Room's ushers, the Splicing Room's cut strips, the Lens Room's sweeping beam, and the
// Booth: MAR-M06 "The Final Reel", the beam SNIPs every stat change every 3 turns), MAR-M07 "Hush" (Grandpa and
// Edmund, House 13), MAR-M08 "Lights Up" on the Tower roof (Bogeyreign's Shadow, with Lastlight's lantern), the
// two Crests and Sovereign Trials (MAR-T1 Lastlight: walk her home across the islands, then beat her before your
// oil runs out; MAR-T2 Bogeyreign: the movie changes every 3 turns), and MAR-M09 "The Last Page": with 14 Pacts,
// Quillion's Origin Trial on the hill above the village, the epilogue the player writes, and Quillion joining.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const MK = TB.MAR_KIT, REALM = MK.REALM;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo, rows } = MK.K;
  const L = TB.LOOKS;
  const sp = (n) => TB.findSpecies(n);
  const NIGHT = { grass: "#2a3a2a", grass2: "#263626", path: "#5a5a6a", tall: "#3a4a3a", wall: "#14141c", water: "#1a1a2a", battleBg: "night", realm: REALM, dark: true };
  const ed = (t) => say("THE PROJECTIONIST", t);
  const edm = (t) => say("EDMUND", t);
  const gp = (t) => say("GRANDPA", t);
  const dot = (t) => say("OPERATOR DOT", t);

  Object.assign(TB.ITEMS, {
    finalreel: { name: "The Final Reel", desc: "Every scene from the six Realms, wound back onto one reel. Not one frame lost.", key: true, price: 0 },
    midnightecho: { name: "Midnight Taleshard Echo", desc: "A small red glowing copy of the Marquee's heart story. It hums like a projector.", key: true, price: 0 },
    sunrisecrest: { name: "Sunrise Crest", desc: "Warm and glowing. It washed up on the Camp Blackwater dock at dawn. Lastlight's Crest.", key: true, price: 0 },
    everymaskcrest: { name: "Every-Mask Crest", desc: "A medallion covered in tiny masks. Something handed it out from under a bed. Bogeyreign's Crest.", key: true, price: 0 },
  });
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }
  const ready = async () => { if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return false; } return true; };
  const day = () => TB.flag("MAR_SHARD") && (S().marDay || 0) % 2 === 1;

  // ======================================================================
  //  THE RING ROAD CUL-DE-SAC
  // ======================================================================
  function drawBooth(px, py, t) {
    TB.rr(px + 8, py - 70, 48, 126, 6, "#c8202e", "#3a0a10", 4);
    ctx.fillStyle = "rgba(255,240,200,0.6)"; ctx.fillRect(px + 16, py - 56, 32, 60);
    if (!TB.flag("HUSH_CALLED") && Math.floor(t * 2) % 2) TB.text("RING", px + 32, py - 96, 16, "#f2c232", "center", 900);
  }
  const RR = [0, 1, 2, 3, 4, 5].map((i) => ({ x: [3, 9, 15, 21, 25, 13][i], y: i < 4 ? 3 : i === 4 ? 12 : 17, w: 4, h: 3, roof: ["#5a6a8a", "#8a6a5a", "#6a8a6a", "#8a5a6a", "#7a7a5a", "#1a1a1a"][i], wall: i === 5 ? "#3a3a3a" : "#e8e0d0", label: i === 5 ? "House 13" : "House " + (i + 1) }));
  (function () {
    const W = 30, H = 22, g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 3, 8, 26, 8, "="); rect(g, 3, 8, 3, 15, "="); rect(g, 26, 8, 26, 15, "="); rect(g, 3, 15, 26, 15, "="); rect(g, 0, 12, 3, 12, "=");
    rect(g, 15, 16, 15, 16, "=");
    for (const [x, y] of [[8, 11], [21, 11], [8, 19], [21, 19]]) put(g, x, y, "L");
    TB.MAPS.mar_ringroad = Object.assign({}, NIGHT, {
      name: "Ring Road Cul-de-sac", tiles: strs(g), overlay: MK.darkFx(0.9),
      encounters: null,
      buildings: RR.map((b, i) => (i === 5 ? door(b, "mar_house13", { x: 5, y: 6 }) : b)),
      warps: [{ x: 0, y: 12, to: "mar_dreamlane", tx: 32, ty: 10, dir: "left" }],
      objects: [{ x: 14, y: 11, draw: (px, py, t) => drawBooth(px, py, t), use: () => TB.MAR4.booth() }],
      npcs: [
        { id: "rr_dot", x: 10, y: 9, look: L.dot, dir: "down", talk: () => TB.MAR4.dot() },
        { id: "rr_kid", x: 20, y: 13, look: L.kid, dir: "left", talk: async () => { await say("KID ON A BIKE", "Every phone on the street rings at midnight. My mom says don't answer. My dad says don't answer. My Ringeye says ANSWER."); } },
        tr({ id: "rr_teen", x: 24, y: 10, look: L.student2, dir: "left", trainer: { id: "rr_teen", name: "BABYSITTER BREE", sight: 3, team: () => [raw("Ringeye", 96), raw("Phantomcaller", 96), raw("Dialupwing", 97)],
          intro: ["Have I checked the children? Yes. Have I battled you? Not yet!"], winLines: ["I'm going to go check the children again. And cry a bit."], prize: 2200 } }),
        tr({ id: "rr_salesman", x: 6, y: 14, look: L.baron, dir: "right", trainer: { id: "rr_salesman", name: "DOOR-TO-DOOR DESMOND", sight: 3, team: () => [raw("Mimicur", 96), raw("Splitwolf", 97), raw("Staircreep", 97)],
          intro: ["Knock knock! Who's there? A battle! A battle who? A battle RIGHT NOW!"], winLines: ["I'll... let myself out."], prize: 2200 } }),
      ],
      onEnter: async () => { TB.banner("Ring Road Cul-de-sac"); if (!TB.flag("MAR_M04_SEEN")) await TB.MAR4.m04intro(); },
    });
  })();
  room("mar_house13", { name: "House 13", w: 11, h: 8, exit: out(RR[5], "mar_ringroad"), floor: "#1a1a22", floor2: "#16161e", wall: "#0a0a0e", carpet: "#2a2a34",
    extra: { realm: REALM, battleBg: "night", dark: true,
      overlay: (cx, cy, t) => { if (!TB.flag("HUSH_HOME")) { ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); const x = TB.S.x * T - cx + 32, y = TB.S.y * T - cy + 32; const g = ctx.createRadialGradient(x, y, 10, x, y, 140); g.addColorStop(0, "rgba(255,190,90,0.35)"); g.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 140, 0, 7); ctx.fill(); } },
      objects: [{ x: 5, y: 2, use: () => TB.MAR4.house13(), draw: (px, py) => { TB.rr(px + 16, py + 24, 32, 24, 6, "#2a2a2a", "#000", 3); } }],
      onEnter: async () => { TB.banner("House 13"); if (TB.flag("MAR_M07_LOBBY") && !TB.flag("HUSH_HOME")) await TB.MAR4.house13(); } } });

  // ======================================================================
  //  THE PROJECTION TOWER (four floors)
  // ======================================================================
  const TOWER = { floor: "#2a1a22", floor2: "#24161e", wall: "#120a10", carpet: "#8a1a2a" };
  // the Reel Room: giant reels and two ushers
  (function () {
    const W = 15, H = 11, g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    put(g, 7, H - 1, "c"); put(g, 7, 0, "c");
    for (const [x, y] of [[2, 2], [3, 2], [11, 2], [12, 2], [2, 7], [12, 7], [5, 5], [9, 5]]) put(g, x, y, "K");
    TB.MAPS.mar_reelroom = Object.assign({ name: "The Reel Room", indoor: true, tiles: strs(g), realm: REALM, battleBg: "night" }, TOWER, {
      overlay: (cx, cy, t) => { for (const [x, y] of [[2.5, 2], [11.5, 2]]) { ctx.strokeStyle = "#8a7a6a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x * T - cx + 32, y * T - cy + 32, 56, t, t + 5); ctx.stroke(); } },
      warps: [{ x: 7, y: H - 1, to: "mar_lobby", tx: 21, ty: 6, dir: "down" }, { x: 7, y: 0, to: "mar_splice", tx: 7, ty: 13, dir: "up", cond: () => beat("tw_ned") && beat("tw_fern"), blockedText: ["(The ushers' velvet rope is across the stairs.)"] }],
      npcs: [
        tr({ id: "tw_ned", x: 6, y: 3, look: L.usher, dir: "down", trainer: { id: "tw_ned", name: "USHER NED", sight: 3, team: () => [raw("Gearsqueak", 97), raw("Porcelurk", 98)],
          intro: ["Please remain seated. The feature is ~~about to begin~~ already ending. Sorry. He makes us say that."], winLines: ["Please exit to your left. Actually, go up. He's up. Good luck. Really."], prize: 2500 } }),
        tr({ id: "tw_fern", x: 8, y: 3, look: L.usher, dir: "down", trainer: { id: "tw_fern", name: "USHER FERN", sight: 3, team: () => [raw("Dozeclaw", 97), raw("Spookshack", 98), raw("Revhog", 98)],
          intro: ["No flash photography! No talking! No... beating the boss! ...That's new. He added that one."], winLines: ["I took this job for the free popcorn. There is no free popcorn."], prize: 2500 } }),
      ],
      onEnter: async () => { TB.banner("The Projection Tower: The Reel Room"); },
    });
  })();
  // the Splicing Room: a floor of film strips; the cut ones are blank and only show up in Lantern light
  const CUTS = [[3, 11], [4, 11], [9, 11], [10, 11], [6, 9], [7, 9], [11, 9], [2, 7], [3, 7], [8, 7], [9, 7], [5, 5], [6, 5], [10, 5], [11, 5], [3, 3], [8, 3], [9, 3]];
  (function () {
    const W = 15, H = 15, g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    put(g, 7, H - 1, "c"); put(g, 7, 0, "c");
    TB.MAPS.mar_splice = Object.assign({ name: "The Splicing Room", indoor: true, tiles: strs(g), realm: REALM, battleBg: "night" }, TOWER, {
      overlay: (cx, cy, t) => {
        const lit = TB.flag("MAR_LANTERN") && MK.oil() > 0;
        ctx.fillStyle = "rgba(60,40,30,0.25)"; for (let y = 1; y < 14; y += 2) ctx.fillRect(T - cx, y * T - cy + 22, 13 * T, 20);
        if (lit) for (const [x, y] of CUTS) { ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x * T - cx + 4, y * T - cy + 4, T - 8, T - 8); }
        if (!lit) { ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); }
      },
      warps: [{ x: 7, y: H - 1, to: "mar_reelroom", tx: 7, ty: 1, dir: "down" }, { x: 7, y: 0, to: "mar_lens", tx: 7, ty: 11, dir: "up" }],
      triggers: CUTS.map(([x, y]) => ({ x, y, run: async () => {
        await say("(The strip under your foot is blank. It was cut! You drop through... onto a soft pile of old tickets in the Reel Room.)");
        if (!(TB.flag("MAR_LANTERN") && MK.oil() > 0)) await say("(It's too dark to see which strips are cut. Your Lantern would show them.)");
        await fadeTo("mar_reelroom", 7, 2, "up");
      } })),
      onEnter: async () => { TB.banner("The Splicing Room"); },
    });
  })();
  // the Lens Room: a beam sweeps across the middle; it sends you back if it touches you
  const beamX = () => 1 + ((Math.sin((TB.world.time || 0) * 0.9) + 1) / 2) * 12;
  (function () {
    const W = 15, H = 13, g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "W"); rect(g, 0, 0, 0, H - 1, "W"); rect(g, W - 1, 0, W - 1, H - 1, "W"); rect(g, 0, H - 1, W - 1, H - 1, "W");
    put(g, 7, H - 1, "c"); put(g, 7, 0, "c");
    for (const x of [2, 5, 9, 12]) put(g, x, 8, "K");
    for (const x of [3, 7, 11]) put(g, x, 4, "K");
    TB.MAPS.mar_lens = Object.assign({ name: "The Lens Room", indoor: true, tiles: strs(g), realm: REALM, battleBg: "night" }, TOWER, {
      overlay: (cx, cy, t) => {
        const bx = beamX() * T - cx + 32;
        const g2 = ctx.createLinearGradient(bx - 60, 0, bx + 60, 0); g2.addColorStop(0, "rgba(255,250,220,0)"); g2.addColorStop(0.5, "rgba(255,250,220,0.55)"); g2.addColorStop(1, "rgba(255,250,220,0)");
        ctx.fillStyle = g2; ctx.fillRect(bx - 60, 5 * T - cy, 120, 3 * T);
        TB.rr(6 * T - cx, T - cy - 20, 3 * T, 60, 30, "#6a8aa8", "#1a2a3a", 5);
      },
      warps: [{ x: 7, y: H - 1, to: "mar_splice", tx: 7, ty: 1, dir: "down" }, { x: 7, y: 0, to: "mar_booth2", tx: 7, ty: 10, dir: "up" }],
      triggers: [5, 6, 7].map((y) => ({ x: 1, y, w: 13, h: 1, run: async () => {
        if (Math.abs(beamX() - TB.S.x) > 1.2) return;
        await say("(The beam sweeps over you. \"CUT!\" A loud clapperboard snap. You're back at the start of the room.)");
        await fadeTo("mar_lens", 7, 11, "up");
      } })),
      npcs: [{ id: "tw_hint", x: 1, y: 10, look: L.usher, dir: "right", talk: async () => { await say("USHER PRUDENCE", "Wait behind the lens frames until the beam sweeps past, then go. It doesn't hurt. It's just very rude."); } }],
      onEnter: async () => { TB.banner("The Lens Room"); },
    });
  })();
  // the Booth (and the ladder to the roof)
  room("mar_booth2", { name: "The Booth", w: 15, h: 12, exit: { map: "mar_lens", x: 7, y: 1 }, floor: "#1a1016", floor2: "#160c12", wall: "#0a0608", carpet: "#8a1a2a",
    build: (g) => { rect(g, 6, 2, 8, 3, "K"); put(g, 1, 1, "K"); put(g, 13, 1, "K"); put(g, 7, 0, "c"); },
    extra: { realm: REALM, battleBg: "night",
      overlay: (cx, cy, t) => { if (TB.flag("MAR_REEL") && !TB.flag("MAR_T2_SHOW")) return; ctx.fillStyle = "rgba(255,250,220," + (0.25 + Math.sin(t * 9) * 0.03) + ")"; ctx.beginPath(); ctx.moveTo(7 * T - cx + 32, 3 * T - cy); ctx.lineTo(-40, -40); ctx.lineTo(TB.W / TB.ZOOM * 0.4, -40); ctx.fill(); },
      warps: [{ x: 7, y: 11, to: "mar_lens", tx: 7, ty: 1, dir: "down" }, { x: 7, y: 0, to: "mar_roof", tx: 7, ty: 9, dir: "up", cond: () => TB.flag("HUSH_HOME"), blockedText: ["(A hatch to the roof. Something on the other side is holding it shut.)"] }],
      npcs: [
        { id: "tb_projectionist", x: 7, y: 5, look: L.edmund, dir: "down", cond: () => !TB.flag("MAR_REEL"), talk: () => TB.MAR4.projectionist() },
        { id: "tb_edmund", x: 9, y: 5, look: L.edmund, dir: "down", cond: () => TB.flag("HUSH_HOME"), talk: () => TB.MAR4.edmund() },
      ],
      onEnter: async () => { TB.banner("The Booth"); } } });
  // the roof
  (function () {
    const W = 15, H = 11, g = G(W, H, "x");
    rect(g, 1, 1, W - 2, H - 2, "F"); put(g, 7, H - 1, "c");
    TB.MAPS.mar_roof = { name: "The Tower Roof", indoor: true, tiles: strs(g), floor: "#3a2a32", floor2: "#34262e", wall: "#1a1016", carpet: "#8a1a2a", realm: REALM, battleBg: "night",
      overlay: (cx, cy, t) => {
        if (TB.flag("MAR_SHARD")) { ctx.fillStyle = "rgba(255,200,140,0.18)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); return; }
        ctx.fillStyle = "rgba(200,20,30,0.85)"; ctx.beginPath(); ctx.arc(TB.W / TB.ZOOM - 140, 90, 70, 0, 7); ctx.fill();
        const x = 7 * T - cx + 32, y = 3 * T - cy; ctx.fillStyle = "rgba(220,30,40," + (0.6 + Math.sin(t * 3) * 0.3) + ")"; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 30); ctx.lineTo(x - 16, y); ctx.fill();
      },
      warps: [{ x: 7, y: H - 1, to: "mar_booth2", tx: 7, ty: 1, dir: "down" }],
      objects: [{ x: 7, y: 3, use: () => TB.MAR4.roof() }],
      npcs: [{ id: "tr_lastlight", x: 11, y: 4, look: L.scream, dir: "left", cond: () => !TB.flag("MAR_SHARD"), drawFn: (px, py, t) => drawLastlight(px, py, t), talk: () => TB.MAR4.roof() }],
      onEnter: async () => { TB.banner("The Tower Roof"); if (TB.flag("HUSH_HOME") && !TB.flag("MAR_SHARD")) await TB.MAR4.roof(); },
    };
  })();
  function drawLastlight(px, py, t) {
    TB.rr(px + 14, py - 6, 36, 56, 14, "#c8a878", "#3a2a1a", 3);
    ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 24, py - 6); ctx.lineTo(px + 14, py - 34); ctx.moveTo(px + 40, py - 6); ctx.lineTo(px + 50, py - 34); ctx.stroke();
    const g = ctx.createRadialGradient(px + 50, py - 30, 3, px + 50, py - 30, 40); g.addColorStop(0, "rgba(255,210,120,0.9)"); g.addColorStop(1, "rgba(255,210,120,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 50, py - 30, 40, 0, 7); ctx.fill();
  }

  // ======================================================================
  //  STORY
  // ======================================================================
  TB.MAR.gate = async function () {
    if (TB.flag("MAR_GATE_OPEN")) { await fadeTo("mar_reelroom", 7, 9, "up"); return; }
    if (MK.stubs() < 4) { await say("(A gold gate shaped like a giant ticket. Four slots. " + MK.stubs() + " of them hold a Ticket Stub.)"); return; }
    if (!TB.flag("HUSH_CALLED")) { await say("(Four Stubs. The gate hums... and waits. Somewhere, a phone is ringing. Miss Matinee mentioned the Ring Road.)"); return; }
    return TB.MAR4.m05();
  };
  TB.MAR.lobbyHook = async function () { if (TB.flag("EDMUND_FREE") && !TB.flag("MAR_M07_LOBBY")) await TB.MAR4.m07lobby(); };

  TB.MAR4 = {
    // ---------- MAR-M04: "Wrong Number" ----------
    async m04intro() {
      TB.setFlag("MAR_M04_SEEN");
      await say("(A circle of identical quiet houses. Porch lights. Sprinklers ticking. In the middle, a phone booth. Every house has a phone ringing.)");
      await say("(RING. RING. RING. All at once. Then silence.)");
      await say("TRAILER VOICE", "The phone was ringing... from INSIDE the cul-de-sac.");
      await dot("Number please! ...Oh! A caller! A real live caller!");
      await say("(An old woman with a headset and a giant beehive hairdo waves from behind a switchboard on a porch. Cords everywhere.)");
    },
    async dot() {
      if (TB.flag("HUSH_HOME")) { await dot("Forty years, and that's the first call on this street I'm glad I connected."); return; }
      if (TB.flag("HUSH_CALLED")) { await dot("If that Unknown Caller rings, you answer, you hear me? Owls love a phone call."); return; }
      await dot("Dot. Operator. I connect the calls on Ring Road. Number please!");
      await dot("You want to know about the midnight calls. Everybody does. Nobody ever answers them.");
      await dot("Rule of the cul-de-sac, hon: never answer the phone at midnight. It's always the scary voice.");
      const p = await choose(["I'm answering it.", "What if it's not scary?"]);
      await dot(p === 0 ? "Oh, you're the brave one. The brave one usually gets the best scene." : "...Nobody ever asked that. Huh. I'll patch you through.");
      await dot("The booth's in the middle of the circle. Wait for midnight. ...It's always midnight up here, hon.");
      TB.setFlag("MAR_DOT_TALKED");
    },
    async booth() {
      if (TB.flag("HUSH_CALLED")) { await say("(The phone booth. The receiver is warm, like someone just hung up.)"); return; }
      if (!TB.flag("MAR_DOT_TALKED")) { await say("(The phone in the booth rings and rings. Operator Dot is waving at you from her porch.)"); return; }
      await say("(Midnight. The phone in the booth rings. You step in and pick up.)");
      await say("THE PHONE", "...");
      await say("THE PHONE", "...hoo.");
      await say("THE PHONE", "Hoo. Hoo-hoo. Hoo.");
      const p = await choose(["\"Hush? Is that you?\"", "Hoot back."]);
      await say("THE PHONE", p === 0 ? "HOO! Hoo-hoo-hoo! (It sounds excited. Then scared.)" : "...hoo? (A pause.) HOO!");
      await say("(A deep, slow breathing comes on the line, over the hoots. The phone cord turns cold.)");
      await say("???", "...What's your favorite spooky story, little Echoweaver?");
      await say("???", "Mine is the one where nobody ever comes. Where the owl waits, and waits.");
      await say("???", "The owl is MINE. The Editor is MINE. The dark is mine. Hang up.");
      await say("(The line goes dead. Every porch light on Ring Road goes out. Something bursts out of the phone booth's shadow!)");
      const m = TB.makeMon(sp("Phantomcaller"), 97);
      const r = await TB.battle(Object.assign({ wild: m, bg: "night" }, MK.marBattleOpts(m)));
      if (r === "lose") { await TB.whiteout(); return; }
      await say("(The porch lights flicker back on.)");
      await dot("Hon. Hon! Are you okay? That second voice. I've heard that one before. Forty years ago.");
      await dot("The owl's been calling from somewhere up the line. The line runs to one place.");
      await say("(She points up. The phone wires run from every house, all the way up, to the Projection Tower.)");
      await dot("The Tower. That owl's been calling for help from the top of the Tower. Every night. And nobody ever picked up.");
      await dot("I'll put that line on your Pageturner. If it rings, you answer, you hear me?");
      TB.setFlag("HUSH_CALLED"); TB.give("lanternoil", 3);
      await notice("Your Pageturner added: UNKNOWN CALLER. (And Dot slips you 3 Lantern Oil.)");
      TB.save();
    },
    // ---------- MAR-M05: "The Ticket Gate" ----------
    async m05() {
      await say("(Behind the Ticket Booth, a gold gate shaped like a giant ticket. You slot in the four Stubs. CHUNK. CHUNK. CHUNK. CHUNK.)");
      await say("(The gate glows. Before it opens, Sage steps in front of it.)");
      const s = (t) => say("SAGE", t);
      if (!TB.flag("MAR_SAGE_TALKED")) {
        await s("Four stubs. Wow. I got two. Then I got lost in the corn maze for, like, a day.");
        await s("So. Popcorn's on me. But before you go up there...");
        await s("Remember the last time we went up against Edmund? It took both of us, and we barely won.");
        await s("This time it's just you. And I'm not letting my best friend go up there without one last warm-up.");
        await s("Not a rival battle. A 'you've got this' battle. A training montage. Plot twist: I'm the montage.");
        const p = await choose(["Let's go.", "You just want to battle."]);
        await s(p === 0 ? "That's my favorite main character!" : "...Okay, also that. Yes. Both things.");
        TB.setFlag("MAR_SAGE_TALKED");
      }
      const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup";
      let warned = false;
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: "SAGE", look: L.sage, team: [raw("Lakelurk", 97), raw("Ringeye", 97), raw("Hordelings", 97), raw("Cracklette", 98), raw("Gourdghast", 98), mon(st, 99)], prize: 6000,
          winLines: ["Yeah. Yep. You've got this. Totally got this. I'm gonna go cry a tiny bit."], loseLines: ["Okay, see, THIS is why you warm up! Heal up and go get 'em."] },
        onTurn: async (B) => { if (!warned && TB.CREATURES[B.foe().species].name === "Cracklette") { warned = true; await s("Don't look at me like that. She's mad at me. I'm working on it."); } } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      await s("Hey. When you find him... Edmund. Don't just beat him.");
      await s("Everybody thinks the villain's the villain. But mostly they're just somebody who got lost.");
      await s("Took me a whole Interlude to figure that out about ME.");
      await say("(The gate swings open. A spiral staircase climbs into the clouds, lit by the Tower's beam.)");
      await s("I'll guard the gate. If anything with a mask comes down those stairs, it has to get past me.");
      await say("TRAILER VOICE", "And so... our hero... climbed the stairs... ALONE.");
      await s("Not alone, Vincent. Their Echoes are with them. Read the room.");
      TB.setFlag("MAR_GATE_OPEN"); TB.healParty(); MK.setOil(MK.OIL_MAX);
      TB.save();
    },
    // ---------- MAR-M06: "The Final Reel" ----------
    async projectionist() {
      if (!(await ready())) return;
      if (!TB.flag("MAR_M06_TALKED")) {
        await TB.moment("SP-MAR-09");
        await say("(The Booth. Round, dark, enormous. A giant projector clatters in the middle, its beam shooting out of a window and down through the clouds to the six Realms. Film reels spin on the walls.)");
        await say("(The Projectionist stands beside it, splicing film with a giant red pen. His mask is a film reel with one empty frame.)");
        TB.moment(null);
        await ed("You came. Of course you came. Wren never listened either.");
        await ed("Do you know what this is? Every scene in the six Realms. On film.");
        await ed("I cut them, one by one. Sakuraden's festivals. Capeworth's rooftops. Your village's ~~bakery~~ ...");
        await say("(He pauses. His pen hovers over a frame of film. In the frame: the Rise & Shine bakery. A boy and a younger Wren, laughing.)");
        await ed("...the bakery. I cut the bakery. I must. The voice says I must.");
        const p = await choose(["You don't have to listen to it.", "Grandpa misses you.", "Hush is calling you."]);
        await ed(["You don't hear it. It's in the dark. It's always in the dark.", "Wren ~~misses me~~ forgot me. He made bread. He made a family. He moved on.", "...Don't. Don't you dare. I have heard nothing for forty years."][p]);
        await ed("When the last frame is cut, the seal is gone. Every story up here goes free.");
        await ed("And Hush comes home. That was the deal. That was ~~the deal~~ ...was it the deal?");
        await say("(A shadow peels away from the wall behind him. Long arms. No face. It rests one hand on his shoulder. His mask flickers.)");
        await say("BOGEYREIGN", "Yes. That was the deal. Finish the reel, Edmund.");
        await ed("Yes. Yes. Finish the reel. ~~Please help me~~ Please leave.");
        await ed("Then I'll cut you too, young Echoweaver. Places, everyone. Quiet on the set.");
        TB.setFlag("MAR_M06_TALKED");
      } else await ed("Back again. ~~Good.~~ Pity. Places, everyone.");
      await say("(Every 3 turns, the projector's beam SNIPS the scene: every stat change on both sides resets.)");
      let warned = false, half = false;
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: "THE PROJECTIONIST", look: L.edmund, team: [raw("Phantomcaller", 98), raw("Dreamslash", 98), raw("Bigtopor", 99), raw("Sawtusk", 99), raw("Slumberfiend", 99), raw("Assimilatrix", 100)], prize: 20000,
          lastLine: "It copies whatever it faces. So do I. I copied the dark until I became it.", winLines: ["..."], loseLines: ["Cut. Go home. Rest. And don't come back. ~~Please come back.~~"] },
        hud: (B) => "SNIP IN  " + (3 - ((B.turn || 0) % 3)),
        onTurn: async (B) => {
          if ((B.turn || 0) % 3 === 0) { B.meStages = { atk: 0, def: 0 }; B.foeStages = { atk: 0, def: 0 }; B.flash.me = 0.4; await say("(SNIP! A white flash. Every stat change on the field is cut.)"); }
          if (!half && B.foeIdx === 5 && B.foe().hp < B.foe().maxhp / 2) { half = true; await ed("~~I can't stop~~ I won't stop. ~~I can't~~ ...Wren?"); }
        } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      await say("(The projector sputters. The beam flickers and goes out. The film snaps and flutters to the floor.)");
      await say("(The Projectionist drops to his knees. The film-reel mask cracks down the middle.)");
      await say("BOGEYREIGN", "Get up. Get UP, Editor. You are mine. The owl is mine. The dark is—");
      const q = await choose(["Hold up the Lantern.", "Hold up Hush's Ticket."]);
      await say(q === 0 ? "(The light fills the Booth. Bogeyreign hisses and shrinks back into the corners.)" : "(The old ticket glows in the Lantern light. \"HUSH + EDMUND. ADMIT TWO.\" Bogeyreign flinches away from it.)");
      await TB.moment("SP-MAR-10");
      await say("(The shadow lets go of his shoulder. The mask falls in two pieces and turns into a plain blank sketch on the floor.)");
      await say("(Underneath: an old man. Tired eyes. Grey stubble. He looks at his own hands like he's never seen them.)");
      TB.moment(null);
      await edm("Oh. Oh, no.");
      await edm("I can... think. It's quiet. It hasn't been quiet in forty years.");
      await edm("What did I do? The Realms. Your village. The children's Echoes. I...");
      const w = await choose(["It's okay. It's over.", "You can fix it."]);
      await edm(w === 0 ? "It is not okay. But... thank you for saying it." : "Fix it. Yes. Ink fixes a sketch. Maybe it fixes an old fool.");
      await edm("It whispered to me every night. 'Erase them, and the owl comes back.'");
      await edm("I wanted to believe it so badly that I stopped listening to anything else.");
      await say("(Bogeyreign's laugh echoes from somewhere above. The shadow slides up through a hatch in the ceiling, toward the Tower roof.)");
      await say("BOGEYREIGN", "(far away) You have the old man. I have the owl. And the Taleshard. Sleep well, Echoweaver.");
      await edm("Hush. It has Hush. It always had Hush. I don't know where it keeps her. Somewhere dark.");
      await say("(Your Pageturner buzzes. GRANDPA WREN is calling.)");
      await gp("Sprout? Sprout, the beam went out! The whole sky lit up gold down here!");
      await gp("Are you okay? Is he... Is Edmund...?");
      await say("(Edmund stares at the Pageturner. His hand shakes.)");
      await edm("...Wren?");
      await say("(Silence on the line. A long one.)");
      await gp("Eddie. Stay right there. I'm getting on that boat. I don't care how old I am.");
      await gp("Sprout, don't let him run off. He always runs off. Loaf you. Bye.");
      TB.give("finalreel", 1); TB.give("masterink", 1); S().coins = (S().coins || 0) + 20000;
      TB.setFlag("MAR_REEL"); TB.setFlag("EDMUND_FREE");
      await notice("Got THE FINAL REEL! (And a Master Ink and 20,000 coins.)");
      await edm("I never threw a single frame away. I couldn't. Every one of them was somebody's favorite story.");
      await edm("Take it back down. Every cut scene grows back. And meet me in the Lobby. I... think I have a visitor coming.");
      await say("(The Lobby's Rift Door is open: the Marquee is on the Rift Gate now.)");
      TB.save();
    },
    // ---------- MAR-M07: "Hush" ----------
    async m07lobby() {
      TB.setFlag("MAR_M07_LOBBY");
      await say("(The Night Ferry docks. Captain Gloam lowers the gangplank. A short, round old man in a flour-dusted apron comes down it, very fast for his age.)");
      await say("CAPTAIN GLOAM", "Mind the ga—");
      await gp("I'll mind it when I'm dead, Bartholomew! Where is he?");
      await say("CAPTAIN GLOAM", "...Nobody's called me Bartholomew in years.");
      await say("(Edmund stands by the Ticket Booth. He doesn't move. Grandpa stops three steps away.)");
      await gp("...Eddie.");
      await edm("Wren. You got old.");
      await gp("You got old FIRST. You're a whole three months older. I never let you forget it.");
      await edm("Wren, I'm sorry. The village. The bakery. Your grandchild. I...");
      await gp("Hush now. Ha. Hush. Bad choice of word.");
      await gp("I'm the one who's sorry. I watched that seal shut, and I watched you stand there.");
      await gp("And then I went home and made bread. And I told myself you'd move on. I never came looking.");
      await gp("Forty years, Eddie. I should've climbed into the clouds after you.");
      await edm("You'd have needed a very tall ladder.");
      await gp("I'd have baked one.");
      await TB.moment("SP-MAR-11");
      await say("(They both laugh. Then Grandpa hugs him, flour and all. Edmund's arms hang there a moment. Then he hugs back.)");
      TB.moment(null);
      await say("TRAILER VOICE", "...");
      await say("MISS MATINEE", "Vincent, are you crying?");
      await say("TRAILER VOICE", "IN A WORLD... where... two old friends... (sniff) ...give me a minute.");
      await gp("Right. Enough dough-y eyes. Sprout, where's the owl?");
      const p = await choose(["She's been calling from the phones.", "Show them Hush's Ticket."]);
      if (p === 0) await gp("Course she has. Hush always did love a ringing phone.");
      else await edm("Admit two. I wrote that. I was nine. I spelled 'admit' with three t's the first time.");
      await edm("Bogeyreign keeps her somewhere dark. The phones lead up to the Tower, but she's not in the Booth.");
      await dot("(on the Pageturner) Hon? Hon, the Ring Road line is ringing. It's not midnight. It's NEVER rung before midnight.");
      await dot("(on the Pageturner) It's coming from House 13. That house has been dark for forty years.");
      await edm("Of course. The darkest house. The one I'd never go into.");
      await gp("Eddie. You went into the Old Caves of Hollowmere with nothing but a candle stub when we were twelve.");
      await edm("And I screamed the whole time.");
      await gp("And you went IN. That's the bit that counts. Sprout, lead the way. House 13, Ring Road.");
      TB.save();
    },
    async house13() {
      if (TB.flag("HUSH_HOME")) { await say("(An old rotary phone. It's quiet now. It sounds like a phone that's happy to be quiet.)"); return; }
      if (!TB.flag("MAR_M07_LOBBY")) { await say("(A dark, empty room. A phone sits in the middle, very still. You get the feeling it's waiting for someone else.)"); return; }
      await say("TRAILER VOICE", "They went into the dark house. Together. Which, for once... was the right call.");
      await say("(Inside: total darkness. The Lantern makes a small circle of light. Shadows lean in from the edges. Something breathes.)");
      await say("BOGEYREIGN", "Leave, Editor. You don't want this. You never wanted to SEE her again. You wanted to stay sad.");
      await say("BOGEYREIGN", "Sad men are easy. Sad men listen to the dark.");
      const p = await choose(["\"Don't listen to it, Edmund.\"", "Hand Edmund the Lantern."]);
      await say(p === 0 ? "EDMUND: ...No. I've listened enough." : "(Edmund takes it. His hands shake. Grandpa puts one floury hand over his.)");
      await say("(The Lantern's flame gets bigger. Then bigger. Grandpa and you put your hands on it too.)");
      await edm("Hush? Hush, it's me. It's Eddie. I'm sorry I took so long.");
      await edm("I'm sorry I got lost. I'm here now. I came into the dark. I came in.");
      await say("(The light fills the room. Bogeyreign pulls back like a curtain, up and out through the ceiling.)");
      await TB.moment("SP-MAR-12");
      await say("(In the middle of the empty room sits an old rotary phone. Next to it, holding the receiver in one claw, is a small owl chick with a long drooping white ghost-face and a curly phone-cord tail. A Dialhoot. She hasn't grown a day.)");
      await say("HUSH", "...");
      await say("HUSH", "...hoo?");
      await edm("Hi, Hush.");
      await say("(Hush drops the phone. She flies straight into Edmund's chest so hard he sits down on the floor. She hoots and hoots and hoots.)");
      await say("HUSH", "HOO! HOO-HOO-HOO! HOO!");
      await edm("I know. I know. I'm here. I'm so sorry. I'm here.");
      TB.moment(null);
      await gp("She waited. Forty years by a phone. Calling every night.");
      await gp("And you know what, Eddie? Her story's not sad. It's a story about somebody who never stopped calling.");
      await edm("And somebody who finally picked up.");
      await edm("Thank you. You answered her. Nobody else ever answered.");
      await say("(Hush hops over to you, looks up, and taps the Pageturner with her beak. Then she hoots once, softly.)");
      await gp("That's an owl thank-you, sprout. Highest honor there is. Higher than a medal. About as high as a soufflé.");
      await say("(All the porch lights on Ring Road come on at once. Every phone rings one time, together, like a cheer.)");
      await dot("Forty years, and that's the first call on this street I'm glad I connected.");
      TB.setFlag("HUSH_HOME");
      await say("(Later, at the Lobby. Edmund sits on the edge of the Ferry dock with Hush on his shoulder. Grandpa sits next to him.)");
      await edm("I'll go down to every Realm. I'll say sorry to every Admin I dragged into this. Every Master. Every kid.");
      await edm("And I'll restore everything with my own pen. It's red. It can write as well as it crosses out.");
      await gp("And then you're coming to the bakery. Every Sunday. You owe me forty years of breakfasts.");
      await edm("That's a lot of toast.");
      await gp("I'll start the oven now.");
      await edm("{PLAYER}. Bogeyreign still has the Midnight Taleshard, on the roof of the Tower. The hatch above the Booth is open now.");
      await edm("It's not just a monster. It's every story up here that got stuck in the scary part. It's tired.");
      await edm("And it's not alone up there. There's a light on that roof. There always has been. I never looked at it.");
      TB.save();
    },
    async edmund() {
      if (TB.flag("TRUE_END_DONE")) { await edm("I restore one scene a day now. With a red pen that writes instead of crosses out. Hush says hello. Hush says hello a lot."); return; }
      if (TB.flag("MAR_SHARD") && !TB.flag("PACT_BOGEYREIGN") && !TB.flag("MAR_BOGEY_TIP")) {
        TB.setFlag("MAR_BOGEY_TIP");
        await edm("Where does the Boogeyman live? Under the bed. Every child knows that.");
        await edm("The Big House on Dreamlane has the biggest bed up here. Go at midnight. With your Lantern off.");
        return;
      }
      if (TB.flag("MAR_SHARD") && TB.flag("PACT_LASTLIGHT") && TB.flag("PACT_BOGEYREIGN")) { await edm("Two Sovereigns walking side by side. The light and the scary part. That's every good story, isn't it."); return; }
      if (S().bag.everymaskcrest && !TB.flag("PACT_BOGEYREIGN")) return this.bogeyTrial();
      await edm("I restore one scene a day now. Hush keeps stealing my pen.");
    },
    // ---------- MAR-M08: "Lights Up" ----------
    async roof() {
      if (TB.flag("MAR_SHARD")) { await say("(The Tower roof in the sunrise. Bogeyreign sits under a long shadow at the edge, resting.)"); return; }
      if (!(await ready())) return;
      if (!TB.flag("MAR_M08_TALKED")) {
        await TB.moment("SP-MAR-13");
        await say("(The roof of the Projection Tower. Wind. The red moon is enormous here. In the middle, floating above a pedestal, a blood-moon-red crystal: the Midnight Taleshard. Bogeyreign is wrapped around it.)");
        await say("(On the far edge of the roof, a lantern glows. Beside it stands a brave doe-like creature with the lantern hanging from its antlers, in a torn jacket, eyes fierce: Lastlight.)");
        TB.moment(null);
        await say("TRAILER VOICE", "IN A WORLD... where every scary story has a monster... there is also... the one who survives.");
        await say("(Lastlight steps forward. The lantern swings. Bogeyreign flinches. She looks at you, then at the Lantern in your hand. The two flames flicker in time.)");
        const b = (t) => say("BOGEYREIGN", t);
        await b("Stay back, Final Girl. You've been stuck up here with me since the first night.");
        await b("Every movie stopped in the middle. In the dark. In the chase. You never got your sunrise.");
        await b("And I never got to go away. A monster's supposed to go away at the end. Did you know that?");
        await b("The lights come on, the kids go to sleep, and the monster rests. I never got to rest.");
        await b("Forty years I whispered to that old man. 'Erase it all.' If there are no stories, there's no scary part.");
        const p = await choose(["Stories aren't scary forever.", "We finished some of them."]);
        await b(p === 0 ? "These are. They stop at the worst moment. Every one." : "...The campfire. The tea party. The hair clip. The checkout. I felt them end.");
        await say("(Bogeyreign's mask changes: a goalie mask, a doll face, a clown grin, a ghost face, faster and faster.)");
        await b("It felt... like falling asleep.");
        const q = await choose(["Then let us finish the rest.", "Give back the Taleshard and rest."]);
        await say(q === 0 ? "(Lastlight's lantern blazes up.)" : "(Lastlight steps beside you.)");
        await b("You want it? Then survive me. Every monster gets one last scare.");
        TB.setFlag("MAR_M08_TALKED");
      }
      await say("(Lastlight fights beside you: at the start of each of your turns her lantern heals your Echo a little and clears its Fear.)");
      const r = await TB.battle({ bg: "night", noWhiteout: true,
        trainer: { name: "BOGEYREIGN'S SHADOW", look: L.baron, team: [raw("Shriekmask", 99), raw("Hollowhead", 99), raw("Leatherhide", 99), raw("Thingamajig", 100), raw("Poltermanor", 100)], prize: 0,
          winLines: ["...You survived. You actually survived the night."], loseLines: ["The night goes on. Come back with more light."] },
        onTurn: async (B) => { if (B.me.hp > 0 && B.me.hp < B.me.maxhp) { B.me.hp = Math.min(B.me.maxhp, B.me.hp + Math.floor(B.me.maxhp * 0.1)); } B.meStages.atk = Math.max(0, B.meStages.atk); B.meStages.def = Math.max(0, B.meStages.def); } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      await TB.moment("SP-MAR-14");
      await say("(The sun rises over the edge of the clouds for the first time in the Marquee's history. Pink and gold light spills across the islands.)");
      await say("(Bogeyreign shrinks back from the light, but doesn't vanish. It sits down on the roof's edge, under a long shadow, and lets go of the Taleshard.)");
      TB.moment(null);
      await say("BOGEYREIGN", "Sunrise. So this is what it looks like.");
      await say("(The Midnight Taleshard floats to you.)");
      TB.give("midnightecho", 1); TB.setFlag("MAR_SHARD"); S().shards = (S().shards || 0) + 1; S().marDay = 1;
      await notice("Got the MIDNIGHT TALESHARD!");
      await edm("(climbing onto the roof, Hush on his shoulder) It's... it's daytime. Up here. I didn't know that was allowed.");
      await edm("{PLAYER}, the Taleshard isn't a key to a prison. It never was. It's the Marquee's heart.");
      await edm("Quillion didn't seal these stories to punish them. It sealed them because nobody was brave enough to finish them yet.");
      await edm("Now somebody is.");
      await say("(Lastlight walks to the pedestal and lowers her antlers. The lantern swings, and a medallion glints in its light, then fades.)");
      await edm("She's asking you to walk with her. All night, across every island, until the sun comes up again.");
      await edm("And Bogeyreign... it'll want one last show. A real one. Every movie, every rule.");
      await edm("That's what Pacts are for. Lights up, Echoweaver.");
      await say("(Your Pageturner rings. SCOUT CALLOWAY: \"Something washed up on the camp dock. It's glowing. It's warm. I think it's for you.\")");
      await say("(The Marquee now has days and nights: each time you rest in the Green Room, the islands switch between a golden matinee and the spooky night.)");
      TB.save();
    },
    // ---------- MAR-T1: "Until Sunrise" (Lastlight) ----------
    async sunriseCrest() {
      if (!TB.flag("MAR_SHARD") || S().bag.sunrisecrest || TB.flag("PACT_LASTLIGHT")) return false;
      TB.give("sunrisecrest", 1);
      await say("(At the end of the dock, warm and glowing: a round medallion like a tiny rising sun.)");
      await notice("Got the SUNRISE CREST!");
      return true;
    },
    async lastlight() {
      if (TB.flag("PACT_LASTLIGHT")) return;
      if (!S().bag.sunrisecrest) return;
      if (day()) { await say("(The dock at matinee time. Lastlight only walks at night. Rest in the Green Room until dark.)"); return; }
      if (!(await ready())) return;
      await say("(Midnight. Camp Blackwater dock. Lastlight stands at the end, her antler-lantern glowing.)");
      await say("SCOUT CALLOWAY", "Every Final Girl story starts at a camp. Figures she'd wait here.");
      await say("SCOUT CALLOWAY", "She wants you to walk her home. Every island. Don't let her light go out.");
      const p = await choose(["Walk her home", "Not tonight"]);
      if (p !== 0) return;
      await say("TRAILER VOICE", "Islands. One night. One light. And... a LOT of masks.");
      let light = 6;
      const legs = [
        ["mar_dreamlane", 21, 13, "(Dreamlane: a Nightmaroon steps out of a door in the sky. Lastlight doesn't run. She waits for you.)", "Nightmaroon"],
        ["mar_carnival", 15, 10, "(The Carnival: the ferris wheel lights blink out one by one. Lastlight stops under the last one still lit.)", "Grinmire"],
        ["mar_static", 20, 10, "(Static Video: every TV turns to snow. Something crawls toward the static, very slowly.)", "Screencrawl"],
        ["mar_farm", 12, 11, "(The Farmhouse: in the corn, scarecrows turn their heads. Lastlight lowers her antlers, then walks on.)", "Cornstalker"],
      ];
      for (const [map, x, y, line, chaser] of legs) {
        await fadeTo(map, x, y, "up");
        await say(line);
        const q = await choose(["Shine your Lantern on the chaser", "Battle it", "Refill her lantern at a lamp"]);
        if (q === 0) { if (MK.oil() > 0) { MK.setOil(MK.oil() - 1); await say("(Your Lantern blazes. The " + chaser + " backs off into the dark.)"); } else { await say("(Your Lantern is out! The " + chaser + " reaches her lantern. It gutters.)"); light -= 3; } }
        if (q === 1) { const m = TB.makeMon(sp(chaser), 97); const r = await TB.battle(Object.assign({ wild: m, bg: "night" }, MK.marBattleOpts(m))); if (r === "lose") { await TB.whiteout(); return; } }
        if (q === 2) { light = Math.min(6, light + 2); await say("(You find a lit lamp and tip its flame into her lantern. It burns brighter. But the chaser gets close.)"); light -= 2; }
        light -= 1;
        if (light <= 0) { await say("(Lastlight's light goes out. She stands very still in the dark, waiting. She'll be back at the dock tomorrow night.)"); await fadeTo("mar_camp", 6, 20, "up"); return; }
        await say("(Lastlight's lantern: " + "●".repeat(light) + "○".repeat(Math.max(0, 6 - light)) + ")");
      }
      await fadeTo("mar_lobby", 16, 18, "up");
      await say("(The Lobby. The sky turns pink. Lastlight stops on the red carpet and turns to face you.)");
      await say("MISS MATINEE", "Sunrise, sweetheart! You made it! Now the last scene. It's always the last scene.");
      await say("(Lastlight's lantern flares. Your Lantern's oil goes into the battle HUD and starts to drain: one a turn, fifteen turns. Win before it runs out.)");
      const r = await TB.battle({ wild: TB.makeMon(sp("Lastlight"), 100), sovereign: true, bg: "night", noWhiteout: true, sovereignIntro: "Lastlight, the Final Girl, raises her lantern!",
        hud: (B) => "LANTERN OIL  " + Math.max(0, 15 - (B.turn || 0)) + " / 15",
        dmgMod: (B, mine, dmg) => (mine ? dmg : Math.floor(dmg * (1 + Math.min(0.4, (B.turn || 0) * 0.03)))),
        onTurn: async (B) => {
          const t = B.turn || 0;
          if (!B.halfSaid && B.foe().hp < B.foe().maxhp / 2) { B.halfSaid = true; await say("(She doesn't fall. She plants her hooves. She looks at you like: \"Is that all?\")"); }
          if (t >= 15) { await say("(Your Lantern goes out. The screen goes dark.)"); B.forceEnd = "run"; }
        } });
      TB.healParty();
      if (r !== "win") { await say("(The light goes out. Lastlight is still standing, waiting. She'll be at the dock tomorrow night.)"); return; }
      await TB.moment("SP-MAR-15");
      await say("(Lastlight bows her antlers. Her lantern and yours glow with one flame. A Pact is written in gold across the Lorebook page.)");
      TB.moment(null);
      TB.setFlag("PACT_LASTLIGHT");
      await pact("Lastlight", 100);
      await say("SCOUT CALLOWAY", "(on the Pageturner) You walked the Final Girl home. Kid, that makes you one too. Final Echoweaver.");
      TB.save();
    },
    // ---------- MAR-T2: "Every Mask" (Bogeyreign) ----------
    async underBed() {
      if (!TB.flag("MAR_SHARD") || TB.flag("PACT_BOGEYREIGN") || S().bag.everymaskcrest) { await say("(A bed the size of a boat. Under it: dust bunnies. Big ones.)"); return; }
      if (day()) { await say("(A bed the size of a boat, in the afternoon light. Nothing's under it. Not at this time of day.)"); return; }
      await say("(A bed the size of a boat. Something under it breathes, very slowly.)");
      const p = await choose(["Turn off your Lantern", "Keep it lit"]);
      if (p !== 0) { await say("(The breathing stops. Whatever it is, it won't come out while the light's on.)"); return; }
      await say("(Darkness. Then a long arm slides out from under the bed, slowly, holding a medallion covered in tiny masks.)");
      await say("BOGEYREIGN", "(from under the bed) One last show. The Booth. Midnight. Bring snacks.");
      TB.give("everymaskcrest", 1);
      await notice("Got the EVERY-MASK CREST! (Talk to Edmund in the Booth.)");
    },
    async bogeyTrial() {
      if (!(await ready())) return;
      if (day()) { await edm("It only does night shows. Rest in the Green Room until dark, then come back."); return; }
      await say("(The Booth. Midnight. Edmund is threading a reel into the projector. Hush sits on top of it.)");
      await edm("It asked me to run the projector. One last time. A good show, this time. Ready?");
      const p = await choose(["Roll it", "Not yet"]);
      if (p !== 0) return;
      await say("(Edmund flips the switch. The beam fills the Booth, and the room becomes a movie.)");
      await say("TRAILER VOICE", "IN A WORLD... of every scary story ever paused... ONE monster... gets ONE last scene.");
      await say("BOGEYREIGN", "Survive the whole feature. Every reel. Then I'll rest. And I'll go with you.");
      await say("(The movie changes every 3 turns: the Lake (fog: your hits are weaker), the Dream (a nightmare nibbles your Echo each turn), the Carnival (popping balloons sting both sides), the TV (static: only Volt hits land clean).)");
      const MOV = ["The Lake", "The Dream", "The Carnival", "The TV"];
      const LINES = ["You never see what's under the water. That's the scary part.", "Sleep tight. Or don't. I'll be waiting either way.", "Everybody loves a balloon. Pop.", "Don't change the channel. You can't."];
      const movie = (B) => Math.floor((B.turn || 0) / 3) % 4;
      let last = -1;
      const r = await TB.battle({ wild: TB.makeMon(sp("Bogeyreign"), 100), sovereign: true, bg: "night", noWhiteout: true, sovereignIntro: "Bogeyreign, the Boogeyman, wears every mask at once!",
        hud: (B) => "NOW SHOWING: " + MOV[movie(B)] + "   next reel in " + (3 - ((B.turn || 0) % 3)),
        dmgMod: (B, mine, dmg) => {
          const mv = movie(B);
          if (!mine) return dmg;
          if (mv === 0) return dmg * (B.lastMyType === "Tide" ? 1.2 : 0.85);
          if (mv === 1) return dmg * (B.lastMyType === "Mind" ? 1.2 : 1);
          if (mv === 3) return dmg * (B.lastMyType === "Volt" ? 1.25 : 0.8);
          return dmg;
        },
        onTurn: async (B) => {
          const mv = movie(B);
          if (mv !== last) { last = mv; await say("(The reel changes: " + MOV[mv].toUpperCase() + ". Bogeyreign's mask changes to match.)"); await say("BOGEYREIGN", LINES[mv]); }
          if (mv === 1 && B.me.hp > 0) { B.me.hp = Math.max(1, B.me.hp - Math.floor(B.me.maxhp / 12)); await say("(A nightmare nibbles at " + TB.monName(B.me) + ".)"); }
          if (mv === 2) { const who = Math.random() < 0.5 ? B.me : B.foe(); if (who.hp > 1) { who.hp = Math.max(1, who.hp - Math.floor(who.maxhp / 16)); await say("(POP! A balloon bursts right next to " + TB.monName(who) + "! It's all shaken up.)"); } }
        } });
      TB.healParty();
      if (r !== "win") { await say("BOGEYREIGN", "The night isn't over. Come back tomorrow. I'll save your seat."); return; }
      await say("BOGEYREIGN", "...Roll credits.");
      await TB.moment("SP-MAR-16");
      await say("(The projector beam softens to a warm light. Bogeyreign's mask stops changing. Underneath is just a plain, tired, shadowy face. It looks almost like it's smiling.)");
      TB.moment(null);
      await say("BOGEYREIGN", "Every monster needs a story where it gets to rest. And a kid who isn't afraid to turn off the light.");
      await say("BOGEYREIGN", "I'll come with you. I'll be the scary part. And then, at the end, I'll let the lights come on.");
      await edm("...That was the best show this Booth ever ran.");
      await say("(The Pact is written across the Lorebook in black ink that shimmers like a hundred masks.)");
      TB.setFlag("PACT_BOGEYREIGN");
      await pact("Bogeyreign", 100);
      TB.save();
    },
  };

  // the Camp dock gives the Sunrise Crest and starts Lastlight's walk; the Green Room flips day and night
  const prevDock = TB.MAR2.dock;
  TB.MAR2.dock = async function () {
    if (TB.flag("MAR_SHARD") && !TB.flag("PACT_LASTLIGHT")) { if (await TB.MAR4.sunriseCrest()) return; return TB.MAR4.lastlight(); }
    return prevDock.apply(this, arguments);
  };
  {
    const k = TB.MAPS.mar_green.npcs[0], prevTalk = k.talk;
    k.talk = async function () { await prevTalk.apply(this, arguments); if (TB.flag("MAR_SHARD")) { S().marDay = (S().marDay || 0) + 1; await say(day() ? "(You doze. When you wake, it's the golden matinee: daytime on the islands.)" : "(You doze. When you wake, it's night again on the islands.)"); } };
  }

  // ======================================================================
  //  MAR-M09: "The Last Page" (the true ending)
  // ======================================================================
  const trueReady = () => (S().pacts || 0) >= 14 && TB.flag("HUSH_HOME") && TB.flag("MAR_SHARD") && !TB.flag("TRUE_END_DONE");
  const vEnter = TB.MAPS.village.onEnter;
  TB.MAPS.village.onEnter = async function () {
    if (vEnter) await vEnter.apply(this, arguments);
    if (trueReady() && !TB.flag("TRUE_END_CALLED")) { TB.setFlag("TRUE_END_CALLED"); await say("(The Lorebook in your bag is glowing like an oven.)"); await gp("(on the Pageturner) Sprout, the Lorebook's lit up like an oven. Come up the hill above the village. Everyone's here."); }
  };
  TB.MAPS.village.npcs.push({ id: "te_grandpa", x: 17, y: 2, look: L.grandpa, dir: "down", cond: () => trueReady(), talk: () => TB.MAR4.lastPage() });
  const vOverlay = TB.MAPS.village.overlay;
  TB.MAPS.village.overlay = function () { if (vOverlay) vOverlay.apply(this, arguments); if (S().teNight) { ctx.fillStyle = "rgba(14,18,52,0.45)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } };

  TB.MAR4.lastPage = async function () {
    if (!(await ready())) return;
    S().teNight = 1;
    const prof = (t) => say("PROFESSOR", t), sage = (t) => say("SAGE", t), lexa = (t) => say("LEXA", t), q = (t) => say("QUILLION", t), v = (t) => say("TRAILER VOICE", t);
    await TB.moment("SP-MAR-17");
    await say("(Night. The hill above Prologue Village. Everyone is here: Grandpa, Edmund with Hush on his shoulder, Professor Inkwell, Sage, Lexa. A picnic blanket. A basket of Grandpa's rolls.)");
    TB.moment(null);
    await prof("Fourteen Pacts! Fourteen! Do you know how many Echoweavers have done that?");
    await prof("Footnote! None! The answer is none! I checked every book. I asked the shelves.");
    await sage("She really did ask the shelves. They said 'no comment.'");
    await gp("This is the spot, Eddie. Remember? Forty years ago. Right here.");
    await edm("I remember. We had cold cocoa and one sleeping bag between us.");
    await gp("And YOU hogged it.");
    await edm("I absolutely did.");
    await say("(The Lorebook in your bag starts to glow. It floats out by itself and falls open. It flips past every tab, every Echo, every Realm... to the very last page.)");
    await say("(The last page is blank. Then a line of ink appears on it, as if someone invisible is writing. Then another. Then the ink rises off the page.)");
    await v("IN A WORLD... where every story... began with ONE...");
    await lexa("...Who is that voice?");
    await sage("That's Vincent. He came down on the Ferry. He wanted to narrate this one.");
    await TB.moment("SP-MAR-18");
    await say("(The ink swirls into a great feathered serpent-bird made of book pages and ink, with a giant quill for a crest and seven coloured tail feathers. It coils above the hill, huge and gentle, under the stars.)");
    TB.moment(null);
    await q("...");
    await q("So. You are the one who read all the way to the end.");
    await q("I am Quillion. I wrote the first stories. And I left the last page blank.");
    await q("I sealed the scary stories because no one was brave enough to finish them.");
    await q("I should have trusted you all more. Stories are braver than their writers think.");
    await q("Edmund. I am sorry. The seal took your friend. I did not know she was there.");
    await edm("...She waited. And I didn't. We both had a lot of growing up to do.");
    await say("HUSH", "Hoo.");
    await q("Fourteen Sovereigns walk with you. Every Realm's best and worst, side by side.");
    await q("Now, one last Trial. Every rule of every story, all at once. Show me you know them all.");
    const c = await choose(["\"Let's write it.\"", "\"Can I eat a roll first?\""]);
    if (c === 1) { await gp("That's my sprout! Here. Rye not?"); TB.healParty(); await say("(You eat a roll. Your whole team is fully rested.)"); await q("...Then pick up your pen."); }
    else await q("Then pick up your pen, Echoweaver.");
    await say("(Every 2 turns, one Realm's rule switches on: Sakuraden's Comeback, Capeworth's Alignment, Toonvale's Outline, Pantheos's Offering, Respawn Reach's Extra Life, Hollowmere's Evidence, the Marquee's Survive the Night.)");
    const RULES = ["Sakuraden: Comeback (hits from an Echo under 25% HP are much stronger)", "Capeworth: Alignment (Cape and Radiant hits crack Quillion's Defense)", "Toonvale: Outline (your outline erases a little each turn; keep attacking)",
      "Pantheos: Offering (an offering restores your Echo a little each turn)", "Respawn Reach: Extra Life (the first Echo of yours to faint gets back up)", "Hollowmere: Evidence (Quillion is blurry; your hits are weaker)", "The Midnight Marquee: Survive the Night (lights out: your Attack drops)"];
    const order = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    const rule = (B) => order[Math.floor((B.turn || 0) / 2) % 7];
    let lastRule = -1, life = true, half = false;
    let r = "lose";
    for (let tries = 0; tries < 3 && r !== "win"; tries++) {
      r = await TB.battle({ wild: TB.makeMon(sp("Quillion"), 100), sovereign: true, bg: "sky", noWhiteout: true, sovereignIntro: "Quillion, the Origin, uncoils across the stars!",
        hud: (B) => "RULE: " + RULES[rule(B)].split(" (")[0],
        dmgMod: (B, mine, dmg) => {
          const k = rule(B);
          if (!mine) return dmg;
          if (k === 0 && B.me.hp < B.me.maxhp / 4) return dmg * 1.6;
          if (k === 1 && (B.lastMyType === "Cape" || B.lastMyType === "Radiant")) return dmg * 1.3;
          if (k === 5) return dmg * 0.75;
          return dmg;
        },
        onTurn: async (B) => {
          const k = rule(B);
          if (k !== lastRule) { lastRule = k; await say("(" + RULES[k] + ")"); if (k === 6) { B.meStages.atk = Math.max(-6, B.meStages.atk - 1); } }
          if (k === 2 && B.me.hp > 1) B.me.hp = Math.max(1, B.me.hp - Math.floor(B.me.maxhp * 0.05));
          if (k === 3 && B.me.hp > 0) B.me.hp = Math.min(B.me.maxhp, B.me.hp + Math.floor(B.me.maxhp * 0.08));
          if (!half && B.foe().hp < B.foe().maxhp / 2) { half = true; await q("Yes. YES. This is what a story is. Everything at once, and you, holding on."); }
        },
        revive: (B) => false,
        spare: (B, m) => { if (life && rule(B) === 4) { life = false; return true; } return false; } });
      if (r !== "win") { await q("The pen is still in your hand. Begin again. Every great story has a second draft."); TB.healParty(); if (r === "run") break; }
    }
    if (r !== "win") { S().teNight = 0; await say("(Quillion coils back into the Lorebook's last page. It glows, patient. Talk to Grandpa on the hill when you're ready.)"); return; }
    await q("...Beautiful.");
    await say("(Quillion coils down until its great inky head rests in front of you. The Lorebook floats between you, open to the last page. A quill made of light appears in your hand.)");
    await q("I wrote the beginning. You walked the middle. Now write the end.");
    await q("Not for me. For them. Every story deserves an epilogue.");
    // the epilogue: each choice plays a short scene
    await q("First. The old baker and the man in the white suit. What happens to them?");
    const a = await choose(["They bake bread together every Sunday.", "They go on one more adventure."]);
    S().epi = { elders: a === 0 ? "A" : "B" };
    if (a === 0) {
      await say("(The Rise & Shine bakery, morning. Grandpa kneads dough. Edmund, in an apron over his white suit, burns the toast. Hush sits on the cash register and hoots every time the bell rings.)");
      await gp("Eddie, that's charcoal."); await edm("It's toast with a strong point of view."); await gp("Forty years and you still can't make toast. Some things never change. Thank goodness.");
    } else {
      await say("(The hill, dawn. Grandpa and Edmund in old Echoweaver coats, packs on their backs, Hush on Edmund's hat.)");
      await gp("One more Realm, Eddie. Just the two of us. Like old times."); await edm("Like old times. But this time, I'll carry the sleeping bag.");
      await gp("And the bakery?"); await edm("Your grandchild's friend has a sister who's very good at keeping things in order.");
      await gp("Lexa? Running my bakery? She'll alphabetize the muffins. ...Perfect.");
    }
    await edm("I'm going to visit every Admin. Kage, Null, Smudge, Oblivia, Undo, Shush. Say sorry properly.");
    await edm("Shush is afraid of the dark. I'm going to bring him a Lantern. I know exactly how he feels.");
    await q("Next. The rival. The one who thought their story was boring.");
    const b = await choose(["Sage becomes a Night Master.", "Sage writes their own Lorebook."]);
    S().epi.sage = b === 0 ? "C" : "D";
    if (b === 0) {
      await say("(The Lobby. A new sign by the Ticket Booth: NIGHT MASTER SAGE: THE PLOT TWIST STUB.)");
      await sage("Plot twist! Miss Matinee says the Marquee needs a fifth Night Master. Guess who.");
      await sage("I'm gonna teach kids the rules. Never split up. Stay in the light. And your story's not boring.");
      await sage("That last one's not a horror rule. It's MY rule.");
    } else {
      await say("(The Library-Lab. Sage holds a brand-new Lorebook. On its cover, in pen: SAGE'S STORY. VOLUME ONE.)");
      await sage("The Professor says I can write my own. Every Realm I go to, I write it down. My way.");
      await sage("Lexa's gonna be in chapter one. You're gonna be in every chapter. Obviously.");
      await sage("It's not boring. It's mine.");
    }
    await lexa("Sage. ...I'm proud of you.");
    await sage("...Can you say that again? Slower? Into the Pageturner? I want to make it my ringtone.");
    await lexa("No.");
    await say("(She smiles. A real one. Sage stares at it like it's a rare Echo.)");
    await lexa("I saw that red light once and closed the curtains. You two climbed right into it.");
    await lexa("I've been the Champion so long I forgot it's allowed to be scared. Thank you both for reminding me.");
    await lexa("Rematch at the Anthology, Sage. Whenever you're ready. I won't go easy. That's how I say I love you.");
    await q("And the Professor. The one who found you a starter and lost a page.");
    const e = await choose(["The Professor makes a new map of all seven Realms.", "The Professor finally organizes her shelves."]);
    S().epi.prof = e === 0 ? "E" : "F";
    if (e === 0) {
      await say("(The Library-Lab. The Index Page, restored, glows on the wall. The Professor adds a seventh corner to it with a fresh quill.)");
      await prof("There! Seven Realms! The first complete map since... ever! Footnote! FOOTNOTE!");
      await prof("I'm putting your name in the corner. Small. Well. Medium. Fine, big.");
    } else {
      await say("(The Library-Lab. Every shelf is perfectly sorted. The Professor stands in the middle, looking lost.)");
      await prof("It's perfect. I can't find anything. I hate it.");
      await say("(She pulls one book out and puts it back crooked. She sighs, happy.)");
      await prof("Better. Footnote: a library should look like somebody loves it.");
    }
    await q("And the seventh Realm? The stories that were too scary to finish?");
    await choose(["Every scary story gets its ending."]);
    await TB.moment("SP-MAR-19");
    await say("(The Marquee islands at sunrise. At Camp Blackwater, the masked bear roasts a perfect marshmallow at last. At Dollhouse Manor, Madame Marionette plays tea party on the floor with her dolls.)");
    await say("(At Static Video, Professor Static watches a second half and cries. At Deadmart, the horde holds a grand opening. On the Tower roof, Lastlight's lantern catches the first light of the sun, and Bogeyreign, in its shadow, finally sits down to rest.)");
    TB.moment(null);
    await v("And every story... that was too scary to finish... got its ending.");
    await v("Not because the scary part went away. Because somebody stayed for the end.");
    await q("One more. The last line. Yours.");
    const LINES = ["And the story kept going.", "Every story leaves an echo.", "And then we had breakfast.", "Plot twist: it's not over."];
    const l = await choose(LINES, "Write the last line:");
    S().lastLine = LINES[Math.max(0, l)];
    await say("(The words glow on the page. Quillion reads them out loud.)");
    await q("\"" + S().lastLine + "\"");
    await q("...Yes. That is a good ending. The best endings are only the start of the next page.");
    await q("Every story leaves an echo. You have left the loudest one of all.");
    await q("May I come with you? I have written for a very long time. I would like to read for a while.");
    const j = await choose(["\"Of course.\"", "\"Only if you help with homework.\""]);
    if (j === 1) await q("...I wrote the alphabet. I believe I can manage.");
    await say("(Quillion shrinks down, pages folding, into a size that fits on your shoulder. Then it slips into the Lorebook.)");
    TB.setFlag("QUILLION_JOINED");
    await pact("Quillion", 100);
    S().pacts = Math.max(14, (S().pacts || 0) - 1); // Quillion isn't a Sovereign Pact
    await gp("Well. My grandchild just befriended the author of everything.");
    await gp("I'm so proud I could burst like an overproofed loaf.");
    await edm("You'd say that about anything.");
    await gp("I would NOT. I'd only say it about the important things. And sourdough.");
    await say("(Hush hops onto your head, then {STARTER} leaps up beside it, and everyone laughs. Sage pulls out the Pageturner for a picture. Lexa almost smiles. Then she does.)");
    await sage("Everybody say 'plot twist!'");
    await say("EVERYONE", "PLOT TWIST!");
    await TB.moment("SP-MAR-20", "flash");
    await say("(Flash. The picture becomes the last page of the Lorebook.)");
    TB.moment(null);
    await v("THE END.");
    await v("...?");
    await gp("It's never the end, Vincent. It's just a fresh loaf. Goodnight, sprout.");
    TB.setFlag("TRUE_END_DONE");
    try { localStorage.setItem("taleborn_seven_realms", "2"); } catch (err) { /* private window */ }
    S().teNight = 0;
    if (TB.ANT && TB.ANT.rollCredits) await TB.ANT.rollCredits();
    await fadeTo("bakery", 7, 5, "down");
    await say("(You wake up in your bed above the bakery. Grandpa is calling from downstairs.)");
    await gp("Breakfast! Eddie burned the toast again!");
    TB.save();
  };

  // ---------- the Journal ----------
  const prevRows = TB.MAR.questRows;
  TB.MAR.questRows = function () {
    const out2 = prevRows ? prevRows() : [];
    const main = [];
    if (MK.stubs() >= 1 && !TB.flag("MAR_TRAILER_SEEN")) main.push({ label: "○ Coming Soon: THE END", sub: "Something's playing in the Lobby" });
    else if (TB.flag("MAR_TRAILER_SEEN") && !TB.flag("HUSH_CALLED")) main.push({ label: "○ Wrong Number", sub: "The Ring Road Cul-de-sac, past Dreamlane" });
    else if (TB.flag("HUSH_CALLED") && !TB.flag("MAR_GATE_OPEN")) main.push({ label: "○ The Ticket Gate", sub: "Four Ticket Stubs, behind the Ticket Booth" });
    else if (TB.flag("MAR_GATE_OPEN") && !TB.flag("MAR_REEL")) main.push({ label: "○ The Final Reel", sub: "Climb the Projection Tower to the Booth" });
    else if (TB.flag("MAR_REEL") && !TB.flag("HUSH_HOME")) main.push({ label: "○ Hush", sub: TB.flag("MAR_M07_LOBBY") ? "House 13, Ring Road" : "Back to the Lobby" });
    else if (TB.flag("HUSH_HOME") && !TB.flag("MAR_SHARD")) main.push({ label: "○ Lights Up", sub: "The Tower roof, above the Booth" });
    else if (TB.flag("MAR_SHARD")) {
      if (!TB.flag("PACT_LASTLIGHT")) main.push({ label: "○ Until Sunrise", sub: "Lastlight waits at the Camp Blackwater dock at night" });
      if (!TB.flag("PACT_BOGEYREIGN")) main.push({ label: "○ Every Mask", sub: S().bag.everymaskcrest ? "Edmund runs the projector in the Booth" : "Ask Edmund where the Boogeyman lives" });
      if (!TB.flag("TRUE_END_DONE")) main.push({ label: "○ The Last Page", sub: "Sovereign Pacts: " + (S().pacts || 0) + " / 14", right: (S().pacts || 0) + " / 14" });
    }
    return main.concat(out2);
  };
})(window.TB);
