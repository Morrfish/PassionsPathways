// API test: a build that gets cut off keeps what Claude wrote, and Continue finishes it.
// Needs the local test server; run from ai-studio/.
//   node tests/continue.mjs
import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const API = 'http://localhost:8787/api';
const call = async (path, { token, json, method } = {}) => {
  const res = await fetch(API + path, { method: method || (json ? 'POST' : 'GET'),
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined });
  if ((res.headers.get('content-type') || '').includes('event-stream')) {
    const t = await res.text();
    const done = t.match(/event: done\ndata: (.*)/), failed = t.match(/event: fail\ndata: (.*)/);
    const start = t.match(/event: start\ndata: (.*)/);
    return done ? { ...JSON.parse(done[1]), start: start && JSON.parse(start[1]) } : failed ? { failed: JSON.parse(failed[1]) } : { error: t.slice(0, 300) };
  }
  return res.json();
};
let step = 0;
const ok = m => console.log(`  ok ${++step} - ${m}`);
const fail = m => { console.error(`FAILED at step ${step + 1}: ${m}`); process.exit(1); };
const dir = mkdtempSync(join(tmpdir(), 'cont-'));
const sql = (q, json = false) => { const f = join(dir, 'q.sql'); writeFileSync(f, q + ';\n');
  return execSync(`npx wrangler d1 execute ai-studio --local ${json ? '--json ' : ''}--file="${f}"`, { cwd: 'worker', stdio: 'pipe' }).toString(); };
const q = t => "'" + String(t).replace(/'/g, "''") + "'";

const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).token;
const s = (await call('/admin/settings', { token: teacher })).settings;
const kid = await call('/join', { json: { code: s.join_code, name: 'Cont ' + Date.now().toString(36).replace(/\d/g, '') + ' C.', pin: '8642' } });
const proj = (await call('/projects', { token: kid.token, json: { template_id: 'free' } })).project.id;

// 1. Claude runs out of room halfway (test mode: MOCKCUT).
const cut = await call('/generate', { token: kid.token, json: { project_id: proj, prompt: 'A snowy escape room MOCKCUT' } });
if (!cut.failed || !cut.failed.can_continue || !cut.failed.usage_id) fail('a cut-off build should offer Continue: ' + JSON.stringify(cut));
const p = await call('/projects/' + proj, { token: kid.token });
if (!p.stopped || p.stopped.id !== cut.failed.usage_id || !(p.stopped.saved_chars > 200)) fail('the studio should offer Continue: ' + JSON.stringify(p.stopped));
ok('a build that runs out of room is saved and offered to Continue');

// 2. The student continues it: one whole app, joined at the right place.
const c = await call(`/projects/${proj}/continue`, { token: kid.token, json: { usage_id: cut.failed.usage_id } });
if (!c.version || !c.start || !c.start.continuing) fail('continue should finish the app: ' + JSON.stringify(c).slice(0, 300));
const h = c.html;
if ((h.match(/<!doctype html>/gi) || []).length !== 1 || !/<\/html>\s*$/i.test(h) || !h.includes('A snowy escape room MOCKCUT') || (h.match(/<\/style>/g) || []).length !== 1)
  fail('the joined app is not one clean file:\n' + h);
const p2 = await call('/projects/' + proj, { token: kid.token });
if (p2.versions.length !== 1 || p2.stopped) fail('student should see the finished version and no notice');
if (await call(`/projects/${proj}/continue`, { token: kid.token, json: { usage_id: cut.failed.usage_id } }).then(r => !r.error)) fail('a build can only be continued once');
ok('Continue finishes it as one clean app, once');

// 3. The server stopped a build mid-way (Cloudflare's limit): still marked running, heartbeat silent 3 minutes.
const uid = 'u_cpu' + Date.now();
const full = h.replace(/A snowy escape room MOCKCUT/g, 'A sleigh race');
const prior = 'Here is your sleigh race.\n\n```html\n' + full.slice(0, Math.floor(full.length * 0.6));
const t0 = Date.now() - 4 * 60_000;
sql(`INSERT INTO usage (id, email, kind, project_id, model, prompt, status, day, week, created_at, alive_at) VALUES ('${uid}', '${kid.email}', 'build', '${proj}', 'claude-sonnet-5-5', 'A sleigh race', 'running', '2026-01-01', '2026-01-01', ${t0}, ${t0 + 60_000})`);
const half = Math.floor(prior.length / 2);
for (const [n, part] of [[0, prior.slice(0, half)], [1, prior.slice(half)]])
  sql(`INSERT INTO partials (usage_id, n, text, created_at) VALUES ('${uid}', ${n}, ${q(part)}, ${t0})`);
const act = (await call('/admin/activity?email=' + encodeURIComponent(kid.email), { token: teacher })).activity;
const row = act.find(r => r.id === uid);
if (!row || row.status !== 'stopped' || !(row.saved_chars > 200)) fail('teacher should see it stopped with saved text: ' + JSON.stringify(row));
ok('a build whose heartbeat stopped shows as stopped after 2 minutes, with its saved text');

const before = (await call('/me', { token: kid.token })).spent;
const tc = await call('/admin/continue/' + uid, { token: teacher, json: {} });
if (!tc.version || !tc.html.includes('A sleigh race') || !/<\/html>\s*$/i.test(tc.html)) fail('teacher continue should finish it: ' + JSON.stringify(tc).slice(0, 300));
const after = (await call('/me', { token: kid.token })).spent;
if (after.today !== before.today) fail(`student should not be charged for the teacher's Continue (${before.today} -> ${after.today})`);
const left = sql(`SELECT COUNT(*) AS n FROM partials WHERE usage_id = '${uid}'`, true);
if (!/"n": 0/.test(left)) fail('saved pieces should be cleaned up after finishing');
ok("the teacher's Continue finishes it, charged to the teacher, and the saved pieces are removed");

// 4. A build that is still alive can't be continued.
const live = 'u_live' + Date.now();
sql(`INSERT INTO usage (id, email, kind, project_id, model, prompt, status, day, week, created_at, alive_at) VALUES ('${live}', '${kid.email}', 'build', '${proj}', 'claude-sonnet-5-5', 'Still going', 'running', '2026-01-01', '2026-01-01', ${Date.now() - 60_000}, ${Date.now() - 20_000})`);
sql(`INSERT INTO partials (usage_id, n, text, created_at) VALUES ('${live}', 0, '${'x'.repeat(500)}', ${Date.now()})`);
const r4 = await call('/admin/continue/' + live, { token: teacher, json: {} });
if (!r4.error || !/still going/i.test(r4.error)) fail('a live build should not be continued: ' + JSON.stringify(r4));
sql(`UPDATE usage SET status = 'error' WHERE id = '${live}'`);
ok('a build that is still going cannot be continued');

console.log(`\nAll ${step} continue checks passed.`);
