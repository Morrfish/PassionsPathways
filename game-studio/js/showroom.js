// Mr. Morris's Game Studio: the Showroom. Everyone with the Showroom code (or signed in to the
// studio) can play the games students shared. Signed-in students can like games and vote in
// challenges. Games play in the same sandboxed frame as the studio (js/player.js).
(function () {
  'use strict';
  const ACC = window.GS_ACCOUNT, PLAYER = window.GS_PLAYER;
  const VER = '20';
  const $ = s => document.querySelector(s);
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(x => add(el, x)); else el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  function toast(text) {
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const t = h('div', { class: 'toast', role: 'status' }, text);
    document.body.append(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3200);
  }

  const QS = new URLSearchParams(location.search);
  let code = (QS.get('code') || '').trim().toUpperCase();
  try { if (code) localStorage.setItem('mmgs.showCode', code); else code = localStorage.getItem('mmgs.showCode') || ''; } catch (e) { /* ignore */ }
  const call = (path, opts) => ACC.api(path, Object.assign({}, opts || {}, { headers: code ? { 'X-Show-Code': code } : {} }));

  let data = null, filter = 'all', sort = 'new', search = '';

  // ---------- the door ----------
  function gate(message) {
    const main = $('#show'); main.innerHTML = '';
    const input = h('input', { type: 'text', value: code, placeholder: 'SHOWROOM CODE', 'aria-label': 'Showroom code', autocomplete: 'off', maxlength: 30 });
    const err = h('p', { class: 'err' }, message || '');
    const go = () => { code = input.value.trim().toUpperCase(); try { localStorage.setItem('mmgs.showCode', code); } catch (e) { /* ignore */ } load(); };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    main.append(h('div', { class: 'gate' },
      h('img', { src: 'img/logo.png', alt: "Mr. Morris's Game Studio" }),
      h('h2', { style: { fontSize: '1.4rem', margin: '10px 0 4px' } }, '🏆 Welcome to the Showroom'),
      h('p', null, 'Play the games Mr. Morris\'s students made. Type the Showroom code to come in.'),
      input, err, h('button', { class: 'btn go', onclick: go }, 'Come in'),
      h('p', { class: 'hint', style: { marginTop: '14px' } }, 'Students: sign in to the studio first and you can come straight in, like games and vote.')));
    setTimeout(() => input.focus(), 30);
  }

  async function load() {
    renderWho();
    try { data = await call('/api/show'); }
    catch (e) {
      if (e.data && e.data.need_code || e.status === 403 || e.status === 429) { gate(code ? e.message : ''); return; }
      $('#show').innerHTML = ''; $('#show').append(h('div', { class: 'gate' }, h('p', { class: 'err' }, '⚠ ' + e.message), h('button', { class: 'btn', onclick: load }, 'Try again')));
      return;
    }
    render();
    const want = QS.get('play');
    if (want) {
      const e = data.entries.find(x => x.id === want);
      if (e) play(e);
      else if (ACC.isTeacher()) play({ id: want, title: 'Preview (not in the Showroom yet)', owner_name: 'a student', likes: 0, plays: 0, mine: true, preview: true });
    }
  }
  function renderWho() {
    const w = $('#who'); w.innerHTML = '';
    if (ACC.signedIn()) w.append(h('span', { style: { color: '#c9c0ff', fontWeight: 700, marginRight: '8px' } }, '👤 ' + ACC.me.name));
  }

  // ---------- the games ----------
  const student = () => ACC.signedIn() && !ACC.isTeacher();
  const challengeOf = e => data.challenges.find(c => c.id === e.challenge_id);
  function winners(c) {
    const list = data.entries.filter(e => e.challenge_id === c.id && e.votes);
    const top = Math.max(0, ...list.map(e => e.votes));
    return top ? list.filter(e => e.votes === top) : [];
  }
  function render() {
    const main = $('#show'); main.innerHTML = '';
    main.append(h('div', { class: 'hero' },
      h('div', { class: 'grow' }, h('h1', null, '🏆 The Showroom'), h('p', null, 'Games made by Mr. Morris\'s students. Click one to play!')),
      student() ? h('a', { class: 'btn go', href: 'index.html' }, '➕ Share one of my games') : null));
    // Challenges.
    const live = data.challenges.filter(c => c.status !== 'closed' || winners(c).length);
    if (live.length) {
      const box = h('div', { class: 'challenges' });
      live.slice(0, 6).forEach(c => {
        const n = data.entries.filter(e => e.challenge_id === c.id).length, my = data.my_votes[c.id];
        const w = c.status === 'closed' ? winners(c) : [];
        box.append(h('div', { class: 'chal ' + c.status },
          h('span', { class: 'tag ' + c.status }, c.status === 'open' ? '🎯 Challenge: send your games' : c.status === 'voting' ? '🗳️ Voting now' : '🏁 Finished'),
          h('h3', null, c.title), c.details ? h('p', null, c.details) : null,
          w.length ? h('p', null, '🥇 Winner' + (w.length > 1 ? 's' : '') + ': ' + w.map(e => e.title + ' by ' + e.owner_name).join(', ')) : null,
          c.status === 'voting' ? h('p', null, student() ? (my ? '✓ You voted. You can change your vote until voting ends.' : 'Play the games, then press 🗳️ Vote on your favourite.') : 'Students vote (signed in to the studio).') : null,
          h('button', { class: 'chip' + (filter === c.id ? ' on' : ''), onclick: () => { filter = filter === c.id ? 'all' : c.id; render(); } }, filter === c.id ? 'Show every game' : 'See its ' + n + ' game' + (n === 1 ? '' : 's'))));
      });
      main.append(box);
    }
    // Search and sort.
    const find = h('input', { type: 'search', placeholder: '🔎 Find a game or a maker', value: search, 'aria-label': 'Find a game' });
    find.addEventListener('input', () => { search = find.value; drawGrid(); });
    const bar = h('div', { class: 'bar' }, find);
    [['new', '🆕 Newest'], ['played', '🔥 Most played'], ['liked', '❤️ Most liked']].forEach(([k, l]) => bar.append(h('button', { class: 'chip' + (sort === k ? ' on' : ''), onclick: () => { sort = k; render(); } }, l)));
    if (filter !== 'all') bar.append(h('button', { class: 'chip on', onclick: () => { filter = 'all'; render(); } }, '✕ ' + ((data.challenges.find(c => c.id === filter) || {}).title || 'Challenge')));
    main.append(bar);
    const grid = h('div', { class: 'grid' });
    main.append(grid);
    function drawGrid() {
      grid.innerHTML = '';
      const q = search.trim().toLowerCase();
      let list = data.entries.filter(e => (filter === 'all' || e.challenge_id === filter) && (!q || (e.title + ' ' + e.owner_name + ' ' + e.blurb).toLowerCase().includes(q)));
      if (sort === 'played') list.sort((a, b) => b.plays - a.plays); else if (sort === 'liked') list.sort((a, b) => b.likes - a.likes);
      if (!list.length) { grid.append(h('div', { class: 'empty', style: { gridColumn: '1 / -1' } }, data.entries.length ? 'No games match.' : '🎮 No games yet. Students share games from the studio with 🏆 Showroom.')); return; }
      list.forEach(e => grid.append(card(e)));
    }
    drawGrid();
  }
  function likeButton(e) {
    const on = data.liked.includes(e.id);
    return h('button', { class: 'like' + (on ? ' on' : ''), disabled: !student() || e.mine, title: e.mine ? 'Your own game' : student() ? (on ? 'Take your like back' : 'Like it') : 'Sign in to the studio to like games', onclick: ev => { ev.stopPropagation(); like(e); } }, (on ? '❤️ ' : '🤍 ') + e.likes);
  }
  function card(e) {
    const c = challengeOf(e), won = c && c.status === 'closed' && winners(c).includes(e);
    const thumb = h('button', { class: 'thumb', title: 'Play ' + e.title, onclick: () => play(e) },
      e.thumb ? h('img', { src: e.thumb, alt: '', loading: 'lazy' }) : h('span', { class: 'none' }, '🎮'),
      h('span', { class: 'playme' }, '▶'), won ? h('span', { class: 'win' }, '🥇 Winner') : null);
    const voting = c && c.status === 'voting', myVote = c && data.my_votes[c.id] === e.id;
    return h('div', { class: 'game' }, thumb,
      h('div', { class: 'info' },
        h('h3', null, e.title), h('div', { class: 'by' }, 'by ' + (e.owner_name || 'a student') + (e.mine ? ' (you)' : '')),
        c ? h('div', null, h('span', { class: 'tag ' + c.status, style: { background: '#efe7ff', color: '#4b1ea6' } }, '🎯 ' + c.title)) : null,
        e.blurb ? h('div', { class: 'blurb' }, e.blurb) : h('div', { class: 'blurb' }),
        h('div', { class: 'meta' },
          h('button', { class: 'btn sm go', onclick: () => play(e) }, '▶ Play'), likeButton(e),
          h('span', { class: 'grow' }),
          e.votes != null ? h('span', { class: 'by' }, '🗳️ ' + e.votes) : null,
          e.remixes ? h('span', { class: 'by', title: 'Times remixed' }, '🔀 ' + e.remixes) : null,
          h('span', { class: 'by', title: 'Times played' }, '🎮 ' + e.plays)),
        remixButton(e),
        voting && student() && !e.mine ? h('button', { class: 'btn sm vote' + (myVote ? ' on' : ''), onclick: () => vote(c, e) }, myVote ? '✓ My vote' : '🗳️ Vote for this one') : null));
  }
  // Remix: a signed-in student gets their own copy of the game to change; the maker's name stays on it.
  function remixButton(e) {
    if (!ACC.signedIn() || e.mine || e.remix !== true) return null;  // older servers don't send remix
    return h('button', { class: 'btn sm alt', style: { marginTop: '6px' }, title: 'Make your own copy of this game to change. ' + (e.owner_name || 'The maker') + ' stays credited as the maker of the original.', onclick: ev => { ev.stopPropagation(); remix(e); } }, '🔀 Remix it');
  }
  async function remix(e) {
    if (!confirm('Make your own copy of "' + e.title + '" to change? It goes into your games as "' + e.title + ' (remix)". ' + (e.owner_name || 'The maker') + ' stays credited.')) return;
    try {
      const r = await ACC.api('/api/show/' + encodeURIComponent(e.id) + '/remix', { method: 'POST', body: {} });
      e.remixes = (e.remixes || 0) + 1;
      location.href = 'index.html?game=' + encodeURIComponent(r.game_id);
    } catch (err) { toast('⚠ ' + err.message); }
  }
  async function like(e) {
    try {
      const r = await ACC.api('/api/show/' + encodeURIComponent(e.id) + '/like', { method: 'POST' });
      e.likes = r.likes;
      data.liked = data.liked.filter(x => x !== e.id).concat(r.liked ? [e.id] : []);
      render();
      if (openPlay && openPlay.e === e) openPlay.refresh();
    } catch (err) { toast('⚠ ' + err.message); }
  }
  async function vote(c, e) {
    try {
      await ACC.api('/api/show/challenges/' + encodeURIComponent(c.id) + '/vote', { method: 'POST', body: { entry_id: e.id } });
      data.my_votes[c.id] = e.id; render(); toast('🗳️ You voted for ' + e.title + '!');
    } catch (err) { toast('⚠ ' + err.message); }
  }

  // ---------- playing ----------
  let openPlay = null;
  async function play(e) {
    let src, project;
    try { [src, { project }] = await Promise.all([PLAYER.sources(VER), call('/api/show/' + encodeURIComponent(e.id) + '/game')]); }
    catch (err) { toast('⚠ ' + (err.message || 'The game could not load.')); return; }
    if (!e.preview) call('/api/show/' + encodeURIComponent(e.id) + '/play', { method: 'POST' }).then(() => { e.plays++; }).catch(() => {});
    const saveKey = 'mmgs.showsave.' + e.id;
    let saved = null; try { saved = localStorage.getItem(saveKey); } catch (err) { /* ignore */ }
    const setKey = 'mmgs.showsettings.' + e.id;
    let settings = null; try { settings = localStorage.getItem(setKey); } catch (err) { /* ignore */ }
    const opts = { title: true, saved, settings };
    const frame = h('iframe', { class: 'play-frame', sandbox: 'allow-scripts allow-pointer-lock', allow: 'fullscreen; gamepad', allowfullscreen: true, title: e.title });
    const likeSlot = h('span');
    const close = () => { back.remove(); window.removeEventListener('message', onMsg); document.removeEventListener('keydown', onKey, true); openPlay = null; history.replaceState(null, '', location.pathname + (QS.get('code') ? '?code=' + encodeURIComponent(QS.get('code')) : '')); render(); };
    const restart = () => { frame.srcdoc = PLAYER.html(project, opts, src); setTimeout(() => frame.focus(), 100); };
    const back = h('div', { class: 'play-back' },
      h('div', { class: 'play-bar' }, h('b', null, '▶ ' + e.title + '  ', h('small', { style: { fontWeight: 400, color: '#c9c0ff' } }, 'by ' + e.owner_name)),
        likeSlot, remixButton(e), h('span', { class: 'hint', style: { color: '#b9b3e6', margin: 0 } }, 'Esc to leave'),
        h('button', { class: 'btn sm alt', onclick: restart }, '↻ Start over'),
        h('button', { class: 'btn sm go', onclick: close }, '✕ Back to the Showroom')),
      frame);
    function onMsg(ev) {
      if (ev.source !== frame.contentWindow || !ev.data) return;
      if (ev.data.mmgs === 'esc') { close(); return; }
      if (ev.data.mmgs === 'settings' && typeof ev.data.data === 'string' && ev.data.data.length < 2000) { opts.settings = ev.data.data; try { localStorage.setItem(setKey, ev.data.data); } catch (err) { /* ignore */ } return; }
      if (ev.data.mmgs === 'save') {
        const d = typeof ev.data.data === 'string' && ev.data.data.length < 200000 ? ev.data.data : null;
        opts.saved = d;
        try { if (d) localStorage.setItem(saveKey, d); else localStorage.removeItem(saveKey); } catch (err) { /* storage full */ }
      }
    }
    function onKey(ev) { if (ev.key === 'Escape') { ev.preventDefault(); close(); } }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey, true);
    document.body.append(back);
    openPlay = { e, refresh: () => { likeSlot.innerHTML = ''; likeSlot.append(likeButton(e)); } };
    openPlay.refresh();
    history.replaceState(null, '', '?' + (QS.get('code') ? 'code=' + encodeURIComponent(QS.get('code')) + '&' : '') + 'play=' + encodeURIComponent(e.id));
    restart();
  }

  load();
})();
