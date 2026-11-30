// Taleborn: Capeworth part 4. The Cancelled Issue (CAP-M05: the stamp doors, Gary, the cages or the vault, Admin Null),
// the Sentinel (CAP-M06: the gravity deck, the Sovereigns' Hall, Null's monologue battle, the airlock, the Valor
// Taleshard), Steele's and Mayhem's Crest quests (CAP-S11, CAP-S12) and the two Sovereign Trials: Aegisor's City Meter
// (CAP-T1) and Malefax's Offers (CAP-T2).
// Story source: story/03_CAPEWORTH.md (Sections 6 and 10).
// Levels: Null 46 to 50, the Sovereigns at Lv 50 (story says 60; same reason as Sakuraden's Trials), Pacts at Lv 52.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Capeworth", { battleBg: "comicnight", floor: "#3a3a44", floor2: "#30303a", wall: "#1e1e24", carpet: "#5a5a68" });
  const { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, fadeTo } = K;
  const L = TB.LOOKS;
  const cap = (t) => say("CAPTION", t);
  Object.assign(L, { gary: { shirt: "#8a8a8a", hair: "#3a2a1a", pants: "#3a3a48", hood: "#8a8a8a" }, aegis: { shirt: "#f2c232", hair: "#f2c232", pants: "#ffffff" } });
  TB.ITEMS.keycard = { name: "Sentinel Keycard", desc: "Admin Null's keycard. Steele Tower's teleporter reads it.", key: true, price: 0 };
  TB.ITEMS.valorecho = { name: "Valor Taleshard Echo", desc: "A copy of Capeworth's heart story, made of light. Pebblox collect these.", key: true, price: 0 };
  TB.ITEMS.fakecrown = { name: "Fake Crown", desc: "Queen Mayhem's old fake crown. Mayhem Isle folk bow when you wear it. As a joke.", key: true, price: 0 };

  // ======================================================================
  //  THE CANCELLED ISSUE (the old printing plant under the harbor)
  // ======================================================================
  const plantExit = { map: "cap_harbor", x: 29, y: 8 };
  function drawPress(px, py, t, label) {
    TB.rr(px + 2, py - 30, 60, 86, 6, "#4a4a58", "#101018", 3);
    ctx.fillStyle = "#2a2a30"; ctx.fillRect(px + 10, py - 20 + Math.abs(Math.sin(t * 3)) * 16, 44, 10);
    ctx.fillStyle = "#f4f4f4"; ctx.fillRect(px + 10, py + 30, 44, 8);
    if (label) TB.text(label, px + 32, py - 50, 16, "#ffe08a", "center", 900);
  }
  function drawStamp(px, py, t) { TB.rr(px + 10, py + 4, 44, 50, 6, "#8a5a34", "#101018", 3); TB.text("PRINT", px + 32, py + 20, 14, "#7ae07a", "center", 900); TB.text("CANCEL", px + 32, py + 40, 14, "#ff7a7a", "center", 900); }
  function drawCage(px, py, t, open) {
    ctx.strokeStyle = "#8a8a9a"; ctx.lineWidth = 4; ctx.strokeRect(px + 6, py + 4, 52, 52);
    if (!open) { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(px + 10 + i * 11, py + 4); ctx.lineTo(px + 10 + i * 11, py + 56); ctx.stroke(); } TB.drawIcon(sp("Gigglet"), px + 14, py + 10, 36, 0); }
  }
  const ci1 = room("ci_1", { name: "The Cancelled Issue: Press Floor", w: 15, h: 12, exit: plantExit,
    build: (g) => { rect(g, 1, 6, 13, 6, "W"); put(g, 3, 6, "c"); put(g, 11, 6, "c"); [[2, 3], [5, 2], [9, 2], [12, 3]].forEach(([x, y]) => put(g, x, y, "|")); put(g, 7, 8, "|"); put(g, 1, 10, "|"); },
    extra: {
      npcs: [
        blocker({ id: "ci_g1", x: 11, y: 7, look: L.grunt, dir: "down", trainer: { id: "ci_g1", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Gemfist", 46), mon("Cackleyena", 46)],
          intro: ["Halt! Password? ...That's not the password. The password is 'halt.'"], winLines: ["Halt. HALT. ...Nobody ever halts."], prize: 1300 } }, 1, 0),
        { id: "ci_sage", x: 4, y: 9, look: L.sage, dir: "up", cond: () => TB.flag("CAP_M05_ON") && !TB.flag("CAP_M05_DONE"), talk: async () => { await say("SAGE", "I've got the door! Nobody gets in! Or out! Or... look, just go stamp something!"); } },
      ],
      objects: [
        { x: 7, y: 8, draw: (px, py, t) => drawStamp(px, py, t), use: () => TB.CAP4.stamp() },
        ...[[2, 3], [5, 2], [9, 2], [12, 3]].map(([x, y]) => ({ x, y, draw: (px, py, t) => drawPress(px, py, t) })),
      ],
      signs: [{ x: 1, y: 10, text: ["A faded poster: 'THE CANCELLED ISSUE. Where stories went when nobody wanted them.'", "Someone has scrawled underneath: 'Doors are stamped PRINT or CANCEL. A cancelled story goes DOWN, not on. — Q.M.'"] }],
    } });
  ci1.warps.push(
    { x: 3, y: 6, to: "ci_1", tx: 7, ty: 10, dir: "up", cond: () => false, blockedText: ["(A door stamped PRINT. It's locked from the other side. Somebody wrote 'NOPE' on it.)"] },
    { x: 11, y: 6, to: "ci_2", tx: 7, ty: 10, dir: "up", cond: () => TB.flag("CAP_CI_STAMP") && beat("ci_g1"), blockedText: ["(A heavy door. Its stamp plate is blank. Use the stamp machine in the middle of the floor.)"] });
  ci1.onEnter = async () => { TB.banner("The Cancelled Issue"); };

  const ci2 = room("ci_2", { name: "The Cancelled Issue: Press Room", w: 15, h: 12, exit: { map: "ci_1", x: 11, y: 7 },
    build: (g) => { rect(g, 1, 5, 13, 5, "W"); put(g, 7, 5, "c"); put(g, 7, 0, "c"); put(g, 7, 1, "c"); [[2, 7], [3, 7], [4, 7], [10, 7], [11, 7], [12, 7]].forEach(([x, y]) => put(g, x, y, "|")); put(g, 1, 2, "|"); put(g, 13, 2, "|"); },
    extra: {
      npcs: [
        blocker({ id: "ci_gary", x: 7, y: 5, look: L.gary, dir: "down", trainer: { id: "ci_gary", name: "REDACTOR GRUNT GARY", sight: 3, team: () => [mon("Gemfist", 47), mon("Titanox", 47)],
          intro: ["Not you again! I'm still mad about the pizza!"], winLines: ["Okay. Real talk. The boss isn't evil. He's just... really, really tired of being ignored."], prize: 1500 } }, -1, -1),
      ],
      objects: [
        ...[2, 3, 4].map((x) => ({ x, y: 7, draw: (px, py, t) => drawCage(px, py, t, TB.flag("CAP_CAGES_OPEN")), use: () => TB.CAP4.cages() })),
        ...[10, 11, 12].map((x) => ({ x, y: 7, draw: (px, py, t) => { TB.rr(px + 6, py + 4, 52, 52, 8, TB.flag("CAP_VAULT_OPEN") ? "#3a3a44" : "#c8a040", "#101018", 3); }, use: () => TB.CAP4.cages() })),
        { x: 1, y: 2, draw: (px, py, t) => drawPress(px, py, t, "VOLUME ONE"), use: () => TB.CAP4.volumeOne() },
        { x: 13, y: 2, draw: (px, py, t) => drawPress(px, py, t, "VOL. 99") },
      ],
    } });
  ci2.warps.push({ x: 7, y: 0, to: "ci_3", tx: 7, ty: 8, dir: "up", cond: () => TB.flag("CAP_CAGE_CHOICE") || TB.flag("CAP_M05_DONE"), blockedText: ["(Two switches by the stairs blink at you: CAGES and VAULT. A timer ticks. Only one before the guards come back.)"] });

  const ci3 = room("ci_3", { name: "Null's Office", w: 15, h: 10, exit: { map: "ci_2", x: 7, y: 1 },
    build: (g) => { rect(g, 5, 1, 9, 1, "|"); rect(g, 1, 4, 2, 4, "K"); rect(g, 12, 4, 13, 4, "K"); },
    extra: {
      npcs: [{ id: "ci_null", x: 7, y: 2, look: L.null, dir: "down", cond: () => !TB.flag("CAP_M05_DONE"), talk: () => TB.CAP4.nullOffice() }],
      objects: [{ x: 7, y: 1, draw: (px, py) => { for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#e8e8e8" : "#f8f8f8"; ctx.fillRect(px - 8 + i * 2, py + 10 - i * 10, 80, 12); } } }],
    } });
  ci3.triggers = [{ x: 6, y: 4, w: 3, h: 1, cond: () => !TB.flag("CAP_M05_DONE"), run: () => TB.CAP4.nullOffice() }];

  // ======================================================================
  //  THE SENTINEL (the orbiting watchtower)
  // ======================================================================
  const space = { floor: "#c8ccd8", floor2: "#b8bccc", wall: "#5a6278", carpet: "#3c6ef0", battleBg: "space" };
  function stars() { const t = TB.world.time || 0, w = TB.W / TB.ZOOM, h = TB.H / TB.ZOOM; ctx.fillStyle = "rgba(10,10,40,0.12)"; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 40; i++) { const x = (i * 211) % w, y = (i * 97 + t * 4) % h; ctx.fillRect(x, y, 2, 2); } }
  const sn1 = room("sn_1", Object.assign({ name: "The Sentinel: Gravity Deck", w: 15, h: 12, exit: { map: "cp_steele", x: 7, y: 2 },
    build: (g) => { rect(g, 1, 7, 13, 7, "W"); rect(g, 1, 4, 13, 4, "W"); put(g, 7, 7, "c"); put(g, 7, 4, "c"); put(g, 7, 0, "c"); put(g, 7, 1, "c"); },
    extra: {
      npcs: [
        blocker({ id: "sn_g1", x: 7, y: 7, look: L.grunt, dir: "down", trainer: { id: "sn_g1", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Jestrix", 46), mon("Cackleyena", 47)],
          intro: ["I've never been to space! I don't like it! It's pointy!"], winLines: ["Can I go home? Is down that way? Which way is down?"], prize: 1400 } }, -1, -1),
        blocker({ id: "sn_g2", x: 7, y: 4, look: L.grunt, dir: "down", trainer: { id: "sn_g2", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Gemfist", 47), mon("Armorantle", 47)],
          intro: ["If we blank the city, what do we do on weekends?"], winLines: ["Weekends. I want weekends."], prize: 1400 } }, 1, -1),
        { id: "sn_mop", x: 11, y: 9, look: L.shop, dir: "left", talk: async () => { await say("MR. MOPSWORTH", "I mop in space. Gravity panels make it tricky. The bucket's on the ceiling. Heal up, kid. I've got a first aid kit. It's also on the ceiling."); TB.healParty(); await say("(Your Echoes are fully rested!)"); } },
      ],
      objects: [],
      overlay: stars,
    } }, space));
  sn1.warps[0].tx = 7; sn1.warps[0].ty = 2;
  sn1.warps.push({ x: 7, y: 0, to: "sn_hall", tx: 7, ty: 8, dir: "up" });
  sn1.triggers = [{ x: 5, y: 9, w: 5, h: 1, cond: () => !TB.flag("CAP_GRAVITY_SEEN"), run: async () => { TB.setFlag("CAP_GRAVITY_SEEN"); await say("(A gravity panel flips under your feet! For a second, you're standing on the ceiling. Then you're not. Your stomach is still on the ceiling.)"); } }];
  sn1.onEnter = async () => { TB.banner("The Sentinel"); };

  function drawStatue(px, py, t, who, alive) {
    const gold = who === "aegis";
    ctx.fillStyle = "#6a6a78"; ctx.fillRect(px - 4, py + 30, 72, 26);
    if (alive) TB.drawCreature(sp(gold ? "Aegisor" : "Malefax"), "front", px - 30, py - 110, 140);
    else { ctx.fillStyle = "#e8e8ee"; ctx.fillRect(px + 8, py - 70, 48, 100); ctx.strokeStyle = "#9a9aa8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 20, py - 60); ctx.lineTo(px + 34, py - 20); ctx.lineTo(px + 26, py + 10); ctx.stroke(); }
    ctx.fillStyle = gold ? "rgba(242,194,50,0.25)" : "rgba(60,200,90,0.25)"; if (alive) { ctx.beginPath(); ctx.arc(px + 32, py - 20, 60 + Math.sin(t * 2) * 6, 0, 7); ctx.fill(); }
  }
  const hall = room("sn_hall", Object.assign({ name: "The Sovereigns' Hall", w: 15, h: 10, exit: { map: "sn_1", x: 7, y: 1 },
    build: (g) => { put(g, 3, 3, "|"); put(g, 11, 3, "|"); put(g, 7, 2, "|"); put(g, 7, 0, "c"); },
    extra: {
      npcs: [],
      objects: [
        { x: 3, y: 3, draw: (px, py, t) => drawStatue(px, py, t, "aegis", TB.flag("CAP_SHARD") && !TB.flag("CAP_PACT_AEGISOR")), use: () => TB.CAP4.statue("aegis") },
        { x: 11, y: 3, draw: (px, py, t) => drawStatue(px, py, t, "male", TB.flag("CAP_SHARD") && !TB.flag("CAP_PACT_MALEFAX")), use: () => TB.CAP4.statue("male") },
        { x: 7, y: 2, draw: (px, py, t) => { ctx.fillStyle = "#8a8a9a"; ctx.fillRect(px + 12, py + 20, 40, 36); if (TB.flag("CAP_SHARD")) { ctx.fillStyle = "#ff3a4a"; ctx.beginPath(); const y = py + Math.sin(t * 2) * 4; ctx.moveTo(px + 32, y - 20); ctx.lineTo(px + 46, y + 2); ctx.lineTo(px + 32, y + 22); ctx.lineTo(px + 18, y + 2); ctx.fill(); } },
          use: async () => { await say(TB.flag("CAP_SHARD") ? "The Valor Taleshard, home on its pedestal. It's warm, like a good story." : "An empty pedestal. A red glow should be here."); } },
      ],
      overlay: stars,
    } }, space));
  hall.warps.push({ x: 7, y: 0, to: "sn_deck", tx: 7, ty: 8, dir: "up", cond: () => !TB.flag("CAP_SHARD"), blockedText: ["(The Observation Deck is quiet now. The Beam is just a very big, very broken telescope.)"] });
  hall.onEnter = async () => { TB.banner("The Sovereigns' Hall"); if (!TB.flag("CAP_HALL_SEEN")) await TB.CAP4.hallScene(); };

  const deck = room("sn_deck", Object.assign({ name: "Observation Deck", w: 15, h: 10, exit: { map: "sn_hall", x: 7, y: 1 },
    build: (g) => { rect(g, 4, 1, 10, 2, "|"); },
    extra: {
      npcs: [{ id: "sn_null", x: 7, y: 4, look: L.null, dir: "down", cond: () => !TB.flag("CAP_SHARD"), talk: () => TB.CAP4.nullFinal() }],
      objects: [{ x: 7, y: 1, draw: (px, py, t) => { TB.rr(px - 160, py - 40, 384, 110, 20, "#5a6278", "#101018", 4); ctx.fillStyle = TB.flag("CAP_SHARD") ? "#3a3a44" : "#ff3a4a"; ctx.beginPath(); ctx.arc(px + 32, py + 14, 22 + Math.sin(t * 6) * 3, 0, 7); ctx.fill(); } }],
      overlay: () => { stars(); if (!TB.flag("CAP_SHARD")) { ctx.fillStyle = "rgba(255,180,90,0.08)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
    } }, space));
  deck.triggers = [{ x: 5, y: 6, w: 5, h: 1, cond: () => !TB.flag("CAP_SHARD"), run: () => TB.CAP4.nullFinal() }];

  // ======================================================================
  //  Steele's five rescues (CAP-S11): one spot in each district
  // ======================================================================
  const RESCUES = [
    { map: "cap_plaza", x: 20, y: 22, flag: "CAP_RESCUE_1", lines: ["(A hot-dog cart is rolling downhill, all by itself! You grab the handle.)", "VENDOR: My weenies! My beautiful weenies! ...That came out wrong. Thank you!"] },
    { map: "cap_alley", x: 16, y: 16, flag: "CAP_RESCUE_2", lines: ["(A power line sparks in a puddle. A tiny Tinkerbeetle is trying to fix it with its horn!)", "(You scoop it up just before the next spark. It beeps happily.)"] },
    { map: "cap_sparkton", x: 30, y: 20, flag: "CAP_RESCUE_3", lines: ["(A lab door is jammed. A kid inside is waving through the window.)", "KID: I just wanted to see the robot! The robot was not friendly!"] },
    { map: "cap_harbor", x: 20, y: 9, flag: "CAP_RESCUE_4", lines: ["(A crate swings loose from a crane, right over a sleeping Pebblox. You catch the rope!)", "(The Pebblox opens one eye. It looks almost grateful. Almost.)"] },
    { map: "cap_isle", x: 22, y: 17, flag: "CAP_RESCUE_5", lines: ["(A small Academy student is crying on the boardwalk.)", "STUDENT: I tried to rob a bank but I got lost and now I just want my mom.", "(You walk them back to Mayhem Manor. The Queen tuts, then hugs them.)"] },
  ];
  for (const r of RESCUES) TB.MAPS[r.map].objects.push({ x: r.x, y: r.y, cond: () => TB.flag("CAP_S11_ON") && !TB.flag(r.flag),
    draw: (px, py, t) => { ctx.fillStyle = "rgba(255,80,80," + (0.4 + Math.sin(t * 6) * 0.3) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 32, 24, 0, 7); ctx.fill(); TB.text("!", px + 32, py + 14, 34, "#ffffff", "center", 900); },
    use: () => TB.CAP4.rescue(r) });

  // ======================================================================
  //  the story
  // ======================================================================
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }
  function rivalTeam(lv) {
    const st = S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup";
    return mon(st, lv);
  }
  const NULL_LINES = ["When I was six...", "...my birthday party...", "...nobody came, because...", "...it was the same day as the Hero Day Parade!", "...and THEN, when I was seven—", "...are you even listening? Nobody EVER—"];
  TB.CAP4 = {
    // ---------- CAP-M05 ----------
    async m05start() {
      TB.setFlag("CAP_M05_ON");
      await TB.moment("SP-CAP-15");
      await cap("HALFTONE HARBOR. 11:59 P.M.");
      await cap("THE DOCKS ARE QUIET. TOO QUIET. EXCEPT FOR THAT SEAGULL. HE'S VERY LOUD.");
      TB.moment(null);
      await say("QUEEN MAYHEM", "The old printing plant. 'The Cancelled Issue.' I used it as a lair, ages ago. Terrible acoustics. Lovely trap doors.");
      await say("QUEEN MAYHEM", "Null's down there, darling. I'd bet my crown. My real one. Not the fake one.");
      await say("SAGE", "Plot twist! I'm here too!");
      await say("(Sage drops from a cargo crane and lands badly. They pretend it was on purpose.)");
      if (TB.flag("INTERLUDE_2_DONE")) await say("SAGE", "Partner! Team-up issue! I'll hold off the grunts at the door. You go get that monocle guy.");
      else if (TB.flag("INTERLUDE_1_DONE")) await say("SAGE", "...Hey. Yeah, I'm here. Don't make it weird. I just need to win something. Okay? I'll take the door.");
      else {
        await say("SAGE", "{PLAYER}! I heard there's a Taleshard thief. I'm gonna catch him first. Obviously. You can come too. As my sidekick.");
        const c = await choose(["YOU'RE the sidekick.", "Let's just stop him together."]);
        await say("SAGE", c === 0 ? "Ha! We'll see who gets the cool theme music!" : "...Fine. Together. But I'm narrating.");
        await cap("NO YOU'RE NOT.");
        await say("SAGE", "Who said that?!");
      }
      await say("QUEEN MAYHEM", "The chains are off. In you go. Mind the stamps.");
      TB.save();
    },
    async stamp() {
      if (TB.flag("CAP_CI_STAMP")) { await say("The stamp machine. CANCEL is still inked on the door."); return; }
      const c = await choose(["Stamp PRINT", "Stamp CANCEL"], "The stamp machine clanks. Which stamp goes on the door?");
      if (c === 1) { TB.setFlag("CAP_CI_STAMP"); await say("(KA-CHUNK! The door on the right stamps CANCEL in big red letters and grinds open. A cancelled story goes down. Down you go.)"); return; }
      await say("(KA-CHUNK! PRINT! A trap door opens under your feet! Lovely trap doors.)");
      await say("(You land on a pile of old newspapers. A grunt is napping on them. He is not happy.)");
      const r = await TB.battle({ bg: "comicnight", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team: [mon("Pebblox", 45), mon("Gigglet", 45)], winLines: ["I was NAPPING. In a TRAP. On PURPOSE."], prize: 800 } });
      if (r === "lose") { await TB.whiteout(); return; }
      TB.world.load("ci_1", 7, 10, "up");
    },
    async cages() {
      if (TB.flag("CAP_CAGE_CHOICE")) { await say(TB.flag("CAP_CAGES_OPEN") ? "Empty cages. Somebody left a thank-you giggle scratched on the bars." : "An empty vault, and empty cages. Queen Mayhem's students freed the Echoes later."); return; }
      if (!beat("ci_gary")) { await say("(Cages along the wall hold six Gigglets and two Pebblox, glum and grey. A vault hums beside them. Gary is watching.)"); return; }
      await cap("A CHOICE! THE KIND HEROES AND VILLAINS ARE MADE OF!");
      await say("(Two switches. One opens the cages. One opens Null's treasure vault. A timer starts: only one before the guards return.)");
      const c = await choose(["Free the Echoes!", "Grab the treasure!"]);
      TB.setFlag("CAP_CAGE_CHOICE");
      if (c === 0) {
        TB.setFlag("CAP_CAGES_OPEN");
        await say("(The cages open. The Gigglets giggle with joy. The Pebblox bump their rocky fists against your hand.)");
        await cap("THE EIGHT FREED ECHOES SCATTER... AND THREE OF THEM SHOW YOU A SECRET SHORTCUT!");
        TB.give("herosnack", 3);
        await notice("They leave you 3 Hero Snacks they'd been saving. Sticky, but sweet.");
        await TB.alignAdd(10);
      } else {
        TB.setFlag("CAP_VAULT_OPEN"); TB.give("gildedink", 3);
        await say("(The vault pops. Shiny Ink bottles. The caged Echoes watch sadly.)");
        await notice("Got 3 Gilded Inks!");
        await cap("OUR HERO GRABS THE LOOT. THE ECHOES ARE FREED LATER BY QUEEN MAYHEM'S STUDENTS.");
        await cap("(THE CAPTION WOULD LIKE TO SAY IT IS NOT JUDGING. IT IS JUDGING A LITTLE.)");
        await TB.alignAdd(-10);
      }
    },
    async nullOffice() {
      if (TB.flag("CAP_M05_DONE")) return;
      await TB.moment("SP-CAP-16");
      await say("(A throne made of stacked newspapers. Admin Null turns slowly in a swivel chair.)");
      TB.moment(null);
      await say("ADMIN NULL", "Ah. The Echoweaver. You've come at last. Sit. This will take a while. Every villain deserves a full monologue. Mine has forty-three pages.");
      await say("ADMIN NULL", "Page one. The rain fell on the night I was born, and my mother said—");
      const c = await choose(["Where's the Taleshard?", "(Say nothing and let him talk.)"]);
      if (c === 0) await say("ADMIN NULL", "INTERRUPTED. AGAIN. Fine! Let's skip to the part where I WIN!");
      else { TB.setFlag("CAP_NULL_LISTENED_1"); await say("ADMIN NULL", "...You're listening? Nobody... ahem. Page two can wait. Defend yourself!"); }
      const team = [mon("Cackleyena", 46), mon("Gemfist", 47), mon("Gadgebat", 46), mon("Jestrix", 48)];
      const r = await TB.battle({ bg: "comicnight", trainer: { name: "ADMIN NULL", look: L.null, team, lastLine: "Jestrix! Act three!",
        winLines: ["Impossible! I had a fourth act!"], loseLines: ["And THAT is why you let a villain finish. Now. Page three..."], prize: 5000 } });
      if (r !== "win") { if (r === "lose") await K.lose("cap_null1", team, "Admin Null"); return; }
      await say("ADMIN NULL", "Very well. You beat me here. But here is not where it ends. The Blackout Beam is finished. It's aboard the Sentinel, powered by the Taleshard itself.");
      await say("ADMIN NULL", "At dawn it fires, and Capeworth goes silent. Forever. Ta-ta!");
      await say("(He yanks a lever. A teleporter flashes, and he's gone. His Keycard falls to the floor.)");
      TB.give("keycard", 1); await notice("Got Admin Null's Sentinel Keycard!");
      await say("SAGE", "(running in) Did I miss it? I missed it. I always miss the cool part! Wait, is that a keycard? Plot twist! We can follow him!");
      await say("QUEEN MAYHEM (Pageturner)", "That's a Sentinel Keycard, darling. Take it to Steele. Steele Tower, in the plaza. Now.");
      TB.setFlag("CAP_M05_DONE");
      TB.save();
    },
    // ---------- CAP-M06: Watchtower Down ----------
    async teleporter() {
      if (!TB.flag("CAP_M05_DONE")) { await say("A teleporter pad. It's switched off. A sticky note says 'SENTINEL. KEYCARD ONLY.'"); return; }
      if (!TB.flag("CAP_M06_BRIEF")) { await say("TELEPORTER TECH ZARA", "Commissioner Steele has to sign off first. Talk to him. He's the one with the mustache. ...They all have mustaches. The BIG mustache."); return; }
      const p = await choose(["Teleport to the Sentinel", "Not yet"], "TELEPORTER TECH ZARA: Arms in, feet together, try not to sneeze. Sneezing makes you arrive upside down.");
      if (p !== 0) return;
      await TB.fade(250, true); await TB.fade(150, false); await TB.fade(250, true);
      TB.world.load("sn_1", 7, 10, "up");
      await TB.fade(300, false);
      if (!TB.flag("CAP_SENTINEL_SEEN")) {
        TB.setFlag("CAP_SENTINEL_SEEN");
        await TB.moment("SP-CAP-17");
        await cap("THE SENTINEL. 22,000 MILES ABOVE CAPEWORTH.");
        await cap("(THE CAPTION IS NOT SURE ABOUT THE MILES. IT'S VERY HIGH. IT'S IN SPACE.)");
        TB.moment(null);
      }
    },
    async steele() {
      if (TB.flag("CAP_M05_DONE") && !TB.flag("CAP_M06_BRIEF")) {
        TB.setFlag("CAP_M06_BRIEF");
        await say("COMMISSIONER STEELE", "A Sentinel Keycard. Good work. By the book, I should send a squad. But the teleporter only takes one Echoweaver and their team. So. You're the squad.");
        await say("COMMISSIONER STEELE", "One more thing. Up there, you'll meet the guardians. Aegisor and Malefax. If the Taleshard's gone, they'll be weak. Help them, and they'll remember you.");
        await say("COMMISSIONER STEELE", "The pad's behind me. Go.");
        return;
      }
      if (TB.flag("CAP_SHARD") && TB.flag("CAP_SEAL_4") && !TB.flag("CAP_CREST_AEGIS")) return this.s11();
      await say("COMMISSIONER STEELE", TB.flag("CAP_SHARD") ? "By the book, kid. Always by the book. ...I wrote the book. It's a pamphlet." : "By the book, Echoweaver. Always by the book.");
    },
    async hallScene() {
      TB.setFlag("CAP_HALL_SEEN");
      await TB.moment("SP-CAP-18");
      await say("(Two huge statues flank an empty pedestal: a golden lion-knight with a cape of light, and an iron-masked overlord in a green hooded cloak. Both are cracked and flickering pale white.)");
      TB.moment(null);
      await say("AEGISOR", "(a voice like a trumpet, very faint) ...An Echoweaver. Hear me.");
      await say("MALEFAX", "(a voice like a cold drum) ...Hear US. It speaks for me too, the show-off.");
      await say("AEGISOR", "The thief took our Taleshard. Without it, we are only stone.");
      await say("MALEFAX", "Every hero needs a villain. Every villain needs a hero. I have waited a thousand issues to defeat this lion. I will NOT let a little man with a monocle do it first.");
      await say("AEGISOR", "Go. The Beam is at the top. Save the city.");
      await say("MALEFAX", "...And save it with STYLE.");
    },
    async nullFinal() {
      if (TB.flag("CAP_SHARD")) return;
      await TB.moment("SP-CAP-19");
      await say("(A huge cannon points down at Capeworth. The red Valor Taleshard glows inside it. Dawn light creeps over the planet's edge.)");
      TB.moment(null);
      await say("ADMIN NULL", "You followed me. To SPACE. That's commitment. I respect it. I hate it, but I respect it.");
      await say("ADMIN NULL", "In four minutes the Beam fires and Capeworth goes blank. And then... silence. No more 'MEANWHILE.' No more tubas. No more people talking over me.");
      if (TB.flag("CAP_NULL_LISTENED_1")) {
        await say("ADMIN NULL", "You. You listened before. Two whole pages. Why?");
        const c = await choose(["Everyone deserves to be heard.", "I was just being polite."]);
        await say("ADMIN NULL", c === 0 ? "...Don't. Don't be nice to me. It ruins the scene." : "Polite! Ha! Politeness is how they get you!");
      }
      await say("ADMIN NULL", "Enough! The final battle! And this time, I monologue DURING it!");
      const team = [mon("Jestrix", 48), mon("Gemfist", 48), mon("Vigilbat", 48), mon("Armorantle", 49), mon("Titanox", 50)];
      let line = 0, lastFoe = null;
      const r = await TB.battle({ bg: "space", trainer: { name: "ADMIN NULL", look: L.null, team, lastLine: "Titanox! The FINAL page!",
        winLines: ["No. No, no, no! Not before the ending!"], loseLines: ["You see? Even in space, nobody can stop a proper monologue."], prize: 6000 },
        hud: () => "ADMIN NULL is monologuing: line " + Math.min(line, NULL_LINES.length) + " of " + NULL_LINES.length,
        onTurn: async (B) => {
          const f = B.foe();
          if (lastFoe && f !== lastFoe) { await say("ADMIN NULL", "—HEY! I was in the middle of a SENTENCE!"); }
          lastFoe = f;
          if (line < NULL_LINES.length) await say("ADMIN NULL", NULL_LINES[line++]);
        } });
      if (r !== "win") { if (r === "lose") await K.lose("cap_null2", team, "Admin Null"); return; }
      await say("(The Beam sparks and sputters. The Taleshard pops loose and floats. You grab it.)");
      await say("(The Sentinel shudders. A panel gives way, and Null slides toward an open airlock hatch, clinging to a railing.)");
      await say("ADMIN NULL", "Ah. Hm. This is the part where the villain falls dramatically, isn't it.");
      await cap("QUICK! WHAT DOES OUR HERO DO?!");
      const c1 = await choose(["Grab my hand, Null!", "Villains always lose. Bye."]);
      if (c1 === 0) { await say("(You haul him back. The hatch slams shut. Null sits on the floor, monocle crooked.)"); await say("ADMIN NULL", "You saved me. Even after... all of this."); await TB.alignAdd(15); }
      else { await say("(The safety hatch closes on its own. Null is stuck, safe and furious, in the airlock.)"); await say("ADMIN NULL", "(muffled) That's IT? No final words? I had final words prepared!"); await TB.alignAdd(-15); }
      await say("ADMIN NULL", "...May I finish? The monologue. Just once. Nobody has ever let me finish.");
      const c2 = await choose(["Go ahead. I'm listening.", "Tell it to Commissioner Steele."]);
      if (c2 === 0) {
        TB.setFlag("CAP_NULL_HEARD");
        for (const l of ["I was the youngest of eleven. Eleven! Do you know how loud dinner was?", "Every time I spoke, someone talked over me. My sisters. My brothers. The dog.", "So I started making speeches. Big, dramatic ones. I thought, if I'm loud enough...", "But the bigger my speeches got, the faster people stopped listening.", "Then a man in a white suit found me. He said, 'In a blank world, no one interrupts.'", "He said he'd listen... No. He never listened either. He just gave orders.", "...That's the end. It's shorter than forty-three pages. Turns out most of it was filler.", "Thank you, Echoweaver. You're the first person who ever let me get to the end."]) await say("ADMIN NULL", l);
      } else await say("ADMIN NULL", "Of course. Of course. Story of my life. Which you'll never hear.");
      await TB.fade(300, true); TB.world.load("sn_hall", 7, 5, "up"); await TB.fade(300, false);
      TB.setFlag("CAP_SHARD"); S().shards = (S().shards || 0) + 1;
      await TB.moment("SP-CAP-20", "flash");
      await say("(The Taleshard glows on its pedestal. Light pours down the hall. The two statues crack open, and Aegisor and Malefax step out, whole and shining.)");
      TB.moment(null);
      await say("AEGISOR", "The Valor Taleshard is home. Capeworth breathes again!");
      await say("MALEFAX", "Yes, yes. Very heroic. I suppose I must thank you. (cough) Thank... you. That was painful. Never make me do that again.");
      await say("(Far below, the Valor Signal blazes red. Every blank cape in the city fills back in with color.)");
      await say("AEGISOR", "Echoweaver. Take this. It is a Taleshard Echo: a copy of our heart story, made of light. The real shard stays here, where it belongs.");
      TB.give("valorecho", 1); await notice("Got the Valor Taleshard Echo!");
      await say("MALEFAX", "The rock-fisted ones. The Pebblox. They collect them. It's a whole thing.");
      await say("AEGISOR", "When you have proven yourself in all four of our city's Chapter Halls, and found our Crests, return.");
      await say("MALEFAX", "Then we shall see what you are truly made of. Hero... or otherwise.");
      const a = S().align || 0;
      if (a >= 30) { await say("AEGISOR", "You walk the hero's road. I am proud."); await say("MALEFAX", "Ugh. Another goody-goody. Still... you'd make a magnificent rival."); }
      else if (a <= -30) { await say("MALEFAX", "Oh, I like this one. A little crooked. A little bold."); await say("AEGISOR", "Do not listen to him, Echoweaver. A crooked road can always bend back."); }
      await TB.fade(300, true); TB.world.load("cp_steele", 7, 2, "down"); await TB.fade(300, false);
      await say("(Back in Steele Tower. Officer Bree leads Null away. He waves.)");
      if (TB.flag("CAP_NULL_HEARD")) { TB.setFlag("CAP_NULL_REFORMING"); await say("ADMIN NULL", "Echoweaver! When this is over, I may write a memoir. Short. Very short. And I'll let other people talk at my book signing. Some of the time."); }
      await say("COMMISSIONER STEELE", "The Taleshard's home, the Signal's lit, and nobody fell out of space. By the book. Capeworth owes you. Here. A Master Ink. Use it on something that matters.");
      TB.give("masterink", 1); await notice("Got a Master Ink!");
      await say("COMMISSIONER STEELE", "And when you've got all the Seals in every Realm... I'll see you at the Grand Anthology. I'm the Realm Champion here. And I don't go easy. It's not in the procedure.");
      await cap("THE END...?");
      await cap("NO. JUST THE END OF THIS ISSUE. TO BE CONTINUED!");
      TB.setFlag("CAP_M06_DONE"); TB.setFlag("CAP_COMPLETE");
      await say("★ Capeworth's story is complete! ★");
      await say("The Rift Gate can carry you on. Still to do here: the Sovereign Trials. Gus Panelli at Back Issues knows the old legend.");
      TB.save();
    },
    // ---------- the Crest quests ----------
    async s11() {
      if (!TB.flag("CAP_S11_ON")) {
        TB.setFlag("CAP_S11_ON");
        await say("COMMISSIONER STEELE", "Aegisor's Crest. It's been in my desk drawer for thirty years. By the book, I can only give it to someone who's protected this city. Every part of it.");
        await say("COMMISSIONER STEELE", "Five districts. Five people who need help today. Plaza, Gutter Alley, Sparkton, the harbor, Mayhem Isle. Find them. Look for the trouble. There's always trouble.");
        return;
      }
      const n = RESCUES.filter((r) => TB.flag(r.flag)).length;
      if (n < 5) { await say("COMMISSIONER STEELE", "Rescues: " + n + " of 5. Plaza, Gutter Alley, Sparkton, the harbor, Mayhem Isle. Keep going."); return; }
      TB.setFlag("CAP_CREST_AEGIS");
      await say("COMMISSIONER STEELE", "Five for five. Here. It's heavy. It's supposed to be.");
      await notice("Got Aegisor's Crest!");
      await say("COMMISSIONER STEELE", "Take it to the Sentinel. And don't let the city fall. That's not a figure of speech up there.");
    },
    async rescue(r) {
      for (const l of r.lines) { const m = /^([A-Z][A-Z .']+): (.*)$/.exec(l); if (m) await say(m[1], m[2]); else await say(l); }
      TB.setFlag(r.flag);
      await notice("Rescues for Steele: " + RESCUES.filter((x) => TB.flag(x.flag)).length + " of 5");
      await TB.alignAdd(2);
    },
    async mayhemAfter() {
      if (!TB.flag("CAP_SHARD") || TB.flag("CAP_CREST_MALE")) { await say("QUEEN MAYHEM", "Darling! Come for tea? Come for riddles? Come for both. It's a two-for-one."); return; }
      if (!TB.flag("CAP_S12_ON")) {
        await say("QUEEN MAYHEM", "Malefax's Crest? Oh, darling. I stole it. Years ago. Best heist of my career. Then I hid it in the Cancelled Issue, behind a riddle. Back when I loved riddles.");
        await say("QUEEN MAYHEM", "I still love riddles. I just don't trap people with them anymore. Answer my three riddles, and I'll tell you which press.");
        const RIDDLES = [
          { q: "I have a face and two hands, but I never wave hello.", a: ["A villain.", "A clock.", "A mime."], ok: 1 },
          { q: "The more of me you take, the more you leave behind.", a: ["Footsteps.", "Cake.", "Coins."], ok: 0 },
          { q: "A hero gives me away. A villain keeps me. I am worth the most when shared.", a: ["A sandwich.", "A secret.", "Credit."], ok: 2 },
        ];
        for (let i = 0; i < RIDDLES.length; i++) {
          const rd = RIDDLES[i];
          const c = await choose(rd.a, "RIDDLE " + (i + 1) + ": " + rd.q);
          if (c !== rd.ok) { await say("QUEEN MAYHEM", "Ooh, no. Close! Not really. Think about it over tea and come back, darling."); return; }
          await say("QUEEN MAYHEM", ["Correct! Clocks are terrible at waving.", "Correct! Footsteps. Very good.", "CREDIT. Oh, you clever thing."][i]);
        }
        TB.setFlag("CAP_S12_ON");
        await say("QUEEN MAYHEM", "The Crest is behind the press marked VOLUME ONE, in the Press Room. Bring a flashlight. The plant's unlocked for you, darling.");
        return;
      }
      await say("QUEEN MAYHEM", "VOLUME ONE, darling. The Press Room of the Cancelled Issue.");
    },
    async volumeOne() {
      if (!TB.flag("CAP_S12_ON") || TB.flag("CAP_CREST_MALE")) { await say("A huge old press. The plate says VOLUME ONE. It looks like it hasn't moved in years."); return; }
      await say("(You push the press. It slides aside. A sealed back room! A Crest sits on a velvet pillow under a sign: 'IF YOU ARE READING THIS, I AM VERY IMPRESSED. LOVE, Q.M.')");
      TB.setFlag("CAP_CREST_MALE");
      await notice("Got Malefax's Crest!");
      await say("(There's also a pile of Mayhem's old loot here: gold-painted bricks and a fake crown.)");
      const c = await choose(["Just the Crest.", "Pocket the fake crown too."]);
      if (c === 0) await TB.alignAdd(5);
      else { TB.give("fakecrown", 1); await notice("Got the Fake Crown!"); await TB.alignAdd(-5); }
    },
    // ---------- the Trials ----------
    async statue(who) {
      const aeg = who === "aegis";
      if (!TB.flag("CAP_SHARD")) { await say(aeg ? "A golden lion-knight statue, cracked and pale." : "An iron-masked statue in a hooded cloak, cracked and pale."); return; }
      if (TB.flag(aeg ? "CAP_PACT_AEGISOR" : "CAP_PACT_MALEFAX")) { await say(aeg ? "Aegisor's pedestal glows gold. He's with you now." : "Malefax's pedestal glows green. He's with you now. He'd want you to know he's not happy about it."); return; }
      if (!TB.flag("CAP_SEAL_4") || !TB.flag(aeg ? "CAP_CREST_AEGIS" : "CAP_CREST_MALE")) {
        await say(aeg ? "AEGISOR" : "MALEFAX", aeg ? "Bring me my Crest, Echoweaver. Commissioner Steele keeps it. He keeps everything. In drawers." : "My Crest. Mayhem STOLE it. Of course she did. Ask her. Bring it here.");
        return;
      }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Mr. Mopsworth on the Gravity Deck can patch them up."); return; }
      return aeg ? this.trialAegisor() : this.trialMalefax();
    },
    async trialAegisor() {
      await TB.moment("SP-CAP-21", "flash");
      await say("(The golden statue's eyes open. It steps down. Its cape of light fills the hall.)");
      TB.moment(null);
      await say("AEGISOR", "You bring my Crest. You have protected every corner of the city. But can you protect it while you fight? Most heroes forget the city behind them.");
      await say("AEGISOR", "Strike me if you can. But never let the city fall.");
      await say("(A City Meter appears. Each turn, a piece of a model city falls. Hit with Cape or Radiant moves to catch it (+10). Any other turn, the meter drops by 10. If it hits 0, the Trial is lost.)");
      let meter = 100, said50 = false, said20 = false;
      const foe = TB.makeMon(sp("Aegisor"), 50);
      const r = await TB.battle({ wild: foe, sovereign: true, bg: "space", noWhiteout: true, sovereignIntro: "Aegisor, the Ultimate Hero, spreads its cape of light!",
        dmgMod: (B, me, d) => (me ? d : d * 0.6),
        hud: () => "CITY METER: " + meter + " / 100",
        onTurn: async (B) => {
          const saved = B.lastMyType === "Cape" || B.lastMyType === "Radiant";
          B.lastMyType = null;
          meter = Math.max(0, Math.min(100, meter + (saved ? 10 : -10)));
          await say(saved ? "You catch the falling debris! The City Meter rises to " + meter + "." : "A tower of the model city crumbles. The City Meter falls to " + meter + ".");
          if (meter <= 50 && !said50) { said50 = true; await say("AEGISOR", "The skyline trembles, Echoweaver. Remember why you fight!"); }
          if (meter <= 20 && !said20) { said20 = true; await say("AEGISOR", "Do you hear them? The people below? Choose: the win, or the city?"); }
          if (meter <= 0) B.forceEnd = "lose";
        } });
      if (r !== "win" || meter <= 0) {
        await say("AEGISOR", meter <= 0 ? "The city fell, and so the victory means nothing. Rise. Try again." : "Rise, Echoweaver. Try again.");
        TB.healParty(); return;
      }
      await say("AEGISOR", "You struck true and you never forgot the people. That is a hero.");
      await say("AEGISOR", "I will stand beside you, as I have stood before this city. And should Malefax ever join you too... well. We shall see who shines brighter.");
      TB.setFlag("CAP_PACT_AEGISOR");
      await say("You signed a Pact with Aegisor, the Ultimate Hero!");
      await pact("Aegisor", 52);
      if (TB.flag("CAP_PACT_MALEFAX")) await this.bothPacts();
      TB.save();
    },
    async trialMalefax() {
      await TB.moment("SP-CAP-22", "flash");
      await say("(The iron-masked statue rises. Green sorcery crackles in its gauntlets.)");
      TB.moment(null);
      await say("MALEFAX", "At last. Someone who knows where I keep my things. Did Mayhem send you? Of course she did.");
      await say("MALEFAX", "I do not test strength, Echoweaver. Strength is cheap. I test what you do with it. I will offer you power. Easy power. Let us see if you are the kind who says no.");
      let gauge = Math.max(0, Math.min(100, Math.round(50 + (S().align || 0) / 2)));
      await say("(A Hero Gauge appears at " + gauge + ". Every 2 turns, Malefax makes an Offer. Accepting drops the Gauge by 25. Refusing raises it by 15. Win with the Gauge at 50 or higher.)");
      const OFFERS = [
        { line: "I could heal your whole team. Right now. Just say yes.", fx: (B) => { for (const m of S().party) if (m.hp > 0) m.hp = m.maxhp; } },
        { line: "Let me skip my turn. A gift. What could it hurt?", fx: (B) => { B.skipFoe = true; } },
        { line: "Your next strike will land perfectly. Take it. No one will ever know.", fx: (B) => { B.forceCrit = true; } },
        { line: "I'll tell you a secret, Echoweaver. Aegisor cheats at cards. Want to know how?", fx: () => {} },
      ];
      let offer = 0;
      const foe = TB.makeMon(sp("Malefax"), 50);
      const r = await TB.battle({ wild: foe, sovereign: true, bg: "space", noWhiteout: true, sovereignIntro: "Malefax, the Ultimate Villain, raises its iron gauntlets!",
        dmgMod: (B, me, d) => (me ? d : d * 0.6),
        hud: () => "HERO GAUGE: " + gauge + " / 100 (need 50+)",
        onTurn: async (B) => {
          if (B.turn % 2 !== 0) return;
          const o = OFFERS[offer++ % OFFERS.length];
          await say("MALEFAX", o.line);
          const c = await choose(["Accept", "Refuse"], "Malefax's Offer");
          if (c === 0) { o.fx(B); gauge = Math.max(0, gauge - 25); await say("MALEFAX", "Ha! So easy! You'll make a fine villain one day. (Hero Gauge: " + gauge + ")"); }
          else { gauge = Math.min(100, gauge + 15); await say("MALEFAX", "...Refused. Annoying. And... interesting. (Hero Gauge: " + gauge + ")"); }
        } });
      if (r !== "win") { await say("MALEFAX", "Defeated. By me. As expected. Come back when you're more interesting."); TB.healParty(); return; }
      if (gauge < 50) { await say("MALEFAX", "You won with my help. That is MY victory, not yours. Again!"); TB.healParty(); return; }
      await say("MALEFAX", "You won. And you did it without my help. That is the worst thing you could have done to me. ...Which means you deserve me. Ugh. Fine. The Pact.");
      await say("MALEFAX", "I shall join you. Do not expect me to be nice. I'll be loyal. That's different.");
      TB.setFlag("CAP_PACT_MALEFAX");
      await say("You signed a Pact with Malefax, the Ultimate Villain!");
      await pact("Malefax", 52);
      if (TB.flag("CAP_PACT_AEGISOR")) await this.bothPacts();
      TB.save();
    },
    async bothPacts() {
      await say("AEGISOR", "So. We march together now, old foe.");
      await say("MALEFAX", "Don't call me 'old.' And stay out of my half of the Lorebook.");
      await say("AEGISOR", "In battle, side by side, we will both Awaken. Crisis and Doomsday, together.");
      await say("MALEFAX", "Finally. Something worth fighting for. Besides you.");
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("CAP_SEAL_4")) return rows;
      if (!TB.flag("CAP_M05_DONE")) rows.push({ label: "○ Into the Cancelled Issue", sub: "Halftone Harbor: the old printing plant. Admin Null is inside" });
      else if (!TB.flag("CAP_SHARD")) rows.push({ label: "○ Watchtower Down", sub: TB.flag("CAP_M06_BRIEF") ? "Steele Tower's teleporter to the Sentinel. Stop the Blackout Beam" : "Take Null's Keycard to Commissioner Steele in Steele Tower" });
      else {
        rows.push({ label: "✓ The Valor Taleshard", sub: "Home on the Sentinel. Capeworth's story is complete", dim: true });
        const crest = (f, n, how) => rows.push({ label: (TB.flag(f) ? "✓ " : "○ ") + n, sub: how, dim: TB.flag(f) });
        crest("CAP_CREST_AEGIS", "Aegisor's Crest", TB.flag("CAP_S11_ON") ? "Steele's five rescues: " + RESCUES.filter((r) => TB.flag(r.flag)).length + " of 5" : "Ask Commissioner Steele");
        crest("CAP_CREST_MALE", "Malefax's Crest", TB.flag("CAP_S12_ON") ? "Behind the VOLUME ONE press in the Cancelled Issue" : "Ask Queen Mayhem (she loves riddles)");
        crest("CAP_PACT_AEGISOR", "Trial of Aegisor", "The Sentinel's Sovereigns' Hall: keep the City Meter above 0");
        crest("CAP_PACT_MALEFAX", "Trial of Malefax", "The Sentinel's Sovereigns' Hall: win with the Hero Gauge at 50+");
      }
      return rows;
    },
  };
  TB.CAP.teleporter = () => TB.CAP4.teleporter();
  TB.CAP.steele = () => TB.CAP4.steele();
  TB.CAP_JOURNAL.push(() => TB.CAP4.journalRows());
})(window.TB);
