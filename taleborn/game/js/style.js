// Taleborn: player creator, wearable gear (wardrobe) and the person drawer that shows both.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = TB.W, H = TB.H;

  // ---------- appearance options ----------
  TB.STYLE_OPTS = {
    body: [["Classic", "classic"], ["Slim", "slim"], ["Sturdy", "sturdy"]],
    skin: [["Porcelain", "#fde3cf"], ["Peach", "#f3c9a0"], ["Honey", "#e0a878"], ["Olive", "#c8956a"], ["Bronze", "#a8714a"], ["Umber", "#86543a"], ["Deep", "#5e3a28"]],
    hairStyle: [["Short", "short"], ["Spiky", "spiky"], ["Long", "long"], ["Ponytail", "ponytail"], ["Twin buns", "buns"], ["Curly", "curly"], ["Braids", "braids"], ["Buzz", "buzz"]],
    hair: [["Chestnut", "#5a3a2a"], ["Black", "#231c24"], ["Blond", "#e8c268"], ["Ginger", "#c8642c"], ["Silver", "#d8d8e0"], ["Pink", "#ff8ab8"], ["Teal", "#3cc8c0"], ["Violet", "#8a5ad8"]],
    eyes: [["Brown", "#5a3a2a"], ["Blue", "#3c7ae0"], ["Green", "#3aa05a"], ["Hazel", "#9a7a3a"], ["Grey", "#7a8090"], ["Violet", "#8a4ad0"]],
    shirt: [["Red", "#e04848"], ["Blue", "#3c7ae0"], ["Green", "#3aa05a"], ["Yellow", "#f2c232"], ["Purple", "#8a4ad0"], ["Pink", "#ff8ab8"], ["Black", "#2e2a36"], ["White", "#f4f0ea"]],
    pants: [["Navy", "#34405a"], ["Black", "#2a2a30"], ["Denim", "#4a6aa0"], ["Khaki", "#b89a6a"], ["Red", "#a83a3a"], ["Green", "#3a6a4a"]],
    shoes: [["White", "#f4f4f4"], ["Black", "#2a2a30"], ["Red", "#d84040"], ["Blue", "#3c7ae0"], ["Brown", "#7a5236"]],
  };
  const ROWS = [["body", "Body"], ["skin", "Skin tone"], ["hairStyle", "Hair style"], ["hair", "Hair color"], ["eyes", "Eye color"],
    ["shirt", "Shirt"], ["pants", "Pants"], ["shoes", "Shoes"]];
  TB.defaultLook = () => ({ body: "classic", skin: "#f3c9a0", hairStyle: "short", hair: "#5a3a2a", eyes: "#5a3a2a",
    shirt: "#e04848", pants: "#34405a", shoes: "#f4f4f4" });

  // ---------- gear ----------
  // slot: Head, Top, Bottom, Shoes, Accessory, Back
  // fx: run (speed x), ink (catch zone x, optional realm), exp (x, optional type), shop (price x), luck (rare encounters)
  // look: how it changes the drawn player
  TB.GEAR = {
    pf_cap: { art: "GEAR-PRO-01", name: "Echoweaver Cap", slot: "Head", desc: "Your first cap. It's seen a lot of maps already.", fx: {}, look: { hat: { type: "cap", color: "#c83a3a" } } },
    pf_jacket: { art: "GEAR-PRO-02", name: "Echoweaver Jacket", slot: "Top", desc: "Lots of pockets for Ink bottles.", fx: {}, look: { top: { color: "#3c7ae0", trim: "#f2c232" } } },
    baker_scarf: { art: "GEAR-PRO-03", name: "Baker's Scarf", slot: "Accessory", desc: "Grandpa's flour-dusted scarf. Healing items restore 10 more HP.", fx: { heal: 10 }, look: { acc: { type: "scarf", color: "#f0d8b0" } } },
    rival_band: { art: "GEAR-SAK-01", name: "Rival's Headband", slot: "Head", desc: "Taro's spare headband. Ki-type Echoes earn 15% more EXP.", fx: { exp: 1.15, expType: "Ki" }, look: { hat: { type: "band", color: "#e03a4a" } } },
    sakura_sandals: { art: "GEAR-SAK-02", name: "Sakura Sandals", slot: "Shoes", desc: "Light wooden sandals. You run 15% faster.", fx: { run: 1.15 }, look: { shoes: "#c8845a" }, price: 1200 },
    blossom_scarf: { art: "GEAR-SAK-03", name: "Blossom Scarf", slot: "Accessory", desc: "Woven by Grandma Fumiko. Ink works 15% better in Sakuraden.", fx: { ink: 1.15, inkRealm: "Sakuraden" }, look: { acc: { type: "scarf", color: "#ff9ec0" } } },
    petal_pin: { art: "GEAR-SAK-04", name: "Petal Hairpin", slot: "Head", desc: "Momo's lucky hairpin. Rare wild Echoes appear a little more often.", fx: { luck: 1.5 }, look: { hat: { type: "pin", color: "#ff9ec0" } } },
    dojo_gi: { art: "GEAR-SAK-05", name: "Dojo Gi", slot: "Top", desc: "A real training gi from Sensei Hayate. All your Echoes earn 10% more EXP.", fx: { exp: 1.1 }, look: { top: { color: "#f4f0ea", trim: "#2a2a2a", belt: "#2a2a2a" } } },
    ink_satchel: { art: "GEAR-PRO-04", name: "Ink Satchel", slot: "Back", desc: "A sturdy satchel. Ink works 5% better everywhere.", fx: { ink: 1.05 }, look: { back: { type: "pack", color: "#a87e50" } }, price: 1500 },
    merchant_badge: { art: "GEAR-PRO-05", name: "Merchant's Badge", slot: "Accessory", desc: "Shopkeepers like you. Shop prices are 10% lower.", fx: { shop: 0.9 }, look: { acc: { type: "badge", color: "#ffd36a" } }, price: 2500 },
    cargo_shorts: { art: "GEAR-PRO-06", name: "Explorer Shorts", slot: "Bottom", desc: "Comfy shorts. You run 5% faster.", fx: { run: 1.05 }, look: { bottom: "#b89a6a" }, price: 600 },
  };
  TB.SLOTS = ["Head", "Top", "Bottom", "Shoes", "Accessory", "Back"];

  TB.ensureStyle = function () {
    const S = TB.S;
    S.look = Object.assign(TB.defaultLook(), S.look && S.look.body ? S.look : {});
    S.gear = S.gear || { Head: "pf_cap", Top: null, Bottom: null, Shoes: null, Accessory: null, Back: null };
    S.wardrobe = S.wardrobe || ["pf_cap", "pf_jacket"];
  };
  TB.giveGear = async function (id) {
    TB.ensureStyle();
    if (TB.S.wardrobe.includes(id)) return false;
    TB.S.wardrobe.push(id);
    await TB.notice("Got the " + TB.GEAR[id].name + "! (Wear it from Menu > Wardrobe)");
    return true;
  };
  // combined effect of everything worn
  TB.gearFx = function (kind, opt) {
    const S = TB.S;
    if (!S.gear) return kind === "heal" ? 0 : 1;
    let v = kind === "heal" ? 0 : 1;
    for (const slot of TB.SLOTS) {
      const g = TB.GEAR[S.gear[slot]];
      if (!g || g.fx[kind] === undefined) continue;
      if (kind === "ink" && g.fx.inkRealm && g.fx.inkRealm !== (opt && opt.realm)) continue;
      if (kind === "exp" && g.fx.expType && !(opt && opt.types && opt.types.includes(g.fx.expType))) continue;
      v = kind === "heal" ? v + g.fx.heal : v * g.fx[kind];
    }
    return v;
  };
  // the look the player is drawn with: body choices plus gear
  TB.playerLook = function () {
    TB.ensureStyle();
    const L = Object.assign({}, TB.S.look);
    for (const slot of TB.SLOTS) {
      const g = TB.GEAR[TB.S.gear[slot]];
      if (!g) continue;
      const k = g.look;
      if (k.hat) L.hat = k.hat;
      if (k.top) { L.shirt = k.top.color; L.trim = k.top.trim; L.belt = k.top.belt; }
      if (k.bottom) L.pants = k.bottom;
      if (k.shoes) L.shoes = k.shoes;
      if (k.acc) L.acc = k.acc;
      if (k.back) L.back = k.back;
    }
    return L;
  };

  // ---------- person drawer (players and NPCs) ----------
  TB.drawPerson = function (look, px, py, dir, step, scale) {
    scale = scale || 1;
    const s = (v) => v * scale;
    // NPCs with finished art: a 3x3 walk sheet of 64x96 cells (rows down/up/left, columns stand/stepL/stepR)
    const sheet = look && look.sheet && TB.img(look.sheet);
    if (sheet) {
      const row = dir === "up" ? 1 : dir === "left" || dir === "right" ? 2 : 0, col = step ? (step < 0.5 ? 1 : 2) : 0;
      const cx = px + s(32), base = py + s(60);
      ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + s(2), s(20), s(7), 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx, base); ctx.scale(dir === "right" ? -scale : scale, scale);
      ctx.drawImage(sheet, col * 64, row * 96, 64, 96, -32, -92, 64, 96); ctx.restore();
      return;
    }
    const L = Object.assign({ skin: "#f3c9a0", hair: "#5a3a2a", shirt: "#e04848", pants: "#3a3a5a", hat: null, shoes: "#2a2a30", eyes: "#2a2030" }, look);
    const bw = L.body === "slim" ? 0.86 : L.body === "sturdy" ? 1.16 : 1;
    const bob = step ? Math.abs(Math.sin(step * Math.PI)) * s(4) : 0;
    const cx = px + s(32), base = py + s(60);
    const side = dir === "left" || dir === "right";
    const OL = "#2a2030";
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + s(2), s(20 * bw), s(7), 0, 0, 7); ctx.fill();
    // back item drawn behind when facing down/sideways
    const drawBack = () => {
      if (!L.back) return;
      const by = base - s(50) - bob;
      if (L.back.type === "cape") {
        ctx.fillStyle = L.back.color; ctx.beginPath();
        ctx.moveTo(cx - s(18 * bw), by + s(2)); ctx.lineTo(cx + s(18 * bw), by + s(2));
        ctx.lineTo(cx + s(24 * bw), base - s(4)); ctx.lineTo(cx - s(24 * bw), base - s(4)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = OL; ctx.lineWidth = s(2); ctx.stroke();
      } else {
        TB.rr(cx - s(14), by + s(2), s(28), s(26), s(6), L.back.color, OL, s(2));
      }
    };
    if (dir !== "up") drawBack();
    // legs + shoes
    const leg = step ? Math.sin(step * Math.PI * 2) * s(5) : 0;
    const lw = s(10 * bw);
    const l1 = side ? 0 : leg > 0 ? -s(2) : 0, l2 = side ? 0 : leg < 0 ? -s(2) : 0;
    ctx.fillStyle = L.pants;
    ctx.fillRect(cx - s(2) - lw, base - s(22) + l1, lw, s(18));
    ctx.fillRect(cx + s(2), base - s(22) + l2, lw, s(18));
    ctx.fillStyle = L.shoes;
    ctx.fillRect(cx - s(3) - lw, base - s(5) + l1, lw + s(2), s(6));
    ctx.fillRect(cx + s(1), base - s(5) + l2, lw + s(2), s(6));
    // body
    const bx = s(18 * bw);
    TB.rr(cx - bx, base - s(50) - bob, bx * 2, s(32), s(10), L.shirt, OL, s(3));
    if (L.trim) { ctx.fillStyle = L.trim; ctx.fillRect(cx - s(2), base - s(48) - bob, s(4), s(28)); }
    if (L.belt) { ctx.fillStyle = L.belt; ctx.fillRect(cx - bx + s(2), base - s(26) - bob, bx * 2 - s(4), s(4)); }
    if (L.apron) TB.rr(cx - s(12), base - s(44) - bob, s(24), s(26), s(4), L.apron);
    if (L.acc && L.acc.type === "badge" && dir !== "up") { ctx.fillStyle = L.acc.color; ctx.beginPath(); ctx.arc(cx + s(9), base - s(40) - bob, s(4), 0, 7); ctx.fill(); }
    if (dir === "up") drawBack();
    // head
    const hy = base - s(66) - bob;
    const hs = L.hairStyle || "short";
    // long hair / braids / ponytail behind the head
    ctx.fillStyle = L.hair;
    if (hs === "long" && dir !== "up") { ctx.fillRect(cx - s(22), hy - s(4), s(10), s(30)); ctx.fillRect(cx + s(12), hy - s(4), s(10), s(30)); }
    if (hs === "braids" && dir !== "up") { ctx.fillRect(cx - s(22), hy, s(7), s(28)); ctx.fillRect(cx + s(15), hy, s(7), s(28)); }
    ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill();
    ctx.lineWidth = s(3); ctx.strokeStyle = OL; ctx.stroke();
    ctx.fillStyle = L.hair;
    if (dir === "up") {
      if (hs !== "buzz") { ctx.beginPath(); ctx.arc(cx, hy, s(20), 0, 7); ctx.fill(); }
      if (hs === "long" || hs === "braids") ctx.fillRect(cx - s(20), hy, s(40), s(24));
    } else if (hs === "buzz") {
      ctx.beginPath(); ctx.arc(cx, hy - s(8), s(18), Math.PI * 1.1, -0.1 * Math.PI); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx, hy - s(6), s(20), Math.PI, 0); ctx.fill();
      if (hs === "spiky") for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + s(i * 8 - 5), hy - s(18)); ctx.lineTo(cx + s(i * 8), hy - s(34)); ctx.lineTo(cx + s(i * 8 + 5), hy - s(18)); ctx.fill(); }
      if (hs === "curly") for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(cx + s(i * 9), hy - s(20), s(7), 0, 7); ctx.fill(); }
    }
    if (hs === "ponytail") { const tx = dir === "left" ? s(18) : dir === "right" ? -s(18) : 0; ctx.beginPath(); ctx.ellipse(cx + tx, hy - s(4) + (dir === "up" ? s(6) : -s(16)), s(7), s(12), 0, 0, 7); ctx.fill(); }
    if (hs === "buns") { ctx.beginPath(); ctx.arc(cx - s(16), hy - s(18), s(8), 0, 7); ctx.arc(cx + s(16), hy - s(18), s(8), 0, 7); ctx.fill(); }
    if (L.beard && dir !== "up") { ctx.fillStyle = L.beard; ctx.fillRect(cx - s(12), hy + s(4), s(24), s(5)); }
    if (dir !== "up") {
      ctx.fillStyle = L.eyes;
      const ex = dir === "left" ? -s(7) : dir === "right" ? s(7) : 0;
      if (dir !== "right") ctx.fillRect(cx - s(9) + ex, hy - s(2), s(4), s(6));
      if (dir !== "left") ctx.fillRect(cx + s(5) + ex, hy - s(2), s(4), s(6));
    }
    // headwear
    if (L.hat) {
      const h = typeof L.hat === "string" ? { type: "cap", color: L.hat } : L.hat;
      ctx.fillStyle = h.color;
      if (h.type === "band") { ctx.fillRect(cx - s(20), hy - s(14), s(40), s(6)); if (dir !== "down") ctx.fillRect(cx + (dir === "left" ? s(14) : -s(24)), hy - s(14), s(10), s(14)); }
      else if (h.type === "pin") { ctx.beginPath(); ctx.arc(cx + s(12), hy - s(16), s(5), 0, 7); ctx.fill(); }
      else { ctx.fillRect(cx - s(22), hy - s(20), s(44), s(10)); ctx.fillRect(cx - s(14), hy - s(30), s(28), s(12)); }
    }
    if (L.glasses && dir !== "up") { ctx.strokeStyle = OL; ctx.lineWidth = s(2); ctx.strokeRect(cx - s(13), hy - s(4), s(10), s(8)); ctx.strokeRect(cx + s(3), hy - s(4), s(10), s(8)); }
    if (L.hood) { ctx.fillStyle = L.hood; ctx.beginPath(); ctx.arc(cx, hy - s(2), s(23), Math.PI * 1.05, -0.05 * Math.PI); ctx.fill(); }
    if (L.acc && L.acc.type === "scarf") { TB.rr(cx - s(16), hy + s(14), s(32), s(8), s(4), L.acc.color, OL, s(2)); }
  };

  // ---------- layered player art (paper doll, owner 2026-11-29) ----------
  // Grey layers in assets/player are tinted to the chosen colors. Walk sheet: 3x3 frames of 128x192
  // (rows down/up/left, columns stand/stepL/stepR; right = mirrored left), feet at y=184. Pose: 512x768, feet at y=740.
  const PLY = "../assets/player/PLY-";
  const HAIR_ART = { short: "01", spiky: "02", long: "03", ponytail: "04", buns: "05", curly: "06", braids: "07", buzz: "08" };
  const tintCache = {};
  function tinted(url, color, mode, ref) {
    const im = TB.img(url);
    if (!im) return null;
    if (!color) return im;
    const key = url + "|" + color + "|" + (mode || "");
    if (tintCache[key]) return tintCache[key];
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(im, 0, 0);
    try {
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
      const cr = parseInt(color.slice(1, 3), 16), cg = parseInt(color.slice(3, 5), 16), cb = parseInt(color.slice(5, 7), 16);
      for (let i = 0; i < a.length; i += 4) {
        if (!a[i + 3]) continue;
        const r = a[i], gg = a[i + 1], b = a[i + 2];
        if (Math.max(r, gg, b) - Math.min(r, gg, b) > 40) continue; // already colored: keep
        const l = (r + gg + b) / 3;
        if (mode === "iris" && (l < 115 || l > 205)) continue; // eye whites, outline and brows stay
        const f = l / ref;
        if (f <= 1) { a[i] = cr * f; a[i + 1] = cg * f; a[i + 2] = cb * f; }
        else { const h = Math.min(1, (f - 1) * 1.5); a[i] = cr + (255 - cr) * h; a[i + 1] = cg + (255 - cg) * h; a[i + 2] = cb + (255 - cb) * h; }
      }
      g.putImageData(d, 0, 0);
    } catch (e) { /* tainted canvas (file://): untinted */ }
    tintCache[key] = c;
    return c;
  }
  // what to draw, bottom to top: [url, color, mode, ref]
  function playerLayers(look, gear, sfx, facingUp) {
    const G = (slot) => { const g = gear && TB.GEAR[gear[slot]]; return g && g.art ? PLY + g.art + sfx : null; };
    const full = gear && TB.GEAR[gear.Top] && TB.GEAR[gear.Top].slot === "Full Outfit";
    const out = [];
    const back = G("Back");
    if (back && !facingUp) out.push([back]);
    out.push([PLY + "BODY-01" + sfx, look.skin, "", 205]);
    out.push(G("Shoes") ? [G("Shoes")] : [PLY + "CLOTH-03" + sfx, look.shoes, "", 180]);
    if (!full) out.push(G("Bottom") ? [G("Bottom")] : [PLY + "CLOTH-02" + sfx, look.pants, "", 175]);
    out.push(G("Top") ? [G("Top")] : [PLY + "CLOTH-01" + sfx, look.shirt, "", 175]);
    if (G("Accessory")) out.push([G("Accessory")]);
    out.push([PLY + "EYES-01" + sfx, look.eyes, "iris", 150]);
    out.push([PLY + "HAIR-" + (HAIR_ART[look.hairStyle] || "01") + sfx, look.hair, "", 175]);
    if (G("Head")) out.push([G("Head")]);
    if (back && facingUp) out.push([back]);
    return out;
  }
  TB.playerArtReady = () => !!TB.img(PLY + "BODY-01-W.png");
  TB.preload([PLY + "BODY-01-W.png", PLY + "BODY-01-W_pose.png"]);
  // overworld: same anchor as drawPerson (feet at py + 60*scale, centered on px + 32*scale)
  TB.drawPlayer = function (look, px, py, dir, step, scale, gear) {
    scale = scale || 1;
    if (!TB.playerArtReady()) return TB.drawPerson(look, px, py, dir, step, scale);
    gear = gear || (TB.S && TB.S.gear);
    const row = dir === "up" ? 1 : dir === "left" || dir === "right" ? 2 : 0;
    const col = step ? (step < 0.5 ? 1 : 2) : 0;
    const bw = look.body === "slim" ? 0.9 : look.body === "sturdy" ? 1.1 : 1;
    const k = 0.5 * scale, cx = px + 32 * scale, base = py + 60 * scale;
    ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(cx, base + 2 * scale, 20 * scale * bw, 7 * scale, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(cx, base); ctx.scale((dir === "right" ? -1 : 1) * k * bw, k);
    for (const [url, color, mode, ref] of playerLayers(look, gear, "-W.png", dir === "up")) {
      const im = tinted(url, color, mode, ref);
      if (im) ctx.drawImage(im, col * 128, row * 192, 128, 192, -64, -184, 128, 192);
    }
    ctx.restore();
  };
  // big pose for menus: feet at (x, footY), h = drawn height of the 768px canvas
  TB.drawPlayerPose = function (look, x, footY, h, gear) {
    gear = gear || (TB.S && TB.S.gear);
    const k = h / 768, bw = look.body === "slim" ? 0.9 : look.body === "sturdy" ? 1.1 : 1;
    ctx.save(); ctx.translate(x, footY); ctx.scale(k * bw, k);
    for (const [url, color, mode, ref] of playerLayers(look, gear, "-W_pose.png", false)) {
      const im = tinted(url, color, mode, ref);
      if (im) ctx.drawImage(im, -256, -740);
    }
    ctx.restore();
  };
  // load every layer up front so the first frames are not missing pieces
  TB.preload([].concat(["BODY-01", "EYES-01", "CLOTH-01", "CLOTH-02", "CLOTH-03"], Object.values(HAIR_ART).map((n) => "HAIR-" + n),
    Object.values(TB.GEAR).filter((g) => g.art).map((g) => g.art)).flatMap((n) => [PLY + n + "-W.png", PLY + n + "-W_pose.png"]));

  // ---------- character creator ----------
  TB.characterCreator = function (startName) {
    TB.ensureStyle();
    return new Promise((resolve) => {
      const look = Object.assign({}, TB.S.look);
      let row = 0, t = 0;
      const items = ROWS.length + 1; // + Done
      const idx = (key) => Math.max(0, TB.STYLE_OPTS[key].findIndex((o) => o[1] === look[key]));
      const change = (r, d) => {
        const key = ROWS[r][0], opts = TB.STYLE_OPTS[key];
        look[key] = opts[(idx(key) + d + opts.length) % opts.length][1];
      };
      const scene = {
        full: true,
        update(dt) { t += dt; },
        draw() {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffe6f0"); g.addColorStop(1, "#dcecff");
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          TB.text("Create your Echoweaver", W / 2, 40, 64, "#3a2a48", "center", 900);
          // preview: turns around slowly
          TB.rr(120, 150, 640, 760, 40, "#fffaf2", "#3a2a48", 6);
          const dirs = ["down", "left", "up", "right"];
          const d = dirs[Math.floor(t / 1.6) % 4];
          if (TB.playerArtReady()) {
            TB.drawPlayerPose(look, 380, 800, 640);
            TB.drawPlayer(look, 600, 640, d, (t * 1.2) % 1, 2.4);
          } else TB.drawPerson(look, 440 - 32 * 5, 420, d, 0, 5);
          TB.text(startName ? startName : "", 440, 840, 44, "#3a2a48", "center", 800);
          // rows
          TB.hits = [];
          ROWS.forEach(([key, label], i) => {
            const y = 150 + i * 92, on = i === row;
            TB.rr(840, y, 960, 78, 22, on ? "#3a2a48" : "#fffaf2", "#3a2a48", 4);
            TB.text(label, 880, y + 18, 36, on ? "#fff" : "#3a2a48", "left", 800);
            const opt = TB.STYLE_OPTS[key][idx(key)];
            TB.text("<   " + opt[0] + "   >", 1560, y + 18, 36, on ? "#ffd36a" : "#7a6a88", "center", 800);
            if (/^#/.test(opt[1])) { ctx.fillStyle = opt[1]; ctx.beginPath(); ctx.arc(1760, y + 39, 20, 0, 7); ctx.fill(); ctx.strokeStyle = "#3a2a48"; ctx.lineWidth = 3; ctx.stroke(); }
            TB.hits.push({ x: 1380, y, w: 120, h: 78, fn: () => { row = i; change(i, -1); } });
            TB.hits.push({ x: 1620, y, w: 120, h: 78, fn: () => { row = i; change(i, 1); } });
            TB.hits.push({ x: 840, y, w: 540, h: 78, fn: () => { row = i; } });
          });
          const dy = 150 + ROWS.length * 92 + 10, on = row === ROWS.length;
          TB.rr(1120, dy, 400, 80, 26, on ? "#e0507a" : "#fffaf2", "#3a2a48", 5);
          TB.text("Done!", 1320, dy + 16, 44, on ? "#fff" : "#3a2a48", "center", 900);
          TB.hits.push({ x: 1120, y: dy, w: 400, h: 80, fn: () => { row = ROWS.length; scene.key("ok"); } });
          TB.text("Up/Down: pick a row  ·  Left/Right: change it  ·  Z: done", W / 2, H - 50, 26, "#7a6a88", "center", 700);
        },
        key(k) {
          if (k === "up") row = (row + items - 1) % items;
          if (k === "down") row = (row + 1) % items;
          if (row < ROWS.length && (k === "left" || k === "right")) change(row, k === "left" ? -1 : 1);
          if (k === "ok" && row === ROWS.length) { TB.hits = []; TB.S.look = look; TB.pop(scene); resolve(look); }
          else if (k === "ok") row = Math.min(ROWS.length, row + 1);
        },
      };
      TB.push(scene);
    });
  };

  // ---------- wardrobe menu ----------
  TB.wardrobe = async function () {
    TB.ensureStyle();
    const S = TB.S;
    while (true) {
      const opts = TB.SLOTS.map((sl) => sl + ": " + (S.gear[sl] ? TB.GEAR[S.gear[sl]].name : "(nothing)"));
      opts.push("Change my look", "Done");
      const p = await TB.choose(opts, "Wardrobe: pick a slot", { cancel: opts.length - 1 });
      if (p === opts.length - 1 || p < 0) return;
      if (p === opts.length - 2) { await TB.characterCreator(S.name); continue; }
      const slot = TB.SLOTS[p];
      const own = S.wardrobe.filter((id) => TB.GEAR[id] && TB.GEAR[id].slot === slot);
      if (!own.length) { await TB.say("You don't have anything to wear there yet. Look for gear on your journey!"); continue; }
      const labels = own.map((id) => TB.GEAR[id].name + (S.gear[slot] === id ? "  (wearing)" : ""));
      labels.push("Take it off", "Back");
      const q = await TB.choose(labels, slot, { cancel: labels.length - 1 });
      if (q < 0 || q === labels.length - 1) continue;
      if (q === labels.length - 2) { S.gear[slot] = null; continue; }
      S.gear[slot] = own[q];
      await TB.say(TB.GEAR[own[q]].name + ": " + TB.GEAR[own[q]].desc);
    }
  };
})(window.TB);
