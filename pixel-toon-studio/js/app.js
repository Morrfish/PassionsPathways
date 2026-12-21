// Pixel Toon Studio: the screens (shelf, editor, timeline, recording, export).
import { normalize, Renderer, TEXT_KINDS, TEXT_ANIMS, PALETTE, CAST } from './engine.js';
import { AudioEngine, SFX, SONGS } from './sound.js';
import * as store from './store.js';

const $ = (id) => document.getElementById(id);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') el.className = v; else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const snapT = (t) => Math.round(t * 20) / 20;

const A = new AudioEngine();
let shipped = [];            // cartoons that come with the studio
let P = null, C = null, R = null;   // open project, its cartoon, its renderer
let T = 0, playing = false, playFrom = null;
let sel = null;              // { type: 'text' | 'audio', id }
let undo = [], redo = [];
let pps = 40;                // timeline pixels per second
let rec = null;              // live voice recording
let saveTimer = 0;
const stage = $('stage'), sctx = stage.getContext('2d');
const dlg = $('dlg');

// ================= home =================
function thumb(cartoon) {
  const c = normalize(cartoon), r = new Renderer(c);
  const cv = h('canvas', { width: c.size[0], height: c.size[1] });
  r.draw(cv.getContext('2d'), cartoon.poster ?? Math.min(1, c.duration / 2));
  return cv;
}
async function showHome() {
  stopPlay(); P = C = R = null; sel = null;
  $('editor').hidden = true; $('home').hidden = false;
  history.replaceState(null, '', location.pathname);
  const shelf = $('shelf'); shelf.replaceChildren();
  for (const c of shipped) {
    shelf.append(h('button', { class: 'card', onclick: () => openShipped(c) },
      h('div', { class: 'thumb' }, thumb(c)),
      h('div', { class: 'info' }, h('div', { class: 'name' }, c.title || c.id), h('div', { class: 'dim' }, c.blurb || ''))));
  }
  if (!shipped.length) shelf.append(h('p', { class: 'dim' }, 'No cartoons yet.'));
  showCast();
  const mine = $('mine'); mine.replaceChildren();
  const projects = (await store.listProjects()).sort((a, b) => b.updated - a.updated);
  $('mineEmpty').hidden = projects.length > 0;
  for (const p of projects) {
    let pic; try { pic = thumb({ ...p.cartoon, poster: p.cartoon.poster }); } catch (e) { pic = h('div', { class: 'dim' }, 'No picture'); }
    mine.append(h('div', { class: 'card', tabindex: 0, role: 'button', onclick: (e) => { if (!e.target.closest('.acts')) openProject(p.id); }, onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) openProject(p.id); } },
      h('div', { class: 'thumb' }, pic),
      h('div', { class: 'info' }, h('div', { class: 'name' }, p.title), h('div', { class: 'dim' }, 'Changed ' + new Date(p.updated).toLocaleString())),
      h('div', { class: 'acts' }, h('button', { class: 'btn small danger', onclick: () => removeProject(p) }, 'Delete'))));
  }
}
let castDrawn = false;
function showCast() {                 // the ready-made characters, drawn once
  if (castDrawn) return; castDrawn = true;
  const ids = Object.keys(CAST);
  const r = new Renderer(normalize({ scenes: [{ dur: 1, layers: ids.map((id) => ({ sprite: id })) }] }));
  const box = $('cast');
  for (const group of ['People', 'Creatures', 'Props']) {
    const grid = h('div', { class: 'castGrid' });
    for (const id of ids.filter((i) => CAST[i].group === group)) {
      const f = r.frame(id, CAST[id].person ? 'stand-happy' : Object.keys(r.c.sprites[id].frames)[0]);
      const cv = h('canvas', { width: f.w, height: f.h, style: `width:${f.w * 3}px;height:${f.h * 3}px` });
      cv.getContext('2d').drawImage(f.cv, 0, 0);
      grid.append(h('div', { class: 'castItem' }, h('div', { class: 'castPic' }, cv), h('div', null, CAST[id].label)));
    }
    box.append(h('h3', null, group), grid);
  }
}
async function removeProject(p) {
  if (!confirm(`Delete "${p.title}" and its recordings? This cannot be undone.`)) return;
  for (const clip of p.cartoon.audio) if (clip.src) await store.deleteAudio(clip.src);
  await store.deleteProject(p.id);
  showHome();
}
async function openShipped(cartoon) {
  const all = await store.listProjects();
  const mine = all.filter((p) => p.sourceId === cartoon.id).sort((a, b) => b.updated - a.updated)[0];
  if (mine) return openProject(mine.id);
  const p = { id: store.uid('p'), title: cartoon.title || 'My cartoon', updated: Date.now(), sourceId: cartoon.id, sourceVersion: cartoon.version || 1, removed: [], cartoon: normalize(cartoon) };
  await store.putProject(p);
  openProject(p.id);
}
async function importFile(file) {
  let obj;
  try { obj = JSON.parse(await file.text()); } catch (e) { alert('That file could not be read. Pick a Pixel Toon project (.pixeltoon) or a cartoon (.json) file.'); return; }
  let p;
  if (obj.app === 'pixel-toon-studio' && obj.project) { p = await store.unpackProject(obj); p.id = store.uid('p'); }
  else if (Array.isArray(obj.scenes)) p = { id: store.uid('p'), title: obj.title || file.name.replace(/\.\w+$/, ''), sourceId: null, removed: [], cartoon: normalize(obj) };
  else { alert('That file is not a Pixel Toon project or cartoon.'); return; }
  p.updated = Date.now();
  await store.putProject(p);
  openProject(p.id);
}

