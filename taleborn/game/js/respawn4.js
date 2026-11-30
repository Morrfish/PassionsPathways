// Taleborn: Respawn Reach part 4 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Glitch Fields (RES-M06 "Out of Bounds", the tag battle with Sage), the Debug Room (RES-M07 "Continue?",
// the second Admin Undo battle), Continue Spire (the Continue Taleshard comes home), the two Crests and the
// Sovereign Trials (RES-T1 Respawnix "Three Lives", RES-T2 Nullcrash "Fatal Error").
// Story source: story/06_RESPAWN_REACH.md (RES-M06, RES-M07, RES-T1, RES-T2, RES-N lines).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const RK = TB.RES_KIT;
  const K = RK.K, PIX = RK.PIX;
  const { sp, mon, raw, G, rect, put, strs, beat, fadeTo } = K;
  const L = TB.LOOKS;
  TB.ITEMS.debugkey = { name: "Debug Key", desc: "A key made of floating green text. It opens the Debug Room in the Glitch Fields.", key: true, price: 0 };
  TB.ITEMS.continueecho = { name: "Continue Taleshard Echo", desc: "A small green copy of Respawn Reach's heart story. It blinks, steady and bright. Pebblox collect these.", key: true, price: 0 };
  TB.ITEMS.lifecrest = { name: "Extra Life Crest", desc: "Three 1-Up Hearts spun into a green medallion. It's warm, like a fresh save.", key: true, price: 0 };
  TB.ITEMS.errorcrest = { name: "Error Crest", desc: "A cracked medallion that buzzes. Don't lick it.", key: true, price: 0 };
  const tips = (t) => say("TIPS", t);
  const undo = (t) => say("ADMIN UNDO", t);
  const sage = (t) => say("SAGE", t);
  function rivalName() { return S().rivalStarter && TB.CREATURES[S().rivalStarter] ? TB.CREATURES[S().rivalStarter].name : "Capup"; }
  async function pact(name, lvl) {
    const m = TB.makeMon(sp(name), lvl);
    S().caught[m.species] = true; S().seen[m.species] = true;
    if (S().party.length < 6) { S().party.push(m); await notice(name + " joined your team!"); }
    else { S().box.push(m); await notice(name + " was written into your Lorebook's storage pages."); }
    S().pacts = (S().pacts || 0) + 1;
  }

  // ---------- drawing ----------
  function drawHeart(px, py, t) {
    const y = py - 6 + Math.sin(t * 3) * 4;
    ctx.fillStyle = "#3ad06a"; ctx.beginPath(); ctx.arc(px + 22, y + 22, 12, 0, 7); ctx.arc(px + 42, y + 22, 12, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px + 10, y + 26); ctx.lineTo(px + 32, y + 52); ctx.lineTo(px + 54, y + 26); ctx.fill();
    TB.text("1UP", px + 32, y + 14, 14, "#fff", "center", 900);
  }
  function drawTextDoor(px, py, t) {
    ctx.fillStyle = "rgba(0,20,0,0.85)"; ctx.fillRect(px + 2, py - 40, 60, 104);
    for (let i = 0; i < 8; i++) TB.text(String.fromCharCode(48 + ((i * 7 + Math.floor(t * 6)) % 42)), px + 10 + (i % 3) * 20, py - 36 + i * 12, 14, "#3aff6a", "left", 900);
    ctx.strokeStyle = "#3aff6a"; ctx.lineWidth = 3; ctx.strokeRect(px + 2, py - 40, 60, 104);
  }
  function drawSpireShard(px, py, t, lit) {
    TB.rr(px - 10, py + 30, 84, 34, 6, "#8a8a96", "#3a3a46", 4);
    if (!lit) return;
    const y = py - 30 + Math.sin(t * 2) * 4, on = Math.floor(t * 2) % 2 === 0;
    ctx.fillStyle = on ? "#5aff8a" : "#3ac06a"; ctx.beginPath(); ctx.moveTo(px + 32, y); ctx.lineTo(px + 54, y + 34); ctx.lineTo(px + 32, y + 72); ctx.lineTo(px + 10, y + 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(90,255,138,0.22)"; ctx.beginPath(); ctx.arc(px + 32, y + 36, 56, 0, 7); ctx.fill();
  }
  function drawFloatMenu(px, py, t, txt, col) {
    const y = py + Math.sin(t * 1.5 + px) * 6;
    TB.rr(px - 40, y, 150, 40, 6, "rgba(20,20,30,0.85)", col, 3);
    TB.text(txt, px + 35, y + 9, 18, col, "center", 900);
  }

  // ======================================================================
  //  THE GLITCH FIELDS
  // ======================================================================
  (function () {
    const W = 32, H = 22;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "x"); rect(g, 0, H - 1, W - 1, H - 1, "x"); rect(g, 0, 0, 0, H - 1, "x"); rect(g, W - 1, 0, W - 1, H - 1, "x");
    rect(g, 0, 10, 6, 11, "=");
    rect(g, 6, 1, 6, 20, "|"); put(g, 6, 10, "="); put(g, 6, 11, "=");
    rect(g, 7, 10, 27, 11, "="); rect(g, 26, 3, 27, 11, "=");
    rect(g, 9, 13, 14, 18, '"'); rect(g, 18, 2, 23, 7, '"'); rect(g, 19, 14, 25, 19, '"');
    for (const [x, y] of [[8, 3], [12, 5], [15, 15], [28, 16], [10, 20], [29, 5], [16, 2]]) put(g, x, y, "#");
    rect(g, 13, 6, 16, 6, "x"); rect(g, 22, 12, 23, 13, "x"); rect(g, 2, 3, 3, 5, "x"); rect(g, 2, 15, 4, 17, "x");
    put(g, 15, 9, "n");
    TB.MAPS.res_glitch = Object.assign({}, PIX, {
      name: "The Glitch Fields", tiles: strs(g), grass: "#8a8a92", grass2: "#7a7a84", tall: "#5a5a66", path: "#b0b0b8", wall: "#3a3a46", battleBg: "glitch",
      encounters: { rate: 0.13, table: [["Mazemaw", 84, 86, 4], ["Stackit", 84, 86, 4], ["Pelletron", 85, 86, 1], ["Bitling", 84, 85, 2]] },
      buildings: [],
      signs: [],
      warps: [
        { x: 0, y: 10, to: "res_keep", tx: 32, ty: 13, dir: "left" }, { x: 0, y: 11, to: "res_keep", tx: 32, ty: 14, dir: "left" },
        { x: 26, y: 2, to: "res_debug", tx: 7, ty: 9, dir: "up", cond: () => TB.flag("RES_M06"), blockedText: ["(A door made of floating green text. It reads: ACCESS DENIED. NO PLAYERS.)"] },
        { x: 27, y: 2, to: "res_debug", tx: 7, ty: 9, dir: "up", cond: () => TB.flag("RES_M06"), blockedText: ["(A door made of floating green text. It reads: ACCESS DENIED. NO PLAYERS.)"] },
      ],
      objects: [
        ...[[9, 7], [14, 3], [20, 9], [24, 15], [11, 17], [29, 12], [3, 8], [17, 18]].map(([x, y]) => ({ x, y, draw: (px, py, t) => RK.drawGlitch(px, py, t) })),
        { x: 26, y: 1, draw: (px, py, t) => drawTextDoor(px + 32, py + 40, t) },
        { x: 15, y: 9, use: () => TB.RES4.glitchSign() },
        { x: 28, y: 10, cond: () => TB.flag("RES_SHARD"), draw: (px, py, t) => { ctx.fillStyle = "rgba(90,255,138," + (0.35 + 0.2 * Math.sin(t * 4)) + ")"; ctx.fillRect(px + 8, py - 200, 48, 264); }, use: () => TB.RES4.beam() },
      ],
      npcs: [
        { id: "gf_gate", x: 6, y: 10, cond: () => !TB.flag("RES_GATE_OPEN"), drawFn: (px, py, t) => { TB.rr(px + 2, py - 60, 60, 188, 6, "#4a4a56", "#1a1a26", 4); for (let i = 0; i < 3; i++) { ctx.fillStyle = "#f2c232"; ctx.beginPath(); ctx.arc(px + 32, py - 30 + i * 22, 6, 0, 7); ctx.fill(); } TB.text("INSERT TOKEN", px + 32, py + 50, 14, "#f2c232", "center", 900); }, talk: () => TB.RES4.gate() },
        { id: "gf_gate2", x: 6, y: 11, cond: () => !TB.flag("RES_GATE_OPEN"), drawFn: () => {}, talk: () => TB.RES4.gate() },
        { id: "gf_sage", x: 12, y: 4, look: L.sage, dir: "down", cond: () => TB.flag("RES_GATE_OPEN") && !TB.flag("RES_SAGE_2"), drawFn: (px, py, t) => {
          ctx.fillStyle = "#3f9a4a"; ctx.beginPath(); ctx.arc(px + 32, py + 20, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#7a5236"; ctx.fillRect(px + 26, py + 34, 12, 28);
          ctx.fillStyle = "#3a3a5a"; ctx.fillRect(px + 18 + Math.sin(t * 9) * 3, py + 46, 8, 16); ctx.fillRect(px + 38 - Math.sin(t * 9) * 3, py + 46, 8, 16);
        }, talk: () => TB.RES4.m06() },
        { id: "gf_alpha", x: 25, y: 4, look: L.grunt, dir: "down", cond: () => TB.flag("RES_GATE_OPEN") && !TB.flag("RES_M06"), talk: async () => { await say("GRUNT (ALPHA)", "Halt! This area is out of bounds! Says so on our sign!"); } },
        { id: "gf_beta", x: 28, y: 4, look: L.grunt, dir: "down", cond: () => !TB.flag("RES_M06") || TB.flag("RES_UNDO_2"), talk: async () => {
          await say("GRUNT (BETA)", TB.flag("RES_UNDO_2") ? "I'm keeping the sign. I'm not a Redactor anymore. I'm a sign guy." : "I made the sign. It says NO PLAYERS. I'm proud of the sign.");
        } },
        { id: "gf_sage_door", x: 25, y: 4, look: L.sage, dir: "down", cond: () => TB.flag("RES_M06") && !TB.flag("RES_UNDO_2"), talk: async () => { await sage("Guarding the door! Arms crossed! Very serious! ...Go win, {PLAYER}."); } },
        { id: "gf_glitched", x: 20, y: 11, look: L.kid, dir: "left", talk: async () => { await say("GLITCHED NPC (???)", "Hello I am a person. Hello I am a perso. Hello I am a pers."); } },
        { id: "gf_louise", x: 8, y: 16, look: L.grunt, dir: "right", talk: async () => { await say("LOST GRUNT (LOU-ISE)", "I clipped through the floor two days ago. Is it still Tuesday?"); } },
        TB.trainerNpc({ id: "gf_glitchkid", x: 17, y: 12, look: L.gamer3, dir: "down", trainer: { id: "gf_glitchkid", name: "SPEEDGLITCHER SKIP-2", sight: 3, team: () => [mon("Mazemaw", 85), mon("Stackit", 85), mon("Pelletron", 85)],
          intro: ["I'm Skip! The other Skip! The one who skipped INTO the map! Battle!"], winLines: ["Back to the menu for me. If I can find it."], prize: 2600 } }),
      ],
      onEnter: async () => {
        TB.banner("The Glitch Fields");
        if (!TB.flag("RES_GLITCH_IN")) {
          TB.setFlag("RES_GLITCH_IN");
          await say("(The map tiles flicker. Trees grow the wrong way. The sky is a grey checkerboard.)");
          await tips("TIP: Welcome to the Glitch Fields. TIP: You... shouldn't be here.");
          await tips("TIP: Neither should I. My text is going wobbly. Is my text wobbly?");
          await tips("T1P: Okay it's a little wobbly. T1P: There's a gate. T1P: It wants tokens.");
        }
      },
    });
  })();

  // ======================================================================
  //  THE DEBUG ROOM and CONTINUE SPIRE
  // ======================================================================
  (function () {
    const W = 15, H = 11;
    const g = G(W, H, "F");
    rect(g, 0, 0, W - 1, 0, "x"); rect(g, 0, H - 1, W - 1, H - 1, "x"); rect(g, 0, 0, 0, H - 1, "x"); rect(g, W - 1, 0, W - 1, H - 1, "x");
    put(g, 7, H - 1, "c");
    TB.MAPS.res_debug = {
      name: "The Debug Room", indoor: true, tiles: strs(g), floor: "#2a2a34", floor2: "#26262e", wall: "#101018", carpet: "#3aff6a", battleBg: "glitch", realm: "Respawn Reach",
      warps: [{ x: 7, y: H - 1, to: "res_glitch", tx: 26, ty: 3, dir: "down" }],
      signs: [],
      objects: [
        { x: 2, y: 2, draw: (px, py, t) => drawFloatMenu(px, py, t, "SPAWN ITEM", "#3aff6a") },
        { x: 11, y: 2, draw: (px, py, t) => drawFloatMenu(px, py, t, "NO CLIP", "#3affd0") },
        { x: 2, y: 6, draw: (px, py, t) => drawFloatMenu(px, py, t, TB.flag("RES_UNDO_2") || TB.flag("RES_GODMODE_OFF") ? "GOD MODE: OFF" : "GOD MODE: ON", "#ff3a9a") },
        { x: 7, y: 2, cond: () => !TB.flag("RES_SHARD"), draw: (px, py, t) => { const on = Math.floor(t * 0.8) % 3 === 0; RK.drawCrystal(px, py, t, on); } },
        { x: 7, y: 4, cond: () => TB.flag("RES_SHARD"), draw: (px, py, t) => { if (TB.flag("RES_CREST_N") && !TB.flag("RES_PACT_N")) RK.drawGlitch(px, py, t); }, use: () => TB.RES4.nullcrash() },
      ],
      npcs: [{ id: "db_undo", x: 7, y: 4, look: L.undo, dir: "down", cond: () => !TB.flag("RES_UNDO_2"), talk: () => TB.RES4.m07() }],
      onEnter: async () => { TB.banner("The Debug Room"); if (TB.flag("RES_M06") && !TB.flag("RES_UNDO_2")) await TB.RES4.m07(); },
    };
  })();
  (function () {
    const W = 15, H = 13;
    const g = G(W, H, "x");
    rect(g, 3, 2, 11, 11, "."); rect(g, 7, 4, 7, 11, "=");
    put(g, 7, 3, "Y");
    TB.MAPS.res_spire = Object.assign({}, PIX, {
      name: "Continue Spire", tiles: strs(g), grass: "#c8c8d8", grass2: "#b8b8cc", path: "#e0e0f0", battleBg: "pixel",
      warps: [{ x: 7, y: 11, to: "res_glitch", tx: 27, ty: 10, dir: "down" }],
      buildings: [], signs: [],
      objects: [
        { x: 7, y: 3, draw: (px, py, t) => drawSpireShard(px, py, t, TB.flag("RES_SHARD")), use: () => TB.RES4.respawnix() },
        { x: 5, y: 9, draw: (px, py, t) => RK.drawCrystal(px, py, t, true), use: async () => { TB.healParty(); S().lastHeal = { map: "res_spire", x: 7, y: 10 }; await say("(The Spire's Save Crystal chimes: 'PROGRESS SAVED!' Your Echoes feel rested.)"); } },
      ],
      npcs: [],
      onEnter: async () => { TB.banner("Continue Spire"); },
    });
  })();
  TB.RIFT_DEST.push({ name: "Continue Spire", map: "res_spire", x: 7, y: 10, ok: () => TB.flag("RES_SHARD") });

  // ---------- the three 1-Up Hearts (Extra Life Crest) ----------
  TB.MAPS.res_turbo.objects.push({ x: 30, y: 9, cond: () => !(S().resHearts || {})[1], draw: (px, py, t) => drawHeart(px, py - 40, t), use: () => TB.RES.heart(1) });
  TB.MAPS.res_turbo.objects.push({ x: 30, y: 8, use: async () => { await say(TB.flag("RES_SEAL_3") ? "(The Turbo Loop ramp. With the Token Seal, a jump pad here would launch you into a Glide.)" : "(A big ramp off the side of the track. Something green floats way out past the end of it.)"); } });
  const M3 = TB.MAPS.res_mine3;
  M3.objects.push({ x: 18, y: 1, cond: () => !(S().resHearts || {})[2], draw: (px, py, t) => { if (TB.flag("RES_SEAL_4")) drawHeart(px, py, t); else { ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(px, py, T, T); } }, use: () => TB.RES.heart(2) });

  // ======================================================================
  //  THE STORY
  // ======================================================================
  // a battle with Sage fighting beside you (emulated: Sage's Echo hits the foe each turn and takes a hit every other turn)
  async function tagBattle(team, foeName, look, extra) {
    const pals = [mon(rivalName(), 85), mon("Spindash", 84)];
    let pi = 0; const pal = () => pals[pi];
    return TB.battle(Object.assign({ bg: "glitch", noWhiteout: true,
      trainer: Object.assign({ name: foeName, look, team, prize: 3000 }, extra || {}),
      hud: () => (pal() ? "SAGE: " + TB.monName(pal()) + "  " + Math.max(0, Math.round(100 * pal().hp / pal().maxhp)) + "%" : "SAGE: out of Echoes"),
      onTurn: async (B) => {
        if (B.turn === 1) await sage("Combo move! Go go go!");
        if (!pal()) return;
        const f = B.foe(), d = Math.max(1, Math.floor(f.maxhp * 0.12));
        f.hp = Math.max(0, f.hp - d); B.flash.foe = 0.4;
        await say("Sage's " + TB.monName(pal()) + " attacks! " + TB.monName(f) + " takes a hit!");
        if (B.turn % 2 === 0) {
          pal().hp = Math.max(0, pal().hp - Math.floor(pal().maxhp * 0.35));
          await say("The foe's " + TB.monName(f) + " strikes back at Sage's " + TB.monName(pal()) + "!");
          if (pal().hp <= 0) { await say("Sage's " + TB.monName(pal()) + " fainted!"); pi++; if (pal()) await say("Sage sent out " + TB.monName(pal()) + "!"); else await sage("I'm out! It's all you!"); }
        }
      } }));
  }

  TB.RES4 = {
    async gate() {
      if (!S().bag.contoken) { await say("(A stone gate with three coin slots. INSERT TOKEN. You don't have any tokens.)"); return; }
      await say("(A stone gate with three coin slots. INSERT TOKEN. INSERT TOKEN. INSERT TOKEN.)");
      const p = await choose(["Insert the Continue Tokens.", "Not yet."]);
      if (p !== 0) return;
      S().bag.contoken = 0;
      await say("(Three tokens drop into the slots. Clink. Clink. Clink. The gate flickers open.)");
      TB.setFlag("RES_GATE_OPEN");
      await say("(Somewhere ahead, a muffled voice: 'HELLO? Is someone there? I'm stuck in a tree!')");
    },
    async m06() {
      await TB.moment("SP-RES-16");
      await say("(A purple hoodie is stuck halfway inside a tree. Only the legs are kicking.)");
      TB.moment(null);
      await sage("HELLO? Is someone there? I'm stuck in a tree! INSIDE a tree!");
      await sage("I walked into it and it let me. Then it stopped letting me.");
      const p = await choose(["(Pull Sage out.)", "Plot twist?"]);
      if (p === 1) await sage("Do NOT use my line while I'm in a tree!");
      await say("(POP! Sage flies out of the tree and lands on their face.)");
      await sage("Thanks. I followed Undo in here. Then the floor fell off the map. Then the tree.");
      await sage("He's in a room called the Debug Room. Grunts at the door. Two of them.");
      await sage("I could take them on my own. Totally. But...");
      if (TB.flag("INTERLUDE_2_DONE")) await sage("We're a team now. Remember? Let's do the thing. The double battle thing.");
      else await sage("...okay, I can't. Just this once. Team up? Don't make it weird.");
      await TB.fade(300, true); TB.world.load("res_glitch", 26, 6, "up"); await TB.fade(300, false);
      await say("(Two grunts stand by a door made of floating green text. One holds a sign: NO PLAYERS.)");
      await say("GRUNT (ALPHA)", "Halt! This area is out of bounds! Says so on our sign!");
      await say("GRUNT (BETA)", "I made the sign. I'm proud of the sign.");
      await sage("Nice sign. We're gonna battle you now.");
      await say("GRUNT (BETA)", "Aw. I hoped the sign would work.");
      const team = [mon("Pelletron", 84), mon("Lineclear", 84), raw("Cubolem", 85), mon("Spindash", 85)];
      const r = await tagBattle(team, "GRUNTS ALPHA & BETA", L.grunt, { winLines: ["We've been... de-bugged.", "Can I keep the sign at least?"], loseLines: ["The sign worked! THE SIGN WORKED!"] });
      TB.healParty();
      if (r !== "win") { await sage("Ow. Okay. Regroup. Heal up. We go again. That's the Respawn Reach way!"); return; }
      await sage("That was AWESOME. We're like a combo move!");
      await say("GRUNT (ALPHA)", "Here. The Debug Key. Boss made us hold it. We don't even like him.");
      await say("GRUNT (ALPHA)", "He shouts at us when he loses. He loses a lot. He shouts a lot.");
      await say("GRUNT (BETA)", "He used to be nice. Before he played the Lag Temple and couldn't finish it.");
      await say("GRUNT (BETA)", "He tried it two hundred times. Then he said 'games are unfair' and went weird.");
      await say("(They hand over the Debug Key and walk away holding their sign.)");
      TB.give("debugkey", 1); TB.give("gildedink", 1); await notice("Got the Debug Key and a Gilded Ink!");
      await sage("Huh. He got stuck on a level. That's... kind of sad, actually.");
      await sage("I get stuck all the time. On my sister. On being me. On trees.");
      await sage("You go in. I'll guard the door so no more grunts sneak up.");
      await sage("And {PLAYER}? Win. Don't make me come in and do it myself.");
      await say("(Sage stands in front of the door, arms crossed, very serious. Then waves. Then crosses arms again.)");
      TB.setFlag("RES_SAGE_2"); TB.setFlag("RES_M06");
      TB.save();
    },
    async m07() {
      if (!TB.flag("RES_M07_TALKED")) {
        await TB.moment("SP-RES-17");
        await say("(The Debug Room. A grey void with floating menus: SPAWN ITEM. NO CLIP. GOD MODE: ON.)");
        await say("(In the middle, Admin Undo sits on a floating chair. A green crystal hangs above him, blinking slowly.)");
        await say("(Blink... blink...... blink. Each blink is slower than the last.)");
        TB.moment(null);
        await undo("You again. You know you keep trying, right? That's the whole problem with you.");
        await undo("It's almost empty. Look. One more blink, maybe two.");
        await undo("Then nobody in Respawn Reach respawns. Lose once and you're a blank sketch.");
        await tips("TIP: Why would you want that?! TIP: Seriously! I'm asking!");
        await undo("Because then it's FAIR. Everyone gets one try. Same as me.");
        await undo("I tried the Lag Temple two hundred times. Two hundred! I never beat it.");
        await undo("And every time I respawned, everyone watched me fail again.");
        await undo("With one life, you fail once and it's over. Nobody has to watch.");
        const p = await choose(["Failing isn't the end. That's the point of trying again.", "I'd watch. And I'd cheer.", "You're just a sore loser."]);
        await undo(["Easy to say when you're winning.", "...Nobody cheers for the guy on try two hundred.", "YES. I KNOW. THANKS."][p]);
        await undo("Whatever. I turned on God Mode. You can't beat God Mode.");
        await tips("TIP: ...Actually, God Mode isn't allowed in Echoweaver battles.");
        await tips("TIP: I am turning it off. TIP: *click*");
        TB.setFlag("RES_GODMODE_OFF");
        await say("(The GOD MODE: ON menu flips to OFF. Undo's jaw drops.)");
        await undo("You can't do that! You're a tutorial!");
        await tips("TIP: I'm a tutorial with ADMIN RIGHTS. Read the fine print.");
        TB.setFlag("RES_M07_TALKED");
      } else {
        await undo("Back again. Of course you are. Try two? Three? I'm not counting. I'm counting.");
      }
      await tips("TIP: He'll hit UNDO every fourth turn. TIP: His last hit happens again. TIP: I'll warn you!");
      const team = [mon("Pelletron", 85), mon("Ghostgobbler", 85), raw("Craftitan", 86), mon("Boostgolin", 86), mon("Combotron", 87)];
      let last = null;
      const r = await TB.battle({ bg: "glitch", trainer: { name: "ADMIN UNDO", look: L.undo, team, lastLine: "Combotron! Last life! LAST LIFE!",
        winLines: ["...", "I lost. Again. On the last level. Again."], loseLines: ["See? One try. That's how it fee... ugh, the inn's still working. Fine. Come back."], prize: 9000 },
        hud: (B) => "REWIND IN " + (4 - ((B.turn || 0) % 4)),
        onTurn: async (B) => {
          const t = B.turn || 0;
          if (t % 4 === 3) await tips("TIP: Rewind incoming!");
          if (t % 4 === 0 && t > 0) {
            await undo("UNDO!");
            const f = B.foe();
            if (last && last.mon === f && last.hp > f.hp) { f.hp = last.hp; B.flash.foe = 0.6; await say("(The screen rewinds! " + TB.monName(f) + "'s last hit never happened!)"); }
            const d = Math.max(1, Math.floor(B.me.maxhp * 0.2)); B.me.hp = Math.max(1, B.me.hp - d);
            await say("(...and its last attack plays again! " + TB.monName(B.me) + " takes a hit!)");
          }
          last = { mon: B.foe(), hp: B.foe().hp };
        } });
      if (r !== "win") { if (r === "lose") await K.lose("res_undo2", team, "Admin Undo"); return; }
      await undo("I QUIT. I QUIT! I'M UNPLUGGING!");
      await say("(He grabs his headset cable and yanks it. Nothing happens. He's not plugged into anything.)");
      await undo("...It's wireless. I forgot it's wireless.");
      await say("(He slumps in the floating chair. The Taleshard blinks once, very faintly.)");
      const q = await choose(["Want to try the Lag Temple together sometime?", "Try two hundred and one. That's the one you win."]);
      await undo(q === 0 ? "...Co-op? Nobody's ever asked me to co-op." : "...That's the dumbest thing I ever heard. (He almost smiles.)");
      await undo("Take the stupid crystal. It's yours. It was always gonna be yours.");
      await undo("The hero always wins in the end. That's just how the game's written.");
      await undo("(quietly) I wanted to be in the part where you win, just once.");
      await say("(He flickers out. A little text box hangs where he was: PLAYER 2 HAS LEFT THE GAME.)");
      await say("(Then, very small, another one: PLAYER 2 MIGHT COME BACK.)");
      TB.setFlag("RES_UNDO_2");
      return this.returnShard();
    },
    async returnShard() {
      await say("(You take the Continue Taleshard. The Debug Room shakes. The floor un-glitches, tile by tile.)");
      await say("(A spiral of green light carries you up through the ceiling...)");
      await fadeTo("res_spire", 7, 5, "up");
      await TB.moment("SP-RES-18", "flash");
      TB.setFlag("RES_SHARD"); S().shards = (S().shards || 0) + 1; S().coins += 3000;
      await say("(The top of Continue Spire. The Taleshard slots into its pedestal. It blinks: blink, blink, blink! Steady and bright.)");
      await say("(Across the whole map, every Save Crystal lights green at once. A chime: PROGRESS SAVED.)");
      TB.moment(null);
      await tips("TIP: You did it! TIP: Everyone can respawn again! TIP: I'm crying! Pop-ups can cry!");
      await TB.moment("SP-RES-19");
      await say("(Two shapes fill the sky above the Spire. A phoenix of green and gold pixels, trailing heart icons.)");
      await say("(And a kraken made of checkerboard squares and broken code, its tentacles flickering.)");
      await say("RESPAWNIX", "(A bright chiptune trill. Little hearts fall like snow.)");
      await say("NULLCRASH", "(A crackle of static. The screen shakes for one frame.)");
      TB.moment(null);
      await tips("TIP: Those are the Sovereigns. Respawnix, the Extra Life. Nullcrash, the Fatal Error.");
      await tips("TIP: One gives everything another try. The other makes trying matter.");
      await tips("TIP: They don't fight anyone yet. They're watching you. That means you impressed them.");
      await say("(Respawnix drops a single glowing copy of the Taleshard into your Lorebook. Then both Sovereigns fade.)");
      TB.give("continueecho", 1); TB.give("gildedink", 3);
      await notice("Got the Continue Taleshard Echo, 3 Gilded Inks and 3,000 coins!");
      await tips("TIP: That's a Taleshard Echo. A copy you can carry. TIP: A gem-fisted fellow from Capeworth loves these.");
      await tips("TIP: Granny Joy knows the old story about those two. TIP: Ask her about the Crests. TIP: She'll want to give you popcorn. TIP: Accept the popcorn.");
      TB.setFlag("RES_COMPLETE");
      await this.lifeCrest();
      await say("★ Respawn Reach: the Continue Taleshard is home ★");
      TB.save();
    },
    async beam() {
      await say("(A column of green light. It hums: 'CONTINUE?')");
      const p = await choose(["Continue! (Ride up to the Spire)", "Not now."]);
      if (p === 0) await fadeTo("res_spire", 7, 10, "up");
    },

    // ---------- the Crests ----------
    async glitchSign() {
      if (!TB.flag("RES_SHARD") || TB.flag("RES_CREST_N")) { await say("(A sign: DO NOT DO THE GLITCH.)"); return; }
      await say("(A sign: DO NOT DO THE GLITCH. Underneath, in smaller letters: 'up 3, left 1, then talk to me with your back turned. DON'T.')");
      const p = await choose(["Do the glitch.", "Don't do the glitch."]);
      if (p !== 0) { await tips("TIP: Good. Obeying signs. TIP: ...I'm a little disappointed, actually."); return; }
      await say("(You walk up three steps. Left one. You turn your back on the sign and say 'hi.')");
      await say("(The screen tears. You fall through the floor into a checkerboard space. A cracked medallion sits there.)");
      await tips("TIP: You did the glitch. TIP: The sign said not to. TIP: I'm so proud of you.");
      await tips("TIP: The Error Crest. It's... buzzing. Don't lick it.");
      TB.setFlag("RES_CREST_N"); TB.give("errorcrest", 1); await notice("Got the Error Crest!");
      await tips("TIP: The Debug Room is quiet now. TIP: Nullcrash will be waiting where Undo sat.");
    },
    hearts() { return Object.keys(S().resHearts || {}).length; },
    async lifeCrest() {
      if (this.hearts() < 3 || TB.flag("RES_CREST_R") || !TB.flag("RES_SHARD")) return;
      TB.setFlag("RES_CREST_R"); TB.give("lifecrest", 1);
      await say("(The three 1-Up Hearts spin together and become a green medallion.)");
      await tips("TIP: The Extra Life Crest! TIP: It's warm. TIP: Like a fresh save.");
      await notice("Got the Extra Life Crest!");
    },
    async respawnix() {
      if (!TB.flag("RES_SHARD")) { await say("(An empty pedestal at the top of the Spire.)"); return; }
      if (TB.flag("RES_PACT_R")) { await say("(The Continue Taleshard blinks, steady and bright. A heart icon drifts past, now and then.)"); return; }
      if (!TB.flag("RES_CREST_R")) { await say("(The Continue Taleshard blinks, steady and bright." + (TB.flag("RES_JOY_LEGEND") ? " Respawnix will come for the Extra Life Crest: three 1-Up Hearts. " + this.hearts() + " of 3 found.)" : ")")); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-RES-20", "flash");
      await say("(You place the Crest. The pixel phoenix bursts out of the Taleshard light.)");
      TB.moment(null);
      await say("RESPAWNIX", "(A chiptune trill. Three hearts float above it: ♥ ♥ ♥)");
      await tips("TIP: It has three lives. TIP: It wants you to take all three. In a row.");
      await tips("TIP: No items in this one. TIP: No breaks!");
      const p = await choose(["Begin the Trial", "Not yet"], "Face Respawnix's Trial?");
      if (p !== 0) { await say("(Respawnix folds back into the light. It'll be here. It always comes back.)"); return; }
      let lives = 3;
      const r = await TB.battle({ wild: TB.makeMon(sp("Respawnix"), 86), sovereign: true, bg: "pixel", noWhiteout: true, noBag: true, sovereignIntro: "Respawnix, the Extra Life, spreads its wings!",
        hud: () => "RESPAWNIX  " + "♥ ".repeat(lives).trim(),
        dmgMod: (B, me, d) => (me ? d : d * (lives === 3 ? 1 : lives === 2 ? 1.15 : 1.3)),
        revive: async (B) => {
          if (lives <= 1) return false;
          lives--; B.foe().hp = B.foe().maxhp;
          await say(lives === 2 ? "(Respawnix bursts into green light... and respawns! Its feathers turn gold!)" : "(Respawnix respawns again! It trails rainbow sparks! Last life!)");
          return true;
        } });
      TB.healParty();
      if (r !== "win") { await tips(r === "lose" ? "TIP: It's okay. TIP: That's literally its whole thing. Try again." : "TIP: It'll wait. TIP: It's very good at waiting."); return; }
      await tips("TIP: All three lives! TIP: It's bowing! Phoenixes can bow!");
      await say("(Respawnix lands. One heart floats to your Lorebook and becomes a page.)");
      TB.setFlag("RES_PACT_R");
      await pact("Respawnix", 88);
      if (TB.flag("RES_PACT_N")) await this.bothPacts();
      TB.save();
    },
    async nullcrash() {
      if (TB.flag("RES_PACT_N")) { await say("(The Debug Room is quiet. A single squiggle of code floats by, and waves.)"); return; }
      if (!TB.flag("RES_CREST_N")) { await say("(The spot where Undo's chair floated. The floor is a little bit... wrong. Like it's waiting for something broken.)"); return; }
      if (!S().party.some((m) => m.hp > 0)) { await say("Your Echoes are too tired. Rest them first."); return; }
      await TB.moment("SP-RES-21");
      await say("(You place the Error Crest. The floor turns blue. The checkerboard kraken rises.)");
      TB.moment(null);
      await say("NULLCRASH", "(Static. Floating text: AN ERROR HAS OCCURRED. PLAY ANYWAY? Y/N)");
      const p = await choose(["Y", "N"]);
      if (p === 1) await tips("TIP: It heard 'Y.' TIP: Errors don't listen.");
      await tips("TIP: The screen will glitch. Your moves will shuffle. Read every button before you press it! TIP: Win before 20 turns!");
      const keep = S().party.map((m) => m.moves.slice());
      const r = await TB.battle({ wild: TB.makeMon(sp("Nullcrash"), 86), sovereign: true, bg: "glitch", noWhiteout: true, sovereignIntro: "Nullcrash, the Fatal Error, crashes in!",
        hud: (B) => "FATAL ERROR  " + Math.max(0, 20 - (B.turn || 0)) + " turns left",
        onTurn: async (B) => {
          const ms = B.me.moves;
          for (let i = ms.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ms[i], ms[j]] = [ms[j], ms[i]]; }
          if (ms.length > 1) await say("(The screen tears! " + TB.monName(B.me) + "'s moves shuffle around!)");
          if ((B.turn || 0) === 2) await tips("TIP: 'Fight' is where 'Bag' was! TIP: Deep breaths!");
          if ((B.turn || 0) >= 20) { await say("(BLUE SCREEN. Nullcrash blinks out.)"); B.forceEnd = "run"; }
        } });
      S().party.forEach((m, i) => { if (keep[i]) m.moves = keep[i]; });
      TB.healParty();
      if (r !== "win") { await tips(r === "lose" ? "TIP: Error 404: win not found. TIP: Try again. It's fair. It's FAIR this time." : "TIP: Time ran out. TIP: Errors are patient. TIP: Try again."); return; }
      await tips("TIP: You beat the error! TIP: The error is... smiling? Errors can smile?");
      await say("(Nullcrash's tentacles stop flickering. One squiggle of code writes itself into your Lorebook.)");
      TB.setFlag("RES_PACT_N");
      await pact("Nullcrash", 88);
      if (TB.flag("RES_PACT_R")) await this.bothPacts();
      TB.save();
    },
    async bothPacts() {
      await tips("TIP: Both of them! TIP: Try again, but try for real. TIP: That's the deal. TIP: You're the deal now.");
    },

    journalRows() {
      const rows = [];
      if (TB.flag("RES_SEAL_4") && !TB.flag("RES_SHARD")) {
        rows.push({ label: "○ Take back the Continue Taleshard", sub: !TB.flag("RES_GATE_OPEN") ? "The Glitch Fields, east of Checkpoint Keep. Bring the Continue Tokens." : !TB.flag("RES_M06") ? "Find Sage in the Glitch Fields, then the Debug Room door" : "The Debug Room. Admin Undo is waiting." });
      }
      if (TB.flag("RES_SHARD") && (!TB.flag("RES_PACT_R") || !TB.flag("RES_PACT_N"))) {
        rows.push({ label: "Sovereign Trials", sub: "Granny Joy tells the old story (Joystick Palace)", dim: true });
        rows.push({ label: (TB.flag("RES_CREST_R") ? "✓ " : "○ ") + "Extra Life Crest", sub: "Three 1-Up Hearts: up high in Sporewood (Climb), off the Turbo Loop ramp (Glide), in a dark corner of the Deep Mine (Light)", right: this.hearts() + " / 3", dim: TB.flag("RES_CREST_R") });
        rows.push({ label: (TB.flag("RES_CREST_N") ? "✓ " : "○ ") + "Error Crest", sub: "A sign in the Glitch Fields says DO NOT DO THE GLITCH", dim: TB.flag("RES_CREST_N") });
        rows.push({ label: (TB.flag("RES_PACT_R") ? "✓ " : "○ ") + "Respawnix's Trial", sub: "Continue Spire summit, with the Extra Life Crest", dim: TB.flag("RES_PACT_R") });
        rows.push({ label: (TB.flag("RES_PACT_N") ? "✓ " : "○ ") + "Nullcrash's Trial", sub: "The Debug Room, with the Error Crest", dim: TB.flag("RES_PACT_N") });
      }
      return rows;
    },
  };

  // the three hearts (the Sporewood mushroom already calls TB.RES.heart(0))
  TB.RES.heart = async function (i) {
    const need = ["RES_SEAL_2", "RES_SEAL_3", "RES_SEAL_4"][i], move = ["Climb", "Glide", "Light"][i];
    const d = S().resHearts = S().resHearts || {};
    if (d[i]) { if (i === 0) await say("(The top of the mushroom is empty now. Just a nice view.)"); return; }
    if (!TB.flag(need)) { await say(i === 2 ? "(It's pitch dark in this corner. Something green might be in there. You'd need Light.)" : "(Something green and heart-shaped, way out of reach. You'd need " + move + ".)"); return; }
    d[i] = true;
    await say(["(With the Block Seal, you Climb the giant mushroom, cap by cap. On top: a little green heart that says 1UP!)", "(You hit the jump pad off the ramp and Glide, arms out, over the outfield. You snatch a green heart out of the air! 1UP!)", "(Your Echo lights up the dark corner. Tucked in the rock: a green heart that says 1UP!)"][i]);
    await notice("Got a 1-Up Heart! (" + Object.keys(d).length + " / 3)");
    if (!TB.flag("RES_SHARD") && Object.keys(d).length >= 3) await tips("TIP: Three hearts! TIP: They want to be a Crest. TIP: They'll wait until the Taleshard is home.");
    await TB.RES4.lifeCrest();
  };
  TB.RES_JOURNAL.push(() => TB.RES4.journalRows());
})(window.TB);
