// Builds the one-page report a clerk or superintendent can read in two minutes.
const PLAIN = require('./plain-language');
const fs = require('fs');
const path = require('path');

// The business logo (assets/logo-mark.png and assets/logo-text.png), built into the report when present.
const logo = name => {
  const file = path.join(__dirname, 'assets', name);
  return fs.existsSync(file) ? 'data:image/png;base64,' + fs.readFileSync(file).toString('base64') : '';
};
const LOGO_MARK = logo('logo-mark.png');
const LOGO_TEXT = logo('logo-text.png');

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : (many || one + 's')}`;
const SEVERITY = { critical: 'Blocks people', serious: 'Serious barrier', moderate: 'Moderate', minor: 'Minor' };

function buildReport(r, config) {
  const total = r.issues.reduce((n, i) => n + i.count, 0);
  const blocking = r.issues.filter(i => i.impact === 'critical' || i.impact === 'serious').reduce((n, i) => n + i.count, 0);
  const top = r.issues.slice(0, 4);
  const untagged = r.pdfs.filter(p => !p.tagged).length;
  const scanned = r.pdfs.filter(p => p.scanned).length;
  const date = new Date(r.scannedOn + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const host = new URL(r.pages[0].url).hostname;

  const issueHtml = top.map(i => {
    const p = PLAIN[i.id] || { title: i.help, who: i.description.replace(/^Ensures?/, 'The standard requires that'), fix: '' };
    return `<li class="issue">
      <div class="issue-head"><h3>${esc(p.title)}</h3><span class="sev sev-${i.impact}">${SEVERITY[i.impact]}</span></div>
      <p><strong>${plural(i.count, 'place')} on ${plural(i.pages, 'page')}.</strong> ${esc(p.who)}</p>
      ${p.fix ? `<p class="fix"><strong>Fix:</strong> ${esc(p.fix)}</p>` : ''}
    </li>`;
  }).join('\n');

  let pdfHtml;
  if (!r.pdfLinksFound) pdfHtml = `<p>No PDF documents were linked from the pages checked.</p>`;
  else if (!r.pdfs.length) pdfHtml = `<p>The pages checked link to ${plural(r.pdfLinksFound, 'PDF document')}. None could be opened for checking.</p>`;
  else pdfHtml = `<p>The pages checked link to <strong>${plural(r.pdfLinksFound, 'PDF document')}</strong>. Of the ${r.pdfs.length} opened, <strong>${untagged} ${untagged === 1 ? 'is' : 'are'} not tagged</strong> for screen readers${scanned ? `, and ${scanned} ${scanned === 1 ? 'appears' : 'appear'} to be a scanned picture with no readable text` : ''}. An untagged PDF is read aloud out of order or not at all. The rule covers documents posted on the website, such as minutes, handbooks and forms.</p>`;

  const more = r.issues.length - top.length;
  const contact = [config.contactName, config.businessName, config.contactEmail, config.contactPhone, config.website].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Website accessibility check: ${esc(r.name)}</title>
<style>
  @page { size: Letter; margin: 0.5in; }
  * { box-sizing: border-box; }
  body { font: 10.5pt/1.38 Arial, Helvetica, sans-serif; color: #1a1a1a; margin: 0; }
  header { display: flex; gap: 14pt; align-items: flex-start; border-bottom: 3pt solid #14406b; padding-bottom: 8pt; }
  header div { flex: 1; }
  .kicker { font-size: 9pt; letter-spacing: .08em; text-transform: uppercase; color: #14406b; font-weight: bold; margin: 0; }
  h1 { font-size: 19pt; line-height: 1.15; margin: 2pt 0 3pt; }
  .meta { margin: 0; color: #444; font-size: 9.5pt; }
  header img { width: 125pt; border: 1pt solid #999; }
  .numbers { display: flex; gap: 8pt; margin: 9pt 0; padding: 0; list-style: none; }
  .numbers li { flex: 1; background: #eef3f8; border-left: 4pt solid #14406b; padding: 6pt 8pt; }
  .numbers b { display: block; font-size: 18pt; line-height: 1.1; }
  .numbers span { font-size: 9pt; }
  h2 { font-size: 12.5pt; color: #14406b; margin: 9pt 0 4pt; }
  ol.issues { list-style: none; margin: 0; padding: 0; }
  .issue { border: 1pt solid #c9d3dd; padding: 5pt 8pt; margin-bottom: 5pt; break-inside: avoid; }
  .issue-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8pt; }
  h3 { font-size: 11pt; margin: 0; }
  .issue p { margin: 2pt 0 0; }
  .sev { font-size: 8.5pt; font-weight: bold; padding: 1pt 6pt; white-space: nowrap; border: 1pt solid; }
  .sev-critical { color: #8a1010; } .sev-serious { color: #8a4a00; } .sev-moderate, .sev-minor { color: #3d4a57; }
  p { margin: 4pt 0; }
  .note { font-size: 9pt; color: #333; border-top: 1pt solid #c9d3dd; margin-top: 8pt; padding-top: 5pt; }
  .note p { margin: 2pt 0; }
  footer { display: flex; align-items: center; gap: 9pt; margin-top: 7pt; padding-top: 6pt; border-top: 3pt solid #14406b; font-size: 9.5pt; }
  footer .mark { height: 40pt; }
  footer .wordmark { height: 26pt; display: block; }
  footer p { margin: 2pt 0 0; }
</style>
</head>
<body>
<header>
  <div>
    <p class="kicker">Free website accessibility check</p>
    <h1>${esc(r.name)}</h1>
    <p class="meta">${esc(host)} &middot; checked ${esc(date)} &middot; ${plural(r.pages.length, 'page')} checked</p>
  </div>
  ${r.screenshot ? `<img src="data:image/jpeg;base64,${r.screenshot}" alt="Picture of the home page of ${esc(host)} on the day it was checked">` : ''}
</header>
<main>
<ul class="numbers">
  <li><b>${total.toLocaleString('en-US')}</b><span>${total === 1 ? 'problem' : 'problems'} found by the automated check</span></li>
  <li><b>${blocking.toLocaleString('en-US')}</b><span>of them block or seriously slow people with disabilities</span></li>
  <li><b>${r.pdfs.length ? `${untagged} of ${r.pdfs.length}` : r.pdfLinksFound}</b><span>${r.pdfs.length ? 'PDFs opened are not readable by a screen reader' : 'PDF documents linked from these pages'}</span></li>
</ul>
<p>A federal rule under Title II of the Americans with Disabilities Act requires the websites, apps and posted documents of public bodies to meet a standard called WCAG 2.1 Level AA. ${esc(config.deadline)} is ${esc(config.deadlineNote)}. This check ran automated tests of that standard on ${plural(r.pages.length, 'public page')} of your website.</p>
<h2>${top.length ? `The ${top.length === 1 ? 'main problem' : top.length + ' main problems'}` : 'Result'}</h2>
${top.length ? `<ol class="issues">\n${issueHtml}\n</ol>` : '<p>The automated check found no problems on the pages checked. A person should still review the site, because automated checks cannot test everything.</p>'}
${more > 0 ? `<p>${plural(more, 'other kind')} of problem ${more === 1 ? 'was' : 'were'} also found. The full list, with the exact place of each one, is available on request at no cost.</p>` : ''}
<h2>Documents (PDFs)</h2>
${pdfHtml}
<div class="note">
  <p><strong>What this check is and is not.</strong> It is an automated test of ${plural(r.pages.length, 'page')}, using the open-source axe-core checker. Automated tests find only part of the accessibility problems on a site; a full review also needs a person using a keyboard and a screen reader. This report is not legal advice and does not say whether the site complies with the law.</p>
  <p>Pages checked: ${r.pages.map(p => esc(p.url.replace(/^https?:\/\//, ''))).join(', ')}</p>
</div>
${contact.length ? `<footer>
  ${LOGO_MARK ? `<img class="mark" src="${LOGO_MARK}" alt="">` : ''}
  <div>
    ${LOGO_TEXT ? `<img class="wordmark" src="${LOGO_TEXT}" alt="${esc(config.businessName)}">` : `<p><strong>${esc(config.businessName)}</strong></p>`}
    <p><strong>Questions, or want the full list?</strong> ${[config.contactName, config.contactEmail, config.contactPhone, config.website].filter(Boolean).map(esc).join(' &middot; ')}</p>
  </div>
</footer>` : ''}
</main>
</body>
</html>`;
}

module.exports = { buildReport };
