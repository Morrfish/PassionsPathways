// Taleborn: title screen and start-up.
window.TB = window.TB || {};
(function (TB) {
  "use strict";
  const ctx = TB.ctx, W = TB.W, H = TB.H;

  const LOGO = "../assets/logo/taleborn_logo.png";
  TB.preload([LOGO]);
  // app version on the title screen, so we can tell which APK is on the phone (owner 2026-12-01: updates wouldn't install)
  let appVersion = "";
  try {
    const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (A && A.getInfo) A.getInfo().then((i) => { appVersion = "Version " + i.version + " (" + i.build + ")"; }).catch(() => {});
  } catch (e) { /* not the Android app */ }
  function titleScreen() {
    return new Promise((resolve) => {
      const opts = TB.hasSave() ? ["Continue", "New Game", "Restore Save", "Debug Mode"] : ["New Game", "Restore Save", "Debug Mode"];
      const dbgLabel = () => "Debug Mode: " + (TB.debugOn() ? "ON" : "OFF");
      let sel = 0, t = 0;
      const parade = PARADE;
      const scene = {
        full: true,
        update(dt) { t += dt; },
        draw() {
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffd6e6"); g.addColorStop(0.6, "#fff2f7"); g.addColorStop(1, "#d6ecff");
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
          for (let i = 0; i < 40; i++) {
            const x = ((i * 211 + t * 30 * (1 + (i % 3))) % (W + 100)) - 50, y = ((i * 97 + t * 50) % H);
            ctx.fillStyle = "rgba(255,160,195,0.7)"; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, i + t, 0, 7); ctx.fill();
          }
          // the Taleborn logo (falls back to the drawn title until the image has loaded)
          const logo = TB.img(LOGO);
          if (logo) {
            const lw = 1260, lh = lw * logo.naturalHeight / logo.naturalWidth;
            ctx.drawImage(logo, W / 2 - lw / 2, 40 + Math.sin(t * 1.2) * 6, lw, lh);
          } else {
            TB.text("TALEBORN", W / 2, 165, 150, "#3a2a48", "center", 900);
            TB.text("The Six Realms", W / 2, 330, 64, "#e0507a", "center", 800);
          }
          // after the credits the subtitle changes for good: ~~Six~~ Seven Realms
          let seven = false; try { seven = localStorage.getItem("taleborn_seven_realms") === "1"; } catch (e) { /* none */ }
          if (seven) {
            ctx.save(); ctx.translate(W - 330, 110); ctx.rotate(-0.12);
            TB.rr(-250, -60, 500, 120, 20, "rgba(40,10,20,0.85)", "#c8202e", 6);
            TB.text("Six", -150, -42, 48, "#c8b8c0", "center", 800); ctx.fillStyle = "#e0202e"; ctx.fillRect(-200, -16, 100, 8);
            TB.text("SEVEN REALMS", 60, -36, 56, "#ff4a5a", "center", 900);
            ctx.restore();
          }
          parade.forEach((s, i) => TB.drawCreature(s, "front", 60 + i * 300, 560 + Math.sin(t * 3 + i) * 10, 260));
          TB.hits = [];
          // buttons in one row so every option (incl. Debug Mode) is always on screen
          const gap = 40, bw = Math.min(480, (W - 120) / opts.length - gap), y = 860, x0 = W / 2 - (opts.length * bw + (opts.length - 1) * gap) / 2;
          opts.forEach((o, i) => {
            const x = x0 + i * (bw + gap), on = i === sel;
            TB.rr(x, y, bw, 84, 26, on ? "#3a2a48" : "#fffaf2", "#3a2a48", 5);
            TB.text(o === "Debug Mode" ? dbgLabel() : o, x + bw / 2, y + 18, 42, on ? "#fff" : "#3a2a48", "center", 800);
            TB.hits.push({ x, y, w: bw, h: 84, fn: () => { sel = i; scene.key("ok"); } });
          });
          if (appVersion) TB.text(appVersion, W - 30, 20, 26, "#7a6a88", "right", 700);
          TB.text(TB.padActive && !TB.handheld ? "Controller: D-pad / stick to move  ·  A to pick and talk  ·  B to go back  ·  Start for the menu  ·  Hold X to run  ·  Select keeps running on" : TB.handheld ? "D-pad to move  ·  A to pick and talk  ·  B to go back  ·  Start for the menu  ·  Select turns running on or off" : "Arrows / WASD to move  ·  Z, Space or Enter to pick and talk  ·  Esc for the menu  ·  Shift to run  ·  F9: Debug page", W / 2, H - 50, 26, "#7a6a88", "center", 700);
        },
        key(k) {
          if (k === "up" || k === "left") sel = (sel + opts.length - 1) % opts.length;
          if (k === "down" || k === "right") sel = (sel + 1) % opts.length;
          if (k === "ok" && opts[sel] === "Debug Mode") { TB.setDebug(!TB.debugOn()); return; }
          if (k === "ok") { TB.hits = []; TB.pop(scene); resolve(opts[sel]); }
        },
      };
      TB.push(scene);
    });
  }

  const PARADE = ["001_kipkip", "038_capup", "006_kunikit", "055_gigglet", "021_fledgedge", "070_cindrel"];
  function bootLoad() {
    const urls = [LOGO].concat(PARADE.map((k) => TB.spriteUrl(k, "front")), TB.playerBaseUrls ? TB.playerBaseUrls() : []);
    if (TB.artLoaded(urls)) return Promise.resolve();
    let p = 0, t = 0;
    const scene = { full: true, update(dt) { t += dt; }, draw() { TB.drawLoading(t, p); }, key() {} };
    TB.push(scene);
    return TB.waitArt(urls, 15000, (d, n) => { p = d / n; }).then(() => TB.pop(scene));
  }
  // Restore Save on the title screen: from a save file, or from an old save code
  async function restoreSave() {
    const p = await TB.choose(["From a save file", "From a save code", "Back"], "Restore a save? It replaces the save on this device.", { cancel: 2 });
    if (p === 0) {
      const r = await TB.importSaveFile();
      if (r === "cancel") return false;
      await TB.say(r === "ok" ? "Save restored! Welcome back, Echoweaver." : "That file isn't a Taleborn save. Make one with Menu > Back Up Save > Save file, then try again.");
      return r === "ok";
    }
    if (p === 1) {
      const ok = await TB.importSave();
      await TB.say(ok ? "Save restored! Welcome back, Echoweaver." : "That didn't look like a Taleborn save code. Copy the code from Menu > Back Up Save first, then try again.");
      return ok;
    }
    return false;
  }

  async function start() {
    TB.startLoop();
    // load the title screen's art and the player's layers first, behind a loading bar, so the drawn
    // circle stand-ins never show before the real sprites (owner 2026-12-03)
    await bootLoad();
    // everything else loads quietly in the background, a few files at a time
    TB.backgroundLoad((TB.playerGearUrls ? TB.playerGearUrls() : []).concat(Object.keys(TB.CREATURES).flatMap((k) => ["front", "back", "icon", "follow"].map((kind) => TB.spriteUrl(k, kind)))));
    // the save file on the device and browser storage: the newer one wins, old saves move into a file
    try { await TB.syncSaveFile(); } catch (e) { console.warn("Taleborn: save file check failed", e); }
    let pick = await titleScreen();
    while (pick === "Restore Save") {
      const ok = await restoreSave();
      pick = ok ? "Continue" : await titleScreen();
    }
    TB.push(TB.world);
    if (pick === "Continue" && TB.load()) {
      TB.world.load(TB.S.map, TB.S.x, TB.S.y, TB.S.dir);
      TB.banner(TB.world.map.name);
    } else {
      TB.S = TB.newState();
      TB.S.name = await TB.askName("What's your name, Echoweaver?", "Wren");
      TB.ensureStyle();
      await TB.characterCreator(TB.S.name);
      TB.S.rivalName = (await TB.askName("And your best friend? They're your rival too.", "Sage")) || "Sage";
      TB.world.load("bakery", 8, 6, "up");
    }
  }
  TB.start = start;
  window.addEventListener("load", () => { if (!window.TB_NO_AUTOSTART) start(); });
})(window.TB);