// ================= project =================
async function openProject(id) {
  const p = await store.getProject(id);
  if (!p) return showHome();
  P = p; P.removed = P.removed || []; C = P.cartoon = normalize(P.cartoon); R = new Renderer(C);
  T = 0; sel = null; undo = []; redo = []; active = {}; fillMics();
  $('home').hidden = true; $('editor').hidden = false;
  history.replaceState(null, '', '?p=' + id);
  $('title').value = P.title;
  stage.width = C.size[0]; stage.height = C.size[1];
  const fresh = shipped.find((c) => c.id === P.sourceId);
  const banner = $('banner'); banner.hidden = true; banner.replaceChildren();
  if (fresh && (fresh.version || 1) > (P.sourceVersion || 1)) {
    banner.hidden = false;
    banner.append('There is a newer version of this cartoon. ',
      h('button', { class: 'btn small', onclick: () => { applyUpdate(fresh); banner.hidden = true; } }, 'Update it (keeps your sounds and words)'),
      h('button', { class: 'btn small', onclick: () => { banner.hidden = true; } }, 'Not now'));
  }
  fitStage(); fitZoom(); await prepareAll(); drawAll();
}
function applyUpdate(fresh) {
  const before = snap();
  const n = normalize(fresh);
  for (const kind of ['text', 'audio']) {
    const keep = C[kind].filter((x) => x.user || x.edited), ids = new Set(keep.map((x) => x.id));
    n[kind] = n[kind].filter((x) => !ids.has(x.id) && !P.removed.includes(x.id)).concat(keep);
  }
  P.cartoon = C = n; P.sourceVersion = fresh.version || 1; R = new Renderer(C);
  stage.width = C.size[0]; stage.height = C.size[1];
  T = Math.min(T, C.duration); undo.push(before); redo = [];
  fitStage(); prepareAll().then(drawAll); save();
}
const getBlob = async (id) => { const a = await store.getAudio(id); return a ? a.blob : null; };
async function prepareAll() { for (const clip of C.audio) await A.prepare(clip, C.songs, getBlob); }
function save() {
  if (!P) return;
  $('saved').textContent = 'Saving...';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => { if (!P) return; P.updated = Date.now(); await store.putProject(P); $('saved').textContent = 'Saved'; }, 400);
}
// undo keeps whole copies of the two lists a person can change
const snap = () => JSON.stringify({ text: C.text, audio: C.audio, removed: P.removed, lines: P.lines || [] });
function done(before) { if (before !== snap()) { undo.push(before); if (undo.length > 80) undo.shift(); redo = []; } save(); drawAll(); }
function restore(s) {
  const o = JSON.parse(s); C.text = o.text; C.audio = o.audio; P.removed = o.removed; P.lines = o.lines || [];
  if (sel && !findSel()) sel = null;
  if (playing) stopPlay();
  prepareAll().then(drawAll); save();
}
function doUndo() { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); }
function doRedo() { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); }
const touch = (x) => { if (!x.user) x.edited = true; };
const findSel = () => (sel ? C[sel.type].find((x) => x.id === sel.id) : null);
function removeItem(type, item) {
  const before = snap();
  C[type] = C[type].filter((x) => x !== item);
  if (!item.user) P.removed.push(item.id);
  if (sel && sel.id === item.id) sel = null;
  if (playing) stopPlay();
  done(before);
}
const clipLen = (x) => (x.sfx || x.song || x.src ? A.length(x) : x.dur);
const clipName = (x) => x.name || (x.sfx ? (SFX[x.sfx] ? SFX[x.sfx].label : x.sfx) : x.song ? ((C.songs[x.song] || SONGS[x.song] || {}).label || x.song) : 'Sound');

// ================= stage =================
function fitStage() {
  if (!C) return;
  const box = $('stageBox'), [W, H] = C.size;
  const s = Math.min(box.clientWidth / W, box.clientHeight / H);
  const k = s >= 1 ? Math.floor(s * 2) / 2 : s;  // whole and half steps keep the pixels even
  stage.style.width = W * k + 'px'; stage.style.height = H * k + 'px';
}
function render() {
  if (!C) return;
  R.draw(sctx, T);
  const box = sel && sel.type === 'text' ? R.boxes.find((b) => b.id === sel.id) : null;
  const sb = $('selBox');
  if (box && !playing) {
    const k = stage.clientWidth / C.size[0];
    sb.hidden = false;
    sb.style.left = stage.offsetLeft + box.x * k - 3 + 'px'; sb.style.top = stage.offsetTop + box.y * k - 3 + 'px';
    sb.style.width = box.w * k + 6 + 'px'; sb.style.height = box.h * k + 6 + 'px';
  } else sb.hidden = true;
  $('clock').textContent = `${fmt(T)} / ${fmt(C.duration)}`;
  const ph = $('playhead'); if (ph) ph.style.left = T * pps + 'px';
}
function drawAll() { render(); drawTimeline(); drawInspector(); $('undo').disabled = !undo.length; $('redo').disabled = !redo.length; }

let dragText = null;
stage.addEventListener('pointerdown', (e) => {
  if (!C || playing) return;
  const k = C.size[0] / stage.clientWidth, x = e.offsetX * k, y = e.offsetY * k;
  const hit = [...R.boxes].reverse().find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (!hit) { if (sel) { sel = null; drawAll(); } return; }
  sel = { type: 'text', id: hit.id };
  const item = findSel();
  dragText = { item, hit, x0: x, y0: y, before: snap(), ox: item.ox || 0, oy: item.oy || 0, cx: hit.x + hit.w / 2, cy: hit.y + hit.h / 2, moved: false };
  stage.setPointerCapture(e.pointerId); drawAll();
});
stage.addEventListener('pointermove', (e) => {
  if (!dragText) return;
  const k = C.size[0] / stage.clientWidth, dx = Math.round(e.offsetX * k - dragText.x0), dy = Math.round(e.offsetY * k - dragText.y0);
  if (!dragText.moved && Math.abs(dx) + Math.abs(dy) < 2) return;
  dragText.moved = true;
  const it = dragText.item;
  if (dragText.hit.anchored) { it.ox = dragText.ox + dx; it.oy = dragText.oy + dy; } else { it.x = Math.round(dragText.cx + dx); it.y = Math.round(dragText.cy + dy); }
  touch(it); render();
});
stage.addEventListener('pointerup', () => { if (dragText) { const d = dragText; dragText = null; if (d.moved) done(d.before); } });

