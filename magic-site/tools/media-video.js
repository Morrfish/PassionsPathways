/* Mr. Morris' Magic Site: Video & Audio, video part.
 * Engines: WebCodecs via mediabunny (demux, decode, transform, encode, mux; faster than real time),
 * with <video> + canvas + MediaRecorder (real time) as the automatic fallback.
 * Also: seek-and-grab for frames, container parsers for the inspector. */
(function () {
  'use strict';
  const M = window.MMMedia, I = M.impl;
  const { fmtTime, parseTime, sl, progress, yieldUI } = M;

  /* ---------------- video helpers ---------------- */
  const once = (el, ev, ms = 8000) => new Promise((res, rej) => {
    const t = setTimeout(() => { cleanup(); res('timeout'); }, ms);
    const ok = () => { cleanup(); res(ev); }, bad = () => { cleanup(); rej(new Error('This browser can’t play that video. Try MP4 (H.264) or WebM.')); };
    const cleanup = () => { clearTimeout(t); el.removeEventListener(ev, ok); el.removeEventListener('error', bad); };
    el.addEventListener(ev, ok); el.addEventListener('error', bad);
  });
  async function loadVideo(src, { muted = true } = {}) {
    const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.muted = muted;
    const url = typeof src === 'string' ? src : URL.createObjectURL(src); v.src = url;
    await once(v, 'loadedmetadata', 20000);
    if (!isFinite(v.duration)) { v.currentTime = 1e7; await once(v, 'durationchange', 4000).catch(() => {}); v.currentTime = 0; await once(v, 'seeked', 4000).catch(() => {}); }
    if (!v.videoWidth) { await once(v, 'loadeddata', 4000).catch(() => {}); }
    v._url = url;
    return v;
  }
  const seek = (v, t) => new Promise(res => {
    const target = Math.max(0, Math.min(t, (v.duration || 0) - 0.001));
    if (Math.abs(v.currentTime - target) < 1e-4 && v.readyState >= 2) return res();
    let doneF = false; const done = () => { if (doneF) return; doneF = true; v.removeEventListener('seeked', done); clearTimeout(to); if (v.requestVideoFrameCallback) { let fired = false; v.requestVideoFrameCallback(() => { fired = true; res(); }); setTimeout(() => !fired && res(), 120); } else setTimeout(res, 30); };
    const to = setTimeout(done, 4000);
    v.addEventListener('seeked', done); v.currentTime = target;
  });
  const even = n => Math.max(2, Math.round(n / 2) * 2);
  M.loadVideo = loadVideo; M.seek = seek;

  /** Re-encode a video with transforms. Plays it in real time through a canvas into MediaRecorder. */
  async function transcode(file, o, ui) {
    const v = await loadVideo(file, { muted: !!o.mute });
    const start = Math.max(0, o.start || 0), end = Math.min(v.duration, o.end ?? v.duration);
    if (!(end > start)) throw new Error('The end time must be after the start time.');
    const vw = v.videoWidth, vh = v.videoHeight;
    const cr = o.crop || { x: 0, y: 0, w: vw, h: vh };
    const rot = ((o.rotate || 0) % 360 + 360) % 360, side = rot === 90 || rot === 270;
    const baseW = side ? cr.h : cr.w, baseH = side ? cr.w : cr.h;
    const W = even(o.outW || baseW), H = even(o.outH || baseH);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const dw = side ? H : W, dh = side ? W : H; // box in pre-rotation space
    let rx = -dw / 2, ry = -dh / 2, rw = dw, rh = dh;
    if (o.fit === 'contain' || o.fit === 'cover') { const k = (o.fit === 'contain' ? Math.min : Math.max)(dw / cr.w, dh / cr.h); rw = cr.w * k; rh = cr.h * k; rx = -rw / 2; ry = -rh / 2; }
    const draw = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = o.bg || '#000'; g.fillRect(0, 0, W, H);
      g.translate(W / 2, H / 2); g.rotate(rot * Math.PI / 180); g.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1);
      g.drawImage(v, cr.x, cr.y, cr.w, cr.h, rx, ry, rw, rh);
    };
    const fps = o.fps || 30;
    const stream = cv.captureStream(fps);
    let actx = null;
    if (!o.mute) {
      actx = new AudioContext(); const src = actx.createMediaElementSource(v), dest = actx.createMediaStreamDestination(); src.connect(dest);
      stream.addTrack(dest.stream.getAudioTracks()[0]);
    }
    const rate = o.rate || 1; v.playbackRate = rate; v.preservesPitch = v.mozPreservesPitch = v.webkitPreservesPitch = o.keepPitch !== false;
    await seek(v, start); draw();
    if (ui && ui.host) { ui.host.innerHTML = ''; cv.style.cssText = 'max-width:100%;max-height:360px;border-radius:10px;border:2.5px solid var(--line);background:#000;display:block;margin:0 auto'; v.style.cssText = 'position:absolute;width:2px;height:2px;opacity:0.01;pointer-events:none'; ui.host.append(cv, v); }
    const chunks = []; const rec = new MediaRecorder(stream, Object.assign(o.mime ? { mimeType: o.mime } : {}, { videoBitsPerSecond: o.vbps || 4e6, audioBitsPerSecond: o.abps || 128000 }));
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const stopped = new Promise(r => (rec.onstop = r));
    let cancelled = false, finished = false, raf = 0;
    const onVis = () => { if (finished) return; if (document.hidden) { v.pause(); if (rec.state === 'recording') rec.pause(); } else { if (rec.state === 'paused') rec.resume(); v.play(); } };
    document.addEventListener('visibilitychange', onVis);
    if (ui) ui.cancel = () => { cancelled = true; finish(); };
    let resolveDone; const allDone = new Promise(r => (resolveDone = r));
    const finish = () => { if (finished) return; finished = true; cancelAnimationFrame(raf); v.pause(); if (rec.state !== 'inactive') rec.stop(); resolveDone(); };
    const loop = () => {
      if (finished) return;
      draw();
      if (ui && ui.progress) ui.progress((v.currentTime - start) / (end - start));
      if (v.currentTime >= end - 0.01 || v.ended) return finish();
      raf = requestAnimationFrame(loop);
    };
    v.addEventListener('ended', finish);
    rec.start(500);
    try { await v.play(); } catch (e) { finish(); throw new Error('Could not play the video: ' + e.message); }
    raf = requestAnimationFrame(loop);
    await allDone; await stopped;
    document.removeEventListener('visibilitychange', onVis);
    stream.getTracks().forEach(t => t.stop()); if (actx) actx.close();
    URL.revokeObjectURL(v._url); v.remove();
    if (cancelled) return null;
    const type = (rec.mimeType || o.mime || 'video/webm').split(';')[0];
    return M.fixWebm(new Blob(chunks, { type }), (end - start) / rate * 1000);
  }
  M.transcode = transcode;

  /* ---------------- fast engine: WebCodecs + mediabunny (MPL-2.0, vendor/mediabunny/) ---------------- */
  let mbP = null;
  const loadMB = () => mbP || (mbP = import(new URL('vendor/mediabunny/mediabunny.min.mjs', document.baseURI).href).catch(e => { mbP = null; throw e; }));
  const wcOK = () => typeof VideoEncoder === 'function' && typeof VideoDecoder === 'function' && typeof AudioEncoder === 'function' && typeof VideoFrame === 'function' && typeof OffscreenCanvas === 'function' && window.isSecureContext !== false;
  let wcList = null;
  /** output formats the fast engine can write here: [value 'wc:<container>:<videoCodec>:<audioCodec>', label] */
  async function wcFormats() {
    if (wcList) return wcList;
    if (!wcOK()) return (wcList = []);
    try {
      const mb = await loadMB(), out = [];
      const v = c => mb.canEncodeVideo(c, { width: 1280, height: 720, bitrate: 2e6 }).catch(() => false);
      const a = c => mb.canEncodeAudio(c, { numberOfChannels: 2, sampleRate: 48000, bitrate: 128000 }).catch(() => false);
      const aac = await a('aac'), opus = await a('opus');
      const am = aac ? 'aac' : opus ? 'opus' : 'none';
      if (await v('avc')) out.push([`wc:mp4:avc:${am}`, `MP4 (H.264 + ${aac ? 'AAC' : opus ? 'Opus' : 'no sound'})`]);
      if (await v('vp9')) out.push([`wc:webm:vp9:${opus ? 'opus' : 'none'}`, 'WebM (VP9 + Opus)']);
      if (await v('vp8')) out.push([`wc:webm:vp8:${opus ? 'opus' : 'none'}`, 'WebM (VP8 + Opus)']);
      if (await v('av1')) out.push([`wc:webm:av1:${opus ? 'opus' : 'none'}`, 'WebM (AV1 + Opus, slow)']);
      return (wcList = out);
    } catch (e) { console.warn('WebCodecs engine unavailable', e); return (wcList = []); }
  }
  M.wcFormats = wcFormats;
  class NeedFallback extends Error {}
  /** Rotation r (clockwise) applied after flips in source space -> mediabunny's rotate-then-flip. */
  function rotFlip(rot, fh, fv) {
    rot = ((rot || 0) % 360 + 360) % 360;
    if (fh && fv) return { rotate: (rot + 180) % 360, flip: false };
    if (fh) return { rotate: (360 - rot) % 360, flip: true };
    if (fv) return { rotate: (360 - (rot + 180) % 360) % 360, flip: true };
    return { rotate: rot, flip: false };
  }
  /** Transcode with WebCodecs. Same options as transcode() plus mime 'wc:...', fastTrim, rate/keepPitch. */
  async function wcTranscode(file, o, ui) {
    const mb = await loadMB();
    const [, cont, vcodec, acodec0] = o.mime.split(':'); const acodec = acodec0 === 'none' ? null : acodec0;
    let input, vt;
    try { input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS }); vt = await input.getPrimaryVideoTrack(); }
    catch (e) { throw new NeedFallback('the fast engine can’t read this file type (' + (e.message || e) + ')'); }
    if (!vt) throw new NeedFallback('no video track was found by the fast engine');
    if (!(await vt.canDecode().catch(() => false))) throw new NeedFallback(`this browser’s WebCodecs can’t decode ${vt.codec || 'this'} video`);
    const at = o.mute ? null : await input.getPrimaryAudioTrack();
    const total = await input.computeDuration();
    const start = Math.max(0, o.start || 0), end = Math.min(total, o.end ?? total);
    if (!(end > start)) throw new Error('The end time must be after the start time.');
    const rate = o.rate || 1, speed = Math.abs(rate - 1) > 1e-6;
    const fastTrim = !!o.fastTrim;
    let container = cont;
    if (fastTrim) container = /^(avc|hevc)$/.test(vt.codec) ? 'mp4' : /^(vp8|vp9)$/.test(vt.codec) ? 'webm' : vt.codec === 'av1' ? 'webm' : cont;
    const output = new mb.Output({ format: container === 'mp4' ? new mb.Mp4OutputFormat({ fastStart: 'in-memory' }) : new mb.WebMOutputFormat(), target: new mb.BufferTarget() });
    const W = o.outW ? even(o.outW) : 0, H = o.outH ? even(o.outH) : 0;
    const video = { allowTransformationMetadata: false };
    if (!fastTrim) {
      Object.assign(video, { codec: vcodec, forceTranscode: !o.copy, hardwareAcceleration: 'no-preference' });
      if (o.vbps && !o.copy) video.bitrate = Math.round(o.vbps);
      const rf = rotFlip(o.rotate, o.flipH, o.flipV); if (rf.rotate) video.rotate = rf.rotate; if (rf.flip) video.flip = true;
      if (o.crop) video.crop = { left: o.crop.x, top: o.crop.y, width: o.crop.w, height: o.crop.h };
      const fit = o.fit === 'stretch' || !o.fit ? 'fill' : o.fit;
      const bg = (o.bg || '#000000').toLowerCase();
      if (W && H && fit === 'contain' && !/^#0{3}(0{3})?$/.test(bg)) {
        // letterbox with a custom bar color: draw each frame ourselves
        const cv = new OffscreenCanvas(W, H), g = cv.getContext('2d');
        video.processedWidth = W; video.processedHeight = H;
        video.process = smp => { g.fillStyle = bg; g.fillRect(0, 0, W, H); smp.drawWithFit(g, { fit: 'contain' }); return new mb.VideoSample(new VideoFrame(cv, { timestamp: smp.microsecondTimestamp, duration: smp.microsecondDuration || undefined })); };
      } else if (W && H) Object.assign(video, { width: W, height: H, fit });
      if (o.fps && !speed) video.frameRate = o.fps;
      if (speed) {
        // retime frames onto an even grid: drops frames when faster, repeats them when slower
        const step = 1 / (o.fps || 30); let next = 0;
        video.process = smp => {
          const t0 = smp.timestamp / rate, t1 = (smp.timestamp + (smp.duration || step * rate)) / rate, outs = [];
          while (next < t1 - 1e-9) { if (next >= t0 - step) { const c = smp.clone(); c.setTimestamp(next); c.setDuration(step); outs.push(c); } next += step; if (outs.length > 600) break; }
          return outs.length ? outs : null;
        };
      }
    }
    const audio = !at ? { discard: true } : speed ? { discard: true } : fastTrim ? {} : { forceTranscode: !!o.abpsForce };
    if (at && !speed && !fastTrim && acodec) {
      const fmtOk = container === 'mp4' ? ['aac', 'opus', 'mp3', 'flac', 'ac3', 'eac3', 'pcm-s16'] : ['opus', 'vorbis'];
      if (o.abpsForce || !fmtOk.includes(at.codec)) { audio.codec = acodec; audio.bitrate = o.abps || 128000; }
    }
    const conv = await mb.Conversion.init({ input, output, video, audio, trim: { start, end }, tracks: 'primary', showWarnings: false, composable: !!(speed && at),
      copy: fastTrim ? { mode: 'preferred', boundaryPolicy: 'expand', shiftTolerance: Infinity } : {} });
    if (!conv.isValid) throw new NeedFallback('the fast engine can’t convert this file here (' + conv.discardedTracks.map(d => d.reason).join(', ') + ')');
    if (!conv.utilizedTracks.some(t => t.type === 'video')) throw new NeedFallback('the fast engine can’t handle this video track (' + (conv.discardedTracks.map(d => d.reason).join(', ') || 'unknown reason') + ')');
    let cancelled = false;
    if (ui) ui.cancel = () => { cancelled = true; conv.cancel().catch(() => {}); };
    const report = f => ui && ui.progress && ui.progress(Math.max(0, Math.min(1, f)));
    conv.onProgress = p => report(speed && at ? 0.25 + p * 0.75 : p);
    try {
      if (speed && at) {
        // speed change with sound: re-time the soundtrack ourselves, encode it alongside the converted video
        if (!acodec) throw new NeedFallback('this browser can’t encode audio with WebCodecs');
        const sink = new mb.AudioBufferSink(at); const bufs = []; let sr = 0, nch = 0, len = 0;
        for await (const wb of sink.buffers(start, end)) { if (cancelled) return null; const ab = wb.buffer; sr = ab.sampleRate; nch = Math.max(nch, ab.numberOfChannels); bufs.push(ab); len += ab.length; report(0.1 * (wb.timestamp - start) / (end - start)); }
        let clip = M.blank(sr || 48000, Math.min(2, nch || 1), Math.max(1, len)); let pos = 0;
        for (const ab of bufs) { for (let c = 0; c < clip.ch.length; c++) clip.ch[c].set(ab.getChannelData(Math.min(c, ab.numberOfChannels - 1)), pos); pos += ab.length; }
        clip = o.keepPitch !== false ? await M.wsola(clip, rate, f => report(0.1 + f * 0.15)) : await M.renderRate(clip, rate);
        const asrc = new mb.AudioBufferSource({ codec: acodec, bitrate: o.abps || 128000 });
        output.addAudioTrack(asrc);
        await output.start();
        const feed = async () => { const n = clip.ch[0].length, B = clip.sr; for (let i = 0; i < n && !cancelled; i += B) await asrc.add(M.toAudioBuffer({ sr: clip.sr, ch: clip.ch.map(x => x.subarray(i, Math.min(n, i + B))) })); asrc.close(); };
        await Promise.all([conv.execute(), feed()]);
        if (cancelled) { await output.cancel().catch(() => {}); return null; }
        await output.finalize();
      } else await conv.execute();
    } catch (e) {
      if (cancelled || (mb.ConversionCanceledError && e instanceof mb.ConversionCanceledError)) return null;
      throw e;
    }
    if (cancelled) return null;
    return new Blob([output.target.buffer], { type: container === 'mp4' ? 'video/mp4' : 'video/webm' });
  }
  M.wcTranscode = wcTranscode;

  /* ---------------- shared video page ---------------- */
  const QUALITY = [['high', 'High quality'], ['medium', 'Balanced'], ['low', 'Small file']];
  const bppOf = q => ({ high: 0.14, medium: 0.07, low: 0.035 }[q] || 0.07);
  function videoPage(root, h, cfg) {
    const ctx = { file: null, v: null, w: 0, h: 0, dur: 0 };
    const mimes = M.mimes('video');
    if (!mimes.length && !wcOK()) { root.append(h.note('😕 This browser can’t encode video (WebCodecs and MediaRecorder are both missing). Try a current Chrome, Edge, Firefox or Safari.', 'err')); return; }
    const preview = h.el('video', { controls: true, playsInline: true, style: 'width:100%;max-height:420px;background:#000;border-radius:10px;display:block' });
    const stats = h.stats();
    const pickDef = list => (list.find(m => /mp4/.test(m[0])) || list.find(m => /webm/.test(m[0])) || list[0] || [''])[0];
    const fmt = h.select(mimes, mimes.length ? (mimes.find(m => cfg.preferMp4 ? /mp4/.test(m[0]) : /webm/.test(m[0])) || mimes[0])[0] : null);
    const quality = h.select(QUALITY, cfg.quality || 'high');
    const fps = h.select([['30', '30 fps'], ['24', '24 fps'], ['60', '60 fps'], ['15', '15 fps']], '30');
    const engineNote = h.note('⏱️ Videos are re-encoded by your browser in real time, so a 1-minute clip takes about 1 minute. Keep this tab open and visible while it works.');
    let fast = false;
    const ready = wcFormats().then(list => {
      if (!list.length) { if (wcOK() === false) engineNote.append(' (This browser has no WebCodecs, so the faster engine is off.)'); return; }
      fast = true; fmt.innerHTML = ''; list.forEach(([v, l]) => fmt.append(h.el('option', { value: v }, l))); fmt.value = pickDef(list);
      fps.prepend(h.el('option', { value: '0' }, 'Same as the original')); fps.value = cfg.fpsDefault || '0';
      engineNote.className = 'mm-note ok';
      engineNote.textContent = '⚡ Fast mode: your browser’s built-in video encoder (WebCodecs) does the work, usually several times faster than real time. MP4 is the default; WebM is the alternative. If a file can’t be handled this way, the tool switches to real-time recording by itself.';
      cfg.onFast && cfg.onFast(ctx);
    });
    ctx.preview = preview;
    const ctl = cfg.controls ? cfg.controls(h, ctx) : { el: null, get: () => ({}) };
    const prog = progress(h); const live = h.el('div', { style: 'position:relative' });
    const result = h.el('div');
    let job = null, outUrl = null;
    const cancelBtn = h.btn('✖ Cancel', () => { if (job) { job.cancelled = true; job.cancel && job.cancel(); } }, 'small danger'); cancelBtn.hidden = true;
    const go = h.btn(cfg.action || '🎬 Make video', () => h.busy(go, run), 'primary');
    const outBox = h.card(h.el('h3', { class: 'mm-h3' }, '⚙️ Settings'), ctl.el, h.el('div', { style: 'height:10px' }),
      h.row(h.field('Format', fmt), cfg.noQuality ? null : h.field('Quality', quality), h.field('Frame rate', fps)), h.el('div', { style: 'height:12px' }),
      h.row(go, cancelBtn), h.el('div', { style: 'height:8px' }), prog, live);
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' }, h.card(h.el('h3', { class: 'mm-h3' }, '🎞️ Your video'), stats, h.el('div', { style: 'height:10px' }), cfg.customPreview ? null : preview, cfg.previewExtra ? cfg.previewExtra(h, ctx) : null), outBox, result);
    root.append(h.drop({ accept: 'video/*,.mkv,.mov,.m4v', label: cfg.label || 'Drop a video (MP4, WebM, MOV…)', onFiles: ([f]) => h.busy(null, () => load(f)) }), work,
      engineNote, ...(cfg.tips || []).map(t => h.note(t)));
    async function load(f) {
      const v = await loadVideo(f);
      if (ctx.v) URL.revokeObjectURL(ctx.v._url);
      Object.assign(ctx, { file: f, v, w: v.videoWidth, h: v.videoHeight, dur: v.duration, srcBps: f.size * 8 / v.duration });
      preview.src = v._url; result.innerHTML = '';
      stats.set([['Length', fmtTime(v.duration)], ['Size', v.videoWidth + ' × ' + v.videoHeight], ['File', h.fmtBytes(f.size)], ['Bitrate', Math.round(ctx.srcBps / 1000) + ' kbps']]);
      work.hidden = false; cfg.onLoad && cfg.onLoad(ctx, h);
      ctx.srcCodec = null;
      ready.then(async () => {
        if (!fast) return;
        try {
          const mb = await loadMB(); const inp = new mb.Input({ source: new mb.BlobSource(f), formats: mb.ALL_FORMATS }); const vt = await inp.getPrimaryVideoTrack();
          ctx.srcCodec = vt && vt.codec;
          if (cfg.matchSource && ctx.srcCodec) { const opt = [...fmt.options].find(x => x.value.split(':')[2] === ctx.srcCodec); if (opt) fmt.value = opt.value; }
        } catch { /* the real run reports problems */ }
      });
    }
    async function run() {
      if (!ctx.file) throw new Error('Choose a video first.');
      await ready;
      const o = Object.assign({ mime: fmt.value, fps: +fps.value }, ctl.get());
      const outW = o.outW || ((o.rotate === 90 || o.rotate === 270) ? (o.crop ? o.crop.h : ctx.h) : (o.crop ? o.crop.w : ctx.w));
      const outH = o.outH || ((o.rotate === 90 || o.rotate === 270) ? (o.crop ? o.crop.w : ctx.w) : (o.crop ? o.crop.h : ctx.h));
      if (!o.vbps) o.vbps = Math.round(Math.min(25e6, Math.max(400e3, outW * outH * (+fps.value || 30) * bppOf(quality.value))));
      preview.pause(); prog.set(0, 'Starting…'); cancelBtn.hidden = false;
      const t0 = performance.now(); let how = '';
      job = { host: live, progress: f => prog.set(f, `${how === 'fast' ? '⚡ Converting' : 'Encoding'}… ${Math.round(f * 100)}%`) };
      const viaRecorder = async why => {
        if (!mimes.length) throw new Error('This video can’t be processed in this browser' + (why ? ': ' + why : '.'));
        if (why) live.before(h.note('ℹ️ Switched to real-time mode because ' + why + '. This takes about as long as the video plays.', 'warn'));
        const want = /^wc:mp4/.test(o.mime) ? /mp4/ : /webm/;
        const o2 = Object.assign({}, o, { mime: /^wc:/.test(o.mime) ? (mimes.find(m => want.test(m[0])) || mimes[0])[0] : o.mime, fps: o.fps || 30 });
        how = 'live'; return transcode(ctx.file, o2, job);
      };
      try {
        let blob;
        if (fast && /^wc:/.test(o.mime)) {
          how = 'fast';
          try { blob = await wcTranscode(ctx.file, o, job); }
          catch (e) {
            if (e instanceof NeedFallback) { console.warn(e); blob = await viaRecorder(e.message); }
            else if (!job || job.cancelled) throw e;
            else { console.warn('fast engine failed', e); blob = await viaRecorder('the fast engine hit a problem (' + (e.message || e) + ')'); }
          }
        } else blob = await viaRecorder('');
        if (!blob) { h.toast('Cancelled'); return; }
        if (!blob.size) throw new Error('The browser produced an empty file. Try another format.');
        prog.done(); live.innerHTML = '';
        if (outUrl) URL.revokeObjectURL(outUrl); outUrl = URL.createObjectURL(blob);
        const name = h.baseName(ctx.file.name) + '-' + (cfg.suffix || 'edited') + '.' + M.extFor(blob.type);
        const saved = 1 - blob.size / ctx.file.size;
        result.innerHTML = '';
        result.append(h.card(h.el('h3', { class: 'mm-h3' }, '✅ Done'),
          h.stats([['New size', h.fmtBytes(blob.size)], [saved >= 0 ? 'Smaller by' : 'Bigger by', Math.abs(Math.round(saved * 100)) + '%'], ['Took', ((performance.now() - t0) / 1000).toFixed(1) + ' s'], ['Format', blob.type], ['Engine', how === 'fast' ? '⚡ WebCodecs' : 'Real-time']]),
          h.el('div', { style: 'height:10px' }), h.el('video', { src: outUrl, controls: true, playsInline: true, style: 'width:100%;max-height:420px;background:#000;border-radius:10px' }),
          h.el('div', { style: 'height:10px' }), h.row(h.btn('⬇️ Download ' + name, () => h.download(blob, name), 'primary'))));
      } finally { cancelBtn.hidden = true; job = null; prog.done(); }
    }
    return () => { if (job && job.cancel) job.cancel(); if (ctx.v) URL.revokeObjectURL(ctx.v._url); if (outUrl) URL.revokeObjectURL(outUrl); };
  }

  /* ---------------- trim ---------------- */
  I['video-trim'] = (root, h) => videoPage(root, h, {
    suffix: 'trimmed', action: '✂️ Trim video',
    controls: (h, ctx) => {
      const a = h.input({ value: '0:00.00', style: 'max-width:130px' }), b = h.input({ value: '', style: 'max-width:130px' });
      const len = h.el('div', { class: 'mm-muted', style: 'font-weight:700' });
      const upd = () => { const s = parseTime(a.value) || 0, e = parseTime(b.value); len.textContent = isFinite(e) && e > s ? 'Clip length: ' + fmtTime(e - s) : 'Set an end time after the start.'; };
      const prevV = () => ctx.preview;
      const setA = h.btn('⬅ Start = current frame', () => { const v = prevV(); if (v) { a.value = fmtTime(v.currentTime); upd(); } }, 'small');
      const setB = h.btn('End = current frame ➡', () => { const v = prevV(); if (v) { b.value = fmtTime(v.currentTime); upd(); } }, 'small');
      const play = h.btn('▶ Preview the clip', () => { const v = prevV(); if (!v) return; const s = parseTime(a.value) || 0, e = parseTime(b.value) || ctx.dur; v.currentTime = s; v.play(); const chk = () => { if (v.currentTime >= e) v.pause(); else if (!v.paused) requestAnimationFrame(chk); }; requestAnimationFrame(chk); }, 'small');
      a.oninput = b.oninput = upd;
      ctx.onLoaded = () => { a.value = fmtTime(0); b.value = fmtTime(ctx.dur); upd(); };
      const quick = h.check('⚡ Quick trim: copy without re-encoding (instant, same quality; starts at the nearest keyframe at or before your start time, and keeps the original format)', false);
      quick.hidden = true; ctx.quick = quick;
      return { el: h.el('div', null, h.el('p', { class: 'mm-muted', style: 'margin:0 0 8px' }, 'Play or scrub the video above, then use the buttons to mark where the clip starts and ends.'),
        h.row(h.field('Start', a), h.field('End', b), setA, setB, play), len, quick), get: () => ({ start: parseTime(a.value) || 0, end: parseTime(b.value) || ctx.dur, fastTrim: !quick.hidden && quick.input.checked }) };
    },
    onLoad: ctx => ctx.onLoaded(),
    onFast: ctx => { ctx.quick.hidden = false; },
  });

  /* ---------------- crop ---------------- */
  I['video-crop'] = (root, h) => {
    let box = null, frame = null, aspect = 1, zoom = 1, pos = { cx: 0.5, cy: 0.5 };
    const st = {};
    return videoPage(root, h, {
      suffix: 'cropped', action: '✂️ Crop video', customPreview: true,
      previewExtra: (h, ctx) => {
        frame = h.el('video', { playsInline: true, muted: true, style: 'width:100%;display:block' });
        box = h.el('div', { style: 'position:absolute;border:3px dashed var(--gold);box-shadow:0 0 0 9999px rgba(20,2,40,.55);cursor:move;touch-action:none' });
        const stage = h.el('div', { style: 'position:relative;overflow:hidden;border-radius:10px;max-width:720px;margin:0 auto;background:#000' }, frame, box);
        const scrub = h.range({ min: 0, max: 1000, value: 0 });
        scrub.oninput = () => { if (ctx.dur) frame.currentTime = +scrub.value / 1000 * ctx.dur; };
        let drag = null;
        box.onpointerdown = e => { box.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, cx: pos.cx, cy: pos.cy }; };
        box.onpointermove = e => { if (!drag) return; const r = stage.getBoundingClientRect(); pos.cx = drag.cx + (e.clientX - drag.x) / r.width; pos.cy = drag.cy + (e.clientY - drag.y) / r.height; place(); };
        box.onpointerup = () => (drag = null);
        st.ctx = ctx; st.stage = stage;
        new ResizeObserver(() => place()).observe(stage);
        return h.el('div', null, stage, h.field('Scrub to pick a frame', scrub), h.el('p', { class: 'mm-muted', style: 'margin:4px 0 0' }, 'Drag the box to choose what stays in the picture.'));
      },
      controls: (h, ctx) => {
        const ar = h.select([['1', '1:1 square (Instagram)'], ['0.5625', '9:16 vertical (Reels, TikTok, Shorts)'], ['0.8', '4:5 portrait (Instagram feed)'], ['1.7778', '16:9 widescreen (YouTube)'], ['1.3333', '4:3 classic'], ['2.35', '2.35:1 cinema']], '1');
        const z = sl(h, 'Crop size', 30, 100, 100, 1, '%');
        const maxH = h.select([['0', 'Keep crop size'], ['1080', 'Max 1080 px tall'], ['720', 'Max 720 px tall']], '1080');
        ar.onchange = () => { aspect = +ar.value; place(); }; z.range.oninput = () => { zoom = z.value / 100; place(); };
        aspect = 1;
        return { el: h.el('div', null, h.row(h.field('Shape', ar), h.field('Output size', maxH)), z), get: () => { const c = cropRect(); let outW = c.w, outH = c.h; const mh = +maxH.value; if (mh && outH > mh) { outW = c.w * mh / c.h; outH = mh; } return { crop: c, outW, outH }; } };
      },
      onLoad: ctx => { frame.src = ctx.v._url; pos = { cx: 0.5, cy: 0.5 }; frame.onloadeddata = place; setTimeout(place, 50); },
    });
    function cropRect() {
      const ctx = st.ctx; const W = ctx.w, H = ctx.h; let cw = W, ch = W / aspect; if (ch > H) { ch = H; cw = H * aspect; }
      cw *= zoom; ch *= zoom; let x = pos.cx * W - cw / 2, y = pos.cy * H - ch / 2;
      x = Math.max(0, Math.min(W - cw, x)); y = Math.max(0, Math.min(H - ch, y)); pos.cx = (x + cw / 2) / W; pos.cy = (y + ch / 2) / H;
      return { x: Math.round(x), y: Math.round(y), w: even(cw) > W ? W : even(cw), h: even(ch) > H ? H : even(ch) };
    }
    function place() { if (!st.ctx || !st.ctx.w || !box) return; const c = cropRect(), r = st.stage.clientWidth / st.ctx.w; Object.assign(box.style, { left: c.x * r + 'px', top: c.y * r + 'px', width: c.w * r + 'px', height: c.h * r + 'px' }); }
  };

  /* ---------------- compress ---------------- */
  I['video-compress'] = (root, h) => videoPage(root, h, {
    suffix: 'compressed', action: '🗜️ Compress', noQuality: true,
    controls: (h, ctx) => {
      const res = h.select([['0', 'Keep resolution'], ['1080', '1080p'], ['720', '720p (recommended)'], ['480', '480p'], ['360', '360p']], '720');
      const kb = sl(h, 'Video bitrate', 200, 8000, 1500, 50, ' kbps');
      const ab = h.select([['128000', '128 kbps audio'], ['96000', '96 kbps audio'], ['64000', '64 kbps audio'], ['0', 'No audio']], '96000');
      const est = h.el('div', { class: 'mm-note ok' });
      const dims = () => { const t = +res.value; if (!t || !ctx.h) return [ctx.w, ctx.h]; const short = Math.min(ctx.w, ctx.h); if (short <= t) return [ctx.w, ctx.h]; const k = t / short; return [even(ctx.w * k), even(ctx.h * k)]; };
      const suggest = () => { const [w, hh] = dims(); kb.value = Math.max(200, Math.min(8000, Math.round(w * hh * 30 * 0.05 / 1000 / 50) * 50)); upd(); };
      const upd = () => { if (!ctx.dur) return; const [w, hh] = dims(); const bytes = (kb.value * 1000 + +ab.value) * ctx.dur / 8; est.textContent = `Output about ${w}×${hh}, roughly ${h.fmtBytes(bytes)} (was ${h.fmtBytes(ctx.file.size)}).`; };
      res.onchange = suggest; kb.range.addEventListener('input', upd); ab.onchange = upd; ctx.onLoaded = suggest;
      return { el: h.el('div', null, h.row(h.field('Resolution', res), h.field('Audio', ab)), kb, est), get: () => { const [w, hh] = dims(); return { outW: w, outH: hh, vbps: kb.value * 1000, abps: +ab.value || 64000, abpsForce: true, mute: !+ab.value }; } };
    },
    onLoad: ctx => ctx.onLoaded(),
    tips: ['💡 For sharing in class chats or email, 720p at about 1,500 kbps looks good and is usually much smaller.'],
  });

  /* ---------------- resize ---------------- */
  I['video-resize'] = (root, h) => videoPage(root, h, {
    suffix: 'resized', action: '📐 Resize',
    controls: (h, ctx) => {
      const W = h.num({ value: 1280, min: 16, max: 7680, step: 2 }), H = h.num({ value: 720, min: 16, max: 4320, step: 2 }), lock = h.check('Keep proportions', true);
      const fit = h.select([['stretch', 'Stretch to fit'], ['contain', 'Fit inside (add bars)'], ['cover', 'Fill (crop the edges)']], 'contain');
      const bg = h.color('#000000');
      const presets = h.row(...[['1080p', 1920, 1080], ['720p', 1280, 720], ['480p', 854, 480], ['360p', 640, 360], ['Square 1080', 1080, 1080], ['Vertical 1080×1920', 1080, 1920]].map(([l, w, hh]) => h.btn(l, () => { W.value = w; H.value = hh; lock.input.checked = false; }, 'small')),
        h.btn('50%', () => { W.value = even(ctx.w / 2); H.value = even(ctx.h / 2); }, 'small'));
      W.oninput = () => { if (lock.input.checked && ctx.w) H.value = even(+W.value * ctx.h / ctx.w); };
      H.oninput = () => { if (lock.input.checked && ctx.h) W.value = even(+H.value * ctx.w / ctx.h); };
      ctx.onLoaded = () => { const k = Math.min(1, 1280 / Math.max(ctx.w, ctx.h)); W.value = even(ctx.w * k); H.value = even(ctx.h * k); };
      return { el: h.el('div', null, presets, h.el('div', { style: 'height:8px' }), h.row(h.field('Width', W), h.field('Height', H), lock), h.row(h.field('If the shape changes', fit), h.field('Bar color', bg))),
        get: () => ({ outW: even(+W.value), outH: even(+H.value), fit: fit.value, bg: bg.value }) };
    },
    onLoad: ctx => ctx.onLoaded(),
  });

  /* ---------------- mute ---------------- */
  I['mute-video'] = (root, h) => videoPage(root, h, {
    suffix: 'silent', action: '🔇 Remove audio', matchSource: true,
    controls: () => ({ el: h.el('p', { class: 'mm-muted', style: 'margin:0' }, 'The picture is kept and the sound track is left out completely. In fast mode, if you keep the video’s own format the picture is copied without re-encoding, so it’s nearly instant.'), get: () => ({ mute: true, copy: true }) }),
  });

  /* ---------------- rotate / flip ---------------- */
  I['video-rotate'] = (root, h) => {
    let rot = 90, fh = false, fv = false; let pv = null;
    const paint = () => { if (pv) pv.style.transform = `rotate(${rot}deg) scale(${fh ? -1 : 1}, ${fv ? -1 : 1})`; lab.textContent = `Rotation ${rot}°${fh ? ' · mirrored' : ''}${fv ? ' · flipped' : ''}`; };
    const lab = h.el('b');
    return videoPage(root, h, {
      suffix: 'rotated', action: '🔄 Rotate video', customPreview: true,
      previewExtra: (h, ctx) => { pv = h.el('video', { controls: true, playsInline: true, style: 'max-width:100%;max-height:320px;transition:transform .25s;background:#000' }); ctx.pv = pv; return h.el('div', { style: 'display:grid;place-items:center;min-height:340px;overflow:hidden' }, pv); },
      controls: () => ({
        el: h.el('div', null, h.row(h.btn('⟲ Left 90°', () => { rot = (rot + 270) % 360; paint(); }), h.btn('⟳ Right 90°', () => { rot = (rot + 90) % 360; paint(); }), h.btn('↻ 180°', () => { rot = (rot + 180) % 360; paint(); }),
          h.btn('⇋ Mirror', () => { fh = !fh; paint(); }), h.btn('⇵ Flip', () => { fv = !fv; paint(); }), h.btn('Reset', () => { rot = 0; fh = fv = false; paint(); }, 'small')), h.el('div', { style: 'height:6px' }), lab),
        get: () => ({ rotate: rot, flipH: fh, flipV: fv }),
      }),
      onLoad: ctx => { ctx.pv.src = ctx.v._url; paint(); },
    });
  };

  /* ---------------- speed ---------------- */
  I['video-speed'] = (root, h) => videoPage(root, h, {
    suffix: 'speed', action: '⏩ Change speed',
    controls: (h, ctx) => {
      const r = sl(h, 'Speed', 0.25, 4, 2, 0.05, v => v.toFixed(2) + '×');
      const keep = h.check('Keep the voice pitch natural', true), mute = h.check('Remove sound', false);
      const info = h.el('div', { class: 'mm-muted', style: 'font-weight:600' });
      const upd = () => { if (ctx.dur) info.textContent = `New length ${fmtTime(ctx.dur / r.value)} (was ${fmtTime(ctx.dur)}).` + (ctx.fast ? '' : ' Encoding takes about the same time as the new length.'); };
      ctx.updSpeed = upd;
      r.range.addEventListener('input', upd); ctx.onLoaded = upd;
      return { el: h.el('div', null, r, h.row(...[0.25, 0.5, 0.75, 1.25, 1.5, 2, 3, 4].map(v => h.btn(v + '×', () => { r.value = v; upd(); }, 'small'))), h.row(keep, mute), info), get: () => ({ rate: r.value, keepPitch: keep.input.checked, mute: mute.input.checked }) };
    },
    onLoad: ctx => ctx.onLoaded(),
    fpsDefault: '30',
    onFast: ctx => { ctx.fast = true; ctx.updSpeed(); },
    tips: ['🐢 Very slow speeds repeat frames (there is no new detail to invent); fast speeds skip frames.'],
  });

  /* ---------------- converter ---------------- */
  I['video-converter'] = (root, h) => videoPage(root, h, {
    suffix: 'converted', action: '🔁 Convert', preferMp4: true,
    controls: (h, ctx) => {
      const list = M.mimes('video').map(m => m[1]).join(' · ');
      const mute = h.check('Leave out the sound', false);
      const p = h.el('p', { class: 'mm-muted', style: 'margin:0 0 6px' }, 'This browser can write: ' + (list || 'nothing yet') + '. Pick one below.');
      ctx.convP = p;
      return { el: h.el('div', null, p, mute), get: () => ({ mute: mute.input.checked, copy: true }) };
    },
    onFast: ctx => { ctx.convP.textContent = 'Pick the format below. When the video already uses that format’s codecs (for example an H.264 MOV going to MP4), it’s copied without re-encoding, which takes seconds.'; },
    tips: ['📦 MP4 (H.264) is the most widely playable choice. If your browser can’t encode AAC sound (Chrome on Linux, for example), MP4 files get Opus sound, which plays in current browsers but not on every old device. Reading works for anything your browser can play.'],
  });

  /* ================= video inspector ================= */
  function parseMp4(b) {
    const dv = new DataView(b.buffer, b.byteOffset), r = { tracks: [] }; let tr = null;
    const s4 = p => String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
    const walk = (s, e, d) => {
      let p = s;
      while (p + 8 <= e && d < 10) {
        let size = dv.getUint32(p); const type = s4(p + 4); let hd = 8;
        if (size === 1) { size = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); hd = 16; } else if (size === 0) size = e - p;
        if (size < 8) break; const c = p + hd, end = Math.min(e, p + size);
        if (type === 'ftyp') r.brand = s4(c);
        else if (type === 'moov' || type === 'mdia' || type === 'minf' || type === 'stbl' || type === 'edts') walk(c, end, d + 1);
        else if (type === 'trak') { tr = {}; r.tracks.push(tr); walk(c, end, d + 1); }
        else if (type === 'mvhd') { const v1 = b[c] === 1; const ct = v1 ? dv.getUint32(c + 4) * 4294967296 + dv.getUint32(c + 8) : dv.getUint32(c + 4); const ts = dv.getUint32(c + (v1 ? 20 : 12)); const du = v1 ? dv.getUint32(c + 24) * 4294967296 + dv.getUint32(c + 28) : dv.getUint32(c + 16); r.created = ct ? new Date((ct - 2082844800) * 1000) : null; r.duration = du / ts; }
        else if (type === 'tkhd' && tr) { tr.w = dv.getUint32(end - 8) / 65536; tr.h = dv.getUint32(end - 4) / 65536; }
        else if (type === 'mdhd' && tr) { const v1 = b[c] === 1; tr.ts = dv.getUint32(c + (v1 ? 20 : 12)); tr.dur = v1 ? dv.getUint32(c + 24) * 4294967296 + dv.getUint32(c + 28) : dv.getUint32(c + 16); }
        else if (type === 'hdlr' && tr) tr.kind = s4(c + 8);
        else if (type === 'stsd' && tr) { tr.codec = s4(c + 12); if (tr.kind === 'soun') { tr.ch = dv.getUint16(c + 8 + 8 + 16); tr.sr = dv.getUint16(c + 8 + 8 + 24); } }
        else if (type === 'stts' && tr) { const n = dv.getUint32(c + 4); let cnt = 0; for (let i = 0; i < n && i < 100000; i++) cnt += dv.getUint32(c + 8 + i * 8); tr.samples = cnt; }
        p += size; if (p >= b.length) break;
      }
    };
    walk(0, b.length, 0);
    return r;
  }
  function parseMkv(b) {
    const r = { tracks: [] }; let p = 0; const dv = new DataView(b.buffer, b.byteOffset);
    const id = q => { const f = b[q]; let l = 1, m = 0x80; while (l <= 4 && !(f & m)) { l++; m >>= 1; } let v = 0; for (let i = 0; i < l; i++) v = v * 256 + b[q + i]; return [v, l]; };
    const sz = q => { const f = b[q]; let l = 1, m = 0x80; while (l <= 8 && !(f & m)) { l++; m >>= 1; } let v = f & (m - 1), un = v === m - 1; for (let i = 1; i < l; i++) { v = v * 256 + b[q + i]; if (b[q + i] !== 255) un = false; } return [v, l, un]; };
    const uint = (q, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + b[q + i]; return v; };
    const flt = (q, n) => n === 4 ? dv.getFloat32(q) : dv.getFloat64(q);
    const str = (q, n) => new TextDecoder().decode(b.subarray(q, q + n)).replace(/\0+$/, '');
    let scale = 1e6, tr = null;
    const walk = (s, e, depth) => {
      p = s;
      while (p < e && p < b.length - 2) {
        const [i, il] = id(p), [n, nl, un] = sz(p + il), d = p + il + nl, end = un ? e : d + n;
        switch (i) {
          case 0x18538067: case 0x1654AE6B: walk(d, Math.min(end, b.length), depth + 1); p = end; continue;
          case 0x1549A966: walk(d, end, depth + 1); break;
          case 0xAE: tr = {}; r.tracks.push(tr); walk(d, end, depth + 1); break;
          case 0xE0: case 0xE1: walk(d, end, depth + 1); break;
          case 0x2AD7B1: scale = uint(d, n); break;
          case 0x4489: r.duration = flt(d, n) * scale / 1e9; break;
          case 0x4D80: r.muxer = str(d, n); break;
          case 0x5741: r.writer = str(d, n); break;
          case 0x7BA9: r.title = str(d, n); break;
          case 0x83: if (tr) tr.kind = { 1: 'vide', 2: 'soun', 17: 'subt' }[uint(d, n)] || 'other'; break;
          case 0x86: if (tr) tr.codec = str(d, n); break;
          case 0x23E383: if (tr) tr.fps = 1e9 / uint(d, n); break;
          case 0xB0: if (tr) tr.w = uint(d, n); break;
          case 0xBA: if (tr) tr.h = uint(d, n); break;
          case 0xB5: if (tr) tr.sr = flt(d, n); break;
          case 0x9F: if (tr) tr.ch = uint(d, n); break;
          case 0x1F43B675: return; // first cluster: stop
        }
        if (un) return; p = end;
      }
    };
    walk(0, b.length, 0);
    return r;
  }
  const CODECS = { avc1: 'H.264 / AVC', avc3: 'H.264 / AVC', hvc1: 'H.265 / HEVC', hev1: 'H.265 / HEVC', av01: 'AV1', vp09: 'VP9', mp4a: 'AAC', Opus: 'Opus', 'ac-3': 'Dolby AC-3', 'ec-3': 'Dolby E-AC-3', mp4v: 'MPEG-4 Part 2', 'apcn': 'ProRes', 'apch': 'ProRes HQ', V_VP8: 'VP8', V_VP9: 'VP9', V_AV1: 'AV1', 'V_MPEG4/ISO/AVC': 'H.264 / AVC', 'V_MPEGH/ISO/HEVC': 'H.265 / HEVC', A_OPUS: 'Opus', A_VORBIS: 'Vorbis', A_AAC: 'AAC', A_FLAC: 'FLAC', A_AC3: 'Dolby AC-3', 'A_MPEG/L3': 'MP3' };
  I['video-inspector'] = (root, h) => {
    const out = h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' }); let v = null;
    root.append(h.drop({ accept: 'video/*,.mkv,.mov,.m4v,.webm', label: 'Drop a video to inspect', onFiles: ([f]) => h.busy(null, () => show(f)) }), out);
    async function show(f) {
      out.innerHTML = ''; if (v) URL.revokeObjectURL(v._url);
      const head = new Uint8Array(await f.slice(0, Math.min(f.size, 64 * 1024 * 1024)).arrayBuffer());
      let meta = null, container = 'Unknown';
      const s4 = String.fromCharCode(...head.subarray(4, 8));
      try {
        if (s4 === 'ftyp') { meta = parseMp4(head); container = (meta.brand || '').trim() === 'qt' ? 'QuickTime (MOV)' : 'MP4 (' + (meta.brand || '').trim() + ')'; if (!meta.tracks.length && f.size > head.length) { const tail = new Uint8Array(await f.slice(Math.max(0, f.size - 32 * 1024 * 1024)).arrayBuffer()); const p = M.findBytes(tail, [0x6d, 0x6f, 0x6f, 0x76]); if (p > 4) { const m2 = parseMp4(tail.subarray(p - 4)); meta.tracks = m2.tracks; meta.duration = meta.duration || m2.duration; meta.created = meta.created || m2.created; } } }
        else if (head[0] === 0x1A && head[1] === 0x45) { meta = parseMkv(head); container = /webm/i.test(f.type) || f.name.endsWith('.webm') ? 'WebM' : 'Matroska (MKV)'; }
        else if (String.fromCharCode(...head.subarray(0, 4)) === 'RIFF') container = 'AVI';
      } catch (e) { console.warn(e); }
      try { v = await loadVideo(f); } catch (e) { out.append(h.note(e.message + ' Container details below are read from the file itself.', 'warn')); v = null; }
      const vt = meta && meta.tracks.find(t => t.kind === 'vide'), at = meta && meta.tracks.find(t => t.kind === 'soun');
      const dur = v ? v.duration : meta && meta.duration;
      let fps = vt && (vt.fps || (vt.samples && vt.dur && vt.ts ? vt.samples / (vt.dur / vt.ts) : 0));
      const W = v ? v.videoWidth : vt && vt.w, H = v ? v.videoHeight : vt && vt.h;
      const gcd = (a, b) => b ? gcd(b, a % b) : a; const g = W && H ? gcd(W, H) : 1;
      const rows = [['Container', container], ['Duration', fmtTime(dur)], ['Resolution', W ? `${W} × ${H}` : '-'], ['Aspect ratio', W ? `${W / g}:${H / g} (${(W / H).toFixed(3)})` : '-'], ['Frame rate', fps ? (+fps.toFixed(3)) + ' fps' : '-'], ['File size', h.fmtBytes(f.size)], ['Overall bitrate', dur ? Math.round(f.size * 8 / dur / 1000).toLocaleString() + ' kbps' : '-']];
      out.append(h.card(h.el('h3', { class: 'mm-h3' }, '🎬 ' + f.name), h.stats(rows.slice(1, 7))));
      const det = [['File type', f.type || '-'], ...rows];
      if (vt) det.push(['Video codec', CODECS[vt.codec] ? `${CODECS[vt.codec]} (${vt.codec})` : vt.codec || '-']);
      if (at) det.push(['Audio codec', CODECS[at.codec] ? `${CODECS[at.codec]} (${at.codec})` : at.codec || '-'], ['Audio', `${at.sr ? Math.round(at.sr) + ' Hz' : ''}${at.ch ? ' · ' + (at.ch === 1 ? 'mono' : at.ch === 2 ? 'stereo' : at.ch + ' channels') : ''}`]);
      else if (meta) det.push(['Audio track', 'None found']);
      if (meta && meta.created && meta.created.getFullYear() > 1971) det.push(['Created', meta.created.toLocaleString()]);
      if (meta && meta.writer) det.push(['Written by', meta.writer]); if (meta && meta.muxer) det.push(['Muxer', meta.muxer]); if (meta && meta.title) det.push(['Title', meta.title]);
      if (meta && meta.tracks.length) det.push(['Tracks', meta.tracks.map(t => ({ vide: 'video', soun: 'audio', subt: 'subtitles' }[t.kind] || t.kind || '?')).join(', ')]);
      out.append(h.card(h.el('h3', { class: 'mm-h3' }, '🔧 Details'), h.table(null, det.filter(r => r[1] != null && r[1] !== '')), h.el('div', { style: 'height:8px' }), h.row(h.btn('Copy report', () => h.copy(det.map(r => r.join(': ')).join('\n'))))));
      if (v) {
        const pv = h.el('video', { src: v._url, controls: true, playsInline: true, style: 'width:100%;max-height:420px;background:#000;border-radius:10px' });
        const save = h.btn('📸 Save this frame (PNG)', async () => { const { c, ctx } = h.canvas(pv.videoWidth, pv.videoHeight); ctx.drawImage(pv, 0, 0); h.download(await h.toBlob(c), `${h.baseName(f.name)}-${pv.currentTime.toFixed(2)}s.png`); });
        out.append(h.card(h.el('h3', { class: 'mm-h3' }, '👀 Frame preview'), pv, h.el('div', { style: 'height:8px' }), h.row(save)));
      }
    }
    return () => { if (v) URL.revokeObjectURL(v._url); };
  };

  /* ================= frame extractor ================= */
  async function grab(v, t, w, type, q) {
    await seek(v, t); const hh = Math.round(v.videoHeight * w / v.videoWidth);
    const { c, ctx } = h0.canvas(w, hh); ctx.drawImage(v, 0, 0, w, hh);
    return { canvas: c, blob: await h0.toBlob(c, type, q) };
  }
  const h0 = MM.h;
  I['video-frames'] = (root, h) => {
    let v = null, file = null;
    const pv = h.el('video', { controls: true, playsInline: true, style: 'width:100%;max-height:380px;background:#000;border-radius:10px' });
    const mode = h.select([['interval', 'Every few seconds'], ['count', 'A set number, evenly spaced'], ['fps', 'Frames per second'], ['times', 'At exact times']], 'interval');
    const every = h.num({ value: 2, min: 0.04, step: 0.1 }), count = h.num({ value: 12, min: 1, max: 500 }), fps = h.num({ value: 2, min: 0.1, max: 60, step: 0.5 });
    const times = h.input({ placeholder: 'e.g. 0:01, 0:05.5, 12' });
    const from = h.input({ value: '0:00', style: 'max-width:120px' }), to = h.input({ value: '', style: 'max-width:120px', placeholder: 'end' });
    const type = h.select([['image/png', 'PNG (sharpest)'], ['image/jpeg', 'JPEG (small)'], ['image/webp', 'WebP']], 'image/jpeg');
    const size = h.select([['1', 'Full size'], ['0.5', 'Half size'], ['0.25', 'Quarter size']], '1');
    const fields = { interval: h.field('Every (seconds)', every), count: h.field('How many frames', count), fps: h.field('Frames per second', fps), times: h.field('Times', times) };
    const modeBox = h.el('div'); const sw = () => { modeBox.innerHTML = ''; modeBox.append(fields[mode.value]); }; mode.onchange = sw; sw();
    const grid = h.el('div', { class: 'mm-thumbs' }); const prog = progress(h); let shots = [];
    const zipBtn = h.btn('⬇️ Download all (ZIP)', () => h.saveAll(shots, h.baseName(file.name) + '-frames.zip'), 'primary'); zipBtn.hidden = true;
    const list = () => {
      const a = parseTime(from.value) || 0, b = Math.min(v.duration, parseTime(to.value) || v.duration);
      if (mode.value === 'interval') { const s = Math.max(0.04, +every.value || 1), out = []; for (let t = a; t <= b && out.length < 2000; t += s) out.push(t); return out; }
      if (mode.value === 'fps') { const s = 1 / Math.max(0.1, +fps.value || 1), out = []; for (let t = a; t <= b && out.length < 2000; t += s) out.push(t); return out; }
      if (mode.value === 'count') { const n = Math.max(1, Math.min(500, +count.value || 10)); return Array.from({ length: n }, (_, i) => a + (b - a) * (n === 1 ? 0.5 : i / (n - 1)) * 0.999); }
      return times.value.split(/[,\s]+/).map(parseTime).filter(t => t >= 0 && t <= v.duration);
    };
    const add = (blob, t, canvas) => {
      const ext = type.value.split('/')[1].replace('jpeg', 'jpg'); const name = `${h.baseName(file.name)}-${fmtTime(t).replace(/:/g, 'm')}s.${ext}`; shots.push({ name, data: blob });
      canvas.style.cssText = ''; grid.append(h.el('div', { class: 'mm-thumb' }, canvas, h.el('div', null, fmtTime(t)), h.btn('Save', () => h.download(blob, name), 'small')));
    };
    const go = h.btn('🎞️ Extract frames', () => h.busy(go, async () => {
      if (!v) throw new Error('Choose a video first.');
      const ts = list(); if (!ts.length) throw new Error('No frames match those settings.');
      if (ts.length > 600) throw new Error(`That would be ${ts.length} frames. Please choose 600 or fewer.`);
      grid.innerHTML = ''; shots = [];
      const w = Math.round(v.videoWidth * +size.value);
      for (let i = 0; i < ts.length; i++) { prog.set(i / ts.length, `Frame ${i + 1} of ${ts.length}`); const r = await grab(v, ts[i], w, type.value, 0.9); add(r.blob, ts[i], r.canvas); }
      prog.done(); zipBtn.hidden = shots.length < 2; if (shots.length === 1) h.download(shots[0].data, shots[0].name);
    }), 'primary');
    const cur = h.btn('📸 Save current frame', () => h.busy(cur, async () => { if (!v) return; const t = pv.currentTime; const r = await grab(v, t, Math.round(v.videoWidth * +size.value), type.value, 0.92); add(r.blob, t, r.canvas); h.download(r.blob, shots[shots.length - 1].name); }));
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' }, h.card(pv, h.el('div', { style: 'height:8px' }), h.row(cur)),
      h.card(h.row(h.field('Pick frames', mode), modeBox), h.row(h.field('From', from), h.field('To', to), h.field('Image type', type), h.field('Size', size)), h.el('div', { style: 'height:10px' }), h.row(go, zipBtn), h.el('div', { style: 'height:8px' }), prog), grid);
    root.append(h.drop({ accept: 'video/*', label: 'Drop a video', onFiles: ([f]) => h.busy(null, async () => { if (v) URL.revokeObjectURL(v._url); v = await loadVideo(f); file = f; pv.src = v._url; to.value = fmtTime(v.duration); grid.innerHTML = ''; shots = []; work.hidden = false; }) }), work);
    return () => { if (v) URL.revokeObjectURL(v._url); };
  };

  /* ================= thumbnails contact sheet ================= */
  I['video-thumbnails'] = (root, h) => {
    let v = null, file = null, sheet = null, thumbs = [];
    const cols = h.num({ value: 4, min: 1, max: 12 }), rows = h.num({ value: 4, min: 1, max: 20 }), tw = h.num({ value: 320, min: 80, max: 1280, step: 10 });
    const gap = sl(h, 'Spacing', 0, 40, 8, 1, ' px'), bg = h.color('#1f0341'), txt = h.color('#fffbe8');
    const stamp = h.check('Show timestamps', true), header = h.check('Add a title bar with file info', true);
    const type = h.select([['image/png', 'PNG'], ['image/jpeg', 'JPEG']], 'image/jpeg');
    const prev = h.el('div'); const prog = progress(h);
    const go = h.btn('🖼️ Make thumbnails', () => h.busy(go, async () => {
      if (!v) throw new Error('Choose a video first.');
      const C = Math.max(1, +cols.value), R = Math.max(1, +rows.value), n = C * R, w = Math.max(80, +tw.value), hh = Math.round(w * v.videoHeight / v.videoWidth), G = gap.value, top = header.input.checked ? 64 : 0;
      const { c, ctx } = h.canvas(C * w + (C + 1) * G, R * hh + (R + 1) * G + top); ctx.fillStyle = bg.value; ctx.fillRect(0, 0, c.width, c.height);
      if (top) { ctx.fillStyle = txt.value; ctx.font = '700 22px Fredoka, Nunito, sans-serif'; ctx.fillText(file.name, G + 4, 30); ctx.font = '600 15px Nunito, sans-serif'; ctx.fillText(`${fmtTime(v.duration)} · ${v.videoWidth}×${v.videoHeight} · ${h.fmtBytes(file.size)}`, G + 4, 54); }
      thumbs = [];
      for (let i = 0; i < n; i++) {
        prog.set(i / n, `Thumbnail ${i + 1} of ${n}`);
        const t = (i + 0.5) / n * v.duration; await seek(v, t);
        const x = G + (i % C) * (w + G), y = top + G + Math.floor(i / C) * (hh + G); ctx.drawImage(v, x, y, w, hh);
        const { c: one, ctx: oc } = h.canvas(w, hh); oc.drawImage(v, 0, 0, w, hh); thumbs.push({ name: `thumb-${String(i + 1).padStart(2, '0')}-${fmtTime(t, false).replace(':', 'm')}s.jpg`, data: await h.toBlob(one, 'image/jpeg', 0.9) });
        if (stamp.input.checked) { const s = fmtTime(t, false); ctx.font = `700 ${Math.max(11, Math.round(w / 16))}px Nunito, sans-serif`; const m = ctx.measureText(s).width; ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x + w - m - 12, y + hh - Math.round(w / 16) - 10, m + 10, Math.round(w / 16) + 8); ctx.fillStyle = '#fff'; ctx.fillText(s, x + w - m - 7, y + hh - 7); }
      }
      prog.done(); sheet = c; c.className = 'mm-preview'; c.style.width = '100%'; c.style.height = 'auto'; prev.innerHTML = '';
      prev.append(h.card(c, h.el('div', { style: 'height:10px' }), h.row(h.btn('⬇️ Download contact sheet', async () => h.download(await h.toBlob(sheet, type.value, 0.92), h.baseName(file.name) + '-thumbnails.' + (type.value === 'image/png' ? 'png' : 'jpg')), 'primary'),
        h.btn('Download each thumbnail (ZIP)', () => h.saveAll(thumbs, h.baseName(file.name) + '-thumbnails.zip')))));
    }), 'primary');
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' },
      h.card(h.row(h.field('Columns', cols), h.field('Rows', rows), h.field('Thumbnail width (px)', tw), h.field('Image type', type)), gap, h.row(h.field('Background', bg), h.field('Text', txt), stamp, header), h.el('div', { style: 'height:10px' }), go, h.el('div', { style: 'height:8px' }), prog), prev);
    root.append(h.drop({ accept: 'video/*', label: 'Drop a video', onFiles: ([f]) => h.busy(null, async () => { if (v) URL.revokeObjectURL(v._url); v = await loadVideo(f); file = f; work.hidden = false; prev.innerHTML = ''; go.click(); }) }), work);
    return () => { if (v) URL.revokeObjectURL(v._url); };
  };

  /* ================= video to GIF ================= */
  I['video-to-gif'] = async (root, h) => {
    await h.loadScript('tools/media-gif.js');
    let v = null, file = null, outUrl = null;
    const pv = h.el('video', { controls: true, playsInline: true, muted: true, style: 'width:100%;max-height:360px;background:#000;border-radius:10px' });
    const start = h.input({ value: '0:00', style: 'max-width:120px' }), len = sl(h, 'Length', 0.5, 30, 4, 0.5, ' s');
    const fps = sl(h, 'Frames per second', 4, 30, 12, 1, ' fps'), width = sl(h, 'Width', 120, 800, 400, 10, ' px');
    const speed = h.select([['1', 'Normal speed'], ['0.5', 'Half speed'], ['2', 'Double speed']], '1');
    const colors = h.select([['256', '256 colors (best)'], ['128', '128 colors'], ['64', '64 colors (smaller)'], ['32', '32 colors (tiny)']], '256');
    const dither = h.check('Dithering (smoother gradients)', true), loop = h.check('Loop forever', true);
    const est = h.el('div', { class: 'mm-muted', style: 'font-weight:600' }); const prog = progress(h); const result = h.el('div');
    const upd = () => { if (!v) return; const n = Math.round(len.value * fps.value), hh = Math.round(width.value * v.videoHeight / v.videoWidth); est.textContent = `${n} frames at ${width.value}×${hh}.`; };
    [len, fps, width].forEach(x => x.range.addEventListener('input', upd));
    const go = h.btn('🎞️ Make GIF', () => h.busy(go, async () => {
      if (!v) throw new Error('Choose a video first.');
      const s = parseTime(start.value) || 0, d = Math.min(len.value, v.duration - s); if (d <= 0) throw new Error('The start time is past the end of the video.');
      const n = Math.max(1, Math.round(d * fps.value)), w = Math.round(width.value / 2) * 2, hh = Math.round(w * v.videoHeight / v.videoWidth / 2) * 2;
      const { c, ctx } = h.canvas(w, hh); const frames = [];
      for (let i = 0; i < n; i++) { prog.set(i / n * 0.5, `Grabbing frame ${i + 1} of ${n}…`); await seek(v, s + i / fps.value); ctx.drawImage(v, 0, 0, w, hh); frames.push(ctx.getImageData(0, 0, w, hh)); }
      const delay = 1000 / fps.value / +speed.value;
      const blob = await M.gif.encode(frames, { delay, loop: loop.input.checked ? 0 : -1, colors: +colors.value, dither: dither.input.checked, onProgress: f => prog.set(0.5 + f * 0.5, `Encoding GIF… ${Math.round(f * 100)}%`) });
      prog.done(); if (outUrl) URL.revokeObjectURL(outUrl); outUrl = URL.createObjectURL(blob);
      const name = h.baseName(file.name) + '.gif'; result.innerHTML = '';
      result.append(h.card(h.el('h3', { class: 'mm-h3' }, '✅ Your GIF'), h.stats([['Size', h.fmtBytes(blob.size)], ['Frames', n], ['Dimensions', w + '×' + hh], ['Length', (n * delay / 1000).toFixed(1) + ' s']]),
        h.el('div', { style: 'height:10px' }), h.el('img', { src: outUrl, class: 'mm-preview', alt: 'GIF preview' }), h.el('div', { style: 'height:10px' }), h.row(h.btn('⬇️ Download ' + name, () => h.download(blob, name), 'primary'))));
    }), 'primary');
    const work = h.el('div', { hidden: true, style: 'display:flex;flex-direction:column;gap:14px' },
      h.card(pv, h.el('div', { style: 'height:8px' }), h.row(h.field('Start at', start), h.btn('Use current position', () => { start.value = fmtTime(pv.currentTime); }, 'small'))),
      h.card(len, fps, width, h.row(h.field('Playback', speed), h.field('Colors', colors), dither, loop), est, h.el('div', { style: 'height:10px' }), go, h.el('div', { style: 'height:8px' }), prog), result);
    root.append(h.drop({ accept: 'video/*', label: 'Drop a video', onFiles: ([f]) => h.busy(null, async () => { if (v) URL.revokeObjectURL(v._url); v = await loadVideo(f); file = f; pv.src = v._url; work.hidden = false; upd(); }) }), work,
      h.note('💡 GIFs get big fast. Short clips (2–6 s), 10–15 fps and 320–480 px wide work best for slides and chats.'));
    return () => { if (v) URL.revokeObjectURL(v._url); if (outUrl) URL.revokeObjectURL(outUrl); };
  };
})();
