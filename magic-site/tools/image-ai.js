/* AI cut-out for the image tools: finds the main subject of a photo (people, pets, objects) and
 * makes everything else transparent. Runs fully on the device:
 *  - onnxruntime-web (MIT, vendor/onnxruntime-web/), plain wasm build, single-threaded, run in its
 *    own worker ("proxy") so the page stays responsive;
 *  - IS-Net "general use" segmentation model (Apache-2.0, vendor/models/, see the LICENSE there),
 *    8-bit weights, 46.5 MB, downloaded from this site once and kept in the browser's cache.
 * The 1024×1024 mask is refined to the picture's full size with a fast guided filter (edges snap to
 * the photo), then softness / edge shift / keep-and-erase touch-ups and edge color cleanup are applied.
 * Loaded by image.js tools on demand (I.part('ai')); the model itself only loads on first use. */
(function () {
  'use strict';
  const I = window.MMIMG, h = I.h, el = h.el, clamp = I.clamp;
  const V = new URL('vendor/', location.href).href;
  const MODEL = V + 'models/isnet-general-use-int8.onnx', MODEL_MB = 46.5;
  const ORT_DIR = V + 'onnxruntime-web/', WASM = ORT_DIR + 'ort-wasm-simd-threaded.wasm', WASM_MB = 14.8;
  const SZ = 1024;
  const AI = I.ai = I.ai || {};

  if (!document.getElementById('mmi-css-ai')) document.head.append(el('style', { id: 'mmi-css-ai', text: `
.mmi-aistat{border:2.5px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--soft);font-size:14px;display:flex;flex-direction:column;gap:6px}
.mmi-aistat[hidden]{display:none}
.mmi-aistat progress{width:100%;height:12px;accent-color:var(--purple)}
.mmi-aistat.ok{border-color:var(--teal)}
.mmi-aistat.err{border-color:var(--coral)}
.mmi-stage.mmi-brush canvas{cursor:crosshair;touch-action:none}
` }));

  /* ---------------- status (all .mmi-aistat boxes on the page show the same progress) ---------------- */
  let lastStat = null;
  const stat = (text, pct, kind) => {
    lastStat = { text, pct, kind };
    document.querySelectorAll('.mmi-aistat').forEach(n => paintStat(n));
  };
  const paintStat = n => {
    const s = lastStat; if (!s) { n.hidden = true; return; }
    n.hidden = false; n.className = 'mmi-aistat' + (s.kind ? ' ' + s.kind : '');
    const bar = s.pct == null ? null : el('progress', { max: 100, value: Math.round(s.pct) });
    if (s.pct === -1) bar.removeAttribute('value'); // indeterminate
    n.replaceChildren(el('span', null, s.text), bar || '');
  };
  AI.statusNode = () => { const n = el('div', { class: 'mmi-aistat', hidden: true, role: 'status', 'aria-live': 'polite' }); if (lastStat && lastStat.kind !== 'ok') paintStat(n); return n; };

  /* ---------------- loading ORT + model ---------------- */
  const fetchProgress = async (url, onBytes, useCache) => {
    let cache = null;
    if (useCache) { try { cache = await caches.open('mm-ai-models-v1'); const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes(b.byteLength, true); return b; } } catch { cache = null; } }
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Couldn't download ${url.split('/').pop()} (HTTP ${r.status}).`);
    let buf;
    if (r.body && r.body.getReader) {
      const rd = r.body.getReader(), parts = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(n); }
      const u = new Uint8Array(n); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } buf = u.buffer;
    } else buf = await r.arrayBuffer();
    onBytes(buf.byteLength, true);
    if (cache) { try { await cache.put(url, new Response(buf.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } })); } catch { } }
    return buf;
  };
  let sessP = null, ort = null;
  AI.load = () => sessP || (sessP = (async () => {
    if (typeof WebAssembly !== 'object') throw new Error('This browser has no WebAssembly, so the AI cut-out can\'t run here.');
    const total = (MODEL_MB + WASM_MB) * 1048576; let got = [0, 0];
    let loading = true;
    const tick = () => loading && stat(`⏳ Loading the AI model (${Math.round(MODEL_MB + WASM_MB)} MB, only the first time)…`, Math.min(99, (got[0] + got[1]) / total * 100));
    tick();
    ort = await import(ORT_DIR + 'ort.wasm.min.mjs');
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = ORT_DIR; ort.env.wasm.proxy = typeof Worker === 'function';
    // warm the HTTP cache for the runtime's .wasm (ORT fetches it itself) and fetch the model with progress
    let model;
    try {
      [, model] = await Promise.all([
        fetchProgress(WASM, (n) => { got[1] = n; tick(); }, false).catch(() => null),
        fetchProgress(MODEL, (n) => { got[0] = n; tick(); }, true),
      ]);
    } finally { loading = false; }
    stat('⚙️ Starting the AI…', -1);
    const opts = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    try { return await ort.InferenceSession.create(model, opts); }
    catch (e) { throw new Error('The AI could not start in this browser (' + (e.message || e) + ').'); }
  })().catch(e => { sessP = null; stat('⚠️ ' + (e.message || e), null, 'err'); throw e; }));

  /* ---------------- inference: canvas → 1024² mask (cached per source canvas) ---------------- */
  const masks = new WeakMap();
  AI.rawMask = (canvas, key = canvas) => {
    let p = masks.get(key);
    if (!p) {
      p = (async () => {
        const sess = await AI.load();
        stat('🔎 Finding the subject… (about 5–30 seconds, depending on your device)', -1);
        const t0 = performance.now();
        const small = I.resize(canvas, SZ, SZ), d = I.getData(I.flatten(small, '#ffffff')).data, n = SZ * SZ;
        let mx = 1; for (let i = 0; i < d.length; i += 4) { if (d[i] > mx) mx = d[i]; if (d[i + 1] > mx) mx = d[i + 1]; if (d[i + 2] > mx) mx = d[i + 2]; }
        const x = new Float32Array(3 * n);
        for (let i = 0, j = 0; i < n; i++, j += 4) { x[i] = d[j] / mx - 0.5; x[n + i] = d[j + 1] / mx - 0.5; x[2 * n + i] = d[j + 2] / mx - 0.5; }
        const out = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, SZ, SZ]) });
        const m = Float32Array.from(out[sess.outputNames[0]].data);
        stat(`✅ Subject found in ${((performance.now() - t0) / 1000).toFixed(1)} s. Fine-tune the edges below.`, null, 'ok');
        return m;
      })();
      p.catch(() => masks.delete(key));
      masks.set(key, p);
    }
    return p;
  };
  AI.hasMask = key => masks.has(key);

  /* ---------------- float-array helpers ---------------- */
  /** bilinear resample of a single-channel float image */
  const resample = (src, sw, sh, dw, dh) => {
    const out = new Float32Array(dw * dh), kx = sw / dw, ky = sh / dh;
    const X0 = new Int32Array(dw), X1 = new Int32Array(dw), FX = new Float32Array(dw);
    for (let x = 0; x < dw; x++) { const fx = clamp((x + 0.5) * kx - 0.5, 0, sw - 1), x0 = Math.floor(fx); X0[x] = x0; X1[x] = Math.min(sw - 1, x0 + 1); FX[x] = fx - x0; }
    for (let y = 0; y < dh; y++) {
      const fy = clamp((y + 0.5) * ky - 0.5, 0, sh - 1), y0 = Math.floor(fy), y1 = Math.min(sh - 1, y0 + 1), ty = fy - y0, r0 = y0 * sw, r1 = y1 * sw, o = y * dw;
      for (let x = 0; x < dw; x++) { const a = src[r0 + X0[x]], b = src[r0 + X1[x]], c = src[r1 + X0[x]], d = src[r1 + X1[x]], tx = FX[x]; out[o + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; }
    }
    return out;
  };
  /** box mean with radius r (separable running sums), edges clamped */
  const boxMean = (src, w, hh, r) => {
    const tmp = new Float32Array(w * hh), out = new Float32Array(w * hh);
    for (let y = 0; y < hh; y++) {
      const o = y * w; let s = 0;
      for (let k = -r; k <= r; k++) s += src[o + clamp(k, 0, w - 1)];
      for (let x = 0; x < w; x++) { tmp[o + x] = s; s += src[o + Math.min(x + r + 1, w - 1)] - src[o + Math.max(x - r, 0)]; }
    }
    const inv = 1 / ((2 * r + 1) * (2 * r + 1));
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += tmp[clamp(k, 0, hh - 1) * w + x];
      for (let y = 0; y < hh; y++) { out[y * w + x] = s * inv; s += tmp[Math.min(y + r + 1, hh - 1) * w + x] - tmp[Math.max(y - r, 0) * w + x]; }
    }
    return out;
  };
  const grayOf = (d, n) => { const g = new Float32Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2]) / 255; return g; };

  /**
   * alpha matte for `canvas` (any size) from the raw mask of `srcCanvas`.
   * o: {soft 0..100, shift -50..50, edits:[{mode,r,pts}] (normalized), view:[x0,y0,x1,y1] normalized part of the source shown in canvas}
   */
  AI.matte = (canvas, raw, o = {}) => {
    const W = canvas.width, H = canvas.height, N = W * H;
    const full = I.getData(canvas).data;
    // working resolution for the guided filter
    const ks = Math.min(1, 1024 / Math.max(W, H)), ww = Math.max(1, Math.round(W * ks)), wh = Math.max(1, Math.round(H * ks));
    const v = o.view || [0, 0, 1, 1];
    let p;
    if (v[0] === 0 && v[1] === 0 && v[2] === 1 && v[3] === 1) p = resample(raw, SZ, SZ, ww, wh);
    else { // part of the source: crop the raw mask first
      const x0 = Math.floor(v[0] * SZ), y0 = Math.floor(v[1] * SZ), cw = Math.max(1, Math.ceil(v[2] * SZ) - x0), ch = Math.max(1, Math.ceil(v[3] * SZ) - y0), sub = new Float32Array(cw * ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) sub[y * cw + x] = raw[Math.min(SZ - 1, y0 + y) * SZ + Math.min(SZ - 1, x0 + x)];
      p = resample(sub, cw, ch, ww, wh);
    }
    const small = ks < 1 ? I.getData(I.resize(canvas, ww, wh)).data : full;
    const G = grayOf(small, ww * wh);
    // fast guided filter (He et al.): a, b computed at working size, applied at full size
    const r = Math.max(2, Math.round(Math.max(ww, wh) / 170)), eps = 0.0016;
    const n = ww * wh, Ip = new Float32Array(n), II = new Float32Array(n);
    for (let i = 0; i < n; i++) { Ip[i] = G[i] * p[i]; II[i] = G[i] * G[i]; }
    const mI = boxMean(G, ww, wh, r), mP = boxMean(p, ww, wh, r), mIp = boxMean(Ip, ww, wh, r), mII = boxMean(II, ww, wh, r);
    const A = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) { const va = mII[i] - mI[i] * mI[i], cv = mIp[i] - mI[i] * mP[i], a = cv / (va + eps); A[i] = a; B[i] = mP[i] - a * mI[i]; }
    const mA = boxMean(A, ww, wh, r), mB = boxMean(B, ww, wh, r);
    const FA = ks < 1 ? resample(mA, ww, wh, W, H) : mA, FB = ks < 1 ? resample(mB, ww, wh, W, H) : mB;
    const Pf = ks < 1 ? resample(p, ww, wh, W, H) : p;
    const GF = ks < 1 ? grayOf(full, N) : G;
    const soft = clamp(o.soft ?? 30, 0, 100), shift = clamp(o.shift ?? 0, -50, 50);
    const k = 1 + (100 - soft) / 100 * 7, c = 0.5 - shift / 100 * 0.8;
    const alpha = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let q = FA[i] * GF[i] + FB[i];
      // trust the model where it is sure; the filter mostly sharpens the uncertain band
      const pr = Pf[i]; if (pr < 0.02 || pr > 0.98) q = q * 0.3 + pr * 0.7;
      alpha[i] = clamp((clamp(q, 0, 1) - c) * k + 0.5, 0, 1);
    }
    // keep / erase brush touch-ups
    if (o.edits && o.edits.length) {
      const e = I.mk(W, H), x = e.getContext('2d'), M = Math.max(W, H);
      x.lineCap = 'round'; x.lineJoin = 'round';
      for (const s of o.edits) {
        x.strokeStyle = x.fillStyle = s.mode === 'keep' ? '#ffffff' : '#000000'; x.lineWidth = Math.max(1, s.r * 2 * M);
        const P = s.pts.map(([px, py]) => [(px - v[0]) / (v[2] - v[0]) * W, (py - v[1]) / (v[3] - v[1]) * H]);
        x.beginPath(); P.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); if (P.length === 1) x.lineTo(P[0][0] + 0.01, P[0][1]); x.stroke();
      }
      const ed = I.getData(e).data;
      for (let i = 0, j = 0; i < N; i++, j += 4) { const ea = ed[j + 3]; if (ea) { const t = ea / 255; alpha[i] = alpha[i] * (1 - t) + (ed[j] / 255) * t; } }
    }
    return alpha;
  };

  /** estimate clean foreground colors in the soft edge (blur-fusion, Germer et al. 2020) and apply alpha */
  AI.applyAlpha = (canvas, alpha, clean = true) => {
    const W = canvas.width, H = canvas.height, N = W * H, out = I.clone(canvas), x = I.ctx(out), id = x.getImageData(0, 0, W, H), d = id.data;
    if (clean) {
      const ks = Math.min(1, 512 / Math.max(W, H)), ww = Math.max(1, Math.round(W * ks)), wh = Math.max(1, Math.round(H * ks)), n = ww * wh;
      const sd = ks < 1 ? I.getData(I.resize(canvas, ww, wh)).data : d, sa = ks < 1 ? resample(alpha, W, H, ww, wh) : alpha;
      const r = Math.max(2, Math.round(Math.max(ww, wh) / 60));
      const ch = (f) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i); return boxMean(a, ww, wh, r); };
      const fa = ch(i => sa[i]), ba = ch(i => 1 - sa[i]);
      const F = [], Bk = [];
      for (let c = 0; c < 3; c++) {
        const fc = ch(i => sd[i * 4 + c] * sa[i]), bc = ch(i => sd[i * 4 + c] * (1 - sa[i]));
        const f = new Float32Array(n), b = new Float32Array(n);
        for (let i = 0; i < n; i++) { f[i] = fa[i] > 1e-4 ? fc[i] / fa[i] : sd[i * 4 + c]; b[i] = ba[i] > 1e-4 ? bc[i] / ba[i] : sd[i * 4 + c]; }
        F.push(ks < 1 ? resample(f, ww, wh, W, H) : f); Bk.push(ks < 1 ? resample(b, ww, wh, W, H) : b);
      }
      for (let i = 0, j = 0; i < N; i++, j += 4) {
        const a = alpha[i];
        if (a > 0.01 && a < 0.99) for (let c = 0; c < 3; c++) { const fb = F[c][i]; d[j + c] = clamp(fb + a * (d[j + c] - a * fb - (1 - a) * Bk[c][i]), 0, 255); }
      }
    }
    for (let i = 0, j = 3; i < N; i++, j += 4) d[j] = d[j] * alpha[i];
    x.putImageData(id, 0, 0); return out;
  };

  /**
   * the whole cut-out: c = the canvas to cut (preview-size or full), src = the loaded source ({canvas}).
   * o: {soft, shift, clean, edits, view}
   */
  AI.cut = async (c, src, o = {}) => {
    const raw = await AI.rawMask(src.canvas || src, src.file || src.canvas || src);
    return AI.applyAlpha(c, AI.matte(c, raw, o), o.clean !== false);
  };

  /* ---------------- form spec + brush for processor tools ---------------- */
  /** per-source touch-up strokes */
  const editMap = new WeakMap();
  const editsOf = src => { if (!src) return []; const k = src.file || src; let e = editMap.get(k); if (!e) editMap.set(k, e = []); return e; };
  AI.edits = editsOf;
  /** form items for the AI options. show(S) decides whether AI mode is on */
  AI.spec = (cx, on) => {
    const st = AI.statusNode();
    const undo = h.btn('↶ Undo touch-up', () => { const e = editsOf(cx.src()); if (e.length) { e.pop(); cx.refresh(true); } }, 'small');
    const clear = h.btn('Clear touch-ups', () => { const e = editsOf(cx.src()); if (e.length) { e.length = 0; cx.refresh(true); } }, 'small');
    return [
      { t: 'html', node: st, show: on },
      { t: 'range', k: 'aiSoft', l: 'Edge softness', min: 0, max: 100, show: on, hint: 'Low = crisp cut, high = soft, natural edges (hair, fur).' },
      { t: 'range', k: 'aiShift', l: 'Shrink ↔ grow edge', min: -50, max: 50, show: on },
      { t: 'check', k: 'aiClean', l: 'Clean up background color in the edges', show: on },
      { t: 'seg', k: 'aiBrush', l: 'Touch-up brush (paint on the preview)', show: on, o: [['off', 'Off'], ['keep', '🟢 Keep'], ['erase', '🔴 Erase']] },
      { t: 'range', k: 'aiSize', l: 'Brush size', min: 0.5, max: 15, step: 0.5, unit: '%', show: s => on(s) && s.aiBrush !== 'off' },
      { t: 'html', node: el('div', { class: 'mmi-btns' }, undo, clear), show: on },
    ];
  };
  AI.state = { aiSoft: 30, aiShift: 0, aiClean: true, aiBrush: 'off', aiSize: 4 };
  AI.opts = (S, src, preview) => ({ soft: S.aiSoft, shift: S.aiShift, clean: S.aiClean, edits: editsOf(src) });

  /** paint keep/erase strokes on the processor's live preview. on(S) = AI mode is on */
  AI.brush = (cx, on) => {
    const stage = cx.stage; let cur = null, cvs = null;
    const active = () => on(cx.S) && cx.S.aiBrush && cx.S.aiBrush !== 'off';
    const sync = () => stage.classList.toggle('mmi-brush', !!active());
    const norm = (e) => { const r = cur && cur.rect || cvs.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)]; };
    const paint = () => {
      if (!cur) return; // the preview can be re-rendered mid-stroke: always paint on the canvas that is showing now
      const live = stage.querySelector('canvas'); if (live) cvs = live; if (!cvs) return;
      const x = cvs.getContext('2d'), M = Math.max(cvs.width, cvs.height);
      x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = cur.r * 2 * M; x.strokeStyle = cur.mode === 'keep' ? 'rgba(2,187,176,.55)' : 'rgba(251,105,95,.6)';
      const P = cur.pts.slice(-2).map(([px, py]) => [px * cvs.width, py * cvs.height]);
      x.beginPath(); x.moveTo(P[0][0], P[0][1]); x.lineTo((P[1] || P[0])[0] + (P[1] ? 0 : 0.01), (P[1] || P[0])[1]); x.stroke(); x.restore();
    };
    stage.addEventListener('pointerdown', e => {
      sync(); if (!active() || e.target.tagName !== 'CANVAS' || !cx.src()) return;
      e.preventDefault(); cvs = e.target; cvs.setPointerCapture(e.pointerId);
      cur = { mode: cx.S.aiBrush, r: cx.S.aiSize / 200, rect: cvs.getBoundingClientRect(), pts: [] }; cur.pts.push(norm(e)); paint();
    });
    stage.addEventListener('pointermove', e => { if (!cur) return; cur.pts.push(norm(e)); paint(); });
    const end = () => { if (!cur) return; const s = { mode: cur.mode, r: cur.r, pts: cur.pts }; cur = null; editsOf(cx.src()).push(s); cx.refresh(true); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerover', sync);
    return { active, sync };
  };
})();
