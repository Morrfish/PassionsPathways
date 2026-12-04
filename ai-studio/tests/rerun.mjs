// API test: builds cut off mid-way are marked stopped, and the teacher can run them again
// at no cost to the student. Needs the local test server; run from ai-studio/.
//   node tests/rerun.mjs
import { execSync } from 'node:child_process';
const API = 'http://localhost:8787/api';
const call = async (path, { token, json, method } = {}) => {
  const res = await fetch(API + path, { method: method || (json ? 'POST' : 'GET'),
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined });
  if ((res.headers.get('content-type') || '').includes('event-stream')) {
    const t = await res.text();
    const done = t.match(/event: done\ndata: (.*)/);
    return done ? JSON.parse(done[1]) : { error: t.slice(0, 300) };
  }
  return res.json();
};
let step = 0;
const ok = m => console.log(`  ok ${++step} - ${m}`);
const fail = m => { console.error(`FAILED at step ${step + 1}: ${m}`); process.exit(1); };
const sql = q => execSync(`npx wrangler d1 execute ai-studio --local --command "${q}"`, { cwd: 'worker', stdio: 'pipe' });

const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).token;
const s = (await call('/admin/settings', { token: teacher })).settings;
const kid = await call('/join', { json: { code: s.join_code, name: 'Rerun ' + Date.now().toString(36).replace(/\d/g, '') + ' R.', pin: '8642' } });
const proj = (await call('/projects', { token: kid.token, json: { template_id: 'free' } })).project.id;
const first = await call('/generate', { token: kid.token, json: { project_id: proj, prompt: 'A counter app with a big button' } });
if (!first.version) fail('first build');

// The first version was made 30 minutes ago; a build started 20 minutes ago was cut off and is still marked running.
const old = Date.now() - 20 * 60_000;
sql(`UPDATE versions SET created_at = ${Date.now() - 30 * 60_000} WHERE project_id = '${proj}'`);
sql(`INSERT INTO usage (id, email, kind, project_id, model, prompt, status, day, week, created_at) VALUES ('u_stucktest${step}${Date.now()}', '${kid.email}', 'build', '${proj}', 'claude-sonnet-5-5', 'Make the button purple', 'running', '2026-01-01', '2026-01-01', ${old + 60_000})`);
const p = await call('/projects/' + proj, { token: kid.token });
if (!p.stopped || p.stopped.prompt !== 'Make the button purple') fail('student should get the stopped request back: ' + JSON.stringify(p.stopped));
ok('a build stuck for 10+ minutes shows as stopped, with the request to put back');

const act = (await call('/admin/activity?email=' + encodeURIComponent(kid.email), { token: teacher })).activity;
const stuck = act.find(r => r.status === 'stopped');
if (!stuck) fail('teacher should see the stopped build');
const before = (await call('/me', { token: kid.token })).spent;
const r = await call('/admin/rerun/' + stuck.id, { token: teacher, json: {} });
if (!r.version) fail('run again should make a version: ' + JSON.stringify(r));
ok('teacher runs it again and it saves a new version');

const after = (await call('/me', { token: kid.token })).spent;
if (after.today !== before.today) fail(`student should not be charged (${before.today} -> ${after.today})`);
const p2 = await call('/projects/' + proj, { token: kid.token });
if (p2.versions.length !== 2 || p2.stopped) fail('student should see 2 versions and no stopped notice');
const act2 = (await call('/admin/activity?email=' + encodeURIComponent(kid.email), { token: teacher })).activity;
if (!act2.find(x => x.id === stuck.id && x.status === 'rerun')) fail('the stopped build should be marked as run again');
const again = await call('/admin/rerun/' + stuck.id, { token: teacher, json: {} });
if (!again.error) fail('a build should only be run again once');
ok('the student is not charged, sees the new version, and it can only be run again once');

console.log(`\nAll ${step} run-again checks passed.`);
