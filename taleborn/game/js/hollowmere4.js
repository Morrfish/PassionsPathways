// Taleborn: Hollowmere part 4 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Dive Bell and Old Morrow, the sunken town (HOL-M06 "The Town Beneath the Loch": the Drowned Market, the
// Dream Hall, Shush in the dark, Sanguinar and Cthaloth, the Mystery Taleshard comes home), Shush as the Night
// Guide, Barrow's Rest and Frostpeak (the legend by the campfire), the Midnight Masquerade (HOL-S07, the Crest of
// the Count), the Bell Tower's five bells (the Crest of the Deep) and both Sovereign Trials (HOL-T1 Sanguinar
// "Before the Sun Comes Up", HOL-T2 Cthaloth "The Dream Is Very Large").
// Story source: story/07_HOLLOWMERE.md (HOL-M06, HOL-S07, HOL-T1, HOL-T2, the legend, HOL-N lines).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const HK = TB.HOL_KIT;
  const K = HK.K, PINE = HK.PINE, FOG = HK.FOG;
  const { sp, mon, raw, G, rect, put, strs, beat, tr, room, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    barrow: { shirt: "#7a5a3a", hair: "#f0f0f0", beard: "#ffffff", pants: "#4a3a2a" },
  });
  Object.assign(TB.ITEMS, {
    mysteryecho: { name: "Mystery Taleshard Echo", desc: "A small dark-blue copy of Hollowmere's heart story, with fog swirling inside. Pebblox collect these.", key: true, price: 0 },
    countcrest: { name: "Crest of the Count", desc: "A silver crest shaped like a bat with its wings folded like a cape. Cool to the touch.", key: true, price: 0 },
    deepcrest: { name: "Crest of the Deep", desc: "A dark green stone carved with a tentacle curled around an eye. It has a slow heartbeat.", key: true, price: 0 },
    masqmask: { name: "Masquerade Mask", desc: "Your mask from the Countess's first Masquerade in a century. A keepsake.", key: true, price: 0 },
  });
  const shush = (t) => say("SHUSH", t);
  const fogg = (t) => say("FOGG", t);
  const vesper = (t) => say("VESPER", t);
  const barrow = (t) => say("OLD MAN BARROW", t);
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }
  const seals4 = () => ["HOL_SEAL_1", "HOL_SEAL_2", "HOL_SEAL_3", "HOL_SEAL_4"].every((f) => TB.flag(f));

  function drawBell(px, py, t, rung) {
    ctx.fillStyle = rung ? "#5a8a6a" : "#3a5a4a"; ctx.strokeStyle = "#1a2a20"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px + 6, py + 40); ctx.quadraticCurveTo(px + 4, py - 30, px + 32, py - 30); ctx.quadraticCurveTo(px + 60, py - 30, px + 58, py + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (rung) { ctx.strokeStyle = "rgba(200,240,220," + (0.4 + 0.3 * Math.sin(t * 4)) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + 32, py + 10, 46 + Math.sin(t * 4) * 4, 0, 7); ctx.stroke(); }
  }
  function drawFire(px, py, t) {
    ctx.fillStyle = "#5a3a1a"; ctx.fillRect(px + 8, py + 40, 48, 10);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = ["#ff8a2a", "#ffc23a", "#ff5a2a"][i]; ctx.beginPath(); ctx.ellipse(px + 32 + (i - 1) * 10, py + 30 - Math.abs(Math.sin(t * 5 + i)) * 10, 10, 22, 0, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(px + 32, py + 30, 10, px + 32, py + 30, 200); g.addColorStop(0, "rgba(255,170,80,0.35)"); g.addColorStop(1, "rgba(255,170,80,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py + 30, 200, 0, 7); ctx.fill();
  }
  function drawEye(px, py, t) {
    const open = 0.5 + 0.5 * Math.sin(t * 0.7);
    ctx.fillStyle = "rgba(20,60,50,0.6)"; ctx.beginPath(); ctx.ellipse(px + 32, py + 32, 60, 8 + 22 * open, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(240,200,90," + (0.4 + 0.4 * open) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 32, 10 * open + 2, 0, 7); ctx.fill();
  }
  function drawChandelier(px, py, t) {
    ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(px + 32, py, 70, 18, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; TB.rr(px + 28 + Math.cos(a) * 70, py - 18 + Math.sin(a) * 18, 8, 18, 2, "#e8e0d0", "#5a4a3a", 2); }
  }

  // ======================================================================
  //  OLD MORROW (dark): the Drowned Market, the Bell Tower, the Dream Hall
  // ======================================================================
  const DARK = { indoor: false, realm: "Hollowmere", battleBg: "night", grass: "#2a4a4a", grass2: "#264444", path: "#4a5a58", tall: "#1a3a3a", wall: "#3a4a4a", water: "#1a3a4a" };
  (function () {
    const W = 26, H = 20;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "|"); rect(g, 0, 0, 0, H - 1, "|"); rect(g, W - 1, 0, W - 1, H - 1, "|"); rect(g, 0, H - 1, W - 1, H - 1, "|");
    rect(g, 1, 9, W - 2, 10, "="); rect(g, 12, 1, 13, H - 2, "=");
    rect(g, 2, 2, 5, 5, "|"); rect(g, 7, 2, 10, 5, "|"); rect(g, 15, 13, 18, 16, "|"); rect(g, 20, 13, 23, 16, "|"); rect(g, 2, 13, 9, 16, '"');
    rect(g, 15, 1, 23, 6, "|"); rect(g, 18, 6, 19, 7, "=");
    rect(g, 11, 17, 14, 18, "|");
    TB.MAPS.hol_oldmorrow = Object.assign({}, DARK, {
      name: "Old Morrow", tiles: strs(g), overlay: FOG(1, true),
      encounters: { rate: 0.1, table: [["Lochling", 88, 90, 4], ["Nessaur", 89, 90, 2], ["Plesiosovran", 90, 90, 1], ["Krakit", 88, 89, 3], ["Shipgrip", 89, 90, 2]] },
      buildings: [], signs: [],
      warps: [
        { x: 18, y: 7, to: "hol_belltower", tx: 7, ty: 13, dir: "up", cond: () => TB.flag("HOL_SHARD"), blockedText: ["(A tall drowned bell tower. Its doors are sealed with barnacles. Something in the deep doesn't want visitors. Not yet.)"] },
        { x: 19, y: 7, to: "hol_belltower", tx: 8, ty: 13, dir: "up", cond: () => TB.flag("HOL_SHARD"), blockedText: ["(A tall drowned bell tower. Its doors are sealed with barnacles. Something in the deep doesn't want visitors. Not yet.)"] },
        { x: W - 1, y: 9, to: "hol_dreamhall", tx: 1, ty: 6, dir: "right" }, { x: W - 1, y: 10, to: "hol_dreamhall", tx: 1, ty: 7, dir: "right" },
      ],
      objects: [
        { x: 12, y: 17, draw: (px, py, t) => { TB.rr(px + 8, py - 40, 2 * T - 16, 2 * T, 30, "#c89a3a", "#5a3a10", 4); for (const dx of [30, 70]) { ctx.fillStyle = "#a8d8e8"; ctx.beginPath(); ctx.arc(px + dx, py + 10, 10, 0, 7); ctx.fill(); } }, use: () => TB.HOL4.surface() },
        { x: 13, y: 17, use: () => TB.HOL4.surface() },
        { x: 3, y: 6, use: async () => { await say("(A drowned market stall. Fish swim through its windows. A faded sign: FRESH BREAD. Somebody loved this town.)"); } },
      ],
      npcs: [
        { id: "om_grunts", x: 12, y: 11, look: L.grunt, dir: "up", cond: () => !TB.flag("HOL_OM_GRUNTS"), talk: () => TB.HOL4.grunts() },
        { id: "om_grunts2", x: 13, y: 11, look: L.grunt, dir: "up", cond: () => !TB.flag("HOL_OM_GRUNTS"), talk: () => TB.HOL4.grunts() },
        { id: "om_gruntsafter", x: 11, y: 16, look: L.grunt, dir: "right", cond: () => TB.flag("HOL_OM_GRUNTS") && !TB.flag("HOL_SHARD"), talk: async () => { await say("REDACTOR GRUNT M", "We're staying by the Dive Bell. Near the good light. Go get him. He's crying in the dark. It's sad. Even for him."); } },
      ],
      onEnter: async () => { TB.banner("Old Morrow"); },
    });
  })();
  (function () {
    const W = 15, H = 13;
    const g = G(W, H, "|");
    rect(g, 1, 1, 13, 11, "F");
    for (const [x, y] of [[3, 2], [11, 2], [3, 10], [11, 10]]) put(g, x, y, "|");
    TB.MAPS.hol_dreamhall = {
      name: "The Dream Hall", indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#1a2a3a", floor2: "#16263a", wall: "#2a3a4a", carpet: "#1a3a3a",
      overlay: (cx, cy, t) => { if (TB.flag("HOL_SHARD")) { ctx.fillStyle = "rgba(4,10,20,0.35)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } else FOG(1, true)(cx, cy, t); },
      warps: [{ x: 0, y: 6, to: "hol_oldmorrow", tx: 24, ty: 9, dir: "left" }, { x: 0, y: 7, to: "hol_oldmorrow", tx: 24, ty: 10, dir: "left" }],
      objects: [{ x: 7, y: 9, draw: (px, py, t) => { if (TB.flag("HOL_SHARD")) drawEye(px, py, t); }, use: () => TB.HOL4.cthaloth() }],
      npcs: [{ id: "dh_shush", x: 7, y: 6, look: L.shush, dir: "left", cond: () => !TB.flag("HOL_SHARD"), talk: () => TB.HOL4.m06() }],
      onEnter: async () => { TB.banner("The Dream Hall"); },
    };
    TB.MAPS.hol_dreamhall.tiles = strs(g);
  })();
  (function () {
    const W = 15, H = 15;
    const g = G(W, H, "|");
    rect(g, 1, 1, 13, 13, "F"); put(g, 7, 14, "c"); put(g, 8, 14, "c");
    rect(g, 1, 4, 5, 4, "|"); rect(g, 9, 4, 13, 4, "|"); rect(g, 1, 8, 5, 8, "|"); rect(g, 9, 8, 13, 8, "|");
    TB.MAPS.hol_belltower = {
      name: "The Bell Tower of Old Morrow", indoor: true, tiles: strs(g), realm: "Hollowmere", battleBg: "night", floor: "#2a3a3a", floor2: "#263636", wall: "#3a4a4a", carpet: "#2a4a3a",
      overlay: FOG(1, true),
      warps: [{ x: 7, y: 14, to: "hol_oldmorrow", tx: 18, ty: 8, dir: "down" }, { x: 8, y: 14, to: "hol_oldmorrow", tx: 19, ty: 8, dir: "down" }],
      objects: [[3, 11], [11, 11], [3, 6], [11, 6], [7, 2]].map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawBell(px, py, t, (S().holBells || {})[i]), use: () => TB.HOL4.bell5(i) })),
      npcs: [],
      onEnter: async () => { TB.banner("The Bell Tower"); },
    };
    for (const [x, y] of [[3, 11], [11, 11], [3, 6], [11, 6], [7, 2]]) { const r = TB.MAPS.hol_belltower.tiles[y].split(""); r[x] = "Y"; TB.MAPS.hol_belltower.tiles[y] = r.join(""); }
  })();

  // ======================================================================
  //  BARROW'S REST and FROSTPEAK
  // ======================================================================
  (function () {
    const W = 22, H = 18;
    const g = G(W, H, "#");
    rect(g, 1, 1, 20, 16, ".");
    rect(g, 10, 9, 11, 17, "="); rect(g, 2, 1, 19, 6, '"');
    put(g, 10, 11, "Y");
    for (const [x, y] of [[3, 9], [18, 9], [5, 14], [16, 14], [1, 7], [20, 7]]) put(g, x, y, "#");
    TB.MAPS.hol_barrows = Object.assign({}, PINE, {
      name: "Barrow's Rest", night: true, tiles: strs(g), overlay: FOG(0.8), grass: "#6a7a6a", grass2: "#5e6e60", tall: "#dce8ec",
      encounters: { rate: 0.12, table: [["Gleipup", 88, 90, 4], ["Floeling", 88, 90, 3], ["Tiltkid", 88, 90, 3], ["Gnawfawn", 88, 89, 2], ["Shagfoot", 90, 90, 1]] },
      buildings: [], signs: [],
      warps: [{ x: 10, y: H - 1, to: "hol_lane", tx: 14, ty: 1, dir: "down" }, { x: 11, y: H - 1, to: "hol_lane", tx: 15, ty: 1, dir: "down" }],
      objects: [{ x: 10, y: 11, draw: (px, py, t) => drawFire(px, py, t), use: () => TB.HOL4.campfire() }],
      npcs: [
        { id: "br_barrow", x: 12, y: 10, look: L.barrow, dir: "left", talk: () => TB.HOL4.campfire() },
        { id: "br_kid", x: 8, y: 12, look: L.kid, dir: "right", talk: async () => { await say("CAMPFIRE KID", "Is it true? The story? ...He says if he could prove it, it wouldn't be a very good story. I HATE that answer. I love it."); } },
        { id: "br_lou", x: 15, y: 8, look: L.granny, dir: "down", talk: async () => {
          await say("AUNT LOU", "Snowshoes, cocoa and a view of Frostpeak. Retirement suits me. You've got my old camera! How's she shooting?");
          await say("AUNT LOU", "Up in the snow there's a big shaggy fellow. Only shows up in fog. I've got forty photos of his left foot.");
        } },
        tr({ id: "br_climber", x: 6, y: 4, look: L.hiker, dir: "right", trainer: { id: "br_climber", name: "SUMMIT CLIMBER SVEN", sight: 3, team: () => [raw("Lopsidram", 89), raw("Palefloe", 89), raw("Slopecrest", 90)],
          intro: ["Summit's up there somewhere! I've been 'almost there' for six days!"], winLines: ["Okay. Seven days."], prize: 2200 } }),
        tr({ id: "br_yeti", x: 15, y: 3, look: L.challenger, dir: "left", trainer: { id: "br_yeti", name: "YETI SPOTTER YVONNE", sight: 3, team: () => [raw("Shagfoot", 89), raw("Hungerhorn", 90), raw("Rimewalker", 90)],
          intro: ["Shh! Big footprints! Fresh! ...Those are mine. I have big feet. Battle!"], winLines: ["My feet are big. My loss is bigger."], prize: 2250 } }),
      ],
      onEnter: async () => { TB.banner(TB.world.py < 7 * T ? "Frostpeak" : "Barrow's Rest"); },
    });
  })();

  // ---------- the Moonlit Ballroom (top of Castle Nocturne) ----------
  room("hol_ballroom", { name: "The Moonlit Ballroom", w: 15, h: 10, exit: { map: "hol_castle", x: 14, y: 1 }, floor: "#3a3a52", floor2: "#32324a", wall: "#5a5a72", carpet: "#4a1a3a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 12, 1, 13, 1, "K"); },
    extra: {
      battleBg: "night",
      overlay: (cx, cy, t) => { ctx.fillStyle = "rgba(20,20,60,0.3)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); },
      objects: [{ x: 7, y: 3, draw: (px, py, t) => drawChandelier(px, py - 120, t), use: () => TB.HOL4.sanguinar() }],
      npcs: [],
    } });
  TB.MAPS.hol_castle.warps.push({ x: 15, y: 1, to: "hol_ballroom", tx: 7, ty: 8, dir: "up", cond: () => TB.flag("HOL_SHARD"), blockedText: ["(A grand staircase up to the Moonlit Ballroom. A velvet rope across it. 'CLOSED FOR A CENTURY. - V.')"] });

  // ---------- Shush, Night Guide (Lamplight Lane, after HOL-M06) ----------
  TB.MAPS.hol_lane.npcs.push({ id: "ll_shush", x: 20, y: 6, look: L.shush, dir: "left", cond: () => TB.flag("SHUSH_REFORMED"), talk: () => TB.HOL4.nightGuide() });

  // ======================================================================
  //  THE STORY
  // ======================================================================
  TB.HOL4 = {
    async bell() {
      if (!TB.flag("HOL_M05_DONE")) { await say("(A big brass bell with round windows, hanging from a crane. A sign: DIVE BELL. PROPERTY OF THE FOGG INSTITUTE. DO NOT LICK.)"); return; }
      if (!TB.flag("HOL_DIVE_TALK")) {
        TB.setFlag("HOL_DIVE_TALK");
        await fogg("The Dive Bell. My late-night project. I mean, my THIRTY-YEAR project.");
        await fogg("Old Morrow lies at the bottom. It sank long before anyone wrote things down.");
        await fogg("It's said the stories of Hollowmere began there. And something old sleeps beneath it.");
        await fogg("Something that dreams. Do be polite if it wakes, dear.");
        await fogg("In you hop! Pull the rope twice if you need me. Pull it three times if it's splendid.");
      } else await say("(The Dive Bell sways on its crane. Professor Fogg gives you a thumbs up from the dock.)");
      const p = await choose(["Dive to Old Morrow.", "Not yet."]);
      if (p !== 0) return;
      await say("(The bell sinks. Green dark. Then lights: old street lamps along drowned streets, still glowing faintly.)");
      await fadeTo("hol_oldmorrow", 12, 15, "up");
      if (!TB.flag("HOL_SHARD") && !TB.flag("HOL_OM_IN")) {
        TB.setFlag("HOL_OM_IN");
        await TB.moment("SP-HOL-22");
        await say("(Old Morrow. Air pockets in the houses. Fish swim through the windows. A tall bell tower in the middle.)");
        await say("(Every lamp you pass switches OFF. Someone ahead is turning them all off.)");
        TB.moment(null);
        if (!TB.flag("HOL_SEAL_3") && !S().bag.nightlantern) await say("(It's very dark. Light, or the lamplighter's Night Lantern, would help a lot.)");
      }
    },
    async surface() {
      const p = await choose(["Pull the rope (back to Morrowby).", "Stay down here."]);
      if (p === 0) await fadeTo("hol_morrowby", 28, 18, "down");
    },
    async grunts() {
      await say("(Two grunts, huddled together with one tiny flashlight.)");
      await say("REDACTOR GRUNT L", "He's turning off all the lights. Why's he turning off all the lights?");
      await say("REDACTOR GRUNT M", "He said if it's dark, nobody can see the Taleshard. Then he started crying.");
      await say("REDACTOR GRUNT L", "Then he turned off OUR light. Who does that?");
      const r = await TB.battle({ bg: "night", trainer: { name: "REDACTOR GRUNTS L & M", look: L.grunt, team: [raw("Lochling", 90), raw("Boltneck", 90), raw("Nessaur", 90), raw("Patchlem", 91)],
        winLines: ["Okay, you win. Can we just... follow you out? You've got the good light."], prize: 4400 } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      TB.setFlag("HOL_OM_GRUNTS");
      await say("REDACTOR GRUNT M", "He's in the Dream Hall. East. The big round room. Please be nice to him. He's having a bad week. Decade.");
    },
    // ---------- HOL-M06 ----------
    async m06() {
      if (!TB.flag("HOL_OM_GRUNTS")) { await say("(A figure sits in the dark, far away. Two grunts back in the market keep calling for help.)"); return; }
      await TB.moment("SP-HOL-23");
      await say("(Your light finds a figure in the middle of the round room, sitting on the floor, hugging the Taleshard.)");
      await say("(Every flashlight on his coat is dead. He's clicking one over and over. Nothing.)");
      TB.moment(null);
      await shush("Don't. Don't look at me. Nothing to see here.");
      await shush("I thought... if I hid it in the dark, nobody would come. Nobody comes into the dark.");
      await shush("And then the batteries went. All nine. One after another.");
      await shush("I've been sitting here for... I don't know. Is it night? It's always night down here.");
      const p = await choose(["Why are you so scared of the dark?", "Give me the Taleshard."]);
      if (p === 1) await shush("...Not yet. Not until you understand. Please. Listen.");
      await shush("When I was little, I lived in Pinecrook. I saw something in the woods. At night.");
      await shush("Two eyes. Big feet. It stood by my window, and I screamed, and it ran.");
      await shush("Nobody believed me. The kids at school just told me 'shush.' Because I wouldn't stop telling.");
      await shush("So I stopped telling. And I decided, if I could explain everything, nobody would laugh again.");
      await shush("And the dark would be empty. Empty is safe. Empty can't stand by your window.");
      await shush("You won't take this. I won't let you. I can't go back to being the kid nobody believed.");
      const team = [raw("Glowmoth", 91), raw("Pinewing", 91), raw("Chupacabrix", 92), raw("Boltneck", 92), raw("Pleasantwing", 93)];
      const r = await TB.battle({ bg: "night", trainer: { name: "ADMIN SHUSH", look: L.shush, team, lastLine: "Pleasantwing. Please. Please don't go dark.",
        winLines: ["..."], loseLines: ["Then stay. Stay in the dark with me. ...Please don't, actually."], prize: 9500 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_shush4", team, "Admin Shush"); return; }
      await say("(He lets go of the Taleshard. It floats up, glowing dark blue, fog swirling inside.)");
      await TB.moment("SP-HOL-24");
      await say("(The Dream Hall shakes. Far below the floor, something enormous turns over in its sleep.)");
      await say("(The Taleshard's fog spreads out into the room. Shapes form in it, like a dream.)");
      await say("(A dream: a little boy at a cabin window, at night. Outside, two eyes. Big feet.)");
      await say("(The dream comes closer. It's a Footling. A small, shaggy, nervous Footling, holding up a pinecone.)");
      await say("(It's offering it to the boy. The boy screams. The Footling drops the pinecone and runs.)");
      TB.moment(null);
      await shush("That's... that's it. That's what was at my window.");
      await shush("It was bringing me a pinecone. It wanted to be FRIENDS.");
      await shush("All these years. It wasn't a monster. It was a kid. Like me.");
      await say("(He laughs. It's shaky, and wet, and real.)");
      await TB.moment("SP-HOL-25");
      await say("(Two shapes appear in the dark, one above, one below.)");
      await say("(Above: a tall bat-lord in a high-collared cape, crimson eyes, the shadow of a castle behind it. SANGUINAR.)");
      await say("(Below, through the glass-dark floor: a vast shape with an octopus head and folded wings, eyes half-open. CTHALOTH.)");
      TB.moment(null);
      await say("SANGUINAR", "(a low, courtly voice in your mind) Good evening.");
      await say("SANGUINAR", "I guard the night above. My cousin dreams the deep below. Between us, we keep the Mystery.");
      await say("CTHALOTH", "(a voice like the tide, slow and enormous) ...the dark... is not empty...");
      await say("CTHALOTH", "...it is full... of things... waiting to be met...");
      await say("SANGUINAR", "Not every unknown is a threat, little Admin. Most are only shy.");
      await say("SANGUINAR", "Echoweaver. You carried a light into the dark, but you did not use it to chase the dark away.");
      await say("SANGUINAR", "You used it to find someone. That is the right use of a lantern.");
      await say("(The Taleshard floats to you. Far above, the fog over Loch Morrow rolls back in, thick and soft.)");
      TB.setFlag("HOL_SHARD"); TB.setFlag("HOL_M06_DONE"); TB.setFlag("SHUSH_REFORMED");
      S().flags.HOL_SHARD_STOLEN = false;
      S().shards = (S().shards || 0) + 1;
      await notice("Got the Mystery Taleshard!");
      await say("SANGUINAR", "Return it to its lantern. And carry this, so that our Realm goes with you.");
      TB.give("mysteryecho", 1); TB.give("moonbloodink", 10); S().coins += 3000;
      await notice("Got the Mystery Taleshard Echo, 10 Moonblood Inks and 3,000 coins!");
      await say("SANGUINAR", "An Echo may hold it. Some of the old stone ones grow strong from such things.");
      await say("SANGUINAR", "When your four Seals shine and you bear my Crest, come and face me before dawn.");
      await say("CTHALOTH", "...and I... will dream of you... until then...");
      await say("(Both fade. The dead flashlights on Shush's coat flicker on, one by one, softly.)");
      await say("(His Glowmoth lands on his shoulder and glows. He doesn't flinch.)");
      await shush("...Huh. It's kind of nice down here. When you're not alone.");
      await shush("I'm done with the Redactors. I'm going home. To Pinecrook.");
      await shush("Someone owes Marge a Wall of Fame. And someone owes a Footling a pinecone.");
      await say("(Back on the surface. Dawn on the loch. Fog everywhere. Morrowby cheers.)");
      await say("(The sketches labeled JUST A LOG fill back in: a Lochling blinks, splashes and swims off.)");
      await fadeTo("hol_vault", 6, 5, "up");
      await TB.moment("SP-HOL-26", "flash");
      await say("(You return the Taleshard to its lantern. The Lantern Vault goes beautifully dim.)");
      TB.moment(null);
      await vesper("Darling. You've brought back the dark. I could hug you. Countesses don't hug. But I could.");
      await fogg("(over the Pageturner) Splendid! Three pulls on the rope! I heard all three!");
      await say("MARGE", "(over the Pageturner) Hon! Fog's back! And some fella in a trench coat just walked in and asked for pie.");
      await say("MARGE", "He's crying into it. I'm giving him seconds.");
      TB.setFlag("HOL_COMPLETE");
      await say("★ Hollowmere: the Mystery Taleshard is home ★");
      if ((S().shards || 0) >= 6) await say("(Your Pageturner buzzes. The Professor: 'Six Taleshards! Come home through the Rift Gate when you can. There's something you need to see.')");
      TB.save();
    },
    async vaultLantern() {
      await say("(The old iron lantern. The Mystery Taleshard floats inside, fog swirling slowly. The room is shadowy, on purpose. It feels right.)");
    },
    async vesperAfter() {
      if (TB.flag("HOL_SHARD") && !TB.flag("HOL_CREST_COUNT")) { await vesper("Greaves has news for you, darling. Something about a party. Ask him. He's been practicing the announcement for a week."); return; }
      if (TB.flag("HOL_CREST_COUNT") && !TB.flag("HOL_PACT_SANGUINAR")) { await vesper("The Moonlit Ballroom, darling. Up the grand stairs. He'll come when you bring his Crest. And hurry. Before the sun."); return; }
      await vesper(TB.flag("HOL_SHARD") ? "A full table every night, darling. And the dark is back where it belongs. Drrreadfully perfect." : "Come back for my Masquerade one day, darling. Once the fog is safe. Every guest is welcome. Even the ones with wings.");
    },
    async nightGuide() {
      await shush("Night tours! Nothing to see here! That's a joke now. There's loads to see.");
      await shush("I keep one flashlight now. Just the one. (He pats his coat.) Okay, two.");
      if (TB.flag("EDMUND_KNOWN")) await shush("If you see the Editor... tell him Shush says thanks for the job. And sorry I quit.");
      if (TB.flag("HOL_SHARD") && !TB.flag("HOL_CREST_DEEP")) await shush("The bells in Old Morrow? Classified. Ha, kidding. It's the pinecone. It's always the pinecone. And forty. And fog. And Marge, obviously.");
    },
    // ---------- the legend ----------
    async campfire() {
      if (!TB.flag("HOL_LEGEND")) {
        TB.setFlag("HOL_LEGEND");
        await TB.moment("SP-HOL-27");
        await say("(A big campfire. Logs for benches. Hikers, kids and a few shy Echoes at the edges of the light.)");
        TB.moment(null);
        await barrow("Sit, sit. Pass the cocoa. Now, this happened on a night a lot like tonight...");
        await barrow("Before Pinecrook. Before Morrowby. Before the castle had its first cobweb.");
        await barrow("There was a town by a loch. Old Morrow. And the folk there were scared of the dark.");
        await barrow("So they lit fires. Bigger fires. Every night, bigger. Till the woods themselves were tired.");
        await barrow("And two old things woke up to see what all the fuss was.");
        await barrow("One came down from the crag. A count in a high collar, with wings for a cape.");
        await barrow("He said, 'The night is not your enemy. It is where the stars live. Let me keep it for you.'");
        await barrow("That was Sanguinar. He guards the night above. He's polite, and he hates sunrise. Who doesn't.");
        await barrow("The other came up from the deep. So big it took a week to see all of it.");
        await barrow("It didn't say much. It dreamed. And the town dreamed with it. Strange dreams. Lovely ones.");
        await barrow("That was Cthaloth, the Dreamer in the Deep. It keeps what's under the water. And under your thoughts.");
        await barrow("Well, the town listened. It let a little dark back in. And the stories started.");
        await barrow("The loch rose up gentle one spring and tucked Old Morrow under like a blanket.");
        await barrow("Folk moved up the hill and built new towns. And the two old ones put the Mystery in a lantern.");
        await barrow("And they've kept it ever since. One above. One below. Pass the cocoa.");
        await say("CAMPFIRE KID", "Is that true?");
        await barrow("Well now. If I could prove it, it wouldn't be a very good story, would it?");
      }
      if (TB.flag("HOL_SHARD")) {
        await barrow("Heard you met 'em both. Down in the Dream Hall. Ha! Folks'll be telling that one for years.");
        await barrow("If you want 'em as partners, you'll need their Crests. Ask the Countess's butler about the Count's.");
        await barrow("And the Deep's Crest? It's in the bell tower of Old Morrow. Ring all the bells, they say.");
        await barrow("Me? I'll see you at the Grand Anthology one day. Bring your best. I'll bring cocoa.");
      } else await barrow("Pass the cocoa. Warm your Echoes by the fire.");
      TB.healParty(); S().lastHeal = { map: "hol_barrows", x: 10, y: 13 };
      await say("(Your Echoes curl up by the fire. They're fully rested.)");
    },
    // ---------- HOL-S07: the Midnight Masquerade (the Crest of the Count) ----------
    async masquerade() {
      await say("GREAVES", "The Countess is holding her first Masquerade in a century. You are invited. You are the guest of honor.");
      await say("GREAVES", "Costume is required. The Countess suggests 'anything but sunlight.'");
      const p = await choose(["A moth mask", "An ape mask", "A loch monster mask", "A bat mask"]);
      await say("(You put on the " + ["moth", "ape", "loch monster", "bat"][p] + " mask. Greaves nods gravely. 'Inspired.')");
      await TB.moment("SP-HOL-28");
      await say("(Night. The ballroom is full: Marge, Fogg, Hollis, Galvani, Shush in a fedora mask, villagers.)");
      TB.moment(null);
      await vesper("Darling! You came! Isn't it a drrreadful crowd? I've never been happier.");
      await shush("I'm here as a Night Guide. Officially. I'm also here for the soup.");
      await say("GALVANI", "The Countess raised my rent. I'm dancing anyway. Sparks, people!");
      await say("(At midnight, the chandelier flickers. Every candle blows out. Guests gasp, then laugh.)");
      await say("(In the dark, a cool hand drops something into your palm. When the candles relight, no one is there.)");
      await say("(It's a silver crest shaped like a bat with its wings folded like a cape.)");
      await vesper("(very quietly) He came. He hasn't come to a party in a hundred years. He must like you, darling.");
      await vesper("That is the Crest of the Count. Bring it to the Moonlit Ballroom, up the grand stairs. And hurry, before the sun.");
      TB.give("countcrest", 1); TB.give("masqmask", 1); TB.setFlag("HOL_CREST_COUNT"); TB.setFlag("HOL_S07_DONE");
      await notice("Got the Crest of the Count and a Masquerade Mask!");
      TB.save();
    },
    // ---------- the five bells (the Crest of the Deep) ----------
    async bell5(i) {
      const d = S().holBells = S().holBells || {};
      if (TB.flag("HOL_CREST_DEEP")) { await say("(The drowned bell hums softly, still ringing from long ago.)"); return; }
      if (d[i]) { await say("(This bell already rang. It's humming.)"); return; }
      const Q = [
        ["I RING FOR THE ONE WHO KEPT THE THUMB.", ["Fogg", "Marge", "Hollis"], 1],
        ["I RING FOR WHAT THE LOCH WEARS TO BED.", ["Fog", "A blanket", "Seaweed"], 0],
        ["I RING FOR WHAT THE FOOTLING BROUGHT TO THE WINDOW.", ["A flower", "A fish", "A pinecone"], 2],
        ["I RING FOR THE NUMBER OF CHAIRS AT THE COUNTESS'S TABLE.", ["Thirteen", "Forty", "One hundred"], 1],
        ["I RING FOR WHAT A MYSTERY IS, IF YOU CAN PROVE IT.", ["A fact", "Not a very good story", "Classified"], 1],
      ];
      const [q, opts, ans] = Q[i];
      await say("(A little stone plaque under the bell: '" + q + "')");
      const p = await choose(opts);
      if (p !== ans) { await say("(Silence. The bell doesn't move. Shush, the Night Guide on Lamplight Lane, might have a hint.)"); return; }
      d[i] = true;
      await say("(BONNNG.)");
      if (Object.keys(d).length < 5) { await notice("Bells rung: " + Object.keys(d).length + " / 5"); return; }
      await TB.moment("SP-HOL-29");
      await say("(All five bells ring together. The sound goes down and down. From the bottom of the tower, a reply: one huge, slow heartbeat.)");
      await say("(A dark green stone rises out of the water, carved with a tentacle curled around an eye.)");
      TB.moment(null);
      TB.give("deepcrest", 1); TB.setFlag("HOL_CREST_DEEP");
      await notice("Got the Crest of the Deep!");
    },
    // ---------- HOL-T1: Sanguinar, before the sun comes up ----------
    async sanguinar() {
      if (TB.flag("HOL_PACT_SANGUINAR")) { await say("(The chandelier glows with candles that never seem to burn down. Somewhere, a cape rustles politely.)"); return; }
      if (!TB.flag("HOL_CREST_COUNT")) { await say("(A huge chandelier with no candles lit. Moonlight through tall windows. A ballroom with no dancers.)"); return; }
      if (!seals4()) { await say("(The Crest of the Count is cold and still. Sanguinar will only come when all four of Hollowmere's Seals shine.)"); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-HOL-30", "flash");
      await say("(The Crest of the Count glows in your bag. A shadow pours down from the rafters and becomes Sanguinar.)");
      TB.moment(null);
      await say("SANGUINAR", "Good evening, Echoweaver. You have brought my Crest. And your best manners, I trust.");
      await say("SANGUINAR", "I keep the night for Hollowmere. A Pact with me means I would keep it for you as well.");
      await say("SANGUINAR", "But I do not bind myself to anyone who cannot finish before the sun.");
      await say("SANGUINAR", "Night is generous. Night is also short. Show me what you can do before the dawn.");
      const p = await choose(["Let's dance.", "I'll be quick.", "Not tonight."]);
      if (p === 2) { await say("SANGUINAR", "Then another night. I have so many."); return; }
      await say("SANGUINAR", p === 0 ? "Ha! Delightful. The first dance is mine." : "Everyone says that. Few are.");
      const clock = (B) => { const m = 23 * 60 + (B.turn || 0) * 15, h = Math.floor(m / 60) % 24, mm = m % 60; return (h % 12 || 12) + ":" + String(mm).padStart(2, "0") + (h >= 12 && h < 24 ? " PM" : " AM"); };
      const r = await TB.battle({ wild: TB.makeMon(sp("Sanguinar"), 92), sovereign: true, bg: "night", noWhiteout: true, sovereignIntro: "Sanguinar, the Count, spreads his cape!",
        hud: (B) => "BEFORE DAWN  " + clock(B) + "  (sunrise 6:00 AM)",
        onTurn: async (B) => {
          const t = B.turn || 0, f = B.foe();
          if (f.hp < f.maxhp) { f.hp = Math.min(f.maxhp, f.hp + Math.floor(f.maxhp * 0.04)); await say("(The night refreshes Sanguinar.)"); }
          if (t === 16) await say("SANGUINAR", "The darkest hour, Echoweaver. I like it best. Do you?");
          if (t === 24) await say("SANGUINAR", "Do you hear the birds? They are early. They are always early.");
          if (t >= 28) { await say("(The first grey light touches the windows. Sanguinar raises his cape against it.)"); await say("SANGUINAR", "Dawn. Our dance is over, for tonight. Come back tomorrow night. I'll keep the chandelier dark for you."); B.forceEnd = "run"; }
        } });
      TB.healParty();
      if (r !== "win") { if (r === "lose") await say("SANGUINAR", "Rest, Echoweaver. The night will come again. It always does."); return; }
      await say("(He bows, very low.)");
      await say("SANGUINAR", "Before the sun. Elegantly done.");
      await say("SANGUINAR", "Then I will keep the night with you, Echoweaver. Wherever you walk, the dark will be a friend.");
      await say("(Your Lorebook opens. Ink flows into a new page. Sanguinar signs it with one claw, like a quill.)");
      TB.setFlag("HOL_PACT_SANGUINAR");
      await pact("Sanguinar", 94);
      await say("SANGUINAR", "My cousin in the deep will want to meet you too. Mind your mind. It dreams loudly.");
      TB.save();
    },
    // ---------- HOL-T2: Cthaloth, the Dreamer in the Deep ----------
    async cthaloth() {
      if (!TB.flag("HOL_SHARD")) return;
      if (TB.flag("HOL_PACT_CTHALOTH")) { await say("(Beneath the glass floor, a single warm gold eye opens, and closes. Like a slow, friendly blink.)"); return; }
      if (!TB.flag("HOL_CREST_DEEP")) { await say("(Beneath the glass floor, something vast turns over in its sleep. The bells of Old Morrow have to ring first, Old Man Barrow said.)"); return; }
      if (!seals4()) { await say("(The Crest of the Deep beats slowly. It wants all four of Hollowmere's Seals.)"); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-HOL-31");
      await say("(The floor is dark glass. Below it, something vast stirs. Stars drift in the water.)");
      TB.moment(null);
      await say("CTHALOTH", "...you rang... all of them...");
      await say("CTHALOTH", "...no one has... in so long...");
      await say("(The Dream Hall fills with dream-shapes: a pie, a blurry fin, a thumb, forty chairs, a pinecone.)");
      await say("CTHALOTH", "...I dream... your stories... they are... good ones...");
      await say("CTHALOTH", "...but to walk... beside me... you must keep... your own mind... inside a very large dream...");
      await say("CTHALOTH", "...hold on... to yourself... Echoweaver...");
      await say("(Each Echo has 100 Sanity. The one in battle loses 10 a turn. Below 50 it can drift and miss. At 0 it falls asleep. Switching out stops the drain.)");
      const p = await choose(["Begin the Trial", "Not yet"], "Face Cthaloth's Trial?");
      if (p !== 0) { await say("CTHALOTH", "...rest... the dream will wait..."); return; }
      const san = new Map(); S().party.forEach((m) => san.set(m, 100));
      const slow = !!S().bag.mysteryecho;
      let warned = false, drifted = false;
      const r = await TB.battle({ wild: TB.makeMon(sp("Cthaloth"), 92), sovereign: true, bg: "night", noWhiteout: true, sovereignIntro: "Cthaloth, the Dreamer in the Deep, opens one eye!",
        hud: (B) => "SANITY  " + TB.monName(B.me) + " " + Math.max(0, san.has(B.me) ? san.get(B.me) : 100),
        dmgMod: (B, mine, d) => { if (mine && (san.get(B.me) || 0) <= 50 && Math.random() < 0.35) { drifted = true; return d * 0.15; } return d; },
        onTurn: async (B) => {
          if (drifted) { drifted = false; await say("(" + TB.monName(B.me) + " is lost in the dream! Its attack drifts wide.)"); }
          const s = Math.max(0, (san.has(B.me) ? san.get(B.me) : 100) - (slow ? 5 : 10));
          san.set(B.me, s);
          if (s <= 50 && !warned) { warned = true; await say("CTHALOTH", "...it is... drifting... call it back... gently..."); }
          if (s <= 0) { await say("(" + TB.monName(B.me) + " falls fast asleep in the dream. It can't battle again in this Trial.)"); B.me.hp = 0; }
        } });
      TB.healParty();
      if (r !== "win") { await say("CTHALOTH", "...sleep now... dream of me... come back... when you are rested..."); return; }
      await say("CTHALOTH", "...you held on... all of you... to each other...");
      await say("CTHALOTH", "...that is... what keeps a mind... in the deep... friends...");
      await say("(A single huge eye opens beneath the glass, warm and gold.)");
      await say("CTHALOTH", "...I will dream... beside you... now...");
      await say("(Your Lorebook opens. A page fills with deep blue ink and a slow, curling signature.)");
      TB.setFlag("HOL_PACT_CTHALOTH");
      await pact("Cthaloth", 94);
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (TB.flag("HOL_M05_DONE") && !TB.flag("HOL_SHARD")) rows.push({ label: "○ Take back the Mystery Taleshard", sub: !TB.flag("HOL_OM_IN") ? "Professor Fogg's Dive Bell, on the Morrowby dock" : !TB.flag("HOL_OM_GRUNTS") ? "Old Morrow: the Drowned Market" : "Old Morrow: the Dream Hall, east" });
      if (TB.flag("HOL_SHARD") && (!TB.flag("HOL_PACT_SANGUINAR") || !TB.flag("HOL_PACT_CTHALOTH"))) {
        rows.push({ label: "Sovereign Trials", sub: "Old Man Barrow tells the legend at Barrow's Rest (north of Lamplight Lane, needs the Spark Seal)", dim: true });
        rows.push({ label: (TB.flag("HOL_CREST_COUNT") ? "✓ " : "○ ") + "Crest of the Count", sub: "Greaves, in Castle Nocturne, has an invitation", dim: TB.flag("HOL_CREST_COUNT") });
        rows.push({ label: (TB.flag("HOL_CREST_DEEP") ? "✓ " : "○ ") + "Crest of the Deep", sub: "Ring the five bells in Old Morrow's Bell Tower", right: Object.keys(S().holBells || {}).length + " / 5", dim: TB.flag("HOL_CREST_DEEP") });
        rows.push({ label: (TB.flag("HOL_PACT_SANGUINAR") ? "✓ " : "○ ") + "Sanguinar's Trial", sub: "The Moonlit Ballroom, Castle Nocturne. Win before dawn.", dim: TB.flag("HOL_PACT_SANGUINAR") });
        rows.push({ label: (TB.flag("HOL_PACT_CTHALOTH") ? "✓ " : "○ ") + "Cthaloth's Trial", sub: "The Dream Hall, Old Morrow. Mind your Sanity.", dim: TB.flag("HOL_PACT_CTHALOTH") });
      }
      return rows;
    },
  };
  // Greaves hosts the Masquerade once the Taleshard is home
  const prevGreaves = TB.HOL3.greaves;
  TB.HOL3.greaves = async function () {
    if (TB.flag("HOL_SHARD") && !TB.flag("HOL_CREST_COUNT")) return TB.HOL4.masquerade();
    return prevGreaves.call(TB.HOL3);
  };
  TB.HOL_JOURNAL.push(() => TB.HOL4.journalRows());
})(window.TB);
