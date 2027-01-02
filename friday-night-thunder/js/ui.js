/* Friday Night Thunder: the menus. Play Now, the controller lobby, seasons, and the editors for teams, players,
   coaches, uniforms, helmets and plays. Each screen is a function that writes its HTML into #screen. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}, U = FNT.ui = {}, $ = id => document.getElementById(id), esc = FNT.esc;
const S = () => FNT.save, scr = () => $('screen');
let stack = [], setup = null, lobby = null, edit = { tab: 'info' }, pe = null, toastT = 0;

FNT.toast = function (msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), 2600); };
function show(fn, args, keep) { if (!keep) stack.push([fn, args]); lobby = null; FNT.view.preview.stop(); FNT.previewBusy = false; scr().innerHTML = ''; fn.apply(null, args || []); $('menus').scrollTop = 0; }
U.back = function () { if (FNT.inGame) return; if (stack.length > 1) stack.pop(); const [fn, args] = stack[stack.length - 1]; show(fn, args, true); };
const again = () => { const [fn, args] = stack[stack.length - 1]; const y = $('menus').scrollTop; show(fn, args, true); $('menus').scrollTop = y; };
const bar = (title, extra) => '<div class="bar"><button class="btn sm" onclick="FNT.ui.back()">◀ Back</button><h2>' + esc(title) + '</h2>' + (extra || '') + '</div>';
const teamCard = (t, act, sel) => '<button class="tcard' + (sel ? ' sel' : '') + '" style="--c:' + t.colors[0] + '" onclick="' + act + '">' + FNT.logoHTML(t, 44) + '<span><b>' + esc(t.name) + '</b><small>' + esc(t.mascot) + '</small></span></button>';
const opt = (v, label, cur) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(label) + '</option>';
const seg = (name, opts, cur) => '<span class="seg">' + opts.map(o => '<button class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" onclick="FNT.ui.set(\'' + name + '\',\'' + o[0] + '\')">' + esc(o[1]) + '</button>').join('') + '</span>';
const MODES = [['arcade', 'Thunder Ball · 7 on 7'], ['classic', 'Classic · 11 on 11'], ['backyard', 'Backyard · 7 on 7']];

/* =================== main menu =================== */
function home() {
  const T = S().teams, ft = FNT.team(S().settings.lastTeam) || T[0];
  const tile = (cls, go, name, sub, extra) => '<button class="tile ' + cls + '" onclick="FNT.ui.go(\'' + go + '\')">' + (extra || '') + '<span class="tl"><b>' + name + '</b><small>' + sub + '</small></span></button>';
  scr().innerHTML = '<div class="home"><div class="hl"><img class="hlogo" src="art/logo.webp?v=3" alt="Friday Night Thunder"><p>Hometown football under the lights. Build your teams, draw your plays, hit hard.</p></div><div class="tiles">' +
    tile('t-play', 'play', 'Play Now', '1 to 4 players on any mix of teams', '<span class="feat">' + FNT.logoHTML(ft, 92) + '</span>') +
    tile('t-season', 'seasons', 'Season', 'Regular season and state playoffs') +
    tile('t-teams', 'teams', 'Teams &amp; Players', 'Uniforms, rosters, coaches, mascots') +
    tile('t-stad', 'stadiums', 'Stadiums', 'Build your own field') +
    tile('t-mash', 'mash', 'Mascot Mash', 'Play as the mascots') +
    tile('t-plays', 'plays', 'Playbook', 'Draw your own plays') +
    tile('t-help', 'help', 'How to Play', 'Buttons and the hit stick') +
    tile('t-set', 'settings', 'Settings', 'Sound, camera, crowd, backups') +
    '</div></div><div class="foot"><span><i class="kb a">A</i> Select</span><span><i class="kb b">B</i> Back</span><span id="padn"></span></div>';
}
function mash(a, b) { if (!setup) play(a, b); setup.who = 'mascots'; return play(a, b); }
U.go = function (name, a, b) { show({ play, mash, seasons, teams, plays: playList, help, settings, stadiums }[name], [a, b]); };

/* =================== stadiums =================== */
let stEdit = null;
const chk = (label, k, st) => '<label class="chk"><input type="checkbox"' + (st[k] !== false && st[k] ? ' checked' : '') + ' onchange="FNT.ui.sset(\'' + k + '\',this.checked)">' + label + '</label>';
const scol = (label, k, st) => '<label class="f">' + label + '<input type="color" value="' + esc(st[k]) + '" oninput="FNT.ui.sset(\'' + k + '\',this.value,1)" onchange="FNT.ui.sset(\'' + k + '\',this.value,2)"></label>';
function stadiumForm(st, team) {
  st = Object.assign(FNT.defaultStadium(), st); const pick = (k, opts) => '<span class="seg">' + opts.map(o => '<button class="' + (st[k] === o[0] ? 'on' : '') + '" onclick="FNT.ui.sset(\'' + k + '\',\'' + o[0] + '\')">' + o[1] + '</button>').join('') + '</span>';
  return '<div class="row"><label class="f">Stadium name<input type="text" maxlength="40" value="' + esc(st.name) + '" onchange="FNT.ui.sset(\'name\',this.value,2)"></label><label class="f">Time of day' + pick('time', [['night', 'Night'], ['dusk', 'Sunset'], ['day', 'Day']]) + '</label><label class="f">Crowd' + pick('crowd', [['full', 'Packed'], ['home', 'Home side only'], ['none', 'Empty']]) + '</label></div>' +
    '<h3 style="margin:14px 0 6px">The field</h3><div class="row">' + chk('Colored turf', 'turfOn', st) + (st.turfOn ? scol('Turf color', 'turf', st) : '') + chk('Mowing stripes', 'stripes', st) + chk('Logo at midfield', 'midLogo', st) + scol('Lines and numbers', 'lines', st) + '</div>' +
    '<div class="row" style="margin-top:8px">' + chk('Pick my own end zone color', 'ezOwn', st) + (st.ezOwn ? scol('End zone color', 'ez', st) : '') + '<label class="f">Words in the home end zone<input type="text" maxlength="18" placeholder="' + esc(team ? team.mascot : 'Team name') + '" value="' + esc(st.ezText || '') + '" onchange="FNT.ui.sset(\'ezText\',this.value,2)"></label></div>' +
    '<h3 style="margin:14px 0 6px">Around the field</h3><div class="row">' + chk('Running track', 'track', st) + (st.track ? scol('Track color', 'trackColor', st) : '') + scol('Bleachers', 'stands', st) + chk('Pick my own trim color', 'accentOwn', st) + (st.accentOwn ? scol('Trim color', 'accent', st) : '') + '</div>' +
    '<div class="row" style="margin-top:8px">' + chk('Cheerleaders', 'cheer', st) + chk('Mascots on the sideline', 'mascots', st) + chk('Visitor bleachers', 'awayStands', st) + chk('Press box', 'pressBox', st) + chk('Scoreboard', 'scoreboard', st) + chk('Light towers', 'lights', st) + chk('Field house', 'fieldHouse', st) + chk('Fence', 'fence', st) + chk('Trees', 'trees', st) + '</div>' +
    '<div class="row" style="margin-top:14px"><button class="btn go" onclick="FNT.ui.sact(\'peek\')">Look at the stadium</button><button class="btn sm" onclick="FNT.ui.sact(\'reset\')">Start over</button></div><p class="muted">The stadium is drawn behind this menu as you change it. A team plays its home games in its own stadium.</p>';
}
U.sset = function (k, v, live) {
  if (!stEdit) return; stEdit.obj[k] = v; const t = stEdit.team || S().teams[0];
  FNT.view.showStadium(Object.assign(FNT.defaultStadium(), stEdit.obj), t);
  if (live === 1) return; FNT.store(); if (live !== 2) again();
};
U.sact = function (a, v) {
  if (a === 'peek') { const m = $('menus'); m.classList.add('peek'); const off = () => { m.classList.remove('peek'); removeEventListener('pointerdown', off, true); removeEventListener('keydown', off, true); }; setTimeout(() => { addEventListener('pointerdown', off, true); addEventListener('keydown', off, true); }, 50); FNT.toast('Click or press a key to come back.'); return; }
  if (!stEdit) return;
  if (a === 'reset') { const n = stEdit.obj.name; for (const k in stEdit.obj) delete stEdit.obj[k]; Object.assign(stEdit.obj, FNT.defaultStadium(n)); }
  if (a === 'copy') { const b = S().stadiums.find(x => x.id === v); if (!b) return; const n = stEdit.obj.name; Object.assign(stEdit.obj, JSON.parse(JSON.stringify(b)), { name: n }); delete stEdit.obj.id; FNT.toast('Copied ' + b.name + '.'); }
  FNT.store(); again();
};
function stadiums() {
  const L = S().stadiums;
  scr().innerHTML = bar('Stadiums', '<button class="btn go sm" onclick="FNT.ui.stad(\'new\')">+ New stadium</button>') + '<div class="card"><p class="muted">Build a stadium from scratch here, then pick it as the field in Play Now, or copy it onto a team in Teams &amp; Players &gt; Stadium. Every team also has its own stadium you can change there.</p>' +
    (L.length ? '<table>' + L.map(s => '<tr><td><b>' + esc(s.name) + '</b></td><td class="muted">' + ({ night: 'Night', dusk: 'Sunset', day: 'Day' }[s.time] || 'Night') + (s.turfOn ? ' · colored turf' : ' · grass') + '</td><td class="num"><button class="btn sm go" onclick="FNT.ui.stad(\'edit\',\'' + s.id + '\')">Edit</button> <button class="btn sm" onclick="FNT.ui.stad(\'copy\',\'' + s.id + '\')">Copy</button> <button class="btn sm bad" onclick="FNT.ui.stad(\'del\',\'' + s.id + '\')">Delete</button></td></tr>').join('') + '</table>' : '<p>No stadiums built yet.</p>') + '</div>';
}
function stadiumEdit(id) {
  const s = S().stadiums.find(x => x.id === id); if (!s) return U.back();
  const t = FNT.team(s.previewTeam) || S().teams[0]; stEdit = { obj: s, team: t }; FNT.view.showStadium(Object.assign(FNT.defaultStadium(), s), t);
  scr().innerHTML = bar(s.name) + '<div class="card">' + stadiumForm(s, t) + '<div class="row" style="margin-top:10px"><label class="f">Show it with this team\'s colors<select onchange="FNT.ui.sset(\'previewTeam\',this.value)">' + S().teams.map(x => opt(x.id, x.name, t.id)).join('') + '</select></label></div></div>';
}
U.stad = function (a, id) {
  const L = S().stadiums, s = L.find(x => x.id === id);
  if (a === 'new') { const n = Object.assign(FNT.defaultStadium('My Stadium ' + (L.length + 1)), { id: FNT.uid() }); L.push(n); FNT.store(); return show(stadiumEdit, [n.id]); }
  if (a === 'edit' && s) return show(stadiumEdit, [id]);
  if (a === 'copy' && s) L.push(Object.assign(JSON.parse(JSON.stringify(s)), { id: FNT.uid(), name: s.name + ' copy' }));
  if (a === 'del' && s) { if (!confirm('Delete ' + s.name + '?')) return; S().stadiums = L.filter(x => x !== s); }
  FNT.store(); again();
};

