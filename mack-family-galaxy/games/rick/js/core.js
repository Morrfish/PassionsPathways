/* The game shell: screens and menus, the two heroes and who controls them, HUD, level flow, results. */
(function () {
  "use strict";
  const R = window.R, $ = R.$, $$ = R.$$, S = R.S;
  const G = R.G = {
    heroes: [{ id: "rick", name: "Rick", face: "face-rick" }, { id: "courtnee", name: "Uncle Courtnee", face: "face-courtnee" }],
    active: 0, ai: [R.blankInput(), R.blankInput()], st: [], mode: null, level: null, part: 0, V: { w: 1280, h: 720 }, time: 0
  };
  const frame = $("#frame"), screens = $("#screens");
  let cur = null, lastFocus = {}, storyQ = null, storyDone = null, won = false, arcade = null, hintT = 0, toastT = 0, camTipT = 0;

  /* ---------- who controls which hero ---------- */
  G.ctl = function (i) { if (S.players === 2) return R.slots[i]; return i === G.active ? R.slots[0] : G.ai[i]; };
  G.human = function (i) { return S.players === 2 || i === G.active; };
  G.two = () => S.players === 2;
  G.resetAI = function (i) { const a = G.ai[i]; a.x = a.y = a.a = a.b = a.c = a.t = a.pa = a.pb = a.pc = a.pt = 0; return a; };

  /* ---------- layout ---------- */
  function fit() {
    const w = innerWidth, h = innerHeight, turn = h > w * 1.05 && R.isTouch;
    document.documentElement.classList.toggle("turn", turn); document.documentElement.classList.toggle("touch", R.isTouch);
    const fw = turn ? h : w, fh = turn ? w : h;
    frame.style.setProperty("--u", Math.min(fh / 100, fw / 170) + "px");
    G.fw = fw; G.fh = fh; G.V.h = 720; G.V.w = Math.round(720 * fw / fh);
    const dpr = Math.min(window.devicePixelRatio || 1, R.isTouch ? 1.5 : 2);
    const cv = $("#cv"); cv.width = Math.round(fw * dpr); cv.height = Math.round(fh * dpr); G.cvScale = cv.height / 720;
    if (R.G3.renderer) R.G3.size(fw, fh);
  }
  addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 200));
  G.fit = fit;

  /* ---------- screens ---------- */
  function scr(id, cls, html) { let e = $("#" + id); if (!e) { e = R.el("div", "scr " + (cls || ""), "", screens); e.id = id; } e.className = "scr " + (cls || ""); e.innerHTML = html; return e; }
  function show(id) {
    $$(".scr.on").forEach(e => { if (e.id !== id) e.classList.remove("on"); });
    cur = id; document.documentElement.classList.toggle("menu", !!id);
    if (id) { const e = $("#" + id); e.classList.add("on"); const f = $("[data-first]", e) || $(".fx:not([data-back])", e) || $(".fx", e); focus(lastFocus[id] && e.contains(lastFocus[id]) ? lastFocus[id] : f); }
    $("#hud").classList.toggle("on", !id || id === "pause"); $("#touch").classList.toggle("on", !id && !!G.mode); $("#touch").classList.toggle("cam", !!(G.mode && G.mode.turn));
  }
  G.show = show;
  function focus(el) { $$(".gpf").forEach(e => e.classList.remove("gpf")); if (el) { el.classList.add("gpf"); try { el.focus({ preventScroll: false }); } catch (e) { } if (cur) lastFocus[cur] = el; } }
  function navMove(dx, dy) {
    const root = $("#" + cur); if (!root) return;
    const scope = $("#bookbig.on", root) || root;
    const els = $$(".fx", scope).filter(e => e.offsetParent !== null && !e.disabled), c = $(".gpf", scope);
    if (!els.length) return; if (!c) return focus(els[0]);
    const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, turn = document.documentElement.classList.contains("turn");
    let sx = dx, sy = dy; if (turn) { sx = -dy; sy = dx; }   // the frame is rotated: screen directions differ
    let best = null, bs = 1e9;
    els.forEach(function (e) {
      if (e === c) return; const q = e.getBoundingClientRect(), ex = q.left + q.width / 2, ey = q.top + q.height / 2, vx = ex - cx, vy = ey - cy;
      const along = vx * sx + vy * sy, across = Math.max(0, Math.abs(vx * sy - vy * sx) - (sx ? q.height : q.width) / 2); if (along < 4) return;
      const sc = along + across * 2.5; if (sc < bs) { bs = sc; best = e; }
    });
    if (best) { focus(best); R.sfx("move"); }
  }
  function uiNav() {
    const n = R.nav; if (!cur) return;
    if (n.up) navMove(0, -1); if (n.down) navMove(0, 1); if (n.left) navMove(-1, 0); if (n.right) navMove(1, 0);
    const root = $("#" + cur);
    if (n.ok) { const c = $(".gpf", root); if (c) c.click(); }
    if (n.back) { const big = $("#bookbig.on", root); if (big) big.click(); else { const b = $("[data-back]", root); if (b) b.click(); } }
  }
  screens.addEventListener("click", e => { const b = e.target.closest("button,a"); if (b) R.sfx(b.hasAttribute("data-back") ? "back" : "ok"); });
  // keyboard Enter/Space on a focused button already clicks it; stop double clicks from the nav handler
  function chaptersDone() { return R.CHAPTERS.filter(c => S.done[c.levels[c.levels.length - 1].id]).length; }
  function unlocked(ci, li) {
    if (R.q.get("unlock") || S.unlockAll) return true;
    const ch = R.CHAPTERS[ci]; if (li > 0) return !!S.done[ch.levels[li - 1].id];
    if (ci === 0) return true; const p = R.CHAPTERS[ci - 1]; return !!S.done[p.levels[p.levels.length - 1].id];
  }
  function nextLevel() {
    for (let c = 0; c < R.CHAPTERS.length; c++) for (let l = 0; l < R.CHAPTERS[c].levels.length; l++) if (!S.done[R.CHAPTERS[c].levels[l].id]) return [c, l];
    return [0, 0];
  }

  function title() {
    G.stop(); R.music("menu");
    frame.style.backgroundImage = R.src("bg-menu") ? "url(" + R.src("bg-menu") + ")" : "";
    const any = Object.keys(S.done).length > 0;
    scr("title", "", '<div class="left">' + (R.src("logo") ? '<img class="logo" src="' + R.src("logo") + '" alt="Rick and Courtnee: The Sketchbook Awakens">' : "<h2>RICK AND COURTNEE:<br>THE SKETCHBOOK AWAKENS</h2>") +
      '<div class="tag">Two best friends. One living sketchbook. Eight chapters, each a different kind of game.</div></div>' +
      '<div class="menu"><button class="btn fx" data-first id="tPlay">' + (any ? "Keep going" : "Start the story") + '</button>' +
      '<div class="two"><button class="btn alt fx" id="tWho">Players: ' + (S.players === 2 ? "2" : "1") + '</button><button class="btn alt fx" id="tCh">Chapters</button></div>' +
      '<div class="two"><button class="btn blue fx" id="tArc">Versus Arcade</button><button class="btn blue fx" id="tBook">Sketchbook</button></div>' +
      '<div class="two"><button class="btn alt fx" id="tDraw">Draw a helper</button><button class="btn alt fx" id="tOpt">Options</button></div>' +
      (window.MackPad ? '<button class="btn alt sm fx" id="tPad">Phone controllers</button>' : "") +
      '<a class="btn alt sm fx" href="../../#shelf" id="tLib">← Back to the library</a></div>');
    if ($("#tPad")) $("#tPad").onclick = () => MackPad.open();
    $("#tPlay").onclick = function () { if (!S.setup) return players(function () { const n = nextLevel(); G.play(n[0], n[1]); }); const n = nextLevel(); G.play(n[0], n[1]); };
    $("#tWho").onclick = () => players(title); $("#tCh").onclick = chapters; $("#tArc").onclick = arcadeMenu; $("#tBook").onclick = () => book(0); $("#tDraw").onclick = doodle; $("#tOpt").onclick = () => options(title);
    show("title");
  }
  G.title = title;
  const smOpen = () => !!(R.smash && R.smash.unlocked());

  function players(then) {
    const draw = function () {
      scr("players", "dim", '<button class="btn sm alt back fx" data-back>← Back</button><h2>Who is playing?</h2><p class="sub">The two heroes always work as a team. Play together, or let the computer be your partner.</p>' +
        '<div class="cards"><button class="card fx' + (S.players === 1 && S.hero === 0 ? " sel" : "") + '" data-p="1" data-h="0">' + R.pic("r-stand") + '<span><b>1 player: Rick</b>The computer plays Uncle Courtnee. Swap any time.</span></button>' +
        '<button class="card fx' + (S.players === 1 && S.hero === 1 ? " sel" : "") + '" data-p="1" data-h="1">' + R.pic("c-stand") + '<span><b>1 player: Uncle Courtnee' + (smOpen() ? " " + R.smash.tag : "") + '</b>The computer plays Rick. Swap any time.</span></button>' +
        '<button class="card fx' + (S.players === 2 ? " sel" : "") + '" data-p="2" data-h="0">' + R.pic("tm-back") + '<span><b>2 players</b>Player 1 is Rick, player 2 is Uncle Courtnee. Two controllers, or share the keyboard.</span></button></div>' +
        '<p class="keys">' + keysHelp() + '</p>');
      $$("#players .card").forEach(b => b.onclick = function () { S.players = +b.dataset.p; S.hero = +b.dataset.h; S.setup = 1; R.save(); then(); });
      $("#players [data-back]").onclick = title; show("players");
    };
    draw();
  }
  // the controls of whatever the player is holding right now (the Controls screen lists every device)
  const HELP = {
    keys: ["Keyboard", "<b>One player:</b> arrows or WASD move, Space = jump or act, X = power, C = change tool, V = high five, Q = swap hero, P = pause.", "<b>Two players:</b> Rick uses WASD and F G H T; Uncle Courtnee uses the arrows and J K L I.", "<b>Camera:</b> N and M turn the view, B puts it back behind you, − and + zoom."],
    mouse: ["Mouse", "<b>Camera:</b> hold a mouse button on the picture and drag to turn the view. The wheel zooms. Double click puts the view back.", "Every menu button can be clicked."],
    touch: ["Touch screen", "Left stick = move, A = jump or act, B = power, C = change tool, ✋ = high five, ⇄ = swap hero.", "<b>Camera:</b> drag a finger on the picture to turn the view, pinch with two fingers to zoom, tap 🎥 (or double tap the picture) to put the view back."],
    pad: ["Controller", "Left stick = move, A = jump or act, X = power, Y = change tool, B = high five, LB or RB = swap hero, Start = pause.", "<b>Camera:</b> right stick left and right turns the view, up and down zooms (LT and RT zoom too). Press the right stick, or Back, to put the view behind you again."],
    phone: ["Phone as a controller", "The same as a controller: A, X, Y, Hand (B), Swap, Pause.", "<b>Camera:</b> the right stick (Look) turns and zooms the view, Centre (Select) puts it back."]
  };
  function keysHelp() {
    const d = R.padSeen ? HELP.pad : R.isTouch ? HELP.touch : HELP.keys;
    return d.slice(1).join(" ") + (d === HELP.keys ? " Or drag with the mouse and roll the wheel." : "") + " The view turns in the 3D walking levels; the zoom works in every 3D level." + (smOpen() ? " <b>Smash:</b> " + (R.padSeen ? "press the left stick in" : R.isTouch ? "tap SMASH" : "Y or U") + " makes Uncle Courtnee grow into Mega Courtnee." : "");
  }
  function controls(back) {
    const order = R.padSeen ? ["pad", "phone", "keys", "mouse", "touch"] : R.isTouch ? ["touch", "pad", "phone", "keys", "mouse"] : ["keys", "mouse", "pad", "phone", "touch"];
    const sm = smOpen() ? '<div class="ctl sm"><b>' + R.smash.help[0] + R.smash.tag + "</b>" + R.smash.help.slice(1).map(t => "<p>" + t + "</p>").join("") + "</div>" : "";
    scr("controls", "dim", '<button class="btn sm alt back fx" data-back data-first>← Back</button><h2>Controls</h2><div id="ctlgrid"' + (sm ? ' class="six"' : "") + '>' +
      order.map(k => '<div class="ctl"><b>' + HELP[k][0] + "</b>" + HELP[k].slice(1).map(t => "<p>" + t + "</p>").join("") + "</div>").join("") + sm + "</div>");
    $("#controls [data-back]").onclick = back; show("controls");
  }
  G.controls = controls;
  function camName() { return "Camera: " + (R.cam ? R.cam.zoomName() : "normal"); }

  function chapters() {
    G.stop(); R.music("menu");
    let h = '<button class="btn sm alt back fx" data-back>← Back</button><h2>The Sketchbook</h2><p class="sub">Pick a chapter. Every chapter is a different kind of game.</p><div id="chgrid">';
    R.CHAPTERS.forEach(function (c, i) {
      const open = unlocked(i, 0), n = c.levels.filter(l => S.done[l.id]).length;
      h += '<button class="ch fx' + (open ? "" : " lock") + '" data-i="' + i + '" style="background-image:url(' + R.src(c.world) + ')"><span class="num">' + (i + 1) + '</span><span class="st">' + (open ? n + " / " + c.levels.length : "🔒") + '</span><span class="cap"><b>' + c.name + "</b>" + c.kind + "</span></button>";
    });
    const e = scr("chapters", "dim", h + "</div>"); if (R.src("map")) e.style.backgroundImage = "linear-gradient(rgba(16,20,44,.55),rgba(16,20,44,.55)),url(" + R.src("map") + ")";
    $$("#chgrid .ch").forEach(b => b.onclick = function () { const i = +b.dataset.i; if (!unlocked(i, 0)) { R.sfx("bad"); return; } levels(i); });
    $("#chapters [data-back]").onclick = title; show("chapters");
    const n = nextLevel(); focus($$("#chgrid .ch")[G.lastCh != null ? G.lastCh : n[0]]);
  }
  G.chapters = chapters;
  function levels(ci) {
    const c = R.CHAPTERS[ci]; G.lastCh = ci;
    let h = '<button class="btn sm alt back fx" data-back>← Back</button><h2>' + (ci + 1) + ". " + c.name + '</h2><p class="sub">' + c.kind + '</p><div class="wrap"><div class="pic" style="background-image:url(' + R.src(c.world) + ')"><p>' + c.blurb + '</p></div><div id="lvlist" class="' + (c.levels.length > 6 ? "many" : "") + '">';
    c.levels.forEach(function (l, i) {
      const open = unlocked(ci, i), d = S.done[l.id];
      h += '<button class="btn fx ' + (l.boss ? "red" : "alt") + (open ? "" : " lock") + '" data-i="' + i + '"><span>' + l.name + "<small>" + l.kind + "</small></span><i>" + (!open ? "🔒" : d ? "✔" + (l.page != null && S.pages[l.page] ? "📄" : "") : "") + "</i></button>";
    });
    scr("levels", "dim", h + "</div></div>");
    $$("#lvlist .btn").forEach(b => b.onclick = function () { const i = +b.dataset.i; if (!unlocked(ci, i)) { R.sfx("bad"); return; } G.play(ci, i); });
    $("#levels [data-back]").onclick = chapters; show("levels");
    const first = c.levels.findIndex(l => !S.done[l.id]); focus($$("#lvlist .btn")[first < 0 ? 0 : first]);
  }

  /* ---------- story: a picture on every screen ---------- */
  function story(beats, then) {
    if (!beats || !beats.length) return then();
    storyQ = beats.slice(); storyDone = then;
    scr("story", "", '<button class="btn sm alt skip fx" id="stSkip">Skip ▶▶</button><div class="pic" id="stPic"></div><div class="txt"><p id="stTxt"></p><button class="btn fx" data-first id="stNext">Next ▶</button></div>');
    $("#stNext").onclick = storyNext; $("#stSkip").onclick = function () { storyQ = []; storyNext(); };
    show("story"); storyNext();
  }
  function storyNext() {
    if (!storyQ.length) { const t = storyDone; storyDone = null; $("#story").classList.remove("on"); cur = null; return t && t(); }
    const b = storyQ.shift(); $("#stPic").style.backgroundImage = R.src(b[0]) ? "url(" + R.src(b[0]) + ")" : ""; $("#stTxt").textContent = b[1];
    $("#stNext").textContent = storyQ.length ? "Next ▶" : "Go! ▶"; focus($("#stNext"));
  }
  G.story = story;
  G.screens = { title: () => title(), players: () => players(), chapters: () => chapters(), levels: ci => levels(ci), arcade: () => arcadeMenu(), book: t => book(t || 0), doodle: () => doodle(), opts: () => options(), pause: () => pause() };

  /* ---------- playing a level ---------- */
  function newStats() { G.st = [{ ink: 0, saves: 0, falls: 0, fives: 0 }, { ink: 0, saves: 0, falls: 0, fives: 0 }]; G.time = 0; G.gotPage = false; G.smashUsed = false; }
  let runTok = 0;
  G.stop = function () {
    runTok++;
    if (G.mode) { try { G.mode.dispose && G.mode.dispose(); } catch (e) { console.error(e); } G.mode = null; }
    $("#gl").classList.remove("on"); $("#cv").classList.remove("on"); $("#hud").classList.remove("on"); $("#touch").classList.remove("on"); $("#hint").classList.remove("on"); $("#toast").classList.remove("on");
    $("#hudC").innerHTML = ""; $("#splitbar").style.display = "none"; R.paused = false; hudCache = ["", ""];
  };
  G.play = function (ci, li) {
    const c = R.CHAPTERS[ci], l = c.levels[li]; arcade = null; G.ci = ci; G.li = li; G.level = l; G.chapter = c; G.lastCh = ci;
    G.stop(); newStats(); G.active = S.players === 2 ? 0 : S.hero;
    const pre = typeof l.pre === "function" ? l.pre() : (l.pre || []); story(S.seen[l.id] && !R.q.get("story") ? [] : pre, function () { S.seen[l.id] = 1; R.save(); G.part = 0; startPart(); });
  };
  function parts() { return G.level.parts || [G.level]; }
  function startPart() {
    const p = parts()[G.part]; won = false;
    if (G.mode) { try { G.mode.dispose && G.mode.dispose(); } catch (e) { } G.mode = null; }
    hudCache = ["", ""]; $("#hudC").innerHTML = ""; $("#hint").classList.remove("on"); $("#splitbar").style.display = "none";
    R.G3.load().then(function () {
      if (G.level == null) return;
      const make = R.modes[p.mode]; let m = null;
      try { m = make(Object.assign({}, p.cfg || {}), p); } catch (e) { console.error(e); }
      if (!m) { G.toast("This page is still blank"); return title(); }
      G.mode = m; $("#gl").classList.toggle("on", !!m.gl); $("#cv").classList.toggle("on", !m.gl);
      show(null); R.music(p.music || G.level.music || (G.chapter && G.chapter.music) || "desk");
      if (R.cam) R.cam.reset(); camTipT = m.turn && !S.camTip ? 11 : 0;
      if (G.level.tip && G.part === 0) G.hint(G.level.tip, null, 7);
      if (parts().length > 1) G.toast("Part " + (G.part + 1) + ": " + (p.name || ""));
    });
  }
  G.restart = function () { R.paused = false; runTok++; startPart(); };
  G.win = function () {
    if (won) return; won = true; R.sfx("win"); const tk = runTok;
    setTimeout(function () {
      if (!G.level || tk !== runTok) return;
      if (G.part < parts().length - 1) { G.part++; startPart(); return; }
      results();
    }, 1300);
  };
  G.ink = function (i, n) { G.st[i].ink += (n || 1); R.sfx(n > 2 ? "gold" : "ink"); };
  G.page = function () { if (G.level && G.level.page != null && !G.gotPage) { G.gotPage = true; G.toast("A lost comic page!"); R.sfx("gold"); } };
  G.fell = function (i) { G.st[i].falls++; G.st[1 - i].saves++; R.sfx("fall"); };
  G.five = function () { G.st[0].fives++; G.st[1].fives++; R.sfx("five"); G.toast("High five!"); };
  G.swap = function () { if (S.players === 2 || (G.mode && G.mode.noSwap)) return; G.active = 1 - G.active; G.resetAI(0); G.resetAI(1); R.sfx("swap"); hudCache = ["", ""]; if (G.mode && G.mode.onSwap) G.mode.onSwap(); };

  /* ---------- HUD ---------- */
  const ARC_ICON = { inkgrab: "it-ink", duel: "s-sword", speeder: "s-speeder", bush: "k-slime", pies: "it-pie", rhythm: "p-drummer", cannon: "p-chicken", temple: "cc-gate", doodle: "pen-0", dream: "cc-orb", sprint: "sk-eli", kart: "sk-felix" };
  // hearts and ink drops as painted icons (the plain signs only when the pictures are missing)
  const heart = on => R.src("it-heart") ? '<img class="hh' + (on ? "" : " off") + '" src="' + R.src("it-heart") + '" alt="">' : (on ? "♥" : "♡");
  const drop = () => R.src("it-ink") ? '<img class="hi" src="' + R.src("it-ink") + '" alt="">' : "💧";

  let hudCache = ["", ""];
  G.hud = function (i, o) {       // o: {hp, max, tool (picture name), tname, extra}
    const key = JSON.stringify(o) + G.active + G.st[i].ink + (S.crown === i);
    if (hudCache[i] === key) return; hudCache[i] = key;
    const el = $(i ? "#hpR" : "#hpL"), h = G.heroes[i]; let hearts = "";
    for (let k = 0; k < (o.max || 0); k++) hearts += heart(k < o.hp);
    el.className = "hp" + (S.players === 1 && i === G.active ? " me" : "");
    el.innerHTML = R.pic(S.crown === i ? h.face + "-crown" : h.face, "fc") + '<span class="col"><span class="hearts">' + hearts + '</span><span class="ink">' + drop() + " " + G.st[i].ink + (o.extra ? " · " + o.extra : "") + "</span>" +
      (o.tname ? '<span class="tn">' + o.tname + "</span>" : "") + "</span>" + (o.tool ? R.pic(o.tool, "tool") : "");
  };
  G.center = function (html) { const e = $("#hudC"); if (e._h !== html) { e._h = html; e.innerHTML = html; } };
  G.hint = function (text, face, secs) {
    const e = $("#hint"); e.innerHTML = (face !== 0 ? R.pic(face || "face-both") : "") + "<span>" + (R.keyText ? R.keyText(text) : text) + "</span>"; e.classList.add("on"); hintT = secs || 6;
  };
  G.toast = function (text) { const e = $("#toast"); e.textContent = text; e.classList.add("on"); toastT = 1.8; };
  G.split = function (on) { $("#splitbar").style.display = on ? "block" : "none"; };

  /* ---------- pause ---------- */
  function pause() {
    if (!G.mode || cur) return; R.paused = true;
    scr("pause", "dim", (R.src("r-think") ? '<img class="pose l" src="' + R.src("r-think") + '" alt=""><img class="pose r" src="' + R.src("c-trunk") + '" alt="">' : "") + '<div class="panel"><h2>Paused</h2><div class="grid2"><button class="btn fx" data-first data-back id="pRes">Keep playing</button><button class="btn alt fx" id="pRe">Start this part again</button>' +
      '<button class="btn alt fx" id="pSnd">Sound: ' + (S.opts.sound ? "on" : "off") + '</button><button class="btn alt fx" id="pMus">Music: ' + (S.opts.music ? "on" : "off") + '</button>' +
      '<button class="btn alt fx" id="pCam">' + camName() + '</button><button class="btn alt fx" id="pScr">Screen: ' + screenName() + '</button>' +
      '<button class="btn alt fx" id="pCtl">Controls</button><button class="btn red fx" id="pQuit">Leave to the chapters</button></div><p class="keys">' + keysHelp() + "</p></div>");
    $("#pCam").onclick = function () { R.cam.nextZoom(); this.textContent = camName(); };
    $("#pCtl").onclick = function () { controls(function () { $("#controls").classList.remove("on"); cur = null; R.paused = false; pause(); }); };
    $("#pRes").onclick = function () { R.paused = false; show(null); };
    $("#pRe").onclick = function () { show(null); G.restart(); };
    $("#pSnd").onclick = function () { S.opts.sound = S.opts.sound ? 0 : 1; R.save(); this.textContent = "Sound: " + (S.opts.sound ? "on" : "off"); };
    $("#pMus").onclick = function () { S.opts.music = S.opts.music ? 0 : 1; R.save(); this.textContent = "Music: " + (S.opts.music ? "on" : "off"); };
    $("#pScr").onclick = function () { nextScreen(); this.textContent = "Screen: " + screenName(); };
    $("#pQuit").onclick = function () { const a = arcade; G.stop(); G.level = null; if (a) arcadeMenu(); else chapters(); };
    show("pause");
  }
  function screenName() { return { auto: "split when far apart", shared: "always shared", split: "always split" }[S.opts.screen] || "auto"; }
  function nextScreen() { const o = ["auto", "shared", "split"]; S.opts.screen = o[(o.indexOf(S.opts.screen) + 1) % 3]; R.save(); }
  $("#pauseb").onclick = function () { this.blur(); pause(); };

  /* ---------- results ---------- */
  function results() {
    const l = G.level, a = G.st[0], b = G.st[1], aw = [];
    const add = (pic, text) => aw.push('<span>' + R.pic(pic) + text + "</span>");
    if (a.ink !== b.ink) add(a.ink > b.ink ? "award-pencil" : "award-hood", "Ink Champ: " + (a.ink > b.ink ? "Rick" : "Courtnee"));
    if (a.falls + b.falls > 0 && a.falls !== b.falls) add("award-falls", "Most Falls: " + (a.falls > b.falls ? "Rick" : "Courtnee"));
    if (a.saves + b.saves > 0 && a.saves !== b.saves) add("award-heart", "Best Rescuer: " + (a.saves > b.saves ? "Rick" : "Courtnee"));
    if (a.fives > 0) add("award-highfive", "High fives: " + a.fives);
    if (G.time < (l.par || 150) && !G.smashUsed) add("award-bolt", "Speedy team");
    if (G.gotPage) add("it-page", "Lost page found");
    if (G.smashUsed && R.smash) aw.push("<span>&nbsp;" + R.smash.tag + "&nbsp;Mega Courtnee helped</span>");
    const w = arcade ? (G.vsWin != null ? G.vsWin : (a.ink === b.ink ? -1 : a.ink > b.ink ? 0 : 1)) : (a.ink === b.ink ? -1 : a.ink > b.ink ? 0 : 1);
    let crownMsg = "";
    if (!arcade) {
      const prev = S.done[l.id] || {};
      S.done[l.id] = { ink: [Math.max(a.ink, (prev.ink || [0])[0] || 0), Math.max(b.ink, (prev.ink || [0, 0])[1] || 0)] };
      if (G.gotPage && l.page != null) S.pages[l.page] = 1;
      if (l.boss || G.li === G.chapter.levels.length - 1) {
        let ta = 0, tb = 0; G.chapter.levels.forEach(v => { const d = S.done[v.id]; if (d) { ta += d.ink[0]; tb += d.ink[1]; } });
        S.crown = ta === tb ? (S.crown != null ? S.crown : 0) : ta > tb ? 0 : 1;
        crownMsg = ta === tb ? "<p class='sub'>The chapter is a tie, " + ta + " ink drops each! The crown stays where it is.</p>" : "<p class='sub'><b>" + (S.crown ? "Uncle Courtnee" : "Rick") + "</b> wins the chapter (" + ta + " to " + tb + " ink drops) and wears the crown next chapter!</p>";
      }
      R.save();
    } else if (w >= 0) { S.arcade[arcade.id] = S.arcade[arcade.id] || [0, 0]; S.arcade[arcade.id][w]++; R.save(); }
    const side = function (i) {
      const s = G.st[i], h = G.heroes[i];
      return '<div class="side' + (w === i ? " win" : "") + '">' + R.pic(R.have("r-laugh") ? (i ? "c-" : "r-") + (w === i || w < 0 ? "laugh" : "stand") : w === i ? h.face + "-laugh" : h.face, "who") + "<b>" + h.name + "</b><br>" + (arcade ? "Points: " : drop() + " Ink drops: ") + s.ink + (arcade ? "" : "<br>Rescues: " + s.saves + " · Falls: " + s.falls) + (w === i ? "<br>👑 Winner!" : "") + "</div>";
    };
    const last = !arcade && G.li === G.chapter.levels.length - 1;
    G.stop();
    scr("results", "dim", '<div class="panel"><h2>' + (arcade ? arcade.name : l.name + " done!") + '</h2><p class="sub">' + (w < 0 ? "A tie! Best friends forever." : (arcade ? "" : "Team work got you through. Friendly score:")) + '</p><div class="vs">' + side(0) + side(1) + "</div>" +
      (aw.length ? '<div class="aw">' + aw.join("") + "</div>" : "") + crownMsg +
      '<div class="row"><button class="btn fx" data-first id="rNext">' + (arcade ? "Play again" : last ? "Continue ▶" : "Next ▶") + '</button><button class="btn alt fx" id="rAgain">' + (arcade ? "Other games" : "Play again") + '</button><button class="btn alt fx" data-back id="rMenu">' + (arcade ? "Title" : "Chapters") + "</button></div></div>");
    const post = typeof l.post === "function" ? l.post() : (l.post || []);
    $("#rNext").onclick = function () {
      if (arcade) return G.playArcade(arcade);
      story(post, function () {
        if (!last) return G.play(G.ci, G.li + 1);
        if (G.ci < R.CHAPTERS.length - 1) return chapters();
        G.level = null; book(1);
      });
    };
    $("#rAgain").onclick = function () { if (arcade) arcadeMenu(); else G.play(G.ci, G.li); };
    $("#rMenu").onclick = function () { G.level = null; if (arcade) title(); else chapters(); };
    show("results"); if (!arcade) R.music("menu");
  }

  /* ---------- versus arcade ---------- */
  function arcadeMenu() {
    G.stop(); G.level = null; R.music("menu"); const done = chaptersDone();
    let h = '<button class="btn sm alt back fx" data-back>← Back</button><h2>Versus Arcade</h2><p class="sub">Quick head-to-head games: Rick against Uncle Courtnee. ' + (S.players === 2 ? "Two players." : "You against the computer.") + " Finish chapters to open more.</p><div id=\"arclist\">";
    R.ARCADE.forEach(function (a, i) {
      const open = done >= a.need || R.q.get("unlock") || S.unlockAll, w = S.arcade[a.id];
      const wp = R.src("world-0" + Math.min(8, a.need)), ic = R.src(a.icon || ARC_ICON[a.id] || "");
      h += '<button class="btn fx ' + (open ? "blue" : "alt lock") + '" data-i="' + i + '"' + (wp ? ' style="background-image:linear-gradient(rgba(22,34,90,.5),rgba(22,34,90,.86)),url(' + wp + ')"' : "") + ">" + (ic && open ? '<img class="ai" src="' + ic + '" alt="">' : "") + (open ? a.name : "🔒 Chapter " + a.need) + "<small>" + (open ? a.kind + (w ? "<br>Rick " + w[0] + " – " + w[1] + " Courtnee" : "") : "Finish chapter " + a.need) + "</small></button>";
    });
    scr("arcade", "dim", h + "</div>");
    $$("#arclist .btn").forEach(b => b.onclick = function () { const a = R.ARCADE[+b.dataset.i]; if (b.classList.contains("lock")) { R.sfx("bad"); return; } G.playArcade(a); });
    $("#arcade [data-back]").onclick = title; show("arcade");
  }
  G.playArcade = function (a) {
    G.stop(); arcade = a; newStats(); G.vsWin = null; G.level = { id: "arc-" + a.id, name: a.name, mode: a.mode, cfg: Object.assign({ versus: true }, a.cfg), music: a.music, tip: a.tip, par: 0 }; G.chapter = null;
    G.active = S.players === 2 ? 0 : S.hero; G.part = 0; startPart();
  };

  /* ---------- the sketchbook: characters, the lost issue, pencils ---------- */
  function book(tab) {
    G.stop(); R.music("menu");
    let h = '<button class="btn sm alt back fx" data-back>← Back</button><h2>The Sketchbook</h2><div class="tabs">' +
      ["Characters", "The Lost Issue", "Pencils"].map((t, i) => '<button class="btn sm fx ' + (i === tab ? "sel" : "alt") + '" data-t="' + i + '">' + t + "</button>").join("") + '</div><div id="bookbody">';
    const items = [];
    if (tab === 0) R.BOOK.forEach(function (b) { const open = !b.need || S.done[b.need] || R.q.get("unlock"); items.push({ pic: b.art, name: open ? b.name : "???", text: open ? b.text : "Keep playing to meet this one.", open: open }); });
    if (tab === 1) R.PAGES.forEach(function (p, i) { const open = S.pages[i] || R.q.get("unlock"); items.push({ pic: open ? p.pic : "it-page", name: "Page " + (i + 1), text: open ? p.text : "This page is still lost. Look for it in: " + p.where + ".", open: open, big: true }); });
    if (tab === 2) R.PENCILS.forEach(function (p, i) { const open = chaptersDone() >= i || R.q.get("unlock"); items.push({ pic: "pen-" + i, name: p + (S.pencil === i ? " ✔" : ""), text: open ? "Rick now carries the " + p + "." : "Finish " + i + " chapter" + (i > 1 ? "s" : "") + " to get this.", open: open, pen: i }); });
    items.forEach(function (it, i) { h += '<button class="pg fx' + (it.open ? "" : " lock") + '" data-i="' + i + '">' + R.pic(it.pic) + "<span>" + it.name + "</span></button>"; });
    h += '</div><div id="bookbig"><div class="in"><img id="bbPic" alt=""><div><h2 id="bbName"></h2><p id="bbTxt"></p><p class="sub" style="margin-top:.6em;color:#1f3a8a">Tap or press any button to close.</p></div></div></div>';
    if (tab === 1) h = h.replace("<div id=\"bookbody\">", '<p class="sub">Fourteen lost pages are hidden through the chapters. Found: ' + Object.keys(S.pages).length + ' of 14. Finish the comic your own way.</p><div id="bookbody">');
    scr("book", "paper", h);
    $$("#book .tabs .btn").forEach(b => b.onclick = () => book(+b.dataset.t));
    $$("#bookbody .pg").forEach(b => b.onclick = function () {
      const it = items[+b.dataset.i];
      if (it.pen != null && it.open) { S.pencil = it.pen; R.save(); }
      $("#bbPic").src = R.src(it.pic) || ""; $("#bbName").textContent = it.name; $("#bbTxt").textContent = it.text; $("#bookbig").classList.add("on");
    });
    $("#bookbig").onclick = function () { this.classList.remove("on"); if (tab === 2) book(2); };
    $("#book [data-back]").onclick = title; show("book");
  }

  /* ---------- draw it yourself ---------- */
  function doodle() {
    G.stop();
    const cols = ["#1b1b22", "#e2504a", "#f2c21b", "#3f8fd8", "#4fae4a", "#9b5fd0", "#f08ea0", "#ffffff"];
    scr("doodle", "paper", '<button class="btn sm alt back fx" data-back>← Back</button><h2>Draw a helper</h2><p class="sub">Draw your own little hero with a finger or the mouse. It follows the team and grabs ink drops for you.</p><div class="wrap"><canvas id="dcv" width="256" height="256" style="height:calc(var(--u)*62)"></canvas><div class="tools"><div class="row" style="max-width:calc(var(--u)*34)">' +
      cols.map((c, i) => '<button class="sw fx" data-c="' + c + '" style="background:' + c + '"></button>').join("") + '</div><button class="btn sm alt fx" id="dClear">Wipe the page</button><button class="btn fx" id="dSave">Keep it</button><button class="btn sm alt fx" id="dNone">No helper</button></div></div>');
    const cv = $("#dcv"), g = cv.getContext("2d"); let col = cols[0], down = false, lx = 0, ly = 0, used = false;
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 9;
    if (S.doodle) { const i = new Image(); i.onload = () => g.drawImage(i, 0, 0); i.src = S.doodle; used = true; }
    const pos = function (e) {
      const r = cv.getBoundingClientRect(), turn = document.documentElement.classList.contains("turn");
      let u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height; if (turn) { const t = u; u = v; v = 1 - t; }
      return [u * 256, v * 256];
    };
    cv.addEventListener("pointerdown", e => { down = true; const p = pos(e); lx = p[0]; ly = p[1]; g.strokeStyle = col; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 0.1, ly); g.stroke(); used = true; e.preventDefault(); });
    cv.addEventListener("pointermove", e => { if (!down) return; const p = pos(e); g.strokeStyle = col; g.beginPath(); g.moveTo(lx, ly); g.lineTo(p[0], p[1]); g.stroke(); lx = p[0]; ly = p[1]; });
    addEventListener("pointerup", () => { down = false; });
    $$("#doodle .sw").forEach(b => b.onclick = () => { col = b.dataset.c; });
    $("#dClear").onclick = () => { g.clearRect(0, 0, 256, 256); used = false; };
    $("#dSave").onclick = function () { try { S.doodle = used ? cv.toDataURL("image/png") : ""; } catch (e) { S.doodle = ""; } R.save(); title(); };
    $("#dNone").onclick = function () { S.doodle = ""; R.save(); title(); };
    $("#doodle [data-back]").onclick = title; show("doodle");
  }

  function options(back) {
    scr("opts", "dim", '<div class="panel"><h2>Options</h2><div class="grid2"><button class="btn alt fx" data-first id="oSnd">Sound: ' + (S.opts.sound ? "on" : "off") + '</button><button class="btn alt fx" id="oMus">Music: ' + (S.opts.music ? "on" : "off") + '</button>' +
      '<button class="btn alt fx" id="oScr">Screen: ' + screenName() + '</button><button class="btn alt fx" id="oCam">' + camName() + '</button><button class="btn alt fx" id="oPad">One controller plays: ' + (R.padFor === 0 ? "Rick" : "Uncle Courtnee") + '</button><button class="btn alt fx" id="oCtl">Controls</button><button class="btn alt fx" id="oCode">Secret code' + (smOpen() ? " " + R.smash.tag : "") + '</button><button class="btn red fx" id="oReset">Erase saved progress</button><button class="btn fx wide" data-back id="oBack">Done</button></div><p class="keys">' + keysHelp() + "</p></div>");
    $("#oCam").onclick = function () { R.cam.nextZoom(); this.textContent = camName(); };
    $("#oCtl").onclick = function () { controls(function () { options(back); }); };
    $("#oCode").onclick = function () { if (R.smash) R.smash.codeScreen(function () { options(back); }); };
    $("#oSnd").onclick = function () { S.opts.sound = S.opts.sound ? 0 : 1; R.save(); this.textContent = "Sound: " + (S.opts.sound ? "on" : "off"); };
    $("#oMus").onclick = function () { S.opts.music = S.opts.music ? 0 : 1; R.save(); this.textContent = "Music: " + (S.opts.music ? "on" : "off"); };
    $("#oScr").onclick = function () { nextScreen(); this.textContent = "Screen: " + screenName(); };
    $("#oPad").onclick = function () { R.padFor = R.padFor === 0 ? 1 : 0; S.padFor = R.padFor; R.save(); this.textContent = "One controller plays: " + (R.padFor === 0 ? "Rick" : "Uncle Courtnee"); };
    let sure = false;
    $("#oReset").onclick = function () { if (!sure) { sure = true; this.textContent = "Really erase? Press again"; return; } try { localStorage.removeItem("mfg-rick-save"); } catch (e) { } location.reload(); };
    $("#oBack").onclick = back; show("opts");
  }

  /* ---------- main loop ---------- */
  let last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    R.poll(); R.pollEnd();
    if (cur) { uiNav(); if (G.mode && G.mode.uiTick && cur !== "pause" && cur !== "controls") G.mode.uiTick(dt); }
    else if (G.mode) { if (R.nav.pause) { pause(); return; } }
    if (hintT > 0) { hintT -= dt; if (hintT <= 0) $("#hint").classList.remove("on"); }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $("#toast").classList.remove("on"); }
    const m = G.mode; if (!m) return;
    if (!R.paused && !cur) {
      G.time += dt;
      if (camTipT > 0 && hintT <= 0) { camTipT -= dt; if (camTipT <= 0 && G.mode && G.mode.turn) { S.camTip = 1; R.save(); G.hint(R.padSeen ? "You can look around! The right stick turns the view and zooms. Press it in to put the view back." : R.isTouch ? "You can look around! Drag a finger on the picture to turn the view, pinch to zoom, and tap 🎥 to put it back." : "You can look around! N and M turn the view (or drag with the mouse), the wheel zooms, B puts the view back.", "face-both", 8); } }
      if (S.players === 1 && R.slots[0].pswap) G.swap();
      if (R.smash) R.smash.tick();
      try { m.update(dt); } catch (e) { console.error(e); }
    }
    if (G.mode !== m) return;
    if (R.smash && (R.paused || cur)) R.smash.paint();
    try {
      if (m.gl) m.render();
      else { const g = G.g; g.setTransform(G.cvScale, 0, 0, G.cvScale, 0, 0); m.render(g, G.V.w, G.V.h); }
    } catch (e) { console.error(e); }
  }
  R.start = function () {
    R.padFor = S.padFor === 0 ? 0 : 1;
    G.g = $("#cv").getContext("2d"); R.G3.init($("#gl")); fit(); R.initTouch();
    const tv = $("#tbV"); if (tv) tv.addEventListener("pointerdown", function (e) { if (R.cam) R.cam.centre(); tv.classList.add("on"); setTimeout(() => tv.classList.remove("on"), 200); e.preventDefault(); });
    $("#loading").style.display = "none";
    requestAnimationFrame(loop);
    const lv = R.q.get("level"), arc = R.q.get("arcade");
    if (R.q.get("players")) S.players = +R.q.get("players"); if (R.q.get("hero")) S.hero = +R.q.get("hero");
    if (arc) { const a = R.ARCADE.find(x => x.id === arc); if (a) return G.playArcade(a); }
    if (lv) { for (let c = 0; c < R.CHAPTERS.length; c++) { const i = R.CHAPTERS[c].levels.findIndex(l => l.id === lv); if (i >= 0) { S.seen[lv] = R.q.get("story") ? 0 : 1; return G.play(c, i); } } }
    title();
    if (R.smash && R.smash.wantBanner()) R.smash.banner(title);
  };
})();
