// Tiny IndexedDB wrapper. Everything stays in this browser.
const DB = 'clay-studio', VER = 2;
let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, VER);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const s of ['objects', 'scenes', 'audio', 'parts']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
function tx(store, mode, fn) {
  return open().then(d => new Promise((res, rej) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  }));
}
export const put = (store, v) => tx(store, 'readwrite', s => s.put(v));
export const get = (store, id) => tx(store, 'readonly', s => s.get(id));
export const all = (store) => tx(store, 'readonly', s => s.getAll());
export const del = (store, id) => tx(store, 'readwrite', s => s.delete(id));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
