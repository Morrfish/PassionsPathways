// Ink Dojo — storage (IndexedDB) and file formats: PSD, OpenRaster, images, Ink Dojo projects, Page Studio.
import {newLayer, makeCanvas, uid, flatten} from './engine.js';

// ---------------------------------------------------------------- IndexedDB
let dbp = null;
function db(){
  return dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ink-dojo', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('projects', {keyPath: 'id'}); d.createObjectStore('pages', {keyPath: 'id'}); d.createObjectStore('kv'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
}
async function tx(store, mode, fn){
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode), s = t.objectStore(store); let out;
    Promise.resolve(fn(s)).then(v => out = v);
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
export const DB = {
  get: (store, key) => tx(store, 'readonly', s => req(s.get(key))),
  put: (store, val, key) => tx(store, 'readwrite', s => req(key === undefined ? s.put(val) : s.put(val, key))),
  del: (store, key) => tx(store, 'readwrite', s => req(s.delete(key))),
  all: store => tx(store, 'readonly', s => req(s.getAll())),
};

export const canvasBlob = (c, type = 'image/png', q) => new Promise(r => c.toBlob(r, type, q));
export async function blobCanvas(blob){
  const bmp = await createImageBitmap(blob);
  const c = makeCanvas(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, 0, 0); bmp.close?.();
  return c;
}
export function thumbOf(canvas, max = 360){
  const s = max/Math.max(canvas.width, canvas.height), c = makeCanvas(Math.max(1, Math.round(canvas.width*s)), Math.max(1, Math.round(canvas.height*s)));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .8);
}

// save a page document; only re-encodes layers that changed
export async function savePage(doc, projectId){
  const layers = [];
  for (const L of doc.layers){
    if (L.dirty || !L.blob){ L.blob = await canvasBlob(L.canvas); L.dirty = false; }
    const {canvas, dirty, ...meta} = L; layers.push(meta);
  }
  const flat = flatten(doc);
  const rec = {id: doc.id, projectId, name: doc.name, w: doc.w, h: doc.h, bg: doc.bg, vps: doc.vps, activeId: doc.activeId, layers, thumb: thumbOf(flat), updated: Date.now()};
  await DB.put('pages', rec);
  return rec;
}
export async function loadPage(id){
  const rec = await DB.get('pages', id); if (!rec) return null;
  const doc = {id: rec.id, name: rec.name, w: rec.w, h: rec.h, bg: rec.bg || '#ffffff', vps: rec.vps || [], activeId: rec.activeId, layers: []};
  for (const m of rec.layers){
    const L = {...m, canvas: makeCanvas(rec.w, rec.h), dirty: false};
    if (m.blob) L.canvas.getContext('2d').drawImage(await blobCanvas(m.blob), 0, 0);
    doc.layers.push(L);
  }
  if (!doc.layers.find(l => l.id === doc.activeId)) doc.activeId = doc.layers[doc.layers.length - 1]?.id;
  return doc;
}

// ---------------------------------------------------------------- PSD
const PSD2CANVAS = {'normal': 'source-over', 'multiply': 'multiply', 'screen': 'screen', 'overlay': 'overlay', 'darken': 'darken', 'lighten': 'lighten',
  'color dodge': 'color-dodge', 'color burn': 'color-burn', 'hard light': 'hard-light', 'soft light': 'soft-light', 'difference': 'difference',
  'hue': 'hue', 'saturation': 'saturation', 'color': 'color', 'luminosity': 'luminosity', 'linear dodge': 'lighter'};
const CANVAS2PSD = Object.fromEntries(Object.entries(PSD2CANVAS).map(([a, b]) => [b, a]));

function guessRole(name){
  const n = (name || '').toLowerCase();
  if (/sketch|rough|pencil|draft|layout|下書き|ラフ/.test(n)) return 'sketch';
  if (/ink|line|lines|outline|線画|ペン/.test(n)) return 'ink';
  if (/tone|screen|shade|shadow|トーン/.test(n)) return 'tone';
  if (/text|word|balloon|bubble|sfx|セリフ/.test(n)) return 'text';
  if (/color|colour|flat|paint/.test(n)) return 'color';
  return '';
}

