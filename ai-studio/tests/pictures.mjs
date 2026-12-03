// API test: reading reference pictures is not charged to the student. Needs the local test server.
//   node tests/pictures.mjs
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
const fail = m => { console.error('FAILED: ' + m); process.exit(1); };

const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).token;
const s = (await call('/admin/settings', { token: teacher })).settings;
const kid = await call('/join', { json: { code: s.join_code, name: 'Pics ' + Date.now().toString(36).replace(/\d/g, '') + ' P.', pin: '9753' } });
// a 1024 x 768 JPEG header is enough for the size check
const jpeg = btoa(String.fromCharCode(0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xC0, 0, 17, 8, 3, 0, 4, 0, 0, 0, 0));
const proj = (await call('/projects', { token: kid.token, json: { template_id: 'free' } })).project.id;
const before = (await call('/me', { token: kid.token })).spent.today;
const r = await call('/generate', { token: kid.token, json: { project_id: proj, prompt: 'An app that looks like my sketches', model: 'sonnet',
  images: [1, 2, 3, 4].map(() => ({ media_type: 'image/jpeg', data: jpeg })) } });
if (!r.version) fail('build with pictures failed: ' + JSON.stringify(r));
const after = (await call('/me', { token: kid.token })).spent.today;
const real = (await call('/admin/activity?email=' + encodeURIComponent(kid.email), { token: teacher })).activity[0].credits;
const charged = Math.round((after - before) * 100) / 100;
console.log(`  real cost ${real} credits, student charged ${charged}, version shows ${r.version.credits}`);
if (!(charged < real)) fail('the student should be charged less than the real cost');
if (Math.abs(charged - r.version.credits) > 0.011) fail('the version should show what the student was charged');
if (Math.abs((real - charged) - 0.839) > 0.02) fail('the free part should be the cost of reading 4 pictures (about 0.84)');
console.log('All picture checks passed.');
