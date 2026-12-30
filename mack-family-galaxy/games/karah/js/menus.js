// Menus, story, shop, results, and the keyboard / controller / touch plumbing. Also starts everything.
(function () {
  "use strict";
  var KG = window.KG, A = KG.Audio, St = KG.Stage, G = KG.Game, $ = KG.$, el = KG.el;
  var UI = KG.UI = { base: "title", over: null, foc: null };
  var S = KG.save;
  var ctx = { venue: 0, song: 0, mode: "tour", shopTab: 0, speed: 1 };
  var NAMES = ["title", "main", "map", "venue", "setup", "band", "players", "shop", "jam", "options", "calib", "code", "story", "play", "pause", "results", "popup"];
  var OVER = { pause: 1, results: 1, popup: 1 };
  var render = {}, backTo = {};

  // ---------------------------------------------------------------- showing screens and moving the highlight
  UI.show = function (name, keepFocus) {
    if (OVER[name]) { UI.over = name; $("s-" + name).classList.add("on"); }
    else {
      UI.over = null; UI.base = name;
      NAMES.forEach(function (n) { $("s-" + n).classList.toggle("on", n === name); });
    }
    document.body.classList.toggle("playing", UI.base === "play");
    if (render[name]) render[name]();
    UI.foc = null;
    var scope = $("s-" + name), first = scope.querySelector(".nav[data-first]") || firstNav(scope);
    if (name !== "play") setFocus(first, true);
    if (UI.base !== "play") menuMusic();
  };
  UI.hideOver = function () { if (UI.over) { $("s-" + UI.over).classList.remove("on"); UI.over = null; } };
  function scopeEl() { return $("s-" + (UI.over || UI.base)); }
  function visible(e) { return e.offsetParent !== null && !e.disabled; }
  function navs() { return Array.prototype.filter.call(scopeEl().querySelectorAll(".nav"), visible); }
  function firstNav(scope) { var a = Array.prototype.filter.call(scope.querySelectorAll(".nav"), visible); for (var i = 0; i < a.length; i++) if (!a[i].hasAttribute("data-back") && !a[i].classList.contains("lib")) return a[i]; return a[0]; }
  function setFocus(e, quiet) {
    if (UI.foc) UI.foc.classList.remove("foc");
    UI.foc = e || null;
    if (!e) return;
    e.classList.add("foc");
    try { e.focus({ preventScroll: true }); } catch (x) { /* old browser */ }
    if (e.scrollIntoView) e.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (e._onfocus) e._onfocus();
    if (!quiet) A.sfx("move");
  }
  UI.move = function (dx, dy) {
    var list = navs(); if (!list.length) return;
    if (!UI.foc || list.indexOf(UI.foc) < 0) return setFocus(list[0]);
    var r = UI.foc.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, best = null, bs = 1e9;
    list.forEach(function (e) {
      if (e === UI.foc) return;
      var q = e.getBoundingClientRect(), ex = q.left + q.width / 2, ey = q.top + q.height / 2, px = (ex - cx) * dx + (ey - cy) * dy, cross = Math.abs((ex - cx) * dy) + Math.abs((ey - cy) * dx);
      // overlapping rows/columns count as lined up
      if (dx && q.bottom > r.top + 2 && q.top < r.bottom - 2) cross *= 0.2;
      if (dy && q.right > r.left + 2 && q.left < r.right - 2) cross *= 0.2;
      if (px < 6) return;
      var sc = px + cross * 2.5;
      if (sc < bs) { bs = sc; best = e; }
    });
    if (best) setFocus(best);
  };
  UI.ok = function () { if (cal.on) return calTap(); if (UI.foc && visible(UI.foc)) UI.foc.click(); };
  UI.back = function () {
    if (UI.over === "pause") return G.resume();
    if (UI.over === "popup") { var b = $("popBtns").lastChild; if (b) b.click(); return; }
    if (UI.over === "results") return;
    if (UI.base === "story") return $("storyNext").click();
    var f = backTo[UI.base]; if (f) { A.sfx("back"); f(); }
  };
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-back]") : null;
    if (t) { e.preventDefault(); UI.back(); return; }
    t = e.target.closest ? e.target.closest("[data-go]") : null;
    if (t) { A.sfx("ok"); go(t.dataset.go); }
  });
  document.addEventListener("pointerdown", function () { A.init(); }, true);

  UI.popup = function (o) {
    $("popPic").innerHTML = o.pic ? KG.imgHTML(o.pic, o.round === false ? "big" : "popface", "") : "";
    $("popTitle").textContent = o.title || ""; $("popText").innerHTML = o.text || "";
    var bb = $("popBtns"); bb.innerHTML = "";
    (o.buttons || [{ label: "OK" }]).forEach(function (b, i) {
      var e = el("button", "btn nav" + (b.gold || i === 0 ? " gold" : ""), b.label);
      e.onclick = function () { UI.hideOver(); A.sfx("ok"); if (b.fn) b.fn(); else if (o.then) o.then(); else refocus(); };
      bb.appendChild(e);
    });
    UI.show("popup");
  };
  function refocus() { var s = scopeEl(); setFocus(UI.lastFoc && s.contains(UI.lastFoc) && visible(UI.lastFoc) ? UI.lastFoc : firstNav(s), true); }
  function stars(n, gold, max) {
    var h = '<span class="stars' + (gold ? " gold" : "") + '">';
    for (var i = 0; i < (max || 5); i++) h += KG.has("sprites/hud-star") ? '<img alt="" src="' + KG.src(i < n ? "sprites/hud-star" : "sprites/hud-star-empty") + '">' : "<i>" + (i < n ? "★" : "☆") + "</i>";
    return h + "</span>";
  }
  function wallet(id) { $(id).innerHTML = KG.imgHTML("sprites/hud-pick", "", "") + KG.fmt(S.picks) + " picks"; }

  // ---------------------------------------------------------------- menus
  function go(where) {
    if (where === "map") { UI.show("map"); }
    else if (where === "quick") { ctx.mode = "quick"; UI.show("venue"); }
    else if (where === "together") { ctx.mode = "band"; UI.show("venue"); }
    else UI.show(where);
  }
  backTo.main = function () { UI.show("title"); };
  ["map", "players", "shop", "jam", "options"].forEach(function (n) { backTo[n] = function () { if (n === "players" && ctx.fromSetup) { ctx.fromSetup = false; return UI.show("setup"); } UI.show("main"); }; });
  backTo.venue = function () { if (ctx.mode === "quick" || ctx.mode === "band") UI.show("main"); else UI.show("map"); };
  backTo.calib = function () { cal.on = false; UI.show("options"); };
  backTo.code = function () { UI.show("options"); };

  // ---- Smash Mode (js/smash.js): the secret code screen and the "unlocked" banner
  var code = { txt: "" }, CODEMAX = 16;
  function codeOpen() { code.txt = ""; UI.show("code"); }
  function codeDraw(msg, bad) {
    var sh = $("codeShow"); sh.textContent = code.txt.replace(/ /g, "\u2423") || "\u00a0";
    sh.classList.remove("bad"); if (bad) { void sh.offsetWidth; sh.classList.add("bad"); }
    $("codeMsg").textContent = msg || "Pick the letters, then OK. A keyboard can just type them.";
  }
  function codeKey(k) {
    if (k === "OK") {
      if (KG.smashCode(code.txt)) { A.sfx("win"); UI.show("main"); smashHello(); return; }
      A.sfx("no"); code.txt = ""; codeDraw("That is not a secret code. Try again!", true); return;
    }
    if (k === "DEL") code.txt = code.txt.slice(0, -1); else if (code.txt.length < CODEMAX) code.txt += k;
    A.sfx("move"); codeDraw();
  }
  render.code = function () {
    KG.bg($("s-code"), "sprites/bg-menu");
    var box = $("codeKeys");
    if (!box.firstChild) {
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").concat(["SPACE", "DEL", "OK"]).forEach(function (k) {
        var b = el("button", "btn nav" + (k.length > 1 ? " wide" : "") + (k === "OK" ? " gold" : ""), k === "SPACE" ? "Space" : k === "DEL" ? "&larr; Delete" : k);
        b.onclick = function () { codeKey(k === "SPACE" ? " " : k); };
        if (k === "A") b.setAttribute("data-first", "");
        box.appendChild(b);
      });
      box.insertBefore(el("span"), box.children[26]);      // 26 letters in rows of nine: fill the last row out
    }
    codeDraw();
  };
  // the one-time "SMASH MODE UNLOCKED!" banner (again: asked for from the options)
  function smashHello(again) {
    if (!KG.smashOn() || (S.smash.seen && !again)) return;
    if (!again) { if (KG.Q.smash == null) { S.smash.seen = 1; KG.store(); } else S.smash.seen = 1; A.sfx("win"); }
    UI.popup({ pic: "sprites/smash-cover", round: false, title: "SMASH MODE UNLOCKED!", text: "<b>Smash Hits:</b> a secret album of six giant stompers. Find it in Quick Play, Play Together, and at the purple and green <b>S</b> on the tour map.<br><br>" +
      "<b>The Smash Guitar:</b> purple, with green strings, for any player. Switch it on in Players or before a song, and <b>Star Power never runs out</b>.",
      buttons: [{ label: "SMASH!", fn: function () { UI.show(again ? "options" : "main"); } }] });
  }
  UI.smashHello = smashHello; UI.codeKey = codeKey;

  render.title = function () {
    KG.bg($("s-title"), "sprites/banner");
    if (!$("titleLogo").firstChild) $("titleLogo").appendChild(KG.has("sprites/logo") ? KG.img("sprites/logo", "logo", "Karah and the Cosmic Low End") : el("h1", "", "KARAH and the Cosmic Low End"));
    $("btnStart").textContent = KG.totalStars() ? "Keep rocking!" : "Start the tour!";
  };
  $("btnStart").onclick = function () { A.init(); A.sfx("ok"); UI.show("main"); smashHello(); };
  render.main = function () {
    KG.smashRefresh();
    KG.bg($("s-main"), "sprites/bg-menu");
    if (!$("mainLogo").firstChild && KG.has("sprites/logo")) $("mainLogo").appendChild(KG.img("sprites/logo", "logo", ""));
    $("mainStats").innerHTML = '<div class="wallet">' + KG.imgHTML("sprites/hud-pick", "", "") + KG.fmt(S.picks) + '</div><div class="wallet">' + KG.imgHTML("sprites/hud-star", "", "") + KG.totalStars() + " / " + KG.Songs.LIST.length * 5 +
      '</div><div class="wallet">' + KG.fmt(S.fans) + " fans</div>";
  };

  // ---- tour map
  var mapSel = 0;
  render.map = function () {
    KG.bg($("s-map"), "sprites/bg-menu");
    var pic = $("mapPic"); KG.bg(pic, "sprites/map"); pic.innerHTML = "";
    $("mapStars").innerHTML = KG.imgHTML("sprites/hud-star", "", "") + KG.totalStars() + " stars";
    ctx.mode = "tour";
    var cur = 0; KG.VENUES.forEach(function (V, v) { if (!V.smash && KG.venueOpen(v)) cur = v; });
    mapSel = KG.VENUES[S.venue] && KG.VENUES[S.venue].smash && KG.smashOn() ? S.venue : Math.min(S.venue, cur);
    KG.VENUES.forEach(function (V, v) {
      if (V.smash && !KG.smashOn()) return;                    // the secret album: on the map only once Smash Mode is unlocked
      var open = KG.venueOpen(v), b = el("button", "spot nav" + (open ? "" : " lock") + (KG.venueDone(v) && !V.smash ? " done" : "") + (v === cur ? " cur" : "") + (V.smash ? " smash" : ""));
      b.style.left = V.spot[0] + "%"; b.style.top = V.spot[1] + "%";
      b.innerHTML = V.smash ? "S" : open ? String(v + 1) : KG.imgHTML("sprites/ico-lock", "", "X");
      b.setAttribute("aria-label", V.name);
      b._onfocus = function () { mapSel = v; mapInfo(); };
      b.onclick = function () { mapSel = v; mapInfo(); if (open) { A.sfx("ok"); openVenue(v); } else A.sfx("no"); };
      if (v === mapSel) b.setAttribute("data-first", "");
      pic.appendChild(b);
    });
    mapInfo();
  };
  function mapInfo() {
    var V = KG.VENUES[mapSel], open = KG.venueOpen(mapSel), n = 0;
    V.songs.forEach(function (s) { n += KG.bestOf(s).stars; });
    if (V.smash) $("mapName").innerHTML = V.name + KG.smashTag(); else
    $("mapName").textContent = (mapSel + 1) + ". " + V.name;
    $("mapSub").textContent = open ? V.sub + "  " + n + " of " + V.songs.length * 5 + " stars" : "Finish the encore at " + KG.VENUES[mapSel - 1].name + " to open this stop.";
    $("mapGo").disabled = !open; $("mapGo").classList.toggle("off", !open);
  }
  $("mapGo").onclick = function () { if (KG.venueOpen(mapSel)) { A.sfx("ok"); openVenue(mapSel); } };
  function openVenue(v) {
    ctx.venue = v; ctx.mode = "tour"; S.venue = v; KG.store();
    var sm = KG.STORYMAP[v] || {};
    if (sm.in && !S.seen[sm.in]) return story(sm.in, function () { UI.show("venue"); });
    UI.show("venue");
  }

  // ---- venue song list (also Quick Play: every open song)
  render.venue = function () {
    var band = ctx.mode === "band", quick = ctx.mode === "quick" || band, V = KG.VENUES[ctx.venue], list = $("songList");
    KG.bg($("s-venue"), "sprites/bg-menu");
    $("venueName").textContent = band ? "Play Together" : quick ? "Quick Play" : V.name;
    wallet("venueWallet");
    KG.bg($("venuePic"), quick ? "sprites/banner" : V.smash ? "sprites/smash-cover" : "sprites/venue-0" + (ctx.venue + 1));
    $("venueSay").textContent = !quick && V.smash ? V.sub + " Every song is open. Switch on the Smash Guitar (Players, or before a song) for Star Power that never runs out." : band ? "Pick a song for the whole band: 1 to 4 players, each on their own instrument. Band stars are kept apart from your solo stars. Bass duels are for one player." : quick ? "Any song you have opened, any player, any level." : V.sub + " Play every song to open the " + (KG.Songs.LIST[V.songs[V.songs.length - 1]].duel ? "bass duel." : "encore.");
    list.innerHTML = "";
    var vs = quick ? KG.VENUES.map(function (x, i) { return i; }).filter(KG.venueOpen) : [ctx.venue], firstNew = null;
    vs.forEach(function (v) {
      var VV = KG.VENUES[v];
      if (quick) list.appendChild(VV.smash ? el("div", "lbl smlbl", VV.name + KG.smashTag("SMASH ALBUM")) : el("div", "lbl", (v + 1) + ". " + VV.name));
      VV.songs.forEach(function (id, i) {
        var s = KG.Songs.LIST[id], open = KG.songOpen(id) && !(band && s.duel), best = band ? KG.bandBestOf(id) : KG.bestOf(id), last = i === VV.songs.length - 1;
        var r = el("button", "row nav" + (open ? "" : " lock") + (s.duel ? " boss" : "") + (s.smash ? " smrow" : ""));
        if (VV.smash) last = false;                              // the secret album has no encore
        r.innerHTML = (s.duel ? KG.imgHTML("sprites/face-" + s.duel, "", "") : "") + '<div class="t"><b>' + s.t + (s.smash ? KG.smashTag() : "") + "</b><small>" + (s.duel ? "Bass duel against " + KG.char(s.duel).name : (last ? "Encore: " : "") + KG.Songs.STYLES[s.st].name) +
          (open ? "" : band && s.duel ? " (one player only)" : " (play the other songs first)") + "</small></div>" + (open ? stars(best.stars, best.gold) : KG.imgHTML("sprites/ico-lock", "", "locked"));
        var im = r.querySelector("img"); if (im && s.duel) { im.style.width = im.style.height = "44px"; im.style.borderRadius = "50%"; }
        var lk = r.querySelector(":scope > img:last-child"); if (lk && !open) lk.style.width = "30px";
        r.onclick = function () { if (!open) return A.sfx("no"); A.sfx("ok"); ctx.song = id; ctx.venue = v; if (band) { ctx.bandFrom = "venue"; UI.show("band"); } else UI.show("setup"); };
        if (open && !best.stars && !firstNew) { firstNew = r; r.setAttribute("data-first", ""); }
        list.appendChild(r);
      });
    });
  };

  // ---- song set-up
  render.setup = function () {
    var s = KG.Songs.LIST[ctx.song], ch = KG.char(S.char);
    KG.bg($("s-setup"), "sprites/venue-0" + (KG.venueOf(ctx.song) + 1));
    $("setupTitle").textContent = s.t;
    $("setupFace").innerHTML = KG.imgHTML("sprites/face-" + ch.id, "", ch.name);
    $("setupWho").textContent = ch.name; $("setupInst").textContent = "on " + (KG.smashSkin() ? "the Smash Guitar (" + ch.inst + ")" : ch.inst) + (s.duel ? "  -  bass duel!" : "");
    $("setupSmash").style.display = KG.smashOn() ? "" : "none";
    $("setupSmash").innerHTML = "Smash Guitar: " + (KG.smashSkin() ? "ON" : "off") + "<small>&nbsp;purple and green, Star Power never runs out</small>"; $("setupSmash").classList.toggle("sel", KG.smashSkin());
    var d = $("setupDiff"); d.innerHTML = "";
    KG.DIFFS.forEach(function (D, i) {
      var b = el("button", "btn sm nav" + (i === S.diff ? " sel" : ""), D.name + "<small>" + D.note + "</small>");
      var best = (S.best[ctx.song] || {})[i]; if (best) b.innerHTML += "<small>" + "★".repeat(best.stars) + "</small>";
      b.onclick = function () { S.diff = i; KG.store(); A.sfx("move"); keep(render.setup, d, i); };
      d.appendChild(b);
    });
    $("setupNofail").innerHTML = "No-Fail: " + (S.nofail ? "ON" : "off") + "<small>&nbsp;the song never stops early</small>"; $("setupNofail").classList.toggle("sel", S.nofail);
    $("setupSpeed").innerHTML = "Practice speed: " + Math.round(ctx.speed * 100) + "%"; $("setupSpeed").classList.toggle("sel", ctx.speed < 1);
    var n = G.laneNames(KG.DIFFS[S.diff].lanes);
    $("setupHint").textContent = "Lanes: keys " + n.kb.join(" ") + "  |  controller " + n.pad.join(" ") + "  |  or tap the lanes" + (KG.Phone && KG.Phone.ok ? ", or pluck the strings on a phone." : ".") + (ctx.speed < 1 ? "  Practice runs do not save stars." : "");
    $("setupPlay").setAttribute("data-first", "");
    $("setupBand").style.display = s.duel ? "none" : "";
  };
  $("setupBand").onclick = function () { A.sfx("ok"); ctx.bandFrom = "setup"; UI.show("band"); };
  backTo.setup = function () { UI.show("venue"); };
  backTo.band = function () { if (KG.Together) KG.Together.leave(); UI.show(ctx.bandFrom === "setup" ? "setup" : "venue"); };
  render.band = function () { if (KG.Together) KG.Together.render(); };
  function keep(fn, parent, idx) { fn(); var k = parent.children[idx]; if (k) setFocus(k, true); }
  function smashToggle() { if (!KG.smashOn()) return; S.smash.skin = S.smash.skin ? 0 : 1; KG.store(); A.sfx(S.smash.skin ? "buy" : "move"); if (KG.Phone && KG.Phone.relayout) KG.Phone.relayout(); }
  $("setupSmash").onclick = function () { smashToggle(); render.setup(); setFocus($("setupSmash"), true); };
  $("plSmash").onclick = function () { smashToggle(); render.players(); setFocus($("plSmash"), true); };
  $("setupNofail").onclick = function () { S.nofail = !S.nofail; KG.store(); A.sfx("move"); render.setup(); setFocus($("setupNofail"), true); };
  $("setupSpeed").onclick = function () { ctx.speed = ctx.speed === 1 ? 0.75 : ctx.speed === 0.75 ? 0.5 : 1; A.sfx("move"); render.setup(); setFocus($("setupSpeed"), true); };
  $("setupChange").onclick = function () { ctx.fromSetup = true; A.sfx("ok"); UI.show("players"); };
  $("setupPlay").onclick = function () { A.sfx("ok"); playSong(); };
  function playSong() {
    var s = KG.Songs.LIST[ctx.song], v = KG.venueOf(ctx.song), sm = KG.STORYMAP[v] || {};
    var begin = function () {
      if (!S.seen.help) { S.seen.help = 1; KG.store(); return UI.popup({ pic: "sprites/pose-play", round: false, title: "How to play", text: helpShort(), buttons: [{ label: "Got it!", fn: begin }] }); }
      G.start({ song: ctx.song, mode: ctx.mode, speed: ctx.speed });
    };
    if (s.duel && sm.duel && !S.seen[sm.duel] && ctx.mode === "tour") return story(sm.duel, begin);
    begin();
  }
  function helpShort() {
    return "Gems slide down the lanes. Press the lane's button right when a gem reaches the line at the bottom.<br><br>" +
      "<b>Keyboard:</b> A S D F G &nbsp; <b>Controller:</b> X A B and the bumpers &nbsp; <b>Touch:</b> tap the lanes.<br><br>" +
      "Long gems: hold the button down. Glowing gems fill <b>Star Power</b>: press Space (or Y) to set the stage on fire!";
  }

  // ---- players
  var plSel = null;
  render.players = function () {
    KG.bg($("s-players"), "sprites/bg-menu");
    var g = $("playerGrid"); g.innerHTML = "";
    plSel = plSel || KG.char(S.char);
    KG.CHARS.forEach(function (c) {
      var open = KG.charOpen(c), b = el("button", "card nav" + (open ? "" : " lock") + (c.id === S.char ? " sel" : ""));
      b.innerHTML = KG.imgHTML("sprites/face-" + (open || !c.rival ? c.id : "mystery"), "main", c.name) + "<b>" + (open || !c.rival ? c.name : "???") + "</b>" + (c.id === S.char ? '<span class="tag">PLAYING</span>' : !open && c.drums ? '<span class="tag">ON DRUMS</span>' : "");
      b._onfocus = function () { plSel = c; playerDetail(); };
      b.onclick = function () {
        plSel = c; playerDetail();
        if (!open) return A.sfx("no");
        S.char = c.id; KG.store(); A.sfx("ok"); A.init();
        var P = c.id === "karah" ? A.BASSES[S.bass] : A.SOUNDS[c.id]; [0, 7, 12].forEach(function (s, i) { setTimeout(function () { A.free((c.part === "bass" ? 40 : 64) + s, P, 0.3); }, i * 130); });
        if (ctx.fromSetup) { ctx.fromSetup = false; return UI.show("setup"); }
        keep(render.players, g, KG.CHARS.indexOf(c));
      };
      if (c.id === S.char) b.setAttribute("data-first", "");
      g.appendChild(b);
    });
    var sb = $("plSmash"); sb.style.display = KG.smashOn() ? "flex" : "none";
    sb.innerHTML = KG.imgHTML("sprites/smash-guitar", "", "") + "<span>Smash Guitar: " + (KG.smashSkin() ? "ON" : "off") + KG.smashTag() + "<br><small>Any player. Purple and green, and Star Power never runs out.</small></span>"; sb.classList.toggle("sel", KG.smashSkin());
    playerDetail();
  };
  function playerDetail() {
    var c = plSel, open = KG.charOpen(c), d = $("playerDetail");
    var pic = c.id === "karah" ? "sprites/bass-" + S.bass : c.rival ? null : "sprites/inst-" + c.id;
    var how = c.rival ? "Win the bass duel at " + KG.VENUES[c.unlock].name + "." : "Finish the encore at " + KG.VENUES[c.unlock || 0].name + ".";
    d.innerHTML = (pic && (open || !c.rival) ? KG.imgHTML(pic, "big", c.inst) : KG.imgHTML("sprites/face-" + (open ? c.id : "mystery"), "big", "")) +
      "<h3>" + (open || !c.rival ? c.name : "Secret player") + "</h3><div class='say'>" + (open ? "<b>" + c.inst + "</b><br>" + c.blurb + "<br><small>Plays the " + (c.part === "bass" ? "bass line" : c.part === "lead" ? "lead tune" : "chords") + (c.part === "bass" ? " (Groove up to x6)" : " (up to x4)") + "</small>" + (KG.smashSkin() ? "<br><small>" + KG.smashTag("SMASH GUITAR") + " on: unlimited Star Power</small>" : "") : c.drums ? "<b>On drums for now.</b> " + how + " Then he steps out front with his guitar." : "<b>Locked.</b> " + how) + "</div>";
    // with the Smash Guitar on, the picture is the player's own instrument in purple and green
    var big = d.querySelector("img.big");
    if (KG.smashSkin() && open && pic && big && KG.has(pic)) { var cv = KG.recolor(KG.src(pic), "inst"); cv.className = "big"; big.parentNode.replaceChild(cv, big); }
  }

  // ---- merch table
  var TABS = [
    { name: "Basses", list: KG.BASSES, own: "basses", use: "bass", pic: function (i) { return "sprites/bass-" + i; } },
    { name: "Outfits", list: KG.OUTFITS, own: "outfits", use: "outfit", pic: function (i) { return "sprites/outfit-" + i; } },
    { name: "Hair", list: KG.HAIRS, own: "hairs", use: "hair", swatch: function (it) { return it.c; } },
    { name: "Highways", list: KG.SKINS, own: "skins", use: "skin", swatch: function (it) { return it.tex === "tex/highway-keys" ? "linear-gradient(90deg,#3a1a08,#f2c12e,#3a1a08,#f2c12e,#3a1a08)" : "#" + ("000000" + ((it.tint & 0x7a3fc4) | 0x3a1a5a).toString(16)).slice(-6); } },
    { name: "Stage Show", list: KG.STAGEFX, own: "fx", pic: function (i) { return "sprites/" + KG.STAGEFX[i].pic; } }
  ];
  var shopSel = 0;
  render.shop = function () {
    KG.bg($("s-shop"), "sprites/bg-shop");
    wallet("shopWallet");
    var tb = $("shopTabs"); tb.innerHTML = "";
    TABS.forEach(function (t, i) {
      var b = el("button", "btn sm nav" + (i === ctx.shopTab ? " sel" : ""), t.name);
      b.onclick = function () { ctx.shopTab = i; shopSel = 0; A.sfx("move"); keep(render.shop, tb, i); };
      tb.appendChild(b);
    });
    var T = TABS[ctx.shopTab], g = $("shopGrid"); g.innerHTML = "";
    T.list.forEach(function (it, i) {
      var key = T.own === "fx" ? it.id : i, owned = !!S[T.own][key], using = T.use ? S[T.use] === i : owned;
      var b = el("button", "card nav" + (using ? " sel" : ""));
      b.innerHTML = (T.pic ? KG.imgHTML(T.pic(i), "main", it.name) : '<span class="swatch" style="background:' + T.swatch(it) + '"></span>') + "<b>" + it.name + "</b><small>" +
        (owned ? (using ? (T.use ? "Using" : "Yours") : "Yours") : KG.imgHTML("sprites/hud-pick", "", "") + it.cost) + "</small>";
      b._onfocus = function () { shopSel = i; shopDetail(); };
      b.onclick = function () {
        shopSel = i; shopDetail();
        if (owned) { if (T.use) { S[T.use] = i; KG.store(); A.sfx("ok"); if (T.use === "bass") { A.init(); [0, 7, 12].forEach(function (s, k) { setTimeout(function () { A.free(40 + s, A.BASSES[i], 0.3); }, k * 130); }); } keep(render.shop, g, i); } return; }
        if (S.picks < it.cost) { A.sfx("no"); return UI.popup({ pic: "sprites/hud-pick", round: false, title: "Not enough picks yet", text: "You need " + (it.cost - S.picks) + " more picks for the " + it.name + ". Play songs to earn picks!", then: function () { keep(render.shop, g, i); } }); }
        UI.popup({ pic: T.pic ? T.pic(i) : "sprites/hud-pick", round: false, title: "Get the " + it.name + "?", text: "It costs " + it.cost + " picks. You have " + S.picks + ".", buttons: [
          { label: "Yes, get it!", fn: function () { S.picks -= it.cost; S[T.own][key] = 1; if (T.use) S[T.use] = i; KG.store(); A.sfx("buy"); keep(render.shop, g, i); } },
          { label: "Not now", fn: function () { keep(render.shop, g, i); } }] });
      };
      if (i === shopSel) b.setAttribute("data-first", "");
      g.appendChild(b);
    });
    shopDetail();
  };
  function shopDetail() {
    var T = TABS[ctx.shopTab], it = T.list[shopSel] || T.list[0], i = T.list.indexOf(it), key = T.own === "fx" ? it.id : i, owned = !!S[T.own][key];
    $("shopDetail").innerHTML = (T.pic ? KG.imgHTML(T.pic(i), "big", it.name) : '<span class="swatch" style="height:70px;background:' + T.swatch(it) + '"></span>') + "<h3>" + it.name + "</h3><div class='say'>" +
      (it.say || (T.name === "Outfits" ? "A new look for Karah on stage." : T.name === "Hair" ? "A new hair color for Karah." : "A new look for the note highway.")) + "<br><b>" + (owned ? "This is yours." : "Costs " + it.cost + " picks.") + "</b></div>";
  }

  // ---- jam room
  render.jam = function () {
    KG.bg($("s-jam"), "sprites/bg-menu");
    var b = $("jamBeats"); b.innerHTML = "";
    KG.JAMSTYLES.forEach(function (j, i) {
      var r = el("button", "row nav", '<div class="t"><b>' + j.name + "</b></div>"); r.style.minHeight = "44px";
      r.onclick = function () { A.sfx("ok"); ctx.mode = "jam"; G.start({ free: { st: i }, mode: "jam", diff: 2 }); };
      b.appendChild(r);
    });
    var l = $("jamList"); l.innerHTML = "<div class='lbl'>My jams (saved as levels)</div>";
    if (!S.jams.length) l.appendChild(el("div", "say", "No jams yet. Pick a beat and play!"));
    S.jams.forEach(function (j, i) {
      var r = el("button", "row nav", '<div class="t"><b>' + j.name + "</b><small>" + j.notes.length + " notes over the " + KG.JAMSTYLES[j.st].name + "</small></div>");
      r.onclick = function () { A.sfx("ok"); ctx.mode = "jam"; G.start({ jam: j, mode: "jam", diff: 2 }); };
      l.appendChild(r);
    });
  };

  // ---- options and help
  render.options = function () {
    KG.bg($("s-options"), "sprites/bg-menu");
    var l = $("optList"), keepIdx = Array.prototype.indexOf.call(l.children, UI.foc ? UI.foc.parentNode : null); l.innerHTML = "";
    function row(title, sub, label, fn) {
      var r = el("div", "optrow", '<div class="t">' + title + (sub ? "<small>" + sub + "</small>" : "") + "</div>"), b = el("button", "btn sm nav", label);
      b.onclick = function () { fn(); A.sfx("move"); var i = Array.prototype.indexOf.call(l.children, r); render.options(); var nb = l.children[i] && l.children[i].querySelector(".nav"); if (nb && UI.base === "options" && !UI.over) setFocus(nb, true); };
      r.appendChild(b); l.appendChild(r);
    }
    row("Sound", "", S.sound ? "On" : "Off", function () { A.init(); A.setSound(!S.sound); KG.store(); });
    row("Volume", "", Math.round(S.vol * 100) + "%", function () { S.vol = S.vol <= 0.3 ? 1 : S.vol - 0.25; A.setSound(S.sound); KG.store(); });
    row("Controller type", "Guitar: the five colored buttons are the lanes, no strumming needed", S.pad === "guitar" ? "Guitar controller" : "Game controller", function () { S.pad = S.pad === "guitar" ? "pad" : "guitar"; KG.store(); });
    row("Sound delay", "If the notes feel early or late, fix it here", S.calib + " ms", function () { cal.mode = "sound"; UI.show("calib"); });
    if (KG.Phone && KG.Phone.ok) {
      row("Phone bass", "Use a phone as the bass: it shows the strings", "Connect", function () { KG.Phone.open(); });
      row("Phone delay", "If plucks on the phone count late, fix it here", S.padDelay + " ms", function () { cal.mode = "pad"; UI.show("calib"); });
    }
    row("No-Fail kid mode", "The song never stops early", S.nofail ? "On" : "Off", function () { S.nofail = !S.nofail; KG.store(); });
    row("Band name", "", KG.BANDS[S.band % KG.BANDS.length], function () { S.band = (S.band + 1) % KG.BANDS.length; KG.store(); });
    if (KG.smashOn()) row("Smash Mode" + KG.smashTag("UNLOCKED"), "The Smash Hits album and the Smash Guitar", "What is it?", function () { smashHello(true); });
    else row("Secret code", "Know a secret code? Type it in here", "Enter", function () { codeOpen(); });
    row("Erase my saved game", "Start over from the garage", "Erase", function () {
      UI.popup({ pic: "sprites/mood-oops", title: "Erase everything?", text: "All stars, picks and unlocked players will be gone.", buttons: [{ label: "No, keep it", fn: function () { UI.show("options"); } }, { label: "Yes, erase", fn: function () { KG.resetSave(); S = KG.save; A.setSound(true); UI.show("title"); } }] });
    });
    $("helpBox").innerHTML = "<div class='say'><b>How to play</b><br>Gems slide down the lanes. Press the lane's button when the gem reaches the line. Hold long gems. Hit the glowing gems to fill Star Power, then let it rip!<br><br>" +
      "<b>Groove:</b> Karah plays bass, so after 30 notes in a row her groove meter can push the score up to x6. Guitars stop at x4.<br><b>Slap notes</b> (gems with a white ring) are worth extra.</div>" +
      "<div class='say'><div class='keys'><b>Keyboard</b><span>Lanes A S D F G (or 1 to 5). Space: Star Power. Shift: wiggle a long note. Esc: pause. Arrows and Enter in menus.</span>" +
      "<b>Controller</b><span>Lanes LB, X, A, B, RB (the d-pad left, down, right also work). Y: Star Power. Move a stick to wiggle long notes. Start: pause. In menus: d-pad, A to pick, B to go back.</span>" +
      "<b>Touch</b><span>Tap the lanes at the bottom. Tap the round Star Power button when it glows.</span>" +
      (KG.Phone && KG.Phone.ok ? "<b>Phone</b><span>Pick \"Use your phone as the bass\", then open the address shown on your phone and type the 4 letters. The phone shows the strings: tap or strum a string to play its lane, keep your finger on it for a long gem, or use the colored buttons under the strings. Tap Star Power when it glows. In the menus the phone is a small controller.</span>" : "") +
      "<b>Guitar</b><span>Pick \"Guitar controller\" on the left: Green, Red, Yellow, Blue, Orange are the lanes. Select: Star Power.</span>" +
      (KG.smashOn() ? "<b>Smash</b><span>Smash Mode is unlocked! The Smash Hits album is in Quick Play, Play Together and at the purple and green S on the tour map. Switch the Smash Guitar on in Players or before a song (in Play Together every player has their own switch): Star Power is on for the whole song, and its button sets off a Mega Smash. Scores made with it are kept as Smash scores, apart from your ordinary best scores.</span>" : "") +
      "<b>Together</b><span>\"Play Together\" on the main menu: 1 to 4 players, each with their own highway, player and instrument. Join with a keyboard (A S D F G, and a second player on J K L ; '), a controller, a phone, or by tapping. Everybody shares the crowd meter. Fire Star Power at the same time as a band-mate for Band Power!</span></div></div>";
  };

  // ---- sound delay
  var cal = { on: false, times: [], taps: [], n: 10, gap: 0.6, mode: "sound" };
  var CALTXT = {
    sound: "Some speakers and TVs play sound a little late. Press <b>Start</b>, listen to the clicks, and tap along with every click (any lane button, the big button below, or A).",
    pad: "A phone sends its plucks through the air, and that takes a moment. Fix the <b>Sound delay</b> first. Then press <b>Start</b>, listen to the clicks, and tap <b>A</b> on the phone with every click. Only taps on the phone count here. Or set it by hand: if plucks on the phone are judged \"Late\", make this bigger."
  };
  UI.cal = cal; UI.calTap = function (phone) { calTap(phone); };
  function calKey() { return cal.mode === "pad" ? "padDelay" : "calib"; }
  function calSet(v) { if (cal.mode === "pad") S.padDelay = KG.clamp(v, 0, 300); else S.calib = KG.clamp(v, -150, 400); KG.store(); return S[calKey()]; }
  function calLabel() { return (cal.mode === "pad" ? "Phone delay: " : "Delay: ") + S[calKey()] + " ms"; }
  render.calib = function () {
    KG.bg($("s-calib"), "sprites/bg-menu");
    $("calTitle").textContent = cal.mode === "pad" ? "Phone Delay" : "Sound Delay"; $("calText").innerHTML = CALTXT[cal.mode];
    $("calNow").textContent = calLabel();
    var d = $("calDots"); d.innerHTML = ""; for (var i = 0; i < cal.n; i++) d.appendChild(el("i"));
    $("calStart").textContent = "Start"; $("calStart").setAttribute("data-first", "");
  };
  $("calMinus").onclick = function () { calSet(S[calKey()] - 10); $("calNow").textContent = calLabel(); };
  $("calPlus").onclick = function () { calSet(S[calKey()] + 10); $("calNow").textContent = calLabel(); };
  $("calZero").onclick = function () { calSet(0); $("calNow").textContent = calLabel(); };
  $("calStart").onclick = function () {
    if (cal.on) return calTap();
    A.init(); A.stopSong();
    var t0 = A.now() + 1.0; cal.times = []; cal.taps = []; cal.on = true; cal.shown = 0;
    for (var i = 0; i < cal.n; i++) { cal.times.push(t0 + i * cal.gap); A.clickAt(t0 + i * cal.gap); }
    $("calStart").textContent = cal.mode === "pad" ? "Tap A on the phone with the clicks!" : "Tap here with the clicks!";
    Array.prototype.forEach.call($("calDots").children, function (c) { c.className = ""; });
  };
  function calTap(phone) {
    if (!cal.on || (cal.mode === "pad" && phone !== true)) return;
    var t = A.now() - A.latency(), best = -1, bd = 9;
    cal.times.forEach(function (c, i) { if (Math.abs(t - c) < bd) { bd = Math.abs(t - c); best = i; } });
    if (best >= 0 && bd < 0.3) { cal.taps[best] = t - cal.times[best]; $("calDots").children[best].className = "hit"; }
  }
  function calFrame() {
    if (!cal.on) return;
    var now = A.now(), d = $("calDots").children;
    while (cal.shown < cal.n && now >= cal.times[cal.shown]) { if (d[cal.shown].className !== "hit") d[cal.shown].className = "on"; cal.shown++; }
    if (now > cal.times[cal.n - 1] + 0.5) {
      cal.on = false;
      var v = cal.taps.slice(2).filter(function (x) { return x != null; });
      if (v.length >= 4) { var sum = 0; v.forEach(function (x) { sum += x; }); var ms = Math.round(sum / v.length * 1000 / 5) * 5; $("calNow").textContent = (cal.mode === "pad" ? "Phone delay set to " : "Delay set to ") + calSet(cal.mode === "pad" ? ms - S.calib : ms) + " ms"; A.sfx("ok"); }
      else $("calNow").textContent = cal.mode === "pad" ? "Tap A on the phone along with more of the clicks, then try again." : "Tap along with more of the clicks, then try again.";
      $("calStart").textContent = "Start";
    }
  }

  // ---------------------------------------------------------------- story
  var st = { list: null, i: 0, then: null };
  function story(key, then) {
    st.list = KG.STORY[key]; st.i = 0; st.then = then; st.key = key;
    UI.show("story");
  }
  render.story = function () {
    var p = st.list[st.i];
    KG.bg($("storyPic"), "sprites/" + p.pic);
    if (!KG.has("sprites/" + p.pic)) $("storyPic").style.background = "linear-gradient(#3a1a6a,#12081f)";
    $("storyFace").innerHTML = KG.imgHTML("sprites/face-" + p.who, "f", "");
    $("storyText").textContent = p.text;
    $("storyNext").textContent = st.i === st.list.length - 1 ? "OK!" : "Next";
    $("storySkip").style.display = st.list.length > 1 && st.i < st.list.length - 1 ? "" : "none";
    $("storyNext").setAttribute("data-first", "");
  };
  function storyDone() { S.seen[st.key] = 1; KG.store(); var t = st.then; st.then = null; if (t) t(); }
  $("storyNext").onclick = function () { A.sfx("ok"); if (st.i < st.list.length - 1) { st.i++; render.story(); setFocus($("storyNext"), true); } else storyDone(); };
  $("storySkip").onclick = function () { A.sfx("back"); storyDone(); };

  // ---------------------------------------------------------------- results and what comes next
  UI.results = function (r) {
    var btns = $("resBtns"); btns.innerHTML = "";
    $("s-results").classList.toggle("band", !!r.band);
    if (r.band) return KG.Together.results(r, stars);
    function B(label, fn, gold) { var b = el("button", "btn nav" + (gold ? " gold" : ""), label); b.onclick = function () { A.sfx("ok"); UI.hideOver(); fn(); }; btns.appendChild(b); if (gold) b.setAttribute("data-first", ""); }
    var again = function (extra) { return function () { var o = {}; for (var k in r.o) o[k] = r.o[k]; if (extra) for (k in extra) o[k] = extra[k]; G.start(o); }; };
    var toList = function () { if (r.o.mode === "jam") UI.show("jam"); else UI.show("venue"); };
    $("resSong").textContent = r.song.t + (r.o.mode === "jam" ? "" : "  -  " + KG.DIFFS[r.diff].name + "  -  " + KG.BANDS[S.band % KG.BANDS.length]);
    $("resStars").innerHTML = ""; $("resStats").innerHTML = "";
    if (r.jamNotes) {
      $("resTitle").textContent = "Nice jam!";
      $("resPose").innerHTML = KG.imgHTML("sprites/pose-groove", "pose", "");
      $("resSay").textContent = r.jamNotes.length >= 4 ? "You played " + r.jamNotes.length + " notes. Save it and it becomes a level you can play." : "Play a few more notes next time and you can save your jam as a level.";
      if (r.jamNotes.length >= 4) B("Save this jam", function () { S.jams.unshift({ name: "My Jam " + (S.jams.length + 1) + " (" + KG.JAMSTYLES[r.jamSt].name + ")", st: r.jamSt, notes: r.jamNotes.slice(0, 400) }); S.jams.length = Math.min(S.jams.length, 5); KG.store(); UI.show("jam"); }, true);
      B("Jam again", again()); B("Back to the Jam Room", toList, r.jamNotes.length < 4);
      return UI.show("results");
    }
    var pct = Math.round(r.pct * 100), lost = r.why === "fail" || !r.won;
    $("resStats").innerHTML = "<span>" + (r.smash ? "Smash score" + KG.smashTag() : "Score") + "</span><b>" + KG.fmt(r.score) + "</b><span>Notes hit</span><b>" + r.hits + " of " + r.total + " (" + pct + "%)</b><span>Best run</span><b>" + r.best + " in a row</b>" +
      (r.rival ? "<span>" + KG.char(r.rival).name + "</span><b>" + KG.fmt(r.rivalScore) + "</b>" : "") + (r.picks ? "<span>Picks earned</span><b>+" + r.picks + "</b>" : "");
    if (lost) {
      $("resTitle").textContent = r.why === "fail" ? "The crowd wandered off..." : KG.char(r.rival).name + " wins this round!";
      $("resPose").innerHTML = KG.imgHTML("sprites/pose-oops", "pose", "");
      $("resSay").textContent = r.why === "fail" ? "No worries. Every bass player misses notes. Try again, or turn on No-Fail so the song never stops." : "So close! Hit more notes in a row to build your multiplier, then try again.";
      B("Try again", again(), true);
      if (r.why === "fail") B("Try again with No-Fail", function () { S.nofail = true; KG.store(); again({ nofail: true })(); });
      if (r.diff > 0) B("Try an easier level", function () { S.diff = r.diff - 1; KG.store(); again({ diff: r.diff - 1 })(); });
      B("Song list", toList);
    } else {
      $("resTitle").textContent = r.rival ? "You won the bass duel!" : r.gold ? "PERFECT! Every single note!" : r.stars >= 4 ? "You rocked it!" : r.stars >= 3 ? "Great show!" : "Song finished!";
      $("resStars").innerHTML = stars(r.stars, r.gold); $("resStars").className = "stars" + (r.gold ? " gold" : "");
      $("resPose").innerHTML = KG.imgHTML(r.ch.id === "karah" ? (r.stars >= 4 ? "sprites/pose-victory" : "sprites/pose-power") : "sprites/face-" + r.ch.id, "pose", "");
      $("resSay").textContent = r.practice ? "Practice run: play at full speed to earn stars and picks." : r.gold ? "Gold stars! Not one note missed." : r.smash ? (r.newBest ? "A new best Smash score! " : "") + "Smash Guitar scores are kept apart from your ordinary best scores." : r.newBest ? "A new best score!" : r.stars < 3 ? "Hit more notes for more stars. 3 stars at 70%." : "The crowd loved it.";
      B("Next", function () { afterWin(r); }, true);
      B("Play again", again());
    }
    UI.show("results");
  };
  function syncUnlocks() {            // anything earned by finished venues is unlocked (also mends old saves)
    var fresh = [];
    KG.CHARS.forEach(function (c) { if (c.unlock != null && !S.chars[c.id] && KG.venueDone(c.unlock)) { S.chars[c.id] = 1; fresh.push(c); } });
    if (fresh.length) KG.store();
    return fresh;
  }
  function afterWin(r) {
    if (r.o.mode === "jam") return UI.show("jam");
    if (KG.VENUES[KG.venueOf(r.song.id)].smash) return UI.show("venue");          // the secret album: no encore, no story, nothing to unlock
    var v = KG.venueOf(r.song.id), V = KG.VENUES[v], last = r.song.id === V.songs[V.songs.length - 1], fresh = syncUnlocks(), sm = KG.STORYMAP[v];
    if (!last || !KG.venueDone(v)) {
      // when this was the last ordinary song, say that the encore is open
      var enc = V.songs[V.songs.length - 1];
      if (r.first && KG.songOpen(enc) && !KG.bestOf(enc).stars && r.song.id !== enc) {
        var es = KG.Songs.LIST[enc];
        return UI.popup({ pic: es.duel ? "sprites/face-" + es.duel : "sprites/ico-pass", round: !!es.duel, title: es.duel ? "A bass duel!" : "Encore!", text: es.duel ? KG.char(es.duel).name + " wants a bass duel: \"" + es.t + "\"." : "The crowd wants one more: \"" + es.t + "\" is open.", then: function () { UI.show("venue"); } });
      }
      return UI.show("venue");
    }
    var steps = [];
    if (sm.out && !S.seen[sm.out]) steps.push(function (next) { story(sm.out, next); });
    fresh.forEach(function (c) {
      steps.push(function (next) { A.sfx("win"); UI.popup({ pic: "sprites/face-" + c.id, title: c.drums ? c.name + " steps out front!" : c.name + " joins as a player!", text: (c.drums ? c.name + " hands the drum sticks to Gus and straps on his " + c.inst + ". You can now play as " + c.name + "." : "You can now play as " + c.name + " on the " + c.inst + ".") + " Pick players from the main menu or before a song.", then: next }); });
    });
    if (r.first && v < 7) steps.push(function (next) { S.venue = v + 1; KG.store(); UI.popup({ pic: "sprites/ico-bus", round: false, title: "Next stop: " + KG.VENUES[v + 1].name + "!", text: KG.VENUES[v + 1].sub, then: next }); });
    if (r.first && v === 7) steps.push(function (next) { UI.popup({ pic: "sprites/ico-trophy", round: false, title: "You finished the tour!", text: "Every song is open in Quick Play. Go back for gold stars, try the harder levels, and collect every bass.", then: next }); });
    var i = 0, run = function () { if (i < steps.length) steps[i++](run); else if (r.first) UI.show(v === 7 ? "main" : "map"); else UI.show("venue"); };
    run();
  }

  // ---- pause
  render.pause = function () {
    var free = G.cur && G.cur.free;
    $("pzJam").style.display = free ? "" : "none";
    $("pzSound").textContent = "Sound: " + (S.sound ? "On" : "Off");
    $("pzResume").setAttribute("data-first", "");
    // Band Mode: anybody can pause, and anybody's controller works the menu; say who stopped the song
    var by = G.cur && G.cur.band && G.cur.pausedBy != null ? G.cur.players[G.cur.pausedBy] : null;
    $("pzWho").style.display = by ? "block" : "none"; $("pzWho").textContent = by ? "P" + (by.i + 1) + " " + by.name + " paused. Anybody can pick." : "";
    $("pzWho").style.color = by ? by.color : "";
  };
  $("pzResume").onclick = function () { UI.hideOver(); G.resume(); };
  $("pzJam").onclick = function () { UI.hideOver(); G.finishJam(); };
  $("pzRestart").onclick = function () { var o = G.cur.o; UI.hideOver(); G.quit(); G.start(o); };
  $("pzSound").onclick = function () { A.setSound(!S.sound); KG.store(); render.pause(); };
  $("pzQuit").onclick = function () { var m = G.cur.o.mode; UI.hideOver(); G.quit(); if (m === "jam") UI.show("jam"); else if (m === "band") UI.show("band"); else UI.show("venue"); };
  $("pauseBtn").onclick = function () { G.pause(); };
  $("spBtn").onclick = function () { G.star(); };

  // ---------------------------------------------------------------- menu music: the band plays an open song quietly
  var musicIdx = -1;
  function menuMusic() {
    if (!A.ready || G.on || UI.base === "play" || cal.on || UI.base === "calib") return;
    if (A.songLen() && A.songTime() < A.songLen() + 0.5) return;
    var open = []; KG.Songs.LIST.forEach(function (s) { if ((KG.bestOf(s.id).stars || s.id < 3) && (!s.smash || KG.smashOn())) open.push(s); });
    musicIdx = (musicIdx + 1 + Math.floor(Math.random() * 2)) % open.length;
    A.startSong(KG.Songs.build(open[musicIdx], {}), { auto: true, part: null, vol: 0.32, noCount: true });
  }

  // ---------------------------------------------------------------- keyboard
  var LKEYS = { a: 0, s: 1, d: 2, f: 3, g: 4, "1": 0, "2": 1, "3": 2, "4": 3, "5": 4, j: 0, k: 1, l: 2 };
  function useKb() { document.body.classList.remove("gp"); }
  window.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === "F2") return;
    A.init(); useKb();
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (KG.Together && KG.Together.active()) { if (KG.Together.key(e, k, true)) e.preventDefault(); return; }
    if (UI.base === "play" && !UI.over) {
      if (k in LKEYS) { if (!e.repeat) G.press(LKEYS[k]); e.preventDefault(); }
      else if (k === " ") { G.star(); e.preventDefault(); }
      else if (k === "Shift") G.shift = true;
      else if (k === "Escape" || k === "p" || k === "Enter") { G.pause(); e.preventDefault(); }
      return;
    }
    if (cal.on && (k === " " || k === "Enter" || k in LKEYS)) { if (!e.repeat) calTap(); e.preventDefault(); return; }
    if (UI.base === "code" && !UI.over) {                       // the secret code: letters type, Backspace rubs out, Enter is OK
      // (typing puts the highlight on OK, so Enter then sends the code; with the arrows, Enter picks the lit letter)
      var typed = /^[a-z]$/.test(k) ? k.toUpperCase() : k === " " ? " " : k === "Backspace" ? "DEL" : null;
      if (typed) { codeKey(typed); setFocus($("codeKeys").lastChild, true); e.preventDefault(); return; }
    }
    if (k === "ArrowUp" || k === "w") UI.move(0, -1); else if (k === "ArrowDown") UI.move(0, 1); else if (k === "ArrowLeft") UI.move(-1, 0); else if (k === "ArrowRight") UI.move(1, 0);
    else if (k === "Enter" || k === " ") { if (!e.repeat) { if (UI.foc && UI.foc.tagName === "A") return; UI.ok(); } }
    else if (k === "Escape" || k === "Backspace") UI.back();
    else return;
    e.preventDefault();
  });
  window.addEventListener("keyup", function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (KG.Together && G.cur && G.cur.band) { KG.Together.key(e, k, false); return; }
    if (k in LKEYS) G.release(LKEYS[k]);
    if (k === "Shift") G.shift = false;
  });

  // ---------------------------------------------------------------- touch on the lane pads
  var padsEl = $("pads"), ptr = {};
  function padOf(e) { var t = e.target.closest ? e.target.closest(".pad") : null; return t ? +t.dataset.lane : -1; }
  padsEl.addEventListener("pointerdown", function (e) {
    var l = padOf(e); if (l < 0) return;
    e.preventDefault(); A.init(); ptr[e.pointerId] = l;
    if (e.pointerType === "touch") document.body.classList.add("touch");
    e.target.closest(".pad").classList.add("dn"); G.press(l);
  });
  function padUp(e) { var l = ptr[e.pointerId]; if (l == null) return; delete ptr[e.pointerId]; var p = padsEl.children[l]; if (p) p.classList.remove("dn"); G.release(l); }
  window.addEventListener("pointerup", padUp); window.addEventListener("pointercancel", padUp);
  padsEl.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  // ---------------------------------------------------------------- game controller
  var gpPrev = [], gpRep = { dx: 0, dy: 0, t: 0 };
  function pollPad(dt) {
    // every controller counts, and so does every phone (MackPad); during a song only the phone that is playing
    // works the lanes, the other phones can just pause
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], p, i, j, found = false, b = [], any = false, lx = 0, ly = 0, ax = [0, 0, 0, 0];
    // the Band Mode lobby and a Band Mode song: every controller is its own player (js/together.js)
    if (KG.Together && KG.Together.active()) { gpPrev = KG.Together.pads(pads, dt); return; }
    if (KG.Together) KG.Together.idle();
    var inSong = UI.base === "play" && !UI.over, lead = KG.Phone ? KG.Phone.lead() : 0;
    for (i = 0; i < 17; i++) b[i] = false;
    for (i = 0; i < pads.length; i++) {
      p = pads[i]; if (!p || p.connected === false || !p.buttons) continue;
      found = true;
      var extra = inSong && p.mackpad && p.player !== lead;
      for (j = 0; j < p.buttons.length; j++) if (p.buttons[j] && (p.buttons[j].pressed || p.buttons[j].value > 0.5) && (!extra || j === 9)) { b[j] = true; any = true; }
      if (extra || !p.axes) continue;
      for (j = 0; j < Math.min(4, p.axes.length); j++) if (Math.abs(p.axes[j] || 0) > Math.abs(ax[j])) ax[j] = p.axes[j];
    }
    if (!found) return;
    function down(n) { return b[n] && !gpPrev[n]; }
    lx = ax[0]; ly = ax[1];
    if (any || Math.abs(lx) > 0.5 || Math.abs(ly) > 0.5) { if (!document.body.classList.contains("gp")) { document.body.classList.add("gp"); document.body.classList.remove("touch"); } A.init(); }
    if (UI.base === "play" && !UI.over) {
      var lanes = G.cur ? G.cur.lanes : 5, map = G.laneButtons(lanes), guitar = S.pad === "guitar";
      for (var l = 0; l < lanes; l++) {
        var now = false, was = false;
        for (var k = 0; k < map[l].length; k++) { if (b[map[l][k]]) now = true; if (gpPrev[map[l][k]]) was = true; }
        if (now && !was) G.press(l); else if (!now && was) G.release(l);
      }
      if (guitar ? down(8) : (down(3) || down(12))) G.star();
      if (down(9)) G.pause();
      var w = 0; for (i = 0; i < 4; i++) w = Math.max(w, Math.abs(ax[i] || 0)); G.whammy(w);
    } else {
      var dx = (b[15] || lx > 0.55 ? 1 : 0) - (b[14] || lx < -0.55 ? 1 : 0), dy = (b[13] || ly > 0.55 ? 1 : 0) - (b[12] || ly < -0.55 ? 1 : 0);
      if (dx !== gpRep.dx || dy !== gpRep.dy) { gpRep.dx = dx; gpRep.dy = dy; gpRep.t = 0.38; if (dx) UI.move(dx, 0); else if (dy) UI.move(0, dy); }
      else if (dx || dy) { gpRep.t -= dt; if (gpRep.t <= 0) { gpRep.t = 0.16; if (dx) UI.move(dx, 0); else UI.move(0, dy); } }
      if (down(0)) { if (UI.foc && UI.foc.tagName === "A" && !cal.on) UI.foc.click(); else UI.ok(); }
      else if (down(1)) UI.back();
      else if (down(9)) { if (UI.over === "pause") G.resume(); else if (UI.base === "title") UI.ok(); }
    }
    gpPrev = b;
  }

  // ---------------------------------------------------------------- the loop
  var last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    pollPad(dt);
    if (G.on) { G.autoStep(); G.frame(dt); }
    else if (UI.base === "play") { St.frame(dt, { energy: 0.8, noHighway: true }); }
    else { A.tick(); if (cal.on) calFrame(); else if (A.ready && A.songLen() && A.songTime() > A.songLen() + 0.5) menuMusic(); }
  }
  window.addEventListener("resize", function () { St.resize(); G.layout(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) G.pause(); });
  window.addEventListener("blur", function () { G.releaseAll(); });

  // ---------------------------------------------------------------- go
  if (KG.TOUCH) document.body.classList.add("touch");
  ["icoRock", "icoSp", "icoGroove"].forEach(function (id, i) { $(id).innerHTML = KG.imgHTML("sprites/" + ["hud-crowd", "hud-power", "hud-groove"][i], "", ""); });
  if (KG.has("sprites/hud-shield")) $("hudMult").style.backgroundImage = "url(" + KG.src("sprites/hud-shield") + ")";
  if (KG.has("sprites/hud-power")) $("spBtn").style.backgroundImage = "url(" + KG.src("sprites/hud-power") + ")";
  $("titleHint").textContent = KG.TOUCH ? "Tap to start. A game controller works too." : "Press Enter, click, or press A on a game controller";
  St.init($("gl"));
  KG.Models.loadProps();
  syncUnlocks();
  UI.show("title");
  requestAnimationFrame(loop);

  // ---- test hooks: ?song=12&diff=2&auto=0.9 starts a song straight away; ?all=1 opens everything
  window.__game = { KG: KG, UI: UI, G: G, ctx: ctx, story: story, afterWin: afterWin };
  UI.ctx = ctx; UI.stars = stars; UI.setFocus = setFocus;
  if (KG.Q.auto != null) G.auto(parseFloat(KG.Q.auto));
  if (KG.Q.song != null && !KG.Q.band) {
    KG.Models.loadProps().then(function () {
      if (KG.Q.char) S.char = KG.Q.char;
      ctx.song = +KG.Q.song; ctx.venue = KG.venueOf(ctx.song); S.seen.help = 1;
      G.start({ song: +KG.Q.song, mode: "quick", diff: KG.Q.diff != null ? +KG.Q.diff : S.diff, speed: KG.Q.speed ? +KG.Q.speed : 1 });
    });
  }
})();
