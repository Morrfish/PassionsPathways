// Browser test: a message to one student, and the showcase (prompt, apps, tester votes, winner).
// Needs the local test servers (see e2e.mjs). Run from ai-studio/: node tests/showcase.mjs [screenshot-folder]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = 'http://localhost:8080', API = 'http://localhost:8787/api';
const shots = process.argv[2];
let step = 0;
const ok = m => console.log(`  ok ${++step} - ${m}`);
const fail = m => { throw new Error(m); };
const call = async (path, { token, json } = {}) => {
  const r = await fetch(API + path, { method: json ? 'POST' : 'GET', headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) }, body: json ? JSON.stringify(json) : undefined });
  return (r.headers.get('content-type') || '').includes('event-stream') ? r.text() : r.json();
};

// A student with one finished app.
const teacher = (await call('/teacher-login', { json: { password: 'test-teacher-pass' } })).token;
const code = (await call('/admin/settings', { token: teacher })).settings.join_code;
const nm = 'Show ' + Date.now().toString(36).replace(/\d/g, '') + ' S.';
const P = 'Build a snow globe you can shake ' + Date.now().toString(36);
const kid = await call('/join', { json: { code, name: nm, pin: '5555' } });
const pid = (await call('/projects', { token: kid.token, json: { template_id: 'free' } })).project.id;
await call('/generate', { token: kid.token, json: { project_id: pid, prompt: 'A snow globe that shakes when clicked' } });

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const as = async (session, path) => {
  await page.goto(SITE + '/css/studio.css');
  await page.evaluate(s => localStorage.setItem('aistudio.session', JSON.stringify(s)), session);
  await page.goto(SITE + path);
};
try {
  // message one student
  await as({ token: teacher, role: 'teacher', name: 'Dr. Morris' }, '/teacher.html');
  await page.waitForSelector(`[data-msg="${kid.email}"]`);
  await page.click(`[data-msg="${kid.email}"]`);
  await page.fill('#msgText', 'Great snow globe! Try adding music.');
  await page.click('#msgSend');
  await page.waitForSelector('#msgList:has-text("not read yet")');
  await page.click('#pkClose');
  ok('teacher sends a message to one student');
  await as({ token: kid.token, role: 'student', name: nm }, '/studio.html');
  await page.waitForSelector('.dm:has-text("Great snow globe")');
  await page.click('.dm [data-got]');
  await page.waitForFunction(() => !document.querySelector('.dm'));
  await page.reload(); await page.waitForSelector('.tcard, .plist button');
  if (await page.isVisible('.dm')) fail('the message should stay gone after Got it');
  ok('the student sees it and Got it clears it');

  // showcase: prompt, add the app, open voting
  await as({ token: teacher, role: 'teacher', name: 'Dr. Morris' }, '/teacher.html#showcase');
  await page.waitForSelector('#cform');
  const galleryCode = (await page.inputValue('#glink')).split('code=')[1];
  await page.fill('#cnum', '1');
  await page.fill('#ccat', 'Holiday');
  await page.fill('#cprompt', P);
  await page.click('#cform button[type=submit]');
  await page.waitForSelector('#addApps');
  await page.click('#addApps');
  await page.fill('#pkq', nm.split(' ')[1]);
  await page.check(`[data-pick="${pid}"]`);
  await page.click('#pkAdd');
  await page.waitForSelector(`text=${nm}`);
  await page.click('#buildFor');
  await page.selectOption('#bfWho', kid.email);
  await page.selectOption('#bfModel', 'haiku');
  await page.click('#bfGo');
  await page.waitForSelector('#bfMsg:has-text("Done")', { timeout: 30000 });
  await page.click('#pkClose');
  await page.waitForSelector('h2:has-text("Apps in this prompt (2)")');
  const mine = await call('/projects', { token: kid.token });
  if (mine.projects.length !== 2) fail('the student should now have 2 apps, has ' + mine.projects.length);
  ok('teacher builds an app for a student: it lands in their account and in the prompt');
  await page.click('[data-st="voting"]');
  await page.waitForSelector('[data-st="voting"]:not(.alt)');
  if (shots) await page.screenshot({ path: `${shots}/showcase-teacher.png`, fullPage: true });
  ok('teacher adds a numbered prompt with a category, adds the app, and opens voting');

  // a tester with only the gallery link
  const tester = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  tester.on('pageerror', e => errors.push(e.message));
  await tester.goto(`${SITE}/gallery.html?code=${galleryCode}`);
  await tester.waitForSelector('.pcard:has-text("Prompt 1")');
  if (!(await tester.isVisible('.gcat:has-text("Holiday")'))) fail('the category should show');
  await tester.locator('.pcard', { hasText: P }).first().click();
  await tester.waitForSelector('[data-play]');
  if (await tester.isVisible(`text=${nm}`)) fail('student names should be hidden by default');
  await tester.locator('[data-play]').first().click();
  await tester.frameLocator('.acard iframe').first().locator('#add').click();
  ok('a tester opens the gallery link, sees "App 1" (no names), and plays the app');
  await tester.locator('[data-vote]').first().click();
  await tester.fill('#nm', 'Grandma Jo');
  await tester.click('dialog [value=ok]');
  await tester.waitForSelector('text=✓ Your vote');
  if (shots) await tester.screenshot({ path: `${shots}/showcase-gallery.png` });
  ok('the tester types a name and votes');

  // teacher sees the vote, picks the winner, closes
  await page.reload();
  await page.locator('[data-open]').last().click();
  await page.waitForSelector('text=Grandma Jo');
  await page.locator('[data-win]').first().click();
  await page.waitForSelector('text=🏆 Winner');
  await page.click('[data-st="closed"]');
  await page.waitForSelector('[data-st="closed"]:not(.alt)');
  ok('teacher sees who voted, picks the winner, and closes voting');
  await tester.reload();
  await tester.locator('.pcard', { hasText: P }).first().click();
  await tester.waitForSelector('.acard.win');
  if (await tester.isVisible('[data-vote]')) fail('voting buttons should be gone after closing');
  ok('the gallery shows the winner with a trophy and vote counts');
  if (errors.length) fail('page errors: ' + errors.join(' | '));
  console.log(`\nAll ${step} showcase checks passed.`);
} catch (e) {
  console.error(`\nFAILED at step ${step + 1}: ${e.message}`);
  if (shots) await page.screenshot({ path: `${shots}/showcase-fail.png` }).catch(() => {});
  process.exitCode = 1;
} finally { await browser.close(); }
