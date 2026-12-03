// Taleborn: themed partner cards for the two starter pickers (the Professor's trio and Grandpa's six pages).
// Owner 2026-12-03: "these backgrounds should be more than just rectangles, they should look cooler."
// Each card has its own element scene (embers, bubbles, leaves, sparks, petals, comic dots, film, rays, pixels, fog),
// a framed ticket shape with corner gems, a glowing pedestal under the Echo and a ribbon name plate.
// When ChatGPT's card art (UI-46..UI-55, WORLD_ART_PROMPTS.md) is in assets/ui/ and art_manifest.js, it replaces the
// drawn scene; the pedestal glow, frame highlight and name plate stay drawn so the words are printed by the game.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx;

  const THEMES = {
    fire:    { a: "#3a0c06", b: "#b8361a", c: "#ffb447", glow: "#ff8a2a", rim: "#ffd27a", art: "UI-46_card_fire" },
    water:   { a: "#081c46", b: "#2370c2", c: "#9be6ff", glow: "#4ec4ff", rim: "#c4f0ff", art: "UI-47_card_water" },
    grass:   { a: "#0f3212", b: "#3a9436", c: "#d4f58a", glow: "#8ee86a", rim: "#e8ffb4", art: "UI-48_card_grass" },
    mystery: { a: "#220c46", b: "#6a34b8", c: "#ffe85a", glow: "#ffd23a", rim: "#fff2a0", art: "UI-49_card_mystery" },
    ki:      { a: "#3e0e2a", b: "#d65476", c: "#ffd6e2", glow: "#ff9ab8", rim: "#ffe6ee", art: "UI-50_card_ki" },
    cape:    { a: "#16246e", b: "#d0283a", c: "#ffe44a", glow: "#ff5a5a", rim: "#ffeb8e", art: "UI-51_card_cape" },
    toon:    { a: "#0e0e0e", b: "#5e5e5e", c: "#f4f0e4", glow: "#ffffff", rim: "#f4f0e4", art: "UI-52_card_toon" },
    divine:  { a: "#2e4e9e", b: "#e2ae3c", c: "#fff6c8", glow: "#ffe27a", rim: "#fff2b0", art: "UI-53_card_divine" },
    pixel:   { a: "#08122c", b: "#15705a", c: "#7aff9a", glow: "#3cd07a", rim: "#b4ffc8", art: "UI-54_card_pixel" },
    dread:   { a: "#0c1814", b: "#365646", c: "#bce4a4", glow: "#9ad8a0", rim: "#d4ecc8", art: "UI-55_card_dread" },
  };
  const BY_TYPE = {
    Fire: "fire", Blaze: "fire", Water: "water", Tide: "water", Grass: "grass", Verdant: "grass", "???": "mystery",
    Ki: "ki", Cape: "cape", Toon: "toon", Divine: "divine", Pixel: "pixel", Dread: "dread",
  };
  TB.CARD_THEMES = THEMES;

  // the card outline: a ticket with scooped corners
  function shape(x, y, w, h, c) {
    ctx.beginPath();
    ctx.moveTo(x + c, y); ctx.lineTo(x + w - c, y);
    ctx.arc(x + w, y, c, Math.PI, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h - c);
    ctx.arc(x + w, y + h, c, Math.PI * 1.5, Math.PI, true);
    ctx.lineTo(x + c, y + h);
    ctx.arc(x, y + h, c, 0, Math.PI * 1.5, true);
    ctx.lineTo(x, y + c);
    ctx.arc(x, y, c, Math.PI / 2, 0, true);
    ctx.closePath();
  }
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const wrapv = (v, m) => ((v % m) + m) % m;

  function dot(x, y, r, col, a) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function glowDot(x, y, r, col, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, col); g.addColorStop(0.35, col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
  }
  function bolt(x, y, len, a, col) {
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + len * 0.25, y + len * 0.35); ctx.lineTo(x - len * 0.05, y + len * 0.45); ctx.lineTo(x + len * 0.3, y + len);
    ctx.stroke();
  }
  function rays(cx, cy, n, r, spin, col, a) {
    ctx.globalAlpha = a; ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const a0 = spin + (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n * 0.9;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath(); ctx.fill();
    }
  }

  // ---------- the moving element scene inside each card ----------
  const FX = {
    fire(x, y, w, h, t, th) {
      const g = ctx.createLinearGradient(0, y + h * 0.55, 0, y + h);
      g.addColorStop(0, "rgba(255,120,30,0)"); g.addColorStop(1, "rgba(255,150,40,0.45)");
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // flame tongues along the bottom
      ctx.globalAlpha = 0.55; ctx.fillStyle = "#ff7a1e";
      ctx.beginPath(); ctx.moveTo(x, y + h);
      for (let i = 0; i <= 12; i++) {
        const fx = x + (i / 12) * w, fh = 40 + 26 * Math.sin(t * 3 + i * 1.7) + 18 * rnd(i);
        ctx.lineTo(fx - w / 24, y + h - fh * 0.4); ctx.lineTo(fx, y + h - fh);
      }
      ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 26; i++) {
        const sp = 40 + 50 * rnd(i + 3), px = x + rnd(i) * w + Math.sin(t * 2 + i) * 10;
        const py = y + h - wrapv(t * sp + rnd(i + 9) * h, h);
        const life = (py - y) / h;
        glowDot(px, py, 2 + 2.5 * rnd(i + 5), i % 3 ? "#ffb447" : "#ffef9a", 0.25 + 0.6 * life);
      }
      ctx.globalCompositeOperation = "source-over";
    },
    water(x, y, w, h, t, th) {
      // light caustics from the top
      ctx.globalAlpha = 0.16; ctx.fillStyle = "#c4f0ff";
      for (let i = 0; i < 5; i++) {
        const bx = x + w * (i + 0.5) / 5 + Math.sin(t * 0.8 + i) * 20;
        ctx.beginPath(); ctx.moveTo(bx - 14, y); ctx.lineTo(bx + 14, y); ctx.lineTo(bx + 60, y + h * 0.75); ctx.lineTo(bx + 10, y + h * 0.75); ctx.closePath(); ctx.fill();
      }
      // wave bands
      for (let k = 0; k < 3; k++) {
        ctx.globalAlpha = 0.22 + k * 0.1; ctx.fillStyle = k === 2 ? "#0e3d80" : "#2a86d8";
        const wy = y + h * (0.7 + k * 0.1);
        ctx.beginPath(); ctx.moveTo(x, y + h);
        for (let i = 0; i <= 24; i++) ctx.lineTo(x + (i / 24) * w, wy + Math.sin(t * (1.4 - k * 0.3) + i * 0.7 + k) * 8);
        ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      }
      ctx.lineWidth = 2.5; ctx.strokeStyle = "#dff8ff";
      for (let i = 0; i < 18; i++) {
        const sp = 30 + 40 * rnd(i + 1), r = 3 + 7 * rnd(i + 2);
        const px = x + rnd(i) * w + Math.sin(t * 2.2 + i) * 8, py = y + h - wrapv(t * sp + rnd(i + 7) * h, h);
        ctx.globalAlpha = 0.25 + 0.5 * ((py - y) / h);
        ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke();
        dot(px - r * 0.35, py - r * 0.35, r * 0.25, "#ffffff", 0.7);
      }
    },
    grass(x, y, w, h, t, th) {
      // hills and grass blades
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#5fb848";
      ctx.beginPath(); ctx.ellipse(x + w * 0.25, y + h, w * 0.5, h * 0.22, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#2f7a2c"; ctx.beginPath(); ctx.ellipse(x + w * 0.8, y + h, w * 0.55, h * 0.17, 0, Math.PI, 0); ctx.fill();
      ctx.globalAlpha = 0.75; ctx.strokeStyle = "#9ee070"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let i = 0; i < 30; i++) {
        const bx = x + (i / 30) * w + rnd(i) * 8, bh = 16 + 22 * rnd(i + 4), sway = Math.sin(t * 1.6 + i * 0.5) * 6;
        ctx.beginPath(); ctx.moveTo(bx, y + h); ctx.quadraticCurveTo(bx, y + h - bh * 0.6, bx + sway, y + h - bh); ctx.stroke();
      }
      // falling leaves
      for (let i = 0; i < 12; i++) {
        const sp = 22 + 22 * rnd(i + 2), py = y + wrapv(t * sp + rnd(i + 5) * h, h);
        const px = x + rnd(i) * w + Math.sin(t * 1.3 + i * 2) * 22, rot = t * (1 + rnd(i)) + i;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.globalAlpha = 0.85;
        ctx.fillStyle = i % 3 ? "#8ee86a" : "#d4f58a";
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(8, 0, 0, 9); ctx.quadraticCurveTo(-8, 0, 0, -9); ctx.fill();
        ctx.strokeStyle = "#2f7a2c"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
        ctx.restore();
      }
    },
    mystery(x, y, w, h, t, th) {
      // swirl of stars and a crackle of lightning
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 30; i++) {
        const a = rnd(i) * 7 + t * (0.2 + 0.3 * rnd(i + 1)), r = (0.15 + 0.5 * rnd(i + 2)) * w;
        const px = x + w / 2 + Math.cos(a) * r, py = y + h * 0.42 + Math.sin(a) * r * 0.9;
        glowDot(px, py, 1.5 + 2 * rnd(i + 3), "#fff2a0", 0.35 + 0.35 * Math.sin(t * 4 + i));
      }
      ctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < 4; i++) {
        const cyc = t * 1.3 + i * 0.77, k = Math.floor(cyc), on = cyc - k < 0.22;
        if (!on) continue;
        bolt(x + w * (0.12 + 0.76 * rnd(k * 7 + i)), y + h * (0.05 + 0.5 * rnd(k * 3 + i)), 60 + 40 * rnd(k + i), 0.9, "#ffe85a");
      }
      ctx.font = "900 34px " + TB.FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#c9a8ff";
      for (let i = 0; i < 5; i++) {
        const py = y + h - wrapv(t * 18 + rnd(i) * h, h), px = x + rnd(i + 11) * w;
        ctx.globalAlpha = 0.18 + 0.12 * Math.sin(t * 2 + i); ctx.fillText("?", px, py);
      }
    },
    ki(x, y, w, h, t, th) {
      // a big rising sun and drifting cherry petals
      const g = ctx.createRadialGradient(x + w / 2, y + h * 0.4, 0, x + w / 2, y + h * 0.4, w * 0.48);
      g.addColorStop(0, "rgba(255,200,170,0.7)"); g.addColorStop(1, "rgba(255,120,140,0)");
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#3e0e2a";
      ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.3, y + h * 0.72); ctx.lineTo(x + w * 0.5, y + h * 0.82);
      ctx.lineTo(x + w * 0.78, y + h * 0.68); ctx.lineTo(x + w, y + h * 0.8); ctx.lineTo(x + w, y + h); ctx.fill();
      for (let i = 0; i < 16; i++) {
        const sp = 20 + 26 * rnd(i + 2), py = y + wrapv(t * sp + rnd(i + 5) * h, h);
        const px = x + wrapv(rnd(i) * w + t * 14 + Math.sin(t + i) * 16, w), rot = t * 2 + i;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 3 + i));
        ctx.globalAlpha = 0.9; ctx.fillStyle = i % 2 ? "#ffc2d4" : "#ffe6ee";
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, 7); ctx.fill(); ctx.restore();
      }
    },
    cape(x, y, w, h, t, th) {
      rays(x + w / 2, y + h * 0.42, 16, h, t * 0.25, "#ffe44a", 0.18);
      // halftone dots, bigger toward the bottom
      ctx.fillStyle = "#16246e";
      for (let gy = 0; gy < h; gy += 14) for (let gx = (gy / 14) % 2 ? 7 : 0; gx < w; gx += 14) {
        const r = 0.5 + 3.5 * (gy / h);
        ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(x + gx, y + gy, r, 0, 7); ctx.fill();
      }
      // speed lines
      ctx.globalAlpha = 0.5; ctx.strokeStyle = "#fff6d0"; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const ly = y + h * (0.15 + 0.12 * i), lx = x + wrapv(t * 220 + rnd(i) * w * 2, w * 2) - w * 0.5;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 50 + 40 * rnd(i + 1), ly); ctx.stroke();
      }
    },
    toon(x, y, w, h, t, th) {
      const g = ctx.createRadialGradient(x + w / 2, y + h * 0.42, 10, x + w / 2, y + h * 0.42, w * 0.75);
      g.addColorStop(0, "rgba(240,236,220,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // film strip edges with sprocket holes that roll by
      ctx.globalAlpha = 0.9; ctx.fillStyle = "#050505"; ctx.fillRect(x, y, 22, h); ctx.fillRect(x + w - 22, y, 22, h);
      ctx.fillStyle = "#d8d2c0"; const off = wrapv(t * 60, 30);
      for (let sy = y - 30 + off; sy < y + h; sy += 30) { ctx.fillRect(x + 6, sy, 10, 14); ctx.fillRect(x + w - 16, sy, 10, 14); }
      // scratches and flicker
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const k = Math.floor(t * 8 + i * 13); ctx.globalAlpha = 0.25 * rnd(k);
        const sx = x + 30 + rnd(k + i) * (w - 60); ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 4, y + h); ctx.stroke();
      }
      ctx.globalAlpha = 0.06 * rnd(Math.floor(t * 12)); ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, w, h);
    },
    divine(x, y, w, h, t, th) {
      rays(x + w / 2, y - 20, 9, h * 1.2, Math.PI * 0.2 + Math.sin(t * 0.5) * 0.08, "#fff6c8", 0.16);
      ctx.globalAlpha = 0.8; ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 7; i++) {
        const cx = x + wrapv(rnd(i) * w + t * 10, w + 80) - 40, cy = y + h * (0.78 + 0.08 * rnd(i + 3));
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.arc(cx + 22, cy + 6, 18, 0, 7); ctx.arc(cx - 20, cy + 8, 16, 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 18; i++) {
        const py = y + h - wrapv(t * (12 + 14 * rnd(i)) + rnd(i + 4) * h, h), px = x + rnd(i + 8) * w;
        glowDot(px, py, 2, "#ffe27a", 0.5 + 0.4 * Math.sin(t * 3 + i));
      }
      ctx.globalCompositeOperation = "source-over";
    },
    pixel(x, y, w, h, t, th) {
      ctx.globalAlpha = 0.18; ctx.strokeStyle = "#7aff9a"; ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 24) { ctx.beginPath(); ctx.moveTo(x + gx, y); ctx.lineTo(x + gx, y + h); ctx.stroke(); }
      for (let gy = 0; gy <= h; gy += 24) { ctx.beginPath(); ctx.moveTo(x, y + gy); ctx.lineTo(x + w, y + gy); ctx.stroke(); }
      // stepped pixel hills
      ctx.globalAlpha = 0.7; ctx.fillStyle = "#1f9a4e";
      for (let i = 0; i < w / 24; i++) { const bh = 24 * (1 + Math.floor(3 * rnd(i + 2))); ctx.fillRect(x + i * 24, y + h - bh, 24, bh); }
      ctx.fillStyle = "#3cd07a"; for (let i = 0; i < w / 24; i++) { const bh = 24 * (1 + Math.floor(3 * rnd(i + 2))); ctx.fillRect(x + i * 24, y + h - bh, 24, 6); }
      for (let i = 0; i < 14; i++) {
        const sp = 20 + 30 * rnd(i), py = y + h - wrapv(t * sp + rnd(i + 3) * h, h), px = x + Math.floor(rnd(i + 6) * w / 12) * 12;
        const s = 6 + 6 * Math.floor(2 * rnd(i + 1));
        ctx.globalAlpha = 0.4 + 0.5 * Math.round(wrapv(t * 2 + i, 1)); ctx.fillStyle = i % 4 ? "#7aff9a" : "#ffe85a";
        ctx.fillRect(px, py, s, s);
      }
    },
    dread(x, y, w, h, t, th) {
      // pine silhouettes, drifting fog and fireflies
      ctx.globalAlpha = 0.75; ctx.fillStyle = "#0a1410";
      for (let i = 0; i < 6; i++) {
        const px = x + (i + 0.3 * rnd(i)) * w / 5.5, ph = h * (0.25 + 0.2 * rnd(i + 2)), pw = 26 + 16 * rnd(i + 4);
        ctx.beginPath(); ctx.moveTo(px, y + h - ph); ctx.lineTo(px + pw, y + h); ctx.lineTo(px - pw, y + h); ctx.fill();
      }
      for (let i = 0; i < 5; i++) {
        const fx = x + wrapv(rnd(i) * w * 1.6 + t * (10 + 8 * rnd(i + 1)), w * 1.6) - w * 0.3, fy = y + h * (0.55 + 0.4 * rnd(i + 3));
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 90);
        g.addColorStop(0, "rgba(200,230,210,0.35)"); g.addColorStop(1, "rgba(200,230,210,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(fx, fy, 120, 45, 0, 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) {
        const px = x + rnd(i) * w + Math.sin(t * 0.9 + i * 2) * 18, py = y + h * (0.15 + 0.6 * rnd(i + 5)) + Math.cos(t * 0.7 + i) * 14;
        glowDot(px, py, 2.2, "#d8ff9a", Math.max(0, Math.sin(t * 1.7 + i * 1.3)) * 0.9);
      }
      ctx.globalCompositeOperation = "source-over";
    },
  };

  // TB.pickCard({ x, y, w, h, type, sel, name, label, drawMon(cx, monBottom) })
  // type is the label's element (Fire/Water/Grass/??? or a genre type). Returns the creature's centre/bottom line.
  TB.pickCard = function (o) {
    const th = THEMES[BY_TYPE[o.type]] || THEMES.mystery, fx = FX[BY_TYPE[o.type]] || FX.mystery;
    const t = performance.now() / 1000, sel = !!o.sel;
    const lift = sel ? -12 + Math.sin(t * 2) * 3 : 0;
    const x = o.x, y = o.y + lift, w = o.w, h = o.h, c = 22;
    const cx = x + w / 2, monBottom = y + h * 0.66;
    ctx.save();
    // glow aura behind the chosen card
    if (sel) {
      ctx.save(); ctx.shadowColor = th.glow; ctx.shadowBlur = 46 + 12 * Math.sin(t * 3);
      shape(x, y, w, h, c); ctx.fillStyle = th.glow; ctx.fill(); ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = 0.5; shape(x + 6, y + 10, w, h, c); ctx.fillStyle = "#0a0410"; ctx.fill(); ctx.restore();
    }
    // the scene
    ctx.save(); shape(x, y, w, h, c); ctx.clip();
    const art = TB.artHas && TB.artHas("ui/" + th.art + ".png") ? TB.img("../assets/ui/" + th.art + ".png") : null;
    if (art) ctx.drawImage(art, x, y, w, h);
    else {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, th.a); g.addColorStop(1, th.b);
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      fx(x, y, w, h, t, th);
      ctx.globalAlpha = 1;
    }
    // spotlight + slow rays behind the Echo
    const halo = ctx.createRadialGradient(cx, monBottom - h * 0.2, 0, cx, monBottom - h * 0.2, w * 0.55);
    halo.addColorStop(0, th.c); halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = sel ? 0.55 : 0.3; ctx.fillStyle = halo; ctx.fillRect(x, y, w, h);
    if (sel) rays(cx, monBottom - h * 0.2, 14, w, t * 0.4, th.c, 0.12);
    // pedestal
    ctx.globalAlpha = 1;
    const pw = Math.min(w * 0.3, 104), ph = pw * 0.24, py = monBottom - 4;
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(cx, py + ph * 0.9, pw * 1.05, ph * 1.05, 0, 0, 7); ctx.fill();
    const sg = ctx.createLinearGradient(cx - pw, 0, cx + pw, 0);
    sg.addColorStop(0, "#2a1a34"); sg.addColorStop(0.5, "#6a5478"); sg.addColorStop(1, "#2a1a34");
    const depth = ph * 0.8;
    ctx.fillStyle = sg; ctx.fillRect(cx - pw, py, pw * 2, depth);
    ctx.beginPath(); ctx.ellipse(cx, py + depth, pw, ph, 0, 0, Math.PI); ctx.fill();
    const tg = ctx.createRadialGradient(cx, py, 0, cx, py, pw);
    tg.addColorStop(0, th.c); tg.addColorStop(0.7, th.glow); tg.addColorStop(1, th.b);
    ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(cx, py, pw, ph, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = th.rim; ctx.lineWidth = 3; ctx.stroke();
    const pulse = (t * 0.8) % 1;
    ctx.globalAlpha = sel ? (1 - pulse) * 0.8 : 0; ctx.strokeStyle = th.c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, py, pw * (1 + pulse * 0.5), ph * (1 + pulse * 0.5), 0, 0, 7); ctx.stroke();
    // darker floor for the name plate
    ctx.globalAlpha = 1;
    const fg = ctx.createLinearGradient(0, y + h * 0.7, 0, y + h); fg.addColorStop(0, "rgba(10,4,16,0)"); fg.addColorStop(1, "rgba(10,4,16,0.55)");
    ctx.fillStyle = fg; ctx.fillRect(x, y, w, h);
    if (!sel) { ctx.fillStyle = "rgba(20,10,30,0.3)"; ctx.fillRect(x, y, w, h); }
    // shine sweep across the chosen card
    if (sel) {
      const sx = x - w + ((t * 0.5) % 1.6) * w * 2;
      const sh = ctx.createLinearGradient(sx, y, sx + 80, y + 80);
      sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,0.22)"); sh.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sh; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    // frame: dark plum outline, element-coloured inner trim, corner gems and a crest
    shape(x, y, w, h, c); ctx.lineWidth = sel ? 9 : 7; ctx.strokeStyle = "#2a1a34"; ctx.stroke();
    shape(x + 9, y + 9, w - 18, h - 18, c - 4); ctx.lineWidth = sel ? 3.5 : 2.5; ctx.strokeStyle = sel ? th.rim : "rgba(255,240,220,0.55)"; ctx.stroke();
    const gem = (gx, gy, r) => {
      ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx + r, gy); ctx.lineTo(gx, gy + r); ctx.lineTo(gx - r, gy); ctx.closePath();
      ctx.fillStyle = sel ? th.glow : "#8a7a98"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#2a1a34"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.arc(gx - r * 0.25, gy - r * 0.3, r * 0.22, 0, 7); ctx.fill();
    };
    gem(x + 14, y + 14, 9); gem(x + w - 14, y + 14, 9); gem(x + 14, y + h - 14, 9); gem(x + w - 14, y + h - 14, 9);
    gem(cx, y + 2, sel ? 15 : 12);
    // the Echo
    if (o.drawMon) o.drawMon(cx, monBottom);
    // ribbon name plate
    const bw = Math.min(w - 30, 260), bh = 62, bx = cx - bw / 2, by = y + h - bh - 38, n = 14;
    ctx.beginPath();
    ctx.moveTo(bx - n, by + 8); ctx.lineTo(bx + 6, by + 8); ctx.lineTo(bx + 6, by + bh + 6); ctx.lineTo(bx - n, by + bh + 6); ctx.lineTo(bx - n + 10, by + 8 + (bh - 2) / 2); ctx.closePath();
    ctx.moveTo(bx + bw + n, by + 8); ctx.lineTo(bx + bw - 6, by + 8); ctx.lineTo(bx + bw - 6, by + bh + 6); ctx.lineTo(bx + bw + n, by + bh + 6); ctx.lineTo(bx + bw + n - 10, by + 8 + (bh - 2) / 2); ctx.closePath();
    ctx.fillStyle = sel ? th.b : "#4a3a58"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#2a1a34"; ctx.stroke();
    TB.rr(bx, by, bw, bh, 10, sel ? "#fff7e2" : "#e9dcc4", "#2a1a34", 4);
    TB.rr(bx + 5, by + 5, bw - 10, bh - 10, 7, null, sel ? th.glow : "rgba(58,42,72,0.35)", 2);
    TB.text(o.name, cx, by + 10, sel ? 38 : 32, "#3a2a48", "center", 800);
    // element tag under the plate
    if (o.label) {
      ctx.font = "800 22px " + TB.FONT; const lw = ctx.measureText(o.label).width + 28;
      TB.rr(cx - lw / 2, by + bh + 4, lw, 30, 15, sel ? th.glow : "#6a5a78", "#2a1a34", 3);
      TB.text(o.label, cx, by + bh + 7, 22, sel ? "#2a1a34" : "#f4ead8", "center", 800);
    }
    ctx.restore();
    return { cx, monBottom };
  };
})(window.TB);
