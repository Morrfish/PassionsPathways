import { BEADS, BEAD } from './palette.js';
import { PATTERNS } from './patterns.js';
import { drawThumb, drawChart } from './render.js';
import { Board } from './board.js';
import { convertImage } from './convert.js';
import { sfx, setSound } from './sound.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// ---------- storage ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('bb.' + k)) ?? d; } catch { return d; } },
  set(k, v) {
    try { localStorage.setItem('bb.' + k, JSON.stringify(v)); return true; }
    catch { toast('Storage is full: remove some pieces from My Collection'); return false; }
  },
};
const enc = cells => cells.map(c => c || '').join(',');
const dec = s => s.split(',').map(c => c || null);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function fromRows(p) {
  const h = p.rows.length, w = Math.max(...p.rows.map(r => r.length));
  const cells = [];
  for (const r of p.rows) for (let x = 0; x < w; x++) { const ch = r[x] || '.'; cells.push(ch === '.' || ch === ' ' ? null : p.key[ch] || null); }
  return { id: p.id, name: p.name, category: p.category, w, h, cells };
}
const builtIn = PATTERNS.map(fromRows);
const mine = () => store.get('mine', []).map(p => ({ ...p, category: 'Mine', cells: dec(p.cells) }));
const allPatterns = () => [...mine(), ...builtIn];
const collection = () => store.get('collection', []);
const settings = Object.assign({ guide: true, auto: true, sound: true }, store.get('settings', {}));
setSound(settings.sound);

// ---------- screens ----------
function show(id) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  if (id !== 'board') board.stop();
  if (id !== 'viewer') viewer?.stop();
}
window.addEventListener('popstate', () => { if (!$('#home').classList.contains('active')) leaveToHome(true); });

