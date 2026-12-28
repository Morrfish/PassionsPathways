// Claire's World, challenge 1: Backyard Softball. Bat in a home run derby, then pitch, back and forth.
(function () {
  "use strict";
  var $ = CW.$, clamp = CW.clamp, rand = CW.rand;
  var cv = $("sbCanvas"), x = cv.getContext("2d");
  var VW = 1536, VH = 1024;

  var LEVELS = CW.SB_LEVELS = [
    { name: "Backyard Warm-Up", desc: "vs Corbin. Short fence!", opp: "corbin", innings: 2, n: 6, fence: 150, win: .23, speed: 1.5, wind: 0, tricks: 0, skill: .17, bg: "bg-backyard-bat" },
    { name: "Sibling Showdown", desc: "vs Caleb. The wind starts blowing.", opp: "caleb", innings: 2, n: 6, fence: 168, win: .215, speed: 1.35, wind: 1, tricks: 0, skill: .26, bg: "bg-backyard-bat" },
    { name: "Mom's Turn", desc: "vs Erica. Watch for trick pitches!", opp: "erica", innings: 3, n: 5, fence: 178, win: .2, speed: 1.3, wind: 1, tricks: 1, skill: .33, bg: "bg-backyard-bat" },
    { name: "Dad's Big Swing", desc: "vs Gideon. Far fence at sunset.", opp: "gideon", innings: 3, n: 5, fence: 200, win: .195, speed: 1.2, wind: 1, tricks: 1, skill: .4, bg: "bg-backyard-bat", sunset: 1 },
    { name: "Under the Lights", desc: "Night game vs the neighborhood champ for the trophy!", opp: "champ", innings: 3, n: 6, fence: 192, win: .185, speed: 1.1, wind: 1, tricks: 1, skill: .46, bg: "bg-backyard-night" }
  ];
  var NAMES = { claire: "Claire", corbin: "Corbin", caleb: "Caleb", erica: "Erica", gideon: "Gideon", champ: "The Champ", courtnee: "Uncle Courtnee" };
  // An extra game outside the five levels (its stars are kept apart, in S.uncle.sb). Uncle Courtnee is the one family opponent with pitching pictures.
  var UNCLE = { name: "Uncle Courtnee's Challenge", opp: "courtnee", innings: 3, n: 5, fence: 185, win: .2, speed: 1.25, wind: 1, tricks: 1, skill: .36, bg: "bg-backyard-bat" };
  var SHIRT = { corbin: "#ffffff", caleb: "#1a9c9c", erica: "#e8306e", gideon: "#178f8f", claire: "#178f8f" };
  var PITCHES = [
    { id: "fast", name: "Fastball", tip: "straight", lap: 1.3, t: .62 },
    { id: "change", name: "Change-up", tip: "slow", lap: 1.2, t: .95 },
    { id: "rise", name: "Rise ball", tip: "climbs", lap: 1.05, t: .72 },
    { id: "drop", name: "Drop ball", tip: "sinks", lap: 1.05, t: .72 },
    { id: "curve", name: "Curve", tip: "bends", lap: 1.0, t: .78 }
  ];
  var ART = ["bg-backyard-bat", "bg-backyard-pitch", "bg-backyard-night", "claire-bat-0", "claire-bat-1", "claire-bat-2", "claire-bat-3",
    "claire-pitch-0", "claire-pitch-1", "claire-pitch-2", "claire-pitch-3", "claire-cheer", "claire-shrug", "claire-uniform",
    "corbin-stance", "caleb-stance", "erica-stance", "gideon-stance", "corbin-swing", "caleb-swing", "erica-swing", "gideon-swing",
    "champ-stance", "champ-hit", "champ-swing", "champ-pitch", "champ-point", "champ-clap", "ball", "trampoline", "shed", "pool",
    "face-corbin", "face-caleb", "face-erica", "face-gideon", "face-claire",
    "courtnee-stance", "courtnee-swing", "courtnee-miss", "courtnee-windup", "courtnee-release", "courtnee-cheer", "face-courtnee",
    "claire-nobat-0", "claire-nobat-1", "claire-nobat-2", "claire-nobat-3"].concat(CW.KITART);

  var G = null, raf = 0, last = 0, T = 0, lastNow = 0;
  var sc = 1, ox = 0, oy = 0, cw = 0, ch = 0, dpr = 1;

  function layout() {
    dpr = CW.fit(cv); cw = cv.width; ch = cv.height;
    sc = Math.max(cw / VW, Math.min(ch / VH, cw / 700));
    var vw = cw / sc, vh = ch / sc;
    ox = clamp(VW / 2 - vw / 2, 0, Math.max(0, VW - vw));
    oy = vh >= VH ? 0 : clamp((G && G.half === "pitch" ? 484 : 575) - vh / 2, 0, VH - vh);
  }
  function toV(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr / sc + ox, y: (e.clientY - r.top) * dpr / sc + oy }; }

  // ---------- start ----------
  CW.startSoftball = function (opt) {
    var L = opt.two ? { name: "Two Player Derby", opp: opt.p2, innings: 3, n: 5, fence: 172, win: .21, speed: 1.3, wind: 1, tricks: 0, skill: 0, bg: "bg-backyard-bat" } : opt.uncle ? UNCLE : LEVELS[opt.level];
    if (CW.debug && /fast/.test(location.search)) L = Object.assign({}, L, { innings: 1, n: 3 });
    G = { L: L, level: opt.two ? -1 : opt.uncle ? -2 : opt.level, two: !!opt.two, uncle: !!opt.uncle, bat: CW.batId(), opp: L.opp, score: [0, 0], bonus: 0, inning: 1, half: "bat", batter: 0, left: L.n,
      phase: "intro", pt: 0, wind: 0, fx: [], msg: null, lastType: null, pitchSel: 0, aim: 4, extra: 0, innings: L.innings, perfects: 0 };
    CW.show("softball");
    CW.loadArt(ART.concat(CW.DRESSART, [CW.outfitArt()], poseArt(G.opp), G.two ? poseArt("claire") : [], G.bat ? [0, 1, 2, 3].map(function (i) { return "batov-" + G.bat + "-" + i; }) : []), function () {});
    newHalf(true);
    CW.onPause(function (p) { if (!p) { last = 0; } });
    cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop);
  };
  // painted pose sets that may or may not be in the game yet (the manifest says): pitching for everyone, batting for the family
  function poseArt(id) { var l = []; for (var i = 0; i < 6; i++) { l.push("pitch-" + id + "-" + i, "bat-" + id + "-" + i); } return l.filter(CW.has); }
  function who(i) { return i === 0 ? "claire" : G.opp; }
  function newHalf(first) {
    G.first = !!first; G.left = G.extra ? 3 : G.L.n; G.phase = "intro"; G.pt = 0; G.ball = null; G.swing = null; G.lastType = null;
    G.wind = G.L.wind ? Math.round(rand(-1, 1) * 2) / 2 : 0;
    if (G.level === 0) G.wind = 0;
    var nm = NAMES[G.half === "bat" ? who(G.batter) : "claire"];
    G.msg = { big: G.half === "bat" ? nm + " bats!" : "Claire pitches!", small: G.half === "bat" ? "Hit it over the fence!" : "Don't let " + NAMES[G.opp] + " hit a home run!", t: 0, dur: 1.8 };
    $("sbPitches").hidden = true;
    layout(); hud();
  }
  function hud() {
    var me = G.score[0], op = G.score[1];
    var a = G.half === "bat" && G.batter === 0 || G.half === "pitch" ? "" : "";
    var inn = G.extra ? "Extra inning" : "Inning " + G.inning + " of " + G.innings;
    var h = '<span class="inn">' + inn + '</span><span class="' + (G.half === "bat" && G.batter === 0 ? "me" : "") + '">Claire #' + CW.S.custom.number + ": " + me +
      '</span><span class="' + (G.half === "pitch" || G.batter === 1 ? "me" : "") + '">' + NAMES[G.opp] + ": " + op + "</span><span>" + (G.half === "bat" ? "Swings" : "Pitches") + " left: " + G.left + "</span>";
    if (G.wind) h += "<span>Wind " + (G.wind < 0 ? "&#9664;" : "") + (Math.abs(G.wind) > .5 ? " strong " : " light ") + (G.wind > 0 ? "&#9654;" : "") + "</span>";
    $("sbScore").innerHTML = h;
  }
  function hint(s) { $("sbHint").textContent = s || ""; }

  // ---------- batting ----------
  var PLATE = { x: 790, y: 835 }, MOUND = { x: 768, y: 548 }, POOL = { x: 1062, feet: 492, w: 188 }      // the pool: bottom on the same ground line as the shed (492), sized for that far back;
  function batPitch() {
    var L = G.L, type = "fast";
    if (G.two) { type = G.pick2 || "fast"; G.pick2 = null; }             // two players: the other player picked this pitch
    else if (L.tricks && Math.random() < .6) type = CW.pick(["change", "curve", "rise", "drop"]);
    var dur = L.speed * (type === "change" ? 1.3 : G.two && type === "fast" ? .86 : 1) * rand(.96, 1.04);
    G.ball = { type: type, t0: T, dur: dur, state: "in" };
    G.swing = null; G.phase = "flight"; G.pt = 0;
    CW.sfx("throw_");
  }
  function ballIn(b, u) { // position of an incoming pitch, u 0..1
    var px = MOUND.x + (PLATE.x - MOUND.x) * u, py = 470 + (PLATE.y - 470) * (u * u * .55 + u * .45), r = 7 + 24 * u * u;
    var h = handAt(G.two ? who(1 - G.batter) : G.opp), k = Math.max(0, 1 - u * 2.2); if (h) { px += (h.x - MOUND.x) * k * k; py += (h.y - 470) * k * k; }      // it starts in the painted pitcher's hand
    var s = Math.sin(Math.PI * u);
    if (b.type === "curve") px += s * 95;
    if (b.type === "rise") py -= s * 60;
    if (b.type === "drop") py += s * 45 - 30 * s * (1 - u);
    return { x: px, y: py, r: r };
  }
  function doSwing(dirSwipe) {
    if (!G || G.phase !== "flight" || G.swing || CW.paused) return;
    var now = T + (performance.now() - lastNow) / 1000;
    G.swing = { t: now, dt: now - (G.ball.t0 + G.ball.dur), dir: dirSwipe, done: false };
    CW.sfx("whiff");
  }
  function resolveSwing() {
    var s = G.swing, L = G.L, b = G.ball; s.done = true;
    var q = 1 - Math.abs(s.dt) / L.win;
    if (q <= 0) { b.state = "by"; return endPitch(s.dt < 0 ? "Too early!" : "Too late!", "Strike", 0); }
    var dir = s.dir != null ? s.dir : clamp(s.dt / L.win * 1.25, -1.3, 1.3);
    dir += G.wind * .28;
    var dist = 80 + 200 * q + rand(-8, 8), f = dist / L.fence;
    b.state = "hit"; b.t0 = T; b.sx = PLATE.x; b.sy = PLATE.y - 20;
    CW.sfx(q > .25 ? "crack" : "tip");
    if (q > .85) G.perfects++;
    b.label = q > .85 ? "PERFECT!" : q > .6 ? "Great hit!" : q > .3 ? "Good hit!" : "Just a piece.";
    if (Math.abs(dir) > 1.02) { // foul
      b.kind = "foul"; b.lx = PLATE.x + (dir < 0 ? -520 : 520); b.ly = 760; b.apex = 200; b.dur = .9; b.rEnd = 16; return;
    }
    dir = clamp(dir, -1, 1);
    var ff = Math.min(f, 1), lx = 768 + dir * (100 + 250 * ff), ly = 880 - (880 - 478) * Math.pow(ff, .8);
    b.lx = lx; b.ly = ly; b.apex = 120 + 260 * q; b.dur = .9 + .9 * ff; b.rEnd = 30 - 22 * ff; b.kind = "in";
    if (f >= 1) { b.kind = "hr"; b.ly = 300 - 40 * Math.min(1, f - 1); b.lx = 768 + dir * 330; b.apex = 230; b.rEnd = 5; b.dur = 1.7; }
    if (ff > .78 && Math.abs(768 + dir * 330 - POOL.x) < 80) { b.kind = "pool"; b.lx = POOL.x + (768 + dir * 330 - POOL.x) * .5; b.ly = POOL.feet - 84; b.apex = 230; b.rEnd = 9; b.dur = 1.5; }      // a long ball that way drops in the pool
    else if (Math.hypot(lx - 990, (ly - 612) * 2) < 105) b.kind = "tramp";
    else if (ff > .78 && Math.abs(lx - 490) < 90) { b.kind = "shed"; b.ly = 330; b.lx = 490 + (lx - 490) * .5; }
  }
  function endPitch(big, small, runs, kind) {
    G.left--; G.phase = "show"; G.pt = 0;
    var side = G.half === "bat" ? G.batter : 1;
    G.score[side] += runs; if (runs > 1 && side === 0) G.bonus++;
    G.msg = { big: big, small: small, t: 0, dur: runs ? 1.9 : 1.25, good: G.half === "bat" ? runs > 0 : runs === 0, kind: kind };
    if (runs) {
      var good = G.two || side === 0;
      CW.sfx(good ? "homer" : "aww"); if (good) setTimeout(function () { CW.sfx("cheer"); }, 250);
      if (good && !CW.reduced) for (var i = 0; i < 40; i++) G.fx.push({ x: 768 + rand(-300, 300), y: 380 + rand(-80, 60), vx: rand(-160, 160), vy: rand(-320, -60), life: rand(.8, 1.6), c: CW.pick(["#ff3e8f", "#ffd23f", "#12a5a5", "#fff"]) });
    }
    hud();
  }
  function hitDone() {
    var b = G.ball, k = b.kind;
    if (k === "hr") endPitch("HOME RUN!", b.label + " Over the fence!", 1, "hr");
    else if (k === "pool") { CW.sfx("splash"); endPitch("SPLASH! +2", "Home run, right into the swimming pool!", 2, "hr"); }
    else if (k === "tramp") { CW.sfx("boing"); endPitch("BOING! HOME RUN!", "It bounced off the trampoline and over!", 1, "hr"); }
    else if (k === "shed") { CW.sfx("mitt"); endPitch("ROOF SHOT! +2", "Off the shed roof and out of the yard!", 2, "hr"); }
    else if (k === "foul") endPitch("Foul ball", "Try swinging a little " + (G.swing.dt < 0 ? "later" : "sooner"), 0);
    else endPitch("In the yard", b.label + (G.swing && Math.abs(G.swing.dt) > G.L.win * .35 ? (G.swing.dt < 0 ? " A bit early." : " A bit late.") : " So close!"), 0);
  }

  // ---------- pitching ----------
  var ZONE = { x: 650, y: 170, s: 300 }, METER = { x: 975, y: 690, r: 110 };
  function cellPos(i) { return { x: ZONE.x + (i % 3 + .5) * ZONE.s / 3, y: ZONE.y + (Math.floor(i / 3) + .5) * ZONE.s / 3 }; }
  function pitchButtons() {
    var el = $("sbPitches"), secret = G.phase === "pick2"; el.innerHTML = ""; el.hidden = false;
    (secret ? G.order : [0, 1, 2, 3, 4]).forEach(function (i, at) {
      var p = PITCHES[i], b = document.createElement("button"); b.innerHTML = p.name + "<small>" + p.tip + "</small>"; if (secret ? at === G.cur2 : i === G.pitchSel) b.className = "sel";
      b.onclick = function () { if (G.phase === "pick2") return pick2(i); if (G.phase !== "choose") return; G.pitchSel = i; CW.sfx("tap"); pitchButtons(); };
      el.appendChild(b);
    });
  }
  // two players: the one who is not batting throws. They pick the pitch (tap it, keys 1 to 5, or d-pad and A), then the batter swings.
  // The pick is a secret: first the batter is told to look away, then the pitches come up in a new mixed-up order each time
  // (so where the pitcher's finger goes gives nothing away), and nothing on screen shows which one was picked.
  function askPitch() {
    G.phase = "look"; G.pt = 0; $("sbPitches").hidden = true;
    G.msg = { big: NAMES[who(G.batter)] + ", look away!", small: NAMES[who(1 - G.batter)] + " picks a secret pitch.", t: 0, dur: 1.6 };
    hint(NAMES[who(G.batter)] + ": no peeking!");
  }
  function showPitches() {
    G.phase = "pick2"; G.pt = 0; G.msg = null; G.cur2 = -1;
    G.order = [0, 1, 2, 3, 4].sort(function () { return Math.random() - .5; });
    pitchButtons();
    hint(NAMES[who(1 - G.batter)] + ": pick your secret pitch!  " + NAMES[who(G.batter)] + ": no peeking.");
  }
  function move2(d) { if (G.phase !== "pick2") return; G.cur2 = G.cur2 < 0 ? (d > 0 ? 0 : 4) : (G.cur2 + d + 5) % 5; pitchButtons(); }
  function pick2(i) {
    if (!G || G.phase !== "pick2" || CW.paused || !(i >= 0 && i < PITCHES.length)) return;
    G.pick2 = PITCHES[i].id; G.cur2 = -1; G.phase = "ready"; G.pt = 0; $("sbPitches").hidden = true; $("sbPitches").innerHTML = ""; CW.sfx("pick");
    G.msg = { big: NAMES[who(G.batter)] + ", eyes up!", small: "Here comes the pitch.", t: 0, dur: 1.1 };
    hint(NAMES[who(G.batter)] + ": tap when the rings meet!");
  }
  function startMeter(cell) {
    if (G.phase !== "choose" || CW.paused) return;
    G.aim = cell; G.phase = "meter"; G.pt = 0; $("sbPitches").hidden = true; CW.sfx("pick");
    hint("Tap when the ball is in the green at the bottom!");
  }
  function meterAngle() { return (G.pt / PITCHES[G.pitchSel].lap) * Math.PI * 2 - Math.PI / 2; }
  function release(auto) {
    if (G.phase !== "meter" || CW.paused) return;
    if (!auto && G.pt < .15) return;
    var a = meterAngle() + (performance.now() - lastNow) / 1000 / PITCHES[G.pitchSel].lap * Math.PI * 2;
    var err = Math.abs(((a - Math.PI / 2) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    var acc = auto ? .15 : clamp(1 - err / 1.25, 0, 1), p = PITCHES[G.pitchSel], L = G.L;
    var c = G.aim, corner = (c % 2 === 0 && c !== 4), m = 1.65 - 1.2 * acc;
    m *= c === 4 ? 1.3 : corner ? .75 : .9;
    if (G.lastType === p.id) m *= 1.4;
    m *= p.id === "fast" ? 1 : p.id === "change" ? (G.lastType === "fast" ? .65 : 1) : p.id === "curve" ? .84 : .88;
    var pHR = clamp(L.skill * m, .03, .85), r = Math.random(), out;
    if (r < pHR) out = "hr"; else { var r2 = Math.random(); out = r2 < .5 ? "miss" : r2 < .85 ? "in" : "foul"; }
    var tp = cellPos(c);
    if (acc < .5) { tp.x += (ZONE.x + ZONE.s / 2 - tp.x) * (1 - acc * 2) ; tp.y += (ZONE.y + ZONE.s / 2 - tp.y) * (1 - acc * 2); }
    G.repeat = G.lastType === p.id; G.lastType = p.id;
    G.throw = { acc: acc, out: out, tx: tp.x, ty: tp.y, type: p.id, dur: p.t, label: acc > .86 ? "Perfect pitch!" : acc > .55 ? "Nice pitch" : acc > .3 ? "A little off" : "Right down the middle..." };
    G.phase = "throw"; G.pt = 0; hint(""); CW.sfx("throw_");
  }
  function throwPos(u) {
    var th = G.throw, sx = 735, sy = 800, px = sx + (th.tx - sx) * u, py = sy + (th.ty - sy) * u - Math.sin(Math.PI * u) * 60, s = Math.sin(Math.PI * u);
    if (th.type === "curve") px -= s * 110; if (th.type === "rise") py += s * 70 * (1 - u); if (th.type === "drop") py -= s * 80 * (1 - u * .4);
    return { x: px, y: py, r: 30 - 21 * u };
  }
  function afterThrow() {
    var th = G.throw, nm = NAMES[G.opp];
    G.phase = "presult"; G.pt = 0;
    if (th.out === "miss") { CW.sfx("whiff"); setTimeout(function () { CW.sfx("mitt"); }, 120); }
    else CW.sfx(th.out === "foul" ? "tip" : "crack");
    G.pball = { out: th.out, dir: rand(-1, 1) };
  }
  function presultDone() {
    var th = G.throw, nm = NAMES[G.opp], tip = G.repeat ? " Mix up your pitches!" : "";
    if (th.out === "hr") endPitch(nm + " homers!", th.label + tip, 1, "hr");
    else if (th.out === "miss") endPitch("STRIKE!", th.label + " Swing and a miss!", 0);
    else if (th.out === "foul") endPitch("Foul ball", th.label, 0);
    else endPitch("Stays in the yard!", th.label + " No home run.", 0);
  }

  // ---------- flow ----------
  function nextStep() {
    G.msg = null;
    if (G.left > 0) { G.phase = G.half === "bat" ? "wait" : "choose"; G.pt = 0; if (G.half === "pitch") { pitchButtons(); hint("Pick a pitch, then tap the square you want to throw to."); } return; }
    // half over
    if (G.two) { if (G.batter === 0) { G.batter = 1; } else { G.batter = 0; G.inning++; if (G.inning > G.innings) return gameOver(); } return newHalf(); }
    if (G.half === "bat") { G.half = "pitch"; return newHalf(); }
    G.half = "bat"; G.inning++;
    if (G.inning > G.innings) return gameOver();
    newHalf();
  }
  function gameOver() {
    var me = G.score[0], op = G.score[1];
    if (me === op && G.extra < 2) { G.extra++; G.inning = G.innings; G.half = "bat"; G.batter = 0; CW.toast("Tied! Extra inning: 3 swings each."); return newHalf(); }
    G.phase = "over"; cancelAnimationFrame(raf); hint(""); $("sbPitches").hidden = true;
    var L = G.L, lv = G.level, html, btns = [], kitHTML = CW.has("gear-glove") ? '<canvas id="sbKit" width="330" height="72" style="width:min(100%,260px);height:auto" aria-label="Claire\'s softball kit"></canvas>' : "";
    if (G.two) {
      CW.sfx("win");
      html = CW.poses("") + "<h2>" + (me === op ? "It's a tie!" : (me > op ? "Claire" : NAMES[G.opp]) + " wins the derby!") + "</h2><p>Claire " + me + " &nbsp;-&nbsp; " + NAMES[G.opp] + " " + op + "</p>";
      btns = [["Play again", function () { CW.startSoftball({ two: true, p2: G.opp }); }, "pink"], ["Back", function () { CW.openLevels("softball"); }]];
    } else if (G.uncle) {
      var us = me > op ? (me - op >= 3 || G.bonus > 0 ? 3 : 2) : me === op ? 1 : 0;
      if (us > (CW.S.uncle.sb || 0)) { CW.S.uncle.sb = us; CW.save(); }
      CW.sfx(us ? "win" : "aww");
      var up = us ? "claire-cheer" : "courtnee-cheer";
      html = CW.poses(CW.has(up) ? '<img class="pose" src="' + CW.url(up) + '" alt="">' : "") + "<h2>" + (me > op ? "Claire beats Uncle Courtnee!" : me === op ? "A tie with Uncle Courtnee!" : "Uncle Courtnee wins this one") + "</h2><p>Claire " + me + " &nbsp;-&nbsp; Uncle Courtnee " + op +
        '</p><div class="bigstars">' + CW.starsHTML(us) + "</div><p>\u201c" + (me > op ? "Great game, Claire! You've got some arm." : me === op ? "Even steven! One more?" : "Good game, kiddo. Rematch any time!") + "\u201d</p>" + kitHTML;
      btns = [[us ? "Play again" : "Rematch", function () { CW.startSoftball({ uncle: true }); }, "pink"], ["Back", function () { CW.openLevels("softball"); }]];
    } else {
      var stars = me > op ? (me - op >= 3 || G.bonus > 0 ? 3 : 2) : me === op ? 1 : 0;
      if (stars) { CW.setStars("softball", lv, stars); CW.sfx("win"); } else CW.sfx("aww");
      var pose = CW.has(stars ? "claire-cheer" : "claire-shrug") ? '<img class="pose" src="' + CW.url(stars ? "claire-cheer" : "claire-shrug") + '" alt="">' : "";
      html = CW.poses(pose) + "<h2>" + (me > op ? "Claire wins!" : me === op ? "A tie game!" : NAMES[G.opp] + " wins this one") + "</h2><p>Claire " + me + " &nbsp;-&nbsp; " + NAMES[G.opp] + " " + op +
        '</p><div class="bigstars">' + CW.starsHTML(stars) + "</div>" + (stars ? kitHTML : "");
      if (stars && lv === 4) { CW.S.trophy = true; CW.save(); html += (CW.has("award-trophy") ? '<img class="pose" style="height:110px" src="' + CW.url("award-trophy") + '" alt="">' : "") + "<p>Claire wins the golden Backyard Trophy!</p>"; }
      else if (stars === 2) html += "<p>Win by 3, or hit a bonus target, for 3 stars.</p>";
      else if (!stars) html += "<p>So close. Watch the rings and tap right when they meet!</p>";
      if (stars && lv < 4) btns.push(["Next game", function () { CW.startSoftball({ level: lv + 1 }); }, "pink"]);
      btns.push([stars ? "Play again" : "Try again", function () { CW.startSoftball({ level: lv }); }, stars && lv < 4 ? "" : "pink"]);
      btns.push(["Back", function () { CW.openLevels("softball"); }]);
    }
    CW.msg(html, btns);
    if ($("sbKit")) CW.kit($("sbKit").getContext("2d"), 4, 2, 322, 68);
  }

  function step(dt) {
    G.pt += dt;
    var i, p;
    for (i = G.fx.length - 1; i >= 0; i--) { p = G.fx[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; if (p.life <= 0) G.fx.splice(i, 1); }
    if (G.msg) { G.msg.t += dt; }
    switch (G.phase) {
      case "intro": if (G.pt > 1.8) { G.msg = null; G.phase = G.half === "bat" ? "wait" : "choose"; G.pt = 0;
        if (G.half === "pitch") { pitchButtons(); hint("Pick a pitch, then tap the square you want to throw to."); } else hint("Tap when the rings meet! Swipe left or right to aim."); } break;
      case "wait": if (G.pt > .7) { if (G.two) askPitch(); else { G.phase = "windup"; G.pt = 0; } } break;
      case "look": if (G.pt > 1.6) showPitches(); break;
      case "pick2": if (G.pt > 9) pick2(Math.floor(Math.random() * PITCHES.length)); break;
      case "ready": if (G.pt > 1.1) { G.msg = null; G.phase = "windup"; G.pt = 0; } break;
      case "windup": if (G.pt > .8) batPitch(); break;
      case "flight":
        var b = G.ball, s = G.swing;
        if (b.state === "in") {
          if (s && !s.done && T - s.t > .09) resolveSwing();
          else if (!s && T > b.t0 + b.dur + G.L.win) { b.state = "by"; CW.sfx("mitt"); endPitch("Strike!", "No swing. Tap when the rings meet!", 0); }
          else if (T > b.t0 + b.dur + .12 && b.state === "in" && s && s.done) b.state = "by";
        } else if (b.state === "hit" && T - b.t0 > b.dur) hitDone();
        break;
      case "show": if (G.pt > G.msg.dur) nextStep(); break;
      case "meter": if (G.pt > PITCHES[G.pitchSel].lap * 2.75) release(true); break;
      case "throw": if (G.pt > G.throw.dur) afterThrow(); break;
      case "presult": if (G.pt > (G.pball.out === "miss" ? .7 : 1.5)) presultDone(); break;
    }
  }

  // ---------- drawing ----------
  function V(fn) { x.save(); x.setTransform(sc, 0, 0, sc, -ox * sc, -oy * sc); fn(); x.restore(); }
  function spr(im, cx, feet, h, flip, alpha) {
    if (!im) return;
    var w = h * im.width / im.height; x.save(); if (alpha != null) x.globalAlpha = alpha;
    if (flip) { x.translate(cx, 0); x.scale(-1, 1); x.drawImage(im, -w / 2, feet - h, w, h); } else x.drawImage(im, cx - w / 2, feet - h, w, h);
    x.restore();
  }
  // Uncle Courtnee's pictures keep their real sizes: base = how tall a 400px-high drawing is on screen, and his feet land on cx
  function cspr(name, cx, feet, base, flip) {
    var im = CW.img(name), m = (window.CLAIRE_META || {})[name] || [.5, 1]; if (!im) return false;
    var h = base * m[1], w = h * im.width / im.height;
    if (flip) { x.save(); x.translate(cx, 0); x.scale(-1, 1); x.drawImage(im, -m[0] * w, feet - h, w, h); x.restore(); }
    else x.drawImage(im, cx - m[0] * w, feet - h, w, h);
    return true;
  }
  function shadow(cx, cy, rx) { x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(cx, cy, rx, rx * .22, 0, 0, 7); x.fill(); }
  function ball(px, py, r) {
    var im = CW.img("ball"); if (im) x.drawImage(im, px - r, py - r, r * 2, r * 2); else CW.softball(x, px, py, r);
  }
  function bgDraw(name, dirt) {
    var im = CW.img(name);
    x.fillStyle = dirt; x.fillRect(0, 0, cw, ch);
    if (im) x.drawImage(im, -ox * sc, -oy * sc, VW * sc, VH * sc);
    else { x.fillStyle = "#3aa13c"; x.fillRect(0, 0, cw, Math.min(ch, VH * sc)); }
    var bottom = (VH - oy) * sc;
    if (bottom < ch) { var g = x.createLinearGradient(0, bottom - 2, 0, ch); g.addColorStop(0, dirt); g.addColorStop(1, CW.shade(dirt.length === 7 ? dirt : "#a8683a", -.25)); x.fillStyle = g; x.fillRect(0, bottom - 2, cw, ch - bottom + 2); }
  }
  // at the very start of a game: a card with the outfit Claire picked in My Style
  function outfitCard() {
    var im = CW.claire(CW.outfitArt()), o = CW.OUTFITS[CW.S.custom.outfit] || CW.OUTFITS[0]; if (!im) return;
    var k = CW.reduced ? 1 : Math.min(1, G.pt * 4), h = 230, w = 250, cx = 768, top = Math.max(300, oy + 175) + 95;
    x.save(); x.globalAlpha = k; x.fillStyle = "rgba(255,255,255,.93)"; x.strokeStyle = "#23314a"; x.lineWidth = 6; CW.rr(x, cx - w / 2, top, w, h + 62, 22); x.fill(); x.stroke();
    spr(im, cx, top + 12 + h, h);
    x.textAlign = "center"; x.fillStyle = "#d81b70"; x.font = "800 22px 'Trebuchet MS',sans-serif"; x.fillText("Today's outfit", cx, top + h + 32);
    x.fillStyle = "#23314a"; x.font = "800 19px 'Trebuchet MS',sans-serif"; x.fillText(o[0], cx, top + h + 54); x.restore();
  }
  function bigText(big, small, t, good) {
    var k = CW.reduced ? 1 : Math.min(1, t * 5), cy = Math.max(300, oy + 175);      // on a wide, short screen the top of the yard is cut off: stay below the score pills
    x.save(); x.translate(768, cy); x.scale(.6 + .4 * k, .6 + .4 * k); x.textAlign = "center"; x.lineJoin = "round";
    var fs = 96; x.font = "900 " + fs + "px 'Trebuchet MS',sans-serif";
    while (x.measureText(big).width > 820 && fs > 40) { fs -= 6; x.font = "900 " + fs + "px 'Trebuchet MS',sans-serif"; }
    x.lineWidth = 18; x.strokeStyle = "#23314a"; x.strokeText(big, 0, 0); x.fillStyle = good === false ? "#fff" : "#ffd23f"; x.fillText(big, 0, 0);
    if (small) {
      fs = 40; x.font = "800 " + fs + "px 'Trebuchet MS',sans-serif";
      while (x.measureText(small).width > 840 && fs > 22) { fs -= 2; x.font = "800 " + fs + "px 'Trebuchet MS',sans-serif"; }
      x.lineWidth = 10; x.strokeText(small, 0, 62); x.fillStyle = "#fff"; x.fillText(small, 0, 62);
    }
    x.restore();
  }
  // The pitcher on the mound, seen from the batter's box.
  // 1. Painted pictures when the game has them: "pitch-<name>-0..5" = ready, wind-up, stride, release, follow-through, reaction after a hit.
  // 2. Uncle Courtnee's two older pictures, The Champ's one, Claire's standing picture.
  // 3. Otherwise a cartoon body drawn here in the person's colors, with their face on top and an underhand arm swing.
  var SIZE = { gideon: 1, erica: .95, caleb: .9, corbin: .8, claire: .86, courtnee: 1, champ: 1 };
  var LOOK = { corbin: { shirt: "#ffffff", trim: "#ba0c2f", pants: "#3b5b9a", shoe: "#e0304f", cap: 0 }, caleb: { shirt: "#1a9c9c", trim: "#ffffff", pants: "#e0b23c", shoe: "#ffffff", cap: 0 },
    erica: { shirt: "#e8306e", trim: "#ffffff", pants: "#2c3e63", shoe: "#ffffff", cap: 0 }, gideon: { shirt: "#178f8f", trim: "#ffd23f", pants: "#55606e", shoe: "#30384a", cap: 0 } };
  // Where each batter stands when Claire pitches: the right-hand box, bat on the plate side, clear of the strike zone (which ends at 950) and the plate.
  // The batter Claire pitches to, seen from the mound the way a ball game shows it: standing IN the chalk batter's box on the
  // right of the plate (the box runs from about 823 to 940; the plate is at 757), side-on, chest to the plate, bat up by the
  // back shoulder. The painted batting sets (bat-<name>-0..5) are drawn for exactly this view and already face the plate, so
  // they go on as painted. The older pictures (kept as a fallback) were painted facing right, so those are mirrored.
  var BATX = { corbin: 880, caleb: 882, erica: 884, gideon: 886, champ: 884, courtnee: 886 }, BATFEET = 488, BBASE = 268;      // BBASE: a painted batter's tallest pose (bat up) before the person's own size
  var FACECUT = { corbin: .7, caleb: .7, erica: .7, gideon: .7 };
  // which painted pose: ready while waiting; wind-up, stride, release across the .8 s wind-up (the ball goes at the end of it);
  // follow-through while the ball flies; the laugh once the pitch is settled (hit, strike or foul)
  function pitchFrame(wind, rel) {
    var b = G.ball;
    if (G.phase === "show") return 5;
    if (rel) return b && b.state === "in" && T - b.t0 < .14 ? 3 : 4;
    if (wind < 0) return 0;
    return wind < .42 ? 1 : wind < .8 ? 2 : 3;
  }
  var PBASE = 232;      // a painted pitcher's tallest pose, in yard units, before the person's own size
  // where the ball leaves a painted pitcher's hand (the cutter noted the loose ball of the release pose)
  function handAt(id) {
    var m = (window.CLAIRE_META || {})["pitch-" + id + "-3"]; if (!m || m.length < 4 || !CW.has("pitch-" + id + "-3")) return null;
    var base = PBASE * (SIZE[id] || .9); return { x: MOUND.x + m[2] * base, y: MOUND.y + 6 - m[3] * base };
  }
  function limb(x1, y1, x2, y2, w, col) {
    x.lineCap = "round"; x.strokeStyle = "#23314a"; x.lineWidth = w + 7; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
    x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  }
  function blob(cx, cy, rx, ry, col) { x.fillStyle = col; x.strokeStyle = "#23314a"; x.lineWidth = 3.5; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.stroke(); }
  function drawnPitcher(id, wind, rel) {
    var k = (SIZE[id] || .9) * 1.02, lk = LOOK[id] || { shirt: SHIRT[id] || "#888", trim: "#fff", pants: "#3b5b9a", shoe: "#fff" }, skin = "#f2c9a0";
    var w = wind >= 0 && wind < 1 ? wind : -1, stride = w < 0 ? (rel ? 1 : 0) : clamp((w - .35) / .5, 0, 1), dip = stride * 7, lean = stride * .05;
    x.save(); x.translate(MOUND.x, MOUND.y + 4); x.scale(k, k); x.lineJoin = "round";
    // legs: the front leg steps toward the batter (down the screen) as the arm comes round
    var hipY = -84 + dip, lf = { x: -17 - stride * 9, y: -4 + stride * 9 }, rf = { x: 17, y: -4 };
    limb(13, hipY, rf.x, rf.y - 6, 17, lk.pants); limb(-13, hipY, lf.x, lf.y - 6, 17 + stride * 2, lk.pants);
    blob(rf.x + 3, rf.y, 15, 8, lk.shoe); blob(lf.x - 3, lf.y, 15 + stride * 2, 8 + stride, lk.shoe);
    x.rotate(lean);
    // the arms' shoulders, and where the hands are
    var shY = -146 + dip, gs = { x: -30, y: shY + 4 }, ts = { x: 30, y: shY + 4 }, gh, th, tr = 8, ballOn = !rel;
    if (w < 0 && !rel) { gh = { x: -9, y: shY + 44 }; th = { x: 7, y: shY + 42 }; }                          // ready: the ball hidden in the glove at the belt
    else if (rel) { gh = { x: -50, y: shY + 34 }; th = { x: 40, y: shY - 22 }; tr = 10; }                     // follow-through: the hand finishes high
    else { var a = w * Math.PI * 2;                                                                           // underhand windmill: down, up past the ear, round and down to the hip
      th = { x: 36 + Math.sin(a) * 12, y: ts.y + Math.cos(a) * 46 - 2 }; tr = 8 + (w > .75 ? (w - .75) * 12 : 0);
      gh = { x: -30 - stride * 22, y: shY + 40 - stride * 8 }; }
    var behind = w >= .25 && w < .7;                                                                          // the top of the circle is behind the head
    function throwArm() { limb(ts.x, ts.y, th.x, th.y, 11, skin); blob(th.x, th.y, tr * .75, tr * .75, skin); if (ballOn && (w >= 0)) ball(th.x, th.y + (w < .2 || w > .8 ? 5 : -5), tr); }
    if (behind) throwArm();
    // body: shorts, then a rounded shirt with sleeves and trim
    x.fillStyle = lk.pants; x.strokeStyle = "#23314a"; x.lineWidth = 4; CW.rr(x, -27, hipY - 16, 54, 30, 10); x.fill(); x.stroke();
    x.fillStyle = lk.shirt; x.beginPath(); x.moveTo(-24, shY - 6); x.quadraticCurveTo(-40, shY - 4, -38, shY + 14); x.lineTo(-29, shY + 20);
    x.quadraticCurveTo(-31, hipY - 22, -28, hipY - 8); x.quadraticCurveTo(0, hipY - 1, 28, hipY - 8); x.quadraticCurveTo(31, hipY - 22, 29, shY + 20);
    x.lineTo(38, shY + 14); x.quadraticCurveTo(40, shY - 4, 24, shY - 6); x.quadraticCurveTo(0, shY + 4, -24, shY - 6); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = lk.trim; x.lineWidth = 4; x.beginPath(); x.moveTo(-36, shY + 13); x.lineTo(-30, shY + 17); x.moveTo(36, shY + 13); x.lineTo(30, shY + 17); x.stroke();     // sleeve ends
    x.beginPath(); x.moveTo(-12, shY - 3); x.quadraticCurveTo(0, shY + 9, 12, shY - 3); x.stroke();                                                                          // collar
    x.fillStyle = lk.trim; x.font = "900 19px 'Trebuchet MS',sans-serif"; x.textAlign = "center"; x.fillText(NAMES[id] ? NAMES[id].charAt(0) : "", 0, shY + 36);
    // neck and head
    limb(0, shY - 2, 0, shY - 12, 12, skin);
    var f = CW.img("face-" + id), hh = 104;
    if (f) { var fw = hh * f.width / f.height, cut = FACECUT[id] || .72; x.drawImage(f, 0, 0, f.width, f.height * cut, -fw / 2, shY - 5 - hh * cut, fw, hh * cut); }      // the face picture down to the chin, not its shoulders
    else blob(0, shY - 44, 32, 36, skin);
    // glove arm, then the throwing arm when it is in front
    limb(gs.x, gs.y, gh.x, gh.y, 11, skin);
    x.fillStyle = "#a86a32"; x.strokeStyle = "#23314a"; x.lineWidth = 3.5; x.beginPath(); x.ellipse(gh.x, gh.y, 14, 16, -.3, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = "#6e4018"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(gh.x - 6, gh.y - 10); x.lineTo(gh.x - 3, gh.y + 2); x.moveTo(gh.x + 1, gh.y - 12); x.lineTo(gh.x + 2, gh.y + 1); x.moveTo(gh.x + 8, gh.y - 9); x.lineTo(gh.x + 6, gh.y + 2); x.stroke();
    if (!behind) { if (w < 0 && !rel) { limb(ts.x, ts.y, th.x, th.y, 11, skin); } else throwArm(); }
    x.restore();
  }
  function pitcher(id, wind, rel) {
    var mx = MOUND.x, my = MOUND.y, bob = wind > 0 && wind < 1 ? Math.sin(wind * Math.PI) * 6 : 0, sz = SIZE[id] || .9;
    shadow(mx, my, 60 * sz);
    var fr = pitchFrame(wind, rel), pn = "pitch-" + id + "-" + fr;
    if (!CW.has(pn)) pn = "pitch-" + id + "-" + (fr === 5 ? 4 : 0);
    if (CW.has("pitch-" + id + "-0") && CW.img(pn)) {
      var im = id === "claire" ? CW.uni(pn) || CW.img(pn) : CW.img(pn), m = (window.CLAIRE_META || {})[pn] || [.5, 1], h = PBASE * sz * m[1], w = h * im.width / im.height;
      x.drawImage(im, mx - m[0] * w, my + 6 - h, w, h);
      return;
    }
    if (id === "courtnee" && CW.img("courtnee-windup")) {   // his own pictures: crouched with the ball, then letting it go
      if (rel) cspr("courtnee-release", mx + 4, my + 6, 186); else cspr("courtnee-windup", mx, my + 6, 186 + bob);
      return;
    }
    if (id === "champ" && CW.img("champ-pitch")) spr(CW.img("champ-pitch"), mx, my + 6, 205 + bob);
    else if (id === "claire" && CW.claire("claire-uniform")) spr(CW.claire("claire-uniform"), mx, my + 4, 200 + bob);
    else return drawnPitcher(id, wind, rel);
    // windmill arm for the one-picture pitchers: the ball circles the shoulder and lets go at the bottom
    if (wind >= 0 && wind < 1) {
      var a = -Math.PI / 2 + wind * Math.PI * 2 + Math.PI, sx = mx + 34, sy = my - 128, bx = sx + Math.cos(a) * 46, by = sy + Math.sin(a) * 46;
      x.strokeStyle = "#23314a"; x.lineWidth = 13; x.lineCap = "round"; x.beginPath(); x.moveTo(sx, sy); x.lineTo(bx, by); x.stroke();
      x.strokeStyle = "#f2c9a0"; x.lineWidth = 7; x.beginPath(); x.moveTo(sx, sy); x.lineTo(bx, by); x.stroke();
      ball(bx, by, 8);
    }
  }
  function drawBat() {
    var L = G.L, b = G.ball, ph = G.phase;
    bgDraw(L.bg, L.bg === "bg-backyard-night" ? "#7a4a2a" : "#b0703f");
    V(function () {
      // bonus targets
      var pool = CW.img("pool"), shed = CW.img("shed"), tr = CW.img("trampoline");
      // the pool stands on the grass just in front of the fence, across the yard from the shed
      if (pool) {
        var pw = POOL.w, phh = pw * pool.height / pool.width, pcy = POOL.feet - phh * .2, prx = pw * .47, pry = phh * .185;      // the curve of the pool's bottom rim
        x.fillStyle = "rgba(18,45,20,.55)"; x.beginPath(); x.ellipse(POOL.x + 2, pcy + 3, prx + 4, pry + 3, 0, 0, Math.PI); x.fill();     // a tight dark shadow right under the rim
        spr(pool, POOL.x, POOL.feet, phh);
        for (var gi = 0; gi < 17; gi++) {                                                                                            // grass growing over the bottom edge
          var ga = Math.PI * (.06 + .88 * gi / 16), gx = POOL.x + Math.cos(ga) * prx, gy = pcy + Math.sin(ga) * pry + 2, gh = 5 + (gi * 7 % 5), gl = gi % 3 - 1;
          x.fillStyle = gi % 2 ? "#4fa02c" : "#6cc23a"; x.beginPath(); x.moveTo(gx - 4, gy + 2); x.lineTo(gx - 2 + gl, gy - gh); x.lineTo(gx, gy + 2); x.lineTo(gx + 2 + gl * 2, gy - gh * .75); x.lineTo(gx + 4, gy + 2); x.closePath(); x.fill();
        }
      }
      else { x.fillStyle = "#3aa0f0"; x.strokeStyle = "#23314a"; x.lineWidth = 4; x.beginPath(); x.ellipse(POOL.x, POOL.feet - 60, 110, 26, 0, 0, 7); x.fill(); x.stroke(); }
      if (shed) spr(shed, 490, 492, 200); else { x.fillStyle = "#1a9c9c"; x.fillRect(370, 330, 170, 160); x.fillStyle = "#555"; x.beginPath(); x.moveTo(355, 335); x.lineTo(455, 280); x.lineTo(555, 335); x.fill(); }
      if (tr) { var tw = 210, thh = tw * tr.height / tr.width; x.drawImage(tr, 990 - tw / 2, 655 - thh, tw, thh); }
      else { x.fillStyle = "#333"; x.strokeStyle = "#12a5a5"; x.lineWidth = 12; x.beginPath(); x.ellipse(990, 612, 95, 28, 0, 0, 7); x.fill(); x.stroke(); }
      if (L.sunset) { var g = x.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, "rgba(255,120,60,.45)"); g.addColorStop(.5, "rgba(255,170,70,.22)"); g.addColorStop(1, "rgba(120,60,90,.2)"); x.fillStyle = g; x.fillRect(0, 0, VW, VH + 600); }
      // fence distance sign
      x.font = "800 26px 'Trebuchet MS',sans-serif"; x.textAlign = "center"; x.fillStyle = "#fff"; x.strokeStyle = "#23314a"; x.lineWidth = 6; x.lineJoin = "round";
      x.strokeText(L.fence + " ft", 652, 425); x.fillText(L.fence + " ft", 652, 425);      // beside the pitcher, not behind them
      // pitcher
      var pid = G.two ? who(1 - G.batter) : G.opp;
      pitcher(pid, ph === "windup" ? G.pt / .8 : -1, (ph === "flight" || ph === "show") && b);
      // timing rings
      if (ph === "flight" && b.state === "in") {
        var u = (T - b.t0) / b.dur, rem = b.t0 + b.dur - T;
        x.lineWidth = 7; x.strokeStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.arc(PLATE.x, PLATE.y, 44, 0, 7); x.stroke();
        x.fillStyle = "rgba(255,255,255,.18)"; x.fill();
        if (rem > -G.L.win) {
          var rr = 44 + Math.max(0, rem) * 190 / b.dur * 1.2;
          x.strokeStyle = Math.abs(rem) < G.L.win * .45 ? "#39e36b" : "#ffd23f"; x.lineWidth = 9; x.beginPath(); x.arc(PLATE.x, PLATE.y, rr, 0, 7); x.stroke();
        }
        if (u <= 1.25) { var p = ballIn(b, Math.min(u, 1.25)); shadow(p.x, Math.min(900, p.y + 40 + (1 - u) * 60), p.r); ball(p.x, p.y, p.r); }
      }
      // batter
      var bid = who(G.batter), s = G.swing, fr = 0;
      if (s) { var st = T - s.t; fr = st < .05 ? 1 : st < .16 ? 2 : 3; }
      if (ph === "show" && G.msg && G.msg.kind === "hr" && !G.swing) fr = 0;
      shadow(590, 1002, 120);
      if (bid === "claire") {
        // the bat picked in My Style goes in first, then Claire (with the painted bat rubbed out) on top, so her hands hold it
        var bo = G.bat && CW.img("batov-" + G.bat + "-" + fr), nb = bo && CW.claire("claire-nobat-" + fr);
        if (bo && nb) { spr(bo, 578, 1010, 510); spr(nb, 578, 1010, 510); } else spr(CW.claire("claire-bat-" + fr), 578, 1010, 510);
      }
      else if (CW.has("bat-" + bid + "-0") && CW.img("bat-" + bid + "-" + (fr = !s ? (ph === "show" && G.msg && G.msg.kind === "hr" ? 5 : 0) : s.done && b && b.state !== "hit" && fr >= 2 ? 4 : ph === "show" && G.msg && G.msg.kind === "hr" ? 5 : fr))) cspr("bat-" + bid + "-" + fr, 572, 1010, 545 * (SIZE[bid] || .9), true);      // painted facing left (for the view from the mound); from behind the plate the batter is in the left box, so mirrored to face the plate
      else if (bid === "courtnee" && CW.img("courtnee-stance")) cspr(fr >= 2 ? (s && s.done && b && b.state !== "hit" ? "courtnee-miss" : "courtnee-swing") : "courtnee-stance", 572, 1010, 430);
      else spr(CW.img(bid === "champ" ? (fr >= 2 ? "champ-swing" : "champ-stance") : bid + (fr >= 2 ? "-swing" : "-stance")), 572, 1010, 480);
      // hit ball
      if (b && b.state === "hit") {
        var t = Math.min(1, (T - b.t0) / b.dur), gx = b.sx + (b.lx - b.sx) * t, gy = b.sy + (b.ly - b.sy) * t, hgt = b.apex * 4 * t * (1 - t), r = 30 + (b.rEnd - 30) * t;
        if (b.kind === "in" || b.kind === "tramp") shadow(gx, gy, r);
        ball(gx, gy - hgt, r);
      }
      G.fx.forEach(function (p) { x.globalAlpha = Math.min(1, p.life * 2); x.fillStyle = p.c; x.fillRect(p.x - 7, p.y - 7, 14, 14); }); x.globalAlpha = 1;
      if (ph === "intro" && G.first) outfitCard();
      if (G.msg) bigText(G.msg.big, G.msg.small, G.msg.t, G.msg.good);
    });
  }
  function drawPitch() {
    var ph = G.phase, th = G.throw;
    bgDraw(G.L.bg === "bg-backyard-night" ? "bg-backyard-pitch" : "bg-backyard-pitch", "#b0703f");
    V(function () {
      if (G.L.bg === "bg-backyard-night") { x.fillStyle = "rgba(10,20,70,.45)"; x.fillRect(0, 0, VW, VH + 600); }
      if (G.L.sunset) { x.fillStyle = "rgba(255,140,60,.2)"; x.fillRect(0, 0, VW, VH + 600); }
      // the strike zone's shade goes down first, so the batter standing in the box beside it is not dimmed; its lines go on top of the batter
      if (ph === "choose" || ph === "meter" || ph === "throw") { x.fillStyle = "rgba(20,30,60,.28)"; CW.rr(x, ZONE.x, ZONE.y, ZONE.s, ZONE.s, 14); x.fill(); }
      // batter at the plate
      var id = G.opp, swung = ph === "presult" || (ph === "show" && G.msg && G.pball), im;
      if (id === "champ") im = CW.img(swung ? (G.pball.out === "miss" ? "champ-swing" : "champ-hit") : "champ-stance");
      else im = CW.img(id + (swung ? "-swing" : "-stance"));
      var batx = BATX[id] || 897; shadow(batx, BATFEET - 4, 46);
      // painted batting set when the game has it: 0 stance, 1 start of swing, 2 contact, 3 follow-through, 4 miss, 5 cheer
      var bn = "bat-" + id + "-" + (!swung ? (ph === "throw" && G.pt / th.dur > .8 ? 1 : 0) : G.pball.out === "miss" ? 4 : ph === "show" ? (G.pball.out === "hr" ? 5 : 3) : G.pt < .15 ? 2 : 3);
      if (CW.has("bat-" + id + "-0") && CW.img(CW.has(bn) ? bn : (bn = "bat-" + id + "-0"))) cspr(bn, batx, BATFEET, BBASE * (SIZE[id] || .9));
      else if (id === "courtnee" && CW.img("courtnee-stance")) cspr(!swung ? "courtnee-stance" : G.pball.out === "miss" ? "courtnee-miss" : ph === "show" && G.pball.out === "hr" ? "courtnee-cheer" : "courtnee-swing", batx, BATFEET, 222, true);
      else spr(im, batx, BATFEET, 250, true);
      // strike zone
      if (ph === "choose" || ph === "meter" || ph === "throw") {
        x.lineWidth = 5; x.strokeStyle = "rgba(255,255,255,.95)";
        CW.rr(x, ZONE.x, ZONE.y, ZONE.s, ZONE.s, 14); x.stroke();
        x.lineWidth = 3; x.beginPath();
        for (var i = 1; i < 3; i++) { x.moveTo(ZONE.x + i * ZONE.s / 3, ZONE.y); x.lineTo(ZONE.x + i * ZONE.s / 3, ZONE.y + ZONE.s); x.moveTo(ZONE.x, ZONE.y + i * ZONE.s / 3); x.lineTo(ZONE.x + ZONE.s, ZONE.y + i * ZONE.s / 3); }
        x.stroke();
        var c = cellPos(G.aim);
        if (ph !== "choose" || G.kbAim) { x.fillStyle = "rgba(255,210,63,.75)"; CW.rr(x, c.x - 46, c.y - 46, 92, 92, 10); x.fill(); x.strokeStyle = "#23314a"; x.stroke(); }
        else if (!CW.reduced) { x.fillStyle = "rgba(255,255,255," + (.12 + .1 * Math.sin(T * 5)) + ")"; x.fillRect(ZONE.x, ZONE.y, ZONE.s, ZONE.s); }
      }
      // Claire
      var fr = 0;
      if (ph === "meter") { var lapu = (G.pt / PITCHES[G.pitchSel].lap) % 1; fr = lapu < .25 ? 0 : lapu < .6 ? 1 : 2; }
      if (ph === "throw" || ph === "presult" || ph === "show") fr = 3;
      shadow(520, 1004, 150); spr(CW.claire("claire-pitch-" + fr), 520, 1014, 600);
      // number on a little tag
      // meter
      if (ph === "meter") {
        var M = METER, a = meterAngle();
        x.lineWidth = 30; x.strokeStyle = "rgba(20,30,60,.6)"; x.beginPath(); x.arc(M.x, M.y, M.r, 0, 7); x.stroke();
        x.strokeStyle = "#ffd23f"; x.beginPath(); x.arc(M.x, M.y, M.r, Math.PI / 2 - .62, Math.PI / 2 + .62); x.stroke();
        x.strokeStyle = "#39e36b"; x.beginPath(); x.arc(M.x, M.y, M.r, Math.PI / 2 - .22, Math.PI / 2 + .22); x.stroke();
        x.lineWidth = 4; x.strokeStyle = "#fff"; x.beginPath(); x.arc(M.x, M.y, M.r + 17, 0, 7); x.stroke(); x.beginPath(); x.arc(M.x, M.y, M.r - 17, 0, 7); x.stroke();
        ball(M.x + Math.cos(a) * M.r, M.y + Math.sin(a) * M.r, 24);
        x.font = "800 30px 'Trebuchet MS',sans-serif"; x.textAlign = "center"; x.fillStyle = "#fff"; x.strokeStyle = "#23314a"; x.lineWidth = 7; x.lineJoin = "round";
        var tapT = CW.padOn ? "PRESS A!" : "TAP!"; x.strokeText(tapT, M.x, M.y + 10); x.fillText(tapT, M.x, M.y + 10);
      }
      if (ph === "throw") { var p = throwPos(Math.min(1, G.pt / th.dur)); ball(p.x, p.y, p.r); }
      if (ph === "presult" && G.pball) {
        var o = G.pball.out, u = Math.min(1, G.pt / 1.4);
        if (o === "hr") ball(th.tx + G.pball.dir * 260 * u, th.ty - 520 * u + 200 * u * u, 9 + 150 * u * u);
        else if (o === "in") ball(th.tx + G.pball.dir * 330 * u, th.ty - 260 * 4 * u * (1 - u) + 250 * u, 9 + 20 * u);
        else if (o === "foul") ball(th.tx + (G.pball.dir < 0 ? -1 : 1) * 700 * u, th.ty - 300 * u, 9 + 10 * u);
      }
      G.fx.forEach(function (p) { x.globalAlpha = Math.min(1, p.life * 2); x.fillStyle = p.c; x.fillRect(p.x - 7, p.y - 7, 14, 14); }); x.globalAlpha = 1;
      if (ph === "intro" && G.first) outfitCard();
      if (G.msg) bigText(G.msg.big, G.msg.small, G.msg.t, G.msg.good);
    });
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!G || CW.screen() !== "softball") { cancelAnimationFrame(raf); return; }
    var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; lastNow = performance.now();
    if (!CW.paused && G.phase !== "over") { T += dt; step(dt); pad(); }
    if (G.phase === "over") return;
    layout(); x.setTransform(1, 0, 0, 1, 0, 0);
    if (G.half === "bat") drawBat(); else drawPitch();
  }

  // ---------- input ----------
  var down = null;
  cv.addEventListener("pointerdown", function (e) {
    if (!G || CW.paused) return; e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (G.half === "bat") { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; doSwing(null); }
    else if (G.phase === "choose") {
      var p = toV(e);
      if (p.x >= ZONE.x - 20 && p.x <= ZONE.x + ZONE.s + 20 && p.y >= ZONE.y - 20 && p.y <= ZONE.y + ZONE.s + 20) {
        var cx = clamp(Math.floor((p.x - ZONE.x) / (ZONE.s / 3)), 0, 2), cy = clamp(Math.floor((p.y - ZONE.y) / (ZONE.s / 3)), 0, 2);
        startMeter(cy * 3 + cx);
      }
    } else if (G.phase === "meter") release();
  });
  cv.addEventListener("pointermove", function (e) {
    if (!down || e.pointerId !== down.id || !G || !G.swing || G.swing.done) return;
    var dx = e.clientX - down.x, dy = e.clientY - down.y, d = Math.hypot(dx, dy);
    if (d > 22) G.swing.dir = clamp(dx / d * 1.1, -1, 1);
  });
  cv.addEventListener("pointerup", function () { down = null; });
  cv.addEventListener("pointercancel", function () { down = null; });
  window.addEventListener("keydown", function (e) {
    if (!G || CW.screen() !== "softball" || G.phase === "over") return;
    var k = e.key;
    if (k === "Escape" || k === "p") { CW.pause(!CW.paused); return; }
    if (CW.paused || e.repeat) return;
    if (G.phase === "pick2") {
      if (k >= "1" && k <= "5") pick2(G.order[+k - 1]);                       // 1 to 5 count along the buttons as they are shown
      else if (k === "ArrowLeft") move2(-1); else if (k === "ArrowRight") move2(1);
      else if (k === "Enter") { e.preventDefault(); pick2(G.order[G.cur2]); }   // not Space: that is the batter's key
    } else if (G.half === "bat") {
      if (k === " " || k === "Enter" || k === "ArrowUp") { e.preventDefault(); doSwing(null); }
      else if (k === "ArrowLeft") doSwing(-.6); else if (k === "ArrowRight") doSwing(.6);
    } else if (G.phase === "choose") {
      if (k >= "1" && k <= "5") { G.pitchSel = +k - 1; pitchButtons(); }
      else if (k === "ArrowLeft" && G.aim % 3 > 0) { G.aim--; G.kbAim = 1; } else if (k === "ArrowRight" && G.aim % 3 < 2) { G.aim++; G.kbAim = 1; }
      else if (k === "ArrowUp" && G.aim > 2) { G.aim -= 3; G.kbAim = 1; } else if (k === "ArrowDown" && G.aim < 6) { G.aim += 3; G.kbAim = 1; }
      else if (k === " " || k === "Enter") { e.preventDefault(); startMeter(G.aim); }
    } else if (G.phase === "meter" && (k === " " || k === "Enter")) { e.preventDefault(); release(); }
  });
  // The first controller is read in gamepad.js, which presses the same keys as the keyboard.
  // Two players can each hold one: any other controller may pick the pitch (d-pad, A) and swing (A) too.
  var padPrev = {};
  function pad() {
    if (!G.two || !navigator.getGamepads) return;
    var l = navigator.getGamepads(), first = true;
    for (var i = 0; i < l.length; i++) {
      var p = l[i]; if (!p || p.connected === false || !p.buttons || !p.buttons.length) continue;
      if (first) { first = false; continue; }
      var pv = padPrev[i] || {}, now = { a: !!(p.buttons[0] && p.buttons[0].pressed), l: !!(p.buttons[14] && p.buttons[14].pressed) || p.axes[0] < -.6, r: !!(p.buttons[15] && p.buttons[15].pressed) || p.axes[0] > .6 };
      if (G.phase === "pick2") {
        if (now.l && !pv.l) move2(-1); if (now.r && !pv.r) move2(1);
        if (now.a && !pv.a) pick2(G.order[G.cur2]);
      } else if (now.a && !pv.a) doSwing(null);
      padPrev[i] = now;
    }
  }
  window.addEventListener("resize", function () { if (G && CW.screen() === "softball") layout(); });
  CW.sbDebug = function () { return { G: G, T: T }; };
})();