export async function readPSD(buf, name){
  if (!window.agPsd) throw new Error('PSD reader did not load');
  const psd = agPsd.readPsd(new Uint8Array(buf), {skipThumbnail: true});
  const doc = {id: uid(), name, w: psd.width, h: psd.height, layers: [], activeId: null, vps: [], bg: '#ffffff'};
  const walk = (kids, hidden, opacity, prefix) => {
    for (const k of kids || []){
      const hid = hidden || !!k.hidden, op = opacity*(k.opacity ?? 1);
      if (k.children){ walk(k.children, hid, op, (prefix ? prefix + ' / ' : '') + (k.name || 'Group')); continue; }
      const L = newLayer(doc, {name: (prefix ? prefix + ' / ' : '') + (k.name || 'Layer'), visible: !hid, opacity: op, blend: PSD2CANVAS[k.blendMode] || 'source-over', clip: !!k.clipping});
      L.role = guessRole(L.name);
      if (k.canvas) L.canvas.getContext('2d').drawImage(k.canvas, k.left || 0, k.top || 0);
      doc.layers.push(L);
    }
  };
  walk(psd.children, false, 1, '');
  if (!doc.layers.length && psd.canvas){ const L = newLayer(doc, {name: 'Background'}); L.canvas.getContext('2d').drawImage(psd.canvas, 0, 0); doc.layers.push(L); }
  // the bottom layer can't clip to anything
  if (doc.layers[0]) doc.layers[0].clip = false;
  const ink = [...doc.layers].reverse().find(l => l.role === 'ink');
  doc.activeId = (ink || doc.layers[doc.layers.length - 1]).id;
  return doc;
}
export function writePSD(doc){
  const children = doc.layers.map(L => ({name: L.name, canvas: L.canvas, left: 0, top: 0, opacity: L.opacity, hidden: !L.visible || !!L.noExport,
    blendMode: CANVAS2PSD[L.blend] || 'normal', clipping: !!L.clip}));
  return agPsd.writePsd({width: doc.w, height: doc.h, children, canvas: flatten(doc)}, {generateThumbnail: true});
}

// ---------------------------------------------------------------- OpenRaster (.ora — Krita, MyPaint, GIMP, Clip Studio via plugins)
const ORA2CANVAS = op => (op || 'svg:src-over').replace('svg:', '').replace('src-over', 'source-over');
export async function readORA(buf, name){
  const zip = await JSZip.loadAsync(buf);
  const xml = new DOMParser().parseFromString(await zip.file('stack.xml').async('string'), 'application/xml');
  const img = xml.querySelector('image'), w = +img.getAttribute('w'), h = +img.getAttribute('h');
  const doc = {id: uid(), name, w, h, layers: [], activeId: null, vps: [], bg: '#ffffff'};
  const list = [];
  const walk = (stack, hidden, op) => {
    for (const el of stack.children){
      const hid = hidden || el.getAttribute('visibility') === 'hidden', o = op*(+(el.getAttribute('opacity') ?? 1));
      if (el.tagName === 'stack') walk(el, hid, o);
      else if (el.tagName === 'layer') list.push({el, hid, o});
    }
  };
  walk(xml.querySelector('image > stack'), false, 1);
  for (const {el, hid, o} of list.reverse()){
    const f = zip.file(el.getAttribute('src')); if (!f) continue;
    const L = newLayer(doc, {name: el.getAttribute('name') || 'Layer', visible: !hid, opacity: o, blend: ORA2CANVAS(el.getAttribute('composite-op'))});
    L.role = guessRole(L.name);
    L.canvas.getContext('2d').drawImage(await blobCanvas(await f.async('blob')), +(el.getAttribute('x') || 0), +(el.getAttribute('y') || 0));
    doc.layers.push(L);
  }
  doc.activeId = doc.layers[doc.layers.length - 1]?.id;
  return doc;
}
export async function writeORA(doc){
  const zip = new JSZip();
  zip.file('mimetype', 'image/openraster', {compression: 'STORE'});
  let stack = '';
  for (let i = doc.layers.length - 1; i >= 0; i--){
    const L = doc.layers[i], f = `data/layer${i}.png`;
    zip.file(f, await canvasBlob(L.canvas));
    const op = L.blend === 'source-over' ? 'svg:src-over' : 'svg:' + L.blend;
    stack += `<layer name="${esc(L.name)}" src="${f}" x="0" y="0" opacity="${L.opacity}" visibility="${L.visible && !L.noExport ? 'visible' : 'hidden'}" composite-op="${op}"/>`;
  }
  zip.file('stack.xml', `<?xml version='1.0' encoding='UTF-8'?><image version="0.0.3" w="${doc.w}" h="${doc.h}"><stack>${stack}</stack></image>`);
  const flat = flatten(doc);
  zip.file('mergedimage.png', await canvasBlob(flat));
  const t = makeCanvas(256, Math.round(256*doc.h/doc.w)); t.getContext('2d').drawImage(flat, 0, 0, t.width, t.height);
  zip.file('Thumbnails/thumbnail.png', await canvasBlob(t));
  return zip.generateAsync({type: 'blob', mimeType: 'image/openraster'});
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// ---------------------------------------------------------------- open anything
export const OPEN_ACCEPT = '.psd,.psb,.ora,.inkdojo,.zip,.txt,.md,.fountain,image/*';
export async function readAnyFile(file){
  const name = file.name.replace(/\.[^.]+$/, ''), ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'psd' || ext === 'psb') return {kind: 'doc', doc: await readPSD(await file.arrayBuffer(), name)};
  if (ext === 'ora') return {kind: 'doc', doc: await readORA(await file.arrayBuffer(), name)};
  if (ext === 'inkdojo' || ext === 'zip') return {kind: 'project', file};
  if (ext === 'txt' || ext === 'md' || ext === 'fountain') return {kind: 'script', text: await file.text(), name};
  if (ext === 'clip') throw new Error('Clip Studio files can\'t be read directly. In Clip Studio use File → Export (layers) → .psd, then open that.');
  if (ext === 'procreate') throw new Error('Procreate files can\'t be read directly. In Procreate use Share → PSD, then open that.');
  if (ext === 'kra') throw new Error('Krita files can\'t be read directly. In Krita use File → Export → .psd or .ora, then open that.');
  if (file.type.startsWith('image/') || /^(png|jpe?g|webp|gif|bmp|avif)$/.test(ext)) return {kind: 'image', canvas: await blobCanvas(file), name};
  throw new Error('That file type isn\'t supported. Try PSD, ORA, PNG or JPG.');
}

