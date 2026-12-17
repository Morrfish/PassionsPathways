// Mr. Morris's Game Studio server (Cloudflare Worker). Its own sign-ins, PINs, database and
// storage: nothing here is shared with AI Studio. It keeps students' games, the questions they
// ask Mr. Morris, his answers and messages, assignments, and background videos.
import { MODELS, askClaude, buildUserText, readReply, costOf, ART_SYSTEM, buildArtContent, readArtReply, mockArt, HINT_SYSTEM, mockHint } from './ai.js';

const DEFAULTS = { join_code: '', announcement: '', ai_key: '', ai_cap: 10, gh_token: '', show_code: '', show_approve: true, show_open: true, hints_on: false, hint_limit: 10, hint_model: 'opus' };
const MAX_JSON = 1_900_000;           // one D1 row holds up to 2 MB
const MAX_VIDEO = 10 * 1024 * 1024;   // background videos
const enc = new TextEncoder();

class HttpError extends Error {
  constructor(status, message, extra) { super(message); this.status = status; this.extra = extra || {}; }
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}
function cors(env, req) {
  const allowed = (env.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim()).filter(Boolean);
  const origin = req.headers.get('Origin') || '';
  const allow = allowed.includes('*') ? '*' : (allowed.includes(origin) ? origin : allowed[0] || '');
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Range, X-Show-Code',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
function rid(prefix) {
  const b = new Uint8Array(10); crypto.getRandomValues(b);
  return prefix + '_' + [...b].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 14);
}
async function body(req) { try { return await req.json(); } catch { throw new HttpError(400, 'The request was not valid JSON.'); } }
const text = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

// ---------- newer tables ----------
// Tables added after the first release are made here (once per Worker instance), so an old database
// needs no manual update.
let schemaReady = null;
function ensureSchema(env) {
  if (!schemaReady) schemaReady = env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS activity (student TEXT NOT NULL, day TEXT NOT NULL, minutes INTEGER NOT NULL, last INTEGER NOT NULL, PRIMARY KEY (student, day))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS hint_log (id TEXT PRIMARY KEY, student TEXT NOT NULL, game_id TEXT, question TEXT, answer TEXT, cost REAL, created_at INTEGER NOT NULL)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS hint_log_student ON hint_log (student, created_at)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS show_remixes (id TEXT PRIMARY KEY, entry_id TEXT NOT NULL, student TEXT NOT NULL, game_id TEXT NOT NULL, created_at INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS show_remix_off (entry_id TEXT PRIMARY KEY)'),
  ]).catch(e => { schemaReady = null; throw e; });
  return schemaReady;
}
function today(t) { return new Date(t || Date.now()).toISOString().slice(0, 10); }

// ---------- settings ----------
async function getSettings(env) {
  const row = await env.DB.prepare('SELECT json FROM settings WHERE id = 1').first();
  let s = {};
  try { s = row ? JSON.parse(row.json) : {}; } catch { s = {}; }
  s = { ...DEFAULTS, ...s };
  if (!s.join_code || !s.show_code) {
    if (!s.join_code) s.join_code = makeJoinCode();
    if (!s.show_code) s.show_code = makeShowCode();
    await saveSettings(env, s);
  }
  return s;
}
async function saveSettings(env, s) {
  await env.DB.prepare('INSERT INTO settings (id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').bind(JSON.stringify(s)).run();
}
function makeShowCode() {
  const words = ['PLAY', 'ARCADE', 'GAMES', 'PIXEL', 'HIGHSCORE', 'PLAYER', 'LEVELUP'];
  const b = new Uint8Array(2); crypto.getRandomValues(b);
  return words[b[0] % words.length] + '-' + (100 + (b[1] % 900));
}
function makeJoinCode() {
  const words = ['PIXEL', 'LEVEL', 'SPRITE', 'ARCADE', 'COMBO', 'QUEST', 'BOSS', 'COIN', 'JUMP', 'TURBO'];
  const b = new Uint8Array(2); crypto.getRandomValues(b);
  return words[b[0] % words.length] + '-' + (100 + (b[1] % 900));
}

