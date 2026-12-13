// Ink Dojo — manga inking studio. Main app: view, pen input, tools, panels, pages and files.
import {PACKS, allBrushes, toneTile, TIP_NAMES} from './brushes.js';
import {BLENDS, ROLES, uid, makeCanvas, scratch, newLayer, newDoc, activeLayer, layerIndex, compositeLayers, flatten, History, editPixels, cloneCanvas, contentBounds} from './engine.js';
import {Stroke, InkMagnet, focusLines, speedLines, floodMask} from './stroke.js';
import {parseScript, buildPages, SCRIPT_TEMPLATE} from './script.js';
import {DB, savePage, loadPage, readAnyFile, writePSD, writeORA, exportProject, importProject, exportPageStudio, flatFromRecord, canvasBlob, download, slug, OPEN_ACCEPT, thumbOf} from './files.js';
import {FILTERS, runFilter} from './filters.js';
import {PP_KINDS, drawPattern} from './perspfill.js';
import {PART_CATS, catName, loadParts, partsLoaded, partList, loadImage, newPart, clonePart, cropOf, corners, outline, pageBounds, hitInside, matrixOf, pivot, pageToWarped, pageToSource, setPad, meshDrag, liquify, bloat, cornerPin, pinCorners, resetWarp, ensureMesh, renderPartLayer, newMask, maskFromPart, paintMask, MESH_N} from './parts.js';
import {AI_PRESETS, STYLE_WORDS, aiSettings, generate, listImageModels, IMAGE_MODELS} from './ai.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ settings
const DEFAULTS = {
  favorites: ['ink-pen', 'g-pen', 'maru', 'kabura', 'fude', 'whiteout', 'eraser', 'dot20', 'speed-line'],
  sizes: {}, opac: {}, custom: [], pack: 'basics', brushId: 'ink-pen', eraseId: 'eraser',
  magnet: {on: true, strength: .85, radius: 16}, backfill: true, flipStamp: false, stabilize: 3, quickShape: true, clean: true, symmetry: false, ruler: false, rulerHV: true,
  guides: true, trace: {on: false, fade: .4, tint: true}, penFeel: 1, fingerDraws: 'auto', color: '#000000', recent: [],
  fill: {source: 'color', tone: 'dot20', grow: 2, gap: 0, tol: 60, ref: 'all'},
  speed: {count: 60, width: 4, band: 140}, focus: {count: 170, width: 6, jitter: .35}, frame: {width: 7}, fx: {newLayer: true}, ppat: {kind: 'windows', rows: 6, cols: 4, width: 2},
  text: {font: 'sans-serif', size: 48, vertical: false, bold: true, outline: true},
  lastProject: null, lastPage: 0,
};
const SET = (() => { try { return {...DEFAULTS, ...JSON.parse(localStorage.getItem('inkdojo-settings') || '{}')}; } catch(e){ return {...DEFAULTS}; } })();
for (const k of ['magnet', 'trace', 'fill', 'speed', 'focus', 'frame', 'fx', 'text', 'ppat']) SET[k] = {...DEFAULTS[k], ...SET[k]};
let saveSetT = 0;
function saveSettings(){ clearTimeout(saveSetT); saveSetT = setTimeout(() => { try { localStorage.setItem('inkdojo-settings', JSON.stringify(SET)); } catch(e){} }, 300); }

let BRUSHES = allBrushes(SET.custom);
const brushById = id => BRUSHES.find(b => b.id === id) || BRUSHES[0];

// ------------------------------------------------------------------ state
let project = null, pageIdx = 0, doc = null, hist = null;
let tool = 'brush';
let selected = new Set();            // extra selected layers (for merging)
const V = {zoom: 1, rot: 0, flip: false, px: 0, py: 0};
const view = $('#view'), vg = view.getContext('2d');
let dpr = window.devicePixelRatio || 1;
let comp = null, compDirty = true;       // full composite with paper
let live = null;                         // {below, above, ok} caches while drawing
let stroke = null, buffer = null, preview = null;
let drag = null;                         // other tool drags
const magnet = new InkMagnet(); let magnetKey = '';
let ppPts = null;                        // perspective pattern corners so far
let hover = null;                        // screen pos of pen/mouse
let needsDraw = true;
let penSeen = 0;
const keys = new Set();

// ------------------------------------------------------------------ helpers
function toast(msg, ms = 2600){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), ms); }
function hint(msg){ $('#hint').textContent = msg || ''; }
function busy(on, text = 'Working…', frac){ $('#busy').hidden = !on; if (on){ $('#busy span').textContent = text; $('#busy i').style.width = frac == null ? '30%' : Math.round(frac*100) + '%'; } }
const tick = () => new Promise(r => setTimeout(r, 0));
function redraw(){ needsDraw = true; }
function layersChanged(){ compDirty = true; magnetKey = ''; redraw(); renderLayers(); scheduleSave(); }

// ------------------------------------------------------------------ view math
function matrix(){
  const r = view.getBoundingClientRect();
  return new DOMMatrix().translate(r.width/2 + V.px, r.height/2 + V.py).rotate(V.rot).scale(V.zoom*(V.flip ? -1 : 1), V.zoom).translate(-doc.w/2, -doc.h/2);
}
function toDoc(sx, sy){ const p = matrix().inverse().transformPoint(new DOMPoint(sx, sy)); return {x: p.x, y: p.y}; }
function toScreen(x, y){ const p = matrix().transformPoint(new DOMPoint(x, y)); return {x: p.x, y: p.y}; }
function fit(){
  const r = view.getBoundingClientRect();
  V.zoom = Math.min((r.width - 40)/doc.w, (r.height - 90)/doc.h); V.px = 0; V.py = 26; V.rot = 0; redraw();
}
function zoomAt(f, sx, sy){
  const before = toDoc(sx, sy);
  V.zoom = clamp(V.zoom*f, .03, 40);
  const after = toScreen(before.x, before.y);
  V.px += sx - after.x; V.py += sy - after.y; redraw(); renderOpts();
}
function rotateAt(deg, sx, sy){
  const before = toDoc(sx, sy); V.rot = deg; const after = toScreen(before.x, before.y);
  V.px += sx - after.x; V.py += sy - after.y; redraw();
}
function resize(){
  const r = view.getBoundingClientRect(); dpr = window.devicePixelRatio || 1;
  view.width = Math.round(r.width*dpr); view.height = Math.round(r.height*dpr); redraw();
}
window.addEventListener('resize', resize);

