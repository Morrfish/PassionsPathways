// Talks to the AI Studio server. Keeps the sign-in token for this browser tab session.
import { CONFIG } from './config.js';

const KEY = 'aistudio.session';

export function session() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
export function saveSession(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: stays signed in for this page only */ }
  memory = s;
}
export function signOut() {
  try { localStorage.removeItem(KEY); } catch {}
  memory = null;
  location.href = 'index.html';
}
let memory = null;
const token = () => (session() || memory || {}).token;

export class ApiError extends Error {
  constructor(status, data) { super(data.error || 'Something went wrong.'); this.status = status; this.data = data; }
}

export async function api(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (token()) headers.Authorization = 'Bearer ' + token();
  if (opts.json !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(opts.json); }
  let res;
  try {
    res = await fetch(CONFIG.API_BASE + path, { method: opts.method || (opts.json !== undefined ? 'POST' : 'GET'), headers, body: opts.body });
  } catch {
    throw new ApiError(0, { error: "Can't reach AI Studio. Check your internet connection." });
  }
  const signingIn = /^\/api\/(signin|join|teacher-login|login|dev-login)$/.test(path);
  if (res.status === 401 && !signingIn) { signOut(); throw new ApiError(401, { error: 'Please sign in again.' }); }
  if (opts.raw) {
    if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => ({})));
    return res;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

// POST that answers with server-sent events. handlers: { start, thinking, text, done, fail }
// A build's server sends a heartbeat every 30 seconds. If nothing at all arrives for 80 seconds, or the
// connection ends without a finish, the build was cut off: this throws an error with .cutOff = true.
export class CutOff extends Error {
  constructor() { super('The build was cut off before it finished.'); this.cutOff = true; }
}
export async function stream(path, json, handlers) {
  const res = await api(path, { json, raw: true });
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '', finished = false;
  for (;;) {
    let timer;
    const quiet = new Promise(r => { timer = setTimeout(() => r({ stalled: true }), 80_000); });
    const got = await Promise.race([reader.read(), quiet]);
    clearTimeout(timer);
    if (got.stalled) { reader.cancel().catch(() => {}); throw new CutOff(); }
    if (got.done) break;
    buf += dec.decode(got.value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
      const ev = (chunk.match(/^event: (.*)$/m) || [])[1];
      const data = (chunk.match(/^data: (.*)$/m) || [])[1];
      if (ev === 'done' || ev === 'fail') finished = true;
      if (ev && handlers[ev]) handlers[ev](data ? JSON.parse(data) : {});
    }
  }
  if (!finished) throw new CutOff();
}

export function requireSession(role) {
  const s = session();
  if (!s || !s.token) { location.href = 'index.html'; return null; }
  if (role === 'teacher' && s.role !== 'teacher') { location.href = 'studio.html'; return null; }
  return s;
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtCredits = n => (Math.round((n || 0) * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 });
export const when = ts => {
  const d = new Date(ts), now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

export function toast(msg, bad) {
  document.querySelectorAll('.toast').forEach(x => x.remove()); // one at a time
  const t = document.createElement('div');
  t.className = 'toast' + (bad ? ' bad' : '');
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), bad ? 5000 : 2600);
}

export function footer() {
  return `<footer class="foot"><b>TECH</b>: Take Risks · Evaluate Work · Create · Have Fun<br>Foundations of Artificial Intelligence · ${esc(CONFIG.TEACHER_NAME)} · ${esc(CONFIG.TEACHER_EMAIL)}</footer>`;
}