// ---------- tokens and PINs ----------
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function hmacKey(secret) {
  if (!secret || secret.length < 16) throw new HttpError(500, 'The server is missing SESSION_SECRET.');
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
async function makeToken(env, who) {
  const payload = b64u(enc.encode(JSON.stringify({ ...who, exp: Date.now() + 14 * 24 * 3600 * 1000 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(payload));
  return payload + '.' + b64u(sig);
}
async function readToken(env, token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), fromB64u(sig), enc.encode(payload)); } catch { return null; }
  if (!ok) return null;
  const data = JSON.parse(new TextDecoder().decode(fromB64u(payload)));
  return data.exp > Date.now() ? data : null;
}
function randomSalt() { const b = new Uint8Array(12); crypto.getRandomValues(b); return b64u(b); }
async function hashPin(env, salt, pin) {
  return b64u(await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode('pin:' + salt + ':' + pin)));
}
function sameText(a, b) {
  a = String(a || ''); b = String(b || '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
function cleanName(name) {
  const n = String(name || '').replace(/\s+/g, ' ').trim();
  if (n.length < 2 || n.length > 30) throw new HttpError(400, 'Use your first name and last initial, like "Ava M."');
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(n)) throw new HttpError(400, 'Names can only use letters, spaces, periods, hyphens and apostrophes.');
  return n;
}
function cleanPin(pin) {
  const p = String(pin || '').trim();
  if (!/^\d{4,8}$/.test(p)) throw new HttpError(400, 'Your PIN must be 4 to 8 numbers.');
  return p;
}
const studentKey = name => 's:' + name.toLowerCase().replace(/[^\p{L}]+/gu, '-').replace(/^-|-$/g, '');
async function checkLock(env, key) {
  const r = await env.DB.prepare('SELECT until FROM login_failures WHERE key = ?').bind(key).first();
  if (r && r.until > Date.now()) throw new HttpError(429, 'Too many wrong tries. Wait 15 minutes, or ask Mr. Morris to reset your PIN.');
}
async function noteFailure(env, key) {
  const r = await env.DB.prepare('SELECT count FROM login_failures WHERE key = ?').bind(key).first();
  const count = (r ? r.count : 0) + 1;
  await env.DB.prepare('INSERT INTO login_failures (key, count, until) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET count = excluded.count, until = excluded.until')
    .bind(key, count >= 5 ? 0 : count, count >= 5 ? Date.now() + 15 * 60_000 : 0).run();
}
async function clearFailures(env, key) { await env.DB.prepare('DELETE FROM login_failures WHERE key = ?').bind(key).run(); }

// ---------- sign-in ----------
async function join(req, env) {
  const b = await body(req), s = await getSettings(env);
  if (String(b.code || '').trim().toUpperCase() !== s.join_code.toUpperCase()) throw new HttpError(403, 'That class code is not right. Check with Mr. Morris.');
  const name = cleanName(b.name), pin = cleanPin(b.pin), key = studentKey(name);
  if (await env.DB.prepare('SELECT key FROM students WHERE key = ?').bind(key).first())
    throw new HttpError(409, 'There is already an account called "' + name + '". If it is yours, sign in. If not, add more of your last name.');
  const salt = randomSalt(), now = Date.now();
  await env.DB.prepare('INSERT INTO students (key, name, salt, pin_hash, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?)').bind(key, name, salt, await hashPin(env, salt, pin), now, now).run();
  return json({ token: await makeToken(env, { role: 'student', key, name }), role: 'student', key, name });
}
async function signin(req, env) {
  const b = await body(req);
  const name = cleanName(b.name), key = studentKey(name);
  await checkLock(env, key);
  const row = await env.DB.prepare('SELECT * FROM students WHERE key = ?').bind(key).first();
  const pin = String(b.pin || '').trim();
  if (!row || !sameText(await hashPin(env, row.salt, pin), row.pin_hash)) {
    await noteFailure(env, key);
    throw new HttpError(401, row ? 'That PIN is not right.' : 'There is no account called "' + name + '". Make one with the class code.');
  }
  if (row.status === 'blocked') throw new HttpError(403, 'Your account is paused. Talk to Mr. Morris.');
  await clearFailures(env, key);
  await env.DB.prepare('UPDATE students SET last_seen = ? WHERE key = ?').bind(Date.now(), key).run();
  return json({ token: await makeToken(env, { role: 'student', key, name: row.name }), role: 'student', key, name: row.name });
}
async function teacherLogin(req, env) {
  const b = await body(req), s = await getSettings(env);
  await checkLock(env, 'teacher');
  const pw = String(b.password || '');
  const ok = s.pw_hash ? sameText(await hashPin(env, s.pw_salt, pw), s.pw_hash) : (env.TEACHER_PASSWORD && sameText(pw, env.TEACHER_PASSWORD));
  if (!ok) { await noteFailure(env, 'teacher'); throw new HttpError(401, 'That password is not right.'); }
  await clearFailures(env, 'teacher');
  const name = env.TEACHER_NAME || 'Mr. Morris';
  return json({ token: await makeToken(env, { role: 'teacher', key: 'teacher', name }), role: 'teacher', key: 'teacher', name });
}
async function auth(req, env) {
  const h = req.headers.get('Authorization') || '';
  const who = await readToken(env, h.startsWith('Bearer ') ? h.slice(7) : '');
  if (!who) throw new HttpError(401, 'Please sign in again.');
  if (who.role === 'student') {
    const row = await env.DB.prepare('SELECT name, status, last_seen FROM students WHERE key = ?').bind(who.key).first();
    if (!row) throw new HttpError(401, 'Your account was removed. Talk to Mr. Morris.');
    if (row.status === 'blocked') throw new HttpError(403, 'Your account is paused. Talk to Mr. Morris.');
    if (Date.now() - row.last_seen > 5 * 60_000) await env.DB.prepare('UPDATE students SET last_seen = ? WHERE key = ?').bind(Date.now(), who.key).run();
    who.name = row.name;
  }
  return who;
}
const isTeacher = me => me.role === 'teacher';

// ---------- games ----------
// The client sends the game without its pictures and sounds; those come as assets, each keyed
// a:<id> or s:<id> with a fingerprint, and only when they changed.
function checkSize(str, what) {
  if (str.length > MAX_JSON) throw new HttpError(413, what + ' is too big to save (' + (str.length / 1e6).toFixed(1) + ' MB, the most is 1.9 MB). Make it smaller or use fewer frames.');
}
async function gameRow(env, me, id) {
  const row = await env.DB.prepare('SELECT * FROM games WHERE id = ? AND deleted = 0').bind(id).first();
  if (!row || (row.owner !== me.key && !isTeacher(me))) throw new HttpError(404, 'That game could not be found.');
  return row;
}
async function writeAssets(env, gameId, assets, keep) {
  const stmts = [];
  for (const [key, a] of Object.entries(assets || {})) {
    if (!/^[as]:[\w-]{1,40}$/.test(key) || !a || typeof a !== 'object') throw new HttpError(400, 'A picture or sound was not in the right form.');
    const str = JSON.stringify(a.entry || {});
    checkSize(str, key.startsWith('a:') ? 'The picture "' + text((a.entry || {}).name, 40) + '"' : 'The sound "' + text((a.entry || {}).name, 40) + '"');
    stmts.push(env.DB.prepare('INSERT INTO game_assets (game_id, key, fp, json) VALUES (?, ?, ?, ?) ON CONFLICT(game_id, key) DO UPDATE SET fp = excluded.fp, json = excluded.json').bind(gameId, key, text(a.fp, 200), str));
  }
  if (Array.isArray(keep)) {
    const have = (await env.DB.prepare('SELECT key FROM game_assets WHERE game_id = ?').bind(gameId).all()).results.map(r => r.key);
    const keepSet = new Set(keep.concat(Object.keys(assets || {})));
    have.filter(k => !keepSet.has(k)).forEach(k => stmts.push(env.DB.prepare('DELETE FROM game_assets WHERE game_id = ? AND key = ?').bind(gameId, k)));
  }
  for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
}
async function loadGame(env, row) {
  const project = JSON.parse(row.json);
  project.art = {}; project.sounds = {};
  const fps = {};
  const assets = (await env.DB.prepare('SELECT key, fp, json FROM game_assets WHERE game_id = ?').bind(row.id).all()).results;
  for (const a of assets) {
    const entry = JSON.parse(a.json), id = a.key.slice(2);
    if (a.key.startsWith('a:')) project.art[id] = entry; else project.sounds[id] = entry;
    fps[a.key] = a.fp;
  }
  project.id = row.id; project.title = row.title;
  return { project, fps };
}
async function createGame(env, me, b, extra) {
  const project = b.project && typeof b.project === 'object' ? b.project : null;
  if (!project || !Array.isArray(project.things) || !Array.isArray(project.levels)) throw new HttpError(400, 'That is not a Game Studio game.');
  delete project.art; delete project.sounds;
  const id = rid('g'), now = Date.now(), str = JSON.stringify(project);
  checkSize(str, 'This game');
  const title = text(project.title, 60) || 'My Game';
  await env.DB.prepare('INSERT INTO games (id, owner, title, json, assignment_id, created_at, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, (extra && extra.owner) || me.key, title, str, (extra && extra.assignment_id) || null, now, now, me.key).run();
  await writeAssets(env, id, b.assets, null);
  return { id, updated_at: now, title };
}
async function copyGame(env, me, row, owner, extra) {
  const id = rid('g'), now = Date.now();
  const title = (extra && extra.title) || row.title;
  const project = JSON.parse(row.json); project.title = title;
  await env.DB.prepare('INSERT INTO games (id, owner, title, json, assignment_id, created_at, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, owner, title, JSON.stringify(project), (extra && extra.assignment_id) || null, now, now, me.key).run();
  await env.DB.prepare('INSERT INTO game_assets (game_id, key, fp, json) SELECT ?, key, fp, json FROM game_assets WHERE game_id = ?').bind(id, row.id).run();
  return { id, updated_at: now, title };
}
async function games(p, m, req, url, env, me) {
  let mt;
  if (p === '/api/games' && m === 'GET') {
    const owner = isTeacher(me) && url.searchParams.get('owner') ? url.searchParams.get('owner') : me.key;
    const rows = owner === 'all' && isTeacher(me)
      ? await env.DB.prepare('SELECT g.id, g.title, g.owner, g.assignment_id, g.created_at, g.updated_at, g.updated_by, s.name AS owner_name, length(g.json) AS size FROM games g LEFT JOIN students s ON s.key = g.owner WHERE g.deleted = 0 AND substr(g.owner, 1, 1) != char(126) ORDER BY g.updated_at DESC LIMIT 1000').all()
      : await env.DB.prepare('SELECT g.id, g.title, g.owner, g.assignment_id, g.created_at, g.updated_at, g.updated_by, length(g.json) AS size FROM games g WHERE g.owner = ? AND g.deleted = 0 ORDER BY g.updated_at DESC').bind(owner).all();
    return json({ games: rows.results });
  }
  if (p === '/api/games' && m === 'POST') {
    const b = await body(req);
    let assignment_id = null;
    if (b.assignment_id) { const a = await env.DB.prepare('SELECT id FROM assignments WHERE id = ?').bind(b.assignment_id).first(); if (a) assignment_id = a.id; }
    return json(await createGame(env, me, b, { assignment_id }));
  }
  if ((mt = p.match(/^\/api\/games\/([\w-]+)$/))) {
    const row = await gameRow(env, me, mt[1]);
    if (m === 'GET') {
      const { project, fps } = await loadGame(env, row);
      const owner = row.owner === 'teacher' ? { name: env.TEACHER_NAME || 'Mr. Morris' } : await env.DB.prepare('SELECT name FROM students WHERE key = ?').bind(row.owner).first();
      return json({ project, fps, meta: { id: row.id, owner: row.owner, owner_name: owner ? owner.name : row.owner, updated_at: row.updated_at, updated_by: row.updated_by, assignment_id: row.assignment_id } });
    }
    if (m === 'PUT') {
      const b = await body(req);
      if (b.base && Number(b.base) !== row.updated_at && !b.force)
        throw new HttpError(409, row.updated_by === 'teacher' && !isTeacher(me) ? 'Mr. Morris changed this game. Open it again to get his changes.' : 'This game was changed somewhere else. Open it again to get the newest copy.', { updated_at: row.updated_at, updated_by: row.updated_by });
      const project = b.project && typeof b.project === 'object' ? b.project : null;
      if (!project || !Array.isArray(project.things) || !Array.isArray(project.levels)) throw new HttpError(400, 'That is not a Game Studio game.');
      delete project.art; delete project.sounds;
      const str = JSON.stringify(project);
      checkSize(str, 'This game');
      await writeAssets(env, row.id, b.assets, b.keep);
      const now = Date.now();
      await env.DB.prepare('UPDATE games SET json = ?, title = ?, updated_at = ?, updated_by = ? WHERE id = ?').bind(str, text(project.title, 60) || 'My Game', now, me.key, row.id).run();
      return json({ updated_at: now });
    }
    if (m === 'DELETE') {
      await env.DB.prepare('UPDATE games SET deleted = 1, updated_at = ? WHERE id = ?').bind(Date.now(), row.id).run();
      return json({ ok: true });
    }
  }
  if ((mt = p.match(/^\/api\/games\/([\w-]+)\/copy$/)) && m === 'POST') {
    const row = await gameRow(env, me, mt[1]);
    const b = await body(req).catch(() => ({}));
    let owner = me.key;
    if (isTeacher(me) && b.to) { const s = await env.DB.prepare('SELECT key FROM students WHERE key = ?').bind(b.to).first(); if (!s) throw new HttpError(404, 'That student was not found.'); owner = s.key; }
    return json(await copyGame(env, me, row, owner, { title: text(b.title, 60) || row.title + (owner === row.owner ? ' copy' : '') }));
  }
  return null;
}

// ---------- background videos ----------
async function media(p, m, req, env, me) {
  if (p === '/api/media' && m === 'POST') {
    const type = (req.headers.get('Content-Type') || '').split(';')[0].trim();
    if (!/^video\/(mp4|webm|quicktime|ogg)$/.test(type)) throw new HttpError(400, 'Only .mp4, .webm or .mov videos can be used.');
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_VIDEO) throw new HttpError(413, 'Videos can be up to 10 MB.');
    if (!buf.byteLength) throw new HttpError(400, 'That video was empty.');
    const key = rid('v');
    await env.MEDIA.put(key, buf, { metadata: { type } });
    await env.DB.prepare('INSERT INTO media (key, owner, type, size, created_at) VALUES (?, ?, ?, ?, ?)').bind(key, me.key, type, buf.byteLength, Date.now()).run();
    return json({ url: (env.PUBLIC_URL || '') + '/api/media/' + key, key });
  }
  return null;
}
async function serveMedia(key, req, env) {
  const got = await env.MEDIA.getWithMetadata(key, { type: 'arrayBuffer', cacheTtl: 3600 });
  if (!got || !got.value) return new Response('Not found', { status: 404 });
  const buf = got.value, type = (got.metadata && got.metadata.type) || 'video/mp4', size = buf.byteLength;
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  if (range) {
    let start = range[1] === '' ? size - Number(range[2]) : Number(range[1]);
    let end = range[1] === '' || range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1);
    if (start < 0) start = 0;
    if (start >= size || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    return new Response(buf.slice(start, end + 1), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) } });
  }
  return new Response(buf, { headers: { ...headers, 'Content-Length': String(size) } });
}