// ------------------------------------------------------------------ drawing the screen
// Trace mode (on screen only): the layers under the one you are drawing on are faded and
// tinted blue like a lightbox, so your new lines stand out. Exports are never affected.
const traceActive = () => {
  if (!SET.trace.on || !doc) return false;
  const ai = layerIndex(doc, activeLayer(doc).id);
  return ai > 0 && !doc.layers[ai].clip && !doc.layers[ai + 1]?.clip;
};
function drawBelow(g, layers){
  if (!traceActive()){ compositeLayers(g, layers, null, doc.w, doc.h); return; }
  const t = scratch(doc.w, doc.h, 'trace'), tg = t.getContext('2d');
  tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1; tg.clearRect(0, 0, doc.w, doc.h);
  compositeLayers(tg, layers, null, doc.w, doc.h);
  if (SET.trace.tint){ tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(40,120,255,.75)'; tg.fillRect(0, 0, doc.w, doc.h); tg.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = SET.trace.fade; g.drawImage(t, 0, 0); g.globalAlpha = 1;
}
function rebuildComp(){
  if (!comp || comp.width !== doc.w || comp.height !== doc.h) comp = makeCanvas(doc.w, doc.h);
  const g = comp.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = doc.bg || '#fff'; g.fillRect(0, 0, doc.w, doc.h);
  if (traceActive()){ const ai = layerIndex(doc, activeLayer(doc).id); drawBelow(g, doc.layers.slice(0, ai)); compositeLayers(g, doc.layers.slice(ai), null, doc.w, doc.h); }
  else compositeLayers(g, doc.layers, null, doc.w, doc.h);
  compDirty = false;
}
// caches of everything below / above the active layer, so live drawing only redraws one layer
function buildLive(){
  const ai = layerIndex(doc, activeLayer(doc).id), L = doc.layers;
  const A = L[ai], nextClip = L[ai + 1]?.clip;
  const aboveOk = L.slice(ai + 1).every(l => !l.visible || (l.blend === 'source-over' && !l.clip));
  live = {ok: !A.clip && !nextClip && aboveOk};
  if (!live.ok) return;
  live.below = scratch(doc.w, doc.h, 'below'); const bg = live.below.getContext('2d');
  bg.globalCompositeOperation = 'source-over'; bg.globalAlpha = 1; bg.fillStyle = doc.bg || '#fff'; bg.fillRect(0, 0, doc.w, doc.h);
  drawBelow(bg, L.slice(0, ai));
  live.above = scratch(doc.w, doc.h, 'above'); const ag = live.above.getContext('2d'); ag.clearRect(0, 0, doc.w, doc.h);
  compositeLayers(ag, L.slice(ai + 1), null, doc.w, doc.h);
}
function draw(){
  needsDraw = false;
  if (!doc) return;
  const W = view.width, H = view.height;
  vg.setTransform(1, 0, 0, 1, 0, 0); vg.clearRect(0, 0, W, H);
  vg.fillStyle = '#29221e'; vg.fillRect(0, 0, W, H);
  const m = matrix();
  vg.setTransform(dpr*m.a, dpr*m.b, dpr*m.c, dpr*m.d, dpr*m.e, dpr*m.f);
  vg.shadowColor = 'rgba(0,0,0,.45)'; vg.shadowBlur = 18*dpr; vg.fillStyle = '#fff'; vg.fillRect(0, 0, doc.w, doc.h); vg.shadowBlur = 0; vg.shadowColor = 'transparent';
  vg.imageSmoothingEnabled = V.zoom < 1.8; vg.imageSmoothingQuality = 'high';
  const swap = stroke ? {id: stroke.layer.id, canvas: stroke.preview} : drag?.swap || null;
  if (swap){
    if (stroke) stroke.updatePreview();
    if (live?.ok){
      const A = activeLayer(doc);
      vg.drawImage(live.below, 0, 0);
      if (A.visible){ vg.globalAlpha = A.opacity; vg.globalCompositeOperation = A.blend; vg.drawImage(swap.canvas, 0, 0); vg.globalAlpha = 1; vg.globalCompositeOperation = 'source-over'; }
      vg.drawImage(live.above, 0, 0);
    } else {
      if (!comp) comp = makeCanvas(doc.w, doc.h);
      const g = comp.getContext('2d'); g.fillStyle = doc.bg || '#fff'; g.fillRect(0, 0, doc.w, doc.h);
      compositeLayers(g, doc.layers, swap, doc.w, doc.h); compDirty = true;
      vg.drawImage(comp, 0, 0);
    }
  } else {
    if (compDirty) rebuildComp();
    vg.drawImage(comp, 0, 0);
  }
  drawOverlays(m);
}
function loop(){ if (needsDraw) draw(); requestAnimationFrame(loop); }

function drawOverlays(m){
  const g = vg, px = 1/V.zoom;
  g.lineWidth = px;
  // page guides: trim and safe area
  if (SET.guides){
    g.setLineDash([6*px, 5*px]);
    const t = Math.round(Math.min(doc.w, doc.h)*.035), s = Math.round(Math.min(doc.w, doc.h)*.085);
    g.strokeStyle = 'rgba(230,57,70,.55)'; g.strokeRect(t, t, doc.w - 2*t, doc.h - 2*t);
    g.strokeStyle = 'rgba(60,140,255,.5)'; g.strokeRect(s, s, doc.w - 2*s, doc.h - 2*s);
    g.setLineDash([]);
  }
  if (SET.symmetry){ const x = doc.w/2; g.strokeStyle = 'rgba(76,195,138,.8)'; g.setLineDash([10*px, 6*px]); g.beginPath(); g.moveTo(x, -doc.h); g.lineTo(x, doc.h*2); g.stroke(); g.setLineDash([]); }
  // perspective
  if ((SET.ruler || tool === 'persp') && doc.vps?.length){
    const R = Math.hypot(doc.w, doc.h)*1.5;
    doc.vps.forEach((v, i) => {
      g.strokeStyle = ['rgba(230,57,70,.28)', 'rgba(60,140,255,.28)', 'rgba(76,195,138,.28)'][i % 3];
      for (let k = 0; k < 36; k++){ const a = k/36*Math.PI*2; g.beginPath(); g.moveTo(v.x, v.y); g.lineTo(v.x + Math.cos(a)*R, v.y + Math.sin(a)*R); g.stroke(); }
      g.fillStyle = ['#e63946', '#3c8cff', '#4cc38a'][i % 3]; g.beginPath(); g.arc(v.x, v.y, 9*px, 0, 7); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2*px; g.stroke(); g.lineWidth = px;
    });
  }
  if (tool === 'ppat' && ppPts?.length){
    const pts = [...ppPts]; if (hover && pts.length < 4){ const h = toDoc(hover.x, hover.y); pts.push(h); }
    if (pts.length === 4){ g.globalAlpha = .55; drawPattern(g, pts, {...SET.ppat, width: SET.ppat.width, color: '#3c8cff', seed: 7}); g.globalAlpha = 1; }
    g.strokeStyle = '#3c8cff'; g.lineWidth = 1.5*px; g.setLineDash([6*px, 4*px]); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); if (pts.length === 4) g.closePath(); g.stroke(); g.setLineDash([]);
    ppPts.forEach((p, i) => { g.fillStyle = '#3c8cff'; g.beginPath(); g.arc(p.x, p.y, 6*px, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `${11*px}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, p.x, p.y); });
    g.lineWidth = px;
  }
  if (drag?.kind === 'lasso' && drag.pts.length > 1){
    g.strokeStyle = '#000'; g.lineWidth = 2*px; g.setLineDash([5*px, 4*px]); g.beginPath(); drag.pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.stroke();
    g.strokeStyle = '#fff'; g.lineDashOffset = 5*px; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    g.fillStyle = drag.erase ? 'rgba(230,57,70,.15)' : 'rgba(60,140,255,.15)'; g.fill();
  }
  if (drag?.kind === 'speed' && drag.end){
    const {a, end} = drag, dx = end.x - a.x, dy = end.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy/L*SET.speed.band, ny = dx/L*SET.speed.band;
    g.strokeStyle = 'rgba(60,140,255,.9)'; g.lineWidth = 2*px; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(end.x, end.y); g.stroke();
    g.setLineDash([6*px, 4*px]); g.beginPath(); g.moveTo(a.x + nx, a.y + ny); g.lineTo(end.x + nx, end.y + ny); g.moveTo(a.x - nx, a.y - ny); g.lineTo(end.x - nx, end.y - ny); g.stroke(); g.setLineDash([]);
  }
  if (drag?.kind === 'focus' && drag.end){
    const {a, end} = drag; g.strokeStyle = 'rgba(60,140,255,.9)'; g.lineWidth = 2*px; g.setLineDash([6*px, 4*px]);
    g.beginPath(); g.ellipse(a.x, a.y, Math.max(4, Math.abs(end.x - a.x)), Math.max(4, Math.abs(end.y - a.y)), 0, 0, 7); g.stroke(); g.setLineDash([]);
  }
  if (drag?.kind === 'frame' && drag.end){
    const {a, end} = drag; g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = SET.frame.width; g.strokeRect(Math.min(a.x, end.x), Math.min(a.y, end.y), Math.abs(end.x - a.x), Math.abs(end.y - a.y));
  }
  drawPartOverlay(g);
  // brush cursor (screen space)
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (hover && ['brush', 'eraser'].includes(tool) && !keys.has(' ')){
    const b = currentBrush(), r = Math.max(1, b.size*sizeScale(b)*V.zoom/2);
    g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.75)'; g.beginPath(); g.arc(hover.x, hover.y, r, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(hover.x, hover.y, r + 1, 0, 7); g.stroke();
    if (r < 4){ g.strokeStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.moveTo(hover.x - 7, hover.y); g.lineTo(hover.x - 3, hover.y); g.moveTo(hover.x + 3, hover.y); g.lineTo(hover.x + 7, hover.y); g.moveTo(hover.x, hover.y - 7); g.lineTo(hover.x, hover.y - 3); g.moveTo(hover.x, hover.y + 3); g.lineTo(hover.x, hover.y + 7); g.stroke(); }
  } else if (hover && !drag){
    g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.moveTo(hover.x - 8, hover.y); g.lineTo(hover.x + 8, hover.y); g.moveTo(hover.x, hover.y - 8); g.lineTo(hover.x, hover.y + 8); g.stroke();
    g.strokeStyle = '#fff'; g.beginPath(); g.arc(hover.x, hover.y, 2, 0, 7); g.stroke();
  }
}

// ------------------------------------------------------------------ brushes
function currentBrush(){ return brushById(tool === 'eraser' ? SET.eraseId : SET.brushId); }
function sizeScale(b){ return (SET.sizes[b.id] ?? b.size)/b.size; }
function opacityScale(b){ return (SET.opac[b.id] ?? 100)/100; }
function selectBrush(id){
  const b = brushById(id);
  if (b.tool === 'erase'){ SET.eraseId = b.id; setTool('eraser'); }
  else { SET.brushId = b.id; setTool('brush'); }
  saveSettings(); renderBrushes(); syncSliders(); renderQuick(); redraw();
}

const previewCache = new Map();
function brushPreview(b, c){
  const W = c.width = 240, H = c.height = 72, key = JSON.stringify(b);
  if (previewCache.has(key)){ c.getContext('2d').drawImage(previewCache.get(key), 0, 0); return; }
  const layer = {id: 'p', canvas: makeCanvas(W, H), alphaLock: false};
  if (b.tool === 'erase' || /^#f/i.test(b.color || '')){ const g = layer.canvas.getContext('2d'); g.fillStyle = '#333'; g.fillRect(0, 0, W, H); }
  const stampy = b.spacing >= 1 && b.tip && b.tip !== 'round';
  const scale = Math.min(1, (b.tone || b.halftone ? 54 : stampy ? (b.size >= 150 ? 64 : 50) : b.tip && b.tip !== 'round' ? (b.size >= 150 ? 46 : 34) : 18)/b.size);
  const s = new Stroke({doc: {w: W, h: H}, layer, brush: b, color: '#000000', sizeScale: scale, opacityScale: 1, zoom: 1, stabilizeLevel: 0,
    magnet: null, ruler: null, symmetry: null, cleanOnLift: false, pointerType: 'pen'}, makeCanvas(W, H), makeCanvas(W, H));
  const pts = [];
  for (let i = 0; i <= 60; i++){ const t = i/60; pts.push(stampy && b.size >= 150 ? {x: 36 + t*(W - 72), y: H/2, p: 1} : {x: 18 + t*(W - 36), y: H/2 + Math.sin(t*Math.PI*2)*H*.22, p: Math.sin(t*Math.PI)*.9 + .1}); }
  s.add(pts); s.commit({pixels(){}});
  const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(layer.canvas, 0, 0);
  previewCache.set(key, cloneCanvas(c));
}

function renderBrushes(){
  $('#packs').innerHTML = PACKS.map(p => `<button data-pack="${p.id}" class="${p.id === SET.pack ? 'on' : ''}" title="${esc(p.blurb)}">${p.icon} ${esc(p.name)}</button>`).join('');
  const pack = PACKS.find(p => p.id === SET.pack) || PACKS[0];
  $('#packBlurb').innerHTML = esc(pack.blurb + (pack.id === 'mine' && !BRUSHES.some(b => b.pack === 'mine') ? ' — none yet. Use ⚙ Edit brush → Save as my brush.' : '')) +
    ` <button type="button" id="packGuide" title="See every brush in this pack drawn out, with what each one is for">📖 Guide &amp; examples</button>`;
  const list = BRUSHES.filter(b => b.pack === SET.pack), cur = currentBrush().id;
  $('#brushList').innerHTML = list.map(b => {
    const slot = SET.favorites.indexOf(b.id);
    return `<button class="brush ${b.id === cur ? 'on' : ''}" data-brush="${b.id}" title="${esc(b.desc || b.name)}"><canvas></canvas><div>${esc(b.name)}<small>${b.tool === 'erase' ? 'eraser' : b.tone ? 'screentone' : b.halftone ? 'tone airbrush' : b.straight ? 'straight line' : Math.round(SET.sizes[b.id] ?? b.size) + ' px'}${b.magnet ? ' · 🧲' : ''}</small></div>${slot >= 0 ? `<span class="slot">${slot + 1}</span>` : ''}</button>`;
  }).join('');
  $$('#brushList .brush').forEach(el => brushPreview(brushById(el.dataset.brush), el.querySelector('canvas')));
}
$('#packs').onclick = e => { const b = e.target.closest('[data-pack]'); if (!b) return; SET.pack = b.dataset.pack; saveSettings(); renderBrushes(); };
$('#packBlurb').onclick = e => { if (e.target.closest('#packGuide')) packGuide(SET.pack); };
function packGuide(id){
  const pack = PACKS.find(p => p.id === id) || PACKS[0], list = BRUSHES.filter(b => b.pack === pack.id);
  const kind = b => b.tool === 'erase' ? 'Eraser' : b.tone ? 'Screentone / pattern' : b.halftone ? 'Tone airbrush' : b.straight ? 'Straight line' : b.spacing >= 1 ? 'Stamp / effect' : b.magnet ? 'Inking pen · follows the sketch 🧲' : 'Brush';
  const html = `<div class="guidePacks">${PACKS.map(p => `<button type="button" data-gp="${p.id}" class="${p.id === pack.id ? 'on' : ''}">${p.icon} ${esc(p.name)}</button>`).join('')}</div>
    <p class="guideAbout"><b>${pack.icon} ${esc(pack.name)}</b> — ${esc(pack.about || pack.blurb)}</p>
    ${pack.tips ? `<p class="guideTip">💡 ${esc(pack.tips)}</p>` : ''}
    <div class="guideGrid">${list.map(b => `<div class="gItem"><canvas data-gb="${b.id}" width="240" height="72"></canvas>
      <div><b>${esc(b.name)}</b><small>${kind(b)}</small>${b.desc ? `<span>${esc(b.desc)}</span>` : ''}</div>
      <button type="button" data-use="${b.id}">Use</button></div>`).join('') || '<p>No brushes here yet.</p>'}</div>`;
  sheet(`Brush guide — ${pack.name}`, html, d => {
    d.querySelectorAll('canvas[data-gb]').forEach(c => brushPreview(brushById(c.dataset.gb), c));
    $('#dlgForm').onclick = e => {
      const gp = e.target.closest('[data-gp]'); if (gp){ e.preventDefault(); packGuide(gp.dataset.gp); return; }
      const u = e.target.closest('[data-use]'); if (u){ e.preventDefault(); SET.pack = pack.id; saveSettings(); selectBrush(u.dataset.use); renderBrushes(); d.close(); }
    };
  });
  $('#dlg').classList.add('wide');
  const d = $('#dlg'), prev = d.onclose; d.onclose = () => { d.classList.remove('wide'); prev?.(); };
}
$('#brushList').onclick = e => { const b = e.target.closest('[data-brush]'); if (b) selectBrush(b.dataset.brush); };
$('#brushList').oncontextmenu = e => {
  const b = e.target.closest('[data-brush]'); if (!b) return; e.preventDefault();
  const n = prompt(`Put "${brushById(b.dataset.brush).name}" on quick slot (1–9):`, ''); const k = parseInt(n);
  if (k >= 1 && k <= 9){ SET.favorites[k - 1] = b.dataset.brush; saveSettings(); renderBrushes(); renderQuick(); }
};

// ------------------------------------------------------------------ size / opacity / color
const sizeToSlider = px => Math.round(Math.log(px/.5)/Math.log(1000)*1000);
const sliderToSize = v => +(0.5*Math.pow(1000, v/1000)).toFixed(1);
function syncSliders(){
  const b = currentBrush(), px = SET.sizes[b.id] ?? b.size;
  $('#sSize').value = sizeToSlider(px); $('#oSize').textContent = px < 10 ? px.toFixed(1) : Math.round(px);
  $('#sOpac').value = SET.opac[b.id] ?? 100; $('#oOpac').textContent = (SET.opac[b.id] ?? 100) + '%';
}
$('#sSize').oninput = () => { const b = currentBrush(); SET.sizes[b.id] = sliderToSize(+$('#sSize').value); syncSliders(); saveSettings(); redraw(); };
$('#sOpac').oninput = () => { const b = currentBrush(); SET.opac[b.id] = +$('#sOpac').value; syncSliders(); saveSettings(); };
function nudgeSize(f){ const b = currentBrush(); SET.sizes[b.id] = clamp(+((SET.sizes[b.id] ?? b.size)*f).toFixed(1), .5, 500); syncSliders(); saveSettings(); redraw(); toast(`Size ${SET.sizes[b.id]} px`, 900); }
function nudgeOpac(d){ const b = currentBrush(); SET.opac[b.id] = clamp((SET.opac[b.id] ?? 100) + d, 1, 100); syncSliders(); saveSettings(); toast(`Opacity ${SET.opac[b.id]}%`, 900); }

const SWATCHES = ['#000000', '#ffffff', '#404040', '#808080', '#bfbfbf', '#e63946', '#3c8cff', '#f4a261'];
function setColor(c){ SET.color = c; SET.recent = [c, ...SET.recent.filter(x => x !== c)].slice(0, 6); saveSettings(); renderColors(); }
function renderColors(){
  $('#cMain').style.background = SET.color; $('#cPick').value = SET.color;
  $('#cList').innerHTML = SWATCHES.map(c => `<button class="swatch" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('');
}
$('#cList').onclick = e => { const b = e.target.closest('[data-c]'); if (b) setColor(b.dataset.c); };
$('#cPick').oninput = () => setColor($('#cPick').value);
$('#cSwap').onclick = () => setColor(SET.color === '#ffffff' ? '#000000' : '#ffffff');
$('#cMain').onclick = () => $('#cPick').click();

// ------------------------------------------------------------------ tools
const TOOLS = [
  ['brush', '✒️', 'B', 'Ink brush'], ['eraser', '🩹', 'E', 'Eraser'], ['lasso', '➰', 'L', 'Lasso fill: loop an area to fill it with black, white or tone (hold Alt to cut it out)'],
  ['fill', '🪣', 'F', 'Fill a closed area'], ['pick', '💧', 'I', 'Pick a color'], ['move', '✥', 'V', 'Move the layer'], ['part', '🧩', 'C', 'Part tool: move, size, crop, erase, warp and bend parts from the Parts tab'], '-',
  ['speed', '💨', 'U', 'Speed lines: drag in the direction of motion'], ['focus', '🎯', 'O', 'Focus lines: drag out from the centre'], ['frame', '▭', 'K', 'Panel frame: drag a box'], ['ppat', '🏢', 'J', 'Perspective pattern: click the 4 corners of a wall or floor to fill it with windows, bricks, tiles… in perspective'],
  ['text', 'Ａ', 'T', 'Text and sound effects'], ['persp', '📐', 'P', 'Perspective ruler: click to place vanishing points'], ['hand', '✋', 'Space', 'Move the view'],
];
function renderTools(){
  $('#tools').innerHTML = TOOLS.map(t => t === '-' ? '<hr>' : `<button data-tool="${t[0]}" class="${t[0] === tool ? 'on' : ''}" title="${esc(t[3])} (${t[2]})">${t[1]}<small>${t[2] === 'Space' ? '␣' : t[2]}</small></button>`).join('');
}
$('#tools').onclick = e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); };
function setTool(t){
  tool = t; ppPts = null; renderTools(); renderOpts(); syncSliders(); redraw();
  if (t === 'brush' || t === 'eraser') renderBrushes();
  if (t === 'part'){ const A = activeLayer(doc); if (A?.part) editPart(A); } else if (PS){ partCommit(); }
  hint({lasso: 'Loop around an area and lift to fill it. Hold Alt to cut it out instead.', fill: 'Tap inside a closed shape to fill it.', speed: 'Drag in the direction things are moving.',
    focus: 'Press on the centre of attention, drag out to size the empty middle.', frame: 'Drag a box to draw a panel border on the Frames layer.', text: 'Tap where the text should go.',
    ppat: 'Click the 4 corners of a wall or floor in order (top-left, top-right, bottom-right, bottom-left). Esc starts over.', persp: 'Tap to add a vanishing point (up to 3). Drag one to move it, double-tap to remove it.', move: 'Drag to move the whole layer. Arrow keys nudge it.', part: 'Drag the part to move it, corners to size it, the round handle to rotate. Pick Crop, Erase, Warp… above.', pick: 'Tap to pick up a color.'}[t] || '');
}

// contextual options under the top bar
function renderOpts(){
  const o = $('#opts'), b = currentBrush();
  const rng = (id, label, min, max, step, val, fmt = v => v) => `<label>${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b id="${id}V">${fmt(val)}</b></label>`;
  const chk = (id, label, on) => `<label><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> ${label}</label>`;
  let h = '';
  const fillSrc = () => `<label>Fill with <select id="oFillSrc">${[['color', 'Current color'], ['black', 'Black'], ['white', 'White'], ['tone', 'Screentone']].map(([v, l]) => `<option value="${v}" ${SET.fill.source === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label ${SET.fill.source === 'tone' ? '' : 'hidden'}>Tone <select id="oFillTone">${BRUSHES.filter(x => x.tone).map(x => `<option value="${x.id}" ${SET.fill.tone === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`;
  if (tool === 'brush' || tool === 'eraser'){
    h = `<b>${esc(b.name)}</b>` +
      rng('oStab', '🪢 Steady', 0, 10, 1, SET.stabilize) +
      (tool === 'brush' ? chk('oMag', `<span title="Follows ${esc(magnetSourceText())}">🧲 Ink Magnet</span>`, SET.magnet.on) + rng('oMagS', 'pull', 0, 100, 5, Math.round(SET.magnet.strength*100), v => v + '%') + rng('oMagR', 'reach', 4, 40, 1, SET.magnet.radius, v => v + 'px') : '') +
      rng('oFeel', '🖊 Pen feel', 40, 250, 5, Math.round(SET.penFeel*100), v => v < 90 ? 'soft' : v > 115 ? 'firm' : 'normal') +
      (SET.trace.on ? rng('oTrF', '💡 see-through', 10, 100, 5, Math.round(SET.trace.fade*100), v => v + '%') + chk('oTrT', 'blue', SET.trace.tint) : '') +
      (tool === 'brush' && b.flippable ? chk('oFlip', '<span title="Mirror the stamp left-right — use it for the other eye (shortcut: A)">↔ Flip stamp</span>', SET.flipStamp) : '') +
      (tool === 'brush' && b.backfill ? chk('oBack', '<span title="Paints white inside the stamp first, so it covers what is behind it">⬜ White fill behind</span>', SET.backfill) : '') +
      chk('oClean', 'Smooth on lift', SET.clean) + chk('oQS', 'Hold to straighten', SET.quickShape) +
      `<button id="oEdit">⚙ Edit brush</button>`;
  } else if (tool === 'lasso'){
    h = fillSrc() + `<span class="muted">Alt = cut out · tip: use a Tones layer</span>`;
  } else if (tool === 'fill'){
    h = fillSrc() + `<label>Look at <select id="oFillRef"><option value="all" ${SET.fill.ref === 'all' ? 'selected' : ''}>All layers</option><option value="layer" ${SET.fill.ref === 'layer' ? 'selected' : ''}>This layer</option></select></label>` +
      rng('oTol', 'Tolerance', 5, 200, 5, SET.fill.tol) + rng('oGrow', 'Tuck under lines', 0, 6, 1, SET.fill.grow, v => v + 'px') + rng('oGap', 'Close gaps', 0, 8, 1, SET.fill.gap, v => v + 'px');
  } else if (tool === 'speed'){
    h = rng('oSC', 'Lines', 5, 200, 1, SET.speed.count) + rng('oSW', 'Thickness', 1, 20, .5, SET.speed.width) + rng('oSB', 'Band width', 10, 1200, 10, SET.speed.band) + chk('oFxNew', 'On a new layer', SET.fx.newLayer);
  } else if (tool === 'focus'){
    h = rng('oFC', 'Lines', 20, 500, 5, SET.focus.count) + rng('oFW', 'Thickness', 1, 30, .5, SET.focus.width) + rng('oFJ', 'Ragged edge', 0, 100, 5, Math.round(SET.focus.jitter*100), v => v + '%') + chk('oFxNew', 'On a new layer', SET.fx.newLayer);
  } else if (tool === 'frame'){
    h = rng('oFrW', 'Border thickness', 1, 30, 1, SET.frame.width, v => v + 'px') + `<span class="muted">Draws on the "Frames" layer</span>`;
  } else if (tool === 'ppat'){
    h = `<label>Pattern <select id="oPPK">${PP_KINDS.map(([k, n]) => `<option value="${k}" ${SET.ppat.kind === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` +
      rng('oPPR', 'Rows / floors', 1, 60, 1, SET.ppat.rows) + rng('oPPC', 'Columns', 1, 40, 1, SET.ppat.cols) + rng('oPPW', 'Line', .5, 12, .5, SET.ppat.width, v => v + 'px') +
      `<span class="muted">${ppPts ? ppPts.length + ' of 4 corners' : 'Click 4 corners'}</span>`;
  } else if (tool === 'persp'){
    h = chk('oRuler', 'Snap lines to the points while inking', SET.ruler) + chk('oHV', 'Also horizontal & vertical', SET.rulerHV) + `<button id="oVpClear">Remove all points</button>`;
  } else if (tool === 'text'){
    h = `<label>Font <select id="oTF">${['sans-serif', 'serif', '"Comic Sans MS", cursive', 'Impact, sans-serif', 'Georgia, serif', '"Arial Black", sans-serif', 'monospace'].map(f => `<option ${SET.text.font === f ? 'selected' : ''} value='${f}'>${esc(f.split(',')[0].replace(/"/g, ''))}</option>`).join('')}</select></label>` +
      rng('oTS', 'Size', 10, 400, 2, SET.text.size) + chk('oTV', 'Vertical (top to bottom)', SET.text.vertical) + chk('oTB', 'Bold', SET.text.bold) + chk('oTO', 'White outline (SFX)', SET.text.outline) +
      `<span class="muted">For bubbles and lettering, Page Studio has more.</span>`;
  } else if (tool === 'part'){
    h = PS ? PART_SUBS.map(([id, ic, t]) => `<button class="psub ${partSub === id ? 'on' : ''}" data-psub="${id}" title="${esc(t)}">${ic} ${id}</button>`).join('') + rng('oPB', 'brush', 4, 300, 2, partBrush, v => v + 'px') +
      `<button id="oPRef">${PS.P.mode === 'ref' ? '🔵 Reference' : '✒️ Permanent'}</button><button id="oPMirror" title="Mirrored copy beside it">🪞</button><button id="oPDone">✓ Done</button>`
      : `<span class="muted">Tap a part on the page to edit it, or place one from the <b>Parts</b> tab.</span><button id="oPOpen">🧩 Open Parts</button>`;
  } else if (tool === 'move'){
    h = `<span class="muted">Moving “${esc(activeLayer(doc)?.name)}”. Arrow keys nudge 1px (Shift = 10px).</span>`;
  } else h = `<span class="muted">Zoom ${Math.round(V.zoom*100)}% · rotate ${Math.round(V.rot)}°</span>`;
  o.innerHTML = h;
  const on = (id, ev, fn) => { const el = $('#' + id); if (el) el[ev] = fn; };
  const rv = (id, f, k) => on(id, 'oninput', e => { const v = +e.target.value; f(v); const out = $('#' + id + 'V'); if (out) out.textContent = k ? k(v) : v; saveSettings(); renderQuick(); });
  rv('oStab', v => SET.stabilize = v);
  if (tool === 'part'){
    $$('#opts [data-psub]').forEach(b => b.onclick = () => { partSub = b.dataset.psub; renderOpts(); renderPartsTab(); redraw(); });
    on('oPB', 'oninput', e => { partBrush = +e.target.value; $('#oPBV').textContent = partBrush + 'px'; redraw(); });
    on('oPRef', 'onclick', () => setPartMode(PS.P.mode === 'ref' ? 'ink' : 'ref'));
    on('oPMirror', 'onclick', () => duplicatePart(true));
    on('oPDone', 'onclick', () => { PS = null; setTool('brush'); renderPartsTab(); redraw(); });
    on('oPOpen', 'onclick', () => showTab('parts'));
  }
  on('oMag', 'onchange', e => { SET.magnet.on = e.target.checked; saveSettings(); renderQuick(); });
  rv('oMagS', v => SET.magnet.strength = v/100, v => v + '%'); rv('oMagR', v => SET.magnet.radius = v, v => v + 'px');
  rv('oFeel', v => SET.penFeel = v/100, v => v < 90 ? 'soft' : v > 115 ? 'firm' : 'normal');
  rv('oTrF', v => { SET.trace.fade = v/100; compDirty = true; redraw(); }, v => v + '%');
  on('oTrT', 'onchange', e => { SET.trace.tint = e.target.checked; compDirty = true; saveSettings(); redraw(); });
  on('oClean', 'onchange', e => { SET.clean = e.target.checked; saveSettings(); renderQuick(); });
  on('oBack', 'onchange', e => { SET.backfill = e.target.checked; saveSettings(); });
  on('oFlip', 'onchange', e => { SET.flipStamp = e.target.checked; saveSettings(); });
  on('oQS', 'onchange', e => { SET.quickShape = e.target.checked; saveSettings(); renderQuick(); });
  on('oEdit', 'onclick', () => brushEditor());
  on('oFillSrc', 'onchange', e => { SET.fill.source = e.target.value; saveSettings(); renderOpts(); });
  on('oFillTone', 'onchange', e => { SET.fill.tone = e.target.value; saveSettings(); });
  on('oFillRef', 'onchange', e => { SET.fill.ref = e.target.value; saveSettings(); });
  rv('oTol', v => SET.fill.tol = v); rv('oGrow', v => SET.fill.grow = v, v => v + 'px'); rv('oGap', v => SET.fill.gap = v, v => v + 'px');
  rv('oSC', v => SET.speed.count = v); rv('oSW', v => SET.speed.width = v); rv('oSB', v => SET.speed.band = v);
  rv('oFC', v => SET.focus.count = v); rv('oFW', v => SET.focus.width = v); rv('oFJ', v => SET.focus.jitter = v/100, v => v + '%');
  on('oFxNew', 'onchange', e => { SET.fx.newLayer = e.target.checked; saveSettings(); });
  rv('oFrW', v => SET.frame.width = v, v => v + 'px');
  on('oPPK', 'onchange', e => { SET.ppat.kind = e.target.value; saveSettings(); redraw(); });
  rv('oPPR', v => { SET.ppat.rows = v; redraw(); }); rv('oPPC', v => { SET.ppat.cols = v; redraw(); }); rv('oPPW', v => { SET.ppat.width = v; redraw(); }, v => v + 'px');
  on('oRuler', 'onchange', e => { SET.ruler = e.target.checked; saveSettings(); renderQuick(); redraw(); });
  on('oHV', 'onchange', e => { SET.rulerHV = e.target.checked; saveSettings(); });
  on('oVpClear', 'onclick', () => { doc.vps = []; scheduleSave(); redraw(); });
  on('oTF', 'onchange', e => { SET.text.font = e.target.value; saveSettings(); });
  rv('oTS', v => SET.text.size = v);
  on('oTV', 'onchange', e => { SET.text.vertical = e.target.checked; saveSettings(); });
  on('oTB', 'onchange', e => { SET.text.bold = e.target.checked; saveSettings(); });
  on('oTO', 'onchange', e => { SET.text.outline = e.target.checked; saveSettings(); });
}

// floating quick bar (for pen-only use)
function renderQuick(){
  const q = $('#quick'), b = (on, id, label, title) => `<button id="${id}" class="${on ? 'on' : ''}" title="${esc(title)}">${label}</button>`;
  const sketchHidden = doc && doc.layers.some(l => l.role === 'sketch') && doc.layers.filter(l => l.role === 'sketch').every(l => !l.visible);
  q.innerHTML =
    b(SET.magnet.on, 'qMag', '🧲 Magnet', 'Ink Magnet keeps your line on the sketch (M)') +
    `<button id="qStab" title="Stabilizer: tap to change (S)">🪢 ${SET.stabilize}</button>` +
    b(SET.quickShape, 'qQS', '📏 Hold', 'Hold the pen still at the end of a line to make it straight, or a circle (Q)') +
    b(SET.ruler, 'qRuler', '📐', 'Perspective ruler on/off') +
    b(SET.symmetry, 'qSym', '⟷', 'Mirror drawing (Y)') +
    b(V.flip, 'qFlip', '⇋', 'Flip the view to check your drawing (H)') +
    b(SET.trace.on, 'qTrace', '💡 Trace', 'Trace mode: see through to the layers underneath (faded blue) and snap to their lines (W)') +
    b(sketchHidden, 'qSketch', '👁 Sketch', 'Hide/show the sketch layers (`)') +
    '<span class="sep"></span>' +
    SET.favorites.map((id, i) => { const br = brushById(id); return `<button class="fav ${currentBrush().id === id ? 'on' : ''}" data-fav="${i}" title="${i + 1}: ${esc(br.name)}">${i + 1}<br>${esc(br.name.split(/[ (]/)[0].slice(0, 6))}</button>`; }).join('') +
    '<span class="sep"></span>' +
    `<button id="qUndo" title="Undo">↶</button><button id="qRedo" title="Redo">↷</button>`;
}
$('#quick').onclick = e => {
  const t = e.target.closest('button'); if (!t) return;
  const fav = t.dataset.fav; if (fav != null){ selectBrush(SET.favorites[+fav]); return; }
  ({qMag: toggleMagnet, qStab: cycleStab, qQS: () => { SET.quickShape = !SET.quickShape; }, qRuler: () => { SET.ruler = !SET.ruler; if (SET.ruler && !doc.vps.length) toast('Pick 📐 (P) and tap to place vanishing points; until then lines snap level/upright'); },
    qSym: () => { SET.symmetry = !SET.symmetry; }, qFlip: () => { V.flip = !V.flip; }, qTrace: toggleTrace, qSketch: toggleSketch, qUndo: undo, qRedo: redo})[t.id]?.();
  saveSettings(); renderQuick(); renderOpts(); redraw();
};
function toggleMagnet(){ SET.magnet.on = !SET.magnet.on; toast(SET.magnet.on ? '🧲 Ink Magnet on — your line follows the sketch' : 'Ink Magnet off', 1500); saveSettings(); renderQuick(); renderOpts(); }
function cycleStab(){ const L = [0, 2, 4, 7, 10]; SET.stabilize = L[(L.indexOf(SET.stabilize) + 1) % L.length] ?? 0; toast(`Steady ${SET.stabilize}`, 900); saveSettings(); renderQuick(); renderOpts(); }
function toggleTrace(){
  SET.trace.on = !SET.trace.on; if (SET.trace.on && !SET.magnet.on) SET.magnet.on = true;
  compDirty = true; magnetKey = ''; saveSettings(); renderQuick(); renderOpts(); redraw();
  if (SET.trace.on && layerIndex(doc, activeLayer(doc).id) === 0) toast('💡 Trace is on — pick or add a layer above your drawing to trace onto', 3500);
  else toast(SET.trace.on ? '💡 Trace on: layers underneath show through, and your pen snaps to their lines' : 'Trace off', 2500);
}
function toggleSketch(){
  const sk = doc.layers.filter(l => l.role === 'sketch'); if (!sk.length) return toast('No layer is marked as Sketch (Layers tab → type)');
  const show = sk.every(l => !l.visible); sk.forEach(l => l.visible = show); layersChanged(); renderQuick();
}

// ------------------------------------------------------------------ pen input
const pointers = new Map();
let gesture = null;
function samplesOf(e){
  const list = e.getCoalescedEvents?.() || []; const evs = list.length ? list : [e], r = view.getBoundingClientRect();
  return evs.map(ev => {
    const d = toDoc(ev.clientX - r.left, ev.clientY - r.top);
    let p = ev.pointerType === 'pen' ? ev.pressure : 1; if (ev.pointerType === 'pen' && p === 0) p = .02;
    return {x: d.x, y: d.y, p: Math.pow(p, SET.penFeel)};
  });
}
function localPos(e){ const r = view.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }

view.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { view.setPointerCapture(e.pointerId); } catch(err){}
  if (e.pointerType === 'pen') penSeen = Date.now();
  pointers.set(e.pointerId, {...localPos(e), type: e.pointerType, t: Date.now()});
  const touches = [...pointers.values()].filter(p => p.type === 'touch');
  if (e.pointerType === 'touch'){
    const fingerDraws = SET.fingerDraws === 'on' || (SET.fingerDraws === 'auto' && !penSeen);
    if (touches.length >= 2 || !fingerDraws){
      if (stroke && stroke.pointerType === 'touch'){ stroke.cancel(); stroke = null; redraw(); }
      if (drag?.pointerType === 'touch') drag = null;
      startGesture(); return;
    }
  }
  if (gesture) return;
  const pos = localPos(e), d = toDoc(pos.x, pos.y);
  // view moves
  if (e.button === 1 || keys.has(' ') || tool === 'hand'){ drag = {kind: 'pan', start: pos, px: V.px, py: V.py, pointerId: e.pointerId}; return; }
  if (keys.has('r')){ drag = {kind: 'rotate', start: pos, rot: V.rot, pointerId: e.pointerId}; return; }
  // pen eraser end / barrel button / alt / right-click
  const penEraser = e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32));
  if (keys.has('Alt') && (tool === 'brush' || tool === 'eraser' || tool === 'fill') || (e.button === 2 && tool !== 'lasso') || (e.pointerType === 'pen' && e.buttons === 2)){ pickColor(d); drag = {kind: 'pick', pointerId: e.pointerId}; return; }
  if (tool === 'part'){ partPointerDown(d, e); return; }
  const L = activeLayer(doc);
  const paints = ['brush', 'eraser', 'lasso', 'fill', 'move', 'speed', 'focus', 'text'].includes(tool) || penEraser;
  if (paints && L.locked && !['focus', 'speed', 'text'].includes(tool)) return toast('This layer is locked 🔒');
  if (paints && L.part && !['focus', 'speed', 'text'].includes(tool)) bakePart(L);
  if (paints && !L.visible && !['focus', 'speed', 'text'].includes(tool)) toast('Heads up: you are drawing on a hidden layer');
  if (tool === 'brush' || tool === 'eraser' || penEraser){
    const b = penEraser ? brushById(SET.eraseId) : currentBrush();
    beginStroke(e, b, e.shiftKey);
    stroke.add(samplesOf(e)); redraw();
    return;
  }
  const kind = tool;
  if (kind === 'pick'){ pickColor(d); drag = {kind: 'pick', pointerId: e.pointerId}; return; }
  if (kind === 'lasso'){ drag = {kind, pts: [d], erase: keys.has('Alt') || e.button === 2, pointerId: e.pointerId}; return; }
  if (kind === 'fill'){ doFill(d); return; }
  if (kind === 'move'){ const prev = makeCanvas(doc.w, doc.h); buildLive(); drag = {kind, start: d, dx: 0, dy: 0, swap: {id: L.id, canvas: prev}, pointerId: e.pointerId}; updateMove(); return; }
  if (['speed', 'focus', 'frame'].includes(kind)){ drag = {kind, a: d, end: null, pointerId: e.pointerId, pointerType: e.pointerType}; return; }
  if (kind === 'text'){ textAt(d); return; }
  if (kind === 'ppat'){
    ppPts = [...(ppPts || []), d];
    if (ppPts.length === 4){ applyPattern(ppPts); ppPts = null; }
    renderOpts(); redraw(); return;
  }
  if (kind === 'persp'){
    const hit = doc.vps.findIndex(v => Math.hypot(v.x - d.x, v.y - d.y)*V.zoom < 18);
    if (hit >= 0){
      if (Date.now() - (doc._lastVpTap || 0) < 350 && doc._lastVpIdx === hit){ doc.vps.splice(hit, 1); scheduleSave(); redraw(); return; }
      doc._lastVpTap = Date.now(); doc._lastVpIdx = hit; drag = {kind: 'vp', i: hit, pointerId: e.pointerId}; return;
    }
    if (doc.vps.length >= 3) return toast('3 points is the most. Drag one, or double-tap to remove it.');
    doc.vps.push({x: d.x, y: d.y}); SET.ruler = true; saveSettings(); renderQuick(); renderOpts(); scheduleSave(); redraw();
    drag = {kind: 'vp', i: doc.vps.length - 1, pointerId: e.pointerId};
  }
});

view.addEventListener('pointermove', e => {
  const pos = localPos(e);
  if (pointers.has(e.pointerId)) Object.assign(pointers.get(e.pointerId), pos);
  if (e.pointerType !== 'touch' || stroke?.pointerType === 'touch'){ hover = pos; redraw(); }
  if (gesture){ moveGesture(); return; }
  if (stroke && stroke.pointerId === e.pointerId){
    const s = samplesOf(e); stroke.add(s);
    // QuickShape: hold still → straight line / circle
    if (SET.quickShape && !stroke.shape){
      const last = s[s.length - 1], anchor = stroke.qsAnchor;
      if (!anchor || Math.hypot(last.x - anchor.x, last.y - anchor.y)*V.zoom > 4){
        stroke.qsAnchor = last; clearTimeout(stroke.qsT);
        stroke.qsT = setTimeout(() => { if (stroke && !stroke.shape && stroke.out.length > 6){ const sh = stroke.toShape(); if (sh){ hint(sh === 'line' ? 'Straight line — keep holding and move to aim it' : 'Circle'); redraw(); } } }, 600);
      }
    }
    redraw(); return;
  }
  if (!drag || drag.pointerId !== e.pointerId) return;
  const d = toDoc(pos.x, pos.y);
  switch (drag.kind){
    case 'pan': V.px = drag.px + pos.x - drag.start.x; V.py = drag.py + pos.y - drag.start.y; break;
    case 'rotate': { const r = view.getBoundingClientRect(), cx = r.width/2, cy = r.height/2;
      const a0 = Math.atan2(drag.start.y - cy, drag.start.x - cx), a1 = Math.atan2(pos.y - cy, pos.x - cx);
      let deg = drag.rot + (a1 - a0)*180/Math.PI; if (e.shiftKey) deg = Math.round(deg/15)*15; V.rot = deg; break; }
    case 'pick': pickColor(d); break;
    case 'lasso': { const l = drag.pts[drag.pts.length - 1]; if (Math.hypot(l.x - d.x, l.y - d.y)*V.zoom > 2) drag.pts.push(d); break; }
    case 'move': drag.dx = Math.round(d.x - drag.start.x); drag.dy = Math.round(d.y - drag.start.y); updateMove(); break;
    case 'speed': case 'focus': case 'frame': drag.end = d; break;
    case 'vp': doc.vps[drag.i] = {x: d.x, y: d.y}; break;
    case 'part': if (PS) partPointerMove(d, e); break;
  }
  redraw();
});
function endPointer(e){
  pointers.delete(e.pointerId);
  if (gesture){ if (![...pointers.values()].some(p => p.type === 'touch')) endGesture(); return; }
  if (stroke && stroke.pointerId === e.pointerId){ finishStroke(); return; }
  if (!drag || drag.pointerId !== e.pointerId) return;
  const dr = drag; drag = null;
  if (dr.kind === 'lasso') lassoFill(dr.pts, dr.erase);
  else if (dr.kind === 'move') commitMove(dr);
  else if (dr.kind === 'speed' && dr.end) effectOp('Speed lines', g => speedLines(g, dr.a.x, dr.a.y, dr.end.x, dr.end.y, SET.speed.band, {count: SET.speed.count, width: SET.speed.width, seed: Date.now() % 1e6, color: SET.color}));
  else if (dr.kind === 'focus' && dr.end) effectOp('Focus lines', g => focusLines(g, doc.w, doc.h, dr.a.x, dr.a.y, Math.max(20, Math.abs(dr.end.x - dr.a.x)), Math.max(20, Math.abs(dr.end.y - dr.a.y)), {count: SET.focus.count, width: SET.focus.width, jitter: SET.focus.jitter, seed: Date.now() % 1e6, color: SET.color}));
  else if (dr.kind === 'frame' && dr.end) drawFrame(dr.a, dr.end);
  else if (dr.kind === 'vp') scheduleSave();
  else if (dr.kind === 'part') partPointerUp();
  else if (dr.kind === 'rotate') renderOpts();
  redraw();
}
view.addEventListener('pointerup', endPointer);
view.addEventListener('pointercancel', e => { if (stroke && stroke.pointerId === e.pointerId){ stroke.cancel(); stroke = null; live = null; } pointers.delete(e.pointerId); if (gesture && !pointers.size) endGesture(); drag = null; redraw(); });
view.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !stroke){ hover = null; redraw(); } });
view.addEventListener('contextmenu', e => e.preventDefault());
view.addEventListener('wheel', e => {
  e.preventDefault(); const p = localPos(e);
  if (e.ctrlKey || e.metaKey || !e.deltaX && Math.abs(e.deltaY) > 40 && !e.shiftKey) zoomAt(Math.exp(-e.deltaY*(e.ctrlKey ? .01 : .0015)), p.x, p.y);
  else { V.px -= e.shiftKey ? e.deltaY : e.deltaX; V.py -= e.shiftKey ? 0 : e.deltaY; redraw(); }
}, {passive: false});

