/* Markdown + HTML tools (part of text tools). Loaded by tools/text.js. */
(function () {
  'use strict';
  const T = window.MMText;
  const esc = T.esc;
  const md = T.md = {};

  /* ---------------- sanitizer ---------------- */
  const ALLOWED = new Set('a abbr address article aside b bdi bdo big blockquote br caption center cite code col colgroup dd del details dfn div dl dt em figcaption figure font footer h1 h2 h3 h4 h5 h6 header hr i img input ins kbd li main mark nav ol p pre q rp rt ruby s samp section small span strike strong sub summary sup table tbody td tfoot th thead time tr tt u ul var wbr'.split(' '));
  const DROP = new Set('script style iframe object embed form link meta base noscript template svg math frame frameset applet button select textarea title head canvas audio video source track dialog portal'.split(' '));
  const ATTRS = new Set('href src alt title width height colspan rowspan align start reversed type checked disabled id class lang dir datetime cite open scope valign'.split(' '));
  function cleanNode(node) {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 8) { c.remove(); continue; }
      if (c.nodeType !== 1) continue;
      const t = c.tagName.toLowerCase();
      if (DROP.has(t)) { c.remove(); continue; }
      cleanNode(c);
      if (!ALLOWED.has(t)) { c.replaceWith(...c.childNodes); continue; }
      if (t === 'input' && (c.getAttribute('type') || '').toLowerCase() !== 'checkbox') { c.remove(); continue; }
      for (const a of [...c.attributes]) {
        const n = a.name.toLowerCase();
        if (!ATTRS.has(n)) { c.removeAttribute(a.name); continue; }
        if (n === 'href' || n === 'src' || n === 'cite') {
          const v = a.value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
          if (/^(javascript|vbscript|data|file):/.test(v) && !(n === 'src' && /^data:image\/(png|jpe?g|gif|webp|avif);/.test(v))) c.removeAttribute(a.name);
        }
      }
      if (t === 'input') c.setAttribute('disabled', '');
      if (t === 'a' && /^https?:/i.test(c.getAttribute('href') || '')) { c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener noreferrer'); }
    }
  }
  md.sanitize = html => {
    const doc = new DOMParser().parseFromString('<!doctype html><html><body>' + html, 'text/html');
    cleanNode(doc.body);
    return doc.body.innerHTML;
  };

  /* GitHub-style heading anchors */
  const ghSlug = (text, used) => {
    let s = text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
    if (used) { const base = s; let n = used.get(base) || 0; if (n) s = base + '-' + n; used.set(base, n + 1); if (n) used.set(s, 1); }
    return s;
  };
  md.ghSlug = ghSlug;

  /* Optional math: pull $$…$$ and $…$ out (outside code), typeset with KaTeX after Markdown + sanitizing.
     Inline $ must hug its content ($x$ yes, "$5 and $10" no), so prices are left alone. */
  md.extractMath = src => {
    const items = [];
    const put = (tex, display) => 'MMKATEX' + (items.push({ tex, display }) - 1) + 'X';
    const parts = src.split(/(^[ \t]*(?:```|~~~)[^\n]*\n[\s\S]*?(?:\n[ \t]*(?:```|~~~)[ \t]*(?=\n|$)|(?![\s\S]))|`+[^`\n]*?`+)/m);
    const out = parts.map((seg, i) => {
      if (i % 2) return seg; // code: leave as is
      seg = seg.replace(/(^|[^\\])\$\$([\s\S]+?)\$\$/g, (m, pre, tex) => pre + (/\n\s*\n/.test(tex) ? m.slice(pre.length) : put(tex, true)));
      seg = seg.replace(/(^|[^\\$])\$(?![\s$])((?:\\\$|[^$\n])+?)(?<![\s\\])\$(?![\d$])/g, (m, pre, tex) => pre + put(tex, false));
      return seg;
    }).join('');
    return { src: out, items };
  };
  md.fillMath = (html, items, katex, mode) => {
    const one = it => { try { return katex.renderToString(it.tex.replace(/\\\$/g, '\\$'), { displayMode: it.display, throwOnError: false, strict: 'ignore', trust: false, output: mode === 'mathml' ? 'mathml' : 'htmlAndMathml' }); } catch { return esc((it.display ? '$$' : '$') + it.tex + (it.display ? '$$' : '$')); } };
    html = html.replace(/<p>\s*MMKATEX(\d+)X\s*<\/p>/g, (m, n) => items[n] && items[n].display ? `<div class="mdk">${one(items[n])}</div>` : m);
    return html.replace(/MMKATEX(\d+)X/g, (m, n) => items[n] ? (items[n].display ? `<span class="mdk">${one(items[n])}</span>` : one(items[n])) : m);
  };

  md.render = async (h, src, opts = {}) => {
    const marked = await h.vendor('marked');
    let math = null, katex = null;
    if (opts.math) { katex = await T.loadKatex(h); if (katex) { math = md.extractMath(src); src = math.src; } }
    const raw = marked.parse(src, { gfm: true, breaks: !!opts.breaks, async: false });
    let html = md.sanitize(raw);
    if (opts.ids !== false) {
      const doc = new DOMParser().parseFromString('<body>' + html, 'text/html');
      const used = new Map();
      doc.body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(x => { if (!x.id) x.id = ghSlug(x.textContent, used); });
      html = doc.body.innerHTML;
    }
    if (math && math.items.length) html = md.fillMath(html, math.items, katex, opts.math);
    return html;
  };
  /** checkbox for the KaTeX math option, remembered in this browser (off by default: $ is common in prices) */
  md.mathToggle = h => {
    let on = false; try { on = localStorage.getItem('mm-md-math') === '1'; } catch {}
    const c = h.check('Math with $…$ (KaTeX)', on);
    c.title = 'Typeset $x^2$ and $$display$$ math. Off by default so dollar amounts stay as text.';
    c.input.addEventListener('change', () => { try { localStorage.setItem('mm-md-math', c.input.checked ? '1' : '0'); } catch {} });
    return c;
  };
  // saved / printed pages: math as MathML so the file needs no fonts; KaTeX HTML needs its stylesheet
  const MATH_CSS = '.mdk{display:block;text-align:center;margin:1em 0;overflow-x:auto}math[display=block]{margin:.2em 0}';

  const DOC_CSS = `body{font:16px/1.65 system-ui,-apple-system,'Segoe UI',sans-serif;max-width:820px;margin:40px auto;padding:0 20px;color:#1f1f29}
h1,h2{border-bottom:1px solid #ddd;padding-bottom:.2em}pre{background:#f5f3fa;padding:12px;border-radius:8px;overflow:auto}
code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:#f5f3fa;padding:.1em .3em;border-radius:4px}pre code{background:none;padding:0}
blockquote{margin:0 0 1em;padding:.2em 1em;border-left:4px solid #e0b000;background:#fffbea}table{border-collapse:collapse}th,td{border:1px solid #ccc;padding:5px 10px}th{background:#f4f0ff}img{max-width:100%}`;
  md.fullDoc = (body, title = 'Document', math = false) => `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<style>\n${DOC_CSS}${math ? '\n' + MATH_CSS : ''}\n</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
  const titleOf = src => { const m = src.match(/^#{1,2}\s+(.+)$/m); return m ? m[1].replace(/[*_`#[\]]/g, '').trim() : 'Document'; };

  const SAMPLE_MD = `# My Science Report 🔬

Write **bold**, _italic_, ~~strikethrough~~ and \`inline code\`.

## Steps
1. Ask a question
2. Make a hypothesis
3. Test it!

- [x] Gather materials
- [ ] Record results

> "Science is a way of thinking." Carl Sagan

| Plant | Water | Height |
|-------|:-----:|-------:|
| A     | Daily | 12 cm  |
| B     | Weekly| 7 cm   |

\`\`\`js
console.log('Hello, world!');
\`\`\`

[Visit the library](https://example.com)
`;

  /* ---------------- Markdown editor ---------------- */
  md['markdown-editor'] = async (root, h) => {
    T.css();
    const KEY = 'mm-text-md-editor';
    const ta = h.textarea({ class: 'mm-input mm-ta tx-pane', spellcheck: true, style: 'resize:none' });
    let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
    ta.value = saved ?? SAMPLE_MD;
    const prev = h.el('div', { class: 'tx-md tx-pane mm-card', style: 'box-shadow:none' });
    const info = h.el('span', { class: 'mm-muted', style: 'font-size:13px' });
    const breaks = h.check('Line breaks as typed', false), mathOn = md.mathToggle(h);
    let html = '', exportHtml = '';
    const run = async () => {
      const m = mathOn.input.checked;
      html = await md.render(h, ta.value, { breaks: breaks.input.checked, math: m ? 'html' : null });
      exportHtml = m ? await md.render(h, ta.value, { breaks: breaks.input.checked, math: 'mathml' }) : html;
      prev.innerHTML = html;
      const w = T.wordsOf(ta.value).length; info.textContent = `${w} words · ${ta.value.length} characters · saved in this browser`;
      try { localStorage.setItem(KEY, ta.value); } catch {}
    };
    const deb = h.debounce(run, 150);
    ta.addEventListener('input', deb);
    breaks.input.addEventListener('change', run); mathOn.input.addEventListener('change', run);
    const wrap = (before, after = before, ph = 'text') => {
      const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e) || ph;
      ta.setRangeText(before + sel + after, s, e, 'select');
      ta.selectionStart = s + before.length; ta.selectionEnd = s + before.length + sel.length;
      ta.focus(); run();
    };
    const linePrefix = (fn) => {
      const v = ta.value; let s = v.lastIndexOf('\n', ta.selectionStart - 1) + 1; let e = v.indexOf('\n', ta.selectionEnd); if (e < 0) e = v.length;
      const block = v.slice(s, e).split('\n').map(fn).join('\n');
      ta.setRangeText(block, s, e, 'select'); ta.focus(); run();
    };
    const insert = txt => { ta.setRangeText(txt, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); run(); };
    const B = (label, title, fn) => { const b = h.btn(label, fn, 'small'); b.title = title; return b; };
    const toolbar = h.el('div', { class: 'tx-toolbar' },
      B('B', 'Bold (Ctrl+B)', () => wrap('**')), B('I', 'Italic (Ctrl+I)', () => wrap('_')), B('S\u0336', 'Strikethrough', () => wrap('~~')),
      B('H1', 'Heading 1', () => linePrefix(l => '# ' + l.replace(/^#+\s*/, ''))), B('H2', 'Heading 2', () => linePrefix(l => '## ' + l.replace(/^#+\s*/, ''))), B('H3', 'Heading 3', () => linePrefix(l => '### ' + l.replace(/^#+\s*/, ''))),
      B('• List', 'Bulleted list', () => linePrefix(l => '- ' + l)), B('1. List', 'Numbered list', () => { let i = 1; linePrefix(l => (i++) + '. ' + l); }), B('☑ Task', 'Checklist', () => linePrefix(l => '- [ ] ' + l)),
      B('❝ Quote', 'Quote', () => linePrefix(l => '> ' + l)), B('</>', 'Inline code', () => wrap('`')), B('Code block', 'Code block', () => wrap('\n```\n', '\n```\n', 'code here')),
      B('🔗 Link', 'Link (Ctrl+K)', () => wrap('[', '](https://)', 'link text')), B('🖼 Image', 'Image', () => wrap('![', '](https://example.com/picture.png)', 'description')),
      B('▦ Table', 'Table', () => insert('\n| Column 1 | Column 2 |\n|----------|----------|\n| Cell     | Cell     |\n')), B('―', 'Divider', () => insert('\n\n---\n\n')));
    ta.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey)) { if (e.key === 'Tab') { e.preventDefault(); insert('  '); } return; }
      const k = e.key.toLowerCase();
      if (k === 'b') { e.preventDefault(); wrap('**'); } else if (k === 'i') { e.preventDefault(); wrap('_'); } else if (k === 'k') { e.preventDefault(); wrap('[', '](https://)', 'link text'); }
    });
    ta.addEventListener('scroll', () => { const r = ta.scrollTop / Math.max(1, ta.scrollHeight - ta.clientHeight); prev.scrollTop = r * (prev.scrollHeight - prev.clientHeight); });
    const name = () => T.slugify(titleOf(ta.value)) || 'document';
    root.append(h.card(toolbar, h.el('div', { class: 'tx-split' }, ta, prev),
      h.el('div', { class: 'mm-row', style: 'margin-top:10px;align-items:center' },
        T.openBtn(h, t => { ta.value = t; run(); }, '.md,.markdown,.txt,text/*'),
        h.downloadBtn(() => ta.value, () => name() + '.md', '💾 Save .md', 'text/markdown'),
        h.downloadBtn(() => md.fullDoc(exportHtml, titleOf(ta.value), exportHtml !== html), () => name() + '.html', '🌐 Save .html', 'text/html'),
        h.copyBtn(() => exportHtml, 'Copy HTML'), breaks, mathOn,
        h.btn('New', () => { if (!ta.value || confirm('Start a new empty document? Your current text will be cleared.')) { ta.value = ''; run(); ta.focus(); } }, 'danger'), info)),
      h.note('🔒 Your document is saved only in this browser. The preview is sanitized: scripts and event handlers are removed.'));
    await run();
  };

  /* ---------------- Markdown preview ---------------- */
  md['markdown-preview'] = async (root, h) => {
    T.css();
    const prev = h.el('div', { class: 'tx-md' });
    const ta = h.textarea({ rows: 8, placeholder: 'Paste Markdown here, or drop a .md file above' });
    ta.value = SAMPLE_MD;
    let html = '', exportHtml = '', fname = 'document';
    const mathOn = md.mathToggle(h);
    const run = async () => {
      const m = mathOn.input.checked;
      html = await md.render(h, ta.value, { math: m ? 'html' : null }); exportHtml = m ? await md.render(h, ta.value, { math: 'mathml' }) : html;
      prev.innerHTML = html || '<p class="mm-muted">Nothing to show yet.</p>';
    };
    mathOn.input.addEventListener('change', run);
    const drop = h.drop({ accept: '.md,.markdown,.txt,text/markdown,text/plain', label: 'Drop a Markdown file', onFiles: async ([f]) => { ta.value = await f.text(); fname = h.baseName(f.name); src.open = false; await run(); h.toast('Opened ' + f.name); } });
    const src = h.el('details', null, h.el('summary', { style: 'cursor:pointer;font-weight:700' }, '✏️ Edit the Markdown source'), ta);
    ta.addEventListener('input', h.debounce(run, 150));
    const printBtn = h.btn('🖨 Print / Save as PDF', () => {
      const w = window.open('', '_blank'); if (!w) return h.toast('Allow pop-ups to print', 'err');
      w.document.write(md.fullDoc(exportHtml, fname, exportHtml !== html)); w.document.close(); setTimeout(() => w.print(), 300);
    });
    root.append(drop, h.card(src), h.el('div', { class: 'mm-row', style: 'align-items:center' }, h.downloadBtn(() => md.fullDoc(exportHtml, fname, exportHtml !== html), () => fname + '.html', '🌐 Save as .html', 'text/html'), printBtn, h.copyBtn(() => exportHtml, 'Copy HTML'), mathOn),
      h.el('div', { class: 'mm-card', style: 'padding:28px 34px' }, prev));
    await run();
  };

  /* ---------------- Markdown -> HTML ---------------- */
  md['markdown-to-html'] = async (root, h) => {
    const full = h.check('Full HTML page (with <head> and styles)', false), breaks = h.check('Line breaks as typed', false), ids = h.check('Add heading ids', true);
    const prev = h.el('div', { class: 'tx-md' });
    await h.vendor('marked');
    const marked = window.marked;
    T.io(root, h, {
      sample: SAMPLE_MD, controls: [full, breaks, ids], inLabel: '📝 Markdown', outLabel: '🌐 HTML', outName: 'document.html',
      bottom: h.section('👀 Preview', prev),
      run: text => {
        let html = md.sanitize(marked.parse(text, { gfm: true, breaks: breaks.input.checked, async: false }));
        if (ids.input.checked) { const d = new DOMParser().parseFromString('<body>' + html, 'text/html'); const used = new Map(); d.body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(x => x.id = ghSlug(x.textContent, used)); html = d.body.innerHTML; }
        prev.innerHTML = html;
        return { text: full.input.checked ? md.fullDoc(html, titleOf(text)) : html, info: 'Sanitized: scripts, iframes and on* handlers are removed.' };
      },
    });
  };

  /* ---------------- HTML -> Markdown (DOM walker) ---------------- */
  md.htmlToMd = (html, o = {}) => {
    const bullet = o.bullet || '-', emC = o.em || '_', strongC = o.strong || '**', fence = o.fence || '```';
    const doc = new DOMParser().parseFromString('<!doctype html><body>' + md.sanitize(html), 'text/html');
    const escText = s => s.replace(/([\\`*_[\]])/g, '\\$1').replace(/^(\s*)([#>+-]|\d+\.)(?=\s)/, '$1\\$2');
    const BLOCK = new Set(['P', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'MAIN', 'ASIDE', 'NAV', 'FIGURE', 'FIGCAPTION', 'ADDRESS', 'CENTER', 'DETAILS', 'SUMMARY']);
    const block = s => { s = s.trim(); return s ? '\n\n' + s + '\n\n' : ''; };
    const inlineCode = t => { const runs = t.match(/`+/g) || []; const n = runs.reduce((a, r) => Math.max(a, r.length), 0) + 1; const f = '`'.repeat(n); return f + (/^`|`$/.test(t) ? ' ' + t + ' ' : t) + f; };
    const wrapInline = (mark, s) => { const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? m[1] + mark + m[2] + mark + m[3] : s; };
    function list(el, depth) {
      const ordered = el.tagName === 'OL';
      let n = parseInt(el.getAttribute('start') || '1', 10) || 1;
      const items = [];
      for (const li of el.children) {
        if (li.tagName !== 'LI') continue;
        const marker = ordered ? (n++) + '. ' : bullet + ' ';
        let content = '';
        const cb = li.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]');
        for (const c of li.childNodes) content += walk(c, depth + 1);
        content = content.replace(/^\s+|\s+$/g, '').replace(/\n{3,}/g, '\n\n');
        if (cb) content = (cb.hasAttribute('checked') ? '[x] ' : '[ ] ') + content.replace(/^\[[ x]\]\s*/, '');
        const pad = ' '.repeat(marker.length);
        items.push(marker + content.split('\n').map((l, i) => i && l ? pad + l : l).join('\n'));
      }
      const loose = [...el.children].some(li => li.querySelector(':scope > p'));
      return '\n\n' + items.join(loose ? '\n\n' : '\n') + '\n\n';
    }
    function table(el) {
      const rows = [...el.querySelectorAll('tr')].filter(r => r.closest('table') === el);
      if (!rows.length) return '';
      const cells = rows.map(r => [...r.children].filter(c => /^T[DH]$/.test(c.tagName)).map(c => inner(c).replace(/\n+/g, ' ').replace(/\|/g, '\\|').trim()));
      const cols = Math.max(...cells.map(r => r.length));
      cells.forEach(r => { while (r.length < cols) r.push(''); });
      const first = [...rows[0].children];
      const al = first.map(c => (c.getAttribute('align') || c.style.textAlign || '').toLowerCase());
      while (al.length < cols) al.push('');
      const w = Array.from({ length: cols }, (_, i) => Math.max(3, ...cells.map(r => [...r[i]].length)));
      const line = r => '| ' + r.map((c, i) => c + ' '.repeat(w[i] - [...c].length)).join(' | ') + ' |';
      const sep = '| ' + w.map((n, i) => al[i] === 'center' ? ':' + '-'.repeat(n - 2) + ':' : al[i] === 'right' ? '-'.repeat(n - 1) + ':' : al[i] === 'left' ? ':' + '-'.repeat(n - 1) : '-'.repeat(n)).join(' | ') + ' |';
      const caption = el.querySelector('caption');
      return '\n\n' + (caption ? '**' + caption.textContent.trim() + '**\n\n' : '') + [line(cells[0]), sep, ...cells.slice(1).map(line)].join('\n') + '\n\n';
    }
    const inner = (el, depth = 0) => { let s = ''; for (const c of el.childNodes) s += walk(c, depth); return s; };
    function walk(n, depth = 0) {
      if (n.nodeType === 3) {
        if (n.parentElement && n.parentElement.closest('pre')) return n.data;
        const t = n.data.replace(/\s+/g, ' ');
        return escText(t);
      }
      if (n.nodeType !== 1) return '';
      const tg = n.tagName;
      if (/^H[1-6]$/.test(tg)) { const lvl = +tg[1]; const t = inner(n).replace(/\s+/g, ' ').trim(); return t ? '\n\n' + '#'.repeat(lvl) + ' ' + t + '\n\n' : ''; }
      if (BLOCK.has(tg)) return block(inner(n, depth));
      switch (tg) {
        case 'BR': return '  \n';
        case 'HR': return '\n\n---\n\n';
        case 'STRONG': case 'B': return wrapInline(strongC, inner(n));
        case 'EM': case 'I': case 'CITE': case 'DFN': return wrapInline(emC, inner(n));
        case 'DEL': case 'S': case 'STRIKE': return wrapInline('~~', inner(n));
        case 'CODE': case 'KBD': case 'SAMP': case 'TT': return n.closest('pre') ? n.textContent : inlineCode(n.textContent);
        case 'PRE': {
          const code = n.querySelector('code'); const lang = ((code || n).className.match(/(?:language|lang)-([\w+#-]+)/) || [])[1] || '';
          const txt = n.textContent.replace(/\n$/, '');
          const f = txt.includes(fence) ? fence + '`' : fence;
          return '\n\n' + f + lang + '\n' + txt + '\n' + f + '\n\n';
        }
        case 'A': {
          const href = n.getAttribute('href'); const t = inner(n).trim();
          if (!href) return t;
          if (t === href || t === href.replace(/^mailto:/, '')) return '<' + href + '>';
          const title = n.getAttribute('title');
          return '[' + (t || href) + '](' + href.replace(/ /g, '%20').replace(/\)/g, '%29') + (title ? ' "' + title.replace(/"/g, '\\"') + '"' : '') + ')';
        }
        case 'IMG': {
          const src = n.getAttribute('src'); if (!src) return '';
          const title = n.getAttribute('title');
          return '![' + (n.getAttribute('alt') || '').replace(/[[\]]/g, '') + '](' + src.replace(/ /g, '%20') + (title ? ' "' + title + '"' : '') + ')';
        }
        case 'UL': case 'OL': return list(n, depth);
        case 'LI': return '\n' + bullet + ' ' + inner(n).trim() + '\n';
        case 'BLOCKQUOTE': { const c = inner(n, depth).trim().replace(/\n{3,}/g, '\n\n'); return '\n\n' + c.split('\n').map(l => l ? '> ' + l : '>').join('\n') + '\n\n'; }
        case 'TABLE': return table(n);
        case 'DL': return block(inner(n));
        case 'DT': return '\n\n**' + inner(n).trim() + '**\n';
        case 'DD': return '\n: ' + inner(n).trim() + '\n';
        case 'INPUT': return '';
        case 'SUP': case 'SUB': case 'U': case 'MARK': case 'INS': { const t = tg.toLowerCase(); return '<' + t + '>' + inner(n) + '</' + t + '>'; }
        default: return inner(n, depth);
      }
    }
    let out = walk(doc.body);
    out = out.replace(/[ \t]+\n/g, m => m.startsWith('  ') && m.length === 3 ? m : '\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\s+$/g, '');
    out = out.split('\n').map(l => l.replace(/^ (?=[^ ])/, '')).join('\n');
    return out + '\n';
  };

  md['html-to-markdown'] = async (root, h) => {
    const bullet = h.select([['-', '- dash'], ['*', '* star'], ['+', '+ plus']], '-'), em = h.select([['_', '_italic_'], ['*', '*italic*']], '_'), strong = h.select([['**', '**bold**'], ['__', '__bold__']], '**');
    const rich = h.check('When I paste from a web page, use its formatting', true);
    const t = T.io(root, h, {
      sample: '<h1>Class News</h1>\n<p>Welcome back! Here is <strong>what is new</strong> this week, with <a href="https://example.com">a link</a> and <code>code</code>.</p>\n<ul><li>Science fair on <em>Friday</em></li><li>Library books due\n<ol><li>Fiction</li><li>Non-fiction</li></ol></li></ul>\n<blockquote><p>Be curious.</p></blockquote>\n<table><tr><th>Day</th><th align="right">Room</th></tr><tr><td>Mon</td><td align="right">204</td></tr></table>\n<pre><code class="language-python">print("hi")</code></pre>\n<img src="photo.png" alt="Our class photo">\n<script>alert(1)</script>',
      controls: [h.field('Bullets', bullet), h.field('Italic', em), h.field('Bold', strong), rich], inLabel: '🧾 HTML (or paste from a web page)', outLabel: '📝 Markdown', outName: 'converted.md',
      run: text => ({ text: text.trim() ? md.htmlToMd(text, { bullet: bullet.value, em: em.value, strong: strong.value }) : '' }),
    });
    t.inp.addEventListener('paste', e => {
      if (!rich.input.checked) return;
      const html = e.clipboardData && e.clipboardData.getData('text/html');
      if (html) { e.preventDefault(); t.inp.setRangeText(html, t.inp.selectionStart, t.inp.selectionEnd, 'end'); t.run(); h.toast('Pasted the formatted HTML ✨'); }
    });
  };

  /* ---------------- shared: split markdown into lines, skipping code ---------------- */
  function mdHeadings(src) {
    const ls = src.replace(/\r\n?/g, '\n').split('\n'); const out = []; let fence = null;
    for (let i = 0; i < ls.length; i++) {
      const l = ls[i];
      const f = l.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (f) { if (!fence) fence = f[1][0].repeat(f[1].length); else if (l.trim().startsWith(fence)) fence = null; continue; }
      if (fence) continue;
      let m = l.match(/^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
      if (m) { out.push({ level: m[1].length, text: m[2], line: i }); continue; }
      if (i + 1 < ls.length && l.trim() && !/^\s{0,3}([-*_>]|\d+\.)\s/.test(l) && /^\s{0,3}(=+|-+)\s*$/.test(ls[i + 1]) && (i === 0 || !ls[i - 1].trim() || true)) {
        if (/^\s{0,3}-+\s*$/.test(ls[i + 1]) && (i > 0 && ls[i - 1].trim() && !/^#/.test(ls[i - 1]))) continue;
        out.push({ level: ls[i + 1].trim()[0] === '=' ? 1 : 2, text: l.trim(), line: i, setext: true }); i++;
      }
    }
    return out;
  }
  const plainHeading = t => t.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/(\*\*|__|\*|_|~~)(.+?)\1/g, '$2').trim();
  const slugText = t => plainHeading(t).replace(/`/g, '');

  md['markdown-toc'] = async (root, h) => {
    const minL = h.select([['1', 'H1'], ['2', 'H2'], ['3', 'H3']], '2'), maxL = h.select([['2', 'H2'], ['3', 'H3'], ['4', 'H4'], ['5', 'H5'], ['6', 'H6']], '3');
    const style = h.select([['-', '- bullets'], ['*', '* bullets'], ['1.', '1. numbers']], '-'), indent = h.select([['2', '2 spaces'], ['4', '4 spaces']], '2');
    const mode = h.select([['toc', 'Just the table of contents'], ['insert', 'Whole document with the TOC inserted']], 'toc');
    const title = h.input({ value: 'Table of Contents' });
    T.io(root, h, {
      sample: '# Robotics Club Handbook\n\n## Getting Started\n\n### What to Bring\n\n### Safety Rules\n\n## Building Your Robot\n\n### Motors & Sensors\n\n### Coding the Brain\n\n## FAQ\n\n## Getting Started\n',
      controls: [h.field('From', minL), h.field('To', maxL), h.field('Style', style), h.field('Indent', indent), h.field('Heading above TOC (blank = none)', title), h.field('Output', mode)],
      inLabel: '📝 Markdown', outLabel: '📑 Table of contents', outName: () => mode.value === 'insert' ? 'document-with-toc.md' : 'toc.md',
      run: text => {
        const hs = mdHeadings(text); const used = new Map();
        const lo = +minL.value, hi = Math.max(lo, +maxL.value);
        const items = [];
        const counters = [];
        for (const hd of hs) {
          const slug = ghSlug(slugText(hd.text), used);
          if (hd.level < lo || hd.level > hi) continue;
          if (title.value && plainHeading(hd.text) === title.value.trim()) continue;
          const d = hd.level - lo;
          counters.length = d + 1; counters[d] = (counters[d] || 0) + 1;
          const mark = style.value === '1.' ? counters[d] + '.' : style.value;
          items.push(' '.repeat(d * +indent.value) + mark + ' [' + plainHeading(hd.text) + '](#' + slug + ')');
        }
        const toc = (title.value.trim() ? '## ' + title.value.trim() + '\n\n' : '') + items.join('\n');
        if (!items.length) return { text: '', warn: hs.length ? 'No headings in the chosen level range.' : 'No headings found. Headings start with # in Markdown.' };
        if (mode.value === 'insert') {
          const ls = text.split('\n');
          const marker = ls.findIndex(l => /<!--\s*toc\s*-->/i.test(l));
          let at;
          if (marker >= 0) { ls.splice(marker, 1, '<!-- toc -->', toc, '<!-- tocstop -->'); return { text: ls.join('\n'), info: 'Inserted at the <!-- toc --> marker.' }; }
          const first = hs.find(x => x.level === 1);
          at = first ? first.line + (first.setext ? 2 : 1) : 0;
          ls.splice(at, 0, '', toc, '');
          return { text: ls.join('\n').replace(/\n{3,}/g, '\n\n'), info: 'Inserted after the first title. Tip: put <!-- toc --> where you want it.' };
        }
        return { text: toc, info: items.length + ' entries' };
      },
    });
  };

  /* ---------------- Markdown link extractor ---------------- */
  function maskCode(src) {
    // replace code (fenced and inline) with spaces so positions/lines stay the same
    return src.replace(/^(\s{0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:\n\s{0,3}\2[^\n]*|$)/gm, m => m.replace(/[^\n]/g, ' ')).replace(/(`+)([^`\n]|[^`\n][\s\S]*?[^`\n])\1(?!`)/g, m => m.replace(/[^\n]/g, ' '));
  }
  md.extractLinks = src => {
    const s = maskCode(src.replace(/\r\n?/g, '\n'));
    const lineAt = i => s.slice(0, i).split('\n').length;
    const out = [], taken = [];
    const add = (type, text, url, idx, len, title) => { out.push({ type, text, url, line: lineAt(idx), title: title || '' }); taken.push([idx, idx + len]); };
    const free = (i) => !taken.some(([a, b]) => i >= a && i < b);
    for (const m of s.matchAll(/!\[([^\]]*)\]\(\s*<?([^\s)>]+)>?(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)/g)) add('Image', src.substr(m.index + 2, m[1].length), m[2], m.index, m[0].length, m[3] || m[4]);
    for (const m of s.matchAll(/\[([^\]]*)\]\(\s*<?([^\s)>]+)>?(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*\)/g)) if (free(m.index)) add('Link', m[1], m[2], m.index, m[0].length, m[3] || m[4]);
    const defs = {};
    for (const m of s.matchAll(/^\s{0,3}\[([^\]]+)\]:\s*<?(\S+?)>?(?:\s+["'(](.*?)["')])?\s*$/gm)) { defs[m[1].toLowerCase()] = m[2]; add('Reference definition', m[1], m[2], m.index, m[0].length, m[3]); }
    for (const m of s.matchAll(/(!?)\[([^\]]+)\]\[([^\]]*)\]/g)) if (free(m.index)) { const id = (m[3] || m[2]).toLowerCase(); add(m[1] ? 'Image (reference)' : 'Link (reference)', m[2], defs[id] || '(missing: [' + id + '])', m.index, m[0].length); }
    for (const m of s.matchAll(/<((?:https?|ftp|mailto):[^>\s]+)>/gi)) if (free(m.index)) add('Autolink', m[1], m[1], m.index, m[0].length);
    for (const m of s.matchAll(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) if (free(m.index)) add('HTML link', m[2].replace(/<[^>]+>/g, ''), m[1], m.index, m[0].length);
    for (const m of s.matchAll(/<img\s[^>]*src=["']([^"']+)["'][^>]*>/gi)) if (free(m.index)) add('HTML image', (m[0].match(/alt=["']([^"']*)/i) || [])[1] || '', m[1], m.index, m[0].length);
    for (const m of s.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>()"'`\]]+[^\s<>()"'`\].,;:!?]/gi)) if (free(m.index)) add('Bare URL', '', m[0], m.index, m[0].length);
    out.sort((a, b) => a.line - b.line);
    out.forEach(o => { o.kind = /^#/.test(o.url) ? 'Anchor' : /^mailto:/i.test(o.url) ? 'Email' : /^(https?:|ftp:|www\.)/i.test(o.url) ? 'External' : /^\(missing/.test(o.url) ? 'Broken' : 'Relative'; });
    return out;
  };
  md['markdown-link-extractor'] = async (root, h) => {
    T.css();
    const ta = h.textarea({ rows: 12 });
    ta.value = '# Resources\n\nRead the [style guide](https://example.com/style "Style Guide") and our [notes](./notes.md).\n\n![Diagram](images/diagram.png)\n\nJump to [FAQ](#faq). Email <mailto:office@example.com>.\n\nSee [the docs][docs] and [missing link][nope].\n\nBare link: https://example.org/page\n\n`[not a link](inside-code)`\n\n[docs]: https://docs.example.com';
    const filter = h.select([['all', 'Everything'], ['link', 'Links only'], ['image', 'Images only'], ['External', 'External URLs'], ['Relative', 'Relative paths'], ['Anchor', '#anchors']], 'all');
    const uniq = h.check('Unique URLs only', false);
    const stats = h.stats([]); const tbl = h.el('div');
    let rows = [];
    const run = () => {
      let all = md.extractLinks(ta.value);
      const f = filter.value;
      rows = all.filter(r => f === 'all' || (f === 'link' ? !/Image/i.test(r.type) : f === 'image' ? /Image/i.test(r.type) : r.kind === f));
      if (uniq.input.checked) { const seen = new Set(); rows = rows.filter(r => !seen.has(r.url) && seen.add(r.url)); }
      const urls = all.map(r => r.url); const dups = urls.length - new Set(urls).size;
      stats.set([['Total', all.length], ['Links', all.filter(r => !/Image/.test(r.type) && r.type !== 'Reference definition').length], ['Images', all.filter(r => /Image/i.test(r.type)).length], ['External', all.filter(r => r.kind === 'External').length], ['Duplicates', dups], ['Broken refs', all.filter(r => r.kind === 'Broken').length]]);
      tbl.innerHTML = '';
      tbl.append(rows.length ? h.table(['Line', 'Type', 'Text', 'URL', 'Kind'], rows.map(r => [r.line, r.type, r.text, r.url, r.kind])) : h.note('No links found.', 'warn'));
    };
    const csv = () => ['line,type,text,url,kind', ...rows.map(r => [r.line, r.type, r.text, r.url, r.kind].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','))].join('\n');
    ta.addEventListener('input', h.debounce(run, 150));
    const ctl = h.el('div', { class: 'mm-row' }, h.field('Show', filter), uniq);
    ctl.addEventListener('change', run);
    root.append(h.section('📝 Markdown', ta, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, T.openBtn(h, t => { ta.value = t; run(); }, '.md,.markdown,.txt,text/*'))),
      stats, h.section('🔗 Links found', ctl, h.el('div', { style: 'height:10px' }), tbl,
        h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.copyBtn(() => rows.map(r => r.url).join('\n'), 'Copy URLs'), h.copyBtn(csv, 'Copy as CSV'), h.downloadBtn(csv, 'markdown-links.csv', 'Download CSV', 'text/csv'))));
    run();
  };

  /* ---------------- Markdown formatter ---------------- */
  md.format = (src, o = {}) => {
    const bullet = o.bullet || '-';
    const ls = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    const out = [];
    let fence = null;
    const isTableSep = l => /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)+\|?\s*$/.test(l) || /^\s*\|\s*:?-{1,}:?\s*\|\s*$/.test(l);
    const kind = l => {
      if (!l.trim()) return 'blank';
      if (/^\s{0,3}#{1,6}(\s|$|(?=[A-Z0-9][^#\n]*\s))/.test(l)) return 'heading';
      if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(l)) return 'hr';
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) return 'list';
      if (/^\s{0,3}>/.test(l)) return 'quote';
      if (/^\s*\|/.test(l)) return 'table';
      return 'para';
    };
    const olCount = [];
    for (let i = 0; i < ls.length; i++) {
      let l = ls[i];
      const f = l.match(/^(\s{0,3})(`{3,}|~{3,})(.*)$/);
      if (fence) { out.push(l); if (f && f[2][0] === fence[0] && f[2].length >= fence.length && !f[3].trim()) { out[out.length - 1] = fence[0] === '~' && o.fences ? '`'.repeat(fence.length) : l.trim(); fence = null; out.push(''); } continue; }
      if (f) { fence = f[2]; if (out.length && out[out.length - 1] !== '') out.push(''); out.push((o.fences && f[2][0] === '~' ? '`'.repeat(f[2].length) : f[2]) + f[3].trim()); continue; }
      // setext headings
      if (o.atx !== false && l.trim() && kind(l) === 'para' && i + 1 < ls.length && /^\s{0,3}(=+|-+)\s*$/.test(ls[i + 1]) && (i === 0 || !ls[i - 1].trim() || kind(ls[i - 1]) !== 'para')) {
        l = (ls[i + 1].trim()[0] === '=' ? '# ' : '## ') + l.trim(); i++;
      }
      const k = kind(l);
      if (k === 'heading') {
        const m = l.match(/^\s*(#{1,6})\s*(.*?)\s*#*\s*$/);
        l = m[1] + ' ' + m[2];
        if (out.length && out[out.length - 1] !== '') out.push('');
        out.push(l.trimEnd()); out.push(''); continue;
      }
      if (k === 'hr') { if (out.length && out[out.length - 1] !== '') out.push(''); out.push('---', ''); continue; }
      if (k === 'blank') { if (out.length && out[out.length - 1] !== '') out.push(''); olCount.length = 0; continue; }
      if (k === 'list') {
        const m = l.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        const ind = Math.round(m[1].length / 2) * 2;
        const depth = ind / 2;
        let marker;
        if (/\d/.test(m[2])) { olCount.length = depth + 1; olCount[depth] = o.renumber ? (olCount[depth] || 0) + 1 : parseInt(m[2], 10); marker = olCount[depth] + '.'; }
        else { olCount.length = depth; marker = bullet; }
        const prevK = out.length ? kind(out[out.length - 1]) : 'blank';
        if (prevK === 'para' || prevK === 'quote' || prevK === 'table') out.push('');
        out.push(' '.repeat(ind) + marker + ' ' + m[3].replace(/\s+$/, keepBreak(m[3])));
        continue;
      }
      if (k === 'table' && i + 1 < ls.length && isTableSep(ls[i + 1])) {
        const rows = []; let j = i;
        while (j < ls.length && /^\s*\|?.*\|/.test(ls[j]) && ls[j].trim()) { rows.push(ls[j]); j++; }
        if (out.length && out[out.length - 1] !== '') out.push('');
        out.push(...(o.tables !== false ? prettyTable(rows) : rows.map(r => r.trim())), '');
        i = j - 1; continue;
      }
      if (k === 'quote') { l = l.replace(/^\s{0,3}>\s?/, '> ').replace(/^> $/, '>'); const prevK = out.length ? kind(out[out.length - 1]) : 'blank'; if (prevK !== 'quote' && prevK !== 'blank') out.push(''); out.push(l.trimEnd()); continue; }
      const prevK = out.length ? kind(out[out.length - 1]) : 'blank';
      if (prevK === 'list' && !/^\s{2,}/.test(l)) out.push('');
      out.push(l.replace(/\s+$/, keepBreak(l)));
    }
    function keepBreak(s) { return o.hardBreaks !== false && / {2,}$/.test(s) ? '  ' : ''; }
    let text = out.join('\n');
    if (o.emph) text = text.replace(/(^|[^\\*_\w])__(?=\S)([^\n]*?\S)__(?![\w_])/g, '$1**$2**');
    return text.replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').replace(/\s*$/, '\n');
  };
  function prettyTable(rows) {
    const split = r => { let s = r.trim(); if (s.startsWith('|')) s = s.slice(1); if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1); return s.split(/(?<!\\)\|/).map(c => c.trim()); };
    const cells = rows.map(split);
    const cols = Math.max(...cells.map(r => r.length));
    cells.forEach(r => { while (r.length < cols) r.push(''); });
    const al = cells[1].map(c => c.startsWith(':') && c.endsWith(':') ? 'c' : c.endsWith(':') ? 'r' : c.startsWith(':') ? 'l' : '');
    const w = Array.from({ length: cols }, (_, i) => Math.max(3, ...cells.filter((_, k) => k !== 1).map(r => [...r[i]].length)));
    const pad = (c, i) => { const n = w[i] - [...c].length; return al[i] === 'r' ? ' '.repeat(n) + c : al[i] === 'c' ? ' '.repeat(n >> 1) + c + ' '.repeat(n - (n >> 1)) : c + ' '.repeat(n); };
    return cells.map((r, k) => k === 1
      ? '| ' + w.map((n, i) => al[i] === 'c' ? ':' + '-'.repeat(n - 2) + ':' : al[i] === 'r' ? '-'.repeat(n - 1) + ':' : al[i] === 'l' ? ':' + '-'.repeat(n - 1) : '-'.repeat(n)).join(' | ') + ' |'
      : '| ' + r.map(pad).join(' | ') + ' |');
  }
  md['markdown-formatter'] = async (root, h) => {
    const bullet = h.select([['-', '- dash'], ['*', '* star'], ['+', '+ plus']], '-');
    const renum = h.check('Renumber ordered lists', true), atx = h.check('Underlined headings → # headings', true), tables = h.check('Line up table columns', true), fences = h.check('Use ``` for code fences', true), emph = h.check('__bold__ → **bold**', true);
    T.io(root, h, {
      sample: 'My Notes\n========\nSome intro text.   \n* first\n+ second\n- third\n\n\n\n##Section two ##\n1) one\n1) two\n1) three\n|Name|Score|\n|:--|--:|\n|Ava|98|\n|Benjamin|100|\nThis is __important__.\n~~~\ncode stays    as is\n~~~\nThe end.',
      controls: [h.field('Bullet style', bullet), renum, atx, tables, fences, emph], inLabel: '📝 Messy Markdown', outLabel: '✨ Tidy Markdown', outName: 'formatted.md',
      run: text => ({ text: text.trim() ? md.format(text, { bullet: bullet.value, renumber: renum.input.checked, atx: atx.input.checked, tables: tables.input.checked, fences: fences.input.checked, emph: emph.input.checked }) : '' }),
    });
  };
})();