// ---------- notes: questions, update requests, answers and messages ----------
async function unreadFor(env, me) {
  if (isTeacher(me)) {
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM notes WHERE sender = 'student' AND status = 'open'").first();
    return r.n;
  }
  const a = await env.DB.prepare("SELECT COUNT(*) AS n FROM notes WHERE student = ? AND sender = 'teacher' AND read_at IS NULL").bind(me.key).first();
  const b = await env.DB.prepare("SELECT COUNT(*) AS n FROM notes n WHERE n.student = '*' AND n.created_at > ? AND NOT EXISTS (SELECT 1 FROM note_reads r WHERE r.note_id = n.id AND r.student = ?)")
    .bind((await env.DB.prepare('SELECT created_at FROM students WHERE key = ?').bind(me.key).first() || { created_at: 0 }).created_at - 30 * 24 * 3600 * 1000, me.key).first();
  return a.n + b.n;
}
async function studentNotes(p, m, req, env, me) {
  if (p === '/api/notes' && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT n.*, (SELECT title FROM games g WHERE g.id = n.game_id) AS game_title, (SELECT 1 FROM note_reads r WHERE r.note_id = n.id AND r.student = ?) AS seen FROM notes n WHERE n.student = ? OR n.student = '*' ORDER BY n.created_at DESC LIMIT 300")
      .bind(me.key, me.key).all()).results;
    return json({ notes: rows.reverse() });
  }
  if (p === '/api/notes' && m === 'POST') {
    const b = await body(req);
    const kind = b.kind === 'update' ? 'update' : 'question';
    const t = text(b.text, 2000);
    if (t.length < 2) throw new HttpError(400, 'Write your ' + (kind === 'update' ? 'request' : 'question') + ' first.');
    let gameId = null;
    if (b.game_id) { const g = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND owner = ? AND deleted = 0').bind(b.game_id, me.key).first(); if (g) gameId = g.id; }
    const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM notes WHERE student = ? AND sender = 'student' AND created_at > ?").bind(me.key, Date.now() - 3600_000).first();
    if (recent.n >= 20) throw new HttpError(429, 'That is a lot of messages this hour. Wait a bit, or ask Mr. Morris in class.');
    const id = rid('n'), now = Date.now();
    await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, game_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, me.key, 'student', kind, t, gameId, 'open', now).run();
    return json({ note: { id, student: me.key, sender: 'student', kind, text: t, game_id: gameId, status: 'open', created_at: now } });
  }
  if (p === '/api/notes/read' && m === 'POST') {
    const now = Date.now();
    await env.DB.prepare("UPDATE notes SET read_at = ? WHERE student = ? AND sender = 'teacher' AND read_at IS NULL").bind(now, me.key).run();
    await env.DB.prepare("INSERT OR IGNORE INTO note_reads (note_id, student) SELECT id, ? FROM notes WHERE student = '*'").bind(me.key).run();
    return json({ ok: true });
  }
  return null;
}

// ---------- assignments (student side) ----------
async function studentAssignments(p, m, req, env, me) {
  let mt;
  if (p === '/api/assignments' && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT a.id, a.title, a.details, a.due, a.status, a.created_at, a.template, a.starter_game IS NOT NULL AS has_starter, s.game_id AS submitted_game, s.submitted_at, s.feedback, s.grade, (SELECT g.id FROM games g WHERE g.assignment_id = a.id AND g.owner = ? AND g.deleted = 0 ORDER BY g.updated_at DESC LIMIT 1) AS my_game FROM assignments a LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student = ? WHERE a.status != 'draft' ORDER BY a.created_at DESC")
      .bind(me.key, me.key).all()).results;
    return json({ assignments: rows });
  }
  if ((mt = p.match(/^\/api\/assignments\/([\w-]+)\/start$/)) && m === 'POST') {
    const a = await env.DB.prepare("SELECT * FROM assignments WHERE id = ? AND status = 'open'").bind(mt[1]).first();
    if (!a) throw new HttpError(404, 'That assignment is closed or was removed.');
    const mine = await env.DB.prepare('SELECT id FROM games WHERE assignment_id = ? AND owner = ? AND deleted = 0 ORDER BY updated_at DESC LIMIT 1').bind(a.id, me.key).first();
    if (mine) return json({ game_id: mine.id });
    if (a.starter_game) {
      const row = await env.DB.prepare('SELECT * FROM games WHERE id = ? AND deleted = 0').bind(a.starter_game).first();
      if (row) return json({ game_id: (await copyGame(env, me, row, me.key, { title: a.title, assignment_id: a.id })).id });
    }
    return json({ template: a.template || 'blank', title: a.title, assignment_id: a.id });
  }
  if ((mt = p.match(/^\/api\/assignments\/([\w-]+)\/submit$/)) && m === 'POST') {
    const b = await body(req);
    const a = await env.DB.prepare('SELECT * FROM assignments WHERE id = ?').bind(mt[1]).first();
    if (!a) throw new HttpError(404, 'That assignment was removed.');
    if (a.status === 'closed') throw new HttpError(403, 'That assignment is closed. Ask Mr. Morris if you can still turn it in.');
    const g = await env.DB.prepare('SELECT id FROM games WHERE id = ? AND owner = ? AND deleted = 0').bind(b.game_id, me.key).first();
    if (!g) throw new HttpError(404, 'Pick one of your games to turn in.');
    await env.DB.prepare('INSERT INTO submissions (assignment_id, student, game_id, submitted_at) VALUES (?, ?, ?, ?) ON CONFLICT(assignment_id, student) DO UPDATE SET game_id = excluded.game_id, submitted_at = excluded.submitted_at')
      .bind(a.id, me.key, g.id, Date.now()).run();
    return json({ ok: true });
  }
  return null;
}

