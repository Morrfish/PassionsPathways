/* Bot Assembly Shop — screens: home, shop, run HUD, course editor */
'use strict';
const App = {
  mode: 'home', cfg: Object.assign({}, DEFAULT_BOT, Store.get('bot', {})), course: null, G: null, cam: { x: 0, y: 12, ppm: 40 },
  keys: {}, edge: {}, free: false, gtab: 'stats', from: 'home', paused: false, lastTips: null, shown: false, acc: 0,
};
const BUILTIN = builtinCourses();
const builtinIds = () => BUILTIN.map(c => c.id);
/* The built-in levels in the order the home screen lists them, for the Next course button */
const SECTION_ORDER = ['speed', 'strength', 'crazy', 'puzzle', 'gizmo', 'water', 'portal', 'maze', 'boss'];
const secKey = c => c.boss ? 'boss' : sectionOf(c);
const levelOrder = () => SECTION_ORDER.flatMap(id => BUILTIN.filter(c => secKey(c) === id).map((c, i) => [c, i]).sort((a, b) => id === 'boss' ? a[1] - b[1] : ((a[0].stars || 1) - (b[0].stars || 1)) || a[1] - b[1]).map(k => k[0]));
const nextCourse = c => { const l = levelOrder(), i = l.indexOf(c); return i >= 0 && i < l.length - 1 ? l[i + 1] : null; };
const cv = $('#stage'), ctx = cv.getContext('2d');
let VW = 0, VH = 0, DPR = 1;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; }
addEventListener('resize', resize); resize();
const isTouch = matchMedia('(pointer:coarse)').matches;

function setMode(m) {
  App.mode = m;
  $('#home').classList.toggle('on', m === 'home'); $('#garage').classList.toggle('on', m === 'garage'); $('#login').classList.toggle('on', m === 'login');
  $('#hud').classList.toggle('on', m === 'run'); $('#edUI').classList.toggle('on', m === 'editor');
  $('#touch').classList.toggle('on', m === 'run' && isTouch);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 2200); }
function modal(html) { if (App.must && !html.includes('newsOk')) return; $('#modal .mbox').innerHTML = html; $('#modal').classList.add('on'); const f = $('#modal [data-focus]') || $('#modal button'); if (f) f.focus(); }
function closeModal() { if (App.must) return; $('#modal').classList.remove('on'); }
let modalDown = false;   // only a press that starts on the backdrop closes the box, so a drag that ends outside does not
$('#modal').addEventListener('pointerdown', e => { modalDown = e.target.id === 'modal'; });
$('#modal').addEventListener('click', e => {
  const a = e.target.closest('[data-m]'); if (e.target.id === 'modal') { if (modalDown && !(App.mode === 'run' && App.G && App.G.done)) { closeModal(); App.paused = false; } return; } if (!a) return;
  const act = a.dataset.m; closeModal();
  if (act === 'next') { const n = nextCourse(App.course); if (n) showGarage(n, 'home'); else leaveRun(); }
  else if (act === 'retry') startRun(); else if (act === 'shop') showGarage(App.course, App.from); else if (act === 'home') leaveRun();
  else if (act === 'print') { $('#modal').classList.add('on'); print(); }
});
const fmtT = t => t.toFixed(2);
const bestOf = id => Store.get('best', {})[id];

/* ================= Players: sign in ================= */
/* A small text box dialog. (The built-in prompt() does not exist in desktop app shells.) */
function askText(o, done) {
  modal(`<h2>${o.title}</h2>${o.text ? `<p>${o.text}</p>` : ''}<form id="askF"><input type="${o.type || 'text'}" id="askI" maxlength="${o.max || 30}" value="${esc(o.value || '')}" aria-label="${esc(o.label || o.title)}" style="width:100%" autocomplete="off" data-focus>
    <div class="acts"><button class="primary" type="submit">${o.ok || 'OK'}</button><button type="button" id="askX">Cancel</button></div></form>`);
  $('#askF').onsubmit = e => { e.preventDefault(); const v = $('#askI').value; closeModal(); done(v); };
  $('#askX').onclick = () => { closeModal(); if (o.cancel) o.cancel(); };
}
let pendingCode = null;
/* ---------- Coins ---------- */
const Wallet = {
  get(user) { return Object.assign({ coins: 0, own: {}, sec: {}, paid: {}, made: {}, fast: {}, codes: {}, gold: 0, news: 0 }, Store.get('wallet', {}, user)); },
  save(w, user) { Store.set('wallet', w, user); },
  owns(id) { return !PRICE[id] || !!SET().unlockAll || !!Wallet.get().own[id]; },
  add(n, user) { const w = Wallet.get(user); w.coins += n; Wallet.save(w, user); },
};
/* Run `then` if the player owns the thing, or buys it now */
function unlock(id, label, then) {
  if (Wallet.owns(id)) return then();
  const w = Wallet.get(), price = PRICE[id];
  if (w.coins < price) return toast(`🔒 ${label} costs $${price}. You have $${w.coins}. Beat levels to earn more.`);
  if (!confirm(`Unlock ${label} for $${price}? You have $${w.coins}.`)) return;
  w.coins -= price; w.own[id] = 1; Wallet.save(w); toast(`Unlocked ${label}!`); sfx('win'); then();
}
/* While a must-press notice is up, nothing behind it can be used */
for (const ev of ['click', 'keydown']) addEventListener(ev, e => { if (App.must && !(e.target.closest && e.target.closest('#modal'))) { e.stopPropagation(); e.preventDefault(); const f = $('#newsOk'); if (f) f.focus(); } }, true);
/* The must-press notice: it cannot be closed any other way, and pressing it pays the gift once per player */
function newsDialog(fresh) {
  const w = Wallet.get(); if (w.news >= NEWS) return false;
  App.must = true;
  modal(`<h2>📣 New rule + a gift</h2>${fresh ? '<p>The game changed a lot, so everyone starts fresh: medals, bots and the notebook were cleared. Your name, password and the courses you built are still here.</p>' : ''}
    <p><b>Checkpoints only count if you go through the flag.</b> Flying or jumping high over one no longer saves your spot, and the game will tell you when you were too high.</p>
    <p>Press the button to start the new rule and collect <b style="color:var(--y)">🪙 $${NEWS_COINS}</b>.</p>
    <div class="acts"><button class="primary" id="newsOk" data-focus>🎁 Got it — give me my $${NEWS_COINS}</button></div>`);
  $('#newsOk').onclick = () => { const v = Wallet.get(); if (v.news < NEWS) { v.news = NEWS; v.coins += NEWS_COINS; Wallet.save(v); } App.must = false; closeModal(); sfx('cp'); if (App.mode === 'home') showHome(); toast(`🪙 +$${NEWS_COINS} coins!`); };
  return true;
}
function signIn(id) {
  Store.user = id; try { sessionStorage.setItem('botshop.user', id); } catch (e) { }
  // a big update starts everyone fresh: medals, coins, bot and notebook go; name, password and own courses stay
  let fresh = false;
  // (An earlier update cleared old saves here. Nothing is ever cleared at sign-in now: a missing marker is just written.)
  if (Store.get('sv', 0) !== SAVE_VERSION) Store.set('sv', SAVE_VERSION);
  App.cfg = tidyBot(Object.assign({}, DEFAULT_BOT, Store.get('bot', {}))); App.lastTips = null; App.free = false;
  if (pendingCode) { const code = pendingCode; pendingCode = null; try { const c = importCourse(code); showGarage(c, 'home'); newsDialog(false); return toast(`Loaded “${c.name}”`); } catch (e) { toast('That course link did not work.'); } }
  showHome();
  if (newsDialog(fresh)) return;
  if (fresh) modal(`<h2>🎉 Big update!</h2><p>The game changed a lot, so everyone starts fresh: medals, bots and the notebook were cleared. Your name, password and the courses you built are still here.</p><p>New this time: <b>coins</b>. Beat levels to earn them, then spend them in the <b>Store</b> on course-builder pieces, paint and special bots.</p><div class="acts"><button class="primary" data-m="x" data-focus>Let's go</button></div>`);
}
function signOut() { Store.user = null; try { sessionStorage.removeItem('botshop.user'); } catch (e) { } teacherOpen = false; showLogin(); }
function showLogin(pick) {
  setMode('login'); App.G = null; closeModal();
  const list = Players.list(), who = pick && list.find(p => p.id === pick);
  const body = who
    ? `<h2>Hi, ${esc(who.name)}!</h2><form id="lgF"><label>Password<input type="password" id="lgPw" autocomplete="off" maxlength="30"></label><div class="lgmsg" id="lgMsg" role="alert"></div>
        <div class="acts"><button class="go" type="submit">Let's build ▶</button><button type="button" data-l="back">← Not me</button></div></form><p class="lgnote">Forgot it? Ask your teacher to reset it. Your bots and medals are safe.</p>`
    : pick === '+' || !list.length
      ? `<h2>${list.length ? 'New player' : 'Welcome! Make your player'}</h2><form id="lgF"><label>Pick a name<input type="text" id="lgName" maxlength="16" autocomplete="off" placeholder="Like RoboRosa7"></label><label>Make a password<input type="password" id="lgPw" maxlength="30" autocomplete="off"></label><label>Type it again<input type="password" id="lgPw2" maxlength="30" autocomplete="off"></label><div class="lgmsg" id="lgMsg" role="alert"></div>
        <div class="acts"><button class="go" type="submit">Create player ▶</button>${list.length ? '<button type="button" data-l="back">← Back</button>' : ''}</div></form><p class="lgnote">Use a password just for this game, not one you use anywhere else.</p>`
      : `<h2>Who is playing?</h2><div class="who">${list.map(p => `<button data-who="${p.id}"><b>${esc(p.name)}</b><small>${Players.beaten(p.id)} of ${BUILTIN.length} levels beaten</small></button>`).join('')}<button data-who="+" class="add"><b>＋ New player</b><small>Start a fresh save</small></button></div>`;
  $('#login').innerHTML = `<div class="stripe"></div><div class="lgwrap"><h1>Bot <span>Assembly</span> Shop</h1><div class="lgbox">${body}</div>${Store.works() ? '' : '<p class="lgwarn" role="alert">⚠️ This browser is not saving anything (it may be a private or guest window). Progress made here will be lost when it closes. Use a normal window, or save your progress to a file in Settings before you leave.</p>'}<p class="lgnote"><label class="lgfile">📂 Have a progress file? Load it here <input type="file" id="lgFile" accept=".txt,text/plain"></label></p><div class="ver">Version ${VERSION}</div></div>`;
  $('#lgFile').onchange = e => { const f = e.target.files[0]; if (f) { const r = new FileReader(); r.onload = () => restoreDialog(String(r.result)); r.readAsText(f); } };
  const f = $('#lgF'), first = $('#lgName') || $('#lgPw'); if (first) first.focus();
  if (f) f.onsubmit = e => {
    e.preventDefault(); const pw = $('#lgPw').value, msg = t => { $('#lgMsg').textContent = t; };
    if (who) { if (Players.check(who.id, pw)) signIn(who.id); else { msg('That is not the right password. Try again.'); $('#lgPw').value = ''; $('#lgPw').focus(); } return; }
    if (pw !== $('#lgPw2').value) return msg('The two passwords do not match.');
    const err = Players.create($('#lgName').value, pw); if (err) return msg(err);
    signIn(Players.id($('#lgName').value));
  };
}
$('#login').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.who) showLogin(b.dataset.who); else if (b.dataset.l === 'back') showLogin(); });