// two-finger pan / pinch / twist; quick taps = undo (2 fingers) and redo (3 fingers)
function startGesture(){
  const t = [...pointers.values()].filter(p => p.type === 'touch');
  if (gesture){ gesture.maxFingers = Math.max(gesture.maxFingers, t.length); resetGestureBase(); return; }
  gesture = {t0: Date.now(), maxFingers: t.length, moved: 0}; resetGestureBase();
}
function resetGestureBase(){
  const t = [...pointers.values()].filter(p => p.type === 'touch');
  const c = t.reduce((a, p) => ({x: a.x + p.x/t.length, y: a.y + p.y/t.length}), {x: 0, y: 0});
  Object.assign(gesture, {c0: c, d0: t.length > 1 ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) : 0, a0: t.length > 1 ? Math.atan2(t[1].y - t[0].y, t[1].x - t[0].x) : 0,
    V0: {...V}, docPt: toDoc(c.x, c.y), n: t.length});
}
function moveGesture(){
  const t = [...pointers.values()].filter(p => p.type === 'touch'); if (!t.length) return;
  if (t.length !== gesture.n){ gesture.maxFingers = Math.max(gesture.maxFingers, t.length); resetGestureBase(); return; }
  const c = t.reduce((a, p) => ({x: a.x + p.x/t.length, y: a.y + p.y/t.length}), {x: 0, y: 0});
  gesture.moved = Math.max(gesture.moved, Math.hypot(c.x - gesture.c0.x, c.y - gesture.c0.y));
  Object.assign(V, gesture.V0);
  if (t.length > 1){
    const d = Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y), a = Math.atan2(t[1].y - t[0].y, t[1].x - t[0].x);
    if (gesture.d0 > 10){ V.zoom = clamp(gesture.V0.zoom*d/gesture.d0, .03, 40); gesture.moved = Math.max(gesture.moved, Math.abs(d - gesture.d0)); }
    let rot = (a - gesture.a0)*180/Math.PI; if (Math.abs(rot) > 6 || gesture.rotating){ gesture.rotating = true; V.rot = gesture.V0.rot + rot; }
  }
  const s = toScreen(gesture.docPt.x, gesture.docPt.y); V.px += c.x - s.x; V.py += c.y - s.y;
  redraw();
}
function endGesture(){
  const g = gesture; gesture = null;
  if (g && Date.now() - g.t0 < 300 && g.moved < 12){ if (g.maxFingers === 2) undo(); else if (g.maxFingers === 3) redo(); }
}

// ------------------------------------------------------------------ strokes
// which layers Ink Magnet follows:
// 1. layers you switched 🧲 on, 2. in Trace mode everything visible under the current layer,
// 3. Sketch layers, 4. everything visible under the current layer
function magnetRefs(){
  const A = activeLayer(doc), ai = layerIndex(doc, A.id);
  const picked = doc.layers.filter(l => l.snap && l.id !== A.id);
  if (picked.length) return picked;
  const below = doc.layers.slice(0, ai).filter(l => l.visible && l.role !== 'text');
  if (SET.trace.on && below.length) return below;
  const sk = doc.layers.filter(l => l.role === 'sketch' && l.id !== A.id);
  if (sk.length) return sk;
  return below.length ? below : doc.layers.filter(l => l.visible && l.id !== A.id && l.role !== 'text');
}
function magnetSourceText(){
  const A = activeLayer(doc), picked = doc.layers.filter(l => l.snap && l.id !== A.id);
  if (picked.length) return picked.map(l => l.name).join(', ');
  if (SET.trace.on) return 'everything under this layer';
  return doc.layers.some(l => l.role === 'sketch' && l.id !== A.id) ? 'the Sketch layers' : 'everything under this layer';
}
function ensureMagnet(){
  const refs = magnetRefs(), key = refs.map(l => l.id + ':' + (l.ver || 0)).join('|') + doc.id;
  if (!refs.length) return false;
  if (key !== magnetKey){ magnet.build(refs, doc.w, doc.h); magnetKey = key; }
  return true;
}
function beginStroke(e, brush, straight){
  const L = activeLayer(doc);
  if (!buffer || buffer.width !== doc.w || buffer.height !== doc.h){ buffer = makeCanvas(doc.w, doc.h); preview = makeCanvas(doc.w, doc.h); }
  const useMag = SET.magnet.on && brush.magnet && brush.tool !== 'erase' && !brush.straight;
  const magOk = useMag && ensureMagnet();
  buildLive();
  stroke = new Stroke({doc, layer: L, brush, color: SET.color, sizeScale: sizeScale(brush), opacityScale: opacityScale(brush), zoom: V.zoom,
    stabilizeLevel: brush.straight ? 0 : SET.stabilize, magnet: magOk ? {...SET.magnet, on: true, map: magnet} : null,
    ruler: SET.ruler ? {on: true, vps: doc.vps, hv: SET.rulerHV} : null, symmetry: SET.symmetry ? {on: true, x: doc.w/2} : null,
    cleanOnLift: SET.clean, backfill: SET.backfill !== false, flipStamp: SET.flipStamp, pointerType: e.pointerType, straight}, buffer, preview);
  stroke.pointerId = e.pointerId;
}
function finishStroke(){
  const s = stroke; clearTimeout(s.qsT);
  const r = s.commit(hist);
  stroke = null; live = null; hint('');
  if (r){ const L = s.layer; L.ver = (L.ver || 0) + 1; compDirty = true; scheduleSave(); thumbSoon(L); }
  redraw();
}