/* =================== play now =================== */
const QLEN = [[2, '2 min'], [3, '3 min'], [5, '5 min'], [8, '8 min'], [12, '12 min (regulation)']];
function play(ctx) {
  const st = S().settings, T = S().teams;
  if (st.qv !== 2) { st.qv = 2; st.quarter = 5; FNT.store(); }            // quarters are five minutes unless you pick another length
  if (!setup || (ctx && ctx.season) || setup.season) setup = { home: (FNT.team(st.lastTeam) || T[0]).id, away: (FNT.team(st.lastAway) || T[1] || T[0]).id, mode: st.mode, quarter: st.quarter, difficulty: st.difficulty, pick: null, season: null, who: 'players', yard: st.yard || 'yard' };
  if (ctx && ctx.season) Object.assign(setup, { season: ctx.season, game: ctx.game, home: ctx.game.h, away: ctx.game.a, mode: ctx.season.mode, quarter: ctx.season.quarter || st.quarter });
  const h = FNT.team(setup.home) || T[0], a = FNT.team(setup.away) || T[0], lock = !!setup.season;
  const rate = t => { const r = FNT.teamRating(t, setup.mode), o = Math.round(r.off), d = Math.round(r.def); return [Math.round((o + d) / 2), o, d]; };
  const side = (t, k) => { const r = rate(t), fg = FNT.lum(t.colors[0]) > .62 ? '#111' : '#fff';
    return '<div class="half ' + k + '" style="--c:' + t.colors[0] + ';--c2:' + t.colors[1] + ';--fg:' + fg + '"><div class="hd"><span class="tag">' + (k === 'home' ? 'HOME' : 'AWAY') + '</span><span class="conf">' + esc(t.conf) + '</span></div>' +
      '<div class="rt"><div><b>' + r[0] + '</b><i>OVR</i></div><div><b>' + r[1] + '</b><i>OFF</i></div><div><b>' + r[2] + '</b><i>DEF</i></div>' + (lock ? '' : '<button class="btn sm" onclick="FNT.ui.set(\'pick\',\'' + k + '\')">All<br>teams</button>') + '</div>' +
      '<img class="helm" id="helm-' + k + '" alt="">' +
      '<div class="nm"><div><h3>' + esc(t.name) + '</h3><span>' + esc(t.mascot) + '</span></div>' + (lock ? '' : '<div class="ud"><button class="btn sm" title="Previous team" onclick="FNT.ui.cycle(\'' + k + '\',-1)">▲</button><button class="btn sm" title="Next team" onclick="FNT.ui.cycle(\'' + k + '\',1)">▼</button></div>') + '</div>' +
      '</div>'; };
  let html = bar(lock ? setup.season.name : 'Play Now') + '<div class="vsx">' + side(a, 'away') + '<div class="mid"><div class="bolt">VS</div>' + FNT.logoHTML(a, 54) + FNT.logoHTML(h, 54) + '</div>' + side(h, 'home') + '</div>';
  if (setup.pick) html += '<div class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Pick the ' + setup.pick + ' team</h3><div class="tgrid">' + T.map(t => teamCard(t, "FNT.ui.set('" + setup.pick + "','" + t.id + "')", t.id === setup[setup.pick])).join('') + '</div></div>';
  html += '<div class="card" style="margin-top:12px"><div class="row"><label class="f">Game style' + (lock ? '<div class="in">' + MODES.find(m => m[0] === setup.mode)[1] + '</div>' : seg('mode', MODES, setup.mode)) + '</label>' +
    '<label class="f">Quarter length' + seg('quarter', QLEN, setup.quarter) + '</label>' +
    '<label class="f">Computer skill' + seg('difficulty', [[0, 'Rookie'], [1, 'Varsity'], [2, 'All-State']], setup.difficulty) + '</label></div>' +
    '<div class="row" style="margin-top:10px"><label class="f">Who takes the field' + seg('who', [['players', 'The team'], ['mascots', 'Mascot Mash']], setup.who || 'players') + '</label>' +
    (setup.mode === 'backyard' ? '<label class="f">Backyard field<select onchange="FNT.ui.set(\'yard\',this.value)">' + Object.keys(FNT.YARDS).map(k => opt(k, FNT.YARDS[k].name, setup.yard || 'yard')).join('') + '</select></label></div>' : '<label class="f">Field<select onchange="FNT.ui.set(\'stadium\',this.value)">' + opt('', FNT.stadiumOf(h).name + ' (home team)', setup.stadium || '') + S().stadiums.map(x => opt(x.id, x.name, setup.stadium || '')).join('') + '</select></label></div>') +
    '<p class="muted">' + (setup.who === 'mascots' ? 'Mascot Mash: every player on the field is the school mascot. Same rules, sillier football. ' : '') + (setup.mode === 'backyard' ? 'Backyard: old-school arcade football in a yard, a school yard, an alley or a fenced blacktop court. Where there is a wall or fence nobody goes out of bounds, and the runner can press Y next to it to jump off the wall, a car or a dumpster over the tacklers. 7-on-7, 30 yards for a first down, no flags, no substitutions, late hits are fair game, everyone is faster and hits harder, and the Thunder meter charges quicker. Best with two-minute quarters.' : setup.mode === 'arcade' ? 'Thunder Ball: fast 7-on-7. 20 yards for a first down, no flags, late hits are fair game, and big plays charge your Thunder meter.' : 'Classic: full 11-on-11 with real rules. 10 yards for a first down, penalties, a running clock and tougher defense.') + '</p>' +
    '<div class="row"><button class="btn go big" onclick="FNT.ui.toLobby()">Next: pick sides ▶</button>' + (lock ? '' : '<button class="btn big" onclick="FNT.ui.practice()">Practice plays</button>') + '</div></div>';
  scr().innerHTML = html;
  [['home', h, -1], ['away', a, 1]].forEach(([k, t, dir]) => FNT.view.helmetShot(t, dir, url => { const e = $('helm-' + k); if (e && e.dataset.t !== t.id + url.length) { e.src = url; e.dataset.t = t.id + url.length; } }));
}
U.cycle = function (k, d) { const T = S().teams, i = T.findIndex(t => t.id === setup[k]); setup[k] = T[(i + d + T.length) % T.length].id; setup.pick = null; FNT.sfx('tick'); remember(); again(); };
function remember() { if (setup && !setup.season) { S().settings.lastTeam = setup.home; S().settings.lastAway = setup.away; FNT.store(); } }
U.set = function (k, v) {
  if (k === 'home' || k === 'away') { setup[k] = v; setup.pick = null; remember(); }
  else if (k === 'who') setup.who = v; else if (k === 'yard') { setup.yard = v; S().settings.yard = v; } else if (k === 'crowd3d') { S().settings.crowd3d = v; FNT.store(); const t = S().teams; FNT.view.showStadium(FNT.stadiumOf(t[0]), t[0], t[1] || t[0]); }
  else if (k === 'pick') setup.pick = setup.pick === v ? null : v;
  else if (k === 'mode') { setup.mode = v; S().settings.mode = v; if (v === 'backyard') setup.quarter = S().settings.quarter = 2; }
  else if (k === 'quarter' || k === 'difficulty') { setup[k] = +v; S().settings[k] = +v; }
  else if (k === 'stadium') setup.stadium = v; else if (k === 'camera') S().settings.camera = v; else if (k === 'sound') S().settings.sound = v === '1'; else if (k === 'music') S().settings.music = v === '1'; else if (k === 'replays') S().settings.replays = v === '1'; else if (k === 'fatigue') S().settings.fatigue = v === '1'; else if (k === 'moments') S().settings.moments = v === '1'; else if (k === 'intro') S().settings.intro = v === '1';
  FNT.store(); again();
};
/* practice: every controller plays for the home team; one play from one spot, again and again */
const SPOTS = [[20, 'Own 20'], [50, 'Midfield'], [80, 'Their 20'], [95, 'Goal line']];
function practicePause() {
  const P = FNT.G().practice, b = (on, js, t) => '<button class="btn sm' + (on ? ' go' : '') + '" onclick="' + js + '">' + t + '</button>';
  $('pause').innerHTML = '<h3>Practice</h3><div class="row" style="justify-content:center;margin-bottom:8px">' + b(P.side === 'off', "FNT.ui.prac('side','off')", 'Offense') + b(P.side === 'def', "FNT.ui.prac('side','def')", 'Defense') + '</div>' +
    '<div class="row" style="justify-content:center;margin-bottom:8px">' + SPOTS.map(x => b(P.spot === x[0], "FNT.ui.prac('spot'," + x[0] + ')', x[1])).join('') + '</div>' +
    controlsTable() + '<button class="btn go" onclick="FNT.G().paused=false;FNT.view.pause(false)">Resume</button><button class="btn bad" onclick="FNT.quitMatch()">Quit practice</button>';
}
U.prac = function (k, v) { FNT.practiceSet(k, v); practicePause(); };
U.practice = function () {
  if (setup.home === setup.away) return FNT.toast('Pick two different teams.');
  const su = setup, humans = FNT.devices().map(d => ({ dev: d.id, team: 0 })); FNT.crowd(true); FNT.clearHits();
  FNT.startMatch({ home: FNT.team(su.home), away: FNT.team(su.away), mode: su.mode, yardKind: su.season ? null : su.yard || 'yard', quarter: su.quarter, difficulty: su.difficulty, humans, mascots: su.who === 'mascots', practice: { side: 'off', spot: 20 },
    stadium: (b => b && Object.assign(FNT.defaultStadium(), b))(S().stadiums.find(x => x.id === su.stadium)), onQuit: () => { FNT.crowd(false); U.back(); } });
  practicePause(); FNT.toast('Practice: press Start to switch offense or defense, or to move the ball.');
};
U.toLobby = function () { if (setup.home === setup.away) return FNT.toast('Pick two different teams.'); show(lobbyScreen, []); };
function lobbyScreen() {
  lobby = lobby || { side: {}, sig: '' }; lobby.sig = '';
  const h = FNT.team(setup.home), a = FNT.team(setup.away);
  scr().innerHTML = bar('Pick Sides') + '<div class="card"><p class="muted">Every controller (and the keyboard) can join either team. Push left or right to move. Put two, three or four players on the same team, split them up, or leave everyone in the middle to watch the computer play. Press a button on a controller to wake it up.</p>' +
    '<div class="lobby"><div class="col" style="border-color:' + h.colors[0] + '"><h3>' + FNT.logoHTML(h, 34) + ' ' + esc(h.name) + '</h3><div id="lb-1"></div></div><div class="col"><h3>Not playing</h3><div id="lb0"></div></div><div class="col" style="border-color:' + a.colors[0] + '"><h3>' + FNT.logoHTML(a, 34) + ' ' + esc(a.name) + '</h3><div id="lb1"></div></div></div>' +
    '<div class="row" style="margin-top:14px;justify-content:center"><button class="btn go" onclick="FNT.ui.kickoff()">Kick off! (Start)</button></div></div>';
  lobbyDraw();
}
function lobbyDraw() {
  const devs = FNT.devices(), sig = devs.map(d => d.id + (lobby.side[d.id] || 0)).join(); if (sig === lobby.sig) return; lobby.sig = sig;
  for (const s of [-1, 0, 1]) { const e = $('lb' + s); if (e) e.innerHTML = devs.filter(d => (lobby.side[d.id] || 0) === s).map(d => '<div class="dev"><button onclick="FNT.ui.lobbyMove(\'' + d.id + '\',-1)">◀</button><span>' + (d.id === 'kb' ? '⌨ ' : '🎮 ') + esc(d.name) + '</span><button onclick="FNT.ui.lobbyMove(\'' + d.id + '\',1)">▶</button></div>').join('') || '<div class="muted">' + (s ? 'Computer controlled' : '') + '</div>'; }
}
U.lobbyMove = function (id, d) { lobby.side[id] = FNT.clamp((lobby.side[id] || 0) + d, -1, 1); FNT.sfx('tick'); lobbyDraw(); };
U.kickoff = function () {
  const humans = []; if (lobby) FNT.devices().forEach(d => { const s = lobby.side[d.id] || 0; if (s) humans.push({ dev: d.id, team: s < 0 ? 0 : 1 }); });
  const su = setup, season = su.season, game = su.game; lobby = null; FNT.crowd(true); FNT.clearHits();
  FNT.startMatch({ home: FNT.team(su.home), away: FNT.team(su.away), mode: su.mode, yardKind: su.season ? null : su.yard || 'yard', quarter: su.quarter, difficulty: su.difficulty, humans, mascots: su.who === 'mascots', stadium: (b => b && Object.assign(FNT.defaultStadium(), b))(S().stadiums.find(x => x.id === su.stadium)), seasonId: season && season.id, weekLabel: season ? (season.playoffs ? 'Playoffs' : 'Week ' + (season.week + 1)) : '',
    onEnd: res => { FNT.crowd(false); if (season) FNT.recordGame(season, game, res); stack = season ? [[home], [seasons], [seasonView, [season.id]]] : [[home]]; show(boxScore, [res, su.home, su.away, su.mode]); },
    onQuit: () => { FNT.crowd(false); U.back(); } });
  $('pause').innerHTML = '<h3>Paused</h3>' + controlsTable() + '<button class="btn go" onclick="FNT.G().paused=false;FNT.view.pause(false)">Resume</button><button class="btn bad" onclick="FNT.quitMatch()">Quit game</button>';
};
function boxScore(res, hid, aid, mode) {
  const t = [FNT.team(hid), FNT.team(aid)], st = res.stats, row = (l, k, f) => '<tr><td class="num">' + (f ? f(st[0]) : st[0][k]) + '</td><th style="text-align:center">' + l + '</th><td>' + (f ? f(st[1]) : st[1][k]) + '</td></tr>';
  const top = (k, lab, fmt) => { const p = (res.players || []).filter(x => x[k] > 0).sort((a, b) => b[k] - a[k])[0]; return p ? '<tr><th>' + lab + '</th><td>' + esc(p.name) + ' <span class="muted">' + esc(t[p.team].abbr) + '</span></td><td class="num">' + fmt(p) + '</td></tr>' : ''; };
  scr().innerHTML = '<div class="bar"><h2>Final' + (res.ot ? ' (overtime)' : '') + (res.sim ? ' · simulated' : '') + '</h2><button class="btn go" onclick="FNT.ui.back()">Continue ▶</button></div><div class="card"><div class="vs">' +
    [0, 1].map(i => '<div class="side" style="--c:' + t[i].colors[0] + '">' + FNT.logoHTML(t[i], 80) + '<h3>' + esc(t[i].name) + '</h3><div class="ovr" style="font-size:64px">' + res.score[i] + '</div><div class="muted">by quarter: ' + res.byQ[i].join(' · ') + '</div></div>').join('<div class="x">' + (res.score[0] > res.score[1] ? '◀' : '▶') + '</div>') +
    '</div><div class="grid g2" style="margin-top:14px"><table>' + row('Total yards', '', s => s.pass + s.rush) + row('Passing yards', 'pass') + row('Rushing yards', 'rush') + row('Completions', '', s => s.comp + ' / ' + s.att) + row('First downs', 'first') + row('Touchdowns', 'td') + row('Turnovers', 'to') + row('Sacks', 'sacks') + (res.sim ? '' : row('Big hits', 'hits')) + (mode === 'classic' && !res.sim ? row('Penalties', 'pen') : '') + '</table>' +
    '<table>' + top('pYd', 'Passing', p => p.pCmp + '/' + p.pAtt + ', ' + p.pYd + ' yd, ' + p.pTD + ' TD') + top('rYd', 'Rushing', p => p.rAtt + ' car, ' + p.rYd + ' yd') + top('cYd', 'Receiving', p => p.rec + ' rec, ' + p.cYd + ' yd') + top('td', 'Touchdowns', p => p.td) + top('tk', 'Tackles', p => p.tk) + top('bigHit', 'Big hits', p => p.bigHit) + top('pick', 'Interceptions', p => p.pick) + '</table></div></div>';
}

