// Taleborn: Pantheos part 4. PAN-M05 (Six Names for the Sun), PAN-M06 (the Eclipse at the Altar), PAN-M07 (the Lethe
// Cistern, Admin Oblivia, the Legend Taleshard comes home), PAN-M08 (Sage at the Sun Pyramid), Old Kallias's legend,
// and the Sovereign Trials (PAN-T1 the Sun Crest and Solarchon, PAN-T2 the Night Crest and Nyxarion).
// The game has no clock, so the Trials' "win before the hour ends" rule is a 12-turn limit (12 turns of 5 minutes).
// Story source: story/05_PANTHEOS.md (Sections 6, 7, 8).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Pantheos", { battleBg: "sky", floor: "#f4ecdc", floor2: "#e6dcc4", wall: "#fbf6ea", carpet: "#c8a040" });
  const { sp, raw, G, rect, put, strs, beat, tr, blocker, fadeTo } = K;
  const L = TB.LOOKS;
  TB.ITEMS.namescroll = { name: "Name-Rubbing Scroll", desc: "Selene's scroll. It holds the six names each district gave the sun.", key: true, price: 0 };
  TB.ITEMS.lethelantern = { name: "Lethe Lantern", desc: "An old acolyte's lantern from the Cistern. Its light keeps the forgetting away.", key: true, price: 0 };
  TB.ITEMS.legendecho = { name: "Legend Taleshard Echo", desc: "A small golden copy of Pantheos's heart story, made of light. Pebblox collect these.", key: true, price: 0 };
  TB.ITEMS.grandtonic = { name: "Grand Tonic", desc: "Sage's apology snacks. Restores 200 HP.", heal: 200, price: 1200 };
  TB.ITEMS.bronzemirror = { name: "Bronze Mirror", desc: "Cold and cloudy. Around the rim: 'I shine only when I have seen the whole sky.'", key: true, price: 0 };
  TB.ITEMS.suncrest = { name: "Sun Crest", desc: "The Bronze Mirror, blazing. It has seen the whole sky. The Noon Dais is waiting.", key: true, price: 0 };
  TB.ITEMS.nightcrest = { name: "Night Crest", desc: "A cloth of stars woven from six bedtime stories. The Starwell is waiting.", key: true, price: 0 };

  // ---------- small helpers ----------
  const setTile = (id, x, y, ch) => { const m = TB.MAPS[id]; m.tiles[y] = m.tiles[y].substring(0, x) + ch + m.tiles[y].substring(x + 1); };
  const npc = (map, id) => (TB.MAPS[map].npcs || []).find((n) => n.id === id);
  // wrap a person's talk: a hook runs first and can take over the conversation (returns true)
  function hookTalk(map, id, fn) { const n = npc(map, id); const prev = n.talk; n.talk = async (nn) => { if (await fn(nn)) return; return prev(nn); }; }
  const seals = () => [1, 2, 3, 4].filter((i) => TB.flag("PAN_SEAL_" + i)).length;
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }

  // ---------- the six districts: who remembers the sun, where its carving is, who tells a bedtime story ----------
  const D = [
    { key: "delphos", name: "Delphos Rise", map: "pan_delphos", at: [24, 16], who: ["pd_potters", "pd_ione", "POTTER IONE"],
      sun: "The sun rides a golden chariot across the sky. My mother painted it on every jar.",
      noon: ["ORACLE DELPHINE", "The mirror shows... you, holding a mirror. Very deep."],
      night: "Once, a curious girl opened a jar she was told not to. Out flew every trouble. But at the bottom was Hope. So she kept it." },
    { key: "sunreed", name: "Sunreed", map: "pan_sunreed", at: [16, 20], who: ["pan_sunreed", "su_amun", "OLD FISHERMAN AMUN"],
      sun: "The sun sails a boat by day, and a night-boat through the dark. Every dawn it comes home.",
      noon: ["PHARAOH SEFU", "The river is a road of gold! Grandmother would love this!"],
      night: "Every night, the sun's boat sails through the dark river under the world. It meets monsters and wins. That's why morning comes. Don't worry about the dark, child." },
    { key: "skald", name: "Skaldhall", map: "pan_skald", at: [10, 4], who: ["sk_long", "lh_bjorn", "SKALD BJORN"],
      sun: "The sun rides fast because two wolves chase it, in the old saga! HA! It always gets away!",
      noon: ["SKALD BJORN", "THE SUN! In SKALDHALL! Quick, everyone outside! It won't last!"],
      night: "(whispering, for once) The world began between fire and ice. And the first thing that woke there... was a cow. Licking salt. HA! True story!" },
    { key: "jade", name: "Jade Moon Terraces", map: "pan_jade", at: [21, 9], who: ["jm_obs", "jm_meilin", "ASTRONOMER MEI LIN"],
      sun: "Our old tale says there were once ten suns, and an archer saved the world from the heat. Now one sun is plenty.",
      noon: ["ASTRONOMER MEI LIN", "I study the moon, but I suppose the sun deserves a visit."],
      night: "On the moon, a rabbit pounds herbs in a mortar, making medicine for anyone who needs it. Look up. You can see its ears." },
    { key: "glen", name: "Glenmorrow", map: "pan_glen", at: [6, 14], who: ["gl_harp", "gl_aoife", "HARPER AOIFE"],
      sun: "In Glenmorrow we sing the sun's wheel. Round and round, the year turns, the light comes back.",
      noon: ["HARPER AOIFE", "Through the stones, right to the heart of the circle. Like the old builders planned."],
      night: "A boy cooked a salmon for his teacher and burned his thumb. He sucked it, and suddenly knew all the wisdom in the world. Be careful with fish." },
    { key: "feather", name: "Featherstep", map: "pan_feather", at: [24, 9], who: ["fs_sun", "fs_xochitl", "ABUELA XOCHITL"],
      sun: "The sun climbs the sky like a warrior climbs the temple steps. Each morning, he rises again.",
      noon: ["PRIESTESS ITZEL", "Watch the steps light up. One by one. Like the serpent's shadow climbing down."],
      night: "The feathered serpent went down to the land below and came back with the treasures of the old world. From them, with great care, people were made." },
  ];
  function drawCarving(px, py, t, d) {
    TB.rr(px + 6, py - 14, 52, 72, 6, "#e8dcc0", "#8a7a5a", 3);
    const faded = !TB.flag("PAN_SHARD") && TB.flag("PAN_M04_DONE");
    ctx.strokeStyle = faded ? "#ffffff" : "#c8a040"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px + 32, py + 16, 12, 0, 7); ctx.stroke();
    for (let k = 0; k < 8; k++) { const a = k * 0.785; ctx.beginPath(); ctx.moveTo(px + 32 + Math.cos(a) * 16, py + 16 + Math.sin(a) * 16); ctx.lineTo(px + 32 + Math.cos(a) * 24, py + 16 + Math.sin(a) * 24); ctx.stroke(); }
    if ((S().panMirror || {})[d.key] && !TB.flag("PAN_CREST_SUN")) { ctx.fillStyle = "rgba(255,230,140," + (0.3 + 0.2 * Math.sin(t * 4)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 16, 30, 0, 7); ctx.fill(); }
  }
  for (const d of D) {
    setTile(d.map, d.at[0], d.at[1], "|");
    TB.MAPS[d.map].objects.push({ x: d.at[0], y: d.at[1], draw: (px, py, t) => drawCarving(px, py, t, d), use: () => TB.PAN4.carving(d) });
    hookTalk(d.who[0], d.who[1], () => TB.PAN4.teller(d));
  }

  // ---------- Pantheos fades while the Taleshard is gone ----------
  for (const m of Object.values(TB.MAPS)) {
    if (m.realm !== "Pantheos" || m.indoor) continue;
    const prev = m.overlay;
    m.overlay = function () { if (prev) prev.apply(this, arguments); if (TB.flag("PAN_SHARD_TAKEN") && !TB.flag("PAN_SHARD")) { ctx.fillStyle = "rgba(255,255,255,0.38)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } };
  }

  // ---------- the Cistern grate in Concordia ----------
  setTile("pan_concordia", 36, 27, "=");
  TB.MAPS.pan_concordia.objects.push({ x: 36, y: 27, draw: (px, py) => { TB.rr(px + 4, py + 4, 56, 56, 6, "#5a5a62", "#2a2a32", 3); ctx.fillStyle = "#2a2a32"; for (let k = 0; k < 4; k++) ctx.fillRect(px + 12 + k * 12, py + 8, 4, 48); } });
  TB.MAPS.pan_concordia.warps.push({ x: 36, y: 27, to: "lc_hall1", tx: 9, ty: 12, dir: "down", cond: () => TB.flag("PAN_M06_DONE") && seals() >= 3,
    blockedText: ["(An old iron grate in the paving, green with age. Cold air breathes up from below. It's locked tight.)"] });
  { const n = npc("pan_concordia", "pc_selim"); n.cond = () => !TB.flag("PAN_SHARD") && !TB.flag("PAN_M06_DONE"); }

  // ======================================================================
  //  THE LETHE CISTERN (three flooded halls and the Lamp Room)
  // ======================================================================
  const lampOn = (i) => !!(S().panCLamps || {})[i];
  function drawCLamp(px, py, t, on) {
    TB.rr(px + 26, py + 18, 12, 40, 3, "#6a6a72", "#2a2a32", 2);
    ctx.fillStyle = on ? "#f2c232" : "#4a4a52"; ctx.beginPath(); ctx.arc(px + 32, py + 14, 10, 0, 7); ctx.fill();
    if (on) { const g = ctx.createRadialGradient(px + 32, py + 14, 2, px + 32, py + 14, 70); g.addColorStop(0, "rgba(255,220,140,0.7)"); g.addColorStop(1, "rgba(255,220,140,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py + 14, 70 + Math.sin(t * 5) * 3, 0, 7); ctx.fill(); }
  }
  function hall(id, n, o) {
    const W = 20, H = 14;
    const g = G(W, H, "|");
    rect(g, 1, 1, W - 2, H - 2, ".");
    o.build(g);
    put(g, 9, 0, "="); put(g, 10, 0, "="); put(g, 9, H - 1, "="); put(g, 10, H - 1, "=");
    const back = n === 1 ? { to: "pan_concordia", tx: 36, ty: 26, dir: "up" } : { to: "lc_hall" + (n - 1), tx: 9, ty: 1, dir: "down" };
    const fwd = n === 3 ? "lc_lamproom" : "lc_hall" + (n + 1);
    TB.MAPS[id] = {
      name: "The Lethe Cistern, Hall " + n, tiles: strs(g), realm: "Pantheos", battleBg: "night", grass: "#9aa4b0", grass2: "#8a94a0", path: "#b0b8c4", tall: "#c8d8e8", wall: "#3a3a4a", water: "#c8ccd8",
      encounters: { rate: 0.09, table: [["Tripup", 72, 73, 4], ["Gatehound", 72, 74, 2], ["Fatecaw", 72, 73, 2], ["Hushcyg", 72, 73, 2]] },
      buildings: [], signs: [],
      warps: [Object.assign({ x: 9, y: H - 1 }, back), Object.assign({ x: 10, y: H - 1 }, back, { tx: back.tx + (n === 1 ? 0 : 1) }),
        ...[9, 10].map((x) => ({ x, y: 0, to: fwd, tx: n === 3 ? 7 : x, ty: n === 3 ? 10 : H - 2, dir: "up", cond: o.open, blockedText: o.blocked }))],
      objects: o.lamps.map(([x, y], k) => ({ x, y, draw: (px, py, t) => drawCLamp(px, py, t, lampOn((n - 1) * 2 + k)), use: () => TB.PAN4.clamp((n - 1) * 2 + k) })).concat(o.objects || []),
      npcs: o.npcs || [],
      overlay() {
        const lit = S().bag.lethelantern ? 0.25 : 0.7;
        const on = [0, 1].filter((k) => lampOn((n - 1) * 2 + k)).length;
        ctx.fillStyle = "rgba(240,242,248," + Math.max(0, lit - on * 0.1) + ")"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM);
      },
      onEnter: async () => { TB.banner("The Lethe Cistern"); if (n === 1 && !TB.flag("PAN_CISTERN_IN")) await TB.PAN4.cisternIn(); },
    };
  }
  const grunt = (id, x, y, dir, team, intro, win) => tr({ id, x, y, look: L.grunt, dir, trainer: { id, name: "REDACTOR GRUNT", sight: 3, team, intro, winLines: win, prize: 1600 } });
  hall("lc_hall1", 1, { lamps: [[2, 2], [17, 9]], build: (g) => { rect(g, 4, 4, 15, 6, "~"); rect(g, 1, 10, 5, 12, '"'); rect(g, 14, 2, 18, 3, '"'); },
    open: () => !!S().bag.lethelantern, blocked: ["(Beyond this door the fog is so thick you forget which way you were going. You need a light.)"],
    objects: [{ x: 16, y: 11, cond: () => !S().bag.lethelantern, draw: (px, py, t) => { TB.rr(px + 20, py + 18, 24, 32, 6, "#8a7a5a", "#3a2a1a", 3); ctx.fillStyle = "rgba(255,230,150," + (0.6 + 0.3 * Math.sin(t * 3)) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 34, 8, 0, 7); ctx.fill(); }, use: () => TB.PAN4.lantern() }],
    npcs: [grunt("lc_dave", 12, 9, "left", () => [raw("Chainfang", 72), raw("Fenrisk", 73)], ["Who are you? Who am I? I've been down here too long. I forgot my lunch AND my name."], ["Oh! Right! I'm Dave! Thank you! I'm going home!"])] });
  hall("lc_hall2", 2, { lamps: [[2, 11], [17, 2]], build: (g) => { rect(g, 1, 4, 14, 5, "~"); rect(g, 5, 8, 18, 9, "~"); rect(g, 7, 10, 12, 12, '"'); },
    open: () => true,
    npcs: [grunt("lc_relax", 16, 6, "left", () => [raw("Aegowl", 72), raw("Embalmor", 73)], ["Admin Oblivia says down here, nobody has to remember anything. It's very relaxing.", "...Too relaxing. I forgot how to be scared of you. Let's battle!"], ["I remember now. I'm scared. Bye!"])] });
  hall("lc_hall3", 3, { lamps: [[2, 6], [17, 6]], build: (g) => { rect(g, 1, 3, 7, 4, "~"); rect(g, 12, 3, 18, 4, "~"); rect(g, 4, 9, 15, 11, '"'); },
    open: () => beat("lc_door"), blocked: ["REDACTOR GRUNT: Last door. Please don't make me fight. Okay, I'll fight. Sorry."],
    npcs: [blocker({ id: "lc_door", x: 9, y: 1, look: L.grunt, dir: "down", trainer: { id: "lc_door", name: "REDACTOR GRUNT", sight: 3, team: () => [raw("Fenrisk", 73), raw("Jadehare", 73), raw("Gatehound", 74)],
      intro: ["Last door. Please don't make me fight. Okay, I'll fight. Sorry."], winLines: ["She's in the Lamp Room. She's... trying to light the lamps out of order. She can't do it."], prize: 1700 } }, 2, 0)] });
  // the Lamp Room: a round dark hall with a hundred unlit lamps
  (function () {
    const W = 15, H = 12;
    const g = G(W, H, "|");
    rect(g, 1, 1, W - 2, H - 2, ".");
    put(g, 7, H - 1, "="); put(g, 6, H - 1, "|");
    TB.MAPS.lc_lamproom = {
      name: "The Lamp Room", tiles: strs(g), realm: "Pantheos", battleBg: "night", grass: "#5a5a6a", grass2: "#4a4a5a", path: "#6a6a7a", wall: "#2a2a3a",
      buildings: [], signs: [], warps: [{ x: 7, y: H - 1, to: "lc_hall3", tx: 9, ty: 1, dir: "down" }],
      objects: Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return { x: Math.round(7 + Math.cos(a) * 6), y: Math.round(5.5 + Math.sin(a) * 4.5), draw: (px, py, t) => drawCLamp(px, py, t, TB.flag("PAN_SHARD") || (i === 17 && TB.flag("PAN_OBLIVIA_LAMP"))) }; })
        .filter((o) => !(o.x === 7 && o.y >= 9)),
      npcs: [{ id: "lr_oblivia", x: 7, y: 4, look: L.oblivia, dir: "down", cond: () => !TB.flag("PAN_SHARD"), talk: () => TB.PAN4.oblivia() }],
      overlay() { if (!TB.flag("PAN_SHARD")) { ctx.fillStyle = "rgba(0,0,10,0.35)"; ctx.fillRect(0, 0, TB.W / TB.ZOOM, TB.H / TB.ZOOM); } },
      onEnter: async () => { TB.banner("The Lamp Room"); },
    };
  })();

  // ======================================================================
  //  the story
  // ======================================================================
  const sel = (t) => say("HIGH ARCHON SELENE", t), ob = (t) => say("ADMIN OBLIVIA", t);
  TB.PAN4 = {
    D,
    // ---------- PAN-M05 ----------
    async m05() {
      TB.setFlag("PAN_M05_ON");
      await sel("You met her. Oblivia. I remember her. She lit the lamps in this hall when she was small.");
      await sel("She always lit them in perfect order. I never once asked her if she liked doing it.");
      await sel("I think that may be my fault, a little. Let it be written.");
      await sel("She is erasing the oldest names first: the names each district gave to the sun.");
      await sel("Every people here told the sun's story its own way. A chariot. A boat. A wolf-chase. A wheel. Ten suns. A climb up the temple steps.");
      await sel("Those six names hold up the Keystone Arch. If all six fade, the Horizon Altar will fall open. And the Legend Taleshard will be hers to take.");
      await sel("Take this scroll. Find the six sun-carvings, one in each district. Rub each name onto the scroll.");
      await sel("If they are already fading, ask the people. A name that is still spoken can be carved again.");
      TB.give("namescroll", 1);
      await notice("Got the Name-Rubbing Scroll!");
      await say("(The six who remember: Potter Ione in Delphos, Old Amun in Sunreed, Skald Bjorn, Astronomer Mei Lin, Harper Aoife in Glenmorrow, and Abuela Xochitl in Featherstep.)");
      TB.save();
    },
    names() { return D.filter((d) => (S().panNames || {})[d.key]).length; },
    async teller(d) {
      const nm = (S().panNames = S().panNames || {});
      if (TB.flag("PAN_M05_ON") && !TB.flag("PAN_M05_DONE") && !nm[d.key]) {
        await say(d.who[2], "The sun? Our sun? Sit down. I'll tell you how we say it here.");
        await say(d.who[2], d.sun);
        nm[d.key] = true;
        await say("(You find the half-faded sun-carving together, and rub its name onto Selene's scroll while the story is still warm.)");
        await notice("Names for the sun: " + this.names() + " of 6");
        if (this.names() >= 6) { await say("(The scroll glows gold.)"); await say("NARRATOR", "Six names for the sun, and all of them true in their own way."); await say("(Selene will want to see this. Concordia!)"); }
        return true;
      }
      const st = (S().panStories = S().panStories || {});
      if (TB.flag("PAN_CRESTS_ON") && !TB.flag("PAN_CREST_NIGHT") && !st[d.key]) {
        await say(d.who[2], "A bedtime story? For the Night Below? Ah. Sit. Lights low.");
        await say(d.who[2], d.night);
        st[d.key] = true;
        const n = D.filter((x) => st[x.key]).length;
        await say("(A tiny star appears on the cloth in your hands.)");
        await notice("Bedtime stories: " + n + " of 6");
        if (n >= 6) { TB.setFlag("PAN_CREST_NIGHT"); TB.give("nightcrest", 1); await say("(The sixth star appears. A cloth of night shimmers in your hands. It is the Night Crest.)"); await notice("Got the Night Crest!"); }
        return true;
      }
      return false;
    },
    async carving(d) {
      if (TB.flag("PAN_CRESTS_ON") && !TB.flag("PAN_CREST_SUN") && S().bag.bronzemirror) {
        const f = (S().panMirror = S().panMirror || {});
        if (f[d.key]) { await say("(The mirror has already caught this district's sun.)"); return; }
        f[d.key] = true;
        await say("(You hold the Bronze Mirror up to the sun-carving. The sun is high. Light pours into the mirror and stays there.)");
        await say(d.noon[0], d.noon[1]);
        const n = D.filter((x) => f[x.key]).length;
        await notice("Districts the mirror has seen: " + n + " of 6");
        if (n >= 6) { TB.setFlag("PAN_CREST_SUN"); TB.give("suncrest", 1); await say("(The mirror blazes. It is the Sun Crest.)"); await notice("Got the Sun Crest!"); }
        return;
      }
      await say(TB.flag("PAN_SHARD") ? "(" + d.name + "'s sun-carving, bright and deep. Somebody has polished it.)" : TB.flag("PAN_M04_DONE") ? "(" + d.name + "'s sun-carving. It's half-faded. Someone here must still remember its story.)" : "(" + d.name + "'s sun-carving: a sun, told the way " + d.name + " tells it.)");
    },
    async m05end() {
      TB.setFlag("PAN_M05_DONE");
      await say("(You hurry into the plaza with the glowing scroll. Then the ground shakes. Overhead, the Keystone Arch goes dark.)");
      await sel("(running out of the Hall) No. We are too late. She has finished from the other side.");
      await sel("The Horizon Altar is open. {PLAYER}, quickly, to the Keystone!");
      TB.save();
    },
    // ---------- PAN-M06 ----------
    async m06() {
      TB.setFlag("PAN_M06_DONE"); TB.setFlag("PAN_SHARD_TAKEN");
      await TB.moment("SP-PAN-17", "shake");
      await say("(The sky is wrong: sun and stars at the same time. On the Altar, two great Echoes are bound in grey Blackout Ink, frozen halfway to sketches. Oblivia holds the golden Legend Taleshard.)");
      TB.moment(null);
      await ob("You came. Of course you came. You are the kind who follows the rules of heroes.");
      await ob("Look at them. The Sun Above, the Night Below. Grand, aren't they? Rules, with wings.");
      await say("SOLARCHON", "(a low roar, like a furnace far away)");
      await say("NYXARION", "(a soft chime, like stars ringing)");
      const c = await choose(["Let them go!", "They're not rules. They're stories."]);
      await ob(c === 0 ? "I will. When there's nothing left of them to hold." : "...Stories that told me how to stand. How to speak. How to be.");
      await ob("Watch closely, Echoweaver. This is what freedom looks like.");
      await say("(She lifts the Taleshard. Blank paper spreads across the Keystone. Then she vanishes in a swirl of grey ink.)");
      await ob("(echoing) If you want it back, come down to where the forgetting lives. If you dare.");
      await say("(Selene arrives, breathless.)");
      await sel("The Lethe Cistern. In the old Greek tales, Lethe was a river. Drink from it, and you forget.");
      await sel("Below Concordia there are old water-halls named for it. Sealed for a hundred years. The grate is at the south-east corner of the plaza.");
      await sel(seals() >= 3 ? "Its runes will open for an Echoweaver with three Seals. You have them." : "Its door is sealed by old runes. A third Seal will open it.");
      await sel("I will hold the Spans together as long as I can. Go. And {PLAYER}... be kind to her if you can.");
      await sel("I wasn't. Not enough.");
      TB.save();
    },
    // ---------- PAN-M07: the Lethe Cistern ----------
    async cisternIn() {
      TB.setFlag("PAN_CISTERN_IN");
      await say("(Still, silver water. Fog that doesn't move. You take three steps and almost forget why you came. Almost.)");
      await say("(There's a faint gold glow in the far corner. An old lantern, maybe.)");
    },
    async lantern() {
      TB.give("lethelantern", 1);
      await say("(An old acolyte's lantern, still burning after a hundred years. Its little flame pushes the fog back. You remember everything again: your name, your Echoes, the Taleshard.)");
      await notice("Got the Lethe Lantern!");
      await say("(Six old lamps line these halls. Light them with the lantern's flame and the fog will thin.)");
    },
    async clamp(i) {
      const f = (S().panCLamps = S().panCLamps || {});
      if (f[i]) return;
      if (!S().bag.lethelantern) { await say("(An old lamp on a stone post. You'd need a flame.)"); return; }
      f[i] = true;
      await say("(You light the lamp from the Lethe Lantern. The fog curls back from it like a cat from a bath.)");
      await notice("Cistern lamps lit: " + Object.keys(f).length + " of 6");
    },
    async oblivia() {
      if (!TB.flag("PAN_OBLIVIA_TALK")) {
        await TB.moment("SP-PAN-18");
        await say("(A dark round hall with a hundred unlit lamps. Oblivia stands in the center with the Taleshard and an unlit taper.)");
        TB.moment(null);
        await ob("I came down here to be free of the order. First lamp, second lamp, third.");
        await ob("And now I stand here and I cannot light even one. Because I don't know which one I WANT.");
        await ob("All my life, someone told me. Now nobody tells me. And it's... very quiet.");
        const c = await choose(["Light the one you like.", "Give back the Taleshard."]);
        await ob(c === 0 ? "Like? I don't... I've never..." : "Then the rules come back. All of them.");
        TB.setFlag("PAN_OBLIVIA_TALK");
      }
      await ob("No. I won't go back. If you want the Legend Taleshard, take it from me. As heroes do.");
      const team = [raw("Anubix", 76), raw("Wisdomhelm", 76), raw("Lunarch", 77), raw("Gadgebat", 76), raw("Ragnarow", 78)];
      const r = await TB.battle({ bg: "night", trainer: { name: "ADMIN OBLIVIA", look: L.oblivia, team, lastLine: "Ragnarow. Break the chain. ...Any chain.",
        winLines: ["...You fought like someone who chose to be here. Nobody told you to."], loseLines: ["Go home, Echoweaver. ...No. Come back. I want to see if you will."], prize: 8000 } });
      if (r !== "win") { if (r === "lose") await K.lose("pan_oblivia", team, "Admin Oblivia"); return; }
      await say("(She holds out the Taleshard. Her hand shakes.)");
      await ob("Take it. I don't want it. I thought I would. I wanted a blank sky.");
      await ob("But a blank sky is just another rule. 'Nothing here.' 'Nothing allowed.'");
      const d = await choose(["Stories aren't rules. They're gifts.", "You can make new stories."]);
      await ob(d === 0 ? "...A gift. You can keep a gift. Or share it. Or put it on a shelf." : "New ones. Next to the old ones. Is that allowed? ...Don't answer. I know.");
      TB.setFlag("PAN_OBLIVIA_LAMP");
      await say("(Oblivia picks up one taper. She walks to a lamp near the back, a crooked little one, and lights it.)");
      await ob("That one. I always liked that one. It's crooked. It was always last.");
      await ob("Thank you, Echoweaver. I won't say I was wrong. Not yet. But I was... unfinished.");
      await ob("The Editor will be angry. Let him be. I have a lot of lamps to think about.");
      await say("(She walks into the dark, not running. The hundred lamps light themselves, one by one, in no order at all.)");
      return this.returnShard();
    },
    async returnShard() {
      await fadeTo("pan_keystone", 19, 3, "up");
      await TB.moment("SP-PAN-19", "flash");
      await say("(The Keystone Arch. You set the Legend Taleshard on the Horizon Altar. Gold light floods the sky. Solarchon and Nyxarion shake off the grey ink.)");
      TB.setFlag("PAN_SHARD"); S().shards = (S().shards || 0) + 1; S().coins += 6000;
      await say("SOLARCHON", "(Its roar is warm now, like sunlight on stone. The carvings of the Bridge refill, name by name.)");
      await say("NYXARION", "(Stars spill from her cloak and fall like snow over Concordia.)");
      TB.moment(null);
      await say("NARRATOR", "Every name on the Sky Bridge returned. And a few new ones, carved in a careful, crooked hand.");
      await say("(A small golden copy of the Taleshard floats down from the Altar into your hands.)");
      await sel("(arriving, out of breath) A Taleshard Echo. The Sovereigns are trusting you with a reflection of the Legend Taleshard.");
      await sel("An Echo can hold it. Some Echoes from other Realms grow stronger for carrying it, I'm told. Pebblox-kind, especially.");
      TB.give("legendecho", 1); TB.give("gildedink", 5);
      await notice("Got the Legend Taleshard Echo, 5 Gilded Inks and 6,000 coins!");
      await sel("And {PLAYER}... the Sovereigns watched you today. When you are ready, they may test you.");
      await sel("Win all four Seals of Pantheos, and the old storyteller on the Steps will tell you how.");
      TB.setFlag("PAN_COMPLETE");
      await say("★ Pantheos: the Legend Taleshard is home ★");
      TB.save();
    },
    // ---------- PAN-M08: Sage at the Sun Pyramid ----------
    async sage() {
      TB.setFlag("PAN_SAGE_2");
      await say("(Sage sits on the bottom step of the Sun Pyramid, tossing a pebble. Professor Hoots sits on their head.)");
      const sg = (t) => say("SAGE", t);
      await sg("Hey. You got the Taleshard back. I heard. Everyone heard. The sky literally lit up.");
      await sg("I was on the other side of the Bridge, fighting a grunt named Dave. He kept forgetting his own moves.");
      await sg("So I kind of didn't help at all. Cool. Cool cool cool.");
      const c = await choose(["You helped on the Keystone.", "It's not a contest."]);
      await sg(c === 0 ? "I battled you. That's not help, that's a hobby." : "Everything's a contest when your sister is Lexa.");
      await sg("Abuela Xochitl says this pyramid has three hundred and sixty-five steps. One for every day.");
      await sg("I climbed it twice to see if she was right. She was. I'm so tired.");
      await sg("Hey. That Admin lady. Did you... did she turn out okay?");
      await sg("...Good. I'm glad. Some people just need someone to not give up on them.");
      await sg("Here, take these. I bought them before I knew you'd win. They're apology snacks.");
      TB.give("grandtonic", 3); await notice("Got 3 Grand Tonics!");
      await sg("For what? For being me. Plot twist: I'm working on it.");
      TB.save();
    },
    // ---------- Old Kallias: the legend, and the Crests ----------
    async kallias() {
      const k = (t) => say("OLD KALLIAS", t);
      if (TB.flag("PAN_SHARD") && seals() >= 4 && !TB.flag("PAN_CRESTS_ON")) {
        await this.legend();
        await k("And now you want to meet them properly. I can tell. You have Seal-shine on you.");
        await k("The Sun Above tests only those who carry its Crest. The Night Below, the same.");
        await k("The Sun Crest is a bronze mirror. Here. It has been in my family for... a while. It's cloudy. It wants to see the whole sky.");
        TB.give("bronzemirror", 1); TB.setFlag("PAN_CRESTS_ON");
        await notice("Got the Bronze Mirror!");
        await k("Hold it up to the sun-carving in each of the six districts. When it has seen all six, it will shine.");
        await k("And the Night Crest is woven from stories. Ask the six who remember the sun for a bedtime story. Each one adds a star.");
        await k("Then: the Noon Dais for the Sun, the Starwell for the Night. Both on the Keystone. Mind the hour: they will not wait long.");
        return;
      }
      const p = await choose(["Tell me a story.", "Which gift does each Echo love?", "Never mind."]);
      if (p === 0) return this.legend();
      if (p === 1) {
        await k("The owl of Delphos, an olive sprig. The jackal of Sunreed, gold leaf. The wolf of the north, a bright feather.");
        await k("The moon rabbit, an osmanthus blossom. The fawn of the Oak, the little hearth-flame and the wind-spinner, honeycomb. Simple! Remembering is the hard part.");
      } else await k("Another story? I have nine hundred. Pick a number. Come back any time.");
    },
    async legend() {
      const k = (t) => say("OLD KALLIAS", t);
      await k("Sit, sit. My knees are older than the Bridge, but my stories are older than my knees.");
      await k("When the first stories were written, the sky was one great blank page. No day. No night.");
      await k("People were confused. When do we sleep? When do we plant? When do we have breakfast?");
      await k("So two Echoes were born from the very first sky stories. Solarchon, the Sun Above. A falcon-lion of light, with a bronze mirror for a face. Where it flew, it was day.");
      await k("And Nyxarion, the Night Below. A moth-serpent with a cloak of every star. Where she flew, the world rested, and dreamed, and counted the stars.");
      await k("They argued for a thousand years. 'My hour is better!' 'No, mine is!'");
      await k("Until they found the Horizon. The one place where day and night touch, twice a day. They agreed to share it. Dawn and dusk. And there they set the Legend Taleshard.");
      await k("So you see, child: the heart of Pantheos is not the sun. Not the night. It's the agreement. Ha! That always surprises people.");
    },
    // ---------- the Sovereign Trials ----------
    async noonDais() {
      if (TB.flag("PAN_PACT_SOLARCHON")) { await say("(The Noon Dais, warm as a hearthstone. High above, a falcon-lion of light circles once, and is gone.)"); return; }
      if (!TB.flag("PAN_CREST_SUN")) { await say("(The Noon Dais. A round gold platform. At noon, it's said, the sun stands right on top of it." + (TB.flag("PAN_CRESTS_ON") ? " The Bronze Mirror stays cloudy. It hasn't seen the whole sky yet.)" : ")")); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-PAN-20", "flash");
      await say("(You raise the Sun Crest. Noon. The sky turns white-gold. Solarchon lands, mirror-face blazing.)");
      TB.moment(null);
      await say("SOLARCHON", "(A roar that sounds like a thousand bells.)");
      await say("NARRATOR", "The Sun Above has seen your journey across its sky. Now it wishes to see you shine.");
      await say("(Trial rule, High Noon: win within 12 turns, before the hour ends. Solarchon's Noon Blaze grows stronger every turn.)");
      const p = await choose(["Begin the Trial", "Not yet"], "Face Solarchon's Trial?");
      if (p !== 0) { await say("(Solarchon rises back into the sun. It will come again at noon.)"); return; }
      const r = await TB.battle({ wild: TB.makeMon(sp("Solarchon"), 78), sovereign: true, bg: "sky", noWhiteout: true, sovereignIntro: "Solarchon, the Sun Above, blazes down!",
        dmgMod: (B, me, d) => (me ? d : d * (1 + 0.07 * (B.turn || 0))),
        hud: (B) => "HIGH NOON  " + Math.max(0, 12 - (B.turn || 0)) + " turns left   Noon Blaze x" + (1 + 0.07 * (B.turn || 0)).toFixed(2),
        onTurn: async (B) => { if ((B.turn || 0) >= 12) { await say("(The bell strikes one. Solarchon rises into the sun.)"); B.forceEnd = "run"; } } });
      if (r !== "win") { TB.healParty(); await say("NARRATOR", r === "lose" ? "The sun sets on every day. And rises on the next. Try again." : "Return when the sun is high."); return; }
      await say("(Solarchon bows its great head. Its mirror shows your face, golden.)");
      await say("NARRATOR", "'Shine, but share the sky.' The Pact is signed.");
      TB.setFlag("PAN_PACT_SOLARCHON");
      await pact("Solarchon", 80);
      if (TB.flag("PAN_PACT_NYXARION")) await this.bothPacts();
      TB.save();
    },
    async starwell() {
      if (TB.flag("PAN_PACT_NYXARION")) { await say("(The Starwell. If you listen, you can hear wind chimes in deep water.)"); return; }
      if (!TB.flag("PAN_CREST_NIGHT")) { await say("(The Starwell. A round shaft of night sky under the Keystone, in the middle of the day." + (TB.flag("PAN_CRESTS_ON") ? " The Night Crest isn't woven yet. Six bedtime stories.)" : ")")); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-PAN-21");
      await say("(You hold the Night Crest over the Starwell. Midnight. Nyxarion rises, her cloak full of galaxies.)");
      TB.moment(null);
      await say("NYXARION", "(A sound like wind chimes in deep water.)");
      await say("NARRATOR", "The Night Below has heard your six stories. Now she asks for the seventh: your own.");
      await say("(Trial rule, Midnight: win within 12 turns, before the hour ends. Every third turn her Starfall Veil falls, and your Echoes' hits land soft.)");
      const p = await choose(["Begin the Trial", "Not yet"], "Face Nyxarion's Trial?");
      if (p !== 0) { await say("(Nyxarion sinks back among the stars. She will rise again at midnight.)"); return; }
      const r = await TB.battle({ wild: TB.makeMon(sp("Nyxarion"), 78), sovereign: true, bg: "night", noWhiteout: true, sovereignIntro: "Nyxarion, the Night Below, rises from the Starwell!",
        dmgMod: (B, me, d) => (me && (B.turn || 0) % 3 === 2 ? d * 0.45 : d),
        hud: (B) => "MIDNIGHT  " + Math.max(0, 12 - (B.turn || 0)) + " turns left" + ((B.turn || 0) % 3 === 2 ? "   STARFALL VEIL" : ""),
        onTurn: async (B) => { if ((B.turn || 0) % 3 === 2) await say("(Stars fall like a veil between you. Your next hits will land soft.)"); if ((B.turn || 0) >= 12) { await say("(Nyxarion fades into the dawn-grey.)"); B.forceEnd = "run"; } } });
      if (r !== "win") { TB.healParty(); await say("NARRATOR", r === "lose" ? "Even the night lets you sleep and try again." : "The night is long. But not this long. Return at midnight."); return; }
      await say("(Nyxarion wraps you in a cloak of stars for a moment. Then the stars become a page in the Lorebook.)");
      await say("NARRATOR", "'Rest, and dream, and come back.' The Pact is signed.");
      TB.setFlag("PAN_PACT_NYXARION");
      await pact("Nyxarion", 80);
      if (TB.flag("PAN_PACT_SOLARCHON")) await this.bothPacts();
      TB.save();
    },
    async bothPacts() {
      await say("(Solarchon and Nyxarion circle each other once over the Keystone, the way they did when they first agreed to share the Horizon.)");
      await say("(In battle, side by side, they will both take their Eclipse Form. Dawn and dusk.)");
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("PAN_M04_DONE")) return rows;
      if (!TB.flag("PAN_SHARD")) {
        if (!TB.flag("PAN_M05_ON")) rows.push({ label: "○ Report to the High Archon", sub: "Selene, in the Hall of Many Voices" });
        else if (!TB.flag("PAN_M05_DONE")) rows.push({ label: "○ Six Names for the Sun", sub: this.names() >= 6 ? "Back to Concordia!" : "Ione, Amun, Bjorn, Mei Lin, Aoife and Abuela Xochitl remember", right: this.names() + " / 6" });
        else if (!TB.flag("PAN_M06_DONE")) rows.push({ label: "○ The Horizon Altar", sub: "The Keystone Arch, north of Concordia. Hurry!" });
        else rows.push({ label: "○ The Lethe Cistern", sub: seals() >= 3 ? "The old grate, south-east corner of Concordia's plaza" : "Earn a third Pantheos Seal: the Cistern's runes will open", right: seals() >= 3 ? "" : seals() + " / 3" });
        return rows;
      }
      rows.push({ label: "✓ The Legend Taleshard", sub: "Home on the Horizon Altar. Pantheos's story is complete", dim: true });
      if (seals() < 4) rows.push({ label: "○ The Sovereigns", sub: "Earn all four Pantheos Seals, then visit Old Kallias on the Storyteller's Steps", right: seals() + " / 4" });
      else if (!TB.flag("PAN_CRESTS_ON")) rows.push({ label: "○ The Sovereigns", sub: "Old Kallias, on the Storyteller's Steps in Concordia, has a story for you" });
      else {
        const m = D.filter((d) => (S().panMirror || {})[d.key]).length, s = D.filter((d) => (S().panStories || {})[d.key]).length;
        rows.push(TB.flag("PAN_PACT_SOLARCHON") ? { label: "✓ Solarchon, the Sun Above", sub: "Pact made", dim: true } : { label: "○ Solarchon, the Sun Above", sub: TB.flag("PAN_CREST_SUN") ? "Raise the Sun Crest on the Noon Dais, Keystone Arch" : "Hold the Bronze Mirror up to each district's sun-carving", right: TB.flag("PAN_CREST_SUN") ? "" : m + " / 6" });
        rows.push(TB.flag("PAN_PACT_NYXARION") ? { label: "✓ Nyxarion, the Night Below", sub: "Pact made", dim: true } : { label: "○ Nyxarion, the Night Below", sub: TB.flag("PAN_CREST_NIGHT") ? "Hold the Night Crest over the Starwell, Keystone Arch" : "Ask the six storytellers for a bedtime story", right: TB.flag("PAN_CREST_NIGHT") ? "" : s + " / 6" });
      }
      return rows;
    },
  };

  // ---------- hooks into the earlier parts ----------
  hookTalk("pc_hall", "pc_selene", async () => { if (TB.flag("PAN_M04_DONE") && !TB.flag("PAN_M05_ON")) { await TB.PAN4.m05(); return true; } if (TB.flag("PAN_SHARD")) { await sel("The names are back. All of them. And a few new ones, in a crooked hand. Let it be written."); return true; } return false; });
  { const n = npc("pan_concordia", "pc_kallias"); n.talk = () => TB.PAN4.kallias(); }
  Object.assign(TB.PAN, { noonDais: () => TB.PAN4.noonDais(), starwell: () => TB.PAN4.starwell(),
    altar: async () => { await say(TB.flag("PAN_SHARD_TAKEN") && !TB.flag("PAN_SHARD") ? "(The Horizon Altar stands open and empty. The sky above it can't decide whether it's day or night.)" : "(The Horizon Altar. The Legend Taleshard floats above it, gold and warm, turning slowly between the sun and the night.)"); } });
  { const m = TB.MAPS.pan_concordia, prev = m.onEnter; m.onEnter = async () => { await prev(); if (TB.flag("PAN_M05_ON") && !TB.flag("PAN_M05_DONE") && TB.PAN4.names() >= 6) await TB.PAN4.m05end(); }; }
  { const m = TB.MAPS.pan_keystone, prev = m.onEnter; m.onEnter = async () => { await prev(); if (TB.flag("PAN_M05_DONE") && !TB.flag("PAN_M06_DONE")) await TB.PAN4.m06(); }; }
  { const m = TB.MAPS.pan_feather, prev = m.onEnter; m.onEnter = async () => { await prev(); if (TB.flag("PAN_SHARD") && !TB.flag("PAN_SAGE_2")) await TB.PAN4.sage(); }; }
  // after the shard: Oblivia keeps the lamps in the Hall of Many Voices (after Interlude III), and the Hall's door stays open
  TB.MAPS.pc_hall.npcs.push({ id: "pc_oblivia", x: 3, y: 6, look: L.oblivia, dir: "right", cond: () => TB.flag("PAN_SHARD") && TB.flag("INTERLUDE_3_DONE"), talk: async () => {
    TB.setFlag("PAN_OBLIVIA_REDEEMED");
    await say("OBLIVIA", "Any order, Echoweaver. Any order you like. ...It still feels strange. Good strange.");
  } });
  TB.PAN_JOURNAL.push(() => TB.PAN4.journalRows());
})(window.TB);