// ------------------------------------------------------------------ other tools
function pickColor(d){
  if (compDirty) rebuildComp();
  const x = Math.floor(d.x), y = Math.floor(d.y); if (x < 0 || y < 0 || x >= doc.w || y >= doc.h) return;
  const src = traceActive() ? flatten(doc, {withRefs: true}) : comp;
  const p = src.getContext('2d', {willReadFrequently: true}).getImageData(x, y, 1, 1).data;
  setColor('#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join(''));
}
function fillStyleFor(g){
  const s = SET.fill.source;
  if (s === 'tone'){ const b = brushById(SET.fill.tone); return g.createPattern(toneTile(b.tone, SET.color === '#ffffff' ? '#ffffff' : '#000000'), 'repeat'); }
  return s === 'black' ? '#000000' : s === 'white' ? '#ffffff' : SET.color;
}
function lassoFill(pts, erase){
  if (pts.length < 3) return;
  const L = activeLayer(doc);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts){ x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  editPixels(hist, L, {x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4}, g => {
    g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath();
    if (erase) g.globalCompositeOperation = 'destination-out'; else if (L.alphaLock) g.globalCompositeOperation = 'source-atop';
    g.fillStyle = erase ? '#000' : fillStyleFor(g); g.fill(); g.restore();
  });
  L.ver = (L.ver || 0) + 1; compDirty = true; scheduleSave(); thumbSoon(L); redraw();
}
function doFill(d){
  const L = activeLayer(doc);
  busy(true, 'Filling…');
  setTimeout(() => {
    try {
      const ref = SET.fill.ref === 'layer' ? L.canvas : flatten(doc, {withRefs: true});
      // if the fill leaks out of the shape, try again closing bigger and bigger gaps in the lines
      let mask = null, b = null, closed = 0;
      const tries = [...new Set([SET.fill.gap, 3, 6, 10].filter(g => g >= SET.fill.gap))];
      for (const gap of tries){
        mask = floodMask(ref, d.x, d.y, {tolerance: SET.fill.tol, grow: SET.fill.grow, gapClose: gap});
        b = mask && contentBounds(mask);
        if (!b || b.w*b.h < doc.w*doc.h*.9){ closed = gap; break; }
      }
      if (!mask){ toast('Nothing to fill there'); return; }
      if (b && b.w*b.h >= doc.w*doc.h*.9){
        mask = floodMask(ref, d.x, d.y, {tolerance: SET.fill.tol, grow: SET.fill.grow, gapClose: SET.fill.gap}); b = mask && contentBounds(mask);
        if (!confirm('That fills almost the whole page — the shape may have a big gap. Fill anyway?')) return;
      } else if (closed > SET.fill.gap) toast(`Closed a small gap in the lines (${closed}px) to keep the fill inside`);
      const t = makeCanvas(doc.w, doc.h), tg = t.getContext('2d'); tg.drawImage(mask, 0, 0);
      tg.globalCompositeOperation = 'source-in'; tg.fillStyle = fillStyleFor(tg); tg.fillRect(0, 0, doc.w, doc.h);
      editPixels(hist, L, b, g => { g.save(); if (L.alphaLock) g.globalCompositeOperation = 'source-atop'; g.drawImage(t, 0, 0); g.restore(); });
      L.ver = (L.ver || 0) + 1; compDirty = true; scheduleSave(); thumbSoon(L); redraw();
    } finally { busy(false); }
  }, 20);
}
function updateMove(){
  const L = activeLayer(doc), g = drag.swap.canvas.getContext('2d');
  g.clearRect(0, 0, doc.w, doc.h); g.drawImage(L.canvas, drag.dx, drag.dy);
}
function commitMove(dr){
  live = null; if (!dr.dx && !dr.dy) return;
  const L = activeLayer(doc);
  editPixels(hist, L, null, g => { g.clearRect(0, 0, doc.w, doc.h); g.drawImage(dr.swap.canvas, 0, 0); });
  L.ver = (L.ver || 0) + 1; compDirty = true; scheduleSave(); thumbSoon(L);
}
function nudgeLayer(dx, dy){
  const L = activeLayer(doc); if (L.locked) return;
  const c = cloneCanvas(L.canvas);
  editPixels(hist, L, null, g => { g.clearRect(0, 0, doc.w, doc.h); g.drawImage(c, dx, dy); });
  L.ver = (L.ver || 0) + 1; compDirty = true; scheduleSave(); thumbSoon(L); redraw();
}
// draw an effect either on a new layer or the current one
function effectOp(name, fn){
  let L = activeLayer(doc);
  if (SET.fx.newLayer){
    hist.layers(() => { const n = newLayer(doc, {name, role: 'ink'}); doc.layers.splice(layerIndex(doc, L.id) + 1, 0, n); doc.activeId = n.id; }, 'new layer');
    L = activeLayer(doc);
  } else if (L.locked) return toast('This layer is locked 🔒');
  editPixels(hist, L, null, g => { g.save(); fn(g); g.restore(); });
  L.ver = (L.ver || 0) + 1; layersChanged();
  toast(`${name} added${SET.fx.newLayer ? ' on a new layer — erase where they cross faces' : ''}`);
}
function applyPattern(q){
  const L = activeLayer(doc); if (L.locked) return toast('This layer is locked 🔒');
  const xs = q.map(p => p.x), ys = q.map(p => p.y), pad = SET.ppat.width*4 + 4;
  const r = {x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + pad*2, h: Math.max(...ys) - Math.min(...ys) + pad*2};
  editPixels(hist, L, r, g => drawPattern(g, q, {...SET.ppat, color: SET.color, seed: (Math.random()*1e9) | 0}));
  L.ver = (L.ver || 0) + 1; layersChanged(); toast('Pattern added — Ctrl+Z to undo, or click 4 more corners', 2500);
}
function drawFrame(a, b){
  let L = doc.layers.find(l => l.name === 'Frames');
  if (!L) hist.layers(() => { L = newLayer(doc, {name: 'Frames', role: 'ink'}); doc.layers.push(L); doc.activeId = L.id; }, 'frames layer');
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y), lw = SET.frame.width;
  if (w < 5 || h < 5) return;
  editPixels(hist, L, {x: x - lw, y: y - lw, w: w + lw*2, h: h + lw*2}, g => { g.save(); g.strokeStyle = '#000'; g.lineWidth = lw; g.lineJoin = 'miter'; g.strokeRect(x, y, w, h); g.restore(); });
  L.ver = (L.ver || 0) + 1; layersChanged();
}
async function textAt(d){
  const txt = await ask('Text or sound effect', `<label>Text<textarea id="tTxt" rows="3" placeholder="ドドド or WHOOSH! or a caption"></textarea></label><p class="muted">Each line becomes a new line (or a new column when vertical). It goes on its own Text layer — move it with ✥ Move.</p>`, () => $('#tTxt').value);
  if (!txt || !txt.trim()) return;
  const T = SET.text, L = newLayer(doc, {name: 'Text: ' + txt.trim().slice(0, 18), role: 'text'});
  const g = L.canvas.getContext('2d'), size = T.size;
  g.font = `${T.bold ? 'bold ' : ''}${size}px ${T.font}`; g.textBaseline = 'top'; g.lineJoin = 'round';
  g.fillStyle = SET.color; g.strokeStyle = SET.color === '#ffffff' ? '#000' : '#fff'; g.lineWidth = Math.max(2, size*.16);
  const lines = txt.split('\n');
  const put = (ch, x, y) => { if (T.outline) g.strokeText(ch, x, y); g.fillText(ch, x, y); };
  if (T.vertical){
    lines.forEach((ln, i) => [...ln].forEach((ch, j) => { const w = g.measureText(ch).width; put(ch, d.x - i*size*1.25 - w/2, d.y + j*size*1.05); }));
  } else lines.forEach((ln, i) => put(ln, d.x, d.y + i*size*1.2));
  hist.layers(() => { doc.layers.splice(layerIndex(doc, activeLayer(doc).id) + 1, 0, L); doc.activeId = L.id; }, 'text');
  layersChanged();
}

// ------------------------------------------------------------------ undo
function undo(){ if (stroke) return; if (hist.undo()) toast('Undo', 600); else toast('Nothing to undo', 900); }
function redo(){ if (stroke) return; if (hist.redo()) toast('Redo', 600); else toast('Nothing to redo', 900); }
$('#bUndo').onclick = undo; $('#bRedo').onclick = redo;
function onHistory(kind, L){
  if (PS){ const PL = doc.layers.find(l => l.id === PS.layerId);
    if (!PL || !PL.part) PS = null;
    else if (PL.part !== PS.P){ PS.P = PL.part; PS.before = {part: clonePart(PL.part), img: PL.canvas.getContext('2d').getImageData(0, 0, doc.w, doc.h)}; const want = PL.part.mask; PS.mask = null; if (want) maskFromPart(PL.part).then(m => { if (PS && PS.P.mask === want) PS.mask = m; }); }
    renderOpts(); renderPartsTab(); }
  if (L) { L.ver = (L.ver || 0) + 1; thumbSoon(L); } if (kind === 'layers'){ selected.clear(); renderLayers(); } compDirty = true; magnetKey = ''; scheduleSave(); redraw(); }