/* ================= Home ================= */
const SET = () => Object.assign({ damage: true, coach: true, unlockAll: false }, Store.get('set', {}));
function showHome() {
  setMode('home'); App.G = null;
  const mine = loadMyCourses();
  const card = (c, custom) => {
    const b = bestOf(c.id);
    return `<div class="card${c.boss ? ' boss' : ''}" data-id="${c.id}" tabindex="0" role="button" aria-label="Play ${esc(c.name)}">
      <canvas width="250" height="84"></canvas><div class="cb"><b>${esc(c.name)}${c.stars ? `<span class="stars" title="Difficulty ${c.stars} of 5">${'★'.repeat(c.stars)}<i>${'★'.repeat(5 - c.stars)}</i></span>` : ''}</b><p>${esc(c.desc || (custom ? 'A custom course.' : ''))}</p>
      <div class="meta"><span>💰 $${c.budget}</span><span>${b ? MEDAL_ICON[b.medal] + ' ' + fmtT(b.time) + 's' : custom && c.par ? (c.vsig && c.vsig !== courseSig(c) ? 'Changed: test it again' : 'Builder: ' + fmtT(c.par) + 's') : 'Not beaten yet'}</span></div>
      ${custom ? `<div class="row"><span class="tag ${c.kind}">${c.kind}</span><span style="flex:1"></span><button class="small" data-c="edit">✏️ Edit</button><button class="small" data-c="share">🔗 Share</button><button class="small" data-c="file" title="Save this course as a file you can hand in or keep">💾 Save file</button>${c.par || b ? '<button class="small" data-c="retime" title="Wipe the recorded time so you can set a new one">⏱ Reset time</button>' : ''}<button class="small danger" data-c="del" aria-label="Delete">🗑</button></div>` : ''}</div></div>`;
  };
  const beaten = BUILTIN.filter(c => bestOf(c.id)).length;
  const sect = (kind, title, sub, group) => { const list = BUILTIN.filter(c => group ? c.group === group : c.kind === kind && !c.group && !c.boss).sort((a, b) => (a.stars || 1) - (b.stars || 1)); const sec = SECTIONS.find(x => x.id === (group || kind)), got = Wallet.get().sec[sec.id]; return `<div class="sect"><h2><span class="tag ${kind}">${group === 'gizmo' ? 'contraption' : kind}</span>${title}<small>${sub} ${list.filter(c => bestOf(c.id)).length} of ${list.length} beaten. ${got ? '✔ Bonus earned.' : `Finish them all for a <b style="color:var(--y)">$${sec.bonus}</b> bonus.`}</small></h2><div class="cards">${list.map(c => card(c)).join('')}</div></div>`; };
  $('#home').innerHTML = `<div class="stripe"></div><div class="wrap">
    <div class="hero"><div><h1>Bot <span>Assembly</span> Shop</h1><p>Build a robot from parts. Then drive it through the course. If it gets stuck, go back to the shop and engineer a better one. <b>${beaten} of ${BUILTIN.length}</b> levels beaten. 🥇 <b>${goldCount(Store.get('best', {}))}</b> gold medals: every ${GOLD_SET} golds pays <b style="color:var(--y)">$${GOLD_BONUS}</b>.</p></div>
      <div class="acts"><span class="me">👤 <b>${esc((Players.all()[Store.user] || {}).name || '')}</b></span><span class="coins" title="Your coins">🪙 $${Wallet.get().coins}</span><button data-h="out">Switch player</button><button data-h="tasks" class="primary">📋 Assignments</button><button data-h="store" class="primary">🛒 Store</button><button data-h="how">❓ How to play</button><button data-h="log">📓 Engineer's notebook</button><button data-h="paint">🎨 My bot</button><button data-h="set">⚙️ Settings</button></div></div>
    ${sect('speed', 'Speed courses', 'Fastest time wins.')}
    ${sect('strength', 'Strength courses', 'Climb, push and break through.')}
    ${sect('crazy', 'Crazy courses', 'Expect anything.')}
    ${sect('puzzle', 'Puzzle courses', 'A rule limits your gadgets. Swap them at pit stops.', 'puzzle')}
    ${sect('gizmo', 'Contraption courses', 'Start a chain reaction to get through.', 'gizmo')}
    ${sect('water', 'Water courses', 'Lakes, ponds and deep pools. Float, dive, hover or bridge your way across.', 'water')}
    ${sect('portal', 'Portal courses', 'Purple ring in, orange ring out.', 'portal')}
    ${sect('maze', 'Mazes', 'Dark, many floors, and a battery that never stops draining.', 'maze')}
    <div class="sect"><h2><span class="tag boss">legendary</span>The final five<small>Long, mean, and short on checkpoints. ${Wallet.get().sec.boss ? '✔ Bonus earned.' : 'Finish them all for a <b style="color:var(--y)">$800</b> bonus.'}</small></h2><div class="cards">${BUILTIN.filter(c => c.boss).map(c => card(c)).join('')}</div></div>
    ${Store.failed || !Store.works() ? '<p class="lgwarn" role="alert">⚠️ This computer did not save your last change. Open ⚙️ Settings and press <b>Save my progress to a file</b> so nothing is lost.</p>' : ''}
    ${tasksHTML()}
    <div class="sect"><h2>🛠️ My courses<small>Build your own and dare a friend to beat it.</small></h2><div class="cards">
      <div class="card new" data-h="new" tabindex="0" role="button"><div style="font-size:34px">＋</div>Build a course</div>
      <div class="card new" data-h="import" tabindex="0" role="button"><div style="font-size:34px">📥</div>Load a course code</div>
      ${mine.map(c => card(c, true)).join('')}</div></div><div class="ver">Bot Assembly Shop · version ${VERSION}</div></div>`;
  const all = BUILTIN.concat(mine);
  $$('#home .card[data-id]').forEach(el => drawMini($('canvas', el), all.find(c => c.id === el.dataset.id)));
}
let teacherOpen = false;   // unlocked until this player signs out
function settings() {
  const st = SET();
  const teacher = !teacherOpen
    ? `<p style="margin:4px 0 10px">Reset a forgotten password, change game rules, and read the classroom notes.</p><form id="tF" class="namerow"><input type="password" id="tPw" placeholder="Teacher password" aria-label="Teacher password" autocomplete="off" maxlength="30"><button type="submit">Unlock</button></form>`
    : `<label class="chk"><input type="checkbox" id="sDmg" ${st.damage ? 'checked' : ''}> Damage: hard landings and crashes hurt the bot</label>
       <label class="chk"><input type="checkbox" id="sCoach" ${st.coach ? 'checked' : ''}> Coach explains what went wrong after a run</label>
       <label class="chk"><input type="checkbox" id="sAll" ${st.unlockAll ? 'checked' : ''}> Everything in the Store is unlocked for everyone on this computer</label>
       <h4 class="th">Players on this computer</h4><table>${Players.list().map(p => `<tr><td><b>${esc(p.name)}</b></td><td>${Players.beaten(p.id)} of ${BUILTIN.length} levels</td><td>🪙 $${Wallet.get(p.id).coins}</td><td style="text-align:right"><button class="small" data-coins="${p.id}">+$500</button> <button class="small" data-reset="${p.id}">Reset password</button> <button class="small danger" data-del="${p.id}">Delete</button></td></tr>`).join('')}</table>
       <p style="font-size:13px">Resetting a password keeps that player's bots, medals, notebook and courses.</p>
       <div class="acts" style="margin-top:8px"><button id="sTeach">📖 Teacher notes</button><button id="sLock">🔒 Lock teacher area</button></div>`;
  modal(`<h2>⚙️ Settings</h2>
    <label class="chk"><input type="checkbox" id="sSound" ${soundOn ? 'checked' : ''}> Sound effects</label>
    <div class="acts" style="margin-top:10px"><button id="sMine">Reset my medals and best times</button><button id="sMyPw">Change my password</button></div>
    <h3 style="margin-top:20px">💾 My progress</h3><p style="margin:4px 0 10px">Your progress lives in this browser on this computer. Save a copy to a file so you can bring it back, or move to another computer.</p><div class="acts"><button id="sBackup" class="primary">💾 Save my progress to a file</button></div>
    <h3 style="margin-top:20px">🍎 Teacher area ${teacherOpen ? '<small style="color:var(--g);font-size:13px">unlocked</small>' : ''}</h3>${teacher}
    <div class="acts"><button class="primary" data-m="x" data-focus>Done</button></div>`);
  $('#sSound').onchange = e => { soundOn = e.target.checked; Store.set('sound', soundOn); };
  $('#sBackup').onclick = backupFile;
  $('#sMine').onclick = () => { if (confirm('Erase your medals and best times? Your bot and courses stay.')) { Store.set('best', {}); closeModal(); showHome(); } };
  $('#sMyPw').onclick = () => askText({ title: 'Change my password', text: 'Type your password now.', type: 'password', cancel: settings }, old => {
    if (!Players.check(Store.user, old)) { toast('That is not your password.'); return settings(); }
    askText({ title: 'New password', text: 'At least 3 characters.', type: 'password', cancel: settings }, pw => { toast(Players.setPassword(Store.user, pw) ? 'Password changed.' : 'Too short. Password not changed.'); settings(); });
  });
  if (!teacherOpen) { $('#tF').onsubmit = e => { e.preventDefault(); if (isTeacherPw($('#tPw').value)) { teacherOpen = true; settings(); } else { toast('That is not the teacher password.'); $('#tPw').value = ''; } }; return; }
  const save = () => Store.set('set', { damage: $('#sDmg').checked, coach: $('#sCoach').checked, unlockAll: $('#sAll').checked });
  $('#sAll').onchange = save;
  $$('#modal [data-coins]').forEach(b => b.onclick = () => { Wallet.add(500, b.dataset.coins); toast('Gave ' + Players.all()[b.dataset.coins].name + ' $500.'); settings(); });
  $('#sDmg').onchange = save; $('#sCoach').onchange = save;
  $('#sTeach').onclick = teacherNotes; $('#sLock').onclick = () => { teacherOpen = false; settings(); };
  $$('#modal [data-reset]').forEach(b => b.onclick = () => { const p = Players.all()[b.dataset.reset]; askText({ title: `New password for ${p.name}`, text: 'Give them this password. They can change it themselves in Settings.', cancel: settings, max: 30 }, pw => { toast(Players.setPassword(b.dataset.reset, pw) ? `${p.name} can now sign in with the new password.` : 'Too short. Use at least 3 characters.'); settings(); }); });
  $$('#modal [data-del]').forEach(b => b.onclick = () => { const p = Players.all()[b.dataset.del]; if (!confirm(`Delete ${p.name} and everything they saved? This cannot be undone.`)) return; Players.remove(b.dataset.del); if (b.dataset.del === Store.user) return signOut(); settings(); });
}
$('#home').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); e.target.click(); } });
$('#home').addEventListener('click', e => {
  const tk = e.target.closest('[data-task]'), ts = e.target.closest('[data-tsave]'), tr = e.target.closest('[data-treset]'); if (tk) return startTask(tk.dataset.task); if (ts) return saveTaskFile(ts.dataset.tsave); if (tr) return resetCourseTime(taskCourse(tr.dataset.treset));
  const h = e.target.closest('[data-h]'), cardEl = e.target.closest('.card[data-id]'), cb = e.target.closest('[data-c]');
  if (h) {
    const a = h.dataset.h;
    if (a === 'tasks') { $('#tasks').scrollIntoView({ behavior: 'smooth', block: 'start' }); const f = $('#tasks button'); if (f) f.focus({ preventScroll: true }); return; }
    if (a === 'new') openEditor(starterCourse());
    else if (a === 'import') importDialog();
    else if (a === 'how') howTo(); else if (a === 'log') notebook(); else if (a === 'set') settings(); else if (a === 'paint') paintDialog(); else if (a === 'out') signOut(); else if (a === 'store') storeDialog();
    return;
  }
  if (!cardEl) return;
  const id = cardEl.dataset.id, c = BUILTIN.find(c => c.id === id) || loadMyCourses().find(c => c.id === id); if (!c) return;
  if (cb) {
    if (cb.dataset.c === 'edit') openEditor(c);
    else if (cb.dataset.c === 'share') shareDialog(c);
    else if (cb.dataset.c === 'retime') resetCourseTime(c);
    else if (cb.dataset.c === 'file') { if (taskOf(c)) saveTaskFile(c.task); else saveCourseFile(c); }
    else if (cb.dataset.c === 'del') { if (confirm(`Delete "${c.name}"? This cannot be undone.`)) { deleteMyCourse(id); showHome(); } }
    return;
  }
  showGarage(c, 'home');
});
/* ---------- The Store ---------- */
let storeTab = 'bots';
function storeDialog() {
  const w = Wallet.get(), price = id => Wallet.owns(id) ? '<em class="own">✔ Yours</em>' : `<em>🔒 $${PRICE[id]}</em>`;
  const tabs = [['bots', '🤖 Special bots'], ['pieces', '🧩 Sandbox pieces'], ['paint', '🎨 Paint']];
  let body = '';
  if (storeTab === 'bots') body = '<p>Every special bot has free parts built in. They switch on in the <b>sandbox</b> (courses you build or load), not on the built-in levels.</p>' + ['ultimate', 'ultra', 'rare'].map(t => `<h4 class="th" style="color:${TIER[t][1]}">${TIER[t][0]}</h4><div class="shelf">${SKINS.filter(k => k.tier === t).map(k => `<button class="item bot" data-buy="skin:${k.id}" style="border-color:${TIER[t][1]}"><canvas width="220" height="130" data-skin="${k.id}"></canvas><b>${k.name}</b><span>${k.desc}</span><span class="perk">⭐ Sandbox perk: ${perkText(k.id)}</span>${Wallet.owns('skin:' + k.id) ? `<em class="own">${App.cfg.skin === k.id ? '✔ Wearing it' : '✔ Yours — click to wear'}</em>` : `<em>🔒 $${k.price}</em>`}</button>`).join('')}</div>`).join('');
  else if (storeTab === 'pieces') body = `<p>Pieces for the course builder. The basics are free.</p><div class="shelf small">${Object.keys(OBJ_PRICE).sort((a, b) => OBJ_PRICE[a] - OBJ_PRICE[b]).map(k => `<button class="item" data-buy="obj:${k}" title="${esc(OBJ[k].tip)}"><b>${OBJ[k].icon} ${OBJ[k].name}</b>${price('obj:' + k)}</button>`).join('')}</div>`;
  else body = `<div class="shelf small"><button class="item" data-buy="anycolor"><b>🎨 Colour picker</b><span>Any colour you can imagine.</span>${price('anycolor')}</button><button class="item" data-buy="stickers"><b>⭐ Sticker Pack</b><span>${LOOKS.stickers.slice(FREE_STICKERS).join(' ')}</span>${price('stickers')}</button>
      ${BOT_COLORS.slice(8).map(c => `<button class="item" data-buy="color:${c}"><b><i class="dot" style="background:${c}"></i> Colour</b>${price('color:' + c)}</button>`).join('')}
      ${[['pattern', 'Pattern'], ['eyes', 'Eyes'], ['topper', 'Hat']].map(([key, nm]) => LOOKS[key].filter(o => PRICE[key + ':' + o[0]]).map(o => `<button class="item" data-buy="${key}:${o[0]}"><b>${nm}: ${o[1]}</b>${price(key + ':' + o[0])}</button>`).join('')).join('')}</div><p style="font-size:13px">Put them on in the Paint shop.</p>`;
  modal(`<h2>🛒 Store <span class="coins" style="float:right">🪙 $${w.coins}</span></h2><div class="tabs">${tabs.map(t => `<button class="${storeTab === t[0] ? 'on' : ''}" data-stab="${t[0]}">${t[1]}</button>`).join('')}</div>
    ${SET().unlockAll ? '<p>Your teacher has unlocked everything on this computer.</p>' : ''}${body}<div class="acts"><button class="primary" data-m="x" data-focus>Done</button><button id="stCode">🎟️ Enter a coin code</button></div>`);
  $('#stCode').onclick = coinCodeDialog;
  $$('#modal [data-stab]').forEach(b => b.onclick = () => { storeTab = b.dataset.stab; storeDialog(); });
  $$('#modal [data-buy]').forEach(b => b.onclick = () => { const id = b.dataset.buy, sk = id.startsWith('skin:') && SKINS.find(k => 'skin:' + k.id === id); unlock(id, sk ? sk.name : b.querySelector('b').textContent.trim(), () => { if (sk) { App.cfg.skin = sk.id; saveCfg(); } storeDialog(); }); });
  // little pictures of each special bot
  const demo = Object.assign({}, DEFAULT_BOT, { chassis: 'rover', wheels: 'std', tires: 'allterrain', motor: 'std', battery: 'small', drive: 'rwd' });
  $$('#modal canvas[data-skin]').forEach(cv => { const cfg = Object.assign({}, demo, { skin: cv.dataset.skin }), sp = botSpec(cfg), g = cv.getContext('2d'), wy = -(sp.ch.ht / 2 - 0.1); g.setTransform(52, 0, 0, -52, 110, 118); drawBot(g, cfg, sp, { x: 0, y: sp.r - wy, a: 0, wheels: [{ x: -sp.wheelDX, y: sp.r, a: 0.4 }, { x: sp.wheelDX, y: sp.r, a: 0.4 }] }, { look: 0.5, t: 1.3 }); });
}
/* A coin code from the teacher: worth coins once per player */
function coinCodeDialog() {
  askText({ title: '🎟️ Coin code', text: 'Type the code your teacher gave you.', label: 'Coin code', max: 30, ok: 'Redeem' }, v => {
    const k = coinCodeKey(v), w = Wallet.get();
    if (!v.trim()) return storeDialog();
    if (!k) { storeDialog(); return toast('That code did not work. Check the spelling.'); }
    if (w.codes[k]) { storeDialog(); return toast('You have already used that code.'); }
    w.codes[k] = 1; w.coins += COIN_CODES[k]; Wallet.save(w); sfx('cp'); storeDialog(); toast(`🪙 +$${COIN_CODES[k]} coins! You now have $${w.coins}.`);
  });
}
function howTo() {
  modal(`<h2>How to play</h2><p><b>1. Scout the course.</b> The shop shows what is ahead: hills, ice, gaps, crates.<br><b>2. Build your bot.</b> Pick a chassis, wheels, tires, motor, gearing, battery and gadgets. Stay inside the budget.<br><b>3. Send it.</b> Drive to the finish flag. Watch your health: long falls and hard crashes break the bot.<br><b>4. Improve.</b> Go back to the shop, change one thing, and try again.<br><b>5. Earn coins.</b> Every level you beat pays coins, and finishing a whole section pays a big bonus. Spend them in the Store.</p>
  <p>🎮 <b>Controller:</b> plug one in and press any button. Stick, D-pad or triggers drive. <b>Y</b> turns around, <b>Back</b> is checkpoint, <b>Start</b> pauses. Your gadgets go on A, X, B, RB, LB in the order you fitted them; the corner of the screen shows which is which. In menus, the stick moves, <b>A</b> picks, <b>B</b> goes back and LB / RB switch tabs.</p>
  <div class="keys"><kbd>→ / D</kbd><span>Drive forward</span><kbd>← / A</kbd><span>Reverse</span><kbd>E</kbd><span>Grapple Hook: grab or let go. Hold <b>↑</b> to reel in, <b>↓</b> to let rope out, <b>← →</b> to swing.</span>${PARTS.gadgets.filter(g => g.key && g.id !== 'hook').map(g => `<kbd>${g.key}</kbd><span>${g.name}: ${g.act.toLowerCase()}</span>`).join('')}<kbd>Tab</kbd><span>Turn around, so your tools point the other way</span><kbd>Enter</kbd><span>At a pit stop: swap gadgets</span><kbd>R</kbd><span>Back to the last checkpoint (+${RESET_PENALTY} seconds)</span><kbd>Backspace</kbd><span>Restart the course</span></div>
  <div class="acts"><button class="primary" data-m="x" data-focus>Got it</button></div>`);
}
function teacherNotes() {
  modal(`<h2>For teachers</h2><p>Every run is one turn of the engineering design loop: <b>ask</b> what the course demands, <b>plan</b> a build inside a budget, <b>test</b> it, read the evidence, and <b>improve</b>.</p>
  <p><b>The physics is real, not scripted.</b> Torque, gearing, wheel size, weight and friction are simulated, so the trade-offs students find are the true ones:</p>
  <ul style="color:var(--dim)"><li>Pushing force = torque ÷ wheel radius. Bigger wheels are faster but push less.</li><li>Gearing trades speed for torque. You never get both for free.</li><li>Traction = grip × weight on the driven wheels. Ballast and all-wheel drive help a strong motor actually use its strength.</li><li>Light bots jump higher and glide farther. Heavy bots push harder.</li></ul>
  <p><b>Ways to use it</b></p><ul style="color:var(--dim)"><li><b>One-variable tests.</b> Change only the gearbox, run Hill Climb three times, and graph time against gear.</li><li><b>Budget challenge.</b> Who can beat a course with the cheapest bot?</li><li><b>Course design.</b> Students build a course, prove it can be beaten, then trade share codes or links. A good course has more than one solution.</li><li><b>Notebook.</b> The Engineer's Notebook logs every attempt with the build and the coach's diagnosis. It prints.</li></ul>
  <p><b>Nothing is pre-picked.</b> Students start with an empty build bay, and the course info lists what is out there without saying what to buy. The coach (Settings) only explains a failure after it happens.</p><p><b>Players.</b> Each student makes a name and password, and their bot, medals, notebook and courses are saved separately on this computer. The teacher area in Settings resets a forgotten password without touching their work.</p><p>Everything saves on this computer only. No accounts, no data leaves the device.</p><div class="acts"><button class="primary" data-m="x" data-focus>Close</button></div>`);
}
function notebook() {
  const log = Store.get('log', []);
  modal(`<h2>📓 Engineer's notebook</h2><p>Your last ${log.length} test runs. Good engineers change one thing at a time and write down what happened.</p>
  ${log.length ? `<table><tr><th>Course</th><th>Build</th><th>Result</th><th>What we learned</th></tr>${log.slice().reverse().map(l => `<tr><td>${esc(l.course)}</td><td>${esc(l.build)}</td><td>${esc(l.result)}</td><td>${esc(l.notes)}</td></tr>`).join('')}</table>` : '<p>No runs yet. Go build something!</p>'}
  <div class="acts"><button class="primary" data-m="x" data-focus>Close</button><button data-m="print">🖨 Print</button><button id="clearLog" class="danger">Clear notebook</button></div>`);
  $('#clearLog').onclick = () => { if (confirm('Erase the whole notebook?')) { Store.set('log', []); closeModal(); } };
}
function shareDialog(c) {
  const code = courseToCode(c), link = location.href.split('#')[0] + '#c=' + code;
  modal(`<h2>Share “${esc(c.name)}”</h2><p>Send a friend this link, or have them paste the code into <b>Load a course code</b>.${c.par ? ` Your time to beat: <b>${fmtT(c.par)}s</b>.` : ' Tip: beat your own course first so friends have a time to chase.'}</p>
  <textarea readonly id="shareTxt" aria-label="Course code">${code}</textarea>
  <div class="acts"><button class="primary" id="cpLink" data-focus>Copy link</button><button id="cpCode">Copy code</button><button id="cpFile">💾 Save file</button><button data-m="x">Close</button></div>`);
  const copy = (txt, what) => { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(what + ' copied!'), () => { $('#shareTxt').value = txt; $('#shareTxt').select(); toast('Press Ctrl+C to copy'); }); };
  $('#cpFile').onclick = () => { if (taskOf(c)) saveTaskFile(c.task); else saveCourseFile(c); };
  $('#cpLink').onclick = () => copy(link, 'Link'); $('#cpCode').onclick = () => copy(code, 'Code');
}
function importCourse(code) {
  const c = codeToCourse(code); delete c.task; delete c.vsig;
  if (loadMyCourses().some(m => m.id === c.id) || BUILTIN.some(b => b.id === c.id)) c.id = newCourse(1).id;
  saveMyCourse(c); return c;
}
function importDialog() {
  modal(`<h2>Load a course code</h2><p>Paste a code that starts with <b>BOT1.</b></p><textarea id="impTxt" data-focus aria-label="Paste course code"></textarea><p>Or pick a saved course file: <input type="file" id="impFile" accept=".txt,text/plain" aria-label="Course file"></p><div class="acts"><button class="primary" id="impGo">Load course</button><button data-m="x">Cancel</button></div>`);
  $('#impFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#impTxt').value = (String(r.result).match(/BOT1\.[A-Za-z0-9_\-]+/) || [''])[0]; if (!$('#impTxt').value) toast('That file has no course in it.'); else $('#impGo').click(); }; r.readAsText(f); };
  $('#impGo').onclick = () => { try { const c = importCourse($('#impTxt').value); closeModal(); showHome(); toast(`Loaded “${c.name}”`); } catch (e) { toast('That code did not work. Check you copied all of it.'); } };
}

