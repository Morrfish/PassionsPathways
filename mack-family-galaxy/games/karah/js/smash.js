// Smash Mode: the secret unlock shared by the whole Mack Family Galaxy library (key "mfg-smash" = "1").
// Here: is it unlocked, the secret code, the purple and green colours, and the stand-in pictures drawn with code
// (the album's stage, its cover, the Smash Guitar) until painted ones are put in. Nothing here shows while it is locked.
(function () {
  "use strict";
  var KG = window.KG;
  var KEY = "mfg-smash", on = false;
  function read() {
    if (KG.Q.smash === "1") return true;           // ?smash=1 forces it on for a test (the key is not written)
    if (KG.Q.smash === "0") return false;          // ?smash=0 forces it off
    try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  on = read();
  KG.smashOn = function () { return on; };
  KG.smashRefresh = function () { if (!on) on = read(); return on; };
  // the secret code: COURTNEE SMASH (big or small letters, with or without the space)
  KG.smashCode = function (txt) {
    if (String(txt || "").toUpperCase().replace(/[^A-Z]/g, "") !== "COURTNEESMASH") return false;
    try { localStorage.setItem(KEY, "1"); } catch (e) { /* private window: unlocked until the page closes */ }
    on = KG.Q.smash !== "0";
    return true;
  };
  // is the Smash Guitar switched on (alone)? Only ever true while Smash Mode is unlocked
  KG.smashSkin = function () { return on && !!(KG.save.smash && KG.save.smash.skin); };

  var P = "#7b2ff7", G = "#3ddc4a";
  KG.SMASH = {
    purple: P, green: G,
    lanes: [P, G, "#b46bff", G, P],                                    // the lanes on the screen: purple, green, purple...
    // the phone's lane buttons: the same idea in the two colours the phone has painted buttons for (purple and lime)
    phone: ["#9a4dff", "#7ddc2a", "#9a4dff", "#7ddc2a", "#9a4dff"]
  };

  // ---- painted pictures. When a painted file is put into the game folder, add its name here (no ".webp") and the
  // stand-in drawn below is not used any more:
  //   "sprites/venue-09"      the Smash Hits stage (1024 x 683, like the other venues)
  //   "sprites/smash-cover"   the album cover (512 x 512)
  //   "sprites/smash-guitar"  the Smash Guitar (300 x 300, see-through background)
  var PAINTED = ["sprites/venue-09", "sprites/smash-cover", "sprites/smash-guitar"];
  PAINTED.forEach(function (n) { KG.HAVE[n] = true; });

  // ---- stand-ins, drawn once when first asked for
  var made = {};
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function crack(g, x, y, ang, len, w, r) {              // a jagged crack that forks
    var px = x, py = y, n = Math.max(3, Math.round(len / 26));
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    for (var i = 0; i < n; i++) {
      ang += (r() - 0.5) * 0.9; px += Math.cos(ang) * len / n; py += Math.sin(ang) * len / n; g.lineTo(px, py);
      if (w > 2.2 && r() < 0.4) { g.stroke(); crack(g, px, py, ang + (r() < 0.5 ? -0.8 : 0.8), len * 0.4, w * 0.55, r); g.lineWidth = w; g.beginPath(); g.moveTo(px, py); }
    }
    g.stroke();
  }
  function burst(g, x, y, r0, r1, n, rot) { g.beginPath(); for (var i = 0; i < n * 2; i++) { var a = rot + i * Math.PI / n, rr = i % 2 ? r0 : r1; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

  function venue() {
    var c = canvas(1024, 683), g = c.getContext("2d"), r = rnd(77), i, x, y, gr;
    gr = g.createLinearGradient(0, 0, 0, 683); gr.addColorStop(0, "#1b0b38"); gr.addColorStop(0.55, "#3a1670"); gr.addColorStop(1, "#160a2c"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 683);
    // a wall of big purple blocks
    for (y = 0; y < 430; y += 54) for (x = (y / 54) % 2 ? -64 : 0; x < 1024; x += 128) {
      g.fillStyle = "rgba(" + Math.round(70 + r() * 40) + "," + Math.round(30 + r() * 22) + "," + Math.round(130 + r() * 50) + ",0.55)"; g.fillRect(x + 3, y + 3, 122, 48);
      g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x + 3, y + 3, 122, 6);
    }
    // the big hole smashed through the wall, with a green glow behind it
    gr = g.createRadialGradient(512, 190, 10, 512, 190, 330); gr.addColorStop(0, "rgba(160,255,150,0.95)"); gr.addColorStop(0.3, "rgba(61,220,74,0.6)"); gr.addColorStop(1, "rgba(61,220,74,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 520);
    g.save(); g.translate(512, 190);
    g.beginPath(); for (i = 0; i < 22; i++) { var a = i / 22 * Math.PI * 2, rr = 118 + r() * 46; g.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr * 0.92); } g.closePath();
    gr = g.createRadialGradient(0, 0, 10, 0, 0, 170); gr.addColorStop(0, "#eaffd8"); gr.addColorStop(0.5, "#6df07a"); gr.addColorStop(1, "#1c8a3a"); g.fillStyle = gr; g.fill();
    g.lineWidth = 10; g.strokeStyle = "#12061f"; g.stroke();
    g.fillStyle = "rgba(255,255,255,0.75)"; burst(g, 0, 0, 30, 104, 9, 0.2); g.fill();          // the flash in the middle
    g.restore();
    g.strokeStyle = "#12061f"; g.lineCap = "round"; g.lineJoin = "round";
    for (i = 0; i < 12; i++) { var an = i / 12 * Math.PI * 2 + r() * 0.3; crack(g, 512 + Math.cos(an) * 150, 190 + Math.sin(an) * 110, an, 150 + r() * 170, 7, r); }
    g.strokeStyle = "rgba(125,255,140,0.5)"; for (i = 0; i < 12; i++) { var an2 = i / 12 * Math.PI * 2 + 0.26; crack(g, 512 + Math.cos(an2) * 156, 190 + Math.sin(an2) * 116, an2, 110 + r() * 90, 2.5, r); }
    // banners left and right, and a row of lamps
    [[120, 0], [904, 1]].forEach(function (b) {
      g.fillStyle = b[1] ? "#2fbf46" : "#7b2ff7"; g.beginPath(); g.moveTo(b[0] - 62, 0); g.lineTo(b[0] + 62, 0); g.lineTo(b[0] + 62, 300); g.lineTo(b[0], 258); g.lineTo(b[0] - 62, 300); g.closePath(); g.fill();
      g.lineWidth = 6; g.strokeStyle = "#12061f"; g.stroke();
      g.fillStyle = b[1] ? "#7b2ff7" : "#3ddc4a"; burst(g, b[0], 128, 20, 46, 8, 0.4); g.fill(); g.lineWidth = 4; g.stroke();
    });
    g.fillStyle = "#12061f"; g.fillRect(0, 0, 1024, 16);
    for (i = 0; i < 9; i++) { x = 250 + i * 66; g.fillStyle = "#12061f"; g.fillRect(x - 12, 12, 24, 26); g.fillStyle = i % 2 ? "#b9ffbf" : "#dcc2ff"; g.beginPath(); g.arc(x, 44, 11, 0, 7); g.fill(); gr = g.createRadialGradient(x, 44, 2, x, 44, 60); gr.addColorStop(0, i % 2 ? "rgba(61,220,74,0.5)" : "rgba(160,100,255,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - 60, 0, 120, 110); }
    // rubble along the bottom of the wall and a dark floor
    for (i = 0; i < 40; i++) { x = r() * 1024; y = 400 + r() * 40; var s = 10 + r() * 26; g.fillStyle = r() < 0.3 ? "#2a8a40" : "#4a2a86"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y - s * 0.7); g.lineTo(x + s * 1.6, y + s * 0.2); g.lineTo(x + s * 0.5, y + s * 0.6); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = "#12061f"; g.stroke(); }
    gr = g.createLinearGradient(0, 430, 0, 683); gr.addColorStop(0, "#241043"); gr.addColorStop(1, "#0e061c"); g.fillStyle = gr; g.fillRect(0, 440, 1024, 243);
    return c;
  }
  function cover() {
    var c = canvas(512, 512), g = c.getContext("2d"), r = rnd(5), i, gr;
    gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, "#8f45ff"); gr.addColorStop(1, "#2a0d5e"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(61,220,74,0.9)"; burst(g, 256, 256, 150, 300, 14, 0.1); g.fill();
    g.fillStyle = "#12061f"; g.beginPath(); g.arc(256, 256, 176, 0, 7); g.fill();                    // a record...
    g.strokeStyle = "rgba(200,170,255,0.35)"; g.lineWidth = 2; for (i = 0; i < 9; i++) { g.beginPath(); g.arc(256, 256, 78 + i * 11, 0, 7); g.stroke(); }
    g.fillStyle = G; g.beginPath(); g.arc(256, 256, 62, 0, 7); g.fill(); g.fillStyle = "#12061f"; g.beginPath(); g.arc(256, 256, 9, 0, 7); g.fill();
    g.strokeStyle = "#eaffd8"; g.lineCap = "round"; g.lineJoin = "round";                             // ...smashed right down the middle
    crack(g, 150, 96, 0.95, 420, 12, r);
    g.strokeStyle = G; crack(g, 150, 96, 0.95, 300, 4, rnd(5));
    g.fillStyle = "#fff"; burst(g, 150, 96, 14, 44, 7, 0.3); g.fill();
    g.lineWidth = 14; g.strokeStyle = "#12061f"; g.strokeRect(7, 7, 498, 498);
    return c;
  }
  function guitar() {
    var c = canvas(300, 300), g = c.getContext("2d"), i;
    g.translate(150, 150); g.rotate(-0.72); g.lineJoin = "round"; g.lineCap = "round";
    g.strokeStyle = "#12061f"; g.lineWidth = 9;
    g.fillStyle = "#3a1470"; g.fillRect(-13, -150, 26, 190); g.strokeRect(-13, -150, 26, 190);                 // neck
    g.fillStyle = P; g.beginPath(); g.moveTo(-22, -172); g.lineTo(26, -178); g.lineTo(20, -140); g.lineTo(-16, -140); g.closePath(); g.fill(); g.stroke();   // head
    g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-70, -10, -84, 40, -58, 62); g.bezierCurveTo(-92, 96, -50, 140, 0, 132); g.bezierCurveTo(50, 140, 92, 96, 58, 62); g.bezierCurveTo(84, 40, 70, -10, 0, 10); g.closePath();
    var gr = g.createLinearGradient(-70, 0, 70, 130); gr.addColorStop(0, "#a86bff"); gr.addColorStop(1, "#5a1fd0"); g.fillStyle = gr; g.fill(); g.stroke();
    g.fillStyle = "#12061f"; g.fillRect(-26, 96, 52, 12); g.fillRect(-22, 52, 44, 10);
    g.strokeStyle = G; g.lineWidth = 3; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-9 + i * 6, -146); g.lineTo(-15 + i * 10, 102); g.stroke(); }
    g.fillStyle = G; g.strokeStyle = "#12061f"; g.lineWidth = 4; burst(g, -34, 108, 8, 19, 6, 0.2); g.fill(); g.stroke();
    return c;
  }
  var DRAW = { "sprites/venue-09": venue, "sprites/smash-cover": cover, "sprites/smash-guitar": guitar };
  // the address of a stand-in picture (a data: address), or null when this name has none
  KG.art = function (name) {
    if (!DRAW[name]) return null;
    if (!made[name]) { try { made[name] = DRAW[name]().toDataURL("image/png"); } catch (e) { made[name] = null; } }
    return made[name];
  };
  KG.smashTag = function (txt) { return '<span class="smtag">' + (txt || "SMASH") + "</span>"; };

  // ---- painted game pictures turned purple and green (note gems, instruments). mode "p" purple, "g" green,
  // "inst": the coloured parts purple, the pale parts (strings, metal, white trim) green. Returns a canvas at once and
  // fills it in when the picture has loaded; done() is then called.
  KG.recolor = function (url, mode, done) {
    var c = canvas(2, 2), im = new Image();
    im.onload = function () {
      try {
        var w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext("2d"); g.drawImage(im, 0, 0);
        var d = g.getImageData(0, 0, w, h), p = d.data, i, q, o;
        for (i = 0; i < p.length; i += 4) {
          if (p[i + 3] < 8) continue;
          q = hsl(p[i], p[i + 1], p[i + 2]);
          if (mode === "inst") {
            if (q[1] > 0.22 && q[2] > 0.1 && q[2] < 0.93) o = rgb(266, Math.min(1, q[1] * 1.1 + 0.15), q[2] * 0.92);
            else if (q[2] > 0.5) o = rgb(124, 0.8, q[2] * 0.72);
            else continue;
          } else {
            if (q[1] < 0.18) continue;
            o = mode === "g" ? rgb(124, Math.min(1, q[1] * 1.05), q[2] * 0.95) : rgb(266, Math.min(1, q[1] * 1.05), q[2]);
          }
          p[i] = o[0]; p[i + 1] = o[1]; p[i + 2] = o[2];
        }
        g.putImageData(d, 0, 0);
      } catch (e) { /* cannot read the picture here: it stays as it is */ }
      if (done) done(c);
    };
    im.onerror = function () { if (done) done(null); };
    im.src = url;
    return c;
  };
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; }
  function rgb(h, s, l) { var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0; if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; } return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; }
})();