/* =================== seasons =================== */
let ns = null;
function seasons() {
  const L = S().seasons;
  scr().innerHTML = bar('Season', '<button class="btn go" onclick="FNT.ui.newSeason()">+ New season</button>') + '<div class="card">' + (L.length ? '<table><tr><th>Season</th><th>Style</th><th>Teams</th><th>Where it stands</th><th></th></tr>' + L.map(s => '<tr class="click" onclick="FNT.ui.openSeason(\'' + s.id + '\')"><td><b>' + esc(s.name) + '</b></td><td>' + (s.mode === 'classic' ? 'Classic' : s.mode === 'backyard' ? 'Backyard' : 'Thunder Ball') + '</td><td>' + s.teams.length + '</td><td>' + (s.champ ? '🏆 ' + esc((FNT.team(s.champ) || {}).name || 'Champion') : s.playoffs ? 'Playoffs' : 'Week ' + (s.week + 1) + ' of ' + s.weeks.length) + '</td><td class="num"><button class="btn sm bad" onclick="event.stopPropagation();FNT.ui.delSeason(\'' + s.id + '\')">Delete</button></td></tr>').join('') + '</table>' : '<p class="muted">No seasons yet. Start one with the teams you want: the Blanchard Valley Conference, every team in the game, or your own league.</p>') + '</div>';
}
U.openSeason = id => show(seasonView, [id]);
/* ----- the season highlight reel ----- */
let rv = null;
U.openReel = id => show(reelView, [id]);
/* ---------- season stats: every player, by team, position and kind of stat ---------- */
const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0, avg = (a, b) => b ? Math.round(a / b * 10) / 10 : 0;
const STATS = {
  pass: { name: 'Passing', pos: ['QB'], sort: 'pYd', cols: [['pCmp', 'Cmp'], ['pAtt', 'Att'], ['pPct', 'Pct', r => pct(r.pCmp, r.pAtt)], ['pYd', 'Yds'], ['pAvg', 'Yds/G', r => avg(r.pYd, r.g)], ['pTD', 'TD'], ['int', 'Int']] },
  rush: { name: 'Rushing', pos: ['RB', 'QB'], sort: 'rYd', cols: [['rAtt', 'Att'], ['rYd', 'Yds'], ['rAvg', 'Avg', r => avg(r.rYd, r.rAtt)], ['rPG', 'Yds/G', r => avg(r.rYd, r.g)], ['td', 'TD scored']] },
  rec: { name: 'Receiving', pos: ['WR', 'TE', 'RB'], sort: 'cYd', cols: [['rec', 'Rec'], ['cYd', 'Yds'], ['cAvg', 'Avg', r => avg(r.cYd, r.rec)], ['cPG', 'Yds/G', r => avg(r.cYd, r.g)], ['td', 'TD scored']] },
  def: { name: 'Defense', pos: ['DL', 'LB', 'DB'], sort: 'tk', cols: [['tk', 'Tackles'], ['sk', 'Sacks'], ['pick', 'Int'], ['bigHit', 'Big hits'], ['ff', 'Forced fum']] },
  kick: { name: 'Kicking', pos: ['K'], sort: 'fgM', cols: [['fgM', 'FG made'], ['fgA', 'FG tried'], ['fgPct', 'FG %', r => pct(r.fgM, r.fgA)], ['xpM', 'XP made'], ['xpA', 'XP tried']] }
};
let sv = null;
// one row per player: everyone on a season team's roster, plus anyone with stats who has since left
function statRows(s) {
  const rows = {}, blank = (id, name, team, pos, num) => ({ id, name, team, pos, num, g: 0 });
  for (const tid of s.teams) { const t = FNT.team(tid); if (t) for (const p of t.roster) rows[p.id] = blank(p.id, p.name, tid, p.pos, p.num); }
  for (const id in s.pstats) { const x = s.pstats[id]; rows[id] = Object.assign(rows[id] || blank(id, x.name, x.team, x.pos, ''), x, rows[id] ? { name: rows[id].name, pos: rows[id].pos } : {}); }
  if (s.region) for (const id in s.pstats) { const x = s.pstats[id], t = FNT.team(x.team), p = t && t.roster.find(q => q.id === id); if (p) rows[id].num = p.num; }
  return Object.values(rows);
}
U.openStats = id => { sv = { id, team: 'all', pos: 'all', cat: 'pass', sort: 'pYd', q: '' }; show(statsView, [id]); };
U.sv = function (k, v) {
  if (k === 'cat') { sv.cat = v; sv.sort = STATS[v].sort; if (sv.pos !== 'all' && !STATS[v].pos.includes(sv.pos)) sv.pos = 'all'; }
  else if (k === 'pos') { sv.pos = v; const c = Object.keys(STATS).find(c => STATS[c].pos[0] === v) || (v === 'TE' ? 'rec' : null); if (c && v !== 'all') { sv.cat = c; sv.sort = STATS[c].sort; } }
  else if (k === 'q') { sv.q = v; const b = $('statbody'); if (b) b.innerHTML = statTable(S().seasons.find(x => x.id === sv.id)); return; }
  else sv[k] = v;
  again();
};
function statTable(s) {
  const C = STATS[sv.cat], val = (r, c) => c[2] ? c[2](r) : r[c[0]] || 0, sc = C.cols.find(c => c[0] === sv.sort) || C.cols[0], q = sv.q.trim().toLowerCase();
  let rows = statRows(s).filter(r => (sv.team === 'all' || r.team === sv.team) && (sv.pos === 'all' || r.pos === sv.pos) && (!q || r.name.toLowerCase().includes(q)));
  if (sv.team === 'all' && sv.pos === 'all' && !q) rows = rows.filter(r => C.cols.some(c => !c[2] && r[c[0]] > 0));
  rows.sort((a, b) => val(b, sc) - val(a, sc) || b.g - a.g || a.name.localeCompare(b.name));
  const total = rows.length; rows = rows.slice(0, 100);
  return '<table><tr><th>#</th><th>Player</th><th>Pos</th><th>Team</th><th class="num">G</th>' + C.cols.map(c => '<th class="num" style="cursor:pointer' + (c[0] === sc[0] ? ';color:#ffc638' : '') + '" onclick="FNT.ui.sv(\'sort\',\'' + c[0] + '\')">' + c[1] + (c[0] === sc[0] ? ' ▼' : '') + '</th>').join('') + '</tr>' +
    (rows.map((r, i) => { const t = FNT.team(r.team); return '<tr class="click" onclick="FNT.ui.openPlayerStats(\'' + s.id + '\',\'' + r.id + '\')"><td class="muted">' + (i + 1) + '</td><td>' + (r.num !== '' && r.num != null ? '<span class="muted">#' + r.num + '</span> ' : '') + '<b>' + esc(r.name) + '</b></td><td>' + esc(r.pos) + '</td><td>' + (t ? FNT.logoHTML(t, 18) + ' ' + esc(t.abbr) : '') + '</td><td class="num">' + r.g + '</td>' + C.cols.map(c => '<td class="num">' + val(r, c) + '</td>').join('') + '</tr>'; }).join('') || '<tr><td colspan="12" class="muted">No players match. Play or sim a game, or change the filters.</td></tr>') + '</table>' +
    (total > 100 ? '<p class="muted">Showing the top 100 of ' + total + '. Pick a team or a position, or type a name, to narrow it down.</p>' : '');
}
function statsView(id) {
  const s = S().seasons.find(x => x.id === id); if (!s) return U.back(); if (!sv || sv.id !== id) sv = { id, team: 'all', pos: 'all', cat: 'pass', sort: 'pYd', q: '' };
  const teams = s.teams.map(FNT.team).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  scr().innerHTML = bar(s.name + ' · Player stats') + '<div class="card"><div class="row"><label class="f">Team<select onchange="FNT.ui.sv(\'team\',this.value)">' + opt('all', 'All teams', sv.team) + teams.map(t => opt(t.id, t.name, sv.team)).join('') + '</select></label><label class="f">Position<select onchange="FNT.ui.sv(\'pos\',this.value)">' + opt('all', 'All positions', sv.pos) + FNT.POSITIONS.map(p => opt(p, p, sv.pos)).join('') + '</select></label><label class="f">Find a player<input type="text" placeholder="Type a name" value="' + esc(sv.q) + '" oninput="FNT.ui.sv(\'q\',this.value)"></label></div>' +
    '<div class="row" style="margin:10px 0">' + Object.keys(STATS).map(c => '<button class="btn sm' + (c === sv.cat ? ' go' : '') + '" onclick="FNT.ui.sv(\'cat\',\'' + c + '\')">' + STATS[c].name + '</button>').join('') + '</div><div id="statbody">' + statTable(s) + '</div><p class="muted">Click a column to sort by it. Click a player for every stat and the game log. Totals cover every game of this season, played or simmed.</p></div>';
}
U.openPlayerStats = (sid, pid) => show(playerStatsView, [sid, pid]);
function playerStatsView(sid, pid) {
  const s = S().seasons.find(x => x.id === sid); if (!s) return U.back();
  const r = statRows(s).find(x => x.id === pid); if (!r) return U.back();
  const t = FNT.team(r.team), p = t && t.roster.find(q => q.id === pid), log = (s.glog || {})[pid] || [];
  const cats = Object.keys(STATS).filter(c => STATS[c].cols.some(x => !x[2] && r[x[0]] > 0)), show2 = cats.length ? cats : Object.keys(STATS).filter(c => STATS[c].pos.includes(r.pos)).slice(0, 1);
  const val = (row, c) => c[2] ? c[2](row) : row[c[0]] || 0;
  let html = bar(r.name) + '<div class="card"><div class="row" style="align-items:center;gap:14px">' + (t ? FNT.logoHTML(t, 70) : '') + '<div><h2 style="margin:0">' + (r.num !== '' && r.num != null ? '#' + r.num + ' ' : '') + esc(r.name) + '</h2><div class="muted">' + esc(r.pos) + (t ? ' · ' + esc(t.name) + ' ' + esc(t.mascot) : '') + (p ? ' · ' + FNT.ovr(p) + ' overall' : '') + ' · ' + r.g + ' game' + (r.g === 1 ? '' : 's') + ' with a stat</div></div></div>';
  html += show2.map(c => '<h3 style="margin:14px 0 6px">' + STATS[c].name + '</h3><table><tr>' + STATS[c].cols.map(x => '<th class="num">' + x[1] + '</th>').join('') + '</tr><tr>' + STATS[c].cols.map(x => '<td class="num"><b>' + val(r, x) + '</b></td>').join('') + '</tr></table>').join('');
  const lc = []; show2.forEach(c => STATS[c].cols.forEach(x => { if (!x[2] && !lc.find(y => y[0] === x[0])) lc.push([x[0], STATS[c].name.slice(0, 4) + ' ' + x[1]]); }));
  html += '<h3 style="margin:14px 0 6px">Game log</h3>' + (log.length ? '<table><tr><th>Game</th><th>Opponent</th><th>Score</th>' + lc.map(x => '<th class="num">' + esc(x[1]) + '</th>').join('') + '</tr>' + log.map(g => { const o = FNT.team(g.o); return '<tr><td>' + esc(g.w) + '</td><td>' + (g.at ? 'at ' : 'vs ') + esc(o ? o.name : '?') + '</td><td>' + esc(g.r) + '</td>' + lc.map(x => '<td class="num">' + (g[x[0]] || 0) + '</td>').join('') + '</tr>'; }).join('') + '</table>' : '<p class="muted">No game lines yet.</p>') +
    (r.g > log.length ? '<p class="muted">' + (r.g - log.length) + ' earlier game' + (r.g - log.length === 1 ? ' was' : 's were') + ' played before game logs were kept. Those games are in the totals above but have no line of their own.</p>' : '') + '</div>';
  scr().innerHTML = html;
}
function reelView(id) {
  const s = S().seasons.find(x => x.id === id); if (!s) return U.back();
  scr().innerHTML = bar(s.name + ' · Highlight Reel') + '<div class="card" id="reelbox"><p class="muted">Loading the clips…</p></div>';
  if (!FNT.reel.ok()) { $('reelbox').innerHTML = '<p>This browser cannot record video, so there is no highlight reel here. Chrome (and Chromebooks) can.</p>'; return; }
  FNT.reel.list(id).then(clips => {
    const box = $('reelbox'); if (!box) return; clips.sort((a, b) => a.at - b.at); if (rv) rv.urls.forEach(u => URL.revokeObjectURL(u));
    rv = { id, clips, i: 0, urls: clips.map(c => URL.createObjectURL(c.blob)), on: clips.map(() => true), who: 'all', music: true, title: s.name + (s.champ ? ' · ' + ((FNT.team(s.champ) || {}).name || '') + ' are champions' : '') };
    if (!clips.length) { box.innerHTML = '<h3>No highlights yet</h3><p class="muted">Clips are recorded when any player makes a big play (a touchdown, a long gain, an interception, a sack or a big hit) in a season game that you play yourself. Simulated games have no video. Then pick one player here to make a reel of just his plays.</p>'; return; }
    reelDraw();
  });
}
const reelKey = c => c.meta.pid || c.meta.name;
function reelDraw() {
  const box = $('reelbox'), s = S().seasons.find(x => x.id === rv.id); if (!box || !s) return;
  const clips = rv.clips, stars = []; clips.forEach(c => { if (!stars.find(x => reelKey(x) === reelKey(c))) stars.push(c); });
  const n = rv.on.filter(Boolean).length;
  box.innerHTML = '<div class="row" style="align-items:flex-start;gap:16px;flex-wrap:wrap"><div style="flex:2;min-width:320px"><video id="reelv" controls playsinline style="width:100%;border-radius:10px;background:#000"></video>' +
    '<div class="row" style="margin-top:10px;align-items:flex-end"><label class="f">Whose reel<select onchange="FNT.ui.reel(\'who\',this.value)">' + opt('all', 'Everyone', rv.who) + stars.map(c => opt(reelKey(c), '#' + c.meta.num + ' ' + c.meta.name + ' only', rv.who)).join('') + '</select></label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox"' + (rv.music ? ' checked' : '') + ' onchange="FNT.ui.reel(\'music\',this.checked)"> Music on the video</label></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn go" onclick="FNT.ui.reel(\'all\')">▶ Play the picked clips</button><button class="btn" onclick="FNT.ui.reel(\'save\')">⬇ Download as ' + (FNT.reel.mp4() ? 'an MP4' : 'a') + ' video</button><button class="btn sm bad" onclick="FNT.ui.reel(\'clear\')">Delete all clips</button></div><p class="muted" id="reelmsg" style="margin-top:8px">' + n + ' of ' + clips.length + (clips.length === 1 ? ' clip' : ' clips') + ' picked. The video opens with the school logo' + (FNT.reel.mp4() ? '' : '. This browser cannot record MP4, so the file will be a WebM') + '.</p></div>' +
    '<div style="flex:1;min-width:260px"><h3 style="margin-bottom:6px">The stars</h3>' + FNT.reel.cardLines(clips, s).map(l => '<div class="muted" style="margin-bottom:4px">' + esc(l) + '</div>').join('') + '<h3 style="margin:12px 0 6px">Pick the clips</h3><div class="row" style="margin-bottom:6px"><button class="btn sm" onclick="FNT.ui.reel(\'pick\',1)">All</button><button class="btn sm" onclick="FNT.ui.reel(\'pick\',0)">None</button></div><div style="max-height:320px;overflow:auto">' +
    clips.map((c, i) => '<div style="display:flex;gap:6px;align-items:center;margin-bottom:4px"><input type="checkbox" style="width:20px;height:20px"' + (rv.on[i] ? ' checked' : '') + ' onchange="FNT.ui.reel(\'tog\',' + i + ')"><button class="btn sm" style="flex:1;text-align:left" onclick="FNT.ui.reel(\'one\',' + i + ')">#' + c.meta.num + ' ' + esc(c.meta.name) + ': ' + esc(c.meta.what) + '</button></div>').join('') + '</div></div></div>';
  const v = $('reelv'), next = from => { for (let i = from; i < clips.length; i++) if (rv.on[i]) return i; return -1; };
  v.onended = () => { const k = rv && rv.all ? next(rv.i + 1) : -1; if (k >= 0) { rv.i = k; v.src = rv.urls[k]; v.play(); } else if (rv) rv.all = false; };
  v.src = rv.urls[Math.max(0, next(0))];
}
U.reel = function (what, i) {
  const v = $('reelv'), msg = $('reelmsg'); if (!rv || !v) return;
  if (rv.busy && what !== 'one' && what !== 'all') return;
  const picked = () => rv.clips.filter((c, k) => rv.on[k]);
  if (what === 'one') { rv.all = false; rv.i = i; v.src = rv.urls[i]; v.play(); }
  else if (what === 'all') { const k = rv.on.indexOf(true); if (k < 0) return FNT.toast('Pick at least one clip.'); rv.all = true; rv.i = k; v.src = rv.urls[k]; v.play(); }
  else if (what === 'tog') { rv.on[i] = !rv.on[i]; rv.file = null; reelDraw(); }
  else if (what === 'pick') { rv.on = rv.clips.map(c => !!i && (rv.who === 'all' || reelKey(c) === rv.who)); rv.file = null; reelDraw(); }
  else if (what === 'who') { rv.who = i; rv.on = rv.clips.map(c => i === 'all' || reelKey(c) === i); rv.file = null; reelDraw(); }
  else if (what === 'music') { rv.music = !!i; rv.file = null; }
  else if (what === 'clear') { if (!confirm('Delete every clip for this season?')) return; FNT.reel.clear(rv.id).then(again); }
  else if (what === 'save') {
    const list = picked(); if (!list.length) return FNT.toast('Pick at least one clip.');
    const s = S().seasons.find(x => x.id === rv.id), keys = [...new Set(list.map(reelKey))], solo = keys.length === 1 ? list[0].meta : null;
    // the opening shows one school's logo: the player's school, or the school with the most clips
    const count = {}; list.forEach(c => { const k = c.meta.tid || c.meta.team; count[k] = (count[k] || 0) + 1; });
    const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0], team = FNT.team(top) || S().teams.find(t => t.name === top), src = team && FNT.logoSrc(team);
    const name = ((solo ? solo.name + ' ' : '') + (rv.title.split(' · ')[0] || 'season')).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-highlights';
    const give = blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + (/mp4/.test(blob.type) ? '.mp4' : '.webm'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    if (rv.file) return give(rv.file);
    rv.busy = true; v.pause(); msg.textContent = 'Making your video. Keep this screen open: it takes about as long as the reel itself…';
    const o = { title: solo ? s.name : rv.title, lines: FNT.reel.cardLines(list, s), school: team ? team.name + ' ' + team.mascot : '', big: solo ? '#' + solo.num + ' ' + solo.name.toUpperCase() : '', color: team ? team.colors[0] : '', music: rv.music, logo: null };
    const go = () => FNT.reel.build(list, o, (k, n) => { const m = $('reelmsg'); if (m) m.textContent = 'Making your video: clip ' + k + ' of ' + n + '. Keep this screen open…'; })
      .then(blob => { rv.busy = false; rv.file = blob; const m = $('reelmsg'); if (m) m.textContent = 'Your ' + (/mp4/.test(blob.type) ? 'MP4' : 'WebM') + ' video is ready and is in your Downloads folder (' + (blob.size / 1048576).toFixed(1) + ' MB). Press Download again for another copy.'; give(blob); }, () => { rv.busy = false; const m = $('reelmsg'); if (m) m.textContent = 'The video could not be made in this browser.'; });
    if (src) { const im = new Image(); im.onload = () => { o.logo = im; go(); }; im.onerror = go; im.src = src; } else go();
  }
};

