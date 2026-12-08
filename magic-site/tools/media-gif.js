/* Mr. Morris' Magic Site: Video & Audio, GIF part.
 * A GIF89a encoder (median-cut palette, optional Floyd–Steinberg dithering, LZW) and a GIF decoder with frame compositing. */
(function () {
  'use strict';
  const M = window.MMMedia, I = M.impl;
  const { sl, progress, yieldUI } = M;

  /* ---------------- palette: median cut on a 15-bit histogram ---------------- */
  function medianCut(hist, maxColors) {
    const ids = []; for (let i = 0; i < 32768; i++) if (hist[i]) ids.push(i);
    const R = i => (i >> 10) & 31, G = i => (i >> 5) & 31, B = i => i & 31;
    const mkBox = arr => {
      let r0 = 31, r1 = 0, g0 = 31, g1 = 0, b0 = 31, b1 = 0, n = 0;
      for (const i of arr) { const r = R(i), g = G(i), b = B(i); if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; n += hist[i]; }
      return { arr, n, rr: r1 - r0, gr: g1 - g0, br: b1 - b0 };
    };
    const boxes = [mkBox(ids)];
    while (boxes.length < maxColors) {
      let bi = -1, best = 0;
      boxes.forEach((b, i) => { if (b.arr.length < 2) return; const s = Math.max(b.rr * 1.0, b.gr * 1.2, b.br * 0.8) * Math.sqrt(b.n); if (s > best) { best = s; bi = i; } });
      if (bi < 0) break;
      const b = boxes[bi]; const ch = b.gr * 1.2 >= b.rr && b.gr * 1.2 >= b.br * 0.8 ? G : b.rr >= b.br * 0.8 ? R : B;
      b.arr.sort((x, y) => ch(x) - ch(y));
      let acc = 0, cut = 0; const half = b.n / 2;
      for (; cut < b.arr.length - 1; cut++) { acc += hist[b.arr[cut]]; if (acc >= half) break; }
      cut = Math.max(1, Math.min(b.arr.length - 1, cut + 1));
      boxes.splice(bi, 1, mkBox(b.arr.slice(0, cut)), mkBox(b.arr.slice(cut)));
    }
    const pal = [];
    for (const b of boxes) { let r = 0, g = 0, bl = 0; for (const i of b.arr) { const w = hist[i]; r += (R(i) * 8 + 4) * w; g += (G(i) * 8 + 4) * w; bl += (B(i) * 8 + 4) * w; } pal.push([Math.round(r / b.n), Math.round(g / b.n), Math.round(bl / b.n)]); }
    return pal.length ? pal : [[0, 0, 0]];
  }
  function mapper(pal) {
    const cache = new Int16Array(32768).fill(-1);
    return (r, g, b) => {
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3); let v = cache[key]; if (v >= 0) return v;
      let best = 1e9; const rr = (r & 0xF8) + 4, gg = (g & 0xF8) + 4, bb = (b & 0xF8) + 4;
      for (let i = 0; i < pal.length; i++) { const p = pal[i], d = (p[0] - rr) ** 2 * 3 + (p[1] - gg) ** 2 * 4 + (p[2] - bb) ** 2 * 2; if (d < best) { best = d; v = i; } }
      cache[key] = v; return v;
    };
  }

  /* ---------------- byte writer + LZW ---------------- */
  function Bytes() { let buf = new Uint8Array(1 << 16), n = 0; const ensure = k => { if (n + k > buf.length) { const nb = new Uint8Array(Math.max(buf.length * 2, n + k)); nb.set(buf); buf = nb; } }; return { byte(b) { ensure(1); buf[n++] = b; }, u16(v) { ensure(2); buf[n++] = v & 255; buf[n++] = (v >> 8) & 255; }, bytes(a) { ensure(a.length); buf.set(a, n); n += a.length; }, str(s) { for (const c of s) this.byte(c.charCodeAt(0)); }, out: () => buf.subarray(0, n) }; }
  const stamp = new Int32Array(1 << 20), codes = new Int16Array(1 << 20); let gen = 1;
  function lzw(w, idx, minCode) {
    w.byte(minCode);
    const clear = 1 << minCode, eoi = clear + 1; let size = minCode + 1, next = eoi + 1; gen++;
    let cur = 0, shift = 0; const block = new Uint8Array(255); let bl = 0;
    const flushBlock = () => { if (bl) { w.byte(bl); w.bytes(block.subarray(0, bl)); bl = 0; } };
    const emit = c => { cur |= c << shift; shift += size; while (shift >= 8) { block[bl++] = cur & 255; if (bl === 255) flushBlock(); cur >>>= 8; shift -= 8; } };
    emit(clear);
    let ent = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const k = idx[i], key = (ent << 8) | k;
      if (stamp[key] === gen) { ent = codes[key]; continue; }
      emit(ent);
      if (next === 4096) { emit(clear); next = eoi + 1; size = minCode + 1; gen++; }
      else { if (next >= (1 << size)) size++; stamp[key] = gen; codes[key] = next++; }
      ent = k;
    }
    emit(ent); emit(eoi);
    if (shift > 0) { block[bl++] = cur & 255; if (bl === 255) flushBlock(); }
    flushBlock(); w.byte(0);
  }

  /** frames: ImageData[] (same size). opts: {delay(ms) | delays[], loop: 0 forever, -1 play once, n; colors; dither; onProgress} */
  async function encode(frames, o = {}) {
    const W = frames[0].width, H = frames[0].height, maxC = Math.max(2, Math.min(256, o.colors || 256));
    let trans = false; for (const f of frames) { const d = f.data; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 128) { trans = true; break; } if (trans) break; }
    // shared palette from every frame (sampled)
    const hist = new Uint32Array(32768);
    for (const f of frames) { const d = f.data, step = Math.max(1, Math.floor(d.length / 4 / 60000)) * 4; for (let i = 0; i < d.length; i += step) if (d[i + 3] >= 128) hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++; }
    const pal = medianCut(hist, trans ? maxC - 1 : maxC); const ti = pal.length; if (trans) pal.push([0, 0, 0]);
    let bits = 1; while ((1 << bits) < pal.length) bits++; const tsize = 1 << bits;
    const map = mapper(pal.slice(0, trans ? ti : pal.length));
    const w = Bytes();
    w.str('GIF89a'); w.u16(W); w.u16(H); w.byte(0x80 | 0x70 | (bits - 1)); w.byte(0); w.byte(0);
    for (let i = 0; i < tsize; i++) { const p = pal[i] || [0, 0, 0]; w.byte(p[0]); w.byte(p[1]); w.byte(p[2]); }
    if ((o.loop ?? 0) >= 0) { w.bytes([0x21, 0xFF, 11]); w.str('NETSCAPE2.0'); w.bytes([3, 1]); w.u16(o.loop || 0); w.byte(0); }
    const idx = new Uint8Array(W * H); let e0 = new Float32Array((W + 2) * 3), e1 = new Float32Array((W + 2) * 3);
    let t0 = performance.now();
    for (let fi = 0; fi < frames.length; fi++) {
      const d = frames[fi].data;
      if (o.dither) {
        e0.fill(0); e1.fill(0);
        for (let y = 0; y < H; y++) {
          [e0, e1] = [e1, e0]; e1.fill(0);
          for (let x = 0; x < W; x++) {
            const p = (y * W + x) * 4, q = (x + 1) * 3;
            if (trans && d[p + 3] < 128) { idx[y * W + x] = ti; continue; }
            const r = Math.max(0, Math.min(255, d[p] + e0[q])), g = Math.max(0, Math.min(255, d[p + 1] + e0[q + 1])), b = Math.max(0, Math.min(255, d[p + 2] + e0[q + 2]));
            const k = map(r, g, b); idx[y * W + x] = k; const c = pal[k];
            const er = r - c[0], eg = g - c[1], eb = b - c[2];
            e0[q + 3] += er * 7 / 16; e0[q + 4] += eg * 7 / 16; e0[q + 5] += eb * 7 / 16;
            e1[q - 3] += er * 3 / 16; e1[q - 2] += eg * 3 / 16; e1[q - 1] += eb * 3 / 16;
            e1[q] += er * 5 / 16; e1[q + 1] += eg * 5 / 16; e1[q + 2] += eb * 5 / 16;
            e1[q + 3] += er / 16; e1[q + 4] += eg / 16; e1[q + 5] += eb / 16;
          }
        }
      } else for (let i = 0, p = 0; i < W * H; i++, p += 4) idx[i] = trans && d[p + 3] < 128 ? ti : map(d[p], d[p + 1], d[p + 2]);
      const delay = Math.max(2, Math.round((o.delays ? o.delays[fi] : o.delay || 100) / 10));
      w.bytes([0x21, 0xF9, 4, (trans ? (2 << 2) | 1 : 1 << 2)]); w.u16(delay); w.byte(trans ? ti : 0); w.byte(0);
      w.byte(0x2C); w.u16(0); w.u16(0); w.u16(W); w.u16(H); w.byte(0);
      lzw(w, idx, Math.max(2, bits));
      if (performance.now() - t0 > 40) { o.onProgress && o.onProgress((fi + 1) / frames.length); await yieldUI(); t0 = performance.now(); }
    }
    w.byte(0x3B);
    return new Blob([w.out().slice()], { type: 'image/gif' });
  }

  /* ---------------- decoder ---------------- */
  function lzwDecode(min, data, npix) {
    const out = new Uint8Array(npix), prefix = new Int16Array(4096), suffix = new Uint8Array(4096), stack = new Uint8Array(4097);
    const clear = 1 << min, eoi = clear + 1; let size = min + 1, mask = (1 << size) - 1, avail = clear + 2, old = -1, first = 0;
    for (let i = 0; i < clear; i++) suffix[i] = i;
    let datum = 0, bits = 0, op = 0, pi = 0;
    while (op < npix) {
      while (bits < size) { if (pi >= data.length) return out; datum |= data[pi++] << bits; bits += 8; }
      let code = datum & mask; datum >>>= size; bits -= size;
      if (code === clear) { size = min + 1; mask = (1 << size) - 1; avail = clear + 2; old = -1; continue; }
      if (code === eoi) break;
      if (old === -1) { out[op++] = suffix[code]; old = first = code; continue; }
      const inCode = code; let sp = 0;
      if (code >= avail) { stack[sp++] = first; code = old; }
      while (code > eoi) { stack[sp++] = suffix[code]; code = prefix[code]; }
      first = suffix[code]; stack[sp++] = first;
      if (avail < 4096) { prefix[avail] = old; suffix[avail] = first; avail++; if ((avail & mask) === 0 && avail < 4096) { size++; mask += avail; } }
      old = inCode;
      while (sp > 0 && op < npix) out[op++] = stack[--sp];
    }
    return out;
  }
  function decode(b) {
    const s = String.fromCharCode(...b.subarray(0, 6)); if (s !== 'GIF89a' && s !== 'GIF87a') throw new Error('This isn’t a GIF file.');
    const u16 = p => b[p] | (b[p + 1] << 8);
    const W = u16(6), H = u16(8), pk = b[10]; let p = 13, gct = null, loop = -1;
    if (pk & 0x80) { const n = 2 << (pk & 7); gct = b.subarray(p, p + n * 3); p += n * 3; }
    const frames = []; let gce = { disposal: 0, delay: 0, trans: -1 };
    const canvas = new Uint8ClampedArray(W * H * 4); let prev = null, saved = null;
    const subBlocks = () => { const parts = []; let len = 0; while (p < b.length) { const n = b[p++]; if (!n) break; parts.push(b.subarray(p, p + n)); len += n; p += n; } const out = new Uint8Array(len); let o = 0; for (const x of parts) { out.set(x, o); o += x.length; } return out; };
    while (p < b.length) {
      const t = b[p++];
      if (t === 0x3B) break;
      if (t === 0x21) {
        const label = b[p++];
        if (label === 0xF9) { const q = p + 1; gce = { disposal: (b[q] >> 2) & 7, delay: u16(q + 1) * 10, trans: b[q] & 1 ? b[q + 3] : -1 }; p += 1 + b[p]; subBlocks(); }
        else if (label === 0xFF) { const id = String.fromCharCode(...b.subarray(p + 1, p + 12)); p += 1 + b[p]; const d = subBlocks(); if (/NETSCAPE2\.0|ANIMEXTS1\.0/.test(id) && d[0] === 1) loop = d[1] | (d[2] << 8); }
        else { p += 0; subBlocks(); }
      } else if (t === 0x2C) {
        const x = u16(p), y = u16(p + 2), w = u16(p + 4), hh = u16(p + 6), ipk = b[p + 8]; p += 9;
        let pal = gct; if (ipk & 0x80) { const n = 2 << (ipk & 7); pal = b.subarray(p, p + n * 3); p += n * 3; }
        const min = b[p++]; const data = subBlocks();
        let idx = lzwDecode(min, data, w * hh);
        if (ipk & 0x40) { const di = new Uint8Array(w * hh); let r = 0; for (const [st, sp] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let yy = st; yy < hh; yy += sp) { di.set(idx.subarray(r * w, r * w + w), yy * w); r++; } idx = di; }
        // dispose previous frame
        if (prev) { if (prev.disposal === 2) { for (let yy = prev.y; yy < prev.y + prev.h && yy < H; yy++) canvas.fill(0, (yy * W + prev.x) * 4, (yy * W + Math.min(W, prev.x + prev.w)) * 4); } else if (prev.disposal === 3 && saved) canvas.set(saved); }
        if (gce.disposal === 3) saved = canvas.slice();
        if (pal) for (let yy = 0; yy < hh; yy++) { const cy = y + yy; if (cy >= H) break; for (let xx = 0; xx < w; xx++) { const cx = x + xx; if (cx >= W) break; const k = idx[yy * w + xx]; if (k === gce.trans) continue; const o = (cy * W + cx) * 4; canvas[o] = pal[k * 3]; canvas[o + 1] = pal[k * 3 + 1]; canvas[o + 2] = pal[k * 3 + 2]; canvas[o + 3] = 255; } }
        frames.push({ image: new ImageData(canvas.slice(), W, H), delay: gce.delay || 100, rawDelay: gce.delay, disposal: gce.disposal });
        prev = { x, y, w, h: hh, disposal: gce.disposal }; gce = { disposal: 0, delay: 0, trans: -1 };
        if (frames.length > 2000) break;
      } else break;
    }
    return { width: W, height: H, loop, frames };
  }
  M.gif = { encode, decode };

  /* ================= GIF frame extractor ================= */
  I['gif-frames'] = (root, h) => {
    let gif = null, file = null;
    const type = h.select([['image/png', 'PNG (keeps transparency)'], ['image/jpeg', 'JPEG'], ['image/webp', 'WebP']], 'image/png');
    const bg = h.color('#ffffff'); const every = h.num({ value: 1, min: 1, max: 100, style: 'max-width:90px' });
    const sheetCols = h.num({ value: 8, min: 1, max: 50, style: 'max-width:90px' });
    const info = h.stats(); const grid = h.el('div', { class: 'mm-thumbs' }); const prog = progress(h);
    const canvasOf = (f, solid) => { const { c, ctx } = h.canvas(gif.width, gif.height); if (solid) { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, c.width, c.height); const t = h.canvas(gif.width, gif.height); t.ctx.putImageData(f.image, 0, 0); ctx.drawImage(t.c, 0, 0); } else ctx.putImageData(f.image, 0, 0); return c; };
    const ext = () => type.value.split('/')[1].replace('jpeg', 'jpg');
    const fname = i => `${h.baseName(file.name)}-frame-${String(i + 1).padStart(3, '0')}.${ext()}`;
    const picked = () => gif.frames.map((f, i) => [f, i]).filter(([, i]) => i % Math.max(1, +every.value || 1) === 0);
    const show = () => {
      grid.innerHTML = '';
      picked().slice(0, 400).forEach(([f, i]) => { const c = canvasOf(f, false); grid.append(h.el('div', { class: 'mm-thumb', style: 'background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/14px 14px' }, c, h.el('div', null, `#${i + 1} · ${f.delay} ms`), h.btn('Save', async () => h.download(await h.toBlob(canvasOf(f, type.value === 'image/jpeg'), type.value, 0.92), fname(i)), 'small'))); });
    };
    const zip = h.btn('⬇️ Download frames (ZIP)', () => h.busy(zip, async () => {
      const out = []; const list = picked();
      for (let k = 0; k < list.length; k++) { const [f, i] = list[k]; prog.set(k / list.length, `Saving frame ${k + 1} of ${list.length}`); out.push({ name: fname(i), data: await h.toBlob(canvasOf(f, type.value === 'image/jpeg'), type.value, 0.92) }); if (k % 10 === 9) await yieldUI(); }
      prog.done(); await h.saveAll(out, h.baseName(file.name) + '-frames.zip');
    }), 'primary');
    const sheet = h.btn('🧩 Download sprite sheet', () => h.busy(sheet, async () => {
      const list = picked(), C = Math.max(1, Math.min(+sheetCols.value || 8, list.length)), R = Math.ceil(list.length / C);
      const { c, ctx } = h.canvas(C * gif.width, R * gif.height);
      if (type.value === 'image/jpeg') { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, c.width, c.height); }
      list.forEach(([f], k) => ctx.drawImage(canvasOf(f, false), (k % C) * gif.width, Math.floor(k / C) * gif.height));
      h.download(await h.toBlob(c, type.value, 0.92), h.baseName(file.name) + '-spritesheet.' + ext());
    }));
    every.onchange = show;
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' }, h.card(info),
      h.card(h.row(h.field('Image type', type), h.field('Background for JPEG', bg), h.field('Keep every Nth frame', every), h.field('Sprite sheet columns', sheetCols)), h.el('div', { style: 'height:10px' }), h.row(zip, sheet), h.el('div', { style: 'height:8px' }), prog), grid);
    root.append(h.drop({ accept: 'image/gif', label: 'Drop an animated GIF', onFiles: ([f]) => h.busy(null, async () => {
      file = f; gif = decode(await h.readBytes(f));
      if (!gif.frames.length) throw new Error('No frames found in that GIF.');
      const total = gif.frames.reduce((a, x) => a + x.delay, 0);
      info.set([['Frames', gif.frames.length], ['Size', gif.width + ' × ' + gif.height], ['Length', (total / 1000).toFixed(2) + ' s'], ['Loops', gif.loop < 0 ? 'Plays once' : gif.loop === 0 ? 'Forever' : gif.loop + '×'], ['File', h.fmtBytes(f.size)]]);
      work.hidden = false; show();
      if (gif.frames.length > 400) h.toast('Showing the first 400 frames; the ZIP includes them all');
    }) }), work, h.note('🧩 Each frame is rebuilt the way a browser shows it (handling transparency and frame disposal), using a GIF decoder written for this site.'));
  };

  /* ================= images to GIF ================= */
  I['gif-maker-media'] = (root, h) => {
    const items = []; let outUrl = null, anim = 0;
    const list = h.el('div', { class: 'mm-thumbs' });
    const delay = sl(h, 'Time per frame', 20, 3000, 500, 10, ' ms');
    const width = h.num({ value: 480, min: 16, max: 1600, step: 2 }), height = h.num({ value: 0, min: 0, max: 1600, step: 2, placeholder: 'auto' });
    const fit = h.select([['contain', 'Fit inside (keep whole picture)'], ['cover', 'Fill (crop edges)'], ['stretch', 'Stretch']], 'contain');
    const bg = h.color('#ffffff'), trans = h.check('Transparent background', false);
    const colors = h.select([['256', '256 colors'], ['128', '128 colors'], ['64', '64 colors'], ['32', '32 colors']], '256');
    const dither = h.check('Dithering', true), loop = h.check('Loop forever', true), boom = h.check('Boomerang (play forward then back)', false);
    const preview = h.el('canvas', { class: 'mm-preview', style: 'max-height:360px' }); const prog = progress(h); const result = h.el('div');
    const size = () => { const first = items[0]; const W = Math.max(16, +width.value || 480); let H = +height.value; if (!H) H = first ? Math.round(W * first.img.naturalHeight / first.img.naturalWidth) : W; return [W, H]; };
    const compose = (img, W, H) => {
      const { c, ctx } = h.canvas(W, H); if (!trans.input.checked) { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, W, H); }
      const iw = img.naturalWidth, ih = img.naturalHeight;
      if (fit.value === 'stretch') ctx.drawImage(img, 0, 0, W, H);
      else { const k = (fit.value === 'contain' ? Math.min : Math.max)(W / iw, H / ih); const dw = iw * k, dh = ih * k; ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh); }
      return ctx.getImageData(0, 0, W, H);
    };
    const order = () => { const f = items.map(i => i); return boom.input.checked && f.length > 2 ? [...f, ...f.slice(1, -1).reverse()] : f; };
    const runPreview = () => {
      cancelAnimationFrame(anim); if (!items.length) return;
      const [W, H] = size(); preview.width = W; preview.height = H; const g = preview.getContext('2d');
      const frames = order().map(it => compose(it.img, W, H)); let i = 0, last = 0;
      const tick = t => { if (t - last >= delay.value) { g.putImageData(frames[i % frames.length], 0, 0); i++; last = t; } anim = requestAnimationFrame(tick); };
      anim = requestAnimationFrame(tick);
    };
    const redraw = () => {
      list.innerHTML = '';
      items.forEach((it, i) => list.append(h.el('div', { class: 'mm-thumb' }, h.el('img', { src: it.url, alt: it.name }), h.el('div', { style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis' }, (i + 1) + '. ' + it.name),
        h.el('div', { style: 'display:flex;gap:4px;justify-content:center' },
          h.btn('←', () => { if (i) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; redraw(); } }, 'small'),
          h.btn('→', () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; redraw(); } }, 'small'),
          h.btn('✕', () => { URL.revokeObjectURL(it.url); items.splice(i, 1); redraw(); }, 'small danger')))));
      work.hidden = !items.length; runPreview();
    };
    const opts = h.card(h.el('h3', { class: 'mm-h3' }, '⚙️ Settings'), delay, h.row(h.field('Width (px)', width), h.field('Height (px, 0 = auto)', height), h.field('Fit', fit)),
      h.row(h.field('Background', bg), trans, h.field('Colors', colors)), h.row(dither, loop, boom));
    opts.addEventListener('change', runPreview);
    const go = h.btn('🎞️ Make GIF', () => h.busy(go, async () => {
      if (!items.length) throw new Error('Add some images first.');
      const [W, H] = size(); const frames = order().map(it => compose(it.img, W, H));
      const blob = await encode(frames, { delay: delay.value, loop: loop.input.checked ? 0 : -1, colors: +colors.value, dither: dither.input.checked, onProgress: f => prog.set(f, `Encoding… ${Math.round(f * 100)}%`) });
      prog.done(); if (outUrl) URL.revokeObjectURL(outUrl); outUrl = URL.createObjectURL(blob); result.innerHTML = '';
      result.append(h.card(h.el('h3', { class: 'mm-h3' }, '✅ Your GIF'), h.stats([['Size', h.fmtBytes(blob.size)], ['Frames', frames.length], ['Dimensions', W + '×' + H]]), h.el('div', { style: 'height:10px' }),
        h.el('img', { src: outUrl, class: 'mm-preview', alt: 'Animated GIF' }), h.el('div', { style: 'height:10px' }), h.row(h.btn('⬇️ Download animation.gif', () => h.download(blob, 'animation.gif'), 'primary'))));
    }), 'primary');
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' }, h.card(h.el('h3', { class: 'mm-h3' }, '🖼️ Frames (in order)'), list), opts,
      h.card(h.el('h3', { class: 'mm-h3' }, '👀 Live preview'), preview, h.el('div', { style: 'height:10px' }), go, h.el('div', { style: 'height:8px' }), prog), result);
    root.append(h.drop({ accept: 'image/*', multiple: true, label: 'Drop images (they become the frames)', onFiles: files => h.busy(null, async () => {
      for (const f of files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))) { try { const url = URL.createObjectURL(f); const img = await h.loadImage(url); items.push({ name: f.name, url, img }); } catch { h.toast('Skipped ' + f.name + ' (not an image this browser can read)', 'err'); } }
      redraw();
    }) }), work, h.note('🪄 Files are added in name order (frame1, frame2, …). Use the arrows to reorder.'));
    return () => { cancelAnimationFrame(anim); items.forEach(i => URL.revokeObjectURL(i.url)); if (outUrl) URL.revokeObjectURL(outUrl); };
  };
})();
