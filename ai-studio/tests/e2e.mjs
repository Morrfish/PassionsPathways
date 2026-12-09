// End-to-end test in test mode (no real Claude calls).
// 1) cd worker && npm install && npm run db:init:local && npm run dev
// 2) in another terminal, from ai-studio/: python3 -m http.server 8080
// 3) node tests/e2e.mjs [screenshot-folder]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = 'http://localhost:8080';
const shots = process.argv[2];
const run = Date.now().toString(36);
const studentName = `Kid ${run.replace(/\d/g, '')} Q.`; // names are letters only
const PIN = '4321';
const TEACHER_PASSWORD = 'test-teacher-pass'; // matches the dev script in worker/package.json
let classCode = '';
let step = 0;
const ok = msg => console.log(`  ok ${++step} - ${msg}`);
const fail = msg => { throw new Error(msg); };

async function fresh(page) {
  await page.goto(SITE + '/css/studio.css'); // a page that never redirects
  await page.evaluate(() => localStorage.clear());
  await page.goto(SITE + '/index.html');
}
async function teacherIn(page) {
  await fresh(page);
  await page.click('#tswitch');
  await page.fill('#tpass', TEACHER_PASSWORD);
  await page.click('#teacherForm button');
}
async function studentNew(page) {
  await fresh(page);
  await page.click('#seg [data-mode="new"]');
  await page.fill('#code', classCode.toLowerCase()); // codes are not case-sensitive
  await page.fill('#name', studentName);
  await page.fill('#pin', PIN);
  await page.fill('#pin2', PIN);
  await page.click('#goBtn');
}
async function studentIn(page, pin = PIN) {
  await fresh(page);
  await page.fill('#name', studentName.toLowerCase());
  await page.fill('#pin', pin);
  await page.click('#goBtn');
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => { if (/makeItSnow/.test(e.message)) return; /* the bug planted on purpose */ errors.push(e.message); console.log('  page error: ' + e.message); });

