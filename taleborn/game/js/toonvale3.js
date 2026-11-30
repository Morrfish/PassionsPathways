// Taleborn: Toonvale part 3. Kelp Highway (under the sea), Bubbleton (Coach Suds, the Bank, Mrs. Conch's shells,
// the Old Shipwreck Arena), Pineapple Reef (TOO-M04 "Color Me Gone"), Captain Barnacle's Barnacle Seal (TOO-C3 and
// the drop-off), Mistwood Lane (the Mystery Snack Club's case), Mistwhistle Village, Spookington Manor (TOO-M05,
// the three secret passages), the Inkwell Spire (Smudge takes the Taleshard) and Madame Mystery's Séance Seal (TOO-C4).
// Side quests: TOO-S03 the Lucky Dime, E01 Bubble Blow lessons, S02 the Snack Club (one big case; Snackpup eats the
// ten Mystery Snacks).
// Story source: story/04_TOONVALE.md (Sections 4, 7, 8 and "Realm layout").
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Toonvale", { battleBg: "grass", floor: "#d8eef0", floor2: "#c4e0e4", wall: "#f0fbfc", carpet: "#3cb4c8" });
  const { sp, mon, raw, G, rect, put, strs, beat, tr, blocker, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    barnacle: { shirt: "#2a4a7a", hair: "#e8e8e8", pants: "#2a2a3a", hat: "#c8a040", beard: "#ffffff" },
    sailor2: { shirt: "#ffffff", hair: "#3a2a1a", pants: "#2a4a7a", hat: "#ffffff" },
    diver: { shirt: "#f2c232", hair: "#2a1a10", pants: "#2a2a3a" },
    coral: { shirt: "#ff8f8f", hair: "#5a3a1a", pants: "#3cb4c8" },
    duck: { shirt: "#2a2a6a", hair: "#ffffff", pants: "#2a2a6a", hat: "#1a1a1a" },
    suds: { shirt: "#ff8fb8", hair: "#ff8fb8", pants: "#ff8fb8" },
    mystery: { shirt: "#7a3a9a", hair: "#2a1a10", pants: "#4a2a5a", hat: "#7a3a9a" },
    shelby: { shirt: "#ff7a3a", hair: "#7a3a1a", pants: "#3a3a5a", glasses: true },
    butler: { shirt: "#1a1a1a", hair: "#c8c8c8", pants: "#1a1a1a" },
    ghosthunter: { shirt: "#3a6a3a", hair: "#d86a3a", pants: "#4a4a3a", hat: "#3a6a3a" },
    moss: { shirt: "#5a7a4a", hair: "#c8c8c8", pants: "#4a4a3a" },
    smudge: { shirt: "#6a6a6a", hair: "#1a1a1a", pants: "#3a3a3a", hood: "#1a1a1a" },
  });
  TB.MOVES.bubbleblow = { name: "Bubble Blow", type: "Tide", power: 80, acc: 100, cat: "spec", pp: 15 };
  TB.ITEMS.coralbrush = { name: "Coral Paintbrush", desc: "Its bristles drip every color. Dab it on a blank spot and the color comes back. Most of the time.", key: true, price: 0 };
  TB.ITEMS.shinyshell = { name: "Shiny Shell", desc: "A pearly shell from Kelp Highway. Coach Suds collects them.", price: 0 };
  TB.ITEMS.luckydime = { name: "Lucky Dime", desc: "Cornelius Coinsworth's first dime. A Tycoonard that holds it grows a vault door for a chest.", evo: "Lucky Dime", price: 0 };
  TB.ITEMS.mysterysnack = { name: "Mystery Snack", desc: "What's in it? That's the mystery. Snackpups go wild for them.", price: 0 };
  TB.ITEMS.clubbadge = { name: "Club Badge", desc: "Mystery Snack Club, member in good standing. Snack privileges: unlimited.", key: true, price: 0 };
  TB.ITEMS.spirekey = { name: "Spire Key", desc: "A key made of ink, from Inkara's nib. Lightbox Studios' back gate knows it.", key: true, price: 0 };
  TB.ITEMS.kelpcan = { name: "Can of Sea Kelp", desc: "Strong stuff. Restores 150 HP.", heal: 150, price: 900 };

  async function ascend(m) {
    const c = TB.CREATURES[m.species]; if (!c || !c.next) return false;
    if (!(await TB.ascendScene(m.species, c.next, TB.monName(m)))) return false;
    const wasNamed = m.nick === c.name, ratio = m.hp / m.maxhp;
    m.species = c.next; if (wasNamed) m.nick = TB.CREATURES[c.next].name;
    TB.calcStats(m); m.hp = Math.max(1, Math.round(m.maxhp * ratio));
    S().seen[m.species] = true; S().caught[m.species] = true;
    const nm = TB.catchUpMoves(m); if (nm.length) await say(TB.monName(m) + " learned " + nm.join(" and ") + "!");
    return true;
  }
  const W0 = () => TB.W / TB.ZOOM, H0 = () => TB.H / TB.ZOOM;
  function sea() {
    const t = TB.world.time || 0;
    ctx.fillStyle = "rgba(40,120,200,0.14)"; ctx.fillRect(0, 0, W0(), H0());
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = (i * 173) % W0(), y = H0() - ((t * 40 + i * 97) % H0()); ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 8, y, 4 + (i % 3) * 2, 0, 7); ctx.stroke(); }
  }
  function fog() {
    const t = TB.world.time || 0;
    ctx.fillStyle = "rgba(90,60,130,0.18)"; ctx.fillRect(0, 0, W0(), H0());
    for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(220,210,240,0.10)"; ctx.beginPath(); ctx.ellipse(((i * 260 + t * 20) % (W0() + 300)) - 150, (i * 130) % H0(), 220, 60, 0, 0, 7); ctx.fill(); }
  }

  // ======================================================================
  //  KELP HIGHWAY (under the sea)
  // ======================================================================
  function drawShell(px, py, t) { ctx.fillStyle = "#ffe8f0"; ctx.beginPath(); ctx.arc(px + 32, py + 40, 14 + Math.sin(t * 3) * 1, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#e08aa8"; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(px + 32, py + 40); ctx.lineTo(px + 32 + i * 6, py + 28); ctx.stroke(); } }
  (function () {
    const W = 40, H = 22;
    const g = G(W, H, "#");
    rect(g, 1, 1, 38, 20, ".");
    rect(g, 2, 4, 3, 11, "="); rect(g, 2, 10, 39, 11, "="); rect(g, 12, 4, 13, 10, "="); rect(g, 12, 4, 30, 5, "="); rect(g, 29, 5, 30, 10, "=");
    rect(g, 5, 13, 11, 18, '"'); rect(g, 15, 13, 26, 18, '"'); rect(g, 31, 13, 37, 18, '"'); rect(g, 16, 7, 26, 8, '"'); rect(g, 33, 2, 37, 8, '"');
    put(g, 2, 2, "|"); put(g, 3, 2, "|");
    for (const [x, y] of [[8, 3], [22, 2], [28, 16], [13, 15], [36, 11 - 9]]) put(g, x, y, "#");
    put(g, 5, 9, "n");
    TB.MAPS.too_kelp = {
      name: "Kelp Highway", tiles: strs(g), grass: "#3cb4c8", grass2: "#2aa0b8", path: "#e8d8a0", tall: "#2a8a4a", wall: "#c8a040", water: "#2a80c8", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.13, table: [["Spongelet", 54, 56, 4], ["Swabling", 54, 56, 3], ["Bravotter", 54, 56, 3], ["Glumrus", 54, 56, 3], ["Swimwhim", 55, 56, 2], ["Wishfin", 55, 56, 1]] },
      buildings: [],
      signs: [{ x: 5, y: 9, text: ["KELP HIGHWAY. Speed limit: one knot. Mind the jellyfish crossings.", "EAST: Bubbleton."] }],
      warps: [{ x: W - 1, y: 10, to: "too_bubble", tx: 1, ty: 12, dir: "right" }, { x: W - 1, y: 11, to: "too_bubble", tx: 1, ty: 13, dir: "right" }],
      objects: [
        { x: 2, y: 2, draw: (px, py, t) => { TB.rr(px + 20, py - 40, 88, 100, 40, "#c8a040", "#4a3a10", 4); ctx.fillStyle = "#9ad8ff"; ctx.beginPath(); ctx.arc(px + 64, py + 4, 18, 0, 7); ctx.fill(); }, use: async () => { const p = await choose(["Ride up to Cliffhanger Gulch", "Stay down here"], "The WACKO Diving Bell."); if (p === 0) await fadeTo("too_gulch", 30, 20, "up"); } },
        { x: 3, y: 2, use: async () => { const p = await choose(["Ride up to Cliffhanger Gulch", "Stay down here"], "The WACKO Diving Bell."); if (p === 0) await fadeTo("too_gulch", 30, 20, "up"); } },
        ...[[7, 19], [20, 3], [36, 19]].map(([x, y], i) => ({ x, y, cond: () => !(S().tooShells || {})["k" + i], draw: (px, py, t) => drawShell(px, py, t), use: async () => { (S().tooShells = S().tooShells || {})["k" + i] = true; TB.give("shinyshell", 1); await notice("Found a Shiny Shell!"); } })),
      ],
      npcs: [
        tr({ id: "kh_sid", x: 8, y: 9, look: L.diver, dir: "down", trainer: { id: "kh_sid", name: "SNORKELER SID", sight: 3, team: () => [mon("Swabling", 56), mon("Bravotter", 56)],
          intro: ["Blub! Blub blub! (That's snorkel for 'battle me!')"], winLines: ["Blub. (That's snorkel for 'ow.')"], prize: 1150 } }),
        tr({ id: "kh_pearl", x: 17, y: 12, look: L.coral, dir: "up", trainer: { id: "kh_pearl", name: "PEARL DIVER PEARL", sight: 3, team: () => [mon("Spongelet", 56), mon("Wishfin", 56), mon("Glumrus", 57)],
          intro: ["I dive for pearls! You're not a pearl. But you'll do!"], winLines: ["No pearls today. Just bruises."], prize: 1180 } }),
        tr({ id: "kh_jo", x: 24, y: 6, look: L.sailor2, dir: "down", trainer: { id: "kh_jo", name: "JELLYFISH JOCKEY JO", sight: 3, team: () => [mon("Wispjel", 56), mon("Swimwhim", 57)],
          intro: ["Giddy-up, jelly! We ride at dawn! Or whenever!"], winLines: ["My jelly needs a nap. So do I."], prize: 1200 } }),
        tr({ id: "kh_kip", x: 33, y: 12, look: L.diver, dir: "up", trainer: { id: "kh_kip", name: "KELP FARMER KIP", sight: 3, team: () => [mon("Bogling", 56), mon("Glumrus", 57), mon("Swabling", 57)],
          intro: ["Fresh kelp! Organic! Underwater! Battle!"], winLines: ["Have some kelp. For the road. The road is also kelp."], prize: 1220 } }),
      ],
      overlay: sea,
      onEnter: async () => { TB.banner("Kelp Highway"); if (!TB.flag("TOO_KELP_SEEN")) { TB.setFlag("TOO_KELP_SEEN"); await say("(The Bell settles on the sand. You can breathe down here. You don't ask how. It's a cartoon.)"); } },
    };
  })();

  // ======================================================================
  //  BUBBLETON (seafloor town)
  // ======================================================================
  const BT = {
    inn: { x: 3, y: 3, w: 5, h: 4, roof: "#ff8fb8", wall: "#fff4f8", label: "Healing Inn" },
    shop: { x: 9, y: 3, w: 5, h: 4, roof: "#3c8ef0", wall: "#f0f6ff", label: "Ink Shop" },
    bar: { x: 20, y: 3, w: 5, h: 4, roof: "#ff8fb8", wall: "#e8fbff", label: "Bubble Bar" },
    bank: { x: 26, y: 2, w: 6, h: 5, roof: "#c8a040", wall: "#f4ecd8", label: "Bubbleton Bank" },
    conch: { x: 3, y: 18, w: 5, h: 4, roof: "#ffd8e0", wall: "#fff8f0", label: "Conch House" },
    arena: { x: 22, y: 16, w: 10, h: 6, roof: "#6a4a2a", wall: "#8a6a4a", label: "Old Shipwreck Arena" },
  };
  (function () {
    const W = 36, H = 28;
    const g = G(W, H, "#");
    rect(g, 1, 1, 34, 26, "=");
    put(g, 0, 12, "="); put(g, 0, 13, "=");
    put(g, 17, 27, "="); put(g, 18, 27, "=");
    rect(g, 15, 0, 20, 0, "~"); put(g, 17, 0, "="); put(g, 18, 0, "=");
    rect(g, 10, 18, 16, 23, ","); rect(g, 33, 20, 34, 26, "~");
    for (const [x, y] of [[8, 10], [27, 10], [8, 15], [27, 15]]) put(g, x, y, "L");
    put(g, 15, 9, "n");
    TB.MAPS.too_bubble = {
      name: "Bubbleton", tiles: strs(g), paved: true, grass: "#3cb4c8", grass2: "#2aa0b8", path: "#e8d8a0", tall: "#2a8a4a", wall: "#c8a040", water: "#1a4a8a", battleBg: "grass", realm: "Toonvale",
      buildings: [door(BT.inn, "bb_inn"), door(BT.shop, "bb_shop"), door(BT.bar, "bb_bar"), door(BT.bank, "bb_bank"), door(BT.conch, "bb_conch"), door(BT.arena, "bb_arena", { x: 7, y: 10 })],
      signs: [{ x: 15, y: 9, text: ["BUBBLETON. Wipe your fins.", "WEST: Kelp Highway. SOUTH: Pineapple Reef. NORTH: the inky river up to Mistwood Lane (Surf). EAST: the drop-off. (Don't.)"] }],
      warps: [
        { x: 0, y: 12, to: "too_kelp", tx: 38, ty: 10, dir: "left" }, { x: 0, y: 13, to: "too_kelp", tx: 38, ty: 11, dir: "left" },
        { x: 17, y: H - 1, to: "too_reef", tx: 14, ty: 1, dir: "down" }, { x: 18, y: H - 1, to: "too_reef", tx: 15, ty: 1, dir: "down" },
        { x: 17, y: 0, to: "too_mistwood", tx: 3, ty: 18, dir: "up", cond: () => TB.flag("TOO_SEAL_3"), blockedText: ["(An inky river runs up toward the surface. You'll need to Surf it: the Barnacle Seal teaches Surf in Toonvale.)"] },
        { x: 18, y: 0, to: "too_mistwood", tx: 4, ty: 18, dir: "up", cond: () => TB.flag("TOO_SEAL_3"), blockedText: ["(An inky river runs up toward the surface. You'll need to Surf it: the Barnacle Seal teaches Surf in Toonvale.)"] },
      ],
      objects: [],
      npcs: [
        { id: "bb_coralkid", x: 13, y: 12, look: L.coral, dir: "down", talk: async () => { await say("CORAL KID", TB.flag("TOO_REEF_SAVED") ? "The reef's singing again! Listen! ...That's a clam. Clams can't sing. But it's trying!" : "The reef's going blank! It's like somebody's coloring it OUT! South, past the gate!"); } },
        { id: "bb_barnacle", x: 31, y: 22, look: L.barnacle, dir: "right", cond: () => TB.flag("TOO_REEF_SAVED") && !TB.flag("TOO_SEAL_3"), talk: async () => { await say("CAPTAIN BARNACLE", "Arr. I'm just... lookin' at the drop-off. Not goin' in. Just lookin'. Beat me at the Arena and I'll try it. With ye."); } },
        { id: "bb_pip", x: 20, y: 24, look: L.pip, dir: "up", talk: async () => { await say("PIP NEWSREEL (in a tiny submarine)", TB.flag("TOO_SEAL_3") ? "EXTRA! EXTRA! Captain Barnacle walks the drop-off! First time in fifty years! Glowin' jellyfish! I cried a little! Don't print that!" : "EXTRA! EXTRA! I got a submarine! It's a bathtub with a periscope! Glub!"); } },
        tr({ id: "bb_mabel", x: 12, y: 15, look: L.sailor2, dir: "right", trainer: { id: "bb_mabel", name: "SAILOR MABEL", sight: 3, team: () => [mon("Bravotter", 56), mon("Ovalpuff", 57)],
          intro: ["Ahoy! Underwater sailing is the same as regular sailing! Just wetter!"], winLines: ["Abandon ship! ...We're already under the water. Never mind."], prize: 1150 } }),
      ],
      overlay: sea,
      onEnter: async () => {
        TB.banner("Bubbleton");
        if (!TB.flag("TOO_M04_ON")) await TB.TOO3.m04start();
      },
    };
  })();
  const bx = (b) => out(b, "too_bubble");
  inn("bb_inn", "Bubbleton Healing Inn", L.nurse, "NURSE CORALINE", ["A bubble bath for your Echoes! Literally. It's a bath. Of bubbles. Under the sea."], bx(BT.inn), "inn");
  inn("bb_shop", "Bubbleton Ink Shop", L.shop, "MR. KRILL", ["Toon Ink, Cans of Sea Kelp and gags! The anvils sink very nicely down here."], bx(BT.shop), "shop", ["toonink", "plainink", "kelpcan", "moojuice", "creampie", "bananapeel", "painttunnel", "giantmagnet", "anvil"]);
  room("bb_bar", { name: "The Bubble Bar", exit: bx(BT.bar), floor: "#e8fbff", carpet: "#ff8fb8",
    build: (g) => { rect(g, 2, 3, 8, 3, "T"); put(g, 5, 3, "F"); rect(g, 1, 1, 3, 1, "K"); rect(g, 7, 1, 9, 1, "K"); },
    extra: { npcs: [{ id: "suds", x: 5, y: 2, look: L.suds, dir: "down", talk: () => TB.TOO3.suds() }] } });
  room("bb_bank", { name: "Bubbleton Bank", w: 13, h: 9, exit: bx(BT.bank), floor: "#f4ecd8", carpet: "#c8a040",
    build: (g) => { rect(g, 2, 3, 10, 3, "T"); put(g, 6, 3, "F"); rect(g, 1, 1, 2, 1, "K"); rect(g, 10, 1, 11, 1, "K"); },
    extra: { npcs: [{ id: "coinsworth", x: 6, y: 2, look: L.duck, dir: "down", talk: () => TB.TOO3.coinsworth() }] } });
  room("bb_conch", { name: "The Conch House", exit: bx(BT.conch), floor: "#fff8f0", carpet: "#ffd8e0",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 9, 1, "B"); rect(g, 4, 4, 6, 4, "T"); },
    extra: { npcs: [{ id: "conch", x: 5, y: 2, look: L.granny || L.elder, dir: "down", talk: () => TB.TOO3.conch() }] } });
  const BARN = ["sa_dory", "sa_lulu", "sa_finn"];
  room("bb_arena", { name: "The Old Shipwreck Arena", w: 15, h: 12, exit: bx(BT.arena), floor: "#8a6a4a", floor2: "#7a5a3a", wall: "#4a3a2a", carpet: "#2a80c8",
    build: (g) => { for (const y of [7, 5, 3]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 7, 8, 7, 10, "c"); put(g, 7, 2, "c"); put(g, 7, 4, "c"); put(g, 7, 6, "c"); },
    extra: {
      npcs: [
        { id: "sa_usher", x: 7, y: 7, look: L.sailor2, dir: "down", cond: () => !TB.TOO3.barnReady() && !TB.flag("TOO_SEAL_3"), talk: () => TB.TOO3.arenaGuard() },
        blocker({ id: "sa_dory", x: 7, y: 7, look: L.sailor2, dir: "down", cond: () => TB.TOO3.barnReady() || TB.flag("TOO_SEAL_3"), trainer: { id: "sa_dory", name: "DECKHAND DORY-NOT-THAT-ONE", sight: 2, team: () => [mon("Swabling", 57), mon("Bravotter", 57)],
          intro: ["I'm Dory! Not THAT Dory! I remember everything! Especially battles!"], winLines: ["I'll remember that one. Forever. Unfortunately."], prize: 1200, after: ["Lulu's next. She's a lifeguard. She saves people. Not you, though. Not from her."] } }, -1, -1),
        blocker({ id: "sa_lulu", x: 7, y: 5, look: L.diver, dir: "down", cond: () => TB.TOO3.barnReady() || TB.flag("TOO_SEAL_3"), trainer: { id: "sa_lulu", name: "LIFEGUARD LULU", sight: 2, team: () => [mon("Spongelet", 57), mon("Ovalpuff", 57), mon("Swimwhim", 58)],
          intro: ["FWEEET! No running on the deck! No splashing! Battling is fine!"], winLines: ["FWEEET. That's the whistle for 'you win.'"], prize: 1250, after: ["Finnegan's the First Mate. He's been on the Soggy Biscuit since it sank."] } }, -1, -1),
        blocker({ id: "sa_finn", x: 7, y: 3, look: L.sailor2, dir: "down", cond: () => TB.TOO3.barnReady() || TB.flag("TOO_SEAL_3"), trainer: { id: "sa_finn", name: "FIRST MATE FINNEGAN", sight: 2, team: () => [mon("Glumrus", 58), mon("Swabling", 58), mon("Wishfin", 58)],
          intro: ["All hands on deck! The deck is underwater! All hands anyway!"], winLines: ["Aye. The Cap'n's waitin'. He's nervous. Don't tell him I said so."], prize: 1300, after: ["The Captain's at the wheel. It's not attached. Don't tell him."] } }, -1, -1),
        { id: "barnacle", x: 7, y: 1, look: L.barnacle, dir: "down", cond: () => TB.flag("TOO_REEF_SAVED"), talk: () => TB.TOO3.barnacle() },
      ],
      overlay: sea,
      onEnter: async () => { TB.banner("The Old Shipwreck Arena"); },
    } });

  // ======================================================================
  //  PINEAPPLE REEF (TOO-M04)
  // ======================================================================
  function drawPineapple(px, py, t) {
    const saved = TB.flag("TOO_REEF_SAVED");
    ctx.fillStyle = saved ? "#f2a030" : "#f4f4f4"; ctx.beginPath(); ctx.ellipse(px + 64, py + 10, 70, 96, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = saved ? "#a86a1a" : "#c8c8c8"; ctx.lineWidth = 4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(px + 64 + i * 26 - 40, py - 70); ctx.lineTo(px + 64 + i * 26 + 40, py + 90); ctx.stroke(); }
    ctx.fillStyle = saved ? "#3a9a4a" : "#e0e0e0"; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(px + 64, py - 80); ctx.lineTo(px + 64 + i * 24 + Math.sin(t * 2 + i) * 4, py - 150); ctx.lineTo(px + 64 + i * 10, py - 80); ctx.fill(); }
    TB.rr(px + 48, py + 50, 32, 46, 14, saved ? "#6a4a2a" : "#d8d8d8", "#2a2a30", 3);
  }
  function drawBlank(px, py, t) { ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.beginPath(); ctx.ellipse(px + 32, py + 32, 26, 20, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#9a9a9a"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
  (function () {
    const W = 30, H = 22;
    const g = G(W, H, "#");
    rect(g, 1, 1, 28, 20, ".");
    rect(g, 14, 0, 15, 8, "="); rect(g, 4, 8, 25, 9, "="); rect(g, 4, 9, 5, 17, "="); rect(g, 24, 9, 25, 17, "="); rect(g, 4, 16, 25, 17, "=");
    rect(g, 7, 2, 11, 6, '"'); rect(g, 19, 2, 25, 6, '"'); rect(g, 8, 11, 12, 14, '"');
    rect(g, 13, 11, 16, 14, "|");
    rect(g, 26, 18, 28, 20, "~"); put(g, 2, 19, "|"); put(g, 27, 12, "|");
    TB.MAPS.too_reef = {
      name: "Pineapple Reef", tiles: strs(g), grass: "#ff9ec0", grass2: "#ffb070", path: "#f4e8c0", tall: "#3cb44a", wall: "#3cb4c8", water: "#0a2a5a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.12, table: [["Spongelet", 55, 57, 4], ["Swabling", 55, 57, 3], ["Duckat", 55, 57, 3], ["Wishfin", 56, 57, 2]] },
      buildings: [],
      warps: [{ x: 14, y: 0, to: "too_bubble", tx: 17, ty: 26, dir: "up" }, { x: 15, y: 0, to: "too_bubble", tx: 18, ty: 26, dir: "up" }],
      objects: [
        { x: 13, y: 13, draw: (px, py, t) => drawPineapple(px, py, t), use: () => TB.TOO3.pineapple() },
        ...[[14, 13], [15, 13], [16, 13], [13, 12], [14, 12], [15, 12], [16, 12], [13, 11], [14, 11], [15, 11], [16, 11], [13, 14], [15, 14], [16, 14]].map(([x, y]) => ({ x, y, use: () => TB.TOO3.pineapple() })),
        ...[[2, 4], [10, 10], [20, 10], [26, 4], [6, 18]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_M04_ON") && !TB.flag("TOO_REEF_SAVED") && !(S().tooBlank || {})[i], draw: (px, py, t) => drawBlank(px, py, t), use: () => TB.TOO3.dab(i) })),
        { x: 27, y: 18, draw: (px, py, t) => { TB.rr(px - 10, py - 40, 84, 96, 12, TB.flag("TOO_REEF_VALVE") ? "#4a7a4a" : "#3a3a3a", "#101018", 4); TB.text("BLACKOUT INK", px + 32, py - 20, 12, "#fff", "center", 900); ctx.fillStyle = "#d8343a"; ctx.beginPath(); ctx.arc(px + 32, py + 20, 12, 0, 7); ctx.fill(); }, use: () => TB.TOO3.valve() },
        { x: 2, y: 19, draw: (px, py, t) => { for (let i = 0; i < 9; i++) { ctx.fillStyle = "#f2c232"; ctx.beginPath(); ctx.arc(px + 10 + (i % 3) * 22, py + 50 - Math.floor(i / 3) * 14, 10, 0, 7); ctx.fill(); } }, use: () => TB.TOO3.coinPile() },
        ...[[9, 3], [22, 13], [3, 12]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_CONCH_ON") && !(S().tooShells || {})["r" + i], draw: (px, py, t) => drawShell(px, py, t), use: () => TB.TOO3.reefShell(i) })),
      ],
      npcs: [
        blocker({ id: "pr_g1", x: 14, y: 8, look: L.grunt, dir: "up", cond: () => !TB.flag("TOO_REEF_SAVED"), trainer: { id: "pr_g1", name: "REDACTOR GRUNT", sight: 3, team: () => [mon("Spongelet", 57), mon("Swabling", 57)],
          intro: ["Ugh, a do-gooder. You know how long it took me to bleach that clam?"], winLines: ["Fine. But the big tank is by the drop-off. And it's guarded. By Gary."], prize: 1250 } }, 1, 0),
        blocker({ id: "pr_gary", x: 25, y: 17, look: L.gary || L.grunt, dir: "left", cond: () => !TB.flag("TOO_REEF_SAVED"), trainer: { id: "pr_gary", name: "REDACTOR GRUNT GARY", sight: 3, team: () => [mon("Bravotter", 58), mon("Duckat", 57), mon("Pupyote", 58)],
          intro: ["You again?! I transferred! I asked for a BEACH job!"], winLines: ["Okay, look. I just wanted a beach job. This is under the beach. It's not the same."], prize: 1300 } }, 0, -1),
        { id: "pr_percy", x: 17, y: 15, look: L.coral, dir: "left", cond: () => TB.flag("TOO_REEF_SAVED"), talk: async () => { await say("PINEAPPLE PERCY", "Ooh, is that a Bubblebod? Nice karate headgear! Hi-YAH! Any Bubblebod that levels up right here at Pineapple Reef soaks up the whole sea. It gets HUGE."); } },
      ],
      overlay: () => { sea(); if (!TB.flag("TOO_REEF_SAVED")) { ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(0, 0, W0(), H0()); } },
      onEnter: async () => { TB.banner("Pineapple Reef"); },
    };
  })();

  // ======================================================================
  //  MISTWOOD LANE (route) and the Mystery Snack Club
  // ======================================================================
  (function () {
    const W = 40, H = 20;
    const g = G(W, H, "#");
    rect(g, 1, 1, 38, 18, ".");
    rect(g, 3, 9, 4, 18, "="); rect(g, 3, 9, 39, 10, "=");
    rect(g, 20, 5, 21, 9, "=");
    rect(g, 6, 2, 12, 7, '"'); rect(g, 24, 12, 32, 17, '"'); rect(g, 8, 12, 16, 16, '"'); rect(g, 28, 2, 35, 7, '"');
    for (const [x, y] of [[2, 3], [14, 2], [36, 14], [18, 15], [24, 3], [37, 3]]) put(g, x, y, "#");
    put(g, 6, 10, "n");
    TB.MAPS.too_mistwood = {
      name: "Mistwood Lane", tiles: strs(g), grass: "#6a7a5a", grass2: "#5a6a4a", path: "#a89878", tall: "#3a4a3a", wall: "#4a3a5a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.13, table: [["Snackpup", 57, 59, 4], ["Tiptoenet", 57, 59, 3], ["Scaryak", 57, 59, 3], ["Lampkit", 57, 59, 2], ["Glimmerkid", 58, 59, 2], ["Wispjel", 58, 59, 1]] },
      buildings: [door({ x: 18, y: 1, w: 6, h: 4, roof: "#4cb85a", wall: "#9ad8ff", label: "Snack Club" }, "mw_club")],
      signs: [{ x: 6, y: 10, text: ["MISTWOOD LANE. Fog: always. Owls: watching. Snacks: recommended.", "EAST: Mistwhistle Village. SOUTH: the inky river down to Bubbleton."] }],
      warps: [
        { x: 3, y: H - 1, to: "too_bubble", tx: 17, ty: 1, dir: "down" }, { x: 4, y: H - 1, to: "too_bubble", tx: 18, ty: 1, dir: "down" },
        { x: W - 1, y: 9, to: "too_village", tx: 1, ty: 10, dir: "right" }, { x: W - 1, y: 10, to: "too_village", tx: 1, ty: 11, dir: "right" },
      ],
      objects: [
        ...[[9, 13], [11, 4], [30, 15], [34, 5]].map(([x, y], i) => ({ x, y, cond: () => TB.flag("TOO_CASE_ON") && !(S().tooClues || {})[i],
          draw: (px, py, t) => { ctx.fillStyle = "rgba(255,240,120," + (0.4 + Math.sin(t * 5 + i) * 0.3) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 40, 14, 0, 7); ctx.fill(); TB.text("?", px + 32, py + 28, 20, "#2a2a30", "center", 900); },
          use: () => TB.TOO3.clue(i) })),
      ],
      npcs: [
        tr({ id: "mw_olive", x: 12, y: 8, look: L.ghosthunter, dir: "down", trainer: { id: "mw_olive", name: "OWL WATCHER OLIVE", sight: 3, team: () => [mon("Hoarhoot", 59), mon("Tiptoenet", 59)],
          intro: ["Shh! The owls are watching! Battle quietly!"], winLines: ["Hoo. (That's owl for 'well done.')"], prize: 1250 } }),
        tr({ id: "mw_gwen", x: 27, y: 11, look: L.mystery, dir: "up", trainer: { id: "mw_gwen", name: "GHOST TOUR GUIDE GWEN", sight: 3, team: () => [mon("Lampkit", 59), mon("Scaryak", 59), mon("Wispjel", 60)],
          intro: ["Welcome to the Ghost Tour! On your left: a battle!"], winLines: ["And that concludes the tour. Tips appreciated. Not required. Appreciated."], prize: 1300 } }),
        tr({ id: "mw_fred", x: 33, y: 8, look: L.hobo, dir: "down", trainer: { id: "mw_fred", name: "FOGGY FRED", sight: 3, team: () => [mon("Glimmerkid", 59), mon("Snackpup", 60)],
          intro: ["Who's there? Is that a person? Is that a tree? Battle anyway!"], winLines: ["It was a person. I think. Good battle, tree."], prize: 1300 } }),
      ],
      overlay: fog,
      onEnter: async () => { TB.banner("Mistwood Lane"); },
    };
  })();
  room("mw_club", { name: "Mystery Snack Club Clubhouse", w: 9, h: 7, exit: { map: "too_mistwood", x: 20, y: 5 }, floor: "#9ad8ff", carpet: "#4cb85a",
    build: (g) => { rect(g, 1, 1, 2, 1, "K"); rect(g, 6, 1, 7, 1, "O"); rect(g, 3, 3, 5, 3, "T"); },
    extra: { npcs: [
      { id: "shelby", x: 4, y: 2, look: L.shelby, dir: "down", talk: () => TB.TOO3.shelby() },
      { id: "mw_lanky", x: 6, y: 4, look: L.hobo, dir: "left", talk: async () => { await say("LANKY", "Like, zoinks. I mean... hi. Want a snack? ...Never mind. I ate them. All of them. Don't tell Shelby."); } },
    ] } });

  // ======================================================================
  //  MISTWHISTLE VILLAGE and SPOOKINGTON MANOR
  // ======================================================================
  const MV = {
    inn: { x: 3, y: 14, w: 5, h: 4, roof: "#7a5ad8", wall: "#f4f0fa", label: "Healing Inn" },
    shop: { x: 9, y: 14, w: 5, h: 4, roof: "#5a7a4a", wall: "#f0f4e8", label: "Moss's Shop" },
    gift: { x: 16, y: 15, w: 5, h: 3, roof: "#a056c8", wall: "#fff0fa", label: "Gift Shop" },
    sale: { x: 23, y: 14, w: 5, h: 4, roof: "#5a5a6a", wall: "#d8d0e0", label: "FOR SALE" },
    manor: { x: 10, y: 1, w: 12, h: 8, roof: "#3a2a4a", wall: "#8a7a9a", label: "Spookington Manor" },
  };
  (function () {
    const W = 32, H = 22;
    const g = G(W, H, "#");
    rect(g, 1, 1, 30, 20, ".");
    rect(g, 0, 10, 30, 11, "="); rect(g, 15, 9, 16, 11, "=");
    for (const [x, y] of [[6, 11 - 2], [25, 9], [6, 19], [27, 19]]) put(g, x, y, "L");
    rect(g, 2, 2, 7, 7, '"'); rect(g, 24, 2, 29, 7, '"');
    put(g, 12, 12, "n");
    TB.MAPS.too_village = {
      name: "Mistwhistle Village", tiles: strs(g), grass: "#6a6a7a", grass2: "#5a5a6a", path: "#a89898", tall: "#3a3a4a", wall: "#4a3a5a", battleBg: "grass", realm: "Toonvale",
      encounters: { rate: 0.1, table: [["Lampkit", 58, 59, 3], ["Wispjel", 58, 59, 3], ["Scaryak", 58, 59, 2]] },
      buildings: [door(MV.inn, "mv_inn"), door(MV.shop, "mv_shop"), door(MV.gift, "mv_gift"), door(MV.sale, "mv_sale"), door(MV.manor, "sm_hall", { x: 7, y: 10 })],
      signs: [{ x: 12, y: 12, text: ["MISTWHISTLE VILLAGE. Every house for sale. Every sign shaking.", "NORTH: Spookington Manor. WEST: Mistwood Lane."] }],
      warps: [{ x: 0, y: 10, to: "too_mistwood", tx: 38, ty: 9, dir: "left" }, { x: 0, y: 11, to: "too_mistwood", tx: 38, ty: 10, dir: "left" }],
      objects: [],
      npcs: [
        { id: "mv_kid", x: 20, y: 12, look: L.toonkid, dir: "down", talk: async () => { await say("JUMPY KID", TB.flag("TOO_MANOR_SOLVED") ? "The ghosts were GRUNTS? In SHEETS? I knew it! I totally didn't scream. Much." : "Every night the grey ghosts float out going 'Woooo, no laughing!' I hide under my bed. My bed hides under me."); } },
      ],
      overlay: fog,
      onEnter: async () => { TB.banner("Mistwhistle Village"); },
    };
    TB.MAPS.too_village.buildings[4].door.cond = () => TB.flag("TOO_SEAL_3");
  })();
  const vx = (b) => out(b, "too_village");
  inn("mv_inn", "Mistwhistle Healing Inn", L.nurse, "NURSE HOLLOWAY", ["Ghost stories at bedtime? No? Good. Rest up, dearie."], vx(MV.inn), "inn");
  room("mv_shop", { name: "Moss's Shop", exit: vx(MV.shop), floor: "#f0f4e8", carpet: "#5a7a4a",
    build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); put(g, 5, 3, "F"); },
    extra: { npcs: [{ id: "moss", x: 5, y: 2, look: L.moss, dir: "down", talk: () => TB.TOO3.moss() }] } });
  room("mv_gift", { name: "Mistwhistle Gift Shop", w: 9, h: 7, exit: vx(MV.gift), floor: "#fff0fa", carpet: "#a056c8",
    build: (g) => { rect(g, 1, 1, 7, 1, "K"); rect(g, 3, 3, 5, 3, "T"); },
    extra: { npcs: [{ id: "mv_giftk", x: 4, y: 2, look: L.toonlady, dir: "down", talk: async () => { await say("GIFT SHOP LADY", TB.flag("TOO_SEAL_4") ? "A little bedsheet ghost bought a snow globe yesterday. He said 'please' and 'thank you' and floated through the wall. Lovely customer." : "Ghost-shaped mugs! Ghost-shaped hats! Ghost-shaped ghosts! Nobody's buying. Everyone's moved away."); } }] } });
  room("mv_sale", { name: "A House For Sale", exit: vx(MV.sale), floor: "#d8d0e0", carpet: "#5a5a6a",
    build: (g) => { rect(g, 1, 1, 3, 1, "K"); put(g, 9, 1, "B"); },
    extra: { npcs: [{ id: "mv_agent", x: 5, y: 3, look: L.rich || L.shop, dir: "down", talk: async () => { await say("REAL ESTATE AGENT", TB.flag("TOO_MANOR_SOLVED") ? "Sold! And the one next door! And the one next to that! Turns out folks LOVE a village with a solved mystery." : "Lovely house! Two beds, one bath, zero ghosts! ...Probably zero ghosts."); } }] } });

  // ---------- Spookington Manor ----------
  const manor = { floor: "#5a4a6a", floor2: "#4a3a5a", wall: "#2a1a3a", carpet: "#8a2a4a" };
  function drawCandle(px, py, t) { ctx.fillStyle = "#f4f0e8"; ctx.fillRect(px + 28, py + 24, 8, 30); ctx.fillStyle = "rgba(255,200,80," + (0.7 + Math.sin(t * 9) * 0.2) + ")"; ctx.beginPath(); ctx.ellipse(px + 32, py + 18, 5, 9, 0, 0, 7); ctx.fill(); }
  const hall = room("sm_hall", Object.assign({ name: "Spookington Manor: Grand Hall", w: 15, h: 12, exit: { map: "too_village", x: 15, y: 9 },
    build: (g) => { put(g, 3, 0, "c"); put(g, 7, 0, "c"); put(g, 11, 0, "c"); put(g, 3, 1, "c"); put(g, 7, 1, "c"); put(g, 11, 1, "c"); put(g, 1, 4, "|"); put(g, 13, 4, "|"); },
    extra: {
      npcs: [{ id: "sm_mystery", x: 9, y: 5, look: L.mystery, dir: "left", cond: () => !TB.flag("TOO_MANOR_SOLVED"), talk: () => TB.TOO3.mysteryHall() }],
      objects: [{ x: 1, y: 4, draw: drawCandle }, { x: 13, y: 4, draw: drawCandle }],
      overlay: fog,
    } }, manor));
  hall.warps.push({ x: 3, y: 0, to: "sm_library", tx: 7, ty: 9, dir: "up" }, { x: 7, y: 0, to: "sm_portrait", tx: 7, ty: 9, dir: "up" }, { x: 11, y: 0, to: "sm_kitchen", tx: 7, ty: 9, dir: "up" });
  hall.onEnter = async () => { TB.banner("Spookington Manor"); if (!TB.flag("TOO_M05_HALL")) await TB.TOO3.mysteryHall(); };
  const back = (x) => ({ map: "sm_hall", x, y: 1 });
  const lib = room("sm_library", Object.assign({ name: "Spookington Manor: Library", w: 15, h: 11, exit: back(3),
    build: (g) => { rect(g, 1, 1, 13, 1, "K"); put(g, 7, 1, "K"); rect(g, 2, 4, 4, 4, "K"); rect(g, 10, 4, 12, 4, "K"); rect(g, 5, 6, 9, 6, "T"); },
    extra: {
      objects: [
        { x: 3, y: 4, cond: () => TB.flag("TOO_M05_HALL") && !TB.flag("TOO_CLUE_1"), draw: (px, py, t) => { ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillRect(px + 20, py + 66, 22, 10); }, use: () => TB.TOO3.mclue(1) },
        { x: 11, y: 4, use: () => TB.TOO3.passage(0) },
        { x: 7, y: 1, draw: (px, py, t) => { if (TB.flag("TOO_DOUG")) { ctx.fillStyle = "#1a1020"; ctx.fillRect(px + 8, py + 4, 48, 60); TB.text("↑", px + 32, py + 16, 26, "#c8b8e8", "center", 900); } }, use: async () => { if (!TB.flag("TOO_DOUG")) await say("A tall bookcase. One book is sticking out a little. It won't budge... yet."); } },
      ],
      overlay: fog,
    } }, manor));
  lib.warps.push({ x: 7, y: 1, to: "too_spire", tx: 9, ty: 13, dir: "up", cond: () => TB.flag("TOO_DOUG"), blockedText: ["(A tall bookcase. Behind it, very faintly, wind. Somewhere far above, someone is NOT laughing.)"] });
  room("sm_kitchen", Object.assign({ name: "Spookington Manor: Kitchen", w: 15, h: 11, exit: back(11),
    build: (g) => { rect(g, 1, 1, 6, 1, "O"); rect(g, 9, 1, 13, 1, "K"); rect(g, 4, 5, 10, 5, "T"); put(g, 12, 4, "|"); },
    extra: {
      objects: [
        { x: 7, y: 5, cond: () => TB.flag("TOO_M05_HALL") && !TB.flag("TOO_CLUE_2"), draw: (px, py, t) => { ctx.fillStyle = "#f4f4f4"; ctx.fillRect(px + 8, py + 6, 48, 20); ctx.fillStyle = "#1a1a1a"; ctx.fillRect(px + 40, py + 8, 14, 5); }, use: () => TB.TOO3.mclue(2) },
        { x: 12, y: 4, draw: (px, py, t) => { TB.rr(px + 8, py + 4, 48, 56, 4, "#6a4a2a", "#1a1020", 3); ctx.strokeStyle = "#c8b8a0"; ctx.beginPath(); ctx.moveTo(px + 50, py - 40); ctx.lineTo(px + 50, py + 20); ctx.stroke(); }, use: () => TB.TOO3.passage(1) },
      ],
      npcs: [{ id: "sm_cook", x: 3, y: 3, look: L.butler, dir: "right", cond: () => TB.flag("TOO_SEAL_4"), talk: async () => { await say("THE BUTLER", "It was me. In the kitchen. With the soup spoon. ...Making soup. It's always the butler. It's always soup."); } }],
      overlay: fog,
    } }, manor));
  const port = room("sm_portrait", Object.assign({ name: "Spookington Manor: Portrait Hall", w: 15, h: 11, exit: back(7),
    build: (g) => { [2, 4, 10, 12].forEach((x) => put(g, x, 1, "|")); put(g, 7, 0, "c"); put(g, 7, 1, "c"); put(g, 1, 5, "|"); },
    extra: {
      objects: [
        ...[2, 4, 10, 12].map((x, i) => ({ x, y: 1, draw: (px, py, t) => { TB.rr(px + 6, py - 10, 52, 64, 4, "#c8a040", "#1a1020", 3); ctx.fillStyle = ["#8a6a5a", "#a87aa8", "#c8a060", "#5a5a6a"][i]; ctx.fillRect(px + 12, py - 4, 40, 52); ctx.fillStyle = "#fff"; const look = Math.sin(t * 2 + i) * 3; ctx.fillRect(px + 22 + look, py + 10, 5, 5); ctx.fillRect(px + 36 + look, py + 10, 5, 5); },
          use: () => (i === 3 ? TB.TOO3.mclue(3) : TB.TOO3.passage(2, i)) })),
        { x: 1, y: 5, use: async () => { await say("A little brass plaque: 'The family dog was the only one in this house who could keep a secret.'"); } },
      ],
      overlay: fog,
    } }, manor));
  port.warps.push({ x: 7, y: 0, to: "sm_parlor", tx: 7, ty: 10, dir: "up", cond: () => TB.flag("TOO_MANOR_SOLVED"), blockedText: ["(A door with a crystal-ball knocker. A note: 'Séance Parlor. By appointment. — M.M.')"] });

  const SEANCE = ["sp_grumble", "sp_gigi", "sp_butler"];
  room("sm_parlor", Object.assign({ name: "The Séance Parlor", w: 15, h: 12, exit: { map: "sm_portrait", x: 7, y: 1 },
    build: (g) => { for (const y of [7, 5, 3]) { rect(g, 1, y, 13, y, "W"); put(g, 7, y, "c"); } rect(g, 7, 8, 7, 10, "c"); put(g, 7, 2, "c"); put(g, 7, 4, "c"); put(g, 7, 6, "c"); put(g, 9, 1, "T"); },
    extra: {
      npcs: [
        { id: "sp_usher", x: 7, y: 7, look: L.butler, dir: "down", cond: () => !TB.TOO3.mysteryReady() && !TB.flag("TOO_SEAL_4"), talk: () => TB.TOO3.parlorGuard() },
        blocker({ id: "sp_grumble", x: 7, y: 7, look: L.hobo, dir: "down", cond: () => TB.TOO3.mysteryReady() || TB.flag("TOO_SEAL_4"), trainer: { id: "sp_grumble", name: "GROUNDSKEEPER GRUMBLE", sight: 2, team: () => [mon("Bogling", 60), mon("Scaryak", 60)],
          intro: ["Grumble grumble. Kids. Ghosts. Kids dressed as ghosts. Battle, then off my lawn."], winLines: ["Grumble. Fine. Go on up."], prize: 1300, after: ["Gigi's next. She hunts ghosts. She's never caught one. She's never stopped trying."] } }, -1, -1),
        blocker({ id: "sp_gigi", x: 7, y: 5, look: L.ghosthunter, dir: "down", cond: () => TB.TOO3.mysteryReady() || TB.flag("TOO_SEAL_4"), trainer: { id: "sp_gigi", name: "GHOST-HUNTER GIGI", sight: 2, team: () => [mon("Lampkit", 60), mon("Wispjel", 60), mon("Tiptoenet", 61)],
          intro: ["My ghost meter's going WILD! ...It's pointing at you. Battle!"], winLines: ["The meter says... 'nice battle.' Huh. It talks now."], prize: 1350, after: ["The Butler's last. It's always the butler."] } }, -1, -1),
        blocker({ id: "sp_butler", x: 7, y: 3, look: L.butler, dir: "down", cond: () => TB.TOO3.mysteryReady() || TB.flag("TOO_SEAL_4"), trainer: { id: "sp_butler", name: "THE BUTLER", sight: 2, team: () => [mon("Scaryak", 61), mon("Snackpup", 61), mon("Glimmerkid", 61)],
          intro: ["Good evening. It was me. Whatever it was, it was me. Shall we?"], winLines: ["Madame will see you now. Mind the candles. They have opinions."], prize: 1400, after: ["Madame is expecting you. She expected you yesterday, actually. She's early about everything."] } }, -1, -1),
        { id: "mystery", x: 7, y: 1, look: L.mystery, dir: "down", talk: () => TB.TOO3.mystery() },
        { id: "sheetsworth", x: 10, y: 1, look: {}, dir: "down", drawFn: (px, py, t) => { const y = py - 10 + Math.sin(t * 2) * 5; ctx.fillStyle = "#f8f8f8"; ctx.beginPath(); ctx.arc(px + 32, y + 18, 20, Math.PI, 0); ctx.lineTo(px + 52, y + 56); ctx.lineTo(px + 12, y + 56); ctx.fill(); ctx.fillStyle = "#1a1a1a"; ctx.fillRect(px + 24, y + 14, 4, 6); ctx.fillRect(px + 36, y + 14, 4, 6); },
          talk: async () => { await say("SHEETSWORTH", TB.flag("TOO_SEAL_4") ? "I said 'Boo.' Professionally. Madame says I'm a natural. I'm two hundred years old. Late bloomer." : "G-good evening. Might I take your coat? Or perhaps... b-b... b... I'm so sorry. I can't say it."); } },
      ],
      objects: [{ x: 9, y: 1, draw: (px, py, t) => { ctx.fillStyle = "rgba(180,150,255," + (0.5 + Math.sin(t * 3) * 0.2) + ")"; ctx.beginPath(); ctx.arc(px + 32, py + 10, 14, 0, 7); ctx.fill(); } }],
      overlay: fog,
      onEnter: async () => { TB.banner("The Séance Parlor"); },
    } }, manor));

  // ---------- the Inkwell Spire ----------
  function drawInkara(px, py, t, faded) {
    ctx.save(); ctx.globalAlpha = faded ? 0.45 : 1;
    if (!TB.drawCreature(sp("Inkara"), "front", px - 60, py - 140, 220)) {
      ctx.strokeStyle = faded ? "#9a9aa8" : "#2a2a6a"; ctx.lineWidth = 18; ctx.beginPath();
      for (let i = 0; i < 40; i++) { const a = i / 6 + t; ctx.lineTo(px + 32 + Math.cos(a) * (70 - i), py - 30 + Math.sin(a) * (40 - i / 2) - i * 2); } ctx.stroke();
      ctx.fillStyle = faded ? "#c8c8d0" : "#c8a040"; ctx.beginPath(); ctx.moveTo(px + 32, py - 140); ctx.lineTo(px + 52, py - 100); ctx.lineTo(px + 12, py - 100); ctx.fill();
    }
    ctx.restore();
  }
  (function () {
    const W = 20, H = 16;
    const g = G(W, H, "x");
    rect(g, 3, 2, 16, 14, "=");
    rect(g, 8, 2, 11, 4, "|");
    rect(g, 12, 8, 15, 11, "m");
    TB.MAPS.too_spire = {
      name: "The Inkwell Spire", tiles: strs(g), paved: true, path: "#e8e4f0", wall: "#2a2a6a", grass: "#bfe8ff", battleBg: "grass", realm: "Toonvale", outside: "x",
      buildings: [],
      warps: [{ x: 9, y: 14, to: "sm_library", tx: 7, ty: 2, dir: "down" }, { x: 10, y: 14, to: "sm_library", tx: 7, ty: 2, dir: "down" }],
      objects: [
        { x: 9, y: 3, draw: (px, py, t) => { drawInkara(px, py, t, !TB.flag("TOO_SHARD")); const has = TB.flag("TOO_SHARD"); ctx.fillStyle = has ? "rgba(255,200,240,0.9)" : "rgba(200,200,210,0.6)"; ctx.beginPath(); const y = py + 70 + Math.sin(t * 2) * 4; ctx.moveTo(px + 64, y - 22); ctx.lineTo(px + 80, y); ctx.lineTo(px + 64, y + 22); ctx.lineTo(px + 48, y); ctx.fill(); },
          use: () => (TB.TOO.spireShrine ? TB.TOO.spireShrine() : say(TB.flag("TOO_MANOR_SOLVED") ? "The nib-shaped shrine is empty. Inkara lies coiled around it, pale and faded." : "A nib-shaped shrine. Inkara is coiled around it.")) },
        { x: 13, y: 9, draw: (px, py, t) => { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(px + 64, py + 40, 130, 90, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(160,160,170,0.5)"; ctx.lineWidth = 2; ctx.stroke(); },
          use: () => (TB.TOO.crater ? TB.TOO.crater() : say("The Erasure Crater. A perfectly blank white circle. Nothing grows here. Nothing is drawn here.")) },
      ],
      npcs: [{ id: "sp_smudge", x: 9, y: 6, look: L.smudge, dir: "down", cond: () => TB.flag("TOO_DOUG") && !TB.flag("TOO_MANOR_SOLVED"), talk: () => TB.TOO3.spire() }],
      triggers: [{ x: 3, y: 9, w: 14, h: 1, cond: () => TB.flag("TOO_DOUG") && !TB.flag("TOO_MANOR_SOLVED"), run: () => TB.TOO3.spire() }],
      overlay: () => { const t = TB.world.time || 0; for (let i = 0; i < 5; i++) { ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.ellipse(((i * 300 + t * 15) % (W0() + 300)) - 150, H0() - 60 - (i % 2) * 120, 180, 40, 0, 0, 7); ctx.fill(); } },
      onEnter: async () => { TB.banner("The Inkwell Spire"); if (TB.TOO.spireEnter) await TB.TOO.spireEnter(); },
    };
  })();

  // ======================================================================
  //  the story
  // ======================================================================
  const KELP = ["kh_sid", "kh_pearl", "kh_jo", "kh_kip"];
  TB.TOO3 = {
    // ---------- TOO-M04 ----------
    async m04start() {
      TB.setFlag("TOO_M04_ON");
      S().lastHeal = { map: "too_bubble", x: 5, y: 7 };
      await say("(Houses made of shells, a rock, a giant pineapple in the distance. Bubbles rise from every chimney. But half the reef to the south is white. Not stone-white. Sketch-white.)");
      await say("CORAL KID", "Mister! Miss! Echoweaver! The reef's going blank! It's like somebody's coloring it OUT!");
      await say("(A gruff old man in a sea captain's coat and a big brass diving helmet stomps over.)");
      await say("CAPTAIN BARNACLE", "Arr, barnacles! Another landlubber come to gawk at our troubles? Captain Barnacle. Fifty years on the seven seas. Well, three seas. Small ones.");
      await say("CAPTAIN BARNACLE", "Grey sailors came down in a crate. Now the reef loses its color, a bit every hour. If Pineapple Reef goes blank, Bubbleton goes blank with it.");
      await say("CAPTAIN BARNACLE", "I'd stop 'em meself, but... they're out past the drop-off. In the deep part. And I... I don't do the deep part. (cough) Bad knee. Yes. The knee.");
      const c = await choose(["I'll go.", "Is it really your knee?"]);
      await say("CAPTAIN BARNACLE", c === 0 ? "Brave lad. Brave lass. Brave whoever-ye-are. Take this paintbrush." : "...It's a very deep knee. Take this paintbrush and go!");
      TB.give("coralbrush", 1);
      await notice("Got the Coral Paintbrush! Dab it on a blank spot and the color comes back.");
      await say("CAPTAIN BARNACLE", "Pineapple Reef's south, through the gate. Five blank spots on the way, the big tank at the far end. Arr. Go.");
      TB.save();
    },
    async dab(i) {
      const f = (S().tooBlank = S().tooBlank || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(A blank white fish swims by. You dab it. SPLOOSH! It's orange! It does a happy flip.)", "(A blank patch of coral. SPLOOSH! Purple! Pink! It waves.)", "(A blank sea star. SPLOOSH! It's yellow. It's very proud.)", "(A blank clam. SPLOOSH! It opens and sings a little 'ta-da!')", "(A blank school of tiny fish. SPLOOSH SPLOOSH SPLOOSH! Rainbow!)"][i]);
      await notice("Blank spots restored: " + Object.keys(f).length + " of 5");
    },
    async valve() {
      if (TB.flag("TOO_REEF_SAVED")) { await say("The Blackout Ink tank, empty and switched off. Someone has drawn a smiley face on it with the Coral Paintbrush."); return; }
      if (!beat("pr_gary")) { await say("(A big tank pumping grey Blackout Ink into the water. Gary is guarding it.)"); return; }
      const n = Object.keys(S().tooBlank || {}).length;
      if (n < 5) { await say("(You could shut it off now, but the reef behind you is still patchy. Restore all five blank spots first: " + n + " of 5.)"); return; }
      await say("(You turn the tank's valve. GLORP. The grey ink stops. You paint the reef back, splash by splash.)");
      await TB.moment("SP-TOO-09", "flash");
      await say("(The Pineapple at the center glows. Its leaves wave. The whole reef bursts back into color.)");
      TB.moment(null);
      TB.setFlag("TOO_REEF_VALVE"); TB.setFlag("TOO_REEF_SAVED");
      await fadeTo("too_bubble", 30, 22, "right");
      await say("(Back in Bubbleton. Barnacle is waiting at the edge of the drop-off. His knees are knocking.)");
      await say("CAPTAIN BARNACLE", "Ye did it. The reef's singing again. Hear that? That's a happy reef. I watched from here the whole time. Couldn't take one step past this rock.");
      await say("CAPTAIN BARNACLE", "Alright. Truth. A sea captain who's afraid of the deep water. Laugh if ye like.");
      const c = await choose(["Lots of people are scared of things.", "You came all the way down here anyway."]);
      await say("CAPTAIN BARNACLE", c === 0 ? "Aye... but most of 'em don't live on the seafloor." : "...I did, didn't I. Every day. Hmm.");
      await say("CAPTAIN BARNACLE", "Tell ye what. Beat me in a proper battle at the Old Shipwreck Arena, and I'll try the drop-off. With ye. Arr. Don't tell anyone I said that.");
      await say("PIP NEWSREEL (in a tiny submarine)", "EXTRA! EXTRA! Captain afraid of de... (Barnacle glares.) ...Nothing! No news!");
      TB.save();
    },
    async pineapple() {
      await say(TB.flag("TOO_REEF_SAVED") ? "Pineapple Reef's famous pineapple. It's a house. Somebody lives in it. A little fish waves from the window." : "A giant pineapple, gone sketch-white. Even its leaves are blank.");
      if (TB.TOO.pineappleColor) await TB.TOO.pineappleColor();
    },
    // ---------- the Barnacle Seal ----------
    async suds() {
      await say("COACH SUDS", "FWEEEET! Hey, hey, hey! Wanna learn to blow bubbles like a PRO? Not just round ones! Squares! Stars! Little ducks! Blow from the heart, not the lungs!");
      const free = !TB.flag("TOO_SUDS");
      if (!free && !(S().bag.shinyshell > 0)) { await say("COACH SUDS", "Next lesson's one Shiny Shell! Kelp Highway's got 'em. I collect 'em. FWEEET!"); return; }
      const rows = S().party.map((m) => ({ icon: m.species, label: TB.monName(m) + "  Lv" + m.level, sub: TB.CREATURES[m.species].types.join("/") }));
      const j = await TB.listScene("Who learns Bubble Blow?", rows);
      if (j < 0) return;
      const m = S().party[j], c = TB.CREATURES[m.species];
      if (m.moves.some((x) => x.id === "bubbleblow")) { await say("COACH SUDS", "Already a pro! Look at that duck-shaped bubble!"); return; }
      if (!free) S().bag.shinyshell--;
      if (m.moves.length < 4) m.moves.push({ id: "bubbleblow", pp: 15 });
      else { const w = m.moves.reduce((a, b) => (TB.MOVES[a.id].power <= TB.MOVES[b.id].power ? a : b)); w.id = "bubbleblow"; w.pp = 15; }
      TB.setFlag("TOO_SUDS");
      await say(c.line === "Spongelet" ? "COACH SUDS: A natural! Look at that duck-shaped bubble!" : "(" + TB.monName(m) + " blows a wobbly square bubble. Then a star. Then a very small duck.)");
      await notice(TB.monName(m) + " learned Bubble Blow!");
      if (c.name === "Soakster" && c.next) { await say("COACH SUDS", "Whoa, whoa! It's GROWING! FWEEEEEET!"); await ascend(m); }
    },
    async conch() {
      if (!TB.flag("TOO_REEF_SAVED")) { await say("MRS. CONCH", "Oh, my shells, my shells. I can't even look outside. The reef is so... white."); return; }
      if (!TB.flag("TOO_CONCH_ON")) {
        TB.setFlag("TOO_CONCH_ON");
        await say("MRS. CONCH", "The reef's back! But my three good-luck shells washed away when the grey ink came. A pink one, a striped one and a swirly one. Somewhere on Pineapple Reef. Would you, dearie?");
        return;
      }
      const n = [0, 1, 2].filter((i) => (S().tooShells || {})["r" + i]).length;
      if (n < 3) { await say("MRS. CONCH", "Shells found: " + n + " of 3. Pineapple Reef, dearie. Pink, striped and swirly."); return; }
      if (!TB.flag("TOO_CONCH_DONE")) { TB.setFlag("TOO_CONCH_DONE"); TB.give("kelpcan", 3); TB.give("toonink", 3); await say("MRS. CONCH", "All three! The pink, the striped and the swirly! Oh, I'm so lucky. Now YOU'RE lucky. Here."); await notice("Got 3 Cans of Sea Kelp and 3 Toon Inks!"); return; }
      await say("MRS. CONCH", "My shells are on the windowsill where they belong. Listen: you can hear the reef in them. It's humming.");
    },
    async reefShell(i) {
      const f = (S().tooShells = S().tooShells || {});
      if (f["r" + i]) return;
      f["r" + i] = true;
      await say(["(A pink shell, tucked under a sea fan!)", "(A striped shell, wedged between two rocks!)", "(A swirly shell, half-buried in the sand!)"][i]);
      await notice("Mrs. Conch's shells: " + [0, 1, 2].filter((k) => f["r" + k]).length + " of 3");
    },
    async coinsworth() {
      if (TB.flag("TOO_DIME_DONE")) { await say("CORNELIUS COINSWORTH", "Bah! Visitors! ...You again. Fine. You can stay. For free. Don't tell anyone."); return; }
      if (!TB.flag("TOO_DIME_ON")) {
        TB.setFlag("TOO_DIME_ON");
        await say("(A tiny old duck in a top hat, counting coins. Click. Click. Click.)");
        await say("CORNELIUS COINSWORTH", "Bah! Visitors cost money! Every word I say costs me a penny! ...That's one.");
        await say("CORNELIUS COINSWORTH", "My first dime! Earned shining shoes, eighty years ago! It's GONE! A Duckat snatched it. It's swimming in the coin pile on Pineapple Reef. Get it! Bring a Giant Magnet!");
        return;
      }
      if (!S().tooDime) { await say("CORNELIUS COINSWORTH", "The coin pile! Pineapple Reef! Giant Magnet! Every second costs me money!"); return; }
      TB.setFlag("TOO_DIME_DONE"); S().coins += 3000;
      await say("CORNELIUS COINSWORTH", "My Lucky Dime! Oh, look at it. Still shiny. Like the day I... ...you know what? Keep it. A dime's only lucky if it's out in the world.");
      await say("CORNELIUS COINSWORTH", "Use it on a Tycoonard and it'll grow a vault door for a chest. And three thousand coins. Don't tell anyone I was nice!");
      TB.give("luckydime", 1); await notice("Got the Lucky Dime and 3,000 coins!");
    },
    async coinPile() {
      if (!TB.flag("TOO_DIME_ON") || S().tooDime) { await say("A mountain of gold coins. Three Duckats swim in it like it's a pool."); return; }
      if (!(S().bag.giantmagnet > 0)) { await say("(Three Duckats swim in the coins. They're runners. A Giant Magnet would pull the shiny stuff out.)"); return; }
      S().bag.giantmagnet--;
      await say("(KLANNNG! Coins, Duckats and one shiny dime fly out! The Duckat with the dime is dizzy, and very cross.)");
      const r = await TB.battle({ wild: raw("Duckat", 56), bg: "grass", dizzy: true });
      if (r === "lose") { await TB.whiteout(); return; }
      S().tooDime = true;
      await notice("Got Mr. Coinsworth's first dime back!");
    },
    checklistBarn() {
      return [
        { name: "Color Me Gone", how: "Save Pineapple Reef", now: TB.flag("TOO_REEF_SAVED") ? 1 : 0, need: 1 },
        { name: "Bubble Blow lesson", how: "Take a lesson from Coach Suds at the Bubble Bar", now: TB.flag("TOO_SUDS") ? 1 : 0, need: 1 },
        { name: "Kelp Highway trainers", how: "Snorkeler Sid, Pearl, Jellyfish Jockey Jo and Kelp Farmer Kip", now: KELP.filter(beat).length, need: 4 },
        { name: "Mrs. Conch's shells", how: "Find her 3 lucky shells on Pineapple Reef (the Conch House)", now: TB.flag("TOO_CONCH_DONE") ? 3 : [0, 1, 2].filter((i) => (S().tooShells || {})["r" + i]).length, need: 3 },
      ];
    },
    barnReady() { return this.checklistBarn().every(K.done) && TB.flag("TOO_CONCH_DONE"); },
    async arenaGuard() {
      await say("DECKHAND", "The Cap'n only battles sailors who've proven themselves to Bubbleton. Here's the list:");
      for (const c of this.checklistBarn()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async barnacle() {
      if (TB.flag("TOO_SEAL_3")) { await say("CAPTAIN BARNACLE", "Arr! I went down the drop-off again this mornin'. Twice! The jellyfish know me by name now. Barnacle. It's a good name."); return; }
      if (!this.barnReady() || BARN.some((id) => !beat(id))) { await say("CAPTAIN BARNACLE", "Not yet, swabbie! My crew gets first go. They're tough as old rope."); return; }
      await say("(An old sunken ship, lit with lantern-fish. Barnacle stands on the deck, steering a wheel that isn't attached.)");
      await say("CAPTAIN BARNACLE", "Arr! Welcome aboard the Soggy Biscuit! She sank in a storm. Then she got comfy. My crew's tough as old rope and twice as salty. Ready, swabbie?");
      const p = await choose(["Battle!", "Not yet."], "Battle Captain Barnacle for the Barnacle Seal?");
      if (p !== 0) { await say("CAPTAIN BARNACLE", "Patch yer sails, then. I'll be at the wheel."); return; }
      const team = [mon("Swabling", 58), mon("Spongelet", 58), mon("Bravotter", 59), mon("Glumrus", 60)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "CAPTAIN BARNACLE", look: L.barnacle, team, lastLine: "All hands! Hold fast!",
        winLines: ["Blow me down! Sunk like a rock! A fine, honorable rock!"], loseLines: ["Arr, back to port with ye. Patch yer sails and try again."], prize: 6000 } });
      if (r !== "win") { if (r === "lose") await K.lose("too_barnacle", team, "Captain Barnacle"); return; }
      TB.setFlag("TOO_SEAL_3"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-TOO-10", "flash");
      await notice("Got the Barnacle Seal!");
      TB.moment(null);
      await say("CAPTAIN BARNACLE", "Here. The Barnacle Seal. It sticks to anything. Mind yer fingers. With this, yer Echoes can Surf the inky rivers. North of town, up to Mistwood Lane.");
      await say("CAPTAIN BARNACLE", "Now. A promise is a promise. (gulp) To the drop-off.");
      await fadeTo("too_bubble", 32, 22, "right");
      await say("(The edge of the drop-off. Dark blue water below. Barnacle holds the railing so hard it bends.)");
      await say("CAPTAIN BARNACLE", "One step. Just one. That's all a brave man needs. Or a scared one.");
      const c = await choose(["We'll go together.", "Count of three. One, two..."]);
      if (c === 1) await say("CAPTAIN BARNACLE", "Don't say three! ...Fine. Three.");
      else await say("(You and {LEAD} step down with him.)");
      await TB.moment("SP-TOO-11");
      await say("(You step down. Glowing jellyfish light up the deep in soft colors, like a night sky.)");
      TB.moment(null);
      await say("CAPTAIN BARNACLE", "...Oh. It's beautiful down here. Fifty years, and I never looked. Thank ye, swabbie. Ye've given an old sailor a whole new sea. Arr!");
      TB.save();
    },
    // ---------- the Mystery Snack Club ----------
    async shelby() {
      if (TB.flag("TOO_CASE_DONE")) {
        await say("SHELBY CLUE", "Great galloping clues! It's our star member! Want a snack? We have... (she checks the box) ...none. LANKY.");
        const sn = S().party.find((m) => TB.CREATURES[m.species] && TB.CREATURES[m.species].name === "Snackpup");
        if (sn && (S().bag.mysterysnack || 0) >= 10) {
          const p = await choose(["Feed it 10 Mystery Snacks", "Not now"], "SHELBY CLUE: Is that a Snackpup? Feed it all ten snacks!");
          if (p === 0) { S().bag.mysterysnack -= 10; await say("(" + TB.monName(sn) + " eats all ten snacks in one gulp. Its ears go up. Its nose twitches. Something is happening!)"); await ascend(sn); }
        }
        if (S().party.some((m) => TB.CREATURES[m.species] && TB.CREATURES[m.species].name === "Sleuthane")) await say("SHELBY CLUE", "A Sleuthane! Take it to Hollowmere and level it up there. Foggy woods, real monsters. It'll unmask something, guaranteed!");
        return;
      }
      if (!TB.flag("TOO_CASE_ON")) {
        TB.setFlag("TOO_CASE_ON");
        await say("(A small van-shaped clubhouse. A girl in big glasses and an orange sweater, a lanky boy, and a box of snacks.)");
        await say("SHELBY CLUE", "Great galloping clues! I mean... hi! A new member? Welcome to the Mystery Snack Club! We solve mysteries. And we eat snacks. Not always in that order.");
        await say("SHELBY CLUE", "Our big case: The Howling Lantern! Every night, a lantern floats along Mistwood Lane going 'WOOOO, NO LAUGHING.' Four clues are out there in the fog. Find them all, then tell me whodunit!");
        TB.give("mysterysnack", 1); await notice("Got a Mystery Snack! (Members get one per case.)");
        return;
      }
      const n = Object.keys(S().tooClues || {}).length;
      if (n < 4) { await say("SHELBY CLUE", "Clues: " + n + " of 4! Look for the glowing question marks on Mistwood Lane!"); return; }
      await say("SHELBY CLUE", "Four clues! Sneaker prints, size 9. A lantern with a battery. An owl feather. And a wrapper: 'Redactor Ration Bar.' So... who's the Howling Lantern?");
      const c = await choose(["An owl", "A real ghost", "A Redactor grunt"]);
      if (c !== 2) { await say("SHELBY CLUE", c === 0 ? "An owl? Owls don't wear sneakers! ...Do they? No. Think again!" : "A real ghost? Real ghosts don't need batteries! Think again!"); return; }
      await say("SHELBY CLUE", "Let's set a trap! (She hangs a sign on a tree: 'FREE JOKES. LAUGHING ENCOURAGED.')");
      await say("(Within a minute, a lantern comes floating out of the fog. 'WOOOO! NO LAUGHING!' It trips over the sign.)");
      const team = [mon("Lampkit", 59), mon("Scaryak", 60)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "REDACTOR GRUNT (in a sheet)", look: L.grunt, team, winLines: ["And I would've gotten away with it, too, if it weren't for you meddling Echoweavers! ...Everybody says that here. It's in the contract."], prize: 1500 } });
      if (r !== "win") { if (r === "lose") await K.lose("mw_sheet", team, "the sheet grunt"); return; }
      TB.setFlag("TOO_CASE_DONE"); TB.give("mysterysnack", 9); TB.give("clubbadge", 1);
      await say("SHELBY CLUE", "Case closed! You're a real sleuth now. Here's your Club Badge! And snacks. Ten in all, counting the first one. Feed all ten to a Snackpup and... well. You'll see!");
      await notice("Got the Club Badge and 9 more Mystery Snacks!");
      await say("(Shelby winks at the camera. Only Toonvale folks can do that.)");
    },
    async clue(i) {
      const f = (S().tooClues = S().tooClues || {});
      if (f[i]) return;
      f[i] = true;
      await say(["(Sneaker prints in the mud. Size 9. Grey. Very sensible.)", "(A lantern in the bushes. A ghost lantern... with a battery pack. 'BATTERIES NOT INCLUDED.' They were included.)", "(An owl feather. An owl hoots at you from a branch: 'Not me.' Fair enough.)", "(A candy wrapper: 'REDACTOR RATION BAR. Flavor: Beige.')"][i]);
      await notice("Clues found: " + Object.keys(f).length + " of 4");
    },
    // ---------- TOO-M05 ----------
    async moss() {
      if (!TB.flag("TOO_M05_ON")) {
        TB.setFlag("TOO_M05_ON");
        await say("SHOPKEEPER MOSS", "Oh! A customer! Our first in weeks! Everyone's moved out. Because of the GHOSTS.");
        await say("SHOPKEEPER MOSS", "Spooky grey ghosts float out of the Manor every night going 'Woooo, no laughing!' Madame Mystery still lives up there. She says the ghosts aren't real. Brave lady.");
      } else await say("SHOPKEEPER MOSS", TB.flag("TOO_MANOR_SOLVED") ? "Folks are moving back! I sold a broom today! A whole broom!" : "Ghost repellent? It's just air freshener. It doesn't work. It smells nice, though.");
      await TB.shop(["toonink", "plainink", "kelpcan", "creampie", "bananapeel", "painttunnel", "giantmagnet", "anvil"]);
    },
    async mysteryHall() {
      if (TB.flag("TOO_M05_HALL")) {
        const n = [1, 2, 3].filter((k) => TB.flag("TOO_CLUE_" + k)).length;
        await say("MADAME MYSTERY", n < 3 ? "Clues, dearie: " + n + " of 3. The library, the kitchen and the portrait hall. Together, remember." : "The bookcase in the library, dearie. Up we go.");
        return;
      }
      TB.setFlag("TOO_M05_HALL");
      await TB.moment("SP-TOO-12");
      await say("(A grand old house. The door opens by itself with a long CREEEEEAK. A lady in a purple shawl and a crystal-ball necklace waits in the hall.)");
      TB.moment(null);
      await say("MADAME MYSTERY", "Welcome, dearie. The spirits told me you'd come. Also, I saw you walking up.");
      await say("MADAME MYSTERY", "I am Madame Mystery. I see all. I know all. I misplace my reading glasses often.");
      await say("MADAME MYSTERY", "These 'ghosts' are scaring my whole village away. But I've met real spirits, dearie. Real ones are polite. They knock. These ones? They hum. And wear sneakers.");
      await say("MADAME MYSTERY", "Let's split up and look for clues. ...No, wait. Splitting up is how they get you. Let's stick together and look for clues. The library, the kitchen and the portrait hall.");
    },
    async mclue(k) {
      if (TB.flag("TOO_CLUE_" + k)) return;
      if (k === 3) {
        if (!TB.flag("TOO_CLUE_1") || !TB.flag("TOO_CLUE_2")) { await say("(A painting of a dog. Its eyes are... following you? Madame Mystery whispers: 'Library and kitchen first, dearie. Save the creepy one for last.')"); return; }
        await say("(A painting whose eyes follow you. Behind them... a grunt holding the painting's eyes.)");
        await say("REDACTOR GRUNT (behind the painting)", "...Rats.");
        const team = [mon("Fledgedge", 60), mon("Snackpup", 60)];
        const r = await TB.battle({ bg: "grass", trainer: { name: "REDACTOR GRUNT", look: L.grunt, team, winLines: ["I was just holding the eyes! It's a very boring job!"], prize: 1400 } });
        if (r !== "win") { if (r === "lose") await K.lose("sm_eyes", team, "the painting grunt"); return; }
        TB.setFlag("TOO_CLUE_3");
        return this.unmask();
      }
      TB.setFlag("TOO_CLUE_" + k);
      await say(k === 1 ? "(Clue 1: a sneaker print in the dust. 'Size 9. Grey. Very sensible.')" : "(Clue 2: a bedsheet with a black bar printed on the corner. 'Official Redactor Ghost Costume. Machine wash cold.')");
      await notice("Manor clues: " + [1, 2, 3].filter((x) => TB.flag("TOO_CLUE_" + x)).length + " of 3");
    },
    async unmask() {
      await say("MADAME MYSTERY", "And now, the moment of truth. Let's see who our 'ghost' really is!");
      await say("(A ghost floats down the hall going 'Woooo.' She pulls the sheet off. Underneath: Redactor Grunt Doug, from Whistle Lane.)");
      await say("DOUG", "And I would've scared everyone off, too, if it weren't for you nosy Echoweavers! ...I've always wanted to say that.");
      await say("MADAME MYSTERY", "Why scare the village away, dearie?");
      await say("DOUG", "So nobody'd notice the secret passage! It runs from the Manor library all the way up to the Spire! The boss needed the village empty. And quiet. And not laughing. Especially not laughing.");
      await say("MADAME MYSTERY", "The Spire? Oh, no. Oh, dearie. That's where the Pen keeps the Laughter Taleshard. The library! The bookcase! Hurry!");
      TB.setFlag("TOO_DOUG");
      TB.save();
    },
    async spire() {
      if (TB.flag("TOO_MANOR_SOLVED")) return;
      await TB.moment("SP-TOO-13");
      await say("(A long spiral stair of ink-drawn steps, up and up into the clouds. The Inkwell Spire: a tower shaped like a fountain pen. At the top, a glowing crystal floats in a nib-shaped shrine, swirling with faint color, like a rainbow seen through fog.)");
      await say("(Coiled around the shrine is a great inkwell serpent with a pen nib for a head. INKARA. She looks pale and faded. Beside the tower, a perfectly blank white circle: the Erasure Crater.)");
      TB.moment(null);
      await say("(Admin Smudge stands in front of the Taleshard. His hand is on it.)");
      await say("ADMIN SMUDGE", "You're late. That's the problem with jokes. The timing is always off.");
      await say("ADMIN SMUDGE", "Look at her. The great Pen. No laughs left in the village, and she can barely lift her head.");
      const c = await choose(["Get away from her!", "Why are you doing this?"]);
      await say("ADMIN SMUDGE", c === 0 ? "I don't want HER. I want what she's guarding." : "You want my story? Fine. It's short. It's not funny.");
      await say("ADMIN SMUDGE", "I'm a mistake. Did you know that? A blot. A splat of ink the Pen dropped by accident. A good drawing gets its oopsies erased. But the Eraser was gone. So I stayed.");
      await say("ADMIN SMUDGE", "Everyone laughed when they saw me. 'Look, it's a smudge!' Ha. Ha. Ha. So I decided: if laughing is something you do TO someone, nobody should get to do it.");
      await say("ADMIN SMUDGE", "The Editor promised me a blank page. No mistakes. No laughing. Just... quiet.");
      const team = [mon("Pupyote", 60), mon("Fledgedge", 60), mon("Snackpup", 61), mon("Squeakit", 62)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "ADMIN SMUDGE", look: L.smudge, team, lastLine: "...Finish it.",
        winLines: ["...You hit hard. That doesn't change anything."], loseLines: ["As I expected."], prize: 4000 } });
      if (r === "lose") await TB.healParty();
      await say("(Smudge lifts the Taleshard. It goes completely grey in his hand. Not a speck of color.)");
      await say("ADMIN SMUDGE", "See? It doesn't glow for me. It never would.");
      await say("(He drops into a painted hole on the floor. FWOOMP. The hole fades away.)");
      await say("INKARA", "(a soft, scratchy sound, like a pen on paper)");
      await say("(Inkara draws a few shaky lines in the air. They form a picture: a big building with a film reel on top.)");
      await say("MADAME MYSTERY", "(puffing up the last stairs) Lightbox Studios. She's showing us where he went. The Grey Room is under it. It's where cancelled cartoons are kept. The ones no one ever got to finish.");
      await say("(Inkara's nib touches your hand. A key made of ink appears.)");
      TB.give("spirekey", 1); await notice("Got the Spire Key!");
      await say("MADAME MYSTERY", "The Spire Key. She trusts you, dearie. So do I. Lightbox Studios is past my village, east. Its back gate will know this key.");
      await say("MADAME MYSTERY", "And when you're ready... come to my Séance Parlor, through the portrait hall. The spirits say we have a battle to have.");
      TB.setFlag("TOO_MANOR_SOLVED");
      TB.save();
    },
    // the three secret passages (required for the Séance Seal)
    async passage(i, which) {
      if (!TB.flag("TOO_MANOR_SOLVED")) { await say(["A bookcase with three odd books on the bottom shelf.", "An old dumbwaiter with a rope.", "A family portrait. Its eyes are painted. Probably."][i]); return; }
      const f = (S().tooPassages = S().tooPassages || {});
      if (f[i]) { await say(["(The bookcase swings open onto a little reading nook. Cozy. Secret. Dusty.)", "(The dumbwaiter goes up to a tiny pantry full of very old cookies.)", "(The dog portrait swings open onto a closet full of tennis balls.)"][i]); return; }
      let ok = false;
      if (i === 0) {
        await say("(Three books stick out on the bottom shelf. A note on the shelf: 'The secret is in the title: a book that is ALSO a scare.')");
        ok = (await choose(["A Tale of Two Ghosts", "The Boo-k of Secrets", "Cooking With Ectoplasm"], "Pull which book?")) === 1;
      } else if (i === 1) {
        await say("(A sign over the dumbwaiter: 'Pull the rope as many times as a ghost has teeth.')");
        ok = (await choose(["Once", "Twice", "Not at all. Ghosts have no teeth."], "Pull the rope...")) === 2;
      } else {
        if (which !== 3 && which !== undefined) { await say("(You push on the portrait. Nothing. The painted eyes look a little smug.)"); return; }
        ok = true;
      }
      if (!ok) { await say("(CLICK. A trap door drops you into a laundry basket one floor down. You climb back up. Sheetsworth hands you a towel without a word.)"); return; }
      f[i] = true;
      await say(["(CLICK. The bookcase swings open onto a secret reading nook! On the chair: a stack of Toon Ink.)", "(The dumbwaiter rumbles up... with a tray of very old but somehow fresh cookies. And Ink.)", "(The dog portrait swings open! A closet of tennis balls... and a jar of Ink. Good dog.)"][i]);
      TB.give("toonink", 2);
      await notice("Secret passages: " + Object.keys(f).length + " of 3 (and 2 Toon Inks)");
    },
    checklistSeance() {
      return [
        { name: "The Spooky Secret", how: "Solve the Manor mystery and climb to the Inkwell Spire", now: TB.flag("TOO_MANOR_SOLVED") ? 1 : 0, need: 1 },
        { name: "Secret passages", how: "The library bookcase, the kitchen dumbwaiter, the portrait hall", now: Object.keys(S().tooPassages || {}).length, need: 3 },
        { name: "The Howling Lantern", how: "The Mystery Snack Club's case on Mistwood Lane", now: TB.flag("TOO_CASE_DONE") ? 1 : 0, need: 1 },
      ];
    },
    mysteryReady() { return this.checklistSeance().every(K.done); },
    async parlorGuard() {
      await say("THE BUTLER", "Madame sees only those the spirits have... vetted. The spirits' list, if you please:");
      for (const c of this.checklistSeance()) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
      await say("(Check it any time: Menu > Journal.)");
    },
    async mystery() {
      if (TB.flag("TOO_SEAL_4")) { await say("MADAME MYSTERY", "The spirits send their regards, dearie. And Sheetsworth sends a 'Boo.' A gentle one."); return; }
      if (!this.mysteryReady() || SEANCE.some((id) => !beat(id))) { await say("MADAME MYSTERY", "Not yet, dearie. The spirits say: soon. They're vague like that."); return; }
      await say("(A round table, a crystal ball, candles shaped like question marks. A tiny bedsheet ghost hides behind a curtain.)");
      await say("MADAME MYSTERY", "Come in, dearie. Meet Sheetsworth, butler of the Manor for two hundred years.");
      await say("SHEETSWORTH", "G-good evening. Might I take your coat? Or perhaps... b-b... b...");
      await say("MADAME MYSTERY", "He's trying to say 'Boo.' He's never managed it. He thinks it's rude.");
      await say("SHEETSWORTH", "It IS rather rude, madame.");
      await say("MADAME MYSTERY", "Watch our battle, Sheetsworth. A good scare is just a surprise with a smile on top. Now, dearie. The spirits say you will win. But the spirits have been wrong before. Once. In 1952.");
      const p = await choose(["Battle!", "Not yet."], "Battle Madame Mystery for the Séance Seal?");
      if (p !== 0) { await say("MADAME MYSTERY", "The candles will wait. They're patient. Mostly."); return; }
      await say("(The candles flicker. When they go out, you won't see what's coming.)");
      let dark = false;
      const team = [mon("Fledgedge", 61), mon("Lampkit", 61), mon("Snackpup", 62), mon("Scaryak", 63)];
      const r = await TB.battle({ bg: "grass", trainer: { name: "MADAME MYSTERY", look: L.mystery, team, lastLine: "The spirits say: now!",
        winLines: ["The spirits were right! Well done, dearie! Mark the calendar!"], loseLines: ["Hmm. The spirits say 'try again.' I agree with the spirits."], prize: 7000 },
        hud: () => (dark ? "THE CANDLES ARE OUT! (Your hits land softer in the dark)" : "The candles flicker..."),
        dmgMod: (B, me, d) => (me && dark ? d * 0.7 : d),
        onTurn: async (B) => {
          const was = dark;
          dark = B.turn % 3 === 0;
          if (dark && !was) await say("(WHOOSH. The candles go out! In the dark, you can't see where to aim.)");
          if (!dark && was) await say("(The candles flicker back on. Sheetsworth is holding the matches. He looks very proud.)");
        } });
      if (r !== "win") { if (r === "lose") await K.lose("too_mystery", team, "Madame Mystery"); return; }
      TB.setFlag("TOO_SEAL_4"); S().seals = (S().seals || 0) + 1;
      await say("(Suddenly Sheetsworth swoops out from behind the curtain, arms up.)");
      await say("SHEETSWORTH", "BOO!");
      await say("(You jump. {LEAD} jumps. Madame Mystery laughs so hard her crystal ball rolls off the table.)");
      await say("SHEETSWORTH", "Oh dear. Oh my. Was that... was that alright? I do apologize.");
      await say("MADAME MYSTERY", "Alright? It was PERFECT, Sheetsworth! Look, they're smiling!");
      await TB.moment("SP-TOO-14", "flash");
      await notice("Got the Séance Seal!");
      TB.moment(null);
      await say("MADAME MYSTERY", "Here, dearie. The Séance Seal. It lets your Echoes use Light in dark halls. That's all four Toonvale Seals. The Pen will be watching. And so will I.");
      await say("MADAME MYSTERY", "Now, Lightbox Studios. East of the village. The Grey Room. Go get our laughter back.");
      TB.save();
    },
    journalRows() {
      const rows = [];
      if (!TB.flag("TOO_SEAL_2")) return rows;
      if (!TB.flag("TOO_SEAL_3")) {
        rows.push({ label: "Captain Barnacle's Seal", sub: TB.flag("TOO_M04_ON") ? "Finish these, then the Arena crew, then the Captain" : "Take the WACKO Diving Bell down from Cliffhanger Gulch" });
        if (TB.flag("TOO_M04_ON")) rows.push(...K.rows(this.checklistBarn()));
        if (this.barnReady()) rows.push({ label: "○ The Old Shipwreck Arena", sub: "Deckhand Dory, Lifeguard Lulu and First Mate Finnegan, then Barnacle", right: BARN.filter(beat).length + " / 3" });
      } else rows.push({ label: "✓ Barnacle Seal", sub: "Earned from Captain Barnacle at the Old Shipwreck Arena", dim: true });
      if (TB.flag("TOO_SEAL_3")) {
        if (!TB.flag("TOO_SEAL_4")) {
          rows.push({ label: "Madame Mystery's Seal", sub: TB.flag("TOO_MANOR_SOLVED") ? "Finish these, then the haunted halls, then Madame Mystery" : "Surf north from Bubbleton to Mistwood Lane and Mistwhistle Village" });
          rows.push(...K.rows(this.checklistSeance()));
          if (this.mysteryReady()) rows.push({ label: "○ The haunted halls", sub: "Groundskeeper Grumble, Ghost-Hunter Gigi and The Butler, then Madame", right: SEANCE.filter(beat).length + " / 3" });
        } else rows.push({ label: "✓ Séance Seal", sub: "Earned from Madame Mystery in the Séance Parlor", dim: true });
      }
      if (TB.flag("TOO_DIME_ON") && !TB.flag("TOO_DIME_DONE")) rows.push({ label: "○ The Lucky Dime", sub: S().tooDime ? "Bring the dime back to Mr. Coinsworth (Bubbleton Bank)" : "The coin pile on Pineapple Reef. Bring a Giant Magnet" });
      return rows;
    },
  };
  TB.TOO_JOURNAL.push(() => TB.TOO3.journalRows());
})(window.TB);