U.delSeason = id => { if (!confirm('Delete this season?')) return; if (FNT.reel) FNT.reel.clear(id); S().seasons = S().seasons.filter(s => s.id !== id); FNT.store(); again(); };
U.newSeason = function () { const bvc = S().teams.filter(t => /blanchard/i.test(t.conf)); ns = { name: 'BVC Season', mode: S().settings.mode, quarter: S().settings.quarter, ids: new Set((bvc.length > 1 ? bvc : S().teams).map(t => t.id)), playoffs: 212, weeks: 0 }; show(newSeasonScreen, []); };
function newSeasonScreen() {
  const confs = [...new Set(S().teams.map(t => t.conf))];
  scr().innerHTML = bar('New Season') + '<div class="card"><div class="row"><label class="f">Season name<input type="text" value="' + esc(ns.name) + '" oninput="FNT.ui.ns(\'name\',this.value)"></label><label class="f">Game style<select onchange="FNT.ui.ns(\'mode\',this.value)">' + MODES.map(m => opt(m[0], m[1], ns.mode)).join('') + '</select></label><label class="f">Playoffs<select onchange="FNT.ui.ns(\'playoffs\',this.value)">' + opt(212, FNT.REGION.short + ' playoffs: Hardin Northern\'s region', ns.playoffs) + opt(108, 'State playoffs: top 8', ns.playoffs) + opt(116, 'State playoffs: top 16', ns.playoffs) + opt(4, 'League playoffs: top 4', ns.playoffs) + opt(2, 'Top 2: title game', ns.playoffs) + opt(0, 'None: best record wins', ns.playoffs) + '</select></label><label class="f">Regular season<select onchange="FNT.ui.ns(\'weeks\',this.value)">' + opt(0, 'Play every team once', ns.weeks) + opt(10, '10 games', ns.weeks) + opt(7, '7 games', ns.weeks) + opt(5, '5 games', ns.weeks) + '</select></label></div>' +
    '<h3 style="margin:14px 0 6px">Teams in the league (' + ns.ids.size + ')</h3><div class="row" style="margin-bottom:8px"><button class="btn sm" onclick="FNT.ui.ns(\'all\')">All teams</button><button class="btn sm" onclick="FNT.ui.ns(\'none\')">None</button><button class="btn sm" onclick="FNT.ui.ns(\'region\')">' + esc(FNT.REGION.name) + '</button>' + confs.map(c => '<button class="btn sm" onclick="FNT.ui.ns(\'conf\',\'' + esc(c).replace(/'/g, '') + '\')">' + esc(c) + '</button>').join('') + '</div>' +
    '<div class="tgrid">' + S().teams.map(t => teamCard(t, "FNT.ui.ns('tog','" + t.id + "')", ns.ids.has(t.id))).join('') + '</div><p class="muted">The regular season comes first, then the playoffs. ' + esc(FNT.REGION.short) + ' playoffs bring in every school in Hardin Northern\'s region, in your league or not: the best 12 records get in, the top four sit out the first round, and it ends with the Regional Final. State playoffs seed the best records and run through regionals and the state semifinals to the State Championship.</p><div class="row"><button class="btn go" onclick="FNT.ui.ns(\'make\')">Start the season ▶</button></div></div>';
}
U.ns = function (k, v) {
  if (k === 'name') { ns.name = v; return; } if (k === 'mode') ns.mode = v; else if (k === 'playoffs') ns.playoffs = +v; else if (k === 'weeks') ns.weeks = +v;
  else if (k === 'all') ns.ids = new Set(S().teams.map(t => t.id)); else if (k === 'none') ns.ids = new Set();
  else if (k === 'region') { ns.ids = new Set(FNT.REGION.ids.filter(i => FNT.team(i))); if (!ns.weeks) ns.weeks = 10; ns.playoffs = 212; if (ns.name === 'BVC Season') ns.name = FNT.REGION.short + ' Season'; }
  else if (k === 'conf') ns.ids = new Set(S().teams.filter(t => t.conf.replace(/'/g, '') === v).map(t => t.id));
  else if (k === 'tog') { ns.ids.has(v) ? ns.ids.delete(v) : ns.ids.add(v); }
  else if (k === 'make') { if (ns.ids.size < 2) return FNT.toast('Pick at least two teams.'); const s = FNT.newSeason(ns.name || 'Season', S().teams.filter(t => ns.ids.has(t.id)).map(t => t.id), { mode: ns.mode, quarter: ns.quarter, playoffs: ns.playoffs > 100 ? ns.playoffs - 100 : ns.playoffs, state: ns.playoffs > 100 && ns.playoffs < 200, region: ns.playoffs === 212, weeks: ns.weeks || 0 }); S().seasons.unshift(s); FNT.store(); stack.pop(); show(seasonView, [s.id]); return; }
  again();
};
function seasonView(id) {
  const s = S().seasons.find(x => x.id === id); if (!s) return U.back();
  const st = FNT.standings(s), nm = i => { const t = FNT.team(i); return t ? FNT.logoHTML(t, 22) + ' ' + esc(t.name) : '<i>(deleted team)</i>'; }, games = FNT.seasonGames(s);
  const gi = g => s.playoffs ? 'p' + s.playoffs[s.playoffs.length - 1].indexOf(g) : 'w' + s.weeks[s.week].indexOf(g);
  const gameRow = g => '<tr><td>' + nm(g.a) + '</td><td class="num"><b>' + (g.score ? g.score[1] : '') + '</b></td><td style="text-align:center" class="muted">at</td><td>' + nm(g.h) + '</td><td class="num"><b>' + (g.score ? g.score[0] : '') + '</b></td><td class="num">' + (g.score ? '<span class="muted">Final' + (g.ot ? ' (OT)' : '') + '</span>' : '<button class="btn sm go" onclick="FNT.ui.sg(\'' + id + '\',\'play\',\'' + gi(g) + '\')">Play</button> <button class="btn sm" onclick="FNT.ui.sg(\'' + id + '\',\'sim\',\'' + gi(g) + '\')">Sim</button>') + '</td></tr>';
  const lead = (k, lab) => { const p = Object.values(s.pstats).filter(x => x[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, 3); return p.length ? '<tr><th colspan="3">' + lab + '</th></tr>' + p.map(x => '<tr><td>' + esc(x.name) + '</td><td class="muted">' + esc((FNT.team(x.team) || {}).abbr || '') + '</td><td class="num">' + x[k] + '</td></tr>').join('') : ''; };
  let html = bar(s.name, '<button class="btn sm" onclick="FNT.ui.openStats(\'' + id + '\')">📊 Player stats</button><button class="btn sm' + (s.champ ? ' go' : '') + '" onclick="FNT.ui.openReel(\'' + id + '\')">🎬 Highlight reel</button>' + (s.champ ? '' : '<button class="btn sm" onclick="FNT.ui.sg(\'' + id + '\',\'week\')">Sim ' + (s.playoffs ? 'this round' : 'this week') + '</button><button class="btn sm" onclick="FNT.ui.sg(\'' + id + '\',\'all\')">Sim the rest</button>'));
  if (s.champ) { const c = FNT.team(s.champ); html += '<div class="card champ" style="text-align:center;margin-bottom:12px"><div class="ovr" style="font-size:54px">🏆 ' + (s.region ? FNT.REGION.short + ' Champions' : s.state ? 'State Champions' : 'Champions') + '</div>' + (c ? FNT.logoHTML(c, 110) + '<h2>' + esc(c.name) + ' ' + esc(c.mascot) + '</h2>' : '') + '</div>'; }
  html += '<div class="grid g2"><div class="card"><h3>' + (s.champ ? 'Final games' : s.playoffs ? FNT.roundName(s, games) : 'Week ' + (s.week + 1) + ' of ' + s.weeks.length) + '</h3><table>' + (s.champ ? (s.playoffs || [s.weeks[s.weeks.length - 1]]).slice(-1)[0] : games).map(gameRow).join('') + '</table>' +
    (s.playoffs ? s.playoffs.slice(0, s.champ ? -1 : -1).reverse().map(rd => '<h3 style="margin-top:12px">' + FNT.roundName(s, rd) + '</h3><table>' + rd.map(gameRow).join('') + '</table>').join('') : '') + '</div>' +
    '<div class="card"><h3>Standings</h3><table><tr><th>#</th><th>Team</th><th class="num">W</th><th class="num">L</th><th class="num">PF</th><th class="num">PA</th></tr>' + st.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + nm(r.id) + '</td><td class="num">' + r.w + '</td><td class="num">' + r.l + '</td><td class="num">' + r.pf + '</td><td class="num">' + r.pa + '</td></tr>').join('') + '</table></div>' +
    (s.region ? '<div class="card"><h3>' + esc(FNT.REGION.name) + '</h3>' + (s.regionTable ? '<table><tr><th>Seed</th><th>Team</th><th class="num">W</th><th class="num">L</th><th></th></tr>' + s.regionTable.map((r, i) => '<tr' + (i >= FNT.REGION.spots ? ' class="muted"' : '') + '><td>' + (i + 1) + '</td><td>' + nm(r.id) + '</td><td class="num">' + r.w + '</td><td class="num">' + r.l + '</td><td class="muted">' + (i < 4 && s.byes ? 'first-round bye' : i < FNT.REGION.spots ? 'in' : 'out') + '</td></tr>').join('') + '</table>' : '<p class="muted">When the regular season ends, every school in the region is ranked by record and the best ' + FNT.REGION.spots + ' make the playoffs. Schools outside this league get a season simmed for them. In this league: ' + (FNT.REGION.ids.filter(i => s.teams.includes(i)).map(i => esc((FNT.team(i) || {}).name || '')).join(', ') || 'none') + '.</p>') + '</div>' : '') +
    '<div class="card"><h3>Season leaders</h3><table>' + '<tr><td colspan="3"><button class="btn sm" onclick="FNT.ui.openStats(\'' + id + '\')">📊 Every player\'s stats</button></td></tr>' + (lead('pYd', 'Passing yards') + lead('rYd', 'Rushing yards') + lead('cYd', 'Receiving yards') + lead('td', 'Touchdowns') + lead('tk', 'Tackles') + lead('pick', 'Interceptions') || '<tr><td class="muted">Play or sim a game to see the leaders.</td></tr>') + '</table></div>' +
    '<div class="card"><h3>Schedule</h3><table>' + s.weeks.map((w, i) => '<tr><th>Wk ' + (i + 1) + '</th><td class="muted">' + w.map(g => esc((FNT.team(g.a) || {}).abbr || '?') + (g.score ? ' ' + g.score[1] : '') + ' @ ' + esc((FNT.team(g.h) || {}).abbr || '?') + (g.score ? ' ' + g.score[0] : '')).join(' &nbsp;·&nbsp; ') + '</td></tr>').join('') + '</table></div></div>';
  scr().innerHTML = html;
}
U.sg = function (id, what, key) {
  const s = S().seasons.find(x => x.id === id); if (!s) return; const games = FNT.seasonGames(s), g = key ? games[+key.slice(1)] : null;
  if (what === 'play' && g) return show(play, [{ season: s, game: g }]);
  if (what === 'sim' && g) FNT.simSeasonGame(s, g);
  if (what === 'week') games.slice().forEach(x => { if (!x.score) FNT.simSeasonGame(s, x); });
  if (what === 'all') { let n = 0; while (!s.champ && n++ < 500) FNT.seasonGames(s).slice().forEach(x => { if (!x.score) FNT.simSeasonGame(s, x); }); }
  FNT.store(); again();
};

/* =================== teams =================== */
function teams() {
  const by = {}; S().teams.forEach(t => (by[t.conf] = by[t.conf] || []).push(t));
  scr().innerHTML = bar('Teams & Players', '<button class="btn go" onclick="FNT.ui.newPlayer()">★ Create a player</button> <button class="btn go" onclick="FNT.ui.newTeam()">+ New team</button>') + Object.keys(by).sort().map(c => '<div class="card" style="margin-bottom:12px"><h3 style="margin-bottom:8px">' + esc(c) + '</h3><div class="tgrid">' + by[c].map(t => teamCard(t, "FNT.ui.editTeam('" + t.id + "')")).join('') + '</div></div>').join('');
}
// create a player from the Teams screen: choose the team he joins, then build him
U.newPlayer = function () { show(pickTeam); };
function pickTeam() { scr().innerHTML = bar('Create a Player') + '<div class="card"><h3 style="margin-bottom:8px">Which team does he play for?</h3><div class="tgrid">' + S().teams.map(t => teamCard(t, "FNT.ui.newPlayerOn('" + t.id + "')")).join('') + '</div></div>'; }
U.newPlayerOn = function (id) { stack.pop(); U.editTeam(id, 'roster'); U.padd(); };
U.newTeam = function () { const t = FNT.blankTeam(); S().teams.push(t); FNT.store(); U.editTeam(t.id); };
U.editTeam = function (id, tab) { edit = { id, tab: tab || 'info', kit: 'home', player: null }; show(teamEdit, [id]); };
U.tab = function (t) { edit.tab = t; edit.player = null; again(); };
const TABS = [['info', 'Name, Colors & Logo'], ['uni', 'Uniforms & Helmet'], ['roster', 'Roster'], ['coach', 'Coaching Staff'], ['stad', 'Stadium'], ['book', 'Playbook']];
const col = (label, path, val) => '<label class="f">' + label + '<input type="color" value="' + esc(val) + '" oninput="FNT.ui.tset(\'' + path + '\',this.value,1)" onchange="FNT.ui.tset(\'' + path + '\',this.value)"></label>';
function teamEdit(id) {
  const t = FNT.team(id); if (!t) return U.back();
  let html = bar(t.name + ' ' + t.mascot) + '<div class="tabs">' + TABS.map(x => '<button class="btn sm' + (edit.tab === x[0] ? ' on' : '') + '" onclick="FNT.ui.tab(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>';
  if (edit.tab === 'info') {
    const confs = [...new Set(S().teams.map(x => x.conf))];
    html += '<div class="grid g2"><div class="card"><div class="row"><label class="f">School or team name<input type="text" value="' + esc(t.name) + '" onchange="FNT.ui.tset(\'name\',this.value)"></label><label class="f">Mascot<input type="text" value="' + esc(t.mascot) + '" onchange="FNT.ui.tset(\'mascot\',this.value)"></label></div>' +
      '<div class="row" style="margin-top:10px"><label class="f" style="max-width:110px">Short name<input type="text" maxlength="4" value="' + esc(t.abbr) + '" onchange="FNT.ui.tset(\'abbr\',this.value.toUpperCase())"></label><label class="f">Town<input type="text" value="' + esc(t.town || '') + '" onchange="FNT.ui.tset(\'town\',this.value)"></label><label class="f">League / conference<input type="text" list="confs" value="' + esc(t.conf) + '" onchange="FNT.ui.tset(\'conf\',this.value||\'Independent\')"><datalist id="confs">' + confs.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist></label></div>' +
      '<div class="row" style="margin-top:10px">' + col('Main color', 'colors.0', t.colors[0]) + col('Second color', 'colors.1', t.colors[1]) + col('Third color', 'colors.2', t.colors[2] || '#ffffff') + '<button class="btn sm" onclick="FNT.ui.tact(\'recolor\')">Rebuild uniforms from these colors</button></div>' +
      '<div class="row" style="margin-top:16px">' + (t.builtin ? '<button class="btn sm" onclick="FNT.ui.tact(\'reset\')">Reset this school to how it came</button>' : '') + '<button class="btn sm" onclick="FNT.ui.tact(\'copy\')">Make a copy</button><button class="btn sm bad" onclick="FNT.ui.tact(\'delete\')">Delete team</button></div></div>' +
      '<div class="card" style="text-align:center"><h3>Team logo</h3><div style="margin:12px 0">' + FNT.logoHTML(t, 170) + '</div><p class="muted">The logo shows on the helmet, at midfield and on the scoreboard. PNG pictures with a see-through background look best.</p><div class="row" style="justify-content:center"><label class="btn sm go">Upload a logo picture<input type="file" accept="image/*" style="display:none" onchange="FNT.ui.logo(this)"></label>' + (t.logo ? '<button class="btn sm" onclick="FNT.ui.tact(\'nologo\')">Remove my upload</button>' : '') + '</div></div>' +
      '<div class="card" style="text-align:center"><h3>Mascot</h3><canvas id="mprev" class="prev" style="height:260px;margin:10px 0"></canvas><label class="f" style="max-width:260px;margin:0 auto">Costume<select onchange="FNT.ui.tset(\'mascotType\',this.value)">' + FNT.MASCOT_TYPES.map(m => opt(m[0], m[1], FNT.mascotType(t))).join('') + '</select></label><p class="muted">The mascot dances on the sideline, and takes the field in Mascot Mash.</p></div></div>';
  } else if (edit.tab === 'uni') {
    const k = edit.kit, u = t.uniform[k], h = t.uniform.helmet;
    html += '<div class="grid g2"><div class="card"><canvas id="prev" class="prev"></canvas><div class="row" style="margin-top:8px;justify-content:center">' + seg2('kit', [['home', 'Home uniform'], ['away', 'Away uniform']], k) + seg2('zoom', [['', 'Whole player'], ['1', 'Helmet close-up']], edit.zoom || '') + '</div><p class="muted" style="text-align:center">Drag the player to turn him.</p></div>' +
      '<div class="card"><h3>' + (k === 'home' ? 'Home' : 'Away') + ' uniform</h3><div class="row" style="margin:8px 0 16px">' + col('Jersey', 'uniform.' + k + '.jersey', u.jersey) + col('Numbers', 'uniform.' + k + '.number', u.number) + col('Pants', 'uniform.' + k + '.pants', u.pants) + col('Pant stripe', 'uniform.' + k + '.pantStripe', u.pantStripe) + col('Socks', 'uniform.' + k + '.sock', u.sock) + col('Cleats', 'uniform.' + k + '.shoe', u.shoe || '#111111') + col('T-shirt', 'uniform.' + k + '.undershirt', u.undershirt || '#ffffff') + '</div>' +
      '<h3>Helmet designer</h3><div class="row" style="margin-top:8px">' + col('Shell', 'uniform.helmet.shell', h.shell) + col('Facemask', 'uniform.helmet.facemask', h.facemask) + col('Stripe', 'uniform.helmet.stripeColor', h.stripeColor || '#ffffff') + '<label class="chk"><input type="checkbox"' + (h.stripe ? ' checked' : '') + ' onchange="FNT.ui.tset(\'uniform.helmet.stripe\',this.checked)">Center stripe</label></div>' +
      '<div class="row" style="margin-top:10px"><label class="f">On the sides of the helmet<select onchange="FNT.ui.tset(\'uniform.helmet.decal\',this.value)">' + opt('logo', 'Team logo', h.decal) + opt('number', "The player's number", h.decal) + opt('none', 'Nothing (plain shell)', h.decal) + '</select></label><label class="f">Decal size<input type="range" min="0.6" max="1.5" step="0.05" value="' + (h.decalSize || 1) + '" oninput="FNT.ui.tset(\'uniform.helmet.decalSize\',+this.value,1)" onchange="FNT.ui.tset(\'uniform.helmet.decalSize\',+this.value)"></label></div>' +
      '<p class="muted">Numbers on the helmet use the stripe color. Each player can also get his own facemask color, visor and pads on the Roster tab.</p></div></div>';
  } else if (edit.tab === 'roster') {
    if (edit.player) html += playerEdit(t, t.roster.find(p => p.id === edit.player));
    else html += '<div class="card"><div class="row" style="margin-bottom:10px"><button class="btn sm go" onclick="FNT.ui.padd()">+ Create a player</button><span class="muted">' + t.roster.length + ' players. Click a player to change his name, number, stats, pads and look. The best players at each spot start.</span></div><table><tr><th>#</th><th>Name</th><th>Pos</th><th class="num">OVR</th>' + FNT.STATS.map(s => '<th class="num" title="' + s[1] + '">' + s[0].toUpperCase() + '</th>').join('') + '</tr>' +
      t.roster.slice().sort((a, b) => FNT.POSITIONS.indexOf(a.pos) - FNT.POSITIONS.indexOf(b.pos) || FNT.ovr(b) - FNT.ovr(a)).map(p => '<tr class="click" onclick="FNT.ui.pedit(\'' + p.id + '\')"><td>' + p.num + '</td><td><b>' + esc(p.name) + '</b></td><td>' + p.pos + '</td><td class="num"><b style="color:#ffd23a">' + FNT.ovr(p) + '</b></td>' + FNT.STATS.map(s => '<td class="num">' + p.stats[s[0]] + '</td>').join('') + '</tr>').join('') + '</table></div>';
  } else if (edit.tab === 'coach') {
    html += '<div class="card"><p class="muted">The staff shapes how the computer runs this team: the head coach decides when to go for it on fourth down, the offensive coordinator picks run or pass, and the defensive coordinator decides how often to blitz. Better coaches also lift the team in simulated games. They stand on the sideline during games.</p><table><tr><th>Job</th><th>Name</th><th>Rating</th><th>Run ◀ ▶ Pass</th><th>Careful ◀ ▶ Bold</th><th></th></tr>' +
      t.coaches.map((c, i) => '<tr><td><select class="in" onchange="FNT.ui.cset(' + i + ',\'role\',this.value)">' + FNT.COACH_ROLES.map(r => opt(r, r, c.role)).join('') + '</select></td><td><input class="in" type="text" value="' + esc(c.name) + '" onchange="FNT.ui.cset(' + i + ',\'name\',this.value)"></td>' + ['rating', 'pass', 'aggr'].map(k => '<td><input type="range" min="' + (k === 'rating' ? 40 : 0) + '" max="' + (k === 'rating' ? 99 : 100) + '" value="' + c[k] + '" onchange="FNT.ui.cset(' + i + ',\'' + k + '\',+this.value)"> <span class="muted">' + c[k] + '</span></td>').join('') + '<td><button class="btn sm bad" onclick="FNT.ui.cset(' + i + ',\'del\')">Remove</button></td></tr>').join('') + '</table><div class="row" style="margin-top:10px"><button class="btn sm go" onclick="FNT.ui.cset(-1,\'add\')">+ Add a coach</button></div></div>';
  } else if (edit.tab === 'stad') {
    if (!t.stadium) t.stadium = FNT.defaultStadium(t.name + ' Field');
    stEdit = { obj: t.stadium, team: t }; FNT.view.showStadium(FNT.stadiumOf(t), t);
    const built = S().stadiums;
    html += '<div class="card">' + stadiumForm(t.stadium, t) + (built.length ? '<div class="row" style="margin-top:12px"><label class="f">Copy one of your built stadiums<select onchange="FNT.ui.sact(\'copy\',this.value)"><option value="">Choose...</option>' + built.map(b => opt(b.id, b.name, '')).join('') + '</select></label></div>' : '') + '</div>';
  } else if (edit.tab === 'book') {
    const sz = edit.bsize || 7, sd = edit.bside || 'off', off = (t.book && t.book[sd]) || [], list = FNT.allPlays(sd, sz).filter(p => !p.team || p.team === t.id);
    html += '<div class="card"><div class="row" style="margin-bottom:10px">' + seg2('bsize', [[7, 'Thunder Ball (7)'], [11, 'Classic (11)']], sz) + seg2('bside', [['off', 'Offense'], ['def', 'Defense']], sd) + '<button class="btn sm" onclick="FNT.ui.go(\'plays\')">Draw new plays ▶</button></div><p class="muted">Click a play to put it in or take it out of this team\'s playbook. Faded plays are out. Plays you draw yourself show up here too.</p><div class="plist">' +
      list.map(p => '<button class="pitem' + (off.includes(p.id) ? ' off' : '') + '" onclick="FNT.ui.btog(\'' + p.id + '\')"><canvas width="170" height="110" data-p="' + p.id + '"></canvas><b>' + esc(p.name) + (p.custom ? ' ★' : '') + '</b></button>').join('') + '</div></div>';
  }
  scr().innerHTML = html;
  document.querySelectorAll('canvas[data-p]').forEach(c => { const p = FNT.BUILTIN_PLAYS.concat(S().plays).find(x => x.id === c.dataset.p); if (p) FNT.drawPlay(c, p); });
  if ($('mprev')) { FNT.previewBusy = false; FNT.view.preview.show($('mprev'), t, null, null, false, 'mascot'); }
  const pv = $('prev'); if (pv) { FNT.previewBusy = true; const p = edit.player ? t.roster.find(x => x.id === edit.player) : t.roster.find(x => x.pos === 'QB') || t.roster[0]; FNT.view.preview.show(pv, t, p, edit.kit, !!edit.zoom); }
}
const seg2 = (name, opts, cur) => '<span class="seg">' + opts.map(o => '<button class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" onclick="FNT.ui.eset(\'' + name + '\',\'' + o[0] + '\')">' + esc(o[1]) + '</button>').join('') + '</span>';
U.eset = function (k, v) { edit[k] = k === 'bsize' ? +v : v; again(); };
function refreshPrev() { const t = FNT.team(edit.id), pv = $('prev'), mp = $('mprev'); if (t && mp) return FNT.view.preview.show(mp, t, null, null, false, 'mascot'); if (t && pv) FNT.view.preview.show(pv, t, edit.player ? t.roster.find(x => x.id === edit.player) : t.roster.find(x => x.pos === 'QB') || t.roster[0], edit.kit, !!edit.zoom); }
U.tset = function (path, v, live) {
  const t = FNT.team(edit.id), ks = path.split('.'); let o = t; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v;
  if (live) return refreshPrev(); FNT.store(); if (path.startsWith('uniform') && !/decal$|stripe$/.test(path)) refreshPrev(); else again();
};
U.tact = function (a) {
  const t = FNT.team(edit.id);
  if (a === 'recolor') { t.uniform = FNT.defaultUniform(t.colors); FNT.toast('Uniforms rebuilt from the team colors.'); }
  if (a === 'nologo') t.logo = null;
  if (a === 'reset') { if (!confirm('Put ' + t.name + ' back to how it came? Your changes to this team will be lost.')) return; FNT.resetTeam(t.id); }
  if (a === 'copy') { const c = JSON.parse(JSON.stringify(t)); c.id = FNT.uid(); c.name += ' 2'; c.builtin = false; c.roster.forEach(p => p.id = FNT.uid() + Math.floor(Math.random() * 1e5)); S().teams.push(c); FNT.store(); return U.editTeam(c.id); }
  if (a === 'delete') { if (S().teams.length <= 2) return FNT.toast('The game needs at least two teams.'); if (!confirm('Delete ' + t.name + '?')) return; S().teams = S().teams.filter(x => x !== t); if (t.builtin) (S().removed = S().removed || []).push(t.id); FNT.store(); return U.back(); }
  FNT.store(); again();
};
U.logo = function (inp) { const f = inp.files[0]; if (!f) return; FNT.readLogo(f, url => { if (!url) return FNT.toast('That picture could not be read.'); FNT.team(edit.id).logo = url; FNT.store(); again(); }); };
U.cset = function (i, k, v) {
  const t = FNT.team(edit.id);
  if (k === 'add') t.coaches.push({ role: 'Assistant Coach', name: 'Coach', rating: 60, pass: 50, aggr: 50 }); else if (k === 'del') t.coaches.splice(i, 1); else t.coaches[i][k] = v;
  FNT.store(); again();
};
U.btog = function (pid) { const t = FNT.team(edit.id), sd = edit.bside || 'off'; t.book = t.book || { off: [], def: [] }; const l = t.book[sd] = t.book[sd] || [], i = l.indexOf(pid); if (i >= 0) l.splice(i, 1); else l.push(pid); FNT.store(); again(); };

/* ----- one player ----- */
function playerEdit(t, p) {
  if (!p) { edit.player = null; return ''; } const a = p.acc = p.acc || {};
  const chk = (k, label) => '<label class="chk"><input type="checkbox"' + (a[k] ? ' checked' : '') + ' onchange="FNT.ui.pset(\'acc.' + k + '\',this.checked)">' + label + '</label>';
  return '<div class="grid g2"><div class="card"><canvas id="prev" class="prev"></canvas><div class="row" style="margin-top:8px;justify-content:center">' + seg2('kit', [['home', 'Home'], ['away', 'Away']], edit.kit) + seg2('zoom', [['', 'Whole player'], ['1', 'Helmet']], edit.zoom || '') + '</div>' +
    '<h3 style="margin-top:14px">Gear</h3><div>' + chk('neckRoll', 'Neck roll') + chk('ribPads', 'Rib pads') + chk('visor', 'Visor') + chk('towel', 'Towel') + chk('bands', 'Wristbands') + '</div>' +
    '<div class="row" style="margin-top:8px"><label class="f">Under the jersey<select onchange="FNT.ui.pset(\'acc.shirt\',this.value)">' + opt('tee', 'T-shirt with sleeves', a.shirt) + opt('band', 'T-shirt, no sleeves showing', a.shirt) + opt('none', 'No shirt', a.shirt) + '</select></label><label class="f">Skin tone<select onchange="FNT.ui.pset(\'skin\',+this.value)">' + FNT.SKINS.map((c, i) => opt(i, 'Tone ' + (i + 1), p.skin)).join('') + '</select></label><label class="f">Body size<select onchange="FNT.ui.pset(\'size\',+this.value)">' + opt(.92, 'Small', p.size || 1) + opt(1, 'Regular', p.size || 1) + opt(1.08, 'Big', p.size || 1) + opt(1.16, 'Huge', p.size || 1) + '</select></label></div>' +
    '<div class="row" style="margin-top:8px"><label class="chk"><input type="checkbox"' + (a.mask ? ' checked' : '') + ' onchange="FNT.ui.pset(\'acc.mask\',this.checked?\'#ffffff\':\'\')">His own facemask color</label>' + (a.mask ? '<input type="color" value="' + esc(a.mask) + '" onchange="FNT.ui.pset(\'acc.mask\',this.value)">' : '') + '</div></div>' +
    '<div class="card"><div class="row"><button class="btn sm" onclick="FNT.ui.pedit(null)">◀ Roster</button><span style="flex:1"></span><span class="muted">Overall</span><span class="ovr" id="povr">' + FNT.ovr(p) + '</span></div>' +
    '<div class="row" style="margin-top:8px"><label class="f">Name<input type="text" value="' + esc(p.name) + '" onchange="FNT.ui.pset(\'name\',this.value)"></label><label class="f" style="max-width:110px">Jersey number<input type="number" min="0" max="99" value="' + p.num + '" onchange="FNT.ui.pset(\'num\',Math.max(0,Math.min(99,+this.value||0)))"></label><label class="f" style="max-width:190px">Position<select onchange="FNT.ui.pset(\'pos\',this.value)">' + FNT.POSITIONS.map(x => opt(x, FNT.POS_NAMES[x], p.pos)).join('') + '</select></label></div>' +
    '<h3 style="margin-top:14px">Stats</h3>' + FNT.STATS.map(s => '<div class="stat"><span>' + s[1] + '</span><input type="range" min="10" max="99" value="' + p.stats[s[0]] + '" oninput="FNT.ui.pstat(\'' + s[0] + '\',+this.value,this)"><b>' + p.stats[s[0]] + '</b></div>').join('') +
    '<div style="margin-top:12px"><label class="chk"><input type="checkbox"' + (p.made ? ' checked' : '') + ' onchange="FNT.ui.pset(\'made\',this.checked)"><b>Highlight reel star</b>: his name goes on the clip first when he shares a big play, and his 20-yard gains are recorded too</label></div>' +
    '<div style="margin-top:12px"><label class="f">Touchdown celebration<select onchange="FNT.ui.pset(\'celeb\',this.value)">' + opt('', 'A different one every time', p.celeb || '') + FNT.CELEBS.map(c => opt(c[0], c[1], p.celeb || '')).join('') + '</select></label></div>' +
    '<h3 style="margin-top:14px">Special powers</h3><div>' + FNT.POWERS.map(w => '<label class="chk" title="' + esc(w[2]) + '"><input type="checkbox"' + (p.pow && p.pow[w[0]] ? ' checked' : '') + ' onchange="FNT.ui.pset(\'pow.' + w[0] + '\',this.checked)"><b>' + w[1] + '</b>: ' + w[2] + '</label>').join('<br>') + '</div>' +
    '<div class="row" style="margin-top:10px"><button class="btn sm" onclick="FNT.ui.pfill(\'scratch\')">Start from scratch (all 40)</button><button class="btn sm" onclick="FNT.ui.pfill(\'base\')">Typical ' + p.pos + '</button><button class="btn sm" onclick="FNT.ui.pfill(\'rand\')">Roll the dice</button><button class="btn sm" onclick="FNT.ui.pfill(\'max\')">Superstar</button><button class="btn sm go" onclick="FNT.ui.pfill(\'legend\')">★ Legend (all 99, every power)</button><span style="flex:1"></span><button class="btn sm bad" onclick="FNT.ui.pfill(\'delete\')">Delete player</button></div></div></div>';
}
const curP = () => { const t = FNT.team(edit.id); return t && t.roster.find(p => p.id === edit.player); };
U.pedit = function (id) { edit.player = id; again(); };
U.padd = function () { const t = FNT.team(edit.id), used = {}; t.roster.forEach(p => used[p.num] = 1); const p = FNT.newPlayer('WR', Math.random, used); p.name = 'New Player'; p.made = true; FNT.STATS.forEach(s => p.stats[s[0]] = 40); t.roster.push(p); FNT.store(); U.pedit(p.id); };
U.pset = function (path, v) { const p = curP(); if (!p) return; const ks = path.split('.'); let o = p; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]] = o[ks[i]] || {}; o[ks[ks.length - 1]] = v; FNT.store(); again(); };
U.pstat = function (k, v, el) { const p = curP(); if (!p) return; p.stats[k] = v; el.nextElementSibling.textContent = v; $('povr').textContent = FNT.ovr(p); clearTimeout(U.pst); U.pst = setTimeout(FNT.store, 400); };
U.pfill = function (how) {
  const p = curP(), t = FNT.team(edit.id); if (!p) return;
  if (how === 'delete') { if (t.roster.length <= 12) return FNT.toast('A team needs at least 12 players.'); if (!confirm('Delete ' + p.name + '?')) return; t.roster = t.roster.filter(x => x !== p); edit.player = null; }
  else if (how === 'legend') { FNT.STATS.forEach(s => p.stats[s[0]] = 99); p.pow = {}; FNT.POWERS.forEach(w => p.pow[w[0]] = true); }
  else { const b = FNT.baseStats(p.pos); FNT.STATS.forEach(s => p.stats[s[0]] = how === 'scratch' ? 40 : how === 'base' ? b[s[0]] : how === 'max' ? Math.min(99, b[s[0]] + 18) : Math.round(FNT.clamp(b[s[0]] + (Math.random() * 2 - 1) * 16, 15, 99))); }
  FNT.store(); again();
};

/* =================== playbook editor =================== */
let pf = { size: 7, side: 'off' };
function playList() {
  const list = FNT.allPlays(pf.side, pf.size);
  scr().innerHTML = bar('Playbook', '<button class="btn go" onclick="FNT.ui.pnew()">+ Draw a new play</button>') + '<div class="card"><div class="row" style="margin-bottom:10px">' + segP('size', [[7, 'Thunder Ball (7 on 7)'], [11, 'Classic (11 on 11)']], pf.size) + segP('side', [['off', 'Offense'], ['def', 'Defense']], pf.side) + '</div><p class="muted">★ = a play you made. Click any play to open it; built-in plays open as a copy you can change. Each team picks which plays it carries on its Playbook tab.</p><div class="plist">' +
    list.map(p => '<button class="pitem" onclick="FNT.ui.popen(\'' + p.id + '\')"><canvas width="170" height="110" data-p="' + p.id + '"></canvas><b>' + esc(p.name) + (p.custom ? ' ★' : '') + '</b><span class="muted">' + esc(p.kind) + '</span></button>').join('') + '</div></div>';
  document.querySelectorAll('canvas[data-p]').forEach(c => FNT.drawPlay(c, list.find(x => x.id === c.dataset.p)));
}
const segP = (name, opts, cur) => '<span class="seg">' + opts.map(o => '<button class="' + (String(o[0]) === String(cur) ? 'on' : '') + '" onclick="FNT.ui.pf(\'' + name + '\',\'' + o[0] + '\')">' + esc(o[1]) + '</button>').join('') + '</span>';
U.pf = function (k, v) { pf[k] = k === 'size' ? +v : v; again(); };
U.pnew = function () { pe = { play: FNT.blankPlay(pf.side, pf.size), sel: -1, tool: 'move', isNew: true }; show(playEdit, []); };
U.popen = function (id) {
  const src = FNT.BUILTIN_PLAYS.concat(S().plays).find(p => p.id === id); if (!src) return; const play = JSON.parse(JSON.stringify(src)), isNew = !src.custom;
  if (isNew) { play.id = FNT.uid(); play.name += ' (mine)'; play.custom = true; } pe = { play, sel: -1, tool: 'move', isNew }; show(playEdit, []);
};
function playEdit() {
  const p = pe.play, off = p.side === 'off', s = p.slots[pe.sel], forms = Object.keys(FNT.FORMATIONS[p.size]);
  const jobs = off ? [['route', 'Run a pass route'], ['block', 'Block'], ['run', 'Take the handoff and run'], ['qb', 'Quarterback']] : [['rush', 'Rush the passer'], ['man', 'Man coverage'], ['zone', 'Guard a zone'], ['spy', 'Spy the quarterback']];
  scr().innerHTML = bar(off ? 'Offense play' : 'Defense play', '<button class="btn go" onclick="FNT.ui.psave()">Save play</button>' + (pe.isNew ? '' : '<button class="btn sm bad" onclick="FNT.ui.pdel()">Delete</button>')) +
    '<div class="pe"><div class="card"><canvas id="pecv" width="560" height="460"></canvas><div class="row" style="margin-top:8px">' + segE([['move', 'Move players']].concat(off ? [['route', 'Draw a path']] : [['zone', 'Move a zone']]), pe.tool) + '<span class="muted">' + (pe.tool === 'move' ? 'Drag a player to where he lines up.' : pe.tool === 'route' ? 'Click a player, then click the field to add each turn of his path.' : 'Click a zone defender, then click where his zone is.') + '</span></div></div>' +
    '<div class="card"><div class="row"><label class="f">Play name<input type="text" maxlength="24" value="' + esc(p.name) + '" oninput="FNT.ui.pp(\'name\',this.value,1)"></label></div>' +
    (off ? '<div class="row" style="margin-top:10px"><label class="f">Kind of play<select onchange="FNT.ui.pp(\'kind\',this.value)">' + opt('pass', 'Pass', p.kind) + opt('run', 'Run (handoff)', p.kind) + '</select></label><label class="f">Start from a formation<select onchange="FNT.ui.pp(\'form\',this.value)"><option value="">(keep)</option>' + forms.map(f => opt(f, f[0].toUpperCase() + f.slice(1), '')).join('') + '</select></label></div>' : '') +
    '<div class="row" style="margin-top:10px"><label class="f">Who can call it<select onchange="FNT.ui.pp(\'team\',this.value)">' + opt('', 'Every team', p.team || '') + S().teams.map(t => opt(t.id, 'Only ' + t.name, p.team || '')).join('') + '</select></label></div>' +
    (s ? '<h3 style="margin-top:16px">Selected: ' + s.pos + '</h3>' + (s.pos === 'OL' ? '<p class="muted">Linemen always block.</p>' : '<div class="row"><label class="f">His job<select onchange="FNT.ui.ps(\'job\',this.value)">' + jobs.map(j => opt(j[0], j[1], s.job)).join('') + '</select></label>' + (off ? '<label class="f">Position<select onchange="FNT.ui.ps(\'pos\',this.value)">' + ['QB', 'RB', 'WR', 'TE'].map(x => opt(x, FNT.POS_NAMES[x], s.pos)).join('') + '</select></label>' : '<label class="f">Position<select onchange="FNT.ui.ps(\'pos\',this.value)">' + ['DL', 'LB', 'DB'].map(x => opt(x, FNT.POS_NAMES[x], s.pos)).join('') + '</select></label>') + '</div>' +
      (off && (s.job === 'route' || s.job === 'run') ? '<div class="row" style="margin-top:10px"><label class="f">Use a ready-made route<select onchange="FNT.ui.ps(\'preset\',this.value)"><option value="">(pick one)</option>' + FNT.ROUTES.map(r => opt(r, r[0].toUpperCase() + r.slice(1), '')).join('') + '</select></label><button class="btn sm" onclick="FNT.ui.ps(\'undo\')">Undo last turn</button><button class="btn sm" onclick="FNT.ui.ps(\'clear\')">Clear path</button></div>' : '')) : '<p class="muted" style="margin-top:16px">Click a player on the field to change what he does.</p>') +
    '<p class="muted" style="margin-top:16px">' + (off ? 'Yellow = receivers, orange = the runner, red = quarterback, white = linemen. The blue line is the line of scrimmage: the offense has to line up behind it.' : 'Red = pass rushers, yellow = man coverage, blue = zones, purple = spy. The offense is below the blue line.') + '</p></div></div>';
  peDraw(); const cv = $('pecv'); cv.onpointerdown = peDown; cv.onpointermove = peMove; cv.onpointerup = cv.onpointercancel = () => { pe.drag = false; };
}
const segE = (opts, cur) => '<span class="seg">' + opts.map(o => '<button class="' + (o[0] === cur ? 'on' : '') + '" onclick="FNT.ui.pp(\'tool\',\'' + o[0] + '\')">' + o[1] + '</button>').join('') + '</span>';
function peDraw() { const cv = $('pecv'); if (cv) pe.tf = FNT.drawPlay(cv, pe.play, { sel: pe.sel }); }
function pePt(e) { const cv = $('pecv'), r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * cv.width / r.width, py = (e.clientY - r.top) * cv.height / r.height, tf = pe.tf; return [(px - cv.width / 2) / tf.sx, (tf.yLos - py) / tf.sy]; }
function peDown(e) {
  const [x, y] = pePt(e), p = pe.play, off = p.side === 'off'; let hit = -1, bd = 2.2; p.slots.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; hit = i; } });
  if (pe.tool === 'move' || hit >= 0 && hit !== pe.sel) { const ch = hit !== pe.sel; pe.sel = hit; pe.drag = pe.tool === 'move' && hit >= 0; if (ch) return again(); peDraw(); return; }
  const s = p.slots[pe.sel]; if (!s) return;
  if (pe.tool === 'route' && (s.job === 'route' || s.job === 'run')) { (s.path = s.path || []).push([Math.round(FNT.clamp(x, -25, 25) * 2) / 2, Math.round(FNT.clamp(y, -9, 45) * 2) / 2]); peDraw(); }
  if (pe.tool === 'zone' && s.job === 'zone') { s.zone = [Math.round(FNT.clamp(x, -24, 24)), Math.round(FNT.clamp(y, 2, 28))]; peDraw(); }
}
function peMove(e) {
  if (!pe.drag) return; const s = pe.play.slots[pe.sel]; if (!s) return; const [x, y] = pePt(e), off = pe.play.side === 'off';
  s.x = Math.round(FNT.clamp(x, -24, 24) * 2) / 2; s.y = s.pos === 'OL' ? 0 : off ? Math.round(FNT.clamp(y, -9, 0) * 2) / 2 : Math.round(FNT.clamp(y, 1, 26) * 2) / 2; peDraw();
}
U.pp = function (k, v, quiet) {
  const p = pe.play;
  if (k === 'tool') pe.tool = v; else if (k === 'name') p.name = v; else if (k === 'team') { if (v) p.team = v; else delete p.team; }
  else if (k === 'kind') { p.kind = v; const sk = p.slots.filter(s => s.pos !== 'OL' && s.job !== 'qb'); if (v === 'run' && !p.slots.some(s => s.job === 'run')) { const rb = sk.find(s => s.pos === 'RB') || sk[sk.length - 1]; rb.job = 'run'; rb.path = [[1, 0], [1, 8], [1, 40]]; } if (v === 'pass') p.slots.forEach(s => { if (s.job === 'run') { s.job = 'route'; s.path = FNT.routePath('flat', s.x, s.y); } }); }
  else if (k === 'form' && v) { const f = FNT.FORMATIONS[p.size][v]; p.slots = f.map(r => ({ pos: r[0], x: r[1], y: r[2], job: r[0] === 'OL' ? 'block' : r[0] === 'QB' ? 'qb' : 'route', path: r[0] === 'OL' || r[0] === 'QB' ? undefined : FNT.routePath('fly', r[1], r[2]) })); p.kind = 'pass'; pe.sel = -1; }
  if (!quiet) again();
};
U.ps = function (k, v) {
  const s = pe.play.slots[pe.sel], p = pe.play; if (!s) return;
  if (k === 'job') { if (v === 'qb') p.slots.forEach(o => { if (o.job === 'qb') { o.job = 'block'; } }); if (v === 'run') p.slots.forEach(o => { if (o.job === 'run') { o.job = 'block'; o.path = undefined; } }); s.job = v; if (v === 'route' && !(s.path && s.path.length)) s.path = FNT.routePath('fly', s.x, s.y); if (v === 'run') { s.path = [[s.x * .3, 0], [s.x * .3, 40]]; p.kind = 'run'; } if (v === 'zone' && !s.zone) s.zone = [s.x, s.y + 4]; if (p.side === 'off' && !p.slots.some(o => o.job === 'run')) p.kind = 'pass'; }
  else if (k === 'pos') s.pos = v; else if (k === 'preset' && v) s.path = FNT.routePath(v, s.x, s.y); else if (k === 'undo') (s.path || []).pop(); else if (k === 'clear') s.path = [];
  again();
};
U.psave = function () {
  const p = pe.play;
  if (p.side === 'off') { if (p.slots.filter(s => s.job === 'qb').length !== 1) return FNT.toast('An offense play needs exactly one quarterback.'); if (p.kind === 'run' && !p.slots.some(s => s.job === 'run')) return FNT.toast('A run play needs someone to take the handoff.'); if (p.kind === 'pass' && !p.slots.some(s => s.job === 'route')) return FNT.toast('A pass play needs at least one receiver running a route.'); }
  p.name = (p.name || '').trim() || 'My Play'; p.custom = true;
  if (p.side === 'def') p.kind = p.slots.filter(r => r.job === 'rush').length > (p.size === 7 ? 2 : 4) ? 'blitz' : p.slots.some(r => r.job === 'man') ? 'man' : 'zone';
  const i = S().plays.findIndex(x => x.id === p.id); if (i >= 0) S().plays[i] = p; else S().plays.push(p); FNT.store(); FNT.toast('Saved "' + p.name + '".'); pf.side = p.side; pf.size = p.size; U.back();
};
U.pdel = function () { if (!confirm('Delete this play?')) return; S().plays = S().plays.filter(x => x.id !== pe.play.id); FNT.store(); U.back(); };