// ---------- teacher ----------
async function admin(p, m, req, url, env, me) {
  let mt;
  if (p === '/api/admin/students' && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT s.key, s.name, s.status, s.created_at, s.last_seen, (SELECT COUNT(*) FROM games g WHERE g.owner = s.key AND g.deleted = 0) AS games, (SELECT MAX(updated_at) FROM games g WHERE g.owner = s.key AND g.deleted = 0) AS last_edit, (SELECT COUNT(*) FROM notes n WHERE n.student = s.key AND n.sender = 'student' AND n.status = 'open') AS open_notes FROM students s ORDER BY s.name COLLATE NOCASE").all()).results;
    return json({ students: rows });
  }
  if (p === '/api/admin/students' && m === 'POST') {
    const b = await body(req);
    const name = cleanName(b.name), pin = cleanPin(b.pin), key = studentKey(name);
    if (await env.DB.prepare('SELECT key FROM students WHERE key = ?').bind(key).first()) throw new HttpError(409, 'There is already a student called "' + name + '".');
    const salt = randomSalt(), now = Date.now();
    await env.DB.prepare('INSERT INTO students (key, name, salt, pin_hash, created_at, last_seen) VALUES (?, ?, ?, ?, ?, 0)').bind(key, name, salt, await hashPin(env, salt, pin), now).run();
    return json({ ok: true, key });
  }
  if ((mt = p.match(/^\/api\/admin\/students\/([^/]+)$/))) {
    const key = decodeURIComponent(mt[1]);
    const row = await env.DB.prepare('SELECT * FROM students WHERE key = ?').bind(key).first();
    if (!row) throw new HttpError(404, 'That student was not found.');
    if (m === 'PATCH') {
      const b = await body(req);
      if (b.pin != null) { const pin = cleanPin(b.pin), salt = randomSalt(); await env.DB.prepare('UPDATE students SET salt = ?, pin_hash = ? WHERE key = ?').bind(salt, await hashPin(env, salt, pin), key).run(); await clearFailures(env, key); }
      if (b.status === 'blocked' || b.status === 'active') await env.DB.prepare('UPDATE students SET status = ? WHERE key = ?').bind(b.status, key).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') {
      const ids = (await env.DB.prepare('SELECT id FROM games WHERE owner = ?').bind(key).all()).results.map(r => r.id);
      const stmts = ids.flatMap(id => [env.DB.prepare('DELETE FROM game_assets WHERE game_id = ?').bind(id), env.DB.prepare('DELETE FROM games WHERE id = ?').bind(id)]);
      const snaps = (await env.DB.prepare('SELECT snap_id FROM show_entries WHERE owner = ?').bind(key).all()).results.map(r => r.snap_id);
      snaps.forEach(id => stmts.push(env.DB.prepare('DELETE FROM game_assets WHERE game_id = ?').bind(id), env.DB.prepare('DELETE FROM games WHERE id = ?').bind(id)));
      stmts.push(env.DB.prepare('DELETE FROM show_likes WHERE voter = ?').bind(key), env.DB.prepare('DELETE FROM show_votes WHERE voter = ?').bind(key), env.DB.prepare('DELETE FROM show_entries WHERE owner = ?').bind(key));
      stmts.push(env.DB.prepare('DELETE FROM notes WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM note_reads WHERE student = ?').bind(key),
        env.DB.prepare('DELETE FROM submissions WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM students WHERE key = ?').bind(key));
      await ensureSchema(env);
      stmts.push(env.DB.prepare('DELETE FROM activity WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM hint_log WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM show_remixes WHERE student = ?').bind(key));
      for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
      return json({ ok: true });
    }
  }
  if (p === '/api/admin/notes' && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT n.*, s.name AS student_name, (SELECT title FROM games g WHERE g.id = n.game_id) AS game_title FROM notes n LEFT JOIN students s ON s.key = n.student ORDER BY n.created_at DESC LIMIT 1000").all()).results;
    return json({ notes: rows });
  }
  if (p === '/api/admin/notes' && m === 'POST') {
    const b = await body(req);
    const t = text(b.text, 4000);
    if (t.length < 1) throw new HttpError(400, 'Write a message first.');
    let student = String(b.student || '');
    if (student !== '*' && !(await env.DB.prepare('SELECT key FROM students WHERE key = ?').bind(student).first())) throw new HttpError(404, 'That student was not found.');
    const kind = ['message', 'answer', 'assignment', 'feedback'].includes(b.kind) ? b.kind : 'message';
    const id = rid('n'), now = Date.now();
    await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, game_id, reply_to, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, student, 'teacher', kind, t, b.game_id || null, b.reply_to || null, 'done', now).run();
    if (b.reply_to) await env.DB.prepare("UPDATE notes SET status = ? WHERE id = ? AND sender = 'student'").bind(b.done ? 'done' : 'answered', b.reply_to).run();
    return json({ ok: true, id });
  }
  if ((mt = p.match(/^\/api\/admin\/notes\/([\w-]+)$/))) {
    if (m === 'PATCH') { const b = await body(req); const st = ['open', 'answered', 'done'].includes(b.status) ? b.status : 'done'; await env.DB.prepare('UPDATE notes SET status = ? WHERE id = ?').bind(st, mt[1]).run(); return json({ ok: true }); }
    if (m === 'DELETE') { await env.DB.prepare('DELETE FROM notes WHERE id = ?').bind(mt[1]).run(); await env.DB.prepare('DELETE FROM note_reads WHERE note_id = ?').bind(mt[1]).run(); return json({ ok: true }); }
  }
  if (p === '/api/admin/assignments' && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT a.*, (SELECT title FROM games g WHERE g.id = a.starter_game) AS starter_title, (SELECT COUNT(*) FROM submissions s WHERE s.assignment_id = a.id) AS turned_in, (SELECT COUNT(DISTINCT owner) FROM games g WHERE g.assignment_id = a.id AND g.deleted = 0) AS started FROM assignments a ORDER BY a.created_at DESC").all()).results;
    return json({ assignments: rows, students: (await env.DB.prepare('SELECT COUNT(*) AS n FROM students').first()).n });
  }
  if (p === '/api/admin/assignments' && m === 'POST') {
    const b = await body(req);
    const title = text(b.title, 100);
    if (!title) throw new HttpError(400, 'Give the assignment a title.');
    const id = rid('as'), now = Date.now();
    const status = b.status === 'draft' ? 'draft' : 'open';
    await env.DB.prepare('INSERT INTO assignments (id, title, details, due, starter_game, template, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, title, text(b.details, 6000), text(b.due, 20) || null, b.starter_game || null, text(b.template, 30) || null, status, now).run();
    if (status === 'open' && b.announce !== false) await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(rid('n'), '*', 'teacher', 'assignment', '📋 New assignment: ' + title + (b.due ? ' (due ' + text(b.due, 20) + ')' : '') + '\nOpen ✉️ Mr. Morris ▸ Assignments to start it.', 'done', now).run();
    return json({ ok: true, id });
  }
  if ((mt = p.match(/^\/api\/admin\/assignments\/([\w-]+)$/))) {
    const a = await env.DB.prepare('SELECT * FROM assignments WHERE id = ?').bind(mt[1]).first();
    if (!a) throw new HttpError(404, 'That assignment was not found.');
    if (m === 'PATCH') {
      const b = await body(req);
      const f = { title: b.title != null ? text(b.title, 100) || a.title : a.title, details: b.details != null ? text(b.details, 6000) : a.details, due: b.due !== undefined ? text(b.due, 20) || null : a.due,
        status: ['open', 'closed', 'draft'].includes(b.status) ? b.status : a.status, starter_game: b.starter_game !== undefined ? b.starter_game || null : a.starter_game, template: b.template !== undefined ? text(b.template, 30) || null : a.template };
      await env.DB.prepare('UPDATE assignments SET title = ?, details = ?, due = ?, status = ?, starter_game = ?, template = ? WHERE id = ?').bind(f.title, f.details, f.due, f.status, f.starter_game, f.template, a.id).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') {
      await env.DB.batch([env.DB.prepare('DELETE FROM submissions WHERE assignment_id = ?').bind(a.id), env.DB.prepare('UPDATE games SET assignment_id = NULL WHERE assignment_id = ?').bind(a.id), env.DB.prepare('DELETE FROM assignments WHERE id = ?').bind(a.id)]);
      return json({ ok: true });
    }
  }
  if ((mt = p.match(/^\/api\/admin\/assignments\/([\w-]+)\/work$/)) && m === 'GET') {
    const rows = (await env.DB.prepare("SELECT s.key, s.name, sub.game_id AS submitted_game, sub.submitted_at, sub.feedback, sub.grade, (SELECT g.id FROM games g WHERE g.assignment_id = ? AND g.owner = s.key AND g.deleted = 0 ORDER BY g.updated_at DESC LIMIT 1) AS started_game, (SELECT g.updated_at FROM games g WHERE g.assignment_id = ? AND g.owner = s.key AND g.deleted = 0 ORDER BY g.updated_at DESC LIMIT 1) AS last_edit FROM students s LEFT JOIN submissions sub ON sub.assignment_id = ? AND sub.student = s.key ORDER BY s.name COLLATE NOCASE")
      .bind(mt[1], mt[1], mt[1]).all()).results;
    return json({ work: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/assignments\/([\w-]+)\/feedback$/)) && m === 'POST') {
    const b = await body(req);
    const a = await env.DB.prepare('SELECT title FROM assignments WHERE id = ?').bind(mt[1]).first();
    if (!a) throw new HttpError(404, 'That assignment was not found.');
    const r = await env.DB.prepare('UPDATE submissions SET feedback = ?, grade = ? WHERE assignment_id = ? AND student = ?').bind(text(b.feedback, 4000) || null, text(b.grade, 20) || null, mt[1], b.student).run();
    if (!r.meta.changes) throw new HttpError(404, 'That student has not turned it in yet.');
    if (b.feedback) await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(rid('n'), b.student, 'teacher', 'feedback', 'About "' + a.title + '"' + (b.grade ? ' (' + text(b.grade, 20) + ')' : '') + ':\n' + text(b.feedback, 4000), 'done', Date.now()).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/settings' && m === 'GET') {
    const s = await getSettings(env);
    return json({ settings: publicSettings(s), ai: await aiStatus(env, s) });
  }
  if (p === '/api/admin/settings' && m === 'PUT') {
    const b = await body(req), s = await getSettings(env);
    if (b.join_code != null) { const c = text(b.join_code, 30).toUpperCase(); if (c.length < 4) throw new HttpError(400, 'The class code needs at least 4 letters or numbers.'); s.join_code = c; }
    if (b.new_join_code) s.join_code = makeJoinCode();
    if (b.announcement != null) s.announcement = text(b.announcement, 1000);
    if (b.show_code != null) { const c = text(b.show_code, 30).toUpperCase(); if (c.length < 4) throw new HttpError(400, 'The Showroom code needs at least 4 letters or numbers.'); s.show_code = c; }
    if (b.new_show_code) s.show_code = makeShowCode();
    if (b.show_approve != null) s.show_approve = !!b.show_approve;
    if (b.show_open != null) s.show_open = !!b.show_open;
    if (b.password != null) {
      const pw = String(b.password);
      if (pw.length < 8) throw new HttpError(400, 'Use at least 8 characters for the password.');
      s.pw_salt = randomSalt(); s.pw_hash = await hashPin(env, s.pw_salt, pw);
    }
    if (b.ai_key != null) {
      const k = String(b.ai_key).trim();
      if (!/^sk-ant-[\w-]{20,}$/.test(k)) throw new HttpError(400, 'That does not look like a Claude API key. It starts with sk-ant-');
      s.ai_key = k;
    }
    if (b.ai_key_clear) s.ai_key = '';
    if (b.gh_token != null) {
      const k = String(b.gh_token).trim();
      if (!/^(github_pat_|ghp_)[\w]{20,}$/.test(k)) throw new HttpError(400, 'That does not look like a GitHub token. It starts with github_pat_');
      s.gh_token = k;
    }
    if (b.gh_token_clear) s.gh_token = '';
    if (b.hints_on != null) s.hints_on = !!b.hints_on;
    if (b.hint_limit != null) { const c = Math.round(Number(b.hint_limit)); if (!(c >= 0 && c <= 100)) throw new HttpError(400, 'Pick from 0 to 100 hints a day.'); s.hint_limit = c; }
    if (b.hint_model != null) { if (!MODELS[b.hint_model]) throw new HttpError(400, 'Pick one of the models.'); s.hint_model = b.hint_model; }
    if (b.ai_cap != null) { const c = Number(b.ai_cap); if (!(c >= 0 && c <= 1000)) throw new HttpError(400, 'Pick a monthly limit from 0 to 1000 dollars.'); s.ai_cap = c; }
    await saveSettings(env, s);
    return json({ ok: true, settings: publicSettings(s), ai: await aiStatus(env, s) });
  }
  if (p.startsWith('/api/admin/export')) { const r = await adminExport(p, m, req, url, env); if (r) return r; }
  if (p.startsWith('/api/admin/show')) { const r = await adminShow(p, m, req, env); if (r) return r; }
  if (p === '/api/admin/activity' && m === 'GET') return json(await adminActivity(env));
  if (p === '/api/admin/hints' && m === 'GET') {
    await ensureSchema(env);
    const rows = (await env.DB.prepare('SELECT h.id, h.student, s.name AS student_name, h.question, h.answer, h.cost, h.created_at FROM hint_log h LEFT JOIN students s ON s.key = h.student ORDER BY h.created_at DESC LIMIT 100').all()).results;
    return json({ hints: rows });
  }
  if (p === '/api/admin/ai' && m === 'GET') return json(await aiStatus(env, await getSettings(env)));
  if (p === '/api/admin/ai/fix' && m === 'POST') return aiFix(req, env);
  if (p === '/api/admin/ai/art' && m === 'POST') return aiArt(req, env);
  return null;
}

