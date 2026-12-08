/* Mr. Morris' Magic Site: Video & Audio tools.
 * Core: audio decoding (Web Audio), WAV + Ogg/Opus encoders, waveform view, audio editing engine and audio tools.
 * Parts loaded on demand: media-live.js (generators + recorders), media-video.js (video tools), media-gif.js (GIF encoder/decoder). */
(function () {
  'use strict';
  const M = window.MMMedia = window.MMMedia || { impl: {} };
  const td = new TextDecoder();

  /* ---------------- small helpers ---------------- */
  const fmtTime = (s, ms = true) => {
    if (!isFinite(s)) return '-'; s = Math.max(0, s);
    const m = Math.floor(s / 60), r = s - m * 60, hh = Math.floor(m / 60);
    const sec = ms ? r.toFixed(2).padStart(5, '0') : String(Math.floor(r)).padStart(2, '0');
    return hh ? `${hh}:${String(m % 60).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };
  const parseTime = str => {
    str = String(str).trim(); if (!str) return NaN;
    const parts = str.split(':').map(Number); if (parts.some(isNaN)) return NaN;
    return parts.reduce((a, b) => a * 60 + b, 0);
  };
  const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
  const dB = v => v > 0 ? 20 * Math.log10(v) : -Infinity;
  const fmtDb = v => isFinite(v) ? v.toFixed(1) + ' dB' : '-∞ dB';
  const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const noteOf = f => { if (!(f > 0)) return ''; const m = 69 + 12 * Math.log2(f / 440); const r = Math.round(m); const cents = Math.round((m - r) * 100); return NOTES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1) + (cents ? ` ${cents > 0 ? '+' : ''}${cents}¢` : ''); };
  function progress(h) {
    const bar = h.el('div', { style: 'height:100%;width:0;background:var(--teal);transition:width .2s' });
    const txt = h.el('div', { class: 'mm-muted', style: 'font-weight:600;margin-top:4px' });
    const box = h.el('div', { hidden: true }, h.el('div', { style: 'height:14px;border:2.5px solid var(--line);border-radius:999px;overflow:hidden;background:var(--field)' }, bar), txt);
    box.set = (f, t) => { box.hidden = false; bar.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; if (t != null) txt.textContent = t; };
    box.done = () => { box.hidden = true; };
    return box;
  }
  const yieldUI = () => new Promise(r => setTimeout(r, 0));
  Object.assign(M, { fmtTime, parseTime, cssVar, dB, fmtDb, noteOf, progress, yieldUI });

  /* ---------------- container sniffing ---------------- */
  const str4 = (b, o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  function findBytes(b, pat, from = 0, lim = b.length) {
    const p0 = pat[0]; lim = Math.min(lim, b.length - pat.length);
    outer: for (let i = from; i <= lim; i++) { if (b[i] !== p0) continue; for (let j = 1; j < pat.length; j++) if (b[i + j] !== pat[j]) continue outer; return i; }
    return -1;
  }
  const asc = s => [...s].map(c => c.charCodeAt(0));
  function id3Size(b) { return b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33 ? 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127)) + (b[5] & 0x10 ? 10 : 0) : 0; }
  const MP3_RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  const MP3_BR = { 'V1L3': [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 'V2L3': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], 'V1L2': [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384], 'V1L1': [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448] };
  function mp3Frame(b, start) {
    for (let i = start; i < Math.min(b.length - 4, start + 65536); i++) {
      if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) continue;
      const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, bri = b[i + 2] >> 4, sri = (b[i + 2] >> 2) & 3;
      if (ver === 1 || layer === 0 || bri === 15 || bri === 0 || sri === 3) continue;
      const L = 4 - layer; const key = (ver === 3 ? 'V1' : 'V2') + 'L' + L;
      const br = (MP3_BR[key] || MP3_BR[ver === 3 ? 'V1L3' : 'V2L3'])[bri];
      return { off: i, sr: MP3_RATES[ver][sri], layer: L, version: ver === 3 ? '1' : ver === 2 ? '2' : '2.5', bitrate: br, mode: ['Stereo', 'Joint stereo', 'Dual channel', 'Mono'][b[i + 3] >> 6] };
    }
    return null;
  }
  /** Read the native sample rate from the file header (so decoding keeps it). */
  function sniffRate(b) {
    try {
      if (str4(b, 0) === 'RIFF' && str4(b, 8) === 'WAVE') { const p = findBytes(b, asc('fmt '), 12, 4096); if (p > 0) return new DataView(b.buffer, b.byteOffset).getUint32(p + 12, true); }
      if (str4(b, 0) === 'fLaC') return (b[18] << 12) | (b[19] << 4) | (b[20] >> 4);
      if (str4(b, 0) === 'OggS') { if (findBytes(b, asc('OpusHead'), 0, 512) >= 0) return 48000; const p = findBytes(b, [1, ...asc('vorbis')], 0, 512); if (p >= 0) return new DataView(b.buffer, b.byteOffset).getUint32(p + 12, true); }
      if (str4(b, 4) === 'ftyp') { const p = findBytes(b, asc('mp4a'), 0, Math.min(b.length, 64 * 1024 * 1024)); if (p > 0) { const r = new DataView(b.buffer, b.byteOffset).getUint16(p + 28); if (r >= 8000) return r; } }
      if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) { if (findBytes(b, asc('A_OPUS'), 0, 1 << 20) >= 0) return 48000; const p = findBytes(b, [0xB5, 0x88], 0, 1 << 20); if (p > 0) return new DataView(b.buffer, b.byteOffset).getFloat64(p + 2); }
      const f = mp3Frame(b, id3Size(b)); if (f) return f.sr;
    } catch (e) { /* fall through */ }
    return 0;
  }
  M.sniffRate = sniffRate; M.mp3Frame = mp3Frame; M.id3Size = id3Size; M.findBytes = findBytes;

  /* ---------------- decoding + clip operations ---------------- */
  // A "clip" is { sr, ch: Float32Array[] }.
  let liveCtx = null;
  M.ctx = () => { if (!liveCtx || liveCtx.state === 'closed') liveCtx = new (window.AudioContext || window.webkitAudioContext)(); if (liveCtx.state === 'suspended') liveCtx.resume(); return liveCtx; };
  async function decode(file, rate) {
    const buf = await file.arrayBuffer();
    let sr = rate || sniffRate(new Uint8Array(buf)) || 48000;
    sr = Math.round(Math.min(192000, Math.max(8000, sr)));
    let ab;
    try {
      let ctx; try { ctx = new OfflineAudioContext(1, 1, sr); } catch { ctx = new OfflineAudioContext(1, 1, 44100); }
      ab = await ctx.decodeAudioData(buf.slice(0));
    } catch (e) {
      throw new Error(`Couldn’t read the audio in “${file.name}”. This browser can’t decode that format, or the file has no sound track.`);
    }
    const ch = []; for (let i = 0; i < ab.numberOfChannels; i++) ch.push(ab.getChannelData(i));
    return { sr: ab.sampleRate, ch };
  }
  const dur = c => c.ch[0].length / c.sr;
  const blank = (sr, n, len) => ({ sr, ch: Array.from({ length: n }, () => new Float32Array(len)) });
  const sliceClip = (c, a, b) => { const s = Math.max(0, Math.round(a * c.sr)), e = Math.min(c.ch[0].length, Math.round(b * c.sr)); return { sr: c.sr, ch: c.ch.map(x => x.slice(s, Math.max(s, e))) }; };
  const peakOf = c => { let p = 0; for (const x of c.ch) for (let i = 0; i < x.length; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > p) p = v; } return p; };
  const rmsOf = c => { let s = 0, n = 0; for (const x of c.ch) { for (let i = 0; i < x.length; i++) s += x[i] * x[i]; n += x.length; } return n ? Math.sqrt(s / n) : 0; };
  function toAudioBuffer(c) {
    const ab = new AudioBuffer({ length: Math.max(1, c.ch[0].length), numberOfChannels: c.ch.length, sampleRate: c.sr });
    c.ch.forEach((x, i) => ab.copyToChannel(x, i)); return ab;
  }
  const fromAB = ab => ({ sr: ab.sampleRate, ch: Array.from({ length: ab.numberOfChannels }, (_, i) => ab.getChannelData(i)) });
  /** play through an OfflineAudioContext at a playback rate (tape-style speed change) and/or new sample rate */
  async function renderRate(c, rate = 1, newSr = c.sr) {
    const len = Math.max(1, Math.ceil(c.ch[0].length / rate * newSr / c.sr));
    const ctx = new OfflineAudioContext(c.ch.length, len, newSr);
    const src = ctx.createBufferSource(); src.buffer = toAudioBuffer(c); src.playbackRate.value = rate; src.connect(ctx.destination); src.start();
    return fromAB(await ctx.startRendering());
  }
  const resample = (c, sr) => sr === c.sr ? c : renderRate(c, 1, sr);
  function toChannels(c, n) {
    if (c.ch.length === n) return c;
    if (n === 1) { const m = new Float32Array(c.ch[0].length); for (const x of c.ch) for (let i = 0; i < m.length; i++) m[i] += x[i] / c.ch.length; return { sr: c.sr, ch: [m] }; }
    const ch = []; for (let i = 0; i < n; i++) ch.push((c.ch[i] || c.ch[0]).slice()); return { sr: c.sr, ch };
  }
  const curveVal = (t, curve) => curve === 'exp' ? t * t * t : curve === 'log' ? 1 - Math.pow(1 - t, 3) : curve === 's' ? 0.5 - 0.5 * Math.cos(Math.PI * t) : t;
  function applyFade(c, inSec, outSec, curve = 'lin') {
    const n = c.ch[0].length, fi = Math.min(n, Math.round(inSec * c.sr)), fo = Math.min(n, Math.round(outSec * c.sr));
    for (const x of c.ch) {
      for (let i = 0; i < fi; i++) x[i] *= curveVal(i / fi, curve);
      for (let i = 0; i < fo; i++) x[n - 1 - i] *= curveVal(i / fo, curve);
    }
    return c;
  }
  const copyClip = c => ({ sr: c.sr, ch: c.ch.map(x => x.slice()) });
  Object.assign(M, { decode, dur, blank, sliceClip, peakOf, rmsOf, toAudioBuffer, fromAB, renderRate, resample, toChannels, applyFade, copyClip });

  /* ---------------- WSOLA time stretch (tempo without pitch change) ---------------- */
  async function wsola(c, tempo, onProg) {
    if (Math.abs(tempo - 1) < 1e-4) return copyClip(c);
    const sr = c.sr, len = c.ch[0].length;
    const N = (Math.round(sr * 0.046) >> 1) << 1, Hs = N >> 1, Ha = Hs * tempo, delta = Math.round(sr * 0.011);
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    const mono = c.ch.length === 1 ? c.ch[0] : (() => { const m = new Float32Array(len); for (const x of c.ch) for (let i = 0; i < len; i++) m[i] += x[i]; return m; })();
    const outLen = Math.ceil(len / tempo) + N;
    const out = c.ch.map(() => new Float32Array(outLen)), wsum = new Float32Array(outLen);
    let prev = 0, k = 0, lastYield = performance.now();
    for (;; k++) {
      const outPos = k * Hs, nominal = Math.round(k * Ha);
      if (nominal + N >= len || outPos + N >= outLen) break;
      let pos = nominal;
      if (k > 0) {
        const target = prev + Hs;
        if (target + Hs < len) {
          const lo = Math.max(0, nominal - delta), hi = Math.min(len - N - 1, nominal + delta);
          let best = -Infinity, bestP = nominal;
          for (let p = lo; p <= hi; p += 2) { let s = 0; for (let i = 0; i < Hs; i += 4) s += mono[target + i] * mono[p + i]; if (s > best) { best = s; bestP = p; } }
          const lo2 = Math.max(lo, bestP - 2), hi2 = Math.min(hi, bestP + 2); best = -Infinity;
          for (let p = lo2; p <= hi2; p++) { let s = 0; for (let i = 0; i < Hs; i += 2) s += mono[target + i] * mono[p + i]; if (s > best) { best = s; pos = p; } }
        }
      }
      for (let ci = 0; ci < c.ch.length; ci++) { const x = c.ch[ci], o = out[ci]; for (let i = 0; i < N; i++) o[outPos + i] += x[pos + i] * win[i]; }
      for (let i = 0; i < N; i++) wsum[outPos + i] += win[i];
      prev = pos;
      if (performance.now() - lastYield > 60) { onProg && onProg(nominal / len); await yieldUI(); lastYield = performance.now(); }
    }
    const final = Math.min(outLen, Math.round(len / tempo));
    for (let ci = 0; ci < out.length; ci++) { const o = out[ci]; for (let i = 0; i < final; i++) if (wsum[i] > 1e-3) o[i] /= wsum[i]; out[ci] = o.slice(0, final); }
    return { sr, ch: out };
  }
  M.wsola = wsola;

  /* ---------------- encoders ---------------- */
  function encodeWav(c, bits = 16) {
    const nch = c.ch.length, n = c.ch[0].length, bps = bits / 8, float = bits === 32;
    const data = n * nch * bps, buf = new ArrayBuffer(44 + data), dv = new DataView(buf); let p = 0;
    const w4 = s => { for (let i = 0; i < 4; i++) dv.setUint8(p++, s.charCodeAt(i)); };
    w4('RIFF'); dv.setUint32(p, 36 + data, true); p += 4; w4('WAVE'); w4('fmt '); dv.setUint32(p, 16, true); p += 4;
    dv.setUint16(p, float ? 3 : 1, true); p += 2; dv.setUint16(p, nch, true); p += 2; dv.setUint32(p, c.sr, true); p += 4;
    dv.setUint32(p, c.sr * nch * bps, true); p += 4; dv.setUint16(p, nch * bps, true); p += 2; dv.setUint16(p, bits, true); p += 2;
    w4('data'); dv.setUint32(p, data, true); p += 4;
    const u8 = new Uint8Array(buf);
    for (let i = 0; i < n; i++) for (let k = 0; k < nch; k++) {
      let v = c.ch[k][i]; if (!(v === v)) v = 0;
      if (float) { dv.setFloat32(p, v, true); p += 4; continue; }
      v = v > 1 ? 1 : v < -1 ? -1 : v;
      if (bits === 16) { dv.setInt16(p, v < 0 ? v * 32768 : v * 32767, true); p += 2; }
      else if (bits === 24) { let s = Math.round(v < 0 ? v * 8388608 : v * 8388607); u8[p++] = s & 255; u8[p++] = (s >> 8) & 255; u8[p++] = (s >> 16) & 255; }
      else { u8[p++] = Math.round((v + 1) * 127.5); }
    }
    return new Blob([buf], { type: 'audio/wav' });
  }
  // Ogg/Opus via WebCodecs AudioEncoder + a small Ogg muxer.
  const oggTable = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let r = i << 24; for (let j = 0; j < 8; j++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; t[i] = r >>> 0; } return t; })();
  const oggCrc = b => { let c = 0; for (let i = 0; i < b.length; i++) c = ((c << 8) ^ oggTable[((c >>> 24) ^ b[i]) & 255]) >>> 0; return c; };
  function oggPage(packets, granule, serial, seq, flags) {
    const segs = []; for (const p of packets) { let l = p.length; while (l >= 255) { segs.push(255); l -= 255; } segs.push(l); }
    const body = packets.reduce((a, p) => a + p.length, 0);
    const pg = new Uint8Array(27 + segs.length + body), dv = new DataView(pg.buffer);
    pg.set(asc('OggS')); pg[4] = 0; pg[5] = flags;
    dv.setUint32(6, granule % 0x100000000, true); dv.setUint32(10, Math.floor(granule / 0x100000000), true);
    dv.setUint32(14, serial, true); dv.setUint32(18, seq, true); pg[26] = segs.length; pg.set(segs, 27);
    let p = 27 + segs.length; for (const pk of packets) { pg.set(pk, p); p += pk.length; }
    dv.setUint32(22, oggCrc(pg), true); return pg;
  }
  let opusOk = null;
  M.opusSupported = async () => {
    if (opusOk != null) return opusOk;
    try { opusOk = !!(window.AudioEncoder && (await AudioEncoder.isConfigSupported({ codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 })).supported); } catch { opusOk = false; }
    return opusOk;
  };
  async function encodeOpus(c, bitrate = 128000, onProg) {
    const srcRate = c.sr; let x = c.ch.length > 2 ? toChannels(c, 2) : c; x = await resample(x, 48000);
    const nch = x.ch.length, len = x.ch[0].length, packets = []; let err = null;
    const enc = new AudioEncoder({ output: ch => { const b = new Uint8Array(ch.byteLength); ch.copyTo(b); packets.push(b); }, error: e => (err = e) });
    enc.configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: nch, bitrate });
    const step = 48000;
    for (let s = 0; s < len; s += step) {
      const n = Math.min(step, len - s), data = new Float32Array(n * nch);
      for (let k = 0; k < nch; k++) data.set(x.ch[k].subarray(s, s + n), k * n);
      enc.encode(new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: nch, timestamp: Math.round(s / 48 * 1000), data }));
      if (enc.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 5));
      onProg && onProg(s / len);
    }
    await enc.flush(); enc.close(); if (err) throw err;
    const serial = (Math.random() * 0xFFFFFFFF) >>> 0, preSkip = 312;
    const head = new Uint8Array(19), hv = new DataView(head.buffer); head.set(asc('OpusHead')); head[8] = 1; head[9] = nch; hv.setUint16(10, preSkip, true); hv.setUint32(12, srcRate, true);
    const vendor = asc('Mr. Morris Magic Site'); const tags = new Uint8Array(8 + 4 + vendor.length + 4); tags.set(asc('OpusTags')); new DataView(tags.buffer).setUint32(8, vendor.length, true); tags.set(vendor, 12);
    const pages = [oggPage([head], 0, serial, 0, 2), oggPage([tags], 0, serial, 1, 0)];
    // assume 20 ms (960 sample) packets, the encoder default
    let seq = 2, gran = preSkip, group = [], segs = 0;
    for (let i = 0; i < packets.length; i++) {
      const p = packets[i], need = Math.floor(p.length / 255) + 1;
      if (segs + need > 255 || group.length >= 50) { pages.push(oggPage(group, gran, serial, seq++, 0)); group = []; segs = 0; }
      group.push(p); segs += need; gran += 960;
      if (i === packets.length - 1) pages.push(oggPage(group, Math.min(gran, preSkip + len), serial, seq++, 4));
    }
    return new Blob(pages, { type: 'audio/ogg' });
  }
  // MP3 via lamejs (LGPL, kept as its own unmodified file in vendor/lamejs/, loaded only when MP3 is picked).
  const MP3_OUT_RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];
  async function encodeMp3(c, kbps = 192, onProg) {
    await MM.h.loadScript('vendor/lamejs/lame.min.js');
    if (!window.lamejs) throw new Error('The MP3 encoder didn’t load. Try WAV instead.');
    // below 128 kbps LAME would quietly lower the sample rate of stereo audio, so those bitrates save mono instead
    let clip = c.ch.length > 2 || (kbps < 128 && c.ch.length > 1) ? toChannels(c, kbps < 128 ? 1 : 2) : c;
    if (!MP3_OUT_RATES.includes(clip.sr)) clip = await renderRate(clip, 1, clip.sr > 48000 ? 48000 : MP3_OUT_RATES.find(r => r >= clip.sr) || 44100);
    // MPEG-2/2.5 (low sample rates) top out at 160 kbps
    if (clip.sr < 32000) kbps = Math.min(kbps, clip.sr < 16000 ? 64 : 160);
    const nch = clip.ch.length, n = clip.ch[0].length, enc = new window.lamejs.Mp3Encoder(nch, clip.sr, kbps);
    const B = 1152 * 32, parts = [];
    const toI16 = (x, s, e) => { const o = new Int16Array(e - s); for (let i = s; i < e; i++) { let v = x[i]; v = v < -1 ? -1 : v > 1 ? 1 : v; o[i - s] = v < 0 ? v * 32768 : v * 32767; } return o; };
    let t = performance.now();
    for (let s = 0; s < n; s += B) {
      const e = Math.min(n, s + B), l = toI16(clip.ch[0], s, e);
      const out = nch === 2 ? enc.encodeBuffer(l, toI16(clip.ch[1], s, e)) : enc.encodeBuffer(l);
      if (out.length) parts.push(new Uint8Array(out));
      if (performance.now() - t > 60) { onProg && onProg(s / n); await yieldUI(); t = performance.now(); }
    }
    const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
    onProg && onProg(1);
    return new Blob(parts, { type: 'audio/mpeg' });
  }
  Object.assign(M, { encodeWav, encodeOpus, encodeMp3 });

  /* ---------------- output format picker ---------------- */
  async function formatPicker(h, def = 'wav16') {
    const opts = [['wav16', 'WAV · 16-bit (CD quality)'], ['wav24', 'WAV · 24-bit (studio)'], ['wav32', 'WAV · 32-bit float'], ['wav8', 'WAV · 8-bit (tiny, lo-fi)']];
    const sel = h.select(opts, def);
    [['mp3_320', 'MP3 · 320 kbps (best)'], ['mp3_256', 'MP3 · 256 kbps'], ['mp3_192', 'MP3 · 192 kbps (plays everywhere)'], ['mp3_128', 'MP3 · 128 kbps (small)'], ['mp3_96', 'MP3 · 96 kbps mono (smaller)'], ['mp3_64', 'MP3 · 64 kbps mono (voice)']]
      .forEach(([v, l]) => sel.append(h.el('option', { value: v }, l)));
    if (await M.opusSupported()) { sel.append(h.el('option', { value: 'opus128' }, 'Opus .ogg · 128 kbps (small)'), h.el('option', { value: 'opus64' }, 'Opus .ogg · 64 kbps (smaller)')); }
    if (def && def !== sel.value && [...sel.options].some(o => o.value === def)) sel.value = def;
    sel.encode = async (clip, onProg) => sel.value.startsWith('mp3') ? { blob: await encodeMp3(clip, +sel.value.slice(4), onProg), ext: 'mp3' }
      : sel.value.startsWith('opus') ? { blob: await encodeOpus(clip, sel.value === 'opus64' ? 64000 : 128000, onProg), ext: 'ogg' } : { blob: encodeWav(clip, +sel.value.slice(3)), ext: 'wav' };
    return sel;
  }
  M.formatPicker = formatPicker;

  /* ---------------- waveform view (zoom, scroll, selection, playhead) ---------------- */
  function WaveView(h, { height = 150, selectable = true } = {}) {
    const cv = h.el('canvas', { style: `width:100%;height:${height}px;display:block;border:2.5px solid var(--line);border-radius:11px;background:var(--field);cursor:${selectable ? 'crosshair' : 'pointer'};touch-action:none` });
    const scroll = h.range({ min: 0, max: 1000, value: 0, style: 'flex:1' });
    const label = h.el('span', { class: 'mm-muted', style: 'font-size:13px;font-weight:600' });
    const tools = h.el('div', { style: 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px' },
      h.btn('🔍＋', () => zoom(0.5), 'small'), h.btn('🔍－', () => zoom(2), 'small'), h.btn('Fit', () => { v0 = 0; v1 = total; draw(); }, 'small'),
      selectable ? h.btn('Zoom to selection', () => { if (sel) { v0 = sel[0]; v1 = sel[1]; clampView(); draw(); } }, 'small') : null, scroll, label);
    const wrap = h.el('div', null, cv, tools);
    let clip = null, total = 0, v0 = 0, v1 = 0, sel = null, head = -1, drag = null;
    const listeners = { sel: [], seek: [] };
    const clampView = () => { const span = Math.max(0.01, Math.min(total, v1 - v0)); v0 = Math.max(0, Math.min(total - span, v0)); v1 = v0 + span; };
    const zoom = (f, center) => { if (!clip) return; const c = center ?? (head >= v0 && head <= v1 ? head : (v0 + v1) / 2); const span = Math.max(0.005, Math.min(total, (v1 - v0) * f)); v0 = c - (c - v0) * f; v1 = v0 + span; clampView(); draw(); };
    const tAt = x => v0 + (x / cv.clientWidth) * (v1 - v0);
    function draw() {
      const dpr = window.devicePixelRatio || 1, W = Math.max(50, cv.clientWidth), H = height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const ink = cssVar('--ink'), wave = cssVar('--purple-l');
      if (!clip) { g.fillStyle = cssVar('--muted'); g.font = '600 14px Nunito, sans-serif'; g.fillText('No audio loaded', 12, H / 2); return; }
      const rulerH = 16, mid = (H - rulerH) / 2, amp = mid - 4;
      if (sel) { const a = (sel[0] - v0) / (v1 - v0) * W, b = (sel[1] - v0) / (v1 - v0) * W; g.fillStyle = 'rgba(252,192,5,.35)'; g.fillRect(a, 0, b - a, H - rulerH); }
      g.strokeStyle = ink; g.globalAlpha = .15; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke(); g.globalAlpha = 1;
      const sr = clip.sr, s0 = v0 * sr, spp = (v1 - v0) * sr / W, n = clip.ch[0].length;
      g.fillStyle = wave; g.strokeStyle = wave;
      if (spp < 2) {
        g.beginPath(); g.lineWidth = 1.5;
        for (let x = 0; x <= W; x++) { const i = Math.min(n - 1, Math.floor(s0 + x * spp)); let v = 0; for (const c of clip.ch) v += c[i]; v /= clip.ch.length; x ? g.lineTo(x, mid - v * amp) : g.moveTo(x, mid - v * amp); }
        g.stroke();
      } else {
        for (let x = 0; x < W; x++) {
          const a = Math.floor(s0 + x * spp), b = Math.min(n, Math.floor(s0 + (x + 1) * spp)); let mn = 1, mx = -1;
          const step = Math.max(1, Math.floor((b - a) / 400));
          for (const c of clip.ch) for (let i = a; i < b; i += step) { const v = c[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
          if (mx < mn) continue; g.fillRect(x, mid - mx * amp, 1, Math.max(1, (mx - mn) * amp));
        }
      }
      // ruler
      g.fillStyle = cssVar('--muted'); g.font = '600 10px Nunito, sans-serif'; g.globalAlpha = .9;
      const span = v1 - v0, steps = [0.001, 0.005, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800];
      const st = steps.find(s => W / (span / s) > 70) || 3600;
      for (let t = Math.ceil(v0 / st) * st; t <= v1; t += st) { const x = (t - v0) / span * W; g.fillRect(x, H - rulerH, 1, 4); g.fillText(st < 1 ? t.toFixed(st < 0.01 ? 3 : 2) + 's' : fmtTime(t, false), x + 2, H - 4); }
      g.globalAlpha = 1;
      if (head >= v0 && head <= v1) { const x = (head - v0) / span * W; g.fillStyle = cssVar('--coral'); g.fillRect(x - 1, 0, 2, H - rulerH); }
      scroll.disabled = span >= total - 1e-6; scroll.value = total - span > 0 ? Math.round(v0 / (total - span) * 1000) : 0;
      label.textContent = `${fmtTime(v0)} – ${fmtTime(v1)}` + (sel ? ` · selected ${fmtTime(sel[0])} → ${fmtTime(sel[1])} (${(sel[1] - sel[0]).toFixed(2)} s)` : '');
    }
    scroll.oninput = () => { const span = v1 - v0; v0 = (+scroll.value / 1000) * (total - span); v1 = v0 + span; draw(); };
    cv.addEventListener('wheel', e => {
      if (!clip) return;
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.25 : 0.8, tAt(e.offsetX)); }
      else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); const span = v1 - v0; v0 += e.deltaX / cv.clientWidth * span; v1 = v0 + span; clampView(); draw(); }
    }, { passive: false });
    cv.addEventListener('pointerdown', e => { if (!clip) return; cv.setPointerCapture(e.pointerId); drag = { x: e.offsetX, t: tAt(e.offsetX) }; });
    cv.addEventListener('pointermove', e => {
      if (!drag || !selectable) return;
      if (Math.abs(e.offsetX - drag.x) > 3) { const t = Math.max(0, Math.min(total, tAt(e.offsetX))); sel = [Math.min(drag.t, t), Math.max(drag.t, t)]; draw(); }
    });
    cv.addEventListener('pointerup', e => {
      if (!drag) return;
      if (Math.abs(e.offsetX - drag.x) <= 3) { head = Math.max(0, Math.min(total, drag.t)); if (selectable) sel = null; listeners.seek.forEach(f => f(head)); listeners.sel.forEach(f => f(sel)); }
      else if (selectable) listeners.sel.forEach(f => f(sel));
      drag = null; draw();
    });
    const ro = new ResizeObserver(() => draw()); ro.observe(cv);
    Object.assign(wrap, {
      setClip(c) { clip = c; total = c ? dur(c) : 0; v0 = 0; v1 = total; sel = null; head = -1; draw(); },
      setSel(s) { sel = s && s[1] > s[0] ? [Math.max(0, s[0]), Math.min(total, s[1])] : null; draw(); },
      getSel: () => sel, setHead(t) { head = t; if (t > v1 || t < v0) { const span = v1 - v0; if (span < total) { v0 = t; v1 = t + span; clampView(); } } draw(); },
      on(ev, f) { listeners[ev].push(f); }, redraw: draw, canvas: cv,
    });
    return wrap;
  }
  M.WaveView = WaveView;

  /** player linked to a wave view; plays a Blob/File. Returns element with .setSrc(blob), .playRange(a,b) */
  function linkedPlayer(h, wave) {
    const au = h.el('audio', { controls: true, preload: 'metadata', style: 'width:100%;margin-top:8px' });
    let url = null, raf = 0, stopAt = Infinity;
    const loop = () => { wave.setHead(au.currentTime); if (au.currentTime >= stopAt) { au.pause(); stopAt = Infinity; } if (!au.paused) raf = requestAnimationFrame(loop); };
    au.addEventListener('play', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    au.addEventListener('pause', () => { cancelAnimationFrame(raf); wave.setHead(au.currentTime); });
    au.addEventListener('seeked', () => wave.setHead(au.currentTime));
    wave.on('seek', t => { au.currentTime = t; });
    au.setSrc = blob => { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); au.src = url; stopAt = Infinity; };
    au.playRange = (a, b) => { au.currentTime = a; stopAt = b; au.play(); };
    au.dispose = () => { au.pause(); cancelAnimationFrame(raf); if (url) URL.revokeObjectURL(url); };
    return au;
  }
  M.linkedPlayer = linkedPlayer;

  /* ---------------- generic audio editing page ---------------- */
  /** cfg: { accept, label, select: bool, controls(h, ctx) -> {el, get()}, run(clip, opts, ctx) -> clip | {clip, info}, suffix, action, tips } */
  function audioPage(root, h, cfg) {
    const disposers = [];
    const ctx = { clip: null, file: null, sel: null };
    const info = h.stats();
    const wave = WaveView(h, { selectable: !!cfg.select });
    const player = linkedPlayer(h, wave); disposers.push(() => player.dispose());
    const selA = h.input({ placeholder: '0:00.00', style: 'max-width:130px' }), selB = h.input({ placeholder: 'end', style: 'max-width:130px' });
    const selRow = cfg.select ? h.el('div', { style: 'display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:10px' },
      h.field('Start', selA), h.field('End', selB),
      h.btn('▶ Play selection', () => { const s = wave.getSel(); if (s) player.playRange(s[0], s[1]); else player.play(); }, 'small'),
      h.btn('Select all', () => { wave.setSel([0, dur(ctx.clip)]); syncSel(); }, 'small'),
      h.el('span', { class: 'mm-muted', style: 'font-size:13px' }, 'Drag across the waveform to select. Ctrl + scroll zooms.')) : null;
    const syncSel = () => { const s = wave.getSel(); ctx.sel = s; const act = document.activeElement; if (act !== selA) selA.value = s ? fmtTime(s[0]) : ''; if (act !== selB) selB.value = s ? fmtTime(s[1]) : ''; cfg.onSel && cfg.onSel(s, ctx); };
    wave.on('sel', syncSel);
    const fromInputs = () => { const a = parseTime(selA.value) || 0, b = parseTime(selB.value); if (ctx.clip) { wave.setSel([a, isNaN(b) ? dur(ctx.clip) : b]); syncSel(); } };
    const typed = h.debounce(fromInputs, 400); selA.oninput = selB.oninput = typed; selA.onchange = selB.onchange = fromInputs;
    const ctl = cfg.controls ? cfg.controls(h, ctx) : { el: null, get: () => ({}) };
    const prog = progress(h);
    const result = h.el('div', { style: 'display:flex;flex-direction:column;gap:12px' });
    const fmtHolder = h.el('div');
    let fmtSel = null; formatPicker(h, cfg.defaultFormat).then(s => { fmtSel = s; fmtHolder.append(h.field('Save as', s)); });
    const runBtn = h.btn(cfg.action || '✨ Apply', () => h.busy(runBtn, apply), 'primary');
    const work = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px', hidden: true },
      h.card(h.el('h3', { class: 'mm-h3' }, '🎧 Your audio'), info, h.el('div', { style: 'height:10px' }), wave, player, selRow),
      h.card(h.el('h3', { class: 'mm-h3' }, '⚙️ Settings'), ctl.el, h.el('div', { style: 'height:10px' }), h.row(fmtHolder, runBtn), h.el('div', { style: 'height:8px' }), prog),
      result);
    const drop = h.drop({ accept: cfg.accept || 'audio/*,video/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.opus,.webm', label: cfg.label || 'Drop an audio file (MP3, WAV, M4A, OGG, FLAC…)', onFiles: ([f]) => h.busy(null, () => load(f)) });
    root.append(drop, work, ...(cfg.tips || []).map(t => h.note(t)));
    async function load(f) {
      prog.set(0.1, 'Decoding ' + f.name + '…');
      const clip = await decode(f); prog.done();
      ctx.clip = clip; ctx.file = f; ctx.sel = null; result.innerHTML = '';
      info.set([['Length', fmtTime(dur(clip))], ['Sample rate', (clip.sr / 1000).toFixed(clip.sr % 1000 ? 2 : 0) + ' kHz'], ['Channels', clip.ch.length === 1 ? 'Mono' : clip.ch.length === 2 ? 'Stereo' : clip.ch.length], ['Peak', fmtDb(dB(peakOf(clip)))], ['File', h.fmtBytes(f.size)]]);
      work.hidden = false; wave.setClip(clip);
      const playable = h.el('audio').canPlayType(f.type || 'audio/mpeg') && !/^video\//.test(f.type);
      player.setSrc(playable ? f : encodeWav(clip.ch[0].length > 48000 * 600 ? toChannels(clip, 1) : clip, 16));
      if (cfg.select && cfg.selectAll) { wave.setSel([0, dur(clip)]); }
      syncSel();
      cfg.onLoad && cfg.onLoad(clip, ctx);
    }
    async function apply() {
      if (!ctx.clip) throw new Error('Load an audio file first.');
      prog.set(0.05, 'Working…'); await yieldUI();
      const t0 = performance.now();
      let r = await cfg.run(ctx.clip, ctl.get(), Object.assign(ctx, { progress: (f, t) => prog.set(f, t) }));
      if (r && !r.ch) { var extra = r.info; r = r.clip; }
      if (!r || !r.ch[0].length) throw new Error('The result is empty. Try different settings.');
      prog.set(0.9, 'Encoding…'); await yieldUI();
      const { blob, ext } = await fmtSel.encode(r, f => prog.set(0.9 + f * 0.1));
      prog.done();
      const name = h.baseName(ctx.file.name) + '-' + (cfg.suffix || 'edited') + '.' + ext;
      showResult(h, result, r, blob, name, extra, (performance.now() - t0) / 1000);
      disposers.push(() => result.dispose && result.dispose());
    }
    return () => { disposers.forEach(f => { try { f(); } catch { /* ignore */ } }); };
  }
  function showResult(h, box, clip, blob, name, extra, secs) {
    box.dispose && box.dispose(); box.innerHTML = '';
    const wave = WaveView(h, { selectable: false, height: 110 }); const pl = linkedPlayer(h, wave);
    box.dispose = () => pl.dispose();
    box.append(h.card(h.el('h3', { class: 'mm-h3' }, '✅ Result'),
      h.stats([['Length', fmtTime(dur(clip))], ['Sample rate', (clip.sr / 1000) + ' kHz'], ['Channels', clip.ch.length], ['Peak', fmtDb(dB(peakOf(clip)))], ['File size', h.fmtBytes(blob.size)], ...(extra || [])]),
      h.el('div', { style: 'height:10px' }), wave, pl, h.el('div', { style: 'height:10px' }),
      h.row(h.btn('⬇️ Download ' + name, () => h.download(blob, name), 'primary'))));
    wave.setClip(clip); pl.setSrc(blob);
  }
  M.audioPage = audioPage; M.showResult = showResult;

  const sl = (h, label, min, max, val, step, unit = '', hint) => {
    const r = h.range({ min, max, step, value: val }); const out = h.el('b', { style: 'min-width:70px;text-align:right' });
    const f = h.field(label, h.el('div', { style: 'display:flex;gap:10px;align-items:center' }, r, out), hint);
    const show = () => { out.textContent = (typeof unit === 'function' ? unit(+r.value) : (+r.value) + unit); };
    r.addEventListener('input', show); show();
    Object.defineProperty(f, 'value', { get: () => +r.value, set: v => { r.value = v; show(); } }); f.range = r;
    return f;
  };
  M.sl = sl;

  /* ================= audio editing tools ================= */
  MM.tool('audio-trimmer', (root, h) => audioPage(root, h, {
    select: true, selectAll: true, suffix: 'trimmed', action: '✂️ Trim',
    controls: h => {
      const mode = h.select([['keep', 'Keep the selection'], ['cut', 'Delete the selection (keep the rest)']], 'keep');
      const fi = sl(h, 'Fade in', 0, 5, 0, 0.1, ' s'), fo = sl(h, 'Fade out', 0, 5, 0, 0.1, ' s');
      return { el: h.el('div', null, h.row(h.field('Mode', mode)), h.el('div', { style: 'height:8px' }), h.grid(fi, fo)), get: () => ({ mode: mode.value, fi: fi.value, fo: fo.value }) };
    },
    run: (clip, o, ctx) => {
      const s = ctx.sel || [0, dur(clip)];
      let r;
      if (o.mode === 'keep') r = sliceClip(clip, s[0], s[1]);
      else { const a = sliceClip(clip, 0, s[0]), b = sliceClip(clip, s[1], dur(clip)); r = { sr: clip.sr, ch: a.ch.map((x, i) => { const y = new Float32Array(x.length + b.ch[i].length); y.set(x); y.set(b.ch[i], x.length); return y; }) }; }
      return applyFade(r, o.fi, o.fo, 's');
    },
    tips: ['🎯 Tip: click the waveform to jump there, drag to select, or type exact times like 1:05.5.'],
  }));

  MM.tool('extract-audio', (root, h) => audioPage(root, h, {
    accept: 'video/*,audio/*,.mkv,.mov,.mp4,.webm', label: 'Drop a video (MP4, WebM, MOV…)', select: true, selectAll: true, suffix: 'audio', action: '🎵 Extract audio',
    controls: h => {
      const fi = sl(h, 'Fade in', 0, 5, 0, 0.1, ' s'), fo = sl(h, 'Fade out', 0, 5, 0, 0.1, ' s');
      const mono = h.check('Mix down to mono', false);
      return { el: h.el('div', null, h.el('p', { class: 'mm-muted', style: 'margin:0 0 8px' }, 'The whole soundtrack is selected. Drag on the waveform to keep only part of it.'), h.grid(fi, fo), mono), get: () => ({ fi: fi.value, fo: fo.value, mono: mono.input.checked }) };
    },
    run: (clip, o, ctx) => { const s = ctx.sel || [0, dur(clip)]; let r = sliceClip(clip, s[0], s[1]); if (o.mono) r = toChannels(r, 1); return applyFade(r, o.fi, o.fo, 's'); },
    tips: ['🎬 Your browser decodes the video’s soundtrack locally. MP4 (AAC), WebM and most MOV files work; very large videos need plenty of memory.'],
  }));

  MM.tool('audio-volume', (root, h) => audioPage(root, h, {
    suffix: 'volume', action: '🔊 Change volume',
    controls: (h, ctx) => {
      const g = sl(h, 'Volume change', -30, 30, 6, 0.5, v => (v > 0 ? '+' : '') + v + ' dB (' + Math.round(Math.pow(10, v / 20) * 100) + '%)');
      const lim = h.check('Soft-limit so loud parts don’t clip', true);
      const fi = sl(h, 'Fade in', 0, 10, 0, 0.1, ' s'), fo = sl(h, 'Fade out', 0, 10, 0, 0.1, ' s');
      const hint = h.el('div', { class: 'mm-muted' });
      const upd = () => { if (ctx.clip) { const p = dB(peakOf(ctx.clip)); hint.textContent = `Current peak ${fmtDb(p)} → about ${fmtDb(p + g.value)} after the change${p + g.value > 0 ? ' (would clip without the limiter)' : ''}.`; } };
      g.range.addEventListener('input', upd); ctx.onLoadHint = upd;
      return { el: h.el('div', null, g, hint, h.el('div', { style: 'height:8px' }), lim, h.el('div', { style: 'height:8px' }), h.grid(fi, fo)), get: () => ({ g: g.value, lim: lim.input.checked, fi: fi.value, fo: fo.value }) };
    },
    onLoad: (c, ctx) => ctx.onLoadHint && ctx.onLoadHint(),
    run: (clip, o) => {
      const k = Math.pow(10, o.g / 20), r = copyClip(clip);
      for (const x of r.ch) for (let i = 0; i < x.length; i++) {
        let v = x[i] * k;
        if (o.lim) { const a = Math.abs(v); if (a > 0.8) v = Math.sign(v) * (0.8 + 0.2 * Math.tanh((a - 0.8) / 0.2)); }
        x[i] = v;
      }
      return applyFade(r, o.fi, o.fo, 'lin');
    },
  }));

  MM.tool('audio-fade', (root, h) => audioPage(root, h, {
    suffix: 'faded', action: '🌅 Add fades',
    controls: (h, ctx) => {
      const fi = sl(h, 'Fade in', 0, 30, 2, 0.1, ' s'), fo = sl(h, 'Fade out', 0, 30, 3, 0.1, ' s');
      const curve = h.select([['lin', 'Linear'], ['s', 'Smooth (S-curve)'], ['exp', 'Exponential (slow start)'], ['log', 'Logarithmic (fast start)']], 's');
      const prev = h.el('canvas', { width: 300, height: 60, style: 'border:2px solid var(--line);border-radius:8px;background:var(--field);max-width:100%' });
      const drawCurve = () => { const g = prev.getContext('2d'); g.clearRect(0, 0, 300, 60); g.strokeStyle = cssVar('--purple-l'); g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 300; x++) { const t = x < 100 ? x / 100 : x > 200 ? (300 - x) / 100 : 1; const y = 56 - curveVal(t, curve.value) * 52; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
      curve.onchange = drawCurve; setTimeout(drawCurve);
      return { el: h.el('div', null, h.grid(fi, fo), h.el('div', { style: 'height:8px' }), h.row(h.field('Fade shape', curve), prev)), get: () => ({ fi: fi.value, fo: fo.value, c: curve.value }) };
    },
    run: (clip, o) => { const d = dur(clip); if (o.fi + o.fo > d) { const k = d / (o.fi + o.fo); o.fi *= k; o.fo *= k; } return applyFade(copyClip(clip), o.fi, o.fo, o.c); },
  }));

  MM.tool('audio-speed', (root, h) => audioPage(root, h, {
    suffix: 'speed', action: '⏩ Change speed',
    controls: (h, ctx) => {
      const r = sl(h, 'Speed', 0.25, 4, 1.5, 0.05, v => v.toFixed(2) + '×');
      const hint = h.el('div', { class: 'mm-muted' });
      const upd = () => { const st = 12 * Math.log2(r.value); hint.textContent = `Pitch moves ${st >= 0 ? 'up' : 'down'} ${Math.abs(st).toFixed(1)} semitones` + (ctx.clip ? ` · new length ${fmtTime(dur(ctx.clip) / r.value)}` : ''); };
      r.range.addEventListener('input', upd); upd(); ctx.onLoadHint = upd;
      const presets = h.row(...[0.5, 0.75, 1.25, 1.5, 2].map(v => h.btn(v + '×', () => { r.value = v; upd(); }, 'small')));
      return { el: h.el('div', null, r, presets, h.el('div', { style: 'height:6px' }), hint), get: () => ({ r: r.value }) };
    },
    onLoad: (c, ctx) => ctx.onLoadHint(),
    run: (clip, o) => renderRate(clip, o.r),
    tips: ['📼 This works like speeding up a tape: faster also means higher. To keep the pitch, use Change Tempo.'],
  }));

  MM.tool('audio-tempo', (root, h) => audioPage(root, h, {
    suffix: 'tempo', action: '🎚️ Change tempo',
    controls: (h, ctx) => {
      const r = sl(h, 'Tempo', 0.5, 2, 1.25, 0.01, v => Math.round(v * 100) + '%');
      const bpmA = h.num({ placeholder: 'e.g. 100', style: 'max-width:120px' }), bpmB = h.num({ placeholder: 'e.g. 120', style: 'max-width:120px' });
      const hint = h.el('div', { class: 'mm-muted' });
      const upd = () => { hint.textContent = ctx.clip ? `New length ${fmtTime(dur(ctx.clip) / r.value)} (was ${fmtTime(dur(ctx.clip))}). Pitch stays the same.` : ''; };
      r.range.addEventListener('input', upd); ctx.onLoadHint = upd;
      const fromBpm = () => { if (+bpmA.value > 0 && +bpmB.value > 0) { r.value = Math.max(0.5, Math.min(2, +bpmB.value / +bpmA.value)); upd(); } };
      bpmA.oninput = bpmB.oninput = fromBpm;
      return { el: h.el('div', null, r, h.row(...[0.75, 0.9, 1.1, 1.25, 1.5].map(v => h.btn(Math.round(v * 100) + '%', () => { r.value = v; upd(); }, 'small'))), h.el('div', { style: 'height:8px' }),
        h.row(h.field('Song BPM now', bpmA), h.field('Target BPM', bpmB)), hint), get: () => ({ r: r.value }) };
    },
    onLoad: (c, ctx) => ctx.onLoadHint(),
    run: (clip, o, ctx) => wsola(clip, o.r, f => ctx.progress(0.05 + f * 0.8, 'Stretching… ' + Math.round(f * 100) + '%')),
    tips: ['🎼 Uses a WSOLA time-stretch made for this site: great for speech practice and slowing songs to learn them. Extreme settings can sound a little phasey.'],
  }));

  MM.tool('audio-pitch', (root, h) => audioPage(root, h, {
    suffix: 'pitch', action: '🎵 Shift pitch',
    controls: h => {
      const st = sl(h, 'Semitones', -12, 12, 3, 1, v => (v > 0 ? '+' : '') + v + ' st');
      const ct = sl(h, 'Fine tune', -100, 100, 0, 1, v => (v > 0 ? '+' : '') + v + ' cents');
      return { el: h.el('div', null, st, ct, h.row(...[['Octave down', -12], ['−5', -5], ['−2', -2], ['+2', 2], ['+5', 5], ['Octave up', 12]].map(([l, v]) => h.btn(l, () => { st.value = v; }, 'small')))), get: () => ({ st: st.value + ct.value / 100 }) };
    },
    run: async (clip, o, ctx) => {
      const ratio = Math.pow(2, o.st / 12);
      const stretched = await wsola(clip, 1 / ratio, f => ctx.progress(0.05 + f * 0.7, 'Stretching… ' + Math.round(f * 100) + '%'));
      ctx.progress(0.8, 'Resampling…');
      const r = await renderRate(stretched, ratio);
      const want = clip.ch[0].length; r.ch = r.ch.map(x => { if (x.length === want) return x; const y = new Float32Array(want); y.set(x.subarray(0, want)); return y; });
      return r;
    },
    tips: ['🎤 Keeps the same length while moving every note up or down. Big shifts make voices sound like chipmunks or giants.'],
  }));

  MM.tool('reverse-audio', (root, h) => audioPage(root, h, {
    select: true, suffix: 'reversed', action: '🔄 Reverse',
    controls: h => { const only = h.check('Reverse only the selection (if there is one)', true); return { el: h.el('div', null, only, h.el('p', { class: 'mm-muted', style: 'margin:6px 0 0' }, 'With no selection the whole clip is played backwards.')), get: () => ({ only: only.input.checked }) }; },
    run: (clip, o, ctx) => {
      const r = copyClip(clip); const s = o.only && ctx.sel ? ctx.sel : [0, dur(clip)];
      const a = Math.round(s[0] * clip.sr), b = Math.min(clip.ch[0].length, Math.round(s[1] * clip.sr));
      for (const x of r.ch) x.subarray(a, b).reverse();
      return r;
    },
  }));

  MM.tool('normalize-audio', (root, h) => audioPage(root, h, {
    suffix: 'normalized', action: '📈 Normalize',
    controls: (h, ctx) => {
      const mode = h.select([['peak', 'Peak: loudest sample hits the target'], ['rms', 'Loudness (RMS): average level hits the target']], 'peak');
      const tp = sl(h, 'Target peak', -12, 0, -1, 0.1, ' dBFS'), tr = sl(h, 'Target loudness (RMS)', -30, -8, -16, 0.5, ' dBFS');
      const sep = h.check('Normalize each channel on its own', false);
      const hint = h.el('div', { class: 'mm-muted' });
      ctx.onLoadHint = () => { hint.textContent = `Now: peak ${fmtDb(dB(peakOf(ctx.clip)))}, RMS ${fmtDb(dB(rmsOf(ctx.clip)))}.`; };
      const sw = () => { tp.hidden = mode.value !== 'peak'; tr.hidden = mode.value === 'peak'; }; mode.onchange = sw; sw();
      return { el: h.el('div', null, h.field('Method', mode), h.el('div', { style: 'height:8px' }), tp, tr, sep, h.el('div', { style: 'height:6px' }), hint), get: () => ({ mode: mode.value, tp: tp.value, tr: tr.value, sep: sep.input.checked }) };
    },
    onLoad: (c, ctx) => ctx.onLoadHint(),
    run: (clip, o) => {
      const r = copyClip(clip);
      const groups = o.sep ? r.ch.map(x => ({ sr: r.sr, ch: [x] })) : [r];
      let gainUsed = 0;
      for (const g of groups) {
        let k;
        if (o.mode === 'peak') { const p = peakOf(g); if (!p) continue; k = Math.pow(10, o.tp / 20) / p; }
        else { const rm = rmsOf(g); if (!rm) continue; k = Math.pow(10, o.tr / 20) / rm; }
        gainUsed = 20 * Math.log10(k);
        for (const x of g.ch) for (let i = 0; i < x.length; i++) { let v = x[i] * k; if (o.mode === 'rms') { const a = Math.abs(v); if (a > 0.9) v = Math.sign(v) * (0.9 + 0.1 * Math.tanh((a - 0.9) / 0.1)); } x[i] = v; }
      }
      return { clip: r, info: [['Gain applied', (gainUsed >= 0 ? '+' : '') + gainUsed.toFixed(1) + ' dB'], ['RMS', fmtDb(dB(rmsOf(r)))]] };
    },
  }));

  MM.tool('remove-silence', (root, h) => audioPage(root, h, {
    suffix: 'no-silence', action: '🤫 Remove silence',
    controls: (h, ctx) => {
      const thr = sl(h, 'Silence is quieter than', -70, -20, -45, 1, ' dB');
      const min = sl(h, 'Only cut pauses longer than', 0.1, 5, 0.6, 0.1, ' s');
      const pad = sl(h, 'Leave this much pause', 0, 1, 0.15, 0.05, ' s');
      const mode = h.select([['all', 'Cut long pauses everywhere'], ['ends', 'Only trim silence at the start and end']], 'all');
      return { el: h.el('div', null, h.field('What to cut', mode), h.el('div', { style: 'height:8px' }), thr, min, pad), get: () => ({ thr: thr.value, min: min.value, pad: pad.value, mode: mode.value }) };
    },
    run: (clip, o) => {
      const sr = clip.sr, n = clip.ch[0].length, W = Math.max(1, Math.round(sr * 0.01)), nw = Math.ceil(n / W), lim = Math.pow(10, o.thr / 20);
      const loud = new Uint8Array(nw);
      for (let w = 0; w < nw; w++) { let p = 0; const a = w * W, b = Math.min(n, a + W); for (const x of clip.ch) for (let i = a; i < b; i++) { const v = x[i] < 0 ? -x[i] : x[i]; if (v > p) p = v; } loud[w] = p >= lim ? 1 : 0; }
      const cuts = []; const minW = Math.round(o.min / 0.01), padW = Math.round(o.pad / 0.01);
      let w = 0;
      while (w < nw) {
        if (loud[w]) { w++; continue; }
        let e = w; while (e < nw && !loud[e]) e++;
        const atStart = w === 0, atEnd = e === nw;
        if (atStart && atEnd) return { clip: { sr, ch: clip.ch.map(() => new Float32Array(0)) } };
        if (atStart) cuts.push([0, Math.max(0, e - padW)]);
        else if (atEnd) cuts.push([Math.min(nw, w + padW), nw]);
        else if (o.mode === 'all' && e - w >= minW && e - w > 2 * padW) cuts.push([w + padW, e - padW]);
        w = e;
      }
      const keep = []; let pos = 0;
      for (const [a, b] of cuts) { if (a * W > pos) keep.push([pos, a * W]); pos = Math.min(n, b * W); }
      if (pos < n) keep.push([pos, n]);
      const total = keep.reduce((s, [a, b]) => s + b - a, 0);
      const out = clip.ch.map(() => new Float32Array(total)); const F = Math.round(sr * 0.004);
      let p = 0;
      for (const [a, b] of keep) {
        clip.ch.forEach((x, ci) => { const seg = x.subarray(a, b), o2 = out[ci]; o2.set(seg, p); const L = seg.length; for (let i = 0; i < Math.min(F, L >> 1); i++) { const g = i / F; o2[p + i] *= g; o2[p + L - 1 - i] *= g; } });
        p += b - a;
      }
      return { clip: { sr, ch: out }, info: [['Removed', fmtTime((n - total) / sr)], ['Pauses cut', cuts.length]] };
    },
    tips: ['🎙️ Great for lectures and voice notes. If words get clipped, lower the silence level or leave more pause.'],
  }));

  MM.tool('stereo-to-mono', (root, h) => audioPage(root, h, {
    suffix: 'channels', action: '🎛️ Convert channels',
    controls: (h, ctx) => {
      const mode = h.select([['mono', 'Mix both channels to mono'], ['left', 'Keep left channel only (mono)'], ['right', 'Keep right channel only (mono)'], ['stereo', 'Mono → stereo (copy to both sides)'], ['swap', 'Swap left and right'], ['invert', 'Fix phase: invert the right channel'], ['split', 'Split into two mono files (ZIP)']], 'mono');
      return { el: h.field('What to do', mode), get: () => ({ mode: mode.value }) };
    },
    run: async (clip, o, ctx) => {
      const L = clip.ch[0], R = clip.ch[1] || clip.ch[0];
      switch (o.mode) {
        case 'mono': return toChannels(clip, 1);
        case 'left': return { sr: clip.sr, ch: [L.slice()] };
        case 'right': return { sr: clip.sr, ch: [R.slice()] };
        case 'stereo': return { sr: clip.sr, ch: [L.slice(), (clip.ch.length > 1 ? R : L).slice()] };
        case 'swap': return { sr: clip.sr, ch: [R.slice(), L.slice(), ...clip.ch.slice(2).map(x => x.slice())] };
        case 'invert': return { sr: clip.sr, ch: [L.slice(), R.map(v => -v)] };
        case 'split': {
          if (clip.ch.length < 2) throw new Error('This file is already mono, so there is nothing to split.');
          const b = h_base(ctx);
          await window.MM.h.saveAll([{ name: b + '-left.wav', data: encodeWav({ sr: clip.sr, ch: [L] }) }, { name: b + '-right.wav', data: encodeWav({ sr: clip.sr, ch: [R] }) }], b + '-channels.zip');
          return { sr: clip.sr, ch: [L.slice()] };
        }
      }
    },
  }));
  const h_base = ctx => MM.h.baseName(ctx.file.name);

  /* ================= audio converter (batch) ================= */
  MM.tool('audio-converter', async (root, h) => {
    const rate = h.select([['0', 'Keep original'], ['8000', '8 kHz (phone)'], ['11025', '11.025 kHz'], ['16000', '16 kHz (speech / AI tools)'], ['22050', '22.05 kHz'], ['32000', '32 kHz'], ['44100', '44.1 kHz (CD)'], ['48000', '48 kHz (video)'], ['96000', '96 kHz (hi-res)']], '0');
    const chans = h.select([['0', 'Keep original'], ['1', 'Mono'], ['2', 'Stereo']], '0');
    const fmt = await formatPicker(h, 'wav16');
    const head = document.querySelector('.mm-toolhead h1'); if (head && /WAV Converter/.test(head.textContent)) head.textContent = 'Audio Converter (to WAV or MP3)';
    const list = h.el('div'); const prog = progress(h);
    let files = [];
    const btn = h.btn('🔁 Convert', () => h.busy(btn, async () => {
      if (!files.length) throw new Error('Add some audio files first.');
      const out = [], rows = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i]; prog.set(i / files.length, `Converting ${f.name} (${i + 1}/${files.length})…`); await yieldUI();
        try {
          let c = await decode(f, +rate.value || 0);
          if (+chans.value) c = toChannels(c, +chans.value);
          const { blob, ext } = await fmt.encode(c);
          out.push({ name: h.baseName(f.name) + '.' + ext, data: blob });
          rows.push([f.name, h.fmtBytes(f.size), fmtTime(dur(c)), (c.sr / 1000) + ' kHz · ' + c.ch.length + ' ch', h.fmtBytes(blob.size), h.btn('Download', () => h.download(blob, h.baseName(f.name) + '.' + ext), 'small')]);
        } catch (e) { rows.push([f.name, h.fmtBytes(f.size), '❌ ' + e.message, '', '', '']); }
      }
      prog.done(); list.innerHTML = ''; list.append(h.table(['File', 'Size', 'Length', 'Output', 'New size', ''], rows));
      if (out.length > 1) list.append(h.el('div', { style: 'height:10px' }), h.btn('⬇️ Download all (ZIP)', () => h.saveAll(out, 'converted-audio.zip'), 'primary'));
      else if (out.length === 1) h.download(out[0].data, out[0].name);
    }), 'primary');
    const picked = h.el('div', { class: 'mm-muted' }, 'No files yet.');
    root.append(h.drop({ accept: 'audio/*,video/*,.mp3,.m4a,.ogg,.flac,.opus,.aac,.wav,.webm', multiple: true, label: 'Drop audio or video files', onFiles: f => { files = f; picked.textContent = f.length + ' file(s): ' + f.map(x => x.name).join(', '); list.innerHTML = ''; } }), picked,
      h.card(h.row(h.field('Sample rate', rate), h.field('Channels', chans), h.field('Format', fmt)), h.el('div', { style: 'height:10px' }), btn, h.el('div', { style: 'height:8px' }), prog), list,
      h.note('🎧 Turns anything your browser can play (MP3, M4A/AAC, OGG, Opus, FLAC, WAV, and the sound in MP4/WebM videos) into WAV or MP3. Pick an MP3 bitrate under Format; 192 kbps is a good everyday choice.'));
  });

  /* ================= audio joiner ================= */
  MM.tool('audio-joiner', async (root, h) => {
    const items = []; const listBox = h.el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    const mode = h.select([['gap', 'Silence between clips'], ['xfade', 'Crossfade (overlap)']], 'gap');
    const secs = sl(h, 'Seconds', 0, 5, 0.5, 0.1, ' s');
    const norm = h.check('Match loudness of each clip', false);
    const fmt = await formatPicker(h); const prog = progress(h); const result = h.el('div');
    const draw = () => {
      listBox.innerHTML = '';
      if (!items.length) listBox.append(h.el('div', { class: 'mm-muted' }, 'Add two or more files. They’ll be joined in this order.'));
      items.forEach((it, i) => listBox.append(h.el('div', { class: 'mm-card', style: 'padding:8px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h.el('b', null, (i + 1) + '.'), h.el('span', { style: 'flex:1;min-width:150px' }, it.name), h.el('span', { class: 'mm-muted' }, fmtTime(dur(it.clip)) + ' · ' + it.clip.sr / 1000 + ' kHz'),
        h.btn('↑', () => { if (i) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); } }, 'small'), h.btn('↓', () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; draw(); } }, 'small'),
        h.btn('✕', () => { items.splice(i, 1); draw(); }, 'small danger'))));
    };
    const add = async files => {
      for (const f of files) { prog.set(0.3, 'Decoding ' + f.name + '…'); try { items.push({ name: f.name, clip: await decode(f) }); } catch (e) { h.toast(e.message, 'err'); } }
      prog.done(); draw();
    };
    const btn = h.btn('🔗 Join clips', () => h.busy(btn, async () => {
      if (items.length < 2) throw new Error('Add at least two clips.');
      const sr = Math.max(...items.map(i => i.clip.sr)), nch = Math.max(...items.map(i => i.clip.ch.length));
      const clips = [];
      for (const it of items) { let c = toChannels(await resample(it.clip, sr), nch); if (norm.input.checked) { const r = rmsOf(c); if (r) { const k = 0.1 / r; c = copyClip(c); c.ch.forEach(x => { for (let i = 0; i < x.length; i++) x[i] = Math.max(-1, Math.min(1, x[i] * k)); }); } } clips.push(c); }
      const g = Math.round(secs.value * sr), xf = mode.value === 'xfade';
      let total = 0; clips.forEach((c, i) => { total += c.ch[0].length; if (i) total += xf ? -Math.min(g, c.ch[0].length, clips[i - 1].ch[0].length) : g; });
      const out = blank(sr, nch, total); let pos = 0;
      clips.forEach((c, i) => {
        const n = c.ch[0].length; let ov = 0;
        if (i) { if (xf) { ov = Math.min(g, n, clips[i - 1].ch[0].length); pos -= ov; } else pos += g; }
        for (let k = 0; k < nch; k++) {
          const o = out.ch[k], x = c.ch[k];
          for (let j = 0; j < n; j++) {
            let v = x[j];
            if (j < ov) { const t = j / ov; o[pos + j] = o[pos + j] * Math.cos(t * Math.PI / 2) + v * Math.sin(t * Math.PI / 2); }
            else o[pos + j] = v;
          }
        }
        pos += n;
      });
      const { blob, ext } = await fmt.encode(out);
      showResult(h, result, out, blob, 'joined-audio.' + ext, [['Clips', clips.length]]);
    }), 'primary');
    root.append(h.drop({ accept: 'audio/*,video/*', multiple: true, label: 'Drop audio files to join', onFiles: f => h.busy(null, () => add(f)) }),
      h.card(h.el('h3', { class: 'mm-h3' }, '📋 Order'), listBox), h.card(h.row(h.field('Between clips', mode), secs), norm, h.el('div', { style: 'height:10px' }), h.row(h.field('Save as', fmt), btn), h.el('div', { style: 'height:8px' }), prog), result);
    draw();
    return () => result.dispose && result.dispose();
  });

  /* ================= metadata / tag parsing for the inspector ================= */
  function readId3(b) {
    const tags = {}; let pic = null;
    if (!(b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33)) return { tags, pic, ver: null };
    const ver = b[3], size = id3Size(b); let p = 10; if (b[5] & 0x40) { p += ver === 4 ? ((b[10] & 127) << 21 | (b[11] & 127) << 14 | (b[12] & 127) << 7 | (b[13] & 127)) : (b[10] << 24 | b[11] << 16 | b[12] << 8 | b[13]) + 4; }
    const dec = (enc, a) => { if (enc === 1 || enc === 2) { let le = enc === 1 ? !(a[0] === 0xFE && a[1] === 0xFF) : false; if (enc === 1 && ((a[0] === 0xFF && a[1] === 0xFE) || (a[0] === 0xFE && a[1] === 0xFF))) a = a.subarray(2); return new TextDecoder(le ? 'utf-16le' : 'utf-16be').decode(a); } return new TextDecoder(enc === 3 ? 'utf-8' : 'latin1').decode(a); };
    const clean = s => s.replace(/\0+$/, '').replace(/\0/g, ' / ');
    const NAMES = { TIT2: 'Title', TPE1: 'Artist', TALB: 'Album', TPE2: 'Album artist', TYER: 'Year', TDRC: 'Year', TCON: 'Genre', TRCK: 'Track', TPOS: 'Disc', TCOM: 'Composer', TBPM: 'BPM', TKEY: 'Key', TENC: 'Encoded by', TSSE: 'Encoder', TCOP: 'Copyright', TPUB: 'Publisher', TLEN: 'Length (ms)', TIT3: 'Subtitle', TT2: 'Title', TP1: 'Artist', TAL: 'Album', TYE: 'Year', TCO: 'Genre', TRK: 'Track', TEN: 'Encoded by', TCM: 'Composer' };
    while (p + (ver === 2 ? 6 : 10) < Math.min(size, b.length)) {
      let id, fs, hdr;
      if (ver === 2) { id = String.fromCharCode(b[p], b[p + 1], b[p + 2]); fs = b[p + 3] << 16 | b[p + 4] << 8 | b[p + 5]; hdr = 6; }
      else { id = str4(b, p); fs = ver === 4 ? ((b[p + 4] & 127) << 21 | (b[p + 5] & 127) << 14 | (b[p + 6] & 127) << 7 | (b[p + 7] & 127)) : (b[p + 4] << 24 | b[p + 5] << 16 | b[p + 6] << 8 | b[p + 7]) >>> 0; hdr = 10; }
      if (!/^[A-Z0-9]{3,4}$/.test(id) || fs <= 0) break;
      const d = b.subarray(p + hdr, p + hdr + fs);
      if (id[0] === 'T' && id !== 'TXXX' && id !== 'TXX') tags[NAMES[id] || id] = clean(dec(d[0], d.subarray(1)));
      else if (id === 'COMM' || id === 'COM') { const enc = d[0]; let q = 4; const wide = enc === 1 || enc === 2; if (wide) { while (q + 1 < d.length && !(d[q] === 0 && d[q + 1] === 0)) q += 2; q += 2; } else { while (q < d.length && d[q]) q++; q++; } tags['Comment'] = clean(dec(enc, d.subarray(q))); }
      else if ((id === 'APIC' || id === 'PIC') && !pic) {
        const enc = d[0]; let q = 1, mime;
        if (id === 'PIC') { mime = 'image/' + String.fromCharCode(d[1], d[2], d[3]).toLowerCase().replace('jpg', 'jpeg'); q = 4; } else { const z = d.indexOf(0, 1); mime = td.decode(d.subarray(1, z)) || 'image/jpeg'; q = z + 1; }
        q++; const wide = enc === 1 || enc === 2; if (wide) { while (q + 1 < d.length && !(d[q] === 0 && d[q + 1] === 0)) q += 2; q += 2; } else { while (q < d.length && d[q]) q++; q++; }
        pic = new Blob([d.slice(q)], { type: mime.includes('/') ? mime : 'image/jpeg' });
      }
      p += hdr + fs;
    }
    return { tags, pic, ver: '2.' + ver };
  }
  function vorbisComments(b, p, tags) {
    const dv = new DataView(b.buffer, b.byteOffset); const vl = dv.getUint32(p, true); p += 4 + vl; const n = dv.getUint32(p, true); p += 4;
    for (let i = 0; i < n && p < b.length; i++) { const l = dv.getUint32(p, true); p += 4; const s = new TextDecoder().decode(b.subarray(p, p + l)); p += l; const eq = s.indexOf('='); if (eq > 0) { const k = s.slice(0, eq).toUpperCase(); const nice = { TITLE: 'Title', ARTIST: 'Artist', ALBUM: 'Album', DATE: 'Year', GENRE: 'Genre', TRACKNUMBER: 'Track', ALBUMARTIST: 'Album artist', COMMENT: 'Comment', COMPOSER: 'Composer', ENCODER: 'Encoder' }[k] || k; if (k !== 'METADATA_BLOCK_PICTURE') tags[nice] = s.slice(eq + 1); } }
  }
  function mp4Boxes(b) {
    const tags = {}; const info = {}; let pic = null; const dv = new DataView(b.buffer, b.byteOffset);
    const NAMES = { '©nam': 'Title', '©ART': 'Artist', '©alb': 'Album', 'aART': 'Album artist', '©day': 'Year', '©gen': 'Genre', '©wrt': 'Composer', '©too': 'Encoder', '©cmt': 'Comment', 'cprt': 'Copyright', 'trkn': 'Track', 'disk': 'Disc', 'tmpo': 'BPM' };
    const walk = (s, e, depth) => {
      let p = s;
      while (p + 8 <= e && depth < 12) {
        let size = dv.getUint32(p); const type = String.fromCharCode(...b.subarray(p + 4, p + 8)).replace(/\xa9/g, '©'); let hdr = 8;
        if (size === 1) { size = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); hdr = 16; } else if (size === 0) size = e - p;
        if (size < 8 || p + size > e + 8) break;
        const end = Math.min(e, p + size);
        if (['moov', 'udta', 'ilst', 'trak', 'mdia', 'minf', 'stbl'].includes(type)) walk(p + hdr, end, depth + 1);
        else if (type === 'meta') walk(p + hdr + 4, end, depth + 1);
        else if (type === 'ftyp') info.brand = String.fromCharCode(...b.subarray(p + 8, p + 12));
        else if (type === 'stsd') info.codec = info.codec || String.fromCharCode(...b.subarray(p + 20, p + 24));
        else if (NAMES[type] || type === 'covr') {
          const dp = p + hdr; if (String.fromCharCode(...b.subarray(dp + 4, dp + 8)) === 'data') {
            const dl = dv.getUint32(dp), payload = b.subarray(dp + 16, dp + dl), kind = dv.getUint32(dp + 8) & 0xFFFFFF;
            if (type === 'covr') pic = pic || new Blob([payload.slice()], { type: kind === 14 ? 'image/png' : 'image/jpeg' });
            else if (type === 'trkn' || type === 'disk') tags[NAMES[type]] = (payload[3] || 0) + (payload[5] ? ' of ' + payload[5] : '');
            else if (type === 'tmpo') tags[NAMES[type]] = (payload[0] << 8) | payload[1];
            else tags[NAMES[type]] = new TextDecoder().decode(payload);
          }
        }
        p += size;
      }
    };
    walk(0, b.length, 0);
    return { tags, pic, info };
  }
  function inspectBytes(b) {
    const r = { format: 'Unknown', details: {}, tags: {}, pic: null };
    const dv = new DataView(b.buffer, b.byteOffset);
    if (str4(b, 0) === 'RIFF' && str4(b, 8) === 'WAVE') {
      r.format = 'WAV';
      let p = 12; while (p + 8 <= b.length) {
        const id = str4(b, p), l = dv.getUint32(p + 4, true);
        if (id === 'fmt ') { const tag = dv.getUint16(p + 8, true); r.details['Encoding'] = { 1: 'PCM', 3: 'IEEE float', 6: 'A-law', 7: 'µ-law', 0xFFFE: 'Extensible PCM', 2: 'ADPCM', 0x55: 'MP3' }[tag] || ('0x' + tag.toString(16)); r.details['Channels'] = dv.getUint16(p + 10, true); r.details['Sample rate'] = dv.getUint32(p + 12, true) + ' Hz'; r.details['Bit depth'] = dv.getUint16(p + 22, true) + '-bit'; }
        if (id === 'LIST' && str4(b, p + 8) === 'INFO') { let q = p + 12; while (q + 8 < p + 8 + l) { const k = str4(b, q), kl = dv.getUint32(q + 4, true); const nice = { INAM: 'Title', IART: 'Artist', IPRD: 'Album', ICRD: 'Date', IGNR: 'Genre', ICMT: 'Comment', ISFT: 'Software', ICOP: 'Copyright', ITRK: 'Track' }[k] || k; r.tags[nice] = td.decode(b.subarray(q + 8, q + 8 + kl)).replace(/\0+$/, ''); q += 8 + kl + (kl & 1); } }
        p += 8 + l + (l & 1);
      }
    } else if (str4(b, 0) === 'fLaC') {
      r.format = 'FLAC (lossless)';
      let p = 4; for (;;) {
        const last = b[p] & 0x80, type = b[p] & 0x7F, l = b[p + 1] << 16 | b[p + 2] << 8 | b[p + 3], d = p + 4;
        if (type === 0) { r.details['Sample rate'] = ((b[d + 10] << 12) | (b[d + 11] << 4) | (b[d + 12] >> 4)) + ' Hz'; r.details['Channels'] = ((b[d + 12] >> 1) & 7) + 1; r.details['Bit depth'] = ((((b[d + 12] & 1) << 4) | (b[d + 13] >> 4)) + 1) + '-bit'; }
        if (type === 4) vorbisComments(b, d, r.tags);
        if (type === 6 && !r.pic) { let q = d + 4; const ml = dv.getUint32(q); const mime = td.decode(b.subarray(q + 4, q + 4 + ml)); q += 4 + ml; const dl = dv.getUint32(q); q += 4 + dl + 16; const pl = dv.getUint32(q); r.pic = new Blob([b.slice(q + 4, q + 4 + pl)], { type: mime }); }
        p = d + l; if (last || p >= b.length) break;
      }
    } else if (str4(b, 0) === 'OggS') {
      const opus = findBytes(b, asc('OpusHead'), 0, 512) >= 0; r.format = opus ? 'Ogg Opus' : findBytes(b, asc('FLAC'), 0, 512) >= 0 ? 'Ogg FLAC' : 'Ogg Vorbis';
      const tp = opus ? findBytes(b, asc('OpusTags'), 0, 1 << 16) : findBytes(b, [3, ...asc('vorbis')], 0, 1 << 16);
      if (tp >= 0) try { vorbisComments(b, tp + 8 - (opus ? 0 : 1), r.tags); } catch { /* ignore */ }
    } else if (str4(b, 4) === 'ftyp') {
      const m = mp4Boxes(b); Object.assign(r.tags, m.tags); r.pic = m.pic;
      r.format = (m.info.brand || '').trim() === 'M4A' ? 'M4A (AAC)' : 'MP4 / M4A (' + (m.info.brand || '').trim() + ')';
      if (m.info.codec) r.details['Codec'] = m.info.codec;
    } else if (b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF) {
      r.format = 'WebM / Matroska'; for (const c of ['A_OPUS', 'A_VORBIS', 'A_AAC', 'A_FLAC', 'V_VP8', 'V_VP9', 'V_AV1', 'V_MPEG4/ISO/AVC']) if (findBytes(b, asc(c), 0, 1 << 20) >= 0) r.details['Codec ' + (c[0] === 'A' ? 'audio' : 'video')] = c.slice(2);
    } else {
      const id = readId3(b); Object.assign(r.tags, id.tags); r.pic = id.pic;
      const f = mp3Frame(b, id3Size(b));
      if (f) {
        r.format = `MP3 (MPEG-${f.version} Layer ${'I'.repeat(f.layer)})`; r.details['Channel mode'] = f.mode; r.details['Sample rate'] = f.sr + ' Hz';
        const xing = findBytes(b, asc('Xing'), f.off, f.off + 200), info = findBytes(b, asc('Info'), f.off, f.off + 200), vbri = findBytes(b, asc('VBRI'), f.off, f.off + 200);
        r.details['Bitrate mode'] = xing >= 0 || vbri >= 0 ? 'Variable (VBR)' : 'Constant (CBR)'; if (info >= 0 || (xing < 0 && vbri < 0)) r.details['Header bitrate'] = f.bitrate + ' kbps';
        if (id.ver) r.details['ID3 version'] = id.ver;
      }
      if (b.length > 128 && str4(b, b.length - 128).startsWith('TAG')) {
        const t = o => td.decode(b.subarray(b.length - 128 + o[0], b.length - 128 + o[1])).replace(/\0.*$/, '').trim();
        const v1 = { Title: t([3, 33]), Artist: t([33, 63]), Album: t([63, 93]), Year: t([93, 97]) }; for (const k in v1) if (v1[k] && !r.tags[k]) r.tags[k] = v1[k];
      }
      if (str4(b, 0) === 'caff') r.format = 'Core Audio (CAF)';
      if (b[0] === 0xFF && (b[1] & 0xF6) === 0xF0) r.format = 'AAC (ADTS)';
    }
    return r;
  }
  M.inspectBytes = inspectBytes;

  MM.tool('audio-inspector', (root, h) => {
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' }); let dispose = [];
    root.append(h.drop({ accept: 'audio/*,video/*,.mp3,.wav,.flac,.ogg,.opus,.m4a,.aac', label: 'Drop an audio file to inspect', onFiles: ([f]) => h.busy(null, () => show(f)) }), out);
    async function show(f) {
      dispose.forEach(x => x()); dispose = []; out.innerHTML = '';
      const b = await h.readBytes(f); const meta = inspectBytes(b);
      let clip = null; try { clip = await decode(f); } catch (e) { out.append(h.note(e.message, 'warn')); }
      const d = clip ? dur(clip) : 0;
      const stats = [['Format', meta.format], ['File size', h.fmtBytes(f.size)]];
      if (clip) stats.push(['Duration', fmtTime(d)], ['Sample rate', clip.sr + ' Hz'], ['Channels', clip.ch.length === 1 ? 'Mono' : clip.ch.length === 2 ? 'Stereo' : clip.ch.length], ['Avg bitrate', Math.round(f.size * 8 / d / 1000) + ' kbps']);
      const card = h.card(h.el('h3', { class: 'mm-h3' }, '🎵 ' + f.name), h.stats(stats));
      out.append(card);
      if (clip) {
        const wave = WaveView(h, { selectable: false, height: 130 }); const pl = linkedPlayer(h, wave); dispose.push(() => pl.dispose());
        card.append(h.el('div', { style: 'height:12px' }), wave, pl); wave.setClip(clip); pl.setSrc(h.el('audio').canPlayType(f.type) ? f : encodeWav(clip));
        let clipN = 0; for (const x of clip.ch) for (let i = 0; i < x.length; i++) if (x[i] >= 0.999 || x[i] <= -0.999) clipN++;
        let dc = 0; for (let i = 0; i < clip.ch[0].length; i++) dc += clip.ch[0][i]; dc /= clip.ch[0].length || 1;
        const p = peakOf(clip), rm = rmsOf(clip);
        out.append(h.card(h.el('h3', { class: 'mm-h3' }, '📊 Levels'), h.stats([['Peak', fmtDb(dB(p))], ['RMS loudness', fmtDb(dB(rm))], ['Crest factor', isFinite(dB(p / rm)) ? (dB(p / rm)).toFixed(1) + ' dB' : '-'], ['Clipped samples', clipN.toLocaleString()], ['DC offset', (dc * 100).toFixed(3) + '%']]),
          clipN > 50 ? h.note('⚠️ Many samples hit full scale: this audio is probably clipped (distorted).', 'warn') : null));
      }
      const det = Object.entries(meta.details);
      if (det.length) out.append(h.card(h.el('h3', { class: 'mm-h3' }, '🔧 Stream details'), h.table(null, det)));
      const tg = Object.entries(meta.tags).filter(([, v]) => String(v).trim());
      const tagCard = h.card(h.el('h3', { class: 'mm-h3' }, '🏷️ Tags'), tg.length ? h.table(['Tag', 'Value'], tg) : h.el('p', { class: 'mm-muted' }, 'No tags found in this file.'));
      if (meta.pic) { const u = URL.createObjectURL(meta.pic); dispose.push(() => URL.revokeObjectURL(u)); tagCard.append(h.el('div', { style: 'margin-top:12px;display:flex;gap:12px;align-items:flex-end' }, h.el('img', { src: u, alt: 'Cover art', style: 'max-width:200px;max-height:200px;border:2.5px solid var(--line);border-radius:10px' }), h.btn('Save cover art', () => h.download(meta.pic, h.baseName(f.name) + '-cover.' + (meta.pic.type.includes('png') ? 'png' : 'jpg')), 'small'))); }
      out.append(tagCard,
        h.row(h.btn('Copy report', () => h.copy([`File: ${f.name}`, ...stats.map(([k, v]) => `${k}: ${v}`), ...det.map(([k, v]) => `${k}: ${v}`), ...tg.map(([k, v]) => `${k}: ${v}`)].join('\n')))));
    }
    return () => dispose.forEach(x => x());
  });

  /* ================= waveform image maker ================= */
  MM.tool('audio-waveform', (root, h) => {
    let clip = null, file = null;
    const style = h.select([['bars', 'Rounded bars'], ['mirror', 'Filled (mirrored)'], ['line', 'Thin line'], ['top', 'Bars from the bottom']], 'bars');
    const W = h.num({ value: 1600, min: 100, max: 8000, step: 10 }), H = h.num({ value: 400, min: 40, max: 3000, step: 10 });
    const col = h.color('#7a3fd6'), col2 = h.color('#02bbb0'), grad = h.check('Gradient', true);
    const bg = h.color('#fffbe8'), trans = h.check('Transparent background', false);
    const barW = sl(h, 'Bar width', 1, 30, 6, 1, ' px'), gap = sl(h, 'Gap', 0, 20, 3, 1, ' px');
    const prevC = h.el('canvas', { class: 'mm-preview', style: 'width:100%;height:auto' });
    const wave = WaveView(h, { selectable: true, height: 120 }); const pl = linkedPlayer(h, wave);
    const render = (target, w, hh) => {
      target.width = w; target.height = hh; const g = target.getContext('2d');
      if (!trans.input.checked) { g.fillStyle = bg.value; g.fillRect(0, 0, w, hh); } else g.clearRect(0, 0, w, hh);
      if (!clip) return;
      const s = wave.getSel() || [0, dur(clip)];
      const a0 = Math.floor(s[0] * clip.sr), a1 = Math.floor(s[1] * clip.sr), n = a1 - a0;
      let fill = col.value; if (grad.input.checked) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, col.value); gr.addColorStop(1, col2.value); fill = gr; }
      g.fillStyle = fill; g.strokeStyle = fill;
      const bw = style.value === 'line' || style.value === 'mirror' ? 1 : barW.value, gp = style.value === 'line' || style.value === 'mirror' ? 0 : gap.value;
      const cols = Math.max(1, Math.floor(w / (bw + gp)));
      const peaks = new Float32Array(cols); let mx = 0;
      for (let c = 0; c < cols; c++) {
        const s0 = a0 + Math.floor(c * n / cols), s1 = a0 + Math.floor((c + 1) * n / cols); let p = 0, sum = 0, cnt = 0;
        for (const x of clip.ch) for (let i = s0; i < s1; i++) { const v = Math.abs(x[i]); if (v > p) p = v; sum += v * v; cnt++; }
        peaks[c] = style.value === 'bars' || style.value === 'top' ? Math.sqrt(sum / Math.max(1, cnt)) * 0.6 + p * 0.4 : p; if (peaks[c] > mx) mx = peaks[c];
      }
      const k = mx ? 1 / mx : 1;
      if (style.value === 'mirror' || style.value === 'line') {
        g.beginPath();
        for (let c = 0; c < cols; c++) g.lineTo(c * w / cols, hh / 2 - peaks[c] * k * hh / 2 * 0.95);
        for (let c = cols - 1; c >= 0; c--) g.lineTo(c * w / cols, hh / 2 + peaks[c] * k * hh / 2 * 0.95);
        g.closePath(); if (style.value === 'mirror') g.fill(); else { g.lineWidth = Math.max(1, w / 1200); g.stroke(); }
      } else {
        const r = Math.min(bw / 2, 8);
        for (let c = 0; c < cols; c++) {
          const bh = Math.max(bw, peaks[c] * k * hh * 0.95), x = c * (bw + gp) + gp / 2;
          const y = style.value === 'top' ? hh - bh : (hh - bh) / 2;
          g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw, bh, r); else g.rect(x, y, bw, bh); g.fill();
        }
      }
    };
    const redraw = h.debounce(() => render(prevC, Math.min(+W.value || 1600, 2400), Math.round(Math.min(+W.value || 1600, 2400) * (+H.value || 400) / (+W.value || 1600))), 60);
    const controls = h.card(h.el('h3', { class: 'mm-h3' }, '🎨 Style'), h.row(h.field('Shape', style), h.field('Width (px)', W), h.field('Height (px)', H)),
      h.row(h.field('Color', col), h.field('Second color', col2), grad, h.field('Background', bg), trans), h.grid(barW, gap));
    controls.addEventListener('input', redraw); controls.addEventListener('change', redraw); wave.on('sel', redraw);
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' },
      h.card(h.el('h3', { class: 'mm-h3' }, '🎧 Pick the part to draw'), h.el('p', { class: 'mm-muted', style: 'margin:0 0 8px' }, 'Drag to choose a section, or leave it empty for the whole file.'), wave, pl),
      controls, h.card(h.el('h3', { class: 'mm-h3' }, '🖼️ Preview'), prevC, h.el('div', { style: 'height:10px' }),
        h.row(h.btn('⬇️ Download PNG', async () => { const c = h.el('canvas'); render(c, +W.value, +H.value); h.download(await h.toBlob(c), h.baseName(file.name) + '-waveform.png'); }, 'primary'),
          h.btn('Download JPG', async () => { const c = h.el('canvas'); const t = trans.input.checked; trans.input.checked = false; render(c, +W.value, +H.value); trans.input.checked = t; h.download(await h.toBlob(c, 'image/jpeg', 0.92), h.baseName(file.name) + '-waveform.jpg'); }))));
    root.append(h.drop({ accept: 'audio/*,video/*', label: 'Drop an audio file', onFiles: ([f]) => h.busy(null, async () => { clip = await decode(f); file = f; work.hidden = false; wave.setClip(clip); pl.setSrc(f); redraw(); }) }), work);
    return () => pl.dispose();
  });

  /* ================= FFT + spectrogram ================= */
  const fftCache = {};
  function fftPlan(n) {
    if (fftCache[n]) return fftCache[n];
    const rev = new Uint32Array(n), bits = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0, x = i; for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; }
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = -Math.sin(2 * Math.PI * i / n); }
    return (fftCache[n] = { rev, cos, sin });
  }
  function fft(re, im) {
    const n = re.length, { rev, cos, sin } = fftPlan(n);
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) for (let j = 0, k = 0; j < half; j++, k += step) {
        const a = i + j, b = a + half, tr = re[b] * cos[k] - im[b] * sin[k], ti = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  M.fft = fft;
  const MAPS = {
    magic: [[0, 0, 0, 4], [0.15, 40, 10, 90], [0.35, 120, 30, 160], [0.55, 220, 60, 120], [0.75, 251, 140, 50], [0.9, 252, 210, 40], [1, 255, 252, 230]],
    ocean: [[0, 5, 5, 30], [0.3, 20, 50, 120], [0.6, 2, 160, 170], [0.85, 150, 230, 210], [1, 255, 255, 255]],
    gray: [[0, 0, 0, 0], [1, 255, 255, 255]],
  };
  const lut = name => { const st = MAPS[name], out = new Uint8Array(256 * 3); for (let i = 0; i < 256; i++) { const t = i / 255; let k = 0; while (k < st.length - 2 && t > st[k + 1][0]) k++; const [t0, ...c0] = st[k], [t1, ...c1] = st[k + 1]; const f = (t - t0) / (t1 - t0 || 1); for (let j = 0; j < 3; j++) out[i * 3 + j] = c0[j] + (c1[j] - c0[j]) * Math.max(0, Math.min(1, f)); } return out; };


  /* YIN-style pitch tracker: returns Hz per analysed frame (0 = unvoiced) */
  async function yinTrack(c) {
    const dec = c.sr > 24000 ? 2 : 1, sr = c.sr / dec, n = Math.floor(c.ch[0].length / dec);
    const x = new Float32Array(n); for (let i = 0; i < n; i++) { let v = 0; for (const ch of c.ch) v += ch[i * dec] + (dec > 1 ? ch[i * dec + 1] || 0 : 0); x[i] = v / (c.ch.length * dec); }
    const W = 1024, tMin = Math.floor(sr / 1100), tMax = Math.min(W - 1, Math.ceil(sr / 55));
    const count = Math.min(400, Math.max(1, Math.floor((n - W - tMax) / (W / 2))));
    const step = Math.max(1, Math.floor((n - W - tMax) / count)), d = new Float32Array(tMax + 1), out = [];
    let t0 = performance.now();
    for (let f = 0; f < count; f++) {
      const s = f * step; let e = 0; for (let i = 0; i < W; i++) e += x[s + i] * x[s + i];
      if (Math.sqrt(e / W) < 0.01) { out.push(0); continue; }
      for (let tau = 1; tau <= tMax; tau++) { let sum = 0; for (let i = 0; i < W; i++) { const df = x[s + i] - x[s + i + tau]; sum += df * df; } d[tau] = sum; }
      let run = 0, found = 0; d[0] = 1;
      for (let tau = 1; tau <= tMax; tau++) { run += d[tau]; d[tau] = run ? d[tau] * tau / run : 1; }
      for (let tau = tMin; tau < tMax; tau++) if (d[tau] < 0.15) { while (tau + 1 < tMax && d[tau + 1] < d[tau]) tau++; found = tau; break; }
      if (!found) { out.push(0); continue; }
      const a = d[found - 1], b = d[found], cc = d[found + 1], den = a - 2 * b + cc; const tau = den ? found + 0.5 * (a - cc) / den : found;
      out.push(sr / tau);
      if (performance.now() - t0 > 50) { await yieldUI(); t0 = performance.now(); }
    }
    return out;
  }
  M.yinTrack = yinTrack;

  MM.tool('audio-spectrogram', (root, h) => {
    let clip = null, file = null, spec = null;
    const size = h.select(['512', '1024', '2048', '4096', '8192'], '2048');
    const cmap = h.select([['magic', 'Magic (purple → gold)'], ['ocean', 'Ocean'], ['gray', 'Grayscale']], 'magic');
    const scale = h.select([['log', 'Log (music, voices)'], ['lin', 'Linear']], 'log');
    const range = sl(h, 'Contrast (dB range)', 40, 120, 80, 5, ' dB');
    const fmax = h.select([['0', 'Full range'], ['4000', 'Up to 4 kHz'], ['8000', 'Up to 8 kHz'], ['12000', 'Up to 12 kHz']], '0');
    const zoom = h.select([['fit', 'Fit to width'], ['50', '50 px / second'], ['100', '100 px / second'], ['200', '200 px / second'], ['400', '400 px / second']], 'fit');
    const axis = h.el('canvas', { style: 'width:52px;height:320px;flex:none' });
    const cv = h.el('canvas', { style: 'height:320px;display:block;cursor:crosshair' });
    const scroller = h.el('div', { style: 'overflow-x:auto;flex:1;border:2.5px solid var(--line);border-radius:11px;background:#000' }, cv);
    const readout = h.el('div', { class: 'mm-muted mm-mono', style: 'min-height:22px' }, 'Hover over the picture to read time and frequency.');
    const pitch = h.el('div');
    const au = h.el('audio', { controls: true, style: 'width:100%' });
    const playhead = h.el('div', { style: 'position:absolute;top:0;bottom:0;width:2px;background:var(--coral);pointer-events:none;left:0' });
    scroller.style.position = 'relative'; scroller.append(playhead);
    let url = null, raf = 0;
    const H = 320, PH = 320;
    const yToF = y => { const nyq = clip.sr / 2, top = +fmax.value || nyq; if (scale.value === 'lin') return (1 - y / PH) * top; const lo = 20; return lo * Math.pow(top / lo, 1 - y / PH); };
    const fToY = f => { const nyq = clip.sr / 2, top = +fmax.value || nyq; if (scale.value === 'lin') return (1 - f / top) * PH; const lo = 20; return (1 - Math.log(f / lo) / Math.log(top / lo)) * PH; };
    async function compute() {
      const N = +size.value, sr = clip.sr, n = clip.ch[0].length;
      const pxs = zoom.value === 'fit' ? Math.max(300, scroller.clientWidth - 6) : Math.min(16000, Math.round(dur(clip) * +zoom.value));
      const hop = Math.max(1, Math.floor((n - N) / pxs) || 1); const frames = Math.max(1, Math.min(pxs, Math.floor((n - N) / hop) + 1));
      const win = new Float64Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
      const mags = new Float32Array(frames * (N / 2)); const avg = new Float64Array(N / 2);
      const re = new Float64Array(N), im = new Float64Array(N); let t0 = performance.now();
      for (let f = 0; f < frames; f++) {
        const s = f * hop;
        for (let i = 0; i < N; i++) { let v = 0; for (const x of clip.ch) v += x[s + i] || 0; re[i] = v / clip.ch.length * win[i]; im[i] = 0; }
        fft(re, im);
        for (let k = 0; k < N / 2; k++) { const m = Math.sqrt(re[k] * re[k] + im[k] * im[k]) / (N / 4); mags[f * (N / 2) + k] = m; avg[k] += m; }
        if (performance.now() - t0 > 50) { await yieldUI(); t0 = performance.now(); }
      }
      spec = { N, hop, frames, mags, avg, pitch: await yinTrack(clip) };
    }
    function paint() {
      if (!spec) return;
      const { N, frames, mags } = spec, half = N / 2, sr = clip.sr, L = lut(cmap.value), rng = range.value;
      cv.width = frames; cv.height = H; cv.style.width = zoom.value === 'fit' ? '100%' : frames + 'px';
      const g = cv.getContext('2d'), img = g.createImageData(frames, H), d = img.data;
      const binOf = new Float32Array(H); for (let y = 0; y < H; y++) binOf[y] = yToF(y) / (sr / 2) * half;
      for (let x = 0; x < frames; x++) for (let y = 0; y < H; y++) {
        const b = binOf[y]; const b0 = Math.floor(b); if (b0 >= half - 1 || b0 < 0) continue;
        const m = mags[x * half + b0] * (1 - (b - b0)) + mags[x * half + b0 + 1] * (b - b0);
        let v = (20 * Math.log10(m + 1e-12) + rng) / rng; v = v < 0 ? 0 : v > 1 ? 1 : v; const c = Math.round(v * 255) * 3, o = (y * frames + x) * 4;
        d[o] = L[c]; d[o + 1] = L[c + 1]; d[o + 2] = L[c + 2]; d[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      const dpr = window.devicePixelRatio || 1; axis.width = 52 * dpr; axis.height = H * dpr; const a = axis.getContext('2d'); a.setTransform(dpr, 0, 0, dpr, 0, 0);
      a.clearRect(0, 0, 52, H); a.fillStyle = cssVar('--ink'); a.font = '600 11px Nunito, sans-serif'; a.textAlign = 'right';
      const marks = scale.value === 'log' ? [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000] : Array.from({ length: 9 }, (_, i) => Math.round((+fmax.value || sr / 2) * i / 8));
      for (const f of marks) { const y = fToY(f); if (y < 6 || y > H - 2 || f > sr / 2) continue; a.fillRect(46, y, 6, 1); a.fillText(f >= 1000 ? f / 1000 + 'k' : String(f), 44, y + 4); }
      // strongest frequency from the averaged spectrum, pitch from a YIN-style tracker
      const avg = spec.avg; let peakK = 0, peakV = 0;
      for (let k = 1; k < half - 1; k++) if (avg[k] > peakV && k * sr / N > 20) { peakV = avg[k]; peakK = k; }
      const a1 = avg[peakK - 1] || 0, b1 = avg[peakK], c1 = avg[peakK + 1] || 0, den = a1 - 2 * b1 + c1;
      const fPeak = (den ? peakK + 0.5 * (a1 - c1) / den : peakK) * sr / N;
      const pt = spec.pitch, voiced = pt.filter(f => f > 0);
      const stats = [['Strongest frequency', fPeak.toFixed(1) + ' Hz'], ['Its note', noteOf(fPeak)]];
      if (voiced.length) {
        const sorted = voiced.slice().sort((x, y) => x - y), med = sorted[sorted.length >> 1];
        const counts = {}; voiced.forEach(f => { const n = noteOf(f).split(' ')[0]; counts[n] = (counts[n] || 0) + 1; });
        const common = Object.entries(counts).sort((x, y) => y[1] - x[1])[0];
        stats.push(['Median pitch', med.toFixed(1) + ' Hz'], ['Pitch note', noteOf(med)], ['Most common note', `${common[0]} (${Math.round(common[1] / voiced.length * 100)}%)`], ['Pitched frames', Math.round(voiced.length / pt.length * 100) + '%']);
      } else stats.push(['Pitch', 'No clear pitch (noise or drums?)']);
      pitch.innerHTML = ''; pitch.append(h.stats(stats));
    }
    const rebuild = () => h.busy(null, async () => { if (!clip) return; await compute(); paint(); });
    [size, zoom].forEach(x => x.addEventListener('change', rebuild));
    [cmap, scale, fmax].forEach(x => x.addEventListener('change', paint)); range.range.addEventListener('input', h.debounce(paint, 80));
    cv.addEventListener('mousemove', e => { if (!spec) return; const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * spec.frames, y = (e.clientY - r.top) / r.height * H; const t = (x * spec.hop + spec.N / 2) / clip.sr, f = yToF(y); readout.textContent = `⏱ ${fmtTime(t)}   ·   〰 ${f.toFixed(0)} Hz (${noteOf(f)})`; });
    cv.addEventListener('click', e => { if (!spec) return; const r = cv.getBoundingClientRect(); au.currentTime = (e.clientX - r.left) / r.width * spec.frames * spec.hop / clip.sr; });
    const loop = () => { if (spec) { const x = au.currentTime * clip.sr / spec.hop / spec.frames * cv.getBoundingClientRect().width; playhead.style.left = x + 'px'; } if (!au.paused) raf = requestAnimationFrame(loop); };
    au.onplay = () => { raf = requestAnimationFrame(loop); }; au.onseeked = loop;
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' },
      h.card(h.row(h.field('FFT size (detail)', size), h.field('Colors', cmap), h.field('Frequency scale', scale), h.field('Show', fmax), h.field('Zoom', zoom)), range),
      h.card(h.el('div', { style: 'display:flex;gap:6px' }, axis, scroller), readout, au, h.el('div', { style: 'height:8px' }),
        h.row(h.btn('⬇️ Save image (PNG)', async () => h.download(await h.toBlob(cv), h.baseName(file.name) + '-spectrogram.png'), 'primary'))),
      h.card(h.el('h3', { class: 'mm-h3' }, '🎯 Dominant pitch'), pitch, h.el('p', { class: 'mm-muted', style: 'margin:8px 0 0' }, 'Measured across the whole file. For a sung, hummed or played note it shows the musical note and how many cents sharp (+) or flat (−) it is.')));
    root.append(h.drop({ accept: 'audio/*,video/*', label: 'Drop an audio file', onFiles: ([f]) => h.busy(null, async () => {
      clip = await decode(f); file = f; work.hidden = false; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); au.src = url;
      const maxSec = 600; if (dur(clip) > maxSec) { clip = sliceClip(clip, 0, maxSec); h.toast('Showing the first 10 minutes'); }
      await compute(); paint();
    }) }), work, h.note('🌈 Low sounds are at the bottom, high sounds at the top; brighter means louder. Uses an FFT written for this site.'));
    return () => { cancelAnimationFrame(raf); au.pause(); if (url) URL.revokeObjectURL(url); };
  });


  /* ---------------- WebM duration fixer (MediaRecorder leaves Duration out, which breaks seeking) ---------------- */
  M.fixWebm = async (blob, durMs) => {
    if (!/webm|matroska/.test(blob.type) || !(durMs > 0)) return blob;
    try {
      const b = new Uint8Array(await blob.arrayBuffer());
      const idAt = p => { const f = b[p]; let len = 1, m = 0x80; while (len <= 4 && !(f & m)) { len++; m >>= 1; } let v = 0; for (let i = 0; i < len; i++) v = v * 256 + b[p + i]; return { len, v }; };
      const vint = p => { const f = b[p]; let len = 1, m = 0x80; while (len <= 8 && !(f & m)) { len++; m >>= 1; } let v = f & (m - 1), ones = v === m - 1; for (let i = 1; i < len; i++) { v = v * 256 + b[p + i]; if (b[p + i] !== 255) ones = false; } return { len, v, unknown: ones }; };
      let p = 0, id = idAt(p); if (id.v !== 0x1A45DFA3) return blob;
      let s = vint(p + id.len); p += id.len + s.len + s.v;
      id = idAt(p); if (id.v !== 0x18538067) return blob;
      const segSizePos = p + id.len, seg = vint(segSizePos), segData = segSizePos + seg.len, segEnd = seg.unknown ? b.length : Math.min(b.length, segData + seg.v);
      let q = segData;
      while (q < segEnd) {
        const cid = idAt(q), cs = vint(q + cid.len), ds = q + cid.len + cs.len;
        if (cid.v === 0x114D9B74) return blob; // has a SeekHead: leave it alone
        if (cid.v === 0x1549A966) {
          const end = ds + cs.v; let r = ds, scale = 1e6, durPos = -1, durLen = 0;
          while (r < end) { const e = idAt(r), es = vint(r + e.len), d = r + e.len + es.len; if (e.v === 0x2AD7B1) { let v = 0; for (let i = 0; i < es.v; i++) v = v * 256 + b[d + i]; scale = v; } if (e.v === 0x4489) { durPos = d; durLen = es.v; } r = d + es.v; }
          const val = durMs * 1e6 / scale, dv = new DataView(b.buffer);
          if (durPos >= 0) { if (durLen === 8) dv.setFloat64(durPos, val); else if (durLen === 4) dv.setFloat32(durPos, val); return new Blob([b], { type: blob.type }); }
          const durEl = new Uint8Array(11); durEl.set([0x44, 0x89, 0x88]); new DataView(durEl.buffer).setFloat64(3, val);
          const head = new Uint8Array(12); head.set([0x15, 0x49, 0xA9, 0x66, 0x01]); let x = cs.v + 11; for (let i = 11; i >= 5; i--) { head[i] = x & 255; x = Math.floor(x / 256); }
          if (!seg.unknown) { let nv = seg.v + (12 + cs.v + 11) - (end - q); for (let i = seg.len - 1; i >= 0; i--) { b[segSizePos + i] = nv & 255; nv = Math.floor(nv / 256); } b[segSizePos] |= 0x80 >> (seg.len - 1); }
          return new Blob([b.subarray(0, q), head, b.subarray(ds, end), durEl, b.subarray(end)], { type: blob.type });
        }
        if (cs.unknown) break;
        q = ds + cs.v;
      }
    } catch (e) { console.warn('webm fix skipped', e); }
    return blob;
  };
  /** MediaRecorder mime types this browser supports */
  M.mimes = kind => {
    if (!window.MediaRecorder) return [];
    const list = kind === 'audio'
      ? [['audio/webm;codecs=opus', 'WebM (Opus)'], ['audio/mp4;codecs=mp4a.40.2', 'M4A (AAC)'], ['audio/mp4', 'M4A'], ['audio/ogg;codecs=opus', 'Ogg (Opus)'], ['audio/webm', 'WebM']]
      : [['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'MP4 (H.264 + AAC)'], ['video/mp4;codecs=avc1,opus', 'MP4 (H.264 + Opus)'], ['video/mp4', 'MP4'], ['video/webm;codecs=vp9,opus', 'WebM (VP9 + Opus)'], ['video/webm;codecs=vp8,opus', 'WebM (VP8 + Opus)'], ['video/webm;codecs=av01,opus', 'WebM (AV1 + Opus)'], ['video/webm', 'WebM']];
    const ok = list.filter(([m]) => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } });
    return ok.filter(([m, l]) => !(/^(MP4|M4A|WebM)$/.test(l) && ok.some(([m2, l2]) => l2 !== l && l2.startsWith(l))));
  };
  M.extFor = mime => /mp4/.test(mime) ? (/^audio/.test(mime) ? 'm4a' : 'mp4') : /ogg/.test(mime) ? 'ogg' : /mpeg|mp3/.test(mime) ? 'mp3' : /wav/.test(mime) ? 'wav' : /quicktime/.test(mime) ? 'mov' : 'webm';

  /* ================= lazily loaded parts ================= */
  const lazy = (part, ids) => ids.forEach(id => MM.tool(id, async (root, h) => {
    await h.loadScript('tools/media-' + part + '.js');
    if (!M.impl[id]) throw new Error('Tool part missing: ' + id);
    return M.impl[id](root, h);
  }));
  lazy('live', ['tone-generator', 'noise-generator', 'frequency-sweep', 'binaural-beats', 'dtmf-generator', 'metronome', 'screen-recorder', 'webcam-recorder', 'voice-recorder', 'webcam-photo']);
  lazy('video', ['video-inspector', 'video-frames', 'video-thumbnails', 'video-to-gif', 'video-trim', 'video-crop', 'video-compress', 'video-resize', 'mute-video', 'video-rotate', 'video-speed', 'video-converter']);
  lazy('gif', ['gif-frames', 'gif-maker-media']);
})();