function toast(msg, ms = 1800) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
}
function modal(html, bind) {
  $('#modalCard').innerHTML = html;
  $('#modal').classList.add('open');
  bind?.($('#modalCard'));
}
function closeModal() { $('#modal').classList.remove('open'); }
$('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !$('#modal').dataset.lock) closeModal(); });

// ---------- home tabs ----------
let activeTab = 'patterns';
$$('.tab').forEach(b => b.onclick = () => setTab(b.dataset.tab));
function setTab(t) {
  activeTab = t;
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  $$('.tabpane').forEach(p => p.classList.toggle('active', p.id === 'tab-' + t));
  if (t === 'patterns') renderPatterns();
  if (t === 'collection') renderCollection();
}

let cat = 'All';
$('#patSearch').addEventListener('input', () => renderPatterns());
function renderPatterns() {
  const pats = allPatterns();
  const ORDER = ['Mine', 'Holidays', 'Cute', 'Animals', 'Sea Life', 'Fantasy', 'Space', 'Food', 'Sweets', 'Nature', 'Sports', 'Vehicles', 'Things'];
  const rank = c => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i; };
  const count = {};
  pats.forEach(p => { count[p.category] = (count[p.category] || 0) + 1; });
  const cats = ['All', ...Object.keys(count).sort((a, b) => rank(a) - rank(b))];
  count.All = pats.length;
  if (!cats.includes(cat)) cat = 'All';
  $('#catChips').innerHTML = cats.map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-c="${c}">${c} <small>${count[c]}</small></button>`).join('');
  $$('#catChips .chip').forEach(b => b.onclick = () => { cat = b.dataset.c; $('#patSearch').value = ''; renderPatterns(); });
  const q = $('#patSearch').value.trim().toLowerCase();
  const wip = store.get('wip', {});
  const made = new Set(collection().map(c => c.src));
  const grid = $('#patternGrid');
  grid.innerHTML = '';
  const shown = pats.filter(p => q ? (p.name + ' ' + p.category + ' ' + p.id.replace(/-/g, ' ')).toLowerCase().includes(q) : (cat === 'All' || p.category === cat));
  if (!shown.length) grid.innerHTML = '<p class="empty">No patterns match that. Try another word.</p>';
  for (const p of shown) {
    const beads = p.cells.filter(Boolean).length, colors = new Set(p.cells.filter(Boolean)).size;
    const card = document.createElement('button');
    card.className = 'pcard';
    let badge = '';
    if (wip[p.id]) {
      const placed = dec(wip[p.id]); let ok = 0;
      p.cells.forEach((c, i) => { if (c && placed[i] === c) ok++; });
      badge = `<span class="badge">${Math.floor(ok / beads * 100)}% done</span>`;
    } else if (made.has(p.id)) badge = '<span class="badge done">Made ✓</span>';
    const stars = beads < 150 ? '★' : beads < 300 ? '★★' : '★★★';
    card.innerHTML = `<canvas></canvas>${badge}<b>${esc(p.name)}</b><small>${p.w}×${p.h} · ${beads} beads · ${colors} colors · ${stars}</small>`;
    if (p.category === 'Mine') {
      const del = document.createElement('span');
      del.className = 'del'; del.textContent = '×'; del.title = 'Delete pattern'; del.setAttribute('role', 'button');
      del.onclick = e => { e.stopPropagation(); if (confirm(`Delete the pattern "${p.name}"?`)) { store.set('mine', store.get('mine', []).filter(m => m.id !== p.id)); renderPatterns(); } };
      card.appendChild(del);
    }
    drawThumb(card.querySelector('canvas'), p, wip[p.id] ? { cells: dec(wip[p.id]), ghost: true } : {});
    card.onclick = () => openBoard({ kind: 'pattern', pat: p });
    grid.appendChild(card);
  }
}

function renderCollection() {
  const col = collection();
  $('#colCount').textContent = col.length;
  $('#colEmpty').style.display = col.length ? 'none' : '';
  const grid = $('#colGrid'); grid.innerHTML = '';
  for (const c of col.slice().reverse()) {
    const piece = { w: c.w, h: c.h, cells: dec(c.cells) };
    const card = document.createElement('button');
    card.className = 'pcard';
    card.innerHTML = `<canvas></canvas><b>${esc(c.name)}</b><small>${new Date(c.date).toLocaleDateString()} · ${piece.cells.filter(Boolean).length} beads · tap for 3D</small><span class="del" role="button" title="Remove">×</span>`;
    drawThumb(card.querySelector('canvas'), piece, { fused: true });
    card.querySelector('.del').onclick = e => {
      e.stopPropagation();
      if (!confirm(`Remove "${c.name}" from your collection?`)) return;
      store.set('collection', collection().filter(x => x.id !== c.id)); renderCollection();
    };
    card.onclick = () => openViewer(c);
    grid.appendChild(card);
  }
}

// free design sizes
const FREE = [['Little', 15, 15], ['Square', 29, 29], ['Tall', 22, 32], ['Big', 40, 40], ['Huge', 58, 58]];
$('#freeSizes').innerHTML = FREE.map(([n, w, h], k) => `<button class="pcard" data-k="${k}"><canvas></canvas><b>${n}</b><small>${w}×${h} pegs</small></button>`).join('');
$$('#freeSizes .pcard').forEach(b => {
  const [n, w, h] = FREE[b.dataset.k];
  const demo = { w, h, cells: new Array(w * h).fill(null) };
  drawThumb(b.querySelector('canvas'), demo, { px: 140 });
  const x = b.querySelector('canvas').getContext('2d'); // draw a pale board
  x.fillStyle = '#d6e4ea';
  const n2 = Math.max(w, h), cs = b.querySelector('canvas').width * 0.9 / n2;
  x.fillRect((b.querySelector('canvas').width - cs * w) / 2, (b.querySelector('canvas').height - cs * h) / 2, cs * w, cs * h);
  b.onclick = () => {
    const id = 'free-' + w + 'x' + h;
    openBoard({ kind: 'free', pat: { id, name: n + ' design', w, h, cells: new Array(w * h).fill(null) } });
  };
});

// ---------- board ----------
const board = new Board($('#boardCanvas'), {
  onChange: () => updateBoardUI(),
  onColorDone: code => {
    sfx('done');
    const s = board.stats();
    if (s.complete) return finishReady();
    toast(`${BEAD[code].name} all done!`);
    if (settings.auto) {
      const next = board.firstUnfinished();
      if (next) setTimeout(() => { board.setColor(next); renderPalette(); toast(`Next color: ${BEAD[next].name} (${next})`); }, 500);
    }
  },
});
let session = null, extraColors = [], saveTimer = 0;

function openBoard(sess) {
  session = sess;
  extraColors = [];
  const wip = store.get('wip', {});
  const placed = wip[sess.pat.id] ? dec(wip[sess.pat.id]) : null;
  board.current = null;
  show('board');
  history.pushState({ s: 'board' }, '');
  board.guide = settings.guide; board.peek = false;
  $('#mGuide').checked = settings.guide; $('#mPeek').checked = false;
  $('#mAuto').checked = settings.auto; $('#mSound').checked = settings.sound;
  $('#mPeek').closest('label').style.display = sess.kind === 'free' ? 'none' : '';
  $('#mGuide').closest('label').style.display = sess.kind === 'free' ? 'none' : '';
  $('#mAuto').closest('label').style.display = sess.kind === 'free' ? 'none' : '';
  $('#mChart').style.display = sess.kind === 'free' ? 'none' : '';
  $('#mAllColors').style.display = sess.kind === 'free' ? 'none' : '';
  board.load(sess.pat, placed, sess.kind === 'free');
  setToolUI('tweezers');
  $('.tool[data-tool=magic] span').textContent = sess.kind === 'free' ? 'Fill' : 'Bead pen';
  $('.tool[data-tool=magic]').title = sess.kind === 'free' ? 'Fill an area with one color' : 'Bead pen: drag to fill the lit spots';
  board.start();
  renderPalette();
  if (sess.kind === 'pattern' && !placed) {
    setTimeout(() => toast(`Place the ${BEAD[board.current].name} beads on the glowing spots`, 2600), 300);
  }
}

function paletteCodes() {
  if (session.kind === 'free') return BEADS.map(b => b.code);
  const counts = {};
  for (const c of session.pat.cells) if (c) counts[c] = (counts[c] || 0) + 1;
  return [...Object.keys(counts).sort((a, b) => counts[b] - counts[a]), ...extraColors.filter(c => !counts[c])];
}
function renderPalette() {
  const pal = $('#palette');
  pal.innerHTML = '';
  for (const code of paletteCodes()) {
    const b = document.createElement('button');
    b.className = 'sw'; b.dataset.code = code; b.title = BEAD[code].name;
    b.style.setProperty('--c', BEAD[code].hex);
    b.innerHTML = `<span class="dot"></span><span class="code">${code}</span><span class="cnt"></span>`;
    b.onclick = () => { board.setColor(code); if (board.tool === 'eraser' || board.tool === 'move') setToolUI('tweezers'); };
    pal.appendChild(b);
  }
  updateBoardUI();
}
function updateBoardUI() {
  if (!session) return;
  const free = session.kind === 'free';
  const cur = board.current, b = BEAD[cur];
  $('#lcdSw').style.color = b.hex;
  $('#lcdCode').textContent = cur;
  $('#lcdName').textContent = b.name;
  const s = board.stats();
  if (free) {
    $('#lcdLeft').textContent = `${s.placed} beads`;
    $('#progBar').style.width = '0'; $('#progTxt').textContent = session.pat.name;
  } else {
    const left = board.remaining(cur);
    $('#lcdLeft').innerHTML = board.total(cur) ? (left ? `${left}<span class="lcd-word"> left</span>` : '✓<span class="lcd-word"> done</span>') : '<span class="lcd-word">not in pattern</span>';
    const pct = Math.floor(s.correct / s.total * 100);
    $('#progBar').style.width = pct + '%';
    $('#progTxt').textContent = pct + '%' + (s.wrong ? ` · ${s.wrong} to fix` : '');
  }
  for (const el of $$('#palette .sw')) {
    const code = el.dataset.code;
    el.classList.toggle('active', code === cur);
    if (!free) {
      const tot = board.total(code), left = board.remaining(code);
      el.querySelector('.cnt').textContent = tot ? (left ? left : '✓') : '';
      el.classList.toggle('done', tot > 0 && left === 0);
    }
  }
  const act = $('#palette .sw.active');
  if (act && board._lastScrolled !== cur) { act.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); board._lastScrolled = cur; }
  $('#bUndo').disabled = !board.undoStack.length;
  $('#bRedo').disabled = !board.redoStack.length;
  $('#bFinish').classList.toggle('ready', s.complete);
  clearTimeout(saveTimer); saveTimer = setTimeout(saveWip, 600);
}
function saveWip() {
  if (!session || board.fuseRow >= 0) return;
  const wip = store.get('wip', {});
  if (board.placed.some(Boolean)) wip[session.pat.id] = enc(board.placed);
  else delete wip[session.pat.id];
  store.set('wip', wip);
}

function setToolUI(t) {
  board.setTool(t);
  $$('#tools .tool[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === t));
}
$$('#tools .tool[data-tool]').forEach(b => b.onclick = () => setToolUI(b.dataset.tool));
$('#zIn').onclick = () => board.zoom(1.3);
$('#zOut').onclick = () => board.zoom(1 / 1.3);
$('#zFit').onclick = () => board.fit();
$('#bUndo').onclick = () => board.undo();
$('#bRedo').onclick = () => board.redo();
$('#bBack').onclick = () => history.back();
$('#bMenu').onclick = e => { e.stopPropagation(); $('#bMenuPop').classList.toggle('open'); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('#bMenuPop,#bMenu')) $('#bMenuPop').classList.remove('open'); });
$('#mGuide').onchange = e => { board.guide = settings.guide = e.target.checked; board.lit = null; store.set('settings', settings); };
$('#mPeek').onchange = e => { board.peek = e.target.checked; board.dirty = true; };
$('#mAuto').onchange = e => { settings.auto = e.target.checked; store.set('settings', settings); };
$('#mSound').onchange = e => { settings.sound = e.target.checked; setSound(settings.sound); store.set('settings', settings); };
$('#mClear').onclick = () => { if (confirm('Take every bead off the board?')) { board.clearAll(); $('#bMenuPop').classList.remove('open'); } };
$('#mChart').onclick = () => { $('#bMenuPop').classList.remove('open'); showChart(session.pat); };
$('#mAllColors').onclick = () => {
  $('#bMenuPop').classList.remove('open');
  modal(`<h2>Pick any color</h2><p>Colors that are not in the pattern will show a red circle, but you can still use them.</p><div class="allcolors">${BEADS.map(b => `<button class="sw" data-code="${b.code}" style="--c:${b.hex}" title="${b.name}"><span class="dot"></span><span class="code">${b.code}</span><span class="cnt">${b.name}</span></button>`).join('')}</div><button class="btn" data-x>Close</button>`, card => {
    card.querySelector('[data-x]').onclick = closeModal;
    card.querySelectorAll('.sw').forEach(s => s.onclick = () => {
      const code = s.dataset.code;
      if (!paletteCodes().includes(code)) extraColors.push(code);
      board.setColor(code); renderPalette(); closeModal();
    });
  });
};
window.addEventListener('keydown', e => {
  if (!$('#board').classList.contains('active') || e.target.tagName === 'INPUT') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? board.redo() : board.undo(); }
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); board.redo(); }
  else if (e.key === 't') setToolUI('tweezers');
  else if (e.key === 'b' || e.key === 'f') setToolUI('magic');
  else if (e.key === 'e') setToolUI('eraser');
  else if (e.key === 'm') setToolUI('move');
  else if (e.key === '+' || e.key === '=') board.zoom(1.3);
  else if (e.key === '-') board.zoom(1 / 1.3);
});

function showChart(pat) {
  const counts = {};
  pat.cells.forEach(c => { if (c) counts[c] = (counts[c] || 0) + 1; });
  const legend = Object.keys(counts).sort((a, b) => counts[b] - counts[a])
    .map(c => `<span class="lg"><i style="background:${BEAD[c].hex}"></i>${c} ${BEAD[c].name} × ${counts[c]}</span>`).join('');
  modal(`<h2>${esc(pat.name)} chart</h2><p>${pat.w} × ${pat.h} pegs. Thick lines every 5 pegs.</p><div class="chart"><canvas></canvas></div><div class="legend">${legend}</div><div class="row-btns"><button class="btn" data-dl>Download chart</button><button class="btn primary" data-x>Close</button></div>`, card => {
    const cv = card.querySelector('canvas'); drawChart(cv, pat);
    card.querySelector('[data-x]').onclick = closeModal;
    card.querySelector('[data-dl]').onclick = () => download(cv.toDataURL('image/png'), slug(pat.name) + '-chart.png');
  });
}

// ---------- finishing & ironing ----------
function finishReady() {
  sfx('win'); confetti();
  modal(`<h2>You did it! 🎉</h2><p>Every bead is in the right spot. Time to iron it so the beads melt together.</p><div class="row-btns"><button class="btn" data-x>Keep looking</button><button class="btn primary" data-iron>Iron it!</button></div>`, card => {
    card.querySelector('[data-x]').onclick = closeModal;
    card.querySelector('[data-iron]').onclick = () => { closeModal(); doIron(); };
  });
}
$('#bFinish').onclick = () => {
  if (board.fuseRow >= 0) return;
  const s = board.stats();
  if (session.kind === 'free') {
    if (!s.placed) return toast('Place some beads first!');
    return doIron();
  }
  if (s.complete) return doIron();
  const left = s.total - s.correct;
  modal(`<h2>Not finished yet</h2><p>${left ? `${left} bead${left > 1 ? 's' : ''} still to place` : ''}${left && s.wrong ? ' and ' : ''}${s.wrong ? `${s.wrong} bead${s.wrong > 1 ? 's' : ''} in the wrong spot (circled in red)` : ''}.</p><div class="row-btns"><button class="btn primary" data-x>Keep building</button><button class="btn" data-iron ${s.placed ? '' : 'disabled'}>Iron it anyway</button></div>`, card => {
    card.querySelector('[data-x]').onclick = closeModal;
    card.querySelector('[data-iron]').onclick = () => { closeModal(); doIron(); };
  });
};
function doIron() {
  setToolUI('move');
  board.iron(() => {
    sfx('win');
    const name = session.kind === 'pattern' ? session.pat.name : '';
    $('#modal').dataset.lock = '1';
    modal(`<h2>All ironed!</h2><p>Give your piece a name to keep it in your collection.</p><input type="text" maxlength="40" value="${esc(name)}" placeholder="My bead art"><div class="row-btns"><button class="btn" data-no>Don't keep</button><button class="btn primary" data-keep>Keep it &amp; see it in 3D</button></div>`, card => {
      const inp = card.querySelector('input'); inp.focus(); inp.select();
      card.querySelector('[data-no]').onclick = () => {
        delete $('#modal').dataset.lock; closeModal();
        board.fuseRow = -1; board.dirty = true; setToolUI('tweezers');
      };
      const keep = () => {
        delete $('#modal').dataset.lock; closeModal();
        const cells = board.placed.slice();
        const piece = { id: uid(), name: inp.value.trim() || 'My bead art', src: session.pat.id, date: Date.now(), ...trimPiece(session.pat.w, session.pat.h, cells) };
        const col = collection(); col.push(piece);
        if (!store.set('collection', col)) return;
        const wip = store.get('wip', {}); delete wip[session.pat.id]; store.set('wip', wip);
        session = null;
        history.replaceState({ s: 'viewer' }, '');
        openViewer(piece, true);
      };
      card.querySelector('[data-keep]').onclick = keep;
      inp.onkeydown = e => { if (e.key === 'Enter') keep(); };
    });
  });
}
function trimPiece(w, h, cells) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cells[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(cells[y * w + x]);
  return { w: x1 - x0 + 1, h: y1 - y0 + 1, cells: enc(out) };
}

