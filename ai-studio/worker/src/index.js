// AI Studio server (Cloudflare Worker). Holds the Claude API key, checks sign-ins,
// enforces the teacher's limits, stores projects, and streams builds to students.
import {
  HttpError, cors, json, id, body, dayAndWeek, withinHours, getSettings, saveSettings, DEFAULT_SETTINGS,
  makeToken, readToken, verifyGoogle, teacherEmails, domainAllowed,
  randomSalt, hashPin, sameText, cleanName, studentKey, makeJoinCode, checkLock, noteFailure, clearFailures,
} from './lib.js';
import { MODELS, creditsFor, imageCredits, buildSystem, buildUserMessage, continueMessage, joinContinued, splitReply, applyEdits, streamBuild, quickAsk, COACH_SYSTEM, EXPLAIN_SYSTEM, useMock } from './ai.js';
import { renderTemplate, findTemplate } from '../../js/templates.js';
import { showcaseAdmin, studentMessages, gallery } from './showcase.js';

const MAX_HTML = 150_000;
const MAX_ASSETS = 8;

// Websites the teacher approved for one app.
async function approvedHosts(env, projectId) {
  return (await env.DB.prepare("SELECT DISTINCT host FROM connections WHERE project_id = ? AND status = 'approved'").bind(projectId).all()).results.map(r => r.host);
}
// What a preview of this app may load: maps (if on) and its approved websites.
export async function netFor(env, s, projectId) {
  return { maps: s.maps_enabled !== false, hosts: projectId ? await approvedHosts(env, projectId) : [] };
}
// "https://api.example.com/v1?x" or "api.example.com" -> "api.example.com"; null if not a public https host.
function cleanHost(input) {
  let h = String(input || '').trim().toLowerCase();
  if (!h) return null;
  if (!/^[a-z]+:\/\//.test(h)) h = 'https://' + h;
  let u;
  try { u = new URL(h); } catch { return null; }
  if (u.protocol !== 'https:' || u.port) return null;
  const host = u.hostname;
  if (!/^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return null; // no IPs, no localhost
  return host;
}

// Map tiles: OpenStreetMap (and CARTO) refuse sealed apps, which send no Referer. So apps load
// tiles through this server's /api/tiles, which fetches them from OpenStreetMap as a properly
// identified app and caches them. Keep in step with fixTiles in js/preview.js.
function fixTiles(html, base) {
  const tiles = `${base}/api/tiles/{z}/{x}/{y}.png`;
  return String(html || '')
    .replace(/https:\/\/(?:\{s\}\.|[abc]\.)?tile\.openstreetmap\.org\/\{z\}\/\{x\}\/\{y\}\.png/g, tiles)
    .replace(/https:\/\/(?:\{s\}|[a-d])\.basemaps\.cartocdn\.com\/[\w/]+?\/\{z\}\/\{x\}\/\{y\}(?:\{r\}|@2x)?\.png/g, tiles)
    .replace(/(OpenStreetMap contributors)\s*©\s*CARTO/g, '$1');
}

// Swaps asset:photo1 ... for the real pictures, for downloads, exports and the teacher's views.
async function inlineAssets(env, projectId, html) {
  html = fixTiles(html, env.PUBLIC_URL || '');
  if (!html || !html.includes('asset:')) return html;
  const rows = (await env.DB.prepare('SELECT name, media_type, data FROM assets WHERE project_id = ?').bind(projectId).all()).results;
  const map = Object.fromEntries(rows.map(r => [r.name, `data:${r.media_type};base64,${r.data}`]));
  return html.replace(/asset:(photo\d+)/g, (m, n) => map[n] || m);
}

export default {
  async fetch(req, env, ctx) {
    const headers = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      const res = await route(req, env, ctx);
      for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      const message = e instanceof HttpError ? e.message : 'Something went wrong on the server. Try again in a minute.';
      return json({ error: message, ...(e.extra || {}) }, status, headers);
    }
  },
};

async function route(req, env, ctx) {
  let mt0;
  const url = new URL(req.url);
  const p = url.pathname.replace(/\/+$/, '');
  const m = req.method;
  let mt;

  if (p === '/api/health') return json({ ok: true, mock: useMock(env) });
  if ((mt0 = p.match(/^\/api\/tiles\/(\d{1,2})\/(\d{1,7})\/(\d{1,7})\.png$/)) && m === 'GET') return tile(mt0, req, ctx);
  if (p.startsWith('/api/export-jobs/')) return builder(p, m, req, url, env);
  if (p === '/api/gallery' || p.startsWith('/api/gallery/')) return gallery(p, m, req, url, env, inlineAssets, netFor);
  if (p === '/api/join' && m === 'POST') return join(req, env);
  if (p === '/api/signin' && m === 'POST') return signin(req, env);
  if (p === '/api/teacher-login' && m === 'POST') return teacherLogin(req, env);
  if (p === '/api/login' && m === 'POST') return login(req, env);
  if (p === '/api/dev-login' && m === 'POST') return devLogin(req, env);

  const me = await auth(req, env);
  const settings = await getSettings(env);

  if (p === '/api/me' && m === 'GET') { await sweepStale(env); return json(await meInfo(env, me, settings)); }

  // ---------- teacher ----------
  if (p.startsWith('/api/admin/')) {
    if (me.role !== 'teacher') throw new HttpError(403, 'Only the teacher can open this page.');
    const shown = await showcaseAdmin(p, m, req, url, env);
    if (shown) return shown;
    return admin(p, m, req, url, env, settings, ctx);
  }

  // ---------- students (and the teacher trying things out) ----------
  if (me.status === 'blocked') throw new HttpError(403, 'Your access to AI Studio is paused. Talk to your teacher.');

  const msg = await studentMessages(p, m, env, me);
  if (msg) return msg;
  if (p === '/api/projects' && m === 'GET') {
    const rows = await env.DB.prepare(
      `SELECT p.id, p.title, p.template_id, p.created_at, p.updated_at,
        (SELECT COUNT(*) FROM versions v WHERE v.project_id = p.id) AS versions,
        (SELECT r.status FROM requests r WHERE r.project_id = p.id ORDER BY r.created_at DESC LIMIT 1) AS request_status
       FROM projects p WHERE p.email = ? AND p.deleted = 0 ORDER BY p.updated_at DESC`).bind(me.email).all();
    return json({ projects: rows.results });
  }
  if (p === '/api/projects' && m === 'POST') {
    const b = await body(req);
    const t = findTemplate(b.template_id || 'free');
    if (!t) throw new HttpError(400, 'That template does not exist.');
    if (t.id === 'free' && !settings.free_prompt && me.role !== 'teacher') throw new HttpError(403, 'Your teacher has asked everyone to start from a template right now.');
    const pid = id('p'), now = Date.now();
    const title = String(b.title || t.name).trim().slice(0, 80) || 'Untitled app';
    await env.DB.prepare('INSERT INTO projects (id, email, title, template_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(pid, me.email, title, t.id, now, now).run();
    return json({ project: { id: pid, title, template_id: t.id, created_at: now, updated_at: now, versions: 0 } });
  }
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)$/))) {
    const proj = await ownProject(env, me, mt[1]);
    if (m === 'GET') {
      const versions = (await env.DB.prepare('SELECT id, kind, prompt, note, model, credits, created_at FROM versions WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results;
      const requests = (await env.DB.prepare('SELECT id, version_id, status, teacher_note, created_at, decided_at FROM requests WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results;
      const last = versions.length ? await env.DB.prepare('SELECT html FROM versions WHERE id = ?').bind(versions[versions.length - 1].id).first() : null;
      // A build of this app that stopped before finishing (and nothing newer since), so the student can try again.
      await sweepStale(env);
      // A build still marked running but silent for 70 seconds counts too (its heartbeat stopped).
      const stopped = await env.DB.prepare(`SELECT id, prompt, created_at, status FROM usage WHERE project_id = ? AND email = ? AND kind = 'build' AND created_at > ?
          AND (status = 'stopped' OR (status = 'running' AND alive_at < ?) OR (status = 'error' AND EXISTS (SELECT 1 FROM partials WHERE usage_id = usage.id)))
          ORDER BY created_at DESC LIMIT 1`)
        .bind(proj.id, me.email, versions.length ? versions[versions.length - 1].created_at : 0, Date.now() - 70_000).first();
      if (stopped) {
        stopped.saved_chars = (await partialText(env, stopped.id)).length;
        if (stopped.saved_chars < 200) stopped.saved_chars = 0;
      }
      const conns = (await env.DB.prepare('SELECT id, host, reason, status, teacher_note, created_at FROM connections WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results;
      return json({ project: proj, versions, requests, html: last ? last.html : '', stopped: stopped || null, connections: conns, net: await netFor(env, settings, proj.id) });
    }
    if (m === 'PATCH') {
      const b = await body(req);
      const title = String(b.title || '').trim().slice(0, 80);
      if (!title) throw new HttpError(400, 'Give your project a name.');
      await env.DB.prepare('UPDATE projects SET title = ? WHERE id = ?').bind(title, proj.id).run();
      return json({ ok: true });
    }
    if (m === 'DELETE') {
      await env.DB.prepare('UPDATE projects SET deleted = 1 WHERE id = ?').bind(proj.id).run();
      return json({ ok: true });
    }
  }
  if ((mt = p.match(/^\/api\/versions\/([\w-]+)$/)) && m === 'GET') {
    const v = await env.DB.prepare('SELECT * FROM versions WHERE id = ?').bind(mt[1]).first();
    if (!v || v.email !== me.email) throw new HttpError(404, 'That version was not found.');
    return json({ version: v });
  }
  // Save a hand edit as a new version (free).
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/versions$/)) && m === 'POST') {
    const proj = await ownProject(env, me, mt[1]);
    const b = await body(req);
    const html = String(b.html || '');
    if (!html.trim()) throw new HttpError(400, 'The code is empty.');
    if (html.length > MAX_HTML) throw new HttpError(400, 'That file is too large to save.');
    const vid = id('v'), now = Date.now();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO versions (id, project_id, email, kind, prompt, note, html, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(vid, proj.id, me.email, 'edit', '', String(b.note || 'Edited the code by hand').slice(0, 200), html, now),
      env.DB.prepare('UPDATE projects SET updated_at = ? WHERE id = ?').bind(now, proj.id),
    ]);
    return json({ version: { id: vid, kind: 'edit', prompt: '', note: 'Edited the code by hand', model: '', credits: 0, created_at: now } });
  }
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/assets$/)) && m === 'GET') {
    const proj = await ownProject(env, me, mt[1]);
    const rows = (await env.DB.prepare('SELECT name, media_type, data FROM assets WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results;
    return json({ assets: rows });
  }
  // Ask the teacher to let this app connect to a website or online service.
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/connections$/)) && m === 'POST') {
    const proj = await ownProject(env, me, mt[1]);
    const b = await body(req);
    const host = cleanHost(b.address);
    if (!host) throw new HttpError(400, 'Type a website address like api.open-meteo.com or https://www.example.com.');
    const reason = String(b.reason || '').trim().slice(0, 500);
    if (reason.length < 10) throw new HttpError(400, 'Tell your teacher in a sentence what your app needs it for.');
    const dup = await env.DB.prepare("SELECT status FROM connections WHERE project_id = ? AND host = ? AND status != 'denied'").bind(proj.id, host).first();
    if (dup) throw new HttpError(409, dup.status === 'approved' ? 'This app can already connect there.' : 'You already asked for that one. Your teacher will review it.');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM connections WHERE project_id = ?').bind(proj.id).first();
    if (n.n >= 10) throw new HttpError(429, 'An app can ask for up to 10 connections.');
    await env.DB.prepare('INSERT INTO connections (id, project_id, email, host, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id('n'), proj.id, me.email, host, reason, Date.now()).run();
    return json({ ok: true, host });
  }
  // Make a copy: a new app that starts from one version of an old one.
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/copy$/)) && m === 'POST') {
    const proj = await ownProject(env, me, mt[1]);
    const b = await body(req);
    const v = await env.DB.prepare('SELECT html, (SELECT COUNT(*) FROM versions x WHERE x.project_id = versions.project_id AND x.created_at <= versions.created_at) AS n FROM versions WHERE id = ? AND project_id = ?')
      .bind(b.version_id, proj.id).first();
    if (!v) throw new HttpError(400, 'Pick a saved version to copy.');
    const pid = id('p'), vid = id('v'), now = Date.now();
    const title = ('Copy of ' + proj.title).slice(0, 80);
    const note = `Copied from "${proj.title}" version ${v.n}`.slice(0, 200);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO projects (id, email, title, template_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').bind(pid, me.email, title, proj.template_id, now, now),
      env.DB.prepare('INSERT INTO versions (id, project_id, email, kind, prompt, note, html, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(vid, pid, me.email, 'edit', '', note, v.html, now),
      env.DB.prepare("INSERT INTO assets (id, project_id, email, name, media_type, data, created_at) SELECT 'a_' || lower(hex(randomblob(7))), ?, email, name, media_type, data, created_at FROM assets WHERE project_id = ?").bind(pid, proj.id),
      env.DB.prepare("INSERT INTO connections (id, project_id, email, host, reason, status, teacher_note, created_at, decided_at) SELECT 'n_' || lower(hex(randomblob(7))), ?, email, host, reason, status, teacher_note, created_at, decided_at FROM connections WHERE project_id = ? AND status = 'approved'").bind(pid, proj.id),
    ]);
    return json({ project: { id: pid, title, template_id: proj.template_id, created_at: now, updated_at: now, versions: 1 } });
  }
  if (p === '/api/generate' && m === 'POST') return generate(req, env, ctx, me, settings);
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/continue$/)) && m === 'POST') {
    await ownProject(env, me, mt[1]);
    const b = await body(req);
    const row = await env.DB.prepare('SELECT project_id FROM usage WHERE id = ? AND email = ?').bind(String(b.usage_id || ''), me.email).first();
    if (!row || row.project_id !== mt[1]) throw new HttpError(404, 'That build was not found.');
    return continueBuild(String(b.usage_id), env, ctx, settings, me);
  }
  if (p === '/api/coach' && m === 'POST') return coach(req, env, me, settings);
  if (p === '/api/explain' && m === 'POST') return explain(req, env, me, settings);

  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/requests$/)) && m === 'POST') {
    const proj = await ownProject(env, me, mt[1]);
    const b = await body(req);
    const v = await env.DB.prepare('SELECT id FROM versions WHERE id = ? AND project_id = ?').bind(b.version_id, proj.id).first();
    if (!v) throw new HttpError(400, 'Pick a saved version to download.');
    const reflection = String(b.reflection || '').trim().slice(0, 2000);
    if (settings.require_reflection && reflection.length < 40) throw new HttpError(400, 'Write at least a few sentences about what you built and what you changed.');
    const dup = await env.DB.prepare("SELECT id FROM requests WHERE version_id = ? AND status = 'pending'").bind(v.id).first();
    if (dup) throw new HttpError(409, 'You already asked to download this version. Your teacher will review it.');
    const rid = id('r');
    await env.DB.prepare('INSERT INTO requests (id, project_id, version_id, email, reflection, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(rid, proj.id, v.id, me.email, reflection, Date.now()).run();
    return json({ request: { id: rid, version_id: v.id, status: 'pending' } });
  }
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/download$/)) && m === 'GET') {
    const proj = await ownProject(env, me, mt[1]);
    const vid = url.searchParams.get('version');
    const ok = me.role === 'teacher' || await env.DB.prepare("SELECT id FROM requests WHERE version_id = ? AND project_id = ? AND status = 'approved'").bind(vid, proj.id).first();
    if (!ok) throw new HttpError(403, 'Your teacher has not approved this version for download yet.');
    const v = await env.DB.prepare('SELECT html FROM versions WHERE id = ? AND project_id = ?').bind(vid, proj.id).first();
    if (!v) throw new HttpError(404, 'That version was not found.');
    const name = proj.title.replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'my-app';
    return new Response(await inlineAssets(env, proj.id, v.html), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.html"` } });
  }

  if (p === '/api/bonus' && m === 'POST') {
    if (me.role === 'teacher') throw new HttpError(400, 'Teachers have no credit limit.');
    const b = await body(req);
    const reason = String(b.reason || '').trim().slice(0, 500);
    if (reason.length < 10) throw new HttpError(400, 'Tell your teacher in a sentence what you need the credits for.');
    const info = await bonusInfo(env, me.email, settings);
    if (info.pending) throw new HttpError(409, 'You already have a bonus request waiting for your teacher.');
    if (info.requests_left <= 0) throw new HttpError(429, `You've used your ${settings.bonus_per_month} bonus requests this month. They reset on the 1st.`);
    const rid = id('b');
    await env.DB.prepare('INSERT INTO bonus_requests (id, email, amount, reason, month, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(rid, me.email, settings.bonus_amount, reason, info.month, Date.now()).run();
    return json({ bonus: await bonusInfo(env, me.email, settings) });
  }
  if ((mt = p.match(/^\/api\/projects\/([\w-]+)\/exports$/))) {
    const proj = await ownProject(env, me, mt[1]);
    if (m === 'GET') return json({ exports: await listExports(env, proj.id), enabled: !!(settings.exports_enabled && env.GITHUB_TOKEN) });
    if (m === 'POST') return startExport(req, env, me, settings, proj);
  }
  if ((mt = p.match(/^\/api\/exports\/([\w-]+)\/download$/)) && m === 'GET') {
    const job = await env.DB.prepare('SELECT * FROM export_jobs WHERE id = ?').bind(mt[1]).first();
    if (!job || (job.email !== me.email && me.role !== 'teacher')) throw new HttpError(404, 'That export was not found.');
    if (job.status !== 'ready') throw new HttpError(409, 'That app is not ready yet.');
    const file = await env.EXPORTS.get(job.id, 'stream');
    if (!file) throw new HttpError(410, 'That download has expired. Build the app again.');
    const type = job.platform === 'android' ? 'application/vnd.android.package-archive' : 'application/octet-stream';
    return new Response(file, { headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${job.file_name}"` } });
  }

  throw new HttpError(404, 'Not found.');
}

// ---------- app exports (Windows / Android), built by GitHub Actions ----------
const EXPORT_TTL = 14 * 86400;           // finished files are kept for 14 days
const EXPORT_STALE = 25 * 60_000;        // a build that takes longer than this has failed
const EXPORTS_PER_DAY = 6;

async function sha256(text) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function listExports(env, projectId) {
  await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'The build took too long.', token_hash = NULL WHERE project_id = ? AND status IN ('queued', 'building') AND updated_at < ?")
    .bind(projectId, Date.now() - EXPORT_STALE).run();
  return (await env.DB.prepare('SELECT id, version_id, platform, status, file_name, size, error, created_at, updated_at FROM export_jobs WHERE project_id = ? ORDER BY created_at DESC LIMIT 20')
    .bind(projectId).all()).results;
}

async function startExport(req, env, me, s, proj) {
  const b = await body(req);
  if (!['windows', 'android'].includes(b.platform)) throw new HttpError(400, 'Choose Windows or Android.');
  if (!s.exports_enabled) throw new HttpError(403, 'Your teacher has turned off app exports.');
  if (!env.GITHUB_TOKEN) throw new HttpError(503, "App exports aren't set up yet. Ask your teacher.");
  const v = await env.DB.prepare('SELECT id FROM versions WHERE id = ? AND project_id = ?').bind(b.version_id, proj.id).first();
  if (!v) throw new HttpError(400, 'Pick a saved version to export.');
  if (me.role !== 'teacher') {
    const ok = await env.DB.prepare("SELECT id FROM requests WHERE version_id = ? AND status = 'approved'").bind(v.id).first();
    if (!ok) throw new HttpError(403, 'Your teacher has to approve this version before you can export it.');
    const today = await env.DB.prepare('SELECT COUNT(*) AS n FROM export_jobs WHERE email = ? AND created_at > ?').bind(me.email, Date.now() - 86400_000).first();
    if (today.n >= EXPORTS_PER_DAY) throw new HttpError(429, `You can build ${EXPORTS_PER_DAY} apps a day. Try again tomorrow.`);
  }
  const busy = await env.DB.prepare("SELECT id FROM export_jobs WHERE project_id = ? AND platform = ? AND status IN ('queued', 'building') AND updated_at > ?")
    .bind(proj.id, b.platform, Date.now() - EXPORT_STALE).first();
  if (busy) throw new HttpError(409, 'That app is already being built.');

  const jid = id('x');
  const token = id('t') + id('t');
  const now = Date.now();
  await env.DB.prepare('INSERT INTO export_jobs (id, project_id, version_id, email, platform, status, token_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(jid, proj.id, v.id, me.email, b.platform, 'queued', await sha256(token), now, now).run();

  const repo = env.GITHUB_REPO || 'Morrfish/PassionsPathways';
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/ai-studio-export.yml/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'ai-studio', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: env.GITHUB_REF || 'main', inputs: { job: jid, platform: b.platform, name: proj.title, server: new URL(req.url).origin, token } }),
  });
  if (!r.ok) {
    console.error('GitHub dispatch failed', r.status, await r.text());
    await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'Could not start the build.', token_hash = NULL WHERE id = ?").bind(jid).run();
    throw new HttpError(502, "Couldn't start the build. Ask your teacher to check the GitHub token.");
  }
  return json({ export: { id: jid, version_id: v.id, platform: b.platform, status: 'queued', created_at: now, updated_at: now } });
}

