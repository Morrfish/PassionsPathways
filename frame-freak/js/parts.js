// Your own PNG face parts: mouth sets (one picture per letter-sound shape)
// and eye sets (open, closed, and an optional pupil that moves around).
import * as DB from './db.js';
import { VISEMES, VISEME_KEYS } from './visemes.js';
import { $, el, toast, modal, closeModal } from './ui.js';

export const EYE_SLOTS = { open: 'Eye open (needed)', closed: 'Eye closed / blink', half: 'Half closed (sleepy/angry)', pupil: 'Pupil only (moves around)' };

let cache = null;            // id -> record
const decoded = new Map();   // id -> {images: {slot: ImageBitmap}}

export async function allParts() {
  if (!cache) { cache = new Map(); for (const r of await DB.all('parts')) cache.set(r.id, r); }
  return [...cache.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export async function partsOf(kind) { return (await allParts()).filter(p => p.kind === kind); }

// Decoded pictures for drawing (cached).
export async function getDecoded(id) {
  if (decoded.has(id)) return decoded.get(id);
  await allParts();
  const r = cache.get(id); if (!r) return null;
  const images = {};
  for (const [k, b] of Object.entries(r.images || {})) if (b) images[k] = await decodeAny(b).catch(() => null);
  for (const k of Object.keys(images)) if (!images[k]) delete images[k];
  const d = { images, mirror: r.mirror !== false, name: r.name };
  decoded.set(id, d);
  return d;
}
// PNG, WebP, GIF and SVG drawings (SVGs without a size are drawn at 512px).
async function decodeAny(blob) {
  const isSvg = blob.type === 'image/svg+xml' || /\.svg$/i.test(blob.name || '');
  if (!isSvg) { try { return await createImageBitmap(blob); } catch (e) { /* fall back below */ } }
  const url = URL.createObjectURL(isSvg && blob.type !== 'image/svg+xml' ? new Blob([blob], { type: 'image/svg+xml' }) : blob);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let w = img.naturalWidth || 512, h = img.naturalHeight || 512;
    const k = Math.min(1024 / Math.max(w, h), isSvg ? 4 : 1); w = Math.round(w * k); h = Math.round(h * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    return await createImageBitmap(c);
  } finally { URL.revokeObjectURL(url); }
}

export function resetPartsCache() { cache = null; decoded.clear(); }
export function getDecodedSync(id) { return decoded.get(id) || null; }

async function save(rec) { await DB.put('parts', rec); cache.set(rec.id, rec); decoded.delete(rec.id); }
async function remove(id) { await DB.del('parts', id); cache.delete(id); decoded.delete(id); }

// match a file name to a slot: "A.png", "mouth_mbp.png", "O-shape.png", "rest.png", "eye-closed.png"…
function guessSlot(name, kind) {
  const n = name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z]+/g, ' ').trim();
  const words = n.split(' ');
  const has = (...k) => k.some(x => words.includes(x) || n === x);
  if (kind === 'eyes') {
    if (has('pupil', 'iris')) return 'pupil';
    if (has('closed', 'close', 'blink', 'shut')) return 'closed';
    if (has('half', 'sleepy', 'squint')) return 'half';
    return 'open';
  }
  if (has('rest', 'closed', 'neutral', 'idle', 'x')) return 'rest';
  if (has('mbp', 'm', 'b', 'p')) return 'mbp';
  if (has('ai', 'a', 'i', 'ah')) return 'ai';
  if (has('e', 'ee')) return 'e';
  if (has('o', 'oh')) return 'o';
  if (has('u', 'oo')) return 'u';
  if (has('wq', 'w', 'q', 'r')) return 'wq';
  if (has('fv', 'f', 'v')) return 'fv';
  if (has('l')) return 'l';
  if (has('th')) return 'th';
  if (has('etc', 'cdg', 'cdgknstxyz', 's', 't', 'd', 'k', 'consonant', 'consonants')) return 'etc';
  if (has('ch', 'sh', 'j', 'chsh', 'chj')) return 'ch';
  return null;
}

