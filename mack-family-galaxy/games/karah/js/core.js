// Karah and the Cosmic Low End: shared helpers, the save file, pictures
(function () {
  "use strict";
  var KG = window.KG = window.KG || {};
  KG.HAVE = KG.HAVE || {};
  KG.PACK = KG.PACK || null;
  KG.TOUCH = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  KG.REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  KG.Q = (function () { var o = {}; location.search.replace(/[?&]([^=&]+)=?([^&]*)/g, function (m, k, v) { o[k] = decodeURIComponent(v); }); return o; })();

  KG.$ = function (id) { return document.getElementById(id); };
  KG.el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  KG.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  KG.lerp = function (a, b, t) { return a + (b - a) * t; };
  KG.rng = function (seed) {           // small repeatable random numbers, so every song is the same every time
    var s = (seed * 2654435761) >>> 0 || 1;
    var f = function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    f.pick = function (a) { return a[Math.floor(f() * a.length)]; };
    f.int = function (n) { return Math.floor(f() * n); };
    return f;
  };
  KG.fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); };

  // ---- pictures: only ever ask for a picture that is on the list; otherwise the caller draws a stand-in
  KG.has = function (name) { return !!KG.HAVE[name]; };
  KG.src = function (name) { return name + ".webp?v=7"; };
  KG.img = function (name, cls, alt) {
    var art = !KG.has(name) && KG.art ? KG.art(name) : null;          // a stand-in drawn with code (js/smash.js)
    if (!KG.has(name) && !art) { var s = KG.el("span", "noimg " + (cls || "")); s.textContent = alt || ""; return s; }
    var i = new Image(); i.src = art || KG.src(name); i.alt = alt || ""; i.draggable = false; if (cls) i.className = cls; return i;
  };
  KG.imgHTML = function (name, cls, alt) {
    var art = !KG.has(name) && KG.art ? KG.art(name) : null;
    if (!KG.has(name) && !art) return '<span class="noimg ' + (cls || "") + '">' + (alt || "") + "</span>";
    return '<img draggable="false" class="' + (cls || "") + '" alt="' + (alt || "") + '" src="' + (art || KG.src(name)) + '">';
  };
  KG.bg = function (el, name) {
    var art = !KG.has(name) && KG.art ? KG.art(name) : null;
    if (KG.has(name)) el.style.backgroundImage = "url(" + KG.src(name) + ")"; else el.style.backgroundImage = art ? "url(" + art + ")" : "";
  };
  // a picture for a 3D thing: from the text pack when opened from the disk, else the .webp file
  KG.texURL = function (name) {
    if (!KG.has(name)) return null;
    if (KG.PACK && KG.PACK[name + ".webp"]) return KG.PACK[name + ".webp"];
    if (location.protocol === "file:") return null;
    return name + ".webp?v=7";
  };

  // ---- the save file
  var KEY = "mfg-karah-save";
  var DEF = {
    picks: 0, fans: 0, best: {}, seen: {}, chars: { karah: 1 }, char: "karah",
    basses: { 0: 1 }, bass: 0, outfits: { 0: 1 }, outfit: 0, hairs: { 0: 1 }, hair: 0, skins: { 0: 1 }, skin: 0, fx: {},
    diff: 0, nofail: false, speed: 1, calib: 0, padDelay: 0, sound: true, vol: 0.9, pad: "pad", band: 0, jams: [], venue: 0,
    bandBest: {}, bandLast: {},      // Band Mode: band stars for each song (kept apart from the solo stars), and what each seat picked last
    smash: {}                        // Smash Mode (js/smash.js): seen (the "unlocked" banner was shown), skin (the Smash Guitar is on)
  };
  KG.save = JSON.parse(JSON.stringify(DEF));
  KG.loadSave = function () {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") for (var k in DEF) if (s[k] != null && typeof s[k] === typeof DEF[k]) KG.save[k] = s[k];
    } catch (e) { /* no saved game */ }
  };
  KG.store = function () { try { localStorage.setItem(KEY, JSON.stringify(KG.save)); } catch (e) { /* private window */ } };
  KG.resetSave = function () { KG.save = JSON.parse(JSON.stringify(DEF)); KG.store(); };
  KG.loadSave();
})();