function leaveToHome(fromPop) {
  if ($('#board').classList.contains('active')) saveWip();
  $('#toast').classList.remove('show');
  closeModal(); delete $('#modal').dataset.lock;
  session = null;
  show('home');
  setTab(activeTab);
  if (!fromPop) history.back();
}

// ---------- 3D viewer ----------
let viewer = null, viewing = null;
async function openViewer(piece, fresh) {
  viewing = piece;
  show('viewer');
  if (!fresh) history.pushState({ s: 'viewer' }, '');
  $('#vTitle').textContent = piece.name;
  if (!viewer) {
    try {
      const { Viewer } = await import('./viewer3d.js');
      viewer = new Viewer($('#viewerWrap'));
    } catch (err) {
      $('#viewerWrap').innerHTML = '<p class="empty">3D view could not start on this device.</p>';
      console.error(err); return;
    }
  }
  viewer.fused = true; viewer.pose = 'stand';
  $$('#vFuse button').forEach(b => b.classList.toggle('active', b.dataset.v === 'fused'));
  $$('#vPose button').forEach(b => b.classList.toggle('active', b.dataset.v === 'stand'));
  viewer.resize();
  viewer.show({ w: piece.w, h: piece.h, cells: dec(piece.cells) });
  viewer.setSpin($('#vSpin').checked);
  if (fresh) { confetti(); }
}
$('#vBack').onclick = () => { activeTab = 'collection'; history.back(); };
$$('#vFuse button').forEach(b => b.onclick = () => {
  $$('#vFuse button').forEach(x => x.classList.toggle('active', x === b));
  viewer.setFused(b.dataset.v === 'fused');
});
$$('#vPose button').forEach(b => b.onclick = () => {
  $$('#vPose button').forEach(x => x.classList.toggle('active', x === b));
  viewer.setPose(b.dataset.v);
  if (b.dataset.v === 'board') $$('#vFuse button').forEach(x => x.classList.toggle('active', x.dataset.v === 'loose'));
});
$('#vSpin').onchange = e => viewer?.setSpin(e.target.checked);
$('#vShot').onclick = () => viewer && download(viewer.snapshot(), slug(viewing.name) + '.png');