// ------------------------------------------------------------------ layers panel
let lastActive = null;
function renderLayers(){
  if (!doc) return;
  const A = activeLayer(doc);
  if (A.id !== lastActive){ lastActive = A.id; if (SET.trace.on){ compDirty = true; redraw(); } }
  $('#layerList').innerHTML = doc.layers.map(L => `<div class="layer ${L.id === A.id ? 'on' : ''} ${selected.has(L.id) ? 'sel' : ''} ${L.clip ? 'clip' : ''}" data-id="${L.id}" draggable="true">
    <button data-act="eye" class="${L.visible ? '' : 'off'}" title="Show / hide">${L.visible ? '👁' : '◌'}</button>
    <canvas width="46" height="46"></canvas>
    <div class="nm"><b>${esc(L.name)}</b><small>${[L.part ? (L.part.mode === 'ref' ? '🧩 reference part' : '🧩 part') : '', L.part ? '' : ROLES.find(r => r[0] === L.role)?.[1], L.opacity < 1 ? Math.round(L.opacity*100) + '%' : '', L.blend !== 'source-over' ? BLENDS.find(b => b[0] === L.blend)?.[1] : '', L.clip ? 'clipped' : ''].filter(x => x && x !== '—').join(' · ')}</small></div>
    <button data-act="snap" class="${L.snap ? '' : 'off'}" title="Ink Magnet snaps to this layer's lines">🧲</button>
    <button data-act="lock" class="${L.locked ? '' : 'off'}" title="Lock">🔒</button></div>`).join('');
  $$('#layerList .layer').forEach(el => drawThumb(doc.layers.find(l => l.id === el.dataset.id), el.querySelector('canvas')));
  const P = $('#layerProps');
  P.innerHTML = `<span>Name</span><input type="text" id="lpName" value="${esc(A.name)}">
    <span>Opacity</span><input type="range" id="lpOp" min="0" max="100" value="${Math.round(A.opacity*100)}">
    <span>Blend</span><select id="lpBlend">${BLENDS.map(([v, l]) => `<option value="${v}" ${A.blend === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <span>Type</span><select id="lpRole" title="Sketch layers are what Ink Magnet follows">${ROLES.map(([v, l]) => `<option value="${v}" ${A.role === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <div class="full"><label><input type="checkbox" id="lpAlpha" ${A.alphaLock ? 'checked' : ''}> Keep inside existing ink</label><label><input type="checkbox" id="lpClip" ${A.clip ? 'checked' : ''}> Clip to layer below</label></div>
    <div class="full"><button id="lpUp" title="Move up">▲ Up</button><button id="lpDown" title="Move down">▼ Down</button>${selected.size ? `<span class="muted">${selected.size + 1} layers selected — Merge combines them</span>` : ''}</div>`;
  $('#lpName').onchange = e => { A.name = e.target.value || 'Layer'; layersChanged(); };
  $('#lpOp').oninput = e => { A.opacity = +e.target.value/100; compDirty = true; redraw(); scheduleSave(); };
  $('#lpOp').onchange = () => renderLayers();
  $('#lpBlend').onchange = e => { A.blend = e.target.value; layersChanged(); };
  $('#lpRole').onchange = e => { A.role = e.target.value; layersChanged(); renderQuick(); };
  $('#lpAlpha').onchange = e => { A.alphaLock = e.target.checked; scheduleSave(); };
  $('#lpClip').onchange = e => { if (layerIndex(doc, A.id) === 0){ e.target.checked = false; return toast('The bottom layer has nothing to clip to'); } A.clip = e.target.checked; layersChanged(); };
  $('#lpUp').onclick = () => moveLayer(A.id, 1); $('#lpDown').onclick = () => moveLayer(A.id, -1);
  if (PS && PS.layerId !== A.id){ PS = null; renderOpts(); renderPartsTab(); }
  if (tool === 'part' && A.part && !PS) editPart(A);
  renderQuick();
}
const thumbTimers = new Map();
function thumbSoon(L){ clearTimeout(thumbTimers.get(L.id)); thumbTimers.set(L.id, setTimeout(() => { const el = $(`#layerList [data-id="${L.id}"] canvas`); if (el) drawThumb(L, el); }, 250)); }
function drawThumb(L, c){
  if (!L) return; const g = c.getContext('2d'); g.clearRect(0, 0, 46, 46);
  const s = Math.min(46/doc.w, 46/doc.h); g.imageSmoothingQuality = 'high'; g.drawImage(L.canvas, (46 - doc.w*s)/2, (46 - doc.h*s)/2, doc.w*s, doc.h*s);
}
$('#layerList').onclick = e => {
  const row = e.target.closest('.layer'); if (!row) return;
  const L = doc.layers.find(l => l.id === row.dataset.id), act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'eye'){ L.visible = !L.visible; layersChanged(); return; }
  if (act === 'lock'){ L.locked = !L.locked; renderLayers(); scheduleSave(); return; }
  if (act === 'snap'){ L.snap = !L.snap; magnetKey = ''; renderLayers(); scheduleSave(); toast(L.snap ? `🧲 Ink Magnet now follows “${L.name}”` : `🧲 Magnet follows ${magnetSourceText()}`, 2200); return; }
  if (e.ctrlKey || e.metaKey || e.shiftKey){ if (L.id !== doc.activeId){ selected.has(L.id) ? selected.delete(L.id) : selected.add(L.id); } renderLayers(); return; }
  selected.clear(); doc.activeId = L.id; renderLayers(); renderOpts(); scheduleSave();
};
$('#layerList').ondblclick = e => { const row = e.target.closest('.layer'); if (!row) return; const L = doc.layers.find(l => l.id === row.dataset.id); const n = prompt('Layer name', L.name); if (n){ L.name = n; layersChanged(); } };
let dragLayer = null;
$('#layerList').addEventListener('dragstart', e => { dragLayer = e.target.closest('.layer')?.dataset.id; });
$('#layerList').addEventListener('dragover', e => e.preventDefault());
$('#layerList').addEventListener('drop', e => {
  e.preventDefault(); const row = e.target.closest('.layer'); if (!row || !dragLayer || row.dataset.id === dragLayer) return;
  const from = layerIndex(doc, dragLayer), to = layerIndex(doc, row.dataset.id);
  hist.layers(() => { const [L] = doc.layers.splice(from, 1); doc.layers.splice(to, 0, L); if (doc.layers[0].clip) doc.layers[0].clip = false; }, 'reorder');
  dragLayer = null; layersChanged();
});
function moveLayer(id, dir){
  const i = layerIndex(doc, id), j = i + dir; if (j < 0 || j >= doc.layers.length) return;
  hist.layers(() => { const [L] = doc.layers.splice(i, 1); doc.layers.splice(j, 0, L); if (doc.layers[0].clip) doc.layers[0].clip = false; }, 'reorder');
  layersChanged();
}
function addLayer(opts = {}){
  hist.layers(() => { const L = newLayer(doc, {name: `Layer ${doc.layers.length + 1}`, ...opts}); doc.layers.splice(layerIndex(doc, activeLayer(doc).id) + 1, 0, L); doc.activeId = L.id; }, 'new layer');
  layersChanged();
}
function duplicateLayer(){
  const A = activeLayer(doc);
  hist.layers(() => { const L = {...A, id: uid(), name: A.name + ' copy', canvas: cloneCanvas(A.canvas), dirty: true, blob: null, part: A.part ? clonePart(A.part) : undefined}; doc.layers.splice(layerIndex(doc, A.id) + 1, 0, L); doc.activeId = L.id; }, 'duplicate');
  layersChanged();
}
function mergeLayers(list, name){
  // list bottom → top; result replaces them at the top one's position
  const out = makeCanvas(doc.w, doc.h), g = out.getContext('2d');
  compositeLayers(g, list.map(l => ({...l, visible: true})), null, doc.w, doc.h);
  const top = list[list.length - 1], base = list[0];
  hist.layers(() => {
    const at = layerIndex(doc, top.id) - (list.length - 1);
    doc.layers = doc.layers.filter(l => !list.includes(l));
    const L = {...base, id: uid(), name: name || base.name, canvas: out, opacity: 1, blend: base.blend, clip: false, dirty: true, blob: null, visible: true, part: null, noExport: list.every(l => l.noExport)};
    doc.layers.splice(Math.max(0, at), 0, L); doc.activeId = L.id;
  }, 'merge');
  selected.clear(); layersChanged();
}
function mergeDown(){
  const A = activeLayer(doc);
  if (selected.size){ const list = doc.layers.filter(l => l.id === A.id || selected.has(l.id)); mergeLayers(list); return toast(`Merged ${list.length} layers`); }
  const i = layerIndex(doc, A.id); if (i === 0) return toast('Nothing below to merge into');
  const below = doc.layers[i - 1];
  // merging a clipped layer keeps it clipped to the lower layer's shape
  const out = cloneCanvas(below.canvas), g = out.getContext('2d');
  if (below.opacity < 1){ g.clearRect(0, 0, doc.w, doc.h); g.globalAlpha = below.opacity; g.drawImage(below.canvas, 0, 0); g.globalAlpha = 1; }
  g.globalAlpha = A.opacity; g.globalCompositeOperation = A.clip ? 'source-atop' : A.blend; if (A.visible) g.drawImage(A.canvas, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  hist.layers(() => { doc.layers.splice(i - 1, 2, {...below, id: uid(), canvas: out, opacity: 1, dirty: true, blob: null, part: null, noExport: below.noExport && A.noExport}); doc.activeId = doc.layers[i - 1].id; }, 'merge down');
  layersChanged(); toast(`Merged into “${below.name}”`);
}
function mergeVisible(){
  const vis = doc.layers.filter(l => l.visible); if (vis.length < 2) return toast('Need two or more visible layers');
  const out = makeCanvas(doc.w, doc.h); compositeLayers(out.getContext('2d'), doc.layers, null, doc.w, doc.h);
  hist.layers(() => { const top = vis[vis.length - 1], at = layerIndex(doc, top.id);
    const L = newLayer(doc, {name: 'Merged', canvas: out, role: 'ink'});
    doc.layers.splice(at + 1, 0, L); doc.layers = doc.layers.filter(l => !vis.includes(l)); doc.activeId = L.id; }, 'merge visible');
  layersChanged(); toast(`Merged ${vis.length} visible layers`);
}
function clearLayer(){ const L = activeLayer(doc); if (L.locked) return toast('This layer is locked 🔒'); editPixels(hist, L, null, g => g.clearRect(0, 0, doc.w, doc.h)); L.ver = (L.ver || 0) + 1; layersChanged(); }
function deleteLayer(){
  if (doc.layers.length < 2) return toast('A page needs at least one layer');
  const A = activeLayer(doc), i = layerIndex(doc, A.id);
  hist.layers(() => { doc.layers.splice(i, 1); if (doc.layers[0]) doc.layers[0].clip = false; doc.activeId = doc.layers[Math.max(0, i - 1)].id; }, 'delete');
  layersChanged();
}
function selectLayerRel(d){ const i = clamp(layerIndex(doc, activeLayer(doc).id) + d, 0, doc.layers.length - 1); doc.activeId = doc.layers[i].id; renderLayers(); toast(doc.layers[i].name, 800); }
$('#lNew').onclick = () => addLayer(); $('#lDup').onclick = duplicateLayer; $('#lMerge').onclick = mergeDown; $('#lVisible').onclick = mergeVisible; $('#lClear').onclick = clearLayer; $('#lDel').onclick = deleteLayer;
$('#lImg').onclick = () => $('#fLayer').click();
$('#fLayer').onchange = async e => {
  for (const f of e.target.files){
    try {
      const r = await readAnyFile(f);
      if (r.kind === 'image'){
        const L = newLayer(doc, {name: r.name, role: /sketch|rough/i.test(r.name) ? 'sketch' : ''}), s = Math.min(1, doc.w/r.canvas.width, doc.h/r.canvas.height);
        L.canvas.getContext('2d').drawImage(r.canvas, (doc.w - r.canvas.width*s)/2, (doc.h - r.canvas.height*s)/2, r.canvas.width*s, r.canvas.height*s);
        hist.layers(() => { doc.layers.splice(layerIndex(doc, activeLayer(doc).id) + 1, 0, L); doc.activeId = L.id; }, 'add picture');
      } else if (r.kind === 'doc'){
        hist.layers(() => { for (const src of r.doc.layers){ const L = newLayer(doc, {...src, id: uid(), canvas: makeCanvas(doc.w, doc.h)}); L.canvas.getContext('2d').drawImage(src.canvas, 0, 0); doc.layers.push(L); doc.activeId = L.id; } }, 'add layers');
      }
    } catch(err){ toast(err.message, 5000); }
  }
  e.target.value = ''; layersChanged();
  toast('Added. Tip: Clean up tab → "Clean lines from a scan" turns paper see-through.', 4000);
};

// ------------------------------------------------------------------ clean-up filters
function renderFx(){
  $('#fxList').innerHTML = `<p class="muted">These change the <b>selected layer</b> (“${esc(activeLayer(doc)?.name)}”). Undo works.</p>` + FILTERS.map(f => `<div class="fx" data-fx="${f.id}"><h4>${esc(f.name)}</h4><p>${esc(f.desc)}</p>
    ${f.params.map(([k, l, a, b, v]) => a === 'color' ? `<label>${esc(l)} <input type="color" data-k="${k}" value="${b}"></label>` : `<label>${esc(l)} <input type="range" data-k="${k}" min="${a}" max="${b}" value="${v}"><output>${v}</output></label>`).join('')}
    <button data-run="${f.id}">Apply</button></div>`).join('');
}
$('#fxList').oninput = e => { const o = e.target.nextElementSibling; if (o?.tagName === 'OUTPUT') o.textContent = e.target.value; };
$('#fxList').onclick = e => {
  const b = e.target.closest('[data-run]'); if (!b) return;
  const id = b.dataset.run, card = b.closest('.fx'), p = {};
  card.querySelectorAll('[data-k]').forEach(i => p[i.dataset.k] = i.type === 'color' ? i.value : +i.value);
  const L = activeLayer(doc); if (L.locked) return toast('This layer is locked 🔒');
  busy(true, 'Cleaning up…');
  setTimeout(() => {
    try {
      editPixels(hist, L, null, () => runFilter(id, L.canvas, p));
      if (id === 'blue'){ L.role = 'sketch'; L.opacity = Math.min(L.opacity, .55); }
      if (id === 'clean' && !L.role) L.role = 'ink';
      L.ver = (L.ver || 0) + 1; layersChanged(); toast('Done — Ctrl+Z to undo');
    } catch(err){ toast('That did not work: ' + err.message, 5000); } finally { busy(false); }
  }, 30);
};

// ------------------------------------------------------------------ AI
function renderAI(){
  const has = !!aiSettings.key;
  $('#aiBox').innerHTML = `<p class="muted">Optional. Uses <b>your own OpenAI API key</b>; it is stored only in this browser and sent only to OpenAI. Results come in on a new <b>Reference</b> layer at half strength so you can ink over them, or clean them up and keep them.</p>
    <label>What to make</label><select id="aiPreset">${AI_PRESETS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>
    <label>Style</label><select id="aiStyle">${PACKS.filter(p => p.id !== 'mine').map(p => `<option value="${p.id}" ${p.id === SET.pack ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
    <label>Prompt</label><textarea id="aiPrompt" rows="6"></textarea>
    <label class="inline"><input type="checkbox" id="aiSendPage" checked> Send this page (visible layers) as the starting picture</label>
    <div class="row"><button id="aiGo" class="primary" ${has ? '' : 'disabled'}>✨ Make it</button></div>
    <details ${has ? '' : 'open'} style="margin-top:12px"><summary>Settings</summary>
      <label>OpenAI API key</label><input type="password" id="aiKey" placeholder="sk-…" value="${has ? '••••••••' : ''}">
      <label>Picture model</label><select id="aiModel">${[...new Set([aiSettings.model, ...IMAGE_MODELS])].map(m => `<option ${m === aiSettings.model ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select>
      <div class="row"><button id="aiSave">Save</button><button id="aiCheck" ${has ? '' : 'disabled'}>🔎 Check my key</button><button id="aiForget">Forget key</button></div>
      <p class="muted" id="aiCheckOut">If OpenAI says a model "does not exist", your organization probably needs verifying: platform.openai.com → Settings → Organization → General → Verify Organization.</p></details>`;
  const fillPrompt = () => { const p = AI_PRESETS.find(x => x.id === $('#aiPreset').value); $('#aiPrompt').value = p.prompt(STYLE_WORDS[$('#aiStyle').value]); $('#aiSendPage').checked = p.useImage; };
  $('#aiPreset').onchange = fillPrompt; $('#aiStyle').onchange = fillPrompt; fillPrompt();
  $('#aiSave').onclick = () => { const k = $('#aiKey').value.trim(); if (k && !k.startsWith('••')) aiSettings.key = k; aiSettings.model = $('#aiModel').value.trim(); toast('Saved'); renderAI(); };
  $('#aiForget').onclick = () => { aiSettings.key = ''; toast('Key removed from this browser'); renderAI(); };
  $('#aiCheck').onclick = async () => {
    const out = $('#aiCheckOut'); out.textContent = 'Asking OpenAI which picture models your key can use…';
    try {
      const ids = await listImageModels();
      if (!ids.length){ out.textContent = 'Your key works, but it has no picture models yet. Verify your organization (platform.openai.com → Settings → Organization → General → Verify Organization), then check again in about 15 minutes.'; return; }
      if (!ids.includes(aiSettings.model)){ aiSettings.model = ids[0]; }
      renderAI(); $('#aiBox details').open = true;
      $('#aiCheckOut').textContent = `✅ Your key works. Picture models you can use: ${ids.join(', ')}. Using "${aiSettings.model}".` + (ids.some(m => /^gpt-image/.test(m)) ? '' : ' (Only gpt-image models can start from your page; verify your organization to get them.)');
    } catch(err){ out.textContent = '⚠️ ' + err.message; }
  };
  $('#aiGo').onclick = async () => {
    const prompt = $('#aiPrompt').value.trim(); if (!prompt) return toast('Type what you want first');
    busy(true, 'Making the picture… this can take up to a minute');
    try {
      const vis = doc.layers.filter(l => l.visible), img = $('#aiSendPage').checked && vis.length ? flatten(doc) : null;
      const out = await generate({prompt, image: img, w: doc.w, h: doc.h});
      hist.layers(() => { const L = newLayer(doc, {name: 'AI: ' + $('#aiPreset').selectedOptions[0].text.slice(0, 20), role: 'ref', opacity: .5, canvas: out}); doc.layers.splice(layerIndex(doc, activeLayer(doc).id), 0, L); }, 'ai');
      layersChanged(); toast((out.note ? out.note + ' ' : '') + 'Added on a Reference layer under your current layer. Ink over it!', out.note ? 8000 : 4500);
    } catch(err){ toast(err.message, 6000); } finally { busy(false); }
  };
}

// ------------------------------------------------------------------ side tabs
$('.tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; showTab(b.dataset.tab); };
function showTab(t){ $$('.tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === t)); $$('.tab').forEach(x => x.classList.toggle('on', x.id === 'tab-' + t)); if (t === 'fx') renderFx(); if (t === 'ai') renderAI(); if (t === 'layers') renderLayers(); if (t === 'pages') renderPagesTab(); if (t === 'parts') renderPartsTab(); }

// ------------------------------------------------------------------ dialogs
function ask(title, html, read, okLabel = 'OK'){
  return new Promise(res => {
    const d = $('#dlg'); resetDlg(); $('#dlgForm').innerHTML = `<h2>${esc(title)}</h2>${html}<div class="acts"><button value="cancel" formnovalidate>Cancel</button><button value="ok" class="primary">${esc(okLabel)}</button></div>`;
    d.onclose = () => res(d.returnValue === 'ok' ? read() : null);
    d.showModal(); d.querySelector('textarea,input')?.focus();
  });
}
function resetDlg(){ const f = $('#dlgForm'); f.onclick = f.oninput = f.onchange = null; $('#dlg').returnValue = ''; }
function sheet(title, html, wire){
  const d = $('#dlg'); resetDlg(); $('#dlgForm').innerHTML = `<h2>${esc(title)}</h2>${html}<div class="acts"><button value="close">Close</button></div>`;
  d.onclose = null; if (!d.open) d.showModal(); wire?.(d);
}

// ------------------------------------------------------------------ brush editor + sharing
function brushEditor(){
  const b = {...currentBrush()};
  const F = [['size', 'Size (px)', .5, 300, .5], ['minSize', 'Thinnest at light pressure', 0, 1, .01], ['curve', 'Pressure curve (low = bolds up fast)', .3, 3, .05],
    ['opacity', 'Opacity', .05, 1, .05], ['flow', 'Flow (build-up)', .02, 1, .01], ['spacing', 'Spacing', .02, 3, .01],
    ['taperIn', 'Taper start (px)', 0, 200, 1], ['taperOut', 'Taper end (px)', 0, 300, 1], ['jitterSize', 'Size jitter', 0, 1, .05], ['jitterAngle', 'Angle jitter', 0, 1, .05], ['scatter', 'Scatter', 0, 3, .05]];
  const tips = TIP_NAMES;
  const html = `<canvas id="bpPreview" width="480" height="144"></canvas>
    <label>Name<input type="text" id="beName" value="${esc(b.name)}"></label>
    <div class="grid2">${F.map(([k, l, a, z, s]) => `<label>${l} <span><input type="range" data-k="${k}" min="${a}" max="${z}" step="${s}" value="${b[k] ?? 0}"> <output>${b[k] ?? 0}</output></span></label>`).join('')}
    <label>Tip<select id="beTip">${tips.map(t => `<option ${(b.tip || 'round') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Screentone<select id="beTone"><option value="">None</option>${['dots', 'lines', 'diag', 'cross', 'noise'].map(t => `<option ${b.tone?.kind === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Tone spacing<input type="range" id="beCell" min="3" max="20" step="1" value="${b.tone?.cell || 7}"></label>
    <label>Tone darkness<input type="range" id="beVal" min=".02" max=".9" step=".02" value="${b.tone?.value || .2}"></label></div>
    <div class="grid2"><label class="inline"><input type="checkbox" id="beAng" ${b.angleFollow ? 'checked' : ''}> Tip turns with the stroke</label>
    <label class="inline"><input type="checkbox" id="bePO" ${b.pressOpacity ? 'checked' : ''}> Pressure changes opacity</label>
    <label class="inline"><input type="checkbox" id="beStr" ${b.straight ? 'checked' : ''}> Always straight (speed line)</label>
    <label class="inline"><input type="checkbox" id="beEr" ${b.tool === 'erase' ? 'checked' : ''}> Eraser</label>
    <label class="inline"><input type="checkbox" id="beMag" ${b.magnet ? 'checked' : ''}> Mark as a Magnet inking brush</label>
    <label class="inline"><input type="checkbox" id="beBack" ${b.backfill ? 'checked' : ''}> White fill inside stamps (covers what's behind)</label></div>`;
  const read = () => {
    const o = {...b, name: $('#beName').value || b.name};
    $$('#dlg [data-k]').forEach(i => o[i.dataset.k] = +i.value);
    o.tip = $('#beTip').value; o.angleFollow = $('#beAng').checked; o.pressOpacity = $('#bePO').checked; o.straight = $('#beStr').checked; o.tool = $('#beEr').checked ? 'erase' : 'paint'; o.magnet = $('#beMag').checked; o.backfill = $('#beBack').checked;
    o.tone = $('#beTone').value ? {kind: $('#beTone').value, cell: +$('#beCell').value, value: +$('#beVal').value} : null;
    if (o.straight && !o.taperFrac) o.taperFrac = .45; if (!o.straight) delete o.taperFrac;
    return o;
  };
  const d = $('#dlg'); resetDlg();
  $('#dlgForm').innerHTML = `<h2>Edit brush</h2>${html}<div class="acts"><button value="cancel">Cancel</button>${b.pack === 'mine' ? '<button value="del">Delete</button><button value="upd">Update my brush</button>' : ''}<button value="new" class="primary">Save as my brush</button></div>`;
  const pv = () => { const o = read(); const c = $('#bpPreview'); const t = document.createElement('canvas'); brushPreview(o, t); const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(t, 0, 0, c.width, c.height); };
  $('#dlgForm').oninput = e => { const out = e.target.nextElementSibling; if (out?.tagName === 'OUTPUT') out.textContent = e.target.value; pv(); };
  $('#dlgForm').onchange = pv;
  d.onclose = () => {
    $('#dlgForm').oninput = $('#dlgForm').onchange = null;
    const v = d.returnValue;
    if (v === 'new'){ const o = read(); o.id = 'my-' + uid(); o.pack = 'mine'; SET.custom.push(o); SET.pack = 'mine'; }
    else if (v === 'upd'){ const o = read(); SET.custom = SET.custom.map(c => c.id === o.id ? o : c); }
    else if (v === 'del'){ SET.custom = SET.custom.filter(c => c.id !== b.id); SET.brushId = 'ink-pen'; }
    else return;
    BRUSHES = allBrushes(SET.custom); saveSettings();
    if (v === 'new') selectBrush(SET.custom[SET.custom.length - 1].id); else { renderBrushes(); renderQuick(); }
    toast(v === 'del' ? 'Brush deleted' : 'Saved to My Brushes');
  };
  d.showModal(); pv();
}
$('#bEditBrush').onclick = () => brushEditor();
$('#bBrushIO').onclick = () => sheet('Share brushes', `<p class="muted">Send your brushes to your drawing partner: export makes a small file they can import into their Ink Dojo.</p>
  <div class="cards"><button type="button" class="card" id="bxOut"><b>⬇ Export My Brushes</b><span>${SET.custom.length} brush${SET.custom.length === 1 ? '' : 'es'} + your quick slots</span></button>
  <button type="button" class="card" id="bxIn"><b>⬆ Import brushes</b><span>Adds them to My Brushes</span></button></div>`, () => {
  $('#bxOut').onclick = () => download(new Blob([JSON.stringify({app: 'ink-dojo-brushes', brushes: SET.custom, favorites: SET.favorites}, null, 1)], {type: 'application/json'}), 'ink-dojo-brushes.json');
  $('#bxIn').onclick = () => $('#fBrushes').click();
});
$('#fBrushes').onchange = async e => {
  try { const j = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(j.brushes)) throw 0;
    let n = 0; for (const b of j.brushes){ if (!b.name || !b.size) continue; SET.custom.push({...b, id: 'my-' + uid(), pack: 'mine'}); n++; }
    BRUSHES = allBrushes(SET.custom); SET.pack = 'mine'; saveSettings(); renderBrushes(); toast(`Imported ${n} brushes`);
  } catch(err){ toast("That isn't an Ink Dojo brush file"); }
  e.target.value = '';
};

// ------------------------------------------------------------------ pages & projects
let saveT = 0, saving = null;
function scheduleSave(){ clearTimeout(saveT); saveT = setTimeout(saveNow, 1500); }
async function saveNow(){
  clearTimeout(saveT);
  if (!doc || !project) return;
  if (saving) await saving;
  saving = (async () => {
    try { await savePage(doc, project.id); project.updated = Date.now(); await DB.put('projects', project); }
    catch(err){ console.error(err); toast('Could not save to this browser: ' + err.message, 5000); }
  })();
  await saving; saving = null;
  if (!$('#book').hidden) renderBook();
  renderPagesTab();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('beforeunload', () => { saveNow(); });

async function openPage(i){
  if (doc) await saveNow();
  i = clamp(i, 0, project.pageIds.length - 1);
  let d = await loadPage(project.pageIds[i]);
  if (!d){ d = newDoc(project.w, project.h, `Page ${i + 1}`); d.id = project.pageIds[i]; }
  doc = d; pageIdx = i; hist = new History(doc, onHistory); PS = null;
  selected.clear(); compDirty = true; magnetKey = ''; live = null; buffer = null; comp = null;
  SET.lastPage = i; saveSettings();
  $('#pageLabel').textContent = `Page ${i + 1} / ${project.pageIds.length}`;
  fit(); renderLayers(); renderOpts(); renderQuick();
  if ($('#tab-fx').classList.contains('on')) renderFx();
  renderPagesTab();
}
async function addPage(after = pageIdx, d = null){
  const nd = d || newDoc(project.w, project.h);
  nd.name = nd.name && nd.name !== 'Page' ? nd.name : `Page ${project.pageIds.length + 1}`;
  await savePage(nd, project.id);
  project.pageIds.splice(after + 1, 0, nd.id); await DB.put('projects', project);
  return after + 1;
}
async function newProject(name, w, h, readMode){
  const p = {id: uid(), name, w, h, readMode, pageIds: [], updated: Date.now()};
  const d = newDoc(w, h, 'Page 1'); await savePage(d, p.id); p.pageIds.push(d.id);
  await DB.put('projects', p);
  return p;
}
async function openProject(p, page = 0){
  if (doc) await saveNow();
  project = p; doc = null; SET.lastProject = p.id; saveSettings();
  $('#projName').textContent = p.name;
  await openPage(page);
}
$('#bPrev').onclick = () => pageIdx > 0 && openPage(pageIdx - 1);
$('#bNext').onclick = async () => { if (pageIdx < project.pageIds.length - 1) openPage(pageIdx + 1); else if (confirm('That was the last page. Add a new page?')){ await saveNow(); openPage(await addPage(pageIdx)); } };

const SIZES = [
  ['1748x2480', 'Manga page — B6 tankōbon, 350 dpi (1748 × 2480)'], ['2480x3508', 'Big print page — A4, 300 dpi (2480 × 3508)'],
  ['1512x2150', 'Page Studio manga size (1512 × 2150)'], ['2150x1512', 'Two-page spread, small (2150 × 1512)'],
  ['800x2400', 'Webtoon strip piece (800 × 2400)'], ['2000x2000', 'Square / cover art (2000 × 2000)'],
];
$('#bProjects').onclick = async () => {
  await saveNow();
  const all = (await DB.all('projects')).sort((a, b) => b.updated - a.updated);
  const thumbs = {}; for (const p of all){ const r = await DB.get('pages', p.pageIds[0]); thumbs[p.id] = r?.thumb || ''; }
  sheet('Your manga projects', `<div style="display:flex;flex-direction:column;gap:6px">${all.map(p => `<div class="projrow"><img src="${thumbs[p.id]}" alt=""><div><b>${esc(p.name)}</b><br><span class="muted">${p.pageIds.length} pages · ${p.w}×${p.h} · ${new Date(p.updated).toLocaleDateString()}</span></div>
    <button type="button" data-open="${p.id}">${p.id === project.id ? 'Open ✓' : 'Open'}</button><button type="button" data-ren="${p.id}">Rename</button><button type="button" data-del="${p.id}">🗑</button></div>`).join('')}</div>
    <div class="cards"><button type="button" class="card" id="pjNew"><b>＋ New project</b><span>A new manga, chapter or one-shot</span></button>
    <button type="button" class="card" id="pjImport"><b>⬆ Open an .inkdojo file</b><span>A whole project your partner sent you</span></button>
    <button type="button" class="card" id="pjScript"><b>📜 Import a script</b><span>Your story, panels and dialogue → laid-out pages</span></button></div>`, d => {
    d.querySelector('form').onclick = async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.open){ d.close(); openProject(all.find(p => p.id === t.dataset.open)); }
      if (t.dataset.ren){ const p = all.find(x => x.id === t.dataset.ren), n = prompt('Project name', p.name); if (n){ p.name = n; await DB.put('projects', p); if (p.id === project.id){ project.name = n; $('#projName').textContent = n; } d.close(); $('#bProjects').click(); } }
      if (t.dataset.del){ const p = all.find(x => x.id === t.dataset.del); if (p.id === project.id) return toast('Open a different project first, then delete this one');
        if (!confirm(`Delete “${p.name}” and all ${p.pageIds.length} pages from this browser? Export it first if you want a copy.`)) return;
        for (const id of p.pageIds) await DB.del('pages', id); await DB.del('projects', p.id); d.close(); $('#bProjects').click(); }
      if (t.id === 'pjNew'){ d.close(); newProjectDialog(); }
      if (t.id === 'pjImport'){ d.close(); $('#fProject').click(); }
      if (t.id === 'pjScript'){ d.close(); scriptDialog(); }
    };
  });
};
async function newProjectDialog(){
  const r = await ask('New manga project', `<label>Name<input type="text" id="npName" value="New Chapter"></label>
    <label>Page size<select id="npSize">${SIZES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}<option value="custom">Custom…</option></select></label>
    <div class="grid2"><label>Width<input type="number" id="npW" value="1748"></label><label>Height<input type="number" id="npH" value="2480"></label></div>
    <label>Reading direction<select id="npRead"><option value="rtl">Right to left (manga)</option><option value="ltr">Left to right (comic)</option><option value="scroll">Scroll down (webtoon)</option></select></label>`,
    () => ({name: $('#npName').value || 'Untitled', w: +$('#npW').value, h: +$('#npH').value, read: $('#npRead').value}), 'Create');
  if (!r) return;
  if (r.w < 64 || r.h < 64 || r.w*r.h > 40e6) return toast('Pick a size between 64 and about 6000 × 6000');
  openProject(await newProject(r.name, r.w, r.h, r.read));
}
document.addEventListener('change', e => { if (e.target.id === 'npSize' && e.target.value !== 'custom'){ const [w, h] = e.target.value.split('x'); $('#npW').value = w; $('#npH').value = h; } });
$('#fProject').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  busy(true, 'Opening project…');
  try { const p = await importProject(f); await openProject(p); toast(`Opened “${p.name}”`); } catch(err){ toast(err.message, 5000); } finally { busy(false); }
};

// open files → new pages after this one (or a project)
$('#bOpen').onclick = () => { $('#fOpen').accept = OPEN_ACCEPT; $('#fOpen').click(); };
$('#fOpen').onchange = async e => { const files = [...e.target.files]; e.target.value = ''; await openFiles(files); };
async function openFiles(files, at = pageIdx){
  if (!files.length) return;
  await saveNow();
  let first = null, n = 0;
  files.sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
  for (let i = 0; i < files.length; i++){
    busy(true, `Opening ${files[i].name}…`, i/files.length); await tick();
    try {
      const r = await readAnyFile(files[i]);
      if (r.kind === 'project'){ busy(false); const p = await importProject(files[i]); await openProject(p); toast(`Opened project “${p.name}”`); return; }
      if (r.kind === 'script'){ busy(false); scriptDialog(r.text); return; }
      let d = r.doc;
      if (r.kind === 'image'){
        d = {id: uid(), name: r.name, w: r.canvas.width, h: r.canvas.height, layers: [], vps: [], bg: '#ffffff'};
        const base = newLayer(d, {name: r.name, role: 'sketch', opacity: .5, canvas: r.canvas});
        const ink = newLayer(d, {name: 'Inks', role: 'ink'}); d.layers.push(base, ink); d.activeId = ink.id;
      } else if (!d.layers.some(l => l.role === 'ink')){
        // give PSDs a fresh inking layer on top if they don't have one
        const ink = newLayer(d, {name: 'Inks', role: 'ink'}); d.layers.push(ink); d.activeId = ink.id;
        if (!d.layers.some(l => l.role === 'sketch') && d.layers.length === 2) { d.layers[0].role = 'sketch'; }
      }
      at = await addPage(at, d); first ??= at; n++;
    } catch(err){ toast(`${files[i].name}: ${err.message}`, 6000); }
  }
  busy(false);
  if (first != null){ doc = null; await openPage(first); toast(`Added ${n} page${n > 1 ? 's' : ''}`); }
}
// drag & drop files onto the window
window.addEventListener('dragover', e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });
window.addEventListener('drop', e => { if (!e.dataTransfer?.files?.length) return; e.preventDefault(); openFiles([...e.dataTransfer.files]); });

// ------------------------------------------------------------------ book view
$('#bPages').onclick = async () => { await saveNow(); $('#book').hidden = false; $('#bookRead').value = project.readMode || 'rtl'; renderBook(); };
$('#bkClose').onclick = () => { $('#book').hidden = true; };
$('#bookRead').onchange = async e => { project.readMode = e.target.value; await DB.put('projects', project); renderBook(); };
$('#bookSpreads').onchange = renderBook;
$('#bkAdd').onclick = async () => { await saveNow(); const i = await addPage(project.pageIds.length - 1); renderBook(); toast(`Added page ${i + 1}`); };
$('#bkImport').onclick = () => { $('#fPages').accept = OPEN_ACCEPT; $('#fPages').click(); };
$('#fPages').onchange = async e => { const files = [...e.target.files]; e.target.value = ''; await openFiles(files, project.pageIds.length - 1); $('#book').hidden = false; renderBook(); };
let bookDrag = null;
async function renderBook(){
  const recs = await Promise.all(project.pageIds.map(id => DB.get('pages', id)));
  $('#bookTitle').textContent = `${project.name} — ${recs.length} pages`;
  const rtl = project.readMode === 'rtl', scroll = project.readMode === 'scroll', spreads = $('#bookSpreads').checked && !scroll;
  const pg = (r, i) => `<div class="pg ${i === pageIdx ? 'cur' : ''}" data-i="${i}" draggable="true">${r?.thumb ? `<img src="${r.thumb}" alt="">` : '<div class="blank">empty</div>'}
    <div class="acts"><button data-a="dup" title="Duplicate">⧉</button><button data-a="ins" title="Insert blank page after">＋</button><button data-a="del" title="Delete page">🗑</button></div><div class="lbl">${i + 1}${r?.name && !/^Page \d+$/.test(r.name) ? ' · ' + esc(r.name) : ''}</div></div>`;
  const G = $('#bookGrid'); G.classList.toggle('scroll', scroll);
  if (!spreads){ G.innerHTML = recs.map((r, i) => pg(r, i)).join(''); }
  else {
    // page 1 sits alone (on the left for manga, right for comics); then pairs
    const groups = [[0]]; for (let i = 1; i < recs.length; i += 2) groups.push(i + 1 < recs.length ? [i, i + 1] : [i]);
    G.innerHTML = groups.map(gr => {
      const order = rtl ? [...gr].reverse() : gr;
      const pad = gr.length === 1 ? `<div class="pg pad" style="aspect-ratio:${project.w}/${project.h}"></div>` : '';
      const first = gr[0] === 0;
      const inner = order.map(i => pg(recs[i], i)).join('');
      return `<div class="spread">${first ? (rtl ? inner + pad : pad + inner) : (gr.length === 1 ? (rtl ? pad + inner : inner + pad) : inner)}</div>`;
    }).join('');
  }
  $$('#bookGrid .pg img').forEach(im => { const r = recs[+im.closest('.pg').dataset.i]; if (r) im.closest('.pg').style.aspectRatio = `${r.w}/${r.h}`; });
}
$('#bookGrid').onclick = async e => {
  const el = e.target.closest('.pg[data-i]'); if (!el) return;
  const i = +el.dataset.i, a = e.target.closest('[data-a]')?.dataset.a;
  if (a === 'del'){
    if (project.pageIds.length < 2) return toast('A project needs at least one page');
    if (!confirm(`Delete page ${i + 1}? This can't be undone.`)) return;
    const [id] = project.pageIds.splice(i, 1); await DB.del('pages', id); await DB.put('projects', project);
    if (i === pageIdx || pageIdx >= project.pageIds.length){ doc = null; await openPage(Math.min(i, project.pageIds.length - 1)); } else if (i < pageIdx){ pageIdx--; $('#pageLabel').textContent = `Page ${pageIdx + 1} / ${project.pageIds.length}`; }
    renderBook(); return;
  }
  if (a === 'dup'){ await saveNow(); const rec = await DB.get('pages', project.pageIds[i]); const nid = uid(); await DB.put('pages', {...rec, id: nid, name: (rec.name || '') + ' copy'}); project.pageIds.splice(i + 1, 0, nid); await DB.put('projects', project); renderBook(); return; }
  if (a === 'ins'){ await addPage(i); renderBook(); return; }
  $('#book').hidden = true; if (i !== pageIdx) openPage(i);
};
$('#bookGrid').addEventListener('dragstart', e => { bookDrag = +e.target.closest('.pg[data-i]')?.dataset.i; });
$('#bookGrid').addEventListener('dragover', e => { e.preventDefault(); $$('.pg.drop').forEach(x => x.classList.remove('drop')); e.target.closest('.pg[data-i]')?.classList.add('drop'); });
$('#bookGrid').addEventListener('drop', async e => {
  e.preventDefault(); $$('.pg.drop').forEach(x => x.classList.remove('drop'));
  const to = +e.target.closest('.pg[data-i]')?.dataset.i;
  if (e.dataTransfer.files?.length){ e.stopPropagation(); return; }
  if (bookDrag == null || isNaN(to) || to === bookDrag) return;
  const curId = project.pageIds[pageIdx];
  const [id] = project.pageIds.splice(bookDrag, 1); project.pageIds.splice(to, 0, id);
  pageIdx = project.pageIds.indexOf(curId); await DB.put('projects', project);
  $('#pageLabel').textContent = `Page ${pageIdx + 1} / ${project.pageIds.length}`; bookDrag = null; renderBook();
});

// ------------------------------------------------------------------ pages side tab (accordion)
const pagesOpen = new Set();
let pagesRendering = 0;
async function renderPagesTab(){
  if (!project || !$('#tab-pages').classList.contains('on')) return;
  const ticket = ++pagesRendering;
  const recs = await Promise.all(project.pageIds.map(id => DB.get('pages', id)));
  const all = (await DB.all('projects')).sort((a, b) => b.updated - a.updated);
  if (ticket !== pagesRendering) return;
  if (!pagesOpen.size && project.pageIds[pageIdx]) pagesOpen.add(project.pageIds[pageIdx]);
  const box = $('#pagesBox'), scroll = box.parentElement.scrollTop;
  box.innerHTML = `<div class="pjHead"><select id="pjSwitch" title="Switch project">${all.map(p => `<option value="${p.id}" ${p.id === project.id ? 'selected' : ''}>📚 ${esc(p.name)} (${p.pageIds.length})</option>`).join('')}</select>
    <button type="button" id="pjNewSide" title="Start a new manga project">＋ Project</button></div>
    ${recs.map((r, i) => { const id = project.pageIds[i], nm = r?.name || `Page ${i + 1}`;
      return `<details class="pacc ${i === pageIdx ? 'cur' : ''}" data-id="${id}" data-i="${i}" ${pagesOpen.has(id) ? 'open' : ''}>
      <summary>${r?.thumb ? `<img src="${r.thumb}" alt="">` : '<span class="nothumb"></span>'}<span><span class="pn">${i + 1}.</span> ${esc(nm)}<br><span class="muted">${i === pageIdx ? '✏ working on this' : (r?.layers?.length ? r.layers.length + ' layers' : '')}</span></span></summary>
      <div class="pbody">${r?.thumb ? `<img src="${r.thumb}" alt="Page ${i + 1}" data-pa="open" title="Open this page">` : ''}
        ${r?.layers?.length ? `<div class="muted">Layers: ${r.layers.map(l => esc(l.name || '')).join(', ')}</div>` : ''}
        <div class="row">${i === pageIdx ? '' : '<button type="button" data-pa="open" class="primary">Open</button>'}<button type="button" data-pa="ren">Rename</button><button type="button" data-pa="dup" title="Duplicate">⧉ Copy</button><button type="button" data-pa="ins" title="Insert a blank page after this one">＋ After</button><button type="button" data-pa="up" title="Move earlier" ${i ? '' : 'disabled'}>▲</button><button type="button" data-pa="down" title="Move later" ${i < recs.length - 1 ? '' : 'disabled'}>▼</button><button type="button" data-pa="del" title="Delete page">🗑</button></div>
      </div></details>`; }).join('')}
    <div class="row"><button type="button" id="pgNewSide" class="primary">＋ New page</button><button type="button" id="pgBookSide">📖 Book view</button></div>
    <div class="row"><button type="button" id="pgScriptSide" title="Turn your manga script into laid-out pages">📜 Import a script</button></div>`;
  box.parentElement.scrollTop = scroll;
}
$('#pagesBox').addEventListener('toggle', e => { const d = e.target.closest?.('.pacc'); if (!d) return; d.open ? pagesOpen.add(d.dataset.id) : pagesOpen.delete(d.dataset.id); }, true);
$('#pagesBox').addEventListener('change', async e => { if (e.target.id !== 'pjSwitch') return; const p = await DB.get('projects', e.target.value); if (p){ pagesOpen.clear(); pagesOpen.add(p.pageIds[0]); openProject(p); } });
$('#pagesBox').addEventListener('click', async e => {
  const t = e.target.closest('button,[data-pa]'); if (!t) return;
  if (t.id === 'pjNewSide') return newProjectDialog();
  if (t.id === 'pgBookSide') return $('#bPages').click();
  if (t.id === 'pgScriptSide') return scriptDialog();
  if (t.id === 'pgNewSide'){ await saveNow(); const i = await addPage(project.pageIds.length - 1); pagesOpen.clear(); pagesOpen.add(project.pageIds[i]); await openPage(i); return toast(`Added page ${i + 1}`); }
  const d = t.closest('.pacc'); if (!d || !t.dataset.pa) return;
  const i = +d.dataset.i, id = d.dataset.id, a = t.dataset.pa;
  if (a === 'open'){ if (i !== pageIdx){ pagesOpen.clear(); pagesOpen.add(id); openPage(i); } return; }
  await saveNow();
  if (a === 'ren'){
    const rec = await DB.get('pages', id), n = prompt('Page name', rec?.name || `Page ${i + 1}`); if (!n) return;
    if (i === pageIdx){ doc.name = n; await saveNow(); } else { rec.name = n; await DB.put('pages', rec); }
  }
  if (a === 'dup'){ const rec = await DB.get('pages', id); const nid = uid(); await DB.put('pages', {...rec, id: nid, name: (rec.name || `Page ${i + 1}`) + ' copy'}); project.pageIds.splice(i + 1, 0, nid); await DB.put('projects', project); pagesOpen.add(nid); }
  if (a === 'ins'){ const j = await addPage(i); pagesOpen.add(project.pageIds[j]); }
  if (a === 'up' || a === 'down'){
    const j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= project.pageIds.length) return;
    const curId = project.pageIds[pageIdx]; [project.pageIds[i], project.pageIds[j]] = [project.pageIds[j], project.pageIds[i]];
    pageIdx = project.pageIds.indexOf(curId); await DB.put('projects', project);
  }
  if (a === 'del'){
    if (project.pageIds.length < 2) return toast('A project needs at least one page');
    if (!confirm(`Delete page ${i + 1}? This can't be undone.`)) return;
    project.pageIds.splice(i, 1); await DB.del('pages', id); await DB.put('projects', project); pagesOpen.delete(id);
    if (i === pageIdx || pageIdx >= project.pageIds.length){ doc = null; await openPage(Math.min(i, project.pageIds.length - 1)); return; }
    if (i < pageIdx) pageIdx--;
  }
  $('#pageLabel').textContent = `Page ${pageIdx + 1} / ${project.pageIds.length}`;
  renderPagesTab();
});

// ------------------------------------------------------------------ script → pages
const SCRIPT_HELP = `<details class="muted"><summary>How to write the script</summary><div style="line-height:1.55;margin-top:6px">
  <b>TITLE:</b>, <b>STYLE:</b> (shōjo, shōnen, seinen, chibi — sets the eyes and body), <b>READ:</b> right to left / left to right, <b>CHARACTER:</b> Name — notes.<br>
  <b>PAGE 1</b> starts a page. <b>PANEL (wide): what we see</b> adds a panel. Sizes: wide, half, third, two-thirds, quarter, tall, short, big, splash. Two halves sit side by side; <b>ROW</b> forces a new row.<br>
  <b>NAME: words</b> is a speech balloon. <b>NAME (thought)</b>, (whisper), (shout), (off) and (phone) change the balloon. <b>NARRATION:</b> is a caption box, <b>SFX:</b> a sound effect.<br>
  <b>POSE: Name run right, angry</b> places a figure: stand, relaxed, hips, walk, run, jump, cheer, wave, point, think, crossed, fight, punch, kick, sit, kneel, crouch, fall, fly, lie; left / right / center; facing left / right; a mood (angry, happy, sad, shocked, worried, smug, sleepy, love, serious). Without POSE lines, characters named in the panel are placed and posed from the description. "Close-up" in the description draws a face, "extreme close-up" just the eyes, "wide shot" small figures.<br>
  Screenplay style (a NAME line, then the words under it) works too.</div></details>`;
function scriptDialog(prefill){
  const cur = `${project.w}x${project.h}`, sizes = SIZES.some(([v]) => v === cur) ? SIZES : [[cur, `This project's size (${project.w} × ${project.h})`], ...SIZES];
  ask('Import a manga script', `<p class="muted" style="margin:0 0 6px">Paste your chapter (or open a .txt file). Ink Dojo lays out the panels, places the dialogue in balloons in reading order, and sketches the characters in blue on their own layers so you can change anything.</p>
    <div class="row" style="gap:6px;margin-bottom:6px"><button type="button" id="scFile">📄 Open a text file</button><button type="button" id="scEx">Show an example</button></div>
    <textarea id="scText" rows="16" spellcheck="false" style="font-family:ui-monospace,Consolas,monospace;font-size:12.5px" placeholder="PAGE 1\nPANEL 1 (wide): Kai runs through the rain.\n  KAI: I'm late!">${esc(prefill ?? project.script ?? '')}</textarea>
    ${SCRIPT_HELP}
    <div class="grid2"><label>Put the pages in<select id="scTo"><option value="new">A new project</option><option value="add">This project (after the last page)</option></select></label>
    <label>Page size<select id="scSize">${sizes.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`,
    () => ({text: $('#scText').value, to: $('#scTo').value, size: $('#scSize').value}), 'Build pages').then(r => r && runScript(r));
}
document.addEventListener('click', e => {
  if (e.target.id === 'scEx'){ const t = $('#scText'); if (!t.value.trim() || confirm('Replace what is in the box with the example?')) t.value = SCRIPT_TEMPLATE; }
  if (e.target.id === 'scFile') $('#fScript').click();
});
$('#fScript').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f && $('#scText')) $('#scText').value = await f.text(); };
async function runScript({text, to, size}){
  const S = parseScript(text);
  if (!S.pages.length) return toast('No pages found. Start each page with a line like “PAGE 1” and each panel with “PANEL: …”', 6000);
  const [w, h] = size.split('x').map(Number);
  busy(true, 'Laying out pages…');
  try {
    await saveNow(); await tick();
    const docs = await buildPages(S, w, h);
    if (to === 'add' && (w !== project.w || h !== project.h) && !confirm('These pages are a different size from this project. Add them anyway?')) return;
    if (to === 'new'){
      const p = {id: uid(), name: S.title || 'My Script', w, h, readMode: S.read, pageIds: [], updated: Date.now(), script: text};
      for (const [i, d] of docs.entries()){ busy(true, `Saving page ${i + 1} of ${docs.length}…`, i/docs.length); await savePage(d, p.id); p.pageIds.push(d.id); }
      await DB.put('projects', p); await openProject(p);
    } else {
      const first = project.pageIds.length;
      for (const [i, d] of docs.entries()){ busy(true, `Saving page ${i + 1} of ${docs.length}…`, i/docs.length); d.name = `Page ${first + i + 1}`; await savePage(d, project.id); project.pageIds.push(d.id); }
      project.script = text; await DB.put('projects', project); doc = null; await openPage(first);
    }
    toast(`Built ${docs.length} page${docs.length > 1 ? 's' : ''} from the script. Blue sketch and notes are on their own layers — hide them when you ink.`, 6000);
  } catch(err){ console.error(err); toast('Could not build the pages: ' + err.message, 6000); }
  finally { busy(false); }
}

// ------------------------------------------------------------------ export
// in the Windows app there's no website next door, so link to the hosted Page Studio
const PAGE_STUDIO = location.protocol === 'inkdojo:' ? 'https://morrfish.github.io/PassionsPathways/page-studio/' : '../page-studio/';
$('#bExport').onclick = async () => {
  await saveNow();
  const name = slug(project.name) + '_p' + String(pageIdx + 1).padStart(3, '0');
  sheet('Export', `<p class="muted"><b>This page</b></p><div class="cards">
    <button type="button" class="card" data-x="png"><b>🖼 PNG picture</b><span>Flattened, full size</span></button>
    <button type="button" class="card" data-x="psd"><b>🗂 Photoshop .psd (layers)</b><span>Opens in Clip Studio, Procreate, Krita, Photoshop, Medibang, Ibis…</span></button>
    <button type="button" class="card" data-x="ora"><b>🗂 OpenRaster .ora (layers)</b><span>Krita, MyPaint, GIMP</span></button>
    <button type="button" class="card" data-x="lineart"><b>✒️ Inks only (transparent PNG)</b><span>Just the Inks layers, no sketch or paper</span></button></div>
    <p class="muted"><b>Whole project (${project.pageIds.length} pages)</b></p><div class="cards">
    <button type="button" class="card" data-x="pagestudio" style="border-color:var(--acc)"><b>📘 Send to Page Studio</b><span>Every page ready for panels, text and speech bubbles. Open it in Page Studio with “Open project”.</span></button>
    <button type="button" class="card" data-x="zip"><b>🗜 All pages as PNGs (.zip)</b><span>Numbered in reading order</span></button>
    <button type="button" class="card" data-x="psdzip"><b>🗂 All pages as PSD (.zip)</b><span>Layered files for your drawing program</span></button>
    <button type="button" class="card" data-x="proj"><b>💾 Ink Dojo project (.inkdojo)</b><span>Back up everything, or send it to your drawing partner</span></button></div>
    <p class="muted">Page Studio: <a href="${PAGE_STUDIO}" target="_blank" style="color:#ff8b94">open it in a new tab</a>.</p>`, d => {
    d.querySelector('form').onclick = async e => {
      const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
      d.close(); busy(true, 'Exporting…');
      try {
        if (x === 'png') download(await canvasBlob(flatten(doc)), name + '.png');
        if (x === 'psd') download(new Blob([writePSD(doc)], {type: 'image/vnd.adobe.photoshop'}), name + '.psd');
        if (x === 'ora') download(await writeORA(doc), name + '.ora');
        if (x === 'lineart'){ const ink = doc.layers.filter(l => l.visible && (l.role === 'ink' || l.role === 'tone')); if (!ink.length) throw new Error('No visible layers are marked as Inks or Tones (Layers tab → Type)'); const c = makeCanvas(doc.w, doc.h); compositeLayers(c.getContext('2d'), ink, null, doc.w, doc.h); download(await canvasBlob(c), name + '_inks.png'); }
        const recs = x === 'png' || x === 'psd' || x === 'ora' || x === 'lineart' ? null : await Promise.all(project.pageIds.map(id => DB.get('pages', id)));
        if (x === 'pagestudio'){ const blob = await exportPageStudio(project, recs, (i, n) => busy(true, `Page ${i + 1} of ${n}…`, i/n)); download(blob, slug(project.name) + '.pagestudio.zip'); sheet('Sent to Page Studio', `<p>Saved <b>${esc(slug(project.name))}.pagestudio.zip</b> to your Downloads.</p><ol><li>Open <a href="${PAGE_STUDIO}" target="_blank" style="color:#ff8b94">Page Studio</a>.</li><li>Click <b>Open project</b> and pick that file.</li><li>Your pages are there in order, set to read ${project.readMode === 'ltr' ? 'left to right' : project.readMode === 'scroll' ? 'as a scroll' : 'right to left'}. Add panels, text and bubbles.</li></ol>`); }
        if (x === 'zip' || x === 'psdzip'){
          const zip = new JSZip();
          for (let i = 0; i < recs.length; i++){
            busy(true, `Page ${i + 1} of ${recs.length}…`, i/recs.length); await tick();
            const nm = `${slug(project.name)}_p${String(i + 1).padStart(3, '0')}`;
            if (x === 'zip') zip.file(nm + '.png', await canvasBlob(await flatFromRecord(recs[i])), {compression: 'STORE'});
            else { const d2 = await loadPage(recs[i].id); zip.file(nm + '.psd', writePSD(d2)); }
          }
          download(await zip.generateAsync({type: 'blob'}), slug(project.name) + (x === 'zip' ? '_pages.zip' : '_psd.zip'));
        }
        if (x === 'proj') download(await exportProject(project, recs), slug(project.name) + '.inkdojo');
        if (x !== 'pagestudio') toast('Saved to your Downloads');
      } catch(err){ console.error(err); toast('Export failed: ' + err.message, 6000); } finally { busy(false); }
    };
  });
};

// ------------------------------------------------------------------ help
const SHORTCUTS = [
  ['B / E', 'Ink brush / eraser (E again goes back)'], ['1 – 9', 'Quick brush slots (right-click a brush to set one)'], ['[ and ]', 'Smaller / bigger brush'], ['{ and }', 'Less / more opacity'],
  ['X', 'Swap black and white (white-out)'], ['M', 'Ink Magnet on/off — keeps your line on the sketch'], ['S', 'Stabilizer: 0 → 2 → 4 → 7 → 10'], ['Q', 'Hold-to-straighten on/off'],
  ['Shift + drag', 'Straight line'], ['Hold still at the end', 'Line snaps straight (or a loop becomes a circle)'], ['Y', 'Mirror drawing'], ['W', 'Trace mode: see through to the layers underneath and snap to them'],
  ['L / F', 'Lasso fill / bucket fill'], ['I or Alt', 'Pick a color'], ['V', 'Move layer (arrow keys nudge)'], ['U / O / K', 'Speed lines / focus lines / panel frames'], ['T', 'Text and SFX'], ['P', 'Perspective ruler'], ['A', 'Flip stamps left-right (eyes, brows, mouths: the other side of the face)'], ['J', 'Perspective pattern: click 4 corners of a wall/floor → windows, bricks, tiles in perspective'],
  ['N', 'New layer'], ['Ctrl+J', 'Duplicate layer'], ['Ctrl+E', 'Merge down (or merge the selected layers)'], ['Ctrl+Shift+E', 'Merge visible'], ['Alt+[ / Alt+]', 'Select layer below / above'], ['Delete', 'Clear the layer'], ['`', 'Hide/show sketch layers'],
  ['Ctrl+Z / Ctrl+Shift+Z', 'Undo / redo'], ['Space + drag', 'Move the view'], ['R + drag', 'Rotate the view (Shift snaps to 15°); Shift+R resets'], ['H', 'Flip the view to check your drawing'],
  ['0', 'Fit the page'], ['= / −', 'Zoom in / out'], ['G', 'Page guides (trim / safe area)'], ['Page Up / Down', 'Previous / next page'], ['Tab', 'Hide everything but the page'], ['Ctrl+S', 'Save now'], ['Ctrl+O', 'Open files'],
];
$('#bHelp').onclick = () => sheet('Shortcuts & tips', `<table>${SHORTCUTS.map(([k, v]) => `<tr><td>${k.split(' ').map(x => /^[A-Za-z0-9\[\]{}`=−+/]+$|^Ctrl|^Shift|^Alt|^Space|^Delete|^Tab|^Page/.test(x) && x.length < 22 ? `<kbd>${esc(x)}</kbd>` : esc(x)).join(' ')}</td><td>${esc(v)}</td></tr>`).join('')}</table>
  <h3 style="margin:10px 0 0">Pen and touch</h3><table>
  <tr><td>Pen</td><td>Pressure changes width. Pen feel (top bar) makes it softer or firmer.</td></tr>
  <tr><td>Pen eraser end</td><td>Erases with your eraser brush.</td></tr><tr><td>Pen side button</td><td>Picks a color.</td></tr>
  <tr><td>Two fingers</td><td>Move, pinch to zoom, twist to rotate. Quick tap = undo.</td></tr><tr><td>Three-finger tap</td><td>Redo.</td></tr>
  <tr><td>Fingers</td><td>Never draw once a pen has been used (palm rejection).</td></tr></table>
  <h3 style="margin:10px 0 0">The inking “cheat”</h3><p class="muted">1. Put your rough on a layer and set its Type to <b>Sketch</b> (PSD layers named sketch/rough are found automatically). 2. Ink on the Inks layer with 🧲 Magnet on: your stroke is pulled to the middle of the sketch line while 🪢 Steady smooths the wobble, and the line is re-drawn with clean tapers when you lift. 3. Raise <b>pull</b> to stick harder; raise <b>reach</b> for messy sketches. 4. Hide the sketch with <kbd>\`</kbd> to check your inks.</p>`);

// ------------------------------------------------------------------ parts (your art pieces by style)
// The Parts tab lists the artist's sliced pieces by style and kind. A placed part gets its own layer and
// stays editable with the 🧩 Part tool until it is baked: drag to move, corner handles to scale, the round
// handle to rotate, and Crop, Erase, Restore, Warp, Liquify and Perspective modes.
let PS = null;                                   // the part being edited: {layerId, P, img, mask, before}
const PART_SUBS = [['move', '✥', 'Move, scale and rotate (drag the handles)'], ['crop', '✂️', 'Crop: drag the edges'], ['erase', '🩹', 'Erase parts of it (paint)'],
  ['restore', '🩸', 'Restore what you erased (paint)'], ['warp', '🕸️', 'Warp: drag anywhere to bend it'], ['liquify', '💧', 'Liquify: push the lines around'],
  ['bloat', '🎈', 'Bloat (drag) / pinch (Alt + drag)'], ['persp', '🔲', 'Perspective: drag the 4 corners']];
let partSub = 'move', partBrush = 40;
const PSET = () => SET.parts || (SET.parts = {style: 'shojo', cat: 'eyes', mode: 'ref', q: ''});
const partLayer = () => PS && doc.layers.find(l => l.id === PS.layerId);

async function partsLib(){ const m = await loadParts(); const mine = await DB.get('kv', 'myparts') || []; return {m, mine}; }
async function renderPartsTab(){
  if (!$('#tab-parts')?.classList.contains('on')) return;
  const {m, mine} = await partsLib(), S = PSET();
  const styles = [...m.styles.map(s => [s.id, s.name]), ['mine', 'My parts']];
  if (!styles.some(s => s[0] === S.style)) S.style = styles[0]?.[0] || 'mine';
  const items = S.style === 'mine' ? mine.map(x => ({...x, style: 'mine', cat: x.cat || 'misc', thumbSrc: x.src})) : partList(S.style);
  const cats = [...new Set(items.map(i => i.cat))];
  if (!cats.includes(S.cat)) S.cat = cats[0] || 'eyes';
  const q = (S.q || '').toLowerCase().trim();
  const shown = items.filter(i => i.cat === S.cat && (!q || (i.tags || []).join(' ').includes(q) || i.id.includes(q)));
  const L = partLayer();
  $('#partsBox').innerHTML = (L ? partEditorHTML(L) : `<p class="muted" style="margin:4px 0 8px">Tap a part to put it on the page. <b>Reference</b> parts are blue guides that never print; <b>Permanent</b> parts are real ink. Use the 🧩 Part tool (C) to move, crop, erase, warp or bend a placed part.</p>`) +
    `<div class="pmode"><button data-pm="ref" class="${S.mode === 'ref' ? 'on' : ''}">🔵 Reference</button><button data-pm="ink" class="${S.mode === 'ink' ? 'on' : ''}">✒️ Permanent</button></div>
    <label class="pfield">Style <select id="pStyle">${styles.map(([id, n]) => `<option value="${id}" ${id === S.style ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <div class="pcats">${cats.map(c => { const [id, n, ic] = catName(c); return `<button data-pc="${id}" class="${id === S.cat ? 'on' : ''}">${ic} ${esc(n)}</button>`; }).join('')}</div>
    <input type="search" id="pQ" placeholder="Search: angry, side, female…" value="${esc(S.q || '')}">
    <div class="pgrid">${shown.map(i => `<button class="pitem" data-pid="${esc(i.id)}" draggable="true" title="${esc([catName(i.cat)[1], ...(i.tags || [])].join(' · '))}"><img loading="lazy" src="${esc(i.thumbSrc)}" alt="">${i.sample ? '<i>sample</i>' : ''}</button>`).join('') || `<p class="muted">${S.style === 'mine' ? 'Import your own transparent PNGs below.' : 'Nothing here yet.'}</p>`}</div>
    <div class="row"><button id="pImport">📥 Import my own part…</button>${S.style === 'mine' && mine.length ? '<button id="pMineClear" class="danger">Remove my parts…</button>' : ''}</div>
    <input type="file" id="pFile" accept="image/png,image/webp,image/*" multiple hidden>`;
  const find = id => shown.find(i => i.id === id);
  $$('#partsBox [data-pm]').forEach(b => b.onclick = () => { S.mode = b.dataset.pm; saveSettings(); renderPartsTab(); });
  $('#pStyle').onchange = e => { S.style = e.target.value; saveSettings(); renderPartsTab(); };
  $$('#partsBox [data-pc]').forEach(b => b.onclick = () => { S.cat = b.dataset.pc; saveSettings(); renderPartsTab(); });
  $('#pQ').oninput = e => { S.q = e.target.value; saveSettings(); clearTimeout(renderPartsTab._t); renderPartsTab._t = setTimeout(() => { renderPartsTab().then(() => { const el = $('#pQ'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }); }, 250); };
  $$('#partsBox .pitem').forEach(b => {
    b.onclick = () => placePart(find(b.dataset.pid));
    b.ondragstart = e => { e.dataTransfer.setData('text/x-inkdojo-part', b.dataset.pid); e.dataTransfer.effectAllowed = 'copy'; dragPart = find(b.dataset.pid); };
  });
  $('#pImport').onclick = () => $('#pFile').click();
  $('#pFile').onchange = async e => {
    const list = await DB.get('kv', 'myparts') || [];
    for (const f of e.target.files){
      const src = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
      const img = await loadImage(src);
      list.push({id: 'my-' + uid(), label: f.name.replace(/\.\w+$/, ''), src, w: img.naturalWidth, h: img.naturalHeight, cat: 'misc', tags: f.name.toLowerCase().split(/[^a-z0-9]+/)});
    }
    await DB.put('kv', list, 'myparts'); S.style = 'mine'; S.cat = 'misc'; saveSettings(); renderPartsTab(); toast(`Added ${e.target.files.length} part${e.target.files.length > 1 ? 's' : ''} to My parts`);
  };
  $('#pMineClear')?.addEventListener('click', async () => { if (confirm('Remove all of My parts? Parts already placed on pages stay.')){ await DB.put('kv', [], 'myparts'); renderPartsTab(); } });
  if (L) bindPartEditor(L);
}
let dragPart = null;
view.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/x-inkdojo-part')){ e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
view.addEventListener('drop', e => { if (!dragPart || !e.dataTransfer.types.includes('text/x-inkdojo-part')) return; e.preventDefault(); const p = localPos(e), d = toDoc(p.x, p.y); placePart(dragPart, d); dragPart = null; });

async function placePart(item, at){
  if (!item || !doc) return;
  let img; try { img = await loadImage(item.src); } catch(e){ return toast(e.message); }
  const S = PSET(), r = view.getBoundingClientRect(), c = at || toDoc(r.width/2, r.height/2);
  const want = {eyes: .3, brows: .3, noses: .07, mouths: .12, ears: .08, heads: .35, hair: .45, hands: .18, feet: .18}[item.cat] ?? .3;
  const scale = Math.min(4, Math.max(.05, doc.w*want/Math.max(img.naturalWidth, img.naturalHeight*.6)));
  const P = newPart(item, img, c.x, c.y, scale, S.mode);
  const name = `${catName(item.cat)[1]} · ${item.style === 'mine' ? 'mine' : (partsLoaded()?.styles.find(s => s.id === item.style)?.name || item.style)}`;
  hist.layers(() => {
    const L = newLayer(doc, {name, role: S.mode === 'ref' ? 'ref' : 'ink', opacity: S.mode === 'ref' ? .6 : 1, noExport: S.mode === 'ref', part: P});
    doc.layers.splice(layerIndex(doc, activeLayer(doc).id) + 1, 0, L); doc.activeId = L.id;
    renderPartLayer(L, P, img, null);
  }, 'place part');
  PS = null; await editPart(activeLayer(doc));
  layersChanged(); if (tool !== 'part') setTool('part');
  toast(S.mode === 'ref' ? 'Reference part placed (blue, never prints) — drag to move, corners to size' : 'Part placed — drag to move, corners to size', 2200);
}

// start editing a part layer
async function editPart(L){
  if (!L?.part){ PS = null; return; }
  if (PS?.layerId === L.id) return;
  let img; try { img = await loadImage(L.part.src); } catch(e){ toast('That part\'s picture is missing'); PS = null; return; }
  const mask = await maskFromPart(L.part);
  PS = {layerId: L.id, P: L.part, img, mask, before: {part: clonePart(L.part), img: L.canvas.getContext('2d').getImageData(0, 0, doc.w, doc.h)}};
  renderOpts(); renderPartsTab(); redraw();
}
function partRender(){ const L = partLayer(); if (!L) return; renderPartLayer(L, PS.P, PS.img, PS.mask); L.ver = (L.ver || 0) + 1; compDirty = true; redraw(); }
// one undo step for whatever changed since the last commit
function partCommit(label){
  const L = partLayer(); if (!L) return;
  if (PS.mask) PS.P.mask = PS.mask.toDataURL('image/png');
  L.part = PS.P;
  const after = {part: clonePart(PS.P), img: L.canvas.getContext('2d').getImageData(0, 0, doc.w, doc.h)};
  if (JSON.stringify(after.part) === JSON.stringify(PS.before.part)) return;
  hist.part(L, PS.before, after); PS.before = after;
  thumbSoon(L); scheduleSave();
  if (label !== 'drag') renderPartsTab();
}
function partChange(fn, label = 'edit'){ if (!PS) return; fn(PS.P); partRender(); partCommit(label); }
function setPartMode(mode){
  const L = partLayer(); if (!L) return;
  hist.layers(() => { L.role = mode === 'ref' ? 'ref' : 'ink'; L.noExport = mode === 'ref'; L.opacity = mode === 'ref' ? .6 : 1; }, 'part mode');
  partChange(P => P.mode = mode); layersChanged(); toast(mode === 'ref' ? 'Reference: blue guide, left out of exports' : 'Permanent: real ink, prints with the page', 1600);
}
// turn the part into plain pixels (no more part editing) so you can draw on it
function bakePart(L = partLayer(), quiet){
  if (!L?.part) return;
  hist.layers(() => { L.part = null; }, 'bake part');
  if (PS?.layerId === L.id) PS = null;
  layersChanged(); renderOpts(); renderPartsTab();
  if (!quiet) toast('Part flattened into its layer — it is ordinary pixels now', 1800);
}
function duplicatePart(mirror){
  const L = partLayer(); if (!L) return;
  const P2 = clonePart(PS.P); if (mirror){ P2.flipX = !P2.flipX; P2.x += pageBounds(PS.P).w*1.05; } else { P2.x += 30; P2.y += 30; }
  const img = PS.img, mask = PS.mask;
  hist.layers(() => { const N = {...L, id: uid(), name: L.name + (mirror ? ' (mirror)' : ' copy'), canvas: makeCanvas(doc.w, doc.h), part: P2, dirty: true, blob: null}; renderPartLayer(N, P2, img, mask); doc.layers.splice(layerIndex(doc, L.id) + 1, 0, N); doc.activeId = N.id; }, 'copy part');
  PS = null; editPart(activeLayer(doc)); layersChanged();
}
function deletePart(){
  const L = partLayer(); if (!L) return;
  hist.layers(() => { doc.layers = doc.layers.filter(l => l !== L); if (!doc.layers.length) doc.layers.push(newLayer(doc, {name: 'Inks', role: 'ink'})); doc.activeId = doc.layers[Math.max(0, doc.layers.length - 1)].id; }, 'delete part');
  PS = null; layersChanged(); renderOpts(); renderPartsTab();
}

function partEditorHTML(L){
  const P = PS.P, R = (id, label, min, max, step, val, fmt = v => v) => `<label class="pfield">${label} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b id="${id}V">${fmt(val)}</b></label>`;
  return `<div class="pedit"><h4>Selected part <small>${esc(L.name)}</small></h4>
    <div class="pmode"><button data-pe="ref" class="${P.mode === 'ref' ? 'on' : ''}">🔵 Reference</button><button data-pe="ink" class="${P.mode === 'ink' ? 'on' : ''}">✒️ Permanent</button></div>
    <div class="psubs">${PART_SUBS.map(([id, ic, t]) => `<button data-ps="${id}" class="${partSub === id ? 'on' : ''}" title="${esc(t)}">${ic}<small>${id}</small></button>`).join('')}</div>
    ${R('peSize', 'Size', 2, 400, 1, Math.round(P.scale*100), v => v + '%')}
    ${R('peRot', 'Rotate', -180, 180, 1, Math.round(P.rot), v => v + '°')}
    ${R('peSkew', 'Slant', -45, 45, 1, Math.round(P.skew), v => v + '°')}
    ${R('pePad', 'Expand', 0, 400, 2, P.pad, v => v + 'px')}
    ${R('peWeight', 'Line weight', -4, 4, .5, P.weight, v => (v > 0 ? '+' : '') + v)}
    ${R('peClean', 'Clean up', 0, 90, 5, Math.round(P.clean*100), v => v + '%')}
    ${R('peBrush', 'Brush', 4, 300, 2, partBrush, v => v + 'px')}
    <div class="row"><label class="inline" title="Clear any white or grey left around the drawing, outside its outline"><input type="checkbox" id="peNoBg" ${P.noBg ? 'checked' : ''}> Remove background</label>
      <label class="inline" title="Keep just the line work: drops the white fill too, so whatever is underneath shows through"><input type="checkbox" id="peLines" ${P.lines ? 'checked' : ''}> Lines only</label></div>
    <div class="row"><label class="inline"><input type="checkbox" id="peGlow" ${P.glow ? 'checked' : ''}> Keep white glow</label>
      <label class="inline" title="Line color (Permanent parts)">Ink <input type="color" id="peTint" value="${P.tint || '#000000'}" ${P.mode === 'ref' ? 'disabled' : ''}></label><button id="peTintX" title="Original colors">↺</button></div>
    <div class="row"><button id="peFlipX" title="Flip left-right">⇋ Flip</button><button id="peFlipY" title="Flip upside down">⇅ Flip</button><button id="peMirror" title="A mirrored copy beside it (the other eye)">🪞 Mirror copy</button><button id="peDup">⧉ Copy</button></div>
    <div class="row"><button id="peCropX">Reset crop</button><button id="peWarpX">Reset warp</button><button id="peMaskX">Restore all erased</button></div>
    <div class="row"><button id="peBake" title="Turn it into ordinary pixels to draw on">🔒 Bake to pixels</button><button id="peDone">✓ Done</button><button id="peDel" class="danger">🗑 Delete</button></div></div>`;
}
function bindPartEditor(L){
  const on = (id, ev, fn) => { const el = $('#' + id); if (el) el[ev] = fn; };
  const live = (id, fn, fmt) => { const el = $('#' + id); if (!el) return; el.oninput = e => { const v = +e.target.value; fn(PS.P, v); $('#' + id + 'V').textContent = fmt ? fmt(v) : v; partRender(); }; el.onchange = () => partCommit(); };
  $$('#partsBox [data-pe]').forEach(b => b.onclick = () => setPartMode(b.dataset.pe));
  $$('#partsBox [data-ps]').forEach(b => b.onclick = () => { partSub = b.dataset.ps; if (tool !== 'part') setTool('part'); renderOpts(); renderPartsTab(); redraw(); });
  live('peSize', (P, v) => P.scale = v/100, v => v + '%');
  live('peRot', (P, v) => P.rot = v, v => v + '°');
  live('peSkew', (P, v) => P.skew = v, v => v + '°');
  live('pePad', (P, v) => { PS.mask = setPad(P, v, PS.mask); }, v => v + 'px');
  live('peWeight', (P, v) => P.weight = v, v => (v > 0 ? '+' : '') + v);
  live('peClean', (P, v) => P.clean = v/100, v => v + '%');
  on('peBrush', 'oninput', e => { partBrush = +e.target.value; $('#peBrushV').textContent = partBrush + 'px'; redraw(); });
  on('peGlow', 'onchange', e => partChange(P => P.glow = e.target.checked));
  on('peNoBg', 'onchange', e => partChange(P => P.noBg = e.target.checked));
  on('peLines', 'onchange', e => partChange(P => P.lines = e.target.checked));
  on('peTint', 'onchange', e => partChange(P => P.tint = e.target.value));
  on('peTintX', 'onclick', () => partChange(P => P.tint = null));
  on('peFlipX', 'onclick', () => partChange(P => P.flipX = !P.flipX));
  on('peFlipY', 'onclick', () => partChange(P => P.flipY = !P.flipY));
  on('peMirror', 'onclick', () => duplicatePart(true));
  on('peDup', 'onclick', () => duplicatePart(false));
  on('peCropX', 'onclick', () => partChange(P => P.crop = null));
  on('peWarpX', 'onclick', () => partChange(P => resetWarp(P)));
  on('peMaskX', 'onclick', () => { PS.mask = null; partChange(P => P.mask = null); });
  on('peBake', 'onclick', () => bakePart(L));
  on('peDone', 'onclick', () => { PS = null; setTool('brush'); renderPartsTab(); redraw(); });
  on('peDel', 'onclick', deletePart);
}

// ---- part tool on the canvas
function partHandles(){
  const P = PS.P, cs = corners(P), px = 1/V.zoom;
  const top = [(cs[0][0] + cs[1][0])/2, (cs[0][1] + cs[1][1])/2], mid = [(cs[0][0] + cs[2][0])/2, (cs[0][1] + cs[2][1])/2];
  const ux = top[0] - mid[0], uy = top[1] - mid[1], ul = Math.hypot(ux, uy) || 1;
  return {cs, rot: [top[0] + ux/ul*34*px, top[1] + uy/ul*34*px], mid, edges: [0, 1, 2, 3].map(i => [(cs[i][0] + cs[(i + 1) % 4][0])/2, (cs[i][1] + cs[(i + 1) % 4][1])/2])};
}
function drawPartOverlay(g){
  if (tool !== 'part' || !PS || !partLayer()) return;
  const P = PS.P, px = 1/V.zoom, H = partHandles(), dot = (x, y, r, fill = '#fff', stroke = '#3c8cff') => { g.beginPath(); g.arc(x, y, r*px, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 1.5*px; g.strokeStyle = stroke; g.stroke(); };
  g.lineWidth = 1.5*px; g.strokeStyle = '#3c8cff'; g.setLineDash([6*px, 4*px]); g.beginPath(); outline(P, 8).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); g.setLineDash([]);
  if (partSub === 'move'){
    g.beginPath(); g.moveTo(...H.edges[0]); g.lineTo(...H.rot); g.stroke(); dot(...H.rot, 7, '#3c8cff', '#fff');
    H.cs.forEach(c => { g.fillStyle = '#fff'; g.strokeStyle = '#3c8cff'; g.lineWidth = 1.5*px; g.fillRect(c[0] - 6*px, c[1] - 6*px, 12*px, 12*px); g.strokeRect(c[0] - 6*px, c[1] - 6*px, 12*px, 12*px); });
    H.edges.forEach(c => dot(...c, 5));
  } else if (partSub === 'crop'){
    H.edges.forEach(c => { g.fillStyle = '#f4a261'; g.fillRect(c[0] - 7*px, c[1] - 7*px, 14*px, 14*px); });
    H.cs.forEach(c => dot(...c, 6, '#f4a261', '#fff'));
  } else if (partSub === 'persp'){
    H.cs.forEach((c, i) => { dot(...c, 9, '#4cc38a', '#fff'); g.fillStyle = '#fff'; g.font = `${10*px}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, c[0], c[1]); });
  } else if (partSub === 'warp'){
    ensureMeshView(g, px);
  }
  if (['erase', 'restore', 'liquify', 'bloat', 'warp'].includes(partSub) && hover){
    const h = toDoc(hover.x, hover.y);
    g.lineWidth = 1.5*px; g.strokeStyle = partSub === 'erase' ? '#e63946' : partSub === 'restore' ? '#4cc38a' : '#3c8cff';
    g.beginPath(); g.arc(h.x, h.y, partBrush/2, 0, 7); g.stroke();
  }
}
function ensureMeshView(g, px){
  const P = PS.P; if (!P.mesh) return;
  const N = MESH_N; g.strokeStyle = 'rgba(60,140,255,.35)'; g.lineWidth = px;
  const pt = k => matrixOf(P).transformPoint(new DOMPoint(P.mesh[k][0], P.mesh[k][1]));
  for (let j = 0; j <= N; j++){ g.beginPath(); for (let i = 0; i <= N; i++){ const p = pt(j*(N + 1) + i); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke(); }
  for (let i = 0; i <= N; i++){ g.beginPath(); for (let j = 0; j <= N; j++){ const p = pt(j*(N + 1) + i); j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); } g.stroke(); }
}
const near = (a, b, r = 14) => Math.hypot(a[0] - b[0], a[1] - b[1])*V.zoom < r;
async function partPointerDown(d, e){
  // pick the part under the pen if it isn't the one being edited
  if (!PS || !partLayer() || (partSub === 'move' && !hitPartHandles(d) && !hitInside(PS.P, d.x, d.y))){
    const hit = [...doc.layers].reverse().find(l => l.part && l.visible && hitInside(l.part, d.x, d.y));
    if (hit){ doc.activeId = hit.id; PS = null; await editPart(hit); renderLayers(); }
    else if (!PS || !partLayer()){ toast(doc.layers.some(l => l.part) ? 'Tap a part to edit it' : 'Place a part from the Parts tab first', 1600); return; }
    else if (partSub === 'move'){ PS = null; renderOpts(); renderPartsTab(); redraw(); return; }
  }
  const P = PS.P, pt = [d.x, d.y], H = partHandles();
  const base = {pointerId: e.pointerId, kind: 'part', start: d, P0: clonePart(P), alt: e.altKey || keys.has('Alt')};
  if (partSub === 'move'){
    if (near(pt, H.rot)) drag = {...base, op: 'rot', a0: Math.atan2(d.y - P.y, d.x - P.x)};
    else { const ci = H.cs.findIndex(c => near(pt, c)), ei = H.edges.findIndex(c => near(pt, c));
      if (ci >= 0) drag = {...base, op: 'scale', d0: Math.hypot(d.x - P.x, d.y - P.y)};
      else if (ei >= 0) drag = {...base, op: 'stretch', ei, src0: pageToWarped(P, d.x, d.y)};
      else drag = {...base, op: 'move'}; }
  } else if (partSub === 'crop'){
    const ci = H.cs.findIndex(c => near(pt, c, 18)), ei = H.edges.findIndex(c => near(pt, c, 18));
    drag = {...base, op: 'crop', ci, ei, crop0: {...cropOf(P)}};
  } else if (partSub === 'persp'){
    const ci = H.cs.findIndex(c => near(pt, c, 22)); if (ci < 0) return toast('Drag one of the 4 green corners', 1200);
    drag = {...base, op: 'persp', ci, pins: pinCorners(P)};
  } else if (partSub === 'erase' || partSub === 'restore'){
    if (!PS.mask) PS.mask = newMask(P);
    drag = {...base, op: 'paint', last: d}; partPaint(d, d);
  } else drag = {...base, op: partSub, last: d};
  redraw();
}
function hitPartHandles(d){ const H = partHandles(), pt = [d.x, d.y]; return near(pt, H.rot) || H.cs.some(c => near(pt, c)) || H.edges.some(c => near(pt, c)); }
function partPaint(a, b){
  const P = PS.P, r = partBrush/2/P.scale, steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)/(partBrush*.2)));
  for (let s = 1; s <= steps; s++){ const t = s/steps, s_ = pageToSource(P, a.x + (b.x - a.x)*t, a.y + (b.y - a.y)*t); paintMask(PS.mask, P, s_[0], s_[1], r, partSub === 'restore'); }
}
function partPointerMove(d, e){
  const P = PS.P, D = drag;
  switch (D.op){
    case 'move': P.x = D.P0.x + d.x - D.start.x; P.y = D.P0.y + d.y - D.start.y; break;
    case 'rot': { let a = D.P0.rot + (Math.atan2(d.y - P.y, d.x - P.x) - D.a0)*180/Math.PI; if (e.shiftKey) a = Math.round(a/15)*15; P.rot = ((a + 540) % 360) - 180; break; }
    case 'scale': P.scale = Math.max(.02, D.P0.scale*Math.hypot(d.x - P.x, d.y - P.y)/Math.max(1, D.d0)); break;
    case 'stretch': { // edge handle: squash/stretch on that axis using the mesh
      const w = pageToWarped({...D.P0}, d.x, d.y), c = cropOf(P), [cx, cy] = pivot(P);
      const horiz = D.ei === 1 || D.ei === 3, k = horiz ? (w[0] - cx)/((D.src0[0] - cx) || 1) : (w[1] - cy)/((D.src0[1] - cy) || 1);
      P.mesh = D.P0.mesh ? D.P0.mesh.map(p => p.slice()) : null; ensureMesh(P);
      P.mesh = P.mesh.map(([x, y]) => horiz ? [cx + (x - cx)*k, y] : [x, cy + (y - cy)*k]); break; }
    case 'crop': {
      const s = pageToWarped(D.P0, d.x, d.y), c0 = D.crop0, b = {x0: -P.pad, y0: -P.pad, x1: P.sw + P.pad, y1: P.sh + P.pad};
      let x0 = c0.x, y0 = c0.y, x1 = c0.x + c0.w, y1 = c0.y + c0.h;
      const L = D.ci === 0 || D.ci === 3 || D.ei === 3, R = D.ci === 1 || D.ci === 2 || D.ei === 1, T = D.ci === 0 || D.ci === 1 || D.ei === 0, B = D.ci === 2 || D.ci === 3 || D.ei === 2;
      if (D.ci < 0 && D.ei < 0){ // drag inside: draw a new crop box
        const a = pageToWarped(D.P0, D.start.x, D.start.y);
        if (Math.abs(a[0] - s[0])*P.scale > 12 && Math.abs(a[1] - s[1])*P.scale > 12){ x0 = Math.min(a[0], s[0]); x1 = Math.max(a[0], s[0]); y0 = Math.min(a[1], s[1]); y1 = Math.max(a[1], s[1]); }
      } else { if (L) x0 = s[0]; if (R) x1 = s[0]; if (T) y0 = s[1]; if (B) y1 = s[1]; }
      x0 = Math.max(b.x0, Math.min(x0, x1 - 4)); x1 = Math.min(b.x1, Math.max(x1, x0 + 4)); y0 = Math.max(b.y0, Math.min(y0, y1 - 4)); y1 = Math.min(b.y1, Math.max(y1, y0 + 4));
      P.crop = {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
      // keep the picture where it was on the page while the pivot moves
      const before = matrixOf(D.P0).transformPoint(new DOMPoint(0, 0)), after = matrixOf({...P, x: D.P0.x, y: D.P0.y}).transformPoint(new DOMPoint(0, 0));
      P.x = D.P0.x + before.x - after.x; P.y = D.P0.y + before.y - after.y; break; }
    case 'persp': { const pins = D.pins.map(p => p.slice()); pins[D.ci] = pageToWarped(P, d.x, d.y); cornerPin(P, pins); D.pins = pins; break; }
    case 'paint': partPaint(D.last, d); D.last = d; break;
    case 'warp': { const a = pageToSource(P, D.last.x, D.last.y), w0 = pageToWarped(P, D.last.x, D.last.y), w1 = pageToWarped(P, d.x, d.y); meshDrag(P, a[0], a[1], w1[0] - w0[0], w1[1] - w0[1], partBrush/2/P.scale); D.last = d; break; }
    case 'liquify': { const w0 = pageToWarped(P, D.last.x, D.last.y), w1 = pageToWarped(P, d.x, d.y); liquify(P, w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1], partBrush/2/P.scale); D.last = d; break; }
    case 'bloat': { const w = pageToWarped(P, d.x, d.y); bloat(P, w[0], w[1], partBrush/2/P.scale, D.alt ? -.04 : .04); D.last = d; break; }
  }
  partRender();
}
function partPointerUp(){ partCommit('drag'); renderPartsTab(); }
function partNudge(dx, dy){ partChange(P => { P.x += dx; P.y += dy; }, 'drag'); }

