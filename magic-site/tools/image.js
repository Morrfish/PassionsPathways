/* Image tools for Mr. Morris' Magic Site.
 * image.js holds the shared engines (loading, encoding, the live-preview "processor", pixel effects,
 * color-key removal, layout helpers) and the tools built on them. Bigger interactive tools live in
 * image-studio.js, image-more.js and image-gif.js and load the first time one of them opens. */
(function () {
  'use strict';
  const h = MM.h, el = h.el;
  const I = window.MMIMG = window.MMIMG || {};
  I.h = h; I.tools = I.tools || {};
  I.def = (id, fn) => { I.tools[id] = fn; };
  I.part = name => h.loadScript('tools/image-' + name + '.js');
  const lazy = (part, ids) => ids.forEach(id => MM.tool(id, async (root, hh) => { await I.part(part); return I.tools[id](root, hh); }));

  /* ---------------- styles (scoped mmi-) ---------------- */
  if (!document.getElementById('mmi-css')) document.head.append(el('style', { id: 'mmi-css', text: `
.mmi-work{display:grid;grid-template-columns:minmax(260px,350px) minmax(0,1fr);gap:14px;align-items:start}
.mmi-work.wide{grid-template-columns:minmax(260px,380px) minmax(0,1fr)}
@media(max-width:880px){.mmi-work,.mmi-work.wide{grid-template-columns:minmax(0,1fr)}}
.mmi-col{display:flex;flex-direction:column;gap:12px;min-width:0}
.mmi-form{display:flex;flex-direction:column;gap:11px}
.mmi-form.mmi-inrow{flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:10px}
.mmi-form.mmi-inrow>*{flex:1 1 90px}
.mmi-lab{display:flex;justify-content:space-between;gap:8px}
.mmi-val{font:600 13px var(--mono);color:var(--muted)}
.mmi-stage{position:relative;display:flex;justify-content:center;align-items:center;min-height:220px;border:2.5px solid var(--line);border-radius:12px;overflow:hidden;background:repeating-conic-gradient(var(--soft) 0 25%,var(--field) 0 50%) 0 0/18px 18px;padding:8px}
.mmi-stage>canvas,.mmi-stage>img{max-width:100%;max-height:68vh;display:block;object-fit:contain}
.mmi-stage.click>canvas{cursor:crosshair}
.mmi-info{font-size:14px;margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 14px}
.mmi-info b{color:var(--ink)}
.mmi-strip{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 2px}
.mmi-strip .mmi-th{flex:none;width:74px;border:2.5px solid var(--line);border-radius:10px;padding:3px;background:var(--field);cursor:pointer;font-size:11px;text-align:center;position:relative}
.mmi-strip .mmi-th.on{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold)}
.mmi-strip .mmi-th img{width:100%;height:52px;object-fit:cover;border-radius:6px;display:block}
.mmi-strip .mmi-th span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mmi-x{position:absolute;top:-8px;right:-8px;width:20px;height:20px;border-radius:50%;border:2px solid var(--plum);background:var(--coral);color:var(--plum);font:700 11px/14px var(--display);cursor:pointer;padding:0}
.mmi-drop-sm.mm-drop{padding:10px 14px;display:flex;gap:10px;align-items:center;justify-content:center;border-radius:14px}
.mmi-drop-sm .mm-drop-icon{font-size:20px}.mmi-drop-sm .mm-drop-title{font-size:16px}
.mmi-seg{display:flex;flex-wrap:wrap;gap:6px}
.mmi-seg .mm-chip{font-size:13px;padding:4px 11px}
.mmi-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}
.mmi-sw{border:2.5px solid var(--line);border-radius:12px;overflow:hidden;background:var(--field);cursor:pointer;box-shadow:var(--shadow-s)}
.mmi-sw div{height:70px}
.mmi-sw p{margin:0;padding:6px 8px;font:600 13px var(--mono)}
.mmi-sw small{display:block;color:var(--muted);font:12px var(--font)}
.mmi-btns{display:flex;flex-wrap:wrap;gap:8px}
.mmi-grid4{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.mmi-fig{margin:0;border:2.5px solid var(--line);border-radius:12px;padding:8px;background:var(--field);text-align:center}
.mmi-fig canvas,.mmi-fig img{max-width:100%;max-height:300px;display:block;margin:0 auto 6px}
.mmi-fig figcaption{font:600 14px var(--display)}
.mmi-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}
.mmi-preset{border:2.5px solid var(--line);border-radius:10px;padding:3px;background:var(--field);cursor:pointer;font:600 12px var(--display);text-align:center;color:var(--ink)}
.mmi-preset canvas{width:100%;height:62px;object-fit:cover;display:block;border-radius:6px;margin-bottom:2px}
.mmi-preset.on{border-color:var(--gold);box-shadow:0 0 0 3px var(--gold)}
.mmi-list{display:flex;flex-direction:column;gap:6px;max-height:340px;overflow:auto}
.mmi-li{display:flex;align-items:center;gap:8px;border:2px solid var(--line);border-radius:10px;padding:4px 6px;background:var(--field);font-size:13px}
.mmi-li img,.mmi-li canvas{width:44px;height:34px;object-fit:cover;border-radius:5px;flex:none}
.mmi-li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mmi-li.on{box-shadow:0 0 0 3px var(--gold)}
.mmi-li button{flex:none}
`}));

  /* ---------------- small utils ---------------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  I.clamp = clamp;
  I.mk = (w, hh) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hh)); return c; };
  I.ctx = c => c.getContext('2d', { willReadFrequently: true });
  I.clone = src => { const c = I.mk(src.width, src.height); c.getContext('2d').drawImage(src, 0, 0); return c; };
  I.getData = c => I.ctx(c).getImageData(0, 0, c.width, c.height);
  I.fromData = d => { const c = I.mk(d.width, d.height); c.getContext('2d').putImageData(d, 0, 0); return c; };
  I.hex2rgb = hex => { let s = String(hex).replace('#', ''); if (s.length === 3) s = s.split('').map(x => x + x).join(''); const n = parseInt(s.slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  I.rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  I.gcd = (a, b) => { a = Math.round(a); b = Math.round(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  I.ratio = (w, hh) => {
    const g = I.gcd(w, hh), a = w / g, b = hh / g;
    if (a <= 50 && b <= 50) return a + ':' + b;
    const common = [[1, 1], [4, 3], [3, 2], [16, 9], [16, 10], [21, 9], [5, 4], [2, 1], [9, 16], [3, 4], [2, 3], [4, 5], [10, 16]];
    const r = w / hh; let best = null, bd = 1;
    for (const [x, y] of common) { const d = Math.abs(x / y - r) / r; if (d < bd) { bd = d; best = x + ':' + y; } }
    return bd < 0.02 ? '≈ ' + best : (r).toFixed(3) + ':1';
  };
  /** fit (w,h) into (mw,mh) keeping aspect */
  I.fitDims = (w, hh, mw, mh) => { const s = Math.min(mw / w, mh / hh); return [Math.round(w * s), Math.round(hh * s), s]; };
  I.hasAlpha = c => { const d = I.getData(c).data; for (let i = 3; i < d.length; i += 16) if (d[i] < 250) return true; return false; };
  I.round = (ctx, x, y, w, hh, r) => { r = Math.max(0, Math.min(r, w / 2, hh / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  I.FONTS = [['Fredoka', 'Fredoka (rounded)'], ['Nunito', 'Nunito'], ['Arial', 'Arial'], ['Impact', 'Impact'], ['Georgia', 'Georgia'], ['Times New Roman', 'Times'], ['Courier New', 'Courier'], ['Trebuchet MS', 'Trebuchet'], ['Verdana', 'Verdana'], ['Comic Sans MS', 'Comic Sans'], ['Brush Script MT', 'Brush Script'], ['system-ui', 'System']];
  I.fontStack = f => f === 'Impact' ? 'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif' : `"${f}", system-ui, sans-serif`;
  I.loadFont = async spec => { try { await document.fonts.load(spec); } catch { } };

  /* ---------------- loading ---------------- */
  I.isImageFile = f => /^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif|heic|heif|svg|ico|tiff?|jfif)$/i.test(f.name || '');
  I.isHeic = f => /hei[cf]/i.test(f.type) || /\.(heic|heif)$/i.test(f.name || '');
  /** load a File/Blob into {canvas,w,h,name,base,size,type,file} */
  I.load = async (file) => {
    let blob = file;
    const name = file.name || 'image.png';
    if (I.isHeic(file)) {
      let ok = false;
      try { const bm = await createImageBitmap(file); bm.close(); ok = true; } catch { }
      if (!ok) {
        const heic2any = await h.vendor('heic2any');
        const r = await heic2any({ blob: file, toType: 'image/png' });
        blob = Array.isArray(r) ? r[0] : r;
      }
    }
    let src = null, w = 0, hh = 0;
    const isSvg = /svg/.test(file.type) || /\.svg$/i.test(name);
    if (!isSvg) { try { src = await createImageBitmap(blob); w = src.width; hh = src.height; } catch { src = null; } }
    if (!src) {
      try { src = await h.loadImage(blob); } catch { throw new Error(`Couldn't open "${name}". Try a PNG, JPG, WebP, GIF, BMP, AVIF or HEIC file.`); }
      w = src.naturalWidth || src.width; hh = src.naturalHeight || src.height;
      if (!w || !hh) { w = 512; hh = 512; }
      if (isSvg && Math.max(w, hh) < 1024) { const s = 1024 / Math.max(w, hh); w = Math.round(w * s); hh = Math.round(hh * s); }
    }
    const c = I.mk(w, hh); c.getContext('2d').drawImage(src, 0, 0, w, hh);
    if (src.close) src.close(); else if (src.src && src.src.startsWith('blob:')) URL.revokeObjectURL(src.src);
    return { canvas: c, w, h: hh, name, base: h.baseName(name), size: file.size, type: file.type || ('image/' + h.ext(name)), file };
  };
  I.loadAll = async (files, onEach) => { const out = []; for (const f of files) { try { out.push(await I.load(f)); } catch (e) { h.toast(e.message, 'err'); } onEach && onEach(); } return out; };
  /** make a canvas into a File so it can be fed back into a drop pipeline */
  I.canvasFile = async (c, name = 'canvas.png') => new File([await h.toBlob(c, 'image/png')], name, { type: 'image/png' });

  /* ---------------- resizing / geometry ---------------- */
  /** high-quality resize (step-down halving for big reductions) */
  I.resize = (src, w, hh, smooth = true) => {
    w = Math.max(1, Math.round(w)); hh = Math.max(1, Math.round(hh));
    let cur = src, cw = src.width, ch = src.height;
    if (smooth) while (cw / 2 >= w && ch / 2 >= hh && cw > 2) {
      cw = Math.round(cw / 2); ch = Math.round(ch / 2);
      const t = I.mk(cw, ch), x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, cw, ch); cur = t;
    }
    const out = I.mk(w, hh), x = out.getContext('2d');
    x.imageSmoothingEnabled = smooth; x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, w, hh); return out;
  };
  I.fit = (src, max) => { const s = Math.min(1, max / Math.max(src.width, src.height)); return s >= 1 ? src : I.resize(src, src.width * s, src.height * s); };
  /** crop rect */
  I.crop = (src, x, y, w, hh) => { const c = I.mk(w, hh); c.getContext('2d').drawImage(src, -Math.round(x), -Math.round(y)); return c; };
  /** crop centered to ratio rw:rh, anchor 0..1 */
  I.cropRatio = (src, rw, rh, ax = 0.5, ay = 0.5) => {
    const W = src.width, H = src.height, r = rw / rh;
    let w = W, hh = Math.round(W / r); if (hh > H) { hh = H; w = Math.round(H * r); }
    return I.crop(src, (W - w) * ax, (H - hh) * ay, w, hh);
  };
  /** largest axis-aligned rect inside a w×h rect rotated by a radians */
  I.innerRect = (w, hh, a) => {
    const sa = Math.abs(Math.sin(a)), ca = Math.abs(Math.cos(a));
    if (sa < 1e-9) return [w, hh];
    const wl = w >= hh, L = wl ? w : hh, S = wl ? hh : w;
    if (S <= 2 * sa * ca * L || Math.abs(sa - ca) < 1e-10) { const x = 0.5 * S; return wl ? [x / sa, x / ca] : [x / ca, x / sa]; }
    const c2 = ca * ca - sa * sa; return [(w * ca - hh * sa) / c2, (hh * ca - w * sa) / c2];
  };
  /** rotate by any degrees; flips; crop = auto-crop empty corners; bg = null for transparent */
  I.rotate = (src, deg, o = {}) => {
    const a = deg * Math.PI / 180, sa = Math.abs(Math.sin(a)), ca = Math.abs(Math.cos(a));
    const W = src.width, H = src.height;
    let w = Math.round(W * ca + H * sa), hh = Math.round(W * sa + H * ca);
    const q = ((Math.round(deg) % 90) + 90) % 90 === 0 && Math.abs(deg - Math.round(deg)) < 1e-9;
    if (q) { const r = ((Math.round(deg / 90) % 4) + 4) % 4; w = r % 2 ? H : W; hh = r % 2 ? W : H; }
    let cw = w, ch = hh;
    if (o.crop && !q) { const q4 = Math.round(deg / 90), odd = Math.abs(q4) % 2 === 1, [iw, ih] = I.innerRect(odd ? H : W, odd ? W : H, (deg - q4 * 90) * Math.PI / 180); cw = Math.floor(iw); ch = Math.floor(ih); }
    const c = I.mk(cw, ch), x = c.getContext('2d');
    if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, cw, ch); }
    x.imageSmoothingQuality = 'high';
    x.translate(cw / 2, ch / 2); x.rotate(a); x.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1);
    x.drawImage(src, -W / 2, -H / 2); return c;
  };
  I.flip = (src, hz, vt) => { const c = I.mk(src.width, src.height), x = c.getContext('2d'); x.translate(hz ? src.width : 0, vt ? src.height : 0); x.scale(hz ? -1 : 1, vt ? -1 : 1); x.drawImage(src, 0, 0); return c; };
  I.RATIOS = [['free', 'Original / free'], ['1:1', '1:1 square'], ['4:5', '4:5 portrait post'], ['5:4', '5:4'], ['4:3', '4:3'], ['3:4', '3:4'], ['3:2', '3:2 photo'], ['2:3', '2:3'], ['16:9', '16:9 widescreen'], ['9:16', '9:16 story / reel'], ['21:9', '21:9 cinema'], ['2:1', '2:1 banner'], ['1.91:1', '1.91:1 link preview'], ['3:1', '3:1 header']];
  I.parseRatio = s => { const m = String(s).match(/^([\d.]+):([\d.]+)$/); return m ? [+m[1], +m[2]] : null; };

  /* ---------------- encoding ---------------- */
  I.FMT = {
    png: { mime: 'image/png', ext: 'png', label: 'PNG (lossless)' },
    jpeg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPG', lossy: true, flat: true },
    webp: { mime: 'image/webp', ext: 'webp', label: 'WebP', lossy: true },
    avif: { mime: 'image/avif', ext: 'avif', label: 'AVIF', lossy: true },
    bmp: { mime: 'image/bmp', ext: 'bmp', label: 'BMP', flat: true },
    gif: { mime: 'image/gif', ext: 'gif', label: 'GIF (256 colors)' },
    ico: { mime: 'image/x-icon', ext: 'ico', label: 'ICO (icon)' },
  };
  const encCache = {};
  /** can the browser's own canvas write this format? */
  I.canEncodeNative = fmt => {
    if (fmt in encCache) return encCache[fmt];
    const f = I.FMT[fmt]; if (!f) return false;
    if (['png', 'bmp', 'gif', 'ico'].includes(fmt)) return (encCache[fmt] = true);
    try { encCache[fmt] = I.mk(2, 2).toDataURL(f.mime).startsWith('data:' + f.mime); } catch { encCache[fmt] = false; }
    return encCache[fmt];
  };
  /** can we save this format at all? AVIF falls back to a bundled WebAssembly encoder (image-avif.js) */
  I.canEncode = fmt => I.canEncodeNative(fmt) || (fmt === 'avif' && typeof WebAssembly === 'object');
  I.flatten = (src, bg = '#ffffff') => { const c = I.mk(src.width, src.height), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0); return c; };
  I.encode = async (canvas, fmt = 'png', q = 0.9, bg = '#ffffff') => {
    const f = I.FMT[fmt]; if (!f) throw new Error('Unknown format ' + fmt);
    if (f.flat) canvas = I.flatten(canvas, bg);
    if (fmt === 'bmp') return I.encodeBMP(canvas);
    if (fmt === 'ico') return I.encodeICO(I.icoSizes(canvas));
    if (fmt === 'gif') { await I.part('gif'); return I.gifEncode([{ canvas }], { dither: true }); }
    if (fmt === 'avif' && !I.canEncodeNative('avif')) {
      try { await I.part('avif'); } catch { throw new Error("Couldn't load the AVIF encoder. Try WebP or PNG."); }
      return I.avifEncode(canvas, q);
    }
    const b = await h.toBlob(canvas, f.mime, f.lossy ? q : undefined);
    if (!b) throw new Error('The image is too large for this browser to save. Try a smaller size.');
    if (b.type !== f.mime) throw new Error(`This browser can't save ${f.label} files. Try WebP or PNG.`);
    return b;
  };
  I.encodeBMP = canvas => {
    const w = canvas.width, hh = canvas.height, d = I.getData(canvas).data;
    const row = (w * 3 + 3) & ~3, size = 54 + row * hh, buf = new ArrayBuffer(size), v = new DataView(buf), u = new Uint8Array(buf);
    u[0] = 66; u[1] = 77; v.setUint32(2, size, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true);
    v.setInt32(18, w, true); v.setInt32(22, hh, true); v.setUint16(26, 1, true); v.setUint16(28, 24, true);
    v.setUint32(34, row * hh, true); v.setInt32(38, 2835, true); v.setInt32(42, 2835, true);
    for (let y = 0; y < hh; y++) { let o = 54 + (hh - 1 - y) * row, i = y * w * 4; for (let x = 0; x < w; x++, i += 4) { u[o++] = d[i + 2]; u[o++] = d[i + 1]; u[o++] = d[i]; } }
    return new Blob([buf], { type: 'image/bmp' });
  };
  /** square icon canvases from any image (contain, transparent padding) */
  I.square = (src, size, pad = 0, bg = null) => {
    const c = I.mk(size, size), x = c.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, size, size); }
    const inner = size * (1 - 2 * pad), [w, hh] = I.fitDims(src.width, src.height, inner, inner);
    const s = src.width > w * 2 ? I.resize(src, w, hh) : src;
    x.imageSmoothingQuality = 'high'; x.drawImage(s, (size - w) / 2, (size - hh) / 2, w, hh); return c;
  };
  I.icoSizes = (src, sizes = [16, 32, 48, 256]) => sizes.filter(s => s <= Math.max(256, 16)).map(s => I.square(src, s));
  /** real .ico with PNG-compressed entries (Windows Vista+ and every browser) */
  I.encodeICO = async canvases => {
    const pngs = [];
    for (const c of canvases) pngs.push(new Uint8Array(await (await h.toBlob(c, 'image/png')).arrayBuffer()));
    const n = pngs.length, head = 6 + 16 * n, total = head + pngs.reduce((a, p) => a + p.length, 0);
    const u = new Uint8Array(total), v = new DataView(u.buffer);
    v.setUint16(2, 1, true); v.setUint16(4, n, true);
    let off = head;
    pngs.forEach((p, i) => {
      const c = canvases[i], o = 6 + 16 * i;
      u[o] = c.width >= 256 ? 0 : c.width; u[o + 1] = c.height >= 256 ? 0 : c.height;
      v.setUint16(o + 4, 1, true); v.setUint16(o + 6, 32, true); v.setUint32(o + 8, p.length, true); v.setUint32(o + 12, off, true);
      u.set(p, off); off += p.length;
    });
    return new Blob([u], { type: 'image/x-icon' });
  };

  /* ---------------- form builder ---------------- */
  /** spec items: {t:'range'|'select'|'seg'|'color'|'check'|'num'|'text'|'area'|'row'|'html', k, l, ...}; show(S) toggles */
  I.form = (spec, S, onChange) => {
    const box = el('div', { class: 'mmi-form' });
    const rows = [];
    const pull = () => rows.forEach(r => r.pull && r.pull());
    const sync = () => rows.forEach(r => { if (r.show) r.node.style.display = r.show(S) ? '' : 'none'; if (r.sub) r.sub.sync(); });
    const set = (k, v) => { S[k] = v; sync(); onChange && onChange(k, v); };
    for (const f of spec) {
      if (!f) continue;
      if (f instanceof Node) { box.append(f); rows.push({ node: f }); continue; }
      let node, pullF = null, sub = null;
      const k = f.k;
      switch (f.t) {
        case 'range': {
          const fmt = f.fmt || (v => (+v).toFixed(String(f.step || 1).split('.')[1]?.length || 0) + (f.unit || ''));
          const val = el('b', { class: 'mmi-val' }, fmt(S[k]));
          const r = h.range({ min: f.min, max: f.max, step: f.step ?? 1, value: S[k] });
          r.oninput = () => { val.textContent = fmt(+r.value); set(k, +r.value); };
          node = el('label', { class: 'mm-field' }, el('span', { class: 'mm-label mmi-lab' }, el('span', null, f.l), val), r, f.hint ? el('small', { class: 'mm-muted' }, f.hint) : null);
          pullF = () => { r.value = S[k]; val.textContent = fmt(S[k]); }; break;
        }
        case 'select': {
          const s = h.select(f.o, S[k]); s.onchange = () => set(k, f.num ? +s.value : s.value);
          node = h.field(f.l, s, f.hint); pullF = () => { s.value = S[k]; }; break;
        }
        case 'seg': {
          const wrap = el('div', { class: 'mmi-seg' });
          const paint = () => wrap.querySelectorAll('.mm-chip').forEach(b => b.classList.toggle('on', b.dataset.v === String(S[k])));
          f.o.forEach(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; wrap.append(el('button', { class: 'mm-chip', type: 'button', 'data-v': String(v), onclick: () => { set(k, typeof S[k] === 'number' ? +v : v); paint(); } }, l)); });
          paint(); node = el('div', { class: 'mm-field' }, f.l ? el('span', { class: 'mm-label' }, f.l) : null, wrap); pullF = paint; break;
        }
        case 'color': {
          const c = h.color(S[k]); c.oninput = () => set(k, c.value);
          node = h.field(f.l, c, f.hint); pullF = () => { c.value = S[k]; }; break;
        }
        case 'check': {
          node = h.check(f.l, S[k]); node.input.onchange = () => set(k, node.input.checked); const n = node; pullF = () => { n.input.checked = !!S[k]; }; break;
        }
        case 'num': {
          const n = h.num({ value: S[k], min: f.min, max: f.max, step: f.step ?? 1 });
          n.oninput = () => { if (n.value !== '' && isFinite(+n.value)) set(k, +n.value); };
          node = h.field(f.l, n, f.hint); pullF = () => { if (document.activeElement !== n) n.value = S[k]; }; break;
        }
        case 'text': case 'area': {
          const n = f.t === 'area' ? h.textarea({ rows: f.rows || 3, value: S[k], placeholder: f.ph || '', style: 'min-height:70px;font-family:var(--font)' }) : h.input({ value: S[k], placeholder: f.ph || '' });
          n.oninput = () => set(k, n.value); node = h.field(f.l, n, f.hint); pullF = () => { if (document.activeElement !== n) n.value = S[k]; }; break;
        }
        case 'row': { sub = I.form(f.items, S, onChange); sub.classList.add('mmi-inrow'); node = sub; pullF = sub.pull; break; }
        case 'html': node = f.node; break;
        default: continue;
      }
      rows.push({ node, show: f.show, pull: pullF, sub });
      box.append(node);
    }
    sync();
    box.sync = sync; box.pull = () => { pull(); sync(); };
    return box;
  };

  /* ---------------- the processor: drop → options → live preview → download ----------------
   * o = { multiple, accept, dropLabel, state, controls(ctx)→spec|Node, process(canvas,S,info)→canvas,
   *       out:{fmt:'same'|'png'|..., q, choices:[...], fixed}, suffix, fullPreview, previewMax, sizeInfo,
   *       showEncoded, onStageClick(fx,fy,ctx), note, blank:{w,h,color,label}, keepSmaller } */
  I.processor = (root, o) => {
    const S = Object.assign({}, o.state || {});
    const out = Object.assign({ fmt: 'same', q: 0.9, choices: ['same', 'png', 'jpeg', 'webp', 'avif'] }, o.out || {});
    S._fmt = out.fmt; S._q = out.q; S._bg = '#ffffff'; S._keep = o.keepSmaller ?? false;
    const multiple = o.multiple !== false;
    let files = [], cur = 0, srcCache = null, tok = 0, lastRes = null, lastScale = 1;
    const ctx = { S, root, files: () => files, cur: () => cur, src: () => srcCache && srcCache.data, refresh: () => refresh(), h, I };

    const drop = h.drop({ accept: o.accept || 'image/*,.heic,.heif', multiple, label: o.dropLabel || (multiple ? 'Drop images here (one or many)' : 'Drop an image here'), onFiles: add });
    const stage = el('div', { class: 'mmi-stage' + (o.onStageClick ? ' click' : '') });
    const info = el('div', { class: 'mmi-info mm-muted' });
    const strip = el('div', { class: 'mmi-strip' });
    const btnOne = h.btn('⬇️ Download', () => h.busy(btnOne, () => exportFiles([cur])), 'primary');
    const btnAll = h.btn('📦 Download all (ZIP)', () => h.busy(btnAll, () => exportFiles(files.map((_, i) => i))), 'teal');
    const btnClear = h.btn('Clear', () => { files = []; cur = 0; srcCache = null; paintStrip(); showWork(); }, 'small');
    const holdBtn = h.btn('👁 Hold for original', null, 'small');
    const showOrig = on => { const c = stage.querySelector('canvas'); if (!c || !srcCache) return; if (on) { stage.dataset.saved = '1'; stage.replaceChildren(I.fit(srcCache.data.canvas, 1600)); } else if (stage.dataset.saved) { delete stage.dataset.saved; if (lastRes) stage.replaceChildren(lastRes); } };
    holdBtn.onpointerdown = () => showOrig(true); holdBtn.onpointerup = holdBtn.onpointerleave = () => showOrig(false);

    const fmtOf = (file) => {
      let f = S._fmt;
      file = file || files[cur];
      const t = file ? (file.type || '') + ' ' + (file.name || '') : '';
      if (f === 'same') f = /jpe?g|jfif/i.test(t) ? 'jpeg' : /webp/i.test(t) ? 'webp' : /avif/i.test(t) && I.canEncode('avif') ? 'avif' : 'png';
      if (f === 'auto') f = (srcCache && srcCache.alpha) ? (I.canEncode('webp') ? 'webp' : 'png') : 'jpeg';
      return f;
    };
    ctx.fmtOf = fmtOf;
    // output controls
    const fmtChoices = out.choices.filter(f => f === 'same' || I.canEncode(f)).map(f => [f, f === 'same' ? 'Same as original' : (f === 'auto' ? 'Auto (best)' : I.FMT[f].label)]);
    const outSpec = out.fixed ? [] : [
      { t: 'select', k: '_fmt', l: 'Save as', o: fmtChoices },
    ];
    outSpec.push({ t: 'range', k: '_q', l: 'Quality', min: 0.05, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%', show: s => { const f = fmtOf(); return I.FMT[f]?.lossy; } });
    outSpec.push({ t: 'color', k: '_bg', l: 'Background for transparent areas', show: s => I.FMT[fmtOf()]?.flat && (!srcCache || srcCache.data.alpha) });
    if (o.keepSmaller != null) outSpec.push({ t: 'check', k: '_keep', l: 'Keep the original if it is already smaller' });
    const outForm = I.form(outSpec, S, () => refresh());


    let ctlNode = o.controls ? o.controls(ctx) : null;
    if (Array.isArray(ctlNode)) { ctx.form = I.form(ctlNode, S, () => refresh()); ctlNode = ctx.form; }
    const blankBtn = o.blank ? h.btn(o.blank.label || '⬜ Start with a blank canvas', async () => { const c = I.mk(o.blank.w || 1080, o.blank.h || 1080), x = c.getContext('2d'); x.fillStyle = o.blank.color || '#ffffff'; x.fillRect(0, 0, c.width, c.height); add([await I.canvasFile(c, 'blank.png')]); }, 'small') : null;

    const ctlCard = el('div', { class: 'mm-card mmi-col' },
      ctlNode, ctlNode ? el('hr', { style: 'border:0;border-top:2px dashed var(--line);opacity:.3;margin:2px 0;width:100%' }) : null,
      outForm, el('div', { class: 'mmi-btns' }, btnOne, multiple ? btnAll : null));
    const work = el('div', { class: 'mmi-work' }, ctlCard, el('div', { class: 'mm-card' }, stage, info, el('div', { class: 'mmi-btns', style: 'margin-top:8px' }, holdBtn, btnClear), strip));
    root.append(...[o.note ? h.note(o.note) : null, drop, blankBtn ? el('div', null, blankBtn) : null, work].filter(Boolean));

    function showWork() {
      work.hidden = !files.length; drop.classList.toggle('mmi-drop-sm', !!files.length);
      btnAll.style.display = files.length > 1 ? '' : 'none';
      btnOne.textContent = files.length > 1 ? '⬇️ Download this one' : '⬇️ Download';
      if (!files.length) { stage.replaceChildren(); info.textContent = ''; }
    }
    function add(list) {
      const imgs = list.filter(I.isImageFile);
      if (!imgs.length) return h.toast('Those files are not images', 'err');
      if (multiple) { files.push(...imgs); } else { files = [imgs[0]]; cur = 0; srcCache = null; }
      if (multiple && files.length === imgs.length) cur = 0;
      paintStrip(); showWork(); refresh(true);
      o.onAdd && o.onAdd(ctx);
    }
    function paintStrip() {
      strip.innerHTML = '';
      if (files.length < 2) return;
      files.slice(0, 80).forEach((f, i) => {
        const url = URL.createObjectURL(f);
        const im = el('img', { src: url, alt: '', loading: 'lazy', onload: () => URL.revokeObjectURL(url), onerror: () => URL.revokeObjectURL(url) });
        strip.append(el('div', { class: 'mmi-th' + (i === cur ? ' on' : ''), title: f.name, onclick: () => { cur = i; paintStrip(); refresh(true); } }, im, el('span', null, f.name),
          el('button', { class: 'mmi-x', type: 'button', title: 'Remove', onclick: e => { e.stopPropagation(); files.splice(i, 1); if (cur >= files.length) cur = Math.max(0, files.length - 1); srcCache = null; paintStrip(); showWork(); refresh(true); } }, '×')));
      });
      if (files.length > 80) strip.append(el('div', { class: 'mm-muted', style: 'align-self:center' }, '+' + (files.length - 80) + ' more'));
    }
    async function getSrc(i) {
      const f = files[i];
      if (srcCache && srcCache.file === f) return srcCache.data;
      const data = await I.load(f);
      data.alpha = /png|webp|gif|avif|svg|ico|heic/i.test(f.type + f.name) ? I.hasAlpha(I.fit(data.canvas, 300)) : false;
      srcCache = { file: f, data }; return data;
    }
    const refresh = async (now) => { clearTimeout(refresh.t); if (now === true) return run(); refresh.t = setTimeout(run, 90); };
    async function run() {
      if (!files.length) return;
      const my = ++tok;
      try {
        const src = await getSrc(cur);
        if (my !== tok) return;
        outForm.sync();
        const base = o.fullPreview ? src.canvas : I.fit(src.canvas, o.previewMax || 1400);
        const scale = base.width / src.w;
        const res = await o.process(base, S, { scale, src, preview: true, name: src.name });
        if (my !== tok) return;
        lastRes = res; lastScale = scale;
        const fullW = Math.round(res.width / scale), fullH = Math.round(res.height / scale);
        const bits = [el('span', null, '📐 ', el('b', null, `${src.w}×${src.h}`), ` → `, el('b', null, `${fullW}×${fullH}`)), el('span', null, '💾 ', el('b', null, h.fmtBytes(src.size)))];
        let shown = res;
        if (o.sizeInfo) {
          const fmt = fmtOf();
          const blob = await I.encode(o.fullPreview ? res : await o.process(src.canvas, S, { scale: 1, src, preview: false, name: src.name }), fmt, S._q, S._bg);
          if (my !== tok) return;
          const pct = Math.round((1 - blob.size / src.size) * 100);
          bits.push(el('span', null, '→ ', el('b', null, h.fmtBytes(blob.size)), ' ' + I.FMT[fmt].ext.toUpperCase() + ' ', el('b', { style: `color:${pct >= 0 ? 'var(--teal)' : 'var(--coral)'}` }, pct >= 0 ? `(${pct}% smaller)` : `(${-pct}% bigger)`)));
          if (o.showEncoded && I.FMT[fmt].lossy) { try { const bm = await createImageBitmap(blob); const c = I.mk(bm.width, bm.height); c.getContext('2d').drawImage(bm, 0, 0); bm.close(); shown = c; lastRes = c; } catch { } }
        }
        if (my !== tok) return;
        stage.replaceChildren(shown);
        info.replaceChildren(...bits, files.length > 1 ? el('span', null, `🖼️ ${cur + 1} of ${files.length}`) : '');
        o.afterRender && o.afterRender(ctx, res, src);
      } catch (e) { console.error(e); if (my === tok) { stage.replaceChildren(h.note(e.message || String(e), 'err')); } }
    }
    stage.addEventListener('click', e => {
      if (!o.onStageClick) return;
      const c = stage.querySelector('canvas'); if (!c) return;
      const r = c.getBoundingClientRect(); o.onStageClick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, ctx);
    });
    async function exportFiles(idx) {
      if (!files.length) return h.toast('Add an image first', 'err');
      const outFiles = [];
      const label = idx.length > 1 ? btnAll : btnOne;
      let n = 0;
      for (const i of idx) {
        label.textContent = idx.length > 1 ? `✨ ${++n} / ${idx.length}…` : '✨ Working…';
        try {
          const src = (srcCache && srcCache.file === files[i]) ? srcCache.data : await I.load(files[i]);
          if (src.alpha == null) src.alpha = /png|webp|gif|avif|svg|ico|heic/i.test(files[i].type + files[i].name) ? I.hasAlpha(I.fit(src.canvas, 300)) : false;
          const sv = srcCache; srcCache = { file: files[i], data: src };
          let res, fmt;
          try { res = await o.process(src.canvas, S, { scale: 1, src, preview: false, name: src.name }); fmt = fmtOf(files[i]); } finally { srcCache = sv; }
          let blob = await I.encode(res, fmt, S._q, S._bg), ext = I.FMT[fmt].ext;
          if (S._keep && blob.size >= files[i].size && I.FMT[fmt].mime === files[i].type && res.width === src.w && res.height === src.h) { blob = files[i]; ext = h.ext(files[i].name) || ext; }
          const suffix = typeof o.suffix === 'function' ? o.suffix(S) : (o.suffix ?? 'edited');
          outFiles.push({ name: src.base + (suffix ? '-' + suffix : '') + '.' + ext, data: blob });
        } catch (e) { console.error(e); h.toast(files[i].name + ': ' + e.message, 'err'); }
        await new Promise(r => setTimeout(r, 0));
      }
      const zipName = (typeof o.zipName === 'function' ? o.zipName(S) : o.zipName) || ('images-' + (typeof o.suffix === 'string' && o.suffix ? o.suffix : 'edited') + '.zip');
      await h.saveAll(outFiles, zipName);
      if (outFiles.length) h.toast(outFiles.length > 1 ? `Saved ${outFiles.length} images in a ZIP ✨` : 'Saved ' + outFiles[0].name);
    }
    ctx.add = add; ctx.stage = stage; ctx.lastScale = () => lastScale;
    showWork();
    return ctx;
  };

  /* ---------------- pixel engine ---------------- */
  const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  I.lum = lum;
  /** apply fn(d,w,h) to a copy of canvas pixels */
  I.px = (src, fn) => { const c = I.clone(src), x = I.ctx(c), id = x.getImageData(0, 0, c.width, c.height); const r = fn(id.data, c.width, c.height, id); x.putImageData(r || id, 0, 0); return c; };
  /** fast blur (3x box ≈ gaussian), premultiplied alpha */
  I.blurData = (d, w, hh, r) => {
    r = Math.round(r); if (r < 1) return d;
    const n = w * hh, f = new Float32Array(n * 4);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const a = d[j + 3] / 255; f[j] = d[j] * a; f[j + 1] = d[j + 1] * a; f[j + 2] = d[j + 2] * a; f[j + 3] = d[j + 3]; }
    const tmp = new Float32Array(Math.max(w, hh) * 4);
    const pass = (len, count, stride, step) => {
      const rr = Math.min(r, len - 1), inv = 1 / (2 * rr + 1);
      for (let s = 0; s < count; s++) {
        const base = s * stride;
        for (let ch = 0; ch < 4; ch++) {
          let sum = 0;
          for (let k = -rr; k <= rr; k++) sum += f[base + clamp(k, 0, len - 1) * step + ch];
          for (let i = 0; i < len; i++) {
            tmp[i * 4 + ch] = sum * inv;
            sum += f[base + Math.min(i + rr + 1, len - 1) * step + ch] - f[base + Math.max(i - rr, 0) * step + ch];
          }
        }
        for (let i = 0; i < len; i++) { const o = base + i * step; f[o] = tmp[i * 4]; f[o + 1] = tmp[i * 4 + 1]; f[o + 2] = tmp[i * 4 + 2]; f[o + 3] = tmp[i * 4 + 3]; }
      }
    };
    for (let p = 0; p < 3; p++) { pass(w, hh, w * 4, 4); pass(hh, w, 4, w * 4); }
    for (let i = 0, j = 0; i < n; i++, j += 4) { const a = f[j + 3]; d[j + 3] = a; if (a > 0) { const m = 255 / a; d[j] = f[j] * m; d[j + 1] = f[j + 1] * m; d[j + 2] = f[j + 2] * m; } }
    return d;
  };
  I.blur = (src, r) => I.px(src, (d, w, hh) => { I.blurData(d, w, hh, r); });
  I.convolve = (d, w, hh, k, div = 1, bias = 0, keepAlpha = true) => {
    const s = new Uint8ClampedArray(d);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, ki = 0;
      for (let dy = -1; dy <= 1; dy++) { const yy = clamp(y + dy, 0, hh - 1); for (let dx = -1; dx <= 1; dx++, ki++) { const xx = clamp(x + dx, 0, w - 1), o = (yy * w + xx) * 4, kv = k[ki]; r += s[o] * kv; g += s[o + 1] * kv; b += s[o + 2] * kv; } }
      const o = (y * w + x) * 4; d[o] = r / div + bias; d[o + 1] = g / div + bias; d[o + 2] = b / div + bias; if (!keepAlpha) d[o + 3] = 255;
    }
  };
  const mix = (a, b, t) => a + (b - a) * t;
  /** hue rotation matrix */
  const hueMat = deg => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072]; };
  I.hueMat = hueMat;

  /** photo adjustments: values roughly -1..1 (hue in degrees) */
  I.ADJ0 = { exposure: 0, brightness: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, vibrance: 0, warmth: 0, tint: 0, hue: 0, fade: 0, sepia: 0, gray: 0 };
  I.adjustData = (d, a) => {
    a = Object.assign({}, I.ADJ0, a);
    const ex = Math.pow(2, a.exposure * 1.5), cf = a.contrast >= 0 ? 1 + a.contrast * 1.6 : 1 + a.contrast * 0.9;
    const hm = a.hue ? hueMat(a.hue) : null, fd = a.fade * 0.22;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      if (ex !== 1) { r *= ex; g *= ex; b *= ex; }
      if (a.brightness) { r += a.brightness * 0.35; g += a.brightness * 0.35; b += a.brightness * 0.35; }
      if (a.highlights || a.shadows) { const L = clamp(lum(r, g, b), 0, 1), add = a.shadows * 0.45 * (1 - L) * (1 - L) + a.highlights * 0.45 * L * L; r += add; g += add; b += add; }
      if (cf !== 1) { r = (r - 0.5) * cf + 0.5; g = (g - 0.5) * cf + 0.5; b = (b - 0.5) * cf + 0.5; }
      if (a.warmth) { r += a.warmth * 0.12; b -= a.warmth * 0.12; g += a.warmth * 0.02; }
      if (a.tint) { g -= a.tint * 0.1; r += a.tint * 0.04; b += a.tint * 0.06; }
      if (hm) { const R = r, G = g, B = b; r = hm[0] * R + hm[1] * G + hm[2] * B; g = hm[3] * R + hm[4] * G + hm[5] * B; b = hm[6] * R + hm[7] * G + hm[8] * B; }
      if (a.saturation || a.vibrance) {
        const L = lum(r, g, b), mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx - mn;
        const k = 1 + a.saturation + a.vibrance * (1 - clamp(sat, 0, 1)) * 1.2;
        r = L + (r - L) * k; g = L + (g - L) * k; b = L + (b - L) * k;
      }
      if (a.sepia) { const R = r, G = g, B = b; r = mix(R, .393 * R + .769 * G + .189 * B, a.sepia); g = mix(G, .349 * R + .686 * G + .168 * B, a.sepia); b = mix(B, .272 * R + .534 * G + .131 * B, a.sepia); }
      if (a.gray) { const L = lum(r, g, b); r = mix(r, L, a.gray); g = mix(g, L, a.gray); b = mix(b, L, a.gray); }
      if (fd) { r = fd + r * (1 - fd * 1.3); g = fd + g * (1 - fd * 1.3); b = fd + b * (1 - fd * 1.3); }
      d[i] = r * 255; d[i + 1] = g * 255; d[i + 2] = b * 255;
    }
  };
  I.adjust = (src, a) => I.px(src, d => I.adjustData(d, a));
  I.vignette = (src, amount = 0.5, size = 0.5, color = '#000000') => {
    const c = I.clone(src), x = c.getContext('2d'), w = c.width, hh = c.height, R = Math.hypot(w, hh) / 2;
    const g = x.createRadialGradient(w / 2, hh / 2, R * clamp(1 - size, 0.05, 0.95) * 0.9, w / 2, hh / 2, R);
    const [r, gg, b] = I.hex2rgb(color);
    g.addColorStop(0, `rgba(${r},${gg},${b},0)`); g.addColorStop(1, `rgba(${r},${gg},${b},${clamp(amount, 0, 1)})`);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, w, hh); return c;
  };
  I.grain = (src, amount = 0.3, size = 1, mono = true) => {
    const s = Math.max(1, size), gw = Math.ceil(src.width / s), gh = Math.ceil(src.height / s);
    const n = I.mk(gw, gh), nx = n.getContext('2d'), id = nx.createImageData(gw, gh), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const v = (Math.random() + Math.random() + Math.random() - 1.5) * 170; if (mono) d[i] = d[i + 1] = d[i + 2] = 128 + v; else { d[i] = 128 + v; d[i + 1] = 128 + (Math.random() - .5) * 300; d[i + 2] = 128 + (Math.random() - .5) * 300; } d[i + 3] = 255; }
    nx.putImageData(id, 0, 0);
    const c = I.clone(src), x = c.getContext('2d');
    x.globalAlpha = clamp(amount, 0, 1); x.globalCompositeOperation = 'overlay'; x.imageSmoothingEnabled = s > 1;
    x.drawImage(n, 0, 0, gw * s, gh * s);
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0); return c;
  };
  I.pixelate = (src, block) => {
    block = Math.max(1, Math.round(block));
    const sw = Math.max(1, Math.round(src.width / block)), sh = Math.max(1, Math.round(src.height / block));
    const small = I.resize(src, sw, sh), c = I.mk(src.width, src.height), x = c.getContext('2d');
    x.imageSmoothingEnabled = false; x.drawImage(small, 0, 0, src.width, src.height); return c;
  };
  I.otsu = d => {
    const hist = new Array(256).fill(0); let n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 10) continue; hist[Math.round(lum(d[i], d[i + 1], d[i + 2]))]++; n++; }
    let sum = 0; for (let t = 0; t < 256; t++) sum += t * hist[t];
    let sB = 0, wB = 0, best = 0, th = 128;
    for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > best) { best = v; th = t; } }
    return th;
  };

  /** the effect library: each {l, p:[form spec], s:{defaults}, run(canvas,p,scale)} */
  const FX = I.FX = {
    grayscale: { l: 'Grayscale', s: { amount: 100, mode: 'lum' }, p: [{ t: 'seg', k: 'mode', l: 'Method', o: [['lum', 'Natural'], ['avg', 'Average'], ['red', 'Red filter'], ['blue', 'Blue filter']] }, { t: 'range', k: 'amount', l: 'Amount', min: 0, max: 100, unit: '%' }],
      run: (c, p) => I.px(c, d => { const t = p.amount / 100; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; const v = p.mode === 'avg' ? (r + g + b) / 3 : p.mode === 'red' ? r * .9 + g * .1 : p.mode === 'blue' ? b * .7 + g * .3 : lum(r, g, b); d[i] = mix(r, v, t); d[i + 1] = mix(g, v, t); d[i + 2] = mix(b, v, t); } }) },
    sepia: { l: 'Sepia', s: { amount: 100, warmth: 20 }, p: [{ t: 'range', k: 'amount', l: 'Amount', min: 0, max: 100, unit: '%' }, { t: 'range', k: 'warmth', l: 'Extra warmth', min: 0, max: 100 }],
      run: (c, p) => I.adjust(c, { sepia: p.amount / 100, warmth: p.warmth / 200 }) },
    invert: { l: 'Invert', s: { amount: 100, keepLight: false }, p: [{ t: 'range', k: 'amount', l: 'Amount', min: 0, max: 100, unit: '%' }, { t: 'check', k: 'keepLight', l: 'Invert brightness only (keep hues)' }],
      run: (c, p) => I.px(c, d => { const t = p.amount / 100; for (let i = 0; i < d.length; i += 4) { let r = 255 - d[i], g = 255 - d[i + 1], b = 255 - d[i + 2]; if (p.keepLight) { const m = hueMat(180); const R = r, G = g, B = b; r = m[0] * R + m[1] * G + m[2] * B; g = m[3] * R + m[4] * G + m[5] * B; b = m[6] * R + m[7] * G + m[8] * B; } d[i] = mix(d[i], r, t); d[i + 1] = mix(d[i + 1], g, t); d[i + 2] = mix(d[i + 2], b, t); } }) },
    duotone: { l: 'Duotone', s: { dark: '#1f0341', light: '#fcc005', contrast: 10 }, p: [{ t: 'row', items: [{ t: 'color', k: 'dark', l: 'Shadows' }, { t: 'color', k: 'light', l: 'Highlights' }] }, { t: 'range', k: 'contrast', l: 'Contrast', min: -50, max: 80 }],
      run: (c, p) => { const A = I.hex2rgb(p.dark), B = I.hex2rgb(p.light), cf = 1 + p.contrast / 50; return I.px(c, d => { for (let i = 0; i < d.length; i += 4) { const t = clamp(((lum(d[i], d[i + 1], d[i + 2]) / 255) - .5) * cf + .5, 0, 1); d[i] = mix(A[0], B[0], t); d[i + 1] = mix(A[1], B[1], t); d[i + 2] = mix(A[2], B[2], t); } }); } },
    posterize: { l: 'Posterize', s: { levels: 4, gray: false }, p: [{ t: 'range', k: 'levels', l: 'Levels per channel', min: 2, max: 16 }, { t: 'check', k: 'gray', l: 'Grayscale' }],
      run: (c, p) => { const n = p.levels - 1; return I.px(c, d => { for (let i = 0; i < d.length; i += 4) { if (p.gray) { const v = Math.round(lum(d[i], d[i + 1], d[i + 2]) / 255 * n) / n * 255; d[i] = d[i + 1] = d[i + 2] = v; } else for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / 255 * n) / n * 255; } }); } },
    threshold: { l: 'Threshold', s: { cut: 128, auto: false, dark: '#000000', light: '#ffffff' }, p: [{ t: 'check', k: 'auto', l: 'Pick the cutoff automatically (Otsu)' }, { t: 'range', k: 'cut', l: 'Cutoff', min: 1, max: 254, show: s => !s.auto }, { t: 'row', items: [{ t: 'color', k: 'dark', l: 'Dark' }, { t: 'color', k: 'light', l: 'Light' }] }],
      run: (c, p) => { const A = I.hex2rgb(p.dark), B = I.hex2rgb(p.light); return I.px(c, d => { const th = p.auto ? I.otsu(d) : p.cut; for (let i = 0; i < d.length; i += 4) { const C = lum(d[i], d[i + 1], d[i + 2]) >= th ? B : A; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; } }); } },
    emboss: { l: 'Emboss', s: { strength: 2, gray: true }, p: [{ t: 'range', k: 'strength', l: 'Depth', min: 0.5, max: 5, step: 0.1 }, { t: 'check', k: 'gray', l: 'Stone gray' }],
      run: (c, p) => I.px(c, (d, w, hh) => { const s = p.strength; I.convolve(d, w, hh, [-s, -s / 2, 0, -s / 2, 1, s / 2, 0, s / 2, s], 1, p.gray ? 0 : 0); if (p.gray) for (let i = 0; i < d.length; i += 4) { const v = clamp(lum(d[i], d[i + 1], d[i + 2]) * 0.5 + 64, 0, 255); d[i] = d[i + 1] = d[i + 2] = v; } }) },
    edges: { l: 'Edge detection', s: { strength: 1.5, invert: true, color: false }, p: [{ t: 'range', k: 'strength', l: 'Strength', min: 0.5, max: 5, step: 0.1 }, { t: 'check', k: 'invert', l: 'Dark lines on white' }, { t: 'check', k: 'color', l: 'Keep colors' }],
      run: (c, p) => I.px(c, (d, w, hh) => {
        const g = new Float32Array(w * hh); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = lum(d[i], d[i + 1], d[i + 2]);
        for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
          const P = (xx, yy) => g[clamp(yy, 0, hh - 1) * w + clamp(xx, 0, w - 1)];
          const gx = -P(x - 1, y - 1) - 2 * P(x - 1, y) - P(x - 1, y + 1) + P(x + 1, y - 1) + 2 * P(x + 1, y) + P(x + 1, y + 1);
          const gy = -P(x - 1, y - 1) - 2 * P(x, y - 1) - P(x + 1, y - 1) + P(x - 1, y + 1) + 2 * P(x, y + 1) + P(x + 1, y + 1);
          const m = clamp(Math.hypot(gx, gy) * p.strength / 4, 0, 255), o = (y * w + x) * 4, k = m / 255;
          if (!p.color) { const v = p.invert ? 255 - m : m; d[o] = d[o + 1] = d[o + 2] = v; }
          else if (p.invert) { d[o] = 255 - k * (255 - d[o]); d[o + 1] = 255 - k * (255 - d[o + 1]); d[o + 2] = 255 - k * (255 - d[o + 2]); }
          else { d[o] *= k; d[o + 1] *= k; d[o + 2] *= k; }
        }
      }) },
    sketch: { l: 'Pencil sketch', s: { blur: 8, dark: 1.2, paper: true, color: false }, p: [{ t: 'range', k: 'blur', l: 'Line softness', min: 1, max: 30 }, { t: 'range', k: 'dark', l: 'Darkness', min: 0.5, max: 3, step: 0.1 }, { t: 'check', k: 'color', l: 'Colored pencil' }, { t: 'check', k: 'paper', l: 'Paper texture' }],
      run: (c, p, sc = 1) => {
        const w = c.width, hh = c.height, base = I.getData(c).data, g = new Uint8ClampedArray(base.length);
        for (let i = 0; i < base.length; i += 4) { const v = lum(base[i], base[i + 1], base[i + 2]); g[i] = g[i + 1] = g[i + 2] = 255 - v; g[i + 3] = 255; }
        I.blurData(g, w, hh, Math.max(1, p.blur * sc));
        return I.px(c, d => {
          for (let i = 0; i < d.length; i += 4) {
            const v = lum(d[i], d[i + 1], d[i + 2]), bl = g[i];
            let s = bl >= 255 ? 255 : Math.min(255, v * 255 / (255 - bl));
            s = 255 - Math.min(255, (255 - s) * p.dark);
            if (p.paper) s = Math.min(255, s - ((i * 2654435761 >>> 0) % 13));
            if (p.color) { const k = s / 255; const L = Math.max(1, v); d[i] = clamp(d[i] / L * s * 0.6 + s * 0.4, 0, 255) * 1; d[i + 1] = clamp(d[i + 1] / L * s * 0.6 + s * 0.4, 0, 255); d[i + 2] = clamp(d[i + 2] / L * s * 0.6 + s * 0.4, 0, 255); void k; }
            else d[i] = d[i + 1] = d[i + 2] = s;
          }
        });
      } },
    halftone: { l: 'Halftone', s: { size: 10, angle: 45, color: false, ink: '#1f0341', paper: '#ffffff', scale: 1 }, p: [{ t: 'range', k: 'size', l: 'Dot spacing', min: 3, max: 40, unit: 'px' }, { t: 'range', k: 'angle', l: 'Screen angle', min: 0, max: 90, unit: '°' }, { t: 'range', k: 'scale', l: 'Dot size', min: 0.5, max: 1.6, step: 0.05 }, { t: 'check', k: 'color', l: 'Full color (CMY-style dots)' }, { t: 'row', items: [{ t: 'color', k: 'ink', l: 'Ink', show: s => !s.color }, { t: 'color', k: 'paper', l: 'Paper' }] }],
      run: (c, p, sc = 1) => {
        const w = c.width, hh = c.height, d = I.getData(c).data, out = I.mk(w, hh), x = out.getContext('2d');
        x.fillStyle = p.paper; x.fillRect(0, 0, w, hh);
        const step = Math.max(2, p.size * sc);
        const layers = p.color ? [[0, '#00aeef', 15], [1, '#ec008c', 75], [2, '#fff200', 0]] : [[-1, p.ink, p.angle]];
        x.globalCompositeOperation = p.color ? 'multiply' : 'source-over';
        for (const [ch, col, ang] of layers) {
          const a = (p.color ? ang : p.angle) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
          x.fillStyle = col; x.beginPath();
          const R = Math.hypot(w, hh);
          for (let v = -R; v < R; v += step) for (let u = -R; u < R; u += step) {
            const px = w / 2 + u * ca - v * sa, py = hh / 2 + u * sa + v * ca;
            if (px < -step || py < -step || px > w + step || py > hh + step) continue;
            const ix = clamp(Math.round(px), 0, w - 1), iy = clamp(Math.round(py), 0, hh - 1), o = (iy * w + ix) * 4;
            if (d[o + 3] < 20) continue;
            const dark = ch < 0 ? 1 - lum(d[o], d[o + 1], d[o + 2]) / 255 : 1 - d[o + ch] / 255;
            const r = Math.sqrt(dark) * step * 0.62 * p.scale; if (r < 0.3) continue;
            x.moveTo(px + r, py); x.arc(px, py, r, 0, Math.PI * 2);
          }
          x.fill();
        }
        return out;
      } },
    pixelate: { l: 'Pixelate', s: { block: 12, grid: false }, p: [{ t: 'range', k: 'block', l: 'Block size', min: 2, max: 80, unit: 'px' }, { t: 'check', k: 'grid', l: 'Show pixel grid' }],
      run: (c, p, sc = 1) => { const b = Math.max(1, p.block * sc), out = I.pixelate(c, b); if (p.grid && b >= 4) { const x = out.getContext('2d'); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= out.width; i += out.width / Math.round(out.width / b)) { x.moveTo(Math.round(i) + .5, 0); x.lineTo(Math.round(i) + .5, out.height); } for (let j = 0; j <= out.height; j += out.height / Math.round(out.height / b)) { x.moveTo(0, Math.round(j) + .5); x.lineTo(out.width, Math.round(j) + .5); } x.stroke(); } return out; } },
    colorize: { l: 'Colorize', s: { color: '#7a3fd6', amount: 80, mode: 'tint' }, p: [{ t: 'color', k: 'color', l: 'Color' }, { t: 'seg', k: 'mode', l: 'Style', o: [['tint', 'Tint (monotone)'], ['overlay', 'Wash over colors']] }, { t: 'range', k: 'amount', l: 'Strength', min: 0, max: 100, unit: '%' }],
      run: (c, p) => { const C = I.hex2rgb(p.color), t = p.amount / 100, cl = lum(...C); return I.px(c, d => { for (let i = 0; i < d.length; i += 4) { const L = lum(d[i], d[i + 1], d[i + 2]), u = L / 255; for (let k = 0; k < 3; k++) { const v = p.mode === 'tint' ? (u < 0.5 ? C[k] * u * 2 : C[k] + (255 - C[k]) * (u - 0.5) * 2) : clamp(L + (C[k] - cl) * 0.85, 0, 255); d[i + k] = mix(d[i + k], v, t); } } }); } },
    vignette: { l: 'Vignette', s: { amount: 60, size: 50, color: '#000000' }, p: [{ t: 'range', k: 'amount', l: 'Darkness', min: 0, max: 100, unit: '%' }, { t: 'range', k: 'size', l: 'Reach', min: 5, max: 95, unit: '%' }, { t: 'color', k: 'color', l: 'Color' }],
      run: (c, p) => I.vignette(c, p.amount / 100, p.size / 100, p.color) },
    grain: { l: 'Film grain', s: { amount: 35, size: 1.5, mono: true, fade: 0 }, p: [{ t: 'range', k: 'amount', l: 'Grain', min: 0, max: 100, unit: '%' }, { t: 'range', k: 'size', l: 'Grain size', min: 1, max: 5, step: 0.5 }, { t: 'check', k: 'mono', l: 'Monochrome grain' }, { t: 'range', k: 'fade', l: 'Faded film look', min: 0, max: 100, unit: '%' }],
      run: (c, p, sc = 1) => { let o = p.fade ? I.adjust(c, { fade: p.fade / 100, saturation: -p.fade / 300 }) : c; return I.grain(o, p.amount / 100 * 0.9, Math.max(1, p.size * sc), p.mono); } },
    blur: { l: 'Blur', s: { radius: 8 }, p: [{ t: 'range', k: 'radius', l: 'Blur radius', min: 1, max: 80, unit: 'px' }],
      run: (c, p, sc = 1) => I.blur(c, Math.max(1, p.radius * sc)) },
    sharpen: { l: 'Sharpen', s: { amount: 80, radius: 1.5 }, p: [{ t: 'range', k: 'amount', l: 'Amount', min: 0, max: 300, unit: '%' }, { t: 'range', k: 'radius', l: 'Radius', min: 0.5, max: 6, step: 0.5, unit: 'px' }],
      run: (c, p, sc = 1) => { const bl = I.getData(I.blur(c, Math.max(1, p.radius * Math.max(sc, 0.5)))).data, a = p.amount / 100; return I.px(c, d => { for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = d[i + k] + (d[i + k] - bl[i + k]) * a; }); } },
    gamma: { l: 'Gamma', s: { gamma: 1.4 }, p: [{ t: 'range', k: 'gamma', l: 'Gamma (above 1 brightens midtones)', min: 0.2, max: 3, step: 0.05 }],
      run: (c, p) => { const lut = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, 1 / p.gamma); return I.px(c, d => { for (let i = 0; i < d.length; i += 4) { d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]]; } }); } },
    hue: { l: 'Hue shift', s: { deg: 120, sat: 0 }, p: [{ t: 'range', k: 'deg', l: 'Hue rotation', min: -180, max: 180, unit: '°' }, { t: 'range', k: 'sat', l: 'Saturation', min: -100, max: 100, unit: '%' }],
      run: (c, p) => I.adjust(c, { hue: p.deg, saturation: p.sat / 100 }) },
    solarize: { l: 'Solarize', s: { cut: 128, color: true }, p: [{ t: 'range', k: 'cut', l: 'Threshold', min: 0, max: 255 }, { t: 'check', k: 'color', l: 'Keep color' }],
      run: (c, p) => I.px(c, d => { for (let i = 0; i < d.length; i += 4) { if (!p.color) { const v = lum(d[i], d[i + 1], d[i + 2]); d[i] = d[i + 1] = d[i + 2] = v; } for (let k = 0; k < 3; k++) if (d[i + k] > p.cut) d[i + k] = 255 - d[i + k]; } }) },
    rgbsplit: { l: 'Glitch (RGB split)', s: { offset: 8, angle: 0, lines: 20 }, p: [{ t: 'range', k: 'offset', l: 'Channel offset', min: 0, max: 60, unit: 'px' }, { t: 'range', k: 'angle', l: 'Direction', min: 0, max: 360, unit: '°' }, { t: 'range', k: 'lines', l: 'Scanline glitches', min: 0, max: 100 }],
      run: (c, p, sc = 1) => { const s = I.getData(c).data; return I.px(c, (d, w, hh) => { const off = p.offset * sc, a = p.angle * Math.PI / 180, dx = Math.round(Math.cos(a) * off), dy = Math.round(Math.sin(a) * off); const rows = new Int32Array(hh); let y = 0; while (y < hh && p.lines) { const len = 2 + Math.random() * 18 * sc | 0, sh = Math.random() < p.lines / 300 ? Math.round((Math.random() - .5) * 60 * sc) : 0; for (let k = 0; k < len && y < hh; k++, y++) rows[y] = sh; } for (let y2 = 0; y2 < hh; y2++) for (let x = 0; x < w; x++) { const o = (y2 * w + x) * 4, xs = clamp(x + rows[y2], 0, w - 1); const ro = (clamp(y2 - dy, 0, hh - 1) * w + clamp(xs - dx, 0, w - 1)) * 4, go = (y2 * w + xs) * 4, bo = (clamp(y2 + dy, 0, hh - 1) * w + clamp(xs + dx, 0, w - 1)) * 4; d[o] = s[ro]; d[o + 1] = s[go + 1]; d[o + 2] = s[bo + 2]; d[o + 3] = Math.max(s[ro + 3], s[go + 3], s[bo + 3]); } }); } },
    dither: { l: 'Dither (retro)', s: { method: 'fs', colors: 2, pixel: 1, palette: 'bw' }, p: [{ t: 'seg', k: 'method', l: 'Method', o: [['fs', 'Floyd–Steinberg'], ['bayer', 'Ordered (Bayer)']] }, { t: 'select', k: 'palette', l: 'Palette', o: [['bw', 'Black & white'], ['gameboy', 'Handheld green'], ['cga', '4-color arcade'], ['rgb', '8 basic colors'], ['levels', 'Keep colors (fewer shades)']] }, { t: 'range', k: 'pixel', l: 'Pixel size', min: 1, max: 8 }],
      run: (c, p, sc = 1) => {
        const PAL = { bw: ['#000000', '#ffffff'], gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'], cga: ['#000000', '#55ffff', '#ff55ff', '#ffffff'], rgb: ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'] };
        const ps = Math.max(1, Math.round(p.pixel * sc)), small = ps > 1 ? I.resize(c, c.width / ps, c.height / ps) : c;
        const pal = p.palette === 'levels' ? null : PAL[p.palette].map(I.hex2rgb);
        const near = (r, g, b) => { if (!pal) return [Math.round(r / 85) * 85, Math.round(g / 85) * 85, Math.round(b / 85) * 85].map(v => clamp(v, 0, 255)); let best = pal[0], bd = 1e9; for (const q of pal) { const dd = (q[0] - r) ** 2 * .3 + (q[1] - g) ** 2 * .59 + (q[2] - b) ** 2 * .11; if (dd < bd) { bd = dd; best = q; } } return best; };
        const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        const res = I.px(small, (d, w, hh) => {
          const f = Float32Array.from(d);
          for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
            const o = (y * w + x) * 4; let r = f[o], g = f[o + 1], b = f[o + 2];
            if (p.method === 'bayer') { const t = (B[(y % 4) * 4 + x % 4] / 16 - .5) * (pal ? 255 / Math.max(1, pal.length - 1) : 85); r += t; g += t; b += t; }
            const q = near(r, g, b); d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2];
            if (p.method === 'fs') { const er = r - q[0], eg = g - q[1], eb = b - q[2]; const sp = (xx, yy, k) => { if (xx < 0 || xx >= w || yy >= hh) return; const j = (yy * w + xx) * 4; f[j] += er * k; f[j + 1] += eg * k; f[j + 2] += eb * k; }; sp(x + 1, y, 7 / 16); sp(x - 1, y + 1, 3 / 16); sp(x, y + 1, 5 / 16); sp(x + 1, y + 1, 1 / 16); }
          }
        });
        if (ps === 1) return res; const out = I.mk(c.width, c.height), x = out.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(res, 0, 0, c.width, c.height); return out;
      } },
  };

  /** film-look presets (adjustments + extras) */
  I.LOOKS = [
    ['original', 'Original', {}],
    ['noir', 'Noir', { gray: 1, contrast: 0.45, shadows: -0.15, vignette: 0.45 }],
    ['mono', 'Mono', { gray: 1, contrast: 0.08 }],
    ['warm', 'Warm', { warmth: 0.55, saturation: 0.1, highlights: 0.05 }],
    ['cool', 'Cool', { warmth: -0.5, tint: -0.1, saturation: 0.05 }],
    ['matte', 'Matte', { fade: 0.75, contrast: -0.18, saturation: -0.15 }],
    ['vintage', 'Vintage', { sepia: 0.35, fade: 0.45, warmth: 0.2, contrast: -0.05, vignette: 0.35, grain: 0.18 }],
    ['fade', 'Faded', { fade: 0.9, saturation: -0.35, contrast: -0.12 }],
    ['vivid', 'Vivid', { saturation: 0.4, vibrance: 0.3, contrast: 0.15 }],
    ['chrome', 'Chrome', { contrast: 0.22, saturation: 0.18, highlights: 0.08, tint: -0.05 }],
    ['dramatic', 'Dramatic', { contrast: 0.55, saturation: -0.25, shadows: -0.2, vignette: 0.55 }],
    ['golden', 'Golden hour', { warmth: 0.7, exposure: 0.06, saturation: 0.15, tint: 0.08, vignette: 0.2 }],
    ['lomo', 'Lomo', { saturation: 0.35, contrast: 0.35, vignette: 0.7, warmth: 0.1 }],
    ['polaroid', 'Instant', { fade: 0.4, warmth: 0.25, saturation: -0.1, tint: 0.05, exposure: 0.05 }],
    ['neon', 'Neon night', { tint: 0.45, warmth: -0.35, contrast: 0.25, saturation: 0.3 }],
    ['silver', 'Silver', { gray: 1, fade: 0.35, highlights: 0.1, warmth: -0.15 }],
    ['sunwashed', 'Sun-washed', { exposure: 0.15, fade: 0.5, warmth: 0.35, saturation: -0.1 }],
    ['forest', 'Forest', { hue: -8, tint: -0.25, saturation: 0.1, shadows: 0.1, contrast: 0.1 }],
  ];
  I.applyLook = (src, look, amount = 1, sc = 1) => {
    if (!look || look === 'original') return src;
    const L = I.LOOKS.find(x => x[0] === look); if (!L) return src;
    const a = L[2]; let c = I.adjust(src, a);
    if (a.vignette) c = I.vignette(c, a.vignette, 0.5);
    if (a.grain) c = I.grain(c, a.grain, Math.max(1, 1.5 * sc), true);
    if (amount < 1) { const o = I.clone(src), x = o.getContext('2d'); x.globalAlpha = amount; x.drawImage(c, 0, 0); return o; }
    return c;
  };

  /* ---------------- color-key removal engine ---------------- */
  /** most common color around the border */
  I.borderColor = c => {
    const d = I.getData(c).data, w = c.width, hh = c.height, m = new Map();
    const take = (x, y) => { const o = (y * w + x) * 4; if (d[o + 3] < 128) return; const k = (d[o] >> 3) << 10 | (d[o + 1] >> 3) << 5 | d[o + 2] >> 3; const e = m.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += d[o]; e[2] += d[o + 1]; e[3] += d[o + 2]; m.set(k, e); };
    const st = Math.max(1, Math.floor(Math.max(w, hh) / 400));
    for (let x = 0; x < w; x += st) { take(x, 0); take(x, hh - 1); } for (let y = 0; y < hh; y += st) { take(0, y); take(w - 1, y); }
    let best = null; for (const e of m.values()) if (!best || e[0] > best[0]) best = e;
    return best ? I.rgb2hex(best[1] / best[0], best[2] / best[0], best[3] / best[0]) : '#ffffff';
  };
  /** key: hex, tol/feather 0..100, mode 'flood'|'global', despill, smooth */
  I.colorKey = (src, p) => {
    const K = I.hex2rgb(p.key), tol = p.tol / 100 * 442, fe = Math.max(0.0001, p.feather / 100 * 442);
    return I.px(src, (d, w, hh) => {
      const n = w * hh, A = new Float32Array(n);
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        const dist = Math.sqrt((d[j] - K[0]) ** 2 * 1.1 + (d[j + 1] - K[1]) ** 2 * 1.2 + (d[j + 2] - K[2]) ** 2 * 0.7);
        A[i] = dist <= tol ? 0 : dist >= tol + fe ? 1 : (dist - tol) / fe;
      }
      if (p.mode === 'flood') {
        const seen = new Uint8Array(n), stack = [];
        const push = i => { if (!seen[i] && A[i] < 1) { seen[i] = 1; stack.push(i); } };
        for (let x = 0; x < w; x++) { push(x); push((hh - 1) * w + x); } for (let y = 0; y < hh; y++) { push(y * w); push(y * w + w - 1); }
        while (stack.length) { const i = stack.pop(), x = i % w; if (A[i] < 0.999) { if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < n - w) push(i + w); } }
        for (let i = 0; i < n; i++) if (!seen[i]) A[i] = 1;
      }
      if (p.smooth) { // soften the alpha edge by 1px
        const B = Float32Array.from(A);
        for (let y = 1; y < hh - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (B[i] === 0 || B[i] === 1) { const s = B[i - 1] + B[i + 1] + B[i - w] + B[i + w]; if (s > 0 && s < 4) A[i] = (B[i] * 4 + s) / 8; } }
      }
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        const a = A[i];
        if (p.despill !== false && a > 0 && a < 1) for (let k = 0; k < 3; k++) d[j + k] = clamp((d[j + k] - K[k] * (1 - a)) / a, 0, 255);
        d[j + 3] = d[j + 3] * a;
      }
    });
  };
  I.trim = (src, pad = 0) => {
    const d = I.getData(src).data, w = src.width, hh = src.height; let x0 = w, y0 = hh, x1 = -1, y1 = -1;
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    const c = I.mk(x1 - x0 + 1 + pad * 2, y1 - y0 + 1 + pad * 2); c.getContext('2d').drawImage(src, pad - x0, pad - y0); return c;
  };
  I.onBg = (src, bg) => { if (!bg) return src; return I.flatten(src, bg); };

  /* ---------------- text drawing ---------------- */
  I.wrap = (x, text, maxW) => {
    const lines = [];
    for (const para of String(text).split('\n')) {
      const words = para.split(/(\s+)/); let line = '';
      for (const w of words) { const t = line + w; if (line && x.measureText(t.trimEnd()).width > maxW && w.trim()) { lines.push(line.trimEnd()); line = w.trimStart(); } else line = t; }
      lines.push(line.trimEnd());
    }
    return lines;
  };
  /** draw multi-line text. o: {x,y,size,font,weight,italic,color,stroke,strokeW,align,valign,lineH,maxW,shadow,box,boxPad,opacity,rotate} */
  I.text = (x, text, o) => {
    const size = o.size, lh = size * (o.lineH || 1.2);
    x.save();
    x.font = `${o.italic ? 'italic ' : ''}${o.weight || 700} ${size}px ${I.fontStack(o.font || 'Fredoka')}`;
    x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.miterLimit = 2;
    const lines = o.maxW ? I.wrap(x, text, o.maxW) : String(text).split('\n');
    const total = lines.length * lh;
    x.translate(o.x, o.y); if (o.rotate) x.rotate(o.rotate * Math.PI / 180);
    let y0 = o.valign === 'top' ? lh / 2 : o.valign === 'bottom' ? -total + lh / 2 : -total / 2 + lh / 2;
    x.globalAlpha = o.opacity ?? 1;
    if (o.box) {
      const mw = Math.max(...lines.map(l => x.measureText(l).width)), pad = o.boxPad ?? size * 0.35;
      const bx = (o.align === 'left' ? 0 : o.align === 'right' ? -mw : -mw / 2) - pad;
      x.fillStyle = o.box; I.round(x, bx, y0 - lh / 2 - pad * 0.6, mw + pad * 2, total + pad * 1.2, size * 0.25); x.fill();
    }
    lines.forEach((l, i) => {
      const yy = y0 + i * lh;
      if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = size * 0.25; x.shadowOffsetY = size * 0.06; }
      if (o.stroke && o.strokeW > 0) { x.strokeStyle = o.stroke; x.lineWidth = o.strokeW; x.strokeText(l, 0, yy); x.shadowColor = 'transparent'; }
      x.fillStyle = o.color || '#fff'; x.fillText(l, 0, yy); x.shadowColor = 'transparent';
    });
    x.restore();
    return { lines, height: total };
  };

  /* ---------------- frame / decoration engine ---------------- */
  /** p: {radius(px), border, borderColor, pad, padColor, margin, bg (null|color|{g:[c1,c2],angle}), shadow, shadowColor, shadowY} */
  I.paintBg = (x, w, hh, bg) => {
    if (!bg) return;
    if (typeof bg === 'string') { x.fillStyle = bg; x.fillRect(0, 0, w, hh); return; }
    if (bg.g) {
      const a = (bg.angle ?? 135) * Math.PI / 180, cx = w / 2, cy = hh / 2, r = Math.abs(w / 2 * Math.cos(a)) + Math.abs(hh / 2 * Math.sin(a));
      const g = x.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      bg.g.forEach((c, i) => g.addColorStop(i / (bg.g.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, w, hh);
    }
    if (bg.img) { const s = Math.max(w / bg.img.width, hh / bg.img.height); x.drawImage(bg.img, (w - bg.img.width * s) / 2, (hh - bg.img.height * s) / 2, bg.img.width * s, bg.img.height * s); }
  };
  I.decorate = (src, p) => {
    const pad = p.pad || 0, bw = p.border || 0, m = p.margin || 0, R = p.radius || 0;
    const iw = src.width + pad * 2, ih = src.height + pad * 2, ow = iw + bw * 2, oh = ih + bw * 2;
    const piece = I.mk(ow, oh), px = piece.getContext('2d');
    if (bw) { px.fillStyle = p.borderColor || '#ffffff'; I.round(px, 0, 0, ow, oh, R ? R + bw : 0); px.fill(); }
    if (pad) { if (bw) px.clearRect(bw, bw, iw, ih); px.fillStyle = p.padColor || '#ffffff'; I.round(px, bw, bw, iw, ih, R); px.fill(); }
    px.save(); I.round(px, bw + pad, bw + pad, src.width, src.height, pad ? Math.max(0, R - pad) : R); px.clip(); px.drawImage(src, bw + pad, bw + pad); px.restore();
    if (!m && !p.bg) return piece;
    const c = I.mk(ow + m * 2, oh + m * 2), x = c.getContext('2d');
    I.paintBg(x, c.width, c.height, p.bg);
    if (p.shadow) { x.shadowColor = p.shadowColor || 'rgba(0,0,0,.45)'; x.shadowBlur = p.shadow; x.shadowOffsetY = p.shadowY ?? p.shadow * 0.35; }
    x.drawImage(piece, m, m); return c;
  };

  /* =====================================================================
   * TOOLS
   * ===================================================================== */

  /* ---------- converters ---------- */
  const converter = (id, from, to, accept, note) => MM.tool(id, (root) => {
    I.processor(root, {
      accept, dropLabel: `Drop ${from} images (one or many)`, suffix: '', zipName: `${from.toLowerCase().split(' ')[0]}-to-${to}.zip`,
      out: { fmt: to, fixed: true, q: 0.92 }, fullPreview: true,
      note: (I.canEncode(to) ? null : `This browser can't save ${I.FMT[to].label}; try Chrome or Edge.`) || note || null,
      process: c => c,
    });
  });
  converter('jpg-to-png', 'JPG', 'png', 'image/jpeg,.jpg,.jpeg,.jfif');
  converter('png-to-jpg', 'PNG', 'jpeg', 'image/png,.png', 'Transparent areas become the background color you pick (white by default).');
  converter('jpg-to-webp', 'JPG', 'webp', 'image/jpeg,.jpg,.jpeg,.jfif');
  converter('png-to-webp', 'PNG', 'webp', 'image/png,.png');
  converter('webp-to-jpg', 'WebP', 'jpeg', 'image/webp,.webp');
  converter('webp-to-png', 'WebP', 'png', 'image/webp,.webp');
  converter('avif-to-jpg', 'AVIF', 'jpeg', 'image/avif,.avif', 'AVIF is decoded by your browser (Chrome, Edge, Firefox and Safari 16+ can read it).');
  converter('avif-to-png', 'AVIF', 'png', 'image/avif,.avif', 'AVIF is decoded by your browser (Chrome, Edge, Firefox and Safari 16+ can read it).');
  converter('bmp-to-png', 'BMP', 'png', 'image/bmp,.bmp,.dib');
  MM.tool('gif-to-png', async (root) => { await I.part('gif'); return I.tools['gif-to-png'](root, h); });

  MM.tool('image-convert', root => I.processor(root, {
    suffix: '', zipName: 'converted-images.zip', fullPreview: true,
    out: { fmt: 'webp', q: 0.9, choices: ['png', 'jpeg', 'webp', 'avif', 'gif', 'bmp', 'ico'] },
    note: 'Reads PNG, JPG, WebP, GIF, BMP, AVIF, SVG and HEIC. HEIC from iPhones is decoded on your device.',
    process: c => c,
  }));
  MM.tool('batch-convert', root => I.processor(root, {
    suffix: '', zipName: 'converted-images.zip', fullPreview: false,
    out: { fmt: 'jpeg', q: 0.88, choices: ['png', 'jpeg', 'webp', 'avif', 'gif', 'bmp', 'ico'] },
    note: 'Drop a whole folder\'s worth of pictures; they all come back in one ZIP.',
    process: c => c,
  }));

  /* ---------- compress ---------- */
  const compressTool = (multiple) => root => I.processor(root, {
    multiple, suffix: 'compressed', zipName: 'compressed-images.zip', sizeInfo: true, showEncoded: true, fullPreview: !multiple, previewMax: 1600, keepSmaller: true,
    out: { fmt: 'auto', q: 0.72, choices: ['auto', 'same', 'jpeg', 'webp', 'avif', 'png'] },
    state: { max: 0 },
    controls: () => [{ t: 'select', k: 'max', l: 'Also shrink large images', num: true, o: [[0, 'Keep full size'], [3840, 'Max 3840 px (4K)'], [2560, 'Max 2560 px'], [1920, 'Max 1920 px (web)'], [1280, 'Max 1280 px (email)'], [800, 'Max 800 px']] },
      h.note('Tip: "Auto" picks JPG for photos and WebP for images with transparency. Lower quality = smaller file. Hold the 👁 button to compare.')],
    process: (c, S, info) => { const m = S.max * info.scale; return S.max && Math.max(c.width, c.height) > m ? I.fit(c, m) : c; },
  });
  MM.tool('image-compress', compressTool(false));
  MM.tool('batch-compress', compressTool(true));

  /* ---------- resize ---------- */
  const resizeTool = (multiple) => root => {
    const ctx = I.processor(root, {
      multiple, fullPreview: !multiple, previewMax: 2400, suffix: S => S.mode === 'pct' ? S.pct + 'pct' : 'resized', zipName: 'resized-images.zip',
      out: { fmt: 'same', q: 0.9, choices: ['same', 'png', 'jpeg', 'webp', 'avif'] },
      state: { mode: multiple ? 'long' : 'px', w: 1200, h: 800, lock: true, pct: 50, fit: 'stretch', noUp: true, bg: '#ffffff', side: 1200 },
      controls: (cx) => [
        { t: 'select', k: 'mode', l: 'Resize by', o: [['px', 'Width & height (pixels)'], ['pct', 'Percentage'], ['long', 'Longest side'], ['width', 'Width (keep shape)'], ['height', 'Height (keep shape)']] },
        { t: 'range', k: 'pct', l: 'Scale', min: 1, max: 400, unit: '%', show: s => s.mode === 'pct' },
        { t: 'num', k: 'side', l: 'Pixels', min: 1, show: s => ['long', 'width', 'height'].includes(s.mode) },
        { t: 'row', show: s => s.mode === 'px', items: [{ t: 'num', k: 'w', l: 'Width', min: 1 }, { t: 'num', k: 'h', l: 'Height', min: 1 }] },
        { t: 'check', k: 'lock', l: '🔗 Lock aspect ratio', show: s => s.mode === 'px' },
        { t: 'select', k: 'fit', l: 'If the shape changes', show: s => s.mode === 'px' && !s.lock, o: [['stretch', 'Stretch to fit'], ['cover', 'Fill and crop edges'], ['contain', 'Fit inside and pad']] },
        { t: 'color', k: 'bg', l: 'Padding color', show: s => s.mode === 'px' && !s.lock && s.fit === 'contain' },
        { t: 'check', k: 'noUp', l: "Don't enlarge small images", show: s => s.mode !== 'pct' && s.mode !== 'px' },
        { t: 'html', node: el('div', { class: 'mmi-seg' }, ...[25, 50, 75, 200].map(p => el('button', { class: 'mm-chip', type: 'button', onclick: () => { cx.S.mode = 'pct'; cx.S.pct = p; cx.form.pull(); cx.refresh(); } }, p + '%'))) },
      ],
      process: (c, S, info) => {
        const W = info.src.w, H = info.src.h; let w, hh;
        if (S.mode === 'pct') { w = W * S.pct / 100; hh = H * S.pct / 100; }
        else if (S.mode === 'px') { w = S.w; hh = S.lock ? S.w * H / W : S.h; }
        else { const t = S.side, k = S.mode === 'long' ? t / Math.max(W, H) : S.mode === 'width' ? t / W : t / H; const kk = S.noUp ? Math.min(1, k) : k; w = W * kk; hh = H * kk; }
        w = Math.max(1, Math.round(w)); hh = Math.max(1, Math.round(hh));
        const s = info.scale, tw = w * s, th = hh * s;
        if (S.mode === 'px' && !S.lock && S.fit !== 'stretch') {
          const out = I.mk(tw, th), x = out.getContext('2d');
          if (S.fit === 'contain') { x.fillStyle = S.bg; x.fillRect(0, 0, tw, th); const [fw, fh] = I.fitDims(c.width, c.height, tw, th); x.drawImage(I.resize(c, fw, fh), (tw - fw) / 2, (th - fh) / 2); }
          else { const k = Math.max(tw / c.width, th / c.height), fw = c.width * k, fh = c.height * k; x.drawImage(I.resize(c, fw, fh), (tw - fw) / 2, (th - fh) / 2); }
          return out;
        }
        return I.resize(c, tw, th);
      },
    });
    // keep width/height in sync when the aspect is locked
    const form = ctx.form;
    form.addEventListener('input', e => {
      const src = ctx.src(); if (!src || !ctx.S.lock || ctx.S.mode !== 'px') return;
      const lab = e.target.closest('label')?.textContent || '';
      if (lab.startsWith('Height')) ctx.S.w = Math.round(ctx.S.h * src.w / src.h); else ctx.S.h = Math.round(ctx.S.w * src.h / src.w);
      form.pull();
    });
    let seen = null;
    const watch = setInterval(() => { const src = ctx.src(); if (src && src !== seen) { const first = !seen; seen = src; if (ctx.S.mode === 'px') { if (first) { ctx.S.w = src.w; ctx.S.h = src.h; } else if (ctx.S.lock) ctx.S.h = Math.round(ctx.S.w * src.h / src.w); form.pull(); ctx.refresh(); } } }, 300);
    return () => clearInterval(watch);
  };
  MM.tool('image-resize', resizeTool(false));
  MM.tool('batch-resize', resizeTool(true));

  /* ---------- optimizer (one click) ---------- */
  MM.tool('image-optimizer', root => {
    const S = { max: 2048, q: 0.8, fmt: I.canEncode('webp') ? 'webp' : 'jpeg' };
    const form = I.form([
      { t: 'select', k: 'max', l: 'Largest side', num: true, o: [[0, 'Keep size'], [3840, '3840 px'], [2560, '2560 px'], [2048, '2048 px (recommended)'], [1600, '1600 px'], [1200, '1200 px'], [800, '800 px']] },
      { t: 'range', k: 'q', l: 'Quality', min: 0.4, max: 0.95, step: 0.01, fmt: v => Math.round(v * 100) + '%' },
      { t: 'select', k: 'fmt', l: 'Format', o: [['webp', 'WebP (best for websites)'], ['jpeg', 'JPG (works everywhere)'], ...(I.canEncode('avif') ? [['avif', 'AVIF (smallest files; opens in all current browsers)']] : [])] },
    ], S);
    const results = el('div'); let outs = [];
    const dl = h.btn('📦 Download all optimized', () => h.saveAll(outs, 'optimized-images.zip'), 'primary'); dl.hidden = true;
    const run = async files => {
      outs = []; results.innerHTML = ''; dl.hidden = true;
      const rows = []; let before = 0, after = 0;
      const table = el('div'); results.append(table);
      for (const f of files) {
        try {
          const s = await I.load(f); const c = S.max ? I.fit(s.canvas, S.max) : s.canvas;
          let b = await I.encode(c, S.fmt, S.q), name = s.base + '.' + I.FMT[S.fmt].ext;
          if (b.size >= f.size && c === s.canvas && /webp|jpe?g/i.test(f.type) && I.FMT[S.fmt].mime === f.type) { b = f; name = f.name; }
          before += f.size; after += b.size; outs.push({ name, data: b });
          rows.push([f.name, `${s.w}×${s.h}`, `${c.width}×${c.height}`, h.fmtBytes(f.size), h.fmtBytes(b.size), Math.round((1 - b.size / f.size) * 100) + '%']);
        } catch (e) { rows.push([f.name, '-', '-', h.fmtBytes(f.size), 'failed', e.message]); }
        table.replaceChildren(h.stats([['Images', rows.length], ['Before', h.fmtBytes(before)], ['After', h.fmtBytes(after)], ['Saved', before ? Math.round((1 - after / before) * 100) + '%' : '-']]), el('div', { style: 'height:10px' }), h.table(['File', 'Original', 'Now', 'Before', 'After', 'Saved'], rows));
      }
      dl.hidden = !outs.length; if (outs.length) h.toast('Optimized ' + outs.length + ' image' + (outs.length > 1 ? 's' : '') + ' ✨');
    };
    const drop = h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop images: they are optimized instantly', onFiles: fs => h.busy(null, () => run(fs.filter(I.isImageFile))) });
    root.append(h.card(form), drop, h.card(dl, el('div', { style: 'height:10px' }), results));
  });

  /* ---------- rotate / flip / transform ---------- */
  const rotSpec = (cx) => [
    { t: 'html', node: el('div', { class: 'mmi-btns' },
      h.btn('↺ 90°', () => { cx.S.rot = (cx.S.rot + 270) % 360; cx.refresh(); }, 'small'), h.btn('↻ 90°', () => { cx.S.rot = (cx.S.rot + 90) % 360; cx.refresh(); }, 'small'),
      h.btn('180°', () => { cx.S.rot = (cx.S.rot + 180) % 360; cx.refresh(); }, 'small'),
      h.btn('⇋ Flip', () => { cx.S.flipH = !cx.S.flipH; cx.form.pull(); cx.refresh(); }, 'small'), h.btn('⇵ Flip', () => { cx.S.flipV = !cx.S.flipV; cx.form.pull(); cx.refresh(); }, 'small')) },
  ];
  MM.tool('image-rotate', root => I.processor(root, {
    suffix: 'rotated', fullPreview: false, previewMax: 1400,
    state: { rot: 0, fine: 0, flipH: false, flipV: false, crop: true, bgOn: false, bg: '#ffffff' },
    controls: cx => [...rotSpec(cx),
      { t: 'range', k: 'fine', l: 'Straighten', min: -45, max: 45, step: 0.1, unit: '°' },
      { t: 'check', k: 'crop', l: 'Crop away the empty corners', show: s => s.fine !== 0 },
      { t: 'check', k: 'bgOn', l: 'Fill corners with a color', show: s => s.fine !== 0 && !s.crop }, { t: 'color', k: 'bg', l: 'Corner color', show: s => s.fine !== 0 && !s.crop && s.bgOn },
      { t: 'check', k: 'flipH', l: 'Mirror left ↔ right' }, { t: 'check', k: 'flipV', l: 'Flip upside down' }],
    process: (c, S) => I.rotate(c, S.rot + S.fine, { flipH: S.flipH, flipV: S.flipV, crop: S.crop, bg: S.bgOn && !S.crop ? S.bg : null }),
  }));
  MM.tool('image-flip', root => I.processor(root, {
    suffix: S => S.dir === 'h' ? 'mirrored' : S.dir === 'v' ? 'flipped' : 'flipped-both', fullPreview: false,
    state: { dir: 'h' },
    controls: () => [{ t: 'seg', k: 'dir', l: 'Flip direction', o: [['h', '⇋ Horizontal (mirror)'], ['v', '⇵ Vertical'], ['both', 'Both']] }],
    process: (c, S) => I.flip(c, S.dir !== 'v', S.dir !== 'h'),
  }));
  MM.tool('batch-rotate', root => I.processor(root, {
    suffix: 'rotated', zipName: 'rotated-images.zip',
    state: { rot: 90, flipH: false, flipV: false },
    controls: () => [{ t: 'seg', k: 'rot', l: 'Rotate every image', o: [[0, 'None'], [90, '↻ 90°'], [180, '180°'], [270, '↺ 90°']] }, { t: 'check', k: 'flipH', l: 'Mirror left ↔ right' }, { t: 'check', k: 'flipV', l: 'Flip upside down' }],
    process: (c, S) => I.rotate(c, S.rot, { flipH: S.flipH, flipV: S.flipV }),
  }));
  const ANCH = [['0.5,0.5', 'Center'], ['0.5,0', 'Top'], ['0.5,1', 'Bottom'], ['0,0.5', 'Left'], ['1,0.5', 'Right']];
  MM.tool('batch-crop', root => I.processor(root, {
    suffix: S => 'crop-' + S.ratio.replace(':', 'x'), zipName: 'cropped-images.zip',
    state: { ratio: '1:1', anchor: '0.5,0.5', cw: 3, ch: 2 },
    controls: () => [{ t: 'select', k: 'ratio', l: 'Aspect ratio', o: [...I.RATIOS.filter(r => r[0] !== 'free'), ['custom', 'Custom…']] },
      { t: 'row', show: s => s.ratio === 'custom', items: [{ t: 'num', k: 'cw', l: 'Width part', min: 0.1 }, { t: 'num', k: 'ch', l: 'Height part', min: 0.1 }] },
      { t: 'seg', k: 'anchor', l: 'Keep which part', o: ANCH }],
    process: (c, S) => { const r = S.ratio === 'custom' ? [S.cw, S.ch] : I.parseRatio(S.ratio); const [ax, ay] = S.anchor.split(',').map(Number); return I.cropRatio(c, r[0], r[1], ax, ay); },
  }));
  MM.tool('image-transform', root => I.processor(root, {
    suffix: 'transformed', zipName: 'transformed-images.zip',
    state: { rot: 0, flipH: false, flipV: false, ratio: 'free', anchor: '0.5,0.5', pad: 0, padColor: '#ffffff', radius: 0, max: 0 },
    controls: cx => [{ t: 'seg', k: 'rot', l: 'Rotate', o: [[0, '0°'], [90, '↻ 90°'], [180, '180°'], [270, '↺ 90°']] },
      { t: 'row', items: [{ t: 'check', k: 'flipH', l: 'Mirror' }, { t: 'check', k: 'flipV', l: 'Upside down' }] },
      { t: 'select', k: 'ratio', l: 'Crop to ratio', o: I.RATIOS }, { t: 'seg', k: 'anchor', l: 'Crop focus', o: ANCH, show: s => s.ratio !== 'free' },
      { t: 'select', k: 'max', l: 'Resize longest side', num: true, o: [[0, 'Keep size'], [2048, '2048 px'], [1600, '1600 px'], [1080, '1080 px'], [800, '800 px'], [512, '512 px']] },
      { t: 'range', k: 'pad', l: 'Frame / padding', min: 0, max: 20, unit: '%' }, { t: 'color', k: 'padColor', l: 'Frame color', show: s => s.pad > 0 },
      { t: 'range', k: 'radius', l: 'Round corners', min: 0, max: 50, unit: '%' }],
    process: (c, S, info) => {
      let o = I.rotate(c, S.rot, { flipH: S.flipH, flipV: S.flipV });
      if (S.ratio !== 'free') { const r = I.parseRatio(S.ratio), [ax, ay] = S.anchor.split(',').map(Number); o = I.cropRatio(o, r[0], r[1], ax, ay); }
      if (S.max) o = I.fit(o, S.max * info.scale);
      const m = Math.min(o.width, o.height);
      if (S.pad || S.radius) o = I.decorate(o, { radius: m * S.radius / 100, pad: Math.round(Math.max(o.width, o.height) * S.pad / 100), padColor: S.padColor, bg: null });
      return o;
    },
  }));

  /* ---------- borders, corners, circles ---------- */
  MM.tool('image-border', root => I.processor(root, {
    suffix: 'framed', out: { fmt: 'png', choices: ['png', 'jpeg', 'webp', 'avif'] },
    state: { border: 3, borderColor: '#ffffff', pad: 0, padColor: '#ffffff', radius: 0, margin: 6, bgType: 'gradient', bg1: '#7a3fd6', bg2: '#02bbb0', angle: 135, shadow: 4 },
    controls: () => [
      { t: 'range', k: 'border', l: 'Border', min: 0, max: 15, step: 0.5, unit: '%' }, { t: 'color', k: 'borderColor', l: 'Border color', show: s => s.border > 0 },
      { t: 'range', k: 'pad', l: 'Inner mat / padding', min: 0, max: 15, step: 0.5, unit: '%' }, { t: 'color', k: 'padColor', l: 'Mat color', show: s => s.pad > 0 },
      { t: 'range', k: 'radius', l: 'Corner radius', min: 0, max: 30, unit: '%' },
      { t: 'range', k: 'margin', l: 'Outer background space', min: 0, max: 25, unit: '%' },
      { t: 'seg', k: 'bgType', l: 'Background', o: [['none', 'Transparent'], ['solid', 'Solid'], ['gradient', 'Gradient']], show: s => s.margin > 0 },
      { t: 'row', show: s => s.margin > 0 && s.bgType !== 'none', items: [{ t: 'color', k: 'bg1', l: 'Color' }, { t: 'color', k: 'bg2', l: 'Second color', show: s => s.bgType === 'gradient' }] },
      { t: 'range', k: 'shadow', l: 'Drop shadow', min: 0, max: 10, step: 0.5, show: s => s.margin > 0 },
      { t: 'html', node: el('div', { class: 'mmi-seg' }, el('span', { class: 'mm-muted' }, 'Sizes are % of the image’s shorter side.')) }],
    process: (c, S) => {
      const m = Math.min(c.width, c.height) / 100;
      return I.decorate(c, { border: Math.round(S.border * m), borderColor: S.borderColor, pad: Math.round(S.pad * m), padColor: S.padColor, radius: S.radius * m, margin: Math.round(S.margin * m), bg: S.margin > 0 ? (S.bgType === 'none' ? null : S.bgType === 'solid' ? S.bg1 : { g: [S.bg1, S.bg2], angle: S.angle }) : null, shadow: S.margin > 0 ? S.shadow * m * 1.5 : 0, shadowColor: 'rgba(0,0,0,.4)' });
    },
  }));
  MM.tool('rounded-corners', root => I.processor(root, {
    suffix: 'rounded', out: { fmt: 'png', choices: ['png', 'webp', 'avif'] },
    state: { radius: 12, unit: 'pct', px: 40 },
    controls: () => [{ t: 'seg', k: 'unit', l: 'Radius in', o: [['pct', '% of size'], ['px', 'Pixels']] },
      { t: 'range', k: 'radius', l: 'Corner radius', min: 0, max: 50, unit: '%', show: s => s.unit === 'pct' },
      { t: 'num', k: 'px', l: 'Corner radius (px)', min: 0, show: s => s.unit === 'px' }],
    process: (c, S, info) => { const r = S.unit === 'pct' ? Math.min(c.width, c.height) * S.radius / 100 : S.px * info.scale; const o = I.mk(c.width, c.height), x = o.getContext('2d'); I.round(x, 0, 0, c.width, c.height, r); x.clip(); x.drawImage(c, 0, 0); return o; },
  }));
  let circCx = null;
  MM.tool('circle-crop', root => I.processor(root, {
    suffix: 'circle', out: { fmt: 'png', choices: ['png', 'webp', 'avif'] },
    state: { zoom: 100, ox: 50, oy: 50, size: 512, ring: 0, ringColor: '#fcc005', bgOn: false, bg: '#ffffff', aiBg: false, aiSoft: 35 },
    note: 'Click the preview to center the circle on a face. Want a clean backdrop? Turn on the AI background swap.',
    controls: (cx) => { circCx = cx; return [{ t: 'range', k: 'zoom', l: 'Zoom', min: 100, max: 400, unit: '%' },
      { t: 'range', k: 'ox', l: 'Left ↔ right', min: 0, max: 100, unit: '%' }, { t: 'range', k: 'oy', l: 'Up ↕ down', min: 0, max: 100, unit: '%' },
      { t: 'select', k: 'size', l: 'Output size', num: true, o: [[0, 'Original resolution'], [1024, '1024 px'], [512, '512 px'], [400, '400 px'], [256, '256 px'], [128, '128 px']] },
      { t: 'range', k: 'ring', l: 'Ring border', min: 0, max: 12, unit: '%' }, { t: 'color', k: 'ringColor', l: 'Ring color', show: s => s.ring > 0 },
      { t: 'check', k: 'aiBg', l: '✨ Remove the photo background (AI)' }, { t: 'html', node: el('div', { class: 'mmi-aistat', hidden: true }), show: s => s.aiBg },
      { t: 'range', k: 'aiSoft', l: 'Cut-out edge softness', min: 0, max: 100, show: s => s.aiBg },
      { t: 'check', k: 'bgOn', l: 'Fill behind (for transparent images or the AI cut-out)' }, { t: 'color', k: 'bg', l: 'Fill color', show: s => s.bgOn }]; },
    onStageClick: (fx, fy, cx) => { cx.S.ox = Math.round(fx * 100); cx.S.oy = Math.round(fy * 100); cx.form.pull(); cx.refresh(); },
    process: async (c, S, info) => {
      if (S.aiBg) {
        try { await I.part('ai'); c = await I.ai.cut(c, info.src, { soft: S.aiSoft, clean: true }); }
        catch (e) { console.warn(e); S.aiBg = false; circCx && circCx.form.pull(); h.toast("The AI cut-out couldn't run in this browser (" + (e.message || e) + ').', 'err'); }
      }
      const side = Math.min(c.width, c.height) / (S.zoom / 100);
      const cx0 = clamp(c.width * S.ox / 100, side / 2, c.width - side / 2), cy0 = clamp(c.height * S.oy / 100, side / 2, c.height - side / 2);
      const out = S.size ? S.size * info.scale : side, o = I.mk(out, out), x = o.getContext('2d'), r = out / 2, ring = out * S.ring / 100;
      x.save(); x.beginPath(); x.arc(r, r, r - ring, 0, Math.PI * 2); x.clip();
      if (S.bgOn) { x.fillStyle = S.bg; x.fillRect(0, 0, out, out); }
      x.imageSmoothingQuality = 'high'; x.drawImage(c, cx0 - side / 2, cy0 - side / 2, side, side, 0, 0, out, out); x.restore();
      if (ring) { x.beginPath(); x.arc(r, r, r - ring / 2, 0, Math.PI * 2); x.lineWidth = ring; x.strokeStyle = S.ringColor; x.stroke(); }
      if (info.preview && !info.src._circ) { /* preview */ }
      return o;
    },
  }));

  /* ---------- effects ---------- */
  const fxTool = (id, key, over = {}) => MM.tool(id, root => {
    const F = FX[key];
    I.processor(root, {
      suffix: over.suffix || key, previewMax: 1200,
      state: Object.assign({}, F.s, over.s),
      controls: () => F.p.filter(Boolean),
      process: (c, S, info) => F.run(c, S, info.scale),
      note: over.note,
    });
  });
  fxTool('grayscale-image', 'grayscale', { suffix: 'bw' });
  fxTool('sepia-filter', 'sepia');
  fxTool('invert-image', 'invert', { suffix: 'inverted' });
  fxTool('duotone-generator', 'duotone');
  fxTool('posterize-image', 'posterize', { suffix: 'posterized' });
  fxTool('threshold-image', 'threshold');
  fxTool('emboss-image', 'emboss', { suffix: 'embossed' });
  fxTool('edge-detection', 'edges');
  fxTool('photo-to-sketch', 'sketch');
  fxTool('halftone-generator', 'halftone');
  fxTool('pixel-art-maker', 'pixelate', { suffix: 'pixel-art', s: { block: 10 } });
  fxTool('colorize-image', 'colorize', { suffix: 'colorized' });
  fxTool('vignette-effect', 'vignette');
  fxTool('film-grain', 'grain');
  fxTool('blur-image', 'blur', { suffix: 'blurred' });
  fxTool('sharpen-image', 'sharpen', { suffix: 'sharpened' });
  fxTool('gamma-correction', 'gamma');
  fxTool('hue-shift', 'hue', { suffix: 'hue' });
  fxTool('solarize-image', 'solarize', { suffix: 'solarized' });

  MM.tool('image-effects', root => {
    const keys = Object.keys(FX);
    const S0 = { fx: 'duotone' }; keys.forEach(k => Object.entries(FX[k].s).forEach(([a, v]) => { S0[k + '_' + a] = v; }));
    let formHolder = el('div');
    const ctx = I.processor(root, {
      suffix: S => S.fx, previewMax: 1100, state: S0,
      controls: (cx) => {
        const pick = el('div', { class: 'mmi-seg' });
        const paint = () => { pick.querySelectorAll('.mm-chip').forEach(b => b.classList.toggle('on', b.dataset.v === cx.S.fx)); };
        keys.forEach(k => pick.append(el('button', { class: 'mm-chip', type: 'button', 'data-v': k, onclick: () => { cx.S.fx = k; paint(); build(); cx.refresh(); } }, FX[k].l)));
        const build = () => {
          const F = FX[cx.S.fx], view = {};
          // proxy: per-effect namespaced state
          const P = new Proxy(view, { get: (_, a) => cx.S[cx.S.fx + '_' + a], set: (_, a, v) => { cx.S[cx.S.fx + '_' + a] = v; return true; } });
          formHolder.replaceChildren(I.form(F.p.filter(Boolean), P, () => cx.refresh()));
        };
        paint(); build();
        return el('div', { class: 'mmi-form' }, h.field(keys.length + ' effects', pick), formHolder);
      },
      process: (c, S, info) => { const P = {}; Object.keys(FX[S.fx].s).forEach(a => { P[a] = S[S.fx + '_' + a]; }); return FX[S.fx].run(c, P, info.scale); },
    });
    return () => void ctx;
  });

  MM.tool('image-filters', root => {
    let thumbsBox = el('div', { class: 'mmi-presets' }), thumbSrc = null;
    I.processor(root, {
      suffix: S => S.look, previewMax: 1200,
      state: { look: 'noir', amount: 100, exposure: 0, contrast: 0, saturation: 0, warmth: 0 },
      controls: (cx) => {
        const paint = () => thumbsBox.querySelectorAll('.mmi-preset').forEach(b => b.classList.toggle('on', b.dataset.v === cx.S.look));
        cx.drawThumbs = (src) => {
          if (thumbSrc === src) return; thumbSrc = src; thumbsBox.innerHTML = '';
          const small = I.fit(src.canvas, 150);
          I.LOOKS.forEach(([k, name]) => { const c = I.applyLook(small, k, 1, small.width / src.w); thumbsBox.append(el('button', { class: 'mmi-preset', type: 'button', 'data-v': k, onclick: () => { cx.S.look = k; paint(); cx.refresh(); } }, c, name)); });
          paint();
        };
        return [{ t: 'html', node: h.field('Pick a look', thumbsBox) }, { t: 'range', k: 'amount', l: 'Strength', min: 0, max: 100, unit: '%' },
          { t: 'range', k: 'exposure', l: 'Exposure', min: -100, max: 100 }, { t: 'range', k: 'contrast', l: 'Contrast', min: -100, max: 100 }, { t: 'range', k: 'saturation', l: 'Saturation', min: -100, max: 100 }, { t: 'range', k: 'warmth', l: 'Warmth', min: -100, max: 100 }];
      },
      afterRender: (cx, res, src) => cx.drawThumbs(src),
      process: (c, S, info) => { let o = I.applyLook(c, S.look, S.amount / 100, info.scale); if (S.exposure || S.contrast || S.saturation || S.warmth) o = I.adjust(o, { exposure: S.exposure / 100, contrast: S.contrast / 100, saturation: S.saturation / 100, warmth: S.warmth / 100 }); return o; },
    });
  });

  /* ---------- background removal family ---------- */
  const keySpec = (extra = []) => [
    { t: 'row', items: [{ t: 'color', k: 'key', l: 'Background color' }, { t: 'html', node: null }] },
    { t: 'seg', k: 'mode', l: 'Remove', o: [['flood', 'Only the outside background'], ['global', 'Every matching pixel']] },
    { t: 'range', k: 'tol', l: 'Tolerance', min: 0, max: 60, step: 0.5, unit: '%' },
    { t: 'range', k: 'feather', l: 'Edge feathering', min: 0, max: 40, step: 0.5, unit: '%' },
    { t: 'check', k: 'smooth', l: 'Smooth jagged edges' }, { t: 'check', k: 'despill', l: 'Clean color fringes' },
    { t: 'check', k: 'trim', l: 'Trim empty space around the result' },
    { t: 'check', k: 'bgOn', l: 'Put a new color behind it' }, { t: 'color', k: 'newBg', l: 'New background', show: s => s.bgOn }, ...extra];
  // AI cut-out (tools/image-ai.js) as an optional mode next to the color key
  const isAI = S => S.method === 'ai';
  const notAI = S => S.method !== 'ai';
  const methodSeg = { t: 'seg', k: 'method', l: 'Method', o: [['color', '🎨 Color key'], ['ai', '✨ AI cut-out (photos)']] };
  /** run the AI cut-out; if it can't run here, switch back to the color key and say so */
  const aiOr = async (c, S, info, cx, fallback) => {
    try { return await I.ai.cut(c, info.src, I.ai.opts(S, info.src)); }
    catch (e) {
      console.warn(e);
      if (S.method === 'ai') { S.method = 'color'; cx.form && cx.form.pull(); h.toast("The AI cut-out couldn't run in this browser (" + (e.message || e) + '), so the color key is used instead.', 'err'); }
      return fallback(c);
    }
  };
  const keyTool = (id, st, note) => MM.tool(id, async root => {
    await I.part('ai');
    let cxr = null;
    const ctx = I.processor(root, {
      suffix: 'transparent', out: { fmt: 'png', choices: ['png', 'webp', 'avif'] }, previewMax: 1400,
      note: note,
      state: Object.assign({ method: 'color', key: '#ffffff', mode: 'flood', tol: 12, feather: 8, smooth: true, despill: true, trim: false, bgOn: false, newBg: '#fcc005', auto: true }, I.ai.state, st),
      controls: cx => {
        cxr = cx;
        const sp = keySpec(); sp[0].items[1] = { t: 'html', node: h.btn('🎯 Detect', () => { const s = cx.src(); if (s) { cx.S.key = I.borderColor(s.canvas); cx.form.pull(); cx.refresh(); } }, 'small') };
        const colorOnly = sp.slice(0, 6).map(f => Object.assign({}, f, { show: f.show ? (s => notAI(s) && f.show(s)) : notAI }));
        return [methodSeg, ...I.ai.spec(cx, isAI), ...colorOnly, ...sp.slice(6)];
      },
      onStageClick: (fx, fy, cx) => { if (isAI(cx.S)) return; const s = cx.src(); if (!s) return; const x = Math.floor(fx * s.w), y = Math.floor(fy * s.h); const d = I.ctx(s.canvas).getImageData(clamp(x, 0, s.w - 1), clamp(y, 0, s.h - 1), 1, 1).data; cx.S.key = I.rgb2hex(d[0], d[1], d[2]); cx.form.pull(); cx.refresh(); h.toast('Picked ' + cx.S.key); },
      onAdd: cx => { if (cx.S.auto) setTimeout(() => { const s = cx.src(); if (s) { cx.S.key = I.borderColor(s.canvas); cx.form.pull(); cx.refresh(); } }, 250); },
      process: async (c, S, info) => {
        let o = isAI(S) ? await aiOr(c, S, info, cxr, cc => I.colorKey(cc, S)) : I.colorKey(c, S);
        // while touching up, the preview keeps the full frame so brush strokes line up; trimming happens on download
        if (S.trim && !(isAI(S) && S.aiBrush !== 'off' && info.preview)) o = I.trim(o, 2);
        return S.bgOn ? I.onBg(o, S.newBg) : o;
      },
    });
    I.ai.brush(ctx, isAI);
    return ctx;
  });
  keyTool('remove-background', {}, 'Two ways to cut out: 🎨 Color key for logos, products and drawings on a plain background (the color is detected for you; click the preview to pick another), or ✨ AI cut-out for photos of people, pets and objects on busy backgrounds. Everything runs on your device.');
  keyTool('remove-white-background', { key: '#ffffff', mode: 'global', tol: 6, feather: 10, auto: false }, 'Turns white (or near-white) pixels transparent everywhere, including holes inside letters. Switch to "Only the outside" to keep white inside a picture. For a photo of a person or object, try ✨ AI cut-out.');

  MM.tool('signature-extractor', root => I.processor(root, {
    suffix: 'signature', out: { fmt: 'png', choices: ['png', 'webp', 'avif'] }, previewMax: 1600,
    note: 'Photograph or scan a signature on white paper. The paper disappears and the ink is kept as a transparent PNG you can drop into documents.',
    state: { auto: true, cut: 150, soft: 40, ink: 'black', inkColor: '#1d3fbf', trim: true, boost: 20 },
    controls: () => [{ t: 'check', k: 'auto', l: 'Find the ink automatically' }, { t: 'range', k: 'cut', l: 'Ink cutoff (higher keeps lighter strokes)', min: 30, max: 250, show: s => !s.auto },
      { t: 'range', k: 'soft', l: 'Edge softness', min: 1, max: 100 }, { t: 'range', k: 'boost', l: 'Ink boldness', min: 0, max: 100 },
      { t: 'seg', k: 'ink', l: 'Ink color', o: [['original', 'Original'], ['black', 'Black'], ['blue', 'Blue pen'], ['custom', 'Custom']] }, { t: 'color', k: 'inkColor', l: 'Custom ink', show: s => s.ink === 'custom' },
      { t: 'check', k: 'trim', l: 'Crop tightly around the signature' }],
    process: (c, S) => {
      let o = I.px(c, d => {
        let th = S.auto ? I.otsu(d) : S.cut; if (S.auto) th = Math.min(235, th + 10);
        const soft = S.soft, col = S.ink === 'black' ? [17, 17, 17] : S.ink === 'blue' ? [24, 52, 170] : S.ink === 'custom' ? I.hex2rgb(S.inkColor) : null, bst = 1 + S.boost / 40;
        for (let i = 0; i < d.length; i += 4) {
          const L = lum(d[i], d[i + 1], d[i + 2]); let a = clamp((th - L) / soft + 0.5, 0, 1); a = Math.min(1, a * bst);
          if (col) { d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; } else { const k = Math.min(1, L / Math.max(1, th)); d[i] *= k * 0.6; d[i + 1] *= k * 0.6; d[i + 2] *= k * 0.6; }
          d[i + 3] = d[i + 3] * a;
        }
      });
      return S.trim ? I.trim(o, 6) : o;
    },
  }));

  const chromaKey = (c, S, keyOut = true) => {
    let ch = 1, K = null;
    if (S.screen === 'blue') ch = 2; else if (S.screen === 'custom') { K = I.hex2rgb(S.key); ch = K[1] >= K[2] ? (K[1] >= K[0] ? 1 : 0) : (K[2] >= K[0] ? 2 : 0); }
    const lo = (100 - S.strength) * 1.2, hi = lo + S.soft * 1.5 + 1, sp = S.spill / 100;
    return I.px(c, d => {
      for (let i = 0; i < d.length; i += 4) {
        const v = d[i + ch], others = [d[i], d[i + 1], d[i + 2]].filter((_, k) => k !== ch), m = Math.max(...others);
        const score = v - m; let a = score <= lo ? 1 : score >= hi ? 0 : 1 - (score - lo) / (hi - lo);
        if (K && score < 0) a = 1;
        if (v > m) d[i + ch] = v - (v - m) * sp;
        if (keyOut) d[i + 3] = d[i + 3] * a;
      }
    });
  };
  MM.tool('green-screen-remover', async root => {
    await I.part('ai');
    let cxr = null;
    const ctx = I.processor(root, {
      suffix: 'keyed', out: { fmt: 'png', choices: ['png', 'webp', 'jpeg', 'avif'] }, previewMax: 1400,
      note: 'Chroma-key for green or blue screens. Click the preview to sample the exact screen color. If the screen is uneven or doesn\'t fill the picture, try ✨ AI cut-out.',
      state: Object.assign({ method: 'color', screen: 'green', key: '#00b140', strength: 62, soft: 30, spill: 70, bgType: 'none', bg: '#7a3fd6', aiAlsoKey: true }, I.ai.state),
      controls: cx => { cxr = cx; return [methodSeg, ...I.ai.spec(cx, isAI), { t: 'check', k: 'aiAlsoKey', l: 'Also key out the screen color (helps with hair)', show: isAI },
        { t: 'seg', k: 'screen', l: 'Screen', o: [['green', '🟩 Green'], ['blue', '🟦 Blue'], ['custom', 'Picked color']], show: s => notAI(s) || s.aiAlsoKey }, { t: 'color', k: 'key', l: 'Screen color', show: s => s.screen === 'custom' && (notAI(s) || s.aiAlsoKey) },
        { t: 'range', k: 'strength', l: 'Key strength', min: 1, max: 100, show: s => notAI(s) || s.aiAlsoKey }, { t: 'range', k: 'soft', l: 'Edge softness', min: 1, max: 100, show: notAI }, { t: 'range', k: 'spill', l: 'Spill suppression', min: 0, max: 100, unit: '%' },
        { t: 'seg', k: 'bgType', l: 'New background', o: [['none', 'Transparent'], ['color', 'Color']] }, { t: 'color', k: 'bg', l: 'Background color', show: s => s.bgType === 'color' }]; },
      onStageClick: (fx, fy, cx) => { if (isAI(cx.S) && cx.S.aiBrush !== 'off') return; const s = cx.src(); if (!s) return; const d = I.ctx(s.canvas).getImageData(clamp(Math.floor(fx * s.w), 0, s.w - 1), clamp(Math.floor(fy * s.h), 0, s.h - 1), 1, 1).data; cx.S.key = I.rgb2hex(d[0], d[1], d[2]); cx.S.screen = 'custom'; cx.form.pull(); cx.refresh(); },
      process: async (c, S, info) => {
        let o;
        if (isAI(S)) {
          // AI finds the person/object; the chroma key (optional) refines hair and removes green spill
          const keyed = chromaKey(c, S, S.aiAlsoKey);
          o = await aiOr(keyed, S, info, cxr, () => chromaKey(c, S));
        } else o = chromaKey(c, S);
        return S.bgType === 'color' ? I.onBg(o, S.bg) : o;
      },
    });
    I.ai.brush(ctx, isAI);
    return ctx;
  });

  /* ---------- text on images ---------- */
  MM.tool('meme-generator', root => I.processor(root, {
    suffix: 'meme', multiple: false, out: { fmt: 'jpeg', q: 0.92, choices: ['jpeg', 'png', 'webp', 'avif'] },
    blank: { w: 1000, h: 1000, color: '#ffffff', label: '⬜ No picture? Start with a blank square' },
    state: { top: 'WHEN THE CODE WORKS', bottom: 'ON THE FIRST TRY', size: 10, font: 'Impact', color: '#ffffff', stroke: '#000000', caps: true, sw: 12 },
    controls: () => [{ t: 'area', k: 'top', l: 'Top text', rows: 2 }, { t: 'area', k: 'bottom', l: 'Bottom text', rows: 2 },
      { t: 'range', k: 'size', l: 'Text size', min: 4, max: 20, step: 0.5 }, { t: 'select', k: 'font', l: 'Font', o: I.FONTS },
      { t: 'row', items: [{ t: 'color', k: 'color', l: 'Text' }, { t: 'color', k: 'stroke', l: 'Outline' }] }, { t: 'range', k: 'sw', l: 'Outline thickness', min: 0, max: 30, unit: '%' },
      { t: 'check', k: 'caps', l: 'ALL CAPS' }],
    process: async (c, S) => {
      const o = I.clone(c), x = o.getContext('2d'), w = o.width, hh = o.height;
      await I.loadFont(`900 40px ${I.fontStack(S.font)}`);
      const draw = (t, top) => {
        if (!t.trim()) return; t = S.caps ? t.toUpperCase() : t;
        let size = Math.min(w, hh) * S.size / 100; x.font = `900 ${size}px ${I.fontStack(S.font)}`;
        let lines = I.wrap(x, t, w * 0.92); while (lines.length * size * 1.1 > hh * 0.42 && size > 8) { size *= 0.92; x.font = `900 ${size}px ${I.fontStack(S.font)}`; lines = I.wrap(x, t, w * 0.92); }
        I.text(x, t, { x: w / 2, y: top ? hh * 0.03 : hh * 0.97, valign: top ? 'top' : 'bottom', size, font: S.font, weight: 900, color: S.color, stroke: S.stroke, strokeW: size * S.sw / 100 * 1.2, maxW: w * 0.92, lineH: 1.1 });
      };
      draw(S.top, true); draw(S.bottom, false); return o;
    },
  }));
  MM.tool('add-caption', root => I.processor(root, {
    suffix: 'captioned', out: { fmt: 'png', choices: ['png', 'jpeg', 'webp', 'avif'] },
    state: { text: 'Our class garden, spring 2026', pos: 'below', size: 5, font: 'Fredoka', color: '#1f0341', bg: '#ffffff', align: 'center', pad: 3, weight: 600 },
    controls: () => [{ t: 'area', k: 'text', l: 'Caption', rows: 2 }, { t: 'seg', k: 'pos', l: 'Where', o: [['above', '⬆ Above'], ['below', '⬇ Below'], ['over', 'Over the bottom']] },
      { t: 'seg', k: 'align', l: 'Align', o: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] },
      { t: 'range', k: 'size', l: 'Text size', min: 2, max: 12, step: 0.25 }, { t: 'select', k: 'font', l: 'Font', o: I.FONTS }, { t: 'select', k: 'weight', l: 'Weight', num: true, o: [[400, 'Regular'], [600, 'Semi-bold'], [700, 'Bold']] },
      { t: 'row', items: [{ t: 'color', k: 'color', l: 'Text' }, { t: 'color', k: 'bg', l: 'Bar' }] }, { t: 'range', k: 'pad', l: 'Bar padding', min: 1, max: 10, step: 0.5 }],
    process: async (c, S) => {
      const w = c.width, size = w * S.size / 100, pad = w * S.pad / 100;
      await I.loadFont(`${S.weight} 40px ${I.fontStack(S.font)}`);
      const m = I.mk(10, 10).getContext('2d'); m.font = `${S.weight} ${size}px ${I.fontStack(S.font)}`;
      const lines = I.wrap(m, S.text || ' ', w - pad * 2), bar = lines.length * size * 1.25 + pad * 2;
      const over = S.pos === 'over', o = I.mk(w, c.height + (over ? 0 : bar)), x = o.getContext('2d');
      const iy = S.pos === 'above' ? bar : 0; x.drawImage(c, 0, iy);
      const by = S.pos === 'above' ? 0 : over ? c.height - bar : c.height;
      x.fillStyle = S.bg; if (over) x.globalAlpha = 0.8; x.fillRect(0, by, w, bar); x.globalAlpha = 1;
      const tx = S.align === 'left' ? pad : S.align === 'right' ? w - pad : w / 2;
      I.text(x, lines.join('\n'), { x: tx, y: by + bar / 2, size, font: S.font, weight: S.weight, color: S.color, align: S.align, lineH: 1.25 });
      return o;
    },
  }));
  MM.tool('add-text-to-image', root => I.processor(root, {
    suffix: 'text', out: { fmt: 'png', choices: ['png', 'jpeg', 'webp', 'avif'] },
    blank: { w: 1200, h: 675, color: '#481194', label: '⬜ Or start with a blank card' },
    note: 'Click the preview to move the text there.',
    state: { text: 'Hello, world! ✨', x: 50, y: 50, size: 9, font: 'Fredoka', weight: 700, italic: false, color: '#fcc005', stroke: '#1f0341', sw: 8, align: 'center', rotate: 0, opacity: 100, shadow: true, boxOn: false, box: '#000000', wrap: 90 },
    controls: () => [{ t: 'area', k: 'text', l: 'Text (Enter for a new line)', rows: 3 },
      { t: 'row', items: [{ t: 'select', k: 'font', l: 'Font', o: I.FONTS }, { t: 'select', k: 'weight', l: 'Weight', num: true, o: [[400, 'Regular'], [700, 'Bold'], [900, 'Black']] }] },
      { t: 'range', k: 'size', l: 'Size', min: 1, max: 30, step: 0.25 },
      { t: 'row', items: [{ t: 'color', k: 'color', l: 'Fill' }, { t: 'color', k: 'stroke', l: 'Outline' }] }, { t: 'range', k: 'sw', l: 'Outline width', min: 0, max: 40, unit: '%' },
      { t: 'seg', k: 'align', l: 'Align', o: [['left', 'Left'], ['center', 'Center'], ['right', 'Right']] },
      { t: 'range', k: 'x', l: 'Position across', min: 0, max: 100, unit: '%' }, { t: 'range', k: 'y', l: 'Position down', min: 0, max: 100, unit: '%' },
      { t: 'range', k: 'rotate', l: 'Rotate', min: -180, max: 180, unit: '°' }, { t: 'range', k: 'opacity', l: 'Opacity', min: 5, max: 100, unit: '%' },
      { t: 'range', k: 'wrap', l: 'Wrap width', min: 10, max: 100, unit: '%' },
      { t: 'row', items: [{ t: 'check', k: 'italic', l: 'Italic' }, { t: 'check', k: 'shadow', l: 'Shadow' }, { t: 'check', k: 'boxOn', l: 'Label box' }] }, { t: 'color', k: 'box', l: 'Box color', show: s => s.boxOn }],
    onStageClick: (fx, fy, cx) => { cx.S.x = Math.round(fx * 100); cx.S.y = Math.round(fy * 100); cx.form.pull(); cx.refresh(); },
    process: async (c, S) => {
      const o = I.clone(c), x = o.getContext('2d'), size = Math.min(o.width, o.height) * S.size / 100;
      await I.loadFont(`${S.italic ? 'italic ' : ''}${S.weight} 40px ${I.fontStack(S.font)}`);
      I.text(x, S.text, { x: o.width * S.x / 100, y: o.height * S.y / 100, size, font: S.font, weight: S.weight, italic: S.italic, color: S.color, stroke: S.stroke, strokeW: size * S.sw / 100, align: S.align, rotate: S.rotate, opacity: S.opacity / 100, shadow: S.shadow ? 'rgba(0,0,0,.55)' : null, box: S.boxOn ? S.box : null, maxW: o.width * S.wrap / 100 });
      return o;
    },
  }));
  MM.tool('image-watermark', root => I.processor(root, {
    suffix: 'watermarked', zipName: 'watermarked-images.zip',
    state: { text: '© Mr. Morris 2026', pos: 'br', size: 4, opacity: 55, color: '#ffffff', font: 'Fredoka', weight: 700, shadow: true, margin: 3, angle: -30, gap: 2.5 },
    controls: () => [{ t: 'text', k: 'text', l: 'Watermark text' },
      { t: 'select', k: 'pos', l: 'Placement', o: [['tile', '🔁 Tiled across the whole image'], ['center', 'Center'], ['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left'], ['bc', 'Bottom center'], ['tc', 'Top center']] },
      { t: 'range', k: 'size', l: 'Size', min: 1, max: 20, step: 0.25 }, { t: 'range', k: 'opacity', l: 'Opacity', min: 5, max: 100, unit: '%' },
      { t: 'range', k: 'angle', l: 'Angle', min: -90, max: 90, unit: '°', show: s => s.pos === 'tile' || s.pos === 'center' }, { t: 'range', k: 'gap', l: 'Tile spacing', min: 1, max: 6, step: 0.1, show: s => s.pos === 'tile' },
      { t: 'range', k: 'margin', l: 'Edge margin', min: 0, max: 15, step: 0.5, show: s => s.pos !== 'tile' && s.pos !== 'center' },
      { t: 'row', items: [{ t: 'color', k: 'color', l: 'Color' }, { t: 'select', k: 'font', l: 'Font', o: I.FONTS }] }, { t: 'check', k: 'shadow', l: 'Soft shadow for contrast' }],
    process: async (c, S) => {
      const o = I.clone(c), x = o.getContext('2d'), w = o.width, hh = o.height, size = Math.max(8, Math.min(w, hh) * S.size / 100);
      await I.loadFont(`${S.weight} 40px ${I.fontStack(S.font)}`);
      const base = { size, font: S.font, weight: S.weight, color: S.color, opacity: S.opacity / 100, shadow: S.shadow ? 'rgba(0,0,0,.5)' : null };
      if (S.pos === 'tile') {
        x.font = `${S.weight} ${size}px ${I.fontStack(S.font)}`; const tw = x.measureText(S.text).width, sx = tw + size * S.gap, sy = size * S.gap * 1.3;
        x.save(); x.translate(w / 2, hh / 2); x.rotate(S.angle * Math.PI / 180); const R = Math.hypot(w, hh) / 2 + sx;
        let row = 0; for (let y = -R; y < R; y += sy, row++) for (let xx = -R + (row % 2) * sx / 2; xx < R; xx += sx) I.text(x, S.text, Object.assign({ x: xx, y }, base));
        x.restore(); return o;
      }
      const m = Math.min(w, hh) * S.margin / 100;
      const P = { center: [w / 2, hh / 2, 'center', 'middle'], br: [w - m, hh - m, 'right', 'bottom'], bl: [m, hh - m, 'left', 'bottom'], tr: [w - m, m, 'right', 'top'], tl: [m, m, 'left', 'top'], bc: [w / 2, hh - m, 'center', 'bottom'], tc: [w / 2, m, 'center', 'top'] }[S.pos];
      I.text(x, S.text, Object.assign({ x: P[0], y: P[1], align: P[2], valign: P[3], rotate: S.pos === 'center' ? S.angle : 0 }, base));
      return o;
    },
  }));

  /* ---------- parts ---------- */
  lazy('studio', ['photo-editor', 'screenshot-studio', 'image-crop', 'image-redact', 'image-pixelate', 'image-compare', 'image-viewer', 'browser-mockup', 'macos-window-frame', 'windows-window-frame', 'phone-mockup', 'laptop-mockup']);
  lazy('more', ['image-metadata', 'remove-metadata', 'image-dimensions', 'color-extractor', 'image-palette', 'image-split', 'image-combine', 'contact-sheet', 'screenshot-stitch-vertical', 'screenshot-stitch-horizontal', 'sprite-sheet-generator', 'placeholder-image', 'image-to-base64', 'image-to-ascii', 'favicon-generator', 'text-favicon', 'image-to-ico', 'app-icon-generator', 'image-color-blindness']);
  lazy('gif', ['gif-maker']);
})();
