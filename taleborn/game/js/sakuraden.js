// Taleborn: the Sakuraden opening. Torii Path (the route from the Rift Gate Torii), Petalfall Village
// (a full town with 12 buildings), its interiors, the Ippo Dojo gauntlet and the town's errands.
// Dialogue comes from taleborn/story/02_SAKURADEN.md (SAK-M01, SAK-C1, SAK-N, Section 13) and is lightly trimmed.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const T = TB.TILE;
  const ctx = TB.ctx;
  const { G, rect, put, frame, strs, scatter, drawTorii, drawStall, drawWell, drawSandbag, innMap } = TB.mapKit;
  const say = (a, b) => TB.say(a, b), choose = (o, p) => TB.choose(o, p), notice = (m) => TB.notice(m);
  const S = () => TB.S;
  const sp = (n) => TB.findSpecies(n);
  const STORY = () => TB.STORY;

  // ---------- new looks ----------
  Object.assign(TB.LOOKS, {
    ryo: { shirt: "#d8343a", hair: "#2a1a1a", hat: { type: "cap", color: "#2a2a3a" }, pants: "#2a2a3a" },
    mio: { shirt: "#7ad0a0", hair: "#e8a040", hairStyle: "buns" },
    aoi: { shirt: "#2a3a6a", trim: "#ffffff", hair: "#231c24", hairStyle: "long", pants: "#2a3a6a" },
    jiro: { shirt: "#3c8ef0", hair: "#5a3a2a", hat: { type: "cap", color: "#f2c232" }, pants: "#b89a6a" },
    sho: { shirt: "#2a2a36", hair: "#231c24", hairStyle: "spiky", pants: "#3a3a42", acc: { type: "scarf", color: "#8a2a3a" } },
    kaito: { shirt: "#f2c232", hair: "#c8642c", hairStyle: "curly", pants: "#34405a", back: { type: "pack", color: "#a87e50" } },
    ayame: { shirt: "#a056c8", hair: "#231c24", hairStyle: "ponytail", pants: "#3a2a48", back: { type: "cape", color: "#7a3ac0" } },
    haru: { shirt: "#e04848", hair: "#231c24", hairStyle: "spiky", hat: { type: "band", color: "#ffffff" } },
    natsu: { shirt: "#7fd8f0", hair: "#5a3a2a", hairStyle: "buns" },
    emi: { shirt: "#ff8ab8", hair: "#c8642c", hairStyle: "ponytail" },
    isamu: { shirt: "#7a8a4a", hair: "#4a3a2a", hat: { type: "cap", color: "#e8d090" }, pants: "#5a4a3a" },
    genji: { shirt: "#5a6a8a", hair: "#d8d8e0", hairStyle: "buzz", beard: "#d8d8e0" },
    ine: { shirt: "#c89a6a", hair: "#e8e8e8", hairStyle: "buns", hat: { type: "cap", color: "#e8d090" }, pants: "#5a7a9a", skin: "#e0a878" },
    kotone: { shirt: "#ffd36a", hair: "#ff8ab8", hairStyle: "braids", acc: { type: "badge", color: "#ff9ec0" }, back: { type: "pack", color: "#ff9ec0" } },
    mochizuki: { shirt: "#f4f0ea", trim: "#d8343a", hair: "#3a3a3a", hairStyle: "long", pants: "#d8343a" },
    nuiko: { shirt: "#3cc8c0", hair: "#231c24", hairStyle: "buns", apron: "#ff9ec0" },
    saki: { shirt: "#ffb3cf", hair: "#c86a3a", hairStyle: "ponytail", apron: "#ffffff" },
    koji: { shirt: "#3c8ef0", hair: "#2a2a2a", apron: "#ffffff", glasses: true },
    teacher: { shirt: "#3a6a4a", hair: "#5a3a2a", hairStyle: "long", glasses: true, pants: "#2a2a30" },
    student: { shirt: "#f4f0ea", trim: "#2a3a6a", hair: "#7a4a2a", pants: "#2a3a6a" },
    student2: { shirt: "#f4f0ea", trim: "#d8343a", hair: "#231c24", hairStyle: "braids", pants: "#2a3a6a" },
    librarian: { shirt: "#8a5a34", hair: "#8a5ad8", hairStyle: "long", glasses: true },
    chiyo: { shirt: "#d0506a", hair: "#3a2a2a", hairStyle: "buns", apron: "#fff2dc" },
    tsuri: { shirt: "#3a6a8a", hair: "#e8e8e8", hat: { type: "cap", color: "#c8a070" }, beard: "#ffffff" },
    towa: { shirt: "#c8c8e0", hair: "#e8e8f0", hairStyle: "long", back: { type: "cape", color: "#8a8ab0" } },
    toku: { shirt: "#a87e50", hair: "#d8d8d8", hairStyle: "buns" },
    shin: { shirt: "#5a7a5a", hair: "#e8e8e8", beard: "#e8e8e8", glasses: true },
    kota: { shirt: "#f2c232", hair: "#4a3a2a", hat: { type: "cap", color: "#3aa05a" } },
    kotoha: { shirt: "#8a4ad0", hair: "#e8e8e8", hairStyle: "buns", glasses: true },
    ken: { shirt: "#f4f0ea", belt: "#3c7ae0", hair: "#231c24", hairStyle: "short", pants: "#f4f0ea" },
    aya: { shirt: "#f4f0ea", belt: "#e04848", hair: "#5a3a2a", hairStyle: "ponytail", pants: "#f4f0ea" },
    kai: { shirt: "#f4f0ea", belt: "#f4f0ea", hair: "#c8642c", pants: "#f4f0ea" },
    rei: { shirt: "#f4f0ea", belt: "#f4f0ea", hair: "#c8642c", hairStyle: "buns", pants: "#f4f0ea" },
  });

  // ---------- new items and gear ----------
  Object.assign(TB.ITEMS, {
    melonbun: { name: "Melon Bun", desc: "Crunchy on top, fluffy inside. Restores 35 HP.", heal: 35, price: 180 },
    fumikocookie: { name: "Fumiko's Thank-You Cookie", desc: "Grandma Fumiko always has cookies. Restores 50 HP.", heal: 50, price: 300 },
    dango: { name: "Hanami Dango", desc: "Three sweet dumplings on a stick. Restores 60 HP.", heal: 60, price: 350 },
    bento: { name: "Lunch Bento", desc: "One of Ramen Daisuke's lunch boxes. Deliver it while it's warm!" },
    ineboot: { name: "Muddy Boot", desc: "One of Granny Ine's lost boots. The paddies ate it." },
    windcard: { name: "Wind Card", desc: "A weather card with a tiny wind spirit inside. Use it on Fudalet to Ascend it into Fudakaze.", card: { from: "360_fudalet", to: "361_fudakaze" } },
  });
  Object.assign(TB.GEAR, {
    sakura_kimono: { name: "Sakura Kimono Set", slot: "Top", desc: "Full outfit: pink silk, cyan sash, gold petals. Ink works 10% better in Sakuraden.", fx: { ink: 1.1, inkRealm: "Sakuraden" }, look: { top: { color: "#ff9ec0", trim: "#3cc8c0", belt: "#3cc8c0" }, bottom: "#ff9ec0" }, price: 6000 },
    dojo_hachimaki: { name: "Dojo Hachimaki", slot: "Head", desc: "A headband from the Dojo Gauntlet. Ki-type Echoes earn 10% more EXP.", fx: { exp: 1.1, expType: "Ki" }, look: { hat: { type: "band", color: "#f4f0ea" } } },
  });
  // Gear can fill more than one look slot (the kimono is a full outfit)
  const basePlayerLook = TB.playerLook;
  TB.playerLook = function () {
    const L = basePlayerLook();
    const top = TB.GEAR[TB.S.gear && TB.S.gear.Top];
    if (top && top.look.bottom && !(TB.GEAR[TB.S.gear.Bottom])) L.pants = top.look.bottom;
    return L;
  };

  // ---------- helpers ----------
  const mons = (team) => team.map(([n, lv]) => TB.makeMon(sp(n), lv));
  // A Challenger Echoweaver. Spots you with `sight` tiles of line of sight, walks over, battles once.
  TB.trainerNPC = function (o) {
    const flag = "BEAT_" + o.id;
    return {
      id: o.id, x: o.x, y: o.y, dir: o.dir || "down", look: o.look, pet: o.pet, cond: o.cond,
      sight: o.sight === undefined ? 3 : o.sight, beaten: () => TB.flag(flag),
      talk: async (n) => {
        if (o.before && !(await o.before())) return;
        if (TB.flag(flag)) { const a = typeof o.after === "function" ? o.after() : o.after; for (const l of [].concat(a || o.win)) await say(o.name, l); return; }
        const r = await TB.battle({ bg: o.bg || TB.world.map.battleBg || "grass", noWhiteout: !!o.noWhiteout, trainer: {
          name: o.name, look: o.look, team: mons(typeof o.team === "function" ? o.team() : o.team),
          intro: o.intro, winLines: o.win, loseLines: o.lose, prize: o.prize, lastLine: o.lastLine,
        } });
        if (r === "win") { TB.setFlag(flag); delete n._pos; if (o.reward) await o.reward(); }
        else if (o.noWhiteout) TB.healParty(); else await TB.whiteout();
      },
    };
  };
  // An item lying on the ground (solid until picked up)
  function pickup(id, x, y, item, n, extra) {
    const flag = "ITEM_" + id;
    return { x, y, solid: true, cond: () => !TB.flag(flag),
      draw: (px, py, t) => {
        if (item === "ineboot") { TB.rr(px + 18, py + 22, 22, 30, 6, "#6a4a2a", "#3a2a48", 3); TB.rr(px + 18, py + 44, 34, 12, 5, "#6a4a2a", "#3a2a48", 3); return; }
        const b = Math.sin(t * 3 + x) * 3;
        ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(px + 32, py + 54, 16, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = item === "chaptercandy" ? "#ff8ab8" : "#ff6a7a"; ctx.beginPath(); ctx.arc(px + 32, py + 34 + b, 14, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#fffaf2"; ctx.beginPath(); ctx.arc(px + 32, py + 34 + b, 14, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + 32, py + 34 + b, 14, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 18, py + 34 + b); ctx.lineTo(px + 46, py + 34 + b); ctx.stroke();
      },
      use: async () => {
        TB.setFlag(flag); TB.give(item, n || 1);
        await notice("Found " + (n > 1 ? n + " " : "") + TB.ITEMS[item].name + (n > 1 ? "s" : "") + "!");
        if (item === "ineboot") await say("(" + (S().bag.ineboot || 0) + " of Granny Ine's 6 lost boots.)");
        if (extra) await extra();
      } };
  }
  // A simple house interior. door at the bottom middle; exit = the tile outside the door.
  function house(id, name, o) {
    const w = o.w || 11, h = o.h || 8, dx = Math.floor(w / 2);
    const g = G(w, h, "F");
    rect(g, 0, 0, w - 1, 0, "W"); rect(g, 0, 0, 0, h - 1, "W"); rect(g, w - 1, 0, w - 1, h - 1, "W"); rect(g, 0, h - 1, w - 1, h - 1, "W");
    put(g, dx, h - 1, "c"); put(g, dx, h - 2, "c");
    if (o.furn) o.furn(g, w, h);
    TB.MAPS[id] = Object.assign({
      name, indoor: true, tiles: strs(g), floor: o.floor || "#e8c898", floor2: o.floor2 || "#d0ac78", wall: o.wall || "#fff4e6", carpet: o.carpet || "#d0506a",
      warps: [{ x: dx, y: h - 1, to: o.exit.map || "petalfall", tx: o.exit.x, ty: o.exit.y, dir: "down" }],
      npcs: o.npcs || [], objects: o.objects || [], battleBg: o.battleBg || "sakura",
    }, o.extra || {});
    return { to: id, tx: dx, ty: h - 2, dir: "up" };
  }
  const lines = (who, ls) => async () => { for (const l of ls) await say(who, l); };
  const beatCount = (ids) => ids.filter((i) => TB.flag("BEAT_" + i)).length;

  const interiors = {};

  // ================= TORII PATH =================
  const TORII_TRAINERS = ["tp_aoi", "tp_jiro", "tp_sho", "tp_kaito", "tp_ayame"];
  (function () {
    const g = G(28, 46, ".");
    scatter(g, ",", ".", 90, 13);
    frame(g, "x", 0); frame(g, "x", 1);
    rect(g, 2, 2, 25, 2, "s"); rect(g, 2, 43, 25, 43, "s"); rect(g, 2, 2, 2, 43, "s"); rect(g, 25, 2, 25, 43, "s");
    // tree walls make the path switch back and forth
    rect(g, 6, 12, 24, 12, "s"); rect(g, 3, 22, 20, 22, "s"); rect(g, 7, 32, 24, 32, "s");
    [[8, 12], [12, 12], [16, 12], [20, 12], [5, 22], [10, 22], [15, 22], [11, 32], [17, 32], [22, 32]].forEach(([x, y]) => put(g, x, y, "#"));
    // tall grass
    rect(g, 3, 4, 9, 7, '"'); rect(g, 17, 9, 23, 11, '"');
    rect(g, 8, 13, 19, 15, '"'); rect(g, 8, 19, 14, 21, '"');
    rect(g, 3, 23, 10, 24, '"'); rect(g, 7, 28, 20, 31, '"');
    rect(g, 8, 33, 20, 34, '"'); rect(g, 7, 38, 11, 42, '"'); rect(g, 16, 38, 23, 42, '"');
    rect(g, 17, 19, 20, 21, "~"); rect(g, 3, 39, 5, 41, "~");
    // the path
    rect(g, 13, 4, 14, 10, "="); rect(g, 4, 9, 14, 10, "="); rect(g, 4, 9, 5, 17, "=");
    rect(g, 4, 16, 22, 17, "="); rect(g, 21, 16, 22, 27, "=");
    rect(g, 4, 26, 22, 27, "="); rect(g, 4, 26, 5, 37, "=");
    rect(g, 4, 36, 14, 37, "="); rect(g, 13, 36, 14, 45, "=");
    put(g, 13, 3, "R"); put(g, 14, 3, "R");
    put(g, 11, 7, "n"); put(g, 15, 41, "n"); put(g, 3, 18, "n");
    put(g, 23, 24, "Y");
    [[12, 4], [15, 4], [12, 42], [15, 42]].forEach(([x, y]) => put(g, x, y, "L"));
    const team = (a) => a;
    TB.MAPS.torii_path = {
      name: "Torii Path", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", tall: "#5aa848", signOnGrass: true, battleBg: "sakura",
      safe: { x: 13, y: 6 },
      encounters: { rate: 0.13, table: [["Fledgedge", 3, 6, 4, "respect"], ["Mewlet", 3, 6, 4], ["Tobikko", 3, 6, 3], ["Tsugibun", 4, 6, 3], ["Ottskip", 3, 6, 2], ["Tsubajet", 4, 7, 2], ["Kizutachi", 5, 7, 1], ["Kunikit", 5, 7, 1, "respect"]] },
      warps: [{ x: 13, y: 45, to: "petalfall", tx: 23, ty: 1, dir: "down" }, { x: 14, y: 45, to: "petalfall", tx: 24, ty: 1, dir: "down" }],
      signs: [
        { x: 11, y: 7, text: ["TORII PATH. Rift Gate Torii (north) → Petalfall Village (south).", "WARNING: Challenger Echoweavers ahead. In Sakuraden, if a trainer sees you, you battle. It's the law. Probably."] },
        { x: 3, y: 18, text: ["TRAINER TIP: Echoes with a red headband want a fair 1-on-1 duel. No switching! Beat them, and they may join you."] },
        { x: 15, y: 41, text: ["PETALFALL VILLAGE just ahead! Home of the Ippo Dojo and Ramen Daisuke.", "Rule of the village: never, EVER skip lunch."] },
      ],
      objects: [
        { x: 13, y: 3, draw: (px, py, t) => drawTorii(px, py, t), use: () => STORY().riftGate() },
        { x: 14, y: 3, use: () => STORY().riftGate() },
        { x: 23, y: 24, draw: (px, py, t) => drawSpring(px, py, t), use: () => petalSpring() },
        pickup("tp_ink", 23, 4, "sakuraink", 2), pickup("tp_rice", 23, 13, "riceball", 1), pickup("tp_tonic", 3, 28, "tonic", 1),
        pickup("tp_candy", 24, 30, "chaptercandy", 1), pickup("tp_boot1", 8, 11, "ineboot", 1), pickup("tp_boot2", 22, 41, "ineboot", 1),
      ],
      npcs: [
        { id: "ryo", x: 11, y: 5, look: TB.LOOKS.ryo, dir: "right", talk: () => talkRyo() },
        { id: "mio", x: 16, y: 5, look: TB.LOOKS.mio, dir: "left", talk: () => talkMio() },
        TB.trainerNPC({ id: "tp_aoi", name: "SCHOOL KID AOI", x: 18, y: 7, dir: "left", sight: 4, look: TB.LOOKS.aoi,
          team: team([["Mewlet", 5]]), prize: 150,
          intro: ["I'm skipping cram school for this! Make it worth it!"], win: ["Worth it! Totally worth it! Don't tell my mom!"] }),
        TB.trainerNPC({ id: "tp_jiro", name: "FISHER BOY JIRO", x: 16, y: 20, dir: "up", sight: 3, look: TB.LOOKS.jiro,
          team: [["Ottskip", 6], ["Tobikko", 5]], prize: 220,
          intro: ["I caught an Ottskip! It caught me first, technically."], win: ["It's hugging its shell. That's how it says 'good game.'"] }),
        TB.trainerNPC({ id: "tp_sho", name: "RONIN-IN-TRAINING SHO", x: 12, y: 24, dir: "down", sight: 3, look: TB.LOOKS.sho,
          team: [["Kunikit", 6], ["Fledgedge", 7]], prize: 280,
          intro: ["...I am a lone wolf. A lone crow. A lone... wolf-crow."], win: ["...Lone wolf-crows can make friends, right?"] }),
        TB.trainerNPC({ id: "tp_kaito", name: "CHALLENGER KAITO", x: 9, y: 30, dir: "up", sight: 3, look: TB.LOOKS.kaito,
          team: [["Tobikko", 7], ["Tsubajet", 7]], prize: 300,
          intro: ["I came all the way from Kizuna City to beat the Torii Path! Everybody here battles on sight. I LOVE it!"], win: ["Okay, the Torii Path beat ME. I'm getting a melon bun."] }),
        TB.trainerNPC({ id: "tp_ayame", name: "TRAVELING SWORDSWOMAN AYAME", x: 19, y: 36, dir: "left", sight: 5, look: TB.LOOKS.ayame,
          team: [["Kizutachi", 7], ["Spinoose", 8]], prize: 380, lastLine: "Spin, Spinoose! Spin like the wind!",
          intro: ["My blade spins! My feet spin! Everything spins!"], win: ["...I'm dizzy. That's on me."],
          reward: async () => { if (beatCount(TORII_TRAINERS) >= TORII_TRAINERS.length) await say("(You've beaten every Challenger Echoweaver on the Torii Path!)"); } }),
      ],
      onEnter: async () => {
        TB.banner("Torii Path");
        if (!TB.flag("SAK_TORII_MET") && !TB.flag("SAK_ARRIVED")) await toriiArrival();
      },
    };
    // count every Torii trainer win
    for (const n of TB.MAPS.torii_path.npcs) if (n.id && n.id.startsWith("tp_")) {
      const t = n.talk;
      n.talk = async (self) => { const before = TB.flag("BEAT_" + n.id); await t(self); if (!before && TB.flag("BEAT_" + n.id) && beatCount(TORII_TRAINERS) === TORII_TRAINERS.length) TB.setFlag("SAK_TORII_CLEARED"); };
    }
  })();

  function drawSpring(px, py, t) {
    ctx.fillStyle = "#9a9aa8"; ctx.beginPath(); ctx.ellipse(px + 32, py + 44, 30, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#8fe0f8"; ctx.beginPath(); ctx.ellipse(px + 32, py + 42, 22, 10, 0, 0, 7); ctx.fill();
    TB.rr(px + 22, py - 14, 20, 46, 4, "#d8343a", "#3a2a48", 3);
    ctx.fillStyle = "rgba(255,170,200,0.9)";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(px + 20 + i * 8, py + 40 + Math.sin(t * 2 + i) * 2, 4, 2, i, 0, 7); ctx.fill(); }
  }
  async function petalSpring() {
    await say("The Petal Spring. Warm water bubbles up between the stones, and cherry petals float on top.");
    const p = await choose(["Rest here", "Not now"], "Let your Echoes rest by the spring?");
    if (p !== 0) return;
    TB.healParty(); S().lastHeal = { map: "torii_path", x: 22, y: 25 };
    await notice("Your Echoes splashed around in the spring. They're fully rested!");
  }

  // ---------- SAK-M01, part 1: the arrival under the torii ----------
  async function toriiArrival() {
    await TB.wait(300);
    await say("(Pink light. Petals swirl. You tumble out under a giant red torii gate. Somewhere, a gong rings by itself.)");
    await say("★ SAKURADEN — EPISODE 1: THE JOURNEY BEGINS! ★");
    const c = await choose(["Did... a title card just appear?", "Cool!"]);
    await say(c === 0 ? "(A second card appears: 'YES.')" : "(The title card sparkles, pleased.)");
    if (S().flags.FIRST_REALM === "Sakuraden") await say("({STARTER} jumps out of the Lorebook and sniffs the air. Its eyes go wide. It knows this place. It's home.)");
    await say("???", "Ohhh? A new face, arriving with the petals?");
    await say("(An old man in a white gi lands from a tree. He does not use the stairs. He never uses the stairs.)");
    await say("HAYATE", "I am Hayate, sensei of the Ippo Dojo. Hm! You have the eyes of a beginner. Good. Beginners grow the fastest!");
    await say("HAYATE", "Welcome to Sakuraden, where every day is a new episode. Here, we have three rules.");
    await say("HAYATE", "One: never give up. Two: a rival is just a friend who pushes you. Three... never, EVER skip lunch.");
    await say("(His stomach growls like a thunderstorm.)");
    await say("HAYATE", "...Which is now. Come! Ramen Daisuke's broth waits for no one! Petalfall Village is at the end of the Torii Path.");
    await say("HAYATE", "Careful, though. The path is full of young Echoweavers. In Sakuraden, if a challenger sees you, you battle! Rule two!");
    await say("HAYATE", "Here. Pink Ink. Stronger in Sakuraden. If an Echo in the tall grass wants to come along, write it into your Lorebook!");
    TB.give("sakuraink", 5);
    await notice("Got 5 Sakura Inks!");
    await say("HAYATE", "I'll save you a seat. Probably. HA HA HA!");
    await say("(Hayate leaps into the treetops and is gone. Petals swirl where he stood.)");
    TB.setFlag("SAK_TORII_MET"); S().lastHeal = { map: "torii_path", x: 13, y: 6 };
    await say("GATE KEEPER RYO", "Welcome to Sakuraden! Mind the petals. They're slippery. I've fallen eleven times today.");
  }

  async function talkRyo() {
    if (TB.flag("LUNCH_STARTED") && !TB.flag("LUNCH_RYO")) return deliverLunch("RYO");
    if (TB.flag("SAK_SHARD")) { await say("GATE KEEPER RYO", "The petals are pinker since the Taleshard came home. Still slippery. Twelve times now."); return; }
    await say("GATE KEEPER RYO", "Welcome to Sakuraden! Mind the petals. They're slippery. I've fallen eleven times today.");
    if (!TB.flag("SAK_TORII_CLEARED")) await say("GATE KEEPER RYO", "Five challengers on the Torii Path today. They battle anyone they see. Sensei Hayate says it builds character. And appetite.");
    else await say("GATE KEEPER RYO", "You beat all five challengers? Ha! Word travels fast. The whole village will know by lunch.");
    if (TB.flag("LUNCH_RYO")) await say("GATE KEEPER RYO", "Thanks again for the bento. I only dropped it once.");
  }
  async function talkMio() {
    if (TB.flag("MIO_DONE")) { await say("TRADE KID MIO", "I'm saving the honey bun for a special day. Like today. Or tomorrow. Probably today."); return; }
    await say("TRADE KID MIO", "Where are you from? Another Realm? Do they have melon buns there? ...They DON'T?!");
    await say("TRADE KID MIO", "What DO they have? Buns with honey? A honey bun?! I need one. I NEED one. For science. Trade science.");
    if (S().bag.honeybun > 0) {
      const p = await choose(["Trade a Honey Bun", "Keep it"], "Give Mio one of your Honey Buns?");
      if (p !== 0) { await say("TRADE KID MIO", "...I respect a person who protects their bun."); return; }
      S().bag.honeybun--; TB.setFlag("MIO_DONE");
      await say("TRADE KID MIO", "It's REAL. It smells like a hug! Okay, a fair trade. Melon buns, and the Ink my big sister didn't need!");
      TB.give("melonbun", 3); TB.give("sakuraink", 3);
      await notice("Got 3 Melon Buns and 3 Sakura Inks!");
      TB.give("chaptercandy", 1); await notice("Mio threw in a Chapter Candy! \"It's for growing. I'm already very grown.\"");
    } else await say("TRADE KID MIO", "If you ever find a honey bun, bring it here! They sell them back in your village, right? Through the Rift Gate?");
  }

  // ================= PETALFALL VILLAGE =================
  (function () {
    const g = G(48, 40, ".");
    scatter(g, ",", ".", 170, 31);
    frame(g, "x", 0); frame(g, "x", 1);
    rect(g, 2, 2, 45, 2, "s"); rect(g, 2, 37, 45, 37, "s"); rect(g, 2, 2, 2, 37, "s"); rect(g, 45, 2, 45, 37, "s");
    rect(g, 23, 0, 24, 39, "=");
    rect(g, 3, 12, 44, 12, "="); rect(g, 3, 25, 44, 25, "="); rect(g, 3, 35, 22, 35, "=");
    rect(g, 13, 13, 22, 16, "=");
    rect(g, 27, 28, 43, 34, "r"); rect(g, 26, 31, 44, 31, "="); rect(g, 26, 26, 26, 31, "=");
    put(g, 19, 14, "Y"); put(g, 20, 14, "Y"); put(g, 27, 15, "Y"); put(g, 25, 13, "n"); put(g, 22, 36, "n");
    [[22, 4], [25, 4], [22, 8], [25, 8], [22, 20], [25, 20], [22, 30], [25, 30]].forEach(([x, y]) => put(g, x, y, "L"));
    [[38, 16], [40, 16], [42, 16], [37, 19], [37, 23], [44, 23]].forEach(([x, y]) => put(g, x, y, "j"));
    [[20, 4], [26, 5], [32, 4], [44, 4], [13, 4], [3, 15], [12, 27], [19, 27], [4, 27], [16, 28], [20, 31], [11, 31], [3, 32], [44, 36], [27, 37]].forEach(([x, y]) => put(g, x, y, "s"));
    const B = (o) => o;
    TB.MAPS.petalfall = {
      name: "Petalfall Village", tiles: strs(g), grass: "#9ee07a", grass2: "#8bd36a", path: "#f3dcc0", signOnGrass: true, battleBg: "sakura",
      safe: { x: 23, y: 13 },
      buildings: [
        B({ x: 4, y: 4, w: 9, h: 8, style: "pagoda", roof: "#3a3a5a", wall: "#fff4e6", label: "Ippo Dojo", door: { x: 8, y: 11, to: "dojo", tx: 7, ty: 14, dir: "up" } }),
        B({ x: 14, y: 6, w: 6, h: 6, style: "pagoda", roof: "#d0506a", wall: "#fff4e6", label: "Healing Inn", door: { x: 16, y: 11, to: "sak_inn", tx: 5, ty: 6, dir: "up" } }),
        B({ x: 27, y: 7, w: 5, h: 5, style: "pagoda", roof: "#3c8ef0", wall: "#fff4e6", label: "Ink Shop", door: { x: 29, y: 11, to: "sak_shop", tx: 5, ty: 6, dir: "up" } }),
        B({ x: 33, y: 7, w: 5, h: 5, style: "pagoda", roof: "#3cc8c0", wall: "#fff4e6", label: "Tailors", door: { x: 35, y: 11, to: "sak_tailor", tx: 5, ty: 6, dir: "up" } }),
        B({ x: 39, y: 6, w: 6, h: 6, roof: "#e0803a", wall: "#fff2dc", label: "Fumiko's", door: { x: 41, y: 11 } }),
        B({ x: 4, y: 17, w: 8, h: 8, style: "pagoda", roof: "#7a5236", wall: "#fff4e6", label: "Terakoya School", door: { x: 8, y: 24 } }),
        B({ x: 13, y: 18, w: 6, h: 7, style: "pagoda", roof: "#8a7ad8", wall: "#f4ecff", label: "Scroll Library", door: { x: 15, y: 24 } }),
        B({ x: 27, y: 19, w: 5, h: 6, roof: "#ff8fb8", wall: "#fff4e6", label: "Tea House", door: { x: 29, y: 24 } }),
        B({ x: 33, y: 20, w: 4, h: 5, roof: "#5a6a8a", wall: "#fff2dc", label: "Genji's", door: { x: 34, y: 24 } }),
        B({ x: 38, y: 17, w: 6, h: 8, style: "pagoda", roof: "#d8343a", wall: "#fff4e6", label: "12 Stones Shrine", door: { x: 41, y: 24 } }),
        B({ x: 4, y: 29, w: 6, h: 6, roof: "#a87e50", wall: "#fff2dc", label: "Farmhouse", door: { x: 6, y: 34 } }),
        B({ x: 12, y: 30, w: 5, h: 5, roof: "#ff9ec0", wall: "#fff2dc", label: "Kotone's", door: { x: 14, y: 34 } }),
      ],
      objects: [
        { x: 19, y: 14, draw: (px, py) => drawStall(px, py), use: () => STORY().ramenTalk() },
        { x: 20, y: 14, use: () => STORY().ramenTalk() },
        { x: 27, y: 15, draw: (px, py) => drawWell(px, py), use: async () => { await say("The Wishing Well. A sign says: 'Wish loudly. The well is a little deaf.'"); await say("(Far below, something glows faintly green. It might be a frog. It might be asleep.)"); } },
        ...[[38, 16], [40, 16], [42, 16], [37, 19], [37, 23], [44, 23]].map(([x, y], i) => ({ x, y, use: async () => { await say("A little stone statue: the " + ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake"][i] + ". Six more stand inside the shrine. Somebody has left it a rice cracker."); } })),
        pickup("pf_boot1", 10, 16, "ineboot", 1), pickup("pf_boot2", 31, 36, "ineboot", 1), pickup("pf_boot3", 44, 27, "ineboot", 1),
        pickup("pf_ink", 3, 34, "plainink", 3), pickup("pf_tonic", 44, 14, "tonic", 1),
      ],
      signs: [
        { x: 25, y: 13, text: ["PETALFALL VILLAGE. Torii Path to the north. Blossom Road to the south.", "West: Ippo Dojo, Healing Inn, Terakoya School. East: Ink Shop, Hanagasa Tailors, the Twelve Stones Shrine, the rice paddies."] },
        { x: 22, y: 36, text: ["BLOSSOM ROAD, south. Grandma Fumiko's cherry trees. Kagemori Forest beyond the bamboo."] },
      ],
      npcs: [
        { id: "daisuke", x: 21, y: 14, look: TB.LOOKS.chef, dir: "left", talk: () => STORY().ramenTalk() },
        { id: "fumiko", x: 43, y: 13, look: TB.LOOKS.elder, dir: "left", pet: "Mewlet", talk: () => talkFumiko() },
        { id: "kotone", x: 32, y: 13, look: TB.LOOKS.kotone, dir: "down", talk: () => talkKotone() },
        TB.trainerNPC({ id: "pf_haru", name: "KID HARU", x: 12, y: 14, dir: "right", sight: 0, look: TB.LOOKS.haru,
          before: async () => haruBefore(), team: [["Tsugibun", 8], ["Kipkip", 7]], prize: 240,
          intro: ["Watch this! My new attack name is gonna blow you away!"], win: ["My attack name was great. My attack was not. Next time!"],
          after: ["I'm practicing my attack name. HYPER... MEGA... ULTRA... um... PUNCH! ...It needs work."],
          reward: async () => { TB.give("tonic", 3); await notice("Haru gave you 3 Tonics! \"For your Echoes. Mine are fine. Mostly.\""); } }),
        TB.trainerNPC({ id: "pf_natsu", name: "KID NATSU", x: 14, y: 16, dir: "up", sight: 0, look: TB.LOOKS.natsu, pet: "Tobikko",
          team: [["Tobikko", 8], ["Mewlet", 8]], prize: 240,
          intro: ["Every time Haru shouts, birds fly away. He's scared all the birds out of the village.", "So I trained a bird that DOESN'T fly away! Battle!"],
          win: ["My Tobikko didn't fly away. It just... lost. Bravely."], after: ["Every time Haru shouts, birds fly away. He's scared all the birds out of the village."] }),
        TB.trainerNPC({ id: "pf_emi", name: "TIP-GIVER EMI", x: 26, y: 17, dir: "down", sight: 0, look: TB.LOOKS.emi, pet: "Kunikit",
          team: [["Kunikit", 8], ["Fledgedge", 9]], prize: 260,
          intro: ["Tip! Echoes with a red headband want a 1-on-1 duel. Don't switch! They hate that!", "Tip number two: I battle everybody I give tips to. Ready?"],
          win: ["Tip! You're really strong. That one's free."],
          after: ["Tip! Echoes with a red headband want a 1-on-1 duel. Don't switch! They hate that!", "Tip! Sensei Hayate says the Kipkip line gets stronger when it's almost out of HP. Comeback power!"] }),
        TB.trainerNPC({ id: "pf_genji", name: "OLD MAN GENJI", x: 32, y: 26, dir: "left", sight: 0, look: TB.LOOKS.genji, pet: "Ribbonette",
          team: [["Mewlet", 9], ["Ribbonette", 10]], prize: 320,
          intro: ["Did you hear? Hayate ate nine bowls yesterday. NINE. The man is a legend. Of stomachs.", "Did you hear? A new Echoweaver is in town. Let's see if the gossip is true!"],
          win: ["Did you hear? The new Echoweaver beat old Genji! ...I'll tell everyone. It's my job."],
          after: () => TB.flag("SAK_KAGE_DONE") ? ["Did you hear? The ninja Admin quit and joined the ninja kindergarten! Sakuraden, I tell you!"] : ["Did you hear? Hayate ate nine bowls yesterday. NINE. The man is a legend. Of stomachs."] }),
        TB.trainerNPC({ id: "pf_isamu", name: "FARMER ISAMU", x: 10, y: 35, dir: "left", sight: 0, look: TB.LOOKS.isamu, pet: "Ottskip",
          before: async () => { if (TB.flag("LUNCH_STARTED") && !TB.flag("LUNCH_ISAMU")) { await deliverLunch("ISAMU"); return false; } return true; },
          team: [["Ottskip", 9], ["Kabebit", 10]], prize: 340,
          intro: ["Rice paddies are fine. Turnips are fine. My back is NOT fine. Ha ha!", "But my Echoes' backs are GREAT. Let's go!"],
          win: ["Ha ha! Beaten by a sprout! My back hurts AND my pride hurts!"], after: ["Rice paddies are fine. Turnips are fine. My back is NOT fine. Ha ha!"] }),
        TB.trainerNPC({ id: "pf_ine", name: "GRANNY INE", x: 35, y: 31, dir: "down", sight: 0, look: TB.LOOKS.ine, pet: "Tsurikko",
          before: async () => {
            if (TB.flag("LUNCH_STARTED") && !TB.flag("LUNCH_INE")) { await deliverLunch("INE"); return false; }
            if (TB.flag("BEAT_pf_ine")) { await ineBoots(); return false; }
            return true;
          },
          team: [["Tsurikko", 9], ["Ottskip", 10]], prize: 340,
          intro: ["Mind your boots, sprout! The paddies eat boots. I've lost six.", "You can't hurry rice. But you CAN hurry a battle. Hup!"],
          win: ["Ha! You've got roots, sprout. Good strong roots."],
          reward: async () => { await ineBoots(); } }),
        { id: "hagureko", x: 39, y: 26, dir: "down", cond: () => TB.flag("MOCHI_ASKED") && !TB.flag("MOCHI_DONE"),
          drawFn: (px, py, t) => TB.drawCreature(sp("Hagureko"), "front", px - 4, py - 16 + Math.sin(t * 2) * 2, 72),
          talk: () => hagurekoScene() },
      ],
      warps: [
        { x: 23, y: 0, to: "torii_path", tx: 13, ty: 44, dir: "up" }, { x: 24, y: 0, to: "torii_path", tx: 14, ty: 44, dir: "up" },
        { x: 23, y: 39, to: "blossom", tx: 11, ty: 1, dir: "down" }, { x: 24, y: 39, to: "blossom", tx: 12, ty: 1, dir: "down" },
      ],
      onEnter: async () => { TB.banner("Petalfall Village"); if (!TB.flag("SAK_ARRIVED")) await STORY().sakArrival(); },
    };
  })();

  // ================= INTERIORS =================
  (function () {
    // inn, ink shop, tailor (one shared layout)
    innMap("sak_inn", "Petalfall Healing Inn", TB.LOOKS.saki, "INN NURSE SAKI", ["Welcome, traveler! A warm futon and a cup of tea fix everything."], { map: "petalfall", x: 16, y: 12 }, "inn", null, "Your Echoes are all healed! They're ready for the next episode!");
    TB.MAPS.sak_inn.npcs.push({ id: "towa", x: 8, y: 4, look: TB.LOOKS.towa, dir: "left", talk: lines("OLD TRAVELER TOWA", [
      "I've seen this hill a thousand springs. It's never once looked the same.",
      "My old friends are gone traveling now. I still talk to them. They don't mind.",
      "Silver fawns are like me. They learn slowly. Very slowly. You'll meet them up on Hidamari Hill, one day."]) });
    innMap("sak_shop", "Petalfall Ink Shop", TB.LOOKS.koji, "INK SHOP OWNER KOJI", ["Sakura Ink! Extra strong right here in Sakuraden. Pink, too. Very stylish."], { map: "petalfall", x: 29, y: 12 }, "shop", ["plainink", "sakuraink", "riceball", "tonic"]);
    innMap("sak_tailor", "Hanagasa Tailors", TB.LOOKS.nuiko, "TAILOR NUIKO", ["Mmf! Hold still. You're a medium. A medium hero.", "Clothes tell people who you are before you say a word. Fits like a story!"], { map: "petalfall", x: 35, y: 12 }, "shop", ["sakura_kimono", "cargo_shorts", "ink_satchel", "merchant_badge"]);
    TB.MAPS.sak_tailor.floor = "#f2e0ec"; TB.MAPS.sak_tailor.floor2 = "#e0c8d8"; TB.MAPS.sak_tailor.carpet = "#3cc8c0";
    TB.MAPS.sak_tailor.npcs.push({ id: "tailor_mirror", x: 2, y: 4, look: {}, drawFn: (px, py) => { TB.rr(px + 10, py - 30, 44, 86, 10, "#bfe4ff", "#3a2a48", 4); }, talk: async () => { await say("A tall mirror. You look like someone in the middle of a very good story."); await say("(Change your clothes any time from Menu > Wardrobe.)"); } });

    interiors.fumiko = house("fumiko_house", "Fumiko's House", { exit: { x: 41, y: 12 }, carpet: "#e0803a",
      furn: (g) => { rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "O"); rect(g, 3, 4, 5, 4, "T"); },
      npcs: [{ id: "shin", x: 7, y: 4, look: TB.LOOKS.shin, dir: "left", pet: "Fledgedge", talk: lines("GRANDPA SHIN", [
        "Fumiko's out on the porch. She tells legends. I tell her they're too long. She tells them longer.",
        "Those cherry trees on Blossom Road... she planted them when she was your age. She hasn't slept right since they went white."]) }],
      objects: [{ x: 1, y: 1, use: async () => { await say("A shelf of old picture scrolls. One shows a hero in a scarf and a Demon Lord with a very big cape, back to back."); } }] });
    interiors.school = house("school", "Petalfall Terakoya", { w: 13, h: 9, exit: { x: 8, y: 25 }, floor: "#d8c09a", floor2: "#c0a47c", carpet: "#7a5236",
      furn: (g) => { rect(g, 1, 1, 11, 1, "K"); [[3, 4], [5, 4], [7, 4], [9, 4], [3, 6], [9, 6]].forEach(([x, y]) => put(g, x, y, "T")); },
      npcs: [
        { id: "teacher", x: 6, y: 2, look: TB.LOOKS.teacher, dir: "down", talk: () => typeQuiz() },
        TB.trainerNPC({ id: "pf_mina", name: "STUDENT MINA", x: 4, y: 5, dir: "right", sight: 0, look: TB.LOOKS.student2, pet: "Tsugibun",
          team: [["Tsugibun", 9], ["Kabebit", 9]], prize: 260,
          intro: ["Recess battle! Teacher says battling counts as P.E.!"], win: ["Aww. I'm still getting an A in P.E."],
          after: ["Haru shouts his attack names in class. Teacher made him whisper them. 'hyper... mega...'"] }),
        { id: "student_yuto", x: 10, y: 5, look: TB.LOOKS.student, dir: "left", talk: lines("STUDENT DAI", ["I'm going to be a dojo student when I grow up! Sensei Hayate says I'm already grown up enough to fall down.", "...I think that was a compliment."]) },
      ],
      objects: [{ x: 1, y: 1, use: async () => { await say("A chalk chart on the shelf: 'THE GENRE CYCLE: Cape > Dread > Divine > Pixel > Toon > Ki > Cape.'"); await say("Underneath, in a child's writing: 'and LUNCH > everything.'"); } }] });
    interiors.library = house("library", "Scroll Library", { w: 11, h: 9, exit: { x: 15, y: 25 }, floor: "#d8c09a", floor2: "#c0a47c", wall: "#efe6ff", carpet: "#8a7ad8",
      furn: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 1, 3, 3, 3, "K"); rect(g, 7, 3, 9, 3, "K"); rect(g, 4, 5, 6, 5, "T"); },
      npcs: [
        { id: "librarian", x: 5, y: 2, look: TB.LOOKS.librarian, dir: "down", talk: lines("LIBRARIAN SHIORI", [
          "Shh. Welcome to the Scroll Library. Every story Petalfall ever told is on these shelves. Even the boring ones. ESPECIALLY the boring ones.",
          "If you want the old legends, Grandma Fumiko tells them better than any scroll. Louder, too."]) },
        { id: "reader", x: 8, y: 6, look: TB.LOOKS.student, dir: "up", pet: "Kizutachi", talk: lines("READER SOTA", ["I'm reading about the Kizutachi line. They carry a sword box everywhere. Nobody knows what's in it.", "...Mine won't let me look. It's very polite about it."]) },
      ],
      objects: [
        { x: 1, y: 3, use: async () => { await say("'TYPES, FOR BEGINNERS': Tide puts out Blaze. Blaze burns Verdant. Verdant drinks Tide. Radiant chases away Shadow."); } },
        { x: 7, y: 3, use: async () => { await say("'RIVAL'S RESPECT': Some Sakuraden Echoes wear a red headband. They refuse Ink. Win a fair 1-on-1 duel and they bow and join you."); } },
        { x: 3, y: 1, use: async () => { await say("'THE TWELVE STONES': twelve animals came to the first New Year's party. A thirteenth, a little cat, was late. It has been waiting outside ever since."); } },
      ] });
    interiors.tea = house("tea_house", "Hanami Tea House", { exit: { x: 29, y: 25 }, floor: "#f2d6e0", floor2: "#e2bccb", carpet: "#ff8fb8",
      furn: (g) => { rect(g, 3, 3, 7, 3, "T"); put(g, 5, 3, "F"); put(g, 2, 5, "T"); put(g, 8, 5, "T"); },
      npcs: [
        { id: "chiyo", x: 5, y: 2, look: TB.LOOKS.chiyo, dir: "down", talk: async () => {
          await say("OKAMI CHIYO", "Welcome to the Hanami Tea House! Sit, sit. Tea is free. Sweets are not. Melon buns are a little bit not.");
          await TB.shop(["melonbun", "dango", "fumikocookie"]);
        } },
        { id: "tsuri", x: 8, y: 6, look: TB.LOOKS.tsuri, dir: "left", talk: lines("GRANDPA TSURI", ["Shh, kiddo. The big one's right there. I can feel it.", "(He is dangling a fishing line into his teacup.)", "...Nope. Gone. Ha ha! That's fishing. That's life!"]) },
      ] });
    interiors.genji = house("genji_house", "Genji's House", { w: 9, h: 7, exit: { x: 34, y: 25 }, carpet: "#5a6a8a",
      furn: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 6, 1, 7, 1, "O"); put(g, 4, 3, "T"); },
      npcs: [{ id: "toku", x: 2, y: 3, look: TB.LOOKS.toku, dir: "right", talk: lines("GRANNY TOKU", ["Genji's out there gossiping again. He says it's 'community news.'", "Fifty years married, and I still learn everything about my own life from the neighbors."]) }] });
    interiors.shrine = house("shrine", "Twelve Stones Shrine", { w: 13, h: 9, exit: { x: 41, y: 25 }, floor: "#e6d79a", floor2: "#c8b878", wall: "#fff4e6", carpet: "#d8343a",
      furn: (g) => { [[2, 2], [4, 2], [8, 2], [10, 2], [2, 5], [10, 5]].forEach(([x, y]) => put(g, x, y, "j")); rect(g, 5, 2, 7, 2, "T"); },
      npcs: [{ id: "mochizuki", x: 6, y: 4, look: TB.LOOKS.mochizuki, dir: "down", talk: () => talkMochizuki() }],
      objects: [{ x: 6, y: 2, use: async () => { await say("Thirteen little teacups sit on the altar. Twelve have names painted on them. The last one is blank."); } }] });
    interiors.farm = house("farmhouse", "Isamu's Farmhouse", { exit: { x: 6, y: 35 }, carpet: "#a87e50",
      furn: (g) => { rect(g, 1, 1, 2, 1, "O"); rect(g, 7, 1, 9, 1, "K"); rect(g, 4, 4, 6, 4, "T"); },
      npcs: [{ id: "kota", x: 2, y: 4, look: TB.LOOKS.kota, dir: "right", pet: "Ottskip", talk: lines("FARM KID KOTA", ["Dad says the Ottskip is a 'rice paddy helper.' It mostly floats on its back and eats rice crackers.", "Granny Ine keeps losing boots in the paddies. I found one once! It had a frog in it."]) }] });
    interiors.kotone = house("kotone_house", "Kotone's House", { w: 9, h: 7, exit: { x: 14, y: 35 }, carpet: "#ff9ec0",
      furn: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 6, 1, "B"); put(g, 4, 3, "T"); },
      npcs: [{ id: "kotoha", x: 6, y: 3, look: TB.LOOKS.kotoha, dir: "left", talk: async () => {
        await say("GRANDMA KOTOHA", "Oh! You're the Echoweaver helping my Kotone? Seven weather cards, and the storm took every one. I only blinked!");
        await say("GRANDMA KOTOHA", TB.flag("SAK_WIND_CARD") ? "You found the Wind Card! I could hear it whistling from here. Thank you, dear." : "The wind one always flies the farthest. Try the fields along Blossom Road. Look where the petals blow backward.");
      } }] });
  })();

    // the doors of the houses built below
  (function () {
    const doors = TB.MAPS.petalfall.buildings;
    doors[4].door = Object.assign({ x: 41, y: 11 }, interiors.fumiko);
    doors[5].door = Object.assign({ x: 8, y: 24 }, interiors.school);
    doors[6].door = Object.assign({ x: 15, y: 24 }, interiors.library);
    doors[7].door = Object.assign({ x: 29, y: 24 }, interiors.tea);
    doors[8].door = Object.assign({ x: 34, y: 24 }, interiors.genji);
    doors[9].door = Object.assign({ x: 41, y: 24 }, interiors.shrine);
    doors[10].door = Object.assign({ x: 6, y: 34 }, interiors.farm);
    doors[11].door = Object.assign({ x: 14, y: 34 }, interiors.kotone);
  })();

  // ================= IPPO DOJO (the gauntlet) =================
  const GAUNTLET = ["dj_aya", "dj_ken", "dj_taro"];
  (function () {
    const g = G(15, 16, "m");
    rect(g, 0, 0, 14, 1, "W"); rect(g, 0, 0, 0, 15, "W"); rect(g, 14, 0, 14, 15, "W"); rect(g, 0, 15, 14, 15, "W"); put(g, 7, 15, "m");
    // the aisle: raised platforms on both sides force you through the students
    rect(g, 1, 5, 6, 12, "w"); rect(g, 8, 5, 13, 12, "w");
    put(g, 2, 13, "Y"); put(g, 12, 3, "n");
    const open = () => TB.flag("SAK_GAUNTLET_OPEN") && !TB.flag("SAK_SEAL_1");
    const student = (id, name, x, y, look, team, intro, win, sight, extra) => TB.trainerNPC(Object.assign({ id, name, x, y, dir: "down", sight, look, team, intro, win, prize: 300, bg: "dojo",
      cond: () => open() && !TB.flag("BEAT_" + id) }, extra || {}));
    TB.MAPS.dojo = {
      name: "Ippo Dojo", indoor: true, tiles: strs(g), wall: "#f6e6c8", battleBg: "dojo",
      warps: [{ x: 7, y: 15, to: "petalfall", tx: 8, ty: 12, dir: "down" }],
      objects: [
        { x: 2, y: 13, draw: (px, py) => drawSandbag(px, py), use: async () => { await say("A battered sandbag. Someone has written 'NEVER GIVE UP' on it. Forty times."); } },
        { x: 12, y: 3, use: () => trainingScroll() },
      ],
      overlay: (cx, cy) => { TB.text("一歩", 7.5 * T - cx, 0.3 * T - cy, 64, "#3a2a48", "center", 800); },
      npcs: [
        { id: "hayate", x: 7, y: 3, look: TB.LOOKS.hayate, dir: "down", talk: () => STORY().hayateTalk() },
        { id: "taro", x: 3, y: 13, look: TB.LOOKS.taro, dir: "left", cond: () => !open() || TB.flag("BEAT_dj_taro"), talk: () => STORY().taroTalk() },
        student("dj_aya", "DOJO STUDENT AYA", 7, 11, TB.LOOKS.aya, [["Kabebit", 10], ["Tsugibun", 11]],
          ["Sensei's first gauntlet in two years! I came back from Kizuna City for this! Don't hold back!"], ["Hah! You've got a real fist. Go on. Ken's next."], 3),
        student("dj_ken", "DOJO STUDENT KEN", 7, 8, TB.LOOKS.ken, [["Kunikit", 11], ["Fledgedge", 11], ["Kizutachi", 12]],
          ["Battle me! For honor! And because I'm bored!"], ["My honor! ...Is fine, actually. That was fun."], 2),
        student("dj_taro", "TARO", 7, 6, TB.LOOKS.taro, [["Fledgedge", 12], ["Kipkip", 13]],
          ["Rematch! I've lost thirty-two times! Thirty-three won't scare me! Let's do this!"], ["Thirty-three! ...And I'm SMILING! Go get him, {PLAYER}! Sensei's waiting!"], 1,
          { lastLine: "Kipkip! Remember: we NEVER give up!" }),
        // beaten students sit and watch
        { id: "aya_seat", x: 10, y: 13, look: TB.LOOKS.aya, dir: "up", cond: () => TB.flag("BEAT_dj_aya"), talk: lines("DOJO STUDENT AYA", ["Taro wrote me a letter. Four pages. Mostly exclamation marks. So I came home.", "The big city dojos have fifty students and no heart. This one has three. Plenty."]) },
        { id: "ken_seat", x: 11, y: 13, look: TB.LOOKS.ken, dir: "up", cond: () => TB.flag("BEAT_dj_ken"), talk: lines("DOJO STUDENT KEN", ["My honor! ...Is fine, actually. That was fun.", "Sensei says losing is just practice with an audience."]) },
        { id: "kai", x: 4, y: 13, look: TB.LOOKS.kai, dir: "up", cond: () => TB.flag("SAK_SEAL_1"), talk: lines("DOJO TWIN KAI", ["We're Hayate's new students!", "Sensei says that's the best place to start!"]) },
        { id: "rei", x: 5, y: 13, look: TB.LOOKS.rei, dir: "up", cond: () => TB.flag("SAK_SEAL_1"), talk: lines("DOJO TWIN REI", ["We're TERRIBLE!", "...It's wonderful, apparently."]) },
      ],
    };
  })();

  // ---------- the Fist Seal: Hayate's required tasks ----------
  TB.STORY_SEAL_TASKS = function () {
    return [
      { rule: 1, text: "Spar with Taro and help him find his fire", done: TB.flag("TARO_SPAR") },
      { rule: 1, text: "Stop the Redactors on Blossom Road", done: TB.flag("SAK_KAGE_MET") },
      { rule: 1, text: "Restore all 8 of Grandma Fumiko's blank trees", done: TB.flag("SAK_TREES_DONE") },
      { rule: 2, text: "Beat the 5 Challenger Echoweavers on the Torii Path (" + beatCount(TORII_TRAINERS) + "/5)", done: beatCount(TORII_TRAINERS) >= 5 },
      { rule: 2, text: "Help Card-keeper Kotone catch the Wind Card on Blossom Road", done: TB.flag("SAK_WIND_CARD") },
      { rule: 3, text: "Deliver Ramen Daisuke's 3 lunch bentos", done: TB.flag("SAK_LUNCH_DONE") },
    ];
  };
  TB.STORY_GAUNTLET = GAUNTLET;
  async function trainingScroll() {
    await say("THE TRAINING SCROLL. 'Before you face the Master, live the Three Rules.'");
    const tasks = TB.STORY_SEAL_TASKS();
    const names = { 1: "Rule One: never give up", 2: "Rule Two: a rival is a friend who pushes you", 3: "Rule Three: never, EVER skip lunch" };
    for (const r of [1, 2, 3]) {
      const ts = tasks.filter((t) => t.rule === r);
      await say(names[r] + ".  " + ts.map((t) => (t.done ? "✔ " : "○ ") + t.text).join(".   "));
    }
    if (tasks.every((t) => t.done)) await say(TB.flag("SAK_GAUNTLET_OPEN") ? "THE GAUNTLET: beat " + beatCount(GAUNTLET) + " of 3 students, then face Sensei Hayate." : "Every rule is lived! Talk to Sensei Hayate.");
  }

  // ---------- Daisuke's lunch rush (Rule Three) ----------
  TB.STORY_LUNCH = async function () {
    if (!TB.flag("LUNCH_STARTED")) {
      await say("DAISUKE", "Ah! {PLAYER}! Perfect timing! The worst timing! A LUNCH emergency!");
      await say("DAISUKE", "Three regulars can't leave their posts. Granny Ine in the paddies, Farmer Isamu by his farmhouse, and Gate Keeper Ryo up at the torii!");
      await say("DAISUKE", "Lunch must arrive HOT! Rule three of Sakuraden: never, EVER skip lunch! Not even for other people!");
      const c = await choose(["I'll deliver them!", "Can't they come here?"]);
      if (c === 1) await say("DAISUKE", "Granny Ine hasn't left those paddies since spring. Ryo would slip on the stairs. Isamu's BACK! Please!");
      TB.setFlag("LUNCH_STARTED"); TB.give("bento", 3);
      await notice("Got 3 Lunch Bentos!");
      return true;
    }
    if (!TB.flag("SAK_LUNCH_DONE")) {
      if (TB.flag("LUNCH_INE") && TB.flag("LUNCH_ISAMU") && TB.flag("LUNCH_RYO")) {
        TB.setFlag("SAK_LUNCH_DONE");
        await say("DAISUKE", "All three?! Still hot?! You're a natural! Rule three: LIVED!");
        TB.give("riceball", 3); S().coins += 500;
        await notice("Daisuke gave you 3 Rice Balls and 500 coins!");
        return true;
      }
      const left = [["INE", "Granny Ine"], ["ISAMU", "Farmer Isamu"], ["RYO", "Gate Keeper Ryo"]].filter(([k]) => !TB.flag("LUNCH_" + k)).map(([, n]) => n);
      await say("DAISUKE", "Still bentos to deliver! " + left.join(", ") + "! GO GO GO!");
      return true;
    }
    return false;
  };
  async function deliverLunch(who) {
    if (!(S().bag.bento > 0)) { await say("(You're out of bentos! Ask Daisuke for another.)"); TB.give("bento", 1); }
    S().bag.bento--; TB.setFlag("LUNCH_" + who);
    const L = {
      INE: ["GRANNY INE", "A bento? From Daisuke? Oh, sprout. You can't hurry rice... but you CAN hurry lunch. Thank you!"],
      ISAMU: ["FARMER ISAMU", "Lunch! Delivered! My back says thank you. My stomach says THANK YOU."],
      RYO: ["GATE KEEPER RYO", "Lunch! Still warm! I'll eat it sitting down. Standing up is how I slip."],
    }[who];
    await notice("Delivered a Lunch Bento!");
    await say(L[0], L[1]);
    const n = ["INE", "ISAMU", "RYO"].filter((k) => TB.flag("LUNCH_" + k)).length;
    await say("(Bentos delivered: " + n + " / 3." + (n === 3 ? " Go tell Daisuke!" : "") + ")");
  }

  // ---------- Grandma Fumiko: the trees and the legend ----------
  async function talkFumiko() {
    if (!TB.flag("SAK_TREES_DONE")) {
      await say("GRANDMA FUMIKO", "My cherry trees on Blossom Road went white. Blank. Like nobody ever drew them.");
      await say("GRANDMA FUMIKO", "If you have Ink, child... would you bring them back?");
    } else await say("GRANDMA FUMIKO", "My trees! I can see them from the porch, pink as the day I planted them. Thank you, child.");
    if (TB.flag("FUMIKO_LEGEND")) { await say("GRANDMA FUMIKO", "Come, sit on my porch. I have tea, cookies, and at least four legends. ...Three more legends, then."); return; }
    const p = await choose(["Hear a legend", "Maybe later"], "Come, sit on my porch. I have tea, cookies, and at least four legends.");
    if (p !== 0) return;
    for (const l of [
      "Sit, sit! You want a legend? I have legends. I also have tea. Both are hot.",
      "Long ago, when Sakuraden was brand new, its very first story was being written.",
      "A story needs a hero. So the first story made Shoukai: the Protagonist.",
    ]) await say("GRANDMA FUMIKO", l);
    await say("(Fumiko does a heroic pose. Her back cracks.)");
    for (const l of [
      "Ow. Worth it.",
      "But a hero with no one to fight is just a person standing around in a scarf.",
      "So the first story made Maouryn: the Demon Lord. Big horns. Bigger cape. Very dramatic laugh.",
      "For a thousand episodes, they fought. Every time Shoukai fell, it got back up.",
      "Then one day the Blossom Taleshard was born. Sakuraden's heart story. And both of them knew: without the heart story, there's no hero. And no Demon Lord either.",
      "So they guard it together. Still rivals. Still fighting. But on the same side of the shard.",
      "That's the secret of Sakuraden, child. A great rival makes a great hero.",
    ]) await say("GRANDMA FUMIKO", l);
    TB.setFlag("FUMIKO_LEGEND"); TB.give("fumikocookie", 3);
    await notice("Got 3 of Fumiko's Thank-You Cookies!");
  }

  // ---------- Card-keeper Kotone (SAK-S14, Wind Card) ----------
  async function talkKotone() {
    if (!TB.flag("SAK_KOTONE_MET")) {
      for (const l of [
        "Card-keeper Kotone, on duty! ...I made up that title. It's still official. ...Oh! You have a Lorebook! You're an Echoweaver!",
        "I need help. Big help. Card-level help.",
        "My grandma had seven weather cards. Each one holds a tiny weather spirit. Last week a storm blew them all over Sakuraden.",
        "And THIS little one came out of the empty card box.",
      ]) await say("KOTONE", l);
      await say("(A tiny pink sugar glider peeks out of Kotone's satchel, curled inside a glowing blank card.)");
      await say("KOTONE", "It's a Fudalet. It has no card of its own. It wants to find one that fits. It likes you. It keeps looking at you. Will you take it? And find the cards with it?");
      const c = await choose(["We'll find every card!", "Why can't you keep it?"]);
      await say("KOTONE", c === 0 ? "YES! Okay, I'm doing a pose. Don't look. ...You can look." : "It wants to travel. Fudalets go where the weather goes. I go where my bedtime goes.");
      const mon = TB.makeMon("360_fudalet", 10);
      S().seen[mon.species] = true; S().caught[mon.species] = true;
      if (S().party.length < 6) S().party.push(mon); else S().box.push(mon);
      await notice("You received Fudalet!");
      await say("KOTONE", "The Wind Card is the closest! It's spinning around somewhere over the fields on Blossom Road. When you find a card, Fudalet will glow!");
      await say("KOTONE", "The others are farther away. Shiokaze Harbor, the Neon Hangar... You'll get there. You have a very figuring-out face.");
      TB.setFlag("SAK_KOTONE_MET");
      return;
    }
    if (TB.flag("SAK_WIND_CARD") && !TB.flag("KOTONE_THANKED")) {
      TB.setFlag("KOTONE_THANKED");
      await say("KOTONE", "The Wind Card! The wind one is always first! It's impatient! ...Okay, pose time. You can watch.");
      await say("KOTONE", "Use it on Fudalet to turn it into Fudakaze! Or save it. Fudalet can only be ONE kind, so pick the one it loves best!");
      TB.give("chaptercandy", 1); await notice("Kotone gave you a Chapter Candy! \"Grandma says it's from the card-finding fund.\"");
      return;
    }
    await say("KOTONE", TB.flag("SAK_WIND_CARD") ? "One card down, six to go! Grandma is going to scream! Happy screaming!" : "The Wind Card is over the fields on Blossom Road! Walk against the wind, where the petals blow backward!");
  }
  // the Wind Card on Blossom Road
  async function windCard() {
    await say("(A glowing card spins in a little whirlwind above the field. Petals blow back in your face!)");
    const dirs = ["left", "right", "ahead"];
    let ok = 0, tries = 0;
    while (ok < 3 && tries < 8) {
      tries++;
      const d = dirs[Math.floor(Math.random() * 3)];
      const p = await choose(["Lean left", "Push straight ahead", "Lean right"], "A gust blows from the " + d + "! Lean INTO the wind!");
      const right = (d === "left" && p === 0) || (d === "ahead" && p === 1) || (d === "right" && p === 2);
      if (right) { ok++; await say(ok < 3 ? "(You lean into the gust and take a step closer. " + ok + " / 3)" : "(One last step... you grab the card out of the air!)"); }
      else { ok = Math.max(0, ok - 1); await say("(Whoosh! The wind pushes you back a step.)"); }
    }
    if (ok < 3) { await say("(The card whirls away. It'll be back. It always comes back.)"); return; }
    TB.setFlag("SAK_WIND_CARD"); TB.give("windcard", 1);
    if (S().party.some((m) => m.species === "360_fudalet")) await say("(Fudalet glows and chirps happily!)");
    await notice("Got the Wind Card!");
    await say("KOTONE (PAGETURNER)", "The wind one is always first! It's impatient! Come show me!");
  }

  // ---------- Kid Haru's attack name ----------
  async function haruBefore() {
    if (TB.flag("HARU_NAMED")) return true;
    await say("KID HARU", "I'm practicing my attack name. HYPER... MEGA... ULTRA... um... PUNCH! ...It needs work.");
    await say("KID HARU", "You're an Echoweaver! You must know GREAT attack names! Help me finish it!");
    const c = await choose(["HYPER MEGA PETAL STORM!", "Hyper Mega Lunch Punch!", "Just 'Punch.'"]);
    await say("KID HARU", ["HYPER MEGA PETAL STORM!!! ...I've got CHILLS!", "Hyper Mega LUNCH PUNCH! Sensei Hayate is going to cry!", "...'Punch.' Short. Mysterious. Like a lone wolf-crow."][c]);
    await say("(Every bird on the roofs takes off at once.)");
    await say("KID HARU", "Now I have to test it! BATTLE!");
    TB.setFlag("HARU_NAMED");
    return true;
  }

  // ---------- Granny Ine's six lost boots ----------
  async function ineBoots() {
    const n = S().bag.ineboot || 0;
    if (TB.flag("INE_BOOTS_DONE")) { await say("GRANNY INE", "You can't hurry rice. You plant it, you wait, you plant some more. And you keep your sandals ON, sprout."); return; }
    if (!TB.flag("INE_ASKED")) {
      TB.setFlag("INE_ASKED");
      await say("GRANNY INE", "Mind your boots, sprout! The paddies eat boots. I've lost six.");
      await say("GRANNY INE", "Then the Tobikkos dig them up and carry them off. Some are on the Torii Path. Some are around the village. One went to Blossom Road!");
      await say("GRANNY INE", "Bring me all six and I'll give you something better than boots.");
      return;
    }
    if (n < 6) { await say("GRANNY INE", "That's " + n + " boot" + (n === 1 ? "" : "s") + " of six, sprout. Keep looking! Check under things. Tobikkos love under things."); return; }
    S().bag.ineboot = 0; TB.setFlag("INE_BOOTS_DONE");
    await say("GRANNY INE", "All six! Muddy, smelly, and mine! Oh, you good sprout.");
    await say("GRANNY INE", "Here. Light sandals. Boots are for paddies. You're going places.");
    await TB.giveGear("sakura_sandals");
    TB.give("chaptercandy", 1); TB.give("riceball", 3);
    await notice("Got a Chapter Candy and 3 Rice Balls!");
  }

  // ---------- Stonekeeper Mochizuki and the thirteenth cup ----------
  async function talkMochizuki() {
    if (TB.flag("MOCHI_DONE")) {
      await say("STONEKEEPER MOCHIZUKI", "Twelve stones, twelve animals. And now, a thirteenth guest who comes for tea. Thank you.");
      return;
    }
    await say("STONEKEEPER MOCHIZUKI", "Twelve stones, twelve animals. The old story says a thirteenth was late to the party.");
    await say("STONEKEEPER MOCHIZUKI", "So I keep a thirteenth cup. Nobody should be left out of tea.");
    await say("STONEKEEPER MOCHIZUKI", "A little cat has been sitting outside my twelve stones all week. It wants in. It's never been let in.");
    if (!TB.flag("MOCHI_ASKED")) {
      await say("STONEKEEPER MOCHIZUKI", "It won't come to me. I'm too much like the stones, I think. Would you go and invite it? Gently. It may want to test you first.");
      TB.setFlag("MOCHI_ASKED");
    } else await say("STONEKEEPER MOCHIZUKI", "It's just outside, by the street. It's still waiting.");
  }
  async function hagurekoScene() {
    await say("(A small grey cat with a stone bracelet sits very straight beside the shrine. It stares at the door, not at you.)");
    const c = await choose(["Invite it to tea", "Leave it be"]);
    if (c !== 0) return;
    await say("(The cat's ears flatten. It hops down and puffs up. It wants to see if you mean it!)");
    const r = await TB.battle({ bg: "sakura", wild: TB.makeMon(sp("Hagureko"), 9), noWhiteout: true });
    if (r === "run") return;
    if (r === "lose") { TB.healParty(); await say("(The cat sits back down by the shrine. It isn't angry. It's waiting for you to try again.)"); return; }
    TB.setFlag("MOCHI_DONE");
    if (r === "caught") await say("(It curls up in your Lorebook, purring. It has somewhere to belong now.)");
    else await say("(The cat shakes itself, looks at you for a long moment... and trots through the shrine door.)");
    await say("STONEKEEPER MOCHIZUKI", "Oh. It came in. It's sitting by the thirteenth cup. ...Thank you, Echoweaver.");
    TB.give("chaptercandy", 1); TB.give("dango", 3);
    await notice("Mochizuki gave you a Chapter Candy and 3 Hanami Dango!");
  }

  // ---------- the Terakoya type quiz ----------
  async function typeQuiz() {
    if (TB.flag("QUIZ_DONE")) { await say("TEACHER YUKINO", "My star pupil! Remember: knowing your types is half the battle. The other half is the battle."); return; }
    await say("TEACHER YUKINO", "Welcome to the Terakoya! Every child in Petalfall learns reading, writing, and type matchups. Mostly type matchups.");
    const p = await choose(["Take the quiz", "Not today"], "A pop quiz! Three questions. Get all three right for a prize!");
    if (p !== 0) return;
    const Q = [
      ["Question one! Which type does a Tide move hit hard?", ["Blaze", "Verdant", "Volt"], 0],
      ["Question two! Radiant light chases away which type?", ["Metal", "Shadow", "Gale"], 1],
      ["Question three, the Genre Cycle! Ki beats which type?", ["Toon", "Pixel", "Cape"], 2],
    ];
    for (const [q, opts, a] of Q) {
      const c = await choose(opts, q);
      if (c !== a) { await say("TEACHER YUKINO", "Ooh, not quite! The answer was " + opts[a] + ". Study at the Scroll Library and try again!"); return; }
      await say("TEACHER YUKINO", "Correct!");
    }
    TB.setFlag("QUIZ_DONE");
    await say("TEACHER YUKINO", "Full marks! A gold star for you. And something sweeter than a gold star.");
    TB.give("chaptercandy", 1); TB.give("tonic", 2);
    await notice("Got a Chapter Candy and 2 Tonics!");
  }

  // ---------- Blossom Road additions: the Wind Card, a boot, two more Echoes in the grass ----------
  const br = TB.MAPS.blossom;
  br.encounters.table.push(["Tobikko", 4, 7, 3], ["Tsubajet", 5, 7, 2]);
  br.objects.push(
    { x: 8, y: 13, solid: true, cond: () => TB.flag("SAK_KOTONE_MET") && !TB.flag("SAK_WIND_CARD"),
      draw: (px, py, t) => {
        ctx.save(); ctx.translate(px + 32, py + 20 + Math.sin(t * 3) * 6); ctx.scale(Math.cos(t * 4), 1);
        TB.rr(-16, -22, 32, 44, 6, "#e8f8ff", "#3a8ab0", 4); ctx.fillStyle = "#9bc7d8"; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.restore();
        ctx.strokeStyle = "rgba(160,210,230,0.7)"; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(px + 32, py + 30, 20 + i * 8, t * 3 + i, t * 3 + i + 2); ctx.stroke(); }
      }, use: () => windCard() },
    pickup("br_boot", 20, 30, "ineboot", 1),
  );
})(window.TB);
