// Resizable, hideable side panels and bottom area. Sizes are remembered in this browser.
const KEY = 'ff-layout';
let state = {};
try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };

function apply(tab) {
  const id = tab.id, s = state[id] || {};
  const setW = (v, hidden, w) => { if (hidden) tab.style.setProperty(v, '0px'); else if (w) tab.style.setProperty(v, w + 'px'); else tab.style.removeProperty(v); };
  setW('--lw', s.hideL, s.l); setW('--rw', s.hideR, s.r);
  if (s.vh) tab.style.setProperty('--vh', s.vh + 'px'); else tab.style.removeProperty('--vh');
  tab.classList.toggle('hide-left', !!s.hideL);
  tab.classList.toggle('hide-right', !!s.hideR);
  tab.classList.toggle('hide-bottom', !!s.hideB);
  for (const b of tab.querySelectorAll('.split-btn')) {
    const side = b.dataset.side, hidden = side === 'left' ? s.hideL : side === 'right' ? s.hideR : s.hideB;
    b.textContent = side === 'left' ? (hidden ? '▶' : '◀') : side === 'right' ? (hidden ? '◀' : '▶') : (hidden ? '▲' : '▼');
    b.title = (hidden ? 'Show ' : 'Hide ') + (side === 'bottom' ? 'the bottom area (voice bar & timeline)' : `the ${side} panel`);
  }
  window.dispatchEvent(new Event('resize'));
}

function toggle(tab, side) {
  const s = state[tab.id] = state[tab.id] || {};
  const k = side === 'left' ? 'hideL' : side === 'right' ? 'hideR' : 'hideB';
  s[k] = !s[k]; save(); apply(tab);
}

function makeSplit(tab, side) {
  const d = document.createElement('div');
  d.className = side === 'bottom' ? 'hsplit' : 'split split-' + side;
  d.title = side === 'bottom' ? 'Drag to make the picture taller or shorter · double-click to hide the bottom area' : 'Drag to resize · double-click to hide';
  const b = document.createElement('button'); b.className = 'split-btn'; b.dataset.side = side;
  b.addEventListener('click', e => { e.stopPropagation(); toggle(tab, side); });
  b.addEventListener('pointerdown', e => e.stopPropagation());
  d.appendChild(b);
  d.addEventListener('dblclick', () => toggle(tab, side));
  d.addEventListener('pointerdown', e => {
    e.preventDefault();
    const s = state[tab.id] = state[tab.id] || {};
    const r = tab.getBoundingClientRect();
    d.setPointerCapture(e.pointerId); d.classList.add('drag');
    const view = tab.querySelector('.stage-wrap > .view');
    const mv = ev => {
      if (side === 'left') { s.hideL = false; s.l = Math.round(Math.max(180, Math.min(620, ev.clientX - r.left))); }
      else if (side === 'right') { s.hideR = false; s.r = Math.round(Math.max(200, Math.min(640, r.right - ev.clientX))); }
      else { const top = view.getBoundingClientRect().top; s.vh = Math.round(Math.max(160, Math.min(innerHeight - 140, ev.clientY - top))); }
      apply(tab);
    };
    const up = () => { d.classList.remove('drag'); d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); save(); };
    d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up);
  });
  return d;
}

export function initLayout() {
  for (const id of ['tab-create', 'tab-scene']) {
    const tab = document.getElementById(id); if (!tab) continue;
    const left = tab.querySelector(':scope > .panel.left'), right = tab.querySelector(':scope > .panel.right'), stage = tab.querySelector(':scope > .stage-wrap');
    left.after(makeSplit(tab, 'left'));
    stage.after(makeSplit(tab, 'right'));
    if (id === 'tab-scene') stage.querySelector(':scope > .view').after(makeSplit(tab, 'bottom'));
    apply(tab);
  }
}
