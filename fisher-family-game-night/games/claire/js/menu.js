// Claire's World: title, bedroom menu, level lists, My Style, pause.
(function () {
  "use strict";
  var $ = CW.$, S = CW.S;
  var GAMES = {
    softball: { title: "Backyard Softball", levels: function () { return CW.SB_LEVELS; }, start: function (i) { CW.startSoftball({ level: i }); } },
    art: { title: "Art Studio", levels: function () { return CW.ART_LEVELS; }, start: function (i) { CW.startArt({ level: i }); } },
    salon: { title: "Beauty Salon", levels: function () { return CW.SALON_LEVELS; }, start: function (i) { CW.startSalon({ level: i }); } }
  };
  function total(g) { return S.stars[g].reduce(function (a, b) { return a + b; }, 0); }

  // ---------- title ----------
  CW.loadArt(["logo", "banner", "bg-bedroom", "claire-everyday", "claire-uniform", "bg-studio"], function () {
    CW.loadArt(["frame-0", "frame-1", "frame-2", "frame-3", "frame-4", "frame-5", "award-blue", "award-red", "award-white"]);   // frames and ribbons show up all over
    if (CW.has("logo")) { $("titleLogo").src = CW.url("logo"); $("titleLogo").hidden = false; $("titleText").hidden = true; }
    if (CW.has("banner")) $("scr-title").style.backgroundImage = "url(" + CW.url("banner") + ")";
    ["scr-levels", "scr-custom", "scr-hang", "scr-party"].forEach(function (id) { if (CW.has("bg-studio")) $(id).style.backgroundImage = "linear-gradient(rgba(18,165,165,.55),rgba(18,165,165,.55)),url(" + CW.url("bg-studio") + ")"; });
    if (CW.has("claire-everyday")) $("roomClaire").src = CW.url("claire-everyday");
    paintRoom();
  });
  $("btnPlay").onclick = function () { CW.sfx("pick"); CW.show("room"); };
  function sound() { CW.setMute(!S.mute); CW.sfx("tap"); }
  $("btnTitleSound").onclick = sound; $("btnRoomSound").onclick = sound; $("pzSound").onclick = sound;
  CW.setMute(S.mute);

  // ---------- bedroom ----------
  function paintRoom() {
    var im = CW.img("bg-bedroom"), cv = $("roomBg"); if (!im) { cv.width = 30; cv.height = 20; var q = cv.getContext("2d"); q.fillStyle = "#12a5a5"; q.fillRect(0, 0, 30, 20); return; }
    var c = CW.recolor(im, [{ from: 160, to: 200, minS: .25, hue: CW.ROOM[S.custom.room][1], sat: .8 }]);
    cv.width = c.width; cv.height = c.height; cv.getContext("2d").drawImage(c, 0, 0);
  }
  CW.onShow("room", function () {
    ["softball", "art", "salon"].forEach(function (g) { $("cs-" + g).innerHTML = "&#9733; " + total(g) + " of 15" + (g === "softball" && S.trophy ? " &middot; Trophy!" : ""); });
  });
  ["softball", "art", "salon"].forEach(function (g) { $("door-" + g).onclick = function () { CW.sfx("pick"); CW.openLevels(g); }; });
  var cards = document.querySelectorAll(".card");
  for (var i = 0; i < cards.length; i++) cards[i].onclick = function () { CW.sfx("pick"); CW.openLevels(this.dataset.go); };
  $("btnGallery").onclick = function () { CW.sfx("pick"); CW.openGallery(function () { CW.show("room"); }); };
  $("btnCustom").onclick = function () { CW.sfx("pick"); CW.show("custom"); };
  var backs = document.querySelectorAll("[data-back]");
  for (i = 0; i < backs.length; i++) backs[i].onclick = function () { CW.sfx("back"); CW.show(this.dataset.back); };

  // ---------- level lists ----------
  CW.openLevels = function (g) {
    var G = GAMES[g], L = G.levels(), el = $("lvList"); $("lvTitle").textContent = G.title; el.innerHTML = "";
    L.forEach(function (lv, i) {
      var b = document.createElement("button"), open = CW.unlocked(g, i); b.className = "lv"; b.disabled = !open; b.dataset.lv = i;
      b.innerHTML = "<b>" + (i + 1) + ". " + lv.name + "</b><small>" + (open ? lv.desc : "Finish level " + i + " to open this one.") + "</small><span>" + CW.starsHTML(S.stars[g][i]) + "</span>";
      b.onclick = function () { CW.sfx("pick"); G.start(i); }; el.appendChild(b);
    });
    var ex = $("lvExtra"); ex.innerHTML = "";
    function extra(t, fn) { var b = document.createElement("button"); b.className = "pill"; b.textContent = t; b.onclick = function () { CW.sfx("pick"); fn(); }; ex.appendChild(b); }
    if (g === "softball") extra("Two players", function () {
      var html = "<h2>Two player derby</h2><p>Take turns batting on one device. Player 1 is Claire. Who is player 2?</p><div class='row wrap'>";
      ["corbin", "caleb", "erica", "gideon", "champ"].forEach(function (f) { html += '<button class="pill" data-f="' + f + '" style="flex-direction:column;border-radius:16px;padding:6px 10px">' + (CW.has("face-" + f) ? '<img src="' + CW.url("face-" + f) + '" alt="" style="height:56px">' : "") + (f === "champ" ? "The Champ" : f.charAt(0).toUpperCase() + f.slice(1)) + "</button>"; });
      CW.msg(html + "</div>", [["Back"]]);
      var bs = $("msgBox").querySelectorAll("[data-f]");
      for (var k = 0; k < bs.length; k++) bs[k].onclick = function () { CW.closeMsg(); CW.sfx("pick"); CW.startSoftball({ two: true, p2: this.dataset.f }); };
    });
    if (g === "art") { extra("Free draw", function () { CW.startArt({ free: true }); }); extra("Draw with friends", function () { CW.startParty(); }); extra("Gallery", function () { CW.openGallery(function () { CW.openLevels("art"); }); }); }
    if (g === "salon") { extra("Free style", function () { CW.startSalon({ free: true }); }); extra("Gallery", function () { CW.openGallery(function () { CW.openLevels("salon"); }); }); }
    CW.show("levels");
  };

  // ---------- My Style ----------
  function custom() {
    var c = S.custom;
    function set(key, after) { return function (i) { c[key] = i; CW.save(); custom(); if (after) after(); }; }
    CW.swatches($("swUni"), CW.UNI, c.uni, set("uni"), function (it) { return it[1] == null ? "#178f8f" : "hsl(" + it[1] + ",70%,36%)"; });
    CW.swatches($("swTrim"), CW.TRIM, c.trim, set("trim"), function (it) { return it[1] == null ? "#e8306e" : it[1] < 0 ? "#a7b1b7" : "hsl(" + it[1] + ",85%,52%)"; });
    CW.swatches($("swRoom"), CW.ROOM, c.room, set("room", paintRoom), function (it) { return it[1] == null ? "#1aa3a0" : "hsl(" + it[1] + ",55%,48%)"; });
    CW.swatches($("swSalon"), CW.SALONC, c.salon, set("salon"), function (it) { return it[1]; });
    CW.swatches($("swSalon2"), CW.SALONC, c.salon2, set("salon2"), function (it) { return it[2]; });
    $("numVal").textContent = c.number;
    var cv = $("custPrev"), q = cv.getContext("2d"), im = CW.uni("claire-uniform"); q.clearRect(0, 0, 260, 380);
    if (im) { var h = 340, w = h * im.width / im.height; q.drawImage(im, 130 - w / 2, 14, w, h); }
    q.fillStyle = "#fff"; q.strokeStyle = "#23314a"; q.lineWidth = 4; CW.rr(q, 176, 300, 72, 62, 12); q.fill(); q.stroke();
    q.fillStyle = "#23314a"; q.font = "900 34px 'Trebuchet MS',sans-serif"; q.textAlign = "center"; q.fillText("#" + c.number, 212, 344);
  }
  CW.onShow("custom", custom);
  $("numUp").onclick = function () { S.custom.number = S.custom.number >= 99 ? 0 : S.custom.number + 1; CW.save(); CW.sfx("tap"); custom(); };
  $("numDown").onclick = function () { S.custom.number = S.custom.number <= 0 ? 99 : S.custom.number - 1; CW.save(); CW.sfx("tap"); custom(); };

  // ---------- pause ----------
  var pb = document.querySelectorAll("[data-pause]");
  for (i = 0; i < pb.length; i++) pb[i].onclick = function () { CW.sfx("tap"); CW.pause(true); };
  $("pzResume").onclick = function () { CW.sfx("tap"); CW.pause(false); };
  $("pzQuit").onclick = function () { CW.pause(false); CW.sfx("back"); CW.show("room"); };
  document.addEventListener("visibilitychange", function () { if (document.hidden && /^(softball|salon|art)$/.test(CW.screen()) && !CW.paused) CW.pause(true); });
})();