// ---------- photo → beads ----------
let srcImg = null, converted = null, convTimer = 0;
const fileIn = $('#fileIn'), drop = $('#drop');
fileIn.onchange = () => fileIn.files[0] && loadFile(fileIn.files[0]);
['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) loadFile(f); });
window.addEventListener('paste', e => {
  if (activeTab !== 'photo') return;
  const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'));
  if (f) loadFile(f);
});
function loadFile(f) {
  if (!f.type.startsWith('image/')) return toast('That is not a picture file');
  const url = URL.createObjectURL(f);
  const img = new Image();
  img.onload = () => {
    srcImg = img; $('#srcPrev').src = url;
    if (!$('#optName').value) $('#optName').value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40);
    reconvert();
  };
  img.onerror = () => alert('Sorry, that picture could not be opened.');
  img.src = url;
}
['optW', 'optC'].forEach(id => $('#' + id).addEventListener('input', () => { $('#o' + id.slice(3)).textContent = $('#' + id).value; queueConvert(); }));
['optBg', 'optOutline', 'optPop'].forEach(id => $('#' + id).addEventListener('change', queueConvert));
function queueConvert() { clearTimeout(convTimer); convTimer = setTimeout(reconvert, 120); }
function reconvert() {
  if (!srcImg) return;
  converted = convertImage(srcImg, {
    width: +$('#optW').value, colors: +$('#optC').value,
    removeBg: $('#optBg').checked, outline: $('#optOutline').checked, pop: $('#optPop').checked,
  });
  drawThumb($('#convPrev'), converted, { px: 420 });
  const counts = {};
  converted.cells.forEach(c => { if (c) counts[c] = (counts[c] || 0) + 1; });
  const total = converted.cells.filter(Boolean).length;
  $('#convInfo').textContent = `${converted.w}×${converted.h} · ${total} beads`;
  $('#convLegend').innerHTML = Object.keys(counts).sort((a, b) => counts[b] - counts[a])
    .map(c => `<span class="lg"><i style="background:${BEAD[c].hex}"></i>${c} × ${counts[c]}</span>`).join('');
  $('#convBuild').disabled = $('#convSave').disabled = !total;
}
function savePhotoPattern() {
  const p = { id: 'mine-' + uid(), name: $('#optName').value.trim() || 'My picture', w: converted.w, h: converted.h, cells: enc(converted.cells) };
  const list = store.get('mine', []); list.unshift(p);
  if (!store.set('mine', list)) return null;
  return { ...p, category: 'Mine', cells: converted.cells.slice() };
}
$('#convSave').onclick = () => { if (savePhotoPattern()) { toast('Saved to Patterns → Mine'); flashTab('patterns'); } };
$('#convBuild').onclick = () => { const p = savePhotoPattern(); if (p) { activeTab = 'patterns'; cat = 'Mine'; openBoard({ kind: 'pattern', pat: p }); } };
function flashTab(t) { const b = $(`.tab[data-tab=${t}]`); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 500); }

