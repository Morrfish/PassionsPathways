/* AVIF saving for browsers whose canvas can't write AVIF (Firefox, Safari).
 * Loaded by image.js only when someone saves an AVIF there. Uses the @jsquash/avif encoder
 * (libavif + libaom compiled to WebAssembly, vendor/jsquash-avif/), run inside a module worker
 * so the page stays responsive; falls back to the main thread if module workers aren't available. */
(function () {
  'use strict';
  const I = window.MMIMG;
  const ENC = new URL('vendor/jsquash-avif/avif_enc.js', location.href).href;
  // worker source: imports the encoder once, then encodes RGBA frames on request
  const SRC = `let mod = null;
const load = () => mod || (mod = import(${JSON.stringify(ENC)}).then(m => m.default({ noInitialRun: true })));
self.onmessage = async e => {
  const { id, data, w, h, opt } = e.data;
  try {
    const m = await load();
    const out = m.encode(new Uint8Array(data), w, h, opt);
    if (!out) throw new Error('The AVIF encoder failed on this image.');
    const buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
    self.postMessage({ id, buf }, [buf]);
  } catch (err) { self.postMessage({ id, err: String(err && err.message || err) }); }
};`;
  let worker = null, workerBad = false, seq = 0, mainMod = null;
  const waiting = new Map();
  const getWorker = () => {
    if (worker || workerBad) return worker;
    try {
      const url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
      worker = new Worker(url, { type: 'module' });
      worker.onmessage = e => { const p = waiting.get(e.data.id); if (!p) return; waiting.delete(e.data.id); e.data.err ? p.rej(new Error(e.data.err)) : p.res(e.data.buf); };
      worker.onerror = e => { e.preventDefault && e.preventDefault(); workerBad = true; worker = null; for (const [, p] of waiting) p.rej(new Error('worker')); waiting.clear(); };
    } catch { workerBad = true; worker = null; }
    return worker;
  };
  const viaMain = async (data, w, h, opt) => {
    if (!mainMod) mainMod = import(ENC).then(m => m.default({ noInitialRun: true }));
    const m = await mainMod; const out = m.encode(new Uint8Array(data), w, h, opt);
    if (!out) throw new Error('The AVIF encoder failed on this image.');
    return out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
  };
  /** encode a canvas to an AVIF Blob. q = 0..1 like canvas.toBlob */
  I.avifEncode = async (canvas, q = 0.6) => {
    const w = canvas.width, h = canvas.height;
    const id = I.getData(canvas);
    const mp = w * h / 1e6;
    // libaom speed: 0 = slowest/best .. 10 = fastest. Keep big pictures quick in single-threaded wasm.
    const opt = { quality: Math.round(Math.max(1, Math.min(100, q * 100))), qualityAlpha: -1, denoiseLevel: 0, tileColsLog2: 0, tileRowsLog2: 0,
      speed: mp > 8 ? 9 : mp > 2 ? 8 : 6, subsample: 1, chromaDeltaQ: false, sharpness: 0, tune: 0, enableSharpYUV: false, bitDepth: 8, lossless: false };
    if (q >= 1) { opt.lossless = true; opt.quality = 100; opt.subsample = 3; }
    const data = id.data.buffer;
    let buf = null;
    const wk = getWorker();
    if (wk) {
      try { buf = await new Promise((res, rej) => { const n = ++seq; waiting.set(n, { res, rej }); wk.postMessage({ id: n, data, w, h, opt }, [data]); }); }
      catch (e) { if (e.message !== 'worker') throw e; }
    }
    if (!buf) buf = await viaMain(data.byteLength ? data : I.getData(canvas).data.buffer, w, h, opt);
    return new Blob([buf], { type: 'image/avif' });
  };
})();
