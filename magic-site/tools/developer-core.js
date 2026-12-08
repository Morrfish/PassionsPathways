/* Developer tools, part "core": regex, diff, JWT, hashes, IDs, time, cron, git helpers, semver, chmod, IP math. */
(function () {
  'use strict';
  const D = window.MMDev, h0 = MM.h, el = h0.el, enc = D.enc, dec = D.dec;

  /* ================================================================== REGEX */
  const FLAGS = [['g', 'global: find all'], ['i', 'ignore case'], ['m', 'multiline ^ $'], ['s', 'dot matches newline'], ['u', 'unicode'], ['y', 'sticky']];
  function regexInputs(h, pattern, flags) {
    const pat = h.input({ value: pattern, class: 'mm-input mm-mono', placeholder: 'your pattern, e.g. \\d+' });
    const fl = {};
    const flagRow = el('div', { class: 'mm-row' }, FLAGS.map(([f, t]) => { const c = h.check(el('span', null, el('b', { class: 'mm-mono' }, f), ' ' + t), flags.includes(f)); fl[f] = c.input; return c; }));
    pat.addEventListener('input', () => {
      const m = pat.value.match(/^\/([\s\S]+)\/([dgimsuyv]*)$/);
      if (m) { pat.value = m[1]; Object.keys(fl).forEach(f => (fl[f].checked = m[2].includes(f))); }
    });
    const get = (forceG) => {
      let f = Object.keys(fl).filter(k => fl[k].checked).join('');
      if (forceG && !f.includes('g')) f += 'g';
      if (!pat.value) throw new Error('Type a pattern.');
      try { return new RegExp(pat.value, f); } catch (e) { throw new Error(e.message.replace(/^Invalid regular expression: /, '')); }
    };
    return { pat, fl, flagRow, get, field: h.field('Pattern', el('div', { style: 'display:flex;align-items:center;gap:6px' }, el('b', { class: 'mm-mono', style: 'font-size:20px' }, '/'), pat, el('b', { class: 'mm-mono', style: 'font-size:20px' }, '/'))) };
  }
  const allMatches = (re, text, cap = 5000) => {
    const out = [];
    if (!re.global && !re.sticky) { const m = re.exec(text); if (m) out.push(m); return out; }
    const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    let m; while ((m = r.exec(text)) && out.length < cap) { out.push(m); if (m[0] === '') r.lastIndex++; if (re.sticky && !re.global) break; }
    return out;
  };
  D.allMatches = allMatches;
  D.regexTester = (root, h) => {
    const R = regexInputs(h, '(\\w+)@(?<domain>[\\w.-]+\\.\\w+)', 'gi');
    const text = h.textarea({ rows: 7 }); text.value = 'Contact ada@example.com or grace.h@school.edu.\nNot an email: hello@ or @world\nBackup: ALAN@Example.org';
    const repl = h.input({ value: '[$1 at $<domain>]', class: 'mm-input mm-mono' });
    const view = el('pre', { class: 'mm-out dv-hl' }), msg = el('div'), tbl = el('div'), rout = D.pre('');
    const stats = h.stats([]);
    const run = () => {
      msg.innerHTML = ''; tbl.innerHTML = '';
      let re; try { re = R.get(); } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); view.textContent = text.value; rout.textContent = ''; stats.set([]); return; }
      const t = text.value; const ms = allMatches(re, t);
      let html = '', pos = 0;
      ms.forEach((m, i) => {
        html += h.esc(t.slice(pos, m.index));
        html += m[0] === '' ? '<span class="dv-mark zero" title="empty match"></span>' : `<mark class="dv-mark${i % 2 ? ' alt' : ''}" title="match ${i + 1}">${h.esc(m[0])}</mark>`;
        pos = m.index + m[0].length;
      });
      html += h.esc(t.slice(pos)); view.innerHTML = html || '&nbsp;';
      const ng = ms[0] ? ms[0].length - 1 : 0;
      stats.set([['Matches', ms.length + (ms.length >= 5000 ? '+' : '')], ['Groups per match', ng], ['Flags', re.flags || 'none']]);
      if (ms.length) {
        const names = ms[0].groups ? Object.keys(ms[0].groups) : [];
        tbl.append(h.table(['#', 'At', 'Match', ...Array.from({ length: ng }, (_, i) => { const nm = names.find(n => ms[0].groups[n] === ms[0][i + 1] && n); return 'Group ' + (i + 1) + (nm ? ` <${nm}>` : ''); })],
          ms.slice(0, 500).map((m, i) => [i + 1, m.index, m[0] === '' ? '(empty)' : m[0], ...Array.from({ length: ng }, (_, j) => m[j + 1] ?? '—')])));
        if (ms.length > 500) tbl.append(h.note('Table shows the first 500 matches.', 'warn'));
      } else msg.append(h.note('No matches.', 'warn'));
      try { rout.textContent = t.replace(re, repl.value); } catch (e) { rout.textContent = e.message; }
    };
    const deb = h.debounce(run, 120);
    [R.pat, text, repl].forEach(x => x.addEventListener('input', deb)); R.flagRow.addEventListener('change', run);
    root.append(h.card(R.field, R.flagRow), h.grid(h.field('Test text', text), h.field('Highlighted matches', view)), msg, stats, tbl,
      h.section('🔁 Replace', h.field('Replace with ($1, $<name>, $& = whole match)', repl), rout, h.row(h.copyBtn(() => rout.textContent, '📋 Copy replaced text'))),
      el('details', { class: 'dv-help' }, el('summary', null, '📖 Regex cheat sheet'), h.table(['Token', 'Means'], [['.', 'Any character (except newline unless s)'], ['\\d \\w \\s', 'Digit, word character, whitespace'], ['\\D \\W \\S', 'NOT digit / word / whitespace'], ['[abc] [^abc] [a-z]', 'One of, none of, a range'], ['^ $', 'Start / end (of line with m)'], ['\\b', 'Word boundary'], ['* + ?', '0 or more, 1 or more, optional'], ['{3} {2,5} {2,}', 'Exact, between, at least'], ['*? +?', 'Lazy (as few as possible)'], ['(abc)', 'Capture group'], ['(?<name>abc)', 'Named group'], ['(?:abc)', 'Group without capturing'], ['a|b', 'a or b'], ['(?=x) (?!x)', 'Followed by / not followed by x'], ['(?<=x) (?<!x)', 'Preceded by / not preceded by x'], ['\\1', 'Same text as group 1'], ['\\p{L}', 'Any letter in any language (needs u)']])));
    try { const hand = JSON.parse(sessionStorage.getItem('dv-regex') || 'null'); if (hand) { sessionStorage.removeItem('dv-regex'); R.pat.value = hand[0]; Object.keys(R.fl).forEach(f => (R.fl[f].checked = hand[1].includes(f))); text.value = hand[2]; } } catch { }
    run();
  };
  D.regexEscape = (root, h) => {
    const flavor = h.select([['js', 'JavaScript'], ['pcre', 'PCRE / PHP / Java'], ['py', 'Python'], ['posix', 'POSIX ERE (grep -E, sed -E)'], ['net', '.NET']], 'js');
    const as = h.select([['raw', 'Pattern only'], ['literal', 'JS literal /…/'], ['string', 'String for new RegExp("…")'], ['class', 'Inside a [character class]']], 'raw');
    D.tio(root, h, {
      inLabel: 'Text to match literally', outLabel: 'Escaped pattern', sample: 'Price: $5.99 (50% off!) [today only] a+b=c? C:\\files\\*.txt', controls: [h.field('Regex flavor', flavor), h.field('Output as', as)],
      run: t => {
        let out;
        if (as.value === 'class') out = t.replace(/[\\\]^-]/g, '\\$&');
        else {
          const sets = { js: /[.*+?^${}()|[\]\\\/]/g, pcre: /[.*+?^${}()|[\]\\\/#-]/g, py: /[.*+?^${}()|[\]\\&~# \t\n\r\v\f-]/g, posix: /[.*+?^${}()|[\]\\]/g, net: /[.*+?^${}()|[\]\\# \t\n\r\f]/g };
          out = t.replace(sets[flavor.value], c => ({ '\t': '\\t', '\n': '\\n', '\r': '\\r', '\f': '\\f', '\v': '\\v' }[c] || '\\' + c));
        }
        if (as.value === 'literal') out = '/' + out + '/';
        if (as.value === 'string') out = JSON.stringify(out);
        return out;
      },
    });
  };
  D.regexSplitter = (root, h) => {
    const R = regexInputs(h, '\\s*[,;|]\\s*', '');
    const plain = h.check('Split on plain text (not a regex)', false), empty = h.check('Remove empty pieces', true), trim = h.check('Trim each piece', true), uniq = h.check('Remove duplicates', false);
    const limit = h.num({ value: '', min: 1, placeholder: 'no limit', style: 'max-width:110px' });
    const fmt = h.select([['lines', 'One per line'], ['json', 'JSON array'], ['numbered', 'Numbered list'], ['csv', 'Comma separated']], 'lines');
    const st = D.tio(root, h, {
      top: h.card(R.field, R.flagRow, h.row(plain, empty, trim, uniq, h.field('Max pieces', limit), h.field('Output', fmt))),
      inLabel: 'Text to split', outLabel: 'Pieces', sample: 'apples, bananas;cherries | dates,, elderberries ;figs',
      run: t => {
        let parts;
        if (plain.input.checked) parts = t.split(R.pat.value || ' ');
        else { const re = R.get(); parts = t.split(new RegExp(re.source, re.flags.replace(/[gy]/g, ''))); }
        parts = parts.map(p => p ?? '');
        if (trim.input.checked) parts = parts.map(p => p.trim());
        if (empty.input.checked) parts = parts.filter(p => p !== '');
        if (uniq.input.checked) parts = [...new Set(parts)];
        if (+limit.value > 0) parts = parts.slice(0, +limit.value);
        const out = fmt.value === 'json' ? JSON.stringify(parts, null, 2) : fmt.value === 'numbered' ? parts.map((p, i) => `${i + 1}. ${p}`).join('\n') : fmt.value === 'csv' ? parts.map(p => /[",\n]/.test(p) ? '"' + p.replace(/"/g, '""') + '"' : p).join(',') : parts.join('\n');
        return { out, stats: [['Pieces', parts.length]], note: !plain.input.checked && /\((?!\?)/.test(R.pat.value) ? ['Your pattern has a capture group, so the captured separators are included as pieces too.', 'warn'] : null };
      },
    });
    [R.pat].forEach(x => x.addEventListener('input', h.debounce(st.update, 150))); R.flagRow.addEventListener('change', st.update);
    root.querySelector('.mm-card').addEventListener('change', st.update); root.querySelector('.mm-card').addEventListener('input', h.debounce(st.update, 150));
  };
  D.regexExtractor = (root, h) => {
    const R = regexInputs(h, '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', 'gi');
    const group = h.input({ value: '0', style: 'max-width:110px', placeholder: '0, 1 or name' });
    const uniq = h.check('Unique only', true), sort = h.check('Sort A→Z', false);
    const join = h.select([['\n', 'New line'], [', ', 'Comma'], ['\t', 'Tab'], ['json', 'JSON array'], ['csv', 'CSV of all groups']], '\n');
    const presets = [['Emails', '[\\w.+-]+@[\\w-]+\\.[\\w.-]+'], ['URLs', 'https?:\\/\\/[^\\s<>"\']+'], ['Numbers', '-?\\d+(?:[.,]\\d+)*'], ['Hashtags', '#[\\p{L}\\d_]+'], ['@mentions', '@[\\w.]+'], ['Phone (US)', '\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}'], ['IPv4', '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b'], ['Dates (YYYY-MM-DD)', '\\d{4}-\\d{2}-\\d{2}'], ['Words in quotes', '"([^"]*)"'], ['Hex colors', '#(?:[0-9a-fA-F]{3}){1,2}\\b']];
    const st = D.tio(root, h, {
      top: h.card(R.field, R.flagRow, h.row(h.field('Group to extract', group, '0 = whole match'), uniq, sort, h.field('Join with', join)), el('div', { class: 'dv-seg' }, presets.map(([l, p]) => h.btn(l, () => { R.pat.value = p; R.fl.u.checked = /\\p\{/.test(p); if (/quotes/.test(l)) group.value = '1'; else group.value = '0'; st.update(); }, 'small')))),
      inLabel: 'Text', outLabel: 'Extracted', sample: 'Email ada@example.com and grace@school.edu (again: ada@example.com).\nVisit https://example.org/docs or call (555) 123-4567. #coding #magic @mrmorris on 2026-12-08, color #7c3aed.',
      run: t => {
        const re = R.get(true); const ms = allMatches(re, t, 100000);
        if (join.value === 'csv') { const rows = ms.map(m => [...m].map(x => x ?? '')); const ng = ms[0] ? ms[0].length : 1; const csv = [['match', ...Array.from({ length: ng - 1 }, (_, i) => 'group' + (i + 1))], ...rows].map(r => r.map(c => /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(',')).join('\n'); return { out: csv, stats: [['Matches', ms.length]] }; }
        const g = group.value.trim() || '0';
        let vals = ms.map(m => /^\d+$/.test(g) ? m[+g] : (m.groups || {})[g]).filter(v => v != null);
        const total = vals.length;
        if (uniq.input.checked) vals = [...new Set(vals)];
        if (sort.input.checked) vals.sort((a, b) => a.localeCompare(b));
        return { out: join.value === 'json' ? JSON.stringify(vals, null, 2) : vals.join(join.value), stats: [['Matches', total], ['Kept', vals.length]] };
      },
    });
    root.querySelector('.mm-card').addEventListener('input', h.debounce(st.update, 150)); root.querySelector('.mm-card').addEventListener('change', st.update);
  };

  /* ================================================================== DIFF */
  const myers = (a, b, LIMIT = 3500) => {
    const N = a.length, M = b.length, max = N + M; const off = max + 1;
    const v = new Int32Array(2 * max + 3); const trace = [];
    for (let d = 0; d <= max; d++) {
      if (d > LIMIT) return null;
      for (let k = -d; k <= d; k += 2) {
        let x = (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) ? v[off + k + 1] : v[off + k - 1] + 1;
        let y = x - k;
        while (x < N && y < M && a[x] === b[y]) { x++; y++; }
        v[off + k] = x;
        if (x >= N && y >= M) {
          const ops = []; let X = N, Y = M;
          for (let dd = d; dd > 0; dd--) {
            const V = trace[dd - 1]; const kk = X - Y; const get = q => V[q + dd - 1];
            const pk = (kk === -dd || (kk !== dd && get(kk - 1) < get(kk + 1))) ? kk + 1 : kk - 1;
            const px = get(pk), py = px - pk;
            while (X > px && Y > py) { ops.push(['=', X - 1, Y - 1]); X--; Y--; }
            if (X === px) { ops.push(['+', -1, Y - 1]); Y--; } else { ops.push(['-', X - 1, -1]); X--; }
          }
          while (X > 0 && Y > 0) { ops.push(['=', X - 1, Y - 1]); X--; Y--; }
          return ops.reverse();
        }
      }
      trace.push(v.slice(off - d, off + d + 1));
    }
    return [];
  };
  D.diff = (a, b, keyA = a, keyB = b) => {
    let s = 0; while (s < keyA.length && s < keyB.length && keyA[s] === keyB[s]) s++;
    let e = 0; while (e < keyA.length - s && e < keyB.length - s && keyA[keyA.length - 1 - e] === keyB[keyB.length - 1 - e]) e++;
    const ia = keyA.slice(s, keyA.length - e), ib = keyB.slice(s, keyB.length - e);
    const map = new Map(); const id = x => { if (!map.has(x)) map.set(x, map.size); return map.get(x); };
    let mid = myers(ia.map(id), ib.map(id));
    if (!mid) mid = [...ia.map((_, i) => ['-', i, -1]), ...ib.map((_, j) => ['+', -1, j])];
    const ops = [];
    for (let i = 0; i < s; i++) ops.push(['=', i, i]);
    mid.forEach(([o, x, y]) => ops.push([o, x < 0 ? -1 : x + s, y < 0 ? -1 : y + s]));
    for (let i = 0; i < e; i++) ops.push(['=', keyA.length - e + i, keyB.length - e + i]);
    return ops;
  };
  const tokenizeWords = s => s.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) || [];
  const inlineDiff = (a, b, h) => {
    const ta = tokenizeWords(a), tb = tokenizeWords(b);
    const ops = D.diff(ta, tb);
    let L = '', R = '';
    for (const [o, x, y] of ops) {
      if (o === '=') { L += h.esc(ta[x]); R += h.esc(tb[y]); }
      else if (o === '-') L += `<del class="dv-del">${h.esc(ta[x])}</del>`;
      else R += `<ins class="dv-ins">${h.esc(tb[y])}</ins>`;
    }
    return [L, R];
  };
  D.diffChecker = (root, h) => {
    const A = D.editor({ rows: 12, wrap: 'soft' }), B = D.editor({ rows: 12, wrap: 'soft' });
    A.value = 'The quick brown fox\njumps over the lazy dog.\nRoses are red,\nviolets are blue.\nThis line stays the same.\nGoodbye!';
    B.value = 'The quick brown cat\njumps over the lazy dog.\nRoses are red,\nViolets are blue,\nsugar is sweet.\nThis line stays the same.';
    const mode = D.seg([['lines', 'Lines'], ['words', 'Words'], ['chars', 'Characters'], ['json', 'JSON (normalized)']], 'lines', () => run());
    const view = D.seg([['split', 'Side by side'], ['unified', 'Unified']], 'split', () => run());
    const ws = h.check('Ignore whitespace', false), cs = h.check('Ignore case', false), only = h.check('Only show changes', false);
    const out = el('div'), stats = h.stats([]), msg = el('div');
    let unifiedText = '';
    const norm = s => { let x = s; if (ws.input.checked) x = x.replace(/\s+/g, ' ').trim(); if (cs.input.checked) x = x.toLowerCase(); return x; };
    const sortKeys = v => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v;
    function run() {
      out.innerHTML = ''; msg.innerHTML = '';
      let a = A.value, b = B.value;
      if (mode.value === 'json') {
        try { a = JSON.stringify(sortKeys(D.parseJSON(a, true)), null, 2); } catch (e) { msg.append(h.note('Left side: ' + e.message.split('\n')[0], 'err')); return; }
        try { b = JSON.stringify(sortKeys(D.parseJSON(b, true)), null, 2); } catch (e) { msg.append(h.note('Right side: ' + e.message.split('\n')[0], 'err')); return; }
      }
      if (mode.value === 'words' || mode.value === 'chars') {
        const ta = mode.value === 'words' ? tokenizeWords(a) : [...a], tb = mode.value === 'words' ? tokenizeWords(b) : [...b];
        const ops = D.diff(ta, tb, ta.map(norm), tb.map(norm));
        let html = '', add = 0, del = 0;
        for (const [o, x, y] of ops) { if (o === '=') html += h.esc(tb[y]); else if (o === '-') { del++; html += `<del class="dv-del">${h.esc(ta[x])}</del>`; } else { add++; html += `<ins class="dv-ins">${h.esc(tb[y])}</ins>`; } }
        stats.set([['Added ' + mode.value, add], ['Removed ' + mode.value, del], ['Identical', !add && !del ? 'Yes ✅' : 'No']]);
        unifiedText = ops.map(([o, x, y]) => o === '=' ? tb[y] : o === '-' ? `[-${ta[x]}-]` : `{+${tb[y]}+}`).join('');
        out.append(el('pre', { class: 'mm-out dv-hl', html: html || '&nbsp;' }));
        return;
      }
      const la = a.split(/\r?\n/), lb = b.split(/\r?\n/);
      const ops = D.diff(la, lb, la.map(norm), lb.map(norm));
      const rows = []; let i = 0; let add = 0, del = 0;
      while (i < ops.length) {
        if (ops[i][0] === '=') { rows.push({ t: '=', l: ops[i][1], r: ops[i][2] }); i++; continue; }
        const dels = [], adds = [];
        while (i < ops.length && ops[i][0] !== '=') { if (ops[i][0] === '-') dels.push(ops[i][1]); else adds.push(ops[i][2]); i++; }
        del += dels.length; add += adds.length;
        for (let k = 0; k < Math.max(dels.length, adds.length); k++) rows.push({ t: 'c', l: dels[k] ?? -1, r: adds[k] ?? -1 });
      }
      stats.set([['Lines added', add], ['Lines removed', del], ['Unchanged', rows.filter(r => r.t === '=').length], ['Identical', !add && !del ? 'Yes ✅' : 'No']]);
      const ul = [];
      ops.forEach(([o, x, y]) => ul.push(o === '=' ? ' ' + lb[y] : o === '-' ? '-' + la[x] : '+' + lb[y]));
      unifiedText = `--- original\n+++ changed\n` + ul.join('\n');
      const keep = new Array(rows.length).fill(true);
      if (only.input.checked) { rows.forEach((r, k) => { keep[k] = false; }); rows.forEach((r, k) => { if (r.t === 'c') for (let q = Math.max(0, k - 2); q <= Math.min(rows.length - 1, k + 2); q++) keep[q] = true; }); }
      const table = el('table', { class: 'dv-diff' });
      let skipped = 0;
      const flushGap = () => { if (skipped) { table.append(el('tr', { class: 'gap' }, el('td', { colspan: view.value === 'split' ? 4 : 3 }, `⋯ ${skipped} unchanged line${skipped > 1 ? 's' : ''} ⋯`))); skipped = 0; } };
      rows.forEach((r, k) => {
        if (!keep[k]) { skipped++; return; }
        flushGap();
        if (view.value === 'split') {
          const tr = el('tr', { class: r.t === 'c' ? (r.l >= 0 && r.r < 0 ? 'del' : r.r >= 0 && r.l < 0 ? 'ins' : 'del ins') : '' });
          let L = r.l >= 0 ? h.esc(la[r.l]) : '', Rr = r.r >= 0 ? h.esc(lb[r.r]) : '';
          if (r.t === 'c' && r.l >= 0 && r.r >= 0) [L, Rr] = inlineDiff(la[r.l], lb[r.r], h);
          tr.append(el('td', { class: 'ln' }, r.l >= 0 ? r.l + 1 : ''), el('td', { class: 'tx l' + (r.t === 'c' && r.l >= 0 ? ' del' : ''), html: L }), el('td', { class: 'ln' }, r.r >= 0 ? r.r + 1 : ''), el('td', { class: 'tx r' + (r.t === 'c' && r.r >= 0 ? ' ins' : ''), html: Rr }));
          table.append(tr);
        } else {
          if (r.t === '=') table.append(el('tr', null, el('td', { class: 'ln' }, r.l + 1), el('td', { class: 'ln' }, r.r + 1), el('td', { class: 'tx' }, ' ' + la[r.l])));
          else {
            let L = r.l >= 0 ? h.esc(la[r.l]) : null, Rr = r.r >= 0 ? h.esc(lb[r.r]) : null;
            if (L != null && Rr != null) [L, Rr] = inlineDiff(la[r.l], lb[r.r], h);
            if (L != null) table.append(el('tr', null, el('td', { class: 'ln' }, r.l + 1), el('td', { class: 'ln' }), el('td', { class: 'tx del', html: '−' + L })));
            if (Rr != null) table.append(el('tr', null, el('td', { class: 'ln' }), el('td', { class: 'ln' }, r.r + 1), el('td', { class: 'tx ins', html: '+' + Rr })));
          }
        }
      });
      flushGap();
      out.append(el('div', { class: 'mm-tablewrap', style: 'max-height:640px' }, table));
    }
    const deb = h.debounce(run, 250);
    A.oninput = B.oninput = deb; [ws, cs, only].forEach(c => (c.input.onchange = run));
    const fileBtn = (ta, label) => { const b = D.openBtn(ta, '', label); return b; };
    root.append(h.card(h.row(el('b', null, 'Compare'), mode, el('b', null, 'View'), view), h.row(ws, cs, only)),
      h.grid(h.field('Original', A), h.field('Changed', B)),
      h.row(fileBtn(A, '📂 Open original'), fileBtn(B, '📂 Open changed'), h.btn('⇄ Swap sides', () => { [A.value, B.value] = [B.value, A.value]; run(); }), h.copyBtn(() => unifiedText, '📋 Copy as unified diff'), h.downloadBtn(() => unifiedText, 'changes.diff', '💾 Download .diff', 'text/x-diff')),
      msg, stats, out);
    run();
  };

  /* ================================================================== HASHES */
  D.md5 = bytes => {
    const K = new Int32Array(64); for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
    const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    const len = bytes.length; const nb = ((len + 8) >>> 6) + 1; const W = new Int32Array(nb * 16);
    for (let i = 0; i < len; i++) W[i >> 2] |= bytes[i] << ((i % 4) * 8);
    W[len >> 2] |= 0x80 << ((len % 4) * 8);
    W[nb * 16 - 2] = (len * 8) >>> 0; W[nb * 16 - 1] = Math.floor(len / 0x20000000);
    let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
    for (let blk = 0; blk < nb; blk++) {
      let A = a0, B = b0, C = c0, Dd = d0; const o = blk * 16;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & Dd); g = i; }
        else if (i < 32) { F = (Dd & B) | (~Dd & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ Dd; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~Dd); g = (7 * i) % 16; }
        const s = S[(i >> 4) * 4 + (i % 4)];
        F = (F + A + K[i] + W[o + g]) | 0; A = Dd; Dd = C; C = B; B = (B + ((F << s) | (F >>> (32 - s)))) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + Dd) | 0;
    }
    const out = new Uint8Array(16); [a0, b0, c0, d0].forEach((v, i) => { for (let j = 0; j < 4; j++) out[i * 4 + j] = (v >>> (j * 8)) & 255; });
    return out;
  };
  const hmacMd5 = (key, msg) => {
    if (key.length > 64) key = D.md5(key);
    const k = new Uint8Array(64); k.set(key);
    const ip = new Uint8Array(64 + msg.length), op = new Uint8Array(64 + 16);
    for (let i = 0; i < 64; i++) { ip[i] = k[i] ^ 0x36; op[i] = k[i] ^ 0x5c; }
    ip.set(msg, 64); op.set(D.md5(ip), 64); return D.md5(op);
  };
  let CRC_T;
  D.crc32 = bytes => { if (!CRC_T) { CRC_T = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC_T[n] = c; } } let c = -1; for (let i = 0; i < bytes.length; i++) c = CRC_T[(c ^ bytes[i]) & 255] ^ (c >>> 8); return new Uint8Array(new Uint32Array([(c ^ -1) >>> 0]).buffer).reverse(); };
  D.digest = async (alg, bytes, key) => {
    if (alg === 'MD5') return key ? hmacMd5(key, bytes) : D.md5(bytes);
    if (alg === 'CRC-32') return D.crc32(bytes);
    if (key) { const k = await crypto.subtle.importKey('raw', key.length ? key : new Uint8Array(1).subarray(0, 0), { name: 'HMAC', hash: alg }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, bytes)); }
    return new Uint8Array(await crypto.subtle.digest(alg, bytes));
  };
  D.hashTool = (root, h) => {
    const mode = D.seg([['text', '✍️ Text'], ['file', '📁 File']], 'text', v => { text.parentNode.hidden = v !== 'text'; drop.hidden = v !== 'file'; run(); });
    const text = h.textarea({ rows: 5 }); text.value = 'hello world';
    let fileBytes = null, fileName = '';
    const fileInfo = el('div');
    const drop = h.drop({ label: 'Drop a file to hash (it never leaves your computer)', onFiles: async ([f]) => { fileInfo.innerHTML = ''; fileInfo.append(h.note(`Reading ${f.name} (${h.fmtBytes(f.size)})…`)); fileBytes = await h.readBytes(f); fileName = f.name; run(); } });
    drop.hidden = true;
    const key = h.input({ placeholder: 'leave empty for a plain hash', class: 'mm-input mm-mono' });
    const keyEnc = h.select([['text', 'Text'], ['hex', 'Hex'], ['b64', 'Base64']], 'text');
    const fmt = h.select([['hex', 'hex (lowercase)'], ['HEX', 'HEX (uppercase)'], ['b64', 'Base64']], 'hex');
    const verify = h.input({ placeholder: 'paste a hash to check it', class: 'mm-input mm-mono' });
    const out = el('div'), msg = el('div');
    let seq = 0;
    async function run() {
      const my = ++seq; msg.innerHTML = '';
      const bytes = mode.value === 'text' ? enc.encode(text.value) : fileBytes;
      if (!bytes) { out.innerHTML = ''; msg.append(h.note('Choose a file to hash.')); return; }
      let k = null;
      try { if (key.value) k = keyEnc.value === 'hex' ? D.hexToBytes(key.value) : keyEnc.value === 'b64' ? D.b64ToBytes(key.value) : enc.encode(key.value); } catch (e) { msg.append(h.note('Key: ' + e.message, 'err')); return; }
      const algs = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512', ...(k ? [] : ['CRC-32'])];
      const t0 = performance.now();
      const res = [];
      for (const a of algs) { try { res.push([a, await D.digest(a, bytes, k)]); } catch (e) { res.push([a, null, e.message]); } }
      if (my !== seq) return;
      const want = verify.value.trim().replace(/\s/g, '');
      const fmtd = b => fmt.value === 'b64' ? D.bytesToB64(b) : D.hex(b, fmt.value === 'HEX');
      out.innerHTML = '';
      const g = el('div', { class: 'dv-kv' });
      let matched = null;
      for (const [a, b, err] of res) {
        const v = b ? fmtd(b) : 'Error: ' + err;
        const hit = want && b && [D.hex(b), D.bytesToB64(b)].some(x => x.toLowerCase() === want.toLowerCase());
        if (hit) matched = a;
        g.append(el('b', null, (k && a !== 'CRC-32' ? 'HMAC-' : '') + a, hit ? ' ✅' : ''), el('code', { style: hit ? 'outline:3px solid var(--teal)' : '' }, v), h.btn('Copy', () => h.copy(v), 'small'));
      }
      out.append(g);
      if (want) msg.append(h.note(matched ? `✅ Match! That is the ${matched} of this ${mode.value === 'file' ? 'file' : 'text'}.` : '❌ No match with any algorithm above.', matched ? 'ok' : 'err'));
      if (mode.value === 'file') { fileInfo.innerHTML = ''; fileInfo.append(h.stats([['File', fileName], ['Size', h.fmtBytes(bytes.length)], ['Time', Math.round(performance.now() - t0) + ' ms']])); }
    }
    const deb = h.debounce(run, 150);
    text.oninput = key.oninput = verify.oninput = deb; keyEnc.onchange = fmt.onchange = run;
    root.append(h.row(mode), h.field('Text', text), drop, fileInfo,
      h.card(h.row(h.field('HMAC secret key (optional)', key), h.field('Key is', keyEnc), h.field('Output', fmt)), h.field('Verify', verify)),
      msg, h.section('🔑 Hashes', out),
      h.note('MD5 and SHA-1 are fine for checksums but are broken for security. Use SHA-256 or better for anything that matters.'));
    run();
  };

  /* ================================================================== IDs */
  const uuid4 = () => { const b = D.randBytes(16); b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80; return fmtUuid(b); };
  let lastMs = 0, seqCounter = 0;
  const uuid7 = () => {
    const b = D.randBytes(16); let ms = Date.now();
    if (ms <= lastMs) { seqCounter++; ms = lastMs; } else { seqCounter = D.randBytes(1)[0] & 0x3f; lastMs = ms; }
    const t = BigInt(ms); for (let i = 0; i < 6; i++) b[i] = Number((t >> BigInt(8 * (5 - i))) & 255n);
    b[6] = 0x70 | ((seqCounter >> 8) & 0x0f); b[7] = seqCounter & 0xff;
    b[8] = (b[8] & 0x3f) | 0x80; return fmtUuid(b);
  };
  const fmtUuid = b => { const x = D.hex(b); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`; };
  D.uuidTool = (root, h) => {
    const ver = h.select([['4', 'Version 4 (random)'], ['7', 'Version 7 (time-ordered)'], ['nil', 'Nil (all zeros)'], ['max', 'Max (all f)']], '4');
    const count = h.num({ value: 5, min: 1, max: 10000, style: 'max-width:110px' });
    const up = h.check('UPPERCASE', false), noh = h.check('No hyphens', false), br = h.check('{braces}', false), q = h.check('"quoted",', false);
    const out = h.textarea({ rows: 10, readOnly: true });
    const gen = () => {
      const n = Math.min(10000, Math.max(1, parseInt(count.value) || 1));
      const list = Array.from({ length: n }, () => {
        let u = ver.value === '4' ? uuid4() : ver.value === '7' ? uuid7() : ver.value === 'nil' ? '00000000-0000-0000-0000-000000000000' : 'ffffffff-ffff-ffff-ffff-ffffffffffff';
        if (noh.input.checked) u = u.replace(/-/g, ''); if (up.input.checked) u = u.toUpperCase(); if (br.input.checked) u = '{' + u + '}'; if (q.input.checked) u = '"' + u + '",';
        return u;
      });
      out.value = list.join('\n');
    };
    const insp = h.input({ placeholder: 'paste any UUID to inspect it', class: 'mm-input mm-mono' }), info = el('div');
    insp.oninput = () => {
      info.innerHTML = ''; const s = insp.value.trim().replace(/[{}"urn:uuid]/gi, m => /[0-9a-f]/i.test(m) ? m : '').replace(/^urn:uuid:/i, '');
      const hx = insp.value.trim().replace(/^urn:uuid:/i, '').replace(/[{}"\s-]/g, '');
      if (!hx) return;
      if (!/^[0-9a-f]{32}$/i.test(hx)) { info.append(h.note('Not a valid UUID: it should have 32 hex digits.', 'err')); return; }
      void s;
      const v = parseInt(hx[12], 16), varN = parseInt(hx[16], 16);
      const variant = varN < 8 ? 'NCS (old)' : varN < 12 ? 'RFC 9562 (standard)' : varN < 14 ? 'Microsoft' : 'Future';
      const pairs = [['Canonical', fmtUuid(D.hexToBytes(hx))], ['Version', v + ({ 1: ' (time + MAC)', 2: ' (DCE security)', 3: ' (MD5 name)', 4: ' (random)', 5: ' (SHA-1 name)', 6: ' (reordered time)', 7: ' (Unix time + random)', 8: ' (custom)' }[v] || '')], ['Variant', variant]];
      if (v === 7) { const ms = parseInt(hx.slice(0, 12), 16); pairs.push(['Created at', new Date(ms).toISOString() + '  (' + new Date(ms).toLocaleString() + ')']); }
      if (v === 1 || v === 6) { const th = v === 1 ? hx.slice(13, 16) + hx.slice(8, 12) + hx.slice(0, 8) : hx.slice(0, 12) + hx.slice(13, 16); const t100 = BigInt('0x' + th); const ms = Number((t100 - 122192928000000000n) / 10000n); pairs.push(['Created at', new Date(ms).toISOString()], ['Node (MAC)', hx.slice(20).replace(/(..)(?!$)/g, '$1:')]); }
      pairs.push(['As Base64', D.bytesToB64(D.hexToBytes(hx))], ['As integer', BigInt('0x' + hx).toString()]);
      info.append(D.kv(pairs));
    };
    [ver, count, up.input, noh.input, br.input, q.input].forEach(x => (x.onchange = gen));
    root.append(h.card(h.row(h.field('Type', ver), h.field('How many', count), up, noh, br, q)),
      h.row(h.btn('🎲 Generate', gen, 'primary'), h.copyBtn(() => out.value, '📋 Copy all'), h.downloadBtn(() => out.value, 'uuids.txt', '💾 Download')), out,
      h.section('🔍 Inspect a UUID', insp, info),
      h.note('v7 IDs start with the current time, so they sort in creation order: great as database keys. All randomness comes from crypto.getRandomValues.'));
    gen();
  };
  const NANO_ALPHA = { url: 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict', alnum: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', lower: '0123456789abcdefghijklmnopqrstuvwxyz', hex: '0123456789abcdef', num: '0123456789', nolook: '346789ABCDEFGHJKLMNPQRTUVWXYabcdefghijkmnpqrtwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' };
  D.nanoid = (alphabet, size) => {
    const L = alphabet.length; if (L < 2 || L > 256) throw new Error('The alphabet needs 2 to 256 characters.');
    const mask = (2 << (31 - Math.clz32((L - 1) | 1))) - 1; const step = Math.ceil((1.6 * mask * size) / L);
    let id = '';
    while (true) { const b = D.randBytes(step); for (let i = 0; i < step; i++) { const c = alphabet[b[i] & mask]; if (c !== undefined) { id += c; if (id.length === size) return id; } } }
  };
  D.nanoidTool = (root, h) => {
    const preset = h.select([['url', 'URL-safe (A-Za-z0-9_-)'], ['alnum', 'Letters + numbers'], ['lower', 'Lowercase + numbers'], ['hex', 'Hex'], ['num', 'Numbers only'], ['nolook', 'No look-alikes (no 0/O, 1/l/I)'], ['upper', 'Uppercase letters'], ['custom', 'Custom…']], 'url');
    const alpha = h.input({ value: NANO_ALPHA.url, class: 'mm-input mm-mono' });
    const size = h.num({ value: 21, min: 2, max: 256, style: 'max-width:100px' }), count = h.num({ value: 10, min: 1, max: 5000, style: 'max-width:100px' });
    const prefix = h.input({ placeholder: 'e.g. user_', style: 'max-width:140px' });
    const out = h.textarea({ rows: 10, readOnly: true }), info = el('div');
    preset.onchange = () => { if (preset.value !== 'custom') alpha.value = NANO_ALPHA[preset.value]; gen(); };
    const gen = () => {
      info.innerHTML = '';
      try {
        const a = [...new Set(alpha.value)].join(''); const n = Math.max(2, Math.min(256, +size.value || 21));
        out.value = Array.from({ length: Math.max(1, Math.min(5000, +count.value || 1)) }, () => prefix.value + D.nanoid(a, n)).join('\n');
        const bits = n * Math.log2(a.length);
        const per1pct = Math.sqrt(2 * Math.pow(2, bits) * -Math.log(0.99));
        const fmtBig = x => x > 1e15 ? x.toExponential(1) : Math.round(x).toLocaleString();
        info.append(h.stats([['Alphabet size', a.length], ['Bits of randomness', bits.toFixed(1)], ['IDs before a 1% chance of any repeat', fmtBig(per1pct)]]));
      } catch (e) { info.append(h.note(e.message, 'err')); }
    };
    [size, count, prefix].forEach(x => (x.oninput = h.debounce(gen, 150))); alpha.oninput = h.debounce(() => { preset.value = 'custom'; gen(); }, 150);
    root.append(h.card(h.row(h.field('Alphabet', preset), h.field('Length', size), h.field('How many', count), h.field('Prefix', prefix)), h.field('Characters used', alpha)),
      h.row(h.btn('🎲 Generate', gen, 'primary'), h.copyBtn(() => out.value, '📋 Copy all'), h.downloadBtn(() => out.value, 'ids.txt', '💾 Download')), out, info);
    gen();
  };

  /* ================================================================== JWT */
  const ALGS = {
    HS256: { k: 'hmac', hash: 'SHA-256' }, HS384: { k: 'hmac', hash: 'SHA-384' }, HS512: { k: 'hmac', hash: 'SHA-512' },
    RS256: { k: 'rsa', imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, sig: { name: 'RSASSA-PKCS1-v1_5' } }, RS384: { k: 'rsa', imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-384' }, sig: { name: 'RSASSA-PKCS1-v1_5' } }, RS512: { k: 'rsa', imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-512' }, sig: { name: 'RSASSA-PKCS1-v1_5' } },
    PS256: { k: 'rsa', imp: { name: 'RSA-PSS', hash: 'SHA-256' }, sig: { name: 'RSA-PSS', saltLength: 32 } }, PS384: { k: 'rsa', imp: { name: 'RSA-PSS', hash: 'SHA-384' }, sig: { name: 'RSA-PSS', saltLength: 48 } }, PS512: { k: 'rsa', imp: { name: 'RSA-PSS', hash: 'SHA-512' }, sig: { name: 'RSA-PSS', saltLength: 64 } },
    ES256: { k: 'ec', imp: { name: 'ECDSA', namedCurve: 'P-256' }, sig: { name: 'ECDSA', hash: 'SHA-256' } }, ES384: { k: 'ec', imp: { name: 'ECDSA', namedCurve: 'P-384' }, sig: { name: 'ECDSA', hash: 'SHA-384' } }, ES512: { k: 'ec', imp: { name: 'ECDSA', namedCurve: 'P-521' }, sig: { name: 'ECDSA', hash: 'SHA-512' } },
    EdDSA: { k: 'ed', imp: { name: 'Ed25519' }, sig: { name: 'Ed25519' } },
  };
  const pemToDer = (pem, want) => {
    const m = pem.match(/-----BEGIN ([A-Z ]+)-----([\s\S]+?)-----END \1-----/);
    if (!m) throw new Error('Paste a PEM key (-----BEGIN … KEY-----) or a JWK.');
    if (/RSA (PUBLIC|PRIVATE) KEY/.test(m[1])) throw new Error(`"${m[1]}" is the old PKCS#1 format. Convert it to ${want === 'private' ? 'PKCS#8 ("PRIVATE KEY")' : 'SPKI ("PUBLIC KEY")'}, e.g. with: openssl pkey -in key.pem${want === 'private' ? '' : ' -pubin -pubout'}`);
    if (/EC PRIVATE KEY/.test(m[1])) throw new Error('"EC PRIVATE KEY" is SEC1 format. Convert to PKCS#8 with: openssl pkcs8 -topk8 -nocrypt -in key.pem');
    if (/CERTIFICATE/.test(m[1])) throw new Error('Certificates are not supported here; paste the public key (openssl x509 -pubkey -noout -in cert.pem).');
    return { der: D.b64ToBytes(m[2]), label: m[1] };
  };
  const toPem = (buf, label) => `-----BEGIN ${label}-----\n${D.bytesToB64(new Uint8Array(buf)).match(/.{1,64}/g).join('\n')}\n-----END ${label}-----`;
  D.importJwtKey = async (alg, keyText, use, kid) => {
    const A = ALGS[alg]; if (!A) throw new Error('Unsupported algorithm "' + alg + '".');
    if (A.k === 'hmac') return crypto.subtle.importKey('raw', keyText, { name: 'HMAC', hash: A.hash }, false, [use]);
    const t = keyText.trim();
    if (t.startsWith('{')) {
      let j = JSON.parse(t); if (j.keys) { j = j.keys.find(k => !kid || k.kid === kid) || j.keys[0]; }
      j = Object.assign({}, j); delete j.alg; delete j.use; delete j.key_ops;
      if (use === 'verify') { delete j.d; delete j.p; delete j.q; delete j.dp; delete j.dq; delete j.qi; }
      return crypto.subtle.importKey('jwk', j, A.imp, false, [use]);
    }
    const { der, label } = pemToDer(t, use === 'sign' ? 'private' : 'public');
    if (use === 'sign' && label !== 'PRIVATE KEY') throw new Error('Signing needs a PRIVATE KEY.');
    if (use === 'verify' && label === 'PRIVATE KEY') throw new Error('Paste the PUBLIC key to verify.');
    return crypto.subtle.importKey(use === 'sign' ? 'pkcs8' : 'spki', der, A.imp, false, [use]);
  };
  const b64urlJson = s => { try { return JSON.parse(dec.decode(D.b64ToBytes(s))); } catch { throw new Error('This part is not valid Base64url-encoded JSON.'); } };
  const CLAIMS = { iss: 'Issuer: who created the token', sub: 'Subject: who the token is about (often a user id)', aud: 'Audience: who the token is meant for', exp: 'Expires at', nbf: 'Not valid before', iat: 'Issued at', jti: 'Token id (unique)', name: 'Full name', email: 'Email address', scope: 'Permissions (space separated)', roles: 'Roles', azp: 'Authorized party', nonce: 'Nonce (replay protection)', sid: 'Session id', auth_time: 'Time the user logged in' };
  const relTime = sec => { const d = sec * 1000 - Date.now(); const a = Math.abs(d) / 1000; const [v, u] = a < 60 ? [a, 'second'] : a < 3600 ? [a / 60, 'minute'] : a < 86400 ? [a / 3600, 'hour'] : a < 86400 * 365 ? [a / 86400, 'day'] : [a / 86400 / 365, 'year']; return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(Math.round(d < 0 ? -v : v), u); };
  D.jwtDecoder = (root, h) => {
    const tok = h.textarea({ rows: 4, class: 'mm-input mm-ta mm-mono' });
    (async () => {
      if (tok.value) return;
      const hd = D.b64url(enc.encode('{"alg":"HS256","typ":"JWT"}')), pl = D.b64url(enc.encode(JSON.stringify({ sub: '1234567890', name: 'Mr. Morris', role: 'teacher', iat: 1765152000, exp: 4920825600 })));
      const k = await crypto.subtle.importKey('raw', enc.encode('magic-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', k, enc.encode(hd + '.' + pl));
      if (!tok.value) { tok.value = hd + '.' + pl + '.' + D.b64url(new Uint8Array(sig)); decode(); }
    })();
    const colored = el('div', { class: 'dv-tok mm-out' });
    const hdr = D.pre(''), pay = D.pre(''), claims = el('div'), msg = el('div');
    const secret = h.input({ value: 'magic-secret', class: 'mm-input mm-mono' }), b64 = h.check('Secret is Base64', false);
    const pub = h.textarea({ rows: 5, placeholder: '-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----   or a JWK / JWKS JSON' });
    const vres = el('div'); const hsBox = h.row(h.field('Secret', secret), b64), pkBox = h.field('Public key (PEM or JWK)', pub);
    let parts = null, header = null;
    const decode = () => {
      msg.innerHTML = ''; claims.innerHTML = ''; hdr.textContent = pay.textContent = ''; colored.innerHTML = ''; parts = null;
      const t = tok.value.trim().replace(/^Bearer\s+/i, ''); if (!t) return;
      const p = t.split('.');
      colored.innerHTML = p.map((x, i) => `<span class="${['h', 'p', 's'][i] || ''}">${h.esc(x)}</span>`).join('.');
      if (p.length === 5) { msg.append(h.note('This has 5 parts, so it is an encrypted JWE token. Its contents cannot be read without the decryption key; only the header is shown.', 'warn')); try { hdr.textContent = JSON.stringify(b64urlJson(p[0]), null, 2); } catch { } return; }
      if (p.length !== 3) { msg.append(h.note('A JWT has 3 parts separated by dots (header.payload.signature). This has ' + p.length + '.', 'err')); return; }
      try { header = b64urlJson(p[0]); hdr.textContent = JSON.stringify(header, null, 2); } catch (e) { msg.append(h.note('Header: ' + e.message, 'err')); return; }
      let payload; try { payload = b64urlJson(p[1]); pay.textContent = JSON.stringify(payload, null, 2); } catch (e) { msg.append(h.note('Payload: ' + e.message, 'err')); return; }
      parts = p;
      const rows = [];
      for (const [k, v] of Object.entries(payload)) {
        let shown = typeof v === 'object' ? JSON.stringify(v) : String(v);
        if (['exp', 'nbf', 'iat', 'auth_time'].includes(k) && typeof v === 'number') shown = `${v} → ${new Date(v * 1000).toLocaleString()} (${relTime(v)})`;
        rows.push([el('code', { class: 'dv-inline' }, k), shown, CLAIMS[k] || '']);
      }
      claims.append(h.table(['Claim', 'Value', 'Meaning'], rows));
      const now = Date.now() / 1000;
      if (typeof payload.exp === 'number') msg.append(h.note(payload.exp < now ? `⏰ Expired ${relTime(payload.exp)}.` : `✅ Not expired: expires ${relTime(payload.exp)}.`, payload.exp < now ? 'err' : 'ok'));
      if (typeof payload.nbf === 'number' && payload.nbf > now) msg.append(h.note('⏳ Not valid yet (nbf is in the future).', 'warn'));
      if (header.alg === 'none') msg.append(h.note('⚠️ alg "none" means the token is not signed at all. Never accept these.', 'err'));
      const A = ALGS[header.alg]; hsBox.hidden = !(A && A.k === 'hmac'); pkBox.hidden = !A || A.k === 'hmac';
      verify();
    };
    const verify = async () => {
      vres.innerHTML = ''; if (!parts || !header) return;
      const A = ALGS[header.alg]; if (!A) { vres.append(h.note(`Can't verify algorithm "${header.alg}".`, 'warn')); return; }
      try {
        let key;
        if (A.k === 'hmac') { if (!secret.value) { vres.append(h.note('Enter the secret to check the signature.')); return; } key = await D.importJwtKey(header.alg, b64.input.checked ? D.b64ToBytes(secret.value) : enc.encode(secret.value), 'verify'); }
        else { if (!pub.value.trim()) { vres.append(h.note('Paste the public key to check the signature.')); return; } key = await D.importJwtKey(header.alg, pub.value, 'verify', header.kid); }
        const ok = await crypto.subtle.verify(A.k === 'hmac' ? 'HMAC' : A.sig, key, D.b64ToBytes(parts[2]), enc.encode(parts[0] + '.' + parts[1]));
        vres.append(h.note(ok ? '✅ Signature verified: this token was signed with that key and has not been changed.' : '❌ Invalid signature: wrong key, or the token was changed.', ok ? 'ok' : 'err'));
      } catch (e) { vres.append(h.note('⚠️ ' + (e.message || 'Could not use that key for ' + header.alg), 'err')); }
    };
    tok.oninput = h.debounce(decode, 150); secret.oninput = h.debounce(verify, 200); pub.oninput = h.debounce(verify, 300); b64.input.onchange = verify;
    root.append(h.field('JSON Web Token', tok), colored, msg, h.grid(h.field('Header', hdr), h.field('Payload', pay)), h.section('📋 Claims', claims), h.section('🔏 Verify signature', hsBox, pkBox, vres),
      h.note('Decoding happens right here; your token is never sent anywhere. Remember: anyone can read a JWT payload, signing only stops changes.'));
    decode();
  };
  D.jwtGenerator = (root, h) => {
    const alg = h.select(Object.keys(ALGS), 'HS256');
    const hdr = D.editor({ rows: 4 }), pay = D.editor({ rows: 9 });
    const now = Math.floor(Date.now() / 1000);
    pay.value = JSON.stringify({ sub: 'student-42', name: 'Ada Lovelace', role: 'student', iat: now, exp: now + 3600 }, null, 2);
    const secret = h.input({ value: 'change-me-to-a-long-random-secret', class: 'mm-input mm-mono' }), b64 = h.check('Secret is Base64', false);
    const priv = h.textarea({ rows: 6, placeholder: '-----BEGIN PRIVATE KEY-----  (PKCS#8) or a private JWK' }), pubOut = h.textarea({ rows: 5, readOnly: true });
    const hsBox = h.row(h.field('Secret', secret), b64, h.btn('🎲 Random secret', () => { secret.value = D.b64url(D.randBytes(48)); b64.input.checked = false; sign(); }, 'small'));
    const pkBox = el('div', { class: 'mm-toolbody' }, h.field('Private key', priv), h.row(h.btn('🔑 Generate a new key pair', () => h.busy(genBtn, genKeys), 'teal')), h.field('Matching public key (share this one for verifying)', pubOut));
    const genBtn = pkBox.querySelector('button');
    const out = el('div', { class: 'dv-tok mm-out' }), msg = el('div'); let token = '';
    const syncHeader = () => { let o = {}; try { o = JSON.parse(hdr.value || '{}'); } catch { } o.alg = alg.value; o.typ = o.typ || 'JWT'; hdr.value = JSON.stringify(o, null, 2); };
    const genKeys = async () => {
      const A = ALGS[alg.value];
      const params = A.k === 'rsa' ? Object.assign({}, A.imp, { modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }) : A.imp;
      const kp = await crypto.subtle.generateKey(params, true, ['sign', 'verify']);
      priv.value = toPem(await crypto.subtle.exportKey('pkcs8', kp.privateKey), 'PRIVATE KEY');
      pubOut.value = toPem(await crypto.subtle.exportKey('spki', kp.publicKey), 'PUBLIC KEY');
      sign();
    };
    const sign = async () => {
      msg.innerHTML = ''; out.innerHTML = ''; token = '';
      const A = ALGS[alg.value]; hsBox.hidden = A.k !== 'hmac'; pkBox.hidden = A.k === 'hmac';
      let H, Pl;
      try { H = JSON.parse(hdr.value); } catch (e) { msg.append(h.note('Header is not valid JSON: ' + e.message, 'err')); return; }
      try { Pl = JSON.parse(pay.value); } catch (e) { msg.append(h.note('Payload is not valid JSON: ' + e.message, 'err')); return; }
      H.alg = alg.value;
      const input = D.b64url(enc.encode(JSON.stringify(H))) + '.' + D.b64url(enc.encode(JSON.stringify(Pl)));
      try {
        let key;
        if (A.k === 'hmac') { const kb = b64.input.checked ? D.b64ToBytes(secret.value) : enc.encode(secret.value); if (!kb.length) throw new Error('Enter a secret.'); key = await D.importJwtKey(alg.value, kb, 'sign'); if (kb.length < { 'SHA-256': 32, 'SHA-384': 48, 'SHA-512': 64 }[A.hash]) msg.append(h.note(`For ${alg.value} the secret should be at least ${{ 'SHA-256': 32, 'SHA-384': 48, 'SHA-512': 64 }[A.hash]} bytes long.`, 'warn')); }
        else { if (!priv.value.trim()) { msg.append(h.note('Paste a private key or press "Generate a new key pair".')); return; } key = await D.importJwtKey(alg.value, priv.value, 'sign'); }
        const sig = await crypto.subtle.sign(A.k === 'hmac' ? 'HMAC' : A.sig, key, enc.encode(input));
        token = input + '.' + D.b64url(new Uint8Array(sig));
        const p = token.split('.'); out.innerHTML = p.map((x, i) => `<span class="${'hps'[i]}">${h.esc(x)}</span>`).join('.');
      } catch (e) { msg.append(h.note('⚠️ ' + (e.message || 'This browser cannot sign with ' + alg.value), 'err')); }
    };
    const setClaim = (k, v) => { let o; try { o = JSON.parse(pay.value); } catch { o = {}; } o[k] = v; pay.value = JSON.stringify(o, null, 2); sign(); };
    alg.onchange = () => { syncHeader(); const A = ALGS[alg.value]; if (A.k !== 'hmac') { priv.value = ''; pubOut.value = ''; } sign(); };
    hdr.oninput = pay.oninput = secret.oninput = priv.oninput = h.debounce(sign, 200); b64.input.onchange = sign;
    syncHeader();
    root.append(h.card(h.row(h.field('Algorithm', alg)), hsBox, pkBox),
      h.grid(h.field('Header', hdr), h.field('Payload (claims)', pay)),
      h.row(el('b', null, 'Quick claims:'), h.btn('iat = now', () => setClaim('iat', Math.floor(Date.now() / 1000)), 'small'), h.btn('exp = +1 hour', () => setClaim('exp', Math.floor(Date.now() / 1000) + 3600), 'small'), h.btn('exp = +1 day', () => setClaim('exp', Math.floor(Date.now() / 1000) + 86400), 'small'), h.btn('nbf = now', () => setClaim('nbf', Math.floor(Date.now() / 1000)), 'small'), h.btn('jti = random', () => setClaim('jti', uuid4()), 'small')),
      msg, h.field('Signed token', out), h.row(h.copyBtn(() => token, '📋 Copy token'), h.btn('🔍 Open in JWT Decoder', () => { sessionStorage.setItem('dv-jwt', token); location.hash = '#/t/jwt-decoder'; })),
      h.note('Keys are made and used only in this tab. EdDSA (Ed25519) needs a recent browser.'));
    sign();
  };
  { const orig = D.jwtDecoder; D.jwtDecoder = (root, h) => { const r = orig(root, h); const t = sessionStorage.getItem('dv-jwt'); if (t) { sessionStorage.removeItem('dv-jwt'); const ta = root.querySelector('textarea'); ta.value = t; ta.dispatchEvent(new Event('input')); } return r; }; }

  /* ================================================================== TIME */
  const tzOffset = (ms, tz) => {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const p = Object.fromEntries(f.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
  };
  D.zonedToUtc = (y, mo, d, hh, mi, ss, tz) => { const g = Date.UTC(y, mo, d, hh, mi, ss); let t = g - tzOffset(g, tz); t = g - tzOffset(t, tz); return t; };
  const fmtOff = m => { const s = m < 0 ? '-' : '+'; m = Math.abs(m); return `UTC${s}${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const isoWeek = d => { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 86400000 + 1) / 7); };
  D.timestampTool = (root, h) => {
    const nowS = el('div', { class: 'mm-big mm-mono', style: 'font-size:34px' }), nowIso = el('div', { class: 'mm-muted mm-mono', style: 'text-align:center' });
    const tick = () => { const n = Date.now(); nowS.textContent = Math.floor(n / 1000); nowIso.textContent = new Date(n).toISOString() + '  ·  ' + n + ' ms'; };
    const timer = setInterval(tick, 250); tick();
    const inp = h.input({ value: String(Math.floor(Date.now() / 1000)), class: 'mm-input mm-mono' });
    const unit = h.select([['auto', 'Auto-detect'], ['s', 'Seconds'], ['ms', 'Milliseconds'], ['us', 'Microseconds'], ['ns', 'Nanoseconds']], 'auto');
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const zones = [...new Set(['UTC', local, ...(Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Australia/Sydney'])])];
    const extraZones = ['UTC', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
    const out = el('div'), msg = el('div');
    const parseInput = s => {
      s = s.trim(); if (!s) throw new Error('Type a timestamp or a date.');
      if (/^-?\d+(\.\d+)?$/.test(s)) {
        const digits = s.replace(/^-|\.\d+$/g, '').length; let u = unit.value;
        if (u === 'auto') u = digits <= 11 ? 's' : digits <= 14 ? 'ms' : digits <= 17 ? 'us' : 'ns';
        const n = Number(s); return { ms: u === 's' ? n * 1000 : u === 'ms' ? n : u === 'us' ? n / 1000 : n / 1e6, how: { s: 'seconds', ms: 'milliseconds', us: 'microseconds', ns: 'nanoseconds' }[u] };
      }
      let t = Date.parse(s); if (isNaN(t) && /^\d{4}-\d\d-\d\d \d/.test(s)) t = Date.parse(s.replace(' ', 'T'));
      if (isNaN(t)) throw new Error('Could not understand that date. Try 2026-12-08T14:30:00Z or a number like 1765200000.');
      return { ms: t, how: 'date text' + (/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? '' : ' (read as your local time)') };
    };
    const draw = () => {
      out.innerHTML = ''; msg.innerHTML = '';
      let r; try { r = parseInput(inp.value); } catch (e) { msg.append(h.note(e.message, 'err')); return; }
      const d = new Date(r.ms); if (isNaN(d)) { msg.append(h.note('That is outside the range a date can hold.', 'err')); return; }
      msg.append(h.note('Read as ' + r.how + '.'));
      const doy = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);
      const rel = (() => { const diff = r.ms - Date.now(); const a = Math.abs(diff) / 1000; const [v, u] = a < 60 ? [a, 'second'] : a < 3600 ? [a / 60, 'minute'] : a < 86400 ? [a / 3600, 'hour'] : a < 2592000 ? [a / 86400, 'day'] : a < 31536000 ? [a / 2592000, 'month'] : [a / 31536000, 'year']; return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(Math.round(diff < 0 ? -v : v), u); })();
      out.append(h.card(D.kv([
        ['Unix seconds', Math.floor(r.ms / 1000)], ['Unix milliseconds', Math.round(r.ms)], ['ISO 8601 (UTC)', d.toISOString()], ['ISO 8601 (local)', (() => { const o = -d.getTimezoneOffset(); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${fmtOff(o).slice(3)}`; })()],
        ['RFC 2822 / HTTP', d.toUTCString()], ['Your time (' + local + ')', d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' })], ['Relative', rel],
        ['Day of year', doy], ['ISO week', `${isoWeek(d)}`], ['Excel / Sheets serial', ((r.ms / 86400000) + 25569).toFixed(6)], ['LDAP / Windows FILETIME', String(BigInt(Math.round(r.ms)) * 10000n + 116444736000000000n)],
      ])));
      out.append(h.section('🌍 Around the world', h.table(['Time zone', 'Local time', 'Offset'], extraZones.map(z => { try { return [z, d.toLocaleString(undefined, { timeZone: z, dateStyle: 'medium', timeStyle: 'medium' }), fmtOff(Math.round(tzOffset(r.ms, z) / 60000))]; } catch { return [z, '-', '-']; } }))));
    };
    inp.oninput = h.debounce(draw, 150); unit.onchange = draw;
    /* reverse: date → timestamp */
    const dt = h.input({ type: 'datetime-local', step: 1 }); const tz = h.select(zones.map(z => [z, z]), zones.includes(local) ? local : 'UTC');
    const pad = n => String(n).padStart(2, '0'); const n0 = new Date(); dt.value = `${n0.getFullYear()}-${pad(n0.getMonth() + 1)}-${pad(n0.getDate())}T${pad(n0.getHours())}:${pad(n0.getMinutes())}:00`;
    const rev = el('div');
    const drawRev = () => {
      rev.innerHTML = ''; const m = dt.value.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?/); if (!m) return;
      const t = D.zonedToUtc(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0), tz.value || 'UTC');
      rev.append(D.kv([['Unix seconds', Math.floor(t / 1000)], ['Unix milliseconds', t], ['ISO 8601 (UTC)', new Date(t).toISOString()]]));
    };
    dt.oninput = tz.onchange = drawRev;
    root.append(h.section('⏱️ Right now', nowS, nowIso, h.row(h.btn('Use now', () => { inp.value = String(Math.floor(Date.now() / 1000)); draw(); }, 'small'), h.copyBtn(() => nowS.textContent, 'Copy seconds'))),
      h.card(h.row(h.field('Timestamp or date', inp), h.field('Unit', unit))), msg, out,
      h.section('📅 Date → timestamp', h.row(h.field('Date and time', dt), h.field('In time zone', tz)), rev));
    draw(); drawRev();
    return () => clearInterval(timer);
  };

  /* ================================================================== CRON */
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOWS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const MONTH_N = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DOW_N = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const CF = [{ n: 'second', min: 0, max: 59 }, { n: 'minute', min: 0, max: 59 }, { n: 'hour', min: 0, max: 23 }, { n: 'day of month', min: 1, max: 31 }, { n: 'month', min: 1, max: 12, names: MONTHS }, { n: 'day of week', min: 0, max: 7, names: DOWS }];
  const MACROS = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };
  const cronField = (raw, f) => {
    const set = new Set(); const parts = [];
    const val = x => { const u = x.toUpperCase(); if (f.names && f.names.includes(u)) return f.names.indexOf(u) + (f.n === 'month' ? 1 : 0); if (!/^\d+$/.test(x)) throw new Error(`"${x}" is not valid in the ${f.n} field.`); const n = +x; if (n < f.min || n > f.max) throw new Error(`${n} is out of range for ${f.n} (${f.min}–${f.max}).`); return n; };
    for (const p of raw.split(',')) {
      const m = p.match(/^(\*|\?|[A-Za-z0-9]+(?:-[A-Za-z0-9]+)?)(?:\/(\d+))?$/);
      if (!m) { if (/[LW#]/.test(p)) throw new Error(`"${p}" uses L, W or # (Quartz extensions). Standard cron doesn't support those.`); throw new Error(`Can't read "${p}" in the ${f.n} field.`); }
      const step = m[2] ? +m[2] : 1; if (step < 1) throw new Error('A step of 0 never runs.');
      let a, b;
      if (m[1] === '*' || m[1] === '?') { a = f.min; b = f.n === 'day of week' ? 6 : f.max; }
      else if (m[1].includes('-')) { [a, b] = m[1].split('-').map(val); if (a > b) throw new Error(`Range ${m[1]} goes backwards.`); }
      else { a = val(m[1]); b = m[2] ? (f.n === 'day of week' ? 6 : f.max) : a; }
      for (let i = a; i <= b; i += step) set.add(f.n === 'day of week' && i === 7 ? 0 : i);
      parts.push({ raw: p, star: m[1] === '*' || m[1] === '?', a, b, step, single: !m[1].includes('-') && m[1] !== '*' && m[1] !== '?' && !m[2], m1: m[1] });
    }
    return { raw, set, parts, any: raw === '*' || raw === '?' };
  };
  D.parseCron = expr => {
    let s = expr.trim().replace(/\s+/g, ' ');
    if (/^@reboot$/i.test(s)) throw new Error('@reboot runs once when the computer starts; it has no schedule to preview.');
    if (MACROS[s.toLowerCase()]) s = MACROS[s.toLowerCase()];
    let f = s.split(' ');
    if (f.length === 7) throw new Error('7 fields looks like a Quartz expression with a year. Remove the year (last field) to preview it.');
    if (f.length !== 5 && f.length !== 6) throw new Error(`Cron needs 5 fields (minute hour day month weekday); this has ${f.length}.`);
    const hasSec = f.length === 6; if (!hasSec) f = ['0', ...f];
    const r = f.map((x, i) => cronField(x, CF[i]));
    return { hasSec, sec: r[0], min: r[1], hour: r[2], dom: r[3], mon: r[4], dow: r[5], norm: s };
  };
  const t12 = (H, M) => { const ap = H < 12 ? 'AM' : 'PM'; const hh = H % 12 || 12; return `${hh}:${String(M).padStart(2, '0')} ${ap}`; };
  const listJoin = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const fieldPhrase = (fld, unit, name) => listJoin(fld.parts.map(p => {
    const N = v => name ? name(v) : String(v);
    if (p.star && p.step === 1) return 'every ' + unit;
    if (p.star) return `every ${p.step} ${unit}s`;
    if (p.m1.includes('-') && p.step > 1) return `every ${p.step} ${unit}s from ${N(p.a)} through ${N(p.b)}`;
    if (p.m1.includes('-')) return `${N(p.a)} through ${N(p.b)}`;
    if (p.step > 1) return `every ${p.step} ${unit}s starting at ${N(p.a)}`;
    return N(p.a);
  }));
  D.describeCron = c => {
    const out = [];
    const singles = f => f.parts.every(p => p.single);
    const mVals = [...c.min.set], hVals = [...c.hour.set];
    if (c.hasSec && !(c.sec.parts.length === 1 && c.sec.parts[0].single && c.sec.parts[0].a === 0)) out.push(c.sec.any ? 'Every second' : 'At second ' + fieldPhrase(c.sec, 'second'));
    if (singles(c.min) && singles(c.hour) && mVals.length * hVals.length <= 8) {
      const times = []; [...hVals].sort((a, b) => a - b).forEach(H => [...mVals].sort((a, b) => a - b).forEach(M => times.push(t12(H, M))));
      out.push('At ' + listJoin(times));
    } else {
      let mp;
      if (c.min.any) mp = 'every minute';
      else if (singles(c.min)) mp = mVals.length === 1 && mVals[0] === 0 ? 'at the start of the hour' : `at minute ${fieldPhrase(c.min, 'minute')}`;
      else mp = fieldPhrase(c.min, 'minute').replace(/^(\d)/, 'at minute $1');
      let hp = '';
      if (!c.hour.any) {
        if (singles(c.hour)) hp = 'during the ' + listJoin(hVals.sort((a, b) => a - b).map(H => t12(H, 0).replace(':00', ''))) + ' hour' + (hVals.length > 1 ? 's' : '');
        else hp = c.hour.parts.map(p => p.m1.includes('-') && p.step === 1 ? `between ${t12(p.a, 0)} and ${t12(p.b, 59)}` : 'past ' + fieldPhrase({ parts: [p] }, 'hour', H => t12(H, 0))).join(', ');
      } else if (!c.min.any && singles(c.min)) hp = 'of every hour';
      out.push((mp + (hp ? ' ' + hp : '')).replace(/^./, x => x.toUpperCase()));
    }
    const dayBits = [];
    if (!c.dom.any) dayBits.push('on the ' + fieldPhrase(c.dom, 'day', ord) + ' of the month');
    if (!c.dow.any) dayBits.push('on ' + fieldPhrase(c.dow, 'day', d => DOW_N[d % 7]));
    if (dayBits.length) out.push(dayBits.join(c.dom.any || c.dow.any ? ' ' : ' or '));
    if (!c.mon.any) out.push('in ' + fieldPhrase(c.mon, 'month', m => MONTH_N[m - 1]));
    return out.join(', ').replace(/every 1 (\w+)s/g, 'every $1') + '.';
  };
  D.cronNext = (c, from, count, utc) => {
    const G = utc ? { Y: 'getUTCFullYear', M: 'getUTCMonth', D: 'getUTCDate', W: 'getUTCDay', h: 'getUTCHours', m: 'getUTCMinutes' } : { Y: 'getFullYear', M: 'getMonth', D: 'getDate', W: 'getDay', h: 'getHours', m: 'getMinutes' };
    const mk = (y, mo, d, hh = 0, mi = 0) => utc ? new Date(Date.UTC(y, mo, d, hh, mi)) : new Date(y, mo, d, hh, mi);
    const res = []; const secs = [...c.sec.set].sort((a, b) => a - b);
    let d = new Date(Math.floor(from / 60000) * 60000);
    const domR = !c.dom.any, dowR = !c.dow.any;
    for (let it = 0; it < 500000 && res.length < count; it++) {
      const Y = d[G.Y](), M = d[G.M](), Dd = d[G.D](), H = d[G.h](), Mi = d[G.m]();
      if (Y > new Date(from).getFullYear() + 30) break;
      if (!c.mon.set.has(M + 1)) { d = mk(Y, M + 1, 1); continue; }
      const dm = c.dom.set.has(Dd), wm = c.dow.set.has(d[G.W]());
      const dayOk = domR && dowR ? (dm || wm) : domR ? dm : dowR ? wm : true;
      if (!dayOk) { d = mk(Y, M, Dd + 1); continue; }
      if (!c.hour.set.has(H)) { d = mk(Y, M, Dd, H + 1); if (d[G.h]() === H) d = new Date(+d + 3600000); continue; }
      if (!c.min.set.has(Mi)) { d = new Date(+d + 60000); continue; }
      for (const s of secs) { const t = +d + s * 1000; if (t > from && res.length < count) res.push(new Date(t)); }
      d = new Date(+d + 60000);
    }
    return res;
  };
  D.cronTool = (root, h) => {
    const inp = h.input({ value: '*/15 9-17 * * MON-FRI', class: 'mm-input mm-mono', style: 'font-size:20px' });
    const tz = D.seg([['local', 'Your time zone'], ['utc', 'UTC']], 'local', () => draw());
    const say = el('div', { class: 'mm-big', style: 'font-size:24px;text-align:left' }), msg = el('div'), fields = el('div'), next = el('div');
    const presets = [['Every minute', '* * * * *'], ['Every 5 minutes', '*/5 * * * *'], ['Every hour', '0 * * * *'], ['Every day at midnight', '0 0 * * *'], ['Weekdays 8:30 AM', '30 8 * * 1-5'], ['Every Monday 9 AM', '0 9 * * MON'], ['1st of the month', '0 0 1 * *'], ['Twice a day', '0 8,20 * * *'], ['Every 15 min in work hours', '*/15 9-17 * * 1-5'], ['Every quarter', '0 0 1 1,4,7,10 *'], ['Fridays 3:30 PM', '30 15 * * 5'], ['@weekly', '@weekly']];
    const draw = () => {
      msg.innerHTML = fields.innerHTML = next.innerHTML = ''; say.textContent = '';
      let c; try { c = D.parseCron(inp.value); } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); return; }
      say.textContent = '🗓️ ' + D.describeCron(c);
      const show = (f, nm) => { const v = [...f.set].sort((a, b) => a - b); return f.any ? 'any' : v.map(nm || String).join(', '); };
      fields.append(h.table(['Field', 'Written', 'Means'], [
        ...(c.hasSec ? [['Second', c.sec.raw, show(c.sec)]] : []),
        ['Minute', c.min.raw, show(c.min)], ['Hour', c.hour.raw, show(c.hour)], ['Day of month', c.dom.raw, show(c.dom)],
        ['Month', c.mon.raw, show(c.mon, m => MONTH_N[m - 1].slice(0, 3))], ['Day of week', c.dow.raw, show(c.dow, d => DOW_N[d].slice(0, 3))]]));
      const runs = D.cronNext(c, Date.now(), 10, tz.value === 'utc');
      if (!runs.length) next.append(h.note('This schedule never runs (for example, February 30th).', 'warn'));
      else next.append(h.table(['#', 'When', 'From now'], runs.map((d, i) => [i + 1, tz.value === 'utc' ? d.toISOString().replace('T', ' ').replace('.000Z', ' UTC') : d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: c.hasSec ? '2-digit' : undefined }), relTime(d / 1000)])));
      if (!c.dom.any && !c.dow.any) msg.append(h.note('Both day-of-month and day-of-week are set, so cron runs when EITHER one matches.', 'warn'));
    };
    inp.oninput = h.debounce(draw, 150);
    root.append(h.card(h.field('Cron expression', inp, 'minute · hour · day of month · month · day of week (6 fields = seconds first)'), say), msg,
      h.section('⚡ Common schedules', el('div', { class: 'dv-seg' }, presets.map(([l, e]) => h.btn(l, () => { inp.value = e; draw(); }, 'small')))),
      h.grid(h.section('🔍 Field by field', fields), h.section('⏭️ Next 10 runs', h.row(tz), next)),
      el('details', { class: 'dv-help' }, el('summary', null, '📖 Cron syntax'), h.table(['Symbol', 'Meaning', 'Example'], [['*', 'every value', '* in hour = every hour'], [',', 'list', '1,15 = the 1st and 15th'], ['-', 'range', '9-17 = 9 AM through 5 PM'], ['/', 'step', '*/10 = every 10'], ['names', 'JAN–DEC, SUN–SAT', 'MON-FRI'], ['@daily etc.', 'shortcuts', '@hourly, @weekly, @monthly, @yearly']])));
    draw();
  };

  /* ================================================================== GIT HELPERS */
  const CTYPES = [['feat', '✨ feat: a new feature'], ['fix', '🐛 fix: a bug fix'], ['docs', '📝 docs: documentation only'], ['style', '🎨 style: formatting, no code change'], ['refactor', '♻️ refactor: restructure without changing behavior'], ['perf', '⚡ perf: faster or leaner'], ['test', '✅ test: add or fix tests'], ['build', '📦 build: build system or dependencies'], ['ci', '👷 ci: CI configuration'], ['chore', '🔧 chore: maintenance'], ['revert', '⏪ revert: undo an earlier commit']];
  D.commitTool = (root, h) => {
    const type = h.select(CTYPES, 'feat'), scope = h.input({ placeholder: 'optional, e.g. login' }), desc = h.input({ value: 'add password strength meter', placeholder: 'short summary in the imperative: "add", not "added"' });
    const body = h.textarea({ rows: 4, placeholder: 'Optional: explain what and why (wrapped at 72 columns).' });
    const brk = h.check('💥 Breaking change', false), brkText = h.input({ placeholder: 'what breaks and how to migrate' });
    const refs = h.input({ placeholder: 'e.g. #123, PROJ-45' }), closes = h.check('Closes the issue(s)', true), coauth = h.input({ placeholder: 'Name <email@example.com>' });
    const emoji = h.check('Start with an emoji (gitmoji style)', false), wrap = h.check('Wrap body at 72', true);
    const out = D.pre(''), cmd = D.pre(''), warn = el('div'); let msgText = '';
    const wrapText = (t, w) => t.split('\n').map(line => { if (line.length <= w || /^\s*[-*]\s/.test(line) && line.length <= w) return line; const words = line.split(' '); const lines = []; let cur = ''; for (const wd of words) { if ((cur + ' ' + wd).trim().length > w && cur) { lines.push(cur); cur = wd; } else cur = (cur ? cur + ' ' : '') + wd; } lines.push(cur); return lines.join('\n'); }).join('\n');
    const upd = () => {
      warn.innerHTML = '';
      const em = emoji.input.checked ? CTYPES.find(t => t[0] === type.value)[1].split(' ')[0] + ' ' : '';
      const sc = scope.value.trim().replace(/[()\s]+/g, '-');
      const head = `${em}${type.value}${sc ? `(${sc})` : ''}${brk.input.checked ? '!' : ''}: ${desc.value.trim()}`;
      const parts = [head];
      if (body.value.trim()) parts.push(wrap.input.checked ? wrapText(body.value.trim(), 72) : body.value.trim());
      const foot = [];
      if (brk.input.checked && brkText.value.trim()) foot.push('BREAKING CHANGE: ' + brkText.value.trim());
      if (refs.value.trim()) foot.push((closes.input.checked ? 'Closes: ' : 'Refs: ') + refs.value.trim());
      if (coauth.value.trim()) foot.push('Co-authored-by: ' + coauth.value.trim());
      if (foot.length) parts.push(foot.join('\n'));
      msgText = parts.join('\n\n'); out.textContent = msgText;
      cmd.textContent = 'git commit ' + parts.map(p => '-m ' + D.shellQuote(p)).join(' ');
      const d = desc.value.trim();
      if (!d) warn.append(h.note('Write a short description.', 'warn'));
      if (head.length > 72) warn.append(h.note(`The first line is ${head.length} characters; keep it under 72 (50 is ideal).`, 'warn'));
      else if (head.length > 50) warn.append(h.note(`First line: ${head.length} characters. Fine, though 50 or fewer reads best.`));
      if (/\.$/.test(d)) warn.append(h.note('Leave off the period at the end of the summary.', 'warn'));
      if (/^[A-Z]/.test(d) && !/^[A-Z]{2,}/.test(d)) warn.append(h.note('Conventional commits usually start the summary in lowercase.'));
      if (/^(added|fixed|updated|removed|changed|adds|fixes|updates)\b/i.test(d)) warn.append(h.note('Use the imperative mood: "add" instead of "added"/"adds".', 'warn'));
    };
    root.addEventListener('input', h.debounce(upd, 80)); root.addEventListener('change', upd);
    root.append(h.card(h.row(h.field('Type', type), h.field('Scope', scope)), h.field('Description', desc), h.field('Body', body), h.row(brk, h.field('Breaking change note', brkText)), h.row(h.field('Issue references', refs), closes, h.field('Co-author', coauth)), h.row(emoji, wrap)),
      warn, h.field('Commit message', out), h.row(h.copyBtn(() => msgText, '📋 Copy message')), h.field('As a command', cmd), h.row(h.copyBtn(() => cmd.textContent, '📋 Copy command')));
    upd();
  };
  D.branchTool = (root, h) => {
    const type = h.select([['feature', 'feature/'], ['bugfix', 'bugfix/'], ['fix', 'fix/'], ['hotfix', 'hotfix/'], ['release', 'release/'], ['chore', 'chore/'], ['docs', 'docs/'], ['refactor', 'refactor/'], ['test', 'test/'], ['experiment', 'experiment/'], ['', '(no prefix)']], 'feature');
    const ticket = h.input({ value: 'PROJ-128', placeholder: 'e.g. JIRA-123 or #45' }), title = h.input({ value: 'Add dark mode toggle to the settings page!', placeholder: 'what the branch is about' });
    const user = h.input({ placeholder: 'optional, e.g. ada' });
    const sep = h.select([['-', 'kebab-case (-)'], ['_', 'snake_case (_)']], '-'), max = h.num({ value: 50, min: 10, max: 120, style: 'max-width:90px' });
    const keepCase = h.check('Keep ticket uppercase', true), stop = h.check('Drop little words (a, the, to…)', false);
    const out = el('div', { class: 'mm-big mm-mono', style: 'font-size:22px;word-break:break-all' }), cmds = D.pre(''), warn = el('div'); let name = '';
    const STOP = new Set(['a', 'an', 'the', 'to', 'of', 'for', 'and', 'or', 'in', 'on', 'at', 'with', 'is', 'be', 'from']);
    const slug = (s, sp) => { let w = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean); if (stop.input.checked) w = w.filter(x => !STOP.has(x)); return w.join(sp); };
    const upd = () => {
      warn.innerHTML = '';
      const sp = sep.value; let tk = ticket.value.trim().replace(/^#/, '').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''); if (!keepCase.input.checked) tk = tk.toLowerCase();
      const pre = [user.value.trim() && slug(user.value, sp), type.value].filter(Boolean).join('/');
      let rest = [tk, slug(title.value, sp)].filter(Boolean).join(sp);
      const lim = Math.max(10, +max.value || 50) - (pre ? pre.length + 1 : 0);
      if (rest.length > lim) { rest = rest.slice(0, lim); const cut = rest.lastIndexOf(sp); if (cut > lim * 0.5) rest = rest.slice(0, cut); }
      name = (pre ? pre + '/' : '') + rest.replace(new RegExp(`\\${sp}+$`), '');
      out.textContent = name || '(type a description)';
      cmds.textContent = `git checkout -b ${name}\n# or, with newer git:\ngit switch -c ${name}\n# push and track it:\ngit push -u origin ${name}`;
      if (/(^|\/)\.|\.\.|@\{|[~^:?*[\\\s]|\.lock$|\/$/.test(name)) warn.append(h.note('That name breaks a git rule.', 'err'));
    };
    root.addEventListener('input', h.debounce(upd, 80)); root.addEventListener('change', upd);
    root.append(h.card(h.row(h.field('Type', type), h.field('Ticket', ticket), h.field('Your name (optional)', user)), h.field('Description', title), h.row(h.field('Style', sep), h.field('Max length', max), keepCase, stop)),
      h.section('🌿 Branch name', out, h.row(h.copyBtn(() => name, '📋 Copy name'))), warn, h.field('Commands', cmds), h.row(h.copyBtn(() => cmds.textContent.split('\n')[0], '📋 Copy checkout command')));
    upd();
  };

  /* ================================================================== SEMVER */
  const SV = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
  const svParse = s => { const m = String(s).trim().replace(/^=/, '').match(SV); if (!m) return null; return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [], build: m[5] ? m[5].split('.') : [], raw: s.trim() }; };
  const svStr = v => `${v.major}.${v.minor}.${v.patch}${v.pre.length ? '-' + v.pre.join('.') : ''}${v.build && v.build.length ? '+' + v.build.join('.') : ''}`;
  const cmpId = (a, b) => { const na = /^\d+$/.test(a), nb = /^\d+$/.test(b); if (na && nb) return Math.sign(+a - +b); if (na) return -1; if (nb) return 1; return a < b ? -1 : a > b ? 1 : 0; };
  const svCmp = (a, b) => {
    for (const k of ['major', 'minor', 'patch']) if (a[k] !== b[k]) return a[k] > b[k] ? 1 : -1;
    if (!a.pre.length && b.pre.length) return 1; if (a.pre.length && !b.pre.length) return -1;
    for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) { if (a.pre[i] === undefined) return -1; if (b.pre[i] === undefined) return 1; const c = cmpId(a.pre[i], b.pre[i]); if (c) return c; }
    return 0;
  };
  D.svParse = svParse; D.svCmp = svCmp;
  const svBump = (v, kind, id) => {
    const n = { major: v.major, minor: v.minor, patch: v.patch, pre: [...v.pre], build: [] };
    const preId = () => (id ? [id, '0'] : ['0']);
    switch (kind) {
      case 'major': if (!(n.pre.length && n.minor === 0 && n.patch === 0)) n.major++; n.minor = n.patch = 0; n.pre = []; break;
      case 'minor': if (!(n.pre.length && n.patch === 0)) n.minor++; n.patch = 0; n.pre = []; break;
      case 'patch': if (!n.pre.length) n.patch++; n.pre = []; break;
      case 'premajor': n.major++; n.minor = n.patch = 0; n.pre = preId(); break;
      case 'preminor': n.minor++; n.patch = 0; n.pre = preId(); break;
      case 'prepatch': n.patch++; n.pre = preId(); break;
      case 'prerelease':
        if (!n.pre.length) { n.patch++; n.pre = preId(); break; }
        if (id && n.pre[0] !== id) { n.pre = [id, '0']; break; }
        { let i = n.pre.length - 1; while (i >= 0 && !/^\d+$/.test(n.pre[i])) i--; if (i < 0) n.pre.push('0'); else n.pre[i] = String(+n.pre[i] + 1); }
        break;
    }
    return n;
  };
  const partial = s => {
    const m = s.trim().replace(/^v/, '').match(/^(\*|x|X|\d+)(?:\.(\*|x|X|\d+))?(?:\.(\*|x|X|\d+))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
    if (!m) throw new Error(`"${s}" is not a version or partial version.`);
    const X = v => v === undefined || /^[*xX]$/.test(v) ? null : +v;
    return { M: X(m[1]), m: X(m[2]), p: X(m[3]), pre: m[4] ? m[4].split('.') : [] };
  };
  const V = (M, m, p, pre = []) => ({ major: M, minor: m, patch: p, pre });
  const comparatorSet = str => {
    const out = [];
    str = str.trim().replace(/(\^|~>?|[<>]=?|=)\s+/g, '$1');
    const hy = str.match(/^(\S+)\s+-\s+(\S+)$/);
    if (hy) {
      const a = partial(hy[1]), b = partial(hy[2]);
      out.push(['>=', V(a.M ?? 0, a.m ?? 0, a.p ?? 0, a.pre)]);
      if (b.M == null) { } else if (b.m == null) out.push(['<', V(b.M + 1, 0, 0, ['0'])]); else if (b.p == null) out.push(['<', V(b.M, b.m + 1, 0, ['0'])]); else out.push(['<=', V(b.M, b.m, b.p, b.pre)]);
      return out;
    }
    for (const tok of str.split(/\s+/).filter(Boolean)) {
      const m = tok.match(/^(\^|~>?|>=|<=|>|<|=)?(.+)$/); const op = m[1] || ''; const p = partial(m[2]);
      const { M, m: mi, p: pa, pre } = p;
      if (M == null) { if (op === '<' || op === '>') out.push(['<', V(0, 0, 0, ['0'])]); else out.push(['>=', V(0, 0, 0)]); continue; }
      if (op === '^') {
        if (mi == null) { out.push(['>=', V(M, 0, 0)], ['<', V(M + 1, 0, 0, ['0'])]); }
        else if (pa == null) { out.push(['>=', V(M, mi, 0)]); out.push(['<', M > 0 ? V(M + 1, 0, 0, ['0']) : V(0, mi + 1, 0, ['0'])]); }
        else { out.push(['>=', V(M, mi, pa, pre)]); out.push(['<', M > 0 ? V(M + 1, 0, 0, ['0']) : mi > 0 ? V(0, mi + 1, 0, ['0']) : V(0, 0, pa + 1, ['0'])]); }
      } else if (op === '~' || op === '~>') {
        if (mi == null) out.push(['>=', V(M, 0, 0)], ['<', V(M + 1, 0, 0, ['0'])]);
        else out.push(['>=', V(M, mi, pa ?? 0, pa == null ? [] : pre)], ['<', V(M, mi + 1, 0, ['0'])]);
      } else if (op === '' || op === '=') {
        if (mi == null) out.push(['>=', V(M, 0, 0)], ['<', V(M + 1, 0, 0, ['0'])]);
        else if (pa == null) out.push(['>=', V(M, mi, 0)], ['<', V(M, mi + 1, 0, ['0'])]);
        else out.push(['=', V(M, mi, pa, pre)]);
      } else if (op === '>') {
        if (mi == null) out.push(['>=', V(M + 1, 0, 0)]); else if (pa == null) out.push(['>=', V(M, mi + 1, 0)]); else out.push(['>', V(M, mi, pa, pre)]);
      } else if (op === '>=') out.push(['>=', V(M, mi ?? 0, pa ?? 0, pa == null ? [] : pre)]);
      else if (op === '<') { if (mi == null) out.push(['<', V(M, 0, 0, ['0'])]); else if (pa == null) out.push(['<', V(M, mi, 0, ['0'])]); else out.push(['<', V(M, mi, pa, pre)]); }
      else if (op === '<=') { if (mi == null) out.push(['<', V(M + 1, 0, 0, ['0'])]); else if (pa == null) out.push(['<', V(M, mi + 1, 0, ['0'])]); else out.push(['<=', V(M, mi, pa, pre)]); }
    }
    return out;
  };
  D.svRange = range => (range.trim() === '' ? ['*'] : range.split('||')).map(comparatorSet);
  D.svSatisfies = (v, sets, incPre) => sets.some(set => {
    const ok = set.every(([op, c]) => { const r = svCmp(v, c); return op === '=' ? r === 0 : op === '>' ? r > 0 : op === '>=' ? r >= 0 : op === '<' ? r < 0 : r <= 0; });
    if (!ok) return false;
    if (!v.pre.length || incPre) return true;
    return set.some(([, c]) => c.pre.length && !(c.pre.length === 1 && c.pre[0] === '0') && c.major === v.major && c.minor === v.minor && c.patch === v.patch);
  });
  const rangeText = sets => sets.map(s => s.length ? s.map(([op, c]) => op + svStr(c)).join(' ') : '*').join(' || ');
  D.semverCalc = (root, h) => {
    const a = h.input({ value: '1.4.2', class: 'mm-input mm-mono' }), b = h.input({ value: '1.10.0-beta.2', class: 'mm-input mm-mono' });
    const cmpOut = el('div', { class: 'mm-big', style: 'font-size:26px' });
    const preid = h.input({ value: 'beta', style: 'max-width:120px' }); const bumps = el('div');
    const range = h.input({ value: '^1.4.0 || >=2.1.0 <3', class: 'mm-input mm-mono' }), list = h.textarea({ rows: 6 });
    list.value = '1.3.9\n1.4.0\n1.4.2\n1.9.9\n2.0.0\n2.1.0\n2.5.3-rc.1\n2.9.9\n3.0.0';
    const incPre = h.check('Include pre-releases', false); const rangeOut = el('div');
    const upd = () => {
      cmpOut.innerHTML = ''; bumps.innerHTML = ''; rangeOut.innerHTML = '';
      const A = svParse(a.value), B = svParse(b.value);
      if (!A || !B) cmpOut.append(h.note(`${!A ? a.value : b.value} is not valid SemVer (MAJOR.MINOR.PATCH).`, 'err'));
      else { const c = svCmp(A, B); cmpOut.textContent = `${svStr(A)}  ${c < 0 ? '<' : c > 0 ? '>' : '='}  ${svStr(B)}`; cmpOut.append(el('div', { class: 'mm-muted', style: 'font-size:15px' }, c === 0 ? 'Same precedence (build metadata is ignored).' : `${svStr(c > 0 ? A : B)} is newer.`)); }
      if (A) bumps.append(h.table(['Bump', 'Result'], ['major', 'minor', 'patch', 'premajor', 'preminor', 'prepatch', 'prerelease'].map(k => { const r = svStr(svBump(A, k, preid.value.trim())); return [k, el('span', null, el('code', { class: 'dv-inline' }, r), ' ', h.btn('Copy', () => h.copy(r), 'small'))]; })));
      try {
        const sets = D.svRange(range.value);
        rangeOut.append(h.note('Means: ' + rangeText(sets)));
        const vs = list.value.split(/[\s,]+/).filter(Boolean); const rows = []; let best = null;
        for (const s of vs) { const v = svParse(s); if (!v) { rows.push([s, D.pill('invalid', 'warn')]); continue; } const ok = D.svSatisfies(v, sets, incPre.input.checked); if (ok && (!best || svCmp(v, best) > 0)) best = v; rows.push([s, D.pill(ok ? '✓ satisfies' : '✗ no', ok ? 'ok' : 'bad')]); }
        rangeOut.append(h.table(['Version', 'In range?'], rows));
        rangeOut.append(h.note(best ? `Highest match: ${svStr(best)}` : 'No version in the list matches.', best ? 'ok' : 'warn'));
      } catch (e) { rangeOut.append(h.note(e.message, 'err')); }
    };
    root.addEventListener('input', h.debounce(upd, 120)); root.addEventListener('change', upd);
    root.append(h.section('⚖️ Compare', h.row(h.field('Version A', a), h.field('Version B', b)), cmpOut),
      h.section('⬆️ Bump version A', h.row(h.field('Pre-release id', preid)), bumps),
      h.section('🎯 Check a range (npm style)', h.field('Range', range, '^ ~ > >= < <= = x * and || and "1.2.3 - 2.0.0" all work'), h.field('Versions to test', list), incPre, rangeOut));
    upd();
  };
  D.semverParse = (root, h) => {
    const inp = h.input({ value: 'v2.7.0-rc.3+build.2026.12.08', class: 'mm-input mm-mono', style: 'font-size:18px' }), out = el('div');
    const coerce = s => { const m = String(s).match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/); return m ? `${+m[1]}.${+(m[2] || 0)}.${+(m[3] || 0)}` : null; };
    const upd = () => {
      out.innerHTML = '';
      const v = svParse(inp.value);
      if (!v) { const c = coerce(inp.value); out.append(h.note('❌ Not valid Semantic Versioning 2.0.0.' + (c ? ` The closest valid version is ${c}.` : ''), 'err')); if (c) out.append(h.row(h.btn('Use ' + c, () => { inp.value = c; upd(); }))); return; }
      out.append(h.note('✅ Valid SemVer' + (inp.value.trim().startsWith('v') ? ' (the leading "v" is common in git tags but not part of the version)' : ''), 'ok'),
        h.stats([['Major', v.major], ['Minor', v.minor], ['Patch', v.patch], ['Pre-release', v.pre.join('.') || '-'], ['Build', v.build.join('.') || '-']]),
        h.card(D.kv([['Normalized', svStr(v)], ['Without build', svStr({ ...v, build: [] })], ['Core version', `${v.major}.${v.minor}.${v.patch}`], ['Stability', v.major === 0 ? 'Initial development (0.x): anything may change' : v.pre.length ? 'Pre-release: not yet stable' : 'Stable release'], ['Pre-release parts', v.pre.length ? v.pre.map(p => /^\d+$/.test(p) ? p + ' (number)' : p + ' (text)').join(' · ') : '']])),
        h.section('What each part means', h.table(['Part', 'Bump it when…'], [['MAJOR', 'you make changes that break existing users'], ['MINOR', 'you add features in a backward-compatible way'], ['PATCH', 'you fix bugs without changing features'], ['-pre.release', 'the version is not final yet (alpha, beta, rc)'], ['+build', 'you want to tag build info; it does not affect ordering']])));
    };
    inp.oninput = h.debounce(upd, 100);
    root.append(h.field('Version', inp), out); upd();
  };

  /* ================================================================== CHMOD */
  D.chmodTool = (root, h) => {
    const who = ['Owner (u)', 'Group (g)', 'Others (o)'], what = ['Read (r)', 'Write (w)', 'Execute (x)'];
    const box = []; const grid = el('table', { class: 'mm-table', style: 'max-width:520px' });
    grid.append(el('tr', null, el('th', null, ''), what.map(w => el('th', null, w))));
    who.forEach((w, i) => { box[i] = []; grid.append(el('tr', null, el('td', null, el('b', null, w)), what.map((_, j) => { const c = el('input', { type: 'checkbox', style: 'width:22px;height:22px;accent-color:var(--purple-l)' }); box[i][j] = c; return el('td', { style: 'text-align:center' }, c); }))); });
    const sp = [h.check('setuid (4)', false), h.check('setgid (2)', false), h.check('sticky (1)', false)];
    const oct = h.input({ value: '755', class: 'mm-input mm-mono', style: 'max-width:130px;font-size:20px' }), sym = h.input({ value: 'rwxr-xr-x', class: 'mm-input mm-mono', style: 'max-width:200px;font-size:20px' });
    const file = h.input({ value: 'script.sh', style: 'max-width:200px' }); const out = el('div'), desc = el('div');
    const getBits = () => { let s = 0, n = 0; box.forEach((r, i) => r.forEach((c, j) => { if (c.checked) n |= (4 >> j) << (3 * (2 - i)); })); sp.forEach((c, k) => { if (c.input.checked) s |= 4 >> k; }); return { s, n }; };
    const setBits = (s, n) => { box.forEach((r, i) => r.forEach((c, j) => (c.checked = !!(n & ((4 >> j) << (3 * (2 - i))))))); sp.forEach((c, k) => (c.input.checked = !!(s & (4 >> k)))); };
    const symOf = (s, n) => { let r = ''; for (let i = 0; i < 3; i++) { const v = (n >> (3 * (2 - i))) & 7; let x = v & 1 ? 'x' : '-'; if (i === 0 && s & 4) x = v & 1 ? 's' : 'S'; if (i === 1 && s & 2) x = v & 1 ? 's' : 'S'; if (i === 2 && s & 1) x = v & 1 ? 't' : 'T'; r += (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + x; } return r; };
    const render = (from) => {
      const { s, n } = getBits();
      const o = (s ? String(s) : '') + n.toString(8).padStart(3, '0');
      if (from !== 'oct') oct.value = o; if (from !== 'sym') sym.value = symOf(s, n);
      const f = D.shellQuote(file.value || 'file');
      const parts = ['u', 'g', 'o'].map((u, i) => { const v = (n >> (3 * (2 - i))) & 7; return `${u}=${(v & 4 ? 'r' : '') + (v & 2 ? 'w' : '') + (v & 1 ? 'x' : '')}`; });
      const sx = [s & 4 ? 'u+s' : '', s & 2 ? 'g+s' : '', s & 1 ? '+t' : ''].filter(Boolean);
      out.innerHTML = ''; out.append(D.kv([['Octal', o], ['Symbolic', symOf(s, n)], ['ls -l shows', '-' + symOf(s, n) + '  (file)   d' + symOf(s, n) + '  (folder)'], ['Command', `chmod ${o} ${f}`], ['Symbolic command', `chmod ${parts.join(',')}${sx.length ? ',' + sx.join(',') : ''} ${f}`], ['Recursive', `chmod -R ${o} ${f}`]]));
      const say = i => { const v = (n >> (3 * (2 - i))) & 7; const a = []; if (v & 4) a.push('read'); if (v & 2) a.push('write'); if (v & 1) a.push('run'); return a.length ? 'can ' + (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]) : 'has no access'; };
      desc.innerHTML = ''; desc.append(h.note(`The owner ${say(0)}; the group ${say(1)}; everyone else ${say(2)}.` + (s & 4 ? ' Runs as the file owner (setuid).' : '') + (s & 2 ? ' Runs with the group / new files inherit the group (setgid).' : '') + (s & 1 ? ' Only owners can delete files inside (sticky).' : '')));
      if ((n & 2) && !(s & 1)) desc.append(h.note('⚠️ Everyone can write to this. That is rarely what you want.', 'warn'));
    };
    grid.addEventListener('change', () => render()); sp.forEach(c => (c.input.onchange = () => render())); file.oninput = () => render();
    oct.oninput = () => { const v = oct.value.trim(); if (!/^[0-7]{3,4}$/.test(v)) return; const s = v.length === 4 ? +v[0] : 0; setBits(s, parseInt(v.slice(-3), 8)); render('oct'); };
    sym.oninput = () => { const v = sym.value.trim().replace(/^[-dlbcps]?(?=[-r][-w][-xsStT][-r])/, ''); if (!/^([-r][-w][-xsS]){2}[-r][-w][-xtT]$/.test(v)) return; let n = 0, s = 0; for (let i = 0; i < 9; i++) { const c = v[i]; if (c !== '-' && c !== 'S' && c !== 'T') n |= 1 << (8 - i); } if (/[sS]/.test(v[2])) s |= 4; if (/[sS]/.test(v[5])) s |= 2; if (/[tT]/.test(v[8])) s |= 1; setBits(s, n); render('sym'); };
    const presets = [['644', 'Normal file'], ['755', 'Script / folder'], ['600', 'Private file (keys)'], ['700', 'Private folder'], ['664', 'Shared file'], ['775', 'Shared folder'], ['400', 'Read-only'], ['777', 'Everyone everything ⚠️'], ['1777', '/tmp style'], ['2775', 'Group folder']];
    const umask = h.input({ value: '022', class: 'mm-input mm-mono', style: 'max-width:110px' }), um = el('div');
    const umUpd = () => { um.innerHTML = ''; if (!/^0?[0-7]{3}$/.test(umask.value.trim())) { um.append(h.note('A umask has 3 octal digits, like 022.', 'warn')); return; } const m = parseInt(umask.value.trim().slice(-3), 8); const f = 0o666 & ~m, d = 0o777 & ~m; um.append(D.kv([['New files', f.toString(8).padStart(3, '0') + '  ' + symOf(0, f)], ['New folders', d.toString(8).padStart(3, '0') + '  ' + symOf(0, d)]], false)); };
    umask.oninput = umUpd;
    root.append(h.grid(h.card(grid, h.row(...sp)), h.card(h.field('Octal', oct), h.field('Symbolic', sym), h.field('File name', file))),
      h.section('⚡ Common modes', el('div', { class: 'dv-seg' }, presets.map(([o, l]) => h.btn(`${o} · ${l}`, () => { oct.value = o; oct.oninput(); }, 'small')))), desc, out,
      h.section('🎭 umask calculator', h.field('umask', umask), um));
    oct.oninput(); umUpd();
  };

  /* ================================================================== IP MATH (BigInt for v4 and v6) */
  const parse4 = s => {
    const p = String(s).trim().split('.');
    if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) throw new Error(`"${s}" is not a valid IPv4 address.`);
    return BigInt(((+p[0] << 24) >>> 0) + (+p[1] << 16) + (+p[2] << 8) + +p[3]);
  };
  const fmt4 = n => [24n, 16n, 8n, 0n].map(s => String((n >> s) & 255n)).join('.');
  const parse6 = s0 => {
    let s = String(s0).trim().replace(/^\[|\]$/g, ''); let zone = '';
    const zi = s.indexOf('%'); if (zi >= 0) { zone = s.slice(zi + 1); s = s.slice(0, zi); }
    const m4 = s.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/);
    if (m4) { const v = parse4(m4[2]); s = m4[1] + (v >> 16n).toString(16) + ':' + (v & 0xffffn).toString(16); }
    const halves = s.split('::'); if (halves.length > 2) throw new Error('An IPv6 address can only contain one "::".');
    const head = halves[0] ? halves[0].split(':') : [], tail = halves.length === 2 ? (halves[1] ? halves[1].split(':') : []) : null;
    const all = [...head, ...(tail || [])];
    if (all.some(g => !/^[0-9a-fA-F]{1,4}$/.test(g))) throw new Error(`"${s0}" is not a valid IPv6 address.`);
    let groups;
    if (tail === null) { if (head.length !== 8) throw new Error('A full IPv6 address has 8 groups (or use :: to skip zeros).'); groups = head; }
    else { if (all.length > 7) throw new Error('Too many groups for an address with ::.'); groups = [...head, ...Array(8 - all.length).fill('0'), ...tail]; }
    return { n: groups.reduce((a, g) => (a << 16n) | BigInt(parseInt(g, 16)), 0n), zone };
  };
  const groups6 = n => Array.from({ length: 8 }, (_, i) => Number((n >> BigInt(16 * (7 - i))) & 0xffffn));
  const expand6 = n => groups6(n).map(g => g.toString(16).padStart(4, '0')).join(':');
  const compress6 = (n, mixed = true) => {
    const g = groups6(n);
    if (mixed && g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) return '::ffff:' + fmt4(n & 0xffffffffn);
    let bs = -1, bl = 0;
    for (let i = 0; i < 8;) { if (g[i] === 0) { let j = i; while (j < 8 && g[j] === 0) j++; if (j - i > bl && j - i >= 2) { bs = i; bl = j - i; } i = j; } else i++; }
    const hx = g.map(x => x.toString(16));
    if (bs < 0) return hx.join(':');
    return hx.slice(0, bs).join(':') + '::' + hx.slice(bs + bl).join(':');
  };
  D.parseIP = s => { s = String(s).trim(); if (s.includes(':')) return { v: 6, bits: 128, n: parse6(s).n }; return { v: 4, bits: 32, n: parse4(s) }; };
  D.fmtIP = (n, v) => v === 4 ? fmt4(n) : compress6(n, false);
  const maskOf = (p, bits) => p === 0 ? 0n : ((1n << BigInt(bits)) - 1n) ^ ((1n << BigInt(bits - p)) - 1n);
  D.parseCidr = (s, defPrefix) => {
    s = String(s).trim();
    let [a, p] = s.split('/'); a = a.trim();
    if (p === undefined) { const sp = a.split(/\s+/); if (sp.length === 2) { a = sp[0]; const m = parse4(sp[1]); const bin = m.toString(2).padStart(32, '0'); if (!/^1*0*$/.test(bin)) throw new Error(sp[1] + ' is not a valid subnet mask (the 1 bits must come first).'); p = String(bin.indexOf('0') < 0 ? 32 : bin.indexOf('0')); } }
    const ip = D.parseIP(a);
    const pre = p === undefined ? (defPrefix ?? ip.bits) : +p;
    if (!Number.isInteger(pre) || pre < 0 || pre > ip.bits) throw new Error(`The prefix must be a number from 0 to ${ip.bits}.`);
    const mask = maskOf(pre, ip.bits);
    const net = ip.n & mask, last = net | (((1n << BigInt(ip.bits)) - 1n) ^ mask);
    return { ...ip, prefix: pre, mask, net, last, size: 1n << BigInt(ip.bits - pre) };
  };
  const V4TYPES = [['0.0.0.0/8', '"This network" (unspecified)'], ['10.0.0.0/8', 'Private (RFC 1918)'], ['100.64.0.0/10', 'Carrier-grade NAT (shared)'], ['127.0.0.0/8', 'Loopback (this computer)'], ['169.254.0.0/16', 'Link-local (no DHCP answer)'], ['172.16.0.0/12', 'Private (RFC 1918)'], ['192.0.0.0/24', 'IETF protocol assignments'], ['192.0.2.0/24', 'Documentation (TEST-NET-1)'], ['192.88.99.0/24', '6to4 relay (deprecated)'], ['192.168.0.0/16', 'Private (RFC 1918)'], ['198.18.0.0/15', 'Benchmark testing'], ['198.51.100.0/24', 'Documentation (TEST-NET-2)'], ['203.0.113.0/24', 'Documentation (TEST-NET-3)'], ['224.0.0.0/4', 'Multicast'], ['255.255.255.255/32', 'Limited broadcast'], ['240.0.0.0/4', 'Reserved (future use)']];
  const V6TYPES = [['::/128', 'Unspecified'], ['::1/128', 'Loopback'], ['::ffff:0:0/96', 'IPv4-mapped'], ['64:ff9b::/96', 'NAT64 (IPv4 translation)'], ['100::/64', 'Discard-only'], ['2001::/32', 'Teredo tunneling'], ['2001:db8::/32', 'Documentation'], ['3fff::/20', 'Documentation'], ['2001:10::/28', 'ORCHID (deprecated)'], ['2002::/16', '6to4'], ['fc00::/7', 'Unique local (private)'], ['fe80::/10', 'Link-local'], ['fec0::/10', 'Site-local (deprecated)'], ['ff00::/8', 'Multicast'], ['2000::/3', 'Global unicast (public internet)']];
  const classify = (n, v) => { for (const [c, name] of v === 4 ? V4TYPES : V6TYPES) { const r = D.parseCidr(c); if ((n & r.mask) === r.net) return name; } return v === 4 ? 'Public (global)' : 'Reserved / unassigned'; };
  D.classifyIP = classify;
  const bin4 = (n, p) => { const b = n.toString(2).padStart(32, '0'); return b.match(/.{8}/g).join('.') + (p != null ? '' : ''); };
  D.subnetTool = (root, h) => {
    const inp = h.input({ value: '192.168.10.77/26', class: 'mm-input mm-mono', style: 'font-size:18px' });
    const pre = h.select(Array.from({ length: 33 }, (_, i) => [String(i), `/${i}  ·  ${fmt4(maskOf(i, 32))}`]), '');
    pre.prepend(el('option', { value: '' }, 'use the /prefix typed above')); pre.value = '';
    const out = el('div'), msg = el('div');
    const upd = () => {
      out.innerHTML = msg.innerHTML = '';
      try {
        let s = inp.value.trim(); if (pre.value) s = s.split(/[\/\s]/)[0] + '/' + pre.value;
        const r = D.parseCidr(s, 24); if (r.v !== 4) throw new Error('This calculator is for IPv4. Use the IPv6 Calculator for IPv6.');
        if (!s.includes('/') && !/\s/.test(s)) msg.append(h.note('No prefix given, so /24 is assumed.'));
        const p = r.prefix; const total = r.size;
        const usable = p === 32 ? 1n : p === 31 ? 2n : total - 2n;
        const first = p >= 31 ? r.net : r.net + 1n, lastH = p >= 31 ? r.last : r.last - 1n;
        const wild = (~r.mask) & 0xffffffffn; const cls = (() => { const f = Number(r.n >> 24n); return f < 128 ? 'A' : f < 192 ? 'B' : f < 224 ? 'C' : f < 240 ? 'D (multicast)' : 'E (reserved)'; })();
        out.append(Object.assign(h.stats([['Network', fmt4(r.net) + '/' + p], ['Usable hosts', usable.toLocaleString()], ['Total addresses', total.toLocaleString()], ['Type', classify(r.n, 4)]]), { className: 'mm-stats dv-wstats' }),
          h.card(D.kv([['IP address', fmt4(r.n)], ['Network address', fmt4(r.net)], ['Broadcast address', p >= 31 ? '(none for /' + p + ')' : fmt4(r.last)], ['First usable host', fmt4(first)], ['Last usable host', fmt4(lastH)], ['Host range', `${fmt4(first)} – ${fmt4(lastH)}`], ['Subnet mask', fmt4(r.mask)], ['Wildcard mask', fmt4(wild)], ['CIDR notation', fmt4(r.net) + '/' + p], ['Prefix length', '/' + p], ['Class (old style)', cls], ['Reverse DNS zone', p >= 24 ? fmt4(r.net).split('.').slice(0, 3).reverse().join('.') + '.in-addr.arpa' : p >= 16 ? fmt4(r.net).split('.').slice(0, 2).reverse().join('.') + '.in-addr.arpa' : fmt4(r.net).split('.')[0] + '.in-addr.arpa'], ['Integer', r.n.toString()], ['Hex', '0x' + r.n.toString(16).toUpperCase().padStart(8, '0')]])),
          h.section('🔢 In binary', el('pre', { class: 'mm-out', html: [['IP     ', r.n], ['Mask   ', r.mask], ['Network', r.net], ['Bcast  ', r.last]].map(([l, v]) => { const b = bin4(v); let cnt = 0, html = ''; for (const ch of b) { if (ch === '.') { html += '.'; continue; } html += cnt < p ? `<b style="color:var(--purple-l)">${ch}</b>` : `<span style="color:var(--teal)">${ch}</span>`; cnt++; } return l + '  ' + html; }).join('\n') + '\n\n<span class="mm-muted">purple = network bits, teal = host bits</span>' })));
        if (p === 31) out.append(h.note('/31 is a point-to-point link (RFC 3021): both addresses are usable.'));
        if (p === 32) out.append(h.note('/32 is a single host route.'));
      } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    inp.oninput = h.debounce(upd, 150); pre.onchange = upd;
    root.append(h.card(h.row(h.field('IP address with /prefix or mask', inp, 'e.g. 10.0.0.5/16 or 192.168.1.10 255.255.255.0'), h.field('Or pick a mask', pre))), msg, out);
    upd();
  };
  D.cidrSplitTool = (root, h) => {
    const inp = h.input({ value: '10.20.0.0/22', class: 'mm-input mm-mono', style: 'font-size:18px' });
    const how = h.select([['count', 'Into N subnets'], ['prefix', 'Into subnets of prefix /X'], ['hosts', 'So each holds N hosts']], 'count');
    const val = h.num({ value: 4, min: 1, style: 'max-width:120px' });
    const out = el('div'), msg = el('div'); let csv = '';
    const upd = () => {
      out.innerHTML = msg.innerHTML = ''; csv = '';
      try {
        const r = D.parseCidr(inp.value); const n = Math.max(1, parseInt(val.value) || 1); let np;
        if (how.value === 'count') np = r.prefix + Math.ceil(Math.log2(n));
        else if (how.value === 'prefix') np = n;
        else np = r.bits - Math.ceil(Math.log2(n + (r.v === 4 && n > 1 ? 2 : 0)));
        if (np < r.prefix) throw new Error(`/${np} is bigger than the network itself (/${r.prefix}).`);
        if (np > r.bits) throw new Error(`That needs a prefix longer than /${r.bits}, which is impossible.`);
        if (r.net !== r.n) msg.append(h.note(`Using the network address ${D.fmtIP(r.net, r.v)}/${r.prefix}.`));
        const count = 1n << BigInt(np - r.prefix), size = 1n << BigInt(r.bits - np);
        const show = count > 4096n ? 4096n : count;
        const rows = []; const lines = ['subnet,first,last,addresses'];
        for (let i = 0n; i < show; i++) {
          const net = r.net + i * size, last = net + size - 1n;
          const usable = r.v === 4 ? (np >= 31 ? size : size - 2n) : size;
          const f = r.v === 4 && np < 31 ? net + 1n : net, l = r.v === 4 && np < 31 ? last - 1n : last;
          rows.push([Number(i) + 1, D.fmtIP(net, r.v) + '/' + np, D.fmtIP(f, r.v), D.fmtIP(l, r.v), r.v === 4 ? fmt4(last) : '-', usable.toLocaleString()]);
          lines.push(`${D.fmtIP(net, r.v)}/${np},${D.fmtIP(f, r.v)},${D.fmtIP(l, r.v)},${size}`);
        }
        csv = lines.join('\n');
        out.append(h.stats([['Subnets', count.toLocaleString()], ['New prefix', '/' + np], ['Addresses each', size.toLocaleString()], ['Mask', r.v === 4 ? fmt4(maskOf(np, 32)) : '/' + np]]),
          h.table(['#', 'Subnet', 'First usable', 'Last usable', 'Broadcast', 'Usable hosts'], rows));
        if (count > show) out.append(h.note(`Showing the first 4,096 of ${count.toLocaleString()} subnets.`, 'warn'));
        if (how.value === 'count' && BigInt(n) !== count) msg.append(h.note(`Subnets come in powers of two, so you get ${count} (the extras are spare).`));
      } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    root.addEventListener('input', h.debounce(upd, 150)); root.addEventListener('change', upd);
    root.append(h.card(h.row(h.field('Network (IPv4 or IPv6 CIDR)', inp), h.field('Split', how), h.field('N', val))), msg, h.row(h.copyBtn(() => csv, '📋 Copy as CSV'), h.downloadBtn(() => csv, 'subnets.csv', '💾 Download CSV', 'text/csv')), out);
    upd();
  };
  D.rangeToCidr = (a, b) => {
    const A = D.parseIP(a), B = D.parseIP(b);
    if (A.v !== B.v) throw new Error('Both ends must be the same IP version.');
    let s = A.n, e = B.n; if (s > e) [s, e] = [e, s];
    const out = []; const bits = A.bits;
    while (s <= e) {
      let size = s === 0n ? 1n << BigInt(bits) : s & -s;
      while (size > e - s + 1n) size >>= 1n;
      const pre = bits - (size.toString(2).length - 1);
      out.push({ net: s, prefix: pre, size }); s += size;
    }
    return { v: A.v, blocks: out };
  };
  D.rangeToCidrTool = (root, h) => {
    const a = h.input({ value: '192.168.1.10', class: 'mm-input mm-mono' }), b = h.input({ value: '192.168.1.200', class: 'mm-input mm-mono' });
    const bulk = h.textarea({ rows: 4, placeholder: 'Or paste many ranges, one per line:\n10.0.0.0 - 10.0.3.255\n172.16.5.1-172.16.5.9' });
    const out = el('div'), msg = el('div'); let text = '';
    const upd = () => {
      out.innerHTML = msg.innerHTML = '';
      try {
        const ranges = bulk.value.trim() ? bulk.value.trim().split('\n').filter(l => l.trim()).map(l => { const m = l.split(/\s*(?:-|–|,|\s+to\s+|\s)\s*(?=[\da-fA-F:]*[.:])/).filter(Boolean); if (m.length !== 2) throw new Error(`Can't read the range "${l}". Use start - end.`); return m; }) : [[a.value, b.value]];
        const all = []; let total = 0n;
        for (const [x, y] of ranges) { const r = D.rangeToCidr(x, y); r.blocks.forEach(bk => { all.push([D.fmtIP(bk.net, r.v) + '/' + bk.prefix, D.fmtIP(bk.net, r.v), D.fmtIP(bk.net + bk.size - 1n, r.v), bk.size.toLocaleString()]); total += bk.size; }); }
        text = all.map(r => r[0]).join('\n');
        out.append(h.stats([['CIDR blocks', all.length], ['Addresses covered', total.toLocaleString()]]), D.pre(text), h.row(h.copyBtn(() => text, '📋 Copy list')), h.table(['Block', 'From', 'To', 'Addresses'], all.slice(0, 5000)));
      } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    root.addEventListener('input', h.debounce(upd, 150));
    root.append(h.card(h.row(h.field('Start IP', a), h.field('End IP', b)), bulk), msg, out, h.note('Works for IPv4 and IPv6. The result is the smallest possible set of blocks that covers exactly the range.'));
    upd();
  };
  D.ipv6Tool = (root, h) => {
    const inp = h.input({ value: '2001:db8:0:0:8:800:200c:417a/64', class: 'mm-input mm-mono', style: 'font-size:17px' });
    const out = el('div'), msg = el('div');
    const upd = () => {
      out.innerHTML = msg.innerHTML = '';
      try {
        let s = inp.value.trim(); const zone = (s.match(/%([^/]+)/) || [])[1]; s = s.replace(/%[^/]+/, '');
        if (!s.includes(':')) throw new Error('That looks like IPv4. Use the Subnet Calculator or IP Converter.');
        const r = D.parseCidr(s.includes('/') ? s : s + '/128');
        const n = r.n; const g = groups6(n);
        const pairs = [['Compressed (RFC 5952)', compress6(n, false)], ['Expanded', expand6(n)], ['Mixed IPv4 notation', g[5] === 0xffff && g.slice(0, 5).every(x => !x) ? compress6(n, true) : ''], ['Zone / interface', zone], ['Type', classify(n, 6)], ['Integer', n.toString()], ['Hex', '0x' + n.toString(16).padStart(32, '0')], ['Reverse DNS (ip6.arpa)', n.toString(16).padStart(32, '0').split('').reverse().join('.') + '.ip6.arpa'], ['URL form', `http://[${compress6(n, false)}${zone ? '%25' + zone : ''}]/`]];
        if (g[0] === 0x2002) pairs.push(['Embedded IPv4 (6to4)', fmt4((n >> 80n) & 0xffffffffn)]);
        if (g[0] === 0x2001 && g[1] === 0) pairs.push(['Teredo server IPv4', fmt4((n >> 64n) & 0xffffffffn)], ['Teredo client IPv4', fmt4(((n) & 0xffffffffn) ^ 0xffffffffn)]);
        if (g[0] === 0x64 && g[1] === 0xff9b) pairs.push(['Embedded IPv4 (NAT64)', fmt4(n & 0xffffffffn)]);
        if ((g[4] & 0x00ff) === 0x00ff && (g[5] >> 8) === 0xfe) { const iid = n & ((1n << 64n) - 1n); const b = groups6(iid).slice(4); const mac = [b[0] >> 8 ^ 2, b[0] & 255, b[1] >> 8, b[2] & 255, b[3] >> 8, b[3] & 255]; pairs.push(['MAC from EUI-64', mac.map(x => x.toString(16).padStart(2, '0')).join(':')]); }
        out.append(h.card(D.kv(pairs)));
        if (inp.value.includes('/')) {
          const p = r.prefix;
          out.append(h.section(`🧮 Prefix /${p}`, h.stats([['Addresses', p <= 64 ? '2^' + (128 - p) : r.size.toLocaleString()], ['/64 networks inside', p <= 64 ? (1n << BigInt(64 - p)).toLocaleString() : '-'], ['Prefix', '/' + p]]),
            D.kv([['Network', compress6(r.net, false) + '/' + p], ['First address', compress6(r.net, false)], ['Last address', compress6(r.last, false)], ['Range (expanded)', expand6(r.net) + '\n– ' + expand6(r.last)], ['Exact address count', r.size.toString()], ['Prefix mask', compress6(r.mask, false)]])));
        }
      } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    inp.oninput = h.debounce(upd, 150);
    const ex = ['::1', 'fe80::1ff:fe23:4567:890a%eth0', '2001:db8::/32', '::ffff:192.0.2.128', '2002:c000:0204::1', 'fd12:3456:789a:1::/64', 'ff02::1', '2001:0000:4136:e378:8000:63bf:3fff:fdd2'];
    root.append(h.field('IPv6 address (optional /prefix)', inp), h.row(...ex.map(x => h.btn(x, () => { inp.value = x; upd(); }, 'small'))), msg, out);
    upd();
  };
  D.ipConvTool = (root, h) => {
    const inp = h.input({ value: '192.168.1.1', class: 'mm-input mm-mono', style: 'font-size:18px' });
    const out = el('div'), msg = el('div');
    const readAny = s => {
      s = s.trim(); let m;
      if (/^\d+\.\d+\.\d+\.\d+$/.test(s) && s.split('.').every(x => !(x.length > 1 && x[0] === '0'))) return [parse4(s), 'dotted decimal'];
      if (/^0[0-7]*\.\d+\.\d+\.\d+$|^(0[0-7]*|\d+)(\.(0[0-7]*|\d+)){3}$/.test(s) && s.split('.').some(x => x.length > 1 && x[0] === '0')) return [s.split('.').reduce((a, x) => (a << 8n) | BigInt(parseInt(x, /^0\d/.test(x) ? 8 : 10)), 0n), 'dotted octal'];
      if ((m = s.match(/^0x([0-9a-f]{1,8})$/i))) return [BigInt('0x' + m[1]), 'hex'];
      if (/^([0-9a-f]{2}[.:]){3}[0-9a-f]{2}$/i.test(s)) return [BigInt('0x' + s.replace(/[.:]/g, '')), 'dotted hex'];
      if (/^[01]{32}$/.test(s.replace(/[.\s]/g, '')) && /^[01.\s]+$/.test(s)) return [BigInt('0b' + s.replace(/[.\s]/g, '')), 'binary'];
      if (/^\d+$/.test(s)) { const n = BigInt(s); if (n > 0xffffffffn) throw new Error('That integer is too big for IPv4 (max 4294967295).'); return [n, 'integer']; }
      if (/^::ffff:/i.test(s)) { const r = parse6(s).n; return [r & 0xffffffffn, 'IPv4-mapped IPv6']; }
      throw new Error('Type an IPv4 address in any form: 192.168.1.1, 3232235777, 0xC0A80101, 11000000.10101000.00000001.00000001');
    };
    const upd = () => {
      out.innerHTML = msg.innerHTML = '';
      try {
        const [n, how] = readAny(inp.value); msg.append(h.note('Read as ' + how + '.'));
        const o = fmt4(n).split('.').map(Number);
        out.append(h.card(D.kv([['Dotted decimal', fmt4(n)], ['Integer', n.toString()], ['Hex', '0x' + n.toString(16).toUpperCase().padStart(8, '0')], ['Dotted hex', o.map(x => x.toString(16).toUpperCase().padStart(2, '0')).join('.')], ['Binary', bin4(n)], ['Dotted octal', o.map(x => '0' + x.toString(8)).join('.')],
          ['IPv4-mapped IPv6', '::ffff:' + fmt4(n)], ['IPv4-mapped (hex)', '::ffff:' + (n >> 16n).toString(16) + ':' + (n & 0xffffn).toString(16)], ['6to4 prefix', `2002:${(n >> 16n).toString(16).padStart(4, '0')}:${(n & 0xffffn).toString(16).padStart(4, '0')}::/48`], ['NAT64', '64:ff9b::' + fmt4(n)],
          ['Reverse DNS', o.slice().reverse().join('.') + '.in-addr.arpa'], ['Type', classify(n, 4)], ['Class (old style)', o[0] < 128 ? 'A' : o[0] < 192 ? 'B' : o[0] < 224 ? 'C' : o[0] < 240 ? 'D' : 'E']])));
      } catch (e) { msg.append(h.note('⚠️ ' + e.message, 'err')); }
    };
    inp.oninput = h.debounce(upd, 150);
    root.append(h.field('IPv4 address in any format', inp), msg, out); upd();
  };
})();