// ---------- helpers ----------
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function slug(s) { return (s || 'bead-art').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bead-art'; }
function download(url, name) {
  const cap = window.Capacitor;
  if (cap && cap.isNativePlatform && cap.isNativePlatform()) return nativeSave(url, name, cap.Plugins);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
// Android app: browser downloads don't work inside the app, so write the file
// and open the share sheet (save to Photos / Files / Drive, or send it).
async function nativeSave(dataUrl, name, P) {
  try {
    const data = dataUrl.split(',')[1];
    const res = await P.Filesystem.writeFile({ path: name, data, directory: 'CACHE' });
    try {
      await P.Share.share({ title: name, files: [res.uri], dialogTitle: 'Save or share ' + name });
    } catch {
      // share sheet closed or unavailable: keep a copy in Documents
      await P.Filesystem.writeFile({ path: 'Bead Buddy/' + name, data, directory: 'DOCUMENTS', recursive: true });
      toast('Saved to Documents/Bead Buddy/' + name, 2600);
    }
  } catch (e) { console.error(e); toast('Could not save the picture'); }
}
function confetti() {
  const cols = ['#f25aa6', '#f7d23a', '#33c3d9', '#8bd06a', '#f2792b', '#7b44b8'];
  for (let i = 0; i < 40; i++) {
    const d = document.createElement('div');
    d.className = 'confetti'; d.style.color = cols[i % cols.length];
    d.style.left = (Math.random() * 100) + 'vw'; d.style.top = '-20px';
    document.body.appendChild(d);
    d.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 40}px) rotate(${Math.random() * 720}deg)` }],
      { duration: 1400 + Math.random() * 1400, easing: 'cubic-bezier(.3,.6,.6,1)', delay: Math.random() * 300 }).onfinish = () => d.remove();
  }
}

// ---------- start ----------
history.replaceState({ s: 'home' }, '');
setTab('patterns');
$('#colCount').textContent = collection().length;
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.beadBuddy = { board }; // handy for debugging in the browser console
