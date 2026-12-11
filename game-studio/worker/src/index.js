// Mr. Morris's Game Studio server (Cloudflare Worker). Its own sign-ins, PINs, database and
// storage: nothing here is shared with AI Studio. It keeps students' games, the questions they
// ask Mr. Morris, his answers and messages, assignments, and background videos.
import { MODELS, askClaude, buildUserText, readReply, costOf, ART_SYSTEM, buildArtContent, readArtReply, mockArt } from './ai.js';

const DEFAULTS = { join_code: '', announcement: '', ai_key: '', ai_cap: 10 };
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
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Range',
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

// ---------- settings ----------
async function getSettings(env) {
  const row = await env.DB.prepare('SELECT json FROM settings WHERE id = 1').first();
  let s = {};
  try { s = row ? JSON.parse(row.json) : {}; } catch { s = {}; }
  s = { ...DEFAULTS, ...s };
  if (!s.join_code) { s.join_code = makeJoinCode(); await saveSettings(env, s); }
  return s;
}
async function saveSettings(env, s) {
  await env.DB.prepare('INSERT INTO settings (id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').bind(JSON.stringify(s)).run();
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
      ? await env.DB.prepare('SELECT g.id, g.title, g.owner, g.assignment_id, g.created_at, g.updated_at, g.updated_by, s.name AS owner_name, length(g.json) AS size FROM games g LEFT JOIN students s ON s.key = g.owner WHERE g.deleted = 0 ORDER BY g.updated_at DESC LIMIT 1000').all()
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
      stmts.push(env.DB.prepare('DELETE FROM notes WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM note_reads WHERE student = ?').bind(key),
        env.DB.prepare('DELETE FROM submissions WHERE student = ?').bind(key), env.DB.prepare('DELETE FROM students WHERE key = ?').bind(key));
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
    if (b.ai_cap != null) { const c = Number(b.ai_cap); if (!(c >= 0 && c <= 1000)) throw new HttpError(400, 'Pick a monthly limit from 0 to 1000 dollars.'); s.ai_cap = c; }
    await saveSettings(env, s);
    return json({ ok: true, settings: publicSettings(s), ai: await aiStatus(env, s) });
  }
  if (p === '/api/admin/ai' && m === 'GET') return json(await aiStatus(env, await getSettings(env)));
  if (p === '/api/admin/ai/fix' && m === 'POST') return aiFix(req, env);
  if (p === '/api/admin/ai/art' && m === 'POST') return aiArt(req, env);
  return null;
}

// ---------- Claude helps the teacher ----------
function publicSettings(s) { return { join_code: s.join_code, announcement: s.announcement, custom_password: !!s.pw_hash }; }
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
      send(Object.assign({ done: true, cost, model: r.model }, finish(r)));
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

  const me = await auth(req, env);
  if (p === '/api/me' && m === 'GET') {
    const s = await getSettings(env);
    return json({ role: me.role, key: me.key, name: me.name, announcement: s.announcement, unread: await unreadFor(env, me) });
  }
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