// Editor: create or edit a PNG set. onDone(id) is called after saving.
export async function openPartsEditor(kind, editId, onDone) {
  const existing = editId ? (await allParts()).find(p => p.id === editId) : null;
  const rec = existing ? { ...existing, images: { ...existing.images } } : { id: DB.uid(), kind, name: kind === 'eyes' ? 'My eyes' : 'My mouth', images: {}, mirror: true };
  const slots = kind === 'eyes' ? EYE_SLOTS : VISEMES;
  const name = el('input', { value: rec.name });
  const grid = el('div.part-grid');
  const urls = [];
  const render = () => {
    grid.innerHTML = '';
    for (const [k, label] of Object.entries(slots)) {
      const b = rec.images[k];
      let src = '';
      if (b) { src = URL.createObjectURL(b); urls.push(src); }
      const input = el('input', { type: 'file', accept: 'image/png,image/webp,image/gif,image/*', hidden: true, onchange: e => { if (e.target.files[0]) { rec.images[k] = e.target.files[0]; render(); } } });
      grid.appendChild(el('label.part-slot' + (b ? '.filled' : ''), { title: 'Click to choose a picture' },
        b ? el('img', { src, alt: '' }) : el('span.plus', {}, '＋'),
        el('span.slot-name', {}, label), input,
        b ? el('button.small.ghost', { onclick: (e) => { e.preventDefault(); delete rec.images[k]; render(); } }, 'remove') : null));
    }
  };
  render();
  const many = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: e => {
    let matched = 0, missed = [];
    for (const f of e.target.files) { const s = guessSlot(f.name, kind); if (s) { rec.images[s] = f; matched++; } else missed.push(f.name); }
    render();
    toast(`Matched ${matched} picture${matched === 1 ? '' : 's'} by name.` + (missed.length ? ` Not sure about: ${missed.slice(0, 4).join(', ')} — click a slot to add those.` : ''), 5000);
  } });
  const mirror = el('input', { type: 'checkbox', checked: rec.mirror !== false });
  const body = el('div', {},
    el('h3', {}, kind === 'eyes' ? '👀 PNG eyes' : '👄 PNG mouth set'),
    el('p.hint', {}, kind === 'eyes'
      ? 'Draw ONE eye on a see-through PNG. Add a closed version for blinking. Optional: a pupil-only PNG that moves around when the eyes look (draw the eye white without a pupil then).'
      : 'One see-through PNG per mouth shape. Missing shapes borrow the closest one, so even 3–4 pictures (rest, A, O, M) work. Tip: name files A.png, E.png, O.png, U.png, MBP.png, FV.png, L.png, TH.png, WQ.png, etc.png, CH.png, rest.png and add them all at once.'),
    el('label', {}, 'Name', name),
    el('div.btnrow', {}, el('label.btn', {}, '📂 Add many pictures at once (matched by file name)', many)),
    kind === 'eyes' ? el('label.row', {}, mirror, 'Flip the picture for the other eye') : null,
    grid,
    el('div.btnrow', {},
      el('button.primary', { onclick: async () => {
        if (kind === 'eyes' && !rec.images.open) { toast('Add the "Eye open" picture first.'); return; }
        if (kind === 'mouth' && !Object.keys(rec.images).length) { toast('Add at least one mouth picture.'); return; }
        rec.name = name.value.trim() || rec.name; rec.mirror = mirror.checked; rec.updated = Date.now();
        await save(rec); urls.forEach(u => URL.revokeObjectURL(u)); closeModal();
        toast(`Saved “${rec.name}”.`); onDone && onDone(rec.id);
      } }, 'Save'),
      existing ? el('button', { onclick: async () => { if (!confirm(`Delete “${rec.name}”?`)) return; await remove(rec.id); closeModal(); onDone && onDone(null); } }, 'Delete set') : null,
    ));
  modal(body);
}

// for library export/import
export async function exportParts(blobToDataURL) {
  const out = [];
  for (const p of await allParts()) {
    const images = {};
    for (const [k, b] of Object.entries(p.images || {})) images[k] = await blobToDataURL(b);
    out.push({ ...p, images });
  }
  return out;
}
export async function importParts(list, dataURLToBlob) {
  for (const p of list || []) {
    const images = {};
    for (const [k, u] of Object.entries(p.images || {})) images[k] = await dataURLToBlob(u);
    await save({ ...p, images });
  }
}
export { VISEME_KEYS };
