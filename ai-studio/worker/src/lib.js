// Helpers: responses, ids, dates, settings, sign-in tokens, PINs and Google ID token checks.

export const DEFAULT_SETTINGS = {
  paused: false,                 // stops all student requests
  daily_credits: 25,             // 1 credit = $0.01 of API cost
  weekly_credits: 100,
  models: { haiku: true, sonnet: true, opus: false },
  default_model: 'haiku',
  max_output_tokens: 32000,
  free_prompt: true,             // false = students must start from a template
  max_prompt_chars: 1500,
  require_reflection: true,      // students explain their work before asking to download
  hours: { enabled: false, start: '07:30', end: '15:30', days: [1, 2, 3, 4, 5] },
  timezone: 'America/New_York',
  join_code: '',                 // students type this to make an account (made automatically if empty)
  require_approval: false,       // new students wait for the teacher before they can build
  exports_enabled: true,         // approved apps can be built as Windows and Android apps
  announcement: '',              // message shown at the top of every student's studio
  maps_enabled: true,            // apps may show Google Maps and OpenStreetMap maps
  gallery_code: '',              // code testers type to open the showcase (made automatically)
  bonus_amount: 20,              // credits per approved bonus request
  bonus_per_month: 2,            // bonus requests a student can make each month
  class_daily_credits: 0,        // whole-class cap per day; 0 = no cap
  extra_rules: '',               // added to the instructions Claude gets for every build
};

export class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra || {}; }
}

export function cors(env, req) {
  const allowed = (env.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim()).filter(Boolean);
  const origin = req.headers.get('Origin') || '';
  const allow = allowed.includes('*') ? '*' : (allowed.includes(origin) ? origin : allowed[0] || '');
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Expose-Headers': 'Content-Disposition',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

export function id(prefix) {
  const b = new Uint8Array(10);
  crypto.getRandomValues(b);
  return prefix + '_' + [...b].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 14);
}

export async function body(req) {
  try { return await req.json(); } catch { throw new HttpError(400, 'The request was not valid JSON.'); }
}

// ---------- dates in the school's time zone ----------
export function localParts(ts, tz) {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
  }).formatToParts(new Date(ts));
  const g = t => p.find(x => x.type === t).value;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  return { day: `${g('year')}-${g('month')}-${g('day')}`, hm: `${g('hour').replace('24', '00')}:${g('minute')}`, dow };
}

export function dayAndWeek(ts, tz) {
  const { day, dow } = localParts(ts, tz);
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - ((dow + 6) % 7)); // back to Monday
  return { day, week: d.toISOString().slice(0, 10) };
}

export function withinHours(settings, ts = Date.now()) {
  const h = settings.hours || {};
  if (!h.enabled) return true;
  const { hm, dow } = localParts(ts, settings.timezone);
  return (h.days || []).includes(dow) && hm >= h.start && hm < h.end;
}

// ---------- settings ----------
export async function getSettings(env) {
  const row = await env.DB.prepare('SELECT json FROM settings WHERE id = 1').first();
  let s = {};
  try { s = row ? JSON.parse(row.json) : {}; } catch { s = {}; }
  return { ...DEFAULT_SETTINGS, ...s, models: { ...DEFAULT_SETTINGS.models, ...(s.models || {}) }, hours: { ...DEFAULT_SETTINGS.hours, ...(s.hours || {}) } };
}

export async function saveSettings(env, s) {
  await env.DB.prepare('INSERT INTO settings (id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json')
    .bind(JSON.stringify(s)).run();
}

// ---------- our own sign-in token (HMAC-signed, 12 hours) ----------
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

