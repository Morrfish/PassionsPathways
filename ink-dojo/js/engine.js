// Ink Dojo — page document: layers, compositing and undo.

export const BLENDS = [
  ['source-over', 'Normal'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'],
  ['darken', 'Darken'], ['lighten', 'Lighten'], ['color-dodge', 'Color dodge'], ['color-burn', 'Color burn'],
  ['hard-light', 'Hard light'], ['soft-light', 'Soft light'], ['difference', 'Difference'],
  ['hue', 'Hue'], ['saturation', 'Saturation'], ['color', 'Color'], ['luminosity', 'Luminosity'],
];
export const ROLES = [['', '—'], ['sketch', 'Sketch'], ['ink', 'Inks'], ['tone', 'Tones'], ['color', 'Color'], ['text', 'Text'], ['ref', 'Reference']];

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export function makeCanvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export const ctx2d = c => c.getContext('2d', {willReadFrequently: false});
export function cloneCanvas(src){ const c = makeCanvas(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); return c; }

export function newLayer(doc, opts = {}){
  return {id: uid(), name: 'Layer', visible: true, opacity: 1, blend: 'source-over', locked: false, alphaLock: false, clip: false, role: '',
          canvas: makeCanvas(doc.w, doc.h), dirty: true, blob: null, ...opts};
}

export function newDoc(w, h, name = 'Page'){
  const doc = {id: uid(), name, w, h, layers: [], activeId: null, vps: [], bg: '#ffffff'};
  const sk = newLayer(doc, {name: 'Sketch', role: 'sketch', opacity: .45});
  const ink = newLayer(doc, {name: 'Inks', role: 'ink'});
  doc.layers.push(sk, ink); doc.activeId = ink.id;
  return doc;
}

export const layerIndex = (doc, id) => doc.layers.findIndex(l => l.id === id);
export const activeLayer = doc => doc.layers.find(l => l.id === doc.activeId) || doc.layers[doc.layers.length - 1];

// Draw a list of layers (bottom → top) onto ctx. `swap` can replace one layer's canvas (live stroke preview).
export function compositeLayers(ctx, layers, swap = null, w, h){
  for (let i = 0; i < layers.length; i++){
    const L = layers[i];
    if (L.clip) continue; // drawn with its base
    // clipping group: this layer plus any directly-above clip layers
    let j = i + 1; while (j < layers.length && layers[j].clip) j++;
    const src = swap && swap.id === L.id ? swap.canvas : L.canvas;
    if (!L.visible){ i = j - 1; continue; }
    if (j > i + 1){
      const g = scratch(w, h, 'clipgroup'), gc = g.getContext('2d');
      gc.globalCompositeOperation = 'copy'; gc.globalAlpha = 1; gc.drawImage(src, 0, 0);
      for (let k = i + 1; k < j; k++){
        const C = layers[k]; if (!C.visible) continue;
        gc.globalCompositeOperation = 'source-atop'; gc.globalAlpha = C.opacity;
        gc.drawImage(swap && swap.id === C.id ? swap.canvas : C.canvas, 0, 0);
      }
      gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1;
      ctx.globalAlpha = L.opacity; ctx.globalCompositeOperation = L.blend; ctx.drawImage(g, 0, 0);
      i = j - 1;
    } else {
      ctx.globalAlpha = L.opacity; ctx.globalCompositeOperation = L.blend; ctx.drawImage(src, 0, 0);
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

const scratches = new Map();
export function scratch(w, h, key){
  let c = scratches.get(key);
  if (!c || c.width !== w || c.height !== h){ c = makeCanvas(w, h); scratches.set(key, c); }
  return c;
}

// Flattened page with a white (or chosen) background
// Reference layers (noExport: reference parts) are left out unless withRefs is set.
export function flatten(doc, {background = true, onlyVisible = true, withRefs = false} = {}){
  const c = makeCanvas(doc.w, doc.h), g = c.getContext('2d');
  if (background){ g.fillStyle = doc.bg || '#fff'; g.fillRect(0, 0, doc.w, doc.h); }
  const L = withRefs ? doc.layers : doc.layers.filter(l => !l.noExport);
  compositeLayers(g, onlyVisible ? L : L.map(l => ({...l, visible: true})), null, doc.w, doc.h);
  return c;
}

// ---------------------------------------------------------------- undo
// entries: {type:'pixels', layerId, x, y, before:ImageData, after:ImageData}
//          {type:'layers', before:[...], after:[...], beforeActive, afterActive}
export class History {
  constructor(doc, onChange){ this.doc = doc; this.stack = []; this.i = -1; this.onChange = onChange; this.bytes = 0; }
  push(e){
    this.stack.splice(this.i + 1).forEach(x => this.bytes -= size(x));
    this.stack.push(e); this.i++; this.bytes += size(e);
    while (this.stack.length > 6 && (this.bytes > 600e6 || this.stack.length > 80)){ this.bytes -= size(this.stack.shift()); this.i--; }
  }
  snapshotLayers(){ return this.doc.layers.map(l => ({...l})); }
  // call fn() that changes layer structure; records it as one undo step
  layers(fn, label){
    const before = this.snapshotLayers(), beforeActive = this.doc.activeId;
    const r = fn();
    this.push({type: 'layers', label, before, after: this.snapshotLayers(), beforeActive, afterActive: this.doc.activeId});
    this.onChange?.('layers');
    return r;
  }
  pixels(layer, x, y, before, after){ this.push({type: 'pixels', layerId: layer.id, x, y, before, after}); }
  // a part layer's edit: its part settings and pixels before/after
  part(layer, before, after){ this.push({type: 'part', layerId: layer.id, before, after}); this.onChange?.('part', layer); }
  undo(){ if (this.i < 0) return false; this.apply(this.stack[this.i--], true); return true; }
  redo(){ if (this.i >= this.stack.length - 1) return false; this.apply(this.stack[++this.i], false); return true; }
  apply(e, back){
    if (e.type === 'pixels'){
      const L = this.doc.layers.find(l => l.id === e.layerId);
      if (L){ L.canvas.getContext('2d').putImageData(back ? e.before : e.after, e.x, e.y); L.dirty = true; }
      this.onChange?.('pixels', L);
    } else if (e.type === 'part'){
      const L = this.doc.layers.find(l => l.id === e.layerId), st = back ? e.before : e.after;
      if (L){ L.part = st.part ? JSON.parse(JSON.stringify(st.part)) : null; L.canvas.getContext('2d').putImageData(st.img, 0, 0); L.dirty = true; }
      this.onChange?.('part', L);
    } else {
      this.doc.layers = (back ? e.before : e.after).map(l => ({...l, dirty: true}));
      this.doc.activeId = back ? e.beforeActive : e.afterActive;
      this.onChange?.('layers');
    }
  }
}
function size(e){ return e.type === 'pixels' ? (e.before.data.length + e.after.data.length) : e.type === 'part' ? e.before.img.data.length + e.after.img.data.length : 1000; }

// region helpers
export function clampRect(r, w, h){
  const x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y));
  const x2 = Math.min(w, Math.ceil(r.x + r.w)), y2 = Math.min(h, Math.ceil(r.y + r.h));
  return x2 > x && y2 > y ? {x, y, w: x2 - x, h: y2 - y} : null;
}
export function unionRect(a, b){
  if (!a) return b ? {...b} : null; if (!b) return a;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return {x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y};
}

// Change pixels of a layer as one undoable step. fn(ctx) draws; rect limits the saved region (whole layer if omitted).
export function editPixels(hist, layer, rect, fn){
  const W = layer.canvas.width, H = layer.canvas.height;
  const r = rect ? clampRect(rect, W, H) : {x: 0, y: 0, w: W, h: H};
  if (!r) return;
  const g = layer.canvas.getContext('2d');
  const before = g.getImageData(r.x, r.y, r.w, r.h);
  fn(g);
  const after = g.getImageData(r.x, r.y, r.w, r.h);
  hist.pixels(layer, r.x, r.y, before, after);
  layer.dirty = true;
}

// bounding box of non-transparent pixels
export function contentBounds(canvas){
  const w = canvas.width, h = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++){ const row = y*w*4; for (let x = 0; x < w; x++) if (d[row + x*4 + 3]){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
  return x1 < 0 ? null : {x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1};
}
