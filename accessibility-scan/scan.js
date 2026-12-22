#!/usr/bin/env node
// Free website accessibility check.
// Reads a list of organizations (name,type,county,url), opens a few public pages of each site in a
// real browser, runs the open-source axe-core checker against the WCAG 2.1 A/AA rules, looks at a few
// linked PDFs, and writes a one-page report (HTML + PDF) per organization plus a summary sheet.
//
//   node scan.js prospects.csv            scan every row
//   node scan.js prospects.csv --only 3   scan only the first 3 rows
//   node scan.js --url https://example.org --name "Example Schools"
//
// Results go to out/<name>/report.pdf, report.html, results.json and out/summary.csv.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { PDFDocument, PDFName, PDFDict } = require('pdf-lib');
const { buildReport } = require('./report');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const OUT = path.join(__dirname, 'out');
// Says honestly what this visitor is.
const USER_AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 AccessibilityCheck/1.0';
// Pages people most often need; these are checked first when the home page links to them.
const KEY_PAGES = /board|calendar|contact|staff|directory|news|minutes|lunch|menu|enroll|regist|department|council|agenda|employ|athletic|parent|student|utilit|pay|forms?/i;

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(v => v.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some(v => v.trim())) rows.push(row);
  const head = rows.shift().map(h => h.trim().toLowerCase());
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

const csvCell = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const bareHost = h => h.replace(/^www\./, '').toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Open one page, run the checker, and list the links on it.
async function checkPage(context, url) {
  const page = await context.newPage();
  try {
    // Some sites never finish loading every tracker and video; fall back to "page is readable".
    const resp = await page.goto(url, { waitUntil: 'load', timeout: 30000 })
      .catch(() => page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }));
    if (resp && resp.status() >= 400) throw new Error('HTTP ' + resp.status());
    await page.waitForTimeout(1500); // let menus and slideshows finish loading
    await page.evaluate(AXE);
    const violations = await page.evaluate(tags => window.axe.run(document, {
      runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'],
    }).then(r => r.violations.map(v => ({
      id: v.id, impact: v.impact || 'moderate', help: v.help, description: v.description,
      count: v.nodes.length, example: (v.nodes[0] && v.nodes[0].html || '').slice(0, 300),
    }))), TAGS);
    const links = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map(a => ({
      href: a.href, text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 80),
    })));
    const title = await page.title();
    return { page, url: page.url(), title, violations, links };
  } catch (e) {
    await page.close().catch(() => {});
    throw e;
  }
}

// Look inside a PDF: is it tagged for screen readers, does it have a title and language,
// and does it hold real text (not only a scanned picture)?
async function checkPdf(context, url) {
  const res = await context.request.get(url, { timeout: 30000, maxRedirects: 5 });
  if (!res.ok()) throw new Error('HTTP ' + res.status());
  const bytes = await res.body();
  if (bytes.length > 25 * 1024 * 1024) throw new Error('too large');
  if (bytes.subarray(0, 1024).indexOf('%PDF') === -1) throw new Error('not a PDF');
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false });
  const cat = doc.catalog;
  const mark = cat.lookupMaybe(PDFName.of('MarkInfo'), PDFDict);
  const marked = mark ? String(mark.get(PDFName.of('Marked'))) === 'true' : false;
  const tagged = Boolean(cat.get(PDFName.of('StructTreeRoot'))) && marked;
  let hasText = false;
  for (const p of doc.getPages().slice(0, 10)) {
    try {
      const fonts = p.node.Resources() && p.node.Resources().lookupMaybe(PDFName.of('Font'), PDFDict);
      if (fonts && fonts.keys().length) { hasText = true; break; }
    } catch { /* odd page; keep looking */ }
  }
  let title = '';
  try { title = doc.getTitle() || ''; } catch { /* no readable title */ }
  return { url, pages: doc.getPageCount(), tagged, hasTitle: Boolean(title.trim()), hasLanguage: Boolean(cat.get(PDFName.of('Lang'))), scanned: !hasText };
}

