// Taleborn: Hollowmere part 1 (owner 2026-11-30: "Can we go ahead and just build the remainder of the game?").
// The Realm of every campfire story and every photo that was almost in focus. Fogbank Crossing and the Old
// Logging Road (arrival route), HOL-M01 "Nothing to See Here" with Marge and the Evidence Lens (the catching
// twist: wild cryptids are shadows until you get three good photos), Pinecrook (eleven buildings, four errands),
// Lamplight Lane (HOL-S03 the Lamplighter, HOL-M07 Lexa), Whispering Pines and the edge of Gloomwater Bog,
// HOL-C1 Ranger Hollis and the Trail Seal, and HOL-M02 "The Wall of Fame Is Gone" (Admin Shush, first battle).
// Story source: story/07_HOLLOWMERE.md (main missions, NPC lines, and "Realm layout" at the end).
// Levels: Hollowmere is built as the sixth Realm, so its teams continue Respawn Reach's ladder (Pacts were Lv 88):
// wild Echoes 85 to 90, Seal aces 89, 90, 91 and 92, Admin Shush's last ace 93, the Sovereigns 92 (Pacts 94).
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, T = 64;
  const say = TB.say, choose = TB.choose, notice = TB.notice;
  const S = () => TB.S;
  const K = TB.KIT("Hollowmere", { battleBg: "night", floor: "#c8a878", floor2: "#b89868", wall: "#efe2c8", carpet: "#8a3a2a" });
  const { mon, raw, G, rect, put, strs, beat, tr, room, door, out, inn, fadeTo } = K;
  const L = TB.LOOKS;
  Object.assign(L, {
    marge: { shirt: "#e8e0d0", apron: "#f4f4f4", hair: "#c8703a", hat: "#3a6a3a", pants: "#3a4a6a" },
    hollis: { shirt: "#7a3a2a", hair: "#d8d8d8", hat: "#8a6a3a", pants: "#4a5a3a" },
    ranger: { shirt: "#8a7a4a", hair: "#4a2a1a", hat: "#6a5a2a", pants: "#4a5a3a" },
    scout: { shirt: "#4a8a4a", hair: "#3a2a1a", hat: "#e8c040", pants: "#6a5a3a" },
    shush: { shirt: "#8a7a5a", hair: "#2a2a2a", hat: "#4a3a2a", pants: "#3a3a3a", glasses: true },
    hiker: { shirt: "#c84a2a", hair: "#6a4a2a", hat: "#3a5a8a", pants: "#4a4a3a" },
    logger: { shirt: "#c83a3a", hair: "#4a2a1a", beard: "#5a3a1a", pants: "#2a3a5a" },
    wick: { shirt: "#4a4a5a", hair: "#e0e0e0", hat: "#2a2a3a", pants: "#3a3a4a" },
    townie: { shirt: "#8a6a9a", hair: "#a87a4a", pants: "#4a4a5a" },
    deputy: { shirt: "#c8a860", hair: "#3a2a1a", hat: "#6a4a2a", pants: "#3a3a4a" },
  });

  // ---------- items ----------
  Object.assign(TB.ITEMS, {
    moonbloodink: { name: "Moonblood Ink", desc: "Dark red Ink brewed in Pinecrook. Much stronger on Hollowmere folk.", ink: 1.0, realmInk: "Hollowmere", price: 480 },
    evidencelens: { name: "Evidence Lens", desc: "Aunt Lou's old brass camera. Three good photos of a shadow and it has to admit it's real.", key: true, price: 0 },
    nightlantern: { name: "Night Lantern", desc: "Wick Penhallow's old lantern. It lights dark places, like Light.", key: true, price: 0 },
    hotcocoa: { name: "Hot Cocoa", desc: "A paper cup of cocoa from the Sighting Diner. Restores 120 HP.", heal: 120, price: 500 },
    huckpie: { name: "Huckleberry Pie", desc: "A slice of Marge's pie of the day. Restores 60 HP.", heal: 60, price: 250 },
    famouspie: { name: "Marge's Famous Pie", desc: "The whole pie. Restores all HP. Marge says it's 'medicinal.'", heal: 9999, price: 0 },
    baittin: { name: "Bait Tin", desc: "A tin of Gizzard's best worms, for a fisher on the Old Logging Road.", key: true, price: 0 },
    antennapart: { name: "Antenna Part", desc: "A bent piece of the Pinecrook radio antenna, found in the fog.", key: true, price: 0 },
    mothdust: { name: "Moth Dust", desc: "Soft silver dust. Mothlet-line Echoes love it. Restores 80 HP.", heal: 80, price: 0 },
  });

  // ---------- the Evidence Lens (the catching twist): three photos of a shadow, then it admits it's real ----------
  const CRYPTID_LINES = ["Footling", "Ripplet", "Mothlet", "Chupip", "Stitchit", "Hoofkit"];
  const isCryptid = (m) => { const c = TB.CREATURES[m.species]; return !!c && CRYPTID_LINES.indexOf(c.line) >= 0; };
  TB.HOL_LENS = function (o) {
    o = Object.assign({ name: "a shadow", need: 3, zone: 0.2, speed: 0.8 }, o || {});
    if (TB.DBG && TB.DBG.alwaysCatch) return Promise.resolve(true);
    return new Promise((resolve) => {
      let x = 0, dir = 1, shots = 0, misses = 0, done = false, msg = "", msgT = 0, sp = o.speed, zs = 0.25 + Math.random() * 0.5, sx = 0.5, sy = 0.5, tt = 0;
      const W = 1920, H = 1080;
      const LINES = ["\"Could be anything.\"", "\"Huh.\"", "\"IT'S REAL!\""];
      const scene = {
        full: true, modal: true,
        update(dt) { tt += dt; if (!done) { x += dir * sp * dt; if (x > 1) { x = 1; dir = -1; } if (x < 0) { x = 0; dir = 1; } sx = 0.5 + Math.sin(tt * 0.9) * 0.18; sy = 0.46 + Math.cos(tt * 1.3) * 0.08; } if (msgT > 0) msgT -= dt; },
        draw() {
          ctx.fillStyle = "#1a2228"; ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < 7; i++) { ctx.fillStyle = "rgba(220,230,235," + (0.06 + 0.03 * Math.sin(tt + i)) + ")"; ctx.beginPath(); ctx.ellipse((i * 330 + tt * 40) % (W + 400) - 200, 200 + i * 110, 380, 90, 0, 0, 7); ctx.fill(); }
          const inZone = x >= zs && x <= zs + o.zone, blur = inZone ? 2 : 18 + Math.abs(x - (zs + o.zone / 2)) * 60;
          ctx.save(); ctx.filter = "blur(" + Math.round(blur) + "px)";
          ctx.fillStyle = "#0a0a10"; ctx.beginPath(); ctx.ellipse(sx * W, sy * H, 130, 170, 0, 0, 7); ctx.fill();
          ctx.fillStyle = "#e8402a"; ctx.beginPath(); ctx.arc(sx * W - 40, sy * H - 60, 12, 0, 7); ctx.arc(sx * W + 40, sy * H - 60, 12, 0, 7); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = "#f4ecd8"; ctx.lineWidth = 6;
          for (const [cx, cy, a, b] of [[300, 160, 1, 1], [1620, 160, -1, 1], [300, 760, 1, -1], [1620, 760, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx, cy + b * 90); ctx.lineTo(cx, cy); ctx.lineTo(cx + a * 90, cy); ctx.stroke(); }
          TB.text("EVIDENCE LENS", W / 2, 70, 56, "#f4ecd8", "center", 900);
          TB.text(o.name, W / 2, 136, 34, "#c8d8e0", "center", 700);
          const bx = 460, bw = 1000, by = 860;
          TB.rr(bx, by, bw, 56, 10, "#2a3238", "#f4ecd8", 4);
          ctx.fillStyle = "#7ad0a0"; ctx.fillRect(bx + zs * bw, by + 4, o.zone * bw, 48);
          ctx.fillStyle = "#ffffff"; ctx.fillRect(bx + x * bw - 6, by - 18, 12, 92);
          for (let i = 0; i < o.need; i++) TB.rr(W / 2 - o.need * 60 + i * 120 + 15, 950, 90, 64, 8, i < shots ? "#f4ecd8" : "#3a4248", "#f4ecd8", 4);
          TB.text("Snap (OK) when it's in focus!", W / 2, 1030, 32, "#c8d8e0", "center", 700);
          if (msgT > 0) TB.text(msg, W / 2, 470, 76, "#ffd36a", "center", 900);
          TB.hits = [{ x: 0, y: 0, w: W, h: H, fn: () => scene.key("ok") }];
        },
        key(k) {
          if (k !== "ok" || done) return;
          if (x >= zs && x <= zs + o.zone) {
            shots++; msg = LINES[Math.min(2, shots - 1 + (3 - o.need))]; msgT = 0.8; sp *= 1.15; zs = 0.1 + Math.random() * (0.8 - o.zone);
            if (shots >= o.need) { done = true; setTimeout(() => { TB.pop(scene); TB.hits = []; resolve(true); }, 900); }
          } else if (misses < 1) { misses++; msg = "Blurry!"; msgT = 0.8; zs = 0.1 + Math.random() * (0.8 - o.zone); }
          else { done = true; msg = "It slipped into the fog..."; msgT = 1.2; setTimeout(() => { TB.pop(scene); TB.hits = []; resolve(false); }, 1200); }
        },
      };
      TB.push(scene);
    });
  };
  // a photo for the Wall of Fame (Pinecrook errand) and the Lorebook: once a line has three photos, two will do
  async function snap(m, label) {
    const c = TB.CREATURES[m.species], seen = S().holEvidence = S().holEvidence || {};
    const ok = await TB.HOL_LENS({ name: label || ("A blurry shadow" + (seen[c.line] ? " (you've seen this kind before)" : "")), need: seen[c.line] ? 2 : 3 });
    if (!ok) return false;
    if (!seen[c.line]) { seen[c.line] = true; S().holPhotos = (S().holPhotos || 0) + 1; }
    return true;
  }
  TB.HOL_SNAP = snap;
  const stolen = () => TB.flag("HOL_SHARD_STOLEN") && !TB.flag("HOL_SHARD");
  const prevHook = TB.wildHook;
  TB.wildHook = async function (m) {
    const map = TB.world.map;
    if (!map || map.realm !== "Hollowmere") return prevHook ? prevHook.apply(this, arguments) : null;
    if (!isCryptid(m)) return null;
    if (stolen() && Math.random() < 0.4) { await say(["(A flat white sketch sits in the grass. A label on it says: JUST A LOG.)", "(A blank outline flickers where something should be. Label: PROBABLY DUST.)", "(A paper cut-out of a shape. Label: BEAR. ...It doesn't look like a bear.)"][Math.floor(Math.random() * 3)]); return false; }
    if (!TB.flag("HOL_LENS")) { await say("(A blurry shadow rustles in the bracken... and is gone. No face, no name. You can't battle a rumor.)"); return false; }
    await say("(A blurry shadow, just past the trail. You raise the Evidence Lens...)");
    if (!(await snap(m))) { await say("(The shadow spooks and melts into the fog. It'll be back. They always come back.)"); return false; }
    await say("(Click! The shadow sharpens. It's a wild " + TB.CREATURES[m.species].name + "! It has to admit it's real now.)");
    return null;
  };

  // ---------- the Rift Gate gets a new stop ----------
  TB.RIFT_DEST.push({ name: "Hollowmere", map: "hol_road", x: 12, y: 31, ok: () => TB.flag("RES_SHARD") || TB.flag("HOL_ARRIVED") });

  // ---------- drawing ----------
  // drifting fog over a map; it thins while the Mystery Taleshard is stolen. dark: an unlit place (Light or the Night Lantern helps)
  TB.HOL_FOG = function (dense, dark) {
    return function (cx, cy, t) {
      const W = TB.W / TB.ZOOM, H = TB.H / TB.ZOOM;
      if (dark) {
        const lit = TB.flag("HOL_SEAL_3") || !!S().bag.nightlantern;
        const px = TB.world.px - cx + 32, py = TB.world.py - cy + 32;
        const g = ctx.createRadialGradient(px, py, lit ? 120 : 50, px, py, lit ? 420 : 170);
        g.addColorStop(0, "rgba(4,8,14,0)"); g.addColorStop(1, "rgba(4,8,14," + (lit ? 0.82 : 0.94) + ")");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        return;
      }
      if (TB.world.map && TB.world.map.night) { ctx.fillStyle = "rgba(14,18,46,0.32)"; ctx.fillRect(0, 0, W, H); }
      const a = (stolen() ? 0.04 : 0.11) * (dense || 1);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = "rgba(230,236,240," + a + ")";
        ctx.beginPath(); ctx.ellipse(((i * 420 - cx * 0.3 + t * 18 * (1 + i % 3)) % (W + 600) + W + 600) % (W + 600) - 300, (i * 197 - cy * 0.2) % H + 60, 360, 110, 0, 0, 7); ctx.fill();
      }
    };
  };
  function drawShelter(px, py, t) {
    TB.rr(px - 40, py - 70, 2 * T + 80, 22, 6, "#5a6a5a", "#2a2a2a", 4);
    TB.rr(px - 34, py - 50, 12, 110, 3, "#8a8a8a", "#2a2a2a", 3); TB.rr(px + 2 * T + 22, py - 50, 12, 110, 3, "#8a8a8a", "#2a2a2a", 3);
    const on = Math.floor(t * 1.7) % 5 !== 0;
    TB.rr(px + 8, py - 112, 2 * T - 16, 34, 6, "#1a1a1a", "#2a2a2a", 3);
    if (on) TB.text("RIFT GATE", px + T, py - 104, 18, "#ffd36a", "center", 900);
    const g = ctx.createRadialGradient(px + T, py, 8, px + T, py, 70);
    g.addColorStop(0, "rgba(200,220,255,0.7)"); g.addColorStop(1, "rgba(200,220,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + T, py, 60 + Math.sin(t * 2) * 5, 0, 7); ctx.fill();
  }
  function drawBus(px, py) {
    TB.rr(px, py - 20, 4 * T, 2 * T + 10, 18, "#e8c040", "#3a2a10", 5);
    for (let i = 0; i < 4; i++) TB.rr(px + 16 + i * 58, py, 44, 40, 6, "#ffe8a0", "#3a2a10", 3);
    ctx.fillStyle = "#2a2a2a"; ctx.beginPath(); ctx.arc(px + 50, py + 2 * T - 10, 18, 0, 7); ctx.arc(px + 4 * T - 50, py + 2 * T - 10, 18, 0, 7); ctx.fill();
  }
  function drawLamp(px, py, t, lit) {
    TB.rr(px + 28, py - 60, 8, 120, 2, "#2a2a2a", "#111", 2);
    TB.rr(px + 16, py - 84, 32, 30, 6, lit ? "#ffe08a" : "#1a1a1a", "#111", 3);
    if (lit) { const g = ctx.createRadialGradient(px + 32, py - 68, 4, px + 32, py - 68, 110); g.addColorStop(0, "rgba(255,224,138,0.55)"); g.addColorStop(1, "rgba(255,224,138,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + 32, py - 68, 110, 0, 7); ctx.fill(); }
  }
  function drawShadow(px, py, t) {
    ctx.save(); ctx.filter = "blur(5px)"; ctx.fillStyle = "rgba(10,10,16,0.75)";
    ctx.beginPath(); ctx.ellipse(px + 32, py + 30 + Math.sin(t * 2) * 3, 24, 30, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = "#e8402a"; ctx.fillRect(px + 22, py + 18, 5, 5); ctx.fillRect(px + 37, py + 18, 5, 5);
  }
  function drawPart(px, py, t) {
    const y = py + 30 + Math.sin(t * 3) * 3;
    ctx.strokeStyle = "#c8c8d0"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px + 14, y + 14); ctx.lineTo(px + 50, y - 10); ctx.moveTo(px + 32, y + 2); ctx.lineTo(px + 40, y + 18); ctx.stroke();
    if (Math.floor(t * 3) % 2) { ctx.fillStyle = "#fff"; ctx.fillRect(px + 48, y - 14, 5, 5); }
  }
  function drawCrates(px, py) { for (const [dx, dy] of [[0, 10], [36, 18], [14, -14]]) { TB.rr(px + dx, py + dy, 40, 36, 4, "#a8784a", "#3a2a10", 3); ctx.fillStyle = "#f4ecd8"; ctx.fillRect(px + dx + 8, py + dy + 8, 24, 16); } }
  const FOG = TB.HOL_FOG;
  const PINE = { grass: "#5a8a5a", grass2: "#4e7e50", path: "#a8906a", tall: "#3a6a3a", wall: "#6a5a4a", water: "#4a6a7a", battleBg: "night", realm: "Hollowmere" };

  // ======================================================================
  //  FOGBANK CROSSING and THE OLD LOGGING ROAD (arrival route)
  // ======================================================================
  const FISHERS = ["lr_fish1", "lr_fish2", "lr_fish3"];
  const ROAD = ["lr_kayla", "lr_brad", "lr_bev", "lr_noah"];
  const PINES = ["wp_dale", "wp_kevin", "wp_nell", "wp_milo"];
  const PARTS = [{ map: "hol_road", x: 20, y: 2 }, { map: "hol_road", x: 2, y: 20 }, { map: "hol_pines", x: 37, y: 19 }];
  const partObj = (i) => ({ x: PARTS[i].x, y: PARTS[i].y, cond: () => TB.flag("HOL_ANTENNA_ON") && !(S().holParts || {})[i], draw: (px, py, t) => drawPart(px, py, t), use: () => TB.HOL.part(i) });
  (function () {
    const W = 24, H = 36;
    const g = G(W, H, ".");
    rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#"); rect(g, 0, 0, W - 1, 0, "#");
    rect(g, 1, 16, W - 2, 17, "~");
    rect(g, 11, 0, 12, 32, "=");
    rect(g, 2, 22, 8, 27, '"'); rect(g, 15, 19, 21, 25, '"'); rect(g, 3, 8, 9, 13, '"'); rect(g, 14, 4, 20, 10, '"');
    for (const [x, y] of [[3, 2], [4, 2], [8, 1], [16, 13], [17, 13], [2, 18], [20, 27], [3, 29], [9, 19], [15, 2], [21, 14], [5, 15], [18, 28]]) put(g, x, y, "#");
    rect(g, 10, 33, 13, 33, "|"); rect(g, 2, 30, 5, 31, "|");
    put(g, 14, 31, "n");
    TB.MAPS.hol_road = Object.assign({}, PINE, {
      name: "The Old Logging Road", tiles: strs(g), overlay: FOG(1.2),
      encounters: { rate: 0.12, table: [["Mothlet", 85, 87, 4], ["Hoofkit", 85, 87, 4], ["Chupip", 85, 87, 3], ["Fawnling", 86, 87, 3], ["Ripplet", 85, 87, 2]] },
      buildings: [],
      signs: [{ x: 14, y: 31, text: ["RIFT GATE. NEXT BUS: EVENTUALLY. LAST BUS: ALSO EVENTUALLY.", "PINECROOK: up the Old Logging Road. Mind the bracken. Things live in it."] }],
      warps: [{ x: 11, y: 0, to: "hol_pinecrook", tx: 18, ty: 26, dir: "up" }, { x: 12, y: 0, to: "hol_pinecrook", tx: 19, ty: 26, dir: "up" }],
      objects: [
        { x: 11, y: 33, draw: (px, py, t) => drawShelter(px, py, t), use: () => TB.STORY.riftGate() }, { x: 12, y: 33, use: () => TB.STORY.riftGate() },
        { x: 2, y: 30, draw: (px, py) => drawBus(px, py), use: async () => { await say("(A yellow bus. Its tires are a little bit sunk into the moss. It hasn't moved in a long time.)"); } },
        partObj(0), partObj(1),
      ],
      npcs: [
        { id: "lr_gus", x: 7, y: 31, look: L.logger, dir: "left", talk: async () => {
          await say("BUS DRIVER GUS", "The bus never leaves. I keep the heater on anyway. Hop in and warm your Echoes up.");
          TB.healParty(); S().lastHeal = { map: "hol_road", x: 12, y: 31 };
          await say("(Your Echoes curl up on the warm bus seats. They're fully rested!)");
        } },
        { id: "lr_hiker", x: 9, y: 30, look: L.hiker, dir: "down", talk: async () => { await say("WAITING HIKER", "I've been waiting for the bus for three days. I don't think there is a bus. It's nice here, though."); } },
        { id: "lr_sales", x: 16, y: 31, look: L.townie, dir: "left", talk: async () => {
          await say("TRAVELING SALESMAN", "Fog repellent! Ten coins!");
          const p = await choose(["Buy one (10 coins)", "No thanks"]);
          if (p === 0 && S().coins >= 10) { S().coins -= 10; await say("TRAVELING SALESMAN", "...It's a fan. It's just a fan. No refunds. Enjoy the breeze."); }
          else await say("TRAVELING SALESMAN", "Your loss. The fog's winning, you know.");
        } },
        ...FISHERS.map((id, i) => ({ id, x: [3, 19, 7][i], y: [15, 15, 18][i], look: L.fisher, dir: i === 2 ? "up" : "down", talk: () => TB.HOL.fisher(i) })),
        tr({ id: "lr_kayla", x: 10, y: 24, look: L.challenger, dir: "right", trainer: { id: "lr_kayla", name: "CRYPTID HUNTER KAYLA", sight: 3, team: () => [mon("Mothlet", 86), raw("Chupip", 86), raw("Hoofkit", 87)],
          intro: ["Our eyes met! That's a sighting! And a battle!"], winLines: ["You're real! I've got proof! It's a picture of me losing!"], prize: 1700 } }),
        tr({ id: "lr_brad", x: 14, y: 20, look: L.scout, dir: "left", trainer: { id: "lr_brad", name: "SCOUT TROOP LEADER BRAD", sight: 3, team: () => [raw("Fawnling", 86), raw("Questlet", 86), raw("Antlerkin", 87)],
          intro: ["Scout motto: be prepared! I was prepared for a battle. I wasn't prepared to lose, though."], winLines: ["Badge earned: Losing Gracefully. I have three of those."], prize: 1700 } }),
        tr({ id: "lr_bev", x: 10, y: 10, look: L.granny, dir: "right", trainer: { id: "lr_bev", name: "BIRDWATCHER BEV", sight: 3, team: () => [raw("Glowmoth", 86), raw("Snallet", 86), raw("Doverling", 87)],
          intro: ["Shh! I'm watching a bird. It's watching me back. That's rude. Battle!"], winLines: ["Life list: one Echoweaver. Very rare. Very strong."], prize: 1750 } }),
        tr({ id: "lr_noah", x: 13, y: 6, look: L.hiker, dir: "left", trainer: { id: "lr_noah", name: "NIGHT HIKER NOAH", sight: 3, team: () => [raw("Wampkit", 86), raw("Lupling", 87), raw("Pinewing", 87)],
          intro: ["I only hike at night. Day hiking is for people who like seeing where they're going."], winLines: ["I didn't see that coming. I don't see anything coming. It's very dark."], prize: 1750 } }),
      ],
      onEnter: async () => {
        TB.banner(TB.world.py > 28 * T ? "Fogbank Crossing" : "The Old Logging Road");
        if (!TB.flag("HOL_ARRIVED")) await TB.HOL.arrive();
      },
    });
  })();

  // ======================================================================
  //  PINECROOK (eleven buildings)
  // ======================================================================
  const PB = {
    ranger: { x: 2, y: 2, w: 6, h: 4, roof: "#5a6a3a", wall: "#a8784a", label: "Ranger Station" },
    diner: { x: 9, y: 2, w: 6, h: 4, roof: "#c83a3a", wall: "#f4e8d0", label: "Sighting Diner" },
    inkbait: { x: 21, y: 2, w: 5, h: 4, roof: "#3a5a8a", wall: "#c8a878", label: "Gizzard's Ink & Bait" },
    inn: { x: 27, y: 2, w: 5, h: 4, roof: "#8a3a2a", wall: "#b88a5a", label: "Snug Bear Inn" },
    store: { x: 33, y: 2, w: 4, h: 4, roof: "#6a4a2a", wall: "#d8c0a0", label: "General Store" },
    cabinA: { x: 3, y: 8, w: 4, h: 3, roof: "#4a3a2a", wall: "#a8784a", label: "Log Cabin" },
    radio: { x: 9, y: 7, w: 5, h: 4, roof: "#2a2a3a", wall: "#c8c0b0", label: "Radio KFOG" },
    post: { x: 22, y: 8, w: 5, h: 4, roof: "#3a6a8a", wall: "#e8e0d0", label: "Post Office" },
    cabinB: { x: 29, y: 8, w: 4, h: 3, roof: "#5a3a2a", wall: "#b8885a", label: "Log Cabin" },
    hall: { x: 4, y: 16, w: 7, h: 5, roof: "#5a4a3a", wall: "#c8b090", label: "Town Hall" },
    lumber: { x: 23, y: 16, w: 8, h: 5, roof: "#7a5a3a", wall: "#a88a6a", label: "Lumberyard" },
  };
  (function () {
    const W = 38, H = 28;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 13, W - 1, 14, "="); rect(g, 18, 0, 19, H - 1, "=");
    for (const [x, y] of [[15, 9], [34, 11], [2, 24], [33, 24], [14, 22], [27, 24], [8, 25], [36, 20]]) put(g, x, y, "#");
    rect(g, 30, 23, 34, 25, '"');
    put(g, 12, 19, "n"); put(g, 16, 12, "n");
    const B = PB;
    TB.MAPS.hol_pinecrook = Object.assign({}, PINE, {
      name: "Pinecrook", tiles: strs(g), overlay: FOG(0.8),
      buildings: [door(B.ranger, "hol_ranger", { x: 6, y: 8 }), door(B.diner, "hol_diner"), door(B.inkbait, "hol_inkbait"), door(B.inn, "hol_inn"), door(B.store, "hol_store"),
        door(B.cabinA, "hol_cabina", { x: 4, y: 5 }), door(B.radio, "hol_radio"), door(B.post, "hol_post"), door(B.cabinB, "hol_cabinb", { x: 4, y: 5 }), door(B.hall, "hol_hall"), door(B.lumber, "hol_lumber", { x: 6, y: 7 })],
      signs: [
        { x: 16, y: 12, text: ["PINECROOK. NORTH: Lamplight Lane. EAST: Whispering Pines, then Morrowby on the loch. SOUTH: the Old Logging Road and Fogbank Crossing."] },
      ],
      warps: [
        { x: 18, y: H - 1, to: "hol_road", tx: 11, ty: 1, dir: "down" }, { x: 19, y: H - 1, to: "hol_road", tx: 12, ty: 1, dir: "down" },
        { x: 18, y: 0, to: "hol_lane", tx: 14, ty: 8, dir: "up" }, { x: 19, y: 0, to: "hol_lane", tx: 15, ty: 8, dir: "up" },
        { x: W - 1, y: 13, to: "hol_pines", tx: 1, ty: 9, dir: "right" }, { x: W - 1, y: 14, to: "hol_pines", tx: 1, ty: 10, dir: "right" },
      ],
      objects: [
        { x: 12, y: 19, use: async () => {
          if (!TB.flag("HOL_M01_DONE")) await say("(The town hall sign. Fresh black paint over it: PINECROOK: 0.)");
          else await say("(PINECROOK: " + (313 + (S().holPhotos || 0)) + " SIGHTINGS AND COUNTING. Underneath, in Marge's handwriting: '313th: an Echoweaver, in the fog.')");
        } },
      ],
      npcs: [
        { id: "pc_ray", x: 20, y: 16, look: L.deputy, dir: "left", talk: async () => {
          if (stolen()) { await say("DEPUTY RAY", "That big shape in the woods? Just a log. Always was a log. ...Huh. Why'd I say it like that?"); return; }
          await say("DEPUTY RAY", "I've never seen a cryptid. Not once. I think they avoid me. I'm very loud.");
        } },
        { id: "pc_gladys", x: 15, y: 15, look: L.granny, dir: "down", talk: async () => {
          await say("GOSSIP GLADYS", TB.flag("HOL_SEAL_3") ? "Did you hear? I'M sitting in one of the Countess's forty chairs now. Tuesdays. Lovely soup." : "Did you hear? The Countess up in Gravenhollow has forty chairs. FORTY. Who's sitting in them? Nobody knows!");
        } },
        { id: "pc_hank", x: 8, y: 12, look: L.elder, dir: "down", talk: async () => {
          await say("OLD HANK", "Wild critters here show up as shadows. Walk slow, snap steady. Three times.");
          await say("OLD HANK", "And a critter you've snapped before? Two photos'll do. They know you're onto 'em.");
        } },
        { id: "pc_tilly", x: 6, y: 12, look: L.scout, dir: "down", cond: () => TB.flag("HOL_SCOUT_0"), talk: async () => { await say("SCOUT TILLY", "Forty-one owls. I'm sticking with it. The red-eyed one counts."); } },
        { id: "pc_marge", x: 15, y: 6, look: L.marge, dir: "down", cond: () => !TB.flag("HOL_M01_DONE"), talk: async () => { await say("MARGE", "Come on in, hon. Diner's right here. I owe you pie."); } },
      ],
      onEnter: async () => {
        TB.banner("Pinecrook");
        if (TB.flag("HOL_ARRIVED") && !TB.flag("HOL_M01_DONE")) await TB.HOL.m01town();
        else if (TB.flag("HOL_SEAL_1") && !TB.flag("HOL_M02_START")) await TB.HOL.m02start();
      },
    });
  })();
  const px = (b) => out(b, "hol_pinecrook");
  inn("hol_inn", "Snug Bear Inn", L.nurse, "INNKEEPER BEA", ["Rest up, sweetie. The bear on the sign is a real bear. He sleeps in room four."], px(PB.inn), "inn");
  inn("hol_inkbait", "Gizzard's Ink & Bait", L.shop, "GIZZARD", ["Ink on the left, worms on the right. Don't mix 'em up. Again."], px(PB.inkbait), "shop",
    ["moonbloodink", "fineink", "plainink", "huckpie", "hotcocoa", "tonic"]);
  TB.MAPS.hol_inkbait.npcs.push({ id: "pc_gizzard2", x: 8, y: 4, look: L.fisher, dir: "left", talk: () => TB.HOL.gizzard() });
  inn("hol_store", "Pinecrook General Store", L.shop, "STOREKEEPER ETTA", ["Flashlights are sold out. Some fella in a trench coat bought all of them. Nine at once!"], px(PB.store), "shop",
    ["hotcocoa", "huckpie", "tonic", "plainink"]);
  room("hol_ranger", { name: "Ranger Station", w: 13, h: 10, exit: px(PB.ranger), floor: "#b89868", carpet: "#5a6a3a",
    build: (g) => { rect(g, 1, 1, 4, 1, "K"); rect(g, 8, 1, 11, 1, "K"); rect(g, 1, 2, 5, 7, "K"); rect(g, 7, 2, 11, 7, "K"); for (const y of [3, 5, 7]) put(g, 7, y, "F"); },
    extra: { npcs: [
      { id: "pc_hollis", x: 6, y: 1, look: L.hollis, dir: "down", talk: () => TB.HOL.hollis() },
      ...[["pc_mae", "TRAIL CAPTAIN MAE", 3], ["pc_oakley", "JUNIOR RANGER OAKLEY", 5], ["pc_pip", "JUNIOR RANGER PIP", 7]].map(([id, name, y], i) => gauntlet({ id, x: 6, y, look: i === 0 ? L.hollis : L.ranger, dir: "down",
        trainer: { id, name, sight: 0, team: () => [[raw("Wanderko", 86), raw("Antlerkin", 86), raw("Grovestag", 87)], [raw("Hodlet", 85), raw("Jackhorn", 86), raw("Spikegrin", 86)], [raw("Fawnling", 85), raw("Questlet", 85), raw("Antlerkin", 86)]][i],
          intro: [["Pip, junior ranger, first class! Well, first week.", "Hollis says I have to test you. I've never tested anybody. Ready?"], ["Oakley. Junior ranger. I can whittle a whistle out of anything. Even this battle.", ""], ["Trail Captain Mae. I've walked every path in these pines twice. Once backwards.", "Hollis is up there. Get past me first."]][2 - i].filter(Boolean),
          winLines: [["Okay! You pass! I think! I'll ask Hollis what passing means."], ["You whittled me down. Ha. Sorry. Ranger joke."], ["Bend, don't break. You did both. Go on up."]][2 - i], prize: 2600 } }, () => TB.HOL.trailReady())),
    ] } });
  room("hol_diner", { name: "Sighting Diner", w: 13, h: 9, exit: px(PB.diner), floor: "#e8d8c0", carpet: "#c83a3a",
    build: (g) => { rect(g, 1, 2, 5, 2, "T"); rect(g, 8, 4, 11, 4, "T"); put(g, 2, 5, "T"); put(g, 10, 6, "T"); },
    extra: {
      objects: [{ x: 6, y: 0, use: () => TB.HOL.wall() }, { x: 7, y: 0, use: () => TB.HOL.wall() }],
      npcs: [
        { id: "pc_marge2", x: 3, y: 1, look: L.marge, dir: "down", cond: () => TB.flag("HOL_M01_DONE"), talk: () => TB.HOL.marge() },
        tr({ id: "pc_dottie", x: 9, y: 3, look: L.chef, dir: "down", trainer: { id: "pc_dottie", name: "WAITRESS DOTTIE", sight: 0, team: () => [raw("Dishlet", 86), raw("Crumbkin", 86), raw("Glowmoth", 87)],
          intro: ["More coffee? No? Battle, then. That's the other thing we serve."], winLines: ["Tip's on the table, hon. It's your prize money."], prize: 1800, after: ["Pie of the day is huckleberry. Sighting of the day is you, hon."] } }),
      ],
    } });
  room("hol_cabina", { name: "Log Cabin", w: 9, h: 7, exit: px(PB.cabinA), carpet: "#7a5a3a", build: (g) => { put(g, 1, 1, "B"); rect(g, 5, 1, 7, 1, "K"); },
    extra: { npcs: [tr({ id: "pc_skip", x: 4, y: 3, look: L.kid, dir: "down", trainer: { id: "pc_skip", name: "KID SKIP", sight: 0, team: () => [raw("Wampkit", 86), raw("Leafpup", 86), raw("Footling", 87)],
      intro: ["I saw the Hollow Ape! It was huge! It was THIS big!", "(He holds his hands about a foot apart.)"], winLines: ["You're bigger than the Hollow Ape. In battle-size."], prize: 1700 } })] } });
  room("hol_cabinb", { name: "Log Cabin", w: 9, h: 7, exit: px(PB.cabinB), carpet: "#5a7a8a", build: (g) => { put(g, 7, 1, "B"); rect(g, 1, 1, 3, 1, "K"); },
    extra: { npcs: [tr({ id: "pc_june", x: 4, y: 3, look: L.schoolkid, dir: "down", trainer: { id: "pc_june", name: "KID JUNE", sight: 0, team: () => [raw("Lupling", 86), raw("Cadepup", 87)],
      intro: ["I have a photo of a monster. (It's a photo of her dog.) He's a monster at bath time. Battle!"], winLines: ["My dog says good game. He says it with his tail."], prize: 1700 } })] } });
  room("hol_radio", { name: "Radio KFOG", w: 11, h: 8, exit: px(PB.radio), floor: "#c8c0b0", carpet: "#2a2a3a", build: (g) => { rect(g, 2, 1, 8, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [
      { id: "pc_dj", x: 5, y: 2, look: L.challenger2, dir: "down", talk: () => TB.HOL.dj() },
      tr({ id: "pc_djbattle", x: 8, y: 4, look: L.challenger3, dir: "left", trainer: { id: "pc_djbattle", name: "RADIO DJ FOGGY FRAN", sight: 0, team: () => [raw("Rumblet", 86), raw("Sparkcroak", 87), raw("Stitchit", 87)],
        intro: ["You're live on KFOG! Say hi to Pinecrook! Now battle me, on air!"], winLines: ["And that's a loss for Foggy Fran! Stay tuned for more losing!"], prize: 1800 } }),
    ] } });
  room("hol_post", { name: "Post Office", exit: px(PB.post), floor: "#e8e0d0", carpet: "#3a6a8a", build: (g) => { rect(g, 1, 1, 9, 1, "K"); rect(g, 3, 3, 7, 3, "T"); },
    extra: { npcs: [{ id: "pc_postie", x: 5, y: 2, look: L.townie, dir: "down", talk: () => TB.HOL.mail() }] } });
  room("hol_hall", { name: "Pinecrook Town Hall", w: 13, h: 8, exit: px(PB.hall), floor: "#c8b090", carpet: "#5a4a3a", build: (g) => { rect(g, 2, 1, 10, 1, "K"); rect(g, 4, 3, 8, 3, "T"); },
    extra: { npcs: [{ id: "pc_mayor", x: 6, y: 2, look: L.elder, dir: "down", talk: async () => {
      await say("MAYOR PRUITT", TB.flag("HOL_M01_DONE") ? "Three hundred and thirteen sightings! We've never been so proud. We counted you. Hope you don't mind." : "Those grey hoodies are painting our sign! I'd stop them, but I'm the mayor. I mostly cut ribbons.");
      if (stolen()) await say("MAYOR PRUITT", "...Though lately I wonder if there were ever any sightings at all. Probably bears. Hm. That's sad, isn't it?");
    } }] } });
  room("hol_lumber", { name: "Lumberyard", w: 13, h: 9, exit: px(PB.lumber), floor: "#b89868", carpet: "#7a5a3a", build: (g) => { rect(g, 1, 1, 4, 2, "m"); rect(g, 8, 1, 11, 2, "m"); },
    extra: { npcs: [tr({ id: "pc_foreman", x: 6, y: 4, look: L.logger, dir: "down", trainer: { id: "pc_foreman", name: "LUMBERYARD FOREMAN OLE", sight: 0, team: () => [raw("Hodlet", 86), raw("Lurktrunk", 87), raw("Barkpeek", 87)],
      intro: ["Where'd my Lurktrunk go? It's behind me, isn't it. It's always behind me. Battle!"], winLines: ["Timber! That was me. I fell over."], prize: 1800 } })] } });

  // ======================================================================
  //  LAMPLIGHT LANE (night)
  // ======================================================================
  const LAMPS = [[3, 3], [7, 3], [11, 3], [18, 3], [22, 3], [26, 3], [27, 6]];
  (function () {
    const W = 30, H = 10;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 4, W - 2, 5, "="); rect(g, 14, 0, 15, H - 1, "=");
    for (const [x, y] of LAMPS) put(g, x, y, "L");
    for (const [x, y] of [[2, 7], [9, 7], [21, 7], [25, 1], [5, 1]]) put(g, x, y, "#");
    TB.MAPS.hol_lane = Object.assign({}, PINE, {
      name: "Lamplight Lane", night: true, tiles: strs(g), overlay: FOG(1),
      encounters: null, buildings: [], signs: [],
      warps: [
        { x: 14, y: H - 1, to: "hol_pinecrook", tx: 18, ty: 1, dir: "down" }, { x: 15, y: H - 1, to: "hol_pinecrook", tx: 19, ty: 1, dir: "down" },
        { x: 14, y: 0, to: "hol_barrows", tx: 10, ty: 16, dir: "up", cond: () => TB.flag("HOL_SEAL_4"), blockedText: ["(The north trail climbs toward Barrow's Rest and Frostpeak. It's a cliff of wet rock. With the Spark Seal you could Climb it.)"] },
        { x: 15, y: 0, to: "hol_barrows", tx: 11, ty: 16, dir: "up", cond: () => TB.flag("HOL_SEAL_4"), blockedText: ["(The north trail climbs toward Barrow's Rest and Frostpeak. It's a cliff of wet rock. With the Spark Seal you could Climb it.)"] },
      ],
      objects: LAMPS.map(([x, y], i) => ({ x, y, draw: (px, py, t) => drawLamp(px, py, t, (S().holLamps || {})[i] || TB.flag("HOL_S03_DONE")), use: () => TB.HOL.lamp(i) })),
      npcs: [
        { id: "ll_wick", x: 2, y: 5, look: L.wick, dir: "right", talk: () => TB.HOL.wick() },
        tr({ id: "ll_grunt", x: 26, y: 4, look: L.grunt, dir: "up", cond: () => TB.flag("HOL_WICK_ON"), trainer: { id: "ll_grunt", name: "REDACTOR GRUNT N", sight: 0, team: () => [raw("Glowmoth", 87), raw("Boltneck", 87)],
          intro: ["This lamp is too atmospheric. I'm making it a regular bulb."], winLines: ["Fine. It's atmospheric. Atmosphere wins."], prize: 1900 } }),
        { id: "ll_lexa", x: 27, y: 5, look: L.lexa || L.sage, dir: "left", cond: () => TB.flag("HOL_SEAL_2") && !TB.flag("HOL_LEXA_SEEN"), talk: () => TB.HOL.lexa() },
      ],
      onEnter: async () => {
        TB.banner("Lamplight Lane");
        if (TB.flag("HOL_SEAL_2") && !TB.flag("HOL_LEXA_SEEN")) await TB.HOL.lexa();
      },
    });
  })();

  // ======================================================================
  //  WHISPERING PINES and the edge of GLOOMWATER BOG
  // ======================================================================
  (function () {
    const W = 40, H = 22;
    const g = G(W, H, ".");
    rect(g, 0, 0, W - 1, 0, "#"); rect(g, 0, 0, 0, H - 1, "#"); rect(g, W - 1, 0, W - 1, H - 1, "#"); rect(g, 0, H - 1, W - 1, H - 1, "#");
    rect(g, 1, 9, W - 1, 10, "=");
    rect(g, 3, 2, 9, 6, '"'); rect(g, 13, 12, 20, 15, '"'); rect(g, 22, 2, 28, 6, '"'); rect(g, 27, 13, 34, 17, '"');
    rect(g, 3, 15, 13, 20, "~");
    // the clearing up north-east: one way in, past a big pine wall
    rect(g, 28, 1, 28, 6, "#"); rect(g, 29, 6, 32, 6, "#"); rect(g, 34, 6, 38, 6, "#");
    for (const [x, y] of [[8, 4], [11, 3], [16, 5], [19, 2], [24, 12], [21, 17], [10, 12], [36, 12], [2, 12], [17, 19], [31, 19], [25, 14]]) put(g, x, y, "#");
    put(g, 25, 14, "|"); put(g, 33, 3, "n");
    TB.MAPS.hol_pines = Object.assign({}, PINE, {
      name: "Whispering Pines", tiles: strs(g), overlay: FOG(1.3),
      encounters: { rate: 0.12, table: [["Mothlet", 86, 88, 4], ["Hoofkit", 86, 88, 3], ["Chupip", 86, 88, 3], ["Fawnling", 86, 88, 3], ["Questlet", 86, 88, 2], ["Antlerhop", 87, 88, 1]] },
      buildings: [],
      signs: [{ x: 33, y: 3, text: ["THIS TREE IS NOT HAUNTED. THE TREE NEXT TO IT IS ALSO NOT HAUNTED."] }],
      warps: [
        { x: 0, y: 9, to: "hol_pinecrook", tx: 36, ty: 13, dir: "left" }, { x: 0, y: 10, to: "hol_pinecrook", tx: 36, ty: 14, dir: "left" },
        { x: W - 1, y: 9, to: "hol_morrowby", tx: 1, ty: 14, dir: "right", cond: () => TB.flag("HOL_M02_DONE"), blockedText: ["DEPUTY RAY (calling from behind you): Road to Morrowby's closed, kid! Not till we sort out those grey hoodies!"] },
        { x: W - 1, y: 10, to: "hol_morrowby", tx: 1, ty: 15, dir: "right", cond: () => TB.flag("HOL_M02_DONE"), blockedText: ["DEPUTY RAY (calling from behind you): Road to Morrowby's closed, kid! Not till we sort out those grey hoodies!"] },
      ],
      objects: [
        { x: 8, y: 4, use: () => TB.HOL.scout(0) },
        { x: 25, y: 14, use: () => TB.HOL.scout(1) },
        { x: 35, y: 2, cond: () => TB.flag("HOL_M02_START") && !TB.flag("HOL_M02_DONE"), draw: (px, py) => drawCrates(px, py), use: async () => { await say("(Crates of photos. Blurry. Blurry. A thumb. These are Marge's!)"); } },
        { x: 25, y: 13, cond: () => TB.flag("HOL_SCOUTS_ON") && !TB.flag("HOL_SCOUT_1"), draw: (px, py, t) => drawShadow(px, py, t) },
        partObj(2),
      ],
      npcs: [
        { id: "wp_ros", x: 14, y: 17, look: L.scout, dir: "left", cond: () => TB.flag("HOL_SCOUTS_ON") && !TB.flag("HOL_SCOUT_2"), talk: () => TB.HOL.scout(2) },
        { id: "wp_ezra", x: 24, y: 19, look: L.farmer, dir: "down", talk: async () => {
          await say("FARMER EZRA COYLE", "It's not a problem, exactly. Something's been sneaking into my goat pen at night. Sips their water. Leaves the goats real confused.");
          await say("FARMER EZRA COYLE", "Probably a Chupip. Thirsty, is all. I'll put out a second trough. Not a problem. Exactly.");
        } },
        tr({ id: "wp_dale", x: 12, y: 7, look: L.hiker, dir: "down", trainer: { id: "wp_dale", name: "HIKER DALE", sight: 2, team: () => [raw("Fawnling", 87), raw("Wanderko", 87), raw("Antlerkin", 88)],
          intro: ["I've hiked these woods for twenty years! I've seen... trees! So many trees!"], winLines: ["You've got trail legs, kid. I've got trail blisters."], prize: 1800 } }),
        tr({ id: "wp_kevin", x: 30, y: 12, look: L.kid, dir: "left", trainer: { id: "wp_kevin", name: "CRYPTO-KID KEVIN", sight: 3, team: () => [raw("Glowmoth", 87), raw("Spinechupa", 87), raw("Pinewing", 88)],
          intro: ["My Lorebook has ninety blurry photos! I'm basically an expert!"], winLines: ["Okay, ninety blurry photos and one clear loss."], prize: 1800 } }),
        tr({ id: "wp_nell", x: 15, y: 16, look: L.fisher, dir: "left", trainer: { id: "wp_nell", name: "BOG FISHER NELL", sight: 2, team: () => [raw("Lochling", 87), raw("Bubblebod", 87), raw("Reedbellow", 88)],
          intro: ["Shh! You'll scare the frogs! ...You scared the frogs. Battle me."], winLines: ["The frogs are laughing at me. I can tell."], prize: 1800 } }),
        tr({ id: "wp_milo", x: 34, y: 8, look: L.challenger2, dir: "down", trainer: { id: "wp_milo", name: "CROW-COUNTER MILO", sight: 2, team: () => [raw("Pestlet", 87), raw("Hollerpaw", 88), raw("Hexbeak", 88)],
          intro: ["Forty-one crows. Forty-two. You. Battle, crow."], winLines: ["I'm counting you as a crow. A winning crow."], prize: 1850 } }),
        Object.assign(tr({ id: "wp_gruntc", x: 33, y: 6, look: L.grunt, dir: "down", cond: () => TB.flag("HOL_M02_START"), trainer: { id: "wp_gruntc", name: "REDACTOR GRUNT C", sight: 1, team: () => [raw("Glowmoth", 87), raw("Spinechupa", 88)],
          intro: ["Hey! This trail is closed. For, uh, being boring. Extremely boring trail."], winLines: ["Okay, fine, it's a fun trail. Don't tell the Admin I said that."], prize: 2000 } }),
        { y: () => (beat("wp_gruntc") ? 7 : 6) }),
        { id: "wp_shush", x: 34, y: 2, look: L.shush, dir: "left", cond: () => TB.flag("HOL_M02_START") && !TB.flag("HOL_M02_DONE"), talk: () => TB.HOL.m02() },
      ],
      onEnter: async () => { TB.banner("Whispering Pines"); },
    });
  })();

  // a gauntlet trainer: stands in the corridor, only battles once the Master's list is done, steps aside (right) when beaten
  function gauntlet(o, ready) {
    const n = tr(o);
    n.x = () => (beat(o.trainer.id) ? o.x + 1 : o.x);
    n.talk = async (me) => {
      if (!beat(o.trainer.id) && !ready()) { await say(o.trainer.name, "Not yet! The boss has a list. Finish it first. (Menu > Journal shows what's left.)"); return; }
      return TB.trainerChallenge(me, false);
    };
    return n;
  }
  TB.HOL_GAUNTLET = gauntlet;

  // ======================================================================
  //  THE STORY
  // ======================================================================
  const marge = (t) => say("MARGE", t);
  const hollis = (t) => say("HOLLIS", t);
  const shush = (t) => say("SHUSH", t);
  TB.HOL = {
    async arrive() {
      TB.setFlag("HOL_ARRIVED");
      await TB.moment("SP-HOL-01");
      await say("(Fog. A lonely bus shelter. A sign flickers: RIFT GATE. NEXT BUS: EVENTUALLY.)");
      await say("(Something big crunches through the pines... and stops. Silence.)");
      TB.moment(null);
      await say("(A woman in a diner apron and a hunting cap pops up from behind the shelter, holding a camera.)");
      await marge("Shh! Don't. Move. A. Muscle.");
      await marge("...Aaand it's gone. Every time! Every single time!");
      await marge("Oh, hi, hon. Marge Pickett. I run the Sighting Diner in Pinecrook.");
      await marge("You just walked out of the fog like a cryptid yourself. Nearly took your picture.");
      await marge("You've been to other Realms? Then you've seen weird, hon. This is a different weird. A cozy weird. With pie.");
      await marge("Pinecrook's up the Old Logging Road. Mind the bracken. Things live in it. Shy things.");
      await marge("Meet me at the town hall. And don't step on anything that steps back.");
      await say("(Marge jogs off up the road into the fog, camera first.)");
      TB.save();
    },
    async m01town() {
      await TB.moment("SP-HOL-02");
      await say("(Log cabins. Porch lights. A big wooden sign at the town hall.)");
      await say("(Two Redactor grunts in grey hoodies are painting over it with Blackout Ink. The sign used to say PINECROOK: 312 SIGHTINGS AND COUNTING. Now it says PINECROOK: 0.)");
      TB.moment(null);
      await say("GRUNT A", "Nothing to see here. Move along.");
      await say("GRUNT B", "Officially, there have never been any sightings. Of anything. Ever.");
      await marge("Never been any...! I saw the Hollow Ape three times last Tuesday!");
      await say("GRUNT A", "That was a bear.");
      await marge("It waved at me!");
      await say("GRUNT B", "Friendly bear.");
      const p = await choose(["Put that sign back!", "Who are you?"]);
      if (p === 0) await say("GRUNT A", "Can't put back what never existed. That's, uh, policy.");
      else { await say("GRUNT B", "Nobody. We're redacted. You didn't see us."); await say("(He is standing in plain sight.)"); }
      let r = await TB.battle({ trainer: { name: "REDACTOR GRUNT A", look: L.grunt, team: [raw("Chupip", 86), raw("Mothlet", 86)], winLines: ["Ugh. This will not appear in my report."], prize: 1800 } });
      if (r === "win") r = await TB.battle({ trainer: { name: "REDACTOR GRUNT B", look: L.grunt, team: [raw("Stitchit", 86), raw("Boltneck", 87)], winLines: ["Retreat! Retreat quietly! Like we were never here!"], prize: 1800 } });
      if (r !== "win") { if (r === "lose") await TB.whiteout(); return; }
      await say("(The grunts scurry off into the fog. One drops a flyer: OPERATION DAYLIGHT: Everything explained by morning.)");
      await marge("Operation Daylight? What on earth...");
      await marge("Well. You handled that like a pro, hon. Come inside. I owe you pie.");
      await fadeTo("hol_diner", 6, 4, "up");
      await TB.moment("SP-HOL-03");
      await say("(The Sighting Diner. Every wall is covered in framed photos: blurry shapes, smudges, one thumb.)");
      TB.moment(null);
      await marge("This is the Wall of Fame. Every sighting in Pinecrook since my granny's day.");
      await marge("That one's the Hollow Ape. That one's the Loch Lady. That one is my thumb.");
      await marge("Still counts. My thumb was THERE.");
      await marge("Now listen, Echoweaver. Here's how Hollowmere works. Our cryptids are shy.");
      await marge("In the wild they look like blurry shadows. No face, no name. You can't battle a shadow. You can't Inscribe a rumor.");
      await marge("You need evidence. Three good photos. Then it has to admit it's real.");
      await say("(She takes an old brass camera off a hook behind the counter.)");
      await marge("This was my Aunt Lou's. The Evidence Lens. She retired to Frostpeak with her snowshoes. She'd want it out there, snapping shadows.");
      TB.give("evidencelens", 1); TB.setFlag("HOL_LENS");
      await notice("Got the Evidence Lens!");
      await marge("See a shadow? Line it up and snap when it's in focus. Wiggly ones take patience.");
      await marge("One photo: 'Could be anything.' Two photos: 'Huh.' Three: 'IT'S REAL!'");
      await marge("Then the shadow turns into the real Echo, and you can battle it and Ink it. Scare it off before the third? Start over. Them's the rules.");
      await marge("Out back there's a Mothlet that hangs around my porch light. Practice on her.");
      let ok = false;
      while (!ok) {
        ok = await TB.HOL_LENS({ name: "A fluttery shadow by the porch light", need: 3 });
        if (!ok) await marge("Aw, she spooked. She always comes back. Try again, hon.");
      }
      (S().holEvidence = S().holEvidence || {}).Mothlet = true; S().holPhotos = (S().holPhotos || 0) + 1;
      await marge("Look at that! Clear as day! Well. Clear as Hollowmere.");
      await say("(The shadow sharpens into a sleepy wild Mothlet. It blinks at the camera.)");
      await TB.battle({ wild: raw("Mothlet", 85), bg: "night" });
      TB.healParty();
      await marge("Once you've got three good photos of a kind, it's in your Lorebook. Next time, two photos will do. They know you're onto them.");
      await marge("And this Moonblood Ink? Brewed right here. Works best on Hollowmere folk.");
      TB.give("moonbloodink", 5); S().coins += 500;
      await notice("Got 5 Moonblood Inks and 500 coins!");
      await marge("Now. Somebody's painting over our sightings, and I don't like it one bit.");
      await marge("Go see Ranger Hollis at the station. If anybody knows these woods, it's her.");
      TB.setFlag("HOL_M01_DONE");
      TB.save();
    },
    async marge() {
      if (TB.flag("HOL_SEAL_1") && !TB.flag("HOL_M02_DONE")) { await marge("Go get 'em, hon. Up the Whispering Pines. And if they ate any of my pie on the way, I want that in writing."); return; }
      if (!TB.flag("HOL_WALL_DONE")) {
        const n = S().holPhotos || 0;
        await marge("The Wall needs fresh sightings, hon. Three new kinds of Hollowmere critter. Snap 'em clear with the Lens. (" + Math.min(3, n) + " / 3)");
        if (n >= 3) {
          await marge("Three! Look at that Hoofkit with its mouth open. It looks like it's singing! Up they go.");
          await say("(Marge frames the photos and hangs them right next to her thumb. A little brass plate says: SEEN BY {PLAYER}.)");
          TB.give("famouspie", 1); TB.give("moonbloodink", 5); TB.setFlag("HOL_WALL_DONE");
          await notice("Got Marge's Famous Pie and 5 Moonblood Inks!");
        }
        return;
      }
      if (stolen()) { await marge("Hon... the Wall's starting to look like plain old fog. Like nobody ever saw anything. Get that Taleshard back. Please."); return; }
      await marge(TB.flag("SHUSH_REFORMED") ? "That trench-coat fella comes in every morning now. Seconds on pie. He's helping me rehang the Wall. Sweet as anything." : "Pie of the day is huckleberry. Sighting of the day is you, hon.");
    },
    async wall() {
      if (!TB.flag("HOL_M01_DONE")) { await say("(Framed photos cover the whole wall. Blurry shapes. Smudges. One thumb.)"); return; }
      if (TB.flag("HOL_M02_START") && !TB.flag("HOL_M02_DONE")) { await say("(Empty hooks. Pale squares where two hundred photos used to hang. A little card: 'Nothing was stolen, because nothing was there.')"); return; }
      await say("(The Wall of Fame. " + (200 + (S().holPhotos || 0)) + " photos. In the middle, front and center: Marge's thumb.)");
    },

    // ---------- Pinecrook errands ----------
    async gizzard() {
      if (TB.flag("HOL_BAIT_DONE")) { await say("GIZZARD", "The fishers on the Logging Road say thanks. One of 'em caught a boot. He's very happy about the boot."); return; }
      if (!TB.flag("HOL_BAIT_ON")) {
        await say("GIZZARD", "You going down the Logging Road? Three of my regulars fish by the creek. They're out of bait and too stubborn to walk up here.");
        TB.setFlag("HOL_BAIT_ON"); TB.give("baittin", 3);
        await notice("Got 3 Bait Tins!");
        return;
      }
      const n = FISHERS.filter((_, i) => (S().holBait || {})[i]).length;
      await say("GIZZARD", "Delivered " + n + " of 3. The creek's down the road, past the bracken. Can't miss 'em. They're the ones not catching anything.");
    },
    async fisher(i) {
      const lines = [["CREEK FISHER LOU", "Bait! From Gizzard? Bless that man. And his worms."], ["CREEK FISHER MAVIS", "Finally. I've been fishing with a pinecone. Caught nothing. Shocking."], ["CREEK FISHER TOBY", "Shh. Something big's down there. Real big. With a tartan fin. ...That was my hat."]];
      const d = S().holBait = S().holBait || {};
      if (!TB.flag("HOL_BAIT_ON") || d[i]) { await say(lines[i][0], i === 2 ? "Fog's thick on the creek today. Good fishing fog." : "Nothing biting. Nothing ever bites. I love it here."); return; }
      d[i] = true; S().bag.baittin = Math.max(0, (S().bag.baittin || 0) - 1);
      await say(lines[i][0], lines[i][1]);
      await say("(You hand over a Bait Tin.)");
      if (Object.keys(d).length >= 3) {
        TB.setFlag("HOL_BAIT_DONE"); S().coins += 1500; TB.give("hotcocoa", 3);
        await say(lines[i][0], "That's all three of us? Here, from the whole creek crew. And Gizzard says it's on the house next time.");
        await notice("Got 1,500 coins and 3 Hot Cocoas!");
      }
    },
    async dj() {
      if (TB.flag("HOL_ANTENNA_DONE")) { await say("DJ FOGGY FRAN", "This is KFOG, live from the fog! Today's forecast: fog. Tomorrow: more fog. Thanks to you, folks can hear it!"); return; }
      if (!TB.flag("HOL_ANTENNA_ON")) {
        await say("DJ FOGGY FRAN", "Dead air! The worst sound in radio! Those grey hoodies knocked our antenna off the roof and it blew apart in the fog.");
        await say("DJ FOGGY FRAN", "Three bent pieces, out there somewhere. Two on the Logging Road, one deep in the Whispering Pines, I'd bet. They glint.");
        TB.setFlag("HOL_ANTENNA_ON"); return;
      }
      const n = Object.keys(S().holParts || {}).length;
      if (n < 3) { await say("DJ FOGGY FRAN", "Antenna pieces: " + n + " of 3. Keep looking! Listen for the static. That's them, missing us."); return; }
      TB.setFlag("HOL_ANTENNA_DONE"); S().coins += 1500; TB.give("moonbloodink", 3);
      await say("(Fran bolts the pieces together and climbs out the window. A crackle... then music floods Pinecrook. Somewhere, a Hoofkit dances.)");
      await say("DJ FOGGY FRAN", "WE'RE BACK! This is KFOG! Here, a little something from the station.");
      await notice("Got 1,500 coins and 3 Moonblood Inks!");
    },
    async part(i) {
      const d = S().holParts = S().holParts || {};
      if (d[i]) return;
      d[i] = true; TB.give("antennapart", 1);
      await say("(Tangled in the bracken, something glints: a bent piece of the radio antenna.)");
      await notice("Got an Antenna Part! (" + Object.keys(d).length + " / 3)");
    },
    async mail() {
      if (TB.flag("HOL_MAIL_DONE")) { await say("POSTMASTER PEARL", "Every letter's dry and where it belongs. Even the one addressed to 'The Big Footprint By The Creek.' I left it by the creek."); return; }
      await say("POSTMASTER PEARL", "The fog got into my mailbag! Every address is smudged. Help me sort the last three?");
      const qs = [
        ["To: the lady with the thumb on the wall.", ["Sighting Diner", "Radio KFOG", "Lumberyard"], 0],
        ["To: whoever counts owls and watches the woods.", ["Town Hall", "Ranger Station", "General Store"], 1],
        ["To: the one who sells worms AND Ink. (Don't mix them up.)", ["Snug Bear Inn", "Post Office", "Gizzard's Ink & Bait"], 2],
      ];
      for (const [q, opts, ans] of qs) {
        await say("POSTMASTER PEARL", q);
        const p = await choose(opts);
        if (p !== ans) { await say("POSTMASTER PEARL", "Hmm. I don't think that's it. Let's start over another time. Fog's in my brain too."); return; }
        await say("POSTMASTER PEARL", "Yes! That's the one.");
      }
      TB.setFlag("HOL_MAIL_DONE"); S().coins += 1200; TB.give("tonic", 3);
      await say("POSTMASTER PEARL", "All sorted! You'd make a fine mail carrier. Here, postage paid.");
      await notice("Got 1,200 coins and 3 Tonics!");
    },

    // ---------- Lamplight Lane (HOL-S03) ----------
    async wick() {
      if (TB.flag("HOL_S03_DONE")) { await say("WICK PENHALLOW", "Seven lamps are lit and bright. Watch the moths come out tonight."); return; }
      if (!TB.flag("HOL_M01_DONE")) { await say("WICK PENHALLOW", "Lamps along the lane, aglow. Come back after you've met the town, you know."); return; }
      if (!TB.flag("HOL_WICK_ON")) {
        await say("WICK PENHALLOW", "Seven lamps along the lane, the Redactors made them plain.");
        await say("WICK PENHALLOW", "Blackout Ink upon the glass. Light the lamps, and let me pass.");
        await say("(The old lamplighter hands you a rag. He leans on his long pole and waits.)");
        TB.setFlag("HOL_WICK_ON"); S().holLamps = {}; return;
      }
      const n = Object.keys(S().holLamps || {}).length;
      if (n < 7) { await say("WICK PENHALLOW", n + " lamps of seven, burning true. The rest are waiting just for you."); return; }
      TB.setFlag("HOL_S03_DONE");
      await say("WICK PENHALLOW", "Seven lit and glowing bright. Watch the moths come out tonight.");
      await say("(A cloud of Glowmoths circles the lamps, soft and gold.)");
      await say("WICK PENHALLOW", "A Glowmoth in the lamplight's glow will rise up tall, if it's ready to grow.");
      await say("WICK PENHALLOW", "(plain voice) That is: level up a Glowmoth here, at night, by a lamp. It'll Ascend.");
      await say("WICK PENHALLOW", "Here, my old lantern. My knees are done. The dark is yours. Go have some fun.");
      TB.give("nightlantern", 1); TB.give("fineink", 5);
      await notice("Got the Night Lantern and 5 Fine Inks!");
    },
    async lamp(i) {
      if (!TB.flag("HOL_WICK_ON") || TB.flag("HOL_S03_DONE")) { await say(TB.flag("HOL_M01_DONE") && !TB.flag("HOL_S03_DONE") ? "(A gas lamp. The glass is smeared with Blackout Ink. Wick, the old lamplighter, might know what to do.)" : "(A gas lamp, glowing soft and gold in the fog.)"); return; }
      const d = S().holLamps = S().holLamps || {};
      if (d[i]) { await say("(This one's glowing again.)"); return; }
      if (i === 5 && !beat("ll_grunt")) { await say("REDACTOR GRUNT N", "Hey! I'm fixing that one! Wait, I'm over here. Come talk to me first."); return; }
      d[i] = true;
      await say("(You scrub the Blackout Ink off the glass. The lamp flickers... and glows! " + Object.keys(d).length + " of 7.)");
    },
    async lexa() {
      TB.setFlag("HOL_LEXA_SEEN");
      await TB.moment("SP-HOL-20");
      await say("(Fog. Gas lamps make soft yellow circles. At the far end, someone stands under the last lamp.)");
      await say("(A tall young woman, very still, with a long coat. A dusty grey moth rests on her glove. It's Lexa.)");
      TB.moment(null);
      await say("LEXA", "...");
      await say("LEXA", "You're {PLAYER}. Sage's friend.");
      await say("LEXA", "People here spend their whole lives trying to take one clear photo.");
      await say("LEXA", "Some things only show up when you stop trying so hard to see them.");
      await say("(The moth lifts off. She watches it go.)");
      await say("LEXA", "Tell Sage... No. Never mind.");
      await say("(The lamp flickers. When it steadies, she's gone. Only footprints in the damp, going into the fog.)");
      const p = await choose(["Snap a photo with the Evidence Lens.", "Let her go."]);
      if (p === 0) await say("(The photo shows only fog and a single lamp.)");
      TB.save();
    },

    // ---------- HOL-C1: Ranger Hollis ----------
    trailList() {
      return [
        { name: "Help Marge in Pinecrook", how: "HOL-M01: the grunts at the town hall", now: TB.flag("HOL_M01_DONE") ? 1 : 0, need: 1 },
        { name: "Beat the Old Logging Road Challengers", how: "Four Echoweavers between Fogbank Crossing and Pinecrook", now: ROAD.filter(beat).length, need: ROAD.length },
        { name: "Beat the Whispering Pines trainers", how: "Four of them, east of Pinecrook (one by the bog)", now: PINES.filter(beat).length, need: PINES.length },
        { name: "Find the three lost Pinecones", how: "Hollis's scouts, lost in the fog in Whispering Pines", now: [0, 1, 2].filter((i) => TB.flag("HOL_SCOUT_" + i)).length, need: 3 },
      ];
    },
    trailReady() { return TB.flag("HOL_SCOUTS_ON") && this.trailList().every(K.done); },
    async hollis() {
      if (TB.flag("HOL_SEAL_1")) {
        await hollis("One more thing. That big footprint. If you see more, you tell me.");
        await hollis("I'm not saying what it is. I'm saying I'd like to know.");
        return;
      }
      if (!TB.flag("HOL_M01_DONE")) { await hollis("Mm-hm. Marge'll want you first. She always does."); return; }
      if (!TB.flag("HOL_SCOUTS_ON")) {
        await TB.moment("SP-HOL-04");
        await say("(The Ranger Station. Maps, a stuffed owl, a coffee pot. Hollis is on the radio.)");
        TB.moment(null);
        await hollis("Pinecone Troop, come in. Pinecone Troop. ...Mm-hm. Nothing but static.");
        await hollis("Oh. An Echoweaver. Marge called ahead. Said you were 'a real go-getter, hon.'");
        await hollis("You want my Seal. I'd want it too. But I've got three scouts lost in the fog.");
        await hollis("The Pinecrook Pinecones. Ages nine to eleven. Went out to count owls at dusk.");
        await hollis("Fog came down like a lid. My knees won't do the ridge in this. Yours will.");
        const p = await choose(["I'll find them.", "Is it dangerous?"]);
        await hollis(p === 0 ? "Mm-hm. Thought you might. Take this whistle. Three blasts means 'over here.'" : "Woods aren't dangerous. Being lost is. Take this whistle.");
        TB.setFlag("HOL_SCOUTS_ON");
        await hollis("And while you're out there, the trail folk will want a battle. Woods'll tell you, if you let 'em.");
        await say("(Hollis's list is in Menu > Journal.)");
        return;
      }
      const list = this.trailList();
      if (!list.every(K.done)) {
        await hollis("Mm-hm. Here's where we stand:");
        for (const c of list) await say((K.done(c) ? "✓ " : "○ ") + c.name + ": " + c.how + " (" + Math.min(c.now, c.need) + "/" + c.need + ")");
        return;
      }
      if (!["pc_pip", "pc_oakley", "pc_mae"].every(beat)) { await hollis("My junior rangers want a word first. Go on. They don't bite. Pip bites a little."); return; }
      if (!TB.flag("HOL_HOLLIS_THANKS")) {
        TB.setFlag("HOL_HOLLIS_THANKS");
        await hollis("All three. And not a scratch. Mm-hm.");
        await hollis("A big footprint by the creek, Rosalind said? Huh. Haven't seen one of those in a long while.");
        await say("(She looks at an old photo pinned over her desk. It's very, very blurry.)");
        await hollis("Never mind. Old story. Let's see what kind of Echoweaver walks out of the fog with three kids.");
      }
      const p = await choose(["Battle!", "Not yet."], "Battle Ranger Hollis for the Trail Seal?");
      if (p !== 0) { await hollis("Mm-hm. The forest'll still be here. So will I."); return; }
      await hollis("My Echoes are forest folk. They grow slow and they don't break easy.");
      await hollis("Woods'll tell you, if you let 'em. Let's hear what they say about you.");
      const team = [raw("Wanderko", 87), raw("Bladesong", 87), raw("Grovestag", 88), raw("Wildking", 88), raw("Cernunnox", 89)];
      const r = await TB.battle({ bg: "night", trainer: { name: "RANGER HOLLIS", look: L.hollis, team, lastLine: "Cernunnox. Slow and steady. Show 'em.",
        winLines: ["Mm-hm. You stand like a pine in a storm. Bend, don't break."], loseLines: ["Rest up. The forest'll still be here. So will I."], prize: 7500 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_hollis", team, "Ranger Hollis"); return; }
      TB.setFlag("HOL_SEAL_1"); S().seals = (S().seals || 0) + 1;
      await TB.moment("SP-HOL-05", "flash");
      await notice("Got the Trail Seal!");
      TB.moment(null);
      await hollis("That's the Trail Seal. Your Echoes could clear brush with it. Mind the saplings.");
      await say("(Your Echoes already know Cut from another Realm. The Seal still counts!)");
      S().coins += 2000; await notice("Got 2,000 coins!");
      await hollis("One more thing. That big footprint. If you see more, you tell me.");
      await hollis("I'm not saying what it is. I'm saying I'd like to know.");
      TB.save();
    },
    async scout(i) {
      if (!TB.flag("HOL_SCOUTS_ON")) { await say(i === 0 ? "(A tall pine. Something rustles high in the branches. An owl, probably.)" : i === 1 ? "(A big fallen log, soft with moss.)" : ""); return; }
      if (TB.flag("HOL_SCOUT_" + i)) { await say(i === 0 ? "(A tall pine. Forty-one owls live in it, according to Tilly.)" : "(A big fallen log. Benny's notebook doodle of a 'tiny devil' is carved in it now.)"); return; }
      await say("(You blow the whistle. Three blasts. TWEET TWEET TWEET.)");
      if (i === 0) {
        await say("SCOUT TILLY", "Up here! I counted forty owls! Then I counted forty-one and it had RED EYES!");
        await say("SCOUT TILLY", "So I climbed this tree. Which, in hindsight, is also where owls live.");
        await say("(Tilly climbs down, clutching her notebook, and runs for Pinecrook.)");
      } else if (i === 1) {
        await say("(Behind the log, a scout is frozen stiff. Between you: a blurry shadow with little wings.)");
        let ok = false;
        while (!ok) { ok = await TB.HOL_LENS({ name: "A nervous shadow with tiny wings", need: (S().holEvidence || {}).Hoofkit ? 2 : 3 }); if (!ok) await say("(It hops back. It's still there, trembling. Try again.)"); }
        if (!(S().holEvidence || {}).Hoofkit) { (S().holEvidence = S().holEvidence || {}).Hoofkit = true; S().holPhotos = (S().holPhotos || 0) + 1; }
        await say("(Click! It's a nervous wild Hoofkit!)");
        await TB.battle({ wild: raw("Hoofkit", 86), bg: "night" });
        await say("(The Hoofkit scampers off into the ferns either way.)");
        await say("SCOUT BENNY", "That was a devil! A tiny devil! With WINGS!");
        await say("SCOUT BENNY", "...It was kind of cute, actually. Don't tell Tilly I said that.");
      } else {
        await say("SCOUT ROSALIND", "Oh, hello. I wasn't lost. I was waiting to be found. There's a difference.");
        await say("(She is calmly roasting a marshmallow on an unlit stick.)");
        await say("SCOUT ROSALIND", "Also I saw a big footprint by the creek. Bigger than my whole leg. I measured it with my leg. That's how I know.");
        await say("(Rosalind strolls off toward Pinecrook, still holding her marshmallow.)");
      }
      TB.setFlag("HOL_SCOUT_" + i);
      const n = [0, 1, 2].filter((k) => TB.flag("HOL_SCOUT_" + k)).length;
      await notice("Pinecones found: " + n + " / 3");
      if (n === 3) await say("(That's all three! Hollis will want to hear.)");
    },

    // ---------- HOL-M02: the Wall of Fame is gone ----------
    async m02start() {
      TB.setFlag("HOL_M02_START");
      await say("(Morning. A crowd outside the Sighting Diner. Marge is pacing.)");
      await marge("They took it. The whole Wall of Fame! Two hundred photos! Even my thumb!");
      await marge("Left a little card. 'Nothing was stolen, because nothing was there.'");
      await marge("I'll give 'em nothing! I'll give 'em a piece of my mind!");
      await say("DEPUTY RAY", "Ma'am, the tracks go up the Whispering Pines. Lots of little footprints, one big boot. Up to the clearing, north-east.");
      await marge("Go get 'em, hon. And if they ate any of my pie on the way, I want that in writing.");
      TB.save();
    },
    async m02() {
      if (!beat("wp_gruntc")) { await say("REDACTOR GRUNT C", "Hey! Don't go talking to him! Talk to me first!"); return; }
      await TB.moment("SP-HOL-06");
      await say("(Crates of photos. A tall figure in a trench coat, back turned, flipping through them.)");
      await say("(Click. Click. Every flashlight on his coat switches on at once.)");
      TB.moment(null);
      await shush("Nothing to see here.");
      await shush("Blurry. Blurry. Thumb. ...Thumb? Why would anyone keep a thumb?");
      await shush("You. Echoweaver. You've been taking photos. Of shadows. That's classified behavior.");
      await shush("I am Admin Shush. You have not heard of me. That is my job.");
      const p = await choose(["Give back Marge's photos!", "Why are you doing this?"]);
      await shush(p === 0 ? "Photos of what? Fog? Smudges? I'm doing her a favor." : "Because a mystery is just a dark room nobody's turned the light on in yet.");
      await shush("When I'm done, every sighting in Hollowmere will have an explanation.");
      await shush("Bear. Log. Weather balloon. Bear on a log. Done. Filed. Lights on.");
      await shush("No more shadows. No more 'what was that?' That's Operation Daylight.");
      const team = [raw("Glowmoth", 87), raw("Spinechupa", 87), raw("Boltneck", 88)];
      const r = await TB.battle({ bg: "night", trainer: { name: "ADMIN SHUSH", look: L.shush, team, winLines: ["That battle didn't happen. I'm writing it down so I can remember it didn't happen."], loseLines: ["See? Nothing to see. Go home. Leave a light on."], prize: 5000 } });
      if (r !== "win") { if (r === "lose") await K.lose("hol_shush1", team, "Admin Shush"); return; }
      await say("(Shush drops a smoke pellet... then a second flashlight. He leaves the photos behind.)");
      await say("(As the smoke clears, you notice he went the long way round, past the lit trail markers. He avoided the dark path.)");
      await fadeTo("hol_diner", 6, 4, "up");
      await say("(Marge rehangs every photo. Her thumb goes back up, front and center.)");
      await marge("You're a gem, hon. A blurry, heroic gem.");
      await marge("Operation Daylight. I asked around. Folks in Morrowby say strange machines turned up at the loch.");
      await marge("Big hoses. Pointed at the fog. Nobody knows what they do. That's never good.");
      await marge("Deputy Ray's opened the road east. Morrowby's past the Whispering Pines, on the loch.");
      TB.give("fineink", 5); await notice("Got 5 Fine Inks!");
      TB.setFlag("HOL_M02_DONE");
      TB.save();
    },

    journalRows() {
      const rows = [];
      if (!TB.flag("HOL_M01_DONE")) rows.push({ label: "○ Find Marge in Pinecrook", sub: "Up the Old Logging Road from Fogbank Crossing" });
      else if (!TB.flag("HOL_SEAL_1")) {
        rows.push({ label: "Ranger Hollis (Trail Seal)", sub: TB.flag("HOL_SCOUTS_ON") ? "Ranger Station, Pinecrook" : "Ranger Station, Pinecrook: talk to Hollis", dim: true });
        if (TB.flag("HOL_SCOUTS_ON")) rows.push(...K.rows(this.trailList()));
        rows.push({ label: (["pc_pip", "pc_oakley", "pc_mae"].every(beat) ? "✓ " : "○ ") + "Hollis's junior rangers", sub: "Pip, Oakley and Trail Captain Mae, inside the Ranger Station", right: ["pc_pip", "pc_oakley", "pc_mae"].filter(beat).length + " / 3" });
      } else if (!TB.flag("HOL_M02_DONE")) rows.push({ label: "○ Get back the Wall of Fame", sub: "Whispering Pines: the clearing in the north-east" });
      if (TB.flag("HOL_M01_DONE")) {
        rows.push({ label: "Pinecrook errands", sub: "Help around town", dim: true });
        rows.push({ label: (TB.flag("HOL_WALL_DONE") ? "✓ " : "○ ") + "Fresh sightings for the Wall of Fame", sub: "Snap three new kinds of Hollowmere critter, then see Marge", right: Math.min(3, S().holPhotos || 0) + " / 3", dim: TB.flag("HOL_WALL_DONE") });
        rows.push({ label: (TB.flag("HOL_BAIT_DONE") ? "✓ " : "○ ") + "Bait for the creek fishers", sub: TB.flag("HOL_BAIT_ON") ? "Three fishers by the creek on the Old Logging Road" : "Gizzard's Ink & Bait", right: Object.keys(S().holBait || {}).length + " / 3", dim: TB.flag("HOL_BAIT_DONE") });
        rows.push({ label: (TB.flag("HOL_ANTENNA_DONE") ? "✓ " : "○ ") + "Radio KFOG's antenna", sub: TB.flag("HOL_ANTENNA_ON") ? "Three bent pieces in the fog: the Logging Road and Whispering Pines" : "Radio KFOG, Pinecrook", right: Object.keys(S().holParts || {}).length + " / 3", dim: TB.flag("HOL_ANTENNA_DONE") });
        rows.push({ label: (TB.flag("HOL_MAIL_DONE") ? "✓ " : "○ ") + "Sort the fog-soaked mailbag", sub: "Post Office, Pinecrook", dim: TB.flag("HOL_MAIL_DONE") });
        rows.push({ label: (TB.flag("HOL_S03_DONE") ? "✓ " : "○ ") + "The Lamplighter's Last Round", sub: "Wick Penhallow, Lamplight Lane (north of Pinecrook)", right: Object.keys(S().holLamps || {}).length + " / 7", dim: TB.flag("HOL_S03_DONE") });
      }
      return rows;
    },
  };

  // the Journal: Hollowmere's page while you're in Hollowmere
  const prevJournal = TB.SAK.journal;
  TB.SAK.journal = async function () {
    if (!TB.world.map || TB.world.map.realm !== "Hollowmere") return prevJournal.call(TB.SAK);
    const rows = TB.HELP ? TB.HELP.journalRows() : [];
    rows.push({ label: "Evidence", sub: "Wild cryptids are shadows. Snap three good photos with the Evidence Lens and they have to admit they're real. A kind you've snapped before needs only two.", dim: true });
    rows.push({ label: "Kinds photographed: " + Object.keys(S().holEvidence || {}).length, sub: "Footling, Ripplet, Mothlet, Chupip, Stitchit and Hoofkit lines", dim: true });
    for (const f of TB.HOL_JOURNAL) rows.push(...f());
    await TB.listScene("Journal: Hollowmere", rows, { per: 7, rh: 110, footer: "X: back" });
  };
  TB.HOL_JOURNAL = [() => TB.HOL.journalRows()];
  // shared with hollowmere2.js and later parts
  TB.HOL_KIT = { K, PINE, FOG, gauntlet, snap, stolen, drawLamp, drawShadow, drawCrates, isCryptid };
})(window.TB);
