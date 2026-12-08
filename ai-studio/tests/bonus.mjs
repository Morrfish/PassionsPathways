// API test for bonus credits, in test mode. Needs the local server (see e2e.mjs).
//   node tests/bonus.mjs
const API = 'http://localhost:8787/api';
let step = 0;
const ok = msg => console.log(`  ok ${++step} - ${msg}`);
const fail = msg => { console.error(`\nFAILED at step ${step + 1}: ${msg}`); process.exit(1); };

async function call(path, { token, json, method } = {}) {
  const res = await fetch(API + path, {
    method: method || (json ? 'POST' : 'GET'),
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined,
  });
  const type = res.headers.get('content-type') || '';
  if (type.includes('event-stream')) {
    const text = await res.text();
    const fails = text.match(/event: fail\ndata: (.*)/);
    return { status: res.status, data: fails ? { error: JSON.parse(fails[1]).error } : { done: /event: done/.test(text) } };
  }
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).data.token;
const settings = (await call('/admin/settings', { token: teacher })).data.settings;
await call('/admin/settings', { token: teacher, method: 'PUT', json: { ...settings, paused: false, hours: { ...settings.hours, enabled: false } } });
const name = 'Bonus ' + Date.now().toString(36).replace(/\d/g, '') + ' T.';
const joined = await call('/join', { json: { code: settings.join_code, name, pin: '2468' } });
if (!joined.data.token) fail('could not join: ' + JSON.stringify(joined.data));
const kid = joined.data.token, key = joined.data.email;
await call('/admin/students', { token: teacher, json: { email: key, daily_override: 0.05 } });
ok('student joined with a tiny daily limit (0.05 credits)');

const proj = (await call('/projects', { token: kid, json: { template_id: 'free' } })).data.project.id;
const build = prompt => call('/generate', { token: kid, json: { project_id: proj, prompt, model: 'haiku' } });
let r = await build('A counter app with one big button');
if (!r.data.done) fail('first build should work: ' + JSON.stringify(r.data));
ok('first build works and goes over the limit');

r = await build('Make the button purple');
if (r.status !== 402 || !r.data.can_request_bonus || !/bonus credits/.test(r.data.error)) fail('should be out of credits and offered a bonus: ' + JSON.stringify(r));
if (!/apps are safe/.test(r.data.error)) fail('should say apps are safe');
ok('out of credits: build refused, bonus offered, apps safe');

let me = (await call('/me', { token: kid })).data;
if (me.bonus.requests_left !== 2 || me.bonus.left !== 0) fail('bonus info wrong: ' + JSON.stringify(me.bonus));
r = await call('/bonus', { token: kid, json: { reason: 'pls' } });
if (r.status !== 400) fail('a too-short reason should be refused');
r = await call('/bonus', { token: kid, json: { reason: 'I need to finish the scoring in my quiz.' } });
if (r.status !== 200 || !r.data.bonus.pending) fail('request should be pending: ' + JSON.stringify(r.data));
r = await call('/bonus', { token: kid, json: { reason: 'Asking again while the first is waiting.' } });
if (r.status !== 409) fail('a second request while one is waiting should be refused');
ok('student asks for bonus credits (one at a time)');

const list = (await call('/admin/bonus?status=pending', { token: teacher })).data.requests;
const mine = list.find(x => x.email === key);
if (!mine || mine.amount !== 20) fail('teacher should see the request');
await call('/admin/bonus/' + mine.id, { token: teacher, json: { status: 'approved', note: 'Go for it' } });
me = (await call('/me', { token: kid })).data;
if (me.bonus.left !== 20 || me.bonus.requests_left !== 1) fail('after approval: ' + JSON.stringify(me.bonus));
ok('teacher approves; student has 20 bonus credits and 1 request left');

const before = me.spent.today;
r = await build('Make the button purple');
if (!r.data.done) fail('build on bonus credits should work: ' + JSON.stringify(r.data));
me = (await call('/me', { token: kid })).data;
if (me.spent.today !== before) fail(`regular credits should not change (${before} -> ${me.spent.today})`);
if (!(me.bonus.left < 20 && me.bonus.left > 19)) fail('bonus should go down a little: ' + me.bonus.left);
ok(`build paid from bonus: bonus left ${me.bonus.left}, regular use unchanged`);

r = await call('/bonus', { token: kid, json: { reason: 'Second request this month for my game.' } });
const second = (await call('/admin/bonus?status=pending', { token: teacher })).data.requests.find(x => x.email === key);
await call('/admin/bonus/' + second.id, { token: teacher, json: { status: 'denied' } });
me = (await call('/me', { token: kid })).data;
if (me.bonus.requests_left !== 1 || me.bonus.left >= 20) fail('a denied request should not count or add credits: ' + JSON.stringify(me.bonus));
ok('a denied request adds nothing and can be asked again');
await call('/bonus', { token: kid, json: { reason: 'Trying again after the denial.' } });
r = await call('/bonus', { token: kid, json: { reason: 'Third one should be blocked now.' } });
if (r.status !== 409 && r.status !== 429) fail('should not allow more than 2 a month');
const third = (await call('/admin/bonus?status=pending', { token: teacher })).data.requests.find(x => x.email === key);
await call('/admin/bonus/' + third.id, { token: teacher, json: { status: 'approved' } });
r = await call('/bonus', { token: kid, json: { reason: 'Third one should be blocked now.' } });
if (r.status !== 429) fail('a third request in a month should be refused: ' + r.status);
ok('only 2 bonus requests a month');

const gift = await call('/admin/give-credits', { token: teacher, json: { email: key, amount: 15, note: 'For your game.' } });
if (gift.status !== 200 || gift.data.bonus.requests_left !== 0) fail('a gift should work and not use up requests: ' + JSON.stringify(gift.data));
const msgs = (await call('/messages', { token: kid })).data.messages;
if (!msgs.some(m => /gave you 15 bonus credits/.test(m.text))) fail('the student should get a message about the gift');
me = (await call('/me', { token: kid })).data;
if (!(me.bonus.left > 34)) fail('bonus left should include the gift: ' + me.bonus.left);
ok('teacher gives 15 credits: student gets them and a message, requests unchanged');

console.log(`\nAll ${step} bonus checks passed.`);