async function scanSite(browser, org) {
  const started = new Date();
  const context = await browser.newContext({ userAgent: USER_AGENT, bypassCSP: true, viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true });
  const result = { ...org, scannedOn: started.toISOString().slice(0, 10), pages: [], pdfs: [], pdfLinksFound: 0, issues: [], skipped: [], linksOnHome: 0, error: '' };
  try {
    const home = await checkPage(context, org.url);
    result.screenshot = (await home.page.screenshot({ type: 'jpeg', quality: 55 })).toString('base64');
    await home.page.close();
    const site = bareHost(new URL(home.url).hostname);
    const pdfLinks = new Map();
    const collectPdfs = links => links.forEach(l => { if (/\.pdf($|[?#])/i.test(l.href) && !pdfLinks.has(l.href)) pdfLinks.set(l.href, l.text); });
    collectPdfs(home.links);
    result.pages.push({ url: home.url, title: home.title, violations: home.violations });

    // Choose a few more pages on the same site, the ones people need most first.
    const seen = new Set([home.url.replace(/[#?].*$/, '').replace(/\/$/, '')]);
    const candidates = [];
    for (const l of home.links) {
      let u; try { u = new URL(l.href); } catch { continue; }
      if (!/^https?:$/.test(u.protocol) || bareHost(u.hostname) !== site) continue;
      if (/\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|zip|mp4|ics)($|[?#])/i.test(u.pathname)) continue;
      const key = (u.origin + u.pathname).replace(/\/$/, '');
      if (seen.has(key)) continue;
      seen.add(key);
      candidates.push({ url: u.origin + u.pathname + u.search, key: KEY_PAGES.test(l.text + ' ' + u.pathname) });
    }
    result.linksOnHome = home.links.length;
    result.sameSiteLinks = candidates.length;
    candidates.sort((a, b) => b.key - a.key);
    for (const c of candidates.slice(0, Math.max(0, config.pagesPerSite - 1))) {
      await sleep(1000); // go easy on small servers
      try {
        const p = await checkPage(context, c.url);
        await p.page.close();
        collectPdfs(p.links);
        result.pages.push({ url: p.url, title: p.title, violations: p.violations });
      } catch (e) { result.skipped.push({ url: c.url, why: String(e.message || e).split('\n')[0] }); }
    }

    result.pdfLinksFound = pdfLinks.size;
    for (const url of Array.from(pdfLinks.keys()).slice(0, config.pdfsPerSite)) {
      try { result.pdfs.push({ ...(await checkPdf(context, url)), linkText: pdfLinks.get(url) }); }
      catch { /* a PDF that cannot be opened is skipped */ }
    }

    // Add the pages together: one line per kind of problem.
    const byRule = new Map();
    for (const p of result.pages) for (const v of p.violations) {
      const r = byRule.get(v.id) || { id: v.id, impact: v.impact, help: v.help, description: v.description, count: 0, pages: 0, example: v.example, examplePage: p.url };
      r.count += v.count; r.pages += 1;
      byRule.set(v.id, r);
    }
    const rank = { critical: 0, serious: 1, moderate: 2, minor: 3 };
    result.issues = Array.from(byRule.values()).sort((a, b) => rank[a.impact] - rank[b.impact] || b.count - a.count);
  } catch (e) {
    result.error = String(e.message || e).split('\n')[0];
  }

  const dir = path.join(OUT, slug(org.name));
  fs.mkdirSync(dir, { recursive: true });
  const { screenshot, ...lean } = result;
  fs.writeFileSync(path.join(dir, 'results.json'), JSON.stringify(lean, null, 2));
  if (!result.error) {
    const html = buildReport(result, config);
    fs.writeFileSync(path.join(dir, 'report.html'), html);
    const page = await context.newPage();
    // Keep the report to one sheet: measure it at the printable width (7.5in) and shrink a little if needed.
    await page.setViewportSize({ width: 720, height: 960 });
    await page.emulateMedia({ media: 'print' });
    await page.setContent(html, { waitUntil: 'load' });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    if (height > 940) await page.evaluate(z => { document.body.style.zoom = z; }, Math.max(0.72, 940 / height));
    await page.pdf({ path: path.join(dir, 'report.pdf'), format: 'Letter', printBackground: true, tagged: true, outline: true });
    await page.close();
  }
  await context.close();
  return result;
}

async function main() {
  const args = process.argv.slice(2);
  const flag = name => { const i = args.indexOf(name); return i === -1 ? null : args[i + 1]; };
  let orgs;
  if (flag('--url')) orgs = [{ name: flag('--name') || new URL(flag('--url')).hostname, type: flag('--type') || '', county: '', url: flag('--url') }];
  else {
    const file = args.find(a => !a.startsWith('--') && a.endsWith('.csv'));
    if (!file) { console.error('Usage: node scan.js prospects.csv [--only N]   or   node scan.js --url URL --name "Name"'); process.exit(1); }
    orgs = parseCsv(fs.readFileSync(file, 'utf8'));
    if (flag('--only')) orgs = orgs.slice(0, Number(flag('--only')));
  }

  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  const queue = orgs.slice();
  const worker = async () => {
    for (let org; (org = queue.shift());) {
      const r = await scanSite(browser, org);
      results.push(r);
      const total = r.issues.reduce((n, i) => n + i.count, 0);
      console.log(r.error ? `FAILED  ${org.name}: ${r.error}` : `done    ${org.name}: ${total} problems of ${r.issues.length} kinds on ${r.pages.length} pages; ${r.pdfs.filter(p => !p.tagged).length}/${r.pdfs.length} PDFs checked are untagged`);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  await browser.close();

  const head = ['name', 'type', 'county', 'url', 'scanned_on', 'pages_checked', 'problems', 'kinds_of_problems', 'critical_or_serious', 'top_problem', 'pdf_links_found', 'pdfs_checked', 'pdfs_untagged', 'error'];
  const lines = orgs.map(o => results.find(r => r.name === o.name && r.url === o.url)).map(r => [
    r.name, r.type, r.county, r.url, r.scannedOn, r.pages.length,
    r.issues.reduce((n, i) => n + i.count, 0), r.issues.length,
    r.issues.filter(i => i.impact === 'critical' || i.impact === 'serious').reduce((n, i) => n + i.count, 0),
    r.issues[0] ? r.issues[0].id : '', r.pdfLinksFound, r.pdfs.length, r.pdfs.filter(p => !p.tagged).length, r.error,
  ].map(csvCell).join(','));
  fs.writeFileSync(path.join(OUT, 'summary.csv'), [head.join(','), ...lines].join('\n') + '\n');
  console.log(`\n${results.filter(r => !r.error).length} of ${orgs.length} scanned. Reports are in ${OUT}`);
}

main().catch(e => { console.error(e); process.exit(1); });