// Called by the GitHub build with its one-time token.
async function builder(p, m, req, url, env) {
  const mt = p.match(/^\/api\/export-jobs\/([\w-]+)\/(source|file|fail)$/);
  if (!mt) throw new HttpError(404, 'Not found.');
  const job = await env.DB.prepare('SELECT * FROM export_jobs WHERE id = ?').bind(mt[1]).first();
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!job || !job.token_hash || !token || await sha256(token) !== job.token_hash) throw new HttpError(403, 'Not allowed.');
  const now = Date.now();
  if (mt[2] === 'source' && m === 'GET') {
    const v = await env.DB.prepare('SELECT html, project_id FROM versions WHERE id = ?').bind(job.version_id).first();
    await env.DB.prepare("UPDATE export_jobs SET status = 'building', updated_at = ? WHERE id = ?").bind(now, job.id).run();
    return new Response(v ? await inlineAssets(env, v.project_id, v.html) : '', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  if (mt[2] === 'file' && m === 'PUT') {
    const data = await req.arrayBuffer();
    if (!data.byteLength || data.byteLength > 25 * 1024 * 1024) throw new HttpError(413, 'The app file is too large to store.');
    const name = String(url.searchParams.get('name') || 'app').replace(/[^\w.-]+/g, '-').slice(0, 60);
    await env.EXPORTS.put(job.id, data, { expirationTtl: EXPORT_TTL });
    await env.DB.prepare("UPDATE export_jobs SET status = 'ready', file_name = ?, size = ?, token_hash = NULL, updated_at = ? WHERE id = ?")
      .bind(name, data.byteLength, now, job.id).run();
    return json({ ok: true });
  }
  if (mt[2] === 'fail' && m === 'POST') {
    await env.DB.prepare("UPDATE export_jobs SET status = 'failed', error = 'The build did not finish.', token_hash = NULL, updated_at = ? WHERE id = ?").bind(now, job.id).run();
    return json({ ok: true });
  }
  throw new HttpError(404, 'Not found.');
}

// ---------- map tiles (see fixTiles) ----------
async function tile(mt, req, ctx) {
  const [z, x, y] = [Number(mt[1]), Number(mt[2]), Number(mt[3])];
  if (z > 19 || x >= 2 ** z || y >= 2 ** z) return new Response('Not found', { status: 404 });
  const cache = caches.default;
  const key = new Request(new URL(req.url).origin + `/api/tiles/${z}/${x}/${y}.png`);
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, hit);
  const r = await fetch(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, {
    headers: {
      'User-Agent': 'AIStudio/1.0 (classroom app builder; +https://github.com/Morrfish/PassionsPathways)',
      'Referer': 'https://morrfish.github.io/PassionsPathways/ai-studio/',
    },
    cf: { cacheTtl: 604800, cacheEverything: true },
  });
  if (!r.ok) return new Response('Map tile unavailable', { status: r.status === 404 ? 404 : 502 });
  const res = new Response(r.body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800', 'Access-Control-Allow-Origin': '*' } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

// ---------- sign-in ----------
async function upsertUser(env, email, name, joinCode) {
  const now = Date.now();
  const role = teacherEmails(env).includes(email) ? 'teacher' : 'student';
  const existing = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  if (!existing) {
    const settings = await getSettings(env);
    if (role === 'student' && settings.join_code && String(joinCode || '').trim().toUpperCase() !== settings.join_code.toUpperCase()) {
      throw new HttpError(403, joinCode ? 'That class code is not right. Check with your teacher.' : 'Enter your class code to join.', { need_join_code: true });
    }
    await env.DB.prepare('INSERT INTO users (email, name, role, created_at, last_seen) VALUES (?, ?, ?, ?, ?)').bind(email, name, role, now, now).run();
  } else {
    await env.DB.prepare('UPDATE users SET name = ?, role = ?, last_seen = ? WHERE email = ?').bind(name || existing.name, role, now, email).run();
  }
  return { email, name, role, token: await makeToken(env, email) };
}

async function login(req, env) {
  if (!env.GOOGLE_CLIENT_ID) throw new HttpError(500, 'The server is missing GOOGLE_CLIENT_ID. See the setup guide.');
  const b = await body(req);
  const g = await verifyGoogle(env, b.credential);
  if (!domainAllowed(env, g.email)) throw new HttpError(403, 'Sign in with your school Google account.');
  return json(await upsertUser(env, g.email, g.name, b.join_code));
}

// ---------- class code + name + PIN (no Google needed) ----------
function checkPin(pin) {
  const p = String(pin || '');
  if (!/^\d{4,8}$/.test(p)) throw new HttpError(400, 'Your PIN must be 4 to 8 digits.');
  return p;
}

async function join(req, env) {
  const b = await body(req);
  const s = await getSettings(env);
  if (!s.join_code) throw new HttpError(403, "Your teacher hasn't opened the class yet.");
  if (String(b.code || '').trim().toUpperCase() !== s.join_code.toUpperCase()) throw new HttpError(403, 'That class code is not right. Check the board or ask your teacher.');
  const name = cleanName(b.name);
  const pin = checkPin(b.pin);
  const key = studentKey(name);
  const existing = await env.DB.prepare('SELECT email, pin_hash FROM users WHERE email = ?').bind(key).first();
  if (existing && existing.pin_hash) throw new HttpError(409, 'Someone already uses that name. If it\'s you, choose "Sign in". If not, add more of your last name.');
  const salt = randomSalt(), hash = await hashPin(env, salt, pin), now = Date.now();
  const status = s.require_approval ? 'pending' : 'active';
  if (existing) {
    // The teacher reset this student's PIN: they choose a new one here.
    await env.DB.prepare('UPDATE users SET pin_hash = ?, pin_salt = ?, last_seen = ? WHERE email = ?').bind(hash, salt, now, key).run();
  } else {
    await env.DB.prepare('INSERT INTO users (email, name, role, status, pin_hash, pin_salt, created_at, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(key, name, 'student', status, hash, salt, now, now).run();
  }
  await clearFailures(env, key);
  return json({ email: key, name, role: 'student', token: await makeToken(env, key) });
}

async function signin(req, env) {
  const b = await body(req);
  const name = cleanName(b.name);
  const key = studentKey(name);
  await checkLock(env, key);
  const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(key).first();
  if (!u) throw new HttpError(404, 'No one has that name yet. Choose "I\'m new" to make your account.');
  if (!u.pin_hash) throw new HttpError(409, 'Your teacher reset your PIN. Choose "I\'m new" and pick a new one.');
  const pin = String(b.pin || '');
  if (!sameText(await hashPin(env, u.pin_salt, pin), u.pin_hash)) {
    await noteFailure(env, key);
    throw new HttpError(401, 'That PIN is not right. After 5 wrong tries, your name is locked for 15 minutes.');
  }
  await clearFailures(env, key);
  await env.DB.prepare('UPDATE users SET last_seen = ? WHERE email = ?').bind(Date.now(), key).run();
  return json({ email: key, name: u.name, role: u.role, token: await makeToken(env, key) });
}

async function teacherLogin(req, env) {
  if (!env.TEACHER_PASSWORD || env.TEACHER_PASSWORD.length < 8) throw new HttpError(500, 'The teacher password is not set up yet. Add TEACHER_PASSWORD in Cloudflare (see SETUP.md).');
  const b = await body(req);
  await checkLock(env, 'teacher');
  if (!sameText(String(b.password || ''), env.TEACHER_PASSWORD)) {
    await noteFailure(env, 'teacher');
    throw new HttpError(401, 'That password is not right.');
  }
  await clearFailures(env, 'teacher');
  const key = 'teacher', now = Date.now();
  await env.DB.prepare("INSERT INTO users (email, name, role, created_at, last_seen) VALUES (?, ?, 'teacher', ?, ?) ON CONFLICT(email) DO UPDATE SET role = 'teacher', last_seen = excluded.last_seen")
    .bind(key, env.TEACHER_NAME || 'Teacher', now, now).run();
  const s = await getSettings(env);
  if (!s.join_code) await saveSettings(env, { ...s, join_code: makeJoinCode() });
  return json({ email: key, name: env.TEACHER_NAME || 'Teacher', role: 'teacher', token: await makeToken(env, key) });
}

// Local testing only: sign in as anyone without Google. Never set DEV_LOGIN on the real server.
async function devLogin(req, env) {
  if (env.DEV_LOGIN !== 'true') throw new HttpError(404, 'Not found.');
  const b = await body(req);
  const email = String(b.email || '').toLowerCase().trim();
  if (!email.includes('@')) throw new HttpError(400, 'Enter an email.');
  return json(await upsertUser(env, email, b.name || email.split('@')[0], b.join_code));
}

async function auth(req, env) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const data = t ? await readToken(env, t) : null;
  if (!data) throw new HttpError(401, 'Please sign in again.');
  const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(data.email).first();
  if (!u) throw new HttpError(401, 'Please sign in again.');
  return u;
}

// ---------- limits ----------
function limitsFor(user, s) {
  return {
    daily: user.daily_override ?? s.daily_credits,
    weekly: user.weekly_override ?? s.weekly_credits,
  };
}

async function spent(env, email, s) {
  const { day, week } = dayAndWeek(Date.now(), s.timezone);
  const r = await env.DB.prepare(
    // Builds that failed on our side (status 'error') don't count against the student; they still show in the teacher's totals.
    // The part of a build paid from bonus credits doesn't count against the daily and weekly limits.
    "SELECT COALESCE(SUM(CASE WHEN day = ? THEN credits - bonus_credits - covered_credits END), 0) AS today, COALESCE(SUM(credits - bonus_credits - covered_credits), 0) AS week FROM usage WHERE email = ? AND week = ? AND status != 'error'")
    .bind(day, email, week).first();
  return { today: round(r.today), week: round(r.week) };
}

const round = n => Math.round((n || 0) * 100) / 100;

// Bonus credits: approved requests this month, minus what's been spent from them.
async function bonusInfo(env, email, s) {
  const month = dayAndWeek(Date.now(), s.timezone).day.slice(0, 7);
  const g = await env.DB.prepare(
    "SELECT COALESCE(SUM(CASE WHEN status = 'approved' THEN amount END), 0) AS granted, COUNT(CASE WHEN status != 'denied' AND from_teacher = 0 THEN 1 END) AS asked, COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending FROM bonus_requests WHERE email = ? AND month = ?")
    .bind(email, month).first();
  const u = await env.DB.prepare("SELECT COALESCE(SUM(bonus_credits), 0) AS used FROM usage WHERE email = ? AND substr(day, 1, 7) = ? AND status != 'error'").bind(email, month).first();
  const last = await env.DB.prepare('SELECT status, teacher_note, decided_at FROM bonus_requests WHERE email = ? ORDER BY created_at DESC LIMIT 1').bind(email).first();
  return {
    month, amount: s.bonus_amount, granted: round(g.granted), used: round(u.used), left: round(Math.max(0, g.granted - u.used)),
    requests_left: Math.max(0, s.bonus_per_month - g.asked), pending: g.pending > 0, last: last || null,
  };
}

function normalLeft(me, s, sp) {
  const lim = limitsFor(me, s);
  return Math.min(lim.daily - sp.today, lim.weekly - sp.week);
}

async function meInfo(env, me, s) {
  const lim = limitsFor(me, s);
  return {
    user: { email: me.email, name: me.name, role: me.role, status: me.status },
    limits: lim,
    spent: await spent(env, me.email, s),
    bonus: me.role === 'teacher' ? null : await bonusInfo(env, me.email, s),
    mock: useMock(env),
    settings: {
      paused: s.paused, open: withinHours(s), hours: s.hours,
      models: Object.entries(MODELS).filter(([k]) => s.models[k]).map(([k, v]) => ({ id: k, label: v.label })),
      default_model: s.models[s.default_model] ? s.default_model : Object.keys(MODELS).find(k => s.models[k]),
      free_prompt: s.free_prompt, max_prompt_chars: s.max_prompt_chars, require_reflection: s.require_reflection,
      announcement: s.announcement || '',
      maps: s.maps_enabled !== false,
      exports: !!(s.exports_enabled && env.GITHUB_TOKEN),
    },
  };
}

// Throws if this person can't spend credits right now.
async function gate(env, me, s, nick) {
  if (me.role !== 'teacher') {
    if (me.status === 'pending') throw new HttpError(403, 'Your teacher needs to let you in before you can build. You can look around until then.');
    if (s.paused) throw new HttpError(423, 'Your teacher has paused AI Studio for now.');
    if (!withinHours(s)) throw new HttpError(423, `AI Studio is open ${s.hours.start} to ${s.hours.end} on school days.`);
    const lim = limitsFor(me, s);
    const sp = await spent(env, me.email, s);
    if (normalLeft(me, s, sp) <= 0) {
      const b = await bonusInfo(env, me.email, s);
      if (b.left <= 0) {
        const when = sp.today >= lim.daily ? `today's ${lim.daily} credits. They refill tomorrow` : `this week's ${lim.weekly} credits. They refill on Monday`;
        const more = b.pending ? ' Your bonus request is waiting for your teacher.'
          : b.requests_left > 0 ? ` You can ask your teacher for ${b.amount} bonus credits (${b.requests_left} request${b.requests_left === 1 ? '' : 's'} left this month).` : '';
        throw new HttpError(402, `You've used ${when}.${more} Your apps are safe; you can still view, edit and export them.`, { can_request_bonus: !b.pending && b.requests_left > 0 });
      }
    }
    if (s.class_daily_credits > 0) {
      const { day } = dayAndWeek(Date.now(), s.timezone);
      const all = await env.DB.prepare('SELECT COALESCE(SUM(credits), 0) AS c FROM usage WHERE day = ?').bind(day).first();
      if (all.c >= s.class_daily_credits) throw new HttpError(402, 'The class has used all of today\'s AI credits. They refill tomorrow.');
    }
  }
  if (nick && (!MODELS[nick] || (!s.models[nick] && me.role !== 'teacher'))) throw new HttpError(400, 'That model is not turned on for your class.');
  const busy = await env.DB.prepare("SELECT id FROM usage WHERE email = ? AND status = 'running' AND created_at > ?").bind(me.email, Date.now() - 180_000).first();
  if (busy) throw new HttpError(409, 'Claude is still working on your last request. Wait for it to finish.');
}

async function anonId(email) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ai-studio:' + email));
  return 'u_' + [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function ownProject(env, me, pid) {
  const proj = await env.DB.prepare('SELECT * FROM projects WHERE id = ? AND deleted = 0').bind(pid).first();
  if (!proj || proj.email !== me.email) throw new HttpError(404, 'That project was not found.');
  return proj;
}

async function startUsage(env, me, s, kind, model, prompt, projectId, extra = {}) {
  const uid = id('u'), now = Date.now();
  const { day, week } = dayAndWeek(now, s.timezone);
  await env.DB.prepare('INSERT INTO usage (id, email, kind, project_id, model, prompt, status, day, week, created_at, alive_at, cont_of, base_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(uid, me.email, kind, projectId || null, model, String(prompt).slice(0, 4000), 'running', day, week, now, now, extra.cont_of || null, extra.base_id || null).run();
  return uid;
}

async function finishUsage(env, uid, status, result, versionId) {
  // Whatever this costs beyond the student's normal daily/weekly room is paid from their bonus credits.
  let fromBonus = 0;
  const credits = result.credits || 0;
  const covered = status === 'error' ? 0 : round(Math.min(credits, result.covered || 0));
  if (status !== 'error' && credits > 0) {
    const row = await env.DB.prepare('SELECT u.email, u.role, u.daily_override, u.weekly_override FROM usage g JOIN users u ON u.email = g.email WHERE g.id = ?').bind(uid).first();
    if (row && row.role !== 'teacher') {
      const s = await getSettings(env);
      const room = Math.max(0, normalLeft(row, s, await spent(env, row.email, s)));
      const b = await bonusInfo(env, row.email, s);
      fromBonus = round(Math.min(Math.max(0, credits - covered - room), b.left));
    }
  }
  await env.DB.prepare('UPDATE usage SET status = ?, model = ?, input_tokens = ?, output_tokens = ?, credits = ?, bonus_credits = ?, covered_credits = ?, version_id = ? WHERE id = ?')
    .bind(status, result.model, result.usage.input_tokens || 0, result.usage.output_tokens || 0, credits, fromBonus, covered, versionId || null, uid).run();
}

// Reference pictures from the student: up to 4, already shrunk by the browser.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
function cleanImages(list) {
  if (!Array.isArray(list) || !list.length) return [];
  if (list.length > 4) throw new HttpError(400, 'Attach up to 4 pictures.');
  return list.map(im => {
    const media_type = String(im && im.media_type || '');
    const data = String(im && im.data || '');
    if (!IMAGE_TYPES.includes(media_type)) throw new HttpError(400, 'Pictures must be JPG, PNG, WebP or GIF.');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data) || data.length > 2_800_000) throw new HttpError(400, 'One of the pictures is too large. Try a smaller one.');
    return { media_type, data, use: !!(im && im.use) };
  });
}

// A running build sends a heartbeat (alive_at) every 30 seconds. One silent for 2 minutes was cut off
// (page closed, or the server stopped it). Older rows without a heartbeat get 25 minutes.
async function sweepStale(env) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("UPDATE usage SET status = 'stopped' WHERE status = 'running' AND ((alive_at IS NULL AND created_at < ?) OR alive_at < ?)")
      .bind(now - 25 * 60_000, now - 2 * 60_000),
    env.DB.prepare('DELETE FROM partials WHERE created_at < ?').bind(now - 30 * 86400_000),
  ]);
}

