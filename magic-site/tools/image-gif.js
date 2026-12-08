/* Image tools, GIF part: a compact GIF89a encoder (median-cut palette, optional Floyd–Steinberg dithering,
 * LZW) and decoder, plus the GIF Maker and GIF-to-PNG tools. Written for this site; no outside code. */
(function () {
  'use strict';
  const I = window.MMIMG, h = I.h, el = h.el, clamp = I.clamp;

  /* ---------------- palette ---------------- */
  const medianCut = (d, n, skipAlpha) => {
    const step = Math.max(1, Math.floor(d.length / 4 / 60000)), px = [];
    for (let i = 0; i < d.length; i += 4 * step) { if (skipAlpha && d[i + 3] < 128) continue; px.push([d[i], d[i + 1], d[i + 2]]); }
    if (!px.length) return [[0, 0, 0]];
    let boxes = [px];
    const rng = b => { const mn = [255, 255, 255], mx = [0, 0, 0]; for (const p of b) for (let k = 0; k < 3; k++) { if (p[k] < mn[k]) mn[k] = p[k]; if (p[k] > mx[k]) mx[k] = p[k]; } return [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]]; };
    while (boxes.length < n) {
      let bi = -1, best = -1, ch = 0;
      for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; if (b.length < 2) continue; const r = rng(b), c = r[0] >= r[1] && r[0] >= r[2] ? 0 : r[1] >= r[2] ? 1 : 2, s = r[c] * Math.sqrt(b.length); if (r[c] > 0 && s > best) { best = s; bi = i; ch = c; } }
      if (bi < 0) break;
      const b = boxes[bi].sort((p, q) => p[ch] - q[ch]), m = b.length >> 1; boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
    }
    return boxes.map(b => { let r = 0, g = 0, bb = 0; for (const p of b) { r += p[0]; g += p[1]; bb += p[2]; } return [Math.round(r / b.length), Math.round(g / b.length), Math.round(bb / b.length)]; });
  };
  /** RGBA → palette indices. returns {pal:[[r,g,b]...], idx:Uint8Array, trans:-1|index} */
  const indexFrame = (d, w, hh, o) => {
    let hasT = false; if (o.transparent) for (let i = 3; i < d.length; i += 4) if (d[i] < 128) { hasT = true; break; }
    const maxC = clamp(o.colors || 256, 2, 256) - (hasT ? 1 : 0);
    const pal = o.palette || medianCut(d, maxC, hasT);
    const P = pal.length, pr = pal.map(p => p[0]), pg = pal.map(p => p[1]), pb = pal.map(p => p[2]);
    const cache = new Int16Array(32768).fill(-1);
    const near = (r, g, b) => {
      const key = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3); let c = cache[key]; if (c >= 0) return c;
      let bd = 1e9; for (let i = 0; i < P; i++) { const dr = pr[i] - r, dg = pg[i] - g, db = pb[i] - b, dd = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (dd < bd) { bd = dd; c = i; } }
      cache[key] = c; return c;
    };
    const n = w * hh, idx = new Uint8Array(n), trans = hasT ? P : -1;
    if (o.dither) {
      const f = new Float32Array(n * 3); for (let i = 0, j = 0; i < n; i++, j += 4) { f[i * 3] = d[j]; f[i * 3 + 1] = d[j + 1]; f[i * 3 + 2] = d[j + 2]; }
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (hasT && d[i * 4 + 3] < 128) { idx[i] = trans; continue; }
        const r = clamp(f[i * 3], 0, 255) | 0, g = clamp(f[i * 3 + 1], 0, 255) | 0, b = clamp(f[i * 3 + 2], 0, 255) | 0, c = near(r, g, b); idx[i] = c;
        const er = (f[i * 3] - pr[c]) * 0.85, eg = (f[i * 3 + 1] - pg[c]) * 0.85, eb = (f[i * 3 + 2] - pb[c]) * 0.85;
        const sp = (xx, yy, k) => { if (xx < 0 || xx >= w || yy >= hh) return; const q = (yy * w + xx) * 3; f[q] += er * k; f[q + 1] += eg * k; f[q + 2] += eb * k; };
        sp(x + 1, y, 7 / 16); sp(x - 1, y + 1, 3 / 16); sp(x, y + 1, 5 / 16); sp(x + 1, y + 1, 1 / 16);
      }
    } else for (let i = 0, j = 0; i < n; i++, j += 4) idx[i] = hasT && d[j + 3] < 128 ? trans : near(d[j], d[j + 1], d[j + 2]);
    const full = pal.slice(); if (hasT) full.push([0, 0, 0]);
    return { pal: full, idx, trans };
  };

  /* ---------------- LZW + byte writer ---------------- */
  class W { constructor() { this.buf = new Uint8Array(1 << 16); this.n = 0; } byte(b) { if (this.n >= this.buf.length) { const nb = new Uint8Array(this.buf.length * 2); nb.set(this.buf); this.buf = nb; } this.buf[this.n++] = b; } u16(v) { this.byte(v & 255); this.byte(v >> 8 & 255); } str(s) { for (const c of s) this.byte(c.charCodeAt(0)); } bytes(a) { for (const b of a) this.byte(b); } out() { return this.buf.subarray(0, this.n); } }
  const lzw = (wr, idx, minCode) => {
    wr.byte(minCode);
    const clear = 1 << minCode, eoi = clear + 1;
    let size = minCode + 1, next = eoi + 1, dict = new Map(), cur = 0, bits = 0;
    const block = []; const flushBlock = () => { if (block.length) { wr.byte(block.length); wr.bytes(block); block.length = 0; } };
    const emit = c => { cur |= c << bits; bits += size; while (bits >= 8) { block.push(cur & 255); cur >>>= 8; bits -= 8; if (block.length === 255) flushBlock(); } };
    emit(clear);
    let prefix = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const k = idx[i], key = prefix << 8 | k, v = dict.get(key);
      if (v !== undefined) { prefix = v; continue; }
      emit(prefix);
      if (next === 4096) { emit(clear); next = eoi + 1; size = minCode + 1; dict = new Map(); }
      else { if (next >= (1 << size)) size++; dict.set(key, next++); }
      prefix = k;
    }
    emit(prefix); emit(eoi);
    if (bits > 0) { block.push(cur & 255); if (block.length === 255) flushBlock(); }
    flushBlock(); wr.byte(0);
  };
  /** frames: [{canvas, delay(ms)}]; o: {loop:0 forever / n / -1 none, colors, dither, transparent} */
  I.gifEncode = async (frames, o = {}, onProgress) => {
    const w = frames[0].canvas.width, hh = frames[0].canvas.height, wr = new W();
    wr.str('GIF89a'); wr.u16(w); wr.u16(hh); wr.byte(0); wr.byte(0); wr.byte(0);
    const loop = o.loop ?? 0;
    if (frames.length > 1 && loop >= 0) { wr.byte(0x21); wr.byte(0xFF); wr.byte(11); wr.str('NETSCAPE2.0'); wr.byte(3); wr.byte(1); wr.u16(loop); wr.byte(0); }
    const opt = { colors: o.colors || 256, dither: o.dither !== false, transparent: o.transparent !== false };
    let shared = null;
    if (o.sharedPalette && frames.length > 1) { // one palette from a mix of frames keeps colors from flickering
      const sample = I.mk(w, hh * Math.min(frames.length, 6)), sx = sample.getContext('2d'); frames.slice(0, 6).forEach((f, i) => sx.drawImage(f.canvas, 0, i * hh));
      const sd = I.getData(I.fit(sample, 600)).data; shared = medianCut(sd, opt.colors - 1, true);
    }
    for (let fi = 0; fi < frames.length; fi++) {
      const f = frames[fi], c = f.canvas.width === w && f.canvas.height === hh ? f.canvas : I.resize(f.canvas, w, hh);
      const r = indexFrame(I.getData(c).data, w, hh, Object.assign({}, opt, { palette: shared }));
      const bitsN = Math.max(1, Math.ceil(Math.log2(r.pal.length))), tsize = 1 << bitsN;
      wr.byte(0x21); wr.byte(0xF9); wr.byte(4); wr.byte(((r.trans >= 0 ? 2 : 1) << 2) | (r.trans >= 0 ? 1 : 0)); wr.u16(Math.round((f.delay ?? 100) / 10)); wr.byte(Math.max(0, r.trans)); wr.byte(0);
      wr.byte(0x2C); wr.u16(0); wr.u16(0); wr.u16(w); wr.u16(hh); wr.byte(0x80 | (bitsN - 1));
      for (let i = 0; i < tsize; i++) { const p = r.pal[i] || [0, 0, 0]; wr.byte(p[0]); wr.byte(p[1]); wr.byte(p[2]); }
      lzw(wr, r.idx, Math.max(2, bitsN));
      onProgress && onProgress(fi + 1, frames.length);
      await new Promise(res => setTimeout(res, 0));
    }
    wr.byte(0x3B);
    return new Blob([wr.out().slice()], { type: 'image/gif' });
  };

  /* ---------------- decoder ---------------- */
  const lzwDecode = (minCode, data, count) => {
    const out = new Uint8Array(count), clear = 1 << minCode, eoi = clear + 1;
    const prefix = new Int16Array(4096), suffix = new Uint8Array(4096), stack = new Uint8Array(4097);
    for (let i = 0; i < clear; i++) { prefix[i] = -1; suffix[i] = i; }
    let size = minCode + 1, mask = (1 << size) - 1, next = eoi + 1, old = -1, first = 0, datum = 0, bits = 0, pos = 0, op = 0;
    while (op < count) {
      while (bits < size) { if (pos >= data.length) return out; datum |= data[pos++] << bits; bits += 8; }
      let code = datum & mask; datum >>>= size; bits -= size;
      if (code === clear) { size = minCode + 1; mask = (1 << size) - 1; next = eoi + 1; old = -1; continue; }
      if (code === eoi) break;
      if (old === -1) { out[op++] = suffix[code]; old = code; first = code; continue; }
      const inCode = code; let sp = 0;
      if (code >= next) { stack[sp++] = first; code = old; }
      while (code >= clear) { stack[sp++] = suffix[code]; code = prefix[code]; }
      first = suffix[code]; stack[sp++] = first;
      if (next < 4096) { prefix[next] = old; suffix[next] = first; next++; if ((next & mask) === 0 && next < 4096) { size++; mask += next; } }
      old = inCode;
      while (sp > 0 && op < count) out[op++] = stack[--sp];
    }
    return out;
  };
  /** → {w,h,frames:[{canvas,delay}], loop} */
  I.gifDecode = (u) => {
    if (String.fromCharCode(u[0], u[1], u[2]) !== 'GIF') throw new Error('Not a GIF file');
    const w = u[6] | u[7] << 8, hh = u[8] | u[9] << 8, pk = u[10]; let p = 13, gct = null;
    const readCT = n => { const t = []; for (let i = 0; i < n; i++) t.push([u[p + i * 3], u[p + i * 3 + 1], u[p + i * 3 + 2]]); p += n * 3; return t; };
    if (pk & 0x80) gct = readCT(1 << ((pk & 7) + 1));
    const screen = new Uint8ClampedArray(w * hh * 4), frames = []; let gce = { disp: 0, delay: 100, trans: -1 }, loop = 0;
    const subBlocks = () => { const parts = []; let len = 0; while (p < u.length) { const n = u[p++]; if (!n) break; parts.push(u.subarray(p, p + n)); len += n; p += n; } const o = new Uint8Array(len); let i = 0; for (const q of parts) { o.set(q, i); i += q.length; } return o; };
    while (p < u.length) {
      const b = u[p++];
      if (b === 0x3B) break;
      if (b === 0x21) {
        const label = u[p++];
        if (label === 0xF9) { const d = subBlocks(); gce = { disp: (d[0] >> 2) & 7, delay: ((d[1] | d[2] << 8) * 10) || 100, trans: d[0] & 1 ? d[3] : -1 }; }
        else if (label === 0xFF) { const d = subBlocks(); const s = String.fromCharCode(...d.subarray(0, 11)); if (s === 'NETSCAPE2.0') { loop = d[12] | d[13] << 8; } }
        else subBlocks();
      } else if (b === 0x2C) {
        const fx = u[p] | u[p + 1] << 8, fy = u[p + 2] | u[p + 3] << 8, fw = u[p + 4] | u[p + 5] << 8, fh = u[p + 6] | u[p + 7] << 8, fp = u[p + 8]; p += 9;
        const ct = fp & 0x80 ? readCT(1 << ((fp & 7) + 1)) : gct, inter = fp & 0x40, minCode = u[p++];
        const idx = lzwDecode(minCode, subBlocks(), fw * fh);
        const before = gce.disp === 3 ? screen.slice() : null;
        const rowOf = r => { if (!inter) return r; const passes = [[0, 8], [4, 8], [2, 4], [1, 2]]; let n = r; for (const [s, st] of passes) { const cnt = Math.ceil((fh - s) / st); if (n < cnt) return s + n * st; n -= cnt; } return r; };
        for (let r = 0; r < fh; r++) { const yy = fy + rowOf(r); if (yy >= hh) continue; for (let c = 0; c < fw; c++) { const xx = fx + c; if (xx >= w) continue; const k = idx[r * fw + c]; if (k === gce.trans || !ct || !ct[k]) continue; const o = (yy * w + xx) * 4; screen[o] = ct[k][0]; screen[o + 1] = ct[k][1]; screen[o + 2] = ct[k][2]; screen[o + 3] = 255; } }
        const c = I.mk(w, hh); c.getContext('2d').putImageData(new ImageData(screen.slice(), w, hh), 0, 0); frames.push({ canvas: c, delay: gce.delay });
        if (gce.disp === 2) for (let r = fy; r < Math.min(hh, fy + fh); r++) screen.fill(0, (r * w + fx) * 4, (r * w + Math.min(w, fx + fw)) * 4);
        else if (gce.disp === 3 && before) screen.set(before);
        gce = { disp: 0, delay: 100, trans: -1 };
      } else break;
    }
    if (!frames.length) throw new Error('No frames found in this GIF');
    return { w, h: hh, frames, loop };
  };

  /* ---------------- GIF → PNG ---------------- */
  I.def('gif-to-png', root => {
    const S = { mode: 'first' };
    const res = el('div', { class: 'mmi-col' });
    const form = I.form([{ t: 'seg', k: 'mode', l: 'For animated GIFs, save', o: [['first', 'First frame'], ['all', 'Every frame (ZIP)'], ['strip', 'All frames in one strip']] }], S);
    const run = async fs => {
      res.innerHTML = ''; const out = [];
      for (const f of fs) {
        try {
          const g = I.gifDecode(new Uint8Array(await f.arrayBuffer())), base = h.baseName(f.name);
          if (S.mode === 'first' || g.frames.length === 1) out.push({ name: base + '.png', data: await h.toBlob(g.frames[0].canvas) });
          else if (S.mode === 'all') for (let i = 0; i < g.frames.length; i++) out.push({ name: `${base}/${base}-${String(i + 1).padStart(3, '0')}.png`, data: await h.toBlob(g.frames[i].canvas) });
          else { const c = I.mk(g.w * g.frames.length, g.h), x = c.getContext('2d'); g.frames.forEach((fr, i) => x.drawImage(fr.canvas, i * g.w, 0)); out.push({ name: base + '-strip.png', data: await h.toBlob(c) }); }
          res.append(el('div', { class: 'mmi-li' }, I.fit(g.frames[0].canvas, 80), el('span', null, `${f.name}: ${g.w}×${g.h}, ${g.frames.length} frame${g.frames.length > 1 ? 's' : ''}`)));
        } catch (e) {
          try { const s = await I.load(f); out.push({ name: h.baseName(f.name) + '.png', data: await h.toBlob(s.canvas) }); res.append(el('div', { class: 'mmi-li' }, el('span', null, f.name + ': converted (first frame)'))); }
          catch { h.toast(f.name + ': ' + e.message, 'err'); }
        }
      }
      if (out.length) { await h.saveAll(out, 'gif-to-png.zip'); h.toast('Saved ' + out.length + ' PNG' + (out.length > 1 ? 's' : '') + ' ✨'); }
    };
    root.append(h.card(form), h.drop({ accept: 'image/gif,.gif', multiple: true, label: 'Drop GIF images (one or many)', onFiles: fs => h.busy(null, () => run(fs)) }), res);
  });

  /* ---------------- GIF Maker ---------------- */
  I.def('gif-maker', root => {
    let frames = [], timer = null, pi = 0, lastBlob = null;
    const S = { width: 480, fit: 'contain', bg: '#ffffff', delay: 300, loop: 0, colors: 256, dither: true, transparent: false, boomerang: false, reverse: false, shared: true };
    const list = el('div', { class: 'mmi-list' });
    const prev = I.mk(10, 10), stage = el('div', { class: 'mmi-stage' }, prev), info = el('div', { class: 'mmi-info mm-muted' });
    const outBox = el('div', { class: 'mmi-col' });
    const dims = () => { const f = frames[0]; if (!f) return [1, 1]; const w = Math.round(S.width) || f.canvas.width; return [w, Math.max(1, Math.round(w * f.canvas.height / f.canvas.width))]; };
    const place = (src, w, hh) => {
      const c = I.mk(w, hh), x = c.getContext('2d');
      if (!S.transparent) { x.fillStyle = S.bg; x.fillRect(0, 0, w, hh); }
      x.imageSmoothingQuality = 'high';
      if (S.fit === 'stretch') x.drawImage(I.resize(src, w, hh), 0, 0);
      else { const k = S.fit === 'cover' ? Math.max(w / src.width, hh / src.height) : Math.min(w / src.width, hh / src.height), fw = src.width * k, fh = src.height * k; x.drawImage(I.resize(src, fw, fh), (w - fw) / 2, (hh - fh) / 2); }
      return c;
    };
    const sequence = () => { let s = frames.slice(); if (S.reverse) s.reverse(); if (S.boomerang && s.length > 2) s = s.concat(s.slice(1, -1).reverse()); return s; };
    const play = () => {
      clearTimeout(timer); if (!frames.length) { work.hidden = true; return; } work.hidden = false;
      const [w, hh] = dims(), seq = sequence(), pw = Math.min(w, 640), ph = Math.round(pw * hh / w);
      const cache = seq.map(f => place(f.canvas, pw, ph));
      prev.width = pw; prev.height = ph; pi = 0;
      const total = seq.reduce((a, f) => a + (f.delay || S.delay), 0);
      info.replaceChildren(el('span', null, '🎞️ ', el('b', null, seq.length), ' frames'), el('span', null, '📐 ', el('b', null, `${w}×${hh}`)), el('span', null, '⏱ ', el('b', null, (total / 1000).toFixed(2) + ' s')));
      const tick = () => { const x = prev.getContext('2d'); x.clearRect(0, 0, pw, ph); x.drawImage(cache[pi], 0, 0); const d = seq[pi].delay || S.delay; pi = (pi + 1) % cache.length; timer = setTimeout(tick, d); };
      tick();
    };
    const paintList = () => {
      list.innerHTML = '';
      frames.forEach((f, i) => {
        const dl = h.num({ value: f.delay || '', placeholder: 'default', min: 10, step: 10, style: 'width:86px;padding:4px 6px', title: 'Delay for this frame (ms)' });
        dl.oninput = () => { f.delay = +dl.value || 0; playD(); };
        list.append(el('div', { class: 'mmi-li' }, I.fit(f.canvas, 80), el('span', null, `${i + 1}. ${f.name}`), dl,
          h.btn('▲', () => { if (i) { [frames[i - 1], frames[i]] = [frames[i], frames[i - 1]]; paintList(); playD(); } }, 'small'),
          h.btn('⧉', () => { frames.splice(i + 1, 0, Object.assign({}, f)); paintList(); playD(); }, 'small'),
          h.btn('✕', () => { frames.splice(i, 1); paintList(); playD(); }, 'small')));
      });
      if (frames.length > 1) list.append(el('div', { class: 'mmi-btns' }, h.btn('A→Z by name', () => { frames.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); paintList(); playD(); }, 'small'), h.btn('Clear all', () => { frames = []; paintList(); playD(); }, 'small')));
    };
    const playD = h.debounce(play, 120);
    const form = I.form([
      { t: 'range', k: 'delay', l: 'Frame delay', min: 20, max: 2000, step: 10, fmt: v => v + ' ms (' + (1000 / v).toFixed(1) + ' fps)' },
      { t: 'select', k: 'width', l: 'Width', num: true, o: [[0, 'Same as first image'], [1080, '1080 px'], [800, '800 px'], [640, '640 px'], [480, '480 px'], [320, '320 px'], [240, '240 px'], [160, '160 px']] },
      { t: 'seg', k: 'fit', l: 'Different-shaped frames', o: [['contain', 'Fit'], ['cover', 'Fill & crop'], ['stretch', 'Stretch']] },
      { t: 'check', k: 'transparent', l: 'Keep transparency' }, { t: 'color', k: 'bg', l: 'Background', show: s => !s.transparent },
      { t: 'select', k: 'loop', l: 'Repeat', num: true, o: [[0, 'Loop forever'], [-1, 'Play once'], [2, '3 times'], [4, '5 times']] },
      { t: 'row', items: [{ t: 'check', k: 'boomerang', l: '🔁 Boomerang' }, { t: 'check', k: 'reverse', l: 'Reverse' }] },
      { t: 'select', k: 'colors', l: 'Colors', num: true, o: [[256, '256 (best)'], [128, '128'], [64, '64 (smaller)'], [32, '32'], [16, '16 (retro)']] },
      { t: 'check', k: 'dither', l: 'Dithering (smoother gradients)' }, { t: 'check', k: 'shared', l: 'One shared palette (less flicker)' },
    ], S, () => playD());
    const make = h.btn('✨ Make GIF', () => h.busy(make, async () => {
      if (!frames.length) throw new Error('Add some frames first');
      const [w, hh] = dims(); if (w * hh * frames.length > 120e6) throw new Error('That is a very big GIF; choose a smaller width or fewer frames.');
      const seq = sequence().map(f => ({ canvas: place(f.canvas, w, hh), delay: f.delay || S.delay }));
      const blob = await I.gifEncode(seq, { loop: S.loop, colors: S.colors, dither: S.dither, transparent: S.transparent, sharedPalette: S.shared }, (n, t) => { make.textContent = `✨ Encoding ${n}/${t}…`; });
      lastBlob = blob; const url = URL.createObjectURL(blob);
      outBox.replaceChildren(el('h3', { class: 'mm-h3' }, '🎉 Your GIF'), el('img', { src: url, alt: 'Generated GIF', style: 'max-width:100%;max-height:420px;border-radius:10px;border:2.5px solid var(--line);align-self:flex-start' }), el('div', { class: 'mm-muted' }, `${w}×${hh} · ${seq.length} frames · ${h.fmtBytes(blob.size)}`), el('div', { class: 'mmi-btns' }, h.btn('⬇️ Download GIF', () => h.download(lastBlob, 'animation.gif'), 'primary')));
      outBox.hidden = false;
    }), 'primary');
    const addFiles = async fs => {
      for (const f of fs) {
        try {
          if (/gif/i.test(f.type) || /\.gif$/i.test(f.name)) { const g = I.gifDecode(new Uint8Array(await f.arrayBuffer())); g.frames.forEach((fr, i) => frames.push({ canvas: fr.canvas, name: `${f.name} #${i + 1}`, delay: fr.delay })); continue; }
          const s = await I.load(f); frames.push({ canvas: I.fit(s.canvas, 1600), name: f.name, delay: 0 });
        } catch (e) { h.toast(f.name + ': ' + e.message, 'err'); }
      }
      drop.classList.add('mmi-drop-sm'); paintList(); play();
    };
    const drop = h.drop({ accept: 'image/*,.heic,.heif', multiple: true, label: 'Drop pictures in order (or a GIF to edit)', onFiles: fs => h.busy(null, () => addFiles(fs.filter(I.isImageFile))) });
    const work = el('div', { class: 'mmi-work', hidden: true }, el('div', { class: 'mm-card mmi-col' }, form, make, el('h3', { class: 'mm-h3', style: 'margin-top:6px' }, 'Frames'), el('small', { class: 'mm-muted' }, 'The number box sets a custom delay for one frame (ms).'), list), el('div', { class: 'mmi-col' }, el('div', { class: 'mm-card' }, stage, info), el('div', { class: 'mm-card mmi-col', hidden: true }, outBox)));
    outBox.hidden = true; const outCard = work.querySelectorAll('.mm-card')[2];
    new MutationObserver(() => { outCard.hidden = !outBox.children.length; }).observe(outBox, { childList: true });
    root.append(drop, work);
    return () => clearTimeout(timer);
  });
})();