async function hmacKey(secret) {
  if (!secret || secret.length < 16) throw new HttpError(500, 'The server is missing SESSION_SECRET. See the setup guide.');
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function makeToken(env, email) {
  const payload = b64u(enc.encode(JSON.stringify({ email, exp: Date.now() + 12 * 3600 * 1000 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(payload));
  return payload + '.' + b64u(sig);
}

export async function readToken(env, token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), fromB64u(sig), enc.encode(payload));
  if (!ok) return null;
  const data = JSON.parse(new TextDecoder().decode(fromB64u(payload)));
  return data.exp > Date.now() ? data : null;
}

// ---------- Google ID token check (RS256 against Google's published keys) ----------
let jwksCache = { at: 0, keys: [] };
async function googleKeys() {
  if (Date.now() - jwksCache.at < 3600 * 1000 && jwksCache.keys.length) return jwksCache.keys;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new HttpError(502, 'Could not reach Google to check the sign-in. Try again.');
  jwksCache = { at: Date.now(), keys: (await r.json()).keys };
  return jwksCache.keys;
}

export async function verifyGoogle(env, credential) {
  const parts = String(credential || '').split('.');
  if (parts.length !== 3) throw new HttpError(401, 'Google sign-in failed. Try again.');
  const header = JSON.parse(new TextDecoder().decode(fromB64u(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(fromB64u(parts[1])));
  const jwk = (await googleKeys()).find(k => k.kid === header.kid);
  if (!jwk) throw new HttpError(401, 'Google sign-in failed. Try again.');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, fromB64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new HttpError(401, 'Google sign-in failed. Try again.');
  if (claims.aud !== env.GOOGLE_CLIENT_ID) throw new HttpError(401, 'This sign-in was made for a different app.');
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss)) throw new HttpError(401, 'Google sign-in failed.');
  if (claims.exp * 1000 < Date.now()) throw new HttpError(401, 'Your Google sign-in expired. Sign in again.');
  if (!claims.email_verified) throw new HttpError(403, 'Your Google email is not verified.');
  return { email: String(claims.email).toLowerCase(), name: claims.name || claims.email, hd: claims.hd || '' };
}

export function teacherEmails(env) {
  return (env.TEACHER_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
}

export function domainAllowed(env, email) {
  const domains = (env.ALLOWED_DOMAINS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  if (!domains.length || teacherEmails(env).includes(email)) return true;
  return domains.includes(email.split('@')[1]);
}

// ---------- student PINs and the teacher password ----------
export function randomSalt() {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return b64u(b);
}

// HMAC with the server's secret, so a copied database alone can't be used to guess PINs.
export async function hashPin(env, salt, pin) {
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode('pin:' + salt + ':' + pin));
  return b64u(sig);
}

export function sameText(a, b) {
  a = String(a || ''); b = String(b || '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function cleanName(name) {
  const n = String(name || '').replace(/\s+/g, ' ').trim();
  if (n.length < 2 || n.length > 30) throw new HttpError(400, 'Use your first name and last initial, like "Ava M."');
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(n)) throw new HttpError(400, 'Names can only use letters, spaces, periods, hyphens and apostrophes.');
  return n;
}

export const studentKey = name => 's:' + name.toLowerCase().replace(/[^\p{L}]+/gu, '-').replace(/^-|-$/g, '');

export function makeJoinCode() {
  const words = ['ROBOT', 'PIXEL', 'NEURON', 'VECTOR', 'MODEL', 'TENSOR', 'BINARY', 'CIRCUIT', 'MATRIX', 'SIGNAL'];
  const b = new Uint8Array(2);
  crypto.getRandomValues(b);
  return words[b[0] % words.length] + '-' + (100 + (b[1] % 900));
}

// Locks a name for 15 minutes after 5 wrong tries.
export async function checkLock(env, key) {
  const r = await env.DB.prepare('SELECT until FROM login_failures WHERE key = ?').bind(key).first();
  if (r && r.until > Date.now()) throw new HttpError(429, 'Too many wrong tries. Wait 15 minutes, or ask your teacher to reset your PIN.');
}
export async function noteFailure(env, key) {
  const now = Date.now();
  const r = await env.DB.prepare('SELECT count FROM login_failures WHERE key = ?').bind(key).first();
  const count = (r ? r.count : 0) + 1;
  const until = count >= 5 ? now + 15 * 60_000 : 0;
  await env.DB.prepare('INSERT INTO login_failures (key, count, until) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET count = excluded.count, until = excluded.until')
    .bind(key, count >= 5 ? 0 : count, until).run();
}
export async function clearFailures(env, key) {
  await env.DB.prepare('DELETE FROM login_failures WHERE key = ?').bind(key).run();
}