// ================= playing =================
async function startPlay() {
  if (!C || playing) return;
  if (T >= C.duration - 0.05) T = 0;
  A.ensure(); await prepareAll();
  playFrom = { T, at: A.play(C.audio, T) };
  playing = true; $('playBtn').textContent = 'Pause';
  requestAnimationFrame(tick);
}
function stopPlay() {
  if (rec) finishRecording();
  if (!playing) return;
  playing = false; A.stop(); if (A.master) A.master.gain.value = 1;
  $('playBtn').textContent = 'Play';
  render();
}
function tick() {
  if (!playing) return;
  T = playFrom.T + Math.max(0, A.ctx.currentTime - playFrom.at);
  if (T >= C.duration) { T = C.duration; stopPlay(); return; }
  render();
  const sc = $('tlScroll'), x = T * pps;
  if (x > sc.scrollLeft + sc.clientWidth - 30 || x < sc.scrollLeft) sc.scrollLeft = Math.max(0, x - 60);
  requestAnimationFrame(tick);
}
function seek(t) { const was = playing; if (was) stopPlay(); T = clamp(t, 0, C.duration); render(); drawInspectorIfScene(); }
let lastScene = null;
function drawInspectorIfScene() { const s = R.sceneAt(T); if (s !== lastScene && !sel) drawInspector(); }

// ================= recording =================
async function openMic() {
  const base = { echoCancellation: true, noiseSuppression: true }, id = localStorage.getItem('pts.mic');
  if (!navigator.mediaDevices) return null;
  if (id) { try { return await navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: id } } }); } catch (e) { /* that microphone is unplugged: use the usual one */ } }
  try { return await navigator.mediaDevices.getUserMedia({ audio: base }); } catch (e) { return null; }
}
// the list of microphones; browsers only tell their names after the page is allowed to listen
async function fillMics(ask) {
  const box = $('micSel'); if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) { box.hidden = true; return; }
  let mics = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
  if (ask && !mics.some((d) => d.label)) {
    const st = await openMic(); if (st) { st.getTracks().forEach((t) => t.stop()); mics = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput'); }
  }
  const named = mics.filter((d) => d.label && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'), saved = localStorage.getItem('pts.mic') || '';
  box.replaceChildren(h('option', { value: '' }, 'Usual microphone'),
    ...named.map((d) => h('option', { value: d.deviceId, selected: d.deviceId === saved }, d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, ''))),
    ...(named.length ? [] : [h('option', { value: '?' }, 'Show my microphones...')]));
}
async function startRecording() {
  if (rec) return finishRecording();
  if (playing) stopPlay();
  const stream = await openMic();
  if (!stream) { alert('The microphone could not be used. Allow the microphone for this page, then try again.'); return; }
  fillMics();
  if (T >= C.duration - 0.2) T = 0;
  const mr = new MediaRecorder(stream), chunks = [];
  mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec = { mr, stream, chunks, t: T };
  mr.start();
  $('recBtn').classList.add('on'); $('recBtn').textContent = 'Stop recording';
  A.ensure(); A.master.gain.value = $('hearRec').checked ? 1 : 0;
  await startPlay();
}
function finishRecording() {
  if (!rec) return;
  const r = rec; rec = null;
  $('recBtn').classList.remove('on'); $('recBtn').textContent = 'Record voice';
  r.mr.onstop = async () => {
    r.stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(r.chunks, { type: r.mr.mimeType || 'audio/webm' });
    if (blob.size < 800) return;
    const line = lineFor('voice'), n = C.audio.filter((x) => x.src && x.track === line).length + 1;
    await addBlob(blob, `${lineOf(line).name} take ${n}`, r.t, line);
  };
  r.mr.stop();
  if (playing) stopPlay();
}
async function addBlob(blob, name, t, track) {
  const before = snap();
  const id = store.uid('a');
  await store.putAudio({ id, name, blob });
  const clip = { id: store.uid('c'), t: snapT(t), src: id, name, vol: 1, track, user: true };
  const buf = await A.prepare(clip, C.songs, getBlob);
  if (!buf) { await store.deleteAudio(id); alert(`"${name}" could not be played as sound. Try an MP3, WAV, M4A or OGG file.`); return null; }
  if (!track) clip.track = lineFor(buf.duration > 25 ? 'music' : 'voice');
  C.audio.push(clip); sel = { type: 'audio', id: clip.id };
  done(before);
  return clip;
}
async function addBuiltIn(kind, name) {
  const before = snap();
  const clip = { id: store.uid('c'), t: snapT(T), [kind]: name, vol: kind === 'song' ? 0.5 : 1, track: lineFor(kind === 'song' ? 'music' : 'sfx'), user: true };
  await A.prepare(clip, C.songs, getBlob);
  if (kind === 'song') clip.dur = Math.max(1, +(C.duration - clip.t).toFixed(2));
  if (playing) stopPlay();
  C.audio.push(clip); sel = { type: 'audio', id: clip.id };
  done(before);
}
function addText(kind) {
  const before = snap();
  const x = { id: store.uid('t'), t: snapT(Math.min(T, C.duration - 0.5)), dur: 2, kind, text: kind === 'pop' ? 'WOW!' : 'Type your words', user: true };
  if (TEXT_KINDS[kind].box !== 'none' && kind !== 'caption' && kind !== 'narrator') { x.x = Math.round(C.size[0] / 2); x.y = Math.round(C.size[1] * 0.3); }
  C.text.push(x); sel = { type: 'text', id: x.id };
  done(before);
  const ta = $('inspector').querySelector('textarea'); if (ta) { ta.focus(); ta.select(); }
}

