// Taleborn: the Ascension (evolution) animation.
// Built only from the two front sprites: the old Echo glows into a white silhouette, the old and new
// silhouettes flicker back and forth faster and faster, a flash, then the new Echo appears in colour.
// Pressing B (back) before the flash stops it. TB.ascendScene(oldSpecies, newSpecies, name) resolves
// true if the Echo Ascended, false if the player stopped it.
(function (TB) {
  const W = 1920, H = 1080;
  const ctx = TB.ctx;
  const silCache = {};

  // A white (or tinted) copy of a sprite, for the glowing silhouette.
  function silhouette(species, color) {
    const url = TB.spriteUrl(species, "front"), key = url + "|" + color;
    if (silCache[key]) return silCache[key];
    const im = TB.img(url);
    if (!im) return null;
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    return (silCache[key] = c);
  }

  // timeline, in seconds
  const T_GLOW = 1.0, T_MORPH = 2.2, T_FLASH = 6.0, T_REVEAL = 6.5, T_END = 8.0;
  const CX = W / 2, CY = 450, SIZE = 680;

  TB.ascendScene = function (oldSp, newSp, name) {
    if (TB.EVO_FAST) return Promise.resolve(true);
    TB.img(TB.spriteUrl(oldSp, "front")); TB.img(TB.spriteUrl(newSp, "front"));
    return new Promise((resolve) => {
      let t = 0, stopped = -1, finished = false;
      const motes = [];
      for (let i = 0; i < 60; i++) motes.push({ a: Math.random() * 7, r: 120 + Math.random() * 420, s: 0.3 + Math.random() * 0.9, z: 4 + Math.random() * 8 });
      const finish = (ok) => { if (finished) return; finished = true; TB.pop(scene); TB.clearKeys(); resolve(ok); };

      function drawSprite(sp, scale, alpha, sil) {
        const sz = SIZE * scale, x = CX - sz / 2, y = CY - sz / 2;
        ctx.save(); ctx.globalAlpha = alpha;
        if (sil) { const c = silhouette(sp, sil); if (c) ctx.drawImage(c, x, y, sz, sz); }
        else TB.drawCreature(sp, "front", x, y, sz, false, alpha);
        ctx.restore();
      }

      const scene = {
        full: true, modal: true,
        update(dt) {
          t += dt;
          if (stopped >= 0 && t - stopped > 1.4) finish(false);
          if (stopped < 0 && t >= T_END) finish(true);
        },
        key(k) {
          if ((k === "back" || k === "menu") && stopped < 0 && t < T_FLASH) stopped = t;
          else if (k === "ok" && stopped < 0 && t > T_REVEAL + 0.6) finish(true);
        },
        draw() {
          // backdrop: deep night that brightens as the light builds
          const glow = stopped >= 0 ? Math.max(0, 1 - (t - stopped) * 1.5) : Math.min(1, Math.max(0, (t - T_GLOW) / (T_FLASH - T_GLOW)));
          ctx.fillStyle = "#1c1430"; ctx.fillRect(0, 0, W, H);
          const rg = ctx.createRadialGradient(CX, CY, 40, CX, CY, 700 + glow * 300);
          rg.addColorStop(0, "rgba(255,236,190," + (0.25 + glow * 0.6) + ")");
          rg.addColorStop(0.5, "rgba(200,140,255," + (0.12 + glow * 0.3) + ")");
          rg.addColorStop(1, "rgba(28,20,48,0)");
          ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
          // light rays turning slowly behind the Echo
          if (glow > 0) {
            ctx.save(); ctx.translate(CX, CY); ctx.rotate(t * 0.25); ctx.globalAlpha = glow * 0.35; ctx.fillStyle = "#fff6dc";
            for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -900); ctx.lineTo(40, -900); ctx.fill(); }
            ctx.restore();
          }
          // rising motes of ink-light
          for (const m of motes) {
            const yy = CY + 300 - ((t * 120 * m.s + m.r) % 700), xx = CX + Math.cos(m.a + t * m.s) * m.r * 0.8;
            ctx.globalAlpha = 0.25 + glow * 0.6; ctx.fillStyle = m.z > 9 ? "#ffd27a" : "#ffffff";
            ctx.beginPath(); ctx.arc(xx, yy, m.z * (0.5 + glow * 0.5), 0, 7); ctx.fill();
          }
          ctx.globalAlpha = 1;

          if (stopped >= 0) {
            // stopped: the light fades and the old Echo is back in colour
            const k = Math.min(1, (t - stopped) / 0.6);
            drawSprite(oldSp, 1, 1, null);
            if (k < 1) drawSprite(oldSp, 1, 1 - k, "#ffffff");
          } else if (t < T_GLOW) {
            drawSprite(oldSp, 1, 1, null);
          } else if (t < T_MORPH) {
            // the old Echo fills with light
            const k = (t - T_GLOW) / (T_MORPH - T_GLOW);
            drawSprite(oldSp, 1, 1, null); drawSprite(oldSp, 1, k, "#ffffff");
          } else if (t < T_FLASH) {
            // flicker between the two shapes, faster and faster, sizes swapping
            const k = (t - T_MORPH) / (T_FLASH - T_MORPH);
            const phase = Math.sin((t - T_MORPH) * (3 + k * k * 28) * Math.PI);
            const showNew = phase > 0;
            const pulse = 1 + Math.sin(t * 9) * 0.03;
            drawSprite(showNew ? newSp : oldSp, (showNew ? 0.9 + k * 0.1 : 1 - k * 0.1) * pulse, 1, "#ffffff");
          } else if (t < T_REVEAL) {
            drawSprite(newSp, 1, 1, "#ffffff");
          } else {
            const k = Math.min(1, (t - T_REVEAL) / 0.5);
            drawSprite(newSp, 1, 1, null);
            if (k < 1) drawSprite(newSp, 1, 1 - k, "#ffffff");
            // a burst of sparkles
            const b = t - T_REVEAL;
            for (let i = 0; i < 18; i++) {
              const a = (i / 18) * Math.PI * 2, d = 180 + b * 420;
              ctx.globalAlpha = Math.max(0, 1 - b / 1.3);
              TB.text("✦", CX + Math.cos(a) * d - 16, CY + Math.sin(a) * d * 0.8 - 20, 44, i % 2 ? "#ffd27a" : "#ffb3cf");
            }
            ctx.globalAlpha = 1;
          }
          // white flash at the moment of change
          if (stopped < 0 && t > T_FLASH - 0.25 && t < T_REVEAL + 0.5) {
            const f = t < T_FLASH ? (t - (T_FLASH - 0.25)) / 0.25 : 1 - (t - T_FLASH) / (T_REVEAL + 0.5 - T_FLASH);
            ctx.fillStyle = "rgba(255,255,255," + Math.max(0, Math.min(1, f)) + ")"; ctx.fillRect(0, 0, W, H);
          }
          // caption
          TB.rr(260, 900, W - 520, 120, 24, "rgba(20,14,34,0.75)");
          let msg;
          if (stopped >= 0) msg = "Huh? " + name + " stopped Ascending.";
          else if (t < T_REVEAL) msg = "What? " + name + " is Ascending!";
          else msg = name + " Ascended into " + TB.CREATURES[newSp].name + "!";
          TB.text(msg, W / 2, 938, 44, "#fff", "center", 800);
          if (stopped < 0 && t < T_FLASH) TB.text("Press B to stop it", W / 2, 990, 26, "#c8b8e8", "center", 600);
        },
      };
      TB.push(scene);
    });
  };
})(window.TB);