/* =================== help and settings =================== */
function controlsTable() {
  return '<table><tr><th></th><th>Controller</th><th>Keyboard</th></tr>' + [
    ['Move', 'Left stick or D-pad', 'W A S D or arrows'], ['Turbo', 'RT or LT', 'Shift'], ['Lob pass (high and slow, over defenders)', 'Hold RT or LT while you throw', 'Hold Shift while you throw'], ['Snap the ball / pick a play', 'A', 'Space'],
    ['Pass to a receiver', 'The button over his head: X A B Y RB', 'J · Space · K · I · L'], ['With the ball: spin / stiff arm / hurdle / dive', 'A / B / Y / X', 'Space / K / I / J'], ['With the ball: juke', 'Flick the right stick', 'H'],
    ['Defense: HIT STICK', 'Flick the right stick at the runner', 'H'], ['Defense: dive tackle / jump to swat', 'X / Y', 'J / I'], ['Backyard, next to a wall, fence or parked car: jump off it', 'Y', 'I'], ['After your touchdown: change the celebration', 'A, B, X, Y, LB or RB', 'Space, K, J, I, U, O'], ['Runner: truck (lower the shoulder and run a tackler over)', 'Flick the right stick up, or click it', 'H'], ['Runner: juke left / juke right', 'LB / RB (or flick the right stick sideways)', 'U / O'], ['Switch to your teammate nearest the ball (offense or defense)', 'A', 'Space'], ['Before the snap: wide view, to see who everyone is', 'Y', 'I'], ['Picking a play: flip it to run the other way', 'X', 'J'], ['Change your player', 'LB / RB', 'U / O'], ['Option play: pitch to the trailing back (before you cross the line)', 'B', 'K'], ['Fair catch (returner, while the kick is in the air)', 'B', 'K'], ['Instant replay: skip / pause / rewind', 'A / X / stick left', 'Space / J / A'], ['Pause', 'Start', 'P']
  ].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</table>';
}
function help() {
  scr().innerHTML = bar('How to Play') + '<div class="grid g2"><div class="card"><h3>Buttons</h3>' + controlsTable() + '</div><div class="card"><h3>The hit stick</h3><p>On defense, flick the right stick toward the ball carrier (or press H on the keyboard). Your player launches. Land it and it is a big hit: the runner goes flying and may fumble. Miss and you are face down on the turf while he runs by, so save it for when you are close.</p>' +
    '<h3>Two ways to play</h3><p><b>Thunder Ball</b> is 7-on-7 arcade football: 20 yards for a first down, no flags, and you can still lay somebody out after the whistle. Big plays fill your Thunder meter. Fill it and your whole team gets faster and stronger for four plays.</p><p><b>Classic</b> is 11-on-11 with real rules: 10 yards for a first down, penalties (late hits cost 15 yards), punts and field goals that matter, and a clock that keeps running.</p>' +
    '<h3>Practice</h3><p>On the Play Now screen, <b>Practice plays</b> puts you on the field with no score and no clock. Pick a play and run it; the ball comes back to the same spot with the same play ready, so one press runs it again. Press Start to switch between offense and defense or to move the ball.</p><h3>More than one player</h3><p>On the Pick Sides screen every controller chooses a team. Teammates share a side: player one is the quarterback on offense, the others are receivers, and after a catch the catcher keeps the ball. On defense everyone has a defender and can switch with A or LB / RB.</p><h3>Kicking</h3><p>Press A once to set the power, then again to set the aim. Punt and Field Goal are the last two plays in the offense list.</p></div></div>';
}
function settings() {
  const st = S().settings;
  scr().innerHTML = bar('Settings') + '<div class="card"><div class="row"><label class="f">Sound' + seg('sound', [['1', 'On'], ['0', 'Off']], st.sound ? '1' : '0') + '</label><label class="f">Music' + seg('music', [['1', 'On'], ['0', 'Off']], st.music !== false ? '1' : '0') + '</label><label class="f">Instant replays' + seg('replays', [['1', 'On'], ['0', 'Off']], st.replays !== false ? '1' : '0') + '</label><label class="f">Team run-out before kickoff' + seg('intro', [['1', 'On'], ['0', 'Off']], st.intro !== false ? '1' : '0') + '</label><label class="f">Big-play moments (freeze and camera spin)' + seg('moments', [['1', 'On'], ['0', 'Off']], st.moments !== false ? '1' : '0') + '</label><label class="f">Fatigue and automatic substitutions (Classic)' + seg('fatigue', [['1', 'On'], ['0', 'Off']], st.fatigue !== false ? '1' : '0') + '</label><label class="f">Camera' + seg('camera', [['behind', 'Low and close'], ['high', 'High'], ['side', 'Sideline']], st.camera) + '</label><label class="f">Crowd in the stands' + seg('crowd3d', [['full', '3D, packed'], ['light', '3D, lighter (faster)'], ['flat', 'Flat (fastest)']], st.crowd3d || 'full') + '</label></div>' +
    '<h3 style="margin-top:18px">Your teams, players, plays and seasons</h3><p class="muted">Everything you build is saved in this browser on this computer. Save a backup file to move it to another computer or keep it safe.</p><div class="row"><button class="btn" onclick="FNT.ui.backup()">Save a backup file</button><label class="btn">Load a backup file<input type="file" accept=".json,application/json" style="display:none" onchange="FNT.ui.restore(this)"></label><button class="btn bad" onclick="FNT.ui.wipe()">Erase everything and start over</button></div></div>';
}
U.backup = function () { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S())], { type: 'application/json' })); a.download = 'friday-night-thunder-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
U.restore = function (inp) { const f = inp.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { const d = JSON.parse(fr.result); if (!d.teams || !Array.isArray(d.teams)) throw 0; localStorage.setItem('friday-night-thunder-v1', JSON.stringify(d)); FNT.load(); FNT.toast('Backup loaded.'); again(); } catch (e) { FNT.toast('That file is not a Friday Night Thunder backup.'); } }; fr.readAsText(f); };
U.wipe = function () { if (!confirm('Erase every team, player, play and season you made and go back to the built-in schools?')) return; FNT.save = FNT.defaultSave(); FNT.store(); setup = null; again(); };