// ================= timeline =================
// Sound lines: every project has Voice, Music and Sound FX, and a person can add more of each.
const KINDS = [['voice', 'Voice'], ['music', 'Music'], ['sfx', 'Sound FX']];
let active = {};                  // the line of each kind that new sounds go to
function allLines() {
  if (!Array.isArray(P.lines)) P.lines = [];
  const base = KINDS.map(([k, l]) => P.lines.find((x) => x.id === k) || { id: k, kind: k, name: l });
  const out = [];
  for (const b of base) out.push(b, ...P.lines.filter((x) => x.kind === b.kind && x.id !== b.id));
  return out;
}
const lineOf = (track) => allLines().find((l) => l.id === track);
const kindOf = (track) => (lineOf(track) || {}).kind || String(track).replace(/\d+$/, '');
const lineFor = (kind) => (lineOf(active[kind]) && kindOf(active[kind]) === kind ? active[kind] : kind);
function addLine(kind) {
  const before = snap(), same = allLines().filter((l) => l.kind === kind);
  let n = same.length + 1; while (lineOf(kind + n)) n++;
  const label = KINDS.find((k) => k[0] === kind)[1];
  if (same.length === 1 && !P.lines.some((x) => x.id === kind)) P.lines.push({ id: kind, kind, name: label + ' 1' });
  P.lines.push({ id: kind + n, kind, name: `${label} ${same.length + 1}` });
  active[kind] = kind + n;
  done(before);
}
function renameLine(line) {
  const name = prompt('Name for this line (a character name works well for voices):', line.name);
  if (name == null || !name.trim()) return;
  const before = snap();
  const i = P.lines.findIndex((x) => x.id === line.id);
  if (i < 0) P.lines.push({ ...line, name: name.trim().slice(0, 24) }); else P.lines[i].name = name.trim().slice(0, 24);
  done(before);
}
function removeLine(line) {
  const before = snap();
  P.lines = P.lines.filter((x) => x.id !== line.id);
  if (active[line.kind] === line.id) delete active[line.kind];
  done(before);
}
const rowList = () => [{ id: 'scenes', kind: 'scenes', name: 'Scenes' }, { id: 'text', kind: 'text', name: 'Words' }, ...allLines()];
const LANE = 22;
function fitZoom() { const w = $('tlScroll').clientWidth - 20; pps = clamp(w / C.duration, 8, 400); $('zoom').value = 0; $('zoom').dataset.base = pps; }
function lanes(items) {           // stack things that overlap in time
  const ends = [];
  for (const it of [...items].sort((a, b) => a.t - b.t)) {
    let l = ends.findIndex((e) => e <= it.t + 1e-6);
    if (l < 0) l = ends.length;
    ends[l] = it.t + it.len; it.lane = l;
  }
  return Math.max(1, ends.length);
}
function drawTimeline() {
  if (!C) return;
  const inner = $('tlInner'), labels = $('tlLabels');
  const width = Math.max(C.duration * pps + 40, $('tlScroll').clientWidth - 2);
  inner.replaceChildren(); labels.replaceChildren(h('div', { style: 'height:22px' }));
  inner.style.width = width + 'px';
  const ruler = h('div', { class: 'ruler' });
  const step = [0.5, 1, 2, 5, 10, 30].find((s) => s * pps >= 44) || 60;
  for (let t = 0; t <= C.duration; t += step) ruler.append(h('span', { style: `left:${t * pps}px` }, step < 1 ? t.toFixed(1) : String(t)));
  ruler.addEventListener('pointerdown', scrub);
  inner.append(ruler);
  for (const x of C.audio) if (!lineOf(x.track)) x.track = kindOf(x.track) in { voice: 1, music: 1, sfx: 1 } ? kindOf(x.track) : 'voice';
  const lines = rowList();
  for (const line of lines) {
    const key = line.id, kind = line.kind;
    let items;
    if (key === 'scenes') items = C.scenes.map((s) => ({ t: s.start, len: s.dur, ref: s, name: s.id }));
    else if (key === 'text') items = C.text.map((x) => ({ t: x.t, len: x.dur, ref: x, name: x.text.replace(/\n/g, ' ') }));
    else items = C.audio.filter((x) => x.track === key).map((x) => ({ t: x.t, len: clipLen(x), ref: x, name: clipName(x) }));
    const n = lanes(items), rowH = n * LANE + 4;
    const row = h('div', { class: 'row', style: `height:${rowH}px` });
    row.addEventListener('pointerdown', (e) => { if (e.target === row) { if (sel) { sel = null; drawInspector(); } scrub(e); } });
    if (kind === 'scenes' || kind === 'text') labels.append(h('div', { style: `height:${rowH + 1}px` }, line.name));
    else {
      const same = lines.filter((l) => l.kind === kind), first = same[0] === line, on = same.length > 1 && lineFor(kind) === key;
      labels.append(h('div', { class: 'lineLabel' + (on ? ' on' : ''), style: `height:${rowH + 1}px` },
        h('button', { class: 'lineName', title: same.length > 1 ? 'Click to send new sounds to this line. Double-click to rename it.' : 'Double-click to rename this line', onclick: () => { active[kind] = key; drawTimeline(); }, ondblclick: () => renameLine(line) }, line.name),
        first ? h('button', { class: 'lineBtn', title: `Add another ${KINDS.find((k) => k[0] === kind)[1]} line`, onclick: () => addLine(kind) }, '+')
          : !items.length && h('button', { class: 'lineBtn', title: 'Remove this empty line', onclick: () => removeLine(line) }, '\u00d7')));
    }
    for (const it of items) {
      const type = key === 'scenes' ? 'scene' : key === 'text' ? 'text' : 'audio';
      const on = sel && type === sel.type && it.ref.id === sel.id;
      const el = h('div', { class: `clip ${key === 'scenes' ? 'scene' : kind}${on ? ' sel' : ''}`, tabindex: key === 'scenes' ? null : 0, title: it.name,
        style: `left:${it.t * pps}px;top:${2 + it.lane * LANE}px;width:${Math.max(6, it.len * pps - 1)}px` });
      if (type === 'audio') { const wv = waveCanvas(it.ref, Math.max(6, it.len * pps)); if (wv) el.append(wv); }
      el.append(h('span', null, it.name));
      if (type === 'scene') el.addEventListener('click', () => seek(it.ref.start));
      else {
        if (type === 'audio' && !it.ref.song) el.append(h('div', { class: 'hl' }));
        el.append(h('div', { class: 'hr' }));
        el.addEventListener('pointerdown', (e) => clipDown(e, type, it.ref, el));
        el.addEventListener('focus', () => { if (!sel || sel.id !== it.ref.id) { sel = { type, id: it.ref.id }; drawInspector(); render(); } });
      }
      row.append(el);
    }
    inner.append(row);
  }
  inner.append(h('div', { id: 'playhead', style: `left:${T * pps}px` }));
}
function waveCanvas(clip, w) {
  const wv = A.wave(clip, w); if (!wv) return null;
  const cv = h('canvas', { width: Math.min(2000, Math.ceil(w)), height: 20 }), g = cv.getContext('2d');
  g.fillStyle = '#fff';
  const len = clipLen(clip), off = clip.offset || 0;
  for (let x = 0; x < cv.width; x++) {
    let tt = off + (x / cv.width) * len; if (clip.song || clip.loop) tt %= wv.dur;
    const v = wv.pk[Math.min(wv.pk.length - 1, Math.floor((tt / wv.dur) * wv.pk.length))] || 0;
    const hh = Math.max(1, Math.min(18, v * 26)); g.fillRect(x, 10 - hh / 2, 1, hh);
  }
  return cv;
}
function scrub(e) {
  const inner = $('tlInner');
  const at = (ev) => seek((ev.clientX - inner.getBoundingClientRect().left) / pps);
  at(e);
  const move = (ev) => at(ev), up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
function clipDown(e, type, item, el) {
  e.preventDefault(); el.focus({ preventScroll: true });
  if (playing) stopPlay();
  const mode = e.target.classList.contains('hl') ? 'L' : e.target.classList.contains('hr') ? 'R' : 'M';
  sel = { type, id: item.id }; drawInspector(); render();
  document.querySelectorAll('.clip.sel').forEach((c) => c.classList.remove('sel')); el.classList.add('sel');
  const before = snap(), x0 = e.clientX, t0 = item.t, len0 = clipLen(item), off0 = item.offset || 0;
  const buf = type === 'audio' ? A.buffer(item) : null, full = buf ? buf.duration : Infinity;
  let moved = false;
  const move = (ev) => {
    const dt = (ev.clientX - x0) / pps;
    if (!moved && Math.abs(ev.clientX - x0) < 3) return;
    moved = true; touch(item);
    if (mode === 'M') item.t = snapT(clamp(t0 + dt, 0, Math.max(0, C.duration - 0.1)));
    else if (mode === 'R') {
      const max = type === 'audio' && !(item.song || item.loop) ? full - off0 : 600;
      item.dur = +clamp(snapT(len0 + dt), 0.1, max).toFixed(2);
    } else {
      const d = clamp(snapT(dt), -Math.min(off0, t0), len0 - 0.1);
      item.t = +(t0 + d).toFixed(2); item.offset = +(off0 + d).toFixed(3); item.dur = +(len0 - d).toFixed(2);
    }
    const len = clipLen(item);
    el.style.left = item.t * pps + 'px'; el.style.width = Math.max(6, len * pps - 1) + 'px';
    render();
  };
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (moved) done(before); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}

// ================= inspector =================
function field(label, input) { return h('label', null, label, input); }
function num(value, set, { min = 0, max = 9999, step = 0.05 } = {}) {
  return h('input', { type: 'number', value: +(+value).toFixed(2), min, max, step, onchange: (e) => { const v = clamp(+e.target.value || 0, min, max); set(v); } });
}
function change(item, fn, { redraw = true } = {}) { const before = snap(); fn(); touch(item); if (playing) stopPlay(); if (redraw) done(before); else { if (before !== snap()) { undo.push(before); redo = []; } save(); render(); drawTimeline(); } }
function drawInspector() {
  const box = $('inspector'); if (!C) return;
  const item = findSel();
  lastScene = R.sceneAt(T);
  if (!item) {
    box.replaceChildren(
      h('h3', null, 'This cartoon'),
      h('p', null, `${fmt(C.duration)} long, ${C.scenes.length} scene${C.scenes.length === 1 ? '' : 's'}, ${C.size[0]} x ${C.size[1]} pixels.`),
      h('p', null, 'Click a block on the timeline, or words on the picture, to change it. Drag words on the picture to move them.'),
      h('p', null, 'To add your voice: put the red line where you want to start and press Record voice. The cartoon plays while you talk.'),
      h('p', null, 'Space plays and pauses. Delete removes the picked block. Ctrl+Z undoes.'));
    return;
  }
  if (sel.type === 'text') {
    const K = TEXT_KINDS[item.kind];
    const scene = R.sceneAt(item.t + 0.01);
    const actors = scene.layers.filter((L) => (!L.kind || L.kind === 'sprite') && !/^L\d+$/.test(L.id));
    const canAnchor = ['bubble', 'thought', 'shout'].includes(K.box);
    const ta = h('textarea', { oninput: (e) => { change(item, () => { item.text = e.target.value; }, { redraw: false }); } }, item.text);
    const colors = Object.entries({ ...PALETTE, ...C.palette }).filter(([k]) => /^[a-zA-Z]$/.test(k));
    const cur = item.color || K.color;
    box.replaceChildren(
      h('h3', null, 'Words'),
      field('What it says', ta),
      field('Kind', h('select', { onchange: (e) => change(item, () => { item.kind = e.target.value; delete item.anim; delete item.color; delete item.size; }) },
        Object.entries(TEXT_KINDS).map(([k, v]) => h('option', { value: k, selected: k === item.kind }, v.label)))),
      canAnchor && field('Who says it', h('select', { onchange: (e) => change(item, () => { if (e.target.value) { item.actor = e.target.value; delete item.ox; delete item.oy; } else delete item.actor; }) },
        h('option', { value: '' }, 'Nobody (place it myself)'), actors.map((L) => h('option', { value: L.id, selected: L.id === item.actor }, L.id)))),
      h('div', { class: 'two' },
        field('Starts at (s)', num(item.t, (v) => change(item, () => { item.t = v; }), { max: C.duration })),
        field('Stays for (s)', num(item.dur, (v) => change(item, () => { item.dur = v; }), { min: 0.1, max: 600 }))),
      h('div', { class: 'two' },
        field('How it appears', h('select', { onchange: (e) => change(item, () => { item.anim = e.target.value; }) }, TEXT_ANIMS.map((a) => h('option', { value: a, selected: a === (item.anim || K.anim) }, { none: 'Just appears', pop: 'Pops', type: 'Types out', fade: 'Fades in', slide: 'Slides up', drop: 'Drops in', shake: 'Shakes' }[a])))),
        field('Size', h('select', { onchange: (e) => change(item, () => { item.size = +e.target.value; }) }, [1, 2, 3, 4].map((s) => h('option', { value: s, selected: s === (item.size || K.size || 1) }, s + 'x'))))),
      h('label', null, 'Letter color', h('div', { class: 'swatches' }, colors.map(([k, v]) => h('button', { class: k === cur ? 'on' : '', style: `background:${v}`, title: v, 'aria-label': 'Color ' + v, onclick: () => change(item, () => { item.color = k; }) })))),
      h('div', { class: 'acts' },
        h('button', { class: 'btn small', onclick: () => change(item, () => { delete item.x; delete item.y; delete item.ox; delete item.oy; }) }, 'Reset place'),
        h('button', { class: 'btn small', onclick: () => { const before = snap(); const c2 = { ...item, id: store.uid('t'), t: snapT(Math.min(item.t + item.dur, C.duration - 0.2)), user: true }; delete c2.edited; C.text.push(c2); sel = { type: 'text', id: c2.id }; done(before); } }, 'Copy'),
        h('button', { class: 'btn small danger', onclick: () => removeItem('text', item) }, 'Delete')));
    return;
  }
  const len = clipLen(item), buf = A.buffer(item);
  box.replaceChildren(
    h('h3', null, item.song ? 'Music' : item.sfx ? 'Sound effect' : 'Sound'),
    field('Name', h('input', { value: clipName(item), onchange: (e) => change(item, () => { item.name = e.target.value; }) })),
    field(`Loudness: ${Math.round((item.vol ?? 1) * 100)}%`, h('input', { type: 'range', min: 0, max: 200, value: Math.round((item.vol ?? 1) * 100), onchange: (e) => change(item, () => { item.vol = +e.target.value / 100; }) })),
    h('div', { class: 'two' },
      field('Starts at (s)', num(item.t, (v) => change(item, () => { item.t = v; }), { max: C.duration })),
      field('Plays for (s)', num(len, (v) => change(item, () => { item.dur = v; }), { min: 0.1, max: item.song || item.loop || !buf ? 600 : +(buf.duration - (item.offset || 0)).toFixed(2) }))),
    h('div', { class: 'two' },
      field('Fade in (s)', num(item.fadeIn || 0, (v) => change(item, () => { item.fadeIn = v; }), { max: 10, step: 0.1 })),
      field('Fade out (s)', num(item.fadeOut || 0, (v) => change(item, () => { item.fadeOut = v; }), { max: 10, step: 0.1 }))),
    field('Line', h('select', { onchange: (e) => change(item, () => { item.track = e.target.value; }) }, allLines().map((l) => h('option', { value: l.id, selected: l.id === item.track }, l.name)))),
    h('div', { class: 'acts' },
      h('button', { class: 'btn small', onclick: () => A.preview(item) }, 'Listen'),
      !item.song && h('button', { class: 'btn small', title: 'Cut this sound in two at the red line', disabled: !(T > item.t + 0.1 && T < item.t + len - 0.1), onclick: () => {
        const before = snap(); const cut = T - item.t;
        const b = { ...item, id: store.uid('c'), t: snapT(T), offset: (item.offset || 0) + cut, dur: +(len - cut).toFixed(2), user: true, fadeIn: 0 }; delete b.edited;
        item.dur = +cut.toFixed(2); item.fadeOut = 0; touch(item); C.audio.push(b); done(before);
      } }, 'Split at red line'),
      h('button', { class: 'btn small', onclick: () => { const before = snap(); const c2 = { ...item, id: store.uid('c'), t: snapT(Math.min(item.t + len, C.duration - 0.1)), user: true }; delete c2.edited; C.audio.push(c2); sel = { type: 'audio', id: c2.id }; done(before); } }, 'Copy'),
      h('button', { class: 'btn small danger', onclick: () => removeItem('audio', item) }, 'Delete')));
}

// ================= pickers =================
function openDialog(...kids) { dlg.replaceChildren(...kids); if (!dlg.open) dlg.showModal(); }
async function sfxDialog() {
  A.ensure();
  for (const k of Object.keys(SFX)) await A.prepare({ sfx: k });
  openDialog(h('h3', null, 'Sound effects'), h('p', { class: 'dim' }, 'Listen first, then Add puts it at the red line.'),
    h('div', { class: 'tiles' }, Object.entries(SFX).map(([k, v]) => h('div', { class: 'tile' }, h('span', { 'aria-hidden': 'true' }, v.icon), h('span', { class: 'nm' }, v.label),
      h('button', { class: 'btn small', 'aria-label': 'Listen to ' + v.label, onclick: () => A.preview({ sfx: k }) }, 'Listen'),
      h('button', { class: 'btn small primary', 'aria-label': 'Add ' + v.label, onclick: () => addBuiltIn('sfx', k) }, 'Add')))),
    h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => dlg.close() }, 'Done')));
}
async function musicDialog() {
  A.ensure();
  const all = { ...SONGS, ...C.songs };
  for (const k of Object.keys(all)) await A.prepare({ song: k }, C.songs);
  openDialog(h('h3', null, 'Music'), h('p', { class: 'dim' }, 'Add starts the song at the red line and repeats it to the end. Drag its right edge to shorten it. For your own song, use Add sound file.'),
    h('div', { class: 'tiles' }, Object.entries(all).map(([k, v]) => h('div', { class: 'tile' }, h('span', { class: 'nm' }, v.label || k),
      h('button', { class: 'btn small', onclick: () => A.preview({ song: k }) }, 'Listen'),
      h('button', { class: 'btn small primary', onclick: () => { addBuiltIn('song', k); dlg.close(); } }, 'Add')))),
    h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => dlg.close() }, 'Done')));
}
dlg.addEventListener('close', () => { if (A.pre) { try { A.pre.stop(); } catch (e) { /* ended */ } } });
function pickFiles(accept, multiple, fn) {
  const inp = $('filePick'); inp.value = ''; inp.accept = accept; inp.multiple = multiple;
  inp.onchange = () => fn([...inp.files]); inp.click();
}
async function addSoundFiles(files) {
  let t = T;
  for (const f of files) { const clip = await addBlob(f, f.name.replace(/\.\w+$/, ''), t, null); if (clip) t += 0.1; }
}

