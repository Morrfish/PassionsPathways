// Claire's World: drawing, makeup and hair right on a phone.
// When a phone is the controller (../../pad/host.js), the art studio and the salon turn that phone into a touch screen: it shows the
// paper (or the face, hair or hand) with the same tools around it, and a finger there lands on the very same spot here. It works by
// handing the game pretend pointer events and by pressing the game's own buttons, so the mouse, a finger on this screen, the keyboard
// and a real controller all keep working exactly as before. Menus, pop-ups and the pause screen give the phone its buttons back.
(function () {
  "use strict";
  var $ = CW.$, P = window.FFGNPad;
  if (!P || !P.touchMode) return;
  var ART = { pencil: "pencil", marker: "marker", brush: "brush", water: "water", spray: "spray", fill: "fill", eraser: "eraser", stamp: "stamp",
    cut: "scissors", grow: "grow", streaks: "streaks", style: "comb", wash: "shampoo", curl: "curler", straight: "dryer", color: "dye", clips: "clip",
    found: "foundation", blush: "blush", shadow: "eyeshadow", liner: "eyeliner", mascara: "mascara", lipstick: "lipstick", gems: "gem", wipe: "wipe",
    shape: "file", polish: "polish", design: "design", sticker: "sticker", glitter: "glitter", ngem: "gem", remover: "wipe" };
  function seen(el) { return el && el.getClientRects().length > 0 && !el.closest("[hidden]"); }
  // the game's own buttons in a box, as tools for the phone
  function row(box, g, out) {
    if (!box || box.hidden) return;
    var l = box.children;
    for (var i = 0; i < l.length; i++) {
      var el = l[i];
      if (el.tagName !== "BUTTON") { if (/optlabel/.test(el.className) && el.textContent) out.push({ g: g, l: el.textContent, h: 1 }); continue; }
      if (!seen(el)) continue;
      var t = { g: g, el: el, s: /\bsel\b/.test(el.className), d: el.disabled }, cv = el.querySelector("canvas"), id = el.dataset.tool || el.dataset.v || el.getAttribute("aria-label") || "";
      if (/\bcolb\b/.test(el.className) && !/colmore/.test(el.className)) { t.c = el.style.backgroundColor || el.style.background; t.l = ""; }
      else if (/colmore/.test(el.className)) t.l = "More";
      else if (/\bszb\b/.test(el.className)) { t.icon = sizeIcon(i); t.i = "size:" + i; t.a = "size-" + (i + 1); }      // the phone shows its own picture when it has one, else the drawn dot
      else { t.l = el.textContent.trim(); if (cv) { t.icon = cv; t.i = g + ":" + id; } if (el.dataset.tool && ART[el.dataset.tool]) t.a = ART[el.dataset.tool]; else if (g === "stamp" && / stamp$/.test(id)) t.a = "stamp-" + id.replace(/ stamp$/, ""); }
      out.push(t);
    }
  }
  var sizeCv = [];
  function sizeIcon(i) { if (!sizeCv[i]) { var c = sizeCv[i] = document.createElement("canvas"); c.width = c.height = 60; var q = c.getContext("2d"); q.fillStyle = "#23314a"; q.beginPath(); q.arc(30, 30, 5 + i * 6.5, 0, 7); q.fill(); } return sizeCv[i]; }
  function one(id, g, l, a, out) { var el = $(id); if (seen(el)) out.push({ g: g, l: l, a: a, el: el, d: el.disabled }); }

  function said() { var t = $("toast"); return t && /\bon\b/.test(t.className) ? t.textContent : ""; }      // the game's pop-up messages ("Draw something first!") show on the phone too
  // ----- art studio: the paper -----
  var art = {
    aspect: 4 / 3, width: 320, quality: .5, target: $("paperWrap"),
    area: function () { var w = $("paperWrap"), r = w.getBoundingClientRect(); return { left: r.left + w.clientLeft, top: r.top + w.clientTop, width: w.clientWidth, height: w.clientHeight }; },
    snap: function (c, w, h) { var a = CW.artPeek(); if (!a) return; c.drawImage(a.paper, 0, 0, w, h); c.globalAlpha = +a.stroke.style.opacity || 1; c.drawImage(a.stroke, 0, 0, w, h); },
    title: function () { return ($("artSubject").innerText || "").trim().replace(/\s*\n+\s*/g, ": "); },
    note: function () { var t = $("artTimer"); return said() || (t.hidden ? "" : t.textContent.trim()); },
    tools: function () { var o = []; one("artDone", "top", "Done!", "done", o); row($("artTools"), "tool", o); row($("artSizes"), "size", o); row($("artStamps"), "stamp", o); one("artUndo", "act", "Undo", "undo", o); one("artClear", "act", "Clear", "clear", o); row($("artColors"), "color", o); return o; },
    pen: function () {
      var a = CW.artPeek(); if (!a) return null; var s = a.size, W = a.w;
      switch (a.tool) {
        case "pencil": return { c: a.color, w: (1 + s * .25) / W, a: .85 };
        case "marker": return { c: a.color, w: (s * 1.6 + 3) / W, a: .6 };
        case "brush": return { c: a.color, w: (s * 1.3 + 2) / W, a: 1 };
        case "eraser": return { c: "#ffffff", w: (s * 2.2 + 6) / W, a: 1 };
        case "water": return { c: a.color, w: (s * 4 + 16) / W, a: .3 };
        case "spray": return { c: a.color, w: (s * 4.4 + 16) / W, a: .25 };
        default: return { k: "dot" };      // fill and stamps happen where you tap
      }
    }
  };
  // ----- salon: the head (hair, makeup) or the hand (nails) -----
  var TAP = { grow: 1, clips: 1, gems: 1, design: 1, sticker: 1, ngem: 1, remover: 1, shape: 1, style: 1 };
  function box() { var s = CW.salPeek(), v = s.view, d = v.d || 1, r = s.cv.getBoundingClientRect(); return { left: r.left + v.ox / d, top: r.top + v.oy / d, width: s.w * v.s / d, height: s.h * v.s / d, sx: v.ox, sy: v.oy, sw: s.w * v.s, sh: s.h * v.s }; }
  var salon = {
    aspect: 600 / 700, width: 270, quality: .5, target: $("salCanvas"),
    area: function () { return CW.salPeek() ? box() : null; },
    snap: function (c, w, h) { var s = CW.salPeek(); if (!s) return; var b = box(); c.drawImage(s.cv, b.sx, b.sy, b.sw, b.sh, 0, 0, w, h); },
    title: function () { var s = CW.salPeek(); return s ? s.name + ": " + s.say : ""; },
    note: function () { var t = $("salTimer"), c = $("salReq").querySelector(".cnt"); return said() || ((t.hidden ? "" : t.textContent.trim()) + " " + (c ? c.textContent.trim() : "")).trim(); },
    tools: function () { var o = []; one("salDone", "top", "Done!", "done", o); row($("salTabs"), "tab", o); row($("salTools"), "tool", o); row($("salOpts"), "opt", o); return o; },
    pen: function () {
      var s = CW.salPeek(); if (!s) return null; var t = s.tool, W = s.w;
      if (TAP[t]) return { k: "dot" };
      switch (t) {
        case "cut": return { k: "cut" };
        case "streaks": return { c: s.col.hl || "#ff3e8f", w: 16 / W, a: .9 };
        case "liner": return { c: "#16161c", w: 4 / W, a: 1 };
        case "color": return { c: s.col.hair || s.hair, w: 46 / W, a: .35 };
        case "blush": return { c: s.col.blush || "#ff8fb0", w: 60 / W, a: .3 };
        case "shadow": return { c: s.col.shadow || "#8a4fe0", w: 30 / W, a: .4 };
        case "lipstick": return { c: s.col.lips || "#e0332f", w: 26 / W, a: .55 };
        case "polish": return { c: s.col.polish || "#ff3e8f", w: 22 / W, a: .5 };
        case "found": return { c: s.skin || "#f2c9a0", w: 70 / W, a: .25 };
        default: return { c: "#ffffff", w: 44 / W, a: .3 };      // washing, curling, smoothing, mascara, wiping, glitter: a soft rub mark
      }
    }
  };

  // ----- which phone gets the touch screen, and when -----
  var last = "";
  function sync() {
    var scr = CW.screen(), busy = document.querySelector(".ov.on") || CW.paused, cfg = null, who = "all";
    if (!busy && scr === "art" && CW.artPeek()) {
      cfg = art; var seat = CW.artPeek().seat, l = P.pads();
      if (seat && l.length > 1) who = l[(seat - 1) % l.length].id;      // drawing with friends: with two or more phones, each artist draws on their own
    } else if (!busy && scr === "salon" && CW.salPeek()) cfg = salon;
    var key = cfg ? (cfg === art ? "art" : "salon") + "|" + who : "";
    if (key === last) return; last = key;
    P.padMode("all");
    if (cfg) P.touchMode(who, cfg);
  }
  setInterval(sync, 200);
})();