try {
  // teacher first, so the class settings exist and the class code is off
  await page.goto(SITE + '/index.html');
  await page.click('#tswitch');
  await page.fill('#tpass', 'wrong-password');
  await page.click('#teacherForm button');
  await page.waitForSelector('#err:not(:empty)');
  ok('a wrong teacher password is refused');
  await teacherIn(page);
  await page.waitForURL(/teacher\.html/);
  await page.waitForSelector('.tiles');
  classCode = (await page.textContent('#classCode')).trim();
  if (!/^[A-Z]+-\d+$/.test(classCode)) fail('class code not shown: ' + classCode);
  if ((await page.textContent('#pauseBtn')).includes('Resume')) { await page.click('#pauseBtn'); await page.waitForSelector('text=Pause students'); }
  ok('teacher lands on the dashboard and sees class code ' + classCode);
  await page.fill('#annText', 'Day 1 challenge: build something with a timer!');
  await page.click('#annSave');
  await page.waitForSelector('text=Posted for students');
  ok('teacher posts a message for students');

  // a new student makes an account with the class code
  await fresh(page);
  await page.click('#seg [data-mode="new"]');
  await page.fill('#code', 'WRONG-1');
  await page.fill('#name', studentName);
  await page.fill('#pin', PIN); await page.fill('#pin2', PIN);
  await page.click('#goBtn');
  await page.waitForSelector('#err:not(:empty)');
  ok('a wrong class code is refused');
  await studentNew(page);
  await page.waitForURL(/studio\.html/);
  await page.waitForSelector('.tcard');
  if (shots) await page.screenshot({ path: `${shots}/1-home.png` });
  ok('student sees the template gallery');
  if (!(await page.textContent('#announce')).includes('Day 1 challenge: build something with a timer!')) fail('student should see the teacher message');
  ok('student sees the teacher message');
  await page.click('.tcard[data-t="quiz"]');
  await page.waitForSelector('#f_topic');
  await page.fill('#f_topic', 'how neural networks learn');
  const est1 = await page.textContent('#costHint');
  await page.selectOption('#model', 'sonnet');
  const est2 = await page.textContent('#costHint');
  if (!/Estimate: (less than 1|about \d+) credit/.test(est1) || est1 === est2) fail(`estimate should show and change with the model: "${est1}" / "${est2}"`);
  await page.selectOption('#model', 'haiku');
  ok('live cost estimate: ' + est2.split(',')[0]);
  await page.click('#coachBtn');
  await page.waitForSelector('.coach');
  ok('prompt check returns tips');
  await page.fill('#f_topic', 'how neural networks learn');
  await page.click('#buildBtn');
  await page.waitForSelector('.vitem', { timeout: 20000 });
  const frame = page.frameLocator('#pane iframe');
  await frame.locator('text=how neural networks learn').first().waitFor();
  if (shots) await page.screenshot({ path: `${shots}/2-built.png` });
  ok('first build appears in the preview');
  await page.waitForFunction(() => document.getElementById('title').value === 'Mock app');
  ok('the app takes the name Claude gave it');
  await page.fill('#title', 'Neural Net Quiz');
  await page.press('#title', 'Enter');
  await page.waitForSelector('.plist .t:text("Neural Net Quiz")');
  ok('student renames the app');
  await page.fill('#prompt', 'my half-typed idea');
  await page.reload();
  await page.waitForSelector('#prompt');
  if (await page.inputValue('#prompt') !== 'my half-typed idea') fail('draft should come back after a reload');
  await page.fill('#prompt', '');
  ok('a half-typed prompt survives a page reload');
  await page.click('[data-dev="phone"]');
  const w = await page.locator('.device.phone iframe').evaluate(f => f.getBoundingClientRect().width);
  if (Math.round(w) !== 390) fail('phone preview should be 390 px wide, got ' + w);
  await page.click('[data-dev="computer"]');
  ok('preview switches to phone size and back');
  await frame.locator('#add').click();
  if ((await frame.locator('#count').textContent()) !== '1') fail('app in preview did not run');
  ok('the app runs inside the preview');
  const meter = await page.textContent('#meterText');
  if (!/credits left/.test(meter) || meter.startsWith('25 ')) fail('meter did not go down: ' + meter);
  ok('credit meter went down: ' + meter);

  // the preview can't reach the parent page
  const leaked = await page.frameLocator('#pane iframe').locator('body').evaluate(() => { try { return String(window.parent.localStorage.length); } catch (e) { return 'blocked'; } });
  if (leaked !== 'blocked') fail('preview could read the parent page');
  ok('preview is sandboxed from the site');

  // ask for a change, with a reference picture
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8z8DAwMDAxMDAwMAAAB4AAg5L1rQAAAAASUVORK5CYII=', 'base64');
  await page.setInputFiles('#picInput', [1, 2, 3, 4].map(n => ({ name: `sketch${n}.png`, mimeType: 'image/png', buffer: png })));
  await page.waitForFunction(() => document.querySelectorAll('.pic img').length === 4);
  if (await page.isVisible('#picAdd')) fail('the Add button should hide at 4 pictures');
  await page.click('[data-use="0"]');
  if ((await page.textContent('[data-use="0"]')).trim() !== 'In my app') fail('picture 1 should switch to In my app');
  await page.waitForSelector('.pic img');
  if (shots) await page.screenshot({ path: `${shots}/2b-picture.png` });
  ok('a reference picture attaches');
  await page.fill('#prompt', 'Make the button purple');
  await page.click('#buildBtn');
  await page.waitForFunction(() => document.querySelectorAll('.vitem').length === 2, null, { timeout: 20000 });
  const color = await page.frameLocator('#pane iframe').locator('#add').evaluate(b => getComputedStyle(b).backgroundColor);
  if (color !== 'rgb(107, 63, 160)') fail('the edit was not applied, button is ' + color);
  if (await page.isVisible('#pics .pic img')) fail('pictures should clear after a build');
  ok('a change is applied as a small edit (version 2)');
  const picW = await page.frameLocator('#pane iframe').locator('#pic').evaluate(i => i.complete ? i.naturalWidth : -1);
  if (picW !== 4) fail('the student picture should show inside the app, got width ' + picW);
  await page.waitForSelector('.mypics .picname:text("photo1")');
  ok('a picture marked In my app shows inside the app (photo1)');

  // edits that don't fit fall back to a full rewrite
  await page.fill('#prompt', 'MOCKFAIL make it bigger');
  await page.click('#buildBtn');
  await page.waitForSelector("text=rewriting the whole app");
  await page.waitForFunction(() => document.querySelectorAll('.vitem').length === 3, null, { timeout: 20000 });
  ok('edits that do not fit fall back to a full rewrite (version 3)');

  // hand edit
  await page.click('.tab[data-tab="code"]');
  const code = await page.inputValue('#code');
  await page.fill('#code', code.replace('Add one', 'Add a point'));
  await page.click('#saveEdit');
  await page.waitForFunction(() => document.querySelectorAll('.vitem').length === 4);
  await page.frameLocator('#pane iframe').locator('text=Add a point').waitFor();
  ok('a hand edit saves as version 4');

  // an app with a bug shows the error and a Fix it button
  await page.click('.tab[data-tab="code"]');
  const good = await page.inputValue('#code');
  await page.fill('#code', good.replace('</body>', '<script>makeItSnow();</script></body>'));
  await page.click('#runEdit');
  await page.waitForSelector('#appErr:not([hidden])');
  if (!/makeItSnow/.test(await page.textContent('#appErr'))) fail('error bar should name the error');
  await page.click('#fixBtn');
  if (!/Fix this error/.test(await page.inputValue('#prompt'))) fail('Fix it should fill in the request');
  await page.fill('#prompt', '');
  await page.click('.vitem >> nth=0');
  ok('a broken app shows the error and Fix it fills in the request');
  await page.locator('.vitem').nth(2).click(); // version 2 (newest first: 4, 3, 2, 1)
  await page.waitForSelector('#restoreVer');
  await page.click('#restoreVer');
  await page.waitForFunction(() => document.querySelectorAll('.vitem').length === 5);
  if (!(await page.textContent('.vitem >> nth=0')).includes('Restored version 2')) fail('the newest version should say Restored version 2');
  if (await page.isVisible('#restoreVer')) fail('restore should go away once the restored version is the newest');
  const restored = await page.frameLocator('#pane iframe').locator('#add').evaluate(b => getComputedStyle(b).backgroundColor);
  if (restored !== 'rgb(107, 63, 160)') fail('restored app should be version 2 (purple button), got ' + restored);
  ok('Restore this version makes version 2 the newest (version 5)');

  // explain
  await page.click('#explainBtn');
  await page.waitForSelector('.explain');
  ok('explain this code works');

  // ask to download
  await page.click('#askBtn');
  await page.fill('#reflection', 'short');
  await page.click('#dlgSend');
  await page.waitForSelector('#dlgErr:not(:empty)');
  ok('a too-short reflection is refused');
  await page.fill('#reflection', 'My quiz asks about neural networks. Claude made the button too small so I asked for a change, then I renamed it by hand.');
  await page.click('#dlgSend');
  await page.waitForSelector('text=Waiting for teacher');
  if (shots) await page.screenshot({ path: `${shots}/3-waiting.png` });
  ok('download request is sent');

  // teacher approves
  await teacherIn(page);
  await page.waitForURL(/teacher\.html/);
  await page.waitForSelector('.tiles');
  if (shots) await page.screenshot({ path: `${shots}/4-teacher.png`, fullPage: true });
  await page.click('.ttabs button[data-tab="approvals"]');
  await page.waitForSelector('.req');
  const card = page.locator('.req', { hasText: studentName }).first();
  await card.locator('input[type=text]').fill('Nice work!');
  if (shots) await page.screenshot({ path: `${shots}/5-approvals.png` });
  await card.locator('[data-dec="approved"]').click();
  await page.waitForTimeout(500);
  ok('teacher approves the download');
  await page.click('.ttabs button[data-tab="activity"]');
  await page.waitForSelector('[data-v]');
  await page.locator('[data-pics]').first().click();
  await page.waitForSelector('#picrow img');
  await page.click('#vclose');
  ok('teacher can see the reference picture');
  await page.locator('[data-v]').first().click();
  await page.frameLocator('#vframe iframe').locator('body').waitFor();
  await page.click('#vclose');
  ok('teacher can open any build from the activity log');
  await page.click('.ttabs button[data-tab="apps"]');
  await page.waitForSelector('[data-dl]');
  const [one] = await Promise.all([page.waitForEvent('download'), page.locator('[data-dl]').first().click()]);
  if (!one.suggestedFilename().endsWith('.html')) fail('app download name: ' + one.suggestedFilename());
  if (!(await import('node:fs')).readFileSync(await one.path(), 'utf8').includes('data:image/png;base64,')) fail('the downloaded app should carry the student picture inside it');
  await page.locator('[data-hist]').first().click();
  await page.waitForSelector('[data-vd]');
  const [zip] = await Promise.all([page.waitForEvent('download'), page.click('#zipAll')]);
  const zpath = await zip.path();
  const head = (await import('node:fs')).readFileSync(zpath).subarray(0, 4).toString('hex');
  if (head !== '504b0304') fail('zip file is not a zip: ' + head);
  if (shots) await page.screenshot({ path: `${shots}/7-apps.png` });
  ok('teacher downloads one app, sees all versions, and downloads all as .zip');
  await page.click('.ttabs button[data-tab="settings"]');
  await page.waitForSelector('#sform');
  if (shots) await page.screenshot({ path: `${shots}/6-settings.png`, fullPage: true });
  await page.check('#paused');
  await page.click('#sform button[type=submit]');
  await page.waitForSelector('text=Settings saved');
  ok('teacher pauses students');

  // student downloads, and can't build while paused
  await studentIn(page, '0000');
  await page.waitForSelector('#err:not(:empty)');
  ok('a wrong PIN is refused');
  await studentIn(page);
  await page.waitForSelector('.plist button');
  await page.click('.plist button');
  await page.waitForSelector('#dlBtn');
  await page.click('#dlBtn');
  await page.waitForSelector('#exportDlg [data-dl-html]');
  if (!(await page.isVisible('text=Not turned on'))) fail('app exports should show as off without a GitHub token');
  ok('export dialog opens (Windows and Android off on the test server)');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exportDlg [data-dl-html]')]);
  if (!dl.suggestedFilename().endsWith('.html')) fail('download name: ' + dl.suggestedFilename());
  ok('student downloads the approved version: ' + dl.suggestedFilename());
  if (!(await page.isDisabled('#buildBtn'))) fail('build button should be off while paused');
  if (!(await page.isVisible('#banner'))) fail('pause banner missing');
  ok('paused students cannot build');
  if (await page.isVisible('#exportDlg')) await page.click('#exportClose');
  await page.click('#copyBtn');
  await page.waitForSelector('.plist button >> nth=1');
  await page.waitForFunction(() => document.getElementById('title').value.startsWith('Copy of'));
  if (await page.locator('.vitem').count() !== 1) fail('a copy should start with one version');
  ok('Make a copy starts a new app from this version');

  // teacher unpauses and resets the student's PIN
  await teacherIn(page);
  await page.waitForSelector('.tiles');
  if ((await page.textContent('#pauseBtn')).includes('Resume')) { await page.click('#pauseBtn'); await page.waitForSelector('text=Pause students'); }
  await page.waitForSelector('.tiles');
  const row = page.locator('tr', { hasText: studentName });
  await row.locator('[data-reset]').click();
  await row.locator('[data-reset]').click();
  await page.waitForSelector('text=can now choose');
  ok('teacher resets a PIN');
  await studentNew(page);
  await page.waitForURL(/studio\.html/);
  await page.waitForSelector('.plist button');
  ok('student picks a new PIN and keeps their apps');

  if (errors.length) fail('page errors: ' + errors.join(' | '));
  console.log(`\nAll ${step} checks passed.`);
} catch (e) {
  console.error('\nFAILED at step ' + (step + 1) + ': ' + e.message);
  if (shots) await page.screenshot({ path: `${shots}/fail.png` }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser.close();
}