// ---------- Claude helps the teacher ----------
function publicSettings(s) { return { join_code: s.join_code, announcement: s.announcement, custom_password: !!s.pw_hash, show_code: s.show_code, show_approve: s.show_approve !== false, show_open: s.show_open !== false, gh_token_end: s.gh_token ? s.gh_token.slice(-4) : '', hints_on: !!s.hints_on, hint_limit: Number(s.hint_limit) || 0, hint_model: s.hint_model || 'opus' }; }
function aiKey(env, s) { return env.ANTHROPIC_API_KEY || s.ai_key || ''; }
function monthStart() { const d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); }
async function aiStatus(env, s) {
  const key = aiKey(env, s);
  const r = await env.DB.prepare('SELECT COALESCE(SUM(cost), 0) AS spent, COUNT(*) AS n FROM ai_log WHERE created_at >= ?').bind(monthStart()).first();
  return { ready: !!key || env.MOCK_AI === 'true', key_end: key ? key.slice(-4) : '', from_server: !!env.ANTHROPIC_API_KEY, test_mode: env.MOCK_AI === 'true',
    cap: Number(s.ai_cap) || 0, spent: r.spent, uses: r.n, models: Object.entries(MODELS).map(([k, v]) => ({ key: k, label: v.label })) };
}
// Streams lines of JSON back to the editor: {progress} while Claude writes, then {done} or {error}.
// Checks the key and this month's limit before Claude is asked.
async function aiReady(env) {
  const s = await getSettings(env);
  const key = aiKey(env, s);
  if (!key && env.MOCK_AI !== 'true') throw new HttpError(400, 'Add your Claude API key first: Teacher Dashboard ▸ ⚙️ Class settings ▸ Claude.');
  const st = await aiStatus(env, s);
  if (st.cap > 0 && st.spent >= st.cap) throw new HttpError(402, 'Claude has used this month\'s limit ($' + st.cap.toFixed(2) + '). Raise it in ⚙️ Class settings.');
  return key;
}
// Asks Claude and streams NDJSON back: { progress } lines, then { done, ... } or { error }.
// finish(r) turns Claude's reply into the fields of the done line. Every answer is logged with its cost.
function aiRun(env, key, nick, content, opts, logInfo, finish) {
  const { readable, writable } = new TransformStream();
  const w = writable.getWriter();
  const send = o => w.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => {});
  (async () => {
    try {
      send({ progress: 0 });
      const r = await askClaude(env, key, nick, content, n => send({ progress: n }), opts);
      const cost = costOf(r.model, r.usage);
      await env.DB.prepare('INSERT INTO ai_log (id, game_id, request, model, input_tokens, output_tokens, cost, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(rid('ai'), logInfo.game_id || null, logInfo.request, r.model, r.usage.input_tokens || 0, r.usage.output_tokens || 0, cost, Date.now()).run();
      if (r.stop_reason === 'refusal') { send({ error: 'Claude would not make that change. Try asking a different way.', cost }); return; }
      if (r.stop_reason === 'max_tokens') { send({ error: 'Claude ran out of room before finishing. Ask for a smaller change.', cost }); return; }
      send(Object.assign({ done: true, cost, model: r.model }, await finish(r)));
    } catch (e) {
      console.error(e);
      const msg = e && e.status === 401 ? 'The Claude API key did not work. Check it in ⚙️ Class settings.'
        : e && e.status === 429 ? 'Claude is busy right now. Try again in a minute.'
        : e && e.message && /Claude/.test(e.message) ? e.message : 'Claude could not finish (' + ((e && e.message) || 'unknown problem').slice(0, 160) + ').';
      send({ error: msg });
    } finally { w.close().catch(() => {}); }
  })();
  return new Response(readable, { headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' } });
}

async function aiFix(req, env) {
  const b = await body(req);
  const key = await aiReady(env);
  const request = text(b.request, 4000);
  if (request.length < 3) throw new HttpError(400, 'Say what Claude should change.');
  const project = b.project && typeof b.project === 'object' ? b.project : null;
  if (!project || !Array.isArray(project.things) || !Array.isArray(project.levels)) throw new HttpError(400, 'That is not a Game Studio game.');
  const nick = MODELS[b.model] ? b.model : 'opus';
  const userText = buildUserText(project, text(b.reference, 60000), request);
  if (userText.length > 600000) throw new HttpError(413, 'This game is too big to send to Claude.');
  return aiRun(env, key, nick, userText, null, { game_id: text(b.game_id, 40), request }, r => {
    const out = readReply(r.text);
    return { note: out.note, changes: out.changes };
  });
}

// Claude fixes a drawing or animation from the Art Studio.
async function aiArt(req, env) {
  const b = await body(req);
  const key = await aiReady(env);
  const request = text(b.request, 4000);
  if (request.length < 3) throw new HttpError(400, 'Say what Claude should change in the picture.');
  const a = b.art && typeof b.art === 'object' ? b.art : null;
  const w = a && Number(a.w), h = a && Number(a.h);
  if (!a || !(w >= 1 && w <= 64 && h >= 1 && h <= 64) || !Array.isArray(a.frames) || !a.frames.length || a.frames.length > 16) throw new HttpError(400, 'Claude can fix pictures up to 64 × 64 pixels with up to 16 frames.');
  const palette = {};
  for (const [k, v] of Object.entries(a.palette || {})) if (k.length === 1 && k !== '.' && /^#[0-9a-f]{6}$/i.test(String(v))) palette[k] = String(v);
  const frames = a.frames.map(f => (Array.isArray(f) ? f : []).slice(0, h).map(r => String(r).slice(0, w)));
  let sheet = typeof b.sheet === 'string' ? b.sheet.replace(/^data:image\/png;base64,/, '') : '';
  if (sheet.length > 4000000 || !/^[A-Za-z0-9+/=]*$/.test(sheet)) sheet = '';
  const art = { name: text(a.name, 40) || 'Picture', w, h, fps: Math.max(1, Math.min(30, Number(a.fps) || 8)), palette, frames };
  const nick = MODELS[b.model] ? b.model : 'opus';
  const content = buildArtContent(art, sheet, request);
  return aiRun(env, key, nick, content, { system: ART_SYSTEM, mock: mockArt }, { game_id: text(b.game_id, 40), request: '🎨 ' + request }, r => {
    const out = readArtReply(r.text);
    return { note: out.note, art: out.art };
  });
}

// ---------- time in the studio ----------
// The editor asks /api/me every minute, adding ?active=1 when the student clicked or typed lately.
// Each such call counts as one minute (at most one per 50 seconds).
async function noteActive(env, key) {
  const now = Date.now(), day = today(now);
  await env.DB.prepare('INSERT INTO activity (student, day, minutes, last) VALUES (?, ?, 1, ?) ON CONFLICT(student, day) DO UPDATE SET minutes = minutes + (CASE WHEN ? - last >= 50000 THEN 1 ELSE 0 END), last = CASE WHEN ? - last >= 50000 THEN excluded.last ELSE last END')
    .bind(key, day, now, now, now).run();
}
async function adminActivity(env) {
  await ensureSchema(env);
  const now = Date.now(), d0 = today(now), d7 = today(now - 6 * 86400000);
  const students = (await env.DB.prepare("SELECT key, name, last_seen, status FROM students ORDER BY name COLLATE NOCASE").all()).results;
  const mins = {};
  (await env.DB.prepare('SELECT student, day, minutes FROM activity WHERE day >= ?').bind(d7).all()).results.forEach(r => {
    const m = mins[r.student] = mins[r.student] || { today: 0, week: 0, days: {} };
    m.week += r.minutes; m.days[r.day] = r.minutes; if (r.day === d0) m.today += r.minutes;
  });
  const games = {};
  (await env.DB.prepare("SELECT owner, COUNT(*) AS games, MAX(updated_at) AS last_edit, SUM(COALESCE(json_array_length(json, '$.rules'), 0)) AS rules, SUM(COALESCE(json_array_length(json, '$.things'), 0)) AS things, SUM(COALESCE(json_array_length(json, '$.levels'), 0)) AS levels FROM games WHERE deleted = 0 AND substr(owner, 1, 1) != char(126) GROUP BY owner").all()).results.forEach(r => { games[r.owner] = r; });
  const assets = {};
  (await env.DB.prepare("SELECT g.owner, SUM(CASE WHEN a.key LIKE 'a:%' THEN 1 ELSE 0 END) AS pictures, SUM(CASE WHEN a.key LIKE 's:%' THEN 1 ELSE 0 END) AS sounds FROM game_assets a JOIN games g ON g.id = a.game_id WHERE g.deleted = 0 AND substr(g.owner, 1, 1) != char(126) GROUP BY g.owner").all()).results.forEach(r => { assets[r.owner] = r; });
  const hints = {};
  (await env.DB.prepare('SELECT student, COUNT(*) AS n FROM hint_log WHERE created_at >= ? GROUP BY student').bind(now - 7 * 86400000).all()).results.forEach(r => { hints[r.student] = r.n; });
  const recent = {};
  (await env.DB.prepare("SELECT owner, title, updated_at FROM games WHERE deleted = 0 AND updated_at >= ? AND substr(owner, 1, 1) != char(126) ORDER BY updated_at DESC").bind(now - 7 * 86400000).all()).results.forEach(r => { (recent[r.owner] = recent[r.owner] || []).push(r.title); });
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(today(now - i * 86400000));
  return { days, students: students.map(s => {
    const g = games[s.key] || {}, a = assets[s.key] || {}, m = mins[s.key] || { today: 0, week: 0, days: {} };
    return { key: s.key, name: s.name, status: s.status, last_seen: s.last_seen, minutes_today: m.today, minutes_week: m.week, by_day: days.map(d => m.days[d] || 0),
      games: g.games || 0, last_edit: g.last_edit || 0, rules: g.rules || 0, things: g.things || 0, levels: g.levels || 0, pictures: a.pictures || 0, sounds: a.sounds || 0,
      hints_week: hints[s.key] || 0, worked_on: [...new Set(recent[s.key] || [])].slice(0, 4) };
  }) };
}

// ---------- hint helper for students ----------
// Mr. Morris turns it on in Class settings. It explains how to do something in the studio, in steps
// the student does themselves; it never changes their game. Uses the same key, monthly limit and log.
async function hintsToday(env, key) {
  const d = new Date(); const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM hint_log WHERE student = ? AND created_at >= ?').bind(key, start).first();
  return r ? r.n : 0;
}
async function studentHint(req, env, me) {
  await ensureSchema(env);
  const s = await getSettings(env);
  if (isTeacher(me)) throw new HttpError(400, 'The hint helper is for students. You have 🤖 Ask Claude.');
  if (!s.hints_on) throw new HttpError(403, 'Mr. Morris has the hint helper turned off right now.');
  const limit = Number(s.hint_limit) || 0;
  if (limit > 0 && await hintsToday(env, me.key) >= limit) throw new HttpError(429, 'You used all ' + limit + ' hints for today. Try the How-to, or ask Mr. Morris!');
  const key = await aiReady(env);
  const b = await body(req);
  const question = text(b.question, 600);
  if (question.length < 3) throw new HttpError(400, 'Type what you want to do or what is going wrong.');
  const game = text(b.game, 30000);
  const nick = MODELS[s.hint_model] ? s.hint_model : 'opus';
  const content = 'The student\'s game right now:\n' + (game || '(empty)') + '\n\nThe student asks:\n' + question;
  const id = rid('h');
  return aiRun(env, key, nick, content, { system: HINT_SYSTEM, mock: mockHint, max_tokens: 6000, effort: 'low', user: 'student' },
    { game_id: text(b.game_id, 40), request: '💡 ' + me.name + ': ' + question }, async r => {
      const answer = r.text.trim().slice(0, 4000);
      await env.DB.prepare('INSERT INTO hint_log (id, student, game_id, question, answer, cost, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, me.key, text(b.game_id, 40) || null, question, answer, costOf(r.model, r.usage), Date.now()).run().catch(e => console.error(e));
      return { answer };
    });
}

// ---------- the Showroom ----------
// Anyone with the Showroom code (or anyone signed in) can see and play the shown games.
// Signed-in students can share their games, like games and vote in challenges.
const SHOW_COLS = "e.id, e.owner, e.title, e.blurb, e.thumb, e.challenge_id, e.status, e.plays, e.created_at, e.updated_at, COALESCE(s.name, CASE WHEN e.owner = 'teacher' THEN 'Mr. Morris' END) AS owner_name, (SELECT COUNT(*) FROM show_likes l WHERE l.entry_id = e.id) AS likes";
function cleanThumb(t) {
  if (t == null || t === '') return null;
  const v = String(t);
  if (v.length > 300000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) throw new HttpError(400, 'The thumbnail picture was not in the right form (or it is too big).');
  return v;
}
async function optionalAuth(req, env) {
  const h = req.headers.get('Authorization') || '';
  if (!h.startsWith('Bearer ')) return null;
  try { return await auth(req, env); } catch { return null; }
}
async function showAccess(req, url, env) {
  const s = await getSettings(env), me = await optionalAuth(req, env);
  if (me) return { me, s };
  if (s.show_open === false) throw new HttpError(403, 'The Showroom is closed right now.');
  const code = String(url.searchParams.get('code') || req.headers.get('X-Show-Code') || '').trim().toUpperCase();
  const ip = 'code:' + (req.headers.get('CF-Connecting-IP') || 'local');
  await checkLock(env, ip);
  if (!code || code !== String(s.show_code).toUpperCase()) { if (code) await noteFailure(env, ip); throw new HttpError(403, code ? 'That Showroom code is not right.' : 'Type the Showroom code to come in.', { need_code: true }); }
  return { me: null, s };
}
async function showroom(p, m, req, url, env) {
  let mt;
  // Students: share a game, see and remove what they shared.
  if (p === '/api/show/mine' || p === '/api/show/share' || p.startsWith('/api/show/mine/')) {
    const me = await auth(req, env);
    if (p === '/api/show/mine' && m === 'GET') {
      const rows = (await env.DB.prepare("SELECT e.id, e.game_id, e.title, e.blurb, e.thumb, e.challenge_id, e.status, e.plays, e.updated_at, (SELECT COUNT(*) FROM show_likes l WHERE l.entry_id = e.id) AS likes FROM show_entries e WHERE e.owner = ? ORDER BY e.updated_at DESC").bind(me.key).all()).results;
      const ch = (await env.DB.prepare("SELECT id, title, details, status FROM show_challenges WHERE status != 'closed' ORDER BY created_at DESC").all()).results;
      await ensureSchema(env);
      const off = new Set((await env.DB.prepare('SELECT entry_id FROM show_remix_off').all()).results.map(r => r.entry_id));
      rows.forEach(r => { r.remix = !off.has(r.id); });
      return json({ entries: rows, challenges: ch });
    }
    if (p === '/api/show/share' && m === 'POST') {
      const b = await body(req), s = await getSettings(env);
      const row = await env.DB.prepare('SELECT * FROM games WHERE id = ? AND deleted = 0').bind(text(b.game_id, 40)).first();
      if (!row || (row.owner !== me.key && !isTeacher(me))) throw new HttpError(404, 'Open one of your own games to share it.');
      const title = text(b.title, 60) || row.title, blurb = text(b.blurb, 400), thumb = cleanThumb(b.thumb);
      let challenge = null;
      if (b.challenge_id) { const c = await env.DB.prepare("SELECT id FROM show_challenges WHERE id = ? AND status = 'open'").bind(b.challenge_id).first(); if (!c) throw new HttpError(400, 'That challenge is not taking games any more.'); challenge = c.id; }
      const old = await env.DB.prepare('SELECT * FROM show_entries WHERE owner = ? AND game_id = ?').bind(row.owner, row.id).first();
      if (!old) { const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM show_entries WHERE owner = ?').bind(row.owner).first(); if (n.n >= 12 && !isTeacher(me)) throw new HttpError(429, 'You can have up to 12 games in the Showroom. Take one out first.'); }
      const snap = await copyGame(env, me, row, '~show', { title });
      await ensureSchema(env);
      const now = Date.now(), status = isTeacher(me) || s.show_approve === false ? 'shown' : 'pending';
      if (old) {
        await env.DB.batch([
          env.DB.prepare('UPDATE show_entries SET snap_id = ?, title = ?, blurb = ?, thumb = ?, challenge_id = ?, status = ?, updated_at = ? WHERE id = ?').bind(snap.id, title, blurb, thumb, challenge, old.status === 'hidden' ? 'hidden' : status, now, old.id),
          env.DB.prepare('DELETE FROM game_assets WHERE game_id = ?').bind(old.snap_id), env.DB.prepare('DELETE FROM games WHERE id = ?').bind(old.snap_id)]);
        await setRemix(env, old.id, b.remix);
        return json({ id: old.id, status: old.status === 'hidden' ? 'hidden' : status, updated: true });
      }
      const id = rid('sh');
      await env.DB.prepare('INSERT INTO show_entries (id, owner, game_id, snap_id, title, blurb, thumb, challenge_id, status, plays, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)')
        .bind(id, row.owner, row.id, snap.id, title, blurb, thumb, challenge, status, now, now).run();
      await setRemix(env, id, b.remix);
      return json({ id, status });
    }
    if ((mt = p.match(/^\/api\/show\/mine\/([\w-]+)$/)) && m === 'DELETE') {
      const e = await env.DB.prepare('SELECT * FROM show_entries WHERE id = ? AND owner = ?').bind(mt[1], me.key).first();
      if (!e) throw new HttpError(404, 'That Showroom game was not found.');
      await removeEntry(env, e);
      return json({ ok: true });
    }
    throw new HttpError(404, 'Not found.');
  }
  // Remix: a student gets their own copy of a shown game (unless its maker turned remixing off).
  if ((mt = p.match(/^\/api\/show\/([\w-]+)\/remix$/)) && m === 'POST') {
    const me = await auth(req, env);
    await ensureSchema(env);
    const e = await env.DB.prepare("SELECT e.*, COALESCE(s.name, CASE WHEN e.owner = 'teacher' THEN 'Mr. Morris' END) AS owner_name FROM show_entries e LEFT JOIN students s ON s.key = e.owner WHERE e.id = ? AND e.status = 'shown'").bind(mt[1]).first();
    if (!e) throw new HttpError(404, 'That game is not in the Showroom.');
    if (e.owner !== me.key && !isTeacher(me) && await env.DB.prepare('SELECT 1 FROM show_remix_off WHERE entry_id = ?').bind(e.id).first()) throw new HttpError(403, 'The maker of this game asked for it not to be remixed. You can still play it!');
    const row = await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(e.snap_id).first();
    if (!row) throw new HttpError(404, 'That game could not be found.');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM games WHERE owner = ? AND deleted = 0').bind(me.key).first();
    if (n.n >= 200) throw new HttpError(429, 'You have a lot of games! Delete some old ones first.');
    const copy = await copyGame(env, me, row, me.key, { title: (e.title + ' (remix)').slice(0, 60) });
    // Keep who made the original inside the game, so the credit travels with it.
    const g = await env.DB.prepare('SELECT json FROM games WHERE id = ?').bind(copy.id).first();
    const proj = JSON.parse(g.json); proj.remixOf = { title: e.title, by: e.owner_name || 'a classmate', entry: e.id };
    await env.DB.prepare('UPDATE games SET json = ? WHERE id = ?').bind(JSON.stringify(proj), copy.id).run();
    await env.DB.prepare('INSERT INTO show_remixes (id, entry_id, student, game_id, created_at) VALUES (?, ?, ?, ?, ?)').bind(rid('rx'), e.id, me.key, copy.id, Date.now()).run();
    return json({ game_id: copy.id, title: copy.title });
  }
  // Likes and votes need a student account.
  if ((mt = p.match(/^\/api\/show\/([\w-]+)\/like$/)) && m === 'POST') {
    const me = await auth(req, env);
    const e = await env.DB.prepare("SELECT id FROM show_entries WHERE id = ? AND status = 'shown'").bind(mt[1]).first();
    if (!e) throw new HttpError(404, 'That game is not in the Showroom.');
    const had = await env.DB.prepare('SELECT 1 FROM show_likes WHERE entry_id = ? AND voter = ?').bind(e.id, me.key).first();
    if (had) await env.DB.prepare('DELETE FROM show_likes WHERE entry_id = ? AND voter = ?').bind(e.id, me.key).run();
    else await env.DB.prepare('INSERT INTO show_likes (entry_id, voter) VALUES (?, ?)').bind(e.id, me.key).run();
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM show_likes WHERE entry_id = ?').bind(e.id).first();
    return json({ liked: !had, likes: n.n });
  }
  if ((mt = p.match(/^\/api\/show\/challenges\/([\w-]+)\/vote$/)) && m === 'POST') {
    const me = await auth(req, env);
    if (isTeacher(me)) throw new HttpError(403, 'Only students vote. You see the results in the Teacher Dashboard.');
    const b = await body(req);
    const c = await env.DB.prepare('SELECT * FROM show_challenges WHERE id = ?').bind(mt[1]).first();
    if (!c || c.status !== 'voting') throw new HttpError(403, 'Voting is not open for that challenge.');
    const e = await env.DB.prepare("SELECT id, owner FROM show_entries WHERE id = ? AND challenge_id = ? AND status = 'shown'").bind(text(b.entry_id, 40), c.id).first();
    if (!e) throw new HttpError(404, 'That game is not in this challenge.');
    if (e.owner === me.key) throw new HttpError(403, 'You cannot vote for your own game. Pick your favourite from someone else!');
    await env.DB.prepare('INSERT INTO show_votes (challenge_id, voter, entry_id, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(challenge_id, voter) DO UPDATE SET entry_id = excluded.entry_id, created_at = excluded.created_at').bind(c.id, me.key, e.id, Date.now()).run();
    return json({ ok: true, entry_id: e.id });
  }
  // Everyone with the code: the list of games, play one, count a play.
  const { me } = await showAccess(req, url, env);
  if (p === '/api/show' && m === 'GET') {
    const entries = (await env.DB.prepare("SELECT " + SHOW_COLS + " FROM show_entries e LEFT JOIN students s ON s.key = e.owner WHERE e.status = 'shown' ORDER BY e.updated_at DESC LIMIT 500").all()).results;
    const challenges = (await env.DB.prepare('SELECT id, title, details, status, created_at FROM show_challenges ORDER BY created_at DESC LIMIT 50').all()).results;
    // Vote counts are only shown once a challenge is closed.
    const closed = challenges.filter(c => c.status === 'closed').map(c => c.id);
    const votes = {};
    if (closed.length) (await env.DB.prepare('SELECT entry_id, COUNT(*) AS n FROM show_votes WHERE challenge_id IN (' + closed.map(() => '?').join(',') + ') GROUP BY entry_id').bind(...closed).all()).results.forEach(r => { votes[r.entry_id] = r.n; });
    let liked = [], myVotes = {};
    if (me) {
      liked = (await env.DB.prepare('SELECT entry_id FROM show_likes WHERE voter = ?').bind(me.key).all()).results.map(r => r.entry_id);
      (await env.DB.prepare('SELECT challenge_id, entry_id FROM show_votes WHERE voter = ?').bind(me.key).all()).results.forEach(r => { myVotes[r.challenge_id] = r.entry_id; });
    }
    await ensureSchema(env);
    const off = new Set((await env.DB.prepare('SELECT entry_id FROM show_remix_off').all()).results.map(r => r.entry_id));
    const rx = {};
    (await env.DB.prepare('SELECT entry_id, COUNT(*) AS n FROM show_remixes GROUP BY entry_id').all()).results.forEach(r => { rx[r.entry_id] = r.n; });
    entries.forEach(e => { e.mine = !!(me && e.owner === me.key); delete e.owner; if (votes[e.id] != null) e.votes = votes[e.id]; e.remix = !off.has(e.id); e.remixes = rx[e.id] || 0; });
    return json({ entries, challenges, liked, my_votes: myVotes, me: me ? { name: me.name, role: me.role } : null });
  }
  if ((mt = p.match(/^\/api\/show\/([\w-]+)\/game$/)) && m === 'GET') {
    const e = await env.DB.prepare("SELECT * FROM show_entries WHERE id = ? AND (status = 'shown' OR ?)").bind(mt[1], me && isTeacher(me) ? 1 : 0).first();
    if (!e) throw new HttpError(404, 'That game is not in the Showroom any more.');
    const row = await env.DB.prepare('SELECT * FROM games WHERE id = ?').bind(e.snap_id).first();
    if (!row) throw new HttpError(404, 'That game could not be found.');
    const { project } = await loadGame(env, row);
    project.id = e.id; project.title = e.title;
    return json({ project });
  }
  if ((mt = p.match(/^\/api\/show\/([\w-]+)\/play$/)) && m === 'POST') {
    await env.DB.prepare("UPDATE show_entries SET plays = plays + 1 WHERE id = ? AND status = 'shown'").bind(mt[1]).run();
    return json({ ok: true });
  }
  throw new HttpError(404, 'Not found.');
}
async function setRemix(env, id, on) {
  if (on === false) await env.DB.prepare('INSERT OR IGNORE INTO show_remix_off (entry_id) VALUES (?)').bind(id).run();
  else await env.DB.prepare('DELETE FROM show_remix_off WHERE entry_id = ?').bind(id).run();
}
async function removeEntry(env, e) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM show_likes WHERE entry_id = ?').bind(e.id), env.DB.prepare('DELETE FROM show_votes WHERE entry_id = ?').bind(e.id),
    env.DB.prepare('DELETE FROM show_entries WHERE id = ?').bind(e.id),
    env.DB.prepare('DELETE FROM game_assets WHERE game_id = ?').bind(e.snap_id), env.DB.prepare('DELETE FROM games WHERE id = ?').bind(e.snap_id)]);
  await ensureSchema(env);
  await env.DB.prepare('DELETE FROM show_remix_off WHERE entry_id = ?').bind(e.id).run();
}
// The teacher's side: approve, hide or remove games; challenges and their votes.
async function adminShow(p, m, req, env) {
  let mt;
  if (p === '/api/admin/show' && m === 'GET') {
    const entries = (await env.DB.prepare("SELECT " + SHOW_COLS + ", e.game_id, e.owner AS owner_key FROM show_entries e LEFT JOIN students s ON s.key = e.owner ORDER BY CASE e.status WHEN 'pending' THEN 0 ELSE 1 END, e.updated_at DESC").all()).results;
    const challenges = (await env.DB.prepare('SELECT c.*, (SELECT COUNT(*) FROM show_entries e WHERE e.challenge_id = c.id) AS entries, (SELECT COUNT(*) FROM show_votes v WHERE v.challenge_id = c.id) AS voters FROM show_challenges c ORDER BY c.created_at DESC').all()).results;
    const votes = (await env.DB.prepare('SELECT challenge_id, entry_id, COUNT(*) AS n FROM show_votes GROUP BY challenge_id, entry_id').all()).results;
    return json({ entries, challenges, votes, settings: publicSettings(await getSettings(env)) });
  }
  if ((mt = p.match(/^\/api\/admin\/show\/entries\/([\w-]+)$/))) {
    const e = await env.DB.prepare('SELECT * FROM show_entries WHERE id = ?').bind(mt[1]).first();
    if (!e) throw new HttpError(404, 'That Showroom game was not found.');
    if (m === 'PATCH') {
      const b = await body(req);
      if (['shown', 'hidden', 'pending'].includes(b.status)) await env.DB.prepare('UPDATE show_entries SET status = ? WHERE id = ?').bind(b.status, e.id).run();
      if (b.challenge_id !== undefined) await env.DB.prepare('UPDATE show_entries SET challenge_id = ? WHERE id = ?').bind(b.challenge_id || null, e.id).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') { await removeEntry(env, e); return json({ ok: true }); }
  }
  if (p === '/api/admin/show/challenges' && m === 'POST') {
    const b = await body(req), title = text(b.title, 100);
    if (!title) throw new HttpError(400, 'Give the challenge a title.');
    const id = rid('ch'), now = Date.now();
    await env.DB.prepare('INSERT INTO show_challenges (id, title, details, status, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, title, text(b.details, 2000), 'open', now).run();
    if (b.announce !== false) await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(rid('n'), '*', 'teacher', 'message', '🏆 New Showroom challenge: ' + title + (b.details ? '\n' + text(b.details, 2000) : '') + '\nShare a game for it with 🏆 Showroom ▸ Share this game.', 'done', now).run();
    return json({ ok: true, id });
  }
  if ((mt = p.match(/^\/api\/admin\/show\/challenges\/([\w-]+)$/))) {
    const c = await env.DB.prepare('SELECT * FROM show_challenges WHERE id = ?').bind(mt[1]).first();
    if (!c) throw new HttpError(404, 'That challenge was not found.');
    if (m === 'PATCH') {
      const b = await body(req);
      const status = ['open', 'voting', 'closed'].includes(b.status) ? b.status : c.status;
      await env.DB.prepare('UPDATE show_challenges SET title = ?, details = ?, status = ? WHERE id = ?').bind(b.title != null ? text(b.title, 100) || c.title : c.title, b.details != null ? text(b.details, 2000) : c.details, status, c.id).run();
      if (status !== c.status && status === 'voting' && b.announce !== false) await env.DB.prepare('INSERT INTO notes (id, student, sender, kind, text, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(rid('n'), '*', 'teacher', 'message', '🗳️ Voting is open for "' + c.title + '"! Open the 🏆 Showroom, play the games and vote for your favourite (not your own).', 'done', Date.now()).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') {
      await env.DB.batch([env.DB.prepare('DELETE FROM show_votes WHERE challenge_id = ?').bind(c.id), env.DB.prepare('UPDATE show_entries SET challenge_id = NULL WHERE challenge_id = ?').bind(c.id), env.DB.prepare('DELETE FROM show_challenges WHERE id = ?').bind(c.id)]);
      return json({ ok: true });
    }
  }
  return null;
}

// ---------- exports: the game as an app (Android, Windows, Mac/Linux zip) ----------
// The teacher's browser sends the finished game page and two icons. The Worker starts the
// GitHub build with a one-time token; the build fetches them and PUTs the app back.
const EXPORT_KINDS = { android: 'Android app (.apk)', 'windows-setup': 'Windows installer', 'windows-portable': 'Windows portable (.exe)', 'desktop-zip': 'Windows, Mac and Linux zip (for Steam)' };
const EXPORT_TTL = 14 * 24 * 3600, EXPORT_STALE = 40 * 60_000, EXPORT_MAX = 24 * 1024 * 1024;
async function sha256(t) { return b64u(await crypto.subtle.digest('SHA-256', enc.encode(t))); }
const ghToken = (env, s) => env.GITHUB_TOKEN || s.gh_token || '';
async function downloadUrl(env, job) {
  const exp = Date.now() + 24 * 3600_000;
  const sig = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode('dl:' + job + ':' + exp)));
  return (env.PUBLIC_URL || '') + '/api/export-files/' + job + '?e=' + exp + '&s=' + sig;
}
function pngBytes(dataUrl, what) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!m || m[1].length > 4_000_000) throw new HttpError(400, 'The ' + what + ' was not a PNG picture.');
  return Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
}
async function adminExport(p, m, req, url, env) {
  const s = await getSettings(env);
  if (p === '/api/admin/export' && m === 'GET') {
    const game = text(url.searchParams.get('game'), 40);
    await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'The build took too long.', token_hash = NULL WHERE status IN ('queued', 'building') AND updated_at < ?").bind(Date.now() - EXPORT_STALE).run();
    const rows = (await env.DB.prepare('SELECT id, game_id, kind, title, status, file_name, size, error, created_at, updated_at FROM export_jobs WHERE (? = \'\' OR game_id = ?) ORDER BY created_at DESC LIMIT 40').bind(game, game).all()).results;
    for (const r of rows) if (r.status === 'ready') r.url = await downloadUrl(env, r.id);
    return json({ ready: !!ghToken(env, s), kinds: EXPORT_KINDS, jobs: rows });
  }
  if (p === '/api/admin/export' && m === 'POST') {
    const token = ghToken(env, s);
    if (!token) throw new HttpError(503, 'App exports need a GitHub token first: ⚙️ Class settings ▸ App exports.');
    const b = await body(req);
    if (!EXPORT_KINDS[b.kind]) throw new HttpError(400, 'Pick what kind of app to make.');
    const html = String(b.html || '');
    if (!/GS_ENGINE/.test(html) || html.length > EXPORT_MAX) throw new HttpError(400, 'The game page was missing or too big (the most is 24 MB).');
    const i1024 = pngBytes(b.icon1024, 'big icon'), i256 = pngBytes(b.icon256, 'small icon');
    const gameId = text(b.game_id, 40) || 'local';
    const busy = await env.DB.prepare("SELECT id FROM export_jobs WHERE game_id = ? AND kind = ? AND status IN ('queued', 'building') AND updated_at > ?").bind(gameId, b.kind, Date.now() - EXPORT_STALE).first();
    if (busy) throw new HttpError(409, 'That app is already being built. Wait for it to finish.');
    const jid = rid('x');
    const tok = rid('t') + rid('t'), now = Date.now(), title = text(b.title, 40) || 'My Game';
    await env.MEDIA.put(jid + '_src', html, { expirationTtl: 2 * 24 * 3600 });
    await env.MEDIA.put(jid + '_i1024', i1024, { expirationTtl: 2 * 24 * 3600 });
    await env.MEDIA.put(jid + '_i256', i256, { expirationTtl: 2 * 24 * 3600 });
    await env.DB.prepare('INSERT INTO export_jobs (id, game_id, kind, title, status, token_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(jid, gameId, b.kind, title, 'queued', await sha256(tok), now, now).run();
    const repo = env.GITHUB_REPO || 'Morrfish/PassionsPathways';
    const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/game-studio-export.yml/dispatches`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'mr-morris-game-studio', 'X-GitHub-Api-Version': '2022-11-28' },
      body: JSON.stringify({ ref: env.GITHUB_REF || 'main', inputs: { job: jid, kind: b.kind, name: title, server: new URL(req.url).origin, token: tok, fullscreen: b.fullscreen ? 'fullscreen' : 'window' } }),
    });
    if (!r.ok) {
      console.error('GitHub dispatch failed', r.status, await r.text());
      await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'Could not start the build.', token_hash = NULL WHERE id = ?").bind(jid).run();
      throw new HttpError(502, r.status === 401 || r.status === 403 || r.status === 404 ? 'GitHub did not accept the token. Check it in ⚙️ Class settings ▸ App exports (it needs Actions: Read and write on Morrfish/PassionsPathways).' : 'Could not start the build (GitHub said ' + r.status + '). Try again in a minute.');
    }
    return json({ job: { id: jid, kind: b.kind, title, status: 'queued', created_at: now, updated_at: now } });
  }
  const del = p.match(/^\/api\/admin\/export\/(x_[a-z0-9]+)$/);
  if (del && m === 'DELETE') {
    const id = del[1];
    await env.DB.prepare('DELETE FROM export_jobs WHERE id = ?').bind(id).run();
    await Promise.all(['_src', '_i1024', '_i256', '_out'].map(k => env.MEDIA.delete(id + k)));
    return json({ ok: true });
  }
  return null;
}
// Called by the GitHub build with its one-time token.
async function exportBuilder(p, m, req, url, env) {
  const mt = p.match(/^\/api\/export-jobs\/(x_[a-z0-9]+)\/(source|icon|file|fail)$/);
  if (!mt) throw new HttpError(404, 'Not found.');
  const job = await env.DB.prepare('SELECT * FROM export_jobs WHERE id = ?').bind(mt[1]).first();
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!job || !job.token_hash || !token || await sha256(token) !== job.token_hash) throw new HttpError(403, 'Not allowed.');
  const now = Date.now();
  if (mt[2] === 'source' && m === 'GET') {
    const html = await env.MEDIA.get(job.id + '_src');
    if (!html) throw new HttpError(404, 'The game page is gone.');
    await env.DB.prepare("UPDATE export_jobs SET status = 'building', updated_at = ? WHERE id = ?").bind(now, job.id).run();
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  if (mt[2] === 'icon' && m === 'GET') {
    const buf = await env.MEDIA.get(job.id + (url.searchParams.get('size') === '256' ? '_i256' : '_i1024'), { type: 'arrayBuffer' });
    if (!buf) throw new HttpError(404, 'The icon is gone.');
    return new Response(buf, { headers: { 'Content-Type': 'image/png' } });
  }
  if (mt[2] === 'file' && m === 'PUT') {
    const data = await req.arrayBuffer();
    if (!data.byteLength || data.byteLength > 25 * 1024 * 1024) throw new HttpError(413, 'The app file is too large to store.');
    const name = String(url.searchParams.get('name') || 'game').replace(/[^\w.-]+/g, '-').slice(0, 60);
    await env.MEDIA.put(job.id + '_out', data, { expirationTtl: EXPORT_TTL, metadata: { name } });
    await env.DB.prepare("UPDATE export_jobs SET status = 'ready', file_name = ?, size = ?, token_hash = NULL, updated_at = ? WHERE id = ?").bind(name, data.byteLength, now, job.id).run();
    await Promise.all(['_src', '_i1024', '_i256'].map(k => env.MEDIA.delete(job.id + k)));
    return json({ ok: true });
  }
  if (mt[2] === 'fail' && m === 'POST') {
    await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'The build did not finish.', token_hash = NULL, updated_at = ? WHERE id = ?").bind(now, job.id).run();
    return json({ ok: true });
  }
  throw new HttpError(404, 'Not found.');
}
// Download links are signed and last a day, so they work as plain links.
async function exportDownload(id, url, env) {
  const exp = Number(url.searchParams.get('e')), sig = String(url.searchParams.get('s') || '');
  if (!(exp > Date.now())) return new Response('This download link has run out. Open the Export window again for a new one.', { status: 403 });
  const want = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode('dl:' + id + ':' + exp)));
  if (!sameText(want, sig)) return new Response('Not allowed.', { status: 403 });
  const got = await env.MEDIA.getWithMetadata(id + '_out', { type: 'arrayBuffer' });
  if (!got || !got.value) return new Response('That file is gone (apps are kept 14 days). Build it again.', { status: 404 });
  const name = (got.metadata && got.metadata.name) || 'game';
  const type = /\.apk$/.test(name) ? 'application/vnd.android.package-archive' : /\.zip$/.test(name) ? 'application/zip' : 'application/octet-stream';
  return new Response(got.value, { headers: { 'Content-Type': type, 'Content-Disposition': 'attachment; filename="' + name + '"', 'Content-Length': String(got.value.byteLength), 'Cache-Control': 'private, no-store' } });
}

async function route(req, env) {
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, '');
  const m = req.method;
  let mt;
  if (p === '/api/health') return json({ ok: true });
  if ((mt = p.match(/^\/api\/media\/(v_[a-z0-9]{6,20})$/)) && (m === 'GET' || m === 'HEAD')) return serveMedia(mt[1], req, env);
  if (p === '/api/join' && m === 'POST') return join(req, env);
  if (p === '/api/signin' && m === 'POST') return signin(req, env);
  if (p === '/api/teacher-login' && m === 'POST') return teacherLogin(req, env);
  if (p === '/api/show' || p.startsWith('/api/show/')) return showroom(p, m, req, url, env);
  if (p.startsWith('/api/export-jobs/')) return exportBuilder(p, m, req, url, env);
  if ((mt = p.match(/^\/api\/export-files\/(x_[a-z0-9]{6,20})$/)) && (m === 'GET' || m === 'HEAD')) return exportDownload(mt[1], url, env);

  const me = await auth(req, env);
  if (p === '/api/me' && m === 'GET') {
    const s = await getSettings(env);
    await ensureSchema(env);
    if (url.searchParams.get('active') === '1' && !isTeacher(me)) await noteActive(env, me.key);
    const hints = s.hints_on && !isTeacher(me) ? { left: Math.max(0, (Number(s.hint_limit) || 0) - await hintsToday(env, me.key)), limit: Number(s.hint_limit) || 0 } : null;
    return json({ role: me.role, key: me.key, name: me.name, announcement: s.announcement, unread: await unreadFor(env, me), hints });
  }
  if (p === '/api/hint' && m === 'POST') return studentHint(req, env, me);
  if (p.startsWith('/api/admin/')) {
    if (!isTeacher(me)) throw new HttpError(403, 'Only Mr. Morris can open this.');
    const r = await admin(p, m, req, url, env, me);
    if (r) return r;
    throw new HttpError(404, 'Not found.');
  }
  const r = (await games(p, m, req, url, env, me)) || (await media(p, m, req, env, me)) || (await studentNotes(p, m, req, env, me)) || (await studentAssignments(p, m, req, env, me));
  if (r) return r;
  throw new HttpError(404, 'Not found.');
}

export default {
  async fetch(req, env) {
    const headers = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      const res = await route(req, env);
      const out = new Response(res.body, res);
      for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
      return out;
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      const message = e instanceof HttpError ? e.message : 'Something went wrong on the server. Try again in a minute.';
      return json({ error: message, ...(e.extra || {}) }, status, headers);
    }
  },
};
