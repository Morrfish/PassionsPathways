/* Text tools for Mr. Morris' Magic Site.
 * Engines: io (text in / text out), line operations, case, extractors, counters,
 * Unicode styles, diff. Markdown tools live in text-md.js, LaTeX in text-latex.js. */
(function () {
  'use strict';
  const T = window.MMText = window.MMText || {};

  /* ---------------- shared styles ---------------- */
  const CSS = `
.tx-out{background:var(--soft)}
.tx-info{font-size:13px;min-height:1.2em}
.tx-bar{height:10px;border:2px solid var(--line);border-radius:99px;background:var(--field);overflow:hidden}
.tx-bar>i{display:block;height:100%;background:var(--teal);transition:width .2s}
.tx-bar.over>i{background:var(--coral)}
.tx-hl{white-space:pre-wrap;word-break:break-word;font:14px/1.6 var(--mono);padding:12px;background:var(--field);border:2.5px solid var(--line);border-radius:11px;max-height:420px;overflow:auto}
.tx-hl mark{background:var(--gold);color:var(--plum);border-radius:3px;padding:0 1px}
.tx-del{background:color-mix(in srgb,var(--coral) 38%,transparent);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--coral) 80%,var(--ink));border-radius:3px}
.tx-ins{background:color-mix(in srgb,var(--teal) 38%,transparent);border-radius:3px;text-decoration:none}
.tx-diff{width:100%;border-collapse:collapse;font:13px/1.5 var(--mono);table-layout:fixed}
.tx-diff td{padding:1px 8px;vertical-align:top;white-space:pre-wrap;word-break:break-word;border-bottom:1px solid color-mix(in srgb,var(--line) 12%,transparent)}
.tx-diff td.n{width:46px;text-align:right;color:var(--muted);user-select:none;padding-right:6px}
.tx-diff td.s{width:18px;color:var(--muted);user-select:none;padding:1px 2px;text-align:center}
.tx-diff tr.r td.c,.tx-diff td.c.r{background:color-mix(in srgb,var(--coral) 16%,transparent)}
.tx-diff tr.a td.c,.tx-diff td.c.a{background:color-mix(in srgb,var(--teal) 16%,transparent)}
.tx-diff td.c.e{background:color-mix(in srgb,var(--muted) 10%,transparent)}
.tx-diffwrap{max-height:600px;overflow:auto;border:2.5px solid var(--line);border-radius:11px;background:var(--field)}
.tx-flow{white-space:pre-wrap;word-break:break-word;font:14px/1.7 var(--font);padding:14px}
.tx-style{display:flex;gap:10px;align-items:center;padding:8px 10px;border:2px solid var(--line);border-radius:12px;background:var(--field);margin-bottom:8px}
.tx-style small{flex:0 0 130px;color:var(--muted);font-weight:700}
.tx-style div{flex:1;font-size:20px;word-break:break-word;cursor:pointer;min-width:0}
.tx-style.big div{font-size:28px}
.tx-ws{white-space:pre-wrap;word-break:break-word;font:15px/1.7 var(--mono);padding:12px;background:var(--field);border:2.5px solid var(--line);border-radius:11px;max-height:460px;overflow:auto}
.tx-ws .sp{color:var(--muted);opacity:.6}
.tx-ws .tb{color:var(--purple-l);background:color-mix(in srgb,var(--purple-l) 14%,transparent)}
.tx-ws .nl{color:var(--muted);opacity:.6}
.tx-ws .bad{background:var(--coral);color:var(--plum);border-radius:3px;padding:0 2px;font-weight:700}
.tx-ws .odd{background:var(--gold);color:var(--plum);border-radius:3px;padding:0 2px}
.tx-tabs{display:flex;gap:6px;flex-wrap:wrap}
.tx-tabs .mm-btn.on{background:var(--gold);color:var(--plum)}
.tx-md{font:16px/1.65 var(--font);color:var(--ink);overflow-wrap:break-word}
.tx-md h1,.tx-md h2{border-bottom:2px solid color-mix(in srgb,var(--line) 20%,transparent);padding-bottom:.2em;margin:1em 0 .5em}
.tx-md h3,.tx-md h4,.tx-md h5,.tx-md h6{margin:1em 0 .4em}
.tx-md>:first-child{margin-top:0}
.tx-md pre{background:var(--soft);padding:12px;border-radius:10px;overflow:auto;border:2px solid color-mix(in srgb,var(--line) 25%,transparent)}
.tx-md code{font-family:var(--mono);font-size:.9em;background:var(--soft);padding:.1em .35em;border-radius:5px}
.tx-md pre code{background:none;padding:0}
.tx-md blockquote{margin:0 0 1em;padding:.2em 1em;border-left:5px solid var(--gold);background:var(--soft);border-radius:0 10px 10px 0}
.tx-md table{border-collapse:collapse;margin:0 0 1em;display:block;overflow:auto}
.tx-md th,.tx-md td{border:1.5px solid color-mix(in srgb,var(--line) 40%,transparent);padding:5px 10px}
.tx-md th{background:var(--soft)}
.tx-md img{max-width:100%}
.tx-md hr{border:0;border-top:3px dashed color-mix(in srgb,var(--line) 30%,transparent);margin:1.5em 0}
.tx-md li>input{margin-right:6px}
.tx-md li:has(>input[type=checkbox]){list-style:none;margin-left:-1.2em}
.tx-split{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:820px){.tx-split{grid-template-columns:1fr}}
.tx-pane{min-height:420px;max-height:72vh;overflow:auto}
.tx-toolbar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.tx-toolbar .mm-btn{min-width:38px}
.tx-doc{background:#fff;color:#111;padding:28px 34px;border-radius:10px;border:2.5px solid var(--line);font:17px/1.6 'Latin Modern Roman','Cambria','Georgia',serif}
.tx-doc math{font-size:1.08em;font-family:'Cambria Math','STIX Two Math','Latin Modern Math',math}
.tx-doc .tex-title{text-align:center;margin-bottom:1.4em}
.tx-doc .tex-title h1{font-size:1.8em;border:0;margin:0 0 .3em;font-family:inherit}
.tx-doc h2,.tx-doc h3,.tx-doc h4{font-family:inherit}
.tx-doc .tex-disp{display:block;margin:.8em 0;text-align:center;overflow-x:auto}
.tx-doc .tex-disp.kx{position:relative;padding:0 3.2em}
.tex-disp.kx .tex-eqno{position:absolute;right:0;top:50%;transform:translateY(-50%);float:none!important}
.tex-disp.kx .katex-display{margin:.2em 0;overflow-x:auto;overflow-y:hidden;padding:2px 0}
.tx-doc .katex{font-size:1.12em}
.mdk .katex-display{overflow-x:auto;overflow-y:hidden;padding:2px 0}
.tx-doc .tex-err{color:#b00020;background:#ffe5e5;font-family:var(--mono);font-size:.85em;padding:0 3px;border-radius:3px}
.tx-doc table.tex-tab{border-collapse:collapse;margin:.6em auto}
.tx-doc table.tex-tab td{padding:3px 10px}
.tx-doc .tex-abs{margin:1em 3em;font-size:.95em}
.tx-doc .tex-p{margin:0 0 .8em}
`;
  T.css = () => { if (!document.getElementById('tx-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'tx-css', textContent: CSS })); };
  /** Load the vendored KaTeX (script + stylesheet with woff2 fonts). Resolves to window.katex, or null if it can't load. */
  let katexP = null;
  T.loadKatex = h => katexP || (katexP = (async () => {
    try {
      if (!document.getElementById('katex-css')) {
        const link = Object.assign(document.createElement('link'), { id: 'katex-css', rel: 'stylesheet', href: 'vendor/katex/katex.min.css' });
        const ready = new Promise(res => { link.onload = res; link.onerror = res; });
        document.head.append(link); await ready;
      }
      await h.loadScript('vendor/katex/katex.min.js');
      // make sure the main fonts are in before first paint so sizes measure right
      if (document.fonts && document.fonts.load) await Promise.all(['KaTeX_Main', 'KaTeX_Math', 'KaTeX_Size1', 'KaTeX_Size2', 'KaTeX_Size3', 'KaTeX_Size4', 'KaTeX_AMS'].map(f => document.fonts.load(`1em ${f}`).catch(() => null)));
      return window.katex || null;
    } catch (e) { console.warn('KaTeX unavailable, using the built-in MathML renderer', e); katexP = null; return null; }
  })());
  T.katexUrl = () => new URL('vendor/katex/katex.min.css', location.href).href;

  /* ---------------- small helpers ---------------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  T.esc = esc;
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  T.reEsc = reEsc;
  const lines = s => s.split(/\r\n|\r|\n/);
  const segG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const graphemes = s => segG ? Array.from(segG.segment(s), x => x.segment) : Array.from(s);
  T.graphemes = graphemes;
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /** A hidden file input that loads a text file into a textarea */
  function openBtn(h, onText, accept = '.txt,.md,.markdown,.csv,.html,.htm,.tex,.json,.log,text/*', label = '📂 Open file') {
    const inp = h.el('input', { type: 'file', accept, hidden: true });
    inp.onchange = async () => { const f = inp.files[0]; inp.value = ''; if (!f) return; try { onText(await f.text(), f); } catch (e) { h.toast('Could not read that file', 'err'); } };
    const b = h.btn(label, () => inp.click());
    return h.el('span', null, b, inp);
  }
  T.openBtn = openBtn;

  /** Text in / text out layout. o: {sample, placeholder, controls:[], run(text)->string|{text,info,err,warn}, outName, inLabel, outLabel, after(r)} */
  function io(root, h, o) {
    T.css();
    const inp = h.textarea({ rows: o.rows || 11, placeholder: o.placeholder || 'Type or paste your text here…' });
    inp.value = o.sample || '';
    const out = h.textarea({ rows: o.rows || 11, readOnly: true, class: 'mm-input mm-ta tx-out', placeholder: 'Your result appears here' });
    const info = h.el('div', { class: 'mm-muted tx-info' });
    const note = h.el('div');
    let last = {};
    const run = () => {
      let r;
      try { r = o.run(inp.value); } catch (e) { console.error(e); r = { text: '', err: e.message }; }
      if (r == null || typeof r !== 'object') r = { text: String(r ?? '') };
      last = r;
      out.value = r.text ?? '';
      info.textContent = r.info || '';
      note.innerHTML = '';
      if (r.err) note.append(h.note(r.err, 'err')); else if (r.warn) note.append(h.note(r.warn, 'warn'));
      o.after && o.after(r, inp.value);
    };
    const deb = h.debounce(run, o.delay ?? 120);
    inp.addEventListener('input', deb);
    const ctl = o.controls && o.controls.length ? h.card(h.el('div', { class: 'mm-row' }, o.controls)) : null;
    if (ctl) { ctl.addEventListener('input', deb); ctl.addEventListener('change', run); }
    const dl = () => { if (!out.value) { h.toast('Nothing to download yet', 'err'); return null; } return out.value; };
    root.append(...[
      o.top || null,
      ctl,
      h.el('div', { class: 'mm-grid2' },
        h.section(o.inLabel || '✏️ Your text', inp, h.el('div', { class: 'mm-row', style: 'margin-top:10px' },
          openBtn(h, t => { inp.value = t; run(); }), h.btn('Clear', () => { inp.value = ''; run(); inp.focus(); }), o.inExtra || null)),
        h.section(o.outLabel || '✨ Result', out, info, h.el('div', { class: 'mm-row', style: 'margin-top:6px' },
          h.copyBtn(() => out.value), h.downloadBtn(dl, () => (typeof o.outName === 'function' ? o.outName() : o.outName) || 'result.txt', 'Download', 'text/plain;charset=utf-8'),
          h.btn('↩ Use as input', () => { inp.value = out.value; run(); }), o.outExtra || null))),
      note,
      o.bottom || null].filter(Boolean));
    run();
    return { inp, out, run, note, info, last: () => last };
  }
  T.io = io;

  /* ---------------- line operations engine ---------------- */
  const collNat = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const collCase = new Intl.Collator(undefined, { sensitivity: 'variant', caseFirst: 'upper' });
  const LineOps = {
    dedupe(ls, o) {
      const seen = new Set(); const outL = [];
      for (const l of ls) {
        let k = o.trimCmp ? l.trim() : l; if (!o.caseSens) k = k.toLowerCase();
        if (o.keepBlank && !l.trim()) { outL.push(l); continue; }
        if (seen.has(k)) continue; seen.add(k); outL.push(l);
      }
      return outL;
    },
    sort(ls, o) {
      let arr = ls.slice();
      if (o.dropBlank) arr = arr.filter(l => l.trim());
      const num = l => { const m = l.match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : Infinity; };
      const cmp = {
        alpha: (a, b) => o.caseSens ? collCase.compare(a, b) : a.localeCompare(b, undefined, { sensitivity: 'base' }),
        natural: (a, b) => collNat.compare(a, b),
        length: (a, b) => [...a].length - [...b].length || collNat.compare(a, b),
        numeric: (a, b) => num(a) - num(b) || collNat.compare(a, b),
        lastword: (a, b) => collNat.compare(a.trim().split(/\s+/).pop() || '', b.trim().split(/\s+/).pop() || ''),
      }[o.mode || 'alpha'];
      arr.sort(cmp);
      if (o.desc) arr.reverse();
      if (o.unique) arr = LineOps.dedupe(arr, { caseSens: o.caseSens });
      return arr;
    },
    shuffle(ls) { const a = ls.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    removeEmpty(ls, o) { return ls.filter(l => o.strict ? l.length : l.trim().length); },
    trim(ls, o) { return ls.map(l => o.side === 'start' ? l.replace(/^[ \t\u00a0\u3000]+/, '') : o.side === 'end' ? l.replace(/[ \t\u00a0\u3000]+$/, '') : l.replace(/^[ \t\u00a0\u3000]+|[ \t\u00a0\u3000]+$/g, '')); },
    spaces(ls, o) {
      return ls.map(l => {
        let x = o.tabs ? l.replace(/[ \t\u00a0]+/g, ' ') : l.replace(/[ \u00a0]{2,}/g, ' ');
        if (o.trim) x = x.trim();
        if (o.punct) x = x.replace(/ +([,.;:!?])/g, '$1');
        return x;
      });
    },
  };
  T.LineOps = LineOps;

  function lineTool(root, h, cfg) {
    const ctl = cfg.controls ? cfg.controls(h) : {};
    const els = Object.values(ctl).filter(x => x instanceof Node);
    const before = ls => cfg.op(ls, Object.fromEntries(Object.entries(ctl).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, v.input ? v.input.checked : v.value])));
    let extra = null;
    if (cfg.again) extra = h.btn(cfg.again, () => tool.run());
    const tool = io(root, h, {
      sample: cfg.sample, controls: els, outName: cfg.outName, outExtra: extra,
      run: text => {
        if (!text) return { text: '', info: '' };
        const ls = lines(text);
        const res = before(ls);
        return { text: res.join('\n'), info: `${plural(ls.length, 'line')} in → ${plural(res.length, 'line')} out` + (ls.length !== res.length ? ` (${ls.length - res.length > 0 ? ls.length - res.length + ' removed' : res.length - ls.length + ' added'})` : '') };
      },
    });
  }
  const fieldOf = (h, label, ctrl) => { const f = h.field(label, ctrl); f.value = undefined; Object.defineProperty(f, 'value', { get: () => ctrl.value }); return f; };
  const chk = (h, label, on) => h.check(label, on);

  /* ---------------- case engine ---------------- */
  const SMALL = new Set('a an the and but or nor for so yet as at by in of off on per to up via vs vs. with from into onto over than out'.split(' '));
  function splitWords(s) {
    return s.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2').replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2')
      .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }
  T.splitWords = splitWords;
  const cap = w => w ? w[0].toLocaleUpperCase() + w.slice(1) : w;
  function titleCase(line, smart) {
    const ms = [...line.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu)];
    let out = '', pos = 0;
    ms.forEach((m, i) => {
      out += line.slice(pos, m.index);
      let w = m[0];
      const low = w.toLowerCase();
      const afterColon = /[:—–?!.]\s*$/.test(line.slice(0, m.index));
      if (smart && i > 0 && i < ms.length - 1 && SMALL.has(low) && !afterColon) w = low;
      else if (/^\p{Lu}{2,}$/u.test(w) && w.length <= 5 && smart) w = w; // keep acronyms like NASA
      else w = w.split('-').map(p => cap(p.toLocaleLowerCase())).join('-');
      out += w; pos = m.index + m[0].length;
    });
    return out + line.slice(pos);
  }
  function sentenceCase(text) {
    let s = text.toLocaleLowerCase();
    s = s.replace(/(^|[.!?]["'”’)]?\s+|\n\s*)(["'“‘(]?)(\p{L})/gu, (m, a, q, l) => a + q + l.toLocaleUpperCase());
    s = s.replace(/\bi\b(?!\.)/g, 'I').replace(/\bi'(m|ll|ve|d)\b/g, "I'$1").replace(/\bi’(m|ll|ve|d)\b/g, 'I’$1');
    return s;
  }
  const codeCase = (sep, fn) => line => { const w = splitWords(line); return fn ? fn(w) : w.map(x => x.toLowerCase()).join(sep); };
  const CASES = {
    upper: { name: 'UPPERCASE', f: s => s.toLocaleUpperCase() },
    lower: { name: 'lowercase', f: s => s.toLocaleLowerCase() },
    title: { name: 'Title Case', f: (s, o) => lines(s).map(l => titleCase(l, o.smart !== false)).join('\n') },
    sentence: { name: 'Sentence case', f: s => sentenceCase(s) },
    capital: { name: 'Capitalize Each Word', f: s => s.replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu, w => cap(w.toLocaleLowerCase())) },
    alternating: { name: 'aLtErNaTiNg', f: s => { let i = 0; return [...s].map(c => /\p{L}/u.test(c) ? (i++ % 2 ? c.toLocaleUpperCase() : c.toLocaleLowerCase()) : c).join(''); } },
    inverse: { name: 'iNVERSE cASE', f: s => [...s].map(c => c === c.toLocaleUpperCase() ? c.toLocaleLowerCase() : c.toLocaleUpperCase()).join('') },
    camel: { name: 'camelCase', code: true, f: codeCase('', w => w.map((x, i) => i ? cap(x.toLowerCase()) : x.toLowerCase()).join('')) },
    pascal: { name: 'PascalCase', code: true, f: codeCase('', w => w.map(x => cap(x.toLowerCase())).join('')) },
    snake: { name: 'snake_case', code: true, f: codeCase('_') },
    kebab: { name: 'kebab-case', code: true, f: codeCase('-') },
    constant: { name: 'CONSTANT_CASE', code: true, f: codeCase('_', w => w.map(x => x.toUpperCase()).join('_')) },
    dot: { name: 'dot.case', code: true, f: codeCase('.') },
    path: { name: 'path/case', code: true, f: codeCase('/') },
    train: { name: 'Train-Case', code: true, f: codeCase('-', w => w.map(x => cap(x.toLowerCase())).join('-')) },
  };
  T.CASES = CASES;
  T.convertCase = (text, mode, o = {}) => {
    const c = CASES[mode];
    if (c.code) return o.whole ? c.f(text) : lines(text).map(c.f).join('\n');
    return c.f(text, o);
  };

  function caseTool(root, h, mode, showAll) {
    let cur = mode;
    const perLine = h.check('Convert each line separately', true);
    const smart = h.check('Keep small words (a, of, the…) lowercase', true);
    const btns = {};
    const bar = h.el('div', { class: 'tx-tabs' }, Object.entries(CASES).map(([k, c]) => (btns[k] = h.btn(c.name, () => { cur = k; paint(); t.run(); }, 'small'))));
    const paint = () => { for (const k in btns) btns[k].classList.toggle('on', k === cur); perLine.style.display = CASES[cur].code ? '' : 'none'; smart.style.display = cur === 'title' ? '' : 'none'; };
    const sample = CASES[mode].code ? 'user profile picture\nshow Login Button\nmax retry count' : 'the quick brown fox jumps over the lazy dog. it was a sunny day in the park!\nhere is a SECOND line about NASA and the moon.';
    const t = io(root, h, {
      sample, controls: [showAll ? bar : null, perLine, smart].filter(Boolean),
      outName: () => 'text-' + cur + '.txt',
      run: text => ({ text: T.convertCase(text, cur, { whole: !perLine.input.checked, smart: smart.input.checked }), info: text ? CASES[cur].name : '' }),
    });
    paint();
  }

  /* ---------------- slug ---------------- */
  const TRANS = { ß: 'ss', æ: 'ae', Æ: 'AE', ø: 'o', Ø: 'O', œ: 'oe', Œ: 'OE', ł: 'l', Ł: 'L', đ: 'd', Đ: 'D', þ: 'th', Þ: 'TH', ð: 'd', ı: 'i' };
  const STOP = new Set('a an the and or but of to in on at for with by from is are was were be as it its this that'.split(' '));
  T.slugify = (s, o = {}) => {
    const sep = o.sep ?? '-';
    let x = s.replace(/[ßæÆøØœŒłŁđĐþÞðı]/g, c => TRANS[c]).normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    x = x.replace(/&/g, ' and ').replace(/['’]/g, '');
    let words = x.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (o.lower !== false) words = words.map(w => w.toLowerCase());
    if (o.stop) { const f = words.filter(w => !STOP.has(w.toLowerCase())); if (f.length) words = f; }
    let out = words.join(sep);
    if (o.max && out.length > o.max) { out = out.slice(0, o.max); const cut = out.lastIndexOf(sep); if (cut > o.max * 0.5) out = out.slice(0, cut); out = out.replace(new RegExp(reEsc(sep) + '+$'), ''); }
    return out;
  };

  /* ---------------- extractors ---------------- */
  const trimUrl = u => {
    u = u.replace(/[.,;:!?'"”’»]+$/, '');
    while (/[)\]]$/.test(u)) {
      const open = u[u.length - 1] === ')' ? '(' : '[', close = u[u.length - 1];
      if (u.split(open).length < u.split(close).length) u = u.slice(0, -1).replace(/[.,;:!?]+$/, ''); else break;
    }
    return u;
  };
  const EXTRACT = {
    urls: { label: 'links', find: t => (t.match(/\b(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"'`{}|\\^]+/gi) || []).map(trimUrl).filter(u => u.length > 4) },
    emails: { label: 'email addresses', find: t => t.match(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu) || [] },
    hashtags: { label: 'hashtags', find: t => Array.from(t.matchAll(/(?<![\p{L}\p{N}_&/#])#([\p{L}\p{N}_]*\p{L}[\p{L}\p{N}_]*)/gu), m => '#' + m[1]) },
    mentions: { label: 'mentions', find: t => Array.from(t.matchAll(/(?<![\p{L}\p{N}_.@])@([A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?)/gu), m => '@' + m[1]) },
    numbers: { label: 'numbers', find: t => t.match(/(?<![\p{L}\d.])[-+−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[eE][-+]?\d+)?%?|(?<![\d.])[-+]?\.\d+/gu) || [] },
    phones: {
      label: 'phone numbers', find: t => (t.match(/(?<![\w+])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{1,4}\)[\s.-]?)?\d{2,4}(?:[\s.-]?\d{2,5}){1,4}(?:\s?(?:x|ext\.?)\s?\d{1,5})?(?!\w)/gi) || [])
        .map(s => s.trim()).filter(s => { const d = s.replace(/\D/g, '').length; return d >= 7 && d <= 16 && !/^\d{4}-\d{2}-\d{2}$/.test(s) && !/^\d+\.\d+$/.test(s); }),
    },
  };
  T.EXTRACT = EXTRACT;

  function extractTool(root, h, kind, sample) {
    const E = EXTRACT[kind];
    const unique = h.check('Unique only', true), sort = h.check('Sort A→Z', false), ci = h.check('Ignore upper/lower case when de-duplicating', kind !== 'urls');
    const sep = h.select([['\n', 'One per line'], [', ', 'Comma separated'], [' ', 'Space separated'], ['; ', 'Semicolon separated']], '\n');
    const extras = [];
    let strip, norm, numMode;
    if (kind === 'hashtags' || kind === 'mentions') { strip = h.check('Remove the ' + (kind === 'hashtags' ? '#' : '@'), false); extras.push(strip); }
    if (kind === 'phones') { norm = h.check('Digits only (keep leading +)', false); extras.push(norm); }
    if (kind === 'urls') { norm = h.check('Domains only', false); extras.push(norm); }
    if (kind === 'emails') { norm = h.check('Lowercase', true); extras.push(norm); }
    if (kind === 'numbers') { numMode = h.select([['all', 'All numbers'], ['int', 'Whole numbers only'], ['dec', 'Decimals only']], 'all'); extras.push(h.field('Keep', numMode)); norm = h.check('Remove thousands commas', true); extras.push(norm); }
    const stats = h.stats([]);
    const freqBox = h.el('div');
    const t = io(root, h, {
      sample, controls: [unique, ci, sort, h.field('Output', sep), ...extras],
      outName: kind + '.txt', outLabel: '✨ Found ' + E.label,
      bottom: h.section('📊 Summary', stats, freqBox),
      run: text => {
        let found = E.find(text);
        if (kind === 'numbers') {
          found = found.map(n => n.replace('−', '-'));
          if (numMode.value === 'int') found = found.filter(n => !/\.\d/.test(n)); else if (numMode.value === 'dec') found = found.filter(n => /\.\d/.test(n));
          if (norm.input.checked) found = found.map(n => n.replace(/,/g, ''));
        }
        if (kind === 'phones' && norm.input.checked) found = found.map(p => (p.trim().startsWith('+') ? '+' : '') + p.replace(/(?:x|ext\.?)\s?\d+$/i, '').replace(/\D/g, ''));
        if (kind === 'urls' && norm.input.checked) found = found.map(u => { try { return new URL(/^www\./i.test(u) ? 'http://' + u : u).hostname.replace(/^www\./, ''); } catch { return u; } });
        if (kind === 'emails' && norm.input.checked) found = found.map(e => e.toLowerCase());
        if (strip && strip.input.checked) found = found.map(x => x.slice(1));
        const total = found.length;
        const counts = new Map();
        for (const f of found) { const k = ci.input.checked ? f.toLowerCase() : f; const c = counts.get(k); if (c) c.n++; else counts.set(k, { v: f, n: 1 }); }
        let list = unique.input.checked ? [...counts.values()].map(c => c.v) : found;
        if (sort.input.checked) list = list.slice().sort(collNat.compare);
        const st = [['Found', total], ['Unique', counts.size]];
        if (kind === 'numbers' && found.length) {
          const vals = found.map(n => parseFloat(n.replace(/,/g, '').replace('%', ''))).filter(isFinite);
          const sum = vals.reduce((a, b) => a + b, 0);
          st.push(['Sum', h.fmtNum(sum, 6)], ['Average', h.fmtNum(sum / vals.length, 4)], ['Smallest', h.fmtNum(Math.min(...vals), 6)], ['Largest', h.fmtNum(Math.max(...vals), 6)]);
        }
        stats.set(st);
        freqBox.innerHTML = '';
        const rep = [...counts.values()].filter(c => c.n > 1).sort((a, b) => b.n - a.n).slice(0, 15);
        if (rep.length) freqBox.append(h.el('p', { class: 'mm-muted', style: 'margin:12px 0 6px' }, 'Repeated most often:'), h.table(['Item', 'Times'], rep.map(c => [c.v, c.n])));
        return { text: list.join(sep.value), info: text ? (total ? `${total} found · ${counts.size} unique` : 'No ' + E.label + ' found yet.') : '' };
      },
    });
  }

  /* ---------------- counters ---------------- */
  function syllables(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0; if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = w.match(/[aeiouy]{1,2}/g);
    return Math.max(1, m ? m.length : 1);
  }
  const segS = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('en', { granularity: 'sentence' }) : null;
  function sentencesOf(t) {
    const raw = segS ? Array.from(segS.segment(t), s => s.segment) : t.split(/(?<=[.!?…]+["'”’)]?)\s+/);
    const outS = [];
    for (const s of raw) for (const part of s.split(/\n\s*\n/)) if (/[\p{L}\p{N}]/u.test(part)) outS.push(part.trim());
    return outS;
  }
  const wordRe = /[\p{L}\p{N}]+(?:['’.\-_][\p{L}\p{N}]+)*/gu;
  const wordsOf = t => t.match(wordRe) || [];
  T.wordsOf = wordsOf;
  function fmtTime(min) {
    const s = Math.round(min * 60);
    if (s < 1) return '0 sec';
    if (s < 60) return s + ' sec';
    const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return (hh ? hh + ' hr ' : '') + (mm ? mm + ' min' : '') + (ss && !hh ? ' ' + ss + ' sec' : '');
  }
  T.fmtTime = fmtTime;
  const STOPWORDS = new Set(('a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves also it\'s i\'m don\'t can\'t won\'t isn\'t let\'s that\'s there\'s').split(' '));
  T.STOPWORDS = STOPWORDS;
  function analyze(t) {
    const words = wordsOf(t);
    const sents = sentencesOf(t);
    const paras = t.split(/\n\s*\n/).filter(p => /\S/.test(p));
    const ls = t ? lines(t) : [];
    const syl = words.reduce((a, w) => a + syllables(w), 0);
    const g = graphemes(t);
    const W = words.length, S = Math.max(1, sents.length);
    const fre = W ? 206.835 - 1.015 * (W / S) - 84.6 * (syl / W) : 0;
    const fk = W ? 0.39 * (W / S) + 11.8 * (syl / W) - 15.59 : 0;
    return {
      words, W, sents, paras, ls, syl, chars: g.length,
      noSpace: g.filter(c => !/\s/.test(c)).length,
      letters: (t.match(/\p{L}/gu) || []).length, digits: (t.match(/\p{Nd}/gu) || []).length,
      spaces: (t.match(/\s/g) || []).length, punct: (t.match(/\p{P}/gu) || []).length,
      emoji: (t.match(/\p{Extended_Pictographic}/gu) || []).length,
      bytes: new TextEncoder().encode(t).length, utf16: t.length,
      fre, fk, avgWord: W ? words.reduce((a, w) => a + [...w].length, 0) / W : 0,
      unique: new Set(words.map(w => w.toLowerCase())).size,
      long: words.filter(w => syllables(w) >= 3).length,
    };
  }
  T.analyze = analyze;
  const ease = f => f >= 90 ? 'Very easy' : f >= 80 ? 'Easy' : f >= 70 ? 'Fairly easy' : f >= 60 ? 'Plain English' : f >= 50 ? 'Fairly hard' : f >= 30 ? 'Hard' : 'Very hard';
  const topWords = (words, n = 12, skipStop = true) => {
    const m = new Map(); for (const w of words) { const k = w.toLowerCase(); if (skipStop && (STOPWORDS.has(k) || k.length < 3)) continue; m.set(k, (m.get(k) || 0) + 1); }
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
  };
  const SAMPLE_PROSE = `Writing is a superpower. When you put your ideas into words, you can share them with anyone, anywhere, at any time.

Good writing is clear and simple. Short sentences help readers follow along. Long sentences, on the other hand, can be useful when you need to connect several related ideas, but they should be used with care so the reader does not get lost.

Try pasting your own essay, story or report here. The numbers update as you type!`;

  function counterTool(root, h, kind) {
    T.css();
    const ta = h.textarea({ rows: 12, placeholder: 'Type or paste your text here…' });
    ta.value = SAMPLE_PROSE;
    const big = h.el('div', { class: 'mm-big' }), bigLbl = h.el('div', { class: 'mm-muted', style: 'text-align:center;font-weight:700;margin-top:-4px' });
    const stats = h.stats([]);
    const extra = h.el('div', { style: 'display:flex;flex-direction:column;gap:12px' });
    const ctl = h.el('div', { class: 'mm-row' });
    let goal, rwpm, swpm, limit, skipStop;
    if (kind === 'word-counter') { goal = h.num({ min: 0, value: 500 }); ctl.append(h.field('Word goal', goal)); }
    if (kind === 'reading-time' || kind === 'text-analyzer' || kind === 'word-counter') {
      rwpm = h.num({ min: 50, max: 1500, value: 238 }); swpm = h.num({ min: 50, max: 400, value: 150 });
      if (kind === 'reading-time') ctl.append(h.field('Reading speed (words/min)', rwpm, 'Adults average about 238'), h.field('Speaking speed (words/min)', swpm, 'Speeches are about 130 to 160'));
    }
    if (kind === 'character-counter') { limit = h.num({ min: 0, value: 280 }); ctl.append(h.field('Character limit (0 = none)', limit)); }
    if (kind === 'text-analyzer' || kind === 'word-counter') { skipStop = h.check('Hide common words (the, and…)', true); ctl.append(skipStop); }
    const run = () => {
      const t = ta.value, a = analyze(t);
      const rw = +(rwpm?.value) || 238, sw = +(swpm?.value) || 150;
      extra.innerHTML = '';
      const tiles = {
        words: ['Words', a.W.toLocaleString()], chars: ['Characters', a.chars.toLocaleString()], nospace: ['No spaces', a.noSpace.toLocaleString()],
        sents: ['Sentences', a.sents.length], paras: ['Paragraphs', a.paras.length], lines: ['Lines', a.ls.length],
        read: ['Reading time', fmtTime(a.W / rw)], speak: ['Speaking time', fmtTime(a.W / sw)], bytes: ['Bytes (UTF-8)', a.bytes.toLocaleString()],
        unique: ['Unique words', a.unique], avgw: ['Avg word length', h.fmtNum(a.avgWord, 1)], avgs: ['Words / sentence', a.sents.length ? h.fmtNum(a.W / a.sents.length, 1) : 0],
        fre: ['Reading ease', a.W ? h.fmtNum(a.fre, 0) + ' · ' + ease(a.fre) : '-'], grade: ['Grade level', a.W ? h.fmtNum(Math.max(0, a.fk), 1) : '-'],
        letters: ['Letters', a.letters], digits: ['Digits', a.digits], spaces: ['Spaces & breaks', a.spaces], punct: ['Punctuation', a.punct], emoji: ['Emoji', a.emoji], utf16: ['UTF-16 units', a.utf16],
        syl: ['Syllables', a.syl],
      };
      const pick = ks => ks.map(k => tiles[k]);
      if (kind === 'word-counter') {
        big.textContent = a.W.toLocaleString(); bigLbl.textContent = a.W === 1 ? 'word' : 'words';
        stats.set(pick(['chars', 'nospace', 'sents', 'paras', 'read', 'speak', 'unique', 'avgs']));
        const g = +goal.value;
        if (g > 0) { const pct = Math.min(100, a.W / g * 100); extra.append(h.el('div', null, h.el('b', null, `Goal: ${a.W} / ${g} words (${Math.round(a.W / g * 100)}%)`), h.el('div', { class: 'tx-bar' + (a.W > g ? ' over' : '') }, h.el('i', { style: `width:${pct}%` })))); }
      } else if (kind === 'character-counter') {
        big.textContent = a.chars.toLocaleString(); bigLbl.textContent = 'characters';
        stats.set(pick(['nospace', 'letters', 'digits', 'spaces', 'punct', 'emoji', 'words', 'lines', 'bytes', 'utf16']));
        const L = +limit.value;
        if (L > 0) { const left = L - a.chars; extra.append(h.el('div', null, h.el('b', null, left >= 0 ? `${left} characters left of ${L}` : `${-left} characters over the ${L} limit`), h.el('div', { class: 'tx-bar' + (left < 0 ? ' over' : '') }, h.el('i', { style: `width:${Math.min(100, a.chars / L * 100)}%` })))); }
        const freq = new Map(); for (const c of graphemes(t)) { if (/\s/.test(c)) continue; freq.set(c, (freq.get(c) || 0) + 1); }
        const top = [...freq].sort((x, y) => y[1] - x[1]).slice(0, 20);
        if (top.length) extra.append(h.el('b', null, 'Most used characters'), h.table(['Character', 'Count', 'Share'], top.map(([c, n]) => [c, n, h.fmtNum(n / a.noSpace * 100, 1) + '%'])));
      } else if (kind === 'reading-time') {
        big.textContent = fmtTime(a.W / rw); bigLbl.textContent = 'to read silently';
        stats.set([tiles.words, ['Speaking time', fmtTime(a.W / sw)], ['Slow reader (150 wpm)', fmtTime(a.W / 150)], ['Fast reader (350 wpm)', fmtTime(a.W / 350)], ['Read aloud slowly (110 wpm)', fmtTime(a.W / 110)], tiles.sents]);
      } else if (kind === 'sentence-counter') {
        big.textContent = a.sents.length; bigLbl.textContent = a.sents.length === 1 ? 'sentence' : 'sentences';
        const lens = a.sents.map(s => wordsOf(s).length);
        stats.set([tiles.words, tiles.avgs, ['Longest sentence', (lens.length ? Math.max(...lens) : 0) + ' words'], ['Shortest sentence', (lens.length ? Math.min(...lens) : 0) + ' words'], tiles.fre, tiles.grade]);
        const ranked = a.sents.map((s, i) => [i + 1, lens[i], s]).sort((x, y) => y[1] - x[1]);
        const longOnes = ranked.filter(r => r[1] > 25).length;
        if (a.sents.length) extra.append(longOnes ? h.note(`💡 ${plural(longOnes, 'sentence')} ${longOnes === 1 ? 'has' : 'have'} more than 25 words. Splitting them can make your writing easier to read.`, 'warn') : h.note('👍 No very long sentences. Nice and readable!', 'ok'),
          h.table(['#', 'Words', 'Sentence'], ranked.slice(0, 50).map(([i, n, s]) => [i, n, s.length > 220 ? s.slice(0, 220) + '…' : s])));
      } else if (kind === 'paragraph-counter') {
        big.textContent = a.paras.length; bigLbl.textContent = a.paras.length === 1 ? 'paragraph' : 'paragraphs';
        const pw = a.paras.map(p => wordsOf(p).length);
        stats.set([tiles.words, tiles.sents, ['Avg words / paragraph', pw.length ? h.fmtNum(a.W / pw.length, 1) : 0], ['Longest paragraph', (pw.length ? Math.max(...pw) : 0) + ' words'], ['Shortest paragraph', (pw.length ? Math.min(...pw) : 0) + ' words'], tiles.read]);
        if (a.paras.length) extra.append(h.table(['#', 'Words', 'Sentences', 'Starts with'], a.paras.map((p, i) => [i + 1, pw[i], sentencesOf(p).length, p.trim().slice(0, 90) + (p.trim().length > 90 ? '…' : '')])));
      } else if (kind === 'line-counter') {
        big.textContent = a.ls.length; bigLbl.textContent = a.ls.length === 1 ? 'line' : 'lines';
        const blank = a.ls.filter(l => !l.trim()).length;
        const lens = a.ls.map(l => graphemes(l).length);
        const maxL = lens.length ? Math.max(...lens) : 0;
        const li = lens.indexOf(maxL);
        stats.set([['Blank lines', blank], ['Lines with text', a.ls.length - blank], ['Unique lines', new Set(a.ls.filter(l => l.trim())).size], ['Longest line', maxL + ' chars'], ['Average length', lens.length ? h.fmtNum(lens.reduce((x, y) => x + y, 0) / lens.length, 1) + ' chars' : 0], tiles.words]);
        if (maxL) extra.append(h.el('b', null, `Longest line (line ${li + 1})`), h.out({ text: a.ls[li] }));
      } else {
        big.textContent = a.W.toLocaleString(); bigLbl.textContent = 'words';
        stats.set(pick(['chars', 'nospace', 'sents', 'paras', 'lines', 'unique', 'avgw', 'avgs', 'syl', 'read', 'speak', 'fre', 'grade', 'letters', 'digits', 'punct', 'bytes']));
        if (a.W) extra.append(h.note(`📚 Readability: ${ease(a.fre)} (Flesch score ${h.fmtNum(a.fre, 0)}). About a grade ${Math.max(1, Math.round(a.fk))} reading level. ${h.fmtNum(a.long / a.W * 100, 0)}% of words have 3+ syllables.`, a.fre >= 60 ? 'ok' : 'warn'));
      }
      if ((kind === 'text-analyzer' || kind === 'word-counter') && a.W) {
        const tw = topWords(a.words, kind === 'text-analyzer' ? 15 : 8, skipStop.input.checked);
        if (tw.length) extra.append(h.el('b', null, 'Top words'), h.table(['Word', 'Count', 'Density'], tw.map(([w, n]) => [w, n, h.fmtNum(n / a.W * 100, 1) + '%'])));
      }
    };
    const deb = h.debounce(run, 100);
    ta.addEventListener('input', deb); ctl.addEventListener('input', deb); ctl.addEventListener('change', run);
    root.append(h.el('div', { class: 'mm-grid2' },
      h.section('✏️ Your text', ta, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, openBtn(h, t => { ta.value = t; run(); }), h.btn('Clear', () => { ta.value = ''; run(); ta.focus(); }), h.copyBtn(() => ta.value))),
      h.el('div', { style: 'display:flex;flex-direction:column;gap:14px' }, h.card(big, bigLbl), ctl.children.length ? h.card(ctl) : null, stats, extra)));
    run();
  }

  /* ---------------- Unicode style engine ---------------- */
  const UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', LO = 'abcdefghijklmnopqrstuvwxyz', DG = '0123456789';
  const cp = n => String.fromCodePoint(n);
  function mathMap(up, lo, dig, exc = {}) {
    const m = {};
    for (let i = 0; i < 26; i++) { m[UP[i]] = exc[UP[i]] || cp(up + i); if (lo != null) m[LO[i]] = exc[LO[i]] || cp(lo + i); }
    if (dig != null) for (let i = 0; i < 10; i++) m[DG[i]] = cp(dig + i);
    return m;
  }
  const fromPairs = (a, b) => { const A = [...a], B = [...b], m = {}; A.forEach((c, i) => { if (B[i] && B[i] !== c) m[c] = B[i]; }); return m; };
  const circledDigits = { 0: '⓪', 1: '①', 2: '②', 3: '③', 4: '④', 5: '⑤', 6: '⑥', 7: '⑦', 8: '⑧', 9: '⑨' };
  const negDigits = { 0: '⓿', 1: '❶', 2: '❷', 3: '❸', 4: '❹', 5: '❺', 6: '❻', 7: '❼', 8: '❽', 9: '❾' };
  const both = (base, digits) => { const m = {}; for (let i = 0; i < 26; i++) { m[UP[i]] = cp(base + i); m[LO[i]] = cp(base + i); } return Object.assign(m, digits || {}); };
  const SMALLCAPS = fromPairs('abcdefghijklmnopqrstuvwxyz', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ');
  const SUPER = Object.assign(fromPairs('abcdefghijklmnoprstuvwxyzABDEGHIJKLMNOPRTUVW0123456789+-=()', 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾'), { C: 'ᶜ', F: 'ᶠ', S: 'ˢ', X: 'ˣ', Y: 'ʸ', Z: 'ᶻ' });
  const SUB = fromPairs('aehijklmnoprstuvx0123456789+-=()', 'ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎');
  const FLIP = Object.assign(fromPairs('abcdefghijklmnopqrstuvwyACEFGJLMPRTUVWY12345679.,?!\'"()[]{}<>_&;', 'ɐqɔpǝɟƃɥıɾʞlɯuodbɹsʇnʌʍʎ∀ƆƎℲ⅁ſ˥WԀꓤ⊥∩ΛM⅄ƖᄅƐㄣϛ9ㄥ6˙\'¿¡,„)(][}{><‾⅋؛'), { B: 'ꓭ', D: 'ꓷ', K: 'ꓘ', Q: 'Ό' });
  const FULL = (() => { const m = {}; for (let c = 0x21; c <= 0x7e; c++) m[String.fromCharCode(c)] = cp(0xff00 + c - 0x20); m[' '] = '\u3000'; return m; })();
  const STYLES = [
    { id: 'bold', name: 'Bold', map: mathMap(0x1d400, 0x1d41a, 0x1d7ce) },
    { id: 'italic', name: 'Italic', map: mathMap(0x1d434, 0x1d44e, null, { h: 'ℎ' }) },
    { id: 'bolditalic', name: 'Bold italic', map: mathMap(0x1d468, 0x1d482, 0x1d7ce) },
    { id: 'sansbold', name: 'Sans bold', map: mathMap(0x1d5d4, 0x1d5ee, 0x1d7ec) },
    { id: 'sansitalic', name: 'Sans italic', map: mathMap(0x1d608, 0x1d622) },
    { id: 'sansbolditalic', name: 'Sans bold italic', map: mathMap(0x1d63c, 0x1d656, 0x1d7ec) },
    { id: 'sans', name: 'Sans', map: mathMap(0x1d5a0, 0x1d5ba, 0x1d7e2) },
    { id: 'script', name: 'Script', map: mathMap(0x1d49c, 0x1d4b6, null, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }) },
    { id: 'boldscript', name: 'Bold script', map: mathMap(0x1d4d0, 0x1d4ea) },
    { id: 'fraktur', name: 'Gothic (Fraktur)', map: mathMap(0x1d504, 0x1d51e, null, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }) },
    { id: 'boldfraktur', name: 'Bold gothic', map: mathMap(0x1d56c, 0x1d586) },
    { id: 'double', name: 'Double-struck', map: mathMap(0x1d538, 0x1d552, 0x1d7d8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }) },
    { id: 'mono', name: 'Monospace', map: mathMap(0x1d670, 0x1d68a, 0x1d7f6) },
    { id: 'circled', name: 'Bubble', map: Object.assign(mathMap(0x24b6, 0x24d0), circledDigits) },
    { id: 'negcircled', name: 'Dark bubble', map: both(0x1f150, negDigits) },
    { id: 'squared', name: 'Squared', map: both(0x1f130) },
    { id: 'negsquared', name: 'Dark squared', map: both(0x1f170) },
    { id: 'paren', name: 'Parenthesized', map: Object.assign(both(0x249c), { 1: '⑴', 2: '⑵', 3: '⑶', 4: '⑷', 5: '⑸', 6: '⑹', 7: '⑺', 8: '⑻', 9: '⑼' }) },
    { id: 'fullwidth', name: 'Wide (fullwidth)', map: FULL },
    { id: 'smallcaps', name: 'Small caps', map: SMALLCAPS, lower: true },
    { id: 'super', name: 'Superscript', map: SUPER },
    { id: 'sub', name: 'Subscript', map: SUB, lower: true },
    { id: 'upside', name: 'Upside down', map: FLIP, flip: true },
    { id: 'mirror', name: 'Backwards', fn: s => graphemes(s).reverse().join('') },
    { id: 'strike', name: 'Strikethrough', mark: '\u0336' },
    { id: 'slash', name: 'Slashed', mark: '\u0338' },
    { id: 'underline', name: 'Underline', mark: '\u0332' },
    { id: 'dunder', name: 'Double underline', mark: '\u0333' },
    { id: 'overline', name: 'Overline', mark: '\u0305' },
    { id: 'tilde', name: 'Wavy strike', mark: '\u0334' },
    { id: 'spaced', name: 'S p a c e d', fn: s => graphemes(s).map(c => c === ' ' ? '  ' : c).join(' ') },
    { id: 'regional', name: 'Letter tiles', fn: s => [...s].map(c => /[a-z]/i.test(c) ? cp(0x1f1e6 + c.toUpperCase().charCodeAt(0) - 65) + '\u200b' : c).join('') },
  ];
  T.STYLES = STYLES;
  function applyStyle(text, st, o = {}) {
    if (st.fn) return st.fn(text);
    if (st.mark) return graphemes(text).map(c => (/\s/.test(c) && !o.marksOnSpaces) || c === '\n' ? c : c + st.mark).join('');
    let src = text;
    if (st.lower) src = src.replace(/\p{Lu}/gu, c => (st.map[c.toLowerCase()] && !o.keepCaps) ? c.toLowerCase() : c);
    let r = Array.from(src, c => st.map[c] || c);
    if (st.flip && !o.noReverse) r = r.reverse();
    return r.join('');
  }
  T.applyStyle = applyStyle;
  const REV = (() => {
    const m = {};
    for (const st of STYLES) if (st.map && !st.flip) for (const k in st.map) { const v = st.map[k]; if (!m[v]) m[v] = k; }
    for (const st of STYLES) if (st.id === 'smallcaps' || st.id === 'sub') for (const k in st.map) m[st.map[k]] = k; Object.assign(m, { 'ꜱ': 's', 'ɪ': 'i', 'ʀ': 'r', 'ʏ': 'y' });
    return m;
  })();
  const FLIP_REV = (() => { const m = {}; for (const k in FLIP) m[FLIP[k]] = k; return m; })();
  const FLIP_ONLY = new Set(Object.values(FLIP).filter(v => !/[\x00-\x7f]/.test(v)));
  T.toPlain = (text, o = {}) => {
    let s = text;
    let flipped = 0; for (const c of s) if (FLIP_ONLY.has(c)) flipped++;
    const doFlip = o.flip === 'yes' || (o.flip !== 'no' && flipped >= 2 && flipped >= wordsOf(s).length * 0.3);
    if (doFlip) s = s.split('\n').map(l => graphemes(l).reverse().map(c => FLIP_REV[c] || c).join('')).join('\n');
    s = Array.from(s, c => { const k = c.codePointAt(0); if (k >= 0x1f1e6 && k <= 0x1f1ff) return String.fromCharCode(65 + k - 0x1f1e6); return REV[c] || c; }).join('');
    s = s.replace(/[\u200b\u200c\u2060\ufeff]/g, '');
    s = s.replace(/[\u0305\u0330-\u0338\u20d2\u20d3\u20e5҉\u035f\u0347\u0359\u0353]/g, '');
    if (o.allMarks) s = s.normalize('NFKD').replace(/\p{M}/gu, '');
    s = s.normalize('NFKC');
    if (o.spaced) s = s.replace(/(\S) (?=\S( |$))/g, '$1').replace(/ {2,}/g, ' ');
    return { text: s, flipped: doFlip };
  };

  function styleTool(root, h, ids, opts = {}) {
    T.css();
    const ta = h.textarea({ rows: 3, placeholder: 'Type something…', style: 'font-family:var(--font);font-size:17px' });
    ta.value = opts.sample || 'Mr. Morris Magic 123';
    const list = h.el('div');
    const extras = [];
    const marksSp = h.check('Also mark spaces', false);
    const keepCaps = h.check('Keep capital letters', false);
    const noRev = h.check('Flip letters only (keep left-to-right order)', false);
    if (opts.marks) extras.push(marksSp);
    if (opts.caps) extras.push(keepCaps);
    if (opts.flip) extras.push(noRev);
    const styles = ids ? ids.map(id => STYLES.find(s => s.id === id)) : STYLES;
    const run = () => {
      list.innerHTML = '';
      const o = { marksOnSpaces: marksSp.input.checked, keepCaps: keepCaps.input.checked, noReverse: noRev.input.checked };
      styles.forEach((st, i) => {
        const v = applyStyle(ta.value, st, o);
        list.append(h.el('div', { class: 'tx-style' + (i === 0 && styles.length < 8 ? ' big' : '') },
          h.el('small', null, st.name), h.el('div', { title: 'Click to copy', onclick: () => h.copy(v) }, v || '…'), h.btn('Copy', () => h.copy(v), 'small')));
      });
    };
    ta.addEventListener('input', h.debounce(run, 60));
    root.append(h.section('✏️ Your text', ta, extras.length ? h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, extras) : null),
      h.section(styles.length > 1 ? '✨ Pick a style and copy it' : '✨ Result', list),
      h.note(opts.tip || '💡 These are special Unicode letters, so they paste into bios, posts and chats. Screen readers may read them oddly, so keep important info in plain text.'));
    for (const c of extras) c.input.addEventListener('change', run);
    run();
  }

  /* ---------------- diff engine (Myers O(ND)) ---------------- */
  function myers(a, b) {
    // a, b: arrays of ints. returns ops: [type, ai, bi] type '=', '-', '+'
    let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++;
    let ea = a.length, eb = b.length; while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
    const A = a.slice(s, ea), B = b.slice(s, eb), n = A.length, m = B.length;
    const ops = [];
    for (let i = 0; i < s; i++) ops.push(['=', i, i]);
    const mid = [];
    if (!n) for (let j = 0; j < m; j++) mid.push(['+', -1, s + j]);
    else if (!m) for (let i = 0; i < n; i++) mid.push(['-', s + i, -1]);
    else {
      const max = n + m, off = max + 1;
      const v = new Int32Array(2 * max + 3);
      const trace = [];
      let done = false;
      for (let d = 0; d <= max && !done; d++) {
        trace.push(v.slice(off - d - 1, off + d + 2));
        for (let k = -d; k <= d; k += 2) {
          let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
          let y = x - k;
          while (x < n && y < m && A[x] === B[y]) { x++; y++; }
          v[off + k] = x;
          if (x >= n && y >= m) { done = true; break; }
        }
        if (d > 3000) throw new Error('These texts are too different to compare quickly. Try line mode or shorter texts.');
      }
      let x = n, y = m;
      for (let d = trace.length - 1; d >= 0; d--) {
        const tv = trace[d], get = k => tv[k + d + 1];
        const k = x - y;
        const prevK = (k === -d || (k !== d && get(k - 1) < get(k + 1))) ? k + 1 : k - 1;
        const prevX = d === 0 ? 0 : get(prevK), prevY = prevX - prevK;
        while (x > prevX && y > prevY) { mid.push(['=', s + x - 1, s + y - 1]); x--; y--; }
        if (d > 0) { if (x === prevX) mid.push(['+', -1, s + y - 1]); else mid.push(['-', s + x - 1, -1]); }
        x = prevX; y = prevY;
      }
      mid.reverse();
    }
    ops.push(...mid);
    for (let i = 0; i < a.length - ea; i++) ops.push(['=', ea + i, eb + i]);
    return ops;
  }
  T.diffTokens = (ta, tb, key = x => x) => {
    const ids = new Map(); const id = t => { const k = key(t); let v = ids.get(k); if (v === undefined) { v = ids.size; ids.set(k, v); } return v; };
    return myers(ta.map(id), tb.map(id));
  };
  const tokenize = (s, mode) => mode === 'char' ? graphemes(s) : (s.match(/\s+|[\p{L}\p{N}_'’]+|[^\s\p{L}\p{N}_]/gu) || []);
  T.tokenize = tokenize;

  function diffTool(root, h, md) {
    T.css();
    const A = h.textarea({ rows: 10 }), B = h.textarea({ rows: 10 });
    A.value = md ? '# Field Trip Plan\n\nWe will visit the **science museum** on Friday.\n\n- Bring a lunch\n- Wear comfy shoes\n- Permission slip due Monday\n\nSee [the map](https://example.com/map).' : 'The quick brown fox jumps over the lazy dog.\nIt was a sunny day.\nThe end.';
    B.value = md ? '# Field Trip Plan\n\nWe will visit the **natural history museum** on Thursday.\n\n- Bring a lunch and a water bottle\n- Wear comfy shoes\n- Permission slip due Monday\n- Bring a notebook\n\nSee [the map](https://example.com/map).' : 'The quick brown fox leaped over the lazy dog!\nIt was a sunny day.\nThe very end.';
    const mode = h.select([['line', 'Lines'], ['word', 'Words'], ['char', 'Characters']], 'line');
    const view = h.select([['side', 'Side by side'], ['inline', 'Inline']], 'side');
    const ic = h.check('Ignore case', false), iw = h.check('Ignore extra spaces', false), ib = h.check('Ignore blank lines', md);
    const stats = h.stats([]);
    const outBox = h.el('div', { class: 'tx-diffwrap' });
    let patch = '';
    const swap = h.btn('⇄ Swap', () => { [A.value, B.value] = [B.value, A.value]; run(); });
    const norm = s => { if (iw.input.checked) s = s.replace(/\s+/g, ' ').trim(); if (ic.input.checked) s = s.toLowerCase(); return s; };
    const span = (cls, t) => `<span class="${cls}">${esc(t)}</span>`;
    function inlineWords(a, b) {
      const ta = tokenize(a, 'word'), tb = tokenize(b, 'word');
      const ops = T.diffTokens(ta, tb, norm);
      let L = '', R = '';
      for (const [t, i, j] of ops) { if (t === '=') { L += esc(ta[i]); R += esc(tb[j]); } else if (t === '-') L += span('tx-del', ta[i]); else R += span('tx-ins', tb[j]); }
      return [L, R];
    }
    function run() {
      const m = mode.value;
      let a = A.value.replace(/\r\n?/g, '\n'), b = B.value.replace(/\r\n?/g, '\n');
      let add = 0, del = 0, same = 0;
      if (m === 'line') {
        let la = a.split('\n'), lb = b.split('\n');
        const ia = la.map((_, i) => i), ib2 = lb.map((_, i) => i);
        let fa = ia, fb = ib2;
        if (ib.input.checked) { fa = ia.filter(i => la[i].trim()); fb = ib2.filter(i => lb[i].trim()); }
        const ops = T.diffTokens(fa.map(i => la[i]), fb.map(i => lb[i]), norm).map(([t, i, j]) => [t, i < 0 ? -1 : fa[i], j < 0 ? -1 : fb[j]]);
        // group runs of -/+ into change blocks
        const rows = []; let k = 0;
        patch = '--- Original\n+++ Changed\n';
        while (k < ops.length) {
          if (ops[k][0] === '=') { rows.push({ t: '=', a: ops[k][1], b: ops[k][2] }); same++; patch += ' ' + la[ops[k][1]] + '\n'; k++; continue; }
          const dels = [], adds = [];
          while (k < ops.length && ops[k][0] !== '=') { if (ops[k][0] === '-') dels.push(ops[k][1]); else adds.push(ops[k][2]); k++; }
          del += dels.length; add += adds.length;
          dels.forEach(i => patch += '-' + la[i] + '\n'); adds.forEach(j => patch += '+' + lb[j] + '\n');
          rows.push({ t: 'x', dels, adds });
        }
        let html = '<table class="tx-diff">';
        if (view.value === 'side') {
          for (const r of rows) {
            if (r.t === '=') { html += `<tr><td class="n">${r.a + 1}</td><td class="c">${esc(la[r.a])}</td><td class="n">${r.b + 1}</td><td class="c">${esc(lb[r.b])}</td></tr>`; continue; }
            const n = Math.max(r.dels.length, r.adds.length);
            for (let q = 0; q < n; q++) {
              const i = r.dels[q], j = r.adds[q];
              let L = i != null ? esc(la[i]) : '', R = j != null ? esc(lb[j]) : '';
              if (i != null && j != null) [L, R] = inlineWords(la[i], lb[j]);
              html += `<tr><td class="n">${i != null ? i + 1 : ''}</td><td class="c ${i != null ? 'r' : 'e'}">${L}</td><td class="n">${j != null ? j + 1 : ''}</td><td class="c ${j != null ? 'a' : 'e'}">${R}</td></tr>`;
            }
          }
        } else {
          for (const r of rows) {
            if (r.t === '=') { html += `<tr><td class="n">${r.a + 1}</td><td class="n">${r.b + 1}</td><td class="s"></td><td class="c">${esc(la[r.a])}</td></tr>`; continue; }
            const paired = r.dels.length === r.adds.length;
            r.dels.forEach((i, q) => { const L = paired ? inlineWords(la[i], lb[r.adds[q]])[0] : esc(la[i]); html += `<tr class="r"><td class="n">${i + 1}</td><td class="n"></td><td class="s">−</td><td class="c">${L}</td></tr>`; });
            r.adds.forEach((j, q) => { const R = paired ? inlineWords(la[r.dels[q]], lb[j])[1] : esc(lb[j]); html += `<tr class="a"><td class="n"></td><td class="n">${j + 1}</td><td class="s">+</td><td class="c">${R}</td></tr>`; });
          }
        }
        outBox.innerHTML = html + '</table>';
        stats.set([['Lines added', add], ['Lines removed', del], ['Unchanged lines', same], ['Similarity', (same + add + del) ? Math.round(same / Math.max(1, same + Math.max(add, del)) * 100) + '%' : '100%']]);
      } else {
        const ta = tokenize(a, m), tb = tokenize(b, m);
        const ops = T.diffTokens(ta, tb, norm);
        let L = '', R = '', I = '';
        patch = '';
        for (const [t, i, j] of ops) {
          if (t === '=') { L += esc(ta[i]); R += esc(tb[j]); I += esc(ta[i]); patch += ta[i]; if (/\S/.test(ta[i])) same++; }
          else if (t === '-') { L += span('tx-del', ta[i]); I += span('tx-del', ta[i]); patch += '[-' + ta[i] + '-]'; if (/\S/.test(ta[i])) del++; }
          else { R += span('tx-ins', tb[j]); I += span('tx-ins', tb[j]); patch += '{+' + tb[j] + '+}'; if (/\S/.test(tb[j])) add++; }
        }
        outBox.innerHTML = view.value === 'side'
          ? `<table class="tx-diff" style="font-family:var(--font);font-size:15px"><tr><td class="c" style="width:50%">${L}</td><td class="c" style="width:50%;border-left:2px solid var(--line)">${R}</td></tr></table>`
          : `<div class="tx-flow">${I}</div>`;
        const unit = m === 'word' ? 'Words' : 'Characters';
        stats.set([[unit + ' added', add], [unit + ' removed', del], [unit + ' unchanged', same], ['Similarity', Math.round(same / Math.max(1, same + Math.max(add, del)) * 100) + '%']]);
      }
      if (a === b) { outBox.innerHTML = ''; outBox.append(h.note('✅ The two texts are identical.', 'ok')); }
    }
    const safeRun = () => { try { run(); } catch (e) { outBox.innerHTML = ''; outBox.append(h.note(e.message, 'err')); } };
    const deb = h.debounce(safeRun, 250);
    [A, B].forEach(x => x.addEventListener('input', deb));
    const ctl = h.card(h.el('div', { class: 'mm-row' }, h.field('Compare by', mode), h.field('View', view), ic, iw, ib, swap));
    ctl.addEventListener('change', safeRun);
    root.append(ctl,
      h.el('div', { class: 'mm-grid2' },
        h.section('📄 Original', A, h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, openBtn(h, t => { A.value = t; safeRun(); }))),
        h.section('📝 Changed', B, h.el('div', { class: 'mm-row', style: 'margin-top:8px' }, openBtn(h, t => { B.value = t; safeRun(); })))),
      stats,
      h.section('🔍 Differences', outBox, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.copyBtn(() => patch, 'Copy as patch'), h.downloadBtn(() => patch, md ? 'changes.diff' : 'text-changes.diff', 'Download .diff', 'text/plain'))));
    safeRun();
  }

  /* ---------------- lorem ipsum ---------------- */
  const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nunc vitae semper mauris integer posuere erat a ante venenatis dapibus porta felis euismod morbi leo risus ac facilisis praesent commodo cursus magna vel scelerisque nisl donec ullamcorper nulla non metus auctor fringilla vestibulum molestie sapien quam pellentesque habitant tristique senectus netus malesuada fames turpis egestas aenean lacinia bibendum maecenas faucibus mollis interdum etiam porta sem cras mattis consectetur purus fermentum'.split(' ');
  function loremGen(kind, count, startClassic) {
    const rnd = n => Math.floor(Math.random() * n);
    const word = () => LOREM[rnd(LOREM.length)];
    const sentence = () => {
      const n = 6 + rnd(10); const w = [];
      for (let i = 0; i < n; i++) w.push(word());
      if (n > 9 && Math.random() < 0.6) w[3 + rnd(n - 6)] += ',';
      const s = w.join(' '); return s[0].toUpperCase() + s.slice(1) + (Math.random() < 0.08 ? '?' : '.');
    };
    const classic = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
    if (kind === 'words') { const w = []; for (let i = 0; i < count; i++) w.push(word()); if (startClassic) { const c = 'lorem ipsum dolor sit amet'.split(' '); for (let i = 0; i < Math.min(5, count); i++) w[i] = c[i]; } const s = w.join(' '); return [s.charAt(0).toUpperCase() + s.slice(1)]; }
    if (kind === 'sentences') { const s = []; for (let i = 0; i < count; i++) s.push(sentence()); if (startClassic && count) s[0] = classic; return [s.join(' ')]; }
    const ps = [];
    for (let p = 0; p < count; p++) { const s = []; const n = 4 + rnd(4); for (let i = 0; i < n; i++) s.push(sentence()); if (p === 0 && startClassic) s[0] = classic; ps.push(s.join(' ')); }
    return ps;
  }
  T.loremGen = loremGen;

  /* ---------------- helpers for misc tools ---------------- */
  function htmlToText(html, keepLinks) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,noscript,template,head').forEach(n => n.remove());
    const BLOCK = /^(P|DIV|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|H[1-6]|UL|OL|LI|TABLE|TR|BLOCKQUOTE|PRE|HR|FIGURE|FORM|DL|DT|DD|ADDRESS|FIELDSET)$/;
    let out = '';
    const walk = n => {
      if (n.nodeType === 3) { out += n.parentElement && n.parentElement.closest('pre') ? n.data : n.data.replace(/\s+/g, ' '); return; }
      if (n.nodeType !== 1) return;
      const tg = n.tagName;
      if (tg === 'BR') { out += '\n'; return; }
      const block = BLOCK.test(tg);
      if (block) out += '\n';
      if (tg === 'LI') out += '• ';
      for (const c of n.childNodes) walk(c);
      if (tg === 'A' && keepLinks && n.getAttribute('href') && !/^#|^javascript:/i.test(n.getAttribute('href')) && n.textContent.trim() !== n.getAttribute('href')) out += ' (' + n.getAttribute('href') + ')';
      if (tg === 'IMG' && n.alt && keepLinks) out += '[' + n.alt + ']';
      if (tg === 'TD' || tg === 'TH') out += '\t';
      if (block) out += /^(P|H[1-6]|BLOCKQUOTE|PRE|TABLE|UL|OL)$/.test(tg) ? '\n\n' : '\n';
    };
    walk(doc.body);
    return out.split('\n').map(l => l.replace(/^[ \t]+|[ \t]+$/g, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  T.htmlToText = htmlToText;

  const WS_NAMES = { 0x9: 'Tab', 0xa0: 'No-break space', 0x2000: 'En quad', 0x2001: 'Em quad', 0x2002: 'En space', 0x2003: 'Em space', 0x2004: 'Three-per-em space', 0x2005: 'Four-per-em space', 0x2006: 'Six-per-em space', 0x2007: 'Figure space', 0x2008: 'Punctuation space', 0x2009: 'Thin space', 0x200a: 'Hair space', 0x200b: 'Zero-width space', 0x200c: 'Zero-width non-joiner', 0x200d: 'Zero-width joiner', 0x200e: 'Left-to-right mark', 0x200f: 'Right-to-left mark', 0x2028: 'Line separator', 0x2029: 'Paragraph separator', 0x202a: 'LTR embedding', 0x202b: 'RTL embedding', 0x202c: 'Pop direction', 0x202d: 'LTR override', 0x202e: 'RTL override', 0x202f: 'Narrow no-break space', 0x205f: 'Medium math space', 0x2060: 'Word joiner', 0x2061: 'Function application', 0x2062: 'Invisible times', 0x2063: 'Invisible separator', 0x2064: 'Invisible plus', 0x3000: 'Ideographic space', 0xfeff: 'Byte order mark / ZWNBSP', 0xad: 'Soft hyphen', 0x180e: 'Mongolian vowel separator', 0x2800: 'Braille blank', 0x3164: 'Hangul filler', 0x115f: 'Hangul choseong filler', 0x1160: 'Hangul jungseong filler', 0xffa0: 'Halfwidth Hangul filler', 0x34f: 'Combining grapheme joiner', 0xd: 'Carriage return', 0xb: 'Vertical tab', 0xc: 'Form feed', 0x85: 'Next line' };
  const INVISIBLE = /[\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff\u00ad\u180e\u034f\u2800\u3164\u115f\u1160\uffa0\u0085]/;
  const ODDSPACE = /[\u00a0\u2000-\u200a\u202f\u205f\u3000\u000b\u000c]/;

  /* ================= register tools ================= */
  const M = MM.tool;

  // ---- markdown, html (in text-md.js) and latex (text-latex.js)
  const md = name => async (root, h) => { await h.loadScript('tools/text-md.js'); return T.md[name](root, h); };
  ['markdown-editor', 'markdown-preview', 'markdown-to-html', 'html-to-markdown', 'markdown-toc', 'markdown-link-extractor', 'markdown-formatter'].forEach(id => M(id, md(id)));
  M('latex-editor', async (root, h) => { await h.loadScript('tools/text-latex.js'); return T.latexEditor(root, h); });

  // ---- counters
  ['text-analyzer', 'word-counter', 'character-counter', 'reading-time', 'sentence-counter', 'paragraph-counter', 'line-counter'].forEach(id => M(id, (root, h) => counterTool(root, h, id)));

  // ---- line tools
  const SAMPLE_LIST = 'banana\napple\nCherry\napple\n\nbanana\ndate\n  elderberry  \nfig\nApple';
  M('remove-duplicate-lines', (root, h) => lineTool(root, h, {
    sample: SAMPLE_LIST, outName: 'unique-lines.txt',
    controls: h => ({ caseSens: h.check('Case sensitive (Apple ≠ apple)', false), trimCmp: h.check('Ignore spaces at the ends', true), keepBlank: h.check('Keep blank lines', false) }),
    op: (ls, o) => LineOps.dedupe(ls, o),
  }));
  M('sort-lines', (root, h) => lineTool(root, h, {
    sample: 'item 10\nitem 2\nZebra\napple\nitem 1\nbanana split\nfig', outName: 'sorted-lines.txt',
    controls: h => ({ mode: fieldOf(h, 'Sort by', h.select([['alpha', 'Alphabetical (A→Z)'], ['natural', 'Natural (2 before 10)'], ['length', 'Line length'], ['numeric', 'First number in line'], ['lastword', 'Last word']], 'natural')), desc: h.check('Reverse (Z→A)', false), caseSens: h.check('Uppercase first', false), unique: h.check('Remove duplicates', false), dropBlank: h.check('Drop blank lines', true) }),
    op: (ls, o) => LineOps.sort(ls, o),
  }));
  M('reverse-lines', (root, h) => lineTool(root, h, {
    sample: 'first line\nsecond line\nthird line\nfourth line', outName: 'reversed-lines.txt',
    controls: h => ({ chars: h.check('Also reverse the letters in each line', false) }),
    op: (ls, o) => { const r = ls.slice().reverse(); return o.chars ? r.map(l => graphemes(l).reverse().join('')) : r; },
  }));
  M('remove-empty-lines', (root, h) => lineTool(root, h, {
    sample: 'Line one\n\n\nLine two\n   \nLine three\n\n', outName: 'no-empty-lines.txt',
    controls: h => ({ strict: h.check('Keep lines that only have spaces', false), single: h.check('Keep single blank lines between paragraphs', false) }),
    op: (ls, o) => {
      if (!o.single) return LineOps.removeEmpty(ls, o);
      const r = []; for (const l of ls) { const blank = !l.trim(); if (blank && (!r.length || !r[r.length - 1].trim())) continue; r.push(blank ? '' : l); }
      while (r.length && !r[r.length - 1].trim()) r.pop(); return r;
    },
  }));
  M('shuffle-lines', (root, h) => lineTool(root, h, {
    sample: 'Ava\nBen\nChloe\nDiego\nElla\nFinn\nGrace\nHugo', outName: 'shuffled-lines.txt', again: '🔀 Shuffle again',
    controls: h => ({ dropBlank: h.check('Drop blank lines', true) }),
    op: (ls, o) => LineOps.shuffle(o.dropBlank ? ls.filter(l => l.trim()) : ls),
  }));
  M('trim-whitespace', (root, h) => lineTool(root, h, {
    sample: '   indented line   \n\t\ttabbed line\t\nclean line\n      spaces at start', outName: 'trimmed.txt',
    controls: h => ({ side: fieldOf(h, 'Trim', h.select([['both', 'Start and end'], ['start', 'Start only'], ['end', 'End only']], 'both')) }),
    op: (ls, o) => LineOps.trim(ls, o),
  }));
  M('remove-extra-spaces', (root, h) => lineTool(root, h, {
    sample: 'This   sentence  has    too many     spaces .\n  And\tthis one   has tabs\t\ttoo !', outName: 'clean-spaces.txt',
    controls: h => ({ tabs: h.check('Turn tabs into spaces too', true), trim: h.check('Trim each line', true), punct: h.check('Remove spaces before , . ! ?', true), join: h.check('Also join all lines into one', false) }),
    op: (ls, o) => { const r = LineOps.spaces(ls, o); return o.join ? [r.filter(l => l.trim()).join(' ')] : r; },
  }));
  M('line-numbers', (root, h) => lineTool(root, h, {
    sample: 'Once upon a time\nthere was a curious student\n\nwho loved to code.', outName: 'numbered.txt',
    controls: h => ({
      mode: fieldOf(h, 'Action', h.select([['add', 'Add numbers'], ['remove', 'Remove numbers']], 'add')),
      start: fieldOf(h, 'Start at', h.num({ value: 1, step: 1 })), sep: fieldOf(h, 'After number', h.select([['. ', '1. '], [') ', '1) '], [': ', '1: '], ['\t', 'Tab'], [' ', 'Space'], [' | ', '1 | ']], '. ')),
      pad: h.check('Pad with zeros (01, 02…)', false), skip: h.check('Skip blank lines', false),
    }),
    op: (ls, o) => {
      if (o.mode === 'remove') return ls.map(l => l.replace(/^\s*\d+\s*(?:[.):|]|\t)?\s?/, ''));
      let n = parseInt(o.start, 10); if (!isFinite(n)) n = 1;
      const total = n + ls.length - 1, w = String(total).length;
      return ls.map(l => { if (o.skip && !l.trim()) return l; const s = o.pad ? String(n).padStart(w, '0') : String(n); n++; return s + o.sep + l; });
    },
  }));

  // ---- text cleaner (pipeline)
  M('text-cleaner', (root, h) => {
    const C = {
      trim: h.check('Trim each line', true), spaces: h.check('Collapse extra spaces', true), empty: h.check('Remove empty lines', false), single: h.check('Max one blank line in a row', true),
      dedupe: h.check('Remove duplicate lines', false), sort: h.check('Sort lines A→Z', false), quotes: h.check('Straighten curly quotes', false), invis: h.check('Remove invisible characters', true),
      html: h.check('Strip HTML tags', false), join: h.check('Join broken lines into paragraphs', false), bullets: h.check('Remove bullets & numbering', false), caseSel: h.select([['', 'Keep case'], ['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['sentence', 'Sentence case'], ['title', 'Title Case']], ''),
    };
    io(root, h, {
      sample: '  •  Hello    world!  \n\n\n\n“Messy”   text   from   a   PDF\nthat breaks   in odd\nplaces.\u200b\n\n<b>Hello</b>    world!  ',
      controls: [...Object.values(C).slice(0, -1), h.field('Case', C.caseSel)], outName: 'clean-text.txt',
      run: text => {
        let t = text.replace(/\r\n?/g, '\n');
        const on = k => C[k].input.checked;
        if (on('html')) t = htmlToText(t);
        if (on('invis')) t = t.replace(new RegExp(INVISIBLE.source, 'g'), '').replace(new RegExp(ODDSPACE.source, 'g'), ' ');
        if (on('quotes')) t = t.replace(/[‘’‚‛′]/g, "'").replace(/[“”„‟″«»]/g, '"');
        let ls = t.split('\n');
        if (on('bullets')) ls = ls.map(l => l.replace(/^\s*(?:[•●◦▪▫■□➢➤►▶→*+\-–—·]|\(?\d{1,3}[.)]|\(?[a-z][.)])\s+/i, ''));
        if (on('spaces')) ls = LineOps.spaces(ls, { tabs: true });
        if (on('trim')) ls = LineOps.trim(ls, {});
        if (on('join')) { const paras = ls.join('\n').split(/\n\s*\n/); ls = paras.map(p => p.replace(/-\n(?=\p{Ll})/gu, '').replace(/\s*\n\s*/g, ' ')).join('\n\n').split('\n'); }
        if (on('dedupe')) ls = LineOps.dedupe(ls, { trimCmp: true, keepBlank: true });
        if (on('sort')) ls = LineOps.sort(ls, { mode: 'natural', dropBlank: true });
        if (on('empty')) ls = ls.filter(l => l.trim());
        else if (on('single')) { const r = []; for (const l of ls) { if (!l.trim() && (!r.length || !r[r.length - 1].trim())) continue; r.push(l.trim() ? l : ''); } while (r.length && !r[r.length - 1].trim()) r.pop(); ls = r; }
        t = ls.join('\n');
        if (C.caseSel.value) t = T.convertCase(t, C.caseSel.value);
        return { text: t, info: text ? `${text.length.toLocaleString()} → ${t.length.toLocaleString()} characters` : '' };
      },
    });
  });

  // ---- extractors
  M('extract-urls', (root, h) => extractTool(root, h, 'urls', 'Check out https://example.com/page?id=7 and www.wikipedia.org (it is great).\nOur docs live at https://docs.example.org/start.\nDuplicate: https://example.com/page?id=7'));
  M('extract-emails', (root, h) => extractTool(root, h, 'emails', 'Contact Ms. Lee at lee.teacher@school.edu or the office (office@School.edu).\nParents: sam_parent+news@mail.example.com, LEE.TEACHER@school.edu'));
  M('extract-hashtags', (root, h) => extractTool(root, h, 'hashtags', 'Loving our #ScienceFair projects! 🔬 #STEM #stem #ClassOf2027\nSee you at the #BookFair next week #reading #STEM'));
  M('extract-mentions', (root, h) => extractTool(root, h, 'mentions', 'Huge thanks to @mrmorris and @Science_Club for the help!\ncc @art.dept @mrmorris (email me at me@example.com)'));
  M('extract-numbers', (root, h) => extractTool(root, h, 'numbers', 'We sold 1,250 tickets at $4.50 each, raising 5625 dollars.\nTemperatures ranged from -3.5 to 12 degrees, and 85% of students came.'));
  M('extract-phone-numbers', (root, h) => extractTool(root, h, 'phones', 'Main office: (555) 123-4567, fax 555.987.6543.\nUK line: +44 20 7946 0958 · Mobile +1-555-222-3333 ext 12\nRoom 204, 2024-05-01 is not a phone number.'));

  // ---- case tools
  M('case-converter', (root, h) => caseTool(root, h, 'title', true));
  [['camel-case', 'camel'], ['pascal-case', 'pascal'], ['snake-case', 'snake'], ['kebab-case', 'kebab'], ['constant-case', 'constant'], ['dot-case', 'dot'], ['path-case', 'path'], ['lowercase', 'lower'], ['uppercase', 'upper'], ['title-case', 'title'], ['sentence-case', 'sentence']]
    .forEach(([id, mode]) => M(id, (root, h) => caseTool(root, h, mode, false)));

  M('slug-generator', (root, h) => {
    const sep = h.select([['-', 'Hyphen (my-post)'], ['_', 'Underscore (my_post)'], ['.', 'Dot (my.post)'], ['', 'None (mypost)']], '-');
    const lower = h.check('Lowercase', true), stop = h.check('Drop little words (a, the, of…)', false);
    const max = h.num({ min: 0, value: 60, step: 1 });
    io(root, h, {
      sample: '10 Tips for a Great Science Fair Project!\nCafé & Crème Brûlée: A Story\nWhat’s new in 2027?',
      controls: [h.field('Separator', sep), h.field('Max length (0 = none)', max), lower, stop], outName: 'slugs.txt', inLabel: '✏️ Titles (one per line)', outLabel: '🔗 Slugs',
      run: text => ({ text: lines(text).map(l => l.trim() ? T.slugify(l, { sep: sep.value, lower: lower.input.checked, stop: stop.input.checked, max: +max.value }) : '').join('\n') }),
    });
  });

  // ---- lorem
  M('lorem-ipsum', (root, h) => {
    T.css();
    const kind = h.select([['paragraphs', 'Paragraphs'], ['sentences', 'Sentences'], ['words', 'Words']], 'paragraphs');
    const count = h.num({ min: 1, max: 500, value: 3, step: 1 });
    const fmt = h.select([['plain', 'Plain text'], ['html', 'HTML <p> tags'], ['md', 'Markdown']], 'plain');
    const classic = h.check('Start with “Lorem ipsum dolor sit amet…”', true);
    const out = h.textarea({ rows: 14, readOnly: true, class: 'mm-input mm-ta tx-out', style: 'font-family:var(--font);font-size:15px' });
    const info = h.el('div', { class: 'mm-muted tx-info' });
    const gen = () => {
      const n = Math.max(1, Math.min(kind.value === 'words' ? 10000 : 500, parseInt(count.value, 10) || 1));
      const ps = loremGen(kind.value, n, classic.input.checked);
      out.value = fmt.value === 'html' ? ps.map(p => '<p>' + p + '</p>').join('\n') : ps.join('\n\n');
      if (fmt.value === 'md' && kind.value === 'paragraphs') out.value = '## Lorem ipsum\n\n' + out.value;
      const w = wordsOf(ps.join(' ')).length; info.textContent = `${plural(w, 'word')} · ${out.value.length.toLocaleString()} characters`;
    };
    const ctl = h.card(h.el('div', { class: 'mm-row' }, h.field('How many', count), h.field('Of', kind), h.field('Format', fmt), classic, h.btn('🎲 Generate', gen, 'primary')));
    ctl.addEventListener('change', gen); count.addEventListener('input', h.debounce(gen, 200));
    root.append(ctl, h.section('📜 Placeholder text', out, info, h.el('div', { class: 'mm-row', style: 'margin-top:6px' }, h.copyBtn(() => out.value), h.downloadBtn(() => out.value, () => fmt.value === 'html' ? 'lorem-ipsum.html' : fmt.value === 'md' ? 'lorem-ipsum.md' : 'lorem-ipsum.txt', 'Download', 'text/plain'))));
    gen();
  });

  // ---- diffs
  M('text-diff', (root, h) => diffTool(root, h, false));
  M('markdown-diff', (root, h) => diffTool(root, h, true));

  // ---- find & replace
  M('find-replace', (root, h) => {
    T.css();
    const find = h.input({ placeholder: 'Find…', value: 'cat' }), rep = h.input({ placeholder: 'Replace with…', value: 'dog' });
    const regex = h.check('Regular expression', false), cs = h.check('Match case', false), whole = h.check('Whole words only', false), first = h.check('Only the first match', false);
    const hl = h.el('div', { class: 'tx-hl' });
    let t;
    const build = () => {
      let src = find.value; if (!src) return null;
      if (!regex.input.checked) src = reEsc(src);
      if (whole.input.checked) src = '(?<![\\p{L}\\p{N}_])(?:' + src + ')(?![\\p{L}\\p{N}_])';
      return new RegExp(src, (first.input.checked ? '' : 'g') + (cs.input.checked ? '' : 'i') + 'mu');
    };
    t = io(root, h, {
      sample: 'The cat sat on the mat. My Cat likes to nap.\nCats are great, and so is a catalog.',
      controls: [h.field('Find', find), h.field('Replace with', rep, 'In regex mode use $1, $2 for groups'), regex, cs, whole, first], outName: 'replaced.txt',
      bottom: h.section('🔦 Matches highlighted', hl),
      run: text => {
        let re; try { re = build(); } catch (e) { hl.textContent = text; return { text, err: 'That regular expression has a mistake: ' + e.message }; }
        if (!re) { hl.textContent = text; return { text, info: 'Type something to find.' }; }
        let n = 0, html = '', pos = 0;
        const reAll = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
        for (const m of text.matchAll(reAll)) { if (!m[0].length) continue; html += esc(text.slice(pos, m.index)) + '<mark>' + esc(m[0]) + '</mark>'; pos = m.index + m[0].length; n++; if (first.input.checked) break; }
        hl.innerHTML = html + esc(text.slice(pos));
        const r = rep.value;
        const outT = regex.input.checked ? text.replace(re, r.replace(/\\n/g, '\n').replace(/\\t/g, '\t')) : text.replace(re, () => r);
        return { text: outT, info: n ? `${plural(n, 'match')} replaced`.replace('matchs', 'matches') : 'No matches.' };
      },
    });
    [find, rep].forEach(x => x.addEventListener('input', h.debounce(t.run, 120)));
  });

  // ---- whitespace visualizer
  M('whitespace-visualizer', (root, h) => {
    T.css();
    const ta = h.textarea({ rows: 8 });
    ta.value = 'Hello\u00a0world!\tTabbed\u200bhidden zero-width\nTrailing spaces   \nThin\u2009space and em\u2003space\ufeff';
    const view = h.el('div', { class: 'tx-ws' });
    const tbl = h.el('div');
    const stats = h.stats([]);
    let cleaned = '';
    const run = () => {
      const s = ta.value; let html = '';
      const found = new Map();
      let sp = 0, tabs = 0, nls = 0, trailing = 0;
      for (const l of s.split('\n')) if (/[ \t]+$/.test(l)) trailing++;
      for (const c of s) {
        const k = c.codePointAt(0);
        if (c === ' ') { html += '<span class="sp">·</span>'; sp++; }
        else if (c === '\t') { html += '<span class="tb">→\t</span>'; tabs++; found.set(k, (found.get(k) || 0) + 1); }
        else if (c === '\n') { html += '<span class="nl">¶</span>\n'; nls++; }
        else if (c === '\r') { html += '<span class="odd">␍</span>'; found.set(k, (found.get(k) || 0) + 1); }
        else if (INVISIBLE.test(c)) { html += `<span class="bad" title="${WS_NAMES[k] || 'Invisible'} U+${k.toString(16).toUpperCase().padStart(4, '0')}">${k === 0x200b ? 'ZWSP' : k === 0xfeff ? 'BOM' : k === 0x200d ? 'ZWJ' : k === 0x200c ? 'ZWNJ' : k === 0xad ? 'SHY' : 'U+' + k.toString(16).toUpperCase()}</span>`; found.set(k, (found.get(k) || 0) + 1); }
        else if (ODDSPACE.test(c)) { html += `<span class="odd" title="${WS_NAMES[k] || 'Special space'}">${k === 0xa0 ? '⍽' : '␣'}</span>`; found.set(k, (found.get(k) || 0) + 1); }
        else if (/\p{Cc}/u.test(c)) { html += `<span class="bad">^${k.toString(16)}</span>`; found.set(k, (found.get(k) || 0) + 1); }
        else html += esc(c);
      }
      view.innerHTML = html || '<span class="mm-muted">Nothing yet</span>';
      stats.set([['Spaces', sp], ['Tabs', tabs], ['Line breaks', nls], ['Lines with trailing spaces', trailing], ['Special / invisible', [...found].filter(([k]) => k !== 9).reduce((a, [, n]) => a + n, 0)]]);
      tbl.innerHTML = '';
      const rows = [...found].filter(([k]) => k !== 9);
      if (rows.length) tbl.append(h.table(['Character', 'Code', 'Count'], rows.map(([k, n]) => [WS_NAMES[k] || 'Control character', 'U+' + k.toString(16).toUpperCase().padStart(4, '0'), n])));
      else tbl.append(h.note('✅ No hidden or unusual characters found.', 'ok'));
    };
    const clean = mode => {
      let s = ta.value;
      if (mode === 'invis' || mode === 'all') s = s.replace(new RegExp(INVISIBLE.source, 'g'), '');
      if (mode === 'spaces' || mode === 'all') s = s.replace(new RegExp(ODDSPACE.source, 'g'), ' ').replace(/\r\n?/g, '\n');
      if (mode === 'trail' || mode === 'all') s = s.replace(/[ \t]+$/gm, '');
      if (mode === 'tabs') s = s.replace(/\t/g, '    ');
      ta.value = s; run(); h.toast('Cleaned ✨');
    };
    ta.addEventListener('input', h.debounce(run, 100));
    root.append(h.grid(h.section('✏️ Paste text', ta, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, openBtn(h, t => { ta.value = t; run(); }), h.copyBtn(() => ta.value, 'Copy text'))),
      h.section('🧹 Fix it', h.el('div', { class: 'mm-row' }, h.btn('Remove invisible characters', () => clean('invis')), h.btn('Normal spaces only', () => clean('spaces')), h.btn('Trim line ends', () => clean('trail')), h.btn('Tabs → 4 spaces', () => clean('tabs')), h.btn('✨ Fix everything', () => clean('all'), 'primary')),
        h.el('p', { class: 'mm-muted', style: 'font-size:14px' }, '· space   → tab   ¶ line break   ⍽ no-break space   ␣ special space   red boxes are invisible characters'))),
      h.section('👀 What is really there', view), stats, tbl);
    run();
  });

  // ---- strip html
  M('strip-html-tags', (root, h) => {
    const links = h.check('Keep link addresses in brackets', false);
    io(root, h, {
      sample: '<h1>Welcome!</h1>\n<p>This is <b>bold</b> and <a href="https://example.com">a link</a>.</p>\n<ul><li>One</li><li>Two &amp; three</li></ul>\n<script>alert("hi")</script>',
      controls: [links], outName: 'plain-text.txt', inLabel: '🧾 HTML', outLabel: '✨ Plain text',
      run: text => ({ text: htmlToText(text, links.input.checked) }),
    });
  });

  // ---- smart quotes
  M('smart-quotes', (root, h) => {
    const dashes = h.check('Dashes – — to -', true), dots = h.check('Ellipsis … to ...', true), spaces = h.check('No-break spaces to normal', true), guill = h.check('« » to "', true);
    io(root, h, {
      sample: '“Hello,” she said. ‘It’s a lovely day — isn’t it?’ …and then she left. «Bonjour»',
      controls: [dashes, dots, spaces, guill], outName: 'straight-quotes.txt',
      run: text => {
        let n = 0; const c = re => (text.match(re) || []).length;
        let t = text.replace(/[‘’‚‛′‹›]/g, "'").replace(/[“”„‟″]/g, '"');
        n += c(/[‘’‚‛′‹›“”„‟″]/g);
        if (guill.input.checked) { n += c(/[«»]/g); t = t.replace(/[«»]/g, '"'); }
        if (dashes.input.checked) { n += c(/[–—―]/g); t = t.replace(/—|―/g, '--').replace(/–/g, '-'); }
        if (dots.input.checked) { n += c(/…/g); t = t.replace(/…/g, '...'); }
        if (spaces.input.checked) { n += c(/[\u00a0\u202f]/g); t = t.replace(/[\u00a0\u202f]/g, ' '); }
        return { text: t, info: text ? plural(n, 'character') + ' replaced' : '' };
      },
    });
  });

  // ---- duplicate words
  M('duplicate-word-finder', (root, h) => {
    T.css();
    const skip = h.check('Ignore common words', true), minLen = h.num({ min: 1, max: 20, value: 3, step: 1 });
    const hl = h.el('div', { class: 'tx-hl' }), tbl = h.el('div');
    const t = io(root, h, {
      sample: 'The the experiment was a success. The students measured the water, and the water was was warm. Water is important for every experiment because water keeps plants alive.',
      controls: [skip, h.field('Minimum word length', minLen)], outName: 'fixed-doubles.txt', outLabel: '✨ Text with doubled words fixed',
      bottom: h.grid(h.section('🔁 Accidental doubles (highlighted)', hl), h.section('📊 Most used words', tbl)),
      run: text => {
        const re = /(?<![\p{L}\p{N}])([\p{L}\p{N}'’]+)(\s+)\1(?![\p{L}\p{N}])/giu;
        let n = 0;
        hl.innerHTML = esc(text).replace(/(?<![\p{L}\p{N}])([\p{L}\p{N}'’]+)(\s+)\1(?![\p{L}\p{N}])/giu, m => { n++; return '<mark>' + m + '</mark>'; });
        const fixed = text.replace(re, '$1');
        const ws = wordsOf(text); const mm = new Map();
        for (const w of ws) { const k = w.toLowerCase(); if ([...k].length < +minLen.value) continue; if (skip.input.checked && STOPWORDS.has(k)) continue; mm.set(k, (mm.get(k) || 0) + 1); }
        const rows = [...mm].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 40);
        tbl.innerHTML = '';
        tbl.append(rows.length ? h.table(['Word', 'Times', 'Share'], rows.map(([w, c]) => [w, c, h.fmtNum(c / ws.length * 100, 1) + '%'])) : h.note('No repeated words yet.', 'ok'));
        return { text: fixed, info: n ? `Found ${plural(n, 'doubled word')} like “the the”.` : 'No accidental doubles found.' };
      },
    });
  });

  // ---- repeated phrases
  M('repeated-phrase-finder', (root, h) => {
    T.css();
    const minN = h.num({ min: 2, max: 10, value: 2, step: 1 }), maxN = h.num({ min: 2, max: 12, value: 6, step: 1 }), minC = h.num({ min: 2, max: 50, value: 2, step: 1 });
    const stopOnly = h.check('Skip phrases made only of common words', true);
    const tbl = h.el('div'); const hl = h.el('div', { class: 'tx-hl' });
    const ta = h.textarea({ rows: 10 });
    ta.value = 'At the end of the day, we want every student to feel welcome. At the end of the day, learning is about curiosity. We want every student to ask questions, and we want every student to feel safe.';
    let rowsCache = [];
    const run = () => {
      const toks = [...ta.value.matchAll(/[\p{L}\p{N}'’]+/gu)];
      const ws = toks.map(m => m[0].toLowerCase());
      const a = Math.max(2, +minN.value || 2), b = Math.max(a, Math.min(12, +maxN.value || 6)), mc = Math.max(2, +minC.value || 2);
      const found = [];
      for (let n = b; n >= a; n--) {
        const m = new Map();
        for (let i = 0; i + n <= ws.length; i++) { const k = ws.slice(i, i + n).join(' '); const e = m.get(k); if (e) e.push(i); else m.set(k, [i]); }
        for (const [k, pos] of m) {
          if (pos.length < mc) continue;
          if (stopOnly.input.checked && k.split(' ').every(w => STOPWORDS.has(w))) continue;
          if (found.some(f => f.n > n && f.c >= pos.length && (' ' + f.k + ' ').includes(' ' + k + ' '))) continue;
          found.push({ k, n, c: pos.length, pos });
        }
      }
      found.sort((x, y) => y.c * y.n - x.c * x.n);
      rowsCache = found;
      tbl.innerHTML = '';
      tbl.append(found.length ? h.table(['Phrase', 'Words', 'Times'], found.slice(0, 100).map(f => [f.k, f.n, f.c])) : h.note('No repeated phrases found. 🎉', 'ok'));
      // highlight top phrase occurrences
      const marks = new Array(ws.length).fill(false);
      found.slice(0, 10).forEach(f => f.pos.forEach(p => { for (let i = p; i < p + f.n; i++) marks[i] = true; }));
      let html = '', pos = 0; const s = ta.value;
      toks.forEach((m, i) => { html += esc(s.slice(pos, m.index)); html += marks[i] ? '<mark>' + esc(m[0]) + '</mark>' : esc(m[0]); pos = m.index + m[0].length; });
      hl.innerHTML = html + esc(s.slice(pos));
    };
    const ctl = h.card(h.el('div', { class: 'mm-row' }, h.field('Shortest phrase (words)', minN), h.field('Longest phrase (words)', maxN), h.field('Seen at least', minC), stopOnly));
    ctl.addEventListener('input', h.debounce(run, 150)); ctl.addEventListener('change', run);
    ta.addEventListener('input', h.debounce(run, 200));
    root.append(ctl, h.grid(h.section('✏️ Your text', ta, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, openBtn(h, t => { ta.value = t; run(); }))), h.section('🔁 Repeated phrases', tbl, h.el('div', { class: 'mm-row', style: 'margin-top:10px' }, h.copyBtn(() => rowsCache.map(f => `${f.c}\t${f.k}`).join('\n'), 'Copy list')))),
      h.section('🔦 Where they appear (top 10 highlighted)', hl));
    run();
  });

  // ---- unicode styles
  M('fancy-text-generator', (root, h) => styleTool(root, h, null, { marks: true, sample: 'Magic Words 2027' }));
  M('bold-text-generator', (root, h) => styleTool(root, h, ['bold', 'sansbold', 'bolditalic', 'sansbolditalic', 'boldscript', 'boldfraktur'], { sample: 'Bold and Brave 123' }));
  M('italic-text-generator', (root, h) => styleTool(root, h, ['italic', 'sansitalic', 'bolditalic', 'sansbolditalic'], { sample: 'Italic for emphasis' }));
  M('cursive-text-generator', (root, h) => styleTool(root, h, ['script', 'boldscript', 'fraktur', 'boldfraktur'], { sample: 'Lovely Cursive Letters' }));
  M('strikethrough-text', (root, h) => styleTool(root, h, ['strike', 'slash', 'tilde', 'underline', 'dunder', 'overline'], { marks: true, sample: 'Strike this out', tip: '💡 These lines are combining marks added after each letter. They show up in most apps and posts.' }));
  M('upside-down-text', (root, h) => styleTool(root, h, ['upside', 'mirror'], { flip: true, sample: 'upside down text' }));
  M('small-caps-text', (root, h) => styleTool(root, h, ['smallcaps', 'super', 'sub'], { caps: true, sample: 'Small Caps Look Classy' }));
  M('bubble-text', (root, h) => styleTool(root, h, ['circled', 'negcircled', 'squared', 'negsquared', 'paren'], { sample: 'Circled Text 123' }));

  M('fancy-to-plain-text', (root, h) => {
    const flip = h.select([['auto', 'Detect upside-down text'], ['yes', 'Always flip back'], ['no', 'Never flip']], 'auto');
    const all = h.check('Remove all accents and marks too', false), spaced = h.check('Join s p a c e d letters', false);
    io(root, h, {
      sample: '𝐁𝐨𝐥𝐝 𝘪𝘵𝘢𝘭𝘪𝘤 𝒮𝒸𝓇𝒾𝓅𝓉 Ⓑⓤⓑⓑⓛⓔ 🅳🅰🆁🅺 ꜱᴍᴀʟʟ ᴄᴀᴘs S\u0336t\u0336r\u0336i\u0336k\u0336e\u0336 Ｗｉｄｅ 𝔊𝔬𝔱𝔥𝔦𝔠\nʇxǝʇ uʍop ǝpısdn',
      controls: [h.field('Upside-down', flip), all, spaced], outName: 'plain-text.txt', inLabel: '🌈 Fancy text', outLabel: '✨ Plain text',
      run: text => {
        const ls = text.split('\n');
        const r = ls.map(l => T.toPlain(l, { flip: flip.value, allMarks: all.input.checked, spaced: spaced.input.checked }));
        return { text: r.map(x => x.text).join('\n'), info: r.some(x => x.flipped) ? 'Flipped upside-down lines back.' : '' };
      },
    });
  });
})();
