/* Friday Night Thunder: season highlight reels.
   When any player makes a big play in a season game you are playing, the instant replay of it is recorded as a short
   video clip with his name and number on it (a player you created gets the name plate first when two share a play). Clips are kept in this browser
   (IndexedDB, database "fnt-reel"). The season screen plays them back and can join them into one video file to download. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}, reel = FNT.reel = { on: false }, W = 1280, H = 720, MAX = 120;
reel.ok = () => !!(window.MediaRecorder && window.indexedDB && HTMLCanvasElement.prototype.captureStream);
const mime = () => ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
// the finished video is an MP4 wherever the browser can record one (the usual H.264 + AAC first), and a WebM only if it cannot
const fileMime = sound => (sound ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'] : ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']).find(m => MediaRecorder.isTypeSupported(m)) || '';
reel.mp4 = () => reel.ok() && /mp4/.test(fileMime(true));
let db = null;
const open = () => db ? Promise.resolve(db) : new Promise((res, rej) => { const q = indexedDB.open('fnt-reel', 1); q.onupgradeneeded = () => { const s = q.result.createObjectStore('clips', { keyPath: 'id', autoIncrement: true }); s.createIndex('season', 'season'); }; q.onsuccess = () => res(db = q.result); q.onerror = () => rej(q.error); });
const tx = (mode, fn) => open().then(d => new Promise((res, rej) => { const t = d.transaction('clips', mode), r = fn(t.objectStore('clips')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }));
reel.list = season => reel.ok() ? tx('readonly', s => s.index('season').getAll(season)).catch(() => []) : Promise.resolve([]);
reel.clear = season => reel.list(season).then(l => tx('readwrite', s => { l.forEach(c => s.delete(c.id)); }));
// is this player one whose plays go in the reel?
reel.star = p => !!(p && (p.made || (p.pow && Object.keys(p.pow).some(k => p.pow[k]))));

/* ----- recording one clip while the instant replay plays ----- */
let cv = null, g = null, rec = null, chunks = null, meta = null, t0 = 0;
function bar(g, m, sub) {
  // the name plate: number in a team-colored box, then the name, then what happened
  g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(0, H - 118, W, 118); g.fillStyle = m.color || '#ffd23a'; g.fillRect(0, H - 118, W, 6); g.fillRect(40, H - 98, 110, 78);
  g.fillStyle = m.ink || '#111'; g.font = '900 60px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('#' + m.num, 95, H - 56);
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '900 46px Impact, "Arial Black", sans-serif'; g.fillText(m.name.toUpperCase(), 172, H - 76, W - 560);
  g.fillStyle = '#ffd23a'; g.font = '700 26px system-ui, sans-serif'; g.fillText(sub || m.what, 172, H - 34, W - 220);
  g.textAlign = 'right'; g.fillStyle = '#cbd5e1'; g.font = '700 24px system-ui, sans-serif'; g.fillText(m.pos + ' · ' + m.team, W - 40, H - 76, 360);
}
reel.begin = function (m) {
  if (!reel.ok() || reel.on || !m || !m.season) return false;
  try {
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); }
    meta = m; chunks = []; rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime(), videoBitsPerSecond: 2500000 });
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const mine = rec, mm = m, cs = chunks, began = t0 = performance.now();
    rec.onstop = () => { const blob = new Blob(cs, { type: mine.mimeType || 'video/webm' }); if (performance.now() - began < 1200 || blob.size < 8000) return;
      reel.list(mm.season).then(l => l.length >= MAX ? null : tx('readwrite', s => s.add({ season: mm.season, at: Date.now(), meta: mm, blob }))).then(() => { reel.saved = (reel.saved || 0) + 1; }).catch(() => {}); };
    rec.start(); reel.on = true; return true;
  } catch (e) { reel.on = false; return false; }
};
// called right after each frame is drawn: copy the picture and put the name plate on it
reel.frame = function (src) {
  if (!reel.on || !g) return; const s = Math.max(W / src.width, H / src.height), w = src.width * s, h = src.height * s;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); try { g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h); } catch (e) { return; } bar(g, meta);
};
reel.end = function () { if (!reel.on) return; reel.on = false; try { rec.stop(); } catch (e) { /* already stopped */ } };

