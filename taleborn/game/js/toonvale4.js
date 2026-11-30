// Taleborn: Toonvale part 4. Lightbox Studios (Sage at Sound Stage Zero, the cutting room frame for TOO-S04,
// Director Reel's TOO-S05), the Grey Room (TOO-M06: Admin Smudge's last battle and the laugh), the Laughter Taleshard
// back at the Inkwell Spire, Lexa at the Erasure Crater, the Nib Crest and Inkara's Trial (TOO-T1), and Erazor's
// homecoming (TOO-T2, after Interlude III).
// Story source: story/04_TOONVALE.md (Sections 4 and 5, TOO-S04 and TOO-S05).
// Levels follow the Realm ladder: Smudge 63-65, Inkara and Erazor 65, both Pacts join at 67.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Toonvale", { battleBg: "grass", floor: "#f4f0fa", floor2: "#e8e0f4", wall: "#ffffff", carpet: "#ff7ab8" });
  const { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    director: { shirt: "#1a1a1a", hair: "#3a2a1a", pants: "#2a2a3a", hat: "#c8343a" },
    marla: { shirt: "#ff7ab8", hair: "#f2c232", pants: "#3a3a8a" },
    stunt: { shirt: "#e8402a", hair: "#2a1a10", pants: "#2a2a3a", hat: "#f4f4f4" },
    voice: { shirt: "#7ad8c8", hair: "#a03a8a", pants: "#3a3a5a" },
  });
  TB.ITEMS.goldenpencil = { name: "Golden Pencil", desc: "It drew Lightbox Studios' very first storyboard. An Inkdrake that holds it colors itself in.", evo: "Golden Pencil", price: 0 };
  TB.ITEMS.laughecho = { name: "Laughter Taleshard Echo", desc: "A copy of Toonvale's heart story, made of light. It giggles if you shake it. Pebblox collect these.", key: true, price: 0 };
  TB.ITEMS.nibcrest = { name: "Nib Crest", desc: "A silver pen nib from the dot of the 'i' on Toonvale's first title card. Inkara's Crest.", key: true, price: 0 };
  TB.ITEMS.rubbercrest = { name: "Rubber Crest", desc: "A pink rubber medallion. It smells like a brand-new pencil case. Erazor's Crest.", key: true, price: 0 };

  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }
  const W0 = () => TB.W / TB.ZOOM, H0 = () => TB.H / TB.ZOOM;

  // ======================================================================
  //  the way east from Mistwhistle Village
  // ======================================================================
  (function () {
    const m = TB.MAPS.too_village;
    m.tiles = m.tiles.map((row, y) => (y === 10 || y === 11 ? row.slice(0, 31) + "=" + row.slice(32) : row));
    const blocked = ["(The road east leads to Lightbox Studios. A sign on the gate: 'CLOSED SET. Ghost trouble. Come back when the Manor's quiet.')"];
    m.warps.push({ x: 31, y: 10, to: "too_studios", tx: 1, ty: 10, dir: "right", cond: () => TB.flag("TOO_MANOR_SOLVED"), blockedText: blocked },
      { x: 31, y: 11, to: "too_studios", tx: 1, ty: 11, dir: "right", cond: () => TB.flag("TOO_MANOR_SOLVED"), blockedText: blocked });
    m.signs[0].text = ["MISTWHISTLE VILLAGE. Every house for sale. Every sign shaking.", "NORTH: Spookington Manor. WEST: Mistwood Lane. EAST: Lightbox Studios."];
  })();

  // ======================================================================
  //  LIGHTBOX STUDIOS
  // ======================================================================
  const LS = {
    inn: { x: 3, y: 2, w: 5, h: 4, roof: "#ff7ab8", wall: "#ffffff", label: "Healing Inn" },
    gift: { x: 9, y: 2, w: 5, h: 4, roof: "#f2c232", wall: "#fffaf0", label: "Gift Shop" },
    one: { x: 16, y: 1, w: 8, h: 6, roof: "#3c8ef0", wall: "#f0f6ff", label: "Sound Stage One" },
    cut: { x: 26, y: 2, w: 6, h: 4, roof: "#7a5ad8", wall: "#f8f4ff", label: "Cutting Room" },
    zero: { x: 20, y: 13, w: 10, h: 6, roof: "#6a6a7a", wall: "#b8b8c4", label: "Sound Stage Zero" },
  };
  function drawReelTower(px, py, t) {
    ctx.fillStyle = "#8a8a9a"; ctx.fillRect(px + 20, py - 30, 8, 90); ctx.fillRect(px + 100, py - 30, 8, 90);
    const cx = px + 64, cy = py - 70, a = t * 0.6;
    ctx.fillStyle = "#3a3a4a"; ctx.beginPath(); ctx.arc(cx, cy, 58, 0, 7); ctx.fill();
    ctx.fillStyle = "#c8c8d8"; ctx.beginPath(); ctx.arc(cx, cy, 52, 0, 7); ctx.fill();
    ctx.fillStyle = "#3a3a4a"; for (let i = 0; i < 6; i++) { const b = a + (i * Math.PI) / 3; ctx.beginPath(); ctx.arc(cx + Math.cos(b) * 30, cy + Math.sin(b) * 30, 12, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, 7); ctx.fill();
  }
  function drawCan(px, py) { TB.rr(px + 14, py + 18, 36, 40, 8, "#9a9aa8", "#3a3a4a", 3); ctx.fillStyle = "#6a6a7a"; ctx.fillRect(px + 14, py + 30, 36, 4); }
  (function () {
    const W = 34, H = 22;
    const g = G(W, H, "#");
    rect(g, 1, 1, 32, 20, "=");
    put(g, 0, 10, "="); put(g, 0, 11, "=");
    rect(g, 2, 13, 8, 19, '"'); rect(g, 11, 15, 16, 19, '"');
    for (const [x, y] of [[9, 9], [15, 9], [25, 9], [31, 9]]) put(g, x, y, "L");
    put(g, 3, 10, "n");
    TB.MAPS.too_studios = {
      name: "Lightbox Studios", tiles: strs(g), paved: true, grass: "#7ad87a", grass2: "#6ac86a", path: "#eceaf4", tall: "#3a9a5a", wall: "#6a6a7a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.1, table: [["Squeakit", 59, 61, 3], ["Pupyote", 59, 61, 3], ["Doodlet", 59, 60, 1], ["Spinnip", 59, 61, 2]] },
      buildings: [door(LS.inn, "ls_inn"), door(LS.gift, "ls_gift"), door(LS.one, "ls_one", { x: 7, y: 8 }), door(LS.cut, "ls_cut"), door(LS.zero, "ls_grey", { x: 7, y: 12 })],
      signs: [{ x: 3, y: 10, text: ["LIGHTBOX STUDIOS. Quiet on the set! (Unless it's funny.)", "SOUND STAGE ZERO is CLOSED. Do not open. Do not even think about opening."] }],
      warps: [{ x: 0, y: 10, to: "too_village", tx: 30, ty: 10, dir: "left" }, { x: 0, y: 11, to: "too_village", tx: 30, ty: 11, dir: "left" }],
      objects: [
        { x: 4, y: 16, draw: drawReelTower, use: async () => { await say("A water tower shaped like a film reel. It turns very slowly. Someone has painted 'SMUDGE WAS HERE' on it, then crossed it out, then written 'SORRY.'"); } },
        { x: 21, y: 19, draw: (px, py) => drawCan(px, py), use: async () => { await say(TB.flag("TOO_SAGE_2") ? "A trash can. It still smells a little like Sage's fake mustache." : "A trash can. There's someone crouched behind it."); } },
      ],
      npcs: [
        { id: "ls_sage", x: 22, y: 19, look: L.sage, dir: "left", cond: () => TB.flag("TOO_MANOR_SOLVED") && !TB.flag("TOO_SHARD"), talk: () => TB.TOO4.sage() },
        { id: "ls_smudge", x: 13, y: 11, look: L.smudge, dir: "down", cond: () => TB.flag("TOO_SHARD"), talk: () => TB.TOO4.smudgeLater() },
        { id: "ls_pencil", x: 28, y: 11, look: L.toonkid, dir: "left", talk: async () => { await say("PENCIL IN A GOLF CART", TB.flag("TOO_SHARD") ? "Beep beep! Everybody's laughing on set again! I drew a smile on my cart! It's crooked! On purpose!" : "Beep beep! Coming through! I'm a pencil. I drive a golf cart. Don't ask how. Nobody ever asks how. It's Toonvale."); } },
        tr({ id: "ls_stunt", x: 10, y: 6, look: L.stunt, dir: "down", trainer: { id: "ls_stunt", name: "STUNT DOUBLE DEX", sight: 3, team: () => [mon("Pupyote", 61), mon("Spinnip", 62)],
          intro: ["I fall off things for a living! Cliffs! Ladders! Cakes! You want to fall off a battle?"], winLines: ["And... I fall down. Perfect take. Nailed it."], prize: 1400 } }),
        tr({ id: "ls_voice", x: 7, y: 9, look: L.voice, dir: "right", trainer: { id: "ls_voice", name: "VOICE ACTOR VIV", sight: 3, team: () => [mon("Squeakit", 61), mon("Snackpup", 61), mon("Duckat", 62)],
          intro: ["(squeaky) Hi! (deep) HELLO. (in-between) ...Hey. I do all the voices. Battle me in any of them!"], winLines: ["(every voice at once) Aww, MAN."], prize: 1450 } }),
        tr({ id: "ls_paulie", x: 30, y: 14, look: L.toonkid, dir: "left", trainer: { id: "ls_paulie", name: "PROP MASTER PAULIE", sight: 3, team: () => [mon("Spongelet", 61), mon("Wispjel", 62)],
          intro: ["Is that a real Echo or a prop Echo? Only one way to find out!"], winLines: ["Real. Very real. Ow."], prize: 1400 } }),
      ],
      triggers: [{ x: 19, y: 20, w: 12, h: 1, cond: () => TB.flag("TOO_MANOR_SOLVED") && !TB.flag("TOO_SAGE_2"), run: () => TB.TOO4.sage() }],
      onEnter: async () => {
        TB.banner("Lightbox Studios");
        if (!TB.flag("TOO_STUDIOS_SEEN")) { TB.setFlag("TOO_STUDIOS_SEEN"); await say("(Lightbox Studios: the newest corner of Toonvale. Smooth, shiny and soft-lit, like a 3D movie. Sound stages, a giant film-reel water tower, golf carts driven by cartoon pencils.)"); }
      },
    };
    TB.MAPS.too_studios.buildings[4].door.cond = () => TB.flag("TOO_SAGE_2");
    TB.MAPS.too_studios.buildings[4].door.blockedText = ["(A heavy steel door. A real lock. Not a painted one. Sage is hiding behind the trash can next to it.)"];
  })();
  const lx = (b) => out(b, "too_studios");
  inn("ls_inn", "Lightbox Healing Inn", L.nurse, "NURSE STORYBOARD", ["Rest up, star! Hair and makeup will be with you in five."], lx(LS.inn), "inn");
  room("ls_gift", { name: "Lightbox Studios Gift Shop", exit: lx(LS.gift), floor: "#fffaf0", carpet: "#f2c232",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); put(g, 5, 3, "F"); },
    extra: { npcs: [{ id: "marla", x: 5, y: 2, look: L.marla, dir: "down", talk: async () => {
      await say("MERCH MARLA", "Hi hi hi! Welcome to the Gift Shop! Mugs! Hats! A plush of literally everyone!");
      await say("MERCH MARLA", TB.flag("TOO_SHARD") ? "Best seller this week? The Smudge plush! He's squishy! He LAUGHS when you squeeze him!" : "Best seller? The School Yearbook! Pictures of every cartoon kid... all grown up! It's SO weird!");
      await TB.shop(["toonink", "fineink", "kelpcan", "creampie", "bananapeel", "painttunnel", "giantmagnet", "anvil"]);
    } }] } });
  room("ls_one", { name: "Sound Stage One", w: 15, h: 10, exit: lx(LS.one), floor: "#3a3a4a", floor2: "#2e2e3c", wall: "#1a1a24", carpet: "#c8343a",
    build: (g) => { rect(g, 2, 2, 12, 2, "m"); put(g, 2, 5, "|"); put(g, 12, 5, "|"); },
    extra: {
      npcs: [{ id: "reel", x: 7, y: 4, look: L.director, dir: "down", talk: () => TB.TOO4.reel() }],
      objects: [2, 12].map((x) => ({ x, y: 5, draw: (px, py, t) => { ctx.fillStyle = "#2a2a2a"; ctx.fillRect(px + 28, py + 10, 8, 50); ctx.fillStyle = "rgba(255,240,180,0.9)"; ctx.beginPath(); ctx.arc(px + 32, py + 6, 14, 0, 7); ctx.fill(); } })),
    } });
  room("ls_cut", { name: "The Cutting Room", exit: lx(LS.cut), floor: "#f8f4ff", carpet: "#7a5ad8",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: {
      objects: [{ x: 5, y: 3, draw: (px, py, t) => { ctx.fillStyle = "#3a3a4a"; ctx.fillRect(px + 4, py + 2, 56, 18); ctx.fillStyle = "#fff"; for (let i = 0; i < 4; i++) ctx.fillRect(px + 8 + i * 13, py + 6, 9, 10); }, use: () => TB.TOO4.frame() }],
      npcs: [{ id: "ls_editor", x: 8, y: 4, look: L.voice, dir: "left", talk: async () => { await say("FILM EDITOR", TB.flag("TOO_S04_FRAME") ? "Tell Flicker that frame's a good one. It's the frame where the mouse winks. Every good cartoon has a wink." : "Snip, snip, splice. Need a frame? Help yourself to the desk. The good ones are on top."); } }],
    } });

  // ---------- the Grey Room ----------
  const GREY = ["gr_grunt", "gr_brenda"];
  function drawProjector(px, py, t) {
    const on = TB.flag("TOO_SHARD");
    TB.rr(px + 8, py + 18, 48, 30, 6, "#4a4a5a", "#1a1a24", 3);
    ctx.fillStyle = "#1a1a24"; ctx.beginPath(); ctx.arc(px + 22, py + 12, 10, 0, 7); ctx.arc(px + 44, py + 12, 10, 0, 7); ctx.fill();
    ctx.fillStyle = on ? "hsl(" + ((t * 90) % 360) + ",90%,70%)" : "#b8b8c4"; ctx.beginPath(); ctx.moveTo(px + 32, py + 24); ctx.lineTo(px + 40, py + 34); ctx.lineTo(px + 32, py + 44); ctx.lineTo(px + 24, py + 34); ctx.fill();
  }
  room("ls_grey", { name: "The Grey Room", w: 15, h: 14, exit: { map: "too_studios", x: 25, y: 19 }, floor: "#8a8a94", floor2: "#7e7e88", wall: "#4a4a54", carpet: "#6a6a74",
    build: (g) => { for (const y of [9, 5]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 1, 1, 4, 1, "K"); rect(g, 10, 1, 13, 1, "K"); rect(g, 1, 7, 3, 7, "K"); rect(g, 11, 7, 13, 7, "K"); rect(g, 1, 11, 3, 11, "K"); rect(g, 11, 11, 13, 11, "K"); rect(g, 7, 10, 7, 12, "c"); put(g, 7, 6, "c"); put(g, 7, 8, "c"); put(g, 7, 4, "c"); },
    extra: {
      npcs: [
        blocker({ id: "gr_grunt", x: 7, y: 9, look: L.grunt, dir: "down", cond: () => !TB.flag("TOO_SHARD"), trainer: { id: "gr_grunt", name: "REDACTOR GRUNT (in slippers)", sight: 2, team: () => [mon("Spinnip", 62), mon("Duckat", 62), mon("Pupyote", 63)],
          intro: ["(whisper) Shhh! The boss likes it quiet. No giggling. Not even inside your head."], winLines: ["(whisper) ...Ow. (whisper) Please go past quietly."], prize: 1500 } }, -1, -1),
        blocker({ id: "gr_brenda", x: 7, y: 5, look: L.grunt, dir: "down", cond: () => !TB.flag("TOO_SHARD"), trainer: { id: "gr_brenda", name: "REDACTOR GRUNT BRENDA", sight: 2, team: () => [raw("Schemeote", 63), mon("Tinkerbeetle", 63)],
          intro: ["You again. From the factory. I still have the spring, you know."], winLines: ["I still have the spring. Don't tell him. He'd... frown. Flatter."], prize: 1600 } }, -1, -1),
        { id: "gr_smudge", x: 7, y: 3, look: L.smudge, dir: "up", cond: () => !TB.flag("TOO_SHARD"), talk: () => TB.TOO4.smudge() },
        { id: "gr_smudge2", x: 9, y: 3, look: L.smudge, dir: "down", cond: () => TB.flag("TOO_SHARD"), talk: () => TB.TOO4.smudgeLater() },
      ],
      objects: [
        { x: 7, y: 1, draw: drawProjector, use: async () => { await say(TB.flag("TOO_SHARD") ? "The projector hums. On the screen, a half-drawn rabbit is wearing its own ears as a hat. It's still funny." : "A projector pointed at a blank screen. The Laughter Taleshard is wired into it. It's grey all the way through."); } },
        ...[[2, 1], [12, 1], [2, 7], [12, 7], [2, 11], [12, 11]].map(([x, y], i) => ({ x, y, use: async () => { await say(TB.flag("TOO_SHARD") ? ["A half-drawn rabbit, all colored in now. It waves.", "A pencil-outline hero in a rabbit-ear hat.", "A film can labeled UNFINISHED. Someone has crossed it out and written 'IN PROGRESS.'", "A cartoon cow with a full set of spots. Smudge helped.", "A film can labeled NEVER AIRED. A sticky note: 'Airing Tuesday!'", "A grey sketch of a dog, now brown and very pleased about it."][i] : ["A grey film can labeled CANCELLED.", "A half-drawn rabbit, frozen as a sketch on the shelf.", "A film can labeled UNFINISHED.", "A pencil-outline hero, standing very still.", "A film can labeled NEVER AIRED.", "A grey sketch of a dog. It looks like it wants to wag."][i]); } })),
      ],
      overlay: () => { if (!TB.flag("TOO_SHARD")) { ctx.fillStyle = "rgba(110,110,120,0.22)"; ctx.fillRect(0, 0, W0(), H0()); } },
      onEnter: async () => { TB.banner("The Grey Room"); if (!TB.flag("TOO_GREY_SEEN")) { TB.setFlag("TOO_GREY_SEEN"); await say("(A huge, silent film vault. Shelves of grey film cans labeled CANCELLED, UNFINISHED and NEVER AIRED. Grey cartoon characters stand frozen as sketches. Redactor grunts patrol in fuzzy slippers so they don't make noise.)"); } },
    } });

  // ======================================================================
  //  the story
  // ======================================================================
  // the Sovereign Trials' Outline meters (5 segments; Toon moves redraw one)
  async function outlineTrial(foe, o) {
    const ol = new Map();
    const seg = (m) => (ol.has(m) ? ol.get(m) : 5);
    let erHit = false, drawn = false;
    const r = await TB.battle({ wild: foe, sovereign: true, bg: "grass", noWhiteout: true, sovereignIntro: o.intro,
      dmgMod: (B, me, d) => { if (me) return seg(B.me) <= 0 ? d * 0.05 : d; erHit = true; return d * 0.6; },
      hud: (B) => "OUTLINE  " + TB.monName(B.me) + "  " + "■".repeat(seg(B.me)) + "□".repeat(5 - seg(B.me)) + (seg(B.me) <= 0 ? "  BLANK! Switch out" : ""),
      onTurn: async (B) => {
        if (o.inkaraHelp && !drawn && S().party.some((m) => TB.CREATURES[m.species].name === "Inkara")) {
          drawn = true; for (const m of S().party) ol.set(m, Math.min(5, seg(m) + 1));
          await say("(Inkara swoops in front of your team and redraws every outline. Draw, fix!)");
        }
        const m = B.me, toon = B.lastMyType === "Toon"; B.lastMyType = null;
        let loss = 1 + (o.fast && erHit ? 1 : 0); erHit = false;
        if (toon && seg(m) > 0) { loss -= 1; await say("(" + TB.monName(m) + "'s Toon move redraws a line of its outline!)"); }
        const before = seg(m);
        ol.set(m, Math.max(0, before - loss));
        if (before > 0 && seg(m) === 0) await say("(" + TB.monName(m) + " fades to a flat white sketch! Its hits won't land until you switch it out.)");
        if (o.circle && B.turn % 3 === 0) await say("(The blank circle grows. Your side of the field gets a little smaller.)");
        if (!S().party.some((p) => p.hp > 0 && seg(p) > 0)) { await say("(Every outline on your team is blank.)"); B.forceEnd = "lose"; }
      } });
    return r;
  }

  TB.TOO4 = {
    // ---------- TOO-M06: Lightbox Studios ----------
    async sage() {
      if (TB.flag("TOO_SAGE_2")) { await say("SAGE", "I'm guarding the door! Nobody gets past me! ...Except you. And people with snacks. Go!"); return; }
      await say("(Sage is crouched behind a trash can wearing a fake mustache.)");
      await say("SAGE", "Psst! {PLAYER}! It's me! Sage! In disguise!");
      if (TB.flag("INTERLUDE_2_DONE")) {
        await say("SAGE", "Partner! I knew you'd show. The hideout's under Sound Stage Zero.");
        await say("SAGE", "Same plan as the Blank Village. You hit the boss, I keep the grunts off your back. We've got this. We've ALWAYS had this. Okay, mostly since recently. Go!");
      } else {
        await say("SAGE", "I followed the grey hoodies here. Their hideout's under Sound Stage Zero. Locked tight.");
        await say("SAGE", "I was gonna bust in alone and be the big hero. Like Lexa would. ...But I saw what happened to {RIVAL_STARTER} last time I went in alone. Kind of. In my head.");
        await say("SAGE", "So. Plot twist. You go in. I'll guard the door and stop any grunts from following you.");
      }
      await say("SAGE", "The door's locked. Real lock. Not a painted one. I checked. With my face.");
      const c = await choose(["Use the Spire Key", "Use a Painted Tunnel"], "How do you open the door?");
      if (c === 1 && S().bag.painttunnel > 0) {
        S().bag.painttunnel--;
        await say("(You paint a door on the wall. Sage stares.)");
        await say("SAGE", "You can just DO that?");
        await say("(It works. Toonvale rules.)");
      } else {
        if (c === 1) await say("(You don't have a Painted Tunnel. The Spire Key it is.)");
        await say("(The ink key melts into the lock. CLICK.)");
      }
      await say("(Sage gives you a thumbs-up and adjusts the mustache.)");
      TB.setFlag("TOO_SAGE_2");
      TB.save();
    },
    async frame() {
      if (!TB.flag("TOO_S04_ON") || TB.flag("TOO_S04_FRAME")) { await say("A cutting desk covered in film strips. Little frames of cartoon mice, cows and very surprised ducks."); return; }
      if (!TB.flag("TOO_SAGE_2") && !TB.flag("TOO_SHARD")) { await say("(The film editor shakes their head. 'Closed set, kid. Grey hoodies all over the lot. Come back when things calm down.')"); return; }
      TB.setFlag("TOO_S04_FRAME");
      await say("(You pick a fresh frame off the top of the pile: a black-and-white mouse, mid-wink.)");
      await notice("Got a New Frame for Flicker! (Remastered: " + ["TOO_S04_PAINT", "TOO_S04_SOUND", "TOO_S04_FRAME"].filter((f) => TB.flag(f)).length + " of 3)");
    },
    async smudge() {
      if (GREY.some((id) => !beat(id))) { await say("(Admin Smudge sits alone in the front row of an empty theater. He doesn't turn around.)"); return; }
      await say("(At the back of the vault: a projector pointed at a blank screen. The Laughter Taleshard is wired into it. Grey. Admin Smudge sits alone in the front row of an empty theater.)");
      await say("ADMIN SMUDGE", "Do you know what this projector does? It shows a Realm what it's worth.");
      await say("ADMIN SMUDGE", "When the Taleshard is fully grey, I'll press play. And Toonvale will watch... a blank screen. Forever. No gags. No mistakes. Nothing to laugh at.");
      await say("ADMIN SMUDGE", "Then the Editor gets his shard, and I get my quiet.");
      if (TB.flag("EDMUND_KNOWN")) {
        await choose(["Edmund is lying to you."]);
        await say("ADMIN SMUDGE", "...You know his name. He never told me his name.");
      }
      await say("ADMIN SMUDGE", "Enough. Let's make this quick. I've never seen the point of an encore.");
      await say("(Blackout Ink drips from the ceiling. Each turn, one of your moves will be redacted for a turn.)");
      let red = null;
      const restore = () => { if (red) { red.mv.pp = red.pp; red = null; } };
      const team = [mon("Fledgedge", 63), raw("Mysterhound", 63), raw("Rocketyote", 64), raw("Twisterdevil", 64), mon("Squeakit", 65)];
      let r;
      try {
        r = await TB.battle({ bg: "grass", noWhiteout: true, trainer: { name: "ADMIN SMUDGE", look: L.smudge, team, lastLine: "...Finish it.", winLines: ["..."], loseLines: ["...Predictable."], prize: 6000 },
          hud: () => (red ? "BLACKOUT INK: " + TB.MOVES[red.mv.id].name + " is redacted" : "BLACKOUT INK"),
          onTurn: async (B) => {
            restore();
            const mvs = B.me.moves.filter((m) => m.pp > 0);
            if (mvs.length < 2) return;
            const mv = mvs[Math.floor(Math.random() * mvs.length)];
            red = { mv, pp: mv.pp }; mv.pp = 0;
            await say("(Blackout Ink splashes over " + TB.monName(B.me) + "'s moves! " + TB.MOVES[mv.id].name + " is redacted for a turn.)");
          } });
      } finally { restore(); }
      if (r !== "win") { TB.healParty(); await say("(Your team picks itself up. Smudge hasn't moved. Talk to him when you're ready to try again.)"); return; }
      await say("(Smudge stands very still. His team is dizzy, seeing stars. He looks at the projector.)");
      await say("ADMIN SMUDGE", "It doesn't matter. Even if you take it back, I'm still a mistake. A smudge. And everyone will still laugh at me.");
      const c = await choose(["Laughing AT and WITH are different.", "Slip on your own Banana Peel", "You're a happy accident."], "How do you answer?");
      if (c === 0) await say("ADMIN SMUDGE", "...Different how?");
      else if (c === 1) await say("(WHOOP! SPLAT! You lie flat. {LEAD} lands on top of you. BOING.)");
      else await say("ADMIN SMUDGE", "A... happy accident?");
      await TB.moment("SP-TOO-15");
      await say("({LEAD} trips over the projector cord. The projector flips on. The blank screen fills with light. The light hits the shelves, and the frozen grey sketches start to wobble.)");
      await say("(A half-drawn rabbit sneezes. Its ears fly off. They land on a pencil hero's head. The hero wears them like a hat.)");
      await say("({STARTER} tries to catch the ears, misses, and gets stuck in a film can. Its feet wave in the air.)");
      TB.moment(null);
      await say("(Silence. Then a tiny sound.)");
      await say("ADMIN SMUDGE", "...pfft.");
      await say("ADMIN SMUDGE", "Pfffft. Hrk. No. No, no, no, I don't... I don't DO this...");
      await say("ADMIN SMUDGE", "Heh. Heh heh. HA. HA HA HA HA HA!");
      await TB.moment("SP-TOO-16", "flash");
      await say("(Admin Smudge laughs. A real laugh, big and wheezy and a little squeaky. His flat line of a mouth bends into a curve. The Laughter Taleshard flares, and for the first time it bursts into full rainbow color.)");
      await say("(Color spills out of the projector, onto the shelves. The grey sketches fill in, one by one, laughing too.)");
      TB.moment(null);
      await say("ADMIN SMUDGE", "It's... it's so STUPID. The ears! The feet! Why is that funny? Why is that SO funny?!");
      await say("ADMIN SMUDGE", "And nobody was laughing at me. We were all just... laughing. Oh. Oh, THAT'S what it's like. That's what everyone's been doing all this time.");
      await say("(Smudge pulls the Taleshard free and holds it out. It stays bright in his hand.)");
      await say("ADMIN SMUDGE", "Take it back to the Pen. Tell her... tell her the oopsie says sorry. And thanks. For the joke. I finally got one.");
      await say("(He pulls off his ink-smeared Redactor badge. It splats on the floor like a blot.)");
      await say("ADMIN SMUDGE", "I think I'll stay here a while. Somebody should help finish these cartoons. Turns out I'm good at being a mistake. Most cartoons start as one.");
      TB.setFlag("TOO_SMUDGE_LAUGHED");
      return this.returnShard();
    },
    async returnShard() {
      await fadeTo("too_spire", 9, 7, "up");
      await say("(The Inkwell Spire. You set the Laughter Taleshard back in its nib-shaped shrine.)");
      TB.setFlag("TOO_SHARD"); S().shards = (S().shards || 0) + 1; S().coins += 5000;
      await TB.moment("SP-TOO-17", "flash");
      await say("(Laughter rings out from every corner of Toonvale at once. Inkara rises, bright and full of color again.)");
      await say("(She draws in the air: a smiling sun, crooked on purpose. Then a little picture of {PLAYER} and {STARTER}. The picture floats down and becomes a small glowing crystal.)");
      TB.moment(null);
      await say("MADAME MYSTERY", "(puffing up the last stairs) A Taleshard Echo, dearie. A glowing copy. The real shard stays home, where it belongs.");
      await say("MADAME MYSTERY", "The guardians only give those to friends. Some Echoes can even hold them. Pebblox-kind, I hear.");
      TB.give("laughecho", 1); await notice("Got the Laughter Taleshard Echo and 5,000 coins!");
      await say("(Inkara looks over at the Erasure Crater, the blank white circle. Her glow dims a little. Then she curls up to rest.)");
      await this.lexa();
      TB.setFlag("TOO_COMPLETE");
      await say("★ Toonvale: the Laughter Taleshard is home ★");
      TB.save();
    },
    // TOO-M06 epilogue
    async lexa() {
      if (TB.flag("TOO_LEXA_CRATER")) return;
      TB.setFlag("TOO_LEXA_CRATER");
      await say("(A tall young woman stands at the edge of the blank white circle. Long coat, hands in pockets. Lexa.)");
      await say("LEXA", "...");
      await say("LEXA", "Do you know what used to be here?");
      const c = await choose(["The Eraser.", "No."]);
      await say("LEXA", c === 0 ? "Mm. You've been listening." : "The Eraser. Taken. A long time ago.");
      await say("LEXA", "When something is erased, it leaves a shape behind. If you know how to look.");
      await say("(She kneels and touches the blank ground. Just for a second, a faint outline glows: a huge, chunky beast.)");
      await say("LEXA", "Whoever took it still has it. And whatever he's planning, he'll need it.");
      await say("LEXA", "Tell Sage... no. Never mind. Keep going.");
      await say("(She walks away into the clouds. When you look back, the outline is gone.)");
    },
    async smudgeLater() {
      const lines = TB.flag("TOO_PACT_ERAZOR") ? ["Erazor tidied my sleeve. Just the smear. I'm a KEEPER. Hah!"]
        : TB.flag("TOO_PACT_INKARA") ? ["You signed a Pact with the Pen? She drew me a hat yesterday. It's crooked. I love it."]
        : ["Hey. It's you. I'm finishing the cartoons. This one's a cow who's afraid of milk. It's going well.", "I tried telling a joke yesterday. Nobody laughed. Then I tripped over the cord. EVERYBODY laughed. I laughed too. Is that how it works? I think that's how it works."];
      for (const l of lines) await say("SMUDGE", l);
    },
    // ---------- TOO-S05: Director's Cut ----------
    async reel() {
      if (TB.flag("TOO_S05_DONE")) { await say("DIRECTOR REEL", "My star! The short's in the edit. I'll see you at the Grand Anthology. Bring your A-material."); return; }
      if (!TB.flag("TOO_SHARD")) { await say("DIRECTOR REEL", "CUT! No, no, nobody's laughing, the whole lot's gone grey! I can't shoot a comedy like this! Closed set!"); return; }
      await say("(A tall man in a beret and scarf with a megaphone. He speaks only in movie terms.)");
      await say("DIRECTOR REEL", "CUT! No, no, the lighting's all wrong! ...Oh, it's you. The Echoweaver who saved Toonvale.");
      await say("DIRECTOR REEL", "Director Reel. I'm making a short about it. But I need a star. Take one! Scene one: the hero runs. Scene two: the hero trips. Scene three: the hero BATTLES.");
      await say("(Scene one: you walk across the set. Scene two: a Banana Peel lands on your mark, right on cue. WHOOP! SPLAT!)");
      await say("DIRECTOR REEL", "Beautiful! Raw! Real! Now, scene three. My Echo is the co-star. Places!");
      const team = [mon("Squeakit", 64), raw("Contraptor", 64), raw("Bubblebod", 64)];
      const r = await TB.battle({ bg: "grass", noWhiteout: true, trainer: { name: "DIRECTOR REEL", look: L.director, team, winLines: ["And... CUT! That's a wrap! Print it! Frame it! Hang it in my office!"], loseLines: ["Let's go again from the top. Even legends need a second take."], prize: 3000 } });
      TB.healParty();
      if (r !== "win") return;
      TB.setFlag("TOO_S05_DONE"); TB.give("goldenpencil", 1); S().coins += 5000;
      await say("DIRECTOR REEL", "For you: the Golden Pencil. It drew our very first storyboard. Use it on an Inkdrake and it'll color itself in. Paint-fire and motion lines!");
      await notice("Got the Golden Pencil and 5,000 coins!");
      await say("DIRECTOR REEL", "And Echoweaver? I'll see you at the Grand Anthology. Bring your A-material.");
    },
    // ---------- TOO-T1: the Nib Crest and Inkara ----------
    async nanaLater() {
      if (!TB.flag("TOO_SHARD")) return false;
      if (!TB.flag("TOO_SEAL_4")) { await say("NANA NIB", "You brought our laughter home, sweetie! Listen to 'em! ...Now go earn Madame Mystery's Seal. The Pen won't test anyone with a Seal missing."); return true; }
      if (TB.flag("TOO_PACT_INKARA")) return false;
      if (!TB.flag("TOO_CREST_INKARA")) {
        TB.setFlag("TOO_CREST_HINT");
        await say("NANA NIB", "Four Seals and the laughter back. My, my. The Pen'll want to meet you proper.");
        await say("NANA NIB", "She left her Crest where she drew her very first line. The Opening Title Card. Out at Inkdrip Trail, behind the big spilled inkwell.");
        await say("NANA NIB", "You can't walk there, though. It's a picture of a door. Ya need a door of your own to get in. Know what I mean?");
        return true;
      }
      await say("NANA NIB", "Got the Nib Crest, have you? Then up the Spire with you, sweetie. She's waitin'. She's been waitin' since you were a doodle.");
      return true;
    },
    async crestWell() {
      if (!TB.flag("TOO_CREST_HINT") || TB.flag("TOO_CREST_INKARA")) { await say("A giant inkwell, tipped on its side. Ink still drips from the lip. Behind it you can just see a painted picture of a door."); return; }
      if (!(S().bag.painttunnel > 0)) { await say("(Behind the inkwell: a painted picture of a door. You need a door of your own. A Painted Tunnel would do it. Gagsmith Gertie sells them.)"); return; }
      const c = await choose(["Use a Painted Tunnel", "Not now"], "Paint a door on the picture?");
      if (c !== 0) return;
      S().bag.painttunnel--;
      await say("(You slap the Painted Tunnel over the painted door. It opens, and you step into a hand-drawn title card.)");
      await TB.moment("SP-TOO-18");
      await say("(Big curly letters read TOONVALE. In the dot of the 'i' floats a silver pen nib.)");
      await say("(Film crackle. A tinny voice, like an old recording:) ???: 'Every story starts with one line. Make yours a good one.'");
      TB.moment(null);
      TB.setFlag("TOO_CREST_INKARA"); TB.give("nibcrest", 1);
      await notice("Got the Nib Crest!");
      TB.save();
    },
    async spireShrine() {
      if (!TB.flag("TOO_SHARD")) { await say(TB.flag("TOO_MANOR_SOLVED") ? "The nib-shaped shrine is empty. Inkara lies coiled around it, pale and faded." : "A nib-shaped shrine. Inkara is coiled around it."); return; }
      if (TB.flag("TOO_PACT_INKARA")) { await say("The Laughter Taleshard glows in its shrine, every color at once. Somewhere far below, somebody is laughing."); return; }
      if (!TB.flag("TOO_CREST_INKARA")) { await say("(The Laughter Taleshard is home. Inkara rests around it, bright again. She opens one eye at you, then closes it. Not yet.)" + (TB.flag("TOO_SEAL_4") ? " (Nana Nib in Gigglesburg might know what she's waiting for.)" : "")); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. The Mistwhistle Healing Inn can patch them up."); return; }
      return this.inkaraTrial();
    },
    async inkaraTrial() {
      await TB.moment("SP-TOO-19", "flash");
      await say("(Inkara uncoils, enormous and bright. She draws a circle of rainbow light around you. She points her nib at your team. Their outlines start to glow and flicker.)");
      TB.moment(null);
      await say("The Pen wants to see if your story is worth finishing.");
      await say("(Trial rule, Hold the Line: each Echo has an Outline meter of 5. One segment fades each turn it's in battle. Toon moves redraw a segment. A blank Echo's hits won't land; switch it out. Win before your whole team is blank.)");
      const p = await choose(["Begin the Trial", "Not yet"], "Face Inkara's Trial?");
      if (p !== 0) { await say("(Inkara draws a little clock with a smiley face. She'll wait.)"); return; }
      const r = await outlineTrial(TB.makeMon(sp("Inkara"), 65), { intro: "Inkara, the Pen, draws herself up to her full height!" });
      if (r !== "win") { await say("(Your team's outlines gently fill back in. Inkara draws a 'try again' sign with a smiley face.)"); TB.healParty(); return; }
      await say("(Inkara stops. She draws a little picture of {STARTER} with a crown, then a second, a pencil sketch of the Pact. You sign it with the Lorebook. A splash of every color.)");
      TB.setFlag("TOO_PACT_INKARA");
      await say("You signed a Pact with Inkara, the Pen!");
      await pact("Inkara", 67);
      if (TB.flag("TOO_PACT_ERAZOR")) await this.bothPacts();
      TB.save();
    },
    // ---------- TOO-T2: Erazor comes home (after Interlude III) ----------
    async crater() {
      if (TB.flag("INTERLUDE_3_DONE") && TB.flag("TOO_SEAL_4") && !TB.flag("TOO_PACT_ERAZOR")) return this.erazor();
      if (TB.flag("TOO_PACT_ERAZOR")) { await say("The Erasure Crater. It isn't blank any more. Somebody has drawn a little house in it. Somebody else has erased the chimney. Somebody has drawn it back."); return; }
      await say(TB.flag("TOO_LEXA_CRATER") ? "The Erasure Crater. A perfectly blank white circle. If you look very hard, you can almost see the outline Lexa showed you. Almost." : "The Erasure Crater. A perfectly blank white circle. Nothing grows here. Nothing is drawn here.");
    },
    async erazor() {
      if (!TB.flag("TOO_ERAZOR_HOME")) {
        await say("PIP NEWSREEL", "EXTRA! EXTRA! Somethin's at the Spire! Big, pink and grumpy!");
        await TB.moment("SP-TOO-20");
        await say("(A giant pink-and-grey rubber eraser beast lies curled in the blank circle. Crumbs drift around it. Erazor looks tired. Its edges are worn round.)");
        await say("(Inkara swoops down from the Spire. She stops. She draws a single shaky question mark. Erazor rubs it out, very gently. Then draws, with its own crumbs, an exclamation mark back.)");
        await say("(Inkara curls around Erazor. They squabble at once: she draws a line, it erases it, she draws it again.)");
        TB.moment(null);
        await say("PIP NEWSREEL", "They're fightin'! ...No. They're HUGGIN'. It's both! It's both!");
        await say("(All around Toonvale, Inkara's old oopsies fix themselves. The crooked sun straightens. Then bends back crooked. Erazor looks at the crooked sun. It decides to leave that one alone.)");
        await say("NANA NIB", "(arriving, out of breath) Draw, fix. Draw, fix. That's the sound of a world bein' finished right. You freed it from that red pen, sweetie. I can see it in its crumbs. It knows you.");
        await say("(Erazor nudges you. A pink rubber medallion pops out: the Rubber Crest.)");
        TB.give("rubbercrest", 1); TB.setFlag("TOO_ERAZOR_HOME"); TB.setFlag("TOO_CREST_ERAZOR");
        await notice("Got the Rubber Crest!");
        if (TB.flag("TOO_SMUDGE_LAUGHED")) {
          await say("(Smudge peeks out from behind a rock. Erazor looks at him and raises its eraser end... then gently rubs a smear of ink off his sleeve. Just the smear. Smudge stays. He laughs.)");
          await say("SMUDGE", "It's not erasing me. It's just... tidying. Hah! I'm a KEEPER!");
        }
        TB.save();
      }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. The Mistwhistle Healing Inn can patch them up."); return; }
      const p = await choose(["Begin the Trial", "Not yet"], "Erazor rises. Face its Trial?");
      if (p !== 0) { await say("(Erazor settles back into the crater. It will wait. It's good at waiting.)"); return; }
      await say("(Trial rule, Don't Get Rubbed Out: like Inkara's Outline meters, but faster. One segment per turn, plus one more every time Erazor hits. Every 3 turns the blank circle grows." + (S().party.some((m) => TB.CREATURES[m.species].name === "Inkara") ? " Inkara is with you: she'll redraw your team once." : "") + ")");
      const r = await outlineTrial(TB.makeMon(sp("Erazor"), 65), { intro: "Erazor rises. Behind it, the world goes blank in a growing circle!", fast: true, circle: true, inkaraHelp: true });
      if (r !== "win") { await say("(Erazor gently brushes your team's crumbs off. They fill back in. It waits.)"); TB.healParty(); return; }
      await say("(Erazor erases the space between you and it. Then Inkara draws a Pact on the blank space.)");
      TB.setFlag("TOO_PACT_ERAZOR");
      await say("You signed a Pact with Erazor, the Eraser!");
      await pact("Erazor", 67);
      if (TB.flag("TOO_PACT_INKARA")) await this.bothPacts();
      TB.save();
    },
    async bothPacts() {
      await say("(Inkara draws a line. Erazor erases half of it. Inkara draws it back, thicker. Erazor sighs a little cloud of crumbs.)");
      await say("(In battle, side by side, they will both Awaken: Inkara's Final Cut Form and Erazor's Delete Form. Draw, fix.)");
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("TOO_MANOR_SOLVED")) return rows;
      if (!TB.flag("TOO_SHARD")) {
        rows.push({ label: "○ The Grey Room", sub: TB.flag("TOO_SAGE_2") ? "Under Sound Stage Zero, Lightbox Studios. Smudge is waiting" : "Lightbox Studios, east of Mistwhistle Village. Sage is hiding by Sound Stage Zero" });
        return rows;
      }
      rows.push({ label: "✓ The Laughter Taleshard", sub: "Home in the Inkwell Spire. Toonvale's story is complete", dim: true });
      if (!TB.flag("TOO_PACT_INKARA")) {
        rows.push({ label: "○ Inkara, the Pen", sub: !TB.flag("TOO_SEAL_4") ? "Earn all four Toonvale Seals first" : !TB.flag("TOO_CREST_HINT") ? "Ask Nana Nib in Gigglesburg about the Pen" : !TB.flag("TOO_CREST_INKARA") ? "Use a Painted Tunnel on the big inkwell at Inkdrip Trail" : "Bring the Nib Crest to the Inkwell Spire's shrine" });
      } else rows.push({ label: "✓ Inkara, the Pen", sub: "Pact made", dim: true });
      if (TB.flag("INTERLUDE_3_DONE")) rows.push(TB.flag("TOO_PACT_ERAZOR") ? { label: "✓ Erazor, the Eraser", sub: "Pact made", dim: true } : { label: "○ Erazor, the Eraser", sub: "Something big and pink is at the Erasure Crater" });
      if (!TB.flag("TOO_S05_DONE")) rows.push({ label: "○ Director's Cut", sub: "Director Reel wants a star. Sound Stage One, Lightbox Studios" });
      return rows;
    },
  };
  Object.assign(TB.TOO, {
    nanaLater: () => TB.TOO4.nanaLater(),
    crestWell: () => TB.TOO4.crestWell(),
    spireShrine: () => TB.TOO4.spireShrine(),
    crater: () => TB.TOO4.crater(),
  });
  TB.TOO_JOURNAL.push(() => TB.TOO4.journalRows());
})(window.TB);