// ================= export =================
function exportSizes() {
  const [W, H] = C.size, out = [];
  if (W > H) out.push(['YouTube HD (1920 x 1080)', 1920, 1080], ['Smaller file (1280 x 720)', 1280, 720], ['Short / vertical (1080 x 1920, bars above and below)', 1080, 1920], ['Square (1080 x 1080, bars above and below)', 1080, 1080]);
  else if (W < H) out.push(['Short / vertical (1080 x 1920)', 1080, 1920], ['Smaller file (720 x 1280)', 720, 1280], ['Square (1080 x 1080, bars at the sides)', 1080, 1080]);
  else out.push(['Square (1080 x 1080)', 1080, 1080], ['Short / vertical (1080 x 1920, bars above and below)', 1080, 1920], ['YouTube HD (1920 x 1080, bars at the sides)', 1920, 1080]);
  return out;
}
function videoType() {
  for (const t of ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) return t;
  return null;
}
function exportDialog() {
  if (playing) stopPlay();
  const type = videoType();
  if (!type) { openDialog(h('h3', null, 'Export video'), h('p', null, 'This browser cannot record video. Open the studio in Chrome or Edge on a computer.'), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => dlg.close() }, 'Close'))); return; }
  const sizes = exportSizes();
  openDialog(h('h3', null, 'Export video'),
    h('div', { class: 'opts' }, sizes.map(([label], i) => h('label', null, h('input', { type: 'radio', name: 'size', value: i, checked: i === 0 }), label))),
    h('p', { class: 'dim' }, `The cartoon plays once while it records (${fmt(C.duration)}). Keep this tab open and in front until it finishes. The file is ${type.includes('mp4') ? 'an MP4' : 'a WebM'} video.`),
    h('div', { class: 'acts' },
      h('button', { class: 'btn', onclick: () => savePicture() }, 'Save this frame as a picture'),
      h('button', { class: 'btn', onclick: () => dlg.close() }, 'Cancel'),
      h('button', { class: 'btn primary', onclick: () => { const i = +dlg.querySelector('input[name=size]:checked').value; runExport(sizes[i][1], sizes[i][2], type); } }, 'Start')));
}
const fileName = (ext) => (P.title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'pixel-toon') + '.' + ext;
function download(blob, name) { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
function savePicture() {
  const [W, H] = C.size, k = Math.max(1, Math.floor(1920 / Math.max(W, H)));
  const cv = h('canvas', { width: W * k, height: H * k }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(stage, 0, 0, W * k, H * k);
  cv.toBlob((b) => download(b, fileName('png')));
}
async function runExport(w, h2, type) {
  const [W, H] = C.size;
  const out = h('canvas', { width: w, height: h2 }), g = out.getContext('2d');
  const small = h('canvas', { width: W, height: H }), sg = small.getContext('2d');
  const k = Math.min(w / W, h2 / H), dw = Math.round(W * k), dh = Math.round(H * k), dx = Math.round((w - dw) / 2), dy = Math.round((h2 - dh) / 2);
  const paint = (t) => { R.draw(sg, t); g.fillStyle = '#000'; g.fillRect(0, 0, w, h2); g.imageSmoothingEnabled = false; g.drawImage(small, dx, dy, dw, dh); };
  A.ensure(); await prepareAll();
  const dest = A.ctx.createMediaStreamDestination(); A.master.connect(dest);
  const stream = out.captureStream(30); dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  const mr = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: w * h2 > 1500000 ? 10e6 : 6e6, audioBitsPerSecond: 192000 });
  const chunks = []; mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  let cancelled = false, finished = false;
  const bar = h('progress', { max: 1, value: 0 }), note = h('p', { class: 'dim' }, 'Recording... keep this tab in front.');
  openDialog(h('h3', null, 'Making your video'), bar, note, h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { cancelled = true; } }, 'Cancel')));
  dlg.oncancel = (e) => { if (!finished) { e.preventDefault(); cancelled = true; } };
  const stopAll = () => { finished = true; A.stop(); try { A.master.disconnect(dest); } catch (e) { /* gone */ } stream.getTracks().forEach((t) => t.stop()); dlg.oncancel = null; };
  mr.onstop = () => {
    stopAll();
    if (cancelled) { dlg.close(); render(); return; }
    const ext = type.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: type.split(';')[0] });
    const url = URL.createObjectURL(blob);
    openDialog(h('h3', null, 'Your video is ready'), h('video', { src: url, controls: true }),
      h('p', { class: 'dim' }, `${w} x ${h2}, ${(blob.size / 1048576).toFixed(1)} MB.` + (ext === 'webm' ? ' YouTube accepts WebM files. Chrome or Edge can make MP4 instead.' : '')),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => { dlg.close(); URL.revokeObjectURL(url); } }, 'Close'), h('button', { class: 'btn primary', onclick: () => download(blob, fileName(ext)) }, 'Download video')));
    render();
  };
  paint(0); mr.start(250);
  const at = A.play(C.audio, 0);
  const loop = () => {
    if (finished) return;
    const t = A.ctx.currentTime - at;
    if (cancelled || t >= C.duration + 0.25) { if (mr.state !== 'inactive') mr.stop(); return; }
    paint(clamp(t, 0, C.duration - 0.001)); bar.value = clamp(t / C.duration, 0, 1);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// ================= wiring =================
$('back').onclick = async () => { clearTimeout(saveTimer); if (P) { P.updated = Date.now(); await store.putProject(P); } showHome(); };
$('title').onchange = (e) => { P.title = e.target.value.trim() || 'My cartoon'; e.target.value = P.title; save(); };
$('undo').onclick = doUndo; $('redo').onclick = doRedo;
$('playBtn').onclick = () => (playing ? stopPlay() : startPlay());
$('toStart').onclick = () => seek(0);
$('recBtn').onclick = startRecording;
$('micSel').onchange = (e) => { if (e.target.value === '?') { fillMics(true); return; } if (e.target.value) localStorage.setItem('pts.mic', e.target.value); else localStorage.removeItem('pts.mic'); };
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', () => fillMics());
$('exportBtn').onclick = exportDialog;
$('addSfx').onclick = sfxDialog; $('addMusic').onclick = musicDialog;
$('addFile').onclick = () => pickFiles('audio/*,.mp3,.wav,.m4a,.ogg', true, addSoundFiles);
$('openFile').onclick = () => pickFiles('.pixeltoon,.json,application/json', false, (f) => f[0] && importFile(f[0]));
$('saveFile').onclick = async () => download(await store.packProject(P), fileName('pixeltoon'));
const addSel = $('addText');
addSel.append(h('option', { value: '' }, '+ Add words...'), ...Object.entries(TEXT_KINDS).map(([k, v]) => h('option', { value: k }, v.label)));
addSel.onchange = () => { if (addSel.value) addText(addSel.value); addSel.value = ''; };
$('zoom').oninput = (e) => { const base = +e.target.dataset.base || 40; pps = base * Math.pow(12, e.target.value / 100); drawTimeline(); $('tlScroll').scrollLeft = Math.max(0, T * pps - 200); };
$('tlScroll').addEventListener('scroll', () => { $('tlLabels').scrollTop = $('tlScroll').scrollTop; });
addEventListener('resize', () => { if (C) { fitStage(); render(); } });
const tl = $('timeline');
tl.addEventListener('dragover', (e) => e.preventDefault());
tl.addEventListener('drop', (e) => { e.preventDefault(); const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('audio') || /\.(mp3|wav|m4a|ogg)$/i.test(f.name)); if (files.length) addSoundFiles(files); });
addEventListener('keydown', (e) => {
  if (!C || dlg.open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { if (typing) return; e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { if (typing) return; e.preventDefault(); doRedo(); return; }
  if (typing) return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); playing ? stopPlay() : startPlay(); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && findSel()) { e.preventDefault(); removeItem(sel.type, findSel()); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 0.05), it = findSel();
    if (it && e.target.classList.contains('clip')) { e.preventDefault(); change(it, () => { it.t = +clamp(it.t + d, 0, C.duration - 0.1).toFixed(2); }); const again = [...document.querySelectorAll('.clip.sel')][0]; if (again) again.focus(); }
    else { e.preventDefault(); seek(T + d); }
  } else if (e.key === 'Home') seek(0);
});
addEventListener('beforeunload', () => { if (P) { P.updated = Date.now(); store.putProject(P); } });

async function boot() {
  try {
    const list = await (await fetch('cartoons/index.json', { cache: 'no-cache' })).json();
    const got = await Promise.all(list.map((e) => fetch('cartoons/' + e.file, { cache: 'no-cache' }).then((r) => r.json()).catch(() => null)));
    shipped = got.filter(Boolean);
  } catch (e) { shipped = []; }
  const q = new URLSearchParams(location.search);
  if (q.get('p') && await store.getProject(q.get('p'))) return openProject(q.get('p'));
  const c = shipped.find((s) => s.id === q.get('c'));
  if (c) return openShipped(c);
  showHome();
}
boot();
