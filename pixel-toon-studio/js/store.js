// Pixel Toon Studio: saving. Projects and recordings live in this browser (IndexedDB).
let dbp = null;
function db() {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('pixel-toon-studio', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('projects', { keyPath: 'id' }); r.result.createObjectStore('audio', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode); const out = fn(t.objectStore(store));
    t.oncomplete = () => res(out && 'result' in out ? out.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
export const listProjects = () => tx('projects', 'readonly', (s) => s.getAll());
export const getProject = (id) => tx('projects', 'readonly', (s) => s.get(id));
export const putProject = (p) => tx('projects', 'readwrite', (s) => s.put(p));
export const deleteProject = (id) => tx('projects', 'readwrite', (s) => s.delete(id));
export const putAudio = (a) => tx('audio', 'readwrite', (s) => s.put(a));
export const getAudio = (id) => tx('audio', 'readonly', (s) => s.get(id));
export const deleteAudio = (id) => tx('audio', 'readwrite', (s) => s.delete(id));
export const uid = (p = 'x') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const toB64 = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
function fromB64(data, type) {
  const bin = atob(data), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type });
}
// One file holding the project and every recording it uses.
export async function packProject(project) {
  const audio = {};
  for (const clip of project.cartoon.audio) {
    if (!clip.src || audio[clip.src]) continue;
    const a = await getAudio(clip.src);
    if (a) audio[clip.src] = { name: a.name, type: a.blob.type, data: await toB64(a.blob) };
  }
  return new Blob([JSON.stringify({ app: 'pixel-toon-studio', version: 1, project, audio })], { type: 'application/json' });
}
export async function unpackProject(obj) {
  for (const [id, a] of Object.entries(obj.audio || {})) await putAudio({ id, name: a.name, blob: fromB64(a.data, a.type) });
  return obj.project;
}