// ------------------------------------------------------------------ keyboard
const typing = e => e.target.closest?.('input,textarea,select,[contenteditable]') && e.target.type !== 'range' && e.target.type !== 'checkbox';
let lastPaintTool = 'brush';
window.addEventListener('keydown', e => {
  if ($('#dlg').open || typing(e)) return;
  const k = e.key, ctrl = e.ctrlKey || e.metaKey;
  if (k === ' '){ keys.add(' '); e.preventDefault(); view.style.cursor = 'grab'; return; }
  if (k === 'Alt'){ keys.add('Alt'); e.preventDefault(); return; }
  if (!ctrl && k.toLowerCase() === 'r' && !e.shiftKey){ keys.add('r'); return; }
  if (ctrl){
    const c = k.toLowerCase();
    if (c === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); }
    else if (c === 'y'){ e.preventDefault(); redo(); }
    else if (c === 's'){ e.preventDefault(); saveNow().then(() => toast('Saved ✓', 900)); }
    else if (c === 'o'){ e.preventDefault(); $('#bOpen').click(); }
    else if (c === 'j'){ e.preventDefault(); duplicateLayer(); }
    else if (c === 'e'){ e.preventDefault(); e.shiftKey ? mergeVisible() : mergeDown(); }
    else if (c === '0'){ e.preventDefault(); fit(); }
    return;
  }
  if (e.altKey && (k === '[' || k === ']' || k === '“' || k === '‘')){ e.preventDefault(); selectLayerRel(k === ']' || k === '‘' ? 1 : -1); return; }
  if (/^[1-9]$/.test(k)){ selectBrush(SET.favorites[+k - 1]); return; }
  if (tool === 'part' && PS && k.startsWith('Arrow')){ e.preventDefault(); const s = e.shiftKey ? 10 : 1; partNudge(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0); return; }
  if (tool === 'part' && PS && (k === 'Delete' || k === 'Backspace')){ deletePart(); return; }
  if (tool === 'move' && k.startsWith('Arrow')){ e.preventDefault(); const s = e.shiftKey ? 10 : 1; nudgeLayer(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0); return; }
  switch (k){
    case 'b': case 'B': setTool('brush'); break;
    case 'e': case 'E': if (tool === 'eraser') setTool(lastPaintTool); else { lastPaintTool = tool === 'brush' ? 'brush' : lastPaintTool; setTool('eraser'); } break;
    case 'l': case 'L': setTool('lasso'); break; case 'f': case 'F': setTool('fill'); break; case 'i': case 'I': setTool('pick'); break;
    case 'v': case 'V': setTool('move'); break; case 'c': case 'C': setTool('part'); break; case 'u': case 'U': setTool('speed'); break; case 'o': case 'O': setTool('focus'); break;
    case 'k': case 'K': setTool('frame'); break; case 'j': case 'J': setTool('ppat'); break; case 'a': case 'A': SET.flipStamp = !SET.flipStamp; saveSettings(); renderOpts(); toast(SET.flipStamp ? 'Stamps flipped ↔ (other eye)' : 'Stamps normal', 900); break; case 't': case 'T': setTool('text'); break; case 'p': case 'P': setTool('persp'); break;
    case 'm': case 'M': toggleMagnet(); break; case 's': case 'S': cycleStab(); break;
    case 'q': case 'Q': SET.quickShape = !SET.quickShape; toast(SET.quickShape ? 'Hold to straighten: on' : 'Hold to straighten: off', 900); saveSettings(); renderQuick(); renderOpts(); break;
    case 'w': case 'W': toggleTrace(); break;
    case 'y': case 'Y': SET.symmetry = !SET.symmetry; saveSettings(); renderQuick(); redraw(); break;
    case 'x': case 'X': $('#cSwap').click(); break;
    case 'g': case 'G': SET.guides = !SET.guides; saveSettings(); redraw(); break;
    case 'h': case 'H': V.flip = !V.flip; renderQuick(); redraw(); toast(V.flip ? 'View flipped' : 'View normal', 800); break;
    case 'R': V.rot = 0; redraw(); break;
    case 'n': case 'N': addLayer(); break;
    case '[': nudgeSize(1/1.15); break; case ']': nudgeSize(1.15); break;
    case '{': nudgeOpac(-10); break; case '}': nudgeOpac(10); break;
    case '0': fit(); break;
    case '=': case '+': { const r = view.getBoundingClientRect(); zoomAt(1.25, r.width/2, r.height/2); break; }
    case '-': case '_': { const r = view.getBoundingClientRect(); zoomAt(1/1.25, r.width/2, r.height/2); break; }
    case '`': toggleSketch(); break;
    case 'Delete': case 'Backspace': clearLayer(); break;
    case 'PageUp': $('#bPrev').click(); break; case 'PageDown': $('#bNext').click(); break;
    case 'Tab': e.preventDefault(); document.body.classList.toggle('hideui'); resize(); break;
    case '?': $('#bHelp').click(); break;
    case 'Escape': if (PS && tool === 'part'){ PS = null; renderOpts(); renderPartsTab(); redraw(); } if (ppPts){ ppPts = null; renderOpts(); redraw(); } if (drag){ drag = null; live = null; redraw(); } if (stroke){ stroke.cancel(); stroke = null; live = null; redraw(); } break;
  }
});
window.addEventListener('keyup', e => { keys.delete(e.key === ' ' ? ' ' : e.key === 'Alt' ? 'Alt' : e.key.toLowerCase()); if (e.key === ' ') view.style.cursor = ''; });
window.addEventListener('blur', () => keys.clear());