/* ================= Progress files ================= */
function backupFile() {
  const who = myName(), safe = t => t.replace(/[\\/:*?"<>|]+/g, ' ').trim(), file = `Bot Shop progress - ${safe(who)}.txt`;
  const txt = `Bot Assembly Shop progress file\r\nPlayer: ${who}\r\nSaved: ${new Date().toLocaleString()}\r\n\r\nTo use it: on the Bot Assembly Shop sign-in screen choose "Have a progress file? Load it here" and pick this file. You will need this player's password.\r\n\r\n${packSave(Store.user)}\r\n`;
  const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); el.download = file; document.body.appendChild(el); el.click(); setTimeout(() => { URL.revokeObjectURL(el.href); el.remove(); }, 2000);
  modal(`<h2>💾 Progress saved</h2><p>Your file is called</p><p style="font-size:18px;color:var(--ink)"><b>${esc(file)}</b></p><p>It is in this computer's <b>Downloads</b> folder. Keep it somewhere safe, like your Google Drive. It holds your medals, coins, bots and courses.</p><div class="acts"><button class="primary" data-m="x" data-focus>OK</button></div>`);
}
function restoreDialog(txt) {
  const o = readSave(txt); if (!o) return toast('That is not a Bot Assembly Shop progress file.');
  const id = Players.id(o.p.name), here = Players.all()[id];
  askText({ title: `Load ${o.p.name}'s progress`, text: `Type ${esc(o.p.name)}'s password.${here ? ' <b>This replaces the ' + esc(o.p.name) + ' already on this computer</b> with what is in the file.' : ''}`, type: 'password', label: 'Password', ok: 'Load progress', cancel: () => showLogin() }, pw => {
    if (scramble(o.p.salt + '|' + pw) !== o.p.hash) { toast('That is not the right password for this file.'); return showLogin(); }
    const nid = restoreSave(o); if (!nid) { toast('This computer could not save the file.'); return showLogin(); }
    signIn(nid); toast(`Welcome back, ${o.p.name}! Progress loaded.`);
  });
}

/* ================= Course assignments ================= */
const myName = () => (Players.all()[Store.user] || {}).name || 'Player';
const taskCourse = id => loadMyCourses().find(c => c.task === id) || null;
function startTask(id) {
  const t = TASKS.find(k => k.id === id); let c = taskCourse(id);
  if (!c) { c = newCourse(t.len + 20); c.author = myName(); c.name = t.name; c.kind = t.kind; c.task = t.id; c.desc = t.text; for (let x = 0; x < c.w; x++) for (let y = 0; y < 10; y++) tset(c, x, y, tcode(1, DIRT)); c.objs.push({ t: 'start', x: 5.5, y: 10 }, { t: 'finish', x: c.w - 6.5, y: 10 }); saveMyCourse(c); }
  openEditor(c); taskDialog(c);
}
const taskListHTML = c => `<ul class="tl">${taskCheck(c).map(k => `<li class="${k.ok ? 'ok' : ''}">${k.ok ? '✅' : '⬜'} ${k.label}${k.have != null && !k.ok ? ` <i>(you have ${k.have})</i>` : ''}</li>`).join('')}</ul>`;
function taskDialog(c) {
  const t = taskOf(c); if (!t) return; const done = taskDone(c);
  modal(`<h2>📋 ${esc(t.name)}</h2><p>${t.text}</p>${taskListHTML(c)}<p style="font-size:13px">The pieces on this list are <b>free</b> while you build this course. When every box is ticked, go to the home screen and press <b>💾 Save file</b>, then put the file in the class Google Drive folder.</p>
    <div class="acts"><button class="primary" data-m="x" data-focus>${done ? 'All done!' : 'Keep building'}</button></div>`);
}
/* the file a student hands in: named after the course and their sign-in name */
/* wipe a built course's recorded time (and the player's own best on it) so a new one can be set */
function resetCourseTime(c) {
  if (!c) return; const t = taskOf(c);
  if (!confirm(`Reset the time on "${c.name}"?${t ? ' You will need to beat it again before you can save the file.' : ' The next time you beat it sets the new time.'}`)) return;
  c.par = null; c.vsig = ''; saveMyCourse(c); const best = Store.get('best', {}); delete best[c.id]; Store.set('best', best);
  showHome(); toast('Time reset. Press ✏️ Edit, then ▶ Test it, to set a new one.');
}
/* any course a player built can be saved as a file, named after the course and their sign-in name */
function saveCourseFile(c) {
  const who = myName(), safe = s => s.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Course', file = `${safe(c.name)} - ${safe(who)}.txt`, tested = !!c.par && (!c.vsig || c.vsig === courseSig(c));
  const txt = `Bot Assembly Shop course\r\nCourse: ${c.name}\r\nBuilt by: ${c.author || who}\r\nSaved by: ${who}\r\n${tested ? `Builder's time: ${fmtT(c.par)}s` : 'Not test-driven yet'}\r\n\r\nTo play it: open Bot Assembly Shop, choose "Load a course code", then pick this file or paste the line below.\r\n\r\n${courseToCode(c)}\r\n`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = file; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  modal(`<h2>💾 Saved!</h2><p>Your file is called</p><p style="font-size:18px;color:var(--ink)"><b>${esc(file)}</b></p><p>Look in this computer's <b>Downloads</b> folder. You can add it to the class <b>Google Drive</b> folder, or keep it as a spare copy.</p>${tested ? '' : '<p style="color:var(--o)">Heads up: you have not beaten this course since you last changed it. The file says so.</p>'}<div class="acts"><button class="primary" data-m="x" data-focus>OK</button></div>`);
}
function saveTaskFile(id) {
  const c = taskCourse(id), t = TASKS.find(k => k.id === id); if (!c || !taskDone(c)) return toast('Tick every box on the list first.');
  const who = myName(), safe = s => s.replace(/[\\/:*?"<>|]+/g, ' ').trim(), file = `${safe(t.name)} - ${safe(who)}.txt`;
  const txt = `Bot Assembly Shop course\r\nCourse: ${t.name}\r\nBuilt by: ${who}\r\nBuilder's time: ${fmtT(c.par)}s\r\n\r\nTo play it: open Bot Assembly Shop, choose "Load a course code", then pick this file or paste the line below.\r\n\r\n${courseToCode(c)}\r\n`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = file; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  const w = Wallet.get(); w.turned = w.turned || {}; w.turned[id] = Date.now(); Wallet.save(w);
  modal(`<h2>💾 Saved!</h2><p>Your file is called</p><p style="font-size:18px;color:var(--ink)"><b>${esc(file)}</b></p><p>Look in this computer's <b>Downloads</b> folder. Now open the class <b>Google Drive</b> folder and drag the file in.</p><div class="acts"><button class="primary" data-m="x" data-focus>OK</button></div>`);
  showHome();
}
function tasksHTML() {
  const w = Wallet.get(), turned = w.turned || {};
  return `<div class="sect" id="tasks"><h2>📋 Course assignments<small>Build these five courses. The pieces each one needs are free while you build it. Finish the list, save the file, then add it to the class Google Drive.</small></h2><div class="cards tasks">${TASKS.map((t, i) => {
    const c = taskCourse(t.id), list = c ? taskCheck(c) : [], ok = list.filter(k => k.ok).length, done = c && taskDone(c);
    return `<div class="card task${done ? ' done' : ''}"><div class="body"><h3>${i + 1}. ${esc(t.name)}</h3><p>${t.text}</p>
      <ul class="tl"><li>At least ${t.len} m long</li>${t.need.map(n => `<li>${n.tile ? `${n.label}: ${n.n}+ squares` : n.any ? `${n.label} (any)` : `${OBJ[n.t].icon} ${OBJ[n.t].name}${n.n > 1 ? ' × ' + n.n : ''}`}</li>`).join('')}<li>Beat it yourself</li></ul>
      <div class="meta"><span>${!c ? 'Not started' : done ? '✅ Ready to save' : `${ok} of ${list.length} done`}</span><span>${turned[t.id] ? '💾 File saved' : ''}</span></div>
      <div class="row"><button class="small${done ? '' : ' primary'}" data-task="${t.id}">${c ? '✏️ Keep building' : '▶ Start building'}</button><button class="small${done ? ' primary' : ''}" data-tsave="${t.id}" ${done ? '' : 'disabled title="Tick every box first"'}>💾 Save file</button>${c && (c.par || bestOf(c.id)) ? `<button class="small" data-treset="${t.id}" title="Wipe the recorded time so you can set a new one">⏱ Reset time</button>` : ''}</div></div></div>`; }).join('')}</div></div>`;
}

/* ================= Shop (garage) ================= */
function showGarage(course, from) {
  App.course = course; botSpec.open = !course.builtin; App.from = from || App.from; setMode('garage'); App.G = null;
  const k = course.kind;
  $('#garage').innerHTML = `<div class="stripe"></div>
  <div class="gtop"><button data-g="back">← ${App.from === 'editor' ? 'Editor' : 'Courses'}</button><div><h2>Assembly Shop</h2><div style="font-size:13px;color:var(--dim)">Building for <b style="color:var(--ink)">${esc(course.name)}</b> <span class="tag ${course.boss ? 'boss' : course.group || k}">${course.boss ? 'legendary' : course.group || k}</span></div></div>
    <div class="sp"></div><div class="budget" id="gBudget"></div><button class="go" data-g="go" id="gGo">Send it ▶</button></div>
  <div class="gbody"><div class="gcol gleft"><canvas id="preview" width="660" height="420"></canvas>
      <div class="namerow"><input type="text" id="gName" maxlength="16" aria-label="Bot name" placeholder="Name your bot" value="${esc(App.cfg.name)}"><button class="small" data-g="strip" title="Take every part off and start again">🧹 Start over</button></div>
      <div class="tabs"><button data-tab="stats">📊 Stats</button><button data-tab="paint">🎨 Paint shop</button></div>
      <div id="gStats"></div><div id="gPaint" class="paint"></div></div>
    <div class="gcol" id="gParts"></div>
    <div class="gcol gright"><h3>What is out there</h3><canvas id="mini" width="560" height="140"></canvas><p style="font-size:13px;color:var(--dim);margin:8px 0 0">${esc(course.desc || '')}</p>
      ${rulesText(course.rules).length ? `<div class="rules"><b>📜 Course rules</b><ul>${rulesText(course.rules).map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}<div id="gPerk"></div><div class="chips">${analyzeCourse(course).map(i => `<span>${i[0]} ${i[1]}</span>`).join('')}</div><div id="gCoach"></div>
      <label class="chk"><input type="checkbox" id="gFree" ${App.free ? 'checked' : ''}> Free build (no budget, no medals)</label></div></div>`;
  drawMini($('#mini'), course);
  $('#gName').oninput = e => { App.cfg.name = e.target.value; saveCfg(); };
  $('#gFree').onchange = e => { App.free = e.target.checked; refreshGarage(); };
  if (SET().coach && App.lastTips && App.lastTips.id === course.id) $('#gCoach').innerHTML = `<div class="coach"><b>🧑‍🔧 Coach, after your last run:</b><ul>${App.lastTips.tips.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  bindPaint($('#gPaint'));
  refreshGarage();
}
const saveCfg = () => Store.set('bot', App.cfg);
function rulesText(r) {
  if (!r) return []; const t = [];
  if (r.slots) t.push(`Only <b>${r.slots}</b> gadget${r.slots > 1 ? 's' : ''} at a time. Swap at a pit stop.`);
  if (r.energy) t.push(`The battery holds <b>${r.energy} kJ</b> at most, whichever one you buy.`);
  if (r.drain) t.push('The battery <b>drains the whole time</b>, even standing still. Find the chargers.');
  if (r.dark) t.push('It is <b>dark</b>. You only see what is near the bot.');
  return t;
}
function refreshGarage() {
  const cfg = App.cfg, c = App.course, s = botSpec(cfg, c.rules);
  { const pk = cfg.skin && perkText(cfg.skin), el = $('#gPerk'); if (el) el.innerHTML = !pk ? '' : c.builtin ? `<div class="rules perk">⭐ Your ${esc(SKINS.find(k => k.id === cfg.skin).name)} perk (${pk}) is switched off on the built-in levels. It works in the sandbox.</div>` : `<div class="rules perk on">⭐ ${esc(SKINS.find(k => k.id === cfg.skin).name)} perk is ON here: free ${pk}. No slots, weight or cost.</div>`; }
  cfg.upgrades = s.upgrades.map(g => g.id);
  cfg.gadgets = s.gadgets.map(g => g.id);
  const sel = (key, p) => cfg[key] === p.id;
  const sec = (title, why, body) => `<div class="psec"><h3>${title}</h3><div class="why">${why}</div>${body}</div>`;
  const cards = (key, list, info) => `<div class="parts">${list.map(p => `<button class="part ${sel(key, p) ? 'on' : ''}" data-k="${key}" data-id="${p.id}" aria-pressed="${sel(key, p)}"><b><span>${p.icon ? p.icon + ' ' : ''}${p.name}</span><em>${p.cost ? '$' + p.cost : 'free'}</em></b><span>${p.desc}</span><i>${info(p)}</i></button>`).join('')}</div>`;
  const g = s.ge;
  const sc = $('#gParts'), keep = sc.scrollTop;
  sc.innerHTML =
    sec('1. Chassis', 'The frame everything bolts onto. Bigger frames carry more gadgets and take more hits, but weigh more.', cards('chassis', PARTS.chassis, p => `${p.mass} kg · ${p.slots} gadgets · ${p.up} upgrades · ${p.hp} health`)) +
    sec('2. Wheels', 'Big wheels roll over obstacles and go faster. Small wheels turn the same motor into more push.', cards('wheels', PARTS.wheels, p => `${Math.round(p.r * 200)} cm across · ${p.mass} kg each`)) +
    sec('3. Tires', 'Grip is what turns motor power into motion. No grip, no go.', cards('tires', PARTS.tires, p => `Grip ${p.mu.toFixed(2)} · on ice ${p.ice.toFixed(2)}`)) +
    sec('4. Motor', 'Speed is how fast it spins. Torque is how hard it twists.', cards('motor', PARTS.motor, p => `Speed ${p.speed} · Torque ${p.torque} · ${p.mass} kg`)) +
    sec('5. Gearbox', 'Gears trade speed for torque. Slide toward Tractor to climb and push. Slide toward Overdrive to go fast.',
      `<div class="gearrow"><span>🐇 Speed</span><input type="range" min="0" max="${PARTS.gear.length - 1}" step="1" value="${cfg.gear}" id="gGear" aria-label="Gear ratio"><span>Torque 🐂</span></div>
       <div class="gearinfo"><b>${g.name}</b> gear: wheel speed ×${(1 / g.ratio).toFixed(2)}, torque ×${g.ratio.toFixed(2)}</div>`) +
    sec('6. Battery', 'Strong motors working hard drain it fast. A dead battery ends the run.', cards('battery', PARTS.battery, p => `${p.energy} kJ · ${p.mass} kg`)) +
    sec('7. Drive', 'Which wheels does the motor turn?', cards('drive', PARTS.drive, p => p.mass ? `+${p.mass} kg` : 'No extra weight')) +
    sec(`8. Gadgets <span style="color:var(--dim);font-weight:500;text-transform:none;letter-spacing:0">(${s.slots >= 99 ? s.gadgets.length + ' fitted · no limit in the sandbox' : s.gadgets.length + ' of ' + s.slots + ' slots used'})</span>`, 'Tools and tricks you switch on for special problems. Your chassis decides how many you can carry' + (c.rules && c.rules.slots ? ', and this course has its own limit.' : '.'),
      ['Tools', 'Movement', 'Helpers'].map(cat => `<div class="gcat">${cat}</div><div class="parts">${PARTS.gadgets.filter(p => p.cat === cat).map(p => `<button class="part ${s.has[p.id] ? 'on' : ''}" data-k="gadget" data-id="${p.id}" aria-pressed="${!!s.has[p.id]}"><b><span>${p.icon} ${p.name}</span><em>$${p.cost}</em></b><span>${p.desc}</span><i>${p.mass} kg${p.key ? ' · key: ' + p.key : ''}</i></button>`).join('')}</div>`).join('')) +
    sec(`9. Upgrades <span style="color:var(--dim);font-weight:500;text-transform:none;letter-spacing:0">(${s.upSlots >= 99 ? s.upgrades.length + ' fitted · no limit in the sandbox' : s.upgrades.length + ' of ' + s.upSlots + ' slots used'})</span>`, 'Upgrades make the bot itself better: tougher, grippier, more efficient. They are always on and have their own slots.',
      `<div class="parts">${PARTS.upgrades.map(p => `<button class="part ${s.has[p.id] ? 'on' : ''}" data-k="upgrade" data-id="${p.id}" aria-pressed="${!!s.has[p.id]}"><b><span>${p.icon} ${p.name}</span><em>$${p.cost}</em></b><span>${p.desc}</span><i>${p.mass ? p.mass + ' kg' : 'No extra weight'}</i></button>`).join('')}</div>`);
  sc.scrollTop = keep;
  $('#gGear').oninput = e => { cfg.gear = +e.target.value; saveCfg(); refreshGarage(); $('#gGear').focus(); };
  const over = !App.free && s.cost > c.budget;
  $('#gBudget').className = 'budget' + (over ? ' over' : '');
  $('#gBudget').innerHTML = App.free ? `<div>Free build · cost <b>$${s.cost}</b></div>` : `<div>Budget: <b>$${s.cost}</b> of $${c.budget} ${over ? '— over budget!' : ''}</div><div class="bar"><i style="width:${clamp(s.cost / c.budget * 100, 0, 100)}%"></i></div>`;
  $('#gGo').disabled = over || !s.ready; $('#gGo').title = !s.ready ? 'Your bot still needs ' + s.missing.join(', ') + '.' : over ? 'Your bot costs more than the budget. Swap something for a cheaper part.' : '';
  $$('#garage .tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === App.gtab));
  $('#gStats').style.display = App.gtab === 'stats' ? '' : 'none'; $('#gPaint').style.display = App.gtab === 'paint' ? '' : 'none';
  const stat = (label, val, frac, note, tip) => `<div class="stat" title="${tip}"><div class="l"><span>${label}</span><b>${val}</b></div><div class="bar"><i style="width:${clamp(frac * 100, 2, 100)}%"></i></div>${note ? `<small>${note}</small>` : ''}</div>`;
  $('#gStats').innerHTML = !s.ready
    ? `<div class="coach"><b>Empty build bay.</b> Your bot still needs:<ul>${s.missing.map(m => `<li>${m}</li>`).join('')}</ul></div><p style="font-size:13px;color:var(--dim)">Parts so far: $${s.cost}. The numbers show up once it can drive.</p>`
    : stat('Weight', Math.round(s.mass) + ' kg', s.mass / 300, '', 'Heavy bots grip and push better but accelerate, climb and jump worse.') +
    stat('Top speed', Math.round(s.topSpeed * MPH) + ' mph', s.topSpeed / 30, '', 'Motor speed ÷ gear ratio × wheel size.') +
    stat('Pushing force', Math.round(s.push) + ' N', s.push / 2200, s.T / s.r > s.push + 1 ? 'Limited by grip. The motor is stronger than the tires can use.' : 'Limited by torque. The tires could handle more.', 'The smaller of: torque ÷ wheel radius, or grip × weight on the driven wheels.') +
    stat('Steepest hill', Math.round(s.climbDeg) + '°', s.climbDeg / 60, `Limited by ${s.limitedBy}.`, 'The steepest slope this bot can climb from a standstill. Steep ramps on the courses are 45°. Gentle ramps are about 27°.') +
    stat('Battery', s.energy + ' kJ', s.energy / 650, '', 'How much energy you carry.') +
    stat('Health', s.hp + (s.has.armor ? ' (armored)' : ''), s.hp / 220, '', 'How much damage the frame takes before it breaks.');
}
/* ---------- Paint shop: colours, patterns, faces, hats, words and pictures ---------- */
const Pad = { open: false, px: new Array(144).fill(''), col: '#ff5a36' };
const PAD_COLS = ['#ff5a36', '#ffc21a', '#7bd13b', '#2ad4c0', '#4d8dff', '#b46bff', '#ff6fb5', '#ffffff', '#20242b', '#8a5a2b'];
function paintHTML() {
  const c = App.cfg, lock = id => Wallet.owns(id) ? '' : `<span class="lk">🔒$${PRICE[id]}</span>`;
  const sw = (key, cur) => `<div class="swatches">${BOT_COLORS.map(col => `<button style="background:${col}" class="${cur === col ? 'on' : ''}${Wallet.owns('color:' + col) ? '' : ' locked'}" data-p="${key}" data-v="${col}" data-lock="color:${col}" aria-label="${key} ${col}${Wallet.owns('color:' + col) ? '' : ', locked, $' + PRICE['color:' + col]}">${Wallet.owns('color:' + col) ? '' : '🔒'}</button>`).join('')}${Wallet.owns('anycolor') ? `<input type="color" data-pc="${key}" value="${/^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#ffc21a'}" aria-label="Pick any ${key} colour" title="Pick any colour">` : `<button class="anyc" data-pa="anycolor" title="Unlock the colour picker">🎨🔒$${PRICE.anycolor}</button>`}</div>`;
  const opts = (key, list) => `<div class="opts">${list.map(o => `<button class="${(c[key] || list[0][0]) === o[0] ? 'on' : ''}" data-p="${key}" data-v="${o[0]}" data-lock="${key}:${o[0]}">${o[1]}${lock(key + ':' + o[0])}</button>`).join('')}</div>`;
  return `<h4>Body style</h4><div class="opts"><button class="${!c.skin ? 'on' : ''}" data-p="skin" data-v="">Standard</button>${SKINS.map(k => `<button class="${c.skin === k.id ? 'on' : ''}" data-p="skin" data-v="${k.id}" data-lock="skin:${k.id}" style="border-color:${c.skin === k.id ? '' : TIER[k.tier][1] + '66'}" title="${TIER[k.tier][0]}: ${k.desc} Sandbox perk: ${perkText(k.id)}">${k.name}${lock('skin:' + k.id)}</button>`).join('')}</div>
    <h4>Body colour</h4>${sw('color', c.color)}<h4>Trim and pattern colour</h4>${sw('color2', c.color2)}<h4>Wheel colour</h4>${sw('hub', c.hub)}
    <h4>Pattern</h4>${opts('pattern', LOOKS.pattern)}<h4>Eyes</h4>${opts('eyes', LOOKS.eyes)}<h4>On top</h4>${opts('topper', LOOKS.topper)}
    <h4>Words on the flag</h4><input type="text" id="pWords" maxlength="14" placeholder="Type a slogan" value="${esc(c.words || '')}" aria-label="Words on your bot">
    <h4>Picture</h4><div class="stick">${LOOKS.stickers.map((e, i) => `<button class="${c.pic === e ? 'on' : ''}${i >= FREE_STICKERS && !Wallet.owns('stickers') ? ' locked' : ''}" data-p="pic" data-v="${e}" ${i >= FREE_STICKERS ? 'data-lock="stickers"' : ''} aria-label="Sticker ${e}">${e}</button>`).join('')}</div>${Wallet.owns('stickers') ? '' : `<p style="font-size:12.5px;color:var(--dim);margin:6px 0 0">The faded stickers come in the Sticker Pack ($${PRICE.stickers}).</p>`}
    <div class="opts" style="margin-top:8px"><button data-pa="upload">📷 Use a photo</button><button data-pa="pad">${Pad.open ? 'Close drawing pad' : '✏️ Draw your own'}</button>${c.pic ? '<button data-pa="nopic">Remove picture</button>' : ''}</div>
    <input type="file" id="pFile" accept="image/*" hidden>
    ${Pad.open ? `<div class="pad"><canvas id="pPad" width="216" height="216" aria-label="Drawing pad"></canvas><div><div class="swatches">${PAD_COLS.map(col => `<button style="background:${col}" class="${Pad.col === col ? 'on' : ''}" data-pad="${col}" aria-label="Draw with ${col}"></button>`).join('')}<button class="${Pad.col === '' ? 'on' : ''}" data-pad="" style="background:#0e1217;font-size:11px" aria-label="Eraser">🧽</button></div><div class="opts" style="margin-top:8px"><button data-pa="usepad" class="primary">Put it on my bot</button><button data-pa="clearpad">Clear</button></div></div></div>` : ''}`;
}
function drawPad() {
  const pc = $('#pPad'); if (!pc) return; const g = pc.getContext('2d'); g.fillStyle = '#0e1217'; g.fillRect(0, 0, 216, 216);
  for (let i = 0; i < 144; i++) { g.fillStyle = Pad.px[i] || ((i + (i / 12 | 0)) % 2 ? '#1c232d' : '#252e3a'); g.fillRect((i % 12) * 18, (i / 12 | 0) * 18, 18, 18); }
}
function bindPaint(root) {
  const cfg = App.cfg, redraw = () => { root.innerHTML = paintHTML(); drawPad(); wire(); }, set = (k, v) => { cfg[k] = v; saveCfg(); redraw(); };
  const wire = () => {
    $('#pWords', root).oninput = e => { cfg.words = e.target.value; saveCfg(); };
    $$('[data-pc]', root).forEach(el => el.onchange = e => set(el.dataset.pc, e.target.value));
    $('#pFile', root).onchange = e => {
      const f = e.target.files[0]; if (!f) return; const rd = new FileReader();
      rd.onload = () => { const im = new Image(); im.onload = () => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), m = Math.min(im.width, im.height); g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 128, 128); set('pic', k.toDataURL('image/png')); }; im.src = rd.result; };
      rd.readAsDataURL(f);
    };
    const pc = $('#pPad', root); if (pc) {
      const dot = e => { const r = pc.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 12), y = Math.floor((e.clientY - r.top) / r.height * 12); if (x >= 0 && x < 12 && y >= 0 && y < 12) { Pad.px[y * 12 + x] = Pad.col; drawPad(); } };
      pc.onpointerdown = e => { pc.setPointerCapture(e.pointerId); Pad.down = true; dot(e); }; pc.onpointermove = e => { if (Pad.down) dot(e); }; pc.onpointerup = pc.onpointercancel = () => { Pad.down = false; };
    }
  };
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) { const go = () => set(b.dataset.p, b.dataset.p === 'pic' && cfg.pic === b.dataset.v ? '' : b.dataset.v), lk = b.dataset.lock; return lk && PRICE[lk] ? unlock(lk, lk === 'stickers' ? 'the Sticker Pack' : lk.startsWith('skin:') ? SKINS.find(k => 'skin:' + k.id === lk).name : 'this ' + lk.split(':')[0], go) : go(); }
    if (b.dataset.pa === 'anycolor') return unlock('anycolor', 'the colour picker', redraw);
    if (b.dataset.pad != null) { Pad.col = b.dataset.pad; return redraw(); }
    const a = b.dataset.pa;
    if (a === 'upload') $('#pFile', root).click(); else if (a === 'nopic') set('pic', ''); else if (a === 'pad') { Pad.open = !Pad.open; redraw(); }
    else if (a === 'clearpad') { Pad.px.fill(''); drawPad(); }
    else if (a === 'usepad') { const k = document.createElement('canvas'); k.width = k.height = 96; const g = k.getContext('2d'); Pad.px.forEach((col, i) => { if (col) { g.fillStyle = col; g.fillRect((i % 12) * 8, (i / 12 | 0) * 8, 8, 8); } }); set('pic', k.toDataURL('image/png')); }
  };
  redraw();
}
function paintDialog() {
  modal(`<h2>🎨 My bot</h2><canvas id="preview2" width="660" height="420" style="width:100%;height:190px;border-radius:12px;background:linear-gradient(#2a3442,#161b22)"></canvas>
    <div class="namerow"><input type="text" id="pName" maxlength="16" placeholder="Name your bot" aria-label="Bot name" value="${esc(App.cfg.name)}"></div>
    <div id="pPaint" class="paint"></div><div class="acts"><button class="primary" data-m="x" data-focus>Done</button></div>`);
  $('#pName').oninput = e => { App.cfg.name = e.target.value; saveCfg(); };
  bindPaint($('#pPaint'));
}
$('#garage').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const cfg = App.cfg;
  if (b.dataset.g === 'back') return App.from === 'editor' ? openEditor(App.course) : showHome();
  if (b.dataset.g === 'go') return startRun();
  if (b.dataset.tab) { App.gtab = b.dataset.tab; return refreshGarage(); }
  if (b.dataset.g === 'strip') { if (confirm('Take every part off this bot? Your paint job stays.')) { Object.assign(cfg, { chassis: null, wheels: null, tires: null, motor: null, battery: null, drive: null, gear: 2, gadgets: [], upgrades: [] }); saveCfg(); refreshGarage(); } return; }
  if (!b.dataset.k) return;
  const k = b.dataset.k, id = b.dataset.id;
  if (k === 'gadget' || k === 'upgrade') {
    const up = k === 'upgrade', list = up ? cfg.upgrades : cfg.gadgets, sp = botSpec(cfg, App.course.rules), slots = up ? sp.upSlots : sp.slots, i = list.indexOf(id);
    if (!sp.real.chassis) return toast('Pick a chassis first. Everything bolts onto it.');
    const clash = !up && i < 0 && App.course.builtin && clashWith(id, list);
    if (i >= 0) list.splice(i, 1);
    else if (clash) return toast(`The ${partName(id)} and the ${partName(clash)} cannot go on the same bot on the built-in levels. Take the ${partName(clash)} off first. (In the sandbox you can use both.)`);
    else if (list.length >= slots) return toast(up ? `No free upgrade slot. This chassis takes ${slots}. Remove one first.` : `No free slot. You can carry ${slots} gadget${slots > 1 ? 's' : ''} here. Remove one first.`);
    else list.push(id);
  } else {
    cfg[k] = id;
    if (k === 'chassis') { const sp = botSpec(cfg, App.course.rules); if (cfg.gadgets.length > sp.slots || cfg.upgrades.length > sp.upSlots) { cfg.gadgets.length = Math.min(cfg.gadgets.length, sp.slots); cfg.upgrades.length = Math.min(cfg.upgrades.length, sp.upSlots); toast('Smaller chassis: some things came off.'); } }
  }
  saveCfg(); refreshGarage();
  const again = $(`#gParts [data-k="${k}"][data-id="${id}"]`); if (again) again.focus({ preventScroll: true });
});
function renderPreview(ts, pc) {
  if (!pc) return; const c = pc.getContext('2d'), W = pc.width, H = pc.height, s = botSpec(App.cfg, App.course && App.mode === 'garage' ? App.course.rules : null), has = k => !!s.real[k];
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.fillStyle = '#0e1217'; c.fillRect(0, H - 54, W, 54); c.fillStyle = '#ffc21a'; for (let x = -20; x < W; x += 56) { c.beginPath(); c.moveTo(x, H - 54); c.lineTo(x + 28, H - 54); c.lineTo(x + 14, H - 44); c.lineTo(x - 14, H - 44); c.fill(); }
  if (!has('chassis') && !has('wheels')) { c.fillStyle = '#5b6470'; c.font = '700 30px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Empty build bay', W / 2, H / 2 - 30); c.font = '500 20px system-ui,sans-serif'; c.fillText('Pick a chassis to start building', W / 2, H / 2 + 6); return; }
  const tall = (App.cfg.words || App.cfg.pic) ? 2.6 : 1.6;
  const ppm = Math.min(150, W / (s.ch.len + s.r * 2 + (s.has.lance ? 5.4 : 3)), (H - 80) / (s.r * 2 + s.ch.ht + tall));
  c.setTransform(ppm, 0, 0, -ppm, W / 2, H - 54);
  const wy = -(s.ch.ht / 2 - 0.1), cy = s.r - wy + Math.sin(ts / 400) * 0.015, a = -ts / 900;
  if (!has('wheels')) { c.fillStyle = '#5b6470'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * s.wheelDX - 0.25, 0); c.lineTo(sx * s.wheelDX + 0.25, 0); c.lineTo(sx * s.wheelDX + 0.06, cy - s.ch.ht / 2); c.lineTo(sx * s.wheelDX - 0.06, cy - s.ch.ht / 2); c.fill(); } }
  drawBot(c, App.cfg, s, { x: 0, y: cy, a: 0, wheels: has('wheels') ? [{ x: -s.wheelDX, y: s.r, a }, { x: s.wheelDX, y: s.r, a }] : [] }, { look: Math.sin(ts / 1300), t: ts / 1000, noBody: !has('chassis'), noMotor: !has('motor'), noBatt: !has('battery') });
}

