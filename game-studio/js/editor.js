// Mr. Morris's Game Studio: the editor. Games are saved in this browser (localStorage) for
// now; accounts, the teacher view and the showroom come in the next stages.
(function () {
  'use strict';
  const A = window.GS_ART, C = window.GS_CAT, E = window.GS_ENGINE, T = window.GS_TEMPLATES, ART = window.GS_ARTSTUDIO, ACC = window.GS_ACCOUNT;
  const QS = new URLSearchParams(location.search);
  const VER = '20';
  const $ = (s, r) => (r || document).querySelector(s);

  // ---------- tiny DOM helper ----------
  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(x => add(el, x)); return; }
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => T.newId(p);

  // ---------- state ----------
  let P = null;                 // the game being edited
  let lvl = 0;                  // which level is open
  let sel = { item: null, thing: null };
  let tab = 'level';
  let zoom = 1, snapOn = true, paintOn = false;
  let undo = [], redo = [];
  let cloud = null;             // { meta } when the open game is saved on the class server
  let changeSeq = 0, savedSeq = 0;

  const thingById = id => P.things.find(t => t.id === id);
  const level = () => P.levels[lvl];
  const itemThing = it => thingById(it.thing);

  // ---------- saving ----------
  const IDX = 'mmgs.index', KEY = id => 'mmgs.game.' + id;
  function listGames() { try { return JSON.parse(localStorage.getItem(IDX)) || []; } catch (e) { return []; } }
  function loadGame(id) { try { return JSON.parse(localStorage.getItem(KEY(id))); } catch (e) { return null; } }
  function setSaved(text, bad) { const s = $('#saved'); s.textContent = text; s.classList.toggle('bad', !!bad); }
  function saveNow() {
    clearTimeout(saveTimer);
    P.updated = Date.now();
    if (cloud) { cloudSave(); return; }
    try {
      localStorage.setItem(KEY(P.id), JSON.stringify(P));
      const list = listGames().filter(g => g.id !== P.id);
      list.unshift({ id: P.id, title: P.title, updated: P.updated });
      localStorage.setItem(IDX, JSON.stringify(list));
      localStorage.setItem('mmgs.last', P.id);
      setSaved('✓ Saved in this browser'); savedSeq = changeSeq;
    } catch (e) {
      setSaved('⚠ Not saved: this browser is out of room. Use Save ▸ Download project file.', true);
    }
  }
  let saveTimer = 0;
  function save() { changeSeq++; setSaved('Saving…'); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, cloud ? 1200 : 400); }
  let cloudBusy = false, cloudAgain = false, retryTimer = 0;
  function savedText() { return cloud && ACC.isTeacher() && cloud.meta.owner !== 'teacher' ? '✓ Saved to ' + cloud.meta.owner_name + '\'s account' : '✓ Saved to your account'; }
  async function cloudSave(force) {
    if (!cloud || !P) return;
    if (cloudBusy) { cloudAgain = true; return; }
    cloudBusy = true; setSaved('Saving…');
    const id = P.id, seq = changeSeq;
    try {
      await ACC.saveGame(P, force);
      if (P && P.id === id) { savedSeq = Math.max(savedSeq, seq); if (savedSeq >= changeSeq) setSaved(savedText()); }
    } catch (e) {
      if (e.status === 409) {
        setSaved('⚠ Not saved: changed somewhere else', true);
        dialog('This game changed somewhere else', h('p', null, e.message + ' (This happens when the same game is open in two places, or Mr. Morris fixed something in it.)'), [
          { label: 'Keep mine (replace it)', cls: 'alt', onclick: () => { cloudSave(true); } },
          { label: 'Open the newest copy', cls: 'go', onclick: () => { openCloud(id); } }], { narrow: true });
      } else if (e.signedOut) { setSaved('⚠ Not saved: please sign in again', true); renderAccount(); signInDialog(false, () => cloudSave()); }
      else if (e.status === 413 || e.status === 400 || e.status === 403 || e.status === 404) { setSaved('⚠ Not saved', true); alertBox('Your game could not be saved: ' + e.message); }
      else { setSaved('⚠ Not saved yet. Trying again…', true); clearTimeout(retryTimer); retryTimer = setTimeout(() => cloudSave(), 8000); }
    }
    cloudBusy = false;
    if (cloudAgain) { cloudAgain = false; cloudSave(); }
  }

  // ---------- undo ----------
  function snapshot() { undo.push(JSON.stringify(P)); if (undo.length > 80) undo.shift(); redo = []; updateUndo(); }
  function change(fn) { snapshot(); fn(); save(); renderAll(); }
  function updateUndo() { $('#btnUndo').disabled = !undo.length; $('#btnRedo').disabled = !redo.length; }
  function restore(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(P));
    P = JSON.parse(from.pop());
    fixState(); save(); renderAll();
  }
  function fixState() {
    if (lvl >= P.levels.length) lvl = P.levels.length - 1;
    if (lvl < 0) lvl = 0;
    if (sel.item && !level().items.some(i => i.id === sel.item)) sel.item = null;
    if (sel.thing && !thingById(sel.thing)) sel.thing = null;
  }

  function openGame(game, meta) {
    P = game;
    cloud = meta ? { meta } : null;
    changeSeq = savedSeq = 0;
    P.things = P.things || []; P.levels = P.levels && P.levels.length ? P.levels : [{ id: uid('l'), name: 'Level 1', bg: '#8fd3ff', w: 800, h: 450, items: [] }];
    P.rules = P.rules || []; P.counters = P.counters || []; P.art = P.art || {}; P.sounds = P.sounds || {};
    P.width = P.width || 800; P.height = P.height || 450;
    Object.keys(P.art).forEach(id => { const a = P.art[id]; if (!a.frames) { a.frames = a.src ? [a.src] : []; delete a.src; } a.fps = a.fps || 8; a.name = a.name || 'My picture'; });
    lvl = 0; sel = { item: null, thing: null }; undo = []; redo = [];
    $('#gameTitle').value = P.title || 'My Game';
    if (cloud) { try { localStorage.setItem('mmgs.lastCloud', P.id); } catch (e) { /* ignore */ } setSaved(savedText()); }
    else saveNow();
    renderAll(); updateUndo(); renderTeacherBar(); resumeLesson();
    A.preload(P).then(() => { if (P === game) { renderThings(); drawLevel(); } });
    requestAnimationFrame(() => { const st = $('#stage'); st.scrollLeft = 0; st.scrollTop = 0; });
  }

  // ---------- small pictures ----------
  function thumb(t, size) {
    size = size || 48;
    const cv = h('canvas', { width: size * 2, height: size * 2 });
    const g = cv.getContext('2d');
    g.scale(2, 2);
    if (!t) return cv;
    if (t.kind === 'text') {
      g.fillStyle = t.color || '#fff'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 4;
      g.font = 'bold ' + Math.round(size * 0.5) + 'px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeText('Aa', size / 2, size / 2); g.fillText('Aa', size / 2, size / 2);
      return cv;
    }
    if (UI_KINDS[t.kind]) { const k = Math.min((size - 4) / (t.w || 100), (size - 4) / (t.h || 40)); A.draw(g, Object.assign({}, t, { size: (t.size || 22) * k }), P, (size - (t.w || 100) * k) / 2, (size - (t.h || 40) * k) / 2, (t.w || 100) * k, (t.h || 40) * k, { value: 50, ratio: 0.6, on: true }); return cv; }
    let w = t.w || 48, hh = t.h || 48;
    if (t.tile) { const s = A.size(t.art, P); w = s.w; hh = s.h; }
    const k = Math.min((size - 4) / w, (size - 4) / hh, t.art && t.art.startsWith('shape:') ? 1 : 3);
    const dw = w * k, dh = hh * k;
    A.draw(g, Object.assign({}, t, { tile: false }), P, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return cv;
  }
  const UI_KINDS = { button: 1, slider: 1, switch: 1 };
  // A bigger, true-to-size picture of a button, slider or switch.
  function uiThumb(t) {
    const w = Math.min(170, t.w), k = w / t.w, hh = Math.round(t.h * k) + 8;
    const cv = h('canvas', { width: (w + 8) * 2, height: hh * 2, style: { width: (w + 8) + 'px', height: hh + 'px', display: 'block', margin: '0 auto 6px' } }), g = cv.getContext('2d');
    g.scale(2, 2); A.draw(g, Object.assign({}, t, { size: (t.size || 22) * k }), P, 4, 4, w, t.h * k, { value: 60, ratio: 0.6, on: true });
    return cv;
  }
  function artThumb(key, size) {
    const s = A.size(key, P);
    return thumb({ kind: 'sprite', art: key, w: s.w, h: s.h, color: '#4cc9f0' }, size);
  }

  // ---------- render everything ----------
  function renderAll() {
    fixState();
    renderLevels(); renderThings(); renderCounters(); renderSounds();
    renderTabs(); renderProps(); updateUndo();
    $('#ruleCount').textContent = P.rules.length || '';
    if (lesson) setTimeout(lessonTick, 0);
  }

  // Levels list
  function renderLevels() {
    const box = $('#levels'); box.innerHTML = '';
    P.levels.forEach((l, i) => {
      box.append(h('button', { class: 'level-btn' + (i === lvl ? ' on' : ''), onclick: () => { lvl = i; sel.item = null; renderAll(); }, ondblclick: renameLevel },
        h('span', { class: 'sw', style: { background: l.bg || '#8fd3ff' } }), l.name));
    });
    const tools = $('#levelTools'); tools.innerHTML = '';
    tools.append(
      h('button', { class: 'icon-btn', title: 'Rename this level', onclick: renameLevel }, '✏️ Rename'),
      h('button', { class: 'icon-btn', title: 'Copy this level', onclick: () => change(() => { const c = JSON.parse(JSON.stringify(level())); c.id = uid('l'); c.name = uniqueLevelName(c.name + ' copy'); c.items.forEach(it => { it.id = uid('i'); }); P.levels.splice(lvl + 1, 0, c); lvl++; }) }, '⧉'),
      h('button', { class: 'icon-btn', title: 'Move up', disabled: lvl === 0, onclick: () => change(() => { const [l] = P.levels.splice(lvl, 1); P.levels.splice(lvl - 1, 0, l); lvl--; }) }, '↑'),
      h('button', { class: 'icon-btn', title: 'Move down', disabled: lvl === P.levels.length - 1, onclick: () => change(() => { const [l] = P.levels.splice(lvl, 1); P.levels.splice(lvl + 1, 0, l); lvl++; }) }, '↓'),
      h('button', { class: 'icon-btn danger', title: 'Delete this level', disabled: P.levels.length < 2, onclick: deleteLevel }, '🗑'));
  }
  function uniqueLevelName(base) { let n = base, i = 2; while (P.levels.some(l => l.name === n)) n = base + ' ' + i++; return n; }
  function renameLevel() {
    ask('Rename level', 'Level name', level().name, v => {
      v = v.trim(); if (!v || v === level().name) return;
      if (P.levels.some(l => l.name === v)) { alertBox('There is already a level called "' + v + '".'); return; }
      change(() => { level().name = v; });
    });
  }
  function deleteLevel() {
    if (P.levels.length < 2) return;
    confirmBox('Delete "' + level().name + '" and everything in it?', 'Delete level', () => change(() => {
      const gone = level().id;
      P.levels.splice(lvl, 1);
      P.rules.forEach(r => { if (r.when) r.when = r.when.filter(s => s.level !== gone); if (r.do) r.do = r.do.filter(s => s.level !== gone); });
      lvl = Math.max(0, lvl - 1); sel.item = null;
    }));
  }

  // Things list
  function renderThings() {
    const box = $('#things'); box.innerHTML = '';
    if (!P.things.length) box.append(h('div', { class: 'empty' }, 'No things yet. Click ＋ New thing to pick a picture.'));
    P.things.forEach(t => {
      const tile = h('div', { class: 'thing-tile' + (sel.thing === t.id ? ' on' : ''), draggable: 'true', title: t.name + ': drag into the level',
        onclick: () => { sel = { item: null, thing: t.id }; renderThings(); renderProps(); drawLevel(); },
        ondragstart: e => { e.dataTransfer.setData('text/plain', 'thing:' + t.id); e.dataTransfer.effectAllowed = 'copy'; } },
        thumb(t), h('div', { class: 'nm' }, t.name));
      box.append(tile);
    });
  }

  // Counters list
  function renderCounters() {
    const box = $('#counters'); box.innerHTML = '';
    if (!P.counters.length) box.append(h('div', { class: 'empty' }, 'No counters.'));
    P.counters.forEach((c, i) => {
      box.append(h('div', { class: 'counter-row' },
        h('input', { type: 'text', value: c.name, 'aria-label': 'Counter name', onchange: e => renameCounter(i, e.target.value) }),
        h('input', { type: 'number', value: c.start, title: 'Starts at', 'aria-label': 'Starts at', onchange: e => change(() => { c.start = Number(e.target.value) || 0; }) }),
        h('button', { class: 'icon-btn eye', title: c.show ? 'Shown on the game screen (click to hide)' : 'Hidden from the game screen (click to show)', onclick: () => change(() => { c.show = !c.show; }) }, c.show ? '👁️' : '🚫'),
        h('button', { class: 'icon-btn tick', title: !c.tick ? 'Click to make it count by itself every second (like a timer)' : c.tick < 0 ? 'Counts down 1 every second (click to change)' : 'Counts up 1 every second (click to change)', onclick: () => change(() => { c.tick = !c.tick ? -1 : c.tick < 0 ? 1 : 0; if (!c.tick) delete c.tick; }) }, !c.tick ? '⏱' : c.tick < 0 ? '⏬' : '⏫'),
        h('button', { class: 'icon-btn danger', title: 'Delete counter', onclick: () => confirmBox('Delete the counter "' + c.name + '"? Rule steps that use it will be removed.', 'Delete', () => change(() => {
          P.counters.splice(i, 1);
          P.rules.forEach(r => { if (r.when) r.when = r.when.filter(s => s.counter !== c.name); if (r.do) r.do = r.do.filter(s => s.counter !== c.name); });
        })) }, '×')));
    });
  }
  function cleanName(v) { return String(v || '').replace(/["\\{}]/g, '').trim().replace(/^@+/, '').slice(0, 30); }
  // A thing blank can hold a thing id or a group ("g:Enemies").
  const groupNames = () => [...new Set(P.things.map(t => t.group).filter(Boolean))].sort();
  const thingOk = v => String(v || '').startsWith('g:') ? P.things.some(t => t.group === String(v).slice(2)) : !!thingById(v);
  function renameCounter(i, v) {
    const c = P.counters[i], old = c.name;
    v = cleanName(v);
    if (!v || v === old) { renderCounters(); return; }
    if (P.counters.some(x => x.name === v)) { alertBox('There is already a counter called "' + v + '".'); renderCounters(); return; }
    change(() => {
      c.name = v;
      const swap = s => String(s).split('{' + old + '}').join('{' + v + '}');
      P.rules.forEach(r => {
        (r.when || []).concat(r.do || []).forEach(s => { ['counter', 'from', 'other'].forEach(k => { if (s[k] === old) s[k] = v; }); if (s.text != null) s.text = swap(s.text); });
        if (r.code != null) r.code = r.code.split('"' + old + '"').join('"' + v + '"');
      });
      P.things.forEach(t => { if (t.text) t.text = swap(t.text); });
    });
  }
  function addCounter(then) {
    ask('New counter', 'Name (like Score, Lives, Coins or Time)', '', v => {
      v = cleanName(v); if (!v) return;
      if (P.counters.some(x => x.name === v)) { alertBox('There is already a counter called "' + v + '".'); return; }
      change(() => { P.counters.push({ name: v, start: 0, show: true }); });
      if (then) then(v);
    });
  }

  // ---------- tabs ----------
  function renderTabs() {
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $('#paneLevel').hidden = tab !== 'level';
    $('#paneRules').hidden = tab !== 'rules';
    $('#paneCode').hidden = tab !== 'code';
    $('#paneArt').hidden = tab !== 'art';
    document.querySelector('.studio').classList.toggle('art-mode', tab === 'art');
    if (tab === 'art') ART.refresh();
    if (tab === 'level') renderLevelPane();
    if (tab === 'rules') renderRules();
    if (tab === 'code') renderCode();
  }
  function setTab(t) {
    if (t === tab) return;
    if (tab === 'art') ART.hide();
    tab = t; renderTabs();
    if (t === 'art') ART.show();
    lessonTick(); placeLesson();
  }

  // ---------- level editor ----------
  function renderLevelPane() {
    const L = level(), bar = $('#levelBar');
    bar.innerHTML = '';
    bar.append(
      h('label', null, 'Size', h('input', { type: 'number', value: L.w, min: P.width, step: 48, title: 'Level width', onchange: e => change(() => { L.w = Math.max(P.width, Number(e.target.value) || P.width); }) }),
        '×', h('input', { type: 'number', value: L.h, min: P.height, step: 48, title: 'Level height', onchange: e => change(() => { L.h = Math.max(P.height, Number(e.target.value) || P.height); }) })),
      h('label', null, 'Colour', h('input', { type: 'color', value: L.bg || '#8fd3ff', onchange: e => change(() => { L.bg = e.target.value; }) })),
      h('label', { title: 'Hides the counters on this level. For title, menu and character select screens.' }, h('input', { type: 'checkbox', checked: !!L.menu, onchange: e => change(() => { if (e.target.checked) L.menu = true; else delete L.menu; }) }), 'Menu screen'),
      h('button', { class: 'btn sm alt', title: 'Moving backgrounds, videos, effects and music for this level', onclick: () => backgroundDialog() }, '🌄 Background & music' + ((L.layers || []).length ? ' (' + L.layers.length + ')' : '')),
      h('span', { class: 'sep' }),
      h('button', { class: 'btn sm ' + (paintOn ? 'go' : 'alt'), title: 'Paint: click and drag to fill the level with the thing picked on the left. Right-click (or hold Alt) to rub out.', onclick: () => { paintOn = !paintOn; if (paintOn && !sel.thing) toast('Pick a thing on the left, then paint with it in the level.'); renderLevelPane(); } }, paintOn ? '🖌️ Painting (on)' : '🖌️ Paint'),
      h('span', { class: 'sep' }),
      h('label', null, h('input', { type: 'checkbox', checked: snapOn, onchange: e => { snapOn = e.target.checked; } }), 'Snap to grid'),
      h('span', { class: 'sep' }),
      h('button', { class: 'icon-btn', title: 'Zoom out', onclick: () => setZoom(zoom - 0.25) }, '−'),
      h('span', { style: { minWidth: '42px', textAlign: 'center' } }, Math.round(zoom * 100) + '%'),
      h('button', { class: 'icon-btn', title: 'Zoom in', onclick: () => setZoom(zoom + 0.25) }, '＋'),
      h('span', { class: 'spacer', style: { flex: 1 } }),
      h('button', { class: 'btn sm alt', title: 'Play starting from this level', onclick: () => play(lvl) }, '▶ Play this level'));
    drawLevel();
  }
  function setZoom(z) { zoom = Math.max(0.25, Math.min(2, z)); renderLevelPane(); }

  function itemRect(it) {
    const t = itemThing(it);
    if (!t) return { x: it.x, y: it.y, w: 32, h: 32 };
    if (t.kind === 'text') { const s = A.textSize(t); return { x: it.x, y: it.y, w: s.w, h: s.h }; }
    return { x: it.x, y: it.y, w: it.w || t.w || 48, h: it.h || t.h || 48 };
  }
  function sortedItems() {
    const L = level();
    return L.items.map((it, i) => ({ it, i, t: itemThing(it) })).filter(o => o.t)
      .sort((a, b) => ((a.t.layer == null ? 1 : a.t.layer) - (b.t.layer == null ? 1 : b.t.layer)) || (a.i - b.i));
  }
  function drawLevel() {
    if (tab !== 'level' || !P) return;
    const L = level(), cv = $('#levelCanvas');
    const cw = Math.round(L.w * zoom), ch = Math.round(L.h * zoom);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const g = cv.getContext('2d');
    g.setTransform(zoom, 0, 0, zoom, 0, 0);
    const bgo = { camX: 0, camY: 0, t: 0, viewW: L.w, viewH: L.h, screenH: P.height };
    try { E.drawBackground(g, L, P, bgo, false); } catch (e) { g.fillStyle = L.bg || '#8fd3ff'; g.fillRect(0, 0, L.w, L.h); }
    // grid
    g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 1 / zoom; g.beginPath();
    for (let x = 48; x < L.w; x += 48) { g.moveTo(x, 0); g.lineTo(x, L.h); }
    for (let y = 48; y < L.h; y += 48) { g.moveTo(0, y); g.lineTo(L.w, y); }
    g.stroke();
    for (const o of sortedItems()) {
      const r = itemRect(o.it);
      A.draw(g, o.t, P, r.x, r.y, r.w, r.h, { alpha: o.t.hidden ? 0.4 : 1 });
      if (sel.thing === o.t.id && sel.item !== o.it.id) { g.strokeStyle = 'rgba(91,61,245,.55)'; g.lineWidth = 2 / zoom; g.setLineDash([5 / zoom, 4 / zoom]); g.strokeRect(r.x, r.y, r.w, r.h); g.setLineDash([]); }
    }
    // Things kept on every level show where they will appear.
    P.things.forEach(t => {
      if (!t.everyLevel || L.items.some(i => i.thing === t.id)) return;
      const homeLevel = P.levels.find(l => l.items.some(i => i.thing === t.id));
      if (!homeLevel) return;
      const it = homeLevel.items.find(i => i.thing === t.id), r = itemRect(it);
      A.draw(g, t, P, r.x, r.y, r.w, r.h, { alpha: 0.45 });
      g.strokeStyle = 'rgba(255,201,21,.95)'; g.lineWidth = 2 / zoom; g.setLineDash([6 / zoom, 4 / zoom]); g.strokeRect(r.x, r.y, r.w, r.h); g.setLineDash([]);
      g.font = 'bold ' + 11 / zoom + 'px system-ui'; g.fillStyle = '#1a0f3d'; g.fillText('⭐ from ' + homeLevel.name, r.x, r.y - 4 / zoom);
    });
    try { E.drawBackground(g, L, P, bgo, true); } catch (e) { /* ignore */ }
    // the first screen
    if (L.w > P.width || L.h > P.height) {
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2 / zoom; g.setLineDash([10 / zoom, 6 / zoom]);
      g.strokeRect(1, 1, P.width - 2, P.height - 2); g.setLineDash([]);
      g.font = 'bold ' + 12 / zoom + 'px system-ui'; g.fillStyle = 'rgba(255,255,255,.95)';
      g.fillText('What the screen shows at the start', 8, P.height - 8);
    }
    const si = sel.item && L.items.find(i => i.id === sel.item);
    if (si) {
      const r = itemRect(si);
      g.strokeStyle = '#ffb703'; g.lineWidth = 3 / zoom; g.strokeRect(r.x, r.y, r.w, r.h);
      if (itemThing(si).kind !== 'text') { const hs = 12 / zoom; g.fillStyle = '#ffb703'; g.fillRect(r.x + r.w - hs / 2, r.y + r.h - hs / 2, hs, hs); }
    }
  }

  // Mouse on the level
  let drag = null;
  function worldPos(e) {
    const cv = $('#levelCanvas'), r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom };
  }
  const snapV = (v, e) => (snapOn && !(e && e.shiftKey) ? Math.round(v / 16) * 16 : Math.round(v));
  function hitItem(p) {
    const list = sortedItems();
    for (let k = list.length - 1; k >= 0; k--) {
      const r = itemRect(list[k].it);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return list[k].it;
    }
    return null;
  }
  function paintAt(p, erase) {
    const L = level();
    if (erase) {
      const hit = hitItem(p);
      if (hit) { L.items = L.items.filter(i => i !== hit); if (sel.item === hit.id) sel.item = null; drawLevel(); }
      return;
    }
    const t = sel.thing && thingById(sel.thing);
    if (!t || t.kind === 'text') return;
    const cw = Math.max(8, t.w || 48), chh = Math.max(8, t.h || 48);
    const x = snapOn ? Math.floor(p.x / cw) * cw : Math.round(p.x - cw / 2), y = snapOn ? Math.floor(p.y / chh) * chh : Math.round(p.y - chh / 2);
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) return;
    if (L.items.some(i => i.thing === t.id && Math.abs(i.x - x) < cw * 0.5 && Math.abs(i.y - y) < chh * 0.5)) return;
    L.items.push({ id: uid('i'), thing: t.id, x, y });
    drawLevel();
  }
  function onStageDown(e) {
    if (paintOn && (e.button === 0 || e.button === 2)) {
      const erase = e.button === 2 || e.altKey;
      if (!erase && !sel.thing) { toast('Pick a thing on the left first, then paint with it.'); return; }
      snapshot(); drag = { mode: 'paint', erase, moved: true };
      e.target.setPointerCapture(e.pointerId);
      paintAt(worldPos(e), erase);
      return;
    }
    if (e.button !== 0) return;
    const p = worldPos(e), L = level();
    const si = sel.item && L.items.find(i => i.id === sel.item);
    if (si && itemThing(si).kind !== 'text') {
      const r = itemRect(si), hs = 10 / zoom;
      if (Math.abs(p.x - (r.x + r.w)) <= hs && Math.abs(p.y - (r.y + r.h)) <= hs) {
        drag = { mode: 'resize', it: si, moved: false };
        e.target.setPointerCapture(e.pointerId); return;
      }
    }
    const hit = hitItem(p);
    if (hit) {
      sel = { item: hit.id, thing: hit.thing };
      drag = { mode: 'move', it: hit, dx: p.x - hit.x, dy: p.y - hit.y, moved: false };
      e.target.setPointerCapture(e.pointerId);
    } else {
      sel.item = null; drag = null;
    }
    renderThings(); renderProps(); drawLevel();
  }
  function onStageMove(e) {
    const cv = $('#levelCanvas');
    if (!drag && paintOn) { cv.style.cursor = 'crosshair'; return; }
    if (!drag) {
      const p = worldPos(e), L = level(), si = sel.item && L.items.find(i => i.id === sel.item);
      let cur = hitItem(p) ? 'move' : 'default';
      if (si && itemThing(si).kind !== 'text') { const r = itemRect(si), hs = 10 / zoom; if (Math.abs(p.x - (r.x + r.w)) <= hs && Math.abs(p.y - (r.y + r.h)) <= hs) cur = 'nwse-resize'; }
      cv.style.cursor = cur; return;
    }
    const p = worldPos(e);
    if (drag.mode === 'paint') { paintAt(p, drag.erase); return; }
    if (!drag.moved) { snapshot(); drag.moved = true; }
    const it = drag.it;
    if (drag.mode === 'move') { it.x = snapV(p.x - drag.dx, e); it.y = snapV(p.y - drag.dy, e); }
    else {
      const t = itemThing(it);
      it.w = Math.max(8, snapV(p.x - it.x, e)); it.h = Math.max(8, snapV(p.y - it.y, e));
      if (t && !t.tile && !e.shiftKey && !(t.art || '').startsWith('shape:')) {
        // keep the picture's shape unless Shift is held
        const ratio = (t.h || 1) / (t.w || 1); it.h = Math.max(8, Math.round(it.w * ratio));
      }
    }
    drawLevel(); updateItemFields();
  }
  function onStageUp() { if (drag && drag.moved) { save(); renderProps(); } drag = null; }

  function placeThing(t, x, y) {
    const s = t.kind === 'text' ? A.textSize(t) : { w: t.w, h: t.h };
    const it = { id: uid('i'), thing: t.id, x: snapV(x - s.w / 2), y: snapV(y - s.h / 2) };
    change(() => { level().items.push(it); sel = { item: it.id, thing: t.id }; });
  }
  function placeInView(t) {
    if (tab !== 'level') setTab('level');
    const st = $('#stage');
    placeThing(t, (st.scrollLeft + st.clientWidth / 2 - 16) / zoom, (st.scrollTop + st.clientHeight / 2 - 16) / zoom);
  }
  function deleteSelectedItem() {
    if (!sel.item) return;
    change(() => { const L = level(); L.items = L.items.filter(i => i.id !== sel.item); sel.item = null; });
  }
  function duplicateItem() {
    const L = level(), it = sel.item && L.items.find(i => i.id === sel.item);
    if (!it) return;
    const c = Object.assign({}, it, { id: uid('i'), x: it.x + 16, y: it.y + 16 });
    change(() => { L.items.push(c); sel.item = c.id; });
  }

  // ---------- properties panel ----------
  function numField(label, value, onset, attrs) {
    return h('label', { class: 'field' }, h('span', null, label), h('input', Object.assign({ type: 'number', value, onchange: e => onset(Number(e.target.value)) }, attrs || {})));
  }
  function updateItemFields() {
    const L = level(), it = sel.item && L.items.find(i => i.id === sel.item);
    if (!it) return;
    const r = itemRect(it);
    ['x', 'y', 'w', 'h'].forEach(k => { const f = document.getElementById('item_' + k); if (f) f.value = Math.round(r[k]); });
  }
  function renderProps() {
    const box = $('#props'); box.innerHTML = ''; box.className = 'side right props';
    const L = level(), it = sel.item && L.items.find(i => i.id === sel.item);
    const t = sel.thing && thingById(sel.thing);
    if (it && t) {
      const r = itemRect(it);
      const card = h('div', { class: 'prop-card item' }, h('h2', null, 'This ' + t.name + ' in the level'),
        h('div', { class: 'row' },
          numField('X', Math.round(r.x), v => change(() => { it.x = v || 0; }), { id: 'item_x' }),
          numField('Y', Math.round(r.y), v => change(() => { it.y = v || 0; }), { id: 'item_y' })),
        t.kind === 'text' ? null : h('div', { class: 'row' },
          numField('Width', Math.round(r.w), v => change(() => { it.w = Math.max(4, v || t.w); }), { id: 'item_w', min: 4 }),
          numField('Height', Math.round(r.h), v => change(() => { it.h = Math.max(4, v || t.h); }), { id: 'item_h', min: 4 })),
        h('div', { class: 'row' },
          h('button', { class: 'btn sm alt', onclick: duplicateItem, title: 'Ctrl+D' }, '⧉ Copy'),
          t.kind === 'text' ? null : h('button', { class: 'btn sm alt', onclick: () => change(() => { delete it.w; delete it.h; }) }, 'Normal size'),
          h('button', { class: 'btn sm bad', onclick: deleteSelectedItem, title: 'Delete key' }, '🗑 Remove')));
      box.append(card);
    }
    if (t) { box.append(thingPanel(t)); return; }
    box.append(gamePanel());
  }

  function gamePanel() {
    const sizes = [['800x450', 'Wide (800 × 450)'], ['1024x576', 'Big wide (1024 × 576)'], ['640x480', 'Classic (640 × 480)'], ['480x640', 'Tall, like a phone (480 × 640)']];
    const cur = P.width + 'x' + P.height;
    if (!sizes.some(s => s[0] === cur)) sizes.push([cur, P.width + ' × ' + P.height]);
    return h('div', null,
      h('div', { class: 'prop-card' }, h('h2', null, '🎮 Game settings'),
        P.remixOf ? h('p', { class: 'hint' }, '🔀 A remix of "' + P.remixOf.title + '" by ' + P.remixOf.by + '. Make it your own, and keep their name in the credits!') : null,
        h('label', { class: 'field' }, h('span', null, 'Game name'), h('input', { type: 'text', value: P.title, maxlength: 60, onchange: e => setTitle(e.target.value) })),
        h('label', { class: 'field' }, h('span', null, 'Screen size'), h('select', { onchange: e => change(() => {
          const [w, hh] = e.target.value.split('x').map(Number); P.width = w; P.height = hh;
          P.levels.forEach(l => { l.w = Math.max(l.w || w, w); l.h = Math.max(l.h || hh, hh); });
        }) }, sizes.map(s => h('option', { value: s[0], selected: s[0] === cur }, s[1])))),
        h('label', { class: 'field' }, h('span', null, 'Words under the title (optional)'), h('input', { type: 'text', value: P.subtitle || '', maxlength: 80, placeholder: 'Like: Arrow keys to move, Space to jump', onchange: e => change(() => { P.subtitle = e.target.value.trim(); }) })),
        h('label', { class: 'field' }, h('span', null, '📱 Touch buttons for phones and tablets'), h('select', { onchange: e => change(() => { P.touch = e.target.value; }) },
          [['auto', 'Show on phones and tablets'], ['on', 'Always show'], ['off', 'Never show']].map(([v, l]) => h('option', { value: v, selected: (P.touch || 'auto') === v }, l)))),
        h('label', { class: 'check', title: 'Press P while playing to pause: keep playing, sound and music volume, full screen, start the level again' }, h('input', { type: 'checkbox', checked: !!P.pauseMenu, onchange: e => change(() => { P.pauseMenu = e.target.checked; }) }), '⏸️ Pause menu (press P)')),
      h('div', { class: 'tip' }, h('b', null, 'How it works'), h('ol', { style: { margin: '4px 0 0', paddingLeft: '18px' } },
        h('li', null, 'Make ', h('b', null, 'things'), ' (heroes, coins, ground…).'),
        h('li', null, 'Drag them into a ', h('b', null, 'level'), '.'),
        h('li', null, 'Give things ', h('b', null, 'powers'), ' so they move, jump or stop others.'),
        h('li', null, 'Write ', h('b', null, 'rules'), ': When something happens, Do something.'),
        h('li', null, 'Press ', h('b', null, '▶ Play'), '!'))),
      h('div', { class: 'tip' }, 'Click a thing on the left or in the level to see its settings and powers.'));
  }

  function thingUses(t) {
    let items = 0, steps = 0;
    P.levels.forEach(l => l.items.forEach(i => { if (i.thing === t.id) items++; }));
    P.rules.forEach(r => (r.when || []).concat(r.do || []).forEach(s => { if (stepUses(s, t.id)) steps++; }));
    return { items, steps };
  }
  function stepUses(s, id) {
    const def = C.WHEN_BY[s.type] || C.DO_BY[s.type];
    const t = thingById(id), g = t && t.group ? 'g:' + t.group : null;
    return !!def && def.params.some(p => p.t === 'thing' && (s[p.k] === id || (g && s[p.k] === g)));
  }

  // The settings of a button, slider or on/off switch.
  function uiFields(t) {
    const box = h('div');
    const colour = (label, k, def) => h('label', { class: 'field' }, h('span', null, label), h('input', { type: 'color', value: t[k] || def, onchange: e => change(() => { t[k] = e.target.value; }) }));
    const linkSel = opts => h('label', { class: 'field' }, h('span', null, t.kind === 'slider' ? 'What it changes' : 'What it turns on and off'),
      h('select', { onchange: e => change(() => { t.counter = e.target.value; }) },
        h('optgroup', { label: 'Game settings (remembered)' }, opts.map(([v, l]) => h('option', { value: v, selected: (t.counter || '') === v }, l))),
        h('optgroup', { label: 'A counter' }, P.counters.map(c => h('option', { value: c.name, selected: t.counter === c.name }, c.name))),
        h('option', { value: '', selected: !t.counter }, '(nothing: I will check it with a rule)')));
    if (t.kind === 'button') {
      box.append(
        h('label', { class: 'field' }, h('span', null, 'Words on it (use {Score} to show a counter)'), h('textarea', { rows: 2, onchange: e => change(() => { t.text = e.target.value; }) }, t.text == null ? '' : t.text)),
        h('div', { class: 'row' }, numField('Word size', t.size || 22, v => change(() => { t.size = Math.max(8, Math.min(90, v || 22)); }), { min: 8, max: 90 }), colour('Words', 'color', '#ffffff'), colour('Button', 'bg', '#6a2fd6')),
        h('label', { class: 'field' }, h('span', null, 'Shape'), h('select', { onchange: e => change(() => { t.style = e.target.value; }) },
          [['rounded', 'Rounded'], ['pill', 'Round ends (pill)'], ['square', 'Square'], ['flat', 'Flat (no 3D edge)'], ['card', 'Card (big picture, words under it)'], ['none', 'Just the words (no box)']].map(([v, l]) => h('option', { value: v, selected: (t.style || 'rounded') === v }, l)))),
        h('label', { class: 'field' }, h('span', null, 'Picture on it (optional)'), artSelect(t.art || '', v => change(() => { if (v) t.art = v; else delete t.art; }), '(no picture)')),
        h('label', { class: 'field' }, h('span', null, 'Sound when clicked'), soundSelect(t.sound == null ? 'click' : t.sound, v => change(() => { t.sound = v; }), 'sound', true)),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.outline, onchange: e => change(() => { t.outline = e.target.checked; }) }), 'Dark edge around the words'),
        h('p', { class: 'hint' }, 'Make it do something with a rule: WHEN "', h('b', null, t.name + ' is clicked'), '" DO … (like Go to a level, Pause the game, or add to a counter).'));
      const ch = h('div', { class: 'prop-sub' }, h('b', null, '🎭 Character select (optional)'),
        h('label', { class: 'field' }, h('span', null, 'Clicking it chooses'), thingSelect(t.pick || '', v => change(() => { if (v) t.pick = v; else delete t.pick; }))),
        h('label', { class: 'field' }, h('span', null, 'to play as (the thing in your levels)'), thingSelect(t.pickAs || '', v => change(() => { if (v) t.pickAs = v; else delete t.pickAs; }))));
      if (t.pick && t.pickAs) {
        const a = P.things.find(k => k.id === t.pickAs), b = P.things.find(k => k.id === t.pick);
        ch.append(h('p', { class: 'hint' }, 'Clicking it makes ', h('b', null, a ? a.name : '?'), ' look and play like ', h('b', null, b ? b.name : '?'),
          ' on every level (it keeps the name ' + (a ? a.name : '') + ', so your rules still work). The chosen card gets a gold ring. Then add a button that goes to the first level.'),
          colour('Second line of words', 'color2', '#ffd84a'));
      } else ch.append(h('p', { class: 'hint' }, 'Pick both to make a character or car select card. Make the characters as things (they do not need to be in a level).'));
      box.append(ch);
    }
    if (t.kind === 'slider') {
      box.append(linkSel([['@music', '🎵 Music volume'], ['@sound', '🔊 Sound volume']]));
      if (!/^@/.test(t.counter || '')) box.append(h('div', { class: 'row' },
        numField('From', t.min == null ? 0 : t.min, v => change(() => { t.min = v || 0; })), numField('To', t.max == null ? 10 : t.max, v => change(() => { t.max = v; })), numField('Steps of', t.step || 1, v => change(() => { t.step = Math.abs(v) || 1; }))));
      box.append(h('div', { class: 'row' }, colour('Colour', 'bg', '#1de9c8'), h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: t.showValue !== false, onchange: e => change(() => { t.showValue = e.target.checked; }) }), 'Show the number')),
        h('label', { class: 'field' }, h('span', null, 'Sound when moved'), soundSelect(t.sound == null ? 'click' : t.sound, v => change(() => { t.sound = v; }), 'sound', true)));
    }
    if (t.kind === 'switch') {
      box.append(linkSel([['@sound', '🔊 Sounds on / off'], ['@music', '🎵 Music on / off'], ['@fullscreen', '⛶ Full screen']]),
        h('div', { class: 'row' }, colour('On colour', 'bg', '#1de9c8'), colour('Off colour', 'off', '#55507a')),
        h('div', { class: 'row' }, h('label', { class: 'field' }, h('span', null, 'On words'), h('input', { type: 'text', maxlength: 8, value: t.onText || 'ON', onchange: e => change(() => { t.onText = e.target.value; }) })),
          h('label', { class: 'field' }, h('span', null, 'Off words'), h('input', { type: 'text', maxlength: 8, value: t.offText || 'OFF', onchange: e => change(() => { t.offText = e.target.value; }) }))),
        !t.counter ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.value, onchange: e => change(() => { t.value = e.target.checked; }) }), 'Starts on') : null,
        h('label', { class: 'field' }, h('span', null, 'Sound when clicked'), soundSelect(t.sound == null ? 'click' : t.sound, v => change(() => { t.sound = v; }), 'sound', true)));
    }
    if (t.kind !== 'button' && t.counter && !/^@/.test(t.counter)) box.append(h('p', { class: 'hint' }, t.kind === 'slider' ? 'Moving it sets the counter "' + t.counter + '". Show it with words like {' + t.counter + '}.' : 'On sets the counter "' + t.counter + '" to 1, off sets it to 0.'));
    if (t.counter && /^@/.test(t.counter)) box.append(h('p', { class: 'hint' }, 'The game remembers this setting next time it is played.'));
    box.append(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: t.fixed !== false, onchange: e => change(() => { t.fixed = e.target.checked; }) }), 'Stays in place on the screen when the camera moves'));
    return box;
  }
  function thingPanel(t) {
    const kind = t.kind === 'text' ? 'text' : UI_KINDS[t.kind] ? 'ui' : (t.art || '').startsWith('shape:') ? 'shape' : 'sprite';
    const nameInput = h('input', { type: 'text', value: t.name, maxlength: 30, 'aria-label': 'Thing name', onchange: e => renameThing(t, e.target.value) });
    const card = h('div', { class: 'prop-card' },
      h('div', { class: 'thing-head' }, thumb(t, 64), h('label', { class: 'field' }, h('span', null, 'Name'), nameInput)));
    if (kind === 'sprite') {
      card.append(h('div', { class: 'row', style: { marginBottom: '8px' } },
        h('button', { class: 'btn sm alt', onclick: () => artPicker(key => change(() => { t.art = key; if (!t.tile) { const s = A.size(key, P); t.w = s.w; t.h = s.h; } }), t.id) }, '🖼️ Change picture'),
        h('button', { class: 'btn sm alt', onclick: () => editThingArt(t) }, '🖌️ Edit in Art Studio')));
      if (A.frameCount(t.art, P) > 1) card.append(h('label', { class: 'field' }, h('span', null, '🎞️ Animation (' + A.frameCount(t.art, P) + ' frames)'),
        h('select', { onchange: e => change(() => { t.anim = e.target.value; }) }, [['always', 'Always plays'], ['moving', 'Plays only while it moves'], ['never', 'Does not play']].map(([v, l]) => h('option', { value: v, selected: (t.anim || 'always') === v }, l)))));
    }
    if (kind === 'shape') {
      card.append(h('label', { class: 'field' }, h('span', null, 'Colour'), h('input', { type: 'color', value: t.color || '#4cc9f0', onchange: e => change(() => { t.color = e.target.value; }) })),
        h('div', { class: 'row', style: { marginBottom: '8px' } }, h('button', { class: 'btn sm alt', onclick: () => artPicker(key => change(() => { t.art = key; }), t.id) }, '🖼️ Use a picture instead')));
    }
    if (kind === 'ui') card.append(uiFields(t));
    if (kind === 'text') {
      card.append(
        h('label', { class: 'field' }, h('span', null, 'Words (use {Score} to show a counter)'), h('textarea', { rows: 2, onchange: e => change(() => { t.text = e.target.value; }) }, t.text || '')),
        h('div', { class: 'row' }, numField('Size', t.size || 28, v => change(() => { t.size = Math.max(8, Math.min(120, v || 28)); }), { min: 8, max: 120 }),
          h('label', { class: 'field' }, h('span', null, 'Colour'), h('input', { type: 'color', value: t.color || '#ffffff', onchange: e => change(() => { t.color = e.target.value; }) }))),
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.fixed, onchange: e => change(() => { t.fixed = e.target.checked; }) }), 'Stays in place on the screen when the camera moves'));
    } else {
      card.append(
        h('div', { class: 'row' },
          numField('Width', t.w, v => change(() => { t.w = Math.max(4, v || 48); }), { min: 4 }),
          numField('Height', t.h, v => change(() => { t.h = Math.max(4, v || 48); }), { min: 4 })),
        h('p', { class: 'hint' }, 'The size new copies get. Each copy in the level can be resized too.'),
        kind === 'sprite' ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.tile, onchange: e => change(() => { t.tile = e.target.checked; }) }), 'Repeat the picture to fill its size (for ground and walls)') : '');
    }
    card.append(
      h('label', { class: 'field' }, h('span', null, 'Drawn'), h('select', { onchange: e => change(() => { t.layer = Number(e.target.value); }) },
        [[0, 'Behind (background)'], [1, 'In the middle'], [2, 'In front'], [3, 'On top of everything (menus)']].map(([v, l]) => h('option', { value: v, selected: (t.layer == null ? 1 : t.layer) === v }, l)))),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.hidden, onchange: e => change(() => { t.hidden = e.target.checked; }) }), 'Starts hidden'),
      h('label', { class: 'check', title: 'Put it in one level and it shows up in every level, at the same spot, keeping its health' }, h('input', { type: 'checkbox', checked: !!t.everyLevel, onchange: e => change(() => { t.everyLevel = e.target.checked; }) }), '⭐ Keep it on every level'),
      t.everyLevel ? h('p', { class: 'hint' }, 'It starts where you put it in the first level that has it. Put one in another level to give it a different start there.') : '');

    card.append(groupField(t), varsField(t));
    const powers = h('div', { class: 'prop-card' }, h('h2', null, '⚡ Powers'),
      (t.powers || []).length ? null : h('p', { class: 'hint' }, 'No powers yet. Powers make things move, jump, shoot or block others.'));
    (t.powers || []).forEach((p, i) => powers.append(powerCard(t, p, i)));
    powers.append(h('button', { class: 'btn sm go', onclick: () => powerPicker(t) }, '＋ Give it a power'));
    // Who plays it: anyone, or player 1-4 (for 2-4 player games on one computer).
    const PLAYS = ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'fps3d'];
    if ((t.powers || []).some(p => PLAYS.includes(p.type)) && !(t.powers || []).some(p => p.type === 'fighter')) {
      powers.append(h('label', { class: 'field', style: { marginTop: '10px' } }, h('span', null, '🎮 Played by'),
        h('select', { onchange: e => change(() => { const v = Number(e.target.value); if (v) t.player = v; else delete t.player; }) },
          PLAYER_CHOICES.map(([v, l]) => h('option', { value: v, selected: (Number(t.player) || 0) === v }, l)))));
      if (Number(t.player) >= 3) powers.append(h('p', { class: 'hint' }, 'Players 3 and 4 use game controllers. This thing stays hidden until controller ' + t.player + ' is plugged in and a button on it is pressed.'));
    }
    if (t.kind !== 'text') powers.append(h('label', { class: 'field', style: { marginTop: '10px' } }, h('span', null, '✨ Quick: make it a…'),
      h('select', { onchange: e => { const r = ROLES.find(x => x.id === e.target.value); if (r) applyRole(t, r); } }, h('option', { value: '' }, '(pick a job for it)'), ROLES.map(r => h('option', { value: r.id }, r.icon + ' ' + r.name)))));

    const uses = thingUses(t);
    const actions = h('div', { class: 'btn-stack' },
      h('button', { class: 'btn alt', onclick: () => placeInView(t) }, '＋ Put one in the level'),
      h('button', { class: 'btn alt', onclick: () => duplicateThing(t) }, '⧉ Make a copy of this thing'),
      h('button', { class: 'btn bad', onclick: () => deleteThing(t) }, '🗑 Delete this thing'),
      h('p', { class: 'hint' }, 'Used ' + uses.items + ' time' + (uses.items === 1 ? '' : 's') + ' in levels and ',
        uses.steps ? h('button', { class: 'link', title: 'Show those rules', onclick: () => showRulesAbout(t) }, uses.steps + ' time' + (uses.steps === 1 ? '' : 's') + ' in rules') : '0 times in rules', '.'));
    return h('div', null, card, powers, thingRules(t), actions);
  }

  // 👥 Group: rules can name a group to mean every thing in it.
  function groupField(t) {
    const id = 'grp-' + t.id;
    return h('label', { class: 'field', title: 'Things in the same group can share rules: a rule about the group works for each of them' },
      h('span', null, '👥 Group (like Enemies or Coins)'),
      h('input', { type: 'text', list: id, value: t.group || '', maxlength: 24, placeholder: '(no group)', onchange: e => change(() => { const v = cleanName(e.target.value); if (v) t.group = v; else delete t.group; }) }),
      h('datalist', { id }, groupNames().map(g => h('option', { value: g }))));
  }
  // 🏷️ Values each copy of this thing keeps for itself (its own Hits, Coins…).
  function varsField(t) {
    const box = h('div', { class: 'field vars' }, h('span', null, '🏷️ Values (each copy keeps its own)'));
    Object.keys(t.vars || {}).forEach(k => box.append(h('div', { class: 'row' },
      h('b', { class: 'vname' }, k),
      h('input', { type: 'number', value: t.vars[k], title: 'Starts at', 'aria-label': k + ' starts at', onchange: e => change(() => { t.vars[k] = Number(e.target.value) || 0; }) }),
      h('button', { class: 'icon-btn danger', title: 'Remove this value', onclick: () => change(() => { delete t.vars[k]; if (!Object.keys(t.vars).length) delete t.vars; }) }, '×'))));
    box.append(h('button', { class: 'btn xs alt', type: 'button', onclick: () => ask('New value for ' + t.name, 'Name (like Hits, Coins or Speed)', '', v => { v = cleanName(v); if (!v) return; change(() => { t.vars = t.vars || {}; if (!(v in t.vars)) t.vars[v] = 0; }); }) }, '＋ Add a value'));
    return box;
  }

  // Rules about this thing, and quick ways to start one.
  function showRulesAbout(t, r) {
    RV.thing = t.id; RV.q = ''; RV.warn = false; RV.here = false;
    if (r) RV.open.add(r.id);
    if (tab === 'rules') renderRules(); else setTab('rules');
    if (r) { const el = document.getElementById('rule-' + r.id); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1500); } }
  }
  function thingRules(t) {
    const ctx = C.context(P);
    const mine = P.rules.map((r, i) => ({ r, i })).filter(x => ruleUsesThing(x.r, t.id));
    const box = h('div', { class: 'prop-card' }, h('h2', null, '📜 Rules about ' + t.name + (mine.length ? ' (' + mine.length + ')' : '')));
    if (!mine.length) box.append(h('p', { class: 'hint' }, 'No rules use ' + t.name + ' yet.'));
    const shown = mine.slice(0, 6);
    shown.forEach(({ r, i }) => box.append(h('button', { class: 'rule-mini' + (r.off ? ' off' : ''), title: 'Open rule ' + (i + 1), onclick: () => showRulesAbout(t, r) },
      h('span', { class: 'cl' }, h('b', null, (i + 1) + '.'), ' ', r.note ? r.note + ': ' : '', r.code != null ? '</> my own code' : C.describe(r, ctx)))));
    if (mine.length > shown.length) box.append(h('button', { class: 'link', onclick: () => showRulesAbout(t) }, 'See all ' + mine.length + ' rules about ' + t.name));
    const start = (step, then) => {
      const r = newRule(step);
      RV.thing = ''; RV.q = ''; RV.warn = false; RV.here = false;
      if (then === 'pick') openAfter = { step, k: 'b' }; else openAfter = { picker: 'do', rule: r };
      if (tab === 'rules') renderRules(); else setTab('rules');
    };
    const other = P.things.find(x => x.id !== t.id && x.kind !== 'text' && !UI_KINDS[x.kind]) || t;
    box.append(h('div', { class: 'quick-rules' },
      h('button', { class: 'btn xs alt', onclick: () => start({ type: 'touch', a: t.id, b: other.id }, 'pick') }, '＋ When ' + t.name + ' touches…'),
      h('button', { class: 'btn xs alt', onclick: () => start({ type: 'clicked', a: t.id }) }, '＋ When ' + t.name + ' is clicked'),
      (t.powers || []).some(p => p.type === 'health') ? h('button', { class: 'btn xs alt', onclick: () => start({ type: 'outOfHealth', a: t.id }) }, '＋ When ' + t.name + ' runs out of health') : null,
      h('button', { class: 'btn xs alt', onclick: () => { const r = newRule(); RV.thing = ''; openAfter = { picker: 'when', rule: r }; if (tab === 'rules') renderRules(); else setTab('rules'); sel.thing = t.id; } }, '＋ Another rule with ' + t.name)));
    return box;
  }

  const PLAYER_CHOICES = [[0, 'Anyone (all keys and controllers)'], [1, 'Player 1 (WASD, F or Space, G, or controller 1)'], [2, 'Player 2 (arrows, K or Enter, L, or controller 2)'], [3, 'Player 3 (controller 3)'], [4, 'Player 4 (controller 4)']];
  function powerCard(t, p, i) {
    const def = C.POWER_BY[p.type];
    if (!def) return null;
    const card = h('div', { class: 'power' },
      h('div', { class: 'power-head' }, def.icon, h('span', null, def.name),
        h('button', { class: 'icon-btn danger', title: 'Take this power away', onclick: () => change(() => { t.powers.splice(i, 1); }) }, '×')),
      h('p', null, def.desc));
    def.settings.forEach(s => card.append(settingField(s, p[s.k], v => change(() => { p[s.k] = v; }))));
    return card;
  }

  function settingField(s, v, set) {
    let input;
    if (s.t === 'bool') return h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: v !== false && v != null ? !!v : false, onchange: e => set(e.target.checked) }), s.label);
    if (s.t === 'num') input = h('input', { type: 'number', value: v == null ? s.def : v, step: 'any', onchange: e => set(Number(e.target.value) || 0) });
    else if (s.t === 'select') input = h('select', { onchange: e => set(e.target.value) }, s.options.map(o => h('option', { value: o, selected: o === v }, o)));
    else if (s.t === 'key') input = keySelect(v, set);
    else if (s.t === 'thing') input = thingSelect(v, set);
    else if (s.t === 'counter') input = h('select', { onchange: e => set(e.target.value) }, h('option', { value: '' }, '(none)'), P.counters.map(c => h('option', { value: c.name, selected: c.name === v }, c.name)));
    else if (s.t === 'sound') input = soundSelect(v, set, 'sound', true);
    else if (s.t === 'text') input = h('textarea', { rows: 2, onchange: e => set(e.target.value) }, v || '');
    else if (s.t === 'art') input = artSelect(v == null && s.def ? s.def : v, set, s.none || true);
    else if (s.t === 'color') input = h('div', { class: 'row' }, h('input', { type: 'color', value: v || '#888888', oninput: e => set(e.target.value) }),
      s.def === '' ? h('button', { class: 'btn xs alt', type: 'button', title: 'Use the level background', onclick: () => set('') }, v ? 'Use background' : '(background)') : null);
    else input = h('input', { type: 'text', value: v || '', onchange: e => set(e.target.value) });
    return h('label', { class: 'field' }, h('span', null, s.label), input);
  }
  // A picture: the student's own pictures and the library.
  function artSelect(v, set, allowNone) {
    const mine = Object.keys(P.art || {});
    return h('select', { onchange: e => set(e.target.value) },
      allowNone ? h('option', { value: '', selected: !v }, typeof allowNone === 'string' ? allowNone : '(its normal picture)') : null,
      mine.length ? h('optgroup', { label: 'My pictures' }, mine.map(id => h('option', { value: 'c:' + id, selected: v === 'c:' + id }, P.art[id].name))) : null,
      [...new Set(A.LIB.map(d => d.cat))].map(cat => h('optgroup', { label: 'Library: ' + cat }, A.LIB.filter(d => d.cat === cat).map(d => h('option', { value: d.key, selected: v === d.key }, d.name)))));
  }
  // Sounds and music: the built-in ones and the student's own.
  function soundSelect(v, set, kind, allowNone) {
    const mine = Object.keys(P.sounds || {}).filter(id => (P.sounds[id].kind || 'sound') === kind || kind === 'any');
    const builtin = kind === 'music' ? C.MUSIC : C.SOUNDS;
    const sel2 = h('select', { onchange: e => { set(e.target.value); preview(e.target.value); } },
      allowNone ? h('option', { value: '' }, '(no sound)') : null,
      kind === 'music' ? h('optgroup', { label: 'Built-in music' }, builtin.map(o => h('option', { value: o, selected: o === v }, o)))
        : C.SOUND_GROUPS.map(g => h('optgroup', { label: '🔊 ' + g[0] }, g[1].map(o => h('option', { value: o, selected: o === v }, o)))),
      mine.length ? h('optgroup', { label: kind === 'music' ? 'My music' : 'My sounds' }, mine.map(id => h('option', { value: 's:' + id, selected: v === 's:' + id }, P.sounds[id].name))) : null);
    function preview(key) { if (!key) return; if (kind === 'music') { previewMusic(key); return; } try { E.sfx(key, P); } catch (e) { /* ignore */ } }
    return h('div', { class: 'row' }, sel2, h('button', { class: 'btn sm alt', type: 'button', title: 'Hear it', onclick: () => preview(sel2.value) }, '▶'),
      kind === 'music' ? h('button', { class: 'btn sm alt', type: 'button', title: 'Stop', onclick: () => E.stopMusic() }, '■') : null);
  }
  let musicTimer = 0;
  function previewMusic(key) { try { E.stopMusic(); E.playMusic(key, P); clearTimeout(musicTimer); musicTimer = setTimeout(() => E.stopMusic(), 8000); } catch (e) { /* ignore */ } }
  function keySelect(v, set) { return h('select', { onchange: e => set(e.target.value) }, C.KEYS.map(k => h('option', { value: k, selected: k === v }, k))); }
  function thingSelect(v, set) {
    const sel2 = h('select', { onchange: e => set(e.target.value || null) }, h('option', { value: '' }, '(pick a thing)'),
      P.things.map(t => h('option', { value: t.id, selected: t.id === v }, t.name)));
    return sel2;
  }

  function setTitle(v) {
    v = String(v || '').trim().slice(0, 60) || 'My Game';
    if (v === P.title) return;
    change(() => { P.title = v; });
    $('#gameTitle').value = v;
  }
  function uniqueThingName(base) {
    base = cleanName(base) || 'Thing';
    let n = base, i = 2;
    while (P.things.some(t => t.name === n)) n = base + ' ' + i++;
    return n;
  }
  function renameThing(t, v) {
    v = cleanName(v);
    if (!v || v === t.name) { renderProps(); return; }
    if (P.things.some(x => x.name === v && x !== t)) { alertBox('There is already a thing called "' + v + '". Each thing needs its own name.'); renderProps(); return; }
    const old = t.name;
    change(() => {
      t.name = v;
      P.rules.forEach(r => { if (r.code != null) r.code = r.code.split('"' + old + '"').join('"' + v + '"'); });
    });
  }
  function duplicateThing(t) {
    const c = JSON.parse(JSON.stringify(t));
    c.id = uid('t'); c.name = uniqueThingName(t.name);
    change(() => { P.things.push(c); sel = { item: null, thing: c.id }; });
  }
  function deleteThing(t) {
    const u = thingUses(t);
    confirmBox('Delete "' + t.name + '"?' + (u.items || u.steps ? ' It will be taken out of the levels (' + u.items + ') and out of the rules (' + u.steps + ').' : ''), 'Delete', () => change(() => {
      P.things = P.things.filter(x => x !== t);
      P.levels.forEach(l => { l.items = l.items.filter(i => i.thing !== t.id); });
      P.rules.forEach(r => { if (r.when) r.when = r.when.filter(s => !stepUses(s, t.id)); if (r.do) r.do = r.do.filter(s => !stepUses(s, t.id)); });
      P.things.forEach(x => (x.powers || []).forEach(p => { if (p.target === t.id) p.target = null; if (p.shot === t.id) p.shot = null; }));
      if (t.art && t.art.startsWith('c:') && !P.things.some(x => x.art === t.art)) delete P.art[t.art.slice(2)];
      sel = { item: null, thing: null };
    }));
  }

  // ---------- rules ----------
  // How the Rules tab looks: full cards or one line per rule, plus filters. Kept between visits.
  const RV = { compact: false, q: '', thing: '', here: false, warn: false, open: new Set() };
  try { RV.compact = localStorage.getItem('mmgs.rulesView') === 'compact'; } catch (e) { /* private mode */ }
  let justAdded = null, openAfter = null, addTips = 0, scrollTo = null;
  const ENDERS = { win: 1, gameOver: 1, next: 1, goLevel: 1, restart: 1 };
  const cmpOp = (a, op, b) => op === '=' ? a === b : op === '≠' ? a !== b : op === '>' ? a > b : op === '<' ? a < b : op === '≥' ? a >= b : op === '≤' ? a <= b : false;
  function ruleUsesThing(r, id) {
    if (r.code != null) { const t = thingById(id); return !!t && r.code.includes('"' + t.name + '"'); }
    return (r.when || []).concat(r.do || []).some(s => stepUses(s, id));
  }
  function ruleHere(r) {
    const L = level(), ids = new Set(L.items.map(i => i.thing));
    if (r.code != null) return P.things.some(t => ids.has(t.id) && r.code.includes('"' + t.name + '"'));
    return (r.when || []).concat(r.do || []).some(s => s.level === L.id || P.things.some(t => ids.has(t.id) && stepUses(s, t.id)));
  }
  // Common mistakes, each with a one-click fix where there is an obvious one.
  function ruleProblems(r) {
    if (r.code != null || r.off) return [];
    const out = [];
    const enders = r.do.filter(s => ENDERS[s.type]);
    const endWords = enders.length ? (C.DO_BY[enders[0].type] || {}).label.split(':')[0].replace(/\{\w+\}/g, '').trim().toLowerCase() : '';
    const addWhen = { label: '＋ Add a WHEN', fn: () => stepPicker('when', r) };
    if (!r.when.length && r.do.length) {
      out.push(enders.length
        ? { msg: 'This rule has no WHEN, so it happens the moment the game starts: "' + endWords + '" right away.', fixes: [addWhen] }
        : { msg: 'This rule has no WHEN, so it happens all the time (60 times a second).', fixes: [addWhen, { label: 'Only when the level starts', fn: () => change(() => { r.when.push({ type: 'start' }); }) }] });
    }
    if (r.when.length && !r.do.length) out.push({ msg: 'This rule checks something but does not do anything yet.', fixes: [{ label: '＋ Add a DO', fn: () => stepPicker('do', r) }] });
    if (enders.length && r.when.length && r.when.every(s => s.type === 'start' || s.type === 'always' || s.type === 'once')) out.push({ msg: 'This rule ends the level as soon as it starts ("' + endWords + '").', fixes: [addWhen] });
    if (enders.length && r.when.length === 1 && r.when[0].type === 'check') {
      const s = r.when[0], c = P.counters.find(x => x.name === s.counter);
      if (c && !c.tick && cmpOp(Number(c.start) || 0, s.op, Number(s.n) || 0)) {
        const tries = (/live|heart|health|hp/i.test(c.name) ? [3, 5, 1] : [0, 1, 3]).concat([(Number(s.n) || 0) + 1, (Number(s.n) || 0) - 1]);
        const good = tries.find(x => !cmpOp(x, s.op, Number(s.n) || 0));
        out.push({ msg: c.name + ' starts at ' + (Number(c.start) || 0) + ', so this rule is true the moment the game starts ("' + endWords + '").', fixes: good == null ? [] : [{ label: 'Start ' + c.name + ' at ' + good, fn: () => change(() => { c.start = good; }) }] });
      }
    }
    if (r.when.concat(r.do).some(s => stepBroken(s, (C.WHEN_BY[s.type] || C.DO_BY[s.type])))) out.push({ msg: 'A step points to something that is not there any more (in red). Click the red words to pick again.', fixes: [] });
    return out;
  }

  function renderRules() {
    closePop();
    const pane = $('#paneRules'); pane.innerHTML = '';
    const ctx = C.context(P);
    pane.append(h('div', { class: 'rules-intro' },
      h('div', null, h('h2', null, '⚡ Rules'),
        h('p', null, 'Each rule says ', h('b', { style: { color: 'var(--when)' } }, 'WHEN'), ' something happens, ', h('b', { style: { color: 'var(--do)' } }, 'DO'), ' these things. Click the coloured words to change them.')),
      h('div', { class: 'row' },
        h('button', { class: 'btn go', onclick: () => newRule() }, '＋ New rule'),
        h('button', { class: 'btn', onclick: recipesDialog, title: 'Quick changes and ready-made rules' }, '✨ Recipes & quick changes'),
        h('button', { class: 'btn alt', title: 'Write a rule in JavaScript', onclick: () => change(() => { P.rules.push({ id: uid('r'), code: '// Your own JavaScript runs here, about 60 times a second.\n// Look at the Code tab for words you can use. Example:\n// if (keyPressed("M")) message("Hello!", 1);\n' }); }) }, '</> New code rule'))));
    if (!P.rules.length) { pane.append(h('div', { class: 'empty', style: { padding: '24px' } }, 'No rules yet. Click ＋ New rule to make your first one, or ✨ Recipes for ready-made ones.')); return; }

    // Filters and view
    const probs = P.rules.map(ruleProblems);
    const nWarn = probs.filter(p => p.length).length;
    if (RV.thing && !thingById(RV.thing)) RV.thing = '';
    const search = h('input', { type: 'search', class: 'rule-search', placeholder: '🔎 Find a rule…', value: RV.q, 'aria-label': 'Find a rule',
      oninput: e => { RV.q = e.target.value; drawList(); } });
    const bar = h('div', { class: 'rules-bar' },
      search,
      h('select', { title: 'Only rules about this thing', 'aria-label': 'Only rules about', onchange: e => { RV.thing = e.target.value; renderRules(); } },
        h('option', { value: '' }, 'All things'), P.things.map(t => h('option', { value: t.id, selected: RV.thing === t.id }, 'About ' + t.name))),
      h('label', { class: 'check', title: 'Only rules about things in the level you are looking at (' + level().name + ')' }, h('input', { type: 'checkbox', checked: RV.here, onchange: e => { RV.here = e.target.checked; drawList(); } }), 'This level'),
      nWarn ? h('button', { class: 'btn sm ' + (RV.warn ? 'warn' : 'alt'), title: 'Show only rules that may have a mistake', onclick: () => { RV.warn = !RV.warn; renderRules(); } }, '⚠ ' + nWarn + ' to check') : null,
      h('span', { style: { flex: 1 } }),
      h('div', { class: 'seg', role: 'group', 'aria-label': 'How rules look' },
        h('button', { class: RV.compact ? '' : 'on', title: 'Show every rule in full', onclick: () => setCompact(false) }, '▤ Full'),
        h('button', { class: RV.compact ? 'on' : '', title: 'One line per rule. Click a rule to open it.', onclick: () => setCompact(true) }, '☰ Short')));
    pane.append(bar);
    const list = h('div', { class: 'rule-list' + (RV.compact ? ' compact' : '') });
    const info = h('div', { class: 'rules-info' });
    pane.append(info, list);
    function drawList() {
      list.innerHTML = '';
      const q = RV.q.trim().toLowerCase();
      let shown = 0;
      P.rules.forEach((r, i) => {
        if (RV.thing && !ruleUsesThing(r, RV.thing)) return;
        if (RV.here && !ruleHere(r)) return;
        if (RV.warn && !probs[i].length) return;
        if (q && !((r.note || '') + ' ' + (r.code != null ? r.code : C.describe(r, ctx)) + ' rule ' + (i + 1)).toLowerCase().includes(q)) return;
        shown++;
        list.append(RV.compact && !RV.open.has(r.id) ? ruleLine(r, i, ctx, probs[i]) : ruleCard(r, i, ctx, probs[i]));
      });
      info.innerHTML = '';
      if (shown < P.rules.length) info.append(h('span', null, 'Showing ' + shown + ' of ' + P.rules.length + ' rules. '),
        h('button', { class: 'link', onclick: () => { RV.q = ''; RV.thing = ''; RV.here = false; RV.warn = false; renderRules(); } }, 'Show all'));
      if (!shown) list.append(h('div', { class: 'empty', style: { padding: '16px' } }, 'No rules match.'));
    }
    drawList();
    if (scrollTo) { const el = document.getElementById('rule-' + scrollTo); if (el) el.scrollIntoView({ block: 'nearest' }); scrollTo = null; }
    if (justAdded) {
      const el = list.querySelector('.chip.new');
      if (el) { el.scrollIntoView({ block: 'nearest' }); }
      justAdded = null;
    }
    if (openAfter) {
      const o = openAfter; openAfter = null;
      requestAnimationFrame(() => { const el = list.querySelector('.blank.want'); if (el) { el.scrollIntoView({ block: 'center' }); el.click(); } else if (o.picker) stepPicker(o.picker, o.rule); });
    }
  }
  function setCompact(on) {
    RV.compact = on; RV.open.clear();
    try { localStorage.setItem('mmgs.rulesView', on ? 'compact' : 'full'); } catch (e) { /* private mode */ }
    renderRules();
  }
  function newRule(when) {
    const r = { id: uid('r'), when: when ? [when] : [], do: [] };
    scrollTo = r.id;
    change(() => { P.rules.push(r); RV.open.add(r.id); });
    return r;
  }

  // One line per rule (the Short view). Click it to open it.
  function ruleLine(r, i, ctx, probs) {
    const txt = r.code != null ? '</> my own code' : C.describe(r, ctx);
    return h('div', { class: 'rule-line' + (r.off ? ' off' : '') + (probs.length ? ' warn' : ''), id: 'rule-' + r.id, 'data-num': i + 1, tabindex: 0, title: 'Click to open this rule',
      onclick: () => { RV.open.add(r.id); renderRules(); },
      onkeydown: e => { if (e.key === 'Enter') { RV.open.add(r.id); renderRules(); } } },
      h('span', { class: 'num' }, i + 1),
      h('input', { type: 'checkbox', checked: !r.off, title: 'Turn this rule on or off', onclick: e => e.stopPropagation(), onchange: e => change(() => { r.off = !e.target.checked; }) }),
      probs.length ? h('span', { class: 'warn-dot', title: probs[0].msg }, '⚠') : null,
      h('span', { class: 'tx' }, r.note ? h('b', null, r.note + ': ') : null, txt));
  }

  function ruleCard(r, i, ctx, probs) {
    const move = d => change(() => { const [x] = P.rules.splice(i, 1); P.rules.splice(i + d, 0, x); });
    const head = h('div', { class: 'rule-head' },
      RV.compact ? h('button', { class: 'icon-btn', title: 'Fold this rule back to one line', onclick: () => { RV.open.delete(r.id); renderRules(); } }, '▴') : null,
      h('span', { class: 'num' }, 'Rule ' + (i + 1)),
      h('input', { class: 'note', type: 'text', value: r.note || '', placeholder: 'Add a note about this rule…', onchange: e => change(() => { r.note = e.target.value; }) }),
      h('label', { class: 'check', title: 'Turn this rule on or off' }, h('input', { type: 'checkbox', checked: !r.off, onchange: e => change(() => { r.off = !e.target.checked; }) }), 'On'),
      h('button', { class: 'icon-btn', title: 'Move up', disabled: i === 0, onclick: () => move(-1) }, '↑'),
      h('button', { class: 'icon-btn', title: 'Move down', disabled: i === P.rules.length - 1, onclick: () => move(1) }, '↓'),
      h('button', { class: 'icon-btn', title: 'Copy this rule', onclick: () => change(() => { const c = JSON.parse(JSON.stringify(r)); c.id = uid('r'); P.rules.splice(i + 1, 0, c); RV.open.add(c.id); }) }, '⧉'),
      r.code == null ? h('button', { class: 'icon-btn', title: 'Turn this rule into JavaScript code', onclick: () => toCode(r) }, '</>') : null,
      h('button', { class: 'icon-btn danger', title: 'Delete this rule', onclick: () => confirmBox('Delete rule ' + (i + 1) + '?', 'Delete', () => change(() => { P.rules.splice(i, 1); })) }, '🗑'));
    const card = h('div', { class: 'rule' + (r.off ? ' off' : '') + (probs.length ? ' warn' : ''), id: 'rule-' + r.id, 'data-num': i + 1 }, head);
    if (r.code != null) {
      const status = h('div', { class: 'code-status' });
      const ta = h('textarea', { spellcheck: 'false', rows: Math.max(4, r.code.split('\n').length + 1), 'aria-label': 'Code for rule ' + (i + 1) }, r.code);
      const check = () => { const err = syntaxError(ta.value); status.textContent = err ? '⚠ ' + err : '✓ The code looks OK'; status.classList.toggle('bad', !!err); };
      let snapped = false, timer = 0;
      ta.addEventListener('input', () => { if (!snapped) { snapshot(); snapped = true; } r.code = ta.value; check(); clearTimeout(timer); timer = setTimeout(save, 300); });
      ta.addEventListener('blur', () => { snapped = false; });
      ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } });
      check();
      card.append(h('div', { class: 'code-rule' }, ta), status);
      return card;
    }
    const when = h('div', { class: 'rule-col when' }, h('div', { class: 'col-title' }, 'WHEN'));
    if (!r.when.length) when.append(h('div', { class: 'always' }, r.do.length ? 'Always (all the time)' : 'Pick what has to happen'));
    r.when.forEach((s, k) => {
      if (k) when.append(h('div', { class: 'chip-and' }, 'AND'));
      when.append(stepChip(s, C.WHEN_BY[s.type], ctx, () => change(() => { r.when.splice(k, 1); })));
    });
    when.append(h('button', { class: 'add-step', onclick: () => stepPicker('when', r) }, '＋ When…'));
    const doCol = h('div', { class: 'rule-col do' }, h('div', { class: 'col-title' }, 'DO'));
    r.do.forEach(s => doCol.append(stepChip(s, C.DO_BY[s.type], ctx, () => change(() => { r.do.splice(r.do.indexOf(s), 1); }))));
    doCol.append(h('button', { class: 'add-step', onclick: () => stepPicker('do', r) }, '＋ Do…'));
    card.append(h('div', { class: 'rule-body' }, when, doCol));
    probs.forEach(pb => card.append(h('div', { class: 'rule-warn' }, h('span', { class: 'm' }, '⚠ ' + pb.msg),
      pb.fixes.map(f => h('button', { class: 'btn xs', onclick: f.fn }, f.label)))));
    return card;
  }

  function stepBroken(s, def) {
    if (!def) return true;
    return def.params.some(p => (p.t === 'thing' && !thingOk(s[p.k])) || (p.t === 'level' && !P.levels.some(l => l.id === s[p.k])) || (p.t === 'counter' && !P.counters.some(c => c.name === s[p.k])));
  }
  // A step as a sentence; every value in it is a clickable blank.
  function stepChip(s, def, ctx, onRemove) {
    const x = h('button', { class: 'icon-btn danger x', title: 'Remove this step', onclick: e => { e.stopPropagation(); onRemove(); } }, '×');
    if (!def) return h('div', { class: 'chip bad' }, h('span', { class: 'tx' }, 'Unknown step'), x);
    const tx = h('span', { class: 'tx' });
    def.label.split(/(\{\w+\})/).forEach(part => {
      const m = /^\{(\w+)\}$/.exec(part), p = m && def.params.find(q => q.k === m[1]);
      if (p) tx.append(blank(s, p, ctx)); else if (part) tx.append(part);
    });
    return h('div', { class: 'chip' + (stepBroken(s, def) ? ' bad' : '') + (s === justAdded ? ' new' : '') }, h('span', { class: 'ic' }, def.icon), tx, x);
  }
  function blankText(s, p, ctx) { return C.sentence({ label: '{v}', params: [Object.assign({}, p, { k: 'v' })] }, { v: s[p.k] }, ctx); }
  function blank(s, p, ctx) {
    const bad = (p.t === 'thing' && !thingOk(s[p.k])) || (p.t === 'level' && !P.levels.some(l => l.id === s[p.k])) || (p.t === 'counter' && !P.counters.some(c => c.name === s[p.k]));
    const t = p.t === 'thing' ? thingById(s[p.k]) : null;
    const el = h('button', { class: 'blank b-' + p.t + (bad ? ' bad' : '') + (openAfter && openAfter.step === s && openAfter.k === p.k ? ' want' : ''), type: 'button',
      title: p.t === 'thing' ? 'Click to pick a thing (or drag one here from the Things list)' : 'Click to change',
      onclick: e => { e.stopPropagation(); editBlank(el, s, p); } },
      t ? thumb(t, 18) : null, bad ? (p.t === 'thing' ? '(pick a thing)' : '(pick)') : blankText(s, p, ctx));
    if (p.t === 'thing') {
      el.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('text/plain')) { e.preventDefault(); el.classList.add('drop'); } });
      el.addEventListener('dragleave', () => el.classList.remove('drop'));
      el.addEventListener('drop', e => {
        const d = e.dataTransfer.getData('text/plain') || '';
        if (!d.startsWith('thing:')) return;
        e.preventDefault(); e.stopPropagation();
        const id = d.slice(6); if (thingById(id)) change(() => { s[p.k] = id; });
      });
    }
    return el;
  }

  // The little pop-up next to a blank.
  let pop = null;
  function closePop() { if (!pop) return; pop.remove(); pop = null; document.removeEventListener('pointerdown', popAway, true); }
  function popAway(e) { if (pop && !pop.contains(e.target)) closePop(); }
  function openPop(anchor, content) {
    closePop();
    pop = h('div', { class: 'blank-pop', role: 'dialog' }, content);
    document.body.append(pop);
    const r = anchor.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.min(r.left, innerWidth - pw - 8), y = r.bottom + 6;
    if (y + ph > innerHeight - 8) y = r.top - ph - 6;
    y = Math.max(8, Math.min(y, innerHeight - ph - 8));
    pop.style.left = Math.max(8, x) + 'px'; pop.style.top = y + 'px';
    setTimeout(() => document.addEventListener('pointerdown', popAway, true), 0);
    const f = pop.querySelector('input, select, .opt.on, .opt'); if (f) f.focus();
  }
  function editBlank(el, s, p) {
    const set = v => { closePop(); if (s[p.k] === v) return; change(() => { s[p.k] = v; }); };
    const opt = (label, v, extra) => h('button', { class: 'opt' + (s[p.k] === v ? ' on' : ''), type: 'button', onclick: () => set(v) }, extra || null, label);
    const box = h('div', null);
    const okRow = (input, read) => {
      const ok = () => set(read());
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } if (e.key === 'Escape') closePop(); });
      return h('div', { class: 'row' }, input, h('button', { class: 'btn sm go', type: 'button', onclick: ok }, 'OK'));
    };
    if (p.t === 'thing') {
      if (!P.things.length) box.append(h('p', { class: 'hint' }, 'Make a thing first (＋ New thing on the left).'));
      box.append(h('div', { class: 'opt-grid' }, P.things.map(t => h('button', { class: 'opt pic' + (s[p.k] === t.id ? ' on' : ''), type: 'button', title: t.name, onclick: () => set(t.id) }, thumb(t, 40), h('span', null, t.name)))));
      const gs = groupNames();
      if (gs.length) box.append(h('div', { class: 'opt-groups' }, h('small', null, 'Or a whole group:'), gs.map(g => h('button', { class: 'opt' + (s[p.k] === 'g:' + g ? ' on' : ''), type: 'button', title: 'Every thing in the group ' + g + ': ' + P.things.filter(t => t.group === g).map(t => t.name).join(', '), onclick: () => set('g:' + g) }, '👥 ' + g))));
      box.append(h('p', { class: 'hint' }, 'Tip: drag a thing from the list on the left onto the words. Put things in a 👥 group (in their settings) to make one rule work for all of them.'));
    } else if (p.t === 'counter') {
      box.append(h('div', { class: 'opt-list' }, P.counters.map(c => opt(c.name, c.name))),
        h('button', { class: 'btn sm alt', type: 'button', onclick: () => { closePop(); addCounter(name => change(() => { s[p.k] = name; })); } }, '＋ New counter'));
    } else if (p.t === 'level') {
      box.append(h('div', { class: 'opt-list' }, P.levels.map(l => opt(l.name, l.id))));
    } else if (p.t === 'op') {
      box.append(h('div', { class: 'opt-list' }, C.OPS.map(o => opt(o[1] + '  (' + o[0] + ')', o[0]))));
    } else if (p.t === 'select' || p.t === 'pick' || p.t === 'edge' || p.t === 'effect') {
      const opts = p.t === 'edge' ? C.EDGES : p.t === 'effect' ? C.EFFECTS : p.options;
      box.append(h('div', { class: 'opt-list' }, opts.map(o => opt(p.t === 'edge' ? (o === 'anywhere' ? 'anywhere in the level' : 'along the ' + o + ' of the screen') : o, o))));
    } else if (p.t === 'key') {
      const cap = h('input', { type: 'text', class: 'key-catch', placeholder: 'Press a key on the keyboard…', readonly: true });
      cap.addEventListener('keydown', e => {
        if (e.key === 'Escape') { closePop(); return; }
        e.preventDefault();
        const map = { ' ': 'Space', ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', Enter: 'Enter', Shift: 'Shift' };
        const k = map[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : null);
        if (k && C.KEYS.includes(k)) set(k);
      });
      box.append(cap, h('div', { class: 'opt-keys' }, C.KEYS.map(k => opt(k, k))));
    } else if (p.t === 'num') {
      const inp = h('input', { type: 'number', step: 'any', value: s[p.k] == null ? '' : s[p.k] });
      box.append(okRow(inp, () => Number(inp.value) || 0));
    } else if (p.t === 'name') {
      const inp = h('input', { type: 'text', value: s[p.k] == null ? '' : s[p.k], maxlength: 20, style: { width: '200px' } });
      const known = [...new Set(P.things.flatMap(t => Object.keys(t.vars || {})))];
      box.append(okRow(inp, () => cleanName(inp.value) || 'Hits'), known.length ? h('div', { class: 'opt-list' }, known.map(k => opt(k, k))) : null,
        h('p', { class: 'hint' }, 'A value each thing keeps for itself, like Hits or Coins. Give things a starting value in their settings (🏷️ Values).'));
    } else if (p.t === 'text') {
      const inp = h('input', { type: 'text', value: String(s[p.k] == null ? '' : s[p.k]).replace(/\n/g, '\\n'), style: { width: '320px' } });
      box.append(okRow(inp, () => inp.value.replace(/\\n/g, '\n')),
        h('p', { class: 'hint' }, 'Write {Score} (any counter name in curly brackets) to show its number. \\n starts a new line; in a talk box | starts a new page.'));
    } else if (p.t === 'sound' || p.t === 'music') {
      box.append(soundSelect(s[p.k], set, p.t));
    } else if (p.t === 'art') {
      artPicker(key => change(() => { s[p.k] = key; }));
      return;
    } else if (p.t === 'color') {
      const inp = h('input', { type: 'color', value: s[p.k] || '#ffffff' });
      box.append(okRow(inp, () => inp.value));
    } else return;
    openPop(el, box);
  }

  function syntaxError(code) {
    try { new Function(code); return null; } catch (e) { return e.message; }
  }

  function toCode(r) {
    confirmBox('Turn this rule into JavaScript you can type? You can still undo it.', 'Turn into code', () => change(() => {
      const ctx = C.context(P);
      const conds = r.when.filter(s => C.WHEN_BY[s.type]).map(s => C.WHEN_BY[s.type].code(s, ctx));
      const acts = r.do.filter(s => C.DO_BY[s.type]).map(s => C.DO_BY[s.type].code(s, ctx));
      const lines = [];
      if (conds.length) { lines.push('if (' + conds.join(' && ') + ') {'); acts.forEach(a => lines.push('  ' + a)); lines.push('}'); }
      else acts.forEach(a => lines.push(a));
      r.code = lines.join('\n'); delete r.when; delete r.do;
    }));
  }

  // Picking a When or Do step: search, most used, then every step by group. Picking adds it
  // straight away with good guesses filled in; the student changes the blanks in place.
  const POPULAR = { when: ['touch', 'keyPressed', 'clicked', 'start', 'every', 'check', 'collected', 'outOfHealth'], do: ['remove', 'add', 'sound', 'message', 'createAt', 'next', 'win', 'gameOver'] };
  function stepPicker(kind, r, opts) {
    opts = opts || {};
    const list = kind === 'when' ? C.WHEN : C.DO, by = kind === 'when' ? C.WHEN_BY : C.DO_BY;
    const ctx = C.context(P);
    const focus = opts.thing || RV.thing || sel.thing || null, ft = focus && thingById(focus);
    const label = d => C.sentence(d, C.newStep(d), ctx, (v, p) => p.t === 'thing' ? (ft ? ft.name : '(thing)') : p.t === 'counter' ? '(counter)' : p.t === 'level' ? '(level)' : p.t === 'art' ? '(picture)' : v);
    let dlg;
    const btns = [];
    const pickBtn = d => {
      const b = h('button', { class: 'pick', 'data-text': (d.cat + ' ' + label(d) + ' ' + d.type).toLowerCase(), onclick: () => { dlg.close(); addStep(kind, r, d, focus); } },
        h('span', null, d.icon), h('span', null, label(d)));
      btns.push(b);
      return b;
    };
    const used = {};
    P.rules.forEach(x => (x[kind] || []).forEach(s => { if (by[s.type]) used[s.type] = (used[s.type] || 0) + 1; }));
    let top = Object.keys(used).sort((a, b) => used[b] - used[a]).slice(0, 8);
    const topTitle = top.length >= 3 ? '⭐ Used most in this game' : '⭐ Most used';
    if (top.length < 3) top = POPULAR[kind];
    const search = h('input', { type: 'search', class: 'pick-search', placeholder: '🔎 Type to find one (like touch, key, score, sound)…', 'aria-label': 'Find a step' });
    const body = h('div', null, search);
    const groups = [];
    const addGroup = (title, defs) => {
      const g = h('div', { class: 'pick-group' }, h('h3', null, title), h('div', { class: 'pick-list' }, defs.map(pickBtn)));
      groups.push(g); body.append(g);
    };
    addGroup(topTitle, top.map(t => by[t]).filter(Boolean));
    if (ft) addGroup('🧩 With ' + ft.name, list.filter(d => d.params.some(p => p.t === 'thing') && !top.includes(d.type)).slice(0, 12));
    const cats = [];
    list.forEach(d => { if (!cats.includes(d.cat)) cats.push(d.cat); });
    cats.forEach(cat => addGroup(cat, list.filter(d => d.cat === cat)));
    const none = h('p', { class: 'hint', hidden: true }, 'Nothing found. Try another word.');
    body.append(none);
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const seen = new Set();
      btns.forEach(b => {
        const t = b.dataset.text, ok = q.every(w => t.includes(w));
        // While searching, show each step once.
        b.hidden = !ok || (q.length > 0 && seen.has(t));
        if (ok) seen.add(t);
      });
      groups.forEach(g => { g.hidden = ![...g.querySelectorAll('.pick')].some(b => !b.hidden); });
      none.hidden = btns.some(b => !b.hidden);
    });
    search.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = btns.find(x => !x.hidden); if (b) b.click(); } });
    dlg = dialog(kind === 'when' ? 'Pick a WHEN: what has to happen?' : 'Pick a DO: what should happen?', body, [], { wide: true });
    search.focus();
  }
  // Add a step with sensible guesses: the thing in focus first, then other things.
  function addStep(kind, r, d, focus) {
    const step = C.newStep(d);
    const tparams = d.params.filter(p => p.t === 'thing');
    if (tparams.length) {
      const usedIds = [];
      const player = P.things.find(t => (t.powers || []).some(q => ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'mouse', 'fighter', 'fps3d'].includes(q.type)));
      tparams.forEach((p, n) => {
        let id = n === 0 ? (focus && thingById(focus) ? focus : player ? player.id : null) : null;
        if (!id) { const t = P.things.find(x => !usedIds.includes(x.id) && x.kind !== 'text' && !UI_KINDS[x.kind]) || P.things.find(x => !usedIds.includes(x.id)) || P.things[0]; id = t ? t.id : null; }
        step[p.k] = id; usedIds.push(id);
      });
    }
    d.params.filter(p => p.t === 'counter').forEach((p, n) => { step[p.k] = (P.counters[n] || P.counters[0] || {}).name; });
    if (d.params.some(p => p.t === 'level')) step.level = level().id;
    justAdded = step;
    // The second thing in a step (like "touches ___") is the one to choose next.
    if (tparams.length > 1) openAfter = { step, k: tparams[1].k };
    else if (d.params.some(p => p.t === 'counter') && !P.counters.length) openAfter = { step, k: d.params.find(p => p.t === 'counter').k };
    change(() => { r[kind].push(step); RV.open.add(r.id); });
    if (addTips < 2 && d.params.length && !openAfter) { addTips++; toast('Added! Click the coloured words to change them.'); }
  }

  // ---------- code view ----------
  function highlight(src) {
    const re = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b(?:if|else|const|let|var|return|true|false|for|of|while|function|new)\b)|([A-Za-z_$][\w$]*)(?=\s*\()/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'k' : 'f';
      out += '<span class="' + cls + '">' + esc(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function renderCode() {
    const pane = $('#paneCode'); pane.innerHTML = '';
    const code = C.compile(P) || '// No rules yet. Make some in the Rules tab and their code shows up here.';
    const pre = h('pre', { class: 'code', html: highlight(code) });
    const words = h('aside', { class: 'words' }, h('h3', null, '📖 Code words you can use'));
    C.API.forEach(([title, list]) => words.append(h('h3', null, title), h('ul', null, list.map(([c, d]) => h('li', null, h('code', null, c), ' ', d)))));
    pane.append(
      h('div', { class: 'rules-intro' },
        h('div', null, h('h2', null, '</> The code behind your game'),
          h('p', null, 'This is real JavaScript. Your rules turn into this code, and the game runs exactly this. Each ', h('code', null, 'rule(number, () => checks, () => { actions })'), ' runs its actions when its checks are true. Want to type your own? Click </> on a rule, or ＋ New code rule.')),
        h('button', { class: 'btn alt', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(code); setSaved('Code copied'); } }, '📋 Copy code')),
      h('div', { class: 'code-layout' }, pre, words));
  }


  // ---------- backgrounds and music for a level ----------
  const EFFECT_LIST = [['clouds', '☁️ Drifting clouds'], ['stars', '✨ Twinkling stars'], ['rain', '🌧️ Rain'], ['snow', '❄️ Snow'], ['bubbles', '🫧 Bubbles'], ['fireflies', '🌟 Fireflies'], ['hills', '🌄 Rolling hills'], ['mountains', '🏔️ Mountains'], ['city', '🏙️ City skyline'], ['sun', '☀️ Sunshine glow']];
  const FITS = [['fill', 'Fill the screen height'], ['tile', 'Repeat at its own size'], ['stretch', 'Stretch to the screen']];
  const REPEATS = [['x', 'Repeat across'], ['both', 'Repeat across and down'], ['y', 'Repeat down'], ['none', 'Do not repeat']];
  function imageFileToBackground(file, done) {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1600 / img.width, 900 / img.height);
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const hasAlpha = /png|gif|webp/i.test(file.type);
        const url = cv.toDataURL(hasAlpha ? 'image/png' : 'image/jpeg', 0.85);
        const id = uid('a');
        change(() => { P.art[id] = { name: (file.name || 'Background').replace(/\.[^.]+$/, '').slice(0, 30), frames: [url], fps: 8, scale: 1, smooth: true, bg: true }; });
        done('c:' + id);
      };
      img.onerror = () => alertBox('That picture could not be opened.');
      img.src = r.result;
    };
    r.readAsDataURL(file);
  }
  function pickBackgroundPicture(onPick) {
    let dlg;
    const body = h('div', null,
      h('div', { class: 'row', style: { marginBottom: '10px' } },
        h('button', { class: 'btn sm go', onclick: () => pickFiles(files => { dlg.close(); imageFileToBackground(files[0], onPick); }, false) }, '📷 Use my own picture or photo')),
      h('p', { class: 'hint' }, 'Big pictures are fine here (up to 1600 × 900). Pictures you drew in the Art Studio are under My pictures.'),
      libraryGrid(key => { dlg.close(); onPick(key); }, true));
    dlg = dialog('Pick a background picture', body, [], { wide: true });
  }
  function pickVideo(onPick) {
    const link = h('input', { type: 'url', placeholder: 'https://…/my-video.mp4', style: { width: '100%' } });
    const status = h('p', { class: 'hint' });
    let dlg;
    const upload = h('button', { class: 'btn go', onclick: () => {
      if (!window.GS_ACCOUNT || !window.GS_ACCOUNT.signedIn()) { alertBox('Sign in with your class code to bring in your own videos (they are kept on the class server). You can still paste a link to a video.'); return; }
      const f = h('input', { type: 'file', accept: 'video/mp4,video/webm,video/quicktime' });
      f.addEventListener('change', async () => {
        const file = f.files[0]; if (!file) return;
        if (file.size > 10 * 1024 * 1024) { alertBox('That video is ' + (file.size / 1048576).toFixed(1) + ' MB. Videos can be up to 10 MB. Try a shorter clip.'); return; }
        status.textContent = 'Uploading… (' + (file.size / 1048576).toFixed(1) + ' MB)';
        try { const url = await window.GS_ACCOUNT.uploadMedia(file); dlg.close(); onPick(url); }
        catch (e) { status.textContent = '⚠ ' + e.message; }
      });
      f.click();
    } }, '📤 Upload a video (up to 10 MB)');
    dlg = dialog('Use a video as the background', h('div', null,
      h('p', null, 'The video plays with no sound, over and over, behind your game. Short loops look best (like waves, a city, space or fire).'),
      upload, status,
      h('label', { class: 'field', style: { marginTop: '12px' } }, h('span', null, 'Or paste a link to an .mp4 or .webm video'), link)),
      [{ label: 'Cancel', cls: 'alt' }, { label: 'Use this link', cls: 'go', onclick: () => {
        const v = link.value.trim();
        if (!/^https:\/\/\S+$/i.test(v)) { alertBox('Paste a link that starts with https://'); return false; }
        onPick(v);
      } }], { narrow: true });
  }
  function backgroundDialog() {
    const L = level();
    const work = JSON.parse(JSON.stringify({ bg: L.bg || '#8fd3ff', bg2: L.bg2 || '', layers: L.layers || [], music: L.music }));
    const pv = h('canvas', { width: P.width, height: P.height, class: 'bg-preview' });
    let raf = 0;
    const t0 = performance.now();
    function anim(now) {
      raf = requestAnimationFrame(anim);
      const t = (now - t0) / 1000, span = Math.max(400, L.w - P.width);
      const g = pv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
      const lv = Object.assign({}, L, { bg: work.bg, bg2: work.bg2, layers: work.layers });
      const o = { camX: (Math.sin(t * 0.35) * 0.5 + 0.5) * span, camY: 0, t, viewW: P.width, viewH: P.height, screenH: P.height };
      try { E.drawBackground(g, lv, P, o, false); E.drawBackground(g, lv, P, o, true); } catch (e) { /* ignore */ }
    }
    raf = requestAnimationFrame(anim);
    const listBox = h('div', { class: 'layer-list' });
    const musicBox = h('div');
    function layerName(Ly) {
      if (Ly.kind === 'effect') return (EFFECT_LIST.find(x => x[0] === Ly.effect) || ['', '✨ Effect'])[1];
      if (Ly.kind === 'video') return '🎬 Video';
      return '🖼️ ' + A.name(Ly.art, P);
    }
    function drawList() {
      listBox.innerHTML = '';
      if (!work.layers.length) listBox.append(h('p', { class: 'hint' }, 'No layers yet. Add a picture, a moving effect or a video. Layers lower in the list are drawn on top.'));
      work.layers.forEach((Ly, i) => {
        const set = (k, v) => { Ly[k] = v; };
        const num = (label, k, def, attrs) => h('label', { class: 'field' }, h('span', null, label), h('input', Object.assign({ type: 'number', value: Ly[k] == null ? def : Ly[k], step: 'any', oninput: e => set(k, Number(e.target.value) || 0) }, attrs || {})));
        const card = h('div', { class: 'layer-card' },
          h('div', { class: 'layer-head' }, h('b', null, (i + 1) + '. ' + layerName(Ly)), h('span', { style: { flex: 1 } }),
            h('button', { class: 'icon-btn', title: 'Draw it further back', disabled: i === 0, onclick: () => { work.layers.splice(i - 1, 0, work.layers.splice(i, 1)[0]); drawList(); } }, '↑'),
            h('button', { class: 'icon-btn', title: 'Draw it further forward', disabled: i === work.layers.length - 1, onclick: () => { work.layers.splice(i + 1, 0, work.layers.splice(i, 1)[0]); drawList(); } }, '↓'),
            h('button', { class: 'icon-btn danger', title: 'Remove this layer', onclick: () => { work.layers.splice(i, 1); drawList(); } }, '🗑')));
        const grid = h('div', { class: 'layer-grid' });
        if (Ly.kind === 'picture') grid.append(h('div', { class: 'field' }, h('span', null, 'Picture'), h('button', { class: 'btn sm alt', onclick: () => pickBackgroundPicture(key => { Ly.art = key; drawList(); }) }, '🖼️ Change picture')));
        if (Ly.kind === 'effect') grid.append(h('label', { class: 'field' }, h('span', null, 'Effect'), h('select', { onchange: e => { Ly.effect = e.target.value; drawList(); } }, EFFECT_LIST.map(([v, l]) => h('option', { value: v, selected: v === Ly.effect }, l)))));
        if (Ly.kind === 'video') grid.append(h('label', { class: 'field' }, h('span', null, 'Video link'), h('input', { type: 'url', value: Ly.src || '', onchange: e => set('src', e.target.value.trim()) })));
        grid.append(h('label', { class: 'field' }, h('span', null, 'How far away (moves with the camera): ' + (Ly.parallax == null ? 0.5 : Ly.parallax)),
          h('input', { type: 'range', min: 0, max: 1.2, step: 0.05, value: Ly.parallax == null ? 0.5 : Ly.parallax, oninput: e => { set('parallax', Number(e.target.value)); e.target.previousSibling.textContent = 'How far away (moves with the camera): ' + e.target.value; } }),
          h('small', { class: 'hint' }, '0 = very far (stays still), 0.5 = far away, 1 = moves with the level')));
        grid.append(num('Drifts across by itself (speed, minus = right)', 'sx', 0), num('Drifts down by itself (speed, minus = up)', 'sy', 0));
        if (Ly.kind !== 'effect') {
          grid.append(h('label', { class: 'field' }, h('span', null, 'Size'), h('select', { onchange: e => set('fit', e.target.value) }, FITS.map(([v, l]) => h('option', { value: v, selected: v === (Ly.fit || 'fill') }, l)))),
            h('label', { class: 'field' }, h('span', null, 'Repeat'), h('select', { onchange: e => set('repeat', e.target.value) }, REPEATS.map(([v, l]) => h('option', { value: v, selected: v === (Ly.repeat || (Ly.fit === 'tile' ? 'both' : 'x')) }, l)))));
        }
        grid.append(h('label', { class: 'field' }, h('span', null, 'How solid it looks (%)'), h('input', { type: 'range', min: 5, max: 100, step: 5, value: Ly.alpha == null ? 100 : Ly.alpha, oninput: e => set('alpha', Number(e.target.value)) })),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!Ly.front, onchange: e => set('front', e.target.checked) }), 'Draw it in front of the things (like rain or fog)'));
        card.append(grid);
        listBox.append(card);
      });
    }
    function drawMusic() {
      musicBox.innerHTML = '';
      const mine = Object.keys(P.sounds || {}).filter(id => P.sounds[id].kind === 'music');
      const cur = work.music === undefined ? '__keep' : work.music;
      const sel2 = h('select', { onchange: e => { work.music = e.target.value === '__keep' ? undefined : e.target.value; if (e.target.value && e.target.value !== '__keep' && e.target.value !== 'none') previewMusic(e.target.value); } },
        h('option', { value: '__keep', selected: cur === '__keep' }, '(keep playing what was playing)'), h('option', { value: 'none', selected: cur === 'none' }, '(no music)'),
        h('optgroup', { label: 'Built-in music' }, C.MUSIC.map(m => h('option', { value: m, selected: m === cur }, m))),
        mine.length ? h('optgroup', { label: 'My music' }, mine.map(id => h('option', { value: 's:' + id, selected: cur === 's:' + id }, P.sounds[id].name))) : null);
      musicBox.append(h('label', { class: 'field' }, h('span', null, '🎵 Music for this level'), h('div', { class: 'row' }, sel2,
        h('button', { class: 'btn sm alt', type: 'button', onclick: () => { if (sel2.value && sel2.value !== '__keep' && sel2.value !== 'none') previewMusic(sel2.value); } }, '▶'),
        h('button', { class: 'btn sm alt', type: 'button', onclick: () => E.stopMusic() }, '■'))),
        h('p', { class: 'hint' }, 'Bring in your own music under 🎵 Sounds on the left.'));
    }
    const grad = h('input', { type: 'color', value: work.bg2 || '#ffffff', disabled: !work.bg2, oninput: e => { work.bg2 = e.target.value; } });
    const body = h('div', { class: 'bg-dialog' },
      h('div', { class: 'bg-left' }, pv, h('p', { class: 'hint' }, 'The preview slides the camera back and forth so you can see how each layer moves.'),
        h('div', { class: 'row' },
          h('label', null, 'Sky colour ', h('input', { type: 'color', value: work.bg, oninput: e => { work.bg = e.target.value; } })),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!work.bg2, onchange: e => { work.bg2 = e.target.checked ? grad.value : ''; grad.disabled = !e.target.checked; } }), 'Fade to'), grad),
        musicBox),
      h('div', { class: 'bg-right' },
        h('div', { class: 'row', style: { marginBottom: '8px' } },
          h('button', { class: 'btn sm go', onclick: () => pickBackgroundPicture(key => { const big = key.startsWith('c:') && P.art[key.slice(2)] && P.art[key.slice(2)].bg; work.layers.push({ kind: 'picture', art: key, parallax: 0.5, sx: 0, sy: 0, fit: big ? 'fill' : 'tile', repeat: big ? 'x' : 'both', alpha: 100 }); drawList(); }) }, '＋ 🖼️ Picture'),
          h('button', { class: 'btn sm go', onclick: () => { work.layers.push({ kind: 'effect', effect: 'clouds', parallax: 0.3, sx: 0, sy: 0, alpha: 100 }); drawList(); } }, '＋ ✨ Moving effect'),
          h('button', { class: 'btn sm go', onclick: () => pickVideo(src => { work.layers.push({ kind: 'video', src, parallax: 0, sx: 0, sy: 0, fit: 'fill', repeat: 'x', alpha: 100 }); drawList(); }) }, '＋ 🎬 Video')),
        listBox));
    drawList(); drawMusic();
    dialog('🌄 Background and music: ' + L.name, body, [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Save', cls: 'go', onclick: () => change(() => {
        L.bg = work.bg; if (work.bg2) L.bg2 = work.bg2; else delete L.bg2;
        L.layers = work.layers; if (work.music === undefined) delete L.music; else L.music = work.music;
      }) }], { wide: true, onClose: () => { cancelAnimationFrame(raf); E.stopMusic(); } });
  }

  // ---------- the student's own sounds and music ----------
  function renderSounds() {
    const box = $('#sounds'); if (!box) return; box.innerHTML = '';
    const ids = Object.keys(P.sounds || {});
    if (!ids.length) box.append(h('div', { class: 'empty' }, 'Built-in sounds are ready to use. Click ＋ to bring in or record your own.'));
    ids.forEach(id => {
      const s2 = P.sounds[id];
      box.append(h('div', { class: 'counter-row' },
        h('span', { title: s2.kind === 'music' ? 'Music' : 'Sound effect' }, s2.kind === 'music' ? '🎵' : '🔊'),
        h('input', { type: 'text', value: s2.name, 'aria-label': 'Sound name', onchange: e => { const v = cleanName(e.target.value); if (v && !Object.keys(P.sounds).some(k => k !== id && P.sounds[k].name === v)) change(() => { s2.name = v; }); else renderSounds(); } }),
        h('button', { class: 'icon-btn', title: 'Play', onclick: () => { if (s2.kind === 'music') previewMusic('s:' + id); else E.sfx('s:' + id, P); } }, '▶'),
        h('button', { class: 'icon-btn danger', title: 'Delete', onclick: () => confirmBox('Delete the sound "' + s2.name + '"?', 'Delete', () => change(() => {
          const key = 's:' + id;
          delete P.sounds[id];
          P.rules.forEach(r => (r.do || []).forEach(st => { if (st.sound === key) st.sound = 'pop'; if (st.music === key) st.music = 'adventure'; }));
          P.things.forEach(t => (t.powers || []).forEach(pw => { if (pw.sound === key) pw.sound = ''; }));
          P.levels.forEach(l => { if (l.music === key) delete l.music; });
        })) }, '×')));
    });
  }
  function addSound() {
    let dlg, kind = 'sound';
    const name = h('input', { type: 'text', value: '', placeholder: 'Name (like Roar or Boss music)', maxlength: 30, style: { width: '100%' } });
    const status = h('p', { class: 'hint' });
    const save = (src, fallback, asKind) => {
      if (asKind) kind = asKind;
      const n = cleanName(name.value) || fallback || (kind === 'music' ? 'My music' : 'My sound');
      let nm = n, k = 2; while (Object.values(P.sounds || {}).some(x => x.name === nm)) nm = n + ' ' + k++;
      change(() => { P.sounds = P.sounds || {}; P.sounds[uid('s')] = { name: nm, src, kind }; });
      dlg.close(); toast('Added "' + nm + '". Use it in a rule (Play the … sound' + (kind === 'music' ? ' / Play the music …' : '') + ').');
    };
    const fromFile = h('button', { class: 'btn go', onclick: () => {
      const f = h('input', { type: 'file', accept: 'audio/*' });
      f.addEventListener('change', () => {
        const file = f.files[0]; if (!file) return;
        if (file.size > 1.4 * 1024 * 1024) { status.textContent = '⚠ That file is ' + (file.size / 1048576).toFixed(1) + ' MB. Sounds can be up to 1.4 MB. Try a shorter clip or an .mp3.'; return; }
        const r = new FileReader(); r.onload = () => save(r.result, file.name.replace(/\.[^.]+$/, '').slice(0, 30)); r.readAsDataURL(file);
      });
      f.click();
    } }, '📂 Bring in a sound file');
    let rec = null, chunks = [], timer = 0;
    const recBtn = h('button', { class: 'btn alt', onclick: async () => {
      if (rec) { rec.stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { status.textContent = '⚠ This browser cannot record sound.'; return; }
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { status.textContent = '⚠ The microphone is blocked. Allow it in the browser to record.'; return; }
      chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => {
        clearInterval(timer); stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); rec = null;
        recBtn.textContent = '🎙️ Record with the microphone';
        const r = new FileReader(); r.onload = () => save(r.result, 'My recording'); r.readAsDataURL(blob);
      };
      rec.start(); let left = 10;
      recBtn.textContent = '■ Stop (' + left + ')';
      timer = setInterval(() => { left--; recBtn.textContent = '■ Stop (' + left + ')'; if (left <= 0 && rec) rec.stop(); }, 1000);
    } }, '🎙️ Record with the microphone');
    const kindSel = h('div', { class: 'tabs-small' });
    const drawKind = () => { kindSel.innerHTML = ''; [['sound', '🔊 Sound effect'], ['music', '🎵 Music (loops)']].forEach(([k, l]) => kindSel.append(h('button', { class: k === kind ? 'on' : '', onclick: () => { kind = k; drawKind(); } }, l))); };
    drawKind();
    dlg = dialog('Add a sound', h('div', null, kindSel, h('label', { class: 'field' }, h('span', null, 'Name'), name),
      h('div', { class: 'row' }, fromFile, recBtn), status,
      h('div', { class: 'row', style: { marginTop: '8px' } },
        h('button', { class: 'btn alt', onclick: () => soundMaker(save) }, '🎛️ Make a sound'),
        h('button', { class: 'btn alt', onclick: () => musicMaker(save) }, '🎹 Make music')),
      h('p', { class: 'hint' }, 'Sound files can be .mp3, .wav or .ogg, up to 1.4 MB. Recordings stop after 10 seconds. Only use sounds and music you made or are allowed to use.')),
      [], { narrow: true, onClose: () => { if (rec) rec.stop(); } });
  }

  // 🎛️ Sound maker: pick a kind of sound, change it with sliders, save it as one of the game's sounds.
  function soundMaker(save) {
    const S = window.GS_SYNTH;
    let o = Object.assign({}, S.PRESETS.coin), dlg;
    const name = h('input', { type: 'text', maxlength: 30, placeholder: 'Name (like Zap or Bonk)', style: { width: '100%' } });
    const sliders = h('div', { class: 'sm-sliders' });
    const hear = () => S.play(S.sfx(o));
    const slider = (label, k, min, max, step, def) => {
      const out = h('b', null, String(o[k] != null ? o[k] : def));
      const inp = h('input', { type: 'range', min, max, step, value: o[k] != null ? o[k] : def, oninput: e => { o[k] = Number(e.target.value); out.textContent = e.target.value; }, onchange: hear });
      return h('label', { class: 'sm-row' }, h('span', null, label), inp, out);
    };
    const draw = () => {
      sliders.innerHTML = '';
      sliders.append(
        h('label', { class: 'sm-row' }, h('span', null, 'Kind of wave'), h('select', { onchange: e => { o.wave = e.target.value; hear(); } },
          [['square', '⬛ Square (retro)'], ['triangle', '🔺 Triangle (soft)'], ['sine', '〰️ Smooth'], ['saw', '🪚 Buzzy'], ['noise', '💥 Noise (crash, hiss)']].map(([v, l]) => h('option', { value: v, selected: o.wave === v }, l)))),
        slider('Starting pitch', 'freq', 40, 2400, 10, 440),
        slider('Ending pitch', 'slide', 40, 2400, 10, o.freq),
        slider('How long (seconds)', 'len', 0.03, 1.5, 0.01, 0.3),
        slider('Wobble', 'vib', 0, 1, 0.05, 0),
        slider('Wobble speed', 'vibSpeed', 1, 30, 1, 8),
        slider('Jump in pitch (1 = none)', 'arp', 1, 2.5, 0.05, 1));
    };
    const presets = h('div', { class: 'chips' }, Object.keys(S.PRESETS).map(k => h('button', { class: 'btn sm alt', type: 'button', onclick: () => { o = Object.assign({}, S.PRESETS[k]); if (!name.value) name.placeholder = k[0].toUpperCase() + k.slice(1); draw(); hear(); } }, k)),
      h('button', { class: 'btn sm', type: 'button', onclick: () => { o = S.random(); draw(); hear(); } }, '🎲 Surprise me'));
    draw();
    dlg = dialog('🎛️ Make a sound', h('div', null, h('p', { class: 'hint' }, 'Start from a kind of sound, then change it. Every change plays it.'), presets, sliders,
      h('div', { class: 'row' }, h('button', { class: 'btn alt', type: 'button', onclick: hear }, '▶ Play it')),
      h('label', { class: 'field' }, h('span', null, 'Name'), name)),
    [{ label: 'Cancel', cls: 'alt' }, { label: 'Save sound', cls: 'go', onclick: () => { if (!name.value) name.value = name.placeholder.startsWith('Name') ? 'My sound' : name.placeholder; save(S.wav(S.sfx(o)), name.value, 'sound'); } }], { narrow: true });
  }
  // 🎹 Music maker: a 16-step grid of notes and drums that loops.
  function musicMaker(save) {
    const S = window.GS_SYNTH;
    let song = S.emptySong(), playing = false, dlg;
    const name = h('input', { type: 'text', maxlength: 30, placeholder: 'Name (like Boss music)', style: { width: '100%' } });
    const grid = h('div', { class: 'mm-grid' });
    const playBtn = h('button', { class: 'btn go', type: 'button' }, '▶ Play');
    const restart = () => { if (playing) S.play(S.music(song), true); };
    const rows = () => SCALE_ROWS().concat([['🥁 Kick', 'kick'], ['👏 Snare', 'snare'], ['🎩 Hi-hat', 'hat']]);
    function SCALE_ROWS() { return S.SCALE.map(([n], i) => [n, i]); }
    const cell = (on, flip, drum, s) => h('button', { class: 'mm-cell' + (on ? ' on' : '') + (drum ? ' drum' : '') + (s % 4 === 0 ? ' beat' : ''), type: 'button', onclick: e => { flip(); e.currentTarget.classList.toggle('on'); restart(); } });
    const draw = () => {
      grid.innerHTML = '';
      rows().forEach(([label, key]) => {
        const drum = typeof key === 'string';
        const arr = drum ? song.drums[key] : song.notes[key];
        grid.append(h('div', { class: 'mm-row' }, h('span', { class: 'mm-label' }, label),
          arr.map((on, s) => cell(on, () => { arr[s] = !arr[s]; if (!drum && arr[s] && !playing) S.play(S.sfx({ wave: song.wave, freq: S.SCALE[key][1], slide: S.SCALE[key][1], len: 0.2, vol: 0.3 })); }, drum, s))));
      });
    };
    playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? '■ Stop' : '▶ Play'; if (playing) S.play(S.music(song), true); else S.stop(); });
    const tempoOut = h('b', null, String(song.bpm));
    const tempo = h('input', { type: 'range', min: 70, max: 180, step: 5, value: song.bpm, oninput: e => { song.bpm = Number(e.target.value); tempoOut.textContent = e.target.value; }, onchange: restart });
    const inst = h('select', { onchange: e => { song.wave = e.target.value; restart(); } }, [['square', '⬛ Retro'], ['triangle', '🔺 Soft'], ['sine', '〰️ Smooth'], ['saw', '🪚 Buzzy']].map(([v, l]) => h('option', { value: v }, l)));
    draw();
    dlg = dialog('🎹 Make music', h('div', null,
      h('p', { class: 'hint' }, 'Click the squares to add notes and drums. It plays round and round. Notes higher up sound higher.'),
      grid,
      h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', margin: '10px 0' } }, playBtn,
        h('label', { class: 'sm-row', style: { flex: 1, minWidth: '200px' } }, h('span', null, 'Speed'), tempo, tempoOut),
        h('label', null, 'Sound ', inst),
        h('button', { class: 'btn alt', type: 'button', onclick: () => { song = S.randomSong(); tempo.value = song.bpm; tempoOut.textContent = song.bpm; inst.value = song.wave; draw(); restart(); } }, '🎲 Surprise me'),
        h('button', { class: 'btn alt', type: 'button', onclick: () => { song = Object.assign(S.emptySong(), { bpm: song.bpm, wave: song.wave }); draw(); restart(); } }, 'Clear')),
      h('label', { class: 'field' }, h('span', null, 'Name'), name)),
    [{ label: 'Cancel', cls: 'alt' }, { label: 'Save music', cls: 'go', onclick: () => {
      const any = song.notes.some(r => r.some(Boolean)) || Object.values(song.drums).some(r => r.some(Boolean));
      if (!any) { alertBox('Add some notes or drums first.'); return false; }
      save(S.wav(S.music(song)), name.value || 'My music', 'music');
    } }], { wide: true, onClose: () => S.stop() });
  }

  // ---------- recipes: ready-made rules ----------
  const RECIPES = [
    { icon: '🪙', name: 'Collect things for points', desc: 'When the player touches a coin, the coin goes away and you get a point.',
      needs: [['player', 'Player', 'thing', /player|hero|explorer|ship/i], ['item', 'Thing to collect', 'thing', /coin|gem|star|key/i], ['score', 'Counter', 'counter', 'Score']],
      rules: v => [{ when: [W('touch', { a: v.player, b: v.item })], do: [D('remove', { a: v.item }), D('add', { n: 1, counter: v.score }), D('sound', { sound: 'coin' })] }] },
    { icon: '💔', name: 'Enemies take a life', desc: 'Touching an enemy takes a life and sends the player back to the start.',
      needs: [['player', 'Player', 'thing', /player|hero|explorer|ship/i], ['enemy', 'Enemy', 'thing', /slime|ghost|bat|enemy|alien|ufo|rock/i], ['lives', 'Counter', 'counter', 'Lives']],
      rules: v => [{ when: [W('touch', { a: v.player, b: v.enemy })], do: [D('add', { n: -1, counter: v.lives }), D('respawn', { a: v.player }), D('sound', { sound: 'hit' }), D('shake')] }] },
    { icon: '💀', name: 'Game over when the lives run out', desc: 'When Lives gets to 0, the game is over.',
      needs: [['lives', 'Counter', 'counter', 'Lives']],
      rules: v => [{ when: [W('check', { counter: v.lives, op: '≤', n: 0 })], do: [D('gameOver', { text: 'Game over!\nScore: {Score}' })] }] },
    { icon: '🏆', name: 'Win when everything is collected', desc: 'When there are none left, you win.',
      needs: [['item', 'Thing to collect', 'thing', /coin|gem|star/i]],
      rules: v => [{ when: [W('count', { a: v.item, op: '=', n: 0 })], do: [D('win', { text: 'You got them all!' })] }] },
    { icon: '🚪', name: 'Door to the next level', desc: 'Touching the door goes to the next level.',
      needs: [['player', 'Player', 'thing', /player|hero|explorer/i], ['door', 'Door', 'thing', /door|flag|portal/i]],
      rules: v => [{ when: [W('touch', { a: v.player, b: v.door })], do: [D('sound', { sound: 'door' }), D('next')] }] },
    { icon: '⏰', name: 'Countdown timer', desc: 'A Time counter goes down every second. At 0 the game is over.',
      needs: [['time', 'Counter', 'counter', 'Time', 30]],
      rules: v => [{ when: [W('every', { sec: 1 })], do: [D('add', { n: -1, counter: v.time })] }, { when: [W('check', { counter: v.time, op: '≤', n: 0 })], do: [D('gameOver', { text: "Time's up!" })] }] },
    { icon: '🌧️', name: 'Enemies keep coming', desc: 'Every 2 seconds a new one appears along the top.',
      needs: [['enemy', 'What appears', 'thing', /rock|enemy|ghost|bat|slime/i]],
      rules: v => [{ when: [W('every', { sec: 2 })], do: [D('createEdge', { a: v.enemy, edge: 'top' })] }] },
    { icon: '💥', name: 'Shots destroy enemies', desc: 'When a shot hits an enemy, both go away with an explosion and you score.',
      needs: [['shot', 'Shot', 'thing', /laser|fire|shot|ball/i], ['enemy', 'Enemy', 'thing', /rock|enemy|ufo|alien|bat|slime/i], ['score', 'Counter', 'counter', 'Score']],
      rules: v => [{ when: [W('touch', { a: v.shot, b: v.enemy })], do: [D('burst', { effect: 'explosion', a: v.enemy }), D('remove', { a: v.enemy }), D('remove', { a: v.shot }), D('add', { n: 1, counter: v.score }), D('sound', { sound: 'boom' })] }] },
    { icon: '🎯', name: 'Enemies take 3 hits', desc: 'Each enemy counts its own hits (a value it keeps for itself). After 3 hits it goes.',
      needs: [['shot', 'Shot', 'thing', /laser|fire|shot|ball|arrow/i], ['enemy', 'Enemy', 'thing', /rock|enemy|ufo|alien|bat|slime|ghost/i]],
      rules: v => [{ when: [W('touch', { a: v.shot, b: v.enemy })], do: [D('remove', { a: v.shot }), D('addVar', { n: 1, key: 'Hits', a: v.enemy }), D('sound', { sound: 'hit' })] },
        { when: [W('varIs', { key: 'Hits', a: v.enemy, op: '≥', n: 3 })], do: [D('burst', { effect: 'explosion', a: v.enemy }), D('remove', { a: v.enemy }), D('sound', { sound: 'boom' })] }] },
    { icon: '👟', name: 'Jump on enemies', desc: 'Landing on top of an enemy squashes it and bounces you up.',
      needs: [['player', 'Player', 'thing', /player|hero/i], ['enemy', 'Enemy', 'thing', /slime|enemy|bat/i], ['score', 'Counter', 'counter', 'Score']],
      rules: v => [{ when: [W('landsOn', { a: v.player, b: v.enemy })], do: [D('remove', { a: v.enemy }), D('jump', { a: v.player }), D('add', { n: 5, counter: v.score }), D('sound', { sound: 'pop' })] }] },
    { icon: '🕳️', name: 'Falling off restarts the level', desc: 'If the player falls out of the level, the level starts again.',
      needs: [['player', 'Player', 'thing', /player|hero/i]],
      rules: v => [{ when: [W('leaves', { a: v.player })], do: [D('sound', { sound: 'lose' }), D('restart')] }] },
    { icon: '🗨️', name: 'Talk to someone', desc: 'Walk up to a person and press E to hear what they say.',
      needs: [['player', 'Player', 'thing', /player|hero|explorer/i], ['person', 'Person', 'thing', /villager|robot|person|wizard/i]],
      rules: v => [{ when: [W('near', { a: v.player, dist: 80, b: v.person }), W('keyPressed', { key: 'E' })], do: [D('talk', { name: 'Villager', text: 'Hello! The treasure is past the bridge.|Good luck!' })] }] },
    { icon: '🎵', name: 'Background music', desc: 'Music starts when the game starts.',
      needs: [],
      rules: () => [{ when: [W('start'), W('once')], do: [D('music', { music: 'adventure' })] }] },
    { icon: '🔊', name: 'Jump sound', desc: 'Plays a sound every time the player jumps.',
      needs: [['player', 'Player', 'thing', /player|hero/i]],
      rules: v => [{ when: [W('jumps', { a: v.player })], do: [D('sound', { sound: 'jump' })] }] },
  ];
  RECIPES.unshift({ icon: '🎭', name: 'Character or car select screen', desc: 'A new first level where players click a card to pick who (or which car) they play as, then press Go.', custom: () => selectScreenDialog() });
  function W(type, p) { return Object.assign(C.newStep(C.WHEN_BY[type]), p || {}); }
  function D(type, p) { return Object.assign(C.newStep(C.DO_BY[type]), p || {}); }

  // ---------- character / car select screen maker ----------
  const KIND_OF = t => { const ps = (t.powers || []).map(p => p.type); return ['fighter', 'car', 'platformer', 'topdown', 'spaceship', 'runner', 'flap', 'fps3d', 'aiRacer'].find(k => ps.includes(k)) || ''; };
  function selectScreenDialog() {
    const players = P.things.filter(t => (t.kind || 'sprite') === 'sprite' && KIND_OF(t) && KIND_OF(t) !== 'aiRacer');
    if (!P.things.some(t => (t.kind || 'sprite') === 'sprite')) { alertBox('Make your player first (＋ New thing), then come back.'); return; }
    const v = { as: (players.find(t => P.levels.some(l => l.items.some(i => i.thing === t.id))) || players[0] || P.things.find(t => (t.kind || 'sprite') === 'sprite')).id, picks: new Set(), title: '', go: P.levels[0] && P.levels[0].id };
    let dlg;
    const body = h('div', null);
    const looksLike = (a, b) => b.id === a.id || (KIND_OF(b) && KIND_OF(b) === KIND_OF(a)) || (KIND_OF(a) === 'car' && KIND_OF(b) === 'aiRacer');
    const defaultTitle = a => (KIND_OF(a) === 'car' ? 'Choose your car' : KIND_OF(a) === 'fighter' ? 'Choose your fighter' : 'Choose your character');
    function render() {
      const a = P.things.find(t => t.id === v.as);
      body.innerHTML = '';
      const spritesNow = P.things.filter(t => (t.kind || 'sprite') === 'sprite');
      const list = h('div', { class: 'art-grid' }, spritesNow.filter(t => t.layer !== 0 && !t.tile).map(t => {
        const on = v.picks.has(t.id);
        return h('button', { class: 'art-card' + (on ? ' on' : ''), style: on ? { outline: '3px solid #ffb300' } : {}, onclick: () => { if (on) v.picks.delete(t.id); else v.picks.add(t.id); render(); } },
          thumb(t, 56), t.name, on ? ' ✔' : '');
      }));
      body.append(
        h('p', { class: 'hint' }, 'This adds a new first level with a card for each choice and a ▶ Go button. Clicking a card makes the player look and play like that character on every level.'),
        h('label', { class: 'field' }, h('span', null, 'Who is played? (the player in your levels)'), thingSelect(v.as, x => { if (!x) return; v.as = x; v.picks = new Set(); v.title = ''; render(); })),
        h('b', null, 'Choices (click to add or take out):'), list,
        h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', margin: '6px 0' } },
          h('button', { class: 'btn alt sm', onclick: () => newChoice(a) }, '＋ New choice: a copy of ' + (a ? a.name : 'the player') + ' with another picture')),
        h('label', { class: 'field' }, h('span', null, 'Words at the top'), h('input', { type: 'text', maxlength: 40, value: v.title || (a ? defaultTitle(a) : ''), oninput: e => { v.title = e.target.value; } })),
        h('label', { class: 'field' }, h('span', null, 'The ▶ Go button goes to'), h('select', { onchange: e => { v.go = e.target.value; } }, P.levels.map(l => h('option', { value: l.id, selected: l.id === v.go }, l.name)))));
    }
    function newChoice(a) {
      if (!a) return;
      let d2;
      d2 = dialog('Pick a picture for the new choice', libraryGrid(key => {
        d2.close();
        const c = JSON.parse(JSON.stringify(a)), s2 = A.size(key, P);
        c.id = uid('t'); c.art = key; c.name = uniqueThingName(A.name(key, P)); c.w = s2.w; c.h = s2.h;
        change(() => { P.things.push(c); });
        v.picks.add(c.id); render();
        toast(c.name + ' is a copy of ' + a.name + '. Change its powers (speed, weight…) to make it play differently.');
      }, true), [], { wide: true });
    }
    // Start with the player and things that play the same way.
    const a0 = P.things.find(t => t.id === v.as);
    P.things.forEach(t => { if (a0 && looksLike(a0, t) && (t.kind || 'sprite') === 'sprite') v.picks.add(t.id); });
    render();
    dlg = dialog('🎭 Character or car select screen', body, [{ label: 'Cancel', cls: 'alt' }, { label: 'Make the screen', cls: 'go', onclick: () => {
      const a = P.things.find(t => t.id === v.as);
      const picks = P.things.filter(t => v.picks.has(t.id));
      if (!a || !picks.length) { alertBox('Pick at least one choice.'); return false; }
      makeSelectScreen(a, picks, v.title || defaultTitle(a), v.go);
    } }], { wide: true });
  }
  function makeSelectScreen(a, picks, title, goId) {
    const W2 = P.width || 800, H2 = P.height || 450, n = picks.length;
    const perRow = Math.min(n, n > 5 ? Math.ceil(n / 2) : n), rows = Math.ceil(n / perRow);
    const cw = Math.min(150, Math.floor((W2 - 40) / perRow) - 14), ch = Math.min(Math.round(cw * 1.25), Math.floor((H2 - 190) / rows) - 12);
    const titleT = { id: uid('t'), name: uniqueThingName(title), kind: 'text', text: title, size: 40, color: '#ffe14a', fixed: true, layer: 3, w: 400, h: 50, powers: [] };
    const goB = { id: uid('t'), name: uniqueThingName('Go button'), kind: 'button', text: '▶ Go!', size: 26, color: '#ffffff', bg: '#1fb86b', style: 'rounded', w: 200, h: 58, sound: 'click', fixed: true, layer: 3, powers: [] };
    const cards = picks.map(t => ({ id: uid('t'), name: uniqueThingName(t.name + ' card'), kind: 'button', style: 'card', text: t.name, size: 18, color: '#ffffff', bg: '#3b2a8a', w: cw, h: ch, pick: t.id, pickAs: a.id, sound: 'select', fixed: true, layer: 3, powers: [] }));
    const items = [{ id: uid('i'), thing: titleT.id, x: Math.round(W2 / 2 - title.length * 11), y: 24 }];
    const gridW = perRow * (cw + 14) - 14, top = Math.max(90, Math.round((H2 - 100 - rows * (ch + 12)) / 2) + 40);
    cards.forEach((c, i) => items.push({ id: uid('i'), thing: c.id, x: Math.round((W2 - gridW) / 2 + (i % perRow) * (cw + 14)), y: top + Math.floor(i / perRow) * (ch + 12) }));
    items.push({ id: uid('i'), thing: goB.id, x: Math.round(W2 / 2 - 100), y: H2 - 76 });
    const L = { id: uid('l'), name: uniqueLevelName(title), bg: '#22184f', w: W2, h: H2, items, menu: true };
    let quiet = 0;
    change(() => {
      // Rules that run when a level starts (or on a timer) should not run on the select screen.
      P.rules.forEach(r => {
        if (r.code != null || !r.when || r.when.some(w => w.type === 'levelIs' || w.type === 'levelIsNot')) return;
        if (r.when.some(w => ['start', 'after', 'every', 'once'].includes(w.type))) { r.when.unshift(W('levelIsNot', { level: L.id })); quiet++; }
      });
      // Names must be unique among themselves too.
      [titleT, goB, ...cards].forEach(t => { P.things.push(t); });
      P.levels.unshift(L);
      P.rules.push({ id: uid('r'), note: 'Character select', when: [W('clicked', { a: goB.id })], do: [D('goLevel', { level: goId || (P.levels[1] && P.levels[1].id) })] });
      lvl = 0; sel = { item: null, thing: null };
    });
    setTab('level');
    toast('Made "' + L.name + '" as the first level.' + (quiet ? ' ' + quiet + (quiet > 1 ? ' rules now skip' : ' rule now skips') + ' this screen ("The level is not ' + L.name + '").' : '') + ' Press ▶ Play to try it.');
  }
  function recipesDialog() {
    let dlg;
    const body = h('div', null,
      h('h3', { style: { marginTop: 0 } }, '🪄 Quick changes'),
      h('p', { class: 'hint' }, 'One click changes your game. Undo takes it back.'),
      h('div', { class: 'pick-list quick' }, QUICK.map(q => h('button', { class: 'pick', onclick: () => { dlg.close(); q.run(); } },
        h('span', { style: { fontSize: '1.3rem' } }, q.icon), h('span', null, h('b', null, q.name), h('small', null, q.desc))))),
      h('h3', null, '✨ Recipes'),
      h('p', { class: 'hint' }, 'Pick a recipe and it writes the rules for you. Then open them up and change anything you like.'),
      h('div', { class: 'pick-list' }, RECIPES.map(rc => h('button', { class: 'pick', onclick: () => { dlg.close(); if (rc.custom) rc.custom(); else recipeForm(rc); } },
        h('span', { style: { fontSize: '1.3rem' } }, rc.icon), h('span', null, h('b', null, rc.name), h('small', null, rc.desc))))));
    dlg = dialog('✨ Quick changes and recipes', body, [], { wide: true });
  }
  function recipeForm(rc) {
    const v = {}, body = h('div', null, h('p', null, rc.desc));
    let missing = false;
    rc.needs.forEach(([k, label, type, guess, start]) => {
      if (type === 'thing') {
        if (!P.things.length) { missing = true; return; }
        const g2 = P.things.find(t => guess.test(t.name + ' ' + (t.art || ''))) || P.things[0];
        v[k] = g2.id;
        body.append(h('label', { class: 'field' }, h('span', null, label), thingSelect(v[k], x => { v[k] = x; })));
      } else {
        const ex = P.counters.find(c => c.name.toLowerCase() === String(guess).toLowerCase());
        v[k] = ex ? ex.name : guess; v[k + '$start'] = start;
        body.append(h('label', { class: 'field' }, h('span', null, label + ' (made for you if it is new)'), h('input', { type: 'text', value: v[k], oninput: e => { v[k] = cleanName(e.target.value); } })));
      }
    });
    if (missing) { alertBox('This recipe needs some things first. Make them with ＋ New thing.'); return; }
    dialog(rc.icon + ' ' + rc.name, body, [{ label: 'Cancel', cls: 'alt' }, { label: 'Add the rules', cls: 'go', onclick: () => {
      change(() => {
        rc.needs.filter(n2 => n2[2] === 'counter').forEach(([k, , , def, startN]) => {
          const name = v[k] || def;
          if (!P.counters.some(c => c.name === name)) P.counters.push({ name, start: startN != null ? startN : (/lives/i.test(name) ? 3 : 0), show: true });
          v[k] = name;
        });
        rc.rules(v).forEach(r => P.rules.push(Object.assign({ id: uid('r'), note: rc.name }, r)));
      });
      setTab('rules'); toast('Added: ' + rc.name);
    } }], { narrow: true });
  }

  // ---------- quick changes ----------
  // One-click changes for the things students ask for most ("make the enemy faster", "add a power-up").
  const MOVERS = ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'mover', 'patrol', 'moving', 'bounce', 'wander', 'orbit', 'hop', 'zigzag', 'chase', 'flee', 'follow', 'homing', 'aiRacer'];
  const PLAYER_POWERS = ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'mouse', 'fighter', 'fps3d'];
  const isPlayerT = t => (t.powers || []).some(p => PLAYER_POWERS.includes(p.type));
  const mainPlayer = () => P.things.find(isPlayerT) || null;
  const QUICK = [
    { icon: '🏃', name: 'Faster or slower', desc: 'Make an enemy, the player or anything that moves faster or slower.', run: () => {
      const movers = P.things.filter(t => (t.powers || []).some(p => MOVERS.includes(p.type) && p.speed != null));
      if (!movers.length) { alertBox('Nothing in this game moves by itself yet. Give a thing a power like Patrol back and forth or Chase first.'); return; }
      let pick = (movers.find(t => !isPlayerT(t)) || movers[0]).id, d;
      const go = k => { const t = thingById(pick); d.close(); change(() => { t.powers.forEach(p => { if (MOVERS.includes(p.type) && p.speed != null) p.speed = Math.max(5, Math.round(Number(p.speed) * k)); }); }); toast(t.name + ' is now ' + (k > 1 ? 'faster' : 'slower') + '. Press ▶ Play to try it.'); };
      d = dialog('🏃 Faster or slower', h('div', null, h('label', { class: 'field' }, h('span', null, 'Which thing?'),
        h('select', { onchange: e => { pick = e.target.value; } }, movers.map(t => h('option', { value: t.id, selected: t.id === pick }, t.name))))),
      [{ label: '🐢 Slower', cls: 'alt', onclick: () => go(0.67), keep: true }, { label: '🐇 Faster', cls: 'go', onclick: () => go(1.5), keep: true }], { narrow: true });
    } },
    { icon: '🦘', name: 'Jump higher', desc: 'The player jumps higher, or can jump again in the air.', run: () => {
      const ps = P.things.filter(t => (t.powers || []).some(p => p.type === 'platformer'));
      if (!ps.length) { alertBox('This game has no jumping player (the power Player: run and jump).'); return; }
      let pick = ps[0].id, d;
      const go = how => { const t = thingById(pick), p = t.powers.find(x => x.type === 'platformer'); d.close(); change(() => { if (how === 'double') p.extraJumps = Math.max(1, Number(p.extraJumps) || 0); else p.jump = Math.round((Number(p.jump) || 560) * 1.2); }); toast(how === 'double' ? t.name + ' can now jump again in the air.' : t.name + ' jumps higher now.'); };
      d = dialog('🦘 Jump higher', h('div', null, ps.length > 1 ? h('label', { class: 'field' }, h('span', null, 'Which player?'), h('select', { onchange: e => { pick = e.target.value; } }, ps.map(t => h('option', { value: t.id }, t.name)))) : h('p', null, 'For ' + ps[0].name + '.')),
        [{ label: '⬆ Jump higher', cls: 'go', onclick: () => go('high'), keep: true }, { label: '✌ Double jump', cls: 'go', onclick: () => go('double'), keep: true }], { narrow: true });
    } },
    { icon: '❤️', name: 'More lives', desc: 'Start with 2 more lives (for games with a Lives counter).', run: () => {
      const c = P.counters.find(x => /live|heart/i.test(x.name));
      if (!c) { alertBox('This game has no Lives counter. Use the recipe 💔 Enemies take a life to add lives.'); return; }
      change(() => { c.start = (Number(c.start) || 0) + 2; });
      toast(c.name + ' now starts at ' + c.start + '.');
    } },
    { icon: '⭐', name: 'Add a power-up', desc: 'A star that makes the player super fast for a few seconds. Puts 3 in this level.', run: () => {
      const pl = mainPlayer();
      if (!pl) { alertBox('Make a player first (a thing with a power like Player: run and jump).'); return; }
      const L = level(), it = L.items.find(i => i.thing === pl.id);
      change(() => {
        const t = { id: uid('t'), name: uniqueThingName('Power Star'), kind: 'sprite', art: 'star', w: 36, h: 36, tile: false, layer: 1, powers: [Object.assign(C.newPower(C.POWER_BY.speedPad), { who: pl.id, times: 1.8, sec: 4, used: true })] };
        P.things.push(t);
        const x0 = it ? it.x + 160 : 200, y0 = it ? it.y : 200;
        for (let k = 0; k < 3; k++) L.items.push({ id: uid('i'), thing: t.id, x: Math.min(L.w - 40, x0 + k * 140), y: Math.max(0, y0 - 40), w: t.w, h: t.h });
        sel = { item: null, thing: t.id };
      });
      toast('Added 3 Power Stars to ' + L.name + '. Move them where you like, then press ▶ Play.');
    } },
    { icon: '👾', name: 'Enemies keep coming', desc: 'A new enemy appears every few seconds.', run: () => {
      const pl = mainPlayer();
      const foes = P.things.filter(t => t !== pl && (t.powers || []).some(p => ['hurts', 'chase', 'patrol', 'wander', 'mover', 'bounce', 'hop', 'zigzag', 'stomp'].includes(p.type)));
      if (!foes.length) { alertBox('This game has no enemies yet. Give a thing the power Hurts or Chase first.'); return; }
      let pick = foes[0].id, sec = 3, d;
      d = dialog('👾 Enemies keep coming', h('div', null,
        h('label', { class: 'field' }, h('span', null, 'Which enemy?'), h('select', { onchange: e => { pick = e.target.value; } }, foes.map(t => h('option', { value: t.id }, t.name)))),
        h('label', { class: 'field' }, h('span', null, 'Every how many seconds?'), h('input', { type: 'number', value: sec, min: 0.5, step: 0.5, oninput: e => { sec = Math.max(0.5, Number(e.target.value) || 3); } }))),
      [{ label: 'Cancel', cls: 'alt' }, { label: 'Add it', cls: 'go', onclick: () => {
        const t = thingById(pick), top = P.things.some(x => (x.powers || []).some(p => p.type === 'platformer'));
        change(() => { P.rules.push({ id: uid('r'), note: 'More ' + t.name, when: [{ type: 'every', sec }], do: [{ type: 'createEdge', a: t.id, edge: top ? 'top' : 'anywhere' }] }); });
        toast('A new ' + t.name + ' appears every ' + sec + ' seconds (see the Rules tab).');
      } }], { narrow: true });
    } },
    { icon: '🛡️', name: 'Player has health', desc: 'The player can take 3 hits before losing, with a health bar.', run: () => {
      const pl = mainPlayer();
      if (!pl) { alertBox('Make a player first (a thing with a power like Player: run and jump).'); return; }
      if ((pl.powers || []).some(p => p.type === 'health')) { alertBox(pl.name + ' already has health. Change it in its Has health power.'); return; }
      change(() => { pl.powers.push(Object.assign(C.newPower(C.POWER_BY.health), { max: 3 })); sel = { item: null, thing: pl.id }; });
      toast(pl.name + ' now has 3 health. Things with Hurts take some away.');
    } },
  ];

  // ---------- lessons ----------
  // Short guided lessons, MakeCode-style: one step at a time, each step checks itself, a badge at the end.
  const said = r => r.do.find(s => s.type === 'say');
  const thingNamed = re => P.things.find(t => re.test(t.name));
  const LESSONS = [
    { id: 'first-rule', icon: '👋', name: 'Your first rule', badge: '👋 First rule', tpl: 'platformer', desc: 'Make the player say hi when you press H.', steps: [
      { text: 'Open the ⚡ Rules tab at the top.', show: '.tab[data-tab="rules"]', check: () => tab === 'rules' },
      { text: 'Click ＋ New rule.', show: () => byText('#paneRules button', '＋ New rule'), check: L => P.rules.length > L.base.rules },
      { text: 'In your new rule, click ＋ When… and type key. Pick "The Space key is pressed".', show: () => lastIn('.rule-col.when .add-step'), check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'keyPressed')) && P.rules.length },
      { text: 'Click the blue word Space, then press H on your keyboard.', show: () => lastIn('.rule-col.when .blank.b-key'), check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'keyPressed' && s.key === 'H')) },
      { text: 'In the same rule, click ＋ Do… and type says. Pick "… says … for … seconds".', show: () => lastIn('.rule-col.do .add-step'), check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'keyPressed' && s.key === 'H') && said(r)) },
      { text: 'Click the orange words in quotes and type what the player says, like Hi!', show: () => lastIn('.rule-col.do .blank.b-text'), check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'keyPressed' && s.key === 'H') && said(r) && said(r).text && said(r).text !== (C.DO_BY.say.params.find(p => p.k === 'text') || {}).def) },
      { text: 'Press ▶ Play, then press H. Watch your rule light up on the right!', show: '#btnPlay', check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'keyPressed' && s.key === 'H') && liveSeen.has(r.id)) },
    ] },
    { id: 'tweak', icon: '⚡', name: 'Change how things move', badge: '⚡ Tweaker', tpl: 'platformer', desc: 'Make the slime faster and the player jump higher.', steps: [
      { text: 'Click the Slime in the Things list on the left.', show: () => byText('#things .thing-tile', 'Slime'), check: () => { const t = thingById(sel.thing); return !!t && /slime/i.test(t.name); } },
      { text: 'On the right, find the power Patrol back and forth. Change its Speed to 150 or more.', show: '#props', check: () => { const t = thingNamed(/slime/i); return !!t && t.powers.some(p => p.type === 'patrol' && Number(p.speed) >= 150); } },
      { text: 'Now click the Player and change its Jump power to 700 or more.', show: () => byText('#things .thing-tile', 'Player'), check: () => { const t = thingNamed(/^player/i); return !!t && t.powers.some(p => p.type === 'platformer' && Number(p.jump) >= 700); } },
      { text: 'Press ▶ Play and try it. Too hard? Change the numbers and play again!', show: '#btnPlay', check: L => plays > L.plays },
    ] },
    { id: 'powerup', icon: '⭐', name: 'Make a power-up', badge: '⭐ Power-up maker', tpl: 'platformer', desc: 'A star that makes the player super fast.', steps: [
      { text: 'Click ＋ New thing (left) and pick a star, or any picture you like.', show: '#addThing', check: L => P.things.some(t => !L.base.things.includes(t.id)) },
      { text: 'With your new thing picked, click ＋ Give it a power and pick ⚡ Speed boost.', show: () => byText('#props button', '＋ Give it a power'), check: L => P.things.some(t => !L.base.things.includes(t.id) && t.powers && t.powers.some(p => p.type === 'speedPad')) },
      { text: 'In Speed boost, set "Who it speeds up" to Player and tick "Disappears after one use".', show: '#props', check: L => P.things.some(t => !L.base.things.includes(t.id) && t.powers && t.powers.some(p => p.type === 'speedPad' && p.used && thingById(p.who))) },
      { text: 'Drag your power-up from the Things list into the level. Put in 2 or more.', show: '#stage', check: L => P.levels.some(l => l.items.filter(i => !L.base.things.includes(i.thing)).length >= 2) },
      { text: 'Press ▶ Play and grab one!', show: '#btnPlay', check: L => plays > L.plays },
    ] },
    { id: 'clock', icon: '⏱️', name: 'Beat the clock', badge: '⏱️ Timekeeper', tpl: 'maze', desc: 'Add a timer that counts down. At 0, game over.', steps: [
      { text: 'Click ＋ next to Counters (left) and make a counter called Time.', show: '#addCounter', check: () => P.counters.some(c => /time/i.test(c.name)) },
      { text: 'Set Time to start at 30 (the number box next to its name).', show: '#counters', check: () => P.counters.some(c => /time/i.test(c.name) && Number(c.start) >= 10) },
      { text: 'Click ⏱ next to Time until it shows ⏬. Now it counts down 1 every second.', show: '#counters', check: () => P.counters.some(c => /time/i.test(c.name) && c.tick < 0) },
      { text: 'Make a rule: WHEN Time is at most 0 (search counter), DO Game over (search game over).', show: '.tab[data-tab="rules"]', check: () => P.rules.some(r => r.when && r.when.some(s => s.type === 'check' && /time/i.test(s.counter || '') && Number(s.n) <= 0 && ['≤', '<', '='].includes(s.op)) && r.do.some(s => s.type === 'gameOver')) },
      { text: 'Press ▶ Play. Can you get every gem before the time runs out?', show: '#btnPlay', check: L => plays > L.plays },
    ] },
    { id: 'artist', icon: '🎨', name: 'Draw your hero', badge: '🎨 Artist', tpl: 'platformer', desc: 'Change how the player looks in the Art Studio.', steps: [
      { text: 'Click the Player in the Things list.', show: () => byText('#things .thing-tile', 'Player'), check: () => { const t = thingById(sel.thing); return !!t && /^player/i.test(t.name); } },
      { text: 'On the right, click 🖌️ Edit in Art Studio.', show: () => byText('#props button', 'Edit in Art Studio'), check: () => tab === 'art' },
      { text: 'Draw on your hero: change the colours, add a hat, anything! Then press Save.', show: '#paneArt', check: () => { const t = thingNamed(/^player/i); return !!t && String(t.art || '').startsWith('c:'); } },
      { text: 'Go back to the 🎨 Level tab and press ▶ Play to see your hero.', show: '#btnPlay', check: L => plays > L.plays },
    ] },
  ];
  let plays = 0, lesson = null;
  const liveSeen = new Set();
  const badgeKey = () => 'mmgs.badges.' + ((ACC.me && (ACC.me.key || ACC.me.name)) || 'local');
  function myBadges() { try { return JSON.parse(localStorage.getItem(badgeKey()) || '[]'); } catch (e) { return []; } }
  function byText(sel2, text) { return [...document.querySelectorAll(sel2)].find(e => e.textContent.includes(text)) || null; }
  function lastIn(sel2) { const all = document.querySelectorAll(sel2); return all[all.length - 1] || null; }
  function lessonsDialog() {
    const got = myBadges();
    let dlg;
    const body = h('div', null,
      h('p', null, 'Short lessons that show you how, one step at a time. Each lesson makes its own copy of a starter game, so your games are safe. Finish one to earn a badge!'),
      h('div', { class: 'pick-list lessons' }, LESSONS.map(ls => h('button', { class: 'pick' + (got.includes(ls.id) ? ' done' : ''), onclick: () => { dlg.close(); startLesson(ls); } },
        h('span', { style: { fontSize: '1.4rem' } }, ls.icon), h('span', null, h('b', null, ls.name), h('small', null, ls.desc + ' (' + ls.steps.length + ' steps)'), got.includes(ls.id) ? h('small', { class: 'got' }, '✓ Done: ' + ls.badge) : null)))),
      h('h3', null, '🏅 My badges'),
      got.length ? h('div', { class: 'badges' }, LESSONS.filter(ls => got.includes(ls.id)).map(ls => h('span', { class: 'badge' }, ls.badge))) : h('p', { class: 'hint' }, 'No badges yet. Pick a lesson above!'));
    dlg = dialog('🎓 Lessons', body, [], { wide: true });
  }
  function startLesson(ls) {
    const tp = T.LIST.find(t => t.key === ls.tpl) || T.LIST[0];
    const g = tp.make(); g.title = 'Lesson: ' + ls.name;
    if (P) saveNow();
    const begin = () => {
      lesson = { def: ls, step: 0, gameId: P.id, plays, base: { rules: P.rules.length, things: P.things.map(t => t.id) } };
      liveSeen.clear(); saveLesson(); setTab('level'); renderLesson();
    };
    if (ACC.signedIn()) newCloudGame(g).then(() => { if (P && P.title === g.title) begin(); }); else { openGame(g); begin(); }
  }
  function saveLesson() {
    try { if (lesson) localStorage.setItem('mmgs.lesson', JSON.stringify({ id: lesson.def.id, step: lesson.step, gameId: lesson.gameId, base: lesson.base })); else localStorage.removeItem('mmgs.lesson'); } catch (e) { /* ignore */ }
  }
  // Pick a lesson back up after a reload, if its game is the one open.
  function resumeLesson() {
    if (lesson && P && lesson.gameId === P.id) { renderLesson(); return; }
    if (lesson && P && lesson.gameId !== P.id) { hideLesson(); return; }
    let s = null; try { s = JSON.parse(localStorage.getItem('mmgs.lesson') || 'null'); } catch (e) { /* ignore */ }
    const def = s && LESSONS.find(l => l.id === s.id);
    if (def && P && s.gameId === P.id) { lesson = { def, step: s.step || 0, gameId: s.gameId, plays, base: s.base }; renderLesson(); }
  }
  function hideLesson() { const el = document.getElementById('lessonCard'); if (el) el.remove(); $('#props').style.paddingTop = ''; }
  // The lesson card sits at the top of the right-hand panel (it pushes that panel down), or
  // floats at the bottom left when that panel is hidden (Art Studio, small screens).
  function placeLesson() {
    const card = document.getElementById('lessonCard'), pr = $('#props');
    if (!card) return;
    const r = pr.getBoundingClientRect();
    if (r.width > 200 && r.height > 200 && tab !== 'art') {
      Object.assign(card.style, { left: (r.left + 8) + 'px', top: (r.top + 8) + 'px', width: (r.width - 16) + 'px', bottom: 'auto' });
      pr.style.paddingTop = (card.offsetHeight + 16) + 'px';
    } else {
      Object.assign(card.style, { left: '', top: '', width: '', bottom: '' });
      pr.style.paddingTop = '';
    }
  }
  function lessonTick() {
    if (!lesson || !P || lesson.gameId !== P.id) return;
    let moved = false;
    while (lesson.step < lesson.def.steps.length && lesson.def.steps[lesson.step].check(lesson)) { lesson.step++; lesson.plays = plays; moved = true; }
    if (moved) { saveLesson(); renderLesson(true); }
  }
  function renderLesson(advanced) {
    hideLesson();
    if (!lesson) return;
    const ls = lesson.def, n = ls.steps.length, done = lesson.step >= n;
    const quit = () => { lesson = null; saveLesson(); hideLesson(); };
    const card = h('div', { class: 'lesson-card' + (done ? ' finished' : '') + (advanced ? ' bump' : ''), id: 'lessonCard', role: 'status' },
      h('div', { class: 'lc-head' }, h('b', null, ls.icon + ' ' + ls.name), h('span', { class: 'dots' }, ls.steps.map((s, i) => h('i', { class: i < lesson.step ? 'on' : i === lesson.step ? 'now' : '' }))),
        h('button', { class: 'icon-btn', title: 'Make it small', onclick: () => { card.classList.toggle('mini'); placeLesson(); } }, '–'),
        h('button', { class: 'icon-btn', title: 'Stop the lesson', onclick: () => confirmBox('Stop this lesson? Your game stays as it is.', 'Stop', quit) }, '✕')));
    if (done) {
      const got = myBadges();
      if (!got.includes(ls.id)) { got.push(ls.id); try { localStorage.setItem(badgeKey(), JSON.stringify(got)); } catch (e) { /* ignore */ } }
      card.append(h('div', { class: 'lc-body' }, h('div', { class: 'big-badge' }, ls.badge), h('p', null, 'You did it! You earned the badge ' + ls.badge + '. Keep changing this game, or try another lesson.')),
        h('div', { class: 'row' }, h('button', { class: 'btn sm go', onclick: () => { quit(); lessonsDialog(); } }, '🎓 More lessons'), h('button', { class: 'btn sm alt', onclick: quit }, 'Close')));
    } else {
      const st = ls.steps[lesson.step];
      card.append(h('div', { class: 'lc-body' }, h('small', null, 'Step ' + (lesson.step + 1) + ' of ' + n), h('p', null, st.text)),
        h('div', { class: 'row' }, h('button', { class: 'btn sm alt', onclick: () => showMe(st) }, '👀 Show me'),
          lesson.step > 0 ? h('button', { class: 'btn sm ghost', onclick: () => { lesson.step--; saveLesson(); renderLesson(); } }, '← Back') : null,
          h('button', { class: 'btn sm ghost', title: 'Skip this step', onclick: () => { lesson.step++; lesson.plays = plays; saveLesson(); renderLesson(); } }, 'Skip →')));
    }
    document.body.append(card);
    placeLesson();
  }
  function showMe(st) {
    const el = typeof st.show === 'function' ? st.show() : st.show && document.querySelector(st.show);
    if (!el) { toast('Look for it on the screen, or press Skip.'); return; }
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    el.classList.remove('lesson-hi'); void el.offsetWidth; el.classList.add('lesson-hi');
    setTimeout(() => el.classList.remove('lesson-hi'), 3200);
  }

  // A starter game: try it first, then name it.
  function starterDialog(tp, make) {
    const input = h('input', { type: 'text', maxlength: 40, placeholder: tp.name, style: { width: '100%' } });
    const body = h('div', { class: 'starter' },
      h('div', { class: 'starter-head' }, h('span', { class: 'ic' }, tp.icon), h('div', null, h('b', null, tp.name), h('p', { class: 'hint' }, tp.desc))),
      h('button', { class: 'btn alt', type: 'button', onclick: () => play(null, tp.make()) }, '▶ Try it first'),
      h('label', { class: 'field' }, h('span', null, 'Name your game (you can change it later)'), input));
    const d = dialog('New game: ' + tp.name, body, [{ label: 'Cancel', cls: 'alt' }, { label: 'Make my game', cls: 'go', onclick: () => make(input.value) }], { narrow: true });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { d.close(); make(input.value); } });
    setTimeout(() => input.focus(), 30);
  }

  // ---------- dialogs ----------
  const openDialogs = [];
  function dialog(title, body, buttons, opts) {
    opts = opts || {};
    const back = h('div', { class: 'modal-back' });
    const foot = buttons && buttons.length ? h('footer', null) : null;
    const box = h('div', { class: 'modal' + (opts.wide ? ' wide' : '') + (opts.narrow ? ' narrow' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', null, h('h2', null, title), opts.noClose ? null : h('button', { class: 'icon-btn', title: 'Close', onclick: () => api.close() }, '✕')),
      h('div', { class: 'body' }, body), foot);
    const api = {
      el: box,
      close() { back.remove(); const k = openDialogs.indexOf(api); if (k >= 0) openDialogs.splice(k, 1); if (opts.onClose) opts.onClose(); },
      noClose: !!opts.noClose,
    };
    (buttons || []).forEach(b => foot.append(h('button', { class: 'btn ' + (b.cls || ''), onclick: () => { if (b.onclick && b.onclick() === false) return; api.close(); } }, b.label)));
    back.addEventListener('pointerdown', e => { if (e.target === back && !opts.noClose) api.close(); });
    back.append(box); $('#modals').append(back);
    openDialogs.push(api);
    setTimeout(() => { const f = box.querySelector('.body input, .body select, .body textarea, footer .btn.go'); if (f && !box.contains(document.activeElement)) f.focus(); }, 30);
    return api;
  }
  function alertBox(text) { dialog('Hmm…', h('p', null, text), [{ label: 'OK', cls: 'go' }], { narrow: true }); }
  function confirmBox(text, yes, fn) { dialog('Are you sure?', h('p', null, text), [{ label: 'Cancel', cls: 'alt' }, { label: yes || 'Yes', cls: 'bad', onclick: fn }], { narrow: true }); }
  function ask(title, label, value, fn) {
    const input = h('input', { type: 'text', value, style: { width: '100%' }, maxlength: 40 });
    const d = dialog(title, h('label', { class: 'field' }, h('span', null, label), input), [{ label: 'Cancel', cls: 'alt' }, { label: 'OK', cls: 'go', onclick: () => fn(input.value) }], { narrow: true });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { fn(input.value); d.close(); } });
  }

  // Powers
  function guessPlayer(t) { return P.things.find(x => x !== t && (x.powers || []).some(q => ['platformer', 'topdown', 'runner', 'flap', 'spaceship', 'car', 'grid', 'mouse'].includes(q.type))) || null; }
  function fillPowerTargets(t, p, def) {
    const player = guessPlayer(t);
    def.settings.forEach(s2 => {
      if (s2.t === 'thing' && !p[s2.k]) {
        if (s2.k === 'shot') { const shot = P.things.find(x => x !== t && /laser|fire|shot|bullet|ball|arrow/i.test(x.name + ' ' + x.art)); p.shot = shot ? shot.id : null; }
        else if (s2.k === 'what') p.what = null;
        else if (s2.k === 'to') { const to = P.things.find(x => x !== t && x.art === t.art); p.to = to ? to.id : t.id; }
        else if (s2.k === 'by') { const shot = P.things.find(x => x !== t && /laser|fire|shot|bullet|ball|arrow/i.test(x.name + ' ' + x.art)); p.by = shot ? shot.id : null; }
        else if (s2.k === 'target' && def.type === 'orbit') p.target = null;
        else if (s2.k === 'target' && def.type === 'aim') p.target = null;
        else if (['item1', 'item2', 'item3', 'hits', 'item', 'm1', 'm2', 'm3'].includes(s2.k)) p[s2.k] = null;
        else if (s2.k === 'special') { const shot = P.things.find(x => x !== t && /laser|fire|shot|bullet|ball|arrow/i.test(x.name + ' ' + x.art)); p.special = shot ? shot.id : null; }
        else p[s2.k] = player ? player.id : null;
      }
      if (s2.t === 'counter' && p[s2.k] === undefined) {
        const want = def.type === 'xp' ? { counter: /xp/i, level: /level/i }[s2.k] : { collect: /score|coin|gem|point/i, stomp: /score|point/i, breakable: /score|point/i, hurts: /lives|life/i, door: /key/i, shop: /coin|gold|money|score/i, battle: /xp/i, attack: /xp|score/i }[def.type];
        const c = want && P.counters.find(c2 => want.test(c2.name));
        p[s2.k] = c ? c.name : '';
      }
    });
  }
  function powerPicker(t) {
    let dlg;
    const has = type => (t.powers || []).some(p => p.type === type);
    const search = h('input', { type: 'search', placeholder: '🔎 Search powers (like jump, enemy, coin)…', style: { width: '100%', marginBottom: '10px' } });
    const list = h('div', null);
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      list.innerHTML = '';
      C.POWER_CATS.forEach(cat => {
        const defs = C.POWERS.filter(d => d.cat === cat && (!q || (d.name + ' ' + d.desc).toLowerCase().includes(q)));
        if (!defs.length) return;
        list.append(h('div', { class: 'pick-group' }, h('h3', null, cat), h('div', { class: 'pick-list' }, defs.map(d => h('button', { class: 'pick', disabled: has(d.type), onclick: () => {
          dlg.close();
          change(() => {
            const p = C.newPower(d);
            fillPowerTargets(t, p, d);
            t.powers = t.powers || []; t.powers.push(p);
          });
        } }, h('span', { style: { fontSize: '1.3rem' } }, d.icon), h('span', null, h('b', null, d.name), h('small', null, d.desc)))))));
      });
      if (!list.children.length) list.append(h('p', { class: 'hint' }, 'No power matches that. Try another word.'));
    };
    search.addEventListener('input', draw);
    draw();
    dlg = dialog('Give ' + t.name + ' a power', h('div', null, search, list), [], { wide: true });
  }

  // One-click roles: the powers a thing usually needs for a job in a game.
  const ROLES = [
    { id: 'player', icon: '🏃', name: 'Player (run and jump)', powers: [['platformer'], ['camera'], ['stay', { bottom: false }]] },
    { id: 'walker', icon: '🧭', name: 'Player (walk around)', powers: [['topdown'], ['camera'], ['stay']] },
    { id: 'coin', icon: '🪙', name: 'Something to collect', powers: [['collect'], ['float']], counter: 'Score' },
    { id: 'enemy', icon: '👾', name: 'Enemy that walks', powers: [['patrol'], ['hurts'], ['stomp']] },
    { id: 'chaser', icon: '👻', name: 'Enemy that chases', powers: [['chase'], ['hurts']] },
    { id: 'wall', icon: '🧱', name: 'Ground or wall', powers: [['solid']], tile: true },
    { id: 'goal', icon: '🏁', name: 'Goal (next level)', powers: [['goal']] },
    { id: 'danger', icon: '🔥', name: 'Danger (spikes, lava)', powers: [['hurts']] },
    { id: 'key', icon: '🗝️', name: 'Key (opens locked doors)', powers: [['collect', { counter: 'Keys', sound: 'powerup' }], ['float']], counter: 'Keys' },
    { id: 'door', icon: '🚪', name: 'Locked door (needs a key)', powers: [['door', { counter: 'Keys' }]], counter: 'Keys' },
    { id: 'pet', icon: '🐶', name: 'Pet that follows the player', powers: [['follow'], ['float']] },
    { id: 'lift', icon: '🌬️', name: 'Air lift (wind blowing up)', powers: [['wind']] },
  ];
  function applyRole(t, role) {
    change(() => {
      if (role.counter && !P.counters.some(c => c.name === role.counter)) P.counters.push({ name: role.counter, start: 0, show: true });
      if ((role.id === 'enemy' || role.id === 'chaser' || role.id === 'danger') && !P.counters.length) P.counters.push({ name: 'Lives', start: 3, show: true });
      t.powers = t.powers || [];
      role.powers.forEach(([type, extra]) => {
        if (t.powers.some(p => p.type === type)) return;
        const def = C.POWER_BY[type], p = Object.assign(C.newPower(def), extra || {});
        fillPowerTargets(t, p, def);
        if (type === 'hurts' && !p.counter) { const c = P.counters.find(c2 => /lives|life/i.test(c2.name)); p.counter = c ? c.name : ''; }
        t.powers.push(p);
      });
      if (role.tile && t.kind === 'sprite' && !(t.art || '').startsWith('shape:')) { t.tile = true; t.layer = 0; }
    });
    toast(t.name + ' is now: ' + role.name + '. Look at its powers to change how it works.');
  }

  // New thing
  function newThing() {
    let dlg;
    const body = h('div', null);
    const tabsRow = h('div', { class: 'tabs-small' });
    const content = h('div', null);
    const tabsList = [['lib', '🖼️ Picture library'], ['mine', '🎨 My pictures'], ['draw', '✏️ Draw my own'], ['upload', '📷 Bring in my own picture'], ['words', '🔤 Words'], ['ui', '🔘 Buttons and menus'], ['shape', '🟦 Colour shape']];
    let cur = 'lib';
    const show = k => {
      cur = k; tabsRow.innerHTML = '';
      tabsList.forEach(([kk, label]) => tabsRow.append(h('button', { class: kk === cur ? 'on' : '', onclick: () => show(kk) }, label)));
      content.innerHTML = '';
      if (k === 'lib') content.append(libraryGrid(key => { dlg.close(); makeSpriteThing(key); }, false));
      if (k === 'mine') {
        const ids = Object.keys(P.art || {});
        content.append(ids.length ? h('div', { class: 'art-grid' }, ids.map(id => h('button', { class: 'art-card', onclick: () => { dlg.close(); makeSpriteThing('c:' + id); } }, artThumb('c:' + id, 56), P.art[id].name || 'My picture')))
          : h('p', { class: 'hint' }, 'No pictures of your own yet. Draw one or bring one in.'));
      }
      if (k === 'draw') { dlg.close(); setTab('art'); ART.newDrawing({ newThing: true }); }
      if (k === 'upload') { dlg.close(); pickFiles(files => { setTab('art'); ART.importFiles(files, { newThing: true }); }, true); }
      if (k === 'words') {
        const text = h('input', { type: 'text', value: 'Hello!', style: { width: '100%' } });
        content.append(h('label', { class: 'field' }, h('span', null, 'Words to show (write {Score} to show a counter)'), text),
          h('button', { class: 'btn go', onclick: () => { dlg.close(); const t = { id: uid('t'), name: uniqueThingName('Words'), kind: 'text', text: text.value || 'Hello!', size: 28, color: '#ffffff', layer: 2, w: 100, h: 36, powers: [] }; change(() => { P.things.push(t); sel = { item: null, thing: t.id }; }); placeInView(t); } }, 'Make it'));
      }
      if (k === 'ui') {
        const make = t => { dlg.close(); t = Object.assign({ id: uid('t'), fixed: true, layer: 3, powers: [] }, t); t.name = uniqueThingName(t.name); change(() => { P.things.push(t); sel = { item: null, thing: t.id }; }); placeInView(t); };
        const card = (t, title, about) => h('button', { class: 'art-card', style: { width: '190px', padding: '10px' }, onclick: () => make(t) }, uiThumb(t), h('b', null, title), h('small', { class: 'hint', style: { display: 'block', fontWeight: 400 } }, about));
        content.append(h('p', { class: 'hint' }, 'Buttons, sliders and switches stay in place on the screen. Use the WHEN step "… is clicked" to make a button do something.'),
          h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '10px' } },
            card({ kind: 'button', name: 'Play button', text: '▶ Play', size: 24, color: '#ffffff', bg: '#1fb86b', style: 'rounded', w: 200, h: 58, sound: 'click' }, '▶ Button', 'Click it to start the game, open a menu, buy something…'),
            card({ kind: 'button', name: 'Menu button', text: 'Settings', size: 22, color: '#ffffff', bg: '#6a2fd6', style: 'pill', w: 200, h: 52, sound: 'click' }, '💊 Round button', 'A pill-shaped button.'),
            card({ kind: 'button', name: 'Pause button', text: '⏸', size: 26, color: '#ffffff', bg: '#2b2350', style: 'rounded', w: 56, h: 52, sound: 'click' }, '⏸ Small button', 'For a pause or close button in a corner.'),
            card({ kind: 'slider', name: 'Music slider', counter: '@music', min: 0, max: 100, step: 1, bg: '#1de9c8', w: 240, h: 34 }, '🎚️ Slider', 'Drag it to change a number: the music or sound volume, or any counter.'),
            card({ kind: 'switch', name: 'Sound switch', counter: '@sound', bg: '#1de9c8', w: 96, h: 42 }, '🔛 On/off switch', 'Click it to turn something on or off: sounds, music, full screen or a counter.'),
            card({ kind: 'button', style: 'card', name: 'Character card', text: 'Knight\n★★★', art: 'knight', size: 18, color: '#ffffff', bg: '#3b2a8a', w: 130, h: 160, sound: 'select' }, '🎭 Character card', 'A big picture card. Set "Clicking it chooses" to make a character or car select.')),
          h('button', { class: 'btn go', style: { marginTop: '12px' }, onclick: () => { dlg.close(); selectScreenDialog(); } }, '🎭 Make a whole character or car select screen…'));
      }
      if (k === 'shape') content.append(h('div', { class: 'art-grid' }, A.SHAPES.map(s => h('button', { class: 'art-card', onclick: () => { dlg.close(); makeSpriteThing(s.key); } }, artThumb(s.key, 56), s.name))));
    };
    body.append(tabsRow, content);
    dlg = dialog('Make a new thing', body, [], { wide: true });
    show('lib');
  }
  function libraryGrid(onPick, includeMine) {
    const box = h('div', null);
    const mine = Object.keys(P.art || {});
    if (includeMine && mine.length) box.append(h('h3', null, 'My pictures'), h('div', { class: 'art-grid' }, mine.map(id => h('button', { class: 'art-card', onclick: () => onPick('c:' + id) }, artThumb('c:' + id, 56), P.art[id].name || 'My picture'))));
    A.CATS.forEach(cat => box.append(h('h3', null, cat), h('div', { class: 'art-grid' }, A.LIB.filter(d => d.cat === cat).map(d => h('button', { class: 'art-card', onclick: () => onPick(d.key) }, artThumb(d.key, 56), d.name)))));
    if (includeMine) box.append(h('h3', null, 'Shapes'), h('div', { class: 'art-grid' }, A.SHAPES.map(s => h('button', { class: 'art-card', onclick: () => onPick(s.key) }, artThumb(s.key, 56), s.name))));
    return box;
  }
  function artPicker(onPick, forThing) {
    let dlg;
    const body = h('div', null, h('div', { class: 'row', style: { marginBottom: '10px' } },
      h('button', { class: 'btn sm alt', onclick: () => { dlg.close(); pickFiles(files => { setTab('art'); ART.importFiles(files, { forThing }); }, false); } }, '📷 Bring in my own picture'),
      h('button', { class: 'btn sm alt', onclick: () => { dlg.close(); setTab('art'); ART.newDrawing({ forThing }); } }, '✏️ Draw a new one')),
      libraryGrid(key => { dlg.close(); onPick(key); }, true));
    dlg = dialog('Pick a picture', body, [], { wide: true });
  }
  const SHAPE_COLOURS = ['#4cc9f0', '#f72585', '#ffb703', '#06d6a0', '#8338ec', '#fb5607'];
  function makeSpriteThing(key, baseName, size) {
    const def = A.byKey[key];
    const s = size || A.size(key, P);
    const t = { id: uid('t'), name: uniqueThingName(baseName || A.name(key, P)), kind: 'sprite', art: key, w: s.w, h: s.h, tile: false, layer: 1, powers: [] };
    if (key.startsWith('shape:')) t.color = SHAPE_COLOURS[P.things.length % SHAPE_COLOURS.length];
    if (def && def.cat === 'Tiles') { t.tile = true; t.w = 48; t.h = 48; t.layer = 0; if (!def.floor && !['spikes', 'lava', 'water', 'rug', 'road', 'finish', 'tallgrass'].includes(key)) t.powers.push(C.newPower(C.POWER_BY.solid)); }
    if (def && def.cat === 'Scenery') t.layer = 0;
    change(() => { P.things.push(t); sel = { item: null, thing: t.id }; });
    if (tab === 'level') placeInView(t);
  }
  // Opens the Art Studio on a thing's picture. Library pictures become the student's own copy.
  function editThingArt(t) {
    setTab('art');
    const key = t.art || '';
    if (key.startsWith('c:') && P.art[key.slice(2)]) ART.openArt(key.slice(2), { forThing: t.id });
    else if (A.byKey[key]) ART.openLibrary(key, { forThing: t.id });
    else ART.newDrawing({ forThing: t.id });
  }
  let pendingFiles = null;
  function pickFiles(cb, multiple) {
    pendingFiles = cb;
    const f = $('#fileImage');
    f.value = ''; f.multiple = !!multiple;
    f.click();
  }
  function toast(text) {
    document.querySelectorAll('.toast').forEach(x => x.remove());
    const t = h('div', { class: 'toast', role: 'status' }, text);
    document.body.append(t);
    setTimeout(() => t.classList.add('out'), 3200);
    setTimeout(() => t.remove(), 3800);
  }


  // ---------- the class server: sign-in, games, Mr. Morris's mailbox ----------
  async function openCloud(id, then) {
    setSaved('Opening…');
    try {
      const r = await ACC.loadGame(id);
      if (P && P.id !== id && !cloud) saveNow();
      closeAllDialogs();
      openGame(r.project, r.meta);
      if (then) then();
    } catch (e) {
      setSaved('', false);
      if (e.signedOut) { renderAccount(); signInDialog(true); return; }
      alertBox('That game could not be opened: ' + e.message);
      if (!P) gamesDialog(true);
    }
  }
  async function newCloudGame(project, assignmentId) {
    setSaved('Making your game…');
    try {
      const r = await ACC.createGame(project, assignmentId);
      project.id = r.id;
      closeAllDialogs();
      openGame(project, { id: r.id, owner: ACC.me.key, owner_name: ACC.me.name, updated_at: r.updated_at, assignment_id: assignmentId || null });
    } catch (e) { alertBox('The game could not be made: ' + e.message); }
  }
  function closeAllDialogs() { openDialogs.slice().forEach(d => d.close()); }
  let meInfo = null, pollTimer = 0;
  async function refreshMe() {
    if (!ACC.signedIn()) return;
    const active = Date.now() - lastInput < 120000 && document.visibilityState === 'visible';
    try { meInfo = await ACC.meInfo(active); } catch (e) { if (e.signedOut) meInfo = null; }
    renderAccount(); renderAnnouncement();
  }
  // Time in the studio: the minute ping says "active" only if the student clicked or typed lately.
  let lastInput = Date.now();
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { lastInput = Date.now(); }, true));

  // ---------- 💡 hint helper (students, when Mr. Morris turns it on) ----------
  // A short plain description of the game, so Claude can explain what to click. It never changes the game.
  function hintGame() {
    if (!P) return '';
    const ctx = C.context(P), lines = [];
    lines.push('Title: ' + (P.title || '') + '. Levels: ' + P.levels.map(l => l.name).join(', ') + '.');
    lines.push('Things:');
    P.things.forEach(t => lines.push('- ' + t.name + ' (' + (t.kind || 'sprite') + (t.group ? ', group ' + t.group : '') + ')' + ((t.powers || []).length ? ': powers ' + t.powers.map(p => (C.POWER_BY[p.type] || { name: p.type }).name).join(', ') : ': no powers')));
    lines.push('Counters: ' + ((P.counters || []).map(c => c.name + ' starts at ' + (c.start || 0)).join(', ') || 'none') + '.');
    lines.push('Rules:');
    (P.rules || []).forEach((r, i) => lines.push((i + 1) + '. ' + (r.off ? '(turned off) ' : '') + (r.code != null ? '[own code]' : C.describe(r, ctx))));
    return lines.join('\n').slice(0, 30000);
  }
  function hintDialog() {
    const hi = meInfo && meInfo.hints;
    if (!hi) return;
    const q = h('textarea', { rows: 3, maxlength: 600, style: { width: '100%' }, placeholder: 'Like: How do I make the coins add to my score?  or  Why does my game end right away?' });
    const out = h('div', { class: 'hint-out' });
    const left = h('p', { class: 'muted' }, hi.limit ? hi.left + ' of ' + hi.limit + ' hints left today.' : '');
    const btn = h('button', { class: 'btn go', onclick: async () => {
      if (q.value.trim().length < 3) { q.focus(); return; }
      btn.disabled = true; out.textContent = '💭 Thinking…';
      let got = null;
      try {
        got = await ACC.stream('/api/hint', { question: q.value.trim(), game: hintGame(), game_id: cloud ? cloud.meta.id : null }, ev => { if (ev.progress) out.textContent = '💭 Thinking' + '.'.repeat(1 + (ev.progress >> 6) % 3); });
      } catch (e) { out.textContent = e.message; btn.disabled = false; return; }
      btn.disabled = false;
      if (got && got.error) { out.textContent = got.error; return; }
      out.textContent = (got && got.answer) || 'No answer. Try asking a different way.';
      if (hi.limit) { hi.left = Math.max(0, hi.left - 1); left.textContent = hi.left + ' of ' + hi.limit + ' hints left today.'; }
    } }, '💡 Get a hint');
    dialog('💡 Ask for a hint', h('div', null,
      h('p', { class: 'muted' }, 'The hint helper tells you what to click so you can do it yourself. It does not change your game.'),
      q, h('div', { class: 'row', style: { margin: '8px 0' } }, btn, h('span', { class: 'grow' }), left), out), [{ label: 'Close', cls: 'alt' }], { wide: false });
    setTimeout(() => q.focus(), 30);
  }
  // When the top bar is too crowded (small screens, the teacher's extra buttons), show icons only.
  function fitTop() {
    const top = document.querySelector('header.top'); if (!top) return;
    const crowded = () => top.scrollWidth > top.clientWidth + 1 || $('#gameTitle').getBoundingClientRect().width < 150;
    top.classList.remove('tight', 'tighter');
    if (crowded()) { top.classList.add('tight'); if (crowded()) top.classList.add('tighter'); }
  }
  window.addEventListener('resize', () => fitTop());
  function renderAccount() {
    const box = $('#account'); if (!box) return;
    box.innerHTML = '';
    box.append(h('button', { class: 'btn alt sm', onclick: () => showroomDialog(), title: 'Share your game for the class to play, and play everyone else\'s' }, '🏆', h('span', { class: 'lbl' }, ' Showroom')));
    if (!ACC.signedIn()) { box.append(h('button', { class: 'btn alt sm', onclick: () => signInDialog(false), title: 'Sign in' }, '👤', h('span', { class: 'lbl' }, ' Sign in'))); fitTop(); return; }
    const me = ACC.me, unread = meInfo ? meInfo.unread : 0;
    if (me.role === 'teacher') box.append(h('a', { class: 'btn alt sm', href: 'teacher.html', title: 'See every student, their games, questions and assignments' }, '🧑‍🏫', h('span', { class: 'lbl' }, ' Dashboard'), unread ? h('span', { class: 'badge' }, unread) : null));
    if (me.role !== 'teacher' && meInfo && meInfo.hints) box.append(h('button', { class: 'btn alt sm', id: 'btnHint', onclick: () => hintDialog(), title: 'Stuck? Ask for a hint: it tells you what to click' }, '💡', h('span', { class: 'lbl' }, ' Hint')));
    else box.append(h('button', { class: 'btn alt sm', id: 'btnMail', onclick: () => mailbox(), title: 'Ask Mr. Morris a question, see messages and assignments' }, '✉️', h('span', { class: 'lbl' }, ' Mr. Morris'), unread ? h('span', { class: 'badge' }, unread) : null));
    box.append(h('button', { class: 'btn ghost sm who', title: 'Signed in. Click to sign out.', onclick: () => confirmBox('Sign out of ' + me.name + '? Your games stay saved in your account.', 'Sign out', () => {
      if (cloud && savedSeq < changeSeq) cloudSave();
      ACC.signOut(); meInfo = null; cloud = null; P = null; renderAccount(); renderAnnouncement(); signInDialog(true);
    }) }, '👤', h('span', { class: 'lbl minor' }, ' ' + me.name)));
    fitTop();
  }
  function renderAnnouncement() {
    let bar = document.getElementById('annBar');
    const text = meInfo && meInfo.announcement;
    let dismissed = '';
    try { dismissed = localStorage.getItem('mmgs.annSeen') || ''; } catch (e) { /* ignore */ }
    if (!text || dismissed === text || ACC.isTeacher()) { if (bar) bar.remove(); return; }
    if (!bar) { bar = h('div', { id: 'annBar', class: 'teacher-bar', style: { background: '#1de9c8' } }); document.querySelector('header.top').after(bar); }
    bar.innerHTML = '';
    bar.append(h('span', null, '📣 Mr. Morris: ' + text), h('button', { class: 'btn sm alt', onclick: () => { try { localStorage.setItem('mmgs.annSeen', text); } catch (e) { /* ignore */ } bar.remove(); } }, 'Got it'));
  }
  // ---------- the Showroom: share a game for the class to play ----------
  const TW = 384, TH = 216;
  // Fits a picture into a 16:9 thumbnail. cover = fill it (cut the edges), else fit it inside.
  function toThumb(img, cover, bg) {
    const cv = h('canvas', { width: TW, height: TH }), g = cv.getContext('2d');
    g.fillStyle = bg || '#1a0f3d'; g.fillRect(0, 0, TW, TH);
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (iw && ih) {
      const k = cover ? Math.max(TW / iw, TH / ih) : Math.min(TW * 0.8 / iw, TH * 0.8 / ih);
      g.imageSmoothingEnabled = !(!cover && iw <= 64);
      g.drawImage(img, (TW - iw * k) / 2, (TH - ih * k) / 2, iw * k, ih * k);
    }
    return cv.toDataURL('image/jpeg', 0.84);
  }
  // A picture of the game a moment after it starts (played silently, off screen).
  function snapshotThumb() {
    return new Promise(resolve => {
      const cv = h('canvas');
      let run = null;
      try { run = E.start(JSON.parse(JSON.stringify(P)), cv, { silent: true, title: false }); } catch (e) { resolve(null); return; }
      setTimeout(() => { let url = null; try { url = toThumb(cv, true); } catch (e) { url = null; } try { run.stop(); } catch (e) { /* ignore */ } resolve(url); }, 900);
    });
  }
  async function showroomDialog() {
    const open = h('a', { class: 'btn go', href: 'showroom.html', target: '_blank', rel: 'noopener' }, '🏆 Open the Showroom and play');
    if (!ACC.signedIn()) {
      dialog('🏆 Showroom', h('div', null, h('p', null, 'The Showroom is where the class plays each other\'s games.'), open,
        h('p', { class: 'hint', style: { marginTop: '12px' } }, 'To share your own game there, sign in first (👤 Sign in, top right) so your game is saved in your account.')), [], { narrow: true });
      return;
    }
    let mine;
    try { mine = await ACC.api('/api/show/mine'); } catch (e) { alertBox(e.message); return; }
    const me = ACC.me, canShare = cloud && P && (cloud.meta.owner === me.key || ACC.isTeacher());
    const shared = canShare ? mine.entries.find(x => x.game_id === P.id) : null;
    const body = h('div');
    let dlg;
    body.append(h('div', { class: 'row', style: { marginBottom: '12px' } }, open));
    if (canShare) body.append(shareForm(shared, mine.challenges, () => { dlg.close(); showroomDialog(); }));
    else body.append(h('p', { class: 'hint' }, P ? 'To share this game, it has to be saved in your account. Open it from 📁 My games under "In my account" (or make a new game while signed in).' : 'Open one of your games to share it.'));
    if (mine.entries.length) {
      const ST = { pending: ['⏳ Waiting for Mr. Morris', '#ffe08a'], shown: ['✓ In the Showroom', '#d5f5e3'], hidden: ['🙈 Hidden by Mr. Morris', '#ffe9ee'] };
      body.append(h('h3', null, 'My games in the Showroom'));
      mine.entries.forEach(e => body.append(h('div', { class: 'row', style: { gap: '10px', padding: '6px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' } },
        e.thumb ? h('img', { src: e.thumb, alt: '', style: { width: '96px', height: '54px', objectFit: 'cover', borderRadius: '6px' } }) : h('span', { style: { width: '96px', textAlign: 'center', fontSize: '1.6rem' } }, '🎮'),
        h('div', { style: { flex: 1 } }, h('b', null, e.title), h('br'), h('span', { class: 'pill', style: { background: ST[e.status][1], color: '#2b1d6b' } }, ST[e.status][0]), ' ', h('small', { class: 'hint' }, '❤️ ' + e.likes + '  ·  🎮 played ' + e.plays + (e.plays === 1 ? ' time' : ' times'))),
        h('button', { class: 'btn sm bad', onclick: () => confirmBox('Take "' + e.title + '" out of the Showroom? Your game stays saved; only the Showroom copy goes.', 'Take it out', () => {
          ACC.api('/api/show/mine/' + encodeURIComponent(e.id), { method: 'DELETE' }).then(() => { toast('Taken out of the Showroom'); dlg.close(); showroomDialog(); }).catch(err => alertBox(err.message));
        }) }, 'Take out'))));
    }
    dlg = dialog('🏆 Showroom', body, [], { wide: true });
  }
  function shareForm(shared, challenges, done) {
    const title = h('input', { type: 'text', value: (shared && shared.title) || P.title || 'My Game', maxlength: 60, style: { width: '100%' } });
    const blurb = h('textarea', { rows: 3, maxlength: 400, placeholder: 'What is your game about? How do you play? (Like: Arrows to move, Space to jump. Get all the gems!)', style: { width: '100%' } });
    blurb.value = (shared && shared.blurb) || '';
    const open = challenges.filter(c => c.status === 'open');
    const chal = h('select', null, h('option', { value: '' }, '(no challenge)'), open.map(c => h('option', { value: c.id, selected: shared && shared.challenge_id === c.id }, '🎯 ' + c.title)));
    let thumb = shared ? shared.thumb : (P.thumb || null);
    const pic = h('div', { style: { width: TW / 1.5 + 'px', height: TH / 1.5 + 'px', borderRadius: '10px', overflow: 'hidden', background: 'linear-gradient(135deg,#6a2fd6,#1de9c8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', flex: 'none' } });
    const showPic = () => { pic.innerHTML = ''; pic.append(thumb ? h('img', { src: thumb, alt: 'Thumbnail', style: { width: '100%', height: '100%', objectFit: 'cover' } }) : '🎮'); };
    showPic();
    const snap = async () => { pic.innerHTML = '📸'; const u = await snapshotThumb(); if (u) thumb = u; showPic(); };
    if (!thumb) snap();
    const upload = () => pickFiles(files => {
      const f = files[0]; if (!f || !/^image\//.test(f.type)) { alertBox('Pick a picture file (like .png or .jpg).'); return; }
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => { thumb = toThumb(img, true, '#ffffff'); URL.revokeObjectURL(url); showPic(); };
      img.onerror = () => { URL.revokeObjectURL(url); alertBox('That picture could not be opened.'); };
      img.src = url;
    });
    // Pictures from the game: every thing's picture (their own drawings and library pictures).
    const keys = [...new Set(P.things.map(t => t.art).filter(k => k && !k.startsWith('shape:')))].slice(0, 40);
    const picks = h('div', { class: 'row', hidden: true, style: { flexWrap: 'wrap', gap: '6px', marginTop: '6px' } }, keys.map(k => {
      const img = A.get(k, P);
      if (!img) return null;
      const b = h('button', { class: 'btn alt sm', title: 'Use this picture', style: { padding: '3px' }, onclick: () => { thumb = toThumb(img, false, (P.levels[0] && P.levels[0].bg) || '#1a0f3d'); showPic(); picks.hidden = true; } });
      const c = h('canvas', { width: 40, height: 40 }), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k2 = Math.min(40 / iw, 40 / ih);
      g.drawImage(img, (40 - iw * k2) / 2, (40 - ih * k2) / 2, iw * k2, ih * k2);
      b.append(c); return b;
    }));
    const err = h('p', { style: { color: 'var(--bad)', fontWeight: '700' } });
    const remix = h('input', { type: 'checkbox', checked: !shared || shared.remix !== false });
    const go = async btn => {
      err.textContent = ''; btn.disabled = true; btn.textContent = 'Sharing…';
      try {
        if (savedSeq < changeSeq) cloudSave();
        for (let i = 0; i < 50 && (cloudBusy || savedSeq < changeSeq); i++) await new Promise(r => setTimeout(r, 200));
        if (savedSeq < changeSeq) throw new Error('Your game is not saved yet. Wait for "✓ Saved" at the top, then try again.');
        const r = await ACC.api('/api/show/share', { method: 'POST', body: { game_id: P.id, title: title.value.trim(), blurb: blurb.value.trim(), challenge_id: chal.value || null, thumb, remix: remix.checked } });
        toast(r.status === 'shown' ? '🏆 Your game is in the Showroom!' : r.status === 'hidden' ? 'Updated (Mr. Morris has it hidden for now).' : '🏆 Shared! Mr. Morris will check it, then it shows in the Showroom.');
        done();
      } catch (e) { err.textContent = '⚠ ' + e.message; btn.disabled = false; btn.textContent = shared ? '🔄 Update it in the Showroom' : '🏆 Share it'; }
    };
    const shareBtn = h('button', { class: 'btn go', onclick: () => go(shareBtn) }, shared ? '🔄 Update it in the Showroom' : '🏆 Share it');
    return h('div', { class: 'card', style: { border: '1.5px solid var(--line)', borderRadius: '12px', padding: '12px 14px' } },
      h('h3', { style: { marginTop: 0 } }, shared ? '🔄 Update "' + shared.title + '" in the Showroom' : '🏆 Share "' + (P.title || 'My Game') + '"'),
      shared ? h('p', { class: 'hint' }, 'Sharing again puts your newest version in the Showroom.') : h('p', { class: 'hint' }, 'The Showroom gets a copy of your game as it is now. Keep working on it; share again to update it.'),
      h('div', { class: 'row', style: { gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' } },
        h('div', null, pic, h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px', marginTop: '6px', maxWidth: TW / 1.5 + 'px' } },
          h('button', { class: 'btn alt sm', onclick: snap, title: 'Take a picture of your game as it starts' }, '📸 Snapshot'),
          h('button', { class: 'btn alt sm', onclick: upload, title: 'Use a picture from your computer' }, '🖼️ Upload a picture'),
          keys.length ? h('button', { class: 'btn alt sm', onclick: () => { picks.hidden = !picks.hidden; } }, '🎨 A picture from my game') : null),
          picks),
        h('div', { style: { flex: 1, minWidth: '260px' } },
          h('label', { class: 'field' }, h('span', null, 'Name in the Showroom'), title),
          h('label', { class: 'field' }, h('span', null, 'About your game and how to play'), blurb),
          open.length ? h('label', { class: 'field' }, h('span', null, 'Enter a challenge'), chal) : null,
          h('label', { class: 'check', title: 'A remix is a copy a classmate can change. Your name stays on it as the maker of the original.' }, remix, ' 🔀 Classmates may remix it (make their own copy to change)'),
          err, shareBtn)));
  }
  function renderTeacherBar() {
    let bar = document.getElementById('teacherBar');
    const show = cloud && ACC.isTeacher();
    if (!show) { if (bar) bar.remove(); fitTop(); return; }
    if (!bar) { bar = h('div', { id: 'teacherBar', class: 'teacher-bar' }); document.querySelector('header.top').after(bar); }
    bar.innerHTML = '';
    const mine = cloud.meta.owner === 'teacher';
    bar.append(h('span', null, mine ? '🧑‍🏫 Your own game.' : '👀 You are in ' + cloud.meta.owner_name + '\'s game. Changes you make save to their account.'),
      h('button', { class: 'btn sm go', title: 'Tell Claude what to change or fix, and it changes this game for you', onclick: () => claudeDialog() }, '🤖 Ask Claude'),
      mine ? '' : h('button', { class: 'btn sm alt', onclick: () => teacherMessage(cloud.meta.owner, cloud.meta.owner_name, P.id) }, '✉️ Message ' + cloud.meta.owner_name),
      h('a', { class: 'btn sm alt', href: 'teacher.html', style: { marginLeft: 'auto' } }, '← Back to the dashboard'));    fitTop();
  }

  // ---------- Claude changes the game for the teacher ----------
  function claudeReference() {
    const f = list => list.map(x => x.k + ' (' + x.t + (x.options ? ': ' + x.options.join(' | ') : '') + (x.def !== undefined ? ', default ' + JSON.stringify(x.def) : '') + ')').join(', ');
    const lines = ['POWERS (thing.powers entries: { type, ...settings }):'];
    C.POWERS.forEach(pw => lines.push('- ' + pw.type + ': ' + pw.name + '. ' + (pw.desc || '') + (pw.settings.length ? ' Settings: ' + f(pw.settings) : '')));
    lines.push('', 'WHEN steps ({ type, ...fields }):');
    C.WHEN.forEach(st => lines.push('- ' + st.type + ': ' + st.label + (st.params.length ? ' | fields: ' + f(st.params) : '')));
    lines.push('', 'DO steps ({ type, ...fields }):');
    C.DO.forEach(st => lines.push('- ' + st.type + ': ' + st.label + (st.params.length ? ' | fields: ' + f(st.params) : '')));
    lines.push('', 'Field types: thing = a thing id; level = a level id; counter = a counter name; op = one of ' + C.OPS.map(o => o[0]).join(' ') + '; key = one of ' + C.KEYS.join(' ') + '; sound = one of ' + C.SOUNDS.join(' ') + ' (or s:<id> for the game\'s own sounds); music = one of ' + C.MUSIC.join(' ') + '; effect = one of ' + C.EFFECTS.join(' ') + '; edge = one of ' + C.EDGES.join(' ') + '; color = "#rrggbb".');
    lines.push('', 'Picture keys for sprite things: ' + A.LIB.map(x => x.key + ' (' + x.name + ')').join(', ') + ', ' + A.SHAPES.map(x => x.key + ' (' + x.name + ', uses thing.color)').join(', ') +
      (Object.keys(P.art || {}).length ? ', and the game\'s own pictures: ' + Object.keys(P.art).map(id => 'c:' + id + ' (' + P.art[id].name + ')').join(', ') : '') + '.');
    lines.push('Background layer kinds (level.layers): { kind: "effect", effect: stars|clouds|rain|snow|bubbles|fireflies|hills|mountains|city|sun, parallax, sx, sy, alpha (0-100), front }, { kind: "picture", art: <picture key>, fit: fill|tile|stretch, repeat: x|y|both, parallax, sx, sy, alpha, front }.');
    return lines.join('\n');
  }
  function claudeDialog(prefill, noteRef) {
    if (!cloud || !ACC.isTeacher()) return;
    let dlg;
    const box = h('div');
    const ta = h('textarea', { rows: 5, style: { width: '100%' }, placeholder: 'Like: The player falls through the floor on level 2. Fix it.\nOr: Add a second level with more slimes and a door to win.\nOr: Give the player 3 health and a health bar.' });
    ta.value = prefill || '';
    const model = h('select', null, h('option', { value: 'opus' }, 'Opus (best)'));
    const info = h('p', { class: 'hint' }, 'Checking Claude…');
    const go = h('button', { class: 'btn go' }, '🤖 Ask Claude to do it');
    const draw = () => {
      box.innerHTML = '';
      box.append(h('p', { class: 'hint' }, 'Tell Claude what to change or fix in "' + P.title + '". It changes the game right here; then you can play it, keep it, or press Undo.'),
        ta, h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' } }, h('label', null, 'Claude model ', model), go), info);
    };
    ACC.api('/api/admin/ai').then(st => {
      model.innerHTML = ''; st.models.forEach(m => model.append(h('option', { value: m.key }, m.label)));
      if (!st.ready) { info.innerHTML = ''; info.append('⚠ Claude needs your Claude API key first. ', h('a', { href: 'teacher.html#settings' }, 'Add it in the Teacher Dashboard ▸ ⚙️ Class settings'), '.'); go.disabled = true; return; }
      info.textContent = (st.test_mode ? 'Test mode (no real Claude). ' : '') + 'Used this month: $' + st.spent.toFixed(2) + (st.cap ? ' of your $' + st.cap.toFixed(2) + ' limit' : '') + '. Each change usually costs a few cents.';
    }).catch(e => { info.textContent = '⚠ ' + e.message; });
    go.addEventListener('click', async () => {
      const request = ta.value.trim();
      if (!request) { ta.focus(); return; }
      const game = JSON.parse(JSON.stringify(P));
      game.art = {}; Object.keys(P.art || {}).forEach(id => { game.art[id] = { name: P.art[id].name }; });
      game.sounds = {}; Object.keys(P.sounds || {}).forEach(id => { game.sounds[id] = { name: P.sounds[id].name, kind: P.sounds[id].kind }; });
      const gameId = P.id;
      box.innerHTML = '';
      const status = h('p', { style: { fontWeight: '700' } }, '🤖 Claude is reading the game…');
      box.append(h('div', { class: 'bubble me', style: { maxWidth: '100%' } }, request), status, h('p', { class: 'hint' }, 'This usually takes 20 seconds to a minute or two. You can keep this open.'));
      try {
        const last = await ACC.stream('/api/admin/ai/fix', { request, model: model.value, project: game, reference: claudeReference(), game_id: gameId }, ev => {
          if (ev.progress) status.textContent = '✍️ Claude is writing the changes… (' + ev.progress.toLocaleString() + ' letters so far)';
        });
        if (!last || last.error || !last.done) throw new Error((last && last.error) || 'Claude did not finish. Try again.');
        if (!P || P.id !== gameId) throw new Error('You opened a different game, so the changes were not used.');
        showClaudeResult(box, request, last, noteRef);
      } catch (e) {
        box.innerHTML = '';
        box.append(h('p', { style: { color: '#c0263f', fontWeight: '700' } }, '⚠ ' + e.message), h('button', { class: 'btn alt', onclick: draw }, 'Try again'));
      }
    });
    draw();
    dlg = dialog('🤖 Ask Claude to change this game', box, [], { wide: true });
  }
  // Puts Claude's changes into the game in one step, so Undo takes them all back.
  function applyClaude(changes) {
    const next = JSON.parse(JSON.stringify(P));
    Object.keys(changes).forEach(k => { next[k] = JSON.parse(JSON.stringify(changes[k])); });
    if (!Array.isArray(next.levels) || !next.levels.length) throw new Error('Claude left the game with no levels, so the changes were not used.');
    const ids = new Set(next.things.map(t => t.id));
    next.levels.forEach(L => { L.items = (L.items || []).filter(it => it && ids.has(it.thing)); if (!L.w) L.w = next.width; if (!L.h) L.h = next.height; });
    next.things.forEach(t => { if (!Array.isArray(t.powers)) t.powers = []; t.powers = t.powers.filter(pw => pw && C.POWER_BY[pw.type]); });
    (next.counters || []).forEach(c => { if (c.start == null) c.start = 0; });
    C.compile(next); // throws if a rule can't be turned into code
    change(() => { Object.keys(changes).forEach(k => { P[k] = next[k]; }); P.levels = next.levels; P.things = next.things; fixState(); });
  }
  function showClaudeResult(box, request, r, noteRef) {
    box.innerHTML = '';
    const parts = Object.keys(r.changes || {});
    const names = { things: 'things', levels: 'levels', rules: 'rules', counters: 'counters', title: 'the name', subtitle: 'the words under the title', width: 'the screen size', height: 'the screen size', touch: 'touch buttons' };
    let applied = false, why = '';
    if (parts.length) { try { applyClaude(r.changes); applied = true; } catch (e) { why = e.message; } }
    box.append(h('div', { class: 'bubble me', style: { maxWidth: '100%' } }, request),
      h('div', { class: 'bubble them', style: { maxWidth: '100%' } }, h('span', { class: 'tag' }, '🤖 Claude'), h('div', null, r.note || 'Done.')),
      h('p', { class: 'hint' }, applied ? '✓ Changed: ' + [...new Set(parts.map(k => names[k] || k))].join(', ') + '. Cost about $' + (r.cost || 0).toFixed(3) + '.' : why ? '⚠ ' + why : 'Nothing in the game was changed. Cost about $' + (r.cost || 0).toFixed(3) + '.'));
    const row = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } });
    if (applied) row.append(
      h('button', { class: 'btn go', onclick: () => { closeAllDialogs(); play(); } }, '▶ Play to test it'),
      h('button', { class: 'btn alt', onclick: () => { restore(undo, redo); updateUndo(); box.innerHTML = ''; box.append(h('p', null, '↶ Claude\'s change was taken back.')); } }, '↶ Undo Claude\'s change'));
    row.append(h('button', { class: 'btn alt', onclick: () => { closeAllDialogs(); claudeDialog('', noteRef); } }, '🤖 Ask for another change'));
    if (applied && cloud && cloud.meta.owner !== 'teacher') {
      row.append(h('button', { class: 'btn alt', onclick: () => {
        const ta = h('textarea', { rows: 5, style: { width: '100%' } });
        ta.value = (noteRef ? 'I fixed it! ' : 'I changed your game: ') + (r.note || '') + ' Open your game to see.';
        dialog('✉️ Tell ' + cloud.meta.owner_name, ta, [{ label: 'Cancel', cls: 'alt' }, { label: noteRef ? 'Send and mark done' : 'Send', cls: 'go', onclick: () => {
          ACC.api('/api/admin/notes', { method: 'POST', body: { student: cloud.meta.owner, text: ta.value.trim(), kind: noteRef ? 'answer' : 'message', reply_to: noteRef || null, done: !!noteRef, game_id: P.id } })
            .then(() => toast('Sent to ' + cloud.meta.owner_name)).catch(e => alertBox(e.message));
        } }], { narrow: true });
      } }, '✉️ Tell ' + cloud.meta.owner_name));
    }
    box.append(row);
  }
  function teacherMessage(student, name, gameId) {
    const ta = h('textarea', { rows: 5, style: { width: '100%' }, placeholder: 'Like: I fixed your jump rule. Look at rule 3 to see what changed.' });
    dialog('✉️ Message ' + name, h('div', null, ta, h('p', { class: 'hint' }, 'They see it under ✉️ Mr. Morris, with a link to this game.')), [{ label: 'Cancel', cls: 'alt' }, { label: 'Send', cls: 'go', onclick: () => {
      if (!ta.value.trim()) return false;
      ACC.api('/api/admin/notes', { method: 'POST', body: { student, text: ta.value.trim(), kind: 'message', game_id: gameId } }).then(() => toast('Sent to ' + name)).catch(e => alertBox(e.message));
    } }], { narrow: true });
  }
  function signInDialog(first, after) {
    let dlg, mode = 'signin';
    const err = h('p', { class: 'hint', style: { color: '#c0263f', fontWeight: '700' } });
    const box = h('div');
    const name = h('input', { type: 'text', autocomplete: 'username', placeholder: 'First name and last initial, like Ava M.', maxlength: 30 });
    const pin = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'current-password', placeholder: '4 to 8 numbers', maxlength: 8 });
    const pin2 = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'new-password', placeholder: 'Type it again', maxlength: 8 });
    const code = h('input', { type: 'text', placeholder: 'Like PIXEL-123', maxlength: 30, style: { textTransform: 'uppercase' } });
    const pw = h('input', { type: 'password', autocomplete: 'current-password' });
    const go = h('button', { class: 'btn go', style: { width: '100%', justifyContent: 'center', marginTop: '6px' } });
    const tabs = h('div', { class: 'tabs-small' });
    const draw = () => {
      tabs.innerHTML = ''; box.innerHTML = ''; err.textContent = '';
      [['signin', '👤 Sign in'], ['join', '✨ Make my account'], ['teacher', '🧑‍🏫 Mr. Morris']].forEach(([k, l]) => tabs.append(h('button', { class: k === mode ? 'on' : '', onclick: () => { mode = k; draw(); } }, l)));
      if (mode === 'signin') { box.append(h('label', { class: 'field' }, h('span', null, 'Your name'), name), h('label', { class: 'field' }, h('span', null, 'Your PIN'), pin)); go.textContent = 'Sign in'; }
      if (mode === 'join') { box.append(h('label', { class: 'field' }, h('span', null, 'Class code (from Mr. Morris)'), code), h('label', { class: 'field' }, h('span', null, 'Your name (first name and last initial)'), name), h('label', { class: 'field' }, h('span', null, 'Make a PIN (4 to 8 numbers you will remember)'), pin), h('label', { class: 'field' }, h('span', null, 'PIN again'), pin2)); go.textContent = 'Make my account'; }
      if (mode === 'teacher') { box.append(h('label', { class: 'field' }, h('span', null, 'Teacher password'), pw)); go.textContent = 'Sign in as Mr. Morris'; }
      box.append(go);
      setTimeout(() => { const f = box.querySelector('input'); if (f) f.focus(); }, 30);
    };
    const submit = async () => {
      err.textContent = ''; go.disabled = true;
      try {
        if (mode === 'signin') await ACC.signIn(name.value, pin.value);
        else if (mode === 'join') { if (pin.value !== pin2.value) throw new Error('The two PINs are not the same.'); await ACC.join(code.value, name.value, pin.value); }
        else await ACC.teacherLogin(pw.value);
        dlg.close();
        await refreshMe();
        startPolling();
        if (after) { after(); return; }
        if (ACC.isTeacher() && !QS.get('game')) { location.href = 'teacher.html'; return; }
        if (P && !cloud) offerMove(); else gamesDialog(!P);
      } catch (e) { err.textContent = '⚠ ' + e.message; }
      go.disabled = false;
    };
    go.addEventListener('click', submit);
    box.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    draw();
    const body = h('div', { class: 'signin' },
      first ? h('img', { src: 'img/logo.png', alt: "Mr. Morris's Game Studio", class: 'welcome-logo' }) : null,
      first ? h('p', null, 'Sign in so your games are saved to your account, and so you can ask Mr. Morris questions and get assignments.') : null,
      tabs, box, err,
      first ? h('div', { class: 'choices' }, h('button', { class: 'btn ghost', style: { color: 'var(--muted)' }, onclick: () => { dlg.close(); if (!P) gamesDialog(true); } }, 'Just try it without signing in (saved on this computer only)')) : null);
    dlg = dialog(first ? '🎮 Welcome to Mr. Morris\'s Game Studio' : '👤 Sign in', body, [], { narrow: true, noClose: first && !P });
  }
  function offerMove() {
    confirmBox('Put "' + (P.title || 'My Game') + '" in your account? Then you can open it on any computer and Mr. Morris can help with it.', 'Put it in my account', async () => {
      const copy = JSON.parse(JSON.stringify(P));
      await newCloudGame(copy);
      toast('Saved to your account. The copy on this computer is still there too.');
    });
  }
  function startPolling() { clearInterval(pollTimer); pollTimer = setInterval(refreshMe, 60000); }

  // The student's mailbox: messages, questions, update requests and assignments.
  function mailbox(start) {
    let dlg, view = start || 'messages';
    const nav = h('div', { class: 'mail-nav' }), main = h('div');
    const draw = () => {
      nav.innerHTML = '';
      [['messages', '💬 Messages'], ['question', '❓ Ask a question'], ['update', '🛠️ Ask for help with my game'], ['assignments', '📋 Assignments']].forEach(([k, l]) => nav.append(h('button', { class: k === view ? 'on' : '', onclick: () => { view = k; draw(); } }, l)));
      nav.append(h('p', { class: 'hint', style: { marginTop: '10px' } }, 'Mr. Morris reads these and answers here. You will see a red number on ✉️ Mr. Morris when there is something new.'));
      main.innerHTML = '';
      if (view === 'messages') showMessages(main);
      if (view === 'question' || view === 'update') showAsk(main, view);
      if (view === 'assignments') showAssignments(main);
    };
    const kindTag = { question: '❓ Question', update: '🛠️ Help with my game', answer: '💬 Answer', message: '✉️ Message', assignment: '📋 Assignment', feedback: '⭐ Feedback' };
    async function showMessages(el) {
      el.append(h('p', { class: 'hint' }, 'Loading…'));
      let notes;
      try { notes = await ACC.notes(); } catch (e) { el.innerHTML = ''; el.append(h('p', null, '⚠ ' + e.message)); return; }
      el.innerHTML = '';
      const th = h('div', { class: 'thread' });
      if (!notes.length) th.append(h('p', { class: 'hint' }, 'No messages yet. Ask Mr. Morris a question any time.'));
      notes.forEach(n => th.append(h('div', { class: 'bubble ' + (n.sender === 'student' ? 'me' : 'them') },
        h('span', { class: 'tag' }, (n.student === '*' ? '📣 To the class · ' : '') + (kindTag[n.kind] || n.kind)), h('div', null, n.text),
        n.game_id && n.game_title ? h('div', null, h('a', { href: '#', onclick: e => { e.preventDefault(); openCloud(n.game_id); } }, '🎮 Open "' + n.game_title + '"')) : null,
        h('small', null, new Date(n.created_at).toLocaleString() + (n.sender === 'student' ? (n.status === 'open' ? ' · waiting for an answer' : n.status === 'answered' ? ' · answered' : ' · done') : '')))));
      el.append(th);
      setTimeout(() => { th.scrollTop = th.scrollHeight; }, 20);
      ACC.markRead().then(refreshMe).catch(() => {});
    }
    function showAsk(el, kind) {
      const ta = h('textarea', { rows: 6, style: { width: '100%' }, placeholder: kind === 'question' ? 'Like: How do I make my enemy shoot at me?' : 'Like: My player falls through the floor in level 2. Can you look at it?' });
      const attach = h('input', { type: 'checkbox', checked: !!(cloud && P) });
      el.append(h('h3', null, kind === 'question' ? '❓ Ask Mr. Morris a question' : '🛠️ Ask Mr. Morris to look at or fix your game'),
        h('p', { class: 'hint' }, kind === 'question' ? 'Ask anything about making your game.' : 'Say what you want changed or what is not working. Mr. Morris can open your game, fix it or add to it, and answer you here.'),
        ta, cloud && P && cloud.meta.owner === ACC.me.key ? h('label', { class: 'check' }, attach, 'This is about my game "' + P.title + '"') : '',
        h('button', { class: 'btn go', onclick: async e => {
          const t = ta.value.trim(); if (!t) { ta.focus(); return; }
          e.target.disabled = true;
          try { if (cloud && savedSeq < changeSeq) await cloudSave(); await ACC.sendNote(kind, t, attach.checked && cloud ? P.id : null); toast('Sent to Mr. Morris!'); view = 'messages'; draw(); }
          catch (err) { alertBox(err.message); e.target.disabled = false; }
        } }, '📨 Send to Mr. Morris'));
    }
    async function showAssignments(el) {
      el.append(h('p', { class: 'hint' }, 'Loading…'));
      let list;
      try { list = await ACC.assignments(); } catch (e) { el.innerHTML = ''; el.append(h('p', null, '⚠ ' + e.message)); return; }
      el.innerHTML = '';
      if (!list.length) el.append(h('p', { class: 'hint' }, 'No assignments right now.'));
      list.forEach(a => {
        const card = h('div', { class: 'assign' }, h('h3', null, '📋 ' + a.title), a.due ? h('div', { class: 'due' }, 'Due ' + a.due) : null,
          a.status === 'closed' ? h('div', { class: 'hint' }, 'Closed') : null,
          h('p', { style: { whiteSpace: 'pre-wrap' } }, a.details || ''));
        const row = h('div', { class: 'row' });
        if (a.status === 'open') row.append(h('button', { class: 'btn sm go', onclick: async () => {
          try {
            const r = await ACC.startAssignment(a.id);
            if (r.game_id) { dlg.close(); openCloud(r.game_id); return; }
            const project = T.make(r.template); project.title = r.title;
            dlg.close(); newCloudGame(project, r.assignment_id);
          } catch (e) { alertBox(e.message); }
        } }, a.my_game ? '🎮 Open my game for it' : '▶ Start it'));
        if (a.status === 'open' && cloud && P && cloud.meta.owner === ACC.me.key) row.append(h('button', { class: 'btn sm alt', onclick: () => confirmBox('Turn in "' + P.title + '" for "' + a.title + '"? You can keep working on it, and turn it in again later.', 'Turn it in', async () => {
          try { if (savedSeq < changeSeq) await cloudSave(); await ACC.submitAssignment(a.id, P.id); toast('Turned in! 🎉'); draw(); } catch (e) { alertBox(e.message); }
        }) }, '📤 Turn in the game I have open'));
        card.append(row);
        if (a.submitted_at) card.append(h('p', { class: 'hint' }, '✓ Turned in ' + new Date(a.submitted_at).toLocaleString()));
        if (a.feedback || a.grade) card.append(h('div', { class: 'bubble them', style: { maxWidth: '100%' } }, h('span', { class: 'tag' }, '⭐ Feedback' + (a.grade ? ' · ' + a.grade : '')), h('div', null, a.feedback || '')));
        el.append(card);
      });
    }
    draw();
    dlg = dialog('✉️ Mr. Morris', h('div', { class: 'mail' }, nav, main), [], { wide: true });
  }

  // ---------- my games ----------
  // A student's own games come first (big "keep going" cards); new games from a starter come after,
  // folded away when they already have games so nobody makes a new game by mistake.
  function ago(t) {
    const m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
    if (!(m >= 0)) return '';
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 60 * 24) return Math.round(m / 60) + ' h ago';
    if (m < 60 * 24 * 7) return Math.round(m / 1440) + ' day' + (Math.round(m / 1440) === 1 ? '' : 's') + ' ago';
    return new Date(t).toLocaleDateString();
  }
  function gamesDialog(first) {
    let dlg;
    const signed = ACC.signedIn();
    const mine = h('div', { class: 'my-games' });
    const newSec = h('div', { class: 'new-games' });
    const startNew = tp => {
      const go = title => {
        const g = tp.make();
        if (title && title.trim()) g.title = title.trim().slice(0, 40);
        dlg.close(); if (P) saveNow();
        if (signed) newCloudGame(g); else openGame(g);
      };
      starterDialog(tp, go);
    };
    const grid = () => h('div', { class: 'templates' }, T.LIST.map(tp => h('button', { class: 'tpl', onclick: () => startNew(tp) },
      h('div', { class: 'ic' }, tp.icon), h('b', null, tp.name), h('small', null, tp.desc))));
    const drawNew = hasGames => {
      newSec.innerHTML = '';
      if (!hasGames) { newSec.append(h('h3', null, 'Start a new game'), h('p', { class: 'hint' }, 'Pick a starter game to pull apart and change, or start from nothing.'), grid()); return; }
      const box = h('div', { hidden: true }, h('p', { class: 'warn-new' }, '⚠ This makes a brand-new game. To keep working on a game you already made, open it above.'), grid());
      const btn = h('button', { class: 'btn alt new-toggle', onclick: () => { box.hidden = !box.hidden; btn.textContent = box.hidden ? '＋ Start a brand-new game…' : '− Hide the starter games'; } }, '＋ Start a brand-new game…');
      newSec.append(h('h3', null, 'Or start something new'), btn, box);
    };
    // One card per game; the newest one is the big "Keep going" card.
    const card = (g, big) => h('div', { class: 'gcard' + (big ? ' big' : '') + (P && g.id === P.id ? ' on' : '') },
      h('button', { class: 'gopen', title: 'Open ' + (g.title || 'My Game'), onclick: g.open },
        h('span', { class: 'gic' }, big ? '▶' : '🎮'),
        h('span', { class: 'gtx' }, big ? h('small', null, P && g.id === P.id ? 'Open now' : 'Keep going on') : null, h('b', null, g.title || 'My Game'), h('small', null, (g.where || '') + ago(g.when)))),
      h('div', { class: 'gtools' }, g.tools));
    const fill = (cloudList, err) => {
      const local = listGames();
      const all = [];
      (cloudList || []).forEach(gm => all.push({ id: gm.id, title: (gm.title || 'My Game') + (gm.assignment_id ? ' 📋' : ''), when: gm.updated_at,
        open: () => { dlg.close(); if (P && cloud && savedSeq < changeSeq) cloudSave(); openCloud(gm.id); },
        tools: [
          h('button', { class: 'btn sm alt', title: 'Make a copy of this game', onclick: async () => { try { const r = await ACC.copyGame(gm.id); dlg.close(); openCloud(r.id); } catch (e) { alertBox(e.message); } } }, 'Copy'),
          h('button', { class: 'btn sm bad', title: 'Delete', onclick: () => confirmBox('Delete "' + (gm.title || 'My Game') + '" from your account?', 'Delete', async () => {
            try { await ACC.deleteGame(gm.id); } catch (e) { alertBox(e.message); return; }
            dlg.close();
            if (P && gm.id === P.id) { P = null; cloud = null; }
            gamesDialog(!P);
          }) }, '🗑')] }));
      local.forEach(gm => all.push({ id: gm.id, title: gm.title, when: gm.updated, where: signed ? 'On this computer only · ' : '',
        open: () => { const gg = loadGame(gm.id); if (!gg) { alertBox('That game could not be opened.'); return; } dlg.close(); if (P) saveNow(); openGame(gg); },
        tools: [
          signed ? h('button', { class: 'btn sm alt', title: 'Copy it into your account', onclick: () => { const gg = loadGame(gm.id); if (!gg) return; dlg.close(); newCloudGame(gg); } }, '☁️ To my account') : null,
          h('button', { class: 'btn sm alt', title: 'Make a copy of this game', onclick: () => { const gg = loadGame(gm.id); if (!gg) return; gg.id = uid('g'); gg.title = (gg.title || 'My Game') + ' copy'; dlg.close(); if (P) saveNow(); openGame(gg); } }, 'Copy'),
          h('button', { class: 'btn sm bad', title: 'Delete', onclick: () => confirmBox('Delete "' + (gm.title || 'My Game') + '" from this computer? This cannot be undone.', 'Delete', () => {
            localStorage.removeItem(KEY(gm.id));
            localStorage.setItem(IDX, JSON.stringify(listGames().filter(x => x.id !== gm.id)));
            dlg.close();
            if (P && gm.id === P.id) { const rest = listGames(); if (rest.length) openGame(loadGame(rest[0].id)); else { P = null; gamesDialog(true); return; } }
            gamesDialog(!P);
          }) }, '🗑')] }));
      all.sort((x, y) => new Date(y.when) - new Date(x.when));
      mine.innerHTML = '';
      if (err) mine.append(h('p', null, '⚠ ' + err));
      if (all.length) {
        mine.append(h('h3', null, ACC.isTeacher() ? 'My games (Mr. Morris)' : 'My games'));
        mine.append(card(all[0], true));
        if (all.length > 1) mine.append(h('div', { class: 'gcards' }, all.slice(1).map(g => card(g, false))));
      }
      drawNew(all.length > 0);
    };
    const body = h('div', null,
      first ? h('img', { src: 'img/logo.png', alt: "Mr. Morris's Game Studio", class: 'welcome-logo' }) : null,
      mine,
      h('div', { class: 'open-file' },
        h('button', { class: 'btn alt', onclick: () => { dlg.close(); lessonsDialog(); } }, '🎓 Lessons'),
        h('button', { class: 'btn alt', onclick: () => openFilePicker() }, '📂 Open a game file'),
        h('span', { class: 'hint' }, 'New here? A lesson shows you how, step by step. Or open a project file (.mmgs.json) someone gave you.')),
      newSec,
      h('p', { class: 'hint', style: { marginTop: '14px' } }, signed ? 'Games in your account open on any computer when you sign in.' : 'Games are saved in this browser on this computer. Sign in (top right) to keep them in your account.'));
    if (signed) {
      mine.append(h('p', { class: 'hint' }, 'Loading your games…'));
      ACC.listGames().then(list => fill(list), e => fill([], e.message));
    } else fill(null);
    dlg = dialog(first ? '🎮 Welcome to Mr. Morris\'s Game Studio' : '📁 My games', body, [], { wide: true, noClose: !P });
  }

  // ---------- play ----------
  // The play page is built by js/player.js (the Showroom uses the same one).
  const sources = () => window.GS_PLAYER.sources(VER);
  const playerHTML = (project, opts, src) => window.GS_PLAYER.html(project, opts, src);
  async function play(startLevel, proj) {
    // proj: try a starter game without making it (from the new game box).
    const G = proj || P, trying = !!proj;
    if (!trying && tab === 'art' && ART.doc && ART.doc.dirty) ART.save();
    if (!trying) plays++;
    let src;
    try { src = await sources(); } catch (e) { alertBox('The game player could not load. Check your internet connection and try again.'); return; }
    const saveKey = 'mmgs.save.' + (trying ? 'try' : (G.id || G.title || 'game'));
    let saved = null; try { if (!trying) saved = localStorage.getItem(saveKey); } catch (e) { /* private mode */ }
    const setKey = 'mmgs.settings.' + (G.id || G.title || 'game');
    let settings = null; try { settings = localStorage.getItem(setKey); } catch (e) { /* private mode */ }
    const opts = { startLevel: startLevel || 0, title: startLevel == null, saved, settings, live: true };
    const frame = h('iframe', { class: 'play-frame', sandbox: 'allow-scripts allow-pointer-lock', allow: 'fullscreen; gamepad', allowfullscreen: true, title: 'Your game' });
    const problem = h('div', { class: 'problem', hidden: true });
    const close = () => { back.remove(); window.removeEventListener('message', onMsg); document.removeEventListener('keydown', onKey, true); };
    const restart = () => { problem.hidden = true; frame.srcdoc = playerHTML(G, opts, src); setTimeout(() => frame.focus(), 100); };
    // Side panel: the counters right now, and each rule lights up when it fires.
    let sideOn = true; try { sideOn = localStorage.getItem('mmgs.liveRules') !== 'off'; } catch (e) { /* private mode */ }
    const ctx = C.context(G);
    const liveCounters = h('div', { class: 'live-counters' });
    const liveLevel = h('div', { class: 'live-level' });
    const liveRows = G.rules.map((r, i) => h('button', { class: 'live-rule' + (r.off ? ' off' : ''), title: 'Stop and open rule ' + (i + 1), onclick: () => { if (trying) return; close(); goToRule(i + 1); } },
      h('span', { class: 'num' }, i + 1), h('span', { class: 'tx' }, r.note ? r.note + ': ' : '', r.code != null ? '</> my own code' : C.describe(r, ctx))));
    const side = h('div', { class: 'play-side', hidden: !sideOn },
      h('h3', null, '🔢 Counters'), liveCounters, liveLevel,
      h('h3', null, '⚡ Rules', h('small', null, ' light up when they happen')),
      G.rules.length ? h('div', { class: 'live-rules' }, liveRows) : h('p', { class: 'hint' }, 'No rules yet.'));
    const sideBtn = h('button', { class: 'btn sm alt', title: 'Show or hide the rules and counters while you play', onclick: () => {
      sideOn = !sideOn; side.hidden = !sideOn; sideBtn.textContent = sideOn ? '⚡ Hide rules' : '⚡ Show rules';
      try { localStorage.setItem('mmgs.liveRules', sideOn ? 'on' : 'off'); } catch (e) { /* private mode */ }
      setTimeout(() => frame.focus(), 50);
    } }, sideOn ? '⚡ Hide rules' : '⚡ Show rules');
    const back = h('div', { class: 'play-back' },
      h('div', { class: 'play-bar' }, h('b', null, (trying ? '👀 Trying: ' : '▶ ') + (G.title || 'My Game') + (startLevel != null ? ' (from ' + G.levels[startLevel].name + ')' : '')),
        h('span', { class: 'hint', style: { color: '#b9b3e6', margin: 0 } }, 'Esc to stop'),
        sideBtn,
        h('button', { class: 'btn sm alt', onclick: restart }, '↻ Start over'),
        h('button', { class: 'btn sm go', onclick: close }, '■ Stop and edit')),
      problem, h('div', { class: 'play-main' }, frame, side));
    function onLive(d) {
      if (!trying && lesson) { (d.fired || []).forEach(n => { if (G.rules[n - 1]) liveSeen.add(G.rules[n - 1].id); }); lessonTick(); }
      if (side.hidden) return;
      liveCounters.innerHTML = '';
      Object.keys(d.counters || {}).forEach(k => liveCounters.append(h('div', { class: 'lc' }, h('span', null, k), h('b', null, String(d.counters[k])))));
      if (!Object.keys(d.counters || {}).length) liveCounters.append(h('p', { class: 'hint' }, 'No counters.'));
      liveLevel.textContent = d.level ? '🗺️ Level: ' + d.level : '';
      (d.fired || []).forEach(n => {
        const el = liveRows[n - 1]; if (!el) return;
        el.classList.remove('fire'); void el.offsetWidth; el.classList.add('fire');
        el.dataset.count = String((Number(el.dataset.count) || 0) + 1);
      });
    }
    function onMsg(e) {
      if (e.source !== frame.contentWindow || !e.data) return;
      if (e.data.mmgs === 'esc') { close(); return; }
      if (e.data.mmgs === 'live') { onLive(e.data); return; }
      if (e.data.mmgs === 'settings') {
        if (typeof e.data.data === 'string' && e.data.data.length < 2000) { opts.settings = e.data.data; try { localStorage.setItem(setKey, e.data.data); } catch (err) { /* storage full */ } }
        return;
      }
      if (e.data.mmgs === 'save') {
        const d = typeof e.data.data === 'string' && e.data.data.length < 200000 ? e.data.data : null;
        opts.saved = d;
        try { if (d) localStorage.setItem(saveKey, d); else localStorage.removeItem(saveKey); } catch (err) { /* storage full */ }
        return;
      }
      if (e.data.mmgs !== 'error') return;
      const n = e.data.rule;
      problem.innerHTML = '';
      problem.append(h('span', { style: { flex: 1 } }, '⚠ ' + (n ? 'Problem in rule ' + n + ': ' : 'Problem: ') + e.data.message));
      if (n && !trying) problem.append(h('button', { class: 'btn sm', onclick: () => { close(); goToRule(n); } }, 'Show me rule ' + n));
      problem.hidden = false;
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey, true);
    document.body.append(back);
    restart();
    if (!trying) lessonTick();
  }
  function goToRule(n) {
    setTab('rules');
    const r = P.rules[n - 1]; if (!r) return;
    const el = document.getElementById('rule-' + r.id);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1500); }
  }

  // ---------- downloads ----------
  function slug() { return (P.title || 'my-game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-game'; }
  function download(name, text, type) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function saveMenu(act) {
    $('#saveMenu').hidden = true; $('#btnSave').setAttribute('aria-expanded', 'false');
    if (act === 'html') {
      try { const src = await sources(); download(slug() + '.html', playerHTML(P, { title: true }, src), 'text/html'); }
      catch (e) { alertBox('The game player could not load. Check your internet connection and try again.'); }
    } else if (act === 'json') {
      download(slug() + '.mmgs.json', JSON.stringify(Object.assign({ format: 'mr-morris-game-studio' }, P), null, 1), 'application/json');
    } else if (act === 'export') {
      exportDialog();
    } else if (act === 'open') {
      $('#fileOpen').value = ''; $('#fileOpen').click();
    }
  }
  // ---------- Export: web zip and .html for everyone; apps (built on GitHub) for the teacher ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  // A plain (stored, not squeezed) zip file from [{name, data: Uint8Array}].
  function makeZip(files) {
    const te = new TextEncoder(), parts = [], dir = [];
    let off = 0;
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(f => {
      const name = te.encode(f.name), crc = crc32(f.data), n = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, date, 2], [14, crc, 4], [18, n, 4], [22, n, 4], [26, name.length, 2], [28, 0, 2]]
        .forEach(([o, v, s]) => s === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
      const ch = new DataView(new ArrayBuffer(46));
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, date, 2], [16, crc, 4], [20, n, 4], [24, n, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]]
        .forEach(([o, v, s]) => s === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
      parts.push(new Uint8Array(lh.buffer), name, f.data);
      dir.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + n;
    });
    const size = dir.reduce((s, x) => s + x.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4], [20, 0, 2]]
      .forEach(([o, v, s]) => s === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true));
    return new Blob([...parts, ...dir, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }
  function dataUrlBytes(u) { const s = atob(u.split(',')[1]); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  // The app icon: a picture from the game on a rounded square of the level's colour.
  function makeIcon(img, bg, size) {
    const cv = h('canvas', { width: size, height: size }), g = cv.getContext('2d');
    const r = size * 0.18;
    g.fillStyle = bg || '#6a2fd6';
    g.beginPath(); g.moveTo(r, 0); g.arcTo(size, 0, size, size, r); g.arcTo(size, size, 0, size, r); g.arcTo(0, size, 0, 0, r); g.arcTo(0, 0, size, 0, r); g.closePath(); g.fill();
    if (img) {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      if (iw && ih) {
        const k = Math.min(size * 0.72 / iw, size * 0.72 / ih);
        g.imageSmoothingEnabled = iw > 96;
        g.drawImage(img, (size - iw * k) / 2, (size - ih * k) / 2, iw * k, ih * k);
      }
    } else { g.fillStyle = '#fff'; g.font = 'bold ' + (size * 0.5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🎮', size / 2, size / 2); }
    return cv.toDataURL('image/png');
  }
  const EXPORTS = [
    ['android', '🤖', 'Android app (.apk)', 'Put it on an Android phone or tablet (turn on "install unknown apps" first).'],
    ['windows-setup', '🪟', 'Windows installer', 'A Setup .exe: installs the game with a Start menu and desktop shortcut.'],
    ['windows-portable', '💼', 'Windows portable', 'One .exe that runs straight away, no install. Good for a USB stick.'],
    ['desktop-zip', '🖥️', 'Windows, Mac and Linux zip (for Steam)', 'A folder for each computer, ready to upload to Steam or itch.io.'],
  ];
  function exportDialog() {
    if (!P) return;
    const name = h('input', { type: 'text', value: P.title || 'My Game', maxlength: 40, style: { width: '100%' } });
    const full = h('input', { type: 'checkbox' });
    const bg = (P.levels[0] && P.levels[0].bg) || '#6a2fd6';
    const player = P.things.find(t => (t.powers || []).some(pw => /platformer|topdown|eightway|fps3d|car|fighter/i.test(pw.type))) || P.things[0];
    const keys = [...new Set(P.things.map(t => t.art).filter(k => k && !k.startsWith('shape:')))].slice(0, 40);
    let iconKey = player && player.art && !player.art.startsWith('shape:') ? player.art : keys[0], upImg = null;
    const iconImg = () => upImg || (iconKey ? A.get(iconKey, P) : null);
    const prev = h('img', { alt: 'App icon', style: { width: '96px', height: '96px', imageRendering: 'pixelated' } });
    const showIcon = () => { prev.src = makeIcon(iconImg(), bg, 192); };
    showIcon();
    const picks = h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px' } }, keys.map(k => {
      const img = A.get(k, P); if (!img) return null;
      const c = h('canvas', { width: 32, height: 32 }), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.min(32 / iw, 32 / ih);
      g.drawImage(img, (32 - iw * s) / 2, (32 - ih * s) / 2, iw * s, ih * s);
      return h('button', { class: 'btn alt sm', style: { padding: '3px' }, title: 'Use this picture as the icon', onclick: () => { iconKey = k; upImg = null; showIcon(); } }, c);
    }), h('button', { class: 'btn alt sm', onclick: () => pickFiles(files => {
      const f = files[0]; if (!f || !/^image\//.test(f.type)) return;
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => { upImg = img; showIcon(); }; img.src = url;
    }) }, '🖼️ Upload'));
    const fileName = () => (name.value.trim() || 'my-game').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-game';
    const page = async () => { const p = JSON.parse(JSON.stringify(P)); p.title = name.value.trim() || P.title; return playerHTML(p, { title: true, fullscreen: full.checked }, await sources()); };
    const quick = h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } },
      h('button', { class: 'btn go', onclick: async () => {
        try {
          const te = new TextEncoder(), html = await page();
          download2(fileName() + '.zip', makeZip([
            { name: fileName() + '/index.html', data: te.encode(html) },
            { name: fileName() + '/icon.png', data: dataUrlBytes(makeIcon(iconImg(), bg, 256)) },
            { name: fileName() + '/README.txt', data: te.encode(name.value + '\r\n\r\nOpen index.html in a web browser to play.\r\nTo put it on itch.io: upload this zip as an HTML game.\r\nMade with Mr. Morris\'s Game Studio.\r\n') },
          ]));
        } catch (e) { alertBox('The game player could not load. Check your internet connection and try again.'); }
      } }, '🌐 Web zip (itch.io / any browser)'),
      h('button', { class: 'btn alt', onclick: async () => { try { download(fileName() + '.html', await page(), 'text/html'); } catch (e) { alertBox('The game player could not load.'); } } }, '🎮 One .html file'));
    const apps = h('div');
    const body = h('div', null,
      h('div', { class: 'row', style: { gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' } },
        h('div', { style: { textAlign: 'center' } }, prev, h('div', { class: 'hint' }, 'App icon')),
        h('div', { style: { flex: 1, minWidth: '240px' } },
          h('label', { class: 'field' }, h('span', null, 'Game name'), name),
          h('label', { class: 'row', style: { gap: '6px', margin: '6px 0' } }, full, h('span', null, 'Apps start full screen (Windows and Mac)')),
          h('div', { class: 'hint', style: { margin: '6px 0 4px' } }, 'Icon picture:'), picks)),
      h('h3', null, 'Download now'), quick,
      h('h3', null, 'Apps'), apps);
    let timer = 0;
    const dlg = dialog('📦 Export "' + (P.title || 'My Game') + '"', body, [], { wide: true, onClose: () => clearTimeout(timer) });
    if (!(cloud && ACC.isTeacher())) {
      apps.append(h('p', { class: 'hint' }, 'Mr. Morris can turn your game into an Android app, a Windows installer, a portable Windows game or a Steam-ready zip. Ask him with ✉️ Mr. Morris!'));
      return dlg;
    }
    const fmt = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB';
    let state = null;
    const render = () => {
      apps.innerHTML = '';
      if (!state) { apps.append(h('p', { class: 'hint' }, 'Loading…')); return; }
      if (!state.ready) apps.append(h('p', { class: 'hint', style: { background: '#fff4cc', padding: '8px 10px', borderRadius: '8px' } }, '⚠ App builds need a GitHub token first: open the 🧑‍🏫 Dashboard ▸ ⚙️ Class settings ▸ App exports.'));
      EXPORTS.forEach(([kind, icon, label, about]) => {
        const jobs = state.jobs.filter(j => j.kind === kind);
        const busy = jobs.find(j => j.status === 'queued' || j.status === 'building');
        const btn = h('button', { class: 'btn go sm', disabled: !state.ready || !!busy, onclick: async () => {
          btn.disabled = true; btn.textContent = 'Starting…';
          try {
            const r = await ACC.api('/api/admin/export', { method: 'POST', body: { game_id: P.id, kind, title: name.value.trim() || P.title, html: await page(), icon1024: makeIcon(iconImg(), bg, 1024), icon256: makeIcon(iconImg(), bg, 256), fullscreen: full.checked } });
            state.jobs.unshift(r.job); render(); poll();
            toast('Building… this takes about 3 to 10 minutes. You can keep working.');
          } catch (e) { alertBox(e.message); render(); }
        } }, busy ? '⏳ Building…' : '🔨 Build');
        apps.append(h('div', { style: { borderBottom: '1px solid var(--line)', padding: '8px 0' } },
          h('div', { class: 'row', style: { gap: '10px', alignItems: 'center' } }, h('span', { style: { fontSize: '1.5rem' } }, icon),
            h('div', { style: { flex: 1 } }, h('b', null, label), h('br'), h('small', { class: 'hint' }, about)), btn),
          jobs.slice(0, 3).map(j => h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', marginLeft: '36px', fontSize: '.9rem' } },
            h('span', null, new Date(j.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })),
            j.status === 'ready' ? h('a', { class: 'btn alt sm', href: (/^https?:/.test(j.url) ? '' : ACC.BASE) + j.url, download: j.file_name }, '⬇️ ' + j.file_name + ' (' + fmt(j.size) + ')')
              : j.status === 'failed' ? h('span', { style: { color: 'var(--bad)' } }, '⚠ ' + (j.error || 'The build failed.'))
                : h('span', { class: 'hint' }, j.status === 'building' ? '🔨 Building…' : '⏳ Waiting to start…'),
            h('button', { class: 'btn ghost sm', title: 'Delete', onclick: () => ACC.api('/api/admin/export/' + j.id, { method: 'DELETE' }).then(load).catch(e => alertBox(e.message)) }, '🗑')))));
      });
      apps.append(h('p', { class: 'hint' }, 'Builds run on GitHub and take a few minutes. Downloads are kept for 14 days. Windows may say "unknown publisher": click More info ▸ Run anyway.'));
    };
    const load = async () => { try { state = await ACC.api('/api/admin/export?game=' + encodeURIComponent(P.id)); } catch (e) { state = { ready: false, jobs: [] }; apps.innerHTML = ''; apps.append(h('p', { class: 'hint' }, '⚠ ' + e.message)); return; } render(); poll(); };
    const poll = () => { clearTimeout(timer); if (state && state.jobs.some(j => j.status === 'queued' || j.status === 'building') && openDialogs.indexOf(dlg) >= 0) timer = setTimeout(load, 10000); };
    render(); load();
    return dlg;
  }
  function download2(name, blob) {
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function openFilePicker() { $('#fileOpen').value = ''; $('#fileOpen').click(); }
  // Close any open dialog (the welcome box) before showing a game that was opened from a file.
  function closeDialogs() { openDialogs.slice().forEach(d => d.close()); }
  const isProjectFile = f => f && (/\.(mmgs|json)$/i.test(f.name) || f.type === 'application/json');
  function onProjectFile(file) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      let g;
      try { g = JSON.parse(r.result); } catch (e) { g = null; }
      if (!g || !Array.isArray(g.things) || !Array.isArray(g.levels)) { alertBox('That file is not a Game Studio project.'); return; }
      delete g.format;
      if (listGames().some(x => x.id === g.id)) g.id = uid('g');
      if (P) saveNow();
      closeDialogs();
      if (ACC.signedIn()) newCloudGame(g); else openGame(g);
      toast('Opened "' + (g.title || 'My Game') + '".');
    };
    r.readAsText(file);
  }

  // ---------- wiring ----------
  function init() {
    A.onload = () => { if (P) { renderThings(); drawLevel(); } };
    ART.mount($('#paneArt'), {
      project: () => P,
      commit: fn => change(fn),
      makeThing: (key, size) => { makeSpriteThing(key, null, size); toast('Made a new thing: ' + (P.things[P.things.length - 1] || {}).name + '. Find it under Things.'); },
      toast, alert: alertBox, confirm: (text, fn) => confirmBox(text, 'Delete', fn), dialog, pickFiles,
      // Teacher only: Claude can fix drawings and animations (same key and monthly limit as game fixes).
      canAskClaude: () => !!(cloud && ACC.isTeacher()),
      api: (path, o) => ACC.api(path, o), stream: (path, body, fn) => ACC.stream(path, body, fn),
      gameId: () => P && P.id,
    });
    // Drop picture files on the Things list or the level to bring them in.
    ['#things', '#stage'].forEach(sel2 => {
      const el = $(sel2);
      el.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
      el.addEventListener('drop', e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); e.stopPropagation(); $('#stage').classList.remove('drop'); setTab('art'); ART.importFiles(e.dataTransfer.files, { newThing: true }); });
    });
    document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
    $('#btnGames').addEventListener('click', () => gamesDialog());
    $('#btnLessons').addEventListener('click', () => lessonsDialog());
    window.addEventListener('resize', placeLesson);
    // Some lesson steps finish on a click that changes nothing (like picking a thing).
    document.addEventListener('click', () => { if (lesson) setTimeout(lessonTick, 0); }, true);
    $('#gameTitle').addEventListener('change', e => setTitle(e.target.value));
    $('#gameTitle').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
    $('#btnUndo').addEventListener('click', () => restore(undo, redo));
    $('#btnRedo').addEventListener('click', () => restore(redo, undo));
    $('#btnPlay').addEventListener('click', () => play());
    $('#btnSave').addEventListener('click', e => { e.stopPropagation(); const m = $('#saveMenu'); m.hidden = !m.hidden; $('#btnSave').setAttribute('aria-expanded', String(!m.hidden)); });
    $('#saveMenu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) saveMenu(b.dataset.act); });
    document.addEventListener('click', () => { $('#saveMenu').hidden = true; });
    $('#fileOpen').addEventListener('change', e => onProjectFile(e.target.files[0]));
    // Drop a project file anywhere on the studio to open it (pictures still go to the Art Studio).
    document.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
    document.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (!isProjectFile(f)) return; e.preventDefault(); e.stopPropagation(); onProjectFile(f); }, true);
    $('#fileImage').addEventListener('change', e => { const cb = pendingFiles; pendingFiles = null; if (cb && e.target.files.length) cb(Array.from(e.target.files)); });
    $('#addThing').addEventListener('click', newThing);
    $('#addCounter').addEventListener('click', () => addCounter());
    $('#addSound').addEventListener('click', addSound);
    $('#addLevel').addEventListener('click', () => change(() => {
      const L = level();
      P.levels.push({ id: uid('l'), name: uniqueLevelName('Level ' + (P.levels.length + 1)), bg: L.bg, w: P.width, h: P.height, items: [] });
      lvl = P.levels.length - 1; sel.item = null;
    }));
    const cv = $('#levelCanvas'), stage = $('#stage');
    cv.addEventListener('pointerdown', onStageDown);
    cv.addEventListener('pointermove', onStageMove);
    cv.addEventListener('pointerup', onStageUp);
    cv.addEventListener('pointercancel', onStageUp);
    cv.addEventListener('contextmenu', e => { if (paintOn) e.preventDefault(); });
    cv.addEventListener('dblclick', () => { if (sel.thing) { const t = thingById(sel.thing); if (t && t.kind === 'text') renderProps(); } });
    stage.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/plain')) { e.preventDefault(); stage.classList.add('drop'); } });
    stage.addEventListener('dragleave', () => stage.classList.remove('drop'));
    stage.addEventListener('drop', e => {
      e.preventDefault(); stage.classList.remove('drop');
      const d = e.dataTransfer.getData('text/plain') || '';
      if (!d.startsWith('thing:')) return;
      const t = thingById(d.slice(6)); if (!t) return;
      const p = worldPos(e), L = level();
      placeThing(t, Math.max(0, Math.min(L.w, p.x)), Math.max(0, Math.min(L.h, p.y)));
    });
    document.addEventListener('keydown', e => {
      if (pop && e.key === 'Escape') { closePop(); return; }
      if (openDialogs.length) {
        if (e.key === 'Escape') { const d = openDialogs[openDialogs.length - 1]; if (!d.noClose) d.close(); }
        return;
      }
      if (document.querySelector('.play-back')) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === 'Enter') { e.preventDefault(); play(); return; }
      if (mod && (e.key === 'o' || e.key === 'O')) { e.preventDefault(); openFilePicker(); return; }
      if (typing) return;
      if (tab === 'art') { if (ART.key(e)) e.preventDefault(); return; }
      if (mod && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) { e.preventDefault(); restore(undo, redo); }
      else if (mod && (e.key === 'y' || ((e.key === 'z' || e.key === 'Z') && e.shiftKey))) { e.preventDefault(); restore(redo, undo); }
      else if (mod && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); duplicateItem(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && sel.item && tab === 'level') { e.preventDefault(); deleteSelectedItem(); }
      else if (e.key === 'Escape') { sel = { item: null, thing: null }; renderAll(); }
      else if (sel.item && tab === 'level' && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const it = level().items.find(i => i.id === sel.item); if (!it) return;
        const d = e.shiftKey ? 1 : 16;
        change(() => { if (e.key === 'ArrowLeft') it.x -= d; if (e.key === 'ArrowRight') it.x += d; if (e.key === 'ArrowUp') it.y -= d; if (e.key === 'ArrowDown') it.y += d; });
      }
    });
    window.addEventListener('beforeunload', e => {
      if (!P) return;
      if (!cloud) { saveNow(); return; }
      if (savedSeq < changeSeq) { cloudSave(); e.preventDefault(); e.returnValue = ''; }
    });

    renderAccount();
    const want = QS.get('game');
    if (ACC.signedIn()) {
      refreshMe(); startPolling();
      const lastCloud = localStorage.getItem('mmgs.lastCloud');
      if (want) openCloud(want, async () => {
        if (QS.get('play')) play();
        if (QS.get('export')) exportDialog();
        if (QS.get('mail')) mailbox(QS.get('mail'));
        if (QS.get('claude') && ACC.isTeacher()) {
          let ask = '', ref = null;
          if (QS.get('claude') !== '1') { try { const n = (await ACC.api('/api/admin/notes')).notes.find(x => x.id === QS.get('claude')); if (n) { ask = n.text; ref = n.id; } } catch (e) { /* ignore */ } }
          claudeDialog(ask, ref);
        }
      });
      else if (lastCloud && !ACC.isTeacher()) openCloud(lastCloud);
      else gamesDialog(true);
    } else {
      const last = localStorage.getItem('mmgs.last');
      const g = last && loadGame(last);
      if (want) signInDialog(true, () => openCloud(want));
      else if (g) openGame(g);
      else signInDialog(true);
    }
  }

  // For tests and for the next stages.
  window.GS_EDITOR = { get project() { return P; }, get cloud() { return cloud; }, openGame, openCloud, play, compile: () => C.compile(P), saveNow, mailbox };
  init();
})();