// ------------------------------------------------------------------ start
async function start(){
  resize(); renderTools(); renderColors(); renderBrushes(); syncSliders();
  let all = [];
  try { all = await DB.all('projects'); } catch(err){ toast('This browser is blocking storage, so work won\'t be kept. Use Export often.', 8000); }
  let p = all.find(x => x.id === SET.lastProject) || all.sort((a, b) => b.updated - a.updated)[0];
  if (!p) p = await newProject('My Manga', 1748, 2480, 'rtl');
  await openProject(p, Math.min(SET.lastPage || 0, p.pageIds.length - 1));
  setTool('brush');
  requestAnimationFrame(loop);
  setTimeout(() => { $('#splash').classList.add('out'); setTimeout(() => $('#splash').remove(), 500); }, 900);
  // Windows app: save before closing, and open files double-clicked in Explorer
  const desk = window.inkDojoDesktop;
  if (desk){
    desk.onFlush(async () => { try { await saveNow(); } finally { desk.flushed(); } });
    desk.onOpenFiles(list => openFiles(list.map(f => new File([f.data], f.name))));
    desk.ready();
  }
  window.inkDojo = {get doc(){ return doc; }, get project(){ return project; }, V, SET, saveNow, openPage, flatten: () => flatten(doc)};
}
start();