/* ================= Run ================= */
function startRun() {
  closeModal(); saveCfg(); if (!botSpec(App.cfg, App.course.rules).ready) return toast('Finish building your bot first.');
  App.G = makeGame(App.course, JSON.parse(JSON.stringify(App.cfg)));
  if (!App.G.finish) { toast('This course has no finish flag yet.'); return openEditor(App.course); }
  setMode('run'); App.paused = false; App.shown = false; App.acc = 0; App.edge = {};
  const p = App.G.bot.chassis.getPosition(); App.cam = { x: p.x + 4, y: p.y + 2, ppm: VH / 20 };
  $('#hTL .nm').textContent = App.course.name;
  startHud();
}
function startHud() {
  Gp.assign(App.G.spec.gadgets); const pad = Gp.on, pk = code => { const l = Gp.label(code); return pad && l ? ` <kbd class="pb">${l}</kbd>` : ''; };
  const s = App.G.spec, keys = [[pad ? '→ ← <kbd class="pb">Stick</kbd> <kbd class="pb">RT</kbd>' : '→ ←', 'Drive / reverse']], tb = (code, label, aria) => `<button data-key="${code}" aria-label="${aria}">${label}</button>`;
  let tR = '';
  for (const g of s.gadgets) if (g.key) { keys.push([g.key + pk(g.code), g.act]); tR += tb(g.code, g.icon, g.act); if (g.id === 'hook') { keys.push(['↑ ↓', 'Reel rope in / out'], ['→ ←', 'Swing while hanging']); tR += tb('ArrowUp', '⬆', 'Reel in'); } }
  keys.push(['Tab' + (pad ? ' <kbd class="pb">Y</kbd>' : ''), 'Turn around'], ['R' + (pad ? ' <kbd class="pb">Back</kbd>' : ''), `Checkpoint (+${RESET_PENALTY}s)`]); if (pad) keys.push(['<kbd class="pb">Start</kbd>', 'Pause']); tR += tb('Tab', '↔', 'Turn around');
  if (App.course.objs.some(o => o.t === 'pit')) keys.push(['Enter' + (pad ? ' <kbd class="pb">Y</kbd>' : ''), 'Swap gadgets at a pit stop']);
  $('#hBR').innerHTML = keys.map(k => `<div><kbd>${k[0]}</kbd>${k[1]}</div>`).join('');
  $('#hFuelBox').style.display = s.has.rocket ? '' : 'none'; $('#hAmmoBox').style.display = s.has.cannon ? '' : 'none'; $('#hHpBox').style.display = App.G.dmgOn ? '' : 'none';
  $('#tL').innerHTML = tb('ArrowLeft', '◀', 'Reverse') + tb('ArrowRight', '▶', 'Drive');
  $('#tR').innerHTML = tR + tb('KeyR', '⟲', 'Checkpoint');
}
/* Pit stop: swap gadgets in the middle of a run */
function pitDialog() {
  const G = App.G, c = App.course; App.paused = true; let pick = G.cfg.gadgets.slice();
  const draw = () => {
    const base = botSpec(Object.assign({}, G.cfg, { gadgets: [] }), G.rules), s = botSpec(Object.assign({}, G.cfg, { gadgets: pick }), G.rules), over = !App.free && s.cost > c.budget;
    modal(`<h2>🛠️ Pit stop</h2><p>Swap gadgets without leaving the course. You can carry <b>${base.slots >= 99 ? 'as many as you like' : base.slots}</b> here. Cost: <b style="color:${over ? 'var(--o)' : 'var(--ink)'}">$${s.cost}</b>${App.free ? '' : ' of $' + c.budget}${over ? ' — over budget!' : ''}</p>
      ${['Tools', 'Movement', 'Helpers'].map(cat => `<div class="gcat">${cat}</div><div class="opts">${PARTS.gadgets.filter(p => p.cat === cat).map(p => `<button class="${pick.includes(p.id) ? 'on' : ''}" data-pit="${p.id}" title="${esc(p.desc)}">${p.icon} ${p.name} $${p.cost}</button>`).join('')}</div>`).join('')}
      <div class="acts"><button class="primary" id="pitGo" ${over ? 'disabled' : ''} data-focus>Bolt them on ▶</button><button id="pitNo">Cancel</button></div>`);
    $$('#modal [data-pit]').forEach(b => b.onclick = () => { const id = b.dataset.pit, i = pick.indexOf(id); if (i >= 0) pick.splice(i, 1); else if (c.builtin && clashWith(id, pick)) return toast(`The ${partName(id)} and the ${partName(clashWith(id, pick))} cannot go on the same bot.`); else if (pick.length >= base.slots) return toast(`Only ${base.slots} at a time. Take one off first.`); else pick.push(id); draw(); });
    $('#pitNo').onclick = () => { closeModal(); App.paused = false; };
    $('#pitGo').onclick = () => { closeModal(); swapGadgets(G, pick); App.cfg.gadgets = G.cfg.gadgets.slice(); saveCfg(); App.paused = false; startHud(); };
  };
  draw();
}
function leaveRun() { if (App.from === 'editor') openEditor(App.course); else showHome(); }
$('#hTR').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; e.target.blur(); if (a === 'restart') startRun(); else if (a === 'shop') { logRun(false); showGarage(App.course, App.from); } else if (a === 'pause') togglePause(); });
function togglePause() { if (App.mode !== 'run' || App.G.done) return; App.paused = !App.paused; if (App.paused) modal(`<h2>Paused</h2><div class="acts"><button class="primary" id="unp" data-focus>Keep going</button><button data-m="retry">⟲ Restart</button><button data-m="shop">🔧 Back to the shop</button><button data-m="home">Quit</button></div>`), $('#unp').onclick = () => { closeModal(); App.paused = false; }; }
$('#touch').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); b.setPointerCapture(e.pointerId); App.keys[b.dataset.key] = true; App.edge[b.dataset.key] = true; });
for (const ev of ['pointerup', 'pointercancel']) $('#touch').addEventListener(ev, e => { const b = e.target.closest('button'); if (b) App.keys[b.dataset.key] = false; });
addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) return;
  if (App.mode === 'run') {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Backspace', 'Tab'].includes(e.code)) e.preventDefault();
    if ($('#modal').classList.contains('on')) { if (e.code === 'Escape' && App.paused) { closeModal(); App.paused = false; } return; }
    if (!e.repeat) App.edge[e.code] = true; App.keys[e.code] = true;
    if (e.code === 'Backspace') startRun(); if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && App.G.live.pit && !App.G.done) { e.preventDefault(); pitDialog(); }   // without this, the same Enter would press the dialog's first button
  } else if (App.mode === 'editor') edKey(e);
  else if (e.code === 'Escape') closeModal();
});
addEventListener('keyup', e => { App.keys[e.code] = false; });
addEventListener('blur', () => { App.keys = {}; });
function readInput() {
  const k = App.keys, e = App.edge;
  return { x: clamp(((k.ArrowRight || k.KeyD) ? 1 : 0) - ((k.ArrowLeft || k.KeyA) ? 1 : 0) + Gp.x, -1, 1), up: !!(k.ArrowUp || k.KeyW), down: !!(k.ArrowDown || k.KeyS), boost: !!(k.ShiftLeft || k.ShiftRight), hook: !!e.KeyE, jump: !!e.Space, right: !!e.KeyF, reset: !!e.KeyR, fire: !!e.KeyC, vault: !!e.KeyV, sledge: !!e.KeyB, shield: !!e.KeyJ, balloon: !!k.KeyN, grab: !!e.KeyG, horn: !!e.KeyH, magnet: !!k.KeyM, prop: !!k.KeyX, climb: !!k.KeyZ, turn: !!e.Tab, hover: !!k.KeyU, anchor: !!k.KeyY, drone: !!e.KeyQ, bridge: !!e.KeyL, bomb: !!e.KeyK, slowmo: !!e.KeyO, beacon: !!e.KeyI };
}
function coachTips(G) {
  const st = G.stats, s = G.spec, t = [], n = (v, w) => `${v} time${v > 1 ? 's' : ''}`;
  if (st.dead) t.push('Your <b>battery ran out</b>. Fit a bigger battery, or build lighter so the motor does less work.');
  if (st.stall > 1.2) t.push(`Your motor <b>stalled</b> for ${st.stall.toFixed(1)}s: it could not turn the wheels. You need more torque. Slide the gearbox toward Tractor, fit a stronger motor, or try smaller wheels.`);
  if (st.slip > 2) t.push(`Your wheels <b>spun without gripping</b> for ${st.slip.toFixed(1)}s. Grippier tires, All-Wheel Drive or Ballast will put that power on the ground.`);
  if (st.flips) t.push(`You <b>flipped over</b> ${n(st.flips)}. A longer chassis, Ballast, or easing off the power keeps you upright. A Roll Cage lets you recover.`);
  if (st.fell) t.push(`You <b>fell off</b> ${n(st.fell)}. Hit gaps faster, or bring a Grapple Hook, Vault Pole, Propeller or Glider Wing.`);
  if (st.smashed) t.push(`Your bot was <b>smashed</b> ${n(st.smashed)}. Long falls and hard crashes do damage. Slow down, or think about what would soften the hit.`);
  if (st.sank) t.push(`You <b>sank</b> ${n(st.sank)}. Pontoon Floats cross water. So does going over it.`);
  if (st.burned) t.push(`You <b>hit lava</b> ${n(st.burned)}. Look for a zip line or grapple point above it.`);
  if (G.done && G.done.win && !t.length) t.push(st.maxSpeed > s.topSpeed * 0.92 ? 'Clean run, and you were at <b>top speed</b> much of the way. A faster gear or bigger wheels could cut your time.' : 'Clean run! Can you do it faster, or with a cheaper bot?');
  if (!t.length) t.push('Look at where the bot got stuck. What did that spot demand: speed, torque, grip, or a gadget?');
  return t;
}
function logRun(win) {
  const G = App.G; if (!G || !G.started || G.logged) return; G.logged = true;
  const s = G.spec, tips = coachTips(G), log = Store.get('log', []);
  App.lastTips = { id: App.course.id, tips };
  log.push({ course: App.course.name, build: `${App.cfg.name}: ${s.ch.name}, ${s.wh.name} ${s.ti.name} wheels, ${s.mo.name}, ${s.ge.name} gear, ${s.ba.name}, ${s.dr.name}${s.gadgets.length ? ', gadgets: ' + s.gadgets.map(g => g.name).join(' + ') : ''}${s.upgrades.length ? ', upgrades: ' + s.upgrades.map(g => g.name).join(' + ') : ''} ($${s.cost}, ${Math.round(s.mass)} kg)`, result: win ? `Finished in ${fmtT(G.done.time)}s` + (G.resets ? ` (${G.resets} reset${G.resets > 1 ? 's' : ''})` : '') : 'Did not finish', notes: tips.join(' ').replace(/<[^>]+>/g, '') });
  Store.set('log', log.slice(-40));
}
function showResult() {
  const G = App.G, c = App.course, d = G.done; App.shown = true; logRun(d.win);
  const tips = SET().coach ? `<div class="coach"><b>🧑‍🔧 Coach says:</b><ul>${coachTips(G).map(t => `<li>${t}</li>`).join('')}</ul></div>` : '';
  const acts = `<div class="acts"><button class="primary" data-m="shop" data-focus>🔧 Back to the shop</button><button data-m="retry">⟲ Run it again</button><button data-m="home">${App.from === 'editor' ? 'Back to editor' : 'All courses'}</button></div>`;
  if (!d.win) return modal(`<h2>Out of power!</h2><p>${esc(App.cfg.name)} stopped before the finish.</p>${tips}${acts}`);
  let extra = '';
  if (App.free) extra = '<p>Free build run: no medal recorded.</p>';
  else {
    const medal = medalFor(c, d.time), best = Store.get('best', {}), old = best[c.id], rank = { gold: 3, silver: 2, bronze: 1, finish: 0 };
    if (!old || d.time < old.time) { best[c.id] = { time: d.time, medal: old && rank[old.medal] > rank[medal] ? old.medal : medal }; Store.set('best', best); extra = old ? `<p>New best! Your old time was ${fmtT(old.time)}s.</p>` : '';
      if (old && c.builtin) { const w = Wallet.get(), got = w.fast[c.id] || 0, pay = Math.min(fastPay(old.time, d.time), FAST_CAP - got); if (pay > 0) { w.fast[c.id] = got + pay; w.coins += pay; Wallet.save(w); extra += `<p class="pay">⏱️ Beat your own time: +$${pay} coins</p>`; } else extra += '<p style="font-size:13px">You have earned every time bonus this level pays.</p>'; } }
    else extra = `<p>Your best is still ${fmtT(old.time)}s.${c.builtin && (Wallet.get().fast[c.id] || 0) < FAST_CAP ? ' Beat it to earn bonus coins.' : ''}</p>`;
    if (c.medals) extra += `<p>🥇 under ${c.medals[0]}s · 🥈 under ${c.medals[1]}s</p>`;
    if (c.builtin) {   // coins: the first clear pays, and so does a better medal later
      const w = Wallet.get(), pay = levelPay(c, best[c.id].medal) - (w.paid[c.id] || 0), secId = c.boss ? 'boss' : sectionOf(c), sec = SECTIONS.find(x => x.id === secId);
      if (pay > 0) { w.coins += pay; w.paid[c.id] = levelPay(c, best[c.id].medal); extra += `<p class="pay">🪙 +$${pay} coins</p>`; }
      if (sec && !w.sec[secId] && BUILTIN.filter(k => (k.boss ? 'boss' : sectionOf(k)) === secId).every(k => best[k.id])) { w.sec[secId] = 1; w.coins += sec.bonus; extra += `<p class="pay">🏆 You finished every level in ${sec.name}! Bonus: +$${sec.bonus}</p>`; }
      { const golds = goldCount(best), sets = Math.floor(golds / GOLD_SET); if (sets > w.gold) { const n = sets - w.gold; w.gold = sets; w.coins += n * GOLD_BONUS; extra += `<p class="pay">🥇 ${sets * GOLD_SET} gold medals! Bonus: +$${n * GOLD_BONUS}</p>`; } else if (medal === 'gold') extra += `<p style="font-size:13px">🥇 ${golds} gold medal${golds === 1 ? '' : 's'}. ${GOLD_SET - golds % GOLD_SET} more for a $${GOLD_BONUS} bonus.</p>`; }
      Wallet.save(w); extra += `<p style="font-size:13px">You have $${w.coins}. Spend it in the Store.</p>`;
    }
    if (!c.builtin) { const mine = loadMyCourses().find(m => m.id === c.id); const sig = courseSig(c), changed = !!c.par && c.vsig !== sig; if (mine && App.from === 'editor' && (!c.par || changed || d.time < c.par)) { c.par = +d.time.toFixed(2); c.vsig = sig; saveMyCourse(c); if (changed) { const bb = Store.get('best', {}); bb[c.id] = { time: d.time, medal }; Store.set('best', bb); } extra += changed ? '<p>✔ You changed the course, so this is its new time to beat.</p>' : '<p>✔ Course verified! Your time is now the time to beat.</p>'; const w = Wallet.get(); if (!w.made[c.id]) { w.made[c.id] = 1; w.coins += 40; Wallet.save(w); extra += '<p class="pay">🪙 +$40 for building a course that can be beaten</p>'; } } }
    if (!c.builtin && App.from === 'editor' && taskOf(c)) { c.vsig = courseSig(c); saveMyCourse(c); extra += taskDone(c) ? '<p class="pay">📋 Assignment complete! Go to the home screen and press 💾 Save file.</p>' : '<p>📋 Test passed. Check the Assignment list for what is still missing.</p>'; }
    extra = `<div class="res"><div class="big">${MEDAL_ICON[medal]}</div><div><div class="tm">${fmtT(d.time)}s</div>${G.penalties ? `<div style="color:var(--o);font-size:13px">includes +${G.penalties}s for ${G.resets} reset${G.resets > 1 ? 's' : ''}</div>` : ''}</div></div>` + extra;
  }
  const nx = c.builtin && App.from !== 'editor' ? nextCourse(c) : null, acts2 = nx ? acts.replace('<div class="acts"><button class="primary" data-m="shop" data-focus>', `<div class="acts"><button class="primary" data-m="next" data-focus title="${esc(nx.name)}">Next course ▶</button><button data-m="shop">`) : acts;
  modal(`<h2>Course complete!</h2>${App.free ? `<div class="res"><div class="tm">${fmtT(d.time)}s</div></div>` : ''}${extra}${nx ? `<p style="font-size:13px">Up next: <b>${esc(nx.name)}</b></p>` : ''}${tips}${acts2}`);
}
function updateHUD() {
  const G = App.G, b = G.bot, s = G.spec, L = G.live;
  $('#hTL .tm').textContent = fmtT(G.clock + G.penalties);
  $('#hTL .pn').textContent = G.started ? (G.penalties ? `+${G.penalties}s penalties` : '') : 'Timer starts when you move';
  $('#hSpd').textContent = Math.round((L.speed || 0) * MPH);
  const e = b.energy / s.energy; $('#hBat').style.width = e * 100 + '%'; $('#hBat').style.background = e > 0.25 ? 'var(--g)' : 'var(--o)';
  $('#hLoad').style.width = (L.load || 0) * 100 + '%'; $('#hStall').classList.toggle('on', !!L.stall); $('#hSlip').classList.toggle('on', !!L.slip);
  if (s.has.rocket) $('#hFuel').style.width = clamp(b.fuel / 3, 0, 1) * 100 + '%';
  if (G.dmgOn) { const h = clamp(b.hp / s.hp, 0, 1); $('#hHp').style.width = h * 100 + '%'; $('#hHp').style.background = h > 0.35 ? 'var(--g)' : 'var(--o)'; }
  const ex = [], q = b.q, sec = v => Math.max(0, v).toFixed(1) + 's';
  if (s.has.prop) ex.push('Rotor ' + sec(q.rotor)); if (s.has.vault) ex.push('Vaults ' + q.vaults); if (s.has.hover) ex.push('Hover ' + sec(q.hover)); if (s.has.balloon) ex.push('Helium ' + sec(q.gas));
  if (s.has.bridge) ex.push('Bridges ' + q.bridges); if (s.has.bomb) ex.push('Bombs ' + b.bombs); if (s.has.beacon) ex.push(G.beacon ? 'Beacon set' : 'Warps ' + q.warp); if (s.has.slowmo) ex.push('Slow-mo ' + b.slows); if (s.has.shield) ex.push('Shields ' + b.shields);
  $('#hExtra').textContent = ex.join(' · ');
  const mp = $('#hMap'); if (s.has.map) { mp.style.display = 'block'; if (!mp.done || (G.t * 4 | 0) !== mp.tick) { mp.tick = G.t * 4 | 0; mp.done = true; drawMini(mp, G.course, b.chassis.getPosition().x); } } else mp.style.display = 'none';
  if (s.has.cannon) $('#hAmmo').textContent = '● '.repeat(b.ammo) + '○ '.repeat(6 - b.ammo);
  const px = b.chassis.getPosition().x; $('#hProg i').style.width = clamp((px - G.start.x) / (G.finish.x - G.start.x), 0, 1) * 100 + '%';
  const m = $('#hMsg'); let txt = '', cls = '';
  if (G.flash) { txt = G.flash.text; cls = G.flash.good ? 'good' : 'bad'; }
  else if (L.flipped) { txt = s.has.righter ? 'Flipped! Press F to roll back over' : 'Flipped! Press R to go back to the checkpoint'; cls = 'bad'; }
  else if (b.energy <= 0) { txt = 'Battery dead!'; cls = 'bad'; }
  else if (L.pit) txt = 'Pit stop: press Enter to swap gadgets';
  else if (G.slowT > 0) txt = 'Slow motion';
  else if (b.rope) txt = b.rope.ent.t === 'zip' ? 'Press E to let go' : '← → swing · ↑ reel in · E let go';
  else if (!G.started) txt = 'Press → to go!';
  if (m.textContent !== txt) m.textContent = txt; m.className = cls;
}
function runFrame(dt) {
  const G = App.G;
  if (!App.paused) {
    if (G.slowT > 0) { G.slowT -= dt; dt *= 0.5; }
    App.acc += dt; let n = 0;
    while (App.acc >= DT && n < 4) { stepGame(G, readInput()); App.edge = {}; App.acc -= DT; n++; }
    if (n === 4) App.acc = 0;
    if (G.done) { G.doneT = (G.doneT || 0) + dt; if (!App.shown && G.doneT > (G.done.win ? 0.9 : 0.2)) showResult(); }
  }
  const p = G.bot.chassis.getPosition(), v = G.bot.chassis.getLinearVelocity(), sp = v.length(), cam = App.cam;
  const k = 1 - Math.pow(0.002, dt);
  cam.x = lerp(cam.x, p.x + clamp(v.x * 0.45, -7, 7) + 2 + (App.keys.KeyT && G.spec.has.scout ? 24 : 0), k); cam.y = lerp(cam.y, p.y + 2 + clamp(v.y * 0.12, -3, 3), k);
  cam.ppm = lerp(cam.ppm, Math.min(VH, VW * 0.7) / (17 + Math.min(sp, 30) * 0.4), k * 0.5);
  renderGame(ctx, G, cam, VW, VH, DPR);
  updateHUD();
}

