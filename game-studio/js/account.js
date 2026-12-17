// Mr. Morris's Game Studio: talking to the class server (sign-in, games, questions,
// messages, assignments and background videos). Separate from AI Studio in every way:
// its own server, its own sign-in, its own saved keys (mmgs.*).
(function () {
  'use strict';
  const DEFAULT_API = 'https://game-studio.macknmorris.workers.dev';
  const qs = new URLSearchParams(location.search);
  if (qs.get('api')) { try { localStorage.setItem('mmgs.api', qs.get('api') === 'default' ? '' : qs.get('api')); } catch (e) { /* ignore */ } }
  const BASE = (function () { try { return localStorage.getItem('mmgs.api') || DEFAULT_API; } catch (e) { return DEFAULT_API; } })().replace(/\/+$/, '');

  let auth = null;
  try { auth = JSON.parse(localStorage.getItem('mmgs.auth')) || null; } catch (e) { auth = null; }
  const fpCache = {}, baseCache = {};

  function setAuth(a) {
    auth = a;
    try { if (a) localStorage.setItem('mmgs.auth', JSON.stringify(a)); else localStorage.removeItem('mmgs.auth'); } catch (e) { /* ignore */ }
  }

  async function api(path, opts) {
    opts = opts || {};
    const headers = Object.assign({}, opts.headers || {});
    if (auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;
    let bodyOut = opts.body;
    if (bodyOut && !(bodyOut instanceof Blob) && !(bodyOut instanceof ArrayBuffer) && typeof bodyOut !== 'string') { bodyOut = JSON.stringify(bodyOut); headers['Content-Type'] = 'application/json'; }
    let res;
    try { res = await fetch(BASE + path, { method: opts.method || 'GET', headers, body: bodyOut }); }
    catch (e) { const err = new Error('Could not reach the class server. Check the internet connection.'); err.offline = true; throw err; }
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && data.error) || ('The server said ' + res.status + '.'));
      err.status = res.status; err.data = data;
      if (res.status === 401 && auth && !/signin|join|teacher-login/.test(path)) { setAuth(null); err.signedOut = true; }
      throw err;
    }
    return data;
  }

  // A cheap fingerprint of a picture or sound, to send only the ones that changed.
  function fp(entry) {
    const parts = [entry.name, entry.fps, entry.scale, entry.smooth, entry.kind, entry.bg];
    const sample = s => { s = String(s || ''); let h1 = 0x811c9dc5, h2 = 7; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = (h2 * 31 + c) | 0; } return s.length + ':' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36); };
    (entry.frames || []).forEach(f => parts.push(sample(f)));
    if (entry.src) parts.push(sample(entry.src));
    return parts.join('|');
  }
  function split(P) {
    const project = Object.assign({}, P);
    delete project.art; delete project.sounds;
    const cur = {};
    Object.keys(P.art || {}).forEach(id => { cur['a:' + id] = P.art[id]; });
    Object.keys(P.sounds || {}).forEach(id => { cur['s:' + id] = P.sounds[id]; });
    return { project, cur };
  }

  const A = {
    BASE,
    get me() { return auth; },
    signedIn: () => !!(auth && auth.token),
    isTeacher: () => !!(auth && auth.role === 'teacher'),
    api,
    async signIn(name, pin) { const r = await api('/api/signin', { method: 'POST', body: { name, pin } }); setAuth(r); return r; },
    async join(code, name, pin) { const r = await api('/api/join', { method: 'POST', body: { code, name, pin } }); setAuth(r); return r; },
    async teacherLogin(password) { const r = await api('/api/teacher-login', { method: 'POST', body: { password } }); setAuth(r); return r; },
    signOut() { setAuth(null); try { localStorage.removeItem('mmgs.lastCloud'); } catch (e) { /* ignore */ } },
    meInfo: active => api('/api/me' + (active ? '?active=1' : '')),

    listGames: owner => api('/api/games' + (owner ? '?owner=' + encodeURIComponent(owner) : '')).then(r => r.games),
    async loadGame(id) {
      const r = await api('/api/games/' + encodeURIComponent(id));
      fpCache[id] = r.fps || {}; baseCache[id] = r.meta.updated_at;
      return r;
    },
    async createGame(P, assignmentId) {
      const { project, cur } = split(P);
      const assets = {}, fps = {};
      Object.keys(cur).forEach(k => { fps[k] = fp(cur[k]); assets[k] = { fp: fps[k], entry: cur[k] }; });
      const r = await api('/api/games', { method: 'POST', body: { project, assets, assignment_id: assignmentId || null } });
      fpCache[r.id] = fps; baseCache[r.id] = r.updated_at;
      return r;
    },
    async saveGame(P, force) {
      const { project, cur } = split(P);
      const known = fpCache[P.id] || {}, assets = {}, fps = {};
      Object.keys(cur).forEach(k => { fps[k] = fp(cur[k]); if (known[k] !== fps[k]) assets[k] = { fp: fps[k], entry: cur[k] }; });
      const r = await api('/api/games/' + encodeURIComponent(P.id), { method: 'PUT', body: { project, assets, keep: Object.keys(cur), base: baseCache[P.id] || 0, force: !!force } });
      fpCache[P.id] = fps; baseCache[P.id] = r.updated_at;
      return r;
    },
    deleteGame: id => api('/api/games/' + encodeURIComponent(id), { method: 'DELETE' }),
    copyGame: (id, to, title) => api('/api/games/' + encodeURIComponent(id) + '/copy', { method: 'POST', body: { to, title } }),
    async uploadMedia(file) {
      const r = await api('/api/media', { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'video/mp4' } });
      return r.url;
    },
    notes: () => api('/api/notes').then(r => r.notes),
    sendNote: (kind, text, gameId) => api('/api/notes', { method: 'POST', body: { kind, text, game_id: gameId || null } }),
    markRead: () => api('/api/notes/read', { method: 'POST', body: {} }),
    assignments: () => api('/api/assignments').then(r => r.assignments),
    startAssignment: id => api('/api/assignments/' + encodeURIComponent(id) + '/start', { method: 'POST', body: {} }),
    submitAssignment: (id, gameId) => api('/api/assignments/' + encodeURIComponent(id) + '/submit', { method: 'POST', body: { game_id: gameId } }),
    // Sends a request and reads the answer line by line (each line is JSON). Used for Claude.
    async stream(path, bodyObj, onLine) {
      const headers = { 'Content-Type': 'application/json' };
      if (auth && auth.token) headers.Authorization = 'Bearer ' + auth.token;
      let res;
      try { res = await fetch(BASE + path, { method: 'POST', headers, body: JSON.stringify(bodyObj) }); }
      catch (e) { throw new Error('Could not reach the class server. Check the internet connection.'); }
      if (!res.ok) {
        let data = null; try { data = await res.json(); } catch (e) { /* ignore */ }
        const err = new Error((data && data.error) || ('The server said ' + res.status + '.')); err.status = res.status;
        if (res.status === 401 && auth) { setAuth(null); err.signedOut = true; }
        throw err;
      }
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '', last = null;
      for (;;) {
        const { value, done } = await reader.read();
        if (value) buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) { last = JSON.parse(line); onLine(last); } }
        if (done) break;
      }
      if (buf.trim()) { last = JSON.parse(buf); onLine(last); }
      return last;
    },
    playURL: id => 'index.html?game=' + encodeURIComponent(id) + '&play=1',
    editURL: id => 'index.html?game=' + encodeURIComponent(id),
  };
  window.GS_ACCOUNT = A;
})();
