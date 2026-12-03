// Save / open project files (one scene + everything it uses) and full backups.
import * as DB from './db.js';
import { blobToDataURL, dataURLToBlob, download, toast } from './ui.js';

const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (str) => { const s = atob(str); const a = new Int8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = (s.charCodeAt(i) << 24) >> 24; return a; };

async function packObject(o) {
  return { ...o, srcBlob: o.srcBlob ? await blobToDataURL(o.srcBlob) : null, edits: o.edits ? b64(new Uint8Array(o.edits.buffer, o.edits.byteOffset, o.edits.byteLength)) : null };
}
async function packAudio(a) { return { id: a.id, name: a.name, data: await blobToDataURL(a.blob) }; }
async function packPart(p) { const images = {}; for (const [k, b] of Object.entries(p.images || {})) images[k] = await blobToDataURL(b); return { ...p, images }; }
async function packScene(s) { return { ...s, bgImage: s.bgImage ? await blobToDataURL(s.bgImage) : null, floorImage: s.floorImage ? await blobToDataURL(s.floorImage) : null }; }

const safe = (n) => (n || 'frame-freak').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'frame-freak';

// One scene with all its characters, voices and face pictures.
export async function saveProject(scene) {
  const objIds = new Set(scene.cast.map(c => c.objId));
  const partIds = new Set();
  for (const c of scene.cast) for (const k of ['eyeStyle', 'mouthStyle']) { const v = String(c.face?.[k] || ''); if (v.startsWith('png:')) partIds.add(v.slice(4)); }
  const audioIds = new Set(scene.clips.map(c => c.audioId).filter(Boolean));
  const objects = [], audio = [], parts = [];
  for (const id of objIds) { const o = await DB.get('objects', id); if (o) objects.push(await packObject(o)); }
  for (const id of audioIds) { const a = await DB.get('audio', id); if (a) audio.push(await packAudio(a)); }
  for (const id of partIds) { const p = await DB.get('parts', id); if (p) parts.push(await packPart(p)); }
  const bundle = { app: 'frame-freak', kind: 'project', version: 1, saved: new Date().toISOString(), scenes: [await packScene(scene)], objects, audio, parts };
  download(new Blob([JSON.stringify(bundle)], { type: 'application/json' }), safe(scene.name) + '.framefreak');
  toast('Project file saved. Open it later with 📂 Open project.');
}

// Everything: library, scenes, recordings, face pictures.
export async function backupAll() {
  toast('Packing up everything…');
  const bundle = { app: 'frame-freak', kind: 'backup', version: 1, saved: new Date().toISOString(), scenes: [], objects: [], audio: [], parts: [] };
  for (const s of await DB.all('scenes')) bundle.scenes.push(await packScene(s));
  for (const o of await DB.all('objects')) bundle.objects.push(await packObject(o));
  for (const a of await DB.all('audio')) bundle.audio.push(await packAudio(a));
  for (const p of await DB.all('parts')) bundle.parts.push(await packPart(p));
  download(new Blob([JSON.stringify(bundle)], { type: 'application/json' }), 'frame-freak-backup-' + new Date().toISOString().slice(0, 10) + '.framefreak');
  toast(`Backup saved: ${bundle.scenes.length} scene(s), ${bundle.objects.length} object(s).`);
}

// Opens a project or backup file. Returns the id of the first scene it added.
export async function openBundle(file) {
  const data = JSON.parse(await file.text());
  if (data.app !== 'frame-freak' && data.app !== 'clay-studio') throw new Error('not a Frame Freak file');
  for (const o of data.objects || []) {
    const rec = { ...o, srcBlob: o.srcBlob ? await dataURLToBlob(o.srcBlob) : null, edits: o.edits ? unb64(o.edits) : null };
    await DB.put('objects', rec);
  }
  for (const a of data.audio || []) await DB.put('audio', { id: a.id, name: a.name, blob: await dataURLToBlob(a.data) });
  for (const p of data.parts || []) { const images = {}; for (const [k, u] of Object.entries(p.images || {})) images[k] = await dataURLToBlob(u); await DB.put('parts', { ...p, images }); }
  let first = null;
  const existing = new Set((await DB.all('scenes')).map(s => s.id));
  for (const s of data.scenes || []) {
    const sc = { ...s, bgImage: s.bgImage ? await dataURLToBlob(s.bgImage) : null, floorImage: s.floorImage ? await dataURLToBlob(s.floorImage) : null };
    if (data.kind === 'project' && existing.has(sc.id)) { sc.id = DB.uid(); sc.name = sc.name + ' (opened copy)'; }
    sc.updated = Date.now();
    await DB.put('scenes', sc);
    first = first || sc.id;
  }
  return { first, scenes: (data.scenes || []).length, objects: (data.objects || []).length, kind: data.kind };
}