/* ================= Course editor ================= */
const Ed = { course: null, tool: { k: 'tile', shape: 1 }, mat: DIRT, cam: { x: 20, y: 13, ppm: 26 }, G: null, dirty: true, pend: null, undo: [], hover: null, ptr: null };
function starterCourse() {
  const c = newCourse(120); c.author = App.cfg.name;
  for (let x = 0; x < c.w; x++) for (let y = 0; y < 10; y++) tset(c, x, y, tcode(1, DIRT));
  c.objs.push({ t: 'start', x: 5.5, y: 10 }, { t: 'finish', x: c.w - 6.5, y: 10 });
  return c;
}
const shapeSvg = s => `<svg viewBox="-0.1 -0.1 1.2 1.2" aria-hidden="true"><polygon points="${SHAPES[s].map(p => p[0] + ',' + (1 - p[1])).join(' ')}" fill="#b98850" stroke="#fff" stroke-width=".06"/></svg>`;
const SHAPE_NAMES = [, 'Block', 'Steep ramp up', 'Steep ramp down', 'Gentle ramp up (low part)', 'Gentle ramp up (high part)', 'Gentle ramp down (high part)', 'Gentle ramp down (low part)', 'Half block (ledge)'];
function openEditor(course) {
  if (course.builtin) return;
  Ed.course = course; Ed.dirty = true; Ed.pend = null; Ed.undo = []; setMode('editor'); App.G = null; App.course = course;
  const st = course.objs.find(o => o.t === 'start'); Ed.cam.x = (st ? st.x : 6) + 12; Ed.cam.y = (st ? st.y : 10) + 4;
  $('#edTop').innerHTML = `<button data-e="exit">← Save & exit</button><input type="text" id="eName" maxlength="40" aria-label="Course name" value="${esc(course.name)}">
    <select id="eKind" aria-label="Course type">${['speed', 'strength', 'crazy'].map(k => `<option value="${k}" ${course.kind === k ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select>
    <label style="font-size:13px;color:var(--dim)">Budget $ <input type="number" id="eBudget" min="200" max="9999" step="50" value="${course.budget}"></label>
    <span style="font-size:13px;color:var(--dim)">Length <button class="small" data-e="shorter" aria-label="Shorter course">−</button> <b id="eLen">${course.w}</b> m <button class="small" data-e="longer" aria-label="Longer course">＋</button></span>
    <select id="eSky" aria-label="Scenery"><option value="">Scenery: auto</option>${SKIES.map(k => `<option value="${k}" ${course.sky === k ? 'selected' : ''}>${SKY_NAMES[k]}</option>`).join('')}</select>
    <div class="sp"></div>${taskOf(course) ? '<button data-e="task" id="eTask" class="primary">📋 Assignment</button>' : ''}<button data-e="rules">📜 Rules</button><button data-e="paint">🎨 My bot</button><button data-e="undo" title="Ctrl+Z">↶ Undo</button><button data-e="share">🔗 Share</button><button class="go" style="font-size:15px;padding:8px 16px" data-e="test">▶ Test it</button>`;
  $('#eName').oninput = e => { course.name = e.target.value || 'My Course'; };
  if (taskOf(course)) { $('#eName').readOnly = true; $('#eName').title = 'An assignment keeps its name'; taskChip(); }
  $('#eKind').onchange = e => { course.kind = e.target.value; Ed.dirty = true; };
  $('#eSky').onchange = e => { course.sky = e.target.value; Ed.dirty = true; };
  $('#eBudget').onchange = e => { course.budget = clamp(+e.target.value || 1000, 200, 9999); e.target.value = course.budget; };
  drawPalette(); fitEditor();
}
/* The top bar wraps on narrow screens: keep the palette just below it, never over it */
function fitEditor() { const h = $('#edTop').offsetHeight; if (h) $('#edPal').style.top = h + 'px'; }
addEventListener('resize', () => { if (App.mode === 'editor') fitEditor(); });
const objFree = k => Wallet.owns('obj:' + k) || taskFree(Ed.course, k);
function taskChip() { const b = $('#eTask'); if (!b || !Ed.course) return; const l = taskCheck(Ed.course), n = l.filter(k => k.ok).length; b.textContent = `📋 Assignment ${n}/${l.length}${n === l.length ? ' ✅' : ''}`; }
setInterval(() => { if (App.mode === 'editor') taskChip(); }, 1000);
function drawPalette() {
  const t = Ed.tool, on = c => c ? ' on' : '';
  $('#edPal').innerHTML = `<h4>Ground</h4><div class="tg">${[1, 2, 3, 8, 4, 5, 6, 7].map(s => `<button class="tool${on(t.k === 'tile' && t.shape === s)}" data-tool="tile" data-shape="${s}" title="${SHAPE_NAMES[s]}" aria-label="${SHAPE_NAMES[s]}">${shapeSvg(s)}</button>`).join('')}</div>
   <h4>Surface</h4><div class="tg">${[['Dirt', DIRT, '🟫'], ['Ice', ICE, '🧊'], ['Mud', MUD, '🟤'], ['Bouncy rubber', RUBBER, '🩷'], ['Soft sand', SAND, '🏖️']].map(m => `<button class="tool${on(Ed.mat === m[1])}" data-mat="${m[1]}" title="${m[0]}" aria-label="${m[0]} surface">${m[2]}</button>`).join('')}</div>
   <h4>Hazards & tools</h4><div class="tg"><button class="tool wide${on(t.k === 'water')}" data-tool="water">🌊 Water</button><button class="tool wide${on(t.k === 'lava')}" data-tool="lava">🌋 Lava</button>
     <button class="tool wide${on(t.k === 'erase')}" data-tool="erase">🧽 Erase</button><button class="tool wide${on(t.k === 'hand')}" data-tool="hand">✋ Move view</button></div>
   <h4>Things <span style="color:var(--dim);text-transform:none;letter-spacing:0">🪙 $${Wallet.get().coins}</span></h4><div class="ol">${Object.keys(OBJ).sort((a, b) => (taskFree(Ed.course, a) ? -1 : objFree(a) ? 0 : 1) - (taskFree(Ed.course, b) ? -1 : objFree(b) ? 0 : 1)).map(k => `<button class="tool${on(t.k === 'obj' && t.t === k)}${objFree(k) ? '' : ' locked'}${taskFree(Ed.course, k) ? ' need' : ''}" data-tool="obj" data-t="${k}" title="${OBJ[k].tip}">${OBJ[k].icon} ${OBJ[k].name}${taskFree(Ed.course, k) ? '<span class="lk">📋</span>' : objFree(k) ? '' : `<span class="lk">🔒$${PRICE['obj:' + k]}</span>`}</button>`).join('')}</div>`;
  edTip();
}
function edTip() {
  const t = Ed.tool; let s = 'Click and drag to paint ground. Right-drag or use ✋ to move the view. Scroll to zoom.';
  if (t.k === 'obj') s = OBJ[t.t].icon + ' ' + OBJ[t.t].name + ': ' + (Ed.pend ? 'now click where it ends.' : OBJ[t.t].tip);
  else if (t.k === 'erase') s = 'Click a thing to remove it, or drag to erase ground.';
  else if (t.k === 'hand') s = 'Drag to move around. Scroll to zoom.';
  $('#edTip span').textContent = s;
}
$('#edPal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mat != null) { Ed.mat = +b.dataset.mat; if (Ed.tool.k !== 'tile') Ed.tool = { k: 'tile', shape: 1 }; }
  else if (b.dataset.tool === 'tile') Ed.tool = { k: 'tile', shape: +b.dataset.shape };
  else if (b.dataset.tool === 'obj') { const k = b.dataset.t; if (taskFree(Ed.course, k)) { Ed.tool = { k: 'obj', t: k }; Ed.pend = null; return drawPalette(); } return unlock('obj:' + k, 'the ' + OBJ[k].name, () => { Ed.tool = { k: 'obj', t: k }; Ed.pend = null; drawPalette(); }); }
  else Ed.tool = { k: b.dataset.tool };
  Ed.pend = null; drawPalette();
});
$('#edTop').addEventListener('click', e => {
  const a = e.target.closest('button')?.dataset.e, c = Ed.course; if (!a) return;
  if (a === 'exit') { saveMyCourse(c); showHome(); }
  else if (a === 'undo') edUndo();
  else if (a === 'paint') paintDialog();
  else if (a === 'rules') rulesDialog(c);
  else if (a === 'task') taskDialog(c);
  else if (a === 'share') { saveMyCourse(c); shareDialog(c); }
  else if (a === 'longer' || a === 'shorter') {
    const w = clamp(c.w + (a === 'longer' ? 20 : -20), 40, 400); if (w === c.w) return; edSnap();
    const old = c.w; resizeCourse(c, w); if (w > old) for (let x = old; x < w; x++) for (let y = 0; y < c.h; y++) tset(c, x, y, tget(c, old - 1, y));
    c.objs = c.objs.filter(o => o.x < w && (o.x2 == null || o.x2 < w) || o.t === 'finish'); const f = c.objs.find(o => o.t === 'finish'); if (f && f.x >= w) f.x = w - 4.5;
    $('#eLen').textContent = w; Ed.dirty = true;
  } else if (a === 'test') {
    if (!c.objs.some(o => o.t === 'start') || !c.objs.some(o => o.t === 'finish')) return toast('Your course needs a Start and a Finish.');
    saveMyCourse(c); showGarage(c, 'editor');
  }
});
function rulesDialog(c) {
  const r = c.rules || {}, opt = (v, cur, label) => `<option value="${v}" ${String(cur || '') === String(v) ? 'selected' : ''}>${label}</option>`;
  modal(`<h2>📜 Course rules</h2><p>Rules turn a course into a puzzle. Players see them in the shop before they build.</p>
    <label class="chk">Gadgets at a time <select id="rSlots">${opt('', r.slots, 'No limit')}${[1, 2, 3].map(n => opt(n, r.slots, n)).join('')}</select></label>
    <label class="chk">Battery holds at most <select id="rEnergy">${opt('', r.energy, 'No limit')}${[40, 80, 200].map(n => opt(n, r.energy, n + ' kJ')).join('')}</select></label>
    <label class="chk">Battery drain <select id="rDrain">${opt('', r.drain, 'None')}${opt(0.3, r.drain, 'Slow')}${opt(0.6, r.drain, 'Fast')}</select></label>
    <label class="chk"><input type="checkbox" id="rDark" ${r.dark ? 'checked' : ''}> Dark: players only see near the bot</label>
    <p style="font-size:13px">Tip: with a gadget limit, add Pit Stops so players can swap. With drain, add Chargers.</p>
    <div class="acts"><button class="primary" id="rOk" data-focus>Save rules</button><button data-m="x">Cancel</button></div>`);
  $('#rOk').onclick = () => { const n = {}; if ($('#rSlots').value) n.slots = +$('#rSlots').value; if ($('#rEnergy').value) n.energy = +$('#rEnergy').value; if ($('#rDrain').value) n.drain = +$('#rDrain').value; if ($('#rDark').checked) n.dark = true; c.rules = Object.keys(n).length ? n : null; Ed.dirty = true; closeModal(); toast('Rules saved.'); };
}
function edSnap() { Ed.undo.push(JSON.stringify(packCourse(Ed.course))); if (Ed.undo.length > 40) Ed.undo.shift(); }
function edUndo() { const s = Ed.undo.pop(); if (!s) return toast('Nothing to undo.'); const c = unpackCourse(JSON.parse(s)); Ed.course.tiles = c.tiles; Ed.course.w = c.w; Ed.course.objs = c.objs; $('#eLen').textContent = c.w; Ed.dirty = true; }
function edKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); return edUndo(); }
  if (e.code === 'Escape') { Ed.pend = null; closeModal(); edTip(); }
  const d = 4; if (e.code === 'ArrowLeft' || e.code === 'KeyA') Ed.cam.x -= d; if (e.code === 'ArrowRight' || e.code === 'KeyD') Ed.cam.x += d; if (e.code === 'ArrowUp' || e.code === 'KeyW') Ed.cam.y += d; if (e.code === 'ArrowDown' || e.code === 'KeyS') Ed.cam.y -= d;
  edClampCam();
}
function edClampCam() { const c = Ed.course; Ed.cam.x = clamp(Ed.cam.x, 0, c.w); Ed.cam.y = clamp(Ed.cam.y, 0, c.h); Ed.cam.ppm = clamp(Ed.cam.ppm, 6, 70); }
const edWorld = e => ({ x: Ed.cam.x + (e.clientX - VW / 2) / Ed.cam.ppm, y: Ed.cam.y - (e.clientY - VH / 2) / Ed.cam.ppm });
function edSnapPos(t, w) {
  const d = OBJ[t]; if (t === 'bridge') return { x: Math.round(w.x), y: Math.round(w.y) };
  return d.air ? { x: Math.floor(w.x) + 0.5, y: Math.floor(w.y) + 0.5 } : { x: Math.floor(w.x) + 0.5, y: Math.floor(w.y) };
}
function edApply(w, first) {
  const c = Ed.course, t = Ed.tool, cx = Math.floor(w.x), cy = Math.floor(w.y);
  if (t.k === 'tile') tset(c, cx, cy, tcode(t.shape, Ed.mat));
  else if (t.k === 'water') tset(c, cx, cy, WATER);
  else if (t.k === 'lava') tset(c, cx, cy, LAVA);
  else if (t.k === 'erase') {
    if (first) { let bi = -1, bd = 1.1; c.objs.forEach((o, i) => { const d = Math.min(Math.hypot(o.x - w.x, o.y + (OBJ[o.t].air ? 0 : 0.6) - w.y), o.x2 != null ? Math.hypot(o.x2 - w.x, o.y2 - w.y) : 9); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) { c.objs.splice(bi, 1); Ed.erasedObj = true; Ed.dirty = true; return; } Ed.erasedObj = false; }
    if (!Ed.erasedObj) tset(c, cx, cy, 0);
  } else if (t.k === 'obj' && first) {
    const d = OBJ[t.t], p = edSnapPos(t.t, w);
    if (d.two) { if (!Ed.pend) { Ed.pend = p; edTip(); return; } if (Math.hypot(p.x - Ed.pend.x, p.y - Ed.pend.y) < 2) return toast('Make it longer.'); c.objs.push({ t: t.t, x: Ed.pend.x, y: Ed.pend.y, x2: p.x, y2: p.y }); Ed.pend = null; edTip(); }
    else { if (d.one) c.objs = c.objs.filter(o => o.t !== t.t); if (c.objs.length >= 400) return toast('That is a lot of things! Remove some first.'); const no = { t: t.t, x: p.x, y: p.y }; if (d.text) { Ed.ptr = null; Ed.undo.pop(); return askText({ title: 'What should the sign say?', value: 'Good luck!', max: 30 }, tx => { if (!tx.trim()) return; edSnap(); no.txt = tx.trim().slice(0, 30); c.objs.push(no); Ed.dirty = true; }); } c.objs.push(no); }
  }
  Ed.dirty = true;
}
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (App.mode !== 'editor') return; cv.setPointerCapture(e.pointerId);
  const pan = e.button !== 0 || Ed.tool.k === 'hand';
  Ed.ptr = { pan, x: e.clientX, y: e.clientY };
  if (!pan) { if (!(Ed.tool.k === 'obj' && OBJ[Ed.tool.t].two && !Ed.pend)) edSnap(); edApply(edWorld(e), true); }
});
cv.addEventListener('pointermove', e => {
  if (App.mode !== 'editor') return; Ed.hover = edWorld(e); const p = Ed.ptr; if (!p) return;
  if (p.pan) { Ed.cam.x -= (e.clientX - p.x) / Ed.cam.ppm; Ed.cam.y += (e.clientY - p.y) / Ed.cam.ppm; p.x = e.clientX; p.y = e.clientY; edClampCam(); }
  else if (Ed.tool.k !== 'obj') {
    // paint every cell between the last point and this one
    const a = edWorld({ clientX: p.x, clientY: p.y }), b = Ed.hover, n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2) || 1;
    for (let i = 1; i <= n; i++) edApply({ x: lerp(a.x, b.x, i / n), y: lerp(a.y, b.y, i / n) }, false);
    p.x = e.clientX; p.y = e.clientY;
  }
});
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { Ed.ptr = null; });
cv.addEventListener('wheel', e => { if (App.mode !== 'editor') return; e.preventDefault(); const before = edWorld(e); Ed.cam.ppm = clamp(Ed.cam.ppm * (e.deltaY < 0 ? 1.12 : 0.89), 6, 70); const after = edWorld(e); Ed.cam.x += before.x - after.x; Ed.cam.y += before.y - after.y; edClampCam(); }, { passive: false });
function editorFrame(ts) {
  const c = Ed.course;
  if (Ed.dirty || !Ed.G) { Ed.G = makeGame(c, null); Ed.dirty = false; }
  Ed.G.t = ts / 1000;
  const cam = Ed.cam;
  renderGame(ctx, Ed.G, cam, VW, VH, DPR, {
    after(g, x0, x1, y0, y1) {
      const lw = 1 / cam.ppm;
      if (cam.ppm > 13) { g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = lw; g.beginPath(); for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(c.w, x1); x++) { g.moveTo(x, Math.max(0, y0)); g.lineTo(x, Math.min(c.h, y1)); } for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(c.h, y1); y++) { g.moveTo(Math.max(0, x0), y); g.lineTo(Math.min(c.w, x1), y); } g.stroke(); }
      g.strokeStyle = '#ffc21a'; g.lineWidth = lw * 3; g.strokeRect(0, 0, c.w, c.h);
      g.setLineDash([0.3, 0.3]); g.lineWidth = lw * 2; g.strokeStyle = 'rgba(255,255,255,.6)';
      for (const o of c.objs) {
        g.beginPath();
        if (o.t === 'lift') g.rect(o.x - 1.95, o.y - 0.4 + 5, 3.9, 0.4); else if (o.t === 'ferry') g.rect(o.x - 1.95 + 6, o.y - 0.4, 3.9, 0.4);
        else if (o.t === 'hammer') g.arc(o.x, o.y, 4.4, -Math.PI / 2 - 1.15, -Math.PI / 2 + 1.15); else if (o.t === 'fan') g.rect(o.x - 1.7, o.y, 3.4, 9);
        else if (o.t === 'spinner') g.arc(o.x, o.y + 3.4, 3.1, 0, 7); else if (o.t === 'anchor') g.arc(o.x, o.y, HOOK_RANGE, 0, 7);
        else if (o.t === 'blower') g.rect(o.x - 10.5, o.y, 10, 5); else if (o.t === 'springboard') { g.moveTo(o.x, o.y + 0.5); g.quadraticCurveTo(o.x + 6, o.y + 7, o.x + 12, o.y); } else if (o.t === 'launcher') { g.moveTo(o.x, o.y + 1); g.quadraticCurveTo(o.x + 14, o.y + 20, o.x + 28, o.y); }
        else if (o.t === 'plate' || o.t === 'switch' || o.t === 'button' || o.t === 'hamster') { let bg = null, bd = 10; for (const q of c.objs) if (q.t === 'trapdoor' || q.t === 'anvil' || q.t === 'kicker') { const d = Math.hypot(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; bg = q; } } if (!bg) { bd = 1e9; for (const q of c.objs) if (q.t === 'gate') { const d = Math.hypot(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; bg = q; } } } if (bg) { g.moveTo(o.x, o.y); g.lineTo(bg.x, bg.y + (bg.t === 'gate' ? 2 : 0.5)); } }
        else if (o.t === 'alarm') g.arc(o.x, o.y + 0.75, 14, 0, 7);
        g.stroke();
      }
      g.setLineDash([]);
      const h = Ed.hover, t = Ed.tool; if (!h) return;
      if (t.k === 'obj') {
        const p = edSnapPos(t.t, h); g.fillStyle = 'rgba(53,208,127,.9)'; g.beginPath(); g.arc(p.x, p.y, 0.22, 0, 7); g.fill();
        if (Ed.pend) { g.strokeStyle = '#35d07f'; g.lineWidth = lw * 3; g.beginPath(); g.moveTo(Ed.pend.x, Ed.pend.y); g.lineTo(p.x, p.y); g.stroke(); }
        wtext(g, OBJ[t.t].icon, p.x, p.y + 1, 1.1);
      } else if (t.k !== 'hand') { g.strokeStyle = t.k === 'erase' ? '#ff5a36' : '#35d07f'; g.lineWidth = lw * 3; g.strokeRect(Math.floor(h.x), Math.floor(h.y), 1, 1); }
    },
  });
}

/* ================= Main loop ================= */

/* ---------------- Game controller ----------------
   Standard-layout gamepads (Xbox, PlayStation, Switch Pro and most USB pads).
   On a course: stick, D-pad or triggers drive. Y turns around, Back is checkpoint, Start pauses.
   The gadgets on the bot are handed out to A, X, B, RB, LB, R3, L3 in the order they were fitted.
   Everywhere else: stick or D-pad moves the highlight, A presses it, B goes back. */
const PAD_BTN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3'];
const PAD_FREE = [0, 2, 1, 5, 4, 11, 10];   // buttons gadgets can take, in order
const Gp = {
  on: false, prev: [], map: {}, navT: 0, x: 0,
  get() { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected && g.buttons.length >= 10) return g; return null; },
  /* which button fires which gadget on this bot: { buttonIndex: keyCode } */
  assign(gadgets) { Gp.map = {}; let i = 0; for (const g of gadgets) if (g.key && i < PAD_FREE.length) Gp.map[PAD_FREE[i++]] = g.code; },
  label(code) { for (const b in Gp.map) if (Gp.map[b] === code) return PAD_BTN[b]; return ''; },
  poll(ts) {
    const g = Gp.get(); if (!g) { if (Gp.on) { Gp.on = false; Gp.x = 0; document.body.classList.remove('gp'); if (App.mode === 'run' && App.G) startHud(); } return; }
    if (!Gp.on) { Gp.on = true; document.body.classList.add('gp'); toast('🎮 Controller connected'); if (App.mode === 'run' && App.G) startHud(); }
    const b = g.buttons.map(k => k.pressed || k.value > 0.5), hit = i => b[i] && !Gp.prev[i], ax = g.axes[0] || 0, ay = g.axes[1] || 0, dz = v => Math.abs(v) < 0.25 ? 0 : v;
    const dx = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) || Math.sign(dz(ax)) * (Math.abs(ax) > 0.6 ? 1 : 0), dy = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) || Math.sign(dz(ay)) * (Math.abs(ay) > 0.6 ? 1 : 0);
    const inModal = $('#modal').classList.contains('on');
    if (App.mode === 'run' && App.G && !inModal) {
      // driving: analog stick or triggers, D-pad as full throttle
      const trig = (g.buttons[7] ? g.buttons[7].value : 0) - (g.buttons[6] ? g.buttons[6].value : 0);
      Gp.x = clamp((b[15] ? 1 : 0) - (b[14] ? 1 : 0) + dz(ax) + (Math.abs(trig) > 0.1 ? trig : 0), -1, 1);
      const set = (code, down, was) => { if (down && !was) App.edge[code] = true; if (down !== was) App.keys[code] = down; };
      set('ArrowUp', b[12] || ay < -0.5, Gp.prev.up); set('ArrowDown', b[13] || ay > 0.5, Gp.prev.dn); Gp.prev.up = b[12] || ay < -0.5; Gp.prev.dn = b[13] || ay > 0.5;
      for (const i in Gp.map) set(Gp.map[i], !!b[i], !!Gp.prev[i]);
      if (hit(3)) { if (App.G.live.pit && !App.G.done) pitDialog(); else App.edge.Tab = true; }
      if (hit(8)) App.edge.KeyR = true;
      if (hit(9)) togglePause();
    } else {
      Gp.x = 0;
      if (App.mode === 'run' && inModal && App.paused && (hit(9) || hit(1)) && $('#unp')) { closeModal(); App.paused = false; }
      else if (hit(1)) Gp.back();
      if (hit(0)) { const el = document.activeElement; if (el && el !== document.body && Gp.scope().contains(el)) el.click(); else Gp.move(1, 0); }
      if (dx || dy) { if (ts > Gp.navT) { Gp.move(dx, dy); Gp.navT = ts + (Gp.held ? 130 : 320); Gp.held = true; } } else { Gp.navT = 0; Gp.held = false; }
      if (hit(4) || hit(5)) { const tabs = [...Gp.scope().querySelectorAll('.tabs button, [data-tab]')].filter(e => e.offsetParent); if (tabs.length) { const i = tabs.findIndex(e => e.classList.contains('on')); tabs[(i + (hit(5) ? 1 : tabs.length - 1) + tabs.length) % tabs.length].click(); } }
    }
    Gp.prev = Object.assign(b, { up: Gp.prev.up, dn: Gp.prev.dn });
  },
  scope() { return $('#modal').classList.contains('on') ? $('#modal .mbox') : (document.querySelector('#login.on, #home.on, #garage.on, #edUI.on') || document.body); },
  items() { return [...Gp.scope().querySelectorAll('button, [tabindex="0"], input, select, a[href]')].filter(e => e.offsetParent && !e.disabled); },
  /* move the highlight to the nearest control in that direction */
  move(dx, dy) {
    const list = Gp.items(); if (!list.length) return; const cur = document.activeElement;
    if (!cur || !list.includes(cur)) { (Gp.scope().querySelector('[data-focus]') || list[0]).focus(); return; }
    const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bs = 1e9;
    for (const e of list) { if (e === cur) continue; const q = e.getBoundingClientRect(), ex = q.left + q.width / 2, ey = q.top + q.height / 2, along = (ex - cx) * dx + (ey - cy) * dy, across = Math.abs((ex - cx) * dy) + Math.abs((ey - cy) * dx); if (along < 4) continue; const sc = along + across * 2.5; if (sc < bs) { bs = sc; best = e; } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  },
  back() {
    if ($('#modal').classList.contains('on')) { const x = $('#modal #askX, #modal #pitNo, #modal [data-m="x"]'); if (x) x.click(); else closeModal(); return; }
    const bk = document.querySelector('#garage.on [data-g="back"], #edUI.on [data-e="back"]'); if (bk) bk.click();
  },
};
addEventListener('gamepadconnected', () => Gp.poll(performance.now()));
let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0); lastTs = ts;
  try { Gp.poll(ts); } catch (err) { console.error(err); }
  try {
    if (App.mode === 'run' && App.G) runFrame(dt);
    else if (App.mode === 'editor') editorFrame(ts);
    else if (App.mode === 'garage') renderPreview(ts, $('#preview'));
    if ($('#modal').classList.contains('on')) renderPreview(ts, $('#preview2'));
  } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
soundOn = Store.get('sound', false);
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
(function boot() {
  const m = location.hash.match(/#c=(BOT1\.[A-Za-z0-9_\-]+)/);
  if (m) { pendingCode = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  let back = null; try { back = sessionStorage.getItem('botshop.user'); } catch (e) { }
  if (back && Players.all()[back]) signIn(back); else showLogin();   // a page refresh keeps you in; closing the game signs you out
  requestAnimationFrame(frame);
})();