/* =================== controllers in the menus =================== */
let navCool = 0;
FNT.menuTick = function (dt) {
  navCool -= dt; if (!FNT.save) return;
  if (lobby) {
    lobbyDraw();
    for (const d of FNT.devices()) { if (d.hit.left) U.lobbyMove(d.id, -1); if (d.hit.right) U.lobbyMove(d.id, 1); if (d.id !== 'kb' && (d.hit.start || d.hit.a)) return U.kickoff(); if (d.id !== 'kb' && d.hit.b) return U.back(); if (d.id === 'kb' && d.hit.a && document.activeElement === document.body) return U.kickoff(); }
    return;
  }
  for (const d of FNT.devices()) {
    if (d.id === 'kb') continue;
    if (d.hit.b) return U.back();
    const dir = d.hit.up ? [0, -1] : d.hit.down ? [0, 1] : d.hit.left ? [-1, 0] : d.hit.right ? [1, 0] : null;
    if (dir) focusMove(dir); if (d.hit.a && document.activeElement && document.activeElement !== document.body) document.activeElement.click();
  }
};
function focusMove(dir) {
  const els = [...scr().querySelectorAll('button,select,input:not([type=file]),label.btn')].filter(e => e.offsetParent), cur = document.activeElement;
  if (!els.length) return; if (!els.includes(cur)) { els[0].focus(); return; }
  const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bs = 1e9;
  for (const e of els) { if (e === cur) continue; const q = e.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy, along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]); if (along < 6) continue; const s = along + across * 2.5; if (s < bs) { bs = s; best = e; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
}

/* =================== start up =================== */
FNT.load();
FNT.loadAssets(p => { const e = $('loadmsg'); if (e) e.textContent = 'Loading the stadium… ' + Math.round(p * 100) + '%'; }).then(() => {
  const pm = {}; if (FNT.assets.player) FNT.assets.player.traverse(o => { if (o.isMesh) pm[o.material.name] = o.material; }); FNT.assets.playerMats = pm;
  FNT.view.init(); $('menus').classList.remove('loading'); show(home, []);
});
})();
