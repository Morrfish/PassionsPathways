// Mr. Morris's Game Studio: the editor. Games are saved in this browser (localStorage) for
// now; accounts, the teacher view and the showroom come in the next stages.
(function () {
  'use strict';
  const A = window.GS_ART, C = window.GS_CAT, E = window.GS_ENGINE, T = window.GS_TEMPLATES;
  const VER = '1';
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
  let zoom = 1, snapOn = true;
  let undo = [], redo = [];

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
    try {
      localStorage.setItem(KEY(P.id), JSON.stringify(P));
      const list = listGames().filter(g => g.id !== P.id);
      list.unshift({ id: P.id, title: P.title, updated: P.updated });
      localStorage.setItem(IDX, JSON.stringify(list));
      localStorage.setItem('mmgs.last', P.id);
      setSaved('✓ Saved in this browser');
    } catch (e) {
      setSaved('⚠ Not saved: this browser is out of room. Use Save ▸ Download project file.', true);
    }
  }
  let saveTimer = 0;
  function save() { setSaved('Saving…'); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }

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

  function openGame(game) {
    P = game;
    P.things = P.things || []; P.levels = P.levels && P.levels.length ? P.levels : [{ id: uid('l'), name: 'Level 1', bg: '#8fd3ff', w: 800, h: 450, items: [] }];
    P.rules = P.rules || []; P.counters = P.counters || []; P.art = P.art || {};
    P.width = P.width || 800; P.height = P.height || 450;
    lvl = 0; sel = { item: null, thing: null }; undo = []; redo = [];
    $('#gameTitle').value = P.title || 'My Game';
    saveNow(); renderAll(); updateUndo();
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
    let w = t.w || 48, hh = t.h || 48;
    if (t.tile) { const s = A.size(t.art, P); w = s.w; hh = s.h; }
    const k = Math.min((size - 4) / w, (size - 4) / hh, t.art && t.art.startsWith('shape:') ? 1 : 3);
    const dw = w * k, dh = hh * k;
    A.draw(g, Object.assign({}, t, { tile: false }), P, (size - dw) / 2, (size - dh) / 2, dw, dh);
    return cv;
  }
  function artThumb(key, size) {
    const s = A.size(key, P);
    return thumb({ kind: 'sprite', art: key, w: s.w, h: s.h, color: '#4cc9f0' }, size);
  }

  // ---------- render everything ----------
  function renderAll() {
    fixState();
    renderLevels(); renderThings(); renderCounters();
    renderTabs(); renderProps(); updateUndo();
    $('#ruleCount').textContent = P.rules.length || '';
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
        h('button', { class: 'icon-btn danger', title: 'Delete counter', onclick: () => confirmBox('Delete the counter "' + c.name + '"? Rule steps that use it will be removed.', 'Delete', () => change(() => {
          P.counters.splice(i, 1);
          P.rules.forEach(r => { if (r.when) r.when = r.when.filter(s => s.counter !== c.name); if (r.do) r.do = r.do.filter(s => s.counter !== c.name); });
        })) }, '×')));
    });
  }
  function cleanName(v) { return String(v || '').replace(/["\\{}]/g, '').trim().slice(0, 30); }
  function renameCounter(i, v) {
    const c = P.counters[i], old = c.name;
    v = cleanName(v);
    if (!v || v === old) { renderCounters(); return; }
    if (P.counters.some(x => x.name === v)) { alertBox('There is already a counter called "' + v + '".'); renderCounters(); return; }
    change(() => {
      c.name = v;
      const swap = s => String(s).split('{' + old + '}').join('{' + v + '}');
      P.rules.forEach(r => {
        (r.when || []).concat(r.do || []).forEach(s => { if (s.counter === old) s.counter = v; if (s.text != null) s.text = swap(s.text); });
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
    if (tab === 'level') renderLevelPane();
    if (tab === 'rules') renderRules();
    if (tab === 'code') renderCode();
  }
  function setTab(t) { tab = t; renderTabs(); }

  // ---------- level editor ----------
  function renderLevelPane() {
    const L = level(), bar = $('#levelBar');
    bar.innerHTML = '';
    bar.append(
      h('label', null, 'Size', h('input', { type: 'number', value: L.w, min: P.width, step: 48, title: 'Level width', onchange: e => change(() => { L.w = Math.max(P.width, Number(e.target.value) || P.width); }) }),
        '×', h('input', { type: 'number', value: L.h, min: P.height, step: 48, title: 'Level height', onchange: e => change(() => { L.h = Math.max(P.height, Number(e.target.value) || P.height); }) })),
      h('label', null, 'Background', h('input', { type: 'color', value: L.bg || '#8fd3ff', onchange: e => change(() => { L.bg = e.target.value; }) })),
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
    g.fillStyle = L.bg || '#8fd3ff'; g.fillRect(0, 0, L.w, L.h);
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
  function onStageDown(e) {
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
    if (!drag) {
      const p = worldPos(e), L = level(), si = sel.item && L.items.find(i => i.id === sel.item);
      let cur = hitItem(p) ? 'move' : 'default';
      if (si && itemThing(si).kind !== 'text') { const r = itemRect(si), hs = 10 / zoom; if (Math.abs(p.x - (r.x + r.w)) <= hs && Math.abs(p.y - (r.y + r.h)) <= hs) cur = 'nwse-resize'; }
      cv.style.cursor = cur; return;
    }
    const p = worldPos(e);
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
        h('label', { class: 'field' }, h('span', null, 'Game name'), h('input', { type: 'text', value: P.title, maxlength: 60, onchange: e => setTitle(e.target.value) })),
        h('label', { class: 'field' }, h('span', null, 'Screen size'), h('select', { onchange: e => change(() => {
          const [w, hh] = e.target.value.split('x').map(Number); P.width = w; P.height = hh;
          P.levels.forEach(l => { l.w = Math.max(l.w || w, w); l.h = Math.max(l.h || hh, hh); });
        }) }, sizes.map(s => h('option', { value: s[0], selected: s[0] === cur }, s[1]))))),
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
    return !!def && def.params.some(p => p.t === 'thing' && s[p.k] === id);
  }

  function thingPanel(t) {
    const kind = t.kind === 'text' ? 'text' : (t.art || '').startsWith('shape:') ? 'shape' : 'sprite';
    const nameInput = h('input', { type: 'text', value: t.name, maxlength: 30, 'aria-label': 'Thing name', onchange: e => renameThing(t, e.target.value) });
    const card = h('div', { class: 'prop-card' },
      h('div', { class: 'thing-head' }, thumb(t, 64), h('label', { class: 'field' }, h('span', null, 'Name'), nameInput)));
    if (kind === 'sprite') {
      card.append(h('div', { class: 'row', style: { marginBottom: '8px' } },
        h('button', { class: 'btn sm alt', onclick: () => artPicker(key => change(() => { t.art = key; if (!t.tile) { const s = A.size(key, P); t.w = s.w; t.h = s.h; } })) }, '🖼️ Change picture'),
        h('button', { class: 'btn sm alt', onclick: () => editPicture(t) }, '✏️ Draw on it')));
    }
    if (kind === 'shape') {
      card.append(h('label', { class: 'field' }, h('span', null, 'Colour'), h('input', { type: 'color', value: t.color || '#4cc9f0', onchange: e => change(() => { t.color = e.target.value; }) })),
        h('div', { class: 'row', style: { marginBottom: '8px' } }, h('button', { class: 'btn sm alt', onclick: () => artPicker(key => change(() => { t.art = key; })) }, '🖼️ Use a picture instead')));
    }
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
        kind === 'sprite' ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.tile, onchange: e => change(() => { t.tile = e.target.checked; }) }), 'Repeat the picture to fill its size (for ground and walls)') : null);
    }
    card.append(
      h('label', { class: 'field' }, h('span', null, 'Drawn'), h('select', { onchange: e => change(() => { t.layer = Number(e.target.value); }) },
        [[0, 'Behind (background)'], [1, 'In the middle'], [2, 'In front']].map(([v, l]) => h('option', { value: v, selected: (t.layer == null ? 1 : t.layer) === v }, l)))),
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!t.hidden, onchange: e => change(() => { t.hidden = e.target.checked; }) }), 'Starts hidden'));

    const powers = h('div', { class: 'prop-card' }, h('h2', null, '⚡ Powers'),
      (t.powers || []).length ? null : h('p', { class: 'hint' }, 'No powers yet. Powers make things move, jump, shoot or block others.'));
    (t.powers || []).forEach((p, i) => powers.append(powerCard(t, p, i)));
    powers.append(h('button', { class: 'btn sm go', onclick: () => powerPicker(t) }, '＋ Give it a power'));

    const uses = thingUses(t);
    const actions = h('div', { class: 'btn-stack' },
      h('button', { class: 'btn alt', onclick: () => placeInView(t) }, '＋ Put one in the level'),
      h('button', { class: 'btn alt', onclick: () => duplicateThing(t) }, '⧉ Make a copy of this thing'),
      h('button', { class: 'btn bad', onclick: () => deleteThing(t) }, '🗑 Delete this thing'),
      h('p', { class: 'hint' }, 'Used ' + uses.items + ' time' + (uses.items === 1 ? '' : 's') + ' in levels and ' + uses.steps + ' time' + (uses.steps === 1 ? '' : 's') + ' in rules.'));
    return h('div', null, card, powers, actions);
  }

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
    else input = h('input', { type: 'text', value: v || '', onchange: e => set(e.target.value) });
    return h('label', { class: 'field' }, h('span', null, s.label), input);
  }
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
  function renderRules() {
    const pane = $('#paneRules'); pane.innerHTML = '';
    const ctx = C.context(P);
    pane.append(h('div', { class: 'rules-intro' },
      h('div', null, h('h2', null, '⚡ Rules'),
        h('p', null, 'Rules make your game work. Each rule says ', h('b', { style: { color: 'var(--when)' } }, 'WHEN'), ' something happens, ', h('b', { style: { color: 'var(--do)' } }, 'DO'), ' these things. The game checks every rule, top to bottom, about 60 times a second.')),
      h('div', { class: 'row' },
        h('button', { class: 'btn go', onclick: () => change(() => { P.rules.push({ id: uid('r'), when: [], do: [] }); }) }, '＋ New rule'),
        h('button', { class: 'btn alt', title: 'Write a rule in JavaScript', onclick: () => change(() => { P.rules.push({ id: uid('r'), code: '// Your own JavaScript runs here, about 60 times a second.\n// Look at the Code tab for words you can use. Example:\n// if (keyPressed("M")) message("Hello!", 1);\n' }); }) }, '</> New code rule'))));
    if (!P.rules.length) pane.append(h('div', { class: 'empty', style: { padding: '24px' } }, 'No rules yet. Click ＋ New rule to make your first one.'));
    P.rules.forEach((r, i) => pane.append(ruleCard(r, i, ctx)));
  }

  function ruleCard(r, i, ctx) {
    const move = d => change(() => { const [x] = P.rules.splice(i, 1); P.rules.splice(i + d, 0, x); });
    const head = h('div', { class: 'rule-head' },
      h('span', { class: 'num' }, 'Rule ' + (i + 1)),
      h('input', { class: 'note', type: 'text', value: r.note || '', placeholder: 'Add a note about this rule…', onchange: e => change(() => { r.note = e.target.value; }) }),
      h('label', { class: 'check', title: 'Turn this rule on or off' }, h('input', { type: 'checkbox', checked: !r.off, onchange: e => change(() => { r.off = !e.target.checked; }) }), 'On'),
      h('button', { class: 'icon-btn', title: 'Move up', disabled: i === 0, onclick: () => move(-1) }, '↑'),
      h('button', { class: 'icon-btn', title: 'Move down', disabled: i === P.rules.length - 1, onclick: () => move(1) }, '↓'),
      h('button', { class: 'icon-btn', title: 'Copy this rule', onclick: () => change(() => { const c = JSON.parse(JSON.stringify(r)); c.id = uid('r'); P.rules.splice(i + 1, 0, c); }) }, '⧉'),
      r.code == null ? h('button', { class: 'icon-btn', title: 'Turn this rule into JavaScript code', onclick: () => toCode(r) }, '</>') : null,
      h('button', { class: 'icon-btn danger', title: 'Delete this rule', onclick: () => confirmBox('Delete rule ' + (i + 1) + '?', 'Delete', () => change(() => { P.rules.splice(i, 1); })) }, '🗑'));
    const card = h('div', { class: 'rule' + (r.off ? ' off' : ''), id: 'rule-' + r.id, 'data-num': i + 1 }, head);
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
    if (!r.when.length) when.append(h('div', { class: 'always' }, 'Always (add a When to choose when)'));
    r.when.forEach((s, k) => {
      if (k) when.append(h('div', { class: 'chip-and' }, 'AND'));
      when.append(stepChip(s, C.WHEN_BY[s.type], ctx, () => editStep('when', r, k), () => change(() => { r.when.splice(k, 1); })));
    });
    when.append(h('button', { class: 'add-step', onclick: () => stepPicker('when', r) }, '＋ When…'));
    const doCol = h('div', { class: 'rule-col do' }, h('div', { class: 'col-title' }, 'DO'));
    r.do.forEach((s, k) => doCol.append(stepChip(s, C.DO_BY[s.type], ctx, () => editStep('do', r, k), () => change(() => { r.do.splice(k, 1); }))));
    doCol.append(h('button', { class: 'add-step', onclick: () => stepPicker('do', r) }, '＋ Do…'));
    card.append(h('div', { class: 'rule-body' }, when, doCol));
    return card;
  }

  function stepBroken(s, def) {
    if (!def) return true;
    return def.params.some(p => (p.t === 'thing' && !thingById(s[p.k])) || (p.t === 'level' && !P.levels.some(l => l.id === s[p.k])) || (p.t === 'counter' && !P.counters.some(c => c.name === s[p.k])));
  }
  function stepChip(s, def, ctx, onEdit, onRemove) {
    if (!def) return h('div', { class: 'chip bad' }, 'Unknown step');
    const html = C.sentence(def, s, ctx, v => '<b>' + esc(v) + '</b>');
    return h('div', { class: 'chip' + (stepBroken(s, def) ? ' bad' : ''), onclick: onEdit, title: 'Click to change' },
      h('span', null, def.icon), h('span', { class: 'tx', html }),
      h('button', { class: 'icon-btn danger x', title: 'Remove', onclick: e => { e.stopPropagation(); onRemove(); } }, '×'));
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

  // Picking a When or Do step
  function stepPicker(kind, r) {
    const list = kind === 'when' ? C.WHEN : C.DO;
    const cats = [];
    list.forEach(d => { if (!cats.includes(d.cat)) cats.push(d.cat); });
    const ctx = C.context(P);
    const body = h('div', null);
    let dlg;
    cats.forEach(cat => {
      body.append(h('div', { class: 'pick-group' }, h('h3', null, cat), h('div', { class: 'pick-list' }, list.filter(d => d.cat === cat).map(d =>
        h('button', { class: 'pick', onclick: () => {
          dlg.close();
          const step = C.newStep(d);
          if (d.params.some(p => p.t === 'thing')) { const first = P.things[0]; d.params.filter(p => p.t === 'thing').forEach((p, n) => { step[p.k] = (P.things[n] || first || {}).id; }); }
          if (d.params.some(p => p.t === 'counter')) step.counter = (P.counters[0] || {}).name;
          if (d.params.some(p => p.t === 'level')) step.level = level().id;
          if (!d.params.length) { change(() => { r[kind].push(step); }); return; }
          stepForm(kind, d, step, s => change(() => { r[kind].push(s); }));
        } }, h('span', null, d.icon), h('span', null, C.sentence(d, {}, ctx, (v, p) => '…'.replace('…', p.t === 'thing' ? '(thing)' : p.t === 'counter' ? '(counter)' : '…'))))))));
    });
    dlg = dialog(kind === 'when' ? 'Pick a WHEN: what has to happen?' : 'Pick a DO: what should happen?', body, [], { wide: true });
  }
  function editStep(kind, r, k) {
    const s = r[kind][k], def = (kind === 'when' ? C.WHEN_BY : C.DO_BY)[s.type];
    if (!def || !def.params.length) return;
    stepForm(kind, def, JSON.parse(JSON.stringify(s)), ns => change(() => { r[kind][k] = ns; }));
  }
  function stepForm(kind, def, step, onSave) {
    const ctx = () => C.context(P);
    const preview = h('div', { class: 'preview-line' });
    const upd = () => { preview.innerHTML = (kind === 'when' ? 'When ' : 'Do: ') + C.sentence(def, step, ctx(), v => '<b>' + esc(v) + '</b>'); };
    const body = h('div', null);
    def.params.forEach(p => {
      const set = v => { step[p.k] = v; upd(); };
      let input;
      if (p.t === 'thing') {
        input = P.things.length ? thingSelect(step[p.k], set) : h('div', { class: 'hint' }, 'You need to make a thing first (＋ New thing).');
      } else if (p.t === 'key') input = keySelect(step[p.k], set);
      else if (p.t === 'num') input = h('input', { type: 'number', step: 'any', value: step[p.k], oninput: e => set(Number(e.target.value) || 0) });
      else if (p.t === 'text') input = h('input', { type: 'text', value: step[p.k] || '', oninput: e => set(e.target.value), style: { width: '100%' } });
      else if (p.t === 'op') input = h('select', { onchange: e => set(e.target.value) }, C.OPS.map(o => h('option', { value: o[0], selected: o[0] === step[p.k] }, o[0] + '  (' + o[1] + ')')));
      else if (p.t === 'level') input = h('select', { onchange: e => set(e.target.value) }, P.levels.map(l => h('option', { value: l.id, selected: l.id === step[p.k] }, l.name)));
      else if (p.t === 'edge') input = h('select', { onchange: e => set(e.target.value) }, C.EDGES.map(o => h('option', { value: o, selected: o === step[p.k] }, o === 'anywhere' ? 'anywhere in the level' : 'along the ' + o + ' of the screen')));
      else if (p.t === 'sound') input = h('div', { class: 'row' }, h('select', { onchange: e => { set(e.target.value); E.sfx(e.target.value); } }, C.SOUNDS.map(o => h('option', { value: o, selected: o === step[p.k] }, o))),
        h('button', { class: 'btn sm alt', type: 'button', onclick: () => E.sfx(step[p.k]) }, '▶ Hear it'));
      else if (p.t === 'counter') {
        input = h('div', { class: 'row' }, h('select', { onchange: e => set(e.target.value) }, P.counters.map(c => h('option', { value: c.name, selected: c.name === step[p.k] }, c.name))),
          h('button', { class: 'btn sm alt', type: 'button', onclick: () => addCounter(name => { set(name); dlg.close(); stepForm(kind, def, step, onSave); }) }, '＋ New counter'));
      }
      const labels = { a: 'Thing', b: 'Other thing', key: 'Key', sec: 'Seconds', counter: 'Counter', op: 'Compare', n: 'Number', pct: 'Percent', level: 'Level', sound: 'Sound', text: 'Words', x: 'X (across)', y: 'Y (down)', dist: 'Pixels', edge: 'Where', vx: 'Speed across (minus = left)', vy: 'Speed down (minus = up)' };
      body.append(h('label', { class: 'field' }, h('span', null, labels[p.k] || p.k), input));
      if (p.t === 'text') body.append(h('p', { class: 'hint' }, 'Tip: write {Score} (any counter name in curly brackets) to show its number. Press Enter for a new line in messages: type \\n.'));
    });
    body.append(preview); upd();
    const dlg = dialog(def.icon + ' ' + (kind === 'when' ? 'When' : 'Do'), body, [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Save', cls: 'go', onclick: () => {
        if (step.text != null) step.text = String(step.text).replace(/\\n/g, '\n');
        onSave(step);
      } }], { narrow: true });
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
    setTimeout(() => { const f = box.querySelector('.body input, .body select, .body textarea, footer .btn.go'); if (f) f.focus(); }, 30);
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
  function powerPicker(t) {
    let dlg;
    const has = type => (t.powers || []).some(p => p.type === type);
    const body = h('div', { class: 'pick-list' }, C.POWERS.map(d => h('button', { class: 'pick', disabled: has(d.type), onclick: () => {
      dlg.close();
      change(() => {
        const p = C.newPower(d);
        if (d.type === 'chase') { const target = P.things.find(x => x !== t && (x.powers || []).some(q => q.type === 'platformer' || q.type === 'topdown')) || P.things.find(x => x !== t); p.target = target ? target.id : null; }
        if (d.type === 'shooter') { const shot = P.things.find(x => x !== t && /laser|fire|shot|bullet|ball/i.test(x.name + ' ' + x.art)); p.shot = shot ? shot.id : null; }
        t.powers = t.powers || []; t.powers.push(p);
      });
    } }, h('span', { style: { fontSize: '1.3rem' } }, d.icon), h('span', null, h('b', null, d.name), h('small', null, d.desc)))));
    dlg = dialog('Give ' + t.name + ' a power', body, [], { wide: true });
  }

  // New thing
  function newThing() {
    let dlg;
    const body = h('div', null);
    const tabsRow = h('div', { class: 'tabs-small' });
    const content = h('div', null);
    const tabsList = [['lib', '🖼️ Picture library'], ['draw', '✏️ Draw my own'], ['upload', '📷 Upload a picture'], ['words', '🔤 Words'], ['shape', '🟦 Colour shape']];
    let cur = 'lib';
    const show = k => {
      cur = k; tabsRow.innerHTML = '';
      tabsList.forEach(([kk, label]) => tabsRow.append(h('button', { class: kk === cur ? 'on' : '', onclick: () => show(kk) }, label)));
      content.innerHTML = '';
      if (k === 'lib') content.append(libraryGrid(key => { dlg.close(); makeSpriteThing(key); }, false));
      if (k === 'draw') { dlg.close(); painter({ onSave: (src, grid) => { const key = addArt(src, grid === 16 ? 3 : 2, false, 'My drawing', grid); makeSpriteThing(key, 'Drawing'); } }); }
      if (k === 'upload') { dlg.close(); uploadPicture(key => makeSpriteThing(key, 'Picture')); }
      if (k === 'words') {
        const text = h('input', { type: 'text', value: 'Hello!', style: { width: '100%' } });
        content.append(h('label', { class: 'field' }, h('span', null, 'Words to show (write {Score} to show a counter)'), text),
          h('button', { class: 'btn go', onclick: () => { dlg.close(); const t = { id: uid('t'), name: uniqueThingName('Words'), kind: 'text', text: text.value || 'Hello!', size: 28, color: '#ffffff', layer: 2, w: 100, h: 36, powers: [] }; change(() => { P.things.push(t); sel = { item: null, thing: t.id }; }); placeInView(t); } }, 'Make it'));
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
  function artPicker(onPick) {
    let dlg;
    const body = h('div', null, h('div', { class: 'row', style: { marginBottom: '10px' } },
      h('button', { class: 'btn sm alt', onclick: () => { dlg.close(); uploadPicture(onPick); } }, '📷 Upload a picture'),
      h('button', { class: 'btn sm alt', onclick: () => { dlg.close(); painter({ onSave: (src, grid) => onPick(addArt(src, grid === 16 ? 3 : 2, false, 'My drawing', grid)) }); } }, '✏️ Draw a new one')),
      libraryGrid(key => { dlg.close(); onPick(key); }, true));
    dlg = dialog('Pick a picture', body, [], { wide: true });
  }
  const SHAPE_COLOURS = ['#4cc9f0', '#f72585', '#ffb703', '#06d6a0', '#8338ec', '#fb5607'];
  function makeSpriteThing(key, baseName) {
    const def = A.byKey[key];
    const s = A.size(key, P);
    const t = { id: uid('t'), name: uniqueThingName(baseName || A.name(key, P)), kind: 'sprite', art: key, w: s.w, h: s.h, tile: false, layer: 1, powers: [] };
    if (key.startsWith('shape:')) t.color = SHAPE_COLOURS[P.things.length % SHAPE_COLOURS.length];
    if (def && def.cat === 'Tiles') { t.tile = true; t.w = 48; t.h = 48; t.layer = 0; if (key !== 'spikes' && key !== 'lava' && key !== 'water') t.powers.push(C.newPower(C.POWER_BY.solid)); }
    if (def && def.cat === 'Scenery') t.layer = 0;
    change(() => { P.things.push(t); sel = { item: null, thing: t.id }; });
    if (tab === 'level') placeInView(t);
  }
  function addArt(src, scale, smooth, name, grid) {
    const id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    P.art[id] = { src, scale, smooth: !!smooth, name: name || 'My picture', grid: grid || 0 };
    return 'c:' + id;
  }
  let pendingUpload = null;
  function uploadPicture(onKey) {
    pendingUpload = onKey;
    $('#fileImage').value = '';
    $('#fileImage').click();
  }
  function onImageChosen(file) {
    if (!file || !pendingUpload) return;
    const cb = pendingUpload; pendingUpload = null;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 160, k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = h('canvas', { width: Math.max(1, Math.round(img.width * k)), height: Math.max(1, Math.round(img.height * k)) });
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      const key = addArt(cv.toDataURL('image/png'), 1, true, file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Picture');
      A.get(key, P); // start loading
      setTimeout(() => cb(key), 60);
    };
    img.onerror = () => { URL.revokeObjectURL(url); alertBox('That file is not a picture this browser can open.'); };
    img.src = url;
  }

  // Draw on a thing's picture: starts the painter from its current picture.
  function editPicture(t) {
    let from = null, grid = 16;
    const key = t.art || '';
    if (A.byKey[key]) from = A.pixels(key);
    else if (key.startsWith('c:')) {
      const a = P.art[key.slice(2)], img = A.get(key, P);
      if (a && a.grid && img) { grid = a.grid; from = readPixels(img, grid); }
      else { alertBox('Uploaded photos cannot be drawn on here. Pick ✏️ Draw a new one instead.'); return; }
    }
    painter({ grid, from, onSave: (src, g2) => change(() => {
      const nk = addArt(src, g2 === 16 ? 3 : 2, false, t.name + ' drawing', g2);
      t.art = nk;
      if (!t.tile) { const img = new Image(); img.src = src; }
    }) });
  }
  function readPixels(img, grid) {
    const cv = h('canvas', { width: grid, height: grid }), g = cv.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, grid, grid).data, rows = [];
    for (let y = 0; y < grid; y++) { const r = []; for (let x = 0; x < grid; x++) { const i = (y * grid + x) * 4; r.push(d[i + 3] > 20 ? '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('') : null); } rows.push(r); }
    return rows;
  }

  // Pixel painter
  const PALETTE = ['#1d1b2e', '#ffffff', '#9aa7b8', '#5d6b7e', '#e43b44', '#ff8fb1', '#ff7b1c', '#ffd23f', '#5ec24a', '#2e8a45', '#3ad6e8', '#3e7bd6', '#2b2d5b', '#8b5cf6', '#9a6236', '#5a3a22', '#f7c59f', '#e9b48a'];
  function painter(opts) {
    let grid = opts.grid || 16;
    let px = opts.from ? opts.from.map(r => r.slice(0, grid)) : null;
    const blank = n => Array.from({ length: n }, () => Array(n).fill(null));
    if (!px || px.length !== grid) px = blank(grid);
    let colour = PALETTE[0], tool = 'pen';
    const hist = [];
    const cv = h('canvas', { class: 'grid', width: 384, height: 384 });
    const g = cv.getContext('2d');
    const cell = () => 384 / grid;
    function paint() {
      g.clearRect(0, 0, 384, 384);
      const c = cell();
      for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) if (px[y][x]) { g.fillStyle = px[y][x]; g.fillRect(x * c, y * c, c, c); }
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.beginPath();
      for (let i = 1; i < grid; i++) { g.moveTo(i * c + 0.5, 0); g.lineTo(i * c + 0.5, 384); g.moveTo(0, i * c + 0.5); g.lineTo(384, i * c + 0.5); }
      g.stroke();
    }
    const cellAt = e => { const r = cv.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * grid), y: Math.floor((e.clientY - r.top) / r.height * grid) }; };
    function fill(x, y, to) {
      const from = px[y][x]; if (from === to) return;
      const stack = [[x, y]];
      while (stack.length) { const [a, b] = stack.pop(); if (a < 0 || b < 0 || a >= grid || b >= grid || px[b][a] !== from) continue; px[b][a] = to; stack.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    }
    let down = false;
    function apply(e) {
      const { x, y } = cellAt(e);
      if (x < 0 || y < 0 || x >= grid || y >= grid) return;
      if (tool === 'pen') px[y][x] = colour;
      else if (tool === 'erase') px[y][x] = null;
      else if (tool === 'fill') fill(x, y, colour);
      else if (tool === 'pick' && px[y][x]) { colour = px[y][x]; tool = 'pen'; drawTools(); }
      paint();
    }
    cv.addEventListener('pointerdown', e => { hist.push(JSON.stringify(px)); if (hist.length > 50) hist.shift(); down = true; cv.setPointerCapture(e.pointerId); apply(e); });
    cv.addEventListener('pointermove', e => { if (down && (tool === 'pen' || tool === 'erase')) apply(e); });
    cv.addEventListener('pointerup', () => { down = false; });
    const tools = h('div', null);
    const custom = h('input', { type: 'color', value: '#ff00ff', title: 'Any colour', oninput: e => { colour = e.target.value; tool = tool === 'erase' ? 'pen' : tool; drawTools(); } });
    function drawTools() {
      tools.innerHTML = '';
      tools.append(h('div', { class: 'tool-row' }, [['pen', '✏️ Pen'], ['erase', '🧽 Eraser'], ['fill', '🪣 Fill'], ['pick', '💧 Pick colour']].map(([k, l]) => h('button', { class: 'btn sm alt' + (tool === k ? ' on' : ''), onclick: () => { tool = k; drawTools(); } }, l))),
        h('div', { class: 'palette' }, PALETTE.map(c => h('button', { class: c === colour ? 'on' : '', style: { background: c }, title: c, onclick: () => { colour = c; if (tool === 'erase' || tool === 'pick') tool = 'pen'; drawTools(); } }))),
        h('label', { class: 'row', style: { marginBottom: '10px' } }, custom, 'Any colour'),
        h('div', { class: 'tool-row' },
          h('button', { class: 'btn sm alt', onclick: () => { if (hist.length) { px = JSON.parse(hist.pop()); paint(); } } }, '↶ Undo'),
          h('button', { class: 'btn sm alt', onclick: () => { hist.push(JSON.stringify(px)); px = blank(grid); paint(); } }, 'Clear'),
          h('button', { class: 'btn sm alt', onclick: () => { hist.push(JSON.stringify(px)); px = px.map(r => r.slice().reverse()); paint(); } }, '↔ Flip')),
        h('label', { class: 'field' }, h('span', null, 'Grid'), h('select', { onchange: e => {
          const n = Number(e.target.value); hist.push(JSON.stringify(px));
          const old = px, k = n / grid; px = blank(n);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const oy = Math.floor(y / k), ox = Math.floor(x / k); px[y][x] = old[oy] && old[oy][ox] !== undefined ? old[oy][ox] : null; }
          grid = n; paint();
        } }, h('option', { value: 16, selected: grid === 16 }, '16 × 16 (chunky)'), h('option', { value: 32, selected: grid === 32 }, '32 × 32 (detailed)'))),
        h('label', { class: 'field' }, h('span', null, 'Start from a library picture'), h('select', { onchange: e => {
          if (!e.target.value) return;
          hist.push(JSON.stringify(px));
          const p16 = A.pixels(e.target.value), k = grid / 16;
          px = blank(grid);
          for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) px[y][x] = p16[Math.floor(y / k)][Math.floor(x / k)];
          paint(); e.target.value = '';
        } }, h('option', { value: '' }, '(choose…)'), A.LIB.map(d => h('option', { value: d.key }, d.name)))));
    }
    drawTools(); paint();
    dialog('✏️ Draw a picture', h('div', { class: 'painter' }, cv, tools), [
      { label: 'Cancel', cls: 'alt' },
      { label: 'Use this picture', cls: 'go', onclick: () => {
        if (!px.some(r => r.some(Boolean))) { alertBox('The picture is empty. Draw something first!'); return false; }
        const out = h('canvas', { width: grid, height: grid }), og = out.getContext('2d');
        for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) if (px[y][x]) { og.fillStyle = px[y][x]; og.fillRect(x, y, 1, 1); }
        opts.onSave(out.toDataURL('image/png'), grid);
      } }], { wide: true });
  }

  // ---------- my games ----------
  function gamesDialog(first) {
    let dlg;
    const body = h('div', null,
      first ? h('img', { src: 'img/logo.png', alt: "Mr. Morris's Game Studio", class: 'welcome-logo' }) : null,
      first ? h('p', null, 'Welcome! Pick a starter game to pull apart and change, or start from nothing.') : null,
      h('h3', null, 'Start a new game'),
      h('div', { class: 'templates' }, T.LIST.map(tp => h('button', { class: 'tpl', onclick: () => { dlg.close(); if (P) saveNow(); openGame(tp.make()); } },
        h('div', { class: 'ic' }, tp.icon), h('b', null, tp.name), h('small', null, tp.desc)))));
    const games = listGames();
    if (games.length) {
      body.append(h('h3', null, 'My games on this computer'));
      const list = h('div', { class: 'game-list' });
      games.forEach(gm => list.append(h('div', { class: 'game-row' + (P && gm.id === P.id ? ' on' : '') },
        h('span', { class: 't' }, gm.title || 'My Game', ' ', h('small', null, new Date(gm.updated).toLocaleString())),
        h('button', { class: 'btn sm go', onclick: () => { const gg = loadGame(gm.id); if (!gg) { alertBox('That game could not be opened.'); return; } dlg.close(); if (P) saveNow(); openGame(gg); } }, 'Open'),
        h('button', { class: 'btn sm alt', onclick: () => { const gg = loadGame(gm.id); if (!gg) return; gg.id = uid('g'); gg.title = (gg.title || 'My Game') + ' copy'; dlg.close(); if (P) saveNow(); openGame(gg); } }, 'Copy'),
        h('button', { class: 'btn sm bad', onclick: () => confirmBox('Delete "' + (gm.title || 'My Game') + '" from this computer? This cannot be undone.', 'Delete', () => {
          localStorage.removeItem(KEY(gm.id));
          localStorage.setItem(IDX, JSON.stringify(listGames().filter(x => x.id !== gm.id)));
          dlg.close();
          if (P && gm.id === P.id) { const rest = listGames(); if (rest.length) openGame(loadGame(rest[0].id)); else { P = null; gamesDialog(true); return; } }
          gamesDialog();
        }) }, '🗑'))));
      body.append(list);
    }
    body.append(h('p', { class: 'hint', style: { marginTop: '14px' } }, 'Games are saved in this browser on this computer. To keep a copy somewhere else, use 💾 Save ▸ Download project file.'));
    dlg = dialog(first ? '🎮 Welcome to Mr. Morris\'s Game Studio' : '📁 My games', body, [], { wide: true, noClose: !P });
  }

  // ---------- play ----------
  let SRC = null;
  async function sources() {
    if (SRC) return SRC;
    const get = f => fetch('js/' + f + '.js?v=' + VER).then(r => { if (!r.ok) throw new Error(f); return r.text(); });
    const [a, c, e] = await Promise.all([get('art'), get('catalog'), get('engine')]);
    SRC = [a, c, e].map(s => s.replace(/<\/script/gi, '<\\/script'));
    return SRC;
  }
  function playerHTML(project, opts, src) {
    const json = JSON.stringify(project).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + esc(project.title || 'My Game') + '</title>' +
      '<style>html,body{margin:0;height:100%;background:#0c0a20;overflow:hidden}canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);image-rendering:pixelated;outline:none;touch-action:none}</style>' +
      '</head><body><canvas id="game" tabindex="0"></canvas>' +
      '<script>' + src[0] + '<\/script><script>' + src[1] + '<\/script><script>' + src[2] + '<\/script>' +
      '<script>(function(){var P=' + json + ';var O=' + JSON.stringify(opts || {}) + ';var cv=document.getElementById("game");' +
      'function fit(){var w=P.width||800,h=P.height||450,s=Math.min(innerWidth/w,innerHeight/h);cv.style.width=w*s+"px";cv.style.height=h*s+"px";}addEventListener("resize",fit);fit();' +
      'function tell(m){try{parent.postMessage(m,"*")}catch(e){}}' +
      'O.onError=function(i){tell({mmgs:"error",message:i.message,rule:i.rule||0})};' +
      'addEventListener("error",function(e){tell({mmgs:"error",message:e.message,rule:0})});' +
      'addEventListener("keydown",function(e){if(e.key==="Escape")tell({mmgs:"esc"})});' +
      'GS_ART.preload(P).then(function(){window.game=GS_ENGINE.start(P,cv,O);});})();<\/script></body></html>';
  }
  async function play(startLevel) {
    let src;
    try { src = await sources(); } catch (e) { alertBox('The game player could not load. Check your internet connection and try again.'); return; }
    const opts = { startLevel: startLevel || 0, title: startLevel == null };
    const frame = h('iframe', { class: 'play-frame', sandbox: 'allow-scripts', title: 'Your game' });
    const problem = h('div', { class: 'problem', hidden: true });
    const close = () => { back.remove(); window.removeEventListener('message', onMsg); document.removeEventListener('keydown', onKey, true); };
    const restart = () => { problem.hidden = true; frame.srcdoc = playerHTML(P, opts, src); setTimeout(() => frame.focus(), 100); };
    const back = h('div', { class: 'play-back' },
      h('div', { class: 'play-bar' }, h('b', null, '▶ ' + (P.title || 'My Game') + (startLevel != null ? ' (from ' + P.levels[startLevel].name + ')' : '')),
        h('span', { class: 'hint', style: { color: '#b9b3e6', margin: 0 } }, 'Esc to stop'),
        h('button', { class: 'btn sm alt', onclick: restart }, '↻ Start over'),
        h('button', { class: 'btn sm go', onclick: close }, '■ Stop and edit')),
      problem, frame);
    function onMsg(e) {
      if (e.source !== frame.contentWindow || !e.data) return;
      if (e.data.mmgs === 'esc') { close(); return; }
      if (e.data.mmgs !== 'error') return;
      const n = e.data.rule;
      problem.innerHTML = '';
      problem.append(h('span', { style: { flex: 1 } }, '⚠ ' + (n ? 'Problem in rule ' + n + ': ' : 'Problem: ') + e.data.message));
      if (n) problem.append(h('button', { class: 'btn sm', onclick: () => { close(); goToRule(n); } }, 'Show me rule ' + n));
      problem.hidden = false;
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey, true);
    document.body.append(back);
    restart();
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
    } else if (act === 'open') {
      $('#fileOpen').value = ''; $('#fileOpen').click();
    }
  }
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
      openGame(g);
    };
    r.readAsText(file);
  }

  // ---------- wiring ----------
  function init() {
    A.onload = () => { if (P) { renderThings(); drawLevel(); } };
    document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
    $('#btnGames').addEventListener('click', () => gamesDialog());
    $('#gameTitle').addEventListener('change', e => setTitle(e.target.value));
    $('#gameTitle').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
    $('#btnUndo').addEventListener('click', () => restore(undo, redo));
    $('#btnRedo').addEventListener('click', () => restore(redo, undo));
    $('#btnPlay').addEventListener('click', () => play());
    $('#btnSave').addEventListener('click', e => { e.stopPropagation(); const m = $('#saveMenu'); m.hidden = !m.hidden; $('#btnSave').setAttribute('aria-expanded', String(!m.hidden)); });
    $('#saveMenu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) saveMenu(b.dataset.act); });
    document.addEventListener('click', () => { $('#saveMenu').hidden = true; });
    $('#fileOpen').addEventListener('change', e => onProjectFile(e.target.files[0]));
    $('#fileImage').addEventListener('change', e => onImageChosen(e.target.files[0]));
    $('#addThing').addEventListener('click', newThing);
    $('#addCounter').addEventListener('click', () => addCounter());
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
      if (openDialogs.length) {
        if (e.key === 'Escape') { const d = openDialogs[openDialogs.length - 1]; if (!d.noClose) d.close(); }
        return;
      }
      if (document.querySelector('.play-back')) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === 'Enter') { e.preventDefault(); play(); return; }
      if (typing) return;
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
    window.addEventListener('beforeunload', () => { if (P) saveNow(); });

    const last = localStorage.getItem('mmgs.last');
    const g = last && loadGame(last);
    if (g) { openGame(g); }
    else { gamesDialog(true); }
    // Pictures drawn or uploaded load in the background; redraw when ready.
    if (P) A.preload(P).then(() => { renderThings(); drawLevel(); });
  }

  // For tests and for the next stages.
  window.GS_EDITOR = { get project() { return P; }, openGame, play, compile: () => C.compile(P) };
  init();
})();
