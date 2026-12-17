// Mr. Morris's Game Studio: the teacher dashboard. Inbox (questions and update requests),
// students and their games, assignments with feedback, messages, and class settings.
(function () {
  'use strict';
  const ACC = window.GS_ACCOUNT;
  const $ = s => document.querySelector(s);
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(x => add(el, x)); else el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  const when = t => t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
  const TEMPLATES = [['platformer', '🏃 Jump and Run'], ['maze', '💎 Gem Maze'], ['shooter', '🚀 Space Blaster'], ['clicker', '🦇 Bat Clicker'], ['blank', '⬜ Empty game']];
  const KIND = { question: '❓ Question', update: '🛠️ Help with game', answer: '💬 Answer', message: '✉️ Message', assignment: '📋 Assignment', feedback: '⭐ Feedback' };

  let modalRoot = document.getElementById('modals');
  if (!modalRoot) { modalRoot = h('div', { id: 'modals' }); document.body.append(modalRoot); }
  function dialog(title, body, buttons, opts) {
    opts = opts || {};
    const back = h('div', { class: 'modal-back' });
    const foot = buttons && buttons.length ? h('footer', null) : null;
    const box = h('div', { class: 'modal' + (opts.wide ? ' wide' : '') + (opts.narrow ? ' narrow' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', null, h('h2', null, title), opts.noClose ? null : h('button', { class: 'icon-btn', title: 'Close', onclick: () => api.close() }, '✕')),
      h('div', { class: 'body' }, body), foot);
    const api = { close() { back.remove(); } };
    (buttons || []).forEach(b => foot.append(h('button', { class: 'btn ' + (b.cls || ''), onclick: async () => { if (b.onclick && (await b.onclick()) === false) return; api.close(); } }, b.label)));
    back.addEventListener('pointerdown', e => { if (e.target === back && !opts.noClose) api.close(); });
    back.append(box); modalRoot.append(back);
    setTimeout(() => { const f = box.querySelector('.body input, .body select, .body textarea'); if (f && !box.contains(document.activeElement)) f.focus(); }, 30);
    return api;
  }
  function toast(text) {
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const t = h('div', { class: 'toast', role: 'status' }, text);
    document.body.append(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3800);
  }
  function alertBox(text) { dialog('Hmm…', h('p', null, text), [{ label: 'OK', cls: 'go' }], { narrow: true }); }
  function confirmBox(text, yes, fn) { dialog('Are you sure?', h('p', null, text), [{ label: 'Cancel', cls: 'alt' }, { label: yes || 'Yes', cls: 'bad', onclick: fn }], { narrow: true }); }
  async function call(path, opts) {
    try { return await ACC.api(path, opts); }
    catch (e) { if (e.signedOut || e.status === 403) { signIn(); throw e; } alertBox(e.message); throw e; }
  }

  // ---------- sign in ----------
  function signIn() {
    $('#dash').innerHTML = '';
    const pw = h('input', { type: 'password', autocomplete: 'current-password', style: { width: '100%' } });
    const err = h('p', { style: { color: 'var(--bad)', fontWeight: '700' } });
    const go = async () => {
      err.textContent = '';
      try { await ACC.teacherLogin(pw.value); location.reload(); } catch (e) { err.textContent = '⚠ ' + e.message; }
    };
    pw.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    $('#dash').append(h('div', { class: 'card signin', style: { marginTop: '40px' } },
      h('img', { src: 'img/logo.png', alt: "Mr. Morris's Game Studio", class: 'welcome-logo' }),
      h('h2', null, '🧑‍🏫 Sign in as Mr. Morris'), h('label', { class: 'field' }, h('span', null, 'Teacher password'), pw), err,
      h('button', { class: 'btn go', onclick: go }, 'Sign in')));
    setTimeout(() => pw.focus(), 30);
  }

  // ---------- layout ----------
  const TABS = [['inbox', '📥 Inbox'], ['students', '👥 Students & games'], ['activity', '📈 Activity'], ['assignments', '📋 Assignments'], ['showroom', '🏆 Showroom'], ['messages', '✉️ Send a message'], ['settings', '⚙️ Class settings']];
  let tab = (location.hash || '#inbox').slice(1), counts = {};
  function render() {
    if (!TABS.some(t => t[0] === tab)) tab = 'inbox';
    const dash = $('#dash'); dash.innerHTML = '';
    const nav = h('div', { class: 'dash-tabs' });
    TABS.forEach(([k, l]) => nav.append(h('button', { class: k === tab ? 'on' : '', onclick: () => { tab = k; location.hash = k; render(); } }, l, k === 'inbox' && counts.open ? h('span', { class: 'badge' }, counts.open) : null)));
    const main = h('div');
    dash.append(nav, main);
    ({ inbox, students, activity, assignments, showroom, messages, settings })[tab](main);
  }
  const playLink = id => h('a', { class: 'btn sm alt', href: ACC.playURL(id), target: '_blank', rel: 'noopener', title: 'Play it in a new tab' }, '▶ Play');
  const claudeLink = (id, noteId) => h('a', { class: 'btn sm alt', href: ACC.editURL(id) + '&claude=' + (noteId || '1'), target: '_blank', rel: 'noopener', title: 'Open the game with Claude ready to change or fix it for you' }, '🤖 Fix it with Claude');
  const editLink = (id, label) => h('a', { class: 'btn sm go', href: ACC.editURL(id), target: '_blank', rel: 'noopener', title: 'Open it in the studio to look at it or fix it. Your changes save to the student\'s game.' }, label || '🛠️ Open & fix');

  // ---------- inbox ----------
  let inboxFilter = 'open';
  async function inbox(el) {
    const filters = h('div', { class: 'filters' });
    [['open', 'Waiting for me'], ['answered', 'Answered'], ['done', 'Done'], ['all', 'Everything']].forEach(([k, l]) => filters.append(h('button', { class: 'btn sm ' + (k === inboxFilter ? 'go' : 'alt'), onclick: () => { inboxFilter = k; render(); } }, l)));
    el.append(filters);
    const list = h('div', null, h('p', { class: 'muted' }, 'Loading…'));
    el.append(list);
    const r = await call('/api/admin/notes');
    const all = r.notes;
    counts.open = all.filter(n => n.sender === 'student' && n.status === 'open').length;
    const replies = {};
    all.filter(n => n.reply_to).forEach(n => { (replies[n.reply_to] = replies[n.reply_to] || []).push(n); });
    const asks = all.filter(n => n.sender === 'student' && (inboxFilter === 'all' || n.status === inboxFilter));
    list.innerHTML = '';
    if (!asks.length) list.append(h('div', { class: 'card empty' }, inboxFilter === 'open' ? '🎉 Nothing waiting. Students\' questions and requests show up here.' : 'Nothing here.'));
    asks.forEach(n => {
      const card = h('div', { class: 'card' },
        h('div', { class: 'row' }, h('b', null, n.student_name || n.student), h('span', { class: 'pill' }, KIND[n.kind] || n.kind), h('span', { class: 'pill ' + n.status }, n.status), h('span', { class: 'grow' }), h('small', { class: 'muted' }, when(n.created_at))),
        h('div', { class: 'note-text' }, n.text));
      if (n.game_id) card.append(h('div', { class: 'row', style: { marginBottom: '8px' } }, h('span', null, '🎮 ' + (n.game_title || 'Their game')), playLink(n.game_id), editLink(n.game_id), claudeLink(n.game_id, n.id)));
      (replies[n.id] || []).slice().reverse().forEach(rp => card.append(h('div', { class: 'bubble them', style: { maxWidth: '100%', marginBottom: '6px' } }, h('span', { class: 'tag' }, 'You · ' + when(rp.created_at)), h('div', null, rp.text))));
      const ta = h('textarea', { rows: 3, placeholder: n.kind === 'update' ? 'Like: I fixed it! Your coins were on the wrong layer. Open your game to see.' : 'Your answer…' });
      const send = async done => {
        if (!ta.value.trim()) { ta.focus(); return; }
        await call('/api/admin/notes', { method: 'POST', body: { student: n.student, text: ta.value.trim(), kind: 'answer', reply_to: n.id, done, game_id: n.game_id } });
        toast('Sent to ' + (n.student_name || n.student)); render();
      };
      card.append(ta, h('div', { class: 'row', style: { marginTop: '6px' } },
        h('button', { class: 'btn sm go', onclick: () => send(false) }, '📨 Send answer'),
        h('button', { class: 'btn sm alt', onclick: () => send(true) }, '📨 Send and mark done'),
        h('span', { class: 'grow' }),
        n.status !== 'done' ? h('button', { class: 'btn sm ghost', onclick: async () => { await call('/api/admin/notes/' + n.id, { method: 'PATCH', body: { status: 'done' } }); render(); } }, '✓ Mark done') : h('button', { class: 'btn sm ghost', onclick: async () => { await call('/api/admin/notes/' + n.id, { method: 'PATCH', body: { status: 'open' } }); render(); } }, '↺ Reopen'),
        h('button', { class: 'btn sm ghost', title: 'Delete', onclick: () => confirmBox('Delete this message?', 'Delete', async () => { await call('/api/admin/notes/' + n.id, { method: 'DELETE' }); render(); }) }, '🗑')));
      list.append(card);
    });
    const badge = document.querySelector('.dash-tabs button .badge');
    if (badge) badge.textContent = counts.open;
  }

  // ---------- students ----------
  async function students(el) {
    const name = h('input', { type: 'text', placeholder: 'Name, like Ava M.', maxlength: 30 });
    const pin = h('input', { type: 'text', placeholder: 'PIN (4 to 8 numbers)', maxlength: 8, inputmode: 'numeric' });
    el.append(h('div', { class: 'card' }, h('h3', null, '➕ Add a student'), h('p', { class: 'muted' }, 'Students can also make their own account with the class code (see ⚙️ Class settings).'),
      h('div', { class: 'row' }, name, pin, h('button', { class: 'btn sm go', onclick: async () => { await call('/api/admin/students', { method: 'POST', body: { name: name.value, pin: pin.value } }); toast('Added ' + name.value); render(); } }, 'Add'))));
    const wrap = h('div', null, h('p', { class: 'muted' }, 'Loading…'));
    el.append(wrap);
    const [sr, gr] = await Promise.all([call('/api/admin/students'), call('/api/games?owner=all')]);
    const byOwner = {};
    gr.games.forEach(g => { (byOwner[g.owner] = byOwner[g.owner] || []).push(g); });
    wrap.innerHTML = '';
    if (!sr.students.length) wrap.append(h('div', { class: 'card empty' }, 'No students yet. Give them the class code, or add them above.'));
    sr.students.forEach(s => {
      const games = byOwner[s.key] || [];
      const card = h('div', { class: 'card' },
        h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, s.name), s.status === 'blocked' ? h('span', { class: 'pill blocked' }, 'blocked') : null,
          s.open_notes ? h('span', { class: 'pill open' }, s.open_notes + ' waiting') : null, h('span', { class: 'grow' }),
          h('small', { class: 'muted' }, 'Last signed in ' + when(s.last_seen))),
        h('div', { class: 'row', style: { margin: '8px 0' } },
          h('button', { class: 'btn sm alt', onclick: () => messageDialog(s.key, s.name) }, '✉️ Message'),
          h('button', { class: 'btn sm alt', onclick: () => {
            const inp = h('input', { type: 'text', maxlength: 8, inputmode: 'numeric', placeholder: '4 to 8 numbers' });
            dialog('New PIN for ' + s.name, h('label', { class: 'field' }, h('span', null, 'New PIN'), inp), [{ label: 'Cancel', cls: 'alt' }, { label: 'Set PIN', cls: 'go', onclick: async () => { try { await call('/api/admin/students/' + encodeURIComponent(s.key), { method: 'PATCH', body: { pin: inp.value } }); } catch (e) { return false; } toast('New PIN set for ' + s.name); } }], { narrow: true });
          } }, '🔑 New PIN'),
          h('button', { class: 'btn sm alt', onclick: async () => { await call('/api/admin/students/' + encodeURIComponent(s.key), { method: 'PATCH', body: { status: s.status === 'blocked' ? 'active' : 'blocked' } }); render(); } }, s.status === 'blocked' ? '✓ Unblock' : '⛔ Block'),
          h('button', { class: 'btn sm ghost', onclick: () => confirmBox('Delete ' + s.name + ' and ALL their games and messages? This cannot be undone.', 'Delete forever', async () => { await call('/api/admin/students/' + encodeURIComponent(s.key), { method: 'DELETE' }); render(); }) }, '🗑 Delete')));
      if (!games.length) card.append(h('p', { class: 'muted' }, 'No games yet.'));
      else {
        const tb = h('table', { class: 'list' }, h('tr', null, h('th', null, 'Game'), h('th', null, 'Last changed'), h('th', null, '')));
        games.forEach(g => tb.append(h('tr', null, h('td', null, g.title, g.assignment_id ? ' 📋' : ''), h('td', null, when(g.updated_at), g.updated_by === 'teacher' ? h('small', { class: 'muted' }, ' (by you)') : null),
          h('td', null, h('div', { class: 'row' }, playLink(g.id), editLink(g.id), claudeLink(g.id), h('a', { class: 'btn sm alt', href: ACC.editURL(g.id) + '&export=1', target: '_blank', rel: 'noopener', title: 'Make an Android app, Windows installer or Steam zip' }, '📦 Export'), h('button', { class: 'btn sm ghost', title: 'Make a copy in your own games', onclick: async () => { await call('/api/games/' + g.id + '/copy', { method: 'POST', body: { title: g.title + ' (' + s.name + ')' } }); toast('Copied to your games'); } }, '📄 Copy to mine'))))));
        card.append(tb);
      }
      wrap.append(card);
    });
    const mine = byOwner.teacher || [];
    wrap.append(h('div', { class: 'card' }, h('h3', null, '🧑‍🏫 Your own games'), h('p', { class: 'muted' }, 'Make example games and starter games for assignments in the studio. They show up here.'),
      mine.length ? h('table', { class: 'list' }, mine.map(g => h('tr', null, h('td', null, g.title), h('td', null, when(g.updated_at)), h('td', null, h('div', { class: 'row' }, playLink(g.id), editLink(g.id, '✏️ Open'),
        h('button', { class: 'btn sm ghost', onclick: () => giveDialog(g, sr.students) }, '🎁 Give a copy')))))) : h('p', { class: 'muted' }, 'None yet.'),
      h('a', { class: 'btn sm go', href: 'index.html', target: '_blank', rel: 'noopener' }, '➕ Make a game in the studio')));
  }
  function giveDialog(g, list) {
    const sel = h('select', null, h('option', { value: '*' }, 'Everyone in the class'), list.map(s => h('option', { value: s.key }, s.name)));
    dialog('Give a copy of "' + g.title + '"', h('label', { class: 'field' }, h('span', null, 'To'), sel), [{ label: 'Cancel', cls: 'alt' }, { label: 'Give it', cls: 'go', onclick: async () => {
      const to = sel.value === '*' ? list.map(s => s.key) : [sel.value];
      for (const k of to) await call('/api/games/' + g.id + '/copy', { method: 'POST', body: { to: k, title: g.title } });
      toast('Copied to ' + (to.length === 1 ? '1 student' : to.length + ' students'));
    } }], { narrow: true });
  }
  function messageDialog(student, name, gameId) {
    const ta = h('textarea', { rows: 5, placeholder: 'Your message…' });
    dialog('✉️ Message ' + name, ta, [{ label: 'Cancel', cls: 'alt' }, { label: 'Send', cls: 'go', onclick: async () => {
      if (!ta.value.trim()) return false;
      await call('/api/admin/notes', { method: 'POST', body: { student, text: ta.value.trim(), kind: 'message', game_id: gameId || null } });
      toast('Sent to ' + name);
    } }], { narrow: true });
  }

  // ---------- activity ----------
  // Minutes in the studio (counted only while a student clicks or types), and what is in their games.
  let actSort = 'name';
  async function activity(el) {
    const wrap = h('div', null, h('p', { class: 'muted' }, 'Loading…'));
    el.append(wrap);
    let r;
    try { r = await ACC.api('/api/admin/activity'); } catch (e) { wrap.innerHTML = ''; wrap.append(h('div', { class: 'card empty' }, 'Activity needs the newest class server. Update the server (npx wrangler deploy) and it shows up here.')); return; }
    wrap.innerHTML = '';
    const list = r.students.slice();
    const by = { name: (a, b) => a.name.localeCompare(b.name), today: (a, b) => b.minutes_today - a.minutes_today, week: (a, b) => b.minutes_week - a.minutes_week, rules: (a, b) => b.rules - a.rules, quiet: (a, b) => (a.last_edit || 0) - (b.last_edit || 0) };
    list.sort(by[actSort] || by.name);
    const sorts = h('div', { class: 'filters' }, h('span', { class: 'muted' }, 'Sort: '),
      [['name', 'Name'], ['today', 'Most minutes today'], ['week', 'Most this week'], ['rules', 'Most rules'], ['quiet', 'Quiet longest']].map(([k, l]) => h('button', { class: 'btn sm ' + (k === actSort ? 'go' : 'alt'), onclick: () => { actSort = k; render(); } }, l)));
    const max = Math.max(10, ...list.map(s => Math.max(...s.by_day)));
    const dayName = d => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][new Date(d + 'T12:00:00Z').getUTCDay()];
    const bars = s => h('div', { class: 'act-bars', title: r.days.map((d, i) => dayName(d) + ' ' + s.by_day[i] + ' min').join('  ·  ') },
      s.by_day.map((m, i) => h('span', { class: 'act-bar', style: { height: Math.max(2, Math.round(28 * m / max)) + 'px', opacity: m ? 1 : 0.25 } }, h('i', null, dayName(r.days[i])))));
    const tb = h('table', { class: 'list act' }, h('tr', null, h('th', null, 'Student'), h('th', null, 'Today'), h('th', null, 'Last 7 days'), h('th', null, ''), h('th', null, 'Games'), h('th', null, 'Rules'), h('th', null, 'Things'), h('th', null, 'Levels'), h('th', null, 'Own pictures'), h('th', null, 'Sounds'), h('th', null, '💡'), h('th', null, 'Last change'), h('th', null, 'Worked on this week')));
    list.forEach(s => tb.append(h('tr', null, h('td', null, h('b', null, s.name), s.status === 'blocked' ? ' ⛔' : ''),
      h('td', null, s.minutes_today ? s.minutes_today + ' min' : h('span', { class: 'muted' }, '—')),
      h('td', null, s.minutes_week ? s.minutes_week + ' min' : h('span', { class: 'muted' }, '—')), h('td', null, bars(s)),
      h('td', null, s.games), h('td', null, s.rules), h('td', null, s.things), h('td', null, s.levels), h('td', null, s.pictures), h('td', null, s.sounds), h('td', { title: 'Hints asked in the last 7 days' }, s.hints_week || ''),
      h('td', null, s.last_edit ? when(s.last_edit) : h('span', { class: 'muted' }, 'never')),
      h('td', null, h('small', null, s.worked_on.join(', '))))));
    wrap.append(h('div', { class: 'card' }, h('h3', null, '📈 Who is working on what'),
      h('p', { class: 'muted' }, 'Minutes count only while a student is clicking or typing in the studio (checked once a minute). Rules, things, levels, pictures and sounds are totals across all their games.'),
      sorts, list.length ? h('div', { style: { overflowX: 'auto' } }, tb) : h('p', { class: 'muted' }, 'No students yet.')));
    try {
      const hr = await ACC.api('/api/admin/hints');
      if (hr.hints.length) wrap.append(h('div', { class: 'card' }, h('h3', null, '💡 Latest hints students asked for'),
        h('table', { class: 'list' }, hr.hints.slice(0, 30).map(x => h('tr', null, h('td', null, h('b', null, x.student_name || x.student), h('br'), h('small', { class: 'muted' }, when(x.created_at))),
          h('td', { class: 'note-text' }, h('div', null, '❓ ' + x.question), h('div', { class: 'muted' }, x.answer || '')))))));
    } catch (e) { /* older server */ }
  }

  // ---------- assignments ----------
  async function assignments(el) {
    el.append(h('div', { class: 'row', style: { marginBottom: '10px' } }, h('button', { class: 'btn go', onclick: () => assignmentDialog() }, '➕ New assignment')));
    const wrap = h('div', null, h('p', { class: 'muted' }, 'Loading…'));
    el.append(wrap);
    const r = await call('/api/admin/assignments');
    wrap.innerHTML = '';
    if (!r.assignments.length) wrap.append(h('div', { class: 'card empty' }, 'No assignments yet. Make one, and every student sees it under ✉️ Mr. Morris ▸ Assignments.'));
    r.assignments.forEach(a => wrap.append(h('div', { class: 'card' },
      h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, '📋 ' + a.title), h('span', { class: 'pill ' + (a.status === 'open' ? 'answered' : a.status === 'closed' ? 'done' : '') }, a.status), a.due ? h('span', { class: 'muted' }, 'Due ' + a.due) : null, h('span', { class: 'grow' }),
        h('span', { class: 'muted' }, a.started + ' started · ' + a.turned_in + ' of ' + r.students + ' turned in')),
      h('div', { class: 'note-text muted' }, a.details || ''),
      h('div', { class: 'muted' }, 'Starts from: ' + (a.starter_title ? '🎮 ' + a.starter_title : (TEMPLATES.find(t => t[0] === a.template) || [0, 'Empty game'])[1])),
      h('div', { class: 'row', style: { marginTop: '8px' } },
        h('button', { class: 'btn sm go', onclick: () => workDialog(a) }, '👀 See work & give feedback'),
        h('button', { class: 'btn sm alt', onclick: () => assignmentDialog(a) }, '✏️ Edit'),
        h('button', { class: 'btn sm alt', onclick: async () => { await call('/api/admin/assignments/' + a.id, { method: 'PATCH', body: { status: a.status === 'open' ? 'closed' : 'open' } }); render(); } }, a.status === 'open' ? '🔒 Close it' : '🔓 Open it'),
        h('button', { class: 'btn sm ghost', onclick: () => confirmBox('Delete "' + a.title + '"? Students keep their games.', 'Delete', async () => { await call('/api/admin/assignments/' + a.id, { method: 'DELETE' }); render(); }) }, '🗑')))));
  }
  // Ready-made weekly challenges: pick one to fill in the title, what to do and a due date (next Friday).
  const CHALLENGES = [
    ['🪙 Coin hunt', 'Coin hunt', '1. Put at least 10 coins in a level.\n2. Make a Score counter that goes up by 1 for each coin.\n3. Make the game say YOU WIN when Score reaches 10.', 'platformer'],
    ['👾 Smarter enemy', 'A smarter enemy', '1. Give an enemy a moving power (Wanders, Chases or Patrols).\n2. Make the player lose a life when they touch it.\n3. Give the player a way to beat it (jump on it, or shoot it).', 'platformer'],
    ['⏱️ Beat the clock', 'Beat the clock', '1. Add a Time counter that counts down from 60.\n2. Show it on the screen.\n3. You lose when Time reaches 0, and you win if you reach the goal first.', 'maze'],
    ['🗺️ Second level', 'Make a second level', '1. Add a new level that is harder than the first.\n2. Add a door or flag that takes the player to it.\n3. Use at least one new thing on the new level.', 'platformer'],
    ['🎨 Draw your hero', 'Draw your own hero', '1. In the Art Studio, draw your own player (at least 2 frames so it animates).\n2. Give it to your player thing.\n3. Draw one more thing: an enemy, a coin or a background tile.', 'platformer'],
    ['🔊 Sound it out', 'Sound it out', '1. Use 🎛️ Make a sound to make your own jump or coin sound.\n2. Use 🎹 Make music to make a song for your level.\n3. Add rules so your sounds play at the right moments.', 'shooter'],
    ['🔀 Remix challenge', 'Remix challenge', '1. In the Showroom, pick a classmate\'s game and press 🔀 Remix it.\n2. Change at least 3 things: a new level, a new power or a new rule.\n3. Share your remix and say what you changed.', 'blank'],
    ['❤️ Health and power-ups', 'Health and power-ups', '1. Give your player a Health counter (start at 3).\n2. Add a power-up that gives health back or makes the player faster.\n3. Show Health on the screen.', 'platformer'],
  ];
  function nextFriday() {
    const d = new Date(); const add = (5 - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + add);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  async function assignmentDialog(a) {
    const mine = await call('/api/games');
    const title = h('input', { type: 'text', value: a ? a.title : '', placeholder: 'Like: Make a maze with 3 levels', maxlength: 100, style: { width: '100%' } });
    const details = h('textarea', { rows: 6, placeholder: 'What should they do? Like:\n1. Add a second level\n2. Give the enemy the Wanders power\n3. Add a Score counter' }); details.value = a ? a.details || '' : '';
    const due = h('input', { type: 'date', value: a && a.due ? a.due : '' });
    const start = h('select', null,
      h('optgroup', { label: 'A starter game' }, TEMPLATES.map(([k, l]) => h('option', { value: 't:' + k }, l))),
      mine.games.length ? h('optgroup', { label: 'One of my games (each student gets a copy)' }, mine.games.map(g => h('option', { value: 'g:' + g.id }, '🎮 ' + g.title))) : null);
    start.value = a ? (a.starter_game ? 'g:' + a.starter_game : 't:' + (a.template || 'blank')) : 't:platformer';
    const announce = h('input', { type: 'checkbox', checked: true });
    const quick = a ? null : h('div', { class: 'field' }, h('span', null, '⚡ Quick weekly challenge (fills everything in; change anything you like)'),
      h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px' } }, CHALLENGES.map(([label, t, d, tpl]) => h('button', { class: 'btn sm alt', type: 'button', onclick: () => {
        title.value = t; details.value = d; due.value = nextFriday();
        if ([...start.options].some(o => o.value === 't:' + tpl)) start.value = 't:' + tpl;
      } }, label))));
    const body = h('div', null, quick, h('label', { class: 'field' }, h('span', null, 'Title'), title), h('label', { class: 'field' }, h('span', null, 'What to do'), details),
      h('div', { class: 'row' }, h('label', { class: 'field' }, h('span', null, 'Due (optional)'), due), h('label', { class: 'field' }, h('span', null, 'Students start from'), start)),
      a ? null : h('label', { class: 'check' }, announce, 'Send the class a message about it'));
    dialog(a ? 'Edit assignment' : '➕ New assignment', body, [{ label: 'Cancel', cls: 'alt' }, { label: a ? 'Save' : 'Give it to the class', cls: 'go', onclick: async () => {
      if (!title.value.trim()) { title.focus(); return false; }
      const v = start.value, b = { title: title.value, details: details.value, due: due.value, template: v.startsWith('t:') ? v.slice(2) : null, starter_game: v.startsWith('g:') ? v.slice(2) : null };
      try {
        if (a) await call('/api/admin/assignments/' + a.id, { method: 'PATCH', body: b });
        else await call('/api/admin/assignments', { method: 'POST', body: Object.assign(b, { announce: announce.checked }) });
      } catch (e) { return false; }
      toast(a ? 'Saved' : 'Assignment sent to the class'); render();
    } }], { wide: true });
  }
  async function workDialog(a) {
    const r = await call('/api/admin/assignments/' + a.id + '/work');
    const tb = h('table', { class: 'list' }, h('tr', null, h('th', null, 'Student'), h('th', null, 'Game'), h('th', null, 'Turned in'), h('th', null, 'Feedback & grade')));
    r.work.forEach(w => {
      const game = w.submitted_game || w.started_game;
      const fb = h('textarea', { rows: 2, placeholder: 'Feedback…' }); fb.value = w.feedback || '';
      const grade = h('input', { type: 'text', value: w.grade || '', placeholder: 'Grade', maxlength: 20, style: { width: '80px' } });
      tb.append(h('tr', null, h('td', null, h('b', null, w.name)),
        h('td', null, game ? h('div', { class: 'row' }, playLink(game), editLink(game)) : h('span', { class: 'muted' }, 'Not started'), w.last_edit ? h('div', null, h('small', { class: 'muted' }, 'Last changed ' + when(w.last_edit))) : null),
        h('td', null, w.submitted_at ? '✓ ' + when(w.submitted_at) : h('span', { class: 'muted' }, '—')),
        h('td', null, w.submitted_at ? h('div', null, fb, h('div', { class: 'row' }, grade, h('button', { class: 'btn sm go', onclick: async () => {
          await call('/api/admin/assignments/' + a.id + '/feedback', { method: 'POST', body: { student: w.key, feedback: fb.value, grade: grade.value } });
          toast('Feedback sent to ' + w.name);
        } }, 'Send'))) : h('button', { class: 'btn sm ghost', onclick: () => messageDialog(w.key, w.name, game) }, '✉️ Nudge'))));
    });
    dialog('📋 ' + a.title, r.work.length ? tb : h('p', null, 'No students yet.'), [], { wide: true });
  }

  // ---------- messages ----------
  async function messages(el) {
    const r = await call('/api/admin/students');
    const to = h('select', null, h('option', { value: '*' }, '📣 The whole class'), r.students.map(s => h('option', { value: s.key }, s.name)));
    const ta = h('textarea', { rows: 6, placeholder: 'Like: Great work today! Remember: every game needs a way to win and a way to lose.' });
    el.append(h('div', { class: 'card' }, h('h3', null, '✉️ Send a message'), h('p', { class: 'muted' }, 'Students see it under ✉️ Mr. Morris with a red number until they read it. For assignments, use the 📋 Assignments tab.'),
      h('label', { class: 'field' }, h('span', null, 'To'), to), ta,
      h('button', { class: 'btn go', style: { marginTop: '8px' }, onclick: async () => {
        if (!ta.value.trim()) { ta.focus(); return; }
        await call('/api/admin/notes', { method: 'POST', body: { student: to.value, text: ta.value.trim(), kind: 'message' } });
        toast('Sent'); ta.value = ''; render();
      } }, '📨 Send')));
    const n = await call('/api/admin/notes');
    const sent = n.notes.filter(x => x.sender === 'teacher').slice(0, 40);
    el.append(h('div', { class: 'card' }, h('h3', null, 'What you sent lately'), sent.length ? h('table', { class: 'list' }, sent.map(x => h('tr', null, h('td', null, x.student === '*' ? '📣 Class' : (x.student_name || x.student)), h('td', null, h('span', { class: 'pill' }, KIND[x.kind] || x.kind)), h('td', { class: 'note-text' }, x.text), h('td', null, h('small', { class: 'muted' }, when(x.created_at))),
      h('td', null, h('button', { class: 'btn sm ghost', title: 'Delete', onclick: () => confirmBox('Delete this message? Students will not see it any more.', 'Delete', async () => { await call('/api/admin/notes/' + x.id, { method: 'DELETE' }); render(); }) }, '🗑'))))) : h('p', { class: 'muted' }, 'Nothing yet.')));
  }

  // ---------- settings ----------
  async function settings(el) {
    const r = await call('/api/admin/settings'), s = r.settings, ai = r.ai;
    const code = h('input', { type: 'text', value: s.join_code, maxlength: 30, style: { textTransform: 'uppercase' } });
    const ann = h('textarea', { rows: 3, placeholder: 'Shows at the top of the studio for every student (leave empty for none).' }); ann.value = s.announcement || '';
    const pw = h('input', { type: 'password', autocomplete: 'new-password', placeholder: 'At least 8 characters' });
    const save = async (b, msg) => { await call('/api/admin/settings', { method: 'PUT', body: b }); toast(msg); render(); };
    el.append(
      h('div', { class: 'card' }, h('h3', null, '🔑 Class code'), h('p', { class: 'muted' }, 'Students use this to make their account. Show it on the board. Change it to stop new accounts.'),
        h('div', { class: 'big-code' }, s.join_code),
        h('p', { class: 'muted' }, 'Studio link: ' + new URL('index.html', location.href).href),
        h('div', { class: 'row' }, code, h('button', { class: 'btn sm go', onclick: () => save({ join_code: code.value }, 'Class code changed') }, 'Save code'), h('button', { class: 'btn sm alt', onclick: () => save({ new_join_code: true }, 'New class code made') }, '🎲 Make a new random code'))),
      h('div', { class: 'card' }, h('h3', null, '📣 Announcement'), ann, h('div', { class: 'row', style: { marginTop: '6px' } }, h('button', { class: 'btn sm go', onclick: () => save({ announcement: ann.value }, 'Announcement saved') }, 'Save announcement'), h('button', { class: 'btn sm ghost', onclick: () => save({ announcement: '' }, 'Announcement removed') }, 'Remove it'))),
      claudeCard(ai, save),
      s.hints_on != null ? hintCard(s, ai, save) : null,
      exportCard(s, save),
      h('div', { class: 'card' }, h('h3', null, '🔒 Teacher password'), h('p', { class: 'muted' }, s.custom_password ? 'You set your own password.' : 'You are using the starting password. You can change it here.'),
        h('div', { class: 'row' }, pw, h('button', { class: 'btn sm go', onclick: () => { if (pw.value.length < 8) { alertBox('Use at least 8 characters.'); return; } save({ password: pw.value }, 'Password changed'); } }, 'Change password'))));
  }

  function hintCard(s, ai, save) {
    const on = h('input', { type: 'checkbox', checked: !!s.hints_on });
    const lim = h('input', { type: 'number', min: 0, max: 100, value: s.hint_limit == null ? 10 : s.hint_limit, style: { width: '70px' } });
    const model = h('select', null, (ai.models || []).map(m => h('option', { value: m.key, selected: (s.hint_model || 'opus') === m.key }, m.label)));
    return h('div', { class: 'card' }, h('h3', null, '💡 Hint helper for students'),
      h('p', { class: 'muted' }, 'When it is on, students get a 💡 Hint button in the studio. They type what they are stuck on and Claude tells them what to click, in a few short steps, so they do it themselves. It never changes their game and never builds it for them. It uses the same Claude key and monthly limit as above. You can read every hint in 📈 Activity.'),
      ai.ready ? null : h('p', null, '⚠ Add a Claude key above first.'),
      h('label', { class: 'check' }, on, ' Turn the hint helper on'),
      h('div', { class: 'row', style: { marginTop: '6px' } }, h('span', null, 'Hints per student per day'), lim, h('small', { class: 'muted' }, '(0 = no limit)'),
        h('span', null, 'Model'), model),
      h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn sm go', onclick: () => save({ hints_on: on.checked, hint_limit: Number(lim.value), hint_model: model.value }, on.checked ? 'Hint helper is on' : 'Hint helper is off') }, 'Save')),
      h('p', { class: 'muted' }, 'A hint sends a short description of the student\'s game, not the whole game, so it costs much less than a fix. Sonnet and Haiku cost less again.'));
  }

  function claudeCard(ai, save) {
    const key = h('input', { type: 'password', autocomplete: 'off', placeholder: 'sk-ant-…', style: { flex: '1', minWidth: '260px' } });
    const cap = h('input', { type: 'text', inputmode: 'decimal', value: String(ai.cap), style: { width: '90px' } });
    return h('div', { class: 'card' }, h('h3', null, '🤖 Claude (fixes and changes games for you)'),
      h('p', { class: 'muted' }, 'With a Claude API key, the 🤖 Ask Claude button in the studio (and 🤖 Fix it with Claude in your inbox) changes a game for you: you type what to fix or add, Claude does it, and you can play it, keep it or Undo it. Only you can use it; students cannot.'),
      ai.test_mode ? h('p', null, '🧪 Test mode is on (no real Claude).') : null,
      h('p', null, ai.key_end ? (ai.from_server ? '✓ Using the Claude key saved on the server.' : '✓ Claude key saved (ends in …' + ai.key_end + ').') : '⚠ No Claude key yet. Add one below.'),
      ai.from_server ? null : h('div', { class: 'row' }, key, h('button', { class: 'btn sm go', onclick: () => { if (!key.value.trim()) { key.focus(); return; } save({ ai_key: key.value.trim() }, 'Claude key saved'); } }, ai.key_end ? 'Replace key' : 'Save key'),
        ai.key_end ? h('button', { class: 'btn sm ghost', onclick: () => confirmBox('Remove the Claude key? The Ask Claude button will stop working.', 'Remove', () => save({ ai_key_clear: true }, 'Claude key removed')) }, 'Remove key') : null),
      h('p', { class: 'muted' }, 'Get a key at platform.claude.com ▸ API keys (use a separate key from AI Studio so you can see what each one spends). The key is kept on the class server and never shown again.'),
      h('div', { class: 'row', style: { marginTop: '8px' } }, h('span', null, 'Spent this month: '), h('b', null, '$' + ai.spent.toFixed(2)), h('span', { class: 'muted' }, '(' + ai.uses + ' change' + (ai.uses === 1 ? '' : 's') + ')'),
        h('span', { class: 'grow' }), h('span', null, 'Monthly limit $'), cap, h('button', { class: 'btn sm alt', onclick: () => save({ ai_cap: Number(cap.value) }, 'Limit saved') }, 'Save limit')),
      h('p', { class: 'muted' }, 'A limit of 0 means no limit. Each change usually costs a few cents with Opus, less with Sonnet or Haiku.'));
  }

  function exportCard(s, save) {
    const tok = h('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_…', style: { flex: '1', minWidth: '260px' } });
    return h('div', { class: 'card' }, h('h3', null, '📦 App exports (Android, Windows, Steam)'),
      h('p', { class: 'muted' }, 'In the studio, 💾 Save ▸ 📦 Export turns a game into an Android app (.apk), a Windows installer, a portable Windows .exe, or a Windows/Mac/Linux zip for Steam. The apps are built on GitHub, so it needs a GitHub token. Web zips and .html files work without one (students can make those too).'),
      h('p', null, s.gh_token_end ? '✓ GitHub token saved (ends in …' + s.gh_token_end + ').' : '⚠ No GitHub token yet. Add one below.'),
      h('div', { class: 'row' }, tok, h('button', { class: 'btn sm go', onclick: () => { if (!tok.value.trim()) { tok.focus(); return; } save({ gh_token: tok.value.trim() }, 'GitHub token saved'); } }, s.gh_token_end ? 'Replace token' : 'Save token'),
        s.gh_token_end ? h('button', { class: 'btn sm ghost', onclick: () => confirmBox('Remove the GitHub token? App builds will stop working.', 'Remove', () => save({ gh_token_clear: true }, 'GitHub token removed')) }, 'Remove token') : null),
      h('p', { class: 'muted' }, 'Make one at github.com ▸ Settings ▸ Developer settings ▸ Fine-grained tokens ▸ Generate new token. Repository access: only Morrfish/PassionsPathways. Permissions: Actions ▸ Read and write. It is kept on the class server and never shown again.'));
  }

  // ---------- the Showroom ----------
  let showFilter = 'pending';
  const SHOW_ST = { pending: ['⏳ Waiting for you', 'open'], shown: ['✓ In the Showroom', 'done'], hidden: ['🙈 Hidden', 'blocked'] };
  const CH_ST = { open: '🎯 Taking games', voting: '🗳️ Voting', closed: '🏁 Finished' };
  async function showroom(el) {
    const r = await call('/api/admin/show'), s = r.settings;
    const link = new URL('showroom.html', location.href).href, codeLink = link + '?code=' + encodeURIComponent(s.show_code);
    const save = async (b, msg) => { await call('/api/admin/settings', { method: 'PUT', body: b }); toast(msg); render(); };
    const code = h('input', { type: 'text', value: s.show_code, maxlength: 30, style: { textTransform: 'uppercase' } });
    const approve = h('input', { type: 'checkbox', checked: s.show_approve, onchange: () => save({ show_approve: approve.checked }, approve.checked ? 'You check games before they show' : 'Shared games show straight away') });
    const openBox = h('input', { type: 'checkbox', checked: s.show_open, onchange: () => save({ show_open: openBox.checked }, openBox.checked ? 'The Showroom is open' : 'The Showroom is closed to visitors') });
    el.append(h('div', { class: 'card' }, h('h3', null, '🔑 Showroom code'),
      h('p', { class: 'muted' }, 'Anyone with this code can play the games in the Showroom (other classes, family at home). Students signed in to the studio get in without it, and only they can like games and vote. It is different from the class code, so visitors cannot make accounts.'),
      h('div', { class: 'big-code' }, s.show_code),
      h('div', { class: 'row', style: { margin: '6px 0' } }, h('span', { class: 'muted' }, 'Link with the code: '), h('a', { href: codeLink, target: '_blank', rel: 'noopener' }, codeLink),
        h('button', { class: 'btn sm alt', onclick: () => { navigator.clipboard.writeText(codeLink).then(() => toast('Link copied'), () => toast(codeLink)); } }, '📋 Copy link')),
      h('div', { class: 'row' }, code, h('button', { class: 'btn sm go', onclick: () => save({ show_code: code.value }, 'Showroom code changed') }, 'Save code'), h('button', { class: 'btn sm alt', onclick: () => save({ new_show_code: true }, 'New Showroom code made') }, '🎲 New random code')),
      h('label', { class: 'check', style: { marginTop: '10px' } }, approve, 'Check games before they show (students\' games wait here until you press ✓ Show it)'),
      h('label', { class: 'check' }, openBox, 'Visitors with the code can come in (turn off to close the Showroom to everyone but your class)')));

    // Challenges.
    const ctitle = h('input', { type: 'text', placeholder: 'Like: Best racing game', maxlength: 100, style: { flex: '1', minWidth: '220px' } });
    const cdetails = h('textarea', { rows: 2, placeholder: 'Details (optional): what to make, the rules, the due date…' });
    const chCard = h('div', { class: 'card' }, h('h3', null, '🎯 Challenges and voting'),
      h('p', { class: 'muted' }, 'Make a challenge, students enter games for it when they share them, then start voting: each student gets one vote per challenge (not for their own game). Results show in the Showroom when you end voting.'),
      h('div', { class: 'row' }, ctitle, h('button', { class: 'btn sm go', onclick: async () => {
        if (!ctitle.value.trim()) { ctitle.focus(); return; }
        await call('/api/admin/show/challenges', { method: 'POST', body: { title: ctitle.value.trim(), details: cdetails.value.trim() } }); toast('Challenge made. Students got a message about it.'); render();
      } }, '➕ Make challenge')), cdetails);
    const setCh = async (c, status, msg) => { await call('/api/admin/show/challenges/' + c.id, { method: 'PATCH', body: { status } }); toast(msg); render(); };
    r.challenges.forEach(c => {
      const results = r.votes.filter(v => v.challenge_id === c.id).sort((a, b) => b.n - a.n);
      const titleOf = id => { const e = r.entries.find(x => x.id === id); return e ? e.title + ' (' + (e.owner_name || '?') + ')' : 'a removed game'; };
      chCard.append(h('div', { style: { borderTop: '1px solid var(--line)', padding: '10px 0' } },
        h('div', { class: 'row' }, h('b', null, c.title), h('span', { class: 'pill ' + (c.status === 'voting' ? 'open' : c.status === 'closed' ? 'done' : 'answered') }, CH_ST[c.status]),
          h('span', { class: 'muted' }, c.entries + ' game' + (c.entries === 1 ? '' : 's') + ' · ' + c.voters + ' vote' + (c.voters === 1 ? '' : 's')), h('span', { class: 'grow' }),
          c.status === 'open' ? h('button', { class: 'btn sm go', onclick: () => setCh(c, 'voting', 'Voting is open. Students got a message.') }, '🗳️ Start voting') : null,
          c.status === 'voting' ? h('button', { class: 'btn sm go', onclick: () => setCh(c, 'closed', 'Voting ended. The winner shows in the Showroom.') }, '🏁 End voting and show the winner') : null,
          c.status !== 'open' ? h('button', { class: 'btn sm alt', onclick: () => setCh(c, 'open', 'Taking games again') }, '↩ Take games again') : null,
          h('button', { class: 'btn sm bad', onclick: () => confirmBox('Delete the challenge "' + c.title + '" and its votes? The games stay in the Showroom.', 'Delete', async () => { await call('/api/admin/show/challenges/' + c.id, { method: 'DELETE' }); render(); }) }, 'Delete')),
        c.details ? h('div', { class: 'note-text muted' }, c.details) : null,
        results.length ? h('ol', { style: { margin: '6px 0 0' } }, results.map(v => h('li', null, titleOf(v.entry_id) + ': ', h('b', null, v.n + ' vote' + (v.n === 1 ? '' : 's'))))) : null));
    });
    el.append(chCard);

    // Games.
    const filters = h('div', { class: 'filters' });
    const n = k => r.entries.filter(e => k === 'all' || e.status === k).length;
    [['pending', 'Waiting for you'], ['shown', 'In the Showroom'], ['hidden', 'Hidden'], ['all', 'Everything']].forEach(([k, l]) => filters.append(h('button', { class: 'btn sm ' + (k === showFilter ? 'go' : 'alt'), onclick: () => { showFilter = k; render(); } }, l + ' (' + n(k) + ')')));
    el.append(h('h3', null, '🎮 Shared games'), filters);
    const list = r.entries.filter(e => showFilter === 'all' || e.status === showFilter);
    if (!list.length) el.append(h('div', { class: 'card empty' }, showFilter === 'pending' ? '🎉 Nothing waiting. When a student shares a game it shows up here for you to check.' : 'Nothing here.'));
    const setE = async (e, body, msg) => { await call('/api/admin/show/entries/' + e.id, { method: 'PATCH', body }); toast(msg); render(); };
    list.forEach(e => {
      const chal = h('select', { onchange: () => setE(e, { challenge_id: chal.value }, 'Challenge changed') }, h('option', { value: '' }, '(no challenge)'), r.challenges.map(c => h('option', { value: c.id, selected: c.id === e.challenge_id }, '🎯 ' + c.title)));
      el.append(h('div', { class: 'card' }, h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '14px' } },
        e.thumb ? h('img', { src: e.thumb, alt: '', style: { width: '192px', height: '108px', objectFit: 'cover', borderRadius: '10px' } }) : h('div', { style: { width: '192px', height: '108px', borderRadius: '10px', background: 'linear-gradient(135deg,#6a2fd6,#1de9c8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' } }, '🎮'),
        h('div', { class: 'grow' },
          h('div', { class: 'row' }, h('b', { style: { fontSize: '1.05rem' } }, e.title), h('span', { class: 'muted' }, 'by ' + (e.owner_name || e.owner_key)), h('span', { class: 'pill ' + SHOW_ST[e.status][1] }, SHOW_ST[e.status][0]), h('span', { class: 'grow' }), h('small', { class: 'muted' }, when(e.updated_at))),
          e.blurb ? h('div', { class: 'note-text' }, e.blurb) : null,
          h('div', { class: 'muted' }, '❤️ ' + e.likes + ' · 🎮 played ' + e.plays + (e.plays === 1 ? ' time' : ' times')),
          h('div', { class: 'row', style: { marginTop: '8px' } },
            e.status !== 'shown' ? h('button', { class: 'btn sm go', onclick: () => setE(e, { status: 'shown' }, '✓ It is in the Showroom') }, '✓ Show it') : null,
            e.status !== 'hidden' ? h('button', { class: 'btn sm alt', onclick: () => setE(e, { status: 'hidden' }, 'Hidden from the Showroom') }, '🙈 Hide') : null,
            h('a', { class: 'btn sm alt', href: 'showroom.html?play=' + encodeURIComponent(e.id), target: '_blank', rel: 'noopener', title: 'Play the Showroom copy' }, '▶ Play it'),
            editLink(e.game_id, '🛠️ Open their game'), chal,
            h('button', { class: 'btn sm bad', onclick: () => confirmBox('Take "' + e.title + '" out of the Showroom? Their game stays saved in their account.', 'Take it out', async () => { await call('/api/admin/show/entries/' + e.id, { method: 'DELETE' }); toast('Taken out'); render(); }) }, '🗑 Take out'))))));
    });
  }

  // ---------- start ----------
  $('#signOut').addEventListener('click', () => { ACC.signOut(); location.reload(); });
  if (!ACC.isTeacher()) { signIn(); return; }
  render();
  async function poll() { try { const me = await ACC.meInfo(); counts.open = me.unread; const b = document.querySelector('.dash-tabs button'); if (b) { const old = b.querySelector('.badge'); if (old) old.remove(); if (me.unread) b.append(h('span', { class: 'badge' }, me.unread)); } } catch (e) { /* ignore */ } }
  poll(); setInterval(poll, 60000);
})();
