// Browser test: a student asks for their app to connect to a website, the teacher approves it,
// and the preview allows that site plus maps (and nothing else). Needs the local test servers.
//   node tests/connections.mjs
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = 'http://localhost:8080', API = 'http://localhost:8787/api';
let step = 0;
const ok = m => console.log(`  ok ${++step} - ${m}`);
const fail = m => { throw new Error(m); };
const call = async (path, { token, json, method } = {}) => {
  const r = await fetch(API + path, { method: method || (json ? 'POST' : 'GET'), headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(json) : undefined });
  return (r.headers.get('content-type') || '').includes('event-stream') ? r.text() : r.json();
};
const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).token;
const settings = (await call('/admin/settings', { token: teacher })).settings;
await call('/admin/settings', { token: teacher, method: 'PUT', json: { ...settings, maps_enabled: true, paused: false } });
const nm = 'Conn ' + Date.now().toString(36).replace(/\d/g, '') + ' C.';
const kid = await call('/join', { json: { code: settings.join_code, name: nm, pin: '7777' } });
const pid = (await call('/projects', { token: kid.token, json: { template_id: 'free' } })).project.id;
await call('/generate', { token: kid.token, json: { project_id: pid, prompt: 'A weather app for our town' } });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const as = async (session, path) => {
  await page.goto(SITE + '/css/studio.css');
  await page.evaluate(s => localStorage.setItem('aistudio.session', JSON.stringify(s)), session);
  await page.goto(SITE + path);
};
const csp = async () => (await page.locator('#pane iframe').getAttribute('srcdoc')).match(/Content-Security-Policy" content="([^"]+)"/)[1];
try {
  await as({ token: kid.token, role: 'student', name: nm }, `/studio.html#${pid}`);
  await page.waitForSelector('#pane iframe');
  let c = await csp();
  if (!c.includes('https://maps.google.com') || !c.includes('https://tile.openstreetmap.org')) fail('maps should be allowed in the preview: ' + c);
  if (c.includes('open-meteo')) fail('an unapproved site should not be allowed');
  if (!/connect-src 'none'/.test(c)) fail('no data connections before approval');
  if (!(await page.isVisible('text=Maps are on'))) fail('the maps tip should show');
  ok('maps are allowed in the preview, other sites are not');

  await page.click('#connBtn');
  await page.fill('#cAddr', 'http://localhost:9000');
  await page.fill('#cWhy', 'My app shows the weather for our town.');
  await page.click('dialog[open] [value=send]');
  await page.waitForSelector('#cErr:not(:empty)');
  await page.fill('#cAddr', 'https://api.open-meteo.com/v1/forecast?latitude=40');
  await page.click('dialog[open] [value=send]');
  await page.waitForSelector('text=api.open-meteo.com');
  await page.waitForSelector('.card .chip:has-text("waiting")');
  ok('a bad address is refused; a real one is sent as api.open-meteo.com');

  await as({ token: teacher, role: 'teacher', name: 'Dr. Morris' }, '/teacher.html#connections');
  await page.waitForSelector('#connN:not([hidden])');
  const card = page.locator('.card', { hasText: 'api.open-meteo.com' }).filter({ hasText: nm }).first();
  await card.locator('input').fill('Use it for the 7-day forecast.');
  await card.locator('[data-cd="approved"]').click();
  await page.waitForSelector('text=Approved');
  ok('teacher sees the request in Connections and approves it');

  await as({ token: kid.token, role: 'student', name: nm }, `/studio.html#${pid}`);
  await page.waitForSelector('.dm:has-text("can now connect to api.open-meteo.com")');
  await page.waitForSelector('.card .chip:has-text("approved")');
  await page.waitForSelector('#pane iframe');
  c = await csp();
  if (!/connect-src https:\/\/api\.open-meteo\.com/.test(c)) fail('the approved site should be allowed for data: ' + c);
  ok('the student gets a message and the preview now allows api.open-meteo.com');

  await call('/admin/settings', { token: teacher, method: 'PUT', json: { ...settings, maps_enabled: false, paused: false } });
  await page.reload(); await page.waitForSelector('#pane iframe');
  c = await csp();
  if (c.includes('maps.google.com')) fail('maps should be blocked when turned off');
  await call('/admin/settings', { token: teacher, method: 'PUT', json: { ...settings, maps_enabled: true, paused: false } });
  ok('turning maps off in settings blocks them again');
  if (errors.length) fail('page errors: ' + errors.join(' | '));
  console.log(`\nAll ${step} connection checks passed.`);
} catch (e) {
  console.error(`\nFAILED at step ${step + 1}: ${e.message}`);
  await page.screenshot({ path: process.env.SHOT || '/dev/null' }).catch(() => {});
  process.exitCode = 1;
} finally { await browser.close(); }
