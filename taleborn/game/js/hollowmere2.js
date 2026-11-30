// Taleborn: Hollowmere part 2 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// Morrowby on Loch Morrow (eight buildings), HOL-M03 "Fog Over Morrow" (three fog vacuums and their grunts),
// Professor Fogg's three loch readings and her lab's gauntlet, HOL-C2 and the Ripple Seal, Fergus's Fog Horn
// (HOL-S04), Dot Kettleby's Little Morrowby, Sage's dock scene after HOL-M06 and the ferry to Gravenhollow.
// Story source: story/07_HOLLOWMERE.md (HOL-M03, HOL-C2, HOL-S04, HOL-N Morrowby, "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const HK = TB.HOL_KIT;
  const K = HK.K, PINE = HK.PINE, FOG = HK.FOG, gauntlet = HK.gauntlet, stolen = HK.stolen;
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    fogg: { shirt: "#8a6a4a", hair: "#c8c8c8", hat: "#5a4a3a", pants: "#3a5a3a", glasses: true },
    fergus: { shirt: "#f2c232", hair: "#c84a2a", beard: "#c84a2a", pants: "#2a3a5a" },
    dot: { shirt: "#c87aa0", hair: "#f0f0f0", pants: "#5a4a6a", glasses: true },
    diver: { shirt: "#2a5a8a", hair: "#2a2a2a", pants: "#2a3a5a" },
    sailor: { shirt: "#f4f4f4", hair: "#6a4a2a", hat: "#2a3a6a", pants: "#2a3a6a" },
  });
  Object.assign(TB.ITEMS, {
    foghorn: { name: "Fog Horn", desc: "Fergus's spare horn. Blow it on the Loch Morrow shore and fog rolls in. Lochling Ascends in fog.", key: true, price: 0 },
    brasspipe: { name: "Brass Pipe", desc: "A length of brass pipe from the Morrowby fish market. For Fergus's foghorn.", key: true, price: 0 },
    bellows: { name: "Bellows", desc: "Old leather bellows from Dot Kettleby's barn. For Fergus's foghorn.", key: true, price: 0 },
    firstphoto: { name: "Fogg's First Photo", desc: "A framed photo of a tartan fin. Slightly less blurry than all the others. Forty years in the making.", key: true, price: 0 },
    lochsoup: { name: "Fish Stew", desc: "A bowl of Paddy's fresh-ish fish stew. Restores 120 HP.", heal: 120, price: 500 },
  });
  const fogg = (t) => say("FOGG", t);

  function drawVacuum(px, py, t, on) {
    TB.rr(px - 8, py - 40, 80, 100, 10, "#8a8a92", "#2a2a2a", 4);
    TB.rr(px + 6, py - 26, 52, 30, 6, on ? "#3a3a42" : "#5a5a62", "#2a2a2a", 3);
    ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(px + 60, py - 20); ctx.quadraticCurveTo(px + 110, py - 70, px + 140, py - 30); ctx.stroke();
    if (on) for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(230,236,240,0.35)"; ctx.beginPath(); ctx.arc(px + 150 - ((t * 60 + i * 20) % 80), py - 30 - i * 4, 10, 0, 7); ctx.fill(); }
    TB.rr(px + 20, py + 20, 24, 14, 3, on ? "#e04848" : "#3ad06a", "#2a2a2a", 2);
  }
  function drawBell(px, py, t) {
    ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px + 32, py - 90); ctx.lineTo(px + 32, py - 30); ctx.stroke();
    ctx.fillStyle = "#c89a3a"; ctx.strokeStyle = "#5a3a10"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px + 6, py + 40); ctx.quadraticCurveTo(px + 4, py - 34, px + 32, py - 34); ctx.quadraticCurveTo(px + 60, py - 34, px + 58, py + 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const dx of [18, 46]) { ctx.fillStyle = "#a8d8e8"; ctx.beginPath(); ctx.arc(px + dx, py + 6, 8, 0, 7); ctx.fill(); }
  }
  function drawGauge(px, py, t) { TB.rr(px + 20, py - 30, 24, 90, 4, "#e8e0d0", "#3a2a10", 3); ctx.fillStyle = "#3a8ad0"; ctx.fillRect(px + 24, py + 10 + Math.sin(t) * 6, 16, 44); }

  // ======================================================================
  //  MORROWBY
  // ======================================================================
  const MB = {
    inn: { x: 2, y: 2, w: 5, h: 4, roof: "#3a5a7a", wall: "#d8d0c0", label: "Lochside Inn" },
    shop: { x: 7, y: 2, w: 5, h: 4, roof: "#5a3a5a", wall: "#d8c8b8", label: "Ink & Notebooks" },
    institute: { x: 15, y: 2, w: 7, h: 5, roof: "#4a3a2a", wall: "#8a7a6a", label: "Fogg Institute of Lochology" },
    market: { x: 2, y: 8, w: 6, h: 4, roof: "#3a7a8a", wall: "#e8e0d0", label: "Fish Market" },
    barn: { x: 15, y: 9, w: 7, h: 4, roof: "#a83a2a", wall: "#c8a878", label: "Kettleby Barn" },
    house: { x: 3, y: 18, w: 4, h: 3, roof: "#5a6a7a", wall: "#d8d0c0", label: "Fisher's Cottage" },
    house2: { x: 8, y: 19, w: 4, h: 3, roof: "#7a5a4a", wall: "#d8d0c0", label: "Net Loft" },
    light: { x: 20, y: 16, w: 3, h: 6, roof: "#c83a3a", wall: "#f4f4f4", label: "Morrowby Lighthouse" },
  };
  const VAC = [{ x: 9, y: 9, grunt: "mb_gruntd" }, { x: 31, y: 8, grunt: "mb_grunte" }, { x: 18, y: 20, grunt: "mb_gruntf" }];
  const SHORE = ["mb_kieran", "mb_lorna", "mb_niall"];
  (function () {
    const W = 36, H = 26;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 24, 1, 34, 24, "~");
    rect(g, 24, 7, 30, 8, "="); rect(g, 24, 18, 28, 18, "=");
    rect(g, 1, 14, 23, 15, "="); rect(g, 12, 1, 13, H - 1, "=");
    for (const v of VAC) put(g, v.x, v.y, "Y");
    for (const [x, y] of [[2, 23], [9, 24], [16, 24], [22, 1], [1, 6]]) put(g, x, y, "#");
    put(g, 14, 16, "n");
    const B = MB;
    TB.MAPS.hol_morrowby = Object.assign({}, PINE, {
      name: "Morrowby", tiles: strs(g), overlay: FOG(1.4), grass: "#6a8a6a", grass2: "#5e7e60",
      buildings: [door(B.inn, "hol_minn"), door(B.shop, "hol_mshop"), door(B.institute, "hol_institute", { x: 6, y: 8 }), door(B.market, "hol_market"), door(B.barn, "hol_barn", { x: 6, y: 7 }),
        door(B.house, "hol_cottage", { x: 4, y: 5 }), door(B.house2, "hol_netloft", { x: 4, y: 5 }), door(B.light, "hol_lighthouse", { x: 4, y: 7 })],
      signs: [{ x: 14, y: 16, text: ["MORROWBY, on Loch Morrow. Mind the fog. Wave at the Loch Lady.", "SOUTH: Gloaming Gorge and the Silver Bridge. WEST: Whispering Pines."] }],
      warps: [
        { x: 0, y: 14, to: "hol_pines", tx: 38, ty: 9, dir: "left" }, { x: 0, y: 15, to: "hol_pines", tx: 38, ty: 10, dir: "left" },
        { x: 12, y: H - 1, to: "hol_gorge", tx: 9, ty: 1, dir: "down", cond: () => TB.flag("HOL_SEAL_2"), blockedText: ["LOCH WATCHER (calling after you): Gorge road's slick as an eel in this fog! Not without a proper Seal, love. Professor Fogg's, ideally."] },
        { x: 13, y: H - 1, to: "hol_gorge", tx: 10, ty: 1, dir: "down", cond: () => TB.flag("HOL_SEAL_2"), blockedText: ["LOCH WATCHER (calling after you): Gorge road's slick as an eel in this fog! Not without a proper Seal, love. Professor Fogg's, ideally."] },
      ],
      objects: [
        ...VAC.map((v, i) => ({ x: v.x, y: v.y, draw: (px, py, t) => { if (!TB.flag("HOL_M03_DONE")) drawVacuum(px, py, t, !(S().holVac || {})[i]); }, use: () => TB.HOL2.vacuum(i) })),
        { x: 29, y: 18, draw: (px, py, t) => drawBell(px, py, t), use: () => TB.HOL2.bell() },
        { x: 24, y: 14, use: () => TB.HOL2.shore() }, { x: 24, y: 15, use: () => TB.HOL2.shore() },
      ],
      npcs: [
        tr({ id: "mb_gruntd", x: 10, y: 10, look: L.grunt, dir: "left", cond: () => TB.flag("HOL_M03_START") && !TB.flag("HOL_M03_DONE"), trainer: { id: "mb_gruntd", name: "REDACTOR GRUNT D", sight: 0, team: () => [raw("Lochling", 87), raw("Stitchit", 88)],
          intro: ["This machine is a, uh, very large hair dryer. For the loch. It had wet hair."], winLines: ["The loch's hair is gonna be so frizzy now."], prize: 2000 } }),
        tr({ id: "mb_grunte", x: 29, y: 7, look: L.grunt, dir: "down", cond: () => TB.flag("HOL_M03_START") && !TB.flag("HOL_M03_DONE"), trainer: { id: "mb_grunte", name: "REDACTOR GRUNT E", sight: 0, team: () => [raw("Ottskip", 87), raw("Buccotter", 88), raw("Spinechupa", 88)],
          intro: ["Did you know? Ninety percent of loch monsters are just three otters in a line.", "The other ten percent are four otters."], winLines: ["Five otters. I forgot five otters."], prize: 2000 } }),
        tr({ id: "mb_gruntf", x: 17, y: 21, look: L.grunt, dir: "up", cond: () => TB.flag("HOL_M03_START") && !TB.flag("HOL_M03_DONE"), trainer: { id: "mb_gruntf", name: "REDACTOR GRUNT F", sight: 0, team: () => [raw("Spinechupa", 88), raw("Boltneck", 88), raw("Glowmoth", 89)],
          intro: ["Stop right there! The Admin said nobody touches the big one!", "He also said, quote, 'Please check the lighthouse bulb works, I'll be back after dark.' Unquote.", "Wait, was that one classified?"], winLines: ["Okay, yeah. That one was classified."], prize: 2100 } }),
        { id: "mb_fogg", x: 23, y: 13, look: L.fogg, dir: "right", cond: () => TB.flag("HOL_M03_START") && !TB.flag("HOL_M03_DONE"), talk: async () => { await fogg("Three machines, three switches! The fish market, the old pier and the lighthouse. Off with them, dear!"); } },
        { id: "mb_betty", x: 22, y: 10, look: L.townie, dir: "right", talk: async () => {
          await say("TOURIST BETTY", stolen() ? "There's no Loch Lady. It's just ripples. ...Why does that make me sad?" : "I came all this way to see the Loch Lady. I've seen fog. Very nice fog. Five stars.");
        } },
        { id: "mb_seamus", x: 23, y: 17, look: L.elder, dir: "right", talk: async () => {
          await say("OLD SEAMUS", "Want a Nessaur to show what she's really made of? Bring her here. Night. On the loch itself.");
          await say("OLD SEAMUS", "Not a puddle. Not a pond. THIS loch.");
        } },
        { id: "mb_moira", x: 10, y: 16, look: L.kid, dir: "down", talk: async () => { await say("KID MOIRA", "My granny says the loch has a city at the bottom. With a bell. I listen for it at bedtime."); } },
        { id: "mb_angus", x: 23, y: 22, look: L.sailor, dir: "right", talk: () => TB.HOL2.ferry() },
        { id: "mb_sage", x: 27, y: 18, look: L.sage, dir: "up", cond: () => TB.flag("HOL_SHARD") && !TB.flag("HOL_SAGE_DOCK"), talk: () => TB.HOL2.sageDock() },
        tr({ id: "mb_kieran", x: 22, y: 5, look: L.kid, dir: "down", trainer: { id: "mb_kieran", name: "KAYAK KID KIERAN", sight: 2, team: () => [raw("Ottskip", 87), raw("Buccotter", 88), raw("Wandtad", 88)],
          intro: ["I paddled the whole loch! Well, the edge of it. The middle's foggy and I got scared."], winLines: ["Capsized! On dry land! That's a first."], prize: 1900 } }),
        tr({ id: "mb_lorna", x: 8, y: 13, look: L.granny, dir: "down", trainer: { id: "mb_lorna", name: "LOCH WATCHER LORNA", sight: 2, team: () => [raw("Lochling", 88), raw("Pelkit", 88), raw("Kelpfoal", 88)],
          intro: ["Forty years I've watched this loch, same as the Professor. She has a whiteboard. I have a battle."], winLines: ["Splendid! ...Oh, she's rubbed off on me."], prize: 1900 } }),
        tr({ id: "mb_niall", x: 16, y: 16, look: L.fisher, dir: "left", trainer: { id: "mb_niall", name: "NET MENDER NIALL", sight: 2, team: () => [raw("Krakit", 88), raw("Humplet", 88), raw("Shipgrip", 89)],
          intro: ["Every hole in a net has a story. Mostly the story is 'a Krakit did it.'"], winLines: ["Now there's a hole in my pride. I'll mend it."], prize: 1950 } }),
      ],
      onEnter: async () => {
        TB.banner("Morrowby");
        if (TB.flag("HOL_M02_DONE") && !TB.flag("HOL_M03_START")) await TB.HOL2.m03();
      },
    });
  })();
  const mx = (b) => out(b, "hol_morrowby");
  inn("hol_minn", "Lochside Inn", L.nurse, "INNKEEPER OONA", ["Rest up. Your room has a loch view. It's a fog view. Same thing."], mx(MB.inn), "inn");
  inn("hol_mshop", "Ink & Notebooks", L.shop, "INK SHOP CLERK ROWAN", ["Moonblood Ink's our best seller. Second best: waterproof notebooks."], mx(MB.shop), "shop",
    ["moonbloodink", "fineink", "plainink", "hotcocoa", "lochsoup", "tonic"]);
  room("hol_market", { name: "Fish Market", w: 11, h: 8, exit: mx(MB.market), floor: "#d8d0c0", carpet: "#3a7a8a", build: (g) => { rect(g, 1, 2, 3, 2, "T"); rect(g, 7, 2, 9, 2, "T"); },
    extra: { npcs: [{ id: "mb_paddy", x: 5, y: 2, look: L.fisher, dir: "down", talk: () => TB.HOL2.paddy() }] } });
  room("hol_cottage", { name: "Fisher's Cottage", w: 9, h: 7, exit: mx(MB.house), carpet: "#3a5a7a", build: (g) => { put(g, 1, 1, "B"); rect(g, 5, 1, 7, 1, "K"); },
    extra: { npcs: [{ id: "mb_granny", x: 4, y: 2, look: L.granny, dir: "down", talk: async () => {
      await say("GRANNY MAIRI", "Moira's granny, that's me. Aye, there's a town at the bottom of the loch. Old Morrow. My granny's granny's granny lived there. Or so she said.");
      await say("GRANNY MAIRI", "On still nights you can hear the bell. Bonnng. Slow as a heartbeat. A very big heart.");
    } }] } });
  room("hol_netloft", { name: "Net Loft", w: 9, h: 7, exit: mx(MB.house2), carpet: "#7a5a4a", build: (g) => { rect(g, 1, 1, 3, 2, "m"); rect(g, 5, 1, 7, 1, "K"); },
    extra: { npcs: [tr({ id: "mb_finn", x: 4, y: 3, look: L.sailor, dir: "down", trainer: { id: "mb_finn", name: "SAILOR FINN", sight: 0, team: () => [raw("Pelkit", 88), raw("Mistbald", 88), raw("Damneck", 89)],
      intro: ["You came up to the loft! Nobody comes up to the loft. It smells like old rope. Battle!"], winLines: ["Knot bad. Ha. Sailor joke."], prize: 1950 } })] } });
  room("hol_institute", { name: "Fogg Institute of Lochology", w: 13, h: 10, exit: mx(MB.institute), floor: "#b8a888", carpet: "#3a5a7a",
    build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 8, 1, 11, 1, "K"); rect(g, 1, 2, 5, 7, "~"); rect(g, 7, 2, 11, 7, "~"); for (const y of [3, 5, 7]) put(g, 7, y, "F"); },
    extra: {
      objects: [{ x: 4, y: 1, use: async () => { await say("(A whiteboard. SIGHTINGS (CONFIRMED): " + (TB.flag("HOL_M03_DONE") ? "1" : "0") + ". Under it: (YET!)" + (TB.flag("HOL_M03_DONE") ? " Someone has drawn a lot of hearts." : "") + ")"); } }],
      npcs: [
        { id: "mb_fogg2", x: 6, y: 1, look: L.fogg, dir: "down", talk: () => TB.HOL2.fogg() },
        ...[["mb_abe", "LIGHTHOUSE KEEPER ABE", 3], ["mb_marina", "DIVER MARINA", 5], ["mb_len", "GRAD STUDENT LEN", 7]].map(([id, name, y], i) => gauntlet({ id, x: 6, y, look: [L.fergus, L.diver, L.student][i], dir: "down",
          trainer: { id, name, sight: 0, team: () => [[raw("Lochling", 87), raw("Buccotter", 87), raw("Nessaur", 88)], [raw("Bubblebod", 86), raw("Krakit", 86), raw("Lochling", 87)], [raw("Spongelet", 86), raw("Ripplet", 86), raw("Soakster", 87)]][i],
            intro: [["Abe. I keep the OTHER lighthouse. Fergus says it's a shed. It's a lighthouse.", "The Professor's up there. Through me first."], ["Marina. I dive for the Professor. I've touched the bottom twice.", "It touched me back once. Let's battle."], ["Len, second-year grad student. My thesis is 'Fog: Is It Wet?'", "Battle me! For science!"]][i],
            winLines: [["Hypothesis: you win. Ha. She's got me saying it now."], ["You'd make a fine diver. Deep breaths."], ["The fog IS wet. And I'm all wet. Good battle."]][i], prize: 2700 } }, () => TB.HOL2.rippleReady())),
      ],
    } });
  room("hol_barn", { name: "Kettleby Barn", w: 13, h: 9, exit: mx(MB.barn), floor: "#c8a878", carpet: "#a83a2a",
    build: (g) => { rect(g, 2, 2, 5, 3, "T"); rect(g, 7, 2, 10, 3, "T"); },
    extra: {
      objects: [
        { x: 3, y: 2, use: async () => { await say("(Little Morrowby: a whole model town on tables. Tiny boats. A tiny lighthouse that really blinks. Tiny buns in a tiny bakery, glued one at a time.)"); } },
        { x: 11, y: 1, draw: (px, py, t) => drawGauge(px, py, t), use: () => TB.HOL2.reading(2) },
      ],
      npcs: [{ id: "mb_dot", x: 6, y: 5, look: L.dot, dir: "down", talk: () => TB.HOL2.dot() }],
    } });
  room("hol_lighthouse", { name: "Morrowby Lighthouse", w: 9, h: 9, exit: mx(MB.light), floor: "#d8d8d8", carpet: "#c83a3a",
    build: (g) => { rect(g, 1, 1, 2, 2, "K"); put(g, 6, 2, "T"); },
    extra: {
      objects: [{ x: 7, y: 1, draw: (px, py, t) => drawGauge(px, py, t), use: () => TB.HOL2.reading(1) }],
      npcs: [{ id: "mb_fergus", x: 4, y: 3, look: L.fergus, dir: "down", talk: () => TB.HOL2.fergus() }],
    } });

  // ======================================================================
  //  THE STORY
  // ======================================================================
  TB.HOL2 = {
    async m03() {
      TB.setFlag("HOL_M03_START");
      await TB.moment("SP-HOL-07");
      await say("(Fishing boats, nets, gulls. And a loud WHIRRRR: three huge grey machines around the town.)");
      await say("(They are sucking the fog off the loch like a vacuum cleaner. The water looks flat, bare and ordinary.)");
      TB.moment(null);
      await fogg("No, no, no! You can't vacuum a loch! Who vacuums a loch?!");
      await fogg("Oh, an Echoweaver! Professor Fogg. Lochology. Splendid to meet you. Not splendid NOW.");
      await fogg("These dreadful machines are stealing the fog. Fog is the loch's blanket, dear!");
      await fogg("Without it, everything that lives down there feels... watched. They'll hide forever.");
      await fogg("Three machines. Three switches. By the fish market, out on the old pier, and the big one by the lighthouse.");
      await fogg("And, I'm afraid, a lot of men in grey hoodies.");
      TB.save();
    },
    async vacuum(i) {
      if (TB.flag("HOL_M03_DONE")) { await say("(A dent in the grass where a big grey machine used to sit. Fog curls into it happily.)"); return; }
      if (!TB.flag("HOL_M03_START")) return;
      const d = S().holVac = S().holVac || {};
      if (d[i]) { await say("(This one's switched off. It rattles sadly.)"); return; }
      if (!beat(VAC[i].grunt)) { await say("(A big grey machine, WHIRRRing. A grunt guards it. You'll have to get past him to reach the switch.)"); return; }
      d[i] = true;
      await say("(You flip the switch. CLUNK. The machine whines down... and a little fog drifts back in.)");
      if (Object.keys(d).length < 3) { await notice("Fog vacuums off: " + Object.keys(d).length + " / 3"); return; }
      await TB.moment("SP-HOL-08");
      await say("(The machines rattle, sputter and spit all the fog back out at once.)");
      await say("(A great soft wall of fog rolls over the loch. Morrowby cheers.)");
      await say("(Out on the water, something surfaces for a second: a green fin with a tartan pattern. Then it's gone.)");
      TB.moment(null);
      await fogg("Did you... Did you see... I had my camera! I HAD MY CAMERA!");
      await say("(She checks it. She actually got it. One slightly-less-blurry fin.)");
      await fogg("Forty years! Forty years and she waved! Come to the boathouse, dear. I need to sit down.");
      await fogg("And then I need to battle you. Out of pure joy. ...Well. After you help me with my readings. Science first, joy second.");
      S().coins += 800; await notice("Got 800 coins!");
      TB.setFlag("HOL_M03_DONE");
      TB.save();
    },
    async shore() {
      if (!S().bag.foghorn) { await say("(Loch Morrow, grey and endless. The fog sits on it like a blanket.)"); return; }
      await say("(You raise the Fog Horn and blow. HOOOOOOOONNNNK. Fog rolls in thick over the whole loch.)");
      const lead = S().party.find((m) => m.hp > 0 && TB.CREATURES[m.species].name === "Lochling");
      if (lead) await say("(Your Lochling stretches its neck into the fog, very happy. Fog's the weather it grows up in.)");
    },
    // the three loch readings: 0 the Dive Bell Dock, 1 the Lighthouse, 2 the Kettleby barn
    async reading(i) {
      const names = ["the Dive Bell Dock", "the Lighthouse", "the Kettleby barn"];
      const d = S().holReadings = S().holReadings || {};
      if (!TB.flag("HOL_M03_DONE")) { await say("(A tide gauge. A little blue column bobs up and down. Professor Fogg would know what it means.)"); return; }
      if (!TB.flag("HOL_FOGG_MET")) { await say("(A tide gauge. Professor Fogg will want readings. Talk to her at the Institute first.)"); return; }
      if (d[i]) { await say("(You already took the reading at " + names[i] + ".)"); return; }
      d[i] = true;
      await say("(You read the gauge and write it down for the Professor: " + ["water level 12 and a half, fog density SPLENDID", "light reach 300 yards, fog reflection 'very moody'", "barn humidity 'damp,' model loch level 'to scale'"][i] + ".)");
      await notice("Loch readings: " + Object.keys(d).length + " / 3");
    },
    async bell() {
      if (TB.flag("HOL_M03_DONE") && TB.flag("HOL_FOGG_MET") && !(S().holReadings || {})[0]) return this.reading(0);
      if (TB.HOL4 && TB.HOL4.bell) return TB.HOL4.bell();
      await say("(A big brass bell with round windows, hanging from a crane. A sign: DIVE BELL. PROPERTY OF THE FOGG INSTITUTE. DO NOT LICK.)");
    },
    rippleList() {
      return [
        { name: "Save the fog (HOL-M03)", how: "Three fog vacuums around Morrowby", now: TB.flag("HOL_M03_DONE") ? 1 : 0, need: 1 },
        { name: "Take three loch readings", how: "Gauges at the Dive Bell Dock, in the Lighthouse and in the Kettleby barn", now: Object.keys(S().holReadings || {}).length, need: 3 },
        { name: "Beat the Morrowby shore trainers", how: "Kieran, Lorna and Niall, along the loch", now: SHORE.filter(beat).length, need: SHORE.length },
      ];
    },
    rippleReady() { return TB.flag("HOL_FOGG_MET") && this.rippleList().every(K.done); },
    async fogg() {
      if (TB.flag("HOL_SEAL_2")) {
        await fogg("And here we observe the Echoweaver returning to its natural habitat. Splendid!");
        await fogg("Lochling grows up in fog. Nessaur only shows her true self on Loch Morrow at night.");
        return;
      }
      if (!TB.flag("HOL_M03_DONE")) { await say("(The boathouse is empty. A note: GONE TO SAVE THE LOCH. BACK WHEN IT'S SAVED. P.S. SPLENDID.)"); return; }
      if (!TB.flag("HOL_FOGG_MET")) {
        TB.setFlag("HOL_FOGG_MET");
        await TB.moment("SP-HOL-09");
        await say("(Photos of fog. Photos of more fog. A whiteboard: SIGHTINGS (CONFIRMED): 0. Under it: (YET!))");
        TB.moment(null);
        await fogg("And here we observe a young Echoweaver in the wild. Curious. Brave. Slightly damp.");
        await fogg("Philippa Fogg, Professor of Lochology. That's lochs. I made the subject up. Splendid, isn't it?");
        await fogg("And thanks to you, today was the day. Look! LOOK!");
        await say("(She holds up a photo. It is slightly less blurry than the others. There is clearly a fin.)");
        await fogg("A fin! A tartan fin! Forty years, and the loch finally said hello. I may weep. I am weeping. Splendidly.");
        await say("(She blows her nose on a map.)");
        await fogg("Now. You came for a battle, and I'm a scientist. A scientist needs data first.");
        await fogg("Three loch readings: the gauge on the Dive Bell Dock, the one in Fergus's lighthouse, and Dot Kettleby's in her barn.");
        await fogg("And beat the shore folk. They've watched this loch longer than anyone but me. My lab team will test you after that.");
        await say("(The Professor's list is in Menu > Journal.)");
        return;
      }
      const list = this.rippleList();
      if (!list.every(K.done)) {
        await fogg("Data first, dear. Here's what we have:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        return;
      }
      if (!["mb_len", "mb_marina", "mb_abe"].every(beat)) { await fogg("Splendid data! Now my lab team would like a word. Peer review, dear. It's brutal."); return; }
      const p = await choose(["Battle!", "Not yet."], "Battle Professor Fogg for the Ripple Seal?");
      if (p !== 0) { await fogg("Inconclusive! Come back any time, dear."); return; }
      await fogg("Hypothesis: you are as good as the town says. Method: everything I've got.");
      const team = [raw("Stretchcap", 88), raw("Lochling", 88), raw("Nessaur", 89), raw("Absorbo", 89), raw("Plesiosovran", 90)];
      const r = await TB.battle({ bg: "night", trainer: { name: "PROFESSOR FOGG", look: L.fogg, team, lastLine: "Plesiosovran! Show them what forty years of patience looks like!",
        winLines: ["Conclusion: splendid! Hypothesis confirmed! Peer review: also splendid!"], loseLines: ["Inconclusive! We'll need more data. Come back any time, dear."], prize: 7800 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_fogg", team, "Professor Fogg"); return; }
      TB.setFlag("HOL_SEAL_2"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-HOL-10", "flash");
      await notice("Got the Ripple Seal!");
      TB.moment(null);
      await fogg("The Ripple Seal. Your Echoes can carry you across water now. Do wave at the Loch Lady if you see her. She likes manners.");
      await say("(Your Echoes already know Surf from another Realm. The Seal still counts!)");
      TB.give("firstphoto", 1); S().coins += 2000;
      await notice("Got 2,000 coins and a framed copy of Fogg's first photo!");
      await fogg("A tip, from one loch-lover to another. Lochling grows up in fog. Nessaur only shows her true self on Loch Morrow at night.");
      await fogg("The gorge road south is yours now. The Silver Bridge is lovely at dusk. Mind the moths.");
      TB.save();
    },
    async paddy() {
      if (TB.flag("HOL_FERGUS_ON") && !S().bag.brasspipe && !S().bag.foghorn) {
        await say("FISHMONGER PADDY", "Brass pipe for Fergus? Aye, I've got one holding up the eel tank. Take it. The eels can hold themselves up.");
        TB.give("brasspipe", 1); await notice("Got the Brass Pipe!"); return;
      }
      await say("FISHMONGER PADDY", stolen() ? "Fresh fish! Just fish. Regular fish. Nothing weird in the nets at all. ...Huh." : "Fresh fish! Fresh-ish fish! Fish I found!");
    },
    async dot() {
      if (TB.flag("HOL_FERGUS_ON") && !S().bag.bellows && !S().bag.foghorn) {
        await say("DOT KETTLEBY", "Bellows? For Fergus's horn? Well, I never! I use them to make wind for Little Morrowby's tiny sailboats. To scale!");
        await say("DOT KETTLEBY", "Take them, dear. My boats can row.");
        TB.give("bellows", 1); await notice("Got the Bellows!"); return;
      }
      await say("DOT KETTLEBY", "Mind Little Morrowby. That's the tiny church. You're standing on the tiny graveyard. It's for gnomes.");
      await say("DOT KETTLEBY", TB.flag("HOL_FOGG_MET") ? "Philippa wants my gauge reading? It's in the corner. Mind the tiny ferry." : "Something's been stomping my model town at night. Teacup-sized footprints. Three toes. Well, I never!");
    },
    async fergus() {
      if (S().bag.foghorn) { await say("FERGUS", "(sniff) Fog tomorrow morning. (sniff) Storm over Gravenhollow by Friday. Aye."); return; }
      if (!TB.flag("HOL_M03_DONE")) { await say("FERGUS", "Aye. Those vacuums are rattling me windows. Somebody ought to switch 'em off."); return; }
      if (!TB.flag("HOL_FERGUS_ON")) {
        TB.setFlag("HOL_FERGUS_ON");
        await say("FERGUS", "Aye. The Redactors broke me foghorn when they ran their vacuums. Bent it like a noodle.");
        await say("FERGUS", "Without it, I can't call the fog when the loch wants it. And the wee Lochlings want it.");
        await say("FERGUS", "Fetch me three things. Brass pipe from the fish market. Bellows from Dot's barn. And a good set of lungs.");
        await say("FERGUS", "The lungs are yours. Ha! Aye.");
        await say("FERGUS", "And Philippa's gauge is up by me window, if you're doing her readings.");
        return;
      }
      if (!S().bag.brasspipe || !S().bag.bellows) { await say("FERGUS", "Pipe from Paddy at the fish market. Bellows from Dot's barn. Aye. Off ye go."); return; }
      S().bag.brasspipe = 0; S().bag.bellows = 0;
      await say("FERGUS", "Now blow, lad. Lass. Echoweaver. BLOW!");
      await say("(You blow. HOOOOOOOONNNNK. Fog rolls in over the whole loch.)");
      await say("FERGUS", "Aye! That's the stuff. Take the spare horn. Use it on the shore. Fog's a guest, not a lodger.");
      TB.give("foghorn", 1); TB.setFlag("HOL_S04_DONE"); await notice("Got the Fog Horn!");
      await say("FERGUS", "Lochling grows up in fog. Blow that by the water, level one up, and watch it stretch.");
    },
    async ferry() {
      if (!TB.flag("HOL_M04_DONE")) {
        await say("FERRYMAN ANGUS", "Ferry to Gravenhollow, up on the north crag? Not today. The Countess doesn't take visitors, and the castle landing's all floodlights lately.");
        await say("FERRYMAN ANGUS", "Somebody's up to something out in the Pine Barrens, they say. South, past the Silver Bridge.");
        return;
      }
      await say("FERRYMAN ANGUS", "Gravenhollow? Hop in. Keep your hands in the boat. Things in the loch like hands.");
      const p = await choose(["To Gravenhollow!", "Not now."]);
      if (p === 0) await fadeTo("hol_graven", 3, 20, "up");
    },
    async sageDock() {
      TB.setFlag("HOL_SAGE_DOCK");
      await TB.moment("SP-HOL-19");
      await say("(Morning. Sage is sitting on the dock, feet over the water, eating a fish sandwich.)");
      TB.moment(null);
      await say("SAGE", "Plot twist: you saved another Realm. Shocking. Nobody saw it coming. Except everyone.");
      await say("SAGE", "I found the kid's cape, by the way. It was on her. She was wearing it the whole time.");
      await say("SAGE", "I looked for two hours. She didn't say anything. She thought it was funny.");
      await say("(Sage laughs, then goes quiet.)");
      await say("SAGE", "You ever think everyone else's story is cooler than yours? Like, Lexa's got this whole legend.");
      await say("SAGE", "Me, I've got a fish sandwich and a photo of my ear.");
      const p = await choose(["Your story's not boring.", "The ear photo was pretty good."]);
      await say("SAGE", p === 0 ? "Says the person who just fought a guy in a trench coat at the bottom of a lake." : "...It WAS good. It was an incredible ear. Thank you.");
      await say("SAGE", "Shush, huh. Kid nobody believed. That's rough.");
      await say("SAGE", "Guess sometimes the monster's just someone who got laughed at. Anyway! I'm off. Don't get eaten.");
      await say("(Sage leaves half the sandwich on the dock. A Ripplet pops up and takes it.)");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (TB.flag("HOL_M02_DONE") && !TB.flag("HOL_M03_DONE")) rows.push({ label: "○ Save the fog over Loch Morrow", sub: "Morrowby: switch off three fog vacuums", right: Object.keys(S().holVac || {}).length + " / 3" });
      if (TB.flag("HOL_M03_DONE") && !TB.flag("HOL_SEAL_2")) {
        rows.push({ label: "Professor Fogg (Ripple Seal)", sub: TB.flag("HOL_FOGG_MET") ? "The Fogg Institute, Morrowby" : "The Fogg Institute (the old boathouse), Morrowby: talk to Fogg", dim: true });
        if (TB.flag("HOL_FOGG_MET")) rows.push(...K.rows(this.rippleList()));
        rows.push({ label: (["mb_len", "mb_marina", "mb_abe"].every(beat) ? "✓ " : "○ ") + "Fogg's lab team", sub: "Len, Marina and Abe, inside the Institute", right: ["mb_len", "mb_marina", "mb_abe"].filter(beat).length + " / 3" });
      }
      if (TB.flag("HOL_FERGUS_ON") && !S().bag.foghorn) rows.push({ label: "○ Foghorn Fergus", sub: "Brass pipe (fish market) and bellows (Kettleby barn) for the lighthouse", right: (S().bag.brasspipe ? 1 : 0) + (S().bag.bellows ? 1 : 0) + " / 2" });
      return rows;
    },
  };
  TB.HOL_JOURNAL.push(() => TB.HOL2.journalRows());
})(window.TB);