// ---------- Continue a build that was cut off ----------
// The text saved so far for a build, following the chain of builds it continues.
async function partialText(env, uid, depth = 0) {
  const row = await env.DB.prepare('SELECT cont_of FROM usage WHERE id = ?').bind(uid).first();
  const own = (await env.DB.prepare('SELECT text FROM partials WHERE usage_id = ? ORDER BY n').bind(uid).all()).results.map(r => r.text).join('');
  if (!row || !row.cont_of || depth > 8) return own;
  const prior = await partialText(env, row.cont_of, depth + 1);
  return own ? joinContinued(prior, own) : prior;
}
async function chainIds(env, uid) {
  const ids = [];
  for (let u = uid; u && ids.length < 10; ) {
    ids.push(u);
    const r = await env.DB.prepare('SELECT cont_of FROM usage WHERE id = ?').bind(u).first();
    u = r && r.cont_of;
  }
  return ids;
}
// A build that can be continued: stopped or failed (or still marked running but silent for 70 seconds),
// with text saved. Returns the row and its text, or throws.
async function continuable(env, usageId) {
  await sweepStale(env);
  const row = await env.DB.prepare('SELECT * FROM usage WHERE id = ?').bind(usageId).first();
  if (!row || row.kind !== 'build') throw new HttpError(404, 'That build was not found.');
  const silent = row.status === 'running' && (row.alive_at || row.created_at) < Date.now() - 70_000;
  if (!['stopped', 'error'].includes(row.status) && !silent) throw new HttpError(400, row.status === 'running' ? 'That build is still going. Give it a minute.' : 'Only a build that was cut off can be continued.');
  const prior = await partialText(env, row.id);
  if (prior.length < 200) throw new HttpError(400, 'Nothing was saved from that build, so it has to be run again from the start.');
  if (silent) await env.DB.prepare("UPDATE usage SET status = 'stopped' WHERE id = ?").bind(row.id).run();
  return { row, prior };
}
async function continueBuild(usageId, env, ctx, s, me) {
  const { row, prior } = await continuable(env, usageId);
  const student = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(row.email).first();
  if (me && me.email !== row.email) throw new HttpError(404, 'That build was not found.');
  const proj = row.project_id && await env.DB.prepare('SELECT * FROM projects WHERE id = ? AND deleted = 0').bind(row.project_id).first();
  if (!student || !proj) throw new HttpError(404, "That app was not found (it may have been deleted).");
  const nick = Object.keys(MODELS).find(k => MODELS[k].id === row.model) || 'haiku';
  return generate(null, env, ctx, student, s, {
    rerun: !me, // the teacher's Continue is charged to the teacher
    cont: { from: row.id, prior, base_id: row.base_id },
    body: { project_id: proj.id, prompt: row.prompt, model: nick, images: [] },
  });
}

