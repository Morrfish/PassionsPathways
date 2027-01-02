/* Friday Night Thunder: season highlight reels.
   When a player you created (or marked as a star in the player editor) makes a big play in a season game you are playing,
   the instant replay of it is recorded as a short video clip with his name and number on it. Clips are kept in this browser
   (IndexedDB, database "fnt-reel"). The season screen plays them back and can join them into one video file to download. */
(function () {
'use strict';
const FNT = window.FNT = window.FNT || {}, reel = FNT.reel = { on: false }, W = 1280, H = 720, MAX = 40;
reel.ok = () => !!(window.MediaRecorder && window.indexedDB && HTMLCanvasElement.prototype.captureStream);
const mime = () => ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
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
function card(g, title, lines, k) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1730'); gr.addColorStop(1, '#05070d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.font = '900 ' + Math.round(96 + 8 * Math.sin(k * 3)) + 'px Impact, "Arial Black", sans-serif'; g.fillText('HIGHLIGHT REEL', W / 2, 150);
  g.fillStyle = '#fff'; g.font = '700 40px system-ui, sans-serif'; g.fillText(title, W / 2, 240, W - 120);
  g.font = '700 30px system-ui, sans-serif'; lines.slice(0, 9).forEach((l, i) => { g.fillStyle = i % 2 ? '#cbd5e1' : '#fff'; g.fillText(l, W / 2, 320 + i * 42, W - 160); });
}
reel.cardLines = function (clips, season) {
  const by = {}; clips.forEach(c => { const m = c.meta, k = m.pid || m.name; (by[k] = by[k] || { m, n: 0 }).n++; });
  return Object.values(by).map(x => { const st = season && season.pstats && season.pstats[x.m.pid], bits = [];
    if (st) { if (st.td) bits.push(st.td + ' TD'); if (st.pYd) bits.push(st.pYd + ' pass yds'); if (st.rYd) bits.push(st.rYd + ' rush yds'); if (st.cYd) bits.push(st.cYd + ' rec yds'); if (st.tk) bits.push(st.tk + ' tackles'); if (st.pick) bits.push(st.pick + ' INT'); }
    return '#' + x.m.num + ' ' + x.m.name + ' · ' + x.m.team + ' · ' + x.n + (x.n === 1 ? ' highlight' : ' highlights') + (bits.length ? ' · ' + bits.slice(0, 3).join(', ') : ''); });
};
reel.build = function (clips, title, lines, onStep) {
  return new Promise((res, rej) => {
    if (!reel.ok() || !clips.length) return rej(new Error('nothing to record'));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g2 = c.getContext('2d'), v = document.createElement('video'); v.muted = true; v.playsInline = true;
    const r = new MediaRecorder(c.captureStream(30), { mimeType: mime(), videoBitsPerSecond: 3000000 }), parts = []; r.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    r.onstop = () => res(new Blob(parts, { type: r.mimeType || 'video/webm' }));
    const hold = (secs, draw) => new Promise(ok => { const s = performance.now(); (function loop() { const k = (performance.now() - s) / 1000; draw(k); if (k < secs) requestAnimationFrame(loop); else ok(); })(); });
    const playClip = clip => new Promise(ok => { const url = URL.createObjectURL(clip.blob); let done = false; const fin = () => { if (done) return; done = true; URL.revokeObjectURL(url); ok(); };
      v.onended = fin; v.onerror = fin; v.src = url; v.play().then(() => { const s = performance.now(); (function loop() { if (done) return; try { g2.drawImage(v, 0, 0, W, H); } catch (e) { /* frame not ready */ } if (performance.now() - s > 12000) return fin(); requestAnimationFrame(loop); })(); }, fin); });
    r.start();
    (async () => {
      await hold(3, k => card(g2, title, lines, k));
      for (let i = 0; i < clips.length; i++) { if (onStep) onStep(i + 1, clips.length); await playClip(clips[i]); }
      await hold(1.5, () => { g2.fillStyle = '#05070d'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '900 80px Impact, "Arial Black", sans-serif'; g2.fillText('FRIDAY NIGHT THUNDER', W / 2, H / 2 - 20); g2.fillStyle = '#fff'; g2.font = '700 34px system-ui, sans-serif'; g2.fillText(title, W / 2, H / 2 + 60, W - 120); });
      r.stop();
    })().catch(rej);
  });
};
})();