/* ----- joining the clips into one video file ----- */
// the opening: the school's logo (shown whole, never cut to a shape), then whose reel it is
function card(g, o, k) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.color || '#0b1730'); gr.addColorStop(.55, '#0b1730'); gr.addColorStop(1, '#05070d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; let y = 70;
  if (o.logo) { const grow = Math.min(1, .6 + k * .35), box = 250 * grow, s = Math.min(box / o.logo.width, box / o.logo.height), w = o.logo.width * s, h = o.logo.height * s; g.globalAlpha = Math.min(1, k * 1.6); g.drawImage(o.logo, (W - w) / 2, 150 - h / 2, w, h); g.globalAlpha = 1; y = 310; }
  if (o.school) { g.fillStyle = '#fff'; g.font = '900 44px Impact, "Arial Black", sans-serif'; g.fillText(o.school.toUpperCase(), W / 2, y, W - 120); y += 66; }
  g.fillStyle = '#ffd23a'; g.font = '900 ' + Math.round((o.big ? 78 : 88) + 6 * Math.sin(k * 3)) + 'px Impact, "Arial Black", sans-serif'; g.fillText(o.big || 'HIGHLIGHT REEL', W / 2, y + 10, W - 100); y += 78;
  g.fillStyle = '#fff'; g.font = '700 34px system-ui, sans-serif'; g.fillText(o.title, W / 2, y, W - 120); y += 52;
  g.font = '700 27px system-ui, sans-serif'; o.lines.slice(0, Math.max(1, Math.floor((H - 30 - y) / 36))).forEach((l, i) => { g.fillStyle = i % 2 ? '#cbd5e1' : '#fff'; g.fillText(l, W / 2, y + i * 36, W - 160); });
}
reel.cardLines = function (clips, season) {
  const by = {}; clips.forEach(c => { const m = c.meta, k = m.pid || m.name; (by[k] = by[k] || { m, n: 0 }).n++; });
  return Object.values(by).map(x => { const st = season && season.pstats && season.pstats[x.m.pid], bits = [];
    if (st) { if (st.td) bits.push(st.td + ' TD'); if (st.pYd) bits.push(st.pYd + ' pass yds'); if (st.rYd) bits.push(st.rYd + ' rush yds'); if (st.cYd) bits.push(st.cYd + ' rec yds'); if (st.tk) bits.push(st.tk + ' tackles'); if (st.pick) bits.push(st.pick + ' INT'); }
    return '#' + x.m.num + ' ' + x.m.name + ' · ' + x.m.team + ' · ' + x.n + (x.n === 1 ? ' highlight' : ' highlights') + (bits.length ? ' · ' + bits.slice(0, 3).join(', ') : ''); });
};
// o: { title, lines, logo (an Image or null), school, big, color, music }
reel.build = function (clips, o, onStep) {
  return new Promise((res, rej) => {
    if (!reel.ok() || !clips.length) return rej(new Error('nothing to record'));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g2 = c.getContext('2d'), v = document.createElement('video'); v.muted = true; v.playsInline = true;
    let stream = c.captureStream(30), sound = false;
    if (o.music && FNT.reelMusic) { const a = FNT.reelMusic(true), tr = a && a.getAudioTracks()[0]; if (tr) { stream = new MediaStream([stream.getVideoTracks()[0], tr]); sound = true; } }
    const stop = () => { if (FNT.reelMusic) FNT.reelMusic(false); };
    let r; try { r = new MediaRecorder(stream, { mimeType: fileMime(sound), videoBitsPerSecond: 3500000, audioBitsPerSecond: 128000 }); } catch (e) { stop(); return rej(e); }
    const parts = []; r.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    r.onstop = () => { stop(); res(new Blob(parts, { type: (r.mimeType || 'video/webm').split(';')[0] })); };
    const hold = (secs, draw) => new Promise(ok => { const s = performance.now(); (function loop() { const k = (performance.now() - s) / 1000; draw(k); if (k < secs) requestAnimationFrame(loop); else ok(); })(); });
    const playClip = clip => new Promise(ok => { const url = URL.createObjectURL(clip.blob); let done = false; const fin = () => { if (done) return; done = true; URL.revokeObjectURL(url); ok(); };
      v.onended = fin; v.onerror = fin; v.src = url; v.play().then(() => { const s = performance.now(); (function loop() { if (done) return; try { g2.drawImage(v, 0, 0, W, H); } catch (e) { /* frame not ready */ } if (performance.now() - s > 12000) return fin(); requestAnimationFrame(loop); })(); }, fin); });
    r.start();
    (async () => {
      await hold(4, k => card(g2, o, k));
      for (let i = 0; i < clips.length; i++) { if (onStep) onStep(i + 1, clips.length); await playClip(clips[i]); }
      await hold(2, () => { g2.fillStyle = '#05070d'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '900 80px Impact, "Arial Black", sans-serif'; g2.fillText('FRIDAY NIGHT THUNDER', W / 2, H / 2 - 20); g2.fillStyle = '#fff'; g2.font = '700 34px system-ui, sans-serif'; g2.fillText(o.title, W / 2, H / 2 + 60, W - 120); });
      r.stop();
    })().catch(e => { stop(); rej(e); });
  });
};
})();