// A failed build that used (nearly) the whole writing allowance, and the allowance is no bigger now.
export function tooBigNow(row, s) {
  return row.status === 'error' && row.output_tokens >= 0.97 * Math.min(Number(s.max_output_tokens) || 32000, 128000);
}

// Teacher's "Run again" for a build that stopped: same prompt, same model, on the student's app, paid by the teacher.
// Teacher builds an app for a student (for example, one who missed a prompt): a new app in the
// student's account, same as if they had built it, but charged to the teacher.
async function buildFor(req, env, ctx, s) {
  const b = await body(req);
  const student = await env.DB.prepare("SELECT * FROM users WHERE email = ? AND role = 'student'").bind(String(b.email || '')).first();
  if (!student) throw new HttpError(404, 'Pick a student.');
  const prompt = String(b.prompt || '').trim();
  if (prompt.length < 5) throw new HttpError(400, 'Type the prompt to build.');
  const nick = MODELS[b.model] ? b.model : 'haiku';
  const pid = id('p'), now = Date.now();
  const title = String(b.title || '').trim().slice(0, 80) || FREE_TITLE;
  await env.DB.prepare('INSERT INTO projects (id, email, title, template_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(pid, student.email, title, 'free', now, now).run();
  return generate(null, env, ctx, student, s, { rerun: true, body: { project_id: pid, prompt, model: nick, images: [] } });
}
const FREE_TITLE = 'Start from my own idea'; // the free template's name, so the app takes Claude's name for it

async function rerun(usageId, env, ctx, s) {
  await sweepStale(env);
  const row = await env.DB.prepare('SELECT * FROM usage WHERE id = ?').bind(usageId).first();
  if (!row || row.kind !== 'build' || !['stopped', 'error'].includes(row.status)) throw new HttpError(400, 'Only builds that stopped or failed can be run again.');
  if (tooBigNow(row, s)) throw new HttpError(400, 'This build ran out of room at the current Longest answer limit, so it would fail the same way. Raise the limit in Limits and settings, or have the student ask for a smaller version.');
  const student = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(row.email).first();
  const proj = row.project_id && await env.DB.prepare('SELECT * FROM projects WHERE id = ? AND deleted = 0').bind(row.project_id).first();
  if (!student || !proj) throw new HttpError(404, "That student's app was not found (it may have been deleted).");
  const nick = Object.keys(MODELS).find(k => MODELS[k].id === row.model) || 'haiku';
  // Bring back the pictures from the first try, as guides.
  const images = [];
  for (let i = 0; i < (row.images || 0); i++) {
    const { value, metadata } = await env.EXPORTS.getWithMetadata(`img:${row.id}:${i}`, 'arrayBuffer');
    if (!value) continue;
    let bin = '';
    const bytes = new Uint8Array(value);
    for (let j = 0; j < bytes.length; j += 0x8000) bin += String.fromCharCode(...bytes.subarray(j, j + 0x8000));
    images.push({ media_type: (metadata && metadata.type) || 'image/jpeg', data: btoa(bin), use: false });
  }
  await env.DB.prepare("UPDATE usage SET status = 'rerun' WHERE id = ?").bind(row.id).run();
  return generate(null, env, ctx, student, s, { rerun: true, body: { project_id: proj.id, prompt: row.prompt, model: nick, images } });
}

// ---------- build an app (streamed as server-sent events) ----------
// opts (teacher "Run again"): { body, rerun: true } runs as the student, skips their limits, and the teacher pays.
async function generate(req, env, ctx, me, s, opts = {}) {
  const b = opts.body || await body(req);
  const nick = b.model || s.default_model;
  const proj = await ownProject(env, me, b.project_id);
  if (!opts.rerun) await gate(env, me, s, nick);
  const cont = opts.cont || null;

  let base = null;
  if (cont) {
    // Finishing a cut-off build: always a whole file, from the version it started from (if any).
    base = cont.base_id ? await env.DB.prepare('SELECT id, html FROM versions WHERE id = ?').bind(cont.base_id).first() : null;
  } else if (b.base_version_id) {
    base = await env.DB.prepare('SELECT id, html FROM versions WHERE id = ? AND project_id = ?').bind(b.base_version_id, proj.id).first();
  } else {
    base = await env.DB.prepare('SELECT id, html FROM versions WHERE project_id = ? ORDER BY created_at DESC LIMIT 1').bind(proj.id).first();
  }
  const ask = String(b.prompt || '').trim();
  const images = cleanImages(b.images);
  const cap = me.role === 'teacher' || opts.rerun || cont ? 6000 : s.max_prompt_chars;
  if (ask.length > cap) throw new HttpError(400, `Keep your request under ${cap} characters.`);

  let prompt;
  if (cont) {
    prompt = ask; // the original request, already checked when it first ran
  } else if (!base && b.template_id && b.template_id !== 'free') {
    prompt = renderTemplate(b.template_id, b.fields);
    if (!prompt) throw new HttpError(400, 'That template does not exist.');
    if (ask) prompt += `\nAlso: ${ask}`;
  } else {
    if (!base && !s.free_prompt && me.role !== 'teacher' && !opts.rerun) throw new HttpError(403, 'Start from a template, then ask for changes.');
    if (ask.length < 5) throw new HttpError(400, 'Describe what you want Claude to build or change.');
    prompt = ask;
  }
  if (base && base.html.length > MAX_HTML && !cont) throw new HttpError(400, 'This app has gotten too large to change with AI. Start a new project.');
  // Pictures the student wants inside the app are saved with it as photo1, photo2, ...
  const existing = (await env.DB.prepare('SELECT name FROM assets WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results.map(r => r.name);
  const adding = images.filter(im => im.use);
  if (existing.length + adding.length > MAX_ASSETS) throw new HttpError(400, `An app can hold up to ${MAX_ASSETS} of your own pictures. This one has ${existing.length}.`);
  let next = existing.reduce((n, a) => Math.max(n, Number(a.replace('photo', '')) || 0), 0);
  for (const im of adding) {
    im.asset = 'photo' + (++next);
    await env.DB.prepare('INSERT INTO assets (id, project_id, email, name, media_type, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id('a'), proj.id, me.email, im.asset, im.media_type, im.data, Date.now()).run();
  }
  const assetNames = [...existing, ...adding.map(im => im.asset)];
  const net = await netFor(env, s, proj.id); // maps and the websites approved for this app

  const modelId = MODELS[nick].id;
  const uid = await startUsage(env, me, s, 'build', modelId, prompt, proj.id, cont ? { cont_of: cont.from, base_id: cont.base_id } : {});
  if (cont) await env.DB.prepare("UPDATE usage SET status = 'continued' WHERE id = ?").bind(cont.from).run();
  if (images.length) {
    // Keep the pictures so the teacher can see them (90 days).
    await Promise.all(images.map((im, i) => env.EXPORTS.put(`img:${uid}:${i}`, Uint8Array.from(atob(im.data), c => c.charCodeAt(0)),
      { expirationTtl: 90 * 86400, metadata: { type: im.media_type } })));
    await env.DB.prepare('UPDATE usage SET images = ? WHERE id = ?').bind(images.length, uid).run();
  }
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  let open = true;
  const write = (event, data) => {
    if (!open) return;
    writer.write(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)).catch(() => { open = false; });
  };
  // Streamed text is sent in batches (about every 250 ms) instead of word by word, which uses much less computing time.
  let pending = '', timer = null;
  const flush = () => { if (timer) { clearTimeout(timer); timer = null; } if (pending) { write('text', { t: pending }); pending = ''; } };
  const send = (event, data) => {
    if (event === 'text') {
      pending += data.t;
      if (pending.length > 4000) flush(); else if (!timer) timer = setTimeout(flush, 250);
      return;
    }
    flush();
    write(event, data);
  };

  // Whole-file answers are saved in pieces while they stream, so if the build gets cut off
  // (out of room, or the server stops it), Continue can finish it from there.
  let usageId = uid, mode = cont ? 'continue' : base ? 'edit' : 'full';
  let written = '', saved = 0, piece = 0, chain = Promise.resolve();
  const savePart = force => {
    if (mode === 'edit') return;
    const t = written.slice(saved);
    if (!t || (!force && t.length < 8000)) return;
    saved = written.length;
    const u = usageId, n = piece++, now = Date.now();
    chain = chain.then(() => env.DB.batch([
      env.DB.prepare('INSERT INTO partials (usage_id, n, text, created_at) VALUES (?, ?, ?, ?)').bind(u, n, t, now),
      env.DB.prepare('UPDATE usage SET alive_at = ? WHERE id = ?').bind(now, u),
    ])).catch(e => console.error('partial', e));
  };
  const beat = setInterval(() => {
    write('ping', {});
    env.DB.prepare('UPDATE usage SET alive_at = ? WHERE id = ?').bind(Date.now(), usageId).run().catch(() => {});
  }, 30_000);

  const run = async () => {
    let result = { model: modelId, usage: {}, credits: 0 };
    try {
      send('start', { model: nick, prompt, mock: useMock(env), project_id: proj.id, continuing: !!cont });
      // So the student sees the whole app being written, show what was already there.
      if (cont) send('text', { t: cont.prior });
      // Changes are asked for as small edits (cheaper). If the edits don't fit the code,
      // try once more as a full rewrite; the failed try isn't counted against the student.
      let html = '', note = '';
      for (let attempt = 1; attempt <= 2; attempt++) {
        written = ''; saved = 0; piece = 0;
        const userText = cont ? continueMessage(prompt, cont.prior, assetNames, base && base.html)
          : buildUserMessage(prompt, base && base.html, images, assetNames);
        result = await streamBuild(env, nick, buildSystem(s, mode, net), userText,
          Math.min(Number(s.max_output_tokens) || 32000, 128000), await anonId(me.email),
          text => { written += text; savePart(false); send('text', { t: text }); }, () => send('thinking', {}), images);
        result.credits = creditsFor(result.model === 'mock' ? modelId : result.model, result.usage);
        // Reading the reference pictures is on the teacher, not the student.
        result.covered = opts.rerun ? result.credits
          : Math.min(result.credits, imageCredits(result.model === 'mock' ? modelId : result.model, images));
        if (result.stop_reason === 'refusal') {
          await finishUsage(env, usageId, 'refused', result);
          send('fail', { error: 'Claude declined this request. Try describing a school-friendly version of your idea.', credits: result.credits });
          return;
        }
        if (mode === 'edit') {
          const ed = applyEdits(base.html, result.text);
          if (ed.ok) { html = ed.html; note = ed.note; break; }
        }
        ({ note, html } = splitReply(cont ? joinContinued(cont.prior, result.text) : result.text));
        // A whole-file answer that ran out of room is cut off mid-code: never save it.
        if (html && result.stop_reason === 'max_tokens' && !/<\/html>\s*$/i.test(html)) html = '';
        if (html || mode !== 'edit' || attempt === 2) break;
        // The edits didn't fit: record this try as an error (not charged to the student) and rewrite in full.
        await finishUsage(env, usageId, 'error', result);
        usageId = await startUsage(env, me, s, 'build', modelId, prompt, proj.id, { base_id: base && base.id });
        mode = 'full';
        send('retry', { message: "Claude's changes didn't fit your code, so it's rewriting the whole app instead." });
      }
      if (!html) {
        const tooBig = result.stop_reason === 'max_tokens';
        if (tooBig) { savePart(true); await chain; }
        await finishUsage(env, usageId, 'error', result);
        const canGo = tooBig && mode !== 'edit' && (cont ? cont.prior.length : 0) + written.length >= 200;
        send('fail', {
          error: canGo
            ? "Claude ran out of room before the app was finished. Everything it wrote is saved: press Continue to finish it. (These credits weren't counted against you.)"
            : tooBig
            ? "That app was too big to finish in one build. Ask for a smaller first version (one screen, a few features), then add more with changes. These credits weren't counted against you."
            : "Claude didn't send back an app this time. Try again, or describe it a different way. These credits weren't counted against you.",
          credits: 0, can_continue: canGo, usage_id: usageId,
        });
        return;
      }
      const vid = id('v'), now = Date.now();
      // A new app still named after its template takes the name Claude gave it (its <title>).
      let title = proj.title;
      const tpl = findTemplate(proj.template_id);
      const named = (html.match(/<title[^>]*>([^<]{2,80})<\/title>/i) || [])[1];
      if (!base && named && tpl && proj.title === tpl.name) title = named.replace(/\s+/g, ' ').trim().slice(0, 80);
      await env.DB.batch([
        env.DB.prepare('INSERT INTO versions (id, project_id, email, kind, prompt, note, html, model, credits, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(vid, proj.id, me.email, 'ai', prompt, note, html, result.model, round(result.credits - (result.covered || 0)), now),
        env.DB.prepare('UPDATE projects SET updated_at = ?, title = ? WHERE id = ?').bind(now, title, proj.id),
      ]);
      await finishUsage(env, usageId, 'done', result, vid);
      await chain;
      const done = await chainIds(env, usageId);
      await env.DB.prepare(`DELETE FROM partials WHERE usage_id IN (${done.map(() => '?').join(',')})`).bind(...done).run();
      send('done', {
        version: { id: vid, kind: 'ai', prompt, note, model: result.model, credits: round(result.credits - (result.covered || 0)), created_at: now },
        html, truncated: result.stop_reason === 'max_tokens', spent: await spent(env, me.email, s), project_title: title,
      });
    } catch (e) {
      console.error(e);
      savePart(true); await chain;
      await finishUsage(env, usageId, 'error', result).catch(() => {});
      const canGo = mode !== 'edit' && (cont ? cont.prior.length : 0) + written.length >= 200;
      const msg = e && e.status === 429 ? 'Lots of people are building right now. Wait a minute and try again.'
        : e && e.status === 529 ? 'Claude is busy right now. Try again in a minute.'
        : 'Something went wrong while building. Try again.';
      send('fail', { error: canGo ? msg.replace('Try again', 'Press Continue to pick up where it stopped, or try again') : msg, can_continue: canGo, usage_id: usageId });
    } finally {
      clearInterval(beat);
      flush();
      open = false;
      writer.close().catch(() => {});
    }
  };
  ctx.waitUntil(run()); // keeps going (and records the cost) even if the student closes the tab
  return new Response(readable, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } });
}

async function quick(env, me, s, kind, system, userText, logPrompt, projectId) {
  await gate(env, me, s, null);
  const uid = await startUsage(env, me, s, kind, MODELS.haiku.id, logPrompt, projectId);
  let result = { model: MODELS.haiku.id, usage: {}, credits: 0 };
  try {
    result = await quickAsk(env, system, userText, 1500, await anonId(me.email));
    result.credits = creditsFor(result.model, result.usage);
    await finishUsage(env, uid, result.stop_reason === 'refusal' ? 'refused' : 'done', result);
  } catch (e) {
    await finishUsage(env, uid, 'error', result);
    throw new HttpError(502, 'Claude could not answer right now. Try again in a minute.');
  }
  if (result.stop_reason === 'refusal') throw new HttpError(400, 'Claude declined this request.');
  return json({ text: result.text, credits: result.credits, spent: await spent(env, me.email, s) });
}

async function coach(req, env, me, s) {
  const b = await body(req);
  const prompt = String(b.prompt || '').trim().slice(0, 2000);
  if (prompt.length < 5) throw new HttpError(400, 'Write a prompt first, then ask for feedback.');
  return quick(env, me, s, 'coach', COACH_SYSTEM, `Student's prompt:\n${prompt}`, prompt, null);
}

async function explain(req, env, me, s) {
  const b = await body(req);
  const v = await env.DB.prepare('SELECT html, project_id FROM versions WHERE id = ? AND email = ?').bind(b.version_id, me.email).first();
  if (!v) throw new HttpError(404, 'That version was not found.');
  return quick(env, me, s, 'explain', EXPLAIN_SYSTEM, `Explain this app's code:\n\`\`\`html\n${v.html.slice(0, 60000)}\n\`\`\``, 'Explain my code', v.project_id);
}

// ---------- teacher ----------
async function admin(p, m, req, url, env, s, ctx) {
  let mt;
  const { day, week } = dayAndWeek(Date.now(), s.timezone);

  if ((mt = p.match(/^\/api\/admin\/rerun\/([\w-]+)$/)) && m === 'POST') return rerun(mt[1], env, ctx, s);
  if ((mt = p.match(/^\/api\/admin\/continue\/([\w-]+)$/)) && m === 'POST') return continueBuild(mt[1], env, ctx, s, null);
  if (p === '/api/admin/build-for' && m === 'POST') return buildFor(req, env, ctx, s);
  if (p === '/api/admin/overview' && m === 'GET') {
    const totals = await env.DB.prepare(
      `SELECT COALESCE(SUM(CASE WHEN day = ? THEN credits END),0) AS today,
              COALESCE(SUM(CASE WHEN week = ? THEN credits END),0) AS week,
              COALESCE(SUM(CASE WHEN created_at > ? THEN credits END),0) AS month,
              COUNT(CASE WHEN day = ? AND kind = 'build' THEN 1 END) AS builds_today
       FROM usage`).bind(day, week, Date.now() - 30 * 86400_000, day).first();
    const students = (await env.DB.prepare(
      `SELECT u.email, u.name, u.role, u.status, u.daily_override, u.weekly_override, u.last_seen,
        COALESCE(SUM(CASE WHEN g.day = ? THEN g.credits END),0) AS today,
        COALESCE(SUM(CASE WHEN g.week = ? THEN g.credits END),0) AS week,
        COALESCE(SUM(g.credits),0) AS total,
        COUNT(CASE WHEN g.kind = 'build' THEN 1 END) AS builds,
        (SELECT COUNT(*) FROM projects p WHERE p.email = u.email AND p.deleted = 0) AS projects
       FROM users u LEFT JOIN usage g ON g.email = u.email
       GROUP BY u.email ORDER BY u.role DESC, u.name`).bind(day, week).all()).results;
    const days = (await env.DB.prepare(
      'SELECT day, SUM(credits) AS credits, COUNT(CASE WHEN kind = \'build\' THEN 1 END) AS builds FROM usage WHERE created_at > ? GROUP BY day ORDER BY day')
      .bind(Date.now() - 14 * 86400_000).all()).results;
    const pending = await env.DB.prepare("SELECT COUNT(*) AS n FROM requests WHERE status = 'pending'").first();
    const bonusPending = await env.DB.prepare("SELECT COUNT(*) AS n FROM bonus_requests WHERE status = 'pending'").first();
    const connPending = await env.DB.prepare("SELECT COUNT(*) AS n FROM connections WHERE status = 'pending'").first();
    return json({ totals, students, days, pending: pending.n, bonus_pending: bonusPending.n, conn_pending: connPending.n, settings: s, mock: useMock(env) });
  }

  if (p === '/api/admin/settings') {
    if (m === 'GET') return json({ settings: s, defaults: DEFAULT_SETTINGS, models: MODELS });
    if (m === 'PUT') {
      const b = await body(req);
      const next = cleanSettings({ ...s, ...b });
      await saveSettings(env, next);
      return json({ settings: next });
    }
  }

  if (p === '/api/admin/connections' && m === 'GET') {
    const status = url.searchParams.get('status') || 'pending';
    const rows = (await env.DB.prepare(
      `SELECT c.*, u.name, p.title FROM connections c LEFT JOIN users u ON u.email = c.email LEFT JOIN projects p ON p.id = c.project_id
       WHERE (? = 'all' OR c.status = ?) ORDER BY c.created_at DESC LIMIT 200`).bind(status, status).all()).results;
    return json({ connections: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/connections\/([\w-]+)$/)) && m === 'POST') {
    const b = await body(req);
    if (!['approved', 'denied'].includes(b.status)) throw new HttpError(400, 'Choose approve or deny.');
    const c = await env.DB.prepare('SELECT c.*, p.title FROM connections c LEFT JOIN projects p ON p.id = c.project_id WHERE c.id = ?').bind(mt[1]).first();
    if (!c) throw new HttpError(404, 'That request was not found.');
    const note = String(b.note || '').trim().slice(0, 500);
    const text = b.status === 'approved'
      ? `Your app "${c.title}" can now connect to ${c.host}. Ask Claude to use it in your next change.${note ? ' ' + note : ''}`
      : `Your request for "${c.title}" to connect to ${c.host} wasn't approved.${note ? ' ' + note : ''}`;
    await env.DB.batch([
      env.DB.prepare('UPDATE connections SET status = ?, teacher_note = ?, decided_at = ? WHERE id = ?').bind(b.status, note, Date.now(), c.id),
      env.DB.prepare('INSERT INTO messages (id, email, text, created_at) VALUES (?, ?, ?, ?)').bind(id('m'), c.email, text, Date.now()),
    ]);
    return json({ ok: true });
  }
  // The teacher gives a student credits directly (and tells them with a message).
  if (p === '/api/admin/give-credits' && m === 'POST') {
    const b = await body(req);
    const u = await env.DB.prepare("SELECT email, name FROM users WHERE email = ? AND role = 'student'").bind(String(b.email || '')).first();
    if (!u) throw new HttpError(404, 'That student was not found.');
    const amount = Math.round(Number(b.amount) * 10) / 10;
    if (!(amount > 0 && amount <= 1000)) throw new HttpError(400, 'Give between 1 and 1,000 credits.');
    const note = String(b.note || '').trim().slice(0, 300);
    const month = dayAndWeek(Date.now(), s.timezone).day.slice(0, 7);
    const now = Date.now();
    const text = `${env.TEACHER_NAME || 'Your teacher'} gave you ${amount} bonus credits.${note ? ' ' + note : ''} They're used after your daily credits run out and last until the end of the month.`;
    await env.DB.batch([
      env.DB.prepare("INSERT INTO bonus_requests (id, email, amount, reason, status, month, teacher_note, from_teacher, created_at, decided_at) VALUES (?, ?, ?, ?, 'approved', ?, ?, 1, ?, ?)")
        .bind(id('b'), u.email, amount, 'Given by the teacher', month, note, now, now),
      env.DB.prepare('INSERT INTO messages (id, email, text, created_at) VALUES (?, ?, ?, ?)').bind(id('m'), u.email, text, now),
    ]);
    return json({ ok: true, bonus: await bonusInfo(env, u.email, s) });
  }
  if (p === '/api/admin/bonus' && m === 'GET') {
    const status = url.searchParams.get('status') || 'pending';
    const rows = (await env.DB.prepare(
      `SELECT b.*, u.name FROM bonus_requests b LEFT JOIN users u ON u.email = b.email
       WHERE (? = 'all' OR b.status = ?) ORDER BY b.created_at DESC LIMIT 200`).bind(status, status).all()).results;
    for (const r of rows) {
      const u = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(r.email).first();
      r.spent = await spent(env, r.email, s);
      r.limits = u ? limitsFor(u, s) : null;
      r.bonus = await bonusInfo(env, r.email, s);
    }
    return json({ requests: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/bonus\/([\w-]+)$/)) && m === 'POST') {
    const b = await body(req);
    if (!['approved', 'denied'].includes(b.status)) throw new HttpError(400, 'Choose approve or deny.');
    await env.DB.prepare('UPDATE bonus_requests SET status = ?, teacher_note = ?, decided_at = ? WHERE id = ?')
      .bind(b.status, String(b.note || '').slice(0, 500), Date.now(), mt[1]).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/requests' && m === 'GET') {
    const status = url.searchParams.get('status') || 'pending';
    const rows = (await env.DB.prepare(
      `SELECT r.*, p.title, u.name FROM requests r JOIN projects p ON p.id = r.project_id LEFT JOIN users u ON u.email = r.email
       WHERE (? = 'all' OR r.status = ?) ORDER BY r.created_at DESC LIMIT 200`).bind(status, status).all()).results;
    return json({ requests: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/requests\/([\w-]+)$/)) && m === 'POST') {
    const b = await body(req);
    if (!['approved', 'denied', 'pending'].includes(b.status)) throw new HttpError(400, 'Choose approve or deny.');
    await env.DB.prepare('UPDATE requests SET status = ?, teacher_note = ?, decided_at = ? WHERE id = ?')
      .bind(b.status, String(b.note || '').slice(0, 1000), Date.now(), mt[1]).run();
    return json({ ok: true });
  }

  if (p === '/api/admin/activity' && m === 'GET') {
    await sweepStale(env);
    const email = url.searchParams.get('email') || '';
    const rows = (await env.DB.prepare(
      `SELECT g.id, g.email, u.name, g.kind, g.model, g.prompt, g.status, g.credits, g.input_tokens, g.output_tokens, g.created_at, g.images,
              g.project_id, g.version_id, p.title
       FROM usage g LEFT JOIN users u ON u.email = g.email LEFT JOIN projects p ON p.id = g.project_id
       WHERE (? = '' OR g.email = ?) ORDER BY g.created_at DESC LIMIT 300`).bind(email, email).all()).results;
    const parts = new Map((await env.DB.prepare('SELECT usage_id, SUM(length(text)) AS chars FROM partials GROUP BY usage_id').all()).results.map(r => [r.usage_id, r.chars]));
    for (const r of rows) {
      r.too_big = r.kind === 'build' && tooBigNow(r, s);
      r.saved_chars = ['stopped', 'error'].includes(r.status) ? parts.get(r.id) || 0 : 0;
      if (r.saved_chars) r.too_big = false; // it can be continued instead
    }
    return json({ activity: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/usage\/([\w-]+)\/images\/([0-3])$/)) && m === 'GET') {
    const { value, metadata } = await env.EXPORTS.getWithMetadata(`img:${mt[1]}:${mt[2]}`, 'stream');
    if (!value) throw new HttpError(404, 'That picture has expired or was not found.');
    return new Response(value, { headers: { 'Content-Type': (metadata && metadata.type) || 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } });
  }
  if ((mt = p.match(/^\/api\/admin\/versions\/([\w-]+)$/)) && m === 'GET') {
    const v = await env.DB.prepare('SELECT v.*, p.title, u.name FROM versions v JOIN projects p ON p.id = v.project_id LEFT JOIN users u ON u.email = v.email WHERE v.id = ?').bind(mt[1]).first();
    if (!v) throw new HttpError(404, 'That version was not found.');
    v.html = await inlineAssets(env, v.project_id, v.html);
    v.net = await netFor(env, s, v.project_id);
    return json({ version: v });
  }
  // Every student app with its latest version, for the teacher's Student apps tab.
  if (p === '/api/admin/apps' && m === 'GET') {
    const rows = (await env.DB.prepare(
      `SELECT p.id, p.title, p.template_id, p.email, u.name, p.created_at, p.updated_at, p.deleted,
        (SELECT COUNT(*) FROM versions v WHERE v.project_id = p.id) AS versions,
        (SELECT v.id FROM versions v WHERE v.project_id = p.id ORDER BY v.created_at DESC LIMIT 1) AS latest_id,
        (SELECT COUNT(*) FROM requests r WHERE r.project_id = p.id AND r.status = 'approved') AS approved
       FROM projects p LEFT JOIN users u ON u.email = p.email
       ORDER BY p.updated_at DESC LIMIT 2000`).all()).results;
    return json({ apps: rows });
  }
  if ((mt = p.match(/^\/api\/admin\/projects\/([\w-]+)$/)) && m === 'GET') {
    const proj = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(mt[1]).first();
    if (!proj) throw new HttpError(404, 'That project was not found.');
    const versions = (await env.DB.prepare('SELECT id, kind, prompt, note, model, credits, created_at FROM versions WHERE project_id = ? ORDER BY created_at').bind(proj.id).all()).results;
    return json({ project: proj, versions });
  }
  if (p === '/api/admin/students' && m === 'POST') {
    const b = await body(req);
    const email = String(b.email || '').toLowerCase();
    const u = await env.DB.prepare('SELECT email FROM users WHERE email = ?').bind(email).first();
    if (!u) throw new HttpError(404, 'That student was not found.');
    const num = v => (v === null || v === '' || v === undefined) ? null : Math.max(0, Number(v) || 0);
    if ('status' in b) await env.DB.prepare('UPDATE users SET status = ? WHERE email = ?').bind(b.status === 'blocked' ? 'blocked' : 'active', email).run();
    if (b.reset_pin) {
      await env.DB.prepare('UPDATE users SET pin_hash = NULL, pin_salt = NULL WHERE email = ?').bind(email).run();
      await clearFailures(env, email);
    }
    if ('daily_override' in b) await env.DB.prepare('UPDATE users SET daily_override = ? WHERE email = ?').bind(num(b.daily_override), email).run();
    if ('weekly_override' in b) await env.DB.prepare('UPDATE users SET weekly_override = ? WHERE email = ?').bind(num(b.weekly_override), email).run();
    return json({ ok: true });
  }
  if (p === '/api/admin/export.csv' && m === 'GET') {
    const rows = (await env.DB.prepare(
      `SELECT g.created_at, g.email, u.name, g.kind, g.model, g.status, g.input_tokens, g.output_tokens, g.credits, p.title, g.prompt
       FROM usage g LEFT JOIN users u ON u.email = g.email LEFT JOIN projects p ON p.id = g.project_id ORDER BY g.created_at`).all()).results;
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = ['time,email,name,kind,model,status,input_tokens,output_tokens,credits,dollars,project,prompt'];
    for (const r of rows) lines.push([new Date(r.created_at).toISOString(), r.email, r.name, r.kind, r.model, r.status, r.input_tokens, r.output_tokens, r.credits, (r.credits / 100).toFixed(4), r.title, r.prompt].map(esc).join(','));
    return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="ai-studio-usage.csv"' } });
  }
  throw new HttpError(404, 'Not found.');
}

function cleanSettings(x) {
  const n = (v, lo, hi, d) => { const k = Number(v); return Number.isFinite(k) ? Math.min(hi, Math.max(lo, k)) : d; };
  const t = v => /^\d{2}:\d{2}$/.test(v) ? v : null;
  const D = DEFAULT_SETTINGS;
  return {
    paused: !!x.paused,
    daily_credits: n(x.daily_credits, 0, 10000, D.daily_credits),
    weekly_credits: n(x.weekly_credits, 0, 50000, D.weekly_credits),
    models: { haiku: !!x.models?.haiku, sonnet: !!x.models?.sonnet, opus: !!x.models?.opus },
    default_model: MODELS[x.default_model] ? x.default_model : 'haiku',
    max_output_tokens: n(x.max_output_tokens, 2000, 128000, D.max_output_tokens),
    free_prompt: !!x.free_prompt,
    max_prompt_chars: n(x.max_prompt_chars, 100, 6000, D.max_prompt_chars),
    require_reflection: !!x.require_reflection,
    hours: {
      enabled: !!x.hours?.enabled,
      start: t(x.hours?.start) || D.hours.start,
      end: t(x.hours?.end) || D.hours.end,
      days: Array.isArray(x.hours?.days) ? x.hours.days.map(Number).filter(d => d >= 0 && d <= 6) : D.hours.days,
    },
    timezone: (() => { try { new Intl.DateTimeFormat('en', { timeZone: x.timezone }); return x.timezone; } catch { return D.timezone; } })(),
    join_code: String(x.join_code || '').trim().toUpperCase().slice(0, 20) || makeJoinCode(),
    announcement: String(x.announcement || '').trim().slice(0, 500),
    gallery_code: String(x.gallery_code || '').trim().toUpperCase().slice(0, 20),
    maps_enabled: x.maps_enabled !== false,
    require_approval: !!x.require_approval,
    exports_enabled: x.exports_enabled !== false,
    bonus_amount: n(x.bonus_amount, 0, 1000, 20),
    bonus_per_month: n(x.bonus_per_month, 0, 20, 2),
    class_daily_credits: n(x.class_daily_credits, 0, 100000, 0),
    extra_rules: String(x.extra_rules || '').slice(0, 2000),
  };
}