// ---------------------------------------------------------------- whole projects
export async function exportProject(project, pageRecs){
  const zip = new JSZip(), pages = [];
  for (const rec of pageRecs){
    const layers = [];
    for (const L of rec.layers){ const f = `pages/${rec.id}/${L.id}.png`; if (L.blob) zip.file(f, L.blob, {compression: 'STORE'}); const {blob, ...m} = L; layers.push({...m, file: f}); }
    const {thumb, ...r} = rec; pages.push({...r, layers});
  }
  zip.file('project.json', JSON.stringify({app: 'ink-dojo', version: 1, project: {name: project.name, readMode: project.readMode, w: project.w, h: project.h}, pages}, null, 1));
  return zip.generateAsync({type: 'blob'});
}
export async function importProject(file){
  const zip = await JSZip.loadAsync(file), pj = zip.file('project.json');
  if (!pj) throw new Error('That zip isn\'t an Ink Dojo project');
  const data = JSON.parse(await pj.async('string'));
  if (data.app !== 'ink-dojo') throw new Error('That zip isn\'t an Ink Dojo project');
  const project = {id: uid(), ...data.project, pageIds: [], updated: Date.now()};
  for (const p of data.pages){
    const id = uid(), layers = [];
    for (const L of p.layers){ const f = zip.file(L.file); const {file: _, ...m} = L; layers.push({...m, blob: f ? new Blob([await f.async('blob')], {type: 'image/png'}) : null}); }
    const rec = {...p, id, projectId: project.id, layers, updated: Date.now()};
    const doc = {w: rec.w, h: rec.h, bg: rec.bg, layers: await Promise.all(layers.map(async l => ({...l, canvas: l.blob ? await blobCanvas(l.blob) : makeCanvas(rec.w, rec.h)})))};
    rec.thumb = thumbOf(flatten(doc));
    await DB.put('pages', rec); project.pageIds.push(id);
  }
  await DB.put('projects', project);
  return project;
}

// flattened page (from a stored record) for exports
export async function flatFromRecord(rec){
  const doc = {w: rec.w, h: rec.h, bg: rec.bg || '#fff', layers: []};
  for (const L of rec.layers) doc.layers.push({...L, canvas: L.blob ? await blobCanvas(L.blob) : makeCanvas(rec.w, rec.h)});
  return flatten(doc);
}

// Page Studio project (.pagestudio.zip): each finished page becomes a full-page picture, ready for panels, text and bubbles.
export async function exportPageStudio(project, pageRecs, onProgress){
  const zip = new JSZip(), pages = [];
  for (let i = 0; i < pageRecs.length; i++){
    onProgress?.(i, pageRecs.length);
    const rec = pageRecs[i], flat = await flatFromRecord(rec), imageId = uid();
    zip.file(`images/${imageId}.png`, await canvasBlob(flat), {compression: 'STORE'});
    pages.push({id: uid(), kind: 'page', name: rec.name || '', w: rec.w, h: rec.h, bg: '#ffffff', imageId, objects: []});
  }
  const w = pageRecs[0]?.w || 1512, h = pageRecs[0]?.h || 2150;
  const state = {name: project.name, defaultW: w, defaultH: h, pages, script: [], styles: {}, format: project.readMode === 'scroll' ? 'webtoon' : 'manga', readMode: project.readMode || 'rtl', bw: false};
  zip.file('project.json', JSON.stringify({app: 'page-studio', version: 1, state}));
  return zip.generateAsync({type: 'blob'});
}

export function download(blob, name){
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export const slug = s => (s || 'page').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page';
